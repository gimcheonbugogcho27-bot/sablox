-- 보안 강화 (아직 적용 전): 로그인이 필요한 함수와 트리거 함수를 anon(비로그인) 역할에서 실행하지 못하게 합니다.
-- 로그인한 사용자(authenticated)의 권한은 그대로 둡니다. 적용 후 이 주석을 바꿔 주세요.
do $$
declare
  f text;
  fns text[] := array[
    'accept_terms','acct_ban','acct_list','acct_self_delete','acct_unban','acct_wipe',
    'admin_chat_set','admin_daily_plays','admin_game_lock_list','admin_game_lock_set','admin_game_stats',
    'admin_grant_robux','admin_lobby_notice_set','admin_online_list','admin_student_activity','admin_student_games',
    'award_robux','chat_recent','class_lock_set','force_reload','log_play','news_delete','news_save',
    'notice_broadcast','notice_read_stats','report_list','report_resolve','report_submit','sablox_shutdown',
    'sd_art_list','sd_art_save','season_claim','shop_claim','shutdown_set','spend_robux',
    'studio_delete','studio_finish','studio_like','studio_list','studio_publish',
    'admin_autofriend','chat_purge_trg','chat_report_trg','handle_new_user'
  ];
begin
  foreach f in array fns loop
    if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = f) then
      execute format('revoke execute on function public.%I from anon, public', f);
    end if;
  end loop;
end $$;
