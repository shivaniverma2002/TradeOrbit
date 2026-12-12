"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useVendorAuth } from "@/lib/vendor-auth";
import { AuthLoadingState } from "./AuthLoadingState";
import { AuthErrorNotice } from "./AuthErrorNotice";

export function VendorPortalGuard({ children }: Readonly<{ children: React.ReactNode }>) {
  const { session, refreshSession } = useVendorAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [loadingStuck, setLoadingStuck] = useState(false);

  useEffect(() => {
    if (session.state !== "loading") { setLoadingStuck(false); return; }
    const t = setTimeout(() => setLoadingStuck(true), 10000);
    return () => clearTimeout(t);
  }, [session.state]);

  useEffect(() => {
    if (session.state === "unauthenticated") {
      const next = encodeURIComponent(pathname || "/dashboard");
      router.replace(`/login?next=${next}`);
    } else if (session.state === "mfa_required" || session.state === "verification_required") {
      router.replace("/mfa");
    }
  }, [session, router, pathname]);

  if (session.state === "loading") {
    if (loadingStuck) {
      return (
        <div className="p-6 space-y-4">
          <AuthErrorNotice title="Unable to confirm session">The server is taking too long to respond. Please try again.</AuthErrorNotice>
          <button type="button" onClick={() => { setLoadingStuck(false); void refreshSession(); }} className="rounded-xl border border-ink-200 px-4 py-2 text-sm font-semibold text-ink-900">Retry</button>
        </div>
      );
    }
    return <div className="p-6"><AuthLoadingState label="Checking vendor session..." /></div>;
  }
  if (session.state === "unauthenticated" || session.state === "mfa_required" || session.state === "verification_required") {
    return <div className="p-6"><AuthLoadingState label="Redirecting to sign in..." /></div>;
  }
  if (session.state === "error") {
    return (
      <div className="p-6 space-y-4">
        <AuthErrorNotice title="Unable to confirm session">{session.message}</AuthErrorNotice>
        <button type="button" onClick={() => void refreshSession()} className="rounded-xl border border-ink-200 px-4 py-2 text-sm font-semibold text-ink-900">Retry</button>
      </div>
    );
  }
  if (session.state === "forbidden") {
    const message = session.reason === "not_vendor"
      ? "This account does not have vendor portal permissions."
      : "This account cannot access the vendor portal.";
    return (
      <div className="p-6">
        <AuthErrorNotice title="Vendor access unavailable">
          {message} If you believe this is wrong, sign out and use an approved vendor account.
        </AuthErrorNotice>
      </div>
    );
  }
  return <>{children}</>;
}
