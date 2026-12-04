"use client";

/**
 * TYPE: ShipmentRow
 *
 * PURPOSE:
 * Describes a shipment table row as a preview Shipment plus a vendor label resolved from its fulfilment unit.
 *
 * IMPORTANT NOTES:
 * The added label is Readonly because the table only displays derived preview data.
 */

/**
 * FUNCTION: itemColumns.item.render
 *
 * PURPOSE:
 * Renders the fictional item label and its variant in one order-line cell.
 *
 * INPUT:
 * - row: OrderLine — the fictional order line supplied by DataTable.
 *
 * HOW IT WORKS:
 * 1. Reads row.label for the primary text.
 * 2. Reads row.variantLabel for the secondary text.
 * 3. Wraps both in a div so the table displays them as one cell.
 *
 * OUTPUT:
 * JSX containing the item name and variant label.
 *
 * USED IN:
 * The Order lines table on this preview order detail page.
 *
 * IMPORTANT NOTES:
 * These labels are fictional; no product or variant record is queried.
 */

/**
 * FUNCTION: itemColumns.vendor.render
 *
 * PURPOSE:
 * Displays the fictional vendor assigned to an order line.
 *
 * INPUT:
 * - row: OrderLine — the fictional order line supplied by DataTable.
 *
 * HOW IT WORKS:
 * 1. Reads the precomputed row.vendorLabel.
 * 2. Returns it directly for DataTable to render as text.
 *
 * OUTPUT:
 * The vendor label string.
 *
 * USED IN:
 * The Fictional vendor column of the Order lines table.
 *
 * IMPORTANT NOTES:
 * The label comes from preview data; no vendor record is queried.
 */

/**
 * FUNCTION: itemColumns.quantity.render
 *
 * PURPOSE:
 * Displays how many units a fictional order line contains.
 *
 * INPUT:
 * - row: OrderLine — the fictional order line supplied by DataTable.
 *
 * HOW IT WORKS:
 * 1. Reads the row.quantity value from preview data.
 * 2. Returns it unchanged for display.
 *
 * OUTPUT:
 * The numeric quantity for the cell.
 *
 * USED IN:
 * The Quantity column of the Order lines table.
 *
 * IMPORTANT NOTES:
 * No stock or inventory system is queried.
 */

/**
 * FUNCTION: itemColumns.unit.render
 *
 * PURPOSE:
 * Formats the fictional price of one unit in the order line's currency.
 *
 * INPUT:
 * - row: OrderLine — provides unitPrice and currencyCode.
 *
 * HOW IT WORKS:
 * 1. Passes row.unitPrice to formatPreviewCurrency.
 * 2. Passes row.currencyCode so the preview formatter uses the line's currency.
 * 3. Returns the formatted string for the table cell.
 *
 * OUTPUT:
 * A formatted currency string.
 *
 * USED IN:
 * The Unit price column of the Order lines table.
 *
 * IMPORTANT NOTES:
 * This is display formatting of fictional preview data, not a payment calculation.
 */

/**
 * FUNCTION: itemColumns.line.render
 *
 * PURPOSE:
 * Formats the fictional total for one order line.
 *
 * INPUT:
 * - row: OrderLine — provides lineTotal and currencyCode.
 *
 * HOW IT WORKS:
 * 1. Passes row.lineTotal to formatPreviewCurrency.
 * 2. Passes row.currencyCode for consistent currency formatting.
 *
 * OUTPUT:
 * A formatted currency string.
 *
 * USED IN:
 * The Line total column of the Order lines table.
 *
 * IMPORTANT NOTES:
 * The total is precomputed in preview data; this callback only formats it.
 */

/**
 * FUNCTION: itemColumns.state.render
 *
 * PURPOSE:
 * Shows the fictional state of an order line in a status badge.
 *
 * INPUT:
 * - row: OrderLine — provides the fictional statusLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.statusLabel from the preview record.
 * 2. Appends "(fictional)" to make the preview status explicit.
 * 3. Passes the resulting string to StatusBadge.
 *
 * OUTPUT:
 * JSX for a labelled status badge.
 *
 * USED IN:
 * The Line state column of the Order lines table.
 *
 * IMPORTANT NOTES:
 * The label is illustrative; no authoritative line state machine is asserted.
 */

/**
 * FUNCTION: paymentColumns.provider.render
 *
 * PURPOSE:
 * Displays the fictional payment provider label for one payment record.
 *
 * INPUT:
 * - row: PaymentRecord — the preview payment record supplied by DataTable.
 *
 * HOW IT WORKS:
 * 1. Reads row.providerLabel from the preview record.
 * 2. Returns the string for the cell.
 *
 * OUTPUT:
 * The fictional provider label.
 *
 * USED IN:
 * The Fictional provider column of the Payment information table.
 *
 * IMPORTANT NOTES:
 * No payment gateway is contacted.
 */

