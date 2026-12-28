import time
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.agents.state import AgentState
from app.core.config import settings
from app.db import database as db
from app.models.models import (
    AgentExecution,
    Document,
    DocumentType,
    ExtractedData,
    WorkflowRun,
)
from app.services.llm import llm_service
from app.services.rag import rag_service
from app.utils.s3 import storage
from doc_intel_core.confidence import compute_confidence
from doc_intel_core.extract import mask_sensitive_numbers
from doc_intel_core.ocr import extract_text_from_bytes
from loguru import logger
from sqlalchemy import select, update


def _resolve_owner_id(doc: Optional[Document], state: AgentState) -> str:
    """Resolve strict owner user_id; never fall back to organization_id."""
    if doc is not None:
        if doc.user_id is None:
            raise ValueError(
                f"Document {doc.id} has no user_id; owner_id is required for RAG isolation."
            )
        return str(doc.user_id)
    user_id = state.get("user_id")
    if not user_id or str(user_id).strip() in ("", "None"):
        raise ValueError(
            "Document owner user_id is missing; cannot index or retrieve chunks."
        )
    return str(user_id)


def _build_retrieved_text(retrieved_context: Dict[str, List[Dict[str, Any]]]) -> str:
    """Combine deduplicated retrieved chunks into a single context string for extraction."""
    seen_ids = set()
    ordered_chunks: List[Dict[str, Any]] = []
    for hits in retrieved_context.values():
        for hit in hits:
            cid = hit.get("chunk_id")
            if cid and cid not in seen_ids:
                seen_ids.add(cid)
                ordered_chunks.append(hit)
    ordered_chunks.sort(key=lambda c: c.get("chunk_index", 0))
    return "\n\n".join(c.get("text", "") for c in ordered_chunks if c.get("text"))


def _utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


# Helper to save execution log in a separate transaction
async def log_agent_execution(
    workflow_run_id: str,
    agent_name: str,
    status: str,
    input_data: Optional[Dict[str, Any]],
    output_data: Optional[Dict[str, Any]],
    latency_ms: int,
    meta: Optional[Dict[str, Any]] = None,
    error_msg: Optional[str] = None,
) -> None:
    async with db.async_session_maker() as session:
        try:
            exec_id = uuid.uuid4()
            execution = AgentExecution(
                id=exec_id,
                workflow_run_id=uuid.UUID(workflow_run_id),
                agent_name=agent_name,
                status=status,
                input_data=input_data,
                output_data=output_data,
                latency_ms=latency_ms,
                error_message=error_msg,
                created_at=datetime.utcnow(),
            )
            session.add(execution)
            await session.commit()
            logger.info(f"Logged AgentExecution for {agent_name} - {status}")
        except Exception as e:
            await session.rollback()
            logger.error(f"Failed to log agent execution: {e}")


