begin;
create schema if not exists walklog_private;
revoke all on schema walklog_private from public,anon,authenticated;
create table walklog_private.logs(
 id uuid primary key default gen_random_uuid(), rev bigint not null default 1,
 body jsonb not null default '{"dog":"Bonnie","people":["Anna","Max"],"walks":[]}',
 invite bytea unique, expires timestamptz
);
create table walklog_private.members(
 account uuid primary key references auth.users(id) on delete cascade,
 household uuid not null references walklog_private.logs(id) on delete cascade,
 slot int not null check(slot in (0,1)),unique(household,slot)
);
alter table walklog_private.logs enable row level security;
alter table walklog_private.members enable row level security;
create function public.walklog_sync(action text, version bigint default null, payload jsonb default null, invitation text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); h uuid; seat int; code text; doc walklog_private.logs%rowtype;
begin
 if u is null then raise exception 'login required';end if;
 select household,slot into h,seat from walklog_private.members where account=u;
 if h is null then
  if action='create' then
   insert into walklog_private.logs default values returning id into h;
   seat:=0;
  elsif action='join' then
   update walklog_private.logs set invite=null,expires=null
    where invite=sha256(convert_to(invitation,'UTF8')) and expires>clock_timestamp() returning id into h;
   if h is null then raise exception 'invalid invitation';end if;
   seat:=1;
  else return jsonb_build_object('unpaired',true);
  end if;
  insert into walklog_private.members values(u,h,seat);
 elsif action in ('create','join') then raise exception 'already linked';
 end if;
 select * into doc from walklog_private.logs where id=h for update;
 if action='invite' or action='revoke' then
  if seat<>0 then raise exception 'owner required';end if;
  if action='revoke' then
   delete from walklog_private.members where household=h and slot=1;
   update walklog_private.logs set invite=null,expires=null where id=h;
  else
   if exists(select 1 from walklog_private.members where household=h and slot=1) then raise exception 'full';end if;
   code:=replace(gen_random_uuid()::text,'-','');
   update walklog_private.logs set invite=sha256(convert_to(code,'UTF8')),expires=now()+interval '15 minutes' where id=h;
   return jsonb_build_object('code',code);
  end if;
 elsif action='save' then
  if not exists(select 1 from walklog_private.members where household=h and account=u) then raise exception 'unlinked';end if;
  if version is distinct from doc.rev then return jsonb_build_object('conflict',true);end if;
  if payload is null or octet_length(payload::text)>500000 or
     jsonb_typeof(payload->'walks') is distinct from 'array' or
     jsonb_typeof(payload->'people') is distinct from 'array' or
     jsonb_array_length(payload->'people')<>2 or
     jsonb_typeof(payload->'dog') is distinct from 'string' or
     jsonb_typeof(payload->'people'->0) is distinct from 'string' or
     jsonb_typeof(payload->'people'->1) is distinct from 'string' or
     (payload?'active' and jsonb_typeof(payload->'active')<>'object')
  then raise exception 'invalid log';end if;
  if exists(select from jsonb_array_elements((payload->'walks') || coalesce(payload->'active','[]'::jsonb)) w
   where jsonb_typeof(w->'id') is distinct from 'string' or jsonb_typeof(w->'start') is distinct from 'number'
   or jsonb_typeof(w->'end') is distinct from 'number' or jsonb_typeof(w->'note') is distinct from 'string'
   or jsonb_typeof(w->'who') is distinct from 'string') then raise exception 'invalid walk';end if;
  update walklog_private.logs set body=payload,rev=rev+1 where id=h returning * into doc;
 end if;
 if not exists(select 1 from walklog_private.members where household=h and account=u) then return jsonb_build_object('unpaired',true);end if;
 return jsonb_build_object('slot',seat,'paired',exists(select 1 from walklog_private.members where household=h and slot=1),
 'rev',doc.rev,'body',case when action='read' and doc.rev=version then null else doc.body end);
end;$$;
revoke all on function public.walklog_sync(text,bigint,jsonb,text) from public,anon;
grant execute on function public.walklog_sync(text,bigint,jsonb,text) to authenticated;
commit;
