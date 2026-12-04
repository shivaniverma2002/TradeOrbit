import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { CategoryEditView } from "@/components/categories/CategoryEditView";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Edit category preview",
};

/**
 * FUNCTION: EditCategoryPage
 *
 * PURPOSE:
 * Renders the dynamic `/preview/catalogue/categories/[id]/edit` route for
 * editing a fictional catalogue category.
 *
 * INPUT:
 * - params: `Readonly<{ params: Promise<{ id: string }> }>` — Next.js route
 *   params promise; `id` is the `[id]` segment identifying the category.
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Edit category
 *    preview") and supplies the dynamic route segment through `params`.
 * 2. The function awaits `params` and extracts `id` (the async params
 *    convention used by this app).
 * 3. It returns `AdminAppShell` with `activeItem="Categories"` and breadcrumbs
 *    for Admin Portal, Catalogue, Categories (linked back to the listing),
 *    and Edit category, so the shared topbar, sidebar, breadcrumbs, and
 *    responsive navigation wrap the content.
 * 4. A padded `Container` hosts `CategoryEditView` with the extracted `id`,
 *    letting the client view load the category from preview context and show
 *    its edit form.
 *
 * OUTPUT:
 * The category edit preview screen inside the shared admin application shell.
 *
 * USED IN:
 * Served by `/preview/catalogue/categories/[id]/edit`; reached from category
 * detail/listing actions in the fictional catalogue preview.
 *
 * IMPORTANT NOTES:
 * This is an async Next.js server component; `AdminAppShell` and the edit view
 * are client boundaries. The route parameter is passed through to the view,
 * but all records are in-memory fictional preview data, not backend records,
 * and this page performs no real authorization or persistence.
 */
export default async function EditCategoryPage({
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
        { label: "Edit category" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <CategoryEditView id={id} />
      </Container>
    </AdminAppShell>
  );
}
