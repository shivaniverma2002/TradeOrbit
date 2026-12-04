"use client";

import { SelectField } from "@/components/common/SelectField";
import { TextField } from "@/components/common/TextField";
import type { ProductStatus } from "@/lib/vendor-types";

const statusOptions = [
  "Draft",
  "Submitted",
  "Under review",
  "Approved",
  "Rejected",
  "Published",
  "Inactive",
  "Out of stock"
] as const satisfies readonly ProductStatus[];

interface ProductFiltersProps {
  query: string;
  status: ProductStatus | "All";
  onQueryChange: (value: string) => void;
  onStatusChange: (value: ProductStatus | "All") => void;
  onClear: () => void;
}

export function ProductFilters({
  query,
  status,
  onQueryChange,
  onStatusChange,
  onClear
}: ProductFiltersProps) {
  return (
    <section aria-label="Filter sample products" className="grid gap-4 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_auto] md:items-end">
      <TextField
        id="product-search"
        label="Search sample listings"
        type="search"
        value={query}
        placeholder="Title or sample SKU"
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <SelectField
        id="product-status-filter"
        label="Status"
        value={status}
        options={[
          { value: "All", label: "All sample statuses" },
          ...statusOptions.map((option) => ({ value: option, label: option }))
        ]}
        onChange={(event) => onStatusChange(event.target.value as ProductStatus | "All")}
      />
      <button
        type="button"
        onClick={onClear}
        className="h-12 rounded-2xl border border-surface-200 px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-800"
      >
        Clear filters
      </button>
    </section>
  );
}
