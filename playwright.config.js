import { defineConfig, devices } from "@playwright/test";

const deployedUrl = process.env.SMOKE_URL?.replace(/\/?$/, "/");
const previewUrl = "http://127.0.0.1:4173/sobratsya/";

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: deployedUrl ?? previewUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: deployedUrl ? undefined : {
    command: "pnpm exec vite preview --base /sobratsya/ --host 127.0.0.1 --port 4173 --strictPort",
    url: previewUrl,
    timeout: 15_000,
  },
});
