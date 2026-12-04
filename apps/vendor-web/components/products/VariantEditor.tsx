"use client";

import { TextField } from "@/components/common/TextField";
import { nextPreviewId } from "@/lib/vendor-actions";
import type { PortalProductVariant } from "@/lib/vendor-types";
import type { PortalFieldErrors } from "@/lib/vendor-validation";

export function VariantEditor({
  variants,
  errors,
  onChange
}: Readonly<{
  variants: PortalProductVariant[];
  errors: PortalFieldErrors;
  onChange: (variants: PortalProductVariant[]) => void;
}>) {
  function updateVariant(id: string, field: keyof PortalProductVariant, value: string) {
    onChange(variants.map((variant) => (variant.id === id ? { ...variant, [field]: value } : variant)));
  }

  function addVariant() {
    onChange([
      ...variants,
        {
          id: nextPreviewId(
            "variant-draft",
            variants.map((variant) => variant.id)
          ),
          label: "",
          sku: "",
          priceLabel: "",
          stockLabel: ""
        }
    ]);
  }

  return (
    <section aria-labelledby="variant-editor-title" className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="variant-editor-title" className="text-lg font-semibold text-ink-950">
            Sample variants
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">Variant rows are local placeholders only.</p>
        </div>
        <button
          type="button"
          onClick={addVariant}
          className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-900 transition hover:border-brand-300"
        >
          Add sample variant
        </button>
      </div>

      {errors.variants ? <p className="mt-4 text-sm font-medium text-rose-700">{errors.variants}</p> : null}

      <div className="mt-5 space-y-3">
        {variants.map((variant) => (
          <fieldset key={variant.id} className="grid gap-4 rounded-2xl border border-surface-200 bg-surface-50 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_auto] md:items-end">
            <legend className="sr-only">Sample variant details</legend>
            <TextField
              id={`${variant.id}-label`}
              label="Variant label"
              value={variant.label}
              onChange={(event) => updateVariant(variant.id, "label", event.target.value)}
              error={errors[`${variant.id}-label`]}
            />
            <TextField
              id={`${variant.id}-sku`}
              label="Variant SKU"
              value={variant.sku}
              onChange={(event) => updateVariant(variant.id, "sku", event.target.value)}
              error={errors[`${variant.id}-sku`]}
            />
            <TextField
              id={`${variant.id}-price`}
              label="Variant price"
              value={variant.priceLabel}
              onChange={(event) => updateVariant(variant.id, "priceLabel", event.target.value)}
              error={errors[`${variant.id}-price`]}
              hint="Non-negative sample value"
            />
            <TextField
              id={`${variant.id}-stock`}
              label="Stock value"
              value={variant.stockLabel}
              onChange={(event) => updateVariant(variant.id, "stockLabel", event.target.value)}
              error={errors[`${variant.id}-stock`]}
              hint="Non-negative sample value"
            />
            <button
              type="button"
              onClick={() => onChange(variants.filter((item) => item.id !== variant.id))}
              disabled={variants.length === 1}
              className="h-12 rounded-2xl border border-surface-200 px-4 text-sm font-semibold text-ink-700 transition hover:border-rose-200 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Remove
            </button>
          </fieldset>
        ))}
      </div>
    </section>
  );
}
