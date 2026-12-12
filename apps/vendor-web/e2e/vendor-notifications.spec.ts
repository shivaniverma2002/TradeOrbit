import { test, expect } from "@playwright/test";
import { fillLogin, gotoLogin, hasAuthEnv, hasMfaCode, submitLogin } from "./helpers";

test.describe("Vendor notifications (requires authenticated vendor env)", () => {
  test.skip(!hasAuthEnv() || !hasMfaCode(), "Set VENDOR_E2E_IDENTIFIER, VENDOR_E2E_PASSWORD, VENDOR_E2E_TOTP_CODE for authenticated notification tests.");

  test.beforeEach(async ({ page }) => {
    await gotoLogin(page);
    await fillLogin(page, process.env.VENDOR_E2E_IDENTIFIER!, process.env.VENDOR_E2E_PASSWORD!);
    await submitLogin(page);
    await page.waitForURL(/\/(mfa|dashboard)/, { timeout: 20_000 });
    if (page.url().includes("/mfa")) {
      const digits = (process.env.VENDOR_E2E_TOTP_CODE ?? "").replace(/\D/g, "").slice(0, 6).split("");
      for (let i = 0; i < digits.length; i++) {
        const input = page.locator(`input[aria-label="Digit ${i + 1} of 6"]`);
        if (await input.count()) await input.fill(digits[i]!);
      }
      const verify = page.getByRole("button", { name: /verify code/i });
      if (await verify.count()) await verify.click();
      await page.waitForURL(/\/dashboard/, { timeout: 20_000 });
    }
  });

  test("bell opens and history page loads real API state", async ({ page }) => {
    const bell = page.getByRole("button", { name: /notifications,\s*\d+\s*unread/i });
    await expect(bell).toBeVisible();
    await bell.click();
    await expect(page.getByRole("dialog", { name: "Notifications" })).toBeVisible();
    await page.getByRole("link", { name: "Open notification history" }).click();
    await page.waitForURL(/\/notifications/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Notification history" })).toBeVisible();
    // One of these must be true for real API-backed UI.
    const empty = page.getByText("No notifications yet.");
    const list = page.locator("main ul li").first();
    const error = page.getByRole("alert");
    await expect(empty.or(list).or(error)).toBeVisible();
  });
});
