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
    id: "documents",
    label: "Documents Queue",
    title: "Per-user Documents & Review Queue",
    caption:
      "Actual Next.js UI showing classification, confidence scores, processing status, Re-read triggers, and Audit Extract actions.",
    src: `${BASE_PATH}/screenshots/documents-table.jpg`,
    alt: "DocGrounded All Documents table showing Invoice and Resume rows with confidence scores and actions",
  },
  {
    id: "invoice",
    label: "Image Invoice Review",
    title: "Split-View Image OCR & Supporting Chunks",
    caption:
      "Side-by-side JPEG invoice preview alongside extracted metadata fields and pgvector supporting chunk citations.",
    src: `${BASE_PATH}/screenshots/invoice-review.jpg`,
    alt: "DocGrounded split view displaying an invoice image alongside extracted metadata fields",
  },
  {
    id: "pdf",
    label: "PDF Audit View",
    title: "PDF Preview & Human-in-the-Loop Audit",
    caption:
      "Built-in authenticated PDF viewer paired with editable fields, auditing comments, and Reject / Save Changes / Approve controls.",
    src: `${BASE_PATH}/screenshots/pdf-audit.jpg`,
    alt: "DocGrounded PDF audit view with commercial invoice preview and human review controls",
  },
];

const DEMO_STEPS = [
  {
    id: "ocr",
    label: "1. OCR & Classify",
    status: "Invoice",
    text: `Brand Name\nINVOICE\nInvoice# 52148\nDate 01 / 02 / 2020\nSub Total: $220.00\nTax: 0.00%\nTotal: $220.00`,
  },
  {
    id: "extract",
    label: "2. Extract & Citations",
    status: "4 fields grounded",
    fields: [
      { name: "invoice_number", value: '"52148"', quote: "Invoice# 52148", page: 1 },
      { name: "invoice_date", value: '"01/02/2020"', quote: "Date 01 / 02 / 2020", page: 1 },
      { name: "vendor_name", value: '"Brand Name"', quote: "Brand Name", page: 1 },
      { name: "amount", value: "220.0", quote: "Total: $220.00", page: 1 },
    ],
  },
  {
    id: "validate",
    label: "3. Validate & Route",
    status: "completed · 1.0",
    json: {
      document_type: "Invoice",
      status: "completed",
      extracted_data: {
        invoice_number: "52148",
        invoice_date: "01/02/2020",
        vendor_name: "Brand Name",
        amount: 220.0,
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
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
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
              height={900}
              className="h-auto w-full object-cover"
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
                Invoice Processing Walkthrough
              </span>
              <h3
                className="mt-2 text-xl font-bold"
                style={{ color: "var(--ink-strong)" }}
              >
                Inspect how an invoice is grounded &amp; validated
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
                      ? "border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {step.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
                <Image
                  src={`${BASE_PATH}/screenshots/sample-invoice.jpg`}
                  alt="Sample invoice document showing Brand Name, Invoice# 52148, Date 01/02/2020, and Total $220.00"
                  width={800}
                  height={800}
                  className="mx-auto h-auto max-h-[380px] w-auto rounded-lg object-contain"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              {demoTab === "ocr" && (
                <div className="rounded-xl border border-slate-200 bg-[#0B132B] p-5 text-slate-100">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 text-xs">
                    <span className="font-mono text-[#38BDF8]">
                      OCR Output · pypdf / Tesseract
                    </span>
                    <span className="rounded bg-[#10B981]/20 px-2 py-0.5 font-mono text-[#10B981]">
                      classified: Invoice
                    </span>
                  </div>
                  <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
                    {DEMO_STEPS[0].text}
                  </pre>
                </div>
              )}

              {demoTab === "extract" && (
                <div className="space-y-3">
                  {DEMO_STEPS[1].fields.map((f) => (
                    <div
                      key={f.name}
                      className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#0B132B]">
                          {f.name}
                        </span>
                        <span className="rounded-full bg-[#10B981]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#059669]">
                          quote verified · page {f.page}
                        </span>
                      </div>
                      <p className="mt-1.5 font-mono text-sm font-semibold text-[#2563EB]">
                        {f.value}
                      </p>
                      <p className="mt-1 font-mono text-xs text-slate-500">
                        Source quote: &quot;{f.quote}&quot;
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {demoTab === "validate" && (
                <div className="rounded-xl border border-slate-200 bg-[#0B132B] p-5 text-slate-100">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 text-xs">
                    <span className="font-mono text-[#38BDF8]">
                      Validated Output Payload
                    </span>
                    <span className="rounded bg-[#10B981]/20 px-2 py-0.5 font-mono text-[#10B981]">
                      confidence_score: 1.0
                    </span>
                  </div>
                  <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed text-emerald-200">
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
