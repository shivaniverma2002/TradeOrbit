"use client";

import Image from "next/image";
import Link from "next/link";
import type { CatalogPrice } from "@/lib/catalog/types";
import type { ResolvedCartLine } from "@/lib/cart/cart-lines";
import { MAX_CART_QUANTITY, MIN_CART_QUANTITY } from "@/lib/customer-state";

export type CartItemRowProps = {
  item: ResolvedCartLine;
  onQuantityChange: (key: string, quantity: number) => void;
  onRemove: (key: string) => void;
};

function formatPrice(price: CatalogPrice | undefined): string {
  if (!price) {
    return "Not available";
  }

  return new Intl.NumberFormat(price.locale, {
    style: "currency",
    currency: price.currency
  }).format(price.amount);
}

export default function CartItemRow({ item, onQuantityChange, onRemove }: CartItemRowProps) {
  const title = item.product?.title ?? "unavailable sample item";

  if (item.unavailable || !item.product || !item.variant || !item.unitPrice) {
    return (
      <article className="grid gap-4 rounded-[1.5rem] border border-ink-950/5 bg-white p-4 shadow-sm sm:grid-cols-[6rem_1fr_auto] sm:items-center sm:p-5">
        <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-100">
          {item.product?.media ? (
            <Image
              src={item.product.media.src}
              alt={item.product.media.alt}
              fill
              className="object-cover"
              sizes="96px"
              unoptimized
            />
          ) : (
            <span className="flex h-full items-center justify-center p-2 text-center text-xs font-medium text-ink-500">
              Illustrative image placeholder
            </span>
          )}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
            Unavailable sample item
          </p>
          <h2 className="mt-1 text-base font-semibold text-ink-950">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            This product or sample variant is no longer mapped in the demonstration catalog.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(item.key)}
          className="min-h-11 rounded-2xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Remove
        </button>
      </article>
    );
  }

  return (
    <article className="grid gap-4 rounded-[1.5rem] border border-ink-950/5 bg-white p-4 shadow-sm sm:grid-cols-[6rem_1fr_auto] sm:items-start sm:p-5">
      <Link
        href={`/products/${item.product.slug}`}
        aria-label={`${title} — view sample product detail`}
        className="relative aspect-square overflow-hidden rounded-xl bg-surface-100 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
      >
        {item.product.media ? (
          <Image
            src={item.product.media.src}
            alt={item.product.media.alt}
            fill
            className="object-cover"
            sizes="96px"
            unoptimized
          />
        ) : (
          <span className="flex h-full items-center justify-center p-2 text-center text-xs font-medium text-ink-500">
            Illustrative image placeholder
          </span>
        )}
      </Link>

      <div className="min-w-0">
        <h2 className="text-base font-semibold leading-6 text-ink-950">
          <Link
            href={`/products/${item.product.slug}`}
            className="outline-none transition hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            {item.product.title}
          </Link>
        </h2>
        <p className="mt-1 text-sm text-ink-500">Sample option: {item.variant.label}</p>
        <p className="mt-1 text-sm text-ink-500">
          Sample unit price: {formatPrice(item.unitPrice)}
        </p>

        <div className="mt-4 inline-flex items-center overflow-hidden rounded-2xl border border-ink-950/10 bg-white">
          <button
            type="button"
            onClick={() => onQuantityChange(item.key, item.line.quantity - 1)}
            disabled={item.line.quantity <= MIN_CART_QUANTITY}
            aria-label={`Decrease quantity of ${title}`}
            className="grid size-11 place-items-center text-lg font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:text-ink-500/50"
          >
            −
          </button>
          <input
            type="number"
            min={MIN_CART_QUANTITY}
            max={MAX_CART_QUANTITY}
            value={item.line.quantity}
            onChange={(event) => onQuantityChange(item.key, Number(event.target.value))}
            aria-label={`Quantity for ${title}`}
            className="h-11 w-16 border-x border-ink-950/10 text-center text-sm font-semibold text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-100"
          />
          <button
            type="button"
            onClick={() => onQuantityChange(item.key, item.line.quantity + 1)}
            disabled={item.line.quantity >= MAX_CART_QUANTITY}
            aria-label={`Increase quantity of ${title}`}
            className="grid size-11 place-items-center text-lg font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:text-ink-500/50"
          >
            +
          </button>
        </div>
        <p className="mt-2 text-xs text-ink-500">
          Sample quantities are limited to {MIN_CART_QUANTITY}–{MAX_CART_QUANTITY}.
        </p>
      </div>

      <div className="flex flex-row items-center justify-between gap-4 sm:flex-col sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">Line total</p>
          <p className="mt-1 text-base font-semibold text-ink-950">
            {formatPrice({ ...item.unitPrice, amount: item.lineTotal ?? 0 })}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(item.key)}
          className="min-h-11 rounded-2xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Remove
        </button>
      </div>
    </article>
  );
}
