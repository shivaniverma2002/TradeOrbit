import { DataTable } from "@/components/portal/DataTable";
import type { DataTableColumn } from "@/components/portal/DataTable";
import { StatusPill } from "@/components/portal/StatusPill";
import type { PortalOrder } from "@/lib/vendor-types";

const columns: DataTableColumn<PortalOrder>[] = [
  {
    key: "order",
    header: "Sample order",
    cell: (order) => (
      <div>
        <p className="font-semibold text-ink-900">{order.id}</p>
        <p className="mt-1 text-xs text-ink-500">{order.customer}</p>
      </div>
    )
  },
  {
    key: "items",
    header: "Items",
    cell: (order) => `${order.itemCount}`
  },
  {
    key: "total",
    header: "Illustrative total",
    cell: (order) => (
      <div>
        <p className="font-semibold text-ink-900">{order.total}</p>
        <p className="mt-1 text-xs text-ink-500">{order.placedAt}</p>
      </div>
    )
  },
  {
    key: "status",
    header: "Sample status",
    cell: (order) => <StatusPill status={order.status} tone={order.statusTone} />
  }
];

export function RecentOrdersTable({ orders }: Readonly<{ orders: PortalOrder[] }>) {
  return (
    <section aria-labelledby="recent-orders-heading" className="min-w-0">
      <div className="mb-3">
        <h2 id="recent-orders-heading" className="text-lg font-semibold text-ink-950">
          Recent sample orders
        </h2>
        <p className="mt-1 text-xs text-ink-500">Representative rows for layout preview only.</p>
      </div>
      <DataTable
        caption="Recent illustrative vendor orders"
        columns={columns}
        rows={orders}
        rowKey={(order) => order.id}
        emptyMessage="No sample orders are available."
      />
    </section>
  );
}
