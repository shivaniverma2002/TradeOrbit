import type { CatalogPrice } from "@/lib/catalog/types";

export type PriceDisplayProps = {
  price: CatalogPrice;
  originalPrice?: CatalogPrice;
  showSampleLabel?: boolean;
};

export default function PriceDisplay({
  price,
  originalPrice,
  showSampleLabel = true
}: PriceDisplayProps) {
  const formatter = new Intl.NumberFormat(price.locale, {
    style: "currency",
    currency: price.currency
  });

  return (
    <div className="mt-4 flex flex-wrap items-baseline gap-2">
      <span className="text-lg font-semibold text-ink-950">
        {showSampleLabel ? "Sample price " : ""}
        {formatter.format(price.amount)}
      </span>
      {originalPrice ? (
        <span className="text-sm text-ink-500 line-through">
          {formatter.format(originalPrice.amount)}
        </span>
      ) : null}
    </div>
  );
}
