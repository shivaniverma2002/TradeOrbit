/**
 * Fictional customer records and filter metadata for the Admin customer preview.
 * `Customer` is a readonly record with a display label plus an ISO-like
 * `createdAtSortKey`, and its `addresses` array is also readonly. Union fields
 * such as `phoneAvailability`, `statusValue`, and `loyaltyTierValue` deliberately
 * expose only documented or unresolved values instead of invented backend
 * enums. `CustomerAddress` similarly withholds an enumerated address type.
 * `CustomersListing` and `CustomerDetailsView` consume these fixtures; they are
 * not backend data, and no customer-to-order relationship is inferred.
 */

export type CustomerPhoneAvailability =
  "Fictional phone recorded" | "Not represented in preview";

export type CustomerAddress = Readonly<{
  id: string;
  addressTypeValue: "TBD — address type values not enumerated";
  line1: string;
  line2: string;
  city: string;
  region: string;
  postalCode: string;
  countryCode: string;
  defaultIndicator: "Default (fictional)" | "Additional (fictional)";
}>;

export type Customer = Readonly<{
  id: string;
  userId: string;
  displayName: string;
  email: string;
  phoneAvailability: CustomerPhoneAvailability;
  createdAtLabel: string;
  createdAtSortKey: string;
  statusValue: "TBD — DEC-021";
  loyaltyTierValue: "Not represented — DEC-016 / DEC-024";
  addresses: readonly CustomerAddress[];
}>;

