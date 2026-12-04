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
  INITIAL_PRODUCTS,
  type Product,
  type ProductInput,
} from "@/lib/admin/product-preview-data";

/**
 * ProductPreviewContextValue is a `Readonly` contract for consumers: a readonly product array plus
 * typed lookup, add, and update functions. `Product | undefined` makes failed lookups explicit.
 */
type ProductPreviewContextValue = Readonly<{
  products: readonly Product[];
  getProduct: (id: string) => Product | undefined;
  addProduct: (input: ProductInput) => Product;
  updateProduct: (id: string, input: ProductInput) => Product | undefined;
}>;

const ProductPreviewContext = createContext<ProductPreviewContextValue | null>(
  null,
);

/**
 * FUNCTION: ProductPreviewProvider
 *
 * PURPOSE:
 * Owns the shared fictional product catalogue in React state and exposes lookup and mutation helpers to consumers.
 *
 * INPUT:
 * - children: React.ReactNode; the admin UI that can read or update preview products.
 *   The props object is `Readonly`, so the provider does not mutate it.
 *
 * HOW IT WORKS:
 * 1. Initializes `products` from `INITIAL_PRODUCTS` with `useState`.
 * 2. Keeps the next generated product number in a `useRef` so new IDs advance across renders.
 * 3. Defines memoized `getProduct`, `addProduct`, and `updateProduct` callbacks over that state.
 * 4. Combines them with `products` into a `useMemo` context value.
 * 5. Renders `ProductPreviewContext.Provider` around `children`.
 *
 * OUTPUT:
 * A provider element that shares in-memory product state with all descendant consumers.
 *
 * USED IN:
 * The admin root layout wraps the preview UI with this provider; views and the listing call `useProductPreview()`.
 *
 * IMPORTANT NOTES:
 * - Client component.
 * - State is local to the browser tab and resets on reload to the fictional seed catalogue.
 * - No backend read, write, upload, or persistence occurs.
 */
