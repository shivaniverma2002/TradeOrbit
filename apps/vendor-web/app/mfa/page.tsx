import type { Metadata } from "next";
import { AuthShell } from "@/components/forms/AuthShell";
import { MfaVerificationForm } from "@/components/auth/MfaVerificationForm";

export const metadata: Metadata = {
  title: "MFA Verification",
  description: "Verify your TradeOrbit seller sign-in."
};

export default function VendorMfaPage() {
  return (
    <AuthShell
      eyebrow="Additional verification"
      title="Multi-factor verification"
      description="Enter the code from your authenticator app to continue."
      panelTitle="Secure seller access."
      panelDescription="Privileged vendor access requires a verified multi-factor step before the workspace can open."
    >
      <MfaVerificationForm />
    </AuthShell>
  );
}

