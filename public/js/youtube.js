/* 유튜브 구독 안내: 홈 · 게임 메뉴 · 기능 탭 · 게임을 마치고 나왔을 때(하루 한 번)
   게임을 가리는 팝업은 띄우지 않고, 구독해도 보상은 없어요(유튜브 규정). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  // 스토어 앱(어린이도 쓰는 앱) 안에서는 바깥 사이트로 가는 버튼을 보여 주지 않아요
  const inStoreApp = () => /(FloxLand|SABLOX)App/.test(navigator.userAgent) || !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (inStoreApp()) return;
  const url = () => { const u = (window.SABLOX_SITE || {}).youtube || ''; return /^https:\/\/(www\.|m\.)?youtube\.com\//.test(u) ? u : ''; };
  const RED = 'display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 18px;border-radius:12px;background:#c00;color:#fff;font-weight:900;text-decoration:none;box-sizing:border-box';
  function link(cls, text) {
    const a = document.createElement('a'); a.className = cls; a.href = url(); a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.textContent = text || '▶ 유튜브 구독하기'; a.style.cssText = RED; return a;
  }
  function home() {
    const body = $('sbx-home-body'); if (!body || $('yt-home')) return;
    const box = document.createElement('div'); box.id = 'yt-home'; box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
    const note = document.createElement('small'); note.textContent = 'FloxLand 소식을 영상으로 만나요 · 구독은 보호자와 함께';
    box.append(link('yt-sub'), note); body.after(box);
  }
  function gameMenu() {
    const menu = $('gmenu'); if (!menu || menu.querySelector('.yt-sub')) return;
    const leave = menu.querySelector('#gm-leave'); if (!leave) return;
    const a = link('yt-sub'); a.style.gridColumn = '1 / -1'; leave.parentElement.appendChild(a);
  }
  function bar() {
    const b = $('season-bar'); if (!b || $('sb-youtube')) return;
    const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'sb-youtube'; btn.textContent = '▶ 유튜브 구독'; btn.style.cssText = RED + ';border:0;cursor:pointer;font:inherit;font-weight:900';
    btn.onclick = () => window.open(url(), '_blank', 'noopener,noreferrer'); b.appendChild(btn);
  }
  /* 게임을 마치고 나온 뒤 화면 위쪽에(아래 카드를 가리지 않게) 작은 안내를 하루에 한 번만 */
  function afterGame() {
    let today = ''; try { today = new Date().toLocaleDateString('sv-SE'); if (localStorage.getItem('sablox_yt_day') === today) return; localStorage.setItem('sablox_yt_day', today); } catch (e) { return; }
    const box = document.createElement('div'); box.id = 'yt-after'; box.setAttribute('role', 'status');
    box.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:max(10px,env(safe-area-inset-top));z-index:60;display:flex;align-items:center;gap:8px;background:#111827f2;color:#fff;border-radius:16px;padding:10px 12px;width:max-content;max-width:94vw;box-shadow:0 8px 24px #0006';
    const t = document.createElement('span'); t.textContent = '재미있었나요?'; t.style.fontWeight = '800';
    const x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', '닫기'); x.style.cssText = 'background:none;border:0;color:#fff;font-size:22px;min-width:40px;min-height:40px;cursor:pointer';
    x.onclick = () => box.remove();
    box.append(t, link('yt-sub', '▶ 구독하기'), x); document.body.appendChild(box);
    setTimeout(() => box.remove(), 12000);
  }
  let playing = false;
  setInterval(() => {
    if (!url()) return;
    home(); bar();
    const g = $('game'); if (!g) return;
    const now = !g.classList.contains('hidden');
    if (playing && !now) afterGame();
    if (now && $('yt-after')) $('yt-after').remove();
    playing = now;
  }, 1000);
  new MutationObserver(() => { if (url()) gameMenu(); }).observe(document.documentElement, { childList: true, subtree: true });
})();
