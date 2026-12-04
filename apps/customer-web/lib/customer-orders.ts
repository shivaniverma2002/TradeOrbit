import type { CatalogPrice } from "./catalog/types";

export type SampleOrderItem = {
  productSlug: string;
  title: string;
  variantLabel: string;
  vendor: string;
  quantity: number;
  unitPrice: CatalogPrice;
  image: { src: string; alt: string };
};

export type SampleTimelineEvent = {
  id: string;
  label: string;
  occurredAt: string;
  description: string;
  source: string;
};

export type SampleShipment = {
  id: string;
  carrier: string;
  trackingNumber: string;
  statusLabel: string;
  estimatedDeliveryAt: string;
  events: SampleTimelineEvent[];
};

export type SampleInvoice = {
  number: string;
  issuedAt: string;
  statusLabel: string;
  total: CatalogPrice;
};

export type SampleOrder = {
  id: string;
  orderNumber: string;
  placedAt: string;
  statusLabel: string;
  paymentStatusLabel: string;
  items: SampleOrderItem[];
  totals: { subtotal: CatalogPrice; shipping: CatalogPrice; tax: CatalogPrice; total: CatalogPrice };
  deliveryAddress: string[];
  paymentSummary: string;
  statusEvents: SampleTimelineEvent[];
  shipments: SampleShipment[];
  invoice: SampleInvoice;
};

export type SampleReturnRecord = {
  id: string;
  returnNumber: string;
  orderId: string;
  orderNumber: string;
  productSlug: string;
  itemTitle: string;
  quantity: number;
  reason: string;
  comments: string;
  evidenceName?: string;
  requestedAt: string;
  statusLabel: string;
  trackingNote: string;
  resolutionLabel: string;
  events: SampleTimelineEvent[];
};

const usd = (amount: number): CatalogPrice => ({ amount, currency: "USD", locale: "en-US" });

export function formatSamplePrice(price: CatalogPrice): string {
  return new Intl.NumberFormat(price.locale, {
    style: "currency",
    currency: price.currency
  }).format(price.amount);
}

