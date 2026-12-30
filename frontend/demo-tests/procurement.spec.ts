import { test, expect } from "@playwright/test";
test("Inspection, receipt, staff reconciliation and farmer history with local PostgreSQL", async ({
  page,
}) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const shot = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (process.env.RECEIPTS)
      await page.screenshot({
        path: process.env.RECEIPTS + "/" + name + ".png",
        fullPage: true,
      });
  };
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/demo/");
  await expect(page.locator("aside button")).toHaveCount(3);
  await page.locator("aside button").filter({ hasText: "KQ-0021" }).click();
  await page.getByLabel("Measured weight").fill("448");
  await page.getByLabel("Accepted weight").fill("440.50");
  await page.getByLabel("Rate (").fill("25.25");
  await expect(page.locator(".amount")).toContainText("11,122.63");
  await shot("inspection");
  await click("Approve");
  await click("Confirm");
  await expect(page.locator(".ledger article")).toContainText("Payment · Pending");
  await click("Mark processing");
  await click("Confirm");
  await expect(page.locator(".ledger article")).toContainText("Payment · Processing");
  await click("Record payment");
  await page.getByLabel("Transaction reference").fill("DEMO-REF-021");
  await shot("payment");
  await click("Confirm");
  await expect(page.locator(".ledger article")).toContainText("Payment · Paid");
  await click("Farmer");
  await page.locator("aside button").filter({ hasText: "KQ-0021" }).click();
  await expect(page.locator(".ledger article")).toContainText("DEMO-REF-021");
  await expect(page.getByText("Record payment")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('aside button[aria-pressed="true"]')).toBeInViewport({ratio:0.95});
  await shot("receipt");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("aside")).toBeHidden();
  await expect(page.locator(".record")).toBeVisible();
  await page.emulateMedia({ media: "screen" });
  await click("Operator");
  await page.locator("aside button").filter({ hasText: "KQ-0023" }).click();
  await page.getByLabel("Measured weight").fill("200");
  await page.getByLabel("Quality grade").selectOption("Unfit");
  await page.getByLabel("Rejection reason").fill("Excess moisture");
  await click("Reject");
  await click("Confirm");
  await expect(page.locator(".ledger article")).toContainText("Excess moisture");
  await expect(page.locator(".ledger article .print")).toHaveCount(0);
  await click("Admin");
  await expect(page.locator("aside button")).toHaveCount(6);
  await page.setViewportSize({ width: 1280, height: 920 });
  await page.getByLabel("Status").selectOption("approved");
  await expect(page.locator("aside button")).toHaveCount(4);
  await shot("report");
  await page
    .getByLabel("All centres")
    .selectOption({ label: "Mandya Demo Centre" });
  await expect(page.locator("aside button")).toHaveCount(2);
});
