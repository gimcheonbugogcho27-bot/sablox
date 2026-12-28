# FloxLand APK 전용 소스
`www/` 의 화면 파일이 APK 안에 그대로 들어갑니다. 웹(`public/`)을 고쳐도 APK에는 자동 반영되지 않으니 여기도 함께 고쳐 주세요.
서버(로그인·AI 등)는 `www/js/app-base.js` 의 주소를 씁니다. `www/config.js` 는 빌드할 때 서버에서 받아옵니다.
Google Play 버전(AAB)은 `app-shell/mobile` 이며 웹 주소를 그대로 엽니다.
