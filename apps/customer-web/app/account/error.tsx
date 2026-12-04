"use client";

import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import CustomerShell from "@/components/layout/CustomerShell";

export default function AccountError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <CustomerShell>
      <Container>
        <section className="mx-auto max-w-2xl py-20 text-center">
          <SectionHeading
            as="h1"
            eyebrow="Demo account"
            title="Sample account area unavailable"
            description="This frontend-only account view could not be displayed. No sample account data was changed."
            badge="Temporary issue"
          />
          <button
            type="button"
            onClick={reset}
            className="mt-8 inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Try again
          </button>
        </section>
      </Container>
    </CustomerShell>
  );
}
