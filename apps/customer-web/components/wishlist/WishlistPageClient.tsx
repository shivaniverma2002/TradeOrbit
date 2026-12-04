"use client";

import { useState } from "react";
import InlineFeedback from "@/components/common/InlineFeedback";
import ProductCard from "@/components/product/ProductCard";
import Link from "next/link";
import type { CatalogProduct } from "@/lib/catalog/types";
import { catalogSource } from "@/lib/catalog/source";
import {
  clearWishlist,
  getWishlistItemCount,
  removeWishlistItem,
  useCustomerState,
  useWishlistHydration
} from "@/lib/customer-state";

type ResolvedWishlistItem = {
  slug: string;
  product?: CatalogProduct;
};

function WishlistSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading sample wishlist">
      <div className="h-5 w-36 animate-pulse rounded bg-surface-100" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-96 animate-pulse rounded-[1.75rem] border border-ink-950/5 bg-white"
          />
        ))}
      </div>
    </div>
  );
}

export default function WishlistPageClient() {
  useWishlistHydration();
  const customerState = useCustomerState();
  const [feedback, setFeedback] = useState("");

  const items: ResolvedWishlistItem[] = customerState.wishlist.map((slug) => ({
    slug,
    product: catalogSource.getProduct(slug)
  }));

  if (!customerState.wishlistHydrated) {
    return <WishlistSkeleton />;
  }

  const availableItems = items.filter((item): item is ResolvedWishlistItem & { product: CatalogProduct } => Boolean(item.product));
  const unavailableItems = items.filter((item) => !item.product);
  const itemCount = getWishlistItemCount(customerState.wishlist);

  return (
    <div className="space-y-6">
      {feedback ? <InlineFeedback>{feedback}</InlineFeedback> : null}

      {customerState.wishlistStorageNotice ? (
        <InlineFeedback>{customerState.wishlistStorageNotice}</InlineFeedback>
      ) : null}

      {itemCount === 0 ? (
        <section className="rounded-[1.5rem] border border-dashed border-ink-950/10 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">
            Sample wishlist
          </p>
          <h2 className="mt-2 text-xl font-semibold text-ink-950">No sample items saved yet</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-ink-500">
            Use the wishlist button on a product card or product detail page to keep demo products
            in this browser.
          </p>
          <Link
            href="/search"
            className="mt-6 inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Explore sample products
          </Link>
        </section>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink-600">
              {itemCount} sample item{itemCount === 1 ? "" : "s"} saved
            </p>
            <button
              type="button"
              onClick={() => setFeedback(clearWishlist())}
              className="min-h-11 rounded-2xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              Clear sample wishlist
            </button>
          </div>

          {unavailableItems.length > 0 ? (
            <section className="space-y-3" aria-labelledby="unavailable-wishlist-heading">
              <h2 id="unavailable-wishlist-heading" className="text-base font-semibold text-ink-950">
                Unavailable sample items
              </h2>
              {unavailableItems.map((item) => (
                <article
                  key={item.slug}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-950/5 bg-white p-4 shadow-sm"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink-950">Unavailable sample item</p>
                    <p className="mt-1 text-sm text-ink-500">
                      Saved reference: <span className="font-mono text-xs">{item.slug}</span>
                    </p>
                    <p className="mt-1 text-sm text-ink-500">
                      This saved sample product is no longer mapped in the demonstration catalog.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFeedback(removeWishlistItem(item.slug))}
                    className="min-h-11 rounded-2xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
                  >
                    Remove
                  </button>
                </article>
              ))}
            </section>
          ) : null}

          {availableItems.length > 0 ? (
            <section aria-labelledby="saved-wishlist-heading">
              <h2 id="saved-wishlist-heading" className="sr-only">
                Saved sample products
              </h2>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {availableItems.map((item) => (
                  <ProductCard key={item.product.id} product={item.product} />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
