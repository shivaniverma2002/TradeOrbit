import { StatusPill } from "@/components/portal/StatusPill";

export function BankReferenceStatusCard({
  verificationLabel,
  updatedLabel,
  acknowledged
}: Readonly<{ verificationLabel: string; updatedLabel: string; acknowledged: boolean }>) {
  return (
    <section aria-labelledby="bank-status-title" className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Reference status</p>
      <h2 id="bank-status-title" className="mt-2 text-lg font-semibold text-ink-950">
        Sample-only verification state
      </h2>
      <div className="mt-4">
        <StatusPill status={verificationLabel} tone="amber" />
      </div>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex flex-wrap gap-2">
          <dt className="font-semibold text-ink-900">Last update:</dt>
          <dd className="text-ink-700">{updatedLabel}</dd>
        </div>
        <div className="flex flex-wrap gap-2">
          <dt className="font-semibold text-ink-900">Preview acknowledgement:</dt>
          <dd className="text-ink-700">{acknowledged ? "Sample acknowledged" : "Not acknowledged"}</dd>
        </div>
      </dl>
    </section>
  );
}
