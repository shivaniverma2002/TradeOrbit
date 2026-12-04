import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Preview the TradeOrbit Admin sign-in experience.",
};

/**
 * FUNCTION: AdminLoginPage
 *
 * PURPOSE:
 * Renders the `/login` admin route, the entry screen for the preview sign-in
 * experience.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above (title "Sign In"
 *    and a preview description) before calling this page component.
 * 2. It returns `AuthLayout` with the "Restricted console" eyebrow, the
 *    "Administrator sign in" heading, and copy stating that this preview
 *    does not connect to the authentication backend.
 * 3. `LoginForm` is passed as the child; it is a client component that
 *    validates fields locally, simulates a busy state without sending
 *    credentials, and offers preview buttons for the MFA and verification
 *    required screens using the shared auth preview status.
 *
 * OUTPUT:
 * The administrator sign-in screen inside the shared authentication shell.
 *
 * USED IN:
 * Served by `/login`; the root `/` route redirects here, and the recovery
 * and access-help screens link back to it.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; all interaction happens in the
 * `LoginForm` client boundary. No real authentication, session creation, or
 * backend authorization occurs, so the page must not be treated as a
 * security boundary.
 */
export default function AdminLoginPage() {
  return (
    <AuthLayout
      eyebrow="Restricted console"
      title="Administrator sign in"
      description="Use an authorized operations account. This preview does not connect to the authentication backend."
      asideTitle="Control the marketplace with confidence."
    >
      <LoginForm />
    </AuthLayout>
  );
}
