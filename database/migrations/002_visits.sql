begin;

create function public.slot_options()
returns table(slot_id uuid, centre_id uuid, centre text, crop text,
 starts_at timestamptz, ends_at timestamptz, capacity int, remaining int, mine boolean)
language sql stable security definer set search_path='' as $$
 select s.id,c.id,c.name,r.name,s.starts_at,s.ends_at,s.capacity,
 greatest(0,s.capacity-count(b.id)::int),coalesce(bool_or(b.farmer_id=auth.uid()),false)
 from public.slots s join public.procurement_centres c on c.id=s.centre_id
 join public.crops r on r.id=s.crop_id
 left join public.bookings b on b.slot_id=s.id and b.cancelled_at is null
 where s.is_open and c.active and s.starts_at>now() and auth.uid() is not null
 group by s.id,c.id,r.id order by s.starts_at,c.name
$$;

create function public.my_tickets()
returns table(booking_id uuid,slot_id uuid,centre_id uuid,centre text,crop text,
 starts_at timestamptz,ends_at timestamptz,quantity_kg numeric,token text,status text)
language sql stable security definer set search_path='' as $$
 select b.id,s.id,c.id,c.name,r.name,s.starts_at,s.ends_at,b.quantity_kg,q.token::text,q.status
 from public.bookings b join public.slots s on s.id=b.slot_id
 join public.procurement_centres c on c.id=s.centre_id join public.crops r on r.id=s.crop_id
 join public.queue_tokens q on q.booking_id=b.id
 where b.farmer_id=auth.uid() and b.cancelled_at is null
 order by s.starts_at desc
$$;

-- A null target explicitly cancels. Any failure rolls the entire statement back.
create function public.change_visit(p_booking uuid,p_target uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare original record; replacement uuid;
begin
 select s.crop_id,s.centre_id,b.quantity_kg into original from public.bookings b
 join public.slots s on s.id=b.slot_id join public.queue_tokens q on q.booking_id=b.id
 where b.id=p_booking and b.farmer_id=auth.uid() and b.cancelled_at is null
 and q.status='booked' and s.starts_at>clock_timestamp() for update of b,q;
 if not found then raise exception 'Visit cannot be changed'; end if;
 if p_target is not null then
   if not exists(select from public.slots where id=p_target
     and centre_id=original.centre_id and crop_id=original.crop_id)
     then raise exception 'Incompatible slot'; end if;
   replacement:=public.book_slot(p_target,original.quantity_kg);
 end if;
 update public.bookings set cancelled_at=now() where id=p_booking;
 update public.queue_tokens set status='cancelled' where booking_id=p_booking;
 return replacement;
end $$;

revoke all on function public.slot_options(),public.my_tickets(),public.change_visit(uuid,uuid) from public,anon;
grant execute on function public.slot_options(),public.my_tickets(),public.change_visit(uuid,uuid) to authenticated;
commit;
