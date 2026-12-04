export type SampleStockStatus = "In stock" | "Low stock" | "Out of stock";

export type SampleAdjustmentType =
  "Stock-in" | "Stock-out" | "Adjustment" | "Cycle count" | "Reconciliation";

export type SampleAdjustmentMode = "signed-delta" | "target-quantity";

export interface InventoryItem {
  id: string;
  productTitle: string;
  productSku: string;
  variantId: string;
  variantLabel: string;
  variantSku: string;
  sampleOnHand: number;
  sampleReserved: number;
  sampleAvailable: number;
  sampleLowStockThreshold: number;
  sampleStatus: SampleStockStatus;
  sampleUpdatedLabel: string;
  locationLabel: string;
}

export interface StockMovement {
  id: string;
  itemId: string;
  variantId: string;
  variantLabel: string;
  variantSku: string;
  movementType: SampleAdjustmentType;
  adjustmentMode?: SampleAdjustmentMode;
  quantityDelta: number;
  resultingSampleOnHand: number;
  reason: string;
  actorLabel: string;
  occurredAtLabel: string;
}

export interface InventorySnapshot {
  locationLabel: string;
  items: InventoryItem[];
  movements: StockMovement[];
}

export interface StockAdjustmentValues {
  movementType: SampleAdjustmentType | "";
  adjustmentMode: SampleAdjustmentMode | "";
  quantity: string;
  reason: string;
}

export interface StockAdjustmentErrors {
  movementType?: string;
  adjustmentMode?: string;
  quantity?: string;
  reason?: string;
}

export interface ValidatedStockAdjustment {
  errors: StockAdjustmentErrors;
  nextOnHand?: number;
  delta?: number;
  movementType?: SampleAdjustmentType;
}

export interface StockAdjustmentInput {
  itemId: string;
  nextOnHand: number;
  movementType: SampleAdjustmentType;
  adjustmentMode?: SampleAdjustmentMode;
  reason: string;
}
