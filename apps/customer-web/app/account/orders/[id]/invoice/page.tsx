import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AccountLayoutShell from "@/components/account/AccountLayoutShell";
import OrderInvoiceClient from "@/components/account/OrderInvoiceClient";
import { getSampleOrderById } from "@/lib/customer-orders";

type OrderInvoicePageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: OrderInvoicePageProps): Promise<Metadata> {
  const { id } = await params;
  const order = getSampleOrderById(id);

  return {
    title: order
      ? `Sample Invoice ${order.orderNumber} | TradeOrbit`
      : "Sample Invoice Not Found | TradeOrbit"
  };
}

export default async function OrderInvoicePage({ params }: OrderInvoicePageProps) {
  const { id } = await params;
  const order = getSampleOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <AccountLayoutShell
      eyebrow="Demo account"
      title={`Invoice preview for ${order.orderNumber}`}
      description="View an on-screen sample invoice preview generated from isolated demonstration data."
    >
      <OrderInvoiceClient order={order} />
    </AccountLayoutShell>
  );
}
