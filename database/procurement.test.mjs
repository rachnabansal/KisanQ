import { test } from "node:test";
import assert from "node:assert/strict";
import { createPreview } from "./preview.mjs";
test("Inspection ownership, rounding, finality, payment retry and centre isolation", async () => {
  const { db, ids, rpc } = await createPreview();
  try {
    const list = (role) => rpc(role, "procurement_report");
    const approve = (role, fields = {}) =>
      rpc(role, "decide_procurement", {
        p_id: ids[0],
        p_status: "approved",
        p_grade: "B",
        p_measured: 450,
        p_accepted: 440.5,
        p_rate: 25.25,
        ...fields,
      });
    const pay = (role, status, ref) =>
      rpc(role, "record_payment", {
        p_id: ids[0],
        p_status: status,
        p_reference: ref,
      });
    assert.equal((await list("admin")).length, 6);
    assert.equal((await list("operator")).length, 3);
    assert.equal((await list("visitor")).length, 0);
    for (const role of ["farmer", "other", "admin"])
      await assert.rejects(approve(role), /Visit unavailable/);
    await assert.rejects(
      approve("operator", { p_accepted: 451 }),
      /Invalid approval/,
    );
    await assert.rejects(
      approve("operator", { p_rate: 0 }),
      /Invalid approval/,
    );
    await assert.rejects(
      approve("operator", { p_status: "rejected" }),
      /Reason required/,
    );
    await approve("operator");
    await assert.rejects(approve("operator"), /already recorded/);
    const receipt = async () =>
      (await list("farmer")).find((r) => r.id === ids[0]);
    assert.equal((await receipt()).amount, 11122.63);
    assert.equal((await receipt()).payment, "pending");
    for (const role of ["farmer", "other"])
      await assert.rejects(pay(role, "processing"), /unavailable/);
    await assert.rejects(pay("admin", "paid", "EARLY"), /unavailable/);
    await pay("operator", "processing");
    await pay("admin", "failed");
    await pay("admin", "processing");
    await assert.rejects(pay("operator", "paid", " "), /Reference required/);
    await assert.rejects(pay("admin", "paid", "SAMPLE-1024"), /unique/);
    await pay("admin", "paid", "DEMO-2");
    await assert.rejects(pay("operator", "processing"), /unavailable/);
    assert.equal((await receipt()).reference, "DEMO-2");
    assert.ok((await receipt()).paid_at);
    await approve("operator", {
      p_id: ids[2],
      p_status: "rejected",
      p_reason: "Not accepted",
    });
    assert.equal(
      (await list("farmer")).find((r) => r.id === ids[2]).payment,
      null,
    );
    await db.exec("set role anon");
    await assert.rejects(
      db.query("select procurement_report()"),
      /permission denied/,
    );
  } finally {
    await db.close();
  }
});
