/* 사블록스 홈페이지: "/" 에서 보이는 소개 화면. 게임 목록을 누르면 게임 소개 화면으로 넘어가요. 게임 로비는 "/play" 에서 그대로 쓸 수 있어요. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const core = () => window.SABLOX_CORE || null;

  // 로비의 기존 버튼을 글자로 찾아요 (홈 안의 카드는 제외)
  function findBtn(label) {
    const home = $('sbx-home');
    return Array.from(document.querySelectorAll('button')).find(b => (!home || !home.contains(b)) && b.textContent.indexOf(label) !== -1) || null;
  }

  function toast(msg) {
    if (window.SBX_UI && window.SBX_UI.toast) return window.SBX_UI.toast(msg);
    alert(msg);
  }

  function hideAllScreens() {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  }

  function card(title, sub, onclick) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sbx-card';
    b.innerHTML = '<b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '');
    b.onclick = onclick;
    return b;
  }

  function featureClick(label, after) {
    const btn = findBtn(label);
    if (!btn) return toast('아직 준비 중이에요. 잠시 뒤 다시 눌러 주세요.');
    if (btn.style.display === 'none') return toast('선생님 계정으로 로그인하면 쓸 수 있어요.');
    btn.click();
    if (after) setTimeout(after, 400);
  }

  function build() {
    const s = document.createElement('section');
    s.id = 'sbx-home';
    s.className = 'screen sbx-scr hidden';
    s.innerHTML =
      '<div style="display:flex;flex-direction:column;align-items:center;text-align:center;padding:12px 0 26px;gap:8px">' +
        '<img src="/img/logo.svg" alt="SABLOX" width="120" height="120" style="width:120px;height:120px;object-fit:contain">' +
        '<h1 class="sbx-h" style="margin:4px 0 0;font-size:40px;letter-spacing:3px">SABLOX</h1>' +
        '<p class="sbx-sub" style="margin:0">학급 친구들과 함께 만들고 즐기는 웹게임 놀이터</p>' +
      '</div>' +
      '<h2 class="sbx-h" style="font-size:22px">🎮 게임 목록</h2>' +
      '<p class="sbx-sub">게임을 누르면 소개와 시작 화면으로 넘어가요.</p>' +
      '<div id="sbx-home-games" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;margin-bottom:12px"></div>' +
      '<div id="sbx-home-all" style="margin-bottom:26px"></div>' +
      '<h2 class="sbx-h" style="font-size:22px">🧑‍🏫 수업에 쓰는 도구</h2>' +
      '<p class="sbx-sub">선생님은 학생 현황과 수업 도구를 한 곳에서 관리해요.</p>' +
      '<div id="sbx-home-tools" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;margin-bottom:26px"></div>' +
      '<h2 class="sbx-h" style="font-size:22px">🛡 안전하게 쓰기</h2>' +
      '<div class="sbx-box">' +
        '<div class="sbx-row"><span>욕설 자동 차단</span><small>채팅에서 나쁜 말은 보낼 수 없어요</small></div>' +
        '<div class="sbx-row"><span>친구끼리만 대화</span><small>대화는 친구와 친구 그룹에서만 해요</small></div>' +
        '<div class="sbx-row"><span>신고하기</span><small>문제가 있으면 계정 메뉴에서 신고해요</small></div>' +
      '</div>' +
      '<h2 class="sbx-h" style="font-size:22px">📰 최신 소식</h2>' +
      '<div class="sbx-list" style="margin-bottom:26px"><button type="button" class="sbx-card" id="sbx-home-news"><b>📋 업데이트 내역 보기</b><small>새로 바뀐 기능을 확인해요</small></button></div>' +
      '<footer style="text-align:center;font-size:14px;padding:18px 12px 24px;opacity:.95;line-height:1.7">' +
        '문의: <b>[선생님 이름]</b> · <b>[연락처 입력]</b><br>' +
        '<a href="/terms.html" target="_blank" rel="noopener">이용약관</a> · <a href="/privacy.html" target="_blank" rel="noopener">개인정보 처리방침</a>' +
      '</footer>';
    document.body.appendChild(s);

    $('sbx-home-tools').append(
      card('📊 선생님 대시보드', '학생 현황과 수업 관리', () => featureClick('선생님 대시보드')),
      card('✏️ 퀴즈 만들기', '친구들이 풀 퀴즈를 직접 만들어요', () => featureClick('창작 스튜디오', () => { const m = $('stu-make'); if (m) m.click(); })),
      card('🎨 그림 대회', '주제에 맞춰 그리고 투표해요', () => featureClick('그림 대회')),
      card('🗺️ 맵 만들기', '나만의 맵을 만들어 친구와 함께 해요', () => featureClick('맵 만들기'))
    );
    $('sbx-home-all').append(card('🎮 게임 전체 보기', '모든 게임을 로비에서 골라요', () => showLobby()));
    $('sbx-home-news').onclick = () => { const b = $('btn-news'); if (b) b.click(); else toast('업데이트 내역은 로그인 후 볼 수 있어요.'); };
    return s;
  }

  function renderGames() {
    const box = $('sbx-home-games'); if (!box) return;
    box.innerHTML = '';
    const c = core();
    const list = (c && c.games && c.games()) || [];
    if (!list.length) { box.innerHTML = '<p class="sbx-sub">게임을 불러오는 중이에요...</p>'; return; }
    list.forEach(g => {
      const title = (g.title || g.key || '').toString();
      const desc = (g.desc || '').toString();
      box.append(card(title, desc, () => { const cc = core(); if (cc && cc.launchKey) cc.launchKey(g.key); }));
    });
  }

  function showHome() {
    if (location.pathname !== '/') history.pushState({}, '', '/');
    if (!$('sbx-home')) build();
    hideAllScreens();
    const lobby = $('lobby'); if (lobby) lobby.classList.add('hidden');
    $('sbx-home').classList.remove('hidden');
    renderGames();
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

  window.SABLOX_HOME = { show: showHome, lobby: showLobby };
  watchLobby();
  wireBrand();
  if (location.pathname === '/') {
    // 첫 화면은 로그인 뒤 로비가 열릴 때 홈으로 바뀌어요.
  }
})();
