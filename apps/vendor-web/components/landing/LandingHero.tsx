import Link from "next/link";
import { Container } from "@/components/common/Container";

const trustPoints = ["Guided onboarding", "Secure verification", "Seller-first controls"];

export function LandingHero() {
  return (
    <section className="relative overflow-hidden border-b border-ink-950/5 bg-ink-950 text-white">
      <div aria-hidden="true" className="absolute -right-28 -top-32 size-[28rem] rounded-full bg-brand-500/20 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-40 left-1/4 size-[24rem] rounded-full bg-accent-500/10 blur-3xl" />
      <Container className="relative grid gap-12 py-20 lg:grid-cols-[1.15fr_0.85fr] lg:py-28">
        <div>
          <p className="inline-flex rounded-full border border-brand-200/30 bg-brand-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-200">
            TradeOrbit for sellers
          </p>
          <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Reach more customers with a storefront built for serious sellers.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/70">
            Create your seller account, complete business verification, and prepare your catalogue. TradeOrbit keeps onboarding,
            compliance and selling in one focused workspace.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex h-12 items-center justify-center rounded-2xl bg-brand-500 px-6 py-3.5 text-sm font-bold text-ink-950 shadow-control transition hover:-translate-y-0.5 hover:bg-brand-400 motion-reduce:hover:translate-y-0"
            >
              Start selling application
            </Link>
            <Link
              href="/#onboarding"
              className="inline-flex h-12 items-center justify-center rounded-2xl border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              See how onboarding works
            </Link>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/70">
            {trustPoints.map((point) => (
              <li key={point} className="inline-flex items-center gap-2">
                <svg viewBox="0 0 20 20" className="size-4 text-brand-300" aria-hidden="true">
                  <path d="m4 10 4 4 8-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur">
            <div className="rounded-3xl bg-surface-50 p-6 text-ink-950">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-widest text-brand-700">Seller readiness</p>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">Review pending</span>
              </div>
              <h2 className="mt-5 text-2xl font-semibold tracking-tight">Your path to selling</h2>
              <ol className="mt-6 space-y-4">
                {[
                  ["01", "Create seller account", "Basic identity details only"],
                  ["02", "Add business information", "Legal entity and operating details"],
                  ["03", "Complete KYC", "Tax and document submission"],
                  ["04", "Marketplace review", "Approval required before access"]
                ].map(([step, title, detail], index) => (
                  <li key={step} className="flex gap-4">
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-bold ${
                        index === 3 ? "bg-surface-200 text-ink-500" : "bg-brand-100 text-brand-800"
                      }`}
                    >
                      {step}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{title}</p>
                      <p className="mt-0.5 text-xs text-ink-500">{detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-6 rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
                Registration starts an application. It does not approve a vendor or enable selling.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
