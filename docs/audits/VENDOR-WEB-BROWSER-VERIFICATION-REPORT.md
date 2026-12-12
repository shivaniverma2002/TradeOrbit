# Vendor Web Browser Verification Report

## Scope
- Auth/session bootstrap + login UI smoke (Playwright, real Chromium) after vendor-web auth hardening.
- Dependency/install verification for `@playwright/test`.

## Environment (actual)
- Date: 2026-12-13 (local)
- Workspace: `D:\Github\TradeOrbit` (dirty worktree preserved; no commits/pushes)
- Node/pnpm: Node v24.18.0, `corepack pnpm@10.11.0`
- Vendor web: `apps/vendor-web` (Next.js 16.4.6 dev server)
- API: local mock Node server on `127.0.0.1:3000` for controlled 401 responses (no DB/Redis changes)

## Dependency / Playwright install (resolved)
- `apps/vendor-web/package.json` declares `@playwright/test: ^1.52.0` (dirty/uncommitted) with e2e scripts.
- Installed via workspace pnpm (no npx workaround for dependency resolution): `corepack pnpm install` (lockfile already dirty; preserved existing unrelated lockfile changes).
- Resolved from vendor-web: `D:\Github\TradeOrbit\node_modules\.pnpm\@playwright+test@1.66.0\node_modules\@playwright\test\package.json` (version `1.66.0`, satisfies `^1.52.0`).
- Playwright CLI resolves: `corepack pnpm --filter @tradeorbit/vendor-web exec playwright --version` => `Version 1.66.0`.
- Chromium executable available: `C:\Users\hp\AppData\Local\ms-playwright\chromium-1169\chrome-win\chrome.exe` (used by config).
- FFmpeg installed for Playwright video artifacts: `playwright install ffmpeg` (ffmpeg-1013).

## Commands run (actual)
- `corepack pnpm install` (workspace)
- `corepack pnpm --filter @tradeorbit/vendor-web exec playwright --version`
- `corepack pnpm --filter @tradeorbit/vendor-web typecheck` (PASS)
- `corepack pnpm --filter @tradeorbit/vendor-web build` (PASS)
- Real-browser debug runs via Playwright Chromium against fresh dev server (`http://127.0.0.1:3102`, `.next` removed before run).

## Browser verification (real Chromium)

### Setup used
- Fresh vendor-web dev server started on `127.0.0.1:3102` with `NEXT_PUBLIC_API_URL=http://127.0.0.1:3000` and `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:3000`; `apps/vendor-web/.next` removed before start.
- Mock API (controlled): `POST /api/v1/auth/login` => `401 {"code":"AUTH_INVALID_CREDENTIALS","message":"Invalid credentials"}`; `GET /api/v1/auth/me` => `401 AUTH_SESSION_INVALID`; `GET /api/v1/auth/csrf` => `401 AUTH_SESSION_INVALID`.

### Results
| Scenario | Result | Evidence |
|---|---|---|
| Login page loads (`/login`) | PASS | Headings/fields/button rendered; page loaded over HTTP 200. |
| Invalid credentials (API returns 401) shows safe error | FAIL | After submit, no `[role=alert]` rendered, no error text, URL stayed `/login?`, no busy state. Browser console/page errors: none relevant. Network: no `/api/v1/auth/login` request observed from the page during submit (instrumented `window.fetch` + request listeners). |
| Direct API reachability from browser context | PASS (control) | `fetch('http://127.0.0.1:3000/api/v1/auth/login', {POST...})` from page evaluated to status `401` with `AUTH_INVALID_CREDENTIALS` body; confirms API reachable/CORS not blocking direct fetch. |
| Protected route unauthenticated (`/dashboard`) redirect/retryable error | FAIL / BLOCKED by same symptom | Prior smoke evidence showed page stuck on `Checking vendor session...` (guard loading) with no redirect/retryable error; consistent with no observed `/auth/me` request in failing runtime. Not re-passed. |
| API unavailable -> network/retryable error (no indefinite loading) | NOT RE-RUN (blocked by same client request issue) | Needs rerun after submit/bootstrap request path is fixed. |
| Retry performs fresh request | NOT RUN | Blocked. |
| Genuine 401 redirects unauthenticated users correctly | NOT CONFIRMED | Redirect path not observed in failing runtime. |
| MFA/authenticated flows | BLOCKED | No approved local vendor credentials + no MFA/TOTP (and no DB/Redis changes allowed). |

## Diagnosis (evidence-based)
- The login submit handler does not produce an observable API request in the served dev runtime, despite valid input values and hydrated client page (React present, form/button present, no console/page errors). A direct browser fetch to the same mock API succeeds with 401. This points to a client-side submit/runtime issue before the network call (not an API/CORS/network failure).
- Protected-route guard also appears not to complete its session check in the same runtime (stuck loading), consistent with the same client request path not firing.
- Because no request is emitted, the UI cannot surface the intended safe 401/network error states.

## Files touched for this verification pass
- `docs/audits/VENDOR-WEB-BROWSER-VERIFICATION-REPORT.md` (this report)
- Dependency resolution side effects only: `pnpm-lock.yaml` updated by pnpm install (preserved existing dirty changes); `apps/vendor-web` now resolves Playwright locally. No app source changes.

## Remaining blockers
- Fix client-side login/guard request execution so submit/bootstrap actually calls API and surfaces safe 401/network states; then rerun unauthenticated smoke (API-available 401 + API-unavailable) and protected-route cases.
- Authenticated MFA/dashboard/logout smoke requires approved local vendor test account + MFA code (not available; no DB/Redis changes allowed).
- `apps/admin-web/package.json` is dirty in worktree (contains Playwright entries) and was preserved; `pnpm-lock.yaml` contains unrelated dirty changes and was preserved.
