"use client";

import { useVendorStore } from "@/lib/vendor-store";
import type { ProductStatus } from "@/lib/vendor-types";

const statusCards: Array<{ label: string; filter: ProductStatus | "All" }> = [
  { label: "All sample listings", filter: "All" },
  { label: "Published sample", filter: "Published" },
  { label: "Review sample", filter: "Under review" },
  { label: "Draft sample", filter: "Draft" }
];

export function ProductStatusSummary({
  activeStatus,
  onSelectStatus
}: Readonly<{
  activeStatus: ProductStatus | "All";
  onSelectStatus: (status: ProductStatus | "All") => void;
}>) {
  const { snapshot } = useVendorStore();

  return (
    <section aria-label="Sample catalogue summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statusCards.map((card) => {
        const count =
          card.filter === "All"
            ? snapshot.products.length
            : snapshot.products.filter((product) => product.status === card.filter).length;
        const active = activeStatus === card.filter;

        return (
          <button
            key={card.label}
            type="button"
            onClick={() => onSelectStatus(card.filter)}
            aria-pressed={active}
            className={`rounded-[1.5rem] border p-5 text-left shadow-sm transition ${
              active
                ? "border-brand-300 bg-brand-50"
                : "border-ink-950/5 bg-white hover:border-brand-200 hover:bg-brand-50/40"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-500">{card.label}</p>
            <p className="mt-3 text-3xl font-semibold text-ink-950">{count}</p>
            <p className="mt-2 text-xs leading-5 text-ink-500">
              {active ? "Active sample filter" : "Select to filter the sample table"}
            </p>
          </button>
        );
      })}
    </section>
  );
}
