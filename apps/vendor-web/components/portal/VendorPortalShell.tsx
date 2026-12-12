"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { VendorPortalHeader } from "./VendorPortalHeader";
import { VendorSidebar } from "./VendorSidebar";
import { SampleDataNotice } from "./SampleDataNotice";
import { VendorStoreProvider } from "@/lib/vendor-store";
import { VendorPortalGuard } from "@/components/auth/VendorPortalGuard";

export function VendorPortalShell({ children }: Readonly<{ children: ReactNode }>) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileOpenerRef = useRef<HTMLElement | null>(null);

  const openMobileSidebar = useCallback(() => {
    mobileOpenerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setMobileOpen(true);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    return () => mobileOpenerRef.current?.focus();
  }, [mobileOpen]);

  return (
    <VendorStoreProvider>
      <div className="min-h-dvh bg-surface-50">
        <a
          href="#portal-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to portal content
        </a>
        <div className="flex min-h-dvh">
          <VendorSidebar
            collapsed={collapsed}
            mobileOpen={mobileOpen}
            onToggleCollapsed={() => setCollapsed((current) => !current)}
            onCloseMobile={closeMobileSidebar}
          />
          <div className="min-w-0 flex-1">
            <VendorPortalHeader mobileOpen={mobileOpen} onOpenSidebar={openMobileSidebar} />
            <main id="portal-main" className="px-5 pb-12 pt-6 sm:px-8">
              <div className="mx-auto w-full max-w-7xl">
                <VendorPortalGuard>
                  <SampleDataNotice />
                  {children}
                </VendorPortalGuard>
              </div>
            </main>
          </div>
        </div>
      </div>
    </VendorStoreProvider>
  );
}

