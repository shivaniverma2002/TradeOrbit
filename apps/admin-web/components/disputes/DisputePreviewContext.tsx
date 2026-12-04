"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  INITIAL_DISPUTES,
  type Dispute,
} from "@/lib/admin/dispute-preview-data";

type DisputePreviewContextValue = Readonly<{
  disputes: readonly Dispute[];
}>;

const DisputePreviewContext = createContext<DisputePreviewContextValue | null>(
  null,
);

/**
 * FUNCTION: DisputePreviewProvider
 *
 * PURPOSE:
 * Provides the local, read-only dispute preview dataset to descendant components.
 *
 * INPUT:
 * - children: ReactNode — nested UI that may call `useDisputePreview()`.
 *
 * HOW IT WORKS:
 * 1. Initializes `disputes` from `INITIAL_DISPUTES` with `useState`.
 * 2. Exposes no setter, so descendants cannot mutate the specimen queue.
 * 3. Memoizes the context value and wraps `children` in the provider.
 *
 * OUTPUT:
 * A `DisputePreviewContext.Provider` whose value contains `disputes`.
 *
 * USED IN:
 * The moderation disputes preview screen through `DisputeQueueListing`.
 *
 * IMPORTANT NOTES:
 * "use client" provider. Data is fictional and in-memory; no backend request, assignment, resolution, refund, or authorization check is performed here.
 */
export function DisputePreviewProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [disputes] = useState<readonly Dispute[]>(INITIAL_DISPUTES);
  /**
   * FUNCTION: context value useMemo callback
   *
   * PURPOSE:
   * Builds the stable context object for the static dispute snapshot.
   *
   * INPUT:
   * None — closes over `disputes`.
   *
   * HOW IT WORKS:
   * 1. Returns `{ disputes }` and recomputes only if the snapshot changes.
   *
   * OUTPUT:
   * A `DisputePreviewContextValue` object for the provider.
   *
   * USED IN:
   * `DisputePreviewContext.Provider` and consumers of `useDisputePreview`.
   *
   * IMPORTANT NOTES:
   * No action functions are included in the context value; the queue is read-only.
   */
  const value = useMemo(() => ({ disputes }), [disputes]);

  return (
    <DisputePreviewContext.Provider value={value}>
      {children}
    </DisputePreviewContext.Provider>
  );
}

/**
 * FUNCTION: useDisputePreview
 *
 * PURPOSE:
 * Reads the dispute preview context and guards against use outside its provider.
 *
 * INPUT:
 * None.
 *
 * HOW IT WORKS:
 * 1. Calls `useContext(DisputePreviewContext)`.
 * 2. Throws a developer-facing error when no provider value exists.
 * 3. Returns the typed `DisputePreviewContextValue`.
 *
 * OUTPUT:
 * `{ disputes }` from the nearest provider.
 *
 * USED IN:
 * `DisputeQueueListing` to read the fictional dispute rows.
 *
 * IMPORTANT NOTES:
 * Must be called inside `DisputePreviewProvider`; the error is a local developer guard, not an API response.
 */
export function useDisputePreview(): DisputePreviewContextValue {
  const context = useContext(DisputePreviewContext);
  if (!context) {
    throw new Error(
      "useDisputePreview must be used inside DisputePreviewProvider",
    );
  }
  return context;
}
