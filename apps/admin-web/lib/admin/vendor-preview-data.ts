/**
 * Fictional vendor fixtures and display helpers for the Admin preview.
 * `VendorIndicator` is a two-value union used for recorded/not-recorded flags,
 * while `Vendor` and its nested readonly records hold preview identifiers, a
 * display timestamp plus sort key, unresolved status placeholders, a store
 * profile, and status events. `INITIAL_VENDORS` and the helpers feed vendor
 * lists and detail views; no document types, status values, or transition rules
 * are supplied, and none of this is backend data.
 */

export type VendorIndicator = "Recorded" | "Not recorded";

export type VendorStatusEvent = Readonly<{
  id: string;
  occurredAtLabel: string;
  actorReference: string;
  fromStatusValue: "TBD — DEC-021";
  toStatusValue: "TBD — DEC-021";
  reasonValue: "Withheld — transition rules pending DEC-021";
}>;

export type VendorStoreProfile = Readonly<{
  slug: string;
  displayName: string;
  description: string;
  publicContactLabel: string;
  policiesAvailability: "Not represented in preview";
  operatingHoursAvailability: "Not represented in preview";
  storefrontMediaAvailability: "Not represented in preview";
}>;

export type Vendor = Readonly<{
  id: string;
  tradeName: string;
  createdAtLabel: string;
  createdAtSortKey: string;
  applicationStatusValue: "TBD — DEC-021";
  verificationStatusValue: "TBD — DEC-021";
  accountStatusValue: "TBD — DEC-021";
  verificationIndicator: VendorIndicator;
  onboardingChecklistIndicator: VendorIndicator;
  documentRecordCount: number;
  storeProfile: VendorStoreProfile;
  statusEvents: readonly VendorStatusEvent[];
}>;

export const INITIAL_VENDORS: readonly Vendor[] = [
  {
    id: "FICT-VEND-001",
    tradeName: "Fictional Vendor A",
    createdAtLabel: "20 Nov 2026, 10:00 preview time",
    createdAtSortKey: "2026-11-20T10:00:00Z",
    applicationStatusValue: "TBD — DEC-021",
    verificationStatusValue: "TBD — DEC-021",
    accountStatusValue: "TBD — DEC-021",
    verificationIndicator: "Recorded",
    onboardingChecklistIndicator: "Recorded",
    documentRecordCount: 2,
    storeProfile: {
      slug: "preview-store-a",
      displayName: "Preview Store A",
      description: "Fictional storefront profile specimen for preview only.",
      publicContactLabel: "preview-store-a@example.invalid",
      policiesAvailability: "Not represented in preview",
      operatingHoursAvailability: "Not represented in preview",
      storefrontMediaAvailability: "Not represented in preview",
    },
    statusEvents: [
      {
        id: "FICT-VEV-001-1",
        occurredAtLabel: "20 Nov 2026, 10:05 preview time",
        actorReference: "FICT-ACTOR-001",
        fromStatusValue: "TBD — DEC-021",
        toStatusValue: "TBD — DEC-021",
        reasonValue: "Withheld — transition rules pending DEC-021",
      },
    ],
  },
  {
    id: "FICT-VEND-002",
    tradeName: "Fictional Vendor B",
    createdAtLabel: "19 Nov 2026, 14:30 preview time",
    createdAtSortKey: "2026-11-19T14:30:00Z",
    applicationStatusValue: "TBD — DEC-021",
    verificationStatusValue: "TBD — DEC-021",
    accountStatusValue: "TBD — DEC-021",
    verificationIndicator: "Recorded",
    onboardingChecklistIndicator: "Recorded",
    documentRecordCount: 1,
    storeProfile: {
      slug: "preview-store-b",
      displayName: "Preview Store B",
      description: "Fictional storefront profile specimen for preview only.",
      publicContactLabel: "preview-store-b@example.invalid",
      policiesAvailability: "Not represented in preview",
      operatingHoursAvailability: "Not represented in preview",
      storefrontMediaAvailability: "Not represented in preview",
    },
    statusEvents: [
      {
        id: "FICT-VEV-002-1",
        occurredAtLabel: "19 Nov 2026, 14:35 preview time",
        actorReference: "FICT-ACTOR-002",
        fromStatusValue: "TBD — DEC-021",
        toStatusValue: "TBD — DEC-021",
        reasonValue: "Withheld — transition rules pending DEC-021",
      },
    ],
  },
  {
    id: "FICT-VEND-003",
    tradeName: "Fictional Vendor C",
    createdAtLabel: "18 Nov 2026, 09:15 preview time",
    createdAtSortKey: "2026-11-18T09:15:00Z",
    applicationStatusValue: "TBD — DEC-021",
    verificationStatusValue: "TBD — DEC-021",
    accountStatusValue: "TBD — DEC-021",
    verificationIndicator: "Not recorded",
    onboardingChecklistIndicator: "Recorded",
    documentRecordCount: 0,
    storeProfile: {
      slug: "preview-store-c",
      displayName: "Preview Store C",
      description: "Fictional storefront profile specimen for preview only.",
      publicContactLabel: "preview-store-c@example.invalid",
      policiesAvailability: "Not represented in preview",
      operatingHoursAvailability: "Not represented in preview",
      storefrontMediaAvailability: "Not represented in preview",
    },
    statusEvents: [
      {
        id: "FICT-VEV-003-1",
        occurredAtLabel: "18 Nov 2026, 09:20 preview time",
        actorReference: "FICT-ACTOR-003",
        fromStatusValue: "TBD — DEC-021",
        toStatusValue: "TBD — DEC-021",
        reasonValue: "Withheld — transition rules pending DEC-021",
      },
      {
        id: "FICT-VEV-003-2",
        occurredAtLabel: "18 Nov 2026, 11:40 preview time",
        actorReference: "FICT-ACTOR-004",
        fromStatusValue: "TBD — DEC-021",
        toStatusValue: "TBD — DEC-021",
        reasonValue: "Withheld — transition rules pending DEC-021",
      },
    ],
  },
  {
    id: "FICT-VEND-004",
    tradeName: "Fictional Vendor D",
    createdAtLabel: "17 Nov 2026, 16:45 preview time",
    createdAtSortKey: "2026-11-17T16:45:00Z",
    applicationStatusValue: "TBD — DEC-021",
    verificationStatusValue: "TBD — DEC-021",
    accountStatusValue: "TBD — DEC-021",
    verificationIndicator: "Recorded",
    onboardingChecklistIndicator: "Not recorded",
    documentRecordCount: 2,
    storeProfile: {
      slug: "preview-store-d",
      displayName: "Preview Store D",
      description: "Fictional storefront profile specimen for preview only.",
      publicContactLabel: "preview-store-d@example.invalid",
      policiesAvailability: "Not represented in preview",
      operatingHoursAvailability: "Not represented in preview",
      storefrontMediaAvailability: "Not represented in preview",
    },
    statusEvents: [],
  },
  {
    id: "FICT-VEND-005",
    tradeName: "Fictional Vendor E",
    createdAtLabel: "16 Nov 2026, 08:10 preview time",
    createdAtSortKey: "2026-11-16T08:10:00Z",
    applicationStatusValue: "TBD — DEC-021",
    verificationStatusValue: "TBD — DEC-021",
    accountStatusValue: "TBD — DEC-021",
    verificationIndicator: "Recorded",
    onboardingChecklistIndicator: "Recorded",
    documentRecordCount: 3,
    storeProfile: {
      slug: "preview-store-e",
      displayName: "Preview Store E",
      description: "Fictional storefront profile specimen for preview only.",
      publicContactLabel: "preview-store-e@example.invalid",
      policiesAvailability: "Not represented in preview",
      operatingHoursAvailability: "Not represented in preview",
      storefrontMediaAvailability: "Not represented in preview",
    },
    statusEvents: [
      {
        id: "FICT-VEV-005-1",
        occurredAtLabel: "16 Nov 2026, 08:15 preview time",
        actorReference: "FICT-ACTOR-005",
        fromStatusValue: "TBD — DEC-021",
        toStatusValue: "TBD — DEC-021",
        reasonValue: "Withheld — transition rules pending DEC-021",
      },
    ],
  },
  {
    id: "FICT-VEND-006",
    tradeName: "Fictional Vendor F",
    createdAtLabel: "15 Nov 2026, 12:25 preview time",
    createdAtSortKey: "2026-11-15T12:25:00Z",
    applicationStatusValue: "TBD — DEC-021",
    verificationStatusValue: "TBD — DEC-021",
    accountStatusValue: "TBD — DEC-021",
    verificationIndicator: "Not recorded",
    onboardingChecklistIndicator: "Not recorded",
    documentRecordCount: 0,
    storeProfile: {
      slug: "preview-store-f",
      displayName: "Preview Store F",
      description: "Fictional storefront profile specimen for preview only.",
      publicContactLabel: "preview-store-f@example.invalid",
      policiesAvailability: "Not represented in preview",
      operatingHoursAvailability: "Not represented in preview",
      storefrontMediaAvailability: "Not represented in preview",
    },
    statusEvents: [],
  },
];

