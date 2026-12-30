/* =====================================================================
   무지개 도전 탑 — FloxLand
   - 매 라운드 새로 만들어지는 탑을 시간 안에 꼭대기까지!
   - 체크포인트 없음 · 떨어지면 처음부터 (연습 모드는 구간마다 저장)
   - 구간 32종 · 탑 4종 + 훈련장 · 용암 추격 · 쉼터 제단 · 흐름 · 부적 · 펫 · 돌발 이벤트 · 도감 · 주간 도전
   - 장비 9종 · 변덕 5종 · 봇 경쟁 · 상점 · 미션 · 업적
   - 모험: 원정 20단계 · 무한 탑(유물) · 수호자 4종 · 특기 · 제작 공방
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
const { SECTIONS, SECTIPS, TOWERS, MEDALS, MEDALDEF, CHARMS, PETS, PETNEED, EVENTS, WEEKLY, MUTATORS, GEARS, TRAILS, TITLES, STARTGEAR, UPGRADES, MISSIONS, ACHS, RBSHOP } = D;
const { CHAPTERS, RELICS, GUARDIANS, SKILLS, MATS, ITEMS, BENCH, ADVACHS, ADVKEY } = D;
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
    own: { trail: { none: 1 }, title: { '': 1 }, startGear: {}, charm: {}, pet: {} },
    trail: 'none', title: '', equip: [], upg: {}, rbp: {}, tokens: 0,
    mode: 'normal', miss: null, ach: {}, daily: '', streak: 0, tut: 0,
    set: { sound: 1, quality: 1, view: 'tp', shake: 1, sens: 1, events: 1, split: 1, autocam: 1 },
    sec: {}, medal: {}, tbest: {}, charm: '', pet: '', petXp: {}, hist: [], week: null, deaths: {},
    st: { combo: 0, stars: 0, gems: 0, events: 0, dailyWins: 0, proWins: 0, easyWins: 0, trains: 0, portals: 0 },
    dly: { day: '', best: 0, done: 0 }, ghost: null, cards: {}, road: {}, adv: defAdv(), hb: hbDefault(),
    rush: { best: 0, high: 0, runs: 0, got: {}, day: '' }, rbDay: { day: '', got: {} }, sky: 'auto', skyOwn: {}, flowBest: 0, blessN: 0, chestN: 0
  };
}
let S = defSave();
let user = null, RB = 0, RBADMIN = false;
function merge(d) {
  const s = defSave();
  s.adv = normAdv(d && d.adv);
  if (d && typeof d === 'object' && d.v) {
    for (const k in s) if (k !== 'adv' && k !== 'hb' && d[k] !== undefined) s[k] = d[k];
    s.hb = hbNorm(d.hb);
    for (const k of ['upg', 'rbp', 'ach', 'set']) s[k] = Object.assign(defSave()[k], d[k] || {});
    const own = d.own || {};
    s.own = { charm: Object.assign({}, own.charm), pet: Object.assign({}, own.pet), trail: Object.assign({ none: 1 }, d.own && d.own.trail), title: Object.assign({ '': 1 }, d.own && d.own.title), startGear: Object.assign({}, d.own && d.own.startGear) };
    mergeExtra(s, d);
    mergePlus(s, d);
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
function mat(c) {
  if (!matCache[c]) { matCache[c] = new THREE.MeshLambertMaterial({ color: c }); matCache[c].userData.shared = 1; }
  return matCache[c];
}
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
  if (nameTag) { avatar.remove(nameTag); nameTag.material.map.dispose(); nameTag.material.dispose(); }
  nameTag = label((S.title ? S.title + ' ' : '') + (user && user.name || '나'), '#fff', .6);
  nameTag.position.y = 2.7;
  avatar.add(nameTag);
}
function animAvatar(dt, speed, air, t, g) {
  const limbs = g ? g.userData : avP;
  const sw = air ? 0 : Math.sin(t * 11) * clamp(speed / 8, 0, 1) * .9;
  limbs.legL.rotation.x = air ? -.5 : sw; limbs.legR.rotation.x = air ? .5 : -sw;
  limbs.armL.rotation.x = air ? -2.6 : -sw; limbs.armR.rotation.x = air ? -2.6 : sw;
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
  for (const b of W.phases) b.ghost.dispose();
  W.group.traverse(o => {
    if (o.geometry && o.geometry !== BOX && o.geometry !== SPH && o.geometry !== COIN && o.geometry !== SAWGEO) o.geometry.dispose();
    if (o.material && !o.material.userData.shared) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
  });
}
function buildTower(seed, cfg) {
  cfg = cfg || {};
  const count = cfg.secs == null ? SEC_COUNT : cfg.secs;
  clearWorld();
  const R = mulberry(seed);
  W = { blinks: [], lasers: [], crushers: [], rollers: [], winds: [], orbits: [], portals: [], gems: [], star: null, hzT: 0, group: new THREE.Group(), boxes: [], movers: [], spinners: [], pends: [], ladders: [], tiles: [], pickups: [], rests: [], secs: [], top: 0, seed };
  advWorldInit(W);
  scene.add(W.group);
  const c = { x: 0, y: 0, z: 0, h: 0 };
  addBox(0, -.5, 0, 3.4, .5, 3.4, 'solid', '#e2e8f0');
  W.rests.push({ x: 0, y: 0, z: 0, i: 0 });
  W.start = { x: 0, y: 0, z: 0 };
  const used = [];
  const poolFor = cfg.pool || (i => sectionPool(cfg.tower, i, count));
  let h = R.i(0, 3);
  for (let i = 0; i < count; i++) {
    let id, tries = 0;
    do { id = R.pick(poolFor(i)); tries++; } while (used.includes(id) && tries < 14);
    used.push(id);
    c.h = h; h = (h + 1) % 4;
    const from = W.boxes.length;
    const e = genSection(id, c, R, SECCOL[i % SECCOL.length]);
    scatterGems(from, R);
    advance(c, e.f, e.y);
    addBox(c.x, c.y - .5, c.z, 3.4, .5, 3.4, 'solid', i === count - 1 ? '#fde047' : '#f8fafc');
    const rs = { x: c.x, y: c.y, z: c.z, i: i + 1 };
    W.rests.push(rs);
    W.secs.push({ id, rest: rs, h: c.h });
    if (i < count - 1) addPickup(c.x + R.r(-1.6, 1.6), c.y + 1.3, c.z + R.r(-1.6, 1.6), R.pick(GEARS).id);
  }
  const last = W.rests[W.rests.length - 1];
  W.top = last.y;
  W.goal = { x: last.x, y: last.y, z: last.z };
  mesh(BOX, mat('#fef9c3'), .3, 3.4, .3, last.x, last.y + 1.7, last.z, W.group);
  mesh(BOX, basic('#ef4444'), 1.6, 1, .1, last.x + .9, last.y + 2.9, last.z, W.group);
  W.glow = mesh(SPH, basic('#fde047', .25), 2.4, 2.4, 2.4, last.x, last.y + 1.4, last.z, W.group);
  W.lavaMesh = mesh(BOX, basic('#f97316', .88), 500, .5, 500, 0, -60, 0, W.group);
  W.lavaY = -60;
  if (count > 1) placeStar(R);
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
  return genExtra(SECTIONS[id].id, c, R, col);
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
function gravMul() { return advGravMul() * (muHas('lowgrav') ? .5 : 1) * (P.gravT > 0 ? .45 : 1) * (evOn('moon') ? .6 : 1); }
function speedNow() { return 9 * advSpeedMul() * (1 + upLv('speed') * .03) * (muHas('fast') ? 1.5 : 1) * (P.speedT > 0 ? 1.6 : 1) * (evOn('wind') ? 1.3 : 1); }
function jumpV() { return 15 * advJumpMul() * (1 + upLv('jump') * .03 + petBonus('jump')); }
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
  const AD = window.SBXA && window.SBXA.on ? window.SBXA : null;
  const g = P.launchT > 0 ? P.launchG : 38 * gravMul();
  const [ix, iy] = inputVec();
  // 카메라 기준 이동 방향
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
  let mx = fx * iy + rx * ix, mz = fz * iy + rz * ix;
  const sp = speedNow() * (AD ? AD.mult() : 1);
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
  if (AD && AD.fly) { P.vy = AD.vy * 14; P.climb = false; }
  else if (lad && (P.jumpHeld || iy > .3)) { P.climb = true; P.vy = 5.8; }
  else if (lad && !P.grounded && P.vy < -2.5) P.vy = -2.5;
  else P.vy -= g * dt;
  if (S.charm === 'feather' && !(P.launchT > 0) && P.jumpHeld && !P.grounded && P.vy < -6) P.vy = -6;
  // 점프
  P.coyote -= dt; P.jbuf -= dt;
  if (P.grounded) { P.coyote = .1; P.airJ = (S.rbp.dj ? 1 : 0) + relicSum('air') + blessSum('air'); }
  if (P.jbuf > 0) {
    if (P.coyote > 0) { P.vy = jumpV(); P.coyote = 0; P.jbuf = 0; P.grounded = false; MT.jumps++; jumpSfx(); bumpMission('jumps', 1); }
    else if (P.airJ > 0 && !P.climb) { P.vy = jumpV() * .9; P.airJ--; P.jbuf = 0; MT.jumps++; jumpSfx(); bumpMission('jumps', 1); puff(P.x, P.y, P.z, '#fff', 6, 2); }
  }
  kitPhys(); jetPhys();
  // 컨베이어
  let ex = 0, ez = 0;
  if (P.ground && P.ground.kind === 'conv' && P.grounded) { ex = P.ground.cdir[0] * P.ground.cv; ez = P.ground.cdir[1] * P.ground.cv; }
  const wind = windAt(P.x, P.y, P.z);
  ex += wind[0]; ez += wind[1];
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
      else { if (P.vy < -9 && !wasG) { landSfx(); puff(P.x, P.y, P.z, '#fff', 4, 2); } P.vy = 0; P.launchT = 0; }
    } else { P.y = hit.y - hit.hy - PH - .001; P.vy = 0; }
  }
  if (P.grounded && P.ground && P.ground.kind !== 'tile' && P.ground.kind !== 'mover' && !P.ground.unsafe) P.safe = { x: P.x, y: P.y, z: P.z };
  if (!P.grounded) P.ground = null;
}
function moveX(dx) {
  if (!dx) return;
  P.x += dx;
  if (window.SBXA && window.SBXA.on && window.SBXA.noclip) return;
  const b = solidAt(P.x, P.y, P.z);
  if (!b) return;
  const top = b.y + b.hy;
  if (top - P.y <= .6 && P.vy <= 2 && !solidAt(P.x, top + .01, P.z)) { P.y = top; P.grounded = true; P.ground = b; return; }
  P.x = dx > 0 ? b.x - b.hx - PW - 1e-4 : b.x + b.hx + PW + 1e-4; P.vx = 0;
}
function moveZ(dz) {
  if (!dz) return;
  P.z += dz;
  if (window.SBXA && window.SBXA.on && window.SBXA.noclip) return;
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
  const hdt = evOn('freeze') ? 0 : dt * advHazMul();
  W.hzT += hdt;
  for (const b of W.movers) {
    const m = b.mv, o = Math.sin(tNow * m.sp + m.ph) * m.amp;
    const nx = m.ox + m.ax * o, nz = m.oz + m.az * o;
    const dx = nx - b.x, dz = nz - b.z;
    if (P.ground === b && !P.dead) { P.x += dx; P.z += dz; }
    b.x = nx; b.z = nz; b.mesh.position.x = nx; b.mesh.position.z = nz;
  }
  for (const s of W.spinners) { s.ang += s.w * hdt; s.g.rotation.y = s.ang; }
  for (const p of W.pends) {
    const o = Math.sin(W.hzT * p.sp * 1.6 + p.ph) * p.amp;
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
  updExtra(dt);
  updAdvSections(dt);
  updPlus(dt);
  updGems(dt);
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
  if (!sh && !why) why = extraKill() || bossHit() || (sawHit() ? 'saw' : checkerHit() ? 'boss' : '');
  if (why && useGuard()) why = '';
  if (!why && P.y < W.lavaY + .4) why = 'lava';
  if (!why && P.y < MT.fallY) why = 'fall';
  if (why && !netSave(why)) die(why);
}
function die(why) {
  if (window.SBXA && SBXA.god) return; // 관리자 무적
  if (P.dead) return;
  P.dead = true; P.deadT = 0; MT.falls++; S.falls++;
  dieSfx(); shake(.45); if (window.FL_HIT) FL_HIT();
  puff(P.x, P.y + 1, P.z, why === 'lava' ? '#f97316' : '#ef4444', 14, 5, .35);
  const msg = { kill: '🔴 빨간 블록!', spin: '🌀 회전 막대에 맞았어요!', pend: '🔨 철퇴에 맞았어요!', laser: '🚨 레이저!', crush: '🗜️ 납작해졌어요!', rock: '🪨 바위에 치였어요!', meteor: '☄️ 운석에 맞았어요!', fire: '♨️ 앗 뜨거!', saw: '🪚 톱날에 걸렸어요!', boss: '👹 수호자의 공격!', lava: '🌋 용암!', fall: '💥 떨어졌어요!' }[why];
  $('deathTxt').textContent = msg;
  noteDeath(why); noteSectionFall(); advOnDeath(); flowBreak(); markDeath(why);
  if (MT.fallsBy) MT.fallsBy[MT.lastRest] = (MT.fallsBy[MT.lastRest] || 0) + 1; KIT.dashT = KIT.hoverT = 0; P.launchT = 0;
  $('deathBox').style.display = 'flex';
  $('reviveBtn').style.display = canRevive() ? 'block' : 'none';
  avatar.visible = false;
}
function respawn(useSafe) {
  if (isRush()) return rushEnd();
  if (advOutOfLives()) return;
  P.dead = false; $('deathBox').style.display = 'none';
  avatar.visible = !cam.fp;
  clearAttacks(); clearChecker(); KIT.hist.length = 0;
  let t = null, restart = false;
  if (useSafe && P.safe) { t = P.safe; S.tokens--; toast('🔁 되돌리기! 남은 토큰 ' + S.tokens); }
  else if (MT.cp) { t = MT.cp; MT.cp = null; toast('🚩 체크포인트에서 다시!'); }
  else if (keepRest()) t = W.rests[MT.lastRest];
  else { t = W.start; restart = true; }
  P.x = t.x; P.y = t.y + .05; P.z = t.z; P.vx = P.vy = P.vz = 0; P.grounded = false;
  P.shield = 1.2; avP.shield.visible = true;
  if (restart) { MT.secDone = 0; MT.lastRest = 0; resetPickups(); }
  MT.secStart = MT.clock;
  MT.fallY = (useSafe ? t.y : (keepRest() ? W.rests[MT.lastRest].y : t.y)) - 22;
  if (useSafe) MT.fallY = Math.min(MT.fallY, t.y - 22);
}
function resetPickups() {
  resetAdvSections();
  /* 맨손 등반 카드 · 장비 금지 시험에서는 다시 생기지 않아요 */
  const none = cardOn('nogear') || !!(MT.adv && MT.adv.noGear);
  for (const k of W.pickups) { k.taken = none; k.mesh.visible = !none; k.warn = 0; }
}
const canRevive = () => !isAdv() && !isRush() && S.tokens > 0 && !!P.safe && !cardOn('nosave');
$('reviveBtn').onclick = () => { if (P.dead && canRevive()) respawn(true); };

function useGear(i) {
  if (hbGearBlocked()) return;
  if (!MT.on || P.dead || MT.state !== 'run') return;
  const id = MT.gear[i];
  if (!id) return;
  if (id === 'check' && cardOn('nosave')) { errSfx(); toast('🚫 배수의 진: 체크포인트를 쓸 수 없어요'); return; }
  if (id === 'check' && isRush()) { errSfx(); toast('🌋 추격 중에는 체크포인트를 쓸 수 없어요'); return; }
  const ext = 1 + upLv('gear') * .1 + petBonus('gear');
  if (id === 'speed') P.speedT = 12 * ext;
  else if (id === 'grav') P.gravT = 14 * ext;
  else if (id === 'check') { MT.cp = { x: P.x, y: P.y, z: P.z }; puff(P.x, P.y, P.z, '#4ade80', 10, 3); }
  else if (id === 'trowel') { clearTrowel(); P.trowel = addBox(P.x, P.y - .2, P.z, 1.6, .2, 1.6, 'tile', '#fb923c'); P.trowel.state = 3; P.trowelT = 7 * ext; P.y += .02; }
  else if (id === 'shield') { P.shield = 6 * ext; }
  else if (id === 'rocket') { P.vy = 32; P.grounded = false; puff(P.x, P.y, P.z, '#f472b6', 12, 4); }
  else GEARFX[id](ext);
  MT.gear.splice(i, 1);
  MT.gearsUsed++; S.gearUsed++; bumpMission('gears', 1); bumpWeek('gears', 1);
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
  el.style.display = MT.gear.length ? 'flex' : 'none';
  el.querySelectorAll('button').forEach(b => {
    b.addEventListener('pointerdown', e => { e.stopPropagation(); useGear(+b.dataset.g); });
  });
}

/* =====================================================================
   10. 라운드 흐름 · 봇
   ===================================================================== */
const BOTN = ['번개', '토끼', '곰돌이', '쿠키', '호랑이', '펭귄', '별똥별', '다람쥐', '구름', '라이언'];
function mkBots(n) {
  const arr = [], names = BOTN.slice().sort(() => Math.random() - .5);
  for (let i = 0; i < (n == null ? 5 : n); i++) {
    const tint = pick(['#ef4444', '#22c55e', '#eab308', '#ec4899', '#06b6d4', '#a855f7']);
    const m = mkAvatar(.9, tint); m.userData.shield.visible = false;
    const tag = label(names[i], '#fff', .5); tag.position.y = 2.6; m.add(tag);
    const dnf = Math.random() < .35;
    const a = i / 5 * Math.PI * 2 + .7;
    m.traverse(o => { if (o.material && !o.isSprite && o !== m.userData.shield) o.material.transparent = true; });
    arr.push({ name: names[i], m, tag, ox: Math.cos(a) * 2.1, oz: Math.sin(a) * 2.1, fin: dnf ? 0 : rnd(150, 400), pace: rnd(.75, 1.3), prog: 0, done: false, dnf });
  }
  return arr;
}
function clearBots() {
  for (const b of MT.bots) {
    scene.remove(b.m);
    b.m.traverse(o => { if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
  }
  MT.bots = [];
}
function botPos(b, t) {
  // 진행도를 0~SEC_COUNT 구간 위에서 보간
  const total = W.rests.length - 1;
  const pr = b.done || (b.fin && t >= b.fin) ? total : clamp((t / (b.fin || MT.limit)) * total * (b.fin ? 1 : .55 * b.pace), 0, b.fin ? total : total * .8);
  b.prog = pr;
  const i = Math.min(total - 1, Math.floor(pr)), f = pr - i;
  const a = W.rests[i], c = W.rests[i + 1];
  const hop = Math.abs(Math.sin(t * 6 + b.fin)) * .6;
  return { x: lerp(a.x, c.x, f), y: lerp(a.y, c.y, f) + hop, z: lerp(a.z, c.z, f) };
}

/* 경쟁자는 옆으로 흩어지고, 가까이 있으면 흐려져서 발판을 가리지 않아요 */
function updBot(b, dt, now) {
  const p = botPos(b, MT.t), q = botPos(b, MT.t + .3);
  b.m.position.set(p.x + b.ox, p.y, p.z + b.oz);
  const moving = MT.state === 'run' && Math.hypot(q.x - p.x, q.z - p.z) > .01;
  if (moving) b.m.rotation.y = Math.atan2(-(q.x - p.x), -(q.z - p.z));
  animAvatar(dt, moving ? 8 : 0, false, now / 1000 + b.fin, b.m);
  const d = Math.hypot(b.m.position.x - P.x, b.m.position.z - P.z);
  const op = clamp((d - 1) / 6, .22, .85);
  b.tag.visible = d > 6;
  if (Math.abs(op - (b.op || 0)) < .04) return;
  b.op = op;
  b.m.traverse(o => { if (o.material && !o.isSprite && o !== b.m.userData.shield) o.material.opacity = op; });
}
function startRound(mode, trainId) {
  const tw = towerOf(mode);
  if (tw && S.lvl < tw.lvl) { errSfx(); toast(`⭐ Lv.${tw.lvl}부터 도전할 수 있어요`); return false; }
  const adv = advPrepare(mode, trainId);
  if (adv === false) return false;
  advCleanup();
  MT.mode = mode; MT.trainId = trainId; MT.adv = adv;
  MT.mu = adv ? adv.mu : tw ? rollMutators(mode, tw.mu) : [];
  if (adv) advBuild(adv); else buildTower(towerSeed(mode), towerCfg(mode, trainId));
  scene.fog.near = muHas('fog') ? 6 : 80; scene.fog.far = muHas('fog') ? 55 : 260;
  MT.limit = roundLimit(mode);
  MT.t = 0; MT.secDone = 0; MT.falls = 0; MT.cp = null; MT.gearsUsed = 0; MT.jumps = 0; MT.coins = 0; MT.lastRest = 0; MT.fallY = -22;
  resetRunState(); lockCards(mode);
  MT.gear = S.equip.slice(0, 3);
  if (S.rbp.chk2) { for (let i = 0; i < 2 && MT.gear.length < 3; i++) MT.gear.push('check'); }
  if (S.charm === 'clover' && MT.gear.length < 3) MT.gear.push(pick(GEARS).id);
  clearBots();
  if (tw) MT.bots = mkBots(tw.bots);
  MT.state = 'count'; MT.cnt = 3.2; MT.on = true;
  P.x = 0; P.y = .05; P.z = 0; P.vx = P.vy = P.vz = 0; P.dead = false; P.shield = 0; P.speedT = P.gravT = P.magT = P.jetT = 0; P.safe = null; P.ground = null;
  clearTrowel();
  avP.shield.visible = false; avatar.visible = !cam.fp;
  cam.yaw = 0; cam.camY = 0;
  S.rounds++; MT.statRounds = 1;
  $('lobby').style.display = 'none'; document.body.classList.remove('lobby'); $('hud').style.display = 'block'; $('deathBox').style.display = 'none';
  $('ovResult').classList.remove('on'); $('ovPause').classList.remove('on');
  $('muTxt').textContent = MT.mu.map(id => MUMAP[id].n).join('  ');
  $('timer').style.display = isPrac() ? 'none' : 'block';
  buildTicks(); showPet(); rollGoals(); startGhost(); placeVendor(); applyCards(); updVendor(); advStart(); plusStart();
  renderGearBar(); resize(); updHUD();
  if (MT.mu.length) setTimeout(() => toast(MT.mu.map(id => MUMAP[id].n + ' — ' + MUMAP[id].d).join('<br>'), 3500), 600);
  bumpMission('rounds', 1);
  return true;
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
  if (!isPrac()) MT.t += dt;
  MT.clock += dt;
  S.playT += dt;
  if (P.dead) { P.deadT += dt; if (P.deadT > (canRevive() ? 3 : 1.4)) respawn(false); return; }
  updEvents(dt); updGhost(dt); updVendor(); checkGoals(); updKit(dt); updBoss(dt); hbTick(dt); fxTick(); plusTick(dt); rushTick(dt);
  if (MT.state !== 'run') return;
  // 구간 통과
  for (let i = MT.lastRest + 1; i < W.rests.length; i++) {
    const r = W.rests[i];
    if (P.grounded && Math.abs(P.x - r.x) < 3.4 && Math.abs(P.z - r.z) < 3.4 && Math.abs(P.y - r.y) < .3) {
      MT.lastRest = i;
      if (i > MT.secDone) { MT.secDone = i; if (i > MT.paid) { MT.paid = i; secClear(i); } }
    }
  }
  if (!isPrac() && !isRush() && MT.t >= MT.limit) return endRound(false);
  if (!BOSS && MT.secDone >= secN()) return MT.adv && MT.adv.floor ? floorClear() : endRound(true);
  // 장비 타이머
  P.speedT = Math.max(0, P.speedT - dt); P.gravT = Math.max(0, P.gravT - dt);
  if (P.shield > 0) { P.shield -= dt; avP.shield.visible = P.shield > 0; if (P.shield <= 0) avP.shield.visible = false; }
  if (P.trowelT > 0) { P.trowelT -= dt; if (P.trowelT <= 0) clearTrowel(); }
  // 봇 완주 알림
  for (const b of MT.bots) if (!b.done && b.fin && MT.t >= b.fin) { b.done = true; MT.botFin = (MT.botFin || 0) + 1; feed('🏁 ' + b.name + ' 꼭대기 도착!', '#fde047'); }
}
function secClear(i) {
  const train = MT.mode === 'train';
  S.secsTotal++; bumpMission('secs', 1); bumpWeek('secs', 1);
  const rec = recordSection(i);
  const c = Math.floor(20 * i * coinMul() * secBonus(rec) * cardMul() * (train ? .25 : 1) * (1 + blessSum('coin') + blessSum('risk')));
  MT.coins += c; S.coins += c; addXp(Math.floor((8 + i * 2) * (train ? .3 : 1) * (1 + petBonus('xp'))));
  if (!train && !isAdv() && !isRush() && MT.mode !== 'easy') S.bestSec = Math.max(S.bestSec, Math.min(i, SEC_COUNT));
  feedPet(1); sectionDrop(); hbSection(i, rec); flowPay(); noteSplit(i, rec);
  if (rec && rec.time <= 15) MT.quick = 1;
  jingle();
  banner(i >= secN() ? '🏆 꼭대기!' : `✅ ${i}구간 통과`, '#4ade80', 1300, '🪙 +' + fmtInt(c) + splitText(rec));
  checkAch();
}
function endRound(win) {
  if (isAdv()) { clearEvent(); return advEnd(win); }
  if (isRush()) { clearEvent(); checkGoals(); return rushEnd(); }
  MT.state = 'end'; MT.on = false;
  clearEvent(); checkGoals(); $('vendBox').style.display = 'none';
  const mode = MT.mode, prac = isPrac(), tw = towerOf(mode);
  let place = 1 + MT.bots.filter(b => b.fin && b.fin < MT.t).length;
  if (!win) place = 0;
  /* 한 구간도 못 오르고 그만두면 경험치가 없어요 (반복 포기 방지) */
  let coins = 0, xp = MT.secDone || win ? 20 + MT.secDone * 6 : 0;
  if (mode === 'train') xp = win ? 15 : 0;
  if (win) {
    if (mode !== 'easy' && mode !== 'train') { S.wins++; bumpMission('wins', 1); bumpWeek('wins', 1); }
    if (!prac && mode !== 'easy' && MT.t < 180) S.fastWin = 1;
    if (mode === 'challenge' && (!S.bestTime || MT.t < S.bestTime)) S.bestTime = MT.t;
    if (!prac) { coins = Math.floor((300 + (6 - place) * 40) * coinMul() * tw.mul * cardMul()); xp += Math.floor(100 * tw.mul); }
    else coins = Math.floor((mode === 'train' ? 25 : 60) * coinMul());
    if (mode === 'challenge') dailyRobux('tower', 3);
    bigJingle();
    fxCeremony();
  } else dieSfx();
  if (mode === 'practice') { coins = Math.floor(coins * .4); xp = Math.floor(xp * .5); }
  const extra = settleRun(win, place);
  if (saveGhost(win)) extra.push(['👻 유령 기록 갱신', fmtClock(S.ghost.t)]);
  S.coins += coins; addXp(xp);
  const total = coins + MT.coins;
  $('kitBox').style.display = 'none';
  checkAch(); updateMission(); saveNow(); submitRank();
  const rows = [
    ['🧗 통과한 구간', MT.secDone + ' / ' + secN()],
    ['⏱️ 걸린 시간', prac ? fmtClock(MT.clock) : fmtClock(MT.t)],
    ['💥 떨어진 횟수', MT.falls],
    ['🎒 쓴 장비', MT.gearsUsed],
    ['🪙 번 동전', '+' + fmtInt(total)],
    ['⭐ 경험치', '+' + xp]
  ].concat(extra);
  if (win && !prac) rows.splice(1, 0, ['🏅 순위', place + '등 (' + (MT.bots.length + 1) + '명 중)']);
  $('resT').innerHTML = win ? '🏆 꼭대기 도착!' : '⏰ 시간 끝!';
  $('resBody').innerHTML = rows.map(r => `<div class="row"><div class="tx"><b>${r[0]}</b></div><div style="font-weight:900">${r[1]}</div></div>`).join('') + '<button class="btn g" id="resAgain">🔁 다시 하기</button><button class="btn" id="resLobby">🏠 로비로</button>';
  $('ovResult').classList.add('on');
  $('resAgain').onclick = () => startRound(MT.mode, MT.trainId);
  $('resLobby').onclick = () => toLobby();
  afterRound();
}
function openPause() {
  if (MT.state !== 'run' && MT.state !== 'count') return;
  MT.state = MT.state === 'run' ? 'pause' : 'pausec';
  resetInput();
  $('pauseBody').innerHTML = `<button class="btn g" id="pResume">▶️ 계속하기</button><button class="btn" id="pSound">${soundOn ? '🔊' : '🔇'} 소리</button><button class="btn" id="pQuit">🏠 포기하고 로비로</button>` + pauseMapHtml();
  wirePauseMap();
  $('ovPause').classList.add('on');
  $('pResume').onclick = closePause;
  $('pSound').onclick = () => { soundOn = !soundOn; S.set.sound = soundOn ? 1 : 0; openPause2(); };
  $('pQuit').onclick = () => { $('ovPause').classList.remove('on'); MT.state = 'run'; endRound(false); $('ovResult').classList.remove('on'); toLobby(); };
}
function openPause2() { $('pSound').textContent = (soundOn ? '🔊' : '🔇') + ' 소리'; }
function closePause() { $('ovPause').classList.remove('on'); resetInput(); MT.state = MT.state === 'pause' ? 'run' : 'count'; }
$('pauseBtn').onclick = openPause;
$('viewBtn').onclick = () => setFP(!cam.fp);

function updHUD() {
  $('timer').textContent = fmtClock(MT.limit - MT.t);
  $('timer').classList.toggle('low', MT.limit - MT.t < 30 && !isPrac());
  $('secTxt').textContent = `🧗 ${MT.secDone} / ${secN()}구간` + curSecText();
  if (isRush()) {
    $('timer').textContent = '🌋 ' + lavaGap() + 'm';
    $('timer').classList.toggle('low', lavaGap() < 8);
  }
  const h = clamp((P.y - 0) / Math.max(1, W.top), 0, 1);
  $('hbF').style.height = (h * 100) + '%';
  $('coinChip').textContent = '🪙 ' + fmtInt(S.coins);
  const tm = [];
  if (P.speedT > 0) tm.push('⚡' + Math.ceil(P.speedT));
  if (P.gravT > 0) tm.push('🌙' + Math.ceil(P.gravT));
  if (P.shield > 1.2 || (P.shield > 0 && MT.state === 'run')) tm.push('🛡️' + Math.ceil(P.shield));
  if (P.trowelT > 0) tm.push('🧱' + Math.ceil(P.trowelT));
  if (P.magT > 0) tm.push('🧲' + Math.ceil(P.magT));
  if (P.jetT > 0) tm.push('🛩️' + Math.ceil(P.jetT));
  if (MT.cp) tm.push('🚩');
  const gt = $('gearTimers'); gt.style.display = tm.length ? 'block' : 'none'; gt.textContent = tm.join(' ');
  updTicks(); updCompass();
  if (isAdv()) return updAdvHud();
  // 순위표
  const me = { n: user && user.name || '나', s: MT.secDone + (P.y / Math.max(1, W.top)) * .01, me: 1 };
  const list = MT.bots.map(b => ({ n: b.name, s: b.prog })); list.push(me);
  list.sort((a, b) => b.s - a.s);
  /* 경쟁자가 없으면 순위표를 비워요 */
  $('rankList').innerHTML = !MT.bots.length ? '' : list.slice(0, 6).map((r, i) => `<div class="${r.me ? 'me' : ''}"><span>${i + 1}. ${esc(r.n)}</span><span>${Math.floor(r.s)}</span></div>`).join('');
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
  const val = Object.assign({ wins: S.wins, bestSec: S.bestSec, falls: S.falls, fastWin: S.fastWin, gearUsed: S.gearUsed, lvl: S.lvl }, achExtra());
  for (const a of ACHS) {
    const c = a.coin || 150;
    if (!S.ach[a.id] && (val[a.k] || 0) >= a.v) { S.ach[a.id] = 1; S.coins += c; toast('🏅 업적: ' + a.n + ' (+🪙' + c + ')'); bigJingle(); }
  }
}

/* =====================================================================
   12. 로비
   ===================================================================== */
let lobbyTab = 'play';
const TABS = [['play', '🎮 플레이'], ['tower', '🗼 탑'], ['adv', '🧭 모험'], ['hub', '🏟️ 광장'], ['craft', '🔧 공방'], ['pet', '🐾 동료'], ['codex', '📖 도감'], ['log', '📊 기록·보상'], ['shop', '🛒 상점'], ['upg', '💪 강화'], ['miss', '📋 미션'], ['ach', '🏅 업적'], ['rank', '🏆 순위'], ['rb', '💎 ♦'], ['set', '⚙️ 설정']];
function toLobby() {
  MT.on = false; MT.state = 'idle'; window.SBXIB_HOLD = false; resetInput(); resetFlow(); MT.bless = []; TUT.on = false; tutRender(); advCleanup(); $('kitChip').style.display = 'none'; clearBots(); clearEvent(); removeGhost(); vend = null; $('vendBox').style.display = 'none'; $('splitTxt').textContent = '';
  $('hud').style.display = 'none'; $('deathBox').style.display = 'none'; $('ovResult').classList.remove('on');
  scene.fog.near = 80; scene.fog.far = 260;
  buildTower(Math.floor(Math.random() * 1e9));
  addEdges(); applySky('challenge'); aimAt(0, true); AIM.on = false;
  P.x = W.start.x; P.y = W.start.y; P.z = W.start.z + 1; P.vy = 0; P.dead = false;
  avatar.visible = true; avP.shield.visible = false; avatar.position.set(P.x, P.y, P.z); avatar.rotation.y = 0;
  $('lobby').style.display = 'block'; document.body.classList.add('lobby');
  showPet(); renderLobby(); resize(); saveNow();
}
function renderLobby() {
  $('lbCoins').textContent = '🪙 ' + fmtInt(S.coins);
  $('lbLvl').innerHTML = `⭐ Lv.${S.lvl} <span class="pbar" style="display:inline-block;width:60px;vertical-align:middle;margin:0 0 0 4px"><b style="width:${Math.floor(S.xp / xpNeed(S.lvl) * 100)}%"></b></span>`;
  $('lbRb').textContent = '💎 ♦ ' + (RBADMIN ? '∞' : fmtInt(RB));
  renderTabs();
  const body = $('lbBody');
  body.innerHTML = ({ hub: lobbyHub, adv: lobbyAdv, craft: lobbyCraft, tower: lobbyTower, pet: lobbyPet, codex: lobbyCodex, log: lobbyLog, play: lobbyPlay, shop: lobbyShop, upg: lobbyUpg, miss: lobbyMiss, ach: lobbyAch, rank: lobbyRank, rb: lobbyRb, set: lobbySet }[lobbyTab])();
  wireLobby();
}
function lobbyPlay() {
  const best = S.bestTime ? fmtClock(S.bestTime) : '-';
  return `<div class="stats"><span>🏆 우승 ${fmtInt(S.wins)}회</span><span>🧗 최고 ${S.bestSec}/${SEC_COUNT}구간</span><span>⏱️ 최고기록 ${best}</span><span>💥 추락 ${fmtInt(S.falls)}</span></div>
  <button class="bigbtn" data-go="challenge">🗼 도전! (제한시간 ${fmtClock(roundLimit('challenge'))})</button>
  <button class="bigbtn b" data-go="practice">🎓 연습 모드 (구간마다 저장·시간 없음)</button>
  ${playExtraHtml()}
  <h3>🎒 시작 장비 (${S.equip.length}/3)</h3>
  ${STARTGEAR.map(g => { const G = GMAP[g.id], own = S.own.startGear[g.id], on = S.equip.includes(g.id); return `<div class="row"><div class="em">${G.em}</div><div class="tx"><b>${G.n}</b><small>${G.d}</small></div>${own ? `<button class="${on ? 'eq' : ''}" data-eq="${g.id}">${on ? '장착중' : '장착'}</button>` : `<button data-bg="${g.id}">🪙 ${fmtInt(g.price)}</button>`}</div>`; }).join('')}
  <h3>📖 도움말</h3><p style="font-size:12px;opacity:.85;line-height:1.5">매번 새로 만들어지는 탑을 시간 안에 꼭대기까지! 빨간 블록·회전 막대·철퇴는 닿으면 처음부터예요. 장비(1·2·3)를 주워 써요. 탑의 동전과 숨은 별을 모으고, 중간 쉼터의 자판기에서 장비를 살 수 있어요. 🗼 탑 탭에서 다른 탑과 훈련장을 골라 보세요. 조작: WASD 이동 · 스페이스 점프 · 마우스 드래그 시점 · V 1인칭.</p>`;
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
  return h + ownedRoadTitles() + skyHtml();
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
  return h + '<p style="font-size:12px;opacity:.7">미션은 매일 새로 바뀌어요.</p>' + weeklyHtml();
}
function lobbyAch() {
  return ACHS.map(a => `<div class="row"><div class="em">${S.ach[a.id] ? '🏅' : '🔒'}</div><div class="tx"><b>${a.n}</b><small>${a.d} · 🪙 ${a.coin || 150}</small></div>${S.ach[a.id] ? '<button class="dis">달성</button>' : ''}</div>`).join('');
}
function lobbyRank() { return '<div id="rankBody"><p style="text-align:center;opacity:.8">불러오는 중...</p></div>'; }
function reqRank() { if (inFrame) try { parent.postMessage({ type: 'sablox-rank-request', game: 'toh' }, '*'); } catch (e) { /* 무시 */ } else $('rankBody').innerHTML = '<p style="text-align:center">플록스랜드에서 볼 수 있어요</p>'; }
function lobbySet() {
  return `<div class="row"><div class="tx"><b>🔊 소리</b></div><button data-set="sound">${soundOn ? '켜짐' : '꺼짐'}</button></div>
  <div class="row"><div class="tx"><b>👁️ 기본 시점</b></div><button data-set="view">${S.set.view === 'fp' ? '1인칭' : '3인칭'}</button></div>
  <div class="row"><div class="tx"><b>🖱️ 시점 민감도</b></div><button data-set="sens">${S.set.sens}x</button></div>
  <div class="row"><div class="tx"><b>🎲 돌발 이벤트</b><small>도전하는 탑에서만 일어나요</small></div><button data-set="events">${S.set.events ? '켜짐' : '꺼짐'}</button></div>
  <div class="row"><div class="tx"><b>📳 화면 흔들림</b></div><button data-set="shake">${S.set.shake ? '켜짐' : '꺼짐'}</button></div>
  <div class="row"><div class="tx"><b>⏱️ 구간 기록 표시</b></div><button data-set="split">${S.set.split ? '켜짐' : '꺼짐'}</button></div>
  <div class="row"><div class="tx"><b>🎥 자동 시점</b><small>쉼터에 닿으면 다음 구간 쪽을 바라봐요</small></div><button data-set="autocam">${S.set.autocam ? '켜짐' : '꺼짐'}</button></div>
  <div class="row"><div class="tx"><b>🖼️ 화질</b><small>느린 기기는 낮음으로 (구름·테두리 끄기)</small></div><button data-set="quality">${S.set.quality ? '높음' : '낮음'}</button></div>`;
}
const rbPend = {};
function lobbyRb() {
  let h = `<div class="stats"><span>💎 내 루비: <b>♦ ${RBADMIN ? '∞ (관리자)' : fmtInt(RB)}</b></span><span>🔁 되돌리기 토큰 ${S.tokens}개</span></div>`;
  let grp = '';
  for (const it of RBSHOP) {
    if (it.g !== grp) { grp = it.g; h += '<h3>' + grp + '</h3>'; }
    const owned = (it.k === 'perk' && S.rbp[it.id]) || (it.k === 'trail' && S.own.trail[it.v]) || (it.k === 'title' && S.own.title[it.v]);
    h += `<div class="row"><div class="tx"><b>${esc(it.n)}</b><small>${esc(it.t)}</small></div>${owned ? '<button class="dis">✅ 보유</button>' : `<button class="rb" data-rb="${it.id}">♦ ${it.rb}</button>`}</div>`;
  }
  return h;
}
function rbBuy(id) {
  const it = RBSHOP.find(x => x.id === id);
  if (!it) return;
  if (!inFrame) { toast('플록스랜드에서만 살 수 있어요'); return; }
  if (!RBADMIN && !window.__sbxGrant && RB < it.rb) { errSfx(); toast('루비가 부족해요'); return; }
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
  wireExtra(q);
  wireAdv(q);
  wireHub(q);
  wireHubExtra(q);
  wirePlus(q);
  q('[data-rb]', b => { b.onclick = () => rbBuy(b.dataset.rb); });
  q('[data-set]', b => {
    b.onclick = () => {
      const k = b.dataset.set;
      if (k === 'sound') { soundOn = !soundOn; S.set.sound = soundOn ? 1 : 0; }
      else if (k === 'view') { S.set.view = S.set.view === 'fp' ? 'tp' : 'fp'; setFP(S.set.view === 'fp'); avatar.visible = true; }
      else if (k === 'sens') S.set.sens = S.set.sens >= 2 ? .5 : (S.set.sens >= 1.5 ? 2 : (S.set.sens >= 1 ? 1.5 : 1));
      else if (k === 'events' || k === 'split' || k === 'shake' || k === 'autocam') S.set[k] = S.set[k] ? 0 : 1;
      else if (k === 'quality') {
        S.set.quality = S.set.quality ? 0 : 1;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, S.set.quality ? 1.6 : 1));
        resize(); applySky('challenge');
      }
      saveNow(); renderLobby();
    };
  });
}

