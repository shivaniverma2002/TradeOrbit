import type { BusinessHour, PortalProductVariant } from "@/lib/vendor-types";

export type PortalFieldErrors = Record<string, string | undefined>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const numericLabelPattern = /^(\d+(?:\.\d+)?)(?:\s+.*)?$/;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

export function parseNonNegativeNumericValue(value: string): number | undefined {
  const match = numericLabelPattern.exec(value.trim());
  if (!match) return undefined;

  const parsed = Number(match[1]);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export function validateStoreProfile(values: {
  displayName: string;
  slug: string;
  description: string;
  supportEmail: string;
  supportPhone: string;
}): PortalFieldErrors {
  const errors: PortalFieldErrors = {};

  const displayName = values.displayName.trim();
  if (!displayName) errors.displayName = "Enter a sample store name.";
  else if (displayName.length > 120) errors.displayName = "Use 120 characters or fewer.";

  const slug = values.slug.trim();
  if (!slug) errors.slug = "Enter a sample store URL label.";
  else if (!slugPattern.test(slug)) errors.slug = "Use lowercase letters, numbers and single hyphens only.";

  if (!values.description.trim()) errors.description = "Enter a sample store description.";
  else if (values.description.length > 500) errors.description = "Use 500 characters or fewer.";

  if (!emailPattern.test(values.supportEmail.trim())) errors.supportEmail = "Enter a valid sample support email.";

  if (!values.supportPhone.trim()) errors.supportPhone = "Enter a sample support phone label.";
  else if (values.supportPhone.length > 40) errors.supportPhone = "Use 40 characters or fewer.";

  return errors;
}

export function validateProduct(
  values: {
    title: string;
    sku: string;
    priceLabel: string;
    stockLabel: string;
  },
  variants: PortalProductVariant[] = []
): PortalFieldErrors {
  const errors: PortalFieldErrors = {};

  const title = values.title.trim();
  if (!title) errors.title = "Enter a sample product title.";
  else if (title.length > 160) errors.title = "Use 160 characters or fewer.";

  const sku = values.sku.trim();
  if (!sku) errors.sku = "Enter a sample SKU.";
  else if (sku.length > 64) errors.sku = "Use 64 characters or fewer.";

  if (!values.priceLabel.trim()) errors.priceLabel = "Enter a sample price value.";
  else if (parseNonNegativeNumericValue(values.priceLabel) === undefined) {
    errors.priceLabel = "Use a non-negative numeric sample price.";
  }

  if (!values.stockLabel.trim()) errors.stockLabel = "Enter a sample stock value.";
  else if (parseNonNegativeNumericValue(values.stockLabel) === undefined) {
    errors.stockLabel = "Use a non-negative numeric sample stock value.";
  }

  if (variants.length === 0) {
    errors.variants = "Add at least one sample variant.";
    return errors;
  }

  for (const variant of variants) {
    const labelKey = `${variant.id}-label`;
    const skuKey = `${variant.id}-sku`;
    const priceKey = `${variant.id}-price`;
    const stockKey = `${variant.id}-stock`;

    if (!variant.label.trim()) errors[labelKey] = "Enter a sample variant label.";
    if (!variant.sku.trim()) errors[skuKey] = "Enter a sample variant SKU.";

    if (!variant.priceLabel.trim()) errors[priceKey] = "Enter a sample variant price.";
    else if (parseNonNegativeNumericValue(variant.priceLabel) === undefined) {
      errors[priceKey] = "Use a non-negative numeric sample variant price.";
    }

    if (!variant.stockLabel.trim()) errors[stockKey] = "Enter a sample variant stock value.";
    else if (parseNonNegativeNumericValue(variant.stockLabel) === undefined) {
      errors[stockKey] = "Use a non-negative numeric sample variant stock value.";
    }
  }

  return errors;
}

export function validateBusinessHours(hours: BusinessHour[]): PortalFieldErrors {
  const errors: PortalFieldErrors = {};

  for (const hour of hours) {
    if (hour.closed) continue;

    const opens = hour.opens.trim();
    const closes = hour.closes.trim();
    const opensValid = timePattern.test(opens);
    const closesValid = timePattern.test(closes);

    if (!opensValid) errors[`${hour.id}-opens`] = "Enter an opening time.";
    if (!closesValid) errors[`${hour.id}-closes`] = "Enter a closing time.";
    if (opensValid && closesValid && opens >= closes) {
      errors[`${hour.id}-closes`] = "Closing time must be after opening time.";
    }
  }

  return errors;
}

export function hasPortalErrors(errors: PortalFieldErrors): boolean {
  return Object.values(errors).some(Boolean);
}
