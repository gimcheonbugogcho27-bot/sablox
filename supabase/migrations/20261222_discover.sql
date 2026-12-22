-- 게임 찾기와 기록: 좋아요·즐겨찾기·인기·순위 (로벅스 보상 없음)
create table if not exists public.sablox_game_marks (
  user_id uuid not null references auth.users(id) on delete cascade,
  game text not null check (game ~ '^[a-z0-9]{1,20}$'),
  fav boolean not null default false,
  vote smallint not null default 0 check (vote between -1 and 1),
  primary key (user_id, game)
);
alter table public.sablox_game_marks enable row level security;
revoke all on public.sablox_game_marks from anon, authenticated;
create index if not exists game_plays_user_created on public.game_plays (user_id, created_at);
create index if not exists game_plays_created on public.game_plays (created_at);

create or replace function public.discover_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v uuid := auth.uid();
begin
  if v is null then raise exception 'login required'; end if;
  return jsonb_build_object(
    -- 인기: 최근 7일 동안 (학생, 날짜) 수. 같은 날 여러 번 들어가도 한 번만 세요
    'week', coalesce((select jsonb_object_agg(game, n) from (select game, count(distinct (user_id, (created_at at time zone 'Asia/Seoul')::date)) n from game_plays where created_at > now() - interval '7 days' group by game) a), '{}'),
    'now', coalesce((select jsonb_object_agg(game, n) from (select game, count(*) n from sablox_presence where updated_at > now() - interval '60 seconds' and game is not null group by game) b), '{}'),
    'likes', coalesce((select jsonb_object_agg(game, jsonb_build_array(up, down)) from (select game, count(*) filter (where vote = 1) up, count(*) filter (where vote = -1) down from sablox_game_marks group by game) c), '{}'),
    'mine', coalesce((select jsonb_object_agg(game, jsonb_build_object('fav', fav, 'vote', vote)) from sablox_game_marks where user_id = v), '{}'),
    -- 내 기록: 게임별 플레이한 날 수와 마지막 시각, 날짜별 게임
    'plays', coalesce((select jsonb_object_agg(game, jsonb_build_object('days', d, 'last', l)) from (select game, count(distinct (created_at at time zone 'Asia/Seoul')::date) d, max(created_at) l from game_plays where user_id = v group by game) e), '{}'),
    'recentdays', coalesce((select jsonb_agg(jsonb_build_array(d, game)) from (select distinct (created_at at time zone 'Asia/Seoul')::date d, game from game_plays where user_id = v and created_at > now() - interval '8 days') f), '[]'),
    'today', (now() at time zone 'Asia/Seoul')::date);
end $$;

create or replace function public.game_mark(p_game text, p_fav boolean, p_vote int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  insert into sablox_game_marks(user_id, game, fav, vote) values (auth.uid(), p_game, coalesce(p_fav, false), coalesce(p_vote, 0))
  on conflict (user_id, game) do update set fav = coalesce(p_fav, sablox_game_marks.fav), vote = coalesce(p_vote, sablox_game_marks.vote);
end $$;

-- 게임별 순위: 최근 7일 동안 그 게임을 한 날 수, 모두 같은 날 수면 횟수 순
create or replace function public.game_rank(p_game text) returns table(name text, days int, plays int, me boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  return query select coalesce(p.display_name, p.username)::text, count(distinct (g.created_at at time zone 'Asia/Seoul')::date)::int, count(*)::int, g.user_id = auth.uid()
    from game_plays g join profiles p on p.id = g.user_id
    where g.game = p_game and g.created_at > now() - interval '7 days'
    group by g.user_id, p.display_name, p.username order by 2 desc, 3 desc limit 10;
end $$;
revoke execute on function public.discover_stats() from anon, public;
revoke execute on function public.game_mark(text, boolean, int) from anon, public;
revoke execute on function public.game_rank(text) from anon, public;
grant execute on function public.discover_stats() to authenticated;
grant execute on function public.game_mark(text, boolean, int) to authenticated;
grant execute on function public.game_rank(text) to authenticated;
