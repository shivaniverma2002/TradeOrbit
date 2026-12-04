import { redirect } from "next/navigation";

/**
 * FUNCTION: AdminRootPage
 *
 * PURPOSE:
 * Sends visitors arriving at the admin app root (`/`) to the sign-in screen.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js matches `/` to this page; the root layout's metadata still
 *    applies because this file exports no page-level metadata.
 * 2. The component calls `redirect("/login")` from `next/navigation`,
 *    which produces a navigation response instead of rendered markup.
 *
 * OUTPUT:
 * A Next.js redirect to `/login` (no JSX is returned).
 *
 * USED IN:
 * The `/` route of this admin web app; it is the default entry point before
 * any preview screen is opened.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component. The redirect is purely navigational:
 * it does not check a session, authenticate a user, or enforce permissions.
 */
export default function AdminRootPage() {
  redirect("/login");
}
