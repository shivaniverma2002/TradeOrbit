import { defineConfig, devices } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const baseURL = process.env.VENDOR_WEB_BASE_URL ?? "http://127.0.0.1:3002";
const localChrome = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  ?? "C:\\Users\\hp\\AppData\\Local\\ms-playwright\\chromium-1169\\chrome-win\\chrome.exe";
const executablePath = fs.existsSync(localChrome) ? localChrome : undefined;

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  retries: 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  outputDir: "test-results",
  use: {
    baseURL,
    browserName: "chromium",
    launchOptions: executablePath ? { executablePath } : undefined,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure"
  },
  projects: [
    { name: "chromium-desktop", use: { ...devices["Desktop Chrome"], launchOptions: executablePath ? { executablePath } : undefined } },
    { name: "chromium-mobile", use: { ...devices["Pixel 5"], launchOptions: executablePath ? { executablePath } : undefined } }
  ],
  webServer: process.env.VENDOR_WEB_SKIP_WEBSERVER === "1" ? undefined : {
    command: "corepack pnpm dev --port 3002",
    url: baseURL,
    reuseExistingServer: process.env.VENDOR_WEB_REUSE_SERVER === "1",
    timeout: 120_000,
    env: {
      ...process.env,
      NEXT_PUBLIC_API_URL: process.env.VENDOR_E2E_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:3000",
      NEXT_PUBLIC_API_BASE_URL: process.env.VENDOR_E2E_API_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:3000"
    }
  }
});
