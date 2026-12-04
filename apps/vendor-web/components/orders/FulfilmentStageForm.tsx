"use client";

import { useState } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SelectField } from "@/components/common/SelectField";
import { SubmitButton } from "@/components/common/SubmitButton";
import { useOrdersStore } from "@/lib/orders-store";
import type {
  FulfilmentStageValues,
  OrdersFieldErrors,
  SampleFulfilmentUnit,
  SampleOrder,
} from "@/lib/orders-types";
import {
  fulfilmentStageOptions,
  hasOrdersErrors,
} from "@/lib/orders-validation";

const stageOptions = [
  { value: "", label: "Select a sample stage" },
  ...fulfilmentStageOptions,
];

const emptyValues: FulfilmentStageValues = { stage: "" };

export function FulfilmentStageForm({
  order,
  unit,
}: Readonly<{ order: SampleOrder; unit: SampleFulfilmentUnit }>) {
  const { updateFulfilmentStage } = useOrdersStore();
  const [values, setValues] = useState<FulfilmentStageValues>(emptyValues);
  const [errors, setErrors] = useState<OrdersFieldErrors>({});
  const [success, setSuccess] = useState<string | null>(null);
  const stageLocked = order.sampleStatus === "Rejected";
  const errorMessages = Object.values(errors).filter(
    (message): message is string => Boolean(message),
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = updateFulfilmentStage({
      orderId: order.id,
      unitId: unit.id,
      values,
    });
    setErrors(result.errors);

    if (!result.ok || hasOrdersErrors(result.errors)) {
      setSuccess(null);
      return;
    }

    setSuccess(
      `Sample ${values.stage?.toLowerCase()} milestone recorded locally. One sample fulfilment stage event was appended.`,
    );
    setValues(emptyValues);
  }

  return (
    <section
      aria-labelledby={`fulfilment-stage-title-${unit.id}`}
      className="rounded-2xl border border-ink-950/5 bg-white p-4"
    >
      <h4
        id={`fulfilment-stage-title-${unit.id}`}
        className="text-sm font-semibold text-ink-900"
      >
        Record sample fulfilment stage
      </h4>
      <p className="mt-1 text-xs leading-5 text-ink-500">
        {stageLocked
          ? "Fulfilment actions are disabled on a rejected sample order."
          : "Local preview only. No transition sequence or deadline is enforced."}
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
          <FormNotice tone="success" title="Sample stage recorded">
            {success}
          </FormNotice>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <SelectField
            id={`fulfilment-stage-${unit.id}`}
            label="Sample stage"
            value={values.stage}
            onChange={(event) => {
              setValues({
                stage: event.target.value as FulfilmentStageValues["stage"],
              });
              setErrors({});
              setSuccess(null);
            }}
            error={errors.stage}
            options={stageOptions}
            disabled={stageLocked}
            hint="Pick, pack and dispatch are illustrative labels only."
          />
          <SubmitButton
            label="Record sample stage"
            busyLabel="Recording sample stage"
            isBusy={false}
            disabled={stageLocked}
            className="sm:w-auto"
          />
        </div>
      </form>
    </section>
  );
}
