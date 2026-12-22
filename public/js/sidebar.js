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
    { key: 'friends', icon: '👥', label: '친구' },
    { key: 'avatar', icon: '🧍', label: '아바타' },
    { key: 'chat', icon: '💬', label: '채팅' },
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

  // 친구 창을 화면 안으로 옮기거나 원래 자리(모달)로 되돌려요
  function placeFriendsBox(inScreen) {
    const box = $('friends-box'), scr = $('sbx-scr-friends'); if (!box || !scr) return;
    if (friendsBoxStyle === null) friendsBoxStyle = box.getAttribute('style') || '';
    const close = $('fr-close');
    if (inScreen) {
      if (box.parentNode !== scr) scr.appendChild(box);
      box.setAttribute('style', 'position:static;display:block;background:none;padding:0;z-index:auto;inset:auto');
      if (close) close.style.display = 'none';
    } else {
      if (box.parentNode !== document.body) document.body.appendChild(box);
      box.setAttribute('style', friendsBoxStyle);
      if (close) close.style.display = '';
    }
  }

  function hideAllScreens() {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  }

  function go(key) {
    if (key !== 'friends') placeFriendsBox(false);
    hideAllScreens();
    setActive(key);
    if (key === 'home') { const l = $('lobby'); if (l) l.classList.remove('hidden'); return; }
    if (key === 'avatar') { clickId('btn-avatar'); return; }
    if (key === 'friends') {
      $('sbx-scr-friends').classList.remove('hidden');
      clickId('btn-friends');            // 친구 목록을 새로 불러오고
      placeFriendsBox(true);             // 화면 안에 보이게 옮겨요
      return;
    }
    if (key === 'chat') { $('sbx-scr-chat').classList.remove('hidden'); return; }
    if (key === 'account') { renderAccount(); $('sbx-scr-account').classList.remove('hidden'); }
  }

  function card(title, sub, onclick, danger) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sbx-card' + (danger ? ' danger' : '');
    b.innerHTML = '<b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '');
    b.onclick = onclick; return b;
  }

  function buildChat() {
    const s = document.createElement('section'); s.id = 'sbx-scr-chat'; s.className = 'screen sbx-scr hidden';
    s.innerHTML = '<h1 class="sbx-h">💬 채팅</h1><p class="sbx-sub">친구와 1:1로 대화하거나, 친구끼리 그룹을 만들어 함께 얘기해요.</p><div class="sbx-list"></div>';
    const list = s.querySelector('.sbx-list');
    list.append(
      card('💬 친구와 채팅', '친구를 골라 1:1로 대화해요', () => window.SABLOX_CHAT && window.SABLOX_CHAT.dmPick()),
      card('👥 그룹 만들기', '친구 최대 7명과 함께 그룹을 만들어요', () => window.SABLOX_CHAT && window.SABLOX_CHAT.newGroup()),
      card('📂 내 그룹 채팅', '내가 속한 그룹 대화를 열어요', () => window.SABLOX_CHAT && window.SABLOX_CHAT.groupList())
    );
    document.body.appendChild(s);
  }

  function buildFriends() {
    const s = document.createElement('section'); s.id = 'sbx-scr-friends'; s.className = 'screen sbx-scr hidden';
    s.innerHTML = '<h1 class="sbx-h">👥 친구</h1><p class="sbx-sub">친구를 찾아 요청하고, 친구 목록에서 대화·선물·프로필을 볼 수 있어요.</p>';
    document.body.appendChild(s);
  }

  function renderAccount() {
    const s = $('sbx-scr-account'); if (!s) return;
    const p = (core() && core().profile && core().profile()) || {};
    const uname = p.username || '-', nick = p.display_name || p.username || '-';
    s.innerHTML =
      '<h1 class="sbx-h">👤 계정</h1>' +
      '<section class="sbx-box"><div class="sbx-box-h">프로필</div>' +
      '<div class="sbx-row"><span>🆔 계정 아이디</span><b>@' + esc(uname) + '</b></div>' +
      '<div class="sbx-row"><span>🙂 닉네임</span><b>' + esc(nick) + '</b></div>' +
      '<div class="sbx-row"><span>📍 위치</span><small>준비 중 (개인정보 처리방침 반영 후)</small></div>' +
      '<div class="sbx-row"><span>🌏 국가</span><small>준비 중 (개인정보 처리방침 반영 후)</small></div>' +
      '<div class="sbx-row"><span>🎂 나이</span><small>준비 중 (개인정보 처리방침 반영 후)</small></div>' +
      '<div class="sbx-list" data-p></div></section>' +
      '<section class="sbx-box"><div class="sbx-box-h">더보기</div><div class="sbx-list" data-m></div></section>';
    const pl = s.querySelector('[data-p]'), ml = s.querySelector('[data-m]');
    pl.append(
      card('✏️ 닉네임 바꾸기', '', () => clickId('btn-nick')),
      card('🔑 비밀번호 바꾸기', '', () => clickId('btn-pw')),
      card('📝 소개글', '', () => clickId('btn-bio')),
      card('🗑 탈퇴', '계정과 데이터를 모두 지워요 (되돌릴 수 없어요)', () => clickId('btn-withdraw'), true)
    );
    ml.append(
      card('✨ 사블록스 PLUS', '', () => clickId('btn-plus')),
      card('🚩 신고', '버그나 문제를 알려 주세요', () => clickId('btn-bug')),
      card('🗑 계정 삭제', '탈퇴와 같아요', () => clickId('btn-withdraw'), true),
      card('🚪 로그아웃', '', () => clickId('btn-logout'), true)
    );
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
      '#sbx-rail button{background:transparent;border:1px solid transparent;color:#cbd5e1;border-radius:12px;padding:10px 4px;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12px;font-weight:800;cursor:pointer}' +
      '#sbx-rail button .i{font-size:20px;line-height:1}' +
      '#sbx-rail button.on{background:#1e2a5a;color:#fff;border-color:#6366f1}' +
      '#sbx-rail button:hover{background:#16204a}' +
      'body.sbx-on #lobby,body.sbx-on #avatar,body.sbx-on #gdetail,body.sbx-on .sbx-scr{padding-left:98px!important;box-sizing:border-box}' +
      '.sbx-scr{position:relative;z-index:1;min-height:100vh;padding:20px 16px 40px 98px;box-sizing:border-box;color:#fff;max-width:900px}' +
      '.sbx-h{font-size:22px;margin:6px 0 4px}' +
      '.sbx-sub{opacity:.75;margin:0 0 14px;font-size:14px}' +
      '.sbx-list{display:grid;gap:8px}' +
      '.sbx-card{background:#161d42;border:1px solid #2a3260;color:#fff;border-radius:14px;padding:14px 14px;text-align:left;display:grid;gap:2px;cursor:pointer;font:inherit}' +
      '.sbx-card:hover{border-color:#6366f1}' +
      '.sbx-card b{font-size:16px}.sbx-card small{opacity:.7;font-size:12px}' +
      '.sbx-card.danger{border-color:#7f1d1d}.sbx-card.danger b{color:#fecaca}' +
      '.sbx-box{background:#11173a;border:1px solid #2a3260;border-radius:16px;padding:12px;margin:0 0 14px;display:grid;gap:8px}' +
      '.sbx-box-h{font-weight:900;font-size:14px;opacity:.85}' +
      '.sbx-row{display:flex;justify-content:space-between;gap:10px;padding:8px 10px;background:#0d1124;border-radius:10px;font-size:14px}' +
      '.sbx-row small{opacity:.6;text-align:right}';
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
    // 로비로 돌아갔는데 다른 메뉴가 켜진 상태로 남아 있으면 홈으로 표시
    if (on && cur !== 'home' && $('lobby') && !$('lobby').classList.contains('hidden')) setActive('home');
  }

  function init() {
    buildRail(); buildFriends(); buildChat(); buildAccount();
    const box = $('friends-box'); if (box) friendsBoxStyle = box.getAttribute('style') || '';
    setInterval(sync, 400); sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
