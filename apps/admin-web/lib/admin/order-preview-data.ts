/**
 * Fictional order fixtures and display helpers for the Admin preview.
 * `OrderStateLabel` and `PaymentStateLabel` are unions derived from the
 * dashboard `OrderRow`, so both previews share the same documented labels.
 * `Order` and its nested readonly record types describe lines, prices,
 * payments, fulfilment units, shipments, events, and notes; optional data such
 * as a prior status is represented with an explicit unresolved union member.
 * `INITIAL_ORDERS` and the helpers feed the order listing and details views,
 * and are local sample data rather than backend records.
 */

import type { OrderRow as DashboardOrderRow } from "./dashboard-preview-data";

export type OrderStateLabel = DashboardOrderRow["fulfilmentStatus"];
export type PaymentStateLabel = DashboardOrderRow["paymentStatus"];

export type OrderLine = Readonly<{
  id: string;
  label: string;
  variantLabel: string;
  vendorLabel: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  currencyCode: string;
  statusLabel: OrderStateLabel;
}>;

export type CustomerSummary = Readonly<{
  reference: string;
  displayNameLabel: string;
  emailLabel: string;
}>;

export type DeliverySnapshot = Readonly<{
  reference: string;
  recipientLabel: string;
  lines: readonly string[];
  localityLabel: string;
  contactLabel: string;
}>;

export type PriceBreakdown = Readonly<{
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  shippingTotal: number;
  grandTotal: number;
  currencyCode: string;
  calculatedAtLabel: string;
}>;

export type PaymentRecord = Readonly<{
  id: string;
  providerLabel: string;
  providerReferenceLabel: string;
  statusLabel: PaymentStateLabel;
  amount: number;
  currencyCode: string;
  createdAtLabel: string;
}>;

export type FulfilmentUnitLine = Readonly<{
  id: string;
  orderLineId: string;
  quantity: number;
  statusLabel: OrderStateLabel;
}>;

export type FulfilmentUnit = Readonly<{
  id: string;
  vendorLabel: string;
  warehouseLabel: string;
  fulfilmentTypeLabel: string;
  statusLabel: OrderStateLabel;
  createdAtLabel: string;
  lines: readonly FulfilmentUnitLine[];
}>;

export type ShipmentEvent = Readonly<{
  id: string;
  milestoneLabel: string;
  description: string;
  sourceLabel: string;
  occurredAtLabel: string;
}>;

export type Shipment = Readonly<{
  id: string;
  fulfilmentUnitId: string;
  carrierLabel: string;
  trackingReference: string;
  statusLabel: OrderStateLabel;
  pickupScheduledLabel: string;
  estimatedDeliveryLabel: string;
  events: readonly ShipmentEvent[];
}>;

export type OrderEvent = Readonly<{
  id: string;
  fromStatusLabel: OrderStateLabel | "Not specified — DEC-021";
  toStatusLabel: OrderStateLabel;
  reasonLabel: string;
  actorLabel: string;
  occurredAtLabel: string;
}>;

export type InternalNote = Readonly<{
  id: string;
  authorLabel: string;
  body: string;
  createdAtLabel: string;
}>;

export type Order = Readonly<{
  id: string;
  orderNumber: string;
  placedAtLabel: string;
  placedAtSortKey: string;
  stateLabel: OrderStateLabel;
  paymentStateLabel: PaymentStateLabel;
  currencyCode: string;
  grandTotal: number;
  customer: CustomerSummary;
  deliverySnapshot: DeliverySnapshot;
  lines: readonly OrderLine[];
  priceBreakdown: PriceBreakdown;
  payments: readonly PaymentRecord[];
  fulfilmentUnits: readonly FulfilmentUnit[];
  shipments: readonly Shipment[];
  events: readonly OrderEvent[];
  internalNotes: readonly InternalNote[];
}>;

