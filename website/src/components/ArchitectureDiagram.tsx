"use client";

import React, { useState } from "react";

type NodeId =
  | "frontend"
  | "api"
  | "postgres"
  | "storage"
  | "redis"
  | "workers"
  | "skill";

interface ArchNode {
  id: NodeId;
  title: string;
  subtitle: string;
  role: string;
  details: string[];
}

const ARCH_NODES: Record<NodeId, ArchNode> = {
  frontend: {
    id: "frontend",
    title: "Next.js 16 Web UI",
    subtitle: "React 19 · TypeScript · Tailwind",
    role: "Authenticated upload, document queue, split-view audit & review",
    details: [
      "JWT Bearer authentication with local session handling",
      "Authenticated blob preview for PDFs and images",
      "Inline metadata editing, Re-read trigger, and JSON/CSV export",
    ],
  },
  api: {
    id: "api",
    title: "FastAPI + LangGraph API",
    subtitle: "Python 3.12 · SQLAlchemy · Alembic",
    role: "7-stage orchestration, magic-byte upload checks & per-user isolation",
    details: [
      "JWT auth, rate limiting, and 15 MB request ceiling",
      "7-stage LangGraph pipeline: OCR → Chunk → Classify → Retrieve → Extract → Validate → Confidence",
      "Supports OpenAI, Anthropic, Gemini OpenAI-compatible, or deterministic offline mode",
    ],
  },
  postgres: {
    id: "postgres",
    title: "PostgreSQL + pgvector",
    subtitle: "Primary DB · 384-dim vectors",
    role: "Relational state + all-MiniLM-L6-v2 cosine similarity search",
    details: [
      "Stores users, documents, workflow runs, reviews, and audit logs",
      "DocumentChunk stores 384-dim embeddings scoped by user_id",
      "Cascade deletion cleans up chunks and extracted data cleanly",
    ],
  },
  storage: {
    id: "storage",
    title: "Object Storage",
    subtitle: "Local Disk · MinIO / SeaweedFS · S3",
    role: "Raw document storage with path-traversal protection",
    details: [
      "USE_LOCAL_STORAGE=true by default for single-node setups",
      "S3-compatible endpoint support for MinIO, SeaweedFS, or AWS S3",
      "Magic-byte verification rejects spoofed MIME uploads",
    ],
  },
  redis: {
    id: "redis",
    title: "Redis",
    subtitle: "Token blacklist · Rate limits",
    role: "Low-latency session revocation and per-IP rate limiting",
    details: [
      "Stores revoked JWT tokens on logout",
      "Tracks login and upload rate limits per client IP",
      "Graceful in-memory fallback when Redis is unreachable locally",
    ],
  },
  workers: {
    id: "workers",
    title: "Async Pipeline Workers",
    subtitle: "BackgroundTasks · Tesseract OCR",
    role: "Runs OCR, chunking, embedding, and validation asynchronously",
    details: [
      "pypdf + pypdfium2 + Tesseract OCR (with AcroForm widget support)",
      "Aadhaar and PAN masking before persistence",
      "Deterministic confidence scoring routes uncertain docs to review_needed",
    ],
  },
  skill: {
    id: "skill",
    title: "doc-intelligence Skill",
    subtitle: "Standalone CLI · doc_intel_core",
    role: "Zero-Docker, zero-DB portable extraction package",
    details: [
      "Pure-Python core shared with the backend (packages/doc_intel_core)",
      "Runs prepare, validate, doctor, and offline run modes",
      "Packaged via scripts/build_skill.py into dist/doc-intelligence.zip",
    ],
  },
};

