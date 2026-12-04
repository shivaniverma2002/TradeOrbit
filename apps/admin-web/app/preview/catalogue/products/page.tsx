import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { ProductsListing } from "@/components/products/ProductsListing";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Products preview",
};

/**
 * FUNCTION: ProductsPage
 *
 * PURPOSE:
 * Renders the `/preview/catalogue/products` listing route for the
 * administrator's fictional product catalogue.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Products
 *    preview") before calling this page component.
 * 2. It returns `AdminAppShell` with `activeItem="Products"` and breadcrumbs
 *    for Admin Portal (linked to the dashboard preview), Catalogue, and
 *    Products, so the shared navigation shell surrounds the content.
 * 3. A padded `Container` hosts `ProductsListing`, the client component that
 *    renders filtering, sorting, pagination, and fictional product rows.
 *
 * OUTPUT:
 * The products listing preview wrapped in the shared admin shell.
 *
 * USED IN:
 * Served by `/preview/catalogue/products`; it is the entry point to product
 * detail, edit, and add preview screens.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; `AdminAppShell` and the listing are
 * client boundaries. Rows come from in-memory preview context rather than a
 * backend, and the page performs no real authorization check.
 */
export default function ProductsPage() {
  return (
    <AdminAppShell
      activeItem="Products"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Catalogue" },
        { label: "Products" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <ProductsListing />
      </Container>
    </AdminAppShell>
  );
}
