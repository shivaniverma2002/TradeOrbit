"use client";

import { useVendorStore } from "@/lib/vendor-store";
import type { NotificationCategory } from "@/lib/vendor-types";

const categoryStyles: Record<NotificationCategory, string> = {
  Orders: "border-brand-200 bg-brand-50 text-brand-800",
  Catalogue: "border-amber-200 bg-amber-50 text-amber-800",
  Finance: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Compliance: "border-slate-200 bg-slate-50 text-slate-700"
};

export function NotificationList() {
  const { snapshot, readNotificationIds, markNotificationRead } = useVendorStore();

  return (
    <section aria-labelledby="notification-list-heading" className="rounded-[1.5rem] border border-ink-950/5 bg-white shadow-sm">
      <div className="border-b border-surface-200 p-5">
        <h2 id="notification-list-heading" className="text-lg font-semibold text-ink-950">
          Static sample notifications
        </h2>
        <p className="mt-1 text-xs leading-5 text-ink-500">
          This preview uses fixed demo items. No polling, subscriptions, push delivery or real-time updates are connected.
        </p>
      </div>
      <ul className="divide-y divide-surface-200">
        {snapshot.notifications.map((notification) => {
          const isRead = notification.read || readNotificationIds.includes(notification.id);

          return (
            <li key={notification.id} className={`flex gap-4 p-5 ${isRead ? "opacity-70" : ""}`}>
              <span className={`h-fit rounded-full border px-3 py-1 text-xs font-bold ${categoryStyles[notification.category]}`}>
                {notification.category}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-ink-900">{notification.title}</p>
                  <p className="text-xs text-ink-500">{notification.time}</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-ink-500">{notification.body}</p>
                {!isRead ? (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(notification.id)}
                    className="mt-3 rounded-xl border border-ink-950/10 px-3 py-2 text-xs font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-700"
                  >
                    Mark sample as read
                  </button>
                ) : (
                  <p className="mt-3 text-xs font-semibold text-ink-500">Sample item marked read in this preview</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
