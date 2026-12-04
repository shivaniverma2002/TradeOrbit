"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import {
  addInternalNoteSnapshot,
  applyFulfilmentStageSnapshot,
  applyOrderDecisionSnapshot,
  recordPartialFulfilmentSnapshot,
} from "@/lib/orders-actions";
import { sampleOrdersSnapshot } from "@/lib/orders-sample-data";
import type {
  FulfilmentStageInput,
  InternalNoteInput,
  OrderDecisionInput,
  OrdersActionResult,
  OrdersSnapshot,
  PartialFulfilmentInput,
  SampleFulfilmentUnit,
  SampleFulfilmentUnitLine,
  SampleOrder,
} from "@/lib/orders-types";
import {
  hasOrdersErrors,
  validateFulfilmentStage,
  validateInternalNote,
  validateOrderDecision,
  validatePartialFulfilment,
} from "@/lib/orders-validation";

interface OrdersStoreValue {
  snapshot: OrdersSnapshot;
  decideOrder: (input: OrderDecisionInput) => OrdersActionResult;
  updateFulfilmentStage: (input: FulfilmentStageInput) => OrdersActionResult;
  recordPartialFulfilment: (
    input: PartialFulfilmentInput,
  ) => OrdersActionResult;
  addInternalNote: (input: InternalNoteInput) => OrdersActionResult;
}

interface OrderTargets {
  order: SampleOrder | undefined;
  unit: SampleFulfilmentUnit | undefined;
  line: SampleFulfilmentUnitLine | undefined;
}

function locateTargets(
  snapshot: OrdersSnapshot,
  orderId: string,
  unitId?: string,
  lineId?: string,
): OrderTargets {
  const order = snapshot.orders.find((candidate) => candidate.id === orderId);
  const unit = unitId
    ? order?.fulfilmentUnits.find((candidate) => candidate.id === unitId)
    : undefined;
  const line = lineId
    ? unit?.lines.find((candidate) => candidate.id === lineId)
    : undefined;

  return { order, unit, line };
}

const OrdersStoreContext = createContext<OrdersStoreValue | null>(null);

export function OrdersStoreProvider({
  children,
  initialSnapshot = sampleOrdersSnapshot,
}: Readonly<{ children: ReactNode; initialSnapshot?: OrdersSnapshot }>) {
  const [snapshot, setSnapshot] = useState<OrdersSnapshot>(initialSnapshot);

  const decideOrder = useCallback(
    (input: OrderDecisionInput): OrdersActionResult => {
      const { order } = locateTargets(snapshot, input.orderId);
      const validated = validateOrderDecision(input.values, order);

      if (hasOrdersErrors(validated.errors)) {
        return { ok: false, errors: validated.errors };
      }

      setSnapshot((current) => applyOrderDecisionSnapshot(current, input));
      return { ok: true, errors: {} };
    },
    [snapshot],
  );

  const updateFulfilmentStage = useCallback(
    (input: FulfilmentStageInput): OrdersActionResult => {
      const { order, unit } = locateTargets(
        snapshot,
        input.orderId,
        input.unitId,
      );
      const validated = validateFulfilmentStage(input.values, unit, order);

      if (hasOrdersErrors(validated.errors)) {
        return { ok: false, errors: validated.errors };
      }

      setSnapshot((current) => applyFulfilmentStageSnapshot(current, input));
      return { ok: true, errors: {} };
    },
    [snapshot],
  );

  const recordPartialFulfilment = useCallback(
    (input: PartialFulfilmentInput): OrdersActionResult => {
      const { order, unit, line } = locateTargets(
        snapshot,
        input.orderId,
        input.unitId,
        input.lineId,
      );
      const validated = validatePartialFulfilment(
        input.values,
        unit,
        line,
        order,
      );

      if (hasOrdersErrors(validated.errors)) {
        return { ok: false, errors: validated.errors };
      }

      setSnapshot((current) => recordPartialFulfilmentSnapshot(current, input));
      return { ok: true, errors: {} };
    },
    [snapshot],
  );

  const addInternalNote = useCallback(
    (input: InternalNoteInput): OrdersActionResult => {
      const { order } = locateTargets(snapshot, input.orderId);
      const validated = validateInternalNote(input.values, order);

      if (hasOrdersErrors(validated.errors)) {
        return { ok: false, errors: validated.errors };
      }

      setSnapshot((current) => addInternalNoteSnapshot(current, input));
      return { ok: true, errors: {} };
    },
    [snapshot],
  );

  const value = useMemo<OrdersStoreValue>(
    () => ({
      snapshot,
      decideOrder,
      updateFulfilmentStage,
      recordPartialFulfilment,
      addInternalNote,
    }),
    [
      snapshot,
      decideOrder,
      updateFulfilmentStage,
      recordPartialFulfilment,
      addInternalNote,
    ],
  );

  return (
    <OrdersStoreContext.Provider value={value}>
      {children}
    </OrdersStoreContext.Provider>
  );
}

export function useOrdersStore(): OrdersStoreValue {
  const value = useContext(OrdersStoreContext);
  if (!value) {
    throw new Error(
      "OrdersStoreProvider is required for the vendor orders preview.",
    );
  }

  return value;
}
