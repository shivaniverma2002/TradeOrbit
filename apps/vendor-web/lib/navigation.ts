export const primaryNavigation = [
  { href: "/#benefits", label: "Benefits" },
  { href: "/#onboarding", label: "How it works" },
  { href: "/#requirements", label: "Requirements" },
  { href: "/#faq", label: "FAQ" }
] as const;

export const portalPreviewLink = { href: "/dashboard", label: "Portal preview" } as const;

export const portalNavigation = [
  {
    href: "/dashboard",
    label: "Dashboard",
    description: "Illustrative workspace overview",
    section: "Overview"
  },
  {
    href: "/analytics",
    label: "Analytics",
    description: "Sample performance preview",
    section: "Overview"
  },
  {
    href: "/notifications",
    label: "Notifications",
    description: "Static notification preview",
    section: "Overview"
  },
  {
    href: "/store",
    label: "Store overview",
    description: "Storefront setup preview",
    section: "Storefront"
  },
  {
    href: "/store/profile",
    label: "Store profile",
    description: "Sample customer-facing details",
    section: "Storefront"
  },
  {
    href: "/store/policies",
    label: "Store policies",
    description: "Placeholder policy language",
    section: "Storefront"
  },
  {
    href: "/store/hours",
    label: "Business hours",
    description: "Sample operating hours",
    section: "Storefront"
  },
  {
    href: "/store/bank-reference",
    label: "Bank reference",
    description: "Masked preview only",
    section: "Storefront"
  },
  {
    href: "/products",
    label: "Products",
    description: "Sample catalogue management",
    section: "Catalogue"
  },
  {
    href: "/products/new",
    label: "Add product",
    description: "Local draft creation",
    section: "Catalogue"
  },
  {
    href: "/products/import",
    label: "Bulk import",
    description: "Static preview and report",
    section: "Catalogue"
  },
  {
    href: "/inventory",
    label: "Inventory overview",
    description: "Sample stock summary",
    section: "Inventory"
  },
  {
    href: "/inventory/stock",
    label: "Stock list",
    description: "Sample variant stock",
    section: "Inventory"
  },
  {
    href: "/inventory/movements",
    label: "Stock movements",
    description: "Sample movement history",
    section: "Inventory"
  },
  {
    href: "/orders",
    label: "Orders",
    description: "Sample order preview",
    section: "Orders"
  },
  {
    href: "/orders/list",
    label: "Order list",
    description: "Search and filter sample orders",
    section: "Orders"
  },
  {
    href: "/orders/exceptions",
    label: "Exceptions",
    description: "Sample exception queue",
    section: "Orders"
  }
] as const;

export const accountLinks = [
  { href: "/login", label: "Sign in" },
  { href: "/register", label: "Become a seller" }
] as const;

export const footerLinks = [
  { href: "/register", label: "Become a seller" },
  portalPreviewLink,
  { href: "/application-status", label: "Application status" },
  { href: "/onboarding/business", label: "Business details" },
  { href: "/onboarding/kyc", label: "Verification" },
  { href: "/forgot-password", label: "Password help" }
] as const;
