import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { ProductDetailsView } from "@/components/products/ProductDetailsView";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Product details preview",
};

/**
 * FUNCTION: ProductDetailsPage
 *
 * PURPOSE:
 * Renders the dynamic `/preview/catalogue/products/[id]` route showing one
 * fictional catalogue product.
 *
 * INPUT:
 * - params: `Readonly<{ params: Promise<{ id: string }> }>` — Next.js route
 *   params promise; `id` is the `[id]` segment identifying the product.
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Product details
 *    preview") and passes the dynamic segment through `params`.
 * 2. The function awaits `params` and reads `id`.
 * 3. It returns `AdminAppShell` with `activeItem="Products"` and breadcrumbs
 *    for Admin Portal, Catalogue, Products (linked to the listing), and
 *    Product details.
 * 4. A padded `Container` renders `ProductDetailsView` with `id`, so the
 *    client view can look up the product in preview context and display its
 *    details and related fictional data.
 *
 * OUTPUT:
 * The product detail preview screen framed by the shared admin shell.
 *
 * USED IN:
 * Served by `/preview/catalogue/products/[id]`; linked from rows in the
 * product listing preview.
 *
 * IMPORTANT NOTES:
 * Async Next.js server component. The `[id]` route parameter is forwarded to
 * the view; the data is fictional preview state from the root layout, with
 * no backend query, persistence, or authorization check on this page.
 */
export default async function ProductDetailsPage({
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
        { label: "Product details" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <ProductDetailsView id={id} />
      </Container>
    </AdminAppShell>
  );
}
