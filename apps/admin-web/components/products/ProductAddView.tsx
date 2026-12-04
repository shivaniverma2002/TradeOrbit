"use client";

import { useState } from "react";
import Link from "next/link";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { FormNotice } from "@/components/common/FormNotice";
import type { ProductInput } from "@/lib/admin/product-preview-data";
import { ProductForm } from "./ProductForm";
import { useProductPreview } from "./ProductPreviewContext";

const textActionClass = "font-medium text-brand-700 hover:text-brand-900";

/**
 * FUNCTION: ProductAddView
 *
 * PURPOSE:
 * Renders the fictional product creation screen and connects the shared form to in-memory preview state.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. Reads `addProduct` from `useProductPreview()`.
 * 2. Keeps the most recently created product's `id` and `name` in local `created` state.
 * 3. Shows `PreviewBanner`, the page heading, a fictional-data badge, and a success notice when `created` is set.
 * 4. Passes `mode="add"` and `handleSubmit` to `ProductForm`.
 *
 * OUTPUT:
 * A client-rendered page containing the add form and, after submission, a link to the new fictional product's details.
 *
 * USED IN:
 * The `/preview/catalogue/products/new` route renders this view.
 *
 * IMPORTANT NOTES:
 * - Client component.
 * - `created` is a `Readonly` local state record, so the component treats it as immutable.
 * - The created product exists only in this browser tab's preview context and resets on reload.
 * - No backend request, upload, or persisted catalogue write occurs.
 */
export function ProductAddView() {
  const { addProduct } = useProductPreview();
  const [created, setCreated] = useState<Readonly<{
    id: string;
    name: string;
  }> | null>(null);

  /**
   * FUNCTION: handleSubmit
   *
   * PURPOSE:
   * Receives validated form values and adds them as a temporary preview product.
   *
   * INPUT:
   * - input: ProductInput; the trimmed, typed values produced by ProductForm.
   *
   * HOW IT WORKS:
   * 1. Calls `addProduct(input)` from the shared preview context.
   * 2. Copies the returned product's `id` and `name` into `created` state.
   * 3. Setting `created` reveals the success notice and details-page link.
   *
   * OUTPUT:
   * `void`; the visible result is the local success notice.
   *
   * USED IN:
   * Passed as `onSubmit` to `ProductForm` in add mode.
   *
   * IMPORTANT NOTES:
   * - Updating local state is the only side effect.
   * - The form validates values before this handler runs.
   * - No backend persistence occurs.
   */
  function handleSubmit(input: ProductInput) {
    const product = addProduct(input);
    setCreated({ id: product.id, name: product.name });
  }

  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Catalogue / Products</p>
          <h1 id="add-product-heading" className="admin-page-title mt-1.5">
            Add fictional product
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            This form creates a temporary in-memory product. It is not saved,
            published or sent to any backend.
          </p>
        </div>
        <FictionalDataBadge label="TEMPORARY PREVIEW" />
      </header>

      {created ? (
        <FormNotice tone="success" title="Fictional product added locally">
          <p>
            {created.name} now appears in this tab&apos;s preview state. No
            backend request was made and the change resets on reload.
          </p>
          <Link
            href={`/preview/catalogue/products/${created.id}`}
            className={`mt-2 inline-flex text-[13px] ${textActionClass}`}
          >
            View fictional product details
          </Link>
        </FormNotice>
      ) : null}

      <ProductForm mode="add" onSubmit={handleSubmit} />
    </div>
  );
}
