/**
 * Shared Vendor Web API client.
 * - Cookie session auth (`credentials: "include"`, backend-managed HttpOnly cookie).
 * - CSRF token sent only as `x-csrf-token` header for state-changing requests.
 * - Normalizes backend error envelope { error: { code, message, details } }.
 */

export type VendorApiError = {
  status: number;
  code?: string;
  message: string;
  details?: unknown;
};

export type ApiResult<T> =
  | { ok: true; data: T; response: Response }
  | { ok: false; error: VendorApiError; response?: Response };

export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  csrfToken?: string | null;
  signal?: AbortSignal;
  skipJson?: boolean;
};

type BackendErrorEnvelope = { error?: { code?: string; message?: string; details?: unknown }; message?: string; code?: string; details?: unknown };

export function getApiBaseUrl(): string {
  const primary = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (primary) return primary;
  return process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ?? "http://localhost:3000";
}

export function buildApiEndpoint(apiUrl: string, path: string): string {
  const base = apiUrl.replace(/\/+$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  if (base.endsWith("/api/v1") && suffix.startsWith("/api/v1/")) return `${base}${suffix.slice("/api/v1".length)}`;
  if (base.endsWith("/api/v1")) return `${base}${suffix}`;
  return `${base}/api/v1${suffix}`;
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export function toApiError(response: Response, body: unknown): VendorApiError {
  const b = (body ?? {}) as BackendErrorEnvelope;
  return {
    status: response.status,
    code: b.error?.code ?? b.code,
    message: b.error?.message ?? b.message ?? `Request failed (${response.status})`,
    details: b.error?.details ?? b.details
  };
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiResult<T>> {
  const apiUrl = getApiBaseUrl();
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.csrfToken) headers["x-csrf-token"] = options.csrfToken;

  // Prevent indefinite loading when API is unreachable/misconfigured.
  const timeoutMs = 8000;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  if (options.signal) {
    if (options.signal.aborted) controller.abort();
    else options.signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  let response: Response;
  try {
    response = await fetch(buildApiEndpoint(apiUrl, path), {
      method: options.method ?? "GET",
      headers,
      credentials: "include",
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
      cache: "no-store"
    });
  } catch (err) {
    const aborted = controller.signal.aborted && !options.signal?.aborted;
    return {
      ok: false,
      error: {
        status: 0,
        code: "NETWORK_ERROR",
        message: aborted
          ? "Server took too long to respond. Please try again."
          : "Unable to reach the server. Check your connection and try again."
      }
    };
  } finally {
    clearTimeout(timeout);
  }

  const body = await parseJsonSafe(response);
  if (!response.ok) {
    return { ok: false, response, error: toApiError(response, body) };
  }

  if (options.skipJson || response.status === 204) {
    return { ok: true, data: undefined as T, response };
  }

  const envelope = body as { data?: T } | T | null;
  const data = envelope && typeof envelope === "object" && "data" in (envelope as object)
    ? ((envelope as { data?: T }).data as T)
    : (envelope as T);
  return { ok: true, data, response };
}

export async function apiRequestWithCsrf<T>(
  path: string,
  options: ApiRequestOptions,
  getCsrfToken: () => string | null,
  refreshCsrfToken: () => Promise<string | null>
): Promise<ApiResult<T>> {
  const first = await apiRequest<T>(path, { ...options, csrfToken: options.csrfToken ?? getCsrfToken() });
  if (first.ok) return first;
  const isCsrfInvalid = first.error.status === 403 && (first.error.code === "AUTH_CSRF_INVALID" || first.error.code === "CSRF_INVALID");
  if (!isCsrfInvalid) return first;
  const refreshed = await refreshCsrfToken();
  if (!refreshed) return first;
  return apiRequest<T>(path, { ...options, csrfToken: refreshed });
}

export function getApiErrorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err && typeof err === "object" && "message" in err && typeof (err as { message?: unknown }).message === "string") {
    return (err as { message: string }).message;
  }
  return fallback;
}
