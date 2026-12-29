"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SITE_CONFIG } from "@/config/site";

interface DocSection {
  id: string;
  group: "GETTING STARTED" | "CONCEPTS" | "GUIDES";
  title: string;
}

const DOC_SECTIONS: DocSection[] = [
  { id: "introduction", group: "GETTING STARTED", title: "Introduction" },
  { id: "docker-quickstart", group: "GETTING STARTED", title: "Quickstart with Docker" },
  { id: "manual-setup", group: "GETTING STARTED", title: "Manual setup" },
  { id: "configuration", group: "GETTING STARTED", title: "Configuration" },
  { id: "pipeline", group: "CONCEPTS", title: "7-stage LangGraph pipeline" },
  { id: "document-types", group: "CONCEPTS", title: "Document types & schemas" },
  { id: "security", group: "CONCEPTS", title: "Security & privacy" },
  { id: "agent-skill", group: "GUIDES", title: "Standalone Agent Skill" },
  { id: "storage", group: "GUIDES", title: "Storage configuration" },
  { id: "running-tests", group: "GUIDES", title: "Running tests" },
];

const ENV_VARS = [
  { name: "SECRET_KEY", required: true, desc: "JWT signing key (minimum 16 characters; backend refuses to start if missing).", example: "openssl rand -hex 32" },
  { name: "DATABASE_URL", required: true, desc: "PostgreSQL + pgvector async connection string.", example: "postgresql+asyncpg://postgres:postgres@localhost:5432/docgrounded" },
  { name: "REDIS_URL", required: false, desc: "Redis URL for token blacklist and rate limits (falls back to in-memory if unreachable).", example: "redis://localhost:6379/0" },
  { name: "CORS_ORIGINS", required: false, desc: "Explicit JSON list of allowed frontend origins (no wildcard *).", example: '["http://localhost:3000"]' },
  { name: "USE_LOCAL_STORAGE", required: false, desc: "Use local disk storage (true by default) or S3-compatible object storage (false).", example: "true" },
  { name: "OPENAI_API_KEY", required: false, desc: "Optional API key for OpenAI or OpenAI-compatible endpoints (e.g. Gemini). Leave empty for offline mode.", example: "(empty for offline)" },
  { name: "OPENAI_BASE_URL", required: false, desc: "Optional custom OpenAI-compatible base URL.", example: "https://generativelanguage.googleapis.com/v1beta/openai/" },
  { name: "OPENAI_MODEL", required: false, desc: "Model name used for OpenAI-compatible calls.", example: "gpt-4o-mini" },
  { name: "ANTHROPIC_API_KEY", required: false, desc: "Optional Anthropic Claude API key when PREFERRED_LLM_PROVIDER=anthropic.", example: "(empty)" },
  { name: "TESSERACT_CMD", required: false, desc: "Optional path override for the tesseract OCR binary.", example: "/opt/homebrew/bin/tesseract" },
] as const;

