/* 플록스랜드 홈페이지: "/" 에서 보이는 화면. 로고와 모둠을 화면 가운데에 두고, 게임은 왼쪽 메뉴의 🎮 게임에서 보여줘요. 게임 로비는 "/play" 에서 그대로 쓸 수 있어요. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const core = () => window.SABLOX_CORE || null;

  function toast(msg) {
    if (window.SBX_UI && window.SBX_UI.toast) return window.SBX_UI.toast(msg);
    alert(msg);
  }

  function hideAllScreens() {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  }

  // 왼쪽 메뉴의 "친구" 버튼을 눌러 모둠 화면을 열어요
  function openGroups() {
    const btn = Array.from(document.querySelectorAll('#sbx-rail button')).find(b => b.textContent.indexOf('친구') !== -1);
    if (btn) btn.click(); else toast('친구 메뉴를 찾지 못했어요.');
  }

  // 소식: 로비에 그려지는 소식 카드를 홈에도 똑같이 보여줘요 (누르면 자세히 보기)
  let newsSig = null;
  function syncNews() {
    const dst = $('sbx-home-news'); if (!dst) return;
    const cards = Array.from(document.querySelectorAll('#news-box [data-n]'));
    const sig = cards.map(c => c.dataset.n + c.innerHTML).join('|');
    if (sig === newsSig) return;
    newsSig = sig;
    dst.innerHTML = '';
    cards.forEach(c => {
      const n = document.createElement('button');
      n.type = 'button'; n.className = 'sbx-card';
      n.style.cssText = 'text-align:left;align-content:start';
      n.innerHTML = c.innerHTML;
      n.onclick = () => { const o = document.querySelector('#news-box [data-n="' + c.dataset.n + '"]'); if (o) o.click(); };
      dst.appendChild(n);
    });
    dst.style.display = cards.length ? 'grid' : 'none';
  }
  setInterval(syncNews, 400);

  // 홈 가운데: 모둠 카드 하나
  function renderHomeBody() {
    const body = $('sbx-home-body'); if (!body) return;
    body.innerHTML = '';
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sbx-card';
    b.style.cssText = 'width:100%;text-align:center;justify-items:center';
    b.innerHTML = '<b>👥 모둠 열기</b><small>같은 모둠 친구를 찾고 함께 해요</small>';
    b.onclick = openGroups;
    body.appendChild(b);

    // 홈 화면 바로가기: 예전 로비 버튼(맵 만들기·가벼운 모드·그림 대회·퀴즈·캐시 정리)을 여기서도 눌러요
    const liteOn = () => { try { const v = localStorage.getItem('sablox_lite'); return v === '1' || (v === null && ((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2))); } catch (e) { return false; } };
    const clickBtn = id => { const el = $(id); if (el) el.click(); else toast('잠시 후 다시 눌러 주세요.'); };
    const acts = [
      ['🗺 맵 만들기', '나만의 점프맵을 만들어요', () => clickBtn('sb-map')],
      ['⚡ 가벼운 모드: ' + (liteOn() ? '켜짐' : '꺼짐'), '화질을 낮춰 부드럽게 해요', () => { clickBtn('sb-lite'); setTimeout(renderHomeBody, 60); }],
      ['🎨 그림 대회', '그림을 그리고 투표해요', () => clickBtn('sb-contest')],
      ['🧪 창작 스튜디오', '학생이 만든 퀴즈와 맵을 둘러봐요', () => clickBtn('sb-stu')],
      ['🧹 캐시 정리', '임시 파일을 지우고 새로고침해요', () => clickBtn('btn-cache')]
    ];
    const grid = document.createElement('div');
    grid.id = 'sbx-home-grid';
    grid.style.cssText = 'display:grid;gap:10px;width:100%';
    acts.forEach(([title, sub, fn]) => {
      const c = document.createElement('button');
      c.type = 'button'; c.className = 'sbx-card';
      c.style.cssText = 'text-align:left;justify-items:start';
      c.innerHTML = '<b>' + esc(title) + '</b><small>' + esc(sub) + '</small>';
      c.onclick = fn;
      grid.appendChild(c);
    });
    body.appendChild(grid);

    // 관리자 전용: 게임을 고르면 접속 중인 모든 학생을 그 게임으로 불러와요
    const core0 = core();
    if (core0 && core0.isAdmin && core0.isAdmin()) {
      const tp = document.createElement('button');
      tp.id = 'sbx-tp-btn'; tp.type = 'button'; tp.className = 'sbx-card';
      tp.style.cssText = 'width:100%;text-align:center;justify-items:center;border-color:#fbbf24';
      tp.innerHTML = '<b>🌍 전체 텔레포트 (관리자)</b><small>게임을 골라 모든 학생을 그 게임으로 불러와요</small>';
      tp.onclick = openTeleport;
      body.appendChild(tp);
    }
  }

  // 넓은 화면은 3개+2개, 좁은 화면은 2개씩(마지막은 한 줄 전체)이라 빈칸이 없어요
  const gridCss = document.createElement('style');
  gridCss.textContent = '#sbx-home-grid{grid-template-columns:repeat(6,minmax(0,1fr))}#sbx-home-grid>*{grid-column:span 2}#sbx-home-grid>:nth-child(n+4){grid-column:span 3}' +
    '@media (max-width:700px){#sbx-home-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#sbx-home-grid>*,#sbx-home-grid>:nth-child(n+4){grid-column:span 1}#sbx-home-grid>:last-child{grid-column:1/-1}}';
  document.head.appendChild(gridCss);

  function openTeleport() {
    const c = core(); if (!c || !c.teleportAll) return toast('잠시 후 다시 눌러 주세요.');
    let box = $('tp-modal'); if (box) box.remove();
    box = document.createElement('div'); box.id = 'tp-modal';
    box.style.cssText = 'position:fixed;inset:0;background:#0009;display:flex;align-items:center;justify-content:center;z-index:100003;padding:12px';
    const games = (c.games && c.games()) || [];
    box.innerHTML = '<div style="background:#1b2250;border:1px solid rgba(255,255,255,.25);border-radius:18px;padding:16px;width:min(420px,94vw);max-height:86vh;overflow:auto;color:#fff;box-sizing:border-box;display:flex;flex-direction:column;gap:8px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b>🌍 전체 텔레포트</b><button id="tp-x" style="padding:6px 12px">닫기</button></div>' +
      '<p style="margin:0;font-size:13px;opacity:.85">고른 게임으로 접속 중인 모든 학생을 불러와요.</p>' +
      games.map((g, i) => '<button data-i="' + i + '" style="text-align:left;padding:10px 12px">' + esc(g.title || g.key) + '</button>').join('') + '</div>';
    document.body.appendChild(box);
    box.addEventListener('click', e => { if (e.target === box || e.target.id === 'tp-x') box.remove(); });
    box.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => {
      const g = games[Number(b.dataset.i)]; if (!g) return;
      if (!(await c.ask('접속 중인 모든 학생을 「' + (g.title || g.key) + '」(으)로 불러올까요?'))) return;
      box.remove();
      if (c.teleportAll(g.key)) toast('📥 모든 학생을 ' + (g.title || g.key) + '(으)로 불러왔어요');
      else toast('불러오지 못했어요.');
    });
  }

  function contactLine() {
    const c = window.SABLOX_SITE || {};
    const parts = [[c.teacherName, c.also].filter(Boolean).join(', '), c.contact].filter(Boolean).map(v => '<b>' + String(v).replace(/[&<>"]/g, x => '&#' + x.charCodeAt(0) + ';') + '</b>');
    return parts.length ? '문의: ' + parts.join(' · ') + '<br>' : '';
  }

  function build() {
    const s = document.createElement('section');
    s.id = 'sbx-home';
    s.className = 'screen sbx-scr hidden';
    s.style.cssText = 'min-height:100vh;max-width:none;display:flex;align-items:center;justify-content:center;padding:32px 24px;box-sizing:border-box';
    s.innerHTML =
      '<div style="position:absolute;top:18px;right:22px;display:flex;gap:8px;align-items:center"><button type="button" id="sbx-home-theme" class="ghost" style="padding:8px 14px">☀️ 밝게</button><span class="robux">♦ <b id="sbx-home-robux">0</b></span></div>' +
      '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:22px;width:min(760px,100%)">' +
        '<img src="/img/logo.svg" alt="FloxLand" width="130" height="130" style="width:130px;height:130px;object-fit:contain">' +
        '<h1 class="sbx-h" style="margin:0;font-size:44px;letter-spacing:3px">FloxLand</h1>' +
        '<p class="sbx-sub" style="margin:0">학급 친구들과 함께 만들고 즐기는 웹게임 놀이터</p>' +
        '<div id="sbx-home-news" style="width:100%;display:none;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px"></div>' +
        '<div id="sbx-home-body" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:12px"></div>' +
        '<footer style="font-size:14px;line-height:1.7;opacity:.95;margin-top:8px">' +
          contactLine() +
          '<a href="/help.html">고객센터</a> · <a href="/terms.html" target="_blank" rel="noopener">이용약관</a> · <a href="/privacy.html" target="_blank" rel="noopener">개인정보 처리방침</a>' +
        '</footer>' +
      '</div>';
    document.body.appendChild(s);
    renderHomeBody();
    return s;
  }

  // 왼쪽 메뉴 🎮 게임: 게임 목록 화면
  function showGames() {
    let sc = $('sbx-scr-games');
    if (!sc) {
      sc = document.createElement('section');
      sc.id = 'sbx-scr-games';
      sc.className = 'screen sbx-scr hidden';
      sc.innerHTML = '<h1 class="sbx-h">🎮 게임</h1><p class="sbx-sub">게임을 골라 바로 시작해요.</p><div id="sbx-games-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;width:100%"></div>';
      document.body.appendChild(sc);
    }
    const grid = $('sbx-games-grid');
    grid.innerHTML = '';
    const c = core();
    const list = (c && c.games && c.games()) || [];
    if (!list.length) grid.innerHTML = '<p class="sbx-sub">게임을 불러오는 중이에요...</p>';
    list.forEach(g => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sbx-card';
      b.style.cssText = 'text-align:left;justify-items:start';
      b.innerHTML = '<b>' + esc((g.title || g.key || '').toString()) + '</b>' + (g.desc ? '<small>' + esc(String(g.desc)) + '</small>' : '');
      b.onclick = () => { const cc = core(); if (cc && cc.launchKey) cc.launchKey(g.key); };
      grid.appendChild(b);
    });
    hideAllScreens();
    const lobby = $('lobby'); if (lobby) lobby.classList.add('hidden');
    sc.classList.remove('hidden');
    window.scrollTo(0, 0);
  }

  function showHome() {
    if (location.pathname !== '/') history.pushState({}, '', '/');
    if (!$('sbx-home')) build();
    hideAllScreens();
    const lobby = $('lobby'); if (lobby) lobby.classList.add('hidden');
    $('sbx-home').classList.remove('hidden');
    renderHomeBody();
    window.scrollTo(0, 0);
  }

  function showLobby() {
    if (location.pathname !== '/play') history.pushState({}, '', '/play');
    hideAllScreens();
    const lobby = $('lobby'); if (lobby) lobby.classList.remove('hidden');
    window.scrollTo(0, 0);
  }

  // 로비가 열리려고 할 때: "/" 에서는 홈으로 바꿔요. 게임 화면에서 로비로 돌아갈 때도 홈으로 가요.
  function watchLobby() {
    const lobby = $('lobby'); if (!lobby) return;
    new MutationObserver(() => {
      if (!lobby.classList.contains('hidden') && location.pathname === '/') showHome();
    }).observe(lobby, { attributes: true, attributeFilter: ['class'] });
  }

  function wireBrand() {
    const brand = document.querySelector('#lobby .brand');
    if (brand) { brand.style.cursor = 'pointer'; brand.title = '홈으로'; brand.onclick = () => showHome(); }
  }

  // 상단 ♦·밝게/어둡게: 로비의 값과 버튼을 그대로 따라요
  document.addEventListener('click', e => { if (e.target && e.target.id === 'sbx-home-theme') { const tb = $('btn-theme'); if (tb) tb.click(); } });
  setInterval(() => {
    const src = $('robux'), dst = $('sbx-home-robux');
    if (src && dst && dst.textContent !== src.textContent) dst.textContent = src.textContent;
    const tb = $('btn-theme'), ht = $('sbx-home-theme');
    if (tb && ht && ht.textContent !== tb.textContent) ht.textContent = tb.textContent;
    // 관리자 로그인이 끝난 뒤에 전체 텔레포트 버튼을 보여 줘요
    const c = core(); if (c && c.isAdmin && c.isAdmin() && !$('sbx-tp-btn') && $('sbx-home') && !$('sbx-home').classList.contains('hidden')) renderHomeBody();
  }, 400);

  window.SABLOX_HOME = { show: showHome, lobby: showLobby, games: showGames };
  watchLobby();
  wireBrand();
})();
