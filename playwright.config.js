import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  webServer: {
    command: "bun run dev",
    url: process.env.FICHE_TEST_URL || "http://127.0.0.1:8000",
    reuseExistingServer: true,
  },
  testDir: "./tests",
  use: { timezoneId: "Europe/Paris", locale: "fr-FR" },
  projects: [
    { name: "ordinateur", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
