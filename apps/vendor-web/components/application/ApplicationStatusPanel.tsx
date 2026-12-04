"use client";

import Link from "next/link";
import { useState } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { StatusBadge } from "@/components/common/StatusBadge";
import { applicationStatusStates } from "@/lib/vendor-sample-data";
import type { ApplicationStatusKey } from "@/lib/vendor-types";

export function ApplicationStatusPanel() {
  const [active, setActive] = useState<ApplicationStatusKey>("PENDING");
  const state = applicationStatusStates.find((item) => item.key === active) ?? applicationStatusStates[0]!;

  return (
    <div className="space-y-6">
      <FormNotice tone="info" title="Status state preview">
        Application status is not connected to the backend in this build. These are the pending, under review, approval,
        rejection, suspension, reactivation and termination states documented for vendor review, with sample recorded reasons.
      </FormNotice>

      <div role="group" aria-label="Preview application state" className="flex flex-wrap gap-2">
        {applicationStatusStates.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setActive(item.key)}
            aria-pressed={active === item.key}
            className={`rounded-2xl border px-4 py-2 text-sm font-semibold transition ${
              active === item.key
                ? "border-brand-300 bg-brand-50 text-brand-900"
                : "border-surface-200 bg-white text-ink-500 hover:border-brand-200 hover:text-brand-700"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="rounded-[2rem] border border-ink-950/5 bg-white p-7 shadow-panel sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">Application {state.label.toLowerCase()}</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink-950">{state.title}</h2>
          </div>
          <StatusBadge status={state.key} />
        </div>
        <p className="mt-4 text-sm leading-6 text-ink-500">{state.summary}</p>
        <dl className="mt-6 rounded-2xl border border-ink-950/10 bg-surface-50 px-4 py-4">
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-ink-500">{state.reasonLabel}</dt>
          <dd className="mt-2 text-sm leading-6 text-ink-700">{state.reason}</dd>
        </dl>
        <ul className="mt-7 grid gap-3">
          {state.points.map((point) => (
            <li key={point} className="flex gap-3 rounded-2xl bg-surface-50 px-4 py-3 text-sm leading-6 text-ink-700">
              <span aria-hidden="true" className="mt-1 text-brand-600">•</span>
              {point}
            </li>
          ))}
        </ul>
        <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
          {state.notice}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/onboarding/business" className="rounded-2xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-900">
            Review business details
          </Link>
          <Link href="/onboarding/kyc" className="rounded-2xl border border-ink-950/10 bg-white px-5 py-3 text-sm font-semibold text-ink-900 transition hover:border-brand-300">
            Review KYC details
          </Link>
        </div>
      </div>
    </div>
  );
}
