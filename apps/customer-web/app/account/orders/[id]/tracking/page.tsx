import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AccountLayoutShell from "@/components/account/AccountLayoutShell";
import OrderTrackingClient from "@/components/account/OrderTrackingClient";
import { getSampleOrderById } from "@/lib/customer-orders";

type OrderTrackingPageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: OrderTrackingPageProps): Promise<Metadata> {
  const { id } = await params;
  const order = getSampleOrderById(id);

  return {
    title: order
      ? `Sample Tracking ${order.orderNumber} | TradeOrbit`
      : "Sample Tracking Not Found | TradeOrbit"
  };
}

export default async function OrderTrackingPage({ params }: OrderTrackingPageProps) {
  const { id } = await params;
  const order = getSampleOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <AccountLayoutShell
      eyebrow="Demo account"
      title={`Tracking for ${order.orderNumber}`}
      description="Review illustrative shipment references and delivery milestones for this parent order."
    >
      <OrderTrackingClient order={order} />
    </AccountLayoutShell>
  );
}
