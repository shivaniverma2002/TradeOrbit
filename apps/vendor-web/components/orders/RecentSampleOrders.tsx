"use client";

import Link from "next/link";
import { DataTable } from "@/components/portal/DataTable";
import type { DataTableColumn } from "@/components/portal/DataTable";
import { sampleDateValue } from "@/lib/orders-preview";
import { useOrdersStore } from "@/lib/orders-store";
import type { SampleOrder } from "@/lib/orders-types";
import { OrdersStatusBadge } from "@/components/orders/OrdersStatusBadge";

export function RecentSampleOrders() {
  const { snapshot } = useOrdersStore();
  const rows = [...snapshot.orders]
    .sort(
      (a, b) =>
        sampleDateValue(b.placedAtLabel) - sampleDateValue(a.placedAtLabel),
    )
    .slice(0, 5);

  const columns: DataTableColumn<SampleOrder>[] = [
    {
      key: "order",
      header: "Sample order",
      cell: (order) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink-950">{order.orderNumber}</p>
          <p className="mt-1 font-mono text-xs text-ink-500">{order.id}</p>
        </div>
      ),
    },
    {
      key: "products",
      header: "Sample products",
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
    {
      key: "view",
      header: "Sample detail",
      cell: (order) => (
        <Link
          href={`/orders/${encodeURIComponent(order.id)}`}
          className="whitespace-nowrap font-semibold text-brand-800 underline-offset-4 hover:underline"
        >
          View sample detail
        </Link>
      ),
    },
  ];

  return (
    <section aria-labelledby="recent-sample-orders-title" className="min-w-0">
      <div className="mb-3">
        <h2
          id="recent-sample-orders-title"
          className="text-lg font-semibold text-ink-950"
        >
          Recent sample orders
        </h2>
        <p className="mt-1 text-xs text-ink-500">
          Five illustrative parent orders ordered by sample date label.
        </p>
      </div>
      <DataTable
        caption="Recent sample vendor orders"
        columns={columns}
        rows={rows}
        rowKey={(order) => order.id}
        emptyMessage="No sample orders are available in this preview."
      />
      <p className="mt-3 text-xs leading-5 text-ink-500">
        Links open the read-only sample order detail preview. No order state can
        be changed from the detail view.
      </p>
    </section>
  );
}
