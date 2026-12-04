import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { Container } from "@/components/common/Container";
import { CustomersListing } from "@/components/customers/CustomersListing";

export const metadata: Metadata = {
  title: "Customers preview",
};

/**
 * FUNCTION: CustomersPage
 *
 * PURPOSE:
 * Renders the `/preview/customers` route, the queue-style listing of
 * fictional customer records for administrators.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Customers
 *    preview") before calling this page component.
 * 2. It returns `AdminAppShell` with `activeItem="Customer queue"` and
 *    breadcrumbs for Admin Portal (linked to the dashboard preview) and
 *    Customers, providing the shared topbar, sidebar, and responsive nav.
 * 3. A padded `Container` hosts `CustomersListing`, a client component that
 *    renders searchable, filterable, paginated fictional customer rows with
 *    links into detail views.
 *
 * OUTPUT:
 * The customer queue preview wrapped in the shared admin shell.
 *
 * USED IN:
 * Served by `/preview/customers`; the Customers breadcrumb and sidebar item
 * point here, and rows lead to `/preview/customers/[id]`.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; the listing is a client boundary. Data
 * is fictional preview state from the root layout's provider, not real
 * customer records, and this route performs no backend authorization.
 */
export default function CustomersPage() {
  return (
    <AdminAppShell
      activeItem="Customer queue"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Customers" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <CustomersListing />
      </Container>
    </AdminAppShell>
  );
}
