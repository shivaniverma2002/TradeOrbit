"use client";

import { FormNotice } from "@/components/common/FormNotice";
import { useVendorStore } from "@/lib/vendor-store";
import { BankReferenceStatusCard } from "./BankReferenceStatusCard";

export function BankReferencePreviewPanel() {
  const { snapshot, acknowledgeBankReference } = useVendorStore();
  const reference = snapshot.bankReferencePreview;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <section aria-labelledby="bank-preview-title" className="space-y-5 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Protected preview</p>
          <h2 id="bank-preview-title" className="mt-2 text-lg font-semibold text-ink-950">
            Bank reference is masked
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            This screen demonstrates how a future bank reference could be displayed. No real bank details, document
            upload or verification request is available in this preview.
          </p>
        </div>

        <FormNotice tone="info" title="No sensitive values accepted">
          Do not enter real account, routing, card or document details into a demo interface. The values below are
          fabricated labels only.
        </FormNotice>

        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-surface-200 bg-surface-50 p-4">
            <dt className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">Masked label</dt>
            <dd className="mt-2 text-sm font-semibold text-ink-900">{reference.maskedLabel}</dd>
          </div>
          <div className="rounded-2xl border border-surface-200 bg-surface-50 p-4">
            <dt className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">Provider token label</dt>
            <dd className="mt-2 break-all text-sm font-semibold text-ink-900">{reference.providerTokenLabel}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={acknowledgeBankReference}
          disabled={reference.acknowledged}
          className="w-full rounded-2xl border border-brand-200 bg-brand-50 px-5 py-3 text-sm font-semibold text-brand-900 transition hover:border-brand-300 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {reference.acknowledged ? "Sample acknowledgement recorded" : "Acknowledge masked preview"}
        </button>
      </section>

      <BankReferenceStatusCard
        verificationLabel={reference.verificationLabel}
        updatedLabel={reference.updatedLabel}
        acknowledged={reference.acknowledged}
      />
    </div>
  );
}
