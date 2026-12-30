import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  testDir: "./demo-tests",
  use: {
    channel: process.env.BROWSER_CHANNEL || "chrome",
    baseURL: "http://127.0.0.1:4193",
  },
  webServer: {
    command: "node demo/server.mjs 4193",
    url: "http://127.0.0.1:4193/demo/",
  },
});
