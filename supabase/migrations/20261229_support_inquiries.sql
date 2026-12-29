-- 고객센터 문의: 표는 직접 읽을 수 없고 아래 함수로만 씁니다. (운영 DB에는 적용됨)
create table if not exists public.support_inquiries (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'etc',
  body text not null check (char_length(body) between 5 and 500),
  answer text,
  answered_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists support_inquiries_user_idx on public.support_inquiries(user_id, id desc);
alter table public.support_inquiries enable row level security;
revoke all on public.support_inquiries from anon, authenticated;

create or replace function public.inquiry_add(p_kind text, p_body text) returns bigint
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := auth.uid(); r bigint; b text := btrim(coalesce(p_body,''));
begin
  if v is null then raise exception 'login required'; end if;
  if char_length(b) < 5 or char_length(b) > 500 then raise exception 'bad length'; end if;
  perform pg_advisory_xact_lock(hashtext('inquiry' || v::text));
  if (select count(*) from support_inquiries where user_id = v and created_at > now() - interval '24 hours') >= 5 then raise exception 'daily limit'; end if;
  insert into support_inquiries(user_id, kind, body)
  values (v, case when p_kind in ('account','game','bug','safety','etc') then p_kind else 'etc' end, b) returning id into r;
  return r;
end $$;

create or replace function public.inquiry_mine() returns table(id bigint, kind text, body text, answer text, created_at timestamptz, answered_at timestamptz)
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  return query select s.id, s.kind, s.body, s.answer, s.created_at, s.answered_at from support_inquiries s where s.user_id = auth.uid() order by s.id desc limit 20;
end $$;

create or replace function public.inquiry_list() returns table(id bigint, username text, display_name text, kind text, body text, answer text, created_at timestamptz)
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not is_admin() then raise exception 'admin only'; end if;
  return query select s.id, p.username, p.display_name, s.kind, s.body, s.answer, s.created_at
    from support_inquiries s left join profiles p on p.id = s.user_id order by (s.answer is null) desc, s.id desc limit 100;
end $$;

create or replace function public.inquiry_answer(p_id bigint, p_answer text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare a text := btrim(coalesce(p_answer,''));
begin
  if not is_admin() then raise exception 'admin only'; end if;
  if char_length(a) < 1 or char_length(a) > 500 then raise exception 'bad length'; end if;
  update support_inquiries set answer = a, answered_at = now() where support_inquiries.id = p_id;
end $$;

revoke all on function public.inquiry_add(text,text), public.inquiry_mine(), public.inquiry_list(), public.inquiry_answer(bigint,text) from public, anon;
grant execute on function public.inquiry_add(text,text), public.inquiry_mine(), public.inquiry_list(), public.inquiry_answer(bigint,text) to authenticated;
