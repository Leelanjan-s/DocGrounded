import React from "react";

const DEPLOYMENT_OPTIONS = [
  {
    name: "1. Community Self-Hosted (Docker Compose)",
    status: "Available",
    statusStyle: "bg-[#10B981]/10 text-[#059669] border-[#10B981]/30",
    description:
      "Run FastAPI, Next.js, PostgreSQL (pgvector:pg16), Redis 7, local disk storage, or S3-compatible SeaweedFS/MinIO on your own infrastructure.",
  },
  {
    name: "2. Pace Wisdom Managed Cloud",
    status: "Planned",
    statusStyle: "bg-amber-50 text-amber-800 border-amber-300",
    description:
      "Managed cloud hosting, automated backups, monitoring, upgrades, and priority SLA operated by Pace Wisdom Solutions.",
  },
  {
    name: "3. Customer-Controlled AWS / Private Cloud / On-Prem",
    status: "Planned",
    statusStyle: "bg-amber-50 text-amber-800 border-amber-300",
    description:
      "Deploy inside your own AWS VPC or on-premises environment with native AWS S3 IAM/KMS integration, private networking, and customer-controlled storage.",
  },
  {
    name: "Standalone Agent Skill CLI",
    status: "Available",
    statusStyle: "bg-[#10B981]/10 text-[#059669] border-[#10B981]/30",
    description:
      "Build doc-intelligence via scripts/build_skill.py for zero-Docker, zero-DB local CLI or AI agent execution.",
  },
] as const;

const SECURITY_CONTROLS = [
  {
    title: "Per-User Document Isolation",
    detail:
      "Every endpoint (/documents, /result, /export, /review, /file, DELETE) and pgvector retrieval query is strictly scoped to the authenticated user_id.",
  },
  {
    title: "Upload & Storage Hardening",
    detail:
      "Magic-byte verification rejects spoofed file extensions; 10 MB / 50-page / 25M-pixel ceilings and path-traversal guards protect local and S3 storage.",
  },
  {
    title: "PII Masking & Zero Text Logging",
    detail:
      "Aadhaar-like (XXXX XXXX 1234) and PAN-like (XXXXX1234X) numbers are masked in extracted outputs, and raw document text is never written to logs.",
  },
  {
    title: "Prompt-Injection Defense",
    detail:
      "Document text is treated strictly as untrusted data. Unsupported types and ungrounded extractions route to review_needed rather than executing instructions.",
  },
] as const;

export function DeploymentAndSecurity() {
  return (
    <>
      <section
        id="deployment"
        className="border-b py-20"
        style={{ backgroundColor: "var(--bg-alt)", borderColor: "var(--line)" }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Enterprise Hosting Architecture
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--ink-strong)" }}>
              Three deployment models for every stage
            </h2>
            <p className="mt-3 text-base" style={{ color: "var(--ink-soft)" }}>
              Verified local disk and S3-compatible endpoint storage today;
              managed cloud and customer-controlled AWS VPC deployments on the
              Enterprise roadmap.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {DEPLOYMENT_OPTIONS.map((opt) => (
              <div
                key={opt.name}
                className="reveal-on-scroll rounded-2xl border p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-bold" style={{ color: "var(--ink-strong)" }}>
                    {opt.name}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${opt.statusStyle}`}
                  >
                    {opt.status}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
                  {opt.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="border-b py-20"
        style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#10B981]">
              Security, Privacy &amp; Integrations
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--ink-strong)" }}>
              Defense in depth for sensitive business files
            </h2>
            <p className="mt-3 text-base" style={{ color: "var(--ink-soft)" }}>
              Integrates via authenticated REST API, JSON/CSV export, or the
              standalone Agent Skill CLI—with deterministic safeguards at every
              boundary.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {SECURITY_CONTROLS.map((ctrl) => (
              <div
                key={ctrl.title}
                className="reveal-on-scroll rounded-2xl border p-6"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                  <h3 className="text-base font-bold" style={{ color: "var(--ink-strong)" }}>
                    {ctrl.title}
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
                  {ctrl.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
