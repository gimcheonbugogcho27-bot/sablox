/* =====================================================================
   지옥의 탑 (Tower of Hell) — SABLOX
   - 매 라운드 새로 만들어지는 탑을 시간 안에 꼭대기까지!
   - 체크포인트 없음 · 떨어지면 처음부터 (연습 모드는 구간마다 저장)
   - 구간 13종 · 장비 6종 · 변덕 5종 · 봇 경쟁 · 상점 · 미션 · 업적
   ===================================================================== */
(() => {
'use strict';

/* ---------- 1. 도구 ---------- */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtInt = n => Math.floor(n).toLocaleString('ko-KR');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function fmtClock(s) {
  s = Math.max(0, Math.ceil(s));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function mulberry(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.r = (a2, b2) => a2 + f() * (b2 - a2);
  f.i = (a2, b2) => Math.floor(a2 + f() * (b2 - a2 + 1));
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.sign = () => (f() < .5 ? -1 : 1);
  return f;
}
const D = window.TOHD;
const { SECTIONS, MUTATORS, GEARS, TRAILS, TITLES, STARTGEAR, UPGRADES, MISSIONS, ACHS, RBSHOP } = D;
const GMAP = {}; GEARS.forEach(g => { GMAP[g.id] = g; });
const MUMAP = {}; MUTATORS.forEach(m => { MUMAP[m.id] = m; });
const TRMAP = {}; TRAILS.forEach(t => { TRMAP[t.id] = t; });
const inFrame = window.parent !== window;
const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
const SEC_COUNT = 8;
const BASE_TIME = 420;

/* ---------- 2. 소리 ---------- */
let ac = null, soundOn = true;
function audio() { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); return ac; }
let sndN = 0, sndR = 0;
function sfx(f, d, type, vol) {
  if (!soundOn) return;
  const now = performance.now();
  if (now - sndR > 60) { sndR = now; sndN = 0; }
  if (++sndN > 5) return;
  try {
    const a = audio(), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.value = f; g.gain.value = vol || .05;
    o.connect(g); g.connect(a.destination); o.start();
    g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + (d || .1));
    o.stop(a.currentTime + (d || .1) + .02);
  } catch (e) { /* 소리 없음 */ }
}
function slide(f1, f2, d, type, vol) {
  if (!soundOn) return;
  try {
    const a = audio(), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f1, a.currentTime);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), a.currentTime + d);
    g.gain.value = vol || .05;
    o.connect(g); g.connect(a.destination); o.start();
    g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d);
    o.stop(a.currentTime + d + .02);
  } catch (e) { /* 소리 없음 */ }
}
const jingle = () => { sfx(784, .12); setTimeout(() => sfx(988, .12), 90); setTimeout(() => sfx(1318, .25), 180); };
const bigJingle = () => { [523, 659, 784, 1047, 1318, 1568].forEach((f, i) => setTimeout(() => sfx(f, .25, 'triangle', .06), i * 110)); };
const errSfx = () => sfx(200, .15, 'square', .04);
const jumpSfx = () => slide(300, 640, .12, 'square', .03);
const landSfx = () => sfx(140, .06, 'triangle', .04);
const dieSfx = () => slide(500, 60, .5, 'sawtooth', .06);

/* ---------- 3. 알림 ---------- */
let toastT = 0, bannerT = 0;
function toast(t, ms) {
  const el = $('toast');
  el.innerHTML = t; el.style.opacity = 1;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.style.opacity = 0; }, ms || 2200);
}
function banner(t, col, ms, sub) {
  const el = $('banner');
  el.innerHTML = esc(t) + (sub ? '<small>' + esc(sub) + '</small>' : '');
  el.style.color = col || '#fff'; el.style.opacity = 1;
  clearTimeout(bannerT);
  bannerT = setTimeout(() => { el.style.opacity = 0; }, ms || 2200);
}
function feed(txt, col) {
  const el = document.createElement('div');
  el.textContent = txt;
  el.style.color = col || '#fff';
  $('feed').prepend(el);
  while ($('feed').children.length > 5) $('feed').lastChild.remove();
  setTimeout(() => { el.style.opacity = 0; setTimeout(() => el.remove(), 400); }, 5000);
}

/* ---------- 4. 저장 ---------- */
function defSave() {
  return {
    v: 1, coins: 120, lvl: 1, xp: 0, wins: 0, rounds: 0, falls: 0, bestSec: 0, bestTime: 0, fastWin: 0,
    gearUsed: 0, secsTotal: 0, jumps: 0, playT: 0, bestPlace: 0,
    own: { trail: { none: 1 }, title: { '': 1 }, startGear: {} },
    trail: 'none', title: '', equip: [], upg: {}, rbp: {}, tokens: 0,
    mode: 'normal', miss: null, ach: {}, daily: '', streak: 0, tut: 0,
    set: { sound: 1, quality: 1, view: 'tp', shake: 1, sens: 1 }
  };
}
let S = defSave();
let user = null, RB = 0, RBADMIN = false;
function merge(d) {
  const s = defSave();
  if (d && typeof d === 'object' && d.v) {
    for (const k in s) if (d[k] !== undefined) s[k] = d[k];
    for (const k of ['upg', 'rbp', 'ach', 'set']) s[k] = Object.assign(defSave()[k], d[k] || {});
    s.own = { trail: Object.assign({ none: 1 }, d.own && d.own.trail), title: Object.assign({ '': 1 }, d.own && d.own.title), startGear: Object.assign({}, d.own && d.own.startGear) };
    if (!isFinite(s.coins)) s.coins = 0;
    if (!Array.isArray(s.equip)) s.equip = [];
    s.equip = s.equip.filter(g => GMAP[g] && s.own.startGear[g]).slice(0, 3);
    if (!TRMAP[s.trail] || !s.own.trail[s.trail]) s.trail = 'none';
    s.lvl = Math.max(1, s.lvl | 0);
  }
  return s;
}
let lastSave = 0;
function saveNow() {
  lastSave = performance.now();
  try { localStorage.setItem('toh_save', JSON.stringify(S)); } catch (e) { /* 용량 */ }
  if (inFrame) { try { parent.postMessage({ type: 'sablox-save', game: 'toh', data: S }, '*'); } catch (e) { /* 무시 */ } }
}
function award(n) {
  if (!inFrame) return;
  try { parent.postMessage({ type: 'sablox-award', game: 'toh', amount: n }, '*'); } catch (e) { /* 무시 */ }
}
const rankStats = () => ({ wins: S.wins, sec: S.bestSec, lvl: S.lvl });
function submitRank() {
  if (!inFrame) return;
  try { parent.postMessage({ type: 'sablox-rank-submit', game: 'toh', name: user && user.name, stats: rankStats() }, '*'); } catch (e) { /* 무시 */ }
}

/* ---------- 5. 레벨 · 강화 ---------- */
const xpNeed = l => Math.floor(100 * Math.pow(l, 1.3));
function addXp(n) {
  S.xp += n;
  let up = 0;
  while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; S.coins += 100 + S.lvl * 10; up++; }
  if (up) { toast(`⭐ 레벨 ${S.lvl}! 🪙 보너스`); if (S.lvl % 5 === 0) award(2); }
  return up;
}
const upLv = id => S.upg[id] | 0;
const upCost = (u, lv) => Math.floor(u.base * Math.pow(1.6, lv));
const coinMul = () => (1 + upLv('coin') * .1) * (S.rbp.x2coin ? 2 : 1);

/* =====================================================================
   6. 장면 · 모습
   ===================================================================== */
const cv = $('cv');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, S.set.quality ? 1.6 : 1));
const scene = new THREE.Scene();
scene.background = new THREE.Color('#7c3aed');
scene.fog = new THREE.Fog('#a78bfa', 80, 260);
const camera = new THREE.PerspectiveCamera(65, 1, .1, 600);
scene.add(new THREE.HemisphereLight('#ffffff', '#5b21b6', .95));
const sun = new THREE.DirectionalLight('#fff7ed', .75);
sun.position.set(40, 90, 30);
scene.add(sun);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const SPH = new THREE.SphereGeometry(1, 14, 10);
const matCache = {};
function mat(c) { return matCache[c] || (matCache[c] = new THREE.MeshLambertMaterial({ color: c })); }
function basic(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null && o < 1, opacity: o == null ? 1 : o }); }
function mesh(geo, m, sx, sy, sz, x, y, z, par) {
  const o = new THREE.Mesh(geo, m);
  o.scale.set(sx, sy, sz); o.position.set(x, y, z);
  (par || scene).add(o);
  return o;
}
function label(txt, col, sc) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.font = '900 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 7; g.strokeStyle = '#000c'; g.strokeText(txt, 128, 32);
  g.fillStyle = col || '#fff'; g.fillText(txt, 128, 32);
  const t = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
  s.scale.set(4 * (sc || 1), 1 * (sc || 1), 1);
  s.renderOrder = 10;
  return s;
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  if (!MT.on && w > h) camera.setViewOffset(w, h, w * .17, 0, w, h);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}

