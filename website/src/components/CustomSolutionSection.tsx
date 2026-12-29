"use client";

import React, { useState } from "react";
import { SITE_CONFIG } from "@/config/site";

const CUSTOM_EXAMPLES = [
  "Custom document types",
  "Industry-specific extraction",
  "New accounting or ERP integrations",
  "Custom approval workflows",
  "Special validation requirements",
  "Customer-specific automation",
  "Private infrastructure requirements",
  "Additional AI processing capabilities",
] as const;

export function CustomSolutionSection() {
  const [form, setForm] = useState({
    company: "",
    contactPerson: "",
    email: "",
    industry: "",
    documentsProcessed: "",
    monthlyVolume: "",
    problem: "",
    integrations: "",
    additional: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "sent" | "fallback">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus("idle");

    try {
      const res = await fetch(SITE_CONFIG.formEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `Custom Enterprise Solution Enquiry — ${form.company || "New Enquiry"}`,
          _replyto: form.email,
          _template: "table",
          company: form.company,
          contact_person: form.contactPerson,
          business_email: form.email,
          industry: form.industry || "Not specified",
          documents_processed: form.documentsProcessed || "Not specified",
          monthly_volume: form.monthlyVolume || "Not specified",
          current_problem: form.problem,
          required_integrations: form.integrations || "None specified",
          additional_requirements: form.additional || "None",
        }),
      });

      if (res.ok) {
        setSubmitStatus("sent");
        setForm({
          company: "",
          contactPerson: "",
          email: "",
          industry: "",
          documentsProcessed: "",
          monthlyVolume: "",
          problem: "",
          integrations: "",
          additional: "",
        });
        return;
      }
    } catch {
      // Fallback to mailto below if network/form endpoint fails
    } finally {
      setIsSubmitting(false);
    }

    const subject = encodeURIComponent(
      `Custom Enterprise Solution Enquiry — ${form.company || "New Enquiry"}`,
    );
    const body = encodeURIComponent(
      [
        `Company Name: ${form.company}`,
        `Contact Person: ${form.contactPerson}`,
        `Business Email: ${form.email}`,
        `Industry: ${form.industry}`,
        `Documents Processed: ${form.documentsProcessed}`,
        `Approximate Monthly Volume: ${form.monthlyVolume}`,
        `Current Business Problem:\n${form.problem}`,
        `Required Features or Integrations:\n${form.integrations}`,
        `Additional Requirements:\n${form.additional}`,
      ].join("\n\n"),
    );
    window.location.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${subject}&body=${body}`;
    setSubmitStatus("fallback");
  };

  return (
    <section
      id="custom-enterprise"
      className="border-b py-20"
      style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: Messaging & Examples */}
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Custom Enterprise Development
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight" style={{ color: "var(--ink-strong)" }}>
              Need Something Beyond Our Current Features?
            </h2>
            <p className="mt-4 text-sm leading-relaxed sm:text-base" style={{ color: "var(--ink-soft)" }}>
              Every business has unique document-processing requirements. If our
              existing capabilities or planned Enterprise features do not fully
              address your workflow, we can work with your team to understand
              the problem and evaluate a custom solution.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {CUSTOM_EXAMPLES.map((example) => (
                <div
                  key={example}
                  className="flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--line)",
                    color: "var(--ink-strong)",
                  }}
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#10B981]" />
                  <span>{example}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
              New capabilities are evaluated based on technical feasibility,
              complexity, and business requirements. Implementation timelines and
              commercial terms are discussed and agreed upon separately.
            </div>
          </div>

          {/* Right: Configurable Mailto Enquiry Form (no invented backend) */}
          <div
            className="rounded-2xl border p-6 shadow-sm sm:p-8 lg:col-span-7"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
          >
            <h3 className="text-xl font-bold" style={{ color: "var(--ink-strong)" }}>
              Request a Custom Enterprise Solution
            </h3>
            <p className="mt-1 text-xs" style={{ color: "var(--ink-soft)" }}>
              Prepares an enquiry email to{" "}
              <span className="font-mono" style={{ color: "var(--ink-strong)" }}>
                {SITE_CONFIG.contactEmail}
              </span>
              . Submitting this form does not create a development commitment
              or delivery date.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ce-company"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Company name *
                  </label>
                  <input
                    id="ce-company"
                    type="text"
                    required
                    value={form.company}
                    onChange={(e) =>
                      setForm({ ...form, company: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B132B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ce-contact"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Contact person *
                  </label>
                  <input
                    id="ce-contact"
                    type="text"
                    required
                    value={form.contactPerson}
                    onChange={(e) =>
                      setForm({ ...form, contactPerson: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B132B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ce-email"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Business email *
                  </label>
                  <input
                    id="ce-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B132B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ce-industry"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Industry
                  </label>
                  <input
                    id="ce-industry"
                    type="text"
                    value={form.industry}
                    onChange={(e) =>
                      setForm({ ...form, industry: e.target.value })
                    }
                    placeholder="e.g. Logistics, Finance, Manufacturing"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B132B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ce-docs"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Documents processed
                  </label>
                  <input
                    id="ce-docs"
                    type="text"
                    value={form.documentsProcessed}
                    onChange={(e) =>
                      setForm({ ...form, documentsProcessed: e.target.value })
                    }
                    placeholder="Invoices, POs, GRNs..."
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B132B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ce-volume"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Approx. monthly volume
                  </label>
                  <input
                    id="ce-volume"
                    type="text"
                    value={form.monthlyVolume}
                    onChange={(e) =>
                      setForm({ ...form, monthlyVolume: e.target.value })
                    }
                    placeholder="e.g. 5,000 docs/mo"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B132B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ce-problem"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Current business problem *
                </label>
                <textarea
                  id="ce-problem"
                  rows={2}
                  required
                  value={form.problem}
                  onChange={(e) =>
                    setForm({ ...form, problem: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B132B] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ce-integrations"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Required features or integrations
                  </label>
                  <textarea
                    id="ce-integrations"
                    rows={2}
                    value={form.integrations}
                    onChange={(e) =>
                      setForm({ ...form, integrations: e.target.value })
                    }
                    placeholder="e.g. Tally, Zoho Books, SSO, Email ingestion"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B132B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ce-additional"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Additional requirements
                  </label>
                  <textarea
                    id="ce-additional"
                    rows={2}
                    value={form.additional}
                    onChange={(e) =>
                      setForm({ ...form, additional: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B132B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting
                    ? "Sending Enquiry..."
                    : "Request a Custom Enterprise Solution"}
                </button>
                {submitStatus === "sent" && (
                  <span className="text-xs font-semibold text-[#059669]">
                    Enquiry sent! We&apos;ll get back to you shortly.
                  </span>
                )}
                {submitStatus === "fallback" && (
                  <span className="text-xs font-medium text-[#059669]">
                    Opened email draft to {SITE_CONFIG.contactEmail}.
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
