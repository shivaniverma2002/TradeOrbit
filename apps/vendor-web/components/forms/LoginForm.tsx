"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { PasswordField } from "@/components/common/PasswordField";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { hasErrors, validateLogin, type FieldErrors } from "@/lib/validation";

export function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "ready">("idle");
  const identifierRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateLogin({ identifier, password });
    setErrors(nextErrors);
    setStatus("idle");

    if (hasErrors(nextErrors)) {
      if (nextErrors.identifier) identifierRef.current?.focus();
      else passwordRef.current?.focus();
      return;
    }

    setStatus("ready");
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-labelledby="vendor-login-heading" className="space-y-5">
      <div>
        <h2 id="vendor-login-heading" className="text-xl font-semibold text-ink-950">
          Seller sign in
        </h2>
        <p className="mt-1 text-sm text-ink-500">Use the email or phone linked to your TradeOrbit account.</p>
      </div>

      {status === "ready" && (
        <FormNotice tone="success" title="Details validated locally">
          Authentication is not connected in this UI build. No session was created and no vendor access was granted.
        </FormNotice>
      )}

      <TextField
        ref={identifierRef}
        id="vendor-login-identifier"
        label="Email or phone"
        autoComplete="username"
        placeholder="you@example.com"
        value={identifier}
        onChange={(event) => {
          setIdentifier(event.target.value);
          setErrors((current) => ({ ...current, identifier: undefined }));
        }}
        error={errors.identifier}
      />
      <PasswordField
        id="vendor-login-password"
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          setErrors((current) => ({ ...current, password: undefined }));
        }}
        error={errors.password}
        hint="Privileged seller accounts require multi-factor authentication after sign-in."
      />

      <div className="flex items-center justify-end">
        <Link href="/forgot-password" className="text-sm font-semibold text-brand-700 transition hover:text-brand-900">
          Forgot password?
        </Link>
      </div>

      <SubmitButton label="Continue securely" busyLabel="Checking details..." isBusy={false} />

      <p className="text-center text-sm text-ink-500">
        New to TradeOrbit?{" "}
        <Link href="/register" className="font-semibold text-brand-700 transition hover:text-brand-900">
          Become a seller
        </Link>
      </p>
    </form>
  );
}
