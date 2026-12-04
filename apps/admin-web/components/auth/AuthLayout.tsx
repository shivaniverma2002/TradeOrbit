import type { ReactNode } from "react";
import { AuthShell } from "./AuthShell";

/**
 * FUNCTION: AuthLayout
 *
 * PURPOSE:
 * Provides the common page frame for authentication screens: a skip link, the
 * shared `AuthShell`, a visible "preview only" badge, and a focusable content
 * region for the page-specific form or notice.
 *
 * INPUT:
 * - eyebrow: `string`; short label shown above the page title.
 * - title: `string`; main authentication page heading.
 * - description: `string`; supporting text under the heading.
 * - children: `ReactNode`; the form or notice that makes up the page body.
 * - asideTitle: optional `string`; overrides the side panel heading in `AuthShell`.
 * - footer: optional `ReactNode`; extra footer content beneath the card.
 * - All props are wrapped in `Readonly`.
 *
 * HOW IT WORKS:
 * 1. Renders a skip link that becomes visible on keyboard focus and targets
 *    `#auth-content`.
 * 2. Forwards the text, title, aside, and footer props to `AuthShell`.
 * 3. Places a `div` with `id="auth-content"` and `tabIndex={-1}` inside the
 *    shell so the skip link has a stable focus destination.
 * 4. Adds a badge stating that this is a preview with no backend connection.
 * 5. Renders the caller's children as the actual page content.
 *
 * OUTPUT:
 * A complete authentication page layout with accessible navigation and a
 * preview disclaimer.
 *
 * USED IN:
 * The `/login`, `/forgot-password`, `/mfa`, and `/verify-email` route pages
 * wrap their forms and notices with this layout.
 *
 * IMPORTANT NOTES:
 * The skip link is visually hidden until focused. The badge and layout are
 * presentational; they do not authenticate the user or connect to an API.
 */
export function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  asideTitle,
  footer,
}: Readonly<{
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  asideTitle?: string;
  footer?: ReactNode;
}>) {
  return (
    <>
      <a
        href="#auth-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-700 focus:shadow-panel"
      >
        Skip to authentication content
      </a>
      <AuthShell
        eyebrow={eyebrow}
        title={title}
        description={description}
        asideTitle={asideTitle}
        footer={footer}
      >
        <div id="auth-content" tabIndex={-1}>
          <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-steel-200 bg-steel-50 px-2.5 py-1 text-[11px] font-medium text-ink-700">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-brand-600"
            />
            Preview only · No backend connection
          </div>
          {children}
        </div>
      </AuthShell>
    </>
  );
}
