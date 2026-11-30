# SABLOX (사블록스)

BlockWorld 2의 게임들을 묶은 통합 플랫폼입니다. 로그인, 로벅스, 아바타를 제공합니다.

## 1단계 (완료)
- Supabase 스키마: 프로필, 아바타, 로벅스 기록, 계정별 게임 저장, 관리자
- 로벅스는 서버 함수로만 바뀝니다 (`award_robux`, `admin_grant_robux`)

## 2단계 (현재)
- 로그인·회원가입 (아이디 + 비밀번호)
- 로비: 게임 목록, 로벅스 잔액, 아바타 편집
- 게임은 `public/games/`의 HTML을 그대로 iframe으로 실행합니다 (게임 안에 아바타·로벅스 연결은 3단계)

## Render 환경변수
- `SUPABASE_URL`: Supabase 프로젝트 URL
- `SUPABASE_ANON_KEY`: publishable 또는 anon 공개 키
- service_role 키는 어디에도 넣지 않습니다.

## Supabase 설정
- Authentication > Providers > Email에서 "Confirm email"을 끄세요. 아이디 로그인은 내부적으로 `아이디@sablox.invalid` 이메일을 씁니다.

## 실행
- Build: 없음 (`npm install` 후 `npm start`)
- Start: `npm start`
