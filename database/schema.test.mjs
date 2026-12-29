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
  await file('migrations/002_visits.sql')
  await file('seeds/week.sql')
  await file('seeds/week.sql')
  assert.equal((await sql('select * from slots')).length,84)
  const slot = slots[0].id
  const [a,b,op] = await sql('insert into auth.users select gen_random_uuid() from generate_series(1,3) returning id')
  await db.exec(`update slots set capacity=2;
   insert into profiles(id,full_name,role,centre_id) values ('${op.id}','Operator','operator','${slots[0].centre_id}');
   set role anon`)
  assert.equal((await sql('select * from procurement_centres')).length,2)
  await assert.rejects(sql('select * from profiles'),/permission denied/)
  const book = () => sql(`select book_slot('${slot}',100) as id`)
  await assert.rejects(book(),/permission denied/)
  await assert.rejects(sql('select * from slot_options()'),/permission denied/)
  for(const user of [a,b]){
   await login(user.id)
   await sql("insert into profiles(id,full_name) values(auth.uid(),'Demo')")
  }
  await login(a.id)
  await assert.rejects(sql("update profiles set role='admin'"),/permission denied/)
  const [{id}] = await book()
  const options=await sql("select * from slot_options()")
  assert.equal(options.find(o=>o.mine).remaining,1)
  const target=options.find(o=>!o.mine && o.centre_id===slots[0].centre_id && o.crop===options.find(x=>x.mine).crop).slot_id
  await login(b.id)
  assert.equal((await sql('select * from my_tickets()')).length,0)
  await assert.rejects(sql(`select change_visit('${id}',null)`),/cannot be changed/)
  const [{bid}]=await sql(`select book_slot('${target}',55) bid`)
  await db.exec(`reset role; update slots set capacity=1 where id='${slot}'`)
  await login(b.id)
  await assert.rejects(sql(`select change_visit('${bid}','${slot}')`),/Slot full/)
  assert.equal((await sql('select * from my_tickets()'))[0].booking_id,bid)
  await db.exec(`reset role; update slots set capacity=2`)
  await login(b.id)
  const [{moved}]=await sql(`select change_visit('${bid}','${slot}') moved`)
  assert.equal((await sql('select * from my_tickets()'))[0].booking_id,moved)
  await sql(`select change_visit('${moved}',null)`)
  assert.equal((await sql('select * from my_tickets()')).length,0)
  await login(a.id)
  await assert.rejects(book(),/duplicate key/)
  await db.exec(`reset role;
   insert into procurements(booking_id,status,accepted_kg,rate_inr_per_kg) values('${id}','approved',90,25);
   insert into payments(booking_id) values('${id}');`)
  await login(b.id)
  for(const table of ['queue_tokens','queue_history','bookings','payments','procurements'])
   assert.equal((await sql('select * from '+table)).filter(row=>(row.booking_id??row.id)===id).length,0)
  await book()
  await login(a.id)
  assert.equal((await sql('select * from queue_history')).length,1)
  assert.equal(Number((await sql('select total_inr from procurements'))[0].total_inr),2250)
  await db.exec(`reset role; update slots set capacity=1;
   update bookings set cancelled_at=now() where farmer_id='${b.id}'`)
  await login(b.id)
  await assert.rejects(book(),/Slot full/)
  await login(op.id)
  assert.equal((await sql('select * from bookings')).length,4)
  await db.exec(`reset role; update profiles set centre_id=(select id from procurement_centres where id<>'${slots[0].centre_id}') where role='operator'`)
  await login(op.id)
  assert.equal((await sql('select * from bookings')).length,0)
 } finally { await db.close() }
})
