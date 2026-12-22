/* 사블록스 홈페이지: "/" 에서 보이는 화면. 로고·모둠·게임 하러 가기를 화면 가운데에 모아 둬요. 게임 로비는 "/play" 에서 그대로 쓸 수 있어요. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);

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

  function build() {
    const s = document.createElement('section');
    s.id = 'sbx-home';
    s.className = 'screen sbx-scr hidden';
    s.style.cssText = 'min-height:100vh;max-width:none;display:flex;align-items:center;justify-content:center;padding:32px 24px;box-sizing:border-box';
    s.innerHTML =
      '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:22px;width:min(560px,100%)">' +
        '<img src="/img/logo.svg" alt="SABLOX" width="150" height="150" style="width:150px;height:150px;object-fit:contain">' +
        '<h1 class="sbx-h" style="margin:0;font-size:44px;letter-spacing:3px">SABLOX</h1>' +
        '<p class="sbx-sub" style="margin:0">학급 친구들과 함께 만들고 즐기는 웹게임 놀이터</p>' +
        '<button type="button" id="sbx-home-groups" class="sbx-card" style="width:100%;text-align:center;justify-items:center"><b>👥 모둠</b><small>같은 모둠 친구를 찾고 함께 해요</small></button>' +
        '<button type="button" id="sbx-home-play" class="sbx-card" style="width:100%;text-align:center;justify-items:center"><b>🎮 게임 하러 가기</b><small>게임 목록은 게임 화면에서 골라요</small></button>' +
        '<footer style="font-size:14px;line-height:1.7;opacity:.95;margin-top:8px">' +
          '문의: <b>[선생님 이름]</b> · <b>[연락처 입력]</b><br>' +
          '<a href="/terms.html" target="_blank" rel="noopener">이용약관</a> · <a href="/privacy.html" target="_blank" rel="noopener">개인정보 처리방침</a>' +
        '</footer>' +
      '</div>';
    document.body.appendChild(s);
    $('sbx-home-groups').onclick = openGroups;
    $('sbx-home-play').onclick = () => showLobby();
    return s;
  }

  function showHome() {
    if (location.pathname !== '/') history.pushState({}, '', '/');
    if (!$('sbx-home')) build();
    hideAllScreens();
    const lobby = $('lobby'); if (lobby) lobby.classList.add('hidden');
    $('sbx-home').classList.remove('hidden');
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
})();
