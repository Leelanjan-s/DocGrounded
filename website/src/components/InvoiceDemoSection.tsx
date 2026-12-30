"use client";

import React, { useState } from "react";
import Image from "next/image";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

interface ScreenshotItem {
  id: string;
  label: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
}

const SCREENSHOTS: ScreenshotItem[] = [
  {
    id: "dashboard",
    label: "Dashboard Overview",
    title: "Analytics, Latency & Routing Outcomes",
    caption:
      "Real-time workspace metrics, agent node latency breakdown, auto-passed routing outcomes, and recent extractions.",
    src: `${BASE_PATH}/screenshots/dashboard-overview.jpg`,
    alt: "DocGrounded Dashboard Overview showing KPIs, latency breakdown, and routing donut chart",
  },
  {
    id: "documents",
    label: "All Documents",
    title: "Per-user Documents, Filters & Confidence Bars",
    caption:
      "Actual Next.js UI showing classification filter pills, confidence progress bars, status badges, Re-read triggers, and CSV export.",
    src: `${BASE_PATH}/screenshots/documents-table.jpg`,
    alt: "DocGrounded All Documents table showing Invoice and Resume rows with confidence scores and actions",
  },
  {
    id: "upload",
    label: "Upload & Pipeline",
    title: "Batch Upload & 5-Step Extraction Pipeline",
    caption:
      "Drag-and-drop PDF/image uploader paired with a live processing queue and 5-step LangGraph pipeline stepper.",
    src: `${BASE_PATH}/screenshots/upload-pipeline.jpg`,
    alt: "DocGrounded Upload workspace with processing queue and 5-step Extraction Pipeline",
  },
  {
    id: "invoice",
    label: "Invoice Audit",
    title: "Commercial Invoice Extraction & Supporting Chunks",
    caption:
      "Built-in PDF viewer alongside extracted Invoice Number (F1000876/23), Invoice Date (14/08/2023), and pgvector chunk citations.",
    src: `${BASE_PATH}/screenshots/invoice-audit.jpg`,
    alt: "DocGrounded Commercial Invoice audit view with Invoice Number F1000876/23 and pgvector supporting chunks",
  },
  {
    id: "pdf",
    label: "Resume Audit",
    title: "Resume PDF Preview & Supporting Chunks",
    caption:
      "Built-in authenticated PDF viewer alongside extracted candidate metadata fields and pgvector supporting chunk citations.",
    src: `${BASE_PATH}/screenshots/pdf-audit.jpg`,
    alt: "DocGrounded PDF audit view with resume preview and pgvector supporting chunks",
  },
  {
    id: "profile",
    label: "User Profile",
    title: "User Profile & Personal Document Search",
    caption:
      "Editable profile photo and workspace details, personal extraction accuracy stats, and instant document search.",
    src: `${BASE_PATH}/screenshots/user-profile.jpg`,
    alt: "DocGrounded User Profile page with avatar upload, analytics, and personal document search",
  },
];

