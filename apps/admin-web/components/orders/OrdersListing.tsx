"use client";

/**
 * TYPE: PreviewState
 *
 * PURPOSE:
 * Restricts the preview-state selector to the values declared in stateOptions: "data", "loading", "empty", or "error".
 *
 * IMPORTANT NOTES:
 * This union controls which layout specimen is rendered; it does not represent a fetched backend status.
 */

/**
 * FUNCTION: columns.order.render
 *
 * PURPOSE:
 * Renders the parent order number as a link to that order's detail preview.
 *
 * INPUT:
 * - row: Order — the fictional parent order supplied by DataTable.
 *
 * HOW IT WORKS:
 * 1. Reads row.orderNumber for the visible label.
 * 2. Reads row.id to build the preview detail href.
 * 3. Wraps the label in a Next.js Link.
 *
 * OUTPUT:
 * JSX for a row-level navigation link.
 *
 * USED IN:
 * The Parent order column of the orders queue.
 *
 * IMPORTANT NOTES:
 * This is row navigation, not row selection state; no checkbox or bulk selection is implemented.
 */

/**
 * FUNCTION: columns.customer.render
 *
 * PURPOSE:
 * Renders the fictional customer's display name and reference in one cell.
 *
 * INPUT:
 * - row: Order — provides the nested customer preview data.
 *
 * HOW IT WORKS:
 * 1. Reads row.customer.displayNameLabel for the primary line.
 * 2. Reads row.customer.reference for the secondary line.
 * 3. Wraps both in a div for stacked display.
 *
 * OUTPUT:
 * JSX containing the customer label and reference.
 *
 * USED IN:
 * The Fictional customer column of the orders queue.
 *
 * IMPORTANT NOTES:
 * These are preview labels; no customer record is queried.
 */

/**
 * FUNCTION: columns.placed.render
 *
 * PURPOSE:
 * Displays the prewritten placed-at label for a fictional parent order.
 *
 * INPUT:
 * - row: Order — provides placedAtLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.placedAtLabel from preview data.
 * 2. Returns it unchanged for display.
 *
 * OUTPUT:
 * The fictional placement-time label.
 *
 * USED IN:
 * The Placed column of the orders queue.
 *
 * IMPORTANT NOTES:
 * Sorting uses a separate placedAtSortKey; this callback only renders the label.
 */

/**
 * FUNCTION: columns.state.render
 *
 * PURPOSE:
 * Shows the fictional order state in a status badge.
 *
 * INPUT:
 * - row: Order — provides stateLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.stateLabel.
 * 2. Appends "(fictional)" to make the preview nature explicit.
 * 3. Renders the result with StatusBadge.
 *
 * OUTPUT:
 * JSX for a labelled order-state badge.
 *
 * USED IN:
 * The Order state column of the orders queue.
 *
 * IMPORTANT NOTES:
 * The label is illustrative; no authoritative order state machine is asserted.
 */

/**
 * FUNCTION: columns.payment.render
 *
 * PURPOSE:
 * Shows the fictional payment state in a status badge.
 *
 * INPUT:
 * - row: Order — provides paymentStateLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.paymentStateLabel.
 * 2. Appends "(fictional)".
 * 3. Renders the result with StatusBadge.
 *
 * OUTPUT:
 * JSX for a labelled payment-state badge.
 *
 * USED IN:
 * The Payment state column of the orders queue.
 *
 * IMPORTANT NOTES:
 * No gateway is contacted and no payment action is available from this row.
 */

/**
 * FUNCTION: columns.split.render
 *
 * PURPOSE:
 * Displays the derived split-order indicator for a parent order.
 *
 * INPUT:
 * - row: Order — the fictional parent order to summarise.
 *
 * HOW IT WORKS:
 * 1. Calls getOrderSplitSummary(row) with the local preview order.
 * 2. Reads the label property from the returned summary.
 * 3. Returns it as plain text for the table cell.
 *
 * OUTPUT:
 * The split summary label string.
 *
 * USED IN:
 * The Split indicator column of the orders queue.
 *
 * IMPORTANT NOTES:
 * The same helper drives the split filter below; no new split rule is introduced here.
 */

