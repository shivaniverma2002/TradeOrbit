"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useVendorAuth } from "@/lib/vendor-auth";

export function LoginRedirectIfAuthenticated() {
  const { status } = useVendorAuth();
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

  useEffect(() => {
    if (status === "authenticated") router.replace(safeNext);
    else if (status === "mfa_required" || status === "mfa_enrollment_required") router.replace("/mfa");
  }, [status, router, safeNext]);

  return null;
}
