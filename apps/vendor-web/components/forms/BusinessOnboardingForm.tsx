"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { validateBusiness, type FieldErrors } from "@/lib/validation";

export function BusinessOnboardingForm() {
  const router = useRouter();
  const [values, setValues] = useState({
    legalName: "",
    country: "",
    businessType: "",
    registrationNumber: "",
    contactName: "",
    contactEmail: ""
  });
  const [errors, setErrors] = useState<FieldErrors>({});

  const legalNameRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLInputElement>(null);
  const businessTypeRef = useRef<HTMLSelectElement>(null);
  const registrationNumberRef = useRef<HTMLInputElement>(null);
  const contactNameRef = useRef<HTMLInputElement>(null);
  const contactEmailRef = useRef<HTMLInputElement>(null);

  function update(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateBusiness(values);
    setErrors(nextErrors);

    const focusOrder: Array<{ key: keyof typeof values; ref: RefObject<HTMLInputElement | HTMLSelectElement | null> }> = [
      { key: "legalName", ref: legalNameRef },
      { key: "country", ref: countryRef },
      { key: "businessType", ref: businessTypeRef },
      { key: "registrationNumber", ref: registrationNumberRef },
      { key: "contactName", ref: contactNameRef },
      { key: "contactEmail", ref: contactEmailRef }
    ];
    const firstInvalid = focusOrder.find((field) => nextErrors[field.key]);
    if (firstInvalid) {
      firstInvalid.ref.current?.focus();
      return;
    }

    router.push("/onboarding/kyc");
  }

  const selectClass =
    "mt-2 h-12 w-full rounded-2xl border border-ink-950/10 bg-white px-4 text-ink-950 shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100";

  return (
    <form noValidate onSubmit={handleSubmit} aria-labelledby="business-form-heading" className="space-y-5">
      <div>
        <h2 id="business-form-heading" className="text-xl font-semibold text-ink-950">
          Business information
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          This preview validates locally, then opens KYC; business details are not saved or submitted.
        </p>
      </div>

      <TextField
        ref={legalNameRef}
        id="business-legal-name"
        label="Registered legal name"
        value={values.legalName}
        onChange={(event) => update("legalName", event.target.value)}
        error={errors.legalName}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          ref={countryRef}
          id="business-country"
          label="Country of registration"
          value={values.country}
          onChange={(event) => update("country", event.target.value)}
          error={errors.country}
        />
        <div>
          <label htmlFor="business-type" className="block text-sm font-semibold text-ink-900">
            Business type
          </label>
          <select
            ref={businessTypeRef}
            id="business-type"
            value={values.businessType}
            onChange={(event) => update("businessType", event.target.value)}
            aria-invalid={Boolean(errors.businessType)}
            aria-describedby={errors.businessType ? "business-type-error" : undefined}
            className={selectClass}
          >
            <option value="">Select a type</option>
            <option value="SOLE_PROPRIETOR">Sole proprietor</option>
            <option value="PARTNERSHIP">Partnership</option>
            <option value="PRIVATE_COMPANY">Private company</option>
            <option value="PUBLIC_COMPANY">Public company</option>
            <option value="OTHER">Other</option>
          </select>
          {errors.businessType && (
            <p id="business-type-error" className="mt-2 text-xs font-medium text-rose-700">
              {errors.businessType}
            </p>
          )}
        </div>
      </div>
      <TextField
        ref={registrationNumberRef}
        id="business-registration-number"
        label="Registration number"
        value={values.registrationNumber}
        onChange={(event) => update("registrationNumber", event.target.value)}
        error={errors.registrationNumber}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          ref={contactNameRef}
          id="business-contact-name"
          label="Authorized contact"
          autoComplete="name"
          value={values.contactName}
          onChange={(event) => update("contactName", event.target.value)}
          error={errors.contactName}
        />
        <TextField
          ref={contactEmailRef}
          id="business-contact-email"
          label="Contact email"
          type="email"
          autoComplete="email"
          value={values.contactEmail}
          onChange={(event) => update("contactEmail", event.target.value)}
          error={errors.contactEmail}
        />
      </div>

      <SubmitButton label="Save and continue" busyLabel="Checking details..." isBusy={false} />
    </form>
  );
}
