"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

/**
 * Preview-only state shared by the authentication screens. `idle` means no
 * preview branch is active; `MFA_REQUIRED` and `VERIFICATION_REQUIRED` select
 * the next-step screen to preview. `AuthPreviewProvider` is mounted in
 * `app/layout.tsx`, `LoginForm` writes the status with `startPreview`, and
 * `MfaVerificationForm` plus `VerificationNotice` read it and call
 * `clearPreview` when returning to sign-in. This is navigation state only, not
 * an authenticated session.
 */
export type AuthPreviewStatus =
  "idle" | "MFA_REQUIRED" | "VERIFICATION_REQUIRED";

type AuthPreviewContextValue = {
  status: AuthPreviewStatus;
  startPreview: (status: Exclude<AuthPreviewStatus, "idle">) => void;
  clearPreview: () => void;
};

const AuthPreviewContext = createContext<AuthPreviewContextValue | null>(null);

/**
 * FUNCTION: AuthPreviewProvider
 *
 * PURPOSE:
 * Owns the shared preview status and exposes it, together with two update
 * functions, to descendant authentication components.
 *
 * INPUT:
 * - children: `ReactNode`; the app subtree that can read the preview status.
 * - The props object is `Readonly`.
 *
 * HOW IT WORKS:
 * 1. Initializes `status` to `"idle"` with `useState`.
 * 2. Creates a stable `startPreview` callback that sets a non-idle preview
 *    status.
 * 3. Creates a stable `clearPreview` callback that resets the status to
 *    `"idle"`.
 * 4. Memoizes the context value so its identity only changes when `status`
 *    changes.
 * 5. Wraps `children` in `AuthPreviewContext.Provider` with that value.
 *
 * OUTPUT:
 * A context provider that supplies `{ status, startPreview, clearPreview }`.
 *
 * USED IN:
 * Mounted once in `app/layout.tsx` around the whole admin app. `LoginForm`
 * calls `startPreview`, while `MfaVerificationForm` and `VerificationNotice`
 * consume `status` and `clearPreview` through `useAuthPreview`.
 *
 * IMPORTANT NOTES:
 * This is a client component (`"use client"`) because it uses React state and
 * context. It stores no credentials, tokens, or session data; the status only
 * selects which documented preview screen is shown.
 */
export function AuthPreviewProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [status, setStatus] = useState<AuthPreviewStatus>("idle");
  /**
   * FUNCTION: startPreview callback (useCallback)
   *
   * PURPOSE:
   * Switches the shared preview status to one of the non-idle target screens
   * before the router navigates to that screen.
   *
   * INPUT:
   * - next: `Exclude<AuthPreviewStatus, "idle">`; either `"MFA_REQUIRED"` or
   *   `"VERIFICATION_REQUIRED"`.
   *
   * HOW IT WORKS:
   * 1. Receives the target preview branch from the caller.
   * 2. Calls `setStatus(next)` so the provider re-renders with the new status.
   * 3. Returns immediately; the caller performs the route change.
   *
   * OUTPUT:
   * `void`. The effect is an updated context value for descendants.
   *
   * USED IN:
   * `LoginForm.openPreview`, which calls this through `useAuthPreview` and then
   * navigates to `/mfa` or `/verify-email`.
   *
   * IMPORTANT NOTES:
   * The type deliberately excludes `"idle"`, so this callback cannot be used
   * to clear the preview. It performs no authentication, validation, or
   * network request.
   */
  const startPreview = useCallback(
    (next: Exclude<AuthPreviewStatus, "idle">) => setStatus(next),
    [],
  );
  /**
   * FUNCTION: clearPreview callback (useCallback)
   *
   * PURPOSE:
   * Resets the shared preview status to `"idle"` when a user leaves a
   * restricted preview screen.
   *
   * INPUT:
   * - None
   *
   * HOW IT WORKS:
   * 1. Calls `setStatus("idle")`.
   * 2. Lets the provider re-render so consumers no longer see an active
   *    preview branch.
   *
   * OUTPUT:
   * `void`. The effect is an updated context value with `status: "idle"`.
   *
   * USED IN:
   * `MfaVerificationForm.restartLogin` and `VerificationNotice.returnToSignIn`,
   * both of which clear the preview before navigating back to `/login`.
   *
   * IMPORTANT NOTES:
   * This does not sign a user out; there is no real session in the preview.
   * The empty dependency array keeps the callback identity stable.
   */
  const clearPreview = useCallback(() => setStatus("idle"), []);
  /**
   * FUNCTION: useMemo callback for value
   *
   * PURPOSE:
   * Builds the single object exposed through `AuthPreviewContext`.
   *
   * INPUT:
   * - None directly; the callback closes over `status`, `startPreview`, and
   *   `clearPreview`.
   *
   * HOW IT WORKS:
   * 1. Combines the current status with the two stable callbacks into one
   *    object.
   * 2. Recomputes the object only when `status`, `startPreview`, or
   *    `clearPreview` changes.
   *
   * OUTPUT:
   * An `AuthPreviewContextValue` object consumed by descendant components.
   *
   * USED IN:
   * Passed as the `value` prop of `AuthPreviewContext.Provider` and returned by
   * `useAuthPreview`.
   *
   * IMPORTANT NOTES:
   * Because `startPreview` and `clearPreview` are memoized with empty
   * dependencies, the context value effectively changes only when the status
   * changes.
   */
  const value = useMemo(
    () => ({ status, startPreview, clearPreview }),
    [status, startPreview, clearPreview],
  );

  return (
    <AuthPreviewContext.Provider value={value}>
      {children}
    </AuthPreviewContext.Provider>
  );
}

/**
 * FUNCTION: useAuthPreview
 *
 * PURPOSE:
 * Gives descendant components typed access to the shared authentication
 * preview state and its update functions.
 *
 * INPUT:
 * - None
 *
 * HOW IT WORKS:
 * 1. Reads the nearest `AuthPreviewContext` with `useContext`.
 * 2. Throws a developer-facing error if no provider is present.
 * 3. Returns the context value when it exists.
 *
 * OUTPUT:
 * An `AuthPreviewContextValue` containing `status`, `startPreview`, and
 * `clearPreview`.
 *
 * USED IN:
 * `LoginForm`, `MfaVerificationForm`, and `VerificationNotice`.
 *
 * IMPORTANT NOTES:
 * This hook must be called inside `AuthPreviewProvider`. The thrown error is
 * a configuration guard for developers, not an authentication error shown to
 * users.
 */
export function useAuthPreview(): AuthPreviewContextValue {
  const context = useContext(AuthPreviewContext);
  if (!context) throw new Error("AuthPreviewProvider is required");
  return context;
}
