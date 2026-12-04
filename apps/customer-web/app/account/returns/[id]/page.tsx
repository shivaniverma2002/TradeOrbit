import type { Metadata } from "next";
import AccountLayoutShell from "@/components/account/AccountLayoutShell";
import ReturnDetailClient from "@/components/account/ReturnDetailClient";

export const metadata: Metadata = {
  title: "Sample Return Details | TradeOrbit Demo Storefront",
  description: "Review an isolated sample return record in the TradeOrbit demo storefront."
};

export default async function ReturnDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <AccountLayoutShell
      eyebrow="Demo account"
      title="Sample return details"
      description="Review sample request details, status, tracking note, resolution label, and milestones."
    >
      <ReturnDetailClient id={id} />
    </AccountLayoutShell>
  );
}
