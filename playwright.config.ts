import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:51312";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL, reducedMotion: "reduce", locale: "en-GB" },
  webServer: {
    command: "bun run start --hostname 127.0.0.1 --port 51312",
    url: baseURL,
  },
  projects: [
    { name: "firefox", testMatch: "**/navigation.spec.ts", use: { browserName: "firefox" } },
    { name: "webkit", testMatch: "**/navigation.spec.ts", use: { browserName: "webkit" } },
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 740 },
        hasTouch: true,
        isMobile: true,
      },
    },
  ],
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: "disabled" },
  },
  workers: 2,
});
