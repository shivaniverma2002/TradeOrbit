"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import PriceDisplay from "@/components/common/PriceDisplay";
import RatingDisplay from "@/components/common/RatingDisplay";
import StatusBadge from "@/components/common/StatusBadge";
import WishlistButton from "@/components/product/WishlistButton";
import type { CatalogProduct } from "@/lib/catalog/types";
import { toggleCompare, useCustomerState } from "@/lib/customer-state";

export type ProductCardProps = {
  product: CatalogProduct;
  showCompare?: boolean;
};

export default function ProductCard({ product, showCompare = false }: ProductCardProps) {
  const customerState = useCustomerState();
  const [feedback, setFeedback] = useState("");
  const selectedForCompare = customerState.compare.includes(product.slug);
  const hasDiscount =
    product.originalPrice !== undefined && product.originalPrice.amount > product.price.amount;
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price.amount / (product.originalPrice?.amount ?? 1)) * 100)
    : undefined;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-ink-950/5 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-panel motion-reduce:hover:translate-y-0">
      <Link
        href={`/products/${product.slug}`}
        aria-label={`${product.title} — view sample product detail`}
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
        <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-6 text-ink-950">
          {product.title}
        </h3>

        <RatingDisplay rating={product.rating} productName={product.title} />
        <PriceDisplay price={product.price} originalPrice={product.originalPrice} />

        <p className="mt-4">
          <StatusBadge tone={product.availability.tone}>
            Sample availability: {product.availability.label}
          </StatusBadge>
        </p>
        <p className="mt-3 text-xs leading-5 text-ink-500">
          Illustrative delivery/return: {product.deliveryReturnNote}
        </p>

        <div className="mt-5 grid gap-2">
          <WishlistButton slug={product.slug} title={product.title} />
          {showCompare ? (
            <button
              type="button"
              onClick={() => setFeedback(toggleCompare(product.slug, product.title))}
              aria-pressed={selectedForCompare}
              className={`min-h-11 w-full rounded-2xl border px-4 text-sm font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-brand-100 ${
                selectedForCompare
                  ? "border-ink-950 bg-ink-950 text-white hover:bg-ink-900"
                  : "border-ink-950/10 bg-white text-ink-700 hover:bg-surface-100"
              }`}
            >
              {selectedForCompare ? "Selected for comparison" : "Add to comparison"}
            </button>
          ) : null}
        </div>
        <p role="status" aria-live="polite" className="sr-only">
          {feedback}
        </p>
      </div>
    </article>
  );
}
