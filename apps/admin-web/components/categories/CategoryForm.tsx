"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { ProductImage } from "@/components/products/ProductImage";
import {
  CATEGORY_IMAGE_OPTIONS,
  isValidCategoryImageOption,
  type Category,
  type CategoryInput,
  type CategoryImageOptionId,
} from "@/lib/admin/category-preview-data";

type FormValues = Readonly<{
  name: string;
  slug: string;
  description: string;
  imageOptionId: string;
}>;

type FieldErrors = Partial<Record<keyof FormValues, string>>;

const textareaClass =
  "admin-control h-auto min-h-24 resize-y px-3 py-2 text-[13px] leading-5";

const secondaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-steel-200 bg-white px-3.5 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900";

/**
 * FUNCTION: initialValuesFor
 *
 * PURPOSE:
 * Supplies the starting values for the category form in add or edit mode.
 *
 * INPUT:
 * - category?: Category — an existing preview category, or `undefined` for a new category.
 *
 * HOW IT WORKS:
 * 1. When a category is supplied, copies its name, slug, description and image option id into form values.
 * 2. Otherwise returns empty text fields and the default "orbit-blue" image tile.
 *
 * OUTPUT:
 * A `FormValues` object used to initialize the controlled form fields.
 *
 * USED IN:
 * The lazy `useState` initializer inside `CategoryForm`.
 *
 * IMPORTANT NOTES:
 * The returned values are copied into local component state; changing them does not modify the source category until submit.
 */

/**
 * FUNCTION: validate
 *
 * PURPOSE:
 * Checks all form fields locally and produces either field errors or a clean category payload.
 *
 * INPUT:
 * - values: FormValues — the current local values of the category fields.
 *
 * HOW IT WORKS:
 * 1. Requires a non-blank name, slug and description after trimming.
 * 2. Checks the trimmed slug against a lowercase alphanumeric/single-hyphen pattern.
 * 3. Verifies the chosen image option with `isValidCategoryImageOption`.
 * 4. If any errors were collected, returns them without an `input` payload.
 * 5. Otherwise returns an empty error map plus trimmed values typed as `CategoryInput`.
 *
 * OUTPUT:
 * An object with `errors` and an optional `input` that exists only when validation passed.
 *
 * USED IN:
 * `handleSubmit` inside `CategoryForm` to decide whether to call the parent's `onSubmit`.
 *
 * IMPORTANT NOTES:
 * Client-side validation only; the slug rule here is a local preview format check with no uniqueness enforcement and no backend validation.
 */

/**
 * FUNCTION: CategoryForm
 *
 * PURPOSE:
 * Renders the reusable add/edit form for fictional categories, manages its local
 * field state and validation feedback, and forwards a validated payload to the parent.
 *
 * INPUT:
 * - mode: "add" | "edit" — selects the submit button label.
 * - initial?: Category — optional existing category used to seed the fields in edit mode.
 * - onSubmit: (input: CategoryInput) => void — callback invoked with validated values.
 * The props object is typed as `Readonly`, so the component does not mutate its inputs.
 *
 * HOW IT WORKS:
 * 1. Uses `useId` for stable label, hint, error and section ids.
 * 2. Initializes `values`, `errors` and `hasSubmitted` with local state; `initialValuesFor` seeds the values.
 * 3. Counts truthy errors for the summary notice and exposes a typed `updateField` helper.
 * 4. On submit, prevents the browser default, validates the current values, stores errors and only calls `onSubmit` when a payload exists.
 * 5. Renders informational notices, text fields, a textarea, image-tile radio options, a cancel link and a submit button.
 *
 * OUTPUT:
 * A controlled `<form>` whose UI reflects current field values, validation state and mode-specific labels.
 *
 * USED IN:
 * `CategoryAddView` in "add" mode and `CategoryEditView` in "edit" mode.
 *
 * IMPORTANT NOTES:
 * Client component. Field state is local to the form, the preview image tiles are local choices with no upload, and submitting performs no backend write; the parent decides what to do with the validated payload.
 */

