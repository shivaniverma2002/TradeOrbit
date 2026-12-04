import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { Container } from "@/components/common/Container";
import { CustomerDetailsView } from "@/components/customers/CustomerDetailsView";

export const metadata: Metadata = {
  title: "Customer details preview",
};

/**
 * FUNCTION: CustomerDetailsPage
 *
 * PURPOSE:
 * Renders the dynamic `/preview/customers/[id]` route showing details for
 * one fictional customer record.
 *
 * INPUT:
 * - params: `Readonly<{ params: Promise<{ id: string }> }>` — Next.js route
 *   params promise; `id` is the `[id]` segment identifying the customer.
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Customer details
 *    preview") and supplies the dynamic segment through `params`.
 * 2. The function awaits `params` and extracts `id`.
 * 3. It returns `AdminAppShell` with `activeItem="Customer detail"` and
 *    breadcrumbs for Admin Portal, Customers (linked to the listing), and
 *    Customer detail.
 * 4. A padded `Container` renders `CustomerDetailsView` with `id`, so the
 *    client view can resolve the customer from the customer preview context
 *    and display its fictional profile and addresses.
 *
 * OUTPUT:
 * The customer detail preview screen inside the shared admin application shell.
 *
 * USED IN:
 * Served by `/preview/customers/[id]`; opened from rows in the customer
 * listing preview.
 *
 * IMPORTANT NOTES:
 * Async Next.js server component; the shell and detail view are client
 * boundaries. The `[id]` route parameter is passed straight to the view. No
 * customer data is fetched from a backend here, and no real access control is
 * enforced by this page.
 */
export default async function CustomerDetailsPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;

  return (
    <AdminAppShell
      activeItem="Customer detail"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Customers", href: "/preview/customers" },
        { label: "Customer detail" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <CustomerDetailsView id={id} />
      </Container>
    </AdminAppShell>
  );
}
