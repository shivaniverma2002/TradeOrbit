"use client";

import { SelectField } from "@/components/common/SelectField";
import { TextField } from "@/components/common/TextField";
import type { SampleStockStatus } from "@/lib/inventory-types";

export type InventorySortKey =
  "product" | "variant" | "sku" | "onHand" | "threshold" | "updated";
export type InventorySortDirection = "asc" | "desc";

const sortOptions = [
  { value: "product", label: "Product" },
  { value: "variant", label: "Variant" },
  { value: "sku", label: "Sample SKU" },
  { value: "onHand", label: "Sample on hand" },
  { value: "threshold", label: "Sample threshold" },
  { value: "updated", label: "Sample updated label" },
] as const;

const directionOptions = [
  { value: "asc", label: "Ascending" },
  { value: "desc", label: "Descending" },
] as const;

export function InventoryFilters({
  query,
  status,
  sort,
  direction,
  onQueryChange,
  onSortChange,
  onDirectionChange,
  onClear,
}: Readonly<{
  query: string;
  status: SampleStockStatus | "All";
  sort: InventorySortKey;
  direction: InventorySortDirection;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: InventorySortKey) => void;
  onDirectionChange: (direction: InventorySortDirection) => void;
  onClear: () => void;
}>) {
  const hasFilters =
    query.trim() !== "" ||
    status !== "All" ||
    sort !== "product" ||
    direction !== "asc";

  return (
    <section
      aria-label="Sample inventory filters"
      className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end"
    >
      <TextField
        id="inventory-search"
        label="Search sample inventory"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Product, variant or SKU"
        hint="Local search only; no inventory service is queried."
      />
      <SelectField
        id="inventory-sort"
        label="Sort by"
        value={sort}
        onChange={(event) =>
          onSortChange(event.target.value as InventorySortKey)
        }
        options={sortOptions}
      />
      <SelectField
        id="inventory-direction"
        label="Direction"
        value={direction}
        onChange={(event) =>
          onDirectionChange(event.target.value as InventorySortDirection)
        }
        options={directionOptions}
      />
      <button
        type="button"
        onClick={onClear}
        disabled={!hasFilters}
        className="h-12 rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Clear sample filters
      </button>
    </section>
  );
}
