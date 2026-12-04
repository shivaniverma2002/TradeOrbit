export type TrendDirection = "up" | "down" | "flat";

export type StatusTone = "brand" | "amber" | "rose" | "emerald" | "slate";

export type ApplicationStatusKey =
  | "PENDING"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED"
  | "REACTIVATED"
  | "TERMINATED";

export interface ApplicationStatusPreview {
  key: ApplicationStatusKey;
  label: string;
  title: string;
  summary: string;
  reasonLabel: string;
  reason: string;
  points: string[];
  notice: string;
}

export type AttentionLevel = "info" | "warning" | "success";

export type NotificationCategory = "Orders" | "Catalogue" | "Finance" | "Compliance";

export type ProductStatus =
  | "Draft"
  | "Submitted"
  | "Under review"
  | "Approved"
  | "Rejected"
  | "Published"
  | "Inactive"
  | "Out of stock";

export interface StoreProfile {
  displayName: string;
  slug: string;
  description: string;
  supportEmail: string;
  supportPhone: string;
  logoLabel: string;
  bannerLabel: string;
}

export interface StorePolicy {
  id: string;
  title: string;
  summary: string;
  versionLabel: string;
  updatedLabel: string;
  body: string;
}

export interface BusinessHour {
  id: string;
  day: string;
  closed: boolean;
  opens: string;
  closes: string;
  timezoneLabel: string;
}

export interface BankReferencePreview {
  maskedLabel: string;
  providerTokenLabel: string;
  verificationLabel: string;
  updatedLabel: string;
  acknowledged: boolean;
}

export interface PortalProductVariant {
  id: string;
  label: string;
  sku: string;
  priceLabel: string;
  stockLabel: string;
}

export interface PortalProduct {
  id: string;
  title: string;
  sku: string;
  category: string;
  status: ProductStatus;
  statusTone: StatusTone;
  priceLabel: string;
  stockLabel: string;
  variantCount: number;
  mediaCount: number;
  updatedAtLabel: string;
  description: string;
  variants: PortalProductVariant[];
  mediaLabels: string[];
  specificationsLabel: string;
  barcodeLabel: string;
  attributesLabel: string;
  dimensionsLabel: string;
  weightLabel: string;
  videoLabel: string;
  documentLabel: string;
  shippingLabel: string;
}

export interface ImportIssue {
  id: string;
  row: number;
  sku: string;
  issueType: string;
  message: string;
  suggestedAction: string;
}

export interface ImportReport {
  id: string;
  fileName: string;
  statusLabel: string;
  totalRows: number;
  validRows: number;
  rejectedRows: number;
  warningRows: number;
  issues: ImportIssue[];
}

export interface PortalMetric {
  id: string;
  label: string;
  value: string;
  caption: string;
  trend: TrendDirection;
  trendLabel: string;
}

export interface PortalOrder {
  id: string;
  customer: string;
  itemCount: number;
  total: string;
  status: string;
  statusTone: StatusTone;
  placedAt: string;
}

export interface PortalAttentionItem {
  id: string;
  title: string;
  detail: string;
  level: AttentionLevel;
}

export interface PortalAnalyticsPoint {
  id: string;
  label: string;
  value: number;
  formattedValue: string;
}

export interface PortalChannelRow {
  id: string;
  channel: string;
  share: string;
  orders: string;
  trend: TrendDirection;
  trendLabel: string;
}

export interface PortalNotification {
  id: string;
  title: string;
  body: string;
  category: NotificationCategory;
  time: string;
  read: boolean;
}

export interface VendorSnapshot {
  workspaceName: string;
  updatedAt: string;
  metrics: PortalMetric[];
  analyticsMetrics: PortalMetric[];
  orders: PortalOrder[];
  attention: PortalAttentionItem[];
  analytics: PortalAnalyticsPoint[];
  channels: PortalChannelRow[];
  notifications: PortalNotification[];
  storeProfile: StoreProfile;
  storePolicies: StorePolicy[];
  businessHours: BusinessHour[];
  bankReferencePreview: BankReferencePreview;
  products: PortalProduct[];
  importReports: ImportReport[];
}
