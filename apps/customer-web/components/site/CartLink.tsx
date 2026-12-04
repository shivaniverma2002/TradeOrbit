"use client";

import Link from "next/link";
import { getCartItemCount, useCartHydration, useCustomerState } from "@/lib/customer-state";

export default function CartLink() {
  useCartHydration();
  const customerState = useCustomerState();
  const itemCount = getCartItemCount(customerState.cart);

  return (
    <Link
      href="/cart"
      aria-label={`Sample cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}
      className="order-2 inline-flex h-11 shrink-0 items-center gap-2 rounded-2xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100 lg:order-none"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden="true">
        <path d="M4 5h2l2 11h9l2-8H7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="19" r="1.5" />
        <circle cx="17" cy="19" r="1.5" />
      </svg>
      <span>Cart</span>
      {itemCount > 0 ? (
        <span className="grid size-6 place-items-center rounded-full bg-brand-600 text-xs font-semibold text-white" aria-hidden="true">
          {itemCount}
        </span>
      ) : null}
    </Link>
  );
}
