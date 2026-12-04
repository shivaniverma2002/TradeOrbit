import Link from "next/link";
import Container from "@/components/common/Container";
import type { CatalogProduct, CatalogVendor } from "@/lib/catalog/types";

export type VendorProfileProps = {
  vendor: CatalogVendor;
  products: CatalogProduct[];
};

export default function VendorProfile({ vendor, products }: VendorProfileProps) {
  return (
    <section className="bg-gradient-to-br from-surface-100 via-white to-brand-50 py-14 sm:py-20">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
              Sample public vendor storefront
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-ink-950 sm:text-5xl">
              {vendor.name}
            </h1>
            <p className="mt-4 text-lg font-medium text-ink-700">{vendor.headline}</p>
            <p className="mt-3 max-w-2xl leading-7 text-ink-500">{vendor.description}</p>
            <p className="mt-5 text-sm font-medium text-ink-700">{vendor.ratingLabel}</p>
          </div>
          <div className="rounded-[2rem] border border-ink-950/5 bg-white p-6 shadow-panel sm:p-8">
            <h2 className="text-sm font-semibold text-ink-950">Illustrative vendor policies</h2>
            <ul className="mt-4 grid gap-3">
              {vendor.policySummary.map((policy) => (
                <li key={policy} className="flex gap-3 text-sm leading-6 text-ink-500">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500" />
                  {policy}
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-ink-950/5 pt-5">
              <p className="text-sm text-ink-600">{vendor.operatingHours}</p>
              <p className="mt-2 text-sm text-ink-500">{vendor.contactNote}</p>
              <Link
                href="/search"
                className="mt-5 inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                Search sample catalog
              </Link>
            </div>
            <p className="mt-5 text-xs text-ink-500">
              Showing {products.length} mock product{products.length === 1 ? "" : "s"}.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
