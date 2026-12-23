-- 스튜디오 2: 주민·몬스터·아이템·탈것·블록 코딩·함께 놀기, 순위표와 완주 배지
create or replace function public._sg_clean(p jsonb) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare e jsonb; o jsonb; parts jsonb := '[]'::jsonb; k text; f text; n numeric; spawns int := 0; finishes int := 0; coins int := 0; goal text;
begin
  if p is null or jsonb_typeof(p) <> 'object' or jsonb_typeof(p->'parts') is distinct from 'array' or length(p::text) > 200000 then return null; end if;
  if jsonb_array_length(p->'parts') > 800 then return null; end if;
  for e in select * from jsonb_array_elements(p->'parts') loop
    k := e->>'k';
    if jsonb_typeof(e) <> 'object' or k is null or k not in ('block','spawn','checkpoint','finish','lava','spring','boost','coin','mover','vanish','spinner','tp','key','door','sign','npc','monster','coil','shoes','torch','car','board','button') then return null; end if;
    o := jsonb_build_object('k', k);
    foreach f in array array['x','y','z','w','h','d','ry','m','dist','spd','power','pair','g','n','range'] loop
      if e ? f then
        if jsonb_typeof(e->f) <> 'number' then return null; end if;
        n := (e->>f)::numeric;
        if abs(n) > 360 then return null; end if;
        if f in ('x','z') and abs(n) > 60 then return null; end if;
        if f in ('w','h','d') and (n <= 0 or n > 40) then return null; end if;
        o := o || jsonb_build_object(f, round(n, 2));
      elsif f in ('x','y','z','w','h','d') then return null;
      end if;
    end loop;
    if coalesce(e->>'c','') !~ '^#[0-9a-fA-F]{6}$' then return null; end if;
    o := o || jsonb_build_object('c', e->>'c');
    if e->>'s' in ('cyl','ball','ramp') then o := o || jsonb_build_object('s', e->>'s'); end if;
    if e->>'ax' in ('x','y','z') then o := o || jsonb_build_object('ax', e->>'ax'); end if;
    if e->>'when' in ('step','coins','time') then o := o || jsonb_build_object('when', e->>'when'); end if;
    if e->>'act' in ('hide','show','msg','win') then o := o || jsonb_build_object('act', e->>'act'); end if;
    if k in ('sign','npc','button') then
      if not public.text_ok(coalesce(e->>'text','')) then return null; end if;
      o := o || jsonb_build_object('text', left(translate(coalesce(e->>'text',''), '<>', ''), 80));
    end if;
    if k = 'spawn' then spawns := spawns + 1; end if;
    if k = 'finish' or (k = 'button' and e->>'act' = 'win') then finishes := finishes + 1; end if;
    if k = 'coin' then coins := coins + 1; end if;
    parts := parts || o;
  end loop;
  goal := coalesce(p->>'goal','finish');
  if goal not in ('finish','coins','free') or spawns <> 1 or (goal = 'finish' and finishes = 0) or (goal = 'coins' and coins = 0) then return null; end if;
  return jsonb_build_object('v', 1, 'goal', goal, 'mode', case when p->>'mode' in ('tag','team') then p->>'mode' else 'solo' end,
    'sky', case when p->>'sky' in ('0','1','2','3') then (p->>'sky')::int else 0 end,
    'ground', case when p->>'ground' in ('0','1','2','3') then (p->>'ground')::int else 0 end,
    'parts', parts);
end $$;

create table if not exists public.sablox_times (
  game_id bigint not null references public.sablox_games(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  best_ms integer not null,
  updated_at timestamptz not null default now(),
  primary key (game_id, user_id)
);
create index if not exists sablox_times_user_idx on public.sablox_times(user_id);
alter table public.sablox_times enable row level security;
revoke all on public.sablox_times from anon, authenticated;

create or replace function public.sg_clear(p_id bigint, p_ms integer) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v uuid := auth.uid(); mybest int; myrank int; top jsonb;
begin
  if v is null or p_ms is null or p_ms < 1000 or p_ms > 3600000 then return null; end if;
  if not exists (select 1 from sablox_games where id = p_id and status = 'approved') then return null; end if;
  insert into sablox_times(game_id, user_id, best_ms) values (p_id, v, p_ms)
    on conflict (game_id, user_id) do update set best_ms = least(sablox_times.best_ms, excluded.best_ms), updated_at = now();
  select best_ms into mybest from sablox_times where game_id = p_id and user_id = v;
  select count(*) + 1 into myrank from sablox_times where game_id = p_id and best_ms < mybest;
  select coalesce(jsonb_agg(jsonb_build_object('name', nm, 'ms', best_ms) order by best_ms), '[]'::jsonb) into top from (
    select left(coalesce(p.display_name, p.username, '친구'), 16) nm, t.best_ms from sablox_times t left join profiles p on p.id = t.user_id
    where t.game_id = p_id order by t.best_ms limit 5) x;
  return jsonb_build_object('best', mybest, 'rank', myrank, 'top', top);
end $$;
create or replace function public.sg_badges() returns integer language sql stable security definer set search_path to 'public' as $$
  select count(*)::int from sablox_times where user_id = auth.uid();
$$;
-- 맵을 고치면 순위표를 새로 시작해요
create or replace function public._sg_reset_times() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.data is distinct from old.data then delete from sablox_times where game_id = new.id; end if;
  return new;
end $$;
drop trigger if exists sg_reset_times on public.sablox_games;
create trigger sg_reset_times after update of data on public.sablox_games for each row execute function public._sg_reset_times();

revoke all on function public._sg_clean(jsonb), public._sg_reset_times() from public, anon, authenticated;
revoke all on function public.sg_clear(bigint,integer), public.sg_badges() from public, anon;
grant execute on function public.sg_clear(bigint,integer), public.sg_badges() to authenticated;
