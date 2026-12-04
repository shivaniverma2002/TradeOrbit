import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { Container } from "@/components/common/Container";
import { ReviewQueueListing } from "@/components/reviews/ReviewQueueListing";

export const metadata: Metadata = {
  title: "Review moderation preview",
};

/**
 * FUNCTION: ReviewsPage
 *
 * PURPOSE:
 * Renders the `/preview/moderation/reviews` route, the review moderation
 * queue preview for administrators.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Review
 *    moderation preview") before calling this page component.
 * 2. It returns `AdminAppShell` with `activeItem="Review moderation"` and
 *    breadcrumbs for Admin Portal, Moderation, and Review moderation.
 * 3. A padded `Container` hosts `ReviewQueueListing`, the client component
 *    that presents and filters the fictional reviews awaiting moderation.
 *
 * OUTPUT:
 * The review moderation queue preview inside the shared admin shell.
 *
 * USED IN:
 * Served by `/preview/moderation/reviews` from the Moderation navigation
 * group.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; the listing is a client boundary. All
 * reviews are fictional preview data, so no real moderation decision, backend
 * write, or authorization check happens here.
 */
export default function ReviewsPage() {
  return (
    <AdminAppShell
      activeItem="Review moderation"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Moderation" },
        { label: "Review moderation" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <ReviewQueueListing />
      </Container>
    </AdminAppShell>
  );
}
