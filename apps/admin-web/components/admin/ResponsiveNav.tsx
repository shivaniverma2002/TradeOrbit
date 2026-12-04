"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { CloseIcon } from "./icons";

/**
 * FUNCTION: getFocusableElements
 *
 * PURPOSE:
 * Finds keyboard-focusable elements inside a container for drawer focus-trap behavior.
 *
 * INPUT:
 * - container: HTMLElement - DOM element whose descendants should be scanned.
 *
 * HOW IT WORKS:
 * 1. Queries common focusable selectors (links, enabled buttons, summary, tabbable elements).
 * 2. Converts the NodeList to an array.
 * 3. Filters out elements not currently rendered/visible (`getClientRects().length === 0`).
 *
 * OUTPUT:
 * Returns an array of focusable HTMLElements in DOM order.
 *
 * USED IN:
 * Used by `ResponsiveNav` keyboard handling to implement Tab/Shift+Tab focus trapping.
 *
 * IMPORTANT NOTES:
 * - Visibility filtering avoids trapping focus on hidden nodes.
 */
function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
    ),
    // Keep only elements that are actually rendered, so focus trap skips hidden nodes.
  ).filter((element) => element.getClientRects().length > 0);
}

/**
 * FUNCTION: ResponsiveNav
 *
 * PURPOSE:
 * Renders the mobile admin navigation drawer overlay, including focus management,
 * Escape handling, and keyboard focus trapping.
 *
 * INPUT:
 * - open: boolean - whether the drawer is visible.
 * - onClose: () => void - callback to close the drawer.
 * - activeItem?: string - active navigation label passed through to `AdminSidebar`.
 *
 * HOW IT WORKS:
 * 1. Creates refs for the drawer heading and drawer container.
 * 2. Uses `useEffect` when `open` becomes true to focus the heading and register a keydown listener.
 * 3. Handles Escape by preventing default and calling `onClose`.
 * 4. Handles Tab/Shift+Tab by cycling focus within focusable elements inside the drawer.
 * 5. Removes the keydown listener in the effect cleanup when closing/unmounting dependencies change.
 * 6. Returns `null` when closed; when open, renders overlay, dialog drawer, close button, and `AdminSidebar`.
 *
 * OUTPUT:
 * Returns mobile drawer JSX when open, otherwise `null`.
 *
 * USED IN:
 * Used by `AdminAppShell` for responsive navigation on small screens.
 *
 * IMPORTANT NOTES:
 * - Client component with `useEffect` for DOM focus and keyboard event side effects.
 * - Uses dialog semantics (`role="dialog"`, `aria-modal`, `aria-labelledby`) for accessibility.
 * - Focus trap and Escape handling improve keyboard UX; they are not security controls.
 */
export function ResponsiveNav({
  open,
  onClose,
  activeItem = "Platform overview",
}: Readonly<{
  open: boolean;
  onClose: () => void;
  activeItem?: string;
}>) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  /**
   * FUNCTION: useEffect[open-focus-trap]
   *
   * PURPOSE:
   * Manages mobile drawer accessibility side effects while the drawer is open.
   *
   * INPUT:
   * - open: boolean - effect dependency indicating drawer visibility.
   * - onClose: () => void - effect dependency used by Escape handling.
   *
   * HOW IT WORKS:
   * 1. Exits early when the drawer is closed.
   * 2. Focuses the drawer heading so keyboard/screen-reader users land inside the dialog.
   * 3. Registers a document `keydown` listener for Escape close and Tab focus trapping.
   * 4. Returns a cleanup function that removes the keydown listener.
   *
   * OUTPUT:
   * Returns no value; performs focus and event-listener side effects.
   *
   * USED IN:
   * Runs inside `ResponsiveNav` whenever drawer open state or close handler changes.
   *
   * IMPORTANT NOTES:
   * - Effect cleanup prevents leaked listeners across re-renders/unmounts.
   */
  useEffect(() => {
    if (!open) {
      return;
    }

    headingRef.current?.focus();

    /**
     * FUNCTION: handleKeyDown
     *
     * PURPOSE:
     * Handles keyboard interactions for the open mobile drawer.
     *
     * INPUT:
     * - event: globalThis.KeyboardEvent - keyboard event from the document listener.
     *
     * HOW IT WORKS:
     * 1. Closes the drawer on Escape and prevents default browser behavior.
     * 2. Ignores non-Tab keys or missing drawer refs.
     * 3. Computes visible focusable elements in the drawer.
     * 4. Wraps focus from last->first on Tab and first->last on Shift+Tab.
     * 5. If focus escaped the drawer, moves focus back to the first focusable element.
     *
     * OUTPUT:
     * Returns void; may prevent default and move focus/close drawer.
     *
     * USED IN:
     * Registered by the `ResponsiveNav` open-drawer effect.
     *
     * IMPORTANT NOTES:
     * - Implements focus trap behavior for accessibility, not authorization.
     */
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) {
        return;
      }

      const focusable = getFocusableElements(drawerRef.current);
      if (focusable.length === 0) {
        return;
      }

      const first = focusable.at(0);
      const last = focusable.at(-1);
      if (!first || !last) {
        return;
      }
      const activeElement = document.activeElement;

      if (!drawerRef.current.contains(activeElement)) {
        event.preventDefault();
        first.focus();
        return;
      }

      if (event.shiftKey && activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    // Cleanup removes the document listener when drawer closes or effect re-runs.
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-ink-950/55"
      />
      <div
        ref={drawerRef}
        id="admin-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-nav-drawer-heading"
        className="absolute inset-y-0 left-0 flex w-[min(280px,88vw)] max-w-[88vw] flex-col bg-admin-navy text-white shadow-panel"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
          <h2
            ref={headingRef}
            id="admin-nav-drawer-heading"
            tabIndex={-1}
            className="text-sm font-semibold"
          >
            Navigation
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Admin navigation"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="min-h-0 flex-1">
          <AdminSidebar
            activeItem={activeItem}
            labelledBy="admin-nav-drawer-heading"
            onNavigate={onClose}
          />
        </div>
      </div>
    </div>
  );
}
