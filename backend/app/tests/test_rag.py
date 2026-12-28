import asyncio
import hashlib
import os
import uuid
from typing import List
from unittest.mock import patch

import pytest
from app.agents.nodes import (
    chunk_and_embed_agent,
    confidence_agent,
    extraction_agent,
    retrieval_agent,
)
from app.core.security import get_password_hash
from app.db import database as db_module
from app.main import app
from app.models.models import (
    Base,
    Document,
    DocumentChunk,
    ExtractedData,
    User,
    WorkflowRun,
)
from app.services.rag import EmbeddingProvider, VectorStoreService, chunk_text
from app.workflows.orchestrator import workflow_graph
from fastapi.testclient import TestClient
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine


class DeterministicTestEmbeddingProvider(EmbeddingProvider):
    """Lightweight deterministic 384-dim embedding + token provider for tests."""

    def __init__(self, max_seq_length: int = 256, dim: int = 384):
        self._max_tokens = max_seq_length
        self._dim = dim
        self._vocab: dict[str, int] = {}
        self._rev_vocab: dict[int, str] = {}

    @property
    def max_tokens(self) -> int:
        return self._max_tokens

    def tokenize(self, text: str) -> List[int]:
        ids: List[int] = []
        for tok in text.split():
            if tok not in self._vocab:
                idx = len(self._vocab) + 1
                self._vocab[tok] = idx
                self._rev_vocab[idx] = tok
            ids.append(self._vocab[tok])
        return ids

    def decode_tokens(self, token_ids: List[int]) -> str:
        return " ".join(self._rev_vocab[i] for i in token_ids if i in self._rev_vocab)

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        vectors: List[List[float]] = []
        for item_text in texts:
            vec = [0.0] * self._dim
            for word in item_text.lower().split():
                clean = word.strip(".,:;!?()[]{}")
                if not clean:
                    continue
                digest = hashlib.sha256(clean.encode("utf-8")).digest()
                idx = int.from_bytes(digest[:4], "big") % self._dim
                vec[idx] += 1.0
            norm = sum(x * x for x in vec) ** 0.5 or 1.0
            vectors.append([x / norm for x in vec])
        return vectors


def _make_store(session_maker=None) -> VectorStoreService:
    return VectorStoreService(
        embedding_provider=DeterministicTestEmbeddingProvider(),
        session_maker=session_maker,
    )


async def _seed_user_and_doc(
    session_maker, user_id: uuid.UUID, doc_id: uuid.UUID, name: str = "doc.pdf"
) -> None:
    async with session_maker() as session:
        existing_user = (
            await session.execute(select(User).where(User.id == user_id))
        ).scalar_one_or_none()
        if not existing_user:
            session.add(
                User(
                    id=user_id,
                    organization_id=None,
                    email=f"user_{user_id.hex[:8]}@acme.com",
                    hashed_password=get_password_hash("test1234"),
                    role="user",
                    is_active=True,
                )
            )
        existing_doc = (
            await session.execute(select(Document).where(Document.id == doc_id))
        ).scalar_one_or_none()
        if not existing_doc:
            session.add(
                Document(
                    id=doc_id,
                    organization_id=None,
                    user_id=user_id,
                    name=name,
                    storage_path=f"raw/{doc_id}.pdf",
                    status="processing",
                    file_size=100,
                    mime_type="application/pdf",
                )
            )
        await session.commit()


def test_token_bounded_chunking():
    provider = DeterministicTestEmbeddingProvider(max_seq_length=256)
    long_text = " ".join(f"tok{i}" for i in range(600))

    chunks = chunk_text(
        text=long_text,
        document_id=str(uuid.uuid4()),
        chunk_size=200,
        overlap=40,
        embedding_provider=provider,
        max_tokens=256,
    )

    assert len(chunks) >= 3
    for chunk in chunks:
        assert chunk["token_count"] <= 200
        assert chunk["token_count"] <= 256
        assert len(provider.tokenize(chunk["text"])) <= 256

    c0_tokens = chunks[0]["text"].split()
    c1_tokens = chunks[1]["text"].split()
    assert c0_tokens[-40:] == c1_tokens[:40]

    with pytest.raises(ValueError):
        chunk_text(
            text=long_text,
            document_id=str(uuid.uuid4()),
            chunk_size=300,
            overlap=40,
            embedding_provider=provider,
            max_tokens=256,
        )


