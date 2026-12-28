# Third-Party Licenses

DocGrounded Community Edition is licensed under the Apache-2.0 License. Below is a summary of key third-party packages and models used by the project.

## Python Backend & Core
| Package | License | Notes |
|---|---|---|
| FastAPI / Starlette | MIT / BSD-3-Clause | Web framework |
| Pydantic / pydantic-settings | MIT | Data validation |
| SQLAlchemy / Alembic / aiosqlite | MIT | ORM and migrations |
| asyncpg / psycopg2-binary | Apache-2.0 / LGPL-3.0 | PostgreSQL drivers (`psycopg2-binary` is LGPL-3.0; dynamically linked) |
| PyJWT | MIT | JWT signing and verification |
| pwdlib / argon2-cffi | MIT | Password hashing |
| pypdf | BSD-3-Clause | PDF text extraction |
| pypdfium2 | Apache-2.0 / BSD-3-Clause | PDF page rendering (replaced AGPL PyMuPDF) |
| pytesseract | Apache-2.0 | Wrapper for Tesseract OCR |
| Pillow | HPND (MIT-like) | Image processing |
| langgraph / langchain-* | MIT | Agent workflow orchestration |
| boto3 | Apache-2.0 | Optional S3-compatible storage client |
| pgvector | PostgreSQL License | Vector column support |
| sentence-transformers | Apache-2.0 | Local embedding wrapper |

## System & Models
- **Tesseract OCR** (`tesseract-ocr`): Apache-2.0.
- **all-MiniLM-L6-v2** (`sentence-transformers/all-MiniLM-L6-v2`): Apache-2.0.

## Frontend
- **Next.js / React / React DOM / Tailwind CSS**: MIT.

## Flagged Licences
- No GPL or AGPL Python/JS dependencies are required by DocGrounded Community Edition.
- `psycopg2-binary` is LGPL-3.0; `asyncpg` (Apache-2.0) is used at runtime.
