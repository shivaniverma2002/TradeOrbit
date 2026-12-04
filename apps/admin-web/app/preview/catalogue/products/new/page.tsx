import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { ProductAddView } from "@/components/products/ProductAddView";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Add product preview",
};

/**
 * FUNCTION: AddProductPage
 *
 * PURPOSE:
 * Renders the `/preview/catalogue/products/new` route for adding a new
 * fictional catalogue product.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Add product
 *    preview") before rendering this page.
 * 2. It returns `AdminAppShell` with `activeItem="Products"` and breadcrumbs
 *    for Admin Portal, Catalogue, Products (linked to the listing), and Add
 *    product.
 * 3. A padded `Container` hosts `ProductAddView`, a client view whose form
 *    validates input and adds the product to in-memory preview state.
 *
 * OUTPUT:
 * The add-product preview form inside the shared admin application shell.
 *
 * USED IN:
 * Served by `/preview/catalogue/products/new`; reached from the "new product"
 * action on the product listing preview.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; the shell and add view are client
 * boundaries. Nothing is sent to a backend or persisted: the preview context
 * holds fictional records only, and no real permission check occurs here.
 */
export default function AddProductPage() {
  return (
    <AdminAppShell
      activeItem="Products"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Catalogue" },
        { label: "Products", href: "/preview/catalogue/products" },
        { label: "Add product" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <ProductAddView />
      </Container>
    </AdminAppShell>
  );
}
