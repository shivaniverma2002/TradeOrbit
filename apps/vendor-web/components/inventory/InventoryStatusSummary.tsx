"use client";

import type { SampleStockStatus } from "@/lib/inventory-types";
import { useInventoryStore } from "@/lib/inventory-store";

const statusCards: Array<{
  label: string;
  filter: SampleStockStatus | "All";
  note: string;
}> = [
  {
    label: "All sample variants",
    filter: "All",
    note: "Show every sample row",
  },
  {
    label: "Sample in stock",
    filter: "In stock",
    note: "Above sample threshold",
  },
  {
    label: "Sample low stock",
    filter: "Low stock",
    note: "At or below sample threshold",
  },
  {
    label: "Sample out of stock",
    filter: "Out of stock",
    note: "Zero sample units",
  },
];

export function InventoryStatusSummary({
  activeStatus,
  onSelectStatus,
}: Readonly<{
  activeStatus: SampleStockStatus | "All";
  onSelectStatus: (status: SampleStockStatus | "All") => void;
}>) {
  const { snapshot } = useInventoryStore();

  return (
    <section
      aria-label="Sample inventory summary"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {statusCards.map((card) => {
        const count =
          card.filter === "All"
            ? snapshot.items.length
            : snapshot.items.filter((item) => item.sampleStatus === card.filter)
                .length;
        const active = activeStatus === card.filter;

        return (
          <button
            key={card.label}
            type="button"
            onClick={() => onSelectStatus(card.filter)}
            aria-pressed={active}
            className={`min-w-0 rounded-[1.5rem] border p-5 text-left shadow-sm transition ${
              active
                ? "border-brand-300 bg-brand-50"
                : "border-ink-950/5 bg-white hover:border-brand-200 hover:bg-brand-50/40"
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-500">
              {card.label}
            </p>
            <p className="mt-3 text-3xl font-semibold text-ink-950">{count}</p>
            <p className="mt-2 text-xs leading-5 text-ink-500">
              {active ? "Active sample filter" : card.note}
            </p>
          </button>
        );
      })}
    </section>
  );
}
