import { DataTable } from "@/components/portal/DataTable";
import type { DataTableColumn } from "@/components/portal/DataTable";
import { StatusPill } from "@/components/portal/StatusPill";
import { FulfilmentStageForm } from "@/components/orders/FulfilmentStageForm";
import { OrderDetailPanel } from "@/components/orders/OrderDetailPanel";
import { PartialFulfilmentForm } from "@/components/orders/PartialFulfilmentForm";
import {
  formatSampleFulfilmentStatus,
  formatSampleProgress,
} from "@/lib/orders-format";
import { sampleFulfilmentStatusTone } from "@/lib/orders-preview";
import type {
  SampleFulfilmentUnit,
  SampleFulfilmentUnitLine,
  SampleOrder,
} from "@/lib/orders-types";

export function FulfilmentUnitsPanel({
  order,
  readOnly = false,
}: Readonly<{ order: SampleOrder; readOnly?: boolean }>) {
  const lineColumns: DataTableColumn<SampleFulfilmentUnitLine>[] = [
    {
      key: "product",
      header: "Product",
      cell: (line) => (
        <div>
          <p className="font-semibold text-ink-900">{line.title}</p>
          <p className="mt-1 text-xs text-ink-500">{line.sku}</p>
        </div>
      ),
    },
    {
      key: "variant",
      header: "Variant",
      cell: (line) => <span>{line.variantLabel}</span>,
    },
    {
      key: "ordered",
      header: "Ordered",
      className: "text-right",
      cell: (line) => <span>{line.quantity}</span>,
    },
    {
      key: "recorded",
      header: "Recorded",
      className: "text-right",
      cell: (line) => (
        <span className="font-semibold text-ink-900">
          {line.sampleFulfilledQuantity}
        </span>
      ),
    },
    {
      key: "progress",
      header: "Sample progress",
      cell: (line) => (
        <span className="text-xs text-ink-600">
          {formatSampleProgress(line.sampleFulfilledQuantity, line.quantity)}
        </span>
      ),
    },
  ];

  return (
    <OrderDetailPanel
      id="fulfilment-units-title"
      title="Fulfilment units and line progress"
      description={
        readOnly
          ? "Read-only sample split-order units with recorded line quantities. Fulfilment semantics are illustrative only."
          : "Sample split-order units with recorded line quantities. Fulfilment semantics are illustrative only."
      }
    >
      {order.fulfilmentUnits.length === 0 ? (
        <p className="rounded-2xl border border-ink-950/5 bg-surface-50/70 px-4 py-6 text-sm text-ink-500">
          No sample fulfilment units are recorded for this order.
        </p>
      ) : (
        <div className="space-y-5">
          {order.fulfilmentUnits.map((unit: SampleFulfilmentUnit) => {
            const orderedQuantity = unit.lines.reduce(
              (total, line) => total + line.quantity,
              0,
            );
            const recordedQuantity = unit.lines.reduce(
              (total, line) => total + line.sampleFulfilledQuantity,
              0,
            );

            return (
              <article
                key={unit.id}
                className="rounded-2xl border border-ink-950/5 bg-surface-50/60 p-4"
              >
                <header className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-ink-900">
                      {unit.vendorLabel}
                    </h3>
                    <p className="mt-1 text-xs text-ink-500">
                      {unit.warehouseLabel} · {unit.fulfilmentTypeLabel}
                    </p>
                  </div>
                  <StatusPill
                    status={formatSampleFulfilmentStatus(unit.sampleStatus)}
                    tone={sampleFulfilmentStatusTone(unit.sampleStatus)}
                  />
                </header>
                {!readOnly && (
                  <div className="mt-4">
                    <FulfilmentStageForm order={order} unit={unit} />
                  </div>
                )}
                <div className="mt-4">
                  <DataTable
                    caption={`Sample line progress for ${unit.vendorLabel}`}
                    columns={lineColumns}
                    rows={unit.lines}
                    rowKey={(line) => line.id}
                    emptyMessage="No sample lines are recorded for this fulfilment unit."
                  />
                </div>
                <p className="mt-3 text-xs leading-5 text-ink-500">
                  {formatSampleProgress(recordedQuantity, orderedQuantity)} for
                  this sample unit.
                </p>
                {!readOnly && (
                  <div className="mt-4 space-y-3">
                    {unit.lines.map((line) => (
                      <PartialFulfilmentForm
                        key={line.id}
                        order={order}
                        unit={unit}
                        line={line}
                      />
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </OrderDetailPanel>
  );
}
