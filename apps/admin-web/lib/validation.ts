/**
 * Client-side form validation for Admin authentication previews. `FieldErrors`
 * is a map from field name to an optional message: a string represents a
 * validation failure, while `undefined` means that field passed. These helpers
 * never call an API and do not enforce authentication; they only shape local
 * error state for the login, recovery, and MFA forms.
 */

// Matches a non-empty local part, one literal dot, and a non-empty domain with no whitespace or extra @.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Matches an optional leading +, a first digit from 1-9, then 6-14 more digits.
const phonePattern = /^\+?[1-9]\d{6,14}$/;

export type FieldErrors = Record<string, string | undefined>;

/**
 * FUNCTION: validateIdentifier
 *
 * PURPOSE:
 * Validates the login identifier as either an email address or a phone number.
 *
 * INPUT:
 * - value: string; the raw identifier entered by the administrator.
 *
 * HOW IT WORKS:
 * 1. Trims surrounding whitespace and stores the result as `identifier`.
 * 2. Rejects an empty value with the email-or-phone prompt.
 * 3. Rejects trimmed lengths below 3 or above 254 characters.
 * 4. If the value contains `@`, requires `emailPattern`; otherwise requires
 *    `phonePattern`, which allows an optional `+` and 7-15 digits starting
 *    with 1-9.
 * 5. Returns `undefined` when every rule passes.
 *
 * OUTPUT:
 * A single error message string, or `undefined` when valid.
 *
 * USED IN:
 * Called internally by `validateLogin` and `validateRecovery`.
 *
 * IMPORTANT NOTES:
 * The choice between email and phone is made solely by the presence of `@`.
 * Length checks use the trimmed value, and the phone pattern rejects spaces,
 * dashes, parentheses, and leading zero. This is only local input validation,
 * not identity lookup or backend enforcement.
 */
export function validateIdentifier(value: string): string | undefined {
  const identifier = value.trim();
  if (!identifier) return "Enter your administrator email or phone.";
  if (identifier.length < 3 || identifier.length > 254)
    return "Use between 3 and 254 characters.";
  if (identifier.includes("@") && !emailPattern.test(identifier))
    return "Enter a valid email address.";
  if (!identifier.includes("@") && !phonePattern.test(identifier))
    return "Enter a valid phone number.";
  return undefined;
}

/**
 * FUNCTION: validatePassword
 *
 * PURPOSE:
 * Checks that a submitted password is present and not excessively long.
 *
 * INPUT:
 * - value: string; the raw password input.
 *
 * HOW IT WORKS:
 * 1. Rejects an empty string.
 * 2. Rejects values longer than 128 characters.
 * 3. Returns `undefined` otherwise.
 *
 * OUTPUT:
 * An error message string, or `undefined` when the password is acceptable.
 *
 * USED IN:
 * Called internally by `validateLogin` for the login form.
 *
 * IMPORTANT NOTES:
 * Whitespace is not trimmed and a one-character password passes. No strength,
 * breach, hashing, or backend credential check happens in this helper, and the
 * value is never logged here.
 */
export function validatePassword(value: string): string | undefined {
  if (!value) return "Enter your password.";
  if (value.length > 128) return "Password must be 128 characters or fewer.";
  return undefined;
}

/**
 * FUNCTION: validateLogin
 *
 * PURPOSE:
 * Builds the complete field-error map for the Admin login form.
 *
 * INPUT:
 * - values: object with `identifier: string` and `password: string`.
 *
 * HOW IT WORKS:
 * 1. Passes `values.identifier` to `validateIdentifier`.
 * 2. Passes `values.password` to `validatePassword`.
 * 3. Returns both results under their matching field names.
 *
 * OUTPUT:
 * `FieldErrors` with the keys `identifier` and `password`; each value is an
 * error string or `undefined`.
 *
 * USED IN:
 * `LoginForm` calls it on submit and passes the result to `hasErrors`.
 *
 * IMPORTANT NOTES:
 * Both fields are always present in the result so the form can clear or set
 * messages independently. This does not authenticate the user.
 */
export function validateLogin(values: {
  identifier: string;
  password: string;
}): FieldErrors {
  return {
    identifier: validateIdentifier(values.identifier),
    password: validatePassword(values.password),
  };
}

