import { defineConfig } from "@playwright/test";

// Visual regression for the key screens. Baselines live next to the spec and are per-platform
// (Playwright adds -darwin / -linux), so CI on Linux needs its own baselines generated there.
//   npm run ux:visual            compare against the baselines
//   npm run ux:visual:update     accept the current look as the new baseline
// Runs against BASE_URL, or builds and starts the app on port 3002.
const BASE_URL = process.env.BASE_URL || "http://localhost:3002";

export default defineConfig({
  testDir: "tests/visual",
  timeout: 60_000,
  fullyParallel: true,
  reporter: [["list"]],
  expect: { toHaveScreenshot: { maxDiffPixels: 150, animations: "disabled" } },
  use: {
    baseURL: BASE_URL,
    channel: process.env.PW_CHANNEL || "chrome",
    serviceWorkers: "block",
    reducedMotion: "reduce",
  },
  projects: [
    { name: "320", use: { viewport: { width: 320, height: 700 } } },
    { name: "375", use: { viewport: { width: 375, height: 812 } } },
    { name: "768", use: { viewport: { width: 768, height: 1024 } } },
    { name: "1440", use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "npm run build && npx next start -p 3002", url: BASE_URL, reuseExistingServer: true, timeout: 240_000 },
});
