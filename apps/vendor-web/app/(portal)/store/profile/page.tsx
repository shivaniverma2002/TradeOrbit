import type { Metadata } from "next";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { StoreProfileForm } from "@/components/store/StoreProfileForm";

export const metadata: Metadata = {
  title: "Store profile",
  description: "Sample-only vendor storefront profile preview."
};

export default function StoreProfilePage() {
  return (
    <>
      <PortalPageHeader
        title="Store profile"
        description="Edit illustrative storefront details and review the customer-facing preview. Changes remain local to this browser session."
      />
      <div className="space-y-6">
        <StoreProfileForm />
        <PermissionHint />
      </div>
    </>
  );
}
