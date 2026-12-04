import { SelectField } from "@/components/common/SelectField";
import { TextField } from "@/components/common/TextField";

const shippingOptions = [
  { value: "Sample fulfilment preference", label: "Sample fulfilment preference" },
  { value: "Sample collection preference", label: "Sample collection preference" },
  { value: "No sample preference", label: "No sample preference" }
] as const;

export function ProductShippingSettings({
  value,
  dimensionsLabel,
  weightLabel,
  onChange,
  onDimensionsChange,
  onWeightChange
}: Readonly<{
  value: string;
  dimensionsLabel: string;
  weightLabel: string;
  onChange: (value: string) => void;
  onDimensionsChange: (value: string) => void;
  onWeightChange: (value: string) => void;
}>) {
  return (
    <section aria-labelledby="product-shipping-title" className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
      <h2 id="product-shipping-title" className="text-lg font-semibold text-ink-950">
        Shipping preference placeholder
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink-500">
        No carrier, rate, jurisdiction or delivery commitment is selected by this interface.
      </p>
      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        <SelectField
          id="product-shipping"
          label="Sample preference"
          value={value}
          options={shippingOptions}
          onChange={(event) => onChange(event.target.value)}
        />
        <TextField
          id="product-dimensions"
          label="Sample dimensions"
          value={dimensionsLabel}
          onChange={(event) => onDimensionsChange(event.target.value)}
          hint="Preview label only; no measurement rule is applied"
        />
        <TextField
          id="product-weight"
          label="Sample weight"
          value={weightLabel}
          onChange={(event) => onWeightChange(event.target.value)}
          hint="Preview label only; no shipping calculation is applied"
        />
      </div>
    </section>
  );
}
