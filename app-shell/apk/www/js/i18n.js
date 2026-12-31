/* 다국어(ko/en/ja/es): 한국어 원문 → 번역 사전. 화면의 글자와 placeholder/title 등을 자동 번역해요. */
(function () {
  'use strict';
  const LANGS = { ko: '한국어', en: 'English', ja: '日本語', es: 'Español', zh: '中文', vi: 'Tiếng Việt', pt: 'Português' };
  const D = {};
  const add = (ko, en, ja, es) => { D[ko] = { en, ja, es }; };
  /* 로비·게임 안내 (추가) */
  add('🎬 다시보기', '🎬 Replays', '🎬 リプレイ', '🎬 Repeticiones');
  add('☀️ 밝게', '☀️ Light', '☀️ ライト', '☀️ Claro');
  add('🌙 어둡게', '🌙 Dark', '🌙 ダーク', '🌙 Oscuro');
  add('📜 루비 내역', '📜 Rubies history', '📜 ルビー履歴', '📜 Historial de rubíes');
  add('조작법', 'Controls', '操作方法', 'Controles');
  add('다시 받기', 'Reload', '再読み込み', 'Recargar');
  add('게임이 아직 시작되지 않았어요', 'The game hasn\'t started yet', 'ゲームがまだ始まっていません', 'El juego aún no ha empezado');
  add('인터넷이 느리거나 게임 파일이 손상됐을 수 있어요. 다시 받아 볼까요?', 'The connection may be slow or the game files may be damaged. Reload it?', '通信が遅いか、ゲームファイルが壊れている可能性があります。読み直しますか？', 'La conexión puede ser lenta o los archivos del juego dañados. ¿Recargar?');
  add('📱 가로 화면으로 돌리면 더 넓게 보여요', '📱 Turn to landscape for a wider view', '📱 横向きにすると画面が広く見えます', '📱 Gira a horizontal para ver más amplio');
  add('🎬 경기 장면을 저장했어요 (로비 🎬 다시보기)', '🎬 Match replay saved (see 🎬 Replays in the lobby)', '🎬 対戦のリプレイを保存しました（ロビーの🎬リプレイ）', '🎬 Repetición guardada (mira 🎬 Repeticiones en el lobby)');
  add('🎬 장면 저장에 실패했어요', '🎬 Failed to save the replay', '🎬 リプレイの保存に失敗しました', '🎬 No se pudo guardar la repetición');
  add('🎬 기록을 찾지 못했어요', '🎬 Replay not found', '🎬 リプレイが見つかりません', '🎬 No se encontró la repetición');
  add('🎬 기록을 불러오지 못했어요', '🎬 Couldn\'t load the replay', '🎬 リプレイを読み込めませんでした', '🎬 No se pudo cargar la repetición');
  add('🎬 기록이 너무 길어 저장하지 못했어요', '🎬 The replay is too long to save', '🎬 リプレイが長すぎて保存できませんでした', '🎬 La repetición es demasiado larga para guardarla');
  add('로그인 후 볼 수 있어요', 'Log in to see this', 'ログイン後に見られます', 'Inicia sesión para verlo');
  add('목록을 불러오지 못했어요.', 'Couldn\'t load the list.', 'リストを読み込めませんでした。', 'No se pudo cargar la lista.');
  add('아직 저장된 경기 장면이 없어요. 게임을 끝까지 하면 자동으로 저장돼요.', 'No saved matches yet. Finish a game and it\'s saved automatically.', 'まだ保存された対戦がありません。ゲームを最後まで遊ぶと自動で保存されます。', 'Aún no hay partidas guardadas. Al terminar un juego se guarda solo.');
  add('▶ 보기', '▶ Watch', '▶ 見る', '▶ Ver');
  add('초대 링크를 복사했어요', 'Invite link copied', '招待リンクをコピーしました', 'Enlace de invitación copiado');
  add('이 링크를 친구에게 보내세요', 'Send this link to a friend', 'このリンクを友達に送ってください', 'Envía este enlace a un amigo');
  add('아직 내역이 없어요.', 'No history yet.', 'まだ履歴がありません。', 'Aún no hay historial.');
  add('지금 이 게임을 하는 친구가 없어요. 플레이를 눌러 직접 시작해 보세요!', 'No friends are playing this right now. Press Play to start!', 'いま遊んでいる友達はいません。プレイを押して始めましょう！', 'Ningún amigo juega ahora. ¡Pulsa Jugar para empezar!');
  add('아직 친구가 없어요. 위의 + 버튼으로 친구를 추가해 보세요.', 'No friends yet. Tap + above to add one.', 'まだ友達がいません。上の＋ボタンで追加してみましょう。', 'Aún no tienes amigos. Pulsa + arriba para añadir uno.');
  add('다른 단어로 찾아보거나 태그를 \'전체\'로 바꿔 보세요.', 'Try another word or set the tag to \'All\'.', '別の言葉で探すか、タグを「すべて」に変えてみてください。', 'Prueba otra palabra o cambia la etiqueta a \'Todos\'.');
  add('게임 검색', 'Search games', 'ゲームを検索', 'Buscar juegos');
  add('전체', 'All', 'すべて', 'Todos');
  add('여러 명', 'Multiplayer', 'マルチ', 'Varios');
  add('혼자', 'Solo', 'ソロ', 'Solo');
  add('모바일', 'Mobile', 'モバイル', 'Móvil');
  add('👗 패션쇼', '👗 Fashion Show', '👗 ファッションショー', '👗 Desfile de moda');
  add('🧊 얼음땡', '🧊 Ice Tag', '🧊 アイスタッグ', '🧊 Pilla hielo');
  add('주제에 맞게 코디하고 런웨이를 걸어요 (3D)', 'Style outfits to the theme and walk the runway (3D)', 'テーマに合わせてコーデして、ランウェイを歩こう (3D)', 'Combina looks según el tema y camina por la pasarela (3D)');
  add('술래에게 잡히면 얼어요! 친구 곁에 머물러 녹이고 3라운드 점수를 겨뤄요 (3D)', 'Get caught by the tagger and you freeze! Stay near friends to thaw them and compete over 3 rounds (3D)', '鬼につかまると凍ります！仲間のそばにいて溶かし、3ラウンドの点数を競おう (3D)', '¡Si te atrapa el pilla te congelas! Quédate cerca de tus amigos para descongelarlos y compite en 3 rondas (3D)');
  add('비밀번호 보기', 'Show password', 'パスワードを表示', 'Mostrar contraseña');
  add('비밀번호 숨기기', 'Hide password', 'パスワードを隠す', 'Ocultar contraseña');
  /* 설정·게임 조작 안내 (추가) */
  add('기본순', 'Default', '標準順', 'Predeterminado');
  add('이름순', 'By name', '名前順', 'Por nombre');
  add('연결이 끊겼어요. 다시 연결되면 자동으로 이어져요.', 'Connection lost. It will pick up again when you reconnect.', '接続が切れました。再接続すると自動で続きから再開します。', 'Se perdió la conexión. Se reanudará al volver a conectarse.');
  add('다시 연결됐어요', 'Back online', '再接続しました', 'Conexión restablecida');
  add('✏️ 닉네임', '✏️ Nickname', '✏️ ニックネーム', '✏️ Apodo');
  add('로그아웃할까요?', 'Log out?', 'ログアウトしますか？', '¿Cerrar sesión?');
  add('닉네임은 한글·영문·숫자 2~16자로 써 주세요', 'Nicknames must be 2–16 Korean or English letters or numbers', 'ニックネームは2〜16文字の韓国語・英字・数字で入力してください', 'El apodo debe tener 2–16 letras coreanas o inglesas o números');
  add('닉네임을 바꾸지 못했어요', 'Couldn\'t change the nickname', 'ニックネームを変更できませんでした', 'No se pudo cambiar el apodo');
  add('✅ 닉네임을 바꿨어요', '✅ Nickname changed', '✅ ニックネームを変更しました', '✅ Apodo cambiado');
  add('인터넷 연결을 확인해 주세요.', 'Please check your internet connection.', 'インターネット接続を確認してください。', 'Revisa tu conexión a internet.');
  add('← 로비', '← Lobby', '← ロビー', '← Lobby');
  add('📱 모바일', '📱 Mobile', '📱 モバイル', '📱 Móvil');
  add('게임 안 안내를 따라 주세요', 'Follow the in-game guide', 'ゲーム内の案内に従ってください', 'Sigue la guía dentro del juego');
  add('화면 안내를 따라 주세요', 'Follow the on-screen guide', '画面の案内に従ってください', 'Sigue la guía en pantalla');
  add('게임 안 도움말(❓)을 참고해 주세요', 'See the in-game help (❓)', 'ゲーム内のヘルプ(❓)をご覧ください', 'Consulta la ayuda del juego (❓)');
  add('1~7 숫자 키로 도구 바꾸기 · Z/Y 취소·다시 · 휠로 확대', 'Keys 1–7 switch tools · Z/Y undo/redo · wheel to zoom', '数字キー1〜7でツール切替 · Z/Y 取り消し・やり直し · ホイールで拡大', 'Teclas 1–7 cambian herramienta · Z/Y deshacer/rehacer · rueda para ampliar');
  add('두 손가락으로 확대·이동 · 아래 도구 버튼 누르기', 'Pinch to zoom and pan · tap a tool button below', '二本指で拡大・移動 · 下のツールボタンを押す', 'Pellizca para ampliar y mover · pulsa un botón de herramienta abajo');
  add('마우스 왼쪽 드래그로 이동 · 우클릭 드래그로 시점 · 대시·점프 버튼', 'Left-drag to move · right-drag to look · dash and jump buttons', '左ドラッグで移動 · 右ドラッグで視点 · ダッシュ・ジャンプボタン', 'Arrastra con el izquierdo para moverte · con el derecho para mirar · botones de correr y saltar');
  add('왼쪽 드래그로 이동 · 대시·점프 버튼', 'Drag left to move · dash and jump buttons', '左ドラッグで移動 · ダッシュ・ジャンプボタン', 'Arrastra a la izquierda para moverte · botones de correr y saltar');
  add('WASD/방향키 이동 · Space 점프 · E 행동 · 마우스 드래그 시점 · 휠 확대', 'WASD/arrows move · Space jump · E act · drag to look · wheel to zoom', 'WASD/矢印で移動 · Spaceでジャンプ · Eで行動 · ドラッグで視点 · ホイールで拡大', 'WASD/flechas mover · Espacio saltar · E actuar · arrastrar para mirar · rueda para ampliar');
  add('왼쪽 화면 드래그로 이동 · 오른쪽 드래그로 시점 · 두 손가락 확대', 'Drag the left side to move · right side to look · pinch to zoom', '左側ドラッグで移動 · 右側ドラッグで視点 · 二本指で拡大', 'Arrastra en la izquierda para moverte · derecha para mirar · pellizca para ampliar');
  add('WASD 이동 · 드래그로 시점 · 숫자 1·2 · Q · R', 'WASD move · drag to look · keys 1·2 · Q · R', 'WASD移動 · ドラッグで視点 · 数字1・2 · Q · R', 'WASD mover · arrastrar para mirar · teclas 1·2 · Q · R');
  add('왼쪽 조이스틱으로 이동 · 오른쪽 드래그로 시점', 'Left joystick to move · drag right side to look', '左ジョイスティックで移動 · 右側ドラッグで視点', 'Joystick izquierdo para moverte · arrastra la derecha para mirar');
  add('블록을 끌어서 빈칸에 놓기', 'Drag blocks into empty spaces', 'ブロックをドラッグして空きマスに置く', 'Arrastra bloques a los huecos');
  add('블록을 손가락으로 끌어서 놓기', 'Drag blocks into place with your finger', '指でブロックをドラッグして置く', 'Arrastra los bloques con el dedo');
  add('WASD 이동 · Space 점프 · 마우스 드래그로 시점 · Q/E 회전 · 휠 확대', 'WASD move · Space jump · drag to look · Q/E rotate · wheel to zoom', 'WASD移動 · Spaceでジャンプ · ドラッグで視点 · Q/E回転 · ホイールで拡大', 'WASD mover · Espacio saltar · arrastrar para mirar · Q/E girar · rueda para ampliar');
  add('왼쪽 화면을 밀어서 이동 · 오른쪽 드래그로 시점 · 점프 버튼', 'Push the left side to move · drag right side to look · jump button', '左側を押して移動 · 右側ドラッグで視点 · ジャンプボタン', 'Empuja en la izquierda para moverte · arrastra la derecha para mirar · botón de saltar');
  add('화면 버튼(알·가방·이동·도감)으로 조작', 'Use the buttons on screen (eggs, bag, travel, dex)', '画面のボタン（卵・かばん・移動・図鑑）で操作', 'Usa los botones de pantalla (huevos, mochila, viajar, dex)');
  add('화면 버튼으로 조작', 'Use the on-screen buttons', '画面のボタンで操作', 'Usa los botones de pantalla');
  add('화면(또는 마우스)을 누르고 있으면 초록 칸이 오른쪽으로, 떼면 왼쪽으로', 'Hold the screen (or mouse) to move the green bar right; release to move left', '画面（またはマウス）を押し続けると緑の枠が右へ、離すと左へ', 'Mantén pulsada la pantalla (o el ratón) para mover la barra verde a la derecha; suelta para ir a la izquierda');
  add('화면을 누르고 있다가 떼기', 'Hold the screen, then release', '画面を押して離す', 'Mantén pulsada la pantalla y suelta');
  add('WASD 이동 · Space 점프 · E·F 행동 · Q·R · 마우스 클릭으로 공격', 'WASD move · Space jump · E·F act · Q·R · click to attack', 'WASD移動 · Spaceでジャンプ · E・F行動 · Q・R · クリックで攻撃', 'WASD mover · Espacio saltar · E·F actuar · Q·R · clic para atacar');
  add('화면 버튼으로 공격·행동', 'Use the on-screen buttons to attack and act', '画面のボタンで攻撃・行動', 'Usa los botones de pantalla para atacar y actuar');
  add('WASD 이동 · E·F · 던지기 버튼을 눌렀다 떼어 세기 조절', 'WASD move · E·F · press and release the throw button to set power', 'WASD移動 · E・F · 投げるボタンを押して離すと強さを調整', 'WASD mover · E·F · pulsa y suelta el botón de lanzar para ajustar la fuerza');
  add('던지기 버튼을 누르고 떼기', 'Press and release the throw button', '投げるボタンを押して離す', 'Pulsa y suelta el botón de lanzar');
  add('WASD/방향키 이동 · 마우스로 조준·클릭 사격 · 숫자 1~6 무기 바꾸기', 'WASD/arrows move · mouse to aim and click to shoot · keys 1–6 switch weapons', 'WASD/矢印で移動 · マウスで照準・クリックで射撃 · 数字1〜6で武器切替', 'WASD/flechas mover · ratón para apuntar y clic para disparar · teclas 1–6 cambian arma');
  add('왼쪽 조이스틱 이동 · 오른쪽 조이스틱 조준·사격 · 수류탄·대시·스킬 버튼', 'Left joystick to move · right joystick to aim and shoot · grenade, dash, skill buttons', '左ジョイスティックで移動 · 右ジョイスティックで照準・射撃 · 手榴弾・ダッシュ・スキルボタン', 'Joystick izquierdo para moverte · derecho para apuntar y disparar · botones de granada, correr y habilidad');
  add('WASD 이동 · Space 점프 · 마우스 드래그로 시점 · V 1인칭 · 숫자 1~3 장비', 'WASD move · Space jump · drag to look · V first person · keys 1–3 gear', 'WASD移動 · Spaceでジャンプ · ドラッグで視点 · V一人称 · 数字1〜3で装備', 'WASD mover · Espacio saltar · arrastrar para mirar · V primera persona · teclas 1–3 equipo');
  add('왼쪽 조이스틱 이동 · 점프 버튼', 'Left joystick to move · jump button', '左ジョイスティックで移動 · ジャンプボタン', 'Joystick izquierdo para moverte · botón de saltar');
  add('WASD 이동 · Space 점프 · E·F·Q·R 키로 행동', 'WASD move · Space jump · E·F·Q·R to act', 'WASD移動 · Spaceでジャンプ · E・F・Q・Rで行動', 'WASD mover · Espacio saltar · E·F·Q·R para actuar');
  add('화면 버튼으로 행동', 'Use the on-screen buttons', '画面のボタンで行動', 'Usa los botones de pantalla');
  add('WASD 이동 · E 상호작용 · F 손전등 · 숫자 1~5', 'WASD move · E interact · F flashlight · keys 1–5', 'WASD移動 · E調べる · F懐中電灯 · 数字1〜5', 'WASD mover · E interactuar · F linterna · teclas 1–5');
  add('화면을 눌러서 조작 (❓ 도움말 참고)', 'Tap the screen to play (see ❓ help)', '画面をタップして操作（❓ヘルプ参照）', 'Toca la pantalla para jugar (ver ❓ ayuda)');
  add('밭을 클릭해 심기·수확 · E 행동', 'Click fields to plant and harvest · E act', '畑をクリックして植える・収穫 · E行動', 'Haz clic en los campos para plantar y cosechar · E actuar');
  add('밭을 탭해서 심기·수확', 'Tap fields to plant and harvest', '畑をタップして植える・収穫', 'Toca los campos para plantar y cosechar');
  add('E·Space 행동 · 초록 칸에 바늘이 왔을 때 클릭', 'E·Space act · click when the needle reaches the green zone', 'E・Space行動 · 針が緑のマスに来たらクリック', 'E·Espacio actuar · haz clic cuando la aguja llegue a la zona verde');
  add('초록 칸에 바늘이 왔을 때 화면 탭', 'Tap the screen when the needle reaches the green zone', '針が緑のマスに来たら画面をタップ', 'Toca la pantalla cuando la aguja llegue a la zona verde');
  add('WASD 이동 · Space 점프', 'WASD move · Space jump', 'WASD移動 · Spaceでジャンプ', 'WASD mover · Espacio saltar');
  add('화면 버튼으로 이동·점프', 'Use the on-screen buttons to move and jump', '画面のボタンで移動・ジャンプ', 'Usa los botones de pantalla para moverte y saltar');
  add('WASD/방향키로 이동 · 친구 곁에 머물러 녹이기', 'WASD/arrows move · stay near friends to thaw them', 'WASD/矢印で移動 · 仲間のそばにいて溶かす', 'WASD/flechas mover · quédate cerca de tus amigos para descongelarlos');
  add('왼쪽 조이스틱으로 이동', 'Left joystick to move', '左ジョイスティックで移動', 'Joystick izquierdo para moverte');
  add('버튼과 클릭으로 아이템 고르기 · 런웨이에서 포즈·회전 버튼', 'Pick items with buttons and clicks · pose and turn buttons on the runway', 'ボタンとクリックでアイテムを選ぶ · ランウェイでポーズ・回転ボタン', 'Elige prendas con botones y clics · botones de pose y giro en la pasarela');
  add('화면 버튼으로 고르기', 'Pick with the on-screen buttons', '画面のボタンで選ぶ', 'Elige con los botones de pantalla');
  add('자동 로그인 (이 기기에 계속 로그인)', 'Stay logged in on this device', 'ログイン状態を保つ（この端末）', 'Mantener sesión en este dispositivo');
  /* 게임 아바타 (추가) */
  add('👕 아바타 바꾸기', '👕 Change avatar', '👕 アバターを変更', '👕 Cambiar avatar');
  add('저장해 둔 코디를 고르면 지금 게임과 내 계정 아바타가 함께 바뀌어요.', 'Pick a saved outfit and your avatar changes in this game and on your account.', '保存したコーデを選ぶと、このゲームとアカウントのアバターが変わります。', 'Elige un conjunto guardado y tu avatar cambiará en este juego y en tu cuenta.');
  add('비어 있음', 'empty', '空き', 'vacío');
  /* 계정 관리 (추가) */
  add('🔑 비밀번호', '🔑 Password', '🔑 パスワード', '🔑 Contraseña');
  add('🧹 캐시 정리', '🧹 Clear cache', '🧹 キャッシュ整理', '🧹 Limpiar caché');
  add('🔑 새 비밀번호', '🔑 New password', '🔑 新しいパスワード', '🔑 Nueva contraseña');
  add('비밀번호는 6자 이상이어야 해요', 'Password must be at least 6 characters', 'パスワードは6文字以上にしてください', 'La contraseña debe tener al menos 6 caracteres');
  add('비밀번호 확인이 달라요', 'Passwords don\'t match', 'パスワードが一致しません', 'Las contraseñas no coinciden');
  add('비밀번호를 바꾸지 못했어요', 'Couldn\'t change the password', 'パスワードを変更できませんでした', 'No se pudo cambiar la contraseña');
  add('✅ 비밀번호를 바꿨어요', '✅ Password changed', '✅ パスワードを変更しました', '✅ Contraseña cambiada');
  add('변경', 'Change', '変更', 'Cambiar');
  add('임시 파일을 지우고 새로고침할까요?\n(로그인은 그대로 유지돼요)', 'Clear temporary files and reload?\n(You stay logged in)', '一時ファイルを消して再読み込みしますか？\n（ログインは維持されます）', '¿Borrar archivos temporales y recargar?\n(Seguirás conectado)');
  /* 로그인·공통 */
  add('FloxLand에 로그인', 'Log in to FloxLand', 'FloxLandにログイン', 'Inicia sesión en FloxLand');
  add('로그인', 'Log in', 'ログイン', 'Entrar');
  add('로그아웃', 'Log out', 'ログアウト', 'Salir');
  add('회원가입', 'Sign up', '新規登録', 'Registrarse');
  add('가입하기', 'Sign up', '登録する', 'Registrarse');
  add('가입하고 즐겨보세요!', 'Join and have fun!', '登録して楽しもう！', '¡Únete y diviértete!');
  add('계정이 없으신가요?', 'No account yet?', 'アカウントをお持ちでないですか？', '¿No tienes cuenta?');
  add('이미 계정이 있으신가요?', 'Already have an account?', 'すでにアカウントがありますか？', '¿Ya tienes cuenta?');
  add('아이디', 'Username', 'ユーザーID', 'Usuario');
  add('아이디 (한글·영문·숫자)', 'Username (letters, numbers)', 'ユーザーID（文字・数字）', 'Usuario (letras, números)');
  add('비밀번호', 'Password', 'パスワード', 'Contraseña');
  add('비밀번호 확인', 'Confirm password', 'パスワード確認', 'Confirmar contraseña');
  add('한 번 더 입력', 'Enter again', 'もう一度入力', 'Escríbela otra vez');
  add('6자 이상', 'At least 6 characters', '6文字以上', 'Mínimo 6 caracteres');
  add('닉네임', 'Nickname', 'ニックネーム', 'Apodo');
  add('친구에게 보일 이름', 'Name shown to friends', '友達に見せる名前', 'Nombre que verán tus amigos');
  add('한글·영문·숫자 2~16자', '2–16 Korean or English letters or numbers', '2〜16文字の韓国語・英字・数字', '2–16 letras coreanas o inglesas o números');
  add('이용약관', 'Terms of Service', '利用規約', 'Términos de uso');
  add('개인정보 처리방침', 'Privacy Policy', 'プライバシーポリシー', 'Política de privacidad');
  add('과', ' and ', 'と', ' y ');
  add('에 동의해요 (만 14세 미만은 보호자 동의 필요)', ' — I agree (under 14: a parent or teacher must agree)', 'に同意します（14歳未満は保護者の同意が必要）', ' — acepto (menores de 14: se requiere permiso de un adulto)');
  /* 로비 */
  add('▶ 플레이', '▶ Play', '▶ プレイ', '▶ Jugar');
  add('← 로비로', '← Lobby', '← ロビーへ', '← Lobby');
  add('← 로비로 돌아가기', '← Back to lobby', '← ロビーに戻る', '← Volver al lobby');
  add('로비로', 'Lobby', 'ロビーへ', 'Lobby');
  add('소개', 'About', '紹介', 'Acerca de');
  add('아바타', 'Avatar', 'アバター', 'Avatar');
  add('아바타 꾸미기', 'Customize avatar', 'アバターを着替える', 'Personalizar avatar');
  add('상점', 'Shop', 'ショップ', 'Tienda');
  add('서버', 'Server', 'サーバー', 'Servidor');
  add('친구', 'Friends', '友達', 'Amigos');
  add('내 친구', 'My friends', 'マイフレンド', 'Mis amigos');
  add('친구 추가', 'Add friend', '友達を追加', 'Añadir amigo');
  add('받은 요청', 'Requests', '届いたリクエスト', 'Solicitudes');
  add('닫기', 'Close', '閉じる', 'Cerrar');
  add('저장', 'Save', '保存', 'Guardar');
  add('취소', 'Cancel', 'キャンセル', 'Cancelar');
  add('삭제', 'Delete', '削除', 'Eliminar');
  add('처음으로', 'Back to start', '最初へ', 'Al inicio');
  add('리스폰', 'Respawn', 'リスポーン', 'Reaparecer');
  add('🎲 랜덤', '🎲 Random', '🎲 ランダム', '🎲 Aleatorio');
  add('광고 보고 보상 받기', 'Watch an ad for a reward', '広告を見て報酬をもらう', 'Ver anuncio y ganar recompensa');
  add('광고 보상', 'Ad reward', '広告報酬', 'Recompensa por anuncio');
  add('IB 퀴즈', 'IB Quiz', 'IBクイズ', 'Quiz IB');
  add('게임 고르기', 'Choose a game', 'ゲームを選ぶ', 'Elegir juego');
  add('명', ' people', '人', ' personas');
  add('명 · 접속', ' · online', '人 · オンライン', ' · en línea');
  add('없음', 'None', 'なし', 'Ninguno');
  add('영구', 'Permanent', '無期限', 'Permanente');
  add('불러오는 중...', 'Loading...', '読み込み中...', 'Cargando...');
  add('처리 중...', 'Working...', '処理中...', 'Procesando...');
  add('저장했어요! 이제 게임에서 이 모습으로 나와요.', 'Saved! You will look like this in games.', '保存しました！ゲームでもこの姿で登場します。', '¡Guardado! Así te verás en los juegos.');
  add('이 기기에서는 3D 미리보기를 켤 수 없어요. 저장하면 게임에서는 정상으로 보여요.', '3D preview is not available on this device. Saving will still work in games.', 'この端末では3Dプレビューを使えません。保存してもゲームでは正常に表示されます。', 'La vista previa 3D no está disponible en este dispositivo. Al guardar se verá bien en los juegos.');
  /* 오류·알림 */
  add('가입됐어요! 로그인해 주세요.', 'Signed up! Please log in.', '登録できました！ログインしてください。', '¡Registro listo! Inicia sesión.');
  add('가입에 실패했어요.', 'Sign-up failed.', '登録に失敗しました。', 'No se pudo registrar.');
  add('계정을 만드는 중...', 'Creating account...', 'アカウント作成中...', 'Creando cuenta...');
  add('비밀번호 확인이 달라요.', 'Passwords do not match.', 'パスワード確認が一致しません。', 'Las contraseñas no coinciden.');
  add('비밀번호는 6자 이상이어야 해요.', 'Password must be at least 6 characters.', 'パスワードは6文字以上にしてください。', 'La contraseña debe tener al menos 6 caracteres.');
  add('아이디 또는 비밀번호가 맞지 않아요.', 'Wrong username or password.', 'IDまたはパスワードが違います。', 'Usuario o contraseña incorrectos.');
  add('아이디는 한글·영문·숫자 2~16자로 입력하세요.', 'Username: 2–16 Korean or English letters or numbers.', 'IDは2〜16文字の韓国語・英字・数字で入力してください。', 'Usuario: 2–16 letras coreanas o inglesas o números.');
  add('아이디를 확인하세요.', 'Check your username.', 'IDを確認してください。', 'Revisa tu usuario.');
  add('이용약관과 개인정보 처리방침에 동의해 주세요.', 'Please agree to the Terms and Privacy Policy.', '利用規約とプライバシーポリシーに同意してください。', 'Acepta los términos y la política de privacidad.');
  add('프로필을 불러오지 못했어요. 잠시 후 다시 시도하세요.', 'Could not load your profile. Try again soon.', 'プロフィールを読み込めませんでした。しばらくしてからもう一度お試しください。', 'No se pudo cargar tu perfil. Inténtalo de nuevo.');
  add('이 게임으로는 이동할 수 없어요.', 'You cannot join this game.', 'このゲームには移動できません。', 'No puedes unirte a este juego.');
  add('이미 받았거나 받을 수 없어요.', 'Already claimed or not available.', 'すでに受け取ったか、受け取れません。', 'Ya reclamado o no disponible.');
  add('퀴즈를 찾을 수 없어요.', 'Quiz not found.', 'クイズが見つかりません。', 'Quiz no encontrado.');
  add('🎉 퀴즈를 올렸어요!', '🎉 Quiz published!', '🎉 クイズを公開しました！', '🎉 ¡Quiz publicado!');
  add('불러오지 못했어요.', 'Could not load.', '読み込めませんでした。', 'No se pudo cargar.');
  add('이 소식을 지울까요?', 'Delete this post?', 'このお知らせを削除しますか？', '¿Eliminar esta noticia?');
  /* 게임 */
  add('❄️ 4반의 눈게임', '❄️ Snow Park', '❄️ 4組の雪ゲーム', '❄️ Parque de nieve');
  add('눈 내리는 마을에서 친구들과 눈싸움 대전! 방 코드로 모여 팀전까지 (3D)', 'Snowball battles with friends in a snowy town! Gather with a room code, even team matches (3D)', '雪の町で友達と雪合戦！ルームコードで集まってチーム戦も（3D）', '¡Batallas de bolas de nieve con amigos! Únete con un código de sala, incluso por equipos (3D)');
  add('스피드 드로우', 'Speed Draw', 'スピードドロー', 'Dibujo veloz');
  add('같은 주제를 제한 시간 안에 그리고, 서로 별점 투표로 겨루는 멀티플레이 그림 게임', 'Draw the same theme against the clock, then rate each other’s art with stars (multiplayer)', '同じお題を制限時間内に描き、星で投票し合うマルチプレイお絵かきゲーム', 'Dibuja el mismo tema contra el reloj y califícalo con estrellas (multijugador)');
  add('키보드 질주 탈출 3D', 'Speed Keyboard Escape 3D', 'スピードキーボード脱出3D', 'Escape de teclado veloz 3D');
  add('키보드를 누르며 탈출하기', 'Escape by pressing keys', 'キーを押して脱出しよう', 'Escapa pulsando teclas');
  add('알 지키기 대작전', 'Egg Adventure', 'たまごを盗め', 'Roba un huevo');
  add('알을 훔치고 부화시켜 키우기 (3D)', 'Steal eggs, hatch and raise them (3D)', '卵を盗んで孵化させて育てよう（3D）', 'Roba huevos, incúbalos y críalos (3D)');
  add('아레나 3D', 'Arena 3D', 'アリーナ3D', 'Arena 3D');
  add('라운드형 3D 대결', 'Round-based 3D duels', 'ラウンド制3D対戦', 'Duelos 3D por rondas');
  add('블록 팡 퍼즐', 'Block Pop', 'ブロックポップ', 'Block Pop');
  add('블록 퍼즐', 'Block puzzle', 'ブロックパズル', 'Puzle de bloques');
  add('아무도 못 깨는 타워', 'Unbeatable Tower', '誰もクリアできないタワー', 'La torre imposible');
  add('10층 점프맵', '10-floor obstacle course', '10階のジャンプマップ', 'Recorrido de 10 pisos');
  add('바다 낚시왕', 'Fishing King', '釣りキング', 'Rey de la pesca');
  add('낚싯대를 던져 물고기를 잡고 팔아 성장하기 (3D)', 'Cast your rod, catch fish and sell them to grow (3D)', '釣り竿を投げて魚を釣り、売って成長しよう（3D）', 'Lanza la caña, pesca y vende para crecer (3D)');
  add('펫 타기 월드', 'Pet Ride World', 'ペットライドワールド', 'Mundo de mascotas');
  add('알을 부화해 펫을 키우고 타고 날아요 (3D)', 'Hatch eggs, raise pets, ride and fly (3D)', '卵を孵して、ペットに乗って飛ぼう（3D）', 'Incuba huevos, cría mascotas, móntalas y vuela (3D)');
  add('숲속 생존 캠프', 'Forest Camp', '森のサバイバル', 'Campamento del bosque');
  add('모닥불을 지키며 숲에서 99번의 밤 버티기 (3D)', 'Guard the campfire and survive 99 nights in the forest (3D)', 'たき火を守り、森で99夜を生き抜こう（3D）', 'Protege la hoguera y sobrevive 99 noches en el bosque (3D)');
  add('동물에게 먹이 던지기', 'Throw Food to Animals', '動物にエサを投げよう', 'Lanza comida a los animales');
  add('먹이를 멀리 던져 동물을 모으고 돈 벌기 (3D)', 'Throw food far, gather animals and earn money (3D)', 'エサを遠くに投げて動物を集めてお金を稼ごう（3D）', 'Lanza comida lejos, reúne animales y gana dinero (3D)');
  add('좀비 아레나', 'Zombie Arena', 'ゾンビアリーナ', 'Arena zombi');
  add('웨이브마다 몰려오는 좀비와 보스를 막아내요 (3D)', 'Fend off zombie waves and bosses (3D)', '押し寄せるゾンビとボスを撃退しよう（3D）', 'Detén oleadas de zombis y jefes (3D)');
  add('무지개 탑', 'Rainbow Tower', '地獄の塔', 'Torre del infierno');
  add('매번 새로 생기는 탑을 시간 안에 꼭대기까지! (3D)', 'A new tower every time — reach the top in time! (3D)', '毎回新しくできる塔を時間内に頂上まで！（3D）', '¡Una torre nueva cada vez: llega a la cima a tiempo! (3D)');
  add('숨은 범인 찾기', 'Find the Culprit', '犯人を探せ', 'Busca al culpable');
  add('술래·보안관·시민! 정체를 숨기고 끝까지 살아남기 (3D)', 'Murderer, sheriff or innocent! Hide your role and survive (3D)', '殺人者・保安官・市民！正体を隠して生き残ろう（3D）', '¡Asesino, sheriff o inocente! Oculta tu rol y sobrevive (3D)');
  add('100개의 문', '100 Doors', '100の扉', '100 puertas');
  add('방을 지나 100번째 문까지! 괴물이 오면 옷장에 숨어요 (3D)', 'Pass the rooms to door 100! Hide in the closet when monsters come (3D)', '部屋を進んで100番目のドアまで！怪物が来たらクローゼットに隠れよう（3D）', '¡Llega a la puerta 100! Escóndete en el armario si viene un monstruo (3D)');
  add('정원 가꾸기', 'Garden Grower', 'ガーデニング', 'Cultiva tu jardín');
  add('씨앗을 심고 키워 수확해 팔고 밭을 넓혀요 (3D)', 'Plant seeds, harvest, sell and expand your field (3D)', '種をまいて育て、収穫して売り、畑を広げよう（3D）', 'Siembra, cosecha, vende y amplía tu huerto (3D)');
  add('똥 장사 타이쿤', 'Poop Tycoon', 'ウンチ商売タイクーン', 'Magnate de caca');
  add('하수구 친구들의 똥을 모아 팔고 슈퍼카를 사요 (3D)', 'Collect and sell sewer friends’ poop, then buy a supercar (3D)', '下水道の友達のウンチを集めて売り、ブガッティを買おう（3D）', 'Recoge y vende caca de las alcantarillas y cómprate un supercar (3D)');
  /* 시즌·스튜디오 */
  add('선물 달력', 'Gift calendar', 'プレゼントカレンダー', 'Calendario de regalos');
  add('크리스마스 선물 달력', 'Christmas gift calendar', 'クリスマスプレゼントカレンダー', 'Calendario de regalos navideño');
  add('창작 스튜디오', 'Creator Studio', 'クリエイタースタジオ', 'Estudio creativo');
  add('퀴즈 만들기', 'Make a quiz', 'クイズを作る', 'Crear quiz');
  add('올리기', 'Publish', '公開する', 'Publicar');
  add('나가기', 'Exit', '退出', 'Salir');
  add('인기', 'Popular', '人気', 'Populares');
  add('최신', 'Newest', '新着', 'Recientes');
  add('퀴즈 목록으로', 'Back to quizzes', 'クイズ一覧へ', 'Volver a los quiz');
  add('아직 퀴즈가 없어요. 첫 번째 퀴즈를 만들어 보세요!', 'No quizzes yet. Make the first one!', 'まだクイズがありません。最初のクイズを作ろう！', 'Aún no hay quiz. ¡Crea el primero!');
  add('이 퀴즈를 지울까요?', 'Delete this quiz?', 'このクイズを削除しますか？', '¿Eliminar este quiz?');
  add('제목을 적어 주세요.', 'Please enter a title.', 'タイトルを入力してください。', 'Escribe un título.');
  add('문제를 1개 이상 추가해 주세요.', 'Add at least one question.', '問題を1つ以上追加してください。', 'Añade al menos una pregunta.');
  add('빈 칸이 있어요. 문제와 보기 4개를 모두 채워 주세요.', 'Some fields are empty. Fill in the question and all 4 choices.', '空欄があります。問題と選択肢4つをすべて入力してください。', 'Hay campos vacíos. Completa la pregunta y las 4 opciones.');
  add('결과 저장 중...', 'Saving result...', '結果を保存中...', 'Guardando resultado...');
  add('오늘 선물 받기', 'Claim today’s gift', '今日のプレゼントを受け取る', 'Reclamar el regalo de hoy');
  add('오늘 선물은 받았어요', 'Today’s gift claimed', '今日のプレゼントは受け取り済み', 'Regalo de hoy reclamado');
  add('이벤트 기간이 아니에요', 'Not during the event', 'イベント期間外です', 'Fuera del periodo del evento');
  /* 튜토리얼·안전 (live.js) */
  add('❓ 도움말', '❓ Help', '❓ ヘルプ', '❓ Ayuda');
  add('📲 앱 설치', '📲 Install app', '📲 アプリをインストール', '📲 Instalar app');
  add('건너뛰기', 'Skip', 'スキップ', 'Omitir');
  add('다음', 'Next', '次へ', 'Siguiente');
  add('시작하기!', 'Let’s go!', 'はじめよう！', '¡Vamos!');
  add('게임 고르기', 'Pick a game', 'ゲームを選ぶ', 'Elige un juego');
  add('로비에서 마음에 드는 게임을 눌러 보세요. 소개를 보고 ▶ 플레이를 누르면 시작해요.', 'Tap a game you like in the lobby. Read the intro, then press ▶ Play.', 'ロビーで気に入ったゲームをタップ。紹介を見て ▶ プレイを押すと始まります。', 'Toca un juego en el lobby. Lee la descripción y pulsa ▶ Jugar.');
  add('아바타 꾸미기', 'Style your avatar', 'アバターを着替える', 'Personaliza tu avatar');
  add('위쪽 "아바타"에서 모자·옷·날개를 입혀 나만의 캐릭터를 만들어요. 게임 속에서도 그대로 보여요.', 'Use "Avatar" at the top to add hats, clothes and wings. You look the same in games.', '上の「アバター」で帽子・服・翼を着せて、自分だけのキャラクターを作ろう。ゲーム内でも同じ姿です。', 'Con "Avatar" arriba añade sombreros, ropa y alas. Te verás igual en los juegos.');
  add('친구와 함께', 'Play with friends', '友達と一緒に', 'Juega con amigos');
  add('"친구 추가"로 친구를 찾으면, 접속 중인 친구의 게임에 바로 "함께하기"로 들어갈 수 있어요.', 'Find friends with "Add friend", then join an online friend’s game with "Join".', '「友達を追加」で友達を探すと、オンラインの友達のゲームに「一緒に遊ぶ」ですぐ入れます。', 'Busca amigos con "Añadir amigo" y únete a su juego con "Unirse".');
  add('루비 모으기', 'Collect Rubies', 'ルビーを集めよう', 'Consigue rubíes');
  add('출석, 선물 달력, 퀴즈 풀기, 게임 플레이로 루비를 모아 아이템을 사요.', 'Earn ♦ from daily visits, the gift calendar, quizzes and playing, then buy items.', '出席・プレゼントカレンダー・クイズ・プレイで♦を集めてアイテムを買おう。', 'Gana ♦ con asistencia, calendario, quiz y jugando, y compra objetos.');
  add('안전하게 놀기', 'Play safe', '安全に遊ぼう', 'Juega seguro');
  add('이상한 말이나 그림을 보면 🚩 신고를 눌러요. 개인정보(전화번호·주소)는 절대 말하지 않아요.', 'See something wrong? Press 🚩 to report. Never share personal info (phone, address).', '変な言葉や絵を見たら🚩で通報。個人情報（電話番号・住所）は絶対に教えないでね。', '¿Algo raro? Pulsa 🚩 para reportar. Nunca compartas datos personales (teléfono, dirección).');
  add('🚩 신고하기', '🚩 Report', '🚩 通報する', '🚩 Reportar');
  add('허위 신고는 제재받을 수 있어요. 선생님(관리자)이 확인해요.', 'False reports may be penalized. An admin will review it.', '虚偽の通報は処分される場合があります。管理者が確認します。', 'Los reportes falsos pueden sancionarse. Un administrador lo revisará.');
  add('욕설·괴롭힘', 'Insults / bullying', '暴言・いじめ', 'Insultos / acoso');
  add('부적절한 그림·내용', 'Inappropriate content', '不適切な絵・内容', 'Contenido inapropiado');
  add('개인정보 노출', 'Personal info exposed', '個人情報の公開', 'Datos personales expuestos');
  add('사기·해킹 시도', 'Scam / hacking', '詐欺・ハッキング', 'Estafa / hackeo');
  add('기타', 'Other', 'その他', 'Otro');
  add('자세한 내용 (선택)', 'Details (optional)', '詳しい内容（任意）', 'Detalles (opcional)');
  add('신고 보내기', 'Send report', '通報を送る', 'Enviar reporte');
  add('✅ 신고를 보냈어요. 고마워요!', '✅ Report sent. Thank you!', '✅ 通報を送りました。ありがとう！', '✅ Reporte enviado. ¡Gracias!');
  add('오늘은 더 신고할 수 없어요.', 'You cannot report any more today.', '今日はこれ以上通報できません。', 'Hoy no puedes reportar más.');
  add('신고하지 못했어요.', 'Could not send the report.', '通報できませんでした。', 'No se pudo enviar el reporte.');
  add('📜 이용약관 · 개인정보 안내', '📜 Terms & Privacy', '📜 利用規約・プライバシー', '📜 Términos y privacidad');
  add('위 내용을 읽었고 동의해요', 'I have read and agree', '上記を読んで同意します', 'He leído y acepto');
  add('동의하고 시작하기', 'Agree and start', '同意してはじめる', 'Aceptar y empezar');
  add('🔗 링크 복사', '🔗 Copy link', '🔗 リンクをコピー', '🔗 Copiar enlace');
  add('🔗 링크를 복사했어요!', '🔗 Link copied!', '🔗 リンクをコピーしました！', '🔗 ¡Enlace copiado!');
  add('브라우저 메뉴의 "홈 화면에 추가"를 눌러요', 'Use "Add to Home Screen" in your browser menu', 'ブラウザのメニューから「ホーム画面に追加」を押してね', 'Usa "Añadir a pantalla de inicio" en el menú del navegador');
  add('▶ 게임 하러 가기', '▶ Go play', '▶ ゲームへ', '▶ Ir a jugar');
  add('💬 친구', '💬 Friend', '💬 友達', '💬 Amigo');
  add('보내기', 'Send', '送る', 'Enviar');
  add('메시지 (200자)', 'Message (200 chars)', 'メッセージ（200文字）', 'Mensaje (200 caracteres)');
  add('첫 인사를 보내 보세요!', 'Say hi first!', '最初のあいさつを送ろう！', '¡Saluda primero!');
  add('친구에게만 보낼 수 있고, 나쁜 말은 막혀요. 이상한 말을 들으면 🚩로 신고해요.', 'Only friends can message you, and bad words are blocked. Report anything odd with 🚩.', '友達にだけ送れて、悪い言葉はブロックされます。変な言葉は🚩で通報しよう。', 'Solo los amigos pueden escribirte y se bloquean las malas palabras. Reporta con 🚩.');
  add('친구에게만 보낼 수 있어요.', 'You can only message friends.', '友達にだけ送れます。', 'Solo puedes escribir a amigos.');
  add('나쁜 말이 들어 있어서 보낼 수 없어요.', 'Bad words are not allowed.', '悪い言葉が含まれているので送れません。', 'Contiene malas palabras.');
  add('너무 빨라요. 잠깐 쉬었다가 보내요.', 'Too fast. Take a short break.', '速すぎます。少し休んでね。', 'Demasiado rápido. Espera un poco.');
  add('님이 같이 하자고 해요', ' invites you to play', 'さんが一緒に遊ぼうと言っています', ' te invita a jugar');
  add('▶ 같이 하기', '▶ Join', '▶ 一緒に遊ぶ', '▶ Unirse');
  add('나중에', 'Later', 'あとで', 'Luego');
  add('📨 친구 초대', '📨 Invite friend', '📨 友達を招待', '📨 Invitar amigo');
  add('📨 같이 할 친구 고르기', '📨 Pick a friend', '📨 一緒に遊ぶ友達を選ぶ', '📨 Elige un amigo');
  add('초대', 'Invite', '招待', 'Invitar');
  add('먼저 친구를 추가해 보세요!', 'Add a friend first!', 'まず友達を追加しよう！', '¡Añade un amigo primero!');
  add('📨 초대를 보냈어요!', '📨 Invitation sent!', '📨 招待を送りました！', '📨 ¡Invitación enviada!');
  add('초대하지 못했어요.', 'Could not invite.', '招待できませんでした。', 'No se pudo invitar.');
  add('🏆 순위', '🏆 Ranking', '🏆 ランキング', '🏆 Ranking');
  add('🏆 친구 순위', '🏆 Friend ranking', '🏆 友達ランキング', '🏆 Ranking de amigos');
  add('루비 많은 순 · ⭐ 스피드 드로우 별', 'By Rubies · ⭐ Speed Draw stars', 'ルビー順 · ⭐ スピードドローの星', 'Por rubíes · ⭐ estrellas de Dibujo veloz');
  add('친구가 없어요.', 'No friends yet.', 'まだ友達がいません。', 'Aún no hay amigos.');
  add('함께하기', 'Join', '一緒に遊ぶ', 'Unirse');
  add('최근 대화', 'Recent chats', '最近の会話', 'Chats recientes');
  add('새 메시지 #', '# new', '新着 #', '# nuevos');
  add('⚔️ 관리자 이벤트 시작', '⚔️ Start admin event', '⚔️ 管理者イベント開始', '⚔️ Iniciar evento');
  add('⚔️ 관리자 이벤트를 보냈어요', '⚔️ Admin event sent', '⚔️ 管理者イベントを送りました', '⚔️ Evento enviado');
  add('🍀 행운의 알', '🍀 Lucky egg', '🍀 ラッキーエッグ', '🍀 Huevo de la suerte');
  add('고객센터', 'Help center', 'ヘルプセンター', 'Centro de ayuda');
  add('🎧 고객센터', '🎧 Help center', '🎧 ヘルプセンター', '🎧 Ayuda');
  add('도움말 찾기와 관리자 문의', 'Search help or contact the admin', 'ヘルプ検索と管理者への問い合わせ', 'Buscar ayuda o contactar');
  add('📮 문의함', '📮 Inquiries', '📮 問い合わせ', '📮 Consultas');
  add('학생 문의를 보고 답해요', 'Read and answer student questions', '生徒の問い合わせに回答', 'Responder consultas');
  add('오프라인', 'Offline', 'オフライン', 'Sin conexión');
  add('요청 보냄 · 수락 대기 중', 'Request sent · waiting', 'リクエスト送信済み・承認待ち', 'Solicitud enviada · esperando');
  add('수락', 'Accept', '承認', 'Aceptar');
  add('거절', 'Decline', '拒否', 'Rechazar');
  add('아직 친구가 없어요. 위에서 검색해 보세요.', 'No friends yet. Search above.', 'まだ友達がいません。上で検索してみよう。', 'Aún no hay amigos. Busca arriba.');
  add('친구가 되었어요!', 'You are friends now!', '友達になりました！', '¡Ya sois amigos!');
  add('검색 결과가 없어요.', 'No results.', '検索結果がありません。', 'Sin resultados.');
  add('유저 검색 (이름·아이디)', 'Search users (name or ID)', 'ユーザー検索（名前・ID）', 'Buscar usuarios (nombre o usuario)');
  add('⚡ 가벼운 모드: 켜짐', '⚡ Lite mode: On', '⚡ 軽量モード：オン', '⚡ Modo ligero: activado');
  add('⚡ 가벼운 모드: 꺼짐', '⚡ Lite mode: Off', '⚡ 軽量モード：オフ', '⚡ Modo ligero: desactivado');
  add('⚡ 다음 게임부터 화질을 낮춰 부드럽게 해요', '⚡ Next game will use lower quality for smoother play', '⚡ 次のゲームから画質を下げて滑らかにします', '⚡ El próximo juego usará menos calidad para ir más fluido');
  add('다음 게임부터 원래 화질로 해요', 'Next game will use normal quality', '次のゲームから通常画質に戻します', 'El próximo juego usará calidad normal');
  add('🎨 그림 대회', '🎨 Drawing contest', '🎨 お絵かき大会', '🎨 Concurso de dibujo');
  add('🖌️ 그림 그리기', '🖌️ Draw', '🖌️ 絵を描く', '🖌️ Dibujar');
  add('그림 그리기', 'Draw', '絵を描く', 'Dibujar');
  add('제출하기', 'Submit', '提出する', 'Enviar');
  add('가늘게', 'Thin', '細く', 'Fino'); add('보통', 'Medium', '普通', 'Medio'); add('굵게', 'Thick', '太く', 'Grueso');
  add('🧽 지우개', '🧽 Eraser', '🧽 消しゴム', '🧽 Borrador');
  add('↩ 되돌리기', '↩ Undo', '↩ 元に戻す', '↩ Deshacer');
  add('🗑 전체 지우기', '🗑 Clear all', '🗑 全部消す', '🗑 Borrar todo');
  add('← 목록', '← List', '← 一覧', '← Lista');
  add('👍 투표', '👍 Vote', '👍 投票', '👍 Votar');
  add('👍 투표함', '👍 Voted', '👍 投票済み', '👍 Votado');
  add('👍 투표했어요!', '👍 Voted!', '👍 投票しました！', '👍 ¡Votado!');
  add('투표할 수 없어요.', 'Cannot vote.', '投票できません。', 'No se puede votar.');
  add('🚩 신고', '🚩 Report', '🚩 通報', '🚩 Reportar');
  add('🏆 우승작 전시관', '🏆 Winners gallery', '🏆 優勝作品ギャラリー', '🏆 Galería de ganadores');
  add('아직 열린 대회가 없어요.', 'No contests yet.', 'まだ大会がありません。', 'Aún no hay concursos.');
  add('아직 작품이 없어요. 첫 번째로 도전해 보세요!', 'No entries yet. Be the first!', 'まだ作品がありません。最初に挑戦しよう！', 'Aún no hay obras. ¡Sé el primero!');
  add('올리는 중...', 'Uploading...', 'アップロード中...', 'Subiendo...');
  add('이미 마감된 대회예요.', 'This contest has ended.', 'この大会は終了しました。', 'Este concurso ya terminó.');
  add('🎨 제출 완료! ♦ 20을 받았어요', '🎨 Submitted! You got ♦ 20', '🎨 提出完了！♦ 20をもらいました', '🎨 ¡Enviado! Ganaste ♦ 20');
  add('🎨 다시 제출했어요', '🎨 Resubmitted', '🎨 再提出しました', '🎨 Reenviado');
  add('⋯ 더보기', '⋯ More', '⋯ もっと見る', '⋯ Más');
  add('▲ 접기', '▲ Less', '▲ 閉じる', '▲ Menos');
  add('🗺 맵 만들기', '🗺 Map maker', '🗺 マップ作り', '🗺 Crear mapa');
  add('🗺 나만의 점프맵', '🗺 My Jump Maps', '🗺 みんなのジャンプマップ', '🗺 Mapas de salto');
  add('➕ 새 맵 만들기', '➕ Make a new map', '➕ 新しいマップを作る', '➕ Crear mapa nuevo');
  add('🔥 인기', '🔥 Popular', '🔥 人気', '🔥 Populares');
  add('🆕 최신', '🆕 Newest', '🆕 新着', '🆕 Recientes');
  add('아직 맵이 없어요. 첫 번째 맵을 만들어 보세요!', 'No maps yet. Make the first one!', 'まだマップがありません。最初のマップを作ろう！', 'Aún no hay mapas. ¡Crea el primero!');
  add('맵을 불러오지 못했어요.', 'Could not load the map.', 'マップを読み込めませんでした。', 'No se pudo cargar el mapa.');
  add('이 맵을 지울까요?', 'Delete this map?', 'このマップを削除しますか？', '¿Eliminar este mapa?');
  add('⭐ 별점을 남겼어요!', '⭐ Rating saved!', '⭐ 評価しました！', '⭐ ¡Valoración guardada!');
  add('별점을 줄 수 없어요.', 'You cannot rate this map.', '評価できません。', 'No puedes valorar este mapa.');
  add('🎉 클리어!', '🎉 Cleared!', '🎉 クリア！', '🎉 ¡Superado!');
  add('🛠 맵 만들기', '🛠 Map editor', '🛠 マップエディタ', '🛠 Editor de mapas');
  add('← 목록', '← List', '← 一覧', '← Lista');
  add('🧱 블록', '🧱 Block', '🧱 ブロック', '🧱 Bloque');
  add('🔥 용암', '🔥 Lava', '🔥 溶岩', '🔥 Lava');
  add('🟢 스프링', '🟢 Spring', '🟢 スプリング', '🟢 Resorte');
  add('🚩 체크포인트', '🚩 Checkpoint', '🚩 チェックポイント', '🚩 Punto de control');
  add('▶ 시작', '▶ Start', '▶ スタート', '▶ Inicio');
  add('🏁 도착', '🏁 Finish', '🏁 ゴール', '🏁 Meta');
  add('🧽 지우개', '🧽 Eraser', '🧽 消しゴム', '🧽 Borrador');
  add('높이', 'Height', '高さ', 'Altura'); add('색', 'Color', '色', 'Color');
  add('칸을 누르거나 쓸어서 그려요. 점프로 올라갈 수 있는 높이 차이는 2칸까지! ▶ 시작은 1개, 🏁 도착은 1~3개.', 'Tap or swipe cells to draw. You can jump up at most 2 levels! 1 ▶ Start and 1–3 🏁 Finish.', 'マスをタップかなぞって描きます。ジャンプで登れる高さは2段まで！▶スタートは1つ、🏁ゴールは1〜3つ。', 'Toca o desliza para dibujar. ¡Se puede saltar hasta 2 niveles! 1 ▶ Inicio y 1–3 🏁 Meta.');
  add('📋 예제', '📋 Example', '📋 サンプル', '📋 Ejemplo');
  add('🗑 비우기', '🗑 Clear', '🗑 クリア', '🗑 Vaciar');
  add('🧪 테스트 플레이', '🧪 Test play', '🧪 テストプレイ', '🧪 Probar');
  add('맵 이름 (24자)', 'Map name (24 chars)', 'マップ名（24文字）', 'Nombre del mapa (24)');
  add('🚀 올리기 (먼저 테스트 클리어!)', '🚀 Publish (clear it in a test first!)', '🚀 公開（まずテストでクリア！）', '🚀 Publicar (¡supéralo en prueba primero!)');
  add('🚀 올리기', '🚀 Publish', '🚀 公開する', '🚀 Publicar');
  add('먼저 🧪 테스트 플레이로 직접 클리어해 주세요.', 'Clear it yourself in 🧪 Test play first.', '先に🧪テストプレイで自分でクリアしてください。', 'Primero supéralo tú en 🧪 Probar.');
  add('맵 이름을 적어 주세요.', 'Enter a map name.', 'マップ名を入力してください。', 'Escribe un nombre.');
  add('▶ 시작을 1개 놓아 주세요.', 'Place exactly one ▶ Start.', '▶スタートを1つ置いてください。', 'Coloca un ▶ Inicio.');
  add('🏁 도착을 1~3개 놓아 주세요.', 'Place 1–3 🏁 Finish tiles.', '🏁ゴールを1〜3つ置いてください。', 'Coloca de 1 a 3 🏁 Meta.');
  add('이름에 쓸 수 없는 말이 있어요.', 'The name has a word that is not allowed.', '名前に使えない言葉があります。', 'El nombre tiene una palabra no permitida.');
  add('하루에 5개까지 올릴 수 있어요.', 'You can publish up to 5 maps a day.', '1日5個まで公開できます。', 'Puedes publicar hasta 5 mapas al día.');
  add('맵은 30개까지 만들 수 있어요.', 'You can have up to 30 maps.', 'マップは30個まで作れます。', 'Puedes tener hasta 30 mapas.');
  add('올리지 못했어요.', 'Could not publish.', '公開できませんでした。', 'No se pudo publicar.');
  add('🗺 맵을 올렸어요!', '🗺 Map published!', '🗺 マップを公開しました！', '🗺 ¡Mapa publicado!');
  add('🧪 테스트 클리어! 이제 올릴 수 있어요', '🧪 Test cleared! You can publish now', '🧪 テストクリア！公開できます', '🧪 ¡Prueba superada! Ya puedes publicar');
  add('모두 지울까요?', 'Clear everything?', '全部消しますか？', '¿Borrar todo?');
  add('테마', 'Theme', 'テーマ', 'Tema');
  add('☀️ 기본', '☀️ Default', '☀️ 基本', '☀️ Normal'); add('❄️ 눈', '❄️ Snow', '❄️ 雪', '❄️ Nieve'); add('🌴 정글', '🌴 Jungle', '🌴 ジャングル', '🌴 Selva'); add('🌌 우주', '🌌 Space', '🌌 宇宙', '🌌 Espacio');
  add('↔ 좌우 발판', '↔ Side platform', '↔ 左右の足場', '↔ Plataforma lateral');
  add('↕ 앞뒤 발판', '↕ Forward platform', '↕ 前後の足場', '↕ Plataforma adelante');
  add('⇳ 오르내림 발판', '⇳ Lift platform', '⇳ 上下の足場', '⇳ Plataforma elevadora');
  add('🔺 가시', '🔺 Spikes', '🔺 トゲ', '🔺 Pinchos');
  add('💥 회전 막대', '💥 Spinner bar', '💥 回転バー', '💥 Barra giratoria');
  add('칸을 누르거나 쓸어서 그려요. 점프로 올라갈 수 있는 높이 차이는 2칸까지! ▶ 시작은 1개, 🏁 도착은 1~3개. 움직이는 발판·회전 막대는 합쳐서 24개까지예요.', 'Tap or swipe cells to draw. You can jump up at most 2 levels! 1 ▶ Start, 1–3 🏁 Finish. Up to 24 moving platforms and spinners in total.', 'マスをタップかなぞって描きます。ジャンプで登れるのは2段まで！▶スタート1つ、🏁ゴール1〜3つ。動く足場と回転バーは合計24個までです。', 'Toca o desliza para dibujar. ¡Hasta 2 niveles de salto! 1 ▶ Inicio, 1–3 🏁 Meta. Máx. 24 plataformas móviles y barras en total.');
  add('🖌 붓', '🖌 Brush', '🖌 筆', '🖌 Pincel');
  add('／ 선', '／ Line', '／ 線', '／ Línea'); add('▭ 네모', '▭ Rectangle', '▭ 四角', '▭ Rectángulo'); add('◯ 동그라미', '◯ Circle', '◯ 円', '◯ Círculo');
  add('🪣 채우기', '🪣 Fill', '🪣 塗りつぶし', '🪣 Rellenar'); add('💧 색 찍기', '💧 Pick color', '💧 スポイト', '💧 Cuentagotas');
  add('레이어', 'Layers', 'レイヤー', 'Capas'); add('배경', 'Background', '背景', 'Fondo'); add('레이어 2', 'Layer 2', 'レイヤー2', 'Capa 2'); add('레이어 3', 'Layer 3', 'レイヤー3', 'Capa 3');
  add('굵기', 'Size', '太さ', 'Grosor'); add('도형: 테두리', 'Shape: outline', '図形：枠線', 'Forma: contorno'); add('도형: 채움', 'Shape: filled', '図形：塗り', 'Forma: relleno');
  add('🗑 이 레이어 비우기', '🗑 Clear layer', '🗑 このレイヤーを消す', '🗑 Vaciar capa');
  add('그림이 너무 커요. 단순하게 줄여 주세요.', 'The drawing is too big. Please simplify it.', '絵が大きすぎます。シンプルにしてください。', 'El dibujo es demasiado grande. Simplifícalo.');
  /* 탭 화면 번역 보충 (QA) */
  [["홈","Home","ホーム","Inicio"],
    ["게임","Games","ゲーム","Juegos"],
    ["스튜디오","Studio","スタジオ","Estudio"],
    ["기능","Features","機能","Funciones"],
    ["채팅","Chat","チャット","Chat"],
    ["관리","Admin","管理","Admin"],
    ["계정","Account","アカウント","Cuenta"],
    ["공지","Notices","お知らせ","Avisos"],
    ["학급 친구들과 함께 만들고 즐기는 웹게임 놀이터","A web game playground to build and enjoy with classmates","クラスの友だちと作って遊ぶWebゲーム広場","Un espacio de juegos web para crear y disfrutar en clase"],
    ["소식","News","ニュース","Noticias"],
    ["모둠 열기","Open groups","グループを開く","Abrir grupos"],
    ["같은 모둠 친구를 찾고 함께 해요","Find groupmates and play together","同じグループの友だちと遊ぼう","Busca a tu grupo y jugad juntos"],
    ["나만의 점프맵을 만들어요","Make your own jump map","自分だけのジャンプマップを作ろう","Crea tu propio mapa de saltos"],
    ["화질을 낮춰 부드럽게 해요","Lower graphics for smoother play","画質を下げてなめらかに","Baja los gráficos para ir más fluido"],
    ["그림을 그리고 투표해요","Draw pictures and vote","絵をかいて投票しよう","Dibuja y vota"],
    ["학생이 만든 퀴즈와 맵을 둘러봐요","Browse quizzes and maps made by students","生徒が作ったクイズとマップを見る","Explora cuestionarios y mapas de estudiantes"],
    ["임시 파일을 지우고 새로고침해요","Clear temporary files and reload","一時ファイルを消して再読み込み","Borra archivos temporales y recarga"],
    ["전체 텔레포트 (관리자)","Teleport everyone (admin)","全員テレポート（管理者）","Teletransportar a todos (admin)"],
    ["게임을 골라 모든 학생을 그 게임으로 불러와요","Pick a game and bring every student into it","ゲームを選んで全員を呼びます","Elige un juego y lleva a todos allí"],
    ["유튜브 구독하기","Subscribe on YouTube","YouTubeを登録する","Suscríbete en YouTube"],
    ["유튜브 구독","Subscribe on YouTube","YouTube登録","Suscribirse en YouTube"],
    ["FloxLand 소식을 영상으로 만나요","Watch FloxLand news on video","FloxLandのニュースを動画で","Mira las noticias de FloxLand en vídeo"],
    ["구독은 보호자와 함께","Subscribe with a guardian","登録は保護者と一緒に","Suscríbete con un adulto"],
    ["문의:","Contact:","お問い合わせ:","Contacto:"],
    ["게임을 누르면 소개와 시작 화면으로 넘어가요.","Tap a game to see its intro and start screen.","ゲームを押すと紹介と開始画面へ。","Toca un juego para ver su presentación."],
    ["추천","For you","おすすめ","Recomendados"],
    ["즐겨찾기","Favorites","お気に入り","Favoritos"],
    ["최근","Recent","最近","Recientes"],
    ["액션","Action","アクション","Acción"],
    ["퍼즐·두뇌","Puzzle & brain","パズル・頭脳","Puzle e ingenio"],
    ["키우기","Raising","育成","Crianza"],
    ["창작","Creative","創作","Creativos"],
    ["미션·레벨","Missions & levels","ミッション・レベル","Misiones y niveles"],
    ["학생 작품","Student creations","生徒の作品","Obras de estudiantes"],
    ["버튼 위치","Button layout","ボタン配置","Posición de botones"],
    ["방 코드로 같은 반 친구와 시간 제한 대결, 또는 Gemini AI와 두기 (이기면 별점)","Timed match with a classmate by room code, or play Gemini AI (win for stars)","ルームコードで時間制の対局、またはGemini AIと（勝つと星）","Partida con tiempo por código de sala, o contra Gemini AI (estrellas si ganas)"],
    ["이주의 게임","Game of the week","今週のゲーム","Juego de la semana"],
    ["축구 로비 (#대#)","Soccer lobby (#v#)","サッカーロビー（#対#）","Sala de fútbol (#c#)"],
    ["3D 운동장 로비를 걸어 다니다 경기 게시판에서 친구와 6대6 축구. 스킬 9종을 상점에서 별점으로 골라요","Walk the 3D field lobby and join 6v6 soccer from the match board. Pick 9 skills in the shop with stars.","3Dグラウンドを歩いて掲示板から6対6サッカー。9種のスキルを星で選べます","Recorre la sala 3D y juega 6 contra 6. Elige entre 9 habilidades con estrellas."],
    ["선생님이 문제를 내고 학생들이 빠르게 맞혀요. 빨리 맞힐수록 점수가 높고, 정답을 맞히면 루비를 받아요","The teacher asks, students answer fast. Faster answers score more, and correct answers earn rubies.","先生が出題し、早く答えるほど高得点。正解でルビー獲得","El profe pregunta y respondéis rápido. Más rápido, más puntos; acertar da rubíes."],
    ["카트를 몰아 트랙을 도는 경주예요. 혼자 기록 도전 또는 방 코드로 최대 8명이 함께 달려요","A kart race. Chase your record alone or race up to 8 players with a room code.","カートレース。一人で記録に挑戦、またはコードで最大8人","Carrera de karts: récord en solitario o hasta 8 con código de sala."],
    ["넓은 맵에 숨은 보물을 제한 시간 안에 찾아요. 방 코드로 친구 최대 28명과 점수 겨루기, 순위별 별점","Find hidden treasure on a big map before time runs out. Compete with up to 28 friends by room code.","広いマップで時間内に宝探し。最大28人で競争","Busca tesoros en un gran mapa a contrarreloj. Hasta 28 amigos con código de sala."],
    ["키보드 질주 탈출 3D","Keyboard Sprint Escape 3D","キーボード疾走脱出3D","Escape veloz de teclado 3D"],
    ["아레나 3D","Arena 3D","アリーナ3D","Arena 3D"],
    ["100개의 문","100 Doors","100の扉","100 puertas"],
    ["다른 탭에 없는 기능만 모았어요. 누르면 그대로 실행돼요.","Extra tools not found in other tabs. Tap to run.","他のタブにない機能を集めました。押すと実行します。","Funciones que no están en otras pestañas. Toca para usarlas."],
    ["거래소","Trading post","取引所","Mercado"],
    ["편의 설정","Comfort settings","便利設定","Ajustes de comodidad"],
    ["카드함","Card box","カードボックス","Buzón de cartas"],
    ["우리 반 이벤트","Class events","クラスイベント","Eventos de clase"],
    ["나의 성장","My progress","わたしの成長","Mi progreso"],
    ["안전·관리","Safety","安全・管理","Seguridad"],
    ["화질: 자동","Graphics: auto","画質：自動","Gráficos: auto"],
    ["업데이트 내역","Update history","更新履歴","Historial de cambios"],
    ["내 정보 요청","Request my data","自分の情報を請求","Solicitar mis datos"],
    ["신고함","Reports","通報箱","Denuncias"],
    ["이상 기록","Anomaly log","異常記録","Registro de anomalías"],
    ["모든 기기 로그아웃","Log out all devices","全端末からログアウト","Cerrar sesión en todos"],
    ["친구를 찾아 요청하고, 친구 목록에서 대화·선물·프로필을 볼 수 있어요.","Find friends and send requests. Chat, gift and view profiles from your list.","友だちを探して申請し、一覧から会話・ギフト・プロフィール。","Busca amigos; desde tu lista puedes chatear, regalar y ver perfiles."],
    ["모둠 (같은 모둠끼리 쉽게 찾아요)","Groups (find your groupmates easily)","グループ（同じ班を見つける）","Grupos (encuentra a tu equipo)"],
    ["아직 모둠이 없어요. 위에서 만들어 보세요.","No group yet. Create one above.","まだグループがありません。上で作りましょう。","Aún no hay grupo. Créalo arriba."],
    ["친구와 1:1로 대화하거나, 친구끼리 그룹을 만들어 함께 얘기해요.","Chat one-to-one, or make a group with friends.","友だちと1対1、またはグループで話そう。","Chatea a solas o crea un grupo de amigos."],
    ["친구와 채팅","Chat with a friend","友だちとチャット","Chatear con un amigo"],
    ["친구를 골라 1:1로 대화해요","Pick a friend to chat one-to-one","友だちを選んで1対1で会話","Elige un amigo para hablar"],
    ["그룹 만들기","Create a group","グループを作る","Crear grupo"],
    ["친구 최대 7명과 함께 그룹을 만들어요","Make a group with up to 7 friends","友だち最大7人でグループ","Grupo con hasta 7 amigos"],
    ["내 그룹 채팅","My group chats","マイグループ","Mis grupos"],
    ["내가 속한 그룹 대화를 열어요","Open your group chats","参加中のグループを開く","Abre tus grupos"],
    ["선생님과 관리자가 쓰는 도구예요.","Tools for teachers and admins.","先生と管理者用のツールです。","Herramientas para profes y admins."],
    ["선생님 대시보드","Teacher dashboard","先生ダッシュボード","Panel del profe"],
    ["학생 현황과 수업 관리","Student status and class control","生徒の状況と授業管理","Estado de alumnos y clase"],
    ["수업 잠금","Class lock","授業ロック","Bloqueo de clase"],
    ["학생들의 게임 시작을 잠가요","Stop students from starting games","ゲーム開始をロック","Impide empezar juegos"],
    ["수업 잠금 풀기","Unlock class","ロック解除","Desbloquear clase"],
    ["잠금을 풀어요","Remove the lock","ロックを解除します","Quita el bloqueo"],
    ["전체 공지 보내기","Send notice to all","全体にお知らせ","Enviar aviso a todos"],
    ["모든 학생에게 공지를 보내요","Send a notice to every student","全生徒にお知らせ","Envía un aviso a todos"],
    ["공지 읽음 현황","Notice read status","既読状況","Lecturas de avisos"],
    ["공지를 누가 읽었는지 봐요","See who read the notice","誰が読んだか確認","Mira quién lo leyó"],
    ["소식 쓰기","Write news","ニュースを書く","Escribir noticia"],
    ["홈에 보이는 소식을 쓰고 고쳐요","Write and edit home news","ホームのニュースを編集","Edita las noticias de inicio"],
    ["전체 새로고침","Reload everyone","全員再読み込み","Recargar a todos"],
    ["모든 학생 화면을 새로고침해요","Reload every student screen","全生徒の画面を更新","Recarga todas las pantallas"],
    ["루비 지급","Give rubies","ルビー支給","Dar rubíes"],
    ["학생에게 루비를 줘요","Give rubies to students","生徒にルビーを渡す","Da rubíes a alumnos"],
    ["계정 밴","Ban account","アカウント停止","Bloquear cuenta"],
    ["계정을 정지해요","Suspend an account","アカウントを停止","Suspende una cuenta"],
    ["계정 전환","Switch account","アカウント切替","Cambiar de cuenta"],
    ["다른 계정으로 바꿔요","Switch to another account","別のアカウントに変更","Usa otra cuenta"],
    ["등록된 명령","Saved commands","登録コマンド","Comandos guardados"],
    ["자주 쓰는 명령을 등록해 두고 바로 실행해요.","Save frequent commands and run them quickly.","よく使うコマンドを登録して実行。","Guarda comandos frecuentes y ejecútalos."],
    ["추가","Add","追加","Añadir"],
    ["아직 등록된 명령이 없어요. 위에서 추가해 주세요.","No saved commands yet. Add one above.","まだコマンドがありません。上で追加してください。","Aún no hay comandos. Añade uno arriba."],
    ["관리자 작업 기록","Admin activity log","管理者の操作記録","Registro de administración"],
    ["최근 관리 작업 100개까지 보여줘요.","Shows up to 100 recent admin actions.","最近の操作を100件まで表示。","Muestra hasta 100 acciones recientes."],
    ["기록 불러오기","Load log","記録を読み込む","Cargar registro"],
    ["프로필","Profile","プロフィール","Perfil"],
    ["계정 아이디","Account ID","アカウントID","ID de cuenta"],
    ["지역","Region","地域","Región"],
    ["입력 안 함","Not set","未入力","Sin indicar"],
    ["국가","Country","国","País"],
    ["연령대","Age group","年齢層","Grupo de edad"],
    ["닉네임 바꾸기","Change nickname","ニックネーム変更","Cambiar apodo"],
    ["비밀번호 바꾸기","Change password","パスワード変更","Cambiar contraseña"],
    ["소개글","About me","自己紹介","Sobre mí"],
    ["지역 · 국가 · 연령대 수정","Edit region, country, age","地域・国・年齢層を編集","Editar región, país y edad"],
    ["본인만 볼 수 있어요 (선택 입력)","Only you can see this (optional)","自分だけに表示（任意）","Solo tú lo ves (opcional)"],
    ["회원 탈퇴","Delete account","退会","Eliminar cuenta"],
    ["계정 삭제 · 계정과 데이터를 모두 지워요 (되돌릴 수 없어요)","Delete your account and all data (cannot be undone)","アカウントと全データを削除（元に戻せません）","Borra tu cuenta y datos (no se puede deshacer)"],
    ["플록스랜드 PLUS","FloxLand PLUS","FloxLand PLUS","FloxLand PLUS"],
    ["버그 신고 또는 사용자 신고","Report a bug or a user","不具合・ユーザーの通報","Informar de un fallo o usuario"],
    ["플록스랜드 스튜디오","FloxLand Studio","FloxLandスタジオ","Estudio FloxLand"],
    ["3D로 게임을 만들고, 검토를 받으면 게임 목록에 올라가요. 친구와 함께 할 수 있어요.","Build 3D games. After review they join the game list so friends can play.","3Dゲームを作り、審査後に一覧へ。友だちと遊べます。","Crea juegos 3D; tras revisarlos salen en la lista para jugar con amigos."],
    ["Make · 예제로 시작","Make · start from an example","Make・例から始める","Make · empieza con un ejemplo"],
    ["빈 평지","Empty plain","空の平地","Llanura vacía"],
    ["처음부터 마음대로 만들어요","Build anything from scratch","ゼロから自由に作る","Crea desde cero"],
    ["점프 타워","Jump tower","ジャンプタワー","Torre de saltos"],
    ["빙글빙글 올라가는 탑","A tower that spirals upward","ぐるぐる登る塔","Una torre en espiral"],
    ["용암 다리","Lava bridge","溶岩の橋","Puente de lava"],
    ["움직이는 발판으로 용암 건너기","Cross lava on moving platforms","動く足場で溶岩を渡る","Cruza la lava en plataformas"],
    ["동전 마을","Coin village","コイン村","Pueblo de monedas"],
    ["마을 곳곳의 동전 모으기","Collect coins around the village","村のコインを集める","Recoge monedas por el pueblo"],
    ["열쇠 미로","Key maze","鍵の迷路","Laberinto de la llave"],
    ["열쇠를 찾아 문을 열어요","Find the key and open the door","鍵を探して扉を開ける","Encuentra la llave y abre la puerta"],
    ["하늘 섬","Sky islands","空の島","Islas del cielo"],
    ["점프대와 순간이동으로 섬 여행","Island hop with jump pads and teleports","ジャンプ台とワープで島めぐり","Viaja con trampolines y portales"],
    ["몬스터 마을","Monster village","モンスター村","Pueblo de monstruos"],
    ["주민과 이야기하고 몬스터를 피해요","Talk to villagers and dodge monsters","村人と話してモンスターを避ける","Habla con vecinos y esquiva monstruos"],
    ["버튼 퍼즐","Button puzzle","ボタンパズル","Puzle de botones"],
    ["코딩 버튼으로 문과 다리 열기","Open doors and bridges with coded buttons","コードボタンで扉と橋を開く","Abre puertas y puentes con botones"],
    ["검토 대기 #개","# awaiting review","審査待ち #件","# en revisión"],
    ["기다리는 게임이 없어요.","No games waiting.","待っているゲームはありません。","No hay juegos en espera."],
    ["완주 배지","Finish badges","完走バッジ","Insignias de meta"],
    ["완주한 게임 #개","Games finished: #","完走したゲーム #個","Juegos completados: #"],
    ["내가 올린 게임","My uploaded games","投稿したゲーム","Mis juegos subidos"],
    ["아직 올린 게임이 없어요.","You haven't uploaded a game yet.","まだ投稿がありません。","Aún no has subido juegos."],
    ["모자","Hats","帽子","Sombreros"],
    ["머리","Hair","髪","Pelo"],
    ["얼굴","Face","顔","Cara"],
    ["상의","Tops","トップス","Parte de arriba"],
    ["하의","Bottoms","ボトムス","Parte de abajo"],
    ["신발","Shoes","くつ","Zapatos"],
    ["등","Back","背中","Espalda"],
    ["손","Hands","手","Manos"],
    ["목","Neck","首","Cuello"],
    ["오라","Aura","オーラ","Aura"],
    ["피부","Skin","肌","Piel"],
    ["움직임","Animation","動き","Animación"],
    ["아이템 #개","# items","アイテム #個","# objetos"],
    ["종류별 해제","Unequip by type","種類ごとに外す","Quitar por tipo"],
    ["사진 저장","Save photo","写真を保存","Guardar foto"],
    ["친구 코디","Friends' outfits","友だちコーデ","Looks de amigos"],
    ["불러오기","Load","読み込む","Cargar"],
    ["코디 코드 복사","Copy outfit code","コーデコードをコピー","Copiar código de look"],
    ["코디 코드 붙여넣기","Paste outfit code","コーデコードを貼り付け","Pegar código de look"]].forEach(r => add(...r));
  [['키보드 질주 탈출 #D', 'Keyboard Sprint Escape #D', 'キーボード疾走脱出#D', 'Escape veloz de teclado #D'],
    ['아레나 #D', 'Arena #D', 'アリーナ#D', 'Arena #D'],
    ['#개의 문', '# Doors', '#の扉', '# puertas'],
    ['종족을 뽑고 스킬로 겨루는 3D 팀 결투 (1:1 ~ 5:5, 빈자리는 로봇)', 'Draw a race and fight 3D team duels (1v1 to 5v5, bots fill empty seats)', '種族を引いて3Dチーム対戦（1対1〜5対5、空きはロボ）', 'Saca una raza y lucha en duelos 3D (1c1 a 5c5, robots en huecos)'],
    ['예제로 시작', 'Start from an example', '例から始める', 'Empieza con un ejemplo']].forEach(r => add(...r));
  /* 정규식 패턴 */
  const P = [
    [/^(\d+)문제 · /, { en: '$1 questions · ', ja: '$1問 · ', es: '$1 preguntas · ' }],
    [/^만든이 (.+)$/, { en: 'By $1', ja: '作成者 $1', es: 'Por $1' }],
    [/^🎄 (.+)·12\/31까지$/, { en: '🎄 $1 · until 12/31', ja: '🎄 $1・12/31まで', es: '🎄 $1 · hasta el 31/12' }]
  ];

  const store = (() => { try { return localStorage; } catch (e) { return { getItem() { return null; }, setItem() {} }; } })();
  const detect = () => { const n = (navigator.language || 'ko').slice(0, 2).toLowerCase(); return LANGS[n] ? n : 'en'; };
  let cur = store.getItem('sablox_lang'); if (!LANGS[cur]) cur = detect();
  const orig = new WeakMap(), lastSet = new WeakMap(), origAttr = new WeakMap(), ATTRS = ['placeholder', 'title', 'alt', 'aria-label'];
  const HAS = /[가-힣]/;

  /* 한 조각 찾기: 그대로 → 앞의 그림문자 떼고 → 뒤의 기호·숫자까지 떼고. 없는 언어는 영어로 */
  const LEAD = /^[^가-힣A-Za-z0-9#(]*/, TAIL = /[\s:：!?.·→←▶▸()\[\]+×\-–—/|#♦…]*$/;
  const get = k => { const e = Object.prototype.hasOwnProperty.call(D, k) ? D[k] : null; return e ? (e[cur] || e.en) : null; };
  // 숫자·이름이 끼어드는 문장: '{} 님이 들어왔어요' 처럼 등록해요. 번역문의 {1} {2} 로 순서를 바꿀 수 있어요.
  const T = [];
  const patterns = list => {
    list.forEach(([ko, en]) => {
      const re = new RegExp('^' + ko.split('{}').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.*?)') + '$');
      T.push({ re, en, size: ko.replace(/\{\}/g, '').length });
    });
    T.sort((a, b) => b.size - a.size);   // 글자가 많은(더 정확한) 틀부터 맞춰요
  };
  function fill(t) {
    for (const { re, en } of T) {
      const m = t.match(re); if (!m) continue;
      let i = 0; return en.replace(/\{(\d?)\}/g, (_, n) => { const x = m[n ? +n : ++i] || ''; return (x && piece(x)) || x; });
    }
    return null;
  }
  function piece(t) {
    let r = get(t); if (r) return r;
    for (const [re, o] of P) if (re.test(t)) return t.replace(re, o[cur] || o.en);
    const nums = []; const n = t.replace(/\d+(?:[.,]\d+)*/g, m => { nums.push(m); return '#'; });
    const back = x => { let i = 0; return x.replace(/#/g, () => (i < nums.length ? nums[i++] : '#')); };
    r = get(n); if (r) return back(r);
    const lead = n.match(LEAD)[0], rest = n.slice(lead.length);
    r = get(rest); if (r) return back(lead + r);
    const tail = rest.match(TAIL)[0], core = rest.slice(0, rest.length - tail.length);
    r = core && get(core); return r ? back(lead + r + tail) : fill(t);
  }
  const memo = new Map();
  function tr(s) {
    if (cur === 'ko' || !s) return s;
    const t = s.trim(); if (!HAS.test(t)) return s;
    const key = cur + '\u0001' + t; let r = memo.get(key);
    if (r === undefined) {
      r = piece(t);
      if (!r && t.includes(' · ')) { const parts = t.split(' · '), out = parts.map(x => piece(x.trim()) || x); if (out.some((x, i) => x !== parts[i])) r = out.join(' · '); }
      if (!r) r = combo(t);
      if (memo.size > 4000) memo.clear();
      memo.set(key, r || null);
    }
    // 1명일 때는 단수형
    if (r) r = r.replace(/(^|[^\d.,])1 (players|jugadores|jogadores|joueurs|items)\b/g, (_, a, w) => a + '1 ' + w.slice(0, w.endsWith('es') ? -2 : -1));
    return r ? s.replace(t, () => r) : s;
  }
  // '빨강 야구모자'처럼 색과 아이템 이름이 붙은 글: 둘 다 아이템 사전에 있을 때만 나눠서 번역해요
  const ITEMS = new Set();
  function combo(t) {
    for (let i = t.indexOf(' '); i > 0; i = t.indexOf(' ', i + 1)) {
      const a = t.slice(0, i), b = t.slice(i + 1); if (!ITEMS.has(a) || !ITEMS.has(b)) continue;
      const x = piece(a), y = piece(b); if (!x || !y) continue;
      return cur === 'es' || cur === 'pt' || cur === 'vi' ? y + ' · ' + x : cur === 'ja' || cur === 'zh' ? x + '・' + y : x + ' ' + y;
    }
    return null;
  }
  function node(n) {
    if (n.nodeType === 3) {
      const p = n.parentNode; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return; if (p && p.closest && p.closest('[data-notr]')) return;
      if (!orig.has(n) || (lastSet.has(n) && n.nodeValue !== lastSet.get(n))) { if (!HAS.test(n.nodeValue)) { orig.delete(n); lastSet.delete(n); return; } orig.set(n, n.nodeValue); }
      const o = orig.get(n); const v = cur === 'ko' ? o : tr(o); if (n.nodeValue !== v) n.nodeValue = v; lastSet.set(n, n.nodeValue);
      return;
    }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.nodeName)) return; if (n.closest && n.closest('[data-notr]')) return;
    ATTRS.forEach(a => {
      if (!n.hasAttribute(a)) return;
      let m = origAttr.get(n); if (!m) { m = {}; origAttr.set(n, m); }
      if (!(a in m)) { const v = n.getAttribute(a); if (!HAS.test(v)) return; m[a] = v; }
      const v = cur === 'ko' ? m[a] : tr(m[a]); if (n.getAttribute(a) !== v) n.setAttribute(a, v);
    });
    n.childNodes.forEach(node);
  }
  // 바뀌자마자(화면에 그리기 전에) 번역해요. 게임이 매 프레임 글자를 새로 써도 한국어가 남지 않아요.
  const obs = new MutationObserver(ms => {
    if (cur === 'ko') return;
    ms.forEach(m => { if (m.type === 'childList') m.addedNodes.forEach(n => { if (n.isConnected) node(n); }); else if (m.target.isConnected) node(m.target); });
    obs.takeRecords();
  });
  function run(root) { node(root || document.body); obs.takeRecords(); }
  obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  function set(l) {
    if (!LANGS[l]) return; cur = l; memo.clear(); store.setItem('sablox_lang', l); I18N.lang = l;
    document.documentElement.lang = l; run(); document.querySelectorAll('.sbx-lang').forEach(s => { s.value = l; });
  }
  function picker() {
    const s = document.createElement('select'); s.className = 'sbx-lang'; s.setAttribute('aria-label', 'Language');
    s.style.cssText = 'background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:6px 10px;font:inherit;font-size:13px;cursor:pointer';
    Object.keys(LANGS).forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = '🌐 ' + LANGS[k]; o.style.color = '#000'; s.appendChild(o); });
    s.value = cur; s.onchange = () => set(s.value); return s;
  }
  const IN_GAME = /^\/games\//.test(location.pathname);
  function mount() {
    if (IN_GAME) return;   // 게임 화면은 메인에서 고른 언어를 그대로 써요 (버튼을 가리지 않게)
    const st = document.createElement('style'); st.textContent = 'body:has(#game:not(.hidden)) .sbx-lang{display:none!important}'; document.head.appendChild(st);
    if (!document.querySelector('.sbx-lang')) {
      // 화면 맨 아래에 고정: 로비·메뉴 등 모든 화면에서 항상 보이게 (게임 화면에서는 위 규칙으로 숨김)
      const p = picker(); p.style.cssText += ';position:fixed;bottom:10px;left:50%;transform:translateX(-50%);z-index:9000;box-shadow:0 2px 8px #0006';
      document.body.appendChild(p);
    }
  }
  /* 게임 속 캔버스 글자와 알림창도 번역 */
  const C = window.CanvasRenderingContext2D;
  if (C) ['fillText', 'strokeText', 'measureText'].forEach(k => {
    const f = C.prototype[k];
    C.prototype[k] = function (text, ...rest) { return f.call(this, typeof text === 'string' ? tr(text) : text, ...rest); };
  });
  ['alert', 'confirm', 'prompt'].forEach(k => { const f = window[k]; if (typeof f === 'function') window[k] = (m, ...r) => f.call(window, typeof m === 'string' ? tr(m) : m, ...r); });
  /* 'ko|en|ja|es|zh|vi|pt' 한 줄씩. 빈 칸은 그대로 두고, 이미 있는 번역은 보태기만 해요 */
  const table = text => text.split('\n').forEach(line => {
    const [ko, ...v] = line.split('|'); if (!ko || !v.length) return;
    const e = D[ko] || (D[ko] = {});
    ['en', 'ja', 'es', 'zh', 'vi', 'pt'].forEach((l, i) => { if (v[i]) e[l] = v[i]; });
  });
  window.I18N = { lang: cur, set, tr, LANGS, add, table, patterns, picker, items: list => { list.forEach(x => ITEMS.add(x)); memo.clear(); }, refresh: () => { memo.clear(); if (document.body) run(); } };
  const go = () => { mount(); document.documentElement.lang = cur; run(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
