-- 방 채팅 기록은 30일이 지나면 지워요 (새 채팅이 올 때 정리)
create or replace function public.room_chat_purge() returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from room_code_chat where created_at < now() - interval '30 days';
  return null;
end $$;
revoke all on function public.room_chat_purge() from public, anon, authenticated;
drop trigger if exists room_chat_purge_trg on public.room_code_chat;
create trigger room_chat_purge_trg after insert on public.room_code_chat for each statement execute function public.room_chat_purge();
