import type { Metadata } from "next";
import { AdminAppShell } from "@/components/admin/AdminAppShell";
import { CategoriesListing } from "@/components/categories/CategoriesListing";
import { Container } from "@/components/common/Container";

export const metadata: Metadata = {
  title: "Categories preview",
};

/**
 * FUNCTION: CategoriesPage
 *
 * PURPOSE:
 * Renders the `/preview/catalogue/categories` listing route for the
 * administrator's fictional catalogue categories.
 *
 * INPUT:
 * None
 *
 * HOW IT WORKS:
 * 1. Next.js applies the exported `metadata` object above ("Categories
 *    preview") before calling this page component.
 * 2. It returns `AdminAppShell` with `activeItem="Categories"` and breadcrumbs
 *    for Admin Portal (linked to the dashboard preview), Catalogue, and
 *    Categories, so the shared topbar, sidebar, breadcrumbs, and responsive
 *    navigation frame the content.
 * 3. A padded `Container` hosts `CategoriesListing`, the client component
 *    that renders the searchable, sortable, paginated table of fictional
 *    category rows.
 *
 * OUTPUT:
 * The categories listing preview wrapped in the shared admin shell.
 *
 * USED IN:
 * Served by `/preview/catalogue/categories`; it is the catalogue entry point
 * for reaching category detail, edit, and add screens.
 *
 * IMPORTANT NOTES:
 * This is a Next.js server component; the shell and listing are client
 * boundaries. All rows come from in-memory preview context, not a backend,
 * and this page performs no real permission check.
 */
export default function CategoriesPage() {
  return (
    <AdminAppShell
      activeItem="Categories"
      breadcrumbs={[
        { label: "Admin Portal", href: "/preview/dashboard" },
        { label: "Catalogue" },
        { label: "Categories" },
      ]}
    >
      <Container className="py-6 sm:py-8">
        <CategoriesListing />
      </Container>
    </AdminAppShell>
  );
}
