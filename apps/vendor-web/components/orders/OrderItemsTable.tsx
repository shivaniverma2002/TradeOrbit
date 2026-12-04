import { DataTable } from "@/components/portal/DataTable";
import type { DataTableColumn } from "@/components/portal/DataTable";
import { OrderDetailPanel } from "@/components/orders/OrderDetailPanel";
import { formatSampleQuantity } from "@/lib/orders-format";
import type { SampleOrder, SampleOrderItem } from "@/lib/orders-types";

export function OrderItemsTable({ order }: Readonly<{ order: SampleOrder }>) {
  const columns: DataTableColumn<SampleOrderItem>[] = [
    {
      key: "product",
      header: "Product",
      cell: (item) => (
        <div>
          <p className="font-semibold text-ink-900">{item.title}</p>
          <p className="mt-1 text-xs text-ink-500">{item.sku}</p>
        </div>
      ),
    },
    {
      key: "variant",
      header: "Variant",
      cell: (item) => <span className="text-ink-700">{item.variantLabel}</span>,
    },
    {
      key: "quantity",
      header: "Quantity",
      className: "text-right",
      cell: (item) => (
        <span className="font-semibold text-ink-900">{item.quantity}</span>
      ),
    },
    {
      key: "unitPrice",
      header: "Unit price",
      className: "text-right",
      cell: (item) => <span>{item.unitPriceLabel}</span>,
    },
    {
      key: "lineTotal",
      header: "Line total",
      className: "text-right",
      cell: (item) => (
        <span className="font-semibold text-ink-900">
          {item.lineTotalLabel}
        </span>
      ),
    },
  ];

  const totalQuantity = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return (
    <OrderDetailPanel
      id="order-items-title"
      title="Ordered products and pricing"
      description="Sample line items and recorded prices. No catalogue or payment record is connected."
    >
      <DataTable
        caption={`Sample items for ${order.orderNumber}`}
        columns={columns}
        rows={order.items}
        rowKey={(item) => item.id}
        emptyMessage="No sample line items are recorded for this order."
      />
      <p className="mt-4 text-xs leading-5 text-ink-500">
        {formatSampleQuantity(totalQuantity)} across {order.items.length} sample
        line
        {order.items.length === 1 ? "" : "s"}.
      </p>
    </OrderDetailPanel>
  );
}
