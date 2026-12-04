"use client";

import { SelectField } from "@/components/common/SelectField";
import { TextAreaField } from "@/components/common/TextAreaField";
import { TextField } from "@/components/common/TextField";
import type { PortalFieldErrors } from "@/lib/vendor-validation";

export interface ProductFormValues {
  title: string;
  sku: string;
  category: string;
  description: string;
  priceLabel: string;
  stockLabel: string;
  specificationsLabel: string;
  barcodeLabel: string;
  attributesLabel: string;
}

const categoryOptions = [
  { value: "Sample home textiles", label: "Sample home textiles" },
  { value: "Sample home decor", label: "Sample home decor" },
  { value: "Sample kitchen", label: "Sample kitchen" },
  { value: "Sample rugs", label: "Sample rugs" },
  { value: "Sample uncategorized", label: "Sample uncategorized" }
] as const;

export function ProductFormSection({
  values,
  errors,
  onChange
}: Readonly<{
  values: ProductFormValues;
  errors: PortalFieldErrors;
  onChange: (field: keyof ProductFormValues, value: string) => void;
}>) {
  return (
    <div className="space-y-5">
      <TextField
        id="product-title"
        label="Sample product title"
        value={values.title}
        onChange={(event) => onChange("title", event.target.value)}
        error={errors.title}
        hint="Illustrative title for interface review"
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="product-sku"
          label="Sample SKU"
          value={values.sku}
          onChange={(event) => onChange("sku", event.target.value)}
          error={errors.sku}
        />
        <SelectField
          id="product-category"
          label="Sample category"
          value={values.category}
          options={categoryOptions}
          onChange={(event) => onChange("category", event.target.value)}
        />
      </div>
      <TextAreaField
        id="product-description"
        label="Sample description"
        value={values.description}
        onChange={(event) => onChange("description", event.target.value)}
        hint="Placeholder copy; no content moderation is performed"
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="product-price"
          label="Sample price value"
          value={values.priceLabel}
          onChange={(event) => onChange("priceLabel", event.target.value)}
          error={errors.priceLabel}
          hint="Enter a non-negative sample number; no currency rule is applied"
        />
        <TextField
          id="product-stock"
          label="Sample stock value"
          value={values.stockLabel}
          onChange={(event) => onChange("stockLabel", event.target.value)}
          error={errors.stockLabel}
          hint="Enter a non-negative sample number; no inventory service is connected"
        />
      </div>
      <TextAreaField
        id="product-specifications"
        label="Sample specifications"
        value={values.specificationsLabel}
        onChange={(event) => onChange("specificationsLabel", event.target.value)}
        hint="Preview copy only; no catalog schema is applied"
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="product-barcode"
          label="Sample barcode / identifier"
          value={values.barcodeLabel}
          onChange={(event) => onChange("barcodeLabel", event.target.value)}
          hint="Preview label only; no barcode or duplicate rule is applied"
        />
        <TextAreaField
          id="product-attributes"
          label="Sample attributes"
          value={values.attributesLabel}
          onChange={(event) => onChange("attributesLabel", event.target.value)}
          hint="Preview labels only; no attribute schema is applied"
        />
      </div>
    </div>
  );
}
