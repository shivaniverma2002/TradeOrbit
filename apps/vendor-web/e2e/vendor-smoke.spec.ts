import { test, expect } from "@playwright/test";
import { fillLogin, gotoLogin, hasAuthEnv, hasMfaCode, submitLogin, vendorRoutes } from "./helpers";

test.describe("Vendor web unauthenticated smoke", () => {
  test("login page loads", async ({ page }) => {
    await gotoLogin(page);
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    await expect(page.getByLabel("Email or phone")).toBeVisible();
    await expect(page.locator("#vendor-login-password")).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue securely" })).toBeVisible();
  });

  test("invalid credentials show safe error", async ({ page }) => {
    await gotoLogin(page);
    await fillLogin(page, "not-a-real-vendor@example.invalid", "wrong-password-12345");
    await submitLogin(page);
    const alert = page.getByRole("alert").first();
    await expect(alert).toBeVisible();
    await expect(alert).toContainText(/sign-in failed|could not sign you in|check your details|could not reach|too many attempts/i);
    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator("body")).not.toContainText(/stack|ECONNREFUSED|prisma|Traceback/i);
  });

  for (const route of vendorRoutes) {
    test(`protected route blocks unauthenticated access: ${route}`, async ({ page }) => {
      await page.goto(route);
      // When API is reachable and returns 401, guard redirects to /login?next=...
      // When API is unreachable, guard shows a safe retryable session error (no indefinite loading).
      const login = page.waitForURL(/\/login/, { timeout: 15_000 }).then(() => "login" as const).catch(() => null);
      const sessionError = page.getByText(/unable to confirm session|could not reach the server/i).waitFor({ timeout: 15_000 }).then(() => "error" as const).catch(() => null);
      const outcome = await Promise.race([login, sessionError]);
      expect(outcome).not.toBeNull();
      if (outcome === "login") {
        const url = new URL(page.url());
        expect(url.pathname).toBe("/login");
        expect(url.searchParams.get("next")).toBe(route);
      } else {
        await expect(page.getByRole("button", { name: /retry/i })).toBeVisible();
        await expect(page).not.toHaveURL(/\/login/);
      }
    });
  }
});

test.describe("Vendor web authenticated smoke (requires env credentials)", () => {
  test.skip(!hasAuthEnv(), "Set VENDOR_E2E_IDENTIFIER and VENDOR_E2E_PASSWORD for authenticated smoke.");

  test("login -> MFA (if required) -> dashboard -> refresh -> logout", async ({ page }) => {
    test.skip(!hasMfaCode(), "Set VENDOR_E2E_TOTP_CODE for a one-time authenticated run (do not store secrets).");
    await gotoLogin(page);
    await fillLogin(page, process.env.VENDOR_E2E_IDENTIFIER!, process.env.VENDOR_E2E_PASSWORD!);
    await submitLogin(page);

    await page.waitForURL(/\/(mfa|dashboard)/, { timeout: 20_000 });
    if (page.url().includes("/mfa")) {
      await expect(page.getByText(/multi-factor|verify your sign in|set up multi-factor/i).first()).toBeVisible();
      // Enrollment flow requires manual secret handling; only TOTP challenge code is automated.
      const codeInputs = page.locator('input[aria-label^="Digit 1 of 6"]');
      if (await codeInputs.count()) {
        await codeInputs.first().fill(process.env.VENDOR_E2E_TOTP_CODE!);
        // fill remaining digits if split inputs
        const digits = (process.env.VENDOR_E2E_TOTP_CODE ?? "").replace(/\D/g, "").slice(0, 6).split("");
        for (let i = 0; i < digits.length; i++) {
          const input = page.locator(`input[aria-label="Digit ${i + 1} of 6"]`);
          if (await input.count()) await input.fill(digits[i]!);
        }
        await page.getByRole("button", { name: /verify code/i }).click();
      } else {
        await page.getByLabel(/code|authenticator/i).first().fill(process.env.VENDOR_E2E_TOTP_CODE!);
        await page.getByRole("button", { name: /verify/i }).click();
      }
    }

    await page.waitForURL(/\/dashboard/, { timeout: 20_000 });
    await expect(page.getByRole("heading", { name: /dashboard/i }).first()).toBeVisible();

    await page.reload();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("heading", { name: /dashboard/i }).first()).toBeVisible();

    await page.getByRole("button", { name: /sign out/i }).first().click();
    await page.waitForURL(/\/login/, { timeout: 15_000 });
    await expect(page).toHaveURL(/\/login/);
  });
});
