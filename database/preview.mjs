// Local fixtures only. No Supabase connection or service credentials.
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";

export async function createPreview() {
  const db = new PGlite();
  await db.exec(`create role service_role; create role anon; create role authenticated;
 create schema auth;
 create table auth.users(phone text,phone_confirmed_at timestamptz,id uuid primary key default gen_random_uuid());
 create function auth.uid() returns uuid language sql as $$ select current_setting('app.uid',true)::uuid $$;
 grant usage on schema auth to authenticated;`);
  for (const file of [
    "migrations/001_kisanq.sql",
    "migrations/002_visits.sql",
    "migrations/003_queue.sql",
    "migrations/004_procurement.sql",
    "migrations/005_notifications.sql",
    "seeds/demo.sql",
  ]) {
    await db.exec(await readFile(new URL(file, import.meta.url), "utf8"));
  }
  const people = {};
  for (const role of ["farmer", "operator", "admin", "other", "visitor"]) {
    const id = (
      await db.query("insert into auth.users default values returning id")
    ).rows[0].id;
    people[role] = id;
    const centre =
      role === "operator" ? "DEMO-MAN" : role === "other" ? "DEMO-MYS" : null;
    await db.query(
      "insert into profiles(id,full_name,role,centre_id) values ($1,$2,$3,(select id from procurement_centres where code=$4))",
      [
        id,
        "Demo " + role,
        centre ? "operator" : role === "admin" ? "admin" : "farmer",
        centre,
      ],
    );
  }
  await db.exec(`update slots set starts_at=starts_at-interval '1 day',ends_at=ends_at-interval '1 day';
 alter table queue_tokens alter column token restart with 21;`);
  const ids = [];
  for (const [i, crop] of [
    "Paddy",
    "Maize",
    "Ragi",
    "Paddy",
    "Maize",
    "Ragi",
  ].entries()) {
    const b = await db.query(
      `insert into bookings(farmer_id,slot_id,quantity_kg)
   select $1,s.id,$2 from slots s join crops r on r.id=s.crop_id join procurement_centres c on c.id=s.centre_id
   where r.name=$3 and c.code=$4 returning id`,
      [
        people.farmer,
        [450, 300, 200, 500, 320, 250][i],
        crop,
        i < 3 ? "DEMO-MAN" : "DEMO-MYS",
      ],
    );
    ids.push(b.rows[0].id);
    await db.query(
      "insert into queue_tokens(booking_id,status) values($1,'completed')",
      [ids[i]],
    );
  }
  const statements = {
    inbox_snapshot: ["select public.inbox_snapshot() result", []],
    read_alerts: ["select public.read_alerts($1) result", ["p_id"]],
    sms_preference: ["select public.sms_preference($1) result", ["p_enabled"]],
    procurement_report: ["select public.procurement_report() result", []],
    decide_procurement: [
      "select public.decide_procurement($1,$2,$3,$4,$5,$6,$7) result",
      [
        "p_id",
        "p_status",
        "p_measured",
        "p_grade",
        "p_accepted",
        "p_rate",
        "p_reason",
      ],
    ],
    record_payment: [
      "select public.record_payment($1,$2,$3) result",
      ["p_id", "p_status", "p_reference"],
    ],
  };
  async function rpc(role, name, args = {}) {
    if (!Object.hasOwn(people, role) || !Object.hasOwn(statements, name))
      throw Error("Unknown action");
    const [sql, keys] = statements[name];
    return db.transaction(async (tx) => {
      await tx.exec("set local role authenticated");
      await tx.query("select set_config('app.uid',$1,true)", [people[role]]);
      return (
        await tx.query(
          sql,
          keys.map((k) => args[k] ?? null),
        )
      ).rows[0].result;
    });
  }
  for (const i of [1, 3, 4]) {
    await rpc(i === 1 ? "operator" : "other", "decide_procurement", {
      p_id: ids[i],
      p_status: "approved",
      p_measured: 300,
      p_grade: "A",
      p_accepted: 290,
      p_rate: 24,
    });
    if (i !== 4)
      await rpc("admin", "record_payment", {
        p_id: ids[i],
        p_status: "processing",
      });
  }
  await rpc("admin", "record_payment", {
    p_id: ids[3],
    p_status: "paid",
    p_reference: "SAMPLE-1024",
  });
  await rpc("other", "decide_procurement", {
    p_id: ids[5],
    p_status: "rejected",
    p_grade: "Unfit",
    p_measured: 250,
    p_reason: "Moisture above sample limit",
  });
  return { db, ids, rpc };
}
