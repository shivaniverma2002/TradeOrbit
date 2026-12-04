import type { ApplicationStatusPreview, VendorSnapshot } from "./vendor-types";

const SAMPLE_SALES_TOTAL = 128430;
const SAMPLE_ORDERS_TOTAL = 1248;
const SAMPLE_CATALOGUE_TOTAL = 5;
const SAMPLE_SALES_LABEL = `$${SAMPLE_SALES_TOTAL.toLocaleString("en-US")}`;
const SAMPLE_ORDERS_LABEL = SAMPLE_ORDERS_TOTAL.toLocaleString("en-US");
const SAMPLE_DAILY_SALES_THOUSANDS = [
  { id: "mon", label: "Mon", value: 14 },
  { id: "tue", label: "Tue", value: 18 },
  { id: "wed", label: "Wed", value: 16 },
  { id: "thu", label: "Thu", value: 23 },
  { id: "fri", label: "Fri", value: 25 },
  { id: "sat", label: "Sat", value: 18 },
  { id: "sun", label: "Sun", value: 14.43 }
] as const;

export const applicationStatusStates: ApplicationStatusPreview[] = [
  {
    key: "PENDING",
    label: "Pending",
    title: "Application submitted",
    summary: "Your details are queued for marketplace review. Vendor access remains inactive.",
    reasonLabel: "Sample recorded reason",
    reason: "Application queued for review. No marketplace decision was recorded by this preview.",
    points: [
      "Registration is complete but approval is pending.",
      "Business and KYC submissions are reviewed separately.",
      "You can return here to review the latest state once connected."
    ],
    notice: "No selling access is granted while the application is pending."
  },
  {
    key: "UNDER_REVIEW",
    label: "Under review",
    title: "Application under review",
    summary: "The application is being checked. Vendor access remains inactive until a decision is recorded.",
    reasonLabel: "Sample recorded reason",
    reason: "Review in progress. This sample state does not represent a completed approval or rejection.",
    points: [
      "Business and verification details are checked against marketplace requirements.",
      "The reviewer may request corrected information before a decision.",
      "No selling access is active during review."
    ],
    notice: "This is a UI state preview. No reviewer action was taken by this page."
  },
  {
    key: "APPROVED",
    label: "Approved",
    title: "Vendor approved",
    summary: "Marketplace approval is recorded. Seller tools follow backend role activation and MFA.",
    reasonLabel: "Sample recorded reason",
    reason: "Business and verification details met review requirements in this sample record.",
    points: [
      "Vendor-scoped roles can become effective after approval.",
      "Privileged seller access requires completed MFA enrollment.",
      "Continue to catalogue and order workflows when available."
    ],
    notice: "This is a UI state preview. No application was approved by this page."
  },
  {
    key: "REJECTED",
    label: "Rejected",
    title: "Changes requested",
    summary: "The reviewer requires corrected information before the application can continue.",
    reasonLabel: "Sample recorded reason",
    reason: "Business details need correction before review can continue in this sample record.",
    points: [
      "Review the guidance from marketplace operations.",
      "Update business or verification details as requested.",
      "Resubmit only after the information is accurate and complete."
    ],
    notice: "Rejection is not a suspension. It means review must be completed after changes."
  },
  {
    key: "SUSPENDED",
    label: "Suspended",
    title: "Vendor suspended",
    summary: "Seller access is temporarily restricted while the recorded review issue is addressed.",
    reasonLabel: "Sample recorded reason",
    reason: "Compliance review requires temporary access restrictions in this sample record.",
    points: [
      "Existing selling access is inactive during the suspension preview.",
      "Review the recorded guidance before requesting reactivation.",
      "Reactivation depends on a separate recorded decision."
    ],
    notice: "This is a UI state preview. No vendor account was suspended by this page."
  },
  {
    key: "REACTIVATED",
    label: "Reactivated",
    title: "Vendor reactivated",
    summary: "Seller access is restored after the recorded review condition is cleared.",
    reasonLabel: "Sample recorded reason",
    reason: "Required compliance review was completed in this sample record.",
    points: [
      "Vendor access can follow backend role activation after reactivation.",
      "Privileged seller actions still require MFA where applicable.",
      "Continue to catalogue and order workflows when available."
    ],
    notice: "This is a UI state preview. No vendor account was reactivated by this page."
  },
  {
    key: "TERMINATED",
    label: "Terminated",
    title: "Vendor terminated",
    summary: "Marketplace access has ended and seller tools are no longer available.",
    reasonLabel: "Sample recorded reason",
    reason: "Marketplace access was ended after review in this sample record.",
    points: [
      "Vendor-scoped seller functions are unavailable in this state.",
      "Any reinstatement requires a separate approved decision.",
      "Return to registration guidance only if marketplace operations allows a new application."
    ],
    notice: "This is a UI state preview. No vendor account was terminated by this page."
  }
];