async def ocr_agent(state: AgentState) -> Dict[str, Any]:
    """OCR Agent: Downloads file and extracts text via doc_intel_core (no silent mock fallback)."""
    start_time = time.time()
    doc_id = state["document_id"]
    logger.info(f"[OCR Node] Processing document {doc_id}")

    async with db.async_session_maker() as session:
        stmt = select(Document).where(Document.id == uuid.UUID(doc_id))
        res = await session.execute(stmt)
        doc = res.scalar_one_or_none()
        if not doc:
            error_msg = f"Document {doc_id} not found in database"
            logger.error(error_msg)
            return {"errors": [error_msg], "status": "failed"}

        storage_path = doc.storage_path
        filename = doc.name
        mime_type = doc.mime_type

        wf_stmt = select(WorkflowRun).where(
            WorkflowRun.document_id == doc.id, WorkflowRun.status == "running"
        )
        wf_res = await session.execute(wf_stmt)
        wf = wf_res.scalar_one_or_none()
        workflow_run_id = str(wf.id) if wf else str(uuid.uuid4())

    try:
        file_bytes = await storage.download_file_bytes(storage_path)
    except Exception as e:
        error_msg = f"Failed to download document from storage: {e}"
        logger.error(error_msg)
        await log_agent_execution(
            workflow_run_id,
            "ocr_agent",
            "failed",
            {"doc_id": doc_id},
            None,
            int((time.time() - start_time) * 1000),
            None,
            error_msg,
        )
        return {"errors": [error_msg], "status": "failed"}

    try:
        ocr_result = extract_text_from_bytes(
            file_bytes,
            mime_type=mime_type,
            filename=filename,
            max_pages=settings.MAX_PDF_PAGES,
            max_pixels=settings.MAX_IMAGE_PIXELS,
            tesseract_cmd=settings.TESSERACT_CMD,
        )
        extracted_text = ocr_result["text"]
        ocr_method = ocr_result["engine"]
    except Exception as e:
        error_msg = f"OCR extraction failed: {e}"
        logger.error(error_msg)
        await log_agent_execution(
            workflow_run_id,
            "ocr_agent",
            "failed",
            {"doc_id": doc_id, "mime_type": mime_type},
            None,
            int((time.time() - start_time) * 1000),
            None,
            error_msg,
        )
        return {"errors": [error_msg], "status": "failed"}

    latency = int((time.time() - start_time) * 1000)

    await log_agent_execution(
        workflow_run_id,
        "ocr_agent",
        "success",
        {"doc_id": doc_id, "mime_type": mime_type},
        {"text_length": len(extracted_text), "method": ocr_method},
        latency,
        None,
    )

    async with db.async_session_maker() as session:
        await session.execute(
            update(WorkflowRun)
            .where(WorkflowRun.id == uuid.UUID(workflow_run_id))
            .values(current_step="ocr_completed")
        )
        await session.commit()

    return {"raw_text": extracted_text, "status": "processing"}


async def classification_agent(state: AgentState) -> Dict[str, Any]:
    """Classification Agent: Classifies the document text into one of the supported document types."""
    start_time = time.time()
    doc_id = state["document_id"]
    raw_text = state["raw_text"]

    async with db.async_session_maker() as session:
        # Get filename and workflow run
        doc_stmt = select(Document).where(Document.id == uuid.UUID(doc_id))
        doc_res = await session.execute(doc_stmt)
        doc = doc_res.scalar_one_or_none()
        filename = doc.name if doc else "document.pdf"

        wf_stmt = select(WorkflowRun).where(
            WorkflowRun.document_id == uuid.UUID(doc_id),
            WorkflowRun.status == "running",
        )
        wf_res = await session.execute(wf_stmt)
        wf = wf_res.scalar_one_or_none()
        workflow_run_id = str(wf.id) if wf else str(uuid.uuid4())

    logger.info(f"[Classification Node] Classifying document {doc_id}")

    try:
        classification, usage = await llm_service.classify_document(raw_text, filename)
    except Exception as e:
        error_msg = f"Classification LLM call failed: {e}"
        logger.error(error_msg)
        await log_agent_execution(
            workflow_run_id,
            "classification_agent",
            "failed",
            {"text_len": len(raw_text)},
            None,
            int((time.time() - start_time) * 1000),
            None,
            error_msg,
        )
        return {"errors": [error_msg], "status": "failed"}

    latency = int((time.time() - start_time) * 1000)

    await log_agent_execution(
        workflow_run_id,
        "classification_agent",
        "success",
        {"text_len": len(raw_text)},
        {"classification": classification},
        latency,
        usage,
    )

    async with db.async_session_maker() as session:
        doc_type = None
        if classification != "other":
            dt_stmt = select(DocumentType).where(DocumentType.name == classification)
            dt_res = await session.execute(dt_stmt)
            doc_type = dt_res.scalar_one_or_none()

        if not doc_type:
            classification = "other"

        doc_type_id = doc_type.id if doc_type else None

        await session.execute(
            update(Document)
            .where(Document.id == uuid.UUID(doc_id))
            .values(doc_type_id=doc_type_id)
        )
        await session.execute(
            update(WorkflowRun)
            .where(WorkflowRun.id == uuid.UUID(workflow_run_id))
            .values(current_step="classification_completed")
        )
        await session.commit()

    return {
        "classification": classification,
        "status": "processing",
    }


