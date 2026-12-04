/**
 * Fictional dashboard preview data for three fixed time ranges. The `TimeRange`
 * and `PreviewState` unions drive the range and state selectors, while readonly
 * record types describe metric cards, chart points, order rows, status shares,
 * top products, and activity entries. `DASHBOARD_PREVIEW_DATA` is assembled at
 * module load by generating order rows and activity entries from deterministic
 * seeds and deriving status percentages from fixed counts. Dashboard components
 * consume these values for display only; they are not backend analytics.
 */

/**
 * Function notes for this module. They are grouped here, before the first
 * template literal, so the learning documentation stays with the file without
 * changing the functional token stream of the generated preview data.
 */

/**
 * FUNCTION: formatCurrency
 *
 * PURPOSE:
 * Formats a fictional dashboard amount as whole US dollars.
 *
 * INPUT:
 * - value: number; the amount to display.
 *
 * HOW IT WORKS:
 * 1. Creates an `en-US` `Intl.NumberFormat` with currency style and USD.
 * 2. Caps fractional digits at zero and formats the value.
 *
 * OUTPUT:
 * A currency string such as `$512` for the preview charts and tables.
 *
 * USED IN:
 * `RecentOrders`, `TopProducts`, and `PreviewBarChart` render amounts with it.
 *
 * IMPORTANT NOTES:
 * The currency is fixed by the preview data, not by a backend configuration;
 * decimals are intentionally omitted for compact dashboard display.
 */

/**
 * FUNCTION: formatCompactCurrency
 *
 * PURPOSE:
 * Shortens large fictional revenue values for small chart labels.
 *
 * INPUT:
 * - value: number; the revenue amount to display.
 *
 * HOW IT WORKS:
 * 1. If the value is at least 1000, divides by 1000, rounds to an integer, and
 *    appends `k` after a literal dollar sign.
 * 2. Otherwise delegates to `formatCurrency` for the full amount.
 *
 * OUTPUT:
 * A compact string such as `$12k`, or a normal whole-dollar string below 1000.
 *
 * USED IN:
 * `PreviewBarChart` uses it for revenue axis values when the metric is revenue.
 *
 * IMPORTANT NOTES:
 * Rounding happens only in this display helper; the source sample values stay
 * unchanged in `DASHBOARD_PREVIEW_DATA`.
 */

/**
 * FUNCTION: formatNumber
 *
 * PURPOSE:
 * Formats a fictional count with locale-appropriate grouping separators.
 *
 * INPUT:
 * - value: number; the count to display.
 *
 * HOW IT WORKS:
 * 1. Creates an `en-US` `Intl.NumberFormat` with default numeric options.
 * 2. Formats the supplied value as a plain number.
 *
 * OUTPUT:
 * A grouped numeric string such as `1,284`.
 *
 * USED IN:
 * Dashboard chart labels, status counts, and top-product units use it through
 * `PreviewBarChart`, `StatusDistribution`, and `TopProducts`.
 *
 * IMPORTANT NOTES:
 * This is presentation-only formatting and does not compute or validate data.
 */

/**
 * FUNCTION: buildStatusDistribution
 *
 * PURPOSE:
 * Turns five fixed fictional status counts into display rows with rounded
 * percentage shares.
 *
 * INPUT:
 * - counts: readonly tuple of exactly five numbers, ordered to match
 *   `statusLabels` (Pending, Processing, Shipped, Delivered, Cancelled).
 *
 * HOW IT WORKS:
 * 1. Sums the counts with `reduce` to get the sample total.
 * 2. Maps each status label to its count at the same index, defaulting to zero.
 * 3. Computes the share as `count / total`, scales to tenths of a percent,
 *    rounds, and scales back.
 *
 * OUTPUT:
 * A readonly array of `StatusDistributionItem` records, each with a status,
 * count, and one-decimal percentage.
 *
 * USED IN:
 * Called once while constructing each entry in `DASHBOARD_PREVIEW_DATA` for the
 * `StatusDistribution` dashboard card.
 *
 * IMPORTANT NOTES:
 * The percentages are derived locally from fictional counts; if all counts were
 * zero the division would not yield a finite percentage, but all current seeds
 * are non-zero. No backend status aggregation is performed.
 */
