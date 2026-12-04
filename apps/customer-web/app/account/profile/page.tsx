import type { Metadata } from "next";
import AccountLayoutShell from "@/components/account/AccountLayoutShell";
import ProfileForm from "@/components/account/ProfileForm";

export const metadata: Metadata = {
  title: "Sample Profile | TradeOrbit Demo Storefront",
  description: "Edit isolated sample profile information in the TradeOrbit demo storefront."
};

export default function ProfilePage() {
  return (
    <AccountLayoutShell
      eyebrow="Demo account"
      title="Sample profile"
      description="View and edit name and contact details using frontend-only sample operations."
      badge="Local changes"
    >
      <ProfileForm />
    </AccountLayoutShell>
  );
}
