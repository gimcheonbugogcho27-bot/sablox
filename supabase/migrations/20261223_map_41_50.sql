-- 맵 만들기 41~50: 순간이동(t)·사라지는 블록(v)·물(w) 칸, 배경음·하늘·비·리믹스 허락, 맵별 순위
create or replace function public._map_valid(d jsonb) returns boolean
language plpgsql stable set search_path = public as $$
declare i int; c jsonb; s int:=0; f int:=0; dyn int:=0; t text; h int; th int; r record; b jsonb; tp int[]:=array[0,0,0,0,0,0,0,0];
begin
  if jsonb_typeof(d->'cells') <> 'array' then return false; end if;
  if (d->>'w')::int <> 14 or (d->>'h')::int <> 14 then return false; end if;
  th := coalesce((d->>'theme')::int, 0); if th < 0 or th > 3 then return false; end if;
  if coalesce((d->>'music')::int,0) not between 0 and 3 then return false; end if;
  if coalesce((d->>'sky')::int,0) not between 0 and 2 then return false; end if;
  if coalesce((d->>'rain')::int,0) not between 0 and 1 then return false; end if;
  if length(coalesce(d->>'from','')) > 16 or (coalesce(d->>'from','') <> '' and not text_ok(d->>'from')) then return false; end if;
  if jsonb_array_length(d->'cells') <> 196 then return false; end if;
  for i in 0..195 loop
    c := (d->'cells')->i;
    if jsonb_typeof(c) <> 'array' or jsonb_array_length(c) <> 3 then return false; end if;
    t := c->>0; h := (c->>1)::int;
    if t not in ('0','b','l','s','c','S','F','m','n','u','k','r','g','d','y','p','a','t','v','w') then return false; end if;
    if h < 0 or h > 8 or (c->>2)::int < 0 or (c->>2)::int > 7 then return false; end if;
    if t='S' then s:=s+1; end if; if t='F' then f:=f+1; end if;
    if t in ('m','n','u','r') then dyn:=dyn+1; end if;
    if t='t' then tp[(c->>2)::int+1] := tp[(c->>2)::int+1] + 1; end if;
  end loop;
  if exists(select 1 from unnest(tp) n where n not in (0,2)) then return false; end if;
  if d ? 'msgs' then
    if jsonb_typeof(d->'msgs') <> 'object' then return false; end if;
    if (select count(*) from jsonb_object_keys(d->'msgs')) > 12 then return false; end if;
    for r in select key, value from jsonb_each_text(d->'msgs') loop
      if r.key !~ '^[0-9]{1,3}$' or length(r.value) > 60 or not text_ok(r.value) then return false; end if;
    end loop;
  end if;
  if d ? 'prog' then
    if jsonb_typeof(d->'prog') <> 'array' or jsonb_array_length(d->'prog') > 8 then return false; end if;
    for b in select value from jsonb_array_elements(d->'prog') loop
      if coalesce(b->>'c','') not in ('say','open','jump','speed','wait','home') then return false; end if;
      if length(coalesce(b->>'v','')) > 40 or (coalesce(b->>'v','') <> '' and not text_ok(b->>'v')) then return false; end if;
    end loop;
  end if;
  return s=1 and f>=1 and f<=3 and dyn<=24;
exception when others then return false;
end $$;

create or replace function public._map_data(p jsonb) returns jsonb
language sql immutable as $$
  select jsonb_build_object('w',14,'h',14,'theme',coalesce((p->>'theme')::int,0),'cells',p->'cells',
    'msgs',coalesce(p->'msgs','{}'::jsonb),'prog',coalesce(p->'prog','[]'::jsonb),
    'music',coalesce((p->>'music')::int,0),'sky',coalesce((p->>'sky')::int,0),'rain',coalesce((p->>'rain')::int,0),
    'remix',coalesce(p->>'remix','false')='true','from',coalesce(p->>'from',''))
$$;

-- 만든 사람이 리믹스를 허락한 맵 번호
create or replace function public.map_remixable() returns setof bigint
language sql security definer set search_path = public as $$
  select id from maps where auth.uid() is not null and data->>'remix' = 'true'
$$;

-- 맵별 빠른 기록 5명
create or replace function public.map_rank(p_id bigint)
returns table(name text, best_ms integer, mine boolean)
language sql security definer set search_path = public as $$
  select _uname(p.user_id), p.best_ms, p.user_id = auth.uid()
  from map_plays p where auth.uid() is not null and p.map_id = p_id and p.cleared and p.best_ms is not null
  order by p.best_ms limit 5
$$;
revoke all on function public.map_remixable() from public, anon;
revoke all on function public.map_rank(bigint) from public, anon;
grant execute on function public.map_remixable() to authenticated;
grant execute on function public.map_rank(bigint) to authenticated;
