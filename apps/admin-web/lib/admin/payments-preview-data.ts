/**
 * Fictional, static data for the Admin Payments overview preview.
 *
 * Every value in this file is local preview content. No value is an approved
 * payment, refund, commission, settlement, payout, tax or reconciliation rule.
 * Undefined values use placeholders only, and unresolved taxonomies use the
 * exact wording required by the unresolved decisions.
 */

export const PAYMENT_PREVIEW_TEXT = {
  title: "Payments",
  description:
    "Preview of planned TradeOrbit payment and finance capabilities.",
  bannerNotice:
    "PREVIEW ONLY · FICTIONAL DATA. No backend request is made. No payment, refund, payout, settlement, tax calculation, export or audit event occurs.",
  controlsNote:
    "Disabled placeholders only. No filter, finance action or status transition is wired.",
} as const;

export type OverviewCardRow = Readonly<{
  id: string;
  label: string;
  description: string;
  value: string;
}>;

export const OVERVIEW_CARDS: readonly OverviewCardRow[] = [
  {
    id: "payment-overview",
    label: "Payment overview",
    description: "Structure only; taxonomy pending DEC-021.",
    value: "TBD — DEC-021",
  },
  {
    id: "refund-overview",
    label: "Refund overview",
    description: "Structure only; no refund action.",
    value: "—",
  },
  {
    id: "vendor-payouts",
    label: "Vendor payouts",
    description: "Definitions pending DEC-006 and DEC-022.",
    value: "Decision required",
  },
  {
    id: "settlement-reconciliation",
    label: "Settlement and reconciliation",
    description: "No settlement or matching rule is approved.",
    value: "Decision required",
  },
];

export type StructureRow = Readonly<{
  id: string;
  area: string;
  structure: string;
  boundary: string;
}>;

export const STRUCTURE_ROWS: readonly StructureRow[] = [
  {
    id: "payment-overview-structure",
    area: "Payment overview",
    structure:
      "Shows the planned placement of hosted/tokenized payment flow information only.",
    boundary:
      "No provider, capture, retry, polling or transition control is present. Taxonomy: TBD — DEC-021.",
  },
  {
    id: "refund-overview-structure",
    area: "Refund overview",
    structure:
      "Shows the planned placement of full and partial refund information only.",
    boundary:
      "No refund action exists. Reason capture and taxonomy remain unresolved. Taxonomy: TBD — DEC-021.",
  },
  {
    id: "vendor-payouts-structure",
    area: "Vendor payouts",
    structure:
      "Shows the planned placement of payout statement and balance information only.",
    boundary:
      "Definitions pending DEC-006 and DEC-022. No payout value, approval or rejection is available.",
  },
  {
    id: "settlement-reconciliation-structure",
    area: "Settlement and reconciliation",
    structure:
      "Shows the planned placement of settlement snapshots and exception reporting only.",
    boundary:
      "Decision required. No settlement execution, matching, tolerance or export operation exists.",
  },
];

export type DecisionRow = Readonly<{
  id: string;
  decision: string;
  reference: string;
  value: string;
}>;

export const DECISION_ROWS: readonly DecisionRow[] = [
  {
    id: "dec-004",
    decision: "Payment provider, methods, COD policy and settlement capability",
    reference: "docs/requirements/SRS.md:607",
    value: "Decision required",
  },
  {
    id: "dec-006",
    decision:
      "Commission, settlement frequency, reserve/holdback and dispute policy",
    reference: "docs/requirements/SRS.md:609",
    value: "Decision required",
  },
  {
    id: "dec-021",
    decision: "Exact status taxonomy and transition rules",
    reference: "docs/requirements/SRS.md:624",
    value: "TBD — DEC-021",
  },
  {
    id: "dec-022",
    decision:
      "Tax source, commission examples and reconciliation matching rules",
    reference: "docs/requirements/SRS.md:625",
    value: "Decision required",
  },
];

export type RequirementRow = Readonly<{
  id: string;
  capability: string;
  reference: string;
  treatment: string;
}>;

export const REQUIREMENT_ROWS: readonly RequirementRow[] = [
  {
    id: "FR-PAY-001",
    capability: "Hosted or tokenized payment flow with no raw card data",
    reference: "docs/requirements/SRS.md:184",
    treatment: "Shown as structure only.",
  },
  {
    id: "FR-PAY-003",
    capability:
      "Authorization, capture, retries, failure handling and verified callbacks",
    reference: "docs/requirements/SRS.md:186",
    treatment: "Not implemented; taxonomy is unresolved.",
  },
  {
    id: "FR-PAY-004",
    capability: "Full and partial refunds with reasons and reconciliation",
    reference: "docs/requirements/SRS.md:187",
    treatment: "Shown as structure only; no refund action.",
  },
  {
    id: "FR-PAY-005",
    capability:
      "Ledger for customer payments, marketplace fees, vendor payables and adjustments",
    reference: "docs/requirements/SRS.md:188",
    treatment: "Referenced only; no ledger entry is created.",
  },
  {
    id: "FR-PAY-006",
    capability:
      "Commission deductions, settlement cycles, payout approval and reconciliation",
    reference: "docs/requirements/SRS.md:189",
    treatment: "Definitions pending DEC-006 and DEC-022.",
  },
  {
    id: "FR-PAY-007",
    capability:
      "Tax invoices, credit notes, receipts and downloadable statements",
    reference: "docs/requirements/SRS.md:190",
    treatment: "No document is generated.",
  },
  {
    id: "FR-PAY-009",
    capability: "Finance exports and exception reports",
    reference: "docs/requirements/SRS.md:192",
    treatment: "No export or download is available.",
  },
  {
    id: "BR-FIN-002",
    capability: "Immutable financial ledger with compensating corrections",
    reference: "docs/requirements/BUSINESS-RULES.md:187",
    treatment: "Displayed as a requirement reference only.",
  },
  {
    id: "BR-FIN-009",
    capability: "Verified and idempotent payment callbacks",
    reference: "docs/requirements/BUSINESS-RULES.md:194",
    treatment: "No webhook handler exists in this preview.",
  },
  {
    id: "AC-006-05",
    capability:
      "Refund record, ledger effect and reconciliation evidence preservation",
    reference: "docs/requirements/ACCEPTANCE-CRITERIA.md:91",
    treatment: "Shown as a planned acceptance outcome only.",
  },
  {
    id: "AC-008-03",
    capability: "Settlement decision record with actor and outcome",
    reference: "docs/requirements/ACCEPTANCE-CRITERIA.md:115",
    treatment: "No decision action is implemented.",
  },
];
