begin;
insert into public.procurement_centres(code,name,district,state) values
 ('DEMO-MYS','Mysuru Demo Centre','Mysuru','Karnataka'),
 ('DEMO-MAN','Mandya Demo Centre','Mandya','Karnataka')
on conflict(code) do nothing;
insert into public.crops(name) values ('Paddy'),('Maize'),('Ragi') on conflict(name) do nothing;
insert into public.slots(centre_id,crop_id,starts_at,ends_at,capacity)
select c.id,r.id,t,t+interval '1 hour',20
from public.procurement_centres c cross join public.crops r
cross join lateral (select ((now() at time zone 'Asia/Kolkata')::date + 1 +
 case r.name when 'Paddy' then time '09:00' when 'Maize' then time '10:00' else time '11:00' end)
 at time zone 'Asia/Kolkata' as t) times
where c.code in ('DEMO-MYS','DEMO-MAN') and r.name in ('Paddy','Maize','Ragi')
on conflict do nothing;
commit;
