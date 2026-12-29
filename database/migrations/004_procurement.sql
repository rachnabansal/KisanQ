begin;
alter table public.procurements
 add column measured_kg numeric(12,2),
 add column rejection_reason text,
 add column decided_at timestamptz,
 add column decided_by uuid references public.profiles;
alter table public.payments add column updated_at timestamptz not null default now(),
 add column updated_by uuid references public.profiles;

-- Roles and centre membership are read from profiles, never client parameters.
create function public.procurement_report() returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',b.id,'token',q.token::text,'centre',c.name,'centre_id',c.id,'crop',r.name,
  'scheduled',s.starts_at,'declared',b.quantity_kg,'status',coalesce(p.status,'inspecting'),
  'measured',p.measured_kg,'accepted',p.accepted_kg,'grade',p.grade,
  'rate',p.rate_inr_per_kg,'amount',p.total_inr,'reason',p.rejection_reason,
  'decided',p.decided_at,'payment',m.status,'reference',m.transaction_ref,
  'paid_at',m.paid_at,'updated',m.updated_at
 ) order by s.starts_at desc,q.token desc),'[]'::jsonb)
 from public.bookings b join public.queue_tokens q on q.booking_id=b.id
 join public.slots s on s.id=b.slot_id join public.procurement_centres c on c.id=s.centre_id
 join public.crops r on r.id=s.crop_id
 left join public.procurements p on p.booking_id=b.id
 left join public.payments m on m.booking_id=b.id
 join public.profiles actor on actor.id=auth.uid()
 where b.cancelled_at is null and (q.status in ('processing','completed') or p.booking_id is not null)
 and (actor.role='admin' or (actor.role='operator' and actor.centre_id=c.id)
 or (actor.role='farmer' and b.farmer_id=actor.id))
$$;

create function public.decide_procurement(p_id uuid,p_status text,p_measured numeric,p_grade text,
 p_accepted numeric default null,p_rate numeric default null,p_reason text default null)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.queue_tokens q join public.bookings b on b.id=q.booking_id
 join public.slots s on s.id=b.slot_id join public.profiles actor on actor.centre_id=s.centre_id
 where b.id=p_id and actor.id=auth.uid() and actor.role='operator'
 and q.status in ('processing','completed') and b.cancelled_at is null for update of q;
 if not found then raise exception 'Visit unavailable'; end if;
 if p_status is null or p_status not in ('approved','rejected') or p_grade is null or p_grade not in ('A','B','C','Unfit')
 or p_measured is null or not(p_measured>0 and p_measured<10000000000 and p_measured=round(p_measured,2))
 then raise exception 'Invalid inspection'; end if;
 if p_status='approved' then
  if p_grade='Unfit' or p_accepted is null or p_rate is null or not (
   p_accepted>0 and p_accepted<=p_measured and p_accepted=round(p_accepted,2)
   and p_rate>0 and p_rate<100000000 and p_rate=round(p_rate,2) and round(p_rate*p_accepted,2)>0)
  then raise exception 'Invalid approval'; end if;
  p_reason:=null;
 else
  p_reason:=btrim(p_reason);
  if p_reason is null or length(p_reason) not between 1 and 300 then raise exception 'Reason required'; end if;
  p_accepted:=null; p_rate:=null;
 end if;
 insert into public.procurements(booking_id,status,measured_kg,grade,accepted_kg,rate_inr_per_kg,rejection_reason,decided_at,decided_by)
 values(p_id,p_status,p_measured,p_grade,p_accepted,p_rate,p_reason,now(),auth.uid())
 on conflict(booking_id) do update set status=excluded.status,measured_kg=excluded.measured_kg,
 grade=excluded.grade,accepted_kg=excluded.accepted_kg,rate_inr_per_kg=excluded.rate_inr_per_kg,
 rejection_reason=excluded.rejection_reason,decided_at=excluded.decided_at,decided_by=excluded.decided_by
 where procurements.status='inspecting';
 if not found then raise exception 'Decision already recorded'; end if;
 if p_status='approved' then
  insert into public.payments(booking_id,updated_by) values(p_id,auth.uid());
 end if;
end $$;

create function public.record_payment(p_id uuid,p_status text,p_reference text default null)
returns void language plpgsql security definer set search_path='' as $$
begin
 if p_status='paid' and (p_reference is null or length(btrim(p_reference)) not between 1 and 100)
 then raise exception 'Reference required'; end if;
 update public.payments m set status=p_status,updated_at=now(),updated_by=auth.uid(),
 transaction_ref=case when p_status='paid' then btrim(p_reference) end,
 paid_at=case when p_status='paid' then now() end
 from public.procurements p join public.bookings b on b.id=p.booking_id join public.slots s on s.id=b.slot_id
 where m.booking_id=p_id and p.booking_id=p_id and p.status='approved'
 and kisanq_private.staff_at(s.centre_id)
 and ((m.status in ('pending','failed') and p_status='processing') or (m.status='processing' and p_status in ('paid','failed')));
 if not found then raise exception 'Payment change unavailable'; end if;
end $$;

revoke all on function public.procurement_report(),public.decide_procurement(uuid,text,numeric,text,numeric,numeric,text),public.record_payment(uuid,text,text) from public,anon;
grant execute on function public.procurement_report(),public.decide_procurement(uuid,text,numeric,text,numeric,numeric,text),public.record_payment(uuid,text,text) to authenticated;
commit;
