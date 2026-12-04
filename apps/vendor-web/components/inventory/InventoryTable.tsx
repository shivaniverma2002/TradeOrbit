"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/portal/DataTable";
import type { DataTableColumn } from "@/components/portal/DataTable";
import { InventoryFilters } from "@/components/inventory/InventoryFilters";
import type {
  InventorySortDirection,
  InventorySortKey,
} from "@/components/inventory/InventoryFilters";
import { InventoryStatusSummary } from "@/components/inventory/InventoryStatusSummary";
import { StockStatusPill } from "@/components/inventory/StockStatusPill";
import {
  formatSampleThreshold,
  formatSampleUnits,
} from "@/lib/inventory-format";
import { useInventoryStore } from "@/lib/inventory-store";
import type { InventoryItem, SampleStockStatus } from "@/lib/inventory-types";

function compareItems(
  a: InventoryItem,
  b: InventoryItem,
  sort: InventorySortKey,
): number {
  const textOptions = { numeric: true, sensitivity: "base" as const };

  if (sort === "onHand") {
    return a.sampleOnHand - b.sampleOnHand;
  }

  if (sort === "threshold") {
    return a.sampleLowStockThreshold - b.sampleLowStockThreshold;
  }

  if (sort === "updated") {
    return a.sampleUpdatedLabel.localeCompare(
      b.sampleUpdatedLabel,
      undefined,
      textOptions,
    );
  }

  if (sort === "variant") {
    return a.variantLabel.localeCompare(b.variantLabel, undefined, textOptions);
  }

  if (sort === "sku") {
    return a.variantSku.localeCompare(b.variantSku, undefined, textOptions);
  }

  return a.productTitle.localeCompare(b.productTitle, undefined, textOptions);
}

export function InventoryTable() {
  const { snapshot } = useInventoryStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<SampleStockStatus | "All">("All");
  const [sort, setSort] = useState<InventorySortKey>("product");
  const [direction, setDirection] = useState<InventorySortDirection>("asc");

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = snapshot.items.filter((item) => {
      const matchesStatus = status === "All" || item.sampleStatus === status;
      const haystack =
        `${item.productTitle} ${item.productSku} ${item.variantLabel} ${item.variantSku}`.toLowerCase();
      return matchesStatus && haystack.includes(needle);
    });

    return filtered.sort((a, b) => {
      const comparison = compareItems(a, b, sort);
      return direction === "asc" ? comparison : -comparison;
    });
  }, [direction, query, snapshot.items, sort, status]);

  const columns: DataTableColumn<InventoryItem>[] = [
    {
      key: "item",
      header: "Sample item",
      cell: (item) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink-950">{item.productTitle}</p>
          <p className="mt-1 text-xs text-ink-500">
            {item.variantLabel} variant
          </p>
        </div>
      ),
    },
    {
      key: "sku",
      header: "Sample SKU",
      cell: (item) => (
        <span className="font-mono text-xs text-ink-700">
          {item.variantSku}
        </span>
      ),
    },
    {
      key: "location",
      header: "Sample location",
      cell: (item) => (
        <span className="text-xs text-ink-700">{item.locationLabel}</span>
      ),
    },
    {
      key: "onHand",
      header: "On hand",
      cell: (item) => (
        <span className="font-semibold text-ink-950">
          {formatSampleUnits(item.sampleOnHand)}
        </span>
      ),
    },
    {
      key: "threshold",
      header: "Threshold",
      cell: (item) => (
        <span className="text-xs text-ink-700">
          {formatSampleThreshold(item.sampleLowStockThreshold)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Sample status",
      cell: (item) => <StockStatusPill status={item.sampleStatus} />,
    },
    {
      key: "updated",
      header: "Updated label",
      cell: (item) => (
        <span className="text-xs text-ink-500">{item.sampleUpdatedLabel}</span>
      ),
    },
    {
      key: "action",
      header: "Detail",
      cell: (item) => (
        <Link
          href={`/inventory/variants/${item.variantId}`}
          className="font-semibold text-brand-800 underline-offset-4 hover:underline"
        >
          View sample stock
        </Link>
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-6">
      <InventoryStatusSummary
        activeStatus={status}
        onSelectStatus={setStatus}
      />
      <InventoryFilters
        query={query}
        status={status}
        sort={sort}
        direction={direction}
        onQueryChange={setQuery}
        onSortChange={setSort}
        onDirectionChange={setDirection}
        onClear={() => {
          setQuery("");
          setStatus("All");
          setSort("product");
          setDirection("asc");
        }}
      />
      <DataTable
        caption="Sample inventory stock list"
        columns={columns}
        rows={rows}
        rowKey={(item) => item.id}
        emptyMessage="No sample variants match these local filters."
      />
      <p className="text-xs leading-5 text-ink-500">
        Filtering and sorting run locally. No live inventory service,
        availability commitment or oversell rule is connected.
      </p>
    </div>
  );
}
