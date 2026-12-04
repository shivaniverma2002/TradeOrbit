import type { ReactNode } from "react";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import type { SiteNavigationItem } from "@/lib/site-navigation";

export type CustomerShellProps = {
  children: ReactNode;
  headerItems?: SiteNavigationItem[];
  searchDisabled?: boolean;
};

export default function CustomerShell({
  children,
  headerItems,
  searchDisabled = false
}: CustomerShellProps) {
  return (
    <div className="min-h-dvh bg-surface-50">
      <SiteHeader items={headerItems} searchDisabled={searchDisabled} />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
