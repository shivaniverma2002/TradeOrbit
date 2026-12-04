import { formatSampleOrderStatus } from "@/lib/orders-format";
import type {
  OrdersSnapshot,
  SampleFulfilmentStatus,
  SampleOrder,
  SampleOrderEventKind,
  SampleOrderStatus,
  SampleShipmentStatus,
} from "@/lib/orders-types";
import type { StatusTone } from "@/lib/vendor-types";

export type SampleSortKey = "date" | "reference" | "amount";
export type SampleSortDirection = "asc" | "desc";

export type SampleExceptionType =
  | "Awaiting decision"
  | "Rejection recorded"
  | "Partial fulfilment"
  | "Shipment exception";

export interface SampleOrderException {
  id: string;
  orderId: string;
  orderNumber: string;
  type: SampleExceptionType;
  sampleStatus: SampleOrderStatus;
  detail: string;
  unitLabel?: string;
  sampleAmountLabel: string;
}

export const sampleOrderStatusOptions: readonly {
  value: SampleOrderStatus | "All";
  label: string;
}[] = [
  { value: "All", label: "All sample statuses" },
  { value: "Awaiting decision", label: "Sample awaiting decision" },
  { value: "Accepted", label: "Sample accepted" },
  { value: "Rejected", label: "Sample rejected" },
] as const;

export const sampleExceptionTypeOptions: readonly {
  value: SampleExceptionType | "All";
  label: string;
}[] = [
  { value: "All", label: "All sample exception types" },
  { value: "Awaiting decision", label: "Sample awaiting decision" },
  { value: "Rejection recorded", label: "Sample rejection recorded" },
  { value: "Partial fulfilment", label: "Sample partial fulfilment" },
  { value: "Shipment exception", label: "Sample shipment exception" },
] as const;

export const sampleSortOptions: readonly {
  value: SampleSortKey;
  label: string;
}[] = [
  { value: "date", label: "Sample date" },
  { value: "reference", label: "Order reference" },
  { value: "amount", label: "Sample amount" },
] as const;

export const sampleDirectionOptions: readonly {
  value: SampleSortDirection;
  label: string;
}[] = [
  { value: "desc", label: "Descending" },
  { value: "asc", label: "Ascending" },
] as const;

export function isSampleOrderStatus(
  value: string | null,
): value is SampleOrderStatus {
  return (
    value === "Awaiting decision" ||
    value === "Accepted" ||
    value === "Rejected"
  );
}

export function isSampleExceptionType(
  value: string | null,
): value is SampleExceptionType {
  return (
    value === "Awaiting decision" ||
    value === "Rejection recorded" ||
    value === "Partial fulfilment" ||
    value === "Shipment exception"
  );
}

export function isSampleSortKey(value: string): value is SampleSortKey {
  return value === "date" || value === "reference" || value === "amount";
}

export function isSampleSortDirection(
  value: string,
): value is SampleSortDirection {
  return value === "asc" || value === "desc";
}

