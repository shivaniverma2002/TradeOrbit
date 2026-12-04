import type { StoreProfile } from "@/lib/vendor-types";

export function StoreProfilePreview({ profile }: Readonly<{ profile: StoreProfile }>) {
  return (
    <section aria-labelledby="store-profile-preview-title" className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Customer-facing preview</p>
      <h2 id="store-profile-preview-title" className="mt-2 text-lg font-semibold text-ink-950">
        {profile.displayName || "Sample store name"}
      </h2>
      <div className="mt-4 grid gap-3 rounded-2xl border border-surface-200 bg-surface-50 p-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-ink-500">Sample logo</p>
          <p className="mt-1 text-sm text-ink-700">{profile.logoLabel}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-ink-500">Sample banner</p>
          <p className="mt-1 text-sm text-ink-700">{profile.bannerLabel}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-ink-700">{profile.description || "Sample description appears here."}</p>
      <dl className="mt-5 space-y-2 text-sm">
        <div className="flex flex-wrap gap-2">
          <dt className="font-semibold text-ink-900">Sample URL label:</dt>
          <dd className="text-ink-700">{profile.slug || "not set"}</dd>
        </div>
        <div className="flex flex-wrap gap-2">
          <dt className="font-semibold text-ink-900">Sample support email:</dt>
          <dd className="text-ink-700">{profile.supportEmail || "not set"}</dd>
        </div>
        <div className="flex flex-wrap gap-2">
          <dt className="font-semibold text-ink-900">Sample support phone:</dt>
          <dd className="text-ink-700">{profile.supportPhone || "not set"}</dd>
        </div>
      </dl>
    </section>
  );
}
