import React from "react";
import { SITE_CONFIG } from "@/config/site";

const DOC_LINKS = [
  {
    title: "Quickstart & Configuration",
    description:
      "Backend FastAPI setup, Next.js UI startup, environment variables, and offline mode.",
    href: SITE_CONFIG.docsUrl,
  },
  {
    title: "Architecture Overview",
    description:
      "How packages/doc_intel_core, FastAPI, LangGraph, pgvector, and Next.js fit together.",
    href: SITE_CONFIG.architectureDocsUrl,
  },
  {
    title: "Agent Skill & Test Matrix",
    description:
      "Running doc-intelligence standalone via CLI and tested agent environments.",
    href: SITE_CONFIG.skillDocsUrl,
  },
  {
    title: "Security Policy",
    description:
      "Supported versions and responsible vulnerability reporting guidelines.",
    href: SITE_CONFIG.securityDocsUrl,
  },
] as const;

export function DocsAndFooter() {
  return (
    <>
      <section
        id="documentation"
        className="border-b border-[#0B132B]/10 bg-[#FFFDF9] py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Documentation
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0B132B] sm:text-4xl">
              Developer &amp; operator documentation
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DOC_LINKS.map((doc) => (
              <a
                key={doc.title}
                href={doc.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-[#0B132B]/12 bg-[#FAF4EC] p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#2563EB]/50 hover:shadow-md"
              >
                <div>
                  <h3 className="text-base font-bold text-[#0B132B] group-hover:text-[#2563EB]">
                    {doc.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {doc.description}
                  </p>
                </div>
                <span className="mt-4 text-xs font-semibold text-[#2563EB]">
                  Read on GitHub →
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section
        id="enterprise-enquiry"
        className="bg-navy-grid py-20 text-white"
      >
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
            Get Started
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Self-host Community today or enquire about Enterprise
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300">
            Deploy the Apache-2.0 Community platform from GitHub, or reach out
            to discuss setup support, custom document packs, SSO, and planned
            Enterprise capabilities.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#1D4ED8]"
            >
              Clone from GitHub
            </a>
            <a
              href={SITE_CONFIG.enterpriseEnquiryHref}
              className="rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Contact Enterprise ({SITE_CONFIG.contactEmail})
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#070D1D] py-10 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6 lg:px-8">
          <p>
            <strong className="text-white">{SITE_CONFIG.brandName}</strong> ·{" "}
            {SITE_CONFIG.tagline} · Licensed under {SITE_CONFIG.license}.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              GitHub
            </a>
            <a
              href={SITE_CONFIG.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              Docs
            </a>
            <a
              href={SITE_CONFIG.securityDocsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              Security
            </a>
            <a
              href={SITE_CONFIG.enterpriseDocsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              Enterprise
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
