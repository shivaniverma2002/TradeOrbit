import type { Metadata } from "next";
import { AuthShell } from "@/components/forms/AuthShell";
import { ForgotPasswordForm } from "@/components/forms/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Password Help",
  description: "Recover access to your TradeOrbit seller account."
};

export default function VendorForgotPasswordPage() {
  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Reset your password"
      description="Enter the email or phone linked to your seller account."
      panelTitle="Recovery stays private."
      panelDescription="Password recovery replies are generic so the portal does not reveal whether an identifier belongs to an account."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