async def chunk_and_embed_agent(state: AgentState) -> Dict[str, Any]:
    """Chunk & Embed Agent: Splits OCR text into token-bounded chunks and indexes them in Chroma."""
    start_time = time.time()
    doc_id = state["document_id"]
    raw_text = state.get("raw_text") or ""

    async with db.async_session_maker() as session:
        doc_stmt = select(Document).where(Document.id == uuid.UUID(doc_id))
        doc_res = await session.execute(doc_stmt)
        doc = doc_res.scalar_one_or_none()

        wf_stmt = select(WorkflowRun).where(
            WorkflowRun.document_id == uuid.UUID(doc_id),
            WorkflowRun.status == "running",
        )
        wf_res = await session.execute(wf_stmt)
        wf = wf_res.scalar_one_or_none()
        workflow_run_id = str(wf.id) if wf else str(uuid.uuid4())

    try:
        owner_id = _resolve_owner_id(doc, state)
    except ValueError as err:
        error_msg = str(err)
        logger.error(f"[Chunk & Embed Node] {error_msg}")
        await log_agent_execution(
            workflow_run_id,
            "chunk_and_embed_agent",
            "failed",
            {"document_id": doc_id},
            None,
            int((time.time() - start_time) * 1000),
            None,
            error_msg,
        )
        return {
            "errors": state.get("errors", []) + [error_msg],
            "status": "failed",
            "retrieval_failed": True,
            "retrieval_error": error_msg,
            "chunks": [],
        }

    try:
        chunks = await rag_service.upsert_document_chunks(
            document_id=doc_id,
            owner_id=owner_id,
            raw_text=raw_text,
            chunk_size=settings.RAG_CHUNK_SIZE,
            overlap=settings.RAG_CHUNK_OVERLAP,
        )
    except Exception as e:
        error_msg = f"Chunking/embedding failed: {e}"
        logger.error(f"[Chunk & Embed Node] {error_msg}")
        await log_agent_execution(
            workflow_run_id,
            "chunk_and_embed_agent",
            "failed",
            {"text_len": len(raw_text)},
            None,
            int((time.time() - start_time) * 1000),
            None,
            error_msg,
        )
        return {
            "chunks": [],
            "retrieval_failed": True,
            "retrieval_error": error_msg,
            "status": "processing",
        }

    if not chunks:
        error_msg = "No text chunks were produced from OCR output."
        logger.warning(f"[Chunk & Embed Node] {error_msg} Routing to review.")
        await log_agent_execution(
            workflow_run_id,
            "chunk_and_embed_agent",
            "failed",
            {"text_len": len(raw_text)},
            {"chunk_count": 0},
            int((time.time() - start_time) * 1000),
            None,
            error_msg,
        )
        return {
            "chunks": [],
            "retrieval_failed": True,
            "retrieval_error": error_msg,
            "status": "processing",
        }

    latency = int((time.time() - start_time) * 1000)
    await log_agent_execution(
        workflow_run_id,
        "chunk_and_embed_agent",
        "success",
        {
            "text_len": len(raw_text),
            "chunk_size": settings.RAG_CHUNK_SIZE,
            "overlap": settings.RAG_CHUNK_OVERLAP,
        },
        {"chunk_count": len(chunks)},
        latency,
        None,
    )

    async with db.async_session_maker() as session:
        await session.execute(
            update(WorkflowRun)
            .where(WorkflowRun.id == uuid.UUID(workflow_run_id))
            .values(current_step="chunk_and_embed_completed")
        )
        await session.commit()

    return {
        "chunks": chunks,
        "retrieval_failed": False,
        "retrieval_error": None,
        "status": "processing",
    }