/**
 * FUNCTION: paymentColumns.reference.render
 *
 * PURPOSE:
 * Displays the fictional provider reference for one payment record.
 *
 * INPUT:
 * - row: PaymentRecord — the preview payment record supplied by DataTable.
 *
 * HOW IT WORKS:
 * 1. Reads row.providerReferenceLabel.
 * 2. Returns it as plain text.
 *
 * OUTPUT:
 * The fictional reference label.
 *
 * USED IN:
 * The Fictional reference column of the Payment information table.
 *
 * IMPORTANT NOTES:
 * This is not a real transaction reference and no provider is queried.
 */

/**
 * FUNCTION: paymentColumns.state.render
 *
 * PURPOSE:
 * Shows the fictional payment state in a status badge.
 *
 * INPUT:
 * - row: PaymentRecord — provides the fictional payment statusLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.statusLabel.
 * 2. Appends "(fictional)" to the label.
 * 3. Renders the result with StatusBadge.
 *
 * OUTPUT:
 * JSX for a labelled payment status badge.
 *
 * USED IN:
 * The Payment state column of the Payment information table.
 *
 * IMPORTANT NOTES:
 * The state is illustrative; no authoritative payment state machine is asserted.
 */

/**
 * FUNCTION: paymentColumns.amount.render
 *
 * PURPOSE:
 * Formats the fictional payment amount using the record's currency.
 *
 * INPUT:
 * - row: PaymentRecord — provides amount and currencyCode.
 *
 * HOW IT WORKS:
 * 1. Passes row.amount to formatPreviewCurrency.
 * 2. Passes row.currencyCode for the correct preview currency format.
 *
 * OUTPUT:
 * A formatted currency string.
 *
 * USED IN:
 * The Amount column of the Payment information table.
 *
 * IMPORTANT NOTES:
 * This formats preview data only; no payment is captured or refunded.
 */

/**
 * FUNCTION: paymentColumns.created.render
 *
 * PURPOSE:
 * Displays the prewritten creation time label for a fictional payment.
 *
 * INPUT:
 * - row: PaymentRecord — provides createdAtLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.createdAtLabel from the preview record.
 * 2. Returns it unchanged.
 *
 * OUTPUT:
 * The fictional creation-time label.
 *
 * USED IN:
 * The Created column of the Payment information table.
 *
 * IMPORTANT NOTES:
 * The label is supplied by local preview data, not an audit log.
 */

/**
 * FUNCTION: shipmentColumns.unit.render
 *
 * PURPOSE:
 * Displays the vendor label derived for a shipment row.
 *
 * INPUT:
 * - row: ShipmentRow — a Shipment augmented with vendorLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.vendorLabel, which was resolved from the matching fulfilment unit.
 * 2. Returns it as the cell text.
 *
 * OUTPUT:
 * The derived vendor label, or the preview fallback label.
 *
 * USED IN:
 * The Fictional vendor unit column of the shipment table.
 *
 * IMPORTANT NOTES:
 * The value is a local derivation; no vendor or warehouse service is queried.
 */

/**
 * FUNCTION: shipmentColumns.carrier.render
 *
 * PURPOSE:
 * Displays the fictional carrier label for a shipment.
 *
 * INPUT:
 * - row: ShipmentRow — the shipment preview record.
 *
 * HOW IT WORKS:
 * 1. Reads row.carrierLabel.
 * 2. Returns it for display.
 *
 * OUTPUT:
 * The fictional carrier label.
 *
 * USED IN:
 * The Fictional carrier column of the shipment table.
 *
 * IMPORTANT NOTES:
 * No shipment provider is contacted or selected by this page.
 */

/**
 * FUNCTION: shipmentColumns.tracking.render
 *
 * PURPOSE:
 * Displays the fictional tracking reference for a shipment.
 *
 * INPUT:
 * - row: ShipmentRow — the shipment preview record.
 *
 * HOW IT WORKS:
 * 1. Reads row.trackingReference from preview data.
 * 2. Returns it as text.
 *
 * OUTPUT:
 * The fictional tracking reference.
 *
 * USED IN:
 * The Fictional tracking reference column of the shipment table.
 *
 * IMPORTANT NOTES:
 * This is not a live tracking lookup.
 */

/**
 * FUNCTION: shipmentColumns.state.render
 *
 * PURPOSE:
 * Shows the fictional shipment state in a status badge.
 *
 * INPUT:
 * - row: ShipmentRow — provides the fictional statusLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.statusLabel.
 * 2. Appends "(fictional)".
 * 3. Renders the result with StatusBadge.
 *
 * OUTPUT:
 * JSX for a labelled shipment status badge.
 *
 * USED IN:
 * The Shipment state column of the shipment table.
 *
 * IMPORTANT NOTES:
 * The page does not implement dispatch or proof-of-delivery actions.
 */

/**
 * FUNCTION: shipmentColumns.pickup.render
 *
 * PURPOSE:
 * Displays the prewritten fictional pickup window for a shipment.
 *
 * INPUT:
 * - row: ShipmentRow — provides pickupScheduledLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.pickupScheduledLabel.
 * 2. Returns it unchanged.
 *
 * OUTPUT:
 * The fictional pickup window label.
 *
 * USED IN:
 * The Pickup window column of the shipment table.
 *
 * IMPORTANT NOTES:
 * No vendor acceptance deadline or rule is asserted by this label.
 */

