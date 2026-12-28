# DocGrounded: open-source invoice OCR and PDF to JSON

DocGrounded is a self-hosted document extraction platform and Agent Skill for open-source invoice OCR and PDF-to-JSON conversion. It processes invoices, receipts, purchase orders, contracts, and resumes with source quote verification, deterministic confidence scoring, Aadhaar/PAN masking, and human-in-the-loop review.

> **Demo:** *(Planned — add a recorded GIF using synthetic sample data before public launch.)*

## Quickstart

### 1. Backend (API + Pipeline)
```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Set a strong SECRET_KEY in .env (e.g. `openssl rand -hex 32`)
export SECRET_KEY="replace-with-a-long-random-secret-key"
alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --reload
```

### 2. Frontend (Next.js UI)
```bash
cd frontend
npm ci
npm run build
npm run start
```

### 3. Agent Skill (`doc-intelligence`)
Build the standalone skill bundle (no Docker, database, or repo checkout required at runtime):
```bash
python3 scripts/build_skill.py
```
This outputs `dist/doc-intelligence/` and `dist/doc-intelligence.zip`. Install into your agent's skills directory (for example `.agents/skills/doc-intelligence/` for Antigravity), install the skill's Python and OCR requirements:
```bash
python3 -m venv .venv-skill && source .venv-skill/bin/activate
pip install -r dist/doc-intelligence/requirements.txt
# Also install Tesseract OCR for scanned PDFs/images:
# macOS: brew install tesseract | Ubuntu/Debian: sudo apt-get install tesseract-ocr
```
Then run:
```bash
python3 dist/doc-intelligence/scripts/pipeline.py doctor
python3 dist/doc-intelligence/scripts/pipeline.py run --mode offline --input path/to/invoice.pdf
```
See [docs/SKILL_TESTS.md](docs/SKILL_TESTS.md) for tested vs untested agents.

## Community vs Enterprise

| Feature | Community (Apache-2.0) | Enterprise |
|---|---|---|
| OCR (text and scanned PDF, images) | Yes | Yes |
| 7-stage pipeline, source quotes, validation, deterministic confidence | Yes | Yes |
| Document types | Invoice, Receipt, Purchase Order, Contract, Resume | Additional document packs |
| Custom types (dynamic schema discovery) | No (`other` -> `review_needed`) | Yes |
| Human review screen | Approve / reject / edit | Planned: queues, multi-level approval |
| Accounts | Login, private documents per user | Planned: organisations, roles, SSO |
| Metrics | Basic workflow counts | Token/cost analytics dashboard |
| Storage | Local disk (default), S3-compatible (SeaweedFS) | Same |
| REST API, JSON/CSV export | Yes | Yes |
| Security fixes, Aadhaar/PAN masking, user data isolation | Yes, always | Yes |
| Agent Skill, offline mode, bring-your-own LLM key | Yes | Pro packs later |

See [ENTERPRISE.md](ENTERPRISE.md) and [docs/FEATURE_IMPLEMENTATION_STATUS.md](docs/FEATURE_IMPLEMENTATION_STATUS.md) for the three editions (Community, Business, Enterprise), the 10 Enterprise feature modules, and custom development options.

## Architecture
- `packages/doc_intel_core/`: Pure-Python OCR, classification, offline extraction, source-quote validation, Aadhaar/PAN masking, and deterministic confidence scoring (no web, DB, or S3 imports).
- `backend/`: FastAPI service, SQLAlchemy + Alembic migrations, LangGraph 7-stage workflow, local/S3 storage, and pgvector RAG.
- `frontend/`: Next.js 16 review and upload UI.
- `skills/doc-intelligence/`: Standalone Agent Skill and `scripts/build_skill.py` packager.

## Configuration
All configuration lives in `backend/.env` (see `backend/.env.example`):
- `SECRET_KEY` (required): JWT signing key; the backend refuses to start if missing or shorter than 16 characters.
- `CORS_ORIGINS`: Explicit allowed origins (no wildcard `*`).
- `USE_LOCAL_STORAGE`: `true` by default; set `false` and configure `S3_ENDPOINT`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_BUCKET` for S3-compatible object storage (e.g. SeaweedFS).
- `OPENAI_API_KEY` / `ANTHROPIC_API_KEY`: Optional; leave empty for deterministic offline extraction.
- `TESSERACT_CMD`: Optional path override for the `tesseract` binary.

## Security & Privacy
- Per-user document isolation enforced on every endpoint (`/documents`, `/result`, `/export`, `/review`, `/file`, `DELETE`).
- Magic-byte upload verification, file size/page/pixel limits, and path-traversal protection.
- Aadhaar-like (`XXXX XXXX 1234`) and PAN-like (`XXXXX1234X`) numbers are masked in extracted outputs; document text is never written to logs.
- Document text is treated as untrusted data, and every extracted value must match a source quote in the text or route to `review_needed`.
- Report vulnerabilities privately per [SECURITY.md](SECURITY.md).

## Known Limits
- Live image and scanned-PDF OCR require `tesseract-ocr` installed on the host.
- `doc-intelligence` has been tested with the standalone CLI and Antigravity skill layout; Claude Code, Codex CLI, and Cursor are currently **untested**.
- `pgvector` integration test skips when PostgreSQL is not running locally.

## Contributing & Licence
- Contributions require a DCO sign-off (`git commit -s`); see [CONTRIBUTING.md](CONTRIBUTING.md).
- Code is licensed under [Apache-2.0](LICENSE) (see [NOTICE](NOTICE) and [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)).
- The **DocGrounded** name and logo are not covered by the Apache-2.0 code licence.
- Contact: **leelanjans828@gmail.com**
