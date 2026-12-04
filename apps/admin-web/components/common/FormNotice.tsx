import type { ReactNode } from "react";

/**
 * FUNCTION: FormNotice
 *
 * PURPOSE:
 * Displays a consistent inline feedback box for form status messages.
 *
 * INPUT:
 * - children: ReactNode — the message content, which may include links or paragraphs.
 * - tone?: "info" | "error" | "success" — selects the color styling; defaults to "info".
 * - title?: string — optional bold heading shown above the message.
 * The props object is typed as `Readonly`, so props are not mutated.
 *
 * HOW IT WORKS:
 * 1. Looks up border, background and text classes from the local `toneStyles` map.
 * 2. Renders a bordered box with those classes and a small font size.
 * 3. Shows the title in a semi-bold paragraph when present and applies top spacing to the message body.
 *
 * OUTPUT:
 * A `<div>` notice containing the optional title and the children.
 *
 * USED IN:
 * Authentication forms and category preview forms for informational, error and success feedback.
 *
 * IMPORTANT NOTES:
 * Presentational only; the component does not announce via a live region, so callers should place it where the surrounding form manages focus/readability.
 */
export function FormNotice({
  children,
  tone = "info",
  title,
}: Readonly<{
  children: ReactNode;
  tone?: "info" | "error" | "success";
  title?: string;
}>) {
  const toneStyles = {
    info: "border-steel-200 bg-steel-50 text-ink-700",
    error: "border-red-200 bg-red-50 text-red-800",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  } as const;

  return (
    <div
      className={`rounded-lg border px-3.5 py-2.5 text-[13px] leading-5 ${toneStyles[tone]}`}
    >
      {title && <p className="font-semibold">{title}</p>}
      <div className={title ? "mt-1" : undefined}>{children}</div>
    </div>
  );
}
