import React from "react";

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
        className="border-b py-20"
        style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
      >
        <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8">
          <div className="w-full">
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
