"use client";

import Link from "next/link";
import InlineFeedback from "@/components/common/InlineFeedback";
import OrderItems from "@/components/account/OrderItems";
import SampleStatusBadge from "@/components/account/SampleStatusBadge";
import { formatSamplePrice, type SampleOrder } from "@/lib/customer-orders";

export default function OrderInvoiceClient({ order }: { order: SampleOrder }) {
  return (
    <div className="space-y-6">
      <InlineFeedback>
        This is an on-screen invoice preview built from sample order data. No document generation
        service, signed download URL, or payment document API is connected.
      </InlineFeedback>

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/account/orders/${order.id}`}
          className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Back to order
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Print preview
        </button>
      </div>

      <article className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink-950/5 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">
              Sample invoice
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-ink-950">{order.invoice.number}</h2>
            <p className="mt-2 text-sm text-ink-500">
              Issued {order.invoice.issuedAt} · Order {order.orderNumber}
            </p>
          </div>
          <SampleStatusBadge label={order.invoice.statusLabel} />
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <section>
            <h3 className="text-sm font-semibold text-ink-950">Billed to</h3>
            <address className="mt-3 space-y-1 text-sm not-italic leading-6 text-ink-600">
              {order.deliveryAddress.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </address>
          </section>
          <section>
            <h3 className="text-sm font-semibold text-ink-950">Payment summary</h3>
            <p className="mt-3 text-sm leading-6 text-ink-600">{order.paymentSummary}</p>
            <p className="mt-2 text-sm text-ink-500">Status: {order.paymentStatusLabel}</p>
          </section>
        </div>

        <section className="mt-8">
          <h3 className="text-sm font-semibold text-ink-950">Invoice lines</h3>
          <div className="mt-4">
            <OrderItems items={order.items} />
          </div>
        </section>

        <dl className="mt-8 ml-auto max-w-sm divide-y divide-ink-950/5 text-sm">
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
            <dt className="font-semibold text-ink-950">Invoice total</dt>
            <dd className="font-semibold text-ink-950">
              {formatSamplePrice(order.invoice.total)}
            </dd>
          </div>
        </dl>
      </article>
    </div>
  );
}
