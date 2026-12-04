import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { Container } from "@/components/common/Container";
import { VendorsListing } from "@/components/vendors/VendorsListing";

export const metadata: Metadata = {
  title: "Vendors preview",
};

/**
 * FUNCTION: VendorsPage
 *
 * PURPOSE:
 * Renders the `/preview/vendors` route, the queue-style listing of fictional
 * marketplace vendors for administrators.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Vendors preview")
 *    before calling this page component.
 * 2. It returns `AdminAppShell` with `activeItem="Vendor queue"` and
 *    breadcrumbs for Admin Portal (linked to the dashboard preview) and
 *    Vendors, supplying the shared topbar, sidebar, and responsive nav.
 * 3. A padded `Container` hosts `VendorsListing`, the client component that
 *    renders searchable, filterable, paginated fictional vendor rows with
 *    links into detail views.
 *
 * OUTPUT:
 * The vendor queue preview wrapped in the shared admin shell.
 *
 * USED IN:
 * Served by `/preview/vendors`; the Vendors breadcrumb and sidebar item point
 * here, and rows lead to `/preview/vendors/[id]`.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; the listing is a client boundary.
 * Vendors come from fictional preview state in the root layout, not a live
 * seller service, and this route performs no backend permission check.
 */
export default function VendorsPage() {
  return (
    <AdminAppShell
      activeItem="Vendor queue"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Vendors" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <VendorsListing />
      </Container>
    </AdminAppShell>
  );
}
