import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Password Recovery",
  description: "Preview the TradeOrbit Admin password recovery experience.",
};

/**
 * FUNCTION: AdminForgotPasswordPage
 *
 * PURPOSE:
 * Renders the `/forgot-password` admin route, showing the preview-only
 * password recovery screen for an administrator account.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above (page title
 *    "Password Recovery" and a preview description) before rendering this page.
 * 2. The function returns `AuthLayout` configured with the "Account recovery"
 *    eyebrow, a reset-password title, copy stating that no message is sent, and
 *    an aside headline about not revealing account existence.
 * 3. `ForgotPasswordForm` is supplied as the child so the client side can
 *    validate an email, show a simulated busy state, and display a generic
 *    preview confirmation.
 *
 * OUTPUT:
 * The password recovery screen inside the shared authentication shell.
 *
 * USED IN:
 * Served by the `/forgot-password` route and reached from the sign-in form's
 * "Forgot password?" link.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component by default; the form is the client
 * boundary. The root layout wraps the route in preview providers, but no
 * account lookup, email delivery, or credential handling happens here. The
 * generic confirmation intentionally avoids revealing whether an account
 * exists, but it is only copy, not real backend security behavior.
 */
export default function AdminForgotPasswordPage() {
  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Reset administrator password"
      description="Enter the email linked to your administrative account. This preview sends no message."
      asideTitle="Recovery never reveals account existence."
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
