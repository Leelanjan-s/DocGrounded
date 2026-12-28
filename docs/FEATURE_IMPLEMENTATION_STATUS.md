# Feature Implementation Status Matrix

Status definitions:
- **Available** — Implemented and verified in the repository.
- **Partially Available** — Core foundation exists; Enterprise enhancements are planned.
- **In Development** — Currently being implemented.
- **Planned** — Proposed for a future development phase.
- **Custom Development** — Evaluated upon customer request.

| # | Enterprise Module | Phase | Status | Verified Available Foundation | Planned Enhancements |
|---|---|---|---|---|---|
| 1 | Advanced Evidence-Based Extraction | Phase 1 | **Partially Available** | `field_citations`, `doc_intel_core` page refs, deterministic confidence, quote verification, `AuditLog` | Bounding-box coordinates, confidence calibration, audit-history UI |
| 2 | Advanced Document Parsing | Phase 1 | **Partially Available** | `pypdf`, `pypdfium2`, Tesseract OCR, Pillow, AcroForm widget parsing | Optional Docling adapter, complex/multi-page tables, deskewing, scan-quality, multilingual OCR, DOCX/XLSX/PPTX |
| 3 | Intelligent Business Validation | Phase 2 | **Partially Available** | Required fields, numeric types, non-negative totals, quote-in-text verification | Custom rule engine, tax/total math, supplier matching, duplicate invoice detection, policies |
| 4 | Cross-Document Reconciliation | Phase 3 | **Planned** | Independent PO & Invoice schemas | PO ↔ GRN ↔ Invoice 3-way matching, tolerances, discrepancy detection, exception reporting |
| 5 | Advanced Human Review & Approval Workflows | Phase 4 | **Partially Available** | Review Queue, Approve/Reject/Edit, auditing comments, `Review` & `AuditLog` tables | Multi-level approvals, reviewer assignment, team permissions, request-correction, escalations, SLA tracking |
| 6 | Automated Email & Cloud Ingestion | Phase 6 | **Planned** | UI upload & `POST /documents/upload` | Gmail, Outlook, IMAP, watched folders, AWS S3 triggers, duplicate detection, ingestion history |
| 7 | Enterprise APIs & Business Integrations | Phase 7 | **Partially Available** | FastAPI REST API + OpenAPI, JSON/CSV export | Webhooks with retries, Python SDK, Excel export, Tally, Zoho Books, QuickBooks, Xero, ERP framework |
| 8 | Enterprise Document Intelligence Search | Phase 8 | **Partially Available** | Per-user `pgvector` 384-dim embeddings & cosine retrieval (`RAGService`), basic list filters | Organisation-wide search, cross-doc Q&A, invoice analytics, supplier/date filters, comparison |
| 9 | Enterprise Security & Governance | Phase 9 | **Partially Available** | JWT + Redis blacklist, rate limits, per-user isolation, magic-byte & path guards, Aadhaar/PAN masking | SSO, advanced RBAC, org isolation, retention policies, KMS encryption, private VPC, audit UI |
| 10 | Document Packs & Workflow Templates | Phase 5 | **Partially Available** | 5 Community schemas (`Invoice`, `Receipt`, `Purchase Order`, `Contract`, `Resume`) | GST invoices, GRNs, expense receipts, bank statements, shipping & vendor packs + custom pack requests |
