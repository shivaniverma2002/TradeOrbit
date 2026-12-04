"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  INITIAL_CATEGORIES,
  type Category,
  type CategoryInput,
} from "@/lib/admin/category-preview-data";

type CategoryPreviewContextValue = Readonly<{
  categories: readonly Category[];
  getCategory: (id: string) => Category | undefined;
  addCategory: (input: CategoryInput) => Category;
  updateCategory: (id: string, input: CategoryInput) => Category | undefined;
}>;

const CategoryPreviewContext =
  createContext<CategoryPreviewContextValue | null>(null);

/**
 * FUNCTION: CategoryPreviewProvider
 *
 * PURPOSE:
 * Supplies the shared in-memory category preview state to all descendant components.
 *
 * INPUT:
 * - children: ReactNode — the app/page subtree that can read the preview context.
 *
 * HOW IT WORKS:
 * 1. Initializes `categories` state from `INITIAL_CATEGORIES` and a ref for the next fictional id.
 * 2. Defines memoized `getCategory`, `addCategory` and `updateCategory` helpers over that state.
 * 3. Bundles them into a memoized context value and renders the provider around `children`.
 *
 * OUTPUT:
 * A React context provider exposing categories and the three preview operations.
 *
 * USED IN:
 * The admin preview layout; consumers include `CategoriesListing`, `CategoryDetailsView`, `CategoryAddView` and `CategoryEditView`.
 *
 * IMPORTANT NOTES:
 * Client component. State is browser-local and resets on reload; there is no backend storage, and the `id` counter ref only produces preview ids such as `FICT-CAT-001`.
 */

/**
 * FUNCTION: getCategory (useCallback)
 *
 * PURPOSE:
 * Looks up a single fictional category by its preview id.
 *
 * INPUT:
 * - id: string — the id supplied by a preview route or table link.
 *
 * HOW IT WORKS:
 * 1. Uses `Array.prototype.find` over the current `categories` array.
 * 2. Compares each category's `id` to the requested id with strict equality.
 *
 * OUTPUT:
 * The matching `Category`, or `undefined` when no local record has that id.
 *
 * USED IN:
 * `CategoryDetailsView` and `CategoryEditView` to resolve the `[id]` route parameter.
 *
 * IMPORTANT NOTES:
 * The callback is recreated when `categories` changes so edits/additions are visible; this is a local memory lookup, not a database query.
 */

// getCategory's categories.find callback: Finds the first category whose id matches the requested preview id.

/**
 * FUNCTION: addCategory (useCallback)
 *
 * PURPOSE:
 * Creates a new fictional category in the provider's local state.
 *
 * INPUT:
 * - input: CategoryInput — the validated name, slug, description and image option from the add form.
 *
 * HOW IT WORKS:
 * 1. Creates a `Category` by spreading the input and assigning a generated `FICT-CAT-` id from the ref counter.
 * 2. Prepends the new category to the current list using a functional state update.
 * 3. Returns the created category to the caller.
 *
 * OUTPUT:
 * The newly created `Category`, including its generated id.
 *
 * USED IN:
 * `CategoryAddView.handleSubmit`; the new record immediately appears in the listing and can be opened by id.
 *
 * IMPORTANT NOTES:
 * Preview-only: no API call or persistence, and the mutation lives only in this provider instance until reload.
 */

// addCategory's setCategories callback: Prepends the new record so it appears first in the default preview order.

/**
 * FUNCTION: updateCategory (useCallback)
 *
 * PURPOSE:
 * Replaces the fields of an existing fictional category in local state.
 *
 * INPUT:
 * - id: string — the id of the category being edited.
 * - input: CategoryInput — the validated replacement field values.
 *
 * HOW IT WORKS:
 * 1. Looks up the existing category by id in the current context data.
 * 2. Returns `undefined` immediately when no matching record exists.
 * 3. Builds `updated` by spreading the existing category and then the new input.
 * 4. Maps over current state, substituting `updated` only for the matching id.
 * 5. Returns the updated category to the caller.
 *
 * OUTPUT:
 * The updated `Category`, or `undefined` if the id was not found.
 *
 * USED IN:
 * `CategoryEditView.handleSubmit`, which uses the result to show or skip its success notice.
 *
 * IMPORTANT NOTES:
 * Preview-only mutation of in-memory data; no backend request, audit event or persistence is involved.
 */

