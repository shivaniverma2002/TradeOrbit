"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  INITIAL_CUSTOMERS,
  type Customer,
} from "@/lib/admin/customer-preview-data";

type CustomerPreviewContextValue = Readonly<{
  customers: readonly Customer[];
  getCustomer: (id: string) => Customer | undefined;
}>;

const CustomerPreviewContext =
  createContext<CustomerPreviewContextValue | null>(null);

/**
 * FUNCTION: CustomerPreviewProvider
 *
 * PURPOSE:
 * Supplies the local, read-only customer preview dataset to descendant components.
 *
 * INPUT:
 * - children: ReactNode — nested UI that may call `useCustomerPreview()`.
 *
 * HOW IT WORKS:
 * 1. Initializes `customers` state once from `INITIAL_CUSTOMERS` with `useState`.
 * 2. Exposes no setter, so descendants cannot mutate the specimen list.
 * 3. Creates a memoized `getCustomer` lookup and a memoized context `value`.
 * 4. Wraps `children` in `CustomerPreviewContext.Provider`.
 *
 * OUTPUT:
 * A React provider whose value contains `customers` and `getCustomer`.
 *
 * USED IN:
 * Designed to wrap the preview customer listing and detail screens so both read the same in-memory records.
 *
 * IMPORTANT NOTES:
 * "use client" provider. State resets on reload; no API call, persistence, or backend authorization is performed here.
 */
export function CustomerPreviewProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [customers] = useState<readonly Customer[]>(INITIAL_CUSTOMERS);

  /**
   * FUNCTION: getCustomer (useCallback)
   *
   * PURPOSE:
   * Finds one fictional customer by identifier for the detail view.
   *
   * INPUT:
   * - id: string — customer profile identifier from the route.
   *
   * HOW IT WORKS:
   * 1. Uses `customers.find` to compare each in-memory record's `id`.
   * 2. Keeps the function stable until the `customers` snapshot changes.
   *
   * OUTPUT:
   * The matching `Customer`, or `undefined` when the id is not in local state.
   *
   * USED IN:
   * `CustomerDetailsView` calls it to choose between the detail layout and the local not-found specimen.
   *
   * IMPORTANT NOTES:
   * Exact local lookup only; returns `undefined` rather than querying a backend.
   */
  const getCustomer = useCallback(
    // Only the identifier is compared; this find predicate never performs a backend lookup.
    (id: string) => customers.find((customer) => customer.id === id),
    [customers],
  );

  /**
   * FUNCTION: context value useMemo callback
   *
   * PURPOSE:
   * Builds the stable object shared through `CustomerPreviewContext`.
   *
   * INPUT:
   * None — closes over `customers` and `getCustomer`.
   *
   * HOW IT WORKS:
   * 1. Returns an object containing the customer snapshot and lookup function.
   * 2. Recomputes only when `customers` or `getCustomer` changes.
   *
   * OUTPUT:
   * A `CustomerPreviewContextValue` object for the provider.
   *
   * USED IN:
   * `CustomerPreviewContext.Provider` and every consumer of `useCustomerPreview`.
   *
   * IMPORTANT NOTES:
   * The value is read-only in practice because no setter is exposed.
   */
  const value = useMemo(
    () => ({ customers, getCustomer }),
    [customers, getCustomer],
  );

  return (
    <CustomerPreviewContext.Provider value={value}>
      {children}
    </CustomerPreviewContext.Provider>
  );
}

/**
 * FUNCTION: useCustomerPreview
 *
 * PURPOSE:
 * Reads the customer preview context and guards against use outside its provider.
 *
 * INPUT:
 * None.
 *
 * HOW IT WORKS:
 * 1. Calls `useContext(CustomerPreviewContext)`.
 * 2. Throws a developer-facing error when no provider value exists.
 * 3. Returns the typed `CustomerPreviewContextValue`.
 *
 * OUTPUT:
 * `{ customers, getCustomer }` from the nearest provider.
 *
 * USED IN:
 * `CustomersListing` and `CustomerDetailsView` to read fictional customer records.
 *
 * IMPORTANT NOTES:
 * Must be called inside `CustomerPreviewProvider`; the thrown error is a local developer guard, not an API response.
 */
export function useCustomerPreview(): CustomerPreviewContextValue {
  const context = useContext(CustomerPreviewContext);
  if (!context) {
    throw new Error(
      "useCustomerPreview must be used inside CustomerPreviewProvider",
    );
  }
  return context;
}