export const INITIAL_ORDERS: readonly Order[] = [
  {
    id: "FICT-ORD-001",
    orderNumber: "TO-PREVIEW-2026-0001",
    placedAtLabel: "28 Nov 2026, 09:12 preview time",
    placedAtSortKey: "2026-11-28T09:12:00Z",
    stateLabel: "Processing",
    paymentStateLabel: "Paid",
    currencyCode: "USD",
    grandTotal: 248,
    customer: {
      reference: "FICT-CUSTOMER-A",
      displayNameLabel: "Fictional Customer A",
      emailLabel: "fictional.customer.a@example.invalid",
    },
    deliverySnapshot: {
      reference: "FICT-DELIVERY-A",
      recipientLabel: "Fictional Customer A",
      lines: ["100 Preview Street", "Suite 4"],
      localityLabel: "Sample City, SS 10000",
      contactLabel: "+1 (000) 000-0000",
    },
    lines: [
      {
        id: "FICT-LINE-001-1",
        label: "Preview office chair",
        variantLabel: "Graphite / standard",
        vendorLabel: "Fictional Vendor A",
        quantity: 2,
        unitPrice: 98,
        lineTotal: 196,
        currencyCode: "USD",
        statusLabel: "Processing",
      },
      {
        id: "FICT-LINE-001-2",
        label: "Preview desk lamp",
        variantLabel: "Warm white",
        vendorLabel: "Fictional Vendor B",
        quantity: 1,
        unitPrice: 52,
        lineTotal: 52,
        currencyCode: "USD",
        statusLabel: "Processing",
      },
    ],
    priceBreakdown: {
      subtotal: 248,
      discountTotal: 0,
      taxTotal: 0,
      shippingTotal: 0,
      grandTotal: 248,
      currencyCode: "USD",
      calculatedAtLabel: "28 Nov 2026, 09:12 preview time",
    },
    payments: [
      {
        id: "FICT-PAY-001",
        providerLabel: "Fictional provider A",
        providerReferenceLabel: "FICT-PAYREF-0001",
        statusLabel: "Paid",
        amount: 248,
        currencyCode: "USD",
        createdAtLabel: "28 Nov 2026, 09:13 preview time",
      },
    ],
    fulfilmentUnits: [
      {
        id: "FICT-FU-001-1",
        vendorLabel: "Fictional Vendor A",
        warehouseLabel: "Fictional Warehouse 1",
        fulfilmentTypeLabel: "Vendor fulfilment (fictional)",
        statusLabel: "Processing",
        createdAtLabel: "28 Nov 2026, 09:14 preview time",
        lines: [
          {
            id: "FICT-FUL-001-1",
            orderLineId: "FICT-LINE-001-1",
            quantity: 2,
            statusLabel: "Processing",
          },
        ],
      },
      {
        id: "FICT-FU-001-2",
        vendorLabel: "Fictional Vendor B",
        warehouseLabel: "Fictional Warehouse 2",
        fulfilmentTypeLabel: "Warehouse fulfilment (fictional)",
        statusLabel: "Processing",
        createdAtLabel: "28 Nov 2026, 09:14 preview time",
        lines: [
          {
            id: "FICT-FUL-001-2",
            orderLineId: "FICT-LINE-001-2",
            quantity: 1,
            statusLabel: "Processing",
          },
        ],
      },
    ],
    shipments: [
      {
        id: "FICT-SHIP-001-1",
        fulfilmentUnitId: "FICT-FU-001-2",
        carrierLabel: "Fictional carrier A",
        trackingReference: "FICT-TRACK-0001",
        statusLabel: "Processing",
        pickupScheduledLabel: "Not scheduled in preview",
        estimatedDeliveryLabel: "02 Dec 2026 preview window",
        events: [
          {
            id: "FICT-SHIPEV-001-1",
            milestoneLabel: "Preview shipment created",
            description: "Local preview record only.",
            sourceLabel: "Local preview state",
            occurredAtLabel: "28 Nov 2026, 09:15 preview time",
          },
        ],
      },
    ],
    events: [
      {
        id: "FICT-EV-001-1",
        fromStatusLabel: "Not specified — DEC-021",
        toStatusLabel: "Processing",
        reasonLabel: "Fictional order creation specimen",
        actorLabel: "Local preview operator",
        occurredAtLabel: "28 Nov 2026, 09:12 preview time",
      },
      {
        id: "FICT-EV-001-2",
        fromStatusLabel: "Processing",
        toStatusLabel: "Processing",
        reasonLabel: "Fictional payment specimen",
        actorLabel: "Local preview operator",
        occurredAtLabel: "28 Nov 2026, 09:13 preview time",
      },
    ],
    internalNotes: [
      {
        id: "FICT-NOTE-001-1",
        authorLabel: "Local preview operator",
        body: "Fictional note specimen. No audit event was recorded.",
        createdAtLabel: "28 Nov 2026, 09:20 preview time",
      },
    ],
  },
  {
    id: "FICT-ORD-002",
    orderNumber: "TO-PREVIEW-2026-0002",
    placedAtLabel: "27 Nov 2026, 16:40 preview time",
    placedAtSortKey: "2026-11-27T16:40:00Z",
    stateLabel: "Shipped",
    paymentStateLabel: "Paid",
    currencyCode: "USD",
    grandTotal: 512,
    customer: {
      reference: "FICT-CUSTOMER-B",
      displayNameLabel: "Fictional Customer B",
      emailLabel: "fictional.customer.b@example.invalid",
    },
    deliverySnapshot: {
      reference: "FICT-DELIVERY-B",
      recipientLabel: "Fictional Customer B",
      lines: ["200 Preview Avenue"],
      localityLabel: "Sample Town, SS 20000",
      contactLabel: "+1 (000) 000-0001",
    },
    lines: [
      {
        id: "FICT-LINE-002-1",
        label: "Preview monitor",
        variantLabel: "27 inch",
        vendorLabel: "Fictional Vendor C",
        quantity: 1,
        unitPrice: 350,
        lineTotal: 350,
        currencyCode: "USD",
        statusLabel: "Shipped",
      },
      {
        id: "FICT-LINE-002-2",
        label: "Preview keyboard",
        variantLabel: "Compact",
        vendorLabel: "Fictional Vendor C",
        quantity: 1,
        unitPrice: 150,
        lineTotal: 150,
        currencyCode: "USD",
        statusLabel: "Shipped",
      },
    ],
    priceBreakdown: {
      subtotal: 500,
      discountTotal: 0,
      taxTotal: 0,
      shippingTotal: 12,
      grandTotal: 512,
      currencyCode: "USD",
      calculatedAtLabel: "27 Nov 2026, 16:40 preview time",
    },
    payments: [
      {
        id: "FICT-PAY-002",
        providerLabel: "Fictional provider B",
        providerReferenceLabel: "FICT-PAYREF-0002",
        statusLabel: "Paid",
        amount: 512,
        currencyCode: "USD",
        createdAtLabel: "27 Nov 2026, 16:41 preview time",
      },
    ],
    fulfilmentUnits: [
      {
        id: "FICT-FU-002-1",
        vendorLabel: "Fictional Vendor C",
        warehouseLabel: "Fictional Warehouse 1",
        fulfilmentTypeLabel: "Vendor fulfilment (fictional)",
        statusLabel: "Shipped",
        createdAtLabel: "27 Nov 2026, 16:42 preview time",
        lines: [
          {
            id: "FICT-FUL-002-1",
            orderLineId: "FICT-LINE-002-1",
            quantity: 1,
            statusLabel: "Shipped",
          },
          {
            id: "FICT-FUL-002-2",
            orderLineId: "FICT-LINE-002-2",
            quantity: 1,
            statusLabel: "Shipped",
          },
        ],
      },
    ],
    shipments: [
      {
        id: "FICT-SHIP-002-1",
        fulfilmentUnitId: "FICT-FU-002-1",
        carrierLabel: "Fictional carrier B",
        trackingReference: "FICT-TRACK-0002",
        statusLabel: "Shipped",
        pickupScheduledLabel: "28 Nov 2026 preview window",
        estimatedDeliveryLabel: "30 Nov 2026 preview window",
        events: [
          {
            id: "FICT-SHIPEV-002-1",
            milestoneLabel: "Preview shipment created",
            description: "Local preview record only.",
            sourceLabel: "Local preview state",
            occurredAtLabel: "27 Nov 2026, 16:42 preview time",
          },
          {
            id: "FICT-SHIPEV-002-2",
            milestoneLabel: "Preview dispatch recorded",
            description: "Illustrative event label only.",
            sourceLabel: "Local preview state",
            occurredAtLabel: "28 Nov 2026, 10:00 preview time",
          },
        ],
      },
    ],
    events: [
      {
        id: "FICT-EV-002-1",
        fromStatusLabel: "Not specified — DEC-021",
        toStatusLabel: "Processing",
        reasonLabel: "Fictional order creation specimen",
        actorLabel: "Local preview operator",
        occurredAtLabel: "27 Nov 2026, 16:40 preview time",
      },
      {
        id: "FICT-EV-002-2",
        fromStatusLabel: "Processing",
        toStatusLabel: "Shipped",
        reasonLabel: "Illustrative fictional workflow specimen",
        actorLabel: "Local preview operator",
        occurredAtLabel: "28 Nov 2026, 10:00 preview time",
      },
    ],
    internalNotes: [],
  },
  {
    id: "FICT-ORD-003",
    orderNumber: "TO-PREVIEW-2026-0003",
    placedAtLabel: "26 Nov 2026, 11:05 preview time",
    placedAtSortKey: "2026-11-26T11:05:00Z",
    stateLabel: "Delivered",
    paymentStateLabel: "Paid",
    currencyCode: "USD",
    grandTotal: 189.5,
    customer: {
      reference: "FICT-CUSTOMER-C",
      displayNameLabel: "Fictional Customer C",
      emailLabel: "fictional.customer.c@example.invalid",
    },
    deliverySnapshot: {
      reference: "FICT-DELIVERY-C",
      recipientLabel: "Fictional Customer C",
      lines: ["300 Preview Road", "Floor 2"],
      localityLabel: "Sample Borough, SS 30000",
      contactLabel: "+1 (000) 000-0002",
    },
    lines: [
      {
        id: "FICT-LINE-003-1",
        label: "Preview backpack",
        variantLabel: "Blue",
        vendorLabel: "Fictional Vendor D",
        quantity: 1,
        unitPrice: 120,
        lineTotal: 120,
        currencyCode: "USD",
        statusLabel: "Delivered",
      },
      {
        id: "FICT-LINE-003-2",
        label: "Preview notebook set",
        variantLabel: "A5",
        vendorLabel: "Fictional Vendor D",
        quantity: 1,
        unitPrice: 55,
        lineTotal: 55,
        currencyCode: "USD",
        statusLabel: "Delivered",
      },
    ],
    priceBreakdown: {
      subtotal: 175,
      discountTotal: 0,
      taxTotal: 14.5,
      shippingTotal: 0,
      grandTotal: 189.5,
      currencyCode: "USD",
      calculatedAtLabel: "26 Nov 2026, 11:05 preview time",
    },
    payments: [
      {
        id: "FICT-PAY-003",
        providerLabel: "Fictional provider A",
        providerReferenceLabel: "FICT-PAYREF-0003",
        statusLabel: "Paid",
        amount: 189.5,
        currencyCode: "USD",
        createdAtLabel: "26 Nov 2026, 11:06 preview time",
      },
    ],
    fulfilmentUnits: [
      {
        id: "FICT-FU-003-1",
        vendorLabel: "Fictional Vendor D",
        warehouseLabel: "Fictional Warehouse 2",
        fulfilmentTypeLabel: "Vendor fulfilment (fictional)",
        statusLabel: "Delivered",
        createdAtLabel: "26 Nov 2026, 11:07 preview time",
        lines: [
          {
            id: "FICT-FUL-003-1",
            orderLineId: "FICT-LINE-003-1",
            quantity: 1,
            statusLabel: "Delivered",
          },
          {
            id: "FICT-FUL-003-2",
            orderLineId: "FICT-LINE-003-2",
            quantity: 1,
            statusLabel: "Delivered",
          },
        ],
      },
    ],
    shipments: [
      {
        id: "FICT-SHIP-003-1",
        fulfilmentUnitId: "FICT-FU-003-1",
        carrierLabel: "Fictional carrier C",
        trackingReference: "FICT-TRACK-0003",
        statusLabel: "Delivered",
        pickupScheduledLabel: "26 Nov 2026 preview window",
        estimatedDeliveryLabel: "28 Nov 2026 preview window",
        events: [
          {
            id: "FICT-SHIPEV-003-1",
            milestoneLabel: "Preview delivery recorded",
            description: "Illustrative event label only.",
            sourceLabel: "Local preview state",
            occurredAtLabel: "28 Nov 2026, 14:10 preview time",
          },
        ],
      },
    ],
    events: [
      {
        id: "FICT-EV-003-1",
        fromStatusLabel: "Not specified — DEC-021",
        toStatusLabel: "Processing",
        reasonLabel: "Fictional order creation specimen",
        actorLabel: "Local preview operator",
        occurredAtLabel: "26 Nov 2026, 11:05 preview time",
      },
      {
        id: "FICT-EV-003-2",
        fromStatusLabel: "Shipped",
        toStatusLabel: "Delivered",
        reasonLabel: "Illustrative fictional workflow specimen",
        actorLabel: "Local preview operator",
        occurredAtLabel: "28 Nov 2026, 14:10 preview time",
      },
    ],
    internalNotes: [],
  },
  {
    id: "FICT-ORD-004",
    orderNumber: "TO-PREVIEW-2026-0004",
    placedAtLabel: "25 Nov 2026, 08:30 preview time",
    placedAtSortKey: "2026-11-25T08:30:00Z",
    stateLabel: "Cancelled",
    paymentStateLabel: "Refunded",
    currencyCode: "USD",
    grandTotal: 96,
    customer: {
      reference: "FICT-CUSTOMER-D",
      displayNameLabel: "Fictional Customer D",
      emailLabel: "fictional.customer.d@example.invalid",
    },
    deliverySnapshot: {
      reference: "FICT-DELIVERY-D",
      recipientLabel: "Fictional Customer D",
      lines: ["400 Preview Lane"],
      localityLabel: "Sample Village, SS 40000",
      contactLabel: "+1 (000) 000-0003",
    },
    lines: [
      {
        id: "FICT-LINE-004-1",
        label: "Preview water bottle",
        variantLabel: "Steel",
        vendorLabel: "Fictional Vendor E",
        quantity: 2,
        unitPrice: 48,
        lineTotal: 96,
        currencyCode: "USD",
        statusLabel: "Cancelled",
      },
    ],
    priceBreakdown: {
      subtotal: 96,
      discountTotal: 0,
      taxTotal: 0,
      shippingTotal: 0,
      grandTotal: 96,
      currencyCode: "USD",
      calculatedAtLabel: "25 Nov 2026, 08:30 preview time",
    },
    payments: [
      {
        id: "FICT-PAY-004",
        providerLabel: "Fictional provider B",
        providerReferenceLabel: "FICT-PAYREF-0004",
        statusLabel: "Refunded",
        amount: 96,
        currencyCode: "USD",
        createdAtLabel: "25 Nov 2026, 08:31 preview time",
      },
    ],
    fulfilmentUnits: [
      {
        id: "FICT-FU-004-1",
        vendorLabel: "Fictional Vendor E",
        warehouseLabel: "Fictional Warehouse 1",
        fulfilmentTypeLabel: "Warehouse fulfilment (fictional)",
        statusLabel: "Cancelled",
        createdAtLabel: "25 Nov 2026, 08:32 preview time",
        lines: [
          {
            id: "FICT-FUL-004-1",
            orderLineId: "FICT-LINE-004-1",
            quantity: 2,
            statusLabel: "Cancelled",
          },
        ],
      },
    ],
    shipments: [],
    events: [
      {
        id: "FICT-EV-004-1",
        fromStatusLabel: "Not specified — DEC-021",
        toStatusLabel: "Processing",
        reasonLabel: "Fictional order creation specimen",
        actorLabel: "Local preview operator",
        occurredAtLabel: "25 Nov 2026, 08:30 preview time",
      },
      {
        id: "FICT-EV-004-2",
        fromStatusLabel: "Processing",
        toStatusLabel: "Cancelled",
        reasonLabel: "Illustrative fictional workflow specimen",
        actorLabel: "Local preview operator",
        occurredAtLabel: "25 Nov 2026, 09:00 preview time",
      },
    ],
    internalNotes: [],
  },
  {
    id: "FICT-ORD-005",
    orderNumber: "TO-PREVIEW-2026-0005",
    placedAtLabel: "24 Nov 2026, 18:22 preview time",
    placedAtSortKey: "2026-11-24T18:22:00Z",
    stateLabel: "Processing",
    paymentStateLabel: "Pending",
    currencyCode: "USD",
    grandTotal: 340.25,
    customer: {
      reference: "FICT-CUSTOMER-E",
      displayNameLabel: "Fictional Customer E",
      emailLabel: "fictional.customer.e@example.invalid",
    },
    deliverySnapshot: {
      reference: "FICT-DELIVERY-E",
      recipientLabel: "Fictional Customer E",
      lines: ["500 Preview Court"],
      localityLabel: "Sample District, SS 50000",
      contactLabel: "+1 (000) 000-0004",
    },
    lines: [
      {
        id: "FICT-LINE-005-1",
        label: "Preview standing desk",
        variantLabel: "140 cm",
        vendorLabel: "Fictional Vendor F",
        quantity: 1,
        unitPrice: 225.25,
        lineTotal: 225.25,
        currencyCode: "USD",
        statusLabel: "Processing",
      },
      {
        id: "FICT-LINE-005-2",
        label: "Preview desk mat",
        variantLabel: "Large",
        vendorLabel: "Fictional Vendor G",
        quantity: 1,
        unitPrice: 115,
        lineTotal: 115,
        currencyCode: "USD",
        statusLabel: "Processing",
      },
    ],
    priceBreakdown: {
      subtotal: 340.25,
      discountTotal: 0,
      taxTotal: 0,
      shippingTotal: 0,
      grandTotal: 340.25,
      currencyCode: "USD",
      calculatedAtLabel: "24 Nov 2026, 18:22 preview time",
    },
    payments: [
      {
        id: "FICT-PAY-005",
        providerLabel: "Fictional provider C",
        providerReferenceLabel: "FICT-PAYREF-0005",
        statusLabel: "Pending",
        amount: 340.25,
        currencyCode: "USD",
        createdAtLabel: "24 Nov 2026, 18:23 preview time",
      },
    ],
    fulfilmentUnits: [
      {
        id: "FICT-FU-005-1",
        vendorLabel: "Fictional Vendor F",
        warehouseLabel: "Fictional Warehouse 1",
        fulfilmentTypeLabel: "Vendor fulfilment (fictional)",
        statusLabel: "Processing",
        createdAtLabel: "24 Nov 2026, 18:24 preview time",
        lines: [
          {
            id: "FICT-FUL-005-1",
            orderLineId: "FICT-LINE-005-1",
            quantity: 1,
            statusLabel: "Processing",
          },
        ],
      },
      {
        id: "FICT-FU-005-2",
        vendorLabel: "Fictional Vendor G",
        warehouseLabel: "Fictional Warehouse 2",
        fulfilmentTypeLabel: "Warehouse fulfilment (fictional)",
        statusLabel: "Processing",
        createdAtLabel: "24 Nov 2026, 18:24 preview time",
        lines: [
          {
            id: "FICT-FUL-005-2",
            orderLineId: "FICT-LINE-005-2",
            quantity: 1,
            statusLabel: "Processing",
          },
        ],
      },
    ],
    shipments: [],
    events: [
      {
        id: "FICT-EV-005-1",
        fromStatusLabel: "Not specified — DEC-021",
        toStatusLabel: "Processing",
        reasonLabel: "Fictional order creation specimen",
        actorLabel: "Local preview operator",
        occurredAtLabel: "24 Nov 2026, 18:22 preview time",
      },
    ],
    internalNotes: [],
  },
  {
    id: "FICT-ORD-006",
    orderNumber: "TO-PREVIEW-2026-0006",
    placedAtLabel: "23 Nov 2026, 13:48 preview time",
    placedAtSortKey: "2026-11-23T13:48:00Z",
    stateLabel: "Shipped",
    paymentStateLabel: "Paid",
    currencyCode: "USD",
    grandTotal: 72,
    customer: {
      reference: "FICT-CUSTOMER-F",
      displayNameLabel: "Fictional Customer F",
      emailLabel: "fictional.customer.f@example.invalid",
    },
    deliverySnapshot: {
      reference: "FICT-DELIVERY-F",
      recipientLabel: "Fictional Customer F",
      lines: ["600 Preview Way"],
      localityLabel: "Sample County, SS 60000",
      contactLabel: "+1 (000) 000-0005",
    },
    lines: [
      {
        id: "FICT-LINE-006-1",
        label: "Preview cable organiser",
        variantLabel: "Black",
        vendorLabel: "Fictional Vendor H",
        quantity: 3,
        unitPrice: 22,
        lineTotal: 66,
        currencyCode: "USD",
        statusLabel: "Shipped",
      },
    ],
    priceBreakdown: {
      subtotal: 66,
      discountTotal: 0,
      taxTotal: 0,
      shippingTotal: 6,
      grandTotal: 72,
      currencyCode: "USD",
      calculatedAtLabel: "23 Nov 2026, 13:48 preview time",
    },
    payments: [
      {
        id: "FICT-PAY-006",
        providerLabel: "Fictional provider A",
        providerReferenceLabel: "FICT-PAYREF-0006",
        statusLabel: "Paid",
        amount: 72,
        currencyCode: "USD",
        createdAtLabel: "23 Nov 2026, 13:49 preview time",
      },
    ],
    fulfilmentUnits: [
      {
        id: "FICT-FU-006-1",
        vendorLabel: "Fictional Vendor H",
        warehouseLabel: "Fictional Warehouse 2",
        fulfilmentTypeLabel: "Vendor fulfilment (fictional)",
        statusLabel: "Shipped",
        createdAtLabel: "23 Nov 2026, 13:50 preview time",
        lines: [
          {
            id: "FICT-FUL-006-1",
            orderLineId: "FICT-LINE-006-1",
            quantity: 3,
            statusLabel: "Shipped",
          },
        ],
      },
    ],
    shipments: [
      {
        id: "FICT-SHIP-006-1",
        fulfilmentUnitId: "FICT-FU-006-1",
        carrierLabel: "Fictional carrier A",
        trackingReference: "FICT-TRACK-0006",
        statusLabel: "Shipped",
        pickupScheduledLabel: "24 Nov 2026 preview window",
        estimatedDeliveryLabel: "26 Nov 2026 preview window",
        events: [
          {
            id: "FICT-SHIPEV-006-1",
            milestoneLabel: "Preview dispatch recorded",
            description: "Illustrative event label only.",
            sourceLabel: "Local preview state",
            occurredAtLabel: "24 Nov 2026, 09:30 preview time",
          },
        ],
      },
    ],
    events: [
      {
        id: "FICT-EV-006-1",
        fromStatusLabel: "Not specified — DEC-021",
        toStatusLabel: "Processing",
        reasonLabel: "Fictional order creation specimen",
        actorLabel: "Local preview operator",
        occurredAtLabel: "23 Nov 2026, 13:48 preview time",
      },
      {
        id: "FICT-EV-006-2",
        fromStatusLabel: "Processing",
        toStatusLabel: "Shipped",
        reasonLabel: "Illustrative fictional workflow specimen",
        actorLabel: "Local preview operator",
        occurredAtLabel: "24 Nov 2026, 09:30 preview time",
      },
    ],
    internalNotes: [],
  },
];

