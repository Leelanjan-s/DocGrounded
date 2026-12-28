import React from "react";
import { SITE_CONFIG } from "@/config/site";

interface ComparisonRow {
  capability: string;
  community: string;
  business: string;
  businessPlanned?: boolean;
  enterprise: string;
  enterprisePlanned?: boolean;
}

const EDITION_ROWS: ComparisonRow[] = [
  {
    capability: "OCR & Document Processing (PDF, AcroForm, Images)",
    community: "Available",
    business: "Available + Docling / tables",
    businessPlanned: true,
    enterprise: "Available + custom parsers",
    enterprisePlanned: true,
  },
  {
    capability: "Classification & Structured Extraction",
    community: "5 Community types + offline mode",
    business: "Reusable packs & templates",
    businessPlanned: true,
    enterprise: "Custom types & packs",
    enterprisePlanned: true,
  },
  {
    capability: "Source Evidence & Traceability",
    community: "Chunk citations + quote check",
    business: "Coordinates & audit history",
    businessPlanned: true,
    enterprise: "Full compliance evidence",
    enterprisePlanned: true,
  },
  {
    capability: "Validation & Reconciliation",
    community: "Basic schema & quote rules",
    business: "Configurable rules & PO/GRN match",
    businessPlanned: true,
    enterprise: "Custom tax & ERP rules",
    enterprisePlanned: true,
  },
  {
    capability: "Human Review & Approvals",
    community: "Approve / reject / edit",
    business: "Multi-level approval workflows",
    businessPlanned: true,
    enterprise: "SLA tracking & escalations",
    enterprisePlanned: true,
  },
  {
    capability: "Ingestion & Integrations",
    community: "UI upload + REST API + JSON/CSV",
    business: "Email/folder ingestion + webhooks",
    businessPlanned: true,
    enterprise: "Tally, Zoho, QuickBooks, Xero, ERP",
    enterprisePlanned: true,
  },
  {
    capability: "Search & Analytics",
    community: "Per-user pgvector + basic counts",
    business: "Organisation search & team admin",
    businessPlanned: true,
    enterprise: "Cross-doc Q&A & analytics",
    enterprisePlanned: true,
  },
  {
    capability: "Security, Access & Deployment",
    community: "JWT, user isolation, Docker, local/S3-compat",
    business: "Team administration",
    businessPlanned: true,
    enterprise: "SSO, RBAC, AWS VPC, managed hosting, SLA",
    enterprisePlanned: true,
  },
];

export function CommunityVsEnterprise() {
  return (
    <section
      id="enterprise"
      className="border-b border-slate-200 bg-white py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Three Product Editions
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0B132B] sm:text-4xl">
              Community, Business &amp; Enterprise
            </h2>
            <p className="mt-3 text-base text-slate-600">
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

        <div className="mt-10 overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC]">
                <th className="px-5 py-4 font-bold text-[#0B132B]">
                  Capability
                </th>
                <th className="px-5 py-4 font-bold text-[#059669]">
                  Community (Free · {SITE_CONFIG.license})
                </th>
                <th className="px-5 py-4 font-bold text-[#2563EB]">
                  Business (Paid)
                </th>
                <th className="px-5 py-4 font-bold text-[#0B132B]">
                  Enterprise (Customizable)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {EDITION_ROWS.map((row) => (
                <tr key={row.capability} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4 font-medium text-[#0B132B]">
                    {row.capability}
                  </td>
                  <td className="px-5 py-4 text-slate-600">{row.community}</td>
                  <td className="px-5 py-4 text-slate-700">
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      <span>{row.business}</span>
                      {row.businessPlanned && (
                        <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          Planned
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      <span>{row.enterprise}</span>
                      {row.enterprisePlanned && (
                        <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          Planned
                        </span>
                      )}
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
