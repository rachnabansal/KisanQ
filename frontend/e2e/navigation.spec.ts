import { fakeAuth, start, verify } from "./fixture";
import { test, expect } from "@playwright/test";

test("Navigation and demo workflows", async ({ page }) => {
  const setRole = await fakeAuth(page, true);
  await page.route("**/api/v1/centres", (route) =>
    route.fulfill({
      json: ["Mandya", "Mysuru"].map((district) => ({
        district,
        name: district + " Demo Centre",
        state: "Karnataka",
        id: district,
      })),
    }),
  );
  const capture = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    if (process.env.CAPTURE)
      await page.screenshot({
        path: process.env.CAPTURE + "/" + name + ".png",
        fullPage: true,
        animations: "disabled",
      });
  };
  const fits = async () =>
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Less waiting");
  await capture("home");
  await page.setViewportSize({ width: 390, height: 844 });
  await capture("mobile");
  await page.getByLabel("Menu").click();
  await page.getByText("Centres", { exact: true }).click();
  await page.getByRole("searchbox").fill("mand");
  await expect(page.locator("main .role")).toHaveCount(1);
  await page.locator("main .role").click();
  await start(page);
  await verify(page);
  await expect(page.locator(".visits")).toBeVisible();
  await page.route("**/rest/v1/rpc/queue_board", (r) =>
    r.fulfill({
      status: 404,
      json: { code: "PGRST202", message: "Missing function" },
    }),
  );
  await page.getByRole("button", { name: "Procurement & payments" }).click();
  await expect(page.locator(".ledger")).toContainText("No matching visits");
  setRole("operator");
  await page.locator(".tabs a").nth(1).click();
  await expect(page.locator(".queue")).toContainText("Queue setup pending");

  await page.setViewportSize({ width: 1280, height: 920 });
  await capture("operator");
  await page.route("**/rest/v1/rpc/slot_options", (r) =>
    r.fulfill({
      json: [0, 14].map((remaining, i) => ({
        slot_id: String(i),
        centre: ["Mandya", "Mysuru"][i],
        crop: "Paddy",
        capacity: 20,
        remaining,
        starts_at: new Date(Date.now() + 86400000).toISOString(),
      })),
    }),
  );
  setRole("admin");
  await page.locator(".tabs a").last().click();
  await expect(page.locator("progress")).toHaveCount(2);
  if (process.env.AI_CAPTURE)
    await page
      .locator(".detail:has(progress)")
      .screenshot({ path: process.env.AI_CAPTURE + "/forecast.png" });
  await capture("admin");
  for (const width of [320, 390, 810, 1050, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const lang of ["0", "1", "2"]) {
      await page.locator("header select").selectOption(lang);
      for (const name of [
        "home",
        "centres",
        "guide",
        "farmer",
        "operator",
        "admin",
      ]) {
        setRole(name);
        await page.goto("/#" + name);
        if (["farmer", "admin", "operator"].includes(name))
          await expect(page.locator(".detail")).toBeVisible();
        await expect(
          page.locator("a[aria-current=page]").last(),
        ).toHaveAttribute("href", "#" + name);
        await fits();
      }
    }
  }
});
