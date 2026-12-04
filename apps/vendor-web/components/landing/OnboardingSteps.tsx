import Link from "next/link";
import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";

const steps = [
  {
    number: "01",
    title: "Register your interest",
    description: "Provide your name, contact details and business name. Your account starts pending verification.",
    href: "/register",
    action: "Start application"
  },
  {
    number: "02",
    title: "Add business details",
    description: "Tell us about your legal entity, operating model and primary contact.",
    href: "/onboarding/business",
    action: "Business information"
  },
  {
    number: "03",
    title: "Submit verification",
    description: "Provide tax information and the documents required for identity and business checks.",
    href: "/onboarding/kyc",
    action: "KYC submission"
  },
  {
    number: "04",
    title: "Await marketplace review",
    description: "Operations reviews your submission. Selling access begins only after approval.",
    href: "/application-status",
    action: "View status states"
  }
];

export function OnboardingSteps() {
  return (
    <section id="onboarding" className="scroll-mt-24 bg-white py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Seller onboarding"
          title="Four clear steps before your store goes live"
          description="Each step is intentionally separate. Nothing here grants vendor permissions until the backend records an approval."
          centered
        />
        <ol className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.number} className="relative rounded-3xl border border-surface-200 bg-surface-50 p-6">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">Step {step.number}</span>
              <h3 className="mt-4 text-lg font-semibold text-ink-950">{step.title}</h3>
              <p className="mt-3 min-h-20 text-sm leading-6 text-ink-500">{step.description}</p>
              <Link href={step.href} className="mt-5 inline-flex text-sm font-semibold text-brand-700 transition hover:text-brand-900">
                {step.action} <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
