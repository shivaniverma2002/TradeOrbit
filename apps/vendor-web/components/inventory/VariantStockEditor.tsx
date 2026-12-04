"use client";

import Link from "next/link";
import { InventoryMovementTable } from "@/components/inventory/InventoryMovementTable";
import { LocationPreview } from "@/components/inventory/LocationPreview";
import { StockAdjustmentForm } from "@/components/inventory/StockAdjustmentForm";
import { StockStatusPill } from "@/components/inventory/StockStatusPill";
import {
  formatSampleThreshold,
  formatSampleUnits,
} from "@/lib/inventory-format";
import { useInventoryStore } from "@/lib/inventory-store";

export function VariantStockEditor({
  variantId,
}: Readonly<{ variantId: string }>) {
  const { snapshot } = useInventoryStore();
  const item = snapshot.items.find(
    (candidate) => candidate.variantId === variantId,
  );

  if (!item) {
    return (
      <section
        role="status"
        aria-labelledby="unknown-sample-variant-title"
        className="rounded-[1.5rem] border border-amber-200 bg-amber-50 p-6"
      >
        <h2
          id="unknown-sample-variant-title"
          className="text-lg font-semibold text-amber-900"
        >
          Unknown sample variant
        </h2>
        <p className="mt-2 text-sm leading-6 text-amber-900">
          This preview has no sample inventory row for variant id{" "}
          <span className="font-mono">{variantId}</span>.
        </p>
        <Link
          href="/inventory/stock"
          className="mt-4 inline-flex text-sm font-semibold text-brand-800 underline-offset-4 hover:underline"
        >
          Back to sample stock list
        </Link>
      </section>
    );
  }

  const details = [
    { label: "Sample on hand", value: formatSampleUnits(item.sampleOnHand) },
    {
      label: "Sample reserved label",
      value: `${formatSampleUnits(item.sampleReserved)}; no reservation system connected`,
    },
    {
      label: "Sample available label",
      value: formatSampleUnits(item.sampleAvailable),
    },
    {
      label: "Sample threshold",
      value: formatSampleThreshold(item.sampleLowStockThreshold),
    },
  ];

  return (
    <div className="min-w-0 space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="min-w-0 space-y-6">
          <section
            aria-labelledby={`variant-stock-title-${item.variantId}`}
            className="min-w-0 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm"
          >
            <h2
              id={`variant-stock-title-${item.variantId}`}
              className="text-lg font-semibold text-ink-950"
            >
              {item.productTitle} · {item.variantLabel}
            </h2>
            <p className="mt-1 font-mono text-xs text-ink-500">
              {item.variantSku}
            </p>
            <div className="mt-4">
              <StockStatusPill status={item.sampleStatus} />
            </div>
            <dl className="mt-5 space-y-4">
              {details.map((detail) => (
                <div
                  key={detail.label}
                  className="border-t border-surface-200 pt-4 first:border-t-0 first:pt-0"
                >
                  <dt className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">
                    {detail.label}
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-ink-800">
                    {detail.value}
                  </dd>
                </div>
              ))}
              <div className="border-t border-surface-200 pt-4">
                <dt className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">
                  Updated label
                </dt>
                <dd className="mt-1 text-sm text-ink-700">
                  {item.sampleUpdatedLabel}
                </dd>
              </div>
            </dl>
          </section>
          <LocationPreview />
        </div>
        <StockAdjustmentForm item={item} />
      </div>
      <InventoryMovementTable itemId={item.id} />
    </div>
  );
}