/* =====================================================================
   12-A. 탑 종류 (입문 · 기본 · 오늘 · 악몽 · 훈련장)
   ===================================================================== */
const towerOf = mode => TOWERS.find(t => t.id === mode) || null;
const isPrac = () => MT.mode === 'practice' || MT.mode === 'train';
const secN = () => W.secs.length;
const secIdx = sid => SECTIONS.findIndex(s => s.id === sid);
const poolOf = ids => ids.map(secIdx);
const POOL = {
  low: poolOf(['stairs', 'beams', 'lava', 'bounce', 'ladder', 'zigzag', 'portal', 'switch', 'updraft']),
  mid: poolOf(['movers', 'tiles', 'ice', 'conveyor', 'spinners', 'lava', 'bounce', 'beams', 'blink', 'laser', 'wind', 'roller', 'firejet', 'piston', 'keygate']),
  high: poolOf(['pendulum', 'poles', 'gauntlet', 'spinners', 'ice', 'conveyor', 'movers', 'tiles', 'crusher', 'orbit', 'laser', 'roller', 'firejet', 'piston', 'keygate'])
};
function sectionPool(tower, i, count) {
  if (tower === 'easy') return POOL.low;
  if (tower === 'pro') return i < 2 ? POOL.mid : POOL.high;
  const r = i / count;
  return r < .375 ? POOL.low : r < .75 ? POOL.mid : POOL.high;
}
function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/* 오늘의 탑은 날짜로 씨앗을 정해서 누구에게나 같아요 */
const towerSeed = mode => mode === 'daily' ? hashStr('toh-daily-' + today()) : (Math.random() * 1e9) | 0;
function towerCfg(mode, trainId) {
  if (mode === 'train') { const k = Math.max(0, secIdx(trainId)); return { secs: 1, pool: () => [k] }; }
  if (mode === 'lava') return { secs: RUSH.secs };
  const tw = towerOf(mode);
  return { secs: tw ? tw.secs : SEC_COUNT, tower: mode };
}
function rollMutators(mode, n) {
  if (!n) return [];
  if (n < 0) n = Math.random() < .5 ? 1 : (Math.random() < .5 ? 0 : 2);
  const R = mode === 'daily' ? mulberry(hashStr('toh-mu-' + today())) : null;
  const pool = MUTATORS.map(m => m.id), out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor((R ? R() : Math.random()) * pool.length), 1)[0]);
  return out;
}
function roundLimit(mode) {
  const tw = towerOf(mode);
  return (tw ? tw.time : BASE_TIME) + (S.rbp.time ? 120 : 0) + (S.charm === 'hourglass' ? 45 : 0) + petBonus('time');
}
function medalFor(mode, t) {
  const line = MEDALS[mode];
  if (!line) return -1;
  return line.findIndex(v => t <= v);
}

/* =====================================================================
   12-B. 추가 구간 8종
   ===================================================================== */
function genExtra(sid, c, R, col) {
  let f = 3.4, y = 0;
  const [fx, fz] = DIRS[c.h], even = c.h % 2 === 0;
  const endRest = hf => { f += hf + 3.4 + 1.8; return { f, y }; };
  const corridor = len => { lbox(c, f + len / 2, 0, 0, len, 5.4, 'solid', col); return { f: f + len + 3.4, y: 0 }; };
  /* 진행 방향을 가로지르는 장식·장애물 (충돌 없는 모양) */
  const bar = (lf, top, wf, h, wr, m) => {
    const [x, z] = lpos(c, lf, 0);
    return { x, z, y: c.y + top, hx: (even ? wr : wf) / 2, hz: (even ? wf : wr) / 2, hy: h / 2, mesh: mesh(BOX, m, even ? wr : wf, h, even ? wf : wr, x, c.y + top, z, W.group) };
  };
  if (sid === 'zigzag') {
    let side = R.sign();
    for (let i = 0; i < 8; i++) {
      f += 3.4; y += .35; side = -side;
      lbox(c, f, y, side * 2.3, 2.6, 2.6, 'solid', col);
      if (i % 3 === 2) lbox(c, f, y + 1.3, side * 3.35, .5, .5, 'kill', null, null, 1.3);
    }
    return endRest(1.3);
  }
  if (sid === 'blink') {
    for (let i = 0; i < 7; i++) {
      f += 4.2; y += .35;
      const b = lbox(c, f, y, R.r(-1.4, 1.4), 3, 3, 'solid', i % 2 ? '#22d3ee' : '#e879f9');
      b.unsafe = true; b.base = i % 2 ? '#22d3ee' : '#e879f9'; b.ph = i % 2 ? 2 : 0;
      W.blinks.push(b);
    }
    return endRest(1.5);
  }
  if (sid === 'laser') {
    const end = corridor(24);
    for (let i = 0; i < 5; i++) {
      const o = bar(f + 4 + i * 4, .6, .18, .22, 5.4, basic('#f43f5e'));
      o.ph = i * .7 + R.r(0, .3); o.on = true;
      bar(f + 4 + i * 4, .02, .5, .04, 5.4, mat('#881337'));
      W.lasers.push(o);
    }
    return end;
  }
  if (sid === 'crusher') {
    const end = corridor(24);
    for (let i = 0; i < 4; i++) {
      const o = bar(f + 4.5 + i * 5, 5, 2.2, 1.6, 5.2, mat('#475569'));
      o.floor = c.y; o.ph = i * .9 + R.r(0, .4);
      bar(f + 4.5 + i * 5, .02, 2.2, .04, 5.2, mat('#fbbf24'));
      W.crushers.push(o);
    }
    return end;
  }
  if (sid === 'roller') {
    const end = corridor(26);
    for (let i = 0; i < 3; i++) {
      const ball = mesh(SPH, mat('#78716c'), .85, .85, .85, c.x, c.y + .85, c.z, W.group);
      mesh(BOX, mat('#44403c'), 2.04, .3, .3, 0, 0, 0, ball);
      W.rollers.push({ cx: c.x, cz: c.z, y: c.y + .85, fx, fz, f0: f + 1.5, len: 23, lr: R.r(-1.7, 1.7), sp: R.r(4.5, 6), off: i * 7.6 + R.r(0, 2), x: 0, z: 0, ball });
    }
    return end;
  }
  if (sid === 'wind') {
    for (let i = 0; i < 6; i++) {
      f += 5; y += .35;
      lbox(c, f, y, 0, 3.6, 3.6, 'solid', col);
      if (i % 2) {
        const [x, z] = lpos(c, f - 1.5, 0);
        const side = R.sign(), zone = { x, z, y: c.y + y, hx: even ? 4 : 3.4, hz: even ? 3.4 : 4, dx: -fz * side, dz: fx * side, force: 3.2, ph: R.r(0, 4), on: false, streaks: [] };
        for (let k = 0; k < 6; k++) zone.streaks.push({ m: mesh(BOX, basic('#e0f2fe', .7), even ? 1 : .1, .08, even ? .1 : 1, x, zone.y + .4 + k * .35, z, W.group), o: k / 6, off: R.r(-3, 3) });
        W.winds.push(zone);
      }
    }
    return endRest(1.8);
  }
  if (sid === 'orbit') {
    for (let i = 0; i < 3; i++) {
      f += 6.5; y += .45;
      const b = lbox(c, f, y, 0, 3, 3, 'mover', '#fb923c');
      const [ox, oz] = lpos(c, f, 0);
      b.orb = { ox, oz, r: 2.3, sp: R.r(.8, 1.15) * R.sign(), a: R.r(0, 6) };
      mesh(BOX, basic('#fef08a'), .35, .35, .35, ox, c.y + y + .3, oz, W.group);
      W.orbits.push(b);
      f += 6.5;
      if (i < 2) lbox(c, f, y, 0, 3, 3, 'solid', col);
    }
    return endRest(-1.5);
  }
  if (sid === 'portal') {
    for (let k = 0; k < 2; k++) {
      f += 4.8;
      lbox(c, f, y, 0, 6, 7, 'solid', col);
      const real = R.sign(), nf = f + 11, ny = y + 3.2;
      for (const side of [-1, 1]) {
        const [x, z] = lpos(c, f + 1.4, side * 2);
        const [tx, tz] = lpos(c, nf - 1.6, 0);
        const ring = mesh(BOX, basic(side === real ? '#22d3ee' : '#818cf8', .75), 1.5, 2.2, 1.5, x, c.y + y + 1.1, z, W.group);
        W.portals.push({ x, y: c.y + y, z, real: side === real, ring, t: R.r(0, 1), to: { x: tx, y: c.y + ny, z: tz }, back: { x: c.x, y: c.y, z: c.z } });
      }
      f = nf - 4.8; y = ny;
    }
    f += 4.8;
    lbox(c, f, y, 0, 6, 7, 'solid', col);
    return endRest(3);
  }
  return genAdvSection(sid, c, R, col);
}
function updExtra(dt) {
  const T = W.hzT;
  for (const b of W.blinks) {
    const p = (T + b.ph) % 4, on = p < 3;
    if (on && !b.active && !overlapBox(b, P.x, P.y, P.z)) { b.active = true; b.mesh.visible = true; }
    else if (!on && b.active) { b.active = false; b.mesh.visible = false; }
    if (b.active) b.mesh.material = mat(p > 2.3 && p < 3 ? '#f97316' : b.base);
  }
  for (const o of W.lasers) { o.on = (T + o.ph) % 3 < 1.6; o.mesh.visible = o.on; }
  for (const o of W.crushers) {
    const p = (T + o.ph) % 3.4;
    const lift = p < 1.7 ? 4.2 : p < 1.95 ? 4.2 * (1 - (p - 1.7) / .25) : p < 2.4 ? 0 : 4.2 * (p - 2.4);
    o.y = o.floor + o.hy + lift; o.mesh.position.y = o.y;
  }
  for (const r of W.rollers) {
    const along = r.f0 + r.len - ((T * r.sp + r.off) % r.len);
    r.x = r.cx + r.fx * along - r.fz * r.lr; r.z = r.cz + r.fz * along + r.fx * r.lr;
    r.ball.position.set(r.x, r.y, r.z);
    r.ball.rotation.x += dt * r.sp * r.fz; r.ball.rotation.z -= dt * r.sp * r.fx;
  }
  for (const w of W.winds) {
    w.on = (T + w.ph) % 4 < 2.2;
    for (const s of w.streaks) {
      s.m.visible = w.on;
      if (!w.on) continue;
      s.o = (s.o + dt * 1.2) % 1;
      const k = (s.o - .5) * 7;
      s.m.position.x = w.x + w.dx * k + Math.abs(w.dz) * s.off;
      s.m.position.z = w.z + w.dz * k + Math.abs(w.dx) * s.off;
    }
  }
  for (const b of W.orbits) {
    const o = b.orb;
    if (!evOn('freeze')) o.a += o.sp * dt;
    const nx = o.ox + Math.cos(o.a) * o.r, nz = o.oz + Math.sin(o.a) * o.r;
    if (P.ground === b && !P.dead) { P.x += nx - b.x; P.z += nz - b.z; }
    b.x = nx; b.z = nz; b.mesh.position.x = nx; b.mesh.position.z = nz;
  }
  updPortals(dt);
}
function updPortals(dt) {
  MT.warpT = Math.max(0, (MT.warpT || 0) - dt);
  for (const p of W.portals) {
    p.t += dt; p.ring.rotation.y += dt * 2;
    if (p.real && p.t > .6) { p.t = 0; puff(p.x, p.y + 2.4, p.z, '#fef9c3', 2, 1.2, .18); }
    if (!MT.on || P.dead || MT.warpT > 0) continue;
    if (Math.abs(P.x - p.x) > .9 || Math.abs(P.z - p.z) > .9 || P.y < p.y - .3 || P.y > p.y + 1.8) continue;
    const to = p.real ? p.to : p.back;
    P.x = to.x; P.y = to.y + .05; P.z = to.z; P.vx = P.vy = P.vz = 0; P.ground = null; P.grounded = false;
    cam.camY = P.y; MT.warpT = 1;
    if (p.real) { S.st.portals++; slide(400, 1200, .3, 'sine', .05); }
    else { errSfx(); toast('🌀 가짜 문! 처음으로 돌아왔어요'); }
    puff(P.x, P.y + 1, P.z, p.real ? '#22d3ee' : '#818cf8', 14, 4);
  }
}
function windAt(x, y, z) {
  for (const w of W.winds) if (w.on && Math.abs(x - w.x) < w.hx && Math.abs(z - w.z) < w.hz && y > w.y - 2 && y < w.y + 5) return [w.dx * w.force, w.dz * w.force];
  return [0, 0];
}
function hitsPlayer(o) {
  return Math.abs(P.x - o.x) < o.hx + PW - .05 && Math.abs(P.z - o.z) < o.hz + PW - .05 && P.y + PH > o.y - o.hy && P.y < o.y + o.hy;
}
function extraKill() {
  for (const o of W.lasers) if (o.on && hitsPlayer(o)) return 'laser';
  for (const o of W.jets) if (o.on && hitsPlayer(o)) return 'fire';
  for (const o of W.crushers) if (hitsPlayer(o)) return 'crush';
  for (const r of W.rollers) {
    const cy = clamp(r.y, P.y, P.y + PH), dx = P.x - r.x, dy = cy - r.y, dz = P.z - r.z;
    if (dx * dx + dy * dy + dz * dz < 1.05) return 'rock';
  }
  return meteorHit() ? 'meteor' : '';
}

/* =====================================================================
   12-C. 탑 동전 · 숨은 별
   ===================================================================== */
const COIN = new THREE.CylinderGeometry(.38, .38, .12, 12);
COIN.rotateX(Math.PI / 2);
const coinMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
coinMat.userData.shared = 1;
function addGem(x, y, z, star) {
  const m = mesh(COIN, coinMat, 1, 1, 1, x, y, z, W.group);
  if (star) { m.scale.set(1.8, 1.8, 2.4); mesh(BOX, basic('#fff7ae', .45), .9, .9, .5, 0, 0, 0, m).rotation.z = Math.PI / 4; }
  const g = { x, y, z, m, star: !!star, taken: false };
  W.gems.push(g);
  return g;
}
/* 이번 구간에서 새로 생긴 발판 위에 동전을 뿌려요 */
function scatterGems(from, R) {
  const spots = W.boxes.slice(from).filter(b => b.kind === 'solid' || b.kind === 'ice' || b.kind === 'conv');
  let n = Math.min(4, spots.length);
  while (n-- > 0) {
    const b = spots.splice(R.i(0, spots.length - 1), 1)[0];
    if (b.hx > 4 || b.hz > 4) for (let k = -1; k <= 1; k++) addGem(b.x + (b.hx > b.hz ? k * 3 : 0), b.y + b.hy + 1.1, b.z + (b.hx > b.hz ? 0 : k * 3));
    else addGem(b.x, b.y + b.hy + 1.1, b.z);
  }
}
/* 쉼터 옆으로 살짝 벗어난 비밀 발판에 별 하나 */
function placeStar(R) {
  const k = R.i(1, W.rests.length - 2), r = W.rests[k], next = W.rests[k + 1], prev = W.rests[k - 1];
  const candidates = DIRS.map(d => ({ x: r.x + d[0] * 8.2, z: r.z + d[1] * 8.2, d }));
  const far = p => Math.min(Math.hypot(p.x - next.x, p.z - next.z), Math.hypot(p.x - prev.x, p.z - prev.z));
  candidates.sort((a, b) => far(b) - far(a));
  const c = candidates[0];
  addBox(c.x, r.y + .2, c.z, 1.1, .25, 1.1, 'solid', '#fde68a', { unsafe: true });
  W.star = addGem(c.x, r.y + 1.7, c.z, true);
}
function collectGem(g) {
  if (g.taken) return;
  g.taken = true; g.m.visible = false;
  if (g.star) {
    const c = Math.floor((MT.mode === 'train' ? 30 : 120) * coinMul());
    S.st.stars++; MT.stars++; MT.coins += c; S.coins += c; bumpWeek('stars', 1);
    banner('⭐ 숨은 별!', '#fde047', 1500, '🪙 +' + fmtInt(c)); bigJingle();
    checkAch();
  } else {
    const c = Math.max(1, Math.round(2 * coinMul()));
    S.st.gems++; MT.gems++; MT.coins += c; S.coins += c; bumpWeek('gems', 1);
    sfx(1200 + (MT.gems % 6) * 90, .07, 'triangle', .04);
  }
  puff(g.x, g.y, g.z, '#fde047', g.star ? 16 : 3, g.star ? 5 : 2);
}
function updGems(dt) {
  const reach = 1 + petBonus('reach'), magnet = S.charm === 'magnet' || P.magT > 0, range = P.magT > 0 ? 10 : 6;
  for (const g of W.gems) {
    if (g.taken) continue;
    g.m.rotation.y += dt * 3;
    if (!MT.on || P.dead) continue;
    const dx = P.x - g.x, dy = P.y + .9 - g.y, dz = P.z - g.z, d = Math.hypot(dx, dy, dz);
    if (magnet && !g.star && d < range) {
      const k = Math.min(1, dt * 9);
      g.x += dx * k; g.y += dy * k; g.z += dz * k; g.m.position.set(g.x, g.y, g.z);
    }
    if (d < 1.15 * reach) collectGem(g);
  }
}

/* =====================================================================
   12-D. 돌발 이벤트
   ===================================================================== */
const EV = { id: '', t: 0, next: 30, spawn: 0 };
const evOn = id => EV.id === id;
const DROPS = [], METEORS = [];
for (let i = 0; i < 14; i++) { const m = mesh(COIN, coinMat, 1, 1, 1, 0, 0, 0); m.visible = false; DROPS.push({ m, live: false, vy: 0 }); }
for (let i = 0; i < 6; i++) {
  const mark = mesh(BOX, basic('#dc2626', .55), 2.8, .08, 2.8, 0, 0, 0), rock = mesh(SPH, basic('#fb923c'), .8, .8, .8, 0, 0, 0);
  mark.visible = rock.visible = false;
  METEORS.push({ mark, rock, t: 0, x: 0, y: 0, z: 0, live: false });
}
function clearEvent() {
  EV.id = ''; EV.t = 0;
  for (const d of DROPS) { d.live = false; d.m.visible = false; }
  for (const m of METEORS) { m.live = false; m.mark.visible = m.rock.visible = false; }
  $('evChip').style.display = 'none';
}
function startEvent(id) {
  const e = EVENTS.find(x => x.id === id);
  if (!e) return false;
  clearEvent();
  EV.id = e.id; EV.t = e.t; EV.spawn = 0;
  S.st.events++; bumpWeek('events', 1);
  banner(e.n, e.col, 1800, e.d); sfx(660, .2, 'triangle'); feed('🎲 ' + e.n, e.col);
  return true;
}
function dropCoin() {
  const d = DROPS.find(x => !x.live);
  if (!d) return;
  d.live = true; d.m.visible = true; d.vy = -rnd(3, 5);
  d.m.position.set(P.x + rnd(-4, 4), P.y + rnd(6, 9), P.z + rnd(-4, 4));
}
function dropMeteor() {
  const m = METEORS.find(x => !x.live);
  if (!m) return;
  m.live = true; m.t = 1.4; m.x = P.x + P.vx * .6 + rnd(-3, 3); m.z = P.z + P.vz * .6 + rnd(-3, 3); m.y = P.ground ? P.ground.y + P.ground.hy : P.y;
  m.mark.position.set(m.x, m.y + .08, m.z); m.mark.visible = m.rock.visible = true;
}
function meteorHit() {
  for (const m of METEORS) if (m.live && m.t < .15 && Math.hypot(P.x - m.x, P.z - m.z) < 1.5 && Math.abs(P.y - m.y) < 2) return true;
  return false;
}
function updDrops(dt) {
  for (const d of DROPS) {
    if (!d.live) continue;
    const p = d.m.position;
    p.y += d.vy * dt; d.m.rotation.y += dt * 6;
    if (Math.hypot(p.x - P.x, p.z - P.z) < 1.2 && Math.abs(p.y - P.y - .9) < 1.4) {
      const c = Math.round(3 * coinMul());
      MT.coins += c; S.coins += c; sfx(1500, .06, 'triangle', .04);
      d.live = false; d.m.visible = false;
    } else if (p.y < P.y - 8) { d.live = false; d.m.visible = false; }
  }
  for (const m of METEORS) {
    if (!m.live) continue;
    m.t -= dt;
    m.rock.position.set(m.x, m.y + Math.max(0, m.t) * 12, m.z);
    if (m.t <= 0) { shake(.2); m.live = false; m.mark.visible = m.rock.visible = false; puff(m.x, m.y + .5, m.z, '#f97316', 8, 4, .35); sfx(90, .2, 'sawtooth', .05); }
  }
}
function updEvents(dt) {
  updDrops(dt);
  if (!EV.id) {
    if (!S.set.events || !towerOf(MT.mode) || MT.mode === 'easy') return;
    EV.next -= dt;
    if (EV.next <= 0) { EV.next = cardOn('storm') ? rnd(14, 24) : rnd(35, 60); startEvent(pick(EVENTS).id); }
    return;
  }
  EV.t -= dt; EV.spawn -= dt;
  if (EV.spawn <= 0 && EV.t > 1.4) {
    if (EV.id === 'rain') { EV.spawn = .3; dropCoin(); }
    else if (EV.id === 'meteor') { EV.spawn = .8; dropMeteor(); }
  }
  if (EV.t <= 0) { EV.id = ''; $('evChip').style.display = 'none'; toast('이벤트가 끝났어요', 1200); return; }
  const e = EVENTS.find(x => x.id === EV.id), el = $('evChip');
  const txt = e.n + ' ' + Math.ceil(EV.t) + 's';
  if (el.textContent !== txt) { el.textContent = txt; el.style.display = 'block'; el.style.color = e.col; }
}

/* =====================================================================
   12-E. 구간 도감 · 숙련 · 연속 통과 · 구간 기록
   ===================================================================== */
const MASTERY = [3, 10, 25, 50];
const secRec = sid => S.sec[sid] || (S.sec[sid] = { c: 0, nf: 0, best: 0 });
const masteryOf = c => MASTERY.filter(v => c >= v).length;
function resetRunState() {
  MT.paid = 0; MT.clock = 0; MT.secStart = 0; MT.fallMark = 0; MT.combo = 0; MT.bestCombo = 0;
  MT.gems = 0; MT.stars = 0; MT.guard = S.charm === 'guard' ? 1 : 0; MT.warpT = 0;
  clearEvent(); EV.next = rnd(25, 40);
  $('splitTxt').textContent = ''; $('comboChip').style.display = 'none';
}
function recordSection(i) {
  const s = W.secs[i - 1];
  if (!s) return null;
  const sid = SECTIONS[s.id].id, r = secRec(sid);
  const time = Math.max(.1, MT.clock - MT.secStart), clean = MT.falls === MT.fallMark;
  const before = masteryOf(r.c), prev = r.best;
  r.c++;
  if (clean) { r.nf++; MT.combo++; bumpWeek('clean', 1); } else MT.combo = 1;
  if (!r.best || time < r.best) r.best = Math.round(time * 10) / 10;
  MT.bestCombo = Math.max(MT.bestCombo, MT.combo);
  S.st.combo = Math.max(S.st.combo, MT.combo);
  MT.secStart = MT.clock; MT.fallMark = MT.falls;
  const stars = masteryOf(r.c);
  if (stars > before) { const c = 100 * stars; S.coins += c; toast(`📖 ${SECTIONS[s.id].n} 숙련 ${'★'.repeat(stars)} (+🪙${c})`); }
  updCombo();
  return { sid, time, prev, clean, stars };
}
const comboMul = () => 1 + Math.min(5, Math.max(0, MT.combo - 1)) * .1;
function secBonus(rec) {
  let m = comboMul();
  if (rec) m *= 1 + rec.stars * .05;
  if (S.charm === 'pouch') m *= 1.15;
  if (evOn('gold')) m *= 2;
  return m;
}
function updCombo() {
  const el = $('comboChip');
  el.style.display = MT.combo > 1 ? 'block' : 'none';
  el.textContent = `🔥 연속 ${MT.combo} · 🪙×${comboMul().toFixed(1)}`;
}
function splitText(rec) {
  if (!rec || !S.set.split) return '';
  const diff = rec.prev ? rec.time - rec.prev : 0;
  const tag = !rec.prev ? '첫 기록' : diff < 0 ? '신기록 ' + diff.toFixed(1) + '초' : '+' + diff.toFixed(1) + '초';
  const el = $('splitTxt');
  el.textContent = `⏱️ ${rec.time.toFixed(1)}초 (${tag})`;
  el.style.color = diff <= 0 ? '#86efac' : '#fca5a5';
  return ` · ${rec.time.toFixed(1)}초`;
}
/* 지금 올라가는 구간 이름 */
function curSecText() {
  const s = W.secs[MT.lastRest];
  const mode = MT.mode === 'practice' ? '연습' : MT.mode === 'train' ? '훈련' : MT.mode === 'lava' ? '용암 추격' : MT.mode === 'challenge' ? '' : (towerOf(MT.mode) || {}).n;
  return (mode ? ' · ' + mode : '') + (s ? ` · ${SECTIONS[s.id].em} ${SECTIONS[s.id].n}` : '');
}
/* 높이 막대: 쉼터 눈금과 경쟁자 위치 */
let tickDots = [];
function buildTicks() {
  const bar = $('hbar');
  bar.querySelectorAll('u,s').forEach(e => e.remove());
  const top = Math.max(1, W.top);
  for (let i = 1; i < W.rests.length - 1; i++) {
    const u = document.createElement('u'); u.style.bottom = clamp(W.rests[i].y / top * 100, 0, 100) + '%'; bar.appendChild(u);
  }
  tickDots = MT.bots.map(() => { const d = document.createElement('s'); d.style.background = '#f87171'; bar.appendChild(d); return d; });
}
function updTicks() {
  const top = Math.max(1, W.top), n = W.rests.length - 1;
  MT.bots.forEach((b, k) => {
    if (!tickDots[k]) return;
    const i = Math.min(n - 1, Math.floor(b.prog));
    const y = lerp(W.rests[i].y, W.rests[i + 1].y, b.prog - i);
    tickDots[k].style.bottom = clamp(y / top * 100, 0, 100) + '%';
  });
}
/* 추락 분석 + 지금 구간 힌트 */
function noteDeath(why) {
  S.deaths[why] = (S.deaths[why] || 0) + 1;
  MT.combo = 0; updCombo();
  const s = W.secs[MT.lastRest];
  $('deathTip').textContent = s ? '💡 ' + SECTIPS[SECTIONS[s.id].id] : '';
  $('deathTip').style.display = s ? 'block' : 'none';
}
function useGuard() {
  if (!MT.guard) return false;
  MT.guard = 0; P.shield = Math.max(P.shield, 2.5); avP.shield.visible = true;
  toast('🔮 수호 구슬이 막아줬어요!'); slide(900, 300, .3, 'triangle', .06);
  return true;
}

/* =====================================================================
   12-F. 라운드 정산 · 메달 · 기록
   ===================================================================== */
