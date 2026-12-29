-- SKIIL PVP 종족 뽑기 (확률과 하루 1번 다시 뽑기는 서버에서 정해요)
create table if not exists public.sk_race (
  user_id uuid primary key references auth.users(id) on delete cascade,
  race text not null,
  reroll_day date,
  updated_at timestamptz not null default now()
);
alter table public.sk_race enable row level security;
revoke all on public.sk_race from anon, authenticated;

create or replace function public.sk_state() returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r sk_race; today date := (now() at time zone 'Asia/Seoul')::date;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into r from sk_race where user_id = auth.uid();
  return jsonb_build_object('race', r.race, 'can_roll', r.user_id is null or r.reroll_day is distinct from today);
end $$;

create or replace function public.sk_roll() returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r sk_race; today date := (now() at time zone 'Asia/Seoul')::date; x int; v text;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  perform pg_advisory_xact_lock(hashtext('sk:' || auth.uid()::text));
  select * into r from sk_race where user_id = auth.uid();
  if r.user_id is not null and r.reroll_day = today then raise exception 'already rolled'; end if;
  x := floor(random() * 1000)::int;
  v := case when x < 659 then 'goblin' when x < 809 then 'human' when x < 879 then 'elf' when x < 939 then 'dragon' when x < 999 then 'angel' else 'shadow' end;
  if r.user_id is null then insert into sk_race(user_id, race) values (auth.uid(), v);
  else update sk_race set race = v, reroll_day = today, updated_at = now() where user_id = auth.uid(); end if;
  return jsonb_build_object('race', v, 'can_roll', r.user_id is null);
end $$;

revoke all on function public.sk_state(), public.sk_roll() from public, anon;
grant execute on function public.sk_state(), public.sk_roll() to authenticated;