/* ---------- 아바타 ---------- */
const LIMB = new THREE.BoxGeometry(1, 1, 1);
function mkAvatar(sc, tint) {
  const g = new THREE.Group();
  const part = (c, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: c })); m.scale.set(sx, sy, sz); m.position.set(x, y, z); g.add(m); return m; };
  const p = {
    legL: part('#1e3a8a', .34, .8, .36, -.19, .4, 0), legR: part('#1e3a8a', .34, .8, .36, .19, .4, 0),
    torso: part(tint || '#2563eb', .78, .8, .42, 0, 1.2, 0),
    armL: part('#fcd34d', .24, .75, .26, -.52, 1.2, 0), armR: part('#fcd34d', .24, .75, .26, .52, 1.2, 0),
    head: part('#fcd34d', .5, .5, .5, 0, 1.86, 0)
  };
  const face = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: '#111' }));
  face.scale.set(.3, .08, .02); face.position.set(0, 1.8, -.26); g.add(face);
  const shield = new THREE.Mesh(SPH, basic(0x38bdf8, .3)); shield.scale.set(1.5, 1.7, 1.5); shield.position.y = .95; shield.visible = false; g.add(shield);
  p.shield = shield;
  g.userData = p;
  g.scale.setScalar(sc || 1);
  scene.add(g);
  return g;
}
const avatar = mkAvatar(1);
window.SBX_POS=()=>({x:avatar.position.x,y:avatar.position.y,z:avatar.position.z,ry:avatar.rotation.y});
const avP = avatar.userData;
let sbxRig = null;
function rigOf() {
  const p = avP;
  return {
    front: -1, pants: '#1e3a8a',
    head: { parent: p.head, pos: [0, 0, 0], size: 1 },
    body: { parent: avatar, pos: [0, 1.2, 0], u: .78, hh: .4 / .78, dd: .21 / .78 },
    hand: { parent: avatar, pos: [.52, .92, -.05], u: .78 },
    meshes: { skin: [p.head, p.armL, p.armR], torso: [p.torso], frontIdx: 5, armsFull: [p.armL, p.armR], legs: [p.legL, p.legR] }
  };
}
function applyAvatar(a) {
  if (!window.SABLOX_AV || !a) return;
  try { sbxRig = sbxRig || rigOf(); SABLOX_AV.apply(THREE, sbxRig, a); } catch (e) { /* 기본 모습 */ }
}
let nameTag = null;
function setNameTag() {
  if (nameTag) avatar.remove(nameTag);
  nameTag = label((S.title ? S.title + ' ' : '') + (user && user.name || '나'), '#fff', .6);
  nameTag.position.y = 2.7;
  avatar.add(nameTag);
}
function animAvatar(dt, speed, air, t) {
  const sw = air ? 0 : Math.sin(t * 11) * clamp(speed / 8, 0, 1) * .9;
  avP.legL.rotation.x = air ? -.5 : sw; avP.legR.rotation.x = air ? .5 : -sw;
  avP.armL.rotation.x = air ? -2.6 : -sw; avP.armR.rotation.x = air ? -2.6 : sw;
}

/* ---------- 입자 ---------- */
const PART = [];
for (let i = 0; i < 60; i++) {
  const m = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true }));
  m.visible = false; scene.add(m);
  PART.push({ m, life: 0, vx: 0, vy: 0, vz: 0 });
}
let partI = 0;
function puff(x, y, z, col, n, spd, sz) {
  for (let i = 0; i < n; i++) {
    const p = PART[partI++ % PART.length];
    p.life = rnd(.4, .8); p.vx = rnd(-1, 1) * spd; p.vy = rnd(.2, 1) * spd; p.vz = rnd(-1, 1) * spd;
    p.m.visible = true; p.m.position.set(x, y, z); p.m.material.color.set(col); p.m.material.opacity = 1;
    const s = sz || .25; p.m.scale.set(s, s, s);
  }
}
function updPart(dt) {
  for (const p of PART) {
    if (p.life <= 0) continue;
    p.life -= dt;
    if (p.life <= 0) { p.m.visible = false; continue; }
    p.vy -= 6 * dt;
    p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt;
    p.m.material.opacity = clamp(p.life * 2, 0, 1);
  }
}
let trailT = 0, hue = 0;
function updTrail(dt, moving) {
  const tr = TRMAP[S.trail];
  if (!tr || tr.id === 'none' || !moving) return;
  trailT -= dt;
  if (trailT > 0) return;
  trailT = .05;
  let col = tr.col;
  if (tr.id === 'rainbow') { hue = (hue + 30) % 360; col = 'hsl(' + hue + ',90%,60%)'; }
  puff(P.x + rnd(-.2, .2), P.y + .2, P.z + rnd(-.2, .2), col, 1, .3, .3);
}

/* =====================================================================
   7. 탑 만들기
   ===================================================================== */
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
let W = null;
const SECCOL = ['#38bdf8', '#34d399', '#fbbf24', '#f472b6', '#a78bfa', '#fb923c', '#2dd4bf', '#f87171'];
const KCOL = { solid: null, kill: '#ef4444', ice: '#bae6fd', bounce: '#22c55e', conv: '#475569', tile: '#fde047', mover: '#fb923c' };

function clearWorld() {
  if (!W) return;
  scene.remove(W.group);
  W.group.traverse(o => { if (o.geometry && o.geometry !== BOX && o.geometry !== SPH) o.geometry.dispose(); });
}
function buildTower(seed) {
  clearWorld();
  const R = mulberry(seed);
  W = { group: new THREE.Group(), boxes: [], movers: [], spinners: [], pends: [], ladders: [], tiles: [], pickups: [], rests: [], secs: [], top: 0, seed };
  scene.add(W.group);
  const c = { x: 0, y: 0, z: 0, h: 0 };
  addBox(0, -.5, 0, 3.4, .5, 3.4, 'solid', '#e2e8f0');
  W.rests.push({ x: 0, y: 0, z: 0, i: 0 });
  W.start = { x: 0, y: 0, z: 0 };
  const used = [];
  const poolFor = i => i < 3 ? [0, 1, 2, 7, 9] : i < 6 ? [3, 5, 6, 8, 4, 2, 7, 1] : [10, 11, 12, 4, 6, 8, 3, 5];
  let h = R.i(0, 3);
  for (let i = 0; i < SEC_COUNT; i++) {
    let id, tries = 0;
    do { id = R.pick(poolFor(i)); tries++; } while (used.includes(id) && tries < 14);
    used.push(id);
    c.h = h; h = (h + 1) % 4;
    const e = genSection(id, c, R, SECCOL[i % SECCOL.length]);
    advance(c, e.f, e.y);
    addBox(c.x, c.y - .5, c.z, 3.4, .5, 3.4, 'solid', i === SEC_COUNT - 1 ? '#fde047' : '#f8fafc');
    const rs = { x: c.x, y: c.y, z: c.z, i: i + 1 };
    W.rests.push(rs);
    W.secs.push({ id, rest: rs });
    if (i < SEC_COUNT - 1) addPickup(c.x + R.r(-1.6, 1.6), c.y + 1.3, c.z + R.r(-1.6, 1.6), R.pick(GEARS).id);
  }
  const last = W.rests[W.rests.length - 1];
  W.top = last.y;
  W.goal = { x: last.x, y: last.y, z: last.z };
  mesh(BOX, mat('#fef9c3'), .3, 3.4, .3, last.x, last.y + 1.7, last.z, W.group);
  mesh(BOX, basic('#ef4444'), 1.6, 1, .1, last.x + .9, last.y + 2.9, last.z, W.group);
  W.glow = mesh(SPH, basic('#fde047', .25), 2.4, 2.4, 2.4, last.x, last.y + 1.4, last.z, W.group);
  W.lavaMesh = mesh(BOX, basic('#f97316', .88), 500, .5, 500, 0, -60, 0, W.group);
  W.lavaY = -60;
  return W;
}
function addBox(x, y, z, hx, hy, hz, kind, col, ex) {
  const b = { x, y, z, hx, hy, hz, kind, active: true, ox: x, oy: y, oz: z };
  if (ex) Object.assign(b, ex);
  const c = col || KCOL[kind] || '#e2e8f0';
  b.mesh = mesh(BOX, kind === 'kill' ? basic(c) : mat(c), hx * 2, hy * 2, hz * 2, x, y, z, W.group);
  if (kind === 'kill') b.mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(BOX), new THREE.LineBasicMaterial({ color: '#7f1d1d' })));
  if (kind === 'bounce') mesh(BOX, basic('#bbf7d0'), .6, .3, .6, 0, .5, 0, b.mesh);
  W.boxes.push(b);
  return b;
}
function addPickup(x, y, z, gid) {
  const g = GMAP[gid];
  const m = mesh(SPH, basic(g.col, .9), .55, .55, .55, x, y, z, W.group);
  mesh(BOX, basic('#ffffff', .6), 1.7, .15, 1.7, 0, 0, 0, m);
  W.pickups.push({ x, y, z, g: gid, mesh: m, taken: false, t: Math.random() * 6 });
}
/* 지역 좌표 (앞, 위, 오른쪽) → 월드 상자. top = 윗면 높이(c.y 기준) */
function lbox(c, lf, top, lr, wf, wr, kind, col, ex, thick) {
  const [fx, fz] = DIRS[c.h];
  const x = c.x + fx * lf - fz * lr, z = c.z + fz * lf + fx * lr;
  const th = thick || .6, even = c.h % 2 === 0;
  return addBox(x, c.y + top - th / 2, z, (even ? wr : wf) / 2, th / 2, (even ? wf : wr) / 2, kind, col, ex);
}
const lpos = (c, lf, lr) => { const [fx, fz] = DIRS[c.h]; return [c.x + fx * lf - fz * lr, c.z + fz * lf + fx * lr]; };
function advance(c, lf, dy) { const [fx, fz] = DIRS[c.h]; c.x += fx * lf; c.z += fz * lf; c.y += dy; }

