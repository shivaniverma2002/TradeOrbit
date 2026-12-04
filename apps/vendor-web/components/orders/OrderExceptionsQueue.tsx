"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SelectField } from "@/components/common/SelectField";
import { DataTable } from "@/components/portal/DataTable";
import type { DataTableColumn } from "@/components/portal/DataTable";
import { StatusPill } from "@/components/portal/StatusPill";
import { OrdersStatusBadge } from "@/components/orders/OrdersStatusBadge";
import {
  deriveSampleExceptions,
  sampleExceptionTone,
  sampleExceptionTypeOptions,
  sampleOrderStatusOptions,
} from "@/lib/orders-preview";
import type {
  SampleExceptionType,
  SampleOrderException,
} from "@/lib/orders-preview";
import { useOrdersStore } from "@/lib/orders-store";
import type { SampleOrderStatus } from "@/lib/orders-types";

export function OrderExceptionsQueue() {
  const { snapshot } = useOrdersStore();
  const [type, setType] = useState<SampleExceptionType | "All">("All");
  const [status, setStatus] = useState<SampleOrderStatus | "All">("All");

  const allRecords = useMemo(
    () => deriveSampleExceptions(snapshot),
    [snapshot],
  );

  const rows = useMemo(
    () =>
      allRecords.filter(
        (record) =>
          (type === "All" || record.type === type) &&
          (status === "All" || record.sampleStatus === status),
      ),
    [allRecords, status, type],
  );

  const hasFilters = type !== "All" || status !== "All";
  const clearFilters = () => {
    setType("All");
    setStatus("All");
  };

  const columns: DataTableColumn<SampleOrderException>[] = [
    {
      key: "type",
      header: "Sample exception",
      cell: (record) => (
        <div className="min-w-0">
          <StatusPill
            status={`Sample: ${record.type}`}
            tone={sampleExceptionTone(record.type)}
          />
          <p className="mt-2 font-mono text-xs text-ink-500">{record.id}</p>
        </div>
      ),
    },
    {
      key: "order",
      header: "Sample order",
      cell: (record) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink-950">{record.orderNumber}</p>
          <p className="mt-1 font-mono text-xs text-ink-500">
            {record.orderId}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Sample status",
      cell: (record) => <OrdersStatusBadge status={record.sampleStatus} />,
    },
    {
      key: "detail",
      header: "Preview detail",
      cell: (record) => (
        <div className="min-w-0">
          <p className="text-xs text-ink-700">{record.detail}</p>
          {record.unitLabel ? (
            <p className="mt-1 text-xs text-ink-500">{record.unitLabel}</p>
          ) : null}
        </div>
      ),
    },
    {
      key: "amount",
      header: "Sample amount",
      cell: (record) => (
        <span className="whitespace-nowrap font-semibold text-ink-950">
          {record.sampleAmountLabel}
        </span>
      ),
    },
    {
      key: "view",
      header: "Sample detail",
      cell: (record) => {
        const orderExists = snapshot.orders.some(
          (order) => order.id === record.orderId,
        );

        return orderExists ? (
          <Link
            href={`/orders/${encodeURIComponent(record.orderId)}`}
            className="whitespace-nowrap font-semibold text-brand-800 underline-offset-4 hover:underline"
          >
            View sample detail
          </Link>
        ) : (
          <span className="whitespace-nowrap text-xs text-ink-500">
            Order unavailable in sample preview
          </span>
        );
      },
    },
  ];

  return (
    <div className="min-w-0 space-y-6">
      <section
        aria-label="Sample exception filters"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end"
      >
        <SelectField
          id="exception-type"
          label="Exception type"
          value={type}
          onChange={(event) =>
            setType(event.target.value as SampleExceptionType | "All")
          }
          options={sampleExceptionTypeOptions}
          hint="Derived from sample rows only."
        />
        <SelectField
          id="exception-status"
          label="Sample status"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as SampleOrderStatus | "All")
          }
          options={sampleOrderStatusOptions}
        />
        <button
          type="button"
          onClick={clearFilters}
          disabled={!hasFilters}
          className="h-12 rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Clear sample filters
        </button>
      </section>

      <DataTable
        caption="Sample order exception queue"
        columns={columns}
        rows={rows}
        rowKey={(record) => record.id}
        emptyMessage="No sample exceptions match these local filters."
      />

      {rows.length === 0 ? (
        <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-ink-900">
            Clear sample exception state
          </p>
          <p className="mt-2 text-xs leading-5 text-ink-500">
            No queue items match the selected exception type and sample status.
            Reset the local filters to show the full sample queue.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="mt-4 h-11 rounded-2xl bg-brand-700 px-5 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Reset sample filters
          </button>
        </div>
      ) : null}

      <p className="text-xs leading-5 text-ink-500">
        Exceptions are illustrative labels derived from in-memory sample rows.
        They are not an authoritative queue, deadline or fulfilment rule. Links
        open the read-only sample order detail preview.
      </p>
    </div>
  );
}
