"use client";

import Link from "next/link";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ErrorState } from "@/components/admin/states";
import { FormNotice } from "@/components/common/FormNotice";
import {
  formatNumber,
  formatProductPrice,
  type Product,
} from "@/lib/admin/product-preview-data";
import { ProductImage } from "./ProductImage";
import { useProductPreview } from "./ProductPreviewContext";

const primaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-brand-600 bg-brand-600 px-3.5 text-[13px] font-semibold text-white transition hover:bg-brand-700";

const secondaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-steel-200 bg-white px-3.5 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900";

/**
 * FUNCTION: MetadataItem
 *
 * PURPOSE:
 * Renders one labelled product metadata value inside the details page's definition lists.
 *
 * INPUT:
 * - label: string; the visible term shown to the user.
 * - children: React.ReactNode; the value or badge rendered beneath the term.
 *   The props object is `Readonly`, so the component does not mutate it.
 *
 * HOW IT WORKS:
 * 1. Wraps the term and value in a styled container.
 * 2. Places `label` in a `<dt>` element.
 * 3. Places `children` in a `<dd>` element.
 *
 * OUTPUT:
 * A small definition-list item that can display text, formatted values, or a `StatusBadge`.
 *
 * USED IN:
 * The product information, price/inventory, and product metadata sections of `ProductDetailsView`.
 *
 * IMPORTANT NOTES:
 * - Presentational client component with no state or data fetching.
 * - The values passed to it come from fictional local preview state.
 */
function MetadataItem({
  label,
  children,
}: Readonly<{ label: string; children: React.ReactNode }>) {
  return (
    <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
      <dt className="text-xs font-medium leading-5 text-ink-500">{label}</dt>
      <dd className="mt-0.5 text-[13px] font-medium text-ink-900">
        {children}
      </dd>
    </div>
  );
}

/**
 * FUNCTION: ProductDetailsView
 *
 * PURPOSE:
 * Displays the details of one fictional product held in the shared preview context.
 *
 * INPUT:
 * - id: string; the product ID supplied by the dynamic details route. The props object is `Readonly`.
 *
 * HOW IT WORKS:
 * 1. Reads `getProduct` from `useProductPreview()` and looks up `id`.
 * 2. If no local record matches, renders `PreviewBanner`, `ErrorState`, and a back link.
 * 3. Otherwise renders the banner, heading, fictional-data badge, edit/back links, and a temporary-record notice.
 * 4. Maps three gallery labels to `ProductImage` placeholders using the product's `imageOptionId`;
 *    each caption label becomes one figure with the shared fictional image tile.
 * 5. Renders product information and commercial fields through `MetadataItem`, using `Product` helpers for price and stock formatting.
 * 6. Shows metadata describing the absence of persistence, approval workflow, and backend record.
 *
 * OUTPUT:
 * A client-rendered details page, or a not-found state when the ID is absent from local memory.
 *
 * USED IN:
 * The `/preview/catalogue/products/[id]` route renders this view.
 *
 * IMPORTANT NOTES:
 * - Client component.
 * - `Product` fields such as `compareAtPrice` are optional, so the compare-at row is rendered only when defined.
 * - All displayed values are fictional and come from in-memory preview state.
 * - No backend record is queried and no data is written.
 */
export function ProductDetailsView({ id }: Readonly<{ id: string }>) {
  const { getProduct } = useProductPreview();
  const product: Product | undefined = getProduct(id);

  if (!product) {
    return (
      <div className="space-y-5">
        <PreviewBanner />
        <ErrorState
          title="Fictional product not found"
          description="This preview record does not exist in local memory. No backend record was queried."
        />
        <Link href="/preview/catalogue/products" className={primaryActionClass}>
          Back to products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Catalogue / Products</p>
          <h1 id="product-details-heading" className="admin-page-title mt-1.5">
            {product.name}
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Fictional product details from local preview state. No published
            listing or authoritative catalogue record is shown.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FictionalDataBadge label="ALL VALUES FICTIONAL" />
          <Link
            href={`/preview/catalogue/products/${id}/edit`}
            className={secondaryActionClass}
          >
            Edit fictional product
          </Link>
          <Link
            href="/preview/catalogue/products"
            className={primaryActionClass}
          >
            Back to products
          </Link>
        </div>
      </header>

      <FormNotice tone="info" title="Temporary preview record">
        Product details are held in memory only. Reloading this tab restores the
        original fictional catalogue.
      </FormNotice>

      <section
        aria-labelledby="product-gallery-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="product-gallery-heading"
            className="text-base font-semibold text-ink-900"
          >
            Image gallery
          </h2>
          <FictionalDataBadge label="LOCAL PLACEHOLDERS" />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {["Front preview", "Detail preview", "Packaging preview"].map(
            (label) => (
              // Renders one labelled placeholder tile using the same product image option.
              <figure key={label}>
                <ProductImage
                  optionId={product.imageOptionId}
                  label={`${product.name} ${label.toLowerCase()}`}
                  size="lg"
                />
                <figcaption className="mt-1.5 text-center text-xs leading-5 text-ink-500">
                  {label} · fictional
                </figcaption>
              </figure>
            ),
          )}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <section
          aria-labelledby="product-information-heading"
          className="admin-card p-4 sm:p-5"
        >
          <h2
            id="product-information-heading"
            className="text-base font-semibold text-ink-900"
          >
            Product information
          </h2>
          <p className="mt-2 text-[13px] leading-6 text-ink-700">
            {product.description}
          </p>
          <dl className="mt-5 grid gap-3">
            <MetadataItem label="Product ID">{product.id}</MetadataItem>
            <MetadataItem label="SKU">{product.sku}</MetadataItem>
            <MetadataItem label="Category">{product.category}</MetadataItem>
            <MetadataItem label="Status">
              <StatusBadge>{product.status} (fictional)</StatusBadge>
            </MetadataItem>
          </dl>
        </section>

        <section
          aria-labelledby="product-commercial-heading"
          className="admin-card p-4 sm:p-5"
        >
          <h2
            id="product-commercial-heading"
            className="text-base font-semibold text-ink-900"
          >
            Price and inventory
          </h2>
          <dl className="mt-5 grid gap-3">
            <MetadataItem label="Price">
              {formatProductPrice(product.price)} (fictional)
            </MetadataItem>
            {product.compareAtPrice === undefined ? null : (
              <MetadataItem label="Compare-at price">
                {formatProductPrice(product.compareAtPrice)} (fictional
                reference)
              </MetadataItem>
            )}
            <MetadataItem label="Stock quantity">
              {formatNumber(product.stock)} fictional units
            </MetadataItem>
            <MetadataItem label="Last updated">
              {product.lastUpdated}
            </MetadataItem>
          </dl>
        </section>
      </div>

      <section
        aria-labelledby="product-metadata-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="product-metadata-heading"
            className="text-base font-semibold text-ink-900"
          >
            Product metadata
          </h2>
          <FictionalDataBadge label="NO AUDIT EVENT" />
        </div>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetadataItem label="Preview source">
            Local in-memory state
          </MetadataItem>
          <MetadataItem label="Persistence">Resets on reload</MetadataItem>
          <MetadataItem label="Approval workflow">Not implemented</MetadataItem>
          <MetadataItem label="Backend record">None</MetadataItem>
        </dl>
      </section>
    </div>
  );
}
