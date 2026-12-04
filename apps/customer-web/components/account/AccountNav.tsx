"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const accountLinks = [
  { label: "Overview", href: "/account" },
  { label: "Profile", href: "/account/profile" },
  { label: "Addresses", href: "/account/addresses" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Orders", href: "/account/orders" },
  { label: "Returns", href: "/account/returns" }
];

export default function AccountNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Sample account" className="h-fit rounded-[1.5rem] border border-ink-950/5 bg-white p-3 shadow-sm">
      <p className="px-3 py-2 text-xs font-semibold uppercase tracking-widest text-ink-500">
        Demo account
      </p>
      <ul className="space-y-1">
        {accountLinks.map((link) => {
          const active =
            link.href === "/account"
              ? pathname === link.href
              : pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <li key={link.label}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-brand-100 ${
                  active
                    ? "bg-brand-600 text-white"
                    : "text-ink-700 hover:bg-surface-100 hover:text-brand-700"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
