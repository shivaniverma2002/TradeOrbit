import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { ReportsAnalyticsPreview } from "@/components/admin/reports/ReportsAnalyticsPreview";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Reports & Analytics preview",
};

/**
 * FUNCTION: ReportsPreviewPage
 *
 * PURPOSE:
 * Renders the `/preview/reports` route for the fictional Reports & Analytics
 * Admin preview.
 *
 * INPUT:
 * None.
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` title before rendering the page.
 * 2. AdminAppShell supplies the shared topbar, sidebar, breadcrumbs and
 *    responsive navigation frame.
 * 3. The existing "Sales / GMV / net revenue / AOV / conversion" IA label is
 *    passed as `activeItem` so the Reports group opens without changing
 *    navigation.ts.
 * 4. Container adds standard page gutters around ReportsAnalyticsPreview.
 *
 * OUTPUT:
 * Returns the Reports & Analytics preview inside the shared Admin shell.
 *
 * USED IN:
 * Served directly at `/preview/reports`.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component. The body is a client preview using local
 * fixtures only; no report generation, export, backend request, financial
 * calculation, or permission check occurs here.
 */
export default function ReportsPreviewPage() {
  return (
    <AdminAppShell
      activeItem="Sales / GMV / net revenue / AOV / conversion"
      breadcrumbs={[
        { label: "Admin Portal" },
        { label: "Reports & Analytics" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <ReportsAnalyticsPreview />
      </Container>
    </AdminAppShell>
  );
}
