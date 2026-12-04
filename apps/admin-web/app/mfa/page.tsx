import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { MfaVerificationForm } from "@/components/auth/MfaVerificationForm";

export const metadata: Metadata = {
  title: "MFA Verification",
  description:
    "Preview the TradeOrbit Admin multi-factor verification experience.",
};

/**
 * FUNCTION: AdminMfaPage
 *
 * PURPOSE:
 * Renders the `/mfa` admin route, which previews multi-factor verification
 * states for an administrator sign-in.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above (title
 *    "MFA Verification" and a preview description) before rendering the page.
 * 2. It returns `AuthLayout` with the "Additional verification" eyebrow, the
 *    "Multi-factor verification" heading, and copy noting that no real
 *    challenge is accepted.
 * 3. `MfaVerificationForm` is the child; as a client component it reads the
 *    auth preview status from the root layout's provider, redirects to
 *    `/login` when the status is not `MFA_REQUIRED`, and otherwise renders
 *    local code entry, recovery code, and selectable preview states.
 *
 * OUTPUT:
 * The MFA verification preview screen inside the authentication shell, or a
 * redirect handled by the child form when preview state is missing.
 *
 * USED IN:
 * Served by `/mfa` and reached from the "MFA required preview" button on
 * `/login` and the "Verify MFA" link on `/unauthorized`.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; the form is the client boundary and
 * uses in-memory preview status as a navigation guard, not real server-side
 * MFA enforcement. No challenge is verified and no privileged action is
 * authorized by this page.
 */
export default function AdminMfaPage() {
  return (
    <AuthLayout
      eyebrow="Additional verification"
      title="Multi-factor verification"
      description="Preview the documented MFA states. This screen does not accept a real challenge."
      asideTitle="Privileged actions require a verified step."
    >
      <MfaVerificationForm />
    </AuthLayout>
  );
}
