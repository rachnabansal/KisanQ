begin;

-- Only centre-level invalidation and capacity are published, never the roster.
create table public.queue_state (
 centre_id uuid primary key references public.procurement_centres,
 counters integer not null default 1 check(counters between 0 and 12),
 revision bigint not null default 0
);
alter table public.queue_state enable row level security;
revoke all on public.queue_state from public,anon,authenticated;
grant select on public.queue_state to authenticated;
create policy participant on public.queue_state for select to authenticated using (
 kisanq_private.staff_at(centre_id) or exists (
  select from public.bookings b join public.slots s on s.id=b.slot_id
  where b.farmer_id=auth.uid() and b.cancelled_at is null and s.centre_id=queue_state.centre_id
 ));
insert into public.queue_state(centre_id) select id from public.procurement_centres;
do $$ begin
 if exists(select from pg_publication where pubname='supabase_realtime') then
  alter publication supabase_realtime add table public.queue_state;
 end if;
end $$;

create index queue_order on public.queue_tokens(checked_in_at,token) where status='waiting';

create function public.queue_board(p_booking uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
 cid uuid; mine public.queue_tokens; n int; ahead int; serving int; roster jsonb;
begin
 if p_booking is null then
  select centre_id into cid from public.profiles where id=auth.uid() and role='operator';
 else
  select s.centre_id into cid from public.bookings b join public.slots s on s.id=b.slot_id
  where b.id=p_booking and b.farmer_id=auth.uid() and b.cancelled_at is null;
  select * into mine from public.queue_tokens where booking_id=p_booking;
 end if;
 if cid is null then raise exception 'Access denied'; end if;
 select counters into n from public.queue_state where centre_id=cid;
 n:=coalesce(n,1);
 if p_booking is not null then
  select count(*) filter(where q.status='waiting' and (q.checked_in_at,q.token)<(mine.checked_in_at,mine.token)),
         count(*) filter(where q.status in ('called','processing')) into ahead,serving
  from public.queue_tokens q join public.bookings b on b.id=q.booking_id join public.slots s on s.id=b.slot_id
  where s.centre_id=cid and b.cancelled_at is null and q.status in ('waiting','called','processing');
  return jsonb_build_object('centre_id',cid,'counters',n,'status',mine.status,'counter',mine.counter,
   'ahead',case when mine.status='waiting' then ahead end,
   'minutes',case when mine.status='waiting' and n>0 then ((ahead+serving)/n)*5 end);
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('token',q.token::text,'status',q.status,'counter',q.counter,
 'crop',r.name,'time',q.checked_in_at) order by q.checked_in_at,q.token),'[]'::jsonb)
 into roster from public.queue_tokens q join public.bookings b on b.id=q.booking_id
 join public.slots s on s.id=b.slot_id join public.crops r on r.id=s.crop_id
 where s.centre_id=cid and b.cancelled_at is null and q.status in ('waiting','called','processing','missed');
 return jsonb_build_object('centre_id',cid,'centre',(select name from public.procurement_centres where id=cid),
 'counters',n,'rows',roster);
end $$;

create function public.queue_action(p_action text,p_ref text default null,p_counter integer default null)
returns text language plpgsql security definer set search_path='' as $$
declare cid uuid; n integer; item public.queue_tokens; next_state text;
begin
 select centre_id into cid from public.profiles where id=auth.uid() and role='operator';
 if cid is null then raise exception 'Operator required'; end if;
 insert into public.queue_state(centre_id) values(cid) on conflict do nothing;
 -- Serialize all dispatches for this centre, including counter changes.
 update public.queue_state set revision=revision+1 where centre_id=cid returning counters into n;
 if p_action='capacity' then
  if p_counter is null or p_counter not between 0 and 12 or exists(
    select from public.queue_tokens q join public.bookings b on b.id=q.booking_id join public.slots s on s.id=b.slot_id
    where s.centre_id=cid and q.status in ('called','processing') and q.counter::int>p_counter)
   then raise exception 'Counter unavailable'; end if;
  update public.queue_state set counters=p_counter where centre_id=cid;
  return 'updated';
 end if;
 if p_action='call' then
  if p_counter is null or p_counter not between 1 and n or exists(
   select from public.queue_tokens q join public.bookings b on b.id=q.booking_id join public.slots s on s.id=b.slot_id
   where s.centre_id=cid and q.status in ('called','processing') and q.counter=p_counter::text)
   then raise exception 'Counter unavailable'; end if;
  select q.* into item from public.queue_tokens q join public.bookings b on b.id=q.booking_id
  join public.slots s on s.id=b.slot_id where s.centre_id=cid and b.cancelled_at is null and q.status='waiting'
  order by q.checked_in_at,q.token limit 1 for update of q;
  if not found then raise exception 'Queue empty'; end if;
  next_state:='called';
 else
  select q.* into item from public.queue_tokens q join public.bookings b on b.id=q.booking_id
  join public.slots s on s.id=b.slot_id
  where s.centre_id=cid and b.cancelled_at is null
    and (q.token::text=p_ref or 'kisanq:visit:'||q.booking_id::text=p_ref)
    and (p_action<>'checkin' or (s.starts_at at time zone 'Asia/Kolkata')::date=(now() at time zone 'Asia/Kolkata')::date)
  for update of b,q;
  if not found then raise exception 'Token unavailable'; end if;
  next_state:=case
   when p_action='checkin' and item.status='booked' then 'waiting'
   when p_action='start' and item.status='called' then 'processing'
   when p_action='complete' and item.status='processing' then 'completed'
   when p_action='miss' and item.status='called' then 'missed'
   when p_action='requeue' and item.status='missed' then 'waiting' end;
  if next_state is null then raise exception 'Invalid transition'; end if;
 end if;
 update public.queue_tokens set status=next_state,
 checked_in_at=case when next_state='waiting' then clock_timestamp() else checked_in_at end,
 counter=case when next_state='called' then p_counter::text when next_state='processing' then counter end
 where booking_id=item.booking_id;
 return item.token::text;
end $$;
revoke all on function public.queue_board(uuid),public.queue_action(text,text,integer) from public,anon;
grant execute on function public.queue_board(uuid),public.queue_action(text,text,integer) to authenticated;
commit;
