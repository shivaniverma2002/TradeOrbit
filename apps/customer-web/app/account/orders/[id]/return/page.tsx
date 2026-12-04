import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AccountLayoutShell from "@/components/account/AccountLayoutShell";
import ReturnRequestForm from "@/components/account/ReturnRequestForm";
import { getSampleOrderById } from "@/lib/customer-orders";

type ReturnRequestPageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: ReturnRequestPageProps): Promise<Metadata> {
  const { id } = await params;
  const order = getSampleOrderById(id);

  return {
    title: order
      ? `Sample Return Request ${order.orderNumber} | TradeOrbit`
      : "Sample Return Request Not Found | TradeOrbit"
  };
}

export default async function ReturnRequestPage({ params }: ReturnRequestPageProps) {
  const { id } = await params;
  const order = getSampleOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <AccountLayoutShell
      eyebrow="Demo account"
      title={`Return request for ${order.orderNumber}`}
      description="Record a local sample return request with a reason, comments, and an evidence file name."
    >
      <ReturnRequestForm order={order} />
    </AccountLayoutShell>
  );
}