// updateCategory's categories.find callback: Finds the first category whose id matches the requested preview id.
// updateCategory's setCategories callback: Functional state update that maps over the current list so only the matching id is replaced.
// updateCategory's current.map callback: Keeps every non-matching category object untouched while applying the edit.

/**
 * FUNCTION: value (useMemo callback)
 *
 * PURPOSE:
 * Builds a stable context value from current state and the memoized helper functions.
 *
 * INPUT:
 * None — closes over `categories`, `getCategory`, `addCategory` and `updateCategory`.
 *
 * HOW IT WORKS:
 * 1. Collects the current categories and all three operations into one object.
 * 2. Recomputes that object only when one of its dependencies changes.
 *
 * OUTPUT:
 * A `CategoryPreviewContextValue` object for the provider's `value` prop.
 *
 * USED IN:
 * `CategoryPreviewContext.Provider`, and therefore every consumer of `useCategoryPreview`.
 *
 * IMPORTANT NOTES:
 * Memoizing the value avoids re-rendering all consumers on unrelated provider renders; the underlying state is still local preview state.
 */

/**
 * FUNCTION: useCategoryPreview
 *
 * PURPOSE:
 * Gives descendant components typed access to the shared category preview context.
 *
 * INPUT:
 * None — it reads the nearest `CategoryPreviewContext` via `useContext`.
 *
 * HOW IT WORKS:
 * 1. Reads the context, which is `null` when no provider is mounted above the caller.
 * 2. Throws a descriptive error in that case instead of returning an unsafe value.
 * 3. Returns the typed context value otherwise.
 *
 * OUTPUT:
 * The `CategoryPreviewContextValue` with categories and preview operations.
 *
 * USED IN:
 * All category preview screens, including `CategoriesListing`, details, add and edit views.
 *
 * IMPORTANT NOTES:
 * Must be called inside `CategoryPreviewProvider`; throws immediately otherwise, which surfaces missing-provider setup during development.
 */

export function CategoryPreviewProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [categories, setCategories] =
    useState<readonly Category[]>(INITIAL_CATEGORIES);
  const nextIdRef = useRef(INITIAL_CATEGORIES.length + 1);

  const getCategory = useCallback(
    (id: string) => categories.find((category) => category.id === id),
    [categories],
  );

  // Creates a local category with a generated id and prepends it.
  const addCategory = useCallback((input: CategoryInput) => {
    const category: Category = {
      ...input,
      id: `FICT-CAT-${String(nextIdRef.current++).padStart(3, "0")}`,
    };
    // Places the new category at the front of local context state.
    setCategories((current) => [category, ...current]);
    return category;
  }, []);

  const updateCategory = useCallback(
    // Applies field edits to the matching local category record.
    (id: string, input: CategoryInput) => {
      // Finds the local record before applying any edits.
      const existing = categories.find((category) => category.id === id);
      if (!existing) {
        return undefined;
      }
      const updated: Category = { ...existing, ...input };
      // Replaces only the edited record in local context state.
      setCategories((current) =>
        // Maps over categories, swapping in the updated record by id.
        current.map((category) => (category.id === id ? updated : category)),
      );
      return updated;
    },
    [categories],
  );

  const value = useMemo(
    // Exposes current categories and stable helper functions to consumers.
    () => ({ categories, getCategory, addCategory, updateCategory }),
    [categories, getCategory, addCategory, updateCategory],
  );

  return (
    <CategoryPreviewContext.Provider value={value}>
      {children}
    </CategoryPreviewContext.Provider>
  );
}

// Reads the preview context and guards against use outside its provider.
export function useCategoryPreview(): CategoryPreviewContextValue {
  const context = useContext(CategoryPreviewContext);
  if (!context) {
    throw new Error(
      "useCategoryPreview must be used inside CategoryPreviewProvider",
    );
  }
  return context;
}
