-- 탈퇴하면 남던 기록까지 함께 지워요 (신고 기록은 안전 운영용으로 남겨요)
create or replace function public.acct_self_delete() returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login required'; end if;
  if exists (select 1 from public.admins where user_id = uid) then raise exception 'admin cannot self-delete'; end if;
  delete from public.dms where from_id = uid or to_id = uid;
  delete from public.server_chat_log where user_id = uid;
  delete from public.chat_room_msgs where user_id = uid;
  delete from public.chat_room_members where user_id = uid;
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
  delete from public.season_claims where user_id = uid;
  delete from public.data_requests where user_id = uid;
  delete from public.contest_votes where user_id = uid;
  delete from public.contest_entries where user_id = uid;
  delete from public.bug_reports where user_id = uid;
  delete from public.client_errors where user_id = uid;
  delete from public.cheat_log where user_id = uid;
  delete from public.party_invites where from_id = uid or to_id = uid;
  delete from public.private_servers where owner = uid;
  delete from public.speeddraw_art where user_id = uid;
  delete from public.speeddraw_themes where user_id = uid;
  delete from auth.users where id = uid;
end $$;