export const INITIAL_CUSTOMERS: readonly Customer[] = [
  {
    id: "FICT-CUS-001",
    userId: "FICT-USER-001",
    displayName: "Fictional Customer A",
    email: "customer-a@example.invalid",
    phoneAvailability: "Fictional phone recorded",
    createdAtLabel: "24 Nov 2026, 09:10 preview time",
    createdAtSortKey: "2026-11-24T09:10:00Z",
    statusValue: "TBD — DEC-021",
    loyaltyTierValue: "Not represented — DEC-016 / DEC-024",
    addresses: [
      {
        id: "FICT-ADDR-001-1",
        addressTypeValue: "TBD — address type values not enumerated",
        line1: "Fictional Street 101",
        line2: "Fictional Flat 1",
        city: "Fictional City",
        region: "Fictional Region",
        postalCode: "FICT-0001",
        countryCode: "XX",
        defaultIndicator: "Default (fictional)",
      },
      {
        id: "FICT-ADDR-001-2",
        addressTypeValue: "TBD — address type values not enumerated",
        line1: "Fictional Street 202",
        line2: "Fictional Flat 2",
        city: "Fictional City",
        region: "Fictional Region",
        postalCode: "FICT-0002",
        countryCode: "XX",
        defaultIndicator: "Additional (fictional)",
      },
    ],
  },
  {
    id: "FICT-CUS-002",
    userId: "FICT-USER-002",
    displayName: "Fictional Customer B",
    email: "customer-b@example.invalid",
    phoneAvailability: "Not represented in preview",
    createdAtLabel: "23 Nov 2026, 15:40 preview time",
    createdAtSortKey: "2026-11-23T15:40:00Z",
    statusValue: "TBD — DEC-021",
    loyaltyTierValue: "Not represented — DEC-016 / DEC-024",
    addresses: [
      {
        id: "FICT-ADDR-002-1",
        addressTypeValue: "TBD — address type values not enumerated",
        line1: "Fictional Street 303",
        line2: "Fictional Flat 3",
        city: "Fictional City",
        region: "Fictional Region",
        postalCode: "FICT-0003",
        countryCode: "XX",
        defaultIndicator: "Default (fictional)",
      },
    ],
  },
  {
    id: "FICT-CUS-003",
    userId: "FICT-USER-003",
    displayName: "Fictional Customer C",
    email: "customer-c@example.invalid",
    phoneAvailability: "Fictional phone recorded",
    createdAtLabel: "22 Nov 2026, 11:25 preview time",
    createdAtSortKey: "2026-11-22T11:25:00Z",
    statusValue: "TBD — DEC-021",
    loyaltyTierValue: "Not represented — DEC-016 / DEC-024",
    addresses: [],
  },
  {
    id: "FICT-CUS-004",
    userId: "FICT-USER-004",
    displayName: "Fictional Customer D",
    email: "customer-d@example.invalid",
    phoneAvailability: "Not represented in preview",
    createdAtLabel: "21 Nov 2026, 08:50 preview time",
    createdAtSortKey: "2026-11-21T08:50:00Z",
    statusValue: "TBD — DEC-021",
    loyaltyTierValue: "Not represented — DEC-016 / DEC-024",
    addresses: [
      {
        id: "FICT-ADDR-004-1",
        addressTypeValue: "TBD — address type values not enumerated",
        line1: "Fictional Street 404",
        line2: "Fictional Flat 4",
        city: "Fictional City",
        region: "Fictional Region",
        postalCode: "FICT-0004",
        countryCode: "XX",
        defaultIndicator: "Default (fictional)",
      },
    ],
  },
  {
    id: "FICT-CUS-005",
    userId: "FICT-USER-005",
    displayName: "Fictional Customer E",
    email: "customer-e@example.invalid",
    phoneAvailability: "Fictional phone recorded",
    createdAtLabel: "20 Nov 2026, 17:05 preview time",
    createdAtSortKey: "2026-11-20T17:05:00Z",
    statusValue: "TBD — DEC-021",
    loyaltyTierValue: "Not represented — DEC-016 / DEC-024",
    addresses: [
      {
        id: "FICT-ADDR-005-1",
        addressTypeValue: "TBD — address type values not enumerated",
        line1: "Fictional Street 505",
        line2: "Fictional Flat 5",
        city: "Fictional City",
        region: "Fictional Region",
        postalCode: "FICT-0005",
        countryCode: "XX",
        defaultIndicator: "Default (fictional)",
      },
      {
        id: "FICT-ADDR-005-2",
        addressTypeValue: "TBD — address type values not enumerated",
        line1: "Fictional Street 606",
        line2: "Fictional Flat 6",
        city: "Fictional City",
        region: "Fictional Region",
        postalCode: "FICT-0006",
        countryCode: "XX",
        defaultIndicator: "Additional (fictional)",
      },
    ],
  },
  {
    id: "FICT-CUS-006",
    userId: "FICT-USER-006",
    displayName: "Fictional Customer F",
    email: "customer-f@example.invalid",
    phoneAvailability: "Not represented in preview",
    createdAtLabel: "19 Nov 2026, 13:30 preview time",
    createdAtSortKey: "2026-11-19T13:30:00Z",
    statusValue: "TBD — DEC-021",
    loyaltyTierValue: "Not represented — DEC-016 / DEC-024",
    addresses: [],
  },
];

export const CUSTOMER_CONTACT_FILTER_OPTIONS = [
  { value: "all", label: "All documented contact fields" },
  { value: "phone", label: "Phone recorded (fictional)" },
  { value: "no-phone", label: "Phone not represented" },
] as const;

export const CUSTOMER_SORT_OPTIONS = [
  { value: "recent", label: "Registration newest first" },
  { value: "oldest", label: "Registration oldest first" },
  { value: "name-asc", label: "Customer name A–Z" },
  { value: "id-asc", label: "Customer identifier A–Z" },
] as const;

export const CUSTOMER_PREVIEW_BOUNDARY_NOTE =
  "Customer-specific Admin queue filters, status values, role-to-route mappings, loyalty values, segment values, support SLAs and customer-to-order preview joins are not documented as usable values. Local search, filtering and sorting operate only on fictional documented fields and do not represent backend behavior.";

export const CUSTOMER_ORDER_SUMMARY_NOTE =
  "Order summary is not shown. Existing Admin order preview data contains only embedded fictional customer labels and references, with no customer, user or customer-profile identifier; no relationship was inferred from names or email addresses.";
