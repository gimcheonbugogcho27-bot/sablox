/* 왼쪽 메뉴(홈·친구·아바타·채팅·계정). 메뉴를 누르면 화면 하나가 열려요.
   - 홈: 기존 로비 화면 그대로
   - 친구: 기존 친구 창(friends-box)을 이 화면 안으로 옮겨 보여요
   - 아바타: 기존 아바타 꾸미기 화면
   - 채팅: 친구와 채팅 · 그룹 만들기 · 내 그룹 채팅
   - 계정: 프로필(계정·닉네임·비밀번호·소개글·탈퇴) · PLUS · 신고 · 로그아웃
   기존 버튼을 그대로 눌러 주므로 기존 동작은 바뀌지 않아요. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const core = () => window.SABLOX_CORE;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const RAIL = [
    { key: 'home', icon: '🏠', label: '홈' },
    { key: 'games', icon: '🎮', label: '게임' },
    { key: 'studio', icon: '🧱', label: '스튜디오' },
    { key: 'features', icon: '✨', label: '기능' },
    { key: 'friends', icon: '👥', label: '친구' },
    { key: 'avatar', icon: '🧍', label: '아바타' },
    { key: 'chat', icon: '💬', label: '채팅' },
    { key: 'admin', icon: '🛠️', label: '관리' },
    { key: 'account', icon: '👤', label: '계정' }
  ];
  let friendsBoxStyle = null, cur = 'home';

  function toast(msg) {
    const d = document.createElement('div'); d.textContent = msg;
    d.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#b45309;color:#fff;font-weight:900;padding:10px 18px;border-radius:14px;z-index:99999;box-shadow:0 6px 20px #0006';
    document.body.appendChild(d); setTimeout(() => d.remove(), 3000);
  }
  const clickId = id => { const el = $(id); if (el) el.click(); else toast('아직 준비 중이에요'); };

  function setActive(key) {
    cur = key;
    document.querySelectorAll('#sbx-rail button').forEach(b => b.classList.toggle('on', b.dataset.key === key));
  }

  let friendsInnerStyle = null;
  // 친구 창을 화면 안으로 옮기거나 원래 자리(모달)로 되돌려요
  function placeFriendsBox(inScreen) {
    const box = $('friends-box'), scr = $('sbx-scr-friends'); if (!box || !scr) return;
    if (friendsBoxStyle === null) friendsBoxStyle = box.getAttribute('style') || '';
    const close = $('fr-close');
    if (inScreen) {
      if (box.parentNode !== scr) scr.appendChild(box);
      box.setAttribute('style', 'position:static;display:block;background:none;padding:0;z-index:auto;inset:auto;width:100%;min-height:calc(100vh - 60px)');
      const inner = box.firstElementChild;
      if (inner && friendsInnerStyle === null) friendsInnerStyle = inner.getAttribute('style') || '';
      if (inner) inner.setAttribute('style', 'background:transparent;border:0;padding:0;width:100%;max-width:none;max-height:none;min-height:calc(100vh - 60px);overflow:visible;display:grid;grid-auto-rows:max-content;align-content:start;gap:14px');
      const title = inner && inner.querySelector('b'); if (title && title.textContent.trim() === '친구') title.style.visibility = 'hidden'; // 화면 제목과 겹쳐요
      scr.style.maxWidth = 'none';
      scr.style.minHeight = '100vh';
      if (close) close.style.display = 'none';
    } else {
      if (box.parentNode !== document.body) document.body.appendChild(box);
      box.setAttribute('style', friendsBoxStyle);
      const inner = box.firstElementChild;
      if (inner && friendsInnerStyle !== null) inner.setAttribute('style', friendsInnerStyle);
      const title = inner && inner.querySelector('b'); if (title) title.style.visibility = '';
      scr.style.maxWidth = '';
      scr.style.minHeight = '';
      if (close) close.style.display = '';
    }
  }

  function hideAllScreens() {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  }

  // 화면을 바꾸면 항상 맨 위에서 시작해요
  function go(key) {
    show(key);
    dockFloating();
    window.scrollTo(0, 0);
    document.querySelectorAll('.screen:not(.hidden)').forEach(s => { s.scrollTop = 0; });
  }
  function show(key) {
    if (key !== 'friends') placeFriendsBox(false);
    hideAllScreens();
    setActive(key);
    if (key === 'home') { if (window.SABLOX_HOME) { window.SABLOX_HOME.show(); return; } const l = $('lobby'); if (l) l.classList.remove('hidden'); return; }
    if (key === 'avatar') { clickId('btn-avatar'); return; }
    if (key === 'friends') {
      $('sbx-scr-friends').classList.remove('hidden');
      clickId('btn-friends');            // 친구 목록을 새로 불러오고
      placeFriendsBox(true);             // 화면 안에 보이게 옮겨요
      return;
    }
    if (key === 'features') { renderFeatures(); $('sbx-scr-features').classList.remove('hidden'); return; }
    if (key === 'admin') { renderAdmin(); bindCmdAdd(); renderCmds(); $('sbx-log-load').onclick = renderAdminLog; $('sbx-scr-admin').classList.remove('hidden'); return; }
    if (key === 'studio') { if (window.SABLOX_STUDIO) window.SABLOX_STUDIO.show(); return; }
    if (key === 'games') { $('sbx-scr-games').classList.remove('hidden'); syncGames(); return; }
    if (key === 'chat') {
      $('sbx-scr-chat').classList.remove('hidden'); loadRecent();
      if (!recentTimer) recentTimer = setInterval(loadRecent, 10000);
      return;
    }
    if (key === 'account') { renderAccount(); $('sbx-scr-account').classList.remove('hidden'); }
  }

  window.SBX_GO = key => go(key);

  function card(title, sub, onclick, danger) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sbx-card' + (danger ? ' danger' : '');
    b.innerHTML = '<b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '');
    b.onclick = onclick; return b;
  }

  // 카드 격자의 마지막 줄에 하나만 남지 않도록 열 수를 골라요
  function balance(box) {
    const n = box.children.length, width = Math.min(960, window.innerWidth - 134);
    const max = Math.max(1, Math.floor((width + 14) / 214));
    const cols = [3, 4, 2].find(c => c <= max && n % c !== 1) || Math.min(max, 2);
    box.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))';
    const last = box.lastElementChild; if (last) last.style.gridColumn = cols > 1 && n % cols === 1 ? '1 / -1' : '';
  }

  // 게임 화면: 왼쪽 메뉴의 🎮 게임 탭. 로비의 게임 목록(미리보기 이미지 포함)을 가운데에 옮겨 보여줘요
  let gamesOrigin = null;
  function buildGames() {
    const s = document.createElement('section'); s.id = 'sbx-scr-games'; s.className = 'screen sbx-scr hidden';
    s.style.cssText = 'max-width:none;display:flex;flex-direction:column;align-items:center;padding:28px 24px 48px 110px;box-sizing:border-box';
    s.innerHTML = '<div style="width:min(960px,100%);text-align:center"><h1 class="sbx-h">🎮 게임</h1><p class="sbx-sub">게임을 누르면 소개와 시작 화면으로 넘어가요.</p><div id="sbx-games-grid" style="width:100%"></div></div>';
    document.body.appendChild(s);
    const gl = $('game-list');
    if (gl && !gamesOrigin) gamesOrigin = { parent: gl.parentNode, next: gl.nextSibling };
  }
  // 게임 화면이 열려 있으면 게임 목록을 그 안으로, 아니면 원래 로비 자리로 되돌려요
  function syncGames() {
    const gl = $('game-list'), grid = $('sbx-games-grid'), scr = $('sbx-scr-games');
    if (!gl || !grid || !scr || !gamesOrigin) return;
    const open = !scr.classList.contains('hidden');
    if (open && gl.parentNode !== grid) grid.appendChild(gl);
    // 게임 검색창도 게임 목록과 함께 옮겨요
    const find = $('game-filter');
    if (find && find.parentNode !== gl.parentNode) gl.parentNode.insertBefore(find, gl.parentNode === grid ? grid.firstChild : gl); // 한 번만 옮겨요
    if (!open && gl.parentNode === grid) gamesOrigin.parent.insertBefore(gl, gamesOrigin.next);
    // ▶ 이어하기 버튼은 게임 목록 바로 위에 함께 옮겨요
    const rs = $('btn-resume');
    // 거르기 줄(#dv-bar)이 있으면 그 위에 둬요. 서로 같은 자리를 차지하려 하면 계속 깜빡여요
    const bar = $('dv-bar'), at = bar && bar.parentNode === gl.parentNode ? bar : gl;
    if (rs && (rs.parentNode !== at.parentNode || rs.nextElementSibling !== at)) at.parentNode.insertBefore(rs, at);
  }

  // ✨ 기능 탭: 예전 로비에 있던 버튼을 모두 모아 보여줘요 (눌러도 기존 기능이 그대로 실행돼요)
  const FEAT_SKIP = /^(btn-friends|game-q|btn-back|btn-more|btn-chat|btn-respawn|btn-game-av|btn-help|btn-avatar-back|btn-acct|sb-more)$/;
  // 홈·아바타·계정 탭에 이미 있는 버튼 (관리 탭 버튼은 ADMIN_TOOLS 로 걸러요)
  const ELSEWHERE = new Set(['btn-theme', 'sb-map', 'sb-lite', 'sb-contest', 'sb-stu', 'sb-cache', 'btn-cache', 'btn-avatar', 'btn-nick', 'btn-pw', 'btn-bio', 'btn-withdraw', 'btn-plus', 'btn-bug', 'btn-logout', 'btn-resume']);
  function buildFeatures() {
    const s = document.createElement('section'); s.id = 'sbx-scr-features'; s.className = 'screen sbx-scr hidden';
    s.style.cssText = 'max-width:none;display:flex;flex-direction:column;align-items:center;padding:28px 24px 48px 110px;box-sizing:border-box';
    s.innerHTML = '<div style="width:min(960px,100%);text-align:center"><h1 class="sbx-h">✨ 기능</h1><p class="sbx-sub">다른 탭에 없는 기능만 모았어요. 누르면 그대로 실행돼요.</p><div id="sbx-feat-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;text-align:left"></div></div>';
    document.body.appendChild(s);
  }
  function renderFeatures() {
    const box = $('sbx-feat-list'); if (!box) return;
    box.innerHTML = '';
    const seen = new Set(); let n = 0;
    document.querySelectorAll('#lobby button, #season-bar button, #acct-body button').forEach(orig => {
      if (!orig.isConnected) return;
      if (orig.closest('#install-card, [role="dialog"]')) return; /* 설치 안내·창의 버튼은 기능이 아니에요 */
      if (orig.closest('#game-list, #dv-bar, #news-box, #fr-strip, #friends-box, #sbx-side, #sbx-home, .sbx-scr')) return;
      if (orig.classList.contains('game-card') || orig.classList.contains('gtag') || orig.classList.contains('hidden')) return;
      if (orig.id && FEAT_SKIP.test(orig.id)) return;
      if (orig.id && (ELSEWHERE.has(orig.id) || ADMIN_TOOLS.some(t => t[0] === orig.id))) return; /* 다른 탭에 있는 기능은 빼요 */
      if (orig.style.display === 'none') return;
      if (orig.id === 'btn-install' && $('sb-install')) return; /* 앱 설치 버튼은 하나만 */
      const title = (orig.textContent || '').replace(/\s+/g, ' ').trim();
      if (!title || seen.has(title)) return;
      seen.add(title); n++;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sbx-card';
      b.style.cssText = 'text-align:left;justify-items:start';
      b.innerHTML = '<b>' + esc(title) + '</b>';
      b.onclick = () => orig.click();
      box.appendChild(b);
    });
    if (!n) box.innerHTML = '<p class="sbx-sub" style="margin:0">표시할 기능이 아직 없어요. 잠시 뒤 다시 열어 주세요.</p>';
    balance(box);
  }

  // 관리 탭: 선생님·관리자 도구 (기존 로비 버튼을 그대로 눌러요)
  const ADMIN_TOOLS = [
    ['btn-dash', '📊 선생님 대시보드', '학생 현황과 수업 관리'],
    ['btn-lock', '🔒 수업 잠금', '학생들의 게임 시작을 잠가요'],
    ['btn-unlock', '🔓 수업 잠금 풀기', '잠금을 풀어요'],
    ['btn-notice', '📣 전체 공지 보내기', '모든 학생에게 공지를 보내요'],
    ['btn-notice-stat', '📊 공지 읽음 현황', '공지를 누가 읽었는지 봐요'],
    ['btn-newsedit', '📰 소식 쓰기', '홈에 보이는 소식을 쓰고 고쳐요'],
    ['btn-reload-all', '🔄 전체 새로고침', '모든 학생 화면을 새로고침해요'],
    ['btn-grant', '💰 루비 지급', '학생에게 루비를 줘요'],
    ['btn-ban', '🚫 계정 밴', '계정을 정지해요'],
    ['btn-switch', '🔀 계정 전환', '다른 계정으로 바꿔요']
  ];
  function adminAvailable(id) {
    const el = $(id);
    return !!el && !el.classList.contains('hidden') && el.style.display !== 'none';
  }
  function buildAdmin() {
    const s = document.createElement('section'); s.id = 'sbx-scr-admin'; s.className = 'screen sbx-scr hidden';
    s.style.cssText = 'max-width:none;display:flex;flex-direction:column;align-items:center;padding:28px 24px 48px 110px;box-sizing:border-box';
    s.innerHTML = '<div style="width:min(960px,100%);text-align:center"><h1 class="sbx-h">🛠️ 관리</h1><p class="sbx-sub">선생님과 관리자가 쓰는 도구예요.</p><div id="sbx-admin-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;text-align:left"></div><h2 class="sbx-h" style="font-size:22px;margin-top:30px">⚡ 등록된 명령</h2><p class="sbx-sub">자주 쓰는 명령을 등록해 두고 바로 실행해요.</p><div id="sbx-admin-cmd-add" style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;text-align:left;margin-bottom:14px"><input id="sbx-cmd-label" maxlength="30" placeholder="이름 (예: 로비로 보내기)" style="padding:12px;border-radius:12px;border:1px solid #6b7cc4;background:#0f1530;color:#fff;font:inherit"><input id="sbx-cmd-text" maxlength="120" placeholder="명령 (예: /lobby)" style="padding:12px;border-radius:12px;border:1px solid #6b7cc4;background:#0f1530;color:#fff;font:inherit"><button id="sbx-cmd-add" type="button" style="padding:12px 18px;border-radius:12px;font-weight:800;cursor:pointer">＋ 추가</button></div><div id="sbx-admin-cmds" style="display:grid;gap:10px;text-align:left"></div><h2 class="sbx-h" style="font-size:22px;margin-top:30px">📜 관리자 작업 기록</h2><p class="sbx-sub">최근 관리 작업 100개까지 보여줘요.</p><button id="sbx-log-load" type="button" style="padding:12px 18px;border-radius:12px;font-weight:800;cursor:pointer;margin-bottom:12px">기록 불러오기</button><div id="sbx-admin-log" style="display:grid;gap:8px;text-align:left"></div></div>';
    document.body.appendChild(s);
  }
  function renderAdmin() {
    const box = $('sbx-admin-list'); if (!box) return;
    box.innerHTML = '';
    ADMIN_TOOLS.forEach(([id, title, sub]) => {
      if (!adminAvailable(id)) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sbx-card';
      b.innerHTML = '<b>' + title + '</b><small>' + sub + '</small>';
      b.onclick = () => { const o = $(id); if (o) o.click(); };
      box.appendChild(b);
    });
    if (box.children.length) box.appendChild(card('📮 문의함', '학생 문의를 보고 답해요', () => { location.href = '/help.html#inbox'; }));
    if (!box.children.length) box.innerHTML = '<p class="sbx-sub" style="margin:0">선생님 또는 관리자 계정에서 쓸 수 있어요.</p>';
    else balance(box);
  }
  // 등록된 명령: 목록 보기·추가·실행·삭제 (DB에 저장, 관리자만 사용)
  async function renderCmds() {
    const box = $('sbx-admin-cmds'); const c = core(); const sb = c && c.sb && c.sb();
    if (!box || !sb) return;
    box.innerHTML = '<p class="sbx-sub" style="margin:0">불러오는 중...</p>';
    const { data, error } = await sb.rpc('admin_cmd_list');
    if (error) { box.innerHTML = '<p class="sbx-sub" style="margin:0">명령 목록을 불러오지 못했어요.</p>'; return; }
    box.innerHTML = '';
    if (!data || !data.length) { box.innerHTML = '<p class="sbx-sub" style="margin:0">아직 등록된 명령이 없어요. 위에서 추가해 주세요.</p>'; return; }
    data.forEach(row => {
      const r = document.createElement('div'); r.className = 'sbx-row';
      r.style.cssText = 'align-items:center';
      r.innerHTML = '<span><b>' + esc(row.label) + '</b><br><small>' + esc(row.command) + '</small></span>';
      const run = document.createElement('button'); run.type = 'button'; run.textContent = '▶ 실행';
      run.style.cssText = 'padding:10px 14px;border-radius:12px;font-weight:800;cursor:pointer';
      run.onclick = async () => { const ok = await c.ask('"' + row.command + '" 명령을 실행할까요?'); if (ok) await c.runAdminCmd(row.command); };
      const del = document.createElement('button'); del.type = 'button'; del.textContent = '🗑 삭제'; del.setAttribute('aria-label', '명령 삭제');
      del.style.cssText = 'padding:10px 14px;border-radius:12px;cursor:pointer;background:#b91c1c;border:1px solid #fca5a5;color:#fff;font-weight:800;box-shadow:none';
      del.onclick = async () => { const ok = await c.ask('"' + row.label + '" 명령을 지울까요?'); if (!ok) return; const { error: e } = await sb.rpc('admin_cmd_delete', { p_id: row.id }); if (e) toast('지우지 못했어요'); renderCmds(); };
      const wrap = document.createElement('span'); wrap.style.cssText = 'display:flex;gap:8px';
      wrap.append(run, del);
      r.append(wrap);
      box.appendChild(r);
    });
  }
  // 관리자 작업 기록 보기
  const LOG_NAMES = { abuse_reports: '신고 처리', account_bans: '계정 정지', chat_mutes: '채팅 막기', class_lock: '수업 잠금', game_locks: '게임 잠금', live_events: '소식·이벤트', lobby_notice: '로비 공지', server_chat_state: '채팅 설정', shutdown_config: '점검·새로고침', robux_ledger: '루비 지급', maps: '맵 삭제', map_admin_log: '맵 수정', studio_quizzes: '퀴즈 삭제' };
  const LOG_OPS = { insert: '추가', update: '변경', delete: '삭제' };
  async function renderAdminLog() {
    const box = $('sbx-admin-log'); const c = core(); const sb = c && c.sb && c.sb();
    if (!box || !sb) return;
    box.innerHTML = '<p class="sbx-sub" style="margin:0">불러오는 중...</p>';
    const { data, error } = await sb.rpc('admin_action_log');
    if (error) { box.innerHTML = '<p class="sbx-sub" style="margin:0">기록을 불러오지 못했어요.</p>'; return; }
    if (!data || !data.length) { box.innerHTML = '<p class="sbx-sub" style="margin:0">아직 기록이 없어요.</p>'; return; }
    box.innerHTML = data.map(r => {
      const [t, op] = String(r.action).split(' ');
      const name = LOG_NAMES[t] ? LOG_NAMES[t] + ' ' + (LOG_OPS[op] || '') : r.action;
      return '<div class="sbx-row" style="display:block"><b>' + esc(name) + '</b> · ' + esc(r.actor) + ' · ' + esc(new Date(r.created_at).toLocaleString('ko-KR')) + '<br><small style="word-break:break-all">' + esc(r.detail) + '</small></div>';
    }).join('');
  }
  function bindCmdAdd() {
    const btn = $('sbx-cmd-add'); if (!btn || btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.onclick = async () => {
      const c = core(); const sb = c && c.sb && c.sb();
      const label = ($('sbx-cmd-label').value || '').trim(), text = ($('sbx-cmd-text').value || '').trim();
      if (!label || !text) return toast('이름과 명령을 모두 적어 주세요');
      if (!text.startsWith('/')) return toast('명령은 / 로 시작해야 해요 (예: /lobby)');
      const { error } = await sb.rpc('admin_cmd_add', { p_label: label, p_command: text });
      if (error) return toast('추가하지 못했어요');
      $('sbx-cmd-label').value = ''; $('sbx-cmd-text').value = '';
      toast('명령을 추가했어요');
      renderCmds();
    };
  }
  // 관리 메뉴는 선생님·관리자에게만 보여요
  function syncAdminRail() {
    const btn = document.querySelector('#sbx-rail button[data-key="admin"]');
    if (!btn) return;
    const c = core(); const any = !!(c && c.isAdmin && c.isAdmin()) || ADMIN_TOOLS.some(([id]) => adminAvailable(id));
    btn.style.display = any ? '' : 'none';
  }

  function buildChat() {
    const s = document.createElement('section'); s.id = 'sbx-scr-chat'; s.className = 'screen sbx-scr hidden';
    s.innerHTML = '<h1 class="sbx-h">💬 채팅</h1><p class="sbx-sub">친구와 1:1로 대화하거나, 친구끼리 그룹을 만들어 함께 얘기해요.</p><div id="sbx-recent" class="sbx-list" style="margin-bottom:14px"></div><div class="sbx-list" id="sbx-chat-cards"></div>';
    const list = s.querySelector('#sbx-chat-cards');
    list.append(
      card('💬 친구와 채팅', '친구를 골라 1:1로 대화해요', () => window.SABLOX_CHAT && window.SABLOX_CHAT.dmPick()),
      card('👥 그룹 만들기', '친구 최대 7명과 함께 그룹을 만들어요', () => window.SABLOX_CHAT && window.SABLOX_CHAT.newGroup()),
      card('📂 내 그룹 채팅', '내가 속한 그룹 대화를 열어요', () => window.SABLOX_CHAT && window.SABLOX_CHAT.groupList())
    );
    document.body.appendChild(s);
  }

  // 최근 1:1 대화: 친구별 마지막 말과 안 읽은 수를 보여 줘요
  let recentTimer = null;
  async function loadRecent() {
    const box = $('sbx-recent'), scr = $('sbx-scr-chat'), c = core();
    if (!box || !scr || scr.classList.contains('hidden') || !c || !c.sb) { clearInterval(recentTimer); recentTimer = null; return; }
    const { data, error } = await c.sb().rpc('dm_recent');
    if (error) return; // 못 불러오면 아래의 버튼으로 대화하면 돼요
    const rows = data || [];
    const sig = JSON.stringify(rows); if (box.dataset.sig === sig) return; box.dataset.sig = sig;
    box.textContent = '';
    if (!rows.length) return;
    const head = document.createElement('div'); head.className = 'sbx-box-h'; head.textContent = '최근 대화'; box.appendChild(head);
    rows.forEach(r => {
      const name = r.display_name || r.username, n = Number(r.unread) || 0;
      const b = card('💬 ' + name, (r.mine ? '나: ' : '') + String(r.last_body || '').slice(0, 60), () => window.SABLOX_SOCIAL && window.SABLOX_SOCIAL.dm({ username: r.username, display_name: r.display_name }));
      if (n) { const i = document.createElement('i'); i.textContent = '새 메시지 ' + n; i.style.cssText = 'font-style:normal;font-weight:900;color:#fca5a5'; b.appendChild(i); }
      box.appendChild(b);
    });
  }

  function buildFriends() {
    const s = document.createElement('section'); s.id = 'sbx-scr-friends'; s.className = 'screen sbx-scr hidden';
    s.innerHTML = '<h1 class="sbx-h">👥 친구</h1><p class="sbx-sub">친구를 찾아 요청하고, 친구 목록에서 대화·선물·프로필을 볼 수 있어요.</p>';
    document.body.appendChild(s);
  }

  function renderAccount() {
    const s = $('sbx-scr-account'); if (!s) return;
    setTimeout(loadInfo, 0);
    const p = (core() && core().profile && core().profile()) || {};
    const uname = p.username || '-', nick = p.display_name || p.username || '-';
    s.innerHTML =
      '<h1 class="sbx-h">👤 계정</h1>' +
      '<section class="sbx-box"><div class="sbx-box-h">프로필</div>' +
      '<div class="sbx-row"><span>🆔 계정 아이디</span><b>@' + esc(uname) + '</b></div>' +
      '<div class="sbx-row"><span>🙂 닉네임</span><b>' + esc(nick) + '</b></div>' +
      '<div class="sbx-row"><span>📍 지역</span><small id="sbx-v-region">불러오는 중</small></div>' +
      '<div class="sbx-row"><span>🌏 국가</span><small id="sbx-v-country">불러오는 중</small></div>' +
      '<div class="sbx-row"><span>🎂 연령대</span><small id="sbx-v-age">불러오는 중</small></div>' +
      '<div class="sbx-list" data-p></div></section>' +
      '<section class="sbx-box"><div class="sbx-box-h">더보기</div><div class="sbx-list" data-m></div></section>';
    const pl = s.querySelector('[data-p]'), ml = s.querySelector('[data-m]');
    pl.append(
      card('✏️ 닉네임 바꾸기', '', () => clickId('btn-nick')),
      card('🔑 비밀번호 바꾸기', '', () => clickId('btn-pw')),
      card('📝 소개글', '', () => clickId('btn-bio')),
      card('📍 지역 · 국가 · 연령대 수정', '본인만 볼 수 있어요 (선택 입력)', openInfoForm),
      card('🗑 회원 탈퇴', '계정 삭제 · 계정과 데이터를 모두 지워요 (되돌릴 수 없어요)', () => clickId('btn-withdraw'), true)
    );
    ml.append(
      card('✨ 플록스랜드 PLUS', '', () => clickId('btn-plus')),
      card('🎧 고객센터', '도움말 찾기와 관리자 문의', () => { location.href = '/help.html'; }),
      card('🚩 신고', '버그 신고 또는 사용자 신고', openReportChooser),
      card('🚪 로그아웃', '', () => clickId('btn-logout'), true)
    );
  }

  async function loadInfo() {
    const sb = core() && core().sb && core().sb(); if (!sb) return;
    const { data, error } = await sb.rpc('profile_info_get');
    const row = (data && data[0]) || {};
    const set = (id, v) => { const el = $(id); if (el) el.textContent = error ? '불러오지 못했어요' : (v || '입력 안 함'); };
    set('sbx-v-region', row.region); set('sbx-v-country', row.country); set('sbx-v-age', row.age_band);
  }

  function openInfoForm() {
    const sbx = window.SBX_UI; const sb = core() && core().sb && core().sb(); if (!sbx || !sb) return toast('잠시 후 다시 시도해 주세요');
    const sel = (id, opts) => '<select id="' + id + '" style="' + sbx.IN + '">' + opts.map(o => '<option value="' + esc(o) + '">' + esc(o || '선택 안 함') + '</option>').join('') + '</select>';
    const el = sbx.modal('sbx-info-form',
      '<div style="display:flex;justify-content:space-between;align-items:center"><b>📍 지역 · 국가 · 연령대</b><button id="sbx-if-x" style="' + sbx.GH + ';padding:6px 12px">닫기</button></div>' +
      '<small style="opacity:.75">선택 입력이에요. 나만 볼 수 있고, 다른 사람에게 보이지 않아요. 연령대는 보호자 동의 기준을 정하는 데만 써요.</small>' +
      '<label>국가' + sel('sbx-if-country', ['', '대한민국', '미국', '중국', '일본', '베트남', '기타']) + '</label>' +
      '<label>연령대' + sel('sbx-if-age', ['', '12세 이하', '13~15세', '16~18세', '19세 이상', '답하지 않음']) + '</label>' +
      '<label>지역 (시·도 정도만, 20자)<input id="sbx-if-region" maxlength="20" placeholder="예: 경기도, 오사카" style="' + sbx.IN + '"></label>' +
      '<p id="sbx-if-m" class="msg"></p><button id="sbx-if-save" style="' + sbx.BTN + '">저장</button>');
    $('sbx-if-x').onclick = () => sbx.close('sbx-info-form');
    sb.rpc('profile_info_get').then(({ data }) => {
      const r = (data && data[0]) || {};
      $('sbx-if-country').value = r.country || ''; $('sbx-if-age').value = r.age_band || ''; $('sbx-if-region').value = r.region || '';
    });
    $('sbx-if-save').onclick = async () => {
      const m = $('sbx-if-m');
      const { error } = await sb.rpc('profile_info_set', { p_country: $('sbx-if-country').value, p_age_band: $('sbx-if-age').value, p_region: $('sbx-if-region').value.trim() });
      if (error) return (m.textContent = /badword/.test(error.message) ? '나쁜 말이 들어 있어서 저장할 수 없어요.' : '저장하지 못했어요: ' + error.message);
      sbx.close('sbx-info-form'); toast('저장했어요'); loadInfo();
    };
    return el;
  }

  function openReportChooser() {
    const sbx = window.SBX_UI; if (!sbx) return toast('잠시 후 다시 시도해 주세요');
    const el = sbx.modal('sbx-report-pick',
      '<div style="display:flex;justify-content:space-between;align-items:center"><b>🚩 신고</b><button id="sbx-rp-x" style="' + sbx.GH + ';padding:6px 12px">닫기</button></div>' +
      '<button id="sbx-rp-bug" style="' + sbx.GH + ';text-align:left">🐞 버그 신고 · 게임이나 화면 문제</button>' +
      '<button id="sbx-rp-user" style="' + sbx.GH + ';text-align:left">🚩 사용자 신고 · 친구 목록에서 🚩 버튼으로 신고해요</button>');
    $('sbx-rp-x').onclick = () => sbx.close('sbx-report-pick');
    $('sbx-rp-bug').onclick = () => { sbx.close('sbx-report-pick'); clickId('btn-bug'); };
    $('sbx-rp-user').onclick = () => { sbx.close('sbx-report-pick'); go('friends'); };
    return el;
  }

  function buildAccount() {
    const s = document.createElement('section'); s.id = 'sbx-scr-account'; s.className = 'screen sbx-scr hidden';
    document.body.appendChild(s);
  }

  function buildRail() {
    if ($('sbx-side')) return;
    const css = document.createElement('style');
    css.textContent =
      '#sbx-side{position:fixed;left:0;top:0;bottom:0;z-index:40;width:84px;box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:10px 6px;background:#0d1124;border-right:1px solid #2a3260;overflow-y:auto}' +
      '#sbx-rail{display:flex;flex-direction:column;gap:6px}' +
      '#sbx-rail button{background:transparent;border:1px solid transparent;color:#cbd5e1;border-radius:12px;padding:10px 4px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:14px;font-weight:900;cursor:pointer}' +
      '#sbx-rail button .i{font-size:24px;line-height:1}' +
      '#sbx-rail button.on{background:#1e2a5a;color:#fff;border-color:#6366f1}' +
      '#sbx-rail button:hover{background:#16204a}' +
      'body.sbx-on{padding-bottom:0}' +
      'body.sbx-on #lobby,body.sbx-on #avatar,body.sbx-on #gdetail,body.sbx-on .sbx-scr{padding-left:98px!important;box-sizing:border-box}' +
      '.sbx-scr{position:relative;z-index:1;min-height:100vh;padding:28px 24px 48px 110px;box-sizing:border-box;color:#fff;max-width:960px;margin-left:auto;margin-right:auto}' +
      '.sbx-h{font-size:28px;font-weight:900;margin:6px 0 8px}' +
      '.sbx-sub{opacity:.95;margin:0 0 22px;font-size:17px;line-height:1.5;color:#e2e8f0}' +
      '.sbx-list{display:grid;gap:14px}' +
      '.sbx-card{background:#1b2452;border:1px solid #3b4a8a;color:#fff;border-radius:16px;padding:18px 20px;text-align:left;display:grid;gap:6px;cursor:pointer;font:inherit}' +
      '.sbx-card:hover{border-color:#6366f1}' +
      '.sbx-card b{font-size:21px;font-weight:900}.sbx-card small{opacity:.92;font-size:16px;line-height:1.4;color:#dbe4ff}' +
      '.sbx-card.danger{border-color:#b91c1c}.sbx-card.danger b{color:#fecaca}' +
      '.sbx-box{background:rgba(30,38,86,.72);border:1px solid #3b4a8a;border-radius:18px;padding:18px;margin:0 0 20px;display:grid;gap:12px}' +
      '.sbx-box-h{font-weight:900;font-size:19px;color:#fde68a}' +
      '.sbx-row{display:flex;justify-content:space-between;gap:12px;padding:12px 14px;background:rgba(0,0,0,.22);border-radius:12px;font-size:18px;font-weight:700}' +
      '.sbx-row small{opacity:.95;text-align:right;font-size:17px;color:#bfdbfe}' +
      'html.light .sbx-h,html.light .sbx-sub,html.light #sbx-scr-friends,html.light #sbx-scr-friends label,html.light #sbx-scr-friends .fr-item small,html.light #sbx-scr-friends .msg{color:#111827!important}' +
      'html.light #sbx-scr-friends b{color:#111827!important}' +
      'html.light #sbx-scr-friends input{color:#111827;background:#ffffff;border-color:#94a3b8}' +
      'html.light #sbx-scr-friends .fr-face{color:#111827}' +
      '#sbx-scr-friends{font-size:17px;color:#fff}' +
      'html:not(.light) #sbx-scr-friends>#friends-box>div{background:rgba(13,17,36,.88)!important;border-radius:18px;padding:16px!important}' +
      '#sbx-scr-friends>#friends-box,#sbx-scr-friends>#friends-box>div{box-sizing:border-box;width:100%!important;max-width:100%!important;min-width:0!important}' +
      '#sbx-scr-friends>#friends-box>div{grid-template-columns:minmax(0,1fr)!important}#sbx-scr-friends #friends-box div{min-width:0}' +
      '#sbx-scr-friends input{min-width:0}' +
      '#sbx-games-grid #game-filter{background:transparent!important;backdrop-filter:none}' +
      '@media (max-width:600px){#sbx-home{padding-top:62px!important}#sbx-home div:has(>#sbx-home-theme){top:10px!important;right:10px!important}}' +
      'html:not(.light) #sbx-scr-friends input::placeholder,#sbx-cmd-label::placeholder,#sbx-cmd-text::placeholder{color:#cbd5e1}' +
      '#sbx-scr-friends b{font-size:19px!important;opacity:1!important;color:#fff}' +
      '#sbx-scr-friends input{font-size:17px;padding:14px 16px}' +
      '#sbx-scr-friends button{font-size:16px;padding:12px 18px}' +
      '#sbx-scr-friends .fr-item{width:92px}' +
      '#sbx-scr-friends .fr-item small{font-size:15px;max-width:92px;opacity:1}' +
      '#sbx-scr-friends .fr-face{width:72px;height:72px;font-size:36px}' +
      '#sbx-scr-friends .msg{font-size:16px}' +
      '#sbx-games-grid .gtag{display:none}' +
      '#sbx-games-grid #game-filter input{font-size:16px}' +
      '#sbx-games-grid .grid{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px;width:100%}' +
      '#sbx-games-grid .game-card{width:auto;max-width:none;margin:0;position:relative;min-height:0}' +
      '#sbx-games-grid .game-card .thumb{min-height:120px;display:block}';
    document.head.appendChild(css);

    const side = document.createElement('nav'); side.id = 'sbx-side'; side.setAttribute('aria-label', '메뉴');
    const rail = document.createElement('div'); rail.id = 'sbx-rail';
    RAIL.forEach(r => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.key = r.key;
      b.innerHTML = '<span class="i">' + r.icon + '</span><span>' + r.label + '</span>';
      b.onclick = () => go(r.key);
      rail.appendChild(b);
    });
    side.appendChild(rail);
    const logo = document.createElement('div'); logo.id = 'sbx-logo';
    logo.style.cssText = 'display:flex;justify-content:center;padding:8px 0 4px';
    logo.innerHTML = '<img src="/img/logo.svg" alt="FloxLand" width="52" height="52" style="display:block;width:52px;height:52px;object-fit:contain">';
    const dock = document.createElement('div'); dock.id = 'sbx-dock';
    dock.style.cssText = 'margin-top:auto;display:flex;flex-direction:column;gap:6px';
    side.appendChild(dock);
    side.appendChild(logo);
    document.body.appendChild(side);
  }

  // 로그인 전·게임 중에는 메뉴를 숨겨요
  function sync() {
    const side = $('sbx-side'); if (!side) return;
    const authOn = $('auth') && !$('auth').classList.contains('hidden');
    const gameOn = $('game') && !$('game').classList.contains('hidden');
    const on = !authOn && !gameOn;
    side.style.display = on ? '' : 'none';
    document.body.classList.toggle('sbx-on', on);
    // 보이는 화면과 메뉴의 선택 표시를 항상 맞춰요 (게임을 마치고 돌아올 때 등)
    if (on) {
      const shown = SCREENS.find(([id]) => $(id) && !$(id).classList.contains('hidden'));
      if (shown && cur !== shown[1]) setActive(shown[1]);
    }
    dockFloating();
  }
  const SCREENS = [['sbx-home', 'home'], ['lobby', 'home'], ['sbx-scr-games', 'games'], ['sbx-scr-studio', 'studio'], ['sbx-scr-features', 'features'], ['sbx-scr-friends', 'friends'], ['avatar', 'avatar'], ['sbx-scr-chat', 'chat'], ['sbx-scr-admin', 'admin'], ['sbx-scr-account', 'account']];

  // 화면 위에 떠 있던 언어 선택·공지 버튼은 왼쪽 메뉴 아래에 넣어서 내용을 가리지 않게 해요
  const DOCK_CSS = {
    lang: 'width:100%;min-width:0;background:#1b2452;color:#fff;border:1px solid #3b4a8a;border-radius:10px;padding:6px 0;font:700 11px system-ui,sans-serif;cursor:pointer;appearance:none;-webkit-appearance:none;text-align:center;text-align-last:center',
    notice: 'width:100%;padding:8px 2px;border-radius:10px;border:1px solid #fbbf24;background:#111a33;color:#fde68a;font:800 13px system-ui,sans-serif;cursor:pointer'
  };
  const home = new WeakMap();
  function dockFloating() {
    const dock = $('sbx-dock'), side = $('sbx-side'); if (!dock || !side) return;
    const on = side.style.display !== 'none';
    let moved = false; try { moved = !!localStorage.getItem('sablox_notice_pos'); } catch (e) { /* 무시 */ }
    [[document.querySelector('.sbx-lang'), 'lang', on], [$('admin-notice-btn'), 'notice', on && !moved]].forEach(([el, key, inSide]) => {
      if (!el) return;
      if (inSide && el.parentNode !== dock) { if (!home.has(el)) home.set(el, el.style.cssText); el.style.cssText = DOCK_CSS[key]; dock.appendChild(el); }
      else if (!inSide && el.parentNode === dock) { el.style.cssText = home.get(el); document.body.appendChild(el); }
    });
  }

  function init() {
    buildRail(); buildFriends(); buildChat(); buildAccount(); buildGames(); buildAdmin(); buildFeatures(); syncAdminRail();
    const box = $('friends-box'); if (box) friendsBoxStyle = box.getAttribute('style') || '';
    setInterval(() => { sync(); syncGames(); syncAdminRail(); }, 400); sync();
    // 게임·로그인 화면을 드나들 때는 기다리지 않고 바로 메뉴를 맞춰요
    ['auth', 'game'].forEach(id => { const el = $(id); if (el) new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ['class'] }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