export const sampleOrders: SampleOrder[] = [
  {
    id: "sample-order-1048",
    orderNumber: "TO-2026-1048",
    placedAt: "2026-11-18",
    statusLabel: "In transit",
    paymentStatusLabel: "Paid",
    items: [
      {
        productSlug: "wireless-over-ear-headphones",
        title: "Wireless Over-Ear Headphones",
        variantLabel: "Midnight · Standard",
        vendor: "Orbit Digital",
        quantity: 1,
        unitPrice: usd(89),
        image: { src: "/images/product-headphones.svg", alt: "Illustration of over-ear headphones" }
      },
      {
        productSlug: "arc-desk-lamp",
        title: "Arc Desk Lamp",
        variantLabel: "Warm light · Standard",
        vendor: "Deskcraft",
        quantity: 1,
        unitPrice: usd(46),
        image: { src: "/images/product-lamp.svg", alt: "Illustration of an arc desk lamp" }
      }
    ],
    totals: { subtotal: usd(135), shipping: usd(8), tax: usd(11.45), total: usd(154.45) },
    deliveryAddress: ["Avery Customer", "100 Demo Lane, Suite 2", "Sample City, Demo State 00000", "Sample Country"],
    paymentSummary: "Sample card ending 4242 · authorized and captured in the demo",
    statusEvents: [
      {
        id: "event-1048-placed",
        label: "Order placed",
        occurredAt: "2026-11-18",
        description: "Sample order recorded in the customer account view.",
        source: "Demo order"
      },
      {
        id: "event-1048-paid",
        label: "Payment paid",
        occurredAt: "2026-11-18",
        description: "Sample payment status shown for this demonstration only.",
        source: "Demo payment"
      },
      {
        id: "event-1048-shipped",
        label: "Shipments handed over",
        occurredAt: "2026-11-20",
        description: "Two illustrative shipments were split in this parent order.",
        source: "Demo fulfilment"
      }
    ],
    shipments: [
      {
        id: "sample-shipment-1048-a",
        carrier: "Sample Carrier A",
        trackingNumber: "DMO1048401",
        statusLabel: "In transit",
        estimatedDeliveryAt: "2026-11-28",
        events: [
          {
            id: "ship-1048-a-created",
            label: "Label created",
            occurredAt: "2026-11-19",
            description: "Sample shipment label created for the headphones.",
            source: "Demo carrier"
          },
          {
            id: "ship-1048-a-picked-up",
            label: "Picked up",
            occurredAt: "2026-11-20",
            description: "Sample carrier collected the package.",
            source: "Demo carrier"
          },
          {
            id: "ship-1048-a-in-transit",
            label: "In transit",
            occurredAt: "2026-11-23",
            description: "Sample milestone recorded at a demonstration hub.",
            source: "Demo carrier"
          }
        ]
      },
      {
        id: "sample-shipment-1048-b",
        carrier: "Sample Carrier B",
        trackingNumber: "DMO1048402",
        statusLabel: "Processing",
        estimatedDeliveryAt: "2026-11-30",
        events: [
          {
            id: "ship-1048-b-created",
            label: "Label created",
            occurredAt: "2026-11-20",
            description: "Sample shipment label created for the desk lamp.",
            source: "Demo carrier"
          }
        ]
      }
    ],
    invoice: {
      number: "INV-TO-2026-1048",
      issuedAt: "2026-11-18",
      statusLabel: "Available",
      total: usd(154.45)
    }
  },
  {
    id: "sample-order-1032",
    orderNumber: "TO-2026-1032",
    placedAt: "2026-11-04",
    statusLabel: "Delivered",
    paymentStatusLabel: "Paid",
    items: [
      {
        productSlug: "compact-mirrorless-camera",
        title: "Compact Mirrorless Camera",
        variantLabel: "Body only · Standard",
        vendor: "Orbit Digital",
        quantity: 1,
        unitPrice: usd(640),
        image: { src: "/images/product-camera.svg", alt: "Illustration of a compact camera" }
      },
      {
        productSlug: "minimal-analog-watch",
        title: "Minimal Analog Watch",
        variantLabel: "Silver · Standard",
        vendor: "Meridian Goods",
        quantity: 1,
        unitPrice: usd(118),
        image: { src: "/images/product-watch.svg", alt: "Illustration of an analog watch" }
      }
    ],
    totals: { subtotal: usd(758), shipping: usd(12), tax: usd(64.43), total: usd(834.43) },
    deliveryAddress: ["Avery Customer", "200 Example Avenue", "Sample City, Demo State 00000", "Sample Country"],
    paymentSummary: "Sample card ending 4242 · authorized and captured in the demo",
    statusEvents: [
      {
        id: "event-1032-placed",
        label: "Order placed",
        occurredAt: "2026-11-04",
        description: "Sample order recorded in the customer account view.",
        source: "Demo order"
      },
      {
        id: "event-1032-shipped",
        label: "Shipment handed over",
        occurredAt: "2026-11-06",
        description: "One illustrative shipment was created for this order.",
        source: "Demo fulfilment"
      },
      {
        id: "event-1032-delivered",
        label: "Delivered",
        occurredAt: "2026-11-10",
        description: "Sample delivery confirmation recorded for the demonstration.",
        source: "Demo carrier"
      }
    ],
    shipments: [
      {
        id: "sample-shipment-1032-a",
        carrier: "Sample Carrier A",
        trackingNumber: "DMO1032401",
        statusLabel: "Delivered",
        estimatedDeliveryAt: "2026-11-10",
        events: [
          {
            id: "ship-1032-a-created",
            label: "Label created",
            occurredAt: "2026-11-05",
            description: "Sample shipment label created for the order.",
            source: "Demo carrier"
          },
          {
            id: "ship-1032-a-in-transit",
            label: "In transit",
            occurredAt: "2026-11-08",
            description: "Sample milestone recorded at a demonstration hub.",
            source: "Demo carrier"
          },
          {
            id: "ship-1032-a-delivered",
            label: "Delivered",
            occurredAt: "2026-11-10",
            description: "Sample delivery milestone recorded for this order.",
            source: "Demo carrier"
          }
        ]
      }
    ],
    invoice: {
      number: "INV-TO-2026-1032",
      issuedAt: "2026-11-04",
      statusLabel: "Available",
      total: usd(834.43)
    }
  },
  {
    id: "sample-order-1009",
    orderNumber: "TO-2026-1009",
    placedAt: "2026-10-27",
    statusLabel: "Processing",
    paymentStatusLabel: "Paid",
    items: [
      {
        productSlug: "everyday-court-sneakers",
        title: "Everyday Court Sneakers",
        variantLabel: "White · Size 9",
        vendor: "Court & Co.",
        quantity: 1,
        unitPrice: usd(64),
        image: { src: "/images/product-sneakers.svg", alt: "Illustration of court sneakers" }
      },
      {
        productSlug: "botanical-daily-serum",
        title: "Botanical Daily Serum",
        variantLabel: "30 ml · Standard",
        vendor: "Botanical Lab",
        quantity: 2,
        unitPrice: usd(28),
        image: { src: "/images/product-skincare.svg", alt: "Illustration of a skincare bottle" }
      }
    ],
    totals: { subtotal: usd(120), shipping: usd(0), tax: usd(10.2), total: usd(130.2) },
    deliveryAddress: ["Avery Customer", "100 Demo Lane, Suite 2", "Sample City, Demo State 00000", "Sample Country"],
    paymentSummary: "Sample card ending 4242 · authorized and captured in the demo",
    statusEvents: [
      {
        id: "event-1009-placed",
        label: "Order placed",
        occurredAt: "2026-10-27",
        description: "Sample order recorded in the customer account view.",
        source: "Demo order"
      },
      {
        id: "event-1009-processing",
        label: "Processing",
        occurredAt: "2026-10-28",
        description: "Illustrative preparation milestone recorded for this order.",
        source: "Demo fulfilment"
      }
    ],
    shipments: [
      {
        id: "sample-shipment-1009-a",
        carrier: "Sample Carrier B",
        trackingNumber: "DMO1009401",
        statusLabel: "Processing",
        estimatedDeliveryAt: "2026-11-29",
        events: [
          {
            id: "ship-1009-a-created",
            label: "Label created",
            occurredAt: "2026-10-29",
            description: "Sample shipment label created for the order.",
            source: "Demo carrier"
          }
        ]
      }
    ],
    invoice: {
      number: "INV-TO-2026-1009",
      issuedAt: "2026-10-27",
      statusLabel: "Available",
      total: usd(130.2)
    }
  }
];

