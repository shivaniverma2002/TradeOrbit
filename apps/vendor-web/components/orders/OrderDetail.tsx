"use client";

import Link from "next/link";
import { CustomerDeliveryPanel } from "@/components/orders/CustomerDeliveryPanel";
import { OrderDecisionForm } from "@/components/orders/OrderDecisionForm";
import { FulfilmentUnitsPanel } from "@/components/orders/FulfilmentUnitsPanel";
import { InternalNotesPanel } from "@/components/orders/InternalNotesPanel";
import { OrderActivityTimeline } from "@/components/orders/OrderActivityTimeline";
import { OrderItemsTable } from "@/components/orders/OrderItemsTable";
import { OrderSummaryPanel } from "@/components/orders/OrderSummaryPanel";
import { ShipmentInfoPanel } from "@/components/orders/ShipmentInfoPanel";
import { findSampleOrder } from "@/lib/orders-preview";
import { useOrdersStore } from "@/lib/orders-store";

export function OrderDetail({ orderId }: Readonly<{ orderId: string }>) {
  const { snapshot } = useOrdersStore();
  const order = findSampleOrder(snapshot, orderId);

  if (!order) {
    return (
      <section
        aria-labelledby="order-not-found-title"
        className="rounded-[1.75rem] border border-amber-200 bg-amber-50 p-6 shadow-sm"
      >
        <h2
          id="order-not-found-title"
          className="text-lg font-semibold text-amber-950"
        >
          Sample order not found
        </h2>
        <p className="mt-2 text-sm leading-6 text-amber-900">
          No in-memory sample order matches the reference{" "}
          <code className="font-mono">{orderId}</code>. This read-only preview
          does not query a backend.
        </p>
        <Link
          href="/orders/list"
          className="mt-5 inline-flex h-11 items-center rounded-2xl border border-amber-300 px-5 text-sm font-semibold text-amber-900 transition hover:border-amber-500 hover:text-amber-950"
        >
          Back to sample order list
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <OrderSummaryPanel order={order} />
      <OrderDecisionForm order={order} />
      <CustomerDeliveryPanel order={order} />
      <OrderItemsTable order={order} />
      <FulfilmentUnitsPanel order={order} />
      <ShipmentInfoPanel order={order} />
      <OrderActivityTimeline order={order} />
      <InternalNotesPanel order={order} />
    </div>
  );
}
