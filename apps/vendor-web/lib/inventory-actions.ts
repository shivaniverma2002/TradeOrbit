import { deriveSampleStockStatus } from "@/lib/inventory-validation";
import type {
  InventoryItem,
  InventorySnapshot,
  StockAdjustmentInput,
  StockMovement,
} from "@/lib/inventory-types";

function nextRecordId(prefix: string, existingIds: string[]): string {
  let index = 1;
  while (existingIds.includes(`${prefix}-${index}`)) {
    index += 1;
  }

  return `${prefix}-${index}`;
}

export function applyStockAdjustmentSnapshot(
  snapshot: InventorySnapshot,
  input: StockAdjustmentInput,
): InventorySnapshot {
  const item = snapshot.items.find(
    (candidate) => candidate.id === input.itemId,
  );

  if (
    !item ||
    !Number.isSafeInteger(input.nextOnHand) ||
    input.nextOnHand < 0 ||
    input.nextOnHand - item.sampleReserved < 0
  ) {
    return snapshot;
  }

  const updatedItem: InventoryItem = {
    ...item,
    sampleOnHand: input.nextOnHand,
    sampleAvailable: Math.max(0, input.nextOnHand - item.sampleReserved),
    sampleStatus: deriveSampleStockStatus(
      input.nextOnHand,
      item.sampleLowStockThreshold,
    ),
    sampleUpdatedLabel: "Sample · Just now",
  };

  const movement: StockMovement = {
    id: nextRecordId(
      "sample-movement",
      snapshot.movements.map((record) => record.id),
    ),
    itemId: item.id,
    variantId: item.variantId,
    variantLabel: item.variantLabel,
    variantSku: item.variantSku,
    movementType: input.movementType,
    adjustmentMode: input.adjustmentMode,
    quantityDelta: input.nextOnHand - item.sampleOnHand,
    resultingSampleOnHand: input.nextOnHand,
    reason: input.reason.trim(),
    actorLabel: "Sample preview",
    occurredAtLabel: "Sample · Just now",
  };

  return {
    ...snapshot,
    items: snapshot.items.map((candidate) =>
      candidate.id === item.id ? updatedItem : candidate,
    ),
    movements: [movement, ...snapshot.movements],
  };
}