const WALKTHROUGH_DOCS = {
  invoice: {
    label: "Commercial Invoice",
    docType: "Invoice",
    src: `${BASE_PATH}/screenshots/invoice-audit.jpg`,
    alt: "Commercial Invoice audit view showing Invoice Number F1000876/23 and Date 14/08/2023",
    ocrText: `COMMERCIAL INVOICE\nCOMPANY NAME — International Sales Operations\nDATE: 14/08/2023\nINVOICE NUMBER: F1000876/23\nFORWARDING AGENT: DHL · TRACKING NUMBER: 5588880000998700\nORDER ID: X001525`,
    fields: [
      { name: "invoice_number", value: '"F1000876/23"', quote: "INVOICE NUMBER F1000876/23", page: 1 },
      { name: "invoice_date", value: '"14/08/2023"', quote: "DATE 14/08/2023", page: 1 },
      { name: "vendor_name", value: '"COMPANY NAME"', quote: "COMPANY NAME", page: 1 },
    ],
    json: {
      document_type: "Invoice",
      status: "completed",
      extracted_data: {
        invoice_number: "F1000876/23",
        invoice_date: "14/08/2023",
        vendor_name: "COMPANY NAME",
      },
      validation_results: {
        is_valid: true,
        missing_fields: [],
        type_errors: [],
        quote_errors: [],
      },
      confidence_score: 1.0,
    },
  },
  resume: {
    label: "Resume",
    docType: "Resume",
    src: `${BASE_PATH}/screenshots/pdf-audit.jpg`,
    alt: "Resume PDF audit view showing LEELANJAN S, email, and pgvector supporting chunks",
    ocrText: `LEELANJAN S\nAI Engineer | Software Engineer | Python Backend Engineer\nleelanjans828@gmail.com\nSKILLS: LangGraph, FastAPI, Pydantic, Tesseract, PostgreSQL, Redis\nPROJECTS: AI Document Intelligence: RAG Pipeline`,
    fields: [
      { name: "candidate_name", value: '"LEELANJAN S"', quote: "LEELANJAN S", page: 1 },
      { name: "email", value: '"leelanjans828@gmail.com"', quote: "leelanjans828@gmail.com", page: 1 },
      { name: "skills", value: '"LangGraph, FastAPI, Pydantic, Tesseract, PostgreSQL, Redis"', quote: "Pydantic, Tesseract, PostgreSQL, Redis", page: 1 },
    ],
    json: {
      document_type: "Resume",
      status: "completed",
      extracted_data: {
        candidate_name: "LEELANJAN S",
        email: "leelanjans828@gmail.com",
        skills: "LangGraph, FastAPI, Pydantic, Tesseract, PostgreSQL, Redis",
      },
      validation_results: {
        is_valid: true,
        missing_fields: [],
        type_errors: [],
        quote_errors: [],
      },
      confidence_score: 1.0,
    },
  },
} as const;

const DEMO_STEPS = [
  { id: "ocr", label: "1. OCR & Classify" },
  { id: "extract", label: "2. Extract & Citations" },
  { id: "validate", label: "3. Validate & Route" },
] as const;

