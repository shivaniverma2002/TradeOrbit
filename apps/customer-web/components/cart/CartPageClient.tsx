"use client";

import { useMemo, useState } from "react";
import CartEmptyState from "@/components/cart/CartEmptyState";
import CartItemRow from "@/components/cart/CartItemRow";
import CartSummary from "@/components/cart/CartSummary";
import InlineFeedback from "@/components/common/InlineFeedback";
import { calculateCartTotals, resolveCartLines } from "@/lib/cart/cart-lines";
import {
  clearCart,
  getCartItemCount,
  removeCartLine,
  setCartLineQuantity,
  useCartHydration,
  useCustomerState
} from "@/lib/customer-state";

function CartSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading sample cart">
      <div className="h-5 w-32 animate-pulse rounded bg-surface-100" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-[1.5rem] border border-ink-950/5 bg-white"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-[1.5rem] border border-ink-950/5 bg-white" />
      </div>
    </div>
  );
}

export default function CartPageClient() {
  useCartHydration();
  const customerState = useCustomerState();
  const [feedback, setFeedback] = useState("");

  const resolvedLines = useMemo(
    () => resolveCartLines(customerState.cart),
    [customerState.cart]
  );
  const totals = useMemo(() => calculateCartTotals(resolvedLines), [resolvedLines]);

  if (!customerState.cartHydrated) {
    return <CartSkeleton />;
  }

  const itemCount = getCartItemCount(customerState.cart);
  const unavailableCount = resolvedLines.filter((line) => line.unavailable).length;

  return (
    <div className="space-y-6">
      {feedback ? (
        <InlineFeedback tone="success">{feedback}</InlineFeedback>
      ) : null}

      {customerState.cartStorageNotice ? (
        <InlineFeedback>{customerState.cartStorageNotice}</InlineFeedback>
      ) : null}

      {unavailableCount > 0 ? (
        <InlineFeedback tone="error">
          {unavailableCount} unavailable sample item{unavailableCount === 1 ? "" : "s"} remain in
          the cart. Remove them to enable the checkout preview.
        </InlineFeedback>
      ) : null}

      {resolvedLines.length === 0 ? (
        <CartEmptyState />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink-600">
              {itemCount} sample item{itemCount === 1 ? "" : "s"} in your saved cart
            </p>
            <button
              type="button"
              onClick={() => setFeedback(clearCart())}
              className="min-h-11 rounded-2xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              Clear sample cart
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="space-y-4">
              {resolvedLines.map((item) => (
                <CartItemRow
                  key={item.key}
                  item={item}
                  onQuantityChange={(key, quantity) =>
                    setFeedback(setCartLineQuantity(key, quantity))
                  }
                  onRemove={(key) => setFeedback(removeCartLine(key))}
                />
              ))}
            </div>
            <CartSummary
              totals={totals}
              checkoutDisabled={unavailableCount > 0}
              onCheckout={() =>
                setFeedback(
                  "Checkout is not part of this isolated sample. No order or payment was created."
                )
              }
            />
          </div>
        </>
      )}
    </div>
  );
}
