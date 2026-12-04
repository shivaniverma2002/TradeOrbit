import Link from "next/link";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import { catalogSource } from "@/lib/catalog/source";

export default function VendorSpotlight() {
  const vendor = catalogSource.getVendor("vendor-orbit-digital");

  return (
    <section className="bg-surface-100 py-16 lg:py-20">
      <Container>
        <div className="overflow-hidden rounded-[2rem] border border-ink-950/5 bg-white shadow-panel">
          <div className="grid gap-8 p-8 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:p-12">
            <div className="relative min-h-64 overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-brand-600 via-brand-500 to-indigo-500">
              <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
                <div className="size-36 rounded-full border border-white/25" />
                <div className="absolute size-24 rounded-full bg-white/15 backdrop-blur" />
                <span className="absolute text-4xl font-semibold text-white">O&amp;D</span>
              </div>
            </div>
            <div>
              <SectionHeading
                eyebrow="Featured vendor"
                title={vendor?.name ?? "Sample vendor"}
                description={vendor?.headline ?? "A demonstration vendor profile."}
                badge="Demo data"
              >
                <p className="mt-2 text-sm leading-6 text-ink-500">
                  Vendor information, ratings and policies are illustrative mock content.
                </p>
              </SectionHeading>
              <Link
                href="/vendors/vendor-orbit-digital"
                className="mt-6 inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                View sample storefront
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