/* 한 구간 만들기: 새 쉼터의 위치 {f,y}를 돌려줘요 */
function genSection(id, c, R, col) {
  let f = 3.4, y = 0;
  const gap = () => R.r(2.2, 3.4);
  const endRest = hf => { f += hf + 3.4 + 1.8; return { f, y }; };
  switch (SECTIONS[id].id) {
    case 'stairs':
      for (let i = 0; i < 10; i++) {
        f += 3.1 + R.r(0, .6); y += .9;
        lbox(c, f, y, 0, 3, 5, 'solid', col);
        if (i > 1 && R() < .45) lbox(c, f, y + .5, R.sign() * 1.55, 2.6, 1.8, 'kill');
      }
      return endRest(1.5);
    case 'beams': {
      let side = 1;
      for (let i = 0; i < 8; i++) {
        f += 3.6 + gap() * .5; y += .45; side = -side;
        lbox(c, f, y, side * R.r(0, 1.6), 3.8, 1.3, 'solid', col);
      }
      return endRest(1.9);
    }
    case 'lava':
      for (let i = 0; i < 9; i++) {
        f += 2 + gap() + (i % 2 ? .2 : 0); y += .4;
        lbox(c, f, y, R.r(-2.6, 2.6), 2.2, 2.2, 'solid', '#78350f');
      }
      return endRest(1.1);
    case 'movers':
      for (let i = 0; i < 5; i++) {
        f += 6; y += .5;
        const b = lbox(c, f, y, 0, 3, 3, 'mover', col);
        const [ox, oz] = lpos(c, f, 0);
        b.mv = { ox, oz, ax: -DIRS[c.h][1], az: DIRS[c.h][0], amp: 3.2 + R.r(0, 1), sp: R.r(.7, 1.3), ph: R.r(0, 6) };
        W.movers.push(b);
      }
      return endRest(1.5 + 4);
    case 'spinners':
      for (let i = 0; i < 3; i++) {
        f += 6; y += .4;
        lbox(c, f, y, 0, 8, 8, 'solid', col);
        const [px, pz] = lpos(c, f, 0);
        addSpinner(px, c.y + y, pz, 6.6, 1.5 * R.sign() * R.r(.9, 1.4));
        f += 4;
        if (i < 2) { f += 3.5; lbox(c, f, y, 0, 3, 3, 'solid', col); f += 1.5; }
      }
      return endRest(0);
    case 'tiles': {
      let lr = 0;
      for (let i = 0; i < 9; i++) {
        f += 3.2; y += .35; lr = clamp(lr + R.r(-2, 2), -3, 3);
        const b = lbox(c, f, y, lr, 2.4, 2.4, 'tile', '#fde047');
        b.state = 0; b.t = 0; W.tiles.push(b);
      }
      return endRest(1.2);
    }
    case 'ice':
      for (let i = 0; i < 6; i++) {
        f += 4.5 + gap() * .3; y += .4;
        lbox(c, f, y, R.r(-1.5, 1.5), 5, i % 2 ? 2.2 : 4, 'ice');
      }
      return endRest(2.5);
    case 'bounce':
      for (let i = 0; i < 4; i++) {
        f += 4; lbox(c, f, y, 0, 3, 3, 'bounce');
        f += 5.2; y += 5.6;
        lbox(c, f, y, R.r(-1, 1), 4, 4, 'solid', col);
      }
      return endRest(2);
    case 'conveyor':
      for (let i = 0; i < 3; i++) {
        f += 3 + 4.5; y += .6;
        const b = lbox(c, f, y, 0, 9, 4.2, 'conv');
        b.cv = -4.5; b.cdir = DIRS[c.h];
        if (i > 0) lbox(c, f + R.r(-2, 2), y + .5, R.r(-1.2, 1.2), 1, 1, 'kill');
        f += 4.5;
      }
      return endRest(0);
    case 'ladder': {
      f += 3.6; const H = 13, even = c.h % 2 === 0;
      lbox(c, f, y + H, 0, 2.6, 6, 'solid', col, null, H + .6);
      const [lx, lz] = lpos(c, f - 1.9, 0);
      W.ladders.push({ x: lx, z: lz, hx: even ? 3 : .9, hz: even ? .9 : 3, y0: c.y + y, y1: c.y + y + H + .8 });
      const [qx, qz] = lpos(c, f - 1.4, 0);
      for (let k = 0; k < H; k++) mesh(BOX, mat('#a16207'), even ? 5.6 : .15, .12, even ? .15 : 5.6, qx, c.y + y + .6 + k, qz, W.group);
      y += H;
      return { f: f + 1.3 + 3.4, y };
    }
    case 'pendulum':
      f += 2; y += .3;
      lbox(c, f + 10, y, 0, 20, 7, 'solid', col);
      for (let i = 0; i < 4; i++) {
        const [px, pz] = lpos(c, f + 3 + i * 4.4, 0);
        addPend(px, c.y + y, pz, c.h, R.r(.9, 1.4), R.r(0, 6));
      }
      return { f: f + 20 + 3.4, y };
    case 'poles':
      for (let i = 0; i < 8; i++) {
        f += 3.7 + R.r(0, .6); y += R.pick([-.4, .5, .9, 1.2]);
        lbox(c, f, y, R.r(-1.8, 1.8), 2, 2, 'solid', col, null, 12);
      }
      return endRest(1);
    case 'gauntlet':
      lbox(c, f + 12, 0, 0, 24, 5.4, 'solid', col);
      for (let i = 0; i < 6; i++) {
        const gf = f + 4.2 + i * 3.6, side = R.sign();
        lbox(c, gf, 1.1, side * 1.4, 1, 2.6, 'kill', null, null, 1.1);
        if (i === 2 || i === 4) { const [px, pz] = lpos(c, gf + 1.8, 0); addSpinner(px, c.y, pz, 2.6, 2.2); }
      }
      return { f: f + 24 + 3.4, y };
  }
  return endRest(0);
}
function addSpinner(x, y, z, len, w) {
  const g = new THREE.Group();
  g.position.set(x, y + .45, z);
  mesh(BOX, basic('#ef4444'), len * 2, .8, .5, 0, 0, 0, g);
  mesh(BOX, mat('#334155'), .9, 1, .9, 0, 0, 0, g);
  W.group.add(g);
  W.spinners.push({ x, y, z, len, w, ang: Math.random() * 6, g });
}
function addPend(x, y, z, h, sp, ph) {
  const [fx, fz] = DIRS[h];
  const ball = mesh(SPH, basic('#ef4444'), 1.1, 1.1, 1.1, x, y + 1.5, z, W.group);
  W.pends.push({ x, y: y + 1.5, z, rx: -fz, rz: fx, amp: 2.9, sp, ph, ball, r: 1.15 });
}

/* =====================================================================
   8. 입력 · 플레이어 물리
   ===================================================================== */
const keys = {};
const MT = { on: false, mode: 'challenge', state: 'idle', t: 0, limit: BASE_TIME, mu: [], secDone: 0, falls: 0, cp: null, gearsUsed: 0, jumps: 0, coins: 0, bots: [], lastRest: 0 };
const P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, grounded: false, ground: null, coyote: 0, jbuf: 0, dead: false, deadT: 0, face: 0, airJ: 0, climb: false, safe: null, shield: 0, speedT: 0, gravT: 0, trowelT: 0, trowel: null, jumpHeld: false, wasAir: false };
const cam = { yaw: 0, pitch: .45, dist: 11, fp: false, camY: 0 };
const joy = { x: 0, y: 0, on: false, id: -1 };
const PW = .42, PH = 1.8;

function isHead() { return keys.ArrowUp || keys.KeyW; }
function inputVec() {
  let ix = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  let iy = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  ix += joy.x; iy += -joy.y;
  const l = Math.hypot(ix, iy);
  if (l > 1) { ix /= l; iy /= l; }
  return [ix, iy];
}
const muHas = id => MT.mu.includes(id);
function gravMul() { return (muHas('lowgrav') ? .5 : 1) * (P.gravT > 0 ? .45 : 1); }
function speedNow() { return 9 * (1 + upLv('speed') * .03) * (muHas('fast') ? 1.5 : 1) * (P.speedT > 0 ? 1.6 : 1); }
function jumpV() { return 15 * (1 + upLv('jump') * .03); }
function overlapBox(b, x, y, z, m) {
  m = m || 0;
  return x + PW > b.x - b.hx + m && x - PW < b.x + b.hx - m && y + PH > b.y - b.hy + m && y < b.y + b.hy - m + (m ? 0 : 0) && z + PW > b.z - b.hz + m && z - PW < b.z + b.hz - m;
}
function solidAt(x, y, z) {
  for (const b of W.boxes) {
    if (b.kind === 'kill' || !b.active) continue;
    if (overlapBox(b, x, y, z)) return b;
  }
  return null;
}

