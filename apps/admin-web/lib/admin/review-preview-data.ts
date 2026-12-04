/**
 * Fictional review fixtures for the Admin moderation preview. `Review` is a
 * readonly record with identifiers for the related product, vendor, and
 * customer profile plus a title and body; no rating, moderation status, or
 * report detail is included. `INITIAL_REVIEWS` and the `REVIEW_PREVIEW_VALUES`
 * placeholders are consumed by `ReviewsPage`. These are static sample records,
 * not backend data, and no moderation rule is applied.
 */

export type Review = Readonly<{
  id: string;
  productId: string;
  vendorId: string;
  customerProfileId: string;
  title: string;
  body: string;
}>;

export const INITIAL_REVIEWS: readonly Review[] = [
  {
    id: "FICT-REV-001",
    productId: "FICT-PROD-001",
    vendorId: "FICT-VEND-001",
    customerProfileId: "FICT-CUSPROF-001",
    title: "Fictional review title A",
    body: "Fictional body text A. This specimen does not represent a real customer review.",
  },
  {
    id: "FICT-REV-002",
    productId: "FICT-PROD-002",
    vendorId: "FICT-VEND-002",
    customerProfileId: "FICT-CUSPROF-002",
    title: "Fictional review title B",
    body: "Fictional body text B. No reviewer identity or personal information is shown.",
  },
  {
    id: "FICT-REV-003",
    productId: "FICT-PROD-003",
    vendorId: "FICT-VEND-003",
    customerProfileId: "FICT-CUSPROF-003",
    title: "Fictional review title C",
    body: "Fictional body text C. This preview does not apply a rating or moderation rule.",
  },
  {
    id: "FICT-REV-004",
    productId: "FICT-PROD-004",
    vendorId: "FICT-VEND-004",
    customerProfileId: "FICT-CUSPROF-004",
    title: "Fictional review title D",
    body: "Fictional body text D. No real product, vendor or customer record is represented.",
  },
  {
    id: "FICT-REV-005",
    productId: "FICT-PROD-005",
    vendorId: "FICT-VEND-005",
    customerProfileId: "FICT-CUSPROF-005",
    title: "Fictional review title E",
    body: "Fictional body text E. This row contains only documented review field types.",
  },
  {
    id: "FICT-REV-006",
    productId: "FICT-PROD-006",
    vendorId: "FICT-VEND-006",
    customerProfileId: "FICT-CUSPROF-006",
    title: "Fictional review title F",
    body: "Fictional body text F. No report, flag or moderation outcome is represented.",
  },
];

export const REVIEW_PREVIEW_VALUES = {
  rating: "TBD — rating scale unresolved",
  moderationStatus: "TBD — status values unresolved",
  moderationReason: "TBD — reason values unresolved",
  reportIndicator: "TBD — reporting details unresolved",
} as const;
