import Link from "next/link";
import { Container } from "@/components/common/Container";
import { VendorFooter } from "@/components/site/VendorFooter";
import { VendorHeader } from "@/components/site/VendorHeader";

export default function PublicNotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-surface-50">
      <VendorHeader />
      <main className="flex-1 py-16">
        <Container>
          <section className="mx-auto max-w-2xl rounded-[1.5rem] border border-ink-950/5 bg-white p-6 text-center shadow-sm sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Seller preview</p>
            <h1 className="mt-3 text-2xl font-semibold text-ink-950">This page does not exist</h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-ink-500">
              The public vendor preview includes seller information, registration, sign-in, onboarding and application
              status pages.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/"
                className="rounded-2xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-900"
              >
                Go to seller home
              </Link>
              <Link
                href="/register"
                className="rounded-2xl border border-ink-950/10 bg-white px-5 py-3 text-sm font-semibold text-ink-900 transition hover:border-brand-300"
              >
                Become a seller
              </Link>
            </div>
          </section>
        </Container>
      </main>
      <VendorFooter />
    </div>
  );
}
