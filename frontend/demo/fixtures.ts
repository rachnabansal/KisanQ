import { total, type Role, type Row } from "../src/Ledger";
import type { Alert } from "../src/Inbox";

// Only fictional data. Each document owns its copy, discarded on reset.
export function reviewerData() {
  const now = () => new Date().toISOString();
  const rows: Row[] = [450, 300, 200, 500, 320, 250].map((declared, i) => {
    const approved = [1, 3, 4].includes(i),
      paid = i === 3,
      rejected = i === 5;
    const centre_id = i < 3 ? "Mandya" : "Mysuru";
    return {
      id: String(i),
      token: String(21 + i),
      declared,
      centre_id,
      centre: centre_id + " Demo Centre",
      crop: ["Paddy", "Maize", "Ragi"][i % 3],
      scheduled: now(),
      status: approved ? "approved" : rejected ? "rejected" : "inspecting",
      measured: approved ? 300 : rejected ? 250 : null,
      accepted: approved ? 290 : null,
      grade: approved ? "A" : rejected ? "Unfit" : null,
      rate: approved ? 24 : null,
      amount: approved ? 6960 : null,
      reason: rejected ? "Excess moisture" : null,
      decided: approved || rejected ? now() : null,
      payment: paid
        ? "paid"
        : i === 1
          ? "processing"
          : approved
            ? "pending"
            : null,
      reference: paid ? "SAMPLE-1024" : null,
      paid_at: paid ? now() : null,
      updated: now(),
    };
  });
  const items: Alert[] = [];
  function alert(row: Row, event: string, message: string) {
    items.unshift({
      id: String(items.length),
      event,
      message,
      token: row.token,
      centre: row.centre,
      read_at: null,
      sent_at: now(),
      starts_at: row.scheduled,
      counter: "1",
    });
  }
  alert(rows[3], "payment_paid", "Sample payment recorded for Paddy.");
  alert(rows[1], "payment_processing", "Maize payment is being processed.");
  alert(rows[0], "completed", "Your Paddy visit is ready for inspection.");
  let enabled = false;
  return async (role: Role, name: string, a: Record<string, unknown>) => {
    const visible = rows.filter(
      (r) => role !== "operator" || r.centre_id === "Mandya",
    );
    if (name === "procurement_report")
      return { data: structuredClone(visible) };
    if (role === "farmer") {
      if (name === "inbox_snapshot")
        return {
          data: structuredClone({
            items,
            enabled,
            unread: items.filter((i) => !i.read_at).length,
          }),
        };
      if (name === "sms_preference") {
        enabled = !!a.p_enabled;
        return {};
      }
      if (name === "read_alerts") {
        for (const i of items)
          if (!a.p_id || i.id === a.p_id) i.read_at = now();
        return {};
      }
      return { error: true };
    }
    const row = visible.find((r) => r.id === a.p_id),
      status = String(a.p_status);
    if (!row) return { error: true };
    if (
      name === "decide_procurement" &&
      role === "operator" &&
      row.status === "inspecting" &&
      ["approved", "rejected"].includes(status)
    ) {
      const ok = status === "approved";
      if (ok && Number(a.p_accepted) > Number(a.p_measured))
        return { error: true };
      Object.assign(row, {
        status,
        measured: a.p_measured,
        accepted: a.p_accepted,
        grade: a.p_grade,
        rate: a.p_rate,
        reason: ok ? null : a.p_reason,
        amount: ok ? total(String(a.p_accepted), String(a.p_rate)) : null,
        decided: now(),
        payment: ok ? "pending" : null,
        updated: now(),
      });
      alert(row, status, row.crop + " inspection " + status + ".");
      return {};
    }
    if (
      name === "record_payment" &&
      row.status === "approved" &&
      row.payment !== "paid" &&
      (row.payment === "processing"
        ? ["paid", "failed"].includes(status)
        : status === "processing")
    ) {
      if (
        status === "paid" &&
        (!a.p_reference || rows.some((r) => r.reference === a.p_reference))
      )
        return { error: true };
      Object.assign(row, {
        payment: status,
        reference: a.p_reference,
        paid_at: status === "paid" ? now() : null,
        updated: now(),
      });
      alert(
        row,
        "payment_" + status,
        row.crop + " payment marked " + status + ".",
      );
      return {};
    }
    return { error: true };
  };
}
