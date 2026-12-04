import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { Container } from "@/components/common/Container";
import { FraudComplianceQueueListing } from "@/components/fraud/FraudComplianceQueueListing";

export const metadata: Metadata = {
  title: "Fraud / compliance queue preview",
};

/**
 * FUNCTION: FraudComplianceQueuePage
 *
 * PURPOSE:
 * Renders the `/preview/moderation/fraud` route for the fictional fraud and
 * compliance review queue.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Fraud /
 *    compliance queue preview") before rendering this page.
 * 2. It returns `AdminAppShell` with `activeItem="Fraud / compliance queue"`
 *    and breadcrumbs for Admin Portal, Moderation, and Fraud / compliance
 *    queue.
 * 3. A padded `Container` hosts `FraudComplianceQueueListing`, the client
 *    component that renders the fictional flags, filters, and queue rows.
 *
 * OUTPUT:
 * The fraud/compliance queue preview inside the shared admin shell.
 *
 * USED IN:
 * Served by `/preview/moderation/fraud` from the Moderation navigation group.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; the listing is a client boundary. The
 * signals and cases are fictional preview data, not real fraud detection
 * results, and this page neither calls a risk backend nor enforces
 * permissions.
 */
export default function FraudComplianceQueuePage() {
  return (
    <AdminAppShell
      activeItem="Fraud / compliance queue"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Moderation" },
        { label: "Fraud / compliance queue" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <FraudComplianceQueueListing />
      </Container>
    </AdminAppShell>
  );
}