function settleRun(win, place) {
  const mode = MT.mode, rows = [];
  const time = isPrac() ? MT.clock : MT.t;
  if (MT.gems || MT.stars) rows.push(['🪙 주운 동전 · ⭐ 별', MT.gems + '개 · ' + MT.stars + '개']);
  if (MT.bestCombo > 1) rows.push(['🔥 최고 연속 통과', MT.bestCombo + '구간']);
  if (win && mode === 'train') {
    S.st.trains++; bumpWeek('train', 1);
    rows.push(['🏋️ 구간 최고기록', secRec(MT.trainId).best.toFixed(1) + '초']);
  }
  if (win && towerOf(mode)) {
    const old = S.tbest[mode];
    if (!old || time < old) { S.tbest[mode] = Math.floor(time * 10) / 10; if (old) rows.push(['🎉 탑 신기록', fmtClock(time)]); }
    if (mode === 'easy') S.st.easyWins++;
    if (mode === 'pro') S.st.proWins++;
    const m = medalFor(mode, time), had = S.medal[mode];
    /* 더 좋은 메달을 처음 딸 때만 보상 */
    if (m >= 0 && (had == null || m < had)) {
      const def = MEDALDEF[m];
      S.medal[mode] = m; S.coins += def.coin;
      rows.push([def.em + ' ' + def.n + ' 획득', '+🪙' + def.coin]);
    }
  }
  if (mode === 'daily') {
    if (S.dly.day !== today()) S.dly = { day: today(), best: 0, done: 0 };
    if (win) {
      if (!S.dly.best || time < S.dly.best) S.dly.best = Math.floor(time);
      if (!S.dly.done) { S.dly.done = 1; S.st.dailyWins++; S.coins += 800; rows.push(['📅 오늘의 첫 정상', '+🪙800']); }
    }
  }
  S.hist.unshift({ d: today(), m: mode, s: MT.secDone, n: secN(), t: Math.floor(time), f: MT.falls, w: win ? 1 : 0, p: place });
  S.hist.length = Math.min(S.hist.length, 15);
  return rows;
}
const modeName = m => { const t = towerOf(m); return t ? t.em + ' ' + t.n : m === 'train' ? '🏋️ 훈련장' : m === 'lava' ? '🌋 용암 추격' : '🎓 연습'; };

/* =====================================================================
   12-G. 주간 도전
   ===================================================================== */
