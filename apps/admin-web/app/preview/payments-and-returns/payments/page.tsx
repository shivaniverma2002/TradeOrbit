import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { PaymentsPreview } from "@/components/admin/payments/PaymentsPreview";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Payments preview",
};

/**
 * FUNCTION: PaymentsPage
 *
 * PURPOSE:
 * Renders the `/preview/payments-and-returns/payments` route for the fictional
 * Admin Payments overview preview.
 *
 * INPUT:
 * None. This is a Next.js page component with no route parameters.
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported metadata title before rendering the page.
 * 2. The component returns `AdminAppShell` with `activeItem="Payments"` so the
 *    existing Payments and returns navigation group expands visibly without
 *    changing navigation data.
 * 3. Breadcrumbs show Admin Portal, Payments and returns, and Payments.
 * 4. A padded `Container` hosts the static `PaymentsPreview` component.
 *
 * OUTPUT:
 * Returns the Payments preview wrapped in the shared Admin shell.
 *
 * NOTES:
 * - This is a server-rendered UI preview only.
 * - It makes no backend request and performs no permission check, payment
 *   operation, refund, payout, settlement, tax calculation or reconciliation.
 */
export default function PaymentsPage() {
  return (
    <AdminAppShell
      activeItem="Payments"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Payments and returns" },
        { label: "Payments" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <PaymentsPreview />
      </Container>
    </AdminAppShell>
  );
}
