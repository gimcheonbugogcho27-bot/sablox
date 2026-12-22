-- 친구 아바타 코디 '좋아요' (친구끼리만). MCP 마이그레이션 avatar_likes 와 같은 내용.
create table if not exists public.sablox_avatar_likes (
  owner uuid not null references auth.users(id) on delete cascade,
  liker uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (owner, liker)
);
alter table public.sablox_avatar_likes enable row level security;
revoke all on public.sablox_avatar_likes from anon, authenticated;

create or replace function public.avatar_friend_looks()
returns table(username text, display_name text, title text, config jsonb, likes int, liked boolean, me boolean)
language plpgsql stable security definer set search_path = public as $$
declare v uuid := auth.uid();
begin
  if v is null then raise exception 'login required'; end if;
  return query
  select p.username::text, p.display_name::text, p.title::text, a.config,
    (select count(*)::int from sablox_avatar_likes l where l.owner = p.id),
    exists(select 1 from sablox_avatar_likes l where l.owner = p.id and l.liker = v),
    p.id = v
  from profiles p join avatars a on a.user_id = p.id
  where p.id = v or p.id in (
    select case when f.requester = v then f.addressee else f.requester end
    from sablox_friends f where f.status = 'accepted' and (f.requester = v or f.addressee = v))
  order by (p.id = v) desc, 5 desc, 1;
end $$;

create or replace function public.avatar_like_toggle(p_username text) returns boolean
language plpgsql security definer set search_path = public as $$
declare v uuid := auth.uid(); o uuid;
begin
  if v is null then raise exception 'login required'; end if;
  select id into o from profiles where lower(username) = lower(p_username);
  if o is null or o = v or not exists(select 1 from sablox_friends f where f.status = 'accepted'
      and ((f.requester = v and f.addressee = o) or (f.addressee = v and f.requester = o))) then
    raise exception 'friends only';
  end if;
  delete from sablox_avatar_likes where owner = o and liker = v;
  if found then return false; end if;
  insert into sablox_avatar_likes(owner, liker) values (o, v);
  return true;
end $$;
revoke execute on function public.avatar_friend_looks() from anon, public;
revoke execute on function public.avatar_like_toggle(text) from anon, public;
grant execute on function public.avatar_friend_looks() to authenticated;
grant execute on function public.avatar_like_toggle(text) to authenticated;
