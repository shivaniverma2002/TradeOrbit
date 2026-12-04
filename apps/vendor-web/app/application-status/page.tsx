import type { Metadata } from "next";
import { ApplicationStatusPanel } from "@/components/application/ApplicationStatusPanel";
import { Container } from "@/components/common/Container";
import { VendorFooter } from "@/components/site/VendorFooter";
import { VendorHeader } from "@/components/site/VendorHeader";

export const metadata: Metadata = {
  title: "Application Status",
  description: "Review TradeOrbit seller application status states."
};

export default function ApplicationStatusPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-surface-50">
      <VendorHeader />
      <main className="flex-1 py-12 sm:py-16">
        <Container>
          <div className="mb-8 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-700">Seller application</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">Application status</h1>
            <p className="mt-4 text-sm leading-6 text-ink-500">
              Review how pending, under review, approval, rejection, suspension, reactivation and termination outcomes are
              presented with recorded reasons. Connect a status endpoint before showing live data.
            </p>
          </div>
          <ApplicationStatusPanel />
        </Container>
      </main>
      <VendorFooter />
    </div>
  );
}
