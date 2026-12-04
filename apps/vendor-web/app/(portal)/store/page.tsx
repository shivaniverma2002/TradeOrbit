import type { Metadata } from "next";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { StoreOverviewCards } from "@/components/store/StoreOverviewCards";

export const metadata: Metadata = {
  title: "Store overview",
  description: "Sample-only vendor storefront setup preview."
};

export default function StoreOverviewPage() {
  return (
    <>
      <PortalPageHeader
        title="Store overview"
        description="Review the sample storefront setup workspace for profile details, policy placeholders, hours, masked bank reference and catalogue entries."
      />
      <StoreOverviewCards />
    </>
  );
}
