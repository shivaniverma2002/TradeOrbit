"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { StatusPill } from "@/components/portal/StatusPill";
import { nextPreviewId } from "@/lib/vendor-actions";
import { useVendorStore } from "@/lib/vendor-store";
import type { PortalProduct } from "@/lib/vendor-types";
import { hasPortalErrors, validateProduct, type PortalFieldErrors } from "@/lib/vendor-validation";
import { ProductFormSection, type ProductFormValues } from "./ProductFormSection";
import { ProductMediaPreview } from "./ProductMediaPreview";
import { ProductSaveNotice } from "./ProductSaveNotice";
import { ProductShippingSettings } from "./ProductShippingSettings";
import { VariantEditor } from "./VariantEditor";

const emptyValues: ProductFormValues = {
  title: "",
  sku: "",
  category: "Sample uncategorized",
  description: "",
  priceLabel: "",
  stockLabel: "",
  specificationsLabel: "",
  barcodeLabel: "",
  attributesLabel: ""
};

export function ProductEditor({ productId }: Readonly<{ productId?: string }>) {
  const { snapshot, saveProduct } = useVendorStore();
  const existing = useMemo(
    () => (productId ? snapshot.products.find((product) => product.id === productId) : undefined),
    [productId, snapshot.products]
  );

  const [values, setValues] = useState<ProductFormValues>(() =>
    existing
      ? {
          title: existing.title,
          sku: existing.sku,
          category: existing.category,
          description: existing.description,
          priceLabel: existing.priceLabel,
          stockLabel: existing.stockLabel,
          specificationsLabel: existing.specificationsLabel ?? "",
          barcodeLabel: existing.barcodeLabel ?? "",
          attributesLabel: existing.attributesLabel ?? ""
        }
      : emptyValues
  );
  const [variants, setVariants] = useState(() =>
    existing
      ? existing.variants.map((variant) => ({ ...variant }))
      : [{ id: "variant-draft-initial", label: "", sku: "", priceLabel: "", stockLabel: "" }]
  );
  const [mediaLabels, setMediaLabels] = useState<string[]>(() =>
    existing ? [...existing.mediaLabels] : ["Sample image 1"]
  );
  const [shippingLabel, setShippingLabel] = useState(existing?.shippingLabel ?? "Sample fulfilment preference");
  const [dimensionsLabel, setDimensionsLabel] = useState(existing?.dimensionsLabel ?? "");
  const [weightLabel, setWeightLabel] = useState(existing?.weightLabel ?? "");
  const [videoLabel, setVideoLabel] = useState(existing?.videoLabel ?? "");
  const [documentLabel, setDocumentLabel] = useState(existing?.documentLabel ?? "");
  const [errors, setErrors] = useState<PortalFieldErrors>({});
  const [saved, setSaved] = useState(false);

  if (productId && !existing) {
    return (
      <section
        role="status"
        aria-labelledby="sample-product-not-found-heading"
        className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 text-center shadow-sm sm:p-10"
      >
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Catalogue preview</p>
        <h2 id="sample-product-not-found-heading" className="mt-3 text-2xl font-semibold text-ink-950">
          Sample product not found
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-ink-500">
          Unknown sample product id: <span className="font-semibold text-ink-700">{productId}</span>. Return to the
          product list to choose another sample listing.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex rounded-2xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-900"
        >
          Back to sample products
        </Link>
      </section>
    );
  }

  function setField(field: keyof ProductFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setSaved(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateProduct(values, variants);

    setErrors(nextErrors);
    if (hasPortalErrors(nextErrors)) {
      setSaved(false);
      return;
    }

    const product: PortalProduct = {
      id:
        existing?.id ??
        nextPreviewId(
          "product-draft",
          snapshot.products.map((product) => product.id)
        ),
      title: values.title.trim(),
      sku: values.sku.trim(),
      category: values.category || "Sample uncategorized",
      status: existing?.status ?? "Draft",
      statusTone: existing?.statusTone ?? "slate",
      priceLabel: values.priceLabel.trim(),
      stockLabel: values.stockLabel.trim(),
      variantCount: variants.length,
      mediaCount: mediaLabels.length,
      updatedAtLabel: "Sample · Just now",
      description: values.description.trim(),
      variants: variants.map((variant) => ({
        ...variant,
        label: variant.label.trim(),
        sku: variant.sku.trim(),
        priceLabel: variant.priceLabel.trim(),
        stockLabel: variant.stockLabel.trim()
      })),
      mediaLabels: [...mediaLabels],
      specificationsLabel: values.specificationsLabel.trim(),
      barcodeLabel: values.barcodeLabel.trim(),
      attributesLabel: values.attributesLabel.trim(),
      dimensionsLabel: dimensionsLabel.trim(),
      weightLabel: weightLabel.trim(),
      videoLabel: videoLabel.trim(),
      documentLabel: documentLabel.trim(),
      shippingLabel
    };

    saveProduct(product);
    setSaved(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink-950">Product details</h2>
            <p className="mt-2 text-sm leading-6 text-ink-500">
              {existing ? "Edit this sample listing locally." : "Create a local sample draft. Nothing is published."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-ink-500">Sample status</span>
            <StatusPill status={existing?.status ?? "Draft"} tone={existing?.statusTone ?? "slate"} />
          </div>
        </div>
        <div className="mt-6">
          <ProductFormSection values={values} errors={errors} onChange={setField} />
        </div>
      </section>

      <VariantEditor variants={variants} errors={errors} onChange={(next) => {
        setVariants(next);
        setSaved(false);
      }} />
      <ProductMediaPreview
        labels={mediaLabels}
        videoLabel={videoLabel}
        documentLabel={documentLabel}
        onVideoChange={(value) => {
          setVideoLabel(value);
          setSaved(false);
        }}
        onDocumentChange={(value) => {
          setDocumentLabel(value);
          setSaved(false);
        }}
      />
      <ProductShippingSettings
        value={shippingLabel}
        dimensionsLabel={dimensionsLabel}
        weightLabel={weightLabel}
        onChange={(value) => {
          setShippingLabel(value);
          setSaved(false);
        }}
        onDimensionsChange={(value) => {
          setDimensionsLabel(value);
          setSaved(false);
        }}
        onWeightChange={(value) => {
          setWeightLabel(value);
          setSaved(false);
        }}
      />

      <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
        <FormNotice tone="info" title="Review submission unavailable">
          The submit-for-review action is intentionally disabled because product transition rules remain unresolved in the
          authoritative requirements.
        </FormNotice>
        <div className="mt-5">
          <ProductSaveNotice saved={saved} isEdit={Boolean(existing)} />
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <SubmitButton label="Save sample product" busyLabel="Saving sample product" isBusy={false} />
          <button
            type="button"
            disabled
            className="h-12 rounded-2xl border border-surface-200 px-5 text-sm font-semibold text-ink-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Submit for review preview
          </button>
        </div>
      </div>
    </form>
  );
}
