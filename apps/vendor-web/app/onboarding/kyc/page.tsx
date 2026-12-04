import type { Metadata } from "next";
import { KycOnboardingForm } from "@/components/forms/KycOnboardingForm";
import { OnboardingShell } from "@/components/forms/OnboardingShell";

export const metadata: Metadata = {
  title: "KYC Verification",
  description: "Submit KYC details and documents for TradeOrbit seller review."
};

export default function KycOnboardingPage() {
  return (
    <OnboardingShell
      activeStep={2}
      title="Complete verification"
      description="Provide tax and document details for review. Nothing is uploaded by this frontend build."
    >
      <KycOnboardingForm />
    </OnboardingShell>
  );
}
