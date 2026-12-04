"use client";

/**
 * FUNCTION: OrderPreviewProvider
 *
 * PURPOSE:
 * Owns the shared fictional order list and exposes lookup plus local internal-note mutation to preview order components.
 *
 * INPUT:
 * - children: ReactNode — the wrapped preview UI; Readonly<{ children: ReactNode }> prevents prop mutation.
 *
 * HOW IT WORKS:
 * 1. Initialises readonly orders state from INITIAL_ORDERS.
 * 2. Keeps a note sequence counter in a ref so generated note IDs increment without causing renders.
 * 3. Creates a memoised getOrder callback that finds an order by id.
 * 4. Creates a memoised addInternalNote callback that validates input and prepends a note to the matching order.
 * 5. Memoises the context value from orders, getOrder, and addInternalNote.
 * 6. Provides that value to all children through OrderPreviewContext.Provider.
 *
 * OUTPUT:
 * A provider element wrapping children with shared preview order state.
 *
 * USED IN:
 * The preview order route tree that contains the orders listing and order detail views.
 *
 * IMPORTANT NOTES:
 * This is a client component backed entirely by in-memory state. The context value type is Readonly, getOrder returns Order | undefined for an unknown id, and addInternalNote returns a boolean for success or rejection. Notes reset on reload; no backend, audit log, or notification is involved.
 */

/**
 * FUNCTION: getOrder
 *
 * PURPOSE:
 * Returns the preview order matching a requested id.
 *
 * INPUT:
 * - id: string — the order ID to find in local state.
 *
 * HOW IT WORKS:
 * 1. Reads the current readonly orders array from the provider closure.
 * 2. Uses Array.find with an ID comparison predicate.
 * 3. Keeps the same callback identity until orders changes.
 *
 * OUTPUT:
 * The matching Order, or undefined when no local preview order has that ID.
 *
 * USED IN:
 * OrderDetailsView, which renders the not-found preview state when the result is undefined.
 *
 * IMPORTANT NOTES:
 * This is a local memory lookup only; no API request is made.
 */

// The nested predicate compares each local order's id with the requested id.

/**
 * FUNCTION: addInternalNote
 *
 * PURPOSE:
 * Adds a validated fictional internal note to one preview order's local note list.
 *
 * INPUT:
 * - orderId: string — ID of the order that should receive the note.
 * - body: string — raw note text from the detail-page textarea.
 *
 * HOW IT WORKS:
 * 1. Trims the body with String.prototype.trim.
 * 2. Rejects empty text or an unknown orderId by returning false.
 * 3. Builds an InternalNote with a generated FICT-NOTE id, local author label, trimmed body, and fictional time label.
 * 4. Increments noteSequenceRef for the next generated ID.
 * 5. Replaces only the matching order in state and prepends the note to its internalNotes.
 * 6. Returns true after scheduling the state update.
 *
 * OUTPUT:
 * boolean: true when a note was queued for local state, false otherwise.
 *
 * USED IN:
 * OrderDetailsView's handleNoteSubmit, which shows success or error feedback from this result.
 *
 * IMPORTANT NOTES:
 * This does not write to a backend, create an audit event, or send a notification. The note only lives in this tab's React state.
 */

// Confirms the target order exists before mutating local preview state.

/**
 * FUNCTION: setOrders updater
 *
 * PURPOSE:
 * Produces the next readonly orders array with one new note prepended to the target order.
 *
 * INPUT:
 * - current: readonly Order[] — the latest provider state supplied by React.
 *
 * HOW IT WORKS:
 * 1. Receives the current orders array from React.
 * 2. Maps over it and applies current.map with an ID comparison.
 * 3. Leaves non-matching orders untouched by reference.
 * 4. Returns a shallow copy of the matching order with [note, ...order.internalNotes].
 *
 * OUTPUT:
 * A new readonly Order[] for React to commit.
 *
 * USED IN:
 * The setOrders call inside addInternalNote.
 *
 * IMPORTANT NOTES:
 * The functional update avoids relying on a stale orders closure. Notes are prepended so the newest appears first in OrderDetailsView.
 */