export const ORDER_STATE_OPTIONS: readonly OrderStateLabel[] = [
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export const PAYMENT_STATE_OPTIONS: readonly PaymentStateLabel[] = [
  "Paid",
  "Pending",
  "Refunded",
];

/**
 * FUNCTION: formatPreviewCurrency
 *
 * PURPOSE:
 * Formats a fictional order amount using the currency code recorded on the
 * preview record.
 *
 * INPUT:
 * - value: number; the amount to display.
 * - currencyCode: string; the ISO currency code passed to `Intl.NumberFormat`.
 *
 * HOW IT WORKS:
 * 1. Builds an `en-US` currency formatter with the supplied code.
 * 2. Formats the value without overriding decimal digits, so fractional sample
 *   amounts remain visible.
 *
 * OUTPUT:
 * A localized currency string such as `$248` or `$189.50`.
 *
 * USED IN:
 * `OrdersListing` and `OrderDetailsView` render line prices, line totals,
 * payment amounts, breakdown rows, and order grand totals with it.
 *
 * IMPORTANT NOTES:
 * The code comes from local fixture data and is not validated here; invalid
 * codes would be handled by `Intl` at runtime. No exchange-rate conversion is
 * performed.
 */
export function formatPreviewCurrency(
  value: number,
  currencyCode: string,
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
  }).format(value);
}

