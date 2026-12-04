import type { Metadata } from "next";
import AccountDashboard from "@/components/account/AccountDashboard";
import AccountLayoutShell from "@/components/account/AccountLayoutShell";

export const metadata: Metadata = {
  title: "Sample Account | TradeOrbit Demo Storefront",
  description: "Customer account dashboard for the isolated TradeOrbit demo storefront."
};

export default function AccountPage() {
  return (
    <AccountLayoutShell
      eyebrow="Demo account"
      title="Sample account dashboard"
      description="Review local sample profile data and shortcuts. No backend account service is connected."
    >
      <AccountDashboard />
    </AccountLayoutShell>
  );
}
