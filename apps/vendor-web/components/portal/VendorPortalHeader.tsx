"use client";

import Link from "next/link";
import { PortalBreadcrumbs } from "./PortalBreadcrumbs";
import { useVendorStore } from "@/lib/vendor-store";

export function VendorPortalHeader({
  mobileOpen,
  onOpenSidebar
}: Readonly<{ mobileOpen: boolean; onOpenSidebar: () => void }>) {
  const { snapshot, unreadCount } = useVendorStore();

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

        <span className="hidden rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800 sm:inline-flex">
          Portal preview
        </span>

        <Link
          href="/notifications"
          aria-label={`Notifications preview, ${unreadCount} unread sample items`}
          className="relative grid size-11 shrink-0 place-items-center rounded-2xl border border-ink-950/10 bg-white text-ink-700 transition hover:border-brand-200 hover:text-brand-700"
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path
              d="M6 9a6 6 0 0 1 12 0c0 5 2 5 2 6H4c0-1 2-1 2-6Zm4 9a2 2 0 0 0 4 0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {unreadCount > 0 ? (
            <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-brand-700 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          ) : null}
        </Link>

        <div className="hidden shrink-0 items-center gap-3 rounded-2xl border border-ink-950/5 bg-white py-1 pl-1 pr-4 sm:flex">
          <span className="grid size-9 place-items-center rounded-xl bg-brand-100 text-xs font-bold text-brand-900">
            SH
          </span>
          <span className="max-w-40 truncate text-xs font-semibold text-ink-900" title={`${snapshot.workspaceName} sample workspace`}>
            {snapshot.workspaceName}
          </span>
        </div>
      </div>
    </header>
  );
}
