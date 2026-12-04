"use client";

import Link from "next/link";
import { StatusPill } from "@/components/portal/StatusPill";
import { useVendorStore } from "@/lib/vendor-store";

const cards = [
  {
    href: "/store/profile",
    label: "Store profile",
    description: "Review sample customer-facing store details.",
    action: "Open profile"
  },
  {
    href: "/store/policies",
    label: "Store policies",
    description: "Review placeholder policy language and support copy.",
    action: "Open policies"
  },
  {
    href: "/store/hours",
    label: "Business hours",
    description: "Review the sample weekly operating-hours grid.",
    action: "Open hours"
  },
  {
    href: "/store/bank-reference",
    label: "Bank reference",
    description: "View a masked reference preview with no real bank details.",
    action: "Open preview"
  },
  {
    href: "/products",
    label: "Products",
    description: "Review sample listings, drafts and import reports.",
    action: "Open catalogue"
  }
] as const;

export function StoreOverviewCards() {
  const { snapshot } = useVendorStore();

  return (
    <div className="space-y-6">
      <section aria-label="Storefront sample summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-500">Store name</p>
          <p className="mt-3 text-lg font-semibold text-ink-950">{snapshot.storeProfile.displayName}</p>
          <p className="mt-2 text-xs leading-5 text-ink-500">Sample display name only</p>
        </article>
        <article className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-500">Policy sections</p>
          <p className="mt-3 text-3xl font-semibold text-ink-950">{snapshot.storePolicies.length}</p>
          <p className="mt-2 text-xs leading-5 text-ink-500">Placeholder text sections</p>
        </article>
        <article className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-500">Listings</p>
          <p className="mt-3 text-3xl font-semibold text-ink-950">{snapshot.products.length}</p>
          <p className="mt-2 text-xs leading-5 text-ink-500">Sample catalogue entries</p>
        </article>
        <article className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-500">Bank reference</p>
          <div className="mt-3">
            <StatusPill status="Masked preview" tone="amber" />
          </div>
          <p className="mt-2 text-xs leading-5 text-ink-500">No real bank details shown</p>
        </article>
      </section>

      <section aria-labelledby="store-overview-links">
        <h2 id="store-overview-links" className="text-lg font-semibold text-ink-950">
          Storefront setup
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="flex h-full flex-col rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-panel motion-reduce:hover:translate-y-0"
            >
              <p className="text-base font-semibold text-ink-950">{card.label}</p>
              <p className="mt-2 flex-1 text-sm leading-6 text-ink-500">{card.description}</p>
              <span className="mt-5 text-sm font-semibold text-brand-700">{card.action} →</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
