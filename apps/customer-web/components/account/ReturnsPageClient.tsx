"use client";

import Link from "next/link";
import InlineFeedback from "@/components/common/InlineFeedback";
import SampleStatusBadge from "@/components/account/SampleStatusBadge";
import { getSampleReturnRecords } from "@/lib/customer-orders";
import { useCustomerState } from "@/lib/customer-state";

export default function ReturnsPageClient() {
  const customerState = useCustomerState();
  const returns = [...customerState.returnRequests, ...getSampleReturnRecords()];

  return (
    <div className="space-y-6">
      <InlineFeedback>
        These sample return records demonstrate return status and tracking layouts only. No approval,
        pickup, inspection, refund, or exchange workflow is connected.
      </InlineFeedback>

      <section aria-labelledby="sample-returns-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="sample-returns-heading" className="text-lg font-semibold text-ink-950">
            {returns.length} sample return record{returns.length === 1 ? "" : "s"}
          </h2>
          <Link
            href="/account/orders"
            className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Sample orders
          </Link>
        </div>

        {returns.length === 0 ? (
          <p className="rounded-[1.5rem] border border-dashed border-ink-950/10 bg-white p-8 text-center text-sm leading-6 text-ink-500 shadow-sm">
            No sample return records are available.
          </p>
        ) : (
          returns.map((record) => (
            <Link
              key={record.id}
              href={`/account/returns/${record.id}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm outline-none transition hover:border-brand-200 focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
                  Requested {record.requestedAt} · Order {record.orderNumber}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-ink-950">{record.returnNumber}</h3>
                <p className="mt-1 text-sm text-ink-500">
                  {record.itemTitle} · {record.reason}
                </p>
              </div>
              <SampleStatusBadge label={record.statusLabel} />
            </Link>
          ))
        )}
      </section>
    </div>
  );
}