function physStep(dt) {
  const g = 38 * gravMul();
  const [ix, iy] = inputVec();
  // 카메라 기준 이동 방향
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
  let mx = fx * iy + rx * ix, mz = fz * iy + rz * ix;
  const sp = speedNow();
  const slip = muHas('slip') || (P.ground && P.ground.kind === 'ice');
  const acc = P.grounded ? (slip ? 4.5 : 70) : 28;
  const tvx = mx * sp, tvz = mz * sp;
  const k = Math.min(1, acc * dt / sp);
  P.vx += (tvx - P.vx) * k; P.vz += (tvz - P.vz) * k;
  if (!slip && P.grounded && !mx && !mz) { P.vx *= .5; P.vz *= .5; }
  // 사다리
  let lad = null;
  for (const l of W.ladders) if (Math.abs(P.x - l.x) < l.hx + PW && Math.abs(P.z - l.z) < l.hz + PW && P.y + PH > l.y0 && P.y < l.y1) { lad = l; break; }
  P.climb = false;
  if (lad && (P.jumpHeld || iy > .3)) { P.climb = true; P.vy = 5.8; }
  else if (lad && !P.grounded && P.vy < -2.5) P.vy = -2.5;
  else P.vy -= g * dt;
  // 점프
  P.coyote -= dt; P.jbuf -= dt;
  if (P.grounded) { P.coyote = .1; P.airJ = S.rbp.dj ? 1 : 0; }
  if (P.jbuf > 0) {
    if (P.coyote > 0) { P.vy = jumpV(); P.coyote = 0; P.jbuf = 0; P.grounded = false; MT.jumps++; jumpSfx(); }
    else if (P.airJ > 0 && !P.climb) { P.vy = jumpV() * .9; P.airJ--; P.jbuf = 0; MT.jumps++; jumpSfx(); puff(P.x, P.y, P.z, '#fff', 6, 2); }
  }
  // 컨베이어
  let ex = 0, ez = 0;
  if (P.ground && P.ground.kind === 'conv' && P.grounded) { ex = P.ground.cdir[0] * P.ground.cv; ez = P.ground.cdir[1] * P.ground.cv; }
  // 수평 이동
  const wasG = P.grounded;
  P.grounded = false;
  moveX((P.vx + ex) * dt);
  moveZ((P.vz + ez) * dt);
  // 수직 이동
  P.y += P.vy * dt;
  const hit = solidAt(P.x, P.y, P.z);
  if (hit) {
    if (P.vy <= 0) {
      P.y = hit.y + hit.hy; P.grounded = true; P.ground = hit;
      if (hit.kind === 'bounce') { P.vy = 27; P.grounded = false; slide(300, 900, .25, 'triangle', .05); puff(P.x, P.y, P.z, '#4ade80', 8, 3); }
      else { if (P.vy < -9 && !wasG) { landSfx(); puff(P.x, P.y, P.z, '#fff', 4, 2); } P.vy = 0; }
    } else { P.y = hit.y - hit.hy - PH - .001; P.vy = 0; }
  }
  if (P.grounded && P.ground && P.ground.kind !== 'tile' && P.ground.kind !== 'mover') P.safe = { x: P.x, y: P.y, z: P.z };
  if (!P.grounded) P.ground = null;
}
function moveX(dx) {
  if (!dx) return;
  P.x += dx;
  const b = solidAt(P.x, P.y, P.z);
  if (!b) return;
  const top = b.y + b.hy;
  if (top - P.y <= .6 && P.vy <= 2 && !solidAt(P.x, top + .01, P.z)) { P.y = top; P.grounded = true; P.ground = b; return; }
  P.x = dx > 0 ? b.x - b.hx - PW - 1e-4 : b.x + b.hx + PW + 1e-4; P.vx = 0;
}
function moveZ(dz) {
  if (!dz) return;
  P.z += dz;
  const b = solidAt(P.x, P.y, P.z);
  if (!b) return;
  const top = b.y + b.hy;
  if (top - P.y <= .6 && P.vy <= 2 && !solidAt(P.x, top + .01, P.z)) { P.y = top; P.grounded = true; P.ground = b; return; }
  P.z = dz > 0 ? b.z - b.hz - PW - 1e-4 : b.z + b.hz + PW + 1e-4; P.vz = 0;
}

