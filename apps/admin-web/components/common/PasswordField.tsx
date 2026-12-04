"use client";

import { useState } from "react";
import { TextField } from "./TextField";

type PasswordFieldProps = Omit<
  React.ComponentProps<typeof TextField>,
  "type" | "trailing"
>;

/**
 * FUNCTION: PasswordField
 *
 * PURPOSE:
 * Wraps the reusable TextField with a password visibility toggle.
 *
 * INPUT:
 * - props: PasswordFieldProps — all TextField props except `type` and `trailing`, which this component controls internally.
 *
 * HOW IT WORKS:
 * 1. Keeps a local `visible` boolean that starts as `false`.
 * 2. Forwards all caller props to `TextField` and sets `type` to "text" when visible, otherwise "password".
 * 3. Supplies a `trailing` button whose label, aria-label and aria-pressed state reflect the current visibility.
 *
 * OUTPUT:
 * A TextField whose input can be toggled between masked and plain text.
 *
 * USED IN:
 * Authentication screens that need a password input with a Show/Hide control.
 *
 * IMPORTANT NOTES:
 * Client component because it holds local state; `aria-controls` links the toggle to the input id and `aria-pressed` exposes the toggle state to assistive technology. No password value is stored by this wrapper beyond the forwarded field state.
 */
export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          // Click callback and state updater together flip local visibility, changing the input type and button label.
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          aria-controls={props.id}
          className="rounded-md px-2.5 py-1.5 text-xs font-medium text-brand-700 transition hover:bg-steel-100"
        >
          {visible ? "Hide" : "Show"}
        </button>
      }
    />
  );
}