/**
 * FUNCTION: columns.total.render
 *
 * PURPOSE:
 * Formats the fictional parent-order grand total in its currency.
 *
 * INPUT:
 * - row: Order — provides grandTotal and currencyCode.
 *
 * HOW IT WORKS:
 * 1. Passes row.grandTotal to formatPreviewCurrency.
 * 2. Passes row.currencyCode for the preview currency format.
 *
 * OUTPUT:
 * A formatted currency string.
 *
 * USED IN:
 * The Grand total column of the orders queue.
 *
 * IMPORTANT NOTES:
 * This callback formats preview data; amount sorting below compares the raw grandTotal numbers.
 */

/**
 * FUNCTION: columns.actions.render
 *
 * PURPOSE:
 * Renders the row-level View link to the fictional order detail preview.
 *
 * INPUT:
 * - row: Order — provides the order id used in the link.
 *
 * HOW IT WORKS:
 * 1. Builds the detail href from row.id.
 * 2. Wraps the "View" text in a Next.js Link.
 *
 * OUTPUT:
 * JSX for a navigation link.
 *
 * USED IN:
 * The Actions column of the orders queue.
 *
 * IMPORTANT NOTES:
 * Viewing is the only row action. There are no fulfilment, cancellation, refund, dispatch, or bulk-selection controls.
 */

/**
 * FUNCTION: OrdersListing
 *
 * PURPOSE:
 * Renders the fictional parent-order queue with local search, state/payment/split filters, sorting, pagination, layout-state specimens, and row navigation.
 *
 * INPUT:
 * None. The component takes no props and reads shared preview data through useOrderPreview.
 *
 * HOW IT WORKS:
 * 1. Calls useId for stable accessibility IDs on filter labels and headings.
 * 2. Reads the readonly orders array from OrderPreviewContext.
 * 3. Keeps search text, order-state filter, payment-state filter, split filter, sort mode, PreviewState union value, and page number in local useState state.
 * 4. Uses a memo to filter orders by a trimmed, case-insensitive query across order number, id, customer label/reference, and fulfilment-unit vendor labels; exact state and payment labels; and split unit counts from getOrderSplitSummary.
 * 5. Sorts a copied match array by placedAtSortKey or grandTotal depending on the selected sort string.
 * 6. Calculates totalPages, clamps currentPage, slices pageRows with pageSize, and builds resultLabel.
 * 7. Defines resetFilters to restore all controls to their initial values.
 * 8. Renders loading/error/empty layout specimens when previewState changes, otherwise the DataTable with Pagination.
 *
 * OUTPUT:
 * The orders overview UI for fictional in-memory parent orders.
 *
 * USED IN:
 * The preview orders page reached from the admin preview navigation.
 *
 * IMPORTANT NOTES:
 * This is a client component. Search, filters, sorting, and pagination change local state only and never query a backend. state, payment, split, and sort are plain strings from select controls; PreviewState is a union of "data" | "loading" | "empty" | "error" used only for UI specimens. Rows are navigated through order-number and View links rather than selected into state. No workflow, cancellation, refund, dispatch, or bulk action is implemented. Filter labels use generated IDs for accessibility.
 */

/**
 * FUNCTION: filteredOrders useMemo callback
 *
 * PURPOSE:
 * Derives the filtered and sorted order list from local preview data and control values.
 *
 * INPUT:
 * None. It closes over orders, search, state, payment, split, and sort.
 *
 * HOW IT WORKS:
 * 1. Trims and lowercases search into query.
 * 2. Runs orders.filter with a predicate that checks query, state, payment, and split criteria.
 * 3. Copies the matches with spread and sorts the copy so the context array is not mutated.
 * 4. Selects a comparator based on the sort string.
 *
 * OUTPUT:
 * A readonly-order-shaped array of matching Order records in display order.
 *
 * USED IN:
 * totalPages, currentPage, pageRows, resultLabel, the DataTable, and Pagination.
 *
 * IMPORTANT NOTES:
 * The dependency array is [orders, search, state, payment, split, sort]. previewState and page deliberately do not affect filtering. All comparisons run on in-memory fictional records.
 */