def test_retrieval_returns_relevant_chunks():
    store = _make_store()
    doc_id = uuid.uuid4()
    user_id = uuid.UUID("77777777-7777-7777-7777-777777777777")
    doc_text = (
        "Section 1: General company terms and shipping policy for warehouse operations. "
        * 20
        + "\nInvoice Number: INV-99421 Vendor Name: Northwind Traders Total Amount: 1250.00 USD\n"
        + "Section 3: Additional compliance notes and warranty disclaimers. " * 20
    )

    async def _run():
        await _seed_user_and_doc(
            db_module.async_session_maker, user_id, doc_id, "northwind.pdf"
        )
        chunks = await store.upsert_document_chunks(
            document_id=str(doc_id),
            owner_id=str(user_id),
            raw_text=doc_text,
            chunk_size=120,
            overlap=20,
        )
        assert len(chunks) >= 2
        return await store.query_field_chunks(
            document_id=str(doc_id),
            owner_id=str(user_id),
            query_text="invoice number total amount vendor",
            top_k=2,
        )

    hits = asyncio.get_event_loop().run_until_complete(_run())
    assert len(hits) == 2
    assert any("INV-99421" in h["text"] for h in hits)


def test_user_isolation_and_missing_owner():
    store = _make_store()
    doc_id = uuid.uuid4()
    user_a = uuid.UUID("77777777-7777-7777-7777-777777777777")
    user_b = uuid.uuid4()

    async def _run():
        await _seed_user_and_doc(
            db_module.async_session_maker, user_a, doc_id, "secret.pdf"
        )
        await store.upsert_document_chunks(
            document_id=str(doc_id),
            owner_id=str(user_a),
            raw_text="Invoice Number: INV-SECRET-001 Vendor Name: Alpha Corp Total Amount: 999.00",
            chunk_size=100,
            overlap=20,
        )
        other_user_hits = await store.query_field_chunks(
            document_id=str(doc_id),
            owner_id=str(user_b),
            query_text="invoice number",
            top_k=3,
        )
        assert other_user_hits == []

        with pytest.raises(ValueError):
            await store.query_field_chunks(
                document_id=str(doc_id),
                owner_id="",
                query_text="invoice number",
                top_k=3,
            )

    asyncio.get_event_loop().run_until_complete(_run())


def test_deletion_and_reprocessing_cleanup():
    store = _make_store()
    doc_id = uuid.uuid4()
    user_id = uuid.UUID("77777777-7777-7777-7777-777777777777")

    async def _run():
        await _seed_user_and_doc(
            db_module.async_session_maker, user_id, doc_id, "reprocess.pdf"
        )
        await store.upsert_document_chunks(
            document_id=str(doc_id),
            owner_id=str(user_id),
            raw_text="Old invoice number INV-OLD-111 from Legacy Vendor",
            chunk_size=100,
            overlap=10,
        )
        await store.upsert_document_chunks(
            document_id=str(doc_id),
            owner_id=str(user_id),
            raw_text="Updated invoice number INV-NEW-222 from Modern Vendor",
            chunk_size=100,
            overlap=10,
        )
        hits = await store.query_field_chunks(
            document_id=str(doc_id),
            owner_id=str(user_id),
            query_text="invoice number",
            top_k=5,
        )
        assert len(hits) == 1
        assert "INV-NEW-222" in hits[0]["text"]
        assert "INV-OLD-111" not in hits[0]["text"]

        await store.delete_document_chunks(
            document_id=str(doc_id), owner_id=str(user_id)
        )
        hits_after = await store.query_field_chunks(
            document_id=str(doc_id),
            owner_id=str(user_id),
            query_text="invoice number",
            top_k=5,
        )
        assert hits_after == []

    asyncio.get_event_loop().run_until_complete(_run())


