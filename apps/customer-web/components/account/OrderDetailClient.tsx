"use client";

import Link from "next/link";
import InlineFeedback from "@/components/common/InlineFeedback";
import OrderItems from "@/components/account/OrderItems";
import SampleStatusBadge from "@/components/account/SampleStatusBadge";
import SampleTimeline from "@/components/account/SampleTimeline";
import {
  formatSamplePrice,
  getSampleReturnsForOrder,
  type SampleOrder
} from "@/lib/customer-orders";
import { useCustomerState } from "@/lib/customer-state";

export default function OrderDetailClient({ order }: { order: SampleOrder }) {
  const customerState = useCustomerState();
  const staticReturns = getSampleReturnsForOrder(order.id);
  const returns = [...customerState.returnRequests.filter((record) => record.orderId === order.id), ...staticReturns];

  return (
    <div className="space-y-6">
      <InlineFeedback>
        This order detail uses isolated sample data. Statuses, totals, payment details, shipments,
        and documents do not represent live transactions.
      </InlineFeedback>

      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
              Placed {order.placedAt}
            </p>
            <h2 className="mt-2 text-xl font-semibold text-ink-950">{order.orderNumber}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <SampleStatusBadge label={order.statusLabel} />
            <SampleStatusBadge label={order.paymentStatusLabel} />
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href={`/account/orders/${order.id}/tracking`}
            className="inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            View tracking
          </Link>
          <Link
            href={`/account/orders/${order.id}/invoice`}
            className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Invoice preview
          </Link>
          <Link
            href={`/account/orders/${order.id}/return`}
            className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Request sample return
          </Link>
          <Link
            href="/account/orders"
            className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            All orders
          </Link>
        </div>
      </section>

      <section aria-labelledby="order-items-heading">
        <h2 id="order-items-heading" className="text-lg font-semibold text-ink-950">
          Sample order items
        </h2>
        <div className="mt-4">
          <OrderItems items={order.items} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-ink-950">Sample totals</h2>
          <dl className="mt-4 divide-y divide-ink-950/5 text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-ink-500">Subtotal</dt>
              <dd className="font-semibold text-ink-950">{formatSamplePrice(order.totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-ink-500">Shipping</dt>
              <dd className="font-semibold text-ink-950">{formatSamplePrice(order.totals.shipping)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-ink-500">Tax</dt>
              <dd className="font-semibold text-ink-950">{formatSamplePrice(order.totals.tax)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-4">
              <dt className="font-semibold text-ink-950">Total</dt>
              <dd className="font-semibold text-ink-950">{formatSamplePrice(order.totals.total)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-5 text-ink-500">{order.paymentSummary}</p>
        </section>

        <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-ink-950">Sample delivery address</h2>
          <address className="mt-4 space-y-1 text-sm not-italic leading-6 text-ink-600">
            {order.deliveryAddress.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </address>
        </section>
      </div>

      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-ink-950">Sample order status history</h2>
        <SampleTimeline events={order.statusEvents} />
      </section>

      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink-950">Sample shipments</h2>
          <p className="text-sm text-ink-500">{order.shipments.length} shipment record(s)</p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {order.shipments.map((shipment) => (
            <article key={shipment.id} className="rounded-2xl border border-ink-950/5 bg-surface-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink-950">{shipment.carrier}</p>
                <SampleStatusBadge label={shipment.statusLabel} />
              </div>
              <p className="mt-3 text-sm text-ink-600">
                Tracking reference: {shipment.trackingNumber}
              </p>
              <p className="mt-1 text-sm text-ink-500">
                Estimated delivery: {shipment.estimatedDeliveryAt}
              </p>
              <Link
                href={`/account/orders/${order.id}/tracking`}
                className="mt-4 inline-flex min-h-11 items-center rounded-xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                View milestones
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-ink-950">Sample return requests</h2>
        {returns.length === 0 ? (
          <p className="mt-4 text-sm leading-6 text-ink-500">
            No sample return requests are shown for this order.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {returns.map((record) => (
              <Link
                key={record.id}
                href={`/account/returns/${record.id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-950/5 bg-surface-50 p-4 outline-none transition hover:border-brand-200 focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                <div>
                  <p className="text-sm font-semibold text-ink-950">{record.returnNumber}</p>
                  <p className="mt-1 text-sm text-ink-500">
                    {record.itemTitle} · Requested {record.requestedAt}
                  </p>
                </div>
                <SampleStatusBadge label={record.statusLabel} />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
