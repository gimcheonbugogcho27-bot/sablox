// FloxLand 플랫폼: 로그인 · 로비 · 아바타 · 루비 · 게임 저장
(function () {
  const $ = id => document.getElementById(id);
  const loc = () => ({ ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', es: 'es-ES', zh: 'zh-CN', vi: 'vi-VN', pt: 'pt-BR' })[document.documentElement.lang] || undefined;
  const cfg = window.SABLOX_CONFIG || {};
  const AV = window.SABLOX_AV;
  const GAMES = [
    { key: 'snow', title: '❄️ 4반의 눈게임', desc: '눈 내리는 마을에서 친구들과 눈싸움 대전! 방 코드로 모여 팀전까지 (3D)' },
    { key: 'speeddraw', title: '🎨 스피드 드로우', desc: '같은 주제를 제한 시간 안에 그리고, 서로 별점 투표로 겨루는 멀티플레이 그림 게임' },
    { key: 'chess', title: '♟️ 체스', desc: '방 코드로 같은 반 친구와 시간 제한 대결, 또는 Gemini AI와 두기 (이기면 별점)' },
    { key: 'soccer', title: '⚽ 축구 로비 (6대6)', desc: '3D 운동장 로비를 걸어 다니다 경기 게시판에서 친구와 6대6 축구. 스킬 9종을 상점에서 별점으로 골라요' },
    { key: 'quiz', title: '🧠 실시간 퀴즈 대결', desc: '선생님이 문제를 내고 학생들이 빠르게 맞혀요. 빨리 맞힐수록 점수가 높고, 정답을 맞히면 루비를 받아요' },
    { key: 'racing', title: '🏎️ 레이싱 카트', desc: '카트를 몰아 트랙을 도는 경주예요. 혼자 기록 도전 또는 방 코드로 최대 8명이 함께 달려요' },
    { key: 'treasure', title: '💎 보물찾기', desc: '넓은 맵에 숨은 보물을 제한 시간 안에 찾아요. 방 코드로 친구 최대 28명과 점수 겨루기, 순위별 별점' },
    { key: 'speed', title: '⌨️ 키보드 질주 탈출 3D', desc: '키보드를 누르며 탈출하기' },
    { key: 'egg', title: '🥚 알 지키기 대작전', desc: '알을 훔치고 부화시켜 키우기 (3D)' },
    { key: 'skillpvp', title: '🔮 SKIIL PVP', desc: '종족을 뽑고 스킬로 겨루는 3D 팀 결투 (1:1 ~ 5:5, 빈자리는 로봇)' },
    { key: 'rivals', title: '⚔️ 아레나 3D', desc: '라운드형 3D 대결' },
    { key: 'blockblast', title: '🧱 블록 팡 퍼즐', desc: '블록 퍼즐' },
    { key: 'tower', title: '🗼 아무도 못 깨는 타워', desc: '10층 점프맵' },
    { key: 'fisch', title: '🎣 바다 낚시왕', desc: '낚싯대를 던져 물고기를 잡고 팔아 성장하기 (3D)' },
    { key: 'petride', title: '🐾 펫 타기 월드', desc: '알을 부화해 펫을 키우고 타고 날아요 (3D)' },
    { key: 'forest99', title: '🌲 숲속 생존 캠프', desc: '모닥불을 지키며 숲에서 99번의 밤 버티기 (3D)' },
    { key: 'feedthrow', title: '🥕 동물에게 먹이 던지기', desc: '먹이를 멀리 던져 동물을 모으고 돈 벌기 (3D)' },
    { key: 'zombie', title: '🧟 좀비 아레나', desc: '웨이브마다 몰려오는 좀비와 보스를 막아내요 (3D)' },
    { key: 'toh', title: '🌈 무지개 탑', desc: '매번 새로 생기는 탑을 시간 안에 꼭대기까지! (3D)' },
    { key: 'mm2', title: '🕵️ 숨은 범인 찾기', desc: '술래·보안관·시민! 정체를 숨기고 끝까지 살아남기 (3D)' },
    { key: 'doors', title: '🚪 100개의 문', desc: '방을 지나 100번째 문까지! 괴물이 오면 옷장에 숨어요 (3D)' },
    { key: 'garden', title: '🌱 정원 가꾸기', desc: '씨앗을 심고 키워 수확해 팔고 밭을 넓혀요 (3D)' },
    { key: 'poop', title: '💩 똥 장사 타이쿤', desc: '하수구 친구들의 똥을 모아 팔고 슈퍼카를 사요 (3D)' },
    { key: 'fashion', title: '👗 패션쇼', desc: '주제에 맞게 코디하고 런웨이를 걸어요 (3D)' },
    { key: 'icetag', title: '🧊 얼음땡', desc: '술래에게 잡히면 얼어요! 친구 곁에 머물러 녹이고 3라운드 점수를 겨뤄요 (3D)' },
    { key: 'bomb', title: '💣 폭탄 돌리기', desc: '터지기 전에 미션을 풀고 친구에게 넘겨요! 방을 만들어 함께 해요' },
    { key: 'fruitbell', title: '🔔 과일 종치기', desc: '한 가지 과일이 5개면 먼저 종을 쳐요! 방을 만들어 함께 해요' },
    { key: 'numtiles', title: '🔢 숫자 타일 조합', desc: '같은 색 연속이나 같은 숫자로 묶어 먼저 손을 비워요! 2~4명' }
  ];
  /* 게임 조작 도움말: k = PC 조작, t = 모바일(터치) 조작 */
  const GAME_HELP = {
    snow: { k: '좌클릭(꾹) 눈 던지기 · 우클릭 빙결폭탄 · WASD 이동 · Shift 달리기 · Space 점프 · Ctrl 엄폐 · T 태블릿 화면', t: '화면에 나오는 버튼으로 이동하고 눈을 던져요' },
    speeddraw: { k: '1~7 숫자 키로 도구 바꾸기 · Z/Y 취소·다시 · 휠로 확대', t: '두 손가락으로 확대·이동 · 아래 도구 버튼 누르기' },
    speed: { k: '마우스 왼쪽 드래그로 이동 · 우클릭 드래그로 시점 · 대시·점프 버튼', t: '왼쪽 드래그로 이동 · 대시·점프 버튼' },
    egg: { k: 'WASD/방향키 이동 · Space 점프 · E 행동 · 마우스 드래그 시점 · 휠 확대', t: '왼쪽 화면 드래그로 이동 · 오른쪽 드래그로 시점 · 두 손가락 확대' },
    skillpvp: { k: 'WASD 이동 · Space 점프 · J 기본공격 · K L U I O 스킬 · 드래그로 시점', t: '왼쪽 조이스틱 · 오른쪽 스킬 버튼 · 빈 곳을 끌어 시점' },
    rivals: { k: 'WASD 이동 · 드래그로 시점 · 숫자 1·2 · Q · R', t: '왼쪽 조이스틱으로 이동 · 오른쪽 드래그로 시점' },
    blockblast: { k: '블록을 끌어서 빈칸에 놓기', t: '블록을 손가락으로 끌어서 놓기' },
    tower: { k: 'WASD 이동 · Space 점프 · 마우스 드래그로 시점 · Q/E 회전 · 휠 확대', t: '왼쪽 화면을 밀어서 이동 · 오른쪽 드래그로 시점 · 점프 버튼' },
    petride: { k: '화면 버튼(알·가방·이동·도감)으로 조작', t: '화면 버튼으로 조작' },
    fisch: { k: '화면(또는 마우스)을 누르고 있으면 초록 칸이 오른쪽으로, 떼면 왼쪽으로', t: '화면을 누르고 있다가 떼기' },
    forest99: { k: 'WASD 이동 · Space 점프 · E·F 행동 · Q·R · 마우스 클릭으로 공격', t: '화면 버튼으로 공격·행동' },
    feedthrow: { k: 'WASD 이동 · E·F · 던지기 버튼을 눌렀다 떼어 세기 조절', t: '던지기 버튼을 누르고 떼기' },
    zombie: { k: 'WASD/방향키 이동 · 마우스로 조준·클릭 사격 · 숫자 1~6 무기 바꾸기', t: '왼쪽 조이스틱 이동 · 오른쪽 조이스틱 조준·사격 · 수류탄·대시·스킬 버튼' },
    toh: { k: 'WASD 이동 · Space 점프 · 마우스 드래그로 시점 · V 1인칭 · 숫자 1~3 장비', t: '왼쪽 조이스틱 이동 · 점프 버튼' },
    mm2: { k: 'WASD 이동 · Space 점프 · E·F·Q·R 키로 행동', t: '화면 버튼으로 행동' },
    doors: { k: 'WASD 이동 · E 상호작용 · F 손전등 · 숫자 1~5', t: '화면을 눌러서 조작 (❓ 도움말 참고)' },
    garden: { k: '밭을 클릭해 심기·수확 · E 행동', t: '밭을 탭해서 심기·수확' },
    poop: { k: 'E·Space 행동 · 초록 칸에 바늘이 왔을 때 클릭', t: '초록 칸에 바늘이 왔을 때 화면 탭' },
    mapplay: { k: 'WASD 이동 · Space 점프', t: '화면 버튼으로 이동·점프' },
    bomb: { k: '마우스로 답을 고르고 넘길 친구를 누르기', t: '답을 누르고 넘길 친구를 누르기' },
    fruitbell: { k: '과일이 5개면 Space 로 종치기 · 내 차례에 Enter 로 뒤집기', t: '과일이 5개면 종 누르기 · 내 차례에 뒤집기 누르기' },
    numtiles: { k: '타일을 눌러 고르고 묶음을 눌러 옮기기 · 완료 또는 뽑기', t: '타일을 눌러 고르고 묶음을 눌러 옮기기' },
    icetag: { k: 'WASD/방향키로 이동 · 친구 곁에 머물러 녹이기', t: '왼쪽 조이스틱으로 이동' },
    fashion: { k: '버튼과 클릭으로 아이템 고르기 · 런웨이에서 포즈·회전 버튼', t: '화면 버튼으로 고르기' }
  };
  function openGameHelp() {
    const key = curGame;
    const g = GAMES.find(x => x.key === key);
    const h = GAME_HELP[key] || { k: '게임 안 도움말(❓)을 참고해 주세요', t: '' };
    const touch = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    let box = $('ctl-help');
    if (box) box.remove();
    box = document.createElement('div'); box.id = 'ctl-help';
    box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:70;padding:12px';
    box.innerHTML = '<div style="background:#1e1b4b;border:1px solid #fff3;border-radius:16px;padding:16px;width:min(94vw,420px);max-height:80vh;overflow:auto;color:#fff">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b>❔ ' + escRl(g ? g.title : '조작법') + '</b><button id="ch-x" class="ghost">닫기</button></div>' +
      '<div style="margin-top:12px;font-size:15px;line-height:1.6">' +
      '<div style="opacity:' + (touch ? '.6' : '1') + '"><b>⌨️ PC</b><br>' + escRl(h.k) + '</div>' +
      (h.t ? '<div style="margin-top:10px;opacity:' + (touch ? '1' : '.6') + '"><b>📱 모바일</b><br>' + escRl(h.t) + '</div>' : '') +
      (['speeddraw', 'fashion', 'icetag', 'egg'].indexOf(key) >= 0 ? '<a href="/tutorial.html?g=' + key + '" target="_blank" rel="noopener" style="display:inline-block;margin-top:14px;padding:10px 14px;border-radius:12px;background:#5b4bd6;color:#fff;text-decoration:none;font-weight:700">🎬 튜토리얼 영상 보기</a>' : '') +
      '</div></div>';
    hostEl().appendChild(box);
    box.addEventListener('click', e => { if (e.target === box) box.remove(); });
    box.querySelector('#ch-x').onclick = () => box.remove();
  }
  const EMAIL_DOMAIN = 'sablox.invalid';

  let sb = null, user = null, profile = null, avatar = AV.normalize({}), curGame = null;
  let adminFlag = false, adminNames = new Set(); /* 관리자 여부는 DB(admins 테이블)에서 받아와요 */
  let gameReady = false, readyWatch = null;
  let recFrames = [], replayMode = false, pendingReplay = null;
  /* 경기 장면 저장: 내 기록으로 서버에 보관 (게임당 최근 20개) */
  async function saveReplay(game, meta) {
    const frames = recFrames; recFrames = [];
    if (!frames.length || !sb) return;
    const json = JSON.stringify(frames);
    if (json.length > 1900000) { toast('🎬 기록이 너무 길어 저장하지 못했어요'); return; }
    try {
      const { error } = await sb.rpc('replay_save', { p_game: game, p_room: curRoomCode || '', p_meta: meta || {}, p_frames: frames });
      if (error) throw error;
      toast('🎬 경기 장면을 저장했어요 (로비 🎬 다시보기)');
    } catch (e) { toast('🎬 장면 저장에 실패했어요'); }
  }
  async function sendReplay(win, id) {
    try {
      const { data, error } = await sb.rpc('replay_get', { p_id: id });
      const row = !error && data && data[0];
      if (!row) { toast('🎬 기록을 찾지 못했어요'); return; }
      win.postMessage({ type: 'sablox-replay', meta: row.meta || {}, frames: row.frames || [] }, '*');
    } catch (e) { toast('🎬 기록을 불러오지 못했어요'); }
    pendingReplay = null;
  }
  /* 다시보기 목록 */
  async function openReplays() {
    if (!user) { toast('로그인 후 볼 수 있어요'); return; }
    let box = $('replay-list');
    if (box) box.remove();
    box = document.createElement('div'); box.id = 'replay-list';
    box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:50;padding:12px';
    box.innerHTML = '<div style="background:#1e1b4b;border:1px solid #fff3;border-radius:16px;padding:16px;width:min(94vw,460px);max-height:80vh;overflow:auto;color:#fff">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b>🎬 다시보기</b><button id="rp-x" class="ghost">닫기</button></div>' +
      '<div id="rp-body" style="margin-top:10px;font-size:14px;display:grid;gap:6px">불러오는 중…</div></div>';
    hostEl().appendChild(box);
    box.addEventListener('click', e => { if (e.target === box) box.remove(); });
    box.querySelector('#rp-x').onclick = () => box.remove();
    const body = box.querySelector('#rp-body');
    const { data, error } = await sb.rpc('replay_list');
    if (error) { body.textContent = '목록을 불러오지 못했어요.'; return; }
    if (!data || !data.length) { body.textContent = '아직 저장된 경기 장면이 없어요. 게임을 끝까지 하면 자동으로 저장돼요.'; return; }
    body.innerHTML = data.map(r => {
      const g = GAMES.find(x => x.key === r.game);
      const when = new Date(r.created_at).toLocaleString(loc(), { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      const memo = r.meta && r.meta.summary ? escRl(String(r.meta.summary).slice(0, 60)) : '';
      return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:#0003;border-radius:10px;padding:8px 10px">' +
        '<div><b>' + escRl(g ? g.title : r.game) + '</b><div style="font-size:12px;opacity:.75">' + escRl(when) + (memo ? ' · ' + memo : '') + '</div></div>' +
        '<button data-rid="' + r.id + '" data-game="' + escRl(r.game) + '">▶ 보기</button></div>';
    }).join('');
    body.querySelectorAll('button[data-rid]').forEach(b => b.onclick = () => {
      const g = GAMES.find(x => x.key === b.dataset.game); if (!g) return;
      box.remove(); launch(g, '', b.dataset.rid);
    });
    // 게임별 필터 + 제목 검색
    const kinds = [...new Set(data.map(r => r.game))];
    const bar = document.createElement('div'); bar.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
    bar.innerHTML = '<select id="rp-f" style="flex:1;min-width:120px;padding:8px;border-radius:10px;background:#0003;color:#fff;border:1px solid #fff3"><option value="">전체 게임</option>' + kinds.map(k => '<option value="' + escRl(k) + '">' + escRl((GAMES.find(x => x.key === k) || { title: k }).title) + '</option>').join('') + '</select><input id="rp-q" placeholder="날짜·메모 검색" style="flex:1;min-width:120px;padding:8px;border-radius:10px;background:#0003;color:#fff;border:1px solid #fff3">';
    body.before(bar);
    const applyF = () => { const f = bar.querySelector('#rp-f').value, q = bar.querySelector('#rp-q').value.trim().toLowerCase(); body.querySelectorAll('[data-rid]').forEach(btn => { const row = btn.parentElement; const txt = row.textContent.toLowerCase(); row.style.display = ((!f || btn.dataset.game === f) && (!q || txt.includes(q))) ? '' : 'none'; }); };
    bar.querySelector('#rp-f').onchange = applyF; bar.querySelector('#rp-q').oninput = applyF;
  }

  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    $(id).classList.remove('hidden');
  }
  const emailOf = u => {
    u = u.trim().toLowerCase();
    if (/^[a-z0-9]+$/.test(u)) return `${u}@${EMAIL_DOMAIN}`;
    const hex = Array.from(new TextEncoder().encode(u)).map(b => b.toString(16).padStart(2, '0')).join('');
    return `u-${hex}@${EMAIL_DOMAIN}`;
  };
  const validUser = u => /^[a-zA-Z0-9가-힣]{2,16}$/.test(u);
  const msg = (id, text) => { $(id).textContent = text; };
  /* 가입·로그인 오류는 해당 입력칸 바로 아래에 보여줘요 */
  function clearFieldErrs() {
    document.querySelectorAll('.field-err').forEach(e => e.remove());
    document.querySelectorAll('#auth [aria-invalid]').forEach(e => { e.removeAttribute('aria-invalid'); e.removeAttribute('aria-describedby'); });
  }
  function fieldErr(id, text) {
    clearFieldErrs(); msg(id.startsWith('su') ? 'su-msg' : 'lg-msg', '');
    const i = $(id), at = i.closest('.pw-wrap') || i.closest('.keep-row') || i;
    const e = document.createElement('small'); e.className = 'field-err'; e.id = id + '-err'; e.setAttribute('role', 'alert'); e.textContent = text;
    at.insertAdjacentElement('afterend', e);
    i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', e.id); i.focus();
    i.addEventListener('input', clearFieldErrs, { once: true });
    const cold = $('cold-msg'); if (cold) cold.style.display = 'none';
  }

  /* ---------- 내 정보 ---------- */
  let sessionExpired = false, leavingAuth = false;
  async function loadMe() {
    /* 새로고침 직후 저장된 로그인 정보를 다시 확인하는 동안 일시적으로 실패할 수 있어요.
       저장된 로그인이 있으면 몇 번 더 확인하고, 없을 때만 로그인 화면으로 보내요. */
    let u = null;
    let stored = null, rejected = false;
    try { const { data } = await sb.auth.getSession(); stored = data && data.session; } catch (e) { /* 무시 */ }
    const hadSession = !!stored;
    for (let i = 0; i < 4 && !u; i++) {
      try {
        const { data, error } = await sb.auth.getUser();
        if (!error && data && data.user) u = data.user;
        else if (error && (error.status === 401 || error.status === 403)) rejected = true;
      } catch (e) { /* 다시 시도 */ }
      if (u) break;
      try { const { data } = await sb.auth.getSession(); stored = data && data.session; } catch (e) { /* 무시 */ }
      if (!stored) break;
      await new Promise(r => setTimeout(r, 1000));
    }
    // 서버가 거절한 것이 아니라 연결이 잠깐 안 되는 것이면, 저장된 로그인을 그대로 써요
    if (!u && !rejected && stored && stored.user) u = stored.user;
    sessionExpired = !u && hadSession;
    user = u || null;
    if (!user) return false;
    const [{ data: p }, { data: a }, { data: ow }, { data: adm }, { data: names }] = await Promise.all([
      sb.from('profiles').select('username,display_name,robux,bio,title').eq('id', user.id).maybeSingle(),
      sb.from('avatars').select('config').eq('user_id', user.id).maybeSingle(),
      sb.from('owned_items').select('item_id').eq('user_id', user.id),
      sb.rpc('is_admin'),
      sb.rpc('admin_usernames')
    ]);
    profile = p;
    adminFlag = adm === true;
    adminNames = new Set((names || []).map(n => String(n).toLowerCase()));
    owned = new Set((ow || []).map(r => r.item_id));
    avatar = AV.normalize(a && a.config);
    return true;
  }

  /* ---------- FloxLand PLUS ---------- */
  let plusInfo = null;
  async function refreshPlus() {
    if (!sb || !user) return null;
    try {
      const { data, error } = await sb.rpc('plus_status');
      if (error) throw error;
      plusInfo = data;
      if (data && data.robux != null && !isAdmin()) { profile.robux = data.robux; setRobux(); }
      const b = $('btn-plus'); if (b) b.textContent = data && data.active ? '✨ PLUS 회원' : '✨ PLUS';
      const nm = $('me-name'); if (nm && data && data.active && nm.textContent.indexOf('PLUS') < 0) nm.insertAdjacentHTML('beforeend', ' ✨PLUS');
      if (data && data.renewed > 0) toast('✨ PLUS 자동 갱신! -♦ 250 / +♦ 500 (' + data.renewed + '회)');
    } catch (err) { console.error('plus_status', err); }
    return plusInfo;
  }
  /* 전체화면(게임 화면) 중에는 전체화면 요소 안에 붙여야 창이 보여요 */
  function hostEl() { return document.fullscreenElement || document.webkitFullscreenElement || document.body; }
  /* ---------- 모달 닫기: ESC 한 번에 가장 위의 창 하나만, 안드로이드 뒤로가기도 같은 방식 ---------- */
  const CLOSE_RE = /닫기|취소|나가기|✕|×/;
  function topModal() {
    let best = null, bz = -1;
    document.querySelectorAll('div').forEach(d => {
      if (d.id === 'admin-notice-btn' || d.id === 'aurora-strip') return;
      const cs = getComputedStyle(d);
      if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return;
      const z = Number(cs.zIndex) || 0;
      if (z < 50 || z < bz) return;
      const x = [...d.querySelectorAll('button')].find(b => b.offsetParent !== null && (CLOSE_RE.test(b.textContent) || /-x$|-close$|^x$/.test(b.id) || b.hasAttribute('data-mclose')));
      if (x) { best = x; bz = z; }
    });
    return best;
  }
  function closeTopModal() { const x = topModal(); if (!x) return false; x.click(); return true; }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && closeTopModal()) e.preventDefault(); });
  // 뒤로가기(안드로이드 APK·WebView): 열린 창이 있으면 그것만 닫고, 없으면 게임 중이면 로비로
  try { history.pushState({ sbx: 1 }, ''); } catch (e) { /* 무시 */ }
  addEventListener('popstate', () => {
    if (!closeTopModal() && curGame) leaveGame();
    try { history.pushState({ sbx: 1 }, ''); } catch (e) { /* 무시 */ }
  });

  function toast(msg) { const t = document.createElement('div'); t.textContent = msg; t.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#b45309;color:#fff;font-weight:900;padding:10px 18px;border-radius:14px;z-index:99999;box-shadow:0 6px 20px #0006'; hostEl().appendChild(t); setTimeout(() => t.remove(), 3500); }
  async function openPlus() {
    const info = (await refreshPlus()) || { active: false };
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#000b;display:flex;align-items:center;justify-content:center;padding:12px';
    const card = document.createElement('div');
    card.style.cssText = 'background:linear-gradient(160deg,#1e1b4b,#3b0764);border:3px solid #fbbf24;border-radius:20px;padding:20px;width:min(94vw,420px);color:#fff;max-height:92vh;overflow:auto;font-family:inherit';
    ov.appendChild(card); document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    const msgBox = () => card.querySelector('#plus-msg');
    const draw = () => {
      const i = plusInfo || info, exp = i.expires_at ? new Date(i.expires_at).toLocaleDateString(loc()) : '';
      let status, btns = '';
      if (i.admin) status = '👑 관리자는 기본 PLUS 회원이에요! (요금 없음)';
      else if (i.active) {
        status = '✅ PLUS 회원 · 다음 갱신일 <b>' + exp + '</b><br>' + (i.auto_renew ? '자동 갱신 켜짐 (매달 ♦ 250 결제, 500 지급)' : '자동 갱신 꺼짐 — ' + exp + ' 에 해지돼요');
        btns = '<button id="plus-tog" style="width:100%;padding:12px;margin-top:10px;border:0;border-radius:12px;font-weight:900;background:#475569;color:#fff;cursor:pointer">' + (i.auto_renew ? '자동 갱신 끄기 (해지 예약)' : '자동 갱신 다시 켜기') + '</button>';
      } else {
        status = '아직 PLUS 회원이 아니에요.<br>내 루비 ♦ ' + ((profile && profile.robux) || 0).toLocaleString('ko-KR');
        btns = '<button id="plus-join" style="width:100%;padding:13px;margin-top:10px;border:0;border-radius:12px;font-weight:900;font-size:16px;background:#fbbf24;color:#451a03;cursor:pointer">✨ 가입하기 (♦ 250)</button>';
      }
      card.innerHTML = '<h2 style="margin:0 0 6px">✨ FloxLand PLUS</h2><p style="margin:6px 0;line-height:1.55">매달 <b>♦ 250</b>를 내면 매달 <b>♦ 500</b>을 돌려받아요!<br>(한 달에 순수익 +♦ 250)<br>잔액이 부족해 결제하지 못하면 <b>자동 해지</b>돼요.<br>이름 옆에 ✨PLUS 표시도 붙어요.</p><div style="background:#0004;border-radius:12px;padding:10px;margin:10px 0;line-height:1.5">' + status + '</div>' + btns + '<div id="plus-msg" style="margin-top:8px;font-weight:700"></div><button id="plus-x" style="width:100%;padding:11px;margin-top:8px;border:0;border-radius:12px;font-weight:900;background:#334155;color:#fff;cursor:pointer">닫기</button>';
      card.querySelector('#plus-x').onclick = close;
      const j = card.querySelector('#plus-join'), t = card.querySelector('#plus-tog');
      if (j) j.onclick = async () => {
        j.disabled = true;
        const { data, error } = await sb.rpc('plus_join');
        if (error) { msgBox().textContent = /not enough/.test(error.message) ? '루비가 부족해요 (♦ 250 필요)' : '가입에 실패했어요. 잠시 뒤 다시 해 주세요.'; j.disabled = false; return; }
        plusInfo = data; profile.robux = data.robux; setRobux(); refreshPlus(); draw();
        msgBox().textContent = '🎉 가입 완료! ♦ 250 결제, ♦ 500 지급!';
      };
      if (t) t.onclick = async () => {
        t.disabled = true;
        const { data, error } = await sb.rpc('plus_cancel', { p_auto: !i.auto_renew });
        if (error) { msgBox().textContent = '변경에 실패했어요.'; t.disabled = false; return; }
        plusInfo = data; draw();
      };
    };
    draw();
  }

  /* ---------- 로비 ---------- */
  // 로비 맨 위: 마지막으로 한 게임 바로 이어하기
  function renderResume() {
    let host = $('btn-resume');
    if (!host) {
      host = document.createElement('button'); host.id = 'btn-resume'; host.type = 'button';
      host.style.cssText = 'width:100%;margin:8px 0 4px;padding:12px;font-weight:800';
      $('game-list').parentNode.insertBefore(host, $('game-list'));
    }
    let key = null;
    try { key = user && localStorage.getItem('sablox_last_game_' + user.id); } catch (e) { /* 무시 */ }
    const g = key && GAMES.find(x => x.key === key);
    host.classList.toggle('hidden', !g);
    if (g) { host.textContent = '▶ 이어하기: ' + g.title; host.onclick = () => launch(g); }
  }
  function renderFilterBar() {
    let bar = $('game-filter');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'game-filter';
      bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 10px';
      bar.innerHTML = '<input id="game-q" type="search" placeholder="게임 검색" style="flex:1 1 160px;min-width:0;padding:10px 12px;border-radius:12px;border:1px solid var(--edge);background:rgba(255,255,255,.1);color:var(--text);font:inherit">' +
        [['all', '전체'], ['3d', '3D'], ['multi', '여러 명'], ['solo', '혼자']].map(([k, t]) => '<button type="button" class="ghost gtag" data-tag="' + k + '" style="padding:8px 12px">' + t + '</button>').join('');
      $('game-list').parentNode.insertBefore(bar, $('game-list'));
      $('game-q').oninput = e => { gFilter.q = e.target.value; renderGameCards($('game-list')); };
      if (!$('game-sort')) { const sel = document.createElement('select'); sel.id = 'game-sort'; sel.style.cssText = 'padding:9px 30px 9px 10px;border-radius:12px;border:1px solid var(--edge);background:rgba(255,255,255,.1);color:var(--text);font:inherit'; sel.innerHTML = '<option value="default">기본순</option><option value="name">이름순</option><option value="new">최근 추가순</option><option value="play">많이 한 순</option>'; sel.onchange = () => { gSort = sel.value; renderGameCards($('game-list')); }; bar.appendChild(sel); }
      bar.querySelectorAll('.gtag').forEach(b => b.onclick = () => { gFilter.tag = b.dataset.tag; markTag(); renderGameCards($('game-list')); });
    }
    markTag();
    function markTag() { bar.querySelectorAll('.gtag').forEach(b => { b.style.background = b.dataset.tag === gFilter.tag ? '#f0abfc' : ''; b.style.color = b.dataset.tag === gFilter.tag ? '#3b0764' : ''; }); }
  }
  /* 화면 방향이 바뀌면 게임 카드 배치를 다시 맞춰요 (10번) */
  let rszT = null;
  window.addEventListener('resize', () => { clearTimeout(rszT); rszT = setTimeout(() => { if ($('game-list') && !$('lobby').classList.contains('hidden')) renderGameCards($('game-list')); }, 200); });
  /* 수업 잠금 (66번): 선생님이 잠그면 학생 화면을 막아요. 관리자는 계속 쓸 수 있어요 */
  async function checkLock() {
    if (!sb || !user || !profile) return;
    const admin = isAdmin();
    const lb = $('btn-lock'); if (lb) lb.style.display = admin ? '' : 'none';
    const ub = $('btn-unlock'); if (ub) ub.style.display = admin ? '' : 'none';
    ['btn-notice', 'btn-notice-stat', 'btn-dash'].forEach(id => { const b = $(id); if (b) b.style.display = admin ? '' : 'none'; });
    const { data } = await sb.from('class_lock').select('locked,message').eq('id', 1).single().then(r => r, () => ({ data: null }));
    if (!data) return;
    lb && (lb.dataset.on = data.locked ? '1' : '0');
    let ov = document.getElementById('lock-ov');
    if (data.locked && !admin) {
      if (!ov) {
        ov = document.createElement('div'); ov.id = 'lock-ov';
        ov.style.cssText = 'position:fixed;inset:0;z-index:300;background:#0f172af5;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center;padding:24px;font-family:inherit';
        hostEl().appendChild(ov);
      }
      ov.innerHTML = '<div style="font-size:48px">🔒</div><div style="font-size:22px;font-weight:900;margin:10px 0">잠시 수업 중이에요</div><div style="opacity:.85">' + String(data.message || '선생님이 풀어 주면 다시 쓸 수 있어요.').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) + '</div>';
    } else if (ov) { ov.remove(); }
  }
  async function setLock(on) {
    const raw = on ? window.prompt('학생 화면에 보일 안내 문구 (비워도 돼요)', '잠시 수업 중이에요') : '';
    if (on && raw === null) return;
    const msgText = String(raw || '');
    const { error } = await sb.rpc('class_lock_set', { p_on: on, p_msg: msgText });
    if (error) { toast('잠금을 바꾸지 못했어요: ' + error.message); return; }
    toast(on ? '수업 잠금을 걸었어요' : '수업 잠금을 풀었어요');
    checkLock();
  }
  $('btn-lock') && ($('btn-lock').onclick = () => { if (isAdmin()) setLock(true); });
  $('btn-unlock') && ($('btn-unlock').onclick = () => { if (isAdmin()) setLock(false); });
  $('btn-dash') && ($('btn-dash').onclick = () => openDashboard());
  setInterval(checkLock, 20000);
  /* 특정 게임 잠금 (선생님이 설정, 학생은 플레이 불가) */
  let gameLocks = {};
  async function loadGameLocks() {
    if (!sb) return;
    try {
      const { data, error } = await sb.rpc('game_lock_list');
      if (error) return;
      const m = {}; (data || []).forEach(r => { m[r.r_game] = true; }); gameLocks = m;
      if (typeof renderGameCards === 'function' && $('game-list')) renderGameCards($('game-list'));
    } catch (e) { /* 잠금 목록을 못 받아도 게임은 열어 둬요 */ }
  }
  function isGameLocked(key) { return !!gameLocks[key] && !isAdmin(); }
  function renderLobby() {
    checkLock(); loadLobbyNotice(); loadGameLocks();
    /* 최신 업데이트 한 줄 (12번) */
    { let nl = document.getElementById('news-line'); if (!nl) { nl = document.createElement('div'); nl.id = 'news-line'; nl.style.cssText = 'margin:6px 12px;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.1);font-size:13px;cursor:pointer'; nl.onclick = () => $('btn-news').click(); const h = document.querySelector('#lobby .topbar'); if (h && h.nextSibling) h.parentNode.insertBefore(nl, h.nextSibling); } nl.textContent = '🆕 ' + UPDATES[0][0] + ' · ' + UPDATES[0][1] + ' (눌러서 전체 보기)'; }
    scEnsure();
    renderResume();
    if (sb && user) sb.from('user_notices').select('id,body').is('read_at', null).order('id').then(({ data }) => { if (!data || !data.length) return; data.forEach((n, i) => setTimeout(() => toast(n.body), i * 3800)); sb.from('user_notices').update({ read_at: new Date().toISOString() }).in('id', data.map(n => n.id)).then(() => {}, () => {}); }, () => {});
    if (sb) sb.rpc('online_count').then(({ data }) => { const nl = document.getElementById('news-line'); if (nl && typeof data === 'number') nl.textContent = '🟢 지금 접속 ' + data + '명 · 🆕 ' + UPDATES[0][0] + ' ' + UPDATES[0][1] + ' (눌러서 전체 보기)'; }, () => {});
    renderFilterBar();
    renderInstallCard();
    paintAvatarBtn();
    scEnsure();
    mountNoticeBtn();
    $('me-name').innerHTML = escRl((profile && profile.display_name) || '') + (isAdmin() ? ADMIN_CHECK_HTML() + ' · 관리자' : '') + (plusInfo && plusInfo.active ? ' ✨PLUS' : '');
    refreshPlus();
    setRobux();
    claimDaily();
    $('btn-grant').classList.toggle('hidden', !isAdmin());
    $('btn-switch').classList.toggle('hidden', !isAdmin());
    $('btn-ban').classList.toggle('hidden', !isAdmin());
    $('btn-reload-all').classList.toggle('hidden', !isAdmin());
    $('btn-back-admin').classList.toggle('hidden', !hasBak());
    loadFriends();
    const list = $('game-list');
    list.innerHTML = '';
    renderGameCards(list);
  }
  // 검색어 · 태그(3D / 여러 명 / 혼자)로 게임 카드를 거르고 그려요
  let gFilter = { q: '', tag: 'all' }, gSort = 'default';
  function gameGrad(k) { const P = ['#2563eb,#7c3aed', '#db2777,#f97316', '#059669,#0ea5e9', '#7c3aed,#ec4899', '#ca8a04,#ef4444', '#0f766e,#4f46e5']; let h = 0; for (const c of String(k)) h = (h * 31 + c.charCodeAt(0)) >>> 0; const [a, b] = P[h % P.length].split(','); return `linear-gradient(135deg,${a},${b})`; }
  const gameTagsOf = g => { const t = []; if (/3D/.test(g.title + g.desc)) t.push('3d'); t.push(/친구|방|멀티|함께|팀|대전|여러/.test(g.desc) ? 'multi' : 'solo'); return t; };
  function renderGameCards(list) {
    list.innerHTML = '';
    const q = gFilter.q.trim().toLowerCase();
    const shown = GAMES.filter(g => (gFilter.tag === 'all' || gameTagsOf(g).includes(gFilter.tag)) && (!q || (g.title + ' ' + g.desc).toLowerCase().includes(q)));
    if (gSort === 'name') shown.sort((a, b) => a.title.localeCompare(b.title, 'ko'));
    if (gSort === 'new') shown.reverse(); /* GAMES 목록은 새 게임을 아래에 추가하므로 뒤에서부터 보여줘요 */
    if (gSort === 'play') { const pc = playCounts(); shown.sort((a, b) => (pc[b.key] || 0) - (pc[a.key] || 0)); }
    if (!shown.length) { list.innerHTML = '<p style="opacity:.75;margin:8px 4px">검색 결과가 없어요. 다른 단어로 찾아보거나 태그를 \'전체\'로 바꿔 보세요.</p>'; return; }
    shown.forEach(g => {
      const card = document.createElement('button');
      card.className = 'game-card' + (gameLocks[g.key] ? ' locked' : ''); card.dataset.key = g.key;
      card.innerHTML = `<div class="thumb"><img alt="" loading="lazy"></div><b></b><small></small>`;
      const img = card.querySelector('img'); img.alt = g.title + ' 미리보기';
      img.parentElement.style.background = gameGrad(g.key); // 그림이 오기 전에도 빈 상자로 보이지 않게
      if (shown.indexOf(g) < 6) img.loading = 'eager';
      img.src = `/img/${g.key}.jpg?v=6`;
      img.onerror = () => { img.parentElement.classList.add('empty'); img.parentElement.style.background = gameGrad(g.key); img.remove(); };
      card.querySelector('b').textContent = g.title;
      card.querySelector('small').textContent = g.desc;
      if (gameLocks[g.key]) { const bd = document.createElement('i'); bd.textContent = isAdmin() ? '🔒 잠김 (선생님은 해도 돼요)' : '🔒 선생님이 잠근 게임'; bd.style.cssText = 'font-style:normal;font-size:12px;font-weight:800;color:#fde68a'; card.appendChild(bd); }
      card.onclick = () => { if (isGameLocked(g.key)) { toast('🔒 선생님이 잠근 게임이에요'); return; } openDetail(g); };
      list.appendChild(card);
    });
  }
  // ---- 10) 홈 화면에 추가 안내 (설치 가능하면 버튼으로 바로 설치) ----
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; renderInstallCard(); });
  function renderInstallCard() {
    let card = $('install-card');
    const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    const dismissed = (() => { try { return localStorage.getItem('sablox_install_dismissed') === '1'; } catch (e) { return false; } })();
    if (standalone || dismissed) { if (card) card.classList.add('hidden'); return; }
    if (!card) {
      card = document.createElement('div'); card.id = 'install-card';
      card.style.cssText = 'margin:0 0 12px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.14);border:1px solid var(--edge);display:flex;gap:10px;align-items:center;flex-wrap:wrap';
      $('game-list').parentNode.insertBefore(card, $('game-filter') || $('game-list'));
    }
    card.classList.remove('hidden');
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    const how = ios ? '사파리 하단의 <b>공유(↑)</b> 버튼 → <b>홈 화면에 추가</b>를 누르면 앱처럼 열려요.'
      : '브라우저 메뉴(<svg width="12" height="16" viewBox="0 0 4 16" aria-label="메뉴" style="vertical-align:-3px"><circle cx="2" cy="2" r="2" fill="currentColor"/><circle cx="2" cy="8" r="2" fill="currentColor"/><circle cx="2" cy="14" r="2" fill="currentColor"/></svg>)에서 <b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 누르면 앱처럼 열려요.';
    card.innerHTML = '<div style="flex:1 1 200px;font-size:14px;line-height:1.5">📲 <b>홈 화면에 추가하면 더 빨리 열려요</b><br><small style="opacity:.85">' + how + '</small></div>' +
      (installEvt ? '<button type="button" id="install-go" class="ghost" style="padding:8px 12px;background:#f0abfc;color:#3b0764;font-weight:800">설치</button>' : '') +
      '<button type="button" id="install-x" class="ghost" style="padding:8px 12px">닫기</button>';
    $('install-x').onclick = () => { try { localStorage.setItem('sablox_install_dismissed', '1'); } catch (e) { /* 무시 */ } card.classList.add('hidden'); };
    if ($('install-go')) $('install-go').onclick = async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (e) { /* 무시 */ } installEvt = null; card.classList.add('hidden'); };
  }

  // ---- 5) 밝은 테마 / 어두운 테마 ----
  function applyTheme() {
    let t = 'dark'; try { t = localStorage.getItem('sablox_theme') || 'dark'; } catch (e) { /* 무시 */ }
    document.documentElement.classList.toggle('light', t === 'light');
    const lk = document.getElementById('light-css'); if (lk) lk.disabled = t !== 'light';
    const b = $('btn-theme'); if (b) b.textContent = t === 'light' ? '🌙 어둡게' : '☀️ 밝게';
  }
  function toggleTheme() {
    const now = document.documentElement.classList.contains('light') ? 'dark' : 'light';
    try { localStorage.setItem('sablox_theme', now); } catch (e) { /* 무시 */ }
    applyTheme();
  }

  async function enterLobby() { renderLobby(); show('lobby'); ensureAdminChannel(); handleJoinLink(); }

  /* ---------- 루비 내역 ---------- */
  const escRl = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function reasonLabel(r) {
    const s = String(r || ''); const i = s.indexOf(':'); const p = i < 0 ? s : s.slice(0, i); const k = i < 0 ? '' : s.slice(i + 1);
    const gname = (GAMES.find(g => g.key === k) || {}).title || k;
    if (p === 'play') return '🎮 ' + gname + ' 플레이 보상';
    if (p === 'game') return '🏅 게임 보상';
    if (p === 'daily') return '🎁 일일 보상';
    if (p === 'buy') return '🛍️ 아바타 구매 (' + k + ')';
    if (p === 'shop') return '🛍️ 게임 상점 구매 (' + gname + ')';
    if (p === 'plus') return '✨ PLUS 구독';
    if (p === 'season') return '🏆 시즌 보상';
    if (p.indexOf('studio') === 0) return '🎨 스튜디오 보상';
    if (p.indexOf('admin') === 0) return '📮 관리자 지급' + (k ? ' (' + k + ')' : '');
    return '기타';
  }
  async function openRobuxLog() {
    let box = $('robux-log');
    if (!box) {
      box = document.createElement('div'); box.id = 'robux-log';
      box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:50;padding:12px';
      box.innerHTML = '<div style="background:#1e1b4b;border:1px solid #fff3;border-radius:16px;padding:16px;width:min(94vw,420px);max-height:80vh;overflow:auto;color:#fff">' +
        '<div style="display:flex;justify-content:space-between;align-items:center"><b>📜 루비 내역</b><button id="rl-x" class="ghost">닫기</button></div>' +
        '<div id="rl-list" style="margin-top:10px;font-size:14px;display:grid;gap:4px">불러오는 중…</div></div>';
      hostEl().appendChild(box);
      box.addEventListener('click', e => { if (e.target === box) box.remove(); });
    }
    box.querySelector('#rl-x').onclick = () => box.remove();
    const list = box.querySelector('#rl-list');
    if (!sb || !user) { list.textContent = '로그인 후 볼 수 있어요.'; return; }
    const { data, error } = await sb.from('robux_ledger').select('amount,reason,created_at').eq('user_id', user.id).order('id', { ascending: false }).limit(50);
    if (error) { list.textContent = '내역을 불러오지 못했어요.'; return; }
    if (!data || !data.length) { list.textContent = '아직 내역이 없어요.'; return; }
    list.innerHTML = data.map(r => {
      const plus = r.amount >= 0;
      const when = new Date(r.created_at).toLocaleString(loc(), { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      return '<div style="display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #fff2;padding:6px 0"><span>' + escRl(reasonLabel(r.reason)) + '<br><small style="opacity:.6">' + escRl(when) + '</small></span>' +
        '<b style="color:' + (plus ? '#86efac' : '#fca5a5') + '">' + (plus ? '+' : '') + Number(r.amount).toLocaleString('ko-KR') + '</b></div>';
    }).join('');
  }

  /* ---------- 스피드 게임 관리자 방송 (컷신·어뷰즈·월드잠금·공지) ---------- */
  let adminCh = null;
  function ensureAdminChannel() {
    if (adminCh || !sb || !user) return;
    try {
      adminCh = sb.channel('speed-admin', { config: { broadcast: { self: true } } });
      adminCh.on('broadcast', { event: 'a' }, onAdmin('a', payload => {
        const fr = $('game-frame');
        if (!payload || curGame !== (payload.g || 'speed') || !fr || !fr.contentWindow) return;
        const k = payload.k, m = payload.m || {};
        if (k === 'reset' && payload.target !== user.id) return;
        fr.contentWindow.postMessage(m, '*');
      })).subscribe();
    } catch (err) { adminCh = null; }
  }
  function adminSend(m, extra) {
    if (!isAdmin() || !adminCh) return;
    sigSend(adminCh, 'a', Object.assign({ k: m.type, m, g: curGame }, extra || {}), true);
  }
  function handleSpeedAdmin(d) {
    const t = d.type;
    if (t === 'bw2:cutscene-request' && d.id) adminSend({ type: 'bw2:cutscene', id: String(d.id) });
    else if (t === 'bw2:tread150-request') adminSend({ type: 'bw2:tread150', active: !!d.active, cutscene: !!d.active });
    else if (t === 'bw2:server-message-request' && d.text) adminSend({ type: 'bw2:server-message', text: String(d.text).slice(0, 80) });
    else if (t === 'bw2:world-lock-request') adminSend({ type: 'bw2:world-lock', worlds: Array.isArray(d.worlds) ? d.worlds : [] });
    else if (t === 'bw2:admin-abuse-request') {
      const dur = Math.max(1, Math.min(3600, Number(d.durationSeconds) || 60));
      adminSend({ type: 'bw2:admin-abuse', active: !!d.active, stepMult: d.stepMult, winMult: d.winMult, endsAt: Date.now() + dur * 1000 });
    }
    else if (t === 'bw2:update-notice-request') {
      const min = Number(d.minutes) || 0;
      adminSend({ type: 'bw2:update-notice', active: min > 0, endsAt: Date.now() + min * 60000, text: String(d.text || '').slice(0, 40) });
    }
    else if (t === 'bw2:admin-reset-request' && d.targetUserId) adminSend({ type: 'bw2:reset-stats' }, { target: String(d.targetUserId) });
  }

  /* ---------- 게임 실행 + 게임과 대화 (아바타·저장) ---------- */
  const eggRoom = () => { try { return localStorage.getItem('egg_room') || ''; } catch (e) { return ''; } };
  let mpSuffix = 'm3', joinRoom = null, mpInst = 1, mpWant = 1;
  let privRoom = ''; // 비공개 서버 코드 (PS-…) — 들어가 있을 때만 값이 있어요
  const curRoom = () => (privRoom || (curGame === 'egg' ? eggRoom() : curGame === 'speeddraw' || curGame === 'skillpvp' ? mpSuffix : ''));
  // 친구 초대 링크: 게임이 알려 준 방 코드로 만들어요
  let curRoomCode = '', pendingRoom = '', joinChecked = false;
  function inviteCode() { return curRoomCode || curRoom(); }
  /* ---------- 게임 방 채팅: 같은 방(방 코드) 사람끼리만 주고받아요 (40번) ---------- */
  let rcChan = null, rcKey = '', rcLast = 0;
  function rcSync() {
    const on = !!(curGame && curRoomCode && sb && user);
    if (!on) { rcTeardown(); return; }
    const key = curGame + ':' + curRoomCode;
    if (rcChan && rcKey === key) { rcMountButton(); return; }
    rcTeardown();
    rcKey = key;
    rcChan = sb.channel('room-chat-' + key, { config: { broadcast: { self: true } } });
    rcChan.on('broadcast', { event: 'msg' }, ({ payload }) => rcReceive(payload)).subscribe();
    rcMountButton();
  }
  function rcTeardown() {
    if (rcChan) { try { sb.removeChannel(rcChan); } catch (e) { /* 무시 */ } }
    rcChan = null; rcKey = '';
    ['rc-btn', 'rc-panel'].forEach(id => { const el = document.getElementById(id); if (el) el.remove(); });
  }
  function rcMountButton() {
    if (document.getElementById('rc-btn')) return;
    const b = document.createElement('button');
    b.id = 'rc-btn'; b.textContent = '💬'; b.title = '방 채팅';
    b.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:90;width:46px;height:46px;border-radius:50%;border:0;background:#5b4bd6;color:#fff;font-size:20px;box-shadow:0 6px 18px #0008;cursor:pointer';
    b.onclick = () => { const p = document.getElementById('rc-panel'); if (p) p.remove(); else rcMountPanel(); };
    hostEl().appendChild(b);
  }
  function rcMountPanel() {
    const p = document.createElement('div');
    p.id = 'rc-panel';
    p.style.cssText = 'position:fixed;left:12px;bottom:66px;z-index:90;width:min(300px,80vw);height:260px;display:flex;flex-direction:column;gap:6px;background:#1e2340ee;border:1px solid #3a4270;border-radius:14px;padding:10px;color:#fff';
    p.innerHTML = '<div style="font-weight:800;font-size:13px">💬 같은 방 채팅 <small style="opacity:.6">(방 코드 ' + escRl(curRoomCode) + ')</small></div><div id="rc-log" style="flex:1;overflow-y:auto;font-size:13px;display:grid;gap:4px;align-content:start"></div><div style="display:flex;gap:6px"><input id="rc-in" maxlength="80" placeholder="메시지 (80자)" autocomplete="off" style="flex:1;padding:8px;border-radius:10px;border:1px solid #3a4270;background:#0d1124;color:#fff"><button id="rc-send" class="ghost" style="padding:8px 10px">보내기</button></div>';
    hostEl().appendChild(p);
    p.querySelector('#rc-send').onclick = rcSend;
    p.querySelector('#rc-in').onkeydown = e => { if (e.key === 'Enter') rcSend(); };
  }
  /* 채팅 욕설 자동 가리기 (54번): 화면에 보여줄 때 금칙어를 ***로 바꿔요 (서버 검사와 함께 써요) */
  const BAD_WORDS = ['바보', '멍청이', '병신', '씨발', '시발', '개새끼', '꺼져', '닥쳐', '미친놈', '죽어버려', '느금마', '지랄', '좆', '섹스', '자살해', 'fuck', 'shit', 'bitch', 'nigger', 'porn', 'idiot'];
  const BAD_RE = new RegExp(BAD_WORDS.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi');
  const BAD_LATIN = ['puta', 'mierda', 'pendejo', 'cabrón', 'cabron', 'caralho', 'porra', 'merda', 'viado', 'đụ', 'địt', 'đéo'];
  const BAD_CJK = ['くそ野郎', 'しね', 'ぶっころす', '傻逼', '操你', '他妈的', '去死'];
  const BAD_MORE = new RegExp('(?<![\\p{L}])(?:' + BAD_LATIN.join('|') + ')(?![\\p{L}])|' + BAD_CJK.join('|'), 'giu');
  window.sbxClean = t => String(t == null ? '' : t).replace(BAD_RE, m => '*'.repeat(m.length)).replace(BAD_MORE, m => '*'.repeat(m.length));
  function rcAdd(p) {
    const log = document.getElementById('rc-log'); if (!log || !p) return;
    const other = p.uid && user && p.uid !== user.id;
    if (other && window.SABLOX_SAFETY && window.SABLOX_SAFETY.hidden(p.uid, true)) return; // 차단한 사람은 숨겨요
    const d = document.createElement('div');
    d.innerHTML = '<b style="color:#c4b5fd">' + escRl(String(p.name || '?').slice(0, 16)) + '</b> ' + escRl(window.sbxClean(String(p.text || '').slice(0, 80)));
    if (other) {
      const mini = (icon, label, fn) => { const b = document.createElement('button'); b.textContent = icon; b.title = label; b.setAttribute('aria-label', label); b.style.cssText = 'background:none;border:0;color:#fff;cursor:pointer;padding:0 4px'; b.onclick = fn; d.appendChild(b); };
      mini('⚑', '신고', () => window.SABLOX_LIVE && window.SABLOX_LIVE.report({ kind: 'chat', target: p.uid, ref: 'room:' + p.id, detail: String(p.text || '') }));
      mini('🙈', '차단', async () => { if (window.SABLOX_SAFETY && await ask('이 사람을 차단할까요? 🛡 안전·관리에서 다시 풀 수 있어요.') && await window.SABLOX_SAFETY.block(p.uid, null, true)) { d.remove(); toast('🙈 차단했어요'); } });
    }
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  }
  async function rcSend() {
    const i = document.getElementById('rc-in'); if (!i || !rcChan) return;
    const t = i.value.trim().slice(0, 80); if (!t) return;
    if (Date.now() - rcLast < 1000) return toast('너무 빨라요. 잠시 후 보내 주세요');
    rcLast = Date.now();
    const key = rcKey, ch = rcChan;
    const { data, error } = await sb.rpc('room_chat_send', { p_room: key, p_body: t });
    if (error || !data || !data.id) return toast({ badword: '그 말은 보낼 수 없어요 (욕설·개인정보)', slow: '너무 빨라요. 잠시 후 보내 주세요', muted: '신고가 쌓여 잠시 채팅이 정지됐어요' }[data && data.error] || '보내지 못했어요');
    i.value = '';
    ch.send({ type: 'broadcast', event: 'msg', payload: { id: data.id } });
  }
  /* 방송은 번호만 믿고, 이름·내용은 DB에서 읽어요 */
  const rcSeen = new Set();
  async function rcReceive(raw) {
    const id = raw && raw.id, key = rcKey; if (!user || !Number.isInteger(id) || rcSeen.has(id)) return;
    rcSeen.add(id);
    const { data } = await sb.rpc('room_chat_get', { p_id: id, p_room: key });
    if (data && key === rcKey) rcAdd(Object.assign({ id }, data));
  }
  function updateInvite() { rcSync(); const b = $('btn-invite'); if (b) b.classList.toggle('hidden', !(curGame && inviteCode())); }
  // 방 코드 QR: 친구가 카메라로 찍으면 같은 방으로 들어와요
  function showQr(url, code) {
    const draw = () => {
      const q = window.qrcode(0, 'M'); q.addData(url); q.make();
      let b = $('qr-box'); if (b) b.remove();
      b = document.createElement('div'); b.id = 'qr-box';
      b.style.cssText = 'position:fixed;inset:0;z-index:100060;background:rgba(3,6,18,.8);display:grid;place-items:center;padding:16px';
      b.innerHTML = '<div style="background:#fff;color:#111;border-radius:16px;padding:16px;text-align:center;font-weight:800">방 코드 <span></span><div style="margin:8px 0">' + q.createSvgTag({ cellSize: 5, margin: 8, scalable: false }) + '</div><small>카메라로 찍으면 바로 들어와요 · 화면을 누르면 닫혀요</small></div>';
      b.querySelector('span').textContent = code; b.onclick = () => b.remove(); document.body.appendChild(b);
    };
    if (window.qrcode) return draw();
    const sc = document.createElement('script'); sc.src = '/js/qrcode.js'; sc.onload = draw; document.head.appendChild(sc);
  }
  function copyInvite() {
    const rc = inviteCode(); if (!curGame || !rc) return;
    const url = location.origin + '/?join=' + encodeURIComponent(curGame) + '&room=' + encodeURIComponent(rc);
    showQr(url, rc);
    const fallback = () => prompt('이 링크를 친구에게 보내세요', url);
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('초대 링크를 복사했어요'), fallback); else fallback();
  }
  // 초대 링크(/?join=게임&room=코드)로 들어오면 그 게임의 방으로 바로 들어가요
  function handleJoinLink() {
    if (joinChecked) return; joinChecked = true;
    const q = new URLSearchParams(location.search); const gk = q.get('join'), rm = q.get('room') || '';
    if (!gk) return;
    history.replaceState(null, '', location.pathname);
    const g = GAMES.find(x => x.key === gk); if (!g) return;
    if (rm.indexOf('PS-') === 0) { psEnterCheck(rm).then(ok => { if (ok) { pendingRoom = rm; launch(g, rm); } }); return; }
    pendingRoom = rm;
    launch(g, (g.key === 'egg' || g.key === 'speeddraw') ? rm : undefined);
  }
  let presT = null;
  async function sdBanCheck() {
    try { const { data } = await sb.rpc('sd_ban_status'); if (data > 0) { toast('🚫 관리자에 의해 스피드 드로우 이용이 정지됐어요 (' + data + '분 남음)'); if (curGame === 'speeddraw') leaveGame(); return true; } } catch (e) { /* 무시 */ }
    return false;
  }
  function pingPresence() { if (playFlags.practice || playFlags.spectate) return; if (user && curGame) { try { localStorage.setItem('sbx_session_' + user.id, JSON.stringify({ game: curGame, room: curRoom(), at: Date.now() })); } catch (e) { /* 저장 불가 */ } } if (curGame === 'speeddraw') sdBanCheck(); if (user && curGame) sb.rpc('set_presence', { p_game: curGame, p_room: curRoom() + (curGame === 'speeddraw' && mpInst > 1 ? '~' + mpInst : '') }).then(() => {}, () => {}); }
  function startPresence() { clearInterval(presT); pingPresence(); presT = setInterval(pingPresence, 20000); }
  function stopPresence() { mpStop(); clearInterval(presT); presT = null; if (user) sb.rpc('set_presence', { p_game: null, p_room: '' }).then(() => {}, () => {}); }

  /* ---------- 멀티플레이 중계 (Supabase Realtime) ---------- */
  const MP_MAX = 6;
  let mpCh = null, mpPeers = {}, mpTimer = null, mpChecked = false;
  let gCh = null;
  function gJoin() {
    if (gCh) return;
    const me = user.id, ch = sb.channel('mp:speeddraw:global', { config: { broadcast: { self: false } } });
    gCh = ch;
    ch.on('broadcast', { event: 'g' }, onAdmin('g', p => sdDeliver(p, 1)));
    ch.on('broadcast', { event: 'g' }, ({ payload }) => {
      if (!payload || payload.sig || payload.id === me || typeof payload.d !== 'string') return;
      try { $('game-frame').contentWindow.postMessage({ type: 'sablox-mp-data', from: payload.id, name: String(payload.name || '').slice(0, 14), d: payload.d, adm: false, g: 1 }, '*'); } catch (e) { /* 무시 */ }
    });
    ch.subscribe();
  }
  function gSend(d) {
    if (!gCh || !user || typeof d.d !== 'string' || d.d.length > 2000) return;
    const msg = { id: user.id, name: (profile && profile.display_name) || '플레이어', d: d.d };
    if (isSdAdminCmd(d.d)) return void sigSend(gCh, 'g', msg);
    try { gCh.send({ type: 'broadcast', event: 'g', payload: msg }); } catch (e) { /* 무시 */ }
  }
  function mpStop() {
    if (gCh) { try { gCh.unsubscribe(); sb.removeChannel(gCh); } catch (e) { /* 무시 */ } gCh = null; }
    clearInterval(mpTimer); mpTimer = null; mpPeers = {};
    if (mpCh) { try { mpCh.unsubscribe(); sb.removeChannel(mpCh); } catch (e) { /* 무시 */ } mpCh = null; }
  }
  function mpStart() {
    mpStop();
    if (playFlags.practice) return; // 연습은 혼자 해요
    if (!user || !sb || !curGame || curGame === 'blockblast' || curGame === 'egg' || curGame === 'snow') return; // snow는 자체 방 코드 서버 사용
    if (curGame === 'skillpvp' && mpSuffix === 'lobby') return; // 결투장에 들어갈 때 접속해요
    mpJoin(mpWant > 0 ? mpWant : 1); mpWant = 1;
    if (curGame === 'speeddraw') gJoin();
  }
  function mpJoin(n) {
    const game = curGame, me = user.id;
    const ch = sb.channel(`mp:${game}:${curRoom()}:${n}`, { config: { broadcast: { self: false }, presence: { key: me } } });
    mpCh = ch; mpChecked = false; mpPeers = {};
    if (mpInst !== n) { mpInst = n; pingPresence(); }
    ch.on('broadcast', { event: 's' }, ({ payload }) => {
      if (!payload || payload.id === me || !Array.isArray(payload.p)) return;
      const old = mpPeers[payload.id]; let av = old && old.av;
      if (payload.av && typeof payload.av === 'object') { av = {}; Object.keys(payload.av).slice(0, 40).forEach(k => { const v = payload.av[k]; if (typeof v === 'string' && v.length <= 40) av[k] = v.replace(/[^\w.#-]/g, ''); else if (typeof v === 'number' && isFinite(v)) av[k] = v; else if (v === null) av[k] = null; }); }
      mpPeers[payload.id] = { id: payload.id, name: String(payload.name || '').slice(0, 14), p: payload.p.slice(0, 4).map(Number), av, seen: Date.now(), t: String(payload.t || '').slice(0, 10), em: old && old.em, say: old && old.say };
    });
    ch.on('broadcast', { event: 'qc' }, ({ payload }) => {
      const q = payload && mpPeers[payload.id], text = payload && Number.isInteger(payload.i) ? quickText(payload.i) : '';
      if (!q || !text || (window.SABLOX_SAFETY && window.SABLOX_SAFETY.hidden(payload.id))) return;
      q.say = { t: text, ping: payload.i === -1, at: Date.now() };
      toast(q.name + ': ' + text);
    });
    ch.on('broadcast', { event: 'em' }, ({ payload }) => {
      const q = payload && mpPeers[payload.id];
      if (q && AV.EMOTES.some(e => e[0] === payload.e)) q.em = { e: payload.e, at: Date.now() };
    });
    ch.on('broadcast', { event: 'e' }, ({ payload }) => {
      if (!payload || payload.id === me || !payload.ev || typeof payload.ev !== 'object') return;
      try { $('game-frame').contentWindow.postMessage({ type: 'sablox-mp-event', from: payload.id, ev: payload.ev }, '*'); } catch (e) { /* 무시 */ }
    });
    ch.on('broadcast', { event: 'd' }, onAdmin('d', p => sdDeliver(p)));
    ch.on('broadcast', { event: 'd' }, ({ payload }) => {
      if (!payload || payload.sig || payload.id === me || typeof payload.d !== 'string') return;
      try { $('game-frame').contentWindow.postMessage({ type: 'sablox-mp-data', from: payload.id, name: String(payload.name || '').slice(0, 14), d: payload.d, adm: false }, '*'); } catch (e) { /* 무시 */ }
    });
    ch.on('presence', { event: 'sync' }, () => {
      if (mpChecked || mpCh !== ch) return;
      mpChecked = true;
      if (Object.keys(ch.presenceState()).length > (curGame === 'speeddraw' ? 12 : curGame === 'skillpvp' ? (mpSuffix === 'hub' ? 16 : 2 * (Number(mpSuffix[1]) || 1)) : MP_MAX) && n < 30) { const c = ch; mpCh = null; try { c.unsubscribe(); sb.removeChannel(c); } catch (e) { /* 무시 */ } mpJoin(n + 1); }
    });
    ch.subscribe(st => { if (st === 'SUBSCRIBED') ch.track({ t: Date.now() }); });
    clearInterval(mpTimer);
    mpTimer = setInterval(() => {
      const now = Date.now(), list = [];
      for (const id in mpPeers) { if (now - mpPeers[id].seen > 5000) delete mpPeers[id]; else { const q = mpPeers[id]; if (q.em && now - q.em.at > 3000) q.em = null; if (q.say && now - q.say.at > 4500) q.say = null; list.push(q); } }
      try { $('game-frame').contentWindow.postMessage({ type: 'sablox-mp-peers', peers: list, watch: playFlags.spectate || undefined, mine: (avatar && avatar.trail) || undefined }, '*'); } catch (e) { /* 무시 */ }
    }, 120);
  }
  function mpEvent(d) {
    if (!mpCh || !user || !d.ev || typeof d.ev !== 'object') return;
    const ev = {}; // 작은 값만 전달
    for (const k of Object.keys(d.ev).slice(0, 6)) { const v = d.ev[k]; if (typeof v === 'number' || typeof v === 'string') ev[k] = typeof v === 'string' ? v.slice(0, 30) : v; }
    try { mpCh.send({ type: 'broadcast', event: 'e', payload: { id: user.id, ev } }); } catch (e) { /* 무시 */ }
  }
  function mpData(d) {
    if (!mpCh || !user || typeof d.d !== 'string' || d.d.length > 45000) return;
    const msg = { id: user.id, name: (profile && profile.display_name) || '플레이어', d: d.d };
    if (isSdAdminCmd(d.d)) return void sigSend(mpCh, 'd', msg);
    try { mpCh.send({ type: 'broadcast', event: 'd', payload: msg }); } catch (e) { /* 무시 */ }
  }
  let mpAvT = 0;
  function mpSend(d) {
    if (!mpCh || !user || !Array.isArray(d.p) || playFlags.spectate) return;
    const now2 = Date.now();
    try { mpCh.send({ type: 'broadcast', event: 's', payload: { id: user.id, name: (profile && profile.display_name) || '플레이어', p: d.p.slice(0, 4).map(v => Math.round(Number(v) * 20) / 20), t: (profile && profile.title) || undefined, av: (now2 - mpAvT > 4000 ? (mpAvT = now2, avatar) : undefined) } }); } catch (e) { /* 무시 */ }
  }
  /* ---------- 게임 상세 화면: 초록 '플레이' 버튼을 눌러야 입장해요 ---------- */
  let friendsCache = [], detailGame = null, detailTab = 'about';
  const IB_GAME = { speeddraw: '💬 소통 · ⚖️ 원칙(정직·공정) · 🌈 열린 마음', garden: '🔍 탐구 · 💗 배려 · 📚 지식', forest99: '🧗 도전 · 💗 배려 · ⚖️ 균형', petride: '💗 배려 · ⚖️ 원칙 · 🔍 탐구', fisch: '⚖️ 원칙 · 🧗 도전 · 📚 지식', zombie: '💬 소통 · 💡 사고 · 🪞 성찰', mm2: '⚖️ 원칙 · 💡 사고 · 💗 배려', doors: '🧗 도전 · 💡 사고 · 💬 소통', feedthrow: '💗 배려 · ⚖️ 균형 · 🔍 탐구', toh: '🧗 도전 · ⚖️ 원칙 · ⚖️ 균형', poop: '💗 배려 · 💡 사고 · ⚖️ 원칙', egg: '⚖️ 원칙 · 🔍 탐구 · 🧗 도전', speed: '⚖️ 균형 · 🪞 성찰 · 🧗 도전', tower: '🧗 도전 · 🪞 성찰 · 🌈 열린 마음', rivals: '⚖️ 원칙 · 🪞 성찰 · 💬 소통', blockblast: '💡 사고 · ⚖️ 균형 · 🪞 성찰' };
  function openDetail(g) {
    detailGame = g; detailTab = 'about';
    $('gd-title').textContent = g.title;
    $('gd-sub').textContent = g.desc;
    const img = $('gd-img');
    img.style.display = ''; img.src = `/img/${g.key}.jpg?v=6`;
    img.onerror = () => { img.style.display = 'none'; };
    $('gd-play').onclick = () => launch(g);
    document.querySelectorAll('.gd-tabs button[data-t]').forEach(b => { b.classList.toggle('on', b.dataset.t === 'about'); });
    renderDetailBody();
    show('gdetail');
    window.scrollTo(0, 0);
  }
  function renderDetailBody() {
    const g = detailGame, box = $('gd-body');
    if (!g) return;
    const online = friendsCache.filter(u => u.online && u.game === g.key);
    $('gd-friends').textContent = online.length ? '🟢 친구 ' + online.length + '명이 지금 이 게임을 하고 있어요' : '';
    if (detailTab === 'about') {
      box.innerHTML = '<h3>게임 소개</h3><div></div><h3 style="margin-top:12px">알아두기</h3><div>• 진행 상황은 자동으로 저장돼요.<br>• 게임 화면의 <b>📺 소개 영상 보고 보상 받기</b> 버튼으로 FloxLand 소개 영상을 끝까지 보면 게임 재화를 받을 수 있어요.<br>• 왼쪽 위 로고 버튼으로 로비에 돌아올 수 있어요.</div>';
      box.firstElementChild.nextElementSibling.textContent = g.desc;
      const ibT = IB_GAME[g.key]; if (ibT) { const d3 = document.createElement('div'); d3.style.marginTop = '12px'; d3.innerHTML = '<h3>🌍 IB 연결</h3><div>이 게임에서 기를 수 있는 학습자상: <b>' + ibT + '</b><br>게임 화면 왼쪽 위 <b>🌍 버튼</b>으로 IB 퀴즈에 도전해 보세요! 퀴즈를 풀고 성찰하면 배지와 게임 보상을 받아요.</div>'; box.appendChild(d3); }
    } else if (detailTab === 'shop') {
      renderShopTab(g, box);
    } else {
      box.innerHTML = '<h3>서버</h3>';
      const psMine = document.createElement('div'); box.appendChild(psMine); loadMyPs(g, psMine);
      if (!online.length) { const d = document.createElement('div'); d.textContent = '지금 이 게임을 하는 친구가 없어요. 플레이를 눌러 직접 시작해 보세요!'; box.appendChild(d); }
      online.forEach(u => {
        const r = document.createElement('div'); r.className = 'gd-row';
        const t = document.createElement('span'); t.textContent = '🟢 ' + (u.display_name || u.username) + (u.room ? ' · ' + (u.room.indexOf('PS-') === 0 ? '🔒 비공개 서버' : u.room) : '');
        const b = document.createElement('button'); b.textContent = '함께하기'; b.onclick = () => joinFriend(u);
        const th = u.config && avatarThumb(u.config); if (th) { const im = document.createElement('img'); im.src = th; im.alt = ''; im.style.cssText = 'width:40px;height:40px;border-radius:10px;margin-right:8px;object-fit:cover;object-position:50% 20%;background:rgba(255,255,255,.1)'; r.appendChild(im); t.style.flex = '1'; }
        r.appendChild(t); r.appendChild(b); box.appendChild(r);
      });
    }
  }
  /* ---------- 플랫폼 상점에서 산 아이템을 게임이 시작되면 지급 ---------- */
  const grantPend = {};
  async function claimGrant(game, item) {
    try { await sb.rpc('shop_claim', { p_game: game, p_item: item }); } catch (err) { /* 다음에 다시 */ }
  }
  async function deliverGrants(win, game) {
    if (!sb || !user || !game) return;
    let rows = [];
    try {
      const { data } = await sb.from('shop_queue').select('item_id').eq('game_key', game).is('claimed_at', null).order('id');
      rows = (data || []).map(r => r.item_id);
    } catch (err) { return; }
    if (!rows.length) return;
    const send = (list, wait) => list.forEach((item, i) => setTimeout(() => {
      if (curGame !== game) return;
      grantPend[game + ':' + item] = (grantPend[game + ':' + item] || 0) + 1;
      try { win.postMessage({ type: 'sablox-grant', item }, '*'); } catch (err) { /* 무시 */ }
    }, wait + i * 1200));
    send(rows, 4500);
  }
  /* ---------- 게임 상세 > 상점 탭: 루비로 살 수 있는 아이템 ---------- */
  async function renderShopTab(g, box) {
    box.innerHTML = '<h3>상점</h3><div>불러오는 중…</div>';
    let items = [], mine = [];
    try {
      const r1 = await sb.from('game_shop_items').select('*').eq('game_key', g.key).order('sort');
      const r2 = await sb.from('shop_queue').select('item_id,claimed_at').eq('game_key', g.key);
      if (r1.error) throw r1.error;
      items = r1.data || []; mine = r2.data || [];
    } catch (err) {
      if (detailGame === g && detailTab === 'shop') box.innerHTML = '<h3>루비 상점</h3><div>상점을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</div>';
      return;
    }
    if (detailGame !== g || detailTab !== 'shop') return;
    box.innerHTML = '';
    const h = document.createElement('h3'); h.textContent = '루비 상점'; box.appendChild(h);
    const info = document.createElement('div');
    info.innerHTML = '내 루비 <b>♦ ' + (isAdmin() ? '∞' : ((profile && profile.robux) || 0).toLocaleString('ko-KR')) + '</b><br><small style="color:var(--muted)">여기서 산 아이템은 이 게임에 들어가면 자동으로 지급돼요.</small>';
    box.appendChild(info);
    if (!items.length) { const d = document.createElement('div'); d.style.marginTop = '10px'; d.textContent = '이 게임에는 루비 전용 상품이 없어요.'; box.appendChild(d); return; }
    const bought = {}, waiting = {};
    mine.forEach(r => { bought[r.item_id] = true; if (!r.claimed_at) waiting[r.item_id] = (waiting[r.item_id] || 0) + 1; });
    const nWait = Object.values(waiting).reduce((a, b) => a + b, 0);
    if (nWait) { const w = document.createElement('div'); w.style.cssText = 'margin-top:8px;color:#86efac'; w.textContent = '🎁 지급 대기 중인 아이템 ' + nWait + '개 — 게임에 들어가면 받아요!'; box.appendChild(w); }
    let grp = null;
    items.forEach(it => {
      if (it.grp !== grp) { grp = it.grp; const t = document.createElement('div'); t.style.cssText = 'margin:14px 0 2px;font-weight:900;color:#c4b5fd'; t.textContent = grp; box.appendChild(t); }
      const row = document.createElement('div'); row.className = 'gd-row';
      const tx = document.createElement('div');
      const nm = document.createElement('b'); nm.textContent = it.name; tx.appendChild(nm);
      if (it.descr) { const sm = document.createElement('small'); sm.style.cssText = 'display:block;color:var(--muted)'; sm.textContent = it.descr; tx.appendChild(sm); }
      const btn = document.createElement('button');
      if (it.once && bought[it.item_id]) { btn.textContent = waiting[it.item_id] ? '지급 대기' : '구매함'; btn.disabled = true; btn.style.background = '#475569'; }
      else {
        btn.textContent = '♦ ' + it.price.toLocaleString('ko-KR'); btn.style.background = '#8b5cf6';
        btn.onclick = async () => {
          if (!confirm(it.name + '을(를) ♦ ' + it.price.toLocaleString('ko-KR') + '에 살까요?')) return;
          btn.disabled = true;
          const { data, error } = await sb.rpc('shop_buy', { p_game: g.key, p_item: it.item_id });
          if (error) {
            btn.disabled = false;
            alert(/not enough/.test(error.message) ? '루비가 부족해요.' : /already/.test(error.message) ? '이미 산 아이템이에요.' : '구매에 실패했어요: ' + error.message);
            return;
          }
          if (!isAdmin()) { profile.robux = data; setRobux(); }
          alert('🎁 구매 완료! 이 게임에 들어가면 자동으로 지급돼요.');
          renderShopTab(g, box);
        };
      }
      row.appendChild(tx); row.appendChild(btn); box.appendChild(row);
    });
  }
  /* 게임별 실행 횟수 (이 기기 기준, 추천·정렬에 씀) */
  function playCounts() { try { return JSON.parse(localStorage.getItem('sablox_plays') || '{}'); } catch (e) { return {}; } }
  function countPlay(key) { try { const c = playCounts(); c[key] = (c[key] || 0) + 1; localStorage.setItem('sablox_plays', JSON.stringify(c)); } catch (e) { /* 무시 */ } }
  // 연습(혼자·기록 안 함)과 관전(내 위치를 보내지 않음)
  let playFlags = {}, nextFlags = null;
  async function launch(g, room, replayId) {
    if (!g || !g.key) return;
    if (isGameLocked(g.key)) { toast('🔒 선생님이 잠근 게임이에요'); return; }
    if (window.FLGate && window.FLGate.block(g, room || pendingRoom, !!(window.SABLOX_CONFIG && window.SABLOX_CONFIG.relay))) { nextFlags = null; pendingRoom = ''; return; }
    playFlags = nextFlags || {}; nextFlags = null;
    if (!playFlags.practice && !playFlags.spectate) countPlay(g.key);
    privRoom = (typeof room === 'string' && room.indexOf('PS-') === 0) ? room : '';
    if (user && sb && !playFlags.practice && !playFlags.spectate) sb.rpc('log_play', { p_game: g.key }).then(() => {}, () => {});
    if (g.key === 'speeddraw' && user) { try { const { data } = await Promise.race([sb.rpc('sd_ban_status'), new Promise(r => setTimeout(() => r({ data: 0 }), 2500))]); if (data > 0) { toast('🚫 스피드 드로우 이용이 정지된 상태예요 (' + data + '분 남음)'); return; } } catch (e) { /* 무시: 확인이 늦어도 게임은 바로 열어요 */ } }
    if (g.key === 'egg' && typeof room === 'string') { try { localStorage.setItem('egg_room', room); } catch (e) { /* ignore */ } }
    curGame = g.key;
    document.body.classList.toggle('bb-mode', g.key === 'blockblast');
    try { if (user && !replayId) localStorage.setItem('sablox_last_game_' + user.id, g.key); } catch (e) { /* 저장 불가 */ }
    joinRoom = null;
    mpInst = 1; mpWant = 1;
    if (g.key === 'skillpvp') { const rm = typeof room === 'string' ? room.split('~')[0].replace(/[^a-z0-9]/g, '').slice(0, 6) : ''; mpSuffix = 'lobby'; joinRoom = /^v[1-5]/.test(rm) ? rm : null; }
    if (g.key === 'speeddraw') { const parts = typeof room === 'string' ? room.split('~') : ['']; const rm = parts[0].replace(/[^a-z0-9]/g, '').slice(0, 6); mpSuffix = rm || 'm3'; joinRoom = rm || null; const w = parseInt(parts[1], 10); if (w > 1 && w <= 30) { mpWant = w; mpInst = w; } }
    $('btn-ad').classList.add('hidden');
    $('btn-ib').classList.add('hidden');
    startPresence();
    mpStart();
    replayMode = !!replayId; pendingReplay = replayId || null; recFrames = [];
    const frameSrc = (g.ugc ? `/games/studio.html?id=${g.ugc}&v=${Date.now()}` : `/games/${g.key}.html?v=${Date.now()}`) + (pendingRoom ? '&room=' + encodeURIComponent(pendingRoom) : '') + (replayId ? '&replay=' + encodeURIComponent(replayId) : '');
    pendingRoom = ''; curRoomCode = ''; updateInvite();
    $('game-frame').src = 'about:blank';
    setTimeout(() => { if (curGame === g.key) $('game-frame').src = frameSrc; }, 1900); // 로고 연출이 끝난 뒤 게임 로딩 시작 (버벅임 방지)
    /* 게임 파일이 손상됐거나 안 열리면 시작 신호가 오지 않으니 안내를 띄움 */
    gameReady = false; clearTimeout(readyWatch);
    readyWatch = setTimeout(() => { if (curGame === g.key && !gameReady) showLoadFail(g); }, 45000);
    show('game');
    goFullscreen();
    introSplash();
    /* 모바일 세로 화면이면 가로 전환을 한 번 안내 (세션당 한 번) */
    try {
      const phone = matchMedia('(pointer:coarse)').matches && matchMedia('(orientation:portrait)').matches;
      if (phone && !sessionStorage.getItem('sablox_rot_tip')) { sessionStorage.setItem('sablox_rot_tip', '1'); setTimeout(() => toast('📱 가로 화면으로 돌리면 더 넓게 보여요'), 2600); }
    } catch (e) { /* 무시 */ }
    /* 처음 하는 게임이면 조작법을 한 번 자동으로 보여 줌 */
    try {
      const seenKey = 'sablox_help_seen_' + g.key;
      if (!replayId && !localStorage.getItem(seenKey)) { localStorage.setItem(seenKey, '1'); setTimeout(() => { if (curGame === g.key) openGameHelp(); }, 2600); }
    } catch (e) { /* 무시 */ }
  }
  /* 게임 입장 연출: FloxLand 로고가 빙글 돌다가 오른쪽에 FloxLand 글자가 나타남 */
  function introSplash() {
    try {
      const host = $('game'); if (!host) return;
      const old = $('sbx-intro'); if (old) old.remove();
      if (!document.getElementById('sbx-intro-css')) {
        const st = document.createElement('style'); st.id = 'sbx-intro-css';
        st.textContent = '#sbx-intro{position:absolute;inset:0;z-index:2147483000;background:radial-gradient(60% 60% at 50% 45%,#2a3a6b,#0b0f1e);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(14px,3vh,26px);opacity:1;transition:opacity .5s ease;}'
          + '#sbx-intro.out{opacity:0;pointer-events:none}'
          + '#sbx-intro .r{display:flex;align-items:center;justify-content:center}'
          + '#sbx-intro .ld{display:flex;align-items:center;gap:.5em;color:#cbd5ff;font:700 min(4.2vw,20px)/1 system-ui,"Pretendard",sans-serif;opacity:0;animation:sbxFade .5s 2.9s ease-out both}'
          + '#sbx-intro .ld i{display:inline-block;width:.42em;height:.42em;border-radius:50%;background:#a78bfa;margin-left:.18em;animation:sbxBounce .9s ease-in-out infinite}'
          + '#sbx-intro .ld i:nth-child(3){animation-delay:.15s}#sbx-intro .ld i:nth-child(4){animation-delay:.3s}'
          + '@keyframes sbxFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
          + '@keyframes sbxBounce{0%,100%{transform:translateY(.35em)}50%{transform:translateY(-.45em)}}'
          + '#sbx-intro .r{position:relative}'
          + '#sbx-intro .gl{position:absolute;left:0;top:50%;width:min(34vw,190px);height:min(34vw,190px);margin-top:calc(min(34vw,190px) / -2);margin-left:calc(min(22vw,120px) / 2 - min(34vw,190px) / 2);border-radius:50%;background:radial-gradient(circle,rgba(125,111,252,.55),rgba(125,111,252,0) 68%);animation:sbxFade .8s .2s ease-out both}'
          + '#sbx-intro img{width:min(22vw,120px);height:auto;position:relative;z-index:2;margin-right:clamp(10px,2.4vw,22px);will-change:transform;backface-visibility:hidden;animation:sbxSpin 1.5s cubic-bezier(.45,.05,.3,1) both}'
          + '#sbx-intro .w{display:block;overflow:hidden;font:900 min(9vw,52px)/1.15 system-ui,"Pretendard",sans-serif;letter-spacing:.08em;width:auto}'
          + '#sbx-intro b{display:block;white-space:nowrap;padding-right:.14em;background:linear-gradient(90deg,#fff,#7dd3fc,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent;will-change:transform;transform:translateX(-105%);animation:sbxIn .9s 1s cubic-bezier(.2,.7,.2,1) both}'
          + '@keyframes sbxSpin{0%{transform:rotateY(0) scale(.4);opacity:0}15%{opacity:1}100%{transform:rotateY(1080deg) scale(1)}}'
          + '@keyframes sbxIn{from{transform:translateX(-105%)}to{transform:none}}';
        document.head.appendChild(st);
      }
      const o = document.createElement('div'); o.id = 'sbx-intro';
      o.innerHTML = '<div class="r"><div class="gl"></div><img src="/img/logo.svg" alt=""><span class="w"><b>FloxLand</b></span></div><div class="ld"><span>게임 불러오는 중 (보통 10~20초 걸려요)</span><i></i><i></i><i></i></div>';
      host.appendChild(o);
      // 로고 등장 효과음 (사용자가 고른 파일: /sfx/intro.wav). 게임 진입 클릭이 있어서 재생이 허용돼요
      try { const au = new Audio('/sfx/intro.wav'); au.volume = 0.6; au.play().catch(() => { /* 재생 막힘은 무시 */ }); } catch (e) { /* 무시 */ }
      setTimeout(() => o.classList.add('out'), 6200); setTimeout(() => o.remove(), 6700); // 총 6.7초 (마지막 0.5초는 사라지는 중)
    } catch (e) { /* 연출 실패는 무시 */ }
  }
  function goFullscreen() {
    const el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen; /* 게임 영역(#game)만 전체화면하면 공지·투표 바가 가려지므로 페이지 전체를 전체화면으로 */
    try { if (rq && !(document.fullscreenElement || document.webkitFullscreenElement)) { const r = rq.call(el); if (r && r.catch) r.catch(() => {}); } } catch (e) { /* CSS 전체화면으로 대체 */ }
  }
  function exitFullscreen() {
    try {
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      if ((document.fullscreenElement || document.webkitFullscreenElement) && ex) { const r = ex.call(document); if (r && r.catch) r.catch(() => {}); }
    } catch (e) { /* ignore */ }
  }
  function respawn() {
    try { $('game-frame').contentWindow.postMessage({ type: 'sablox-respawn' }, '*'); } catch (e) { /* ignore */ }
  }
  const num = v => { v = Number(v); return isFinite(v) ? Math.min(Math.max(v, 0), 1e300) : 0; };
  async function rankUpsert(game, room, n1, n2, n3, name) {
    try {
      const nm = String(name || (profile && profile.display_name) || '').slice(0, 20);
      await sb.from('leaderboard').upsert({ user_id: user.id, game_key: game, room: String(room || '').slice(0, 30), name: nm, n1, n2, n3, updated_at: new Date().toISOString() });
    } catch (err) { /* 다음에 다시 */ }
  }
  /* ---------- 루비 즉시 동기화 (관리자 지급 등) ---------- */
  function pushRobux() {
    const fr = $('game-frame');
    if (fr && fr.contentWindow && curGame) { try { fr.contentWindow.postMessage({ type: 'sablox-robux', balance: (profile && profile.robux) || 0, admin: isAdmin() }, '*'); } catch (x) {} }
  }
  let robuxBusy = false;
  async function refreshRobux() {
    if (!sb || !user || !profile || robuxBusy || document.hidden) return;
    robuxBusy = true;
    try {
      const { data } = await sb.from('profiles').select('robux').eq('id', user.id).maybeSingle();
      if (data && typeof data.robux === 'number' && data.robux !== profile.robux) {
        const gain = data.robux - (profile.robux || 0);
        profile.robux = data.robux; setRobux(); pushRobux();
        if (gain > 0 && !isAdmin()) { const t = document.createElement('div'); t.textContent = '🎁 ♦ ' + gain.toLocaleString('ko-KR') + ' 받았어요!'; t.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#16a34a;color:#fff;font-weight:900;padding:10px 18px;border-radius:14px;z-index:99999;box-shadow:0 6px 20px #0006'; hostEl().appendChild(t); setTimeout(() => t.remove(), 3200); }
      }
    } catch (x) {}
    robuxBusy = false;
  }
  setInterval(refreshRobux, 3000);
  document.addEventListener('visibilitychange', refreshRobux);
  window.addEventListener('focus', refreshRobux);
  function isAdminName(n) { return adminNames.has(String(n || '').toLowerCase()); }
  // 관리자 표시 이름: 김지유 관리자 / Emoty 관리자 (선택한 쪽이 다른 사람 화면에 보여요)
  function adminPersona() { try { return localStorage.getItem('sablox_admin_persona') === 'emoty' ? 'emoty' : 'kim'; } catch (e) { return 'kim'; } }
  function setAdminPersona(k) { try { localStorage.setItem('sablox_admin_persona', k === 'emoty' ? 'emoty' : 'kim'); } catch (e) { /* 무시 */ } }
  function personaInfo(realName) { if (isAdmin() && adminPersona() === 'emoty') return { name: 'Emoty', img: '/img/emoty.png' }; return { name: realName, img: null }; }
  function ADMIN_CHECK_HTML() { return '<img src="/img/admin-check.png?v=2" alt="관리자 인증" title="관리자 인증" style="display:inline-block;width:0.95em;height:0.95em;vertical-align:-0.1em;margin-left:4px;object-fit:contain;flex:0 0 auto">'; }
  function isAdmin() { return !!adminFlag; }
  async function sendInit(win) {
    if (!win || !user || !curGame) return;
    let save = null;
    try {
      const { data } = await sb.from('game_saves').select('data').eq('user_id', user.id).eq('game_key', curGame).maybeSingle();
      save = data ? data.data : null;
    } catch (e) { /* 저장이 없어도 게임은 시작 */ }
    const name = (profile && profile.display_name) || '';
    win.postMessage({ type: 'sablox-init', game: curGame, user: { id: user.id, name, username: profile && profile.username, isAdmin: isAdmin() }, avatar, save, robux: (profile && profile.robux) || 0, joinRoom, lowfx: lowFx() }, '*');
    win.postMessage({ type: 'bw2:account', isAdmin: isAdmin(), towerAdmin: isAdmin(), players: [] }, '*');
    win.postMessage({ type: 'sablox-avatar', avatar, name }, '*');
    deliverGrants(win, curGame);
  }
  window.addEventListener('message', async e => {
    const fr = $('game-frame');
    if (!fr || e.source !== fr.contentWindow) return;
    const d = e.data || {};
    if (d.type === 'sablox-rpc') {
      // 게임 화면이 부를 수 있는 함수 목록 (로그인한 학생 본인 데이터만)
      const ALLOW = ['fashion_themes_list', 'fashion_my_items', 'fashion_vote', 'sk_state', 'sk_roll', 'sk_upgrade', 'sk_reward', 'sk_admin_set_race', 'sk_admin_give_coins'];
      let out = { data: null, error: 'denied' };
      if (ALLOW.includes(d.fn) && user) { try { out = await sb.rpc(d.fn, d.args || {}); } catch (err) { out = { data: null, error: 'fail' }; } }
      if (d.fn === 'sk_roll' && out.data && !isAdmin() && profile) { profile.robux = out.data.ruby; setRobux(); } // 뽑기에 쓴 루비를 화면에도 반영
      try { fr.contentWindow.postMessage({ type: 'sablox-rpc-result', id: d.id, data: out.data || null, error: out.error ? String(out.error.message || out.error) : null }, '*'); } catch (err) { /* 무시 */ }
      return;
    }
    if (d.type === 'sablox-scene') {
      // 스피드 드로우 자동그리기: 로그인 토큰을 붙여 서버(Gemini)에 장면을 요청하고 결과만 게임에 돌려줘요
      let out = { ok: false, scene: null };
      try {
        const { data: ss } = await sb.auth.getSession();
        const tok = ss && ss.session ? ss.session.access_token : '';
        const r = await fetch('/api/scene', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (tok || '') }, body: JSON.stringify({ theme: String(d.theme || '').slice(0, 20) }) });
        if (r.ok) out = { ok: true, scene: await r.json() };
      } catch (err) { /* 실패하면 게임 안의 내장 장면을 써요 */ }
      try { fr.contentWindow.postMessage({ type: 'sablox-scene-result', reqId: d.reqId, ok: out.ok, scene: out.scene }, '*'); } catch (err) { /* 무시 */ }
      return;
    }
    if (d.type === 'sablox-chess-move') {
      // 체스 AI 수: 로그인 토큰을 붙여 서버(Gemini)에 요청하고, 합법 수 하나만 게임에 돌려줘요
      let out = { ok: false, move: null };
      try {
        const { data: ss } = await sb.auth.getSession();
        const tok = ss && ss.session ? ss.session.access_token : '';
        const r = await fetch('/api/chess-move', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (tok || '') }, body: JSON.stringify({ fen: String(d.fen || '').slice(0, 120), legal: (Array.isArray(d.legal) ? d.legal : []).slice(0, 220) }) });
        if (r.ok) { const j = await r.json(); out = { ok: true, move: j.move }; }
      } catch (err) { /* 실패하면 게임이 무작위 합법 수를 둬요 */ }
      try { fr.contentWindow.postMessage({ type: 'sablox-chess-result', reqId: d.reqId, ok: out.ok, move: out.move }, '*'); } catch (err) { /* 무시 */ }
      return;
    }
    if (d.type === 'sablox-open-replays' && replayMode) { leaveGame(); openReplays(); return; }
    if (d.type === 'sablox-exit' && curGame) { leaveGame(); return; }
    if (d.type === 'sablox-room') { curRoomCode = String(d.room || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 12); updateInvite(); return; }
    if (d.type === 'sablox-mp-state') mpSend(d);
    else if (d.type === 'sablox-mp-event') mpEvent(d);
    else if (d.type === 'sablox-mp-photo') showPhoto(d.url);
    else if (d.type === 'sablox-mp-data') mpData(d);
    else if (d.type === 'sablox-mp-gdata') gSend(d);
    else if (d.type === 'sablox-sd-ban' && curGame === 'speeddraw' && user && isAdmin()) {
      let ok = false, err = '';
      try { const r = await sb.rpc('sd_ban', { p_user: String(d.id || ''), p_minutes: Math.floor(Number(d.min) || 10), p_name: String(d.name || '').slice(0, 20) }); ok = !r.error; err = r.error ? r.error.message : ''; } catch (x) { err = String(x); }
      try { e.source.postMessage({ type: 'sablox-sd-ban-done', id: d.id, ok, err }, '*'); } catch (x) { /* 무시 */ }
    }
    else if (d.type === 'sablox-sd-unban' && curGame === 'speeddraw' && user && isAdmin()) { await sb.rpc('sd_unban', { p_user: String(d.id || '') }); const r = await sb.rpc('sd_ban_list'); try { e.source.postMessage({ type: 'sablox-sd-banlist', rows: r.data || [] }, '*'); } catch (x) { /* 무시 */ } }
    else if (d.type === 'sablox-sd-art-up' && curGame === 'speeddraw' && user && typeof d.data === 'string' && d.data.length < 700000 && /^data:image\/jpeg;base64,/.test(d.data)) { // 스피드드로우 그림을 서버에 보관
      try {
        const r = Math.floor(Number(d.r)); if (!(r >= 0)) return;
        const bin = atob(d.data.split(',')[1]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const path = user.id + '/' + r + '.jpg';
        const up = await sb.storage.from('speeddraw-art').upload(path, new Blob([u8], { type: 'image/jpeg' }), { upsert: true, contentType: 'image/jpeg' });
        if (!up.error) await sb.rpc('sd_art_save', { p_r: r, p_theme: String(d.theme || '').slice(0, 40), p_name: (profile && profile.display_name) || '', p_path: path });
      } catch (x) { /* 저장 실패해도 게임은 계속 */ }
    }
    else if (d.type === 'sablox-sd-art-list' && curGame === 'speeddraw' && user) {
      let rows = [];
      try {
        const r = await sb.rpc('sd_art_list', { p_all: !!d.all && isAdmin() });
        const list = r.data || [];
        for (let i = 0; i < list.length; i += 100) {
          const part = list.slice(i, i + 100), s = await sb.storage.from('speeddraw-art').createSignedUrls(part.map(x => x.path), 900);
          (s.data || []).forEach((x, j) => { if (x.signedUrl) rows.push({ r: part[j].r, theme: part[j].theme, name: part[j].name, url: x.signedUrl }); });
        }
      } catch (x) { rows = []; }
      try { e.source.postMessage({ type: 'sablox-sd-art-list-res', rows, all: !!d.all }, '*'); } catch (x) { /* 무시 */ }
    }
    else if (d.type === 'sablox-sd-banlist-get' && curGame === 'speeddraw' && user && isAdmin()) { const r = await sb.rpc('sd_ban_list'); try { e.source.postMessage({ type: 'sablox-sd-banlist', rows: r.data || [] }, '*'); } catch (x) { /* 무시 */ } }
    else if (d.type === 'sablox-sd-ban-check' && curGame === 'speeddraw' && user) sdBanCheck();
    else if (d.type === 'sablox-sd-theme-set' && curGame === 'speeddraw' && user) sb.rpc('sd_theme_set', { p_slot: Math.floor(Number(d.s)), p_theme: String(d.t || '').slice(0, 20), p_kind: d.kind === 'a' ? 'a' : 'c' }).then(() => {}, () => {});
    else if (d.type === 'sablox-sd-theme-get' && curGame === 'speeddraw' && user) {
      const r = await sb.rpc('sd_theme_get', { p_from: Math.floor(Number(d.s)) });
      try { e.source.postMessage({ type: 'sablox-sd-themes', rows: (r.data || []).map(x => ({ s: Number(x.slot), k: x.kind, u: x.user_id, t: x.theme })) }, '*'); } catch (x) { /* 무시 */ }
    }
    else if (d.type === 'sablox-mp-room' && curGame === 'speeddraw') { const m = String(d.mode || 'm3').replace(/[^a-z0-9]/g, '').slice(0, 6) || 'm3'; if (m !== mpSuffix) { mpSuffix = m; mpInst = 1; mpWant = 1; mpStart(); pingPresence(); } }
    else if (d.type === 'sablox-mp-room' && curGame === 'skillpvp') { const m = String(d.mode || '').replace(/[^a-z0-9]/g, '').slice(0, 6) || 'lobby'; if (m !== mpSuffix) { mpSuffix = m; mpInst = 1; mpWant = 1; mpStart(); pingPresence(); } }
    else if (d.type === 'sablox-ready') { gameReady = true; sendInit(e.source); if (pendingReplay) sendReplay(e.source, pendingReplay); }
    else if (d.type === 'sablox-rec-batch' && user && d.game === curGame && !replayMode && Array.isArray(d.frames)) { if (recFrames.length < 60000) recFrames.push(...d.frames.slice(0, 2000)); }
    else if (d.type === 'sablox-rec-end' && user && d.game === curGame && !replayMode) saveReplay(d.game, d.meta);
    else if (curGame === 'speed' && typeof d.type === 'string' && d.type.indexOf('bw2:') === 0 && d.type !== 'bw2:leaderboard-request' && d.type.slice(-8) === '-request') handleSpeedAdmin(d);
    else if (d.type === 'bw2:leaderboard-request' && user && curGame === 'speed') {
      const sv = d.save || {};
      await rankUpsert('speed', '', num(sv.speed), num(sv.wins), num(d.level) || 1);
      const col = d.sort === 'wins' ? 'n2' : 'n1';
      const { data } = await sb.from('leaderboard').select('user_id,name,n1,n2,n3').eq('game_key', 'speed').order(col, { ascending: false }).limit(10);
      const rows = (data || []).map(r => ({ user_id: r.user_id, name: r.name, speed: r.n1, wins: r.n2, level: r.n3 }));
      e.source.postMessage({ type: 'bw2:leaderboard', sort: d.sort, rows, me: user.id, req: d.req, mini: d.mini }, '*');
    }
    else if (d.type === 'sablox-admin-cast' && curGame === 'egg' && d.cmd) adminSend({ type: 'sablox-admin-cmd', cmd: d.cmd });
    else if (d.type === 'sablox-rank-submit' && user && d.game === 'egg' && curGame === 'egg') {
      const st = d.stats || {};
      await rankUpsert('egg', d.room, num(st.income), num(st.money), num(st.discovered), d.name);
    }
    else if (d.type === 'sablox-rank-request' && user && d.game === 'egg' && curGame === 'egg') {
      const st = d.stats || {};
      await rankUpsert('egg', d.room, num(st.income), num(st.money), num(st.discovered), d.name);
      const { data } = await sb.from('leaderboard').select('name,n1,n2,n3').eq('game_key', 'egg').eq('room', String(d.room || '')).order('n1', { ascending: false }).limit(20);
      const rows = (data || []).map(r => ({ nickname: r.name, income: r.n1, money: r.n2, discovered: r.n3 }));
      e.source.postMessage({ type: 'sablox-rank', game: 'egg', rows }, '*');
    }
    else if (d.type === 'sablox-spend' && user && d.game === curGame) {
      const gk = d.game + ':' + d.item;
      if (grantPend[gk] > 0) {           // 플랫폼 상점에서 이미 결제한 아이템 → 추가 결제 없이 지급 승인
        grantPend[gk]--;
        claimGrant(d.game, d.item);
        e.source.postMessage({ type: 'sablox-spend-result', reqId: d.reqId, ok: true, balance: (profile && profile.robux) || 0, admin: isAdmin() }, '*');
        return;
      }
      const amt = Math.max(1, Math.min(5000, Math.floor(Number(d.amount) || 0)));
      const { data, error } = await sb.rpc('spend_robux', { p_item: String(d.item || '').slice(0, 40), p_amount: amt });
      if (error) e.source.postMessage({ type: 'sablox-spend-result', reqId: d.reqId, ok: false, error: /not enough/.test(error.message) ? 'not enough' : error.message }, '*');
      else { if (!isAdmin()) { profile.robux = data; setRobux(); } e.source.postMessage({ type: 'sablox-spend-result', reqId: d.reqId, ok: true, balance: data, admin: isAdmin() }, '*'); }
    }
    else if (d.type === 'sablox-grant-done' && user && d.game === curGame) { claimGrant(d.game, d.item); }
    else if (d.type === 'sablox-ib-ready' && d.game === curGame) { $('btn-ib').classList.remove('hidden'); }
    else if (d.type === 'sablox-ad-ready' && d.game === curGame) { $('btn-ad').classList.remove('hidden'); }
    else if (d.type === 'sablox-ad-request' && d.game === curGame) { playAd(e.source, d.reqId, d.game); }
    else if (d.type === 'sablox-award' && user && d.game === curGame && !replayMode) {
      const amt = Math.max(1, Math.min(50, Math.floor(Number(d.amount) || 0)));
      const { data, error } = await sb.rpc('award_robux', { p_game: curGame, p_amount: amt });
      if (!error && data > 0) { profile.robux = (profile.robux || 0) + data; setRobux(); pushRobux(); }
    }
    else if (d.type === 'sablox-rank-submit' && user && d.game === 'fisch' && curGame === 'fisch') {
      const st = d.stats || {};
      await rankUpsert('fisch', '', num(st.earned), num(st.caught), num(st.big), d.name);
    }
    else if (d.type === 'sablox-rank-request' && user && d.game === 'fisch' && curGame === 'fisch') {
      const st = d.stats || {};
      await rankUpsert('fisch', '', num(st.earned), num(st.caught), num(st.big), d.name);
      const { data } = await sb.from('leaderboard').select('name,n1,n2,n3').eq('game_key', 'fisch').order('n1', { ascending: false }).limit(15);
      const rows = (data || []).map(r => ({ name: r.name, earned: r.n1, caught: r.n2, big: r.n3 }));
      e.source.postMessage({ type: 'sablox-rank', game: 'fisch', rows }, '*');
    }
    else if ((d.type === 'sablox-rank-submit' || d.type === 'sablox-rank-request') && user && d.game === 'speeddraw' && curGame === 'speeddraw') {
      const st = d.stats || {}, room = String(d.room || 'm3').replace(/[^a-z0-9]/g, '').slice(0, 12) || 'm3';
      if (num(st.played) > 0) { try { await sb.rpc('sd_rank_submit', { p_room: room, p_name: String(d.name || (profile && profile.display_name) || '').slice(0, 20), p_stars: num(st.stars), p_wins: num(st.wins), p_played: num(st.played) }); } catch (err) { /* 다음에 다시 */ } }
      if (d.type === 'sablox-rank-request') {
        const { data } = await sb.from('speeddraw_rank').select('name,stars,wins,played').eq('room', room).order('stars', { ascending: false }).limit(20);
        e.source.postMessage({ type: 'sablox-rank', game: 'speeddraw', room, rows: (data || []).map(r => ({ name: r.name, stars: r.stars, wins: r.wins, played: r.played })) }, '*');
      }
    }
    else if ((d.type === 'sablox-rank-submit' || d.type === 'sablox-rank-request') && user && d.game === curGame && (curGame === 'forest99' || curGame === 'petride' || curGame === 'feedthrow' || curGame === 'zombie' || curGame === 'toh')) {
      const st = d.stats || {};
      const v = curGame === 'forest99' ? [num(st.best), num(st.kids), num(st.dia)] : curGame === 'feedthrow' ? [num(st.inc), num(st.best), num(st.caught)] : curGame === 'zombie' ? [num(st.wave), num(st.kills), num(st.lvl)] : curGame === 'toh' ? [num(st.wins), num(st.sec), num(st.lvl)] : [num(st.pets), num(st.leg), num(st.lv)];
      await rankUpsert(curGame, '', v[0], v[1], v[2], d.name);
      if (d.type === 'sablox-rank-request') {
        const { data } = await sb.from('leaderboard').select('name,n1,n2,n3').eq('game_key', curGame).order('n1', { ascending: false }).limit(15);
        const rows = (data || []).map(r => curGame === 'forest99' ? { name: r.name, best: r.n1, kids: r.n2, dia: r.n3 } : curGame === 'feedthrow' ? { name: r.name, inc: r.n1, best: r.n2, caught: r.n3 } : curGame === 'zombie' ? { name: r.name, wave: r.n1, kills: r.n2, lvl: r.n3 } : curGame === 'toh' ? { name: r.name, wins: r.n1, sec: r.n2, lvl: r.n3 } : { name: r.name, pets: r.n1, leg: r.n2, lv: r.n3 });
        e.source.postMessage({ type: 'sablox-rank', game: curGame, rows }, '*');
      }
    }
    else if (d.type === 'sablox-save' && user && d.game === curGame && d.data && !replayMode) {
      try {
        if (JSON.stringify(d.data).length > 400000) return;
        await sb.from('game_saves').upsert({ user_id: user.id, game_key: d.game, data: d.data, updated_at: new Date().toISOString() });
      } catch (err) { /* 다음 저장 때 다시 시도 */ }
    }
  });
  // ---------- 광고 보상: 소개 영상을 끝까지 보면 게임에 ok 를 돌려줘요 ----------
  const adLast = {};
  let adBusy = false;
  function playAd(src, reqId, game) {
    const reply = (ok, error) => { try { src.postMessage({ type: 'sablox-ad-result', reqId, ok, error }, '*'); } catch (err) { /* 무시 */ } };
    if (adBusy) return reply(false, 'busy');
    if (Date.now() - (adLast[game] || 0) < 150000) return reply(false, 'cooldown');
    adBusy = true;
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:system-ui,sans-serif';
    ov.innerHTML = '<video id="adVid" playsinline muted preload="auto" style="max-width:100%;max-height:78vh;background:#000"></video><div id="adInfo" style="margin-top:12px;font-weight:900;font-size:15px">광고 불러오는 중…</div><button id="adSnd" style="margin-top:8px;border:0;border-radius:10px;padding:8px 14px;font-weight:900;background:#334155;color:#fff">🔇 소리 켜기</button><button id="adClose" style="display:none;margin-top:10px;border:0;border-radius:12px;padding:12px 22px;font-weight:900;font-size:16px;background:#22c55e;color:#052e16">🎁 보상 받기</button>';
    // 전체화면일 땐 전체화면 요소 안에 넣어야 화면에 보여요
    (document.fullscreenElement || document.webkitFullscreenElement || document.body).appendChild(ov);
    const v = ov.querySelector('#adVid'), info = ov.querySelector('#adInfo');
    let watched = 0, last = 0, done = false;
    const finish = ok => { if (done) return; done = true; ov.remove(); adBusy = false; if (ok) adLast[game] = Date.now(); reply(ok, ok ? '' : 'fail'); };
    v.src = Math.random() < 0.5 ? '/ads/sablox_ad_30s.mp4' : '/ads/sablox_ad_2.mp4';
    v.addEventListener('timeupdate', () => {
      const t = v.currentTime;
      if (t > last && t - last < 1.2) watched += t - last;     // 건너뛰기(되감기·점프)는 시청 시간으로 안 쳐요
      last = t;
      const left = Math.max(0, Math.ceil((v.duration || 30) - watched));
      info.textContent = left > 0 ? '보상까지 ' + left + '초' : '시청 완료!';
    });
    v.addEventListener('ended', () => {
      if (watched >= (v.duration || 30) - 3) { info.textContent = '시청 완료!'; ov.querySelector('#adClose').style.display = 'block'; }
      else finish(false);
    });
    v.addEventListener('error', () => finish(false));
    ov.querySelector('#adClose').onclick = () => finish(true);
    ov.querySelector('#adSnd').onclick = () => { v.muted = !v.muted; ov.querySelector('#adSnd').textContent = v.muted ? '🔇 소리 켜기' : '🔊 소리 끄기'; };
    const x = document.createElement('button');
    x.textContent = '× 그만 보기';
    x.style.cssText = 'position:absolute;right:10px;top:10px;border:0;border-radius:10px;padding:7px 11px;font-weight:900;background:#ffffff33;color:#fff';
    x.onclick = () => finish(false);
    ov.appendChild(x);
    v.play().catch(() => { info.textContent = '화면을 눌러 재생해 주세요'; ov.onclick = () => { v.play(); ov.onclick = null; }; });
  }
  /* 게임이 시작되지 않을 때: 캐시를 비우고 다시 불러오기 */
  function showLoadFail(g) {
    if ($('load-fail')) return;
    const box = document.createElement('div'); box.id = 'load-fail';
    box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:80;padding:12px';
    box.innerHTML = '<div style="background:#1e1b4b;border:1px solid #fff3;border-radius:16px;padding:18px;width:min(94vw,380px);color:#fff;text-align:center">' +
      '<div style="font-size:40px">🧩</div><b style="font-size:16px">게임이 아직 시작되지 않았어요</b>' +
      '<p style="font-size:14px;line-height:1.6;opacity:.85">인터넷이 느리거나 게임 파일이 손상됐을 수 있어요. 다시 받아 볼까요?</p>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button id="lf-retry">🔄 다시 받기</button><button id="lf-lobby" class="ghost">로비로</button></div></div>';
    hostEl().appendChild(box);
    box.querySelector('#lf-lobby').onclick = () => { box.remove(); leaveGame(); };
    box.querySelector('#lf-retry').onclick = async () => {
      box.remove();
      try {
        if ('caches' in window) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); }
      } catch (e) { /* 무시 */ }
      launch(g);
    };
  }
  /* 로고 메뉴: 서버에 있는 사람 목록, 나가기, 리스폰 */
  async function openGameMenu() {
    const old = document.getElementById('gmenu'); if (old) old.remove();
    const box = document.createElement('div'); box.id = 'gmenu';
    box.style.cssText = 'position:fixed;inset:0;background:#0009;display:flex;align-items:center;justify-content:center;z-index:100002;padding:12px';
    box.innerHTML = '<div style="background:#1e2340;border:1px solid #3a4270;border-radius:22px;padding:26px;width:min(760px,96vw);max-height:90vh;display:flex;flex-direction:column;color:#fff;gap:16px;box-sizing:border-box">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:26px">FloxLand 메뉴</b><button class="ghost" id="gm-x" style="font-size:17px;padding:10px 18px">닫기</button></div>' +
      '<div style="font-weight:800;font-size:19px" id="gm-count">접속자 목록 불러오는 중…</div>' +
      '<div id="gm-list" style="overflow:auto;flex:1;min-height:160px;max-height:56vh;background:#151a33;border-radius:16px;padding:10px;font-size:17px"></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      '<button class="btn r" id="gm-leave" style="font-size:19px;padding:18px 10px">🚪 나가기 (로비로)</button><button class="btn" id="gm-respawn" style="font-size:19px;padding:18px 10px">' + (curGame === 'blockblast' || curGame === 'chess' ? '🔄 다시 시작' : '🔄 리스폰') + '</button></div>' +
      '<button class="ghost" id="gm-report" style="padding:10px">🚩 이 게임 신고</button></div>';
    hostEl().appendChild(box);
    const close = () => box.remove();
    box.onclick = e => { if (e.target === box) close(); };
    box.querySelector('#gm-x').onclick = close;
    box.querySelector('#gm-report').onclick = () => { const ref = 'game:' + curGame; close(); if (window.SABLOX_LIVE) window.SABLOX_LIVE.report({ kind: 'other', ref }); };
    box.querySelector('#gm-leave').onclick = () => { close(); leaveGame(); };
    box.querySelector('#gm-respawn').onclick = () => { close(); respawn(); toast('리스폰했어요'); };
    const list = box.querySelector('#gm-list'), count = box.querySelector('#gm-count');
    const note = (text, retry) => {
      list.innerHTML = '<div style="text-align:center;opacity:.8;padding:14px">' + text + '</div>';
      if (retry) { const b = document.createElement('button'); b.className = 'ghost'; b.textContent = '🔄 다시 불러오기'; b.style.cssText = 'display:block;margin:0 auto;padding:8px 14px'; b.onclick = () => { close(); openGameMenu(); }; list.appendChild(b); }
    };
    if (!sb || !user) { count.textContent = '🟢 로그인하면 서버 사람을 볼 수 있어요'; note('로그인한 뒤에 볼 수 있어요'); return; }
    let res;
    try {
      res = await Promise.race([sb.rpc('server_members'), new Promise(r => setTimeout(() => r({ data: null, error: 'timeout' }), 8000))]);
    } catch (err) { res = { data: null, error: err }; }
    const { data, error } = res || {};
    if (error || !Array.isArray(data)) { count.textContent = '🟢 서버 사람을 불러오지 못했어요'; note('잠시 후 다시 눌러 주세요', true); return; }
    count.textContent = '🟢 지금 서버에 있는 사람 ' + data.length + '명';
    const gname = k => { const g = GAMES.find(x => x.key === k); return g ? g.title : (k ? k : '로비'); };
    list.innerHTML = data.map(m => '<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 8px;border-radius:8px;margin:3px 0;background:#0f172a"><span>' + escRl(m.display_name || m.username) + '</span><span style="opacity:.8;font-size:12px">' + escRl(gname(m.game)) + '</span></div>').join('') || '<div style="text-align:center;opacity:.7;padding:10px">아무도 없어요</div>';
  }
  /* ---------- 서버 채팅 (게임 화면 💬, 모든 접속자에게 보여요 · 24시간 보관 · 신고 3번이면 잠시 정지) ---------- */
  let scChan = null, scLog = [], scLast = 0, scLoaded = false;
  function scEnsure() {
    if (scChan || !sb || !user) return;
    scChan = sb.channel('server-chat', { config: { broadcast: { self: true } } });
    scChan.on('broadcast', { event: 'msg' }, ({ payload }) => scReceive(payload))
      .on('broadcast', { event: 'poll' }, () => { pollDismissed = null; pollLoad(); })
      .on('broadcast', { event: 'kick' }, onAdmin('kick', payload => { if (user && payload && payload.uid === user.id && curGame) { toast('선생님이 게임에서 내보냈어요'); leaveGame(); } }))
      .on('broadcast', { event: 'warn' }, onAdmin('warn', payload => { if (user && payload && payload.uid === user.id) showWarn(String(payload.text || '')); }))
      .on('broadcast', { event: 'lobby' }, onAdmin('lobby', payload => { if (user && payload && payload.from !== user.id && curGame) { toast('🏠 선생님이 로비로 보냈어요'); leaveGame(); } }))
      .on('broadcast', { event: 'timer' }, onAdmin('timer', payload => { if (user && payload) showClassTimer(Number(payload.until) || 0); }))
      .on('broadcast', { event: 'fx' }, onAdmin('fx', payload => { if (user && payload) handleFx(payload); }))
      .on('broadcast', { event: 'bring' }, onAdmin('bring', payload => {
        if (!user || !payload || payload.from === user.id) return;
        if (!payload.all && payload.uid !== user.id) return;
        const g = GAMES.find(x => x.key === payload.game); if (!g) return;
        const rm = String(payload.room || '');
        if (curGame === g.key && (curRoom() || '') === rm) return;
        if (curGame) leaveGame();
        toast('📥 선생님이 불러서 ' + g.title + '(으)로 이동해요');
        pendingRoom = rm;
        launch(g, (g.key === 'egg' || g.key === 'speeddraw') ? rm : undefined);
      })).subscribe();
    pollLoad();
  }
  /* 관리자 명령(텔레포트·내보내기·경고 등)은 방송 내용을 믿지 않고, 관리자만 쓸 수 있는 DB 기록을 확인해요 */
  const sigSeen = new Set();
  const onAdmin = (event, act) => async ({ payload }) => {
    const sig = payload && payload.sig; if (!user || !sig || sigSeen.has(sig)) return;
    sigSeen.add(sig);
    const { data } = await sb.rpc('admin_signal_get', { p_id: sig });
    if (data && data.event === event && data.payload) act(data.payload);
  };
  const isSdAdminCmd = d => {
    const kinds = curGame === 'speeddraw' ? ['atheme', 'vadj', 'skip', 'spec', 'aedit', 'ban'] : curGame === 'skillpvp' ? ['adm'] : null;
    if (!kinds || !isAdmin() || typeof d !== 'string') return false;
    try { return kinds.includes(JSON.parse(d).k); } catch (e) { return false; }
  };
  function sdDeliver(p, g) {
    const fr = $('game-frame');
    if ((curGame !== 'speeddraw' && curGame !== 'skillpvp') || !fr || !fr.contentWindow || p.id === user.id || typeof p.d !== 'string') return;
    fr.contentWindow.postMessage(Object.assign({ type: 'sablox-mp-data', from: p.id, name: String(p.name || '').slice(0, 14), d: p.d, adm: true }, g ? { g: 1 } : {}), '*');
  }
  let sigQueue = Promise.resolve(); // 보낸 순서가 바뀌지 않게 하나씩 보내요
  function sigSend(ch, event, payload, mine) {
    return (sigQueue = sigQueue.then(() => sigPost(ch, event, payload, mine)).catch(() => {}));
  }
  async function sigPost(ch, event, payload, mine) {
    if (!ch) return;
    const { data, error } = await sb.rpc('admin_signal_add', { p_event: event, p_payload: payload });
    if (error || !data) return toast('명령을 보내지 못했어요. 다시 눌러 주세요.');
    if (!mine) sigSeen.add(data);
    ch.send({ type: 'broadcast', event, payload: Object.assign({}, payload, { sig: data }) });
  }
  /* 방송으로 온 채팅은 번호만 믿고, 이름·내용·관리자 표시는 DB에서 읽어요 */
  const chatSeen = new Set();
  async function scReceive(raw) {
    const id = raw && raw.id; if (!user || !id || chatSeen.has(String(id))) return;
    chatSeen.add(String(id));
    const { data } = await sb.rpc('chat_get', { p_id: id });
    if (!data || !data.body) return;
    const emoty = data.adm === true && raw.img === '/img/emoty.png';
    const p = { id, uid: data.uid, name: emoty ? 'Emoty' : data.name, text: data.body, t: Date.now(), av: raw.av, img: emoty ? raw.img : null, adm: data.adm === true };
    scAdd(p);
    if (!(window.SABLOX_SAFETY && window.SABLOX_SAFETY.hidden(p.uid, p.adm))) chatBanner(p);
  }
  function scAdd(p) {
    if (!p || !p.text) return;
    if (p.id && scLog.some(x => String(x.id) === String(p.id))) return;
    scLog.push(p); if (scLog.length > 60) scLog.shift();
    if ($('srv-chat').classList.contains('hidden')) $('chat-badge').classList.remove('hidden');
    scRender();
  }
  function scRender() {
    const log = $('sc-log'); log.innerHTML = '';
    scLog.forEach(p => {
      if (window.SABLOX_SAFETY && window.SABLOX_SAFETY.hidden(p.uid, true)) return; // 차단한 사람은 숨겨요
      const row = document.createElement('div'); row.style.cssText = 'margin:4px 0;display:flex;gap:6px;align-items:flex-start';
      const txt = document.createElement('div'); txt.style.flex = '1';
      const nm = document.createElement('b'); nm.style.color = '#a5b4fc'; nm.textContent = (p.name || '손님') + ' ';
      txt.append(nm, document.createTextNode(window.sbxClean(p.text)));
      row.append(txt);
      if (user && p.uid && p.uid !== user.id && p.id) {
        const rb = document.createElement('button'); rb.textContent = '⚑'; rb.title = '신고'; rb.setAttribute('aria-label', '채팅 신고');
        rb.style.cssText = 'background:none;border:0;color:#fca5a5;font-size:13px;cursor:pointer;padding:0 2px';
        rb.onclick = () => scReport(p);
        row.append(rb);
        const hb = document.createElement('button'); hb.textContent = '🙈'; hb.title = '차단'; hb.setAttribute('aria-label', '이 사람 차단');
        hb.style.cssText = 'background:none;border:0;font-size:13px;cursor:pointer;padding:0 2px';
        hb.onclick = async () => { if (window.SABLOX_SAFETY && await ask('이 사람을 차단할까요? 🛡 안전·관리에서 다시 풀 수 있어요.') && await window.SABLOX_SAFETY.block(p.uid, null, true)) { toast('🙈 차단했어요'); scRender(); } };
        row.append(hb);
      }
      log.append(row);
    });
    log.scrollTop = log.scrollHeight;
  }
  async function scReport(p) {
    if (!(await ask('이 채팅을 신고할까요? 신고가 3번 쌓이면 이 학생은 10분 동안 채팅이 정지돼요.'))) return;
    const { error } = await sb.rpc('report_submit', { p_kind: 'chat', p_target: p.uid, p_ref: String(p.id), p_reason: '채팅', p_detail: String(p.text).slice(0, 300) });
    toast(error ? '신고하지 못했어요: ' + error.message : '신고했어요. 고마워요');
  }
  async function scLoad() {
    if (scLoaded || !sb || !user) return; scLoaded = true;
    const { data } = await sb.rpc('chat_recent');
    scLog = (data || []).slice().reverse().map(r => ({ id: r.r_id, uid: r.r_user, name: r.r_name, text: r.r_body, t: new Date(r.r_at).getTime() }));
    scRender();
  }
  async function scState() {
    if (!sb || !user) return;
    const { data } = await sb.rpc('chat_state');
    const s = Array.isArray(data) ? data[0] : data;
    let text = '', blocked = false;
    if (!isAdmin()) {
      if (s && s.enabled === false) { text = '🔇 선생님이 채팅을 껐어요'; blocked = true; }
      else if (s && s.muted_until) { text = '⏸ 신고로 채팅이 잠시 정지됐어요 (' + new Date(s.muted_until).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) + '까지)'; blocked = true; }
      else if (s && Number(s.slow_sec) > 0) text = '⏳ 메시지는 ' + Number(s.slow_sec) + '초에 한 번 보낼 수 있어요';
    }
    const box = $('sc-status'); box.textContent = text; box.style.display = text ? 'block' : 'none';
    $('sc-in').disabled = blocked; $('sc-form').querySelector('button').disabled = blocked;
  }
  $('btn-chat').onclick = e => {
    e.stopPropagation();
    const open = !$('srv-chat').classList.toggle('hidden');
    if (open) { $('chat-badge').classList.add('hidden'); scEnsure(); scLoad(); scState(); scRender(); $('sc-in').focus(); }
  };
  $('sc-x').onclick = () => $('srv-chat').classList.add('hidden');
  $('sc-form').onsubmit = async e => {
    e.preventDefault();
    const inp = $('sc-in'), text = inp.value.trim().slice(0, 120);
    if (!text) return;
    if (!user || !sb) return toast('로그인하면 채팅할 수 있어요');
    if (text.startsWith('/') && isAdmin()) {
      // 관리자 명령은 채팅으로 올라가지 않고, 결과만 알림으로 보여 줘요
      const note = { style: {}, set textContent(v) { if (v) toast(String(v)); } };
      const ok = await runAdminCmd(text, note, () => {});
      if (ok === true) inp.value = '';
      return;
    }
    const now = Date.now();
    if (now - scLast < 1200) return toast('조금 천천히 보내 주세요');
    scLast = now; scEnsure();
    const { data: id, error } = await sb.rpc('chat_send', { p_body: text });
    if (error) {
      const m = error.message || '';
      toast(/chat off/.test(m) ? '선생님이 채팅을 껐어요' : /muted/.test(m) ? '신고로 채팅이 잠시 정지됐어요' : /slow/.test(m) ? '잠시 뒤에 다시 보내 주세요 (간격 제한)' : /badword/.test(m) ? '나쁜 말이 들어 있어서 보낼 수 없어요.' : '보내지 못했어요: ' + m);
      scState(); return;
    }
    const pi = personaInfo((profile && (profile.display_name || profile.username)) || '손님');
    if (scChan) scChan.send({ type: 'broadcast', event: 'msg', payload: { id, uid: user.id, name: pi.name, text, t: now, av: pi.img ? null : avatar, img: pi.img, adm: isAdmin() } });
    inp.value = '';
  };

  /* ---------- 전체 채팅 상단 알림: 모든 화면(로비·게임·맵 만들기)에 회색 바로 보여요 ---------- */
  let chatBannerT = 0;
  function chatBanner(p) {
    if (!p || !p.text) return;
    let bar = document.getElementById('chat-banner');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'chat-banner';
      bar.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:100020;display:none;align-items:center;gap:10px;background:#4b5563;color:#fff;padding:8px 14px;box-shadow:0 6px 18px rgba(0,0,0,.45);cursor:pointer;box-sizing:border-box;font-size:15px';
      bar.title = '눌러서 닫기';
      bar.onclick = () => { bar.style.display = 'none'; clearTimeout(chatBannerT); };
      document.body.appendChild(bar);
    }
    let th = p.img || null; if (!th) { try { th = avatarThumb(p.av || {}); } catch (e) { th = null; } }
    bar.innerHTML = '';
    const im = document.createElement('img'); im.alt = ''; im.style.cssText = 'width:40px;height:40px;border-radius:10px;background:rgba(255,255,255,.2);object-fit:cover;object-position:50% 20%;flex:0 0 auto';
    if (th) im.src = th;
    const tx = document.createElement('div'); tx.style.cssText = 'min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    const nm = document.createElement('b'); nm.textContent = (p.name || '손님'); nm.style.color = '#fde68a';
    tx.append(nm);
    if (p.adm) tx.insertAdjacentHTML('beforeend', ADMIN_CHECK_HTML());
    tx.append(document.createTextNode('  ' + (window.sbxClean ? window.sbxClean(p.text) : p.text)));
    bar.append(im, tx);
    bar.style.display = 'flex';
    clearTimeout(chatBannerT); chatBannerT = setTimeout(() => { bar.style.display = 'none'; }, 7000);
  }

  /* ---------- 관리자 전용 공지 버튼 (모든 화면 상단 가운데) ---------- */
  function mountNoticeBtn() {
    if (!isAdmin() || document.getElementById('admin-notice-btn')) return;
    const b = document.createElement('button');
    b.id = 'admin-notice-btn'; b.type = 'button'; b.textContent = '📣 공지'; b.title = '전체 공지 보내기 (관리자)';
    b.style.cssText = 'position:fixed;right:max(8px,env(safe-area-inset-right));bottom:max(96px,calc(env(safe-area-inset-bottom) + 96px));z-index:100005;padding:7px 14px;border-radius:12px;border:1px solid #fbbf24;background:#111a33f2;color:#fde68a;font:800 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)';
    b.style.touchAction = 'none'; b.title = '눌러서 공지 보내기 · 드래그해서 위치 옮기기';
    // 드래그로 옮긴 위치는 이 기기에 저장돼요
    try { const pos = JSON.parse(localStorage.getItem('sablox_notice_pos') || 'null'); if (pos && isFinite(pos.x) && isFinite(pos.y)) { b.style.left = pos.x + 'px'; b.style.top = pos.y + 'px'; b.style.right = 'auto'; } } catch (e) { /* 무시 */ }
    // 꾹 누르면(약 0.4초) 옮길 수 있는 상태가 되고, 그 상태에서 끌면 옮겨져요. 살짝 누르면 공지 창이 열려요.
    b.style.webkitTouchCallout = 'none'; b.style.userSelect = 'none'; b.style.webkitUserSelect = 'none';
    b.addEventListener('contextmenu', e => e.preventDefault());
    let hold = null, armed = false, moved = false, sx = 0, sy = 0, odx = 0, ody = 0;
    const pt = e => (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
    const cancelHold = () => { clearTimeout(hold); hold = null; };
    const start = e => {
      const p0 = pt(e), r = b.getBoundingClientRect();
      sx = p0.clientX; sy = p0.clientY; odx = p0.clientX - r.left; ody = p0.clientY - r.top;
      armed = false; moved = false;
      cancelHold();
      hold = setTimeout(() => {
        armed = true; hold = null;
        b.style.outline = '3px dashed #fbbf24'; b.style.outlineOffset = '3px';
        if (navigator.vibrate) { try { navigator.vibrate(25); } catch (x) { /* 무시 */ } }
      }, 400);
    };
    const move = e => {
      const p0 = pt(e);
      if (!armed) { if (hold && Math.hypot(p0.clientX - sx, p0.clientY - sy) > 10) cancelHold(); return; }
      moved = true; if (e.cancelable) e.preventDefault();
      const x = Math.min(Math.max(0, p0.clientX - odx), innerWidth - b.offsetWidth);
      const y = Math.min(Math.max(0, p0.clientY - ody), innerHeight - b.offsetHeight);
      b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.right = 'auto';
    };
    const end = () => {
      cancelHold();
      if (armed) {
        try { localStorage.setItem('sablox_notice_pos', JSON.stringify({ x: parseInt(b.style.left, 10) || 0, y: parseInt(b.style.top, 10) || 0 })); } catch (x) { /* 무시 */ }
        b.dataset.dragged = '1';   // 꾹 누른 뒤에는 공지 창이 열리지 않게
        b.style.outline = ''; b.style.outlineOffset = '';
      }
      armed = false; moved = false;
    };
    b.addEventListener('touchstart', start, { passive: true });
    b.addEventListener('touchmove', move, { passive: false });
    b.addEventListener('touchend', end);
    b.addEventListener('touchcancel', end);
    b.addEventListener('mousedown', start);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    b.onclick = () => { if (b.dataset.dragged === '1') { delete b.dataset.dragged; return; } openNoticeBox(); };
    document.body.appendChild(b);
  }
  function openNoticeBox() {
    let box = document.getElementById('admin-notice-box');
    if (box) { box.style.display = 'flex'; box.querySelector('input').focus(); return; }
    box = document.createElement('div'); box.id = 'admin-notice-box';
    box.style.cssText = 'position:fixed;inset:0;z-index:100021;display:flex;align-items:flex-start;justify-content:center;padding:70px 12px 12px;background:#0007;box-sizing:border-box;overflow-y:auto';
    box.innerHTML = '<div style="width:min(420px,96vw);max-height:calc(100vh - 90px);max-height:calc(100dvh - 90px);overflow-y:auto;background:#1e2340;border:1px solid #3a4270;border-radius:16px;padding:14px;display:grid;gap:10px;color:#fff;box-sizing:border-box">'
      + '<div style="display:flex;justify-content:space-between;align-items:center"><b>📣 전체 공지 보내기</b><button id="an-x" style="background:none;border:0;color:#fff;font-size:18px;cursor:pointer" aria-label="닫기">×</button></div>'
      + '<label style="font-size:13px;display:flex;align-items:center;gap:8px">보내는 이름 <select id="an-persona" style="flex:1;padding:8px;border-radius:10px;border:0;background:#0f172a;color:#fff"><option value="kim">김지유 관리자</option><option value="emoty">Emoty 관리자</option></select></label>'
      + '<input id="an-in" maxlength="120" placeholder="모든 사용자 화면 상단에 보여요 (120자)" style="width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:0;background:#0f172a;color:#fff;font-size:15px">'
      + '<p id="an-m" style="margin:0;min-height:18px;font-size:13px;color:#fca5a5"></p>'
      + '<button id="an-go" style="padding:10px;border-radius:10px;border:0;background:#f59e0b;color:#111;font-weight:900;cursor:pointer">보내기</button>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px"><button id="fx-abuse" style="padding:9px 4px;border-radius:10px;border:1px solid #f87171;background:none;color:#fecaca;font-weight:800;cursor:pointer;font-size:13px">⚔️ 관리자 이벤트 시작</button><button id="fx-chaos" style="padding:9px 4px;border-radius:10px;border:1px solid #a78bfa;background:none;color:#ddd6fe;font-weight:800;cursor:pointer;font-size:13px">🌀 혼돈 퍼트리기</button><button id="fx-luck" style="padding:9px 4px;border-radius:10px;border:1px solid #34d399;background:none;color:#a7f3d0;font-weight:800;cursor:pointer;font-size:13px">🍀 행운의 알</button></div>'
      + '<button id="an-polltog" style="padding:10px;border-radius:10px;border:1px solid #fbbf24;background:none;color:#fde68a;font-weight:800;cursor:pointer">📊 투표 만들기</button>'
      + '<div id="an-poll" style="display:none;gap:8px;flex-direction:column;border-top:1px solid #3a4270;padding-top:10px">'
      + '<input id="pl-q" maxlength="80" placeholder="투표 질문 (80자)" style="width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:0;background:#0f172a;color:#fff;font-size:15px">'
      + '<div id="pl-opts" style="display:grid;gap:6px"></div>'
      + '<button id="pl-add" style="padding:6px;border-radius:10px;border:1px dashed #3a4270;background:none;color:#cbd5e1;cursor:pointer">+ 선택지 추가 (최대 5개)</button>'
      + '<label style="font-size:13px;display:flex;align-items:center;gap:8px">투표 시간 <input id="pl-min" type="number" min="1" max="1440" step="1" value="10" style="flex:1;min-width:0;padding:8px;border-radius:10px;border:0;background:#0f172a;color:#fff;font-size:15px"> 분 <span style="color:#94a3b8;font-size:12px">(1~1440)</span></label>'
      + '<button id="pl-go" style="padding:10px;border-radius:10px;border:0;background:#60a5fa;color:#111;font-weight:900;cursor:pointer">투표 시작 (모든 사용자 화면에 표시)</button></div></div>';
    document.body.appendChild(box);
    const close = () => { box.style.display = 'none'; };
    box.querySelector('#an-x').onclick = close;
    box.addEventListener('click', e => { if (e.target === box) close(); });
    const send = async () => {
      const inp = box.querySelector('#an-in'), m = box.querySelector('#an-m'), text = inp.value.trim().slice(0, 120);
      if (!text) return (m.textContent = '내용을 적어 주세요.');
      if (!isAdmin()) return (m.textContent = '관리자만 보낼 수 있어요.');
      if (text.startsWith('/')) {
        m.textContent = '처리하는 중...';
        const ok = await runAdminCmd(text, m, close);
        if (ok === true) inp.value = '';
        return;
      }
      scEnsure();
      const { data: id, error } = await sb.rpc('chat_send', { p_body: text });
      if (error) return (m.textContent = /badword/.test(error.message || '') ? '나쁜 말이 들어 있어서 보낼 수 없어요.' : '보내지 못했어요: ' + error.message);
      const pi = personaInfo((profile && (profile.display_name || profile.username)) || '선생님');
      const payload = { id, uid: user.id, name: pi.name, text, t: Date.now(), av: pi.img ? null : avatar, img: pi.img, adm: isAdmin() };
      if (scChan) scChan.send({ type: 'broadcast', event: 'msg', payload });
      chatBanner(payload);
      inp.value = ''; m.textContent = '보냈어요'; setTimeout(close, 600);
    };
    const inCss = 'width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:0;background:#0f172a;color:#fff;font-size:15px';
    const addOpt = () => { const n = box.querySelectorAll('.pl-opt').length; if (n >= 5) return; const i = document.createElement('input'); i.className = 'pl-opt'; i.maxLength = 40; i.placeholder = '선택지 ' + (n + 1); i.style.cssText = inCss; box.querySelector('#pl-opts').append(i); };
    addOpt(); addOpt();
    box.querySelector('#pl-add').onclick = addOpt;
    box.querySelector('#an-polltog').onclick = () => { const pb = box.querySelector('#an-poll'); pb.style.display = pb.style.display === 'none' ? 'flex' : 'none'; };
    const pollGo = async () => {
      const m = box.querySelector('#an-m');
      const q = box.querySelector('#pl-q').value.trim().slice(0, 80);
      const opts = [...box.querySelectorAll('.pl-opt')].map(i => i.value.trim()).filter(Boolean);
      const mins = Math.floor(Number(box.querySelector('#pl-min').value));
      if (!isAdmin()) return (m.textContent = '관리자만 만들 수 있어요.');
      if (!q) return (m.textContent = '투표 질문을 적어 주세요.');
      if (opts.length < 2) return (m.textContent = '선택지는 2개 이상 적어 주세요.');
      if (!(mins >= 1 && mins <= 1440)) return (m.textContent = '투표 시간은 1분에서 1440분(하루) 사이로 적어 주세요.');
      scEnsure();
      const { data: id, error } = await sb.rpc('poll_create', { p_question: q, p_options: opts, p_minutes: mins });
      if (error) return (m.textContent = '만들지 못했어요: ' + error.message);
      if (scChan) scChan.send({ type: 'broadcast', event: 'poll', payload: { id } });
      pollDismissed = null; await pollLoad();
      m.textContent = '투표를 시작했어요'; setTimeout(close, 600);
    };
    box.querySelector('#pl-go').onclick = pollGo;
    box.querySelector('#fx-abuse').onclick = () => { if (sendFx('abuse', { text: '이가 ADMIN ABUSE를 시작했습니다' })) close(); };
    box.querySelector('#fx-chaos').onclick = () => { if (sendFx('chaos', { text: '이가 하늘에 혼돈을 퍼트리고 있습니다' })) close(); };
    box.querySelector('#fx-luck').onclick = () => {
      // 버프를 직접 고르는 줄을 펼치거나 접어요
      let pk = box.querySelector('#fx-luck-pick');
      if (pk) { pk.remove(); return; }
      pk = document.createElement('div');
      pk.id = 'fx-luck-pick';
      pk.style.cssText = 'display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px';
      pk.innerHTML = LUCK_BUFFS.map(b => '<button type="button" data-b="' + b.id + '" style="padding:8px 4px;border-radius:10px;border:1px solid #34d399;background:none;color:#a7f3d0;font-weight:700;cursor:pointer;font-size:12px">' + b.label + '</button>').join('');
      box.querySelector('#fx-luck').parentElement.after(pk);
      pk.querySelectorAll('button[data-b]').forEach(btn => {
        btn.onclick = () => {
          const b = LUCK_BUFFS.find(x => x.id === btn.dataset.b);
          if (b && sendFx('luck', { buff: b.id, label: b.label, minutes: 5, until: Date.now() + 5 * 60000 })) close();
        };
      });
    };
    const sel = box.querySelector('#an-persona'); sel.value = adminPersona(); sel.onchange = () => setAdminPersona(sel.value);
    box.querySelector('#an-go').onclick = send;
    box.querySelector('#an-in').addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
    box.querySelector('#an-in').focus();
  }

  /* ---------- 전체 투표 (관리자가 만들고 모든 사용자 화면 상단에 표시) ---------- */
  let pollCur = null, pollDismissed = null, pollTm = null, pollTick = 0, pollTmEl = null;
  function pollEl() {
    let el = document.getElementById('poll-panel');
    if (!el) {
      el = document.createElement('div'); el.id = 'poll-panel';
      el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:58px;width:min(440px,94vw);z-index:100019;display:none;background:#1e2340f5;color:#fff;border:1px solid #fbbf24;border-radius:16px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.5);box-sizing:border-box;font-size:14px';
      document.body.appendChild(el);
    }
    return el;
  }
  function pollFmtLeft(ms) { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + '시간 ' : '') + (h || m ? m + '분 ' : '') + x + '초'; }
  function renderPoll(p) {
    const el = pollEl();
    if (!p) { el.style.display = 'none'; pollTmEl = null; return; }
    el.innerHTML = '';
    const head = document.createElement('div'); head.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px';
    const q = document.createElement('b'); q.style.cssText = 'font-size:16px;line-height:1.4;min-width:0;overflow-wrap:anywhere'; q.textContent = '📊 ' + p.question;
    const x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', '닫기'); x.title = '닫기'; x.style.cssText = 'background:none;border:0;color:#fff;font-size:16px;cursor:pointer;flex:0 0 auto';
    x.onclick = () => { pollDismissed = p.id; el.style.display = 'none'; };
    head.append(q, x);
    const tm = document.createElement('div'); tm.style.cssText = 'margin:4px 0 10px;color:#fde68a;font-size:12px';
    const left = p.ends_at_ms - Date.now();
    tm.textContent = left > 0 ? '남은 시간 ' + pollFmtLeft(left) : '투표가 끝났어요';
    pollTmEl = tm;
    const total = Object.values(p.counts || {}).reduce((a, b) => a + Number(b), 0);
    const list = document.createElement('div'); list.style.cssText = 'display:grid;gap:6px';
    p.options.forEach((label, i) => {
      const n = Number((p.counts || {})[String(i)] || 0);
      const pct = total ? Math.round(n * 100 / total) : 0;
      const mine = p.my_opt === i;
      const b = document.createElement('button'); b.type = 'button'; b.disabled = left <= 0;
      b.style.cssText = 'position:relative;overflow:hidden;text-align:left;padding:9px 12px;border-radius:10px;border:' + (mine ? '2px solid #fbbf24' : '1px solid #3a4270') + ';background:#0f172a;color:#fff;font-weight:700;cursor:pointer';
      const bar = document.createElement('span'); bar.style.cssText = 'position:absolute;left:0;top:0;bottom:0;width:' + pct + '%;background:#f59e0b40;pointer-events:none';
      const t = document.createElement('span'); t.style.cssText = 'position:relative'; t.textContent = (mine ? '✔ ' : '') + label + '  ·  ' + n + '표 (' + pct + '%)';
      b.append(bar, t);
      b.onclick = () => pollVote(p.id, i);
      list.append(b);
    });
    el.append(head, tm, list);
    el.style.display = 'block';
  }
  function pollStopTick() { clearInterval(pollTm); pollTm = null; }
  function pollRunTick() {
    if (pollTm) return;
    pollTm = setInterval(() => {
      if (!pollCur) return pollStopTick();
      const left = pollCur.ends_at_ms - Date.now();
      if (left <= 0) { pollStopTick(); pollLoad(); return; }
      if (pollTmEl) pollTmEl.textContent = '남은 시간 ' + pollFmtLeft(left);
      if (++pollTick % 10 === 0) pollLoad();
    }, 1000);
  }
  async function pollLoad() {
    if (!sb || !user) return;
    const { data, error } = await sb.rpc('poll_active');
    if (error) return;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || !row.id) { pollCur = null; pollStopTick(); renderPoll(null); return; }
    pollCur = { id: row.id, question: row.question, options: Array.isArray(row.options) ? row.options : [], ends_at_ms: Date.parse(row.ends_at), my_opt: row.my_opt, counts: row.counts || {} };
    if (pollDismissed === pollCur.id) { pollEl().style.display = 'none'; } else { renderPoll(pollCur); }
    pollRunTick();
  }
  async function pollVote(id, opt) {
    if (!sb || !user) return;
    const { error } = await sb.rpc('poll_vote', { p_poll_id: id, p_opt: opt });
    if (error) return toast('투표하지 못했어요: ' + error.message);
    pollDismissed = null; await pollLoad();
  }

  /* 학생별 기록 CSV (엑셀에서 열 수 있게 UTF-8 BOM 포함) */
  function downloadStudentCsv(students, byUser) {
    const esc = v => { const t = String(v == null ? '' : v); return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    const gt = k => ((GAMES.find(x => x.key === k) || {}).title || k || '');
    const fmt = d => d ? new Date(d).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) : '';
    const head = ['아이디', '이름', '첫 접속', '마지막 플레이', '총 플레이', '가장 많이 한 게임', '게임별 횟수'];
    const rows = students.map(r => {
      const games = (byUser[r.r_user] || []).slice().sort((a, b) => Number(b.r_count) - Number(a.r_count));
      return [r.r_username, r.r_name, fmt(r.r_signin), fmt(r.r_last_play), r.r_plays, r.r_top ? gt(r.r_top) : '', games.map(g => gt(g.r_game) + ' ' + g.r_count + '회').join('; ')];
    });
    const csv = '\uFEFF' + [head, ...rows].map(r => r.map(esc).join(',')).join('\r\n');
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.href = url; a.download = '학생별기록_' + new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  /* 관리자 이벤트: 관리자남용 / 혼돈 퍼트리기 / EGG LUCK */
  function auroraOn(ms) {
    let el = document.getElementById('aurora-strip');
    if (!el) { el = document.createElement('div'); el.id = 'aurora-strip'; document.body.appendChild(el); }
    el.classList.remove('fade');
    clearTimeout(el._t1); clearTimeout(el._t2);
    el._t1 = setTimeout(() => el.classList.add('fade'), ms);
    el._t2 = setTimeout(() => el.remove(), ms + 900);
  }
  const LUCK_BUFFS = [
    { id: 'hatch', label: '🥚 부화 2배' },
    { id: 'rare', label: '✨ 희귀 알 확률 UP' },
    { id: 'both', label: '🌟 부화 2배 + 희귀 알 UP' },
  ];
  const fxSeen = new Set();
  function handleFx(p) {
    if (p.id) { if (fxSeen.has(p.id)) return; fxSeen.add(p.id); }
    if (p.kind === 'abuse' || p.kind === 'chaos' || p.kind === 'notice') {
      chatBanner({ name: p.name, img: p.img, av: p.av, adm: p.adm, text: p.text });
      if (p.kind === 'chaos') auroraOn(40 * 60000);
    } else if (p.kind === 'luck') {
      chatBanner({ name: '🍀 행운의 알', av: null, img: null, adm: false, text: p.label + ' (' + p.minutes + '분)' });
      const fr = document.getElementById('game-frame');
      if (curGame === 'egg' && fr && fr.contentWindow) fr.contentWindow.postMessage({ type: 'sablox-luck', until: p.until, buff: p.buff, label: p.label }, '*');
    }
  }
  function sendFx(kind, extra) {
    if (!sb || !user || !isAdmin()) return toast('관리자만 쓸 수 있어요');
    scEnsure();
    const pi = personaInfo((profile && (profile.display_name || profile.username)) || '선생님');
    const base = { id: Date.now() + '-' + Math.random().toString(36).slice(2, 8), kind, name: pi.name, img: pi.img, av: pi.img ? null : avatar, adm: true };
    const payload = Object.assign(base, extra || {});
    sigSend(scChan, 'fx', payload);
    handleFx(payload);   // 보낸 쪽 화면에도 바로 보여 줘요 (같은 id는 한 번만 처리)
    return true;
  }

  /* 수업 타이머: 모든 화면 아래쪽에 남은 시간 표시 */
  let classTmr = null;
  function showClassTimer(until) {
    clearInterval(classTmr); classTmr = null;
    let el = document.getElementById('class-timer');
    if (!el) {
      el = document.createElement('div'); el.id = 'class-timer';
      el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:max(14px,env(safe-area-inset-bottom));z-index:100016;background:#111a33f5;color:#fde68a;border:2px solid #fbbf24;border-radius:16px;padding:8px 18px;font:900 20px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45);display:none;cursor:pointer;white-space:nowrap';
      el.title = '눌러서 닫기';
      el.onclick = () => { el.style.display = 'none'; clearInterval(classTmr); classTmr = null; };
      document.body.appendChild(el);
    }
    if (!until) { el.style.display = 'none'; return; }
    const tick = () => {
      const left = until - Date.now();
      if (left <= 0) { el.textContent = '⏰ 시간이 끝났어요'; clearInterval(classTmr); classTmr = null; setTimeout(() => { el.style.display = 'none'; }, 5000); return; }
      const sec = Math.ceil(left / 1000);
      el.textContent = '⏱ 남은 시간 ' + String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
    };
    el.style.display = 'block'; tick(); classTmr = setInterval(tick, 500);
  }
  /* 선생님 경고 창 (그 사람 화면에만) */
  function showWarn(text) {
    const old = document.getElementById('warn-box'); if (old) old.remove();
    const box = document.createElement('div'); box.id = 'warn-box';
    box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:100040;padding:12px;box-sizing:border-box';
    box.innerHTML = '<div style="background:#3b0d0d;border:2px solid #f87171;border-radius:16px;padding:20px;width:min(380px,92vw);color:#fff;display:grid;gap:10px;box-sizing:border-box">'
      + '<b style="font-size:18px">⚠️ 선생님 경고</b><p id="warn-t" style="margin:0;white-space:pre-wrap;font-size:15px"></p>'
      + '<button id="warn-ok" style="padding:10px;border-radius:10px;border:0;background:#f87171;color:#111;font-weight:900;cursor:pointer">확인</button></div>';
    box.querySelector('#warn-t').textContent = text || '선생님이 확인을 요청했어요.';
    box.querySelector('#warn-ok').onclick = () => box.remove();
    document.body.appendChild(box);
  }

  /* ---------- 관리자 명령 (공지 창에 입력) ---------- */
  // /ban 이름 : 그 사용자를 30분 계정 정지
  // /GO 이름  : 그 사용자가 지금 하고 있는 게임으로 바로 이동 (접속 중일 때만)
  const likeEsc = t => String(t).replace(/[\\%_]/g, c => '\\' + c);
  async function findUserByName(name) {
    const n = name.trim();
    const [a, b] = await Promise.all([
      sb.from('profiles').select('id,username,display_name').ilike('username', likeEsc(n)).limit(3),
      sb.from('profiles').select('id,username,display_name').ilike('display_name', likeEsc(n)).limit(3),
    ]);
    const all = [...((a.data) || []), ...((b.data) || [])];
    return all.find(u => String(u.username || '').toLowerCase() === n.toLowerCase() || String(u.display_name || '') === n) || all[0] || null;
  }
  // 여러 줄 결과(/help, /who, /stats)는 별도 창으로 보여 줘요
  function showAdminPanel(title, text) {
    const old = document.getElementById('admin-info-box'); if (old) old.remove();
    const box = document.createElement('div'); box.id = 'admin-info-box';
    box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:100045;padding:12px;box-sizing:border-box';
    box.innerHTML = '<div style="background:#1e2340;border:1px solid #3a4270;border-radius:16px;padding:18px;width:min(440px,94vw);max-height:80vh;display:flex;flex-direction:column;gap:10px;color:#fff;box-sizing:border-box">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b id="ai-t" style="font-size:17px;color:inherit"></b><button id="ai-x" style="background:none;border:0;color:inherit;font-size:18px;cursor:pointer" aria-label="닫기">×</button></div>'
      + '<pre id="ai-b" style="margin:0;overflow:auto;white-space:pre-wrap;word-break:keep-all;font:14px/1.7 system-ui,sans-serif;color:inherit"></pre>'
      + '<small style="opacity:.7">※ 관리자 명령어는 관리자만 사용할 수 있어요</small></div>';
    box.querySelector('#ai-t').textContent = title;
    box.querySelector('#ai-b').textContent = text;
    box.querySelector('#ai-x').onclick = () => box.remove();
    box.addEventListener('click', e => { if (e.target === box) box.remove(); });
    document.body.appendChild(box);
  }
  const ADMIN_CMDS = [
    ['/help', '명령어 목록 보기'],
    ['/ban 이름 [분]', '계정 정지 (기본 30분)'],
    ['/unban 이름', '계정 정지 풀기'],
    ['/mute 이름 [분]', '채팅만 막기 (기본 10분)'],
    ['/unmute 이름', '채팅 막기 풀기'],
    ['/kick 이름', '지금 하는 게임에서 내보내기'],
    ['/GO 이름', '그 사람이 하는 게임으로 이동'],
    ['/who', '지금 접속 중인 사람 보기'],
    ['/chat on 또는 /chat off', '전체 채팅 켜기·끄기'],
    ['/lock 게임키 · /unlock 게임키', '게임 잠금·풀기 (예: /lock snow)'],
    ['/bring 이름', '그 사람을 내 게임으로 불러오기'],
    ['/warn 이름 메시지', '그 사람 화면에 경고 창 띄우기'],
    ['/classlock on·off [메시지]', '수업 잠금 켜기·끄기'],
    ['/stats', '접속자·오늘 플레이 수 보기'],
    ['/clearchat 확인', '채팅 기록 전부 지우기 (되돌릴 수 없음)'],
    ['/lobby', '모든 학생을 로비로 보내기'],
    ['/allbring', '접속 중인 모든 학생을 내 게임으로 불러오기'],
    ['/timer 분', '모든 화면에 남은 시간 띄우기 (0이면 끄기)'],
    ['/banlist', '계정 정지 중인 사람 목록 보기'],
    ['/polls', '지난 투표 결과 보기 (최근 20개)'],
    ['/slow 초', '학생 채팅 간격 제한 (기본 5초, 0이면 끄기, 최대 600초)'],
    ['/announce 내용', '채팅창에서 바로 전체 알림 보내기'],
    ['/lockall · /unlockall', '모든 게임 한 번에 잠그기·풀기'],
    ['/mutelist', '채팅이 막힌 사람 목록 보기'],
    ['/unmuteall', '채팅 막기 전부 풀기'],
    ['/whois 이름', '그 사람이 지금 어느 게임에 있는지 보기'],
    ['/dice 숫자', '1부터 그 숫자 사이에서 무작위 한 번호를 뽑아 전체 공지'],
    ['/vote 질문 | 선택1 | 선택2', '10분짜리 투표를 채팅 명령으로 바로 시작'],
    ['/quiet 분', '쉬는 시간: 수업 잠금 + 타이머 (지정 시간 뒤 자동 해제)'],
    ['/reset 이름', '그 사람을 로비로 되돌리기 (/kick과 같은 동작)'],
    ['/event abuse · chaos · luck [hatch|rare|both]', '관리자 이벤트를 명령어로 바로 실행'],
  ];
  async function adminBan(name, m, mins) {
    const u = await findUserByName(name);
    if (!u) { m.textContent = '사용자를 찾지 못했어요: ' + name; return false; }
    const { error } = await sb.rpc('acct_ban', { p_user: u.id, p_minutes: mins, p_reason: '관리자 명령(/ban)', p_name: u.display_name || u.username });
    if (error) { m.textContent = '정지하지 못했어요: ' + error.message; return false; }
    m.textContent = '🚫 ' + (u.display_name || u.username) + '님을 ' + mins + '분 정지했어요';
    return true;
  }
  // 공지 창의 /명령어 처리. 성공하면 true (입력칸을 비움)
  async function runAdminCmd(line, m, done) {
    if (isAdmin()) sb.rpc('admin_log_add', { p_detail: line.trim() }).then(() => {}, () => {}); /* 작업 기록 */
    m.style.whiteSpace = '';
    const body = line.trim(), word = body.split(/\s+/)[0], cmd = word.slice(1).toLowerCase();
    const arg = body.slice(word.length).trim();
    const split = s => { const mm = s.match(/^(.*?)\s+(\d+)$/); return mm ? { name: mm[1].trim(), n: Number(mm[2]) } : { name: s.trim(), n: null }; };
    const need = (ok, usage) => { if (!ok) m.textContent = usage; return ok; };
    if (cmd === 'help') { showAdminPanel('📋 관리자 명령어', ADMIN_CMDS.map(x => x[0] + '\n    ' + x[1]).join('\n\n')); m.textContent = ''; return false; }
    if (cmd === 'ban') { const { name, n } = split(arg); if (!need(name, '사용법: /ban 이름 [분]')) return false; return adminBan(name, m, n && n > 0 ? n : 30); }
    if (cmd === 'unban') {
      if (!need(arg, '사용법: /unban 이름')) return false;
      const u = await findUserByName(arg); if (!u) { m.textContent = '사용자를 찾지 못했어요: ' + arg; return false; }
      const { error } = await sb.rpc('acct_unban', { p_user: u.id });
      if (error) { m.textContent = '풀지 못했어요: ' + error.message; return false; }
      m.textContent = '✅ ' + (u.display_name || u.username) + '님의 정지를 풀었어요'; return true;
    }
    if (cmd === 'mute' || cmd === 'unmute') {
      const { name, n } = split(arg); const mins = cmd === 'unmute' ? 0 : (n && n > 0 ? n : 10);
      if (!need(name, cmd === 'mute' ? '사용법: /mute 이름 [분]' : '사용법: /unmute 이름')) return false;
      const u = await findUserByName(name); if (!u) { m.textContent = '사용자를 찾지 못했어요: ' + name; return false; }
      const { error } = await sb.rpc('admin_chat_mute', { p_user: u.id, p_minutes: mins });
      if (error) { m.textContent = '바꾸지 못했어요: ' + error.message; return false; }
      m.textContent = mins ? '🔇 ' + (u.display_name || u.username) + '님 채팅을 ' + mins + '분 막았어요' : '🔊 ' + (u.display_name || u.username) + '님 채팅 막기를 풀었어요';
      return true;
    }
    if (cmd === 'kick') {
      if (!need(arg, '사용법: /kick 이름')) return false;
      const u = await findUserByName(arg); if (!u) { m.textContent = '사용자를 찾지 못했어요: ' + arg; return false; }
      scEnsure();
      sigSend(scChan, 'kick', { uid: u.id });
      m.textContent = '👢 ' + (u.display_name || u.username) + '님을 게임에서 내보냈어요 (접속 중인 경우)'; return true;
    }
    if (cmd === 'go') { return adminGo(arg, m, done); }
    if (cmd === 'who') {
      const { data, error } = await sb.rpc('admin_online_list');
      if (error) { m.textContent = '접속 목록을 불러오지 못했어요'; return false; }
      const rows = data || [];
      showAdminPanel('👀 지금 접속 중 ' + rows.length + '명', rows.length ? rows.slice(0, 40).map(r => (r.r_name || r.r_username) + '  ·  ' + (r.r_game ? (GAMES.find(x => x.key === r.r_game) || { title: r.r_game }).title : '로비')).join('\n') : '지금 접속 중인 사람이 없어요');
      m.textContent = ''; return false;
    }
    if (cmd === 'chat') {
      if (!need(arg === 'on' || arg === 'off', '사용법: /chat on 또는 /chat off')) return false;
      const { error } = await sb.rpc('admin_chat_set', { p_on: arg === 'on' });
      if (error) { m.textContent = '바꾸지 못했어요: ' + error.message; return false; }
      m.textContent = arg === 'on' ? '💬 전체 채팅을 켰어요' : '🔇 전체 채팅을 껐어요'; return true;
    }
    if (cmd === 'lock' || cmd === 'unlock') {
      const g = GAMES.find(x => x.key === arg.toLowerCase()) || GAMES.find(x => x.title === arg);
      if (!need(g, '사용법: /' + cmd + ' 게임키 (예: /' + cmd + ' snow)')) return false;
      const { error } = await sb.rpc('admin_game_lock_set', { p_game: g.key, p_on: cmd === 'lock' });
      if (error) { m.textContent = '바꾸지 못했어요: ' + error.message; return false; }
      m.textContent = (cmd === 'lock' ? '🔒 ' : '🔓 ') + g.title + ' ' + (cmd === 'lock' ? '잠갔어요' : '풀었어요'); return true;
    }
    if (cmd === 'bring') {
      if (!need(arg, '사용법: /bring 이름')) return false;
      if (!curGame) { m.textContent = '선생님도 게임 안에 있어야 불러올 수 있어요'; return false; }
      const u = await findUserByName(arg); if (!u) { m.textContent = '사용자를 찾지 못했어요: ' + arg; return false; }
      scEnsure();
      sigSend(scChan, 'bring', { uid: u.id, game: curGame, room: String(curRoom() || '').split('~')[0] });
      m.textContent = '📥 ' + (u.display_name || u.username) + '님을 내 게임으로 불러왔어요 (접속 중인 경우)'; return true;
    }
    if (cmd === 'warn') {
      const i = arg.indexOf(' ');
      const who = i < 0 ? arg : arg.slice(0, i), text = i < 0 ? '' : arg.slice(i + 1).trim().slice(0, 120);
      if (!need(who && text, '사용법: /warn 이름 메시지')) return false;
      const u = await findUserByName(who); if (!u) { m.textContent = '사용자를 찾지 못했어요: ' + who; return false; }
      scEnsure();
      sigSend(scChan, 'warn', { uid: u.id, text });
      m.textContent = '⚠️ ' + (u.display_name || u.username) + '님에게 경고를 보냈어요 (접속 중인 경우)'; return true;
    }
    if (cmd === 'classlock') {
      const i = arg.indexOf(' '); const on = (i < 0 ? arg : arg.slice(0, i)).toLowerCase(), msg = i < 0 ? '' : arg.slice(i + 1).trim();
      if (!need(on === 'on' || on === 'off', '사용법: /classlock on 또는 /classlock off [메시지]')) return false;
      const { error } = await sb.rpc('class_lock_set', { p_on: on === 'on', p_msg: msg });
      if (error) { m.textContent = '바꾸지 못했어요: ' + error.message; return false; }
      m.textContent = on === 'on' ? '🔒 수업 잠금을 켰어요' : '🔓 수업 잠금을 껐어요'; return true;
    }
    if (cmd === 'stats') {
      const [c, d] = await Promise.all([sb.rpc('online_count'), sb.rpc('admin_daily_plays')]);
      const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
      const rows = Array.isArray(d.data) ? d.data : [];
      const todayN = Number((rows.find(r => String(r.r_day) === today) || {}).r_count || 0);
      showAdminPanel('📊 현황', '👀 지금 접속  ' + (typeof c.data === 'number' ? c.data : '?') + '명\n🎮 오늘 게임 플레이  ' + todayN + '회\n\n📈 최근 7일\n' + (rows.length ? rows.map(r => '  ' + String(r.r_day).slice(5) + '  ' + r.r_count + '회').join('\n') : '  기록 없음'));
      m.textContent = ''; return false;
    }
    if (cmd === 'clearchat') {
      if (arg !== '확인') { m.textContent = '채팅 기록을 모두 지워요. 되돌릴 수 없어요. 지우려면 /clearchat 확인 을 입력하세요'; return false; }
      const { data, error } = await sb.rpc('admin_chat_clear');
      if (error) { m.textContent = '지우지 못했어요: ' + error.message; return false; }
      scLog.length = 0; scRender();
      m.textContent = '🧹 채팅 기록 ' + (data || 0) + '개를 지웠어요'; return true;
    }
    if (cmd === 'lobby') {
      scEnsure();
      sigSend(scChan, 'lobby', { from: user.id });
      if (curGame) leaveGame();
      m.textContent = '🏠 모든 학생을 로비로 보냈어요'; return true;
    }
    if (cmd === 'allbring') {
      if (!curGame) { m.textContent = '선생님도 게임 안에 있어야 불러올 수 있어요'; return false; }
      scEnsure();
      sigSend(scChan, 'bring', { all: true, from: user.id, game: curGame, room: String(curRoom() || '').split('~')[0] });
      m.textContent = '📥 접속 중인 모든 학생을 불러왔어요'; return true;
    }
    if (cmd === 'timer') {
      const n = Math.floor(Number(arg));
      if (!need(Number.isFinite(n) && n >= 0 && n <= 180, '사용법: /timer 분 (1~180, 0이면 끄기)')) return false;
      scEnsure();
      const until = n > 0 ? Date.now() + n * 60000 : 0;
      sigSend(scChan, 'timer', { until });
      showClassTimer(until);
      m.textContent = n > 0 ? '⏱ 모든 화면에 ' + n + '분 타이머를 띄웠어요' : '⏱ 타이머를 껐어요'; return true;
    }
    if (cmd === 'slow') {
      const n = Math.floor(Number(arg));
      if (!need(Number.isFinite(n) && n >= 0 && n <= 600, '사용법: /slow 초 (0~600, 0이면 끄기)')) return false;
      const { error } = await sb.rpc('admin_chat_slow', { p_sec: n });
      if (error) { m.textContent = '바꾸지 못했어요: ' + error.message; return false; }
      m.textContent = n > 0 ? '⏳ 학생 채팅 간격을 ' + n + '초로 정했어요' : '⏳ 채팅 간격 제한을 껐어요'; return true;
    }
    if (cmd === 'polls') {
      const { data, error } = await sb.rpc('admin_poll_history');
      if (error) { m.textContent = '목록을 불러오지 못했어요: ' + error.message; return false; }
      const rows = data || [];
      const lines = rows.map(r => {
        const total = Object.values(r.r_counts || {}).reduce((a, b) => a + Number(b), 0);
        const ops = (r.r_options || []).map((o, i) => { const n = Number((r.r_counts || {})[String(i)] || 0); return '    ' + o + '  ' + n + '표' + (total ? ' (' + Math.round(n * 100 / total) + '%)' : ''); }).join('\n');
        const when = new Date(r.r_created).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        return '📊 ' + r.r_question + '  (' + when + ', 총 ' + total + '표)\n' + ops;
      });
      showAdminPanel('📊 지난 투표 ' + rows.length + '개', rows.length ? lines.join('\n\n') : '아직 만든 투표가 없어요');
      m.textContent = ''; return false;
    }
    if (cmd === 'banlist') {
      const { data, error } = await sb.rpc('admin_ban_list');
      if (error) { m.textContent = '목록을 불러오지 못했어요: ' + error.message; return false; }
      const rows = data || [];
      const left = u => { if (!u) return '영구'; const mins = Math.max(0, Math.ceil((new Date(u) - Date.now()) / 60000)); return mins >= 60 ? Math.floor(mins / 60) + '시간 ' + (mins % 60) + '분' : mins + '분'; };
      showAdminPanel('🚫 계정 정지 ' + rows.length + '명', rows.length ? rows.map(r => (r.r_name || '이름 없음') + '  ·  남은 ' + left(r.r_until) + (r.r_reason ? '\n    ' + r.r_reason : '')).join('\n\n') : '지금 정지 중인 사람이 없어요');
      m.textContent = ''; return false;
    }
    if (cmd === 'announce') {
      if (!need(arg, '사용법: /announce 내용')) return false;
      sendFx('notice', { text: arg.slice(0, 120) });
      m.textContent = '📣 전체 공지를 보냈어요'; return true;
    }
    if (cmd === 'lockall' || cmd === 'unlockall') {
      const on = cmd === 'lockall'; let bad = 0;
      for (const g of GAMES) { const { error } = await sb.rpc('admin_game_lock_set', { p_game: g.key, p_on: on }); if (error) bad++; }
      m.textContent = (on ? '🔒 모든 게임을 잠갔어요' : '🔓 모든 게임을 풀었어요') + (bad ? ' (실패 ' + bad + '개)' : ''); return true;
    }
    if (cmd === 'mutelist') {
      const { data, error } = await sb.rpc('admin_mute_list');
      if (error) { m.textContent = '목록을 불러오지 못했어요: ' + error.message; return false; }
      const rows = data || [];
      const left = u => { const mins = Math.max(0, Math.ceil((new Date(u) - Date.now()) / 60000)); return mins >= 60 ? Math.floor(mins / 60) + '시간 ' + (mins % 60) + '분' : mins + '분'; };
      showAdminPanel('🔇 채팅 막힌 사람 ' + rows.length + '명', rows.length ? rows.map(r => (r.r_name || '이름 없음') + '  ·  남은 ' + left(r.r_until)).join('\n') : '지금 채팅이 막힌 사람이 없어요');
      m.textContent = ''; return false;
    }
    if (cmd === 'unmuteall') {
      const { data, error } = await sb.rpc('admin_mute_list');
      if (error) { m.textContent = '목록을 불러오지 못했어요: ' + error.message; return false; }
      const rows = data || [];
      for (const r of rows) await sb.rpc('admin_chat_mute', { p_user: r.r_user, p_minutes: 0 });
      m.textContent = rows.length ? '🔊 채팅 막기 ' + rows.length + '명을 모두 풀었어요' : '풀 채팅 막기가 없어요'; return true;
    }
    if (cmd === 'whois') {
      if (!need(arg, '사용법: /whois 이름')) return false;
      const key = arg.trim().toLowerCase();
      const { data, error } = await sb.rpc('admin_online_list');
      if (error) { m.textContent = '접속 목록을 불러오지 못했어요'; return false; }
      const row = (data || []).find(r => String(r.r_name || '').toLowerCase() === key || String(r.r_username || '').toLowerCase() === key);
      if (!row) { m.textContent = arg + '님은 지금 접속 중이 아니에요'; return false; }
      const gm = row.r_game ? (GAMES.find(x => x.key === row.r_game) || { title: row.r_game }).title : '로비';
      showAdminPanel('🔎 ' + (row.r_name || row.r_username), '지금 위치  ' + gm);
      m.textContent = ''; return false;
    }
    if (cmd === 'dice') {
      const n = Math.floor(Number(arg));
      if (!need(Number.isFinite(n) && n >= 2 && n <= 999, '사용법: /dice 최대숫자 (2~999, 예: /dice 30)')) return false;
      const pick = 1 + Math.floor(Math.random() * n);
      sendFx('notice', { text: '🎲 추첨 결과 ' + pick + ' (1~' + n + ')' });
      m.textContent = '🎲 ' + pick + ' 을(를) 뽑아 전체에 알렸어요'; return true;
    }
    if (cmd === 'vote') {
      const parts = arg.split('|').map(x => x.trim()).filter(Boolean);
      const q = parts[0], opts = parts.slice(1, 6);
      if (!need(q && opts.length >= 2, '사용법: /vote 질문 | 선택1 | 선택2  (선택지 2~5개, 10분 동안)')) return false;
      scEnsure();
      const { data: id, error } = await sb.rpc('poll_create', { p_question: q.slice(0, 120), p_options: opts, p_minutes: 10 });
      if (error) { m.textContent = '만들지 못했어요: ' + error.message; return false; }
      if (scChan) scChan.send({ type: 'broadcast', event: 'poll', payload: { id } });
      pollDismissed = null; await pollLoad();
      m.textContent = '📊 10분짜리 투표를 시작했어요'; return true;
    }
    if (cmd === 'quiet') {
      const n = Math.floor(Number(arg));
      if (!need(Number.isFinite(n) && n >= 1 && n <= 180, '사용법: /quiet 분 (1~180, 예: /quiet 5)')) return false;
      const { error } = await sb.rpc('class_lock_set', { p_on: true, p_msg: '쉬는 시간 ' + n + '분 — 잠시 기다려 주세요' });
      if (error) { m.textContent = '바꾸지 못했어요: ' + error.message; return false; }
      scEnsure();
      const until = Date.now() + n * 60000;
      sigSend(scChan, 'timer', { until });
      showClassTimer(until);
      setTimeout(() => sb.rpc('class_lock_set', { p_on: false, p_msg: '' }), n * 60000);
      m.textContent = '☕ ' + n + '분 쉬는 시간을 시작했어요. 잠금은 이 화면이 열려 있으면 시간이 지나 자동으로 풀려요 (아니면 /classlock off)'; return true;
    }
    if (cmd === 'reset') { return runAdminCmd('/kick ' + arg, m, done); }
    if (cmd === 'event') {
      const [kind, sub] = arg.split(/\s+/);
      if (kind === 'abuse') { sendFx('abuse', { text: '이가 ADMIN ABUSE를 시작했습니다' }); m.textContent = '⚔️ 관리자 이벤트를 보냈어요'; return true; }
      if (kind === 'chaos') { sendFx('chaos', { text: '이가 하늘에 혼돈을 퍼트리고 있습니다' }); m.textContent = '🌀 혼돈 이벤트를 보냈어요'; return true; }
      if (kind === 'luck') {
        const b = LUCK_BUFFS.find(x => x.id === (sub || 'both'));
        if (!b) { m.textContent = '사용법: /event luck hatch | rare | both'; return false; }
        sendFx('luck', { buff: b.id, label: b.label, minutes: 5, until: Date.now() + 5 * 60000 });
        m.textContent = '🍀 행운의 알 (' + b.label + ')을 보냈어요'; return true;
      }
      m.textContent = '사용법: /event abuse | chaos | luck [hatch|rare|both]'; return false;
    }
    m.textContent = '알 수 없는 명령어예요. /help 를 입력해 보세요'; return false;
  }
  async function adminGo(name, m, done) {
    const { data, error } = await sb.rpc('admin_online_list');
    if (error) return (m.textContent = '접속 목록을 불러오지 못했어요');
    const key = name.trim().toLowerCase();
    const row = (data || []).find(r => String(r.r_username || '').toLowerCase() === key || String(r.r_name || '') === name.trim());
    if (!row) return (m.textContent = name.trim() + '님은 지금 접속 중이 아니에요');
    if (!row.r_game) return (m.textContent = name.trim() + '님은 지금 게임 밖(로비)에 있어요');
    const g = GAMES.find(x => x.key === row.r_game);
    if (!g) return (m.textContent = '게임을 찾지 못했어요');
    const rm = String(row.r_room || '').split('~')[0];
    if (curGame) leaveGame();
    done && done();
    pendingRoom = rm;
    launch(g, (g.key === 'egg' || g.key === 'speeddraw' || rm.indexOf('PS-') === 0) ? rm : undefined);
    return true;
  }

  /* ---------- 로비 상단 공지 줄 ---------- */
  async function loadLobbyNotice() {
    if (!sb || !user) return;
    const { data } = await sb.rpc('lobby_notice_get');
    let box = document.getElementById('lobby-notice');
    const text = typeof data === 'string' ? data : '';
    if (!text) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement('div'); box.id = 'lobby-notice'; box.style.cssText = 'margin:6px 12px;padding:10px 12px;border-radius:12px;background:#facc1526;border:1px solid #facc1566;font-weight:800;font-size:14px'; const lb = $('lobby'); lb && lb.prepend(box); }
    box.textContent = '📣 ' + text;
  }

  /* ---------- 선생님 대시보드 (관리자만) ---------- */
  async function openDashboard() {
    if (!isAdmin() || !sb) return;
    const old = document.getElementById('dash'); if (old) old.remove();
    const box = document.createElement('div'); box.id = 'dash';
    box.style.cssText = 'position:fixed;inset:0;background:#0009;display:flex;align-items:center;justify-content:center;z-index:100003;padding:10px';
    box.innerHTML = '<div style="background:#1e2340;border:1px solid #3a4270;border-radius:18px;padding:16px;width:min(820px,96vw);max-height:92vh;display:flex;flex-direction:column;gap:10px;color:#fff;box-sizing:border-box">'
      + '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px">📊 선생님 대시보드</b><button class="ghost" id="db-x">닫기</button></div>'
      + '<div style="display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px"><button class="btn" data-tab="home">📈 한눈에</button><button class="btn" data-tab="on">🟢 접속 중</button><button class="btn" data-tab="stu">👥 학생별 기록</button><button class="btn" data-tab="ann">📣 공지·채팅</button><button class="btn" data-tab="tool">🛠️ 관리 도구</button><button class="btn" id="db-rep" style="background:#0f172a;border:1px solid #3a4270">🚩 신고함</button><button class="btn" id="db-health" style="background:#0f172a;border:1px solid #3a4270">🛡 이상 기록</button></div>'
      + '<div id="db-body" style="overflow:auto;flex:1;min-height:280px;font-size:14px"></div></div>';
    hostEl().appendChild(box);
    box.querySelector('#db-rep').onclick = () => { const b = $('btn-reports'); if (b) b.click(); };
    box.querySelector('#db-health').onclick = () => { const b = $('btn-health'); if (b) b.click(); };
    const body = box.querySelector('#db-body');
    const gname = k => { const g = GAMES.find(x => x.key === k); return g ? g.title : (k || '로비'); };
    const when = t => t ? new Date(t).toLocaleString(loc(), { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '없음';
    const card = (t, v) => '<div style="flex:1;min-width:120px;background:#0f172a;border-radius:12px;padding:12px;text-align:center"><div style="opacity:.75;font-size:12px">' + t + '</div><div style="font-weight:900;font-size:24px">' + v + '</div></div>';
    const sec = t => { const h = document.createElement('div'); h.style.cssText = 'font-weight:900;margin:12px 0 6px'; h.textContent = t; return h; };
    const bars = (items, label, val, suffix) => { const max = Math.max(1, ...items.map(val)); return items.map(it => { const v = val(it), pct = Math.round(v / max * 100); const d = document.createElement('div'); d.style.cssText = 'display:flex;align-items:center;gap:8px;margin:5px 0'; d.innerHTML = '<span style="width:150px;flex:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + escRl(label(it)) + '</span><span style="flex:1;background:#0f172a;border-radius:6px;overflow:hidden;height:16px"><i style="display:block;height:100%;width:' + pct + '%;background:linear-gradient(90deg,#6d5efc,#38bdf8)"></i></span><b style="width:70px;text-align:right">' + v + (suffix || '') + '</b>'; return d; }); };
    const row = html => { const d = document.createElement('div'); d.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;background:#0f172a;border-radius:10px;padding:8px 10px;margin:4px 0;flex-wrap:wrap'; d.innerHTML = html; return d; };
    const btn = (label, cls, fn) => { const b = document.createElement('button'); b.className = cls; b.textContent = label; b.onclick = fn; return b; };
    const showTab = async tab => {
      const my = box._seq = (box._seq || 0) + 1;
      box.querySelectorAll('[data-tab]').forEach(b => { const on = b.dataset.tab === tab; b.style.background = on ? '#6d5efc' : '#0f172a'; b.style.color = on ? '#fff' : '#cbd5e1'; b.style.border = on ? '1px solid #c4b5fd' : '1px solid #3a4270'; b.style.fontWeight = on ? '900' : '600'; });
      body.innerHTML = '<div style="opacity:.7">불러오는 중…</div>';
      if (tab === 'home') {
        const [on, stu, gs, dy] = await Promise.all([sb.rpc('admin_online_list'), sb.rpc('admin_student_activity'), sb.rpc('admin_game_stats'), sb.rpc('admin_daily_plays')]);
        if (box._seq !== my) return;
        body.innerHTML = '';
        const onList = on.data || [], students = stu.data || [], games = gs.data || [], days = dy.data || [];
        const total = games.reduce((a, g) => a + Number(g.r_total || 0), 0), week = days.reduce((a, d) => a + Number(d.r_count || 0), 0);
        const cards = document.createElement('div'); cards.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap'; cards.innerHTML = card('지금 접속', onList.length + '명') + card('전체 학생', students.length + '명') + card('최근 7일 플레이', week + '회') + card('누적 플레이', total + '회');
        body.append(cards);
        body.append(sec('🔥 인기 게임 (최근 7일 플레이 수)'));
        const top = games.slice().sort((a, b) => Number(b.r_week) - Number(a.r_week)).slice(0, 10);
        if (!top.length) body.insertAdjacentHTML('beforeend', '<div style="opacity:.7">아직 기록이 없어요 (오늘 배포 이후부터 쌓여요)</div>');
        bars(top, g => gname(g.r_game), g => Number(g.r_week), '회').forEach(e => body.append(e));
        body.append(sec('📅 최근 7일 일별 플레이'));
        if (!days.length) body.insertAdjacentHTML('beforeend', '<div style="opacity:.7">아직 기록이 없어요</div>');
        const dayMap = {}; days.forEach(d => { dayMap[String(d.r_day).slice(0, 10)] = Number(d.r_count || 0); });
        const week7 = [];
        for (let i = 6; i >= 0; i--) { const dt = new Date(); dt.setDate(dt.getDate() - i); const k = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); week7.push({ r_day: k, r_count: dayMap[k] || 0 }); }
        bars(week7, d => String(d.r_day).slice(5).replace('-', '/'), d => Number(d.r_count), '회').forEach(e => body.append(e));
      } else if (tab === 'on') {
        const { data, error } = await sb.rpc('admin_online_list');
        if (box._seq !== my) return;
        if (error) { body.textContent = '불러오지 못했어요: ' + error.message; return; }
        const list = data || [];
        body.innerHTML = ''; body.append(sec('지금 접속 중 ' + list.length + '명 (2분 안에 신호가 온 학생)'));
        if (!list.length) { body.insertAdjacentHTML('beforeend', '<div style="opacity:.7">아직 아무도 없어요</div>'); body.append(btn('🔄 새로고침', 'btn', () => showTab('on'))); }
        list.forEach(r => body.append(row('<span><b>' + escRl(r.r_name) + '</b> <span style="opacity:.7">' + escRl(r.r_username || '') + '</span></span><span>' + escRl(gname(r.r_game)) + '</span>')));
      } else if (tab === 'stu') {
        const [st, sg] = await Promise.all([sb.rpc('admin_student_activity'), sb.rpc('admin_student_games')]);
        if (st.error) { body.textContent = '불러오지 못했어요: ' + st.error.message; return; }
        const byUser = {};
        (sg.data || []).forEach(x => { (byUser[x.r_user] = byUser[x.r_user] || []).push(x); });
        body.innerHTML = '';
        const all = (st.data || []);
        const students = all.filter(r => !isAdminName(r.r_username || ''));
        body.append(sec('학생 ' + students.length + '명 · 마지막 접속과 게임별 참여 횟수'));
        const csvBtn = document.createElement('button'); csvBtn.className = 'btn'; csvBtn.textContent = '⬇️ 학생별 기록 CSV 받기'; csvBtn.style.margin = '4px 0 8px';
        csvBtn.onclick = () => downloadStudentCsv(students, byUser);
        body.append(csvBtn);
        const q = document.createElement('input'); q.placeholder = '이름 또는 아이디 검색'; q.style.cssText = 'width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid #3a4270;background:#0f172a;color:#fff;margin-bottom:6px';
        body.append(q);
        const listBox = document.createElement('div'); body.append(listBox);
        const draw = () => {
          const kw = q.value.trim().toLowerCase();
          const shown = all.filter(r => {
            if (!kw) return true;
            return ((r.r_name || '') + ' ' + (r.r_username || '')).toLowerCase().includes(kw);
          });
          listBox.innerHTML = '';
          if (!shown.length) { const e = document.createElement('div'); e.style.cssText = 'opacity:.7;padding:10px'; e.textContent = '검색 결과가 없어요.'; listBox.append(e); }
          shown.forEach(r => {
            const isA = isAdminName(r.r_username || '');
            const name = r.r_name || r.r_username || '';
            const sameId = !r.r_username || r.r_username === name;
            const nameHtml = '<b>' + escRl(name) + '</b>' + (isA ? ADMIN_CHECK_HTML() : '') + (isA ? ' <span style="background:#7c3aed;border-radius:6px;padding:1px 6px;font-size:11px;font-weight:800">관리자</span>' : '') + (sameId ? '' : ' <span style="opacity:.7">' + escRl(r.r_username) + '</span>');
            const chips = (byUser[r.r_user] || []).sort((x, y) => Number(y.r_count) - Number(x.r_count)).map(x => '<span style="background:#1e293b;border-radius:999px;padding:2px 8px;margin:2px;display:inline-block;font-size:12px">' + escRl(gname(x.r_game)) + ' ' + Number(x.r_count) + '회</span>').join('') || '<span style="opacity:.6;font-size:12px">아직 플레이 기록 없음</span>';
            listBox.append(row('<div style="flex:1;min-width:220px">' + nameHtml + '<div style="font-size:12px;opacity:.85;margin-top:2px">마지막 접속 ' + when(r.r_signin) + ' · 마지막 게임 ' + when(r.r_last_play) + '</div><div style="margin-top:4px">' + chips + '</div></div>'));
          });
        };
        q.oninput = draw; draw();
      } else if (tab === 'ann') {
        body.innerHTML = '';
        body.append(sec('로비 상단 공지 (학생 로비 맨 위에 보여요)'));
        const inp = document.createElement('input'); inp.maxLength = 120; inp.placeholder = '예: 오늘 보물찾기 대회가 있어요!'; inp.style.cssText = 'width:100%;padding:10px;border-radius:10px;border:0;background:#1e293b;color:#fff;font-size:15px;box-sizing:border-box';
        const { data: cur } = await sb.rpc('lobby_notice_get'); inp.value = typeof cur === 'string' ? cur : '';
        const br = document.createElement('div'); br.style.cssText = 'display:flex;gap:8px;margin:6px 0';
        br.append(btn('저장', 'btn g', async () => { const { error } = await sb.rpc('admin_lobby_notice_set', { p_body: inp.value }); toast(error ? '저장하지 못했어요' : '로비 공지를 바꿨어요'); loadLobbyNotice(); }),
                  btn('공지 지우기', 'btn x', async () => { inp.value = ''; const { error } = await sb.rpc('admin_lobby_notice_set', { p_body: '' }); toast(error ? '지우지 못했어요' : '로비 공지를 지웠어요'); loadLobbyNotice(); }));
        body.append(inp, br);
        const cs = await sb.rpc('chat_state'); const st = Array.isArray(cs.data) ? cs.data[0] : cs.data; const on2 = !(st && st.enabled === false);
        body.append(sec('서버 채팅 · ' + (on2 ? '🟢 켜짐' : '⚪ 꺼짐')));
        const chatBtn = btn(on2 ? '🔇 서버 채팅 끄기' : '💬 서버 채팅 켜기', on2 ? 'btn' : 'btn g', async () => { const { error } = await sb.rpc('admin_chat_set', { p_on: !on2 }); toast(error ? '바꾸지 못했어요' : (on2 ? '채팅을 껐어요' : '채팅을 켰어요')); showTab('ann'); });
        if (on2) chatBtn.style.cssText = 'background:#f59e0b;color:#111;font-weight:800';
        body.append(chatBtn);
        body.append(sec('채팅 신고 (처리 대기)'));
        const rp = await sb.rpc('report_list', { p_status: 'open' });
        const reps = (rp.data || []).filter(r => r.kind === 'chat');
        if (!reps.length) body.insertAdjacentHTML('beforeend', '<div style="opacity:.7">신고가 없어요</div>');
        reps.forEach(r => {
          const d = row('<span style="flex:1"><b>' + escRl(r.target_name || '학생') + '</b>: ' + escRl(r.detail || '') + ' <span style="opacity:.7;font-size:12px">(신고자 ' + escRl(r.reporter_name || '') + ' · ' + when(r.created_at) + ')</span></span>');
          const g = document.createElement('div'); g.style.cssText = 'display:flex;gap:6px';
          g.append(btn('처리함', 'btn r', async () => { await sb.rpc('report_resolve', { p_id: r.id, p_status: 'done', p_note: '' }); showTab('ann'); }),
                   btn('문제 없음', 'btn x', async () => { await sb.rpc('report_resolve', { p_id: r.id, p_status: 'dismissed', p_note: '' }); showTab('ann'); }));
          d.append(g); body.append(d);
        });
      } else {
        body.innerHTML = ''; body.append(sec('기존 관리 도구 (눌러서 바로 열어요)'));
        const tools = [['🔒 수업 잠금', 'btn-lock'], ['🔓 수업 잠금 풀기', 'btn-unlock'], ['📣 전체 공지 보내기', 'btn-notice'], ['📊 공지 읽음 현황', 'btn-notice-stat'], ['🚫 계정 밴', 'btn-ban'], ['🎁 루비 지급', 'btn-grant'], ['🔁 계정 전환', 'btn-switch'], ['🔄 전체 새로고침', 'btn-reload-all']];
        const grid = document.createElement('div'); grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px';
        tools.forEach(([label, id]) => grid.append(btn(label, 'btn', () => { box.remove(); const t = $(id); if (t) t.click(); })));
        body.append(grid);
        body.append(sec('🔒 게임 잠금 (잠그면 학생은 그 게임을 못 해요)'));
        const lk = await sb.rpc('admin_game_lock_list');
        const locked = {}; (lk.data || []).forEach(r => { locked[r.r_game] = !!r.r_locked; });
        const lq = document.createElement('input'); lq.placeholder = '게임 이름 검색'; lq.style.cssText = 'width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid #3a4270;background:#0f172a;color:#fff;margin:4px 0 8px';
        const lg = document.createElement('div'); lg.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px';
        const drawLocks = () => {
          const kw = lq.value.trim().toLowerCase(); lg.innerHTML = '';
          GAMES.filter(g => !kw || g.title.toLowerCase().includes(kw)).forEach(g => {
            const on = !!locked[g.key];
            const b = btn((g.title) , on ? 'btn r' : 'btn', async () => {
              const { error } = await sb.rpc('admin_game_lock_set', { p_game: g.key, p_on: !on });
              if (error) { toast('바꾸지 못했어요: ' + error.message); return; }
              toast(!on ? g.title + ' 잠갔어요' : g.title + ' 열었어요');
              await loadGameLocks(); showTab('tool');
            });
            b.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;text-align:left;font-size:13px';
            const tag = document.createElement('span'); tag.textContent = on ? '잠김' : '열림';
            tag.style.cssText = 'font-size:11px;font-weight:800;border-radius:6px;padding:2px 6px;background:' + (on ? '#7f1d1d' : '#14532d') + ';color:#fff';
            b.textContent = ''; b.append(document.createTextNode(g.title + ' ')); b.append(tag);
            lg.append(b);
          });
          if (!lg.children.length) lg.innerHTML = '<div style="opacity:.7">검색 결과가 없어요.</div>';
        };
        lq.oninput = drawLocks; body.append(lq); body.append(lg); drawLocks();
      }
    };
    box.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => showTab(b.dataset.tab); });
    box.querySelector('#db-x').onclick = () => box.remove();
    box.onclick = e => { if (e.target === box) box.remove(); };
    showTab('home');
  }
  function leaveGame() {
    const fr = $('game-frame');
    try { fr.contentWindow.postMessage({ type: 'sablox-flush' }, '*'); } catch (e) { /* ignore */ }
    stopPresence();
    setTimeout(() => { fr.src = 'about:blank'; curGame = null; }, 700);
    exitFullscreen();
    enterLobby();
  }

  /* ---------- 로그인 · 가입 ---------- */
  function showAuth(which) {
    window.SABLOX_AUTH_SHOWN = true;
    clearFieldErrs();
    $('login-form').classList.toggle('hidden', which !== 'login');
    $('signup-form').classList.toggle('hidden', which !== 'signup');
    show('auth');
  }
  async function signUp() {
    const u = $('su-user').value.trim(), pw = $('su-pass').value, dn = $('su-display').value.trim() || u;
    if (!validUser(u)) return fieldErr('su-user', '아이디는 한글·영문·숫자 2~16자로 입력하세요.');
    if (pw.length < 6) return fieldErr('su-pass', '비밀번호는 6자 이상이어야 해요.');
    if (pw !== $('su-pass2').value) return fieldErr('su-pass2', '비밀번호 확인이 달라요.');
    if (!$('su-terms').checked) return fieldErr('su-terms', '이용약관과 개인정보 처리방침에 동의해 주세요.');
    clearFieldErrs(); msg('su-msg', '계정을 만드는 중...');
    const r = await fetch('/api/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: u, password: pw, display: dn }) });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) return msg('su-msg', body.error || '가입에 실패했어요.');
    const { error } = await sb.auth.signInWithPassword({ email: emailOf(u), password: pw });
    if (error) { $('lg-user').value = u; showAuth('login'); return msg('lg-msg', '가입됐어요! 로그인해 주세요.'); }
    try { await sb.rpc('accept_terms', { p_ver: 1 }); } catch (e) { /* 로비에서 다시 물어봐요 */ }
    await start();
  }
  async function logIn() {
    const u = $('lg-user').value.trim(), pw = $('lg-pass').value;
    if (!validUser(u)) return fieldErr('lg-user', '아이디를 확인하세요.');
    clearFieldErrs(); msg('lg-msg', '');
    try { localStorage.setItem('sablox_auto', $('lg-keep') && !$('lg-keep').checked ? '0' : '1'); } catch (e) { /* 무시 */ }
    const { error } = await sb.auth.signInWithPassword({ email: emailOf(u), password: pw });
    if (error && !/Failed to fetch|NetworkError|network/i.test(error.message || '')) { try { sb.rpc('login_fail_note', { p_username: u }).then(() => {}, () => {}); } catch (e) { /* 무시 */ } }
    if (error) return msg('lg-msg', /Failed to fetch|NetworkError|network/i.test(error.message || '') ? '인터넷 연결을 확인해 주세요.' : '아이디 또는 비밀번호가 맞지 않아요.');
    await start();
  }
  /* ---------- 셧다운제: 한국시간 12:25 전에는 관리자만 이용 (서버 시간 기준, 기기 시계 무관) ---------- */
  let sdOff = 0, sdUntil = 0, sdLocked = false, sdTimer = null, sdBan = null, sdEnd = '12:25', sdRev = null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function sdOverlay() {
    let o = $('shutdown');
    if (o) return o;
    o = document.createElement('div'); o.id = 'shutdown';
    o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0b0f1e;color:#fff;display:none;place-items:center;text-align:center;font-family:system-ui,sans-serif;padding:24px';
    o.innerHTML = '<div><div id="sd-ic" style="font-size:64px"></div><h1 id="sd-h" style="margin:8px 0"></h1><p id="sd-p" style="opacity:.85;line-height:1.6"></p><p id="sd-left" style="font-size:26px;font-weight:800;margin:14px 0"></p><button id="sd-out" style="padding:12px 22px;border:0;border-radius:12px;background:#1f2a52;color:#fff;font-size:16px">로그아웃</button></div>';
    document.body.appendChild(o);
    o.querySelector('#sd-out').onclick = async () => { try { await sb.auth.signOut(); } catch (e) { /* 무시 */ } location.reload(); };
    return o;
  }
  const fmtLeft = ms => { const s = Math.ceil(Math.max(0, ms) / 1000); return Math.floor(s / 3600) + '시간 ' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + '분 ' + String(s % 60).padStart(2, '0') + '초'; };
  function sdTick() {
    const o = sdOverlay(); if (!sdLocked && !sdBan) { o.style.display = 'none'; return; }
    o.style.display = 'grid';
    const now = Date.now() + sdOff, q = id => o.querySelector(id);
    if (sdBan) {
      q('#sd-ic').textContent = '🚫'; q('#sd-h').textContent = '이용이 정지된 계정이에요';
      q('#sd-p').innerHTML = '사유: ' + (esc(sdBan.reason) || '없음') + '<br>' + (sdBan.until ? '해제: ' + new Date(sdBan.until).toLocaleString('ko-KR') : '기간: 영구');
      q('#sd-left').textContent = sdBan.until ? '남은 시간 ' + fmtLeft(sdBan.until - now) : '';
      if (sdBan.until && sdBan.until <= now) sdCheck();
    } else {
      q('#sd-ic').textContent = '🌙'; q('#sd-h').textContent = '지금은 FloxLand 이용 시간이 아니에요';
      q('#sd-p').textContent = '한국 시간 ' + sdEnd + '부터 이용할 수 있어요.';
      q('#sd-left').textContent = '남은 시간 ' + fmtLeft(sdUntil - now);
      if (sdUntil <= now) sdCheck();
    }
  }
  async function sdCheck() {
    if (!sb || !user) return;
    try {
      const { data, error } = await sb.rpc('sablox_shutdown');
      if (error || !data) return;
      sdOff = Number(data.now) - Date.now(); sdUntil = Number(data.until); if (data.end) sdEnd = data.end;
      if (data.rev != null) { if (sdRev === null) sdRev = Number(data.rev); else if (Number(data.rev) !== sdRev) { sdRev = Number(data.rev); location.reload(); return; } } // 관리자가 '전체 새로고침'을 누르면 모두 새로고침
      const was = sdLocked || !!sdBan;
      sdLocked = !!data.locked && !isAdmin();
      sdBan = data.ban && !isAdmin() ? { until: data.ban.until == null ? null : Number(data.ban.until), reason: data.ban.reason || '' } : null;
      if ((sdLocked || sdBan) && !was) { try { if (curGame) leaveGame(); } catch (e) { /* 무시 */ } }
      sdTick();
    } catch (e) { /* 네트워크 오류는 다음 확인 때 다시 */ }
  }
  function sdStart() {
    clearInterval(sdTimer); sdCheck();
    let n = 0; sdTimer = setInterval(() => { sdTick(); if (++n % 5 === 0) sdCheck(); }, 1000); // 5초마다 서버 확인 → 밴되면 바로 쫓겨남
  }
  /* ---------- 계정 밴 (관리자) ---------- */
  /* 앱 안 브라우저에서 confirm()이 막혀도 동작하도록 화면 안 확인창 사용 */
  function ask(text) {
    return new Promise(res => {
      const o = document.createElement('div');
      o.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.65);display:grid;place-items:center;padding:20px';
      o.innerHTML = '<div style="background:#1e2340;border:1px solid #3a4270;border-radius:16px;padding:20px;width:min(360px,92vw);color:#fff;display:grid;gap:14px"><div style="white-space:pre-line;line-height:1.5">' + esc(text) + '</div><div style="display:flex;gap:8px"><button type="button" data-y style="flex:1;padding:12px;border:0;border-radius:10px;background:#6d5efc;color:#fff;font-weight:700">확인</button><button type="button" data-n style="flex:1;padding:12px;border:0;border-radius:10px;background:#2a3158;color:#fff">취소</button></div></div>';
      o.querySelector('[data-y]').onclick = () => { o.remove(); res(true); };
      o.querySelector('[data-n]').onclick = () => { o.remove(); res(false); };
      document.body.appendChild(o);
    });
  }
  let abUsers = [];
  const abFmt = u => (u.banned ? '🚫 ' : '') + (u.display_name || u.username) + ' (' + u.username + ')' + (u.banned ? (u.until ? ' · ~' + new Date(u.until).toLocaleString(loc(), { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ' · 영구') : '');
  function abFill() {
    const q = $('ab-find').value.trim().toLowerCase(), sel = $('ab-user'), cur = sel.value;
    sel.innerHTML = '';
    abUsers.filter(u => u.username !== (profile && profile.username) && (!q || (u.username || '').toLowerCase().includes(q) || (u.display_name || '').toLowerCase().includes(q))).forEach(u => {
      const o = document.createElement('option'); o.value = u.id; o.textContent = abFmt(u); sel.appendChild(o);
    });
    if (cur) sel.value = cur;
  }
  async function abLoad() {
    const { data, error } = await sb.rpc('acct_list');
    if (error) return msg('ab-msg', '목록 실패: ' + error.message);
    abUsers = data || []; abFill();
  }
  function abSel() { const id = $('ab-user').value; const u = abUsers.find(x => x.id === id); if (!u) msg('ab-msg', '목록에서 계정을 골라 주세요.'); return u; }
  async function wipeArtFiles(uid) { for (const bk of ['speeddraw-art', 'contest-art']) { try { const l = await sb.storage.from(bk).list(uid, { limit: 1000 }); if (l.data && l.data.length) await sb.storage.from(bk).remove(l.data.map(x => uid + '/' + x.name)); } catch (x) { /* 무시 */ } } }
  function bindAcctBan() {
    $('btn-ban').onclick = () => { $('ban-box').style.display = 'flex'; msg('ab-msg', '불러오는 중...'); abLoad().then(() => { if (!$('ab-msg').textContent.startsWith('목록')) msg('ab-msg', ''); }); };
    const sdFill = async () => { const { data } = await sb.rpc('shutdown_get'); if (!data) return; $('sd-on').checked = !!data.enabled; const f = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); $('sd-s').value = f(data.start_min); $('sd-e').value = f(data.end_min); };
    $('btn-ban').addEventListener('click', sdFill);
    $('sd-save').onclick = async () => {
      const p = v => { const m = /^(\d{1,2}):(\d{2})$/.exec(v || ''); return m ? (+m[1]) * 60 + (+m[2]) : -1; }, s = p($('sd-s').value), e = p($('sd-e').value);
      if (s < 0 || e < 0 || s > 1439 || e > 1439) return msg('ab-msg', '시간을 확인해 주세요.');
      const r = await sb.rpc('shutdown_set', { p_enabled: $('sd-on').checked, p_start: s, p_end: e });
      msg('ab-msg', r.error ? '저장 실패: ' + r.error.message : '셧다운 설정을 저장했어요. (학생들은 5초 안에 반영)'); sdCheck();
    };
    $('btn-reload-all').onclick = async () => {
      if (!(await ask('접속 중인 모든 사용자의 화면을 새로고침할까요?\n(게임 중이던 학생도 5초 안에 새로고침돼요)'))) return;
      const r = await sb.rpc('force_reload');
      if (r.error) return alert('실패: ' + r.error.message);
      sdRev = Number(r.data); const tt = document.createElement('div'); tt.textContent = '🔄 전체 새로고침을 보냈어요 (내 화면도 곧 새로고침돼요)'; tt.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);background:#6d5efc;color:#fff;padding:12px 18px;border-radius:12px;z-index:100001;font-weight:700'; document.body.appendChild(tt); setTimeout(() => location.reload(), 1200);
    };
    $('ab-close').onclick = () => { $('ban-box').style.display = 'none'; };
    $('ab-find').oninput = abFill;
    $('ab-do').onclick = async () => {
      const u = abSel(); if (!u) return;
      const reason = $('ab-reason').value.trim(), mins = Number($('ab-min').value), wipe = $('ab-wipe').checked;
      if (!reason) return msg('ab-msg', '사유를 적어 주세요.');
      if (!(await ask(u.display_name + ' 계정을 ' + ($('ab-min').selectedOptions[0].textContent) + ' 밴할까요?' + (wipe ? '\n\n⚠️ 이 계정의 게임 저장·순위·아이템·아바타·루비가 영구 삭제돼요. 되돌릴 수 없어요.' : '')))) return;
      msg('ab-msg', '처리 중...');
      let r = await sb.rpc('acct_ban', { p_user: u.id, p_minutes: mins, p_reason: reason, p_name: u.display_name || u.username });
      if (r.error) return msg('ab-msg', '밴 실패: ' + r.error.message);
      if (wipe) { r = await sb.rpc('acct_wipe', { p_user: u.id }); await wipeArtFiles(u.id); if (r.error) return msg('ab-msg', '밴은 됐지만 데이터 삭제 실패: ' + r.error.message); }
      msg('ab-msg', u.display_name + ' 밴 완료 — 최대 5초 안에 접속이 끊겨요.' + (wipe ? ' (데이터도 삭제됨)' : '')); abLoad();
    };
    $('ab-un').onclick = async () => {
      const u = abSel(); if (!u) return;
      const r = await sb.rpc('acct_unban', { p_user: u.id });
      if (r.error) return msg('ab-msg', '해제 실패: ' + r.error.message);
      msg('ab-msg', u.display_name + ' 밴을 풀었어요.'); abLoad();
    };
    $('ab-wipe-only').onclick = async () => {
      const u = abSel(); if (!u) return;
      if (!(await ask(u.display_name + ' 계정의 게임 저장·순위·아이템·아바타·루비를 영구 삭제할까요?\n되돌릴 수 없어요. (계정과 친구 목록은 유지)'))) return;
      const r = await sb.rpc('acct_wipe', { p_user: u.id }); if (!r.error) await wipeArtFiles(u.id);
      msg('ab-msg', r.error ? '삭제 실패: ' + r.error.message : u.display_name + ' 데이터를 삭제했어요.');
    };
  }
  async function start() {
    if (!(await loadMe())) { showAuth('login'); if (sessionExpired) msg('lg-msg', '세션이 만료되었습니다. 다시 로그인해 주세요.'); return; }
    if (!profile) { showAuth('login'); return msg('lg-msg', '프로필을 불러오지 못했어요. 잠시 후 다시 시도하세요.'); }
    await enterLobby();
    sdStart();
    try { window.SABLOX_LIVE && window.SABLOX_LIVE.onLobby(); } catch (e) { /* 무시 */ }
    try { const S = window.SABLOX_SOCIAL; if (S) { S.mountDetail(); S.mountFriends(); S.start(); } } catch (e) { /* 무시 */ }
  }

  /* ---------- 아바타 꾸미기 ---------- */
  const BAK = 'sablox_admin_bak';
  const hasBak = () => { try { return !!localStorage.getItem(BAK); } catch (e) { return false; } };
  let owned = new Set();
  const sdToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const has = (k, d) => !AV.CATS.find(c => c.key === k).designs[d].price || owned.has(k + '.' + d) || isAdmin();
  const lockedNow = () => AV.KEYS.filter(k => { const c = AV.parse(avatar[k]); return c && !has(k, c.d); });
  const setRobux = () => { $('robux').textContent = isAdmin() ? '∞' : ((profile && profile.robux) || 0).toLocaleString('ko-KR'); const e = $('av-robux'); if (e) e.textContent = $('robux').textContent; };
  async function buyItem(k, d) {
    const cat = AV.CATS.find(c => c.key === k), des = cat.designs[d];
    if (!isAdmin() && !confirm(`${des.name} (${AV.TIER_NAME[des.tier]}) 을(를) ♦ ${des.price.toLocaleString('ko-KR')} 에 구매할까요?`)) return;
    const { data, error } = await sb.rpc('buy_item', { p_item: k + '.' + d });
    if (error) { msg('avatar-msg', /not enough/.test(error.message) ? '루비가 부족해요.' : '구매 실패: ' + error.message); return; }
    profile.robux = data; owned.add(k + '.' + d); setRobux();
    msg('avatar-msg', `${des.name} 구매 완료! 이제 입을 수 있어요.`); renderPanel();
  }
  async function claimDaily() {
    const { data, error } = await sb.rpc('claim_daily');
    if (error) return;
    if (data >= 0) { profile.robux = data; setRobux(); const m = $('daily-msg'); if (m) m.textContent = '출석 보너스 +♦ 50!'; }
  }
  let tab = 'hat';
  const colorPick = {};
  let pv = null; // 3D 미리보기

  function setItem(k, d, c) { avatar[k] = AV.idOf(k, d, c); colorPick[k] = c; renderPanel(); refreshPreview(); }
  function clearItem(k) { avatar[k] = null; renderPanel(); refreshPreview(); }

  function renderAvatarUI() {
    $('av-count').textContent = `아이템 ${AV.total().toLocaleString('ko-KR')}개`;
    if ($('av-bg')) $('av-bg').value = avatar.bg || '#1e2340';
    if ($('av-size')) $('av-size').value = String(avatar.size || 1);
    const tabs = $('av-tabs');
    tabs.innerHTML = '';
    AV.CATS.concat([{ key: 'skin', label: '피부', icon: '🧑' }, { key: 'move', label: '움직임', icon: '🏃' }, { key: 'deco', label: '꾸미기', icon: '🎀' }]).forEach(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'av-tab' + (c.key === tab ? ' on' : '');
      b.innerHTML = `<span>${c.icon}</span><b>${c.label}</b>`;
      b.onclick = () => { tab = c.key; renderAvatarUI(); };
      tabs.appendChild(b);
    });
    renderPanel();
  }
  // 아이템 이름에 맞는 아이콘 (없으면 카테고리 아이콘)
  function itemIcon(k, name, fallback) {
    const M = [['왕관', '👑'], ['산타', '🎅'], ['루돌프', '🦌'], ['뿔', '🦌'], ['눈꽃', '❄️'], ['카우보이', '🤠'], ['마법사', '🧙'], ['해적', '🏴‍☠️'], ['야구', '🧢'], ['방울', '🔔'], ['선글라스', '🕶️'], ['안경', '👓'], ['날개', '🪽'], ['검', '⚔️'], ['목도리', '🧣'], ['오라', '✨']];
    const hit = M.find(([w]) => String(name || '').indexOf(w) >= 0);
    return hit ? hit[1] : fallback;
  }
  function renderPanel() {
    const colors = $('av-colors'), designs = $('av-designs');
    colors.innerHTML = ''; designs.innerHTML = '';
    if (tab === 'move') return renderMove(designs);
    if (tab === 'deco') return renderDeco(designs);
    if (tab === 'skin') {
      $('av-now').textContent = avatar.skin ? '선택함' : '기본';
      AV.SKINS.forEach(hex => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'av-chip' + (avatar.skin === hex ? ' on' : ''); b.style.background = hex;
        b.onclick = () => { avatar.skin = hex; renderPanel(); refreshPreview(); };
        colors.appendChild(b);
      });
      const none = document.createElement('button');
      none.type = 'button'; none.className = 'av-card' + (!avatar.skin ? ' on' : ''); none.textContent = '기본 피부색';
      none.onclick = () => { avatar.skin = null; renderPanel(); refreshPreview(); };
      designs.appendChild(none);
      return;
    }
    const cat = AV.CATS.find(c => c.key === tab);
    const cur = AV.parse(avatar[tab]);
    const ci = cur ? cur.c : (colorPick[tab] || 0);
    $('av-now').textContent = cur ? AV.nameOf(avatar[tab]) : '없음';
    const dcols = AV.colorsOf(cat, cur ? cat.designs[cur.d] : null);
    dcols.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'av-chip' + (i === ci ? ' on' : ''); b.style.background = c.hex; b.title = c.name;
      b.onclick = () => { colorPick[tab] = i; if (tab === 'hair') avatar.hairHex = null; if (cur) setItem(tab, cur.d, i); else renderPanel(); };
      colors.appendChild(b);
    });
    if (tab === 'hair' && cur) {
      const fc = document.createElement('input');
      fc.type = 'color'; fc.title = '자유 머리색'; fc.value = avatar.hairHex || (dcols[ci] && dcols[ci].hex) || '#1b1b1b';
      fc.className = 'av-chip' + (avatar.hairHex ? ' on' : ''); fc.style.padding = '0';
      fc.oninput = e => { avatar.hairHex = e.target.value; refreshPreview(); };
      fc.onchange = () => renderPanel();
      colors.appendChild(fc);
    }
    const none = document.createElement('button');
    none.type = 'button'; none.className = 'av-card' + (!cur ? ' on' : ''); none.textContent = '없음 (기본)';
    none.onclick = () => clearItem(tab);
    designs.appendChild(none);
    const seasonOn = d => d.season && sdToday() <= d.season && (!d.from || sdToday() >= d.from);
    const order = cat.designs.map((d, i) => i).sort((a, b) => (!!seasonOn(cat.designs[b]) - !!seasonOn(cat.designs[a])) || (!!cat.designs[a].price - !!cat.designs[b].price) || (cat.designs[b].price || 0) - (cat.designs[a].price || 0) || a - b);
    order.forEach(i => {
      const d = cat.designs[i], cs = AV.colorsOf(cat, d), cx = Math.min(ci, cs.length - 1);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'av-card' + (cur && cur.d === i ? ' on' : '') + (d.tier ? ' tier-' + d.tier : '');
      b.innerHTML = `<i class="av-ico" style="background:${cs[cx].hex}">${itemIcon(tab, d.name, cat.icon)}</i><span></span>`;
      b.querySelector('span').textContent = d.name;
      if (d.price) {
        const t = document.createElement('em');
        t.className = 'av-tag';
        t.textContent = has(tab, i) ? (owned.has(tab + '.' + i) ? (d.season ? '🎄 보유' : '보유') : AV.TIER_NAME[d.tier]) : (d.season && !seasonOn(d) ? '🎄 판매 종료' : `${d.season ? '🎄 ' : '🔒 '}♦ ${d.price.toLocaleString('ko-KR')}${d.season ? ' · 12/31까지' : ''}`);
        b.appendChild(t);
      }
      b.onclick = () => { setItem(tab, i, cx); };
      if (d.price && (isAdmin() ? !owned.has(tab + '.' + i) : !has(tab, i) && (!d.season || seasonOn(d)))) {
        const buy = document.createElement('u');
        buy.className = 'av-buy'; buy.textContent = isAdmin() ? '받기' : '구매';
        buy.onclick = ev => { ev.stopPropagation(); buyItem(tab, i); };
        b.appendChild(buy);
      }
      designs.appendChild(b);
    });
  }

  // 걷기·점프 모션 고르기와 감정 표현 미리보기
  let demoEmote = null;
  function renderMove(box) {
    $('av-now').textContent = '걷기·점프 모션';
    const head = txt => { const d = document.createElement('div'); d.textContent = txt; d.style.cssText = 'grid-column:1/-1;font-weight:900;margin-top:6px'; box.appendChild(d); };
    const card = (label, on, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'av-card' + (on ? ' on' : ''); b.textContent = label; b.onclick = fn; box.appendChild(b); };
    head('🚶 걷기 모션');
    AV.WALKS.forEach(w => card(w[1], (avatar.walk || 'basic') === w[0], () => { avatar.walk = w[0]; demoEmote = null; renderPanel(); }));
    head('🦘 점프 모션');
    AV.JUMPS.forEach(j => card(j[1], (avatar.jump || 'basic') === j[0], () => { avatar.jump = j[0]; demoEmote = null; renderPanel(); }));
    head('😄 감정 표현 (게임 안에서는 ☰ 메뉴에서 써요)');
    AV.EMOTES.forEach(e => card(e[1], false, () => { demoEmote = { e: e[0], until: performance.now() + 3000 }; }));
    const note = document.createElement('p'); note.style.cssText = 'grid-column:1/-1;font-size:13px;opacity:.8';
    note.textContent = '모션은 여러 명 게임에서 친구들 화면에 보여요. 저장을 눌러야 적용돼요.'; box.appendChild(note);
  }
  function renderDeco(box) {
    $('av-now').textContent = '체형 · 색 · 이름표 · 배경';
    const head = txt => { const d = document.createElement('div'); d.textContent = txt; d.style.cssText = 'grid-column:1/-1;font-weight:900;margin-top:6px'; box.appendChild(d); };
    const card = (label, on, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'av-card' + (on ? ' on' : ''); b.setAttribute('aria-pressed', on); b.textContent = label; b.onclick = fn; box.appendChild(b); return b; };
    const set = (k, v) => () => { avatar[k] = v; renderPanel(); refreshPreview(); };
    head('🧍 체형');
    AV.WIDES.forEach(w => card(w[1], (avatar.wide || 1) === w[0], set('wide', w[0])));
    head('🖌 옷 색 직접 고르기 (입고 있는 옷에만)');
    AV.TINTS.forEach(([key, cat, label]) => {
      const cur = AV.parse(avatar[cat]);
      const l = document.createElement('label'); l.className = 'av-card'; l.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:6px';
      const i = document.createElement('input'); i.type = 'color'; i.dataset.tint = key; i.value = avatar[key] || (cur && cur.hex) || '#3b82f6'; i.disabled = !cur; i.style.cssText = 'width:34px;height:30px;padding:0;border:0';
      i.onchange = () => { avatar[key] = i.value; renderPanel(); refreshPreview(); };
      l.append(label, i); box.appendChild(l);
      if (avatar[key]) card(label + ' 원래 색', false, set(key, null));
    });
    head('👣 걸을 때 남는 것 (여러 명 게임에서 보여요)');
    AV.TRAILS.forEach(t => card(t[1], (avatar.trail || 'none') === t[0], set('trail', t[0])));
    head('🏷 이름표 글자색');
    AV.TAG_COLORS.forEach(t => { const b = card(t[1], (avatar.tagColor || 'white') === t[0], set('tagColor', t[0])); b.style.color = t[2]; b.style.background = '#111827'; });
    head('🏷 이름표 장식');
    AV.TAG_DECOS.forEach(t => card(t[1], (avatar.tagDeco || 'none') === t[0], set('tagDeco', t[0])));
    head('🖼 프로필 배경');
    AV.BG_STYLES.forEach(t => { const b = card(t[1], (avatar.bgStyle || 'plain') === t[0], set('bgStyle', t[0])); if (t[2]) { b.style.background = t[2]; b.style.color = '#fff'; b.style.textShadow = '0 1px 3px #000'; } });
  }
  function animatePreview() {
    if (!pv.limbs) return;
    const now = performance.now(), t = now / 1000, em = demoEmote && demoEmote.until > now ? demoEmote.e : null;
    const show = tab === 'move', air = show && !em && t % 3 > 2.2;
    const p = AV.pose({ t, emote: show ? em : null, air, speed: show && !air ? 1 : 0, walk: avatar.walk, jump: avatar.jump });
    Object.keys(pv.limbs).forEach(k => {
      const [mesh, top, len] = pv.limbs[k], x = p[k][0], z = p[k][1];
      mesh.rotation.set(x, 0, z);
      mesh.position.x = (k.endsWith('L') ? -1 : 1) * (k.startsWith('arm') ? .65 : .23) + Math.sin(z) * len / 2;
      mesh.position.y = top - Math.cos(x) * Math.cos(z) * len / 2;
      mesh.position.z = -Math.sin(x) * len / 2;
    });
    pv.root.position.y = p.y + (air ? Math.sin((t % 3 - 2.2) / .8 * Math.PI) * .7 : 0);
    pv.root.rotation.x = p.rx; pv.root.rotation.z = p.rz;
  }
  // 아바타 사진 저장
  function takePhoto() {
    if (!pv) return msg('avatar-msg', '이 기기에서는 사진을 찍을 수 없어요.');
    pv.renderer.render(pv.scene, pv.camera); // 그린 직후에 읽어야 빈 화면이 안 나와요
    const src = pv.renderer.domElement, c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const g = c.getContext('2d'); g.fillStyle = avatar.bg || '#1e2340'; g.fillRect(0, 0, c.width, c.height);
    const bs = AV.BG_STYLES.find(b => b[0] === avatar.bgStyle);
    if (bs && bs[2]) {
      const hex = bs[2].match(/#[0-9a-f]{6}/gi) || [];
      if (bs[2].startsWith('linear')) { const gr = g.createLinearGradient(0, 0, 0, c.height); hex.forEach((h, i) => gr.addColorStop(i / Math.max(1, hex.length - 1), h)); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); }
      else { g.fillStyle = hex[0] || '#111638'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#ffffff88'; for (let y = 20; y < c.height; y += 40) for (let x = 20; x < c.width; x += 40) { g.beginPath(); g.arc(x, y, avatar.bgStyle === 'stars' ? 2 : 7, 0, Math.PI * 2); g.fill(); } }
    }
    g.drawImage(src, 0, 0);
    g.fillStyle = '#fff'; g.font = '900 ' + Math.round(c.width / 18) + 'px sans-serif'; g.textAlign = 'center';
    g.fillText(((profile && profile.title) ? '[' + profile.title + '] ' : '') + ((profile && profile.display_name) || 'FloxLand'), c.width / 2, c.height - c.width / 24);
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'SABLOX_avatar.png'; document.body.appendChild(a); a.click(); a.remove();
    msg('avatar-msg', '📸 아바타 사진을 저장했어요.');
  }
  // 친구 코디 구경하고 좋아요 누르기
  async function openFriendLooks() {
    let box = $('av-looks'); if (box) box.remove();
    box = document.createElement('div'); box.id = 'av-looks';
    box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:70;padding:12px';
    box.innerHTML = '<div style="background:#1e1b4b;border:1px solid #fff3;border-radius:16px;padding:16px;width:min(94vw,420px);max-height:86vh;overflow:auto;color:#fff"><div style="display:flex;justify-content:space-between;align-items:center"><b>👥 친구 코디</b><button id="lk-x" class="ghost">닫기</button></div><div id="lk-list" style="display:grid;gap:8px;margin-top:10px">불러오는 중…</div></div>';
    document.body.appendChild(box);
    box.addEventListener('click', e => { if (e.target === box) box.remove(); });
    box.querySelector('#lk-x').onclick = () => box.remove();
    const list = box.querySelector('#lk-list');
    const { data, error } = await sb.rpc('avatar_friend_looks');
    if (error) { list.textContent = '불러오지 못했어요.'; return; }
    list.innerHTML = '';
    (data || []).forEach(u => {
      const r = document.createElement('div'); r.style.cssText = 'display:flex;align-items:center;gap:10px;background:#0004;border-radius:12px;padding:8px';
      const th = u.config && avatarThumb(u.config);
      if (th) { const im = document.createElement('img'); im.src = th; im.alt = ''; im.style.cssText = 'width:64px;height:64px;border-radius:12px;background:#fff1'; if (AV.bgCss(u.config)) im.style.background = AV.bgCss(u.config); r.appendChild(im); }
      const n = document.createElement('div'); n.style.flex = '1';
      n.textContent = (u.me ? '나 · ' : '') + (u.title ? '[' + u.title + '] ' : '') + (u.display_name || u.username);
      const b = document.createElement('button'); b.className = 'ghost';
      const paint = () => { b.textContent = (u.liked ? '❤️ ' : '🤍 ') + u.likes; };
      paint(); b.disabled = !!u.me;
      b.onclick = async () => {
        b.disabled = true;
        const res = await sb.rpc('avatar_like_toggle', { p_username: u.username });
        b.disabled = false;
        if (res.error) return;
        u.liked = !!res.data; u.likes = Math.max(0, u.likes + (u.liked ? 1 : -1)); paint();
      };
      r.appendChild(n); r.appendChild(b); list.appendChild(r);
    });
    if (!data || !data.length) list.textContent = '아직 보여줄 코디가 없어요. 친구를 추가해 보세요.';
  }
  // 게임 안 감정 표현
  /* 게임 안에서 함께 놀기: 정해진 말만 보내요 (자유 입력 없음) */
  const QUICK = ['안녕!', '같이 하자!', '잘했어!', '고마워', '미안해', '기다려 줘', '도와줘!', '화이팅!', '다음에 또 하자'];
  const PING = '📍 여기야!';
  let lastQuick = 0;
  function quickText(i) { return i === -1 ? PING : QUICK[i] || ''; }
  function sendQuick(i) {
    if (!mpCh || !user) return toast('여러 명이 함께하는 게임에서 쓸 수 있어요');
    if (Date.now() - lastQuick < 1500) return toast('조금 천천히 보내요');
    lastQuick = Date.now();
    try { mpCh.send({ type: 'broadcast', event: 'qc', payload: { id: user.id, i } }); } catch (x) { /* 무시 */ }
    toast('나: ' + quickText(i));
  }
  function showPhoto(url) {
    if (typeof url !== 'string' || url.indexOf('data:image/') !== 0) return toast('사진을 찍지 못했어요');
    const old = $('game-photo'); if (old) old.remove();
    const box = document.createElement('div'); box.id = 'game-photo'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '함께 찍은 사진');
    box.style.cssText = 'position:fixed;inset:0;z-index:100030;background:#000c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px';
    const im = document.createElement('img'); im.src = url; im.alt = '함께 찍은 사진'; im.style.cssText = 'max-width:100%;max-height:70vh;border-radius:12px;border:4px solid #fff';
    const save = document.createElement('a'); save.href = url; save.download = 'sablox-photo.jpg'; save.textContent = '💾 저장하기'; save.className = 'ghost'; save.style.cssText = 'color:#fff;font-weight:900;font-size:18px';
    const x = document.createElement('button'); x.type = 'button'; x.className = 'ghost'; x.textContent = '닫기'; x.style.color = '#fff'; x.onclick = () => box.remove();
    box.append(im, save, x); hostEl().appendChild(box);
  }
  function takePhoto() {
    if (!mpCh) return toast('여러 명이 함께하는 3D 게임에서 쓸 수 있어요');
    toast('📸 셋, 둘, 하나…');
    setTimeout(() => { try { $('game-frame').contentWindow.postMessage({ type: 'sablox-mp-shot' }, '*'); } catch (e) { /* 무시 */ } }, 2000);
  }

  function openEmotes() {
    let box = $('game-em'); if (box) { box.remove(); return; }
    box = document.createElement('div'); box.id = 'game-em';
    box.style.cssText = 'position:fixed;left:50%;bottom:60px;transform:translateX(-50%);display:flex;gap:8px;background:#0f172ae6;border-radius:16px;padding:10px;z-index:70;flex-wrap:wrap;justify-content:center;width:min(520px,94vw);box-sizing:border-box';
    AV.EMOTES.forEach(e => {
      const b = document.createElement('button'); b.className = 'ghost'; b.textContent = e[1];
      b.onclick = () => {
        box.remove();
        if (!mpCh || !user) return toast('여러 명이 함께하는 게임에서 쓸 수 있어요');
        try { mpCh.send({ type: 'broadcast', event: 'em', payload: { id: user.id, e: e[0] } }); } catch (x) { /* 무시 */ }
        toast(e[1] + ' 친구들에게 보여요');
      };
      box.appendChild(b);
    });
    const extra = (label, fn) => { const b = document.createElement('button'); b.className = 'ghost'; b.textContent = label; b.onclick = () => { box.remove(); fn(); }; box.appendChild(b); };
    QUICK.forEach((t, i) => extra('💬 ' + t, () => sendQuick(i)));
    extra(PING, () => sendQuick(-1));
    extra('📸 함께 사진', takePhoto);
    hostEl().appendChild(box);
  }

  function initPreview() {
    if (pv) return true;
    if (!window.THREE) return false;
    try {
      const canvas = $('av-canvas');
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.set(0, 2.4, 10.5); camera.lookAt(0, 2.2, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
      scene.add(new THREE.HemisphereLight(0xdfeaff, 0x3a3f66, 0.75));
      const sun = new THREE.DirectionalLight(0xffffff, 0.95); sun.position.set(3, 6, 5); scene.add(sun);
      const rim = new THREE.DirectionalLight(0x9db8ff, 0.55); rim.position.set(-4, 3, -5); scene.add(rim);
      const fill = new THREE.DirectionalLight(0xffe6d0, 0.3); fill.position.set(-3, 1, 4); scene.add(fill);
      try {
        const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
        const sh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
        sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; scene.add(sh);
      } catch (e) { /* 그림자 없이 진행 */ }
      const fig = AV.makeFigure(THREE);
      scene.add(fig.root);
      pv = { renderer, scene, camera, root: fig.root, rig: fig.rig, limbs: fig.limbs, drag: null, raf: 0 };
      canvas.addEventListener('pointerdown', e => { pv.drag = { x: e.clientX }; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener('pointermove', e => { if (pv.drag) { pv.root.rotation.y += (e.clientX - pv.drag.x) * 0.012; pv.drag.x = e.clientX; } });
      const end = () => { pv.drag = null; };
      canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
      return true;
    } catch (err) { pv = null; return false; }
  }
  function refreshPreview() { const cv = $('av-canvas'); if (cv) cv.style.background = AV.bgCss(avatar); if (pv) AV.apply(THREE, pv.rig, avatar); }
  function previewLoop() {
    if (!pv || $('avatar').classList.contains('hidden')) { if (pv) pv.raf = 0; return; }
    const c = $('av-canvas'), w = c.clientWidth, h = c.clientHeight;
    const pr = pv.renderer.getPixelRatio();
    if (c.width !== Math.round(w * pr) || c.height !== Math.round(h * pr)) { pv.renderer.setSize(w, h, false); pv.camera.aspect = w / h; pv.camera.updateProjectionMatrix(); }
    if (!pv.drag) pv.root.rotation.y += 0.008;
    animatePreview();
    pv.renderer.render(pv.scene, pv.camera);
    pv.raf = requestAnimationFrame(previewLoop);
  }
  /* 친구의 실제 아바타를 작은 그림으로 만들어 둬요 (같은 모습은 다시 안 그려요) */
  const thumbCache = {};
  let thumbR = null;
  function avatarThumb(cfg) {
    if (!cfg || !window.THREE) return null;
    let key; try { key = JSON.stringify(cfg); } catch (e) { return null; }
    if (thumbCache[key]) return thumbCache[key];
    try {
      if (!thumbR) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 128;
        const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
        renderer.setSize(128, 128, false);
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
        camera.position.set(0, 2.5, 8.6); camera.lookAt(0, 2.15, 0);
        scene.add(new THREE.HemisphereLight(0xdfeaff, 0x3a3f66, 0.85));
        const sun = new THREE.DirectionalLight(0xffffff, 0.95); sun.position.set(3, 6, 5); scene.add(sun);
        const fig = AV.makeFigure(THREE); scene.add(fig.root);
        thumbR = { renderer, scene, camera, fig };
      }
      AV.apply(THREE, thumbR.fig.rig, AV.normalize(cfg));
      thumbR.renderer.render(thumbR.scene, thumbR.camera);
      return (thumbCache[key] = thumbR.renderer.domElement.toDataURL('image/png'));
    } catch (e) { return null; }
  }
  /* 상단 아바타 버튼에 내 얼굴을 작게 보여 줌 */
  function paintAvatarBtn() {
    const b = $('btn-avatar'); if (!b) return;
    let t = null; try { t = avatar && avatarThumb(avatar); } catch (e) { t = null; }
    b.innerHTML = t
      ? '<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:28px;height:28px;border-radius:50%;overflow:hidden;display:inline-block;background:#0003;border:1px solid #fff5"><img src="' + t + '" alt="" style="width:100%;height:100%;object-fit:cover;object-position:50% 22%;transform:scale(1.5);transform-origin:50% 26%"></span><span>아바타</span></span>'
      : '아바타';
  }
  const faceOf = u => { const t = u.config && avatarThumb(u.config); return t ? `<img src="${t}" alt="" style="width:100%;height:100%;object-fit:cover;object-position:50% 22%;transform:scale(1.5);transform-origin:50% 26%;border-radius:50%">` : faceSvg(u.skin, u.hair); };
  function openAvatar() {
    show('avatar');
    loadPresets();
    setRobux();
    renderAvatarUI();
    const ok = initPreview();
    $('av-fallback').classList.toggle('hidden', ok);
    $('av-fig2d').classList.toggle('show', !ok);
    $('av-canvas').classList.toggle('hidden', !ok);
    if (ok) { refreshPreview(); if (!pv.raf) pv.raf = requestAnimationFrame(previewLoop); }
  }
  async function saveAvatar() {
    const lk = lockedNow();
    if (lk.length) { lk.forEach(k => { avatar[k] = null; }); renderAvatarUI(); refreshPreview(); msg('avatar-msg', '아직 사지 않은 프리미엄 아이템은 빼고 저장했어요.'); }
    const { error } = await sb.from('avatars').upsert({ user_id: user.id, config: avatar, updated_at: new Date().toISOString() });
    if (error) msg('avatar-msg', '저장 실패: ' + error.message); else if (!lk.length) msg('avatar-msg', '저장했어요! 이제 게임에서 이 모습으로 나와요.');
  }
  // 코디 저장 슬롯 (1~5): 저장 / 불러오기
  let presets = {};
  async function loadPresets() {
    presets = {};
    if (!sb || !user) return renderPresets();
    try {
      const { data } = await sb.from('avatar_presets').select('slot,config').eq('user_id', user.id);
      (data || []).forEach(r => { presets[r.slot] = r.config; });
    } catch (e) { /* 다음에 다시 */ }
    renderPresets();
  }
  function renderPresets() {
    const box = $('av-presets'); if (!box) return;
    const row = (label, fn) => '<div class="av-prow"><span class="av-plabel">' + label + '</span>' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => '<button type="button" class="ghost" data-slot="' + n + '" data-act="' + fn + '">' + n + (presets[n] && fn === 'load' ? ' ✔' : '') + '</button>').join('') + '</div>';
    box.innerHTML = row('저장', 'save') + row('불러오기', 'load');
    box.querySelectorAll('button[data-slot]').forEach(b => b.onclick = () => {
      const n = +b.dataset.slot;
      if (b.dataset.act === 'save') savePreset(n); else loadPreset(n);
    });
  }
  async function savePreset(n) {
    if (!sb || !user) return msg('avatar-msg', '로그인 후 저장할 수 있어요.');
    const config = AV.normalize(avatar);
    const { error } = await sb.from('avatar_presets').upsert({ user_id: user.id, slot: n, config, updated_at: new Date().toISOString() });
    if (error) return msg('avatar-msg', n + '번 칸 저장 실패: ' + error.message);
    presets[n] = config; renderPresets();
    msg('avatar-msg', n + '번 칸에 지금 코디를 저장했어요.');
  }
  function loadPreset(n) {
    const config = presets[n];
    if (!config) return msg('avatar-msg', n + '번 칸은 비어 있어요. 먼저 저장해 주세요.');
    avatar = AV.normalize(config);
    renderAvatarUI(); refreshPreview();
    msg('avatar-msg', n + '번 코디를 불러왔어요. 저장을 누르면 게임에 적용돼요.');
  }
  /* 코디 코드 공유 (24번): 아바타 설정을 글자 코드 하나로 주고받아요 */
  const encAv = cfg => 'SBX1.' + btoa(JSON.stringify(AV.normalize(cfg))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  function decAv(code) {
    const raw = String(code || '').trim(); if (!raw.startsWith('SBX1.')) return null;
    try { const b = raw.slice(5).replace(/-/g, '+').replace(/_/g, '/'); return AV.normalize(JSON.parse(decodeURIComponent(escape(atob(b))))); } catch (e) { return null; }
  }
  function wireAvShare() {
    const cp = $('av-copy'), pa = $('av-paste'); if (!cp || !pa) return;
    cp.onclick = async () => {
      const code = encAv(avatar);
      try { await navigator.clipboard.writeText(code); msg('avatar-msg', '코디 코드를 복사했어요. 친구에게 붙여넣기 하세요.'); }
      catch (e) { window.prompt('이 코드를 복사하세요', code); }
    };
    pa.onclick = () => {
      const code = window.prompt('받은 코디 코드를 붙여넣으세요 (SBX1. 로 시작)');
      if (code == null) return;
      const cfg = decAv(code);
      if (!cfg) return msg('avatar-msg', '코디 코드가 올바르지 않아요.');
      avatar = cfg; renderAvatarUI(); refreshPreview();
      msg('avatar-msg', '코디를 불러왔어요. 저장을 누르면 게임에 적용돼요.');
    };
  }
  /* 게임 안에서 저장해 둔 코디(1~5번)로 바꾸기 */
  function openGameAvatar() {
    let box = $('game-av'); if (box) box.remove();
    box = document.createElement('div'); box.id = 'game-av';
    box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:70;padding:12px';
    box.innerHTML = '<div style="background:#1e1b4b;border:1px solid #fff3;border-radius:16px;padding:16px;width:min(94vw,380px);color:#fff">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b>👕 아바타 바꾸기</b><button id="gav-x" class="ghost">닫기</button></div>' +
      '<p style="font-size:13px;opacity:.8;line-height:1.5">저장해 둔 코디를 고르면 지금 게임과 내 계정 아바타가 함께 바뀌어요.</p>' +
      '<div id="gav-list" style="display:grid;gap:8px;margin-top:8px">불러오는 중…</div></div>';
    hostEl().appendChild(box);
    box.addEventListener('click', e => { if (e.target === box) box.remove(); });
    box.querySelector('#gav-x').onclick = () => box.remove();
    loadPresets().then(() => {
      const list = box.querySelector('#gav-list'); list.innerHTML = '';
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(n => {
        const ok = !!presets[n];
        const b = document.createElement('button'); b.className = 'ghost'; b.disabled = !ok;
        b.textContent = n + '번 코디' + (ok ? '' : ' (비어 있음)');
        b.onclick = () => applyPresetInGame(n, box);
        list.appendChild(b);
      });
    });
  }
  async function applyPresetInGame(n, box) {
    const cfg = AV.normalize(presets[n]); if (!cfg) return;
    avatar = cfg;
    try { if (sb && user) await sb.from('avatars').upsert({ user_id: user.id, config: avatar, updated_at: new Date().toISOString() }); } catch (e) { /* 다음에 다시 */ }
    try { $('game-frame').contentWindow.postMessage({ type: 'sablox-avatar', avatar: cfg, name: (profile && profile.display_name) || '' }, '*'); } catch (e) { /* 무시 */ }
    paintAvatarBtn(); box.remove();
    toast('👕 ' + n + '번 코디로 바꿨어요');
  }
  function randomAvatar() {
    AV.KEYS.forEach(k => { avatar[k] = Math.random() < 0.7 ? AV.randomItem(k, owned) : null; });
    avatar.skin = AV.SKINS[Math.floor(Math.random() * AV.SKINS.length)];
    renderAvatarUI(); refreshPreview();
  }

  /* ---------- 연결 ---------- */
  function bindEvents() {
    $('login-form').onsubmit = e => { e.preventDefault(); logIn(); };
    $('signup-form').onsubmit = e => { e.preventDefault(); signUp(); };
    $('to-signup').onclick = () => showAuth('signup');
    $('to-login').onclick = () => showAuth('login');
    $('btn-logout').onclick = async () => { if (!(await ask('로그아웃할까요?'))) return; try { localStorage.removeItem(BAK); } catch (x) {} await sb.auth.signOut(); if (adminCh) { try { sb.removeChannel(adminCh); } catch (x) {} adminCh = null; } user = profile = null; clearInterval(sdTimer); sdLocked = false; sdTick(); avatar = AV.normalize({}); showAuth('login'); };
    $('btn-avatar').onclick = openAvatar;
    let swUsers = [];
    const swFill = () => {
      const q = $('sw-find').value.trim().toLowerCase(), sel = $('sw-user');
      sel.innerHTML = '';
      swUsers.filter(u => u.username !== profile.username && (!q || (u.username || '').toLowerCase().includes(q) || (u.display_name || '').toLowerCase().includes(q))).forEach(u => {
        const o = document.createElement('option'); o.value = u.username; o.textContent = `${u.display_name || u.username} (${u.username})`; sel.appendChild(o);
      });
    };
    $('sw-find').oninput = swFill;
    bindAcctBan();
    $('btn-switch').onclick = async () => {
      $('switch-box').style.display = 'flex'; msg('sw-msg', '불러오는 중...');
      const { data, error } = await sb.rpc('admin_list_users');
      if (error) return msg('sw-msg', '목록 실패: ' + error.message);
      swUsers = data || []; $('sw-find').value = ''; swFill(); msg('sw-msg', '');
    };
    $('sw-close').onclick = () => { $('switch-box').style.display = 'none'; };
    $('sw-go').onclick = async () => {
      const u = $('sw-user').value; if (!u) return msg('sw-msg', '목록에서 유저를 골라 주세요.');
      msg('sw-msg', '전환 중...');
      try {
        const { data: { session } } = await sb.auth.getSession();
        const r = await fetch('/api/admin-switch', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token }, body: JSON.stringify({ username: u }) });
        const j = await r.json();
        if (!r.ok) return msg('sw-msg', j.error || '전환 실패');
        localStorage.setItem(BAK, JSON.stringify({ access_token: session.access_token, refresh_token: session.refresh_token }));
        const { error } = await sb.auth.verifyOtp({ token_hash: j.token_hash, type: 'magiclink' });
        if (error) { localStorage.removeItem(BAK); return msg('sw-msg', '전환 실패: ' + error.message); }
        location.reload();
      } catch (e) { msg('sw-msg', '전환 실패'); }
    };
    $('btn-back-admin').onclick = async () => {
      try {
        const b = JSON.parse(localStorage.getItem(BAK) || 'null');
        if (!b) return;
        const { error } = await sb.auth.setSession(b);
        if (error) { localStorage.removeItem(BAK); alert('관리자 로그인이 만료됐어요. 다시 로그인해 주세요.'); await sb.auth.signOut(); }
        else localStorage.removeItem(BAK);
      } catch (e) { /* ignore */ }
      location.reload();
    };
    $('btn-friends').onclick = openFriends;
    $('fr-close').onclick = () => { $('friends-box').style.display = 'none'; clearInterval(frTimer); };
    $('fr-q').oninput = () => { clearTimeout(frSearchT); frSearchT = setTimeout(searchFriends, 300); };
    const gb = $('grant-box');
    let gUsers = [];
    const fillUsers = () => {
      const q = $('grant-find').value.trim().toLowerCase(), sel = $('grant-user'), keep = sel.value;
      sel.innerHTML = '';
      gUsers.filter(u => !q || (u.username || '').toLowerCase().includes(q) || (u.display_name || '').toLowerCase().includes(q)).forEach(u => {
        const o = document.createElement('option');
        o.value = u.username; o.textContent = `${u.display_name || u.username} (${u.username}) · ♦ ${(u.robux || 0).toLocaleString('ko-KR')}`;
        if (u.username === keep) o.selected = true;
        sel.appendChild(o);
      });
    };
    $('grant-find').oninput = fillUsers;
    $('btn-grant').onclick = async () => {
      gb.style.display = 'flex'; msg('grant-msg', '불러오는 중...');
      const { data, error } = await sb.rpc('admin_list_users');
      if (error) return msg('grant-msg', '유저 목록 실패: ' + error.message);
      gUsers = data || []; $('grant-find').value = ''; fillUsers(); msg('grant-msg', '');
    };
    $('grant-close').onclick = () => { gb.style.display = 'none'; };
    $('grant-all').onclick = async () => {
      const n = parseInt($('grant-amt').value, 10);
      if (!n) return msg('grant-msg', '금액을 입력하세요.');
      if (Math.abs(n) > 10000) return msg('grant-msg', '한 사람당 ±10,000 이하로 입력하세요.');
      if (!confirm(`관리자를 뺀 모든 학생에게 각각 ♦ ${n.toLocaleString('ko-KR')} ${n > 0 ? '지급' : '회수'}할까요?`)) return;
      const { data, error } = await sb.rpc('admin_grant_all', { p_amount: n, p_note: $('grant-note').value.trim() || 'admin' });
      if (error) return msg('grant-msg', /invalid/.test(error.message) ? '금액은 0이 아니고 ±10,000 이하여야 해요.' : '실패: ' + error.message);
      msg('grant-msg', `학생 ${data}명에게 ${n > 0 ? '+' : ''}${n.toLocaleString('ko-KR')} 처리 완료`);
      $('grant-amt').value = '';
      const r = await sb.rpc('admin_list_users'); if (!r.error) { gUsers = r.data || []; fillUsers(); }
    };
    $('grant-form').onsubmit = async e => {
      e.preventDefault();
      const u = $('grant-user').value.trim(), n = parseInt($('grant-amt').value, 10);
      if (!u) return msg('grant-msg', '목록에서 유저를 골라 주세요.');
      if (!n) return msg('grant-msg', '금액을 입력하세요.');
      const { data, error } = await sb.rpc('admin_grant_by_username', { p_username: u, p_amount: n, p_note: $('grant-note').value.trim() || 'admin' });
      if (error) return msg('grant-msg', /no such user/.test(error.message) ? '그런 아이디가 없어요.' : /admin only/.test(error.message) ? '관리자만 가능해요.' : /invalid/.test(error.message) ? '금액은 0이 아니고 ±100,000 이하여야 해요.' : '실패: ' + error.message);
      msg('grant-msg', `${u} 에게 ${n > 0 ? '+' : ''}${n.toLocaleString('ko-KR')} 처리 완료 (잔액 ♦ ${data.toLocaleString('ko-KR')})`);
      if (profile && profile.username && u.toLowerCase() === profile.username.toLowerCase()) { profile.robux = data; setRobux(); }
      $('grant-amt').value = '';
      const g = gUsers.find(x => x.username === u); if (g) { g.robux = data; fillUsers(); }
    };
    $('btn-avatar-back').onclick = () => enterLobby();
    $('btn-invite').onclick = copyInvite;
    $('btn-theme').onclick = toggleTheme; applyTheme();
    $('btn-robux-log').onclick = openRobuxLog;
    $('av-save').onclick = saveAvatar;
    wireAvShare();
    $('av-rand').onclick = randomAvatar;
    $('av-reset').onclick = () => { avatar = AV.normalize({}); renderAvatarUI(); refreshPreview(); };
    /* 아바타 배경색 고르기 (17번): 미리보기와 로비 아바타 버튼에 반영 */
    $('av-bg').oninput = e => { avatar.bg = e.target.value; refreshPreview(); };
    $('av-bg').onchange = () => paintAvatarBtn();
    if ($('av-size')) $('av-size').onchange = e => { avatar.size = +e.target.value; refreshPreview(); };
    /* 종류별로 골라서 해제 (21번) */
    $('av-unequip').onclick = () => {
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:100001;padding:12px';
      const btns = AV.CATS.filter(c => avatar[c.key]).map(c => '<button class="ghost" data-k="' + c.key + '" style="margin:4px">' + c.icon + ' ' + c.label + ' 해제</button>').join('');
      box.innerHTML = '<div style="background:#1e2340;border:1px solid #3a4270;border-radius:16px;padding:20px;width:min(360px,92vw);color:#fff"><b>해제할 종류를 고르세요</b><div style="margin-top:8px">' + (btns || '<small>지금 착용한 아이템이 없어요</small>') + '</div><div style="text-align:right;margin-top:10px"><button class="ghost" id="uq-x">닫기</button></div></div>';
      hostEl().appendChild(box);
      box.onclick = e => {
        if (e.target === box || e.target.id === 'uq-x') return box.remove();
        const k = e.target.dataset && e.target.dataset.k;
        if (!k) return;
        avatar[k] = null; renderAvatarUI(); refreshPreview(); box.remove();
      };
    };
    $('btn-back').onclick = openGameMenu;
    $('btn-more').onclick = e => { e.stopPropagation(); $('more-menu').classList.toggle('hidden'); };
    $('more-menu').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') $('more-menu').classList.add('hidden'); });
    document.addEventListener('click', e => { if (!$('more-menu').contains(e.target) && e.target !== $('btn-more')) $('more-menu').classList.add('hidden'); });
    [['lg-eye', 'lg-pass'], ['su-eye', 'su-pass'], ['su-eye2', 'su-pass2']].forEach(([btn, input]) => {
      const b = $(btn); if (!b) return;
      b.onclick = () => { const p = $(input), show = p.type === 'password'; p.type = show ? 'text' : 'password'; b.textContent = show ? '🙈' : '👁'; b.title = show ? '비밀번호 숨기기' : '비밀번호 보기'; b.setAttribute('aria-label', b.title); };
    });
    $('btn-help').onclick = openGameHelp;
    $('btn-game-av').onclick = openGameAvatar;
    $('btn-emote').onclick = openEmotes;
    $('av-photo').onclick = takePhoto;
    $('av-looks-btn').onclick = openFriendLooks;
    $('btn-replay').onclick = openReplays;
    /* 비밀번호 변경: 입력 칸을 가린 창에서 받음 */
    $('btn-pw').onclick = () => {
      if (!user) return;
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:100000;padding:12px';
      box.innerHTML = '<div style="background:#1e2340;border:1px solid #3a4270;border-radius:16px;padding:20px;width:min(360px,92vw);color:#fff;display:grid;gap:12px">' +
        '<b>🔑 새 비밀번호</b><input id="pw-new" type="password" autocomplete="new-password" placeholder="6자 이상" style="padding:12px;border-radius:12px;border:1px solid #3a4270;background:#2a2d34;color:#fff;font-size:16px">' +
        '<input id="pw-new2" type="password" autocomplete="new-password" placeholder="한 번 더 입력" style="padding:12px;border-radius:12px;border:1px solid #3a4270;background:#2a2d34;color:#fff;font-size:16px">' +
        '<div style="display:flex;gap:8px;justify-content:flex-end"><button id="pw-no" class="ghost">취소</button><button id="pw-ok">변경</button></div></div>';
      hostEl().appendChild(box);
      box.querySelector('#pw-no').onclick = () => box.remove();
      box.querySelector('#pw-ok').onclick = async () => {
        const a = box.querySelector('#pw-new').value, b = box.querySelector('#pw-new2').value;
        if (a.length < 6) return toast('비밀번호는 6자 이상이어야 해요');
        if (a !== b) return toast('비밀번호 확인이 달라요');
        const { error } = await sb.auth.updateUser({ password: a });
        if (error) return toast('비밀번호를 바꾸지 못했어요');
        box.remove(); toast('✅ 비밀번호를 바꿨어요');
      };
    };
    /* 버그 신고 (100번): 최근 오류와 기기 정보를 자동으로 함께 보내요 */
    const ERR_LOG = [];
    const pushErr = (m, s2) => { ERR_LOG.push({ t: new Date().toISOString(), m: String(m || '').slice(0, 200), s: String(s2 || '').slice(0, 120) }); if (ERR_LOG.length > 20) ERR_LOG.shift(); };
    addEventListener('error', e => pushErr(e.message, (e.filename || '') + ':' + (e.lineno || 0)));
    addEventListener('unhandledrejection', e => pushErr('promise: ' + ((e.reason && e.reason.message) || e.reason), ''));
    $('btn-bug').onclick = () => {
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;z-index:95;background:#0a0f1ee6;display:flex;align-items:center;justify-content:center;padding:16px';
      box.innerHTML = '<div style="background:#1e293b;color:#fff;border-radius:16px;padding:16px;width:min(100%,420px);font-size:14px">'
        + '<b style="font-size:16px">🐞 버그 신고</b>'
        + '<div style="opacity:.8;margin:6px 0">무슨 일이 있었는지 짧게 적어 주세요. 기기 정보와 최근 오류는 자동으로 함께 보내요.</div>'
        + '<textarea id="bug-body" maxlength="500" style="width:100%;height:110px;border-radius:10px;border:2px solid #475569;background:#0f172a;color:#fff;padding:8px;box-sizing:border-box"></textarea>'
        + '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button id="bug-no" style="border:0;border-radius:10px;padding:10px 14px;background:#475569;color:#fff">닫기</button><button id="bug-ok" style="border:0;border-radius:10px;padding:10px 14px;background:#16a34a;color:#fff;font-weight:900">보내기</button></div></div>';
      hostEl().appendChild(box);
      const close = () => box.remove();
      box.querySelector('#bug-no').onclick = close;
      box.querySelector('#bug-ok').onclick = async () => {
        const body = box.querySelector('#bug-body').value.trim();
        if (!body) { toast('내용을 적어 주세요'); return; }
        const info = { url: location.pathname, game: curGame || null, ua: navigator.userAgent.slice(0, 200), screen: [innerWidth, innerHeight], lowfx: lowFx(), at: new Date().toISOString(), errors: ERR_LOG.slice(-20) };
        const { error } = await sb.from('bug_reports').insert({ game: curGame || null, body, info });
        if (error) { toast('보내지 못했어요. 잠시 후 다시 해 주세요'); return; }
        toast('신고를 보냈어요. 고맙습니다!'); close();
      };
    };
    /* 화질 직접 고르기 (91번): 자동 → 낮음 → 높음 순서로 바꿔요. 다음 게임 실행부터 적용돼요 */
    const FX_LABEL = { auto: '자동', low: '낮음', high: '높음' };
    const fxShow = () => { const b = $('btn-fx'); if (b) b.textContent = '🎚️ 화질: ' + FX_LABEL[localStorage.getItem('sablox_fx') || 'auto']; };
    $('btn-fx').onclick = () => {
      const cur = localStorage.getItem('sablox_fx') || 'auto';
      const next = cur === 'auto' ? 'low' : cur === 'low' ? 'high' : 'auto';
      if (next === 'auto') localStorage.removeItem('sablox_fx'); else localStorage.setItem('sablox_fx', next);
      fxShow(); toast('화질: ' + FX_LABEL[next] + ' (다음 게임부터 적용돼요)');
    };
    fxShow();
    /* 홈 화면 앱 설치 (PWA): 브라우저가 설치를 허용하면 버튼을 보여줘요 */
    let installEv = null;
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; const b = $('btn-install'); if (b) b.style.display = ''; });
    addEventListener('appinstalled', () => { installEv = null; const b = $('btn-install'); if (b) b.style.display = 'none'; });
    $('btn-install').onclick = async () => {
      if (!installEv) { toast('아이폰은 공유 버튼에서 "홈 화면에 추가"를 눌러 주세요'); return; }
      installEv.prompt(); try { await installEv.userChoice; } catch (e) {} installEv = null; $('btn-install').style.display = 'none';
    };
    /* 캐시 정리: 임시 파일을 지우고 새로고침 (로그인은 유지) */
    $('btn-cache').onclick = async () => {
      if (!(await ask('임시 파일을 지우고 새로고침할까요?\n(로그인은 그대로 유지돼요)'))) return;
      try {
        if ('serviceWorker' in navigator) { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(r => r.unregister())); }
        if ('caches' in window) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); }
      } catch (e) { /* 무시 */ }
      location.reload();
    };
    $('gr-make').onclick = async () => {
      if (!sb || !user) return;
      const nm = $('gr-name').value.trim();
      if (!nm) return toast('모둠 이름을 적어 주세요');
      const { error } = await sb.rpc('group_create', { p_name: nm });
      if (error) return toast(String(error.message).indexOf('too many') >= 0 ? '모둠은 최대 10개까지 만들 수 있어요' : '모둠을 만들지 못했어요');
      $('gr-name').value = ''; toast('👥 모둠을 만들었어요'); loadGroups();
    };
    $('btn-data').onclick = async () => {
      if (!user || !sb) return;
      if (!confirm('내 계정 정보 파일을 요청할까요? 관리자가 확인 후 알려 드려요.')) return;
      const { error } = await sb.rpc('data_request_submit');
      toast(error ? (String(error.message).indexOf('already') >= 0 ? '이미 처리 중인 요청이 있어요' : '요청하지 못했어요') : '📥 요청을 보냈어요. 관리자가 확인할게요');
    };
    // 회원 탈퇴 (본인 계정 + 본인이 만든 데이터 삭제, 되돌릴 수 없음)
    window.sbxWithdraw = async () => {
      if (!user || !sb) return;
      if (!confirm('정말 탈퇴할까요?\n계정, 게임 기록, 친구, 내가 만든 퀴즈·맵, 채팅 기록이 모두 지워지고 되돌릴 수 없어요.')) return;
      const word = prompt('탈퇴하려면 아래 칸에 "탈퇴"라고 적어 주세요. (또는 영어로 DELETE)');
      if (!['탈퇴', 'DELETE'].includes(String(word || '').trim().toUpperCase())) return toast('탈퇴를 취소했어요');
      await wipeArtFiles(user.id); // 그림 파일은 계정이 있을 때만 지울 수 있어요
      const { error } = await sb.rpc('acct_self_delete');
      if (error) return toast(/admin/.test(error.message || '') ? '관리자 계정은 여기서 탈퇴할 수 없어요. 다른 관리자에게 요청해 주세요.' : '탈퇴하지 못했어요: ' + error.message);
      try { localStorage.removeItem(BAK); } catch (x) {}
      toast('탈퇴가 끝났어요. 그동안 고마웠어요');
      try { await sb.auth.signOut(); } catch (x) {}
      setTimeout(() => location.reload(), 800);
    };
    $('btn-logout-all').onclick = async () => {
      if (!user || !sb) return;
      if (!confirm('모든 기기에서 로그아웃할까요? 이 기기도 로그아웃돼요.')) return;
      try {
        const { data: ss } = await sb.auth.getSession();
        const tok = ss && ss.session ? ss.session.access_token : '';
        const r = await fetch('/api/logout-all', { method: 'POST', headers: { Authorization: 'Bearer ' + tok } });
        if (!r.ok) return toast('모든 기기 로그아웃에 실패했어요');
      } catch (err) { return toast('인터넷 연결을 확인해 주세요'); }
      await sb.auth.signOut();
    };
    $('btn-news').onclick = async () => {
      const list = await loadUpdates();
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:100001;padding:12px';
      const rows = list.map(u => '<li style="margin:6px 0"><b>' + escRl(u[0]) + '</b> ' + escRl(u[1]) + '</li>').join('');
      box.innerHTML = '<div style="background:#1e2340;border:1px solid #3a4270;border-radius:16px;padding:20px;width:min(380px,92vw);max-height:80vh;overflow-y:auto;color:#fff"><b style="font-size:18px">📋 업데이트 내역</b><ul style="padding-left:18px;font-size:14px">' + rows + '</ul><div style="text-align:right"><button class="ghost" id="news-x">닫기</button></div></div>';
      hostEl().appendChild(box);
      box.onclick = e => { if (e.target === box) box.remove(); };
      box.querySelector('#news-x').onclick = () => box.remove();
    };
    $('btn-bio').onclick = async () => {
      if (!user) return;
      const v = prompt('소개글 (40자 이내)', (profile && profile.bio) || '');
      if (v === null) return;
      const txt = v.trim().slice(0, 40);
      const { error } = await sb.rpc('profile_set_bio', { p_bio: txt });
      if (error) return toast('소개글을 저장하지 못했어요');
      profile.bio = txt; toast('✅ 소개글을 저장했어요');
    };
    $('btn-nick').onclick = async () => {
      if (!user) return;
      const v = window.prompt('새 닉네임 (한글·영문·숫자 2~16자)', (profile && profile.display_name) || '');
      if (v === null) return;
      const nv = v.trim();
      if (!/^[가-힣a-zA-Z0-9]{2,16}$/.test(nv)) return toast('닉네임은 한글·영문·숫자 2~16자로 써 주세요');
      const { error } = await sb.from('profiles').update({ display_name: nv }).eq('id', user.id);
      if (error) return toast(/reserved/.test(error.message || '') ? '관리자·선생님처럼 보이는 닉네임은 쓸 수 없어요' : '닉네임을 바꾸지 못했어요');
      profile.display_name = nv;
      $('me-name').innerHTML = escRl(nv) + (isAdmin() ? ADMIN_CHECK_HTML() + ' · 관리자' : '') + (plusInfo && plusInfo.active ? ' ✨PLUS' : '');
      toast('✅ 닉네임을 바꿨어요');
    };
    document.addEventListener('pointerdown', e => { if (navigator.vibrate && e.target.closest && e.target.closest('button') && matchMedia('(pointer:coarse)').matches) navigator.vibrate(8); }, { passive: true });
    const netBar = document.createElement('div'); netBar.id = 'net-bar';
    netBar.style.cssText = 'display:none;position:fixed;left:0;right:0;top:0;z-index:99998;color:#fff;text-align:center;font-weight:800;padding:8px 12px;font-size:14px';
    document.body.appendChild(netBar);
    const netOff = () => { hostEl().appendChild(netBar); netBar.textContent = '연결이 끊겼어요. 다시 연결되면 자동으로 이어져요.'; netBar.style.background = '#b45309'; netBar.style.display = 'block'; };
    addEventListener('offline', netOff);
    addEventListener('online', () => { hostEl().appendChild(netBar); netBar.textContent = '다시 연결됐어요'; netBar.style.background = '#16a34a'; netBar.style.display = 'block'; clearTimeout(netBar._t); netBar._t = setTimeout(() => { netBar.style.display = 'none'; }, 2000); });
    if (!navigator.onLine) netOff();
    $('btn-plus').onclick = openPlus;
    $('btn-ib').onclick = () => { try { $('game-frame').contentWindow.postMessage({ type: 'sablox-ib-open' }, '*'); } catch (e) { /* 무시 */ } };
    $('btn-ad').onclick = () => { try { $('game-frame').contentWindow.postMessage({ type: 'sablox-ad-open' }, '*'); } catch (e) { /* 무시 */ } };
    const backToLobby = () => { detailGame = null; show('lobby'); try { renderLobby(); ensureAdminChannel(); } catch (err) { console.error(err); } };
    $('gd-back').onclick = backToLobby;
    $('gd-back2').onclick = backToLobby;
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('gdetail').classList.contains('hidden')) backToLobby(); });
    document.querySelectorAll('.gd-tabs button[data-t]').forEach(b => { b.onclick = () => { detailTab = b.dataset.t; document.querySelectorAll('.gd-tabs button[data-t]').forEach(x => x.classList.toggle('on', x === b)); renderDetailBody(); }; });
    const gdPs = document.getElementById('gd-ps'); if (gdPs) gdPs.onclick = () => { if (detailGame) openPsModal(detailGame, null); };
    $('btn-respawn').onclick = respawn;
  }

  /* ---------- 친구 ---------- */
  const gameTitle = k => (GAMES.find(g => g.key === k) || {}).title || '게임'; // 목록에 없으면 내부 코드 대신
  let frTimer = null, frSearchT = null;
  function frBtn(label, fn, cls) { const b = document.createElement('button'); b.type = 'button'; b.className = cls || 'ghost'; b.textContent = label; b.style.padding = '4px 10px'; b.onclick = fn; return b; }
  function frRow(title, sub, u) {
    const r = document.createElement('div');
    r.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between;background:rgba(255,255,255,.08);border-radius:10px;padding:8px 10px;max-width:100%;box-sizing:border-box';
    const t = document.createElement('div'); t.style.cssText = 'min-width:120px;flex:1 1 140px;font-size:13px;word-break:keep-all';
    const b = document.createElement('b'); b.textContent = title; t.appendChild(b);
    if (u && u.username && isAdminName(u.username)) b.insertAdjacentHTML('beforeend', ADMIN_CHECK_HTML());
    if (u && u.config) { const th = avatarThumb(u.config); if (th) { const im = document.createElement('img'); im.src = th; im.alt = ''; im.style.cssText = 'width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.12);flex:0 0 auto;object-fit:cover;object-position:50% 20%'; r.appendChild(im); } }
    if (sub) { const s2 = document.createElement('div'); s2.style.cssText = 'font-size:11px;opacity:.8'; s2.textContent = sub; t.appendChild(s2); }
    const act = document.createElement('div'); act.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;flex:0 1 auto;max-width:100%';
    r.appendChild(t); r.appendChild(act); r.act = act; return r;
  }
  async function frMsgAct(promise, okText) {
    const { error } = await promise;
    msg('fr-msg', error ? (/no such user/.test(error.message) ? '그런 유저가 없어요.' : '실패: ' + error.message) : (okText || ''));
    await loadFriends(); if ($('fr-q').value.trim()) searchFriends();
  }
  function faceSvg(skin, hair) {
    const sk = skin || AV.DEFAULT_SKIN, p = AV.parse(hair), cat = AV.CATS.find(c => c.key === 'hair');
    const hc = p && cat ? (AV.colorsOf(cat, cat.designs[p.d])[p.c] || {}).hex : '#3b2a1c';
    return `<svg viewBox="0 0 52 52"><rect width="52" height="52" fill="#3a4478"/><rect x="12" y="10" width="28" height="28" rx="4" fill="${sk}"/><rect x="11" y="8" width="30" height="10" rx="3" fill="${hc || '#3b2a1c'}"/><rect x="19" y="24" width="4" height="5" fill="#1f2937"/><rect x="29" y="24" width="4" height="5" fill="#1f2937"/><rect x="22" y="32" width="8" height="2" fill="#7c2d12"/><rect x="14" y="40" width="24" height="12" rx="4" fill="#6b7280"/></svg>`;
  }
  function renderStrip(fr) {
    $('fr-count').textContent = fr.length; $('fr-on').textContent = fr.filter(u => u.online).length;
    const bar = $('fr-bar'); bar.innerHTML = '';
    if (!fr.length) { bar.innerHTML = '<small style="opacity:.7;padding:8px 4px">아직 친구가 없어요. 위의 + 버튼으로 친구를 추가해 보세요.</small>'; }
    fr.forEach(u => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fr-item' + (u.online ? '' : ' off');
      b.title = u.online && u.game ? `${gameTitle(u.game)} 하는 중` : '오프라인';
      b.innerHTML = `<span class="fr-face" style="overflow:hidden">${faceOf(u)}${u.online ? '<i></i>' : ''}</span><small></small>`;
      const fsm = b.querySelector('small');
      fsm.textContent = u.display_name || u.username;
      // 이름을 ...으로 줄이지 않고 전체 이름을 보여 줘요 (관리자는 체크마크까지 함께)
      fsm.style.cssText = 'max-width:84px;overflow:visible;text-overflow:clip;white-space:normal;word-break:keep-all;text-align:center';
      if (u.username && isAdminName(u.username)) { fsm.style.cssText = 'max-width:none;overflow:visible;text-overflow:clip;white-space:nowrap;text-align:center'; fsm.insertAdjacentHTML('beforeend', ADMIN_CHECK_HTML()); }
      b.onclick = () => {
        const nm = u.display_name || u.username;
        if (u.online && u.game) { if (confirm(`${nm} 님이 ${gameTitle(u.game)} 하는 중이에요. 함께할까요?`)) joinFriend(u); }
        else openFriends();
      };
      bar.appendChild(b);
    });
  }
  async function loadFriends() {
    if (!user) return;
    const { data, error } = await sb.rpc('friend_list');
    if (error) return;
    const list = data || [], inc = list.filter(x => x.rel === 'received'), fr = list.filter(x => x.rel === 'friend'), out = list.filter(x => x.rel === 'sent');
    const bd = $('fr-badge'); bd.textContent = inc.length; bd.classList.toggle('hidden', !inc.length);
    friendsCache = fr; renderStrip(fr);
    const ci = $('fr-in'), cl = $('fr-list'); ci.innerHTML = ''; cl.innerHTML = '';
    if (!inc.length) ci.innerHTML = '<small style="opacity:.6">없음</small>';
    inc.forEach(u => {
      const r = frRow(u.display_name || u.username, '@' + u.username);
      r.act.appendChild(frBtn('수락', () => frMsgAct(sb.rpc('friend_respond', { p_username: u.username, p_accept: true }), '친구가 되었어요!'), 'primary'));
      r.act.appendChild(frBtn('거절', () => frMsgAct(sb.rpc('friend_respond', { p_username: u.username, p_accept: false }))));
      ci.appendChild(r);
    });
    if (!fr.length && !out.length) cl.innerHTML = '<small style="opacity:.6">아직 친구가 없어요. 위에서 검색해 보세요.</small>';
    fr.forEach(u => {
      const r = frRow((u.online ? '🟢 ' : '⚪ ') + (u.display_name || u.username), u.online ? `${gameTitle(u.game)} 하는 중${u.room ? ' · ' + u.room : ''}` : '오프라인', u);
      if (u.online && u.game) r.act.appendChild(frBtn('함께하기', () => joinFriend(u), 'primary'));
      { const g = frBtn('🎁 선물', () => giftFriend(u), 'ghost'); g.title = '친구에게 ♦ 선물하기'; r.act.appendChild(g); }
      { const c = frBtn('💌 카드', () => window.SABLOX_CARDS && window.SABLOX_CARDS.send(u), 'ghost'); c.title = '칭찬 카드 보내기'; r.act.appendChild(c); }
      { const p = frBtn('🪪 프로필', () => openProfileCard(u.username), 'ghost'); p.title = '프로필 카드 보기'; r.act.appendChild(p); }
      if (isAdmin()) r.act.appendChild(frBtn('🏷 칭호', () => setTitleFor(u), 'ghost'));
      { const mb = frBtn('💬 대화', () => window.SABLOX_SOCIAL && window.SABLOX_SOCIAL.dm(u), 'ghost'); mb.dataset.dmbtn = u.username; r.act.appendChild(mb); }
      if (!isAdminName(u.username)) { const rb = frBtn('🚩 신고', () => window.SABLOX_LIVE && window.SABLOX_LIVE.report({ kind: 'user', ref: u.username }), 'ghost'); rb.title = '신고하기'; r.act.appendChild(rb); }
      { const db = frBtn('🗑 삭제', () => { if (confirm((u.display_name || u.username) + ' 님을 친구에서 삭제할까요?')) frMsgAct(sb.rpc('friend_remove', { p_username: u.username })); }, 'ghost'); db.title = '친구 삭제'; db.style.color = '#f87171'; db.style.borderColor = '#f87171'; r.act.appendChild(db); }
      cl.appendChild(r);
    });
    out.forEach(u => {
      const r = frRow(u.display_name || u.username, '요청 보냄 · 수락 대기 중');
      r.act.appendChild(frBtn('취소', () => frMsgAct(sb.rpc('friend_remove', { p_username: u.username }))));
      cl.appendChild(r);
    });
  }
  async function searchFriends() {
    const q = $('fr-q').value.trim(), box = $('fr-results'); box.innerHTML = '';
    if (!q) return;
    const { data, error } = await sb.rpc('search_users', { p_q: q });
    if (error) return msg('fr-msg', '검색 실패');
    if (!(data || []).length) box.innerHTML = '<small style="opacity:.6">검색 결과가 없어요.</small>';
    (data || []).forEach(u => {
      const r = frRow(u.display_name || u.username, '@' + u.username);
      if (u.rel === 'none') r.act.appendChild(frBtn('친구 추가', () => frMsgAct(sb.rpc('friend_request', { p_username: u.username }), '친구 요청을 보냈어요.'), 'primary'));
      else if (u.rel === 'received') r.act.appendChild(frBtn('수락', () => frMsgAct(sb.rpc('friend_respond', { p_username: u.username, p_accept: true }), '친구가 되었어요!'), 'primary'));
      else { const t = document.createElement('small'); t.textContent = u.rel === 'friend' ? '친구' : '요청 보냄'; r.act.appendChild(t); }
      box.appendChild(r);
    });
  }
  async function joinFriend(u) {
    const g = GAMES.find(x => x.key === u.game);
    if (!g) return msg('fr-msg', '이 게임으로는 이동할 수 없어요.');
    const isPs = typeof u.room === 'string' && u.room.indexOf('PS-') === 0;
    if (isPs && !(await psEnterCheck(u.room))) return;
    $('friends-box').style.display = 'none'; clearInterval(frTimer);
    if (isPs) { pendingRoom = u.room; launch(g, u.room); return; }
    launch(g, g.key === 'egg' || g.key === 'speeddraw' ? (u.room || '') : undefined);
  }

  /* ---------- 비공개 서버 ---------- */
  const VIS_LABEL = { owner: '나만', list: '내가 추가한 사용자', friends: '친구만' };
  function psDenied(m) { toast(/not found/.test(String(m)) ? '없는 비공개 서버예요' : '서버 접근권한이 없습니다. 서버 주인에게 물어보세요'); return false; }
  async function psEnterCheck(code) {
    if (!sb || !user) return false;
    const { error } = await sb.rpc('ps_enter', { p_code: code });
    if (error) return psDenied(error.message);
    return true;
  }
  async function enterPs(g, code) {
    if (!(await psEnterCheck(code))) return;
    pendingRoom = code; launch(g, code);
  }
  async function loadMyPs(g, el) {
    if (!sb || !user) return;
    const { data, error } = await sb.rpc('ps_list', { p_game: g.key });
    if (error) { el.textContent = '비공개 서버 목록을 불러오지 못했어요'; return; }
    const rows = data || [];
    el.innerHTML = '';
    if (!rows.length) return;
    const h = document.createElement('div'); h.style.cssText = 'font-weight:800;margin:6px 0'; h.textContent = '🔐 내 비공개 서버'; el.appendChild(h);
    rows.forEach(r => {
      const row = document.createElement('div'); row.className = 'gd-row';
      const t = document.createElement('span'); t.style.cssText = 'flex:1;min-width:0;overflow-wrap:anywhere';
      t.textContent = '🔒 ' + r.r_code + ' · ' + (VIS_LABEL[r.r_vis] || r.r_vis) + (r.r_vis === 'list' && r.r_names ? ' (' + r.r_names + ')' : '');
      const go = document.createElement('button'); go.textContent = '입장'; go.onclick = () => enterPs(g, r.r_code);
      const st = document.createElement('button'); st.textContent = '⚙️'; st.title = '권한 설정'; st.onclick = () => openPsModal(g, r);
      const del = document.createElement('button'); del.textContent = '🗑'; del.title = '삭제';
      del.onclick = async () => {
        if (!confirm('이 비공개 서버를 삭제할까요? 지금 들어와 있는 사람은 로비로 나가게 돼요.')) return;
        const { error: e2 } = await sb.rpc('ps_delete', { p_code: r.r_code });
        if (e2) return toast('삭제하지 못했어요');
        toast('비공개 서버를 삭제했어요'); loadMyPs(g, el);
      };
      row.append(t, go, st, del); el.appendChild(row);
    });
  }
  function openPsModal(g, existing) {
    const old = document.getElementById('ps-modal'); if (old) old.remove();
    const box = document.createElement('div'); box.id = 'ps-modal';
    box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:100041;padding:12px;box-sizing:border-box';
    box.innerHTML = '<div style="background:#1e2340;border:1px solid #3a4270;border-radius:16px;padding:18px;width:min(420px,94vw);max-height:85vh;overflow-y:auto;display:grid;gap:10px;color:#fff;box-sizing:border-box">'
      + '<div style="display:flex;justify-content:space-between;align-items:center"><b id="ps-t" style="font-size:17px;color:inherit"></b><button id="ps-x" style="background:none;border:0;color:inherit;font-size:18px;cursor:pointer" aria-label="닫기">×</button></div>'
      + '<label style="font-size:13px">공개 범위 <select id="ps-v" style="width:100%;padding:9px;border-radius:10px;border:0;background:#0f172a;color:#fff;margin-top:4px"><option value="owner">나만</option><option value="list">내가 추가한 사용자</option><option value="friends">친구만</option></select></label>'
      + '<label id="ps-nl" style="font-size:13px">들어올 사용자 이름 (쉼표로 구분)<textarea id="ps-n" rows="3" placeholder="예: 홍길동, kimjiyoo" style="width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:0;background:#0f172a;color:#fff;margin-top:4px"></textarea></label>'
      + '<p id="ps-m" style="margin:0;min-height:18px;font-size:13px;color:#fca5a5"></p>'
      + '<button id="ps-go" style="padding:10px;border-radius:10px;border:0;background:#60a5fa;color:#111;font-weight:900;cursor:pointer"></button></div>';
    document.body.appendChild(box);
    const v = box.querySelector('#ps-v'), nl = box.querySelector('#ps-nl'), nIn = box.querySelector('#ps-n'), m = box.querySelector('#ps-m'), go = box.querySelector('#ps-go');
    box.querySelector('#ps-t').textContent = existing ? '⚙️ 비공개 서버 권한 설정' : '🔒 비공개 서버 만들기 · ' + g.title;
    go.textContent = existing ? '저장' : '만들고 입장';
    v.value = existing ? existing.r_vis : 'owner';
    if (existing && existing.r_names) nIn.value = existing.r_names;
    const sync = () => { nl.style.display = v.value === 'list' ? 'grid' : 'none'; };
    v.onchange = sync; sync();
    const close = () => box.remove();
    box.querySelector('#ps-x').onclick = close;
    box.addEventListener('click', e => { if (e.target === box) close(); });
    go.onclick = async () => {
      const vis = v.value;
      let ids = [];
      if (vis === 'list') {
        const names = nIn.value.split(',').map(x => x.trim()).filter(Boolean);
        if (!names.length) return (m.textContent = '들어올 사용자 이름을 적어 주세요');
        m.style.color = '#e2e8f0'; m.textContent = '사용자를 찾는 중...';
        const found = await Promise.all(names.map(n => findUserByName(n)));
        const miss = names.filter((n, i) => !found[i]);
        if (miss.length) { m.style.color = '#fca5a5'; return (m.textContent = '찾지 못한 사용자: ' + miss.join(', ')); }
        ids = found.map(u => u.id);
      }
      go.disabled = true; m.textContent = '';
      if (existing) {
        const { error } = await sb.rpc('ps_update', { p_code: existing.r_code, p_vis: vis, p_allow: ids });
        go.disabled = false;
        if (error) return (m.textContent = '저장하지 못했어요: ' + error.message);
        toast('권한을 저장했어요'); close(); renderDetailBody(); return;
      }
      const { data: code, error } = await sb.rpc('ps_create', { p_game: g.key, p_vis: vis, p_allow: ids });
      go.disabled = false;
      if (error) return (m.textContent = '만들지 못했어요: ' + error.message);
      close(); enterPs(g, code);
    };
  }
  /* ---------- 업데이트 내역 (최신이 위) ---------- */
  const UPDATES = [
    ['12/21', '📊 공지 투표 추가: 관리자가 질문과 선택지 2~5개, 투표 시간(분 단위)을 정하면 모든 사용자 화면 상단에 떠요'],
    ['12/21', '📣 관리자 공지: 화면 상단의 📣 공지 버튼으로 전체 공지를 보내고, 게임 안에서도 공지가 보여요'],
    ['12/21', '🔵 관리자 파란 체크마크: 닉네임, 친구 목록, 학생별 기록, 상단 공지 바에 표시'],
    ['12/21', '👤 공지 보내는 이름을 김지유 관리자 또는 Emoty 관리자 중에서 고를 수 있어요'],
    ['12/21', '💬 전체 채팅 상단 바: 모든 화면 위에 7초 동안 메시지가 떠요 (채팅 쓰기는 관리자만)'],
    ['12/21', '🗺️ 점프맵 관리자 기능: 학생 맵을 관리자가 고쳐 저장하고, 맵 플레이에서 날기·무적 사용'],
    ['12/21', '📋 선생님 대시보드: 신고함·이상 기록 바로가기, 학생별 기록 검색, 게임 잠금 검색'],
    ['12/21', '⚙️ 계정·설정 창을 4개 묶음으로 정리하고, 관리자 도구를 위쪽에 모음'],
    ['12/21', '🎁 선물 달력: 날짜별 수령 완료·놓침·오늘·예정 표시, 닫기 버튼 위치 정리'],
    ['12/21', '🤝 거래소: 경매 빈 상태 안내, 보낸 제안 목록 추가'],
    ['12/21', '🎨 밝은 테마 전면 정리: 로그인·로비·게임 카드·공지·아바타 화면의 글씨와 배경 대비 개선'],
    ['12/21', '🏆 아바타 아이템 카드: 종류 아이콘과 짧은 이름으로 구분'],
    ['12/21', '🎮 게임 전체화면에서도 공지·투표 바가 보이게 수정'],
    ['12/20', '🦖 밝은 테마 전용 스타일 분리, 공지·소식·게임 카드 글씨 가독성 수정'],
    ['12/19', '💩 똥 장사 타이쿤: 폰 가로 화면에서 메뉴 탭을 한 줄 가로 스크롤로 정리'],
    ['12/18', '♟️ 체스: 김지유AI(스톡피시 19) 대결과 나의 승률 표시, 제미나이 대결 추가'],
    ['12/18', '💎 보물찾기: 실시간 순위판, 보물 찾은 순서 표시, 관리자 즉시 끝내기'],
    ['12/18', '🏗️ 타워봇: 위치 기준 점프와 직접 플레이한 조작 재생 추가'],
    ['12/17', '🏎️ 레이싱 카트 추가: 혼자 기록 도전 또는 방 코드로 최대 8명이 함께 경주, 바퀴 수 선택'],
    ['12/17', '🧠 실시간 퀴즈 대결 추가: 선생님이 방 코드로 문제를 내고 학생들이 실시간으로 맞혀요, 정답자에게 루비 지급'],
    ['12/16', '💎 보물찾기 추가: 방 코드로 최대 28명이 넓은 맵에서 보물 찾기, 순위 리더보드와 별점'],
    ['12/16', '⚽ 축구 로비 6대6 전면 개편: 3D 운동장 로비, 경기 게시판, 스킬 9종 상점'],
    ['12/16', '🛡️ 김화진선생님 계정 최고 관리자 권한 추가'],
    ['12/15', '자동그리기 AI 장면 추가, 더보기 패널 스크롤, 크리스마스 배경'],
    ['12/15', '소개글·칭호·루비 선물(하루 600)·시즌 테마·화질 자동 낮춤'],
    ['12/15', '비밀번호 변경과 캐시 정리 버튼 추가'],
    ['12/14', '로비 검색·태그 필터, 밝은 테마, 게임 도움말 추가'],
  ];
  /* 업데이트 내역은 public/updates.json 에서 가져와요 (커밋의 "업데이트:" 줄이 자동으로 추가됨). 실패하면 위 목록을 써요. */
  async function loadUpdates() {
    try {
      const r = await fetch('/updates.json?v=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('bad');
      const j = await r.json();
      if (Array.isArray(j) && j.length) return j;
    } catch (e) { /* 아래 기본 목록 사용 */ }
    return UPDATES;
  }
  /* ---------- 프로필 카드 · 선물 · 칭호 ---------- */
  function openProfileCard(username) {
    sb.from('profiles').select('username,display_name,bio,title').eq('username', username).maybeSingle().then(({ data }) => {
      if (!data) return toast('프로필을 불러오지 못했어요');
      const old = document.getElementById('pcard'); if (old) old.remove();
      const box = document.createElement('div'); box.id = 'pcard';
      box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:100001;padding:12px';
      const t = data.title ? '<div style="color:#fbbf24;font-weight:900">🏷 ' + escRl(data.title) + '</div>' : '';
      box.innerHTML = '<div style="background:#1e2340;border:1px solid #3a4270;border-radius:16px;padding:20px;width:min(340px,92vw);color:#fff;display:grid;gap:8px">' + t +
        '<b style="font-size:20px">' + escRl(data.display_name || data.username) + '</b><small style="opacity:.7">@' + escRl(data.username) + '</small>' +
        '<p style="margin:6px 0;white-space:pre-wrap">' + escRl(data.bio || '소개글이 없어요.') + '</p>' +
        '<div style="text-align:right"><button class="ghost" id="pcard-x">닫기</button></div></div>';
      hostEl().appendChild(box);
      box.onclick = e => { if (e.target === box) box.remove(); };
      box.querySelector('#pcard-x').onclick = () => box.remove();
    });
  }
  async function giftFriend(u) {
    const v = prompt('선물할 루비 (하루 최대 600)', '100');
    if (v === null) return;
    const n = Math.floor(Number(v));
    if (!(n > 0)) return toast('1 이상의 숫자를 입력해 주세요');
    if (!confirm('♦ ' + n.toLocaleString('ko-KR') + '을 ' + (u.display_name || u.username) + '님에게 선물할까요? 되돌릴 수 없어요.')) return;
    const { data, error } = await sb.rpc('gift_robux', { p_username: u.username, p_amount: n });
    if (error) {
      const m = String(error.message || '');
      return toast(m.indexOf('limit') >= 0 ? '오늘 선물 한도(600)를 넘었어요' : m.indexOf('not enough') >= 0 ? '루비가 부족해요' : '선물하지 못했어요');
    }
    if (!isAdmin()) { profile.robux = data; setRobux(); }
    toast('🎁 선물을 보냈어요!');
  }
  async function setTitleFor(u) {
    const v = prompt('칭호 (10자 이내, 비우면 없애요)', u.title || '');
    if (v === null) return;
    const { error } = await sb.rpc('title_set', { p_username: u.username, p_title: v.trim().slice(0, 10) });
    toast(error ? '칭호를 바꾸지 못했어요' : '🏷 칭호를 바꿨어요');
  }
  /* ---------- 모둠 그룹: 친구 중에서 모둠을 만들어요 (23번, 선생님·학생 모두) ---------- */
  let curGroup = null;
  async function loadGroups() {
    if (!sb || !user) return;
    const box = $('gr-list'); if (!box) return;
    const { data, error } = await sb.rpc('group_list');
    if (error) { box.innerHTML = '<small style="opacity:.6">모둠을 불러오지 못했어요</small>'; return; }
    box.innerHTML = '';
    if (!(data || []).length) box.innerHTML = '<small style="opacity:.6">아직 모둠이 없어요. 위에서 만들어 보세요.</small>';
    (data || []).forEach(g => {
      const b = document.createElement('button');
      b.className = 'ghost'; b.style.textAlign = 'left';
      b.textContent = '👥 ' + g.name + ' · ' + g.members + '명' + (g.role === 'owner' ? ' · 모둠장' : '');
      b.onclick = () => openGroup(g);
      box.appendChild(b);
    });
  }
  async function openGroup(g) {
    curGroup = g;
    const det = $('gr-detail'); det.style.display = 'grid';
    const { data, error } = await sb.rpc('group_members_of', { p_group: g.id });
    if (error) { det.innerHTML = '<small>멤버를 불러오지 못했어요</small>'; return; }
    det.innerHTML = '<b></b><div id="gr-mem" style="display:grid;gap:4px;font-size:14px"></div>' +
      '<div style="display:flex;gap:6px"><input id="gr-add" maxlength="20" placeholder="추가할 친구 아이디" autocomplete="off" style="flex:1"><button id="gr-add-b" class="ghost">추가</button></div>' +
      '<div style="display:flex;justify-content:space-between;gap:6px"><button id="gr-leave" class="ghost">모둠 나가기</button><button id="gr-hide" class="ghost">닫기</button></div>';
    det.querySelector('b').textContent = '👥 ' + g.name;
    det.querySelector('#gr-mem').innerHTML = (data || []).map(m => '<div>' + (m.role === 'owner' ? '👑 ' : '') + escRl(m.display_name || m.username) + ' <small style="opacity:.6">@' + escRl(m.username) + '</small></div>').join('');
    det.querySelector('#gr-hide').onclick = () => { det.style.display = 'none'; curGroup = null; };
    det.querySelector('#gr-add-b').onclick = async () => {
      const u = det.querySelector('#gr-add').value.trim(); if (!u) return;
      const { error: e2 } = await sb.rpc('group_add', { p_group: g.id, p_username: u });
      if (e2) return toast(String(e2.message).indexOf('friends') >= 0 ? '친구만 모둠에 넣을 수 있어요' : String(e2.message).indexOf('full') >= 0 ? '모둠 인원(30명)이 가득 찼어요' : '추가하지 못했어요');
      openGroup(g); loadGroups();
    };
    det.querySelector('#gr-leave').onclick = async () => {
      if (!confirm('이 모둠에서 나갈까요?')) return;
      const { error: e3 } = await sb.rpc('group_leave', { p_group: g.id });
      if (e3) return toast('나가지 못했어요');
      det.style.display = 'none'; curGroup = null; loadGroups();
    };
  }
  function openFriends() {
    $('friends-box').style.display = 'flex'; msg('fr-msg', ''); $('fr-q').value = ''; $('fr-results').innerHTML = ''; loadGroups();
    loadFriends(); clearInterval(frTimer); frTimer = setInterval(loadFriends, 10000);
  }
  setInterval(() => { if (user && !$('lobby').classList.contains('hidden') && $('friends-box').style.display !== 'flex') loadFriends(); }, 30000);

  /* ---------- 새 버전 자동 확인 (20초마다) ---------- */
  let buildId = null, reloading = false;
  async function checkVersion() {
    if (reloading) return;
    try {
      const r = await fetch('/api/version?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const v = (await r.json()).v;
      if (buildId === null) { buildId = v; return; }
      if (v && v !== buildId) {
        reloading = true;
        const fr = $('game-frame');
        try { if (fr && fr.contentWindow) fr.contentWindow.postMessage({ type: 'sablox-flush' }, '*'); } catch (e) { /* ignore */ }
        setTimeout(() => location.reload(), 1200);
      }
    } catch (e) { /* 오프라인이면 다음에 */ }
  }
  setInterval(checkVersion, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(); });
  checkVersion();

  /* 기기 성능 + 연결 상태(느린 망·데이터 절약)로 화질 낮춤 (43·97번) */
  function lowFx() {
    const o = localStorage.getItem('sablox_fx');
    if (o === 'low') return true;
    if (o === 'high') return false;
    const c = navigator.connection || {};
    return (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || /2g|3g/.test(c.effectiveType || '') || !!c.saveData;
  }
  /* ---------- 시즌 테마 (한국 시간 기준 월) ---------- */
  const SEASONS = { 12: 'xmas', 1: 'snow', 2: 'cherry' };
  function applySeason() {
    const m = new Date(Date.now() + 9 * 3600e3).getUTCMonth() + 1;
    if (SEASONS[m]) document.documentElement.dataset.season = SEASONS[m]; else delete document.documentElement.dataset.season;
  }

  /* 사용 중에 로그인이 풀리면 화면을 바로 바꾸지 않고 먼저 알려 줘요 */
  function watchSession() {
    const signOut = sb.auth.signOut;
    if (signOut) sb.auth.signOut = function () { leavingAuth = true; return signOut.apply(sb.auth, arguments); };
    if (!sb.auth.onAuthStateChange) return;
    sb.auth.onAuthStateChange(event => {
      if (event === 'SIGNED_IN') leavingAuth = false;
      if (event !== 'SIGNED_OUT' || leavingAuth || !user || $('session-over')) return;
      const o = document.createElement('div'); o.id = 'session-over'; o.setAttribute('role', 'alertdialog');
      o.style.cssText = 'position:fixed;inset:0;z-index:2147483001;background:#000b;display:flex;align-items:center;justify-content:center;padding:16px';
      o.innerHTML = '<div style="background:#1e2340;border:1px solid #3a4270;border-radius:18px;padding:24px;max-width:360px;text-align:center;color:#fff"><p style="margin:0 0 16px;font-weight:800;line-height:1.6">세션이 만료되었습니다. 다시 로그인해 주세요.</p><button type="button" style="padding:12px 22px;border-radius:12px;font-weight:800;cursor:pointer">다시 로그인</button></div>';
      o.querySelector('button').onclick = () => location.reload();
      document.body.appendChild(o);
    });
  }

  function init() {
    applySeason();
    if (!cfg.url || !cfg.key || !window.supabase) {
      showAuth('login');
      return msg('lg-msg', 'Render 환경변수 SUPABASE_URL과 SUPABASE_ANON_KEY를 설정해야 해요.');
    }
    /* 자동 로그인: 켜면 이 기기(localStorage)에 계속 남고, 끄면 브라우저 탭을 닫을 때 로그아웃(sessionStorage) */
    const autoOn = () => { try { return localStorage.getItem('sablox_auto') !== '0'; } catch (e) { return true; } };
    const authStore = {
      getItem: k => (autoOn() ? localStorage : sessionStorage).getItem(k),
      setItem: (k, v) => (autoOn() ? localStorage : sessionStorage).setItem(k, v),
      removeItem: k => { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) { /* 무시 */ } }
    };
    sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { storage: authStore } });
    try { if ($('lg-keep')) $('lg-keep').checked = autoOn(); } catch (e) { /* 무시 */ }
    if (cfg.relay && window.SABLOX_RELAY_API) window.SABLOX_RELAY_API.install(sb); // 교실 중계 서버로 접속한 경우 멀티플레이는 중계 서버를 사용
    window.SABLOX_CORE = { help: k => GAME_HELP[k], refreshGames: () => { const l = $('game-list'); if (l && l.children.length) renderGameCards(l); }, updates: () => UPDATES, launchWith: (g, f) => { nextFlags = f; launch(g); }, spectate: u => { const g = GAMES.find(x => x.key === u.game); if (!g) return; nextFlags = { spectate: u.username }; joinFriend(u).then(() => toast('👀 ' + (u.display_name || u.username) + ' 친구를 따라가며 봐요')); }, runAdminCmd: t => runAdminCmd(t, { style: {}, set textContent(v) { if (v) toast(String(v)); } }, () => {}), isAdmin: () => isAdmin(), avatar: () => avatar, sb: () => sb, user: () => user, profile: () => profile, isAdmin, ask, games: () => GAMES, detailKey: () => detailGame && detailGame.key, friends: () => friendsCache, joinFriend: u => joinFriend(u), launchKey: k => { const g = GAMES.find(x => x.key === k); if (g) openDetail(g); }, setBalance: n => { if (profile && !isAdmin()) { profile.robux = n; setRobux(); } }, teleportAll: k => { if (!isAdmin() || !user) return false; const g = GAMES.find(x => x.key === k); if (!g) return false; scEnsure(); sigSend(scChan, 'bring', { all: true, from: user.id, game: g.key, room: '' }); if (curGame) leaveGame(); launch(g); return true; } };
    watchSession();
    bindEvents();
    start();
  }
  init();
})();
