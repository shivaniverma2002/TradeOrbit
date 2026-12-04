"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { INITIAL_VENDORS, type Vendor } from "@/lib/admin/vendor-preview-data";

type VendorPreviewContextValue = Readonly<{
  vendors: readonly Vendor[];
  getVendor: (id: string) => Vendor | undefined;
}>;

const VendorPreviewContext = createContext<VendorPreviewContextValue | null>(
  null,
);

/**
 * FUNCTION: VendorPreviewProvider
 *
 * PURPOSE:
 * Supplies fictional vendor records and a lookup helper to descendant preview
 * components through React context.
 *
 * INPUT:
 * - children: ReactNode — the UI tree that may read the context.
 *
 * HOW IT WORKS:
 * 1. Initializes `vendors` once from the static `INITIAL_VENDORS` array.
 * 2. Defines a memoized `getVendor` lookup over that array.
 * 3. Builds a single context `value` object with `useMemo`.
 * 4. Wraps `children` in `VendorPreviewContext.Provider`.
 *
 * OUTPUT:
 * A provider element exposing `{ vendors, getVendor }` to consumers.
 *
 * USED IN:
 * Mounted in the admin root layout so listing and detail preview pages share
 * the same in-memory vendor records.
 *
 * IMPORTANT NOTES:
 * - Client component; the data is fictional, local and resets on reload.
 * - State has no setter, so this preview cannot create, edit or delete vendors,
 *   and no backend request is made.
 */
export function VendorPreviewProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [vendors] = useState<readonly Vendor[]>(INITIAL_VENDORS);

  /**
   * FUNCTION: getVendor (useCallback)
   *
   * PURPOSE:
   * Finds one fictional vendor in local state by its id.
   *
   * INPUT:
   * - id: string — the vendor identifier to look up.
   *
   * HOW IT WORKS:
   * 1. Reads the stable `vendors` array from state.
   * 2. Scans it with `find`, comparing each record's id exactly.
   *
   * OUTPUT:
   * The matching `Vendor`, or `undefined` when no fictional record matches.
   *
   * USED IN:
   * Exposed on the context value; `VendorDetailsView` calls it with the route id.
   *
   * IMPORTANT NOTES:
   * - Cached while `vendors` is unchanged; state is never mutated here.
   * - No backend lookup or real vendor record is involved.
   */
  const getVendor = useCallback(
    // Nested find callback: exact id comparison across local records.
    (id: string) => vendors.find((vendor) => vendor.id === id),
    [vendors],
  );

  /**
   * FUNCTION: context value memo callback
   *
   * PURPOSE:
   * Keeps a single stable context object for every consumer of preview state.
   *
   * INPUT:
   * - None; closes over `vendors` and `getVendor`.
   *
   * HOW IT WORKS:
   * 1. Combines the local vendor array and lookup helper into one object.
   * 2. Recomputes only when either dependency changes.
   *
   * OUTPUT:
   * A `VendorPreviewContextValue` object matching the declared type.
   *
   * USED IN:
   * Passed as the `value` prop of `VendorPreviewContext.Provider`.
   *
   * IMPORTANT NOTES:
   * - The `Readonly` type marks shared fields as read-only to consumers.
   * - `getVendor` returns `Vendor | undefined`, so callers must handle missing ids.
   */
  const value = useMemo(() => ({ vendors, getVendor }), [vendors, getVendor]);

  return (
    <VendorPreviewContext.Provider value={value}>
      {children}
    </VendorPreviewContext.Provider>
  );
}

/**
 * FUNCTION: useVendorPreview
 *
 * PURPOSE:
 * Gives preview components typed access to the shared vendor context.
 *
 * INPUT:
 * - None.
 *
 * HOW IT WORKS:
 * 1. Reads `VendorPreviewContext` with `useContext`.
 * 2. Throws a descriptive error when no provider is mounted.
 * 3. Returns the context value when present.
 *
 * OUTPUT:
 * `VendorPreviewContextValue`: `{ vendors, getVendor }`.
 *
 * USED IN:
 * Called by `VendorsListing` and `VendorDetailsView`.
 *
 * IMPORTANT NOTES:
 * - Must be used inside `VendorPreviewProvider`; the guard prevents silently
 *   reading undefined data.
 * - Exposes fictional in-memory data only; no mutation API is provided.
 */
export function useVendorPreview(): VendorPreviewContextValue {
  const context = useContext(VendorPreviewContext);
  if (!context) {
    throw new Error(
      "useVendorPreview must be used inside VendorPreviewProvider",
    );
  }
  return context;
}