/**
 * FUNCTION: getOrderSplitSummary
 *
 * PURPOSE:
 * Summarizes how a fictional order is split across fulfilment units, vendors,
 * and warehouses for order tables and detail cards.
 *
 * INPUT:
 * - order: Order; the fictional order whose `fulfilmentUnits` are inspected.
 *
 * HOW IT WORKS:
 * 1. Reads the number of fulfilment units.
 * 2. Maps unit labels into `Set`s to count distinct vendors and warehouses.
 * 3. Returns an empty-split message when there are no units.
 * 4. Otherwise chooses singular or plural nouns and joins the three counts
 *    into a single human-readable label.
 *
 * OUTPUT:
 * A readonly object with `unitCount`, `vendorCount`, `warehouseCount`, and a
 * display `label`.
 *
 * USED IN:
 * `OrdersListing` renders the label in a column and a detail panel;
 * `OrderDetailsView` renders the same summary on the order detail page.
 *
 * IMPORTANT NOTES:
 * Distinctness is based purely on fixture label strings; no backend grouping,
 * inventory lookup, or business rule is applied.
 */
export function getOrderSplitSummary(order: Order): Readonly<{
  unitCount: number;
  vendorCount: number;
  warehouseCount: number;
  label: string;
}> {
  const unitCount = order.fulfilmentUnits.length;
  // Collects vendor labels so the set size yields a distinct-vendor count.
  const vendorCount = new Set(
    order.fulfilmentUnits.map((unit) => unit.vendorLabel),
  ).size;
  // Collects warehouse labels so the set size yields a distinct-warehouse count.
  const warehouseCount = new Set(
    order.fulfilmentUnits.map((unit) => unit.warehouseLabel),
  ).size;

  if (!unitCount) {
    return {
      unitCount,
      vendorCount,
      warehouseCount,
      label: "No fictional fulfilment units",
    };
  }

  const unitLabel = unitCount === 1 ? "unit" : "units";
  const vendorLabel = vendorCount === 1 ? "vendor" : "vendors";
  const warehouseLabel = warehouseCount === 1 ? "warehouse" : "warehouses";

  return {
    unitCount,
    vendorCount,
    warehouseCount,
    label: `${unitCount} fulfilment ${unitLabel} · ${vendorCount} ${vendorLabel} · ${warehouseCount} ${warehouseLabel}`,
  };
}