/**
 * FUNCTION: shipmentColumns.eta.render
 *
 * PURPOSE:
 * Displays the prewritten fictional estimated delivery label.
 *
 * INPUT:
 * - row: ShipmentRow — provides estimatedDeliveryLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.estimatedDeliveryLabel.
 * 2. Returns it unchanged.
 *
 * OUTPUT:
 * The fictional estimated delivery label.
 *
 * USED IN:
 * The Estimated delivery column of the shipment table.
 *
 * IMPORTANT NOTES:
 * No delivery calculation, carrier promise, or external tracking data is used.
 */

/**
 * FUNCTION: eventColumns.from.render
 *
 * PURPOSE:
 * Displays the fictional starting status of a timeline event.
 *
 * INPUT:
 * - row: OrderEvent — the preview timeline event supplied by DataTable.
 *
 * HOW IT WORKS:
 * 1. Reads row.fromStatusLabel.
 * 2. Returns it as plain text.
 *
 * OUTPUT:
 * The fictional source status label.
 *
 * USED IN:
 * The From column of the Order event history table.
 *
 * IMPORTANT NOTES:
 * The event is illustrative; no controlled transition is asserted.
 */

/**
 * FUNCTION: eventColumns.to.render
 *
 * PURPOSE:
 * Shows the fictional destination status of a timeline event in a badge.
 *
 * INPUT:
 * - row: OrderEvent — provides toStatusLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.toStatusLabel.
 * 2. Appends "(fictional)".
 * 3. Renders the result with StatusBadge.
 *
 * OUTPUT:
 * JSX for a labelled destination status badge.
 *
 * USED IN:
 * The To column of the Order event history table.
 *
 * IMPORTANT NOTES:
 * No audit event was recorded for these preview labels.
 */

/**
 * FUNCTION: eventColumns.reason.render
 *
 * PURPOSE:
 * Displays the prewritten fictional reason for a timeline event.
 *
 * INPUT:
 * - row: OrderEvent — provides reasonLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.reasonLabel from the preview record.
 * 2. Returns it unchanged.
 *
 * OUTPUT:
 * The fictional reason label.
 *
 * USED IN:
 * The Fictional reason column of the Order event history table.
 *
 * IMPORTANT NOTES:
 * The reason is not derived from an authoritative order state machine.
 */

/**
 * FUNCTION: eventColumns.actor.render
 *
 * PURPOSE:
 * Displays the prewritten fictional actor for a timeline event.
 *
 * INPUT:
 * - row: OrderEvent — provides actorLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.actorLabel.
 * 2. Returns it as cell text.
 *
 * OUTPUT:
 * The fictional actor label.
 *
 * USED IN:
 * The Fictional actor column of the Order event history table.
 *
 * IMPORTANT NOTES:
 * No real user or service account is implied by this label.
 */

/**
 * FUNCTION: eventColumns.occurred.render
 *
 * PURPOSE:
 * Displays the prewritten time label for a fictional timeline event.
 *
 * INPUT:
 * - row: OrderEvent — provides occurredAtLabel.
 *
 * HOW IT WORKS:
 * 1. Reads row.occurredAtLabel.
 * 2. Returns it unchanged.
 *
 * OUTPUT:
 * The fictional occurrence-time label.
 *
 * USED IN:
 * The Occurred column of the Order event history table.
 *
 * IMPORTANT NOTES:
 * No backend audit record is queried or written.
 */

/**
 * FUNCTION: OrderDetailsView
 *
 * PURPOSE:
 * Renders the fictional parent-order detail preview, transforming local order data into summary, item, payment, fulfilment, shipment, timeline, note, and metadata panels.
 *
 * INPUT:
 * - id: string — route parameter used to look up the parent order in shared preview state; wrapped in Readonly<{ id: string }> so the prop is not mutated.
 *
 * HOW IT WORKS:
 * 1. Calls useId for stable accessibility IDs on section headings and the note field.
 * 2. Reads getOrder and addInternalNote from useOrderPreview.
 * 3. Holds noteBody and noteFeedback in local component state.
 * 4. Looks up the order by id; when it is absent, renders only a preview banner, error state, and back link.
 * 5. Derives the split summary, enriches shipments with vendor labels, and reads the precomputed priceBreakdown.
 * 6. Defines handleNoteSubmit for the internal-note form.
 * 7. Renders read-only record panels through DataTable, StatusBadge, EmptyState, and FictionalDataBadge.
 *
 * OUTPUT:
 * The order detail UI, or a not-found preview state when no local record matches id.
 *
 * USED IN:
 * The preview order detail page reached from the orders listing.
 *
 * IMPORTANT NOTES:
 * This is a client component using preview-only in-memory records. All displayed order, payment, fulfilment, shipment, and timeline values are fictional, and no backend, gateway, or fulfilment system is queried. Fulfilment, dispatch, cancellation, refund, and workflow actions are intentionally unavailable; internal notes change local state only and reset on reload. Section headings use generated IDs for accessibility.
 */