/**
 * FUNCTION: values state initializer
 *
 * PURPOSE:
 * Creates the initial form values from the optional category passed to the form.
 *
 * INPUT:
 * None — it closes over the `initial` prop.
 *
 * HOW IT WORKS:
 * 1. Calls `initialValuesFor(initial)` once during the first render.
 * 2. Returns either a copy of the existing category's fields or blank add-mode defaults.
 *
 * OUTPUT:
 * The initial `FormValues` object held in local state.
 *
 * USED IN:
 * Every controlled input in this form until the user changes a field.
 *
 * IMPORTANT NOTES:
 * The lazy initializer runs only on mount; later changes to `initial` do not overwrite local edits.
 */

/**
 * FUNCTION: updateField
 *
 * PURPOSE:
 * Updates one named form field and clears that field's error after an edit.
 *
 * INPUT:
 * - field: K extends keyof FormValues — the field name being changed.
 * - value: FormValues[K] — a value whose type matches that field.
 *
 * HOW IT WORKS:
 * 1. Uses a functional `setValues` call to copy the current values and overwrite the named key.
 * 2. Uses a functional `setErrors` call to clear only the matching field error.
 *
 * OUTPUT:
 * Nothing; it schedules two local state updates.
 *
 * USED IN:
 * The change handlers of the name, slug, description and image option inputs.
 *
 * IMPORTANT NOTES:
 * The generic `K extends keyof FormValues` keeps field names and their value types aligned; state updates are local and no server call occurs.
 */

// updateField's setValues callback: Merges the new value into existing form values without losing other fields.
// updateField's setErrors callback: Clears only the error belonging to the edited field.

/**
 * FUNCTION: handleSubmit
 *
 * PURPOSE:
 * Validates the current form values and hands a clean payload to the parent.
 *
 * INPUT:
 * - event: FormEvent<HTMLFormElement> — the native form submit event.
 *
 * HOW IT WORKS:
 * 1. Calls `preventDefault()` to stop a browser navigation/reload.
 * 2. Marks the form as submitted so the error summary can appear.
 * 3. Calls `validate(values)` and stores the returned errors.
 * 4. Returns early when no validated `input` exists; otherwise calls `onSubmit(input)`.
 *
 * OUTPUT:
 * Nothing; it updates local flags/errors and optionally invokes the parent callback.
 *
 * USED IN:
 * The `onSubmit` prop of this component's `<form>` element; `noValidate` leaves checking to this handler.
 *
 * IMPORTANT NOTES:
 * The handler itself does not add, update or persist a category; that is entirely the parent's responsibility in preview-only state.
 */

// Name TextField onChange: Copies the typed name into local form state.
// Slug TextField onChange: Copies the typed slug into local form state and clears its error.
// Description textarea onChange: Copies the typed description into local form state and clears its error.

/**
 * FUNCTION: CATEGORY_IMAGE_OPTIONS.map callback
 *
 * PURPOSE:
 * Renders the selectable preview image tiles for the category.
 *
 * INPUT:
 * - option: (typeof CATEGORY_IMAGE_OPTIONS)[number] — one local image option with id and label.
 *
 * HOW IT WORKS:
 * 1. Computes `checked` by comparing the option id with `values.imageOptionId`.
 * 2. Returns a label containing a radio input and `ProductImage` preview, styled differently when checked.
 * 3. Uses the option id as the React list key.
 *
 * OUTPUT:
 * A labelled radio option for each available fictional image tile.
 *
 * USED IN:
 * The image selection fieldset of this form.
 *
 * IMPORTANT NOTES:
 * Radios are hidden visually with `sr-only` but remain keyboard-accessible through their labels; tiles are local placeholders with no file upload.
 */

// Image tile radio onChange: Selects this local image option as the current form value.

function initialValuesFor(category?: Category): FormValues {
  if (category) {
    return {
      name: category.name,
      slug: category.slug,
      description: category.description,
      imageOptionId: category.imageOptionId,
    };
  }
  return {
    name: "",
    slug: "",
    description: "",
    imageOptionId: "orbit-blue",
  };
}

