import { defineConfig } from "@playwright/test";
export default defineConfig({
  use: {
    baseURL: process.env.REVIEW_LIVE
      ? "https://kisanq.pages.dev"
      : "http://127.0.0.1:4192",
    channel: process.env.BROWSER_CHANNEL || "chrome",
  },
  webServer: process.env.REVIEW_LIVE
    ? undefined
    : {
        env: {
          VITE_SUPABASE_URL: "https://fixture.invalid",
          VITE_SUPABASE_PUBLISHABLE_KEY: "test-only",
        },
        command:
          "npm run build -- --outDir .test-dist && npm run preview -- --outDir .test-dist --host 127.0.0.1 --port 4192 --strictPort",
        url: "http://127.0.0.1:4192",
      },
  testDir: "./e2e",
  ...(process.env.REVIEW_LIVE
    ? {
        testMatch: "**/reviewer.spec.ts",
        grep: /Static reviewer journey|Public release/,
      }
    : {}),
});
