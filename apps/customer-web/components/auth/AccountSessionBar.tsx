"use client";

import { useRouter } from "next/navigation";
import { useCustomerAuth } from "@/lib/customer-auth";

/**
 * Renders a small account-session action bar for authenticated account pages.
 *
 * Purpose:
 * - Provides a visible, real logout action using existing backend logout contract.
 *
 * Inputs:
 * - None.
 *
 * How it works step by step:
 * 1. Reads auth state/actions from `CustomerAuthProvider`.
 * 2. When user clicks Sign out, calls context `logout()` which sends CSRF-protected backend logout.
 * 3. After logout resolves, navigates to `/login`.
 *
 * Output:
 * - A small UI block with signed-in identity and sign-out button, or null when unauthenticated.
 *
 * Errors/side effects:
 * - Performs network request through logout action; navigation occurs after logout attempt.
 */
export function AccountSessionBar() {
  const { status, user, logout } = useCustomerAuth();
  const router = useRouter();

  if (status !== "authenticated" || !user) return null;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-950/5 bg-white px-4 py-3 text-sm shadow-sm">
      <p className="text-ink-600">
        Signed in as <span className="font-semibold text-ink-950">{user.email}</span>
      </p>
      <button
        type="button"
        onClick={() => void logout().then(() => router.replace("/login"))}
        className="rounded-xl border border-ink-950/10 px-3 py-2 font-semibold text-ink-700 transition hover:bg-surface-100"
      >
        Sign out
      </button>
    </div>
  );
}
