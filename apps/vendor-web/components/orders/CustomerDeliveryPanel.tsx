import type { ReactNode } from "react";
import { OrderDetailPanel } from "@/components/orders/OrderDetailPanel";
import type { SampleOrder } from "@/lib/orders-types";

function DetailItem({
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

export function CustomerDeliveryPanel({
  order,
}: Readonly<{ order: SampleOrder }>) {
  return (
    <OrderDetailPanel
      id="customer-delivery-title"
      title="Customer and delivery information"
      description="Only the sample customer context modelled by this preview is shown."
    >
      <dl className="grid gap-4 sm:grid-cols-2">
        <DetailItem label="Sample customer">{order.customerLabel}</DetailItem>
        <DetailItem label="Payment state">{order.paymentStateLabel}</DetailItem>
        <DetailItem label="Order currency">{order.currencyCode}</DetailItem>
        <DetailItem label="Delivery address">
          Not modelled in sample data
        </DetailItem>
      </dl>
      <p className="mt-5 text-sm leading-6 text-ink-500">
        This read-only preview does not show customer contact details, delivery
        windows, addresses or other personal data. No delivery rule is assumed.
      </p>
    </OrderDetailPanel>
  );
}
