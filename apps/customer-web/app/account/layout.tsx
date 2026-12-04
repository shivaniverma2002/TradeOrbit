import type { ReactNode } from "react";
import { AccountRouteGuard } from "@/components/auth/AccountRouteGuard";

/**
 * Protects all `/account` routes with the customer session guard.
 *
 * Purpose:
 * - Ensures account pages are only rendered when the current session is authenticated.
 *
 * Inputs:
 * - `children`: account route content.
 *
 * How it works step by step:
 * 1. Receives account route children from Next.js.
 * 2. Wraps them in `AccountRouteGuard`, which checks session state and redirects/blocks as needed.
 *
 * Output:
 * - Guarded account layout JSX.
 *
 * Errors/side effects:
 * - May trigger client-side redirects to `/login` for anonymous sessions.
 */
export default function AccountLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <AccountRouteGuard>{children}</AccountRouteGuard>;
}
