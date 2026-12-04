"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import InlineFeedback from "@/components/common/InlineFeedback";
import PriceDisplay from "@/components/common/PriceDisplay";
import RatingDisplay from "@/components/common/RatingDisplay";
import StatusBadge from "@/components/common/StatusBadge";
import VariantSelector from "@/components/product/VariantSelector";
import WishlistButton from "@/components/product/WishlistButton";
import type { CatalogProduct, CatalogProductDetail } from "@/lib/catalog/types";
import {
  addToCart,
  getCompareLimit,
  markRecentlyViewed,
  toggleCompare,
  useCustomerState
} from "@/lib/customer-state";

export type ProductOptionsProps = {
  product: CatalogProduct;
  detail: CatalogProductDetail;
  vendorName?: string;
};

export default function ProductOptions({ product, detail, vendorName }: ProductOptionsProps) {
  const customerState = useCustomerState();
  const [selectedVariantId, setSelectedVariantId] = useState(detail.variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState("");
  const saved = customerState.wishlist.includes(product.slug);
  const selectedForCompare = customerState.compare.includes(product.slug);

  useEffect(() => {
    markRecentlyViewed(product.slug);
  }, [product.slug]);

  useEffect(() => {
    setSelectedVariantId(detail.variants[0]?.id ?? "");
  }, [product.slug, detail.variants]);

  const effectivePrice = useMemo(() => {
    const variant = detail.variants.find((item) => item.id === selectedVariantId);
    return {
      ...product.price,
      amount: product.price.amount + (variant?.priceAdjustment ?? 0)
    };
  }, [detail.variants, product.price, selectedVariantId]);

  const cartQuantityForProduct = customerState.cart
    .filter((line) => line.slug === product.slug)
    .reduce((total, line) => total + line.quantity, 0);

  return (
    <div className="rounded-[2rem] border border-ink-950/5 bg-white p-6 shadow-panel sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
        {product.category} · {product.subcategory} · sample
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
        {product.title}
      </h1>
      <RatingDisplay rating={product.rating} productName={product.title} className="mt-4" />

      <PriceDisplay
        price={effectivePrice}
        originalPrice={product.originalPrice}
        showSampleLabel
      />
      <p className="mt-2 text-xs leading-5 text-ink-500">
        Price includes the selected sample option. No checkout, tax or shipping calculation is performed.
      </p>

      <p className="mt-5">
        <StatusBadge tone={product.availability.tone}>
          Sample availability: {product.availability.label}
        </StatusBadge>
      </p>

      <div className="mt-6">
        <VariantSelector
          variants={detail.variants}
          selectedId={selectedVariantId}
          price={product.price}
          onChange={setSelectedVariantId}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-end gap-4">
        <label className="text-sm font-semibold text-ink-950" htmlFor="sample-quantity">
          Sample quantity
          <input
            id="sample-quantity"
            type="number"
            min={1}
            max={10}
            value={quantity}
            onChange={(event) => {
              const next = Number(event.target.value);
              setQuantity(Number.isFinite(next) ? Math.min(10, Math.max(1, Math.trunc(next))) : 1);
            }}
            className="mt-2 block min-h-11 w-24 rounded-2xl border border-ink-950/10 bg-white px-3 text-sm font-medium text-ink-900 outline-none transition focus-visible:ring-4 focus-visible:ring-brand-100"
          />
        </label>
        <button
          type="button"
          onClick={() =>
            setFeedback(
              addToCart(
                product.slug,
                selectedVariantId || detail.variants[0]?.id || "",
                quantity,
                product.title
              )
            )
          }
          className="min-h-12 flex-1 rounded-2xl bg-brand-600 px-6 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Add sample item to saved cart
        </button>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <WishlistButton slug={product.slug} title={product.title} variant="detail" />
        <button
          type="button"
          onClick={() => setFeedback(toggleCompare(product.slug, product.title))}
          aria-pressed={selectedForCompare}
          className={`min-h-11 rounded-2xl border px-4 text-sm font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-brand-100 ${
            selectedForCompare
              ? "border-ink-950 bg-ink-950 text-white hover:bg-ink-900"
              : "border-ink-950/10 bg-white text-ink-700 hover:bg-surface-100"
          }`}
        >
          {selectedForCompare ? "Selected for comparison" : "Add to comparison"}
        </button>
      </div>

      <p className="mt-3 text-xs leading-5 text-ink-500">
        Comparison is limited to {getCompareLimit()} sample products in memory.
        {cartQuantityForProduct > 0
          ? ` Saved cart contains ${cartQuantityForProduct} of this sample item.`
          : ""}
        {cartQuantityForProduct > 0 ? (
          <Link
            href="/cart"
            className="ml-2 rounded font-semibold text-brand-700 outline-none transition hover:text-brand-800 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            View sample cart
          </Link>
        ) : null}
        {saved ? (
          <Link
            href="/wishlist"
            className="ml-2 rounded font-semibold text-brand-700 outline-none transition hover:text-brand-800 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            View sample wishlist
          </Link>
        ) : null}
      </p>

      {feedback ? (
        <div className="mt-4">
          <InlineFeedback>{feedback}</InlineFeedback>
        </div>
      ) : null}

      <div className="mt-6 border-t border-ink-950/5 pt-6">
        <h2 className="text-sm font-semibold text-ink-950">Sample attributes</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {product.attributes.map((attribute) => (
            <span
              key={attribute}
              className="rounded-full bg-surface-100 px-3 py-1 text-xs font-medium text-ink-700"
            >
              {attribute}
            </span>
          ))}
        </div>
        <p className="mt-4 text-sm leading-6 text-ink-500">
          Brand: {product.brand} · Vendor:{" "}
          {vendorName ? (
            <Link
              href={`/vendors/${detail.vendorId}`}
              className="rounded font-semibold text-brand-700 outline-none transition hover:text-brand-800 focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              {vendorName}
            </Link>
          ) : (
            product.vendor
          )}
        </p>
      </div>
    </div>
  );
}
