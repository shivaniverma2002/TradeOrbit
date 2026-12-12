import { apiRequest, apiRequestWithCsrf, getApiErrorMessage, type VendorApiError } from "./vendor-api-client";
import { fetchCsrfToken as fetchSessionCsrfToken } from "./vendor-auth-client";

export type { VendorApiError };
export { getApiErrorMessage };

/** Backend contract (apps/api/src/notifications/dto/vendor-notification-response.dto.ts). */
export type VendorNotificationItem = {
  id: string;
  vendorId: string;
  type: string;
  title: string;
  message: string;
  readAt: string | null;
  relatedEntityType: string | null;
  relatedEntityId: string | null;
  createdAt: string;
};

export type VendorNotificationListResponse = {
  items: VendorNotificationItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type VendorUnreadCountResponse = { unreadCount: number };

export function isAuthError(err: unknown): boolean {
  const e = err as VendorApiError | undefined;
  return e?.status === 401 || e?.code === "AUTH_SESSION_INVALID" || e?.code === "AUTH_SESSION_EXPIRED" || e?.code === "AUTH_SESSION_REVOKED" || e?.code === "AUTH_MFA_REQUIRED" || e?.code === "AUTH_MFA_ENROLLMENT_REQUIRED";
}

export function isForbiddenError(err: unknown): boolean {
  const e = err as VendorApiError | undefined;
  return e?.status === 403 && e?.code !== "AUTH_CSRF_INVALID" && e?.code !== "CSRF_INVALID";
}

export function notificationDestination(item: Pick<VendorNotificationItem, "type" | "relatedEntityType" | "relatedEntityId">): string | null {
  // Safe, explicit mapping only. Do not guess routes for unknown entity types.
  if (item.relatedEntityType === "VENDOR_APPLICATION" && item.relatedEntityId) {
    if (item.type === "VENDOR_APPLICATION_APPROVED" || item.type === "VENDOR_APPLICATION_REJECTED") return "/application-status";
  }
  if (item.relatedEntityType === "VENDOR" && item.relatedEntityId) {
    if (item.type === "VENDOR_PROFILE_UPDATED") return "/store/profile";
  }
  return null;
}

type CsrfAccess = { getCsrfToken: () => string | null; refreshCsrfToken: () => Promise<string | null> };

async function defaultRefreshCsrfToken(): Promise<string | null> {
  const result = await fetchSessionCsrfToken();
  return result.ok ? result.data.csrfToken : null;
}

async function getResult<T>(path: string, init: { method?: "GET" | "PATCH"; body?: unknown; csrf?: CsrfAccess } = {}): Promise<T> {
  if (init.method === "PATCH") {
    const csrf = init.csrf ?? { getCsrfToken: () => null, refreshCsrfToken: defaultRefreshCsrfToken };
    const result = await apiRequestWithCsrf<T>(path, { method: "PATCH", body: init.body }, csrf.getCsrfToken, csrf.refreshCsrfToken);
    if (!result.ok) throw result.error;
    return result.data;
  }
  const result = await apiRequest<T>(path, { method: init.method ?? "GET" });
  if (!result.ok) throw result.error;
  return result.data;
}

export async function getVendorNotifications(params: { page?: number; pageSize?: number } = {}): Promise<VendorNotificationListResponse> {
  const q = new URLSearchParams();
  if (params.page) q.set("page", String(params.page));
  if (params.pageSize) q.set("pageSize", String(params.pageSize));
  const qs = q.toString();
  return getResult<VendorNotificationListResponse>(`/vendor/notifications${qs ? `?${qs}` : ""}`);
}

export async function getVendorUnreadCount(): Promise<VendorUnreadCountResponse> {
  return getResult<VendorUnreadCountResponse>("/vendor/notifications/unread-count");
}

export async function markVendorNotificationRead(id: string, csrf?: CsrfAccess): Promise<{ updated: true }> {
  return getResult<{ updated: true }>(`/vendor/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH", csrf });
}

export async function markAllVendorNotificationsRead(csrf?: CsrfAccess): Promise<{ updated: true; count: number }> {
  return getResult<{ updated: true; count: number }>("/vendor/notifications/read-all", { method: "PATCH", csrf });
}

