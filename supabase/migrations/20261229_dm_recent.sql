-- 채팅 탭의 '최근 대화': 친구별 마지막 1:1 메시지와 안 읽은 수 (읽음 표시는 바꾸지 않아요)
create or replace function public.dm_recent()
returns table(username text, display_name text, last_body text, mine boolean, created_at timestamptz, unread bigint)
language plpgsql stable security definer set search_path to 'public' as $$
declare v uuid := auth.uid();
begin
  if v is null then raise exception 'login required'; end if;
  return query
  with m as (
    select case when d.from_id = v then d.to_id else d.from_id end as other, d.id, d.from_id, d.to_id, d.body, d.created_at, d.read_at
    from dms d where d.from_id = v or d.to_id = v
  ), last as (
    select distinct on (m.other) m.other, m.id, m.body, m.from_id = v as mine, m.created_at from m order by m.other, m.id desc
  )
  select p.username, p.display_name, l.body, l.mine, l.created_at,
         (select count(*) from m x where x.other = l.other and x.to_id = v and x.read_at is null)
  from last l join profiles p on p.id = l.other
  where _is_friend(v, l.other)
  order by l.id desc limit 5;
end $$;
revoke all on function public.dm_recent() from public, anon;
grant execute on function public.dm_recent() to authenticated;
