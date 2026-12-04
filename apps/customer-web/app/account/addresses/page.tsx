import type { Metadata } from "next";
import AccountLayoutShell from "@/components/account/AccountLayoutShell";
import AddressManager from "@/components/account/AddressManager";

export const metadata: Metadata = {
  title: "Sample Addresses | TradeOrbit Demo Storefront",
  description: "Manage isolated sample addresses in the TradeOrbit demo storefront."
};

export default function AddressesPage() {
  return (
    <AccountLayoutShell
      eyebrow="Demo account"
      title="Sample addresses"
      description="Add, edit, remove, and default local demo addresses. No address API is connected."
      badge="In-memory only"
    >
      <AddressManager />
    </AccountLayoutShell>
  );
}
