"use client";

import Link from "next/link";
import { getWishlistItemCount, useCustomerState, useWishlistHydration } from "@/lib/customer-state";

export default function WishlistLink() {
  useWishlistHydration();
  const customerState = useCustomerState();
  const itemCount = getWishlistItemCount(customerState.wishlist);

  return (
    <Link
      href="/wishlist"
      aria-label={`Sample wishlist, ${itemCount} item${itemCount === 1 ? "" : "s"}`}
      className="order-2 inline-flex h-11 shrink-0 items-center gap-2 rounded-2xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100 lg:order-none"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden="true">
        <path d="M12 20s-7-4.4-7-9.5A3.5 3.5 0 0 1 12 8a3.5 3.5 0 0 1 7 2.5C19 15.6 12 20 12 20Z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>Wishlist</span>
      {itemCount > 0 ? (
        <span className="grid size-6 place-items-center rounded-full bg-brand-600 text-xs font-semibold text-white" aria-hidden="true">
          {itemCount}
        </span>
      ) : null}
    </Link>
  );
}
