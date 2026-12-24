# FloxLand (플록스랜드)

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


## 스모크 테스트 (Playwright)
핵심 동선(로그인 화면 → 테마 전환 → 로비 → 아바타 → 친구 → 게임 상세 → 다시보기)을 확인합니다.

1. 한 번만: `npm install` 후 `npx playwright install chromium`
2. 테스트 계정은 코드에 넣지 말고 환경변수로 넘깁니다. 로컬에서는 `.env`에 적어 두고 셸에서 불러오세요. (`.env`는 git에 올라가지 않습니다.)
   ```
   SABLOX_URL=https://floxland.onrender.com
   SABLOX_TEST_USER=테스트아이디
   SABLOX_TEST_PASS=테스트비밀번호
   ```
3. 실행: `npm run test:smoke`
   - 계정 정보가 없으면 로그인 뒤 동선만 건너뛰고, 로그인 화면과 테마 전환은 확인합니다.
   - 실패하면 `playwright-report/` 폴더에서 화면을 볼 수 있습니다.

## DB 백업 (주간 자동)
- `.github/workflows/backup.yml`이 매주 일요일 DB를 내보내 암호화하고, Actions 아티팩트 `sablox-db-backup`으로 14일 보관합니다.
- 필요한 Secrets: `SUPABASE_DB_URL`(Session pooler 연결 문자열), `BACKUP_PASSPHRASE`(백업 암호).
- 복원(로컬에서, 암호는 환경변수로):
  ```
  openssl enc -d -aes-256-cbc -pbkdf2 -pass env:BACKUP_PASSPHRASE -in sablox-backup-XXXX.sql.gz.enc | gunzip > restore.sql
  psql "<새 DB 연결 문자열>" -f restore.sql
  ```
- 백업 암호를 잃어버리면 백업을 열 수 없습니다. 비밀번호 관리자에 따로 보관하세요.
