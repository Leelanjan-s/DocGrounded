"use client";

import React, { useState } from "react";

interface WorkflowStage {
  id: string;
  step: string;
  title: string;
  component: string;
  summary: string;
  detail: string;
  outputBadge: string;
}

const STAGES: WorkflowStage[] = [
  {
    id: "upload",
    step: "01",
    title: "Upload",
    component: "FastAPI · Storage",
    summary: "Validate magic bytes, size, page, and pixel limits.",
    detail:
      "Accepts PDF, PNG, JPEG, and TIFF up to 10 MB, 50 pages, and 25M pixels. Files are stored per user on local disk or S3-compatible object storage (MinIO / SeaweedFS).",
    outputBadge: "status: uploaded",
  },
  {
    id: "ocr",
    step: "02",
    title: "OCR",
    component: "pypdf · pypdfium2 · Tesseract",
    summary: "Extract text from digital PDFs, fillable forms, and scans.",
    detail:
      "Reads native PDF text layers and AcroForm widget fields, and renders scanned pages via pypdfium2 + Tesseract OCR with grayscale and binarization fallbacks.",
    outputBadge: "ocr_quality: 0.0–1.0",
  },
  {
    id: "classify",
    step: "03",
    title: "Classify",
    component: "LangGraph · LLM / Offline",
    summary: "Route into 5 supported Community types or 'other'.",
    detail:
      "Classifies documents as Invoice, Receipt, Purchase Order, Contract, or Resume. Unrecognized types return 'other' and route to human review.",
    outputBadge: "doc_type | other",
  },
  {
    id: "extract",
    step: "04",
    title: "Extract",
    component: "Schema Extractor",
    summary: "Populate typed JSON fields using LLM or deterministic mode.",
    detail:
      "Supports OpenAI, Anthropic, or Gemini OpenAI-compatible endpoints, plus deterministic offline regex extraction when no LLM key is configured. Masks Aadhaar and PAN numbers.",
    outputBadge: "structured JSON",
  },
  {
    id: "evidence",
    step: "05",
    title: "Evidence",
    component: "pgvector · all-MiniLM-L6-v2",
    summary: "Attach 384-dim semantic chunk citations per field.",
    detail:
      "Splits document text into token-bounded chunks (200 tokens, 40 overlap), stores 384-dim embeddings in PostgreSQL pgvector, and retrieves supporting chunks per user.",
    outputBadge: "field_citations[]",
  },
  {
    id: "validate",
    step: "06",
    title: "Validate",
    component: "Programmatic Rules",
    summary: "Verify required fields, types, totals, and source quotes.",
    detail:
      "Checks required schema fields, numeric types, non-negative totals, and exact normalized source-quote presence in the document text to catch ungrounded values.",
    outputBadge: "is_valid: bool",
  },
  {
    id: "review",
    step: "07",
    title: "Human Review",
    component: "Next.js Split View",
    summary: "Confidence routing sends uncertain docs to Review Queue.",
    detail:
      "Deterministic confidence scoring routes incomplete, ungrounded, or low-OCR-quality extractions to review_needed. Reviewers can inspect the original doc, edit fields, approve, or reject.",
    outputBadge: "review_needed | completed",
  },
  {
    id: "export",
    step: "08",
    title: "Export",
    component: "REST API · JSON / CSV",
    summary: "Download verified records scoped to the owning user.",
    detail:
      "Export structured extraction payloads and field confidence scores as JSON or CSV via authenticated endpoints with strict per-user isolation.",
    outputBadge: "JSON / CSV",
  },
];

export function WorkflowPipeline() {
  const [activeId, setActiveId] = useState<string>("evidence");
  const activeStage = STAGES.find((s) => s.id === activeId) ?? STAGES[0];

  return (
    <section
      className="border-b py-20"
      style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            End-to-End Pipeline
          </p>
          <h2
            className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ color: "var(--ink-strong)" }}
          >
            Eight verifiable stages from raw file to audited JSON
          </h2>
          <p className="mt-3 text-base" style={{ color: "var(--ink-soft)" }}>
            Every document moves through a LangGraph state machine where
            extraction is treated as untrusted until validated against source
            quotes and deterministic confidence rules.
          </p>
        </div>

        {/* 8-stage interactive grid */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {STAGES.map((stage, idx) => {
            const isSelected = stage.id === activeStage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveId(stage.id)}
                className={`group relative flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? "border-[#2563EB] bg-[#2563EB] text-white shadow-md -translate-y-0.5"
                    : "hover:-translate-y-0.5"
                }`}
                style={
                  isSelected
                    ? undefined
                    : {
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--line)",
                      }
                }
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`font-mono text-xs font-bold ${
                      isSelected ? "text-[#DBEAFE]" : "text-slate-400"
                    }`}
                  >
                    {stage.step}
                  </span>
                  {idx < STAGES.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden text-xs text-slate-300 lg:inline"
                    >
                      →
                    </span>
                  )}
                </div>
                <span
                  className="mt-2 text-sm font-bold"
                  style={{ color: isSelected ? "#FFFFFF" : "var(--ink-strong)" }}
                >
                  {stage.title}
                </span>
                <span
                  className="mt-1 line-clamp-2 text-[11px] leading-snug"
                  style={{ color: isSelected ? "#DBEAFE" : "var(--ink-soft)" }}
                >
                  {stage.component}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active stage detail panel */}
        <div
          className="mt-6 rounded-2xl border p-6 shadow-sm sm:p-8"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--line)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="rounded-md bg-[#2563EB] px-2.5 py-1 font-mono text-xs font-bold text-white">
                  Stage {activeStage.step}
                </span>
                <h3
                  className="text-xl font-bold"
                  style={{ color: "var(--ink-strong)" }}
                >
                  {activeStage.title}
                </h3>
                <span
                  className="text-sm font-medium"
                  style={{ color: "var(--ink-soft)" }}
                >
                  · {activeStage.component}
                </span>
              </div>
              <p
                className="mt-2 text-base font-medium"
                style={{ color: "var(--ink)" }}
              >
                {activeStage.summary}
              </p>
            </div>
            <span className="rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3.5 py-1 font-mono text-xs font-semibold text-[#10B981]">
              {activeStage.outputBadge}
            </span>
          </div>
          <p
            className="mt-4 max-w-4xl text-sm leading-relaxed"
            style={{ color: "var(--ink-soft)" }}
          >
            {activeStage.detail}
          </p>
        </div>
      </div>
    </section>
  );
}
