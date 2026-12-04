// Navigation child item; `href` is present only for navigable preview routes.
export type AdminNavChild = Readonly<{
  label: string;
  href?: string;
}>;

// Navigation group in the approved admin IA; unresolved groups are visible placeholders.
export type AdminNavGroup = Readonly<{
  label: string;
  children?: readonly AdminNavChild[];
  unresolved?: boolean;
}>;

// Static, approved admin navigation structure used by desktop/mobile sidebars.
// This data drives rendering only; it does not grant backend permissions.
export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    label: "Dashboard",
    children: [{ label: "Platform overview", href: "/preview/dashboard" }],
  },
  {
    label: "Admin management",
    children: [
      { label: "Admins / sub-admins" },
      { label: "Roles and permissions" },
      { label: "Security settings" },
    ],
  },
  {
    label: "Vendors",
    children: [
      { label: "Vendor queue", href: "/preview/vendors" },
      { label: "Vendor detail", href: "/preview/vendors/FICT-VEND-001" },
    ],
  },
  {
    label: "Customers",
    children: [
      { label: "Customer queue", href: "/preview/customers" },
      { label: "Customer detail", href: "/preview/customers/FICT-CUS-001" },
    ],
  },
  {
    label: "Catalogue",
    children: [
      {
        label: "Products",
        href: "/preview/catalogue/products",
      },
      {
        label: "Categories",
        href: "/preview/catalogue/categories",
      },
      { label: "Brands" },
    ],
  },
  {
    label: "Orders",
    children: [
      { label: "Orders overview", href: "/preview/orders" },
      { label: "Order detail", href: "/preview/orders/FICT-ORD-001" },
    ],
  },
  {
    label: "Payments and returns",
    children: [
      { label: "Payments" },
      { label: "Refunds" },
      { label: "Returns" },
    ],
  },
  {
    label: "Moderation",
    children: [
      { label: "Product moderation" },
      {
        label: "Review moderation",
        href: "/preview/moderation/reviews",
      },
      { label: "Disputes", href: "/preview/moderation/disputes" },
      {
        label: "Fraud / compliance queue",
        href: "/preview/moderation/fraud",
      },
    ],
  },
  {
    label: "Merchandising",
    children: [
      { label: "Coupons" },
      { label: "Banners" },
      { label: "Campaigns" },
      { label: "Homepage sections" },
      { label: "Content pages" },
      { label: "Notification templates / suppression controls" },
    ],
  },
  {
    label: "Configuration",
    children: [
      { label: "Commissions and fees" },
      { label: "Tax rules" },
      { label: "Shipping rules" },
      { label: "Policies and serviceability" },
      { label: "Feature flags" },
      { label: "System settings" },
    ],
  },
  {
    label: "Reports",
    children: [
      { label: "Sales / GMV / net revenue / AOV / conversion" },
      { label: "Vendor performance" },
      { label: "Product / catalogue quality" },
      { label: "Customers / cohorts" },
      { label: "Fulfilment / cancellation / delivery / returns" },
      { label: "Payments / refunds / reconciliation / tax" },
      { label: "Export centre" },
    ],
  },
  {
    label: "Audit logs",
    children: [
      { label: "Audit search" },
      { label: "Admin actions" },
      { label: "Status / event history" },
    ],
  },
  {
    label: "Conditional planning placeholders",
    unresolved: true,
    children: [
      { label: "Support" },
      { label: "Finance" },
      { label: "Operations" },
    ],
  },
];
