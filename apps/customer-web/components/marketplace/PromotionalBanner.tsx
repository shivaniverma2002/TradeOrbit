import Link from "next/link";
import Container from "@/components/common/Container";

export default function PromotionalBanner() {
  return (
    <section id="sample-campaigns" className="py-16 lg:py-20">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-600 px-8 py-12 text-white shadow-panel sm:px-12">
          <div className="absolute -right-24 -top-24 size-80 rounded-full border border-white/15" aria-hidden="true" />
          <div className="absolute -bottom-32 right-32 size-72 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
          <div className="relative max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-100">
              Sample campaign
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Explore a mock campaign landing page.
            </h2>
            <p className="mt-4 leading-7 text-white/75">
              Campaign content and groupings are demonstration values only. No live promotion or
              checkout eligibility is represented.
            </p>
            <Link
              href="/campaigns/weekend-tech"
              className="mt-7 inline-flex min-h-11 items-center rounded-2xl bg-white px-5 text-sm font-semibold text-brand-700 shadow-control outline-none transition hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-white/70"
            >
              View sample campaign
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
