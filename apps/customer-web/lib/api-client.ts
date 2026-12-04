/**
 * Shared API error shape returned by the TradeOrbit backend error envelope.
 *
 * Why this type exists:
 * - The backend returns errors as `{ error: { code, message, details?, requestId, timestamp } }`.
 * - Frontend code needs a small, typed shape so it can react to known auth/session states
 *   without guessing the full backend response structure.
 *
 * Important fields:
 * - `code`: stable backend error code such as `AUTH_CSRF_INVALID`.
 * - `message`: human-readable backend message; UI should not blindly display it for all cases.
 * - `status`: HTTP status captured by the client for control-flow decisions.
 */
export type ApiError = {
  code?: string;
  message?: string;
  status: number;
};

/**
 * Result wrapper used by the centralized customer API client.
 *
 * Why this type exists:
 * - Network failures, JSON parse failures, and backend errors should be handled consistently.
 * - Callers can branch on `ok` without try/catch at every call site.
 *
 * Fields:
 * - `ok`: `true` when the request completed with an expected successful response.
 * - `data`: parsed response payload when `ok` is true.
 * - `error`: normalized error information when `ok` is false.
 * - `response`: original Fetch response for rare cases that need headers/status; may be undefined
 *   when the browser could not reach the server.
 */
export type ApiResult<T> =
  | { ok: true; data: T; response: Response }
  | { ok: false; error: ApiError; response?: Response };

/**
 * Options accepted by the centralized request helper.
 *
 * Important fields:
 * - `method`: HTTP method; defaults to GET.
 * - `body`: JSON-serializable request body for state-changing requests.
 * - `csrfToken`: optional CSRF token to send as `x-csrf-token`.
 * - `signal`: optional AbortSignal for caller-controlled cancellation.
 * - `skipJson`: when true, the client does not attempt to parse a JSON body (useful for 204).
 */
export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  csrfToken?: string | null;
  signal?: AbortSignal;
  skipJson?: boolean;
};

type BackendErrorEnvelope = {
  error?: {
    code?: string;
    message?: string;
  };
};

/**
 * Returns the configured TradeOrbit API base URL for customer-web.
 *
 * Purpose:
 * - Centralizes reading `NEXT_PUBLIC_API_URL` so all API calls use the same source.
 *
 * Inputs:
 * - None.
 *
 * How it works step by step:
 * 1. Reads `process.env.NEXT_PUBLIC_API_URL`.
 * 2. Trims whitespace because environment values can include accidental spaces.
 * 3. Returns the trimmed string, or an empty string when not configured.
 *
 * Output:
 * - The configured base URL string, or `""` when missing.
 *
 * Errors/limitations:
 * - An empty string means the frontend cannot safely make API calls; callers should return a
 *   user-facing "not configured/unavailable" state.
 */
export function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL?.trim() ?? "";
}

/**
 * Builds a full TradeOrbit API v1 endpoint URL from a configured base URL and path.
 *
 * Purpose:
 * - Prevents duplicate `/api/v1` segments and keeps endpoint construction consistent.
 *
 * Inputs:
 * - `apiUrl`: base URL from configuration, e.g. `http://localhost:3001` or
 *   `http://localhost:3001/api/v1`.
 * - `path`: endpoint path such as `auth/login` or `/auth/me`.
 *
 * How it works step by step:
 * 1. Removes trailing slashes from the base URL.
 * 2. Removes leading slashes from the path.
 * 3. Checks whether the base URL already ends with `/api/v1`.
 * 4. Returns either `<base>/<path>` or `<base>/api/v1/<path>`.
 *
 * Output:
 * - A fully qualified URL string ready for `fetch`.
 *
 * Errors/limitations:
 * - This function does not validate that `apiUrl` is a real URL; callers should pass configured
 *   values only.
 */
export function buildApiEndpoint(apiUrl: string, path: string): string {
  const base = apiUrl.replace(/\/+$/, "");
  const suffix = path.replace(/^\/+/, "");

  if (base.endsWith("/api/v1")) {
    return `${base}/${suffix}`;
  }

  return `${base}/api/v1/${suffix}`;
}

/**
 * Safely reads a backend error code/message from an error response.
 *
 * Purpose:
 * - Backend failures should be mapped by stable error codes when available.
 * - JSON parsing must not throw during error handling.
 *
 * Inputs:
 * - `response`: Fetch Response returned by a failed API call.
 *
 * How it works step by step:
 * 1. Attempts to parse the response body as JSON.
 * 2. Reads `error.code` and `error.message` from the expected backend envelope.
 * 3. Returns `undefined` values when parsing fails or fields are missing.
 *
 * Output:
 * - An object with optional `code` and `message`.
 *
 * Errors/limitations:
 * - Non-JSON or unexpected bodies are treated as unknown errors; this is intentional to avoid
 *   crashing UI error handling.
 */