export default function DocsPage() {
  const [filter, setFilter] = useState("");
  const [activeId, setActiveId] = useState("introduction");

  const filteredSections = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return DOC_SECTIONS;
    return DOC_SECTIONS.filter(
      (s) => s.title.toLowerCase().includes(q) || s.group.toLowerCase().includes(q),
    );
  }, [filter]);

  const groups = ["GETTING STARTED", "CONCEPTS", "GUIDES"] as const;

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "var(--bg)", color: "var(--ink)" }}>
      <Navbar />

      <div className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col gap-10 px-4 py-10 sm:px-6 lg:flex-row lg:px-8">
        {/* Left Sidebar */}
        <aside className="w-full shrink-0 lg:w-64">
          <div className="lg:sticky lg:top-24">
            <label htmlFor="doc-filter" className="sr-only">
              Filter sections
            </label>
            <input
              id="doc-filter"
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter sections..."
              className="w-full rounded-xl border px-3.5 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--line-strong)",
                color: "var(--ink-strong)",
              }}
            />

            <nav aria-label="Documentation sections" className="mt-6 space-y-6">
              {groups.map((grp) => {
                const items = filteredSections.filter((s) => s.group === grp);
                if (items.length === 0) return null;
                return (
                  <div key={grp}>
                    <p
                      className="px-2.5 text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: "var(--ink-soft)" }}
                    >
                      {grp}
                    </p>
                    <ul className="mt-2 space-y-1">
                      {items.map((item) => {
                        const isActive = activeId === item.id;
                        return (
                          <li key={item.id}>
                            <a
                              href={`#${item.id}`}
                              onClick={() => setActiveId(item.id)}
                              className={`block rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
                                isActive ? "font-semibold" : "opacity-80 hover:opacity-100"
                              }`}
                              style={
                                isActive
                                  ? { backgroundColor: "var(--blue-soft)", color: "var(--primary-deep)" }
                                  : { color: "var(--ink-strong)" }
                              }
                            >
                              {item.title}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Documentation Content */}
        <main className="min-w-0 flex-1 space-y-14 pb-16">
          <section id="introduction" className="scroll-mt-24 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-md bg-[#2563EB]/10 px-2.5 py-1 font-mono text-xs font-semibold text-[#2563EB]">
                DOCS · {SITE_CONFIG.license}
              </span>
              <Link href="/" className="text-xs font-semibold text-[#2563EB] hover:underline">
                ← Back to Overview
              </Link>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ color: "var(--ink-strong)" }}>
              DocGrounded Documentation
            </h1>
            <p className="max-w-3xl text-base leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              DocGrounded is an open-source AI Document Intelligence platform built with FastAPI, LangGraph, PostgreSQL (pgvector), Redis, and Next.js. It extracts structured JSON from invoices, receipts, purchase orders, contracts, and resumes with source-quote verification and human-in-the-loop review.
            </p>
          </section>

          <section id="docker-quickstart" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold" style={{ color: "var(--ink-strong)" }}>
              Quickstart with Docker
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              Docker Compose starts PostgreSQL (<code className="font-mono">pgvector:pg16</code>), Redis 7, and the FastAPI + LangGraph service together.
            </p>
            <pre className="overflow-x-auto rounded-2xl bg-[#0B132B] p-5 font-mono text-xs leading-relaxed text-slate-100">
{`git clone ${SITE_CONFIG.githubUrl}.git
cd DocGrounded
cp backend/.env.example .env
# Set a strong SECRET_KEY in .env
docker compose up -d --build
docker exec docgrounded_api python -m app.db.seed`}
            </pre>
          </section>

          <section id="manual-setup" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold" style={{ color: "var(--ink-strong)" }}>
              Manual setup (Backend + Frontend)
            </h2>
            <pre className="overflow-x-auto rounded-2xl bg-[#0B132B] p-5 font-mono text-xs leading-relaxed text-slate-100">
{`# 1. Backend (Python 3.12)
cd backend
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --reload

# 2. Frontend (Next.js)
cd ../frontend
npm ci && npm run build && npm run start`}
            </pre>
          </section>

          <section id="configuration" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold" style={{ color: "var(--ink-strong)" }}>
              Configuration (<code className="font-mono text-lg">.env</code>)
            </h2>
            <p className="text-sm" style={{ color: "var(--ink-soft)" }}>
              All backend configuration is loaded via Pydantic Settings from <code className="font-mono">backend/.env</code> or environment variables.
            </p>
            <div className="overflow-x-auto rounded-2xl border" style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}>
              <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b" style={{ backgroundColor: "var(--bg-alt)", borderColor: "var(--line)" }}>
                    <th className="px-4 py-3 font-bold" style={{ color: "var(--ink-strong)" }}>VARIABLE</th>
                    <th className="px-4 py-3 font-bold" style={{ color: "var(--ink-strong)" }}>WHAT IT DOES</th>
                    <th className="px-4 py-3 font-bold" style={{ color: "var(--ink-strong)" }}>EXAMPLE</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--line)" }}>
                  {ENV_VARS.map((v) => (
                    <tr key={v.name}>
                      <td className="px-4 py-3 align-top font-mono text-xs font-semibold" style={{ color: "var(--ink-strong)" }}>
                        <div>{v.name}</div>
                        {v.required && (
                          <span className="mt-1 inline-block rounded bg-[#FCE9BF] px-1.5 py-0.5 font-sans text-[10px] font-bold text-[#7A5200]">
                            REQUIRED
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top" style={{ color: "var(--ink-soft)" }}>
                        {v.desc}
                      </td>
                      <td className="px-4 py-3 align-top font-mono text-xs" style={{ color: "var(--ink)" }}>
                        {v.example}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="pipeline" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold" style={{ color: "var(--ink-strong)" }}>
              7-stage LangGraph pipeline
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              Every uploaded document executes through: <strong>OCR</strong> (<code className="font-mono">pypdf</code> / <code className="font-mono">pypdfium2</code> / Tesseract + AcroForm widgets) → <strong>Chunk &amp; Embed</strong> (200 tokens, 40 overlap, 384-dim <code className="font-mono">all-MiniLM-L6-v2</code>) → <strong>Classify</strong> → <strong>Retrieve</strong> (<code className="font-mono">pgvector</code> cosine similarity scoped by <code className="font-mono">user_id</code>) → <strong>Extract</strong> → <strong>Validate</strong> (required fields, numeric types, non-negative totals, normalized source-quote check) → <strong>Confidence</strong> (routes uncertain or ungrounded extractions to <code className="font-mono">review_needed</code>).
            </p>
          </section>

          <section id="document-types" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold" style={{ color: "var(--ink-strong)" }}>
              Document types &amp; schemas
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              Community supports 5 built-in schemas: <strong>Invoice</strong>, <strong>Receipt</strong>, <strong>Purchase Order</strong>, <strong>Contract</strong>, and <strong>Resume</strong>. Any document that does not match these 5 types classifies as <code className="font-mono">other</code> and routes directly to <code className="font-mono">review_needed</code>.
            </p>
          </section>

          <section id="security" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold" style={{ color: "var(--ink-strong)" }}>
              Security &amp; privacy
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm" style={{ color: "var(--ink-soft)" }}>
              <li>Per-user isolation enforced across every document endpoint and <code className="font-mono">pgvector</code> query.</li>
              <li>Magic-byte verification, 10 MB / 50-page / 25M-pixel upload ceilings, and path-traversal guards.</li>
              <li>Aadhaar (<code className="font-mono">XXXX XXXX 1234</code>) and PAN (<code className="font-mono">XXXXX1234X</code>) masking before persistence.</li>
              <li>Document text is treated strictly as untrusted data and never written to logs.</li>
            </ul>
          </section>

          <section id="agent-skill" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold" style={{ color: "var(--ink-strong)" }}>
              Standalone Agent Skill (<code className="font-mono text-lg">doc-intelligence</code>)
            </h2>
            <pre className="overflow-x-auto rounded-2xl bg-[#0B132B] p-5 font-mono text-xs leading-relaxed text-slate-100">
{`python3 scripts/build_skill.py
pip install -r dist/doc-intelligence/requirements.txt
python3 dist/doc-intelligence/scripts/pipeline.py doctor
python3 dist/doc-intelligence/scripts/pipeline.py run --mode offline --input path/to/invoice.pdf`}
            </pre>
          </section>

          <section id="storage" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold" style={{ color: "var(--ink-strong)" }}>
              Storage configuration
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              By default, <code className="font-mono">USE_LOCAL_STORAGE=true</code> saves files under <code className="font-mono">backend/local_storage/</code>. Set <code className="font-mono">USE_LOCAL_STORAGE=false</code> and configure <code className="font-mono">S3_ENDPOINT</code>, <code className="font-mono">S3_ACCESS_KEY</code>, <code className="font-mono">S3_SECRET_KEY</code>, and <code className="font-mono">S3_BUCKET</code> for S3-compatible object storage (such as SeaweedFS or MinIO).
            </p>
          </section>

          <section id="running-tests" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold" style={{ color: "var(--ink-strong)" }}>
              Running tests
            </h2>
            <pre className="overflow-x-auto rounded-2xl bg-[#0B132B] p-5 font-mono text-xs leading-relaxed text-slate-100">
{`make test        # Backend pytest suite
make lint        # Ruff + mypy on packages/doc_intel_core
make test-skill  # Build and test standalone doc-intelligence skill`}
            </pre>
          </section>
        </main>
      </div>
    </div>
  );
}
