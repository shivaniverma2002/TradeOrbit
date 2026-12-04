import { forwardRef, type ReactNode } from "react";
import type { InputHTMLAttributes } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  trailing?: ReactNode;
};

/**
 * FUNCTION: TextField
 *
 * PURPOSE:
 * Provides a reusable labelled text input with optional hint, error message and trailing control.
 *
 * INPUT:
 * - id: string — links the label and helper text to the underlying input.
 * - label: string — visible field label.
 * - hint?: string — optional guidance shown while there is no error.
 * - error?: string — optional validation message shown in place of the hint.
 * - trailing?: ReactNode — optional control rendered at the right edge of the input.
 * - className?: string — extra input classes from `InputHTMLAttributes`.
 * - ...props: InputHTMLAttributes<HTMLInputElement> — any other native input props such as `value`, `onChange`, `type` and `placeholder`.
 * - ref: forwarded `HTMLInputElement` ref, allowing callers to focus or inspect the input.
 *
 * HOW IT WORKS:
 * 1. Builds `describedBy` from the hint and error element ids and passes it to `aria-describedby`.
 * 2. Renders a `<label htmlFor={id}>`, then the input with `aria-invalid` and error/trailing styling.
 * 3. Forwards all remaining props and the ref to the input so it behaves like a native control.
 * 4. Positions the `trailing` node absolutely inside the input area and adds right padding when present.
 * 5. Shows the hint only when there is no error, and shows the error paragraph when one exists.
 *
 * OUTPUT:
 * A labelled input group with accessible descriptions and optional helper/error/trailing UI.
 *
 * USED IN:
 * Authentication fields, `PasswordField` and `CategoryForm` text inputs.
 *
 * IMPORTANT NOTES:
 * Uses `forwardRef` with the `TextFieldProps` type intersection so consumers can pass native input props and obtain a DOM ref; validation content is supplied by the caller, not computed here.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    { id, label, hint, error, trailing, className = "", ...props },
    ref,
  ) {
    const describedBy =
      [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
      <div>
        <label htmlFor={id} className="admin-label">
          {label}
        </label>
        <div className="relative mt-1.5">
          <input
            ref={ref}
            id={id}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={`admin-control h-11 ${
              error ? "border-red-400" : ""
            } ${trailing ? "pr-20" : ""} ${className}`}
            {...props}
          />
          {trailing && (
            <div className="absolute inset-y-0 right-2 flex items-center">
              {trailing}
            </div>
          )}
        </div>
        {hint && !error && (
          <p
            id={`${id}-hint`}
            className="mt-1.5 text-xs leading-5 text-ink-500"
          >
            {hint}
          </p>
        )}
        {error && (
          <p
            id={`${id}-error`}
            className="mt-1.5 text-xs font-medium leading-5 text-red-700"
          >
            {error}
          </p>
        )}
      </div>
    );
  },
);
