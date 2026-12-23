-- 사블록스 스튜디오: 학생이 만든 3D 게임 (관리자 검토 후 공개)
create table if not exists public.sablox_games (
  id bigint generated always as identity primary key,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  title text not null,
  descr text not null,
  data jsonb not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  note text,
  plays integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sablox_games_author_idx on public.sablox_games(author_id);
create index if not exists sablox_games_status_idx on public.sablox_games(status);
alter table public.sablox_games enable row level security;
revoke all on public.sablox_games from anon, authenticated;

-- 맵 자료를 정해진 항목만 남겨 깨끗하게 만들어요. 잘못되면 null
create or replace function public._sg_clean(p jsonb) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare e jsonb; o jsonb; parts jsonb := '[]'::jsonb; k text; f text; n numeric; spawns int := 0; finishes int := 0; coins int := 0; goal text;
begin
  if p is null or jsonb_typeof(p) <> 'object' or jsonb_typeof(p->'parts') is distinct from 'array' or length(p::text) > 200000 then return null; end if;
  if jsonb_array_length(p->'parts') > 800 then return null; end if;
  for e in select * from jsonb_array_elements(p->'parts') loop
    k := e->>'k';
    if jsonb_typeof(e) <> 'object' or k is null or k not in ('block','spawn','checkpoint','finish','lava','spring','boost','coin','mover','vanish','spinner','tp','key','door','sign') then return null; end if;
    o := jsonb_build_object('k', k);
    foreach f in array array['x','y','z','w','h','d','ry','m','dist','spd','power','pair'] loop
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
    if k = 'sign' then
      if not public.text_ok(coalesce(e->>'text','')) then return null; end if;
      o := o || jsonb_build_object('text', left(translate(coalesce(e->>'text',''), '<>', ''), 80));
    end if;
    if k = 'spawn' then spawns := spawns + 1; end if;
    if k = 'finish' then finishes := finishes + 1; end if;
    if k = 'coin' then coins := coins + 1; end if;
    parts := parts || o;
  end loop;
  goal := coalesce(p->>'goal','finish');
  if goal not in ('finish','coins','free') or spawns <> 1 or (goal = 'finish' and finishes = 0) or (goal = 'coins' and coins = 0) then return null; end if;
  return jsonb_build_object('v', 1, 'goal', goal,
    'sky', case when p->>'sky' in ('0','1','2','3') then (p->>'sky')::int else 0 end,
    'ground', case when p->>'ground' in ('0','1','2','3') then (p->>'ground')::int else 0 end,
    'parts', parts);
end $$;

create or replace function public.sg_save(p_id bigint, p_title text, p_desc text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := auth.uid(); t text; d text; m jsonb; nm text; st text; i bigint; adm boolean := coalesce(public.is_admin(), false);
begin
  if v is null then return jsonb_build_object('ok', false, 'error', 'login'); end if;
  t := left(btrim(translate(coalesce(p_title,''), '<>"&`', '')), 24);
  d := left(btrim(translate(coalesce(p_desc,''), '<>"&`', '')), 200);
  if t = '' or d = '' then return jsonb_build_object('ok', false, 'error', 'title'); end if;
  if not public.text_ok(t) or not public.text_ok(d) then return jsonb_build_object('ok', false, 'error', 'bad'); end if;
  m := public._sg_clean(p_data);
  if m is null then return jsonb_build_object('ok', false, 'error', 'map'); end if;
  st := case when adm then 'approved' else 'pending' end;
  perform pg_advisory_xact_lock(hashtext('sg:' || v::text));
  if not adm and (select count(*) from sablox_games where author_id = v and status = 'pending' and id is distinct from p_id) >= 5 then
    return jsonb_build_object('ok', false, 'error', 'limit'); end if;
  if p_id is null then
    if (select count(*) from sablox_games where author_id = v) >= 30 then return jsonb_build_object('ok', false, 'error', 'full'); end if;
    select left(translate(coalesce(display_name, username, '친구'), '<>"&`', ''), 16) into nm from profiles where id = v;
    insert into sablox_games(author_id, author_name, title, descr, data, status) values (v, coalesce(nm,'친구'), t, d, m, st) returning id into i;
  else
    update sablox_games set title = t, descr = d, data = m, status = st, note = null, updated_at = now()
      where id = p_id and author_id = v returning id into i;
    if i is null then return jsonb_build_object('ok', false, 'error', 'none'); end if;
  end if;
  return jsonb_build_object('ok', true, 'id', i, 'status', st);
end $$;

create or replace function public.sg_list() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'title', title, 'descr', descr, 'author_name', author_name, 'plays', plays) order by id), '[]'::jsonb)
  from (select * from sablox_games where status = 'approved' order by id desc limit 200) g where auth.uid() is not null;
$$;
create or replace function public.sg_mine() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'title', title, 'status', status, 'note', note, 'plays', plays) order by id desc), '[]'::jsonb)
  from sablox_games where author_id = auth.uid();
$$;
create or replace function public.sg_pending() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'title', title, 'descr', descr, 'author_name', author_name) order by updated_at), '[]'::jsonb)
  from sablox_games where status = 'pending' and coalesce(public.is_admin(), false);
$$;
create or replace function public.sg_get(p_id bigint) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare g sablox_games; v uuid := auth.uid();
begin
  if v is null then return null; end if;
  select * into g from sablox_games where id = p_id;
  if g.id is null or not (g.status = 'approved' or g.author_id = v or coalesce(public.is_admin(), false)) then return null; end if;
  if g.status = 'approved' and g.author_id <> v then update sablox_games set plays = plays + 1 where id = p_id; end if;
  return jsonb_build_object('title', g.title, 'descr', g.descr, 'data', g.data);
end $$;
create or replace function public.sg_review(p_id bigint, p_ok boolean, p_note text) returns text language plpgsql security definer set search_path to 'public' as $$
declare g sablox_games; why text := left(btrim(translate(coalesce(p_note,''), '<>', '')), 100);
begin
  if not coalesce(public.is_admin(), false) then return 'admin'; end if;
  update sablox_games set status = case when p_ok then 'approved' else 'rejected' end, note = nullif(why,''), updated_at = now()
    where id = p_id returning * into g;
  if g.id is null then return 'none'; end if;
  insert into user_notices(user_id, body) values (g.author_id,
    case when p_ok then '🎉 내 게임 「' || g.title || '」이(가) 게임 목록에 공개됐어요!'
         else '↩ 내 게임 「' || g.title || '」을(를) 다시 고쳐 주세요.' || case when why <> '' then ' 이유: ' || why else '' end end);
  return 'ok';
end $$;
create or replace function public.sg_delete(p_id bigint) returns text language plpgsql security definer set search_path to 'public' as $$
begin
  delete from sablox_games where id = p_id and (author_id = auth.uid() or coalesce(public.is_admin(), false));
  return case when found then 'ok' else 'none' end;
end $$;

revoke all on function public._sg_clean(jsonb) from public, anon, authenticated;
revoke all on function public.sg_save(bigint,text,text,jsonb), public.sg_list(), public.sg_mine(), public.sg_pending(), public.sg_get(bigint), public.sg_review(bigint,boolean,text), public.sg_delete(bigint) from public, anon;
grant execute on function public.sg_save(bigint,text,text,jsonb), public.sg_list(), public.sg_mine(), public.sg_pending(), public.sg_get(bigint), public.sg_review(bigint,boolean,text), public.sg_delete(bigint) to authenticated;
