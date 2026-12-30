-- 학급 활동: 모둠 대항전 · 선생님 퀴즈 · 일일 미션 · 맵 전시 투표 (점수는 DB 함수만 줄 수 있어요)
create table if not exists public.class_team (user_id uuid primary key references auth.users(id) on delete cascade, team int not null check (team between 1 and 6));
create table if not exists public.class_quiz (id bigint generated always as identity primary key, q text not null, choices jsonb not null, answer int not null, created_at timestamptz not null default now());
create table if not exists public.class_quiz_ans (quiz_id bigint not null references public.class_quiz(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade, correct boolean not null, at timestamptz not null default now(), primary key (quiz_id, user_id));
create table if not exists public.class_point (user_id uuid not null references auth.users(id) on delete cascade, kind text not null, ref text not null, pts int not null, at timestamptz not null default now(), primary key (user_id, kind, ref));
create table if not exists public.class_game_like (game_id bigint not null references public.sablox_games(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade, primary key (game_id, user_id));
alter table public.class_team enable row level security;
alter table public.class_quiz enable row level security;
alter table public.class_quiz_ans enable row level security;
alter table public.class_point enable row level security;
alter table public.class_game_like enable row level security;
revoke all on public.class_team, public.class_quiz, public.class_quiz_ans, public.class_point, public.class_game_like from anon, authenticated;

create or replace function public.class_state() returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); d date := (now() at time zone 'Asia/Seoul')::date; wk timestamptz; mon timestamptz; n int; kinds int; solved boolean;
begin
  if uid is null then return jsonb_build_object('error', 'login'); end if;
  wk := date_trunc('week', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
  mon := date_trunc('month', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
  select count(*), count(distinct game) into n, kinds from game_plays where user_id = uid and (created_at at time zone 'Asia/Seoul')::date = d;
  select exists (select 1 from class_quiz_ans where user_id = uid and (at at time zone 'Asia/Seoul')::date = d) into solved;
  if n > 0 then insert into class_point values (uid, 'play1', d::text, 1) on conflict do nothing; end if;
  if kinds >= 3 then insert into class_point values (uid, 'play3', d::text, 2) on conflict do nothing; end if;
  if solved then insert into class_point values (uid, 'solve', d::text, 1) on conflict do nothing; end if;
  return jsonb_build_object(
    'team', (select team from class_team where user_id = uid),
    'missions', jsonb_build_array(
      jsonb_build_object('t', '게임 1번 하기', 'pts', 1, 'done', n > 0),
      jsonb_build_object('t', '서로 다른 게임 3개 하기', 'pts', 2, 'done', kinds >= 3),
      jsonb_build_object('t', '선생님 퀴즈 1개 풀기', 'pts', 1, 'done', solved)),
    'mine', coalesce((select sum(pts) from class_point where user_id = uid and at >= wk), 0),
    'month', coalesce((select sum(pts) from class_point where at >= mon), 0),
    'teams', coalesce((select jsonb_agg(jsonb_build_object('team', t.team, 'members', t.members, 'pts', t.pts) order by t.pts desc, t.team)
       from (select c.team, count(distinct c.user_id) members, coalesce(sum(p.pts), 0) pts from class_team c left join class_point p on p.user_id = c.user_id and p.at >= wk group by c.team) t), '[]'::jsonb),
    'quiz', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'q', q.q, 'choices', q.choices, 'correct', a.correct) order by q.id desc)
       from (select * from class_quiz order by id desc limit 10) q left join class_quiz_ans a on a.quiz_id = q.id and a.user_id = uid), '[]'::jsonb),
    'gallery', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'title', g.title, 'author', g.author_name, 'likes', g.likes, 'liked', g.liked) order by g.likes desc, g.id desc)
       from (select s.id, s.title, s.author_name, (select count(*) from class_game_like l where l.game_id = s.id) likes,
                    exists (select 1 from class_game_like l where l.game_id = s.id and l.user_id = uid) liked
             from sablox_games s where s.status = 'approved' order by s.id desc limit 30) g), '[]'::jsonb));
end $$;

-- 퀴즈는 한 사람이 한 번만 답할 수 있어요. 맞히면 3점
create or replace function public.class_quiz_solve(p_id bigint, p_choice int) returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); ok boolean;
begin
  if uid is null then return jsonb_build_object('error', 'login'); end if;
  select answer = p_choice into ok from class_quiz where id = p_id;
  if ok is null then return jsonb_build_object('error', 'none'); end if;
  insert into class_quiz_ans (quiz_id, user_id, correct) values (p_id, uid, ok) on conflict do nothing;
  if not found then return jsonb_build_object('error', 'done'); end if;
  if ok then insert into class_point values (uid, 'quiz', p_id::text, 3) on conflict do nothing; end if;
  return jsonb_build_object('correct', ok);
end $$;

create or replace function public.class_game_like_toggle(p_id bigint) returns boolean language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login required'; end if;
  delete from class_game_like where game_id = p_id and user_id = uid;
  if found then return false; end if;
  insert into class_game_like select id, uid from sablox_games where id = p_id and status = 'approved' and author_id <> uid;
  return found;
end $$;

-- 선생님 전용
create or replace function public.class_team_set(p_username text, p_team int) returns text language plpgsql security definer set search_path = public as $$
declare him uuid;
begin
  if not coalesce(public.is_admin(), false) then return 'admin'; end if;
  select id into him from profiles where lower(username) = lower(btrim(p_username));
  if him is null then return 'none'; end if;
  if p_team between 1 and 6 then
    insert into class_team values (him, p_team) on conflict (user_id) do update set team = excluded.team;
  else
    delete from class_team where user_id = him;
  end if;
  return 'ok';
end $$;
create or replace function public.class_team_list() returns table(username text, name text, team int) language sql stable security definer set search_path = public as $$
  select p.username, coalesce(p.display_name, p.username), c.team from profiles p left join class_team c on c.user_id = p.id
  where coalesce(public.is_admin(), false) order by c.team nulls last, p.username limit 100
$$;
create or replace function public.class_quiz_add(p_q text, p_choices jsonb, p_answer int) returns text language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.is_admin(), false) then return 'admin'; end if;
  if btrim(coalesce(p_q, '')) = '' or jsonb_typeof(p_choices) <> 'array' or jsonb_array_length(p_choices) not between 2 and 4
     or p_answer not between 0 and jsonb_array_length(p_choices) - 1 then return 'bad'; end if;
  insert into class_quiz (q, choices, answer) values (left(btrim(p_q), 200), p_choices, p_answer);
  return 'ok';
end $$;
create or replace function public.class_quiz_del(p_id bigint) returns text language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.is_admin(), false) then return 'admin'; end if;
  delete from class_quiz where id = p_id;
  return 'ok';
end $$;

do $$ declare f text; begin
  foreach f in array array['class_state()', 'class_quiz_solve(bigint, int)', 'class_game_like_toggle(bigint)', 'class_team_set(text, int)', 'class_team_list()', 'class_quiz_add(text, jsonb, int)', 'class_quiz_del(bigint)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
