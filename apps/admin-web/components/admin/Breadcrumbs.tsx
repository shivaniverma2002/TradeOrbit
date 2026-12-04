// Breadcrumb item shape used by admin shell pages; href is omitted for current/non-link items.
export type BreadcrumbItem = Readonly<{
  label: string;
  href?: string;
}>;

/**
 * FUNCTION: BreadcrumbList
 *
 * PURPOSE:
 * Renders the ordered breadcrumb trail items, with links for prior levels and
 * current-page text for the final item.
 *
 * INPUT:
 * - items: readonly BreadcrumbItem[] - breadcrumb entries in display order.
 *
 * HOW IT WORKS:
 * 1. Maps breadcrumb items into `<li>` elements inside an ordered list.
 * 2. Inserts a visual `/` separator before items after the first.
 * 3. Renders a link when an item has `href` and is not the final breadcrumb.
 * 4. Renders the final/current item as text with `aria-current="page"`.
 *
 * OUTPUT:
 * Returns an ordered list JSX for breadcrumb navigation.
 *
 * USED IN:
 * Used by `Breadcrumbs` for desktop display and mobile expanded path.
 *
 * IMPORTANT NOTES:
 * - Uses `aria-current="page"` to communicate location to assistive technology.
 */
function BreadcrumbList({
  items,
}: Readonly<{ items: readonly BreadcrumbItem[] }>) {
  // Render each breadcrumb segment, linking prior levels and marking the current page.
  return (
    <ol className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-ink-500 sm:text-[13px]">
      {items.map((item, index) => (
        <li key={item.label} className="flex min-w-0 items-center gap-1.5">
          {index > 0 && (
            <span aria-hidden="true" className="text-steel-300">
              /
            </span>
          )}
          {item.href && index < items.length - 1 ? (
            <a
              href={item.href}
              className="max-w-48 truncate rounded-md px-1 py-0.5 transition hover:text-brand-700"
            >
              {item.label}
            </a>
          ) : (
            <span
              aria-current={index === items.length - 1 ? "page" : undefined}
              className="max-w-64 truncate px-1 py-0.5 font-medium text-ink-700"
            >
              {item.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

/**
 * FUNCTION: Breadcrumbs
 *
 * PURPOSE:
 * Displays the admin page breadcrumb trail, with a compact mobile summary and
 * full path disclosure for smaller screens.
 *
 * INPUT:
 * - items: readonly BreadcrumbItem[] - breadcrumb entries for the current page.
 *
 * HOW IT WORKS:
 * 1. Computes `currentLabel` from the last breadcrumb item, falling back to "Admin Portal".
 * 2. Renders a `<nav aria-label="Breadcrumb">` wrapper.
 * 3. Shows `BreadcrumbList` directly on `sm+` screens.
 * 4. On mobile, shows the current label and a `<details>` disclosure that reveals the full trail.
 *
 * OUTPUT:
 * Returns responsive breadcrumb navigation JSX.
 *
 * USED IN:
 * Used by `AdminAppShell` beneath the topbar.
 *
 * IMPORTANT NOTES:
 * - Mobile disclosure keeps the full path accessible without consuming horizontal space.
 */
export function Breadcrumbs({
  items,
}: Readonly<{ items: readonly BreadcrumbItem[] }>) {
  const currentLabel = items[items.length - 1]?.label ?? "Admin Portal";

  return (
    <nav aria-label="Breadcrumb" className="border-b border-steel-200 bg-white">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="hidden sm:block">
          <BreadcrumbList items={items} />
        </div>
        <div className="sm:hidden">
          <p className="truncate text-[13px] font-semibold text-ink-900">
            {currentLabel}
          </p>
          <details className="group mt-1">
            <summary className="inline-flex cursor-pointer list-none rounded-md text-xs font-medium text-brand-700">
              Show full path
            </summary>
            <div className="mt-2">
              <BreadcrumbList items={items} />
            </div>
          </details>
        </div>
      </div>
    </nav>
  );
}
