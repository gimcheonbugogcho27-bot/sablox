/* 글로벌 운영 기능: 약관 동의 · 신고/신고함 · 소식·이벤트 · 튜토리얼 · 앱 설치(PWA) · 게임 링크 공유 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lang = () => (window.I18N && window.I18N.lang) || 'ko';
  // 예전에 써 둔 소식의 옛 이름은 화면에서 새 이름으로 보여 줘요
  const pick = o => String((o && (o[lang()] || o.en || o.ko || Object.values(o)[0])) || '').replace(/사블록스/g, '플록스랜드').replace(/sablox/gi, 'FloxLand');
  const TERMS_VER = 1, DEEP = (new URLSearchParams(location.search).get('game') || '').replace(/[^a-z0-9]/g, '');
  const IN = () => U().IN, BTN = () => U().BTN, GH = () => U().GH;
  let deepDone = false, installEv = null, newsCache = [];

  /* ---------- 오류 자동 보고 ---------- */
  const errSeen = {};
  window.SABLOX_ERR = function (game, msg, src) {
    try { const k = game + msg; if (errSeen[k] || Object.keys(errSeen).length > 20 || !C() || !C().user()) return; errSeen[k] = 1; C().sb().rpc('log_client_error', { p_game: game, p_msg: msg, p_src: src || '', p_ua: navigator.userAgent }).then(() => {}, () => {}); } catch (e) { /* 무시 */ }
  };
  addEventListener('error', e => window.SABLOX_ERR('platform', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', e => window.SABLOX_ERR('platform', 'promise: ' + (e.reason && (e.reason.message || e.reason)), ''));

  /* ---------- 서비스 워커 / 설치 ---------- */
  if ('serviceWorker' in navigator) addEventListener('load', () => { try { navigator.serviceWorker.register('/sw.js').catch(() => {}); } catch (e) { /* 무시 */ } });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; const b = $('sb-install'); if (b) b.style.display = ''; });
  addEventListener('appinstalled', () => { installEv = null; const b = $('sb-install'); if (b) b.style.display = 'none'; });

  /* ---------- 약관 동의 ---------- */
  async function checkTerms() {
    try {
      const { data } = await C().sb().from('profiles').select('terms_ver').eq('id', C().user().id).maybeSingle();
      if (!data || (data.terms_ver || 0) >= TERMS_VER) return;
      const el = U().modal('terms-box', '');
      el.parentNode.onclick = null;
      el.innerHTML = '<b style="font-size:18px">📜 이용약관 · 개인정보 안내</b><div style="line-height:1.6;font-size:14px">FloxLand를 계속 이용하려면 아래 내용에 동의해 주세요.<br>• <a href="/terms.html" target="_blank" style="color:#7dd3fc">이용약관</a><br>• <a href="/privacy.html" target="_blank" style="color:#7dd3fc">개인정보 처리방침</a><br>• 만 14세 미만은 보호자(선생님 포함)의 동의가 필요해요.</div><label style="font-size:14px"><input type="checkbox" id="tm-ck"> 위 내용을 읽었고 동의해요</label><button id="tm-go" style="' + BTN() + ';opacity:.5">동의하고 시작하기</button><button id="tm-out" style="' + GH() + '">로그아웃</button>';
      $('tm-ck').onchange = () => { $('tm-go').style.opacity = $('tm-ck').checked ? 1 : .5; };
      $('tm-go').onclick = async () => { if (!$('tm-ck').checked) return; await C().sb().rpc('accept_terms', { p_ver: TERMS_VER }); U().close('terms-box'); tutorial(true); };
      $('tm-out').onclick = async () => { await C().sb().auth.signOut(); location.reload(); };
    } catch (e) { /* 무시 */ }
  }

  /* ---------- 신고 ---------- */
  const REASONS = ['욕설·괴롭힘', '부적절한 그림·내용', '개인정보 노출', '사기·해킹 시도', '기타'];
  function report(o) {
    const el = U().modal('rep-box', '<b>🚩 신고하기</b><div style="font-size:13px;opacity:.8">허위 신고는 제재받을 수 있어요. 선생님(관리자)이 확인해요.</div><select id="rp-r" style="' + IN() + '">' + REASONS.map(r => '<option>' + r + '</option>').join('') + '</select><textarea id="rp-d" maxlength="300" rows="3" placeholder="자세한 내용 (선택)" style="' + IN() + '"></textarea><p id="rp-m" class="msg"></p><div style="display:flex;gap:8px"><button id="rp-go" style="' + BTN() + '">신고 보내기</button><button id="rp-x" style="' + GH() + '">취소</button></div>');
    el.parentElement.style.zIndex = '100004'; // 게임 화면 위에 띄워요
    $('rp-x').onclick = () => U().close('rep-box');
    $('rp-go').onclick = async () => {
      const r = await C().sb().rpc('report_submit', { p_kind: o.kind || 'other', p_target: o.target || null, p_ref: String(o.ref || ''), p_reason: $('rp-r').value, p_detail: [o.detail, $('rp-d').value.trim()].filter(Boolean).join(' / ') });
      if (r.error) return ($('rp-m').textContent = /too many/.test(r.error.message) ? '오늘은 더 신고할 수 없어요.' : '신고하지 못했어요.');
      U().close('rep-box'); U().toast('✅ 신고를 보냈어요. 고마워요!');
    };
  }
  async function adminReports(status) {
    status = status || 'open';
    const el = U().modal('repl-box', '<b>🚩 신고함</b><p>불러오는 중...</p>');
    el.parentElement.style.zIndex = '100004';
    const { data, error } = await C().sb().rpc('report_list', { p_status: status });
    if (error) { el.innerHTML = '<b>🚩 신고함</b><p>불러오지 못했어요.</p>'; return; }
    const kindName = { user: '유저', quiz: '퀴즈', map: '맵', drawing: '그림', chat: '채팅', other: '기타' };
    el.innerHTML = '<div style="display:flex;justify-content:space-between"><b>🚩 신고함</b><button id="rl-x" style="' + GH() + '">닫기</button></div><div style="display:flex;gap:6px"><button id="rl-o" style="' + (status === 'open' ? BTN() : GH()) + '">처리 전</button><button id="rl-a" style="' + (status === 'all' ? BTN() : GH()) + '">전체</button></div>' +
      ((data || []).map(r => '<div style="background:#12162c;border-radius:12px;padding:10px;display:grid;gap:6px;font-size:13px"><div><b>[' + kindName[r.kind] + '] ' + esc(r.reason) + '</b> · ' + new Date(r.created_at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + (r.status !== 'open' ? ' · ' + (r.status === 'done' ? '처리됨' : '기각') : '') + '</div><div>신고한 사람: ' + esc(r.reporter_name || '?') + (r.target_name ? ' → 대상: <b>' + esc(r.target_name) + '</b>' : '') + '</div>' + (r.detail ? '<div style="opacity:.85">' + esc(r.detail) + '</div>' : '') + (r.status === 'open' ? '<div style="display:flex;gap:6px;flex-wrap:wrap">' + (r.kind === 'map' && r.ref ? '<button data-dm="' + esc(r.ref) + '" data-id="' + r.id + '" style="' + GH() + ';padding:6px 10px">맵 삭제+처리</button>' : '') + (r.kind === 'quiz' && r.ref ? '<button data-dq="' + esc(r.ref) + '" data-id="' + r.id + '" style="' + GH() + ';padding:6px 10px">퀴즈 삭제+처리</button>' : '') + '<button data-ok="' + r.id + '" style="' + BTN() + ';padding:6px 10px">처리 완료</button><button data-no="' + r.id + '" style="' + GH() + ';padding:6px 10px">기각</button></div>' : '') + '</div>').join('') || '<p style="opacity:.7">신고가 없어요.</p>');
    $('rl-x').onclick = () => U().close('repl-box'); $('rl-o').onclick = () => adminReports('open'); $('rl-a').onclick = () => adminReports('all');
    el.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => { await C().sb().rpc('report_resolve', { p_id: Number(b.dataset.ok), p_status: 'done', p_note: '' }); adminReports(status); });
    el.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { await C().sb().rpc('report_resolve', { p_id: Number(b.dataset.no), p_status: 'dismissed', p_note: '' }); adminReports(status); });
    el.querySelectorAll('[data-dm]').forEach(b => b.onclick = async () => { await C().sb().rpc('map_delete', { p_id: Number(b.dataset.dm) }); await C().sb().rpc('report_resolve', { p_id: Number(b.dataset.id), p_status: 'done', p_note: '맵 삭제' }); adminReports(status); });
    el.querySelectorAll('[data-dq]').forEach(b => b.onclick = async () => { await C().sb().rpc('studio_delete', { p_id: Number(b.dataset.dq) }); await C().sb().rpc('report_resolve', { p_id: Number(b.dataset.id), p_status: 'done', p_note: '퀴즈 삭제' }); adminReports(status); });
  }

  // 치팅 의심 내부 코드를 사람이 읽을 수 있는 말로 바꿔요
  function cheatText(d) {
    const s = String(d || '');
    const m = s.match(/^map (\d+) (\d+)ms/);
    if (m) return '맵 ' + m[1] + '번을 ' + (Number(m[2]) / 1000).toFixed(2) + '초에 깼어요 (너무 빨라요)';
    if (/^map_fast/.test(s)) return '맵 깨기 기록이 너무 빨라요';
    return s;
  }
  async function adminHealth() {
    const el = U().modal('hl-box', '<b>🛡 이상 기록 · 오류</b><p>불러오는 중...</p>');
    el.parentElement.style.zIndex = '100004'; // 대시보드(100003) 위에 띄움
    const [c, e] = await Promise.all([C().sb().rpc('cheat_list'), C().sb().rpc('error_list')]);
    const kn = { award_rate: '루비 너무 빠름', award_cap: '하루 한도 도달', award_invalid: '잘못된 지급 요청', rank_jump: '순위 점수 급증', dm_badword: '귓속말 욕설', map_fast: '맵 깨기 너무 빠름' };
    const kindLabel = k => kn[k] || (/^map/.test(String(k)) ? '맵 기록 이상' : String(k || '기타'));
    const rows = c.data || [];
    const kinds = [...new Set(rows.map(r => kindLabel(r.kind)))];
    const tm = t => new Date(t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const list = rows.map(r => { const nm = r.display_name || r.username || '?'; return '<div class="hl-row" data-k="' + esc(kindLabel(r.kind)) + '" data-u="' + esc(nm) + '" style="background:#12162c;border-radius:10px;padding:8px;font-size:12px"><b>' + esc(nm) + '</b> · ' + esc(kindLabel(r.kind)) + '<br><span style="opacity:.8">' + esc(cheatText(r.detail)) + '</span> · ' + tm(r.created_at) + '</div>'; }).join('');
    const IN2 = 'flex:1;min-width:120px;padding:8px;border-radius:10px;background:#0003;color:#fff;border:1px solid #fff3';
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>🛡 이상 기록 · 오류</b><button id="hl-x" style="' + GH() + '">닫기</button></div>' +
      '<b style="font-size:14px">치팅 의심 (최근 100건)</b>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><select id="hl-f" style="' + IN2 + '"><option value="">전체 종류</option>' + kinds.map(k => '<option value="' + esc(k) + '">' + esc(k) + '</option>').join('') + '</select><input id="hl-q" placeholder="이름 검색" style="' + IN2 + '"></div>' +
      '<div id="hl-list" style="display:grid;gap:6px">' + (list || '<small style="opacity:.7">없어요 👍</small>') + '</div>' +
      '<b style="font-size:14px;margin-top:8px">게임 오류 (7일, 많은 순)</b>' +
      ((e.data || []).map(r => '<div style="background:#12162c;border-radius:10px;padding:8px;font-size:12px"><b>' + esc(r.game) + '</b> · ' + r.n + '회 · ' + r.users + '명<br><span style="opacity:.85;word-break:break-all">' + esc(r.msg) + '</span></div>').join('') || '<small style="opacity:.7">없어요 👍</small>');
    $('hl-x').onclick = () => U().close('hl-box');
    const applyHl = () => {
      const f = el.querySelector('#hl-f').value, q = el.querySelector('#hl-q').value.trim().toLowerCase();
      el.querySelectorAll('.hl-row').forEach(r => { r.style.display = ((!f || r.dataset.k === f) && (!q || r.dataset.u.toLowerCase().includes(q))) ? '' : 'none'; });
    };
    el.querySelector('#hl-f').onchange = applyHl; el.querySelector('#hl-q').oninput = applyHl;
  }

  /* ---------- 소식 · 이벤트 ---------- */
  const KIND = { news: ['📣', '소식'], event: ['🎉', '이벤트'], new_game: ['🆕', '새 게임'] };
  const fmtD = s => s ? new Date(s).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' }) : '';
  async function loadNews() {
    try { const { data } = await C().sb().rpc('news_list'); newsCache = data || []; } catch (e) { newsCache = []; }
    renderNews(); markNew();
  }
  function renderNews() {
    let box = $('news-box');
    const bar = $('season-bar'); if (!bar) return;
    if (!box) { box = document.createElement('div'); box.id = 'news-box'; box.style.cssText = 'display:flex;gap:8px;overflow-x:auto;padding:2px 0 12px;-webkit-overflow-scrolling:touch'; bar.parentNode.insertBefore(box, bar.nextSibling); }
    const now = Date.now(), act = newsCache.filter(n => !n.ends_at || new Date(n.ends_at).getTime() > now - 864e5).slice(0, 8);
    box.style.display = act.length ? 'flex' : 'none';
    box.innerHTML = act.map(n => { const k = KIND[n.kind] || KIND.news, up = new Date(n.starts_at).getTime() > now; return '<button data-n="' + n.id + '" style="flex:0 0 auto;max-width:260px;text-align:left;background:rgba(255,255,255,.12);border:1px solid var(--edge);border-radius:14px;color:#fff;padding:9px 12px;cursor:pointer;font:inherit"><div style="font-size:12px;opacity:.8">' + k[0] + ' ' + k[1] + (n.pinned ? ' 📌' : '') + (up ? ' · 예정' : '') + (n.ends_at ? ' · ~' + fmtD(n.ends_at) : '') + '</div><div style="font-weight:700;margin-top:2px">' + esc(pick(n.title)) + '</div></button>'; }).join('');
    box.querySelectorAll('[data-n]').forEach(b => b.onclick = () => newsDetail(newsCache.find(x => String(x.id) === b.dataset.n)));
  }
  function newsDetail(n) {
    if (!n) return;
    const k = KIND[n.kind] || KIND.news, g = n.game_key;
    const el = U().modal('news-det', '<div style="font-size:13px;opacity:.8">' + k[0] + ' ' + k[1] + '</div><b style="font-size:19px">' + esc(pick(n.title)) + '</b><div style="font-size:12px;opacity:.7">' + fmtD(n.starts_at) + (n.ends_at ? ' ~ ' + fmtD(n.ends_at) : '') + '</div><div style="white-space:pre-line;line-height:1.6">' + esc(pick(n.body)) + '</div><div style="display:flex;gap:8px">' + (g ? '<button id="nd-play" style="' + BTN() + '">▶ 게임 하러 가기</button>' : '') + '<button id="nd-x" style="' + GH() + '">닫기</button></div>');
    $('nd-x').onclick = () => U().close('news-det');
    if (g) $('nd-play').onclick = () => { U().close('news-det'); C().launchKey(g); };
  }
  function markNew() {
    document.querySelectorAll('.game-card .sbx-new').forEach(e => e.remove());
    const now = Date.now();
    newsCache.filter(n => n.kind === 'new_game' && n.game_key && now - new Date(n.starts_at).getTime() < 14 * 864e5 && new Date(n.starts_at).getTime() <= now).forEach(n => {
      const c = document.querySelector('.game-card[data-key="' + n.game_key + '"]'); if (!c) return;
      const e = document.createElement('em'); e.className = 'sbx-new'; e.textContent = 'NEW'; e.style.cssText = 'position:absolute;top:8px;left:8px;background:#ef4444;color:#fff;font:800 11px system-ui;padding:3px 8px;border-radius:999px;z-index:3;font-style:normal'; c.style.position = 'relative'; c.appendChild(e);
    });
  }
  function newsEditor(id) {
    const cur = newsCache.find(x => x.id === id) || null, gs = (C().games() || []).map(g => '<option value="' + g.key + '">' + esc(g.title) + '</option>').join('');
    const dt = s => s ? new Date(new Date(s).getTime() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : '';
    const list = newsCache.map(n => '<div style="display:flex;gap:6px;align-items:center;background:#12162c;border-radius:10px;padding:6px 8px"><span style="flex:1;font-size:13px">' + (KIND[n.kind] || KIND.news)[0] + ' ' + esc(pick(n.title)) + '</span><button data-e="' + n.id + '" style="' + GH() + ';padding:4px 9px">수정</button><button data-d="' + n.id + '" style="' + GH() + ';padding:4px 9px">삭제</button></div>').join('');
    const el = U().modal('news-ed', '<div style="display:flex;justify-content:space-between"><b>📰 소식·이벤트 관리</b><button id="ne-x" style="' + GH() + '">닫기</button></div>' + list +
      '<b style="margin-top:6px">' + (cur ? '수정' : '새로 쓰기') + '</b><select id="ne-k" style="' + IN() + '"><option value="news">📣 소식</option><option value="event">🎉 이벤트</option><option value="new_game">🆕 새 게임 (게임 카드에 NEW)</option></select>' +
      '<input id="ne-tk" placeholder="제목 (한국어, 필수)" maxlength="60" style="' + IN() + '"><input id="ne-te" placeholder="Title (English)" maxlength="60" style="' + IN() + '"><input id="ne-tj" placeholder="タイトル (日本語)" maxlength="60" style="' + IN() + '"><input id="ne-ts" placeholder="Título (Español)" maxlength="60" style="' + IN() + '">' +
      '<textarea id="ne-bk" rows="3" placeholder="내용 (한국어)" style="' + IN() + '"></textarea><textarea id="ne-be" rows="2" placeholder="Body (English)" style="' + IN() + '"></textarea>' +
      '<select id="ne-g" style="' + IN() + '"><option value="">연결할 게임 없음</option>' + gs + '</select><label style="font-size:12px">시작<input id="ne-s" type="datetime-local" style="' + IN() + '"></label><label style="font-size:12px">끝 (비우면 계속)<input id="ne-e" type="datetime-local" style="' + IN() + '"></label><label style="font-size:13px"><input type="checkbox" id="ne-p"> 📌 맨 앞에 고정</label><p id="ne-m" class="msg"></p><button id="ne-go" style="' + BTN() + '">저장</button>');
    if (cur) { $('ne-k').value = cur.kind; $('ne-tk').value = cur.title.ko || ''; $('ne-te').value = cur.title.en || ''; $('ne-tj').value = cur.title.ja || ''; $('ne-ts').value = cur.title.es || ''; $('ne-bk').value = (cur.body || {}).ko || ''; $('ne-be').value = (cur.body || {}).en || ''; $('ne-g').value = cur.game_key || ''; $('ne-p').checked = !!cur.pinned; $('ne-e').value = dt(cur.ends_at); }
    $('ne-s').value = dt(cur ? cur.starts_at : new Date());
    $('ne-x').onclick = () => U().close('news-ed');
    el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => newsEditor(Number(b.dataset.e)));
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { if (!(await C().ask('이 소식을 지울까요?'))) return; await C().sb().rpc('news_delete', { p_id: Number(b.dataset.d) }); await loadNews(); newsEditor(); });
    $('ne-go').onclick = async () => {
      const tk = $('ne-tk').value.trim(); if (!tk) return ($('ne-m').textContent = '한국어 제목을 적어 주세요.');
      const t = { ko: tk }; [['en', 'ne-te'], ['ja', 'ne-tj'], ['es', 'ne-ts']].forEach(([l, i]) => { const v = $(i).value.trim(); if (v) t[l] = v; });
      const b = { ko: $('ne-bk').value.trim() }; if ($('ne-be').value.trim()) b.en = $('ne-be').value.trim();
      const r = await C().sb().rpc('news_save', { p_id: cur ? cur.id : null, p_kind: $('ne-k').value, p_title: t, p_body: b, p_game: $('ne-g').value, p_start: $('ne-s').value ? new Date($('ne-s').value).toISOString() : null, p_end: $('ne-e').value ? new Date($('ne-e').value).toISOString() : null, p_pinned: $('ne-p').checked });
      if (r.error) return ($('ne-m').textContent = '저장 실패: ' + r.error.message);
      U().toast('✅ 저장했어요'); await loadNews(); newsEditor();
    };
  }

  /* ---------- 튜토리얼 ---------- */
  const STEPS = [
    ['🎮', '게임 고르기', '로비에서 마음에 드는 게임을 눌러 보세요. 소개를 보고 ▶ 플레이를 누르면 시작해요.'],
    ['🧑‍🎤', '아바타 꾸미기', '위쪽 "아바타"에서 모자·옷·날개를 입혀 나만의 캐릭터를 만들어요. 게임 속에서도 그대로 보여요.'],
    ['👫', '친구와 함께', '"친구 추가"로 친구를 찾으면, 접속 중인 친구의 게임에 바로 "함께하기"로 들어갈 수 있어요.'],
    ['🪙', '루비 모으기', '출석, 선물 달력, 퀴즈 풀기, 게임 플레이로 루비를 모아 아이템을 사요.'],
    ['🛡️', '안전하게 놀기', '이상한 말이나 그림을 보면 🚩 신고를 눌러요. 개인정보(전화번호·주소)는 절대 말하지 않아요.']
  ];
  function tutorial(force) {
    const uid = C().user() && C().user().id, key = 'sablox_tut_' + uid;
    try { if (!force && localStorage.getItem(key)) return; } catch (e) { /* 무시 */ }
    let i = 0;
    const draw = () => {
      const s = STEPS[i], el = U().modal('tut-box', '');
      el.innerHTML = '<div style="text-align:center;padding:6px"><div style="font-size:54px">' + s[0] + '</div><b style="font-size:19px">' + s[1] + '</b><p style="line-height:1.6;opacity:.9">' + s[2] + '</p><div style="display:flex;gap:6px;justify-content:center;margin:8px 0">' + STEPS.map((_, j) => '<i style="width:8px;height:8px;border-radius:50%;background:' + (j === i ? '#a78bfa' : '#475084') + '"></i>').join('') + '</div><div style="display:flex;gap:8px;justify-content:center"><button id="tu-skip" style="' + GH() + '">건너뛰기</button><button id="tu-next" style="' + BTN() + '">' + (i === STEPS.length - 1 ? '시작하기!' : '다음') + '</button></div></div>';
      const done = () => { try { localStorage.setItem(key, '1'); } catch (e) { /* 무시 */ } U().close('tut-box'); };
      $('tu-skip').onclick = done; $('tu-next').onclick = () => { if (i >= STEPS.length - 1) return done(); i++; draw(); };
    };
    draw();
  }

  /* ---------- 로비 연결 ---------- */
  function mountBar() {
    const bar = $('season-bar'); if (!bar || $('sb-help')) return;
    const mk = (id, txt, fn, hide) => { const b = document.createElement('button'); b.id = id; b.textContent = txt; b.style.cssText = U().BTN + ';padding:12px 16px;background:#334155'; if (hide) b.style.display = 'none'; b.onclick = fn; bar.appendChild(b); };
    mk('sb-help', '❓ 도움말', () => tutorial(true));
    const liteOn = () => { try { const v = localStorage.getItem('sablox_lite'); return v === '1' || (v === null && ((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2))); } catch (e) { return false; } };
    mk('sb-lite', liteOn() ? '⚡ 가벼운 모드: 켜짐' : '⚡ 가벼운 모드: 꺼짐', () => { const n = !liteOn(); try { localStorage.setItem('sablox_lite', n ? '1' : '0'); } catch (e) { /* 무시 */ } $('sb-lite').textContent = n ? '⚡ 가벼운 모드: 켜짐' : '⚡ 가벼운 모드: 꺼짐'; U().toast(n ? '⚡ 다음 게임부터 화질을 낮춰 부드럽게 해요' : '다음 게임부터 원래 화질로 해요'); });
    mk('sb-cache', '🧹 캐시 정리', () => { const c = $('btn-cache'); if (c) c.click(); else U().toast('잠시 후 다시 눌러 주세요'); });
    mk('sb-install', '📲 앱 설치', async () => { if (installEv) { installEv.prompt(); try { await installEv.userChoice; } catch (e) { /* 무시 */ } installEv = null; $('sb-install').style.display = 'none'; } else U().toast('브라우저 메뉴의 "홈 화면에 추가"를 눌러요'); }, !installEv && !/iphone|ipad/i.test(navigator.userAgent));
  }
  /* 로비 버튼바: 자주 쓰는 3개만 보이고 나머지는 "더보기" */
  const PRI = ['sb-map', 'sb-lite', 'sb-contest', 'sb-stu', 'sb-cache', 'sb-adv', 'sb-market', 'sb-help', 'sb-install'], SHOW = 6;
  function organizeBar() {
    const bar = $('season-bar'); if (!bar) return;
    if (!document.getElementById('sbx-bar-css')) { const s = document.createElement('style'); s.id = 'sbx-bar-css'; s.textContent = '#season-bar.sbx-collapsed [data-more]{display:none!important}'; document.head.appendChild(s); }
    let tg = $('sb-more'); if (!tg) { tg = document.createElement('button'); tg.id = 'sb-more'; tg.style.cssText = U().BTN + ';padding:12px 16px;background:#475569'; tg.onclick = () => { bar.classList.toggle('sbx-collapsed'); label(); }; bar.classList.add('sbx-collapsed'); }
    const label = () => { tg.textContent = bar.classList.contains('sbx-collapsed') ? '🧩 더 많은 기능' : '▲ 접기'; };
    const btns = Array.from(bar.children).filter(b => b !== tg && b.tagName === 'BUTTON');
    btns.sort((a, b) => { const x = PRI.indexOf(a.id), y = PRI.indexOf(b.id); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
    btns.forEach((b, i) => { b.style.order = i; if (i >= SHOW) b.setAttribute('data-more', ''); else b.removeAttribute('data-more'); });
    tg.style.order = 100; if (tg.parentNode !== bar) bar.appendChild(tg); tg.style.display = btns.length > SHOW ? '' : 'none'; label();
  }
  function watchBar() {
    const bar = $('season-bar'); if (!bar || bar.dataset.watch) return; bar.dataset.watch = 1;
    organizeBar(); let q = false;
    new MutationObserver(() => { if (q) return; q = true; setTimeout(() => { q = false; organizeBar(); }, 50); }).observe(bar, { childList: true });
  }

  /* 로비 맨 위 줄: ♦ · 아바타 · PLUS 와 '👤 계정 · 설정' 버튼만 남기고, 나머지는 설정 창의 4개 묶음으로 옮겨요 */
  const KEEP = ['btn-avatar', 'btn-plus', 'btn-replay', 'btn-dash'];
  const ACCT_GROUPS = [
    ['prof', '👤 프로필', ['btn-nick', 'btn-pw', 'btn-bio']],
    ['app', '🎨 화면 · 앱', ['btn-theme', 'btn-fx', 'btn-install']],
    ['rec', '📋 기록 · 지원', ['btn-robux-log', 'btn-news', 'btn-data', 'btn-bug', 'btn-cache']],
    ['etc', '🛠 관리자 도구', []],
    ['end', '⚠️ 계정 종료', ['btn-logout-all', 'btn-logout']]
  ];
  function organizeTop() {
    const top = document.querySelector('#lobby .top-right'); if (!top) return;
    if (!$('sbx-top-css')) { const s = document.createElement('style'); s.id = 'sbx-top-css'; s.textContent = '#lobby .top-right{flex-wrap:nowrap!important;position:relative}#lobby .top-right>button,#lobby .top-right>.robux{white-space:nowrap;flex:0 0 auto}#acct-body .acct-h{font-size:12px;font-weight:800;opacity:.75;margin:6px 2px 2px}#acct-body .acct-g{display:flex;flex-direction:column;gap:6px}#acct-body .acct-g>button{width:100%;text-align:left}#acct-body #btn-logout,#acct-body #btn-logout-all{color:#fecaca!important;border-color:#f87171!important;background:rgba(239,68,68,.18)!important}'; document.head.appendChild(s); }
    let acct = $('acct-modal');
    if (!acct) {
      acct = document.createElement('div'); acct.id = 'acct-modal';
      acct.style.cssText = 'position:fixed;inset:0;background:#0009;display:none;align-items:center;justify-content:center;z-index:100002;padding:12px';
      acct.innerHTML = '<div id="acct-card" style="background:#1b2250;border:1px solid rgba(255,255,255,.25);border-radius:18px;padding:14px;width:min(360px,94vw);max-height:86vh;display:flex;flex-direction:column;gap:8px;color:#fff;box-sizing:border-box"><div style="display:flex;justify-content:space-between;align-items:center"><b>👤 계정 · 설정</b><button id="acct-x" class="ghost">닫기</button></div><div id="acct-body" style="display:flex;flex-direction:column;gap:6px;overflow-y:auto;min-height:0"></div></div>';
      document.body.appendChild(acct);
      acct.addEventListener('click', e => { if (e.target === acct || e.target.id === 'acct-x') acct.style.display = 'none'; });
    }
    const body = $('acct-body');
    ACCT_GROUPS.forEach(([key, title]) => {
      if (!$('acct-g-' + key)) {
        const h = document.createElement('div'); h.className = 'acct-h'; h.textContent = title;
        const g = document.createElement('div'); g.className = 'acct-g'; g.id = 'acct-g-' + key;
        body.appendChild(h); body.appendChild(g);
      }
    });
    if ($('acct-g-end') && !$('btn-withdraw')) {
      const wb = document.createElement('button'); wb.id = 'btn-withdraw'; wb.className = 'ghost';
      wb.textContent = '🗑 회원 탈퇴'; wb.title = '계정과 데이터를 모두 지워요 (되돌릴 수 없어요)';
      wb.style.cssText = 'color:#fecaca;border-color:#f87171;background:rgba(239,68,68,.18)';
      wb.onclick = () => { if (window.sbxWithdraw) window.sbxWithdraw(); };
      $('acct-g-end').appendChild(wb);
    }
    let acctBtn = $('btn-acct');
    if (!acctBtn) {
      acctBtn = document.createElement('button'); acctBtn.id = 'btn-acct'; acctBtn.className = 'ghost'; acctBtn.textContent = '👤 계정 · 설정';
      acctBtn.onclick = e => { e.stopPropagation(); acct.style.display = 'flex'; const bd = $('acct-body'); if (bd) bd.scrollTop = 0; };
    }
    if (acctBtn.parentNode !== top) top.appendChild(acctBtn);
    Array.from(top.children).forEach(c => {
      if (c === acctBtn || c.classList.contains('robux') || c.tagName === 'SPAN' || KEEP.includes(c.id)) return;
      const grp = ACCT_GROUPS.find(g => g[2].includes(c.id));
      const dest = $('acct-g-' + (grp ? grp[0] : 'etc'));
      dest.appendChild(c);
    });
    const lo = $('btn-logout'); if (lo && lo.textContent === '로그아웃') lo.textContent = '🚪 로그아웃';
  }
  function watchTop() { const top = document.querySelector('#lobby .top-right'); if (!top || top.dataset.watch) return; top.dataset.watch = 1; organizeTop(); new MutationObserver(() => setTimeout(organizeTop, 30)).observe(top, { childList: true }); }

  function mountAdmin() {
    const top = document.querySelector('#lobby .top-right'); if (!top) return;
    const mk = (id, txt, fn) => { if ($(id)) return; const b = document.createElement('button'); b.id = id; b.className = 'ghost hidden'; b.textContent = txt; b.onclick = fn; const host = ($('btn-ban') && $('btn-ban').parentNode) || top; host.insertBefore(b, $('btn-ban') && $('btn-ban').parentNode === host ? $('btn-ban') : host.firstChild); };
    mk('btn-newsedit', '📰 소식', () => newsEditor()); mk('btn-reports', '🚩 신고함', () => adminReports('open')); mk('btn-health', '🛡 이상 기록', () => adminHealth());
    ['btn-newsedit', 'btn-reports', 'btn-health'].forEach(id => { const b = $(id); if (b) b.classList.toggle('hidden', !C().isAdmin()); });
  }
  function shareBtn() {
    const play = $('gd-play'); if (!play || $('gd-share')) return;
    const b = document.createElement('button'); b.id = 'gd-share'; b.type = 'button'; b.className = 'ghost'; b.textContent = '🔗 링크 복사';
    b.onclick = () => { const k = C().detailKey(); if (!k) return; const url = window.FL_SERVER + '/?game=' + k; try { navigator.clipboard.writeText(url).then(() => U().toast('🔗 링크를 복사했어요!')); } catch (e) { prompt('링크', url); } };
    play.parentNode.insertBefore(b, play.nextSibling);
  }

  window.SABLOX_LIVE = {
    report,
    onLobby() {
      watchTop(); mountAdmin(); shareBtn(); checkTerms();
      let n = 0; const iv = setInterval(() => { if ($('season-bar')) { clearInterval(iv); mountBar(); watchBar(); loadNews(); } else if (++n > 40) { clearInterval(iv); loadNews(); } }, 250);
      setTimeout(() => { if (!document.querySelector('#terms-box[style*="flex"]')) tutorial(false); }, 1200);
      if (DEEP && !deepDone) { deepDone = true; setTimeout(() => { try { C().launchKey(DEEP); } catch (e) { /* 무시 */ } }, 900); }
    }
  };
})();
