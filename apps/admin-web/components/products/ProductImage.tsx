import {
  getProductImageOption,
  type ProductImageOptionId,
} from "@/lib/admin/product-preview-data";

/**
 * FUNCTION: ProductImage
 *
 * PURPOSE:
 * Renders a local text placeholder that represents a fictional product image option.
 *
 * INPUT:
 * - optionId: ProductImageOptionId; the union-constrained ID of a documented fictional image option.
 * - label: string; contextual text used in the accessible name, such as a product or tile name.
 * - size?: `"sm" | "tile" | "lg"`; optional size variant, defaulting to `"sm"`.
 * - className?: string; optional extra classes for the placeholder container, defaulting to an empty string.
 *   The props object is `Readonly`, so the component does not mutate it.
 *
 * HOW IT WORKS:
 * 1. Looks up the option with `getProductImageOption(optionId)`.
 * 2. Selects one of three size class strings using the `size` union.
 * 3. Renders a `<div>` with `role="img"` and an `aria-label` built from `label` and `option.label`.
 * 4. Shows `option.initials` inside an `aria-hidden` span so the accessible name is not duplicated by visible text.
 *
 * OUTPUT:
 * A styled placeholder element that stands in for an image.
 *
 * USED IN:
 * Product details gallery, product form image tiles and current-selection preview, and product listing rows.
 *
 * IMPORTANT NOTES:
 * - Fictional placeholder only: no file, URL, or network image is loaded.
 * - There is no `onError` fallback handler because no image request can fail; the initials placeholder is always rendered.
 * - This component does not set `aria-describedby`; accessible naming is provided by `role="img"` and `aria-label`.
 * - Form-level validation errors that use `aria-describedby` are handled in `ProductForm`, not here.
 */
export function ProductImage({
  optionId,
  label,
  size = "sm",
  className = "",
}: Readonly<{
  optionId: ProductImageOptionId;
  label: string;
  size?: "sm" | "tile" | "lg";
  className?: string;
}>) {
  const option = getProductImageOption(optionId);
  const sizeClass =
    size === "lg"
      ? "h-44 w-full text-xl"
      : size === "tile"
        ? "h-14 w-full text-sm"
        : "size-10 text-xs";

  return (
    <div
      role="img"
      aria-label={`Fictional preview image: ${label}. ${option.label}.`}
      className={`grid shrink-0 place-items-center rounded-lg border border-steel-200 bg-steel-50 font-semibold text-ink-700 ${sizeClass} ${className}`}
    >
      <span aria-hidden="true">{option.initials}</span>
    </div>
  );
}