/**
 * FUNCTION: order.shipments.map
 *
 * PURPOSE:
 * Builds shipment table rows enriched with the vendor label from the matching fulfilment unit.
 *
 * INPUT:
 * - shipment: Shipment — one fictional shipment from the selected order.
 *
 * HOW IT WORKS:
 * 1. Copies every shipment field into a new ShipmentRow object.
 * 2. Finds a fulfilment unit whose id matches shipment.fulfilmentUnitId.
 * 3. Uses that unit's vendorLabel, or "Not shown in preview" when no match exists.
 *
 * OUTPUT:
 * A ShipmentRow array for the fictional shipment table.
 *
 * USED IN:
 * The Fulfilment and shipments panel on this detail page.
 *
 * IMPORTANT NOTES:
 * The fallback avoids inventing a vendor relationship. The lookup uses local preview arrays only.
 */

/**
 * FUNCTION: order.fulfilmentUnits.find
 *
 * PURPOSE:
 * Finds the local fulfilment unit referenced by the current shipment.
 *
 * INPUT:
 * - unit: a fulfilment unit record from order.fulfilmentUnits.
 *
 * HOW IT WORKS:
 * 1. Compares unit.id with the enclosing shipment's fulfilmentUnitId.
 * 2. Lets Array.find return the first matching unit.
 *
 * OUTPUT:
 * The matching fulfilment unit, or undefined when no match exists.
 *
 * USED IN:
 * The shipmentRows derivation above.
 *
 * IMPORTANT NOTES:
 * This is an in-memory lookup; no vendor, warehouse, or shipment service is queried.
 */

/**
 * FUNCTION: handleNoteSubmit
 *
 * PURPOSE:
 * Handles submission of the local internal-note form.
 *
 * INPUT:
 * - event: FormEvent<HTMLFormElement> — the browser submit event from the note form.
 *
 * HOW IT WORKS:
 * 1. Calls event.preventDefault() to avoid a browser navigation.
 * 2. Calls addInternalNote(id, noteBody) through the shared preview context.
 * 3. On success, clears noteBody and records success feedback.
 * 4. On failure, records error feedback telling the user to enter note text.
 *
 * OUTPUT:
 * No return value; it updates local form state in this component and preview state in the provider.
 *
 * USED IN:
 * The onSubmit prop of the Internal notes form.
 *
 * IMPORTANT NOTES:
 * Notes live in local preview memory only. There is no audit event, backend write, or notification. The textarea's maxLength limits UI input; trimming and order validation are delegated to addInternalNote.
 */

// Renders each fictional address line, keyed by its text because preview lines have no ID.

// Uses the fictional order-line ID as React's stable row key.

// Uses the fictional payment record ID as React's stable row key.

/**
 * FUNCTION: order.fulfilmentUnits.map
 *
 * PURPOSE:
 * Renders one card per fictional fulfilment unit in the split-order panel.
 *
 * INPUT:
 * - unit: a fulfilment unit record from order.fulfilmentUnits.
 *
 * HOW IT WORKS:
 * 1. Reads the unit's fictional vendor, state, warehouse, fulfilment type, and created label.
 * 2. Lists the lines allocated to that unit with their quantities and statuses.
 * 3. Uses unit.id as the React key for the card.
 *
 * OUTPUT:
 * An article element summarising one split unit.
 *
 * USED IN:
 * The Fulfilment and shipments panel on this detail page.
 *
 * IMPORTANT NOTES:
 * These are preview-only split indicators. No acceptance deadline, dispatch action, or proof-of-delivery record is shown.
 */

// Lists each fictional line allocated to this fulfilment unit, keyed by line ID.

// Uses the derived shipment row ID as React's stable row key.

/**
 * FUNCTION: order.shipments.map
 *
 * PURPOSE:
 * Renders a separate fictional event list for each shipment.
 *
 * INPUT:
 * - shipment: Shipment — one fictional shipment from the selected order.
 *
 * HOW IT WORKS:
 * 1. Labels the list with the shipment ID.
 * 2. Delegates each event to the nested event map below.
 * 3. Uses shipment.id as the React key for the list item.
 *
 * OUTPUT:
 * A list item containing the shipment's fictional milestone events.
 *
 * USED IN:
 * The Fulfilment and shipments panel, below the shipment table.
 *
 * IMPORTANT NOTES:
 * These events are preview illustrations only and do not represent recorded tracking updates.
 */

// Renders each fictional shipment milestone, keyed by its event ID.

// Uses the fictional event ID as React's stable row key.

// Renders each local preview note, keyed by its in-memory note ID.

// Keeps the textarea value in local state and clears stale note feedback.

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState, ErrorState } from "@/components/admin/states";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import { FormNotice } from "@/components/common/FormNotice";
import { useOrderPreview } from "./OrderPreviewContext";
import {
  formatPreviewCurrency,
  getOrderSplitSummary,
  type OrderEvent,
  type OrderLine,
  type PaymentRecord,
  type Shipment,
} from "@/lib/admin/order-preview-data";

type ShipmentRow = Shipment &
  Readonly<{
    vendorLabel: string;
  }>;

