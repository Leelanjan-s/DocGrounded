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
    id: "docs",
    label: "Documents",
    url: "localhost:3000/#documents",
    src: `${BASE_PATH}/screenshots/documents-table.jpg`,
    alt: "DocGrounded All Documents table with classification, confidence scores, and Re-read actions",
  },
  {
    id: "image",
    label: "Image OCR",
    url: "localhost:3000/#review-queue",
    src: `${BASE_PATH}/screenshots/invoice-review.jpg`,
    alt: "Split-view JPEG invoice OCR with supporting pgvector chunks",
  },
  {
    id: "pdf",
    label: "PDF Audit",
    url: "localhost:3000/#documents",
    src: `${BASE_PATH}/screenshots/pdf-audit.jpg`,
    alt: "Built-in PDF viewer alongside editable metadata fields and human review controls",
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
        {/* Animated woven background threads */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 720"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
        >
          <path
            d="M-60 540 C 260 430, 460 660, 760 530 S 1200 310, 1500 430"
            fill="none"
            stroke="rgba(37,99,235,0.18)"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="animate-thread"
          />
          <path
            d="M-60 615 C 320 530, 540 715, 840 595 S 1260 435, 1500 535"
            fill="none"
            stroke="rgba(16,185,129,0.22)"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="animate-thread"
          />
          <path
            d="M-60 150 C 280 230, 540 50, 860 160 S 1280 310, 1500 190"
            fill="none"
            stroke="rgba(242,181,68,0.28)"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="animate-thread"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
                <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                AI Document Intelligence · {SITE_CONFIG.license}
              </div>

              <h1
                className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl"
                style={{ color: "var(--ink-strong)", lineHeight: 1.08 }}
              >
                Turn{" "}
                <span className="relative inline-block text-[#2563EB]">
                  <span key={wordIdx} className="animate-rise inline-block">
                    {ROTATING_DOCS[wordIdx]}
                  </span>
                  <svg
                    viewBox="0 0 200 14"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-0 h-3 w-full overflow-visible"
                  >
                    <path
                      key={`sq-${wordIdx}`}
                      pathLength="1"
                      d="M3 9.5c18-5 34-6.5 52-3.2 15 2.8 27 4.6 44 1.2 19-3.8 36-5.6 56-2.4 14 2.2 26 3.6 42 1.4"
                      fill="none"
                      stroke="#F2B544"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      className="animate-draw"
                    />
                  </svg>
                </span>{" "}
                into trusted business data.
              </h1>

              <p
                className="mt-6 text-base leading-relaxed sm:text-lg"
                style={{ color: "var(--ink-soft)" }}
              >
                Transform business documents into verified, actionable data.
                Self-hosted OCR, classification,{" "}
                <code className="rounded bg-[var(--blue-soft)] px-1.5 py-0.5 font-mono text-sm text-[#2563EB]">
                  pgvector
                </code>{" "}
                citations, deterministic validation, and human-in-the-loop
                review.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#1D4ED8]"
                >
                  Explore on GitHub <span aria-hidden="true">→</span>
                </a>
                <a
                  href="#enterprise-enquiry"
                  className="inline-flex items-center rounded-xl border px-5 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:bg-[var(--blue-soft)]"
                  style={{
                    borderColor: "var(--line-strong)",
                    color: "var(--ink-strong)",
                  }}
                >
                  Enterprise Enquiry
                </a>
              </div>

              <ul
                className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium sm:text-sm"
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

                  {/* Animated screenshot switcher */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-50">
                    {TOUR_TABS.map((t, idx) => (
                      <Image
                        key={t.id}
                        src={t.src}
                        alt={t.alt}
                        width={1440}
                        height={900}
                        className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
                          idx === tourIdx
                            ? "scale-100 opacity-100"
                            : "pointer-events-none scale-[1.02] opacity-0"
                        }`}
                      />
                    ))}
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
                      i % 2 === 0 ? "var(--blue-soft)" : "var(--amber-soft)",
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
