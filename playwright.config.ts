import { defineConfig, devices } from "@playwright/test";

/**
 * E2E covers the critical paths only: the first mission end-to-end, the
 * non-skippable order, and the parent PIN gate. The device profile is an iPad,
 * since that is the target.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3100",
    // iPad *geometry* (viewport + touch + DPR) on Chromium. Real Safari/WebKit
    // is not available in this environment, so this validates layout and touch
    // flow, not Safari-specific rendering — that still needs a physical iPad.
    ...devices["Desktop Chrome"],
    // Use the environment's pre-installed Chromium when present, so CI does not
    // need to download a browser. Falls back to Playwright's own build locally.
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
      : {},
    viewport: { width: 810, height: 1080 },
    deviceScaleFactor: 2,
    isMobile: false,
    hasTouch: true,
  },
  webServer: {
    command: "npm run build && npx next start -p 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
