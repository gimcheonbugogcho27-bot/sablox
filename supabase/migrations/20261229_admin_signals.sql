-- 관리자 실시간 명령(텔레포트·내보내기·경고 등)의 진위 확인용 기록
create table if not exists public.sablox_admin_signals (
  id uuid primary key default gen_random_uuid(),
  event text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.sablox_admin_signals enable row level security;
revoke all on public.sablox_admin_signals from anon, authenticated;

create or replace function public.admin_signal_add(p_event text, p_payload jsonb) returns uuid
language plpgsql security definer set search_path to 'public' as $$
declare r uuid;
begin
  if not is_admin() then raise exception 'admin only'; end if;
  if p_event not in ('a','fx','bring','kick','warn','lobby','timer','d','g') or pg_column_size(p_payload) > 200000 then raise exception 'bad signal'; end if;
  delete from sablox_admin_signals where created_at < now() - interval '1 day';
  insert into sablox_admin_signals(event, payload) values (p_event, p_payload) returning id into r;
  return r;
end $$;

create or replace function public.admin_signal_get(p_id uuid) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('event', event, 'payload', payload) from sablox_admin_signals
  where id = p_id and created_at > now() - interval '2 minutes' and auth.uid() is not null
$$;

revoke all on function public.admin_signal_add(text,jsonb), public.admin_signal_get(uuid) from public, anon;
grant execute on function public.admin_signal_add(text,jsonb), public.admin_signal_get(uuid) to authenticated;
