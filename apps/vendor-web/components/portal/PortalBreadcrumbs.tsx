"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sampleInventorySnapshot } from "@/lib/inventory-sample-data";
import { portalNavigation } from "@/lib/navigation";
import { sampleOrdersSnapshot } from "@/lib/orders-sample-data";
import { findSampleOrder } from "@/lib/orders-preview";
import { sampleVendorSnapshot } from "@/lib/vendor-sample-data";

const segmentLabels: Record<string, string> = {
  store: "Storefront",
  profile: "Profile",
  policies: "Policies",
  hours: "Hours",
  "bank-reference": "Bank reference",
  products: "Products",
  new: "Add product",
  import: "Bulk import",
  inventory: "Inventory",
  stock: "Stock list",
  movements: "Stock movements",
  variants: "Variant stock",
  orders: "Orders",
  list: "Order list",
  exceptions: "Exceptions"
};

function humanizeSegment(segment: string): string {
  return segment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function resolveLabel(segment: string, index: number, segments: string[], href: string): string {
  const navigationItem = portalNavigation.find((entry) => entry.href === href);
  if (navigationItem) {
    return navigationItem.label;
  }

  if (segments[0] === "products" && index === 1) {
    const product = sampleVendorSnapshot.products.find((item) => item.id === segment);
    return product?.title ?? "Unknown sample product";
  }

  if (segments[0] === "inventory" && segments[1] === "variants" && index === 2) {
    const item = sampleInventorySnapshot.items.find((candidate) => candidate.variantId === segment);
    return item ? `${item.variantLabel} sample stock` : "Unknown sample variant";
  }

  if (
    segments[0] === "orders" &&
    segments.length === 2 &&
    index === 1 &&
    segment !== "list" &&
    segment !== "exceptions"
  ) {
    const order = findSampleOrder(sampleOrdersSnapshot, segment);
    return order?.orderNumber ?? "Unknown sample order";
  }

  if (segmentLabels[segment]) {
    return segmentLabels[segment];
  }

  return index === segments.length - 1 ? "Unknown preview page" : humanizeSegment(segment);
}

export function PortalBreadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const crumbs = segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}`;
    const targetHref =
      segments[0] === "inventory" && segments[1] === "variants" && index === 1 ? "/inventory/stock" : href;

    return {
      href: targetHref,
      label: resolveLabel(segment, index, segments, href),
      current: index === segments.length - 1
    };
  });

  const isOrderDetail =
    segments[0] === "orders" &&
    segments.length === 2 &&
    segments[1] !== "list" &&
    segments[1] !== "exceptions";

  if (isOrderDetail) {
    crumbs.splice(1, 0, { href: "/orders/list", label: "Order list", current: false });
  }

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        <li className="shrink-0">
          <Link href="/" className="font-medium text-ink-500 transition hover:text-brand-700">
            Seller home
          </Link>
        </li>
        {crumbs.map((crumb) => (
          <li key={crumb.href} className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="text-ink-500">
              /
            </span>
            {crumb.current ? (
              <span className="truncate font-semibold text-ink-900" aria-current="page">
                {crumb.label}
              </span>
            ) : (
              <Link href={crumb.href} className="truncate font-medium text-ink-500 transition hover:text-brand-700">
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
