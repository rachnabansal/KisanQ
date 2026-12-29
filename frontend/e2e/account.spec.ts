import { test, expect } from "@playwright/test";
import { fakeAuth, start, verify } from "./fixture";

test("Phone verification, registration, session and access boundaries", async ({
  page,
}) => {
  await fakeAuth(page);
  await page.route("**/api/v1/centres", (r) => r.fulfill({ json: [] }));
  const shot = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    if (process.env.CAPTURE)
      await page.screenshot({
        path: process.env.CAPTURE + "/auth-" + name + ".png",
        fullPage: true,
      });
  };
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#farmer");
  await expect(page.locator("input[type=tel]")).toBeVisible();
  await expect(page.locator(".detail")).toHaveCount(0);
  await shot("login");
  await start(page);
  await expect(page.getByText(/Resend code/)).toBeDisabled();
  await shot("verify");
  await verify(page);
  await expect(page.getByRole("alert")).toContainText("Invalid");
  await verify(page);
  await expect(page.getByText("Farmer registration")).toBeVisible();
  await page.locator("[name=full_name]").fill("Demo Farmer");
  await page.locator("[name=village]").fill("Demo Village");
  await shot("register");
  await page.getByText("Save profile").click();
  await page.getByText("Edit profile").click();
  await page.locator("[name=village]").fill("Sample Village");
  await page.getByText("Save profile").click();
  await expect(page.getByText(/Sample Village/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Sample Village/)).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 900 });
  await shot("profile");
  for (const role of ["operator", "admin"]) {
    await page.goto("/#" + role);
    await expect(page.getByText("Access restricted")).toBeVisible();
    await expect(page.locator(".detail")).toHaveCount(0);
  }
  await page.getByText("My workspace").click();
  await page.getByText("Sign out").click();
  await expect(page).toHaveURL(/#home$/);
  await page.goto("/#farmer");
  await expect(page.locator("input[type=tel]")).toBeVisible();
});