async def retrieval_agent(state: AgentState) -> Dict[str, Any]:
    """Retrieval Agent: Queries Chroma per schema field with strict owner_id + document_id filtering."""
    start_time = time.time()
    doc_id = state["document_id"]
    classification = state.get("classification") or "Invoice"

    if state.get("status") == "failed":
        return {"retrieved_context": {}, "retrieval_failed": True}
    if state.get("retrieval_failed"):
        return {
            "retrieved_context": {},
            "retrieval_failed": True,
            "retrieval_error": state.get("retrieval_error"),
        }

    async with db.async_session_maker() as session:
        doc_stmt = select(Document).where(Document.id == uuid.UUID(doc_id))
        doc_res = await session.execute(doc_stmt)
        doc = doc_res.scalar_one_or_none()

        dt_stmt = select(DocumentType).where(DocumentType.name == classification)
        dt_res = await session.execute(dt_stmt)
        doc_type = dt_res.scalar_one_or_none()
        if not doc_type:
            dt_stmt_fallback = select(DocumentType).where(
                DocumentType.name == "Invoice"
            )
            dt_res_fallback = await session.execute(dt_stmt_fallback)
            doc_type = dt_res_fallback.scalar_one_or_none()

        schema_definition = doc_type.schema_definition if doc_type else {"fields": []}

        wf_stmt = select(WorkflowRun).where(
            WorkflowRun.document_id == uuid.UUID(doc_id),
            WorkflowRun.status == "running",
        )
        wf_res = await session.execute(wf_stmt)
        wf = wf_res.scalar_one_or_none()
        workflow_run_id = str(wf.id) if wf else str(uuid.uuid4())

    try:
        owner_id = _resolve_owner_id(doc, state)
    except ValueError as err:
        error_msg = str(err)
        logger.error(f"[Retrieval Node] {error_msg}")
        return {
            "errors": state.get("errors", []) + [error_msg],
            "status": "failed",
            "retrieved_context": {},
            "retrieval_failed": True,
            "retrieval_error": error_msg,
        }

    fields = schema_definition.get("fields", [])
    retrieved_context: Dict[str, List[Dict[str, Any]]] = {}
    total_hits = 0

    try:
        if fields:
            for field in fields:
                fname = field.get("name", "")
                if not fname:
                    continue
                fdesc = field.get("description", "")
                query_text = f"{fname.replace('_', ' ')} {fdesc}".strip()
                hits = await rag_service.query_field_chunks(
                    document_id=doc_id,
                    owner_id=owner_id,
                    query_text=query_text,
                    top_k=settings.RAG_TOP_K,
                )
                retrieved_context[fname] = hits
                total_hits += len(hits)
        else:
            hits = await rag_service.query_field_chunks(
                document_id=doc_id,
                owner_id=owner_id,
                query_text=classification,
                top_k=settings.RAG_TOP_K,
            )
            retrieved_context["_default"] = hits
            total_hits += len(hits)
    except Exception as e:
        error_msg = f"Vector retrieval failed: {e}"
        logger.error(f"[Retrieval Node] {error_msg}")
        await log_agent_execution(
            workflow_run_id,
            "retrieval_agent",
            "failed",
            {"classification": classification},
            None,
            int((time.time() - start_time) * 1000),
            None,
            error_msg,
        )
        return {
            "retrieved_context": {},
            "retrieval_failed": True,
            "retrieval_error": error_msg,
            "status": "processing",
        }

    if total_hits == 0:
        error_msg = "Retrieval returned no chunks for any schema field."
        logger.warning(f"[Retrieval Node] {error_msg} Routing to review.")
        await log_agent_execution(
            workflow_run_id,
            "retrieval_agent",
            "failed",
            {"classification": classification, "field_count": len(fields)},
            {"total_hits": 0},
            int((time.time() - start_time) * 1000),
            None,
            error_msg,
        )
        return {
            "retrieved_context": retrieved_context,
            "retrieval_failed": True,
            "retrieval_error": error_msg,
            "status": "processing",
        }

    latency = int((time.time() - start_time) * 1000)
    await log_agent_execution(
        workflow_run_id,
        "retrieval_agent",
        "success",
        {"classification": classification, "top_k": settings.RAG_TOP_K},
        {"fields_queried": len(retrieved_context), "total_hits": total_hits},
        latency,
        None,
    )

    async with db.async_session_maker() as session:
        await session.execute(
            update(WorkflowRun)
            .where(WorkflowRun.id == uuid.UUID(workflow_run_id))
            .values(current_step="retrieval_completed")
        )
        await session.commit()

    return {
        "retrieved_context": retrieved_context,
        "retrieval_failed": False,
        "retrieval_error": None,
        "status": "processing",
    }


