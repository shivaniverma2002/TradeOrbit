import Link from "next/link";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import CustomerShell from "@/components/layout/CustomerShell";

export default function NotFound() {
  return (
    <CustomerShell>
      <Container>
        <section className="mx-auto max-w-2xl py-20 text-center">
          <SectionHeading
            as="h1"
            eyebrow="Demo catalog"
            title="Sample page not found"
            description="This sample record is not available in the isolated demonstration catalog."
            badge="404"
          />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              Return home
            </Link>
            <Link
              href="/search"
              className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              Search demo products
            </Link>
          </div>
        </section>
      </Container>
    </CustomerShell>
  );
}
