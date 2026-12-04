"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { hasErrors, validateForgotPassword, type FieldErrors } from "@/lib/validation";

export function ForgotPasswordForm() {
  const [identifier, setIdentifier] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "ready">("idle");
  const identifierRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateForgotPassword({ identifier });
    setErrors(nextErrors);
    setStatus("idle");

    if (hasErrors(nextErrors)) {
      identifierRef.current?.focus();
      return;
    }

    setStatus("ready");
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-labelledby="vendor-forgot-heading" className="space-y-5">
      <div>
        <h2 id="vendor-forgot-heading" className="text-xl font-semibold text-ink-950">
          Reset your password
        </h2>
        <p className="mt-1 text-sm text-ink-500">We will use your registered email or phone when recovery is connected.</p>
      </div>

      {status === "ready" && (
        <FormNotice tone="success" title="Details validated locally">
          Password recovery is not connected in this UI build. No message was sent and no account state changed.
        </FormNotice>
      )}

      <TextField
        ref={identifierRef}
        id="vendor-forgot-identifier"
        label="Email or phone"
        autoComplete="username"
        placeholder="you@example.com"
        value={identifier}
        onChange={(event) => {
          setIdentifier(event.target.value);
          setErrors((current) => ({ ...current, identifier: undefined }));
        }}
        error={errors.identifier}
        hint="Recovery responses are generic and do not reveal whether an account exists."
      />

      <SubmitButton label="Continue" busyLabel="Checking details..." isBusy={false} />

      <Link href="/login" className="block text-center text-sm font-semibold text-brand-700 transition hover:text-brand-900">
        Back to sign in
      </Link>
    </form>
  );
}
