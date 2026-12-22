/* 사블록스 홈페이지: "/" 에서 보이는 화면. 로고와 모둠을 화면 가운데에 두고, 게임은 왼쪽 메뉴의 🎮 게임에서 보여줘요. 게임 로비는 "/play" 에서 그대로 쓸 수 있어요. */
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
      ['🧠 실시간 퀴즈', '선생님 문제를 빨리 맞혀요', () => { const c = core(); if (c && c.launchKey) c.launchKey('quiz'); else toast('퀴즈를 불러오는 중이에요.'); }],
      ['🧹 캐시 정리', '임시 파일을 지우고 새로고침해요', () => clickBtn('btn-cache')]
    ];
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;width:100%';
    acts.forEach(([title, sub, fn]) => {
      const c = document.createElement('button');
      c.type = 'button'; c.className = 'sbx-card';
      c.style.cssText = 'text-align:left;justify-items:start';
      c.innerHTML = '<b>' + esc(title) + '</b><small>' + esc(sub) + '</small>';
      c.onclick = fn;
      grid.appendChild(c);
    });
    body.appendChild(grid);
  }

  function build() {
    const s = document.createElement('section');
    s.id = 'sbx-home';
    s.className = 'screen sbx-scr hidden';
    s.style.cssText = 'min-height:100vh;max-width:none;display:flex;align-items:center;justify-content:center;padding:32px 24px;box-sizing:border-box';
    s.innerHTML =
      '<div style="position:absolute;top:18px;right:22px"><span class="robux">R$ <b id="sbx-home-robux">0</b></span></div>' +
      '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:22px;width:min(760px,100%)">' +
        '<img src="/img/logo.svg" alt="SABLOX" width="130" height="130" style="width:130px;height:130px;object-fit:contain">' +
        '<h1 class="sbx-h" style="margin:0;font-size:44px;letter-spacing:3px">SABLOX</h1>' +
        '<p class="sbx-sub" style="margin:0">학급 친구들과 함께 만들고 즐기는 웹게임 놀이터</p>' +
        '<div id="sbx-home-body" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:12px"></div>' +
        '<footer style="font-size:14px;line-height:1.7;opacity:.95;margin-top:8px">' +
          '문의: <b>[선생님 이름]</b> · <b>[연락처 입력]</b><br>' +
          '<a href="/terms.html" target="_blank" rel="noopener">이용약관</a> · <a href="/privacy.html" target="_blank" rel="noopener">개인정보 처리방침</a>' +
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

  // 상단 R$: 로비에서 쓰는 로벅스 표시를 그대로 따라 보여줘요
  setInterval(() => {
    const src = $('robux'), dst = $('sbx-home-robux');
    if (src && dst && dst.textContent !== src.textContent) dst.textContent = src.textContent;
  }, 400);

  window.SABLOX_HOME = { show: showHome, lobby: showLobby, games: showGames };
  watchLobby();
  wireBrand();
})();
