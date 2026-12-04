import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { Container } from "@/components/common/Container";
import { OrderDetailsView } from "@/components/orders/OrderDetailsView";

export const metadata: Metadata = {
  title: "Order details preview",
};

/**
 * FUNCTION: OrderDetailsPage
 *
 * PURPOSE:
 * Renders the dynamic `/preview/orders/[id]` route showing one fictional
 * marketplace order.
 *
 * INPUT:
 * - params: `Readonly<{ params: Promise<{ id: string }> }>` — Next.js route
 *   params promise; `id` is the `[id]` segment identifying the order.
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Order details
 *    preview") and supplies the dynamic segment through `params`.
 * 2. The function awaits `params` and extracts `id`.
 * 3. It returns `AdminAppShell` with `activeItem="Order detail"` and
 *    breadcrumbs for Admin Portal, Orders (linked to the listing), and Order
 *    detail.
 * 4. A padded `Container` renders `OrderDetailsView` with `id`, so the client
 *    view can resolve the order from the order preview context and show its
 *    fictional items, totals, and status.
 *
 * OUTPUT:
 * The order detail preview screen inside the shared admin application shell.
 *
 * USED IN:
 * Served by `/preview/orders/[id]`; reached from rows in the orders listing
 * preview.
 *
 * IMPORTANT NOTES:
 * Async Next.js server component; the shell and detail view are client
 * boundaries. The `[id]` parameter is forwarded to the view, but no payment,
 * order, or customer data is fetched from a backend and no real permission
 * check is performed.
 */
export default async function OrderDetailsPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;

  return (
    <AdminAppShell
      activeItem="Order detail"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Orders", href: "/preview/orders" },
        { label: "Order detail" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <OrderDetailsView id={id} />
      </Container>
    </AdminAppShell>
  );
}
