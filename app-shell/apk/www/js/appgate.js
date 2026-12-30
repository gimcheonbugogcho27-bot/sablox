/* 게임은 웹과 앱 모두에서 해요. 앱 안에서는 floxland:// 링크를 받아 해당 게임을 연다. */
(function () {
  'use strict';
  var ua = navigator.userAgent, cap = window.Capacitor;
  var isApp = window.FL_IS_APP === true || /FloxLandApp|Electron/i.test(ua) || !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  function clean(s, re) { s = String(s || ''); return re.test(s) ? s : ''; }
  function query(game, room) {
    var g = clean(game, /^[A-Za-z0-9_-]{1,64}$/), r = clean(room, /^[A-Za-z0-9~_-]{1,64}$/);
    return g ? 'game=' + g + (r ? '&room=' + r : '') : '';
  }
  // 웹에서도 바로 플레이해요 (앱으로 넘기지 않아요)
  function block() { return false; }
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