export const VENDOR_INDICATOR_OPTIONS: readonly VendorIndicator[] = [
  "Recorded",
  "Not recorded",
];

export const PRODUCT_COUNT_PREVIEW_NOTE =
  "Product counts are not shown. The Admin product preview has no vendor field, so no reliable vendor-to-product relationship exists.";

/**
 * FUNCTION: getVendorDocumentLabel
 *
 * PURPOSE:
 * Formats a fictional document-record count for vendor list and detail views.
 *
 * INPUT:
 * - count: number; the `documentRecordCount` from a preview vendor.
 *
 * HOW IT WORKS:
 * 1. Returns a dedicated message for zero records.
 * 2. Chooses `record` or `records` based on whether the count equals one.
 * 3. Interpolates the count and noun with a note that document types are withheld.
 *
 * OUTPUT:
 * A human-readable string describing the count without exposing document types.
 *
 * USED IN:
 * `VendorsListing` and `VendorDetailsView` display the document count.
 *
 * IMPORTANT NOTES:
 * Negative counts would be formatted literally; the fixture values are
 * non-negative. No document metadata is fetched or represented.
 */

/**
 * FUNCTION: getVendorIndicatorLabel
 *
 * PURPOSE:
 * Produces the labelled text shown for a vendor verification or checklist flag.
 *
 * INPUT:
 * - indicator: VendorIndicator; either `"Recorded"` or `"Not recorded"`.
 *
 * HOW IT WORKS:
 * 1. Appends the literal suffix `(fictional)` to the supplied union value.
 *
 * OUTPUT:
 * A string such as `Recorded (fictional)` or `Not recorded (fictional)`.
 *
 * USED IN:
 * `VendorsListing` and `VendorDetailsView` render indicators in tables and
 * filter options.
 *
 * IMPORTANT NOTES:
 * The suffix is an explicit preview disclaimer; the helper does not verify any
 * document or checklist state on a backend.
 */
export function getVendorIndicatorLabel(indicator: VendorIndicator): string {
  return `${indicator} (fictional)`;
}

export function getVendorDocumentLabel(count: number): string {
  if (!count) {
    return "No fictional document records (types withheld)";
  }
  const noun = count === 1 ? "record" : "records";
  return `${count} fictional document ${noun} (types withheld)`;
}
