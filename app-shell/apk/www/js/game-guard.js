/* 게임 화면 공통 안전장치
   1) 3D(WebGL)를 켤 수 없거나 게임 파일을 못 받으면 빈 화면 대신 안내와 로비 버튼을 보여줘요
   2) 오래 불러오면 진행 안내를 보여줘요
   3) 플랫폼 안에서 열렸을 때, 왼쪽 위 로비·메뉴·채팅 버튼과 겹치지 않게 자리를 비워요 */
(function () {
  'use strict';
  const inFrame = window.parent !== window;
  const page = location.pathname.split('/').pop().replace('.html', '');
  if (inFrame) {
    const SAFE = {
      chess: '#top{padding-left:176px!important}',
      skillpvp: '#hud{padding-left:176px!important}',
      speeddraw: '#hud{padding-left:176px!important}',
      'studio-edit': '#top{padding-left:176px!important}',
      icetag: '#hud{padding-left:176px!important;flex-wrap:wrap}',
      soccer: '#info{top:64px!important}',
      bomb: '#app{padding-top:76px!important}',
      numtiles: '#app:not(.play){padding-top:76px!important}#app.play .bar{padding-left:170px;min-height:60px}',
      fruitbell: '#app:not(.play){padding-top:76px!important}#app.play .bar{padding-left:170px;min-height:60px}#app.play #table{height:calc(100vh - 78px)}',
      treasure: '#info{top:64px!important}',
      zombie: '#lbTitle{margin-top:52px}'
    };
    if (SAFE[page]) { const s = document.createElement('style'); s.textContent = SAFE[page]; document.documentElement.appendChild(s); }
  }
  const leave = () => { if (inFrame) window.parent.postMessage({ type: 'sablox-exit' }, location.origin); else location.href = '/'; };
  function panel(id, text, buttons) {
    let o = document.getElementById(id); if (o) o.remove();
    o = document.createElement('div'); o.id = id; o.setAttribute('role', 'alert');
    o.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:#0b1226;color:#fff;font:700 17px/1.6 system-ui,sans-serif';
    const p = document.createElement('p'); p.textContent = text; p.style.cssText = 'margin:0;max-width:420px'; o.appendChild(p);
    buttons.forEach(([label, fn]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.style.cssText = 'min-width:180px;min-height:46px;border:0;border-radius:12px;background:#4f46e5;color:#fff;font:800 16px system-ui,sans-serif;cursor:pointer';
      b.onclick = fn; o.appendChild(b);
    });
    (document.body || document.documentElement).appendChild(o);
  }
  const fail = text => panel('sbx-fallback', text, [['🔄 다시 시도', () => location.reload()], ['🚪 로비로 돌아가기', leave]]);
  const needs3d = () => !!document.querySelector('script[src*="three"]');
  function has3d() {
    try {
      const c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl');
      if (!g) return false;
      const lose = g.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
      return true;
    } catch (e) { return false; }
  }
  const slow = setTimeout(() => {
    if (document.readyState !== 'complete') panel('sbx-slow', '게임을 불러오는 중이에요. 인터넷이 느리면 조금 더 걸려요…', [['🚪 로비로 돌아가기', leave]]);
  }, 8000);
  window.addEventListener('load', () => {
    clearTimeout(slow);
    const s = document.getElementById('sbx-slow'); if (s) s.remove();
    if (!needs3d()) return;
    if (!window.THREE) fail('게임에 필요한 파일을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.');
    else if (!has3d()) fail('이 기기에서는 3D 화면을 켤 수 없어요. 브라우저를 최신으로 바꾸거나 다른 기기에서 해 주세요.');
  });
})();
