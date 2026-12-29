begin;

create table public.procurement_centres (
 id uuid primary key default gen_random_uuid(),
 code text unique not null, name text not null, district text not null,
 state text not null, active boolean not null default true
);
create table public.crops (
 id uuid primary key default gen_random_uuid(), name text unique not null
);
create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 full_name text not null check (length(trim(full_name)) > 0),
 village text, language text not null default 'en',
 role text not null default 'farmer' check (role in ('farmer','operator','admin')),
 centre_id uuid references public.procurement_centres,
 check ((role='operator') = (centre_id is not null))
);
create table public.slots (
 id uuid primary key default gen_random_uuid(),
 centre_id uuid not null references public.procurement_centres,
 crop_id uuid not null references public.crops,
 starts_at timestamptz not null, ends_at timestamptz not null,
 capacity integer not null check (capacity > 0),
 is_open boolean not null default true,
 check (ends_at > starts_at), unique(centre_id,crop_id,starts_at)
);
create table public.bookings (
 id uuid primary key default gen_random_uuid(),
 farmer_id uuid not null references public.profiles,
 slot_id uuid not null references public.slots,
 quantity_kg numeric(12,2) not null check (quantity_kg > 0 and quantity_kg < 'Infinity'),
 created_at timestamptz not null default now(), cancelled_at timestamptz
);
create unique index one_active_booking on public.bookings(slot_id, farmer_id) where cancelled_at is null;
create index farmer_bookings on public.bookings(farmer_id);
create table public.queue_tokens (
 booking_id uuid primary key references public.bookings,
 token bigint generated always as identity unique,
 status text not null default 'booked' check(status in ('booked','waiting','called','processing','missed','completed','cancelled')),
 checked_in_at timestamptz, counter text
);
create table public.queue_history (
 id bigint generated always as identity primary key,
 booking_id uuid not null references public.queue_tokens(booking_id),
 status text not null, recorded_at timestamptz not null default now()
);
create index queue_events on public.queue_history(booking_id,recorded_at);
create table public.procurements (
 booking_id uuid primary key references public.queue_tokens(booking_id),
 status text not null check(status in ('inspecting','approved','rejected')),
 grade text, accepted_kg numeric(12,2), rate_inr_per_kg numeric(10,2),
 total_inr numeric generated always as (round(accepted_kg * rate_inr_per_kg,2)) stored,
 check (status <> 'approved' or (accepted_kg is not null and rate_inr_per_kg is not null)),
 check (accepted_kg > 0 and accepted_kg < 'Infinity' and rate_inr_per_kg > 0 and rate_inr_per_kg < 'Infinity')
);
create table public.payments (
 booking_id uuid primary key references public.procurements(booking_id),
 status text not null default 'pending' check(status in ('pending','processing','paid','failed')),
 transaction_ref text unique, paid_at timestamptz,
 check (status <> 'paid' or (transaction_ref is not null and paid_at is not null))
);
create table public.notifications (
 id uuid primary key default gen_random_uuid(),
 recipient_id uuid not null references public.profiles,
 channel text not null check(channel in ('sms','push','app')),
 message text not null, created_at timestamptz not null default now(), sent_at timestamptz
);
create index recipient_messages on public.notifications(recipient_id,created_at);

create schema kisanq_private;
revoke all on schema kisanq_private from public;
grant usage on schema kisanq_private to authenticated;

create function kisanq_private.staff_at(target uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from public.profiles where id=auth.uid()
   and (role='admin' or (role='operator' and centre_id=target)))
$$;
revoke all on function kisanq_private.staff_at(uuid) from public, anon;
grant execute on function kisanq_private.staff_at(uuid) to authenticated;

do $$
declare t text;
begin
 foreach t in array array['procurement_centres','crops','slots','profiles','bookings',
 'queue_tokens','queue_history','procurements','payments','notifications'] loop
   execute format('alter table public.%I enable row level security',t);
   execute format('revoke all on public.%I from public, anon, authenticated',t);
   execute format('grant select on public.%I to authenticated',t);
 end loop;
 foreach t in array array['queue_tokens','queue_history','procurements','payments'] loop
   execute format('create policy related_booking on public.%I for select to authenticated
      using (exists(select from public.bookings b where b.id=booking_id))',t);
 end loop;
end $$;
grant select on public.procurement_centres, public.crops to anon;
create policy directory on public.procurement_centres for select to anon,authenticated using(active);
create policy catalogue on public.crops for select to anon,authenticated using(true);
create policy schedules on public.slots for select to authenticated using(
 (is_open and exists(select from public.procurement_centres c where c.id=centre_id))
 or kisanq_private.staff_at(centre_id));
create policy own_profile on public.profiles for select to authenticated using(id=auth.uid() or kisanq_private.staff_at(null));
grant insert(id,full_name,village,language), update(full_name,village,language) on public.profiles to authenticated;
create policy register on public.profiles for insert to authenticated with check(id=auth.uid() and role='farmer');
create policy edit_profile on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy booking_access on public.bookings for select to authenticated using(
 farmer_id=auth.uid() or exists(select from public.slots s where s.id=slot_id and kisanq_private.staff_at(s.centre_id)));
create policy inbox on public.notifications for select to authenticated using(recipient_id=auth.uid());

create function kisanq_private.record_status() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' or old.status is distinct from new.status then
   insert into public.queue_history(booking_id,status) values(new.booking_id,new.status);
 end if;
 return new;
end $$;
revoke all on function kisanq_private.record_status() from public,anon,authenticated;
create trigger track_queue after insert or update of status on public.queue_tokens
 for each row execute function kisanq_private.record_status();

create function public.book_slot(p_slot uuid, p_quantity_kg numeric) returns uuid
language plpgsql security definer set search_path='' as $$
declare available integer; result uuid;
begin
 if not exists(select from public.profiles where id=auth.uid() and role='farmer') then
   raise exception 'Farmer profile required';
 end if;
 select s.capacity into available from public.slots s join public.procurement_centres c on c.id=s.centre_id
 where s.id=p_slot and s.is_open and c.active and s.starts_at>clock_timestamp() for update of s;
 if not found then raise exception 'Slot unavailable'; end if;
 if (select count(*) from public.bookings where slot_id=p_slot and cancelled_at is null)>=available then
   raise exception 'Slot full';
 end if;
 insert into public.bookings(farmer_id,slot_id,quantity_kg) values(auth.uid(),p_slot,p_quantity_kg) returning id into result;
 insert into public.queue_tokens(booking_id) values(result);
 return result;
end $$;
revoke all on function public.book_slot(uuid,numeric) from public,anon;
grant execute on function public.book_slot(uuid,numeric) to authenticated;
do $$ begin
 if exists(select from pg_publication where pubname='supabase_realtime') then
   alter publication supabase_realtime add table public.queue_tokens, public.payments, public.procurements;
 end if;
end $$;
commit;
