import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { DashboardPreview } from "@/components/admin/dashboard/DashboardPreview";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Admin dashboard preview",
};

/**
 * FUNCTION: AdminDashboardPreviewPage
 *
 * PURPOSE:
 * Renders the `/preview/dashboard` route, the administrator's preview
 * landing page for marketplace metrics and activity.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Admin dashboard
 *    preview") before calling this page component.
 * 2. It returns `AdminAppShell` with breadcrumbs for Admin Portal and
 *    Dashboard; no `activeItem` is set, so the shell uses its default
 *    "Platform overview" navigation state.
 * 3. A padded `Container` hosts `DashboardPreview`, the client component
 *    that assembles the fictional metrics, charts, recent orders, quick
 *    actions, and activity panels.
 *
 * OUTPUT:
 * The dashboard preview inside the shared admin application shell.
 *
 * USED IN:
 * Served by `/preview/dashboard` and used as the "Admin Portal" breadcrumb
 * target on the other preview routes.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; the shell and dashboard panels are
 * client boundaries. Every number and record shown is fictional preview
 * data, not live marketplace reporting, and the page performs no real
 * authentication or authorization check.
 */
export default function AdminDashboardPreviewPage() {
  return (
    <AdminAppShell
      breadcrumbs={[{ label: "Admin Portal" }, { label: "Dashboard" }]}
    >
      <Container className="py-6 sm:py-8">
        <DashboardPreview />
      </Container>
    </AdminAppShell>
  );
}
