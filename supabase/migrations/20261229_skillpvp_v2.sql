-- SKIIL PVP 3D: 무료 뽑기 1번 + 루비 150 다시 뽑기, 게임 코인, 스킬 업그레이드, 관리자 도구
alter table public.sk_race add column if not exists coins int not null default 0;
alter table public.sk_race add column if not exists levels jsonb not null default '{}'::jsonb;
alter table public.sk_race add column if not exists last_reward timestamptz;
alter table public.sk_race add column if not exists reward_day date;
alter table public.sk_race add column if not exists day_coins int not null default 0;
alter table public.sk_race alter column race drop not null;

create or replace function public.sk_state() returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r sk_race; bal int;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into r from sk_race where user_id = auth.uid();
  select robux into bal from profiles where id = auth.uid();
  return jsonb_build_object('race', r.race, 'coins', coalesce(r.coins, 0), 'levels', coalesce(r.levels, '{}'::jsonb),
    'ruby', coalesce(bal, 0), 'admin', coalesce(is_admin(), false), 'free', r.race is null);
end $$;

create or replace function public.sk_roll() returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r sk_race; x int; v text; bal int;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  perform pg_advisory_xact_lock(hashtext('sk:' || auth.uid()::text));
  select * into r from sk_race where user_id = auth.uid();
  if r.race is not null and not coalesce(is_admin(), false) then
    update profiles set robux = robux - 150 where id = auth.uid() and robux >= 150 returning robux into bal;
    if bal is null then raise exception 'not enough robux'; end if;
    insert into robux_ledger(user_id, amount, reason) values (auth.uid(), -150, 'game:skillpvp_roll');
  end if;
  -- 천만 칸: 그림자족 10칸(0.0001%), 천족·용족 6%, 엘프 7%, 인간 15%, 나머지 고블린
  x := floor(random() * 10000000)::int;
  v := case when x < 10 then 'shadow' when x < 600010 then 'angel' when x < 1200010 then 'dragon'
            when x < 1900010 then 'elf' when x < 3400010 then 'human' else 'goblin' end;
  insert into sk_race(user_id, race) values (auth.uid(), v)
    on conflict (user_id) do update set race = excluded.race, updated_at = now();
  return sk_state();
end $$;

create or replace function public.sk_upgrade(p_skill text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r sk_race; lv int; cost int;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if p_skill not in ('stone','sword','ward','dash','arrow','tree','heal','fireball','tornado','drake','sun','fly','nova','claw','sshield','make','sstep','guard','absorb') then raise exception 'bad skill'; end if;
  perform pg_advisory_xact_lock(hashtext('sk:' || auth.uid()::text));
  select * into r from sk_race where user_id = auth.uid();
  if r.user_id is null then raise exception 'no race'; end if;
  lv := coalesce((r.levels->>p_skill)::int, 1);
  if lv >= 5 then raise exception 'max level'; end if;
  cost := (array[50,100,200,400])[lv];
  if r.coins < cost then raise exception 'not enough coins'; end if;
  update sk_race set coins = coins - cost, levels = jsonb_set(levels, array[p_skill], to_jsonb(lv + 1)) where user_id = auth.uid();
  return sk_state();
end $$;

-- 경기 보상: 1분에 한 번, 하루 600코인까지
create or replace function public.sk_reward(p_win boolean, p_kos int) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r sk_race; today date := (now() at time zone 'Asia/Seoul')::date; got int; used int;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  perform pg_advisory_xact_lock(hashtext('sk:' || auth.uid()::text));
  select * into r from sk_race where user_id = auth.uid();
  if r.user_id is null or (r.last_reward is not null and r.last_reward > now() - interval '60 seconds') then
    return jsonb_build_object('gain', 0, 'coins', coalesce(r.coins, 0));
  end if;
  used := case when r.reward_day = today then r.day_coins else 0 end;
  got := least((case when p_win then 30 else 10 end) + 2 * least(greatest(coalesce(p_kos, 0), 0), 15), greatest(0, 600 - used));
  update sk_race set coins = coins + got, last_reward = now(), reward_day = today, day_coins = used + got where user_id = auth.uid() returning coins into used;
  return jsonb_build_object('gain', got, 'coins', used);
end $$;

create or replace function public.sk_admin_set_race(p_username text, p_race text) returns text
language plpgsql security definer set search_path to 'public' as $$
declare t uuid;
begin
  if not coalesce(is_admin(), false) then raise exception 'admin only'; end if;
  if p_race not in ('goblin','human','elf','dragon','angel','shadow') then raise exception 'bad race'; end if;
  if coalesce(btrim(p_username), '') = '' then t := auth.uid();
  else select id into t from profiles where username = btrim(p_username); end if;
  if t is null then return 'no_user'; end if;
  insert into sk_race(user_id, race) values (t, p_race) on conflict (user_id) do update set race = excluded.race, updated_at = now();
  return 'ok';
end $$;

revoke all on function public.sk_state(), public.sk_roll(), public.sk_upgrade(text), public.sk_reward(boolean,int), public.sk_admin_set_race(text,text) from public, anon;
grant execute on function public.sk_state(), public.sk_roll(), public.sk_upgrade(text), public.sk_reward(boolean,int), public.sk_admin_set_race(text,text) to authenticated;

create or replace function public.sk_admin_give_coins(p_username text, p_amount int) returns text
language plpgsql security definer set search_path to 'public' as $$
declare t uuid;
begin
  if not coalesce(is_admin(), false) then raise exception 'admin only'; end if;
  if p_amount is null or p_amount < 1 or p_amount > 100000 then raise exception 'bad amount'; end if;
  if coalesce(btrim(p_username), '') = '' then t := auth.uid();
  else select id into t from profiles where username = btrim(p_username); end if;
  if t is null then return 'no_user'; end if;
  insert into sk_race(user_id, coins) values (t, p_amount)
    on conflict (user_id) do update set coins = least(sk_race.coins + excluded.coins, 1000000), updated_at = now();
  return 'ok';
end $$;
revoke all on function public.sk_admin_give_coins(text,int) from public, anon;
grant execute on function public.sk_admin_give_coins(text,int) to authenticated;
