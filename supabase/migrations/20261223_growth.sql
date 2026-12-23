-- 71~80: 내 활동 기록 요약(본인 것만). 로벅스·상점·거래는 건드리지 않아요.
create or replace function public.my_growth() returns jsonb
language sql stable security definer set search_path = public as $$
  with p as (select game, (created_at at time zone 'Asia/Seoul')::date d from game_plays where user_id = auth.uid()),
       m as (select * from p where d >= date_trunc('month', now() at time zone 'Asia/Seoul')::date)
  select case when auth.uid() is null then null else jsonb_build_object(
    'today', (now() at time zone 'Asia/Seoul')::date,
    'days', coalesce((select jsonb_agg(d order by d desc) from (select distinct d from p order by d desc limit 200) x), '[]'),
    'total_days', (select count(distinct d) from p),
    'total_games', (select count(distinct game) from p),
    'month_days', (select count(distinct d) from m),
    'month_games', (select count(distinct game) from m),
    'month_top', (select game from m group by game order by count(distinct d) desc, game limit 1),
    'maps_made', (select count(*) from maps where author_id = auth.uid()),
    'maps_cleared', (select count(*) from map_plays where user_id = auth.uid() and cleared),
    'cards_got', (select count(*) from sablox_cards where to_id = auth.uid()),
    'cards_sent', (select count(*) from sablox_cards where from_id = auth.uid()),
    'cards_from', (select count(distinct from_id) from sablox_cards where to_id = auth.uid())) end
$$;
revoke all on function public.my_growth() from public, anon;
grant execute on function public.my_growth() to authenticated;
