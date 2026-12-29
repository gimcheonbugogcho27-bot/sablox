-- 채팅 알림의 이름·내용·관리자 표시는 DB 값만 믿어요
create or replace function public.chat_get(p_id bigint) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('uid', l.user_id, 'name', l.name, 'body', l.body,
    'adm', exists(select 1 from admins a where a.user_id = l.user_id))
  from server_chat_log l
  where l.id = p_id and l.created_at > now() - interval '2 minutes' and auth.uid() is not null
$$;
revoke all on function public.chat_get(bigint) from public, anon;
grant execute on function public.chat_get(bigint) to authenticated;

-- 그림 게임의 관리자 명령('d','g')도 확인 기록을 남겨요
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

-- 관리자가 아니면 관리자를 흉내 내는 닉네임을 쓸 수 없어요
create or replace function public._name_guard() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if tg_op = 'UPDATE' and new.display_name is not distinct from old.display_name then return new; end if;
  if exists(select 1 from admins a where a.user_id = new.id) then return new; end if;
  if coalesce(new.display_name,'') ~ '[✓✔✅☑🛡]'
     or regexp_replace(lower(coalesce(new.display_name,'')), '[^가-힣a-z0-9]', '', 'g') ~ '(관리자|선생님|운영자|admin|emoty|floxland|플록스랜드)' then
    if tg_op = 'INSERT' then new.display_name := '플레이어'; else raise exception 'reserved name'; end if;
  end if;
  return new;
end $$;
revoke all on function public._name_guard() from public, anon, authenticated;
drop trigger if exists name_guard on public.profiles;
create trigger name_guard before insert or update of display_name on public.profiles for each row execute function public._name_guard();
