import Link from "next/link";
import { BrandMark } from "@/components/common/BrandMark";
import { Container } from "@/components/common/Container";
import { MobileNavigation } from "./MobileNavigation";
import { portalPreviewLink, primaryNavigation } from "@/lib/navigation";

export function VendorHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-950/5 bg-surface-50/90 backdrop-blur">
      <Container className="flex h-20 items-center justify-between gap-6">
        <BrandMark />
        <nav aria-label="Seller portal" className="hidden items-center gap-7 lg:flex">
          {primaryNavigation.map((item) => (
            <Link key={item.href} href={item.href} className="text-sm font-medium text-ink-700 transition hover:text-brand-700">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href={portalPreviewLink.href}
            className="inline-flex h-11 items-center rounded-2xl border border-brand-200 bg-brand-50 px-5 text-sm font-semibold text-brand-800 transition hover:border-brand-300"
          >
            {portalPreviewLink.label}
          </Link>
          <Link
            href="/login"
            className="inline-flex h-11 items-center rounded-2xl border border-ink-950/10 bg-white px-5 text-sm font-semibold text-ink-900 transition hover:border-brand-300"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="inline-flex h-11 items-center rounded-2xl bg-brand-700 px-5 text-sm font-semibold text-white shadow-control transition hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
          >
            Become a seller
          </Link>
        </div>
        <MobileNavigation />
      </Container>
    </header>
  );
}
