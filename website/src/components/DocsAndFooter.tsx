import React from "react";
import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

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
        className="border-b py-20"
        style={{ backgroundColor: "var(--bg-alt)", borderColor: "var(--line)" }}
      >
        <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8">
          <div className="w-full">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Documentation
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--ink-strong)" }}>
              Developer &amp; operator documentation
            </h2>
            <p className="mt-2 text-sm" style={{ color: "var(--ink-soft)" }}>
              Browse the{" "}
              <Link href="/docs" className="font-semibold text-[#2563EB] hover:underline">
                interactive documentation portal
              </Link>{" "}
              or jump directly to the repository guides below.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DOC_LINKS.map((doc) => (
              <a
                key={doc.title}
                href={doc.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#2563EB]/50 hover:shadow-md"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
              >
                <div>
                  <h3 className="text-base font-bold group-hover:text-[#2563EB]" style={{ color: "var(--ink-strong)" }}>
                    {doc.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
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
        className="bg-arch-grid border-t py-20"
        style={{ borderColor: "var(--line)" }}
      >
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            Get Started
          </p>
          <h2
            className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ color: "var(--ink-strong)" }}
          >
            Self-host Community today or enquire about Enterprise
          </h2>
          <p
            className="mx-auto mt-4 max-w-3xl text-base"
            style={{ color: "var(--ink-soft)" }}
          >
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
              className="rounded-xl border px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-[var(--blue-soft)]"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--line-strong)",
                color: "var(--ink-strong)",
              }}
            >
              Contact Enterprise ({SITE_CONFIG.contactEmail})
            </a>
          </div>
        </div>
      </section>

      <footer
        className="overflow-hidden border-t pt-10"
        style={{
          backgroundColor: "var(--bg-alt)",
          borderColor: "var(--line)",
          color: "var(--ink-soft)",
        }}
      >
        <div className="mx-auto flex max-w-[1680px] flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <Image
              src={`${BASE_PATH}/logo.png`}
              alt="DocGrounded logo"
              width={28}
              height={28}
              className="h-7 w-7 rounded-full bg-white object-contain p-0.5"
            />
            <p>
              <strong style={{ color: "var(--ink-strong)" }}>
                {SITE_CONFIG.brandName}
              </strong>{" "}
              · {SITE_CONFIG.tagline} · Licensed under {SITE_CONFIG.license}.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#2563EB]"
            >
              GitHub
            </a>
            <a
              href={SITE_CONFIG.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#2563EB]"
            >
              Docs
            </a>
            <a
              href={SITE_CONFIG.securityDocsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#2563EB]"
            >
              Security
            </a>
            <a
              href={SITE_CONFIG.enterpriseDocsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#2563EB]"
            >
              Enterprise
            </a>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="mt-6 select-none whitespace-nowrap bg-gradient-to-b from-[#2563EB]/15 to-transparent bg-clip-text text-center text-[15vw] font-extrabold leading-[0.82] tracking-tighter text-transparent"
        >
          DocGrounded
        </div>
      </footer>
    </>
  );
}
