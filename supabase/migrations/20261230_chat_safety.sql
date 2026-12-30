-- 채팅 안전: 개인정보(전화번호·메신저 아이디·이메일·집 주소) 차단, 방 채팅은 서버에서 검사하고 기록(자동 삭제는 아직 없음)
insert into public.bad_words (word) values ('존나'),('ㅈㄴ'),('ㅈㄹ'),('ㅁㅊ'),('ㄲㅈ'),('썅'),('개새'),('개년'),('창녀'),('니애미'),('니엄마'),('미친놈'),('미친년'),('닥쳐')
on conflict do nothing;

create or replace function public.text_ok(t text) returns boolean language sql stable security definer set search_path = public as $$
  with x as (select lower(coalesce(t, '')) as raw, regexp_replace(lower(coalesce(t, '')), '[\s._\-*()]+', '', 'g') as s)
  select not exists (select 1 from public.bad_words w, x where x.s like '%' || lower(w.word) || '%')
     and not (select
          s ~ '01[016789][0-9]{7,8}' or s ~ '0(2|[3-6][1-5])[0-9]{7,8}'                                   -- 전화번호
       or raw ~ '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}'                                                  -- 이메일
       or raw ~ '(open\.kakao|discord\.gg)'                                                              -- 오픈채팅 링크
       or raw ~ '(카톡|카카오|kakao|인스타|insta|디스코드|discord|라인|텔레그램|오픈채팅|오픈톡)\s*(아이디|id|친추|계정)'
       or raw ~ '(카톡|카카오톡|인스타|디스코드)\s*[:=]?\s*[a-z0-9_.]{4,}'                                  -- 메신저 아이디
       or raw ~ '[0-9]{1,4}\s*동\s*[0-9]{1,4}\s*호' or raw ~ '(아파트|빌라|오피스텔)\s*[0-9]{2,4}\s*동'
       or raw ~ '[가-힣]+(로|길)\s*[0-9]+번길'                                                             -- 집 주소
     from x);
$$;

create table if not exists public.room_code_chat (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null, room text not null, body text not null, created_at timestamptz not null default now());
create index if not exists room_code_chat_user on public.room_code_chat (user_id, created_at);
alter table public.room_code_chat enable row level security; -- 정책 없음: 아래 함수로만 읽고 써요

create or replace function public.room_chat_send(p_room text, p_body text) returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); b text := left(btrim(coalesce(p_body, '')), 80); r text := left(coalesce(p_room, ''), 80); nm text; i bigint;
begin
  if uid is null then return jsonb_build_object('error', 'login'); end if;
  if b = '' or r = '' then return jsonb_build_object('error', 'empty'); end if;
  if exists (select 1 from chat_mutes m where m.user_id = uid and m.until > now()) then return jsonb_build_object('error', 'muted'); end if;
  if not text_ok(b) then return jsonb_build_object('error', 'badword'); end if;
  if (select count(*) from room_code_chat where user_id = uid and created_at > now() - interval '30 seconds') >= 10 then return jsonb_build_object('error', 'slow'); end if;
  select coalesce(display_name, username, '손님') into nm from profiles where id = uid;
  insert into room_code_chat (user_id, name, room, body) values (uid, left(coalesce(nm, '손님'), 16), r, b) returning id into i;
  return jsonb_build_object('id', i);
end $$;

create or replace function public.room_chat_get(p_id bigint, p_room text) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('uid', c.user_id, 'name', c.name, 'text', c.body) from room_code_chat c
  where auth.uid() is not null and c.id = p_id and c.room = p_room and c.created_at > now() - interval '5 minutes' and not _blocked(auth.uid(), c.user_id)
$$;

create or replace function public.room_chat_admin() returns table(name text, room text, body text, at timestamptz) language sql stable security definer set search_path = public as $$
  select c.name, c.room, c.body, c.created_at from room_code_chat c where coalesce(public.is_admin(), false) order by c.id desc limit 100
$$;

revoke all on function public.room_chat_send(text, text) from public, anon;
revoke all on function public.room_chat_get(bigint, text) from public, anon;
revoke all on function public.room_chat_admin() from public, anon;
grant execute on function public.room_chat_send(text, text) to authenticated;
grant execute on function public.room_chat_get(bigint, text) to authenticated;
grant execute on function public.room_chat_admin() to authenticated;

update public.server_chat_state set enabled = false where id = 1; -- 전체 채팅 끄기
