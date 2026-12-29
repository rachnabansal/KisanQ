-- Two one-hour windows each day for each demo centre and crop.
insert into public.slots(centre_id,crop_id,starts_at,ends_at,capacity)
select c.id,r.id,t,t+interval '1 hour',20
from public.procurement_centres c cross join public.crops r
cross join generate_series(1,7) as day_offset
cross join (values (0),(5)) as shift(hours)
cross join lateral (select ((now() at time zone 'Asia/Kolkata')::date + day_offset +
 case r.name when 'Paddy' then time '09:00' when 'Maize' then time '10:00' else time '11:00' end
 + shift.hours*interval '1 hour') at time zone 'Asia/Kolkata' as t) times
where c.code in ('DEMO-MYS','DEMO-MAN') and r.name in ('Paddy','Maize','Ragi')
on conflict do nothing;
