import { InternalNoteForm } from "@/components/orders/InternalNoteForm";
import { OrderDetailPanel } from "@/components/orders/OrderDetailPanel";
import type { SampleOrder } from "@/lib/orders-types";

export function InternalNotesPanel({
  order,
  readOnly = false,
}: Readonly<{ order: SampleOrder; readOnly?: boolean }>) {
  return (
    <OrderDetailPanel
      id="internal-notes-title"
      title="Internal notes"
      description={
        readOnly
          ? "Read-only sample-only notes with recorded author and timestamp labels."
          : "Sample-only notes and a local preview composer. No note service or persistence is connected."
      }
    >
      {!readOnly && <InternalNoteForm order={order} />}
      <div className={readOnly ? undefined : "mt-5"}>
        {order.internalNotes.length === 0 ? (
          <p className="rounded-2xl border border-ink-950/5 bg-surface-50/70 px-4 py-6 text-sm text-ink-500">
            No sample internal notes are recorded for this order.
          </p>
        ) : (
          <ul className="space-y-3">
            {order.internalNotes.map((note) => (
              <li
                key={note.id}
                className="rounded-2xl border border-ink-950/5 bg-surface-50/60 p-4"
              >
                <p className="text-sm leading-6 text-ink-800">{note.body}</p>
                <p className="mt-3 text-xs text-ink-500">
                  {note.authorLabel} · {note.createdAtLabel}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-4 text-sm leading-6 text-ink-500">
        {readOnly
          ? "Notes are sample-only. Editing, deletion, note services and backend persistence are not available in this read-only preview."
          : "Notes added here update this browser session only. Editing, deletion and backend persistence are not available."}
      </p>
    </OrderDetailPanel>
  );
}
