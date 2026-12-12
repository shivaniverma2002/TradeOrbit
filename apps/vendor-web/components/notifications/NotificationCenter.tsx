"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useVendorAuth } from "@/lib/vendor-auth";
import { getApiErrorMessage, getVendorNotifications, isAuthError, isForbiddenError, markAllVendorNotificationsRead, markVendorNotificationRead, notificationDestination, type VendorNotificationItem } from "@/lib/vendor-notifications-api";

type LoadState = "loading" | "ready" | "error";

function mergeUniqueById(existing: VendorNotificationItem[], incoming: VendorNotificationItem[]): VendorNotificationItem[] {
  const seen = new Set(existing.map((i) => i.id));
  const out = [...existing];
  for (const item of incoming) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export function NotificationCenter() {
  const { csrfToken, refreshSession } = useVendorAuth();
  const csrfRef = useRef<string | null>(csrfToken);
  csrfRef.current = csrfToken;
  const [state, setState] = useState<LoadState>("loading");
  const [items, setItems] = useState<VendorNotificationItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyAll, setBusyAll] = useState(false);
  const reqSeq = useRef(0);

  const refreshCsrfToken = useCallback(async () => {
    await refreshSession();
    return csrfRef.current;
  }, [refreshSession]);

  const load = useCallback(async (nextPage = 1, append = false) => {
    const seq = ++reqSeq.current;
    if (!append) setState("loading");
    setError(null);
    try {
      const res = await getVendorNotifications({ page: nextPage, pageSize: 20 });
      if (seq !== reqSeq.current) return;
      setItems((prev) => (append ? mergeUniqueById(prev, res.items ?? []) : (res.items ?? [])));
      setPage(res.page ?? nextPage);
      setTotalPages(res.totalPages ?? 1);
      setTotal(res.total ?? (res.items?.length ?? 0));
      setState("ready");
    } catch (err) {
      if (seq !== reqSeq.current) return;
      if (isAuthError(err)) { void refreshSession(); }
      setError(isForbiddenError(err) ? "You do not have access to vendor notifications." : getApiErrorMessage(err));
      setState("error");
    }
  }, [refreshSession]);

  useEffect(() => { void load(1, false); }, [load]);

  async function onMarkRead(id: string) {
    if (busyId || busyAll) return;
    setBusyId(id); setError(null);
    try {
      await markVendorNotificationRead(id, { getCsrfToken: () => csrfRef.current, refreshCsrfToken });
      await load(1, false);
    } catch (err) { setError(getApiErrorMessage(err)); } finally { setBusyId(null); }
  }

  async function onMarkAll() {
    if (busyId || busyAll) return;
    setBusyAll(true); setError(null);
    try {
      await markAllVendorNotificationsRead({ getCsrfToken: () => csrfRef.current, refreshCsrfToken });
      await load(1, false);
    } catch (err) { setError(getApiErrorMessage(err)); } finally { setBusyAll(false); }
  }

  return (
    <section aria-labelledby="notification-list-heading" className="rounded-[1.5rem] border border-ink-950/5 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-surface-200 p-5">
        <div>
          <h2 id="notification-list-heading" className="text-lg font-semibold text-ink-950">Notification history</h2>
          <p className="mt-1 text-xs leading-5 text-ink-500">Live vendor notifications from the backend. {total > 0 ? `${total} total.` : ""}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void load(1, false)} disabled={busyAll || !!busyId} className="rounded-xl border border-ink-950/10 px-3 py-2 text-xs font-semibold text-ink-700 disabled:opacity-50">Refresh</button>
          <button type="button" onClick={() => void onMarkAll()} disabled={busyAll || !!busyId} className="rounded-xl border border-ink-950/10 px-3 py-2 text-xs font-semibold text-ink-700 disabled:opacity-50">Mark all read</button>
        </div>
      </div>

      {state === "loading" && items.length === 0 ? <div className="p-5 text-sm text-ink-500" role="status">Loading notifications...</div> : null}
      {error ? <div className="p-5 text-sm text-rose-700" role="alert">{error} <button type="button" className="ml-2 underline" onClick={() => void load(1, false)}>Retry</button></div> : null}
      {state === "ready" && items.length === 0 && !error ? <div className="p-5 text-sm text-ink-500">No notifications yet.</div> : null}

      {items.length > 0 ? (
        <ul className="divide-y divide-surface-200">
          {items.map((n) => {
            const href = notificationDestination(n);
            return (
              <li key={n.id} className={`flex gap-4 p-5 ${n.readAt ? "opacity-80" : "bg-brand-50/20"}`}>
                <span className="mt-0.5 h-fit rounded-full border border-surface-200 bg-surface-50 px-3 py-1 text-xs font-bold text-ink-700">{n.type}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-ink-900">{n.title}</p>
                    <p className="text-xs text-ink-500">{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-ink-600">{n.message}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    {!n.readAt ? <button type="button" onClick={() => void onMarkRead(n.id)} disabled={busyAll || busyId === n.id} className="rounded-xl border border-ink-950/10 px-3 py-2 text-xs font-semibold text-ink-700 disabled:opacity-50">{busyId === n.id ? "Saving..." : "Mark as read"}</button> : <span className="text-xs font-semibold text-ink-500">Read</span>}
                    {href ? <Link href={href} className="text-xs font-semibold text-brand-700">Open related page</Link> : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {state === "ready" && page < totalPages ? (
        <div className="border-t border-surface-200 p-4">
          <button type="button" onClick={() => void load(page + 1, true)} disabled={busyAll || !!busyId} className="rounded-xl border border-ink-950/10 px-4 py-2 text-sm font-semibold text-ink-700 disabled:opacity-50">Load more</button>
        </div>
      ) : null}
    </section>
  );
}

