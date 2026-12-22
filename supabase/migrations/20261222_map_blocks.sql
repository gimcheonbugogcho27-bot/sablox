-- 맵 만들기: 지형·문·열쇠·말하는 친구·동작 블록 저장 허용
create or replace function public._map_valid(d jsonb) returns boolean
language plpgsql stable set search_path = public as $$
declare i int; c jsonb; s int:=0; f int:=0; dyn int:=0; t text; h int; th int; r record; b jsonb;
begin
  if jsonb_typeof(d->'cells') <> 'array' then return false; end if;
  if (d->>'w')::int <> 14 or (d->>'h')::int <> 14 then return false; end if;
  th := coalesce((d->>'theme')::int, 0); if th < 0 or th > 3 then return false; end if;
  if jsonb_array_length(d->'cells') <> 196 then return false; end if;
  for i in 0..195 loop
    c := (d->'cells')->i;
    if jsonb_typeof(c) <> 'array' or jsonb_array_length(c) <> 3 then return false; end if;
    t := c->>0; h := (c->>1)::int;
    if t not in ('0','b','l','s','c','S','F','m','n','u','k','r','g','d','y','p','a') then return false; end if;
    if h < 0 or h > 8 or (c->>2)::int < 0 or (c->>2)::int > 7 then return false; end if;
    if t='S' then s:=s+1; end if; if t='F' then f:=f+1; end if;
    if t in ('m','n','u','r') then dyn:=dyn+1; end if;
  end loop;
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
    'msgs',coalesce(p->'msgs','{}'::jsonb),'prog',coalesce(p->'prog','[]'::jsonb))
$$;

do $$
declare fn text; src text;
begin
  foreach fn in array array['map_publish','map_admin_edit'] loop
    select pg_get_functiondef(oid) into src from pg_proc where proname = fn and pronamespace = 'public'::regnamespace;
    src := replace(src, 'jsonb_build_object(''w'',14,''h'',14,''theme'',coalesce((p_data->>''theme'')::int,0),''cells'',p_data->''cells'')', 'public._map_data(p_data)');
    execute src;
  end loop;
end $$;
