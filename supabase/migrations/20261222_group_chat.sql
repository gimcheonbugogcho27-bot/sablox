-- 그룹 채팅 (친구끼리만). 적용 전 상태: 승인 후 Supabase 프로젝트 aaqwdvtvrlgvvdnffibr 에 적용
create table if not exists public.chat_rooms (
  id bigserial primary key,
  name text not null,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.chat_room_members (
  room_id bigint not null references public.chat_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);
create table if not exists public.chat_room_msgs (
  id bigserial primary key,
  room_id bigint not null references public.chat_rooms(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists chat_room_msgs_room_idx on public.chat_room_msgs(room_id, id);
alter table public.chat_rooms enable row level security;
alter table public.chat_room_members enable row level security;
alter table public.chat_room_msgs enable row level security;

create or replace function public._is_room_member(r bigint, u uuid)
returns boolean language sql stable security definer set search_path to 'public'
as $$ select exists (select 1 from public.chat_room_members m where m.room_id = r and m.user_id = u) $$;

create or replace function public.room_create(p_name text, p_usernames text[])
returns bigint language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid := auth.uid(); nm text := left(btrim(coalesce(p_name, '')), 20); mem uuid[]; m uuid; rid bigint;
begin
  if uid is null then raise exception 'login required'; end if;
  if char_length(nm) = 0 then raise exception 'empty name'; end if;
  if not public.text_ok(nm) then raise exception 'badword'; end if;
  select coalesce(array_agg(distinct p.id), '{}') into mem from public.profiles p where p.username = any(coalesce(p_usernames, '{}')) and p.id <> uid;
  if coalesce(array_length(mem, 1), 0) < 1 then raise exception 'pick friends'; end if;
  if array_length(mem, 1) > 7 then raise exception 'too many members'; end if;
  if (select count(*) from public.chat_rooms where created_by = uid) >= 10 then raise exception 'too many rooms'; end if;
  foreach m in array mem loop
    if not public._is_friend(uid, m) then raise exception 'friends only'; end if;
  end loop;
  insert into public.chat_rooms(name, created_by) values (nm, uid) returning id into rid;
  insert into public.chat_room_members(room_id, user_id) values (rid, uid);
  insert into public.chat_room_members(room_id, user_id) select rid, x from unnest(mem) x;
  return rid;
end $$;

create or replace function public.room_list()
returns table(id bigint, name text, members int, last_body text, last_at timestamptz)
language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login required'; end if;
  return query
  select r.id, r.name,
    (select count(*)::int from public.chat_room_members x where x.room_id = r.id),
    (select l.body from public.chat_room_msgs l where l.room_id = r.id order by l.id desc limit 1),
    (select l.created_at from public.chat_room_msgs l where l.room_id = r.id order by l.id desc limit 1)
  from public.chat_rooms r
  where public._is_room_member(r.id, uid)
  order by coalesce((select l.created_at from public.chat_room_msgs l where l.room_id = r.id order by l.id desc limit 1), r.created_at) desc;
end $$;

create or replace function public.room_members(p_room bigint)
returns table(username text, display_name text, is_me boolean)
language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login required'; end if;
  if not public._is_room_member(p_room, uid) then return; end if;
  return query
  select p.username, p.display_name, (p.id = uid)
  from public.chat_room_members m join public.profiles p on p.id = m.user_id
  where m.room_id = p_room order by p.username;
end $$;

create or replace function public.room_thread(p_room bigint)
returns table(id bigint, name text, body text, mine boolean, created_at timestamptz)
language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login required'; end if;
  if not public._is_room_member(p_room, uid) then return; end if;
  return query
  select d.id, coalesce(p.display_name, p.username, '손님')::text, d.body, (d.user_id = uid), d.created_at
  from (select * from public.chat_room_msgs where room_id = p_room order by id desc limit 100) d
  left join public.profiles p on p.id = d.user_id
  order by d.id;
end $$;

create or replace function public.room_send(p_room bigint, p_body text)
returns text language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid := auth.uid(); b text := left(btrim(coalesce(p_body, '')), 200);
begin
  if uid is null then raise exception 'login required'; end if;
  if not public._is_room_member(p_room, uid) then return 'not_member'; end if;
  if char_length(b) = 0 then return 'empty'; end if;
  if not public.text_ok(b) then return 'badword'; end if;
  if (select count(*) from public.chat_room_msgs where user_id = uid and created_at > now() - interval '1 minute') >= 20 then return 'slow'; end if;
  insert into public.chat_room_msgs(room_id, user_id, body) values (p_room, uid, b);
  return 'ok';
end $$;

create or replace function public.room_add(p_room bigint, p_username text)
returns text language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid := auth.uid(); n int; target uuid;
begin
  if uid is null then raise exception 'login required'; end if;
  if not public._is_room_member(p_room, uid) then return 'not_member'; end if;
  select p.id into target from public.profiles p where p.username = p_username;
  if target is null or not public._is_friend(uid, target) then return 'friends_only'; end if;
  select count(*) into n from public.chat_room_members where room_id = p_room;
  if n >= 8 then return 'full'; end if;
  insert into public.chat_room_members(room_id, user_id) values (p_room, target) on conflict do nothing;
  return 'ok';
end $$;

create or replace function public.room_leave(p_room bigint)
returns void language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid := auth.uid(); left_n int;
begin
  if uid is null then raise exception 'login required'; end if;
  delete from public.chat_room_members where room_id = p_room and user_id = uid;
  select count(*) into left_n from public.chat_room_members where room_id = p_room;
  if left_n = 0 then delete from public.chat_rooms where id = p_room; end if;
end $$;

revoke all on function public._is_room_member(bigint, uuid) from public, anon;
revoke all on function public.room_create(text, text[]) from public, anon;
revoke all on function public.room_list() from public, anon;
revoke all on function public.room_members(bigint) from public, anon;
revoke all on function public.room_thread(bigint) from public, anon;
revoke all on function public.room_send(bigint, text) from public, anon;
revoke all on function public.room_add(bigint, text) from public, anon;
revoke all on function public.room_leave(bigint) from public, anon;
grant execute on function public.room_create(text, text[]) to authenticated;
grant execute on function public.room_list() to authenticated;
grant execute on function public.room_members(bigint) to authenticated;
grant execute on function public.room_thread(bigint) to authenticated;
grant execute on function public.room_send(bigint, text) to authenticated;
grant execute on function public.room_add(bigint, text) to authenticated;
grant execute on function public.room_leave(bigint) to authenticated;

-- 회원 탈퇴 시 그룹 채팅 메시지도 삭제 (acct_self_delete 보강)
create or replace function public.acct_self_delete()
returns void language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login required'; end if;
  if exists (select 1 from public.admins where user_id = uid) then raise exception 'admin cannot self-delete'; end if;
  delete from public.dms where from_id = uid or to_id = uid;
  delete from public.server_chat_log where user_id = uid;
  delete from public.chat_room_msgs where user_id = uid;
  delete from public.chat_room_members where user_id = uid;
  delete from public.chat_mutes where user_id = uid;
  delete from public.map_stars where user_id = uid;
  delete from public.map_plays where user_id = uid;
  delete from public.maps where author_id = uid;
  delete from public.studio_likes where user_id = uid or quiz_id in (select id from public.studio_quizzes where author = uid);
  delete from public.studio_plays where user_id = uid or quiz_id in (select id from public.studio_quizzes where author = uid);
  delete from public.studio_quizzes where author = uid;
  delete from public.poll_votes where user_id = uid;
  delete from public.private_server_allow where user_id = uid;
  delete from public.game_plays where user_id = uid;
  delete from public.season_claims where user_id = uid;
  delete from public.data_requests where user_id = uid;
  delete from auth.users where id = uid;
end $$;