const itemColumns: readonly DataTableColumn<OrderLine>[] = [
  {
    id: "item",
    header: "Fictional item",
    // Builds the fictional item label and variant cell for the order lines table.
    render: (row) => (
      <div>
        <p className="font-medium text-ink-900">{row.label}</p>
        <p className="text-xs text-ink-500">{row.variantLabel}</p>
      </div>
    ),
  },
  {
    id: "vendor",
    header: "Fictional vendor",
    // Displays the fictional vendor assigned to this order line.
    render: (row) => row.vendorLabel,
  },
  // Shows the precomputed quantity for this fictional order line.
  { id: "quantity", header: "Quantity", render: (row) => row.quantity },
  {
    id: "unit",
    header: "Unit price",
    // Formats this line fictional unit price in its preview currency.
    render: (row) => formatPreviewCurrency(row.unitPrice, row.currencyCode),
  },
  {
    id: "line",
    header: "Line total",
    // Formats this line fictional total in its preview currency.
    render: (row) => formatPreviewCurrency(row.lineTotal, row.currencyCode),
  },
  {
    id: "state",
    header: "Line state",
    // Renders the fictional line state as a labelled status badge.
    render: (row) => (
      <StatusBadge>{`${row.statusLabel} (fictional)`}</StatusBadge>
    ),
  },
];

const paymentColumns: readonly DataTableColumn<PaymentRecord>[] = [
  {
    id: "provider",
    header: "Fictional provider",
    // Displays the fictional payment provider label for this record.
    render: (row) => row.providerLabel,
  },
  {
    id: "reference",
    header: "Fictional reference",
    // Displays the fictional provider reference label for this record.
    render: (row) => row.providerReferenceLabel,
  },
  {
    id: "state",
    header: "Payment state",
    // Renders the fictional payment state as a labelled status badge.
    render: (row) => (
      <StatusBadge>{`${row.statusLabel} (fictional)`}</StatusBadge>
    ),
  },
  {
    id: "amount",
    header: "Amount",
    // Formats the fictional payment amount in its preview currency.
    render: (row) => formatPreviewCurrency(row.amount, row.currencyCode),
  },
  // Displays the prewritten fictional payment creation time.
  { id: "created", header: "Created", render: (row) => row.createdAtLabel },
];

const shipmentColumns: readonly DataTableColumn<ShipmentRow>[] = [
  {
    id: "unit",
    header: "Fictional vendor unit",
    // Displays the vendor label derived for this shipment row.
    render: (row) => row.vendorLabel,
  },
  {
    id: "carrier",
    header: "Fictional carrier",
    // Displays the fictional carrier label for this shipment.
    render: (row) => row.carrierLabel,
  },
  {
    id: "tracking",
    header: "Fictional tracking reference",
    // Displays the fictional tracking reference for this shipment.
    render: (row) => row.trackingReference,
  },
  {
    id: "state",
    header: "Shipment state",
    // Renders the fictional shipment state as a labelled status badge.
    render: (row) => (
      <StatusBadge>{`${row.statusLabel} (fictional)`}</StatusBadge>
    ),
  },
  {
    id: "pickup",
    header: "Pickup window",
    // Displays the prewritten fictional pickup window.
    render: (row) => row.pickupScheduledLabel,
  },
  {
    id: "eta",
    header: "Estimated delivery",
    // Displays the prewritten fictional estimated delivery label.
    render: (row) => row.estimatedDeliveryLabel,
  },
];

const eventColumns: readonly DataTableColumn<OrderEvent>[] = [
  {
    id: "from",
    header: "From",
    // Displays the fictional starting status for this timeline event.
    render: (row) => row.fromStatusLabel,
  },
  {
    id: "to",
    header: "To",
    // Renders the fictional destination status as a labelled status badge.
    render: (row) => (
      <StatusBadge>{`${row.toStatusLabel} (fictional)`}</StatusBadge>
    ),
  },
  {
    id: "reason",
    header: "Fictional reason",
    // Displays the prewritten fictional reason for this timeline event.
    render: (row) => row.reasonLabel,
  },
  // Displays the prewritten fictional actor for this timeline event.
  { id: "actor", header: "Fictional actor", render: (row) => row.actorLabel },
  // Displays the prewritten fictional occurrence time for this event.
  { id: "occurred", header: "Occurred", render: (row) => row.occurredAtLabel },
];

