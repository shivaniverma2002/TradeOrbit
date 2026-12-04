"use client";

import Link from "next/link";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState } from "@/components/admin/states";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { FormNotice } from "@/components/common/FormNotice";
import { ProductImage } from "@/components/products/ProductImage";
import { useProductPreview } from "@/components/products/ProductPreviewContext";
import {
  countPreviewProductsForCategory,
  type Category,
} from "@/lib/admin/category-preview-data";
import type { Product } from "@/lib/admin/product-preview-data";
import { useCategoryPreview } from "./CategoryPreviewContext";

const primaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-brand-600 bg-brand-600 px-3.5 text-[13px] font-semibold text-white transition hover:bg-brand-700";

const secondaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-steel-200 bg-white px-3.5 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900";

const textActionClass = "font-medium text-brand-700 hover:text-brand-900";

// relatedColumns[0].render: Links each related product name to its fictional product details view.
// relatedColumns[1].render: Shows the product's fictional SKU as plain text.
// relatedColumns[2].render: Displays the status in a badge and labels it as fictional preview data.
// relatedColumns[3].render: Provides a direct "View product" link to the related product's detail view.

/**
 * FUNCTION: CategoryDetailsView
 *
 * PURPOSE:
 * Shows fictional details for the category selected in the listing, plus products
 * associated with it by exact name and explicit preview metadata.
 *
 * INPUT:
 * - id: string — the category id taken from the preview route and used for lookup.
 *
 * HOW IT WORKS:
 * 1. Reads `getCategory` from the category context and `products` from the product preview context.
 * 2. Looks up the category by id; if absent, renders a not-found error state and a link back to the listing.
 * 3. Filters preview products whose `category` exactly equals the selected category's `name`.
 * 4. Renders the category image, information fields, a product count, the related-product DataTable (or an empty state) and preview metadata.
 *
 * OUTPUT:
 * The category detail page UI, or a local not-found error panel when the id has no matching category.
 *
 * USED IN:
 * The `/preview/catalogue/categories/[id]` page; the listing's View links and add-view confirmation link supply `id`.
 *
 * IMPORTANT NOTES:
 * Client component. All data is in-memory preview data; there is no backend record, published status, approval workflow or audit event.
 */

/**
 * FUNCTION: products.filter callback
 *
 * PURPOSE:
 * Selects the preview products associated with the current category.
 *
 * INPUT:
 * - product: Product — a product from the product preview context.
 *
 * HOW IT WORKS:
 * 1. Compares `product.category` to `category.name` with strict equality.
 * 2. Keeps only products whose category name matches exactly.
 *
 * OUTPUT:
 * `true` for related products, `false` otherwise.
 *
 * USED IN:
 * The `relatedProducts` array backing this page's DataTable and empty-state check.
 *
 * IMPORTANT NOTES:
 * The association is derived from local preview data by name only; no backend query or category id relationship is used.
 */

// DataTable getRowKey: Uses each product id as the stable key for the related-products table.

const relatedColumns: readonly DataTableColumn<Product>[] = [
  {
    id: "name",
    header: "Product",
    className: "min-w-[12rem]",
    render: (row) => (
      <Link
        href={`/preview/catalogue/products/${row.id}`}
        className="font-medium text-ink-900 hover:text-brand-700"
      >
        {row.name}
      </Link>
    ),
  },
  // Returns the fictional SKU text for the row.
  { id: "sku", header: "SKU", render: (row) => row.sku },
  {
    id: "status",
    header: "Product status",
    // Wraps the fictional status in the shared status badge.
    render: (row) => <StatusBadge>{row.status} (fictional)</StatusBadge>,
  },
  {
    id: "actions",
    header: "Actions",
    // Renders the local product detail link for the row.
    render: (row) => (
      <Link
        href={`/preview/catalogue/products/${row.id}`}
        className={textActionClass}
      >
        View product
      </Link>
    ),
  },
];

