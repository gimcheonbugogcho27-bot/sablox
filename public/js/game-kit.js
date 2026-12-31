/* 게임 공통 편의·연출 도구: 설정(버튼 크기·위치·왼손·감도·카메라·화질·효과·소리), 게임패드,
   그림자·발자국·먼지·날씨·낮밤·물결·아이템 빛, 배경음악·발소리, 연결 알림. 보이는 것만 바꾸고 점수·판정은 그대로예요. */
(() => {
  'use strict';
  const page = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const DEF = { size: 1, lift: 0, left: 0, sens: 1, smooth: 1, fps: 0, auto: 1, fx: 1, weather: 1, day: 1, music: .25, sfx: .5, q: 1, data: 0, visual: 0 };
  let S = Object.assign({}, DEF);
  try { Object.assign(S, JSON.parse(localStorage.getItem('fl_kit') || '{}')); } catch (e) { /* 기본값 */ }
  const save = () => { try { localStorage.setItem('fl_kit', JSON.stringify(S)); } catch (e) { /* 저장 불가 */ } apply(); };
  const flat = ['chess', 'quiz', 'blockblast', 'speeddraw', 'snow', 'studio-edit'];
  const ownMusic = ['feedthrow', 'garden', 'snow'];
  const PLACE = { egg: 'grass', feedthrow: 'grass', garden: 'grass', petride: 'grass', poop: 'grass', mapplay: 'grass', tower: 'stone', fisch: 'sand', treasure: 'sand', forest99: 'grass', icetag: 'snow', zombie: 'stone', racing: 'stone', rivals: 'stone', soccer: 'grass', speed: 'stone', toh: 'stone', studio: 'stone', skillpvp: 'stone', fashion: 'wood', doors: 'wood', mm2: 'wood' };
  const surface = PLACE[page] || 'stone';
  const kst = new Date(Date.now() + 9 * 3600e3), month = kst.getUTCMonth() + 1;
  const season = month <= 2 || month === 12 ? 'snow' : month <= 5 ? 'petal' : month <= 8 ? 'rain' : 'leaf';
  const indoor = surface === 'wood';
  const $ = id => document.getElementById(id);
  const el = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; };

  /* ---------- 화면: 버튼 크기·위치, 안내 ---------- */
  const style = el('style'); document.documentElement.appendChild(style);
  const PADS = '#joy,#stick,#mjoy,#ijoy,#pad,#jumpBtn,#jump,#act,#actWrap';
  function apply() {
    window.FL_SENS = S.sens; window.FL_LEFT = !!S.left;
    style.textContent = PADS.split(',').join(',') + '{scale:' + S.size + ';translate:0 ' + -S.lift + 'px;margin-bottom:env(safe-area-inset-bottom)}';
    mirror();
    if (fpsBox) fpsBox.hidden = !S.fps;
    if (gain) gain.gain.value = S.music;
  }
  // 왼손 모드: 조작 버튼의 좌우를 바꿔요
  function mirror() {
    document.querySelectorAll(PADS).forEach(b => {
      const r = b.getBoundingClientRect();
      if (b.dataset.flm) { if (!S.left) { b.style.left = b.dataset.fll || ''; b.style.right = b.dataset.flr || ''; delete b.dataset.flm; } return; }
      if (!S.left || !r.width) return;
      const cs = getComputedStyle(b); if (cs.position !== 'fixed' && cs.position !== 'absolute') return;
      b.dataset.flm = 1; b.dataset.fll = b.style.left; b.dataset.flr = b.style.right;
      const fromLeft = r.left + r.width / 2 < innerWidth / 2, gap = fromLeft ? r.left : innerWidth - r.right;
      b.style.left = fromLeft ? 'auto' : gap + 'px'; b.style.right = fromLeft ? gap + 'px' : 'auto';
    });
  }
  function note(text, ms) {
    const n = el('div', 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147482000;background:#111a3a;color:#fff;padding:9px 16px;border-radius:999px;font:700 14px system-ui;pointer-events:none;white-space:nowrap', text);
    document.body.appendChild(n); setTimeout(() => n.remove(), ms || 2500);
  }

  /* ---------- 소리 ---------- */
  let ac = null, gain = null, beat = 0;
  function audio() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    ac = new A(); gain = ac.createGain(); gain.gain.value = S.music; gain.connect(ac.destination);
    if (!ownMusic.includes(page)) setInterval(melody, 420);
    return ac;
  }
  function tone(freq, dur, vol, type, out) {
    if (!ac || vol <= 0) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur);
    o.connect(g); g.connect(out || ac.destination); o.start(); o.stop(ac.currentTime + dur);
  }
  // 게임마다 다른 음계·빠르기의 잔잔한 배경음악
  const seed = [...page].reduce((a, c) => a + c.charCodeAt(0), 0);
  const SCALE = indoor || page === 'zombie' ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9];
  function melody() {
    if (document.hidden || S.music <= 0) return;
    const root = 196 * Math.pow(2, (seed % 5) / 12), n = SCALE[(beat * (1 + seed % 3) + (beat >> 3)) % 5];
    if (beat % (2 + seed % 2) === 0) tone(root * Math.pow(2, n / 12) * 2, .7, .09, 'triangle', gain);
    if (beat % 8 === 0) tone(root / 2 * Math.pow(2, SCALE[(beat >> 3) % 3] / 12), 2.6, .12, 'sine', gain);
    beat++;
  }
  function noise(dur, freq, vol) {
    if (!ac || vol <= .005) return;
    const len = Math.ceil(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
  }
  const step = dist => noise(.09, { grass: 900, sand: 600, snow: 2200, stone: 1500, wood: 500 }[surface], S.sfx * .35 / (1 + dist / 6)); // 멀수록 작게
  addEventListener('pointerdown', e => { audio(); if (e.target.closest && e.target.closest('button')) tone(660, .06, S.sfx * .15, 'square'); }, true);
  addEventListener('keydown', () => audio(), { once: true });

  /* ---------- 설정 창 ---------- */
  function panel() {
    if ($('fl-kit')) return $('fl-kit').remove();
    const back = el('div', 'position:fixed;inset:0;z-index:2147482500;background:rgba(3,6,18,.7);display:flex;padding:12px;overflow:auto'); back.id = 'fl-kit';
    const card = el('div', 'margin:auto;width:min(340px,100%);background:#1b2452;color:#fff;border-radius:16px;padding:16px;display:grid;gap:8px;font:14px system-ui');
    card.appendChild(el('b', 'font-size:17px', '⚙️ 게임 설정'));
    const row = (label, key, list) => {
      const r = el('div', 'display:flex;gap:6px;align-items:center;justify-content:space-between'), box = el('div', 'display:flex;gap:4px');
      r.appendChild(el('span', '', label));
      list.forEach(([v, t]) => {
        const b = el('button', 'border:1px solid #6b7bc4;border-radius:8px;padding:8px 9px;font:700 13px system-ui;color:#fff;background:' + (S[key] === v ? '#6d5efc' : 'transparent'), t);
        b.type = 'button'; b.dataset.k = key; b.dataset.v = v;
        b.onclick = () => { S[key] = v; save(); [...box.children].forEach(x => x.style.background = x === b ? '#6d5efc' : 'transparent'); };
        box.appendChild(b);
      });
      r.appendChild(box); card.appendChild(r);
    };
    const onoff = [[0, '끄기'], [1, '켜기']];
    row('버튼 크기', 'size', [[.85, '작게'], [1, '보통'], [1.25, '크게']]);
    row('버튼 높이', 'lift', [[0, '낮게'], [30, '중간'], [60, '높게']]);
    row('왼손잡이', 'left', onoff);
    row('화면 돌리기 감도', 'sens', [[.6, '느리게'], [1, '보통'], [1.6, '빠르게']]);
    row('부드러운 카메라', 'smooth', onoff);
    row('그래픽 품질', 'q', [[0, '낮음'], [1, '보통'], [2, '높음']]);
    row('자동 화질', 'auto', onoff);
    row('데이터 절약', 'data', onoff);
    row('사실적인 배경·효과', 'visual', onoff);
    card.appendChild(el('small', 'opacity:.75', '켠 뒤 "게임 다시 불러오기"를 눌러요. 화면이 검게 나오면 다시 꺼 주세요.'));
    row('화면 효과', 'fx', onoff);
    row('계절 날씨', 'weather', onoff);
    row('낮·밤 변화', 'day', onoff);
    row('배경음악', 'music', [[0, '끄기'], [.25, '작게'], [.6, '크게']]);
    row('효과음', 'sfx', [[0, '끄기'], [.5, '작게'], [1, '크게']]);
    row('속도 표시(FPS)', 'fps', onoff);
    // 별점과 의견
    let stars = 0;
    const sr = el('div', 'display:flex;gap:2px;justify-content:center');
    for (let i = 1; i <= 5; i++) { const b = el('button', 'background:none;border:0;font-size:24px;color:#fde047;padding:4px', '☆'); b.type = 'button'; b.onclick = () => { stars = i; [...sr.children].forEach((x, k) => x.textContent = k < i ? '★' : '☆'); }; sr.appendChild(b); }
    const text = el('input', 'padding:9px;border-radius:8px;border:1px solid #6b7bc4;background:#0d1124;color:#fff;font:inherit'); text.maxLength = 200; text.placeholder = '의견 (불편한 점, 바라는 점)';
    const big = 'border:0;border-radius:10px;padding:11px;font:800 14px system-ui;color:#fff;background:';
    const send = el('button', big + '#22a45d', '별점·의견 보내기'); send.type = 'button';
    send.onclick = async () => {
      if (!stars && !text.value.trim()) return note('별이나 의견을 남겨 주세요');
      const core = window.parent !== window && parent.SABLOX_CORE, sb = core && core.sb && core.sb();
      if (!sb) return note('로그인한 화면에서만 보낼 수 있어요');
      const { error } = await sb.rpc('inquiry_add', { p_kind: 'etc', p_body: '[게임 평가 ' + page + ' ★' + stars + '] ' + text.value.trim() });
      note(error ? '보내지 못했어요. 잠시 후 다시 해 주세요' : '고마워요! 선생님께 전달했어요'); if (!error) back.remove();
    };
    const again = el('button', big + '#334155', '🔄 게임 다시 불러오기'); again.type = 'button'; again.onclick = () => location.reload();
    const x = el('button', big + '#2b3558', '닫기'); x.type = 'button'; x.onclick = () => back.remove();
    const eco = el('button', big + '#0f766e', '🔋 절전 모드 켜기'); eco.type = 'button';
    eco.onclick = () => { Object.assign(S, { q: 0, fx: 0, weather: 0, day: 0, music: 0 }); save(); back.remove(); note('🔋 절전 모드를 켰어요'); };
    card.append(eco, sr, text, send, again, x); back.appendChild(card);
    back.onclick = e => { if (e.target === back) back.remove(); };
    document.body.appendChild(back);
  }

  /* ---------- 조이스틱 데드존 · 피격 반짝임 ---------- */
  // 살짝 닿은 건 무시하고, 끝까지 안 밀어도 최고 속도가 나게
  window.FL_JOY = (o, a, b) => {
    const l = Math.hypot(o[a], o[b]), k = l < .12 ? 0 : Math.min(1, (l - .12) / .8) / l;
    o[a] *= k; o[b] *= k; return o;
  };
  let flash = null, flashT = 0;
  window.FL_HIT = () => {
    if (!S.fx || !document.body) return;
    if (!flash) flash = el('div', 'position:fixed;inset:0;z-index:2147480000;pointer-events:none;transition:opacity .2s;background:radial-gradient(ellipse at center,rgba(255,40,40,0) 45%,rgba(255,40,40,.55) 100%)');
    flash.id = 'fl-hit'; flash.style.opacity = 1; document.body.appendChild(flash);
    clearTimeout(flashT); flashT = setTimeout(() => { flash.style.opacity = 0; }, 120);
  };

  /* ---------- 게임패드 → 키보드 ---------- */
  const KEYS = { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'], a: [' ', 'Space'], b: ['Shift', 'ShiftLeft'], x: ['e', 'KeyE'], y: ['f', 'KeyF'] };
  const held = {};
  const press = (name, on) => {
    if (!!held[name] === on) return; held[name] = on;
    const [key, code] = KEYS[name];
    (document.activeElement || document.body).dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { key, code, bubbles: true }));
  };
  function pad() {
    const p = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
    if (p) {
      const x = p.axes[0] || 0, y = p.axes[1] || 0, b = i => !!(p.buttons[i] && p.buttons[i].pressed);
      press('left', x < -.35 || b(14)); press('right', x > .35 || b(15)); press('up', y < -.35 || b(12)); press('down', y > .35 || b(13));
      press('a', b(0)); press('b', b(1)); press('x', b(2)); press('y', b(3));
      requestAnimationFrame(pad);
    } else { Object.keys(held).forEach(k => press(k, false)); }
  }
  addEventListener('gamepadconnected', () => { note('🎮 게임패드 연결됨'); pad(); });
  // 다른 화면으로 갔다 오면 눌린 키가 남지 않게
  addEventListener('blur', () => Object.keys(KEYS).forEach(k => { held[k] = true; press(k, false); }));

  /* ---------- 3D 연출 ---------- */
  const T = window.THREE;
  let fpsBox = null, frames = 0, since = performance.now(), slow = 0;
  if (S.visual && T && T.Scene && !flat.includes(page)) {
    const tracked = new Map(), box3 = new T.Box3(), size = new T.Vector3();
    let kit = null, added = null, last = performance.now(), stepT = 0, cam = null, saved = null, lights = [], lightScan = 0, waters = [], items = [], worldScan = 0;
    const soft = (inner) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, inner); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); };
    function build() {
      const group = new T.Group();
      const flatMat = (tex, o) => new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: o, polygonOffset: true, polygonOffsetFactor: -2 });
      const plane = new T.PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2);
      const pool = (n, make) => Array.from({ length: n }, () => { const m = make(); m.visible = false; group.add(m); return m; });
      const shadow = flatMat(soft('rgba(0,0,0,.55)'), 1), dustTex = soft('rgba(235,225,200,.9)'), glowTex = soft('rgba(255,240,160,.9)');
      const W = 500, pos = new Float32Array(W * 3);
      for (let i = 0; i < W; i++) { pos[i * 3] = Math.random() * 60 - 30; pos[i * 3 + 1] = Math.random() * 24 - 4; pos[i * 3 + 2] = Math.random() * 60 - 30; }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      const look = { snow: [0xffffff, .16, 2], petal: [0xffc1d9, .2, 1.4], rain: [0x9cc4ff, .09, 16], leaf: [0xe0933a, .22, 1.8] }[season];
      const sky = new T.Points(geo, new T.PointsMaterial({ color: look[0], size: look[1], transparent: true, opacity: .8 }));
      sky.frustumCulled = false; group.add(sky);
      return {
        group, sky, speed: look[2], mi: 0, di: 0,
        shadows: pool(24, () => new T.Mesh(plane, shadow)),
        marks: pool(30, () => new T.Mesh(plane, flatMat(shadow.map, .35))),
        dust: pool(20, () => new T.Sprite(new T.SpriteMaterial({ map: dustTex, transparent: true, depthWrite: false }))),
        glows: pool(24, () => new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .55 })))
      };
    }
    // 움직이는 캐릭터를 찾아요 (맨 위 단계의 사람 크기 물체)
    function track(scene, camera, dt, now, renderer) {
      const found = [];
      for (const o of scene.children) {
        if (o === kit.group || !o.visible || !o.children.length || o.isLight) continue;
        let t = tracked.get(o);
        if (!t) {
          box3.setFromObject(o).getSize(size);
          t = { ok: size.y > .8 && size.y < 7 && size.x < 6 && size.z < 6, x: o.position.x, y: o.position.y, z: o.position.z, foot: box3.min.y - o.position.y, w: Math.max(size.x, size.z), moved: 0, air: false, squash: 0, mark: 0 };
          if (size.y > 0) tracked.set(o, t);
          continue;
        }
        if (!t.ok) continue;
        const dx = o.position.x - t.x, dy = o.position.y - t.y, dz = o.position.z - t.z, d = Math.hypot(dx, dz);
        t.x = o.position.x; t.y = o.position.y; t.z = o.position.z;
        if (d > 4) continue;                                   // 순간이동
        const vy = dy / Math.max(dt, .001);
        if (Math.abs(vy) > 2.5) t.air = true;
        else if (t.air && Math.abs(vy) < .4) {                 // 착지: 먼지와 살짝 눌림
          t.air = false; t.squash = .2;
          for (let i = 0; i < 4; i++) puff(o.position.x + (i % 2 ? .4 : -.4), o.position.y + t.foot + .2, o.position.z + (i < 2 ? .4 : -.4));
          noise(.14, 500, S.sfx * .3 / (1 + camera.position.distanceTo(o.position) / 10));
        }
        if (d > .01 && !t.air) t.moved = now;
        if (now - t.moved < 3000 || t.air) found.push({ o, t, d, far: camera.position.distanceTo(o.position) });
      }
      found.sort((a, b) => a.far - b.far);
      return found.slice(0, 24);
    }
    function puff(x, y, z) { const s = kit.dust[kit.di++ % kit.dust.length]; s.position.set(x, y, z); s.userData.age = 0; s.visible = true; }
    function world(scene) {
      lights = []; waters = []; items = [];
      scene.traverse(o => {
        if (o.isLight) lights.push(o);
        if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
        const c = o.material.color; if (!c) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        o.geometry.boundingBox.getSize(size).multiply(o.scale);
        const dims = [Math.abs(size.x), Math.abs(size.y), Math.abs(size.z)].sort((a, b) => a - b);
        if (o.material.transparent && c.b > c.r * 1.3 && dims[0] < 1.5 && dims[1] > 12) waters.push({ o, y: o.position.y });
        else if (dims[2] < 2.2 && items.length < 400) items.push({ o, r: o.rotation.y, spin: 0 });
      });
    }
    const before = T.Scene.prototype.onBeforeRender, after = T.Scene.prototype.onAfterRender;
    T.Scene.prototype.onBeforeRender = function (renderer, scene, camera, target) {
      before.apply(this, arguments);
      const c = renderer.domElement;
      if (target || !camera.isPerspectiveCamera || c.clientWidth < innerWidth * .7 || c.clientHeight < innerHeight * .55) return;
      const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; frames++;
      // 느리면 해상도를 낮춰요
      if (now - since > 2000) {
        const fps = frames * 1000 / (now - since); frames = 0; since = now;
        if (fpsBox) fpsBox.textContent = Math.round(fps) + ' FPS';
        slow = fps < 24 ? slow + 1 : 0;
        if (S.auto && slow >= 3 && renderer.getPixelRatio() > .75) { renderer.setPixelRatio(Math.max(.75, renderer.getPixelRatio() - .25)); slow = 0; window.__flLowered = true; }
      }
      if (!kit) kit = build();
      if (renderer.__flQ !== S.q) {   // 그래픽 품질 3단계
        if (renderer.__flBase === undefined) renderer.__flBase = renderer.getPixelRatio();
        renderer.__flQ = S.q;
        const ratio = S.q === 0 ? Math.min(.75, renderer.__flBase) : S.q === 2 ? Math.min(2, devicePixelRatio || 1) : renderer.__flBase;
        if (Math.abs(ratio - renderer.getPixelRatio()) > .01) setTimeout(() => renderer.setPixelRatio(ratio), 0); // 그리는 도중에는 화면 크기를 바꾸지 않아요
      }
      if (now - worldScan > 6000) { worldScan = now; world(scene); tracked.forEach((v, o) => { if (!o.parent) tracked.delete(o); }); }
      saved = { lights: [], squash: [], cam: null };
      // 부드러운 카메라 (조준 게임은 제외)
      if (S.smooth && !['doors', 'rivals', 'zombie', 'mm2'].includes(page)) {
        if (!cam || cam.camera !== camera || cam.p.distanceTo(camera.position) > 6) cam = { camera, p: camera.position.clone() };
        else cam.p.lerp(camera.position, 1 - Math.exp(-dt * 18));
        saved.cam = [camera, camera.position.clone()];
        camera.position.copy(cam.p); camera.updateMatrixWorld();
      }
      if (S.fx) {
        const list = track(scene, camera, dt, now, renderer), noShadow = !(renderer.shadowMap && renderer.shadowMap.enabled);
        kit.shadows.forEach((m, i) => {
          const f = noShadow && list[i] && !list[i].t.air ? list[i] : null; m.visible = !!f;
          if (f) { m.position.set(f.o.position.x, f.o.position.y + f.t.foot + .04, f.o.position.z); m.scale.setScalar(Math.max(1, f.t.w)); }
        });
        list.forEach(({ o, t, d, far }, i) => {
          if (t.squash > 0) { saved.squash.push([o, o.scale.clone()]); o.scale.y *= 1 - t.squash; o.scale.x *= 1 + t.squash / 2; o.scale.z *= 1 + t.squash / 2; o.updateMatrixWorld(true); t.squash = Math.max(0, t.squash - dt * 1.4); }
          if (t.squash <= 0) {   // 걸을 때 들썩, 뛸 때 쭉, 서 있을 땐 숨쉬기
            if (d > .01 && !t.air) { t.phase = (t.phase || 0) + d * 3.2; saved.lights.push([o.position, 'y', o.position.y]); o.position.y += Math.abs(Math.sin(t.phase)) * .08; }
            else { saved.squash.push([o, o.scale.clone()]); o.scale.y *= t.air ? 1.08 : 1 + Math.sin(now / 420 + i) * .012; }
            o.updateMatrixWorld(true); window.__flMoved = true;
          }
          if (d > .01 && !t.air) {
            t.mark += d;
            if (t.mark > 1.1) { t.mark = 0; const m = kit.marks[kit.mi++ % kit.marks.length]; m.position.set(o.position.x, o.position.y + t.foot + .03, o.position.z); m.scale.set(.35, 1, .35); m.visible = surface === 'snow' || surface === 'sand'; if (i < 4 && far < 30) step(far); }
          }
        });
        kit.dust.forEach(s => { if (!s.visible) return; s.userData.age += dt; s.scale.setScalar(.4 + s.userData.age * 2); s.material.opacity = Math.max(0, .7 - s.userData.age * 1.4); s.position.y += dt; if (s.userData.age > .5) s.visible = false; });
        waters.forEach(w => { saved.lights.push([w.o.position, 'y', w.o.position.y]); w.o.position.y += Math.sin(now / 700) * .06; w.o.updateMatrixWorld(true); });
        let g = 0;
        for (const it of items) {       // 빙글빙글 도는 작은 아이템은 빛나게
          const turned = Math.abs(it.o.rotation.y - it.r) > .004; it.r = it.o.rotation.y; it.spin = turned ? it.spin + 1 : 0;
          if (it.spin > 20 && it.o.visible && g < kit.glows.length) { const s = kit.glows[g++]; it.o.getWorldPosition(s.position); s.scale.setScalar(1.8 + Math.sin(now / 250 + g) * .3); s.visible = true; }
        }
        while (g < kit.glows.length) kit.glows[g++].visible = false;
      } else [...kit.shadows, ...kit.marks, ...kit.dust, ...kit.glows].forEach(m => { m.visible = false; });
      // 계절 날씨: 3분마다 1분 30초씩 (겨울 눈·봄 꽃잎·여름 비·가을 낙엽)
      const raining = S.weather && !indoor && (now % 180000) < 90000;
      kit.sky.visible = !!raining;
      if (raining) {
        const p = kit.sky.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) { let y = p.getY(i) - kit.speed * dt; if (y < -4) y += 24; p.setY(i, y); }
        p.needsUpdate = true; kit.sky.position.copy(camera.position); kit.sky.position.y -= 6;
      }
      // 낮과 밤: 6분에 한 번, 빛을 살짝 바꿔요
      if (S.day && !indoor) {
        const k = .5 + .5 * Math.cos(now / 360000 * Math.PI * 2);
        lights.forEach(l => { saved.lights.push([l, 'intensity', l.intensity]); l.intensity *= .65 + .35 * k; });
      }
      kit.group.updateMatrixWorld(true);
      scene.children.push(kit.group); added = scene;
    };
    T.Scene.prototype.onAfterRender = function (renderer, scene) {
      if (added === scene) {
        const i = scene.children.lastIndexOf(kit.group); if (i >= 0) scene.children.splice(i, 1); added = null;
        saved.lights.reverse().forEach(([o, k, v]) => { o[k] = v; });
        saved.squash.forEach(([o, s]) => { o.scale.copy(s); });
        if (saved.cam) saved.cam[0].position.copy(saved.cam[1]);
        window.__flKit = { frames };
      }
      after.apply(this, arguments);
    };
  }

  /* ---------- 안전장치: 연출에서 오류가 나도 게임 화면은 계속 그려요 ---------- */
  if (T && T.Scene) ['onBeforeRender', 'onAfterRender'].forEach(name => {
    const fx = T.Scene.prototype[name];
    T.Scene.prototype[name] = function () {
      try { fx.apply(this, arguments); } catch (e) { if (!window.__flFxError) { window.__flFxError = String(e && e.message || e); console.warn('연출 오류', e); } }
    };
  });
  // 게임이 멈추는 오류는 화면에 보여 줘요 (사진으로 알려 주면 고칠 수 있어요)
  addEventListener('error', e => {
    if (!e.message || !document.body || $('fl-err') || e.message === 'Script error.') return;
    const b = el('div', 'position:fixed;left:8px;right:8px;top:64px;z-index:2147483300;background:#7f1d1d;color:#fff;border-radius:12px;padding:10px 12px;font:700 13px system-ui;word-break:break-all', '⚠️ 게임 오류: ' + e.message + ' (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ')');
    b.id = 'fl-err'; b.onclick = () => b.remove(); document.body.appendChild(b);
  });

  /* ---------- 시작 ---------- */
  function start() {
    const gear = el('button', 'position:fixed;right:6px;top:42%;z-index:2147481000;width:36px;height:36px;border-radius:50%;border:0;background:rgba(10,16,40,.6);color:#fff;font-size:18px;padding:0', '⚙️');
    gear.id = 'fl-gear'; gear.type = 'button'; gear.setAttribute('aria-label', '게임 설정'); gear.onclick = panel; document.body.appendChild(gear);
    fpsBox = el('div', 'position:fixed;left:6px;top:42%;z-index:2147481000;background:rgba(0,0,0,.6);color:#7dffb0;font:700 12px monospace;padding:3px 6px;border-radius:6px;pointer-events:none', '-- FPS'); document.body.appendChild(fpsBox);
    // 불러오는 동안 진행 막대
    if (document.readyState !== 'complete') {
      const bar = el('div', 'position:fixed;left:0;top:0;height:4px;width:5%;background:#7dffb0;z-index:2147483001;transition:width .3s'); document.body.appendChild(bar);
      let w = 5; const t = setInterval(() => { w += (92 - w) * .08; bar.style.width = w + '%'; }, 200);
      addEventListener('load', () => { clearInterval(t); bar.style.width = '100%'; setTimeout(() => bar.remove(), 400); });
    }
    // 게임 버튼을 가리지 않는 빈 자리를 찾아요
    const place = () => {
      for (const [side, top] of [['right', 42], ['right', 30], ['left', 42], ['left', 30], ['right', 56], ['left', 56], ['right', 18]]) {
        const x = side === 'right' ? innerWidth - 24 : 24, y = innerHeight * top / 100 + 18;
        const busy = document.elementsFromPoint(x, y).some(e => e !== gear && (e.tagName === 'BUTTON' || (e.closest && e.closest('button') && e.closest('button') !== gear)));
        if (!busy) { gear.style.left = gear.style.right = 'auto'; gear.style[side] = '6px'; gear.style.top = top + '%'; return; }
      }
    };
    if (!flat.includes(page)) try { if (!localStorage.getItem('fl_first_game')) { localStorage.setItem('fl_first_game', '1'); setTimeout(() => note('🏅 첫 게임 도전 배지를 받았어요!', 3000), 4000); } } catch (e) { /* 저장 불가 */ }
    apply(); setInterval(() => { mirror(); place(); }, 1500);
    if (innerHeight > innerWidth * 1.3 && !flat.includes(page)) note('📱 가로로 돌리면 더 넓게 볼 수 있어요', 3500);
  }
  addEventListener('offline', () => note('📡 인터넷이 끊겼어요. 다시 연결되면 알려 드릴게요', 5000));
  addEventListener('online', () => note('✅ 다시 연결됐어요'));
  addEventListener('orientationchange', () => setTimeout(() => dispatchEvent(new Event('resize')), 300));
  let lostBox = null, lostT = 0;
  addEventListener('webglcontextlost', e => {
    if (e.target.isConnected === false || e.target.clientWidth < innerWidth * .5 || lostBox) return; // 작은 미리보기 화면은 제외
    e.preventDefault();
    lostBox = el('div', 'position:fixed;inset:0;z-index:2147483200;background:rgba(5,8,22,.9);color:#fff;display:grid;place-content:center;justify-items:center;gap:12px;font:700 16px system-ui;text-align:center;padding:20px'); lostBox.id = 'fl-lost';
    const msg = el('div', '', '화면이 멈췄어요'), b = el('button', 'border:0;border-radius:12px;padding:14px 22px;background:#6d5efc;color:#fff;font:800 16px system-ui', '🔄 다시 불러오기');
    b.type = 'button'; b.onclick = () => location.reload(); lostBox.append(msg, b); document.body.appendChild(lostBox);
    // 1분 안에는 한 번만 자동으로 (계속 반복되지 않게)
    let at = 0; try { at = +sessionStorage.getItem('fl_lost') || 0; } catch (x) { /* 저장 불가 */ }
    if (Date.now() - at > 60000) { msg.textContent = '화면이 멈췄어요. 잠시 뒤 다시 불러와요'; lostT = setTimeout(() => { try { sessionStorage.setItem('fl_lost', Date.now()); } catch (x) { return; } location.reload(); }, 6000); }
  }, true);
  addEventListener('webglcontextrestored', () => { clearTimeout(lostT); if (lostBox) { lostBox.remove(); lostBox = null; } }, true);
  apply();
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