// Validates required fields and returns a trimmed submission payload.
function validate(values: FormValues): {
  errors: FieldErrors;
  input?: CategoryInput;
} {
  const errors: FieldErrors = {};

  if (!values.name.trim()) {
    errors.name = "Enter a fictional category name.";
  }
  if (!values.slug.trim()) {
    errors.slug = "Enter a category slug.";
  } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug.trim())) {
    errors.slug =
      "Use lowercase letters, numbers and single hyphens only, such as home-living.";
  }
  if (!values.description.trim()) {
    errors.description = "Enter a short fictional description.";
  }
  if (!isValidCategoryImageOption(values.imageOptionId)) {
    errors.imageOptionId = "Choose a fictional preview image tile.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    errors,
    input: {
      name: values.name.trim(),
      slug: values.slug.trim(),
      description: values.description.trim(),
      imageOptionId: values.imageOptionId as CategoryImageOptionId,
    },
  };
}

// Owns local form state and applies edits to in-memory preview state.
export function CategoryForm({
  mode,
  initial,
  onSubmit,
}: Readonly<{
  mode: "add" | "edit";
  initial?: Category;
  onSubmit: (input: CategoryInput) => void;
}>) {
  const id = useId();
  // Lazily seeds field values from the optional edit record.
  const [values, setValues] = useState<FormValues>(() =>
    initialValuesFor(initial),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const errorCount = Object.values(errors).filter(Boolean).length;

  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) {
    // Copies form state with the edited field replaced.
    setValues((current) => ({ ...current, [field]: value }));
    // Clears the visible error for the field being edited.
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  // Prevents navigation, validates fields and forwards the preview update.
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
          fictional category was changed.
        </FormNotice>
      ) : null}

      <FormNotice tone="info" title="Temporary preview changes only">
        This form edits local in-memory state. No upload, backend request or
        persisted category change occurs.
      </FormNotice>

      <section
        aria-labelledby={`${id}-details-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <h2
          id={`${id}-details-heading`}
          className="text-base font-semibold text-ink-900"
        >
          Category information
        </h2>
        <p className="mt-1 text-xs leading-5 text-ink-500">
          All fields are required in this preview. No category status, hierarchy
          or approval workflow is represented.
        </p>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {/* Name edits update the local form value and clear its error. */}
          <TextField
            id={`${id}-name`}
            label="Name (required)"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="Fictional category name"
            error={errors.name}
          />
          {/* Slug edits update the local form value and clear its error. */}
          <TextField
            id={`${id}-slug`}
            label="Slug (required)"
            value={values.slug}
            onChange={(event) => updateField("slug", event.target.value)}
            placeholder="fictional-category"
            hint="Preview URL format only. No uniqueness rule is enforced."
            error={errors.slug}
          />
          <div className="lg:col-span-2">
            <label htmlFor={`${id}-description`} className="admin-label">
              Description (required)
            </label>
            <textarea
              id={`${id}-description`}
              value={values.description}
              onChange={(event) =>
                // Description edits update the form state and clear its error.
                updateField("description", event.target.value)
              }
              rows={4}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? `${id}-description-error` : undefined
              }
              className={`${textareaClass} ${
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
        </div>
      </section>

      <section
        aria-labelledby={`${id}-image-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id={`${id}-image-heading`}
              className="text-base font-semibold text-ink-900"
            >
              Image (required)
            </h2>
            <p className="mt-1 text-xs leading-5 text-ink-500">
              Choose from local preview tiles. No file upload occurs.
            </p>
          </div>
          <ProductImage
            optionId={
              isValidCategoryImageOption(values.imageOptionId)
                ? values.imageOptionId
                : "orbit-blue"
            }
            label="current category selection"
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
            {/* Renders one local image tile option for each fictional choice. */}
            {CATEGORY_IMAGE_OPTIONS.map((option) => {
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
                  {/* Selecting this tile updates the chosen image option. */}
                  <input
                    type="radio"
                    name={`${id}-image`}
                    value={option.id}
                    checked={checked}
                    onChange={() => updateField("imageOptionId", option.id)}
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
          href="/preview/catalogue/categories"
          className={secondaryActionClass}
        >
          Cancel
        </Link>
        <div className="w-full sm:w-64">
          <SubmitButton
            label={
              mode === "add"
                ? "Add fictional category"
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
