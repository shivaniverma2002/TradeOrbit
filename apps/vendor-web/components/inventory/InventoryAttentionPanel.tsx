"use client";

import Link from "next/link";
import { formatSampleUnits } from "@/lib/inventory-format";
import { useInventoryStore } from "@/lib/inventory-store";
import { StockStatusPill } from "@/components/inventory/StockStatusPill";

export function InventoryAttentionPanel() {
  const { snapshot } = useInventoryStore();
  const items = snapshot.items.filter(
    (item) => item.sampleStatus !== "In stock",
  );

  return (
    <section
      aria-labelledby="inventory-attention-title"
      className="min-w-0 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm"
    >
      <h2
        id="inventory-attention-title"
        className="text-lg font-semibold text-ink-950"
      >
        Sample stock attention
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink-500">
        These labels come from sample thresholds only. No approved stock
        threshold is implied.
      </p>
      {items.length === 0 ? (
        <p
          role="status"
          className="mt-5 rounded-2xl bg-surface-50 p-4 text-sm text-ink-500"
        >
          No sample low-stock or out-of-stock variants are present.
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-2xl border border-surface-200 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <Link
                  href={`/inventory/variants/${item.variantId}`}
                  className="block truncate text-sm font-semibold text-brand-800 underline-offset-4 hover:underline"
                >
                  {item.productTitle} · {item.variantLabel}
                </Link>
                <p className="mt-1 text-xs text-ink-500">{item.variantSku}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-ink-700">
                  {formatSampleUnits(item.sampleOnHand)}
                </span>
                <StockStatusPill status={item.sampleStatus} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
