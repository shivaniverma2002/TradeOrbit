"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useVendorAuth } from "@/lib/vendor-auth";
import { getApiErrorMessage, getVendorNotifications, getVendorUnreadCount, isAuthError, isForbiddenError, markAllVendorNotificationsRead, markVendorNotificationRead, notificationDestination, type VendorNotificationItem } from "@/lib/vendor-notifications-api";

type LoadState = "loading" | "ready" | "error";

export function NotificationBell() {
  const { csrfToken, refreshSession } = useVendorAuth();
  const csrfRef = useRef<string | null>(csrfToken);
  csrfRef.current = csrfToken;
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<LoadState>("loading");
  const [items, setItems] = useState<VendorNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyAll, setBusyAll] = useState(false);
  const reqSeq = useRef(0);

  const refreshCsrfToken = useCallback(async () => {
    await refreshSession();
    return csrfRef.current;
  }, [refreshSession]);

  const load = useCallback(async () => {
    const seq = ++reqSeq.current;
    setState((s) => (s === "ready" ? s : "loading"));
    setError(null);
    try {
      const [list, unread] = await Promise.all([getVendorNotifications({ page: 1, pageSize: 5 }), getVendorUnreadCount()]);
      if (seq !== reqSeq.current) return;
      setItems(list.items ?? []);
      setUnreadCount(unread.unreadCount ?? 0);
      setState("ready");
    } catch (err) {
      if (seq !== reqSeq.current) return;
      if (isAuthError(err)) { void refreshSession(); }
      setError(isForbiddenError(err) ? "You do not have access to vendor notifications." : getApiErrorMessage(err));
      setState("error");
    }
  }, [refreshSession]);

  useEffect(() => { void load(); }, [load]);

  async function onMarkRead(id: string) {
    if (busyId || busyAll) return;
    setBusyId(id); setError(null);
    try {
      await markVendorNotificationRead(id, { getCsrfToken: () => csrfRef.current, refreshCsrfToken });
      await load();
    } catch (err) { setError(getApiErrorMessage(err)); } finally { setBusyId(null); }
  }
  async function onMarkAll() {
    if (busyId || busyAll || unreadCount === 0) return;
    setBusyAll(true); setError(null);
    try {
      await markAllVendorNotificationsRead({ getCsrfToken: () => csrfRef.current, refreshCsrfToken });
      await load();
    } catch (err) { setError(getApiErrorMessage(err)); } finally { setBusyAll(false); }
  }

  return (
    <div className="relative">
      <button type="button" aria-label={`Notifications, ${unreadCount} unread`} aria-haspopup="dialog" aria-expanded={open}
        onClick={() => { const next = !open; setOpen(next); if (next) void load(); }}
        className="relative grid size-11 shrink-0 place-items-center rounded-2xl border border-ink-950/10 bg-white text-ink-700 transition hover:border-brand-200 hover:text-brand-700">
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 5 2 6H4c0-1 2-1 2-6Zm4 9a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {unreadCount > 0 ? <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-brand-700 px-1 text-[10px] font-bold text-white">{unreadCount > 99 ? "99+" : unreadCount}</span> : null}
      </button>
      {open ? (
        <div className="absolute right-0 top-12 z-40 w-[22rem] rounded-2xl border border-ink-950/10 bg-white p-3 shadow-lg" role="dialog" aria-label="Notifications">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-ink-950">Notifications</p>
            <button type="button" onClick={() => void onMarkAll()} disabled={busyAll || !!busyId || unreadCount === 0} className="text-xs font-semibold text-brand-700 disabled:opacity-50">Mark all read</button>
          </div>
          {state === "loading" ? <p className="p-2 text-sm text-ink-500" role="status">Loading...</p> : null}
          {error ? <div className="p-2 text-sm text-rose-700" role="alert">{error} <button type="button" className="underline" onClick={() => void load()}>Retry</button></div> : null}
          {state === "ready" && items.length === 0 ? <p className="p-2 text-sm text-ink-500">No notifications.</p> : null}
          {state === "ready" && items.length > 0 ? (
            <ul className="max-h-80 space-y-2 overflow-auto">
              {items.map((n) => {
                const href = notificationDestination(n);
                return (
                  <li key={n.id} className={`rounded-xl border p-3 ${n.readAt ? "border-surface-200 bg-white" : "border-brand-100 bg-brand-50/40"}`}>
                    <p className="text-sm font-semibold text-ink-900">{n.title}</p>
                    <p className="mt-1 text-xs leading-5 text-ink-600">{n.message}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-ink-500">{new Date(n.createdAt).toLocaleString()}</span>
                      <div className="flex items-center gap-2">
                        {!n.readAt ? <button type="button" onClick={() => void onMarkRead(n.id)} disabled={busyAll || busyId === n.id} className="text-[11px] font-semibold text-brand-700 disabled:opacity-50">{busyId === n.id ? "Saving..." : "Mark read"}</button> : <span className="text-[11px] text-ink-500">Read</span>}
                        {href ? <Link href={href} onClick={() => setOpen(false)} className="text-[11px] font-semibold text-brand-700">Open</Link> : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : null}
          <div className="mt-3 border-t border-surface-200 pt-2"><Link href="/notifications" onClick={() => setOpen(false)} className="text-xs font-semibold text-brand-700">Open notification history</Link></div>
        </div>
      ) : null}
    </div>
  );
}

