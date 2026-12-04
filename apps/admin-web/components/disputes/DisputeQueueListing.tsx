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
import { useDisputePreview } from "./DisputePreviewContext";
import type { Dispute } from "@/lib/admin/dispute-preview-data";

const pageSize = 4;

const sortOptions = [
  { value: "recent", label: "Opened newest first" },
  { value: "oldest", label: "Opened oldest first" },
  { value: "id-asc", label: "Dispute identifier A–Z" },
] as const;

const stateOptions = [
  { value: "data", label: "Fictional data" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
] as const;

type PreviewState = (typeof stateOptions)[number]["value"];

const controlClass = "admin-control h-10";

const columns: readonly DataTableColumn<Dispute>[] = [
  {
    id: "dispute",
    header: "Dispute / ticket",
    // Cell shows the fictional dispute id and its associated ticket id.
    render: (row) => (
      <div>
        <p className="font-semibold text-ink-900">{row.id}</p>
        <p className="text-xs text-ink-500">Ticket: {row.ticketId}</p>
      </div>
    ),
  },
  {
    id: "identifiers",
    header: "Associated identifiers",
    className: "max-w-xs",
    // Cell lists documented local identifiers for order, vendor, and requester.
    render: (row) => (
      <div>
        <p>Order: {row.orderId}</p>
        <p className="text-xs text-ink-500">Vendor: {row.vendorId}</p>
        <p className="text-xs text-ink-500">Requester: {row.requesterUserId}</p>
      </div>
    ),
  },
  // Cell displays the preformatted local open-date label.
  { id: "opened", header: "Opened", render: (row) => row.openedAtLabel },
  {
    id: "type",
    header: "Dispute type",
    // Cell prints the unresolved fictional dispute-type value as-is.
    render: (row) => row.disputeType,
  },
  {
    id: "status",
    header: "Dispute status",
    // Cell prints the unresolved status value as-is; no workflow transition is implied.
    render: (row) => row.status,
  },
  {
    id: "resolution",
    header: "Resolution code",
    // Cell prints the unresolved resolution-code value as-is.
    render: (row) => row.resolutionCode,
  },
];

/**
 * FUNCTION: DisputeQueueListing
 *
 * PURPOSE:
 * Renders the read-only fictional disputes queue with local search, sorting, pagination, and state specimens.
 *
 * INPUT:
 * None — this preview component has no props.
 *
 * HOW IT WORKS:
 * 1. Reads `disputes` from `useDisputePreview()` and stores `search`, `sort`, `previewState`, and `page` locally.
 * 2. `filteredDisputes` matches a trimmed, lowercased query against dispute, ticket, order, vendor, and requester identifiers; there is no status or type filter control.
 * 3. Sorting is local by opened date (newest default), oldest date, or dispute id.
 * 4. Four-row pagination and `resultLabel` are computed from the filtered array only.
 * 5. `resetFilters` restores search, sort, data state, and page 1; the preview-state select can show loading/empty/error specimens instead of the table.
 * 6. Status and resolution-code columns display stored placeholder strings directly because DEC-006, DEC-009, DEC-011, and DEC-021 are unresolved.
 *
 * OUTPUT:
 * A client-rendered filter bar, a `DataTable` of fictional disputes (or a state specimen), and `Pagination`.
 *
 * USED IN:
 * The `/preview/moderation/disputes` route renders this component.
 *
 * IMPORTANT NOTES:
 * "use client". All filtering, sorting, and pagination are local-only over in-memory fictional records. No support route, ticket detail, messages, assignment, escalation, approval, refund, payout-style resolution, role-to-route permission, or backend mutation is implemented.
 */
export function DisputeQueueListing() {
  const id = useId();
  const { disputes } = useDisputePreview();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<string>("recent");
  const [previewState, setPreviewState] = useState<PreviewState>("data");
  const [page, setPage] = useState(1);

  /**
   * FUNCTION: filteredDisputes (useMemo callback)
   *
   * PURPOSE:
   * Builds the ordered local dispute rows for the table and pagination.
   *
   * INPUT:
   * None — closes over `disputes`, `search`, and `sort`.
   *
   * HOW IT WORKS:
   * 1. Normalizes `search` and keeps rows whose listed identifiers contain the query.
   * 2. Copies matches and sorts by `openedAtSortKey` or `id`.
   *
   * OUTPUT:
   * An ordered array of fictional `Dispute` rows before pagination.
   *
   * USED IN:
   * `totalPages`, `currentPage`, `pageRows`, `resultLabel`, empty state, and `DataTable`.
   *
   * IMPORTANT NOTES:
   * Local-only; no backend search or sort policy is represented.
   */
  const filteredDisputes = useMemo(() => {
    const query = search.trim().toLowerCase();
    /**
     * FUNCTION: disputes.filter callback
     *
     * PURPOSE:
     * Selects fictional dispute rows whose identifiers match the search box.
     *
     * INPUT:
     * - dispute: Dispute — one local fictional dispute record.
     *
     * HOW IT WORKS:
     * 1. Returns `true` immediately when the query is empty.
     * 2. Otherwise checks dispute id, ticket id, order id, vendor id, and requester user id case-insensitively.
     *
     * OUTPUT:
     * `true` when the row should remain in the local queue.
     *
     * USED IN:
     * The `filteredDisputes` memo before sorting and pagination.
     *
     * IMPORTANT NOTES:
     * No status or resolution filter is implemented even though those fields are displayed.
     */
    // The identifier check is case-insensitive across five fictional fields only.
    const matches = disputes.filter((dispute) =>
      !query
        ? true
        : [
            dispute.id,
            dispute.ticketId,
            dispute.orderId,
            dispute.vendorId,
            dispute.requesterUserId,
          ].some((value) => value.toLowerCase().includes(query)),
    );

    /**
     * FUNCTION: sort comparator
     *
     * PURPOSE:
     * Orders filtered fictional disputes according to the local sort control.
     *
     * INPUT:
     * - a, b: Dispute — two records being compared.
     *
     * HOW IT WORKS:
     * 1. `oldest` compares `openedAtSortKey` ascending.
     * 2. `id-asc` compares the dispute `id`.
     * 3. The default (`recent`) compares `openedAtSortKey` in reverse.
     *
     * OUTPUT:
     * A negative, zero, or positive number for `Array.prototype.sort`.
     *
     * USED IN:
     * The `filteredDisputes` memo; its result feeds the table pages.
     *
     * IMPORTANT NOTES:
     * No SLA queue order or backend sort policy is implied.
     */
    return [...matches].sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.openedAtSortKey.localeCompare(b.openedAtSortKey);
        case "id-asc":
          return a.id.localeCompare(b.id);
        default:
          return b.openedAtSortKey.localeCompare(a.openedAtSortKey);
      }
    });
  }, [disputes, search, sort]);

  /**
   * FUNCTION: resetFilters
   *
   * PURPOSE:
   * Restores every local dispute preview control to its default.
   *
   * INPUT:
   * None.
   *
   * HOW IT WORKS:
   * 1. Clears `search` and resets `sort` and `previewState`.
   * 2. Returns the queue to page 1.
   *
   * OUTPUT:
   * No value; the React state updates trigger a re-render.
   *
   * USED IN:
   * The "Reset filters" button in `FilterBar`.
   *
   * IMPORTANT NOTES:
   * No dispute record is changed by this reset.
   */
  const totalPages = Math.max(1, Math.ceil(filteredDisputes.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = filteredDisputes.slice(startIndex, startIndex + pageSize);
  const resultLabel = filteredDisputes.length
    ? `Showing ${startIndex + 1}–${startIndex + pageRows.length} of ${filteredDisputes.length} fictional disputes`
    : "No fictional disputes match the current filters";

  function resetFilters() {
    setSearch("");
    setSort("recent");
    setPreviewState("data");
    setPage(1);
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <PreviewBanner />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="admin-eyebrow">Moderation</p>
          <h1 id="disputes-heading" className="admin-page-title mt-1.5">
            Disputes queue
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Read-only fictional Disputes IA preview under Moderation. Search,
            sorting and pagination change local in-memory state only. No Support
            screen and no detailed ticket or dispute view is included.
          </p>
        </div>
        <FictionalDataBadge label="ALL VALUES FICTIONAL" />
      </header>

      <FormNotice tone="info" title="Preview boundaries">
        This queue shows only documented dispute fields and ticket identifiers
        from the ERD. Dispute type, status and resolution-code values remain TBD
        because DEC-006, DEC-009, DEC-011 and DEC-021 are unresolved. No support
        route, ticket detail, message, assignment, escalation, refund,
        resolution action, role-to-route permission or backend request is
        implemented.
      </FormNotice>

      <FilterBar
        heading="Dispute filters"
        headingId={`${id}-filters-heading`}
        description="All filters run against fictional in-memory dispute records only."
      >
        <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor={`${id}-search`} className="admin-label">
              Search
            </label>
            {/* Typing updates local search and returns the queue to page 1. */}
            <input
              id={`${id}-search`}
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Dispute, ticket, order, vendor or requester ID"
              className={controlClass}
            />
          </div>
          <div>
            <label htmlFor={`${id}-sort`} className="admin-label">
              Sort
            </label>
            {/* Sorting only reorders local rows; the current page is left unchanged. */}
            <select
              id={`${id}-sort`}
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className={controlClass}
            >
              {/* Sort choices are local date/identifier orderings, not backend policies. */}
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
            {/* Preview-state choices are layout specimens only; no request or workflow starts. */}
            <select
              id={`${id}-state`}
              value={previewState}
              onChange={(event) =>
                setPreviewState(event.target.value as PreviewState)
              }
              className={controlClass}
            >
              {/* Each option selects a local data/loading/empty/error specimen. */}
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
        <LoadingState label="Loading fictional dispute rows" />
      ) : previewState === "error" ? (
        <ErrorState
          title="Fictional dispute list could not be rendered"
          description="This is a local state specimen. No request failed and no dispute changed."
        />
      ) : previewState === "empty" ? (
        <EmptyState
          title="No fictional disputes are displayed"
          description="This specimen shows the empty layout without querying a backend."
        />
      ) : (
        <section
          aria-labelledby="dispute-table-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="dispute-table-heading"
              className="text-base font-semibold text-ink-900"
            >
              Dispute queue
            </h2>
            <FictionalDataBadge label="FICTIONAL ROWS" />
          </div>
          <div className="mt-4">
            {/* Row keys use the fictional dispute id; only the current local slice is displayed. */}
            {filteredDisputes.length ? (
              <DataTable
                caption="Fictional dispute management rows"
                columns={columns}
                rows={pageRows}
                getRowKey={(row) => row.id}
                scrollLabel="Fictional disputes table, horizontally scrollable"
              />
            ) : (
              <EmptyState
                title="No fictional disputes match these filters"
                description="Adjust the local search or sort controls."
              />
            )}
          </div>
          <div className="mt-4">
            {/* Previous clamps the local page window at 1. */}
            {/* Next clamps the local page window at totalPages. */}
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
