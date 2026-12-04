import type { Metadata } from "next";
import AccountLayoutShell from "@/components/account/AccountLayoutShell";
import ReturnsPageClient from "@/components/account/ReturnsPageClient";

export const metadata: Metadata = {
  title: "Sample Returns | TradeOrbit Demo Storefront",
  description: "Review isolated sample return records in the TradeOrbit demo storefront."
};

export default function ReturnsPage() {
  return (
    <AccountLayoutShell
      eyebrow="Demo account"
      title="Sample returns"
      description="Review illustrative return status, tracking, and resolution labels."
    >
      <ReturnsPageClient />
    </AccountLayoutShell>
  );
}
