import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { Container } from "@/components/common/Container";
import { DisputeQueueListing } from "@/components/disputes/DisputeQueueListing";

export const metadata: Metadata = {
  title: "Disputes preview",
};

/**
 * FUNCTION: DisputesPage
 *
 * PURPOSE:
 * Renders the `/preview/moderation/disputes` route, the dispute queue
 * preview for marketplace administrators.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Disputes
 *    preview") before calling this page component.
 * 2. It returns `AdminAppShell` with `activeItem="Disputes"` and breadcrumbs
 *    for Admin Portal, Moderation, and Disputes, wrapping the content in the
 *    shared admin navigation shell.
 * 3. A padded `Container` hosts `DisputeQueueListing`, the client component
 *    that displays and filters the fictional dispute cases.
 *
 * OUTPUT:
 * The dispute moderation queue preview inside the shared admin shell.
 *
 * USED IN:
 * Served by `/preview/moderation/disputes`; the Moderation navigation group
 * links to this queue alongside the fraud and review previews.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; the shell and listing are client
 * boundaries. All cases come from fictional in-memory preview state, not a
 * real dispute backend, and no moderation action or permission check occurs
 * on this page.
 */
export default function DisputesPage() {
  return (
    <AdminAppShell
      activeItem="Disputes"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Moderation" },
        { label: "Disputes" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <DisputeQueueListing />
      </Container>
    </AdminAppShell>
  );
}
