import csv
import io
import uuid
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    Response,
    UploadFile,
    status,
)
from loguru import logger
from sqlalchemy import asc, desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.api.rate_limit import RateLimiter
from app.core.config import settings
from app.db.database import get_db
from app.models.models import (
    AuditLog,
    Document,
    DocumentType,
    ExtractedData,
    Review,
    User,
)
from app.schemas.schemas import (
    DocumentOut,
    DocumentReviewSubmit,
    DocumentUploadResponse,
    ExtractedDataOut,
)
from app.services.rag import rag_service
from app.utils.s3 import storage
from app.workflows.orchestrator import orchestrator

router = APIRouter(prefix="/documents", tags=["Documents"])
upload_rate_limiter = RateLimiter(max_requests=settings.RATE_LIMIT_UPLOAD_PER_MIN)

ALLOWED_EXTENSIONS = {
    "application/pdf": "pdf",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/tiff": "tiff",
}


def _detect_real_mime(data: bytes) -> Optional[str]:
    """Verify file magic bytes rather than trusting client-supplied Content-Type."""
    if data.startswith(b"%PDF-"):
        return "application/pdf"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith((b"II*\x00", b"MM\x00*")):
        return "image/tiff"
    return None


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


async def _get_owned_document(
    doc_id: uuid.UUID, user_id: uuid.UUID, db: AsyncSession
) -> Document:
    stmt = select(Document).where(Document.id == doc_id, Document.user_id == user_id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Document not found"
        )
    return doc


