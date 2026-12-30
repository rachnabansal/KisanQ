import { test, expect } from "@playwright/test";
test("Farmer inbox filters, read state and opt-in on local SQL", async ({
  page,
}) => {
  await page.goto("/demo/");
  await page.getByRole("button", { name: "Farmer", exact: true }).click();
  const inbox = page.locator(".alerts");
  await inbox.locator(".bell").click();
  const count = inbox.locator(".bell span");
  await expect(inbox.locator("article").first()).toBeVisible();
  const before = Number(await count.textContent());
  expect(before).toBeGreaterThan(2);
  const shot = async (name: string, width: number) => {
    await page.setViewportSize({ width, height: width > 600 ? 920 : 844 });
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (process.env.NOTICES)
      await inbox
        .locator(".inbox")
        .screenshot({
          path: process.env.NOTICES + "/" + name + ".png",
          animations: "disabled",
        });
  };
  await expect(inbox.getByRole("switch")).not.toBeChecked();
  await shot("inbox", 1280);
  await inbox
    .getByRole("button", { name: "Mark read", exact: true })
    .first()
    .click();
  await expect(count).toHaveText(String(before - 1));
  await inbox.getByRole("switch").click();
  await expect(inbox.getByRole("switch")).toBeChecked();
  await inbox.getByText("Unread only").click();
  await shot("mobile", 390);
  await inbox.getByText("Mark all as read").click();
  await expect(count).toHaveText("0");
  await expect(inbox.getByText("No updates here.")).toBeVisible();
  await shot("read", 390);
  await inbox.getByRole("switch").click();
  await expect(inbox.getByRole("switch")).not.toBeChecked();
  await page.reload();
  await page.getByRole("button", { name: "Farmer", exact: true }).click();
  await expect(count).toHaveText("0");
});
