"use client";

import { useState } from "react";
import InlineFeedback from "@/components/common/InlineFeedback";
import { toggleWishlist, useCustomerState, useWishlistHydration } from "@/lib/customer-state";

export type WishlistButtonProps = {
  slug: string;
  title: string;
  variant?: "card" | "detail";
};

export default function WishlistButton({ slug, title, variant = "card" }: WishlistButtonProps) {
  useWishlistHydration();
  const customerState = useCustomerState();
  const [feedback, setFeedback] = useState("");
  const saved = customerState.wishlist.includes(slug);

  const button = (
    <button
      type="button"
      onClick={() => setFeedback(toggleWishlist(slug, title))}
      aria-pressed={saved}
      className={`min-h-11 rounded-2xl border px-4 text-sm font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-brand-100 ${
        variant === "card" ? "w-full" : ""
      } ${
        saved
          ? "border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
          : "border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100"
      }`}
    >
      {saved ? "Saved to sample wishlist" : "Save to sample wishlist"}
    </button>
  );

  if (variant === "card") {
    return (
      <div className="grid gap-2">
        {button}
        <p role="status" aria-live="polite" className="sr-only">
          {feedback}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      {button}
      {feedback ? <InlineFeedback>{feedback}</InlineFeedback> : null}
    </div>
  );
}
