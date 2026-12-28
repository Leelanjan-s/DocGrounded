# Enterprise Feature Modules

This specification covers the ten Enterprise feature modules for **AI Document Intelligence (DocGrounded)**. Statuses reflect actual repository inspection; see [FEATURE_IMPLEMENTATION_STATUS.md](FEATURE_IMPLEMENTATION_STATUS.md) for the live status matrix.

## Feature 1: Advanced Evidence-Based Extraction — `Partially Available`
- **Available:** Field-level chunk citations (`chunk_id`, `chunk_index`, `text`, similarity `score`), page references in `doc_intel_core`, deterministic confidence scoring, source-quote verification, and `AuditLog` records.
- **Planned:** Visual bounding-box coordinates on PDF/image previews, confidence calibration, and extraction audit-history UI.

## Feature 2: Advanced Document Parsing — `Partially Available`
- **Available:** Modular core in `packages/doc_intel_core/ocr.py` supporting `pypdf`, `pypdfium2`, Tesseract OCR (`pytesseract`), Pillow, and AcroForm fillable PDF widgets.
- **Planned:** Optional Docling parser adapter, complex and multi-page table extraction, image rotation/deskewing, scan-quality detection, multilingual OCR, and DOCX/XLSX/PPTX support.

## Feature 3: Intelligent Business Validation — `Partially Available`
- **Available:** Deterministic Python validation (`packages/doc_intel_core/validate.py`) for required fields, numeric types, non-negative invoice/receipt totals, and normalized source-quote grounding.
- **Planned:** Custom validation rules engine, tax/subtotal/total arithmetic verification, supplier record matching, duplicate invoice detection, and configurable validation policies.

## Feature 4: Cross-Document Reconciliation — `Planned`
- **Available:** Independent Purchase Order and Invoice schemas exist in Community.
- **Planned:** 2-way and 3-way matching across Purchase Orders, Goods Receipt Notes (GRNs), and Supplier Invoices with quantity/unit-price/total comparisons, supplier matching, configurable tolerances, discrepancy detection, exception reporting, and approval routing.

## Feature 5: Advanced Human Review and Approval Workflows — `Partially Available`
- **Available:** Review Queue UI, side-by-side original document viewer, Approve / Reject / Edit actions, auditing comments, and `Review` + `AuditLog` persistence.
- **Planned:** Multi-level approval chains, reviewer assignment, team-based permissions, request-correction state, escalation workflows, SLA tracking, and reviewer activity history UI.

## Feature 6: Automated Email and Cloud Ingestion — `Planned`
- **Available:** Manual UI upload and authenticated `POST /documents/upload`.
- **Planned:** Gmail, Outlook, and IMAP integrations, email attachment extraction, watched-folder processing, AWS S3 event-driven ingestion, duplicate detection, and ingestion history.

## Feature 7: Enterprise APIs and Business Integrations — `Partially Available`
- **Available:** Authenticated FastAPI REST API with OpenAPI docs and JSON/CSV export endpoints.
- **Planned:** Webhook management with retries, Python SDK, Excel (`.xlsx`) exports, generic HTTP integrations, and connectors for Tally, Zoho Books, QuickBooks, Xero, and ERPs.

## Feature 8: Enterprise Document Intelligence Search — `Partially Available`
- **Available:** Per-user `pgvector` 384-dim embeddings (`all-MiniLM-L6-v2`) and cosine similarity retrieval (`RAGService`), plus status/doc-type filtering on `GET /documents`.
- **Planned:** Organisation-wide search, advanced filters, cross-document Q&A, invoice analytics, supplier/date search, document comparison, and access-controlled retrieval across teams.

## Feature 9: Enterprise Security and Governance — `Partially Available`
- **Available:** JWT auth + Redis token blacklist, per-IP rate limiting, strict per-user document isolation, magic-byte upload checks, size/page/pixel limits, path-traversal protection, and Aadhaar/PAN masking.
- **Planned:** SSO (SAML/OIDC), advanced RBAC, organisation-level isolation, audit reporting UI, retention policies, secure deletion schedules, encryption/KMS, secret management, private VPC deployment, and customer-controlled storage.

## Feature 10: Document Packs and Workflow Templates — `Partially Available`
- **Available:** 5 built-in Community schemas (`Invoice`, `Receipt`, `Purchase Order`, `Contract`, `Resume`).
- **Planned:** Reusable packs for GST invoices, Purchase Orders, GRNs, expense receipts, bank statements, contracts, shipping documents, and vendor documents—each with schemas, AI instructions, validation rules, JSON structures, test documents, and workflows. Customers can request additional custom packs.
