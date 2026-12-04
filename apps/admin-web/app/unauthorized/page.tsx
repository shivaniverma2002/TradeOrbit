import type { Metadata } from "next";
import { AccessDeniedPanel } from "@/components/auth/AccessDeniedPanel";
import { BrandMark } from "@/components/common/BrandMark";
import { Container } from "@/components/common/Container";

// prettier-ignore
export const metadata: Metadata = {
  title: "Access Denied",
  description: "Administrative permission was denied."
};

/**
 * FUNCTION: AdminUnauthorizedPage
 *
 * PURPOSE:
 * Renders the `/unauthorized` route that displays the access-denied screen
 * when an administrator lacks permission for a requested area.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above (title
 *    "Access Denied") before calling this page component.
 * 2. It returns a `<main>` region with a header containing `BrandMark` and a
 *    visible "Access denied" status pill.
 * 3. A `Container` centers `AccessDeniedPanel`, which explains the missing
 *    permission, lists next steps, links to `/login` and `/mfa`, and shows a
 *    `SecurityCallout` stating that no sensitive administrative data appears.
 *
 * OUTPUT:
 * A standalone access-denied page; unlike the other auth routes it does not
 * use `AuthLayout` or the admin app shell.
 *
 * USED IN:
 * Served by `/unauthorized` and linked from the sign-in form's "Access help"
 * link; it represents the UI shown after a denied authorization result.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component. The page itself performs no permission
 * check and renders no backend data: real access decisions belong to the
 * centralized backend using the active session, and this is only the
 * informational denial screen.
 */
export default function AdminUnauthorizedPage() {
  return (
    <main className="min-h-dvh bg-steel-50">
      <header className="border-b border-ink-950/5 bg-white">
        <Container className="flex h-20 items-center justify-between">
          <BrandMark />
          <span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700">
            Access denied
          </span>
        </Container>
      </header>
      <Container className="py-12 sm:py-16">
        <AccessDeniedPanel />
      </Container>
    </main>
  );
}
