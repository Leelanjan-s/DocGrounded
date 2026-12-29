"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { SITE_CONFIG } from "@/config/site";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

const ROTATING_DOCS = [
  "invoices",
  "purchase orders",
  "contracts",
  "resumes",
] as const;

const TOUR_TABS = [
  {
    id: "dashboard",
    label: "Dashboard",
    url: "localhost:3000/#dashboard",
    src: `${BASE_PATH}/screenshots/dashboard-overview.jpg`,
    alt: "DocGrounded Dashboard Overview with agent latency breakdown, routing outcomes, and recent extractions",
  },
  {
    id: "docs",
    label: "Documents",
    url: "localhost:3000/#documents",
    src: `${BASE_PATH}/screenshots/documents-table.jpg`,
    alt: "DocGrounded All Documents table with classification filters, confidence bars, and Re-read actions",
  },
  {
    id: "upload",
    label: "Upload",
    url: "localhost:3000/#upload",
    src: `${BASE_PATH}/screenshots/upload-pipeline.jpg`,
    alt: "DocGrounded Upload Documents drag-and-drop workspace with 5-step Extraction Pipeline",
  },
  {
    id: "pdf",
    label: "PDF Audit",
    url: "localhost:3000/#documents",
    src: `${BASE_PATH}/screenshots/pdf-audit.jpg`,
    alt: "Built-in PDF viewer alongside extracted metadata fields and pgvector supporting chunks",
  },
] as const;

const TICKER_ITEMS = [
  "PDF & Image OCR",
  "AcroForm Widget Parsing",
  "pgvector Semantic Retrieval",
  "Source-Quote Verification",
  "Deterministic Confidence Routing",
  "Aadhaar & PAN Masking",
  "Human-in-the-Loop Review",
  "JSON & CSV Export",
  "Per-User Data Isolation",
  "Offline Deterministic Mode",
  "Standalone Agent Skill CLI",
  "Docker Self-Hosting",
] as const;

