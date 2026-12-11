import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  webServer: {
    command: "bun run build --servedir=. --serve=127.0.0.1:4173",
    url: baseURL,
  },
  testDir: "./tests",
  use: { baseURL, timezoneId: "Europe/Paris", locale: "fr-FR" },
  projects: [
    { name: "ordinateur", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
