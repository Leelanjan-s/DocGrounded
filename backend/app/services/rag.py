import math
import re
import uuid
from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional, Tuple

from app.core.config import settings
from app.db import database as db
from app.models.models import DocumentChunk
from loguru import logger
from sqlalchemy import delete, select


class EmbeddingProvider(ABC):
    """Abstract interface for text embedding and token-aware splitting."""

    @property
    @abstractmethod
    def max_tokens(self) -> int:
        """Maximum input tokens supported without truncation."""

    @abstractmethod
    def tokenize(self, text: str) -> List[int]:
        """Encode text into token IDs without special tokens."""

    @abstractmethod
    def decode_tokens(self, token_ids: List[int]) -> str:
        """Decode token IDs back into text."""

    def tokenize_with_offsets(self, text: str) -> Optional[List[Tuple[int, int]]]:
        """Return (char_start, char_end) offsets per token in the original text, if supported."""
        return None

    @abstractmethod
    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        """Generate dense vector embeddings for a list of texts."""


class SentenceTransformerEmbeddingProvider(EmbeddingProvider):
    """Local sentence-transformers provider (default: all-MiniLM-L6-v2, 384-dim, 256 max tokens)."""

    def __init__(
        self, model_name: str = settings.EMBEDDING_MODEL, max_seq_length: int = 256
    ):
        self.model_name = model_name
        self._max_tokens = max_seq_length
        self._model = None

    def _get_model(self):
        if self._model is None:
            from sentence_transformers import SentenceTransformer

            logger.info(f"Loading sentence-transformers model: {self.model_name}")
            self._model = SentenceTransformer(self.model_name)
            model_max = getattr(self._model, "max_seq_length", None)
            if isinstance(model_max, int) and model_max > 0:
                self._max_tokens = min(self._max_tokens, model_max)
        return self._model

    @property
    def max_tokens(self) -> int:
        return self._max_tokens

    def tokenize(self, text: str) -> List[int]:
        model = self._get_model()
        tokenizer = getattr(model, "tokenizer", None)
        if tokenizer is not None:
            return tokenizer.encode(text, add_special_tokens=False)
        return [abs(hash(tok)) % 100000 for tok in re.findall(r"\S+", text)]

    def decode_tokens(self, token_ids: List[int]) -> str:
        model = self._get_model()
        tokenizer = getattr(model, "tokenizer", None)
        if tokenizer is not None:
            return tokenizer.decode(token_ids, skip_special_tokens=True).strip()
        return ""

    def tokenize_with_offsets(self, text: str) -> Optional[List[Tuple[int, int]]]:
        model = self._get_model()
        tokenizer = getattr(model, "tokenizer", None)
        if tokenizer is not None and getattr(tokenizer, "is_fast", False):
            encoded = tokenizer(
                text,
                add_special_tokens=False,
                return_offsets_mapping=True,
                truncation=False,
            )
            return [(s, e) for s, e in encoded["offset_mapping"] if e > s]
        return None

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        if not texts:
            return []
        model = self._get_model()
        vectors = model.encode(texts, normalize_embeddings=True)
        return [vec.tolist() for vec in vectors]


