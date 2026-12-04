"use client";

import { useState } from "react";
import Link from "next/link";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { FormNotice } from "@/components/common/FormNotice";
import type { CategoryInput } from "@/lib/admin/category-preview-data";
import { CategoryForm } from "./CategoryForm";
import { useCategoryPreview } from "./CategoryPreviewContext";

const textActionClass = "font-medium text-brand-700 hover:text-brand-900";

/**
 * FUNCTION: CategoryAddView
 *
 * PURPOSE:
 * Hosts the "add category" screen that collects fictional category fields and
 * reports the locally created record.
 *
 * INPUT:
 * None — the component takes no props.
 *
 * HOW IT WORKS:
 * 1. Reads `addCategory` from the category preview context and keeps the last created id/name in local state.
 * 2. Renders the preview banner, page header and a success notice when a category has been created.
 * 3. Passes `handleSubmit` to `CategoryForm` in "add" mode so validated input flows into the preview context.
 *
 * OUTPUT:
 * The add-category page UI with an optional confirmation notice and link to the new category's details view.
 *
 * USED IN:
 * The `/preview/catalogue/categories/new` page.
 *
 * IMPORTANT NOTES:
 * Client component. The created category lives only in browser memory and resets on reload; no backend request, upload or persistence occurs.
 */
export function CategoryAddView() {
  const { addCategory } = useCategoryPreview();
  const [created, setCreated] = useState<Readonly<{
    id: string;
    name: string;
  }> | null>(null);

  /**
   * FUNCTION: handleSubmit
   *
   * PURPOSE:
   * Adds validated form input to the in-memory category preview and records a success summary.
   *
   * INPUT:
   * - input: CategoryInput — the trimmed name, slug, description and image option from CategoryForm.
   *
   * HOW IT WORKS:
   * 1. Calls `addCategory(input)` to create and store a new category in the preview context.
   * 2. Stores the returned record's `id` and `name` in local state for the confirmation notice.
   *
   * OUTPUT:
   * Nothing; it updates the context state and this component's `created` state.
   *
   * USED IN:
   * The `onSubmit` prop of `CategoryForm` in "add" mode.
   *
   * IMPORTANT NOTES:
   * This is a preview-only action: no API call or database write is made, and the notice disappears on reload.
   */
  function handleSubmit(input: CategoryInput) {
    const category = addCategory(input);
    setCreated({ id: category.id, name: category.name });
  }

  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Catalogue / Categories</p>
          <h1 id="add-category-heading" className="admin-page-title mt-1.5">
            Add fictional category
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            This form creates a temporary in-memory category. It is not saved,
            published or sent to any backend.
          </p>
        </div>
        <FictionalDataBadge label="TEMPORARY PREVIEW" />
      </header>

      {created ? (
        <FormNotice tone="success" title="Fictional category added locally">
          <p>
            {created.name} now appears in this tab&apos;s preview state. No
            backend request was made and the change resets on reload.
          </p>
          <Link
            href={`/preview/catalogue/categories/${created.id}`}
            className={`mt-2 inline-flex text-[13px] ${textActionClass}`}
          >
            View fictional category details
          </Link>
        </FormNotice>
      ) : null}

      <CategoryForm mode="add" onSubmit={handleSubmit} />
    </div>
  );
}
