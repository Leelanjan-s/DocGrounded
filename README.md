<p align="center">
  <img src=".github/assets/hero-banner.svg" alt="DocGrounded — Open-Source AI Document Intelligence Platform" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/Leelanjan-s/DocGrounded/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Leelanjan-s/DocGrounded/ci.yml?branch=main&label=CI&style=flat-square" alt="CI status" /></a>
  <a href="https://github.com/Leelanjan-s/DocGrounded/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-blue?style=flat-square" alt="Apache-2.0 License" /></a>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.12" />
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/PostgreSQL-pgvector-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL pgvector" />
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
</p>

<p align="center">
  <a href="#screenshots">Screenshots</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#editions-community-vs-business-vs-enterprise">Editions</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="https://leelanjan-s.github.io/DocGrounded/">Website</a>
</p>

# DocGrounded: open-source invoice OCR and PDF to JSON

DocGrounded (**AI Document Intelligence**) is a self-hosted document extraction platform and Agent Skill for open-source invoice OCR and PDF-to-JSON conversion. It processes invoices, receipts, purchase orders, contracts, and resumes with source quote verification, deterministic confidence scoring, Aadhaar/PAN masking, and human-in-the-loop review.

> **Website:** https://leelanjan-s.github.io/DocGrounded/

## How it works

<p align="center">
  <img src=".github/assets/pipeline-flow.svg" alt="How DocGrounded works: Ingest & OCR, Chunk & Embed, Extract & Ground, Validate & Score, Human Review" width="100%" />
</p>

## Screenshots

### Web App

<table>
  <tr>
    <td align="center" width="50%">
      <img src="website/public/screenshots/dashboard-overview.jpg" alt="Dashboard Overview" width="100%" />
      <br />
      <b>Dashboard Overview</b>
    </td>
    <td align="center" width="50%">
      <img src="website/public/screenshots/documents-table.jpg" alt="All Documents and Filters" width="100%" />
      <br />
      <b>All Documents &amp; Filters</b>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="website/public/screenshots/upload-pipeline.jpg" alt="Upload and Extraction Pipeline" width="100%" />
      <br />
      <b>Upload &amp; 5-Step Pipeline</b>
    </td>
    <td align="center" width="50%">
      <img src="website/public/screenshots/invoice-audit.jpg" alt="Commercial Invoice Audit" width="100%" />
      <br />
      <b>Invoice Audit &amp; Citations</b>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="website/public/screenshots/pdf-audit.jpg" alt="Resume Audit and Citations" width="100%" />
      <br />
      <b>Resume Audit &amp; Citations</b>
    </td>
    <td align="center" width="50%">
      <img src="website/public/screenshots/user-profile.jpg" alt="User Profile and Document Search" width="100%" />
      <br />
      <b>User Profile &amp; Search</b>
    </td>
  </tr>
</table>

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

## Editions: Community vs Business vs Enterprise

DocGrounded is available as a free, open-source **Community (Apache-2.0)** edition, with **Business** and customizable **Enterprise** offerings:

| Capability | Community (Free · Apache-2.0) | Business (Paid) | Enterprise (Customizable) |
|---|---|---|---|
| **OCR & Document Processing** | `Available` — PDF, AcroForm, PNG/JPEG/TIFF | `Partially Available` — Docling / tables | `Partially Available` — Custom parsers |
| **Classification & Extraction** | `Available` — 5 Community types + offline mode | `Partially Available` — Reusable packs | `Partially Available` — Custom types & packs |
| **Source Evidence** | `Available` — Chunk citations + quote check | `Partially Available` — Coordinates & audit history | `Partially Available` — Full compliance evidence |
| **Validation & Reconciliation** | `Available` — Required fields, types, totals | `Partially Available` — Configurable rules & PO/GRN | `Planned` — 3-way reconciliation & ERP rules |
| **Human Review & Approvals** | `Available` — Approve / reject / edit | `Partially Available` — Multi-level approvals | `Partially Available` — SLA tracking & escalations |
| **Ingestion & Integrations** | `Available` — UI upload, REST API, JSON/CSV | `Planned` — Email/folder ingestion, webhooks | `Planned` — Tally, Zoho, QuickBooks, Xero, ERP |
| **Search & Analytics** | `Available` — Per-user `pgvector` + basic counts | `Planned` — Org search & team admin | `Planned` — Cross-doc Q&A & analytics |
| **Security & Hosting** | `Available` — JWT, user isolation, Docker, local/S3-compat | `Partially Available` — Team administration | `Planned` — SSO, RBAC, AWS VPC, managed hosting, SLA |

### Ten Enterprise Feature Modules

| # | Module | Status |
|---|---|---|
| 1 | Advanced Evidence-Based Extraction | `Partially Available` |
| 2 | Advanced Document Parsing (Tesseract + optional Docling) | `Partially Available` |
| 3 | Intelligent Business Validation & Duplicate Detection | `Partially Available` |
| 4 | Cross-Document Reconciliation (PO ↔ GRN ↔ Invoice) | `Planned` |
| 5 | Advanced Human Review & Approval Workflows | `Partially Available` |
| 6 | Automated Email & Cloud Ingestion | `Planned` |
| 7 | Enterprise APIs, Webhooks & ERP Integrations | `Partially Available` |
| 8 | Enterprise Document Intelligence Search & Analytics | `Partially Available` |
| 9 | Enterprise Security, SSO & Governance | `Partially Available` |
| 10 | Reusable Document Packs & Workflow Templates | `Partially Available` |

> Our Enterprise offering is continuously evolving. Some capabilities are already available, while others are in development or planned. Custom integrations and workflows can be evaluated upon request.

See [ENTERPRISE.md](ENTERPRISE.md), [docs/FEATURE_IMPLEMENTATION_STATUS.md](docs/FEATURE_IMPLEMENTATION_STATUS.md), and [docs/CUSTOM_ENTERPRISE_DEVELOPMENT.md](docs/CUSTOM_ENTERPRISE_DEVELOPMENT.md) for full details.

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
