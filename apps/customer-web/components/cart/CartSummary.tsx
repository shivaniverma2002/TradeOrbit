"use client";

import Link from "next/link";
import type { CartTotals } from "@/lib/cart/cart-lines";

export type CartSummaryProps = {
  totals: CartTotals;
  onCheckout: () => void;
  checkoutDisabled?: boolean;
};

export default function CartSummary({ totals, onCheckout, checkoutDisabled = false }: CartSummaryProps) {
  const subtotal = new Intl.NumberFormat(totals.subtotal.locale, {
    style: "currency",
    currency: totals.subtotal.currency
  }).format(totals.subtotal.amount);

  return (
    <aside className="h-fit rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm lg:sticky lg:top-24">
      <h2 className="text-base font-semibold text-ink-950">Sample cart summary</h2>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink-500">Sample items</dt>
          <dd className="font-semibold text-ink-900">{totals.itemCount}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink-500">Priced sample lines</dt>
          <dd className="font-semibold text-ink-900">{totals.availableLineCount}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-ink-950/5 pt-4">
          <dt className="font-semibold text-ink-900">Subtotal</dt>
          <dd className="text-lg font-semibold text-ink-950">{subtotal}</dd>
        </div>
      </dl>

      <p className="mt-4 text-xs leading-5 text-ink-500">
        Display-only mock catalog estimate. Checkout, payment, shipping, tax, and order creation are
        not part of this isolated sample.
      </p>

      <button
        type="button"
        onClick={onCheckout}
        disabled={checkoutDisabled}
        className="mt-5 min-h-12 w-full rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:bg-brand-200"
      >
        Proceed to Checkout
      </button>
      <Link
        href="/search"
        className="mt-3 flex min-h-11 items-center justify-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
      >
        Continue browsing
      </Link>
    </aside>
  );
}
