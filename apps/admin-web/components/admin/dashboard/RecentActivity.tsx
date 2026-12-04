import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { StatusBadge } from "@/components/admin/StatusBadge";
import type { ActivityItem } from "@/lib/admin/dashboard-preview-data";

/**
 * FUNCTION: RecentActivity
 *
 * PURPOSE:
 * Presents the fictional administrative activity timeline for the selected
 * preview window.
 *
 * INPUT:
 * - items: `readonly ActivityItem[]` from the selected fictional dataset.
 * - rangeLabel: `string` naming the preview window in the subtitle.
 *
 * HOW IT WORKS:
 * 1. Renders a labelled section with a "FICTIONAL ACTIVITY" badge.
 * 2. States explicitly in the subtitle that no audit records are loaded.
 * 3. Maps `items` to an ordered list where each entry shows an actor, action,
 *   time, affected object and an outcome badge.
 *
 * OUTPUT:
 * A vertical timeline of fictional activity entries.
 *
 * USED IN:
 * Rendered beside `RecentOrders` in the lower grid of `DashboardPreview`.
 *
 * IMPORTANT NOTES:
 * These are local preview entries, not audit or security events. The visual
 * timeline dot is `aria-hidden`; the text content carries the information.
 */
export function RecentActivity({
  items,
  rangeLabel,
}: Readonly<{
  items: readonly ActivityItem[];
  rangeLabel: string;
}>) {
  /**
   * FUNCTION: items.map callback
   *
   * PURPOSE:
   * Converts one fictional activity record into a timeline entry.
   *
   * INPUT:
   * - item: an `ActivityItem` with id, actor, action, time, object and
   *   outcome.
   *
   * HOW IT WORKS:
   * 1. Uses `item.id` as the list key.
   * 2. Places a decorative dot in the first grid column.
   * 3. Shows the actor and action together, with the time aligned to the
   *   right of that row.
   * 4. Renders the affected object and wraps the outcome in a
   *   `StatusBadge`.
   *
   * OUTPUT:
   * A single timeline `<li>` for the current activity item.
   *
   * USED IN:
   * The ordered list inside `RecentActivity`.
   *
   * IMPORTANT NOTES:
   * The entry is derived from local fictional data; no audit log or
   * backend record is queried.
   */
  return (
    <section
      id="recent-activity"
      aria-labelledby="recent-activity-heading"
      className="admin-card scroll-mt-24 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="recent-activity-heading"
            className="text-base font-semibold text-ink-900"
          >
            Recent activity
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-500">
            Fictional {rangeLabel} administrative activity timeline. No audit
            records are loaded.
          </p>
        </div>
        <FictionalDataBadge label="FICTIONAL ACTIVITY" />
      </div>

      <ol className="mt-4 space-y-4">
        {/* Each item becomes one fictional activity timeline entry. */}
        {items.map((item) => (
          <li
            key={item.id}
            className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"
          >
            <span
              aria-hidden="true"
              className="mt-1.5 size-2.5 rounded-full bg-brand-600 ring-4 ring-steel-100"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] font-semibold text-ink-900">
                  {item.actor} {item.action}
                </p>
                <span className="text-xs font-medium tabular-nums text-ink-500">
                  {item.time}
                </span>
              </div>
              <p className="mt-1 text-xs leading-5 text-ink-700">
                Object: {item.object}
              </p>
              <div className="mt-2">
                <StatusBadge>{item.outcome}</StatusBadge>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
