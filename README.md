# AI Document Intelligence Platform

Asynchronous document processing platform built with **FastAPI**, **LangGraph**, **PostgreSQL (`pgvector`)**, **Redis**, **MinIO**, and **Next.js**.

## Processing Pipeline

`OCR -> Classification -> Chunk & Embed (all-MiniLM-L6-v2, <=256 tokens) -> pgvector Retrieval -> Extraction -> Validation -> Confidence -> Human Review (if confidence < 0.80 or retrieval fails)`

## Key Features
- **LangGraph Multi-Agent Orchestration**: Modular nodes for OCR (`pytesseract`/`pypdf`), classification, token-bounded chunking & embedding, `pgvector` cosine retrieval, structured extraction with `field_citations`, programmatic validation, and confidence routing.
- **PostgreSQL + `pgvector`**: Stores 384-dimensional chunk embeddings in `document_chunks` with strict `user_id` + `document_id` filtering and cascade deletion.
- **Human-in-the-Loop Review**: Side-by-side reviewer UI displaying extracted fields, confidence scores, and supporting source chunks.

## Quickstart (Docker)

```bash
docker compose up -d --build
```

Run backend tests:
```bash
docker exec -e TEST_POSTGRES_URL=postgresql+asyncpg://postgres:postgres@postgres:5432/ai_docs doc_intel_api python -m pytest app/tests -v
```
