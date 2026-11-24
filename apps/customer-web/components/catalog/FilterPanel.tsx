import type { CatalogFilterKey, CatalogFilterOptions, CatalogQuery } from "@/lib/catalog/types";

export type PriceDraft = {
  min: string;
  max: string;
};

export type FilterPanelProps = {
  idPrefix: string;
  options: CatalogFilterOptions;
  query: CatalogQuery;
  priceDraft: PriceDraft;
  priceValidation?: string;
  activeFilterCount: number;
  onToggleFilter: (key: CatalogFilterKey, value: string) => void;
  onChangePriceDraft: (draft: PriceDraft) => void;
  onApplyPrice: () => void;
  onClearFilters: () => void;
};

const filterGroups: { key: CatalogFilterKey; label: string }[] = [
  { key: "category", label: "Category" },
  { key: "brand", label: "Brand" },
  { key: "rating", label: "Sample rating" },
  { key: "availability", label: "Sample availability" },
  { key: "attributes", label: "Attributes" },
  { key: "vendor", label: "Vendor" },
  { key: "delivery", label: "Illustrative delivery options" }
];

export default function FilterPanel({
  idPrefix,
  options,
  query,
  priceDraft,
  priceValidation,
  activeFilterCount,
  onToggleFilter,
  onChangePriceDraft,
  onApplyPrice,
  onClearFilters
}: FilterPanelProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 border-b border-ink-950/5 pb-4">
        <div>
          <h2 className="text-sm font-semibold text-ink-950">Filters</h2>
          <p className="mt-1 text-xs text-ink-500">Sample values only</p>
        </div>
        <button
          type="button"
          onClick={onClearFilters}
          disabled={activeFilterCount === 0}
          className="min-h-11 rounded-2xl px-3 text-sm font-semibold text-brand-700 outline-none transition hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:text-ink-500/60 disabled:hover:bg-transparent"
        >
          Clear all
        </button>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-ink-950">Sample price range</legend>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="text-xs font-medium text-ink-700" htmlFor={`${idPrefix}-price-min`}>
            Minimum
            <input
              id={`${idPrefix}-price-min`}
              type="number"
              min={0}
              inputMode="decimal"
              value={priceDraft.min}
              onChange={(event) => onChangePriceDraft({ ...priceDraft, min: event.target.value })}
              className="mt-2 h-11 w-full rounded-2xl border border-ink-950/10 bg-white px-3 text-sm text-ink-950 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
          </label>
          <label className="text-xs font-medium text-ink-700" htmlFor={`${idPrefix}-price-max`}>
            Maximum
            <input
              id={`${idPrefix}-price-max`}
              type="number"
              min={0}
              inputMode="decimal"
              value={priceDraft.max}
              onChange={(event) => onChangePriceDraft({ ...priceDraft, max: event.target.value })}
              className="mt-2 h-11 w-full rounded-2xl border border-ink-950/10 bg-white px-3 text-sm text-ink-950 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
          </label>
        </div>
        {priceValidation ? (
          <p role="alert" className="mt-3 text-xs font-medium text-brand-900">
            {priceValidation}
          </p>
        ) : null}
        <button
          type="button"
          onClick={onApplyPrice}
          className="mt-3 min-h-11 w-full rounded-2xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Apply sample price range
        </button>
      </fieldset>

      {filterGroups.map((group) => {
        const groupOptions = options[group.key];

        if (groupOptions.length === 0) {
          return null;
        }

        return (
          <fieldset key={group.key} className="border-t border-ink-950/5 pt-5">
            <legend className="text-sm font-semibold text-ink-950">{group.label}</legend>
            <div className="mt-3 space-y-1">
              {groupOptions.map((option) => {
                const inputId = `${idPrefix}-${group.key}-${option.value.replace(/\s+/g, "-").toLowerCase()}`;
                const checked = query.filters[group.key].includes(option.value);

                return (
                  <label
                    key={option.value}
                    htmlFor={inputId}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 text-sm text-ink-700 transition hover:bg-surface-100"
                  >
                    <input
                      id={inputId}
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleFilter(group.key, option.value)}
                      className="size-5 shrink-0 accent-brand-600"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
