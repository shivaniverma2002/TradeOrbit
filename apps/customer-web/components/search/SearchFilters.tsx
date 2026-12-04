"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { defaultQuery } from "@/lib/catalog/query";
import { buildSearchHref } from "@/lib/catalog/search";
import type { CatalogFilterKey, CatalogFilterOptions, CatalogQuery } from "@/lib/catalog/types";

export type SearchFiltersProps = {
  term: string;
  query: CatalogQuery;
  options: CatalogFilterOptions;
};

const FILTER_SECTIONS: { key: CatalogFilterKey; label: string }[] = [
  { key: "category", label: "Subcategory" },
  { key: "brand", label: "Brand" },
  { key: "rating", label: "Minimum rating" },
  { key: "availability", label: "Availability" },
  { key: "attributes", label: "Attributes" },
  { key: "vendor", label: "Vendor" },
  { key: "delivery", label: "Delivery option" }
];

export default function SearchFilters({ term, query, options }: SearchFiltersProps) {
  const router = useRouter();
  const [minPrice, setMinPrice] = useState(query.priceMin?.toString() ?? "");
  const [maxPrice, setMaxPrice] = useState(query.priceMax?.toString() ?? "");

  useEffect(() => {
    setMinPrice(query.priceMin?.toString() ?? "");
  }, [query.priceMin]);

  useEffect(() => {
    setMaxPrice(query.priceMax?.toString() ?? "");
  }, [query.priceMax]);

  function toggleFilter(key: CatalogFilterKey, value: string) {
    const selected = query.filters[key];
    const next = selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value];

    router.push(
      buildSearchHref(term, {
        ...query,
        filters: { ...query.filters, [key]: next },
        page: 1
      })
    );
  }

  function applyPrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedMin = minPrice.trim() ? Number(minPrice) : undefined;
    const parsedMax = maxPrice.trim() ? Number(maxPrice) : undefined;

    router.push(
      buildSearchHref(term, {
        ...query,
        priceMin:
          parsedMin !== undefined && Number.isFinite(parsedMin) && parsedMin >= 0
            ? parsedMin
            : undefined,
        priceMax:
          parsedMax !== undefined && Number.isFinite(parsedMax) && parsedMax >= 0
            ? parsedMax
            : undefined,
        page: 1
      })
    );
  }

  return (
    <aside aria-label="Demo catalog filters" className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink-950">Sample filters</h2>
        <button
          type="button"
          onClick={() => router.push(buildSearchHref(term, defaultQuery()))}
          className="min-h-9 rounded-xl border border-ink-950/10 px-3 text-xs font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Clear all
        </button>
      </div>

      <form onSubmit={applyPrice} className="mt-5 border-b border-ink-950/5 pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">Sample price</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="text-xs font-medium text-ink-700" htmlFor="search-price-min">
            Minimum
            <input
              id="search-price-min"
              type="number"
              min={0}
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              className="mt-1 min-h-10 w-full rounded-xl border border-ink-950/10 px-3 text-sm outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
            />
          </label>
          <label className="text-xs font-medium text-ink-700" htmlFor="search-price-max">
            Maximum
            <input
              id="search-price-max"
              type="number"
              min={0}
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              className="mt-1 min-h-10 w-full rounded-xl border border-ink-950/10 px-3 text-sm outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
            />
          </label>
        </div>
        <button
          type="submit"
          className="mt-3 min-h-10 w-full rounded-xl bg-surface-100 px-3 text-xs font-semibold text-ink-800 outline-none transition hover:bg-surface-200 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Apply sample price
        </button>
      </form>

      <div className="mt-2 divide-y divide-ink-950/5">
        {FILTER_SECTIONS.map((section) => (
          <details key={section.key} className="group py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-ink-800 outline-none focus-visible:ring-4 focus-visible:ring-brand-100">
              {section.label}
              <span aria-hidden="true" className="text-ink-500 group-open:rotate-180">
                ⌄
              </span>
            </summary>
            <div className="mt-3 grid max-h-52 gap-1 overflow-y-auto pr-1">
              {options[section.key].map((option) => {
                const checked = query.filters[section.key].includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => toggleFilter(section.key, option.value)}
                    aria-pressed={checked}
                    className={`flex min-h-10 items-center gap-2 rounded-xl px-2 text-left text-sm outline-none transition focus-visible:ring-4 focus-visible:ring-brand-100 ${
                      checked ? "bg-brand-50 text-brand-800" : "text-ink-600 hover:bg-surface-100"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid size-4 place-items-center rounded border text-[0.65rem] ${
                        checked ? "border-brand-600 bg-brand-600 text-white" : "border-ink-950/20"
                      }`}
                    >
                      {checked ? "✓" : ""}
                    </span>
                    {option.label}
                  </button>
                );
              })}
            </div>
          </details>
        ))}
      </div>
    </aside>
  );
}
