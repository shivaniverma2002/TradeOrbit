"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/common/BrandMark";
import { portalNavigation } from "@/lib/navigation";

interface VendorSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
}

const portalSections = ["Overview", "Storefront", "Catalogue", "Inventory", "Orders"] as const;

function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/products") {
    const isProductDetail = pathname.startsWith("/products/") && !pathname.startsWith("/products/new") && !pathname.startsWith("/products/import");
    return pathname === href || isProductDetail;
  }

  if (href === "/inventory") {
    return pathname === href || pathname.startsWith("/inventory/variants/");
  }

  if (href === "/orders/list") {
    const isOrderDetailRoute = pathname.startsWith("/orders/") && pathname !== "/orders/exceptions";
    return pathname === href || isOrderDetailRoute;
  }

  return pathname === href;
}

function NavIcon({ href }: Readonly<{ href: string }>) {
  if (href === "/analytics") {
    return (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path d="M5 19V9m7 10V5m7 14v-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (href === "/notifications") {
    return (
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
    );
  }

  if (href.startsWith("/store")) {
    return (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path
          d="M4 9h16l-1.2-4H5.2L4 9Zm1 0v10h14V9M9 19v-6h6v6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (href.startsWith("/products")) {
    return (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path
          d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm-8 4.5 8 4.5 8-4.5M12 12v9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (href.startsWith("/inventory")) {
    return (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path
          d="M4 7h16v13H4V7Zm3 0V4h10v3M8 12h8m-8 4h5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (href.startsWith("/orders")) {
    return (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path
          d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6M9 12h6m-6 4h4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <rect x="4" y="4" width="6" height="6" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="4" width="6" height="6" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="4" y="14" width="6" height="6" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="14" width="6" height="6" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function VendorSidebar({ collapsed, mobileOpen, onToggleCollapsed, onCloseMobile }: VendorSidebarProps) {
  const pathname = usePathname();
  const sidebarRef = useRef<HTMLElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const labelsHiddenWhenCollapsed = collapsed ? "lg:hidden" : "";
  const alignmentWhenCollapsed = collapsed ? "lg:justify-center" : "";

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const syncDesktop = () => setIsDesktop(media.matches);

    syncDesktop();
    media.addEventListener("change", syncDesktop);
    return () => media.removeEventListener("change", syncDesktop);
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    mobileCloseRef.current?.focus();

    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const getFocusable = () => {
      const element = sidebarRef.current;
      if (!element) {
        return [];
      }

      return Array.from(element.querySelectorAll<HTMLElement>(focusableSelector)).filter(
        (candidate) => candidate.getClientRects().length > 0
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseMobile();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusable = getFocusable();
      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = document.activeElement;
      const containsActive = sidebarRef.current?.contains(active) ?? false;

      if (event.shiftKey && (active === first || !containsActive)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !containsActive)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const mobileDrawerHidden = !mobileOpen && !isDesktop;

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close portal navigation"
          onClick={onCloseMobile}
          tabIndex={-1}
          className="fixed inset-0 z-40 bg-ink-950/40 lg:hidden"
        />
      ) : null}

      <aside
        ref={sidebarRef}
        id="vendor-portal-sidebar"
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen ? true : undefined}
        aria-labelledby={mobileOpen ? "vendor-portal-sidebar-title" : undefined}
        aria-label={mobileOpen ? undefined : "Vendor portal navigation"}
        aria-hidden={mobileDrawerHidden ? true : undefined}
        inert={mobileDrawerHidden ? true : undefined}
        className={`fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col border-r border-ink-950/5 bg-white transition-[width,transform] duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "lg:w-20" : "lg:w-72"}`}
      >
        {mobileOpen ? <h2 id="vendor-portal-sidebar-title" className="sr-only">Vendor portal navigation</h2> : null}
        <div className="flex h-20 shrink-0 items-center justify-between gap-2 border-b border-surface-200 px-4">
          <div className={collapsed ? "lg:hidden" : ""}>
            <BrandMark />
          </div>
          <div className={collapsed ? "hidden lg:block" : "hidden"}>
            <BrandMark compact />
          </div>
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="hidden size-10 place-items-center rounded-xl border border-surface-200 text-ink-700 transition hover:border-brand-200 hover:text-brand-700 lg:grid"
          >
            <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
              <path d="M14 7l-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <button
            ref={mobileCloseRef}
            type="button"
            onClick={onCloseMobile}
            aria-label="Close portal navigation"
            className="grid size-10 place-items-center rounded-xl border border-surface-200 text-ink-700 lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav aria-label="Portal sections" className="flex-1 overflow-y-auto px-3 py-6">
          {portalSections.map((section) => (
            <div key={section} className="mb-7 last:mb-0">
              <p className={`px-3 text-xs font-bold uppercase tracking-[0.18em] text-ink-500 ${labelsHiddenWhenCollapsed}`}>
                {section}
              </p>
              <ul className="mt-3 space-y-1">
                {portalNavigation
                  .filter((item) => item.section === section)
                  .map((item) => {
                    const active = isNavItemActive(pathname, item.href);

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onCloseMobile}
                          aria-current={active ? "page" : undefined}
                          title={collapsed ? item.label : undefined}
                          className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition ${alignmentWhenCollapsed} ${
                            active
                              ? "bg-brand-50 text-brand-900"
                              : "text-ink-700 hover:bg-surface-50 hover:text-brand-800"
                          }`}
                        >
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-surface-200 bg-white text-brand-700">
                            <NavIcon href={item.href} />
                          </span>
                          <span className={`min-w-0 ${labelsHiddenWhenCollapsed}`}>
                            <span className="block truncate">{item.label}</span>
                            <span className="mt-1 block text-xs font-normal leading-5 text-ink-500">{item.description}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </nav>

        <div className={`border-t border-surface-200 p-4 ${labelsHiddenWhenCollapsed}`}>
          <div className="rounded-2xl bg-surface-50 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">Preview scope</p>
            <p className="mt-2 text-xs leading-5 text-ink-500">
              Dashboard, analytics, notifications, storefront, catalogue, inventory and orders preview screens are included here.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
