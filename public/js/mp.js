/* FloxLand 멀티플레이 (게임 쪽): 같은 게임에 들어온 사람들의 캐릭터를 실시간으로 보여줘요.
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
  let watch = false;
  let count = 1;
  let shot = false; // 함께 사진: 다음 화면을 그린 직후에 담아요

  /* 그려지는 큰 화면(장면·카메라)을 알아내요 */
  const Orig = T.WebGLRenderer;
  if (Orig && !Orig.__mp) {
    const Wrapped = function (opts) {
      const r = new Orig(opts);
      const o = r.render;
      r.render = function (scene, camera) {
        try {
          const el = r.domElement;
          if (el && el.clientWidth > innerWidth * .6 && scene && scene.isScene && camera) { main = { scene, camera }; watchCam(camera); }
        } catch (e) { /* 무시 */ }
        const out = o.apply(r, arguments);
        if (shot && main && main.camera === camera) {
          shot = false; let url = '';
          try { url = r.domElement.toDataURL('image/jpeg', .9); } catch (e) { /* 무시 */ }
          try { parent.postMessage({ type: 'sablox-mp-photo', url }, '*'); } catch (e) { /* 무시 */ }
        }
        return out;
      };
      return r;
    };
    Wrapped.prototype = Orig.prototype;
    Wrapped.__mp = 1;
    try { T.WebGLRenderer = Wrapped; } catch (e) { /* 무시 */ }
  }

  const BOX = new T.BoxGeometry(1, 1, 1);
  function label(txt, color) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.font = '900 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 7; g.strokeStyle = '#000c'; g.strokeText(txt, 128, 32, 248);
    g.fillStyle = color || '#fff'; g.fillText(txt, 128, 32, 248);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false }));
    s.scale.set(2.6, .65, 1); s.renderOrder = 20;
    return s;
  }
  function hueOf(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function mkGhost(name) {
    const g = new T.Group();
    const col = 'hsl(' + hueOf(name) + ',70%,55%)';
    const mat = c => new T.MeshLambertMaterial({ color: c });
    const body = new T.Mesh(BOX, mat(col)); body.scale.set(.8, .9, .4); body.position.y = 1.15; g.add(body);
    const head = new T.Mesh(BOX, mat('#fcd34d')); head.scale.set(.6, .6, .6); head.position.y = 1.9; g.add(head);
    const legGeo = new T.BoxGeometry(.34, .7, .34); legGeo.translate(0, -.35, 0);
    const armGeo = new T.BoxGeometry(.26, .8, .26); armGeo.translate(0, -.35, 0);
    const legs = [-.2, .2].map(x => { const l = new T.Mesh(legGeo, mat('#1e3a8a')); l.position.set(x, .7, 0); g.add(l); return l; });
    const arms = [-.58, .58].map(x => { const a = new T.Mesh(armGeo, mat('#fcd34d')); a.position.set(x, 1.5, 0); g.add(a); return a; });
    const f = new T.Mesh(BOX, new T.MeshBasicMaterial({ color: '#111' })); f.scale.set(.3, .08, .02); f.position.set(0, 1.86, -.31); g.add(f);
    g.userData = { legL: legs[0], legR: legs[1], armL: arms[0], armR: arms[1], legs, arms, head, body, f };
    const tag = label(name); tag.position.y = 2.7; g.add(tag); g.userData.tag = tag;
    return g;
  }
  const TAG_COLOR = { yellow: '#fde047', sky: '#7dd3fc', pink: '#f9a8d4', lime: '#bef264' };
  const TAG_DECO = { star: '⭐', flower: '🌸', bolt: '⚡', clover: '🍀' };
  const TRAIL = { spark: '✨', steps: '👣', heart: '💖', star: '⭐' };
  /* 걸을 때 남는 반짝이·발자국: 잠깐 보였다가 사라져요 */
  const bits = [], bitTex = {}, lastBit = {};
  let mine = '';
  function drop(key, ch, x, y, z) {
    const l = lastBit[key];
    if (!l) { lastBit[key] = { x, z }; return; }
    const d = Math.hypot(x - l.x, z - l.z);
    if (d < .7) return;
    l.x = x; l.z = z;
    if (d > 6 || bits.length >= 120) return; // 순간이동이나 너무 많을 때는 건너뛰어요
    if (!bitTex[ch]) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.font = '48px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 36); bitTex[ch] = new T.CanvasTexture(c); }
    const s = new T.Sprite(new T.SpriteMaterial({ map: bitTex[ch], transparent: true, depthWrite: false }));
    s.name = 'sbx-bit'; s.scale.set(.45, .45, 1); s.position.set(x, y + .25, z); root.add(s); bits.push({ s, life: 1.2 });
  }
  function fade(dt) {
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.life -= dt; b.s.material.opacity = Math.max(0, Math.min(1, b.life)); if (b.life <= 0) { root.remove(b.s); b.s.material.dispose(); bits.splice(i, 1); } }
  }
  /* 다른 사람이 꾸민 아바타를 그대로 입혀요 (플랫폼의 SABLOX_AV 모듈 사용) */
  function loadAV(cb) {
    if (window.SABLOX_AV) return cb();
    if (loadAV.q) { loadAV.q.push(cb); return; }
    loadAV.q = [cb];
    const sc = document.createElement('script'); sc.src = '/js/avatar-items.js?v=11';
    sc.onload = () => { const q = loadAV.q; loadAV.q = null; q.forEach(f => f()); };
    sc.onerror = () => { loadAV.q = null; };
    document.head.appendChild(sc);
  }
  function dressGhost(q) {
    const g = q.g, u = g.userData;
    if (!q.av || !window.SABLOX_AV) return;
    try {
      if (!q.rig) {
        q.rig = { front: 1, pants: '#1e3a8a',
          head: { parent: g, pos: [0, 1.9, 0], size: .6 },
          body: { parent: g, pos: [0, 1.15, 0], u: .8, hh: .45 / .8, dd: .2 / .8 },
          hand: { parent: g, pos: [.58, .85, .1], u: .8 },
          meshes: { skin: [u.head], torso: [u.body], frontIdx: 4, armsFull: u.arms, legs: u.legs } };
        if (u.f) u.f.visible = false;
      }
      SABLOX_AV.apply(T, q.rig, q.av);
      const n = SABLOX_AV.normalize(q.av); g.scale.set(n.size * n.wide, n.size, n.size * n.wide); // 키와 체형
    } catch (e) { /* 기본 모습 */ }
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
    if (d.type === 'sablox-mp-shot') { shot = true; return; }
    if (d.type !== 'sablox-mp-peers') return;
    watch = !!d.watch;
    mine = TRAIL[d.mine] || '';
    count = (d.peers ? d.peers.length : 0) + 1;
    chip.textContent = '👥 ' + count + '명 접속 중';
    const now = performance.now(), seen = {};
    for (const p of d.peers || []) {
      if (window.SBX_MP_FILTER && !window.SBX_MP_FILTER(p.id, p.name)) continue;
      seen[p.id] = 1;
      let q = peers[p.id];
      if (!q) { q = peers[p.id] = { g: mkGhost(String(p.name || '플레이어').slice(0, 12)), first: true, name: p.name }; root.add(q.g); }
      q.tx = p.p[0]; q.ty = p.p[1]; q.tz = p.p[2]; q.try = p.p[3]; q.seen = now;
      q.em = p.em || null;
      const say = p.say ? String(p.say.t || '').slice(0, 20) : '';
      if ((q.said || '') !== say) { // 말풍선과 위치 표시
        q.said = say;
        if (q.bubble) { q.g.remove(q.bubble); q.bubble = null; }
        if (say) {
          const b = new T.Group(), s = label(say); s.position.y = 3.45; s.scale.set(3.4, .85, 1); b.add(s);
          if (p.say.ping) { const beam = new T.Mesh(BOX, new T.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: .55, depthTest: false })); beam.scale.set(.18, 12, .18); beam.position.y = 9.8; b.add(beam); }
          b.name = 'sbx-say'; q.bubble = b; q.g.add(b);
        }
      }
      const tt = String(p.t || ''), pav = p.av || q.av || {};
      const color = TAG_COLOR[pav.tagColor] || '', deco = TAG_DECO[pav.tagDeco] || '';
      const sig = tt + '|' + color + '|' + deco;
      if ((q.title || '||') !== sig) { // 칭호·이름표 꾸미기
        q.title = sig;
        const nm = String(p.name || '플레이어').slice(0, 12), old = q.g.userData.tag, tag = label((deco ? deco + ' ' : '') + (tt ? '[' + tt + '] ' : '') + nm, color);
        tag.position.y = 2.7; q.g.remove(old); q.g.add(tag); q.g.userData.tag = tag;
      }
      if (p.av && typeof p.av === 'object') {
        const sg = JSON.stringify(p.av);
        if (q.avs !== sg) { q.avs = sg; q.av = p.av; loadAV(() => { if (peers[p.id] === q) dressGhost(q); }); }
      }
      if (q.first) { q.g.position.set(q.tx, q.ty, q.tz); q.g.rotation.y = q.try; q.first = false; }
    }
    for (const id in peers) if (!seen[id]) { root.remove(peers[id].g); delete peers[id]; }
  });

  // 관전: 카메라를 친구 뒤로 옮겨요
  function watchCam(camera) {
    if (!watch) return;
    for (const id in peers) {
      const q = peers[id], p = q.g.position;
      camera.position.set(p.x + Math.sin(q.g.rotation.y) * 7, p.y + 4.5, p.z + Math.cos(q.g.rotation.y) * 7);
      camera.lookAt(p.x, p.y + 1.5, p.z); camera.updateMatrixWorld();
      return;
    }
  }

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
  }, 250);

  /* 그리기 */
  let last = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    root.visible = !window.SBX_MP_HIDE;
    if (main && root.parent !== main.scene) { if (root.parent) root.parent.remove(root); main.scene.add(root); }
    const k = 1 - Math.exp(-10 * dt);
    fade(dt);
    if (mine && window.SBX_POS) { const p = myPos(); if (p) drop('me', mine, p[0], p[1], p[2]); }
    for (const id in peers) {
      const q = peers[id], g = q.g;
      if (q.av && TRAIL[q.av.trail]) drop(id, TRAIL[q.av.trail], g.position.x, g.position.y, g.position.z);
      g.position.y -= q.bob || 0; g.rotation.y -= q.spin || 0; q.bob = 0; q.spin = 0;
      const ox = g.position.x, oz = g.position.z;
      g.position.x += (q.tx - g.position.x) * k; g.position.y += (q.ty - g.position.y) * k; g.position.z += (q.tz - g.position.z) * k;
      let da = q.try - g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); g.rotation.y += da * k;
      const sp = Math.hypot(g.position.x - ox, g.position.z - oz) / Math.max(dt, .001);
      const u = g.userData, av = q.av || {};
      if (window.SABLOX_AV && SABLOX_AV.pose) {
        const air = Math.abs(q.ty - g.position.y) > .25;
        const p = SABLOX_AV.pose({ t: now / 1000, speed: sp / 6, air, emote: q.em && q.em.e, walk: av.walk, jump: av.jump });
        ['legL', 'legR', 'armL', 'armR'].forEach(n => u[n].rotation.set(p[n][0], 0, p[n][1]));
        g.position.y += p.y; q.bob = p.y;
        g.rotation.y += p.ry; q.spin = p.ry;
        g.rotation.x = p.rx; g.rotation.z = p.rz;
      } else {
        const sw = Math.sin(now / 90) * Math.min(1, sp / 6) * .9;
        u.legL.rotation.x = sw; u.legR.rotation.x = -sw; u.armL.rotation.x = -sw; u.armR.rotation.x = sw;
      }
    }
  })(performance.now());
  try { parent.postMessage({ type: 'sablox-mp-hello', game }, '*'); } catch (e) { /* 무시 */ }
})();
