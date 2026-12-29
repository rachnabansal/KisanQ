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
  await expect(page.locator(".place")).toContainText("Mandya");
  await page.getByRole("button", { name: /Queue/ }).first().click();
  await expect(page.locator(".detail")).toContainText("Farmers ahead 2");
  await capture("farmer");
  await page.locator(".detail button").click();
  await expect(page.locator(".detail")).toContainText("crop acceptance");
  setRole("operator");
  await page.locator(".tabs a").nth(1).click();
  await page.locator(".detail button").click();
  await expect(page.locator(".grid3")).toContainText("KQ–019");
  await page.setViewportSize({ width: 1280, height: 920 });
  await capture("operator");
  setRole("admin");
  await page.locator(".tabs a").last().click();
  await expect(page.locator("progress")).toHaveCount(2);
  await capture("admin");
  for (const width of [320, 390, 810, 1050, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const lang of ["0", "1", "2"]) {
      await page.locator("select").selectOption(lang);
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