export async function readApiError(response: Response): Promise<{ code?: string; message?: string }> {
  try {
    const payload = (await response.json()) as BackendErrorEnvelope;
    return {
      code: payload.error?.code,
      message: payload.error?.message
    };
  } catch {
    return {};
  }
}

/**
 * Performs a credentialed JSON request against the TradeOrbit API.
 *
 * Purpose:
 * - Provides one place for session-cookie requests, CSRF header attachment, JSON parsing,
 *   and normalized error handling.
 *
 * Inputs:
 * - `path`: API path relative to `/api/v1`, e.g. `auth/login`.
 * - `options`: request options; see `ApiRequestOptions`.
 *
 * How it works step by step:
 * 1. Reads the configured API base URL; returns a normalized error when missing.
 * 2. Builds the full endpoint URL.
 * 3. Creates request headers, always requesting JSON responses.
 * 4. Adds `Content-Type: application/json` and JSON body when a body is provided.
 * 5. Adds `x-csrf-token` when a CSRF token is provided.
 * 6. Executes `fetch` with `credentials: "include"` so HttpOnly session cookies participate.
 * 7. If the response is not OK, reads the backend error envelope and returns `ok:false`.
 * 8. For successful responses, returns parsed JSON data, or `undefined` when `skipJson` is true
 *    or the response has no content (204).
 *
 * Output:
 * - `ApiResult<T>` with either parsed data or normalized error information.
 *
 * Errors/side effects:
 * - Network failures return `ok:false` with status 0 and code `NETWORK_ERROR`.
 * - Invalid JSON on success returns `ok:false` with code `INVALID_RESPONSE`.
 * - This function never stores tokens in localStorage; CSRF tokens are only sent as headers.
 */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiResult<T>> {
  const apiUrl = getApiBaseUrl();
  if (!apiUrl) {
    return { ok: false, error: { status: 0, code: "UNCONFIGURED" } };
  }

  const headers: Record<string, string> = {
    Accept: "application/json"
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.csrfToken) {
    headers["x-csrf-token"] = options.csrfToken;
  }

  let response: Response;
  try {
    response = await fetch(buildApiEndpoint(apiUrl, path), {
      method: options.method ?? "GET",
      headers,
      credentials: "include",
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal
    });
  } catch {
    return { ok: false, error: { status: 0, code: "NETWORK_ERROR" } };
  }

  if (!response.ok) {
    const parsed = await readApiError(response);
    return {
      ok: false,
      response,
      error: {
        status: response.status,
        code: parsed.code,
        message: parsed.message
      }
    };
  }

  if (options.skipJson || response.status === 204) {
    return { ok: true, data: undefined as T, response };
  }

  try {
    const data = (await response.json()) as T;
    return { ok: true, data, response };
  } catch {
    return {
      ok: false,
      response,
      error: { status: response.status, code: "INVALID_RESPONSE" }
    };
  }
}
/**
 * Performs a state-changing API request with CSRF handling.
 *
 * Purpose:
 * - Centralizes CSRF token attachment and one-time retry for stale/missing CSRF tokens.
 *
 * Inputs:
 * - `path`: API path relative to `/api/v1`.
 * - `options`: request options; `csrfToken` is read from the provided getter when not explicitly passed.
 * - `getCsrfToken`: function returning current in-memory CSRF token.
 * - `refreshCsrfToken`: async function that fetches/stores a fresh CSRF token and returns it.
 *
 * How it works step by step:
 * 1. Resolves a CSRF token (explicit option or getter).
 * 2. Sends the request through `apiRequest`.
 * 3. If backend responds 403 `AUTH_CSRF_INVALID`, refreshes CSRF token once and retries once.
 * 4. Returns the final result.
 *
 * Output:
 * - `ApiResult<T>`.
 *
 * Errors/side effects:
 * - May perform an extra CSRF fetch and retry request on CSRF failure.
 * - Does not retry on other errors to avoid masking real failures.
 */
export async function apiRequestWithCsrf<T>(
  path: string,
  options: ApiRequestOptions,
  getCsrfToken: () => string | null,
  refreshCsrfToken: () => Promise<string | null>
): Promise<ApiResult<T>> {
  const initialToken = options.csrfToken ?? getCsrfToken();
  const first = await apiRequest<T>(path, { ...options, csrfToken: initialToken });
  if (first.ok) return first;
  if (first.error.status !== 403 || first.error.code !== "AUTH_CSRF_INVALID") return first;

  const refreshed = await refreshCsrfToken();
  if (!refreshed) return first;
  return apiRequest<T>(path, { ...options, csrfToken: refreshed });
}
