-- 81~90: 차단, 도배 제한, 맵 공개 전 승인, 학급 규칙 동의, 지운 맵 되살리기
create table if not exists public.sablox_safety (id int primary key check (id = 1), map_review boolean not null default false, rules text not null default '', rules_ver int not null default 0);
insert into public.sablox_safety (id) values (1) on conflict do nothing;
create table if not exists public.sablox_rule_agree (user_id uuid primary key references auth.users(id) on delete cascade, ver int not null, agreed_at timestamptz not null default now());
create table if not exists public.sablox_blocks (user_id uuid not null references auth.users(id) on delete cascade, blocked_id uuid not null references auth.users(id) on delete cascade, primary key (user_id, blocked_id));
create table if not exists public.sablox_trash (id bigint generated always as identity primary key, owner uuid not null references auth.users(id) on delete cascade, title text not null, payload jsonb not null, deleted_at timestamptz not null default now());
alter table public.sablox_safety enable row level security;
alter table public.sablox_rule_agree enable row level security;
alter table public.sablox_blocks enable row level security;
alter table public.sablox_trash enable row level security;
alter table public.maps add column if not exists approved boolean not null default true;

create or replace function public._blocked(a uuid, b uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from sablox_blocks x where (x.user_id = a and x.blocked_id = b) or (x.user_id = b and x.blocked_id = a)) $$;
revoke all on function public._blocked(uuid, uuid) from public, anon, authenticated;

create or replace function public.block_set(p_id uuid, p_username text, p_on boolean) returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); him uuid;
begin
  if me is null then return 'login'; end if;
  select id into him from profiles where id = p_id or (p_id is null and username = btrim(p_username)) limit 1;
  if him is null then return 'none'; end if;
  if not coalesce(p_on, false) then delete from sablox_blocks where user_id = me and blocked_id = him; return 'ok'; end if;
  if him = me then return 'self'; end if;
  if exists (select 1 from admins where user_id = him) then return 'teacher'; end if;
  if (select count(*) from sablox_blocks where user_id = me) >= 100 then return 'full'; end if;
  insert into sablox_blocks values (me, him) on conflict do nothing;
  return 'ok';
end $$;
create or replace function public.block_list() returns table(id uuid, name text) language sql stable security definer set search_path = public as
$$ select b.blocked_id, coalesce(p.display_name, p.username, '학생')::text from sablox_blocks b left join profiles p on p.id = b.blocked_id where b.user_id = auth.uid() order by 2 $$;

create or replace function public.safety_state() returns jsonb language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null then null else jsonb_build_object('map_review', s.map_review, 'rules', s.rules, 'rules_ver', s.rules_ver,
    'agreed', coalesce((select a.ver from sablox_rule_agree a where a.user_id = auth.uid()), 0) >= s.rules_ver) end from sablox_safety s where s.id = 1
$$;
create or replace function public.rules_agree(p_ver int) returns void language sql security definer set search_path = public as $$
  insert into sablox_rule_agree (user_id, ver) select auth.uid(), rules_ver from sablox_safety where id = 1 and rules_ver = p_ver and auth.uid() is not null
  on conflict (user_id) do update set ver = excluded.ver, agreed_at = now()
$$;
create or replace function public.safety_set(p_map_review boolean, p_rules text) returns text language plpgsql security definer set search_path = public as $$
declare r text := left(btrim(coalesce(p_rules, '')), 600);
begin
  if not coalesce(public.is_admin(), false) then return 'admin'; end if;
  update sablox_safety set map_review = coalesce(p_map_review, false), rules_ver = rules_ver + (case when rules <> r then 1 else 0 end), rules = r where id = 1;
  return 'ok';
end $$;

create or replace function public.map_pending() returns table(id bigint, title text, author_name text) language sql stable security definer set search_path = public as
$$ select m.id, m.title, m.author_name from maps m where not m.approved and (m.author_id = auth.uid() or coalesce(public.is_admin(), false)) order by m.created_at $$;
create or replace function public.map_approve(p_id bigint) returns text language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.is_admin(), false) then return 'admin'; end if;
  update maps set approved = true where id = p_id;
  return 'ok';
end $$;

