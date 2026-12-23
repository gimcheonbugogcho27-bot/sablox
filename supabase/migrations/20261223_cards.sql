-- 칭찬 카드·선물 포장 카드 (59·60): 친구에게 정해진 말만 보내요. 로벅스는 오가지 않아요.
create table if not exists public.sablox_cards(
  id bigint generated always as identity primary key,
  from_id uuid not null references auth.users(id) on delete cascade,
  to_id uuid not null references auth.users(id) on delete cascade,
  msg int not null check (msg between 0 and 7),
  wrap int not null check (wrap between 0 and 3),
  opened boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists sablox_cards_to on public.sablox_cards(to_id, created_at desc);
alter table public.sablox_cards enable row level security;

create or replace function public.card_send(p_to text, p_msg int, p_wrap int) returns text
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); him uuid;
begin
  if me is null then return 'login'; end if;
  if p_msg is null or p_wrap is null or p_msg not between 0 and 7 or p_wrap not between 0 and 3 then return 'bad'; end if;
  select id into him from profiles where username = p_to;
  if him is null or him = me or not _is_friend(me, him) then return 'not_friend'; end if;
  perform pg_advisory_xact_lock(hashtext('card:' || me::text));
  if (select count(*) from sablox_cards where from_id = me and created_at > now() - interval '1 day') >= 10 then return 'limit'; end if;
  insert into sablox_cards(from_id, to_id, msg, wrap) values (me, him, p_msg, p_wrap);
  return 'ok';
end $$;

create or replace function public.card_inbox()
returns table(id bigint, from_name text, msg int, wrap int, opened boolean, created_at timestamptz)
language sql security definer set search_path = public as $$
  select c.id, _uname(c.from_id), c.msg, c.wrap, c.opened, c.created_at
  from sablox_cards c where c.to_id = auth.uid() order by c.id desc limit 30
$$;

create or replace function public.card_open(p_id bigint) returns void
language sql security definer set search_path = public as $$
  update sablox_cards set opened = true where id = p_id and to_id = auth.uid()
$$;

revoke all on function public.card_send(text,int,int), public.card_inbox(), public.card_open(bigint) from public, anon;
grant execute on function public.card_send(text,int,int), public.card_inbox(), public.card_open(bigint) to authenticated;
