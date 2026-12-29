import React from "react";
import { SITE_CONFIG } from "@/config/site";

type BadgeType = "Available" | "Partially Available" | "Planned";

interface ComparisonRow {
  capability: string;
  community: string;
  business: string;
  businessStatus: BadgeType;
  enterprise: string;
  enterpriseStatus: BadgeType;
}

const BADGE_STYLES: Record<BadgeType, string> = {
  Available: "border-[#10B981]/30 bg-[#10B981]/10 text-[#059669]",
  "Partially Available": "border-[#2563EB]/30 bg-[#EFF6FF] text-[#2563EB]",
  Planned: "border-amber-300 bg-amber-50 text-amber-800",
};

const EDITION_ROWS: ComparisonRow[] = [
  {
    capability: "OCR & Document Processing (PDF, AcroForm, Images)",
    community: "Available",
    business: "Tesseract + Docling / tables",
    businessStatus: "Partially Available",
    enterprise: "Custom parsers & multilingual",
    enterpriseStatus: "Partially Available",
  },
  {
    capability: "Classification & Structured Extraction",
    community: "5 Community types + offline mode",
    business: "Reusable packs & templates",
    businessStatus: "Partially Available",
    enterprise: "Custom types & packs",
    enterpriseStatus: "Partially Available",
  },
  {
    capability: "Source Evidence & Traceability",
    community: "Chunk citations + quote check",
    business: "Coordinates & audit history",
    businessStatus: "Partially Available",
    enterprise: "Full compliance evidence",
    enterpriseStatus: "Partially Available",
  },
  {
    capability: "Validation & Cross-Document Reconciliation",
    community: "Basic schema & quote rules",
    business: "Configurable rules & PO/GRN match",
    businessStatus: "Partially Available",
    enterprise: "3-way reconciliation & ERP rules",
    enterpriseStatus: "Planned",
  },
  {
    capability: "Human Review & Approvals",
    community: "Approve / reject / edit",
    business: "Multi-level approval workflows",
    businessStatus: "Partially Available",
    enterprise: "SLA tracking & escalations",
    enterpriseStatus: "Partially Available",
  },
  {
    capability: "Automated Ingestion & Business Integrations",
    community: "UI upload + REST API + JSON/CSV",
    business: "Email/folder ingestion + webhooks",
    businessStatus: "Planned",
    enterprise: "Tally, Zoho, QuickBooks, Xero, ERP",
    enterpriseStatus: "Planned",
  },
  {
    capability: "Enterprise Search & Analytics",
    community: "Per-user pgvector + basic counts",
    business: "Organisation search & team admin",
    businessStatus: "Planned",
    enterprise: "Cross-doc Q&A & analytics",
    enterpriseStatus: "Planned",
  },
  {
    capability: "Security, Governance & Hosting",
    community: "JWT, user isolation, Docker, local/S3-compat",
    business: "Team administration",
    businessStatus: "Partially Available",
    enterprise: "SSO, RBAC, AWS VPC, managed hosting, SLA",
    enterpriseStatus: "Planned",
  },
];

export function CommunityVsEnterprise() {
  return (
    <section
      id="enterprise"
      className="border-b py-20"
      style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-5xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Three Product Editions
            </p>
            <h2
              className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: "var(--ink-strong)" }}
            >
              Community, Business &amp; Enterprise
            </h2>
            <p className="mt-3 text-base" style={{ color: "var(--ink-soft)" }}>
              Start with the free, open-source Community edition ({SITE_CONFIG.license}
              ). Upgrade to Business or customizable Enterprise solutions as
              your document operations grow.
            </p>
          </div>
          <a
            href={SITE_CONFIG.enterpriseDocsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-[#2563EB] hover:underline"
          >
            Read Edition Docs →
          </a>
        </div>

        <div
          className="mt-10 overflow-x-auto rounded-2xl border shadow-sm"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
        >
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr
                className="border-b"
                style={{
                  backgroundColor: "var(--bg-alt)",
                  borderColor: "var(--line)",
                }}
              >
                <th
                  className="px-5 py-4 font-bold"
                  style={{ color: "var(--ink-strong)" }}
                >
                  Capability
                </th>
                <th className="px-5 py-4 font-bold text-[#059669]">
                  Community (Free · {SITE_CONFIG.license})
                </th>
                <th className="px-5 py-4 font-bold text-[#2563EB]">
                  Business (Paid)
                </th>
                <th
                  className="px-5 py-4 font-bold"
                  style={{ color: "var(--ink-strong)" }}
                >
                  Enterprise (Customizable)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B132B]/10">
              {EDITION_ROWS.map((row) => (
                <tr key={row.capability} className="transition-colors hover:bg-[var(--blue-soft)]/35">
                  <td
                    className="px-5 py-4 font-semibold"
                    style={{ color: "var(--ink-strong)" }}
                  >
                    {row.capability}
                  </td>
                  <td className="px-5 py-4" style={{ color: "var(--ink-soft)" }}>
                    {row.community}
                  </td>
                  <td className="px-5 py-4" style={{ color: "var(--ink)" }}>
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      <span>{row.business}</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${BADGE_STYLES[row.businessStatus]}`}
                      >
                        {row.businessStatus}
                      </span>
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      <span>{row.enterprise}</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${BADGE_STYLES[row.enterpriseStatus]}`}
                      >
                        {row.enterpriseStatus}
                      </span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
