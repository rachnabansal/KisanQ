import { expect, test } from "@playwright/test";
test("Static reviewer journey works without API, auth or shared state", async ({
  page,
  baseURL,
}) => {
  const blocked: string[] = [];
  await page.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (
      u.host !== new URL(baseURL!).host ||
      /^\/(api|demo-rpc)/.test(u.pathname)
    ) {
      blocked.push(u.pathname);
      return route.abort();
    }
    return route.continue();
  });
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const shot = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if (process.env.REVIEW_CAPTURE)
      await page.screenshot({
        path: process.env.REVIEW_CAPTURE + "/" + name + ".png",
        animations: "disabled",
      });
  };
  await page.setViewportSize({ width: 1280, height: 990 });
  await page.goto("/demo/");
  await expect(page.locator(".suggestion")).toContainText("14:00");
  await shot("farmer");
  await click("Book 14:00");
  await click("Operator");
  await page.getByLabel("Active counters").press("ArrowRight");
  await expect(page.locator(".explain")).toContainText("22 min shorter");
  await shot("operator");
  for (let n = 0; n < 6; n++) await click("Serve next person");
  await click("Call KQ-0027");
  await expect(page.locator(".sr-only[aria-live]")).toHaveText(
    "KQ-0027 called to counter 1",
  );
  await page.getByLabel("Measured weight").fill("448");
  await page.getByLabel("Quality grade").selectOption("Unfit");
  await page.getByLabel("Rejection reason").fill("Draft rejection");
  await page.getByLabel("Quality grade").selectOption("A");
  await page.getByLabel("Accepted weight").fill("440.50");
  await page.getByLabel("Rate (").fill("25.25");
  await click("Approve");
  await click("Confirm");
  await expect(page.locator(".record")).toContainText("Payment · Pending");
  await expect(page.locator(".record")).toContainText("11,122.63");
  await expect(page.locator(".record")).not.toContainText("Draft rejection");
  await click("Farmer");
  await expect(page.locator(".ticket")).toContainText("Proceed to counter 1");
  await page.locator(".bell").click();
  await expect(page.locator(".inbox")).toContainText(
    "Paddy inspection approved",
  );
  await click("Admin");
  await expect(page.locator(".kpis")).toContainText("58 / 80");
  await shot("admin");
  await page.getByLabel("Forecast centre").selectOption("Mandya");
  await expect(page.locator(".kpis")).toContainText("45 / 60");
  await page.setViewportSize({ width: 390, height: 910 });
  await shot("mobile");
  await click("Reset demo");
  await expect(page.locator(".suggestion")).toBeVisible();
  await expect(page.locator(".ticket")).toHaveCount(0);
  await click("Operator");
  await expect(page.getByLabel("Measured weight")).toBeVisible();
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 850 });
    for (const name of ["Operator", "Admin", "Farmer"]) {
      await click(name);
      await expect(page.locator(".ledger aside button").first()).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " " + width,
      ).toBeTruthy();
    }
  }
  await click("Book 14:00");
  await expect(page.locator(".ticket")).toContainText("KQ-0027");
  await page.reload();
  await expect(page.locator(".suggestion")).toContainText("14:00");
  await expect(page.locator(".ticket")).toHaveCount(0);
  expect(blocked).toEqual([]);
});
test("Static home links to the demo and resolves the public directory when the API fails", async ({
  page,
}) => {
  await page.route("**/api/v1/centres", (r) => r.fulfill({ status: 503 }));
  await page.route("**/rest/v1/procurement_centres**", (r) =>
    r.fulfill({
      json: [
        {
          id: "a",
          name: "Directory fixture",
          state: "Karnataka",
          district: "Mandya",
        },
      ],
    }),
  );
  await page.goto("/#centres");
  await expect(page.getByText("Directory fixture")).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: /Try interactive demo/ }).click();
  await expect(page.locator(".suggestion")).toBeVisible();
});

if (process.env.REVIEW_LIVE) {
  test("Public release loads centres from Render and links to the demo", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const response = page.waitForResponse(
      "https://kisanq-api.onrender.com/api/v1/centres",
      { timeout: 65000 },
    );
    await page.goto("/#centres");
    const result = await response;
    expect(result.status()).toBe(200);
    expect(result.headers()["access-control-allow-origin"]).toBe(
      "https://kisanq.pages.dev",
    );
    const centres = await result.json();
    expect(centres.length).toBeGreaterThan(0);
    await expect(page.getByText(centres[0].name, { exact: true }).first()).toBeVisible();
    await page.goto("/");
    await page.getByRole("link", { name: /Try interactive demo/ }).click();
    await expect(page.locator(".suggestion")).toBeVisible();
  });
}
