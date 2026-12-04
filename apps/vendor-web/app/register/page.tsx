import type { Metadata } from "next";
import { AuthShell } from "@/components/forms/AuthShell";
import { RegistrationForm } from "@/components/forms/RegistrationForm";

export const metadata: Metadata = {
  title: "Become a Seller",
  description: "Start a TradeOrbit seller application."
};

export default function VendorRegisterPage() {
  return (
    <AuthShell
      eyebrow="Seller application"
      title="Start with the basics"
      description="Create your account and tell us your business name. KYC and business verification are separate steps."
      panelTitle="Every approval has a clear path."
      panelDescription="Registration creates a pending application only. Marketplace review decides whether vendor access is enabled."
    >
      <RegistrationForm />
    </AuthShell>
  );
}
