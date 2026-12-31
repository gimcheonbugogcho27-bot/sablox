/* 게임 안에서 실행: 가벼운 모드(해상도·프레임 낮춤)와 오류 자동 보고. 게임은 그대로, 부담만 줄여요. */
(function () {
  'use strict';
  let lite = false;
  try { const v = localStorage.getItem('sablox_lite'); lite = v === '1' || (v === null && ((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2))); } catch (e) { /* 무시 */ }
  if (lite) {
    try { Object.defineProperty(window, 'devicePixelRatio', { get: () => 1, configurable: true }); } catch (e) { /* 무시 */ }
    const raf = window.requestAnimationFrame.bind(window); let last = 0;
    window.requestAnimationFrame = function (cb) {
      return raf(function tick(t) { if (t !== last && t - last < 30) return raf(tick); last = t; cb(t); });
    };
  }
  const game = (location.pathname.split('/').pop() || '').replace('.html', '') || 'game';
  const seen = {};
  function rep(msg, src) {
    msg = String(msg || '').slice(0, 300); if (!msg || seen[msg] || Object.keys(seen).length > 8) return; seen[msg] = 1;
    try { if (window.parent !== window && parent.SABLOX_ERR) parent.SABLOX_ERR(game, msg, src); } catch (e) { /* 무시 */ }
  }
  addEventListener('error', e => rep(e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', e => rep('promise: ' + (e.reason && (e.reason.message || e.reason)), ''));
})();
