"use client";

import { useState } from "react";
import { FictionalDataBadge } from "@/components/admin/FictionalDataBadge";
import { FilterBar } from "@/components/admin/FilterBar";
import { PreviewBanner } from "@/components/admin/PreviewBanner";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/admin/states";
import {
  DASHBOARD_PREVIEW_DATA,
  PREVIEW_STATE_OPTIONS,
  TIME_RANGE_OPTIONS,
  type PreviewState,
  type TimeRange,
} from "@/lib/admin/dashboard-preview-data";
import { OverviewMetrics } from "./OverviewMetrics";
import { QuickActions } from "./QuickActions";
import { RecentActivity } from "./RecentActivity";
import { RecentOrders } from "./RecentOrders";
import { RevenueAnalytics } from "./RevenueAnalytics";
import { StatusDistribution } from "./StatusDistribution";
import { TopProducts } from "./TopProducts";

const rangeButtonClass =
  "inline-flex h-10 items-center justify-center rounded-lg border px-3 text-[13px] font-medium transition-colors";

/**
 * FUNCTION: DashboardPreview
 *
 * PURPOSE:
 * Acts as the client-side shell for the fictional admin dashboard preview. It
 * lets a viewer choose a fictional time range and a preview-state specimen,
 * then passes the matching local data to the dashboard cards, charts, tables
 * and timelines.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. Stores the selected `range` (`TimeRange`) and `previewState`
 *    (`PreviewState`) in local React state, starting at `"7d"` and `"data"`.
 * 2. Looks up `DASHBOARD_PREVIEW_DATA[range]` to obtain all fictional metrics,
 *    chart points, statuses, products, orders and activity entries.
 * 3. Renders the preview banner, page heading and a `FilterBar` whose controls
 *    are built from `TIME_RANGE_OPTIONS` and `PREVIEW_STATE_OPTIONS`.
 * 4. Branches on `previewState` to show a fictional loading, empty or error
 *    specimen, or otherwise composes the full dashboard preview.
 *
 * OUTPUT:
 * A responsive page section containing the selected specimen state, or the
 * complete fictional dashboard built from local preview data.
 *
 * USED IN:
 * Rendered by the admin preview dashboard route as the top-level dashboard UI.
 *
 * IMPORTANT NOTES:
 * This is a client component because it uses `useState`. Every value is
 * fictional and only exists in local memory; no backend request, analytics
 * calculation or administrative action is performed.
 */
export function DashboardPreview() {
  const [range, setRange] = useState<TimeRange>("7d");
  const [previewState, setPreviewState] = useState<PreviewState>("data");
  const data = DASHBOARD_PREVIEW_DATA[range];

  // Selecting a specimen state changes only the local layout branch below.
  // Turns the static option list into choices for the local specimen switch.
  return (
    <div className="space-y-5 sm:space-y-6">
      <PreviewBanner />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="admin-eyebrow">Dashboard</p>
          <h1 id="dashboard-heading" className="admin-page-title mt-1.5">
            Platform overview
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-500">
            Enterprise-style admin preview. Every figure, chart point, order,
            product and activity entry is fictional and exists only in local
            memory.
          </p>
        </div>
        <FictionalDataBadge label="ALL VALUES FICTIONAL" />
      </header>

      <FilterBar
        heading="Dashboard preview controls"
        headingId="dashboard-controls-heading"
        description="Fictional time ranges update local figures and charts. No backend request is made."
      >
        <div className="grid w-full items-end gap-4 lg:grid-cols-2">
          <fieldset>
            <legend className="admin-label">Fictional time range</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {TIME_RANGE_OPTIONS.map((option) => {
                /**
                 * FUNCTION: TIME_RANGE_OPTIONS.map callback
                 *
                 * PURPOSE:
                 * Renders one toggle button for each fictional time range option.
                 *
                 * INPUT:
                 * - option: entry from `TIME_RANGE_OPTIONS` with a `TimeRange`
                 *   value and a visible label.
                 *
                 * HOW IT WORKS:
                 * 1. Compares `option.value` with the current `range` to derive
                 *    the `active` flag.
                 * 2. Uses that flag for `aria-pressed` and for conditional border,
                 *    background and text classes.
                 * 3. Attaches a click handler that stores the option value in
                 *    local state.
                 *
                 * OUTPUT:
                 * A labelled range button reflecting whether it is selected.
                 *
                 * USED IN:
                 * The "Fictional time range" fieldset in the dashboard controls.
                 *
                 * IMPORTANT NOTES:
                 * Changing `range` only selects another entry from the local
                 * `DASHBOARD_PREVIEW_DATA` object; no server data is fetched.
                 */
                const active = range === option.value;
                return (
                  // Clicking a range button swaps the local preview dataset only.
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRange(option.value)}
                    className={`${rangeButtonClass} ${
                      active
                        ? "border-brand-600 bg-brand-50 text-brand-700"
                        : "border-steel-200 bg-white text-ink-700 hover:border-brand-600 hover:text-brand-700"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="dashboard-preview-state" className="admin-label">
              Preview state specimen
            </label>
            {/* Local state only: this select switches the specimen layout. */}
            <select
              id="dashboard-preview-state"
              value={previewState}
              onChange={(event) =>
                setPreviewState(event.target.value as PreviewState)
              }
              className="admin-control mt-2 h-10"
            >
              {/* Each option is a fictional state specimen choice for the local select. */}
              {PREVIEW_STATE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs leading-5 text-ink-500">
              This switch only changes local presentation.
            </p>
          </div>
        </div>
      </FilterBar>

      {previewState === "loading" ? (
        <section aria-labelledby="preview-state-heading">
          <h2
            id="preview-state-heading"
            className="mb-3 text-base font-semibold text-ink-900"
          >
            Fictional loading state
          </h2>
          <LoadingState label="Loading fictional dashboard preview content" />
        </section>
      ) : previewState === "empty" ? (
        <section aria-labelledby="preview-state-heading">
          <h2
            id="preview-state-heading"
            className="mb-3 text-base font-semibold text-ink-900"
          >
            Fictional empty state
          </h2>
          <EmptyState
            title="No fictional dashboard records are displayed"
            description="This specimen shows the empty layout without querying any backend."
          />
        </section>
      ) : previewState === "error" ? (
        <section aria-labelledby="preview-state-heading">
          <h2
            id="preview-state-heading"
            className="mb-3 text-base font-semibold text-ink-900"
          >
            Fictional error state
          </h2>
          <ErrorState
            title="Fictional preview content could not be rendered"
            description="This is a local state specimen. No request failed and no data changed."
          />
        </section>
      ) : (
        <div className="space-y-6">
          <OverviewMetrics
            metrics={data.metrics}
            rangeLabel={data.rangeLabel}
          />
          <RevenueAnalytics data={data} />

          <div className="grid items-start gap-5 xl:grid-cols-2">
            <StatusDistribution
              items={data.statusDistribution}
              rangeLabel={data.rangeLabel}
            />
            <TopProducts
              products={data.topProducts}
              rangeLabel={data.rangeLabel}
            />
          </div>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)]">
            <RecentOrders orders={data.orders} rangeLabel={data.rangeLabel} />
            <RecentActivity
              items={data.activity}
              rangeLabel={data.rangeLabel}
            />
          </div>

          <QuickActions />
        </div>
      )}
    </div>
  );
}
