import type { ReactNode } from "react";
import type { CatalogAvailabilityTone } from "@/lib/catalog/types";

export type StatusBadgeProps = {
  tone: CatalogAvailabilityTone;
  children: ReactNode;
};

function toneClass(tone: CatalogAvailabilityTone): string {
  if (tone === "available") {
    return "bg-brand-50 text-brand-700";
  }
  if (tone === "limited") {
    return "bg-surface-100 text-ink-700";
  }
  return "bg-ink-950 text-white";
}

export default function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex min-h-8 items-center rounded-full px-3 py-1 text-xs font-semibold ${toneClass(tone)}`}
    >
      {children}
    </span>
  );
}
