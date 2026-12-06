"use client";

import { type FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { useCustomerAuth } from "@/lib/customer-auth";
import { type LoginFailure, loginCustomer } from "@/lib/auth-client";
import { validateLoginForm, type LoginFieldErrors } from "@/lib/auth-validation";
import AuthDivider from "./AuthDivider";
import AuthFormFeedback from "./AuthFormFeedback";
import BrandMark from "./BrandMark";
import GoogleSignInButton from "./GoogleSignInButton";
import LoginInput from "./LoginInput";
import PasswordInput from "./PasswordInput";

const isDevelopment = process.env.NODE_ENV === "development";

type LoginFormProps = {
  returnTo: string;
};

type Feedback = {
  tone: "error" | "info";
  title: string;
  message: string;
  showVerifyLink?: boolean;
};

/**
 * Maps a normalized login failure into safe, user-facing feedback.
 *
 * Purpose:
 * - Keeps login error messaging consistent and avoids exposing raw backend details.
 *
 * Inputs:
 * - `failure`: normalized login failure returned by `loginCustomer`.
 *
 * How it works step by step:
 * 1. Inspects `failure.kind`.
 * 2. Selects an appropriate feedback tone/title/message for that kind.
 * 3. Adds a verification link hint only for email verification failures.
 *
 * Output:
 * - A `Feedback` object consumed by the form alert UI.
 *
 * Errors/limitations:
 * - Unknown failures fall back to generic messaging by design.
 */
function feedbackForFailure(failure: LoginFailure): Feedback {
  switch (failure.kind) {
    case "unconfigured":
      return {
        tone: "info",
        title: isDevelopment ? "Sign-in is not connected yet" : "Sign-in temporarily unavailable",
        message: isDevelopment
          ? "The login service is not configured. Set NEXT_PUBLIC_API_URL (or NEXT_PUBLIC_API_BASE_URL) to the TradeOrbit API base URL before using this form."
          : "Please try again later."
      };
    case "network":
      return {
        tone: "error",
        title: "Connection unavailable",
        message: "We could not reach the sign-in service. Check your connection and try again."
      };
    case "rate_limited":
      return {
        tone: "error",
        title: "Too many attempts",
        message: "Please wait a moment before trying to sign in again."
      };
    case "email_unverified":
      return {
        tone: "info",
        title: "Email verification required",
        message: "Verify your email address before signing in to your TradeOrbit account.",
        showVerifyLink: true
      };
    case "mfa_required":
      return {
        tone: "info",
        title: "Additional verification required",
        message: "This account requires another verification step. Sign-in is not complete yet."
      };
    case "service":
      return {
        tone: "error",
        title: "Sign-in temporarily unavailable",
        message: "The sign-in service is temporarily unavailable. Please try again shortly."
      };
    case "invalid_credentials":
    case "generic":
    default:
      return {
        tone: "error",
        title: "We could not sign you in",
        message: "Check your details and try again."
      };
  }
}

/**
 * Renders the customer sign-in form and handles credential submission.
 *
 * Purpose:
 * - Collects login credentials, validates them locally, and integrates with existing backend
 *   session-cookie authentication.
 *
 * Inputs:
 * - `returnTo`: safe internal path where the user should go after successful authentication.
 *
 * How it works step by step:
 * 1. Manages local form, validation, submission, and feedback state.
 * 2. On submit, validates fields and focuses the first invalid input.
 * 3. Calls `loginCustomer` which uses the centralized credentialed API client.
 * 4. Stores returned CSRF token in auth context memory and refreshes session state.
 * 5. Redirects on `AUTHENTICATED`; shows safe feedback for verification/MFA/failure states.
 *
 * Output:
 * - Login form JSX.
 *
 * Errors/side effects:
 * - Performs network requests; may navigate browser on successful login.
 * - Does not store session secrets or CSRF tokens in browser storage.
 */
export default function LoginForm({ returnTo }: LoginFormProps) {
  const { refreshSession, setCsrfToken } = useCustomerAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting">("idle");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const identifierRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const isSubmittingRef = useRef(false);
  const isSubmitting = status === "submitting";

  /**
   * Handles login form submission.
   *
   * Purpose:
   * - Validates user input and submits credentials to the existing backend login endpoint.
   *
   * Inputs:
   * - `event`: form submit event.
   *
   * How it works step by step:
   * 1. Prevents default browser submit and blocks double-submits.
   * 2. Runs local validation and focuses first invalid field.
   * 3. Calls `loginCustomer` and stores returned CSRF token in memory via auth context.
   * 4. Refreshes session state and handles AUTHENTICATED/VERIFICATION_REQUIRED/MFA states.
   * 5. Maps failures to safe feedback and always clears submitting state.
   *
   * Output:
   * - Promise<void>; updates UI state and may navigate on success.
   *
   * Errors/side effects:
   * - Network request to backend; possible browser navigation to `returnTo`.
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmittingRef.current) {
      return;
    }

    setFeedback(null);

    const errors = validateLoginForm(identifier, password);
    setFieldErrors(errors);

    if (errors.identifier) {
      identifierRef.current?.focus();
      return;
    }

    if (errors.password) {
      passwordRef.current?.focus();
      return;
    }

    isSubmittingRef.current = true;
    setStatus("submitting");

    try {
      const result = await loginCustomer({ identifier, password });

      if (result.ok) {
        setCsrfToken(result.csrfToken);
        if (result.status === "AUTHENTICATED") {
          await refreshSession();
          window.location.assign(returnTo);
          return;
        }
        if (result.status === "VERIFICATION_REQUIRED") {
          await refreshSession();
          setFeedback(feedbackForFailure({ kind: "email_unverified", code: "AUTH_ACCOUNT_NOT_VERIFIED" }));
          return;
        }
        if (result.status === "MFA_REQUIRED" || result.status === "MFA_ENROLLMENT_REQUIRED") {
          await refreshSession();
          setFeedback(feedbackForFailure({ kind: "mfa_required", code: result.status }));
          return;
        }
        setFeedback({ tone: "error", title: "We could not sign you in", message: "Check your details and try again." });
        return;
      }

      setFeedback(feedbackForFailure(result.failure));
    } catch {
      setFeedback({
        tone: "error",
        title: "We could not sign you in",
        message: "Check your details and try again."
      });
    } finally {
      isSubmittingRef.current = false;
      setStatus("idle");
    }
  }

  /**
   * Shows an informational notice for the not-yet-connected Google sign-in button.
   *
   * Purpose:
   * - Keeps the UI honest while preserving the planned Google entry point.
   *
   * Inputs:
   * - None.
   *
   * How it works step by step:
   * 1. Sets a non-error feedback message explaining Google sign-in is not connected.
   *
   * Output:
   * - Void; updates local feedback state.
   *
   * Errors/side effects:
   * - No network calls or auth state changes.
   */
  function handleGoogleNotice() {
    setFeedback({
      tone: "info",
      title: "Google sign-in is not connected yet",
      message:
        "The backend integration will be added later. Continue with your TradeOrbit email or phone number for now."
    });
  }

  return (
    <div className="w-full">
      <div className="mb-8 lg:hidden">
        <BrandMark compact />
      </div>

      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">
          Customer sign in
        </p>
        <h2 id="login-heading" className="mt-3 text-3xl font-semibold tracking-tight text-ink-950">
          Welcome back
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-500">
          Sign in with your email address to continue to your TradeOrbit account.
        </p>
      </header>

      <form noValidate onSubmit={handleSubmit} aria-labelledby="login-heading" className="space-y-5">
        {feedback ? (
          <AuthFormFeedback tone={feedback.tone} title={feedback.title} message={feedback.message}>
            {feedback.showVerifyLink ? <Link href="/verify-email">Go to email verification</Link> : null}
          </AuthFormFeedback>
        ) : null}

        <LoginInput
          ref={identifierRef}
          id="identifier"
          label="Email address"
          name="identifier"
          type="text"
          value={identifier}
          onChange={(event) => {
            setIdentifier(event.target.value);
            setFieldErrors((current) => ({ ...current, identifier: undefined }));
            setFeedback(null);
          }}
          error={fieldErrors.identifier}
          hint="Use the email address linked to your account."
          placeholder="name@example.com"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          disabled={isSubmitting}
          required
        />

        <div>
          <div className="mb-2 flex items-center justify-between gap-4">
            <Link
              href="/forgot-password"
              className="ml-auto text-sm font-semibold text-brand-600 outline-none transition hover:text-brand-700 focus-visible:rounded focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            ref={passwordRef}
            id="password"
            label="Password"
            value={password}
            onChange={(value) => {
              setPassword(value);
              setFieldErrors((current) => ({ ...current, password: undefined }));
              setFeedback(null);
            }}
            error={fieldErrors.password}
            disabled={isSubmitting}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-500 text-sm font-semibold text-white shadow-panel outline-none transition duration-200 hover:-translate-y-0.5 hover:shadow-control focus-visible:ring-4 focus-visible:ring-brand-100 motion-reduce:hover:translate-y-0 disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-70"
        >
          {isSubmitting ? (
            <span
              className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              aria-hidden="true"
            />
          ) : null}
          {isSubmitting ? "Signing in..." : "Sign in to TradeOrbit"}
        </button>
      </form>

      <div className="my-7">
        <AuthDivider />
      </div>

      <GoogleSignInButton onClick={handleGoogleNotice} />

      <p className="mt-8 text-center text-sm text-ink-500">
        New to TradeOrbit?{" "}
        <Link
          href="/register"
          className="font-semibold text-brand-600 outline-none transition hover:text-brand-700 focus-visible:rounded focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Create an account
        </Link>
      </p>

      <p className="mt-6 text-center text-xs leading-5 text-ink-500">
        By continuing, you acknowledge our{" "}
        <span aria-disabled="true" className="cursor-not-allowed underline decoration-dotted">
          Terms of Service
        </span>{" "}
        and{" "}
        <span aria-disabled="true" className="cursor-not-allowed underline decoration-dotted">
          Privacy Policy
        </span>
        . These pages are not available yet.
      </p>
    </div>
  );
}