function weekKey(d) {
  const x = new Date(d || Date.now());
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate();
}
function updateWeek() {
  const key = weekKey();
  if (S.week && S.week.key === key && Array.isArray(S.week.list)) return;
  const R = mulberry(hashStr('toh-week-' + key)), pool = WEEKLY.slice(), list = [];
  while (list.length < 4) list.push({ id: pool.splice(R.i(0, pool.length - 1), 1)[0].id, p: 0, got: 0 });
  S.week = { key, list };
}
function bumpWeek(k, n) {
  updateWeek();
  for (const q of S.week.list) {
    const d = WEEKLY.find(w => w.id === q.id);
    if (!d || d.k !== k || q.p >= d.goal) continue;
    q.p = Math.min(d.goal, q.p + n);
    if (q.p >= d.goal) feed('📆 주간 도전 달성: ' + d.n, '#86efac');
  }
}
function weeklyHtml() {
  updateWeek();
  let h = '<h3>📆 주간 도전 (월요일마다 교체)</h3>';
  S.week.list.forEach((q, i) => {
    const d = WEEKLY.find(w => w.id === q.id);
    if (!d) return;
    const btn = q.got ? '<button class="dis">완료</button>' : q.p >= d.goal ? `<button data-wk="${i}">받기</button>` : '<button class="dis">진행중</button>';
    h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${d.n} ${q.p}/${d.goal}</b><small>보상 🪙 ${fmtInt(d.coin)}</small><div class="pbar"><b style="width:${q.p / d.goal * 100}%"></b></div></div>${btn}</div>`;
  });
  return h;
}
function claimWeek(i) {
  const q = S.week.list[i], d = q && WEEKLY.find(w => w.id === q.id);
  if (!d || q.got || q.p < d.goal) return;
  q.got = 1; S.coins += d.coin; addXp(60); jingle(); saveNow(); renderLobby();
}

/* =====================================================================
   12-H. 부적 · 펫
   ===================================================================== */
const petDef = () => PETS.find(p => p.id === S.pet) || null;
const petLv = id => S.own.pet[id] ? PETNEED.filter(v => (S.petXp[id] || 0) >= v).length : 0;
function petBonus(k) {
  const p = petDef();
  return p && p.k === k ? p.per * petLv(p.id) : 0;
}
function feedPet(n) {
  const p = petDef();
  if (!p) return;
  const lv = petLv(p.id);
  S.petXp[p.id] = (S.petXp[p.id] || 0) + n;
  if (petLv(p.id) > lv) { feed(`${p.em} ${p.n} 레벨 ${petLv(p.id)}!`, p.col); showPet(); }
}
let petMesh = null, petShown = '';
function showPet() {
  const p = petDef(), key = p ? p.id + petLv(p.id) : '';
  if (key === petShown) return;
  if (petMesh) { scene.remove(petMesh); petMesh = null; }
  petShown = key;
  if (!p) return;
  petMesh = new THREE.Group();
  const size = .26 + petLv(p.id) * .025;
  mesh(SPH, mat(p.col), size, size, size, 0, 0, 0, petMesh);
  mesh(SPH, mat(p.col), size * .7, size * .7, size * .7, 0, size * 1.15, -size * .35, petMesh);
  for (const side of [-1, 1]) {
    mesh(BOX, mat('#0f172a'), .06, .08, .04, side * size * .3, size * 1.25, -size * 1.02, petMesh);
    mesh(BOX, mat(p.col), .08, size * (p.id === 'bunny' ? 1.4 : .5), .12, side * size * .4, size * (p.id === 'bunny' ? 2.2 : 1.8), -size * .3, petMesh);
  }
  petMesh.position.set(P.x + 1, P.y + 1.8, P.z);
  scene.add(petMesh);
}
function updPet(dt) {
  if (!petMesh) return;
  petMesh.visible = !(MT.on && cam.fp);
  const a = avatar.rotation.y, p = petMesh.position;
  const tx = P.x + Math.cos(a) * 1.1 + Math.sin(a) * .5, tz = P.z - Math.sin(a) * 1.1 + Math.cos(a) * .5;
  const ty = P.y + 1.7 + Math.sin(tNow * 4) * .15;
  const k = Math.hypot(tx - p.x, ty - p.y, tz - p.z) > 15 ? 1 : Math.min(1, dt * 6);
  p.x += (tx - p.x) * k; p.y += (ty - p.y) * k; p.z += (tz - p.z) * k;
  petMesh.rotation.y = lerpAng(petMesh.rotation.y, a, Math.min(1, dt * 8));
}
function buyOrEquip(kind, list, id) {
  const it = list.find(x => x.id === id);
  if (!it) return;
  if (!S.own[kind][id]) {
    if (S.coins < it.price) { errSfx(); return toast('동전이 부족해요'); }
    S.coins -= it.price; S.own[kind][id] = 1; S[kind] = id; jingle();
  } else { S[kind] = S[kind] === id ? '' : id; sfx(600, .05); }
  showPet(); checkAch(); saveNow(); renderLobby();
}

/* =====================================================================
   12-I. 로비 화면 (탑 · 동료 · 도감 · 기록)
   ===================================================================== */
function lobbyTower() {
  let h = '<h3>🗼 도전할 탑</h3>';
  for (const t of TOWERS) {
    const open = S.lvl >= t.lvl, md = S.medal[t.id], best = S.tbest[t.id];
    const note = (best ? `⏱️ ${fmtClock(best)} ` : '') + (md != null ? MEDALDEF[md].em : '') + ` · 메달 ${MEDALS[t.id].map(fmtClock).join(' / ')}`;
    const daily = t.id === 'daily' && S.dly.day === today() && S.dly.done ? ' ✅ 오늘 보너스 받음' : '';
    h += `<div class="row${open ? '' : ' lock'}"><div class="em">${t.em}</div><div class="tx"><b>${t.n}${daily}</b><small>${t.d}<br>${note}</small></div>${open ? `<button data-tw="${t.id}">도전</button>` : `<button class="dis">Lv.${t.lvl}</button>`}</div>`;
  }
  h += cardsHtml() + '<h3>🏋️ 훈련장 (한 구간만 반복)</h3><p style="font-size:12px;opacity:.8;margin:2px 0">보상은 적지만 구간 숙련과 기록이 쌓여요. 한 번 이상 통과한 구간과 새 구간을 연습할 수 있어요.</p>';
  SECTIONS.forEach((s, i) => {
    const r = S.sec[s.id], open = i >= 13 || (r && r.c > 0);
    h += `<div class="row${open ? '' : ' lock'}"><div class="em">${s.em}</div><div class="tx"><b>${s.n}</b><small>${'🔥'.repeat(s.hard)}${r && r.best ? ' · 최고 ' + r.best.toFixed(1) + '초' : ''}</small></div>${open ? `<button data-tn="${s.id}">연습</button>` : '<button class="dis">미발견</button>'}</div>`;
  });
  return h;
}
function lobbyPet() {
  let h = '<h3>🧿 부적 (하나만 착용)</h3>';
  for (const c of CHARMS) {
    const own = S.own.charm[c.id], on = S.charm === c.id;
    h += `<div class="row"><div class="em">${c.em}</div><div class="tx"><b>${c.n}</b><small>${c.d}</small></div><button class="${on ? 'eq' : ''}" data-cm="${c.id}">${on ? '착용중' : own ? '착용' : '🪙 ' + fmtInt(c.price)}</button></div>`;
  }
  h += '<h3>🐾 펫 (함께 구간을 통과하면 자라요)</h3>';
  for (const p of PETS) {
    const own = S.own.pet[p.id], on = S.pet === p.id, lv = petLv(p.id), xp = S.petXp[p.id] || 0;
    const next = PETNEED[lv];
    const grow = !own ? p.d : next == null ? `${p.d} · 최고 레벨` : `${p.d} · 다음 레벨 ${xp}/${next}`;
    const pct = !own ? 0 : next == null ? 100 : (xp - PETNEED[lv - 1]) / (next - PETNEED[lv - 1]) * 100;
    h += `<div class="row"><div class="em">${p.em}</div><div class="tx"><b>${p.n}${own ? ' Lv.' + lv : ''}</b><small>${grow}</small><div class="pbar"><b style="width:${pct}%"></b></div></div><button class="${on ? 'eq' : ''}" data-pt="${p.id}">${on ? '동행중' : own ? '데려가기' : '🪙 ' + fmtInt(p.price)}</button></div>`;
  }
  return h;
}
const kindsSeen = () => SECTIONS.filter(s => S.sec[s.id] && S.sec[s.id].c > 0).length;
const masteryTotal = () => SECTIONS.reduce((n, s) => n + (S.sec[s.id] ? masteryOf(S.sec[s.id].c) : 0), 0);
function lobbyCodex() {
  let h = `<div class="stats"><span>📖 발견 ${kindsSeen()}/${SECTIONS.length}</span><span>★ 숙련 ${masteryTotal()}/${SECTIONS.length * MASTERY.length}</span><span>숙련 별 하나마다 그 구간 동전 +5%</span></div>`;
  h += weakHtml();
  for (const s of SECTIONS) {
    const r = S.sec[s.id] || { c: 0, nf: 0, best: 0 }, st = masteryOf(r.c), next = MASTERY[st];
    h += `<div class="row${r.c ? '' : ' lock'}"><div class="em">${s.em}</div><div class="tx"><b>${s.n} <span style="color:#fde047">${'★'.repeat(st)}${'☆'.repeat(MASTERY.length - st)}</span></b><small>통과 ${r.c}${next ? '/' + next : ''} · 무추락 ${r.nf}${r.best ? ' · ' + r.best.toFixed(1) + '초' : ''}<br>💡 ${SECTIPS[s.id]}</small></div></div>`;
  }
  return h;
}
const WHYN = { kill: '🔴 빨간 블록', spin: '🌀 회전 막대', pend: '🔨 철퇴', lava: '🌋 용암', fall: '💥 낙하', laser: '🚨 레이저', crush: '🗜️ 압축기', rock: '🪨 바위', meteor: '☄️ 운석', fire: '♨️ 불기둥', saw: '🪚 톱날', boss: '👹 수호자' };
function lobbyLog() {
  const st = S.st;
  let h = roadHtml();
  h += `<div class="stats"><span>🎮 라운드 ${fmtInt(S.rounds)}</span><span>🧗 누적 ${fmtInt(S.secsTotal)}구간</span><span>⏳ 플레이 ${fmtInt(S.playT / 60)}분</span><span>🔥 최고 연속 ${st.combo}</span><span>⭐ 별 ${st.stars}</span><span>🪙 주운 동전 ${fmtInt(st.gems)}</span><span>🎲 이벤트 ${st.events}</span><span>🌱 입문 정상 ${st.easyWins}</span><span>👹 악몽 정상 ${st.proWins}</span><span>🌀 순간이동 ${st.portals}</span></div>`;
  const why = Object.keys(S.deaths).filter(k => WHYN[k]).sort((a, b) => S.deaths[b] - S.deaths[a]);
  h += '<h3>💥 추락 원인</h3>';
  if (!why.length) h += '<p style="font-size:12px;opacity:.8">아직 기록이 없어요.</p>';
  for (const k of why) h += `<div class="row"><div class="tx"><b>${WHYN[k]} ${fmtInt(S.deaths[k])}회</b><div class="pbar"><b style="width:${S.deaths[k] / S.deaths[why[0]] * 100}%"></b></div></div></div>`;
  h += '<h3>🧾 최근 라운드</h3>';
  if (!S.hist.length) h += '<p style="font-size:12px;opacity:.8">라운드를 끝내면 여기에 남아요.</p>';
  for (const r of S.hist) h += `<div class="row"><div class="em">${r.w ? '🏆' : '⏰'}</div><div class="tx"><b>${modeName(r.m)} · ${r.s}/${r.n}구간</b><small>${esc(r.d)} · ${fmtClock(r.t)} · 추락 ${r.f}${r.w && r.p && towerOf(r.m) ? ' · ' + r.p + '등' : ''}</small></div></div>`;
  return h;
}
function wireExtra(q) {
  q('[data-tw]', b => { b.onclick = () => startRound(b.dataset.tw); });
  q('[data-tn]', b => { b.onclick = () => startRound('train', b.dataset.tn); });
  q('[data-cm]', b => { b.onclick = () => buyOrEquip('charm', CHARMS, b.dataset.cm); });
  q('[data-pt]', b => { b.onclick = () => buyOrEquip('pet', PETS, b.dataset.pt); });
  q('[data-cd]', b => { b.onclick = () => toggleCard(b.dataset.cd); });
  q('[data-rd]', b => { b.onclick = () => claimRoad(+b.dataset.rd); });
  q('[data-wk]', b => { b.onclick = () => claimWeek(+b.dataset.wk); });
}
function achExtra() {
  const md = Object.keys(S.medal);
  return {
    combo: S.st.combo, stars: S.st.stars, gems: S.st.gems, events: S.st.events, dailyWins: S.st.dailyWins, proWins: S.st.proWins,
    kinds: kindsSeen(), mastery: masteryTotal(), medals: md.length, golds: md.filter(k => S.medal[k] === 0).length,
    petLv: PETS.reduce((n, p) => Math.max(n, petLv(p.id)), 0),
    flow: S.flowBest, bless: S.blessN, rush: S.rush.best, chests: S.chestN
  };
}
/* 저장 데이터의 새 항목을 안전하게 채워요 (옛 저장 호환) */
function mergeExtra(s, d) {
  const base = defSave(), obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  for (const k of ['sec', 'medal', 'tbest', 'petXp', 'deaths', 'cards', 'road']) s[k] = Object.assign({}, obj(d[k]));
  s.st = Object.assign(base.st, obj(d.st));
  s.dly = Object.assign(base.dly, obj(d.dly));
  s.hist = Array.isArray(d.hist) ? d.hist.filter(r => r && typeof r === 'object').slice(0, 15) : [];
  s.ghost = d.ghost && Array.isArray(d.ghost.pts) && d.ghost.pts.length % 3 === 0 ? d.ghost : null;
  s.week = d.week && Array.isArray(d.week.list) ? d.week : null;
  const own = obj(d.own);
  s.charm = CHARMS.some(c => c.id === d.charm) && obj(own.charm)[d.charm] ? d.charm : '';
  s.pet = PETS.some(p => p.id === d.pet) && obj(own.pet)[d.pet] ? d.pet : '';
}

/* =====================================================================
   12-J. 라운드 목표 (매 라운드 3개)
   ===================================================================== */
const GOALS = [
  { id: 'clean', coin: 120, make: () => ({ need: 3 }), n: g => `추락 없이 ${g.need}구간 연속`, v: () => MT.bestCombo },
  { id: 'coins', coin: 90, make: () => ({ need: ri(8, 14) }), n: g => `탑 동전 ${g.need}개 줍기`, v: () => MT.gems },
  { id: 'star', coin: 150, make: () => ({ need: 1 }), n: () => '숨은 별 찾기', v: () => MT.stars },
  { id: 'climb', coin: 100, make: () => ({ need: Math.ceil(secN() * .6) }), n: g => `${g.need}구간까지 오르기`, v: () => MT.paid },
  { id: 'quick', coin: 120, make: () => ({ need: 1 }), n: () => '한 구간을 15초 안에 통과', v: () => MT.quick },
  { id: 'nogear', coin: 130, make: () => ({ need: 3 }), n: g => `장비 없이 ${g.need}구간 통과`, v: () => MT.gearsUsed ? 0 : MT.paid },
  { id: 'gear', coin: 70, make: () => ({ need: 2 }), n: g => `장비 ${g.need}번 사용`, v: () => MT.gearsUsed }
];
function rollGoals() {
  MT.quick = 0; MT.goals = [];
  if (towerOf(MT.mode)) {
    /* 맨손 등반 중에는 장비 사용 목표를 뽑지 않아요 */
    const pool = GOALS.filter(g => !(cardOn('nogear') && g.id === 'gear'));
    while (MT.goals.length < 3) {
      const d = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      MT.goals.push(Object.assign({ id: d.id, done: false }, d.make()));
    }
  }
  renderGoals();
}
function checkGoals() {
  let changed = false;
  for (const g of MT.goals) {
    if (g.done) continue;
    const d = GOALS.find(x => x.id === g.id), v = Math.min(g.need, d.v());
    if (v !== g.cur) { g.cur = v; changed = true; }
    if (v >= g.need) {
      const c = Math.floor(d.coin * coinMul() * (MT.mode === 'easy' ? .5 : 1));
      g.done = true; MT.coins += c; S.coins += c; changed = true;
      feed(`🎯 목표 달성! 🪙+${fmtInt(c)}`, '#86efac'); jingle();
    }
  }
  if (changed) renderGoals();
}
function renderGoals() {
  const el = $('goalBox');
  el.style.display = MT.goals.length ? 'block' : 'none';
  el.innerHTML = MT.goals.map(g => `<div class="${g.done ? 'ok' : ''}">${g.done ? '✅' : '🎯'} ${GOALS.find(x => x.id === g.id).n(g)}${g.done || g.need < 2 ? '' : ` (${g.cur || 0}/${g.need})`}</div>`).join('');
}

/* =====================================================================
   12-K. 오늘의 탑 — 내 최고 기록 유령
   ===================================================================== */
const GSTEP = .5, GMAX = 1200;
let ghostRec = [], ghostMesh = null, ghostT = 0;
function ghostData() {
  const g = S.ghost;
  return g && g.day === today() && Array.isArray(g.pts) && g.pts.length >= 6 ? g : null;
}
function startGhost() {
  ghostRec = []; ghostT = 0;
  removeGhost();
  if (MT.mode !== 'daily' || !ghostData()) return;
  ghostMesh = mkAvatar(.95, '#e2e8f0');
  ghostMesh.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity *= .35; o.material.depthWrite = false; } });
  const tag = label('👻 내 기록', '#e0f2fe', .5); tag.position.y = 2.6; ghostMesh.add(tag);
  ghostMesh.position.set(0, 0, 0);
}
function removeGhost() {
  if (!ghostMesh) return;
  scene.remove(ghostMesh);
  ghostMesh.traverse(o => { if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
  ghostMesh = null;
}
function ghostAt(g, t) {
  const n = g.pts.length / 3, k = clamp(t / GSTEP, 0, n - 1), i = Math.floor(k), j = Math.min(n - 1, i + 1), f = k - i;
  const at = (a, o) => g.pts[a * 3 + o] / 10;
  return { x: lerp(at(i, 0), at(j, 0), f), y: lerp(at(i, 1), at(j, 1), f), z: lerp(at(i, 2), at(j, 2), f) };
}
function updGhost(dt) {
  if (MT.mode !== 'daily' || MT.state !== 'run') return;
  ghostT -= dt;
  if (ghostT <= 0 && ghostRec.length < GMAX * 3) { ghostT += GSTEP; ghostRec.push(Math.round(P.x * 10), Math.round(P.y * 10), Math.round(P.z * 10)); }
  const g = ghostData();
  if (!ghostMesh || !g) return;
  const p = ghostAt(g, MT.t), q = ghostAt(g, MT.t + GSTEP);
  ghostMesh.position.set(p.x, p.y, p.z);
  if (Math.hypot(q.x - p.x, q.z - p.z) > .1) ghostMesh.rotation.y = Math.atan2(-(q.x - p.x), -(q.z - p.z));
}
/* 정상에 도착했고 오늘 기록보다 빠르면 새 유령으로 저장 */
function saveGhost(win) {
  if (MT.mode !== 'daily' || !win || ghostRec.length < 6) return false;
  const old = ghostData();
  if (old && old.t <= MT.t) return false;
  S.ghost = { day: today(), t: Math.floor(MT.t * 10) / 10, pts: ghostRec.slice() };
  return true;
}

/* =====================================================================
   12-L. 쉼터 자판기
   ===================================================================== */
const VPRICE = { speed: 90, grav: 110, check: 220, trowel: 80, shield: 130, rocket: 180, magnet: 100, stop: 160, jet: 200 };
let vend = null;
function placeVendor() {
  vend = null;
  if (!towerOf(MT.mode)) return;
  const r = W.rests[Math.floor(secN() / 2)];
  const x = r.x - 2.5, z = r.z - 2.5;
  const body = mesh(BOX, mat('#7c3aed'), 1.1, 2, 1.1, x, r.y + 1, z, W.group);
  mesh(BOX, basic('#a5f3fc'), .8, .7, 1.14, 0, .14, 0, body).scale.set(.72, .34, 1.04);
  const tag = label('🏪 자판기', '#fde047', .6); tag.position.set(x, r.y + 2.8, z); W.group.add(tag);
  const stock = GEARS.map(g => g.id).sort(() => Math.random() - .5).slice(0, 3).map(id => ({ id, sold: false }));
  vend = { x, y: r.y, z, stock, open: false };
}
function updVendor() {
  const near = !!vend && MT.state === 'run' && !P.dead && Math.hypot(P.x - vend.x, P.z - vend.z) < 3 && Math.abs(P.y - vend.y) < 2.5;
  if (vend && near === vend.open) return;
  if (vend) vend.open = near;
  if (near) renderVendor();
  else $('vendBox').style.display = 'none';
}
const vendPrice = id => Math.floor(VPRICE[id] * (MT.mode === 'pro' ? 1.3 : 1));
function renderVendor() {
  const el = $('vendBox');
  el.style.display = 'flex';
  el.innerHTML = vend.stock.map((it, i) => {
    const g = GMAP[it.id];
    return `<button data-v="${i}" class="${it.sold ? 'sold' : ''}"><b>${g.em}</b>${g.n}<small>${it.sold ? '품절' : '🪙 ' + vendPrice(it.id)}</small></button>`;
  }).join('');
  el.querySelectorAll('button').forEach(b => { b.addEventListener('pointerdown', e => { e.stopPropagation(); buyVendor(+b.dataset.v); }); });
}
function buyVendor(i) {
  const it = vend && vend.stock[i];
  if (!it || it.sold || !vend.open) return false;
  const c = vendPrice(it.id);
  if (S.coins < c) { errSfx(); toast('동전이 부족해요'); return false; }
  if (MT.gear.length >= 3) { errSfx(); toast('장비 칸이 가득 찼어요 (최대 3개)'); return false; }
  S.coins -= c; it.sold = true; MT.gear.push(it.id); jingle();
  renderGearBar(); renderVendor(); saveNow();
  return true;
}

/* =====================================================================
   12-M. 일시정지 지도 · 연습 순간이동 · 화면 흔들림
   ===================================================================== */
function pauseMapHtml() {
  const rows = W.secs.map((s, i) => {
    const d = SECTIONS[s.id], done = i < MT.secDone, here = i === MT.lastRest;
    const jump = MT.mode === 'practice' ? `<button data-warp="${i}">이동</button>` : '';
    return `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${i + 1}. ${d.n} ${done ? '✅' : here ? '📍' : ''}</b><small>${here ? '💡 ' + SECTIPS[d.id] : '난이도 ' + '🔥'.repeat(d.hard)}</small></div>${jump}</div>`;
  }).reverse();
  return '<h3 style="margin:10px 0 2px">🗺️ 이번 탑 (위가 꼭대기)</h3>' + rows.join('');
}
function wirePauseMap() {
  $('pauseBody').querySelectorAll('[data-warp]').forEach(b => { b.onclick = () => warpTo(+b.dataset.warp); });
}
/* 연습 모드: 원하는 구간 시작점으로 이동 (건너뛴 구간은 보상 없음) */
function warpTo(i) {
  if (MT.mode !== 'practice' || !W.rests[i]) return false;
  const r = W.rests[i];
  if (P.dead) { P.dead = false; $('deathBox').style.display = 'none'; avatar.visible = !cam.fp; }
  P.x = r.x; P.y = r.y + .05; P.z = r.z; P.vx = P.vy = P.vz = 0; P.ground = null; P.grounded = false; P.safe = null;
  MT.lastRest = i; MT.secDone = i; MT.paid = Math.max(MT.paid, i); MT.fallY = r.y - 22; MT.cp = null;
  MT.secStart = MT.clock; MT.fallMark = MT.falls; MT.combo = 0; updCombo(); cam.camY = r.y;
  if ($('ovPause').classList.contains('on')) closePause();
  return true;
}
let shakeT = 0;
const shake = s => { if (S.set.shake) shakeT = s; };
function updShake(dt) {
  if (shakeT <= 0) return;
  shakeT -= dt;
  const k = Math.max(0, shakeT) * .8;
  camera.position.x += rnd(-k, k); camera.position.y += rnd(-k, k);
}

/* =====================================================================
   12-N. 도전 카드 (스스로 어렵게 하고 보상 늘리기)
   ===================================================================== */
const CARDS = [
  { id: 'nogear', n: '맨손 등반', em: '✋', d: '시작 장비 · 줍기 · 자판기 금지', bonus: .25 },
  { id: 'rush', n: '시간 압박', em: '⌛', d: '제한 시간 25% 감소', bonus: .2 },
  { id: 'dark', n: '한밤중', em: '🌑', d: '앞이 가까이까지만 보여요', bonus: .15 },
  { id: 'storm', n: '대혼란', em: '🌪️', d: '돌발 이벤트가 훨씬 자주 일어나요', bonus: .2 },
  { id: 'nosave', n: '배수의 진', em: '🚫', d: '체크포인트 · 되돌리기 토큰 사용 불가', bonus: .3 }
];
/* 카드는 라운드를 시작할 때 고정돼요. 오늘의 탑 · 연습 · 훈련에는 적용하지 않아요 */
const cardsAllowed = mode => mode === 'easy' || mode === 'challenge' || mode === 'pro';
const cardOn = id => !!(MT.cards && MT.cards.includes(id));
const cardMul = () => 1 + CARDS.reduce((n, c) => n + (cardOn(c.id) ? c.bonus : 0), 0);
function lockCards(mode) {
  MT.cards = cardsAllowed(mode) ? CARDS.filter(c => S.cards[c.id] && (c.id !== 'storm' || S.set.events)).map(c => c.id) : [];
}
function applyCards() {
  if (cardOn('nogear')) {
    MT.gear = [];
    for (const k of W.pickups) { k.taken = true; k.mesh.visible = false; }
    vend = null;
  }
  if (cardOn('rush')) MT.limit = Math.round(MT.limit * .75);
  if (cardOn('dark')) { scene.fog.near = 5; scene.fog.far = 42; }
  if (cardOn('storm')) EV.next = rnd(8, 14);
  if (MT.cards.length) $('muTxt').textContent += `  🃏×${cardMul().toFixed(2)}`;
}
function cardsHtml() {
  let h = '<h3>🃏 도전 카드</h3><p style="font-size:12px;opacity:.8;margin:2px 0">입문 · 지옥 · 악몽 탑에서만 적용돼요. 구간과 정상 동전이 늘어나요.</p>';
  for (const c of CARDS) {
    const on = !!S.cards[c.id];
    h += `<div class="row"><div class="em">${c.em}</div><div class="tx"><b>${c.n} <span style="color:#fde047">+${Math.round(c.bonus * 100)}%</span></b><small>${c.d}${c.id === 'storm' && !S.set.events ? ' (설정에서 이벤트를 켜야 해요)' : ''}</small></div><button class="${on ? 'eq' : ''}" data-cd="${c.id}">${on ? '사용중' : '사용'}</button></div>`;
  }
  return h;
}
function toggleCard(id) {
  if (!CARDS.some(c => c.id === id)) return;
  if (S.cards[id]) delete S.cards[id]; else S.cards[id] = 1;
  sfx(600, .05); saveNow(); renderLobby();
}

/* =====================================================================
   12-O. 레벨 보상길
   ===================================================================== */
const ROAD = [
  { lv: 2, coin: 150 }, { lv: 4, token: 1 }, { lv: 6, coin: 400 }, { lv: 8, title: '🌩️ 악몽 도전자' },
  { lv: 10, charm: 'magnet', coin: 500 }, { lv: 13, token: 2 }, { lv: 16, pet: 'chick', coin: 600 }, { lv: 20, title: '🌠 별을 걷는 자' },
  { lv: 25, coin: 2000 }, { lv: 30, token: 3, coin: 2500 }
];
function roadText(r) {
  const out = [];
  if (r.coin) out.push('🪙 ' + fmtInt(r.coin));
  if (r.token) out.push('🔁 토큰 ' + r.token + '개');
  if (r.title) out.push('칭호 ' + r.title);
  if (r.charm) out.push('부적 ' + CHARMS.find(c => c.id === r.charm).n);
  if (r.pet) out.push('펫 ' + PETS.find(p => p.id === r.pet).n);
  return out.join(' · ');
}
function claimRoad(lv) {
  const r = ROAD.find(x => x.lv === lv);
  if (!r || S.road[lv] || S.lvl < lv) return false;
  S.road[lv] = 1;
  let coin = r.coin || 0;
  if (r.token) S.tokens += r.token;
  if (r.title) { S.own.title[r.title] = 1; S.title = r.title; setNameTag(); }
  /* 이미 산 부적 · 펫은 값의 절반을 동전으로 돌려줘요 */
  for (const [kind, list] of [['charm', CHARMS], ['pet', PETS]]) {
    if (!r[kind]) continue;
    if (S.own[kind][r[kind]]) coin += Math.floor(list.find(x => x.id === r[kind]).price / 2);
    else S.own[kind][r[kind]] = 1;
  }
  S.coins += coin;
  jingle(); saveNow(); renderLobby();
  return true;
}
function roadHtml() {
  let h = '<h3>🛤️ 레벨 보상길</h3>';
  for (const r of ROAD) {
    const got = S.road[r.lv], open = S.lvl >= r.lv;
    h += `<div class="row${open ? '' : ' lock'}"><div class="em">${got ? '✅' : open ? '🎁' : '🔒'}</div><div class="tx"><b>Lv.${r.lv}</b><small>${roadText(r)}</small></div>${got ? '<button class="dis">받음</button>' : open ? `<button data-rd="${r.lv}">받기</button>` : '<button class="dis">잠김</button>'}</div>`;
  }
  return h;
}
/* 보상길 칭호도 상점의 칭호 목록에서 다시 고를 수 있어요 */
function ownedRoadTitles() {
  return ROAD.filter(r => r.title && S.own.title[r.title]).map(r => {
    const on = S.title === r.title;
    return `<div class="row"><div class="tx"><b>${r.title}</b><small>레벨 보상</small></div><button class="${on ? 'eq' : ''}" data-ti="${esc(r.title)}">${on ? '사용중' : '사용'}</button></div>`;
  }).join('');
}

/* =====================================================================
   12-P. 별 · 자판기 나침반
   ===================================================================== */
const ARROWS = ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'];
function arrowTo(x, z) {
  const dx = x - P.x, dz = z - P.z;
  const ahead = -dx * Math.sin(cam.yaw) - dz * Math.cos(cam.yaw);
  const right = dx * Math.cos(cam.yaw) - dz * Math.sin(cam.yaw);
  return ARROWS[(Math.round(Math.atan2(right, ahead) / (Math.PI / 4)) + 8) % 8];
}
/* 높이 차이가 14 이내일 때만 알려줘요 */
function compassText() {
  const out = [];
  const add = (em, x, y, z) => {
    const d = Math.hypot(x - P.x, z - P.z), dy = y - P.y;
    if (Math.abs(dy) < 14 && d < 40) out.push(`${em} ${arrowTo(x, z)} ${Math.round(d)}m${dy > 2.5 ? ' 위' : dy < -2.5 ? ' 아래' : ''}`);
  };
  const s = W.star;
  if (s && !s.taken) add('⭐', s.x, s.y, s.z);
  if (vend && vend.stock.some(i => !i.sold)) add('🏪', vend.x, vend.y, vend.z);
  return out.join('   ');
}
function updCompass() {
  const el = $('compass'), t = compassText();
  if (el.textContent !== t) el.textContent = t;
}

/* =====================================================================
   12-Q. 약한 구간 추천 연습
   ===================================================================== */
function noteSectionFall() {
  const s = W.secs[MT.lastRest];
  if (!s || MT.secDone >= secN()) return;
  const r = secRec(SECTIONS[s.id].id);
  r.f = (r.f || 0) + 1;
}
/* 통과 횟수에 비해 많이 떨어진 구간 3곳 */
function weakSections() {
  return SECTIONS.map(s => { const r = S.sec[s.id] || {}; return { s, f: r.f || 0, c: r.c || 0 }; })
    .filter(x => x.f >= 3)
    .sort((a, b) => b.f / (b.c + 1) - a.f / (a.c + 1))
    .slice(0, 3);
}
function weakHtml() {
  const list = weakSections();
  if (!list.length) return '';
  return '<h3>🩹 추천 연습 (자주 떨어진 곳)</h3>' + list.map(x => `<div class="row"><div class="em">${x.s.em}</div><div class="tx"><b>${x.s.n}</b><small>추락 ${x.f} · 통과 ${x.c}<br>💡 ${SECTIPS[x.s.id]}</small></div><button data-tn="${x.s.id}">연습</button></div>`).join('');
}

/* =====================================================================
   12-R. 새 구간 5종 (불기둥 · 밀치기 · 스위치 · 상승 기류 · 열쇠 문)
   ===================================================================== */
function advWorldInit(w) {
  Object.assign(w, { jets: [], pistons: [], switches: [], drafts: [], keys: [], gates: [], sinks: [], lifts: [], phases: [], launchers: [], saws: [], phaseN: 0, phaseJ: 0 });
}
function genAdvSection(sid, c, R, col) {
  let f = 3.4, y = 0;
  const [fx, fz] = DIRS[c.h], even = c.h % 2 === 0;
  const rx = -fz, rz = fx;
  const endRest = hf => { f += hf + 3.4 + 1.8; return { f, y }; };
  /* 지역 크기(앞 wf, 옆 wr)를 가진 장식 상자 */
  const deco = (lf, top, lr, wf, h, wr, m) => {
    const [x, z] = lpos(c, lf, lr);
    return { x, z, y: c.y + top, hx: (even ? wr : wf) / 2, hz: (even ? wf : wr) / 2, hy: h / 2, mesh: mesh(BOX, m, even ? wr : wf, h, even ? wf : wr, x, c.y + top, z, W.group) };
  };
  if (sid === 'firejet') {
    lbox(c, f + 12, 0, 0, 24, 5.4, 'solid', col);
    const flame = basic('#fb923c', .8);
    for (let i = 0; i < 5; i++) {
      const ph = R.r(0, 1);
      for (const side of [-1, 1]) {
        const o = deco(f + 4 + i * 4, 1.1, side * 1.35, 1, 2.2, 2.6, flame);
        o.ph = i * .55 + ph + (side > 0 ? 1.5 : 0); o.on = false;
        deco(f + 4 + i * 4, .03, side * 1.35, 1.2, .05, 2.5, mat('#7c2d12'));
        W.jets.push(o);
      }
    }
    return { f: f + 24 + 3.4, y };
  }
  if (sid === 'piston') {
    lbox(c, f + 12, 0, 0, 24, 3.2, 'solid', col);
    for (let i = 0; i < 5; i++) {
      const side = i % 2 ? 1 : -1;
      const o = deco(f + 4 + i * 4, 1, side * 4, 1.5, 1.6, 2.4, mat('#be123c'));
      deco(f + 4 + i * 4, 1, side * 5.6, 1.9, 2, .8, mat('#334155'));
      Object.assign(o, { bx: o.x, bz: o.z, dx: -rx * side, dz: -rz * side, ph: i * .8 + R.r(0, .5), ext: 0 });
      W.pistons.push(o);
    }
    return { f: f + 24 + 3.4, y };
  }
  if (sid === 'switch') {
    for (let k = 0; k < 3; k++) {
      f += 4.4;
      lbox(c, f, y, 0, 4, 5, 'solid', col);
      const plate = deco(f, y + .08, k % 2 ? 1.2 : -1.2, 1.3, .12, 1.3, basic('#facc15'));
      const bridge = lbox(c, f + 8, y, 0, 12, 2, 'bridge', '#67e8f9', { unsafe: true });
      bridge.active = false; bridge.mesh.visible = false;
      /* 다리 자리를 알 수 있게 희미한 윤곽 */
      deco(f + 8, y - .32, 0, 12, .04, .12, basic('#a5f3fc', .5));
      W.switches.push({ plate, bridge, t: 0 });
      f += 16;
      lbox(c, f, y, 0, 4, 5, 'solid', col);
      f += 1.2; y += .3;
    }
    return endRest(.8);
  }
  if (sid === 'updraft') {
    for (let k = 0; k < 3; k++) {
      f += 4.5;
      lbox(c, f, y, 0, 3.4, 3.4, 'solid', col);
      f += 4.4;
      const z = deco(f, y + 3.5, 0, 4.2, 9, 4.2, basic('#bae6fd', .14));
      z.y = c.y + y + 3.5; z.streaks = [];
      for (let i = 0; i < 7; i++) {
        const [x, zz] = lpos(c, f + R.r(-1.6, 1.6), R.r(-1.6, 1.6));
        z.streaks.push({ m: mesh(BOX, basic('#f0f9ff', .7), .08, .8, .08, x, z.y, zz, W.group), o: i / 7 });
      }
      W.drafts.push(z);
      f += 5.2; y += 5;
      lbox(c, f, y, 0, 4.6, 4.6, 'solid', col);
    }
    return endRest(.6);
  }
  if (sid === 'keygate') {
    lbox(c, f + 10, 0, 0, 20, 5, 'solid', col);
    const group = { keys: [], gate: null };
    for (let i = 0; i < 3; i++) {
      const side = i % 2 ? -1 : 1, lf = f + 4 + i * 5;
      lbox(c, lf, .45, side * 6.2, 2.2, 2.2, 'solid', '#fde68a', { unsafe: true });
      const [x, z] = lpos(c, lf, side * 6.2);
      const m = mesh(SPH, basic('#facc15'), .35, .35, .35, x, c.y + 1.7, z, W.group);
      mesh(BOX, basic('#facc15'), .4, 2.2, .4, 0, -1.4, 0, m);
      const key = { x, y: c.y + 1.7, z, m, got: false };
      group.keys.push(key); W.keys.push(key);
    }
    group.gate = lbox(c, f + 19, 9, 0, .8, 11, 'gate', '#92400e', { unsafe: true }, 9);
    W.gates.push(group);
    return { f: f + 20 + 3.4, y };
  }
  return genPlus(sid, c, R, col);
}
function resetAdvSections() {
  for (const g of W.gates) {
    g.gate.active = true; g.gate.mesh.visible = true;
    for (const k of g.keys) { k.got = false; k.m.visible = true; }
  }
}
function updJets(T) {
  for (const o of W.jets) {
    const p = (T + o.ph) % 3;
    o.on = p < 1.25;
    /* 켜지기 직전에는 작은 불씨로 미리 알려줘요 */
    const warn = p > 2.5;
    o.mesh.visible = o.on || warn;
    o.mesh.scale.y = o.on ? 2.2 : .25;
    o.mesh.position.y = o.on ? o.y : o.y - .95;
  }
}
function updPistons(T, dt) {
  for (const o of W.pistons) {
    const p = (T + o.ph) % 3.2;
    const ext = p < 1.9 ? 0 : p < 2.15 ? (p - 1.9) / .25 : p < 2.6 ? 1 : 1 - (p - 2.6) / .6;
    const rising = ext > o.ext;
    o.ext = ext;
    o.x = o.bx + o.dx * ext * 3.6; o.z = o.bz + o.dz * ext * 3.6;
    o.mesh.position.x = o.x; o.mesh.position.z = o.z;
    if (!MT.on || P.dead || P.shield > 0 || !hitsPlayer(o)) continue;
    const force = rising ? 15 : 4;
    moveX(o.dx * force * dt); moveZ(o.dz * force * dt);
    if (rising && !o.hitT) { o.hitT = 1; sfx(160, .12, 'square', .05); shake(.15); P.vy = Math.max(P.vy, 3); }
    if (!rising) o.hitT = 0;
  }
}
function updSwitches(dt) {
  for (const s of W.switches) {
    const p = s.plate;
    const on = MT.on && !P.dead && P.grounded && Math.abs(P.x - p.x) < 1 && Math.abs(P.z - p.z) < 1 && Math.abs(P.y - p.y) < .4;
    if (on) {
      if (s.t <= 0) { slide(500, 900, .18, 'triangle', .05); feed('🔘 다리가 생겼어요!', '#67e8f9'); }
      s.t = 6;
    }
    if (s.t > 0) {
      s.t -= dt;
      s.bridge.active = s.t > 0;
      /* 사라지기 1.5초 전부터 깜빡여요 */
      s.bridge.mesh.visible = s.t > 1.5 || (s.t > 0 && Math.floor(s.t * 8) % 2 === 0);
    }
    p.mesh.position.y = p.y - (s.t > 0 ? .05 : 0);
  }
}
function updDrafts(dt) {
  for (const z of W.drafts) {
    for (const s of z.streaks) {
      s.o = (s.o + dt * .8) % 1;
      s.m.position.y = z.y - z.hy + s.o * z.hy * 2;
    }
    if (MT.on && !P.dead && hitsPlayer(z) && P.vy < 8.5) { P.vy = Math.min(8.5, P.vy + 85 * dt); P.grounded = false; }
  }
}
function updKeys(dt) {
  for (const g of W.gates) {
    for (const k of g.keys) {
      if (k.got) continue;
      k.m.rotation.y += dt * 3;
      if (!MT.on || P.dead || Math.hypot(P.x - k.x, P.z - k.z) > 1.1 || Math.abs(P.y + 1 - k.y) > 1.5) continue;
      k.got = true; k.m.visible = false; sfx(1000, .12, 'triangle', .05);
      const left = g.keys.filter(x => !x.got).length;
      if (left) toast(`🗝️ 열쇠 획득! ${left}개 남음`, 1200);
      else { g.gate.active = false; g.gate.mesh.visible = false; jingle(); toast('🚪 문이 열렸어요!', 1500); }
    }
  }
}
function updAdvSections(dt) {
  const T = W.hzT;
  updJets(T);
  updPistons(T, evOn('freeze') || advHazMul() === 0 ? 0 : dt);
  updSwitches(dt);
  updDrafts(dt);
  updKeys(dt);
}

/* =====================================================================
   12-S. 모험 공통 (저장 · 목숨 · 라운드 연결) · 원정
   ===================================================================== */
const ADV_MODES = ['story', 'endless', 'boss'];
const isAdv = () => ADV_MODES.includes(MT.mode);
const keepRest = () => isPrac() || isAdv();
const STAGES = [];
CHAPTERS.forEach(ch => ch.stages.forEach(s => STAGES.push(Object.assign({ ch }, s))));
function defAdv() {
  return { stars: {}, chest: {}, floor: 0, runs: 0, relics: {}, boss: {}, mats: {}, items: {}, slots: [], bench: {}, skill: '', skills: {}, ach: {}, n: { crafts: 0, skills: 0, crystals: 0 } };
}
/* 옛 저장에는 adv 가 없어요. 모르는 항목과 이상한 값은 버려요 */
function normAdv(v) {
  const a = defAdv();
  if (!v || typeof v !== 'object') return a;
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const num = (x, max) => clamp(Math.floor(+x) || 0, 0, max);
  const copy = (key, list, max) => { for (const it of list) { const n = num(obj(v[key])[it.id], max); if (n) a[key][it.id] = n; } };
  copy('stars', STAGES, 7); copy('chest', CHAPTERS, 1); copy('relics', RELICS, 999);
  copy('mats', MATS, 9999); copy('items', ITEMS, 999); copy('bench', BENCH, 4);
  copy('skills', SKILLS, 3); copy('ach', ADVACHS, 1);
  for (const g of GUARDIANS) {
    const r = obj(v.boss)[g.id];
    if (r) a.boss[g.id] = { w: num(r.w, 99999), best: Math.max(0, +r.best || 0) };
  }
  a.floor = num(v.floor, 99999); a.runs = num(v.runs, 999999);
  a.slots = Array.isArray(v.slots) ? v.slots.filter(id => ITEMS.some(i => i.id === id)).slice(0, 2) : [];
  a.skill = a.skills[v.skill] ? v.skill : '';
  for (const k in a.n) a.n[k] = num(obj(v.n)[k], 9999999);
  return a;
}
/* 원정 별은 비트로 저장해요: 1 클리어 · 2 시간 · 4 추락 */
const bitCount = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1);
const stageStars = id => bitCount(S.adv.stars[id] | 0);
const totalStars = () => STAGES.reduce((n, s) => n + stageStars(s.id), 0);
const chapterStars = ch => ch.stages.reduce((n, s) => n + stageStars(s.id), 0);
function stageOpen(id) {
  const i = STAGES.findIndex(s => s.id === id);
  return i === 0 || (i > 0 && (S.adv.stars[STAGES[i - 1].id] & 1) === 1);
}
/* 라운드 시작 전에 모험 설정을 만들어요. 잠겨 있으면 false */
function advPrepare(mode, arg) {
  if (!ADV_MODES.includes(mode)) return null;
  if (HB_MODES.includes(mode)) return hbPrepare(mode, arg);
  if (mode === 'story') {
    const s = STAGES.find(x => x.id === arg);
    if (!s || !stageOpen(arg)) { errSfx(); toast('🔒 앞의 원정을 먼저 클리어해요'); return false; }
    const lives = 3 + Math.floor(s.secs.length / 2);
    return { stage: s, lives, limit: s.par * 3 + 60, mu: s.mu.slice(), title: `${s.ch.em} ${s.n}` };
  }
  if (mode === 'boss') {
    const g = GUARDIANS.find(x => x.id === arg);
    if (!g || S.lvl < g.lvl) { errSfx(); toast(g ? `⭐ Lv.${g.lvl}부터 도전할 수 있어요` : '없는 수호자예요'); return false; }
    return { guard: g, lives: 3, limit: g.time, mu: [], title: `${g.em} ${g.n}` };
  }
  return { floor: 1, lives: 4, limit: 100, mu: [], relics: {}, bank: 0, title: '♾️ 무한 탑 1층' };
}
function advBuild(a) {
  if (a.hb) return hbBuild(a);
  if (a.stage) {
    const ids = a.stage.secs.map(secIdx);
    buildTower(hashStr('toh-story-' + a.stage.id), { secs: ids.length, pool: i => [ids[i]] });
  } else if (a.guard) {
    buildTower(hashStr('toh-boss-' + a.guard.id), { secs: 0 });
    buildArena(a.guard);
  } else buildStratum(a);
}
/* startRound 마지막에 호출: HUD · 특기 · 아이템 준비 */
function advStart() {
  const a = MT.adv;
  if (a) {
    MT.limit = a.limit + (S.rbp.time ? 30 : 0);
    MT.lives = a.lives;
    $('muTxt').textContent = a.title + (a.mu.length ? '  ' + a.mu.map(id => MUMAP[id].n).join(' ') : '');
    if (a.floor) applyFloorRelics();
  }
  $('bossBar').style.display = a && a.guard ? 'block' : 'none';
  resetKit();
  updAdvHud();
  hbStart();
}
function advCleanup() {
  MT.adv = null; BOSS = null;
  hbRemoveRival();
  $('bossBar').style.display = 'none'; $('lifeChip').style.display = 'none';
  $('ovAdv').classList.remove('on');
  $('kitBox').style.display = 'none';
}
function updAdvHud() {
  const el = $('lifeChip');
  el.style.display = MT.adv ? 'block' : 'none';
  if (!MT.adv) return;
  const txt = '❤️ ' + MT.lives + (MT.adv.floor ? ` · 🏢 ${MT.adv.floor}층 · 🏦 ${fmtInt(MT.adv.bank)}` : '');
  if (el.textContent !== txt) el.textContent = txt;
  if (BOSS) {
    $('secTxt').textContent = `${BOSS.def.em} 수정 ${BOSS.def.hp - BOSS.hp}/${BOSS.def.hp}`;
    $('bossF').style.width = (BOSS.hp / BOSS.def.hp * 100) + '%';
  }
  $('rankList').innerHTML = '';
  hbHud();
}
function advOnDeath() {
  if (!isAdv()) return;
  MT.lives = Math.max(0, MT.lives - 1);
  $('deathTip').textContent = MT.lives ? `남은 목숨 ${MT.lives}` : '목숨을 모두 잃었어요';
  $('deathTip').style.display = 'block';
  updAdvHud();
}
/* 부활 직전 확인: 목숨이 없으면 라운드를 끝내요 */
function advOutOfLives() {
  if (!isAdv() || MT.lives > 0) return false;
  P.dead = false; $('deathBox').style.display = 'none';
  endRound(false);
  return true;
}
function advResult(title, rows, buttons) {
  $('resT').textContent = title;
  $('resBody').innerHTML = rows.map(r => `<div class="row"><div class="tx"><b>${r[0]}</b></div><div style="font-weight:900">${r[1]}</div></div>`).join('')
    + buttons.map((b, i) => `<button class="btn ${i ? '' : 'g'}" data-res="${i}">${b[0]}</button>`).join('');
  $('resBody').querySelectorAll('[data-res]').forEach(el => { el.onclick = buttons[+el.dataset.res][1]; });
  $('ovResult').classList.add('on');
}
const backToAdv = () => { lobbyTab = 'adv'; toLobby(); };
function advEnd(win) {
  if (MT.adv.floor) return endlessEnd(win);
  MT.state = 'end'; MT.on = false;
  $('vendBox').style.display = 'none'; $('kitBox').style.display = 'none';
  if (win) bigJingle(); else dieSfx();
  if (MT.adv.hb) hbEnd(win); else if (MT.adv.guard) bossEnd(win); else storyEnd(win);
  checkAch(); saveNow(); afterRound();
}
function storyEnd(win) {
  const s = MT.adv.stage, old = S.adv.stars[s.id] | 0;
  let mask = 0;
  if (win) mask = 1 | (MT.t <= s.par ? 2 : 0) | (MT.falls <= s.falls ? 4 : 0);
  const fresh = bitCount((old | mask) ^ old);
  S.adv.stars[s.id] = old | mask;
  const idx = STAGES.findIndex(x => x.id === s.id);
  /* 새 별은 넉넉히, 다시 깨기는 조금 */
  const coin = win ? Math.floor((fresh * (90 + idx * 12) + 40) * coinMul()) : MT.secDone * 15;
  const drops = win ? giveMats(1 + fresh, s.secs.length >= 4) : '';
  S.coins += coin; addXp(win ? 40 + fresh * 30 : 10);
  const mark = (bit, text) => [text, mask & bit ? '⭐' : old & bit ? '★(이전)' : '☆'];
  const rows = [mark(1, '🏁 클리어'), mark(2, `⏱️ ${s.par}초 이내 (${Math.ceil(MT.t)}초)`), mark(4, `💥 추락 ${s.falls}번 이하 (${MT.falls}번)`), ['🪙 보상', '+' + fmtInt(coin + MT.coins)]];
  if (drops) rows.push(['🧰 재료', drops]);
  const next = STAGES[idx + 1], buttons = [];
  if (win && next) buttons.push(['⏭️ 다음: ' + next.n, () => startRound('story', next.id)]);
  buttons.push(['🔁 다시', () => startRound('story', s.id)], ['🧭 원정 목록', backToAdv]);
  advResult(win ? '🏆 원정 성공!' : '💀 원정 실패', rows, buttons);
}
function claimChest(id) {
  const ch = CHAPTERS.find(c => c.id === id);
  if (!ch || S.adv.chest[id] || chapterStars(ch) < 10) return false;
  S.adv.chest[id] = 1; S.coins += ch.coin; addMat('core', 2); addMat('gem', 6);
  jingle(); toast(`🎁 ${ch.n} 상자: 🪙${fmtInt(ch.coin)} · 🟣2 · 💠6`);
  saveNow(); renderLobby();
  return true;
}

/* =====================================================================
   12-T. 무한 탑 (층마다 3구간 · 유물 선택 · 보상 쌓아두기)
   ===================================================================== */
const RMAP = {}; RELICS.forEach(r => { RMAP[r.id] = r; });
/* 지금 판에서 모은 유물의 효과 합계 */
function relicSum(k) {
  const a = MT.on && MT.adv;
  if (!a || !a.relics) return 0;
  let n = 0;
  for (const id in a.relics) if (RMAP[id].k === k) n += RMAP[id].v * a.relics[id];
  return n;
}
function floorPool(floor) {
  if (floor <= 2) return POOL.low;
  if (floor <= 5) return POOL.mid.concat(poolOf(['switch', 'updraft']));
  return POOL.high;
}
function buildStratum(a) {
  const pool = floorPool(a.floor);
  buildTower((Math.random() * 1e9) | 0, { secs: 3, pool: () => pool });
}
function floorMutators(floor) {
  if (floor < 4 || floor % 2) return [];
  const ids = MUTATORS.map(m => m.id);
  const out = [ids.splice(ri(0, ids.length - 1), 1)[0]];
  if (floor >= 10) out.push(pick(ids));
  return out;
}
/* 층을 시작할 때 한 번 적용되는 유물 */
function applyFloorRelics() {
  MT.guard = Math.max(MT.guard, relicSum('ward'));
  for (let i = 0; i < relicSum('gear') && MT.gear.length < 3; i++) MT.gear.push(pick(GEARS).id);
  MT.limit = MT.adv.limit + relicSum('time') + (S.rbp.time ? 30 : 0);
  renderGearBar();
}
const floorReward = a => Math.floor((90 + a.floor * 35) * coinMul() * (1 + relicSum('coin') + relicSum('risk') * .6));
function relicChoices(a) {
  const pool = RELICS.filter(r => r.once || (a.relics[r.id] || 0) < r.max);
  const out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(ri(0, pool.length - 1), 1)[0]);
  return out;
}
/* 층 정상: 보상을 은행에 쌓고 유물을 고르게 해요 */
function floorClear() {
  const a = MT.adv, reward = floorReward(a);
  a.bank += reward;
  S.adv.floor = Math.max(S.adv.floor, a.floor);
  const drops = giveMats(1, a.floor % 3 === 0);
  if (a.floor % 5 === 0) { MT.lives++; feed('❤️ 5층 보너스: 목숨 +1', '#fca5a5'); }
  MT.state = 'pick';
  a.choices = relicChoices(a);
  bigJingle(); showRelicPick(reward, drops);
  addXp(25 + a.floor * 6); checkAch(); saveNow();
}
function showRelicPick(reward, drops) {
  const a = MT.adv;
  const cards = a.choices.map((r, i) => `<div class="row"><div class="em">${r.em}</div><div class="tx"><b>${r.n}${a.relics[r.id] ? ' ×' + a.relics[r.id] : ''}</b><small>${r.d}</small></div><button data-relic="${i}">선택</button></div>`).join('');
  $('advTitle').textContent = `🏢 ${a.floor}층 돌파!`;
  $('advBody').innerHTML = `<div class="stats"><span>🪙 층 보상 +${fmtInt(reward)}</span><span>🏦 쌓인 보상 ${fmtInt(a.bank)}</span><span>❤️ ${MT.lives}</span>${drops ? `<span>🧰 ${drops}</span>` : ''}</div><p style="font-size:12px;opacity:.85">유물을 하나 고르면 다음 층으로 가요. 지금 내리면 쌓인 보상을 모두 받고, 목숨을 다 잃으면 절반만 받아요.</p>${cards}<button class="btn y" id="advLeave">🪂 여기서 내려가기 (🪙 ${fmtInt(a.bank)})</button>`;
  $('advBody').querySelectorAll('[data-relic]').forEach(b => { b.onclick = () => takeRelic(+b.dataset.relic); });
  $('advLeave').onclick = () => { $('ovAdv').classList.remove('on'); endlessEnd(true); };
  $('ovAdv').classList.add('on');
}
function takeRelic(i) {
  const a = MT.adv, r = a && a.choices && a.choices[i];
  if (!r || MT.state !== 'pick') return false;
  a.relics[r.id] = (a.relics[r.id] || 0) + 1;
  S.adv.relics[r.id] = (S.adv.relics[r.id] || 0) + 1;
  if (r.k === 'life') MT.lives += r.v;
  a.choices = null;
  $('ovAdv').classList.remove('on');
  nextFloor();
  return true;
}
function nextFloor() {
  const a = MT.adv;
  a.floor++;
  a.limit = 100 + Math.min(60, a.floor * 5);
  a.title = `♾️ 무한 탑 ${a.floor}층`;
  a.mu = floorMutators(a.floor);
  MT.mu = a.mu;
  buildStratum(a);
  scene.fog.near = muHas('fog') ? 6 : 80; scene.fog.far = muHas('fog') ? 55 : 260;
  MT.t = 0; MT.secDone = 0; MT.lastRest = 0; MT.paid = 0; MT.cp = null; MT.fallY = -22; MT.secStart = MT.clock;
  P.x = 0; P.y = .05; P.z = 0; P.vx = P.vy = P.vz = 0; P.safe = null; P.ground = null; P.trowel = null; P.trowelT = 0; P.shield = 0;
  avP.shield.visible = false; cam.yaw = 0; cam.camY = 0;
  KIT.hist.length = 0; KIT.netOn = false;
  MT.splits = []; MT.fallsBy = []; marks = []; resetFlow(); addEdges(); aimAt(0, true); AIM.rest = 0;
  applyFloorRelics();
  MT.state = 'count'; MT.cnt = 2.2;
  $('muTxt').textContent = a.title + (a.mu.length ? '  ' + a.mu.map(id => MUMAP[id].n).join(' ') : '');
  buildTicks(); updAdvHud(); updHUD();
}
function endlessEnd(safe) {
  const a = MT.adv;
  MT.state = 'end'; MT.on = false;
  $('kitBox').style.display = 'none'; $('ovAdv').classList.remove('on');
  const coin = safe ? a.bank : Math.floor(a.bank / 2);
  const cleared = S.adv.floor;
  S.coins += coin; S.adv.runs++;
  if (safe) bigJingle(); else dieSfx();
  const owned = Object.keys(a.relics).map(id => RMAP[id].em + (a.relics[id] > 1 ? '×' + a.relics[id] : '')).join(' ');
  advResult(safe ? '🪂 무사히 내려왔어요' : '💀 무한 탑 종료', [
    ['🏢 도달한 층', a.floor + '층'], ['🏆 최고 돌파', cleared + '층'],
    ['🏦 받은 보상', '🪙 ' + fmtInt(coin) + (safe ? '' : ' (절반)')], ['🧿 유물', owned || '없음'], ['💥 추락', MT.falls]
  ], [['🔁 처음부터', () => startRound('endless')], ['🧭 모험 목록', backToAdv]]);
  checkAch(); saveNow(); afterRound();
}

/* =====================================================================
   12-U. 수호자 전투 (넓은 경기장 · 예고 공격 · 수정으로 반격)
   ===================================================================== */
let BOSS = null;
const AR = 13;
const ATKN = { rock: '🪨 낙석! 붉은 칸을 피해요', ring: '⭕ 충격파! 점프해서 넘어요', lane: '🟥 돌진로! 빨간 길에서 벗어나요', beam: '🚨 회전 광선! 뛰어넘어요', orb: '🔮 추적 구슬! 계속 움직여요' };
function buildArena(def) {
  addBox(0, -.55, 0, AR, .5, AR, 'solid', '#334155');
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(BOX, mat(def.col), 1.2, 3, 1.2, x * (AR + 1), 1, z * (AR + 1), W.group);
  const body = new THREE.Group();
  mesh(BOX, mat(def.col), 4.5, 4.5, 3, 0, 0, 0, body);
  mesh(BOX, mat(def.col), 2.6, 2.2, 2.4, 0, 3.4, 0, body);
  for (const s of [-1, 1]) {
    mesh(SPH, basic('#fef08a'), .35, .35, .35, s * .65, 3.6, 1.25, body);
    mesh(BOX, mat('#1e293b'), 1.3, 3.6, 1.3, s * 3.4, -.4, 0, body);
  }
  body.position.set(0, 3.5, -AR - 4);
  W.group.add(body);
  const red = basic('#dc2626', .4), solidRed = basic('#ef4444');
  const rocks = [];
  for (let i = 0; i < 10; i++) {
    const mark = mesh(BOX, red, 3.2, .06, 3.2, 0, .02, 0, W.group), rock = mesh(BOX, mat('#78716c'), 2.8, 2.2, 2.8, 0, 20, 0, W.group);
    mark.visible = rock.visible = false;
    rocks.push({ mark, rock, t: 0, x: 0, z: 0, live: false });
  }
  const ringGeo = new THREE.TorusGeometry(1, .035, 6, 48);
  const rings = [0, 1].map(() => {
    const m = mesh(ringGeo, basic('#fb923c'), 1, 1, 6, 0, .45, 0, W.group);
    m.rotation.x = Math.PI / 2; m.visible = false;
    return { m, r: 0, live: false };
  });
  const lanes = [0, 1, 2].map(() => {
    const m = mesh(BOX, red, 4, .08, AR * 2, 0, .04, 0, W.group);
    m.visible = false;
    return { m, t: 0, v: 0, alongX: false, live: false };
  });
  const beam = mesh(BOX, solidRed, AR * 2.6, .35, .35, 0, .55, 0, W.group);
  beam.visible = false;
  const orbs = [0, 1, 2].map(() => {
    const m = mesh(SPH, basic('#c084fc'), .65, .65, .65, 0, 1, 0, W.group);
    m.visible = false;
    return { m, t: 0, vx: 0, vz: 0, live: false };
  });
  const crystal = mesh(SPH, basic('#22d3ee'), .55, 1, .55, 0, 1.2, 0, W.group);
  mesh(BOX, basic('#a5f3fc', .35), .5, 8, .5, 0, 3, 0, crystal);
  BOSS = { def, body, rocks, rings, lanes, beam: { m: beam, a: 0, t: 0, w: 1.3, live: false }, orbs, crystal, hp: def.hp, cd: 3, t: 0, rage: false, flash: 0 };
  spawnCrystal();
}
function spawnCrystal() {
  let x = 0, z = 0;
  for (let i = 0; i < 12; i++) {
    x = rnd(-AR + 2, AR - 2); z = rnd(-AR + 2, AR - 2);
    if (Math.hypot(x - P.x, z - P.z) > 9) break;
  }
  BOSS.crystal.position.set(x, 1.2, z);
}
function clearAttacks() {
  if (!BOSS) return;
  for (const r of BOSS.rocks) { r.live = false; r.mark.visible = r.rock.visible = false; }
  for (const r of BOSS.rings) { r.live = false; r.m.visible = false; }
  for (const l of BOSS.lanes) { l.live = false; l.m.visible = false; }
  for (const o of BOSS.orbs) { o.live = false; o.m.visible = false; }
  BOSS.beam.live = false; BOSS.beam.m.visible = false;
  BOSS.cd = 2.5;
}
const ATTACK = {
  rock() {
    let n = BOSS.rage ? 7 : 5;
    for (const r of BOSS.rocks) {
      if (r.live || n <= 0) continue;
      /* 첫 바위는 플레이어가 갈 곳을 노려요 */
      const aim = n === (BOSS.rage ? 7 : 5);
      r.x = clamp(aim ? P.x + P.vx * .5 : rnd(-AR, AR), -AR + 1.5, AR - 1.5);
      r.z = clamp(aim ? P.z + P.vz * .5 : rnd(-AR, AR), -AR + 1.5, AR - 1.5);
      r.t = 1.5 + n * .08; r.live = true; n--;
      r.mark.position.set(r.x, .04, r.z); r.mark.visible = r.rock.visible = true;
    }
  },
  ring() {
    const r = BOSS.rings.find(x => !x.live);
    if (!r) return;
    r.r = .5; r.live = true; r.m.visible = true;
    slide(200, 60, .6, 'sawtooth', .05);
  },
  lane() {
    let n = BOSS.rage ? 3 : 2;
    for (const l of BOSS.lanes) {
      if (l.live || n <= 0) continue;
      l.alongX = Math.random() < .5;
      const own = l.alongX ? P.z : P.x;
      l.v = clamp(n === 1 ? own : rnd(-AR + 2, AR - 2), -AR + 2, AR - 2);
      l.t = 1.7 + n * .25; l.live = true; n--;
      l.m.position.set(l.alongX ? 0 : l.v, .04, l.alongX ? l.v : 0);
      l.m.rotation.y = l.alongX ? Math.PI / 2 : 0;
      l.m.scale.set(4, .08, AR * 2); l.m.visible = true;
    }
  },
  beam() {
    const b = BOSS.beam;
    if (b.live) return;
    b.live = true; b.t = 6;
    /* 플레이어에게서 가장 먼 각도에서 시작해요 */
    b.a = Math.atan2(-P.z, P.x) + Math.PI / 2;
    b.w = (BOSS.rage ? 1.7 : 1.25) * (Math.random() < .5 ? -1 : 1);
    b.m.visible = true;
  },
  orb() {
    const o = BOSS.orbs.find(x => !x.live);
    if (!o) return;
    o.live = true; o.t = BOSS.rage ? 8 : 6.5; o.vx = o.vz = 0;
    o.m.position.set(rnd(-6, 6), 1, -AR); o.m.visible = true;
  }
};
function bossAttack(id) {
  if (!BOSS || !ATTACK[id]) return false;
  ATTACK[id]();
  toast(ATKN[id], 1300); sfx(240, .15, 'square', .04);
  BOSS.flash = .4;
  return true;
}
function updRocks(dt) {
  for (const r of BOSS.rocks) {
    if (!r.live) continue;
    r.t -= dt;
    r.rock.position.set(r.x, 1.1 + Math.max(0, r.t) * 14, r.z);
    if (r.t > -.35) continue;
    r.live = false; r.mark.visible = r.rock.visible = false;
    puff(r.x, .8, r.z, '#a8a29e', 6, 4, .35); shake(.12);
  }
}
function updAttacks(dt) {
  updRocks(dt);
  for (const r of BOSS.rings) {
    if (!r.live) continue;
    r.r += dt * (BOSS.rage ? 11 : 8.5);
    r.m.scale.set(r.r, r.r, 6);
    if (r.r > AR * 1.5) { r.live = false; r.m.visible = false; }
  }
  for (const l of BOSS.lanes) {
    if (!l.live) continue;
    l.t -= dt;
    /* t < 0 부터 0.35초 동안 실제로 때려요 */
    if (l.t < 0 && l.m.scale.y < 1) { l.m.scale.y = 2.4; l.m.position.y = 1.2; sfx(110, .2, 'sawtooth', .05); shake(.2); }
    if (l.t < -.35) { l.live = false; l.m.visible = false; }
  }
  const b = BOSS.beam;
  if (b.live) {
    b.t -= dt;
    if (b.t < 5) b.a += b.w * dt;
    b.m.rotation.y = b.a;
    /* 처음 1초는 깜빡이는 예고 */
    b.m.visible = b.t < 5 || Math.floor(b.t * 10) % 2 === 0;
    if (b.t <= 0) { b.live = false; b.m.visible = false; }
  }
  for (const o of BOSS.orbs) {
    if (!o.live) continue;
    o.t -= dt;
    const p = o.m.position, dx = P.x - p.x, dz = P.z - p.z, d = Math.hypot(dx, dz) || 1;
    const sp = BOSS.rage ? 7 : 5.6;
    o.vx += (dx / d * sp - o.vx) * Math.min(1, dt * 1.6); o.vz += (dz / d * sp - o.vz) * Math.min(1, dt * 1.6);
    p.x += o.vx * dt; p.z += o.vz * dt; p.y += (P.y + 1 - p.y) * Math.min(1, dt * 3);
    if (o.t <= 0) { o.live = false; o.m.visible = false; puff(p.x, p.y, p.z, '#c084fc', 8, 3); }
  }
}
function bossHit() {
  if (!BOSS) return '';
  for (const r of BOSS.rocks) if (r.live && r.t < .08 && Math.abs(P.x - r.x) < 1.6 && Math.abs(P.z - r.z) < 1.6 && P.y < 2.4) return 'boss';
  for (const r of BOSS.rings) if (r.live && P.y < .7 && Math.abs(Math.hypot(P.x, P.z) - r.r) < .55) return 'boss';
  for (const l of BOSS.lanes) if (l.live && l.t < 0 && Math.abs((l.alongX ? P.z : P.x) - l.v) < 2 + PW * .5 && P.y < 2.5) return 'boss';
  const b = BOSS.beam;
  if (b.live && b.t < 5 && P.y < .72) {
    const lz = P.x * Math.sin(b.a) + P.z * Math.cos(b.a);
    if (Math.abs(lz) < .18 + PW) return 'boss';
  }
  for (const o of BOSS.orbs) {
    const p = o.m.position;
    if (o.live && Math.hypot(P.x - p.x, P.y + 1 - p.y, P.z - p.z) < 1) return 'boss';
  }
  return '';
}
function breakCrystal() {
  const p = BOSS.crystal.position;
  BOSS.hp--; S.adv.n.crystals++;
  puff(p.x, p.y, p.z, '#22d3ee', 18, 6, .35); jingle(); shake(.2);
  BOSS.flash = .8;
  if (BOSS.hp <= 0) return endRound(true);
  if (!BOSS.rage && BOSS.hp <= BOSS.def.hp / 2) {
    BOSS.rage = true;
    banner('😡 분노!', '#f87171', 1500, '공격이 거세져요');
  } else toast(`💠 명중! 수정 ${BOSS.hp}개 남음`, 1100);
  /* 세 번째 수정마다 장비 보급 */
  if (BOSS.hp % 3 === 0 && MT.gear.length < 3) { MT.gear.push(pick(['speed', 'grav', 'shield', 'rocket'])); renderGearBar(); }
  spawnCrystal();
}
function updBoss(dt) {
  if (!BOSS || MT.state !== 'run') return;
  BOSS.t += dt;
  const body = BOSS.body;
  body.position.y = 3.5 + Math.sin(BOSS.t * 1.7) * .5;
  body.position.x = Math.sin(BOSS.t * .45) * 6;
  BOSS.flash = Math.max(0, BOSS.flash - dt);
  body.scale.setScalar(1 + BOSS.flash * .2 + (BOSS.rage ? .12 : 0));
  const c = BOSS.crystal;
  c.rotation.y += dt * 2;
  const slow = advHazMul();
  updAttacks(dt * slow);
  BOSS.cd -= dt * slow;
  if (BOSS.cd <= 0) {
    BOSS.cd = BOSS.def.gap * (BOSS.rage ? .72 : 1);
    bossAttack(pick(BOSS.def.atk));
  }
  if (!P.dead && Math.hypot(P.x - c.position.x, P.z - c.position.z) < 1.3 && P.y < 2.8) breakCrystal();
}
function bossEnd(win) {
  const g = MT.adv.guard, rec = S.adv.boss[g.id] || { w: 0, best: 0 };
  const first = !rec.w;
  let coin = (g.hp - (BOSS ? BOSS.hp : g.hp)) * 20, drops = '';
  if (win) {
    rec.w++;
    if (!rec.best || MT.t < rec.best) rec.best = Math.round(MT.t * 10) / 10;
    coin = g.coin * (first ? 2 : 1) * (MT.falls ? 1 : 1.5);
    const cores = (first ? 2 : 1) + (MT.falls ? 0 : 1);
    addMat('core', cores);
    drops = `🟣×${cores} ` + giveMats(3, true);
    S.adv.boss[g.id] = rec;
    dailyRobux('boss-' + g.id, 2);
  }
  coin = Math.floor(coin * coinMul());
  S.coins += coin; addXp(win ? 80 + g.hp * 10 : 20);
  const rows = [['💠 부순 수정', `${g.hp - (BOSS ? BOSS.hp : g.hp)} / ${g.hp}`], ['⏱️ 시간', fmtClock(MT.t)], ['🪙 보상', '+' + fmtInt(coin + MT.coins)]];
  if (win) rows.push(['🧰 재료', drops], ['🏅 최고 기록', rec.best.toFixed(1) + '초' + (first ? ' · 첫 격파 2배' : '')]);
  if (win && !MT.falls) rows.push(['✨ 무피해', '보상 1.5배']);
  advResult(win ? `🏆 ${g.n} 격파!` : '💀 패배', rows, [['🔁 재도전', () => startRound('boss', g.id)], ['🧭 모험 목록', backToAdv]]);
}

/* =====================================================================
   12-V. 특기 · 제작 아이템 · 공방
   ===================================================================== */
const SKMAP = {}; SKILLS.forEach(s => { SKMAP[s.id] = s; });
const ITMAP = {}; ITEMS.forEach(i => { ITMAP[i.id] = i; });
/* 라운드 동안만 쓰는 상태 */
const KIT = { cd: 0, dashT: 0, dx: 0, dz: 0, hoverT: 0, slowT: 0, chuteT: 0, shoesT: 0, jamT: 0, netOn: false, used: {}, hist: [], histT: 0, sig: '' };
/* 오늘의 탑은 모두 같은 조건, 맨손 등반 카드는 도구 금지 */
const kitAllowed = () => MT.mode !== 'daily' && !cardOn('nogear') && !(MT.adv && MT.adv.noKit);
const skillLv = id => S.adv.skills[id] | 0;
const skillCd = s => s.cd * (1 - (skillLv(s.id) - 1) * .12) * Math.max(.3, 1 - relicSum('cd'));
const itemUses = () => 1 + (S.adv.bench.belt | 0);
function resetKit() {
  Object.assign(KIT, { cd: 0, dashT: 0, hoverT: 0, slowT: 0, chuteT: 0, shoesT: 0, jamT: 0, netOn: false, used: {}, histT: 0, sig: '' });
  KIT.hist.length = 0;
  renderKit();
}
function renderKit() {
  const el = $('kitBox');
  if (!MT.on || !kitAllowed()) { el.style.display = 'none'; return; }
  const buttons = [];
  for (const id of S.adv.slots) {
    const it = ITMAP[id], have = S.adv.items[id] | 0, left = itemUses() - (KIT.used[id] | 0);
    const n = Math.max(0, Math.min(have, left));
    buttons.push(`<button data-item="${id}" class="${n ? '' : 'off'}" title="${it.n}">${it.em}<small>${n}</small></button>`);
  }
  const s = SKMAP[S.adv.skill];
  if (s) buttons.push(`<button data-skill="1" id="skillBtn" class="sk${KIT.cd > 0 ? ' off' : ''}">${s.em}<small>${KIT.cd > 0 ? Math.ceil(KIT.cd) : 'E'}</small></button>`);
  el.innerHTML = buttons.join('');
  el.style.display = buttons.length ? 'flex' : 'none';
  el.querySelectorAll('button').forEach(b => {
    b.addEventListener('pointerdown', e => {
      e.stopPropagation(); e.preventDefault();
      if (b.dataset.skill) useSkill(); else useItem(b.dataset.item);
    });
  });
}
function useSkill() {
  const s = SKMAP[S.adv.skill];
  if (!s || !MT.on || MT.state !== 'run' || P.dead || !kitAllowed()) return false;
  if (KIT.cd > 0) { toast(`⏳ ${Math.ceil(KIT.cd)}초 뒤에 쓸 수 있어요`, 800); return false; }
  const lv = skillLv(s.id);
  if (s.id === 'dash') {
    const a = avatar.rotation.y;
    KIT.dx = -Math.sin(cam.fp ? cam.yaw : a); KIT.dz = -Math.cos(cam.fp ? cam.yaw : a);
    KIT.dashT = .2 + lv * .02;
  } else if (s.id === 'hover') KIT.hoverT = 1.1 + lv * .3;
  else if (s.id === 'slow') KIT.slowT = 4 + lv;
  else {
    /* 되감기: 약 3초 전에 서 있던 발판 */
    const past = KIT.hist[0];
    if (!past) { toast('아직 되감을 기록이 없어요', 900); return false; }
    puff(P.x, P.y + 1, P.z, '#93c5fd', 12, 3);
    P.x = past.x; P.y = past.y + .05; P.z = past.z; P.vx = P.vy = P.vz = 0; P.ground = null; P.grounded = false;
    P.shield = Math.max(P.shield, .8); avP.shield.visible = true; cam.camY = P.y;
    KIT.hist.length = 0;
  }
  KIT.cd = skillCd(s); S.adv.n.skills++;
  slide(400, 1100, .2, 'triangle', .05); puff(P.x, P.y + .8, P.z, '#e0f2fe', 8, 3);
  renderKit();
  return true;
}
const ITEMFX = {
  chute() { KIT.chuteT = 10; },
  shoes() { KIT.shoesT = 12; },
  jam() { KIT.jamT = 6; },
  sand() { if (isPrac()) return '시간 제한이 없는 모드예요'; MT.t = Math.max(0, MT.t - 30); },
  vac() {
    let n = 0;
    for (const g of W.gems) if (!g.taken && !g.star && Math.hypot(g.x - P.x, g.y - P.y, g.z - P.z) < 25) { collectGem(g); n++; }
    if (!n) return '주변에 동전이 없어요';
    toast(`🌪️ 동전 ${n}개 회수!`, 1200);
  },
  net() { if (KIT.netOn) return '이미 그물이 펼쳐져 있어요'; KIT.netOn = true; },
  heart() { if (!isAdv()) return '모험 모드에서만 쓸 수 있어요'; MT.lives++; updAdvHud(); },
  box() {
    if (MT.gear.length >= 3) return '장비 칸이 가득 찼어요';
    while (MT.gear.length < 3) MT.gear.push(pick(GEARS).id);
    renderGearBar();
  }
};
function useItem(id) {
  const it = ITMAP[id];
  if (!it || !MT.on || MT.state !== 'run' || P.dead || !kitAllowed() || !S.adv.slots.includes(id)) return false;
  if ((S.adv.items[id] | 0) < 1) { toast('가진 게 없어요. 공방에서 만들어요', 1100); return false; }
  if ((KIT.used[id] | 0) >= itemUses()) { toast('이번 라운드에는 더 쓸 수 없어요', 1100); return false; }
  /* 효과가 없는 상황이면 문자열을 돌려주고 아이템은 그대로 둬요 */
  const refuse = ITEMFX[id]();
  if (refuse) { errSfx(); toast(refuse, 1100); return false; }
  S.adv.items[id]--; KIT.used[id] = (KIT.used[id] | 0) + 1;
  feed(`${it.em} ${it.n} 사용!`, '#a5f3fc'); jingle();
  renderKit();
  return true;
}
/* 안전 그물: 낙하나 용암으로 죽기 직전에 마지막 발판으로 */
function netSave(why) {
  if (!KIT.netOn || (why !== 'fall' && why !== 'lava') || !P.safe) return false;
  if (why === 'lava' && P.safe.y < W.lavaY + 1) return false;
  KIT.netOn = false;
  P.x = P.safe.x; P.y = P.safe.y + .1; P.z = P.safe.z; P.vx = P.vy = P.vz = 0; P.shield = Math.max(P.shield, 1.5); avP.shield.visible = true;
  cam.camY = P.y; toast('🕸️ 안전 그물이 구해줬어요!'); slide(200, 800, .3, 'triangle', .06);
  return true;
}
/* 움직이는 장애물 속도 배율: 방해기 · 시간 늦추기 · 유물 */
function advHazMul() {
  if (!MT.on) return 1;
  if (KIT.jamT > 0) return 0;
  return (KIT.slowT > 0 ? .4 : 1) * Math.max(.4, 1 - relicSum('slow') + relicSum('risk') * .15) * (1 - blessSum('slow') + blessSum('risk') * .25);
}
const advSpeedMul = () => 1 + relicSum('speed') + blessSum('speed') + flowSpeed();
const advJumpMul = () => 1 + relicSum('jump') + blessSum('jump') + (KIT.shoesT > 0 ? .22 : 0);
const advGravMul = () => Math.max(.5, 1 - relicSum('grav'));
/* 물리 한 단계 뒤에 특기·아이템의 속도를 덮어써요 */
function kitPhys() {
  if (P.launchT > 0) { P.launchT -= 1 / 120; P.vx = P.launchX; P.vz = P.launchZ; }
  if (KIT.dashT > 0) { P.vx = KIT.dx * 27; P.vz = KIT.dz * 27; P.vy = Math.max(P.vy, 0); }
  if (P.launchT > 0) return;
  if (KIT.hoverT > 0 && P.vy < 0) P.vy = 0;
  if (KIT.chuteT > 0 && P.vy < -4.5) P.vy = -4.5;
}
function updKit(dt) {
  const before = Math.ceil(KIT.cd);
  KIT.cd = Math.max(0, KIT.cd - dt);
  if (KIT.dashT > 0) { KIT.dashT -= dt; if (KIT.dashT <= 0) { P.vx *= .3; P.vz *= .3; } }
  for (const k of ['hoverT', 'slowT', 'chuteT', 'shoesT', 'jamT']) KIT[k] = Math.max(0, KIT[k] - dt);
  KIT.histT -= dt;
  if (KIT.histT <= 0) {
    KIT.histT = .5;
    if (P.grounded && P.safe) {
      KIT.hist.push({ x: P.safe.x, y: P.safe.y, z: P.safe.z });
      if (KIT.hist.length > 6) KIT.hist.shift();
    }
  }
  /* 버튼은 숫자가 바뀔 때만 고쳐요 */
  if (before !== Math.ceil(KIT.cd)) {
    const b = $('skillBtn');
    if (b) { b.classList.toggle('off', KIT.cd > 0); b.lastChild.textContent = KIT.cd > 0 ? Math.ceil(KIT.cd) : 'E'; }
  }
  const fx = [['🕊️', KIT.hoverT], ['🐌', KIT.slowT], ['🪂', KIT.chuteT], ['🥾', KIT.shoesT], ['📡', KIT.jamT]].filter(x => x[1] > 0).map(x => x[0] + Math.ceil(x[1])).join(' ') + (KIT.netOn ? ' 🕸️' : '');
  if (fx !== KIT.sig) { KIT.sig = fx; $('kitChip').textContent = fx; $('kitChip').style.display = fx ? 'block' : 'none'; }
}
function addMat(id, n) { S.adv.mats[id] = Math.min(9999, (S.adv.mats[id] | 0) + n); }
/* 재료 n개를 무작위로 (rare 면 수정 가루 확률 증가). 표시용 문자열을 돌려줘요 */
function giveMats(n, rare) {
  const got = {};
  for (let i = 0; i < n; i++) {
    const r = Math.random();
    const id = r < (rare ? .35 : .15) ? 'gem' : r < .65 ? 'bolt' : 'spring';
    got[id] = (got[id] || 0) + 1; addMat(id, 1);
  }
  return MATS.filter(m => got[m.id]).map(m => m.em + '×' + got[m.id]).join(' ');
}
/* 구간 통과 보상 재료 (훈련장은 낮은 확률) */
function sectionDrop() {
  const s = W.secs[MT.lastRest - 1];
  if (!s) return;
  const hard = SECTIONS[s.id].hard;
  if (MT.mode === 'train' && Math.random() > .25) return;
  if (Math.random() > .35 + hard * .12) return;
  const n = 1 + (Math.random() < (S.adv.bench.sieve | 0) * .15 ? 1 : 0);
  feed('🧰 재료 ' + giveMats(n, hard >= 4), '#cbd5e1');
}
const canPay = (cost, mul) => Object.keys(cost).every(k => (S.adv.mats[k] | 0) >= cost[k] * (mul || 1));
const pay = (cost, mul) => { for (const k in cost) S.adv.mats[k] -= cost[k] * (mul || 1); };
const costText = (cost, mul) => Object.keys(cost).map(k => { const m = MATS.find(x => x.id === k); return `${m.em}${S.adv.mats[k] | 0}/${cost[k] * (mul || 1)}`; }).join(' ');
function craft(id) {
  const it = ITMAP[id];
  if (!it || !canPay(it.cost)) { errSfx(); toast('재료가 부족해요'); return false; }
  pay(it.cost);
  const n = 1 + (Math.random() < (S.adv.bench.press | 0) * .12 ? 1 : 0);
  S.adv.items[id] = Math.min(999, (S.adv.items[id] | 0) + n);
  S.adv.n.crafts++;
  /* 빈 칸이 있으면 바로 챙겨요 */
  if (!S.adv.slots.includes(id) && S.adv.slots.length < 2) S.adv.slots.push(id);
  jingle(); toast(`${it.em} ${it.n} ${n}개 제작!`, 1200);
  checkAch(); saveNow(); renderLobby();
  return true;
}
function buildBench(id) {
  const b = BENCH.find(x => x.id === id);
  if (!b) return false;
  const lv = S.adv.bench[id] | 0;
  if (lv >= b.max) return false;
  if (!canPay(b.cost, lv + 1)) { errSfx(); toast('재료가 부족해요'); return false; }
  pay(b.cost, lv + 1); S.adv.bench[id] = lv + 1;
  bigJingle(); saveNow(); renderLobby();
  return true;
}
function toggleSlot(id) {
  const i = S.adv.slots.indexOf(id);
  if (i >= 0) S.adv.slots.splice(i, 1);
  else if (S.adv.slots.length < 2) S.adv.slots.push(id);
  else { toast('아이템은 2칸까지 챙길 수 있어요'); return; }
  sfx(600, .05); saveNow(); renderLobby();
}
const skillPrice = s => Math.floor(s.price * Math.pow(1.7, skillLv(s.id)));
function pickSkill(id) {
  const s = SKMAP[id];
  if (!s) return false;
  if (!skillLv(id)) return buySkill(id);
  S.adv.skill = S.adv.skill === id ? '' : id;
  sfx(600, .05); saveNow(); renderLobby();
  return true;
}
function buySkill(id) {
  const s = SKMAP[id];
  if (!s || skillLv(id) >= 3) return false;
  const c = skillPrice(s);
  if (S.coins < c) { errSfx(); toast('동전이 부족해요'); return false; }
  S.coins -= c; S.adv.skills[id] = skillLv(id) + 1; S.adv.skill = id;
  jingle(); saveNow(); renderLobby();
  return true;
}

/* =====================================================================
   12-W. 모험 · 공방 로비 화면 · 모험 업적
   ===================================================================== */
let advView = 'story';
const ADVVIEWS = [['story', '🗺️ 원정'], ['endless', '♾️ 무한 탑'], ['boss', '👹 수호자'], ['goal', '🎖️ 모험 업적']];
const subTabs = (list, cur, attr) => `<div class="subtabs">${list.map(v => `<button ${attr}="${v[0]}" class="${v[0] === cur ? 'on' : ''}">${v[1]}</button>`).join('')}</div>`;
function advStoryHtml() {
  let h = `<div class="stats"><span>⭐ 원정 별 ${totalStars()}/${STAGES.length * 3}</span><span>목숨 안에 돌파 · 떨어지면 마지막 쉼터에서</span></div>`;
  for (const ch of CHAPTERS) {
    const n = chapterStars(ch), got = S.adv.chest[ch.id];
    const chest = got ? '<button class="dis">받음</button>' : n >= 10 ? `<button data-chest="${ch.id}">상자 열기</button>` : `<button class="dis">★${n}/10</button>`;
    h += `<div class="row chap"><div class="em">${ch.em}</div><div class="tx"><b>${ch.n}</b><small>별 10개 상자: 🪙${fmtInt(ch.coin)} + 재료</small></div>${chest}</div>`;
    for (const s of ch.stages) {
      const open = stageOpen(s.id), mask = S.adv.stars[s.id] | 0;
      /* 아직 잠긴 장은 첫 줄만 보여줘서 목록을 짧게 */
      if (!open && s !== ch.stages[0]) continue;
      const stars = [1, 2, 4].map(b => mask & b ? '⭐' : '☆').join('');
      const secs = s.secs.map(id => SECTIONS[secIdx(id)].em).join('');
      const mu = s.mu.map(id => MUMAP[id].n).join(' ');
      h += `<div class="row${open ? '' : ' lock'}"><div class="tx"><b>${s.n} ${stars}</b><small>${secs} · ⏱️${s.par}초 · 추락 ${s.falls} 이하${mu ? ' · ' + mu : ''}</small></div>${open ? `<button data-stage="${s.id}">출발</button>` : '<button class="dis">잠김</button>'}</div>`;
    }
  }
  return h;
}
function advEndlessHtml() {
  const seen = RELICS.filter(r => S.adv.relics[r.id]).length;
  let h = `<div class="stats"><span>🏆 최고 돌파 ${S.adv.floor}층</span><span>🎮 도전 ${S.adv.runs}번</span><span>🧿 유물 ${seen}/${RELICS.length}</span></div>
  <p style="font-size:12px;opacity:.85;line-height:1.5">3구간짜리 층을 계속 올라가요. 층마다 유물을 하나 고르고, 4층부터는 변덕이 섞여요. 목숨 4개로 시작하고 5층마다 하나를 돌려받아요.</p>
  <button class="bigbtn" data-endless="1">♾️ 무한 탑 오르기</button><h3>🧿 유물 도감</h3>`;
  for (const r of RELICS) {
    const n = S.adv.relics[r.id] | 0;
    h += `<div class="row${n ? '' : ' lock'}"><div class="em">${n ? r.em : '❔'}</div><div class="tx"><b>${n ? r.n : '???'}</b><small>${n ? r.d + ' · 지금까지 ' + n + '번 선택' : '무한 탑에서 골라 보세요'}</small></div></div>`;
  }
  return h;
}
function advBossHtml() {
  let h = '<p style="font-size:12px;opacity:.85;line-height:1.5">경기장에서 파란 수정을 부수면 수호자가 약해져요. 붉은 예고를 보고 피하세요. 무피해 격파는 보상 1.5배!</p>';
  for (const g of GUARDIANS) {
    const r = S.adv.boss[g.id], open = S.lvl >= g.lvl;
    const atk = g.atk.map(a => ATKN[a].split(' ')[0]).join('');
    h += `<div class="row${open ? '' : ' lock'}"><div class="em">${g.em}</div><div class="tx"><b>${g.n}</b><small>수정 ${g.hp} · 공격 ${atk} · 🪙${fmtInt(g.coin)}<br>${r ? `격파 ${r.w}번 · 최고 ${r.best.toFixed(1)}초` : '첫 격파 보상 2배'}</small></div>${open ? `<button data-boss="${g.id}">도전</button>` : `<button class="dis">Lv.${g.lvl}</button>`}</div>`;
  }
  return h;
}
function advValues() {
  return {
    stars: totalStars(), floor: S.adv.floor, relics: RELICS.filter(r => S.adv.relics[r.id]).length,
    bosses: GUARDIANS.filter(g => S.adv.boss[g.id] && S.adv.boss[g.id].w).length,
    crafts: S.adv.n.crafts, skills: S.adv.n.skills, crystals: S.adv.n.crystals
  };
}
function advGoalHtml() {
  const val = advValues();
  return ADVACHS.map(a => {
    const v = Math.min(a.v, val[a.k]), done = S.adv.ach[a.id];
    const btn = done ? '<button class="dis">완료</button>' : v >= a.v ? `<button data-aach="${a.id}">받기</button>` : '<button class="dis">진행중</button>';
    return `<div class="row"><div class="em">${done ? '🎖️' : '🔒'}</div><div class="tx"><b>${a.n}</b><small>${ADVKEY[a.k]} ${v}/${a.v} · 🪙${fmtInt(a.coin)}</small><div class="pbar"><b style="width:${v / a.v * 100}%"></b></div></div>${btn}</div>`;
  }).join('');
}
function claimAdvAch(id) {
  const a = ADVACHS.find(x => x.id === id);
  if (!a || S.adv.ach[id] || advValues()[a.k] < a.v) return false;
  S.adv.ach[id] = 1; S.coins += a.coin; addXp(60);
  bigJingle(); saveNow(); renderLobby();
  return true;
}
function lobbyAdv() {
  const body = { story: advStoryHtml, endless: advEndlessHtml, boss: advBossHtml, goal: advGoalHtml }[advView]();
  return subTabs(ADVVIEWS, advView, 'data-av') + body;
}
let craftView = 'item';
const CRAFTVIEWS = [['item', '🧪 아이템'], ['skill', '✨ 특기'], ['bench', '🏭 설비']];
function craftItemHtml() {
  let h = `<p style="font-size:12px;opacity:.85">챙긴 아이템 ${S.adv.slots.length}/2 · 라운드마다 종류별 ${itemUses()}번 사용 (오늘의 탑 제외)</p>`;
  for (const it of ITEMS) {
    const on = S.adv.slots.includes(it.id), have = S.adv.items[it.id] | 0;
    h += `<div class="row"><div class="em">${it.em}</div><div class="tx"><b>${it.n} ×${have}</b><small>${it.d}<br>${costText(it.cost)}</small></div><div class="two"><button class="${canPay(it.cost) ? '' : 'dis'}" data-craft="${it.id}">제작</button><button class="${on ? 'eq' : 'dis'}" data-slot="${it.id}">${on ? '챙김' : '챙기기'}</button></div></div>`;
  }
  return h;
}
function craftSkillHtml() {
  let h = '<p style="font-size:12px;opacity:.85">특기는 하나만 장착해요. 라운드 중에 E 키나 오른쪽 버튼으로 써요. (오늘의 탑 · 맨손 등반 제외)</p>';
  for (const s of SKILLS) {
    const lv = skillLv(s.id), on = S.adv.skill === s.id;
    const main = `<button class="${on ? 'eq' : ''}" data-sk="${s.id}">${on ? '장착중' : lv ? '장착' : '🪙 ' + fmtInt(skillPrice(s))}</button>`;
    const up = lv && lv < 3 ? `<button data-skup="${s.id}">강화 🪙${fmtInt(skillPrice(s))}</button>` : '';
    const cd = lv ? s.cd * (1 - (lv - 1) * .12) : s.cd;
    h += `<div class="row"><div class="em">${s.em}</div><div class="tx"><b>${s.n}${lv ? ' Lv.' + lv : ''}</b><small>${s.d} · 대기 ${cd.toFixed(1)}초</small></div><div class="two">${main}${up}</div></div>`;
  }
  return h;
}
function craftBenchHtml() {
  return BENCH.map(b => {
    const lv = S.adv.bench[b.id] | 0, max = lv >= b.max;
    const btn = max ? '<button class="dis">최대</button>' : `<button class="${canPay(b.cost, lv + 1) ? '' : 'dis'}" data-bench="${b.id}">건설</button>`;
    return `<div class="row"><div class="em">${b.em}</div><div class="tx"><b>${b.n} Lv.${lv}/${b.max}</b><small>${b.d}${max ? '' : '<br>' + costText(b.cost, lv + 1)}</small></div>${btn}</div>`;
  }).join('');
}
function lobbyCraft() {
  const bag = `<div class="stats">${MATS.map(m => `<span>${m.em} ${m.n} ${S.adv.mats[m.id] | 0}</span>`).join('')}</div>`;
  const body = { item: craftItemHtml, skill: craftSkillHtml, bench: craftBenchHtml }[craftView]();
  return bag + subTabs(CRAFTVIEWS, craftView, 'data-cv') + body + '<p style="font-size:12px;opacity:.7">재료는 구간 통과 · 원정 · 무한 탑 · 수호자에게서 나와요.</p>';
}
function wireAdv(q) {
  const on = (attr, fn) => q(`[data-${attr}]`, b => { b.onclick = () => fn(b.getAttribute('data-' + attr)); });
  const view = () => { sfx(600, .05); renderLobby(); $('lbBody').scrollTop = 0; };
  on('av', v => { advView = v; view(); });
  on('cv', v => { craftView = v; view(); });
  on('stage', id => startRound('story', id));
  on('endless', () => startRound('endless'));
  on('boss', id => startRound('boss', id));
  on('chest', claimChest);
  on('aach', claimAdvAch);
  on('craft', craft);
  on('slot', toggleSlot);
  on('sk', pickSkill);
  on('skup', buySkill);
  on('bench', buildBench);
}
addEventListener('keydown', e => {
  if (e.repeat || !MT.on) return;
  if (e.code === 'KeyE') useSkill();
  if (e.code === 'KeyZ' && S.adv.slots[0]) useItem(S.adv.slots[0]);
  if (e.code === 'KeyX' && S.adv.slots[1]) useItem(S.adv.slots[1]);
});

/* =====================================================================
   15. 도전 광장 — 설계소 · 라이벌 리그 · 등반 면허 · 스티커 · 주간 도면
   ===================================================================== */
const { TEMPLATES, MUWEIGHT, GRADEWORD, RIVALS, LICENSES, GRADES, ALBUMS, STICKERRATE, SHARDCOST, HBACHS } = D;
const HB_MODES = ['forge', 'rival', 'license', 'weekmap'];
HB_MODES.forEach(m => { if (!ADV_MODES.includes(m)) ADV_MODES.push(m); });
const BP_MAX = 6, BP_SECS = 10, BP_MUS = 3, FORGE_DAILY = 6;
const STICKER_TOTAL = ALBUMS.reduce((n, a) => n + a.list.length, 0);
const secName = sid => { const s = SECTIONS[secIdx(sid)]; return s ? s.em + ' ' + s.n : sid; };
const isHb = () => !!(MT.on && MT.adv && MT.adv.hb);
let hbView = 'forge', bpEdit = null, bpSlot = -1, hbCodeMsg = '';
let rivalMesh = null, rivalTag = '';

/* ---------- 저장 ---------- */
function hbDefault() {
  return {
    bps: [], clears: {}, forge: 0, hardest: 0, imports: 0, day: '', dayN: 0,
    rival: {}, lic: {}, grade: {}, stk: {}, shards: 0, albumGot: {}, ach: {},
    week: { key: '', best: 0, done: 0 }, weeks: 0,
    fxOwn: {}, fxUse: {}, secMedal: {}, quest: null
  };
}
function hbNorm(v) {
  const base = hbDefault();
  if (!v || typeof v !== 'object') return base;
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? Object.assign({}, x) : {});
  for (const k of ['forge', 'hardest', 'imports', 'dayN', 'shards', 'weeks']) {
    base[k] = Number.isFinite(v[k]) ? Math.max(0, Math.floor(v[k])) : 0;
  }
  for (const k of ['clears', 'rival', 'lic', 'grade', 'stk', 'albumGot', 'ach', 'fxOwn', 'fxUse', 'secMedal']) base[k] = obj(v[k]);
  base.quest = v.quest && typeof v.quest === 'object' && Array.isArray(v.quest.list) ? v.quest : null;
  base.day = typeof v.day === 'string' ? v.day : '';
  base.week = Object.assign(base.week, obj(v.week));
  base.bps = (Array.isArray(v.bps) ? v.bps : []).map(bpClean).filter(Boolean).slice(0, BP_MAX);
  return base;
}

/* ---------- 도면 ---------- */
function bpClean(b) {
  if (!b || !Array.isArray(b.secs)) return null;
  const secs = b.secs.filter(id => secIdx(id) >= 0).slice(0, BP_SECS);
  if (!secs.length) return null;
  const mu = Array.from(new Set((Array.isArray(b.mu) ? b.mu : []).filter(id => MUMAP[id]))).slice(0, BP_MUS);
  const seed = Number.isFinite(b.seed) ? Math.abs(Math.floor(b.seed)) % 46656 : 1;
  const name = String(b.n || '내 도면').slice(0, 14);
  return { n: name, secs, mu, seed };
}
function bpRating(b) {
  let r = 0;
  for (const id of b.secs) r += SECTIONS[secIdx(id)].hard || 2;
  for (const id of b.mu) r += MUWEIGHT[id] || 0;
  if (b.mu.includes('lava') && b.secs.length >= 6) r += 3;
  return Math.max(1, Math.round(r));
}
function bpGrade(rating) {
  let g = GRADEWORD[0];
  for (const w of GRADEWORD) if (rating >= w.min) g = w;
  return g;
}
const bpLimit = b => 60 + b.secs.reduce((n, id) => n + 22 + (SECTIONS[secIdx(id)].hard || 2) * 6, 0);
const bpLives = b => 3 + Math.floor(b.secs.length / 3);
/* 공유 코드: 구간 번호와 변덕, 씨앗을 36진수로 묶고 검사 글자를 붙여요 */
function bpEncode(b) {
  const secs = b.secs.map(id => secIdx(id).toString(36)).join('');
  let mask = 0;
  MUTATORS.forEach((m, i) => { if (b.mu.includes(m.id)) mask |= 1 << i; });
  const body = secs + '-' + mask.toString(36) + '-' + b.seed.toString(36);
  return ('T' + body + '-' + (hashStr('bp:' + body) % 36).toString(36)).toUpperCase();
}
function bpDecode(code) {
  const text = String(code || '').trim().toLowerCase().replace(/\s+/g, '');
  const m = /^t([0-9a-z]{1,10})-([0-9a-z]{1,2})-([0-9a-z]{1,4})-([0-9a-z])$/.exec(text);
  if (!m) return null;
  const body = m[1] + '-' + m[2] + '-' + m[3];
  if ((hashStr('bp:' + body) % 36).toString(36) !== m[4]) return null;
  const secs = [];
  for (const ch of m[1]) {
    const s = SECTIONS[parseInt(ch, 36)];
    if (!s) return null;
    secs.push(s.id);
  }
  const mask = parseInt(m[2], 36);
  const mu = MUTATORS.filter((x, i) => mask & (1 << i)).map(x => x.id);
  return bpClean({ n: '받은 도면', secs, mu, seed: parseInt(m[3], 36) });
}
function bpNew(from) {
  const src = from || { n: '내 도면', secs: ['stairs', 'bounce'], mu: [] };
  return bpClean({ n: src.n, secs: src.secs.slice(), mu: src.mu.slice(), seed: src.seed == null ? ri(1, 46000) : src.seed });
}
/* 원하는 난이도에 가까운 도면을 자동으로 만들어요 */
function bpRandom(target) {
  const want = clamp(target | 0, 6, 40);
  let best = null, gap = 1e9;
  for (let t = 0; t < 30; t++) {
    const secs = [];
    const len = clamp(Math.round(want / 3) + ri(-1, 1), 2, BP_SECS);
    while (secs.length < len) {
      const id = pick(SECTIONS).id;
      if (secs[secs.length - 1] !== id) secs.push(id);
    }
    const mu = want >= 22 && Math.random() < .5 ? [pick(MUTATORS).id] : [];
    const b = bpClean({ n: '뽑기 도면', secs, mu, seed: ri(1, 46000) });
    const d = Math.abs(bpRating(b) - want);
    if (d < gap) { gap = d; best = b; }
  }
  return best;
}
function bpCopy() {
  if (!bpEdit) return;
  const code = bpEncode(bpEdit);
  const fail = () => toast('코드를 직접 적어 가요: ' + code, 4000);
  if (!navigator.clipboard) return fail();
  navigator.clipboard.writeText(code).then(() => toast('📋 코드를 복사했어요'), fail);
}
function bpSave() {
  if (!bpEdit) return false;
  const b = bpClean(bpEdit);
  if (!b) { toast('구간을 하나 이상 넣어요'); return false; }
  if (bpSlot >= 0 && S.hb.bps[bpSlot]) S.hb.bps[bpSlot] = b;
  else {
    if (S.hb.bps.length >= BP_MAX) { errSfx(); toast(`도면은 ${BP_MAX}개까지 저장해요`); return false; }
    S.hb.bps.push(b);
    bpSlot = S.hb.bps.length - 1;
  }
  jingle();
  toast('💾 도면 저장!');
  saveNow();
  return true;
}
function bpImport(code) {
  const b = bpDecode(code);
  if (!b) {
    errSfx();
    hbCodeMsg = '❌ 코드가 올바르지 않아요';
    return false;
  }
  bpEdit = b;
  bpSlot = -1;
  S.hb.imports++;
  hbCodeMsg = `✅ ${b.secs.length}구간 도면을 불러왔어요`;
  hbCheck();
  saveNow();
  return true;
}
/* 이번 주 도면: 날짜만으로 정해져서 모두 같아요 */
function weekBlueprint() {
  const key = weekKey(new Date());
  const R = mulberry(hashStr('toh-weekmap-' + key));
  const pool = SECTIONS.map(s => s.id);
  const secs = [];
  while (secs.length < 6) {
    const id = pool[Math.floor(R() * pool.length)];
    if (!secs.includes(id)) secs.push(id);
  }
  secs.sort((a, b) => (SECTIONS[secIdx(a)].hard || 2) - (SECTIONS[secIdx(b)].hard || 2));
  const mu = [MUTATORS[Math.floor(R() * MUTATORS.length)].id];
  return { key, bp: bpClean({ n: '이번 주 도면', secs, mu, seed: Math.floor(R() * 46000) }) };
}

/* ---------- 라운드 준비 ---------- */
function hbPrepare(mode, arg) {
  if (mode === 'forge') {
    const b = bpClean(arg);
    if (!b) { errSfx(); toast('도면이 비어 있어요'); return false; }
    return { hb: 'forge', bp: b, lives: bpLives(b), limit: bpLimit(b), mu: b.mu.slice(), title: '🏗️ ' + b.n };
  }
  if (mode === 'weekmap') {
    const w = weekBlueprint();
    return { hb: 'week', bp: w.bp, key: w.key, lives: 4, limit: bpLimit(w.bp), mu: w.bp.mu.slice(), title: '🗓️ 이번 주 도면' };
  }
  if (mode === 'rival') {
    const i = RIVALS.findIndex(r => r.id === arg);
    if (i < 0 || !rivalOpen(i)) { errSfx(); toast('🔒 앞의 라이벌을 먼저 이겨요'); return false; }
    const r = RIVALS[i];
    const bp = { secs: r.secs, mu: r.mu, seed: hashStr('toh-rival-' + r.id) % 46656 };
    const limit = Math.ceil(r.pace * r.secs.length) + 90;
    return { hb: 'rival', rival: r, bp, lives: 5, limit, mu: r.mu.slice(), title: `${r.em} ${r.n}` };
  }
  const L = LICENSES.find(x => x.id === arg);
  if (!L || !gradeOpen(L.g)) { errSfx(); toast('🔒 앞 등급 면허를 먼저 따요'); return false; }
  const bp = { secs: L.secs, mu: [], seed: hashStr('toh-lic-' + L.id) % 46656 };
  const lives = L.rule.fall == null ? 5 : L.rule.fall + 1;
  return {
    hb: 'license', lic: L, bp, lives, limit: Math.ceil(L.par * 1.8), mu: [],
    noKit: !!L.rule.noKit, noGear: !!L.rule.noGear, title: `🪪 ${L.n}`
  };
}
function hbBuild(a) {
  const ids = a.bp.secs.map(secIdx);
  buildTower(hashStr('toh-hb-' + a.bp.seed), { secs: ids.length, pool: i => [ids[i]] });
}
function hbStart() {
  hbRemoveRival();
  fxReset();
  const a = MT.adv;
  if (!a || !a.hb) return;
  if (a.noGear) {
    MT.gear = [];
    W.pickups.forEach(k => { k.mesh.visible = false; });
  }
  if (a.rival) {
    hbSpawnRival(a.rival);
    setTimeout(() => { if (isHb()) toast(`${a.rival.em} "${a.rival.say}"`, 2600); }, 400);
  }
  if (a.lic) {
    setTimeout(() => { if (isHb()) toast('📋 ' + ruleText(a.lic).join(' · '), 3200); }, 400);
  }
}

/* ---------- 라이벌 ---------- */
const rivalOpen = i => i === 0 || !!(S.hb.rival[RIVALS[i - 1].id] || {}).w;
const rivalWins = () => RIVALS.filter(r => (S.hb.rival[r.id] || {}).w).length;
function hbSpawnRival(r) {
  rivalMesh = mkAvatar(1, r.col);
  const tag = label(r.em + ' ' + r.n, '#fff', .6);
  tag.position.y = 2.7;
  rivalMesh.add(tag);
  rivalMesh.position.set(1.4, 0, 1.4);
  rivalTag = r.id;
}
function hbRemoveRival() {
  if (!rivalMesh) return;
  scene.remove(rivalMesh);
  rivalMesh.traverse(o => {
    if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
  });
  rivalMesh = null;
  rivalTag = '';
}
/* 라이벌의 진행도(구간 단위). 중간에 잠깐 쉬는 흉내를 내요 */
function rivalProgress(r, t) {
  const n = r.secs.length;
  const raw = t / r.pace;
  const i = Math.floor(raw);
  if (i >= n) return n;
  const f = raw - i;
  const eased = f < .12 ? 0 : (f - .12) / .88;
  return i + eased;
}
function rivalPoint(prog) {
  const n = W.rests.length - 1;
  const k = clamp(prog, 0, n);
  const i = Math.min(n - 1, Math.floor(k));
  const f = k - i;
  const a = W.rests[i], b = W.rests[i + 1];
  const hop = Math.abs(Math.sin(f * Math.PI * 6)) * 1.1;
  return { x: lerp(a.x, b.x, f) + 1.4, y: lerp(a.y, b.y, f) + hop, z: lerp(a.z, b.z, f) + 1.4 };
}
function hbTick(dt) {
  if (!isHb()) return;
  const a = MT.adv;
  if (a.rival && rivalMesh) {
    const prog = rivalProgress(a.rival, MT.t);
    const p = rivalPoint(prog);
    const q = rivalPoint(prog + .05);
    rivalMesh.position.set(p.x, p.y, p.z);
    if (Math.hypot(q.x - p.x, q.z - p.z) > .05) rivalMesh.rotation.y = Math.atan2(-(q.x - p.x), -(q.z - p.z));
    const limbs = rivalMesh.userData;
    const sw = Math.sin(MT.t * 11) * .8;
    limbs.legL.rotation.x = sw;
    limbs.legR.rotation.x = -sw;
    if (!a.halfSaid && prog >= a.rival.secs.length / 2) {
      a.halfSaid = 1;
      feed(`${a.rival.em} ${a.rival.n}: 벌써 절반이야!`, a.rival.col);
    }
    if (prog >= a.rival.secs.length) {
      feed(`${a.rival.em} ${a.rival.n} 먼저 도착!`, '#f87171');
      endRound(false);
      return;
    }
  }
  if (a.lic && a.lic.rule.jumps && MT.jumps > a.lic.rule.jumps) {
    toast('점프 횟수를 넘었어요');
    endRound(false);
  }
}
function hbHud() {
  const a = MT.adv;
  if (!a || !a.hb || !W) return;
  if (a.rival) {
    const mine = Math.min(secN(), MT.secDone);
    const his = rivalProgress(a.rival, MT.t);
    const bar = v => '■'.repeat(Math.round(v / secN() * 8)).padEnd(8, '□');
    $('rankList').innerHTML = `<div class="me"><span>🙂 나</span><span>${bar(mine)}</span></div><div><span>${a.rival.em}</span><span>${bar(his)}</span></div>`;
  }
  if (a.lic) {
    const r = a.lic.rule, bits = [];
    bits.push(`⏱️ 목표 ${fmtClock(a.lic.par)}`);
    if (r.jumps) bits.push(`🦘 ${MT.jumps}/${r.jumps}`);
    if (r.gems) bits.push(`🪙 ${MT.gems}/${r.gems}`);
    if (r.fall != null) bits.push(`💥 ${MT.falls}/${r.fall}`);
    $('rankList').innerHTML = bits.map(b => `<div><span>${b}</span></div>`).join('');
  }
}
/* 장비 제한 시험에서는 장비를 쓸 수 없어요 */
function hbGearBlocked() {
  if (!isHb() || !MT.adv.noGear) return false;
  errSfx();
  toast('🚫 이 시험은 장비를 쓸 수 없어요');
  return true;
}

/* ---------- 면허 ---------- */
const licStars = id => S.hb.lic[id] ? S.hb.lic[id].s | 0 : 0;
const licTotal = () => LICENSES.reduce((n, L) => n + licStars(L.id), 0);
const gradeDone = g => LICENSES.filter(L => L.g === g).every(L => licStars(L.id) > 0);
const gradeOpen = g => g === 0 || gradeDone(g - 1);
const licenseCoinMul = () => 1 + (S.hb.grade[0] ? .05 : 0) + (S.hb.grade[1] ? .05 : 0) + (S.hb.grade[2] ? .1 : 0);
function ruleText(L) {
  const r = L.rule, out = [`⏱️ ${fmtClock(L.par)} 안에 별 +1`];
  if (r.fall != null) out.push(r.fall ? `💥 추락 ${r.fall}번까지` : '💥 한 번도 떨어지면 안 돼요');
  if (r.noGear) out.push('🚫 장비 금지');
  if (r.noKit) out.push('🚫 특기·아이템 금지');
  if (r.jumps) out.push(`🦘 점프 ${r.jumps}번 이하`);
  if (r.gems) out.push(`🪙 동전 ${r.gems}개 이상 줍기`);
  return out;
}
/* 별: 통과 1 + 시간 안 1 + 추락 없음 1 */
function licJudge(L, time, falls, jumps, gems) {
  const r = L.rule;
  if (r.fall != null && falls > r.fall) return { pass: false, why: '추락이 너무 많아요' };
  if (r.jumps && jumps > r.jumps) return { pass: false, why: '점프가 너무 많아요' };
  if (r.gems && gems < r.gems) return { pass: false, why: `동전이 ${r.gems - gems}개 모자라요` };
  let stars = 1;
  if (time <= L.par) stars++;
  if (falls === 0) stars++;
  return { pass: true, stars };
}
function checkGrades() {
  const rows = [];
  GRADES.forEach((g, i) => {
    if (S.hb.grade[i] || !gradeDone(i)) return;
    S.hb.grade[i] = 1;
    S.coins += g.coin;
    S.own.title[g.title] = 1;
    rows.push([`${g.em} ${g.n} 획득!`, `+🪙${g.coin} · ${g.perk}`]);
  });
  return rows;
}

/* ---------- 스티커 ---------- */
const stickerKey = (a, i) => a.id + ':' + i;
const stickerOwned = (a, i) => S.hb.stk[stickerKey(a, i)] | 0;
const stickerKinds = () => Object.keys(S.hb.stk).filter(k => S.hb.stk[k] > 0).length;
function rollAlbum(bonus) {
  let roll = Math.random() - (bonus || 0);
  for (let i = 0; i < STICKERRATE.length; i++) {
    roll -= STICKERRATE[i];
    if (roll <= 0) return i;
  }
  return STICKERRATE.length - 1;
}
function giveSticker(albumIdx, quiet) {
  const a = ALBUMS[albumIdx == null ? rollAlbum(0) : albumIdx];
  const i = ri(0, a.list.length - 1);
  const key = stickerKey(a, i);
  const had = S.hb.stk[key] | 0;
  S.hb.stk[key] = had + 1;
  questBump('q_stk', 1);
  if (had) S.hb.shards += 1 + ALBUMS.indexOf(a);
  if (!quiet) feed(`${a.list[i][0]} 스티커 ${had ? '중복 (조각 획득)' : '새로 발견!'}`, had ? '#cbd5e1' : '#fde047');
  return { album: a, i, fresh: !had };
}
function stickerCraft(albumId, i) {
  const ai = ALBUMS.findIndex(a => a.id === albumId);
  if (ai < 0) return false;
  const a = ALBUMS[ai];
  if (!a.list[i] || stickerOwned(a, i)) return false;
  const cost = SHARDCOST[ai];
  if (S.hb.shards < cost) { errSfx(); toast(`조각이 ${cost - S.hb.shards}개 모자라요`); return false; }
  S.hb.shards -= cost;
  S.hb.stk[stickerKey(a, i)] = 1;
  jingle();
  toast(`${a.list[i][0]} ${a.list[i][1]} 스티커 완성!`);
  hbCheck();
  saveNow();
  return true;
}
const albumFull = a => a.list.every((x, i) => stickerOwned(a, i) > 0);
function claimAlbum(id) {
  const a = ALBUMS.find(x => x.id === id);
  if (!a || S.hb.albumGot[id] || !albumFull(a)) return false;
  S.hb.albumGot[id] = 1;
  const coin = 1000 * (ALBUMS.indexOf(a) + 1);
  S.coins += coin;
  S.own.title[a.title] = 1;
  bigJingle();
  banner(`${a.em} ${a.n} 완성!`, '#fde047', 2400, `🪙 +${fmtInt(coin)} · 칭호 [${a.title}]`);
  saveNow();
  return true;
}
function buyStickerPack() {
  const price = 600;
  if (S.coins < price) { errSfx(); toast('동전이 부족해요'); return false; }
  S.coins -= price;
  const got = [0, 1, 2].map(() => giveSticker(null, true));
  jingle();
  toast('📦 ' + got.map(g => g.album.list[g.i][0] + (g.fresh ? '✨' : '')).join('  '), 3000);
  hbCheck();
  saveNow();
  return true;
}
/* 구간을 통과할 때마다 가끔 스티커가 나와요 */
function hbSection(i, rec) {
  if (MT.mode === 'train' || MT.mode === 'practice') return;
  const clean = rec && rec.clean;
  const chance = .16 + (clean ? .08 : 0) + (isHb() ? .06 : 0);
  if (Math.random() < chance) giveSticker();
  questBump('q_sec', 1);
  if (clean) questBump('q_clean', 1);
  fxPlay('clear');
}

/* ---------- 결과 정산 ---------- */
const backToHub = () => { lobbyTab = 'hub'; toLobby(); };
function hbResult(title, rows, again) {
  const arg = again;
  advResult(title, rows, [
    ['🔁 다시 도전', () => startRound(arg[0], arg[1])],
    ['🏟️ 도전 광장', backToHub]
  ]);
}
function forgeReward(a, time) {
  const rating = bpRating(a.bp);
  const code = bpEncode(a.bp);
  const day = today();
  if (S.hb.day !== day) { S.hb.day = day; S.hb.dayN = 0; }
  const first = !S.hb.clears[code];
  const rows = [['📐 난이도', `${bpGrade(rating).n} (${rating})`]];
  let coin = 0;
  /* 같은 도면을 반복해서 벌지 못하게 하루 보상 횟수를 둬요 */
  if (S.hb.dayN < FORGE_DAILY) {
    coin = Math.floor(rating * (first ? 22 : 7) * coinMul() * licenseCoinMul());
    S.hb.dayN++;
    S.coins += coin;
    rows.push([first ? '🎉 첫 정상 보상' : '🪙 보상', '+🪙' + fmtInt(coin)]);
  } else rows.push(['🪙 보상', '오늘 보상은 모두 받았어요']);
  const old = S.hb.clears[code];
  if (!old || time < old) S.hb.clears[code] = Math.floor(time * 10) / 10;
  if (old && time < old) rows.push(['⏱️ 도면 신기록', fmtClock(time)]);
  const keys = Object.keys(S.hb.clears);
  if (keys.length > 60) delete S.hb.clears[keys[0]];
  S.hb.forge++;
  questBump('q_forge', 1);
  S.hb.hardest = Math.max(S.hb.hardest, rating);
  addXp(10 + rating * 3);
  return rows;
}
function rivalReward(a, win, time) {
  const r = a.rival;
  const rec = S.hb.rival[r.id] || { w: 0, l: 0, best: 0 };
  const rows = [];
  if (win) {
    const first = !rec.w;
    rec.w++;
    questBump('q_rival', 1);
    if (!rec.best || time < rec.best) rec.best = Math.floor(time * 10) / 10;
    const coin = Math.floor((first ? r.coin : r.coin * .2) * coinMul() * licenseCoinMul());
    S.coins += coin;
    addXp(first ? 120 : 30);
    rows.push([`${r.em} "${r.win}"`, '승리']);
    rows.push([first ? '🏅 첫 승리 보상' : '🪙 재대결 보상', '+🪙' + fmtInt(coin)]);
    if (first) {
      const g = giveSticker(null, true);
      rows.push(['🎁 라이벌의 선물', g.album.list[g.i][0] + ' 스티커']);
      if (rivalWins() === RIVALS.length) {
        S.own.title['탑의 챔피언'] = 1;
        rows.push(['👑 리그 우승!', '칭호 [탑의 챔피언]']);
      }
    }
  } else {
    rec.l++;
    rows.push([`${r.em} "${r.lose}"`, '패배']);
  }
  S.hb.rival[r.id] = rec;
  return rows;
}
function licenseReward(a, win, time) {
  const L = a.lic;
  if (!win) return [['📋 결과', MT.lives <= 0 ? '추락 제한을 넘었어요' : '불합격']];
  const j = licJudge(L, time, MT.falls, MT.jumps, MT.gems);
  if (!j.pass) return [['📋 불합격', j.why]];
  const rec = S.hb.lic[L.id] || { s: 0, t: 0 };
  const gain = Math.max(0, j.stars - rec.s);
  rec.s = Math.max(rec.s, j.stars);
  if (!rec.t || time < rec.t) rec.t = Math.floor(time * 10) / 10;
  S.hb.lic[L.id] = rec;
  questBump('q_lic', 1);
  const coin = Math.floor(gain * 120 * (L.g + 1) * coinMul());
  S.coins += coin;
  addXp(20 + gain * 20 * (L.g + 1));
  const rows = [['⭐ 이번 별', '★'.repeat(j.stars) + '☆'.repeat(3 - j.stars)]];
  if (coin) rows.push(['🪙 새 별 보상', '+🪙' + fmtInt(coin)]);
  return rows.concat(checkGrades());
}
function weekReward(a, win, time) {
  if (S.hb.week.key !== a.key) S.hb.week = { key: a.key, best: 0, done: 0 };
  if (!win) return [['🗓️ 이번 주 도면', '다음에 다시 도전!']];
  const rows = [];
  const w = S.hb.week;
  if (!w.best || time < w.best) { w.best = Math.floor(time * 10) / 10; rows.push(['⏱️ 이번 주 최고', fmtClock(time)]); }
  if (!w.done) {
    w.done = 1;
    S.hb.weeks++;
    const coin = Math.floor(1500 * licenseCoinMul());
    S.coins += coin;
    addXp(200);
    giveSticker(4, true);
    rows.push(['🎁 주간 첫 정상', `+🪙${fmtInt(coin)} · 💎 보물 스티커`]);
    saveNow();
    award(2);
  }
  return rows;
}
function hbEnd(win) {
  const a = MT.adv, time = MT.t;
  hbRemoveRival();
  let rows = [['🧗 통과한 구간', MT.secDone + ' / ' + secN()], ['⏱️ 걸린 시간', fmtClock(time)], ['💥 추락', MT.falls]];
  let title = win ? '🏆 정상 도착!' : '😢 아쉬워요';
  let again = ['forge', a.bp];
  if (a.hb === 'forge') {
    if (win) rows = rows.concat(forgeReward(a, time));
  } else if (a.hb === 'rival') {
    rows = rows.concat(rivalReward(a, win, time));
    title = win ? `🏆 ${a.rival.n}에게 승리!` : `${a.rival.em} 라이벌에게 졌어요`;
    again = ['rival', a.rival.id];
  } else if (a.hb === 'license') {
    rows = rows.concat(licenseReward(a, win, time));
    title = win && licStars(a.lic.id) ? '🪪 시험 결과' : '📋 불합격';
    again = ['license', a.lic.id];
  } else {
    rows = rows.concat(weekReward(a, win, time));
    again = ['weekmap'];
  }
  hbCheck();
  if (win) fxCeremony();
  hbResult(title, rows, again);
}

/* ---------- 업적 ---------- */
function hbValues() {
  return {
    forge: S.hb.forge, hardest: S.hb.hardest, imports: S.hb.imports, weeks: S.hb.weeks,
    rivals: rivalWins(), licStars: licTotal(), stickers: stickerKinds()
  };
}
function hbCheck() {
  const v = hbValues();
  let n = 0;
  for (const a of HBACHS) {
    if (S.hb.ach[a.id] || v[a.k] < a.v) continue;
    S.hb.ach[a.id] = 1;
    S.coins += a.coin;
    n++;
    toast(`🏅 ${a.n} (+🪙${fmtInt(a.coin)})`, 2600);
  }
  return n;
}

/* ---------- 화면 ---------- */
const HBVIEWS = [['forge', '🏗️ 설계소'], ['rival', '⚔️ 라이벌'], ['lic', '🪪 면허'], ['stk', '📔 스티커'], ['goal', '🎯 광장 업적'], ['quest', '📋 오늘 과제'], ['medal', '🥇 구간 메달'], ['fx', '🎆 연출'], ['trend', '📈 그래프']];
const hbRow = (em, title, sub, right) => `<div class="row"><div class="em">${em}</div><div class="tx"><b>${title}</b><small>${sub}</small></div>${right || ''}</div>`;
function forgeListHtml() {
  const w = weekBlueprint();
  const wr = S.hb.week.key === w.key ? S.hb.week : null;
  let h = hbRow('🗓️', '이번 주 도면', `${w.bp.secs.map(secName).join(' → ')}<br>${wr && wr.best ? '내 최고 ' + fmtClock(wr.best) : '첫 정상 보상 🪙1500 + 보물 스티커'}`, '<button data-hbweek="1">도전</button>');
  h += `<h3>📁 내 도면 (${S.hb.bps.length}/${BP_MAX})</h3>`;
  S.hb.bps.forEach((b, i) => {
    const r = bpRating(b), g = bpGrade(r);
    const best = S.hb.clears[bpEncode(b)];
    h += hbRow('🗼', esc(b.n), `${b.secs.length}구간 · <span style="color:${g.col}">${g.n} ${r}</span>${best ? ' · 최고 ' + fmtClock(best) : ''}`,
      `<div class="two"><button data-bpplay="${i}">도전</button><button class="eq" data-bpedit="${i}">고치기</button></div>`);
  });
  h += '<button class="bigbtn g" data-bpnew="1">➕ 새 도면 만들기</button>';
  h += '<h3>📨 친구 코드</h3><div class="row"><div class="tx"><input id="bpCode" maxlength="24" placeholder="T..." autocomplete="off" style="width:100%;padding:9px;border-radius:9px;border:0;font-weight:900;text-transform:uppercase"></div><button data-bpimport="1">불러오기</button></div>';
  if (hbCodeMsg) h += `<p style="font-size:12px">${hbCodeMsg}</p>`;
  h += '<h3>🎲 도면 뽑기</h3><div class="subtabs">' + [['쉬움', 9], ['보통', 17], ['어려움', 26], ['지옥', 40]].map(x => `<button data-bprand="${x[1]}">${x[0]}</button>`).join('') + '</div>';
  h += '<h3>📐 예시 도면</h3>';
  TEMPLATES.forEach((t, i) => {
    const r = bpRating(t);
    h += hbRow(t.em, t.n, `${t.secs.length}구간 · <span style="color:${bpGrade(r).col}">${bpGrade(r).n} ${r}</span>`, `<button data-bptpl="${i}">열기</button>`);
  });
  return h;
}
function forgeEditHtml() {
  const b = bpEdit, r = bpRating(b), g = bpGrade(r);
  let h = `<button class="btn" data-bpback="1">⬅️ 목록으로</button>`;
  h += `<div class="stats"><span>📐 <b style="color:${g.col}">${g.n} ${r}</b></span><span>❤️ ${bpLives(b)}</span><span>⏱️ ${fmtClock(bpLimit(b))}</span><span>🧱 ${b.secs.length}/${BP_SECS}</span></div>`;
  h += `<div class="row"><div class="tx"><b>공유 코드</b><small style="user-select:text;-webkit-user-select:text;font-size:15px;color:#fde047">${bpEncode(b)}</small></div></div>`;
  h += '<button class="btn" data-bpcopy="1">📋 코드 복사</button>';
  h += '<h3>쌓은 순서 (아래부터)</h3>';
  b.secs.forEach((id, i) => {
    h += `<div class="row"><div class="tx"><b>${i + 1}. ${secName(id)}</b></div><button class="eq" data-bpup="${i}">▲</button><button class="dis" data-bpdel="${i}">✕</button></div>`;
  });
  h += '<h3>구간 넣기</h3><div class="subtabs">' + SECTIONS.map(s => `<button data-bpadd="${s.id}">${s.em} ${s.n}</button>`).join('') + '</div>';
  h += `<h3>변덕 (${b.mu.length}/${BP_MUS})</h3><div class="subtabs">` + MUTATORS.map(m => `<button class="${b.mu.includes(m.id) ? 'on' : ''}" data-bpmu="${m.id}">${m.n}</button>`).join('') + '</div>';
  h += '<button class="btn" data-bpseed="1">🎲 모양 바꾸기</button>';
  h += '<button class="btn y" data-bpsave="1">💾 저장</button><button class="btn g" data-bptry="1">▶️ 바로 도전</button>';
  if (bpSlot >= 0) h += '<button class="btn" data-bpremove="1">🗑️ 이 도면 지우기</button>';
  return h;
}
function rivalHtml() {
  let h = `<div class="stats"><span>⚔️ ${rivalWins()}/${RIVALS.length}명 승리</span><span>라이벌보다 먼저 정상에!</span></div>`;
  RIVALS.forEach((r, i) => {
    const rec = S.hb.rival[r.id], open = rivalOpen(i);
    const sub = open
      ? `${r.secs.length}구간 · 라이벌 기록 ${fmtClock(r.pace * r.secs.length)}${rec && rec.best ? ' · 내 최고 ' + fmtClock(rec.best) : ''}<br>"${r.say}"`
      : '앞의 라이벌을 이기면 열려요';
    const btn = open ? `<button data-rival="${r.id}">${rec && rec.w ? '재대결' : '🪙' + fmtInt(r.coin)}</button>` : '<button class="dis">🔒</button>';
    h += hbRow(open ? r.em : '❔', `${i + 1}. ${open ? r.n : '???'} ${rec && rec.w ? '✅' : ''}`, sub, btn);
  });
  return h;
}
function licHtml() {
  let h = `<div class="stats"><span>⭐ ${licTotal()}/${LICENSES.length * 3}</span><span>🪙 면허 보너스 ×${licenseCoinMul().toFixed(2)}</span></div>`;
  GRADES.forEach((g, gi) => {
    h += `<div class="row chap"><div class="em">${g.em}</div><div class="tx"><b>${g.n} ${S.hb.grade[gi] ? '✅' : ''}</b><small>모두 합격: ${g.perk} · 칭호 [${g.title}]</small></div>${S.hb.grade[gi] ? `<button class="${S.title === g.title ? 'eq' : ''}" data-hbtitle="${g.title}">칭호</button>` : ''}</div>`;
    if (!gradeOpen(gi)) { h += '<p style="font-size:12px;opacity:.7">앞 등급을 모두 합격하면 열려요.</p>'; return; }
    for (const L of LICENSES.filter(x => x.g === gi)) {
      const s = licStars(L.id);
      h += hbRow('🪪', `${L.n} ${'★'.repeat(s)}${'☆'.repeat(3 - s)}`, `${L.secs.map(secName).join(' → ')}<br>${ruleText(L).join(' · ')}`, `<button data-lic="${L.id}">응시</button>`);
    }
  });
  return h;
}
function stickerHtml() {
  let h = `<div class="stats"><span>📔 ${stickerKinds()}/${STICKER_TOTAL}</span><span>🧩 조각 ${S.hb.shards}</span></div>`;
  h += '<button class="bigbtn b" data-pack="1">📦 스티커 3장 뽑기 (🪙600)</button>';
  ALBUMS.forEach((a, ai) => {
    h += `<h3>${a.em} ${a.n}</h3><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">`;
    a.list.forEach((x, i) => {
      const n = stickerOwned(a, i);
      h += n
        ? `<div style="background:#1e293b;border-radius:10px;text-align:center;padding:5px;font-size:11px"><div style="font-size:24px">${x[0]}</div>${x[1]}${n > 1 ? ' ×' + n : ''}</div>`
        : `<button data-craftstk="${a.id}:${i}" style="background:#0b1220;border:2px dashed #475569;border-radius:10px;color:#94a3b8;font-size:11px;padding:5px;cursor:pointer"><div style="font-size:24px">❔</div>🧩${SHARDCOST[ai]}</button>`;
    });
    h += '</div>';
    if (S.hb.albumGot[a.id]) h += `<button class="btn" data-hbtitle="${a.title}">🎖️ 칭호 [${a.title}] ${S.title === a.title ? '사용중' : '사용'}</button>`;
    else if (albumFull(a)) h += `<button class="btn g" data-album="${a.id}">🎁 완성 보상 받기</button>`;
  });
  return h + '<p style="font-size:12px;opacity:.7">스티커는 구간을 통과하면 가끔 나와요. 중복은 조각이 되고, 조각으로 빈 칸을 채워요.</p>';
}
function hbGoalHtml() {
  const v = hbValues();
  let h = '';
  if (S.own.title['탑의 챔피언']) h += `<button class="btn y" data-hbtitle="탑의 챔피언">👑 칭호 [탑의 챔피언] ${S.title === '탑의 챔피언' ? '사용중' : '사용'}</button>`;
  return h + HBACHS.map(a => {
    const done = !!S.hb.ach[a.id], p = Math.min(1, v[a.k] / a.v);
    return `<div class="row"><div class="em">${done ? '🏅' : '🔒'}</div><div class="tx"><b>${a.n}</b><small>${Math.min(v[a.k], a.v)}/${a.v} · 🪙${fmtInt(a.coin)}</small><div class="pbar"><b style="width:${p * 100}%"></b></div></div></div>`;
  }).join('');
}
function lobbyHub() {
  let body;
  if (hbView === 'forge') body = bpEdit ? forgeEditHtml() : forgeListHtml();
  else if (hbView === 'rival') body = rivalHtml();
  else if (hbView === 'lic') body = licHtml();
  else if (hbView === 'stk') body = stickerHtml();
  else if (hbView === 'quest') body = questHtml();
  else if (hbView === 'medal') body = secMedalHtml();
  else if (hbView === 'fx') body = fxHtml();
  else if (hbView === 'trend') body = trendHtml();
  else body = hbGoalHtml();
  return subTabs(HBVIEWS, hbView, 'data-hbv') + body;
}
function wireHub(q) {
  const on = (attr, fn) => q(`[data-${attr}]`, el => { el.onclick = () => fn(el.getAttribute('data-' + attr)); });
  const redraw = () => { sfx(600, .05); renderLobby(); };
  const edit = fn => v => { if (bpEdit) { fn(v); redraw(); } };
  on('hbv', v => { hbView = v; redraw(); $('lbBody').scrollTop = 0; });
  on('hbweek', () => startRound('weekmap'));
  on('bpplay', i => startRound('forge', S.hb.bps[+i]));
  on('bpedit', i => { bpSlot = +i; bpEdit = bpNew(S.hb.bps[+i]); redraw(); });
  on('bpnew', () => { bpSlot = -1; bpEdit = bpNew(); redraw(); });
  on('bptpl', i => { bpSlot = -1; bpEdit = bpNew(TEMPLATES[+i]); redraw(); $('lbBody').scrollTop = 0; });
  on('bpimport', () => { const el = $('bpCode'); bpImport(el ? el.value : ''); redraw(); });
  on('bprand', v => { bpSlot = -1; bpEdit = bpRandom(+v); redraw(); $('lbBody').scrollTop = 0; });
  on('bpcopy', () => bpCopy());
  on('bpback', () => { bpEdit = null; bpSlot = -1; redraw(); });
  on('bpadd', edit(id => {
    if (bpEdit.secs.length >= BP_SECS) toast(`구간은 ${BP_SECS}개까지!`);
    else bpEdit.secs.push(id);
  }));
  on('bpdel', edit(i => {
    if (bpEdit.secs.length <= 1) toast('구간이 하나는 있어야 해요');
    else bpEdit.secs.splice(+i, 1);
  }));
  on('bpup', edit(i => {
    const k = +i, j = (k + 1) % bpEdit.secs.length;
    const t = bpEdit.secs[k];
    bpEdit.secs[k] = bpEdit.secs[j];
    bpEdit.secs[j] = t;
  }));
  on('bpmu', edit(id => {
    const at = bpEdit.mu.indexOf(id);
    if (at >= 0) bpEdit.mu.splice(at, 1);
    else if (bpEdit.mu.length < BP_MUS) bpEdit.mu.push(id);
    else toast(`변덕은 ${BP_MUS}개까지!`);
  }));
  on('bpseed', edit(() => { bpEdit.seed = ri(1, 46000); }));
  on('bpsave', () => { bpSave(); redraw(); });
  on('bptry', () => { if (bpEdit) startRound('forge', bpEdit); });
  on('bpremove', () => {
    if (bpSlot >= 0) S.hb.bps.splice(bpSlot, 1);
    bpEdit = null;
    bpSlot = -1;
    saveNow();
    redraw();
  });
  on('rival', id => startRound('rival', id));
  on('lic', id => startRound('license', id));
  on('pack', () => { buyStickerPack(); renderLobby(); });
  on('craftstk', v => { const [id, i] = v.split(':'); stickerCraft(id, +i); renderLobby(); });
  on('album', id => { claimAlbum(id); renderLobby(); });
  on('hbtitle', t => {
    if (!S.own.title[t]) return;
    S.title = t;
    setNameTag();
    saveNow();
    redraw();
  });
}

