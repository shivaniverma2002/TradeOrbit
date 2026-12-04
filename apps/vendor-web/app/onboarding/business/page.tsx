import type { Metadata } from "next";
import { BusinessOnboardingForm } from "@/components/forms/BusinessOnboardingForm";
import { OnboardingShell } from "@/components/forms/OnboardingShell";

export const metadata: Metadata = {
  title: "Business Information",
  description: "Provide business information for TradeOrbit seller verification."
};

export default function BusinessOnboardingPage() {
  return (
    <OnboardingShell
      activeStep={1}
      title="Tell us about your business"
      description="Use the legal details that match your registration records. This step does not grant selling access."
    >
      <BusinessOnboardingForm />
    </OnboardingShell>
  );
}
