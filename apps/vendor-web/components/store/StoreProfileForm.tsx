"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextAreaField } from "@/components/common/TextAreaField";
import { TextField } from "@/components/common/TextField";
import { useVendorStore } from "@/lib/vendor-store";
import type { StoreProfile } from "@/lib/vendor-types";
import { hasPortalErrors, validateStoreProfile } from "@/lib/vendor-validation";
import { StoreProfilePreview } from "./StoreProfilePreview";

export function StoreProfileForm() {
  const { snapshot, updateStoreProfile } = useVendorStore();
  const [values, setValues] = useState<StoreProfile>(snapshot.storeProfile);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [saved, setSaved] = useState(false);

  function setField(field: keyof StoreProfile, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setSaved(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateStoreProfile(values);
    setErrors(nextErrors);

    if (hasPortalErrors(nextErrors)) {
      setSaved(false);
      return;
    }

    updateStoreProfile({
      displayName: values.displayName.trim(),
      slug: values.slug.trim(),
      description: values.description.trim(),
      supportEmail: values.supportEmail.trim(),
      supportPhone: values.supportPhone.trim()
    });
    setSaved(true);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="space-y-5 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h2 className="text-lg font-semibold text-ink-950">Sample store details</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            Edits update this preview only. No storefront, account or approval workflow is connected.
          </p>
        </div>

        <TextField
          id="store-display-name"
          label="Sample store name"
          value={values.displayName}
          onChange={(event) => setField("displayName", event.target.value)}
          error={errors.displayName}
          hint="Illustrative customer-facing name"
        />
        <TextField
          id="store-slug"
          label="Sample URL label"
          value={values.slug}
          onChange={(event) => setField("slug", event.target.value)}
          error={errors.slug}
          hint="Lowercase letters, numbers and single hyphens only"
        />
        <TextAreaField
          id="store-description"
          label="Sample store description"
          value={values.description}
          onChange={(event) => setField("description", event.target.value)}
          error={errors.description}
          hint="Placeholder copy for interface review"
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="store-support-email"
            label="Sample support email"
            type="email"
            value={values.supportEmail}
            onChange={(event) => setField("supportEmail", event.target.value)}
            error={errors.supportEmail}
          />
          <TextField
            id="store-support-phone"
            label="Sample support phone label"
            value={values.supportPhone}
            onChange={(event) => setField("supportPhone", event.target.value)}
            error={errors.supportPhone}
          />
        </div>

        <div className="grid gap-3 rounded-2xl border border-surface-200 bg-surface-50 p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="font-semibold text-ink-900">Logo</p>
            <p className="mt-1 text-ink-500">{values.logoLabel}</p>
          </div>
          <div>
            <p className="font-semibold text-ink-900">Banner</p>
            <p className="mt-1 text-ink-500">{values.bannerLabel}</p>
          </div>
        </div>

        {saved ? (
          <FormNotice tone="success" title="Sample profile updated">
            The preview now reflects your local changes. Nothing was saved to a backend.
          </FormNotice>
        ) : null}

        <SubmitButton label="Save sample profile" busyLabel="Saving sample profile" isBusy={false} />
      </div>

      <StoreProfilePreview profile={values} />
    </form>
  );
}
