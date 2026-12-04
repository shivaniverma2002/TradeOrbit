"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { portalPreviewLink, primaryNavigation } from "@/lib/navigation";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    navRef.current?.querySelector<HTMLElement>("a[href]")?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const nav = navRef.current;
      if (!nav) {
        return;
      }

      const focusable = Array.from(nav.querySelectorAll<HTMLElement>("a[href]")).filter(
        (candidate) => candidate.getClientRects().length > 0
      );
      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = document.activeElement;
      const containsActive = nav.contains(active);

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
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls="vendor-mobile-navigation"
        aria-label={open ? "Close seller menu" : "Open seller menu"}
        className="inline-flex h-11 items-center gap-2 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm font-semibold text-ink-900 transition hover:border-brand-300"
      >
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        Menu
      </button>
      <nav
        ref={navRef}
        id="vendor-mobile-navigation"
        aria-label="Seller menu"
        aria-hidden={open ? undefined : true}
        hidden={!open}
        inert={!open}
        className="absolute inset-x-5 top-full z-20 mt-3 rounded-3xl border border-ink-950/10 bg-white p-4 shadow-panel"
      >
        <ul className="space-y-1">
          {primaryNavigation.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-medium text-ink-700 transition hover:bg-brand-50 hover:text-brand-800"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-3 grid gap-2 border-t border-surface-200 pt-3">
          <Link
            href={portalPreviewLink.href}
            onClick={() => setOpen(false)}
            className="rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-center text-sm font-semibold text-brand-800"
          >
            {portalPreviewLink.label}
          </Link>
          <Link href="/login" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2 text-sm font-semibold text-ink-900">
            Sign in
          </Link>
          <Link
            href="/register"
            onClick={() => setOpen(false)}
            className="rounded-xl bg-brand-700 px-3 py-2 text-center text-sm font-semibold text-white"
          >
            Become a seller
          </Link>
        </div>
      </nav>
    </div>
  );
}
