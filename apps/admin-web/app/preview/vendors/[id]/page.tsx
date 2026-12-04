import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { Container } from "@/components/common/Container";
import { VendorDetailsView } from "@/components/vendors/VendorDetailsView";

export const metadata: Metadata = {
  title: "Vendor details preview",
};

/**
 * FUNCTION: VendorDetailsPage
 *
 * PURPOSE:
 * Renders the dynamic `/preview/vendors/[id]` route showing details for one
 * fictional marketplace vendor.
 *
 * INPUT:
 * - params: `Readonly<{ params: Promise<{ id: string }> }>` — Next.js route
 *   params promise; `id` is the `[id]` segment identifying the vendor.
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Vendor details
 *    preview") and provides the dynamic segment through `params`.
 * 2. The function awaits `params` and extracts `id`.
 * 3. It returns `AdminAppShell` with `activeItem="Vendor detail"` and
 *    breadcrumbs for Admin Portal, Vendors (linked to the listing), and Vendor
 *    detail.
 * 4. A padded `Container` renders `VendorDetailsView` with `id`, so the
 *    client view can find the vendor in the vendor preview context and show
 *    its fictional profile and related records.
 *
 * OUTPUT:
 * The vendor detail preview screen inside the shared admin application shell.
 *
 * USED IN:
 * Served by `/preview/vendors/[id]`; opened from rows in the vendor listing
 * preview.
 *
 * IMPORTANT NOTES:
 * Async Next.js server component; the `[id]` route parameter is passed to the
 * client detail view. No vendor records are fetched from a backend, and this
 * page performs no real authorization or vendor-state change.
 */
export default async function VendorDetailsPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;

  return (
    <AdminAppShell
      activeItem="Vendor detail"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Vendors", href: "/preview/vendors" },
        { label: "Vendor detail" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <VendorDetailsView id={id} />
      </Container>
    </AdminAppShell>
  );
}
