"use client";

import Link from "next/link";
import InlineFeedback from "@/components/common/InlineFeedback";
import SampleStatusBadge from "@/components/account/SampleStatusBadge";
import SampleTimeline from "@/components/account/SampleTimeline";
import type { SampleOrder } from "@/lib/customer-orders";

export default function OrderTrackingClient({ order }: { order: SampleOrder }) {
  return (
    <div className="space-y-6">
      <InlineFeedback>
        Tracking milestones are illustrative sample events. No live carrier feed, webhook, or
        delivery notification is connected.
      </InlineFeedback>

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/account/orders/${order.id}`}
          className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Back to order
        </Link>
        <Link
          href="/account/orders"
          className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          All orders
        </Link>
      </div>

      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
              Parent order
            </p>
            <h2 className="mt-2 text-xl font-semibold text-ink-950">{order.orderNumber}</h2>
          </div>
          <SampleStatusBadge label={order.statusLabel} />
        </div>
        <p className="mt-4 text-sm leading-6 text-ink-500">
          This parent order retains {order.shipments.length} sample shipment record
          {order.shipments.length === 1 ? "" : "s"}. Milestones are shown per shipment.
        </p>
      </section>

      <div className="space-y-5">
        {order.shipments.map((shipment) => (
          <section
            key={shipment.id}
            className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-ink-950">{shipment.carrier}</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Tracking reference {shipment.trackingNumber}
                </p>
              </div>
              <SampleStatusBadge label={shipment.statusLabel} />
            </div>
            <p className="mt-4 text-sm font-medium text-ink-700">
              Estimated delivery: {shipment.estimatedDeliveryAt}
            </p>
            <h3 className="mt-6 text-sm font-semibold text-ink-950">Sample milestones</h3>
            <SampleTimeline events={shipment.events} />
          </section>
        ))}
      </div>
    </div>
  );
}
