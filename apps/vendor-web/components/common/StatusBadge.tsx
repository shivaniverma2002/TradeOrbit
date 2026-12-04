import type { ApplicationStatusKey } from "@/lib/vendor-types";

const styles: Record<ApplicationStatusKey, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  UNDER_REVIEW: "border-brand-200 bg-brand-50 text-brand-800",
  APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  REJECTED: "border-rose-200 bg-rose-50 text-rose-800",
  SUSPENDED: "border-rose-200 bg-rose-50 text-rose-800",
  REACTIVATED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  TERMINATED: "border-slate-200 bg-slate-50 text-slate-700"
};

const labels: Record<ApplicationStatusKey, string> = {
  PENDING: "Pending",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SUSPENDED: "Suspended",
  REACTIVATED: "Reactivated",
  TERMINATED: "Terminated"
};

export function StatusBadge({ status }: Readonly<{ status: ApplicationStatusKey }>) {
  return <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${styles[status]}`}>{labels[status]}</span>;
}
