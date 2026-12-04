import type { ReactNode } from "react";
import { FormNotice } from "@/components/common/FormNotice";

/**
 * FUNCTION: AuthErrorNotice
 *
 * PURPOSE:
 * Displays an error-toned notice for preview-only authentication failures,
 * making it clear that no backend request or session creation occurred.
 *
 * INPUT:
 * - title: optional `string`; defaults to "Preview only — no backend request was made".
 * - children: `ReactNode`; the explanatory message shown inside the notice.
 * - The props object is `Readonly`, so this component does not mutate it.
 *
 * HOW IT WORKS:
 * 1. Accepts an optional custom `title` and falls back to the generic
 *    preview-only title when the caller omits it.
 * 2. Passes `tone="error"` and the resolved title to the shared `FormNotice`.
 * 3. Renders the supplied children as the notice body.
 *
 * OUTPUT:
 * A styled error notice containing a title and caller-provided message.
 *
 * USED IN:
 * `LoginForm` for the simulated failed sign-in, `MfaVerificationForm` for
 * invalid/expired preview challenges, and `VerificationNotice` for an expired
 * preview link.
 *
 * IMPORTANT NOTES:
 * This notice describes frontend preview outcomes; it does not report a real
 * authentication result. No credentials, tokens, or personal secrets are
 * displayed.
 */
export function AuthErrorNotice({
  title = "Preview only — no backend request was made",
  children,
}: Readonly<{ title?: string; children: ReactNode }>) {
  return (
    <FormNotice tone="error" title={title}>
      {children}
    </FormNotice>
  );
}
