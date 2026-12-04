"use client";

import Link from "next/link";
import InlineFeedback from "@/components/common/InlineFeedback";
import SampleStatusBadge from "@/components/account/SampleStatusBadge";
import SampleTimeline from "@/components/account/SampleTimeline";
import { getSampleReturnById } from "@/lib/customer-orders";
import { useCustomerState } from "@/lib/customer-state";

export default function ReturnDetailClient({ id }: { id: string }) {
  const customerState = useCustomerState();
  const record =
    getSampleReturnById(id) ??
    customerState.returnRequests.find(
      (candidate) => candidate.id === id || candidate.returnNumber.toLowerCase() === id.toLowerCase()
    );

  if (!record) {
    return (
      <section className="rounded-[1.5rem] border border-dashed border-ink-950/10 bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-semibold text-ink-950">Sample return not available</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-ink-500">
          This return is not present in the sample data or in this visit&apos;s local records.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/account/returns"
            className="inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Sample returns
          </Link>
          <Link
            href="/account/orders"
            className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Sample orders
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <InlineFeedback>
        This return detail uses sample status, tracking, and resolution labels. No approval,
        inspection, pickup, refund, or exchange service is connected.
      </InlineFeedback>

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/account/orders/${record.orderId}`}
          className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Back to order
        </Link>
        <Link
          href="/account/returns"
          className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          All sample returns
        </Link>
      </div>

      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
              Requested {record.requestedAt}
            </p>
            <h2 className="mt-2 text-xl font-semibold text-ink-950">{record.returnNumber}</h2>
            <p className="mt-1 text-sm text-ink-500">
              Linked order {record.orderNumber}
            </p>
          </div>
          <SampleStatusBadge label={record.statusLabel} />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-ink-950/5 bg-surface-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
              Sample item
            </p>
            <p className="mt-2 text-sm font-semibold text-ink-950">{record.itemTitle}</p>
            <p className="mt-1 text-sm text-ink-500">Quantity {record.quantity}</p>
          </div>
          <div className="rounded-2xl border border-ink-950/5 bg-surface-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
              Sample resolution
            </p>
            <p className="mt-2 text-sm font-semibold text-ink-950">{record.resolutionLabel}</p>
            <p className="mt-1 text-sm text-ink-500">{record.trackingNote}</p>
          </div>
        </div>
      </section>

      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-ink-950">Request details</h2>
        <dl className="mt-4 divide-y divide-ink-950/5 text-sm">
          <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
            <dt className="font-medium text-ink-700">Reason</dt>
            <dd className="text-ink-600">{record.reason}</dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
            <dt className="font-medium text-ink-700">Comments</dt>
            <dd className="leading-6 text-ink-600">{record.comments}</dd>
          </div>
          <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
            <dt className="font-medium text-ink-700">Evidence</dt>
            <dd className="text-ink-600">
              {record.evidenceName ? `${record.evidenceName} (name only)` : "Not provided"}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-ink-950">Sample return timeline</h2>
        <SampleTimeline events={record.events} />
      </section>
    </div>
  );
}
