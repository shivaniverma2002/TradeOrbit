/**
 * Fictional, read-only Reports & Analytics preview data.
 *
 * These constants describe the planned report families and placeholder KPI
 * cards only. They do not define formulas, date rules, exports, permissions,
 * or any real reporting value.
 */

export const REPORT_PLACEHOLDER_VALUE = "—";
export const REPORT_UNRESOLVED_VALUE = "Decision required";

export const REPORT_DEFINITION_NOTE =
  "Metric definitions, formulas, date ranges and aggregation rules are not approved.";

export const REPORT_CONTROLS_NOTE =
  "Date and filter controls are disabled placeholders. No report generation runs.";

export const REPORT_EXPORT_NOTE =
  "FR-BI-007 is shown as information architecture only. No export or download exists.";

export type PreviewState =
  "data" | "loading" | "empty" | "error" | "permission";

export const PREVIEW_STATE_OPTIONS = [
  { value: "data", label: "Fictional data" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
  { value: "permission", label: "Permission denied" },
] as const;

export type ReportFamilyRow = Readonly<{
  id: string;
  reportFamily: string;
  sourceRequirement: string;
  definitionStatus: string;
}>;

export const REPORT_FAMILIES: readonly ReportFamilyRow[] = [
  {
    id: "fr-bi-001",
    reportFamily: "Sales, GMV, Net Revenue, Average Order Value, Conversion",
    sourceRequirement: "FR-BI-001 — docs/requirements/SRS.md:307",
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "fr-bi-002",
    reportFamily: "Vendor Sales, Commissions, Payouts, Returns, Scorecards",
    sourceRequirement: "FR-BI-002 — docs/requirements/SRS.md:308",
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "fr-bi-003",
    reportFamily: "Product Views, Sales, Conversion, Stock, Catalogue Quality",
    sourceRequirement: "FR-BI-003 — docs/requirements/SRS.md:309",
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "fr-bi-004",
    reportFamily: "Acquisition, Retention, Repeat Purchase, Cohorts",
    sourceRequirement: "FR-BI-004 — docs/requirements/SRS.md:310",
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "fr-bi-005",
    reportFamily: "Fulfilment, Cancellation, Delivery, Return Analytics",
    sourceRequirement: "FR-BI-005 — docs/requirements/SRS.md:311",
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "fr-bi-006",
    reportFamily: "Payment Success/Failure, Refund, Reconciliation, Tax",
    sourceRequirement: "FR-BI-006 — docs/requirements/SRS.md:312",
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "fr-bi-007",
    reportFamily: "Exportable Reports, Role-Based Access, Date/Filter Controls",
    sourceRequirement: "FR-BI-007 — docs/requirements/SRS.md:313",
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
];

export type PlaceholderKpi = Readonly<{
  id: string;
  label: string;
  value: string;
  definitionStatus: string;
}>;

export const PLACEHOLDER_KPIS: readonly PlaceholderKpi[] = [
  {
    id: "gmv",
    label: "Gross Merchandise Value (GMV)",
    value: REPORT_PLACEHOLDER_VALUE,
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "net-revenue",
    label: "Net Revenue",
    value: REPORT_PLACEHOLDER_VALUE,
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "average-order-value",
    label: "Average Order Value",
    value: REPORT_PLACEHOLDER_VALUE,
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "conversion",
    label: "Conversion",
    value: REPORT_PLACEHOLDER_VALUE,
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "commissions",
    label: "Vendor Commissions",
    value: REPORT_PLACEHOLDER_VALUE,
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "payouts",
    label: "Vendor Payouts",
    value: REPORT_PLACEHOLDER_VALUE,
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "refunds",
    label: "Refund Reporting",
    value: REPORT_PLACEHOLDER_VALUE,
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
  {
    id: "scorecards",
    label: "Vendor Scorecards",
    value: REPORT_PLACEHOLDER_VALUE,
    definitionStatus: REPORT_UNRESOLVED_VALUE,
  },
];