async def extraction_agent(state: AgentState) -> Dict[str, Any]:
    """Extraction Agent: Extracts fields from retrieved chunks based on schema definition."""
    start_time = time.time()
    doc_id = state["document_id"]
    raw_text = state["raw_text"]
    classification = state["classification"]
    retrieved_context = state.get("retrieved_context") or {}

    if state.get("status") == "failed":
        return {"extracted_data": {}, "field_citations": {}}

    if state.get("retrieval_failed"):
        return {
            "extracted_data": {},
            "field_citations": {},
            "status": "processing",
        }

    async with db.async_session_maker() as session:
        # Find document and its type schema definition
        doc_stmt = select(Document).where(Document.id == uuid.UUID(doc_id))
        doc_res = await session.execute(doc_stmt)
        doc = doc_res.scalar_one_or_none()
        filename = doc.name if doc else None

        doc_type = None
        if classification and classification != "other":
            dt_stmt = select(DocumentType).where(DocumentType.name == classification)
            dt_res = await session.execute(dt_stmt)
            doc_type = dt_res.scalar_one_or_none()

        schema_definition = doc_type.schema_definition if doc_type else {"fields": []}

        wf_stmt = select(WorkflowRun).where(
            WorkflowRun.document_id == uuid.UUID(doc_id),
            WorkflowRun.status == "running",
        )
        wf_res = await session.execute(wf_stmt)
        wf = wf_res.scalar_one_or_none()
        workflow_run_id = str(wf.id) if wf else str(uuid.uuid4())

    logger.info(
        f"[Extraction Node] Extracting schema for {classification} on document {doc_id}"
    )
    extraction_text = _build_retrieved_text(retrieved_context) or raw_text

    try:
        extracted_data, usage = await llm_service.extract_data(
            extraction_text, schema_definition, classification, filename
        )
    except Exception as e:
        error_msg = f"Extraction LLM call failed: {e}"
        logger.error(error_msg)
        await log_agent_execution(
            workflow_run_id,
            "extraction_agent",
            "failed",
            {"classification": classification},
            None,
            int((time.time() - start_time) * 1000),
            None,
            error_msg,
        )
        return {"errors": [error_msg], "status": "failed"}

    field_citations: Dict[str, List[Dict[str, Any]]] = {}
    for field_name in extracted_data.keys():
        hits = (
            retrieved_context.get(field_name) or retrieved_context.get("_default") or []
        )
        field_citations[field_name] = [
            {
                "chunk_id": h.get("chunk_id"),
                "chunk_index": h.get("chunk_index"),
                "text": h.get("text"),
                "score": h.get("score"),
            }
            for h in hits[: settings.RAG_TOP_K]
        ]

    latency = int((time.time() - start_time) * 1000)

    await log_agent_execution(
        workflow_run_id,
        "extraction_agent",
        "success",
        {"schema": schema_definition},
        {"extracted_data": extracted_data},
        latency,
        usage,
    )

    async with db.async_session_maker() as session:
        await session.execute(
            update(WorkflowRun)
            .where(WorkflowRun.id == uuid.UUID(workflow_run_id))
            .values(current_step="extraction_completed")
        )
        await session.commit()

    return {
        "extracted_data": extracted_data,
        "field_citations": field_citations,
        "status": "processing",
    }


