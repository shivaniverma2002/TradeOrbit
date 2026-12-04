"use client";

import { formatSampleUnits } from "@/lib/inventory-format";
import { useInventoryStore } from "@/lib/inventory-store";

export function StockSummaryCards() {
  const { snapshot } = useInventoryStore();
  const totalOnHand = snapshot.items.reduce(
    (total, item) => total + item.sampleOnHand,
    0,
  );
  const lowStock = snapshot.items.filter(
    (item) => item.sampleStatus === "Low stock",
  ).length;
  const outOfStock = snapshot.items.filter(
    (item) => item.sampleStatus === "Out of stock",
  ).length;

  const cards = [
    {
      label: "Sample variants",
      value: String(snapshot.items.length),
      note: "Illustrative SKU-level rows",
    },
    {
      label: "Sample units on hand",
      value: String(totalOnHand),
      note: formatSampleUnits(totalOnHand),
    },
    {
      label: "Sample low-stock variants",
      value: String(lowStock),
      note: "Derived from sample threshold labels",
    },
    {
      label: "Sample out-of-stock variants",
      value: String(outOfStock),
      note: "Derived from sample quantity labels",
    },
  ];

  return (
    <section
      aria-labelledby="inventory-summary-title"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <h2 id="inventory-summary-title" className="sr-only">
        Sample stock summary
      </h2>
      {cards.map((card) => (
        <article
          key={card.label}
          className="min-w-0 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-500">
            {card.label}
          </p>
          <p className="mt-3 text-3xl font-semibold text-ink-950">
            {card.value}
          </p>
          <p className="mt-2 text-xs leading-5 text-ink-500">{card.note}</p>
        </article>
      ))}
    </section>
  );
}
