"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_IMAGE_OPTIONS,
  PRODUCT_STATUSES,
  type Product,
  type ProductCategory,
  type ProductImageOptionId,
  type ProductInput,
  type ProductStatus,
} from "@/lib/admin/product-preview-data";
import { ProductImage } from "./ProductImage";

/**
 * FormValues keeps every control value as a string because HTML inputs and selects report strings;
 * `validate` converts numeric fields to numbers before producing a ProductInput.
 */
type FormValues = Readonly<{
  name: string;
  sku: string;
  description: string;
  category: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  status: string;
  imageOptionId: string;
}>;

/**
 * FieldErrors uses `Partial` so only failing fields need a message and `Record<keyof FormValues, string>`
 * keeps error keys tied to real form fields.
 */
type FieldErrors = Partial<Record<keyof FormValues, string>>;

const selectClass = "admin-control h-10";

const secondaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-steel-200 bg-white px-3.5 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900";

/**
 * FUNCTION: initialValuesFor
 *
 * PURPOSE:
 * Builds the initial local form values for either editing an existing product or adding a blank one.
 *
 * INPUT:
 * - product: Product | undefined; the optional preview product used as the edit source.
 *   When omitted, add-mode defaults are used.
 *
 * HOW IT WORKS:
 * 1. If `product` exists, copies its text fields directly into string-based form values.
 * 2. Converts numeric `price` and `stock` with `String()`.
 * 3. Converts an optional `compareAtPrice` to an empty string when it is `undefined`.
 * 4. Otherwise returns empty text/number fields plus documented default category, status, and image tile.
 *
 * OUTPUT:
 * A `FormValues` object suitable for `useState`.
 *
 * USED IN:
 * The lazy initializer for the `values` state in `ProductForm`.
 *
 * IMPORTANT NOTES:
 * - The defaults are UI conveniences for the fictional preview, not catalogue business rules.
 * - The optional `Product` input is why the same component can serve add and edit modes.
 */
function initialValuesFor(product?: Product): FormValues {
  if (product) {
    return {
      name: product.name,
      sku: product.sku,
      description: product.description,
      category: product.category,
      price: String(product.price),
      compareAtPrice:
        product.compareAtPrice === undefined
          ? ""
          : String(product.compareAtPrice),
      stock: String(product.stock),
      status: product.status,
      imageOptionId: product.imageOptionId,
    };
  }
  return {
    name: "",
    sku: "",
    description: "",
    category: "Electronics",
    price: "",
    compareAtPrice: "",
    stock: "",
    status: "Draft",
    imageOptionId: "orbit-blue",
  };
}

/**
 * FUNCTION: validate
 *
 * PURPOSE:
 * Checks local form values and converts valid ones into the typed shape expected by preview add/update handlers.
 *
 * INPUT:
 * - values: FormValues; the current string-based values of every form control.
 *
 * HOW IT WORKS:
 * 1. Creates an empty `FieldErrors` object.
 * 2. Requires non-empty trimmed values for name, SKU, and description.
 * 3. Restricts SKU text to letters, numbers, and hyphens; no uniqueness check is performed.
 * 4. Checks that category and status values are members of the documented fictional option lists.
 * 5. Converts `price` with `Number()` and requires a finite value greater than zero.
 * 6. Treats a blank compare-at price as `undefined`; otherwise requires a finite, non-negative number.
 * 7. Converts `stock` with `Number()` and requires a finite integer of zero or more.
 * 8. Checks that `imageOptionId` matches one of the local fictional image options.
 * 9. If any errors exist, returns only `{ errors }`; otherwise trims text fields and casts the
 *    validated category, status, and image option to their `ProductInput` union types.
 *
 * OUTPUT:
 * `{ errors, input? }`: `errors` holds per-field messages, and `input` is present only when validation passes.
 *
 * USED IN:
 * Called by `handleSubmit` before invoking the parent's `onSubmit` callback.
 *
 * IMPORTANT NOTES:
 * - This is client-side validation for a preview form only.
 * - Status and compare-at price are fictional labels/reference values; no workflow or promotion rule is enforced.
 * - The `as ProductCategory`, `as ProductStatus`, and `as ProductImageOptionId` casts follow membership checks.
 */
