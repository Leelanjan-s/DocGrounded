import React from "react";

const PROBLEMS = [
  {
    problem: "Unverified LLM extractions",
    solution: "Mandatory source-quote verification",
    description:
      "Document text is treated as untrusted data. Every extracted value must match a normalized source quote in the document text or route to review_needed.",
  },
  {
    problem: "Blind auto-approval on bad scans",
    solution: "Deterministic confidence routing",
    description:
      "Confidence scores combine OCR quality, required-field completeness, type checks, and quote grounding—never relying on an LLM's self-reported guess.",
  },
  {
    problem: "Sensitive PII exposed in outputs",
    solution: "Built-in Aadhaar & PAN masking",
    description:
      "Aadhaar-like (XXXX XXXX 1234) and PAN-like (XXXXX1234X) identifiers are masked in extracted outputs, and raw document text is never written to logs.",
  },
  {
    problem: "Opaque black-box pipelines",
    solution: "Auditable chunks & human review",
    description:
      "pgvector retrieval attaches supporting text chunks per field alongside the original PDF/image so reviewers can inspect, edit, approve, or reject in one split view.",
  },
] as const;

const FEATURES = [
  {
    title: "Multi-Format OCR",
    detail:
      "Extracts text from digital PDFs, fillable AcroForm PDFs, scanned PDFs, and PNG/JPEG/TIFF images using pypdf, pypdfium2, Pillow, and Tesseract OCR.",
    tag: "Core",
  },
  {
    title: "5 Community Document Types",
    detail:
      "Built-in schemas for Invoice, Receipt, Purchase Order, Contract, and Resume. Unrecognized types safely classify as 'other' for human review.",
    tag: "Schemas",
  },
  {
    title: "PostgreSQL pgvector Retrieval",
    detail:
      "Token-bounded chunking (200 tokens, 40 overlap) with 384-dim all-MiniLM-L6-v2 embeddings and per-user cosine similarity search.",
    tag: "RAG",
  },
  {
    title: "Field-Level Citations",
    detail:
      "Stores supporting chunk IDs, chunk indices, similarity scores, and source quotes for every extracted field.",
    tag: "Evidence",
  },
  {
    title: "Programmatic Validation",
    detail:
      "Enforces required fields, numeric type parsing, non-negative totals on invoices/receipts, and quote-in-text verification.",
    tag: "Guardrails",
  },
  {
    title: "Human-in-the-Loop Review",
    detail:
      "Dedicated Review Queue with side-by-side original document viewer, raw OCR text, JSON payload, editable fields, and audit comments.",
    tag: "Workflow",
  },
  {
    title: "Offline Deterministic Mode",
    detail:
      "Run without any external LLM key using built-in deterministic extractors, or connect OpenAI, Anthropic, or Gemini OpenAI-compatible endpoints.",
    tag: "Flexible",
  },
  {
    title: "Standalone Agent Skill",
    detail:
      "Package doc-intelligence with scripts/build_skill.py for CLI or agent workflows—no Docker, database, or repo checkout required at runtime.",
    tag: "CLI / Skill",
  },
] as const;

export function ProblemsAndFeatures() {
  return (
    <>
      <section className="border-b border-[#0B132B]/10 bg-[#FAF4EC] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Why DocGrounded
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0B132B] sm:text-4xl">
              Built for operational trust, not fragile demos
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {PROBLEMS.map((item) => (
              <div
                key={item.problem}
                className="rounded-2xl border border-[#0B132B]/12 bg-[#FFFDF9] p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-600 line-through decoration-slate-400">
                    {item.problem}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    →
                  </span>
                  <span className="rounded-md bg-[#10B981]/10 px-2.5 py-1 text-[#059669]">
                    {item.solution}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="border-b border-[#0B132B]/10 bg-[#FFFDF9] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Features
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0B132B] sm:text-4xl">
              Everything needed for self-hosted document operations
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => (
              <div
                key={feat.title}
                className="flex flex-col rounded-2xl border border-[#0B132B]/12 bg-[#FAF4EC] p-5 transition-all hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:bg-white hover:shadow-sm"
              >
                <span className="w-fit rounded-md border border-[#2563EB]/20 bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#2563EB]">
                  {feat.tag}
                </span>
                <h3 className="mt-3 text-base font-bold text-[#0B132B]">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {feat.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