// Looks up a fictional category and derives its related preview products.
export function CategoryDetailsView({ id }: Readonly<{ id: string }>) {
  const { getCategory } = useCategoryPreview();
  const { products } = useProductPreview();
  const category: Category | undefined = getCategory(id);

  if (!category) {
    return (
      <div className="space-y-5">
        <PreviewBanner />
        <ErrorState
          title="Fictional category not found"
          description="This preview record does not exist in local memory. No backend record was queried."
        />
        <Link
          href="/preview/catalogue/categories"
          className={primaryActionClass}
        >
          Back to categories
        </Link>
      </div>
    );
  }

  // Selects preview products whose category matches this record's name.
  const relatedProducts = products.filter(
    (product) => product.category === category.name,
  );

  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Catalogue / Categories</p>
          <h1 id="category-details-heading" className="admin-page-title mt-1.5">
            {category.name}
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Fictional category details from local preview state. No published
            catalogue record, category status or hierarchy is shown.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FictionalDataBadge label="ALL VALUES FICTIONAL" />
          <Link
            href={`/preview/catalogue/categories/${id}/edit`}
            className={secondaryActionClass}
          >
            Edit fictional category
          </Link>
          <Link
            href="/preview/catalogue/categories"
            className={primaryActionClass}
          >
            Back to categories
          </Link>
        </div>
      </header>

      <FormNotice tone="info" title="Temporary preview record">
        Category details are held in memory only. Reloading this tab restores
        the original fictional catalogue.
      </FormNotice>

      <div className="grid gap-5 xl:grid-cols-2">
        <section
          aria-labelledby="category-image-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="category-image-heading"
              className="text-base font-semibold text-ink-900"
            >
              Image
            </h2>
            <FictionalDataBadge label="LOCAL PLACEHOLDER" />
          </div>
          <div className="mt-5 max-w-sm">
            <ProductImage
              optionId={category.imageOptionId}
              label={`${category.name} category preview`}
              size="lg"
            />
          </div>
        </section>

        <section
          aria-labelledby="category-information-heading"
          className="admin-card p-4 sm:p-5"
        >
          <h2
            id="category-information-heading"
            className="text-base font-semibold text-ink-900"
          >
            Category information
          </h2>
          <p className="mt-2 text-[13px] leading-6 text-ink-700">
            {category.description}
          </p>
          <dl className="mt-5 grid gap-3">
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-xs font-medium leading-5 text-ink-500">
                Category ID
              </dt>
              <dd className="mt-0.5 text-[13px] font-medium text-ink-900">
                {category.id}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-xs font-medium leading-5 text-ink-500">
                Slug
              </dt>
              <dd className="mt-0.5 text-[13px] font-medium text-ink-900">
                {category.slug}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-xs font-medium leading-5 text-ink-500">
                Preview products
              </dt>
              <dd className="mt-0.5 text-[13px] font-medium text-ink-900">
                {countPreviewProductsForCategory(category.name, products)}{" "}
                fictional products
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section
        aria-labelledby="category-products-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="category-products-heading"
              className="text-base font-semibold text-ink-900"
            >
              Related fictional products
            </h2>
            <p className="mt-1 text-xs leading-5 text-ink-500">
              Derived from the admin product preview by exact category name. No
              category record was queried.
            </p>
          </div>
          <FictionalDataBadge label="FICTIONAL ROWS" />
        </div>
        <div className="mt-4">
          {relatedProducts.length ? (
            // Uses the product id as the stable React row key.
            <DataTable
              caption={`Fictional products associated with ${category.name}`}
              columns={relatedColumns}
              rows={relatedProducts}
              getRowKey={(row) => row.id}
              scrollLabel="Related fictional products table, horizontally scrollable"
            />
          ) : (
            <EmptyState
              title="No related fictional products"
              description="This category has no products in the current in-memory preview."
            />
          )}
        </div>
      </section>

      <section
        aria-labelledby="category-preview-heading"
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="category-preview-heading"
            className="text-base font-semibold text-ink-900"
          >
            Preview metadata
          </h2>
          <FictionalDataBadge label="NO AUDIT EVENT" />
        </div>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium leading-5 text-ink-500">
              Preview source
            </dt>
            <dd className="mt-0.5 text-[13px] font-medium text-ink-900">
              Local in-memory state
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium leading-5 text-ink-500">
              Persistence
            </dt>
            <dd className="mt-0.5 text-[13px] font-medium text-ink-900">
              Resets on reload
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium leading-5 text-ink-500">
              Approval workflow
            </dt>
            <dd className="mt-0.5 text-[13px] font-medium text-ink-900">
              Not implemented
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-xs font-medium leading-5 text-ink-500">
              Backend record
            </dt>
            <dd className="mt-0.5 text-[13px] font-medium text-ink-900">
              None
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
