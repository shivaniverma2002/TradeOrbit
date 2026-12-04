import type { Metadata } from "next";
import { AuthShell } from "@/components/forms/AuthShell";
import { LoginForm } from "@/components/forms/LoginForm";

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
      <LoginForm />
    </AuthShell>
  );
}
