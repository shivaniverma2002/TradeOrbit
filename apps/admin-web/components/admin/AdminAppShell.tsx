"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { AdminTopbar } from "./AdminTopbar";
import { Breadcrumbs, type BreadcrumbItem } from "./Breadcrumbs";
import { ResponsiveNav } from "./ResponsiveNav";

/**
 * FUNCTION: AdminAppShell
 *
 * PURPOSE:
 * Renders the shared admin preview shell: skip link, top bar, desktop sidebar,
 * breadcrumb trail, main content region, and responsive mobile drawer.
 *
 * INPUT:
 * - breadcrumbs: readonly BreadcrumbItem[] - breadcrumb trail rendered above page content.
 * - children: ReactNode - page-specific content rendered in the main region.
 * - mainClassName?: string - optional extra classes for the main content element.
 * - activeItem?: string - navigation label used to mark the current sidebar item.
 *
 * HOW IT WORKS:
 * 1. Initializes `isNavOpen` with `useState(false)` so the mobile drawer starts closed.
 * 2. Creates `menuButtonRef` with `useRef` to keep a handle to the topbar menu button.
 * 3. Defines `closeNav` with `useCallback` to close the drawer and restore focus to the menu button.
 * 4. Renders a skip link that targets `#admin-main` for keyboard accessibility.
 * 5. Renders `AdminTopbar`, a sticky desktop `AdminSidebar`, the main content with breadcrumbs/children, and `ResponsiveNav`.
 *
 * OUTPUT:
 * Returns the full admin shell JSX layout for preview pages.
 *
 * USED IN:
 * Used by admin preview pages that need the shared navigation chrome and content frame.
 *
 * IMPORTANT NOTES:
 * - This is a client component because it manages interactive drawer state.
 * - `useState` controls drawer visibility; changing it re-renders shell children that depend on nav state.
 * - Focus restoration after close is an accessibility aid, not a backend/security boundary.
 */
export function AdminAppShell({
  breadcrumbs,
  children,
  mainClassName = "",
  activeItem = "Platform overview",
}: Readonly<{
  breadcrumbs: readonly BreadcrumbItem[];
  children: ReactNode;
  mainClassName?: string;
  activeItem?: string;
}>) {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  /**
   * FUNCTION: closeNav
   *
   * PURPOSE:
   * Closes the mobile navigation drawer and returns keyboard focus to the menu trigger.
   *
   * INPUT:
   * None.
   *
   * HOW IT WORKS:
   * 1. Sets `isNavOpen` to false via `useState` setter, which hides the responsive drawer.
   * 2. Schedules a `requestAnimationFrame` callback so focus moves after React updates the DOM.
   * 3. The animation-frame callback focuses `menuButtonRef.current` when the button is present.
   *
   * OUTPUT:
   * Returns void; it updates client UI state and focus.
   *
   * USED IN:
   * Passed to `ResponsiveNav` and used after drawer close/navigation interactions.
   *
   * IMPORTANT NOTES:
   * - `useCallback` keeps a stable function identity; the empty dependency array is safe because it only uses stable refs/setter.
   * - Focus management supports keyboard and screen-reader users.
   */
  const closeNav = useCallback(() => {
    setIsNavOpen(false);
    // Restore focus to the menu button after the drawer unmounts/updates.
    window.requestAnimationFrame(() => menuButtonRef.current?.focus());
  }, []);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-steel-50 text-ink-950">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-700 focus:shadow-panel"
      >
        Skip to main content
      </a>

      <AdminTopbar
        isNavOpen={isNavOpen}
        menuButtonRef={menuButtonRef}
        // Opens the mobile navigation drawer when the topbar menu button is clicked.
        onOpenNav={() => setIsNavOpen(true)}
      />

      <div className="flex w-full min-h-0 min-w-0 flex-1">
        <aside className="sticky top-0 hidden h-full w-[260px] min-w-[260px] max-w-[260px] shrink-0 border-r border-white/10 bg-admin-navy lg:block">
          <AdminSidebar activeItem={activeItem} />
        </aside>

        <main
          id="admin-main"
          tabIndex={-1}
          className={`w-full min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto bg-steel-50 ${mainClassName}`}
        >
          <Breadcrumbs items={breadcrumbs} />
          {children}
        </main>
      </div>

      <ResponsiveNav
        open={isNavOpen}
        onClose={closeNav}
        activeItem={activeItem}
      />
    </div>
  );
}
