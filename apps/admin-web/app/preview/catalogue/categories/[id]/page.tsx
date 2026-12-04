import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { CategoryDetailsView } from "@/components/categories/CategoryDetailsView";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Category details preview",
};

/**
 * FUNCTION: CategoryDetailsPage
 *
 * PURPOSE:
 * Renders the dynamic `/preview/catalogue/categories/[id]` route showing
 * details for one fictional catalogue category.
 *
 * INPUT:
 * - params: `Readonly<{ params: Promise<{ id: string }> }>` — Next.js route
 *   params promise; `id` is the `[id]` segment identifying the category.
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Category details
 *    preview") and provides the dynamic segment through `params`.
 * 2. The function awaits `params` and reads `id`.
 * 3. It returns `AdminAppShell` with `activeItem="Categories"` and breadcrumbs
 *    for Admin Portal, Catalogue, Categories (linked to the listing), and
 *    Category details.
 * 4. A padded `Container` renders `CategoryDetailsView` with that `id`, so the
 *    client view can find the category in preview context and list its
 *    associated fictional products.
 *
 * OUTPUT:
 * The category detail preview screen framed by the shared admin shell.
 *
 * USED IN:
 * Served by `/preview/catalogue/categories/[id]`; linked from rows in the
 * category listing preview.
 *
 * IMPORTANT NOTES:
 * Async Next.js server component. The `[id]` route parameter is forwarded to
 * the view component; no database query or authorization check happens here,
 * and the displayed data is fictional preview state supplied by the root
 * layout's providers.
 */
export default async function CategoryDetailsPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;

  return (
    <AdminAppShell
      activeItem="Categories"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Catalogue" },
        {
          label: "Categories",
          href: "/preview/catalogue/categories",
        },
        { label: "Category details" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <CategoryDetailsView id={id} />
      </Container>
    </AdminAppShell>
  );
}