/* =====================================================================
   16. 연출 꾸미기 · 구간 메달 · 광장 일일 과제 · 기록 그래프
   ===================================================================== */
const { FXSLOTS, FXLIST, SECPAR, SECMEDAL, HBQUESTS } = D;
const FXMAP = {};
FXLIST.forEach(f => { FXMAP[f.id] = f; });
let fxGround = true, fxVy = 0, fxJumps = 0, fxGems = 0;

/* ---------- 연출 ---------- */
const fxOwned = id => !!S.hb.fxOwn[id];
const fxOn = slot => {
  const f = FXMAP[S.hb.fxUse[slot]];
  return f && f.s === slot && fxOwned(f.id) ? f : null;
};
function fxBurst(f, x, y, z, scale) {
  if (!f || !S.set.quality) return;
  const per = Math.max(2, Math.round(f.n2 * (scale || 1) / f.col.length));
  for (const col of f.col) puff(x, y, z, col, per, f.spd, f.sz);
}
function fxPlay(slot, scale) {
  const f = fxOn(slot);
  if (!f) return false;
  fxBurst(f, P.x, P.y + (slot === 'win' ? 2.2 : .25), P.z, scale);
  return true;
}
function fxCeremony() {
  const f = fxOn('win');
  if (!f) return;
  for (let k = 0; k < 4; k++) {
    setTimeout(() => {
      if (W && W.goal) fxBurst(f, W.goal.x + rnd(-2, 2), W.goal.y + rnd(2, 5), W.goal.z + rnd(-2, 2), .8);
      sfx(500 + k * 180, .12, 'triangle', .04);
    }, k * 260);
  }
}
/* 매 프레임: 점프 · 착지 순간을 알아내서 연출과 과제에 반영 */
function fxTick() {
  if (MT.state !== 'run' || P.dead) return;
  if (fxGround && !P.grounded && P.vy > 3) fxPlay('jump');
  if (!fxGround && P.grounded && fxVy < -9) fxPlay('land');
  fxGround = P.grounded;
  fxVy = P.vy;
  if (MT.jumps > fxJumps) questBump('q_jump', MT.jumps - fxJumps);
  fxJumps = MT.jumps;
  const gems = MT.gems | 0;
  if (gems > fxGems) questBump('q_gem', gems - fxGems);
  fxGems = gems;
}
function fxReset() {
  fxGround = true;
  fxVy = 0;
  fxJumps = 0;
  fxGems = 0;
}
function fxShop(id) {
  const f = FXMAP[id];
  if (!f) return false;
  if (!fxOwned(id)) {
    if (S.coins < f.price) { errSfx(); toast('동전이 부족해요'); return false; }
    S.coins -= f.price;
    S.hb.fxOwn[id] = 1;
    S.hb.fxUse[f.s] = id;
    jingle();
  } else if (S.hb.fxUse[f.s] === id) delete S.hb.fxUse[f.s];
  else S.hb.fxUse[f.s] = id;
  saveNow();
  return true;
}