def chunk_text(
    text: str,
    document_id: str,
    chunk_size: int = settings.RAG_CHUNK_SIZE,
    overlap: int = settings.RAG_CHUNK_OVERLAP,
    embedding_provider: Optional[EmbeddingProvider] = None,
    max_tokens: int = settings.RAG_MAX_TOKENS_PER_CHUNK,
) -> List[Dict[str, Any]]:
    """Split text into overlapping token-bounded chunks so no chunk exceeds max_tokens."""
    if not text or not text.strip():
        return []
    if not document_id:
        raise ValueError("document_id is required for chunking.")

    effective_max = (
        min(max_tokens, embedding_provider.max_tokens)
        if embedding_provider
        else max_tokens
    )
    if chunk_size < 1 or chunk_size > effective_max:
        raise ValueError(
            f"chunk_size ({chunk_size}) must be between 1 and {effective_max} tokens."
        )
    if overlap < 0 or overlap >= chunk_size:
        raise ValueError(
            f"overlap ({overlap}) must be >= 0 and < chunk_size ({chunk_size})."
        )

    step = chunk_size - overlap
    chunks: List[Dict[str, Any]] = []

    if embedding_provider is not None:
        offsets = embedding_provider.tokenize_with_offsets(text)
        if offsets is not None:
            if not offsets:
                return []
            idx = 0
            for start in range(0, len(offsets), step):
                window = offsets[start : start + chunk_size]
                if not window:
                    break
                char_start = window[0][0]
                char_end = window[-1][1]
                chunk_str = text[char_start:char_end].strip()
                if chunk_str:
                    chunks.append(
                        {
                            "chunk_id": f"{document_id}::chunk_{idx}",
                            "chunk_index": idx,
                            "text": chunk_str,
                            "token_count": len(window),
                        }
                    )
                    idx += 1
                if start + chunk_size >= len(offsets):
                    break
            return chunks

        token_ids = embedding_provider.tokenize(text)
        if not token_ids:
            return []
        idx = 0
        for start in range(0, len(token_ids), step):
            window = token_ids[start : start + chunk_size]
            if not window:
                break
            chunk_str = embedding_provider.decode_tokens(window).strip()
            if chunk_str:
                chunks.append(
                    {
                        "chunk_id": f"{document_id}::chunk_{idx}",
                        "chunk_index": idx,
                        "text": chunk_str,
                        "token_count": len(window),
                    }
                )
                idx += 1
            if start + chunk_size >= len(token_ids):
                break
        return chunks

    tokens = re.findall(r"\S+", text)
    idx = 0
    for start in range(0, len(tokens), step):
        window = tokens[start : start + chunk_size]
        if not window:
            break
        chunks.append(
            {
                "chunk_id": f"{document_id}::chunk_{idx}",
                "chunk_index": idx,
                "text": " ".join(window),
                "token_count": len(window),
            }
        )
        idx += 1
        if start + chunk_size >= len(tokens):
            break
    return chunks