// Renders the fictional parent-order detail preview from shared local order state.
export function OrderDetailsView({ id }: Readonly<{ id: string }>) {
  const fieldId = useId();
  const { getOrder, addInternalNote } = useOrderPreview();
  const [noteBody, setNoteBody] = useState("");
  const [noteFeedback, setNoteFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const order = getOrder(id);

  if (!order) {
    return (
      <div className="space-y-4 sm:space-y-5">
        <PreviewBanner />
        <ErrorState
          title="Fictional parent order not found"
          description="This preview record does not exist in local memory. No backend record was queried."
        />
        <Link
          href="/preview/orders"
          className="inline-flex h-9 items-center rounded-lg border border-steel-200 bg-white px-3 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900"
        >
          Back to orders
        </Link>
      </div>
    );
  }

  const splitSummary = getOrderSplitSummary(order);
  // Builds shipment table rows enriched with the matching fulfilment unit vendor.
  const shipmentRows = order.shipments.map<ShipmentRow>((shipment) => ({
    ...shipment,
    vendorLabel:
      order.fulfilmentUnits.find(
        // Finds the local fulfilment unit referenced by this shipment.
        (unit) => unit.id === shipment.fulfilmentUnitId,
      )?.vendorLabel ?? "Not shown in preview",
  }));
  const breakdown = order.priceBreakdown;

  // Handles local internal-note submission and updates note form state.
  function handleNoteSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const added = addInternalNote(id, noteBody);
    if (added) {
      setNoteBody("");
      setNoteFeedback({
        tone: "success",
        message: "Fictional note added to local preview memory only.",
      });
      return;
    }
    setNoteFeedback({
      tone: "error",
      message: "Enter note text before adding it to the local preview.",
    });
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <PreviewBanner />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="admin-eyebrow">Orders / Order detail</p>
          <h1 id="order-details-heading" className="admin-page-title mt-1.5">
            {order.orderNumber}
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Fictional customer-facing parent order with documented split-order
            indicators. No backend record, provider or fulfilment system was
            queried.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge>{`${order.stateLabel} (fictional)`}</StatusBadge>
            <StatusBadge>{`${order.paymentStateLabel} (fictional)`}</StatusBadge>
            <FictionalDataBadge label="ALL VALUES FICTIONAL" />
          </div>
        </div>
        <Link
          href="/preview/orders"
          className="inline-flex h-9 items-center rounded-lg border border-steel-200 bg-white px-3 text-[13px] font-medium text-ink-700 transition hover:border-steel-300 hover:text-ink-900"
        >
          Back to orders
        </Link>
      </header>

      <FormNotice tone="info" title="Unresolved workflow decisions">
        State labels, payment labels and timeline entries are fictional
        illustrations, not authoritative transitions. Exact order/payment/
        shipment state machines, vendor deadlines, cancellation/refund policy
        and shipment providers remain unresolved (DEC-021, DEC-004, DEC-005,
        DEC-006). This page exposes read-only records plus local internal notes
        only.
      </FormNotice>

      <section
        aria-labelledby={`${fieldId}-summary-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id={`${fieldId}-summary-heading`}
            className="text-base font-semibold text-ink-900"
          >
            Parent order summary
          </h2>
          <FictionalDataBadge label="FICTIONAL SUMMARY" />
        </div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-[11px] font-medium text-ink-500">
              Parent order ID
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink-900">
              {order.id}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-[11px] font-medium text-ink-500">Placed</dt>
            <dd className="mt-1 text-sm font-semibold text-ink-900">
              {order.placedAtLabel}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-[11px] font-medium text-ink-500">
              Grand total
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink-900">
              {formatPreviewCurrency(order.grandTotal, order.currencyCode)}
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-[11px] font-medium text-ink-500">
              Order state
            </dt>
            <dd className="mt-1">
              <StatusBadge>{`${order.stateLabel} (fictional)`}</StatusBadge>
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-[11px] font-medium text-ink-500">
              Payment state
            </dt>
            <dd className="mt-1">
              <StatusBadge>{`${order.paymentStateLabel} (fictional)`}</StatusBadge>
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-[11px] font-medium text-ink-500">
              Split indicator
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink-900">
              {splitSummary.label}
            </dd>
          </div>
        </dl>
      </section>

      <section
        aria-labelledby={`${fieldId}-customer-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id={`${fieldId}-customer-heading`}
            className="text-base font-semibold text-ink-900"
          >
            Customer and delivery
          </h2>
          <FictionalDataBadge label="FICTIONAL PROFILE" />
        </div>
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <dl className="grid gap-3">
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-500">
                Customer reference
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">
                {order.customer.reference}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-500">
                Fictional display name
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">
                {order.customer.displayNameLabel}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-500">
                Fictional contact email
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">
                {order.customer.emailLabel}
              </dd>
            </div>
          </dl>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <h3 className="text-sm font-semibold text-ink-900">
              Delivery snapshot (preview only)
            </h3>
            <p className="mt-2 text-xs leading-5 text-ink-500">
              Fictional preview convention only. The documented entities do not
              define an ORDER-to-ADDRESS relation, so no saved address record is
              implied.
            </p>
            <address className="mt-3 space-y-1 text-sm not-italic text-ink-900">
              <p className="font-semibold">
                {order.deliverySnapshot.recipientLabel}
              </p>
              {/* Renders each fictional delivery address line, keyed by its text. */}
              {order.deliverySnapshot.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p>{order.deliverySnapshot.localityLabel}</p>
              <p>{order.deliverySnapshot.contactLabel}</p>
            </address>
          </div>
        </div>
      </section>

      <section
        aria-labelledby={`${fieldId}-items-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id={`${fieldId}-items-heading`}
              className="text-base font-semibold text-ink-900"
            >
              Order lines
            </h2>
            <p className="mt-1 text-xs leading-5 text-ink-500">
              Fictional line labels and variants. No product or variant record
              was queried.
            </p>
          </div>
          <FictionalDataBadge label="FICTIONAL LINES" />
        </div>
        <div className="mt-4">
          {/* Uses the fictional order-line ID as the stable row key. */}
          <DataTable
            caption="Fictional order lines"
            columns={itemColumns}
            rows={order.lines}
            getRowKey={(row) => row.id}
            scrollLabel="Fictional order lines table, horizontally scrollable"
          />
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <section
          aria-labelledby={`${fieldId}-totals-heading`}
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id={`${fieldId}-totals-heading`}
              className="text-base font-semibold text-ink-900"
            >
              Price calculation breakdown
            </h2>
            <FictionalDataBadge label="FICTIONAL TOTALS" />
          </div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-500">Subtotal</dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">
                {formatPreviewCurrency(
                  breakdown.subtotal,
                  breakdown.currencyCode,
                )}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-500">
                Discount total
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">
                {breakdown.discountTotal > 0
                  ? `−${formatPreviewCurrency(breakdown.discountTotal, breakdown.currencyCode)}`
                  : formatPreviewCurrency(
                      breakdown.discountTotal,
                      breakdown.currencyCode,
                    )}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-500">
                Tax total
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">
                {formatPreviewCurrency(
                  breakdown.taxTotal,
                  breakdown.currencyCode,
                )}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-500">
                Shipping total
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">
                {formatPreviewCurrency(
                  breakdown.shippingTotal,
                  breakdown.currencyCode,
                )}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-500">
                Grand total
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">
                {formatPreviewCurrency(
                  breakdown.grandTotal,
                  breakdown.currencyCode,
                )}
              </dd>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
              <dt className="text-[11px] font-medium text-ink-500">
                Calculated
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink-900">
                {breakdown.calculatedAtLabel}
              </dd>
            </div>
          </dl>
        </section>

        <section
          aria-labelledby={`${fieldId}-payments-heading`}
          className="admin-card p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id={`${fieldId}-payments-heading`}
                className="text-base font-semibold text-ink-900"
              >
                Payment information
              </h2>
              <p className="mt-1 text-xs leading-5 text-ink-500">
                Provider and reference labels are fictional. No gateway was
                contacted.
              </p>
            </div>
            <FictionalDataBadge label="FICTIONAL PAYMENT" />
          </div>
          <div className="mt-4">
            {order.payments.length ? (
              // Uses the fictional payment record ID as the stable row key.
              <DataTable
                caption="Fictional payment records"
                columns={paymentColumns}
                rows={order.payments}
                getRowKey={(row) => row.id}
                scrollLabel="Fictional payments table, horizontally scrollable"
              />
            ) : (
              <EmptyState
                title="No fictional payment records"
                description="This local preview order has no payment specimen."
              />
            )}
          </div>
        </section>
      </div>

      <section
        aria-labelledby={`${fieldId}-fulfilment-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id={`${fieldId}-fulfilment-heading`}
              className="text-base font-semibold text-ink-900"
            >
              Fulfilment and shipments
            </h2>
            <p className="mt-1 text-xs leading-5 text-ink-500">
              Vendor, warehouse and shipment split records are fictional. No
              acceptance deadlines, dispatch action or proof-of-delivery record
              is shown.
            </p>
          </div>
          <FictionalDataBadge label="FICTIONAL SPLIT" />
        </div>

        {order.fulfilmentUnits.length ? (
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {/* Renders one card per fictional fulfilment unit in the split panel. */}
            {order.fulfilmentUnits.map((unit) => (
              <article
                key={unit.id}
                className="rounded-xl border border-steel-200 bg-steel-50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-ink-900">
                    {unit.vendorLabel}
                  </h3>
                  <StatusBadge>{`${unit.statusLabel} (fictional)`}</StatusBadge>
                </div>
                <dl className="mt-3 grid gap-2 text-xs text-ink-700 sm:grid-cols-2">
                  <div>
                    <dt className="text-[11px] font-medium text-ink-500">
                      Unit ID
                    </dt>
                    <dd className="mt-1 font-semibold text-ink-900">
                      {unit.id}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-ink-500">
                      Warehouse
                    </dt>
                    <dd className="mt-1 font-semibold text-ink-900">
                      {unit.warehouseLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-ink-500">
                      Fulfilment type
                    </dt>
                    <dd className="mt-1 font-semibold text-ink-900">
                      {unit.fulfilmentTypeLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-ink-500">
                      Created
                    </dt>
                    <dd className="mt-1 font-semibold text-ink-900">
                      {unit.createdAtLabel}
                    </dd>
                  </div>
                </dl>
                <h4 className="mt-4 text-xs font-medium text-ink-500">
                  Allocated fictional lines
                </h4>
                <ul className="mt-2 space-y-2 text-sm text-ink-900">
                  {/* Lists each fictional line allocated to this fulfilment unit. */}
                  {unit.lines.map((line) => (
                    <li
                      key={line.id}
                      className="rounded-lg border border-steel-200 bg-white px-3 py-2"
                    >
                      <span className="font-semibold">
                        {line.quantity} × {line.orderLineId}
                      </span>{" "}
                      <span className="text-ink-500">
                        — {line.statusLabel} (fictional)
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <EmptyState
              title="No fictional fulfilment units"
              description="This local preview order has no split-order specimen."
            />
          </div>
        )}

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-ink-900">
            Fictional shipment records
          </h3>
          <div className="mt-3">
            {shipmentRows.length ? (
              // Uses the derived shipment row ID as the stable row key.
              <DataTable
                caption="Fictional shipment records"
                columns={shipmentColumns}
                rows={shipmentRows}
                getRowKey={(row) => row.id}
                scrollLabel="Fictional shipments table, horizontally scrollable"
              />
            ) : (
              <EmptyState
                title="No fictional shipment records"
                description="This local preview order has no shipment specimen."
              />
            )}
          </div>
          {order.shipments.length ? (
            <ul className="mt-4 space-y-3">
              {/* Renders a fictional event list for each shipment. */}
              {order.shipments.map((shipment) => (
                <li
                  key={shipment.id}
                  className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5"
                >
                  <p className="text-xs font-medium text-ink-500">
                    {shipment.id} — fictional shipment events
                  </p>
                  <ul className="mt-2 space-y-2 text-sm text-ink-900">
                    {/* Renders each fictional shipment milestone event. */}
                    {shipment.events.map((event) => (
                      <li key={event.id}>
                        <span className="font-semibold">
                          {event.milestoneLabel}
                        </span>{" "}
                        <span className="text-ink-500">
                          — {event.description} ({event.sourceLabel},{" "}
                          {event.occurredAtLabel})
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      <section
        aria-labelledby={`${fieldId}-events-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id={`${fieldId}-events-heading`}
              className="text-base font-semibold text-ink-900"
            >
              Order event history
            </h2>
            <p className="mt-1 text-xs leading-5 text-ink-500">
              Illustrative fictional events only. No controlled transition is
              asserted and no audit event was recorded.
            </p>
          </div>
          <FictionalDataBadge label="FICTIONAL TIMELINE" />
        </div>
        <div className="mt-4">
          {/* Uses the fictional event ID as the stable row key. */}
          <DataTable
            caption="Fictional order event history"
            columns={eventColumns}
            rows={order.events}
            getRowKey={(row) => row.id}
            scrollLabel="Fictional order event history table, horizontally scrollable"
          />
        </div>
      </section>

      <section
        aria-labelledby={`${fieldId}-notes-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id={`${fieldId}-notes-heading`}
              className="text-base font-semibold text-ink-900"
            >
              Internal notes
            </h2>
            <p className="mt-1 text-xs leading-5 text-ink-500">
              Notes are supported by the documented order domain. These entries
              are local preview state with no audit record.
            </p>
          </div>
          <FictionalDataBadge label="LOCAL MEMORY ONLY" />
        </div>

        <div className="mt-5">
          {order.internalNotes.length ? (
            <ul className="space-y-3">
              {/* Renders each local preview internal note. */}
              {order.internalNotes.map((note) => (
                <li
                  key={note.id}
                  className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-ink-500">
                      {note.authorLabel}
                    </p>
                    <p className="text-xs text-ink-500">
                      {note.createdAtLabel}
                    </p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-ink-900">
                    {note.body}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No fictional internal notes"
              description="Add a note below to change local in-memory preview state only."
            />
          )}
        </div>

        <form onSubmit={handleNoteSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor={`${fieldId}-note`} className="admin-label">
              Add fictional internal note
            </label>
            {/* Keeps the note textarea value in local state and clears stale feedback. */}
            <textarea
              id={`${fieldId}-note`}
              value={noteBody}
              maxLength={500}
              rows={4}
              onChange={(event) => {
                setNoteBody(event.target.value);
                setNoteFeedback(null);
              }}
              aria-describedby={`${fieldId}-note-hint`}
              placeholder="Local preview note only"
              className="mt-2 w-full rounded-lg border border-steel-200 bg-white px-3 py-2.5 text-sm text-ink-900"
            />
            <p
              id={`${fieldId}-note-hint`}
              className="mt-2 text-xs leading-5 text-ink-500"
            >
              Stored in this tab only. Reloading restores the original fictional
              order. No audit event, backend write or notification is created.
            </p>
          </div>
          {noteFeedback ? (
            <FormNotice tone={noteFeedback.tone} title="Local note result">
              {noteFeedback.message}
            </FormNotice>
          ) : null}
          <button
            type="submit"
            className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-[13px] font-semibold text-white transition hover:bg-brand-700"
          >
            Add to local preview
          </button>
        </form>
      </section>

      <section
        aria-labelledby={`${fieldId}-metadata-heading`}
        className="admin-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id={`${fieldId}-metadata-heading`}
            className="text-base font-semibold text-ink-900"
          >
            Preview metadata
          </h2>
          <FictionalDataBadge label="NO BACKEND RECORD" />
        </div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-[11px] font-medium text-ink-500">
              Preview source
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink-900">
              Local in-memory state
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-[11px] font-medium text-ink-500">
              Persistence
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink-900">
              Resets on reload
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-[11px] font-medium text-ink-500">
              Workflow actions
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink-900">
              Not implemented
            </dd>
          </div>
          <div className="rounded-lg border border-steel-200 bg-steel-50 px-3 py-2.5">
            <dt className="text-[11px] font-medium text-ink-500">
              Audit event
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink-900">None</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