/* ---------- 구간 기록 메달 ---------- */
function secPar(sid) {
  const s = SECTIONS[secIdx(sid)];
  return SECPAR[clamp((s && s.hard) || 2, 1, 4)];
}
function secMedalOf(sid) {
  const r = S.sec[sid];
  if (!r || !r.best) return -1;
  return secPar(sid).findIndex(t => r.best <= t);
}
const secClaimed = sid => (S.hb.secMedal[sid] == null ? 3 : S.hb.secMedal[sid]);
/* 새로 딴 등급까지의 보상을 합쳐서 돌려줘요 */
function secPending(sid) {
  const now = secMedalOf(sid);
  if (now < 0) return 0;
  let sum = 0;
  for (let m = now; m < secClaimed(sid); m++) sum += SECMEDAL[m].coin;
  return sum;
}
function claimSecMedals() {
  let sum = 0, n = 0;
  for (const s of SECTIONS) {
    const c = secPending(s.id);
    if (!c) continue;
    sum += c;
    n++;
    S.hb.secMedal[s.id] = secMedalOf(s.id);
  }
  if (!sum) { toast('받을 메달 보상이 없어요'); return 0; }
  S.coins += sum;
  bigJingle();
  toast(`🏅 구간 메달 ${n}개 보상 +🪙${fmtInt(sum)}`);
  saveNow();
  return sum;
}
function secMedalHtml() {
  const total = SECTIONS.reduce((n, s) => n + secPending(s.id), 0);
  const golds = SECTIONS.filter(s => secMedalOf(s.id) === 0).length;
  let h = `<div class="stats"><span>🥇 금 ${golds}/${SECTIONS.length}</span><span>받을 보상 🪙${fmtInt(total)}</span></div>`;
  h += `<button class="bigbtn ${total ? 'g' : 'b'}" data-secclaim="1">🏅 메달 보상 모두 받기</button>`;
  for (const s of SECTIONS) {
    const r = S.sec[s.id], m = secMedalOf(s.id), par = secPar(s.id);
    const next = m < 0 ? par[2] : m > 0 ? par[m - 1] : 0;
    const sub = r && r.best
      ? `내 기록 ${r.best.toFixed(1)}초${next ? ` · 다음 메달 ${next}초` : ' · 최고 등급!'}`
      : `동메달 ${par[2]}초 · 은 ${par[1]}초 · 금 ${par[0]}초`;
    h += hbRow(m >= 0 ? SECMEDAL[m].em : s.em, s.n, sub, `<button class="eq" data-tn="${s.id}">연습</button>`);
  }
  return h;
}

