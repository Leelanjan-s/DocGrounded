"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

const NAV_LINKS = [
  { label: "Product", href: "/#product" },
  { label: "Features", href: "/#features" },
  { label: "Architecture", href: "/#architecture" },
  { label: "Deployment", href: "/#deployment" },
  { label: "Docs", href: "/docs" },
  { label: "Enterprise", href: "/#enterprise" },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const timer = setTimeout(() => {
      const current =
        document.documentElement.getAttribute("data-theme") === "dark"
          ? "dark"
          : "light";
      setTheme(current);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("docgrounded-theme", next);
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <>
      <div
        className="px-4 py-2.5 text-center text-xs sm:text-sm"
        style={{
          backgroundColor: "var(--announce-bg)",
          color: "var(--announce-soft)",
        }}
      >
        The Community edition is free and open source under{" "}
        {SITE_CONFIG.license}.{" "}
        <a
          href={SITE_CONFIG.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline underline-offset-3"
          style={{ color: "var(--announce-ink)" }}
        >
          Get it on GitHub
        </a>
      </div>

      <header
        className="sticky top-0 z-50 border-b backdrop-blur-md"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--bg) 90%, transparent)",
          borderColor: "var(--line)",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="group flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <Image
              src={`${BASE_PATH}/logo.png`}
              alt="DocGrounded logo"
              width={38}
              height={38}
              className="h-9 w-9 rounded-full bg-white object-contain p-0.5 shadow-sm transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
            />
            <span className="flex flex-col leading-none">
              <span
                className="text-base font-bold tracking-tight"
                style={{ color: "var(--ink-strong)" }}
              >
                {SITE_CONFIG.brandName}
              </span>
              <span
                className="text-[11px] font-medium"
                style={{ color: "var(--ink-soft)" }}
              >
                {SITE_CONFIG.tagline}
              </span>
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium transition-colors hover:opacity-100 opacity-80"
                style={{ color: "var(--ink-strong)" }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="grid h-10 w-10 place-items-center rounded-xl border transition-colors hover:bg-[var(--blue-soft)]"
              style={{
                borderColor: "var(--line-strong)",
                color: "var(--ink-strong)",
              }}
            >
              {theme === "dark" ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <g
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  >
                    <circle cx="12" cy="12" r="4.2" />
                    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
                  </g>
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>

            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-colors hover:bg-[var(--blue-soft)]"
              style={{
                borderColor: "var(--line-strong)",
                color: "var(--ink-strong)",
              }}
            >
              GitHub
            </a>
            <a
              href="#enterprise-enquiry"
              className="inline-flex h-10 items-center rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#1D4ED8]"
            >
              Enterprise Enquiry
            </a>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--line-strong)",
                color: "var(--ink-strong)",
              }}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
              style={{
                borderColor: "var(--line-strong)",
                color: "var(--ink-strong)",
              }}
            >
              <svg
                width="20"
                height="20"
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
        </div>

        {/* Thin reading progress bar */}
        <div
          aria-hidden="true"
          className="read-progress-bar h-[2px] w-full bg-gradient-to-r from-[#2563EB] to-[#10B981]"
        />

        {mobileOpen && (
          <div
            id="mobile-nav"
            className="border-t px-4 py-4 lg:hidden"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--line)",
            }}
          >
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col space-y-1.5"
            >
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium"
                  style={{ color: "var(--ink-strong)" }}
                >
                  {link.label}
                </Link>
              ))}
              <div
                className="flex flex-col gap-2 border-t pt-3"
                style={{ borderColor: "var(--line)" }}
              >
                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border px-3 py-2 text-center text-sm font-semibold"
                  style={{
                    borderColor: "var(--line-strong)",
                    color: "var(--ink-strong)",
                  }}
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
    </>
  );
}
