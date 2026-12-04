import type {
  FulfilmentStageValues,
  InternalNoteValues,
  OrderDecisionValues,
  OrdersFieldErrors,
  PartialFulfilmentValues,
  SampleDecision,
  SampleFulfilmentStage,
  SampleFulfilmentUnit,
  SampleFulfilmentUnitLine,
  SampleOrder,
  SampleShipmentStatus,
  ValidatedFulfilmentStage,
  ValidatedInternalNote,
  ValidatedOrderDecision,
  ValidatedPartialFulfilment,
} from "@/lib/orders-types";

export const orderDecisionOptions: readonly {
  value: SampleDecision;
  label: string;
}[] = [
  { value: "Accept", label: "Accept — continue in the sample preview" },
  { value: "Reject", label: "Reject — a sample reason is required" },
] as const;

export const fulfilmentStageOptions: readonly {
  value: SampleFulfilmentStage;
  label: string;
}[] = [
  { value: "Pick", label: "Pick — record a sample picking milestone" },
  { value: "Pack", label: "Pack — record a sample packing milestone" },
  { value: "Dispatch", label: "Dispatch — record a sample dispatch milestone" },
] as const;

export const shipmentStatusOptions: readonly {
  value: SampleShipmentStatus;
  label: string;
}[] = [
  { value: "Not created", label: "Not created — no sample shipment reference" },
  { value: "Label ready", label: "Label ready — sample label reference only" },
  { value: "In transit", label: "In transit — illustrative carrier milestone" },
  { value: "Delivered", label: "Delivered — illustrative carrier milestone" },
  { value: "Exception", label: "Exception — illustrative carrier milestone" },
] as const;

const maxReasonLength = 200;
const maxNoteLength = 500;

function parseWholeNumber(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return undefined;
  }

  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) ? parsed : undefined;
}

export function hasOrdersErrors(errors: OrdersFieldErrors): boolean {
  return Object.values(errors).some(Boolean);
}

export function validateOrderDecision(
  values: OrderDecisionValues,
  order: SampleOrder | undefined,
): ValidatedOrderDecision {
  const errors: OrdersFieldErrors = {};

  if (!order) {
    errors.order = "Choose a sample order.";
  } else if (order.sampleStatus !== "Awaiting decision") {
    errors.decision =
      "This sample order already has a recorded preview decision.";
  }

  if (!values.decision && !errors.decision) {
    errors.decision = "Select a sample decision.";
  }

  const reason = values.reason.trim();
  if (values.decision === "Reject" && !reason) {
    errors.reason = "Enter a sample reason for rejecting this order.";
  } else if (reason.length > maxReasonLength) {
    errors.reason = `Use ${maxReasonLength} characters or fewer.`;
  }

  const valid = !hasOrdersErrors(errors);
  return {
    errors,
    decision: valid ? values.decision || undefined : undefined,
    reason: valid && reason ? reason : undefined,
  };
}

export function validateFulfilmentStage(
  values: FulfilmentStageValues,
  unit: SampleFulfilmentUnit | undefined,
  order: SampleOrder | undefined,
): ValidatedFulfilmentStage {
  const errors: OrdersFieldErrors = {};

  if (!order) {
    errors.order = "Choose a sample order.";
  }

  if (!unit) {
    errors.unit = "Choose a sample fulfilment unit.";
  } else if (order && unit.orderId !== order.id) {
    errors.unit = "Choose a unit that belongs to this sample order.";
  } else if (order?.sampleStatus === "Rejected") {
    errors.unit = "Fulfilment updates are disabled on a rejected sample order.";
  }

  if (!values.stage) {
    errors.stage = "Select a sample fulfilment stage.";
  }

  const valid = !hasOrdersErrors(errors);
  return {
    errors,
    stage: valid ? values.stage || undefined : undefined,
  };
}

export function validatePartialFulfilment(
  values: PartialFulfilmentValues,
  unit: SampleFulfilmentUnit | undefined,
  line: SampleFulfilmentUnitLine | undefined,
  order: SampleOrder | undefined,
): ValidatedPartialFulfilment {
  const errors: OrdersFieldErrors = {};

  if (!order) {
    errors.order = "Choose a sample order.";
  }

  if (!unit) {
    errors.unit = "Choose a sample fulfilment unit.";
  } else if (order && unit.orderId !== order.id) {
    errors.unit = "Choose a unit that belongs to this sample order.";
  } else if (order?.sampleStatus === "Rejected") {
    errors.unit = "Fulfilment updates are disabled on a rejected sample order.";
  }

  if (!line) {
    errors.line = "Choose a line in this sample fulfilment unit.";
  } else if (unit && line.unitId !== unit.id) {
    errors.line = "Choose a line that belongs to this sample fulfilment unit.";
  } else if (
    order &&
    !order.items.some((item) => item.id === line.orderLineId)
  ) {
    errors.line = "This line does not belong to the sample order.";
  }

  const lineQuantitiesConsistent =
    line !== undefined &&
    Number.isSafeInteger(line.quantity) &&
    Number.isSafeInteger(line.sampleFulfilledQuantity) &&
    line.quantity > 0 &&
    line.sampleFulfilledQuantity >= 0 &&
    line.sampleFulfilledQuantity <= line.quantity;

  if (line && !lineQuantitiesConsistent && !errors.line) {
    errors.line = "Sample line quantities are inconsistent.";
  }

  const quantity = parseWholeNumber(values.quantity);
  if (values.quantity.trim().length === 0) {
    errors.quantity = "Enter a whole number of sample units.";
  } else if (quantity === undefined) {
    errors.quantity = "Enter a valid whole number of sample units.";
  } else if (quantity === 0) {
    errors.quantity = "Quantity must be at least one sample unit.";
  } else if (lineQuantitiesConsistent && line) {
    const remaining = line.quantity - line.sampleFulfilledQuantity;
    if (remaining === 0) {
      errors.quantity = "This sample line is already fully fulfilled.";
    } else if (quantity > remaining) {
      errors.quantity = `Only ${remaining} ${remaining === 1 ? "sample unit" : "sample units"} remain for this line.`;
    }
  }

  const valid = !hasOrdersErrors(errors);
  return {
    errors,
    quantity:
      valid && quantity !== undefined && quantity > 0 ? quantity : undefined,
  };
}

export function validateInternalNote(
  values: InternalNoteValues,
  order: SampleOrder | undefined,
): ValidatedInternalNote {
  const errors: OrdersFieldErrors = {};

  if (!order) {
    errors.order = "Choose a sample order.";
  }

  const body = values.body.trim();
  if (!body) {
    errors.body = "Enter a short internal sample note.";
  } else if (body.length > maxNoteLength) {
    errors.body = `Use ${maxNoteLength} characters or fewer.`;
  }

  const valid = !hasOrdersErrors(errors);
  return {
    errors,
    body: valid ? body : undefined,
  };
}
