export type FeatureStatus =
  | "Available"
  | "Partially Available"
  | "In Development"
  | "Planned"
  | "Custom Development";

export interface EnterpriseFeatureModule {
  id: number;
  name: string;
  phase: string;
  status: FeatureStatus;
  description: string;
  businessValue: string;
  availableCapabilities: string[];
  plannedEnhancements: string[];
  customisationAvailability: string;
}

export const ENTERPRISE_POSITIONING = {
  vendor: "Pace Wisdom Solutions",
  customerMessage:
    "Our Enterprise offering is continuously evolving. Some advanced capabilities are already available, while others are currently under development or planned for upcoming releases. We also understand that every organisation has different document-processing requirements. If you need a specific feature, workflow, integration or business capability that is not currently available, our team can evaluate your requirements and discuss custom implementation options.",
  solutionsHeadline:
    "Start with our existing document intelligence capabilities. Expand with advanced Enterprise features as your business needs evolve. Request custom functionality when your workflows require something more.",
  pricingStatement: "Contact us for Enterprise pricing.",
  pricingNote:
    "Custom development, dedicated hosting, integrations, and support may be quoted separately after technical evaluation.",
} as const;

export const ENTERPRISE_MODULES: EnterpriseFeatureModule[] = [
  {
    id: 1,
    name: "Advanced Evidence-Based Extraction",
    phase: "Phase 1",
    status: "Partially Available",
    description:
      "Field-level source citations, page references, bounding coordinates, confidence calibration, and extraction audit history.",
    businessValue:
      "Eliminates silent AI hallucinations by tying every extracted field to verifiable document evidence.",
    availableCapabilities: [
      "Field-level chunk citations (chunk_id, chunk_index, text, similarity score)",
      "Page references in standalone doc_intel_core extraction",
      "Deterministic confidence scoring and source-quote verification",
      "AuditLog persistence on upload, reprocess, and review",
    ],
    plannedEnhancements: [
      "Visual bounding-box coordinates on PDF and image previews",
      "Confidence calibration tuning across document types",
      "Dedicated extraction audit-history timeline UI",
    ],
    customisationAvailability:
      "Custom citation formats and compliance evidence exports can be evaluated upon request.",
  },
  {
    id: 2,
    name: "Advanced Document Parsing",
    phase: "Phase 1",
    status: "Partially Available",
    description:
      "Modular parser adapter architecture supporting Tesseract OCR, optional Docling integration, complex tables, deskewing, and Office formats.",
    businessValue:
      "Handles real-world multi-page tables, rotated scans, and non-PDF business files reliably.",
    availableCapabilities: [
      "pypdf text extraction and AcroForm fillable PDF widget parsing",
      "pypdfium2 rendering + Tesseract OCR with grayscale/binarization fallback",
      "PNG, JPEG, TIFF, PDF, and plain-text ingestion",
    ],
    plannedEnhancements: [
      "Modular parser adapter with optional Docling integration",
      "Complex and multi-page table extraction",
      "Image rotation/deskewing, scan-quality detection, and multilingual OCR",
      "DOCX, XLSX, and PPTX document support",
    ],
    customisationAvailability:
      "Custom parsers for specialized layouts or regional languages can be evaluated.",
  },
  {
    id: 3,
    name: "Intelligent Business Validation",
    phase: "Phase 2",
    status: "Partially Available",
    description:
      "Deterministic Python business rules for required fields, tax and total math, supplier matching, and duplicate invoice detection.",
    businessValue:
      "Catches arithmetic errors, missing mandatory fields, and duplicate bills before posting to finance systems.",
    availableCapabilities: [
      "Deterministic validation of required schema fields and numeric types",
      "Non-negative total validation on invoices and receipts",
      "Normalized source-quote presence verification",
    ],
    plannedEnhancements: [
      "Custom validation rules engine and configurable policies",
      "Line-item, tax, and subtotal-to-total arithmetic verification",
      "Supplier master matching and duplicate invoice detection",
    ],
    customisationAvailability:
      "Organisation-specific tax, compliance, and exception rules can be built as custom modules.",
  },
  {
    id: 4,
    name: "Cross-Document Reconciliation",
    phase: "Phase 3",
    status: "Planned",
    description:
      "Automated three-way matching across Purchase Orders, Goods Receipt Notes (GRNs), and Supplier Invoices.",
    businessValue:
      "Prevents overpayment and speeds up accounts-payable close by surfacing quantity and price discrepancies.",
    availableCapabilities: [
      "Independent Purchase Order and Invoice extraction schemas exist in Community",
    ],
    plannedEnhancements: [
      "PO ↔ GRN ↔ Supplier Invoice linking and matching",
      "Quantity, unit-price, total, and supplier comparisons",
      "Configurable tolerances, discrepancy detection, and approval routing",
    ],
    customisationAvailability:
      "Custom 2-way or 3-way matching rules tailored to your ERP data model can be evaluated.",
  },
  {
    id: 5,
    name: "Advanced Human Review & Approval Workflows",
    phase: "Phase 4",
    status: "Partially Available",
    description:
      "Multi-level approvals, reviewer assignment, team permissions, escalations, SLA tracking, and complete audit trails.",
    businessValue:
      "Gives finance and operations teams structured sign-off controls on exceptions and high-value documents.",
    availableCapabilities: [
      "Review Queue UI for documents routed to review_needed",
      "Approve, reject, and inline edit actions with auditing comments",
      "Review and AuditLog database records",
    ],
    plannedEnhancements: [
      "Multi-level approval chains and threshold-based routing",
      "Reviewer assignment and team-based permissions",
      "Request-correction status, escalation workflows, and SLA tracking",
    ],
    customisationAvailability:
      "Custom approval hierarchies and notification hooks can be scoped per customer.",
  },
  {
    id: 6,
    name: "Automated Email & Cloud Ingestion",
    phase: "Phase 6",
    status: "Planned",
    description:
      "Automated ingestion from Gmail, Outlook, IMAP mailboxes, watched folders, and AWS S3 buckets with duplicate detection.",
    businessValue:
      "Eliminates manual file uploads by automatically capturing vendor invoices and attachments as they arrive.",
    availableCapabilities: [
      "Manual upload via Next.js UI and authenticated REST POST /documents/upload",
    ],
    plannedEnhancements: [
      "Gmail, Outlook, and IMAP mailbox connectors with attachment extraction",
      "Watched-folder and AWS S3 event-driven ingestion",
      "Automatic processing triggers, duplicate detection, and ingestion history",
    ],
    customisationAvailability:
      "Custom mailbox, SFTP, or cloud-bucket ingestion pipelines can be evaluated.",
  },
  {
    id: 7,
    name: "Enterprise APIs & Business Integrations",
    phase: "Phase 7",
    status: "Partially Available",
    description:
      "Webhooks with retries, Python SDK, Excel exports, and connectors for Tally, Zoho Books, QuickBooks, Xero, and ERPs.",
    businessValue:
      "Connects verified document data directly into accounting and downstream operational software.",
    availableCapabilities: [
      "Authenticated FastAPI REST endpoints with OpenAPI documentation",
      "JSON and CSV document export endpoints",
    ],
    plannedEnhancements: [
      "Webhook management with retry mechanisms",
      "Official Python SDK and Excel (.xlsx) exports",
      "Tally, Zoho Books, QuickBooks, Xero, and generic ERP integration framework",
    ],
    customisationAvailability:
      "Custom accounting, ERP, or internal API connectors can be developed upon evaluation.",
  },
  {
    id: 8,
    name: "Enterprise Document Intelligence Search",
    phase: "Phase 8",
    status: "Partially Available",
    description:
      "Organisation-wide semantic search, cross-document Q&A, invoice analytics, and supplier/date filtering.",
    businessValue:
      "Turns archived PDFs and scans into a searchable, evidence-backed operational knowledge base.",
    availableCapabilities: [
      "PostgreSQL pgvector 384-dim chunk storage (all-MiniLM-L6-v2)",
      "Per-user cosine similarity chunk retrieval in RAGService",
      "Document list filtering by status and doc_type_id",
    ],
    plannedEnhancements: [
      "Organisation-wide access-controlled search and Q&A",
      "Supplier-based search, date-range filters, and document comparison",
      "Invoice and token/cost analytics dashboards",
    ],
    customisationAvailability:
      "Custom analytics views and domain-specific search indices can be evaluated.",
  },
  {
    id: 9,
    name: "Enterprise Security & Governance",
    phase: "Phase 9",
    status: "Partially Available",
    description:
      "SSO, advanced RBAC, organisation isolation, retention policies, encryption, KMS, and private VPC deployment.",
    businessValue:
      "Meets strict enterprise IT, privacy, and compliance requirements for sensitive financial and HR documents.",
    availableCapabilities: [
      "JWT auth with Redis token blacklist and per-IP rate limiting",
      "Strict per-user document isolation across every API and pgvector query",
      "Magic-byte verification, path-traversal protection, and Aadhaar/PAN masking",
    ],
    plannedEnhancements: [
      "Single Sign-On (SAML/OIDC) and advanced RBAC",
      "Organisation-level multi-tenant isolation and audit reporting UI",
      "Retention policies, encryption/KMS, private VPC, and customer-controlled storage",
    ],
    customisationAvailability:
      "Custom SSO providers, retention schedules, and VPC hardening can be scoped.",
  },
  {
    id: 10,
    name: "Document Packs & Workflow Templates",
    phase: "Phase 5",
    status: "Partially Available",
    description:
      "Reusable document packs with schemas, AI instructions, validation rules, and test fixtures across business domains.",
    businessValue:
      "Accelerates onboarding of new document workflows without writing extraction schemas from scratch.",
    availableCapabilities: [
      "5 Community schemas: Invoice, Receipt, Purchase Order, Contract, Resume",
    ],
    plannedEnhancements: [
      "Expanded packs: GST invoices, GRNs, expense receipts, bank statements, shipping & vendor docs",
      "Pack-level validation rules, AI instructions, and reusable workflow templates",
      "Customer-requested custom document packs",
    ],
    customisationAvailability:
      "Custom document packs for your industry forms can be designed and delivered.",
  },
];

export const PRICING_FACTORS = [
  "Monthly document volume",
  "Number of users and reviewers",
  "Document storage requirements",
  "OCR & LLM processing requirements",
  "Hosting infrastructure (Managed Cloud vs Private VPC / On-Prem)",
  "Accounting / ERP integrations",
  "Custom development scope",
  "Support level & SLA",
] as const;

export const INDUSTRY_USE_CASES = [
  {
    industry: "Finance & Accounts Payable",
    detail:
      "Automate supplier invoice intake, validate totals, and route exceptions for human sign-off before ERP entry.",
  },
  {
    industry: "Supply Chain & Logistics",
    detail:
      "Process purchase orders, shipping manifests, and goods receipt notes with traceable line-item evidence.",
  },
  {
    industry: "Legal & Procurement",
    detail:
      "Extract parties, effective dates, expiration dates, and contract values with source-quote citations.",
  },
  {
    industry: "HR & Recruitment Operations",
    detail:
      "Parse candidate resumes into structured profiles while keeping sensitive identity fields masked.",
  },
] as const;
