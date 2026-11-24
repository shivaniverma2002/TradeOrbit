import type { CatalogQuery, CatalogSort } from "@/lib/catalog/types";

export type CatalogToolbarProps = {
  query: CatalogQuery;
  total?: number;
  loading: boolean;
  activeFilterCount: number;
  onOpenFilters: () => void;
  onChangeSort: (sort: CatalogSort) => void;
};

const sortOptions: { value: CatalogSort; label: string }[] = [
  { value: "relevance", label: "Sample relevance" },
  { value: "price-asc", label: "Sample price: low to high" },
  { value: "price-desc", label: "Sample price: high to low" },
  { value: "popularity", label: "Sample popularity" },
  { value: "newest", label: "Sample newest first" },
  { value: "rating", label: "Sample rating" }
];

export default function CatalogToolbar({
  query,
  total,
  loading,
  activeFilterCount,
  onOpenFilters,
  onChangeSort
}: CatalogToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onOpenFilters}
          className="flex min-h-11 items-center gap-2 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100 lg:hidden"
        >
          Filters
          {activeFilterCount > 0 ? (
            <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white">
              {activeFilterCount}
            </span>
          ) : null}
        </button>
        <p aria-live="polite" className="text-sm text-ink-500">
          {loading
            ? "Loading sample results…"
            : total === undefined
              ? "Sample results"
              : `${total} sample product${total === 1 ? "" : "s"}`}
        </p>
      </div>

      <label className="flex items-center gap-3 text-sm font-medium text-ink-700" htmlFor="catalog-sort">
        Sort by
        <select
          id="catalog-sort"
          value={query.sort}
          onChange={(event) => onChangeSort(event.target.value as CatalogSort)}
          className="min-h-11 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm font-semibold text-ink-950 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
