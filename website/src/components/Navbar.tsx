"use client";

import React, { useState } from "react";
import { SITE_CONFIG } from "@/config/site";

const NAV_LINKS = [
  { label: "Product", href: "#product" },
  { label: "Features", href: "#features" },
  { label: "Architecture", href: "#architecture" },
  { label: "Deployment", href: "#deployment" },
  { label: "Documentation", href: "#documentation" },
  { label: "Enterprise", href: "#enterprise" },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070D1D]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#"
          className="flex items-center gap-2.5 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#111C38] text-white shadow-sm">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
                stroke="#38BDF8"
                strokeWidth="1.8"
              />
              <path
                d="M14 3v5h5"
                stroke="#38BDF8"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="m9 14 2 2 4-4"
                stroke="#10B981"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-tight text-white">
              {SITE_CONFIG.brandName}
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              {SITE_CONFIG.tagline}
            </span>
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-white focus:outline-none focus-visible:text-[#38BDF8]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={SITE_CONFIG.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            GitHub
          </a>
          <a
            href="#enterprise-enquiry"
            className="inline-flex items-center rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8]"
          >
            Enterprise Enquiry
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-lg border border-white/20 p-2 text-slate-200 hover:bg-white/10 lg:hidden"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            {mobileOpen ? (
              <path
                d="M6 6l12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav"
          className="border-t border-white/10 bg-[#0B132B] px-4 py-4 lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col space-y-2"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <div className="flex flex-col gap-2 pt-3 border-t border-white/10">
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/20 px-3 py-2 text-center text-sm font-semibold text-white"
              >
                View on GitHub
              </a>
              <a
                href="#enterprise-enquiry"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#2563EB] px-3 py-2 text-center text-sm font-semibold text-white"
              >
                Enterprise Enquiry
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
