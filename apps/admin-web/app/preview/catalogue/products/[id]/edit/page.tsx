import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { ProductEditView } from "@/components/products/ProductEditView";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Edit product preview",
};

/**
 * FUNCTION: EditProductPage
 *
 * PURPOSE:
 * Renders the dynamic `/preview/catalogue/products/[id]/edit` route for
 * editing a fictional catalogue product.
 *
 * INPUT:
 * - params: `Readonly<{ params: Promise<{ id: string }> }>` — Next.js route
 *   params promise; `id` is the `[id]` segment identifying the product.
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Edit product
 *    preview") and supplies the dynamic segment via `params`.
 * 2. The function awaits `params` and extracts `id`.
 * 3. It returns `AdminAppShell` with `activeItem="Products"` and breadcrumbs
 *    for Admin Portal, Catalogue, Products (linked to the listing), and Edit
 *    product, adding the shared navigation shell.
 * 4. A padded `Container` renders `ProductEditView` with `id`, so the client
 *    view can resolve the product from preview context and display its form.
 *
 * OUTPUT:
 * The product edit preview screen inside the shared admin shell.
 *
 * USED IN:
 * Served by `/preview/catalogue/products/[id]/edit`; reached from actions on
 * the fictional product detail and listing previews.
 *
 * IMPORTANT NOTES:
 * Async Next.js server component; the shell and edit view are client
 * boundaries. The `[id]` parameter is passed to the view without any backend
 * lookup, and saving affects only fictional in-memory preview state.
 */
export default async function EditProductPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;

  return (
    <AdminAppShell
      activeItem="Products"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Catalogue" },
        { label: "Products", href: "/preview/catalogue/products" },
        { label: "Edit product" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <ProductEditView id={id} />
      </Container>
    </AdminAppShell>
  );
}
