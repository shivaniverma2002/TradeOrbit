"use client";

import { useState } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextAreaField } from "@/components/common/TextAreaField";
import { useOrdersStore } from "@/lib/orders-store";
import type {
  InternalNoteValues,
  OrdersFieldErrors,
  SampleOrder,
} from "@/lib/orders-types";
import { hasOrdersErrors } from "@/lib/orders-validation";

const emptyValues: InternalNoteValues = { body: "" };

export function InternalNoteForm({ order }: Readonly<{ order: SampleOrder }>) {
  const { addInternalNote } = useOrdersStore();
  const [values, setValues] = useState<InternalNoteValues>(emptyValues);
  const [errors, setErrors] = useState<OrdersFieldErrors>({});
  const [success, setSuccess] = useState<string | null>(null);
  const errorMessages = Object.values(errors).filter(
    (message): message is string => Boolean(message),
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = addInternalNote({ orderId: order.id, values });
    setErrors(result.errors);

    if (!result.ok || hasOrdersErrors(result.errors)) {
      setSuccess(null);
      return;
    }

    setSuccess(
      "Sample internal note added locally. One sample internal note event was appended.",
    );
    setValues(emptyValues);
  }

  return (
    <section
      aria-labelledby={`internal-note-title-${order.id}`}
      className="rounded-2xl border border-ink-950/5 bg-surface-50/60 p-4"
    >
      <h3
        id={`internal-note-title-${order.id}`}
        className="text-sm font-semibold text-ink-900"
      >
        Add sample internal note
      </h3>
      <p className="mt-1 text-xs leading-5 text-ink-500">
        Local preview only. No note service, backend record or persistence is
        connected.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        {errorMessages.length > 0 ? (
          <FormNotice tone="error" title="Sample validation failed">
            <ul className="list-disc space-y-1 pl-5">
              {errorMessages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </FormNotice>
        ) : null}

        {success ? (
          <FormNotice tone="success" title="Sample note recorded">
            {success}
          </FormNotice>
        ) : null}

        <TextAreaField
          id={`internal-note-body-${order.id}`}
          label="Sample note"
          value={values.body}
          onChange={(event) => {
            setValues({ body: event.target.value });
            setErrors({});
            setSuccess(null);
          }}
          error={errors.body}
          maxLength={500}
          hint="Trimmed, non-empty text. Maximum 500 characters. Stored only in this browser session."
          placeholder="e.g. Sample carrier follow-up label"
        />

        <SubmitButton
          label="Add sample note"
          busyLabel="Adding sample note"
          isBusy={false}
          className="sm:w-auto"
        />
      </form>
    </section>
  );
}
