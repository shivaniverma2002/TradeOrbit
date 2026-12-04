import Link from "next/link";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import {
  ActivityIcon,
  LockIcon,
  OrdersIcon,
  SalesIcon,
} from "@/components/admin/icons";

const quickActions = [
  {
    href: "#overview-metrics",
    label: "View fictional metrics",
    description: "Jump to the fictional KPI cards on this preview page.",
    icon: <SalesIcon />,
  },
  {
    href: "#recent-orders",
    label: "View fictional orders",
    description: "Jump to the local order table on this preview page.",
    icon: <OrdersIcon />,
  },
  {
    href: "#recent-activity",
    label: "View fictional activity",
    description: "Jump to the local activity timeline on this preview page.",
    icon: <ActivityIcon />,
  },
  {
    href: "/unauthorized",
    label: "Open access denied preview",
    description: "Open the existing preview-only access denied screen.",
    icon: <LockIcon />,
  },
] as const;

/**
 * FUNCTION: QuickActions
 *
 * PURPOSE:
 * Shows a small set of preview-only shortcuts to existing sections of the
 * admin preview rather than starting any business workflow.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. Defines a static `quickActions` list with hrefs, labels, descriptions and
 *    icon elements.
 * 2. Renders a labelled section with a "PREVIEW LINKS" badge.
 * 3. Maps the list to `Link` cards that either jump to anchors on this page or
 *    open the existing access-denied preview screen.
 *
 * OUTPUT:
 * A responsive grid of link cards.
 *
 * USED IN:
 * Rendered at the bottom of the full `DashboardPreview` data specimen.
 *
 * IMPORTANT NOTES:
 * The links are navigation only. They do not create orders, run reports,
 * change permissions or call an API; frontend navigation is not authorization.
 */
export function QuickActions() {
  /**
   * FUNCTION: quickActions.map callback
   *
   * PURPOSE:
   * Turns each static shortcut definition into a clickable preview card.
   *
   * INPUT:
   * - action: an entry from `quickActions` with href, label, description
   *   and a prebuilt icon element.
   *
   * HOW IT WORKS:
   * 1. Uses `action.href` as both the React key and destination.
   * 2. Wraps the icon, label and description in a Next.js `Link`.
   * 3. Applies hover and focus-visible styling to signal interactivity.
   *
   * OUTPUT:
   * One `Link` card for a preview area.
   *
   * USED IN:
   * The quick-actions grid inside `QuickActions`.
   *
   * IMPORTANT NOTES:
   * Destinations are existing preview areas only; no backend action is
   * started by clicking a card.
   */
  return (
    <section
      id="quick-actions"
      aria-labelledby="quick-actions-heading"
      className="admin-card scroll-mt-24 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="quick-actions-heading"
            className="text-base font-semibold text-ink-900"
          >
            Quick actions
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-500">
            Shortcuts to existing preview areas only. No business workflow is
            started.
          </p>
        </div>
        <FictionalDataBadge label="PREVIEW LINKS" />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {/* Each static action becomes one preview-only navigation card. */}
        {quickActions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex h-full flex-col rounded-lg border border-steel-200 bg-white p-3.5 transition-colors hover:border-brand-600 hover:bg-steel-50 focus-visible:border-brand-600"
          >
            <span className="grid size-9 place-items-center rounded-lg border border-steel-200 bg-steel-50 text-brand-700">
              {action.icon}
            </span>
            <span className="mt-3 block text-[13px] font-semibold text-ink-900 group-hover:text-brand-700">
              {action.label}
            </span>
            <span className="mt-1 block text-xs leading-5 text-ink-500">
              {action.description}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
