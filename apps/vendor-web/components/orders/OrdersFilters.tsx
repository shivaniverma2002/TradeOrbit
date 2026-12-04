"use client";

import { SelectField } from "@/components/common/SelectField";
import { TextField } from "@/components/common/TextField";
import {
  sampleDirectionOptions,
  sampleSortOptions,
} from "@/lib/orders-preview";
import type { SampleSortDirection, SampleSortKey } from "@/lib/orders-preview";
import type { SampleOrderStatus } from "@/lib/orders-types";

export function OrdersFilters({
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
  status: SampleOrderStatus | "All";
  sort: SampleSortKey;
  direction: SampleSortDirection;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: SampleSortKey) => void;
  onDirectionChange: (direction: SampleSortDirection) => void;
  onClear: () => void;
}>) {
  const hasFilters =
    query.trim() !== "" ||
    status !== "All" ||
    sort !== "date" ||
    direction !== "desc";

  return (
    <section
      aria-label="Sample order filters"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end"
    >
      <TextField
        id="orders-search"
        label="Search sample orders"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Order ID, reference or product label"
        hint="Local search only; no order service is queried."
      />
      <SelectField
        id="orders-sort"
        label="Sort by"
        value={sort}
        onChange={(event) => onSortChange(event.target.value as SampleSortKey)}
        options={sampleSortOptions}
      />
      <SelectField
        id="orders-direction"
        label="Direction"
        value={direction}
        onChange={(event) =>
          onDirectionChange(event.target.value as SampleSortDirection)
        }
        options={sampleDirectionOptions}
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