async def validation_agent(state: AgentState) -> Dict[str, Any]:
    """Validation Agent: Programmatically validates extracted fields against business rules and types."""
    start_time = time.time()
    doc_id = state["document_id"]
    classification = state["classification"]
    extracted_data = state["extracted_data"] or {}

    async with db.async_session_maker() as session:
        doc_type = None
        if classification and classification != "other":
            dt_stmt = select(DocumentType).where(DocumentType.name == classification)
            dt_res = await session.execute(dt_stmt)
            doc_type = dt_res.scalar_one_or_none()

        schema_definition = doc_type.schema_definition if doc_type else {"fields": []}

        wf_stmt = select(WorkflowRun).where(
            WorkflowRun.document_id == uuid.UUID(doc_id),
            WorkflowRun.status == "running",
        )
        wf_res = await session.execute(wf_stmt)
        wf = wf_res.scalar_one_or_none()
        workflow_run_id = str(wf.id) if wf else str(uuid.uuid4())

    logger.info(f"[Validation Node] Validating document {doc_id}")

    fields = schema_definition.get("fields", [])
    missing_fields = []
    type_errors = []
    errors = []

    if not doc_type or classification == "other":
        errors.append("Unsupported document type; manual review required.")

    # 1. Check schemas
    for f in fields:
        name = f["name"]
        req = f.get("required", False)
        val = extracted_data.get(name)

        if val is None or str(val).strip() == "":
            if req:
                missing_fields.append(name)
                errors.append(f"Required field '{name}' is missing")
        else:
            # Check data type
            if f["type"] == "number":
                try:
                    # Clean currency chars if it's a string
                    if isinstance(val, str):
                        clean_val = val.replace("$", "").replace(",", "").strip()
                        float(clean_val)
                    else:
                        float(val)
                except ValueError:
                    type_errors.append(name)
                    errors.append(
                        f"Field '{name}' is expected to be a number, got '{val}'"
                    )

    # 2. Check business rules
    # Math rules for Invoices / Receipts
    if classification in ["Invoice", "Receipt"]:
        subtotal = extracted_data.get("subtotal") or extracted_data.get("amount") or 0.0
        tax = extracted_data.get("tax") or 0.0
        total = (
            extracted_data.get("total")
            or extracted_data.get("amount")
            or extracted_data.get("total_amount")
            or 0.0
        )

        # Clean potential strings
        try:
            subtotal = (
                float(str(subtotal).replace("$", "").replace(",", ""))
                if subtotal
                else 0.0
            )
            tax = float(str(tax).replace("$", "").replace(",", "")) if tax else 0.0
            total = (
                float(str(total).replace("$", "").replace(",", "")) if total else 0.0
            )
        except ValueError:
            pass  # already tracked by type checking

        if total < 0:
            errors.append("Total amount cannot be negative")

        # Optional validation of summation: total should approximate subtotal + tax
        if subtotal > 0 and tax >= 0 and total > 0:
            diff = abs(total - (subtotal + tax))
            if diff > 0.05:  # Tolerance threshold
                errors.append(
                    f"Financial summary discrepancy: total ({total}) does not equal subtotal + tax ({subtotal + tax})"
                )

    validation_results = {
        "is_valid": len(errors) == 0,
        "missing_fields": missing_fields,
        "type_errors": type_errors,
        "errors": errors,
    }

    latency = int((time.time() - start_time) * 1000)

    await log_agent_execution(
        workflow_run_id,
        "validation_agent",
        "success",
        {"extracted_data": extracted_data},
        validation_results,
        latency,
        None,
    )

    async with db.async_session_maker() as session:
        await session.execute(
            update(WorkflowRun)
            .where(WorkflowRun.id == uuid.UUID(workflow_run_id))
            .values(current_step="validation_completed")
        )
        await session.commit()

    return {
        "validation_results": validation_results,
        "errors": state.get("errors", []) + errors,
        "status": "processing",
    }


