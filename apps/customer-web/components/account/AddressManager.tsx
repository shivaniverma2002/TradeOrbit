"use client";

import { type FormEvent, useId, useState } from "react";
import InlineFeedback from "@/components/common/InlineFeedback";
import StatusBadge from "@/components/common/StatusBadge";
import {
  addAddress,
  deleteAddress,
  setDefaultAddress,
  updateAddress,
  useCustomerState,
  type CustomerAddressInput
} from "@/lib/customer-state";

type AddressErrors = Partial<Record<keyof CustomerAddressInput, string>>;
type Feedback = { message: string; tone: "success" | "error" };

const EMPTY_ADDRESS: CustomerAddressInput = {
  label: "",
  recipientName: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "",
  isDefault: false
};

const addressFields: Array<{
  key: Exclude<keyof CustomerAddressInput, "isDefault">;
  label: string;
  wide?: boolean;
}> = [
  { key: "label", label: "Address label" },
  { key: "recipientName", label: "Recipient name" },
  { key: "line1", label: "Address line 1", wide: true },
  { key: "line2", label: "Address line 2", wide: true },
  { key: "city", label: "City" },
  { key: "region", label: "State / region" },
  { key: "postalCode", label: "Postal code" },
  { key: "country", label: "Country" }
];

function validateAddress(input: CustomerAddressInput): AddressErrors {
  const errors: AddressErrors = {};

  for (const field of addressFields) {
    if (field.key !== "line2" && !input[field.key].trim()) {
      errors[field.key] = `${field.label} is required.`;
    }
  }

  return errors;
}

function toFeedback(message: string): Feedback {
  return {
    message,
    tone: message.startsWith("Please") || message.startsWith("This sample") ? "error" : "success"
  };
}

export default function AddressManager() {
  const customerState = useCustomerState();
  const fieldId = useId();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CustomerAddressInput>(EMPTY_ADDRESS);
  const [errors, setErrors] = useState<AddressErrors>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  function startAdd() {
    setEditingId(null);
    setForm({ ...EMPTY_ADDRESS, isDefault: customerState.addresses.length === 0 });
    setErrors({});
    setFeedback(null);
    setShowForm(true);
  }

  function startEdit(address: CustomerAddressInput & { id: string }) {
    setEditingId(address.id);
    setForm({
      label: address.label,
      recipientName: address.recipientName,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      region: address.region,
      postalCode: address.postalCode,
      country: address.country,
      isDefault: address.isDefault
    });
    setErrors({});
    setFeedback(null);
    setShowForm(true);
  }

  function cancelForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_ADDRESS);
    setErrors({});
  }

  function updateField<K extends keyof CustomerAddressInput>(key: K, value: CustomerAddressInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateAddress(form);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFeedback({
        message: "Please complete the required sample address fields.",
        tone: "error"
      });
      return;
    }

    const message = editingId ? updateAddress(editingId, form) : addAddress(form);
    const nextFeedback = toFeedback(message);

    setFeedback(nextFeedback);
    if (nextFeedback.tone === "success") {
      cancelForm();
    }
  }

  return (
    <div className="space-y-6">
      <InlineFeedback>
        Sample addresses are isolated in this visit. No address API, checkout, or persistent
        storage is connected.
      </InlineFeedback>

      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">
              Address management
            </p>
            <h2 className="mt-2 text-xl font-semibold text-ink-950">
              {customerState.addresses.length} sample address
              {customerState.addresses.length === 1 ? "" : "es"}
            </h2>
          </div>
          <button
            type="button"
            onClick={startAdd}
            className="min-h-11 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Add sample address
          </button>
        </div>

        {feedback ? (
          <div className="mt-5">
            <InlineFeedback tone={feedback.tone}>{feedback.message}</InlineFeedback>
          </div>
        ) : null}

        {showForm ? (
          <form className="mt-6 grid gap-4 border-t border-ink-950/5 pt-6 sm:grid-cols-2" onSubmit={saveAddress} noValidate>
            <h3 className="text-base font-semibold text-ink-950 sm:col-span-2">
              {editingId ? "Edit sample address" : "Add sample address"}
            </h3>
            {addressFields.map((field) => (
              <div
                key={field.key}
                className={`grid gap-2 ${field.wide ? "sm:col-span-2" : ""}`}
              >
                <label
                  htmlFor={`${fieldId}-${field.key}`}
                  className="text-sm font-semibold text-ink-800"
                >
                  {field.label}
                </label>
                <input
                  id={`${fieldId}-${field.key}`}
                  value={form[field.key]}
                  onChange={(event) => updateField(field.key, event.target.value)}
                  aria-invalid={Boolean(errors[field.key])}
                  aria-describedby={errors[field.key] ? `${fieldId}-${field.key}-error` : undefined}
                  className="min-h-11 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
                />
                {errors[field.key] ? (
                  <p
                    id={`${fieldId}-${field.key}-error`}
                    className="text-xs font-medium text-red-700"
                  >
                    {errors[field.key]}
                  </p>
                ) : null}
              </div>
            ))}

            <label className="flex min-h-11 items-center gap-3 sm:col-span-2">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(event) => updateField("isDefault", event.target.checked)}
                className="size-5 rounded border-ink-950/20 text-brand-600 focus-visible:ring-4 focus-visible:ring-brand-100"
              />
              <span className="text-sm text-ink-700">Use as default sample address</span>
            </label>

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                type="submit"
                className="min-h-11 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                {editingId ? "Save sample address" : "Add sample address"}
              </button>
              <button
                type="button"
                onClick={cancelForm}
                className="min-h-11 rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : null}
      </section>

      {customerState.addresses.length === 0 ? (
        <section className="rounded-[1.5rem] border border-dashed border-ink-950/10 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-ink-950">No sample addresses saved</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-ink-500">
            Add a demo address to see default-address management. Data is kept in this visit only.
          </p>
          <button
            type="button"
            onClick={startAdd}
            className="mt-6 min-h-11 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            Add the first sample address
          </button>
        </section>
      ) : (
        <section aria-labelledby="address-list-heading" className="grid gap-4 md:grid-cols-2">
          <h2 id="address-list-heading" className="sr-only">
            Saved sample addresses
          </h2>
          {customerState.addresses.map((address) => (
            <article
              key={address.id}
              className="flex h-full flex-col rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-ink-950">{address.label}</h3>
                {address.isDefault ? (
                  <StatusBadge tone="available">Default sample</StatusBadge>
                ) : null}
              </div>
              <address className="mt-4 flex-1 space-y-1 text-sm not-italic leading-6 text-ink-600">
                <p className="font-semibold text-ink-900">{address.recipientName}</p>
                <p>{address.line1}</p>
                {address.line2 ? <p>{address.line2}</p> : null}
                <p>
                  {address.city}, {address.region} {address.postalCode}
                </p>
                <p>{address.country}</p>
              </address>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(address)}
                  className="min-h-11 rounded-2xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setFeedback(toFeedback(deleteAddress(address.id)))}
                  className="min-h-11 rounded-2xl border border-ink-950/10 px-4 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
                >
                  Delete
                </button>
                <button
                  type="button"
                  disabled={address.isDefault}
                  onClick={() => setFeedback(toFeedback(setDefaultAddress(address.id)))}
                  className="min-h-11 rounded-2xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:bg-brand-200"
                >
                  {address.isDefault ? "Default" : "Set default"}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
