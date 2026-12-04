import type { ReactNode } from "react";
import { BrandMark } from "@/components/common/BrandMark";

/**
 * FUNCTION: AuthShell
 *
 * PURPOSE:
 * Provides the two-column visual shell shared by authentication pages: a form
 * column with branding, headings, and content, plus a wider-screen aside that
 * summarizes administrative access expectations.
 *
 * INPUT:
 * - eyebrow: `string`; small label above the page title.
 * - title: `string`; main heading for the authentication screen.
 * - description: `string`; supporting paragraph under the heading.
 * - children: `ReactNode`; the form or notice rendered inside the card.
 * - footer: optional `ReactNode`; content shown beneath the card.
 * - asideTitle: optional `string`; defaults to "Restricted administrative access".
 * - The props object is `Readonly`.
 *
 * HOW IT WORKS:
 * 1. Renders a full-height `main` with a centered responsive grid.
 * 2. Places `BrandMark`, the text props, the card-wrapped children, optional
 *    footer, and an authorization notice in the left column.
 * 3. Renders the right column only from the `lg` breakpoint upward, using the
 *    supplied or default `asideTitle`.
 * 4. Maps a fixed list of security statements into styled rows with small
 *    decorative bullets.
 *
 * OUTPUT:
 * A complete authentication page shell with a content card and optional side
 * panel.
 *
 * USED IN:
 * Called only by `AuthLayout`, which adds the skip link and preview badge
 * around this shell.
 *
 * IMPORTANT NOTES:
 * The aside is hidden on small screens and its bullet spans are
 * `aria-hidden="true"`. The security statements describe intended backend
 * behavior; this shell itself performs no authentication or authorization.
 */
export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
  asideTitle = "Restricted administrative access",
}: Readonly<{
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  asideTitle?: string;
}>) {
  return (
    <main className="min-h-dvh bg-steel-50">
      <div className="mx-auto grid min-h-dvh w-full max-w-[1400px] lg:grid-cols-[1fr_0.85fr]">
        <section className="flex flex-col px-4 py-6 sm:px-8 lg:px-12">
          <BrandMark />
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
            <p className="admin-eyebrow">{eyebrow}</p>
            <h1 className="mt-2 text-[1.875rem] font-semibold tracking-tight text-ink-950">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-6 text-ink-500">{description}</p>
            <div className="admin-card mt-7 p-5 sm:p-6">{children}</div>
            {footer && (
              <div className="mt-5 text-[13px] text-ink-500">{footer}</div>
            )}
          </div>
          <p className="text-xs text-ink-500">
            TradeOrbit Admin — authorized users only.
          </p>
        </section>

        <aside className="hidden bg-admin-navy p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="inline-flex rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-steel-300">
              Operations console
            </div>
            <h2 className="mt-7 max-w-md text-3xl font-semibold leading-tight tracking-tight">
              {asideTitle}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-white/65">
              Administrative functions are permission-controlled, multi-factor
              protected and recorded in the audit log.
            </p>
          </div>
          <div className="mt-10 grid gap-2.5">
            {
              // Renders each static security statement as a styled row on the wide-screen aside.
              [
                "Centralized identity and sessions",
                "Role and permission enforcement",
                "Step-up verification for sensitive actions",
                "No administrative data before authorization",
              ].map((item) => (
                <p
                  key={item}
                  className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-[13px] text-white/75"
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-brand-400"
                  />
                  {item}
                </p>
              ))
            }
          </div>
        </aside>
      </div>
    </main>
  );
}
