import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { Container } from "@/components/common/Container";
import { OrdersListing } from "@/components/orders/OrdersListing";

export const metadata: Metadata = {
  title: "Orders preview",
};

/**
 * FUNCTION: OrdersPage
 *
 * PURPOSE:
 * Renders the `/preview/orders` route, the overview listing of fictional
 * marketplace orders for administrators.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Orders preview")
 *    before calling this page component.
 * 2. It returns `AdminAppShell` with `activeItem="Orders overview"` and
 *    breadcrumbs for Admin Portal (linked to the dashboard preview) and
 *    Orders, providing the shared navigation shell.
 * 3. A padded `Container` hosts `OrdersListing`, the client component that
 *    renders searchable, filterable, paginated fictional order rows with
 *    links to detail views.
 *
 * OUTPUT:
 * The orders overview preview wrapped in the shared admin shell.
 *
 * USED IN:
 * Served by `/preview/orders`; the Orders breadcrumb and sidebar item point
 * here, and rows lead to `/preview/orders/[id]`.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; the listing is a client boundary.
 * Orders come from fictional in-memory preview state, not real transaction
 * data, and no backend authorization or fulfillment action occurs here.
 */
export default function OrdersPage() {
  return (
    <AdminAppShell
      activeItem="Orders overview"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Orders" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <OrdersListing />
      </Container>
    </AdminAppShell>
  );
}
