export type SiteNavigationItem = {
  label: string;
  href: string;
};

export const siteNavigation: SiteNavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "Categories", href: "/categories/electronics" },
  { label: "Brands", href: "/brands/northstar-audio" },
  { label: "Search", href: "/search" },
  { label: "Deals", href: "/#deals" },
  { label: "Compare", href: "/compare" }
];

export const siteAuthLinks: SiteNavigationItem[] = [
  { label: "Login", href: "/login" },
  { label: "Account", href: "/account" },
  { label: "Create Account", href: "/register" }
];
