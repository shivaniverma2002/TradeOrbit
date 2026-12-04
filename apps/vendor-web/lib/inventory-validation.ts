import type {
  SampleAdjustmentMode,
  SampleAdjustmentType,
  SampleStockStatus,
  StockAdjustmentValues,
  ValidatedStockAdjustment,
} from "@/lib/inventory-types";

export const stockAdjustmentTypeOptions: readonly {
  value: SampleAdjustmentType;
  label: string;
}[] = [
  { value: "Stock-in", label: "Stock-in — increase quantity" },
  { value: "Stock-out", label: "Stock-out — decrease quantity" },
  {
    value: "Adjustment",
    label: "Adjustment — signed delta or target quantity",
  },
  { value: "Cycle count", label: "Cycle count — set counted quantity" },
  { value: "Reconciliation", label: "Reconciliation — set counted quantity" },
] as const;

export const stockAdjustmentModeOptions: readonly {
  value: SampleAdjustmentMode;
  label: string;
}[] = [
  { value: "signed-delta", label: "Signed delta — add or remove units" },
  {
    value: "target-quantity",
    label: "Target quantity — replace with an exact count",
  },
] as const;

function parseInteger(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return undefined;
  }

  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) ? parsed : undefined;
}

export function deriveSampleStockStatus(
  onHand: number,
  threshold: number,
): SampleStockStatus {
  if (onHand === 0) {
    return "Out of stock";
  }

  if (onHand <= threshold) {
    return "Low stock";
  }

  return "In stock";
}

export function validateStockAdjustment(
  values: StockAdjustmentValues,
  item: { sampleOnHand: number; sampleReserved: number },
): ValidatedStockAdjustment {
  const errors: ValidatedStockAdjustment["errors"] = {};
  const quantity = parseInteger(values.quantity);

  if (!values.movementType) {
    errors.movementType = "Select a sample movement type.";
  }

  if (values.reason.trim().length === 0) {
    errors.reason = "Enter a short reason for this sample movement.";
  } else if (values.reason.trim().length > 120) {
    errors.reason = "Keep the reason to 120 characters or fewer.";
  }

  if (values.quantity.trim().length === 0) {
    errors.quantity = "Enter a whole number.";
  } else if (quantity === undefined) {
    errors.quantity = "Enter a valid whole number.";
  }

  if (!values.movementType || quantity === undefined) {
    return { errors };
  }

  let nextOnHand: number | undefined;

  if (values.movementType === "Stock-in") {
    if (quantity <= 0) {
      errors.quantity = "Stock-in must be a positive quantity.";
    } else {
      nextOnHand = item.sampleOnHand + quantity;
    }
  } else if (values.movementType === "Stock-out") {
    if (quantity <= 0) {
      errors.quantity = "Stock-out must be a positive quantity.";
    } else {
      nextOnHand = item.sampleOnHand - quantity;
    }
  } else if (values.movementType === "Adjustment") {
    if (!values.adjustmentMode) {
      errors.adjustmentMode = "Choose a signed delta or a target quantity.";
    } else if (values.adjustmentMode === "signed-delta") {
      if (quantity === 0) {
        errors.quantity = "Signed delta cannot be zero.";
      } else {
        nextOnHand = item.sampleOnHand + quantity;
      }
    } else if (quantity < 0) {
      errors.quantity = "Target quantity cannot be negative.";
    } else {
      nextOnHand = quantity;
    }
  } else if (quantity < 0) {
    errors.quantity = "Counted quantity cannot be negative.";
  } else {
    nextOnHand = quantity;
  }

  if (nextOnHand !== undefined && !Number.isSafeInteger(nextOnHand)) {
    errors.quantity = "Quantity is too large for this sample preview.";
  }

  if (nextOnHand !== undefined && nextOnHand < 0) {
    errors.quantity = "Resulting sample stock cannot be negative.";
  }

  if (
    nextOnHand !== undefined &&
    nextOnHand >= 0 &&
    nextOnHand - item.sampleReserved < 0
  ) {
    errors.quantity = "Resulting sample available stock cannot be negative.";
  }

  const hasErrors = Object.keys(errors).length > 0;
  return {
    errors,
    nextOnHand: hasErrors ? undefined : nextOnHand,
    delta:
      hasErrors || nextOnHand === undefined
        ? undefined
        : nextOnHand - item.sampleOnHand,
    movementType: hasErrors ? undefined : values.movementType,
  };
}