/**
 * FUNCTION: orders.filter predicate
 *
 * PURPOSE:
 * Decides whether one fictional parent order satisfies all active search and filter controls.
 *
 * INPUT:
 * - order: Order — the local preview parent order being tested.
 *
 * HOW IT WORKS:
 * 1. Joins fulfilment-unit vendor labels into a single searchable string.
 * 2. Treats an empty query as a match; otherwise checks orderNumber, id, customer display name, customer reference, and vendor labels case-insensitively.
 * 3. Treats "all" as no restriction for state and payment, otherwise requires exact label equality.
 * 4. Computes getOrderSplitSummary(order) and accepts "single" when unitCount is 1 or "split" when unitCount is greater than 1.
 * 5. Requires all four criteria to be true.
 *
 * OUTPUT:
 * boolean: true when the order should appear in the queue.
 *
 * USED IN:
 * The filteredOrders useMemo callback above.
 *
 * IMPORTANT NOTES:
 * Vendor search uses preview labels from fulfilment units; it is not a backend vendor lookup. "all" is a UI sentinel, not a state label.
 */

// Joins vendor labels so search can match any split unit's vendor.

/**
 * FUNCTION: [...matches].sort comparator
 *
 * PURPOSE:
 * Orders the filtered preview records according to the selected sort option.
 *
 * INPUT:
 * - a: Order — first record being compared.
 * - b: Order — second record being compared.
 *
 * HOW IT WORKS:
 * 1. For "oldest", uses localeCompare on placedAtSortKey in ascending order.
 * 2. For "amount-desc", subtracts a.grandTotal from b.grandTotal.
 * 3. For "amount-asc", subtracts b.grandTotal from a.grandTotal.
 * 4. For the default "recent", uses localeCompare with b before a.
 *
 * OUTPUT:
 * A number whose sign tells Array.sort how to order the two records.
 *
 * USED IN:
 * The copied match array inside the filteredOrders memo.
 *
 * IMPORTANT NOTES:
 * Defaulting to "recent" also covers any unexpected sort string. Sorting happens locally after filtering.
 */

/**
 * FUNCTION: resetFilters
 *
 * PURPOSE:
 * Restores every local preview control to its initial value.
 *
 * INPUT:
 * None.
 *
 * HOW IT WORKS:
 * 1. Clears search text.
 * 2. Sets state, payment, and split filters back to "all".
 * 3. Sets sort back to "recent".
 * 4. Sets previewState back to "data".
 * 5. Sets page back to 1.
 *
 * OUTPUT:
 * No return value; it updates seven local state setters.
 *
 * USED IN:
 * The onClick handler of the Reset filters button.
 *
 * IMPORTANT NOTES:
 * Reset affects only local UI state; it does not change the shared preview orders or call a backend.
 */

// Updates the local search query and returns to page 1 for the new result set.

// Applies the selected fictional order-state filter and resets pagination.

// Builds one select option from each fictional order-state label.

// Applies the selected fictional payment-state filter and resets pagination.

// Builds one select option from each fictional payment-state label.

// Applies the selected split-arrangement filter and resets pagination.

// Builds one select option from each local split-arrangement choice.

// Changes the sort mode; the filteredOrders memo recomputes the row order.

// Builds one select option from each local sort mode.

// Narrows the selected string to PreviewState for the layout specimen.

// Builds one select option for each local UI-state specimen.

// Uses the fictional parent-order ID as React's stable row key.

// Moves one page back without going below the first page.

// Moves one page forward without exceeding the last page.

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
import { useOrderPreview } from "./OrderPreviewContext";
import {
  formatPreviewCurrency,
  getOrderSplitSummary,
  ORDER_STATE_OPTIONS,
  PAYMENT_STATE_OPTIONS,
  type Order,
} from "@/lib/admin/order-preview-data";

const pageSize = 4;

const sortOptions = [
  { value: "recent", label: "Placed newest first" },
  { value: "oldest", label: "Placed oldest first" },
  { value: "amount-desc", label: "Grand total high to low" },
  { value: "amount-asc", label: "Grand total low to high" },
] as const;

const splitOptions = [
  { value: "all", label: "All split arrangements" },
  { value: "single", label: "Single fulfilment unit" },
  { value: "split", label: "Multiple fulfilment units" },
] as const;

