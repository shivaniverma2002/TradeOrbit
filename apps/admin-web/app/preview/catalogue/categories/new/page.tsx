import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { CategoryAddView } from "@/components/categories/CategoryAddView";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Add category preview",
};

/**
 * FUNCTION: AddCategoryPage
 *
 * PURPOSE:
 * Renders the `/preview/catalogue/categories/new` route for creating a new
 * fictional catalogue category.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Add category
 *    preview") before rendering this page.
 * 2. It returns `AdminAppShell` with `activeItem="Categories"` and breadcrumbs
 *    for Admin Portal, Catalogue, Categories (linked to the listing), and
 *    Add category, giving the page the shared navigation shell.
 * 3. A padded `Container` hosts `CategoryAddView`, whose client-side form
 *    validates input and adds the entry to in-memory preview state.
 *
 * OUTPUT:
 * The add-category preview form inside the shared admin application shell.
 *
 * USED IN:
 * Served by `/preview/catalogue/categories/new`; reached from the "new
 * category" action on the category listing preview.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; `AdminAppShell` and `CategoryAddView`
 * are client boundaries. Submission changes only fictional preview state: no
 * API request, database write, or backend authorization is performed.
 */
export default function AddCategoryPage() {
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
        { label: "Add category" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <CategoryAddView />
      </Container>
    </AdminAppShell>
  );
}