def test_retrieval_failure_routes_to_human_review():
    store = _make_store()
    doc_id = uuid.uuid4()
    wf_id = uuid.uuid4()
    org_id = uuid.UUID("11111111-1111-1111-1111-111111111111")
    user_id = uuid.UUID("77777777-7777-7777-7777-777777777777")

    async def _run():
        await _seed_user_and_doc(
            db_module.async_session_maker, user_id, doc_id, "empty_invoice.pdf"
        )
        async with db_module.async_session_maker() as session:
            session.add(
                WorkflowRun(
                    id=wf_id, document_id=doc_id, status="running", current_step="ocr"
                )
            )
            await session.commit()

        state = {
            "document_id": str(doc_id),
            "organization_id": str(org_id),
            "user_id": str(user_id),
            "raw_text": "",
            "classification": "Invoice",
            "chunks": [],
            "retrieved_context": {},
            "field_citations": {},
            "retrieval_failed": False,
            "retrieval_error": None,
            "extracted_data": {},
            "validation_results": {
                "is_valid": False,
                "missing_fields": ["invoice_number"],
                "errors": [],
            },
            "confidence_score": 0.95,
            "confidence_rationale": "",
            "errors": [],
            "status": "processing",
            "token_usage": [],
        }

        with patch("app.agents.nodes.rag_service", store):
            state.update(await chunk_and_embed_agent(state))
            state.update(await retrieval_agent(state))
            state.update(await extraction_agent(state))
            state.update(await confidence_agent(state))
        return state

    final_state = asyncio.get_event_loop().run_until_complete(_run())
    assert final_state["retrieval_failed"] is True
    assert final_state["status"] == "review_needed"
    assert final_state["confidence_score"] <= 0.45


def test_missing_user_id_stops_with_error():
    store = _make_store()
    doc_id = uuid.uuid4()
    wf_id = uuid.uuid4()

    async def _run():
        async with db_module.async_session_maker() as session:
            session.add(
                Document(
                    id=doc_id,
                    organization_id=None,
                    user_id=None,
                    name="orphan.pdf",
                    storage_path="raw/orphan.pdf",
                    status="processing",
                    file_size=10,
                    mime_type="application/pdf",
                )
            )
            session.add(
                WorkflowRun(
                    id=wf_id, document_id=doc_id, status="running", current_step="ocr"
                )
            )
            await session.commit()

        state = {
            "document_id": str(doc_id),
            "organization_id": "11111111-1111-1111-1111-111111111111",
            "user_id": "",
            "raw_text": "Invoice Number: INV-123",
            "classification": "Invoice",
            "chunks": [],
            "retrieved_context": {},
            "field_citations": {},
            "retrieval_failed": False,
            "retrieval_error": None,
            "extracted_data": {},
            "validation_results": {},
            "confidence_score": 0.0,
            "confidence_rationale": "",
            "errors": [],
            "status": "processing",
            "token_usage": [],
        }

        with patch("app.agents.nodes.rag_service", store):
            return await chunk_and_embed_agent(state)

    result = asyncio.get_event_loop().run_until_complete(_run())
    assert result["status"] == "failed"
    assert result["retrieval_failed"] is True
    assert "user_id" in result["retrieval_error"]


def test_full_rag_pipeline_and_api_access_control():
    store = _make_store()
    doc_id = uuid.uuid4()
    wf_id = uuid.uuid4()
    user_id = uuid.UUID("77777777-7777-7777-7777-777777777777")
    other_user_id = uuid.uuid4()
    sample_bytes = (
        b"ACME SUPPLIES INVOICE\n"
        b"Invoice Number: INV-2026-881\n"
        b"Invoice Date: 2026-12-01\n"
        b"Vendor Name: Acme Supplies Ltd\n"
        b"Total Amount: 450.00\n"
    )

    async def _setup_and_run():
        await _seed_user_and_doc(
            db_module.async_session_maker, user_id, doc_id, "invoice_sample.pdf"
        )
        async with db_module.async_session_maker() as session:
            session.add(
                WorkflowRun(
                    id=wf_id,
                    document_id=doc_id,
                    status="running",
                    current_step="initialized",
                )
            )
            session.add(
                User(
                    id=other_user_id,
                    organization_id=None,
                    email=f"other_{other_user_id.hex[:6]}@acme.com",
                    hashed_password=get_password_hash("pass1234"),
                    role="user",
                    is_active=True,
                )
            )
            await session.commit()

        initial_state = {
            "document_id": str(doc_id),
            "organization_id": "",
            "user_id": str(user_id),
            "raw_text": "",
            "classification": "",
            "chunks": [],
            "retrieved_context": {},
            "field_citations": {},
            "retrieval_failed": False,
            "retrieval_error": None,
            "extracted_data": {},
            "validation_results": {},
            "confidence_score": 0.0,
            "confidence_rationale": "",
            "errors": [],
            "status": "processing",
            "token_usage": [],
        }

        with (
            patch("app.agents.nodes.rag_service", store),
            patch(
                "app.agents.nodes.storage.download_file_bytes",
                return_value=sample_bytes,
            ),
        ):
            final_state = await workflow_graph.ainvoke(initial_state)

        async with db_module.async_session_maker() as session:
            ext_res = await session.execute(
                select(ExtractedData).where(ExtractedData.document_id == doc_id)
            )
            ext = ext_res.scalar_one_or_none()
        return final_state, ext

    final_state, ext = asyncio.get_event_loop().run_until_complete(_setup_and_run())
    assert final_state["status"] in ("completed", "review_needed")
    assert final_state["retrieval_failed"] is False
    assert ext is not None
    assert ext.field_citations is not None
    assert len(ext.field_citations) > 0

    client = TestClient(app)
    other_email = None

    async def _get_other_email():
        async with db_module.async_session_maker() as session:
            u = (
                await session.execute(select(User).where(User.id == other_user_id))
            ).scalar_one()
            return u.email

    other_email = asyncio.get_event_loop().run_until_complete(_get_other_email())
    login_res = client.post(
        "/auth/login", json={"email": other_email, "password": "pass1234"}
    )
    assert login_res.status_code == 200
    other_token = login_res.json()["access_token"]
    res = client.get(
        f"/documents/{doc_id}/result",
        headers={"Authorization": f"Bearer {other_token}"},
    )
    assert res.status_code == 403


