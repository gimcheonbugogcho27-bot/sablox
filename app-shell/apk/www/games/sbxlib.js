/* FloxLand 공용 미니 라이브러리: 저장/보상/조작/캐릭터 */
(function () {
  const SBX = window.SBX = { inFrame: window.parent !== window, user: null, game: '', in: { x: 0, y: 0, jump: false, a1: false, a2: false, a3: false }, yaw: 0, pitch: 0.35 };
  const post = o => { try { parent.postMessage(o, '*'); } catch (e) { /* 무시 */ } };
  SBX.start = function (game, cb) {
    SBX.game = game; let started = false;
    const go = (save, user) => { if (started) return; started = true; SBX.user = user || null; cb(save, user); };
    addEventListener('message', e => {
      const d = e.data || {}; if (SBX.inFrame && e.source !== parent) return;
      if (d.type === 'sablox-init') { SBX.lowfx = !!d.lowfx; if (d.avatar) SBX.setAvatar(d.avatar); go(d.save, d.user); }
      else if (d.type === 'sablox-avatar') SBX.setAvatar(d.avatar);
      else if (d.type === 'sablox-flush' && SBX.onFlush) SBX.onFlush();
      else if (d.type === 'sablox-respawn' && SBX.onRespawn) SBX.onRespawn();
      else if (d.type === 'sablox-replay') { SBX.replay = { meta: d.meta || {}, frames: d.frames || [] }; if (SBX.onReplay) SBX.onReplay(SBX.replay); }
    });
    if (SBX.inFrame) post({ type: 'sablox-ready', game });
    else setTimeout(() => { let s = null; try { s = JSON.parse(localStorage.getItem(game + '_save') || 'null'); } catch (e) { /* 무시 */ } go(s, null); }, 60);
  };
  SBX.save = function (data) {
    try { localStorage.setItem(SBX.game + '_save', JSON.stringify(data)); } catch (e) { /* 용량 */ }
    if (SBX.inFrame) post({ type: 'sablox-save', game: SBX.game, data });
  };
  /* 장면 기록: SBX.rec(프레임) 으로 상태를 쌓고, 경기 끝에 SBX.recEnd(결과) 를 부르면 저장돼요. 다시보기 때는 SBX.onReplay(fn) 으로 프레임을 받아요. */
  SBX.isReplay = /[?&]replay=/.test(location.search);
  const recBuf = [];
  SBX.recFlush = function () { if (!recBuf.length) return; if (SBX.inFrame && !SBX.isReplay) post({ type: 'sablox-rec-batch', game: SBX.game, frames: recBuf.splice(0) }); else recBuf.length = 0; };
  SBX.rec = function (frame) { if (SBX.isReplay || !SBX.inFrame) return; recBuf.push(frame); if (recBuf.length >= 20) SBX.recFlush(); };
  SBX.recEnd = function (meta) { if (SBX.isReplay) return; SBX.recFlush(); if (SBX.inFrame) post({ type: 'sablox-rec-end', game: SBX.game, meta: meta || {} }); };
  setInterval(SBX.recFlush, 1000);
  SBX.award = n => { if (SBX.inFrame && n > 0) post({ type: 'sablox-award', game: SBX.game, amount: Math.floor(n) }); };
  SBX.fmt = n => { n = Math.floor(n); if (n < 1e4) return String(n); const u = ['', '만', '억', '조', '경']; let i = 0, v = n; while (v >= 1e4 && i < 4) { v /= 1e4; i++; } return (v >= 100 ? Math.floor(v) : v.toFixed(1)) + u[i]; };
  const css = document.createElement('style');
  css.textContent = `*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html,body{margin:0;height:100%;overflow:hidden;background:#000;font-family:system-ui,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#fff;user-select:none;-webkit-user-select:none;touch-action:none}
#cv{position:fixed;inset:0;width:100%;height:100%;display:block}
.chip{position:absolute;background:#0f172ad9;border:2px solid #ffffff2a;border-radius:12px;padding:5px 10px;font-weight:800;font-size:13px;text-shadow:0 1px 2px #000;z-index:5;pointer-events:none}
#toast{position:absolute;left:50%;top:88px;transform:translateX(-50%);z-index:30;background:#0f172af0;border:2px solid #ffffff44;border-radius:12px;padding:7px 14px;font-weight:800;font-size:14px;opacity:0;transition:opacity .3s;pointer-events:none;text-align:center;max-width:90%}
#banner{position:absolute;left:50%;top:32%;transform:translate(-50%,-50%);z-index:25;font-size:30px;font-weight:900;text-shadow:0 3px 6px #000;opacity:0;transition:opacity .4s;pointer-events:none;text-align:center;width:92%}
#joy{position:absolute;left:22px;bottom:calc(24px + env(safe-area-inset-bottom));width:130px;height:130px;border-radius:50%;background:#ffffff1a;border:3px solid #ffffff44;z-index:6;display:none;touch-action:none}
#joy i{position:absolute;left:45px;top:45px;width:40px;height:40px;border-radius:50%;background:#fff9}
.ab{position:absolute;z-index:6;border-radius:50%;border:4px solid #fff;color:#fff;font-weight:900;display:none;align-items:center;justify-content:center;text-align:center;touch-action:none;line-height:1.1}
body.touch #joy{display:block}body.touch .ab{display:flex}
.panel{position:absolute;inset:0;z-index:20;background:#000c;display:none;align-items:center;justify-content:center}
.panel>div{background:#111a33;border:3px solid #ffffff33;border-radius:18px;padding:16px;width:min(94vw,520px);max-height:88vh;overflow:auto}
.btn{background:#6d5efc;color:#fff;border:0;border-radius:12px;padding:10px 14px;font-weight:900;font-size:15px;cursor:pointer}.btn:disabled{opacity:.4}
.btn.g{background:#16a34a}.btn.r{background:#dc2626}.btn.o{background:#ea580c}`;
  document.head.appendChild(css);
  SBX.$ = id => document.getElementById(id);
  SBX.toast = function (t, c) { const el = SBX.$('toast'); if (!el) return; el.textContent = t; el.style.borderColor = c || '#ffffff44'; el.style.opacity = 1; clearTimeout(SBX._tt); SBX._tt = setTimeout(() => el.style.opacity = 0, 2200); };
  SBX.banner = function (t, ms) { const el = SBX.$('banner'); if (!el) return; el.innerHTML = t; el.style.opacity = 1; clearTimeout(SBX._bt); SBX._bt = setTimeout(() => el.style.opacity = 0, ms || 2000); };
  // 조작: btns = [{k:'a1', t:'⚔️', c:'#dc2626', key:'KeyE'}], jump=true 이면 점프 버튼(a0)
  SBX.controls = function (btns, canvas, opt) {
    opt = opt || {};
    const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0; if (touch) document.body.classList.add('touch');
    const joy = document.createElement('div'); joy.id = 'joy'; joy.innerHTML = '<i></i>'; document.body.appendChild(joy);
    let jid = -1; const I = SBX.in;
    const jm = e => { const r = joy.getBoundingClientRect(); let dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } I.x = Math.abs(dx) < .12 ? 0 : dx; I.y = Math.abs(dy) < .12 ? 0 : dy; joy.firstChild.style.transform = `translate(${dx * 40}px,${dy * 40}px)`; };
    joy.addEventListener('pointerdown', e => { jid = e.pointerId; joy.setPointerCapture(e.pointerId); jm(e); e.stopPropagation(); });
    joy.addEventListener('pointermove', e => { if (e.pointerId === jid) jm(e); });
    const je = e => { if (e.pointerId !== jid) return; jid = -1; I.x = I.y = 0; joy.firstChild.style.transform = ''; };
    joy.addEventListener('pointerup', je); joy.addEventListener('pointercancel', je);
    const keymap = {}; let pos = 0;
    const all = (opt.jump === false ? [] : [{ k: 'jump', t: '점프', c: '#22c55eb0', key: 'Space', big: 1 }]).concat(btns || []);
    all.forEach(b => {
      const el = document.createElement('div'); el.className = 'ab'; el.innerHTML = b.t; el.style.background = b.c;
      const s = b.big ? 88 : 64; el.style.width = el.style.height = s + 'px'; el.style.fontSize = b.big ? '17px' : '13px';
      if (b.big) { el.style.right = '20px'; el.style.bottom = 'calc(28px + env(safe-area-inset-bottom))'; } else { el.style.right = (20 + (pos % 2) * 78) + 'px'; el.style.bottom = 'calc(' + (130 + Math.floor(pos / 2) * 76) + 'px + env(safe-area-inset-bottom))'; pos++; }
      el.addEventListener('pointerdown', e => { I[b.k] = true; e.stopPropagation(); e.preventDefault(); });
      const up = () => { if (b.k === 'jump') I.jump = false; };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
      document.body.appendChild(el); if (b.key) keymap[b.key] = b.k;
    });
    const keys = {};
    addEventListener('keydown', e => { keys[e.code] = true; if (keymap[e.code]) { SBX.in[keymap[e.code]] = true; e.preventDefault(); } });
    addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'Space') I.jump = false; });
    SBX.keys = keys;
    // 시점 회전(드래그)
    let lid = -1, lx = 0, ly = 0;
    canvas.addEventListener('pointerdown', e => { if (lid >= 0) return; lid = e.pointerId; lx = e.clientX; ly = e.clientY; });
    addEventListener('pointermove', e => { if (e.pointerId !== lid) return; const sn = SBX.sens || 1; SBX.yaw -= (e.clientX - lx) * 0.006*(window.FL_SENS||1) * sn; SBX.pitch = Math.max(-0.2, Math.min(1.2, SBX.pitch + (e.clientY - ly) * 0.005 * sn)); lx = e.clientX; ly = e.clientY; });
    const le = e => { if (e.pointerId === lid) lid = -1; }; addEventListener('pointerup', le); addEventListener('pointercancel', le);
    // 이동 벡터(카메라 기준) 얻기
    SBX.move = function () {
      let ix = I.x, iy = -I.y; if (keys.KeyA || keys.ArrowLeft) ix -= 1; if (keys.KeyD || keys.ArrowRight) ix += 1; if (keys.KeyW || keys.ArrowUp) iy += 1; if (keys.KeyS || keys.ArrowDown) iy -= 1;
      const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
      const s = Math.sin(SBX.yaw), c = Math.cos(SBX.yaw);
      // 카메라가 +z 쪽(yaw=0)에서 -z 방향을 바라봄
      return { x: ix * c - iy * s, z: -ix * s - iy * c, mag: l };
    };
    SBX.eat = k => { const v = SBX.in[k]; SBX.in[k] = false; return v; };
    SBX.jumpHeld = () => SBX.in.jump || keys.Space;
  };
  // 블록 캐릭터
  SBX.mkChar = function (hue, T) {
    const g = new T.Group(), mat = (c) => new T.MeshLambertMaterial({ color: c });
    const col = new T.Color().setHSL(hue, 0.6, 0.5);
    const body = new T.Mesh(new T.BoxGeometry(0.8, 0.9, 0.4), mat(col)); body.position.y = 1.15; g.add(body);
    const head = new T.Mesh(new T.BoxGeometry(0.6, 0.6, 0.6), mat(0xf5cf9a)); head.position.y = 1.9; g.add(head);
    const legs = [];
    [-0.2, 0.2].forEach(x => { const l = new T.Mesh(new T.BoxGeometry(0.34, 0.7, 0.34), mat(0x334155)); l.geometry.translate(0, -0.35, 0); l.position.set(x, 0.7, 0); g.add(l); legs.push(l); });
    const arms = [];
    [-0.58, 0.58].forEach(x => { const a = new T.Mesh(new T.BoxGeometry(0.26, 0.8, 0.26), mat(col)); a.geometry.translate(0, -0.35, 0); a.position.set(x, 1.5, 0); g.add(a); arms.push(a); });
    g.userData = { legs, arms, body, head, ph: 0 };
    g.userData.walk = (dt, speed) => { const u = g.userData; u.ph += dt * speed * 1.6; const s = Math.sin(u.ph) * Math.min(1, speed / 3) * 0.8; legs[0].rotation.x = s; legs[1].rotation.x = -s; arms[0].rotation.x = -s; arms[1].rotation.x = s; };
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  };
  // ---------- 아바타 커스텀 (플랫폼 SABLOX_AV 모듈로 mkChar 캐릭터에 옷·모자 등을 입혀요) ----------
  SBX.avatar = null;
  const dressed = [];
  function rigOfChar(ch) {
    const u = ch.userData;
    return {
      front: 1, pants: '#334155',
      head: { parent: ch, pos: [0, 1.9, 0], size: 0.6 },
      body: { parent: ch, pos: [0, 1.15, 0], u: 0.8, hh: 0.45 / 0.8, dd: 0.2 / 0.8 },
      hand: { parent: ch, pos: [0.58, 0.85, 0.1], u: 0.8 },
      meshes: { skin: [u.head], torso: [u.body], frontIdx: 4, armsFull: u.arms, legs: u.legs }
    };
  }
  SBX.dress = function (T, ch) {
    if (!ch || !ch.userData || !ch.userData.arms) return;
    const rec = { T, ch, rig: null };
    dressed.push(rec);
    if (SBX.avatar) applyOne(rec);
  };
  function applyOne(rec) {
    if (!window.SABLOX_AV || !SBX.avatar) return;
    try { rec.rig = rec.rig || rigOfChar(rec.ch); SABLOX_AV.apply(rec.T, rec.rig, SBX.avatar); } catch (e) { /* 기본 모습 */ }
  }
  SBX.setAvatar = function (a) { SBX.avatar = a || null; dressed.forEach(applyOne); };
  SBX.hueOf = n => { let h = 0; for (const c of String(n || 'x')) h = (h * 31 + c.charCodeAt(0)) % 360; return h / 360; };
  // 원형 플레이어 vs AABB 충돌 (boxes: {x0,x1,z0,z1})
  SBX.collide = function (p, boxes, r) {
    for (const b of boxes) {
      const cx = Math.max(b.x0, Math.min(p.x, b.x1)), cz = Math.max(b.z0, Math.min(p.z, b.z1));
      let dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d < r) {
        if (d < 1e-4) { const l = p.x - b.x0, rr = b.x1 - p.x, t = p.z - b.z0, bt = b.z1 - p.z, m = Math.min(l, rr, t, bt); if (m === l) p.x = b.x0 - r; else if (m === rr) p.x = b.x1 + r; else if (m === t) p.z = b.z0 - r; else p.z = b.z1 + r; }
        else { p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
      }
    }
  };
  SBX.loop = function (fn) { let last = performance.now(); (function f(t) { const dt = Math.min(0.05, (t - last) / 1000); last = t; try { fn(dt); } catch (e) { console.error(e); } requestAnimationFrame(f); })(last); };
})();
