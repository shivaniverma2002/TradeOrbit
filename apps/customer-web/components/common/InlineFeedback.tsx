import type { ReactNode } from "react";

export type InlineFeedbackProps = {
  tone?: "info" | "success" | "error";
  children: ReactNode;
};

const toneClasses = {
  info: "border-brand-200 bg-brand-50 text-brand-900",
  success: "border-brand-200 bg-brand-50 text-brand-800",
  error: "border-ink-950/10 bg-surface-100 text-ink-900"
};

export default function InlineFeedback({ tone = "info", children }: InlineFeedbackProps) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-2xl border px-4 py-3 text-sm font-medium ${toneClasses[tone]}`}
    >
      {children}
    </p>
  );
}
