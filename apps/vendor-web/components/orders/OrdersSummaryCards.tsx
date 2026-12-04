"use client";

import {
  deriveSampleExceptions,
  parseSampleAmount,
} from "@/lib/orders-preview";
import { useOrdersStore } from "@/lib/orders-store";

export function OrdersSummaryCards() {
  const { snapshot } = useOrdersStore();
  const sampleAmount = snapshot.orders.reduce(
    (total, order) => total + parseSampleAmount(order.grandTotalLabel),
    0,
  );
  const awaiting = snapshot.orders.filter(
    (order) => order.sampleStatus === "Awaiting decision",
  ).length;
  const exceptions = deriveSampleExceptions(snapshot).length;

  const cards = [
    {
      label: "Sample orders",
      value: String(snapshot.orders.length),
      note: "Illustrative customer-facing parent orders",
    },
    {
      label: "Sample amount",
      value: `$${sampleAmount.toFixed(2)}`,
      note: "Sum of illustrative order amount labels",
    },
    {
      label: "Sample awaiting decision",
      value: String(awaiting),
      note: "Preview decision labels only",
    },
    {
      label: "Sample exceptions",
      value: String(exceptions),
      note: "Derived from sample order rows",
    },
  ];

  return (
    <section
      aria-labelledby="orders-summary-title"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <h2 id="orders-summary-title" className="sr-only">
        Sample order summary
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