/* ---------- 일일 과제 ---------- */
function questRoll() {
  const day = today();
  if (S.hb.quest && S.hb.quest.day === day && Array.isArray(S.hb.quest.list)) return S.hb.quest;
  const R = mulberry(hashStr('toh-quest-' + day));
  const pool = HBQUESTS.slice();
  const list = [];
  while (list.length < 3 && pool.length) {
    const q = pool.splice(Math.floor(R() * pool.length), 1)[0];
    const hard = R() < .4 ? 1 : 0;
    list.push({ id: q.id, goal: q.goals[hard], coin: q.coin * (hard + 1), p: 0, got: 0 });
  }
  S.hb.quest = { day, list, bonus: 0 };
  return S.hb.quest;
}
function questBump(id, n) {
  const q = questRoll();
  for (const it of q.list) {
    if (it.id !== id || it.p >= it.goal) continue;
    it.p = Math.min(it.goal, it.p + n);
    if (it.p >= it.goal) {
      const def = HBQUESTS.find(x => x.id === id);
      feed(`📋 과제 완료: ${def.n}`, '#86efac');
    }
  }
}
function questClaim(i) {
  const q = questRoll();
  const it = q.list[i];
  if (!it || it.got || it.p < it.goal) return false;
  it.got = 1;
  S.coins += it.coin;
  addXp(40);
  jingle();
  if (!q.bonus && q.list.every(x => x.got)) {
    q.bonus = 1;
    const g = giveSticker(null, true);
    toast(`🎁 오늘 과제 완주! ${g.album.list[g.i][0]} 스티커`, 2600);
  }
  saveNow();
  return true;
}
function questHtml() {
  const q = questRoll();
  let h = '<p style="font-size:12px;opacity:.85">매일 3개! 모두 받으면 스티커를 하나 더 줘요.</p>';
  q.list.forEach((it, i) => {
    const def = HBQUESTS.find(x => x.id === it.id);
    if (!def) return;
    const btn = it.got ? '<button class="dis">완료</button>' : it.p >= it.goal ? `<button data-hbq="${i}">받기</button>` : '<button class="dis">진행중</button>';
    h += `<div class="row"><div class="em">${def.em}</div><div class="tx"><b>${def.n} ${it.p}/${it.goal}</b><small>🪙${fmtInt(it.coin)}</small><div class="pbar"><b style="width:${it.p / it.goal * 100}%"></b></div></div>${btn}</div>`;
  });
  return h;
}

/* ---------- 최근 기록 그래프 ---------- */
function trendData() {
  return S.hist.slice(0, 12).reverse().map(r => ({
    ratio: r.n ? clamp(r.s / r.n, 0, 1) : 0,
    win: !!r.w,
    falls: r.f | 0,
    mode: r.m
  }));
}
function trendHtml() {
  const data = trendData();
  if (!data.length) return '<p style="text-align:center;opacity:.8">탑을 한 번 오르면 그래프가 생겨요</p>';
  const bars = data.map(d => `<div title="${d.mode}" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:90px"><div style="height:${Math.max(4, d.ratio * 100)}%;background:${d.win ? '#4ade80' : '#f97316'};border-radius:4px 4px 0 0"></div></div>`).join('');
  const wins = data.filter(d => d.win).length;
  const avgFall = data.reduce((n, d) => n + d.falls, 0) / data.length;
  const half = Math.floor(data.length / 2);
  const avg = list => list.reduce((n, d) => n + d.ratio, 0) / Math.max(1, list.length);
  const diff = avg(data.slice(half)) - avg(data.slice(0, half));
  const word = data.length < 4 ? '기록을 모으는 중' : diff > .08 ? '📈 실력이 늘고 있어요!' : diff < -.08 ? '📉 잠깐 쉬어 가도 좋아요' : '➡️ 꾸준해요';
  return `<h3>최근 ${data.length}판</h3><div style="display:flex;gap:4px;background:#1e293b;border-radius:12px;padding:8px">${bars}</div>`
    + `<div class="stats"><span>🏆 정상 ${wins}번</span><span>💥 판당 추락 ${avgFall.toFixed(1)}</span><span>${word}</span></div>`;
}
function fxHtml() {
  let h = '<p style="font-size:12px;opacity:.85">칸마다 하나씩 장착해요. 다시 누르면 해제돼요.</p>';
  for (const [slot, name] of FXSLOTS) {
    h += `<h3>${name}</h3>`;
    for (const f of FXLIST.filter(x => x.s === slot)) {
      const own = fxOwned(f.id), on = S.hb.fxUse[slot] === f.id;
      const dots = f.col.map(c => `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c};margin-right:3px"></span>`).join('');
      h += hbRow(f.em, f.n, dots, `<button class="${on ? 'eq' : ''}" data-fx="${f.id}">${on ? '장착중' : own ? '장착' : '🪙 ' + fmtInt(f.price)}</button>`);
    }
  }
  return h;
}
function wireHubExtra(q) {
  const on = (attr, fn) => q(`[data-${attr}]`, el => { el.onclick = () => fn(el.getAttribute('data-' + attr)); });
  on('fx', id => { fxShop(id); renderLobby(); });
  on('secclaim', () => { claimSecMedals(); renderLobby(); });
  on('hbq', i => { questClaim(+i); renderLobby(); });
}

/* =====================================================================
   17. 새 구간 6종 (가라앉는 발판 · 승강기 · 점프 교대 · 대포 · 톱날 · 미로)
   ===================================================================== */
const { BLESSINGS, RUSH, SKIES, MODESKY, TUTSTEPS } = D;
POOL.low.push(secIdx('lift'), secIdx('launch'));
POOL.mid.push(...poolOf(['sink', 'phase', 'launch', 'saw', 'maze', 'lift']));
POOL.high.push(...poolOf(['sink', 'phase', 'saw']));
const SAWGEO = new THREE.CylinderGeometry(1, 1, .18, 20);
SAWGEO.rotateX(Math.PI / 2);
const PHASECOL = ['#f472b6', '#38bdf8'];
function genPlus(sid, c, R, col) {
  let f = 3.4, y = 0;
  const [fx, fz] = DIRS[c.h];
  const endRest = hf => { f += hf + 3.4 + 1.8; return { f, y }; };
  if (sid === 'sink') {
    for (let i = 0; i < 7; i++) {
      f += i ? 4.6 : 4; y += .35;
      const b = lbox(c, f, y, R.r(-1.3, 1.3), 2.8, 2.8, 'sink', '#c2410c', { unsafe: true });
      b.drop = 0;
      /* 원래 높이를 알려 주는 옅은 테두리 */
      mesh(BOX, basic('#fed7aa', .25), 3.1, .06, 3.1, b.x, b.oy + b.hy, b.z, W.group);
      W.sinks.push(b);
    }
    return endRest(1.4);
  }
  if (sid === 'lift') {
    f = 6;
    for (let i = 0; i < 2; i++) {
      const b = lbox(c, f, y, 0, 3.2, 3.2, 'lift', '#0d9488', { unsafe: true });
      b.base = b.y; b.rise = 5; b.ph = i * 2 + R.r(0, 1);
      for (const side of [-1, 1]) {
        const [x, z] = lpos(c, f, side * 1.9);
        mesh(BOX, mat('#334155'), .18, 8, .18, x, c.y + y + 2, z, W.group);
      }
      W.lifts.push(b);
      f += 4.8; y += 5;
      lbox(c, f, y, 0, 4, 4, 'solid', col);
      if (i === 0) f += 4.6;
    }
    return endRest(2);
  }
  if (sid === 'phase') {
    for (let i = 0; i < 7; i++) {
      f += i ? 4.6 : 4; y += .3;
      const k = (i + 1) % 2;
      const b = lbox(c, f, y, R.r(-1.2, 1.2), 3, 3, 'phase', PHASECOL[k], { unsafe: true });
      b.pc = k; b.ghost = basic(PHASECOL[k], .22); b.full = mat(PHASECOL[k]);
      b.mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(BOX), new THREE.LineBasicMaterial({ color: PHASECOL[k] })));
      b.active = k === (W.phaseN & 1); b.mesh.material = b.active ? b.full : b.ghost;
      W.phases.push(b);
    }
    return endRest(1.5);
  }
  if (sid === 'launch') {
    for (let k = 0; k < 2; k++) {
      /* 발사대는 뛰지 않고 걸어서 올라가요 */
      f += k ? 5 : 1.8;
      const pad = lbox(c, f, y, 0, 3, 3, 'solid', '#fb923c', { unsafe: true });
      mesh(BOX, basic('#fef08a'), .5, .3, .5, 0, .6, 0, pad.mesh);
      f += 16; y += 5;
      const land = lbox(c, f, y, 0, 6, 6, 'solid', col);
      const [sx, sz] = lpos(c, f - 16, 0);
      W.launchers.push({ pad, x: sx, y: pad.y + pad.hy, z: sz, to: { x: land.x, y: land.y + land.hy, z: land.z } });
      /* 날아가는 길에 동전이 줄지어 있어요 */
      for (let i = 1; i <= 4; i++) {
        const p = i / 5, [gx, gz] = lpos(c, f - 16 + 16 * p, 0);
        addGem(gx, c.y + y - 5 + 5 * p + 4.4 * Math.sin(p * Math.PI) + .9, gz);
      }
    }
    return endRest(3);
  }
  if (sid === 'saw') {
    lbox(c, f + 13, 0, 0, 26, 5, 'solid', col);
    for (let i = 0; i < 4; i++) {
      const lf = f + 5 + i * 5.4;
      const [x, z] = lpos(c, lf, 0);
      const g = new THREE.Group();
      g.position.set(x, c.y + .35, z);
      g.rotation.y = fx ? Math.PI / 2 : 0;
      const disc = mesh(SAWGEO, mat('#cbd5e1'), 1, 1, 1, 0, 0, 0, g);
      for (let t = 0; t < 4; t++) mesh(BOX, basic('#ef4444'), 2.3, .2, .2, 0, 0, 0, disc).rotation.z = t * Math.PI / 4;
      W.group.add(g);
      /* 톱날이 다니는 홈 */
      mesh(BOX, mat('#1f2937'), fx ? .3 : 5, .04, fx ? 5 : .3, x, c.y + .03, z, W.group);
      W.saws.push({ g, disc, cx: x, cz: z, x, y: c.y + .35, z, rx: -fz, rz: fx, fx, fz, sp: R.r(1.4, 2.1), ph: R.r(0, 6) });
    }
    return { f: f + 26 + 3.4, y };
  }
  if (sid === 'maze') {
    lbox(c, f + 13, 0, 0, 26, 11, 'solid', col);
    let gap = 0;
    for (let i = 0; i < 5; i++) {
      const lf = f + 4.5 + i * 4.4;
      if (i === 2) {
        lbox(c, lf, .8, 0, .5, 11, 'kill', null, null, .8);
        continue;
      }
      gap = R.pick([-3.6, 0, 3.6].filter(v => v !== gap));
      for (const [a, b] of [[-5.5, gap - 1.4], [gap + 1.4, 5.5]]) {
        if (b - a > .2) lbox(c, lf, 4.2, (a + b) / 2, .8, b - a, 'solid', '#64748b', { unsafe: true }, 4.2);
      }
      const [x, z] = lpos(c, lf - .9, gap);
      mesh(BOX, basic('#86efac', .7), fx ? .5 : 1.6, .04, fx ? 1.6 : .5, x, c.y + .04, z, W.group);
    }
    return { f: f + 26 + 3.4, y };
  }
  return endRest(0);
}
function updPlus(dt) {
  const T = W.hzT, live = MT.on && !P.dead;
  for (const b of W.sinks) {
    const on = live && P.ground === b;
    const d = clamp(b.drop + dt * (on ? 2.6 * advHazMul() : -1.6), 0, 6);
    if (d === b.drop) continue;
    b.drop = d; b.y = b.oy - d; b.mesh.position.y = b.y;
    if (on) P.y = b.y + b.hy;
  }
  for (const b of W.lifts) {
    const p = (T + b.ph) % 6.4;
    const k = p < 1.4 ? 0 : p < 3.2 ? (p - 1.4) / 1.8 : p < 4.6 ? 1 : 1 - (p - 4.6) / 1.8;
    const ny = b.base + b.rise * k, on = live && P.ground === b;
    b.y = ny; b.mesh.position.y = ny;
    if (on) P.y = ny + b.hy;
  }
  if (W.phases.length) {
    if (MT.on && MT.jumps !== W.phaseJ) {
      W.phaseN += Math.max(0, MT.jumps - W.phaseJ);
      W.phaseJ = MT.jumps;
      sfx(W.phaseN & 1 ? 740 : 520, .06, 'triangle', .03);
    }
    for (const b of W.phases) {
      const want = b.pc === (W.phaseN & 1);
      if (want === b.active || (want && live && overlapBox(b, P.x, P.y, P.z))) continue;
      b.active = want; b.mesh.material = want ? b.full : b.ghost;
    }
  }
  for (const l of W.launchers) {
    if (!live || MT.state !== 'run' || !P.grounded || P.ground !== l.pad) continue;
    launchTo(l.to);
  }
  for (const s of W.saws) {
    const o = Math.sin(W.hzT * s.sp + s.ph) * 2.2;
    s.x = s.cx + s.rx * o; s.z = s.cz + s.rz * o;
    s.g.position.x = s.x; s.g.position.z = s.z;
    s.disc.rotation.z += dt * 9;
  }
}
/* 목표 지점에 정확히 떨어지는 포물선 (비행 중에는 중력을 고정) */
function launchTo(to) {
  const g = 38 * gravMul(), dy = to.y - P.y, vy = 24;
  const t = (vy + Math.sqrt(Math.max(0, vy * vy - 2 * g * dy))) / g;
  P.launchG = g; P.launchT = t + .05;
  P.launchX = (to.x - P.x) / t; P.launchZ = (to.z - P.z) / t;
  P.vy = vy; P.grounded = false; P.ground = null; P.coyote = 0; P.jbuf = 0;
  slide(180, 900, .5, 'sawtooth', .05); shake(.2);
  puff(P.x, P.y, P.z, '#fb923c', 14, 5, .35);
}
function sawHit() {
  for (const s of W.saws) {
    if (P.y > s.y + .95 || P.y + PH < s.y - .9) continue;
    const dx = P.x - s.x, dz = P.z - s.z;
    if (Math.abs(dx * s.fx + dz * s.fz) < .14 + PW && Math.abs(dx * s.rx + dz * s.rz) < .8 + PW * .6) return true;
  }
  return false;
}

/* =====================================================================
   18. 하늘 · 풍경 · 바닥 그림자 · 빛기둥
   ===================================================================== */
