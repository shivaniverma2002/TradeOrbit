import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AccountLayoutShell from "@/components/account/AccountLayoutShell";
import OrderDetailClient from "@/components/account/OrderDetailClient";
import { getSampleOrderById } from "@/lib/customer-orders";

type OrderDetailPageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: OrderDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const order = getSampleOrderById(id);

  return {
    title: order
      ? `Sample Order ${order.orderNumber} | TradeOrbit`
      : "Sample Order Not Found | TradeOrbit"
  };
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const order = getSampleOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <AccountLayoutShell
      eyebrow="Demo account"
      title={`Sample order ${order.orderNumber}`}
      description="Review the sample order summary, totals, status history, shipments, and related returns."
    >
      <OrderDetailClient order={order} />
    </AccountLayoutShell>
  );
}
