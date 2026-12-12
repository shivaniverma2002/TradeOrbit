import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/forms/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { LoginRedirectIfAuthenticated } from "@/components/auth/LoginRedirectIfAuthenticated";
import { AuthLoadingState } from "@/components/auth/AuthLoadingState";

export const metadata: Metadata = {
  title: "Seller Sign In",
  description: "Sign in to your TradeOrbit seller account."
};

export default function VendorLoginPage() {
  return (
    <AuthShell
      eyebrow="Seller access"
      title="Welcome back"
      description="Continue your seller application or manage an approved storefront."
      panelTitle="Your business, one secure workspace."
      panelDescription="Sign in with the account linked to your seller application. Privileged seller roles require an additional verification step."
    >
      <Suspense fallback={<AuthLoadingState label="Loading sign in..." />}>
        <LoginRedirectIfAuthenticated />
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}

