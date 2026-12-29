import { defineConfig } from "@playwright/test";
export default defineConfig({
  use: {
    baseURL: "http://127.0.0.1:4192",
    channel: process.env.BROWSER_CHANNEL || "chrome",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4192 --strictPort",
    url: "http://127.0.0.1:4192",
  },
  testDir: "./e2e",
});
