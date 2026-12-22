/* 로비 사이드바: 왼쪽에 세로 메뉴(홈·친구·아바타·채팅·계정)를 두고, 선택한 메뉴의 기능을 옆 패널에 묶어 보여 줘요.
   기능 버튼은 기존 로비 버튼을 그대로 눌러 주므로 기존 동작은 바뀌지 않아요. 화면이 좁으면(900px 미만) 숨겨요. */
(function () {
  const GROUPS = [
    { key: 'home', icon: '🏠', label: '홈', items: [
      { icon: '🎮', label: '게임 목록', run: () => { const g = document.getElementById('game-list'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
      { icon: '🎬', label: '다시보기', id: 'btn-replay' },
      { icon: '📋', label: '업데이트 내역', id: 'btn-news' },
      { icon: '📜', label: '로벅스 내역', id: 'btn-robux-log' }
    ] },
    { key: 'friends', icon: '👥', label: '친구', items: [
      { icon: '➕', label: '친구 추가 · 요청', id: 'btn-friends' },
      { icon: '🏷️', label: '모둠 만들기', id: 'btn-friends', after: () => setTimeout(() => { const i = document.getElementById('gr-name'); if (i) i.focus(); }, 150) }
    ] },
    { key: 'avatar', icon: '🧍', label: '아바타', items: [
      { icon: '👕', label: '아바타 꾸미기', id: 'btn-avatar' }
    ] },
    { key: 'chat', icon: '💬', label: '채팅', items: [
      { icon: '🧑‍🤝‍🧑', label: '1:1 대화 (친구)', run: () => window.SABLOX_CHAT ? window.SABLOX_CHAT.dmPick() : toast('아직 준비 중이에요') },
      { icon: '👥', label: '그룹 만들기', run: () => window.SABLOX_CHAT ? window.SABLOX_CHAT.newGroup() : toast('아직 준비 중이에요') },
      { icon: '📂', label: '내 그룹 채팅', run: () => window.SABLOX_CHAT ? window.SABLOX_CHAT.groupList() : toast('아직 준비 중이에요') },
      { icon: '📢', label: '서버 채팅', run: () => {
        const b = document.getElementById('btn-chat');
        if (b && !document.getElementById('game').classList.contains('hidden')) return b.click();
        toast('게임에 들어가면 서버 채팅을 열 수 있어요');
      } }
    ] },
    { key: 'account', icon: '👤', label: '계정', items: [
      { icon: '⚙️', label: '계정 · 설정', id: 'btn-acct' },
      { icon: '🔑', label: '비밀번호 바꾸기', id: 'btn-pw' },
      { icon: '✏️', label: '닉네임 바꾸기', id: 'btn-nick' },
      { icon: '📝', label: '소개글', id: 'btn-bio' },
      { icon: '☀️', label: '화면 테마', id: 'btn-theme' },
      { icon: '🚪', label: '로그아웃', id: 'btn-logout' }
    ] }
  ];

  function toast(msg) {
    const d = document.createElement('div'); d.textContent = msg;
    d.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#b45309;color:#fff;font-weight:900;padding:10px 18px;border-radius:14px;z-index:99999;box-shadow:0 6px 20px #0006';
    document.body.appendChild(d); setTimeout(() => d.remove(), 3000);
  }

  function runItem(it) {
    if (it.run) return it.run();
    const el = it.id && document.getElementById(it.id);
    if (!el) return toast('아직 준비 중이에요');
    el.click();
    if (it.after) it.after();
  }

  function build() {
    if (document.getElementById('sbx-side')) return;
    const css = document.createElement('style');
    css.textContent =
      '#sbx-side{position:fixed;left:0;top:0;bottom:0;z-index:40;display:none;gap:0;background:#0d1124;border-right:1px solid #2a3260;box-sizing:border-box}' +
      '@media (min-width:900px){#sbx-side{display:flex}#lobby{padding-left:248px!important;box-sizing:border-box}}' +
      '#sbx-rail{width:76px;display:flex;flex-direction:column;gap:6px;padding:10px 6px;border-right:1px solid #2a3260;box-sizing:border-box;overflow-y:auto}' +
      '#sbx-rail button{background:transparent;border:1px solid transparent;color:#cbd5e1;border-radius:12px;padding:10px 4px;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12px;font-weight:800;cursor:pointer}' +
      '#sbx-rail button .i{font-size:20px;line-height:1}' +
      '#sbx-rail button.on{background:#1e2a5a;color:#fff;border-color:#6366f1}' +
      '#sbx-rail button:hover{background:#16204a}' +
      '#sbx-panel{width:170px;padding:12px 10px;display:flex;flex-direction:column;gap:6px;box-sizing:border-box;overflow-y:auto}' +
      '#sbx-panel .ph{font-size:13px;font-weight:900;color:#e0e7ff;margin:2px 4px 6px}' +
      '#sbx-panel button{background:#161d42;border:1px solid #2a3260;color:#fff;border-radius:10px;padding:9px 10px;text-align:left;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}' +
      '#sbx-panel button:hover{border-color:#6366f1}' +
      '@media (max-width:899px){#sbx-side{display:none!important}}';
    document.head.appendChild(css);

    const side = document.createElement('nav');
    side.id = 'sbx-side'; side.setAttribute('aria-label', '로비 메뉴');
    const rail = document.createElement('div'); rail.id = 'sbx-rail';
    const panel = document.createElement('div'); panel.id = 'sbx-panel';
    side.append(rail, panel);

    function showGroup(g) {
      rail.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.key === g.key));
      panel.innerHTML = '';
      const ph = document.createElement('div'); ph.className = 'ph'; ph.textContent = g.icon + ' ' + g.label;
      panel.appendChild(ph);
      g.items.forEach(it => {
        const b = document.createElement('button'); b.type = 'button';
        b.textContent = it.icon + ' ' + it.label;
        b.onclick = () => runItem(it);
        panel.appendChild(b);
      });
    }

    GROUPS.forEach(g => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.key = g.key;
      b.innerHTML = '<span class="i">' + g.icon + '</span><span>' + g.label + '</span>';
      b.onclick = () => showGroup(g);
      rail.appendChild(b);
    });
    showGroup(GROUPS[0]);
    document.body.appendChild(side);
  }

  // 로비는 처음부터 있는 화면이라 바로 만들어요. 로비가 숨겨지면 사이드바도 함께 숨겨져요(#sbx-side를 로비 안이 아닌 body에 둠 → 로비 표시 상태를 따름)
  function syncVisibility() {
    const side = document.getElementById('sbx-side'); const lobby = document.getElementById('lobby');
    if (!side || !lobby) return;
    side.style.display = lobby.classList.contains('hidden') ? 'none' : '';
  }
  function init() {
    build(); syncVisibility();
    const lobby = document.getElementById('lobby');
    if (lobby) new MutationObserver(syncVisibility).observe(lobby, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
