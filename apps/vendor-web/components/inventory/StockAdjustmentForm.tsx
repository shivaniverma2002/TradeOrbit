"use client";

import { useState } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SelectField } from "@/components/common/SelectField";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextAreaField } from "@/components/common/TextAreaField";
import { TextField } from "@/components/common/TextField";
import { formatSampleUnits } from "@/lib/inventory-format";
import { useInventoryStore } from "@/lib/inventory-store";
import type {
  InventoryItem,
  StockAdjustmentErrors,
  StockAdjustmentValues,
} from "@/lib/inventory-types";
import {
  stockAdjustmentModeOptions,
  stockAdjustmentTypeOptions,
  validateStockAdjustment,
} from "@/lib/inventory-validation";

function quantityCopy(
  type: StockAdjustmentValues["movementType"],
  mode: StockAdjustmentValues["adjustmentMode"],
) {
  if (type === "Stock-in") {
    return {
      label: "Quantity to add",
      hint: "Positive whole number. Adds to current sample stock.",
      placeholder: "e.g. 4",
    };
  }

  if (type === "Stock-out") {
    return {
      label: "Quantity to remove",
      hint: "Positive whole number. Cannot reduce sample stock below zero.",
      placeholder: "e.g. 3",
    };
  }

  if (type === "Adjustment" && mode === "signed-delta") {
    return {
      label: "Signed delta",
      hint: "Use a positive number to add or a negative number to remove. Cannot reduce sample stock below zero.",
      placeholder: "e.g. -2",
    };
  }

  if (type === "Adjustment" && mode === "target-quantity") {
    return {
      label: "Target quantity",
      hint: "Non-negative whole number. Replaces the current sample quantity.",
      placeholder: "e.g. 12",
    };
  }

  return {
    label: "Counted quantity",
    hint: "Non-negative whole number. Sets the sample quantity to the counted value.",
    placeholder: "e.g. 8",
  };
}

export function StockAdjustmentForm({
  item,
}: Readonly<{ item: InventoryItem }>) {
  const { applyStockAdjustment } = useInventoryStore();
  const [values, setValues] = useState<StockAdjustmentValues>({
    movementType: "Stock-in",
    adjustmentMode: "signed-delta",
    quantity: "",
    reason: "",
  });
  const [errors, setErrors] = useState<StockAdjustmentErrors>({});
  const [success, setSuccess] = useState<string | null>(null);
  const copy = quantityCopy(values.movementType, values.adjustmentMode);
  const errorMessages = Object.values(errors).filter(
    (message): message is string => Boolean(message),
  );

  function update<K extends keyof StockAdjustmentValues>(
    key: K,
    value: StockAdjustmentValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setSuccess(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validated = validateStockAdjustment(values, item);
    setErrors(validated.errors);

    if (
      Object.keys(validated.errors).length > 0 ||
      validated.nextOnHand === undefined ||
      !validated.movementType
    ) {
      setSuccess(null);
      return;
    }

    applyStockAdjustment({
      itemId: item.id,
      nextOnHand: validated.nextOnHand,
      movementType: validated.movementType,
      adjustmentMode:
        validated.movementType === "Adjustment"
          ? values.adjustmentMode || undefined
          : undefined,
      reason: values.reason.trim(),
    });

    setSuccess(
      `Local sample stock updated to ${formatSampleUnits(validated.nextOnHand)}. One sample movement was appended.`,
    );
    setValues((current) => ({ ...current, quantity: "", reason: "" }));
  }

  return (
    <section
      aria-labelledby={`adjustment-title-${item.variantId}`}
      className="min-w-0 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm"
    >
      <h2
        id={`adjustment-title-${item.variantId}`}
        className="text-lg font-semibold text-ink-950"
      >
        Record sample stock movement
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink-500">
        These controls update this browser session only. No API, database or
        stock commitment is involved.
      </p>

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
          <FormNotice tone="success" title="Sample movement recorded">
            {success}
          </FormNotice>
        ) : null}

        <SelectField
          id={`movement-type-${item.variantId}`}
          label="Sample movement type"
          value={values.movementType}
          onChange={(event) =>
            update(
              "movementType",
              event.target.value as StockAdjustmentValues["movementType"],
            )
          }
          error={errors.movementType}
          options={stockAdjustmentTypeOptions}
          hint="Each movement type has a different local sample calculation."
        />

        {values.movementType === "Adjustment" ? (
          <SelectField
            id={`adjustment-mode-${item.variantId}`}
            label="Adjustment method"
            value={values.adjustmentMode}
            onChange={(event) =>
              update(
                "adjustmentMode",
                event.target.value as StockAdjustmentValues["adjustmentMode"],
              )
            }
            error={errors.adjustmentMode}
            options={stockAdjustmentModeOptions}
            hint="Choose one method; both cannot be used together."
          />
        ) : null}

        <TextField
          id={`quantity-${item.variantId}`}
          label={copy.label}
          value={values.quantity}
          onChange={(event) => update("quantity", event.target.value)}
          error={errors.quantity}
          hint={copy.hint}
          placeholder={copy.placeholder}
          inputMode="numeric"
          autoComplete="off"
        />

        <TextAreaField
          id={`reason-${item.variantId}`}
          label="Sample reason"
          value={values.reason}
          onChange={(event) => update("reason", event.target.value)}
          error={errors.reason}
          hint="Required. Maximum 120 characters. Stored only in this sample session."
          placeholder="e.g. Sample receiving label"
          maxLength={120}
        />

        <SubmitButton
          label="Record sample movement"
          busyLabel="Saving sample movement"
          isBusy={false}
        />
      </form>
    </section>
  );
}
