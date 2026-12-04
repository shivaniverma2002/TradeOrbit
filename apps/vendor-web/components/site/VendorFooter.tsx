import Link from "next/link";
import { BrandMark } from "@/components/common/BrandMark";
import { Container } from "@/components/common/Container";
import { footerLinks } from "@/lib/navigation";

export function VendorFooter() {
  return (
    <footer className="border-t border-ink-950/5 bg-white">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <BrandMark />
          <p className="mt-4 max-w-sm text-sm leading-6 text-ink-500">
            A seller workspace for growing brands. Registration and verification are required before selling access is granted.
          </p>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-ink-900">Seller links</h2>
          <ul className="mt-4 space-y-3">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-ink-500 transition hover:text-brand-700">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-ink-900">Trust & verification</h2>
          <p className="mt-4 text-sm leading-6 text-ink-500">
            Business details, tax information and identity documents are reviewed by marketplace operations before approval.
          </p>
          <p className="mt-4 text-xs leading-5 text-ink-500">TradeOrbit is a marketplace platform; seller success depends on approved onboarding and ongoing compliance.</p>
        </div>
      </Container>
      <div className="border-t border-surface-200">
        <Container className="flex flex-col gap-2 py-6 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 TradeOrbit. Seller portal preview.</p>
          <p>Frontend interface only — no vendor access is granted here.</p>
        </Container>
      </div>
    </footer>
  );
}
