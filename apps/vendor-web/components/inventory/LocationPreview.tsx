"use client";

import { useInventoryStore } from "@/lib/inventory-store";

export function LocationPreview() {
  const { snapshot } = useInventoryStore();

  return (
    <section
      aria-labelledby="inventory-location-title"
      className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm"
    >
      <h2
        id="inventory-location-title"
        className="text-sm font-bold uppercase tracking-[0.16em] text-ink-500"
      >
        Sample location
      </h2>
      <p className="mt-3 text-lg font-semibold text-ink-950">
        {snapshot.locationLabel}
      </p>
      <p className="mt-2 text-sm leading-6 text-ink-500">
        Read-only preview. No transfers, multi-warehouse availability or
        location-based rules are connected.
      </p>
    </section>
  );
}
