import { test, expect } from "@playwright/test";
import { fakeAuth } from "./fixture";
import { classify } from "../src/ml/help";
import { load, wait } from "../src/ml/predict";
test("held out help phrases and range guards", () => {
  const sets = [
    [
      "how do I book a slot",
      "my queue position",
      "where is my payment",
      "please cancel booking",
      "email login help",
      "sms alerts please",
      "weather forecast",
    ],
    [
      "स्लॉट बुक कैसे करें",
      "कतार में स्थान बताएं",
      "भुगतान की स्थिति क्या है",
      "बुकिंग रद्द करें",
      "लॉग इन कैसे करें",
      "संदेश देखें",
      "बारिश",
    ],
    [
      "ಸ್ಲಾಟ್ ಬುಕ್ ಹೇಗೆ",
      "ಸರದಿ ಸ್ಥಾನ ಎಲ್ಲಿ",
      "ಪಾವತಿ ಸ್ಥಿತಿ ನೋಡಿ",
      "ಬುಕಿಂಗ್ ರದ್ದು ಮಾಡಿ",
      "ಲಾಗಿನ್ ಹೇಗೆ",
      "ಸಂದೇಶ ನೋಡಿ",
      "ಮಳೆ",
    ],
  ];
  for (const row of sets) {
    const labels = row.map(classify);
    console.log("help labels", labels.join(","));
    expect.soft(labels).toEqual([0, 1, 2, 3, 4, 5, -1]);
  }
  expect(wait({ ahead: 31, counters: 1, minutes: 160 })).toBeNull();
  expect(wait({ ahead: 2, counters: 0, minutes: null })).toBeNull();
  expect(wait({ ahead: 0, counters: 1, minutes: 0 })).toBe(0);
  const s = {
    starts_at: "2025-01-02T09:00:00+05:30",
    capacity: 20,
    remaining: 10,
    centre: "A",
    slot_id: "1",
    crop: "Rice",
  };
  expect(load(s, Date.parse("2025-01-01"))).toBeCloseTo(0.4875, 3);
  expect(load(s, Date.parse("2024-12-01"))).toBeNull();
});
test("offline guidance and confirmed email access", async ({ page }) => {
  await fakeAuth(page, true, true);
  await page.route("**/api/v1/centres", (r) => r.fulfill({ json: [] }));
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto("/");
  await page.locator(".help input").fill("Where is my payment?");
  await page.locator(".help button").click();
  await expect(page.locator(".help")).toContainText("receipt");
  const snap = async (name: string) => {
    if (process.env.AI_CAPTURE)
      await page
        .locator(".auth")
        .first()
        .screenshot({ path: process.env.AI_CAPTURE + "/" + name + ".png" });
  };
  await snap("assistant");
  await page.goto("/#operator");
  await page.locator(".methods button").last().click();
  await expect(page.getByText("Register with email")).toHaveCount(0);
  await page.goto("/#farmer");
  await page.locator(".methods button").last().click();
  await snap("email");
  await page.getByText("Register with email").click();
  await page.locator("[name=email]").fill("fixture@example.invalid");
  await page.locator("[name=password]").fill("fixture-only");
  await page.route(
    "**/auth/v1/signup**",
    (r) =>
      r.fulfill({
        status: 429,
        json: {
          code: "over_email_send_rate_limit",
          message: "email rate limit exceeded",
        },
      }),
    { times: 1 },
  );
  await page.getByText("Create account", { exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Confirmation email limit reached",
  );
  await page.getByText("Create account", { exact: true }).click();
  await expect(page.getByText(/Check your inbox/)).toBeVisible();
  await page.locator("[name=password]").fill("fixture-only");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.locator(".detail").first()).toBeVisible();
  await page.reload();
  await expect(page.locator(".detail").first()).toBeVisible();
});
