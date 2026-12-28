# Changelog

## [0.1.0] - 2026-12-28
### Added
- Initial open-source Community Edition of DocGrounded.
- 7-stage document extraction pipeline (`ocr`, `classification`, `chunk_and_embed`, `retrieval`, `extraction`, `validation`, `confidence`) supporting Invoice, Receipt, Purchase Order, Contract, and Resume.
- Source quote verification and deterministic confidence scoring in `packages/doc_intel_core`.
- Per-user document isolation, magic-byte upload validation, rate limiting, and Aadhaar/PAN masking.
- JSON and CSV export endpoint (`GET /documents/{id}/export`).
- Standalone `doc-intelligence` Agent Skill (`skills/doc-intelligence/` and `scripts/build_skill.py`).
