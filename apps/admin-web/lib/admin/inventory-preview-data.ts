/**
 * Fictional, read-only inventory preview fixtures for the Admin Portal.
 *
 * These rows are not backend records. Quantity, warehouse and stock-status
 * values use approved placeholders because their business rules are unresolved.
 */

export const INVENTORY_PLACEHOLDER = "—";
export const INVENTORY_DECISION_REQUIRED = "Decision required";

export type InventoryRow = Readonly<{
  id: string;
  skuVariant: string;
  vendor: string;
  warehouse: string;
  onHand: string;
  reserved: string;
  available: string;
  stockStatus: string;
}>;

export const INVENTORY_VENDOR_OPTIONS = [
  { value: "all", label: "All fictional vendors" },
  { value: "Fictional Vendor Aurora", label: "Fictional Vendor Aurora" },
  { value: "Fictional Vendor Northstar", label: "Fictional Vendor Northstar" },
  { value: "Fictional Vendor Willow", label: "Fictional Vendor Willow" },
  { value: "Fictional Vendor Harbor", label: "Fictional Vendor Harbor" },
  { value: "Fictional Vendor Ember", label: "Fictional Vendor Ember" },
] as const;

export const INVENTORY_SAMPLE_ROWS: readonly InventoryRow[] = [
  {
    id: "inv-preview-001",
    skuVariant: "ORB-AUD-001 / Sample Audio Headphones",
    vendor: "Fictional Vendor Aurora",
    warehouse: INVENTORY_DECISION_REQUIRED,
    onHand: INVENTORY_PLACEHOLDER,
    reserved: INVENTORY_PLACEHOLDER,
    available: INVENTORY_PLACEHOLDER,
    stockStatus: INVENTORY_DECISION_REQUIRED,
  },
  {
    id: "inv-preview-002",
    skuVariant: "ORB-CAM-014 / Sample Camera Compact",
    vendor: "Fictional Vendor Northstar",
    warehouse: INVENTORY_DECISION_REQUIRED,
    onHand: INVENTORY_PLACEHOLDER,
    reserved: INVENTORY_PLACEHOLDER,
    available: INVENTORY_PLACEHOLDER,
    stockStatus: INVENTORY_DECISION_REQUIRED,
  },
  {
    id: "inv-preview-003",
    skuVariant: "ORB-WEA-022 / Sample Wearable Band",
    vendor: "Fictional Vendor Willow",
    warehouse: INVENTORY_DECISION_REQUIRED,
    onHand: INVENTORY_PLACEHOLDER,
    reserved: INVENTORY_PLACEHOLDER,
    available: INVENTORY_PLACEHOLDER,
    stockStatus: INVENTORY_DECISION_REQUIRED,
  },
  {
    id: "inv-preview-004",
    skuVariant: "ORB-DES-031 / Sample Desk Lamp",
    vendor: "Fictional Vendor Harbor",
    warehouse: INVENTORY_DECISION_REQUIRED,
    onHand: INVENTORY_PLACEHOLDER,
    reserved: INVENTORY_PLACEHOLDER,
    available: INVENTORY_PLACEHOLDER,
    stockStatus: INVENTORY_DECISION_REQUIRED,
  },
  {
    id: "inv-preview-005",
    skuVariant: "ORB-KIT-045 / Sample Kitchen Kettle",
    vendor: "Fictional Vendor Ember",
    warehouse: INVENTORY_DECISION_REQUIRED,
    onHand: INVENTORY_PLACEHOLDER,
    reserved: INVENTORY_PLACEHOLDER,
    available: INVENTORY_PLACEHOLDER,
    stockStatus: INVENTORY_DECISION_REQUIRED,
  },
  {
    id: "inv-preview-006",
    skuVariant: "ORB-ACC-058 / Sample Travel Case",
    vendor: "Fictional Vendor Aurora",
    warehouse: INVENTORY_DECISION_REQUIRED,
    onHand: INVENTORY_PLACEHOLDER,
    reserved: INVENTORY_PLACEHOLDER,
    available: INVENTORY_PLACEHOLDER,
    stockStatus: INVENTORY_DECISION_REQUIRED,
  },
];
