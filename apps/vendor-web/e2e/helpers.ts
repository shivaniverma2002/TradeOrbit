import { expect, test, type Page } from "@playwright/test";

export const vendorRoutes = ["/dashboard", "/notifications", "/store/profile"];

export function hasAuthEnv(): boolean {
  return Boolean(process.env.VENDOR_E2E_IDENTIFIER && process.env.VENDOR_E2E_PASSWORD);
}
export function hasMfaCode(): boolean {
  return Boolean(process.env.VENDOR_E2E_TOTP_CODE);
}

export async function gotoLogin(page: Page) {
  await page.goto("/login");
  await expect(page).toHaveURL(/\/login/);
}

export async function fillLogin(page: Page, identifier: string, password: string) {
  await page.getByLabel("Email or phone").fill(identifier);
  await page.locator("#vendor-login-password").fill(password);
}

export async function submitLogin(page: Page) {
  await page.getByRole("button", { name: /continue securely|signing in/i }).click();
}
