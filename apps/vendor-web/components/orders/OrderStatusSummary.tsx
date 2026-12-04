"use client";

import Link from "next/link";
import { StatusPill } from "@/components/portal/StatusPill";
import {
  sampleOrderStatusOptions,
  sampleOrderStatusTone,
  sampleStatusLabel,
} from "@/lib/orders-preview";
import { useOrdersStore } from "@/lib/orders-store";

export function OrderStatusSummary() {
  const { snapshot } = useOrdersStore();

  return (
    <section
      aria-labelledby="order-status-summary-title"
      className="min-w-0 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="order-status-summary-title"
            className="text-lg font-semibold text-ink-950"
          >
            Sample order status summary
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-500">
            Counts come from sample rows. No authoritative order state machine
            is applied.
          </p>
        </div>
        <Link
          href="/orders/list"
          className="text-sm font-semibold text-brand-800 underline-offset-4 transition hover:underline"
        >
          Open sample list
        </Link>
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {sampleOrderStatusOptions.map((option) => {
          const count =
            option.value === "All"
              ? snapshot.orders.length
              : snapshot.orders.filter(
                  (order) => order.sampleStatus === option.value,
                ).length;
          const href =
            option.value === "All"
              ? "/orders/list"
              : `/orders/list?status=${encodeURIComponent(option.value)}`;

          return (
            <li key={option.value}>
              <Link
                href={href}
                className="block min-w-0 rounded-2xl border border-ink-950/5 bg-surface-50 p-4 transition hover:border-brand-200 hover:bg-brand-50/40"
              >
                <StatusPill
                  status={
                    option.value === "All"
                      ? "All sample statuses"
                      : sampleStatusLabel(option.value)
                  }
                  tone={
                    option.value === "All"
                      ? "slate"
                      : sampleOrderStatusTone(option.value)
                  }
                />
                <span className="mt-3 block text-2xl font-semibold text-ink-950">
                  {count}
                </span>
                <span className="mt-1 block text-xs text-ink-500">
                  Sample {count === 1 ? "order" : "orders"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
