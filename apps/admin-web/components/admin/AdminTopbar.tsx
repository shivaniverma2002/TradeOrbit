import type { RefObject } from "react";
import { BrandMark } from "@/components/common/BrandMark";
import { CloseIcon, HelpIcon, MenuIcon, SearchIcon, UserIcon } from "./icons";

// Shared style for preview-only topbar controls that have no live backend action.
const unavailableControl =
  "inline-flex h-9 items-center gap-2 rounded-lg border border-steel-200 bg-white px-3 text-xs font-medium text-ink-500 transition hover:border-steel-300 hover:text-ink-700";

/**
 * FUNCTION: AdminTopbar
 *
 * PURPOSE:
 * Renders the admin shell header with mobile menu trigger, brand, preview badge,
 * and non-functional placeholder controls for search/help/user.
 *
 * INPUT:
 * - isNavOpen: boolean - whether the mobile nav drawer is currently open.
 * - menuButtonRef: RefObject<HTMLButtonElement | null> - ref used for focus restoration.
 * - onOpenNav: () => void - handler that opens the mobile navigation drawer.
 *
 * HOW IT WORKS:
 * 1. Renders a sticky header containing the mobile menu button on small screens.
 * 2. Wires the menu button accessibility attributes (`aria-expanded`, `aria-controls`, label) and click handler.
 * 3. Displays brand mark, portal label, and a Preview badge.
 * 4. Renders search/help/user buttons marked `aria-disabled` because no preview backend action exists.
 *
 * OUTPUT:
 * Returns the top navigation bar JSX for the admin shell.
 *
 * USED IN:
 * Used by `AdminAppShell` at the top of every admin preview page.
 *
 * IMPORTANT NOTES:
 * - `menuButtonRef` supports keyboard focus restoration managed by `AdminAppShell`.
 * - Disabled/placeholder controls are UI-only; they do not represent real auth or search security.
 */
export function AdminTopbar({
  isNavOpen,
  menuButtonRef,
  onOpenNav,
}: Readonly<{
  isNavOpen: boolean;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  onOpenNav: () => void;
}>) {
  return (
    <header className="shrink-0 border-b border-steel-200 bg-white">
      <div className="flex h-16 w-full items-center gap-4 px-4 sm:px-6 lg:px-8">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onOpenNav}
          aria-label="Open Admin navigation"
          aria-expanded={isNavOpen}
          aria-controls="admin-nav-drawer"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-steel-200 bg-white text-ink-700 transition hover:border-steel-300 lg:hidden"
        >
          <MenuIcon />
        </button>

        <div className="flex min-w-0 items-center gap-3">
          <BrandMark
            compact
            href="/preview/dashboard"
            ariaLabel="TradeOrbit Admin dashboard preview"
          />
          <span className="hidden truncate text-sm font-semibold text-ink-900 sm:inline">
            Admin Portal
          </span>
          <span className="shrink-0 rounded-md border border-steel-200 bg-steel-50 px-2 py-1 text-[11px] font-medium text-ink-500">
            Preview
          </span>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-disabled="true"
            aria-label="Global search unavailable in preview"
            className={`${unavailableControl} hidden md:inline-flex`}
          >
            <SearchIcon />
            <span className="hidden xl:inline">Search</span>
          </button>
          <button
            type="button"
            aria-disabled="true"
            aria-label="Help unavailable in preview"
            className={`${unavailableControl} hidden sm:inline-flex`}
          >
            <HelpIcon />
            <span className="hidden xl:inline">Help</span>
          </button>
          <button
            type="button"
            aria-disabled="true"
            aria-label="User placeholder — no account state in preview"
            className={unavailableControl}
          >
            <UserIcon />
            <span className="hidden xl:inline">User placeholder</span>
          </button>
        </div>
      </div>
    </header>
  );
}
