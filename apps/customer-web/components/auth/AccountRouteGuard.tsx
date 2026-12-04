"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCustomerAuth } from "@/lib/customer-auth";

/**
 * Client-side guard for customer account routes.
 *
 * Purpose:
 * - Prevents unauthenticated users from viewing account pages and handles backend session states.
 *
 * Inputs:
 * - `children`: account content to render only when session is authenticated.
 *
 * How it works step by step:
 * 1. Reads auth state from `CustomerAuthProvider`.
 * 2. While loading, renders an accessible loading state.
 * 3. Once loaded, redirects anonymous users to `/login` with a safe `next` path.
 * 4. For verification/MFA-required states, renders a clear blocked state with navigation options.
 * 5. Renders children only for authenticated sessions.
 *
 * Output:
 * - Protected account content, loading UI, or blocked-state UI. Redirect occurs for anonymous users.
 *
 * Errors/side effects:
 * - Uses client navigation (`router.replace`) for redirects; does not expose sensitive session data.
 * - If auth state is unknown due to service/network issues, shows a safe retry message.
 */
export function AccountRouteGuard({ children }: Readonly<{ children: React.ReactNode }>) {
  const { status, isLoading, error, refreshSession, logout } = useCustomerAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;
    if (status === "anonymous") {
      const next = encodeURIComponent(pathname || "/account");
      router.replace(`/login?next=${next}`);
    }
  }, [isLoading, status, router, pathname]);

  if (isLoading) {
    return (
      <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 text-sm text-ink-600 shadow-sm" role="status" aria-live="polite">
        Checking your session...
      </div>
    );
  }

  if (status === "anonymous") {
    return (
      <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 text-sm text-ink-600 shadow-sm" role="status" aria-live="polite">
        Redirecting to sign in...
      </div>
    );
  }

  if (status === "verification_required") {
    return (
      <div className="rounded-[1.5rem] border border-amber-200 bg-amber-50 p-6 shadow-sm">
        <h2 className="text-base font-semibold text-amber-950">Email verification required</h2>
        <p className="mt-2 text-sm leading-6 text-amber-900">
          Your account session is restricted until email verification is complete. Please verify your email, then sign in again.
        </p>
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={() => void logout().then(() => router.replace("/login"))} className="rounded-xl bg-amber-900 px-4 py-2 text-sm font-semibold text-white">Sign out</button>
        </div>
      </div>
    );
  }

  if (status === "mfa_required" || status === "mfa_enrollment_required") {
    return (
      <div className="rounded-[1.5rem] border border-blue-200 bg-blue-50 p-6 shadow-sm">
        <h2 className="text-base font-semibold text-blue-950">Additional verification required</h2>
        <p className="mt-2 text-sm leading-6 text-blue-900">
          Your session requires multi-factor verification before account access can continue. Complete the required verification flow, then return to your account.
        </p>
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={() => void refreshSession()} className="rounded-xl border border-blue-300 px-4 py-2 text-sm font-semibold text-blue-950">Check again</button>
          <button type="button" onClick={() => void logout().then(() => router.replace("/login"))} className="rounded-xl bg-blue-900 px-4 py-2 text-sm font-semibold text-white">Sign out</button>
        </div>
      </div>
    );
  }

  if (status === "unknown") {
    return (
      <div className="rounded-[1.5rem] border border-rose-200 bg-rose-50 p-6 shadow-sm">
        <h2 className="text-base font-semibold text-rose-950">Unable to confirm your session</h2>
        <p className="mt-2 text-sm leading-6 text-rose-900">
          We could not confirm your account session right now. Please try again.
        </p>
        {error?.code ? <p className="mt-2 text-xs text-rose-800">Error code: {error.code}</p> : null}
        <div className="mt-4">
          <button type="button" onClick={() => void refreshSession()} className="rounded-xl bg-rose-900 px-4 py-2 text-sm font-semibold text-white">Retry</button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
