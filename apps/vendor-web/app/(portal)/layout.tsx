import type { Metadata } from "next";
import type { ReactNode } from "react";
import { VendorPortalShell } from "@/components/portal/VendorPortalShell";

export const metadata: Metadata = {
  title: {
    default: "Vendor Workspace Preview",
    template: "%s | Vendor Workspace Preview"
  },
  description: "Sample-only vendor portal interface preview."
};

export default function VendorPortalLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <VendorPortalShell>{children}</VendorPortalShell>;
}
