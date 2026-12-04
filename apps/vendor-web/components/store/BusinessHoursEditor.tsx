"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { useVendorStore } from "@/lib/vendor-store";
import type { BusinessHour } from "@/lib/vendor-types";
import { hasPortalErrors, validateBusinessHours, type PortalFieldErrors } from "@/lib/vendor-validation";

function cloneHours(hours: BusinessHour[]): BusinessHour[] {
  return hours.map((hour) => ({ ...hour }));
}

export function BusinessHoursEditor() {
  const { snapshot, updateBusinessHour } = useVendorStore();
  const [draft, setDraft] = useState<BusinessHour[]>(() => cloneHours(snapshot.businessHours));
  const [errors, setErrors] = useState<PortalFieldErrors>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(cloneHours(snapshot.businessHours));
  }, [snapshot.businessHours]);

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(snapshot.businessHours),
    [draft, snapshot.businessHours]
  );

  function updateDraft(id: string, patch: Partial<BusinessHour>) {
    setDraft((current) =>
      current.map((hour) => (hour.id === id ? { ...hour, ...patch } : hour))
    );
    setErrors((current) => {
      const next = { ...current };
      delete next[`${id}-opens`];
      delete next[`${id}-closes`];
      return next;
    });
    setSaved(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateBusinessHours(draft);
    setErrors(nextErrors);

    if (hasPortalErrors(nextErrors)) {
      setSaved(false);
      return;
    }

    for (const hour of draft) {
      updateBusinessHour(hour.id, {
        closed: hour.closed,
        opens: hour.opens,
        closes: hour.closes
      });
    }

    setSaved(true);
  }

  function handleReset() {
    setDraft(cloneHours(snapshot.businessHours));
    setErrors({});
    setSaved(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink-950">Sample weekly hours</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            Timezone conversion, availability commitments and public-store visibility are not connected.
          </p>
        </div>
        <span className="self-start rounded-2xl border border-surface-200 bg-surface-50 px-4 py-2 text-xs font-semibold text-ink-500">
          Local preview only
        </span>
      </div>

      {isDirty ? (
        <div className="mt-4">
          <FormNotice tone="info" title="Unsaved local draft">
            Edit this sample grid freely. Changes are not reflected in the preview snapshot until you confirm.
          </FormNotice>
        </div>
      ) : null}

      <div className="mt-6 space-y-3">
        {draft.map((hour) => (
          <fieldset
            key={hour.id}
            className="grid gap-4 rounded-2xl border border-surface-200 bg-surface-50 p-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,0.6fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_minmax(0,1fr)] md:items-end"
          >
            <legend className="sr-only">{hour.day} sample hours</legend>
            <div>
              <p className="text-sm font-semibold text-ink-900">{hour.day}</p>
              <p className="mt-1 text-xs text-ink-500">{hour.timezoneLabel}</p>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink-700">
              <input
                type="checkbox"
                checked={hour.closed}
                onChange={(event) => {
                  updateDraft(hour.id, {
                    closed: event.target.checked,
                    opens: event.target.checked ? "" : hour.opens || "09:00",
                    closes: event.target.checked ? "" : hour.closes || "17:00"
                  });
                }}
                className="size-4 rounded border-ink-950/20 text-brand-700 focus:ring-brand-300"
              />
              Closed
            </label>
            <TextField
              id={`${hour.id}-opens`}
              label="Opens"
              type="time"
              value={hour.opens}
              disabled={hour.closed}
              onChange={(event) => updateDraft(hour.id, { opens: event.target.value })}
              error={errors[`${hour.id}-opens`]}
            />
            <TextField
              id={`${hour.id}-closes`}
              label="Closes"
              type="time"
              value={hour.closes}
              disabled={hour.closed}
              onChange={(event) => updateDraft(hour.id, { closes: event.target.value })}
              error={errors[`${hour.id}-closes`]}
            />
            <p className="text-xs leading-5 text-ink-500 md:pb-3">
              {hour.closed ? "Closed in this local draft." : "Illustrative local times only."}
            </p>
          </fieldset>
        ))}
      </div>

      {saved ? (
        <div className="mt-6">
          <FormNotice tone="success" title="Sample hours updated">
            The preview now reflects your confirmed local changes. No store hours were published.
          </FormNotice>
        </div>
      ) : null}

      <div className="mt-6 grid gap-3 sm:max-w-md sm:grid-cols-2">
        <SubmitButton label="Confirm sample hours" busyLabel="Confirming sample hours" isBusy={false} />
        <button
          type="button"
          onClick={handleReset}
          disabled={!isDirty}
          className="h-12 rounded-2xl border border-surface-200 px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Reset draft
        </button>
      </div>
    </form>
  );
}
