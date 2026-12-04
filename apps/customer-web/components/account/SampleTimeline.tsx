import type { SampleTimelineEvent } from "@/lib/customer-orders";

export default function SampleTimeline({ events }: { events: SampleTimelineEvent[] }) {
  if (events.length === 0) {
    return <p className="mt-4 text-sm leading-6 text-ink-500">No sample milestones are available.</p>;
  }

  return (
    <ol className="mt-4 space-y-4">
      {events.map((event) => (
        <li
          key={event.id}
          className="grid gap-2 rounded-2xl border border-ink-950/5 bg-surface-50 p-4 sm:grid-cols-[9rem_1fr]"
        >
          <div>
            <p className="text-sm font-semibold text-ink-950">{event.label}</p>
            <p className="mt-1 text-xs text-ink-500">{event.occurredAt}</p>
          </div>
          <div>
            <p className="text-sm leading-6 text-ink-600">{event.description}</p>
            <p className="mt-1 text-xs text-ink-500">Source: {event.source}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
