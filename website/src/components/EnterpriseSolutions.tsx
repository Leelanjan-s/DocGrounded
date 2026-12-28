"use client";

import React, { useState } from "react";
import {
  ENTERPRISE_MODULES,
  ENTERPRISE_POSITIONING,
  INDUSTRY_USE_CASES,
  PRICING_FACTORS,
  type FeatureStatus,
} from "@/config/enterprise";

const STATUS_BADGE_STYLES: Record<FeatureStatus, string> = {
  Available: "border-[#10B981]/30 bg-[#10B981]/10 text-[#059669]",
  "Partially Available": "border-[#2563EB]/30 bg-[#EFF6FF] text-[#2563EB]",
  "In Development": "border-purple-300 bg-purple-50 text-purple-700",
  Planned: "border-amber-300 bg-amber-50 text-amber-800",
  "Custom Development": "border-slate-300 bg-slate-100 text-slate-700",
};

export function EnterpriseSolutions() {
  const [statusFilter, setStatusFilter] = useState<"All" | FeatureStatus>("All");
  const [expandedId, setExpandedId] = useState<number>(1);

  const filteredModules =
    statusFilter === "All"
      ? ENTERPRISE_MODULES
      : ENTERPRISE_MODULES.filter((m) => m.status === statusFilter);

  return (
    <section
      id="enterprise-solutions"
      className="border-b py-20"
      style={{ backgroundColor: "var(--bg-alt)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Enterprise Hero & Positioning Banner */}
        <div className="rounded-3xl bg-navy-grid p-8 text-white shadow-xl sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#111C38] px-3.5 py-1 text-xs font-semibold text-[#38BDF8]">
              {ENTERPRISE_POSITIONING.vendor} · Enterprise Edition
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
              {ENTERPRISE_POSITIONING.pricingStatement}
            </span>
          </div>

          <h2 className="mt-5 max-w-4xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {ENTERPRISE_POSITIONING.solutionsHeadline}
          </h2>

          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {ENTERPRISE_POSITIONING.customerMessage}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#custom-enterprise"
              className="rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              Request a Custom Enterprise Solution
            </a>
            <a
              href="#enterprise-enquiry"
              className="rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Request Enterprise Demo
            </a>
          </div>
        </div>

        {/* 10 Enterprise Feature Modules with Verified Statuses */}
        <div className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
                Enterprise Roadmap &amp; Capabilities
              </p>
              <h3
                className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl"
                style={{ color: "var(--ink-strong)" }}
              >
                Ten Enterprise Feature Modules
              </h3>
              <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--ink-soft)" }}>
                Each module&apos;s status reflects actual repository inspection.
                Partially available modules include verified Community
                foundations alongside planned Enterprise enhancements.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["All", "Partially Available", "Planned"] as const).map(
                (filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setStatusFilter(filter)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      statusFilter === filter
                        ? "border-[#0B132B] bg-[#0B132B] text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {filter}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {filteredModules.map((mod) => {
              const isOpen = expandedId === mod.id;
              return (
                <div
                  key={mod.id}
                  className="reveal-on-scroll flex flex-col rounded-2xl border p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                  style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[11px] font-semibold text-slate-400">
                        Feature {mod.id} · {mod.phase}
                      </span>
                      <h4
                        className="mt-0.5 text-base font-bold"
                        style={{ color: "var(--ink-strong)" }}
                      >
                        {mod.name}
                      </h4>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_STYLES[mod.status]}`}
                    >
                      {mod.status}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
                    {mod.description}
                  </p>
                  <p className="mt-2 text-xs font-medium" style={{ color: "var(--ink-soft)" }}>
                    <strong style={{ color: "var(--ink-strong)" }}>Business value:</strong>{" "}
                    {mod.businessValue}
                  </p>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? 0 : mod.id)}
                    aria-expanded={isOpen}
                    className="mt-3 w-fit text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    {isOpen
                      ? "Hide implementation breakdown ↑"
                      : "View available vs planned details ↓"}
                  </button>

                  {isOpen && (
                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-xs">
                      <div>
                        <p className="font-bold text-[#059669]">
                          Available in repository today
                        </p>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-600">
                          {mod.availableCapabilities.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-bold text-amber-800">
                          Planned Enterprise enhancements
                        </p>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-600">
                          {mod.plannedEnhancements.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      <p className="rounded-lg bg-slate-50 p-2.5 text-slate-600">
                        <strong className="text-[#0B132B]">
                          Customisation:
                        </strong>{" "}
                        {mod.customisationAvailability}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Industry Use Cases & Enterprise Pricing Model */}
        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <div
            className="rounded-2xl border p-6 shadow-sm lg:col-span-7"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Industry Use Cases
            </p>
            <h3 className="mt-1.5 text-xl font-bold" style={{ color: "var(--ink-strong)" }}>
              Where teams apply DocGrounded
            </h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {INDUSTRY_USE_CASES.map((uc) => (
                <div
                  key={uc.industry}
                  className="rounded-xl border p-4"
                  style={{ backgroundColor: "var(--bg-alt)", borderColor: "var(--line)" }}
                >
                  <h4 className="text-sm font-bold" style={{ color: "var(--ink-strong)" }}>
                    {uc.industry}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--ink-soft)" }}>
                    {uc.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl border p-6 shadow-sm lg:col-span-5"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-[#10B981]">
              Enterprise Pricing
            </p>
            <h3 className="mt-1.5 text-xl font-bold" style={{ color: "var(--ink-strong)" }}>
              {ENTERPRISE_POSITIONING.pricingStatement}
            </h3>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              Pricing is tailored to your operational scope and infrastructure
              model, based on:
            </p>
            <ul className="mt-4 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2" style={{ color: "var(--ink)" }}>
              {PRICING_FACTORS.map((factor) => (
                <li key={factor} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
            <p
              className="mt-4 rounded-xl p-3 text-xs"
              style={{ backgroundColor: "var(--bg-alt)", color: "var(--ink-soft)" }}
            >
              {ENTERPRISE_POSITIONING.pricingNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
