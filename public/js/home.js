/* 사블록스 홈페이지: "/" 에서 보이는 화면. 로고와 탭(모둠·게임)을 화면 가운데에 두고, 게임 탭에서 게임 목록을 보여줘요. 게임 로비는 "/play" 에서 그대로 쓸 수 있어요. */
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

  function tabStyle(on) {
    return 'padding:12px 26px;border-radius:14px;font-size:17px;font-weight:900;cursor:pointer;border:2px solid ' +
      (on ? '#818cf8' : '#3b4a8a') + ';background:' + (on ? '#3730a3' : 'rgba(30,38,86,.72)') + ';color:#fff';
  }

  let activeTab = 'games';
  function renderTab(which) {
    activeTab = which;
    const tabs = $('sbx-home-tabs'); const body = $('sbx-home-body');
    if (!tabs || !body) return;
    tabs.querySelectorAll('button').forEach(b => { b.style.cssText = tabStyle(b.dataset.tab === which); });
    body.innerHTML = '';
    if (which === 'groups') {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sbx-card';
      b.style.cssText = 'width:100%;text-align:center;justify-items:center';
      b.innerHTML = '<b>👥 모둠 열기</b><small>같은 모둠 친구를 찾고 함께 해요</small>';
      b.onclick = openGroups;
      body.appendChild(b);
      return;
    }
    // 게임 탭: 게임 목록
    const c = core();
    const list = (c && c.games && c.games()) || [];
    if (!list.length) { body.innerHTML = '<p class="sbx-sub" style="margin:0">게임을 불러오는 중이에요...</p>'; return; }
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;width:100%';
    list.forEach(g => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sbx-card';
      b.style.cssText = 'text-align:left;justify-items:start';
      b.innerHTML = '<b>' + esc((g.title || g.key || '').toString()) + '</b>' + (g.desc ? '<small>' + esc(String(g.desc)) + '</small>' : '');
      b.onclick = () => { const cc = core(); if (cc && cc.launchKey) cc.launchKey(g.key); };
      grid.appendChild(b);
    });
    body.appendChild(grid);
  }

  function build() {
    const s = document.createElement('section');
    s.id = 'sbx-home';
    s.className = 'screen sbx-scr hidden';
    s.style.cssText = 'min-height:100vh;max-width:none;display:flex;align-items:center;justify-content:center;padding:32px 24px;box-sizing:border-box';
    s.innerHTML =
      '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:22px;width:min(760px,100%)">' +
        '<img src="/img/logo.svg" alt="SABLOX" width="130" height="130" style="width:130px;height:130px;object-fit:contain">' +
        '<h1 class="sbx-h" style="margin:0;font-size:44px;letter-spacing:3px">SABLOX</h1>' +
        '<p class="sbx-sub" style="margin:0">학급 친구들과 함께 만들고 즐기는 웹게임 놀이터</p>' +
        '<div id="sbx-home-tabs" style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">' +
          '<button type="button" data-tab="groups">👥 모둠</button>' +
          '<button type="button" data-tab="games">🎮 게임</button>' +
        '</div>' +
        '<div id="sbx-home-body" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:12px"></div>' +
        '<footer style="font-size:14px;line-height:1.7;opacity:.95;margin-top:8px">' +
          '문의: <b>[선생님 이름]</b> · <b>[연락처 입력]</b><br>' +
          '<a href="/terms.html" target="_blank" rel="noopener">이용약관</a> · <a href="/privacy.html" target="_blank" rel="noopener">개인정보 처리방침</a>' +
        '</footer>' +
      '</div>';
    document.body.appendChild(s);
    s.querySelectorAll('#sbx-home-tabs button').forEach(b => { b.onclick = () => renderTab(b.dataset.tab); });
    renderTab('games');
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
    renderTab(activeTab);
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

  window.SABLOX_HOME = { show: showHome, lobby: showLobby, games: showGames };
  watchLobby();
  wireBrand();
})();
