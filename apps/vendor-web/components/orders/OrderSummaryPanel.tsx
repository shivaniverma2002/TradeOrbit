import type { ReactNode } from "react";
import { OrdersStatusBadge } from "@/components/orders/OrdersStatusBadge";
import { OrderDetailPanel } from "@/components/orders/OrderDetailPanel";
import { formatSampleOrderStatus } from "@/lib/orders-format";
import type { SampleOrder } from "@/lib/orders-types";

function SummaryItem({
  label,
  children,
}: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <div className="rounded-2xl border border-ink-950/5 bg-surface-50/70 p-4">
      <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink-500">
        {label}
      </dt>
      <dd className="mt-2 text-sm font-semibold text-ink-900">{children}</dd>
    </div>
  );
}

export function OrderSummaryPanel({ order }: Readonly<{ order: SampleOrder }>) {
  return (
    <OrderDetailPanel
      id="order-summary-title"
      title="Order summary"
      description="Reference, sample status and recorded totals for this illustrative order."
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">
            Sample order reference
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">
            {order.orderNumber}
          </p>
        </div>
        <OrdersStatusBadge status={order.sampleStatus} />
      </div>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryItem label="Placed">{order.placedAtLabel}</SummaryItem>
        <SummaryItem label="Payment">{order.paymentStateLabel}</SummaryItem>
        <SummaryItem label="Order total">
          {order.grandTotalLabel} {order.currencyCode}
        </SummaryItem>
        <SummaryItem label="Status label">
          {formatSampleOrderStatus(order.sampleStatus)}
        </SummaryItem>
      </dl>
      {order.sampleDecisionReason ? (
        <p className="mt-5 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm leading-6 text-brand-900">
          <span className="font-semibold">Sample decision note:</span>{" "}
          {order.sampleDecisionReason}
        </p>
      ) : null}
    </OrderDetailPanel>
  );
}
