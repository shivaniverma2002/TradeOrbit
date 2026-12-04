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
import { useCustomerPreview } from "./CustomerPreviewContext";
import {
  CUSTOMER_CONTACT_FILTER_OPTIONS,
  CUSTOMER_PREVIEW_BOUNDARY_NOTE,
  CUSTOMER_SORT_OPTIONS,
  type Customer,
} from "@/lib/admin/customer-preview-data";

const pageSize = 4;

const stateOptions = [
  { value: "data", label: "Fictional data" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
] as const;

type PreviewState = (typeof stateOptions)[number]["value"];

const controlClass = "admin-control h-10";

const columns: readonly DataTableColumn<Customer>[] = [
  {
    id: "customer",
    header: "Customer name",
    // Cell links the row's fictional customer id into the detail route and shows its user identifier.
    render: (row) => (
      <div className="min-w-[12rem]">
        <Link
          href={`/preview/customers/${row.id}`}
          className="font-semibold text-ink-900 hover:text-brand-700"
        >
          {row.displayName}
        </Link>
        <p className="mt-0.5 text-xs text-ink-500">{row.userId}</p>
      </div>
    ),
  },
  {
    id: "identifier",
    header: "Customer identifier",
    // Cell displays the local profile identifier without a navigation action.
    render: (row) => <span className="text-xs text-ink-500">{row.id}</span>,
  },
  {
    id: "email",
    header: "Email address",
    className: "max-w-[18rem]",
    // Cell shows the fictional email placeholder and wraps long values.
    render: (row) => (
      <span className="break-words text-ink-900">{row.email}</span>
    ),
  },
  {
    id: "registration",
    header: "Registration",
    // Cell shows the preformatted local registration label.
    render: (row) => (
      <span className="whitespace-nowrap text-ink-700">
        {row.createdAtLabel}
      </span>
    ),
  },
  {
    id: "phone",
    header: "Phone field",
    // Cell presents the phone-field placeholder via StatusBadge; it is not an availability check.
    render: (row) => <StatusBadge>{row.phoneAvailability}</StatusBadge>,
  },
  {
    id: "actions",
    header: "Actions",
    // Cell offers the selection flow: a local link to this row's detail preview.
    render: (row) => (
      <Link
        href={`/preview/customers/${row.id}`}
        className="font-medium text-brand-700 hover:text-brand-900"
      >
        View
      </Link>
    ),
  },
];

// The queue component keeps all search, filter, sort and page state local to this preview.
/**
 * FUNCTION: CustomersListing
 *
 * PURPOSE:
 * Renders the customer queue preview with local search, contact filtering, sorting, pagination, and preview-state specimens.
 *
 * INPUT:
 * None — this preview component takes no props.
 *
 * HOW IT WORKS:
 * 1. Reads `customers` from `useCustomerPreview()` and keeps `search`, `contact`, `sort`, `previewState`, and `page` in local state.
 * 2. `filteredCustomers` lowercases/trims the query and matches it against id, userId, displayName, and email; contact filtering compares exact placeholder strings.
 * 3. The memoized result is copied and sorted by registration key, display name, id, or newest registration key.
 * 4. `totalPages`, `currentPage`, `startIndex`, and `pageRows` slice the same local array into four-row pages; `resultLabel` describes the visible window.
 * 5. `resetFilters` restores default controls, while the preview-state select swaps in loading/empty/error specimens instead of the table.
 * 6. Each row's name and "View" link navigate to `/preview/customers/${row.id}`, which is how selection flows into `CustomerDetailsView`.
 *
 * OUTPUT:
 * A client-rendered filter bar, a `DataTable` of fictional customer rows (or a state specimen), and `Pagination`.
 *
 * USED IN:
 * The `/preview/customers` route renders this component; its row links feed the customer detail route.
 *
 * IMPORTANT NOTES:
 * "use client". All filtering, sorting, and pagination are local-only over in-memory fictional records; no backend query, customer mutation, status transition, refund, cancellation, KYC, or frontend-only permission enforcement occurs. `useId` supplies accessible label and heading ids.
 */
export function CustomersListing() {
  const id = useId();
  const { customers } = useCustomerPreview();
  const [search, setSearch] = useState("");
  const [contact, setContact] = useState("all");
  const [sort, setSort] = useState("recent");
  const [previewState, setPreviewState] = useState<PreviewState>("data");
  const [page, setPage] = useState(1);

  // The memo recomputes local rows only when context data, search, contact or sort changes.
  /**
   * FUNCTION: filteredCustomers (useMemo callback)
   *
   * PURPOSE:
   * Produces the ordered local customer rows used by the table and pagination.
   *
   * INPUT:
   * None — closes over `customers`, `search`, `contact`, and `sort`.
   *
   * HOW IT WORKS:
   * 1. Normalizes `search` with `trim().toLowerCase()`.
   * 2. Keeps records whose id, userId, displayName, or email contains the query, and whose phone placeholder matches the selected contact option.
   * 3. Copies matches with `[...matches]` and applies the selected local sort before returning.
   *
   * OUTPUT:
   * An ordered array of fictional `Customer` rows before pagination.
   *
   * USED IN:
   * `totalPages`, `pageRows`, `resultLabel`, the empty-state branch, and the `DataTable` rows.
   *
   * IMPORTANT NOTES:
   * Local-only; no API filter or sort is implied, and `page` is deliberately not a dependency here.
   */
  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();
    // The filter combines case-insensitive text matching with the selected placeholder contact field.
    /**
     * FUNCTION: customers.filter callback
     *
     * PURPOSE:
     * Applies the text query and contact-field selection to in-memory customer records.
     *
     * INPUT:
     * - customer: Customer — one fictional record from context state.
     *
     * HOW IT WORKS:
     * 1. Builds `matchesQuery` from case-insensitive substring checks on id, userId, displayName, and email; an empty query matches all rows.
     * 2. Builds `matchesContact` for `all`, `phone` ("Fictional phone recorded"), or `no-phone` ("Not represented in preview").
     * 3. Returns the logical AND of both conditions.
     *
     * OUTPUT:
     * `true` for rows that belong in the local result set.
     *
     * USED IN:
     * The `filteredCustomers` memo before sorting and pagination.
     *
     * IMPORTANT NOTES:
     * Contact strings are preview placeholders, not verified contact availability.
     */
    const matches = customers.filter((customer) => {
      const matchesQuery =
        !query ||
        customer.id.toLowerCase().includes(query) ||
        customer.userId.toLowerCase().includes(query) ||
        customer.displayName.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query);
      const matchesContact =
        contact === "all" ||
        (contact === "phone" &&
          customer.phoneAvailability === "Fictional phone recorded") ||
        (contact === "no-phone" &&
          customer.phoneAvailability === "Not represented in preview");
      return matchesQuery && matchesContact;
    });

    // The comparator applies the selected local sort key without changing the source records.
    /**
     * FUNCTION: sort comparator
     *
     * PURPOSE:
     * Orders the filtered fictional customers according to the local sort control.
     *
     * INPUT:
     * - a, b: Customer — two records being compared.
     *
     * HOW IT WORKS:
     * 1. `oldest` uses `createdAtSortKey.localeCompare`.
     * 2. `name-asc` compares `displayName`; `id-asc` compares `id`.
     * 3. The default (`recent`) reverses the registration-key comparison.
     *
     * OUTPUT:
     * A negative, zero, or positive number for `Array.prototype.sort`.
     *
     * USED IN:
     * The `filteredCustomers` memo; its result feeds the table pages.
     *
     * IMPORTANT NOTES:
     * The sort is a local layout aid only; no backend sort policy is represented.
     */
    return [...matches].sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.createdAtSortKey.localeCompare(b.createdAtSortKey);
        case "name-asc":
          return a.displayName.localeCompare(b.displayName);
        case "id-asc":
          return a.id.localeCompare(b.id);
        default:
          return b.createdAtSortKey.localeCompare(a.createdAtSortKey);
      }
    });
  }, [customers, search, contact, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / pageSize),
  );
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = filteredCustomers.slice(startIndex, startIndex + pageSize);
  const resultLabel = filteredCustomers.length
    ? `Showing ${startIndex + 1}–${startIndex + pageRows.length} of ${filteredCustomers.length} fictional customers`
    : "No fictional customers match the current filters";

  // Reset restores default preview controls and returns to the first page locally.
  /**
   * FUNCTION: resetFilters
   *
   * PURPOSE:
   * Restores every local customer preview control to its default.
   *
   * INPUT:
   * None.
   *
   * HOW IT WORKS:
   * 1. Clears `search` and resets `contact`, `sort`, and `previewState`.
   * 2. Returns the table to page 1.
   *
   * OUTPUT:
   * No value; the React state updates trigger a re-render.
   *
   * USED IN:
   * The "Reset filters" button in `FilterBar`.
   *
   * IMPORTANT NOTES:
   * Resetting only changes local UI state; no stored customer data is restored or changed.
   */
  function resetFilters() {
    setSearch("");
    setContact("all");
    setSort("recent");
    setPreviewState("data");
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Customers</p>
          <h1 id="customers-heading" className="admin-page-title mt-1.5">
            Customer queue
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Fictional customer-management preview. Search, filters, sorting and
            pagination change local in-memory state only. No backend record is
            queried and no customer record is changed.
          </p>
        </div>
        <FictionalDataBadge label="ALL VALUES FICTIONAL" />
      </header>

      <FormNotice tone="info" title="Preview boundaries">
        {CUSTOMER_PREVIEW_BOUNDARY_NOTE} Account suspension, blocking, deletion,
        account-status transitions, refunds, cancellations, KYC and
        identity-verification fields are not implemented, and no action button
        implies a real operation.
      </FormNotice>

      <FilterBar
        heading="Customer filters"
        headingId={`${id}-filters-heading`}
        description="Local preview filter over documented contact fields only; no documented customer-queue status, segment, loyalty or SLA filter is represented."
      >
        <div className="grid w-full gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="sm:col-span-2 xl:col-span-1">
            <label htmlFor={`${id}-search`} className="admin-label">
              Search
            </label>
            {/* Typing updates the local query and resets pagination to page 1. */}
            <input
              id={`${id}-search`}
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Name, identifier or email"
              className={controlClass}
            />
          </div>
          <div>
            <label htmlFor={`${id}-contact`} className="admin-label">
              Contact field
            </label>
            {/* Changing contact filtering updates local matches and resets pagination. */}
            <select
              id={`${id}-contact`}
              value={contact}
              onChange={(event) => {
                setContact(event.target.value);
                setPage(1);
              }}
              className={controlClass}
            >
              {/* Contact options filter only the documented local placeholder fields. */}
              {CUSTOMER_CONTACT_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-sort`} className="admin-label">
              Local sort
            </label>
            {/* Local sorting reorders preview rows without resetting the current page. */}
            <select
              id={`${id}-sort`}
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className={controlClass}
            >
              {/* Sort options describe local view order, not a backend sort policy. */}
              {CUSTOMER_SORT_OPTIONS.map((option) => (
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
            {/* Selecting a preview state swaps local layout specimens without a backend request. */}
            <select
              id={`${id}-state`}
              value={previewState}
              onChange={(event) =>
                setPreviewState(event.target.value as PreviewState)
              }
              className={controlClass}
            >
              {/* Preview state options select local data, loading, empty or error specimens. */}
              {stateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs leading-5 text-ink-500">
            Sorting is local preview behavior over documented name, registration
            and identifier fields; no backend sort policy is implied.
          </p>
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
        <LoadingState label="Loading fictional customer rows" />
      ) : previewState === "error" ? (
        <ErrorState
          title="Fictional customer list could not be rendered"
          description="This is a local state specimen. No request failed and no customer changed."
        />
      ) : previewState === "empty" ? (
        <EmptyState
          title="No fictional customers are displayed"
          description="This specimen shows the empty layout without querying a backend."
        />
      ) : (
        <section
          aria-labelledby="customer-table-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="customer-table-heading"
                className="text-base font-semibold text-ink-900"
              >
                Customer queue
              </h2>
              <p className="mt-0.5 text-xs text-ink-500">
                Fictional customer records, listed for layout review only.
              </p>
            </div>
            <FictionalDataBadge label="FICTIONAL ROWS" />
          </div>
          <div className="mt-4">
            {/* Row keys use the fictional customer id; only the current local slice is displayed. */}
            {filteredCustomers.length ? (
              <DataTable
                caption="Fictional customer management rows"
                columns={columns}
                rows={pageRows}
                getRowKey={(row) => row.id}
                scrollLabel="Fictional customers table, horizontally scrollable"
              />
            ) : (
              <EmptyState
                title="No fictional customers match these filters"
                description="Adjust the local search, contact field or sort controls."
              />
            )}
          </div>
          <div className="mt-4">
            {/* Previous clamps the local page window at page 1. */}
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
