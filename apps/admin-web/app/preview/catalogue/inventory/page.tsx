import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { InventoryListing } from "@/components/inventory/InventoryListing";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Inventory preview",
};

/**
 * FUNCTION: InventoryPage
 *
 * PURPOSE:
 * Renders the `/preview/catalogue/inventory` route for the fictional,
 * read-only Admin inventory listing.
 *
 * INPUT:
 * None.
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported metadata before rendering this page.
 * 2. AdminAppShell supplies the shared topbar, sidebar, breadcrumbs and
 *    responsive navigation frame.
 * 3. Container provides the standard page gutters around InventoryListing.
 *
 * OUTPUT:
 * The inventory preview page wrapped in the shared Admin shell.
 *
 * USED IN:
 * Served directly at `/preview/catalogue/inventory`.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component. The listing is a client component using
 * local fixtures only; no backend request, permission check or stock mutation
 * occurs here.
 */
export default function InventoryPage() {
  return (
    <AdminAppShell
      activeItem="Catalogue"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Catalogue" },
        { label: "Inventory" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <InventoryListing />
      </Container>
    </AdminAppShell>
  );
}
