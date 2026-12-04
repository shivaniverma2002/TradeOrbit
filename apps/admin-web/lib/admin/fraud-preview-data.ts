/**
 * Fictional fraud and compliance specimen rows for the Admin preview.
 * `FraudPreviewRecord` is a readonly record with a source category label, a
 * description, and a review note; it intentionally omits account, payment,
 * order, and identity fields. `FraudComplianceQueuePage` consumes
 * `FRAUD_PREVIEW_RECORDS`. These rows are static samples, not backend detections,
 * and no detection rule or compliance decision is represented.
 */

export type FraudPreviewRecord = Readonly<{
  id: string;
  sourceCategory: string;
  description: string;
  reviewNote: string;
}>;

export const FRAUD_PREVIEW_RECORDS: readonly FraudPreviewRecord[] = [
  {
    id: "FICT-FRAUD-001",
    sourceCategory: "Login-related source category",
    description:
      "Fictional login-related specimen row. No account, session or identity details are shown.",
    reviewNote: "Static specimen only; no detection rule was applied.",
  },
  {
    id: "FICT-FRAUD-002",
    sourceCategory: "Payment-related source category",
    description:
      "Fictional payment-related specimen row. No payment reference, amount or provider data is shown.",
    reviewNote: "Static specimen only; no payment data is represented.",
  },
  {
    id: "FICT-FRAUD-003",
    sourceCategory: "Return-related source category",
    description:
      "Fictional return-related specimen row. No order, return or refund identifiers are shown.",
    reviewNote: "Static specimen only; no return rule was applied.",
  },
  {
    id: "FICT-FRAUD-004",
    sourceCategory: "Review-related source category",
    description:
      "Fictional review-related specimen row. No reviewer, rating or report details are shown.",
    reviewNote: "Static specimen only; no review decision is represented.",
  },
];