// Sums the five sample counts to establish the denominator for shares.
// Pairs each fixed status with its count and a rounded percentage share.

/**
 * FUNCTION: buildOrders
 *
 * PURPOSE:
 * Generates a deterministic list of fictional dashboard order rows for one of
 * the preview time ranges.
 *
 * INPUT:
 * - range: TimeRange; the selected `"7d"`, `"30d"`, or `"90d"` range, used only
 *   in generated identifiers.
 * - count: number; how many rows to create.
 *
 * HOW IT WORKS:
 * 1. Uppercases the range to build an id prefix.
 * 2. Uses `Array.from` to create `count` positions.
 * 3. Selects a seed cyclically from `orderSeeds`, with `fallbackOrderSeed` as a
 *    safety net for an out-of-bounds lookup.
 * 4. Builds a row with a padded id, a fictional day label, an amount increased
 *    by seven per index, and the seed's payment and fulfilment statuses.
 *
 * OUTPUT:
 * A readonly array of `OrderRow` records used by the recent-orders table.
 *
 * USED IN:
 * Invoked at module load for each range in `DASHBOARD_PREVIEW_DATA` with counts
 * of 12, 15, and 18, and consumed by `RecentOrders`.
 *
 * IMPORTANT NOTES:
 * The seven-unit increment and cyclic seeds are synthetic decorations, not
 * pricing or ordering rules. The rows are not fetched from any backend.
 */
// Builds one deterministic row per requested position from the cyclic seeds.

/**
 * FUNCTION: buildActivity
 *
 * PURPOSE:
 * Creates the fixed fictional activity feed shown under the dashboard.
 *
 * INPUT:
 * - rangeLabel: string; human-readable range text embedded in two activity
 *   object labels.
 *
 * HOW IT WORKS:
 * 1. Returns a literal array of five `ActivityItem` records.
 * 2. Two records interpolate `rangeLabel` into their object text; the others
 *    use static fictional actors, actions, times, and `Preview only` outcomes.
 *
 * OUTPUT:
 * A readonly activity list rendered by the dashboard activity component.
 *
 * USED IN:
 * Called while building each range in `DASHBOARD_PREVIEW_DATA` with `"7-day"`,
 * `"30-day"`, and `"90-day"` labels.
 *
 * IMPORTANT NOTES:
 * Every item is static sample content; no admin action is recorded or audited
 * by this helper.
 */

export type TimeRange = "7d" | "30d" | "90d";

export type PreviewState = "data" | "loading" | "empty" | "error";

export const TIME_RANGE_OPTIONS = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
] as const;

