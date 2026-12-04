"use client";

import { useState } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { useOrdersStore } from "@/lib/orders-store";
import type {
  OrdersFieldErrors,
  PartialFulfilmentValues,
  SampleFulfilmentUnit,
  SampleFulfilmentUnitLine,
  SampleOrder,
} from "@/lib/orders-types";
import { hasOrdersErrors } from "@/lib/orders-validation";

const emptyValues: PartialFulfilmentValues = { quantity: "" };

export function PartialFulfilmentForm({
  order,
  unit,
  line,
}: Readonly<{
  order: SampleOrder;
  unit: SampleFulfilmentUnit;
  line: SampleFulfilmentUnitLine;
}>) {
  const { recordPartialFulfilment } = useOrdersStore();
  const [values, setValues] = useState<PartialFulfilmentValues>(emptyValues);
  const [errors, setErrors] = useState<OrdersFieldErrors>({});
  const [success, setSuccess] = useState<string | null>(null);
  const remaining = Math.max(line.quantity - line.sampleFulfilledQuantity, 0);
  const fulfilmentLocked = order.sampleStatus === "Rejected" || remaining === 0;
  const errorMessages = Object.values(errors).filter(
    (message): message is string => Boolean(message),
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = recordPartialFulfilment({
      orderId: order.id,
      unitId: unit.id,
      lineId: line.id,
      values,
    });
    setErrors(result.errors);

    if (!result.ok || hasOrdersErrors(result.errors)) {
      setSuccess(null);
      return;
    }

    const recorded = values.quantity.trim();
    setSuccess(
      `Recorded ${recorded} sample ${recorded === "1" ? "unit" : "units"} locally. One sample partial fulfilment event was appended.`,
    );
    setValues(emptyValues);
  }

  return (
    <section
      aria-labelledby={`partial-fulfilment-title-${unit.id}-${line.id}`}
      className="rounded-2xl border border-ink-950/5 bg-white p-4"
    >
      <h4
        id={`partial-fulfilment-title-${unit.id}-${line.id}`}
        className="text-sm font-semibold text-ink-900"
      >
        Record sample partial fulfilment
      </h4>
      <p className="mt-1 text-xs leading-5 text-ink-500">
        {line.title} ·{" "}
        {fulfilmentLocked
          ? order.sampleStatus === "Rejected"
            ? "Fulfilment actions are disabled on a rejected sample order."
            : "This sample line is already fully fulfilled."
          : `${remaining} sample ${remaining === 1 ? "unit" : "units"} remaining.`}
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
          <FormNotice tone="success" title="Sample fulfilment recorded">
            {success}
          </FormNotice>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <TextField
            id={`partial-fulfilment-${unit.id}-${line.id}`}
            label="Sample quantity"
            value={values.quantity}
            onChange={(event) => {
              setValues({ quantity: event.target.value });
              setErrors({});
              setSuccess(null);
            }}
            error={errors.quantity}
            disabled={fulfilmentLocked}
            hint={
              fulfilmentLocked
                ? "No further sample quantity can be recorded for this line."
                : `Positive whole number, at most ${remaining}.`
            }
            placeholder={fulfilmentLocked ? undefined : "e.g. 1"}
            inputMode="numeric"
            autoComplete="off"
          />
          <SubmitButton
            label="Record sample quantity"
            busyLabel="Recording sample quantity"
            isBusy={false}
            disabled={fulfilmentLocked}
            className="sm:w-auto"
          />
        </div>
      </form>
    </section>
  );
}
