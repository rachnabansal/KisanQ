import { test, expect } from "@playwright/test";
import { fakeAuth, start, verify } from "./fixture";
test("Recommend, book, restore, change and cancel a visit", async ({
  page,
}) => {
  await fakeAuth(page, true);
  await page.route("**/api/v1/centres", (r) => r.fulfill({ json: [] }));
  await page.clock.setFixedTime(new Date("2030-01-11T00:00:00Z"));
  const slots = [3, 17, 0].map((remaining, i) => ({
    centre_id: "demo",
    centre: "Mandya Demo Centre",
    crop: "Paddy",
    capacity: 20,
    remaining,
    slot_id: String(i),
    starts_at: "2030-01-15T" + ["09", "14", "16"][i] + ":00:00+05:30",
    ends_at: "2030-01-15T" + ["10", "15", "17"][i] + ":00:00+05:30",
  }));
  let id: string | null = null;
  let serial = 23;
  let conflict = true;
  await page.route("**/rest/v1/rpc/*", (r) => {
    const name = r.request().url().split("/").pop();
    const params = r.request().postDataJSON();
    if (name === "slot_options")
      return r.fulfill({
        json: slots.map((s) => ({ ...s, mine: s.slot_id === id })),
      });
    if (name === "my_tickets")
      return r.fulfill({
        json:
          id === null
            ? []
            : [
                {
                  ...slots[+id],
                  booking_id: "00000000-0000-4000-8000-0000000000" + serial,
                  status: "booked",
                  token: String(serial),
                  quantity_kg: 450,
                },
              ],
      });
    if (name === "book_slot") {
      expect(params.p_quantity_kg).toBe(450);
      if (conflict) {
        conflict = false;
        return r.fulfill({
          status: 400,
          json: { message: "Slot full", code: "P0001" },
        });
      }
      id = params.p_slot;
    } else if (name === "change_visit") {
      id = params.p_target;
      serial++;
    } else return r.abort();
    return r.fulfill({
      contentType: "application/json",
      body: JSON.stringify(
        id === null ? null : "00000000-0000-4000-8000-0000000000" + serial,
      ),
    });
  });
  const shot = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (process.env.VISITS)
      await page.screenshot({
        path: process.env.VISITS + "/" + name + ".png",
        fullPage: true,
        animations: "disabled",
      });
  };
  await page.setViewportSize({ width: 1280, height: 920 });
  await page.goto("/#farmer");
  await start(page);
  await verify(page);
  await page.getByRole("spinbutton").fill("450");
  await expect(page.locator(".window").last()).toBeDisabled();
  const recommended = page.getByRole("button", { name: /Recommended/ });
  await expect(recommended).toContainText("14:00");
  await expect(recommended).toContainText("Synthetic forecast");
  if (process.env.AI_CAPTURE)
    await recommended
      .locator("..")
      .screenshot({ path: process.env.AI_CAPTURE + "/slots.png" });
  await recommended.click();
  await shot("slots");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Review booking");
  await click("Confirm booking");
  await expect(page.getByRole("alert")).toContainText("just filled");
  await recommended.click();
  await page.setViewportSize({ width: 390, height: 844 });
  await click("Review booking");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await shot("review");
  await click("Confirm booking");
  await expect(page.locator(".pass")).toContainText("KQ-0023");
  await expect(page.locator(".pass svg title")).toHaveText("KisanQ QR");
  await shot("ticket");
  await page.reload();
  await page.locator(".ticketlink").click();
  await click("Reschedule");
  await page.locator(".window").first().click();
  await click("Review booking");
  await click("Reschedule");
  await expect(page.locator(".pass")).toContainText("KQ-0024");
  await click("Cancel booking");
  await shot("cancel");
  await click("Cancel booking");
  await expect(page.getByText("Booking cancelled")).toBeVisible();
  await expect(page.locator(".ticketlink")).toHaveCount(0);
});
