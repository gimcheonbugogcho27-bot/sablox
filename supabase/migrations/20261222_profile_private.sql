-- 프로필 추가 정보 (본인만 보임): 국가, 연령대, 지역(시·도 등 자유 입력, GPS 위치 아님)
create table if not exists public.profile_private (
  user_id uuid primary key references auth.users(id) on delete cascade,
  country text,
  age_band text,
  region text,
  updated_at timestamptz not null default now()
);
alter table public.profile_private enable row level security;

create or replace function public.profile_info_get()
returns table(country text, age_band text, region text)
language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login required'; end if;
  return query select p.country, p.age_band, p.region from public.profile_private p where p.user_id = uid;
end $$;

create or replace function public.profile_info_set(p_country text, p_age_band text, p_region text)
returns void language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid := auth.uid(); c text := left(btrim(coalesce(p_country, '')), 20); a text := btrim(coalesce(p_age_band, '')); r text := left(btrim(coalesce(p_region, '')), 20);
begin
  if uid is null then raise exception 'login required'; end if;
  if c not in ('대한민국','미국','중국','일본','베트남','기타','') then raise exception 'bad country'; end if;
  if a not in ('12세 이하','13~15세','16~18세','19세 이상','답하지 않음','') then raise exception 'bad age band'; end if;
  if not public.text_ok(r) then raise exception 'badword'; end if;
  insert into public.profile_private(user_id, country, age_band, region, updated_at)
  values (uid, nullif(c,''), nullif(a,''), nullif(r,''), now())
  on conflict (user_id) do update set country = excluded.country, age_band = excluded.age_band, region = excluded.region, updated_at = now();
end $$;

revoke all on function public.profile_info_get() from public, anon;
revoke all on function public.profile_info_set(text, text, text) from public, anon;
grant execute on function public.profile_info_get() to authenticated;
grant execute on function public.profile_info_set(text, text, text) to authenticated;