create or replace function public.map_publish(p_title text, p_data jsonb) returns bigint language plpgsql security definer set search_path = public as $$
declare v uuid := auth.uid(); nm text; i bigint; t text := left(btrim(coalesce(p_title,'')),24); ok boolean;
begin
  if v is null then raise exception 'login required'; end if;
  if t = '' then raise exception 'title required'; end if;
  if not text_ok(t) then raise exception 'bad title'; end if;
  if not _map_valid(p_data) then raise exception 'invalid map'; end if;
  if (select count(*) from maps where author_id=v and created_at>now()-interval '1 day') >= 5 then raise exception 'daily limit'; end if;
  if (select count(*) from maps where author_id=v) >= 30 then raise exception 'too many maps'; end if;
  select coalesce(display_name,username) into nm from profiles where id=v;
  ok := coalesce(public.is_admin(), false) or not coalesce((select map_review from sablox_safety where id = 1), false);
  insert into maps(author_id,author_name,title,data,approved) values(v,left(nm,16),t,public._map_data(p_data),ok) returning id into i;
  return i;
end $$;

create or replace function public.map_list(p_sort text default 'new') returns table(id bigint, title text, author_name text, plays integer, clears integer, avg numeric, star_n integer, mine boolean, cleared boolean, my_stars integer, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  return query select m.id, m.title, m.author_name, m.plays, m.clears, case when m.star_n>0 then round(m.star_sum::numeric/m.star_n,1) else 0 end, m.star_n,
      (m.author_id=auth.uid()), coalesce(p.cleared,false), s.stars, m.created_at
    from maps m left join map_plays p on p.map_id=m.id and p.user_id=auth.uid() left join map_stars s on s.map_id=m.id and s.user_id=auth.uid()
    where m.approved or m.author_id = auth.uid() or coalesce(public.is_admin(), false)
    order by case when p_sort='hot' then (m.star_sum + m.clears*2 + m.plays) end desc nulls last, m.created_at desc limit 40;
end $$;

create or replace function public.map_get(p_id bigint) returns jsonb language plpgsql security definer set search_path = public as $$
declare d jsonb; rc int;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select data into d from maps where id=p_id and (approved or author_id = auth.uid() or coalesce(public.is_admin(), false));
  if d is null then return null; end if;
  insert into map_plays(map_id,user_id) values(p_id,auth.uid()) on conflict do nothing;
  get diagnostics rc = row_count;
  if rc = 1 then update maps set plays=plays+1 where id=p_id; end if;
  return d;
end $$;

-- 지우면 30일 동안 휴지통에 남아요 (계정을 지우면 함께 사라져요)
create or replace function public.map_delete(p_id bigint) returns void language plpgsql security definer set search_path = public as $$
declare m maps%rowtype;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into m from maps where id = p_id and (author_id = auth.uid() or coalesce(public.is_admin(), false)) for update;
  if not found then return; end if;
  delete from sablox_trash where deleted_at < now() - interval '30 days';
  if exists (select 1 from auth.users where id = m.author_id) then
    insert into sablox_trash (owner, title, payload) values (m.author_id, m.title, to_jsonb(m));
  end if;
  delete from maps where id = p_id;
end $$;
create or replace function public.trash_list() returns table(id bigint, title text, author_name text, deleted_at timestamptz) language sql stable security definer set search_path = public as
$$ select t.id, t.title, t.payload->>'author_name', t.deleted_at from sablox_trash t
   where (t.owner = auth.uid() or coalesce(public.is_admin(), false)) and t.deleted_at > now() - interval '30 days' order by t.deleted_at desc limit 50 $$;
create or replace function public.trash_restore(p_id bigint) returns text language plpgsql security definer set search_path = public as $$
declare t sablox_trash%rowtype;
begin
  if auth.uid() is null then return 'login'; end if;
  select * into t from sablox_trash where id = p_id and (owner = auth.uid() or coalesce(public.is_admin(), false)) and deleted_at > now() - interval '30 days' for update;
  if not found then return 'none'; end if;
  if (select count(*) from maps where author_id = t.owner) >= 30 then return 'full'; end if;
  insert into maps (author_id, author_name, title, data, approved) values (t.owner, t.payload->>'author_name', t.title, t.payload->'data', coalesce((t.payload->>'approved')::boolean, true));
  delete from sablox_trash where id = p_id;
  return 'ok';
end $$;

create or replace function public.chat_send(p_body text) returns bigint language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); nm text; body text := left(trim(coalesce(p_body, '')), 120); new_id bigint; sl int; isadm boolean := coalesce(public.is_admin(), false);
begin
  if uid is null then raise exception 'login required'; end if;
  if char_length(body) = 0 then raise exception 'empty'; end if;
  if not coalesce((select enabled from public.server_chat_state where id = 1), true) and not isadm then raise exception 'chat off'; end if;
  if exists (select 1 from public.chat_mutes m where m.user_id = uid and m.until > now()) then raise exception 'muted'; end if;
  if not public.text_ok(body) then raise exception 'badword'; end if;
  if not isadm then
    select coalesce(s.slow_sec, 0) into sl from public.server_chat_state s where s.id = 1;
    if coalesce(sl, 0) > 0 and exists (select 1 from public.server_chat_log l where l.user_id = uid and l.created_at > now() - make_interval(secs => sl)) then raise exception 'slow'; end if;
    -- 도배 막기: 30초에 8번까지, 1분 안에 같은 말은 2번까지
    if (select count(*) from public.server_chat_log l where l.user_id = uid and l.created_at > now() - interval '30 seconds') >= 8 then raise exception 'slow'; end if;
    if (select count(*) from public.server_chat_log l where l.user_id = uid and l.body = left(trim(p_body), 120) and l.created_at > now() - interval '1 minute') >= 2 then raise exception 'slow'; end if;
  end if;
  select coalesce(p.display_name, p.username, '손님') into nm from public.profiles p where p.id = uid;
  insert into public.server_chat_log (user_id, name, body) values (uid, left(coalesce(nm, '손님'), 20), body)
    returning server_chat_log.id into new_id;
  return new_id;
