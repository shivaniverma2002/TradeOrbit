"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextAreaField } from "@/components/common/TextAreaField";
import { TextField } from "@/components/common/TextField";
import { useVendorStore } from "@/lib/vendor-store";
import type { StorePolicy } from "@/lib/vendor-types";
import { hasPortalErrors, type PortalFieldErrors } from "@/lib/vendor-validation";
import { StorePolicyPreview } from "./StorePolicyPreview";

type PolicyDraft = Pick<StorePolicy, "title" | "summary" | "versionLabel" | "updatedLabel" | "body">;

function toDraft(policy: StorePolicy): PolicyDraft {
  return {
    title: policy.title,
    summary: policy.summary,
    versionLabel: policy.versionLabel,
    updatedLabel: policy.updatedLabel,
    body: policy.body
  };
}

export function PoliciesForm() {
  const { snapshot, updateStorePolicy } = useVendorStore();
  const [drafts, setDrafts] = useState<Record<string, PolicyDraft>>(() =>
    Object.fromEntries(snapshot.storePolicies.map((policy) => [policy.id, toDraft(policy)]))
  );
  const [errors, setErrors] = useState<PortalFieldErrors>({});
  const [saved, setSaved] = useState(false);

  function updateDraft(policyId: string, field: keyof PolicyDraft, value: string) {
    setDrafts((current) => {
      const policy = snapshot.storePolicies.find((item) => item.id === policyId);
      const base =
        current[policyId] ??
        (policy
          ? toDraft(policy)
          : { title: "", summary: "", versionLabel: "", updatedLabel: "", body: "" });

      return { ...current, [policyId]: { ...base, [field]: value } };
    });
    setSaved(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: PortalFieldErrors = {};

    for (const policy of snapshot.storePolicies) {
      const draft = drafts[policy.id] ?? toDraft(policy);

      if (!draft.title.trim()) {
        nextErrors[`${policy.id}-title`] = "Enter a sample policy title.";
      } else if (draft.title.length > 80) {
        nextErrors[`${policy.id}-title`] = "Use 80 characters or fewer.";
      }

      if (!draft.summary.trim()) {
        nextErrors[`${policy.id}-summary`] = "Enter a sample policy summary.";
      } else if (draft.summary.length > 160) {
        nextErrors[`${policy.id}-summary`] = "Use 160 characters or fewer.";
      }

      if (!draft.versionLabel.trim() || draft.versionLabel.length > 40) {
        nextErrors[`${policy.id}-version`] = "Enter a version label of 40 characters or fewer.";
      }

      if (!draft.updatedLabel.trim() || draft.updatedLabel.length > 60) {
        nextErrors[`${policy.id}-updated`] = "Enter an updated label of 60 characters or fewer.";
      }

      if (!draft.body.trim()) {
        nextErrors[`${policy.id}-body`] = "Enter sample policy text.";
      } else if (draft.body.length > 500) {
        nextErrors[`${policy.id}-body`] = "Use 500 characters or fewer.";
      }
    }

    setErrors(nextErrors);
    if (hasPortalErrors(nextErrors)) {
      setSaved(false);
      return;
    }

    for (const policy of snapshot.storePolicies) {
      const draft = drafts[policy.id] ?? toDraft(policy);
      updateStorePolicy(policy.id, {
        title: draft.title.trim(),
        summary: draft.summary.trim(),
        versionLabel: draft.versionLabel.trim(),
        updatedLabel: draft.updatedLabel.trim(),
        body: draft.body.trim()
      });
    }
    setSaved(true);
  }

  const previewPolicies: StorePolicy[] = snapshot.storePolicies.map((policy) => ({
    ...policy,
    ...(drafts[policy.id] ?? toDraft(policy))
  }));

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="space-y-5 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h2 className="text-lg font-semibold text-ink-950">Editable placeholder policy metadata</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            Titles, summaries, version labels and text are local preview fields only. No return window, legal
            jurisdiction, tax term or service-level commitment is represented here.
          </p>
        </div>

        {snapshot.storePolicies.map((policy) => {
          const draft = drafts[policy.id] ?? toDraft(policy);

          return (
            <fieldset key={policy.id} className="space-y-4 rounded-2xl border border-surface-200 bg-surface-50 p-4">
              <legend className="px-2 text-sm font-semibold text-ink-900">Sample metadata for {policy.title}</legend>
              <TextField
                id={`policy-${policy.id}-title`}
                label="Sample policy title"
                value={draft.title}
                onChange={(event) => updateDraft(policy.id, "title", event.target.value)}
                error={errors[`${policy.id}-title`]}
                hint="Preview label only"
              />
              <TextField
                id={`policy-${policy.id}-summary`}
                label="Sample summary"
                value={draft.summary}
                onChange={(event) => updateDraft(policy.id, "summary", event.target.value)}
                error={errors[`${policy.id}-summary`]}
                hint="Short local description only"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  id={`policy-${policy.id}-version`}
                  label="Sample version label"
                  value={draft.versionLabel}
                  onChange={(event) => updateDraft(policy.id, "versionLabel", event.target.value)}
                  error={errors[`${policy.id}-version`]}
                />
                <TextField
                  id={`policy-${policy.id}-updated`}
                  label="Sample updated label"
                  value={draft.updatedLabel}
                  onChange={(event) => updateDraft(policy.id, "updatedLabel", event.target.value)}
                  error={errors[`${policy.id}-updated`]}
                />
              </div>
              <TextAreaField
                id={`policy-${policy.id}-body`}
                label="Sample policy text"
                value={draft.body}
                onChange={(event) => updateDraft(policy.id, "body", event.target.value)}
                error={errors[`${policy.id}-body`]}
                hint="Placeholder copy only"
              />
            </fieldset>
          );
        })}

        {saved ? (
          <FormNotice tone="success" title="Sample policies updated">
            The placeholder preview now reflects your local changes. No policy record was saved.
          </FormNotice>
        ) : null}

        <SubmitButton label="Save sample policies" busyLabel="Saving sample policies" isBusy={false} />
      </div>

      <StorePolicyPreview policies={previewPolicies} />
    </form>
  );
}
