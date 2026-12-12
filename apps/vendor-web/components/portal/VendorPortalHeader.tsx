"use client";

import { PortalBreadcrumbs } from "./PortalBreadcrumbs";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { useVendorAuth } from "@/lib/vendor-auth";

export function VendorPortalHeader({
  mobileOpen,
  onOpenSidebar
}: Readonly<{ mobileOpen: boolean; onOpenSidebar: () => void }>) {
  const { profile, logout } = useVendorAuth();
  const label = profile ? `${profile.firstName} ${profile.lastName}`.trim() || profile.email : "Vendor account";
  const initials = (profile?.firstName?.[0] ?? profile?.email?.[0] ?? "V").toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-ink-950/5 bg-surface-50/90 backdrop-blur">
      <div className="flex h-20 items-center gap-4 px-5 sm:px-8">
        <button
          id="vendor-portal-menu-button"
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open portal navigation"
          aria-controls="vendor-portal-sidebar"
          aria-expanded={mobileOpen}
          className="grid size-11 shrink-0 place-items-center rounded-2xl border border-ink-950/10 bg-white text-ink-900 lg:hidden"
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          <PortalBreadcrumbs />
        </div>

        <NotificationBell />

        <div className="hidden shrink-0 items-center gap-3 rounded-2xl border border-ink-950/5 bg-white py-1 pl-1 pr-2 sm:flex">
          <span className="grid size-9 place-items-center rounded-xl bg-brand-100 text-xs font-bold text-brand-900">
            {initials}
          </span>
          <span className="max-w-40 truncate text-xs font-semibold text-ink-900" title={label}>
            {label}
          </span>
          <button type="button" onClick={() => void logout()} className="rounded-xl px-3 py-2 text-xs font-semibold text-ink-600 transition hover:bg-surface-100 hover:text-ink-900">
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
