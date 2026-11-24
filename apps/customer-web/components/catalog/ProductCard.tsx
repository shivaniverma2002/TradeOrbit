import Image from "next/image";
import Link from "next/link";
import type { CatalogProduct } from "@/lib/catalog/types";

export type ProductCardProps = {
  product: CatalogProduct;
  saved: boolean;
  onToggleSaved: (slug: string, title: string) => void;
};

function formatPrice(product: CatalogProduct, amount: number): string {
  return new Intl.NumberFormat(product.price.locale, {
    style: "currency",
    currency: product.price.currency
  }).format(amount);
}

function availabilityClass(product: CatalogProduct): string {
  if (product.availability.tone === "available") {
    return "bg-brand-50 text-brand-700";
  }

  if (product.availability.tone === "limited") {
    return "bg-surface-100 text-ink-700";
  }

  return "bg-ink-950 text-white";
}

export default function ProductCard({ product, saved, onToggleSaved }: ProductCardProps) {
  const hasDiscount =
    product.originalPrice !== undefined && product.originalPrice.amount > product.price.amount;
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price.amount / (product.originalPrice?.amount ?? 1)) * 100)
    : undefined;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-ink-950/5 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-panel motion-reduce:hover:translate-y-0">
      <Link
        href={`/products/${product.slug}`}
        aria-label={`${product.title} — view placeholder product detail`}
        className="relative block aspect-[5/4] overflow-hidden bg-surface-100 outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-100"
      >
        {product.media ? (
          <Image
            src={product.media.src}
            alt={product.media.alt}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 45vw, 100vw"
            unoptimized
          />
        ) : (
          <span className="flex h-full items-center justify-center px-6 text-center text-sm font-semibold text-ink-500">
            Illustrative image placeholder
          </span>
        )}
        {discountPercent !== undefined ? (
          <span className="absolute left-4 top-4 rounded-full bg-ink-950/85 px-3 py-1 text-xs font-semibold text-white">
            {discountPercent}% sample discount
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
          {product.subcategory} · sample
        </p>
        <h3 className="mt-2 text-base font-semibold leading-6 text-ink-950">
          <Link
            href={`/products/${product.slug}`}
            className="line-clamp-2 outline-none transition hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            {product.title}
          </Link>
        </h3>

        {product.rating ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-ink-500">
            <svg viewBox="0 0 20 20" className="size-4 text-amber-500" fill="currentColor" aria-hidden="true">
              <path d="M10 1.8l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z" />
            </svg>
            <span>
              Sample rating {product.rating.average.toFixed(1)} ({product.rating.reviewCount})
            </span>
          </p>
        ) : (
          <p className="mt-3 text-sm text-ink-500">Sample rating not provided</p>
        )}

        <div className="mt-4 flex flex-wrap items-baseline gap-2">
          <span className="text-lg font-semibold text-ink-950">
            Sample price {formatPrice(product, product.price.amount)}
          </span>
          {product.originalPrice ? (
            <span className="text-sm text-ink-500 line-through">
              {formatPrice(product, product.originalPrice.amount)}
            </span>
          ) : null}
        </div>

        <p className="mt-4">
          <span
            className={`inline-flex min-h-8 items-center rounded-full px-3 py-1 text-xs font-semibold ${availabilityClass(product)}`}
          >
            Sample availability: {product.availability.label}
          </span>
        </p>
        <p className="mt-3 text-xs leading-5 text-ink-500">
          Illustrative delivery/return: {product.deliveryReturnNote}
        </p>

        <button
          type="button"
          onClick={() => onToggleSaved(product.slug, product.title)}
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${product.title} from the sample wishlist`
              : `Save ${product.title} to the sample wishlist`
          }
          className={`mt-5 min-h-11 w-full rounded-2xl border px-4 text-sm font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-brand-100 ${
            saved
              ? "border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
              : "border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100"
          }`}
        >
          {saved ? "Saved locally (sample)" : "Save locally (sample)"}
        </button>
      </div>
    </article>
  );
}
