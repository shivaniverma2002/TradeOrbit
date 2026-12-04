import { StatusPill } from "@/components/portal/StatusPill";
import { OrderDetailPanel } from "@/components/orders/OrderDetailPanel";
import { sampleEventTone } from "@/lib/orders-preview";
import type { SampleOrder } from "@/lib/orders-types";

export function OrderActivityTimeline({
  order,
}: Readonly<{ order: SampleOrder }>) {
  const chronologicalEvents = [...order.events].reverse();

  return (
    <OrderDetailPanel
      id="activity-timeline-title"
      title="Chronological activity timeline"
      description="Oldest recorded sample activity first. Timestamps are illustrative labels only."
    >
      {chronologicalEvents.length === 0 ? (
        <p className="rounded-2xl border border-ink-950/5 bg-surface-50/70 px-4 py-6 text-sm text-ink-500">
          No sample activity is recorded for this order.
        </p>
      ) : (
        <ol id="order-activity-list" className="space-y-3">
          {chronologicalEvents.map((event) => (
            <li
              key={event.id}
              className="rounded-2xl border border-ink-950/5 bg-surface-50/60 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink-900">
                    {event.kind}
                  </p>
                  <p className="mt-1 text-xs text-ink-500">
                    {event.occurredAtLabel}
                  </p>
                </div>
                <StatusPill
                  status={`Sample: ${event.kind}`}
                  tone={sampleEventTone(event.kind)}
                />
              </div>
              <p className="mt-3 text-sm font-medium text-ink-800">
                {event.summary}
              </p>
              <p className="mt-1 text-sm leading-6 text-ink-600">
                {event.detail}
              </p>
              <p className="mt-3 text-xs text-ink-500">
                Recorded by {event.actorLabel}
                {event.unitId ? ` · ${event.unitId}` : ""}
              </p>
            </li>
          ))}
        </ol>
      )}
    </OrderDetailPanel>
  );
}