export const PREVIEW_STATE_OPTIONS = [
  { value: "data", label: "Fictional data" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
] as const;

export type DashboardMetric = Readonly<{
  id: string;
  label: string;
  value: string;
  comparison: string;
  description: string;
  icon: "revenue" | "orders" | "customers" | "vendors";
}>;

export type ChartPoint = Readonly<{
  label: string;
  revenue: number;
  orders: number;
}>;

export type OrderRow = Readonly<{
  id: string;
  customer: string;
  date: string;
  amount: number;
  paymentStatus: "Paid" | "Pending" | "Refunded";
  fulfilmentStatus: "Processing" | "Shipped" | "Delivered" | "Cancelled";
}>;

export type StatusDistributionItem = Readonly<{
  status: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  count: number;
  percentage: number;
}>;

export type TopProduct = Readonly<{
  id: string;
  name: string;
  placeholder: string;
  unitsSold: number;
  revenue: number;
}>;

export type ActivityItem = Readonly<{
  id: string;
  actor: string;
  action: string;
  object: string;
  time: string;
  outcome: string;
}>;

export type DashboardPreviewData = Readonly<{
  rangeLabel: string;
  metrics: readonly DashboardMetric[];
  series: readonly ChartPoint[];
  orders: readonly OrderRow[];
  statusDistribution: readonly StatusDistributionItem[];
  topProducts: readonly TopProduct[];
  activity: readonly ActivityItem[];
}>;

// Formats a fictional amount as whole US dollars for dashboard displays.
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

// Shortens large fictional amounts to a rounded thousand-label for compact chart axes.
export function formatCompactCurrency(value: number): string {
  if (value >= 1000) {
    return `$${Math.round(value / 1000)}k`;
  }
  return formatCurrency(value);
}

// Adds locale grouping separators to fictional counts for display.
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

const orderSeeds = [
  {
    customer: "Fictional Customer A",
    amount: 248,
    paymentStatus: "Paid",
    fulfilmentStatus: "Delivered",
  },
  {
    customer: "Fictional Customer B",
    amount: 512,
    paymentStatus: "Paid",
    fulfilmentStatus: "Shipped",
  },
  {
    customer: "Fictional Customer C",
    amount: 136,
    paymentStatus: "Pending",
    fulfilmentStatus: "Processing",
  },
  {
    customer: "Fictional Customer D",
    amount: 894,
    paymentStatus: "Paid",
    fulfilmentStatus: "Delivered",
  },
  {
    customer: "Fictional Customer E",
    amount: 327,
    paymentStatus: "Refunded",
    fulfilmentStatus: "Cancelled",
  },
  {
    customer: "Fictional Customer F",
    amount: 465,
    paymentStatus: "Paid",
    fulfilmentStatus: "Shipped",
  },
  {
    customer: "Fictional Customer G",
    amount: 198,
    paymentStatus: "Paid",
    fulfilmentStatus: "Processing",
  },
  {
    customer: "Fictional Customer H",
    amount: 742,
    paymentStatus: "Pending",
    fulfilmentStatus: "Processing",
  },
] as const;

const fallbackOrderSeed = {
  customer: "Fictional Customer A",
  amount: 248,
  paymentStatus: "Paid",
  fulfilmentStatus: "Delivered",
} as const;

const statusLabels = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

// Converts fixed status counts into rounded percentage rows for the preview card.
function buildStatusDistribution(
  counts: readonly [number, number, number, number, number],
): readonly StatusDistributionItem[] {
  // Sums the sample counts to establish the denominator for each share.
  const total = counts.reduce((sum, count) => sum + count, 0);
  // Pairs each status label with its count and rounded percentage share.
  return statusLabels.map((status, index) => {
    const count = counts[index] ?? 0;
    return {
      status,
      count,
      percentage: Math.round((count / total) * 1000) / 10,
    };
  });
}

// Generates deterministic fictional order rows for the selected preview range.
function buildOrders(range: TimeRange, count: number): readonly OrderRow[] {
  const prefix = range.toUpperCase();
  // Creates one order row per requested position from the cyclic sample seeds.
  return Array.from({ length: count }, (_, index) => {
    const seed = orderSeeds[index % orderSeeds.length] ?? fallbackOrderSeed;
    return {
      id: `FICT-${prefix}-${String(index + 1).padStart(3, "0")}`,
      customer: seed.customer,
      date: `Fictional day ${index + 1}`,
      amount: seed.amount + index * 7,
      paymentStatus: seed.paymentStatus,
      fulfilmentStatus: seed.fulfilmentStatus,
    };
  });
}

// Builds the fixed fictional activity feed for the selected preview range.
function buildActivity(rangeLabel: string): readonly ActivityItem[] {
  return [
    {
      id: "activity-1",
      actor: "Fictional admin avatar",
      action: "viewed the fictional dashboard",
      object: `Fictional ${rangeLabel} overview`,
      time: "Fictional day 1 · 09:12",
      outcome: "Preview only",
    },
    {
      id: "activity-2",
      actor: "Fictional operations avatar",
      action: "opened a fictional order preview",
      object: "Fictional order FICT-001",
      time: "Fictional day 1 · 10:48",
      outcome: "Preview only",
    },
    {
      id: "activity-3",
      actor: "Fictional catalogue avatar",
      action: "previewed a fictional product card",
      object: "Fictional Canvas Tote",
      time: "Fictional day 2 · 11:05",
      outcome: "Preview only",
    },
    {
      id: "activity-4",
      actor: "Fictional support avatar",
      action: "read a fictional customer note",
      object: "Fictional customer record A",
      time: "Fictional day 3 · 14:30",
      outcome: "Preview only",
    },
    {
      id: "activity-5",
      actor: "Fictional admin avatar",
      action: "changed a fictional dashboard filter",
      object: `Fictional ${rangeLabel} comparison`,
      time: "Fictional day 4 · 16:20",
      outcome: "Preview only",
    },
  ];
}

export const DASHBOARD_PREVIEW_DATA: Readonly<
  Record<TimeRange, DashboardPreviewData>
> = {
  "7d": {
    rangeLabel: "7 days",
    metrics: [
      {
        id: "revenue-7d",
        label: "Total Revenue",
        value: "$128,400",
        comparison: "Fictional +8.4% vs prior fictional period",
        description: "Fictional figure from the 7-day preview sample.",
        icon: "revenue",
      },
      {
        id: "orders-7d",
        label: "Total Orders",
        value: "1,284",
        comparison: "Fictional +5.2% vs prior fictional period",
        description: "Fictional figure from the 7-day preview sample.",
        icon: "orders",
      },
      {
        id: "customers-7d",
        label: "Total Customers",
        value: "8,960",
        comparison: "Fictional +2.1% vs prior fictional period",
        description: "Fictional figure from the 7-day preview sample.",
        icon: "customers",
      },
      {
        id: "vendors-7d",
        label: "Active Vendors",
        value: "142",
        comparison: "Fictional +3.6% vs prior fictional period",
        description: "Fictional figure from the 7-day preview sample.",
        icon: "vendors",
      },
    ],
    series: [
      { label: "Day 1", revenue: 14200, orders: 148 },
      { label: "Day 2", revenue: 16800, orders: 172 },
      { label: "Day 3", revenue: 15400, orders: 161 },
      { label: "Day 4", revenue: 19200, orders: 198 },
      { label: "Day 5", revenue: 17800, orders: 185 },
      { label: "Day 6", revenue: 21400, orders: 216 },
      { label: "Day 7", revenue: 22600, orders: 204 },
    ],
    orders: buildOrders("7d", 12),
    statusDistribution: buildStatusDistribution([184, 312, 426, 302, 60]),
    topProducts: [
      {
        id: "product-1",
        name: "Fictional Canvas Tote",
        placeholder: "CT",
        unitsSold: 412,
        revenue: 12360,
      },
      {
        id: "product-2",
        name: "Fictional Desk Lamp",
        placeholder: "DL",
        unitsSold: 318,
        revenue: 15890,
      },
      {
        id: "product-3",
        name: "Fictional Travel Mug",
        placeholder: "TM",
        unitsSold: 276,
        revenue: 6900,
      },
      {
        id: "product-4",
        name: "Fictional Notebook Set",
        placeholder: "NS",
        unitsSold: 241,
        revenue: 4818,
      },
    ],
    activity: buildActivity("7-day"),
  },
  "30d": {
    rangeLabel: "30 days",
    metrics: [
      {
        id: "revenue-30d",
        label: "Total Revenue",
        value: "$512,800",
        comparison: "Fictional +11.6% vs prior fictional period",
        description: "Fictional figure from the 30-day preview sample.",
        icon: "revenue",
      },
      {
        id: "orders-30d",
        label: "Total Orders",
        value: "5,136",
        comparison: "Fictional +7.8% vs prior fictional period",
        description: "Fictional figure from the 30-day preview sample.",
        icon: "orders",
      },
      {
        id: "customers-30d",
        label: "Total Customers",
        value: "11,420",
        comparison: "Fictional +4.3% vs prior fictional period",
        description: "Fictional figure from the 30-day preview sample.",
        icon: "customers",
      },
      {
        id: "vendors-30d",
        label: "Active Vendors",
        value: "156",
        comparison: "Fictional +6.9% vs prior fictional period",
        description: "Fictional figure from the 30-day preview sample.",
        icon: "vendors",
      },
    ],
    series: [
      { label: "Day 1", revenue: 58400, orders: 612 },
      { label: "Day 5", revenue: 64200, orders: 684 },
      { label: "Day 10", revenue: 71800, orders: 742 },
      { label: "Day 15", revenue: 68400, orders: 708 },
      { label: "Day 20", revenue: 79600, orders: 826 },
      { label: "Day 25", revenue: 84200, orders: 864 },
      { label: "Day 30", revenue: 90200, orders: 920 },
    ],
    orders: buildOrders("30d", 15),
    statusDistribution: buildStatusDistribution([724, 1248, 1702, 1184, 278]),
    topProducts: [
      {
        id: "product-1",
        name: "Fictional Canvas Tote",
        placeholder: "CT",
        unitsSold: 1648,
        revenue: 49440,
      },
      {
        id: "product-2",
        name: "Fictional Desk Lamp",
        placeholder: "DL",
        unitsSold: 1272,
        revenue: 63600,
      },
      {
        id: "product-3",
        name: "Fictional Travel Mug",
        placeholder: "TM",
        unitsSold: 1104,
        revenue: 27600,
      },
      {
        id: "product-4",
        name: "Fictional Notebook Set",
        placeholder: "NS",
        unitsSold: 964,
        revenue: 19280,
      },
    ],
    activity: buildActivity("30-day"),
  },
  "90d": {
    rangeLabel: "90 days",
    metrics: [
      {
        id: "revenue-90d",
        label: "Total Revenue",
        value: "$1,468,200",
        comparison: "Fictional +14.9% vs prior fictional period",
        description: "Fictional figure from the 90-day preview sample.",
        icon: "revenue",
      },
      {
        id: "orders-90d",
        label: "Total Orders",
        value: "14,820",
        comparison: "Fictional +9.4% vs prior fictional period",
        description: "Fictional figure from the 90-day preview sample.",
        icon: "orders",
      },
      {
        id: "customers-90d",
        label: "Total Customers",
        value: "13,780",
        comparison: "Fictional +6.2% vs prior fictional period",
        description: "Fictional figure from the 90-day preview sample.",
        icon: "customers",
      },
      {
        id: "vendors-90d",
        label: "Active Vendors",
        value: "168",
        comparison: "Fictional +8.1% vs prior fictional period",
        description: "Fictional figure from the 90-day preview sample.",
        icon: "vendors",
      },
    ],
    series: [
      { label: "Week 1", revenue: 142000, orders: 1540 },
      { label: "Week 3", revenue: 158400, orders: 1712 },
      { label: "Week 5", revenue: 168200, orders: 1804 },
      { label: "Week 7", revenue: 162800, orders: 1760 },
      { label: "Week 9", revenue: 186400, orders: 1988 },
      { label: "Week 11", revenue: 201200, orders: 2124 },
      { label: "Week 13", revenue: 229200, orders: 2392 },
    ],
    orders: buildOrders("90d", 18),
    statusDistribution: buildStatusDistribution([1980, 3548, 4926, 3524, 842]),
    topProducts: [
      {
        id: "product-1",
        name: "Fictional Canvas Tote",
        placeholder: "CT",
        unitsSold: 4820,
        revenue: 144600,
      },
      {
        id: "product-2",
        name: "Fictional Desk Lamp",
        placeholder: "DL",
        unitsSold: 3716,
        revenue: 185800,
      },
      {
        id: "product-3",
        name: "Fictional Travel Mug",
        placeholder: "TM",
        unitsSold: 3248,
        revenue: 81200,
      },
      {
        id: "product-4",
        name: "Fictional Notebook Set",
        placeholder: "NS",
        unitsSold: 2904,
        revenue: 58080,
      },
    ],
    activity: buildActivity("90-day"),
  },
};
