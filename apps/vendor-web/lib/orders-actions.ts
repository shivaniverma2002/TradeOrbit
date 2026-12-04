import type {
  FulfilmentStageInput,
  InternalNoteInput,
  OrderDecisionInput,
  OrdersSnapshot,
  PartialFulfilmentInput,
  SampleFulfilmentStatus,
  SampleFulfilmentStage,
  SampleFulfilmentUnit,
  SampleFulfilmentUnitLine,
  SampleInternalNote,
  SampleOrder,
  SampleOrderEvent,
} from "@/lib/orders-types";
import {
  hasOrdersErrors,
  validateFulfilmentStage,
  validateInternalNote,
  validateOrderDecision,
  validatePartialFulfilment,
} from "@/lib/orders-validation";

function nextRecordId(prefix: string, existingIds: string[]): string {
  const usedIds = new Set(existingIds);
  let index = 1;

  while (usedIds.has(`${prefix}-${index}`)) {
    index += 1;
  }

  return `${prefix}-${index}`;
}

function findOrder(
  snapshot: OrdersSnapshot,
  orderId: string,
): SampleOrder | undefined {
  return snapshot.orders.find((candidate) => candidate.id === orderId);
}

function findUnit(
  order: SampleOrder | undefined,
  unitId: string,
): SampleFulfilmentUnit | undefined {
  return order?.fulfilmentUnits.find((candidate) => candidate.id === unitId);
}

function findLine(
  unit: SampleFulfilmentUnit | undefined,
  lineId: string,
): SampleFulfilmentUnitLine | undefined {
  return unit?.lines.find((candidate) => candidate.id === lineId);
}

function withEvent(
  order: SampleOrder,
  event: Omit<SampleOrderEvent, "id" | "orderId">,
): SampleOrder {
  const record: SampleOrderEvent = {
    ...event,
    id: nextRecordId(
      "event-sample",
      order.events.map((candidate) => candidate.id),
    ),
    orderId: order.id,
  };

  return { ...order, events: [record, ...order.events] };
}

function withOrder(
  snapshot: OrdersSnapshot,
  order: SampleOrder,
): OrdersSnapshot {
  return {
    ...snapshot,
    orders: snapshot.orders.map((candidate) =>
      candidate.id === order.id ? order : candidate,
    ),
  };
}

const stageStatusLabels: Record<SampleFulfilmentStage, SampleFulfilmentStatus> =
  {
    Pick: "Picking",
    Pack: "Packed",
    Dispatch: "Dispatched",
  };

export function applyOrderDecisionSnapshot(
  snapshot: OrdersSnapshot,
  input: OrderDecisionInput,
): OrdersSnapshot {
  const order = findOrder(snapshot, input.orderId);
  const validated = validateOrderDecision(input.values, order);

  if (hasOrdersErrors(validated.errors) || !order || !validated.decision) {
    return snapshot;
  }

  const accepted = validated.decision === "Accept";
  const updatedOrder: SampleOrder = {
    ...order,
    sampleStatus: accepted ? "Accepted" : "Rejected",
    sampleDecisionReason: validated.reason,
  };

  return withOrder(
    snapshot,
    withEvent(updatedOrder, {
      kind: "Order decision",
      summary: accepted ? "Sample order accepted" : "Sample order rejected",
      detail: validated.reason
        ? `Sample decision recorded: ${validated.reason}`
        : "Preview acceptance recorded without an authoritative transition rule.",
      actorLabel: "Sample preview",
      occurredAtLabel: "Sample · Just now",
    }),
  );
}

