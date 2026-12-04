import Link from "next/link";
import { ADMIN_NAV_GROUPS } from "./navigation";

/**
 * FUNCTION: AdminSidebar
 *
 * PURPOSE:
 * Renders the admin navigation sidebar with approved IA groups, active-item
 * highlighting, unresolved DEC-011 placeholders, and preview-only scope notes.
 *
 * INPUT:
 * - activeItem?: string - current nav label used to highlight/open the matching group.
 * - labelledBy?: string - optional heading id for drawer/dialog labeling contexts.
 * - onNavigate?: () => void - optional callback invoked when a navigable link is clicked.
 *
 * HOW IT WORKS:
 * 1. Renders a `<nav>` with `aria-label` or `aria-labelledby` depending on drawer context.
 * 2. Maps `ADMIN_NAV_GROUPS` to either unresolved placeholder sections or collapsible `<details>` groups.
 * 3. For unresolved groups, it displays the DEC-011 badge and non-navigable child labels.
 * 4. For resolved groups, it computes whether a child is active, opens the group, and renders links or static labels.
 * 5. Applies active styling and `aria-current="page"` to the matching link, and calls `onNavigate` on link click.
 *
 * OUTPUT:
 * Returns sidebar navigation JSX for desktop aside and mobile drawer content.
 *
 * USED IN:
 * Used by `AdminAppShell` (desktop) and `ResponsiveNav` (mobile drawer).
 *
 * IMPORTANT NOTES:
 * - Uses semantic `<nav>`, `<details>/<summary>`, and `aria-current` for accessible navigation.
 * - Scrollbar is visually hidden via utility classes, but vertical scrolling remains functional.
 * - Labels marked unresolved/preview are informational only; frontend visibility is not backend authorization.
 */
export function AdminSidebar({
  activeItem = "Platform overview",
  labelledBy,
  onNavigate,
}: Readonly<{
  activeItem?: string;
  labelledBy?: string;
  onNavigate?: () => void;
}>) {
  return (
    <nav
      aria-label={labelledBy ? undefined : "Admin navigation"}
      aria-labelledby={labelledBy}
      className="flex h-full min-h-0 flex-col bg-admin-navy text-white"
    >
      <div className="shrink-0 border-b border-white/10 px-4 py-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/50">
          Admin navigation
        </p>
        <p className="mt-1.5 text-xs leading-5 text-steel-300">
          Approved information architecture · preview only
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {ADMIN_NAV_GROUPS.map((group) => {
          /* Render each approved IA group; unresolved groups stay visible but non-navigable. */
          if (group.unresolved) {
            return (
              <section
                key={group.label}
                className="mt-2 rounded-lg border border-white/10 bg-white/5 px-3 py-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[13px] font-medium text-white/75">
                    {group.label}
                  </p>
                  <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-steel-300">
                    Unresolved — DEC-011
                  </span>
                </div>
                <ul className="mt-2 space-y-1">
                  {/* Renders each unresolved DEC-011 child as a non-navigable label. */}
                  {group.children?.map((child) => (
                    <li
                      key={child.label}
                      className="px-2 py-1 text-xs text-steel-300"
                    >
                      {child.label}
                    </li>
                  ))}
                </ul>
              </section>
            );
          }

          // Open the group when any child matches the current active navigation label.
          const containsActiveItem =
            group.children?.some((child) => child.label === activeItem) ??
            false;

          return (
            <details
              key={group.label}
              open={containsActiveItem}
              className="group mb-1.5 rounded-lg"
            >
              <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] font-medium text-white/75 transition hover:bg-white/5 hover:text-white">
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-brand-400"
                />
                <span className="min-w-0 truncate">{group.label}</span>
                <svg
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  className="ml-auto size-3.5 shrink-0 text-white/50 transition-transform duration-200 group-open:rotate-180"
                >
                  <path
                    d="m4 6 4 4 4-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </summary>
              <ul className="mb-2 ml-3 space-y-1 border-l border-white/10 pl-2">
                {/* Renders each resolved child as a navigable link or static IA label. */}
                {group.children?.map((child) =>
                  child.href ? (
                    <li key={child.label}>
                      <Link
                        href={child.href}
                        aria-current={
                          child.label === activeItem ? "page" : undefined
                        }
                        onClick={onNavigate}
                        className={`block rounded-r-md border-l-2 py-2 pl-2.5 pr-2 text-[13px] leading-5 transition ${
                          child.label === activeItem
                            ? "border-brand-400 bg-white/10 font-semibold text-white"
                            : "border-transparent text-steel-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {child.label}
                      </Link>
                    </li>
                  ) : (
                    <li
                      key={child.label}
                      className="border-l-2 border-transparent py-2 pl-2.5 pr-2 text-[13px] leading-5 text-steel-300"
                    >
                      {child.label}
                    </li>
                  ),
                )}
              </ul>
            </details>
          );
        })}
      </div>

      <div className="shrink-0 border-t border-white/10 px-4 py-3 text-[11px] leading-4 text-steel-300">
        Dashboard, Vendors, Customers, Products, Categories, Orders, Disputes,
        Review moderation and Fraud / compliance queue are navigable preview
        specimens. Other items show approved IA labels only.
      </div>
    </nav>
  );
}
