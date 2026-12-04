export const vendorApiContracts = {
  applications: "/api/v1/vendor/applications",
  applicationStatus: "/api/v1/vendor/applications/{id}",
  kyc: "/api/v1/vendor/kyc",
  bankReference: "/api/v1/vendor/bank-reference",
  profile: "/api/v1/vendor/me",
  storeProfile: "/api/v1/vendor/me/store-profile",
  dashboard: "/api/v1/vendor/dashboard",
  staff: "/api/v1/vendor/staff",
  performance: "/api/v1/vendor/performance",
  products: "/api/v1/vendor/products",
  productById: "/api/v1/vendor/products/{id}",
  bulkImport: "/api/v1/vendor/products/bulk-import",
  importStatus: "/api/v1/vendor/products/imports/{id}"
} as const;

export const vendorApiContractNotice =
  "Future API contract path only. No endpoint is called or implemented in this frontend preview.";

export type VendorApiContractKey = keyof typeof vendorApiContracts;
