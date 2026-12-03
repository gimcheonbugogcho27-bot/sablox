/* SABLOX 멀티플레이 (게임 쪽): 같은 게임에 들어온 사람들의 캐릭터를 실시간으로 보여줘요.
   플랫폼(app.js)이 Supabase Realtime으로 서로 연결해 주고, 이 파일은 내 위치를 보내고 다른 사람을 그려요. */
(function () {
  'use strict';
  if (window.__sbxMP || window.parent === window) return;
  window.__sbxMP = 1;
  const T = window.THREE;
  if (!T) return;
  const game = (location.pathname.match(/\/games\/([^./]+)/) || [])[1] || '';
  let main = null;            // { scene, camera, w }
  const peers = {};           // id -> { g, tx,ty,tz,try, name, seen, px,pz }
  let count = 1;

  /* 그려지는 큰 화면(장면·카메라)을 알아내요 */
  const Orig = T.WebGLRenderer;
  if (Orig && !Orig.__mp) {
    const Wrapped = function (opts) {
      const r = new Orig(opts);
      const o = r.render;
      r.render = function (scene, camera) {
        try {
          const el = r.domElement;
          if (el && el.clientWidth > innerWidth * .6 && scene && scene.isScene && camera) main = { scene, camera };
        } catch (e) { /* 무시 */ }
        return o.apply(r, arguments);
      };
      return r;
    };
    Wrapped.prototype = Orig.prototype;
    Wrapped.__mp = 1;
    try { T.WebGLRenderer = Wrapped; } catch (e) { /* 무시 */ }
  }

  const BOX = new T.BoxGeometry(1, 1, 1);
  function label(txt) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.font = '900 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 7; g.strokeStyle = '#000c'; g.strokeText(txt, 128, 32);
    g.fillStyle = '#fff'; g.fillText(txt, 128, 32);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false }));
    s.scale.set(2.6, .65, 1); s.renderOrder = 20;
    return s;
  }
  function hueOf(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function mkGhost(name) {
    const g = new T.Group();
    const col = 'hsl(' + hueOf(name) + ',70%,55%)';
    const part = (c, sx, sy, sz, x, y, z) => { const m = new T.Mesh(BOX, new T.MeshLambertMaterial({ color: c })); m.scale.set(sx, sy, sz); m.position.set(x, y, z); g.add(m); return m; };
    g.userData.legL = part('#1e3a8a', .34, .8, .36, -.19, .4, 0);
    g.userData.legR = part('#1e3a8a', .34, .8, .36, .19, .4, 0);
    part(col, .78, .8, .42, 0, 1.2, 0);
    g.userData.armL = part('#fcd34d', .24, .75, .26, -.52, 1.2, 0);
    g.userData.armR = part('#fcd34d', .24, .75, .26, .52, 1.2, 0);
    part('#fcd34d', .5, .5, .5, 0, 1.86, 0);
    const f = part('#111', .3, .08, .02, 0, 1.8, -.26); f.material = new T.MeshBasicMaterial({ color: '#111' });
    const tag = label(name); tag.position.y = 2.7; g.add(tag);
    return g;
  }
  const root = new T.Group();
  root.name = 'sbx-peers';
  // 게임이 직접 그리고 싶을 때: 다른 사람의 위치를 읽고 유령을 숨길 수 있어요
  window.__sbxPeerPos = id => { const q = peers[id]; return q ? { x: q.tx, y: q.ty, z: q.tz, ry: q.try, name: q.name } : null; };
  window.__sbxPeerIds = () => Object.keys(peers);

  /* 칩 */
  const chip = document.createElement('div');
  chip.style.cssText = 'position:fixed;left:50%;bottom:3px;transform:translateX(-50%);z-index:9;background:#0f172ac0;color:#fff;border-radius:10px;padding:2px 9px;font:800 11px system-ui,sans-serif;pointer-events:none;opacity:.8';
  chip.textContent = '👥 연결 중...';
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(chip));
  if (document.body) document.body.appendChild(chip);

  /* 받기 */
  window.addEventListener('message', e => {
    if (e.source !== parent) return;
    const d = e.data || {};
    if (d.type !== 'sablox-mp-peers') return;
    count = (d.peers ? d.peers.length : 0) + 1;
    chip.textContent = '👥 ' + count + '명 접속 중';
    const now = performance.now(), seen = {};
    for (const p of d.peers || []) {
      if (window.SBX_MP_FILTER && !window.SBX_MP_FILTER(p.id, p.name)) continue;
      seen[p.id] = 1;
      let q = peers[p.id];
      if (!q) { q = peers[p.id] = { g: mkGhost(String(p.name || '플레이어').slice(0, 12)), first: true, name: p.name }; root.add(q.g); }
      q.tx = p.p[0]; q.ty = p.p[1]; q.tz = p.p[2]; q.try = p.p[3]; q.seen = now;
      if (q.first) { q.g.position.set(q.tx, q.ty, q.tz); q.g.rotation.y = q.try; q.first = false; }
    }
    for (const id in peers) if (!seen[id]) { root.remove(peers[id].g); delete peers[id]; }
  });

  /* 내 위치 보내기 */
  let lastSent = '', lastT = 0;
  function myPos() {
    try { if (window.SBX_POS) { const p = window.SBX_POS(); if (Array.isArray(p) && isFinite(p[0])) return [p[0], p[1] || 0, p[2], p[3] || 0]; if (p && isFinite(p.x)) return [p.x, p.y, p.z, p.ry || 0]; } } catch (e) { /* 무시 */ }
    if (main) {
      const c = main.camera, w = new T.Vector3(); c.getWorldDirection(w);
      return [c.position.x, c.position.y - 1.6, c.position.z, Math.atan2(-w.x, -w.z)];
    }
    return null;
  }
  setInterval(() => {
    const p = myPos();
    if (!p) return;
    const r = p.map(v => Math.round(v * 20) / 20);
    const k = r.join(',');
    const now = performance.now();
    if (k === lastSent && now - lastT < 1500) return;
    lastSent = k; lastT = now;
    try { parent.postMessage({ type: 'sablox-mp-state', game, p: r }, '*'); } catch (e) { /* 무시 */ }
  }, 125);

  /* 그리기 */
  let last = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    root.visible = !window.SBX_MP_HIDE;
    if (main && root.parent !== main.scene) { if (root.parent) root.parent.remove(root); main.scene.add(root); }
    const k = 1 - Math.exp(-10 * dt);
    for (const id in peers) {
      const q = peers[id], g = q.g;
      const ox = g.position.x, oz = g.position.z;
      g.position.x += (q.tx - g.position.x) * k; g.position.y += (q.ty - g.position.y) * k; g.position.z += (q.tz - g.position.z) * k;
      let da = q.try - g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); g.rotation.y += da * k;
      const sp = Math.hypot(g.position.x - ox, g.position.z - oz) / Math.max(dt, .001);
      const sw = Math.sin(now / 90) * Math.min(1, sp / 6) * .9, u = g.userData;
      u.legL.rotation.x = sw; u.legR.rotation.x = -sw; u.armL.rotation.x = -sw; u.armR.rotation.x = sw;
    }
  })(performance.now());
  try { parent.postMessage({ type: 'sablox-mp-hello', game }, '*'); } catch (e) { /* 무시 */ }
})();
