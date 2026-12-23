-- 61~70: 우리 반 공동 목표 게이지(65)와 파티(64). 설정은 관리자만, 생일 같은 개인정보는 저장하지 않아요.
create table if not exists public.sablox_event(
  id int primary key default 1 check (id = 1),
  goal int not null default 0, goal_title text not null default '', goal_since timestamptz not null default now(),
  party text not null default '', party_until timestamptz
);
insert into public.sablox_event(id) values (1) on conflict do nothing;
alter table public.sablox_event enable row level security;
revoke all on public.sablox_event from anon, authenticated;

create or replace function public.event_state() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null then null else jsonb_build_object(
    'goal', e.goal, 'title', e.goal_title,
    -- 같은 사람이 같은 날 같은 게임을 여러 번 해도 1번만 세요
    'count', case when e.goal > 0 then (select count(distinct (user_id, game, (created_at at time zone 'Asia/Seoul')::date)) from game_plays where created_at >= e.goal_since) else 0 end,
    'party', case when e.party_until > now() then e.party else '' end) end
  from sablox_event e where e.id = 1
$$;

create or replace function public.event_set_goal(p_goal int, p_title text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(is_admin(), false) then return 'admin'; end if;
  if p_goal is null or p_goal not between 0 and 10000 then return 'bad'; end if;
  if not text_ok(coalesce(p_title, '')) then return 'word'; end if;
  update sablox_event set goal = p_goal, goal_title = left(btrim(coalesce(p_title, '')), 30), goal_since = now() where id = 1;
  return 'ok';
end $$;

create or replace function public.event_set_party(p_text text) returns text
language plpgsql security definer set search_path = public as $$
declare t text := left(btrim(coalesce(p_text, '')), 40);
begin
  if not coalesce(is_admin(), false) then return 'admin'; end if;
  if not text_ok(t) then return 'word'; end if;
  update sablox_event set party = t, party_until = case when t = '' then null else now() + interval '1 day' end where id = 1;
  return 'ok';
end $$;

revoke all on function public.event_state(), public.event_set_goal(int,text), public.event_set_party(text) from public, anon;
grant execute on function public.event_state(), public.event_set_goal(int,text), public.event_set_party(text) to authenticated;
