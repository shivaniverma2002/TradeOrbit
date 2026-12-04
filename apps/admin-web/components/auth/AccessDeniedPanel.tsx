import Link from "next/link";
import { SecurityCallout } from "@/components/common/SecurityCallout";

/**
 * FUNCTION: AccessDeniedPanel
 *
 * PURPOSE:
 * Renders the static access-denied screen shown when an administrator reaches an
 * area they cannot view. It explains the next steps and points back to sign-in
 * or MFA without displaying any administrative data.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. Builds a responsive grid with the main explanation on the left and a
 *    security callout on the right.
 * 2. Labels the main section with `access-denied-heading` so assistive
 *    technology can associate the heading with the panel.
 * 3. Explains that permissions come from the centralized backend and lists
 *    suggested recovery actions.
 * 4. Provides links to `/login` and `/mfa` for the documented next steps.
 * 5. Uses `SecurityCallout` to state explicitly that no metrics, user records,
 *    vendor information, or audit content are rendered here.
 *
 * OUTPUT:
 * A non-interactive explanatory panel with two navigation links and a
 * security notice.
 *
 * USED IN:
 * Rendered by `app/unauthorized/page.tsx` as the body of the unauthorized
 * route.
 *
 * IMPORTANT NOTES:
 * This component is presentational only: it does not check permissions, create
 * a session, or enforce access control. In a connected application, the
 * backend must authorize the request before any protected data is returned.
 */
export function AccessDeniedPanel() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
      <section
        aria-labelledby="access-denied-heading"
        className="admin-card p-6 sm:p-7"
      >
        <p className="admin-eyebrow">Authorization</p>
        <h1 id="access-denied-heading" className="admin-page-title mt-1.5">
          Access denied
        </h1>
        <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
          You do not have permission to view this administrative area.
          Permissions are determined by the centralized backend using your
          active session.
        </p>
        <div className="mt-6 rounded-lg border border-steel-200 bg-steel-50 p-4">
          <h2 className="text-sm font-semibold text-ink-900">
            What to do next
          </h2>
          <ul className="mt-2 space-y-1.5 text-[13px] leading-5 text-ink-500">
            <li>
              Sign in with an account that has the required administrative
              permission.
            </li>
            <li>Complete multi-factor verification if prompted.</li>
            <li>
              Contact marketplace operations if you believe this is incorrect.
            </li>
          </ul>
        </div>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-[13px] font-semibold text-white transition hover:bg-brand-700"
          >
            Return to sign in
          </Link>
          <Link
            href="/mfa"
            className="inline-flex h-10 items-center rounded-lg border border-steel-200 bg-white px-4 text-[13px] font-semibold text-ink-900 transition hover:border-steel-300"
          >
            Verify MFA
          </Link>
        </div>
      </section>
      <SecurityCallout title="No data is shown here">
        This page contains no dashboard metrics, user records, vendor
        information or audit content. Sensitive administrative data is only
        rendered after successful backend authentication and authorization.
      </SecurityCallout>
    </div>
  );
}