function validate(values: FormValues): {
  errors: FieldErrors;
  input?: ProductInput;
} {
  const errors: FieldErrors = {};

  if (!values.name.trim()) {
    errors.name = "Enter a fictional product name.";
  }
  if (!values.sku.trim()) {
    errors.sku = "Enter a fictional SKU.";
  } else if (!/^[A-Za-z0-9-]+$/.test(values.sku.trim())) {
    errors.sku = "Use letters, numbers and hyphens only.";
  }
  if (!values.description.trim()) {
    errors.description = "Enter a short fictional description.";
  }
  if (!PRODUCT_CATEGORIES.includes(values.category as ProductCategory)) {
    errors.category = "Choose a documented catalogue category.";
  }

  const price = Number(values.price);
  if (!values.price.trim() || !Number.isFinite(price) || price <= 0) {
    errors.price = "Enter a price greater than zero.";
  }

  let compareAtPrice: number | undefined;
  if (values.compareAtPrice.trim()) {
    compareAtPrice = Number(values.compareAtPrice);
    if (!Number.isFinite(compareAtPrice) || compareAtPrice < 0) {
      errors.compareAtPrice = "Enter a non-negative reference price.";
    }
  }

  const stock = Number(values.stock);
  if (!values.stock.trim() || !Number.isInteger(stock) || stock < 0) {
    errors.stock = "Enter a whole number of zero or more.";
  }
  if (!PRODUCT_STATUSES.includes(values.status as ProductStatus)) {
    errors.status = "Choose a documented product status label.";
  }
  // Checks each local preview tile ID so an unknown image selection is rejected.
  if (
    !PRODUCT_IMAGE_OPTIONS.some((option) => option.id === values.imageOptionId)
  ) {
    errors.imageOptionId = "Choose a fictional preview image tile.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    errors,
    input: {
      name: values.name.trim(),
      sku: values.sku.trim(),
      description: values.description.trim(),
      category: values.category as ProductCategory,
      price,
      compareAtPrice,
      stock,
      status: values.status as ProductStatus,
      imageOptionId: values.imageOptionId as ProductImageOptionId,
    },
  };
}

/**
 * FUNCTION: ProductForm
 *
 * PURPOSE:
 * Renders the shared fictional product form and validates local input before passing a typed value to the parent.
 *
 * INPUT:
 * - mode: `"add" | "edit"`; selects the submit button label.
 * - initial: Product | undefined; optional existing record used to seed the fields. It is absent in add mode.
 * - onSubmit: `(input: ProductInput) => void`; parent callback that receives valid values.
 *   The props object is `Readonly`, so the component does not mutate it.
 *
 * HOW IT WORKS:
 * 1. Uses `useId()` to generate stable IDs that connect labels, sections, and error messages.
 * 2. Initializes `values` from `initialValuesFor(initial)`, plus `errors` and `hasSubmitted` state.
 * 3. Derives `errorCount` from truthy error messages to drive the summary notice.
 * 4. Uses `updateField` for every control so changes update one field and clear that field's error.
 * 5. Uses `handleSubmit` to prevent native submission, validate all fields, and call `onSubmit` only when valid.
 * 6. Wires field callbacks inside the product information, price/inventory, and image-tile sections:
 *    the name field writes each keystroke locally; the SKU stores a fictional identifier without a uniqueness check;
 *    description must be non-empty at submit; category and status selections write option strings locally;
 *    each documented category/status becomes a selectable option; price, compare-at price, and stock store strings
 *    for numeric validation; each image tile becomes a labelled radio option whose selection writes its option ID locally.
 * 7. Connects validation messages with `aria-describedby` and marks invalid controls with `aria-invalid`;
 *    the image fieldset uses `aria-describedby` when its tile selection is invalid.
 * 8. Shows a temporary-preview notice and a `SubmitButton` whose label depends on `mode`.
 *
 * OUTPUT:
 * A `noValidate` form UI whose success path is handled entirely by the parent callback.
 *
 * USED IN:
 * `ProductAddView` uses `mode="add"`; `ProductEditView` uses `mode="edit"` with an initial product.
 *
 * IMPORTANT NOTES:
 * - Client component.
 * - Form values and errors are local state; there is no upload, backend request, or persisted product change.
 * - Native validation is disabled so the documented `validate` rules control feedback.
 * - SKU uniqueness, status transitions, promotions, and image uploads are not implemented.
 */