export function ProductPreviewProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [products, setProducts] =
    useState<readonly Product[]>(INITIAL_PRODUCTS);
  const nextIdRef = useRef(INITIAL_PRODUCTS.length + 1);

  /**
   * FUNCTION: getProduct
   *
   * PURPOSE:
   * Finds one fictional product in the current in-memory list by ID.
   *
   * INPUT:
   * - id: string; the product ID requested by a details or edit view.
   *
   * HOW IT WORKS:
   * 1. The `useCallback` wrapper returns a function over the current `products` state.
   * 2. That function calls `products.find(...)` with a predicate comparing each row's `id` to the requested ID:
   *    it compares each local row's ID with the requested ID.
   * 3. The dependency array is `[products]` so the lookup refreshes when preview state changes.
   *
   * OUTPUT:
   * A matching `Product`, or `undefined` when no local record has that ID.
   *
   * USED IN:
   * `ProductDetailsView` and `ProductEditView`.
   *
   * IMPORTANT NOTES:
   * - This is a local array lookup, not a backend query.
   * - `undefined` is an expected result that views handle with a not-found state.
   */
  const getProduct = useCallback(
    (id: string) => products.find((product) => product.id === id),
    [products],
  );

  /**
   * FUNCTION: addProduct
   *
   * PURPOSE:
   * Creates a temporary fictional product from validated form input and prepends it to preview state.
   *
   * INPUT:
   * - input: ProductInput; typed values supplied by `ProductAddView` after form validation.
   *
   * HOW IT WORKS:
   * 1. Spreads `input` into a new `Product`.
   * 2. Generates an ID from `nextIdRef.current`, pads it to three digits, then increments the ref.
   * 3. Sets `lastUpdated` to a fictional "Just now" label.
   * 4. Uses a functional `setProducts` update to prepend the new product so it appears first in the local preview list.
   * 5. Returns the newly created object.
   *
   * OUTPUT:
   * The created `Product`, including its generated ID and local timestamp label.
   *
   * USED IN:
   * `ProductAddView.handleSubmit`, which uses the returned ID/name for its success notice.
   *
   * IMPORTANT NOTES:
   * - The generated ID is local to this tab and is not a persisted database identifier.
   * - The empty dependency array is safe because state and ref setters are stable and the ref holds mutable state.
   * - No backend request or duplicate-ID check beyond local generation occurs.
   * - Prepends the new product so it appears first in the local preview list.
   *
   * FUNCTION: updateProduct
   *
   * PURPOSE:
   * Applies validated form input to an existing fictional product in local preview state.
   *
   * INPUT:
   * - id: string; the product ID from the edit route.
   * - input: ProductInput; typed values supplied by `ProductEditView` after form validation.
   *
   * HOW IT WORKS:
   * 1. Searches the current `products` state for `id`; this verifies that the route ID refers to a product in local preview state.
   * 2. Returns `undefined` immediately when no matching local record exists.
   * 3. Spreads the existing product and `input` into `updated`, refreshing the fictional `lastUpdated` label.
   * 4. Uses a functional `setProducts` update with `map` to replace only the matching row after a matching product was found.
   * 5. Swaps in the updated row while leaving unrelated products unchanged.
   * 6. Returns the updated object.
   *
   * OUTPUT:
   * The updated `Product`, or `undefined` when the ID is absent from local memory.
   *
   * USED IN:
   * `ProductEditView.handleSubmit`, which uses the result to control its success notice.
   *
   * IMPORTANT NOTES:
   * - The lookup uses the `products` dependency, so the callback is refreshed when preview state changes.
   * - No backend record is queried or written.
   * - Missing products are reported through `undefined`, matching the context type contract.
   *
   * FUNCTION: context value useMemo callback
   *
   * PURPOSE:
   * Builds a stable context object from the current products and preview helper functions.
   *
   * INPUT:
   * - None
   *
   * HOW IT WORKS:
   * 1. Creates an object containing `products`, `getProduct`, `addProduct`, and `updateProduct`.
   * 2. Lists all four values in the dependency array so the object changes when any of them changes.
   * 3. Prevents consumers from receiving a new context object on every render when nothing changed.
   *
   * OUTPUT:
   * A `ProductPreviewContextValue` object for the provider's `value` prop.
   *
   * USED IN:
   * The `ProductPreviewContext.Provider` in `ProductPreviewProvider`.
   *
   * IMPORTANT NOTES:
   * - Memoization controls object identity only; it is not a data cache or persistence layer.
   * - The context remains local to this browser tab.
   *
   * FUNCTION: useProductPreview
   *
   * PURPOSE:
   * Gives descendant components typed access to the shared fictional product preview state and helpers.
   *
   * INPUT:
   * - None
   *
   * HOW IT WORKS:
   * 1. Calls `useContext(ProductPreviewContext)`.
   * 2. Throws a clear error when no provider is present.
   * 3. Returns the typed `ProductPreviewContextValue` when the context exists.
   *
   * OUTPUT:
   * The current `products` array plus `getProduct`, `addProduct`, and `updateProduct`.
   *
   * USED IN:
   * `ProductAddView`, `ProductDetailsView`, `ProductEditView`, and `ProductsListing`.
   *
   * IMPORTANT NOTES:
   * - Client hook that must be called inside `ProductPreviewProvider`.
   * - The thrown error is a development guard against missing provider setup.
   * - All returned data is fictional in-memory state, not backend data.
   */
  const addProduct = useCallback((input: ProductInput) => {
    const product: Product = {
      ...input,
      id: `FICT-PRD-${String(nextIdRef.current++).padStart(3, "0")}`,
      lastUpdated: "Just now (fictional)",
    };
    setProducts((current) => [product, ...current]);
    return product;
  }, []);

  const updateProduct = useCallback(
    (id: string, input: ProductInput) => {
      // Applies validated edits only when the route ID matches local preview state.
      // Looks up the local row so an unknown ID returns undefined.
      const existing = products.find((product) => product.id === id);
      if (!existing) {
        return undefined;
      }
      const updated: Product = {
        ...existing,
        ...input,
        lastUpdated: "Just now (fictional)",
      };
      // Replaces the matching row without mutating unrelated preview products.
      // Swaps in the updated row while leaving unrelated products unchanged.
      setProducts((current) =>
        current.map((product) => (product.id === id ? updated : product)),
      );
      return updated;
    },
    [products],
  );

  // Exposes current products and helpers as one memoized context value.
  const value = useMemo(
    () => ({ products, getProduct, addProduct, updateProduct }),
    [products, getProduct, addProduct, updateProduct],
  );

  return (
    <ProductPreviewContext.Provider value={value}>
      {children}
    </ProductPreviewContext.Provider>
  );
}

// Reads the typed preview context and guards against use outside the provider.
export function useProductPreview(): ProductPreviewContextValue {
  const context = useContext(ProductPreviewContext);
  if (!context) {
    throw new Error(
      "useProductPreview must be used inside ProductPreviewProvider",
    );
  }
  return context;
}
