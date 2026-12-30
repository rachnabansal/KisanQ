import { test, expect } from "@playwright/test";
test("AI scenario shares counter settings and ranks slots", async ({
  page,
}) => {
  await page.goto("/demo/");
  const panel = page.locator(".detail").first();
  await expect(panel).toContainText("43 min predicted");
  await page.getByLabel("Active counters").press("ArrowRight");
  await page.getByRole("button", { name: "Farmer", exact: true }).click();
  await expect(panel).toContainText("21 min predicted");
  await expect(panel.locator("article").nth(1)).toContainText("Recommended");
  await page.locator(".help input").fill("check payment");
  await page.locator(".help button").click();
  await expect(page.locator(".help")).toContainText("receipt");
  await page.getByRole("button", { name: "Admin", exact: true }).click();
  await expect(page.locator("progress")).toHaveCount(4);
  await expect(panel).toContainText("Review counter staffing");
});
