import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/common/BrandMark";
import { Container } from "@/components/common/Container";

const steps = [
  { href: "/onboarding/business", label: "Business information", number: 1 },
  { href: "/onboarding/kyc", label: "KYC & documents", number: 2 },
  { href: "/application-status", label: "Application status", number: 3 }
];

export function OnboardingShell({
  activeStep,
  title,
  description,
  children
}: Readonly<{ activeStep: number; title: string; description: string; children: ReactNode }>) {
  return (
    <main className="min-h-dvh bg-surface-50">
      <header className="border-b border-ink-950/5 bg-white">
        <Container className="flex h-20 items-center justify-between">
          <BrandMark />
          <Link href="/" className="text-sm font-semibold text-ink-500 transition hover:text-brand-700">
            Save and exit
          </Link>
        </Container>
      </header>

      <Container className="py-10 sm:py-14">
        <nav aria-label="Onboarding progress" className="mb-10">
          <ol className="grid gap-3 sm:grid-cols-3">
            {steps.map((step) => {
              const active = step.number === activeStep;
              const complete = step.number < activeStep;
              return (
                <li key={step.number}>
                  <Link
                    href={step.href}
                    aria-current={active ? "step" : undefined}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                      active
                        ? "border-brand-300 bg-brand-50 text-brand-900"
                        : complete
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-surface-200 bg-white text-ink-500"
                    }`}
                  >
                    <span className="grid size-7 place-items-center rounded-full bg-white text-xs shadow-sm">{step.number}</span>
                    {step.label}
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <section className="rounded-[2rem] border border-ink-950/5 bg-white p-6 shadow-panel sm:p-9">
            <h1 className="text-3xl font-semibold tracking-tight text-ink-950">{title}</h1>
            <p className="mt-3 text-sm leading-6 text-ink-500">{description}</p>
            <div className="mt-8">{children}</div>
          </section>
          <aside className="rounded-[2rem] bg-ink-950 p-7 text-white sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-200">Approval boundary</p>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight">Verification is not access</h2>
            <p className="mt-4 text-sm leading-6 text-white/70">
              Business details and KYC documents support marketplace review. Seller access is enabled only when the backend approves the vendor.
            </p>
            <div className="mt-7 space-y-3 text-sm text-white/70">
              <p className="flex gap-3">
                <span aria-hidden="true" className="text-brand-300">✓</span>
                Use accurate legal entity details.
              </p>
              <p className="flex gap-3">
                <span aria-hidden="true" className="text-brand-300">✓</span>
                Ensure document names match your representative.
              </p>
              <p className="flex gap-3">
                <span aria-hidden="true" className="text-brand-300">✓</span>
                Expect a separate review outcome.
              </p>
            </div>
          </aside>
        </div>
      </Container>
    </main>
  );
}
