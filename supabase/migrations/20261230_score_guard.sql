-- 순위 점수 검사: 음수·터무니없는 값·이상한 이름은 저장하지 않아요 (화면에서 보내는 점수라 완전한 검증은 아니에요)
-- (아직 DB에 적용하지 않음)
create or replace function public.lb_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.n1, 0) < 0 or coalesce(new.n2, 0) < 0 or coalesce(new.n3, 0) < 0
     or coalesce(new.n1, 0) > 1e15 or coalesce(new.n2, 0) > 1e15 or coalesce(new.n3, 0) > 1e15 then
    raise exception 'bad score';
  end if;
  if not public.text_ok(new.name) then new.name := '플레이어'; end if;
  return new;
end $$;
drop trigger if exists lb_guard_trg on public.leaderboard;
create trigger lb_guard_trg before insert or update on public.leaderboard for each row execute function public.lb_guard();