@router.post(
    "/upload",
    response_model=DocumentUploadResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(upload_rate_limiter)],
)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    doc_type_id: Optional[str] = Form(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Upload a document to storage and initiate processing agents asynchronously."""
    max_size = settings.MAX_UPLOAD_BYTES
    file_bytes = await file.read()
    file_size = len(file_bytes)

    if file_size == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if file_size > max_size:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File size exceeds the 10MB limit.",
        )

    real_mime = _detect_real_mime(file_bytes)
    if real_mime is None or (
        file.content_type and file.content_type not in ALLOWED_EXTENSIONS
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported or invalid file content. Allowed: PDF, PNG, JPG, TIFF",
        )

    doc_uuid = uuid.uuid4()
    extension = ALLOWED_EXTENSIONS[real_mime]
    storage_path = f"raw/{current_user.id}/{doc_uuid}.{extension}"

    try:
        await storage.upload_file_bytes(storage_path, file_bytes, real_mime)
    except Exception as e:
        logger.error(f"Storage upload failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not save file to storage",
        )

    parsed_doc_type_id = None
    if doc_type_id:
        try:
            parsed_doc_type_id = uuid.UUID(doc_type_id)
        except ValueError:
            parsed_doc_type_id = None

    safe_name = (file.filename or f"{doc_uuid}.{extension}").split("/")[-1].split("\\")[-1]
    doc = Document(
        id=doc_uuid,
        user_id=current_user.id,
        doc_type_id=parsed_doc_type_id,
        name=safe_name[:255],
        storage_path=storage_path,
        status="uploaded",
        file_size=file_size,
        mime_type=real_mime,
        created_at=_utcnow(),
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)

    background_tasks.add_task(
        orchestrator.run_document_workflow,
        doc_uuid,
        current_user.id,
    )

    audit = AuditLog(
        user_id=current_user.id,
        action="document.upload",
        entity_type="document",
        entity_id=doc_uuid,
        action_metadata={"filename": safe_name[:255]},
    )
    db.add(audit)
    await db.commit()

    return DocumentUploadResponse(
        document_id=doc.id,
        name=doc.name,
        status=doc.status,
        message="Document uploaded successfully. Processing agents triggered.",
    )


@router.get("", response_model=List[DocumentOut])
async def list_documents(
    limit: int = 10,
    offset: int = 0,
    status: Optional[str] = None,
    doc_type_id: Optional[uuid.UUID] = None,
    sort_by: str = "created_at",
    order: str = "desc",
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve documents owned by the current user."""
    query = select(Document).where(Document.user_id == current_user.id)

    if status:
        query = query.where(Document.status == status)
    if doc_type_id:
        query = query.where(Document.doc_type_id == doc_type_id)

    allowed_sort = {"created_at", "updated_at", "name", "status", "confidence_score"}
    sort_col_name = sort_by if sort_by in allowed_sort else "created_at"
    sort_column = getattr(Document, sort_col_name)
    if order == "desc":
        query = query.order_by(desc(sort_column))
    else:
        query = query.order_by(asc(sort_column))

    query = query.offset(max(0, offset)).limit(min(max(1, limit), 100))

    result = await db.execute(query)
    docs = result.scalars().all()

    for doc in docs:
        if doc.doc_type_id:
            dt_stmt = select(DocumentType).where(DocumentType.id == doc.doc_type_id)
            dt_res = await db.execute(dt_stmt)
            doc.document_type = dt_res.scalar_one_or_none()

    return docs


@router.get("/{id}", response_model=DocumentOut)
async def get_document(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get detailed metadata for a single document owned by the current user."""
    doc = await _get_owned_document(id, current_user.id, db)

    if doc.doc_type_id:
        dt_stmt = select(DocumentType).where(DocumentType.id == doc.doc_type_id)
        dt_res = await db.execute(dt_stmt)
        doc.document_type = dt_res.scalar_one_or_none()

    return doc


@router.post("/{id}/reprocess", response_model=DocumentUploadResponse)
async def reprocess_document(
    id: uuid.UUID,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Re-run OCR, classification, extraction, and validation on an existing document."""
    doc = await _get_owned_document(id, current_user.id, db)

    doc.status = "uploaded"
    doc.confidence_score = None

    audit = AuditLog(
        user_id=current_user.id,
        action="document.reprocess",
        entity_type="document",
        entity_id=doc.id,
        action_metadata={"filename": doc.name[:255]},
    )
    db.add(audit)
    await db.commit()
    await db.refresh(doc)

    background_tasks.add_task(
        orchestrator.run_document_workflow,
        doc.id,
        current_user.id,
    )

    return DocumentUploadResponse(
        document_id=doc.id,
        name=doc.name,
        status=doc.status,
        message="Document reprocessing triggered.",
    )


@router.get("/{id}/result", response_model=ExtractedDataOut)
async def get_document_result(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve structured data extraction and verification results."""
    await _get_owned_document(id, current_user.id, db)

    stmt = select(ExtractedData).where(ExtractedData.document_id == id)
    result = await db.execute(stmt)
    data = result.scalar_one_or_none()

    if not data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Extraction results not yet available or document failed to process.",
        )

    return data


@router.get("/{id}/export")
async def export_document_result(
    id: uuid.UUID,
    format: str = Query("json", pattern="^(json|csv)$"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Export extracted document fields as JSON or CSV."""
    doc = await _get_owned_document(id, current_user.id, db)
    stmt = select(ExtractedData).where(ExtractedData.document_id == id)
    result = await db.execute(stmt)
    ext = result.scalar_one_or_none()
    if not ext:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Extraction results not yet available.",
        )

    if format == "csv":
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(["field", "value", "confidence"])
        scores = ext.confidence_scores or {}
        for key, value in (ext.data or {}).items():
            writer.writerow([key, value, scores.get(key, "")])
        return Response(
            content=buf.getvalue(),
            media_type="text/csv",
            headers={
                "Content-Disposition": f'attachment; filename="{doc.id}.csv"'
            },
        )

    return {
        "document_id": str(doc.id),
        "name": doc.name,
        "status": doc.status,
        "confidence_score": doc.confidence_score,
        "extracted_data": ext.data,
        "confidence_scores": ext.confidence_scores,
        "field_citations": ext.field_citations,
    }


@router.post("/{id}/review", status_code=status.HTTP_200_OK)
async def review_document(
    id: uuid.UUID,
    review_data: DocumentReviewSubmit,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Approve, reject, or edit extracted values for an owned document."""
    doc = await _get_owned_document(id, current_user.id, db)

    ext_stmt = select(ExtractedData).where(ExtractedData.document_id == id)
    ext_res = await db.execute(ext_stmt)
    ext = ext_res.scalar_one_or_none()

    previous_val = ext.data if ext else {}

    if review_data.action == "edited":
        if not review_data.data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Corrected data must be provided when action is 'edited'",
            )
        if ext:
            ext.data = review_data.data
            ext.updated_at = _utcnow()
        doc.status = "completed"
        doc.confidence_score = 1.0
    elif review_data.action == "accepted":
        doc.status = "completed"
        doc.confidence_score = 1.0
    elif review_data.action == "rejected":
        doc.status = "failed"
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid review action. Allowed: accepted, rejected, edited",
        )

    review = Review(
        id=uuid.uuid4(),
        document_id=id,
        reviewer_id=current_user.id,
        previous_data=previous_val,
        updated_data=(
            review_data.data if review_data.action == "edited" else previous_val
        ),
        action=review_data.action,
        comments=review_data.comments,
        created_at=_utcnow(),
    )
    db.add(review)

    audit = AuditLog(
        user_id=current_user.id,
        action=f"document.review.{review_data.action}",
        entity_type="document",
        entity_id=id,
        action_metadata={"reviewer_email": current_user.email},
    )
    db.add(audit)

    await db.commit()
    return {
        "message": f"Document review submitted successfully. Status updated to {doc.status}."
    }


@router.delete("/{id}", status_code=status.HTTP_200_OK)
async def delete_document(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete an owned document and its associated records."""
    doc = await _get_owned_document(id, current_user.id, db)

    try:
        await rag_service.delete_document_chunks(str(id), str(current_user.id))
    except Exception as e:
        logger.warning(f"Failed to delete pgvector chunks for document {id}: {e}")

    try:
        await storage.delete_file(doc.storage_path)
    except Exception as e:
        logger.warning(f"Failed to delete storage file {doc.storage_path}: {e}")

    await db.delete(doc)

    audit = AuditLog(
        user_id=current_user.id,
        action="document.delete",
        entity_type="document",
        entity_id=id,
        action_metadata={"filename": doc.name},
    )
    db.add(audit)
    await db.commit()

    return {"message": "Document deleted successfully"}


@router.get("/{id}/file")
async def get_document_file(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve the original document file bytes for the owning user."""
    doc = await _get_owned_document(id, current_user.id, db)

    try:
        file_bytes = await storage.download_file_bytes(doc.storage_path)
        return Response(content=file_bytes, media_type=doc.mime_type)
    except Exception as e:
        logger.error(f"Failed to fetch file from storage: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not retrieve file from storage",
        )
