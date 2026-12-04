"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { BulkOrderActions } from "@/components/orders/BulkOrderActions";
import type { BulkRunResult } from "@/components/orders/BulkOrderActions";
import { OrdersFilters } from "@/components/orders/OrdersFilters";
import { OrdersStatusBadge } from "@/components/orders/OrdersStatusBadge";
import { OrdersStatusSummary } from "@/components/orders/OrdersStatusSummary";
import { DataTable } from "@/components/portal/DataTable";
import type { DataTableColumn } from "@/components/portal/DataTable";
import {
  compareSampleOrders,
  isSampleOrderStatus,
  isSampleSortDirection,
  isSampleSortKey,
} from "@/lib/orders-preview";
import type { SampleSortDirection, SampleSortKey } from "@/lib/orders-preview";
import { useOrdersStore } from "@/lib/orders-store";
import type { SampleOrder, SampleOrderStatus } from "@/lib/orders-types";

export function OrdersTable() {
  const { snapshot } = useOrdersStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialStatus = searchParams.get("status");
  const initialSort = searchParams.get("sort") ?? "date";
  const initialDirection = searchParams.get("direction") ?? "desc";

  const [query, setQuery] = useState(searchParams.get("order") ?? "");
  const [status, setStatus] = useState<SampleOrderStatus | "All">(
    isSampleOrderStatus(initialStatus) ? initialStatus : "All",
  );
  const [sort, setSort] = useState<SampleSortKey>(
    isSampleSortKey(initialSort) ? initialSort : "date",
  );
  const [direction, setDirection] = useState<SampleSortDirection>(
    isSampleSortDirection(initialDirection) ? initialDirection : "desc",
  );

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = snapshot.orders.filter((order) => {
      const matchesStatus = status === "All" || order.sampleStatus === status;
      const products = order.items
        .map((item) => `${item.title} ${item.sku} ${item.variantLabel}`)
        .join(" ");
      const haystack =
        `${order.id} ${order.orderNumber} ${order.customerLabel} ${products}`.toLowerCase();

      return matchesStatus && haystack.includes(needle);
    });

    return filtered.sort((a, b) => {
      const comparison = compareSampleOrders(a, b, sort);
      return direction === "asc" ? comparison : -comparison;
    });
  }, [direction, query, snapshot.orders, sort, status]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkResult, setBulkResult] = useState<BulkRunResult | null>(null);
  const visibleIdsKey = rows.map((order) => order.id).join("|");

  useEffect(() => {
    const visibleIds = new Set(visibleIdsKey ? visibleIdsKey.split("|") : []);
    setSelectedIds((current) => current.filter((id) => visibleIds.has(id)));
  }, [visibleIdsKey]);

  const selectedVisibleOrders = useMemo(() => {
    const selected = new Set(selectedIds);
    return rows.filter((order) => selected.has(order.id));
  }, [rows, selectedIds]);

  const allVisibleSelected =
    rows.length > 0 && selectedVisibleOrders.length === rows.length;
  const selectedIdsKey = selectedVisibleOrders
    .map((order) => order.id)
    .join("|");

  const toggleRow = (orderId: string) => {
    setBulkResult(null);
    setSelectedIds((current) =>
      current.includes(orderId)
        ? current.filter((id) => id !== orderId)
        : [...current, orderId],
    );
  };

  const toggleAllVisible = () => {
    setBulkResult(null);
    const visibleIds = rows.map((order) => order.id);
    setSelectedIds((current) => {
      const next = new Set(current);
      const allSelected = visibleIds.every((id) => next.has(id));

      if (allSelected) {
        for (const id of visibleIds) {
          next.delete(id);
        }
      } else {
        for (const id of visibleIds) {
          next.add(id);
        }
      }

      return [...next];
    });
  };

  const clearSelection = () => setSelectedIds([]);

  const handleClearSelection = () => {
    setBulkResult(null);
    clearSelection();
  };

  const handleBulkCompleted = (result: BulkRunResult) => {
    setBulkResult(result);
    clearSelection();
  };

  const clearFilters = () => {
    setBulkResult(null);
    setQuery("");
    setStatus("All");
    setSort("date");
    setDirection("desc");
    router.replace("/orders/list", { scroll: false });
  };

  const columns: DataTableColumn<SampleOrder>[] = [
    {
      key: "selection",
      header: "Select",
      cell: (order) => (
        <input
          type="checkbox"
          aria-label={`Select sample order ${order.orderNumber}`}
          checked={selectedIds.includes(order.id)}
          onChange={() => toggleRow(order.id)}
          className="size-4 rounded border-ink-300 text-brand-700 accent-brand-700"
        />
      ),
    },
    {
      key: "order",
      header: "Sample order",
      cell: (order) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink-950">
            <Link
              href={`/orders/${encodeURIComponent(order.id)}`}
              className="underline-offset-4 hover:underline"
            >
              {order.orderNumber}
            </Link>
          </p>
          <p className="mt-1 font-mono text-xs text-ink-500">{order.id}</p>
        </div>
      ),
    },
    {
      key: "account",
      header: "Sample account",
      cell: (order) => (
        <span className="whitespace-nowrap text-xs text-ink-700">
          {order.customerLabel}
        </span>
      ),
    },
    {
      key: "products",
      header: "Product labels",
      cell: (order) => (
        <span className="text-xs text-ink-700">
          {order.items.map((item) => item.title).join(", ")}
        </span>
      ),
    },
    {
      key: "date",
      header: "Sample date",
      cell: (order) => (
        <span className="whitespace-nowrap text-xs text-ink-500">
          {order.placedAtLabel}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Sample amount",
      cell: (order) => (
        <span className="whitespace-nowrap font-semibold text-ink-950">
          {order.grandTotalLabel}
        </span>
      ),
    },
    {
      key: "status",
      header: "Sample status",
      cell: (order) => <OrdersStatusBadge status={order.sampleStatus} />,
    },
  ];

  return (
    <div className="min-w-0 space-y-6">
      <OrdersStatusSummary activeStatus={status} onSelectStatus={setStatus} />
      <OrdersFilters
        query={query}
        status={status}
        sort={sort}
        direction={direction}
        onQueryChange={setQuery}
        onSortChange={setSort}
        onDirectionChange={setDirection}
        onClear={clearFilters}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.25rem] border border-ink-950/5 bg-white p-4 shadow-sm">
        <label className="flex min-w-0 items-center gap-3 text-sm font-medium text-ink-700">
          <input
            type="checkbox"
            aria-label="Select all visible sample orders"
            checked={allVisibleSelected}
            onChange={toggleAllVisible}
            disabled={rows.length === 0}
            className="size-4 rounded border-ink-300 text-brand-700 accent-brand-700"
          />
          <span>Select all visible sample orders</span>
        </label>
        <div className="flex items-center gap-3">
          <span className="text-xs text-ink-500">
            {selectedVisibleOrders.length} selected
          </span>
          <button
            type="button"
            onClick={handleClearSelection}
            disabled={selectedVisibleOrders.length === 0}
            className="h-10 rounded-2xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 transition enabled:hover:border-brand-200 enabled:hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Clear selection
          </button>
        </div>
        {bulkResult ? (
          <div className="w-full">
            <FormNotice
              tone={bulkResult.errors > 0 ? "error" : "success"}
              title={
                bulkResult.errors > 0
                  ? "Bulk preview completed with errors"
                  : "Bulk preview complete"
              }
            >
              <p>
                {bulkResult.accepted} accepted · {bulkResult.skipped} skipped ·{" "}
                {bulkResult.errors} failed.
              </p>
              {bulkResult.failedReferences.length > 0 ? (
                <p className="mt-1">
                  Failed references: {bulkResult.failedReferences.join(", ")}.
                </p>
              ) : null}
            </FormNotice>
          </div>
        ) : null}
      </div>
      {selectedVisibleOrders.length > 0 ? (
        <BulkOrderActions
          key={selectedIdsKey}
          orders={selectedVisibleOrders}
          onCompleted={handleBulkCompleted}
        />
      ) : null}
      <DataTable
        caption="Sample order listing"
        columns={columns}
        rows={rows}
        rowKey={(order) => order.id}
        emptyMessage="No sample orders match these local filters."
      />
      {rows.length === 0 ? (
        <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-ink-900">
            Empty sample result
          </p>
          <p className="mt-2 text-xs leading-5 text-ink-500">
            No in-memory sample order matches the current search and status
            filter. Reset the local controls to show all sample orders.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 h-11 rounded-2xl bg-brand-700 px-5 text-sm font-semibold text-white transition hover:bg-brand-800"
          >
            Reset sample filters
          </button>
        </div>
      ) : null}
      <p className="text-xs leading-5 text-ink-500">
        Search, filters and sorting run locally against sample rows. No order
        service is queried and no authoritative status rules are applied.
      </p>
    </div>
  );
}
