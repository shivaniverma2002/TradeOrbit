"use client";

import { useState } from "react";
import { TextField } from "./TextField";

type PasswordFieldProps = Omit<React.ComponentProps<typeof TextField>, "type" | "trailing">;

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const inputId = props.id;

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          aria-controls={inputId}
          className="rounded-xl px-3 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-brand-200"
        >
          {visible ? "Hide" : "Show"}
        </button>
      }
    />
  );
}
