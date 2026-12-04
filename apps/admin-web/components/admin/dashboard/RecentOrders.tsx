"use client";

import { useId, useMemo, useState } from "react";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FilterBar } from "@/components/admin/FilterBar";
import { Pagination } from "@/components/admin/Pagination";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { EmptyState } from "@/components/admin/states";
import {
  formatCurrency,
  type OrderRow,
} from "@/lib/admin/dashboard-preview-data";

const pageSize = 5;

const paymentOptions = ["Paid", "Pending", "Refunded"] as const;
const fulfilmentOptions = [
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

const columns: readonly DataTableColumn<OrderRow>[] = [
  {
    id: "id",
    header: "Order ID",
    className: "whitespace-nowrap font-medium",
    // Displays the fictional order identifier as plain text.
    render: (row) => row.id,
  },
  // Displays the fictional customer name as plain text.
  { id: "customer", header: "Customer", render: (row) => row.customer },
  {
    id: "date",
    header: "Date",
    className: "whitespace-nowrap",
    // Displays the fictional order date as plain text.
    render: (row) => row.date,
  },
  {
    id: "amount",
    header: "Amount (fictional)",
    className: "whitespace-nowrap",
    // Converts the fictional numeric amount into formatted preview currency.
    render: (row) => formatCurrency(row.amount),
  },
  {
    id: "payment",
    header: "Payment status",
    className: "whitespace-nowrap",
    // Shows the fictional payment state in a badge, labelled as fictional.
    render: (row) => <StatusBadge>{row.paymentStatus} (fictional)</StatusBadge>,
  },
  {
    id: "fulfilment",
    header: "Fulfilment status",
    className: "whitespace-nowrap",
    // Shows the fictional fulfilment state in a badge, labelled as fictional.
    render: (row) => (
      <StatusBadge>{row.fulfilmentStatus} (fictional)</StatusBadge>
    ),
  },
];

const controlClass = "admin-control h-10";

/**
 * FUNCTION: RecentOrders
 *
 * PURPOSE:
 * Displays a searchable, filterable and paginated table of fictional recent
 * orders for the selected preview window.
 *
 * INPUT:
 * - orders: `readonly OrderRow[]` from the selected fictional dashboard data.
 * - rangeLabel: `string` naming the preview window in the caption and subtitle.
 *
 * HOW IT WORKS:
 * 1. Creates a stable `useId` prefix for the filter control labels and keeps
 *    search text, two status filters and the page number in local state.
 * 2. Derives `filteredOrders` with `useMemo` from the local rows and filters.
 * 3. Computes `totalPages`, clamps the visible `currentPage`, slices the rows
 *    for that page and builds a human-readable result label.
 * 4. Renders filter controls, either a `DataTable` or an `EmptyState`, and a
 *    `Pagination` component whose handlers update only local page state.
 *
 * OUTPUT:
 * A preview section with a fictional order table and local pagination controls.
 *
 * USED IN:
 * Rendered in the lower grid of `DashboardPreview` beside `RecentActivity`.
 *
 * IMPORTANT NOTES:
 * This is a client component because it uses hooks. Filtering and pagination
 * run entirely in memory against fictional rows; no API call, persistence or
 * real order operation occurs.
 */
export function RecentOrders({
  orders,
  rangeLabel,
}: Readonly<{
  orders: readonly OrderRow[];
  rangeLabel: string;
}>) {
  const id = useId();
  const [search, setSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [fulfilmentStatus, setFulfilmentStatus] = useState("all");
  const [page, setPage] = useState(1);

  /**
   * FUNCTION: useMemo callback
   *
   * PURPOSE:
   * Recomputes the locally filtered order list when its inputs change.
   *
   * INPUT:
   * - None; all values are read from the component scope.
   *
   * HOW IT WORKS:
   * 1. Trims and lowercases `search` into a reusable query string.
   * 2. Calls `orders.filter(...)` with that query and the current status
   *    filters.
   * 3. Returns the resulting array for downstream pagination and rendering.
   *
   * OUTPUT:
   * An `OrderRow[]` containing the matching fictional orders.
   *
   * USED IN:
   * Drives `totalPages`, `pageRows`, `resultLabel` and the table/empty branch.
   *
   * IMPORTANT NOTES:
   * Dependencies are `[orders, search, paymentStatus, fulfilmentStatus]`.
   * `page` is intentionally absent because pagination is applied after the
   * filtered list is derived; nothing here queries a backend.
   */
  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      /**
       * FUNCTION: orders.filter callback
       *
       * PURPOSE:
       * Decides whether one fictional order matches all active local filters.
       *
       * INPUT:
       * - order: an `OrderRow` with id, customer, payment and fulfilment data.
       *
       * HOW IT WORKS:
       * 1. Sets `matchesQuery` when the query is empty, or when the lowercased
       *    order id or customer name contains it.
       * 2. Sets `matchesPayment` when the payment filter is `"all"` or equals
       *    the order's payment status.
       * 3. Sets `matchesFulfilment` when the fulfilment filter is `"all"` or
       *    equals the order's fulfilment status.
       * 4. Returns the logical AND of the three checks.
       *
       * OUTPUT:
       * A boolean indicating whether the row belongs in `filteredOrders`.
       *
       * USED IN:
       * The `orders.filter` call inside the `useMemo` callback.
       *
       * IMPORTANT NOTES:
       * All comparisons are case-insensitive only for search text; status
       * comparisons use the exact fictional option strings.
       */
      const matchesQuery =
        !query ||
        order.id.toLowerCase().includes(query) ||
        order.customer.toLowerCase().includes(query);
      const matchesPayment =
        paymentStatus === "all" || order.paymentStatus === paymentStatus;
      const matchesFulfilment =
        fulfilmentStatus === "all" ||
        order.fulfilmentStatus === fulfilmentStatus;
      return matchesQuery && matchesPayment && matchesFulfilment;
    });
  }, [orders, search, paymentStatus, fulfilmentStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = filteredOrders.slice(startIndex, startIndex + pageSize);
  const resultLabel = filteredOrders.length
    ? `Showing ${startIndex + 1}–${startIndex + pageRows.length} of ${filteredOrders.length} fictional orders`
    : "No fictional orders match the current filters";

  /**
   * FUNCTION: resetFilters
   *
   * PURPOSE:
   * Restores the order table to its unfiltered first page.
   *
   * INPUT:
   * - None
   *
   * HOW IT WORKS:
   * 1. Clears the local search string.
   * 2. Resets both status selects to their `"all"` sentinel value.
   * 3. Returns pagination to page 1.
   *
   * OUTPUT:
   * No value is returned; the four state updates trigger a local re-render.
   *
   * USED IN:
   * The `onClick` handler of the Reset button in the order table filters.
   *
   * IMPORTANT NOTES:
   * This only changes UI state. It does not mutate the fictional order data or
   * communicate with a server.
   */
  function resetFilters() {
    setSearch("");
    setPaymentStatus("all");
    setFulfilmentStatus("all");
    setPage(1);
  }

  // Builds select choices from the static fictional payment states.
  // Builds select choices from the static fictional fulfilment states.
  // Previous handler clamps the page to the valid lower bound.
  // Next handler clamps the page to the valid upper bound.
  return (
    <section
      id="recent-orders"
      aria-labelledby="recent-orders-heading"
      className="scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="recent-orders-heading"
            className="text-base font-semibold text-ink-900"
          >
            Recent orders
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-500">
            Fictional {rangeLabel} orders. Search and filters update this local
            preview only.
          </p>
        </div>
        <FictionalDataBadge label="FICTIONAL ROWS" />
      </div>

      <div className="mt-4">
        <FilterBar
          heading="Order table filters"
          headingId={`${id}-filters-heading`}
          description="All filters run against fictional in-memory rows only."
        >
          <div className="grid w-full gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div>
              <label htmlFor={`${id}-search`} className="admin-label">
                Search orders
              </label>
              <input
                id={`${id}-search`}
                type="search"
                value={search}
                onChange={(event) => {
                  // Typing here narrows the local rows and returns to page 1.
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Order ID or customer"
                className={controlClass}
              />
            </div>
            <div>
              <label htmlFor={`${id}-payment`} className="admin-label">
                Payment status
              </label>
              <select
                id={`${id}-payment`}
                value={paymentStatus}
                onChange={(event) => {
                  // Changing this select narrows local rows and resets pagination.
                  setPaymentStatus(event.target.value);
                  setPage(1);
                }}
                className={controlClass}
              >
                <option value="all">All fictional statuses</option>
                {paymentOptions.map((option) => (
                  <option key={option} value={option}>
                    {option} (fictional)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-fulfilment`} className="admin-label">
                Fulfilment status
              </label>
              <select
                id={`${id}-fulfilment`}
                value={fulfilmentStatus}
                onChange={(event) => {
                  // Changing this select narrows local rows and resets pagination.
                  setFulfilmentStatus(event.target.value);
                  setPage(1);
                }}
                className={controlClass}
              >
                <option value="all">All fictional statuses</option>
                {fulfilmentOptions.map((option) => (
                  <option key={option} value={option}>
                    {option} (fictional)
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-steel-200 bg-white px-3 text-[13px] font-medium text-ink-700 transition-colors hover:border-brand-600 hover:text-brand-700"
              >
                Reset
              </button>
            </div>
          </div>
        </FilterBar>
      </div>

      <div className="admin-card mt-4 p-4 sm:p-5">
        {filteredOrders.length ? (
          // Uses the fictional order id as the stable React row key.
          <DataTable
            caption={`Fictional recent orders for the ${rangeLabel} preview window`}
            columns={columns}
            rows={pageRows}
            getRowKey={(row) => row.id}
            scrollLabel="Fictional recent orders table, horizontally scrollable"
          />
        ) : (
          <EmptyState
            title="No fictional orders match these filters"
            description="Adjust the local search or status filters. No backend data was queried."
          />
        )}
        <div className="mt-4">
          {/* Previous moves toward page 1 without going below it. */}
          {/* Next advances toward totalPages without exceeding it. */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPrevious={() => setPage(Math.max(1, currentPage - 1))}
            onNext={() => setPage(Math.min(totalPages, currentPage + 1))}
            resultLabel={resultLabel}
          />
        </div>
      </div>
    </section>
  );
}
