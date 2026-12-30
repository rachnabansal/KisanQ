import { test } from "node:test";
import assert from "node:assert/strict";
import { createPreview } from "./preview.mjs";

test("Private alerts, reminders, consent and service-only SMS claim", async () => {
  const { db, rpc, ids } = await createPreview();
  const sql = async (text) => (await db.query(text)).rows;
  const inbox = () => rpc("farmer", "inbox_snapshot");
  try {
    const initial = await inbox();
    assert.equal(initial.enabled, false);
    assert.ok(initial.items.some((x) => x.event === "payment_paid"));
    assert.equal((await rpc("visitor", "inbox_snapshot")).unread, 0);
    await rpc("visitor", "read_alerts", { p_id: initial.items[0].id });
    assert.equal((await inbox()).unread, initial.unread);
    await rpc("farmer", "read_alerts");
    assert.equal((await inbox()).unread, 0);
    assert.equal(
      (await sql("select * from kisanq_private.sms_outbox")).length,
      0,
    );
    await db.exec("set role authenticated");
    await assert.rejects(sql("select claim_sms()"), /permission denied/);
    await db.exec("reset role");
    await rpc("farmer", "sms_preference", { p_enabled: true });
    await db.exec(
      "update auth.users set phone='test',phone_confirmed_at=now()",
    );
    const mark = async (status) =>
      rpc("operator", "record_payment", { p_id: ids[1], p_status: status });
    await mark("failed");
    await rpc("farmer", "sms_preference", { p_enabled: false });
    await rpc("farmer", "sms_preference", { p_enabled: true });
    await mark("processing");
    await db.exec("set role service_role");
    const claim = async () => (await sql("select claim_sms() item"))[0].item;
    const one = await claim();
    assert.equal(one.event, "payment_processing");
    assert.equal(await claim(), null);
    await sql("select finish_sms('" + one.id + "','synthetic')");
    await db.exec("reset role");
    assert.equal(
      (
        await sql(
          "select state from kisanq_private.sms_outbox where notification_id='" +
            one.id +
            "'",
        )
      )[0].state,
      "submitted",
    );
    await db.exec(`update queue_tokens set status='booked' where booking_id='${ids[0]}';
 update bookings set created_at=now()-interval '2 hours' where id='${ids[0]}';
 update slots set starts_at=now()+interval '3 hours',ends_at=now()+interval '4 hours' where id=(select slot_id from bookings where id='${ids[0]}');
 select visit_reminders(); select visit_reminders();
 update queue_tokens set status='waiting' where booking_id='${ids[0]}';
 update queue_tokens set status='called',counter='2' where booking_id='${ids[0]}'`);
    assert.equal(
      (await inbox()).items.filter((v) => v.event === "reminder").length,
      1,
    );
    assert.equal((await claim()).counter, "2");
    assert.equal(await claim(), null);
  } finally {
    await db.close();
  }
});
