begin;
create extension if not exists pg_cron;
create extension if not exists pg_net;
create table walklog_private.sender (id boolean primary key default true check(id), token text not null default gen_random_uuid()::text, keys jsonb);
insert into walklog_private.sender default values;
create table walklog_private.reminders(
 account uuid primary key references walklog_private.members(account) on delete cascade,
 sub jsonb, zone text not null, times text[] not null, lang int not null, sent timestamp);
alter table walklog_private.sender enable row level security;
alter table walklog_private.reminders enable row level security;
revoke all on walklog_private.sender,walklog_private.reminders from public,anon,authenticated;
create function public.walk_plan(plan jsonb default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); slots text[]; s jsonb:=nullif(plan->'sub','null'::jsonb); z text:=plan->>'zone';
begin
 if not exists(select from walklog_private.members where account=u) then raise exception 'membership required'; end if;
 if plan is not null then
 select array_agg(distinct v order by v) into slots from jsonb_array_elements_text(plan->'times') v;
 if coalesce(cardinality(slots),0) not between 1 and 8 or exists(select from unnest(slots) t where t is null or t !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$') or not exists(select from pg_catalog.pg_timezone_names where name=z) or (plan->>'lang')::int not between 0 and 4 then raise exception 'invalid schedule'; end if;
 if s is not null and (length(s::text)>4096 or coalesce(s->>'endpoint','') !~ '^https://(web[.]push[.]apple[.]com|fcm[.]googleapis[.]com)/[a-zA-Z0-9_:/=-]+$' or coalesce(s#>>'{keys,p256dh}','') !~ '^[a-zA-Z0-9_-]{87}={0,1}$' or coalesce(s#>>'{keys,auth}','') !~ '^[a-zA-Z0-9_-]{22}={0,2}$') then raise exception 'invalid device'; end if;
 insert into walklog_private.reminders(account,sub,zone,times,lang) values(u,s,z,slots,(plan->>'lang')::int)
 on conflict(account) do update set sub=excluded.sub,zone=excluded.zone,times=excluded.times,lang=excluded.lang;
 end if;
 return jsonb_build_object('publicKey',(select keys->>'publicKey' from walklog_private.sender),'plan',(select jsonb_build_object('times',times,'enabled',sub is not null,'zone',zone) from walklog_private.reminders where account=u));
end $$;
revoke all on function public.walk_plan(jsonb) from public,anon;
grant execute on function public.walk_plan(jsonb) to authenticated;
create function walklog_private.tick() returns void language plpgsql security definer set search_path='' as $$
begin
 if exists(select from walklog_private.sender where keys is null) or exists(select from walklog_private.reminders where sub is not null and to_char(now() at time zone zone,'HH24:MI')=any(times)) then
 perform net.http_post(url:='https://dhrvsnwcfhocrybxjljq.supabase.co/functions/v1/walk-reminders',headers:=jsonb_build_object('Content-Type','application/json','x-walk-token',(select token from walklog_private.sender)),body:='{}'::jsonb,timeout_milliseconds:=30000);
 end if;
end $$;
revoke all on function walklog_private.tick() from public,anon,authenticated;
commit;
select cron.schedule('walklog-daily-reminders','* * * * *','select walklog_private.tick()');
