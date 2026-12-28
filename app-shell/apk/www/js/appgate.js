/* 웹은 둘러보기, 게임은 FloxLand 앱에서. 앱 안에서는 floxland:// 링크를 받아 해당 게임을 연다. */
(function () {
  'use strict';
  var ua = navigator.userAgent, cap = window.Capacitor;
  var isApp = window.FL_IS_APP === true || /FloxLandApp|Electron/i.test(ua) || !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  var os = /Android/i.test(ua) ? 'android' : /Windows/i.test(ua) ? 'windows' : '';   // 그 밖(아이폰·맥 등)은 앱이 없어 웹에서 그대로 플레이
  var STORE = 'https://play.google.com/store/apps/details?id=com.fluxland';
  var EXE = 'https://github.com/gimcheonbugogcho27-bot/sablox/releases/download/latest/FloxLand-Play-Setup.exe';
  function clean(s, re) { s = String(s || ''); return re.test(s) ? s : ''; }
  function query(game, room) {
    var g = clean(game, /^[A-Za-z0-9_-]{1,64}$/), r = clean(room, /^[A-Za-z0-9~_-]{1,64}$/);
    return g ? 'game=' + g + (r ? '&room=' + r : '') : '';
  }
  function openUrl(q) {
    if (os === 'android') return 'intent://play?' + q + '#Intent;scheme=floxland;package=com.fluxland;S.browser_fallback_url=' + encodeURIComponent(STORE) + ';end';
    return 'floxland://play?' + q;
  }
  function el(tag, css, text) { var e = document.createElement(tag); e.style.cssText = css; if (text) e.textContent = text; return e; }
  function popup(g, q) {
    var old = document.getElementById('fl-gate'); if (old) old.remove();
    var back = el('div', 'position:fixed;inset:0;z-index:100000;background:rgba(5,8,20,.8);display:grid;place-items:center;padding:16px'); back.id = 'fl-gate';
    var box = el('div', 'background:#141b34;color:#fff;border-radius:18px;padding:22px;max-width:360px;width:100%;text-align:center');
    box.appendChild(el('h3', 'margin:0 0 8px', g.title || 'FloxLand'));
    box.appendChild(el('p', 'margin:0 0 16px;opacity:.85', '게임은 FloxLand 앱에서 할 수 있어요.'));
    var btn = 'display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:14px;border-radius:12px;border:0;font:700 16px system-ui;text-decoration:none;color:#fff;cursor:pointer;background:';
    var open = el('a', btn + '#22a45d', '▶ 앱에서 열기'); open.id = 'fl-open'; open.href = openUrl(q); box.appendChild(open);
    var get = el('a', btn + '#6d5efc', os === 'android' ? 'Google Play에서 받기' : 'FloxLand 다운로드 (exe)'); get.id = 'fl-get'; get.href = os === 'android' ? STORE : EXE; box.appendChild(get);
    var x = el('button', btn + '#2b3558', '닫기'); x.onclick = function () { back.remove(); }; box.appendChild(x);
    back.appendChild(box); back.onclick = function (e) { if (e.target === back) back.remove(); }; document.body.appendChild(back);
  }
  // 게임을 시작하려 할 때 호출. true 면 웹에서는 시작하지 않는다.
  function block(g, room, relay) {
    if (isApp || !os || relay) return false;   // 교실 중계 서버로 접속한 경우는 웹에서 그대로
    var q = query(g.key, room); if (!q) return false;
    popup(g, q);
    try { location.href = openUrl(q); } catch (e) { /* 버튼으로 다시 시도 */ }   // 설치돼 있으면 바로 열려요
    return true;
  }
  function follow(url) {
    var m = /^floxland:\/\/play\/?\?(.*)$/.exec(url || ''); if (!m) return;
    var p = new URLSearchParams(m[1]), q = query(p.get('game'), p.get('room')); if (!q) return;
    location.replace(location.pathname + '?' + q.replace('game=', 'join='));
  }
  var App = isApp && cap && cap.Plugins && cap.Plugins.App;
  if (App) {
    App.addListener('appUrlOpen', function (e) { follow(e && e.url); });
    App.getLaunchUrl().then(function (r) {   // 앱이 꺼져 있다가 링크로 켜진 경우 (한 번만)
      var u = r && r.url; if (!u || sessionStorage.getItem('fl_launch') === u) return;
      sessionStorage.setItem('fl_launch', u); follow(u);
    }, function () {});
  }
  window.FLGate = { block: block, follow: follow };
})();
