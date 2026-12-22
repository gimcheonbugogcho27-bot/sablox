-- 회원 탈퇴: 본인 계정과 본인이 만든 데이터를 삭제합니다 (되돌릴 수 없음)
-- 적용 상태: Supabase 콘솔/MCP에서 아직 적용 전 (적용 후 이 주석을 지워 주세요)
create or replace function public.acct_self_delete()
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login required'; end if;
  if exists (select 1 from public.admins where user_id = uid) then raise exception 'admin cannot self-delete'; end if;
  delete from public.dms where from_id = uid or to_id = uid;
  delete from public.server_chat_log where user_id = uid;
  delete from public.chat_mutes where user_id = uid;
  delete from public.map_stars where user_id = uid;
  delete from public.map_plays where user_id = uid;
  delete from public.maps where author_id = uid;
  delete from public.studio_likes where user_id = uid or quiz_id in (select id from public.studio_quizzes where author = uid);
  delete from public.studio_plays where user_id = uid or quiz_id in (select id from public.studio_quizzes where author = uid);
  delete from public.studio_quizzes where author = uid;
  delete from public.poll_votes where user_id = uid;
  delete from public.private_server_allow where user_id = uid;
  delete from public.game_plays where user_id = uid;
  delete from public.user_settings where user_id = uid;
  delete from public.season_claims where user_id = uid;
  delete from public.data_requests where user_id = uid;
  delete from auth.users where id = uid;
end
$function$;
revoke all on function public.acct_self_delete() from public;
grant execute on function public.acct_self_delete() to authenticated;
