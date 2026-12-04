"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { FilterBar } from "@/components/admin/FilterBar";
import { Pagination } from "@/components/admin/Pagination";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/admin/states";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { FormNotice } from "@/components/common/FormNotice";
import { useVendorPreview } from "./VendorPreviewContext";
import {
  getVendorDocumentLabel,
  getVendorIndicatorLabel,
  PRODUCT_COUNT_PREVIEW_NOTE,
  VENDOR_INDICATOR_OPTIONS,
  type Vendor,
} from "@/lib/admin/vendor-preview-data";

const pageSize = 4;

const sortOptions = [
  { value: "recent", label: "Registered newest first" },
  { value: "oldest", label: "Registered oldest first" },
  { value: "name-asc", label: "Store name A–Z" },
  { value: "name-desc", label: "Store name Z–A" },
  { value: "id-asc", label: "Vendor identifier A–Z" },
] as const;

const documentOptions = [
  { value: "all", label: "All document indicators" },
  { value: "present", label: "Document records indicated" },
  { value: "none", label: "No document records indicated" },
] as const;

const stateOptions = [
  { value: "data", label: "Fictional data" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
] as const;

type PreviewState = (typeof stateOptions)[number]["value"];

const controlClass = "admin-control h-10";

const columns: readonly DataTableColumn<Vendor>[] = [
  {
    /**
     * FUNCTION: render (vendor / store column)
     *
     * PURPOSE:
     * Shows the fictional store name as a link that selects the vendor for detail.
     *
     * INPUT:
     * - row: Vendor — the fictional record represented by this table row.
     *
     * HOW IT WORKS:
     * 1. Builds a link to `/preview/vendors/${row.id}` using the preview id.
     * 2. Labels it with `storeProfile.displayName`, a documented preview field.
     * 3. Adds the trade name beneath as secondary text.
     *
     * OUTPUT:
     * A linked store name with its fictional trade name.
     *
     * USED IN:
     * Rendered by `DataTable` as the first cell of each vendor row.
     *
     * IMPORTANT NOTES:
     * - Selection is navigation only; `VendorDetailsView` resolves the id from
     *   the shared in-memory context, not from a backend record.
     * - No vendor data is modified by clicking the link.
     */
    id: "vendor",
    header: "Vendor / store",

    render: (row) => (
      <div className="min-w-[12rem]">
        <Link
          href={`/preview/vendors/${row.id}`}
          className="font-medium text-ink-900 hover:text-brand-700"
        >
          {row.storeProfile.displayName}
        </Link>
        <p className="mt-0.5 text-xs text-ink-500">{row.tradeName}</p>
      </div>
    ),
  },
  {
    // Shows this row's fictional vendor id for preview reference.
    id: "identifier",
    header: "Vendor identifier",

    render: (row) => <span className="text-xs text-ink-500">{row.id}</span>,
  },
  {
    // Displays only the public contact label; private contact data is withheld.
    id: "contact",
    header: "Public storefront contact",

    render: (row) => (
      <span className="break-words text-ink-900">
        {row.storeProfile.publicContactLabel}
      </span>
    ),
  },
  {
    // Combines the preview-created date label with the fictional checklist indicator.
    id: "registration",
    header: "Registration / onboarding",
    className: "max-w-[15rem]",

    render: (row) => (
      <div>
        <p className="whitespace-nowrap text-ink-700">{row.createdAtLabel}</p>
        <p className="mt-0.5 text-xs leading-5 text-ink-500">
          Checklist: {getVendorIndicatorLabel(row.onboardingChecklistIndicator)}
        </p>
      </div>
    ),
  },
  {
    // Renders the fictional verification indicator as a labelled status badge.
    id: "verification",
    header: "Verification indicator",

    render: (row) => (
      <StatusBadge>
        {getVendorIndicatorLabel(row.verificationIndicator)}
      </StatusBadge>
    ),
  },
  {
    // Converts the fictional document count into a withheld-type label.
    id: "documents",
    header: "Document indicator",
    className: "max-w-xs",

    render: (row) => (
      <StatusBadge>
        {getVendorDocumentLabel(row.documentRecordCount)}
      </StatusBadge>
    ),
  },
  {
    // Static placeholder: no reliable vendor-product relationship is derived.
    id: "products",
    header: "Product count",

    render: () => <span className="text-ink-500">Not derived</span>,
  },
  {
    /**
     * FUNCTION: render (actions column)
     *
     * PURPOSE:
     * Offers a "View" link that opens the selected fictional vendor's detail page.
     *
     * INPUT:
     * - row: Vendor — the fictional record represented by this table row.
     *
     * HOW IT WORKS:
     * 1. Builds the same `/preview/vendors/${row.id}` route used by the store link.
     * 2. Renders it as a "View" link in the actions cell.
     *
     * OUTPUT:
     * A link that selects the vendor and renders its detail preview.
     *
     * USED IN:
     * Rendered by `DataTable` as the last cell of each vendor row.
     *
     * IMPORTANT NOTES:
     * - This is the only row action; no approve, reject, suspend or edit action
     *   is implemented for vendor workflow states.
     * - Navigation resolves fictional context data only.
     */
    id: "actions",
    header: "Actions",

    render: (row) => (
      <Link
        href={`/preview/vendors/${row.id}`}
        className="font-medium text-brand-700 hover:text-brand-900"
      >
        View
      </Link>
    ),
  },
];

/**
 * FUNCTION: VendorsListing
 *
 * PURPOSE:
 * Renders the fictional vendor-management queue with local search, indicator
 * filters, sorting and pagination.
 *
 * INPUT:
 * - None.
 *
 * HOW IT WORKS:
 * 1. Gets `vendors` from shared preview context and a stable `useId` for labels.
 * 2. Keeps search, verification, onboarding, document, sort, preview-state and
 *    page values in local state.
 * 3. Derives filtered, sorted rows and a page slice from context data.
 * 4. Shows a loading/error/empty specimen when selected, otherwise the table.
 *
 * OUTPUT:
 * The vendor queue preview page with filter bar, table and pagination.
 *
 * USED IN:
 * Rendered by the `/preview/vendors` route; rows link to detail previews.
 *
 * IMPORTANT NOTES:
 * - Client component; all queue operations are local-only over fictional data.
 * - Only documented indicator/document fields are filtered; approval,
 *   suspension, commission, payout, SLA and role-to-route rules are absent.
 * - Sensitive fields are withheld and product counts are not derived.
 */
export function VendorsListing() {
  const id = useId();
  const { vendors } = useVendorPreview();
  const [search, setSearch] = useState("");
  const [verification, setVerification] = useState("all");
  const [onboarding, setOnboarding] = useState("all");
  const [documents, setDocuments] = useState("all");
  const [sort, setSort] = useState<string>("recent");
  const [previewState, setPreviewState] = useState<PreviewState>("data");
  const [page, setPage] = useState(1);

  /**
   * FUNCTION: filteredVendors memo callback
   *
   * PURPOSE:
   * Computes the visible fictional vendors from search, filters and sort.
   *
   * INPUT:
   * - None; closes over `vendors`, `search`, `verification`, `onboarding`,
   *   `documents` and `sort`.
   *
   * HOW IT WORKS:
   * 1. Normalizes the search text by trimming and lowercasing it.
   * 2. Filters shared context vendors by identifiers, store fields, indicator
   *    selections and document-count presence.
   * 3. Copies the matches and sorts by date, store name or id.
   *
   * OUTPUT:
   * A new array of matching `Vendor` records in the chosen order.
   *
   * USED IN:
   * Drives the result label, pagination bounds and rows passed to `DataTable`.
   *
   * IMPORTANT NOTES:
   * - Recomputes only when a search/filter/sort dependency changes.
   * - All work is in-memory; no backend query, queue service or mutation runs.
   */
  const filteredVendors = useMemo(() => {
    const query = search.trim().toLowerCase();

    /**
     * FUNCTION: filter callback (filteredVendors)
     *
     * PURPOSE:
     * Applies every local vendor-queue filter to one fictional vendor.
     *
     * INPUT:
     * - vendor: Vendor — one record from the shared preview context.
     *
     * HOW IT WORKS:
     * 1. Matches the query against id, trade name, store name, slug and public
     *    contact label; an empty query matches all rows.
     * 2. Checks verification and onboarding indicators, where `"all"` disables
     *    the respective filter.
     * 3. Checks document count presence for `"present"` or `"none"`.
     * 4. Returns true only when every condition passes.
     *
     * OUTPUT:
     * Boolean: whether the vendor remains in the queue.
     *
     * USED IN:
     * Supplies the `matches` array consumed by the sort step.
     *
     * IMPORTANT NOTES:
     * - Indicator values are fictional labels, not verified workflow states.
     * - Document filtering uses only a count; types and files are not exposed.
     */
    const matches = vendors.filter((vendor) => {
      const matchesQuery =
        !query ||
        vendor.id.toLowerCase().includes(query) ||
        vendor.tradeName.toLowerCase().includes(query) ||
        vendor.storeProfile.displayName.toLowerCase().includes(query) ||
        vendor.storeProfile.slug.toLowerCase().includes(query) ||
        vendor.storeProfile.publicContactLabel.toLowerCase().includes(query);
      const matchesVerification =
        verification === "all" || vendor.verificationIndicator === verification;
      const matchesOnboarding =
        onboarding === "all" ||
        vendor.onboardingChecklistIndicator === onboarding;
      const matchesDocuments =
        documents === "all" ||
        (documents === "present" && vendor.documentRecordCount > 0) ||
        (documents === "none" && vendor.documentRecordCount === 0);
      return (
        matchesQuery &&
        matchesVerification &&
        matchesOnboarding &&
        matchesDocuments
      );
    });

    /**
     * FUNCTION: sort callback (filteredVendors)
     *
     * PURPOSE:
     * Orders matching fictional vendors by the selected sort option.
     *
     * INPUT:
     * - a: Vendor — first row being compared.
     * - b: Vendor — second row being compared.
     *
     * HOW IT WORKS:
     * 1. Switches on the `sort` state value.
     * 2. Compares the ISO-like `createdAtSortKey` for oldest/newest, the store
     *    display name for name orders, or the vendor id with `localeCompare`.
     * 3. Defaults to newest registration first for any unrecognized value.
     *
     * OUTPUT:
     * Negative, zero or positive number for `Array.prototype.sort`.
     *
     * USED IN:
     * Produces `filteredVendors`, which is sliced into `pageRows`.
     *
     * IMPORTANT NOTES:
     * - Uses the sort key, not the human-readable created label.
     * - Sorting is local and in-memory; no server-side ordering is requested.
     */
    return [...matches].sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.createdAtSortKey.localeCompare(b.createdAtSortKey);
        case "name-asc":
          return a.storeProfile.displayName.localeCompare(
            b.storeProfile.displayName,
          );
        case "name-desc":
          return b.storeProfile.displayName.localeCompare(
            a.storeProfile.displayName,
          );
        case "id-asc":
          return a.id.localeCompare(b.id);
        default:
          return b.createdAtSortKey.localeCompare(a.createdAtSortKey);
      }
    });
  }, [vendors, search, verification, onboarding, documents, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredVendors.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = filteredVendors.slice(startIndex, startIndex + pageSize);
  const resultLabel = filteredVendors.length
    ? `Showing ${startIndex + 1}–${startIndex + pageRows.length} of ${filteredVendors.length} fictional vendors`
    : "No fictional vendors match the current filters";

  /**
   * FUNCTION: resetFilters
   *
   * PURPOSE:
   * Restores every local vendor preview control to its initial value.
   *
   * INPUT:
   * - None.
   *
   * HOW IT WORKS:
   * 1. Clears search and resets all three indicator/document filters to `"all"`.
   * 2. Resets sorting to newest first and preview state to "data".
   * 3. Returns pagination to page 1.
   *
   * OUTPUT:
   * No return value; the next render shows the unfiltered fictional rows.
   *
   * USED IN:
   * Wired to the "Reset filters" button in the vendor filter bar.
   *
   * IMPORTANT NOTES:
   * - Resets UI state only; shared context data is unchanged.
   */
  function resetFilters() {
    setSearch("");
    setVerification("all");
    setOnboarding("all");
    setDocuments("all");
    setSort("recent");
    setPreviewState("data");
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Vendors</p>
          <h1 id="vendors-heading" className="admin-page-title mt-1.5">
            Vendor queue
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Fictional vendor-management preview. Search, filters, sorting and
            pagination change local in-memory state only. Only fields supported
            by the documented vendor and store-profile model are shown.
          </p>
        </div>
        <FictionalDataBadge label="ALL VALUES FICTIONAL" />
      </header>

      <FormNotice tone="info" title="Preview boundaries">
        Vendor status values, approval/rejection/suspension transitions,
        verification requirements, document types, commission and payout values,
        SLA deadlines, and role-to-route permissions are intentionally not shown
        or implemented. Sensitive identity, document and financial-reference
        details are withheld. {PRODUCT_COUNT_PREVIEW_NOTE}
      </FormNotice>

      <FilterBar
        heading="Vendor filters"
        headingId={`${id}-filters-heading`}
        description="All filters run against fictional in-memory vendor records only."
      >
        <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor={`${id}-search`} className="admin-label">
              Search
            </label>

            {/**
             * FUNCTION: Search input onChange handler
             *
             * PURPOSE:
             * Stores the typed query and returns to the first result page.
             *
             * INPUT:
             * - event: ChangeEvent<HTMLInputElement> — the search field change.
             *
             * HOW IT WORKS:
             * 1. Writes the input value into `search` state.
             * 2. Resets `page` to 1 so results start at the beginning.
             *
             * OUTPUT:
             * No return value; the memo re-filters and the table re-renders.
             *
             * USED IN:
             * The "Search" control in the vendor filter bar.
             *
             * IMPORTANT NOTES:
             * - Matches fictional ids, trade name, store name, slug and public
             *   contact label only; no backend search is performed.
             */}
            <input
              id={`${id}-search`}
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Vendor, store or identifier"
              className={controlClass}
            />
          </div>
          <div>
            <label htmlFor={`${id}-verification`} className="admin-label">
              Verification indicator
            </label>

            {/**
             * FUNCTION: Verification indicator onChange handler
             *
             * PURPOSE:
             * Chooses which fictional verification indicator values stay visible.
             *
             * INPUT:
             * - event: ChangeEvent<HTMLSelectElement> — the selected option.
             *
             * HOW IT WORKS:
             * 1. Writes the selected string into `verification` state.
             * 2. Resets `page` to 1.
             *
             * OUTPUT:
             * No return value; the memo applies the new filter.
             *
             * USED IN:
             * The "Verification indicator" control in the vendor filter bar.
             *
             * IMPORTANT NOTES:
             * - `"all"` disables the filter; other values come from
             *   `VENDOR_INDICATOR_OPTIONS` and use `getVendorIndicatorLabel`.
             * - No verification status or rule is evaluated here.
             */}
            <select
              id={`${id}-verification`}
              value={verification}
              onChange={(event) => {
                setVerification(event.target.value);
                setPage(1);
              }}
              className={controlClass}
            >
              <option value="all">All indicators</option>

              {/* Renders verification indicator options from shared preview constants. */}
              {VENDOR_INDICATOR_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {getVendorIndicatorLabel(option)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-onboarding`} className="admin-label">
              Checklist indicator
            </label>

            {/**
             * FUNCTION: Checklist indicator onChange handler
             *
             * PURPOSE:
             * Chooses which fictional onboarding checklist indicators stay visible.
             *
             * INPUT:
             * - event: ChangeEvent<HTMLSelectElement> — the selected option.
             *
             * HOW IT WORKS:
             * 1. Writes the selected string into `onboarding` state.
             * 2. Resets `page` to 1.
             *
             * OUTPUT:
             * No return value; the memo applies the new filter.
             *
             * USED IN:
             * The "Checklist indicator" control in the vendor filter bar.
             *
             * IMPORTANT NOTES:
             * - `"all"` disables the filter; the same shared indicator options
             *   are reused with `getVendorIndicatorLabel`.
             * - No checklist completion rule is evaluated in the preview.
             */}
            <select
              id={`${id}-onboarding`}
              value={onboarding}
              onChange={(event) => {
                setOnboarding(event.target.value);
                setPage(1);
              }}
              className={controlClass}
            >
              <option value="all">All indicators</option>

              {/* Reuses the indicator options for the checklist filter. */}
              {VENDOR_INDICATOR_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {getVendorIndicatorLabel(option)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-documents`} className="admin-label">
              Document indicator
            </label>

            {/**
             * FUNCTION: Document indicator onChange handler
             *
             * PURPOSE:
             * Chooses whether vendors with or without fictional document records
             * remain visible.
             *
             * INPUT:
             * - event: ChangeEvent<HTMLSelectElement> — the selected option.
             *
             * HOW IT WORKS:
             * 1. Writes the selected string into `documents` state.
             * 2. Resets `page` to 1.
             *
             * OUTPUT:
             * No return value; the memo applies the new count-based filter.
             *
             * USED IN:
             * The "Document indicator" control in the vendor filter bar.
             *
             * IMPORTANT NOTES:
             * - `"all"` disables the filter; `"present"`/`"none"` check only the
             *   fictional `documentRecordCount` value.
             * - Document types, files and verification outcomes are withheld.
             */}
            <select
              id={`${id}-documents`}
              value={documents}
              onChange={(event) => {
                setDocuments(event.target.value);
                setPage(1);
              }}
              className={controlClass}
            >
              {/* Renders the document-presence choices defined in this file. */}
              {documentOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-sort`} className="admin-label">
              Sort
            </label>

            {/* Selecting a sort key changes only the local row order. */}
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

            {/* Casts the selection to PreviewState to swap in a local specimen. */}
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
        <div className="mt-3 flex flex-wrap items-center justify-end gap-3">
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
        <LoadingState label="Loading fictional vendor rows" />
      ) : previewState === "error" ? (
        <ErrorState
          title="Fictional vendor list could not be rendered"
          description="This is a local state specimen. No request failed and no vendor changed."
        />
      ) : previewState === "empty" ? (
        <EmptyState
          title="No fictional vendors are displayed"
          description="This specimen shows the empty layout without querying a backend."
        />
      ) : (
        <section
          aria-labelledby="vendor-table-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="vendor-table-heading"
              className="text-base font-semibold text-ink-900"
            >
              Vendor queue
            </h2>
            <FictionalDataBadge label="FICTIONAL ROWS" />
          </div>
          <div className="mt-4">
            {/* Uses each fictional vendor id as the stable table row key. */}
            {filteredVendors.length ? (
              <DataTable
                caption="Fictional vendor management rows"
                columns={columns}
                rows={pageRows}
                getRowKey={(row) => row.id}
                scrollLabel="Fictional vendors table, horizontally scrollable"
              />
            ) : (
              <EmptyState
                title="No fictional vendors match these filters"
                description="Adjust the local search, indicator, document or sort controls."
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
