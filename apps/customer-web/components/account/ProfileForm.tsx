"use client";

import { type FormEvent, useEffect, useId, useState } from "react";
import InlineFeedback from "@/components/common/InlineFeedback";
import { updateProfile, useCustomerState, type CustomerProfile } from "@/lib/customer-state";

type ProfileErrors = Partial<Record<keyof CustomerProfile, string>>;
type Feedback = { message: string; tone: "success" | "error" };

function validateProfile(profile: CustomerProfile): ProfileErrors {
  const errors: ProfileErrors = {};

  if (!profile.firstName.trim()) {
    errors.firstName = "Enter a sample first name.";
  }
  if (!profile.lastName.trim()) {
    errors.lastName = "Enter a sample last name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
    errors.email = "Enter a sample email address in a valid format.";
  }
  if (profile.phone.trim().replace(/[^\d]/g, "").length < 7) {
    errors.phone = "Enter a sample contact number with at least seven digits.";
  }

  return errors;
}

export default function ProfileForm() {
  const customerState = useCustomerState();
  const fieldId = useId();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<CustomerProfile>(customerState.profile);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    setForm(customerState.profile);
  }, [customerState.profile]);

  function updateField<K extends keyof CustomerProfile>(key: K, value: CustomerProfile[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function startEditing() {
    setForm(customerState.profile);
    setErrors({});
    setFeedback(null);
    setEditing(true);
  }

  function cancelEditing() {
    setForm(customerState.profile);
    setErrors({});
    setFeedback(null);
    setEditing(false);
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateProfile(form);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFeedback({ message: "Please correct the highlighted sample profile fields.", tone: "error" });
      return;
    }

    const message = updateProfile(form);
    const failed = message.startsWith("Please");

    setErrors({});
    setFeedback({ message, tone: failed ? "error" : "success" });
    if (!failed) {
      setEditing(false);
    }
  }

  if (!editing) {
    return (
      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">
              Sample profile
            </p>
            <h2 className="mt-2 text-xl font-semibold text-ink-950">
              {customerState.profile.firstName} {customerState.profile.lastName}
            </h2>
          </div>
          <button
            type="button"
            onClick={startEditing}
            className="min-h-11 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Edit sample profile
          </button>
        </div>

        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-ink-500">Email</dt>
            <dd className="mt-1 font-medium text-ink-900">{customerState.profile.email}</dd>
          </div>
          <div>
            <dt className="text-ink-500">Phone</dt>
            <dd className="mt-1 font-medium text-ink-900">{customerState.profile.phone}</dd>
          </div>
          <div>
            <dt className="text-ink-500">Communication preference</dt>
            <dd className="mt-1 font-medium text-ink-900">
              {customerState.profile.communicationOptIn ? "Sample updates enabled" : "Not enabled"}
            </dd>
          </div>
        </dl>

        {feedback ? (
          <div className="mt-6">
            <InlineFeedback tone={feedback.tone}>{feedback.message}</InlineFeedback>
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-ink-950">Edit sample profile</h2>
      <p className="mt-2 text-sm leading-6 text-ink-500">
        Changes stay in this visit only. No account API is called.
      </p>

      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={saveProfile} noValidate>
        <div className="grid gap-2">
          <label htmlFor={`${fieldId}-first-name`} className="text-sm font-semibold text-ink-800">
            First name
          </label>
          <input
            id={`${fieldId}-first-name`}
            value={form.firstName}
            onChange={(event) => updateField("firstName", event.target.value)}
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={errors.firstName ? `${fieldId}-first-name-error` : undefined}
            className="min-h-11 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
          />
          {errors.firstName ? (
            <p id={`${fieldId}-first-name-error`} className="text-xs font-medium text-red-700">
              {errors.firstName}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <label htmlFor={`${fieldId}-last-name`} className="text-sm font-semibold text-ink-800">
            Last name
          </label>
          <input
            id={`${fieldId}-last-name`}
            value={form.lastName}
            onChange={(event) => updateField("lastName", event.target.value)}
            aria-invalid={Boolean(errors.lastName)}
            aria-describedby={errors.lastName ? `${fieldId}-last-name-error` : undefined}
            className="min-h-11 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
          />
          {errors.lastName ? (
            <p id={`${fieldId}-last-name-error`} className="text-xs font-medium text-red-700">
              {errors.lastName}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <label htmlFor={`${fieldId}-email`} className="text-sm font-semibold text-ink-800">
            Email
          </label>
          <input
            id={`${fieldId}-email`}
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${fieldId}-email-error` : undefined}
            className="min-h-11 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
          />
          {errors.email ? (
            <p id={`${fieldId}-email-error`} className="text-xs font-medium text-red-700">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <label htmlFor={`${fieldId}-phone`} className="text-sm font-semibold text-ink-800">
            Contact number
          </label>
          <input
            id={`${fieldId}-phone`}
            type="tel"
            value={form.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${fieldId}-phone-error` : undefined}
            className="min-h-11 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
          />
          {errors.phone ? (
            <p id={`${fieldId}-phone-error`} className="text-xs font-medium text-red-700">
              {errors.phone}
            </p>
          ) : null}
        </div>

        <label className="flex min-h-11 items-center gap-3 sm:col-span-2">
          <input
            type="checkbox"
            checked={form.communicationOptIn}
            onChange={(event) => updateField("communicationOptIn", event.target.checked)}
            className="size-5 rounded border-ink-950/20 text-brand-600 focus-visible:ring-4 focus-visible:ring-brand-100"
          />
          <span className="text-sm text-ink-700">Enable sample account updates for this visit</span>
        </label>

        {feedback ? (
          <div className="sm:col-span-2">
            <InlineFeedback tone={feedback.tone}>{feedback.message}</InlineFeedback>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button
            type="submit"
            className="min-h-11 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Save sample profile
          </button>
          <button
            type="button"
            onClick={cancelEditing}
            className="min-h-11 rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
