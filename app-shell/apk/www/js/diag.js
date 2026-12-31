/* 검은 화면 진단 (임시): 게임을 열고 8초 뒤 3D 화면 상태를 확인해 서버 오류 기록으로 보내요. 화면 그리기는 바꾸지 않아요. */
(() => {
  'use strict';
  const game = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const errs = [], add = m => { m = String(m).replace(/\s+/g, ' ').slice(0, 90); if (errs.length < 3 && !errs.includes(m)) errs.push(m); };
  addEventListener('error', e => e.message && add(e.message + ' ' + String(e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', e => add('promise ' + (e.reason && (e.reason.message || e.reason))));
  addEventListener('webglcontextlost', () => add('contextlost'), true);
  addEventListener('webglcontextcreationerror', e => add('createerror ' + e.statusMessage), true);
  ['error', 'warn'].forEach(k => { const f = console[k]; console[k] = function (...a) { const s = a.join(' '); if (/THREE|WebGL|shader/i.test(s)) add(s); return f.apply(this, a); }; });
  // 3D 그리기 횟수를 8초 동안만 세고 원래대로 돌려놔요
  let draws = 0, frames = 0, counting = true;
  const restore = [];
  [window.WebGLRenderingContext, window.WebGL2RenderingContext].forEach(C => {
    if (!C) return;
    ['drawArrays', 'drawElements'].forEach(n => { const f = C.prototype[n]; C.prototype[n] = function () { draws++; return f.apply(this, arguments); }; restore.push(() => { C.prototype[n] = f; }); });
  });
  const tick = () => { if (!counting) return; frames++; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  let done = false;
  function check(stuck) {
    if (done) return; done = true;
    counting = false;
    const d = draws; restore.forEach(f => f());
    const cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
    let info = 'nocanvas', black = false;
    if (cv) {
      info = 'cv=' + cv.width + 'x' + cv.height + '/' + cv.clientWidth + 'x' + cv.clientHeight;
      const gl = d && (cv.getContext('webgl2') || cv.getContext('webgl'));
      if (gl) {
        const px = new Uint8Array(4), seen = [];
        for (const [x, y] of [[.5, .5], [.2, .8], [.8, .2], [.5, .15]]) { gl.readPixels(Math.floor(gl.drawingBufferWidth * x), Math.floor(gl.drawingBufferHeight * y), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); seen.push(px[0] + px[1] + px[2]); }
        black = seen.every(v => v < 6);
        const x = gl.getExtension('WEBGL_debug_renderer_info');
        info += ' lost=' + (gl.isContextLost() ? 1 : 0) + ' gle=' + gl.getError() + ' px=' + seen.join(',') + ' gpu=' + String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).slice(0, 60);
      }
    }
    const msg = 'DIAG ' + (stuck === true ? 'STUCK ' : '') + 'fr=' + frames + ' draw=' + d + ' ' + info + (errs.length ? ' err=' + errs.join(' | ') : '');
    window.__diag = { msg, black };
    try { if (window.parent !== window && parent.SABLOX_ERR) parent.SABLOX_ERR(game, msg, 'diag'); } catch (e) { /* 보낼 수 없음 */ }
    if (stuck === true || black || (!d && window.THREE && !['egg', 'snow', 'studio', 'mapplay', 'studio-edit', 'speeddraw', 'chess', 'quiz', 'blockblast'].includes(game))) {
      const b = document.createElement('div'); b.id = 'fl-diag'; b.textContent = msg;
      b.style.cssText = 'position:fixed;left:8px;right:8px;top:96px;z-index:2147483400;background:#111;color:#fde047;border:2px solid #fde047;border-radius:10px;padding:8px;font:700 12px monospace;word-break:break-all';
      b.onclick = () => b.remove(); document.body.appendChild(b);
    }
  }
  // 게임이 그린 바로 뒤(같은 화면 갱신 안)에서 읽어야 해서 rAF 안에서 확인해요
  setTimeout(() => requestAnimationFrame(() => check()), 8000);
  // 화면 갱신이 아예 멈춘 경우에도 알 수 있게
  setTimeout(() => check(true), 11000);
})();
