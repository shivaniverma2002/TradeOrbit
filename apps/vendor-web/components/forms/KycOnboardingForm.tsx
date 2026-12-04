"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { validateKyc, type FieldErrors } from "@/lib/validation";

export function KycOnboardingForm() {
  const router = useRouter();
  const [values, setValues] = useState({
    taxId: "",
    documentType: "",
    documentNumber: "",
    documentCountry: "",
    representativeName: "",
    acceptsVerification: false
  });
  const [errors, setErrors] = useState<FieldErrors>({});

  const taxIdRef = useRef<HTMLInputElement>(null);
  const documentTypeRef = useRef<HTMLSelectElement>(null);
  const documentNumberRef = useRef<HTMLInputElement>(null);
  const documentCountryRef = useRef<HTMLInputElement>(null);
  const representativeNameRef = useRef<HTMLInputElement>(null);
  const acceptsVerificationRef = useRef<HTMLInputElement>(null);

  function updateText(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateKyc(values);
    setErrors(nextErrors);

    const focusOrder: Array<{ key: keyof typeof values; ref: RefObject<HTMLInputElement | HTMLSelectElement | null> }> = [
      { key: "taxId", ref: taxIdRef },
      { key: "documentType", ref: documentTypeRef },
      { key: "documentNumber", ref: documentNumberRef },
      { key: "documentCountry", ref: documentCountryRef },
      { key: "representativeName", ref: representativeNameRef },
      { key: "acceptsVerification", ref: acceptsVerificationRef }
    ];
    const firstInvalid = focusOrder.find((field) => nextErrors[field.key]);
    if (firstInvalid) {
      firstInvalid.ref.current?.focus();
      return;
    }

    router.push("/application-status");
  }

  const selectClass =
    "mt-2 h-12 w-full rounded-2xl border border-ink-950/10 bg-white px-4 text-ink-950 shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100";

  return (
    <form noValidate onSubmit={handleSubmit} aria-labelledby="kyc-form-heading" className="space-y-5">
      <div>
        <h2 id="kyc-form-heading" className="text-xl font-semibold text-ink-950">
          KYC and document submission
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          This preview validates locally, then opens application status; no KYC record is created.
        </p>
      </div>

      <TextField
        ref={taxIdRef}
        id="kyc-tax-id"
        label="Tax identification number"
        value={values.taxId}
        onChange={(event) => updateText("taxId", event.target.value)}
        error={errors.taxId}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="kyc-document-type" className="block text-sm font-semibold text-ink-900">
            Document type
          </label>
          <select
            ref={documentTypeRef}
            id="kyc-document-type"
            value={values.documentType}
            onChange={(event) => updateText("documentType", event.target.value)}
            aria-invalid={Boolean(errors.documentType)}
            aria-describedby={errors.documentType ? "kyc-document-type-error" : undefined}
            className={selectClass}
          >
            <option value="">Select a document</option>
            <option value="BUSINESS_REGISTRATION">Business registration</option>
            <option value="TAX_CERTIFICATE">Tax certificate</option>
            <option value="GOVERNMENT_ID">Government ID</option>
            <option value="ADDRESS_PROOF">Address proof</option>
          </select>
          {errors.documentType && (
            <p id="kyc-document-type-error" className="mt-2 text-xs font-medium text-rose-700">
              {errors.documentType}
            </p>
          )}
        </div>
        <TextField
          ref={documentNumberRef}
          id="kyc-document-number"
          label="Document number"
          value={values.documentNumber}
          onChange={(event) => updateText("documentNumber", event.target.value)}
          error={errors.documentNumber}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          ref={documentCountryRef}
          id="kyc-document-country"
          label="Issuing country"
          value={values.documentCountry}
          onChange={(event) => updateText("documentCountry", event.target.value)}
          error={errors.documentCountry}
        />
        <TextField
          ref={representativeNameRef}
          id="kyc-representative-name"
          label="Authorized representative"
          autoComplete="name"
          value={values.representativeName}
          onChange={(event) => updateText("representativeName", event.target.value)}
          error={errors.representativeName}
        />
      </div>

      <div>
        <label htmlFor="kyc-document-file" className="block text-sm font-semibold text-ink-900">
          Verification document (preview only)
        </label>
        <input
          id="kyc-document-file"
          type="file"
          disabled
          aria-describedby="kyc-document-file-hint"
          className="mt-2 w-full cursor-not-allowed rounded-2xl border border-dashed border-ink-950/20 bg-surface-50 px-4 py-5 text-sm text-ink-500 file:mr-4 file:rounded-xl file:border-0 file:bg-surface-200 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ink-600"
        />
        <p id="kyc-document-file-hint" className="mt-2 text-xs leading-5 text-ink-500">
          Preview only. This control is disabled and does not read, upload, store or scan documents. Enter document
          details above for local validation.
        </p>
      </div>

      <div>
        <label htmlFor="kyc-accepts-verification" className="flex items-start gap-3 text-sm leading-6 text-ink-700">
          <input
            ref={acceptsVerificationRef}
            id="kyc-accepts-verification"
            type="checkbox"
            checked={values.acceptsVerification}
            onChange={(event) => {
              setValues((current) => ({ ...current, acceptsVerification: event.target.checked }));
              setErrors((current) => ({ ...current, acceptsVerification: undefined }));
            }}
            aria-invalid={Boolean(errors.acceptsVerification)}
            aria-describedby={errors.acceptsVerification ? "kyc-accepts-verification-error" : undefined}
            className="mt-1 size-4 rounded border-ink-950/20 text-brand-700 focus:ring-brand-300"
          />
          <span>I confirm these details are accurate and authorize marketplace verification checks.</span>
        </label>
        {errors.acceptsVerification && (
          <p id="kyc-accepts-verification-error" className="mt-2 text-xs font-medium text-rose-700">
            {errors.acceptsVerification}
          </p>
        )}
      </div>

      <SubmitButton label="Submit for review" busyLabel="Checking details..." isBusy={false} />
      <Link href="/onboarding/business" className="block text-center text-sm font-semibold text-brand-700 transition hover:text-brand-900">
        Back to business information
      </Link>
    </form>
  );
}
