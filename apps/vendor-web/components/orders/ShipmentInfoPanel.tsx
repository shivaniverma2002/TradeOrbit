import { DataTable } from "@/components/portal/DataTable";
import type { DataTableColumn } from "@/components/portal/DataTable";
import { StatusPill } from "@/components/portal/StatusPill";
import { OrderDetailPanel } from "@/components/orders/OrderDetailPanel";
import { formatSampleShipmentStatus } from "@/lib/orders-format";
import { sampleShipmentStatusTone } from "@/lib/orders-preview";
import type { SampleFulfilmentUnit, SampleOrder } from "@/lib/orders-types";

export function ShipmentInfoPanel({ order }: Readonly<{ order: SampleOrder }>) {
  const columns: DataTableColumn<SampleFulfilmentUnit>[] = [
    {
      key: "unit",
      header: "Fulfilment unit",
      cell: (unit) => (
        <div>
          <p className="font-semibold text-ink-900">{unit.vendorLabel}</p>
          <p className="mt-1 text-xs text-ink-500">{unit.warehouseLabel}</p>
        </div>
      ),
    },
    {
      key: "carrier",
      header: "Carrier",
      cell: (unit) => <span>{unit.shipment.carrierLabel}</span>,
    },
    {
      key: "tracking",
      header: "Tracking",
      cell: (unit) => (
        <span className="font-mono text-xs text-ink-700">
          {unit.shipment.trackingLabel}
        </span>
      ),
    },
    {
      key: "status",
      header: "Sample shipment status",
      cell: (unit) => (
        <StatusPill
          status={formatSampleShipmentStatus(unit.shipment.sampleStatus)}
          tone={sampleShipmentStatusTone(unit.shipment.sampleStatus)}
        />
      ),
    },
    {
      key: "updated",
      header: "Updated",
      cell: (unit) => (
        <span className="text-xs text-ink-600">
          {unit.shipment.updatedAtLabel}
        </span>
      ),
    },
  ];

  return (
    <OrderDetailPanel
      id="shipment-info-title"
      title="Shipment information and status"
      description="Illustrative carrier labels and shipment milestones recorded in this preview."
    >
      <DataTable
        caption={`Sample shipments for ${order.orderNumber}`}
        columns={columns}
        rows={order.fulfilmentUnits}
        rowKey={(unit) => unit.shipment.id}
        emptyMessage="No sample shipment records are associated with this order."
      />
      <p className="mt-4 text-sm leading-6 text-ink-500">
        Shipment records are sample-only. No carrier, tracking service, label
        provider or delivery status is connected.
      </p>
    </OrderDetailPanel>
  );
}