/* ---------- 카메라 ---------- */
function camRotate(dx, dy) {
  const s = .006 * (S.set.sens || 1);
  cam.yaw -= dx * s;
  cam.pitch = clamp(cam.pitch + dy * s * (cam.fp ? -1 : 1), cam.fp ? -1.3 : -.1, cam.fp ? 1.3 : 1.3);
}
function camZoom(d) { cam.dist = clamp(cam.dist + d, 4, 24); }
function setFP(on) {
  cam.fp = on; avatar.visible = !on;
  cam.pitch = on ? 0 : .45;
  S.set.view = on ? 'fp' : 'tp';
  $('viewBtn').textContent = on ? '🧍' : '👁️';
}
function updCamera(dt) {
  if (!MT.on) {
    const t = performance.now() / 1000 * .25;
    const s = W.start;
    camera.position.set(s.x + Math.sin(t) * 7, s.y + 3.5, s.z + Math.cos(t) * 7);
    camera.lookAt(s.x, s.y + 1.4, s.z);
    return;
  }
  cam.camY = lerp(cam.camY, P.y, 1 - Math.pow(.0005, dt));
  if (P.grounded || Math.abs(cam.camY - P.y) > 4) cam.camY = lerp(cam.camY, P.y, .2);
  if (cam.fp) {
    camera.position.set(P.x, P.y + 1.65, P.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.set(cam.pitch, cam.yaw, 0);
    return;
  }
  const ty = cam.camY + 1.5;
  const cp = Math.cos(cam.pitch);
  camera.position.set(P.x + Math.sin(cam.yaw) * cp * cam.dist, ty + Math.sin(cam.pitch) * cam.dist, P.z + Math.cos(cam.yaw) * cp * cam.dist);
  camera.rotation.order = 'XYZ';
  camera.lookAt(P.x, ty, P.z);
}

/* ---------- 입력 장치 ---------- */
let drag = null, pinch = 0;
const ptrs = {};
cv.addEventListener('pointerdown', e => {
  ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
  const ids = Object.keys(ptrs);
  if (ids.length === 2) { const a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
  cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => {
  const p = ptrs[e.pointerId];
  if (!p) return;
  const ids = Object.keys(ptrs);
  if (ids.length >= 2) {
    const a = ptrs[ids[0]], b = ptrs[ids[1]];
    p.x = e.clientX; p.y = e.clientY;
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch) camZoom((pinch - d) * .04);
    pinch = d;
  } else {
    if (MT.on) camRotate(e.clientX - p.x, e.clientY - p.y);
    p.x = e.clientX; p.y = e.clientY;
  }
});
const endPtr = e => { delete ptrs[e.pointerId]; pinch = 0; };
cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('wheel', e => { camZoom(e.deltaY * .01); e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => {
  if (e.repeat) return;
  keys[e.code] = 1;
  if (!MT.on) return;
  if (e.code === 'Escape') { openPause(); return; }
  if (e.code === 'Space') { P.jbuf = .12; P.jumpHeld = true; e.preventDefault(); }
  if (e.code === 'KeyV') setFP(!cam.fp);
  if (e.code === 'Digit1') useGear(0);
  if (e.code === 'Digit2') useGear(1);
  if (e.code === 'Digit3') useGear(2);
});
addEventListener('keyup', e => { keys[e.code] = 0; if (e.code === 'Space') P.jumpHeld = false; });
// 조이스틱
const joyEl = $('joy');
function joyMove(e) {
  const r = joyEl.getBoundingClientRect();
  let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
  const l = Math.hypot(dx, dy);
  if (l > 1) { dx /= l; dy /= l; }
  joy.x = Math.abs(dx) < .12 ? 0 : dx; joy.y = Math.abs(dy) < .12 ? 0 : dy;
  joyEl.firstElementChild.style.transform = `translate(${dx * 40}px,${dy * 40}px)`;
}
joyEl.addEventListener('pointerdown', e => { joy.on = true; joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); joyMove(e); e.stopPropagation(); });
joyEl.addEventListener('pointermove', e => { if (joy.on && e.pointerId === joy.id) joyMove(e); });
const joyEnd = e => { if (e.pointerId !== joy.id) return; joy.on = false; joy.x = joy.y = 0; joyEl.firstElementChild.style.transform = ''; };
joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
const jb = $('jumpBtn');
jb.addEventListener('pointerdown', e => { P.jbuf = .12; P.jumpHeld = true; e.preventDefault(); e.stopPropagation(); });
jb.addEventListener('pointerup', () => { P.jumpHeld = false; });
jb.addEventListener('pointercancel', () => { P.jumpHeld = false; });
if (isTouch) document.body.classList.add('touch');

/* =====================================================================
   9. 월드 갱신 · 죽음 · 장비
   ===================================================================== */
let tNow = 0;
function updWorld(dt) {
  tNow += dt;
  for (const b of W.movers) {
    const m = b.mv, o = Math.sin(tNow * m.sp + m.ph) * m.amp;
    const nx = m.ox + m.ax * o, nz = m.oz + m.az * o;
    const dx = nx - b.x, dz = nz - b.z;
    if (P.ground === b && !P.dead) { P.x += dx; P.z += dz; }
    b.x = nx; b.z = nz; b.mesh.position.x = nx; b.mesh.position.z = nz;
  }
  for (const s of W.spinners) { s.ang += s.w * dt; s.g.rotation.y = s.ang; }
  for (const p of W.pends) {
    const o = Math.sin(tNow * p.sp * 1.6 + p.ph) * p.amp;
    p.bx = p.x + p.rx * o; p.bz = p.z + p.rz * o;
    p.ball.position.set(p.bx, p.y, p.bz);
  }
  for (const t of W.tiles) {
    if (t.state === 1) { t.t -= dt; t.mesh.material = t.t < .25 ? mat('#f97316') : mat('#fde047'); if (t.t <= 0) { t.state = 2; t.t = 3; t.active = false; t.mesh.visible = false; } }
    else if (t.state === 2) {
      t.t -= dt;
      if (t.t <= 0 && !overlapBox(t, P.x, P.y, P.z)) { t.state = 0; t.active = true; t.mesh.visible = true; t.mesh.material = mat('#fde047'); }
    }
  }
  if (P.ground && P.ground.kind === 'tile' && P.ground.state === 0) { P.ground.state = 1; P.ground.t = .6; sfx(500, .05, 'square', .02); }
  for (const k of W.pickups) {
    if (k.taken) continue;
    k.t += dt; k.mesh.position.y = k.y + Math.sin(k.t * 3) * .15; k.mesh.rotation.y += dt * 2;
    if (MT.on && !P.dead && Math.abs(P.x - k.x) < 1.1 && Math.abs(P.z - k.z) < 1.1 && P.y < k.y + .6 && P.y + PH > k.y - .6) {
      if (MT.gear.length < 3) { MT.gear.push(k.g); k.taken = true; k.mesh.visible = false; jingle(); feed('🎒 ' + GMAP[k.g].n + ' 획득!', GMAP[k.g].col); renderGearBar(); }
      else if (!k.warn) { k.warn = 1; toast('장비 칸이 가득 찼어요 (최대 3개)'); }
    }
  }
  if (W.glow) { W.glow.rotation.y += dt; W.glow.scale.setScalar(2.4 + Math.sin(tNow * 3) * .2); }
  // 차오르는 용암
  if (muHas('lava') && MT.state === 'run') {
    W.lavaY = -18 + (W.top * .9 + 18) * clamp(MT.t / (MT.limit * 1.05), 0, 1.3);
    W.lavaMesh.position.y = W.lavaY;
  }
}
function checkKill() {
  if (P.dead || MT.state !== 'run') return;
  const sh = P.shield > 0;
  let why = '';
  if (!sh) {
    for (const b of W.boxes) {
      if (b.kind !== 'kill') continue;
      if (P.x + PW > b.x - b.hx + .04 && P.x - PW < b.x + b.hx - .04 && P.z + PW > b.z - b.hz + .04 && P.z - PW < b.z + b.hz - .04 && P.y + PH > b.y - b.hy + .04 && P.y < b.y + b.hy + .06) { why = 'kill'; break; }
    }
    if (!why) for (const s of W.spinners) {
      if (P.y > s.y + 1.0 || P.y + PH < s.y + .05) continue;
      const dx = P.x - s.x, dz = P.z - s.z, c = Math.cos(s.ang), sn = Math.sin(s.ang);
      const lx = dx * c - dz * sn, lz = dx * sn + dz * c;
      if (Math.abs(lx) < s.len + PW && Math.abs(lz) < .3 + PW) { why = 'spin'; break; }
    }
    if (!why) for (const p of W.pends) {
      const cy = clamp(p.y, P.y, P.y + PH), dx = P.x - p.bx, dy = cy - p.y, dz = P.z - p.bz;
      if (dx * dx + dy * dy + dz * dz < (p.r + PW * .6) * (p.r + PW * .6)) { why = 'pend'; break; }
    }
  }
  if (!why && P.y < W.lavaY + .4) why = 'lava';
  if (!why && P.y < MT.fallY) why = 'fall';
  if (why) die(why);
}
function die(why) {
  if (P.dead) return;
  P.dead = true; P.deadT = 0; MT.falls++; S.falls++;
  dieSfx();
  puff(P.x, P.y + 1, P.z, why === 'lava' ? '#f97316' : '#ef4444', 14, 5, .35);
  const msg = { kill: '🔴 빨간 블록!', spin: '🌀 회전 막대에 맞았어요!', pend: '🔨 철퇴에 맞았어요!', lava: '🌋 용암!', fall: '💥 떨어졌어요!' }[why];
  $('deathTxt').textContent = msg;
  $('deathBox').style.display = 'flex';
  $('reviveBtn').style.display = (S.tokens > 0 && P.safe) ? 'block' : 'none';
  avatar.visible = false;
}
function respawn(useSafe) {
  P.dead = false; $('deathBox').style.display = 'none';
  avatar.visible = !cam.fp;
  let t = null;
  if (useSafe && P.safe) { t = P.safe; S.tokens--; toast('🔁 되돌리기! 남은 토큰 ' + S.tokens); }
  else if (MT.cp) { t = MT.cp; MT.cp = null; toast('🚩 체크포인트에서 다시!'); }
  else if (MT.mode === 'practice') t = W.rests[MT.lastRest];
  else { t = W.start; }
  P.x = t.x; P.y = t.y + .05; P.z = t.z; P.vx = P.vy = P.vz = 0; P.grounded = false;
  P.shield = 1.2; avP.shield.visible = true;
  if (!useSafe && !MT.cp && MT.mode !== 'practice') { MT.secDone = 0; resetPickups(); }
  MT.fallY = (useSafe ? t.y : (MT.mode === 'practice' ? W.rests[MT.lastRest].y : t.y)) - 22;
  if (useSafe) MT.fallY = Math.min(MT.fallY, t.y - 22);
}
function resetPickups() { for (const k of W.pickups) { k.taken = false; k.mesh.visible = true; k.warn = 0; } }
$('reviveBtn').onclick = () => { if (P.dead) respawn(true); };

function useGear(i) {
  if (!MT.on || P.dead || MT.state !== 'run') return;
  const id = MT.gear[i];
  if (!id) return;
  const ext = 1 + upLv('gear') * .1;
  if (id === 'speed') P.speedT = 12 * ext;
  else if (id === 'grav') P.gravT = 14 * ext;
  else if (id === 'check') { MT.cp = { x: P.x, y: P.y, z: P.z }; puff(P.x, P.y, P.z, '#4ade80', 10, 3); }
  else if (id === 'trowel') { clearTrowel(); P.trowel = addBox(P.x, P.y - .2, P.z, 1.6, .2, 1.6, 'tile', '#fb923c'); P.trowel.state = 3; P.trowelT = 7 * ext; P.y += .02; }
  else if (id === 'shield') { P.shield = 6 * ext; }
  else if (id === 'rocket') { P.vy = 32; P.grounded = false; puff(P.x, P.y, P.z, '#f472b6', 12, 4); }
  MT.gear.splice(i, 1);
  MT.gearsUsed++; S.gearUsed++;
  slide(300, 1000, .3, 'triangle', .06);
  feed('✨ ' + GMAP[id].n + ' 사용!', GMAP[id].col);
  renderGearBar();
}
function clearTrowel() {
  if (!P.trowel) return;
  P.trowel.active = false; P.trowel.mesh.visible = false;
  const i = W.boxes.indexOf(P.trowel); if (i >= 0) W.boxes.splice(i, 1);
  P.trowel = null; P.trowelT = 0;
}
function renderGearBar() {
  const el = $('gearBar');
  let h = '';
  for (let i = 0; i < 3; i++) {
    const id = MT.gear[i], g = id && GMAP[id];
    h += `<button class="${g ? '' : 'empty'}" data-g="${i}" style="${g ? 'border-color:' + g.col : ''}">${g ? g.em : '·'}<small>${i + 1}</small></button>`;
  }
  el.innerHTML = h;
  el.querySelectorAll('button').forEach(b => {
    b.addEventListener('pointerdown', e => { e.stopPropagation(); useGear(+b.dataset.g); });
  });
}

/* =====================================================================
   10. 라운드 흐름 · 봇
   ===================================================================== */
const BOTN = ['번개', '토끼', '곰돌이', '쿠키', '호랑이', '펭귄', '별똥별', '다람쥐', '구름', '라이언'];
function mkBots() {
  const arr = [], names = BOTN.slice().sort(() => Math.random() - .5);
  for (let i = 0; i < 5; i++) {
    const tint = pick(['#ef4444', '#22c55e', '#eab308', '#ec4899', '#06b6d4', '#a855f7']);
    const m = mkAvatar(.9, tint); m.userData.shield.visible = false;
    const tag = label(names[i], '#fff', .5); tag.position.y = 2.6; m.add(tag);
    const dnf = Math.random() < .35;
    arr.push({ name: names[i], m, fin: dnf ? 0 : rnd(150, 400), pace: rnd(.75, 1.3), prog: 0, done: false, dnf });
  }
  return arr;
}
function clearBots() { for (const b of MT.bots) scene.remove(b.m); MT.bots = []; }
function botPos(b, t) {
  // 진행도를 0~SEC_COUNT 구간 위에서 보간
  const total = SEC_COUNT;
  const pr = b.done || (b.fin && t >= b.fin) ? total : clamp((t / (b.fin || 420)) * total * (b.fin ? 1 : .55 * b.pace), 0, b.fin ? total : total * .8);
  b.prog = pr;
  const i = Math.min(total - 1, Math.floor(pr)), f = pr - i;
  const a = W.rests[i], c = W.rests[i + 1];
  const hop = Math.abs(Math.sin(t * 6 + b.fin)) * .6;
  return { x: lerp(a.x, c.x, f), y: lerp(a.y, c.y, f) + hop, z: lerp(a.z, c.z, f) };
}

function startRound(mode) {
  MT.mode = mode;
  MT.mu = [];
  if (mode === 'challenge') {
    const n = Math.random() < .5 ? 1 : (Math.random() < .5 ? 0 : 2);
    const pool = MUTATORS.slice().sort(() => Math.random() - .5);
    for (let i = 0; i < n; i++) MT.mu.push(pool[i].id);
  }
  buildTower((Math.random() * 1e9) | 0);
  scene.fog.near = muHas('fog') ? 6 : 80; scene.fog.far = muHas('fog') ? 55 : 260;
  MT.limit = BASE_TIME + (S.rbp.time ? 120 : 0);
  MT.t = 0; MT.secDone = 0; MT.falls = 0; MT.cp = null; MT.gearsUsed = 0; MT.jumps = 0; MT.coins = 0; MT.lastRest = 0; MT.fallY = -22;
  MT.gear = S.equip.slice(0, 3);
  if (S.rbp.chk2) { for (let i = 0; i < 2 && MT.gear.length < 3; i++) MT.gear.push('check'); }
  clearBots();
  if (mode === 'challenge') MT.bots = mkBots();
  MT.state = 'count'; MT.cnt = 3.2; MT.on = true;
  P.x = 0; P.y = .05; P.z = 0; P.vx = P.vy = P.vz = 0; P.dead = false; P.shield = 0; P.speedT = P.gravT = 0; P.safe = null; P.ground = null;
  clearTrowel();
  avP.shield.visible = false; avatar.visible = !cam.fp;
  cam.yaw = 0; cam.camY = 0;
  S.rounds++; MT.statRounds = 1;
  $('lobby').style.display = 'none'; $('hud').style.display = 'block'; $('deathBox').style.display = 'none';
  $('ovResult').classList.remove('on'); $('ovPause').classList.remove('on');
  $('muTxt').textContent = MT.mu.map(id => MUMAP[id].n).join('  ');
  $('timer').style.display = mode === 'practice' ? 'none' : 'block';
  renderGearBar(); resize(); updHUD();
  if (MT.mu.length) setTimeout(() => toast(MT.mu.map(id => MUMAP[id].n + ' — ' + MUMAP[id].d).join('<br>'), 3500), 600);
  bumpMission('rounds', 1);
}
function updRound(dt) {
  if (MT.state === 'count') {
    MT.cnt -= dt;
    const n = Math.ceil(MT.cnt);
    if (n !== MT.lastN && n > 0) { MT.lastN = n; banner(String(n), '#fde047', 800); sfx(440, .12); }
    if (MT.cnt <= 0) { MT.state = 'run'; MT.lastN = 0; banner('출발!', '#4ade80', 900); sfx(880, .25, 'triangle'); }
    return;
  }
  if (MT.state !== 'run') return;
  if (MT.mode !== 'practice') MT.t += dt;
  S.playT += dt;
  if (P.dead) { P.deadT += dt; if (P.deadT > (S.tokens > 0 && P.safe ? 3 : 1.4)) respawn(false); return; }
  // 구간 통과
  for (let i = MT.lastRest + 1; i < W.rests.length; i++) {
    const r = W.rests[i];
    if (P.grounded && Math.abs(P.x - r.x) < 3.4 && Math.abs(P.z - r.z) < 3.4 && Math.abs(P.y - r.y) < .3) {
      MT.lastRest = i;
      if (i > MT.secDone) { MT.secDone = i; secClear(i); }
    }
  }
  if (MT.mode !== 'practice' && MT.t >= MT.limit) return endRound(false);
  if (MT.secDone >= SEC_COUNT) return endRound(true);
  // 장비 타이머
  P.speedT = Math.max(0, P.speedT - dt); P.gravT = Math.max(0, P.gravT - dt);
  if (P.shield > 0) { P.shield -= dt; avP.shield.visible = P.shield > 0; if (P.shield <= 0) avP.shield.visible = false; }
  if (P.trowelT > 0) { P.trowelT -= dt; if (P.trowelT <= 0) clearTrowel(); }
  // 봇 완주 알림
  for (const b of MT.bots) if (!b.done && b.fin && MT.t >= b.fin) { b.done = true; MT.botFin = (MT.botFin || 0) + 1; feed('🏁 ' + b.name + ' 꼭대기 도착!', '#fde047'); }
}
function secClear(i) {
  S.secsTotal++; bumpMission('secs', 1);
  const c = Math.floor(20 * i * coinMul());
  MT.coins += c; S.coins += c; addXp(8 + i * 2);
  if (i > S.bestSec) S.bestSec = i;
  jingle();
  banner(i >= SEC_COUNT ? '🏆 꼭대기!' : `✅ ${i}구간 통과`, '#4ade80', 1300, '🪙 +' + fmtInt(c));
  checkAch();
}
function endRound(win) {
  MT.state = 'end'; MT.on = false;
  const prac = MT.mode === 'practice';
  let place = 1 + MT.bots.filter(b => b.fin && b.fin < MT.t).length;
  if (!win) place = 0;
  let coins = 0, xp = 20 + MT.secDone * 6;
  if (win) {
    S.wins++; bumpMission('wins', 1);
    if (MT.t < 180) S.fastWin = 1;
    if (!S.bestTime || MT.t < S.bestTime) S.bestTime = MT.t;
    if (!prac) { coins = Math.floor((300 + (6 - place) * 40) * coinMul()); xp += 100; award(3); }
    else coins = Math.floor(60 * coinMul());
    bigJingle();
  } else dieSfx();
  if (prac) { coins = Math.floor(coins * .4); xp = Math.floor(xp * .5); }
  S.coins += coins; addXp(xp);
  const total = coins + MT.coins;
  checkAch(); updateMission(); saveNow(); submitRank();
  const rows = [
    ['🧗 통과한 구간', MT.secDone + ' / ' + SEC_COUNT],
    ['⏱️ 걸린 시간', prac ? '-' : fmtClock(MT.t)],
    ['💥 떨어진 횟수', MT.falls],
    ['🎒 쓴 장비', MT.gearsUsed],
    ['🪙 번 동전', '+' + fmtInt(total)],
    ['⭐ 경험치', '+' + xp]
  ];
  if (win && !prac) rows.splice(1, 0, ['🏅 순위', place + '등 (' + (MT.bots.length + 1) + '명 중)']);
  $('resT').innerHTML = win ? '🏆 꼭대기 도착!' : '⏰ 시간 끝!';
  $('resBody').innerHTML = rows.map(r => `<div class="row"><div class="tx"><b>${r[0]}</b></div><div style="font-weight:900">${r[1]}</div></div>`).join('') + '<button class="btn g" id="resAgain">🔁 다시 하기</button><button class="btn" id="resLobby">🏠 로비로</button>';
  $('ovResult').classList.add('on');
  $('resAgain').onclick = () => startRound(MT.mode);
  $('resLobby').onclick = () => toLobby();
}
function openPause() {
  if (MT.state !== 'run' && MT.state !== 'count') return;
  MT.state = MT.state === 'run' ? 'pause' : 'pausec';
  $('pauseBody').innerHTML = `<button class="btn g" id="pResume">▶️ 계속하기</button><button class="btn" id="pSound">${soundOn ? '🔊' : '🔇'} 소리</button><button class="btn" id="pQuit">🏠 포기하고 로비로</button>`;
  $('ovPause').classList.add('on');
  $('pResume').onclick = closePause;
  $('pSound').onclick = () => { soundOn = !soundOn; S.set.sound = soundOn ? 1 : 0; openPause2(); };
  $('pQuit').onclick = () => { $('ovPause').classList.remove('on'); MT.state = 'run'; endRound(false); $('ovResult').classList.remove('on'); toLobby(); };
}
function openPause2() { $('pSound').textContent = (soundOn ? '🔊' : '🔇') + ' 소리'; }
function closePause() { $('ovPause').classList.remove('on'); MT.state = MT.state === 'pause' ? 'run' : 'count'; }
$('pauseBtn').onclick = openPause;
$('viewBtn').onclick = () => setFP(!cam.fp);

function updHUD() {
  $('timer').textContent = fmtClock(MT.limit - MT.t);
  $('timer').classList.toggle('low', MT.limit - MT.t < 30 && MT.mode !== 'practice');
  $('secTxt').textContent = `🧗 ${MT.secDone} / ${SEC_COUNT}구간` + (MT.mode === 'practice' ? ' · 연습' : '');
  const h = clamp((P.y - 0) / Math.max(1, W.top), 0, 1);
  $('hbF').style.height = (h * 100) + '%';
  $('coinChip').textContent = '🪙 ' + fmtInt(S.coins);
  const tm = [];
  if (P.speedT > 0) tm.push('⚡' + Math.ceil(P.speedT));
  if (P.gravT > 0) tm.push('🌙' + Math.ceil(P.gravT));
  if (P.shield > 1.2 || (P.shield > 0 && MT.state === 'run')) tm.push('🛡️' + Math.ceil(P.shield));
  if (P.trowelT > 0) tm.push('🧱' + Math.ceil(P.trowelT));
  if (MT.cp) tm.push('🚩');
  const gt = $('gearTimers'); gt.style.display = tm.length ? 'block' : 'none'; gt.textContent = tm.join(' ');
  // 순위표
  const me = { n: user && user.name || '나', s: MT.secDone + (P.y / Math.max(1, W.top)) * .01, me: 1 };
  const list = MT.bots.map(b => ({ n: b.name, s: b.prog })); list.push(me);
  list.sort((a, b) => b.s - a.s);
  $('rankList').innerHTML = list.slice(0, 6).map((r, i) => `<div class="${r.me ? 'me' : ''}"><span>${i + 1}. ${esc(r.n)}</span><span>${Math.floor(r.s)}</span></div>`).join('');
}

/* =====================================================================
   11. 미션 · 업적
   ===================================================================== */
function updateMission() {
  const t = today();
  if (!S.miss || S.miss.day !== t) {
    const tier = clamp(Math.floor(S.lvl / 8), 0, 2);
    const ks = MISSIONS.slice().sort(() => Math.random() - .5).slice(0, 3);
    S.miss = { day: t, list: ks.map(m => ({ k: m.k, tier, p: 0, claimed: 0 })) };
  }
}
function bumpMission(k, n) {
  updateMission();
  for (const m of S.miss.list) if (m.k === k) m.p += n;
}
function checkAch() {
  const val = { wins: S.wins, bestSec: S.bestSec, falls: S.falls, fastWin: S.fastWin, gearUsed: S.gearUsed, lvl: S.lvl };
  for (const a of ACHS) {
    if (!S.ach[a.id] && (val[a.k] || 0) >= a.v) { S.ach[a.id] = 1; S.coins += 150; toast('🏅 업적: ' + a.n + ' (+🪙150)'); bigJingle(); }
  }
}

/* =====================================================================
   12. 로비
   ===================================================================== */
let lobbyTab = 'play';
const TABS = [['play', '🎮 플레이'], ['shop', '🛒 상점'], ['upg', '💪 강화'], ['miss', '📋 미션'], ['ach', '🏅 업적'], ['rank', '🏆 순위'], ['rb', '💎 R$'], ['set', '⚙️ 설정']];
function toLobby() {
  MT.on = false; MT.state = 'idle'; clearBots();
  $('hud').style.display = 'none'; $('deathBox').style.display = 'none'; $('ovResult').classList.remove('on');
  scene.fog.near = 80; scene.fog.far = 260;
  buildTower(Math.floor(Math.random() * 1e9));
  P.x = W.start.x; P.y = W.start.y; P.z = W.start.z + 1; P.vy = 0; P.dead = false;
  avatar.visible = true; avP.shield.visible = false; avatar.position.set(P.x, P.y, P.z); avatar.rotation.y = 0;
  $('lobby').style.display = 'block';
  renderLobby(); resize(); saveNow();
}
function renderLobby() {
  $('lbCoins').textContent = '🪙 ' + fmtInt(S.coins);
  $('lbLvl').innerHTML = `⭐ Lv.${S.lvl} <span class="pbar" style="display:inline-block;width:60px;vertical-align:middle;margin:0 0 0 4px"><b style="width:${Math.floor(S.xp / xpNeed(S.lvl) * 100)}%"></b></span>`;
  $('lbRb').textContent = '💎 R$ ' + (RBADMIN ? '∞' : fmtInt(RB));
  $('lbTabs').innerHTML = TABS.map(t => `<button data-t="${t[0]}" class="${t[0] === lobbyTab ? 'on' : ''}">${t[1]}</button>`).join('');
  $('lbTabs').querySelectorAll('button').forEach(b => { b.onclick = () => { lobbyTab = b.dataset.t; sfx(600, .05); renderLobby(); if (lobbyTab === 'rank') reqRank(); }; });
  const body = $('lbBody');
  body.innerHTML = ({ play: lobbyPlay, shop: lobbyShop, upg: lobbyUpg, miss: lobbyMiss, ach: lobbyAch, rank: lobbyRank, rb: lobbyRb, set: lobbySet }[lobbyTab])();
  wireLobby();
}
function lobbyPlay() {
  const best = S.bestTime ? fmtClock(S.bestTime) : '-';
  return `<div class="stats"><span>🏆 우승 ${fmtInt(S.wins)}회</span><span>🧗 최고 ${S.bestSec}/${SEC_COUNT}구간</span><span>⏱️ 최고기록 ${best}</span><span>💥 추락 ${fmtInt(S.falls)}</span></div>
  <button class="bigbtn" data-go="challenge">🗼 도전! (제한시간 ${fmtClock(BASE_TIME + (S.rbp.time ? 120 : 0))})</button>
  <button class="bigbtn b" data-go="practice">🎓 연습 모드 (구간마다 저장·시간 없음)</button>
  <h3>🎒 시작 장비 (${S.equip.length}/3)</h3>
  ${STARTGEAR.map(g => { const G = GMAP[g.id], own = S.own.startGear[g.id], on = S.equip.includes(g.id); return `<div class="row"><div class="em">${G.em}</div><div class="tx"><b>${G.n}</b><small>${G.d}</small></div>${own ? `<button class="${on ? 'eq' : ''}" data-eq="${g.id}">${on ? '장착중' : '장착'}</button>` : `<button data-bg="${g.id}">🪙 ${fmtInt(g.price)}</button>`}</div>`; }).join('')}
  <h3>📖 도움말</h3><p style="font-size:12px;opacity:.85;line-height:1.5">매번 새로 만들어지는 탑을 시간 안에 꼭대기까지! 빨간 블록·회전 막대·철퇴는 닿으면 처음부터예요. 장비(1·2·3)를 주워 써요. 조작: WASD 이동 · 스페이스 점프 · 마우스 드래그 시점 · V 1인칭.</p>`;
}
function lobbyShop() {
  let h = '<h3>✨ 트레일</h3>';
  for (const t of TRAILS) {
    const own = S.own.trail[t.id], on = S.trail === t.id;
    h += `<div class="row"><div class="em">${t.em}</div><div class="tx"><b>${t.n}</b></div>${own ? `<button class="${on ? 'eq' : ''}" data-tr="${t.id}">${on ? '사용중' : '사용'}</button>` : t.rb ? '<button class="dis">💎 전용</button>' : `<button data-bt="${t.id}">🪙 ${fmtInt(t.price)}</button>`}</div>`;
  }
  h += '<h3>🎖️ 칭호</h3>';
  for (const t of TITLES) {
    const own = S.own.title[t.id], on = S.title === t.id;
    h += `<div class="row"><div class="tx"><b>${t.id || '없음'}</b></div>${own ? `<button class="${on ? 'eq' : ''}" data-ti="${esc(t.id)}">${on ? '사용중' : '사용'}</button>` : t.rb ? '<button class="dis">💎 전용</button>' : `<button data-bti="${esc(t.id)}">🪙 ${fmtInt(t.price)}</button>`}</div>`;
  }
  return h;
}
function lobbyUpg() {
  return UPGRADES.map(u => {
    const lv = upLv(u.id), mx = lv >= u.max, c = upCost(u, lv);
    return `<div class="row"><div class="em">${u.em}</div><div class="tx"><b>${u.n} Lv.${lv}/${u.max}</b><small>${u.d}</small><div class="pbar"><b style="width:${lv / u.max * 100}%"></b></div></div>${mx ? '<button class="dis">최대</button>' : `<button data-up="${u.id}">🪙 ${fmtInt(c)}</button>`}</div>`;
  }).join('');
}
function lobbyMiss() {
  updateMission();
  let h = `<div class="stats"><span>🔥 연속 접속 ${S.streak}일</span></div>`;
  for (let i = 0; i < S.miss.list.length; i++) {
    const m = S.miss.list[i], d = MISSIONS.find(x => x.k === m.k), goal = d.goal[m.tier], coin = d.coin[m.tier], ok = m.p >= goal;
    h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${d.n} ${Math.min(m.p, goal)}/${goal}</b><small>보상 🪙 ${coin}</small><div class="pbar"><b style="width:${Math.min(1, m.p / goal) * 100}%"></b></div></div>${m.claimed ? '<button class="dis">완료</button>' : ok ? `<button data-mc="${i}">받기</button>` : '<button class="dis">진행중</button>'}</div>`;
  }
  return h + '<p style="font-size:12px;opacity:.7">미션은 매일 새로 바뀌어요.</p>';
}
function lobbyAch() {
  return ACHS.map(a => `<div class="row"><div class="em">${S.ach[a.id] ? '🏅' : '🔒'}</div><div class="tx"><b>${a.n}</b><small>${a.d}</small></div>${S.ach[a.id] ? '<button class="dis">달성</button>' : ''}</div>`).join('');
}
function lobbyRank() { return '<div id="rankBody"><p style="text-align:center;opacity:.8">불러오는 중...</p></div>'; }
function reqRank() { if (inFrame) try { parent.postMessage({ type: 'sablox-rank-request', game: 'toh' }, '*'); } catch (e) { /* 무시 */ } else $('rankBody').innerHTML = '<p style="text-align:center">사블록스에서 볼 수 있어요</p>'; }
function lobbySet() {
  return `<div class="row"><div class="tx"><b>🔊 소리</b></div><button data-set="sound">${soundOn ? '켜짐' : '꺼짐'}</button></div>
  <div class="row"><div class="tx"><b>👁️ 기본 시점</b></div><button data-set="view">${S.set.view === 'fp' ? '1인칭' : '3인칭'}</button></div>
  <div class="row"><div class="tx"><b>🖱️ 시점 민감도</b></div><button data-set="sens">${S.set.sens}x</button></div>`;
}
const rbPend = {};
function lobbyRb() {
  let h = `<div class="stats"><span>💎 내 로벅스: <b>R$ ${RBADMIN ? '∞ (관리자)' : fmtInt(RB)}</b></span><span>🔁 되돌리기 토큰 ${S.tokens}개</span></div>`;
  let grp = '';
  for (const it of RBSHOP) {
    if (it.g !== grp) { grp = it.g; h += '<h3>' + grp + '</h3>'; }
    const owned = (it.k === 'perk' && S.rbp[it.id]) || (it.k === 'trail' && S.own.trail[it.v]) || (it.k === 'title' && S.own.title[it.v]);
    h += `<div class="row"><div class="tx"><b>${esc(it.n)}</b><small>${esc(it.t)}</small></div>${owned ? '<button class="dis">✅ 보유</button>' : `<button class="rb" data-rb="${it.id}">R$ ${it.rb}</button>`}</div>`;
  }
  return h;
}
function rbBuy(id) {
  const it = RBSHOP.find(x => x.id === id);
  if (!it) return;
  if (!inFrame) { toast('사블록스에서만 살 수 있어요'); return; }
  if (!RBADMIN && RB < it.rb) { errSfx(); toast('로벅스가 부족해요'); return; }
  const rq = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  rbPend[rq] = { it, t: setTimeout(() => { delete rbPend[rq]; toast('응답이 없어요. 다시 해 봐요'); }, 12000) };
  try { parent.postMessage({ type: 'sablox-spend', game: 'toh', item: id, amount: it.rb, reqId: rq }, '*'); } catch (e) { toast('결제 실패'); }
}
function rbApply(it) {
  if (it.k === 'perk') S.rbp[it.id] = 1;
  else if (it.k === 'token') S.tokens += it.v;
  else if (it.k === 'coin') S.coins += it.v;
  else if (it.k === 'trail') { S.own.trail[it.v] = 1; S.trail = it.v; }
  else if (it.k === 'title') { S.own.title[it.v] = 1; S.title = it.v; setNameTag(); }
  bigJingle(); banner('💎 ' + it.n, '#c4b5fd', 2200, '구입 완료!');
  saveNow(); renderLobby();
}
function wireLobby() {
  const q = (sel, fn) => $('lbBody').querySelectorAll(sel).forEach(fn);
  q('[data-go]', b => { b.onclick = () => startRound(b.dataset.go); });
  q('[data-bg]', b => { b.onclick = () => { const g = STARTGEAR.find(x => x.id === b.dataset.bg); if (S.coins < g.price) { errSfx(); return toast('동전이 부족해요'); } S.coins -= g.price; S.own.startGear[g.id] = 1; jingle(); saveNow(); renderLobby(); }; });
  q('[data-eq]', b => { b.onclick = () => { const id = b.dataset.eq, i = S.equip.indexOf(id); if (i >= 0) S.equip.splice(i, 1); else if (S.equip.length < 3) S.equip.push(id); else toast('최대 3개까지!'); sfx(600, .05); saveNow(); renderLobby(); }; });
  q('[data-bt]', b => { b.onclick = () => { const t = TRMAP[b.dataset.bt]; if (S.coins < t.price) { errSfx(); return toast('동전이 부족해요'); } S.coins -= t.price; S.own.trail[t.id] = 1; S.trail = t.id; jingle(); saveNow(); renderLobby(); }; });
  q('[data-tr]', b => { b.onclick = () => { S.trail = b.dataset.tr; sfx(600, .05); saveNow(); renderLobby(); }; });
  q('[data-bti]', b => { b.onclick = () => { const t = TITLES.find(x => x.id === b.dataset.bti); if (S.coins < t.price) { errSfx(); return toast('동전이 부족해요'); } S.coins -= t.price; S.own.title[t.id] = 1; S.title = t.id; setNameTag(); jingle(); saveNow(); renderLobby(); }; });
  q('[data-ti]', b => { b.onclick = () => { S.title = b.dataset.ti; setNameTag(); sfx(600, .05); saveNow(); renderLobby(); }; });
  q('[data-up]', b => { b.onclick = () => { const u = UPGRADES.find(x => x.id === b.dataset.up), lv = upLv(u.id), c = upCost(u, lv); if (S.coins < c) { errSfx(); return toast('동전이 부족해요'); } S.coins -= c; S.upg[u.id] = lv + 1; jingle(); saveNow(); renderLobby(); }; });
  q('[data-mc]', b => { b.onclick = () => { const m = S.miss.list[+b.dataset.mc], d = MISSIONS.find(x => x.k === m.k); m.claimed = 1; S.coins += d.coin[m.tier]; addXp(30); jingle(); saveNow(); renderLobby(); }; });
  q('[data-rb]', b => { b.onclick = () => rbBuy(b.dataset.rb); });
  q('[data-set]', b => {
    b.onclick = () => {
      const k = b.dataset.set;
      if (k === 'sound') { soundOn = !soundOn; S.set.sound = soundOn ? 1 : 0; }
      else if (k === 'view') { S.set.view = S.set.view === 'fp' ? 'tp' : 'fp'; setFP(S.set.view === 'fp'); avatar.visible = true; }
      else if (k === 'sens') S.set.sens = S.set.sens >= 2 ? .5 : (S.set.sens >= 1.5 ? 2 : (S.set.sens >= 1 ? 1.5 : 1));
      saveNow(); renderLobby();
    };
  });
}

/* =====================================================================
   13. 메시지 (사블록스)
   ===================================================================== */
let booted = false;
window.addEventListener('message', e => {
  const d = e.data || {};
  if (inFrame && e.source !== parent) return;
  if (d.type === 'sablox-init') {
    user = d.user || null; RB = d.robux | 0; RBADMIN = !!(user && user.isAdmin);
    S = merge(d.save);
    if (d.avatar) applyAvatar(d.avatar);
    boot();
  } else if (d.type === 'sablox-avatar') applyAvatar(d.avatar);
  else if (d.type === 'sablox-robux') {
    RB = d.balance | 0; if (d.admin) RBADMIN = true;
    if ($('lobby').style.display !== 'none') { $('lbRb').textContent = '💎 R$ ' + (RBADMIN ? '∞' : fmtInt(RB)); if (lobbyTab === 'rb') renderLobby(); }
  } else if (d.type === 'sablox-flush') saveNow();
  else if (d.type === 'sablox-respawn') { if (MT.on && !P.dead) die('fall'); }
  else if (d.type === 'sablox-spend-result') {
    const p = rbPend[d.reqId];
    if (!p) return;
    clearTimeout(p.t); delete rbPend[d.reqId];
    if (!d.ok) return toast(d.error === 'not enough' ? '로벅스가 부족해요' : '결제 실패: ' + d.error);
    RB = d.balance | 0; if (d.admin) RBADMIN = true;
    rbApply(p.it);
  } else if (d.type === 'sablox-rank' && d.game === 'toh') {
    const rows = d.rows || [], el = $('rankBody');
    if (!el) return;
    el.innerHTML = rows.length ? rows.map((r, i) => `<div class="row"><div class="em">${['🥇', '🥈', '🥉'][i] || (i + 1)}</div><div class="tx"><b>${esc(r.name)}</b><small>🧗 최고 ${fmtInt(r.sec)}구간 · ⭐ Lv.${fmtInt(r.lvl)}</small></div><div style="font-weight:900;color:#fde047">🏆 ${fmtInt(r.wins)}</div></div>`).join('') : '<p style="text-align:center;opacity:.8">아직 기록이 없어요</p>';
  }
});

/* =====================================================================
   14. 메인 루프
   ===================================================================== */
let last = performance.now(), hudT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!W) { renderer.render(scene, camera); return; }
  if (MT.on) {
    const run = MT.state === 'run' && !P.dead;
    if (MT.state === 'run' || MT.state === 'count') updWorld(dt);
    if (run) {
      let rem = dt;
      while (rem > 0) { const s = Math.min(rem, 1 / 120); physStep(s); rem -= s; }
      checkKill();
    }
    if (MT.state !== 'pause' && MT.state !== 'pausec') updRound(dt);
    // 아바타 표시
    avatar.position.set(P.x, P.y, P.z);
    const sp = Math.hypot(P.vx, P.vz);
    if (sp > .5) avatar.rotation.y = lerpAng(avatar.rotation.y, Math.atan2(-P.vx, -P.vz), .25);
    animAvatar(dt, sp, !P.grounded, now / 1000);
    updTrail(dt, run && sp > 2);
    for (const b of MT.bots) { const p = botPos(b, MT.t); b.m.position.set(p.x + 1.2, p.y, p.z + 1.2); const q = botPos(b, MT.t + .3); b.m.rotation.y = Math.atan2(-(q.x - p.x), -(q.z - p.z)); animAvatar(dt, 8, false, now / 1000 + b.fin); }
    hudT -= dt; if (hudT <= 0) { hudT = .1; updHUD(); }
  } else {
    updWorld(dt);
    avatar.position.set(P.x, P.y, P.z);
    animAvatar(dt, 0, false, now / 1000);
  }
  updPart(dt);
  updCamera(dt);
  renderer.render(scene, camera);
}
function lerpAng(a, b, t) { return a + angDiff(a, b) * t; }

function boot() {
  if (booted) { toLobby(); return; }
  booted = true;
  soundOn = !!S.set.sound;
  setNameTag();
  updateMission();
  const t = today();
  if (S.daily !== t) {
    const y = new Date(Date.now() - 864e5), ys = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    S.streak = S.daily === ys ? S.streak + 1 : 1;
    S.daily = t;
    const b = 80 + Math.min(S.streak, 7) * 30;
    S.coins += b;
    setTimeout(() => banner('🎁 출석 ' + S.streak + '일째', '#fde047', 2600, '🪙 +' + b), 800);
  }
  if (S.set.view === 'fp') setFP(true);
  checkAch();
  toLobby();
  submitRank();
}
addEventListener('resize', resize);
addEventListener('pagehide', saveNow);
setInterval(() => { if (booted && performance.now() - lastSave > 20000) saveNow(); }, 5000);
if (window.__tohHook) window.__tohHook({ S: () => S, MT, P, cam, W: () => W, startRound, physStep, updWorld, checkKill, updRound, useGear, endRound, toLobby, renderLobby, setLobbyTab: t => { lobbyTab = t; }, genSection, buildTower, die, respawn });
// 단독 실행 (iframe 밖)
if (!inFrame) {
  try { const raw = localStorage.getItem('toh_save'); S = merge(raw ? JSON.parse(raw) : null); } catch (e) { S = defSave(); }
  setTimeout(boot, 50);
} else {
  try { parent.postMessage({ type: 'sablox-ready', game: 'toh' }, '*'); } catch (e) { /* 무시 */ }
  setTimeout(() => { if (!booted) { try { const raw = localStorage.getItem('toh_save'); if (raw) S = merge(JSON.parse(raw)); } catch (e) { /* 무시 */ } } }, 4000);
}
requestAnimationFrame(frame);
})();