export const sampleVendorSnapshot: VendorSnapshot = {
  workspaceName: "Northstar Home Goods",
  updatedAt: "Sample snapshot generated for UI preview",
  metrics: [
    {
      id: "sales",
      label: "Illustrative sales",
      value: SAMPLE_SALES_LABEL,
      caption: "Sample 30-day figure",
      trend: "up",
      trendLabel: "12.4% sample lift"
    },
    {
      id: "orders",
      label: "Sample orders",
      value: SAMPLE_ORDERS_LABEL,
      caption: "Illustrative fulfilment units",
      trend: "up",
      trendLabel: "8.1% sample lift"
    },
    {
      id: "returns",
      label: "Returns preview",
      value: "42",
      caption: "Illustrative return requests",
      trend: "down",
      trendLabel: "2.3% sample change"
    },
    {
      id: "payouts",
      label: "Payout preview",
      value: "$36,820",
      caption: "Sample settlement figure",
      trend: "flat",
      trendLabel: "No rate shown"
    }
  ],
  analyticsMetrics: [
    {
      id: "revenue-preview",
      label: "Revenue preview",
      value: SAMPLE_SALES_LABEL,
      caption: "Illustrative sample revenue",
      trend: "up",
      trendLabel: "12.4% sample lift"
    },
    {
      id: "commission-preview",
      label: "Commission preview",
      value: "$9,240",
      caption: "Sample value only; no rule applied",
      trend: "flat",
      trendLabel: "No rate shown"
    },
    {
      id: "conversion-preview",
      label: "Conversion preview",
      value: "3.8%",
      caption: "Illustrative sample conversion",
      trend: "up",
      trendLabel: "0.6% sample change"
    },
    {
      id: "catalogue-preview",
      label: "Catalogue preview",
      value: String(SAMPLE_CATALOGUE_TOTAL),
      caption: "Local sample catalogue entries",
      trend: "flat",
      trendLabel: "No rate shown"
    }
  ],
  orders: [
    {
      id: "SO-24091",
      customer: "Sample Customer A",
      itemCount: 3,
      total: "$284.00",
      status: "Ready to ship",
      statusTone: "brand",
      placedAt: "Today, 09:42"
    },
    {
      id: "SO-24090",
      customer: "Sample Customer B",
      itemCount: 1,
      total: "$96.50",
      status: "Processing",
      statusTone: "amber",
      placedAt: "Today, 08:17"
    },
    {
      id: "SO-24089",
      customer: "Sample Customer C",
      itemCount: 5,
      total: "$612.75",
      status: "Shipped",
      statusTone: "emerald",
      placedAt: "Yesterday, 16:05"
    },
    {
      id: "SO-24088",
      customer: "Sample Customer D",
      itemCount: 2,
      total: "$148.20",
      status: "Return requested",
      statusTone: "rose",
      placedAt: "Yesterday, 14:33"
    },
    {
      id: "SO-24087",
      customer: "Sample Customer E",
      itemCount: 4,
      total: "$399.00",
      status: "Processing",
      statusTone: "amber",
      placedAt: "Yesterday, 11:20"
    }
  ],
  attention: [
    {
      id: "catalogue",
      title: "1 sample listing marked for review",
      detail: "Illustrative catalogue queue for the dashboard preview.",
      level: "info"
    },
    {
      id: "returns",
      title: "1 illustrative return request",
      detail: "Displayed as sample data only; no return workflow is connected.",
      level: "warning"
    },
    {
      id: "finance",
      title: "1 sample settlement snapshot",
      detail: "Figures are illustrative and are not calculated by this preview.",
      level: "success"
    }
  ],
  analytics: SAMPLE_DAILY_SALES_THOUSANDS.map((point) => ({
    ...point,
    formattedValue: `$${point.value}k sample`
  })),
  channels: [
    {
      id: "storefront",
      channel: "Marketplace storefront",
      share: "58% sample",
      orders: "724 sample",
      trend: "up",
      trendLabel: "Illustrative lift"
    },
    {
      id: "repeat",
      channel: "Repeat customers",
      share: "24% sample",
      orders: "300 sample",
      trend: "flat",
      trendLabel: "No rate shown"
    },
    {
      id: "campaign",
      channel: "Sample campaign traffic",
      share: "12% sample",
      orders: "150 sample",
      trend: "up",
      trendLabel: "Illustrative lift"
    },
    {
      id: "other",
      channel: "Other sample sources",
      share: "6% sample",
      orders: "74 sample",
      trend: "down",
      trendLabel: "Illustrative change"
    }
  ],
  notifications: [
    {
      id: "note-1",
      title: "Sample order moved to processing",
      body: "Static preview item. No order event or real-time delivery is connected.",
      category: "Orders",
      time: "Sample · 12 min ago",
      read: false
    },
    {
      id: "note-2",
      title: "Sample listing review update",
      body: "Illustrative catalogue notification for the portal preview only.",
      category: "Catalogue",
      time: "Sample · 1 hr ago",
      read: false
    },
    {
      id: "note-3",
      title: "Sample settlement snapshot available",
      body: "This is not a payout notice and does not represent a calculated statement.",
      category: "Finance",
      time: "Sample · 3 hr ago",
      read: false
    },
    {
      id: "note-4",
      title: "Document expiry reminder",
      body: "Illustrative compliance reminder. No verification record is connected.",
      category: "Compliance",
      time: "Sample · Yesterday",
      read: true
    },
    {
      id: "note-5",
      title: "Sample stock threshold reached",
      body: "Static preview item. No inventory service or alert delivery is connected.",
      category: "Catalogue",
      time: "Sample · Yesterday",
      read: true
    }
  ],
  storeProfile: {
    displayName: "Northstar Home Goods",
    slug: "northstar-home-goods-sample",
    description: "Sample store description for storefront preview. Customer-facing copy is illustrative only.",
    supportEmail: "support@example.invalid",
    supportPhone: "Sample support line",
    logoLabel: "Sample logo placeholder",
    bannerLabel: "Sample banner placeholder"
  },
  storePolicies: [
    {
      id: "policy-shipping",
      title: "Shipping summary",
      summary: "Preview-only shipping information label.",
      versionLabel: "Sample v1",
      updatedLabel: "Sample · Today",
      body: "Sample policy text. Provider, timing and coverage values are not approved in this preview."
    },
    {
      id: "policy-returns",
      title: "Returns summary",
      summary: "Preview-only returns information label.",
      versionLabel: "Sample v1",
      updatedLabel: "Sample · Today",
      body: "Sample policy text. No return window, eligibility rule or refund workflow is represented."
    },
    {
      id: "policy-privacy",
      title: "Privacy summary",
      summary: "Preview-only privacy information label.",
      versionLabel: "Sample v1",
      updatedLabel: "Sample · Today",
      body: "Sample policy text. No jurisdiction-specific privacy claim is made in this interface preview."
    },
    {
      id: "policy-support",
      title: "Support summary",
      summary: "Preview-only support information label.",
      versionLabel: "Sample v1",
      updatedLabel: "Sample · Today",
      body: "Sample policy text. No service-level commitment or support entitlement is asserted."
    }
  ],
  businessHours: [
    { id: "hours-mon", day: "Monday", closed: false, opens: "09:00", closes: "17:00", timezoneLabel: "Sample local time label" },
    { id: "hours-tue", day: "Tuesday", closed: false, opens: "09:00", closes: "17:00", timezoneLabel: "Sample local time label" },
    { id: "hours-wed", day: "Wednesday", closed: false, opens: "09:00", closes: "17:00", timezoneLabel: "Sample local time label" },
    { id: "hours-thu", day: "Thursday", closed: false, opens: "09:00", closes: "17:00", timezoneLabel: "Sample local time label" },
    { id: "hours-fri", day: "Friday", closed: false, opens: "09:00", closes: "15:00", timezoneLabel: "Sample local time label" },
    { id: "hours-sat", day: "Saturday", closed: true, opens: "", closes: "", timezoneLabel: "Sample local time label" },
    { id: "hours-sun", day: "Sunday", closed: true, opens: "", closes: "", timezoneLabel: "Sample local time label" }
  ],
  bankReferencePreview: {
    maskedLabel: "•••• 4242 sample",
    providerTokenLabel: "sample_bank_ref_token",
    verificationLabel: "Sample verification pending",
    updatedLabel: "Sample only",
    acknowledged: false
  },
  products: [
    {
      id: "product-linen-throw",
      title: "Sample linen throw",
      sku: "SAMPLE-LINEN-01",
      category: "Sample home textiles",
      status: "Published",
      statusTone: "emerald",
      priceLabel: "48.00 sample price",
      stockLabel: "42 sample units",
      variantCount: 3,
      mediaCount: 4,
      updatedAtLabel: "Sample · Today",
      description: "Sample product description for catalogue preview only.",
      variants: [
        { id: "variant-sand", label: "Sand", sku: "SAMPLE-LINEN-01-SAND", priceLabel: "48.00 sample price", stockLabel: "18 sample units" },
        { id: "variant-sage", label: "Sage", sku: "SAMPLE-LINEN-01-SAGE", priceLabel: "48.00 sample price", stockLabel: "14 sample units" },
        { id: "variant-stone", label: "Stone", sku: "SAMPLE-LINEN-01-STONE", priceLabel: "48.00 sample price", stockLabel: "10 sample units" }
      ],
      mediaLabels: ["Sample image 1", "Sample image 2", "Sample image 3", "Sample image 4"],
      specificationsLabel: "Sample soft weave finish; sample machine-wash care label",
      barcodeLabel: "SAMPLE-BARCODE-LINEN-01",
      attributesLabel: "Sample colour: Sand; sample size: Standard",
      dimensionsLabel: "Sample 130 × 170 cm",
      weightLabel: "Sample 0.8 kg",
      videoLabel: "Sample product video label",
      documentLabel: "Sample product document label",
      shippingLabel: "Sample fulfilment preference"
    },
    {
      id: "product-ceramic-vase",
      title: "Sample ceramic vase",
      sku: "SAMPLE-CERAMIC-02",
      category: "Sample home decor",
      status: "Under review",
      statusTone: "amber",
      priceLabel: "36.00 sample price",
      stockLabel: "19 sample units",
      variantCount: 2,
      mediaCount: 3,
      updatedAtLabel: "Sample · Yesterday",
      description: "Sample product awaiting illustrative review; no moderation result is connected.",
      variants: [
        { id: "variant-small", label: "Small", sku: "SAMPLE-CERAMIC-02-S", priceLabel: "36.00 sample price", stockLabel: "9 sample units" },
        { id: "variant-large", label: "Large", sku: "SAMPLE-CERAMIC-02-L", priceLabel: "36.00 sample price", stockLabel: "10 sample units" }
      ],
      mediaLabels: ["Sample image 1", "Sample image 2", "Sample image 3"],
      specificationsLabel: "Sample glazed ceramic finish; sample hand-wash care label",
      barcodeLabel: "SAMPLE-BARCODE-CERAMIC-02",
      attributesLabel: "Sample colour: Cream; sample shape: Standard",
      dimensionsLabel: "Sample 18 × 18 × 24 cm",
      weightLabel: "Sample 1.2 kg",
      videoLabel: "Sample product video label",
      documentLabel: "Sample product document label",
      shippingLabel: "Sample fulfilment preference"
    },
    {
      id: "product-oak-tray",
      title: "Sample oak serving tray",
      sku: "SAMPLE-OAK-03",
      category: "Sample kitchen",
      status: "Draft",
      statusTone: "slate",
      priceLabel: "52.00 sample price",
      stockLabel: "8 sample units",
      variantCount: 1,
      mediaCount: 2,
      updatedAtLabel: "Sample · 2 days ago",
      description: "Sample draft product stored only in this browser session.",
      variants: [
        { id: "variant-natural", label: "Natural", sku: "SAMPLE-OAK-03-NAT", priceLabel: "52.00 sample price", stockLabel: "8 sample units" }
      ],
      mediaLabels: ["Sample image 1", "Sample image 2"],
      specificationsLabel: "Sample oak finish; sample wipe-clean care label",
      barcodeLabel: "SAMPLE-BARCODE-OAK-03",
      attributesLabel: "Sample colour: Natural; sample shape: Standard",
      dimensionsLabel: "Sample 40 × 25 × 3 cm",
      weightLabel: "Sample 1.5 kg",
      videoLabel: "Sample product video label",
      documentLabel: "Sample product document label",
      shippingLabel: "Sample fulfilment preference"
    },
    {
      id: "product-cotton-cushion",
      title: "Sample cotton cushion",
      sku: "SAMPLE-COTTON-04",
      category: "Sample home textiles",
      status: "Out of stock",
      statusTone: "rose",
      priceLabel: "24.00 sample price",
      stockLabel: "0 sample units",
      variantCount: 2,
      mediaCount: 2,
      updatedAtLabel: "Sample · 3 days ago",
      description: "Sample product showing an illustrative out-of-stock status.",
      variants: [
        { id: "variant-ivory", label: "Ivory", sku: "SAMPLE-COTTON-04-IV", priceLabel: "24.00 sample price", stockLabel: "0 sample units" },
        { id: "variant-charcoal", label: "Charcoal", sku: "SAMPLE-COTTON-04-CH", priceLabel: "24.00 sample price", stockLabel: "0 sample units" }
      ],
      mediaLabels: ["Sample image 1", "Sample image 2"],
      specificationsLabel: "Sample cotton cover; sample dry-clean care label",
      barcodeLabel: "SAMPLE-BARCODE-COTTON-04",
      attributesLabel: "Sample colour: Assorted; sample shape: Standard",
      dimensionsLabel: "Sample 45 × 45 cm",
      weightLabel: "Sample 0.4 kg",
      videoLabel: "Sample product video label",
      documentLabel: "Sample product document label",
      shippingLabel: "Sample fulfilment preference"
    },
    {
      id: "product-wool-runner",
      title: "Sample wool runner",
      sku: "SAMPLE-WOOL-05",
      category: "Sample rugs",
      status: "Rejected",
      statusTone: "rose",
      priceLabel: "88.00 sample price",
      stockLabel: "12 sample units",
      variantCount: 1,
      mediaCount: 1,
      updatedAtLabel: "Sample · Last week",
      description: "Sample product showing a rejected preview status; no review reason is invented.",
      variants: [
        { id: "variant-navy", label: "Navy", sku: "SAMPLE-WOOL-05-NVY", priceLabel: "88.00 sample price", stockLabel: "12 sample units" }
      ],
      mediaLabels: ["Sample image 1"],
      specificationsLabel: "Sample woven wool finish; sample spot-clean care label",
      barcodeLabel: "SAMPLE-BARCODE-WOOL-05",
      attributesLabel: "Sample colour: Navy; sample pattern: Runner",
      dimensionsLabel: "Sample 60 × 180 cm",
      weightLabel: "Sample 2.1 kg",
      videoLabel: "Sample product video label",
      documentLabel: "Sample product document label",
      shippingLabel: "Sample fulfilment preference"
    }
  ],
  importReports: [
    {
      id: "import-sample-report",
      fileName: "sample-products.csv",
      statusLabel: "Sample report only",
      totalRows: 24,
      validRows: 18,
      rejectedRows: 4,
      warningRows: 2,
      issues: [
        {
          id: "issue-1",
          row: 4,
          sku: "SAMPLE-ROW-04",
          issueType: "Required sample field",
          message: "Title is blank in this sample row.",
          suggestedAction: "Add a sample title before any real import is considered."
        },
        {
          id: "issue-2",
          row: 9,
          sku: "SAMPLE-ROW-09",
          issueType: "Sample identifier",
          message: "SKU contains characters not accepted by this sample view.",
          suggestedAction: "Use a simple sample SKU label."
        },
        {
          id: "issue-3",
          row: 15,
          sku: "SAMPLE-ROW-15",
          issueType: "Sample status",
          message: "Status vocabulary is not approved for this row.",
          suggestedAction: "Leave status blank until transition rules are approved."
        },
        {
          id: "issue-4",
          row: 21,
          sku: "SAMPLE-ROW-21",
          issueType: "Sample warning",
          message: "Variant label is missing from this sample row.",
          suggestedAction: "Add a sample variant label for review."
        },
        {
          id: "issue-5",
          row: 12,
          sku: "SAMPLE-ROW-12",
          issueType: "Required sample field",
          message: "Price value is missing from this sample row.",
          suggestedAction: "Add a non-negative sample price value for review."
        },
        {
          id: "issue-6",
          row: 18,
          sku: "SAMPLE-ROW-18",
          issueType: "Sample warning",
          message: "Image label is missing from this sample row.",
          suggestedAction: "Add a sample image label for review."
        }
      ]
    }
  ]
};
