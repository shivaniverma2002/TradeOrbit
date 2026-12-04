import type { Metadata } from "next";
import { VendorFooter } from "@/components/site/VendorFooter";
import { VendorHeader } from "@/components/site/VendorHeader";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { LandingHero } from "@/components/landing/LandingHero";
import { OnboardingSteps } from "@/components/landing/OnboardingSteps";
import { RequirementsSection } from "@/components/landing/RequirementsSection";

export const metadata: Metadata = {
  title: "Seller Portal",
  description: "Join TradeOrbit as a seller and follow a clear, secure onboarding process."
};

export default function VendorLandingPage() {
  return (
    <div className="min-h-dvh bg-surface-50">
      <VendorHeader />
      <main>
        <LandingHero />
        <BenefitsSection />
        <OnboardingSteps />
        <RequirementsSection />
        <FaqSection />
      </main>
      <VendorFooter />
    </div>
  );
}
