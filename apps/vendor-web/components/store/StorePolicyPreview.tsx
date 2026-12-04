import type { StorePolicy } from "@/lib/vendor-types";

export function StorePolicyPreview({ policies }: Readonly<{ policies: StorePolicy[] }>) {
  return (
    <section aria-labelledby="store-policy-preview-title" className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Placeholder preview</p>
      <h2 id="store-policy-preview-title" className="mt-2 text-lg font-semibold text-ink-950">
        Storefront policy copy
      </h2>
      <div className="mt-4 space-y-3">
        {policies.map((policy) => (
          <article key={policy.id} className="rounded-2xl border border-surface-200 bg-surface-50 p-4">
            <h3 className="text-sm font-semibold text-ink-900">{policy.title || "Sample policy title"}</h3>
            <p className="mt-1 text-xs leading-5 text-ink-500">{policy.summary || "Sample policy summary appears here."}</p>
            <p className="mt-2 text-xs font-semibold text-brand-800">{policy.versionLabel || "Sample version"}</p>
            <p className="mt-1 text-xs text-ink-500">{policy.updatedLabel || "Sample update label"}</p>
            <p className="mt-2 text-sm leading-6 text-ink-500">{policy.body || "Sample policy text appears here."}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
