"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import PriceDisplay from "@/components/common/PriceDisplay";
import StatusBadge from "@/components/common/StatusBadge";
import { catalogSource } from "@/lib/catalog/source";
import type { CatalogProduct } from "@/lib/catalog/types";
import {
  clearCompare,
  getCompareLimit,
  removeCompare,
  useCustomerState
} from "@/lib/customer-state";

export type CompareTableProps = {
  products: CatalogProduct[];
};

export default function CompareTable({ products }: CompareTableProps) {
  const customerState = useCustomerState();
  const selected = customerState.compare
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is CatalogProduct => product !== undefined);
  const availableToAdd = products
    .filter((product) => !customerState.compare.includes(product.slug))
    .sort((left, right) => right.samplePopularity - left.samplePopularity)
    .slice(0, 4);

  if (selected.length === 0) {
    return (
      <section className="rounded-[2rem] border border-ink-950/5 bg-white p-8 text-center shadow-sm sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
          In-memory comparison
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-ink-950">No sample products selected</h2>
        <p className="mt-4 text-sm leading-6 text-ink-500">
          Add up to {getCompareLimit()} products from sample product cards or a product detail page.
          Your selection is kept only in this browser session memory.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/search"
            className="inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Search demo products
          </Link>
          <Link
            href="/categories/electronics"
            className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Browse a sample category
          </Link>
        </div>
      </section>
    );
  }

  const rows: { label: string; value: (product: CatalogProduct) => ReactNode }[] = [
    {
      label: "Sample price",
      value: (product) => <PriceDisplay price={product.price} originalPrice={product.originalPrice} />
    },
    { label: "Brand", value: (product) => product.brand },
    { label: "Vendor", value: (product) => product.vendor },
    { label: "Category", value: (product) => `${product.category} / ${product.subcategory}` },
    {
      label: "Availability",
      value: (product) => (
        <StatusBadge tone={product.availability.tone}>{product.availability.label}</StatusBadge>
      )
    },
    {
      label: "Sample rating",
      value: (product) =>
        product.rating
          ? `${product.rating.average.toFixed(1)} (${product.rating.reviewCount})`
          : "Not provided"
    },
    { label: "Delivery", value: (product) => product.deliveryOptions.join(", ") },
    { label: "Illustrative return", value: (product) => product.deliveryReturnNote },
    { label: "Attributes", value: (product) => product.attributes.join(", ") },
    {
      label: "Illustrative options",
      value: (product) =>
        catalogSource
          .getProductDetail(product.slug)
          ?.variants.map((variant) => variant.label)
          .join(", ") ?? "Not provided"
    }
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-500">
          Comparing {selected.length} of {getCompareLimit()} sample products
        </p>
        <button
          type="button"
          onClick={clearCompare}
          className="min-h-10 rounded-xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Clear comparison
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-[1.75rem] border border-ink-950/5 bg-white shadow-sm">
        <table className="w-full min-w-[52rem] border-collapse text-sm">
          <caption className="sr-only">Side-by-side comparison of selected sample products</caption>
          <thead>
            <tr>
              <th scope="col" className="w-44 bg-surface-100 p-4 text-left text-xs uppercase tracking-widest text-ink-500">
                Detail
              </th>
              {selected.map((product) => (
                <th key={product.id} scope="col" className="min-w-52 border-l border-ink-950/5 p-4 text-left align-top">
                  <div className="relative mb-3 aspect-[5/3] overflow-hidden rounded-xl bg-surface-100">
                    {product.media ? (
                      <Image
                        src={product.media.src}
                        alt={product.media.alt}
                        fill
                        className="object-cover"
                        sizes="200px"
                        unoptimized
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center p-3 text-center text-xs font-medium text-ink-500">
                        Illustrative image placeholder
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/products/${product.slug}`}
                    className="rounded font-semibold text-ink-950 outline-none transition hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
                  >
                    {product.title}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeCompare(product.slug)}
                    className="mt-3 min-h-9 rounded-xl border border-ink-950/10 px-3 text-xs font-semibold text-ink-600 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
                  >
                    Remove
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-ink-950/5">
                <th scope="row" className="bg-surface-50 p-4 text-left text-xs font-semibold uppercase tracking-widest text-ink-500">
                  {row.label}
                </th>
                {selected.map((product) => (
                  <td key={product.id} className="border-l border-ink-950/5 p-4 align-top leading-6 text-ink-600">
                    {row.value(product)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {availableToAdd.length > 0 ? (
        <section className="mt-10 rounded-[1.75rem] border border-ink-950/5 bg-surface-50 p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-ink-950">Add another sample product</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            Open a product page to add it to this in-memory comparison.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {availableToAdd.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/products/${product.slug}`}
                  className="block rounded-2xl border border-ink-950/5 bg-white p-4 text-sm font-semibold text-ink-800 outline-none transition hover:border-brand-200 hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
                >
                  {product.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
