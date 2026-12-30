import { test, expect } from "@playwright/test";
import { fakeAuth, start, verify } from "./fixture";

test("Farmer position and operator dispatch with a synthetic camera", async ({
  page,
}) => {
  let push: () => void = () => {
    throw Error("Subscription missing");
  };
  await page.routeWebSocket("**/realtime/v1/websocket**", (ws) =>
    ws.onMessage((raw) => {
      const message = JSON.parse(String(raw));
      const array = Array.isArray(message);
      const [join, ref, topic, event, payload] = array
        ? message
        : [
            message.join_ref,
            message.ref,
            message.topic,
            message.event,
            message.payload,
          ];
      if (event !== "phx_join") return;
      const send = (kind: string, body: unknown, key: string | null) =>
        ws.send(
          JSON.stringify(
            array
              ? [join, key, topic, kind, body]
              : { join_ref: join, ref: key, topic, event: kind, payload: body },
          ),
        );
      const config = payload.config.postgres_changes[0];
      if (config.table === "notifications") {
        send(
          "phx_reply",
          {
            status: "ok",
            response: { postgres_changes: [{ ...config, id: 9 }] },
          },
          ref,
        );
        return;
      }
      expect(config.filter).toBe("centre_id=eq.mandya");
      send(
        "phx_reply",
        {
          status: "ok",
          response: { postgres_changes: [{ ...config, id: 7 }] },
        },
        ref,
      );
      push = () => {
        send(
          "postgres_changes",
          {
            ids: [7],
            data: {
              type: "UPDATE",
              schema: "public",
              table: "queue_state",
              columns: [],
              record: { centre_id: "mandya", revision: 2 },
              old_record: {},
            },
          },
          null,
        );
      };
    }),
  );
  const role = await fakeAuth(page, true);
  const booking = "00000000-0000-4000-8000-000000000025";
  const ticket = {
    booking_id: booking,
    centre_id: "mandya",
    centre: "Mandya Demo Centre",
    crop: "Paddy",
    quantity_kg: 450,
    starts_at: "2026-01-01T09:00:00+05:30",
    ends_at: "2026-01-01T10:00:00+05:30",
    token: "25",
    status: "waiting",
  };
  const entry = (
    token: string,
    status: string,
    counter: string | null = null,
  ) => ({ token, status, counter, crop: "Paddy" });
  const rows = [
    entry("21", "processing", "1"),
    entry("22", "waiting"),
    entry("23", "waiting"),
    entry("24", "missed"),
  ];
  let counters = 1,
    called = false;
  await page.route("**/api/v1/centres", (r) => r.fulfill({ json: [] }));
  await page.route("**/rest/v1/rpc/*", (r) => {
    const body = r.request().postDataJSON();
    if (r.request().url().endsWith("my_tickets"))
      return r.fulfill({ json: [ticket] });
    if (r.request().url().endsWith("queue_board")) {
      const board = { centre_id: "mandya", centre: ticket.centre, counters };
      return r.fulfill({
        json: body.p_booking
          ? {
              ...board,
              status: called ? "called" : "waiting",
              ahead: 2,
              minutes: 15,
              counter: called ? "1" : null,
            }
          : { ...board, rows },
      });
    }
    if (r.request().url().endsWith("queue_action")) {
      const { p_action: a, p_counter: n, p_ref: id } = body;
      let item = rows.find((x) => x.token === id);
      if (a === "capacity") counters = n;
      if (a === "checkin") {
        expect(id).toBe("kisanq:visit:" + booking);
        item = entry("25", "waiting");
        rows.push(item);
      }
      if (a === "call") {
        item = rows.find((x) => x.status === "waiting")!;
        item.counter = String(n);
        item.status = "called";
      }
      if (a === "miss") {
        item!.status = "missed";
        item!.counter = null;
      }
      if (a === "start") item!.status = "processing";
      if (a === "complete") rows.splice(rows.indexOf(item!), 1);
      if (a === "requeue") {
        rows.splice(rows.indexOf(item!), 1);
        item!.status = "waiting";
        rows.push(item!);
      }
      return r.fulfill({ json: item?.token ?? "updated" });
    }
    return r.fulfill({ json: [] });
  });
  const shot = async (name: string) => {
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (process.env.QUEUE)
      await page.screenshot({
        path: process.env.QUEUE + "/" + name + ".png",
        fullPage: true,
      });
  };
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#farmer");
  await start(page);
  await verify(page);
  await page.locator(".ticketlink").click();
  await expect(page.locator(".position")).toContainText("15 min");
  await expect(page.locator(".position")).toContainText(
    "Synthetic forecast · 16 min",
  );
  if (process.env.AI_CAPTURE)
    await page
      .locator(".position")
      .screenshot({ path: process.env.AI_CAPTURE + "/wait.png" });
  await expect(page.getByText("Live updates")).toBeVisible();
  await shot("waiting");
  const qr = await page.locator(".pass > svg").screenshot();
  called = true;
  push();
  await expect(page.locator(".position")).toContainText("go to counter 1");
  await shot("called");
  role("operator");
  await page.goto("/#operator");
  await expect(page.locator(".queue aside")).toContainText("KQ-0022");
  await page.evaluate(async (data) => {
    const img = new Image();
    img.src = "data:image/png;base64," + data;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 420;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, 420, 420);
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
      value: async () => {
        const stream = canvas.captureStream(8);
        const timer = setInterval(() => {
          if (!stream.active) clearInterval(timer);
          else ctx.drawImage(img, 0, 0, 420, 420);
        }, 100);
        return stream;
      },
    });
  }, qr.toString("base64"));
  await click("Scan QR");
  await expect(
    page.locator("video,.queue [role=alert],input[readonly]").first(),
  ).toBeVisible();
  await expect(page.getByLabel("Token number")).toHaveValue("QR scanned");
  await click("Check in");
  await expect(page.locator("aside")).toContainText("KQ-0025");
  await click("Add counter");
  await expect(page.locator("article")).toContainText("Counter 2");
  await shot("mobile");
  await click("Call next token");
  await expect(page.locator("article")).toContainText("KQ-0022");
  await page.setViewportSize({ width: 1280, height: 900 });
  await shot("desk");
  await click("Mark missed");
  await click("Rejoin queue");
  await click("Call next token");
  await click("Start service");
  await expect(page.getByText("Complete service")).toHaveCount(2);
  await click("Complete service");
  await expect(page.getByText("Complete service")).toHaveCount(1);
});
