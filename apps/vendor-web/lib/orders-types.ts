export type OrdersFieldErrors = Record<string, string | undefined>;

export type SampleOrderStatus = "Awaiting decision" | "Accepted" | "Rejected";

export type SampleDecision = "Accept" | "Reject";

export type SampleFulfilmentStatus =
  | "Pending"
  | "Picking"
  | "Packed"
  | "Dispatched"
  | "Partially fulfilled"
  | "Fulfilled";

export type SampleFulfilmentStage = "Pick" | "Pack" | "Dispatch";

export type SampleShipmentStatus =
  "Not created" | "Label ready" | "In transit" | "Delivered" | "Exception";

export type SampleOrderEventKind =
  | "Order placed"
  | "Order decision"
  | "Fulfilment stage"
  | "Partial fulfilment"
  | "Internal note";

export interface SampleOrderItem {
  id: string;
  orderId: string;
  title: string;
  sku: string;
  variantLabel: string;
  quantity: number;
  unitPriceLabel: string;
  lineTotalLabel: string;
}

export interface SampleFulfilmentUnitLine {
  id: string;
  unitId: string;
  orderLineId: string;
  title: string;
  sku: string;
  variantLabel: string;
  quantity: number;
  sampleFulfilledQuantity: number;
}

export interface SampleShipment {
  id: string;
  unitId: string;
  carrierLabel: string;
  trackingLabel: string;
  sampleStatus: SampleShipmentStatus;
  updatedAtLabel: string;
}

export interface SampleFulfilmentUnit {
  id: string;
  orderId: string;
  vendorLabel: string;
  warehouseLabel: string;
  fulfilmentTypeLabel: string;
  sampleStatus: SampleFulfilmentStatus;
  lines: SampleFulfilmentUnitLine[];
  shipment: SampleShipment;
}

export interface SampleOrderEvent {
  id: string;
  orderId: string;
  unitId?: string;
  kind: SampleOrderEventKind;
  summary: string;
  detail: string;
  actorLabel: string;
  occurredAtLabel: string;
}

export interface SampleInternalNote {
  id: string;
  orderId: string;
  body: string;
  authorLabel: string;
  createdAtLabel: string;
}

export interface SampleOrder {
  id: string;
  orderNumber: string;
  customerLabel: string;
  placedAtLabel: string;
  currencyCode: string;
  grandTotalLabel: string;
  paymentStateLabel: string;
  sampleStatus: SampleOrderStatus;
  sampleDecisionReason?: string;
  items: SampleOrderItem[];
  fulfilmentUnits: SampleFulfilmentUnit[];
  events: SampleOrderEvent[];
  internalNotes: SampleInternalNote[];
}

export interface OrdersSnapshot {
  workspaceLabel: string;
  notice: string;
  orders: SampleOrder[];
}

export interface OrderDecisionValues {
  decision: SampleDecision | "";
  reason: string;
}

export interface FulfilmentStageValues {
  stage: SampleFulfilmentStage | "";
}

export interface PartialFulfilmentValues {
  quantity: string;
}

export interface InternalNoteValues {
  body: string;
}

export interface OrderDecisionInput {
  orderId: string;
  values: OrderDecisionValues;
}

export interface FulfilmentStageInput {
  orderId: string;
  unitId: string;
  values: FulfilmentStageValues;
}

export interface PartialFulfilmentInput {
  orderId: string;
  unitId: string;
  lineId: string;
  values: PartialFulfilmentValues;
}

export interface InternalNoteInput {
  orderId: string;
  values: InternalNoteValues;
}

export interface ValidatedOrderDecision {
  errors: OrdersFieldErrors;
  decision?: SampleDecision;
  reason?: string;
}

export interface ValidatedFulfilmentStage {
  errors: OrdersFieldErrors;
  stage?: SampleFulfilmentStage;
}

export interface ValidatedPartialFulfilment {
  errors: OrdersFieldErrors;
  quantity?: number;
}

export interface ValidatedInternalNote {
  errors: OrdersFieldErrors;
  body?: string;
}

export interface OrdersActionResult {
  ok: boolean;
  errors: OrdersFieldErrors;
}