const stateOptions = [
  { value: "data", label: "Fictional data" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
] as const;

type PreviewState = (typeof stateOptions)[number]["value"];

const controlClass = "admin-control h-10";

const columns: readonly DataTableColumn<Order>[] = [
  {
    id: "order",
    header: "Parent order",
    // Builds the parent order number link to its detail preview.
    render: (row) => (
      <Link
        href={`/preview/orders/${row.id}`}
        className="font-semibold text-ink-900 hover:text-brand-700"
      >
        {row.orderNumber}
      </Link>
    ),
  },
  {
    id: "customer",
    header: "Fictional customer",
    // Renders the fictional customer label and reference in one cell.
    render: (row) => (
      <div>
        <p className="font-medium text-ink-900">
          {row.customer.displayNameLabel}
        </p>
        <p className="text-xs text-ink-500">{row.customer.reference}</p>
      </div>
    ),
  },
  // Displays the prewritten fictional placement time.
  { id: "placed", header: "Placed", render: (row) => row.placedAtLabel },
  {
    id: "state",
    header: "Order state",
    // Renders the fictional order state as a labelled status badge.
    render: (row) => (
      <StatusBadge>{`${row.stateLabel} (fictional)`}</StatusBadge>
    ),
  },
  {
    id: "payment",
    header: "Payment state",
    // Renders the fictional payment state as a labelled status badge.
    render: (row) => (
      <StatusBadge>{`${row.paymentStateLabel} (fictional)`}</StatusBadge>
    ),
  },
  {
    id: "split",
    header: "Split indicator",
    className: "max-w-xs",
    // Displays the derived split-order indicator label.
    render: (row) => getOrderSplitSummary(row).label,
  },
  {
    id: "total",
    header: "Grand total",
    // Formats the fictional grand total in its preview currency.
    render: (row) => formatPreviewCurrency(row.grandTotal, row.currencyCode),
  },
  {
    id: "actions",
    header: "Actions",
    // Builds the row-level View link to the detail preview.
    render: (row) => (
      <Link
        href={`/preview/orders/${row.id}`}
        className="font-medium text-brand-700 hover:text-brand-900"
      >
        View
      </Link>
    ),
  },
];

// Renders the fictional parent-order queue with local controls.
export function OrdersListing() {
  const id = useId();
  const { orders } = useOrderPreview();
  const [search, setSearch] = useState("");
  const [state, setState] = useState("all");
  const [payment, setPayment] = useState("all");
  const [split, setSplit] = useState("all");
  const [sort, setSort] = useState<string>("recent");
  const [previewState, setPreviewState] = useState<PreviewState>("data");
  const [page, setPage] = useState(1);

  // Derives filtered and sorted preview orders from local control values.
  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    // Keeps only orders that satisfy all active search and filter controls.
    const matches = orders.filter((order) => {
      // Joins vendor labels so search can match any split unit vendor.
      const vendorLabels = order.fulfilmentUnits
        .map((unit) => unit.vendorLabel)
        .join(" ");
      const matchesQuery =
        !query ||
        order.orderNumber.toLowerCase().includes(query) ||
        order.id.toLowerCase().includes(query) ||
        order.customer.displayNameLabel.toLowerCase().includes(query) ||
        order.customer.reference.toLowerCase().includes(query) ||
        vendorLabels.toLowerCase().includes(query);
      const matchesState = state === "all" || order.stateLabel === state;
      const matchesPayment =
        payment === "all" || order.paymentStateLabel === payment;
      const splitSummary = getOrderSplitSummary(order);
      const matchesSplit =
        split === "all" ||
        (split === "single" && splitSummary.unitCount === 1) ||
        (split === "split" && splitSummary.unitCount > 1);
      return matchesQuery && matchesState && matchesPayment && matchesSplit;
    });

    // Sorts a copied match array by the selected local sort mode.
    return [...matches].sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.placedAtSortKey.localeCompare(b.placedAtSortKey);
        case "amount-desc":
          return b.grandTotal - a.grandTotal;
        case "amount-asc":
          return a.grandTotal - b.grandTotal;
        default:
          return b.placedAtSortKey.localeCompare(a.placedAtSortKey);
      }
    });
  }, [orders, search, state, payment, split, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = filteredOrders.slice(startIndex, startIndex + pageSize);
  const resultLabel = filteredOrders.length
    ? `Showing ${startIndex + 1}–${startIndex + pageRows.length} of ${filteredOrders.length} fictional parent orders`
    : "No fictional parent orders match the current filters";

  // Restores every local preview control to its initial value.
  function resetFilters() {
    setSearch("");
    setState("all");
    setPayment("all");
    setSplit("all");
    setSort("recent");
    setPreviewState("data");
    setPage(1);
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <PreviewBanner />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="admin-eyebrow">Orders</p>
          <h1 id="orders-heading" className="admin-page-title mt-1.5">
            Orders overview
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Fictional parent-order preview. Search, filters, sorting and
            pagination change local in-memory state only. Each row represents a
            customer-facing parent order with documented split-order indicators.
          </p>
        </div>
        <FictionalDataBadge label="ALL VALUES FICTIONAL" />
      </header>

      <FormNotice tone="info" title="Unresolved order workflow decisions">
        Order and payment state labels are illustrative preview values reused
        from the existing Admin dashboard specimen. Exact state machines,
        transition rules, vendor deadlines, cancellation/refund policy and
        shipment providers remain unresolved (DEC-021, DEC-004, DEC-005,
        DEC-006). No workflow, cancellation, refund, dispatch or bulk action is
        implemented.
      </FormNotice>

      <FilterBar
        heading="Order filters"
        headingId={`${id}-filters-heading`}
        description="All filters run against fictional in-memory parent orders only."
      >
        <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <div>
            <label htmlFor={`${id}-search`} className="admin-label">
              Search
            </label>
            {/* Updates the local search query and returns to page 1. */}
            <input
              id={`${id}-search`}
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Order, customer or vendor"
              className={controlClass}
            />
          </div>
          <div>
            <label htmlFor={`${id}-state`} className="admin-label">
              Order state
            </label>
            {/* Applies the selected fictional order-state filter and resets pagination. */}
            <select
              id={`${id}-state`}
              value={state}
              onChange={(event) => {
                setState(event.target.value);
                setPage(1);
              }}
              className={controlClass}
            >
              <option value="all">All fictional states</option>
              {/* Builds one select option from each fictional order-state label. */}
              {ORDER_STATE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option} (fictional)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-payment`} className="admin-label">
              Payment state
            </label>
            {/* Applies the selected fictional payment-state filter and resets pagination. */}
            <select
              id={`${id}-payment`}
              value={payment}
              onChange={(event) => {
                setPayment(event.target.value);
                setPage(1);
              }}
              className={controlClass}
            >
              <option value="all">All fictional states</option>
              {/* Builds one select option from each fictional payment-state label. */}
              {PAYMENT_STATE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option} (fictional)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-split`} className="admin-label">
              Split arrangement
            </label>
            {/* Applies the selected split-arrangement filter and resets pagination. */}
            <select
              id={`${id}-split`}
              value={split}
              onChange={(event) => {
                setSplit(event.target.value);
                setPage(1);
              }}
              className={controlClass}
            >
              {/* Builds one select option from each local split-arrangement choice. */}
              {splitOptions.map((option) => (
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
            {/* Changes the sort mode for the local preview queue. */}
            <select
              id={`${id}-sort`}
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className={controlClass}
            >
              {/* Builds one select option from each local sort mode. */}
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-state-preview`} className="admin-label">
              Preview state
            </label>
            {/* Narrows the selected string to PreviewState for the layout specimen. */}
            <select
              id={`${id}-state-preview`}
              value={previewState}
              onChange={(event) =>
                setPreviewState(event.target.value as PreviewState)
              }
              className={controlClass}
            >
              {/* Builds one select option for each local UI-state specimen. */}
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
        <LoadingState label="Loading fictional order rows" />
      ) : previewState === "error" ? (
        <ErrorState
          title="Fictional order list could not be rendered"
          description="This is a local state specimen. No request failed and no order changed."
        />
      ) : previewState === "empty" ? (
        <EmptyState
          title="No fictional orders are displayed"
          description="This specimen shows the empty layout without querying a backend."
        />
      ) : (
        <section
          aria-labelledby="order-table-heading"
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="order-table-heading"
              className="text-base font-semibold text-ink-900"
            >
              Parent order queue
            </h2>
            <FictionalDataBadge label="FICTIONAL ROWS" />
          </div>
          <div className="mt-4">
            {filteredOrders.length ? (
              // Uses the fictional parent-order ID as the stable row key.
              <DataTable
                caption="Fictional parent order management rows"
                columns={columns}
                rows={pageRows}
                getRowKey={(row) => row.id}
                scrollLabel="Fictional orders table, horizontally scrollable"
              />
            ) : (
              <EmptyState
                title="No fictional orders match these filters"
                description="Adjust the local search, state, payment, split or sort controls."
              />
            )}
          </div>
          <div className="mt-4">
            {/* Moves one page back without going below the first page. */}
            {/* Moves one page forward without exceeding the last page. */}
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