export function applyFulfilmentStageSnapshot(
  snapshot: OrdersSnapshot,
  input: FulfilmentStageInput,
): OrdersSnapshot {
  const order = findOrder(snapshot, input.orderId);
  const unit = findUnit(order, input.unitId);
  const validated = validateFulfilmentStage(input.values, unit, order);

  if (
    hasOrdersErrors(validated.errors) ||
    !order ||
    !unit ||
    !validated.stage
  ) {
    return snapshot;
  }

  const updatedUnit: SampleFulfilmentUnit = {
    ...unit,
    sampleStatus: stageStatusLabels[validated.stage],
  };

  const updatedOrder: SampleOrder = {
    ...order,
    fulfilmentUnits: order.fulfilmentUnits.map((candidate) =>
      candidate.id === unit.id ? updatedUnit : candidate,
    ),
  };

  return withOrder(
    snapshot,
    withEvent(updatedOrder, {
      unitId: unit.id,
      kind: "Fulfilment stage",
      summary: `${validated.stage} recorded for ${unit.vendorLabel}`,
      detail: `Sample ${validated.stage.toLowerCase()} milestone recorded for this preview unit.`,
      actorLabel: "Sample preview",
      occurredAtLabel: "Sample · Just now",
    }),
  );
}

export function recordPartialFulfilmentSnapshot(
  snapshot: OrdersSnapshot,
  input: PartialFulfilmentInput,
): OrdersSnapshot {
  const order = findOrder(snapshot, input.orderId);
  const unit = findUnit(order, input.unitId);
  const line = findLine(unit, input.lineId);
  const validated = validatePartialFulfilment(input.values, unit, line, order);

  if (
    hasOrdersErrors(validated.errors) ||
    !order ||
    !unit ||
    !line ||
    validated.quantity === undefined
  ) {
    return snapshot;
  }

  const updatedLine: SampleFulfilmentUnitLine = {
    ...line,
    sampleFulfilledQuantity: line.sampleFulfilledQuantity + validated.quantity,
  };
  const updatedLines = unit.lines.map((candidate) =>
    candidate.id === line.id ? updatedLine : candidate,
  );
  const allFulfilled = updatedLines.every(
    (candidate) => candidate.sampleFulfilledQuantity >= candidate.quantity,
  );
  const updatedUnit: SampleFulfilmentUnit = {
    ...unit,
    lines: updatedLines,
    sampleStatus: allFulfilled ? "Fulfilled" : "Partially fulfilled",
  };
  const updatedOrder: SampleOrder = {
    ...order,
    fulfilmentUnits: order.fulfilmentUnits.map((candidate) =>
      candidate.id === unit.id ? updatedUnit : candidate,
    ),
  };

  return withOrder(
    snapshot,
    withEvent(updatedOrder, {
      unitId: unit.id,
      kind: "Partial fulfilment",
      summary: `${validated.quantity} ${validated.quantity === 1 ? "sample unit" : "sample units"} recorded`,
      detail: `${validated.quantity} of ${line.quantity} recorded for ${line.title} on ${unit.vendorLabel}.`,
      actorLabel: "Sample preview",
      occurredAtLabel: "Sample · Just now",
    }),
  );
}

export function addInternalNoteSnapshot(
  snapshot: OrdersSnapshot,
  input: InternalNoteInput,
): OrdersSnapshot {
  const order = findOrder(snapshot, input.orderId);
  const validated = validateInternalNote(input.values, order);

  if (hasOrdersErrors(validated.errors) || !order || !validated.body) {
    return snapshot;
  }

  const note: SampleInternalNote = {
    id: nextRecordId(
      "note-sample",
      order.internalNotes.map((candidate) => candidate.id),
    ),
    orderId: order.id,
    body: validated.body,
    authorLabel: "Sample preview",
    createdAtLabel: "Sample · Just now",
  };
  const updatedOrder: SampleOrder = {
    ...order,
    internalNotes: [note, ...order.internalNotes],
  };

  return withOrder(
    snapshot,
    withEvent(updatedOrder, {
      kind: "Internal note",
      summary: "Internal sample note added",
      detail: validated.body,
      actorLabel: "Sample preview",
      occurredAtLabel: "Sample · Just now",
    }),
  );
}
