"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { TextField } from "@/components/common/TextField";
import { useVendorAuth } from "@/lib/vendor-auth";
import {
  getApiErrorMessage,
  getFieldErrors,
  getVendorProfile,
  getVendorProfileCompletion,
  updateVendorProfile,
  type VendorApiError,
  type VendorProfile,
  type VendorProfileCompletion
} from "@/lib/vendor-profile-api";

type LoadState = "loading" | "ready" | "error";

export function VendorProfileSettings() {
  const { csrfToken, refreshSession } = useVendorAuth();
  const csrfRef = useRef<string | null>(csrfToken);
  csrfRef.current = csrfToken;
  const refreshCsrfToken = useCallback(async () => { await refreshSession(); return csrfRef.current; }, [refreshSession]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [profile, setProfile] = useState<VendorProfile | null>(null);
  const [completion, setCompletion] = useState<VendorProfileCompletion | null>(null);
  const [businessName, setBusinessName] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function load() {
    setLoadState("loading");
    setLoadError(null);
    try {
      const [p, c] = await Promise.all([getVendorProfile(), getVendorProfileCompletion()]);
      setProfile(p);
      setCompletion(c);
      setBusinessName(p.businessName);
      setLoadState("ready");
    } catch (err) {
      setLoadError(getApiErrorMessage(err));
      setLoadState("error");
    }
  }

  useEffect(() => { void load(); }, []);

  const dirty = useMemo(() => (profile ? businessName.trim() !== profile.businessName : false), [businessName, profile]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!profile || isSaving) return;
    setSaveError(null);
    setSaveSuccess(null);
    setFieldErrors({});

    const nextName = businessName.trim();
    const localErrors: Record<string, string> = {};
    if (!nextName) localErrors.businessName = "Enter a business name.";
    else if (nextName.length < 2) localErrors.businessName = "Use at least 2 characters.";
    else if (nextName.length > 160) localErrors.businessName = "Use 160 characters or fewer.";
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateVendorProfile({ businessName: nextName }, { getCsrfToken: () => csrfRef.current, refreshCsrfToken });
      setProfile(updated);
      setBusinessName(updated.businessName);
      const refreshedCompletion = await getVendorProfileCompletion();
      setCompletion(refreshedCompletion);
      setSaveSuccess("Profile updated.");
    } catch (err) {
      const apiErr = err as VendorApiError;
      setFieldErrors(getFieldErrors(apiErr));
      setSaveError(getApiErrorMessage(apiErr));
    } finally {
      setIsSaving(false);
    }
  }

  if (loadState === "loading") {
    return <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 text-sm text-ink-600 shadow-sm">Loading vendor profile...</div>;
  }

  if (loadState === "error") {
    return (
      <div className="space-y-4 rounded-[1.5rem] border border-ink-950/5 bg-white p-6 shadow-sm">
        <FormNotice tone="error" title="Could not load vendor profile">
          {loadError ?? "The vendor profile could not be loaded."}
        </FormNotice>
        <button type="button" onClick={() => void load()} className="rounded-xl border border-ink-200 px-4 py-2 text-sm font-semibold text-ink-900">Try again</button>
      </div>
    );
  }

  if (!profile) {
    return <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 text-sm text-ink-600 shadow-sm">No vendor profile data available.</div>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <form onSubmit={onSubmit} className="space-y-5 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h2 className="text-lg font-semibold text-ink-950">Business profile</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">Only fields supported by the current backend profile API are shown.</p>
        </div>

        <TextField
          id="vendor-business-name"
          label="Business name"
          value={businessName}
          onChange={(e) => { setBusinessName(e.target.value); setSaveSuccess(null); setSaveError(null); setFieldErrors({}); }}
          error={fieldErrors.businessName}
          hint="This is the vendor business name on record."
          maxLength={160}
          required
        />

        <div className="grid gap-3 rounded-2xl border border-surface-200 bg-surface-50 p-4 text-sm sm:grid-cols-2">
          <div><p className="font-semibold text-ink-900">Vendor status</p><p className="mt-1 text-ink-700">{profile.status}</p></div>
          <div><p className="font-semibold text-ink-900">Approval</p><p className="mt-1 text-ink-700">{profile.approvedAt ? new Date(profile.approvedAt).toLocaleString() : "Not approved"}</p></div>
          <div><p className="font-semibold text-ink-900">Owner account</p><p className="mt-1 text-ink-700">{profile.isOwner ? "You are the owner" : "Staff account"}</p></div>
          <div><p className="font-semibold text-ink-900">Last updated</p><p className="mt-1 text-ink-700">{new Date(profile.updatedAt).toLocaleString()}</p></div>
        </div>

        {saveError ? <FormNotice tone="error" title="Could not save profile">{saveError}</FormNotice> : null}
        {saveSuccess ? <FormNotice tone="success" title="Saved">{saveSuccess}</FormNotice> : null}

        <SubmitButton label="Save profile" busyLabel="Saving profile" isBusy={isSaving} disabled={!dirty || isSaving} />
      </form>

      <section aria-labelledby="vendor-profile-completion-title" className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Profile completion</p>
        <h2 id="vendor-profile-completion-title" className="mt-2 text-lg font-semibold text-ink-950">
          {completion ? `${completion.completionPercent}% complete` : "Completion unavailable"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-500">{completion?.summary ?? "Completion data is unavailable."}</p>
        <div className="mt-4 space-y-3">
          {(completion?.items ?? []).map((item) => (
            <div key={item.key} className="rounded-2xl border border-surface-200 bg-surface-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-ink-900">{item.label}</p>
                <span className="text-xs font-semibold text-ink-600">{item.status.replaceAll("_", " ")}</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-ink-500">{item.note}</p>
            </div>
          ))}
          {!completion || completion.items.length === 0 ? <p className="text-sm text-ink-500">No completion items available.</p> : null}
        </div>
      </section>
    </div>
  );
}