export function ProductForm({
  mode,
  initial,
  onSubmit,
}: Readonly<{
  mode: "add" | "edit";
  initial?: Product;
  onSubmit: (input: ProductInput) => void;
}>) {
  const id = useId();
  // Seeds editable state once from the optional product, avoiding re-initialization on later renders.
  const [values, setValues] = useState<FormValues>(() =>
    initialValuesFor(initial),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const errorCount = Object.values(errors).filter(Boolean).length;

  /**
   * FUNCTION: updateField
   *
   * PURPOSE:
   * Updates one local form field and removes that field's stale validation message.
   *
   * INPUT:
   * - field: K extends keyof FormValues; the field name being edited.
   * - value: FormValues[K]; a value whose type matches that field.
   *
   * HOW IT WORKS:
   * 1. Calls `setValues` with a functional updater that spreads the current values and overrides only `field`.
   * 2. Calls `setErrors` with a functional updater that sets only `field` to `undefined`.
   * 3. Other values and other error messages remain unchanged.
   *
   * OUTPUT:
   * `void`; the visible result is the controlled input showing the new value.
   *
   * USED IN:
   * Every text, textarea, select, and image-radio `onChange` handler in this form.
   *
   * IMPORTANT NOTES:
   * - The generic `K` keeps the field name and its value type aligned at compile time.
   * - Functional updates avoid depending on stale state snapshots.
   * - Clearing an error after editing does not revalidate the whole form until submit.
   */
  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) {
    // Merges the edited field into existing local values without mutating prior state.
    setValues((current) => ({ ...current, [field]: value }));
    // Clears only this field's message while leaving other validation messages intact.
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  /**
   * FUNCTION: handleSubmit
   *
   * PURPOSE:
   * Handles form submission by validating local values and forwarding a typed ProductInput to the parent.
   *
   * INPUT:
   * - event: FormEvent<HTMLFormElement>; the React submit event from this form.
   *
   * HOW IT WORKS:
   * 1. Calls `event.preventDefault()` so the browser does not perform a native navigation.
   * 2. Sets `hasSubmitted` to true so the error summary can appear.
   * 3. Calls `validate(values)` and stores the resulting field errors.
   * 4. Returns early when validation produced no `input`.
   * 5. Calls `onSubmit(result.input)` when the values are valid.
   *
   * OUTPUT:
   * `void`; valid submissions trigger the parent's add/update flow, while invalid ones render local error UI.
   *
   * USED IN:
   * The form's `onSubmit` prop.
   *
   * IMPORTANT NOTES:
   * - Client-side validation only; no request or persistence happens here.
   * - `noValidate` on the form means React handles submission instead of browser constraint validation.
   */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);
    const result = validate(values);
    setErrors(result.errors);
    if (!result.input) {
      return;
    }
    onSubmit(result.input);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {hasSubmitted && errorCount > 0 ? (
        <FormNotice tone="error" title="Preview changes were not applied">
          {errorCount} field{errorCount === 1 ? "" : "s"} need attention. No
          fictional product was changed.
        </FormNotice>
      ) : null}

      <FormNotice tone="info" title="Temporary preview changes only">
        This form edits local in-memory state. No upload, backend request or
        persisted product change occurs.
      </FormNotice>

      <section
        aria-labelledby={`${id}-details-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <h2
          id={`${id}-details-heading`}
          className="text-base font-semibold text-ink-900"
        >
          Product information
        </h2>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <TextField
            id={`${id}-name`}
            label="Product name"
            value={values.name}
            onChange={(event) =>
              // Writes each keystroke to local name state; submit trims and requires non-empty text.
              updateField("name", event.target.value)
            }
            placeholder="Fictional product name"
            error={errors.name}
          />
          <TextField
            id={`${id}-sku`}
            label="SKU"
            value={values.sku}
            onChange={(event) =>
              // Stores the fictional SKU locally; validation checks format but not uniqueness.
              updateField("sku", event.target.value)
            }
            placeholder="FICT-XXX-000"
            hint="Fictional identifier only; no uniqueness rule is enforced."
            error={errors.sku}
          />
          <div className="lg:col-span-2">
            <label htmlFor={`${id}-description`} className="admin-label">
              Description
            </label>
            <textarea
              id={`${id}-description`}
              value={values.description}
              onChange={(event) =>
                // Updates local description text; submit-time validation requires non-empty text.
                updateField("description", event.target.value)
              }
              rows={4}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? `${id}-description-error` : undefined
              }
              className={`admin-control h-auto min-h-24 resize-y px-3 py-2 text-[13px] leading-5 ${
                errors.description ? "border-red-400" : ""
              }`}
              placeholder="Fictional description for preview only"
            />
            {errors.description ? (
              <p
                id={`${id}-description-error`}
                className="mt-1.5 text-xs font-medium leading-5 text-red-700"
              >
                {errors.description}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor={`${id}-category`} className="admin-label">
              Category
            </label>
            <select
              id={`${id}-category`}
              value={values.category}
              onChange={(event) =>
                // Writes the selected documented category string into local form state.
                updateField("category", event.target.value)
              }
              aria-invalid={Boolean(errors.category)}
              aria-describedby={
                errors.category ? `${id}-category-error` : undefined
              }
              className={`${selectClass} ${
                errors.category ? "border-red-400" : ""
              }`}
            >
              {/* Renders each documented fictional category as a selectable option. */}
              {PRODUCT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category} (fictional)
                </option>
              ))}
            </select>
            {errors.category ? (
              <p
                id={`${id}-category-error`}
                className="mt-1.5 text-xs font-medium leading-5 text-red-700"
              >
                {errors.category}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor={`${id}-status`} className="admin-label">
              Product status
            </label>
            <select
              id={`${id}-status`}
              value={values.status}
              onChange={(event) =>
                // Writes the selected preview-only status label into local form state.
                updateField("status", event.target.value)
              }
              aria-invalid={Boolean(errors.status)}
              aria-describedby={
                errors.status ? `${id}-status-error` : undefined
              }
              className={`${selectClass} ${
                errors.status ? "border-red-400" : ""
              }`}
            >
              {/* Renders each documented fictional status label as a selectable option. */}
              {PRODUCT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status} (fictional label)
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs leading-5 text-ink-500">
              Status labels are preview values only; no workflow transition is
              enforced.
            </p>
            {errors.status ? (
              <p
                id={`${id}-status-error`}
                className="mt-1.5 text-xs font-medium leading-5 text-red-700"
              >
                {errors.status}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section
        aria-labelledby={`${id}-commercial-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <h2
          id={`${id}-commercial-heading`}
          className="text-base font-semibold text-ink-900"
        >
          Price and inventory
        </h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <TextField
            id={`${id}-price`}
            label="Price"
            type="number"
            min="0"
            step="0.01"
            value={values.price}
            onChange={(event) =>
              // Stores the entered price string for submit-time positive-number validation.
              updateField("price", event.target.value)
            }
            placeholder="0.00"
            error={errors.price}
          />
          <TextField
            id={`${id}-compare-at-price`}
            label="Compare-at price"
            type="number"
            min="0"
            step="0.01"
            value={values.compareAtPrice}
            onChange={(event) =>
              // Stores the optional reference price locally; no promotion is created.
              updateField("compareAtPrice", event.target.value)
            }
            placeholder="Optional"
            hint="Optional fictional sale/reference price. No promotion is created."
            error={errors.compareAtPrice}
          />
          <TextField
            id={`${id}-stock`}
            label="Stock quantity"
            type="number"
            min="0"
            step="1"
            value={values.stock}
            onChange={(event) =>
              // Stores the entered stock string for submit-time non-negative integer validation.
              updateField("stock", event.target.value)
            }
            placeholder="0"
            error={errors.stock}
          />
        </div>
      </section>

      <section
        aria-labelledby={`${id}-images-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id={`${id}-images-heading`}
              className="text-base font-semibold text-ink-900"
            >
              Product images
            </h2>
            <p className="mt-1 text-xs leading-5 text-ink-500">
              Choose from local preview tiles. No file upload occurs.
            </p>
          </div>
          <ProductImage
            optionId={values.imageOptionId as ProductImageOptionId}
            label="current selection"
            size="tile"
            className="w-24"
          />
        </div>
        <fieldset
          className="mt-5"
          aria-describedby={
            errors.imageOptionId ? `${id}-image-error` : undefined
          }
        >
          <legend className="admin-label">Fictional image tile</legend>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {/* Renders each local preview tile as a labelled image option card. */}
            {PRODUCT_IMAGE_OPTIONS.map((option) => {
              const checked = values.imageOptionId === option.id;
              return (
                <label
                  key={option.id}
                  className={`cursor-pointer rounded-lg border p-2 transition focus-within:ring-2 focus-within:ring-brand-600 ${
                    checked
                      ? "border-brand-600 bg-white ring-1 ring-brand-200"
                      : "border-steel-200 bg-white hover:border-steel-300"
                  }`}
                >
                  <input
                    type="radio"
                    name={`${id}-image`}
                    value={option.id}
                    checked={checked}
                    onChange={() =>
                      // Stores the selected local image option ID; no upload or file read occurs.
                      updateField("imageOptionId", option.id)
                    }
                    className="sr-only"
                  />
                  <ProductImage
                    optionId={option.id}
                    label={option.label}
                    size="tile"
                  />
                  <span className="mt-1.5 block text-center text-[11px] leading-4 text-ink-500">
                    {option.label}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.imageOptionId ? (
            <p
              id={`${id}-image-error`}
              className="mt-1.5 text-xs font-medium leading-5 text-red-700"
            >
              {errors.imageOptionId}
            </p>
          ) : null}
        </fieldset>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/preview/catalogue/products"
          className={secondaryActionClass}
        >
          Back to products
        </Link>
        <div className="w-full sm:w-64">
          <SubmitButton
            label={
              mode === "add"
                ? "Add fictional product"
                : "Save fictional changes"
            }
            busyLabel="Saving preview changes"
            isBusy={false}
          />
        </div>
      </div>
    </form>
  );
}
