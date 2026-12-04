"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { PasswordField } from "@/components/common/PasswordField";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { validateRegistration, type FieldErrors } from "@/lib/validation";

export function RegistrationForm() {
  const router = useRouter();
  const [values, setValues] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    businessName: "",
    consentAccepted: false
  });
  const [errors, setErrors] = useState<FieldErrors>({});

  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const businessNameRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const fieldOrder = [
    "firstName",
    "lastName",
    "email",
    "phone",
    "password",
    "confirmPassword",
    "businessName",
    "consentAccepted"
  ] as const;

  const refs = {
    firstName: firstNameRef,
    lastName: lastNameRef,
    email: emailRef,
    phone: phoneRef,
    password: passwordRef,
    confirmPassword: confirmPasswordRef,
    businessName: businessNameRef,
    consentAccepted: consentRef
  };

  function update<K extends keyof typeof values>(field: K, value: (typeof values)[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);

    const firstInvalid = fieldOrder.find((field) => nextErrors[field]);
    if (firstInvalid) {
      refs[firstInvalid].current?.focus();
      return;
    }

    router.push("/onboarding/business");
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-labelledby="vendor-register-heading" className="space-y-5">
      <div>
        <h2 id="vendor-register-heading" className="text-xl font-semibold text-ink-950">
          Start your seller application
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Account details only. This preview validates locally, then opens business onboarding; nothing is saved or submitted.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          ref={firstNameRef}
          id="vendor-register-first-name"
          label="First name"
          autoComplete="given-name"
          value={values.firstName}
          onChange={(event) => update("firstName", event.target.value)}
          error={errors.firstName}
        />
        <TextField
          ref={lastNameRef}
          id="vendor-register-last-name"
          label="Last name"
          autoComplete="family-name"
          value={values.lastName}
          onChange={(event) => update("lastName", event.target.value)}
          error={errors.lastName}
        />
      </div>

      <TextField
        ref={emailRef}
        id="vendor-register-email"
        label="Email address"
        type="email"
        autoComplete="email"
        value={values.email}
        onChange={(event) => update("email", event.target.value)}
        error={errors.email}
      />
      <TextField
        ref={phoneRef}
        id="vendor-register-phone"
        label="Phone number"
        type="tel"
        autoComplete="tel"
        placeholder="+15551234567"
        value={values.phone}
        onChange={(event) => update("phone", event.target.value)}
        error={errors.phone}
        hint="Use digits only, optionally starting with +."
      />
      <TextField
        ref={businessNameRef}
        id="vendor-register-business"
        label="Business name"
        autoComplete="organization"
        value={values.businessName}
        onChange={(event) => update("businessName", event.target.value)}
        error={errors.businessName}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <PasswordField
          id="vendor-register-password"
          label="Password"
          autoComplete="new-password"
          value={values.password}
          onChange={(event) => update("password", event.target.value)}
          error={errors.password}
          hint="12 to 128 characters."
        />
        <PasswordField
          id="vendor-register-confirm-password"
          label="Confirm password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={(event) => update("confirmPassword", event.target.value)}
          error={errors.confirmPassword}
        />
      </div>

      <p id="vendor-register-legal-hint" className="text-xs leading-5 text-ink-500">
        The notices below are preview copy only. They are not approved legal terms and this form does not record consent.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <section
          id="vendor-register-terms"
          aria-labelledby="vendor-register-terms-heading"
          className="scroll-mt-24 rounded-2xl border border-ink-950/10 bg-white p-4"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Sample section</p>
          <h3 id="vendor-register-terms-heading" className="mt-2 text-sm font-semibold text-ink-950">
            Marketplace terms (sample)
          </h3>
          <p id="vendor-register-terms-summary" className="mt-2 text-xs leading-5 text-ink-500">
            Illustrative wording for the seller agreement. Approved terms must be published and linked before launch. No
            agreement is created by this preview.
          </p>
        </section>
        <section
          id="vendor-register-privacy"
          aria-labelledby="vendor-register-privacy-heading"
          className="scroll-mt-24 rounded-2xl border border-ink-950/10 bg-white p-4"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Sample section</p>
          <h3 id="vendor-register-privacy-heading" className="mt-2 text-sm font-semibold text-ink-950">
            Privacy notice (sample)
          </h3>
          <p id="vendor-register-privacy-summary" className="mt-2 text-xs leading-5 text-ink-500">
            Illustrative explanation of how seller information would be handled. This preview stores nothing and does not
            describe a live processing activity.
          </p>
        </section>
      </div>

      <div>
        <label htmlFor="vendor-register-consent" className="flex items-start gap-3 text-sm leading-6 text-ink-700">
          <input
            ref={consentRef}
            id="vendor-register-consent"
            type="checkbox"
            checked={values.consentAccepted}
            onChange={(event) => update("consentAccepted", event.target.checked)}
            aria-invalid={Boolean(errors.consentAccepted)}
            aria-describedby={
              errors.consentAccepted
                ? "vendor-register-legal-hint vendor-register-terms-summary vendor-register-privacy-summary vendor-register-consent-error"
                : "vendor-register-legal-hint vendor-register-terms-summary vendor-register-privacy-summary"
            }
            className="mt-1 size-4 rounded border-ink-950/20 text-brand-700 focus:ring-brand-300"
          />
          <span>
            I have reviewed the{" "}
            <a href="#vendor-register-terms" className="font-semibold text-brand-700 underline">
              sample Terms
            </a>{" "}
            and{" "}
            <a href="#vendor-register-privacy" className="font-semibold text-brand-700 underline">
              sample Privacy notice
            </a>
            , and I confirm I am authorized to submit this application.
          </span>
        </label>
        {errors.consentAccepted && (
          <p id="vendor-register-consent-error" className="mt-2 text-xs font-medium text-rose-700">
            {errors.consentAccepted}
          </p>
        )}
      </div>

      <SubmitButton label="Continue to onboarding" busyLabel="Checking details..." isBusy={false} />

      <p className="text-center text-sm text-ink-500">
        Already started?{" "}
        <Link href="/login" className="font-semibold text-brand-700 transition hover:text-brand-900">
          Sign in
        </Link>
      </p>
    </form>
  );
}
