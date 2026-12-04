"use client";

import { useRouter } from "next/navigation";
import { buildSearchHref } from "@/lib/catalog/search";
import type { CatalogQuery, CatalogSort } from "@/lib/catalog/types";

export type SearchToolbarProps = {
  term: string;
  query: CatalogQuery;
  total: number;
};

const SORT_OPTIONS: { value: CatalogSort; label: string }[] = [
  { value: "relevance", label: "Sample relevance" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "popularity", label: "Popularity" },
  { value: "newest", label: "Sample added date" },
  { value: "rating", label: "Rating" }
];

export default function SearchToolbar({ term, query, total }: SearchToolbarProps) {
  const router = useRouter();

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-ink-950/5 bg-white px-5 py-4 shadow-sm">
      <p className="text-sm text-ink-500">
        <span className="font-semibold text-ink-950">{total}</span> sample result
        {total === 1 ? "" : "s"}
        {term ? ` for “${term}”` : ""}
      </p>
      <label className="flex items-center gap-3 text-sm font-medium text-ink-700" htmlFor="search-sort">
        Sort
        <select
          id="search-sort"
          value={query.sort}
          onChange={(event) =>
            router.push(
              buildSearchHref(term, {
                ...query,
                sort: event.target.value as CatalogSort,
                page: 1
              })
            )
          }
          className="min-h-11 rounded-xl border border-ink-950/10 bg-white px-3 text-sm outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
