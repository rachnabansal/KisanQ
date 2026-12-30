begin;
alter table public.notifications add column read_at timestamptz,
 add column booking_id uuid references public.bookings,
 add column event text, add column counter text;
alter table public.profiles add column sms_enabled boolean not null default false;
-- No delivery credentials or phone numbers are copied into the inbox.
create table kisanq_private.sms_outbox (
 notification_id uuid primary key references public.notifications on delete cascade,
 state text not null default 'queued' check(state in ('queued','claimed','submitted','failed','skipped')),
 expires_at timestamptz not null, claimed_at timestamptz, provider_id text
);
alter table kisanq_private.sms_outbox enable row level security;
revoke all on kisanq_private.sms_outbox from public, anon, authenticated;
create index pending_sms on kisanq_private.sms_outbox(expires_at) where state='queued';
create unique index one_visit_reminder on public.notifications(booking_id) where event='reminder';

create function kisanq_private.notify_visit(p_booking uuid,p_event text,p_counter text default null)
returns void language plpgsql security definer set search_path='' as $$
declare visit record; body text; nid uuid; ttl interval:=interval '1 hour';
begin
 select b.farmer_id,p.sms_enabled,q.token,s.starts_at,c.name into strict visit
 from public.bookings b join public.profiles p on p.id=b.farmer_id
 join public.slots s on s.id=b.slot_id join public.procurement_centres c on c.id=s.centre_id
 join public.queue_tokens q on q.booking_id=b.id where b.id=p_booking;
 body:=case p_event
 when 'booked' then 'Booking confirmed for '||to_char(visit.starts_at at time zone 'Asia/Kolkata','DD Mon YYYY, HH24:MI')||' IST.'
 when 'reminder' then 'Visit reminder: '||to_char(visit.starts_at at time zone 'Asia/Kolkata','DD Mon, HH24:MI')||' IST. Bring your QR ticket.'
 when 'cancelled' then 'Booking cancelled. This token is no longer valid.'
 when 'waiting' then 'You are in the queue. Open your ticket to see your position.'
 when 'called' then 'Please go to counter '||p_counter||' now.'
 when 'missed' then 'Your turn was missed. Please see the operator to rejoin.'
 when 'processing' then 'Service has started at counter '||p_counter||'.'
 when 'completed' then 'Your queue visit is complete.'
 when 'approved' then 'Procurement approved. Your receipt is ready.'
 when 'rejected' then 'Procurement declined. Open your record for details.'
 when 'payment_processing' then 'Payment is being processed.'
 when 'payment_failed' then 'Payment failed. Please contact your centre.'
 when 'payment_paid' then 'Payment recorded as paid. Check your receipt for the reference.'
 end;
 if body is null then return; end if;
 if p_event in ('called','missed','waiting','processing') then ttl:=interval '5 minutes'; end if;
 insert into public.notifications(recipient_id,booking_id,event,channel,message,counter,sent_at)
 values(visit.farmer_id,p_booking,p_event,'app',body,p_counter,clock_timestamp())
 on conflict do nothing returning id into nid;
 if nid is not null and visit.sms_enabled and p_event not in ('processing','completed') then
  insert into kisanq_private.sms_outbox(notification_id,expires_at) values(nid,clock_timestamp()+ttl);
 end if;
end $$;

create function kisanq_private.on_visit_change() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_op='UPDATE' and new.status=old.status then return new; end if;
 if tg_table_name='queue_tokens' then
  perform kisanq_private.notify_visit(new.booking_id,new.status,new.counter);
 elsif tg_table_name='procurements' then
  perform kisanq_private.notify_visit(new.booking_id,new.status);
 else
  perform kisanq_private.notify_visit(new.booking_id,'payment_'||new.status);
 end if;
 return new;
end $$;
create trigger notify_queue after insert or update of status on public.queue_tokens
 for each row execute function kisanq_private.on_visit_change();
create trigger notify_decision after insert or update of status on public.procurements
 for each row execute function kisanq_private.on_visit_change();
create trigger notify_payment after insert or update of status on public.payments
 for each row execute function kisanq_private.on_visit_change();