async def confidence_agent(state: AgentState) -> Dict[str, Any]:
    """Confidence Agent: Estimates final accuracy scoring and sets routing status."""
    start_time = time.time()
    doc_id = state["document_id"]
    state["raw_text"]
    extracted_data = state["extracted_data"] or {}
    validation_results = state["validation_results"] or {}
    field_citations = state.get("field_citations") or {}

    if state.get("status") == "failed":
        async with db.async_session_maker() as session:
            await session.execute(
                update(Document)
                .where(Document.id == uuid.UUID(doc_id))
                .values(status="failed")
            )
            await session.execute(
                update(WorkflowRun)
                .where(
                    WorkflowRun.document_id == uuid.UUID(doc_id),
                    WorkflowRun.status == "running",
                )
                .values(
                    status="failed",
                    error_message="; ".join(state.get("errors", []))[:1000]
                    or "Workflow failed",
                    completed_at=datetime.utcnow(),
                )
            )
            await session.commit()
        return {"status": "failed"}

    async with db.async_session_maker() as session:
        wf_stmt = select(WorkflowRun).where(
            WorkflowRun.document_id == uuid.UUID(doc_id),
            WorkflowRun.status == "running",
        )
        wf_res = await session.execute(wf_stmt)
        wf = wf_res.scalar_one_or_none()
        workflow_run_id = str(wf.id) if wf else str(uuid.uuid4())

    logger.info(f"[Confidence Node] Running deterministic confidence evaluation on document {doc_id}")

    classification = state.get("classification") or "other"
    masked_data = mask_sensitive_numbers(extracted_data)
    masked_citations = mask_sensitive_numbers(field_citations)

    confidence_score, rationale, final_status = compute_confidence(
        doc_type=classification,
        validation_results=validation_results,
        extraction=masked_data,
        ocr_quality=1.0,
    )

    if state.get("retrieval_failed"):
        confidence_score = min(confidence_score, 0.45)
        retrieval_err = state.get("retrieval_error") or "No relevant chunks retrieved"
        rationale = (
            f"[Routed to review due to retrieval failure: {retrieval_err}] {rationale}"
        )
        final_status = "review_needed"

    extracted_data = masked_data
    field_citations = masked_citations
    usage = {"model": "deterministic", "latency_ms": 0}

    latency = int((time.time() - start_time) * 1000)

    await log_agent_execution(
        workflow_run_id,
        "confidence_agent",
        "success",
        {
            "extracted_data": extracted_data,
            "validation_is_valid": validation_results.get("is_valid"),
        },
        {
            "confidence_score": confidence_score,
            "rationale": rationale,
            "status": final_status,
        },
        latency,
        usage,
    )

    # Persist outputs in DB
    async with db.async_session_maker() as session:
        # Update Document details
        await session.execute(
            update(Document)
            .where(Document.id == uuid.UUID(doc_id))
            .values(status=final_status, confidence_score=confidence_score)
        )

        # Save Extracted Data
        ext_stmt = select(ExtractedData).where(
            ExtractedData.document_id == uuid.UUID(doc_id)
        )
        ext_res = await session.execute(ext_stmt)
        ext_obj = ext_res.scalar_one_or_none()

        # Map fields to individual confidence values (can be mocked simple)
        field_confidences = {
            k: round(confidence_score, 2) for k in extracted_data.keys()
        }

        if not ext_obj:
            ext_obj = ExtractedData(
                id=uuid.uuid4(),
                document_id=uuid.UUID(doc_id),
                data=extracted_data,
                confidence_scores=field_confidences,
                field_citations=field_citations,
            )
            session.add(ext_obj)
        else:
            ext_obj.data = extracted_data
            ext_obj.confidence_scores = field_confidences
            ext_obj.field_citations = field_citations

        # Update workflow run status
        wf_status = "review_needed" if final_status == "review_needed" else "completed"
        await session.execute(
            update(WorkflowRun)
            .where(WorkflowRun.id == uuid.UUID(workflow_run_id))
            .values(
                status=wf_status,
                current_step="confidence_completed",
                completed_at=datetime.utcnow(),
            )
        )

        await session.commit()
        logger.info(
            f"Finished processing document {doc_id}. Status: {final_status}, Confidence: {confidence_score:.2f}"
        )

    return {
        "confidence_score": confidence_score,
        "confidence_rationale": rationale,
        "status": final_status,
    }
