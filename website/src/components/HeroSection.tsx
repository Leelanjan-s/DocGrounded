import React from "react";
import { SITE_CONFIG } from "@/config/site";

const STACK_PILLS = [
  "FastAPI",
  "LangGraph",
  "PostgreSQL + pgvector",
  "Redis",
  "MinIO / S3-compatible",
  "Next.js",
  "Tesseract OCR",
] as const;

export function HeroSection() {
  return (
    <section
      id="product"
      className="relative overflow-hidden bg-navy-grid text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(16,185,129,0.14),transparent_50%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#111C38]/90 px-3.5 py-1.5 text-xs font-semibold text-[#38BDF8]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Open-Source Document Operations Platform · {SITE_CONFIG.license}
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Turn documents into trusted business data.
            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
              <strong className="font-semibold text-white">
                AI Document Intelligence
              </strong>{" "}
              — transform business documents into verified, actionable data.
              Self-hosted OCR, classification,{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-[#38BDF8]">
                pgvector
              </code>{" "}
              evidence retrieval, source-quote validation, deterministic
              confidence routing, and human-in-the-loop review.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#2563EB]/25 transition-all hover:bg-[#1D4ED8]"
              >
                Explore on GitHub
                <span aria-hidden="true">→</span>
              </a>
              <a
                href="#enterprise-enquiry"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/10"
              >
                Enterprise Demo &amp; Enquiry
              </a>
              <a
                href="#invoice-demo"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-slate-300 underline decoration-slate-500 underline-offset-4 hover:text-white"
              >
                Inspect Invoice Walkthrough
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-2">
              {STACK_PILLS.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-white/10 bg-[#111C38]/80 px-3 py-1 text-xs font-medium text-slate-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Grounded verification preview card */}
          <div className="lg:col-span-5 animate-float-slow">
            <div className="rounded-2xl border border-white/15 bg-[#0B132B]/95 p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Grounded Extraction Contract
                  </p>
                  <p className="mt-0.5 font-mono text-sm text-white">
                    invoice_52148.jpg · Invoice
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#10B981]/15 px-3 py-1 text-xs font-semibold text-[#10B981]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                  Verified
                </span>
              </div>

              <div className="mt-5 space-y-3.5 font-mono text-xs">
                <div className="rounded-xl border border-white/10 bg-[#111C38] p-3.5">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>invoice_number</span>
                    <span className="text-[#10B981]">quote verified</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">
                    &quot;52148&quot;
                  </p>
                  <p className="mt-1 text-[11px] text-[#38BDF8]">
                    source: &quot;Invoice# 52148&quot; · page 1
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#111C38] p-3.5">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>amount</span>
                    <span className="text-[#10B981]">type: number</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">
                    220.0
                  </p>
                  <p className="mt-1 text-[11px] text-[#38BDF8]">
                    source: &quot;Total: $220.00&quot; · page 1
                  </p>
                </div>

                <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-3.5">
                  <div className="flex items-center justify-between text-amber-300">
                    <span>ungrounded_or_missing_field</span>
                    <span>confidence &lt; 0.80</span>
                  </div>
                  <p className="mt-1 text-[11px] text-amber-100">
                    Automatically routes to{" "}
                    <span className="font-semibold">review_needed</span> — never
                    silently marked completed.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