export function parseSampleAmount(label: string): number {
  const amount = Number(label.replace(/[^0-9.]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

export function sampleDateValue(label: string): number {
  const match = /\d{1,2}\s+[A-Za-z]{3,}\s+\d{4}/.exec(label);
  const parsed = match?.[0] ? Date.parse(match[0]) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : 0;
}

export function sampleOrderStatusTone(status: SampleOrderStatus): StatusTone {
  if (status === "Awaiting decision") {
    return "amber";
  }

  if (status === "Rejected") {
    return "rose";
  }

  return "emerald";
}

export function sampleExceptionTone(type: SampleExceptionType): StatusTone {
  if (type === "Shipment exception" || type === "Rejection recorded") {
    return "rose";
  }

  if (type === "Awaiting decision") {
    return "amber";
  }

  return "brand";
}

export function sampleStatusLabel(status: SampleOrderStatus): string {
  return formatSampleOrderStatus(status);
}

export function sampleFulfilmentStatusTone(
  status: SampleFulfilmentStatus,
): StatusTone {
  if (status === "Fulfilled") {
    return "emerald";
  }

  if (status === "Partially fulfilled" || status === "Dispatched") {
    return "amber";
  }

  if (status === "Picking" || status === "Packed") {
    return "brand";
  }

  return "slate";
}

export function sampleShipmentStatusTone(
  status: SampleShipmentStatus,
): StatusTone {
  if (status === "Delivered") {
    return "emerald";
  }

  if (status === "Exception") {
    return "rose";
  }

  if (status === "Label ready" || status === "In transit") {
    return "brand";
  }

  return "slate";
}

export function sampleEventTone(kind: SampleOrderEventKind): StatusTone {
  if (kind === "Partial fulfilment") {
    return "amber";
  }

  if (kind === "Order decision" || kind === "Fulfilment stage") {
    return "brand";
  }

  return "slate";
}

export function compareSampleOrders(
  a: SampleOrder,
  b: SampleOrder,
  sort: SampleSortKey,
): number {
  const textOptions = { numeric: true, sensitivity: "base" as const };

  if (sort === "date") {
    return sampleDateValue(a.placedAtLabel) - sampleDateValue(b.placedAtLabel);
  }

  if (sort === "amount") {
    return (
      parseSampleAmount(a.grandTotalLabel) -
      parseSampleAmount(b.grandTotalLabel)
    );
  }

  return a.orderNumber.localeCompare(b.orderNumber, undefined, textOptions);
}

export function deriveSampleExceptions(
  snapshot: OrdersSnapshot,
): SampleOrderException[] {
  const records: SampleOrderException[] = [];

  for (const order of snapshot.orders) {
    if (order.sampleStatus === "Awaiting decision") {
      records.push({
        id: `${order.id}-awaiting-decision`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        type: "Awaiting decision",
        sampleStatus: order.sampleStatus,
        detail: "No sample decision has been recorded in this preview.",
        sampleAmountLabel: order.grandTotalLabel,
      });
    }

    if (order.sampleStatus === "Rejected") {
      records.push({
        id: `${order.id}-rejection-recorded`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        type: "Rejection recorded",
        sampleStatus: order.sampleStatus,
        detail:
          order.sampleDecisionReason ??
          "Sample rejection recorded in this preview.",
        sampleAmountLabel: order.grandTotalLabel,
      });
    }

    for (const unit of order.fulfilmentUnits) {
      if (unit.shipment.sampleStatus === "Exception") {
        records.push({
          id: `${unit.id}-shipment-exception`,
          orderId: order.id,
          orderNumber: order.orderNumber,
          type: "Shipment exception",
          sampleStatus: order.sampleStatus,
          detail: `Sample shipment status: ${unit.shipment.sampleStatus}.`,
          unitLabel: unit.vendorLabel,
          sampleAmountLabel: order.grandTotalLabel,
        });
      }

      const partiallyRecorded = unit.lines.filter(
        (line) =>
          line.sampleFulfilledQuantity > 0 &&
          line.sampleFulfilledQuantity < line.quantity,
      );

      if (partiallyRecorded.length > 0) {
        records.push({
          id: `${unit.id}-partial-fulfilment`,
          orderId: order.id,
          orderNumber: order.orderNumber,
          type: "Partial fulfilment",
          sampleStatus: order.sampleStatus,
          detail: `${partiallyRecorded.length} sample line ${partiallyRecorded.length === 1 ? "is" : "are"} partially recorded.`,
          unitLabel: unit.vendorLabel,
          sampleAmountLabel: order.grandTotalLabel,
        });
      }
    }
  }

  return records;
}

export function findSampleOrder(
  snapshot: OrdersSnapshot,
  orderId: string,
): SampleOrder | undefined {
  return snapshot.orders.find((order) => order.id === orderId);
}