create function public.inbox_snapshot() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('enabled',p.sms_enabled,
 'unread',(select count(*) from public.notifications where recipient_id=p.id and channel='app' and read_at is null),
 'items',coalesce((select jsonb_agg(x order by x.sent_at desc) from (
  select n.id,n.event,n.message,n.read_at,n.sent_at,n.counter,q.token::text,c.name as centre,s.starts_at
  from public.notifications n left join public.queue_tokens q on q.booking_id=n.booking_id
  left join public.bookings b on b.id=n.booking_id left join public.slots s on s.id=b.slot_id
  left join public.procurement_centres c on c.id=s.centre_id
  where n.recipient_id=p.id and n.channel='app' order by n.sent_at desc limit 100
 ) x),'[]'::jsonb))
 from public.profiles p where p.id=auth.uid()
$$;

create function public.read_alerts(p_id uuid default null) returns void
language sql security definer set search_path='' as $$
 update public.notifications set read_at=now() where recipient_id=auth.uid() and channel='app'
 and read_at is null and (p_id is null or id=p_id)
$$;

create function public.sms_preference(p_enabled boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 update public.profiles set sms_enabled=p_enabled where id=auth.uid() and role='farmer';
 if not found then raise exception 'Farmer profile required'; end if;
 if not p_enabled then
  update kisanq_private.sms_outbox o set state='skipped' from public.notifications n
  where n.id=o.notification_id and n.recipient_id=auth.uid() and o.state='queued';
 end if;
end $$;

create function public.visit_reminders() returns void language sql security definer set search_path='' as $$
 select kisanq_private.notify_visit(b.id,'reminder') from public.bookings b join public.slots s on s.id=b.slot_id
 join public.queue_tokens q on q.booking_id=b.id
 where b.cancelled_at is null and q.status='booked' and s.starts_at>now() and s.starts_at<=now()+interval '1 day'
 and b.created_at<=now()-interval '1 hour' and not exists(select from public.notifications n where n.booking_id=b.id and n.event='reminder')
$$;

-- A worker claims one message at a time. Never auto-retry an ambiguous submission.
create function public.claim_sms() returns jsonb language plpgsql security definer set search_path='' as $$
declare item record;
begin
 for item in
  select o.notification_id,o.expires_at,n.event,n.message,n.counter,n.sent_at,q.token,q.status,
  p.sms_enabled,u.phone,u.phone_confirmed_at,m.status as payment_status,s.starts_at
  from kisanq_private.sms_outbox o join public.notifications n on n.id=o.notification_id
  join public.profiles p on p.id=n.recipient_id join auth.users u on u.id=p.id
  join public.queue_tokens q on q.booking_id=n.booking_id
  join public.bookings b on b.id=n.booking_id join public.slots s on s.id=b.slot_id
  left join public.payments m on m.booking_id=b.id
  where o.state='queued' order by n.sent_at for update of o skip locked
 loop
  if item.expires_at<=now() or not item.sms_enabled or item.phone_confirmed_at is null or item.phone is null
    or (item.event in ('called','waiting','missed','booked') and item.status<>item.event)
    or (item.event='reminder' and (item.status<>'booked' or item.starts_at<=now()))
    or (item.event like 'payment_%' and item.event is distinct from 'payment_'||item.payment_status)
  then
   update kisanq_private.sms_outbox set state='skipped' where notification_id=item.notification_id;
  else
   update kisanq_private.sms_outbox set state='claimed',claimed_at=now() where notification_id=item.notification_id;
   return jsonb_build_object('id',item.notification_id,'phone',item.phone,'event',item.event,
    'token',item.token::text,'message',item.message,'counter',item.counter,'starts_at',item.starts_at);
  end if;
 end loop;
 return null;
end $$;

create function public.finish_sms(p_id uuid,p_provider_id text) returns void language sql security definer set search_path='' as $$
 update kisanq_private.sms_outbox set state=case when p_provider_id is null then 'failed' else 'submitted' end,
 provider_id=p_provider_id where notification_id=p_id and state='claimed'
$$;
revoke all on function kisanq_private.notify_visit(uuid,text,text),kisanq_private.on_visit_change() from public,anon,authenticated;
revoke all on function public.inbox_snapshot(),public.read_alerts(uuid),public.sms_preference(boolean) from public,anon;
grant execute on function public.inbox_snapshot(),public.read_alerts(uuid),public.sms_preference(boolean) to authenticated;
revoke all on function public.visit_reminders(),public.claim_sms(),public.finish_sms(uuid,text) from public,anon,authenticated;
grant execute on function public.visit_reminders(),public.claim_sms(),public.finish_sms(uuid,text) to service_role;
do $$ begin
 if exists(select from pg_publication where pubname='supabase_realtime') then
  alter publication supabase_realtime add table public.notifications;
 end if;
end $$;
commit;