def test_real_postgresql_pgvector_rag():
    """Verify pgvector extension, 384-dim storage, cosine search, user isolation, and cascade delete on real PostgreSQL."""
    pg_url = os.getenv(
        "TEST_POSTGRES_URL",
        "postgresql+asyncpg://postgres:postgres@localhost:5432/ai_docs",
    )

    async def _run_pg():
        pg_engine = create_async_engine(pg_url, echo=False)
        try:
            async with pg_engine.begin() as conn:
                await conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
                await conn.run_sync(Base.metadata.create_all)
        except Exception as exc:
            await pg_engine.dispose()
            pytest.skip(
                f"Real PostgreSQL with pgvector not reachable at {pg_url}: {exc}"
            )

        pg_session_maker = async_sessionmaker(
            pg_engine, class_=AsyncSession, expire_on_commit=False
        )
        store = _make_store(session_maker=pg_session_maker)
        user_a = uuid.uuid4()
        user_b = uuid.uuid4()
        doc_id = uuid.uuid4()

        try:
            await _seed_user_and_doc(pg_session_maker, user_a, doc_id, "pg_invoice.pdf")
            await _seed_user_and_doc(
                pg_session_maker, user_b, uuid.uuid4(), "pg_other.pdf"
            )

            long_doc = (
                "Header terms and general conditions for standard procurement. " * 25
                + "\nInvoice Number: INV-PG-7741 Vendor Name: Aurora Systems Total Amount: 3420.50\n"
                + "Footer compliance clauses and banking routing notices. " * 25
            )
            chunks = await store.upsert_document_chunks(
                document_id=str(doc_id),
                owner_id=str(user_a),
                raw_text=long_doc,
                chunk_size=120,
                overlap=20,
            )
            assert len(chunks) >= 2

            # Real pgvector cosine distance query for owner A
            hits_a = await store.query_field_chunks(
                document_id=str(doc_id),
                owner_id=str(user_a),
                query_text="invoice number vendor total amount",
                top_k=2,
            )
            assert len(hits_a) == 2
            assert any("INV-PG-7741" in h["text"] for h in hits_a)

            # User B cannot retrieve User A's chunks
            hits_b = await store.query_field_chunks(
                document_id=str(doc_id),
                owner_id=str(user_b),
                query_text="invoice number",
                top_k=2,
            )
            assert hits_b == []

            # Deleting the Document cascades to document_chunks in real PostgreSQL
            async with pg_session_maker() as session:
                doc_obj = (
                    await session.execute(select(Document).where(Document.id == doc_id))
                ).scalar_one()
                await session.delete(doc_obj)
                await session.commit()

                remaining = (
                    (
                        await session.execute(
                            select(DocumentChunk).where(
                                DocumentChunk.document_id == doc_id
                            )
                        )
                    )
                    .scalars()
                    .all()
                )
                assert remaining == []
        finally:
            async with pg_session_maker() as session:
                for uid in (user_a, user_b):
                    u = (
                        await session.execute(select(User).where(User.id == uid))
                    ).scalar_one_or_none()
                    if u:
                        await session.delete(u)
                await session.commit()
            await pg_engine.dispose()

    asyncio.get_event_loop().run_until_complete(_run_pg())
