import type { Metadata } from "next";
import { PermissionHint } from "@/components/portal/PermissionHint";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";
import { VendorProfileSettings } from "@/components/store/VendorProfileSettings";

export const metadata: Metadata = {
  title: "Store profile",
  description: "Vendor business profile settings."
};

export default function StoreProfilePage() {
  return (
    <>
      <PortalPageHeader
        title="Store profile"
        description="View and update your vendor business profile using the live backend API."
      />
      <div className="space-y-6">
        <VendorProfileSettings />
        <PermissionHint />
      </div>
    </>
  );
}