export function ArchitectureDiagram() {
  const [selectedId, setSelectedId] = useState<NodeId>("api");
  const selected = ARCH_NODES[selectedId];

  const cardClass = (id: NodeId, accent: string) =>
    `cursor-pointer rounded-2xl border p-4 text-left transition-all ${
      selectedId === id
        ? `${accent} shadow-lg`
        : "hover:-translate-y-0.5 hover:shadow-md"
    }`;

  return (
    <section
      id="architecture"
      className="bg-arch-grid border-y py-20"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              System Architecture
            </p>
            <h2
              className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: "var(--ink-strong)" }}
            >
              How it fits together
            </h2>
            <p
              className="mt-2 text-sm sm:text-base"
              style={{ color: "var(--ink-soft)" }}
            >
              Requests flow left to right · background extraction runs through
              LangGraph, PostgreSQL pgvector, Redis, and object storage. Click
              any component to inspect it.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3.5 py-1.5 text-xs font-medium text-[#059669]">
            <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
            live data flow
          </div>
        </div>

        {/* Interactive Animated Diagram Canvas (Desktop & Tablet) */}
        <div
          className="relative mt-10 overflow-hidden rounded-3xl border p-6 shadow-xl sm:p-8"
          style={{
            backgroundColor: "var(--arch-canvas)",
            borderColor: "var(--line)",
          }}
        >
          <div className="relative grid items-center gap-6 lg:grid-cols-12">
            {/* SVG animated connectors behind desktop grid */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 420"
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
              preserveAspectRatio="none"
            >
              {/* Frontend -> API */}
              <path
                id="path-fe-api"
                d="M 225 120 C 270 120, 270 185, 315 185"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2"
                className="animate-dash-flow opacity-65"
              />
              <circle r="4.5" fill="#38BDF8">
                <animateMotion dur="2.2s" repeatCount="indefinite">
                  <mpath href="#path-fe-api" />
                </animateMotion>
              </circle>

              {/* Skill -> API/Core */}
              <path
                id="path-skill-api"
                d="M 225 305 C 270 305, 270 240, 315 240"
                fill="none"
                stroke="#10B981"
                strokeWidth="2"
                className="animate-dash-flow opacity-65"
              />
              <circle r="4.5" fill="#10B981">
                <animateMotion dur="2.6s" repeatCount="indefinite">
                  <mpath href="#path-skill-api" />
                </animateMotion>
              </circle>

              {/* API -> Postgres */}
              <path
                id="path-api-pg"
                d="M 650 155 C 705 155, 705 70, 755 70"
                fill="none"
                stroke="#10B981"
                strokeWidth="2"
                className="animate-dash-flow opacity-70"
              />
              <circle r="4.5" fill="#10B981">
                <animateMotion dur="2.1s" repeatCount="indefinite">
                  <mpath href="#path-api-pg" />
                </animateMotion>
              </circle>

              {/* API -> Storage */}
              <path
                id="path-api-storage"
                d="M 650 210 L 755 210"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2"
                className="animate-dash-flow opacity-70"
              />
              <circle r="4.5" fill="#F59E0B">
                <animateMotion dur="1.9s" repeatCount="indefinite">
                  <mpath href="#path-api-storage" />
                </animateMotion>
              </circle>

              {/* API -> Redis */}
              <path
                id="path-api-redis"
                d="M 650 270 C 705 270, 705 345, 755 345"
                fill="none"
                stroke="#FB7185"
                strokeWidth="2"
                className="animate-dash-flow opacity-70"
              />
              <circle r="4.5" fill="#FB7185">
                <animateMotion dur="2.4s" repeatCount="indefinite">
                  <mpath href="#path-api-redis" />
                </animateMotion>
              </circle>
            </svg>

            {/* Left Column: Clients & Standalone Skill */}
            <div className="relative z-10 space-y-5 lg:col-span-3">
              <button
                type="button"
                onClick={() => setSelectedId("frontend")}
                className={`w-full ${cardClass("frontend", "border-[#2563EB] ring-1 ring-[#2563EB]/60")}`}
                style={{
                  backgroundColor: "var(--arch-node)",
                  borderColor: selectedId === "frontend" ? undefined : "var(--line)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-sm font-bold"
                    style={{ color: "var(--ink-strong)" }}
                  >
                    Next.js 16 UI
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-[#2563EB]">
                    HTTPS · JWT
                  </span>
                </div>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--ink-soft)" }}
                >
                  React 19 · TypeScript · Review UI
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedId("skill")}
                className={`w-full ${cardClass("skill", "border-[#10B981] ring-1 ring-[#10B981]/60")}`}
                style={{
                  backgroundColor: "var(--arch-node)",
                  borderColor: selectedId === "skill" ? undefined : "var(--line)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-sm font-bold"
                    style={{ color: "var(--ink-strong)" }}
                  >
                    Agent Skill CLI
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-[#059669]">
                    doc_intel_core
                  </span>
                </div>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--ink-soft)" }}
                >
                  Standalone · Offline &amp; Prepare/Validate
                </p>
              </button>
            </div>

            {/* Center Column: FastAPI + LangGraph Core */}
            <div className="relative z-10 lg:col-span-5">
              <button
                type="button"
                onClick={() => setSelectedId("api")}
                className={`w-full rounded-3xl border-2 p-6 text-left transition-all ${
                  selectedId === "api"
                    ? "border-[#2563EB] shadow-[0_0_32px_rgba(37,99,235,0.16)]"
                    : "border-[#2563EB]/40 hover:border-[#2563EB]"
                }`}
                style={{ backgroundColor: "var(--arch-node)" }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-lg font-bold"
                    style={{ color: "var(--ink-strong)" }}
                  >
                    FastAPI + LangGraph API
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#2563EB]"
                    style={{ backgroundColor: "var(--blue-soft)" }}
                  >
                    Port 8000
                  </span>
                </div>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--ink-soft)" }}
                >
                  Python 3.12 · SQLAlchemy · Alembic · Pydantic
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-center font-mono text-[11px]">
                  <span className="rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 px-2 py-1.5 font-semibold text-[#059669]">
                    JWT Auth
                  </span>
                  <span className="rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/10 px-2 py-1.5 font-semibold text-[#2563EB]">
                    User Isolation
                  </span>
                  <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 font-semibold text-amber-600">
                    Quote Grounding
                  </span>
                  <span className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2 py-1.5 font-semibold text-indigo-600">
                    OpenAPI Docs
                  </span>
                </div>

                <div
                  className="mt-4 rounded-xl border px-3 py-2 text-center font-mono text-[11px]"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--line)",
                    color: "var(--ink-soft)",
                  }}
                >
                  OCR · Chunk · Classify · Retrieve · Extract · Validate · Confidence
                </div>
              </button>
            </div>

            {/* Right Column: Data, Storage, Cache & Workers */}
            <div className="relative z-10 space-y-4 lg:col-span-4">
              <button
                type="button"
                onClick={() => setSelectedId("postgres")}
                className={`w-full ${cardClass("postgres", "border-[#10B981] ring-1 ring-[#10B981]/60")}`}
                style={{
                  backgroundColor: "var(--arch-node)",
                  borderColor: selectedId === "postgres" ? undefined : "var(--line)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-sm font-bold"
                    style={{ color: "var(--ink-strong)" }}
                  >
                    PostgreSQL + pgvector
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-[#059669]">
                    SQL · 384-dim
                  </span>
                </div>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--ink-soft)" }}
                >
                  Primary DB &amp; vector similarity search
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedId("storage")}
                className={`w-full ${cardClass("storage", "border-amber-500 ring-1 ring-amber-500/60")}`}
                style={{
                  backgroundColor: "var(--arch-node)",
                  borderColor: selectedId === "storage" ? undefined : "var(--line)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-sm font-bold"
                    style={{ color: "var(--ink-strong)" }}
                  >
                    Object Storage
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-amber-600">
                    files · S3 / Disk
                  </span>
                </div>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--ink-soft)" }}
                >
                  Local disk (default) · MinIO / SeaweedFS / S3
                </p>
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedId("redis")}
                  className={cardClass("redis", "border-rose-500 ring-1 ring-rose-500/60")}
                  style={{
                    backgroundColor: "var(--arch-node)",
                    borderColor: selectedId === "redis" ? undefined : "var(--line)",
                  }}
                >
                  <span
                    className="block text-sm font-bold"
                    style={{ color: "var(--ink-strong)" }}
                  >
                    Redis
                  </span>
                  <span
                    className="mt-1 block text-[11px]"
                    style={{ color: "var(--ink-soft)" }}
                  >
                    Blacklist &amp; limits
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedId("workers")}
                  className={cardClass("workers", "border-[#2563EB] ring-1 ring-[#2563EB]/60")}
                  style={{
                    backgroundColor: "var(--arch-node)",
                    borderColor: selectedId === "workers" ? undefined : "var(--line)",
                  }}
                >
                  <span
                    className="block text-sm font-bold"
                    style={{ color: "var(--ink-strong)" }}
                  >
                    Workers
                  </span>
                  <span
                    className="mt-1 block text-[11px]"
                    style={{ color: "var(--ink-soft)" }}
                  >
                    Tesseract &amp; RAG
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Selected Node Inspector */}
          <div
            className="mt-8 rounded-2xl border p-5 sm:p-6"
            style={{
              backgroundColor: "var(--arch-node)",
              borderColor: "var(--line)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-[#2563EB]">
                  Selected Component
                </span>
                <h3
                  className="mt-0.5 text-lg font-bold"
                  style={{ color: "var(--ink-strong)" }}
                >
                  {selected.title}{" "}
                  <span
                    className="text-sm font-normal"
                    style={{ color: "var(--ink-soft)" }}
                  >
                    ({selected.subtitle})
                  </span>
                </h3>
              </div>
              <span
                className="rounded-lg border px-3 py-1 text-xs font-medium"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--line)",
                  color: "var(--ink-soft)",
                }}
              >
                {selected.role}
              </span>
            </div>
            <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
              {selected.details.map((d) => (
                <li
                  key={d}
                  className="rounded-xl border p-3 text-xs leading-relaxed"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--line)",
                    color: "var(--ink-soft)",
                  }}
                >
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