end $$;

create or replace function public.chat_recent() returns table(r_id bigint, r_user uuid, r_name text, r_body text, r_at timestamptz) language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  return query select l.id, l.user_id, l.name, l.body, l.created_at from public.server_chat_log l
    where l.created_at > now() - interval '24 hours'
      and not exists (select 1 from sablox_blocks b where b.user_id = auth.uid() and b.blocked_id = l.user_id)
    order by l.id desc limit 60;
end $$;

create or replace function public.room_thread(p_room bigint) returns table(id bigint, name text, body text, mine boolean, created_at timestamptz) language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login required'; end if;
  if not public._is_room_member(p_room, uid) then return; end if;
  return query select d.id, coalesce(p.display_name, p.username, '손님')::text, d.body, (d.user_id = uid), d.created_at
    from (select * from public.chat_room_msgs c where c.room_id = p_room
          and not exists (select 1 from sablox_blocks b where b.user_id = uid and b.blocked_id = c.user_id) order by c.id desc limit 100) d
    left join public.profiles p on p.id = d.user_id order by d.id;
end $$;

create or replace function public.dm_send(p_username text, p_body text) returns text language plpgsql security definer set search_path = public as $$
declare v uuid := auth.uid(); t uuid; b text := left(btrim(coalesce(p_body,'')),200);
begin
  if v is null then raise exception 'login required'; end if;
  select id into t from profiles where username=p_username;
  if t is null or not _is_friend(v,t) or _blocked(v,t) then return 'not_friend'; end if;
  if b = '' then return 'empty'; end if;
  if not text_ok(b) then perform _cheat('dm_badword', b); return 'badword'; end if;
  if (select count(*) from dms where from_id=v and created_at>now()-interval '1 minute') >= 20 then return 'slow'; end if;
  insert into dms(from_id,to_id,body) values(v,t,b);
  return 'ok';
end $$;

create or replace function public.card_send(p_to text, p_msg integer, p_wrap integer) returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); him uuid;
begin
  if me is null then return 'login'; end if;
  if p_msg is null or p_wrap is null or p_msg not between 0 and 7 or p_wrap not between 0 and 3 then return 'bad'; end if;
  select id into him from profiles where username = p_to;
  if him is null or him = me or not _is_friend(me, him) or _blocked(me, him) then return 'not_friend'; end if;
  perform pg_advisory_xact_lock(hashtext('card:' || me::text));
  if (select count(*) from sablox_cards where from_id = me and created_at > now() - interval '1 day') >= 10 then return 'limit'; end if;
  insert into sablox_cards(from_id, to_id, msg, wrap) values (me, him, p_msg, p_wrap);
  return 'ok';
end $$;

do $$ declare f text; begin
  foreach f in array array['block_set(uuid,text,boolean)','block_list()','safety_state()','rules_agree(int)','safety_set(boolean,text)','map_pending()','map_approve(bigint)','trash_list()','trash_restore(bigint)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;