const SKYMAP = {}; SKIES.forEach(s => { SKYMAP[s.id] = s; });
const scenery = new THREE.Group();
scene.add(scenery);
const domeGeo = new THREE.SphereGeometry(400, 24, 12);
domeGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(domeGeo.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
dome.renderOrder = -2;
scene.add(dome);
const cloudMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false });
const CLOUDS = [];
for (let i = 0; i < 16; i++) {
  const g = new THREE.Group(), a = i / 16 * Math.PI * 2, r = 60 + (i * 37 % 70);
  for (let k = 0; k < 3; k++) mesh(BOX, cloudMat, 9 - k * 2, 2.4 - k * .4, 5 - k, (k - 1) * 4.5, (k % 2) * 1.2, k - 1, g);
  g.position.set(Math.cos(a) * r, (i * 23 % 90) - 30, Math.sin(a) * r);
  scenery.add(g);
  CLOUDS.push({ g, sp: .6 + (i % 4) * .35 });
}
/* 멀리 떠 있는 섬 */
const ISLES = [];
for (let i = 0; i < 9; i++) {
  const g = new THREE.Group(), a = i / 9 * Math.PI * 2 + .3, r = 110 + (i * 29 % 60), s = 7 + (i * 5 % 8);
  mesh(BOX, mat(['#4ade80', '#a3e635', '#34d399'][i % 3]), s, 1.4, s, 0, 0, 0, g);
  mesh(BOX, mat('#92400e'), s * .75, 3, s * .75, 0, -2.2, 0, g);
  mesh(BOX, mat('#78350f'), s * .4, 3, s * .4, 0, -5, 0, g);
  mesh(BOX, mat('#166534'), 1.6, 3.2, 1.6, s * .2, 2.2, -s * .15, g);
  g.position.set(Math.cos(a) * r, (i * 17 % 70) - 35, Math.sin(a) * r);
  scenery.add(g);
  ISLES.push({ g, y: g.position.y, ph: i });
}
const starGeo = new THREE.BufferGeometry();
{
  const R = mulberry(77), pts = [];
  for (let i = 0; i < 260; i++) {
    const a = R() * Math.PI * 2, h = R() * .9 + .08, r = 360, c = Math.sqrt(1 - h * h);
    pts.push(Math.cos(a) * c * r, h * r, Math.sin(a) * c * r);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
}
const skyStars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false }));
scenery.add(skyStars);
const skyOwned = id => !SKYMAP[id].price || !!S.skyOwn[id];
function skyFor(mode) {
  if (S.sky !== 'auto' && SKYMAP[S.sky] && skyOwned(S.sky)) return SKYMAP[S.sky];
  return SKYMAP[MODESKY[mode]] || SKYMAP.sunset;
}
let skyNow = '';
function applySky(mode) {
  const s = skyFor(mode);
  const hazy = MT.on && (muHas('fog') || cardOn('dark'));
  scene.fog.color.set(hazy ? (cardOn('dark') ? '#0b1020' : '#cbd5e1') : s.mid);
  dome.visible = !hazy;
  scene.background.set(hazy ? scene.fog.color : s.mid);
  scenery.visible = !hazy && !!S.set.quality;
  skyStars.visible = !!s.stars;
  if (skyNow === s.id) return;
  skyNow = s.id;
  cloudMat.color.set(s.cloud);
  const top = new THREE.Color(s.top), mid = new THREE.Color(s.mid), low = new THREE.Color(s.low), c = new THREE.Color();
  const pos = domeGeo.attributes.position, col = domeGeo.attributes.color;
  for (let i = 0; i < pos.count; i++) {
    const h = pos.getY(i) / 400;
    c.copy(mid).lerp(h > 0 ? top : low, Math.min(1, Math.abs(h) * 1.7));
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
}
function updScenery(dt) {
  dome.position.copy(camera.position);
  skyStars.position.copy(camera.position).sub(scenery.position);
  if (!scenery.visible) return;
  for (const cl of CLOUDS) {
    const p = cl.g.position;
    p.x += cl.sp * dt;
    if (p.x > 140) p.x = -140;
    /* 높이 올라가도 구름이 계속 곁에 있게 */
    if (p.y < P.y - 45) p.y += 90; else if (p.y > P.y + 55) p.y -= 90;
  }
  for (const is of ISLES) {
    if (is.y < P.y - 60) is.y += 90; else if (is.y > P.y + 50) is.y -= 90;
    is.g.position.y = is.y + Math.sin(tNow * .4 + is.ph) * 1.5;
  }
}
const shadow = new THREE.Mesh(new THREE.CircleGeometry(.62, 20), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: .38, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2;
shadow.visible = false;
scene.add(shadow);
/* 발밑의 가장 높은 발판 — 착지할 곳이 보여요 */
function floorBelow(x, y, z) {
  let top = -1e9;
  for (const b of W.boxes) {
    if (!b.active || b.kind === 'kill') continue;
    const t = b.y + b.hy;
    if (t > y + .12 || t <= top) continue;
    if (Math.abs(x - b.x) < b.hx + PW * .7 && Math.abs(z - b.z) < b.hz + PW * .7) top = t;
  }
  return top;
}
function updShadow() {
  const top = MT.on && !P.dead && W ? floorBelow(P.x, P.y, P.z) : -1e9;
  shadow.visible = top > -1e8;
  if (!shadow.visible) return;
  const d = P.y - top;
  shadow.position.set(P.x, top + .03, P.z);
  shadow.scale.setScalar(clamp(1.1 - d * .05, .55, 1.1));
  shadow.material.opacity = clamp(.45 - d * .02, .2, .45);
}
const beaconGeo = new THREE.CylinderGeometry(1.1, 1.1, 16, 14, 1, true);
const beacon = new THREE.Mesh(beaconGeo, new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }));
beacon.visible = false;
scene.add(beacon);
const nextRest = () => (MT.on && W && !(MT.adv && MT.adv.guard) ? W.rests[MT.lastRest + 1] || null : null);
function updBeacon() {
  const r = nextRest();
  beacon.visible = !!r;
  if (!r) return;
  const d = Math.hypot(P.x - r.x, P.z - r.z);
  beacon.position.set(r.x, r.y + 8, r.z);
  beacon.material.opacity = clamp((d - 3) / 30, 0, .26) * (.85 + Math.sin(tNow * 4) * .15);
}
/* 고정 발판의 테두리를 한 번에 그려 모서리가 또렷하게 */
const edgeBase = new THREE.EdgesGeometry(BOX);
const EDGEKIND = { solid: 1, ice: 1, bounce: 1, conv: 1 };
function addEdges() {
  if (!S.set.quality) return;
  const src = edgeBase.attributes.position.array, pts = [];
  for (const b of W.boxes) {
    if (!EDGEKIND[b.kind] || b.base !== undefined) continue;
    for (let i = 0; i < src.length; i += 3) pts.push(b.x + src[i] * b.hx * 2.004, b.y + src[i + 1] * b.hy * 2.004, b.z + src[i + 2] * b.hz * 2.004);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  W.group.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#1e1b4b', transparent: true, opacity: .4 })));
}

/* =====================================================================
   19. 길잡이 — 자동 시점 · 첫 등반 안내 · 입력 초기화
   ===================================================================== */
/* 쉼터에 닿으면 다음 구간 쪽으로 시점을 부드럽게 돌려요 */
const AIM = { on: false, yaw: 0, t: 0, rest: -1 };
function aimAt(i, snap) {
  const s = W.secs[i];
  if (!s || s.h === undefined) return;
  AIM.yaw = -s.h * Math.PI / 2; AIM.on = !snap; AIM.t = 1.6; AIM.rest = i;
  if (snap) { cam.yaw = AIM.yaw; avatar.rotation.y = AIM.yaw; }
}
function updAim(dt) {
  if (!MT.on || MT.state !== 'run') return;
  if (AIM.rest !== MT.lastRest) {
    if (S.set.autocam) aimAt(MT.lastRest, false);
    AIM.rest = MT.lastRest;
  }
  if (!AIM.on) return;
  AIM.t -= dt;
  cam.yaw += angDiff(cam.yaw, AIM.yaw) * Math.min(1, dt * 4);
  if (AIM.t <= 0 || Math.abs(angDiff(cam.yaw, AIM.yaw)) < .02) AIM.on = false;
}
cv.addEventListener('pointerdown', () => { AIM.on = false; });
function resetInput() {
  for (const k in keys) keys[k] = 0;
  joy.on = false; joy.x = joy.y = 0; joy.id = -1;
  joyEl.firstElementChild.style.transform = '';
  P.jumpHeld = false; P.jbuf = 0;
  for (const k in ptrs) delete ptrs[k];
}
addEventListener('blur', resetInput);
const TUT = { on: false, i: 0, yaw: 0, x: 0, z: 0, jumps: 0, wait: 0 };
function tutStart() {
  TUT.on = !S.tut && !!towerOf(MT.mode);
  TUT.i = 0; TUT.wait = 0;
  tutMark();
  tutRender();
}
function tutMark() { TUT.yaw = cam.yaw; TUT.x = P.x; TUT.z = P.z; TUT.jumps = MT.jumps; }
function tutRender() {
  const el = $('tutBox');
  el.style.display = TUT.on ? 'block' : 'none';
  document.body.classList.toggle('tut', TUT.on);
  if (!TUT.on) return;
  const s = TUTSTEPS[TUT.i];
  el.innerHTML = `<b>🧭 첫 등반 ${TUT.i + 1}/${TUTSTEPS.length}</b><span>${isTouch ? s.touch : s.key}</span><button id="tutSkip">건너뛰기</button>`;
  $('tutSkip').onclick = () => { S.tut = 1; TUT.on = false; tutRender(); saveNow(); };
}
function tutDone(id) {
  if (id === 'move') return Math.hypot(P.x - TUT.x, P.z - TUT.z) > 1.5;
  if (id === 'look') return Math.abs(angDiff(TUT.yaw, cam.yaw)) > .5;
  if (id === 'jump') return MT.jumps - TUT.jumps >= 2;
  return MT.secDone >= 1;
}
function tutTick(dt) {
  if (!TUT.on || MT.state !== 'run' || P.dead) return;
  TUT.wait -= dt;
  if (TUT.wait > 0 || !tutDone(TUTSTEPS[TUT.i].id)) return;
  TUT.i++; TUT.wait = .6;
  sfx(1100, .1, 'triangle', .05);
  if (TUT.i >= TUTSTEPS.length) {
    TUT.on = false; S.tut = 1; S.coins += 200; MT.coins += 200;
    toast('🎉 첫 등반 안내 완료! 🪙+200');
    saveNow();
  }
  tutMark();
  tutRender();
}

/* =====================================================================
   20. 쉼터 제단 — 셋 중 하나를 골라 라운드 동안 효과
   ===================================================================== */
const BLMAP = {}; BLESSINGS.forEach(b => { BLMAP[b.id] = b; });
const SHRINE = { list: [], near: '' };
const shrineModes = mode => mode === 'easy' || mode === 'challenge' || mode === 'pro';
function blessSum(k) {
  if (!MT.on || !MT.bless) return 0;
  let n = 0;
  for (const id of MT.bless) if (BLMAP[id].k === k) n += BLMAP[id].v;
  return n;
}
function placeShrines() {
  MT.bless = []; SHRINE.list = []; SHRINE.near = '';
  if (!shrineModes(MT.mode)) return;
  const n = secN();
  for (const at of [2, n - 3]) {
    if (at < 1 || at >= n) continue;
    const r = W.rests[at], h = W.secs[at].h, side = [-DIRS[h][1], DIRS[h][0]];
    const pool = BLESSINGS.filter(b => !(b.k === 'gear' && cardOn('nogear')));
    const opts = [];
    for (let i = -1; i <= 1; i++) {
      const b = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      const x = r.x + side[0] * i * 2.4 + DIRS[h][0] * 2, z = r.z + side[1] * i * 2.4 + DIRS[h][1] * 2;
      const orb = mesh(SPH, basic(b.col), .42, .42, .42, x, r.y + 1.3, z, W.group);
      mesh(BOX, basic(b.col, .35), 1.6, .2, 1.6, 0, -2.9, 0, orb);
      const tag = label(b.em + ' ' + b.n, '#fff', .58);
      tag.position.set(x, r.y + 2.2 + (i ? 0 : .7), z);
      W.group.add(tag);
      opts.push({ id: b.id, x, y: r.y, z, orb, tag });
    }
    SHRINE.list.push({ rest: at, opts, used: false });
  }
}
function updShrines() {
  let near = '';
  for (const s of SHRINE.list) {
    if (s.used) continue;
    for (const o of s.opts) {
      o.orb.position.y = o.y + 1.3 + Math.sin(tNow * 3 + o.x) * .14;
      if (P.dead || Math.abs(P.y - o.y) > 1.5) continue;
      const d = Math.hypot(P.x - o.x, P.z - o.z);
      if (d < .85) return takeBless(s, o.id);
      if (d < 2.2) near = o.id;
    }
  }
  if (near === SHRINE.near) return;
  SHRINE.near = near;
  if (near) toast(`${BLMAP[near].em} <b>${BLMAP[near].n}</b><br>${BLMAP[near].d} · 닿으면 선택`, 1800);
}
function takeBless(shrine, id) {
  const b = BLMAP[id];
  if (!b || shrine.used) return false;
  shrine.used = true;
  for (const o of shrine.opts) { o.orb.visible = o.tag.visible = false; }
  MT.bless.push(id); S.blessN++;
  if (b.k === 'ward') MT.guard++;
  else if (b.k === 'time') MT.limit += b.v;
  else if (b.k === 'gear') {
    for (let i = 0; i < b.v && MT.gear.length < 3; i++) MT.gear.push(pick(GEARS).id);
    renderGearBar();
  }
  banner(b.em + ' ' + b.n, b.col, 1600, b.d);
  puff(P.x, P.y + 1, P.z, b.col, 18, 5, .3);
  bigJingle(); checkAch(); updFlowChip();
  return true;
}

/* =====================================================================
   21. 흐름 — 발판을 쉬지 않고 옮겨 다니면 빨라지고 동전이 늘어요
   ===================================================================== */
const FLOW = { n: 0, t: 0, peak: 0, seen: new Set() };
const FLOWWIN = 2.4;
const flowSpeed = () => Math.min(20, FLOW.n) * .006;
function resetFlow() { FLOW.n = FLOW.t = FLOW.peak = 0; FLOW.seen.clear(); updFlowChip(); }
function flowBreak() {
  if (FLOW.n >= 8) feed(`💫 흐름 ${FLOW.n} 끊김`, '#cbd5e1');
  FLOW.n = FLOW.t = 0; updFlowChip();
}
function flowTick(dt) {
  if (P.dead) return;
  FLOW.t += dt;
  const b = P.grounded ? P.ground : null;
  if (b && !FLOW.seen.has(b)) {
    FLOW.seen.add(b);
    /* 넓은 쉼터는 잠깐 숨을 고르는 곳 */
    if (b.hx === 3.4 && b.hz === 3.4) FLOW.t = 0;
    else {
      FLOW.n = FLOW.t < FLOWWIN ? FLOW.n + 1 : 1;
      FLOW.t = 0; FLOW.peak = Math.max(FLOW.peak, FLOW.n);
      if (FLOW.n > S.flowBest) S.flowBest = FLOW.n;
      if (FLOW.n % 5 === 0) {
        feed(`💫 흐름 ${FLOW.n}! 속도 +${Math.round(flowSpeed() * 100)}%`, '#a5f3fc');
        sfx(880 + Math.min(20, FLOW.n) * 30, .1, 'triangle', .04);
        checkAch();
      }
      updFlowChip();
    }
  } else if (FLOW.n && FLOW.t > FLOWWIN + 1) flowBreak();
}
function updFlowChip() {
  const el = $('flowChip'), bits = [];
  if (FLOW.n >= 3) bits.push('💫 흐름 ' + FLOW.n);
  if (MT.bless && MT.bless.length) bits.push(MT.bless.map(id => BLMAP[id].em).join(''));
  el.style.display = bits.length ? 'block' : 'none';
  el.textContent = bits.join(' · ');
}
/* 구간 통과 때 그 구간에서 가장 길었던 흐름만큼 동전 */
function flowPay() {
  const c = Math.floor(FLOW.peak * 3 * coinMul());
  FLOW.peak = FLOW.n;
  if (c < 9) return 0;
  MT.coins += c; S.coins += c;
  feed(`💫 흐름 보너스 🪙+${fmtInt(c)}`, '#a5f3fc');
  return c;
}

/* =====================================================================
   22. 용암 추격 — 용암보다 빨리! 한 번 잡히면 끝
   ===================================================================== */
const RL = { y: 0, freeze: 0, ice: [], warnT: 0, peakY: 0 };
const isRush = () => MT.mode === 'lava';
function rushStart() {
  RL.ice = []; RL.freeze = 0; RL.warnT = 0; RL.peakY = 0;
  if (!isRush()) return;
  RL.y = RUSH.startY;
  W.lavaMesh.position.y = W.lavaY = RL.y;
  S.rush.runs++;
  /* 체크포인트는 쓸모가 없으니 로켓으로 바꿔요 */
  MT.gear = MT.gear.map(g => (g === 'check' ? 'rocket' : g));
  for (const k of W.pickups) if (k.g === 'check') { k.g = 'rocket'; k.mesh.material.color.set(GMAP.rocket.col); }
  for (let i = 2; i < W.rests.length - 1; i += 2) {
    const r = W.rests[i];
    const m = mesh(SPH, basic('#67e8f9'), .45, .65, .45, r.x + 1.8, r.y + 1.2, r.z - 1.8, W.group);
    mesh(BOX, basic('#e0f2fe', .3), 1.6, .25, 1.6, 0, 0, 0, m);
    RL.ice.push({ x: r.x + 1.8, y: r.y, z: r.z - 1.8, m, got: false });
  }
  setTimeout(() => { if (isRush() && MT.on) toast('🌋 용암이 올라와요! 💠 얼음 수정은 용암을 잠깐 얼려요', 3200); }, 500);
}
function lavaSpeed(t, gap) {
  let v = RUSH.base + t * RUSH.accel;
  /* 멀리 달아나면 용암이 바짝 따라와요 */
  if (gap > RUSH.gap) v += (gap - RUSH.gap) * .12;
  return v;
}
function rushTick(dt) {
  if (!isRush() || MT.state !== 'run') return;
  RL.peakY = Math.max(RL.peakY, P.y);
  for (const c of RL.ice) {
    if (c.got) continue;
    c.m.rotation.y += dt * 2.5;
    if (P.dead || Math.hypot(P.x - c.x, P.z - c.z) > 1.1 || Math.abs(P.y - c.y) > 2) continue;
    c.got = true; c.m.visible = false; RL.freeze = RUSH.freeze;
    toast(`💠 용암이 ${RUSH.freeze}초 동안 얼어붙었어요!`, 1600); slide(1200, 300, .4, 'triangle', .06);
  }
  if (RL.freeze > 0) RL.freeze -= dt;
  else if (MT.t > 4) RL.y += lavaSpeed(MT.t, P.y - RL.y) * dt;
  W.lavaY = RL.y; W.lavaMesh.position.y = RL.y;
  W.lavaMesh.material.color.set(RL.freeze > 0 ? '#7dd3fc' : '#f97316');
  RL.warnT -= dt;
  if (RL.warnT <= 0 && P.y - RL.y < 7 && RL.freeze <= 0) {
    RL.warnT = 1.4; sfx(150, .25, 'sawtooth', .05);
    banner('🔥 용암이 가까워요!', '#fb923c', 900);
  }
}
const lavaGap = () => Math.max(0, Math.round(P.y - RL.y));
/* 처음 도달한 구간 보상은 한 번만 */
function rushMarks(done) {
  const rows = [];
  for (const m of RUSH.marks) {
    if (done < m.n || S.rush.got[m.n]) continue;
    S.rush.got[m.n] = 1;
    const c = Math.floor(m.coin * coinMul());
    S.coins += c;
    rows.push([`🎖️ 첫 ${m.n}구간 돌파`, '+🪙' + fmtInt(c)]);
    if (m.title) { S.own.title[m.title] = 1; rows.push(['👑 새 칭호', m.title]); }
  }
  return rows;
}
function rushEnd() {
  if (MT.state === 'end') return;
  MT.state = 'end'; MT.on = false;
  $('kitBox').style.display = 'none'; $('deathBox').style.display = 'none';
  const done = MT.secDone, high = Math.round(RL.peakY), rows = [];
  const record = done > S.rush.best || (done === S.rush.best && high > S.rush.high);
  if (record) { S.rush.best = done; S.rush.high = Math.max(S.rush.high, high); }
  const win = done >= secN();
  rows.push(['🧗 통과한 구간', done + ' / ' + secN()], ['📏 도달 높이', high + 'm'], ['⏱️ 버틴 시간', fmtClock(MT.t)]);
  if (record && done > 0) rows.push(['🎉 최고 기록', done + '구간']);
  rows.push(...rushMarks(done));
  if (done >= RUSH.dailyNeed && S.rush.day !== today()) {
    S.rush.day = today();
    const c = Math.floor(RUSH.daily * coinMul());
    S.coins += c;
    rows.push(['📅 오늘의 추격 보상', '+🪙' + fmtInt(c)]);
  }
  rows.push(['🪙 구간·동전', '+' + fmtInt(MT.coins)]);
  addXp(done ? 15 + done * 10 : 0);
  S.hist.unshift({ d: today(), m: 'lava', s: done, n: secN(), t: Math.floor(MT.t), f: MT.falls, w: win ? 1 : 0, p: 0 });
  S.hist.length = Math.min(S.hist.length, 15);
  if (win) { bigJingle(); fxCeremony(); } else dieSfx();
  checkAch(); saveNow();
  advResult(win ? '🏆 용암을 따돌렸어요!' : '🌋 용암에 잡혔어요', rows, [['🔁 다시 추격', () => startRound('lava')], ['🏠 로비로', toLobby]]);
  afterRound();
}

/* =====================================================================
   23. 서리 여왕의 공격 (바둑판 폭발 · 십자 빛줄기)
   ===================================================================== */
const CHK = { marks: null, owner: null, t: 0, par: 0, live: false };
Object.assign(ATKN, { checker: '🧊 얼음 바둑판! 붉은 칸에서 옆 칸으로', cross: '❄️ 십자 냉기! 대각선으로 피해요' });
function chkMarks() {
  if (CHK.owner === BOSS) return CHK.marks;
  const red = basic('#38bdf8', .45), cell = AR / 2;
  CHK.marks = [];
  for (let i = 0; i < 16; i++) {
    const m = mesh(BOX, red, cell - .3, .1, cell - .3, -AR + cell * (i % 4 + .5), .06, -AR + cell * (Math.floor(i / 4) + .5), W.group);
    m.visible = false;
    CHK.marks.push({ m, par: (i % 4 + Math.floor(i / 4)) % 2 });
  }
  CHK.owner = BOSS; CHK.live = false;
  return CHK.marks;
}
const chkCell = v => clamp(Math.floor((v + AR) / (AR / 2)), 0, 3);
ATTACK.checker = () => {
  const marks = chkMarks();
  if (CHK.live) return;
  /* 지금 서 있는 칸이 터져요 */
  CHK.par = (chkCell(P.x) + chkCell(P.z)) % 2;
  CHK.t = BOSS.rage ? 1.3 : 1.7; CHK.live = true;
  for (const k of marks) { k.m.visible = k.par === CHK.par; k.m.scale.y = .1; k.m.position.y = .06; }
};
ATTACK.cross = () => {
  let n = 0;
  for (const l of BOSS.lanes) {
    if (l.live || n >= 2) continue;
    l.alongX = n === 0;
    l.v = clamp(l.alongX ? P.z : P.x, -AR + 2, AR - 2);
    l.t = 1.6; l.live = true; n++;
    l.m.position.set(l.alongX ? 0 : l.v, .04, l.alongX ? l.v : 0);
    l.m.rotation.y = l.alongX ? Math.PI / 2 : 0;
    l.m.scale.set(4, .08, AR * 2); l.m.visible = true;
  }
};
function updChecker(dt) {
  if (!BOSS || CHK.owner !== BOSS || !CHK.live) return;
  const before = CHK.t;
  CHK.t -= dt * advHazMul();
  if (before >= 0 && CHK.t < 0) {
    for (const k of CHK.marks) if (k.m.visible) { k.m.scale.y = 1.8; k.m.position.y = .9; }
    sfx(1400, .2, 'square', .04); shake(.2);
  }
  if (CHK.t < -.35) { CHK.live = false; for (const k of CHK.marks) k.m.visible = false; }
}
function checkerHit() {
  if (!BOSS || CHK.owner !== BOSS || !CHK.live || CHK.t >= 0 || P.y > 1.6) return false;
  return (chkCell(P.x) + chkCell(P.z)) % 2 === CHK.par;
}
function clearChecker() {
  CHK.live = false;
  if (CHK.marks && CHK.owner === BOSS) for (const k of CHK.marks) k.m.visible = false;
}

/* =====================================================================
   24. 로비 묶음 · 다음 목표 · 하늘 고르기
   ===================================================================== */
const GROUPS = [
  { id: 'go', em: '🗼', n: '도전', tabs: ['play', 'tower', 'adv', 'hub'] },
  { id: 'gear', em: '🎒', n: '꾸미기', tabs: ['shop', 'upg', 'craft', 'pet'] },
  { id: 'goal', em: '🎯', n: '목표', tabs: ['miss', 'ach', 'codex', 'log'] },
  { id: 'rank', em: '🏆', n: '순위', tabs: ['rank'] },
  { id: 'etc', em: '⚙️', n: '설정', tabs: ['set', 'rb'] }
];
const groupLast = {};
const groupOf = t => GROUPS.find(g => g.tabs.includes(t)) || GROUPS[0];
const missionReady = m => { const d = MISSIONS.find(x => x.k === m.k); return !m.claimed && !!d && m.p >= d.goal[m.tier]; };
const weekReady = q => { const d = WEEKLY.find(w => w.id === q.id); return !q.got && !!d && q.p >= d.goal; };
/* 받을 보상이 있는 탭에는 빨간 점 */
function tabDot(t) {
  if (t === 'miss') return (updateMission(), updateWeek(), S.miss.list.some(missionReady) || S.week.list.some(weekReady));
  if (t === 'log') return ROAD.some(r => !S.road[r.lv] && S.lvl >= r.lv);
  if (t === 'hub') return questRoll().list.some(q => !q.got && q.p >= q.goal) || SECTIONS.some(s => secPending(s.id) > 0);
  if (t === 'adv') return CHAPTERS.some(c => !S.adv.chest[c.id] && chapterStars(c) >= 10) || ADVACHS.some(a => !S.adv.ach[a.id] && advValues()[a.k] >= a.v);
  return false;
}
function renderTabs() {
  const g = groupOf(lobbyTab), names = {};
  TABS.forEach(t => { names[t[0]] = t[1]; });
  const dot = on => (on ? '<i class="dot"></i>' : '');
  $('lbTabs').innerHTML = GROUPS.map(x => `<button data-g="${x.id}" class="${x === g ? 'on' : ''}"><b>${x.em}</b>${x.n}${dot(x.tabs.some(tabDot))}</button>`).join('');
  $('lbSub').style.display = g.tabs.length > 1 ? 'flex' : 'none';
  $('lbSub').innerHTML = g.tabs.map(t => `<button data-t="${t}" class="${t === lobbyTab ? 'on' : ''}">${names[t]}${dot(tabDot(t))}</button>`).join('');
  const go = t => {
    lobbyTab = t; groupLast[groupOf(t).id] = t;
    sfx(600, .05); renderLobby(); $('lbBody').scrollTop = 0;
    if (t === 'rank') reqRank();
  };
  $('lbTabs').querySelectorAll('button').forEach(b => {
    b.onclick = () => { const x = GROUPS.find(q => q.id === b.dataset.g); go(groupLast[x.id] || x.tabs[0]); };
  });
  $('lbSub').querySelectorAll('button').forEach(b => { b.onclick = () => go(b.dataset.t); });
  const on = $('lbSub').querySelector('.on');
  if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
/* 지금 하면 좋은 일 — 처음 하는 학생도 헤매지 않게 */
function nextGoals() {
  const out = [];
  const add = (em, text, act) => out.push({ em, text, act });
  const tab = t => () => { lobbyTab = t; renderLobby(); };
  updateMission();
  if (!S.st.easyWins && !S.wins) add('🌱', '입문 탑 꼭대기에 처음 올라 보기', () => startRound('easy'));
  if (S.miss.list.some(missionReady)) add('📋', '완료한 미션 보상 받기', tab('miss'));
  if (tabDot('log')) add('🎁', '레벨 보상 받기', tab('log'));
  if (tabDot('hub')) add('🏅', '광장에 받을 보상이 있어요', () => { hbView = questRoll().list.some(q => !q.got && q.p >= q.goal) ? 'quest' : 'medal'; tab('hub')(); });
  if (tabDot('adv')) add('🧰', '원정 상자·업적 받기', tab('adv'));
  const up = UPGRADES.find(u => upLv(u.id) < u.max && S.coins >= upCost(u, upLv(u.id)));
  if (up) add('💪', `${up.n} 강화할 수 있어요 (🪙${fmtInt(upCost(up, upLv(up.id)))})`, tab('upg'));
  if (S.lvl >= 3 && !(S.dly.day === today() && S.dly.done)) add('📅', '오늘의 탑 첫 정상 🪙800', () => startRound('daily'));
  if (S.rush.day !== today()) add('🌋', `용암 추격 ${RUSH.dailyNeed}구간 → 오늘 🪙${RUSH.daily}`, () => startRound('lava'));
  const stage = STAGES.find(s => !(S.adv.stars[s.id] & 1));
  if (stage) add('🗺️', `원정 「${stage.n}」 도전`, () => startRound('story', stage.id));
  return out;
}
let goalList = [];
function playExtraHtml() {
  goalList = nextGoals().slice(0, 2);
  let h = `<button class="bigbtn r" data-rush="1">🌋 용암 추격 <small>최고 ${S.rush.best}구간</small></button>`;
  if (goalList.length) h += '<h3>👉 다음 목표</h3>' + goalList.map((g, i) => `<div class="row"><div class="em">${g.em}</div><div class="tx"><b>${g.text}</b></div><button data-next="${i}">가기</button></div>`).join('');
  return h;
}
/* 결과 화면 아래에 다음 할 일 하나를 붙여요 */
function afterRound() {
  resetInput(); window.SBXIB_HOLD = false;
  TUT.on = false; tutRender();
  jetPack.visible = false;
  addSplitTable();
  const g = nextGoals()[0];
  if (g) {
    const b = document.createElement('button');
    b.className = 'btn y'; b.id = 'resNext';
    b.textContent = `👉 ${g.em} ${g.text}`;
    b.onclick = () => { toLobby(); g.act(); };
    $('resBody').appendChild(b);
  }
  if (window.SBXIB) try { SBXIB.fire('e'); } catch (e) { /* 무시 */ }
}
function skyHtml() {
  return '<h3>🌌 하늘 테마</h3>' + SKIES.map(s => {
    const own = skyOwned(s.id), on = S.sky === s.id;
    const sw = s.top ? `<i style="display:inline-block;width:64px;height:14px;border-radius:7px;background:linear-gradient(90deg,${s.top},${s.mid},${s.low})"></i>` : '탑마다 어울리는 하늘';
    return `<div class="row"><div class="em">${s.em}</div><div class="tx"><b>${s.n}</b><small>${sw}</small></div><button class="${on ? 'eq' : ''}" data-sky="${s.id}">${on ? '사용중' : own ? '사용' : '🪙 ' + fmtInt(s.price)}</button></div>`;
  }).join('');
}
function pickSky(id) {
  const s = SKYMAP[id];
  if (!s) return false;
  if (!skyOwned(id)) {
    if (S.coins < s.price) { errSfx(); toast('동전이 부족해요'); return false; }
    S.coins -= s.price; S.skyOwn[id] = 1; jingle();
  } else sfx(600, .05);
  S.sky = id;
  skyNow = '';
  applySky('challenge');
  saveNow(); renderLobby();
  return true;
}
function wirePlus(q) {
  q('[data-rush]', b => { b.onclick = () => startRound('lava'); });
  q('[data-next]', b => { b.onclick = () => goalList[+b.dataset.next].act(); });
  q('[data-sky]', b => { b.onclick = () => pickSky(b.dataset.sky); });
}
/* 저장의 새 항목 다듬기 */
function mergePlus(s, d) {
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const num = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const r = obj(d.rush), rb = obj(d.rbDay);
  s.rush = { best: num(r.best), high: num(r.high), runs: num(r.runs), got: Object.assign({}, obj(r.got)), day: typeof r.day === 'string' ? r.day : '' };
  s.rbDay = { day: typeof rb.day === 'string' ? rb.day : '', got: Object.assign({}, obj(rb.got)) };
  s.sky = SKYMAP[d.sky] ? d.sky : 'auto';
  s.skyOwn = Object.assign({}, obj(d.skyOwn));
  s.flowBest = num(d.flowBest); s.blessN = num(d.blessN); s.chestN = num(d.chestN);
  /* 이미 여러 판 한 사람에게는 첫 등반 안내를 띄우지 않아요 */
  s.tut = d.tut || num(d.rounds) >= 3 ? 1 : 0;
}
/* 루비 보상은 종류마다 하루 한 번 (저장부터 하고 지급) */
function dailyRobux(key, n) {
  if (S.rbDay.day !== today()) S.rbDay = { day: today(), got: {} };
  if (S.rbDay.got[key]) return false;
  S.rbDay.got[key] = 1;
  saveNow();
  award(n);
  return true;
}

/* 라운드 시작 때 새 기능 준비 */
function plusStart() {
  window.SBXIB_HOLD = true;
  resetInput(); resetFlow(); clearChecker();
  MT.splits = []; MT.fallsBy = []; marks = [];
  NEAR.seen.clear(); NEAR.cur = null; NEAR.n = 0;
  placeChest(); addEdges(); placeShrines(); rushStart(); applySky(MT.mode);
  P.launchT = 0;
  if (!(MT.adv && MT.adv.guard)) { aimAt(0, true); AIM.rest = 0; }
  tutStart();
}
function plusTick(dt) {
  gearTick(dt); updChest(dt); nearTick(dt); flowTick(dt); updShrines(); updAim(dt); tutTick(dt); updChecker(dt);
}

/* =====================================================================
   25. 새 장비 3종 (자석 · 시간 정지 · 제트팩)
   ===================================================================== */
const jetPack = new THREE.Group();
for (const side of [-1, 1]) {
  mesh(BOX, mat('#94a3b8'), .2, .55, .2, side * .17, 1.25, .34, jetPack);
  mesh(BOX, basic('#fb923c'), .12, .14, .12, side * .17, .92, .34, jetPack);
}
jetPack.visible = false;
avatar.add(jetPack);
const GEARFX = {
  magnet(ext) { P.magT = 14 * ext; },
  stop(ext) { KIT.jamT = Math.max(KIT.jamT, 5 * ext); },
  jet(ext) { P.jetT = 4 * ext; toast('🛩️ 점프를 꾹 누르면 날아올라요', 1400); }
};
/* 물리 한 단계마다: 점프를 누르고 있으면 위로 밀어 올려요 */
function jetPhys() {
  if (!(P.jetT > 0) || !P.jumpHeld || P.launchT > 0) return;
  P.vy = Math.min(9, P.vy + 80 / 120);
  P.grounded = false;
}
function gearTick(dt) {
  P.magT = Math.max(0, P.magT - dt);
  P.jetT = Math.max(0, P.jetT - dt);
  jetPack.visible = P.jetT > 0 && !cam.fp;
  if (P.jetT > 0 && P.jumpHeld && !P.dead && Math.random() < dt * 20) puff(P.x, P.y + .7, P.z, '#fdba74', 1, .8, .18);
}

/* =====================================================================
   26. 보물 상자 · 아슬아슬 보너스 · 추락 표시
   ===================================================================== */
const CHEST = { c: null };
/* 별이 없는 쉼터 옆에 작은 섬을 만들고 상자를 올려요 */
function placeChest() {
  CHEST.c = null;
  if (!(towerOf(MT.mode) || isRush()) || W.rests.length < 4) return;
  const order = [];
  for (let k = 2; k < W.rests.length - 1; k++) order.push(k);
  order.sort(() => Math.random() - .5);
  for (const k of order) {
    const r = W.rests[k], h = W.secs[k].h, out = Math.random() < .5 ? 1 : -1;
    const x = r.x - DIRS[h][1] * 7.4 * out, z = r.z + DIRS[h][0] * 7.4 * out;
    if (W.boxes.some(b => Math.abs(b.x - x) < b.hx + 1.3 && Math.abs(b.z - z) < b.hz + 1.3 && Math.abs(b.y - r.y) < 4)) continue;
    addBox(x, r.y + .1, z, 1.1, .25, 1.1, 'solid', '#a16207', { unsafe: true });
    const g = new THREE.Group();
    g.position.set(x, r.y + .35, z);
    mesh(BOX, mat('#b45309'), 1, .55, .7, 0, .28, 0, g);
    const lid = new THREE.Group();
    lid.position.set(0, .56, -.35);
    mesh(BOX, mat('#d97706'), 1.04, .22, .74, 0, .1, .35, lid);
    mesh(BOX, basic('#fde047'), .18, .22, .06, 0, .02, .73, lid);
    g.add(lid);
    W.group.add(g);
    CHEST.c = { x, y: r.y, z, lid, open: false, t: 0 };
    return;
  }
}
/* 무작위 보상: 동전이 가장 흔하고 토큰은 아주 드물어요 */
function chestLoot() {
  const roll = Math.random();
  if (roll < .04) { S.tokens++; return '🔁 되돌리기 토큰 1개'; }
  if (roll < .16) { const s = giveSticker(null, true); return s.album.list[s.i][0] + ' 스티커'; }
  if (roll < .34) return '🧰 ' + giveMats(3, true);
  if (roll < .48 && !cardOn('nogear') && MT.gear.length < 3) {
    const g = pick(GEARS);
    MT.gear.push(g.id); renderGearBar();
    return g.em + ' ' + g.n;
  }
  const c = Math.floor(ri(12, 28) * 10 * coinMul());
  MT.coins += c; S.coins += c;
  return '🪙 ' + fmtInt(c);
}
function updChest(dt) {
  const c = CHEST.c;
  if (!c) return;
  if (c.open) {
    if (c.t < 1) { c.t = Math.min(1, c.t + dt * 4); c.lid.rotation.x = -1.9 * c.t; }
    return;
  }
  if (P.dead || Math.hypot(P.x - c.x, P.z - c.z) > 1.2 || Math.abs(P.y - c.y - .35) > 1.2) return;
  c.open = true; S.chestN++;
  banner('🎁 보물 상자!', '#fde047', 1700, chestLoot());
  puff(c.x, c.y + 1.2, c.z, '#fde047', 20, 5, .25);
  bigJingle(); checkAch(); saveNow();
}
/* 장애물을 아주 가까이 스치고 살아남으면 작은 보너스 (장애물마다 한 번) */
const NEAR = { seen: new Set(), cur: null, t: 0, n: 0 };
function dangerNear() {
  const m = .38;
  for (const b of W.boxes) {
    if (b.kind !== 'kill') continue;
    if (Math.abs(P.x - b.x) < b.hx + PW + m && Math.abs(P.z - b.z) < b.hz + PW + m && P.y < b.y + b.hy + m && P.y + PH > b.y - b.hy - m) return b;
  }
  for (const p of W.pends) {
    if (Math.hypot(P.x - p.bx, clamp(p.y, P.y, P.y + PH) - p.y, P.z - p.bz) < p.r + PW * .6 + m) return p;
  }
  for (const s of W.saws) {
    if (P.y < s.y + 1.5 && Math.hypot(P.x - s.x, P.z - s.z) < 1 + PW + m) return s;
  }
  for (const r of W.rollers) {
    if (Math.hypot(P.x - r.x, P.y + .9 - r.y, P.z - r.z) < 1.5 + m) return r;
  }
  return null;
}
function nearTick(dt) {
  if (P.dead || P.shield > 0) { NEAR.cur = null; return; }
  const h = dangerNear();
  if (h && !NEAR.seen.has(h) && !NEAR.cur) { NEAR.cur = h; NEAR.t = 0; }
  if (!NEAR.cur) return;
  NEAR.t += dt;
  if (h === NEAR.cur || NEAR.t < .35) return;
  NEAR.seen.add(NEAR.cur); NEAR.cur = null; NEAR.n++;
  const c = Math.max(1, Math.round(5 * coinMul()));
  MT.coins += c; S.coins += c;
  feed(`😎 아슬아슬! 🪙+${c}`, '#f0abfc'); sfx(1600, .08, 'triangle', .04);
}
/* 이번 라운드에 떨어진 곳에 ✖ 표시 */
let marks = [];
function markDeath(why) {
  if (!W || (MT.adv && MT.adv.guard)) return;
  const at = (why === 'fall' || why === 'lava') ? P.safe : P;
  if (!at) return;
  const g = new THREE.Group();
  g.position.set(at.x, at.y + .12, at.z);
  for (const a of [Math.PI / 4, -Math.PI / 4]) mesh(BOX, basic('#dc2626'), 1.1, .06, .2, 0, 0, 0, g).rotation.y = a;
  W.group.add(g);
  marks.push(g);
  if (marks.length > 8) {
    const old = marks.shift();
    W.group.remove(old);
    old.children.forEach(o => o.material.dispose());
  }
}

/* =====================================================================
   27. 구간 성적표 (결과 화면)
   ===================================================================== */
function noteSplit(i, rec) {
  if (!rec || !MT.splits) return;
  MT.splits.push({ i, sid: rec.sid, time: rec.time, prev: rec.prev, falls: MT.fallsBy[i - 1] || 0 });
}
function splitHtml() {
  const list = (MT.splits || []).slice();
  const stuck = MT.secDone < secN() ? W.secs[MT.secDone] : null;
  if (!list.length && !stuck) return '';
  let h = '<h3 style="margin:12px 0 2px">📒 구간 성적표</h3>';
  for (const s of list) {
    const d = SECTIONS[secIdx(s.sid)];
    const diff = s.prev ? s.time - s.prev : 0;
    const tag = !s.prev ? '첫 기록' : diff < 0 ? `<span style="color:#86efac">신기록 ${diff.toFixed(1)}초</span>` : `<span style="color:#fca5a5">+${diff.toFixed(1)}초</span>`;
    h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${s.i}. ${d.n}</b><small>${s.time.toFixed(1)}초 · ${tag} · ${s.falls ? '추락 ' + s.falls : '✨ 무추락'}</small></div></div>`;
  }
  if (stuck && !(MT.adv && (MT.adv.guard || MT.adv.floor))) {
    const d = SECTIONS[stuck.id], falls = MT.fallsBy[MT.secDone] || 0;
    h += `<div class="row chap"><div class="em">${d.em}</div><div class="tx"><b>막힌 곳: ${d.n}</b><small>${falls ? '여기서 ' + falls + '번 떨어졌어요<br>' : ''}💡 ${SECTIPS[d.id]}</small></div><button id="resDrill" data-sid="${d.id}">연습</button></div>`;
  }
  return h;
}
function addSplitTable() {
  if (!W || !W.secs.length) return;
  const box = document.createElement('div');
  box.innerHTML = splitHtml();
  $('resBody').appendChild(box);
  const b = box.querySelector('#resDrill');
  if (b) b.onclick = () => { $('ovResult').classList.remove('on'); startRound('train', b.dataset.sid); };
}

/* =====================================================================
   28. 날씨 조각 · 착지 반동
   ===================================================================== */
const WEATHER = {
  day: null,
  sunset: null,
  candy: { col: '#f9a8d4', vy: -1.1, size: .24 },
  night: { col: '#fef08a', vy: .25, size: .18 },
  aurora: { col: '#f8fafc', vy: -1.8, size: .2 },
  inferno: { col: '#fb923c', vy: 1.6, size: .2 }
};
const WN = 90;
const wxGeo = new THREE.BufferGeometry();
{
  const pts = new Float32Array(WN * 3);
  for (let i = 0; i < pts.length; i++) pts[i] = rnd(-22, 22);
  wxGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
}
const wxPts = new THREE.Points(wxGeo, new THREE.PointsMaterial({ color: '#ffffff', size: .2, transparent: true, opacity: .8, depthWrite: false }));
wxPts.frustumCulled = false;
wxPts.visible = false;
scene.add(wxPts);
function updWeather(dt) {
  const w = WEATHER[skyNow];
  wxPts.visible = !!w && !!S.set.quality;
  if (!wxPts.visible) return;
  wxPts.material.color.set(w.col);
  wxPts.material.size = w.size;
  wxPts.position.set(P.x, P.y, P.z);
  const a = wxGeo.attributes.position;
  for (let i = 0; i < WN; i++) {
    let y = a.getY(i) + w.vy * dt;
    if (y < -20) y += 40; else if (y > 20) y -= 40;
    a.setY(i, y);
    a.setX(i, a.getX(i) + Math.sin(tNow + i) * dt * .5);
    if (Math.abs(a.getX(i)) > 24) a.setX(i, rnd(-20, 20));
  }
  a.needsUpdate = true;
}
/* 착지하면 살짝 눌렸다 펴져요 */
const SQUASH = { t: 0, air: false, vy: 0 };
function updSquash(dt) {
  if (SQUASH.air && P.grounded && SQUASH.vy < -8) SQUASH.t = .16;
  SQUASH.air = !P.grounded; SQUASH.vy = P.vy;
  SQUASH.t = Math.max(0, SQUASH.t - dt);
  const k = SQUASH.t / .16;
  avatar.scale.set(1 + k * .18, 1 - k * .22, 1 + k * .18);
}

/* =====================================================================
   13. 메시지 (플록스랜드)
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
    if ($('lobby').style.display !== 'none') { $('lbRb').textContent = '💎 ♦ ' + (RBADMIN ? '∞' : fmtInt(RB)); if (lobbyTab === 'rb') renderLobby(); }
  } else if (d.type === 'sablox-flush') saveNow();
  else if (d.type === 'sablox-respawn') { if (MT.on && !P.dead) die('fall'); }
  else if (d.type === 'sablox-grant') { window.__sbxGrant = true; try { rbBuy(d.item); } finally { window.__sbxGrant = false; } }
  else if (d.type === 'sablox-spend-result') {
    const p = rbPend[d.reqId];
    if (!p) return;
    clearTimeout(p.t); delete rbPend[d.reqId];
    if (!d.ok) return toast(d.error === 'not enough' ? '루비가 부족해요' : '결제 실패: ' + d.error);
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
    updPet(dt);
    for (const b of MT.bots) updBot(b, dt, now);
    hudT -= dt; if (hudT <= 0) { hudT = .1; updHUD(); }
  } else {
    updWorld(dt);
    avatar.position.set(P.x, P.y, P.z);
    animAvatar(dt, 0, false, now / 1000);
    updPet(dt);
  }
  updPart(dt);
  updCamera(dt);
  updShake(dt);
  updShadow(); updBeacon(); updScenery(dt); updWeather(dt); updSquash(dt);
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
if (window.__tohHook) window.__tohHook({ S: () => S, MT, P, cam, W: () => W, startRound, physStep, updWorld, checkKill, updRound, useGear, endRound, toLobby, renderLobby, setLobbyTab: t => { lobbyTab = t; }, genSection, buildTower, die, respawn, secClear, merge, setSave: v => { S = v; }, saveNow, startEvent, updEvents, clearEvent, EV, extraKill, windAt, updExtra, updGems, collectGem, useGuard, recordSection, settleRun, checkAch, achExtra, bumpWeek, updateWeek, masteryOf, petLv, petBonus, feedPet, towerSeed, towerCfg, roundLimit, wireLobby, curSecText, weekKey, medalFor, rollGoals, checkGoals, saveGhost, ghostData, ghostAt, updGhost, buyVendor, updVendor, vend: () => vend, warpTo, openPause, closePause, ghostMesh: () => ghostMesh, compassText, arrowTo, weakSections, toggleCard, claimRoad, cardMul, claimWeek, adv: { KIT, boss: () => BOSS, bossAttack, bossHit, updBoss, breakCrystal, useSkill, useItem, craft, buildBench, toggleSlot, pickSkill, buySkill, claimChest, claimAdvAch, takeRelic, floorClear, normAdv, giveMats, updAdvSections, stageOpen, totalStars, kitPhys, updKit, netSave, STAGES, setView: (a, c) => { if (a) advView = a; if (c) craftView = c; } }, buyOrEquip, useGuard, lockCards, ROAD });
// 단독 실행 (iframe 밖)
if (!inFrame) {
  try { const raw = localStorage.getItem('toh_save'); S = merge(raw ? JSON.parse(raw) : null); } catch (e) { S = defSave(); }
  setTimeout(boot, 50);
} else {
  try { parent.postMessage({ type: 'sablox-ready', game: 'toh' }, '*'); } catch (e) { /* 무시 */ }
  setTimeout(() => { if (!booted) { try { const raw = localStorage.getItem('toh_save'); if (raw) S = merge(JSON.parse(raw)); } catch (e) { /* 무시 */ } } }, 4000);
}
requestAnimationFrame(frame);

/* ===== 📺 광고 보상 (FloxLand 소개 영상) ===== */
if (window.SBXAD) { const adR = () => 250 + S.lvl * 40; SBXAD.mount({ game: 'toh', ib:{gain:m=>{const r=Math.round(adR()*m);S.coins+=r;saveNow();return '🪙 +'+r},lose:m=>{const r=Math.min(S.coins,Math.round(adR()*m));S.coins-=r;saveNow();return r?'🪙 -'+r:''}}, text: () => '🪙 ' + adR() + ' + 🔁 토큰 1개', give: () => { const r = adR(); S.coins += r; S.tokens = (S.tokens | 0) + 1; saveNow(); toast('🪙 +' + r + ' · 🔁 +1'); return '🪙 ' + r + ' + 🔁 토큰 1개!'; } }); }

})();