def _cosine_similarity(a: List[float], b: List[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0.0 or nb == 0.0:
        return 0.0
    return dot / (na * nb)


class VectorStoreService:
    """PostgreSQL + pgvector store with strict user_id + document_id isolation."""

    def __init__(
        self,
        embedding_provider: Optional[EmbeddingProvider] = None,
        session_maker: Any = None,
    ):
        self.embedding_provider = (
            embedding_provider or SentenceTransformerEmbeddingProvider()
        )
        self._session_maker = session_maker

    def _get_session_maker(self):
        return self._session_maker or db.async_session_maker

    @staticmethod
    def _validate_scope(document_id: str, owner_id: str) -> Tuple[uuid.UUID, uuid.UUID]:
        if not document_id or not str(document_id).strip():
            raise ValueError("document_id is required.")
        if not owner_id or not str(owner_id).strip():
            raise ValueError("user_id is required and cannot be empty.")
        return uuid.UUID(str(document_id)), uuid.UUID(str(owner_id))

    async def delete_document_chunks(self, document_id: str, owner_id: str) -> None:
        """Delete all stored chunks for a specific document and user_id."""
        doc_uuid, user_uuid = self._validate_scope(document_id, owner_id)
        session_maker = self._get_session_maker()
        async with session_maker() as session:
            await session.execute(
                delete(DocumentChunk).where(
                    DocumentChunk.document_id == doc_uuid,
                    DocumentChunk.user_id == user_uuid,
                )
            )
            await session.commit()

    async def upsert_document_chunks(
        self,
        document_id: str,
        owner_id: str,
        raw_text: str,
        chunk_size: int = settings.RAG_CHUNK_SIZE,
        overlap: int = settings.RAG_CHUNK_OVERLAP,
    ) -> List[Dict[str, Any]]:
        """Delete old chunks, split text into token-sized chunks, embed (384-dim), and store in Postgres."""
        doc_uuid, user_uuid = self._validate_scope(document_id, owner_id)
        await self.delete_document_chunks(document_id, owner_id)

        chunks = chunk_text(
            text=raw_text,
            document_id=str(doc_uuid),
            chunk_size=chunk_size,
            overlap=overlap,
            embedding_provider=self.embedding_provider,
            max_tokens=settings.RAG_MAX_TOKENS_PER_CHUNK,
        )
        if not chunks:
            return []

        texts = [c["text"] for c in chunks]
        embeddings = self.embedding_provider.embed_texts(texts)

        session_maker = self._get_session_maker()
        async with session_maker() as session:
            for chunk, emb in zip(chunks, embeddings):
                if len(emb) != settings.RAG_EMBEDDING_DIM:
                    raise ValueError(
                        f"Expected {settings.RAG_EMBEDDING_DIM}-dim embedding, got {len(emb)}"
                    )
                row_id = uuid.uuid4()
                chunk["chunk_id"] = str(row_id)
                session.add(
                    DocumentChunk(
                        id=row_id,
                        document_id=doc_uuid,
                        user_id=user_uuid,
                        chunk_index=chunk["chunk_index"],
                        text=chunk["text"],
                        token_count=chunk["token_count"],
                        embedding=emb,
                    )
                )
            await session.commit()
        return chunks

    async def query_field_chunks(
        self,
        document_id: str,
        owner_id: str,
        query_text: str,
        top_k: int = settings.RAG_TOP_K,
    ) -> List[Dict[str, Any]]:
        """Retrieve top_k chunks for a field query, strictly filtered by user_id and document_id."""
        doc_uuid, user_uuid = self._validate_scope(document_id, owner_id)
        if not query_text or not query_text.strip():
            return []

        query_embedding = self.embedding_provider.embed_texts([query_text])[0]
        limit_k = max(1, top_k)

        session_maker = self._get_session_maker()
        async with session_maker() as session:
            dialect = session.bind.dialect.name if session.bind else "sqlite"
            if dialect == "postgresql":
                dist_expr = DocumentChunk.embedding.cosine_distance(
                    query_embedding
                ).label("distance")
                stmt = (
                    select(DocumentChunk, dist_expr)
                    .where(
                        DocumentChunk.user_id == user_uuid,
                        DocumentChunk.document_id == doc_uuid,
                    )
                    .order_by(dist_expr.asc())
                    .limit(limit_k)
                )
                result = await session.execute(stmt)
                rows = result.all()
                return [
                    {
                        "chunk_id": str(chunk.id),
                        "chunk_index": chunk.chunk_index,
                        "text": chunk.text,
                        "token_count": chunk.token_count,
                        "score": round(max(0.0, 1.0 - float(distance)), 4),
                    }
                    for chunk, distance in rows
                    if chunk.user_id == user_uuid and chunk.document_id == doc_uuid
                ]

            # Fallback similarity ranking for in-memory SQLite tests
            stmt = select(DocumentChunk).where(
                DocumentChunk.user_id == user_uuid,
                DocumentChunk.document_id == doc_uuid,
            )
            result = await session.execute(stmt)
            rows = result.scalars().all()
            scored = []
            for chunk in rows:
                if chunk.user_id != user_uuid or chunk.document_id != doc_uuid:
                    continue
                sim = _cosine_similarity(query_embedding, list(chunk.embedding))
                scored.append(
                    {
                        "chunk_id": str(chunk.id),
                        "chunk_index": chunk.chunk_index,
                        "text": chunk.text,
                        "token_count": chunk.token_count,
                        "score": round(max(0.0, sim), 4),
                    }
                )
            scored.sort(key=lambda item: item["score"], reverse=True)
            return scored[:limit_k]


rag_service = VectorStoreService()