export function HeroSection() {
  const [wordIdx, setWordIdx] = useState(0);
  const [tourIdx, setTourIdx] = useState(0);
  const [autoTour, setAutoTour] = useState(true);
  const [pointer, setPointer] = useState({ px: 0, py: 0 });

  useEffect(() => {
    let steps = 0;
    const id = setInterval(() => {
      steps += 1;
      setWordIdx((prev) => (prev + 1) % ROTATING_DOCS.length);
      if (steps >= ROTATING_DOCS.length) {
        clearInterval(id);
      }
    }, 2400);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!autoTour) return;
    const id = setInterval(() => {
      setTourIdx((prev) => (prev + 1) % TOUR_TABS.length);
    }, 4800);
    return () => clearInterval(id);
  }, [autoTour]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPointer({
      px: (e.clientX - rect.left) / rect.width - 0.5,
      py: (e.clientY - rect.top) / rect.height - 0.5,
    });
  };

  return (
    <>
      <section
        id="product"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setPointer({ px: 0, py: 0 })}
        className="relative overflow-hidden bg-hero-dots pt-12 pb-16 sm:pt-16 sm:pb-24"
      >
        {/* Subtle radial tech-blue & verified-green glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[460px] w-[460px] rounded-full opacity-35 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(37,99,235,0.22) 0%, rgba(16,185,129,0.12) 55%, transparent 75%)",
          }}
        />

        <div className="relative mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="animate-rise lg:col-span-5">
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--line)",
                  color: "var(--primary-deep)",
                }}
              >
                <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
                AI Document Intelligence · {SITE_CONFIG.license}
              </div>

              <h1
                className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.5rem]"
                style={{ color: "var(--ink-strong)", lineHeight: 1.1 }}
              >
                Turn{" "}
                <span className="relative inline-flex items-center rounded-lg border border-[#2563EB]/40 bg-[var(--blue-soft)] px-3 py-0.5 text-[#1D4ED8]">
                  <span className="absolute -left-1 -top-1 h-2 w-2 border-l-2 border-t-2 border-[#2563EB]" />
                  <span className="absolute -right-1 -top-1 h-2 w-2 border-r-2 border-t-2 border-[#2563EB]" />
                  <span className="absolute -bottom-1 -left-1 h-2 w-2 border-b-2 border-l-2 border-[#10B981]" />
                  <span className="absolute -bottom-1 -right-1 h-2 w-2 border-b-2 border-r-2 border-[#10B981]" />
                  <span key={wordIdx} className="inline-block transition-opacity duration-200">
                    {ROTATING_DOCS[wordIdx]}
                  </span>
                </span>{" "}
                into trusted business data.
              </h1>

              <p
                className="mt-6 text-lg leading-relaxed sm:text-xl"
                style={{ color: "var(--ink-soft)" }}
              >
                Transform business documents into verified, actionable data.
                Self-hosted OCR, classification,{" "}
                <code className="rounded bg-[var(--blue-soft)] px-1.5 py-0.5 font-mono text-base text-[#2563EB]">
                  pgvector
                </code>{" "}
                citations, deterministic validation, and human-in-the-loop
                review.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-7 py-4 text-base font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#1D4ED8]"
                >
                  Explore on GitHub <span aria-hidden="true">→</span>
                </a>
                <a
                  href="#enterprise-enquiry"
                  className="inline-flex items-center rounded-xl border px-6 py-4 text-base font-semibold transition-all hover:-translate-y-0.5 hover:bg-[var(--blue-soft)]"
                  style={{
                    borderColor: "var(--line-strong)",
                    color: "var(--ink-strong)",
                  }}
                >
                  Enterprise Enquiry
                </a>
              </div>

              <ul
                className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium sm:text-base"
                style={{ color: "var(--ink-soft)" }}
              >
                <li className="flex items-center gap-1.5">
                  <span className="text-[#10B981]">✓</span> FastAPI + LangGraph
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-[#10B981]">✓</span> PostgreSQL pgvector
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-[#10B981]">✓</span> Source-quote
                  grounded
                </li>
              </ul>
            </div>

            {/* Right Interactive Product Tour Stage */}
            <div className="relative lg:col-span-7">
              <div
                className="relative rounded-3xl p-4 sm:p-6"
                style={{ backgroundColor: "var(--stage-bg)" }}
              >
                <div
                  className="overflow-hidden rounded-2xl border bg-white shadow-2xl transition-transform duration-300"
                  style={{
                    borderColor: "var(--line)",
                    transform: `translate(${pointer.px * 8}px, ${pointer.py * 6}px)`,
                  }}
                >
                  {/* Browser chrome + tour tabs */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100 px-3.5 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      <span className="ml-2 hidden rounded bg-white px-2.5 py-1 font-mono text-[11px] text-slate-500 sm:inline">
                        {TOUR_TABS[tourIdx].url}
                      </span>
                    </div>

                    <div
                      role="tablist"
                      aria-label="Product tour screens"
                      className="flex gap-1 rounded-lg bg-white p-1 shadow-xs"
                    >
                      {TOUR_TABS.map((t, idx) => (
                        <button
                          key={t.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === tourIdx}
                          onClick={() => {
                            setAutoTour(false);
                            setTourIdx(idx);
                          }}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            idx === tourIdx
                              ? "bg-[#2563EB] text-white"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Animated screenshot switcher + OCR scan beam */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-white">
                    {TOUR_TABS.map((t, idx) => (
                      <Image
                        key={t.id}
                        src={t.src}
                        alt={t.alt}
                        width={1440}
                        height={810}
                        className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${
                          idx === tourIdx
                            ? "opacity-100"
                            : "pointer-events-none opacity-0"
                        }`}
                      />
                    ))}
                    <div
                      aria-hidden="true"
                      className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[#2563EB]/20 to-[#10B981]/25"
                    />
                  </div>

                  {/* Tour progress bar */}
                  <div className="h-1 w-full bg-slate-200">
                    {autoTour && (
                      <div
                        key={`bar-${tourIdx}`}
                        className="animate-tour-bar h-full w-full bg-gradient-to-r from-[#2563EB] to-[#10B981]"
                      />
                    )}
                  </div>
                </div>

                {/* Floating verification chip */}
                <div
                  className="animate-float-slow absolute -bottom-4 right-4 hidden items-center gap-2.5 rounded-2xl border px-4 py-2.5 shadow-xl sm:flex"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--line)",
                    transform: `translate(${pointer.px * 16}px, ${pointer.py * 12}px)`,
                  }}
                >
                  <span className="rounded-lg bg-[#10B981] px-2 py-1 font-mono text-xs font-bold text-white">
                    1.0
                  </span>
                  <div className="text-xs leading-tight">
                    <p
                      className="font-bold"
                      style={{ color: "var(--ink-strong)" }}
                    >
                      Quote Verified
                    </p>
                    <p style={{ color: "var(--ink-soft)" }}>
                      Total: $220.00 · page 1
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capability Ticker */}
      <div
        aria-label="Included capabilities"
        className="ticker-wrap overflow-hidden border-y py-3.5"
        style={{
          backgroundColor: "var(--bg-alt)",
          borderColor: "var(--line)",
        }}
      >
        <div className="animate-ticker">
          {[0, 1].map((dup) => (
            <ul
              key={dup}
              aria-hidden={dup === 1}
              className="flex items-center gap-3 pr-3"
            >
              {TICKER_ITEMS.map((item, i) => (
                <li
                  key={`${dup}-${item}`}
                  className="whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold"
                  style={{
                    backgroundColor:
                      i % 2 === 0 ? "var(--blue-soft)" : "var(--green-soft)",
                    borderColor: "var(--line)",
                    color: "var(--ink-strong)",
                  }}
                >
                  {item}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </>
  );
}