export function InvoiceDemoSection() {
  const [activeShot, setActiveShot] = useState<string>("dashboard");
  const [walkthroughDoc, setWalkthroughDoc] = useState<"invoice" | "resume">("resume");
  const [demoTab, setDemoTab] = useState<"ocr" | "extract" | "validate">("extract");

  const currentDoc = WALKTHROUGH_DOCS[walkthroughDoc];

  const currentShot =
    SCREENSHOTS.find((s) => s.id === activeShot) ?? SCREENSHOTS[0];

  return (
    <section
      id="invoice-demo"
      className="border-b py-20"
      style={{ backgroundColor: "var(--bg-alt)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            Application Showcase
          </p>
          <h2
            className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ color: "var(--ink-strong)" }}
          >
            Real application screens &amp; invoice walkthrough
          </h2>
          <p className="mt-3 text-base" style={{ color: "var(--ink-soft)" }}>
            Genuine screenshots from the running Next.js + FastAPI platform,
            paired with an interactive walkthrough of how an invoice moves from
            OCR to verified JSON.
          </p>
        </div>

        {/* Genuine Screenshots Gallery */}
        <div
          className="mt-10 rounded-2xl border p-4 shadow-sm sm:p-6"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Application screenshots">
              {SCREENSHOTS.map((shot) => {
                const selected = shot.id === currentShot.id;
                return (
                  <button
                    key={shot.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveShot(shot.id)}
                    className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? "bg-[#0B132B] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {shot.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-medium text-slate-500">
              {currentShot.title}
            </p>
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <Image
              src={currentShot.src}
              alt={currentShot.alt}
              width={1440}
              height={810}
              className="h-auto w-full object-contain"
            />
          </div>
          <p className="mt-3 text-sm text-slate-600">{currentShot.caption}</p>
        </div>

        {/* Interactive Invoice Processing Demonstration */}
        <div
          className="mt-12 rounded-2xl border p-6 shadow-sm sm:p-8"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-b pb-5"
            style={{ borderColor: "var(--line)" }}
          >
            <div>
              <span className="rounded-md bg-[#10B981]/10 px-2.5 py-1 font-mono text-xs font-semibold text-[#10B981]">
                Document Processing Walkthrough
              </span>
              <h3
                className="mt-2 text-xl font-bold"
                style={{ color: "var(--ink-strong)" }}
              >
                Inspect how a document is grounded &amp; validated
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="mr-2 flex rounded-lg border p-0.5"
                style={{ backgroundColor: "var(--bg-alt)", borderColor: "var(--line)" }}
              >
                {(["resume", "invoice"] as const).map((docKey) => (
                  <button
                    key={docKey}
                    type="button"
                    onClick={() => setWalkthroughDoc(docKey)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      walkthroughDoc === docKey
                        ? "bg-[#10B981] text-white shadow-2xs"
                        : "hover:opacity-80"
                    }`}
                    style={walkthroughDoc === docKey ? undefined : { color: "var(--ink-soft)" }}
                  >
                    {WALKTHROUGH_DOCS[docKey].label}
                  </button>
                ))}
              </div>
              {DEMO_STEPS.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setDemoTab(step.id as "ocr" | "extract" | "validate")}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all ${
                    demoTab === step.id
                      ? "border-[#2563EB] bg-[#2563EB] text-white shadow-sm"
                      : "hover:bg-[var(--blue-soft)]"
                  }`}
                  style={
                    demoTab === step.id
                      ? undefined
                      : {
                          backgroundColor: "var(--bg-alt)",
                          borderColor: "var(--line)",
                          color: "var(--ink-soft)",
                        }
                  }
                >
                  {step.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div
                className="relative overflow-hidden rounded-xl border p-3"
                style={{
                  backgroundColor: "var(--bg-alt)",
                  borderColor: "var(--line)",
                }}
              >
                <Image
                  src={currentDoc.src}
                  alt={currentDoc.alt}
                  width={1200}
                  height={800}
                  className="mx-auto h-auto max-h-[380px] w-full rounded-lg object-contain"
                />
                <div
                  aria-hidden="true"
                  className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-[#2563EB]/20 to-[#10B981]/25"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              {demoTab === "ocr" && (
                <div
                  className="rounded-xl border p-5"
                  style={{
                    backgroundColor: "var(--code-bg)",
                    borderColor: "var(--line)",
                    color: "var(--code-ink)",
                  }}
                >
                  <div
                    className="flex items-center justify-between border-b pb-3 text-xs"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <span className="font-mono font-semibold text-[#2563EB]">
                      OCR Output · pypdf / Tesseract
                    </span>
                    <span className="rounded bg-[#10B981]/15 px-2 py-0.5 font-mono font-semibold text-[#059669]">
                      classified: {currentDoc.docType}
                    </span>
                  </div>
                  <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed">
                    {currentDoc.ocrText}
                  </pre>
                </div>
              )}

              {demoTab === "extract" && (
                <div className="space-y-3">
                  {currentDoc.fields.map((f) => (
                    <div
                      key={f.name}
                      className="rounded-xl border p-4 transition-colors"
                      style={{
                        backgroundColor: "var(--bg-alt)",
                        borderColor: "var(--line)",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="font-mono text-xs font-bold"
                          style={{ color: "var(--ink-strong)" }}
                        >
                          {f.name}
                        </span>
                        <span className="rounded-full bg-[#10B981]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#059669]">
                          quote verified · page {f.page}
                        </span>
                      </div>
                      <p className="mt-1.5 font-mono text-sm font-semibold text-[#2563EB]">
                        {f.value}
                      </p>
                      <p
                        className="mt-1 font-mono text-xs"
                        style={{ color: "var(--ink-soft)" }}
                      >
                        Source quote: &quot;{f.quote}&quot;
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {demoTab === "validate" && (
                <div
                  className="rounded-xl border p-5"
                  style={{
                    backgroundColor: "var(--code-bg)",
                    borderColor: "var(--line)",
                    color: "var(--code-ink)",
                  }}
                >
                  <div
                    className="flex items-center justify-between border-b pb-3 text-xs"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <span className="font-mono font-semibold text-[#2563EB]">
                      Validated Output Payload
                    </span>
                    <span className="rounded bg-[#10B981]/15 px-2 py-0.5 font-mono font-semibold text-[#059669]">
                      confidence_score: 1.0
                    </span>
                  </div>
                  <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed">
                    {JSON.stringify(currentDoc.json, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
