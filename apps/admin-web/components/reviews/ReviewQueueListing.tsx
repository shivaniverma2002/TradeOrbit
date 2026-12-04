"use client";

import { useId, useMemo, useState } from "react";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { FilterBar } from "@/components/admin/FilterBar";
import { Pagination } from "@/components/admin/Pagination";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/admin/states";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { FormNotice } from "@/components/common/FormNotice";
import {
  INITIAL_REVIEWS,
  REVIEW_PREVIEW_VALUES,
  type Review,
} from "@/lib/admin/review-preview-data";

const pageSize = 4;

const sortOptions = [
  { value: "id-asc", label: "Review ID A–Z" },
  { value: "id-desc", label: "Review ID Z–A" },
  { value: "product-asc", label: "Product ID A–Z" },
  { value: "vendor-asc", label: "Vendor ID A–Z" },
  { value: "customer-asc", label: "Customer profile ID A–Z" },
  { value: "title-asc", label: "Review title A–Z" },
] as const;

const stateOptions = [
  { value: "data", label: "Fictional data" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
] as const;

type PreviewState = (typeof stateOptions)[number]["value"];

const controlClass = "admin-control h-10";

const columns: readonly DataTableColumn<Review>[] = [
  {
    // Renders the fictional review id and title for this row.
    id: "review",
    header: "Review / title",

    render: (row) => (
      <div className="min-w-[11rem]">
        <p className="font-semibold text-ink-900">{row.id}</p>
        <p className="mt-0.5 text-xs text-ink-500">{row.title}</p>
      </div>
    ),
  },
  {
    // Lists the fictional product, vendor and customer-profile ids for this row.
    id: "identifiers",
    header: "Associated identifiers",
    className: "max-w-[15rem]",

    render: (row) => (
      <div>
        <p>Product: {row.productId}</p>
        <p className="mt-0.5 text-xs text-ink-500">Vendor: {row.vendorId}</p>
        <p className="mt-0.5 text-xs text-ink-500">
          Customer profile: {row.customerProfileId}
        </p>
      </div>
    ),
  },
  {
    // Shows this row's fictional review body without editing it.
    id: "body",
    header: "Review body",
    className: "max-w-[20rem]",

    render: (row) => <span className="text-ink-700">{row.body}</span>,
  },
  {
    /**
     * FUNCTION: render (unresolved fields column)
     *
     * PURPOSE:
     * Surfaces the review decisions that are still unresolved by displaying
     * placeholders instead of inventing moderation values.
     *
     * INPUT:
     * - None.
     *
     * HOW IT WORKS:
     * 1. Reads the constant strings from `REVIEW_PREVIEW_VALUES`.
     * 2. Prints rating, moderation status, moderation reason and report/flag
     *    labels together in one cell.
     *
     * OUTPUT:
     * A short stack of TBD labels beneath the "Unresolved fields" header.
     *
     * USED IN:
     * Called by `DataTable` once for every row of the fictional review queue.
     *
     * IMPORTANT NOTES:
     * - TBD text is explicitly not an approved value.
     * - No rating, publication, moderation or reporting rule is applied, and no
     *   approve/reject action is performed.
     */
    id: "unresolved",
    header: "Unresolved fields",
    className: "max-w-[17rem]",

    render: () => (
      <div>
        <p>Rating: {REVIEW_PREVIEW_VALUES.rating}</p>
        <p className="mt-0.5 text-xs text-ink-500">
          Moderation status: {REVIEW_PREVIEW_VALUES.moderationStatus}
        </p>
        <p className="mt-0.5 text-xs text-ink-500">
          Moderation reason: {REVIEW_PREVIEW_VALUES.moderationReason}
        </p>
        <p className="mt-0.5 text-xs text-ink-500">
          Report / flag: {REVIEW_PREVIEW_VALUES.reportIndicator}
        </p>
      </div>
    ),
  },
];

/**
 * FUNCTION: ReviewQueueListing
 *
 * PURPOSE:
 * Renders the read-only admin review moderation queue as a local preview of
 * fictional review records.
 *
 * INPUT:
 * - None.
 *
 * HOW IT WORKS:
 * 1. Creates a stable `id` with `useId` for accessible control/heading wiring.
 * 2. Keeps search text, sort key, preview state and current page in React state.
 * 3. Derives filtered, sorted rows and the current page slice from the static
 *    `INITIAL_REVIEWS` array; no request or mutation occurs.
 * 4. Shows a loading/error/empty specimen when requested, otherwise the table.
 *
 * OUTPUT:
 * The review preview page: banner, explanatory notice, filters, review table
 * and pagination, or one of the selected state specimens.
 *
 * USED IN:
 * Rendered by the `/preview/moderation/reviews` route.
 *
 * IMPORTANT NOTES:
 * - Client component; search, sorting and pagination are local-only.
 * - Ratings, moderation status/reason and report details are unresolved TBD
 *   placeholders, not approved values.
 * - Approve/reject actions are not performed: no moderation decision rules,
 *   workflow actions or backend endpoint are defined for this preview.
 */
export function ReviewQueueListing() {
  const id = useId();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<string>("id-asc");
  const [previewState, setPreviewState] = useState<PreviewState>("data");
  const [page, setPage] = useState(1);

  /**
   * FUNCTION: filteredReviews memo callback
   *
   * PURPOSE:
   * Computes the visible fictional reviews from the current search and sort.
   *
   * INPUT:
   * - None; closes over `search` and `sort` state.
   *
   * HOW IT WORKS:
   * 1. Normalizes the search text by trimming and lowercasing it.
   * 2. Filters `INITIAL_REVIEWS` by identifiers, then copies the matches.
   * 3. Sorts that copy with `localeCompare` using the selected sort option and
   *    falls back to ascending review id.
   *
   * OUTPUT:
   * A new readonly-ordered array of matching `Review` records.
   *
   * USED IN:
   * Drives the result count, pagination bounds and the rows passed to `DataTable`.
   *
   * IMPORTANT NOTES:
   * - Recomputes only when `search` or `sort` changes; paging does not re-filter.
   * - No backend search, sorting or database query is performed.
   */
  const filteredReviews = useMemo(() => {
    const query = search.trim().toLowerCase();

    /**
     * FUNCTION: filter callback (filteredReviews)
     *
     * PURPOSE:
     * Keeps fictional reviews whose identifiers contain the search text.
     *
     * INPUT:
     * - review: Review — one record from `INITIAL_REVIEWS`.
     *
     * HOW IT WORKS:
     * 1. Returns true for every row when the query is empty.
     * 2. Otherwise checks review, product, vendor and customer-profile ids for a
     *    case-insensitive substring match.
     *
     * OUTPUT:
     * Boolean: whether the review remains in the result set.
     *
     * USED IN:
     * Supplies the `matches` array consumed by the sort step.
     *
     * IMPORTANT NOTES:
     * - Only id fields are searched; title and body are excluded.
     * - This is local filtering of fictional in-memory records only.
     */
    const matches = INITIAL_REVIEWS.filter((review) =>
      !query
        ? true
        : [
            review.id,
            review.productId,
            review.vendorId,
            review.customerProfileId,
            // Checks each searchable id for a case-insensitive substring match.
          ].some((value) => value.toLowerCase().includes(query)),
    );

    /**
     * FUNCTION: sort callback (filteredReviews)
     *
     * PURPOSE:
     * Orders the matching fictional reviews by the selected sort option.
     *
     * INPUT:
     * - a: Review — first row being compared.
     * - b: Review — second row being compared.
     *
     * HOW IT WORKS:
     * 1. Switches on the `sort` state value.
     * 2. Compares ids, product id, vendor id, customer-profile id or title with
     *    `localeCompare`; the descending id case reverses the operands.
     * 3. Defaults to ascending review id for any unrecognized value.
     *
     * OUTPUT:
     * Negative, zero or positive number for `Array.prototype.sort`.
     *
     * USED IN:
     * Produces `filteredReviews`, which is then sliced into `pageRows`.
     *
     * IMPORTANT NOTES:
     * - Sorting is in-memory only; no server-side ordering is requested.
     */
    return [...matches].sort((a, b) => {
      switch (sort) {
        case "id-desc":
          return b.id.localeCompare(a.id);
        case "product-asc":
          return a.productId.localeCompare(b.productId);
        case "vendor-asc":
          return a.vendorId.localeCompare(b.vendorId);
        case "customer-asc":
          return a.customerProfileId.localeCompare(b.customerProfileId);
        case "title-asc":
          return a.title.localeCompare(b.title);
        default:
          return a.id.localeCompare(b.id);
      }
    });
  }, [search, sort]);

  // // Pairs the fictional review id with its title; neither resolves to real data.
  // // Lists fictional product, vendor and customer-profile ids for orientation only.
  // // Shows the fictional body text verbatim; nothing here edits review content.
  const totalPages = Math.max(1, Math.ceil(filteredReviews.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = filteredReviews.slice(startIndex, startIndex + pageSize);
  const resultLabel = filteredReviews.length
    ? `Showing ${startIndex + 1}–${startIndex + pageRows.length} of ${filteredReviews.length} fictional reviews`
    : "No fictional reviews match the current filters";

  /**
   * FUNCTION: resetFilters
   *
   * PURPOSE:
   * Restores every local preview control to its initial value.
   *
   * INPUT:
   * - None.
   *
   * HOW IT WORKS:
   * 1. Clears the search query.
   * 2. Resets sorting to ascending review id and preview state to "data".
   * 3. Returns pagination to page 1.
   *
   * OUTPUT:
   * No return value; the next render shows the unfiltered fictional rows.
   *
   * USED IN:
   * Wired to the "Reset filters" button in the review filter bar.
   *
   * IMPORTANT NOTES:
   * - Resets UI state only; no stored or backend data is changed.
   */
  function resetFilters() {
    setSearch("");
    setSort("id-asc");
    setPreviewState("data");
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Moderation</p>
          <h1 id="reviews-heading" className="admin-page-title mt-1.5">
            Review moderation
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Read-only fictional review queue preview. Search, sorting and
            pagination change local in-memory state only. No real reviewer data,
            ratings, moderation decisions, report details or workflow actions
            are represented.
          </p>
        </div>
        <FictionalDataBadge label="ALL VALUES FICTIONAL" />
      </header>

      <FormNotice tone="info" title="Unresolved review decisions">
        Rating scale, publication and visibility rules, moderation status
        taxonomy, moderation reason codes, report/flag details and reviewer
        privacy display rules are unresolved. TBD text is not an approved value.
        No detail view, response, report action, media control, backend request
        or permission change is implemented.
      </FormNotice>

      <FilterBar
        heading="Review filters"
        headingId={`${id}-filters-heading`}
        description="All filters run against fictional in-memory review records only."
      >
        <div className="grid w-full gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div>
            <label htmlFor={`${id}-search`} className="admin-label">
              Search
            </label>

            {/**
             * FUNCTION: Search input onChange handler
             *
             * PURPOSE:
             * Stores the typed query and returns the preview to page 1.
             *
             * INPUT:
             * - event: ChangeEvent<HTMLInputElement> — the search field change.
             *
             * HOW IT WORKS:
             * 1. Writes the input value into `search` state.
             * 2. Resets `page` to 1 so results start at the beginning.
             *
             * OUTPUT:
             * No return value; the memo recomputes and the table re-renders.
             *
             * USED IN:
             * The "Search" control of the review filter bar.
             *
             * IMPORTANT NOTES:
             * - Matches only fictional in-memory identifiers; no request is sent.
             * - No review data or moderation decision is changed.
             */}
            <input
              id={`${id}-search`}
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Review, product, vendor or customer profile ID"
              className={controlClass}
            />
          </div>
          <div>
            <label htmlFor={`${id}-sort`} className="admin-label">
              Sort
            </label>

            {/* Selecting a sort key changes local row order, not backend data. */}
            <select
              id={`${id}-sort`}
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className={controlClass}
            >
              {/* Renders one option for each supported local sort key. */}
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-state`} className="admin-label">
              Preview state
            </label>

            {/* Casts the chosen value to PreviewState to swap in a local specimen. */}
            <select
              id={`${id}-state`}
              value={previewState}
              onChange={(event) =>
                setPreviewState(event.target.value as PreviewState)
              }
              className={controlClass}
            >
              {/* Renders data/loading/empty/error layout choices. */}
              {stateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-9 items-center rounded-lg border border-steel-200 bg-steel-50 px-3 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900"
          >
            Reset filters
          </button>
        </div>
      </FilterBar>

      {previewState === "loading" ? (
        <LoadingState label="Loading fictional review rows" />
      ) : previewState === "error" ? (
        <ErrorState
          title="Fictional review list could not be rendered"
          description="This is a local state specimen. No request failed and no review changed."
        />
      ) : previewState === "empty" ? (
        <EmptyState
          title="No fictional reviews are displayed"
          description="This specimen shows the empty layout without querying a backend."
        />
      ) : (
        <section
          aria-labelledby="review-table-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="review-table-heading"
              className="text-base font-semibold text-ink-900"
            >
              Review queue
            </h2>
            <FictionalDataBadge label="FICTIONAL ROWS" />
          </div>
          <div className="mt-4">
            {/* Uses each fictional review id as the stable table row key. */}
            {filteredReviews.length ? (
              <DataTable
                caption="Fictional review moderation rows"
                columns={columns}
                rows={pageRows}
                getRowKey={(row) => row.id}
                scrollLabel="Fictional reviews table, horizontally scrollable"
              />
            ) : (
              <EmptyState
                title="No fictional reviews match these filters"
                description="Adjust the local search or sort controls."
              />
            )}
          </div>
          <div className="mt-4">
            {/* Next handler clamps the local page to the computed total. */}
            {/* Previous handler clamps the local page to at least 1. */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPrevious={() => setPage(Math.max(1, currentPage - 1))}
              onNext={() => setPage(Math.min(totalPages, currentPage + 1))}
              resultLabel={resultLabel}
            />
          </div>
        </section>
      )}
    </div>
  );
}
