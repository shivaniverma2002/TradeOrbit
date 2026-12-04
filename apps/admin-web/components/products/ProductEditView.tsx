"use client";

import { useState } from "react";
import Link from "next/link";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { ErrorState } from "@/components/admin/states";
import { FormNotice } from "@/components/common/FormNotice";
import type { ProductInput } from "@/lib/admin/product-preview-data";
import { ProductForm } from "./ProductForm";
import { useProductPreview } from "./ProductPreviewContext";

const primaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-brand-600 bg-brand-600 px-3.5 text-[13px] font-semibold text-white transition hover:bg-brand-700";

const textActionClass = "font-medium text-brand-700 hover:text-brand-900";

/**
 * FUNCTION: ProductEditView
 *
 * PURPOSE:
 * Renders the edit screen for one fictional product and applies changes to local preview state.
 *
 * INPUT:
 * - id: string; the product ID supplied by the dynamic edit route. The props object is `Readonly`.
 *
 * HOW IT WORKS:
 * 1. Reads `getProduct` and `updateProduct` from `useProductPreview()`.
 * 2. Looks up the product by `id` and renders a not-found state if it is absent.
 * 3. Keeps an `updated` boolean in local state to control the success notice.
 * 4. Shows the banner, heading, fictional-data badge, and a link back to products.
 * 5. Renders `ProductForm` in `mode="edit"` with the current product as `initial`.
 *
 * OUTPUT:
 * A client-rendered edit page, a not-found state, or a success notice after a local update.
 *
 * USED IN:
 * The `/preview/catalogue/products/[id]/edit` route renders this view.
 *
 * IMPORTANT NOTES:
 * - Client component.
 * - `ProductForm` owns the editable field state; the `updated` flag only controls feedback.
 * - Edits mutate in-memory preview state for this browser tab and reset on reload.
 * - No backend request, upload, or persisted catalogue write occurs.
 */
export function ProductEditView({ id }: Readonly<{ id: string }>) {
  const { getProduct, updateProduct } = useProductPreview();
  const product = getProduct(id);
  const [updated, setUpdated] = useState(false);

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

  /**
   * FUNCTION: handleSubmit
   *
   * PURPOSE:
   * Applies validated form values to the preview product currently being edited.
   *
   * INPUT:
   * - input: ProductInput; the trimmed, typed values produced by ProductForm.
   *
   * HOW IT WORKS:
   * 1. Calls `updateProduct(id, input)` from the shared preview context.
   * 2. Converts the returned product, or `undefined` for a missing record, to a boolean.
   * 3. Stores that boolean in `updated` so the success notice appears only when an update succeeded.
   *
   * OUTPUT:
   * `void`; the visible result is the local success notice when a matching product was updated.
   *
   * USED IN:
   * Passed as `onSubmit` to `ProductForm` in edit mode.
   *
   * IMPORTANT NOTES:
   * - The form validates values before this handler runs.
   * - `id` comes from the route, while field values come from local form state.
   * - No backend persistence occurs.
   */
  function handleSubmit(input: ProductInput) {
    const result = updateProduct(id, input);
    setUpdated(Boolean(result));
  }

  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Catalogue / Products</p>
          <h1 id="edit-product-heading" className="admin-page-title mt-1.5">
            Edit fictional product
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Editing {product.name}. All changes are temporary preview changes in
            this browser tab only.
          </p>
        </div>
        <FictionalDataBadge label="TEMPORARY PREVIEW" />
      </header>

      {updated ? (
        <FormNotice tone="success" title="Fictional changes applied locally">
          <p>
            This tab now shows the updated preview values. No backend request
            was made and the change resets on reload.
          </p>
          <Link
            href={`/preview/catalogue/products/${id}`}
            className={`mt-2 inline-flex text-[13px] ${textActionClass}`}
          >
            View updated fictional product
          </Link>
        </FormNotice>
      ) : null}

      <ProductForm mode="edit" initial={product} onSubmit={handleSubmit} />
    </div>
  );
}
