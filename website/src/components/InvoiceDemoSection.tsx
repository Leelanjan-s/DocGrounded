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
    id: "pdf",
    label: "PDF Audit & Citations",
    title: "Split-View PDF Viewer & Supporting Chunks",
    caption:
      "Built-in authenticated PDF viewer alongside extracted metadata fields and pgvector supporting chunk citations.",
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

const DEMO_STEPS = [
  {
    id: "ocr",
    label: "1. OCR & Classify",
    status: "Resume",
    text: `LEELANJAN S\nAI Engineer | Software Engineer | Python Backend Engineer\nleelanjans828@gmail.com\nSKILLS: LangGraph, FastAPI, Pydantic, Tesseract, PostgreSQL, Redis\nPROJECTS: AI Document Intelligence: RAG Pipeline`,
  },
  {
    id: "extract",
    label: "2. Extract & Citations",
    status: "3 fields grounded",
    fields: [
      { name: "candidate_name", value: '"LEELANJAN S"', quote: "LEELANJAN S", page: 1 },
      { name: "email", value: '"leelanjans828@gmail.com"', quote: "leelanjans828@gmail.com", page: 1 },
      { name: "skills", value: '"LangGraph, FastAPI, Pydantic, Tesseract, PostgreSQL, Redis"', quote: "Pydantic, Tesseract, PostgreSQL, Redis", page: 1 },
    ],
  },
  {
    id: "validate",
    label: "3. Validate & Route",
    status: "completed · 1.0",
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
] as const;

export function InvoiceDemoSection() {
  const [activeShot, setActiveShot] = useState<string>("documents");
  const [demoTab, setDemoTab] = useState<"ocr" | "extract" | "validate">("extract");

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
            <div className="flex flex-wrap gap-2">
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
                  src={`${BASE_PATH}/screenshots/pdf-audit.jpg`}
                  alt="Resume PDF audit view showing LEELANJAN S, email, and pgvector supporting chunks"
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
                      classified: Resume
                    </span>
                  </div>
                  <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed">
                    {DEMO_STEPS[0].text}
                  </pre>
                </div>
              )}

              {demoTab === "extract" && (
                <div className="space-y-3">
                  {DEMO_STEPS[1].fields.map((f) => (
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
                    {JSON.stringify(DEMO_STEPS[2].json, null, 2)}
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
