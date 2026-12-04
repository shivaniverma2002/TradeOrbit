"use client";

import { useState } from "react";
import Link from "next/link";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { ErrorState } from "@/components/admin/states";
import { FormNotice } from "@/components/common/FormNotice";
import type { CategoryInput } from "@/lib/admin/category-preview-data";
import { CategoryForm } from "./CategoryForm";
import { useCategoryPreview } from "./CategoryPreviewContext";

const primaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-brand-600 bg-brand-600 px-3.5 text-[13px] font-semibold text-white transition hover:bg-brand-700";

const textActionClass = "font-medium text-brand-700 hover:text-brand-900";

/**
 * FUNCTION: CategoryEditView
 *
 * PURPOSE:
 * Hosts the edit screen for the category selected in the listing and reports
 * whether its locally applied changes succeeded.
 *
 * INPUT:
 * - id: string — the preview route id used to look up the selected category.
 *
 * HOW IT WORKS:
 * 1. Reads `getCategory` and `updateCategory` from the category preview context and keeps a local `updated` flag.
 * 2. Looks up the category by id; if absent, renders a local not-found error panel with a link back to the listing.
 * 3. Passes the found category as `initial` and `handleSubmit` to `CategoryForm` in "edit" mode.
 * 4. Shows a success notice with a link to the updated detail view when a save succeeds.
 *
 * OUTPUT:
 * The edit-category page UI, or a not-found panel when the id has no matching category.
 *
 * USED IN:
 * The `/preview/catalogue/categories/[id]/edit` page; the listing's Edit links and detail view's edit link supply `id`.
 *
 * IMPORTANT NOTES:
 * Client component. Edits only change browser in-memory state, are not sent to a backend, and reset on reload.
 */
export function CategoryEditView({ id }: Readonly<{ id: string }>) {
  const { getCategory, updateCategory } = useCategoryPreview();
  const category = getCategory(id);
  const [updated, setUpdated] = useState(false);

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

  /**
   * FUNCTION: handleSubmit
   *
   * PURPOSE:
   * Applies validated form edits to the selected category in the preview context.
   *
   * INPUT:
   * - input: CategoryInput — the trimmed field values emitted by CategoryForm.
   *
   * HOW IT WORKS:
   * 1. Calls `updateCategory(id, input)`, which returns the updated record or `undefined` if the id is missing.
   * 2. Converts that result to a boolean and stores it in the local `updated` state for the success notice.
   *
   * OUTPUT:
   * Nothing; it updates context state and the local `updated` flag.
   *
   * USED IN:
   * The `onSubmit` prop of `CategoryForm` in "edit" mode.
   *
   * IMPORTANT NOTES:
   * Preview-only write: no API call, no persistence, and changes are discarded on reload.
   */
  function handleSubmit(input: CategoryInput) {
    const result = updateCategory(id, input);
    setUpdated(Boolean(result));
  }

  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Catalogue / Categories</p>
          <h1 id="edit-category-heading" className="admin-page-title mt-1.5">
            Edit fictional category
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Editing {category.name}. All changes are temporary preview changes
            in this browser tab only.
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
            href={`/preview/catalogue/categories/${id}`}
            className={`mt-2 inline-flex text-[13px] ${textActionClass}`}
          >
            View updated fictional category
          </Link>
        </FormNotice>
      ) : null}

      <CategoryForm mode="edit" initial={category} onSubmit={handleSubmit} />
    </div>
  );
}