// Replaces only the target order and keeps every other order unchanged.

/**
 * FUNCTION: useMemo value factory
 *
 * PURPOSE:
 * Creates the stable context object consumed by preview order components.
 *
 * INPUT:
 * None.
 *
 * HOW IT WORKS:
 * 1. Reads orders, getOrder, and addInternalNote from the provider scope.
 * 2. Returns them together as the OrderPreviewContextValue object.
 * 3. Recomputes only when one of those three dependencies changes.
 *
 * OUTPUT:
 * A readonly-shaped context value with orders, getOrder, and addInternalNote.
 *
 * USED IN:
 * OrderPreviewContext.Provider value prop below.
 *
 * IMPORTANT NOTES:
 * Memoising the object avoids unnecessary consumer re-renders caused only by a new wrapper object identity.
 */

/**
 * FUNCTION: useOrderPreview
 *
 * PURPOSE:
 * Gives descendant components typed access to the shared fictional order preview context.
 *
 * INPUT:
 * None.
 *
 * HOW IT WORKS:
 * 1. Calls useContext(OrderPreviewContext).
 * 2. Checks whether a provider supplied a context value.
 * 3. Throws a clear error when no provider is present.
 * 4. Returns the context value otherwise.
 *
 * OUTPUT:
 * OrderPreviewContextValue containing orders, getOrder, and addInternalNote.
 *
 * USED IN:
 * OrdersListing and OrderDetailsView, which read the shared preview state.
 *
 * IMPORTANT NOTES:
 * This hook must be called inside OrderPreviewProvider. The throw is a developer guard against missing provider setup, not a backend error.
 */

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
  INITIAL_ORDERS,
  type InternalNote,
  type Order,
} from "@/lib/admin/order-preview-data";

type OrderPreviewContextValue = Readonly<{
  orders: readonly Order[];
  getOrder: (id: string) => Order | undefined;
  addInternalNote: (orderId: string, body: string) => boolean;
}>;

const OrderPreviewContext = createContext<OrderPreviewContextValue | null>(
  null,
);

// Owns shared fictional order state and exposes lookup plus local note mutation.
export function OrderPreviewProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [orders, setOrders] = useState<readonly Order[]>(INITIAL_ORDERS);
  const noteSequenceRef = useRef(1);

  // Looks up a fictional order by id from the current local state.
  const getOrder = useCallback(
    (id: string) => orders.find((order) => order.id === id), // Predicate compares each candidate order id with the requested id.
    [orders],
  );

  const addInternalNote = useCallback(
    // Validates and prepends a fictional internal note to the matching order.
    (orderId: string, body: string) => {
      const trimmed = body.trim();
      // Confirms the target order exists before mutating local preview state.
      if (!trimmed || !orders.some((order) => order.id === orderId)) {
        return false;
      }

      const note: InternalNote = {
        id: `FICT-NOTE-${String(noteSequenceRef.current++).padStart(4, "0")}`,
        authorLabel: "Local preview operator",
        body: trimmed,
        createdAtLabel: "Just now (fictional preview time)",
      };

      // Produces the next orders array with the new note prepended.
      setOrders((current) =>
        // Replaces only the target order and leaves other orders unchanged.
        current.map((order) =>
          order.id === orderId
            ? { ...order, internalNotes: [note, ...order.internalNotes] }
            : order,
        ),
      );

      return true;
    },
    [orders],
  );

  const value = useMemo(
    // Builds the memoised context value consumed by preview order components.
    () => ({ orders, getOrder, addInternalNote }),
    [orders, getOrder, addInternalNote],
  );

  return (
    <OrderPreviewContext.Provider value={value}>
      {children}
    </OrderPreviewContext.Provider>
  );
}

// Gives descendants typed access to the shared fictional order context.
export function useOrderPreview(): OrderPreviewContextValue {
  const context = useContext(OrderPreviewContext);
  if (!context) {
    throw new Error("useOrderPreview must be used inside OrderPreviewProvider");
  }
  return context;
}
