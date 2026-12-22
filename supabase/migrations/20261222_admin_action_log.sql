-- 관리자 작업 기록: 관리자가 바꾼 내용을 자동으로 남겨요. 기존 관리 기능은 바꾸지 않아요.
create table if not exists public.sablox_admin_log (
  id bigint generated always as identity primary key,
  admin_id uuid,
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);
alter table public.sablox_admin_log enable row level security;
revoke all on public.sablox_admin_log from anon, authenticated;

create or replace function public._admin_log_trg() returns trigger
language plpgsql security definer set search_path = public as $$
declare j jsonb;
begin
  begin
    if auth.uid() is not null and public.is_admin() then
      if tg_op = 'DELETE' then j := to_jsonb(old); else j := to_jsonb(new); end if;
      -- 관리자 자신의 게임 보상은 작업 기록이 아니에요
      if not (tg_table_name = 'robux_ledger' and j->>'user_id' = auth.uid()::text) then
        insert into public.sablox_admin_log(admin_id, action, detail)
        values (auth.uid(), tg_table_name || ' ' || lower(tg_op), left((j - 'data' - 'frames' - 'body')::text, 300));
      end if;
    end if;
  exception when others then null; -- 기록에 실패해도 관리 작업은 그대로 진행해요
  end;
  return null;
end $$;
revoke execute on function public._admin_log_trg() from anon, authenticated, public;

do $$
declare r record;
begin
  for r in select * from (values
    ('abuse_reports','update'), ('account_bans','insert or update or delete'), ('chat_mutes','insert or update or delete'),
    ('class_lock','insert or update'), ('game_locks','insert or update or delete'), ('live_events','insert or update or delete'),
    ('lobby_notice','insert or update or delete'), ('server_chat_state','update'), ('shutdown_config','insert or update'),
    ('robux_ledger','insert'), ('maps','delete'), ('map_admin_log','insert'), ('studio_quizzes','delete')
  ) v(t, ev) loop
    execute format('drop trigger if exists sablox_admin_log on public.%I', r.t);
    execute format('create trigger sablox_admin_log after %s on public.%I for each row execute function public._admin_log_trg()', r.ev, r.t);
  end loop;
end $$;

-- 채팅 명령(/kick, /lobby 등)은 DB를 바꾸지 않는 것도 있어서 따로 남겨요
create or replace function public.admin_log_add(p_detail text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  insert into public.sablox_admin_log(admin_id, action, detail) values (auth.uid(), '명령', left(coalesce(p_detail,''), 300));
end $$;

create or replace function public.admin_action_log()
returns table(id bigint, actor text, action text, detail text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query select l.id, coalesce(p.display_name, p.username, '?'), l.action, l.detail, l.created_at
    from public.sablox_admin_log l left join public.profiles p on p.id = l.admin_id
    order by l.id desc limit 100;
end $$;
revoke execute on function public.admin_log_add(text) from anon, public;
revoke execute on function public.admin_action_log() from anon, public;
grant execute on function public.admin_log_add(text) to authenticated;
grant execute on function public.admin_action_log() to authenticated;
