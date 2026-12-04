"use client";

import Container from "@/components/common/Container";
import CustomerShell from "@/components/layout/CustomerShell";

export default function SearchError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <CustomerShell>
      <Container>
        <section className="mx-auto max-w-2xl py-20 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
            Demo catalog
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-ink-950">
            Sample search could not be displayed
          </h1>
          <p className="mt-4 text-sm leading-6 text-ink-500">
            This is a generic error state for the isolated mock catalog. No error details are shown.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-7 inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Try again
          </button>
        </section>
      </Container>
    </CustomerShell>
  );
}
