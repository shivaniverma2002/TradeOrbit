"use client";

import { useState } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SelectField } from "@/components/common/SelectField";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextAreaField } from "@/components/common/TextAreaField";
import { useOrdersStore } from "@/lib/orders-store";
import type {
  OrderDecisionValues,
  OrdersFieldErrors,
  SampleOrder,
} from "@/lib/orders-types";
import { hasOrdersErrors, orderDecisionOptions } from "@/lib/orders-validation";

const decisionOptions = [
  { value: "", label: "Select a sample decision" },
  ...orderDecisionOptions,
];

const emptyValues: OrderDecisionValues = { decision: "", reason: "" };

export function OrderDecisionForm({ order }: Readonly<{ order: SampleOrder }>) {
  const { decideOrder } = useOrdersStore();
  const [values, setValues] = useState<OrderDecisionValues>(emptyValues);
  const [errors, setErrors] = useState<OrdersFieldErrors>({});
  const [success, setSuccess] = useState<string | null>(null);
  const decisionLocked = order.sampleStatus !== "Awaiting decision";
  const errorMessages = Object.values(errors).filter(
    (message): message is string => Boolean(message),
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (decisionLocked) {
      setErrors({
        decision: "This sample order already has a recorded preview decision.",
      });
      setSuccess(null);
      return;
    }

    const result = decideOrder({ orderId: order.id, values });
    setErrors(result.errors);

    if (!result.ok || hasOrdersErrors(result.errors)) {
      setSuccess(null);
      return;
    }

    setSuccess(
      "Sample decision recorded locally. One sample order decision event was appended.",
    );
    setValues(emptyValues);
  }

  return (
    <section
      aria-labelledby={`order-decision-title-${order.id}`}
      className="rounded-[1.75rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2
        id={`order-decision-title-${order.id}`}
        className="text-lg font-semibold text-ink-950"
      >
        Record sample order decision
      </h2>
      <p className="mt-1 text-sm leading-6 text-ink-500">
        Local preview only. No authoritative decision rule, deadline or backend
        transition is applied.
      </p>

      {decisionLocked ? (
        <div className="mt-4">
          <FormNotice tone="info" title="Decision already recorded">
            This sample order is no longer awaiting a preview decision.
          </FormNotice>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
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
          <FormNotice tone="success" title="Sample decision recorded">
            {success}
          </FormNotice>
        ) : null}

        <SelectField
          id={`order-decision-${order.id}`}
          label="Sample decision"
          value={values.decision}
          onChange={(event) => {
            const decision = event.target
              .value as OrderDecisionValues["decision"];
            setValues((current) => ({
              decision,
              reason: decision === "Reject" ? current.reason : "",
            }));
            setErrors({});
            setSuccess(null);
          }}
          error={errors.decision}
          options={decisionOptions}
          disabled={decisionLocked}
          hint="Accept continues the preview. Reject requires a short sample reason."
        />

        {values.decision === "Reject" ? (
          <TextAreaField
            id={`order-decision-reason-${order.id}`}
            label="Sample rejection reason"
            value={values.reason}
            onChange={(event) => {
              setValues((current) => ({
                ...current,
                reason: event.target.value,
              }));
              setErrors((current) => ({ ...current, reason: undefined }));
              setSuccess(null);
            }}
            error={errors.reason}
            maxLength={200}
            disabled={decisionLocked}
            hint="Required. Maximum 200 characters. Stored only in this browser session."
            placeholder="e.g. Sample capacity label"
          />
        ) : null}

        <SubmitButton
          label="Record sample decision"
          busyLabel="Recording sample decision"
          isBusy={false}
          disabled={decisionLocked}
        />
      </form>
    </section>
  );
}
