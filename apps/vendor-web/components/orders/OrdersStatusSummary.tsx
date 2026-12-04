"use client";

import { StatusPill } from "@/components/portal/StatusPill";
import {
  sampleOrderStatusOptions,
  sampleOrderStatusTone,
  sampleStatusLabel,
} from "@/lib/orders-preview";
import { useOrdersStore } from "@/lib/orders-store";
import type { SampleOrderStatus } from "@/lib/orders-types";

export function OrdersStatusSummary({
  activeStatus,
  onSelectStatus,
}: Readonly<{
  activeStatus: SampleOrderStatus | "All";
  onSelectStatus: (status: SampleOrderStatus | "All") => void;
}>) {
  const { snapshot } = useOrdersStore();

  return (
    <section
      aria-label="Sample order status filters"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {sampleOrderStatusOptions.map((option) => {
        const count =
          option.value === "All"
            ? snapshot.orders.length
            : snapshot.orders.filter(
                (order) => order.sampleStatus === option.value,
              ).length;
        const active = activeStatus === option.value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onSelectStatus(option.value)}
            aria-pressed={active}
            className={`min-w-0 rounded-[1.5rem] border p-5 text-left shadow-sm transition ${
              active
                ? "border-brand-300 bg-brand-50"
                : "border-ink-950/5 bg-white hover:border-brand-200 hover:bg-brand-50/40"
            }`}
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
            <span className="mt-3 block text-3xl font-semibold text-ink-950">
              {count}
            </span>
            <span className="mt-2 block text-xs leading-5 text-ink-500">
              {active
                ? "Active sample filter"
                : `Sample ${count === 1 ? "order" : "orders"}`}
            </span>
          </button>
        );
      })}
    </section>
  );
}
