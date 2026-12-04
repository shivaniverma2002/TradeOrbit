"use client";

import Link from "next/link";
import InlineFeedback from "@/components/common/InlineFeedback";
import SampleStatusBadge from "@/components/account/SampleStatusBadge";
import {
  formatSamplePrice,
  getSampleOrders,
  getSampleReturnsForOrder
} from "@/lib/customer-orders";
import { useCustomerState } from "@/lib/customer-state";

export default function OrdersPageClient() {
  const customerState = useCustomerState();
  const orders = getSampleOrders();

  return (
    <div className="space-y-6">
      <InlineFeedback>
        These sample orders demonstrate order-history layouts only. No payment, fulfilment,
        carrier, or order API is connected.
      </InlineFeedback>

      {orders.length === 0 ? (
        <section className="rounded-[1.5rem] border border-dashed border-ink-950/10 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-ink-950">No sample orders</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-ink-500">
            The demonstration order set is currently empty.
          </p>
        </section>
      ) : (
        <section aria-labelledby="sample-orders-heading" className="space-y-4">
          <h2 id="sample-orders-heading" className="sr-only">
            Sample orders
          </h2>
          {orders.map((order) => {
            const localReturns = customerState.returnRequests.filter(
              (record) => record.orderId === order.id
            );
            const returnCount = getSampleReturnsForOrder(order.id).length + localReturns.length;
            const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

            return (
              <article
                key={order.id}
                className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
                      {order.placedAt}
                    </p>
                    <h3 className="mt-2 text-lg font-semibold text-ink-950">
                      Order {order.orderNumber}
                    </h3>
                    <p className="mt-1 text-sm text-ink-500">
                      {itemCount} sample item{itemCount === 1 ? "" : "s"} · {returnCount} return
                      {returnCount === 1 ? "" : "s"} shown
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <SampleStatusBadge label={order.statusLabel} />
                    <SampleStatusBadge label={order.paymentStatusLabel} />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-ink-950/5 pt-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
                      Sample total
                    </p>
                    <p className="mt-1 text-lg font-semibold text-ink-950">
                      {formatSamplePrice(order.totals.total)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/account/orders/${order.id}`}
                      className="inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
                    >
                      View details
                    </Link>
                    <Link
                      href={`/account/orders/${order.id}/tracking`}
                      className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
                    >
                      Tracking
                    </Link>
                    <Link
                      href={`/account/orders/${order.id}/invoice`}
                      className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
                    >
                      Invoice
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
