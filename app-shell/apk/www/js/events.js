/* 우리 반 이벤트: 공동 목표 · 파티 · 불꽃놀이 · 오늘의 보물 · 숨은 장소 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SECRETS = [['logo', '#sbx-home h1', '홈의 큰 글씨'], ['games', '#sbx-scr-games .sbx-h', '게임 제목'], ['account', '#sbx-scr-account .sbx-h', '계정 제목']];
  const PLACES = [['#sbx-home', '홈'], ['#sbx-scr-games', '게임'], ['#sbx-scr-features', '기능'], ['#sbx-scr-chat', '채팅'], ['#sbx-scr-account', '계정']];
  const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  const place = () => PLACES[[...today()].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % PLACES.length];
  const load = () => { try { return JSON.parse(localStorage.getItem('sablox_stamps')) || {}; } catch (e) { return {}; } };
  const stamp = key => { const s = load(); if (s[key]) return false; s[key] = 1; try { localStorage.setItem('sablox_stamps', JSON.stringify(s)); } catch (e) { /* 무시 */ } return true; };
  const counts = () => { const k = Object.keys(load()); return { treasure: k.filter(x => x.startsWith('t:')).length, secret: k.filter(x => x.startsWith('s:')).length }; };

  function fireworks() {
    const old = $('ev-fx'); if (old) old.remove();
    const cv = document.createElement('canvas'); cv.id = 'ev-fx'; cv.width = innerWidth; cv.height = innerHeight;
    cv.style.cssText = 'position:fixed;inset:0;z-index:100060;pointer-events:none';
    document.body.appendChild(cv);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setTimeout(() => cv.remove(), 500); return; }
    const g = cv.getContext('2d'), parts = [];
    const boom = () => { const x = cv.width * (.15 + Math.random() * .7), y = cv.height * (.15 + Math.random() * .4), h = Math.random() * 360; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, v = 1 + Math.random() * 4; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: 'hsl(' + h + ',90%,65%)' }); } };
    let frame = 0;
    (function loop() {
      if (!cv.isConnected) return;
      if (frame < 180 && frame % 30 === 0) boom();
      g.clearRect(0, 0, cv.width, cv.height);
      parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .05; p.life -= .012; if (p.life > 0) { g.globalAlpha = p.life; g.fillStyle = p.c; g.fillRect(p.x, p.y, 4, 4); } });
      if (++frame < 280) requestAnimationFrame(loop); else cv.remove();
    })();
  }

  async function open() {
    const el = U().modal('ev-box', '<b>🎉 우리 반 이벤트</b><p>불러오는 중...</p>');
    const { data } = await C().sb().rpc('event_state');
    const s = data || {}, n = counts(), admin = C().isAdmin(), pct = s.goal > 0 ? Math.min(100, Math.round(s.count / s.goal * 100)) : 0;
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🎉 우리 반 이벤트</b><button type="button" id="ev-x" aria-label="닫기" style="' + U().GH + ';padding:6px 12px">×</button></div>' +
      (s.party ? '<div style="background:#be185d;color:#fff;border-radius:12px;padding:12px;font-weight:900">🎂 ' + esc(s.party) + '</div>' : '') +
      '<b>🤝 공동 목표</b>' + (s.goal > 0 ? '<div>' + esc(s.title || '함께 게임하기') + '</div><div role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" style="height:22px;border-radius:11px;background:#0004;overflow:hidden"><div style="width:' + pct + '%;height:100%;background:#22c55e"></div></div><small>' + Math.min(s.count, s.goal) + ' / ' + s.goal + (pct >= 100 ? ' · 🎊 목표 달성!' : '') + ' (한 사람이 하루에 게임마다 1번)</small>' : '<small>아직 정한 목표가 없어요.</small>') +
      '<b>🗝 탐험 도장</b><div>오늘의 보물은 <b>' + place()[1] + '</b> 화면에 숨어 있어요. ' + (load()['t:' + today()] ? '✅ 찾았어요!' : '') + '</div><small>지금까지 보물 ' + n.treasure + '개 · 숨은 장소 ' + n.secret + ' / ' + SECRETS.length + ' (이 기기에 저장돼요. 힌트: 어떤 큰 글씨를 5번 눌러 봐요)</small>' +
      '<button type="button" id="ev-fw" style="' + U().BTN + '">🎆 불꽃놀이</button>' +
      (admin ? '<details><summary style="cursor:pointer;font-weight:900">선생님 설정</summary><div style="display:grid;gap:8px;margin-top:8px"><input id="ev-gt" maxlength="30" placeholder="목표 이름" value="' + esc(s.title) + '" style="' + U().IN + '"><input id="ev-g" type="number" min="0" max="10000" placeholder="목표 횟수 (0이면 끄기)" style="' + U().IN + '"><button type="button" id="ev-gs" style="' + U().GH + '">목표 새로 시작</button><input id="ev-pt" maxlength="40" placeholder="파티 문구 (예: 12월 생일 파티!)" style="' + U().IN + '"><button type="button" id="ev-ps" style="' + U().GH + '">파티 열기 (하루 동안, 비우면 끄기)</button><p id="ev-m" class="msg"></p></div></details>' : '');
    $('ev-x').onclick = () => U().close('ev-box');
    $('ev-fw').onclick = () => { U().close('ev-box'); fireworks(); };
    if (!admin) return;
    const save = async (fn, args) => { const { data: r } = await C().sb().rpc(fn, args); if (r === 'ok') { U().toast('저장했어요'); open(); } else $('ev-m').textContent = r === 'word' ? '쓸 수 없는 말이 있어요.' : '저장하지 못했어요.'; };
    $('ev-gs').onclick = () => { const g = Number($('ev-g').value); if ($('ev-g').value === '' || !(g >= 0 && g <= 10000)) return ($('ev-m').textContent = '0~10000 사이 숫자를 넣어요.'); save('event_set_goal', { p_goal: Math.floor(g), p_title: $('ev-gt').value }); };
    $('ev-ps').onclick = () => save('event_set_party', { p_text: $('ev-pt').value });
  }

  /* 오늘의 보물: 날마다 다른 화면에 하나 */
  function hide() {
    const key = 't:' + today(), old = $('ev-gem');
    if (load()[key]) { if (old) old.remove(); return; }
    const sc = document.querySelector(place()[0]);
    if (!sc) return;
    if (old) { if (old.parentNode === sc) return; old.remove(); }
    const b = document.createElement('button'); b.type = 'button'; b.id = 'ev-gem'; b.textContent = '🎁'; b.setAttribute('aria-label', '숨은 보물');
    b.style.cssText = 'position:absolute;right:14px;top:45%;font-size:24px;background:none;border:0;cursor:pointer;opacity:.75;z-index:5;padding:6px';
    b.onclick = e => { e.stopPropagation(); if (stamp(key)) { U().toast('🎁 오늘의 보물을 찾았어요!'); fireworks(); } b.remove(); };
    sc.appendChild(b);
  }
  const taps = {};
  document.addEventListener('click', e => {
    SECRETS.forEach(([key, sel, label]) => {
      if (!e.target.closest || !e.target.closest(sel)) return;
      const t = taps[key] = (taps[key] || []).filter(x => Date.now() - x < 4000); t.push(Date.now());
      if (t.length >= 5) { taps[key] = []; if (stamp('s:' + key)) { U().toast('🕵️ 숨은 장소 발견: ' + label); fireworks(); } }
    });
  }, true);

  /* 파티가 열리면 한 번 알려 줘요 */
  let seen = '';
  async function party() {
    const c = C(), lobby = $('lobby');
    if (document.hidden || !c || !c.user || !c.user() || !lobby) return;
    if (!$('game') || $('game').classList.contains('hidden')) {
      const { data } = await c.sb().rpc('event_state');
      const p = data && data.party;
      if (p && p !== seen) { seen = p; U().toast('🎂 ' + p); fireworks(); }
    }
  }
  setTimeout(party, 5000); setInterval(party, 60000);

  function mount() {
    hide();
    const bar = $('season-bar'); if (!bar || $('sb-event') || !window.SBX_UI) return;
    const b = document.createElement('button'); b.id = 'sb-event'; b.textContent = '🎉 우리 반 이벤트'; b.style.cssText = U().BTN + ';padding:12px 16px;background:#7c3aed;color:#fff'; b.onclick = open; bar.appendChild(b);
  }
  setInterval(mount, 1500);
  window.SABLOX_EVENTS = { open, fireworks, place };
})();