/**
 * FUNCTION: validateEmail
 *
 * PURPOSE:
 * Validates the email address entered in the password-recovery form.
 *
 * INPUT:
 * - value: string; the raw email input.
 *
 * HOW IT WORKS:
 * 1. Trims surrounding whitespace.
 * 2. Rejects an empty value, then rejects a trimmed length above 254.
 * 3. Requires the whole value to match `emailPattern`.
 * 4. Returns `undefined` when all rules pass.
 *
 * OUTPUT:
 * An error message string, or `undefined` when valid.
 *
 * USED IN:
 * `ForgotPasswordForm` wraps the result as `{ email: ... }` and checks it with
 * `hasErrors` on submit.
 *
 * IMPORTANT NOTES:
 * Unlike `validateIdentifier`, this helper never treats the input as a phone
 * number. It does not verify that the mailbox exists or send any request.
 */
export function validateEmail(value: string): string | undefined {
  const email = value.trim();
  if (!email) return "Enter your email address.";
  if (email.length > 254)
    return "Email address must be 254 characters or fewer.";
  if (!emailPattern.test(email)) return "Enter a valid email address.";
  return undefined;
}

/**
 * FUNCTION: validateRecovery
 *
 * PURPOSE:
 * Builds the field-error map for identifier-based account recovery.
 *
 * INPUT:
 * - values: object with `identifier: string`.
 *
 * HOW IT WORKS:
 * 1. Delegates to `validateIdentifier`.
 * 2. Places the result under the `identifier` key.
 *
 * OUTPUT:
 * `FieldErrors` containing only `identifier`, whose value is an error string
 * or `undefined`.
 *
 * USED IN:
 * Currently exported without a caller in this workspace; it mirrors the
 * validation contract used by the login and recovery forms.
 *
 * IMPORTANT NOTES:
 * It reuses the email-or-phone rules rather than email-only recovery rules and
 * performs no backend recovery or token generation.
 */
export function validateRecovery(values: { identifier: string }): FieldErrors {
  return { identifier: validateIdentifier(values.identifier) };
}

/**
 * FUNCTION: validateMfa
 *
 * PURPOSE:
 * Validates either an authenticator code or a recovery code, depending on mode.
 *
 * INPUT:
 * - values: object with `code: string` and `recoveryCode: string`; only the
 *   field selected by `mode` is inspected.
 * - mode: `"code"` for authenticator digits, or `"recovery"` for a recovery code.
 *
 * HOW IT WORKS:
 * 1. In `"code"` mode, trims `code`, requires a value, then requires 6-8 digits
 *    via `/^\d{6,8}$/`, and returns only the `code` key.
 * 2. In `"recovery"` mode, trims `recoveryCode`, requires a value, then requires
 *    a trimmed length between 10 and 32 characters inclusive, and returns only
 *    the `recoveryCode` key.
 *
 * OUTPUT:
 * `FieldErrors` with exactly one relevant key; its value is an error string or
 * `undefined` when that field passes.
 *
 * USED IN:
 * `MfaVerificationForm` calls it with `"recovery"` and checks the result with
 * `hasErrors`; the `"code"` branch is available for authenticator submission.
 *
 * IMPORTANT NOTES:
 * Authenticator codes allow digits only, while recovery codes have no character
 * restriction beyond length. There is no expiry, reuse, or backend verification
 * check here.
 */
export function validateMfa(
  values: { code: string; recoveryCode: string },
  mode: "code" | "recovery",
): FieldErrors {
  if (mode === "code") {
    const code = values.code.trim();
    if (!code) return { code: "Enter the code from your authenticator app." };
    if (!/^\d{6,8}$/.test(code)) return { code: "Use 6 to 8 digits." };
    return { code: undefined };
  }

  const recoveryCode = values.recoveryCode.trim();
  if (!recoveryCode) return { recoveryCode: "Enter a recovery code." };
  if (recoveryCode.length < 10 || recoveryCode.length > 32)
    return { recoveryCode: "Use 10 to 32 characters." };
  return { recoveryCode: undefined };
}

/**
 * FUNCTION: hasErrors
 *
 * PURPOSE:
 * Reports whether any field in a validation result has an error message.
 *
 * INPUT:
 * - errors: FieldErrors; a map of field names to optional message strings.
 *
 * HOW IT WORKS:
 * 1. Reads all values from the map with `Object.values`.
 * 2. Uses `some` with `Boolean` so any truthy message makes the result `true`.
 *
 * OUTPUT:
 * `true` when at least one value is a truthy message, otherwise `false`.
 *
 * USED IN:
 * `LoginForm`, `ForgotPasswordForm`, and `MfaVerificationForm` use it to decide
 * whether to stop submission and display validation messages.
 *
 * IMPORTANT NOTES:
 * `undefined` and an empty string are both treated as no error; any other
 * string is treated as a failure. It does not inspect which field failed.
 */
export function hasErrors(errors: FieldErrors): boolean {
  // Treats any truthy message as a validation failure and ignores empty/undefined values.
  return Object.values(errors).some(Boolean);
}