export const sampleReturnRecords: SampleReturnRecord[] = [
  {
    id: "sample-return-0007",
    returnNumber: "RET-2026-0007",
    orderId: "sample-order-1032",
    orderNumber: "TO-2026-1032",
    productSlug: "compact-mirrorless-camera",
    itemTitle: "Compact Mirrorless Camera",
    quantity: 1,
    reason: "Sample item condition concern",
    comments: "Illustrative comment recorded for the return layout.",
    evidenceName: "sample-camera-note.txt",
    requestedAt: "2026-11-12",
    statusLabel: "Awaiting inspection",
    trackingNote: "Sample return pickup reference RETPICK-0007",
    resolutionLabel: "Refund review pending",
    events: [
      {
        id: "return-0007-requested",
        label: "Requested",
        occurredAt: "2026-11-12",
        description: "Sample return request captured in the account view.",
        source: "Demo return"
      },
      {
        id: "return-0007-approved",
        label: "Approved",
        occurredAt: "2026-11-13",
        description: "Illustrative approval milestone recorded for this sample return.",
        source: "Demo return"
      },
      {
        id: "return-0007-pickup",
        label: "Pickup scheduled",
        occurredAt: "2026-11-15",
        description: "Sample pickup reference added to the demonstration timeline.",
        source: "Demo carrier"
      }
    ]
  },
  {
    id: "sample-return-0004",
    returnNumber: "RET-2026-0004",
    orderId: "sample-order-1009",
    orderNumber: "TO-2026-1009",
    productSlug: "botanical-daily-serum",
    itemTitle: "Botanical Daily Serum",
    quantity: 1,
    reason: "Sample wrong-item report",
    comments: "Illustrative comments used to demonstrate a return detail view.",
    requestedAt: "2026-11-01",
    statusLabel: "Return received",
    trackingNote: "Sample return tracking reference RETTRACK-0004",
    resolutionLabel: "Exchange review pending",
    events: [
      {
        id: "return-0004-requested",
        label: "Requested",
        occurredAt: "2026-11-01",
        description: "Sample return request captured in the account view.",
        source: "Demo return"
      },
      {
        id: "return-0004-received",
        label: "Return received",
        occurredAt: "2026-11-05",
        description: "Illustrative receiving milestone recorded for this sample return.",
        source: "Demo warehouse"
      }
    ]
  }
];

export function getSampleOrders(): SampleOrder[] {
  return sampleOrders;
}

export function getSampleOrderById(id: string): SampleOrder | undefined {
  return sampleOrders.find((order) => order.id === id || order.orderNumber === id);
}

export function getSampleReturnRecords(): SampleReturnRecord[] {
  return sampleReturnRecords;
}

export function getSampleReturnById(id: string): SampleReturnRecord | undefined {
  return sampleReturnRecords.find(
    (record) => record.id === id || record.returnNumber.toLowerCase() === id.toLowerCase()
  );
}

export function getSampleReturnsForOrder(orderId: string): SampleReturnRecord[] {
  return sampleReturnRecords.filter((record) => record.orderId === orderId);
}
