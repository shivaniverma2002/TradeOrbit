import type { CatalogPrice, CatalogVariant } from "@/lib/catalog/types";

export type VariantSelectorProps = {
  variants: CatalogVariant[];
  selectedId: string;
  price: CatalogPrice;
  onChange: (id: string) => void;
};

export default function VariantSelector({
  variants,
  selectedId,
  price,
  onChange
}: VariantSelectorProps) {
  const formatter = new Intl.NumberFormat(price.locale, {
    style: "currency",
    currency: price.currency
  });

  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink-950">Sample options</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {variants.map((variant) => (
          <button
            key={variant.id}
            type="button"
            onClick={() => onChange(variant.id)}
            aria-pressed={variant.id === selectedId}
            className={`min-h-11 rounded-2xl border px-4 text-sm font-medium outline-none transition focus-visible:ring-4 focus-visible:ring-brand-100 ${
              variant.id === selectedId
                ? "border-brand-600 bg-brand-50 text-brand-800"
                : "border-ink-950/10 bg-white text-ink-700 hover:border-brand-200 hover:bg-brand-50"
            }`}
          >
            {variant.label}
            {variant.priceAdjustment > 0 ? (
              <span className="ml-2 text-xs text-ink-500">
                + sample {formatter.format(variant.priceAdjustment)}
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
