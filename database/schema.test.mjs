import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import assert from 'node:assert/strict'

test('KisanQ migration, permissions and bookings', async () => {
 const db = new PGlite()
 const sql = async q => (await db.query(q)).rows
 const file = async path => db.exec(await readFile(path,'utf8'))
 const login = id => db.exec("reset role; set role authenticated; set app.uid='"+id+"'")
 try {
  await db.exec(`create role anon; create role authenticated;
   create schema auth;
   create table auth.users(id uuid primary key default gen_random_uuid());
   create function auth.uid() returns uuid language sql as
   $$ select current_setting('app.uid',true)::uuid $$;
   grant usage on schema auth to authenticated;
   create publication supabase_realtime;`)
  await file('migrations/001_kisanq.sql')
  await file('seeds/demo.sql')
  await file('seeds/demo.sql')
  const slots = await sql('select * from slots')
  assert.equal(slots.length,6)
  const slot = slots[0].id
  const [a,b,op] = await sql('insert into auth.users select gen_random_uuid() from generate_series(1,3) returning id')
  await db.exec(`update slots set capacity=2;
   insert into profiles(id,full_name,role,centre_id) values ('${op.id}','Operator','operator','${slots[0].centre_id}');
   set role anon`)
  assert.equal((await sql('select * from procurement_centres')).length,2)
  await assert.rejects(sql('select * from profiles'),/permission denied/)
  const book = () => sql(`select book_slot('${slot}',100) as id`)
  await assert.rejects(book(),/permission denied/)
  for(const user of [a,b]){
   await login(user.id)
   await sql("insert into profiles(id,full_name) values(auth.uid(),'Demo')")
  }
  await login(a.id)
  await assert.rejects(sql("update profiles set role='admin'"),/permission denied/)
  const [{id}] = await book()
  await assert.rejects(book(),/duplicate key/)
  await db.exec(`reset role;
   insert into procurements(booking_id,status,accepted_kg,rate_inr_per_kg) values('${id}','approved',90,25);
   insert into payments(booking_id) values('${id}');`)
  await login(b.id)
  for(const table of ['queue_tokens','queue_history','bookings','payments','procurements'])
   assert.equal((await sql('select * from '+table)).length,0)
  await book()
  await login(a.id)
  assert.equal((await sql('select * from queue_history')).length,1)
  assert.equal(Number((await sql('select total_inr from procurements'))[0].total_inr),2250)
  await db.exec(`reset role; update slots set capacity=1;
   update bookings set cancelled_at=now() where farmer_id='${b.id}'`)
  await login(b.id)
  await assert.rejects(book(),/Slot full/)
  await login(op.id)
  assert.equal((await sql('select * from bookings')).length,2)
  await db.exec(`reset role; update profiles set centre_id=(select id from procurement_centres where id<>'${slots[0].centre_id}') where role='operator'`)
  await login(op.id)
  assert.equal((await sql('select * from bookings')).length,0)
 } finally { await db.close() }
})
