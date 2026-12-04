import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { VerificationNotice } from "@/components/auth/VerificationNotice";

export const metadata: Metadata = {
  title: "Verify Email",
  description: "Preview the TradeOrbit Admin verification-required state.",
};

/**
 * FUNCTION: AdminVerificationPage
 *
 * PURPOSE:
 * Renders the `/verify-email` admin route, previewing the restricted state
 * shown when an administrator must verify their email address.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above (title
 *    "Verify Email" and a verification-required preview description).
 * 2. It returns `AuthLayout` with the "Verification required" eyebrow, the
 *    "Verify your email" heading, and copy explaining that this reflects a
 *    documented login result rather than an actual verification flow.
 * 3. `VerificationNotice` is the child; as a client component it checks the
 *    shared auth preview status, redirects to `/login` unless it is
 *    `VERIFICATION_REQUIRED`, and offers local resend/state controls.
 *
 * OUTPUT:
 * The verification-required preview screen inside the authentication shell.
 *
 * USED IN:
 * Served by `/verify-email` and opened by the "Verification required preview"
 * button on `/login`.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; the notice is the client boundary. No
 * email is sent, no verification token is checked, and the preview status is
 * not a substitute for backend-enforced account restrictions.
 */
export default function AdminVerificationPage() {
  return (
    <AuthLayout
      eyebrow="Verification required"
      title="Verify your email"
      description="This preview shows the restricted state shown after a documented verification-required login result."
      asideTitle="Restricted until verification is complete."
    >
      <VerificationNotice />
    </AuthLayout>
  );
}
