import type { CatalogFilterKey, CatalogFilterOptions, CatalogQuery } from "@/lib/catalog/types";

export type ActiveFilterChipsProps = {
  query: CatalogQuery;
  options: CatalogFilterOptions;
  onRemoveFilter: (key: CatalogFilterKey, value: string) => void;
  onClearPrice: () => void;
  onClearAll: () => void;
};

export default function ActiveFilterChips({
  query,
  options,
  onRemoveFilter,
  onClearPrice,
  onClearAll
}: ActiveFilterChipsProps) {
  const chips: { id: string; label: string; onRemove: () => void }[] = [];

  (Object.keys(query.filters) as CatalogFilterKey[]).forEach((key) => {
    query.filters[key].forEach((value) => {
      const label = options[key].find((option) => option.value === value)?.label ?? value;
      chips.push({
        id: `${key}-${value}`,
        label,
        onRemove: () => onRemoveFilter(key, value)
      });
    });
  });

  if (query.priceMin !== undefined || query.priceMax !== undefined) {
    const minLabel = query.priceMin === undefined ? "Any" : `$${query.priceMin}`;
    const maxLabel = query.priceMax === undefined ? "Any" : `$${query.priceMax}`;
    chips.push({
      id: "sample-price",
      label: `Sample price: ${minLabel}–${maxLabel}`,
      onRemove: onClearPrice
    });
  }

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Active sample filters">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={chip.onRemove}
          aria-label={`Remove ${chip.label} filter`}
          className="min-h-11 rounded-full border border-brand-200 bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-700 outline-none transition hover:bg-brand-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          {chip.label}
          <span aria-hidden="true" className="ml-2">
            ×
          </span>
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="min-h-11 rounded-full px-4 py-2 text-xs font-semibold text-ink-700 underline decoration-dotted outline-none transition hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
      >
        Clear all
      </button>
    </div>
  );
}
