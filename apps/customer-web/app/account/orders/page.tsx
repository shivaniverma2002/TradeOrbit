import type { Metadata } from "next";
import AccountLayoutShell from "@/components/account/AccountLayoutShell";
import OrdersPageClient from "@/components/account/OrdersPageClient";

export const metadata: Metadata = {
  title: "Sample Orders | TradeOrbit Demo Storefront",
  description: "Review isolated sample order history in the TradeOrbit demo storefront."
};

export default function OrdersPage() {
  return (
    <AccountLayoutShell
      eyebrow="Demo account"
      title="Sample order history"
      description="Review illustrative orders, shipment summaries, invoices, and return records."
    >
      <OrdersPageClient />
    </AccountLayoutShell>
  );
}
