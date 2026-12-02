/* =====================================================================
   펫 타기 월드 — SABLOX
   - 알을 부화시켜 펫을 키우고, 탈것·날기 포션으로 함께 달리고 날아요
   - 펫 할 일 · 나이 · 네온/메가 네온 · 레이스 · 하늘 고리 · 액세서리
   ===================================================================== */
(() => {
'use strict';

/* ---------------- 기본 도구 ---------------- */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const fmt = n => Math.floor(n).toLocaleString('ko-KR');
const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const D = window.PRD;
const { RAR, AGES, NEON_AGES, AGE_XP, PETS, EGGS, NEEDS, PLACES, SHOP, ACC, RBSHOP, TITLES } = D;
const PET = {};
PETS.forEach(p => { PET[p.k] = p; });
const inFrame = window.parent !== window;

/* ---------------- 소리 ---------------- */
let ac = null;
function sfx(f, d, type, vol) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.value = f;
    g.gain.value = vol || .06;
    o.connect(g); g.connect(ac.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + (d || .1));
    o.stop(ac.currentTime + (d || .1) + .02);
  } catch (e) { /* 소리 없음 */ }
}
const jingle = () => { sfx(784, .12); setTimeout(() => sfx(988, .12), 100); setTimeout(() => sfx(1318, .25), 200); };

/* ---------------- 알림 ---------------- */
let toastT = 0;
function toast(t, ms) {
  const el = $('toast');
  el.textContent = t;
  el.style.opacity = 1;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.style.opacity = 0; }, ms || 2200);
}
let bannerT = 0;
function banner(t, col, ms) {
  const el = $('banner');
  el.textContent = t;
  el.style.color = col || '#fff';
  el.style.opacity = 1;
  clearTimeout(bannerT);
  bannerT = setTimeout(() => { el.style.opacity = 0; }, ms || 2400);
}

/* ---------------- 저장 ---------------- */
function defSave() {
  return {
    v: 1, bucks: 900, xp: 0, lv: 1,
    pets: [], eq: null, eq2: null,
    inv: { food: 5, water: 5, toy: 0, ride: 0, fly: 0, age: 0, neonp: 0, grow: 0 },
    acc: {}, eggs: [], dex: {},
    st: { hatched: 0, needs: 0, races: 0, wins: 0, rings: 0, earned: 0, neon: 0, mega: 0, walked: 0 },
    perk: {}, daily: '', streak: 0, payT: 0, best: 0, starter: 0, q: null
  };
}
let S = defSave();
let user = null, RB = 0, RBADMIN = false;
function merge(d) {
  const s = defSave();
  if (d && typeof d === 'object' && d.v) {
    for (const k in s) if (d[k] !== undefined) s[k] = d[k];
    for (const k of ['inv', 'st', 'perk', 'acc', 'dex']) s[k] = Object.assign(defSave()[k], d[k] || {});
    s.pets = (s.pets || []).filter(p => p && PET[p.k]);
    s.eggs = (s.eggs || []).filter(e => e && EGGS.find(x => x.id === e.e));
  }
  return s;
}
let lastSave = 0;
function saveNow() {
  lastSave = performance.now();
  try { localStorage.setItem('petride_save', JSON.stringify(S)); } catch (e) { /* 용량 */ }
  if (inFrame) { try { parent.postMessage({ type: 'sablox-save', game: 'petride', data: S }, '*'); } catch (e) { /* 무시 */ } }
}
function award(n) { if (inFrame) { try { parent.postMessage({ type: 'sablox-award', game: 'petride', amount: n }, '*'); } catch (e) { /* 무시 */ } } }
const rankStats = () => ({ pets: S.pets.length, leg: S.pets.filter(p => PET[p.k].r === 4).length, lv: S.lv });
function submitRank() { if (inFrame) { try { parent.postMessage({ type: 'sablox-rank-submit', game: 'petride', name: user && user.name, stats: rankStats() }, '*'); } catch (e) { /* 무시 */ } } }
function addBucks(n, vipOk) {
  const v = Math.round(n * (vipOk && S.perk.vip ? 2 : 1));
  S.bucks += v;
  if (v > 0) S.st.earned += v;
  return v;
}
function addXp(n) {
  S.xp += n;
  let up = false;
  while (S.xp >= S.lv * 100) { S.xp -= S.lv * 100; S.lv++; up = true; }
  if (up) {
    const b = addBucks(100 + S.lv * 20);
    banner('⬆️ 레벨 ' + S.lv + '!', '#fde047');
    toast('레벨업 보너스 💰 ' + fmt(b), 2500);
    jingle();
    if (S.lv % 10 === 0) award(5);
    submitRank();
  }
}
const title = () => { let t = TITLES[0].n; TITLES.forEach(x => { if (S.lv >= x.lv) t = x.n; }); return t; };

/* ---------------- 3D 장면 ---------------- */
const cv = $('cv');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
const scene = new THREE.Scene();
const SKY = new THREE.Color(0x8ad4ff);
scene.background = SKY;
scene.fog = new THREE.Fog(0x8ad4ff, 120, 420);
const camera = new THREE.PerspectiveCamera(62, 1, .1, 900);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);
resize();
const hemi = new THREE.HemisphereLight(0xffffff, 0x6aa84f, .8);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff5e0, .75);
sun.position.set(60, 120, 40);
scene.add(sun);

const BOX = new THREE.BoxGeometry(1, 1, 1);
const SPH = new THREE.SphereGeometry(.5, 12, 9);
const CYL = new THREE.CylinderGeometry(.5, .5, 1, 12);
const CON = new THREE.ConeGeometry(.5, 1, 10);
const LIMB = new THREE.BoxGeometry(1, 1, 1);
LIMB.translate(0, -.5, 0);
const matCache = {};
function mat(c, o) {
  const key = c + (o ? JSON.stringify(o) : '');
  if (!o && matCache[key]) return matCache[key];
  const m = new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  if (!o) matCache[key] = m;
  return m;
}
function basic(c, o) { return new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {})); }
function mesh(geo, m, sx, sy, sz, x, y, z, parent) {
  const o = new THREE.Mesh(geo, m);
  o.scale.set(sx, sy, sz);
  o.position.set(x, y, z);
  (parent || scene).add(o);
  return o;
}
function label(text, col, w, bg) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 110;
  const x = c.getContext('2d');
  x.fillStyle = bg || 'rgba(30,27,75,.8)';
  if (x.roundRect) { x.beginPath(); x.roundRect(4, 4, 504, 102, 30); x.fill(); } else x.fillRect(0, 0, 512, 110);
  x.fillStyle = col || '#fff';
  x.font = 'bold 56px sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 256, 58);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  sp.scale.set(w || 5, (w || 5) * 110 / 512, 1);
  return sp;
}

/* ---------------- 섬 · 바다 ---------------- */
const ISLAND_R = 232;
const sea = mesh(new THREE.CircleGeometry(900, 48), mat('#38bdf8', { transparent: true, opacity: .92 }), 1, 1, 1, 0, -.6, 0);
sea.rotation.x = -Math.PI / 2;
const sand = mesh(new THREE.CylinderGeometry(ISLAND_R + 14, ISLAND_R + 22, 2, 64), mat('#fde68a'), 1, 1, 1, 0, -1.05, 0);
const grass = (() => {
  const g = new THREE.CircleGeometry(ISLAND_R, 80, 0, Math.PI * 2);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position, cols = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const n = Math.sin(x * .05) * Math.cos(z * .04) * .5 + .5;
    c.set('#7ed957').lerp(new THREE.Color('#5cb85c'), n * .6);
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.position.y = .01;
  scene.add(m);
  return m;
})();
// 해변 (남쪽)
{
  const b = mesh(new THREE.CircleGeometry(40, 30), mat('#fde68a'), 1, 1, 1, 0, .03, -212);
  b.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 6; i++) {
    const x = -30 + i * 12, z = -200 - (i % 2) * 6;
    mesh(CYL, mat('#a16207'), .1, 2.4, .1, x, 1.2, z);
    mesh(CON, mat(['#ef4444', '#3b82f6', '#facc15'][i % 3]), 3, .8, 3, x, 2.5, z);
  }
}
// 길
const ROADS = [];
function road(x1, z1, x2, z2, w) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const r = mesh(BOX, mat('#e7d8b8'), w || 6, .06, len, (x1 + x2) / 2, .04, (z1 + z2) / 2);
  r.rotation.y = Math.atan2(x2 - x1, z2 - z1);
  ROADS.push({ x1, z1, x2, z2, w: w || 6 });
}
Object.values(PLACES).forEach(p => { if (p.y || p === PLACES.fountain) return; road(0, 0, p.x, p.z * (p === PLACES.beach ? .8 : 1)); });
{
  const pl = mesh(new THREE.CircleGeometry(16, 32), mat('#e5e7eb'), 1, 1, 1, 0, .05, 0);
  pl.rotation.x = -Math.PI / 2;
}

/* ---------------- 건물 ---------------- */
const SOLIDS = []; // 충돌 박스
function building(x, z, w, d, h, col, roof, sign, face) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = face || 0;
  scene.add(g);
  mesh(BOX, mat(col), w, h, d, 0, h / 2, 0, g);
  const r = mesh(CON, mat(roof), Math.max(w, d) * .82, h * .7, Math.max(w, d) * .82, 0, h + h * .35, 0, g);
  r.geometry = new THREE.ConeGeometry(.5, 1, 4);
  r.rotation.y = Math.PI / 4;
  r.scale.set(Math.hypot(w, d) * .78, h * .7, Math.hypot(w, d) * .78);
  // 문 · 창문 (앞쪽 = +z)
  mesh(BOX, mat('#7c2d12'), 2.4, 3.4, .2, 0, 1.7, d / 2 + .05, g);
  for (const sx of [-1, 1]) mesh(BOX, mat('#bae6fd'), 1.8, 1.4, .15, sx * w * .3, h * .6, d / 2 + .05, g);
  if (sign) { const l = label(sign, '#fef08a', 7); l.position.set(0, h + h * .9 + 1.2, d / 2); g.add(l); }
  SOLIDS.push({ x, z, r: Math.max(w, d) / 2 + .2 });
  return g;
}
const faceTo0 = (x, z) => Math.atan2(-x, -z);
// 건물들은 광장(0,0)을 바라봐요 — 건물 위치는 장소에서 조금 뒤
function placeBuilding(pk, w, d, h, col, roof) {
  const p = PLACES[pk], a = Math.atan2(p.x, p.z), back = d / 2 + 4;
  const bx = p.x + Math.sin(a) * back, bz = p.z + Math.cos(a) * back;
  return building(bx, bz, w, d, h, col, roof, p.em + ' ' + p.n, faceTo0(bx, bz));
}
placeBuilding('nursery', 12, 10, 7, '#fef3c7', '#f472b6');
placeBuilding('shop', 12, 10, 7, '#dbeafe', '#3b82f6');
placeBuilding('home', 14, 12, 8, '#fde68a', '#dc2626');
placeBuilding('school', 22, 12, 10, '#fecaca', '#7c2d12');
// 집 안 침대 · 욕조 (집 앞마당)
{
  const p = PLACES.home;
  mesh(BOX, mat('#7c3aed'), 3, .7, 4.4, p.x - 4, .35, p.z, null);
  mesh(BOX, mat('#f8fafc'), 2.6, .3, 1, p.x - 4, .85, p.z - 1.6, null);
  mesh(BOX, mat('#e0f2fe'), 3, 1, 2, p.x + 4, .5, p.z, null);
  mesh(BOX, mat('#38bdf8'), 2.6, .1, 1.6, p.x + 4, 1.0, p.z, null);
}
// 분수대
const fountain = new THREE.Group();
scene.add(fountain);
mesh(CYL, mat('#d1d5db'), 9, .9, 9, 0, .45, 0, fountain);
mesh(CYL, mat('#38bdf8', { transparent: true, opacity: .85 }), 8, .2, 8, 0, .9, 0, fountain);
mesh(CYL, mat('#d1d5db'), 1.2, 3.4, 1.2, 0, 1.7, 0, fountain);
const jet = mesh(CON, mat('#bae6fd', { transparent: true, opacity: .7 }), 2, 2.4, 2, 0, 4.4, 0, fountain);
SOLIDS.push({ x: 0, z: 0, r: 4.8 });
// 놀이터
{
  const p = PLACES.park, g = new THREE.Group();
  g.position.set(p.x, 0, p.z + 4);
  scene.add(g);
  mesh(BOX, mat('#ef4444'), 4, 3, 4, -6, 1.5, 0, g);
  const sl = mesh(BOX, mat('#facc15'), 2, .2, 7, -6, 1.6, 4.5, g);
  sl.rotation.x = .45;
  for (const sx of [-1, 1]) mesh(BOX, mat('#3b82f6'), .25, 4, .25, 5 + sx * 2.5, 2, 0, g);
  mesh(BOX, mat('#3b82f6'), 5.5, .25, .25, 5, 4, 0, g);
  for (const sx of [-1, 1]) { mesh(BOX, mat('#111'), .05, 2.2, .05, 5 + sx * 1, 2.9, 0, g); mesh(BOX, mat('#a16207'), .8, .1, .5, 5 + sx * 1, 1.8, 0, g); }
  mesh(CYL, mat('#22c55e'), 3, .4, 3, 0, .2, -6, g);
  const l = label('🛝 놀이터', '#fef08a', 6);
  l.position.set(0, 6, 0);
  g.add(l);
}
// 캠핑장
const campFire = new THREE.Group();
{
  const p = PLACES.camp;
  campFire.position.set(p.x, 0, p.z);
  scene.add(campFire);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * 6.28;
    const t = mesh(CON, mat(['#16a34a', '#f97316', '#3b82f6'][i]), 5, 3.6, 5, Math.cos(a) * 8, 1.8, Math.sin(a) * 8, campFire);
    t.geometry = new THREE.ConeGeometry(.5, 1, 4);
  }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; mesh(SPH, mat('#6b7280'), .6, .4, .6, Math.cos(a) * 1.3, .2, Math.sin(a) * 1.3, campFire); }
  mesh(CON, basic(0xff8a1a), 1.2, 1.8, 1.2, 0, .9, 0, campFire);
  const l = label('🏕️ 캠핑장', '#fef08a', 6);
  l.position.set(0, 6, 0);
  campFire.add(l);
}
// 네온 동굴
{
  const p = PLACES.neon, g = new THREE.Group();
  const a = Math.atan2(p.x, p.z);
  g.position.set(p.x + Math.sin(a) * 9, 0, p.z + Math.cos(a) * 9);
  g.rotation.y = faceTo0(g.position.x, g.position.z);
  scene.add(g);
  mesh(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#312e81'), 10, 8, 8, 0, 0, 0, g);
  mesh(BOX, basic(0x0b0820), 5, 5, .3, 0, 2.5, 7.6, g);
  for (let i = 0; i < 9; i++) {
    const c = ['#f0abfc', '#22d3ee', '#a3e635', '#fde047'][i % 4];
    const cr = mesh(new THREE.OctahedronGeometry(1, 0), basic(c), .6, 1.4, .6, rnd(-8, 8), rnd(.5, 1.5), rnd(4, 9), g);
    cr.rotation.z = rnd(-.4, .4);
  }
  const l = label('✨ 네온 동굴', '#f0abfc', 7);
  l.position.set(0, 10, 4);
  g.add(l);
  SOLIDS.push({ x: g.position.x, z: g.position.z, r: 7.5 });
}
// 산
for (let i = 0; i < 5; i++) {
  const x = 150 + rnd(-30, 30), z = -150 + rnd(-30, 30), s = rnd(25, 45);
  mesh(CON, mat('#78716c'), s, s * 1.2, s, x, s * .6 - 1, z).geometry = new THREE.ConeGeometry(.5, 1, 7);
  mesh(CON, mat('#f8fafc'), s * .32, s * .35, s * .32, x, s * 1.05, z);
  SOLIDS.push({ x, z, r: s * .42 });
}

/* ---------------- 나무 · 꽃 ---------------- */
const TREES = [];
{
  const N = 260;
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.35, .45, 1, 7), new THREE.MeshLambertMaterial({ color: 0x8b5a2b }), N);
  const top = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 7), new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  const c0 = new THREE.Color();
  for (let i = 0; i < N; i++) top.setColorAt(i, c0.set(1, 1, 1));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  let n = 0, tries = 0;
  const nearRoad = (x, z) => ROADS.some(r => {
    const dx = r.x2 - r.x1, dz = r.z2 - r.z1, L = dx * dx + dz * dz, t = clamp(((x - r.x1) * dx + (z - r.z1) * dz) / L, 0, 1);
    return Math.hypot(x - (r.x1 + dx * t), z - (r.z1 + dz * t)) < r.w + 3;
  });
  while (n < N && tries++ < 4000) {
    const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * (ISLAND_R - 8);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (r < 22 || nearRoad(x, z)) continue;
    if (Object.values(PLACES).some(pl => !pl.y && dist2(pl.x, pl.z, x, z) < pl.r + 14)) continue;
    if (dist2(x, z, 130, 112) < 60) continue;
    if (SOLIDS.some(o => dist2(o.x, o.z, x, z) < (o.r || 6) + 3)) continue;
    const h = rnd(2.5, 4.5), cr = rnd(2.2, 3.6);
    p.set(x, h / 2, z); s.set(1, h, 1); m4.compose(p, q, s); trunk.setMatrixAt(n, m4);
    p.set(x, h + cr * .7, z); s.set(cr, cr * rnd(.9, 1.2), cr); m4.compose(p, q, s); top.setMatrixAt(n, m4);
    top.setColorAt(n, c0.set(pick(['#4ade80', '#22c55e', '#16a34a', '#86efac', '#f9a8d4'])));
    TREES.push({ x, z });
    n++;
  }
  trunk.count = top.count = n;
  scene.add(trunk, top);
  // 꽃
  const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(.22, 6, 5), new THREE.MeshLambertMaterial({ color: 0xffffff }), 500);
  for (let i = 0; i < 500; i++) {
    const a = Math.random() * 6.28, r = rnd(18, ISLAND_R - 4);
    p.set(Math.cos(a) * r, .2, Math.sin(a) * r); s.set(1, 1, 1); m4.compose(p, q, s); fl.setMatrixAt(i, m4);
    fl.setColorAt(i, c0.set(pick(['#f472b6', '#facc15', '#f8fafc', '#a78bfa', '#fb7185'])));
  }
  scene.add(fl);
}

/* ---------------- 하늘 섬 · 고리 ---------------- */
const SKYI = PLACES.sky;
{
  const g = new THREE.Group();
  g.position.set(SKYI.x, SKYI.y, SKYI.z);
  scene.add(g);
  mesh(CYL, mat('#86efac'), 40, 2, 40, 0, -1, 0, g);
  mesh(CON, mat('#a8a29e'), 40, 16, 40, 0, -10, 0, g).rotation.x = Math.PI;
  // 성
  mesh(BOX, mat('#f8fafc'), 12, 8, 10, 0, 4, -6, g);
  for (const [x, z] of [[-6, -11], [6, -11], [-6, -1], [6, -1]]) {
    mesh(CYL, mat('#e0e7ff'), 3, 11, 3, x, 5.5, z, g);
    mesh(CON, mat('#a78bfa'), 3.6, 4, 3.6, x, 13, z, g);
  }
  mesh(BOX, mat('#7c3aed'), 3, 4.4, .3, 0, 2.2, -.9, g);
  for (let i = 0; i < 6; i++) mesh(SPH, basic(0xffffff, { transparent: true, opacity: .9 }), rnd(8, 14), rnd(3, 5), rnd(6, 10), rnd(-25, 25), rnd(-8, -3), rnd(-25, 25), g);
  const l = label('☁️ 하늘 섬', '#e0e7ff', 8);
  l.position.set(0, 18, 0);
  g.add(l);
}
const RINGS = [];
{
  const ringGeo = new THREE.TorusGeometry(2.6, .35, 8, 24);
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * Math.PI * 4, r = 30 + i * 2.2;
    const x = SKYI.x + Math.cos(a) * r, z = SKYI.z + Math.sin(a) * r, y = 18 + i * 2.6;
    const m = mesh(ringGeo, basic(0xfde047), 1, 1, 1, x, y, z);
    m.rotation.y = a;
    RINGS.push({ x, y, z, m, got: false });
  }
}
// 떠다니는 구름
const clouds = [];
for (let i = 0; i < 14; i++) {
  const g = new THREE.Group();
  g.position.set(rnd(-300, 300), rnd(70, 110), rnd(-300, 300));
  for (let j = 0; j < 4; j++) mesh(SPH, basic(0xffffff, { transparent: true, opacity: .9 }), rnd(10, 18), rnd(5, 8), rnd(8, 13), j * 8 - 12, rnd(-1, 1), rnd(-3, 3), g);
  scene.add(g);
  clouds.push(g);
}

/* ---------------- 레이스 트랙 ---------------- */
const TRACK = { x: 130, z: 112, a: 46, b: 28 };
const trackPt = s => { const t = s * Math.PI * 2; return { x: TRACK.x + Math.cos(t) * TRACK.a, z: TRACK.z + Math.sin(t) * TRACK.b }; };
const GATES = [];
{
  const seg = 80;
  for (let i = 0; i < seg; i++) {
    const p1 = trackPt(i / seg), p2 = trackPt((i + 1) / seg);
    const len = Math.hypot(p2.x - p1.x, p2.z - p1.z);
    const r = mesh(BOX, mat(i % 2 ? '#f8fafc' : '#e5e7eb'), 9, .08, len + .2, (p1.x + p2.x) / 2, .06, (p1.z + p2.z) / 2);
    r.rotation.y = Math.atan2(p2.x - p1.x, p2.z - p1.z);
  }
  for (let i = 0; i < 8; i++) {
    const s = i / 8, p = trackPt(s), p2 = trackPt(s + .01), dir = Math.atan2(p2.x - p.x, p2.z - p.z);
    const g = new THREE.Group();
    g.position.set(p.x, 0, p.z);
    g.rotation.y = dir;
    scene.add(g);
    const col = i === 0 ? '#ef4444' : '#3b82f6';
    for (const sx of [-1, 1]) mesh(BOX, mat(col), .4, 5, .4, sx * 5, 2.5, 0, g);
    mesh(BOX, mat(col), 10.4, .6, .4, 0, 5, 0, g);
    if (i === 0) { const l = label('🏁 출발', '#fff', 5, 'rgba(220,38,38,.85)'); l.position.y = 6.4; g.add(l); }
    GATES.push({ s, x: p.x, z: p.z, g });
  }
  const l = label('🏁 레이스 트랙 (펫을 타고 출발선에!)', '#fef08a', 12);
  l.position.set(TRACK.x, 8, TRACK.z);
  scene.add(l);
}

/* ---------------- 벅스 줍기 ---------------- */
const COINS = [];
{
  const geo = new THREE.CylinderGeometry(.6, .6, .15, 14);
  geo.rotateX(Math.PI / 2);
  const m = mat('#facc15', { emissive: 0x7a5a00 });
  for (let i = 0; i < 55; i++) {
    const a = Math.random() * 6.28, r = rnd(15, ISLAND_R - 10);
    const c = { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 1, v: 5, t: 0, m: null };
    c.m = mesh(geo, m, 1, 1, 1, c.x, c.y, c.z);
    COINS.push(c);
  }
  const starM = basic(0xfef08a);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.28, r = rnd(40, 200);
    const c = { x: Math.cos(a) * r, z: Math.sin(a) * r, y: rnd(10, 40), v: 30, star: 1, t: 0, m: null };
    c.m = mesh(new THREE.OctahedronGeometry(1, 0), starM, 1, 1.4, 1, c.x, c.y, c.z);
    COINS.push(c);
  }
}

/* ---------------- 사람 아바타 ---------------- */
function mkAvatar() {
  const g = new THREE.Group();
  const part = (c, sx, sy, sz, x, y, z) => {
    const m = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: c }));
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const p = {
    legL: part('#1e3a8a', .34, .8, .36, -.19, .8, 0),
    legR: part('#1e3a8a', .34, .8, .36, .19, .8, 0),
    torso: part('#ec4899', .78, .8, .42, 0, 1.2, 0),
    armL: part('#fcd34d', .24, .75, .26, -.52, 1.58, 0),
    armR: part('#fcd34d', .24, .75, .26, .52, 1.58, 0),
    head: part('#fcd34d', .5, .5, .5, 0, 1.86, 0)
  };
  const face = new THREE.Mesh(BOX, mat('#111'));
  face.scale.set(.3, .08, .02);
  face.position.set(0, 1.8, -.26);
  g.add(face);
  for (const k of ['legL', 'legR', 'armL', 'armR']) p[k].geometry = LIMB;
  g.userData = p;
  scene.add(g);
  return g;
}
const avatar = mkAvatar();
window.SBX_POS=()=>({x:avatar.position.x,y:avatar.position.y,z:avatar.position.z,ry:avatar.rotation.y});
function rigOf() {
  const p = avatar.userData;
  return {
    front: -1, pants: '#1e3a8a',
    head: { parent: p.head, pos: [0, 0, 0], size: 1 },
    body: { parent: avatar, pos: [0, 1.2, 0], u: .78, hh: .4 / .78, dd: .21 / .78 },
    hand: { parent: avatar, pos: [.52, 1.12, -.05], u: .78 },
    meshes: { skin: [p.head, p.armL, p.armR], torso: [p.torso], frontIdx: 5, armsFull: [p.armL, p.armR], legs: [p.legL, p.legR] }
  };
}
let sbxRig = null;
function applyAvatar(a) { if (!window.SABLOX_AV || !a) return; try { sbxRig = sbxRig || rigOf(); SABLOX_AV.apply(THREE, sbxRig, a); } catch (e) { /* 기본 */ } }
const nameTag = label('나', '#fff', 3);
nameTag.position.y = 2.7;
avatar.add(nameTag);

/* ---------------- 펫 모델 ---------------- */
const PET_SCALE = 1.7;
function buildPet(def, opt) {
  opt = opt || {};
  const sz = def.size || 1;
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  const u = { legs: [], wings: [], mats: [], body, neon: opt.neon || 0, seat: 1 };
  const glow = opt.neon || def.glow;
  const M = c => {
    const o = { color: c };
    if (glow) { o.emissive = new THREE.Color(opt.neon ? def.c2 : c); o.emissiveIntensity = opt.neon ? .55 : .25; }
    const m = new THREE.MeshLambertMaterial(o);
    u.mats.push(m);
    return m;
  };
  const add = (geo, c, sx, sy, sz2, x, y, z, parent) => mesh(geo, typeof c === 'string' ? M(c) : c, sx, sy, sz2, x, y, z, parent || body);
  const black = mat('#111111');
  if (def.t === 'bird') {
    add(SPH, def.c, .85, .95, 1.05, 0, .75, 0);
    const head = new THREE.Group();
    head.position.set(0, 1.35, -.32);
    body.add(head);
    u.head = head;
    add(SPH, def.c, .62, .6, .62, 0, 0, 0, head);
    const bk = add(CON, def.c2, .2, .38, .2, 0, -.05, -.42, head);
    bk.rotation.x = -Math.PI / 2;
    add(BOX, black, .08, .1, .04, -.16, .07, -.29, head);
    add(BOX, black, .08, .1, .04, .16, .07, -.29, head);
    if (def.crest) for (let i = 0; i < 3; i++) add(CON, def.c2, .1, .4, .1, 0, .35 + i * .02, .05 + i * .12, head).rotation.x = .4 + i * .3;
    for (const sx of [-1, 1]) {
      const w = new THREE.Group();
      w.position.set(sx * .42, .95, 0);
      body.add(w);
      add(BOX, def.c2, .12, .55, .75, sx * .06, -.2, 0, w);
      u.wings.push(w);
    }
    const tl = add(BOX, def.c2, .4, .08, .55, 0, .85, .55);
    tl.rotation.x = -.5;
    u.tail = tl;
    for (const sx of [-1, 1]) u.legs.push(add(LIMB, '#f59e0b', .08, .35, .08, sx * .18, .32, .05));
    u.seat = 1.25;
  } else {
    const dragon = def.t === 'dragon';
    const L = def.legs === 'short' ? .32 : def.legs === 'long' ? .85 : .55;
    const bw = .72, bh = .62, bl = dragon ? 1.6 : 1.25;
    const by = L + bh / 2;
    add(BOX, def.c, bw, bh, bl, 0, by, 0);
    if (def.fluffy) for (let i = 0; i < 6; i++) add(SPH, def.c, .55, .5, .55, (i % 2 ? .18 : -.18), by + .28, -.45 + Math.floor(i / 2) * .45);
    if (def.pat === 'stripes') for (let i = 0; i < 4; i++) add(BOX, def.pc || def.c2, bw + .02, bh + .02, .1, 0, by, -.45 + i * .3);
    if (def.pat === 'spots') for (let i = 0; i < 7; i++) add(BOX, def.pc || def.c2, .18, .04, .18, rnd(-.25, .25), by + bh / 2 + .01, rnd(-.5, .5));
    let hy = by + .3, hz = -bl / 2 - .15;
    if (def.neck) {
      const nk = add(BOX, def.c, .3, 1.5, .3, 0, by + .75, -bl / 2 + .1);
      nk.rotation.x = .25;
      if (def.pat === 'spots') add(BOX, def.pc, .32, .15, .2, 0, by + .9, -bl / 2 + .05);
      hy = by + 1.5; hz = -bl / 2 - .2;
    }
    if (def.mane === 1) { const mn = add(BOX, def.c2, .16, .28, def.neck ? .3 : .8, 0, by + bh / 2 + .1, -.25); if (def.neck) mn.position.set(0, by + .8, -bl / 2 + .25); }
    const head = new THREE.Group();
    head.position.set(0, hy, hz);
    body.add(head);
    u.head = head;
    add(BOX, def.c, .58, .52, .6, 0, 0, 0, head);
    if (def.mane === 2) add(BOX, def.c2, .95, .85, .35, 0, -.02, .25, head);
    if (def.snout === 1) add(BOX, def.c2, .3, .22, .14, 0, -.08, -.36, head);
    else if (def.snout === 2) add(BOX, def.c, .42, .24, .75, 0, -.12, -.6, head);
    else if (def.beak) { const b = add(CON, '#f59e0b', .22, .4, .22, 0, -.05, -.45, head); b.rotation.x = -Math.PI / 2; }
    else if (!def.trunk) add(BOX, def.c2, .3, .2, .14, 0, -.12, -.33, head);
    add(BOX, black, .09, .1, .04, -.15, .08, -.31, head);
    add(BOX, black, .09, .1, .04, .15, .08, -.31, head);
    if (def.trunk) { const tr = add(BOX, def.c, .18, .85, .18, 0, -.4, -.34, head); tr.rotation.x = -.25; }
    // 귀
    if (def.ears === 'pointy') for (const sx of [-1, 1]) add(CON, def.c, .16, .3, .1, sx * .19, .38, .05, head);
    else if (def.ears === 'long') for (const sx of [-1, 1]) add(BOX, def.c, .12, .6, .08, sx * .14, .55, .08, head);
    else if (def.ears === 'round') for (const sx of [-1, 1]) add(SPH, def.c, .22, .22, .08, sx * .24, .3, .05, head);
    else if (def.ears === 'floppy') for (const sx of [-1, 1]) add(BOX, def.c2 === '#111827' ? def.c : def.c2, .1, .38, .26, sx * .33, .02, .02, head);
    // 뿔
    const hc = def.hc || '#facc15';
    if (def.horn === 'one') { const h = add(CON, hc, .12, .5, .12, 0, .45, -.18, head); h.rotation.x = -.35; }
    else if (def.horn === 'twin') for (const sx of [-1, 1]) { const h = add(CON, hc, .1, .35, .1, sx * .16, .38, .08, head); h.rotation.z = -sx * .35; }
    else if (def.horn === 'nose') { const h = add(CON, '#e5e7eb', .14, .4, .14, 0, .12, -.42, head); h.rotation.x = -.6; }
    else if (def.horn === 'antler') for (const sx of [-1, 1]) {
      add(BOX, '#78350f', .06, .5, .06, sx * .2, .5, 0, head).rotation.z = -sx * .4;
      add(BOX, '#78350f', .06, .3, .06, sx * .33, .65, -.05, head).rotation.z = sx * .5;
    }
    if (def.crown) { add(CYL, '#facc15', .45, .12, .45, 0, .32, 0, head); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; add(CON, '#facc15', .08, .18, .08, Math.cos(a) * .2, .45, Math.sin(a) * .2, head); } }
    // 다리
    for (const [sx, sz2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) u.legs.push(add(LIMB, def.c, .2, L + .02, .22, sx * bw * .32, L, sz2 * bl * .36));
    // 꼬리
    if (def.tail !== 'none') {
      let t;
      if (dragon) { t = add(BOX, def.c, .26, .26, 1.4, 0, by, bl / 2 + .6); t.rotation.x = .25; add(CON, def.c2, .2, .35, .2, 0, by - .2, bl / 2 + 1.3).rotation.x = Math.PI / 2; }
      else if (def.tail === 'fluffy') t = add(SPH, def.mane ? def.c2 : def.c, .45, .45, .55, 0, by + .15, bl / 2 + .2);
      else if (def.tail === 'short') t = add(BOX, def.c, .16, .16, .22, 0, by + .15, bl / 2 + .1);
      else { t = add(BOX, def.c, .1, .1, def.tail === 'long' ? 1.1 : .7, 0, by + .25, bl / 2 + .35); t.rotation.x = -.6; }
      u.tail = t;
    }
    if (dragon) for (let i = 0; i < 4; i++) add(CON, def.c2, .14, .3, .14, 0, by + bh / 2 + .12, -.5 + i * .35);
    // 날개
    if (def.wings) for (const sx of [-1, 1]) {
      const w = new THREE.Group();
      w.position.set(sx * bw / 2, by + bh / 2 - .05, -.1);
      body.add(w);
      const wc = def.wings === 'bat' ? def.c2 : (def.c2 === '#f8fafc' ? '#e0f2fe' : '#f8fafc');
      const big = dragon ? 1.4 : 1;
      add(BOX, wc, 1.2 * big, .06, .7 * big, sx * .6 * big, 0, 0, w);
      add(BOX, wc, .7 * big, .05, .45 * big, sx * 1.35 * big, -.05, .1, w);
      u.wings.push(w);
    }
    u.seat = by + bh / 2;
  }
  // 액세서리
  if (opt.acc && u.head) addAcc(u.head, opt.acc, def.t === 'bird' ? .3 : .3);
  g.scale.setScalar(sz * (opt.scale || 1) * PET_SCALE);
  u.baseScale = sz * (opt.scale || 1) * PET_SCALE;
  g.userData = u;
  scene.add(g);
  return g;
}
function addAcc(head, id, y) {
  const a = new THREE.Group();
  a.position.y = y;
  head.add(a);
  if (id === 'tophat') { mesh(CYL, mat('#111827'), .55, .06, .55, 0, .02, 0, a); mesh(CYL, mat('#111827'), .36, .45, .36, 0, .26, 0, a); mesh(CYL, mat('#dc2626'), .37, .08, .37, 0, .1, 0, a); }
  else if (id === 'crown') { mesh(CYL, mat('#facc15'), .45, .14, .45, 0, .06, 0, a); for (let i = 0; i < 5; i++) { const t = i / 5 * 6.28; mesh(CON, mat('#facc15'), .09, .2, .09, Math.cos(t) * .2, .22, Math.sin(t) * .2, a); } }
  else if (id === 'bow') { mesh(BOX, mat('#f472b6'), .22, .18, .1, -.12, .05, 0, a); mesh(BOX, mat('#f472b6'), .22, .18, .1, .12, .05, 0, a); mesh(BOX, mat('#be185d'), .08, .1, .12, 0, .05, 0, a); }
  else if (id === 'glasses') { mesh(BOX, mat('#111827'), .5, .12, .05, 0, -.2, -.32, a); }
  else if (id === 'halo') { const h = mesh(new THREE.TorusGeometry(.25, .04, 6, 18), basic(0xfde047), 1, 1, 1, 0, .4, 0, a); h.rotation.x = Math.PI / 2; }
  else if (id === 'party') { mesh(CON, mat('#a855f7'), .3, .5, .3, 0, .25, 0, a); mesh(SPH, mat('#fde047'), .12, .12, .12, 0, .52, 0, a); }
}
function buildEgg(e) {
  const d = EGGS.find(x => x.id === e) || EGGS[0];
  const g = new THREE.Group();
  mesh(SPH, mat(d.col), .8, 1.05, .8, 0, .55, 0, g);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; mesh(SPH, mat(d.spot), .18, .18, .06, Math.cos(a) * .38, .5 + (i % 2) * .25, Math.sin(a) * .38, g); }
  scene.add(g);
  return g;
}
const ageScale = p => .58 + p.age * .085;
function petName(p) { const d = PET[p.k]; return (p.neon === 2 ? '메가 네온 ' : p.neon === 1 ? '네온 ' : '') + d.n; }
function ageName(p) { return (p.neon ? NEON_AGES : AGES)[p.age]; }
function petTags(p) { return (p.ride ? '🏇' : '') + (p.fly ? '🕊️' : '') + (p.neon === 2 ? '🌈' : p.neon ? '✨' : ''); }

/* ---------------- 플레이어 · 펫 상태 ---------------- */
const P = { x: 0, z: 14, y: 0, vy: 0, face: Math.PI, moving: false, run: false, t: 0, ride: false, flying: false, ground: true, swim: false, up: 0, down: 0, walked: 0 };
const cam = { yaw: 0, pitch: .38, dist: 11 };
let mainPet = null, sidePet = null;
const petById = id => S.pets.find(p => p.id === id);
function makePetObj(p) {
  if (!p) return null;
  const g = buildPet(PET[p.k], { neon: p.neon, scale: ageScale(p), acc: S.acc[p.id] });
  const o = { p, g, x: P.x + 2, z: P.z + 2, y: 0, face: P.face, vy: 0, emote: 0 };
  g.position.set(o.x, 0, o.z);
  const tag = label(petTags(p) + ' ' + petName(p) + ' · ' + ageName(p), RAR[PET[p.k].r].c, 4);
  tag.position.y = (g.userData.seat + 1.3) / g.userData.baseScale;
  tag.scale.multiplyScalar(.62 / g.userData.baseScale);
  g.add(tag);
  return o;
}
function refreshPets() {
  if (mainPet) scene.remove(mainPet.g);
  if (sidePet) scene.remove(sidePet.g);
  const mp = petById(S.eq), sp = petById(S.eq2);
  const ox = mainPet ? mainPet.x : P.x + 2, oz = mainPet ? mainPet.z : P.z + 2;
  mainPet = makePetObj(mp);
  sidePet = makePetObj(sp && sp !== mp ? sp : null);
  if (mainPet) { mainPet.x = ox; mainPet.z = oz; }
  if (P.ride && (!mainPet || !mainPet.p.ride)) dismount();
  updateRideBtns();
}
function mount() {
  if (!mainPet) return toast('🐾 먼저 펫을 꺼내요 (🐾 펫 메뉴)');
  if (!mainPet.p.ride) return toast('🏇 탈것 포션이 필요해요! 펫 상점이나 💎 R$ 상점에서 사서 펫에게 써요');
  P.ride = true;
  P.flying = false;
  mainPet.x = P.x; mainPet.z = P.z;
  sfx(600, .1); setTimeout(() => sfx(900, .12), 80);
  toast(mainPet.p.fly ? '🕊️ 하늘을 날 수 있어요! ⬆️ 버튼(스페이스)으로 날아올라요' : '🏇 펫을 탔어요!');
  updateRideBtns();
}
function dismount() {
  P.ride = false;
  P.flying = false;
  if (P.y > 0 && !onSkyIsland(P.x, P.z)) P.vy = 0;
  updateRideBtns();
}
function updateRideBtns() {
  const fly = P.ride && mainPet && mainPet.p.fly;
  $('cUp').classList.toggle('hide', !fly);
  $('cDown').classList.toggle('hide', !fly);
  $('cRide').classList.toggle('on', P.ride);
  $('cJump').textContent = fly ? '🕊️' : '⤴️';
}
function onSkyIsland(x, z) { return dist2(x, z, SKYI.x, SKYI.z) < 19.5; }
function groundY(x, z) {
  if (onSkyIsland(x, z) && P.y >= SKYI.y - 3) return SKYI.y;
  const r = Math.hypot(x, z);
  if (r > ISLAND_R + 6) return -1.2;
  return 0;
}
function collideSolids(o, rad) {
  for (const s of SOLIDS) {
    const dx = o.x - s.x, dz = o.z - s.z, d = Math.hypot(dx, dz), rr = s.r + rad;
    if (d < rr && d > .001) { o.x = s.x + dx / d * rr; o.z = s.z + dz / d * rr; }
  }
  for (const t of TREES) {
    if (Math.abs(o.x - t.x) > 2 || Math.abs(o.z - t.z) > 2) continue;
    const dx = o.x - t.x, dz = o.z - t.z, d = Math.hypot(dx, dz), rr = .5 + rad;
    if (d < rr && d > .001) { o.x = t.x + dx / d * rr; o.z = t.z + dz / d * rr; }
  }
  const r = Math.hypot(o.x, o.z);
  if (r > 330) { o.x *= 330 / r; o.z *= 330 / r; }
}
function rideSpeed() {
  const p = mainPet.p, d = PET[p.k];
  let v = 12 + d.r * 1.8 + p.age * .7 + (p.neon || 0) * 1.5;
  if (S.perk.speed) v *= 1.3;
  if (P.run) v *= 1.25;
  return v;
}

/* ---------------- 이동 ---------------- */
const keys = {};
const joy = { id: -1, sx: 0, sy: 0, dx: 0, dy: 0 };
const look = { id: -1, x: 0, y: 0 };
function updatePlayer(dt) {
  P.t += dt;
  let mx = 0, mz = 0;
  if (keys.KeyW || keys.ArrowUp) mz -= 1;
  if (keys.KeyS || keys.ArrowDown) mz += 1;
  if (keys.KeyA || keys.ArrowLeft) mx -= 1;
  if (keys.KeyD || keys.ArrowRight) mx += 1;
  mx += joy.dx; mz += joy.dy;
  if (keys.ShiftLeft || keys.ShiftRight) P.run = true;
  const busy = anyPanel() || (race.on && race.cd > 0);
  const ox = P.x, oz = P.z, oy = P.y;
  const r0 = Math.hypot(P.x, P.z);
  P.swim = !P.flying && r0 > ISLAND_R + 6 && P.y <= 0;
  if ((mx || mz) && !busy) {
    const l = Math.hypot(mx, mz), nx = mx / Math.max(1, l), nz = mz / Math.max(1, l);
    const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
    const wx = nx * cy + nz * sy, wz = -nx * sy + nz * cy;
    let sp = P.ride && mainPet ? rideSpeed() : (P.run ? 11 : 7.5);
    if (P.swim) sp *= .55;
    sp *= Math.min(1, l);
    P.x += wx * sp * dt; P.z += wz * sp * dt;
    P.face += angDiff(P.face, Math.atan2(wx, wz)) * Math.min(1, dt * 10);
    P.moving = true;
  } else P.moving = false;
  // 위아래 (날기)
  if (P.flying) {
    const up = (keys.Space || P.up ? 1 : 0) - (keys.KeyC || keys.ControlLeft || P.down ? 1 : 0);
    P.y = clamp(P.y + up * 14 * dt, groundY(P.x, P.z), 140);
    P.vy = 0;
    if (P.y <= groundY(P.x, P.z) + .01 && up <= 0 && !P.moving) P.flying = false;
  } else {
    P.vy -= 26 * dt;
    P.y += P.vy * dt;
    const gy = P.swim ? -.9 : groundY(P.x, P.z);
    if (P.y <= gy) { P.y = gy; P.vy = 0; P.ground = true; } else P.ground = false;
  }
  if (P.y < 3) collideSolids(P, P.ride ? 1 : .45);
  // 걸은 거리 (할 일)
  const moved = Math.hypot(P.x - ox, P.z - oz);
  if (moved < 3) {
    P.walked += moved;
    S.st.walked += moved;
    needMove(moved, P.ride, P.flying && P.y > 4);
    if (mainPet && moved > 0) quest('walk', moved);
  }
  // 아바타 그리기
  avatar.rotation.y = P.face + Math.PI;
  const u = avatar.userData;
  if (P.ride && mainPet) {
    const pg = mainPet.g, pu = pg.userData;
    avatar.position.set(P.x, P.y + pu.seat * pu.baseScale - .55, P.z);
    u.legL.rotation.x = u.legR.rotation.x = -1.4;
    u.legL.rotation.z = .35; u.legR.rotation.z = -.35;
    u.armL.rotation.x = u.armR.rotation.x = -.6;
  } else {
    u.legL.rotation.z = u.legR.rotation.z = 0;
    avatar.position.set(P.x, P.y, P.z);
    const sw = P.moving ? Math.sin(P.t * (P.run ? 15 : 10)) * .75 : 0;
    if (P.swim) { u.armL.rotation.x = -2.6 + Math.sin(P.t * 6) * .8; u.armR.rotation.x = -2.6 - Math.sin(P.t * 6) * .8; }
    else { u.legL.rotation.x = sw; u.legR.rotation.x = -sw; u.armL.rotation.x = -sw * .8; u.armR.rotation.x = toyT > 0 ? -2.4 : sw * .8; }
  }
}
function jumpPress() {
  if (P.ride && mainPet && mainPet.p.fly) {
    if (!P.flying) { P.flying = true; P.y = Math.max(P.y, groundY(P.x, P.z) + .5); sfx(700, .15); }
    return;
  }
  if (P.ground) { P.vy = P.ride ? 11 : 9; P.ground = false; sfx(420, .06, 'triangle', .04); }
}
function updatePets(dt) {
  const follow = (o, ox, oz, idx) => {
    if (!o) return;
    const d = PET[o.p.k], pu = o.g.userData;
    let moving = false;
    if (idx === 0 && P.ride) {
      o.x = P.x; o.z = P.z; o.y = P.y; o.face = P.face;
      moving = P.moving;
    } else {
      const bx = P.x - Math.sin(P.face) * (3.4 + idx * 2.4) + Math.cos(P.face) * ox;
      const bz = P.z - Math.cos(P.face) * (3.4 + idx * 2.4) - Math.sin(P.face) * ox;
      const dd = dist2(o.x, o.z, bx, bz);
      if (dd > 40) { o.x = bx; o.z = bz; }
      if (dd > .6) {
        const a = Math.atan2(bx - o.x, bz - o.z), sp = Math.min(dd * 3, 30);
        o.x += Math.sin(a) * sp * dt; o.z += Math.cos(a) * sp * dt;
        o.face += angDiff(o.face, a) * Math.min(1, dt * 8);
        moving = true;
      } else o.face += angDiff(o.face, P.face) * Math.min(1, dt * 3);
      const gy = P.y > 4 && (d.t === 'bird' || d.wings || o.p.fly) ? P.y + 1.5 : groundY(o.x, o.z) === SKYI.y && P.y > SKYI.y - 3 ? SKYI.y : (Math.hypot(o.x, o.z) > ISLAND_R + 6 ? -.8 : 0);
      o.y += (gy - o.y) * Math.min(1, dt * 6);
    }
    // 애니메이션
    const flyNow = (idx === 0 && P.flying) || o.y > 2;
    const sp = moving ? (P.ride && idx === 0 ? 16 : 11) : 0;
    const sw = moving ? Math.sin(P.t * sp) * .7 : 0;
    pu.legs.forEach((l, j) => { l.rotation.x = flyNow ? -.6 : (j % 2 ? sw : -sw) * (j < 2 ? 1 : -1); });
    pu.wings.forEach((w, j) => { const f = flyNow ? Math.sin(P.t * 12) * .8 : Math.sin(P.t * 2) * .08; w.rotation.z = j ? -f : f; });
    if (pu.tail) pu.tail.rotation.y = Math.sin(P.t * (moving ? 10 : 3)) * .3;
    if (o.emote > 0) { o.emote -= dt; pu.body.position.y = Math.abs(Math.sin(o.emote * 10)) * .4; } else pu.body.position.y = moving && !flyNow ? Math.abs(Math.sin(P.t * sp)) * .08 : 0;
    o.g.position.set(o.x, o.y, o.z);
    o.g.rotation.y = o.face + Math.PI;
    o.g.rotation.x = flyNow && moving ? -.12 : 0;
    // 메가 네온 무지개
    if (o.p.neon === 2) { const c = new THREE.Color().setHSL((P.t * .15) % 1, .9, .55); pu.mats.forEach(m => { m.emissive.copy(c); }); }
  };
  follow(mainPet, 0, 0, 0);
  follow(sidePet, 1.2, 0, 1);
}

/* ---------------- 펫 할 일 ---------------- */
let need = null, needT = 12;
function newNeed() {
  if (!mainPet) return;
  const p = mainPet.p;
  const pool = NEEDS.filter(n => (!n.ride || p.ride) && (!n.fly || p.fly));
  const n = pick(pool);
  need = { n, prog: 0, t: 0, place: n.place };
  sfx(880, .08); setTimeout(() => sfx(1100, .1), 90);
  toast(PET[p.k].em + ' ' + petName(p) + ': "' + n.em + ' ' + n.n + '!"', 2600);
  renderNeed();
}
function needProgress(v) {
  if (!need) return;
  need.prog = Math.min(1, need.prog + v);
  if (need.prog >= 1) completeNeed();
}
function completeNeed() {
  const p = mainPet ? mainPet.p : null;
  const n = need.n;
  need = null;
  needT = rnd(14, 26);
  if (!p) return;
  const b = addBucks(ri(28, 55), true);
  const px = ri(35, 60);
  S.st.needs++;
  quest('need', 1);
  addXp(12);
  petXp(p, px);
  mainPet.emote = 1.2;
  jingle();
  toast('✅ ' + n.em + ' 완료! 💰 +' + b + ' · 펫 경험치 +' + px, 2400);
  if (S.st.needs % 25 === 0) award(3);
  renderNeed();
  saveNow();
}
function petXp(p, v) {
  if (p.age >= 5) return;
  p.axp = (p.axp || 0) + v;
  let grew = false;
  while (p.age < 5 && p.axp >= AGE_XP[p.age]) { p.axp -= AGE_XP[p.age]; p.age++; grew = true; }
  if (grew) {
    banner('🎉 ' + PET[p.k].em + ' ' + ageName(p) + '(으)로 자랐어요!', '#f9a8d4', 2800);
    if (p.age === 5) toast('다 자란 펫 4마리를 네온 동굴에 가져가면 ✨ 네온 펫이 돼요!', 3200);
    refreshPets();
  }
}
function needMove(m, riding, flying) {
  if (!need) return;
  const n = need.n;
  if (!n.dist) return;
  if (n.ride && !riding) return;
  if (n.fly && !flying) return;
  needProgress(m / n.dist);
}
function placeOf(k) { return PLACES[k]; }
function inPlace(k) {
  const p = PLACES[k];
  if (!p) return false;
  if (k === 'beach') return P.z < -185 || (Math.hypot(P.x, P.z) > ISLAND_R && P.z < -120);
  if (p.y) return onSkyIsland(P.x, P.z) && P.y > p.y - 3;
  return dist2(P.x, P.z, p.x, p.z) < p.r;
}
function updateNeed(dt) {
  if (!mainPet) { need = null; return; }
  if (!need) { needT -= dt; if (needT <= 0) newNeed(); return; }
  need.t += dt;
  const n = need.n;
  if (n.place && (inPlace(n.place) || (n.alt && inPlace(n.alt)))) {
    needProgress(dt / n.sec);
    mainPet.emote = Math.max(mainPet.emote, .3);
  }
  if (need && need.t > 240) { toast('⏰ ' + n.em + ' ' + n.n + ' 할 일이 사라졌어요'); need = null; needT = 8; }
  renderNeed();
}
function useInvForNeed(item) {
  if (!need || need.n.item !== item) return false;
  if (item === 'toy') return false;
  if ((S.inv[item] || 0) <= 0) { toast('가방에 ' + (item === 'food' ? '🍖 먹이' : '💧 물병') + '이 없어요 · 펫 상점에서 사요'); return true; }
  S.inv[item]--;
  needProgress(1);
  return true;
}
let toyT = 0, toyBall = null;
function throwToy() {
  if (!mainPet) return toast('펫을 먼저 꺼내요');
  if (!S.inv.toy) return toast('🎾 공 장난감이 없어요 · 펫 상점에서 사요');
  if (toyBall) return;
  const a = P.face;
  toyBall = { x: P.x, z: P.z, y: 1.5, vx: Math.sin(a) * 14, vz: Math.cos(a) * 14, vy: 7, t: 0, m: mesh(SPH, mat('#a3e635'), .5, .5, .5, P.x, 1.5, P.z) };
  toyT = .3;
  sfx(500, .08);
}
function updateToy(dt) {
  toyT = Math.max(0, toyT - dt);
  if (!toyBall) return;
  const b = toyBall;
  b.t += dt;
  if (b.y > .25) { b.vy -= 20 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y = Math.max(.25, b.y + b.vy * dt); }
  b.m.position.set(b.x, b.y, b.z);
  if (mainPet && !P.ride) {
    const o = mainPet, a = Math.atan2(b.x - o.x, b.z - o.z), d = dist2(o.x, o.z, b.x, b.z);
    if (b.t > .4) { o.x += Math.sin(a) * Math.min(d, 18 * dt); o.z += Math.cos(a) * Math.min(d, 18 * dt); o.face = a; }
    if (d < 1.2 && b.y < .6) {
      scene.remove(b.m);
      toyBall = null;
      o.emote = 1;
      sfx(900, .1);
      if (need && need.n.k === 'bored') { needProgress(.34); toast('🎾 공 물어오기! (' + Math.round(need ? need.prog * 100 : 100) + '%)'); }
    }
  }
  if (b && b.t > 6) { scene.remove(b.m); toyBall = null; }
}
function renderNeed() {
  const el = $('need');
  if (!need || !mainPet) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  const n = need.n;
  const where = n.place ? (inPlace(n.place) || (n.alt && inPlace(n.alt)) ? ' · 🟢 여기예요!' : '') : '';
  el.innerHTML = `<span class="t">${PET[mainPet.p.k].em} ${n.em} ${n.n}</span><small>${n.how}${where}</small><div class="xp"><i style="width:${Math.round(need.prog * 100)}%"></i></div>`;
}
$('need').onclick = () => {
  if (!need) return;
  if (need.n.item === 'food' || need.n.item === 'water') { useInvForNeed(need.n.item); return; }
  if (need.n.place) {
    const p = PLACES[need.n.place];
    toast(p.em + ' ' + p.n + '(으)로 가요 · 🗺️ 이동 메뉴로 순간 이동할 수도 있어요');
  }
};

/* ---------------- 벅스 · 별 · 고리 ---------------- */
function updatePickups(dt) {
  for (const c of COINS) {
    if (c.t > 0) { c.t -= dt; if (c.t <= 0) c.m.visible = true; continue; }
    c.m.rotation.y += dt * 2.5;
    c.m.position.y = c.y + Math.sin(P.t * 2 + c.x) * .25;
    const py = P.y + 1;
    if (Math.abs(c.x - P.x) < 2.2 && Math.abs(c.z - P.z) < 2.2 && Math.abs(c.y - py) < 2.6) {
      c.m.visible = false;
      c.t = c.star ? 120 : 60;
      const v = addBucks(c.v * (c.star && isNightNow() ? 2 : 1), false);
      if (!c.star) quest('coin', 1);
      sfx(c.star ? 1400 : 1200, .08); setTimeout(() => sfx(c.star ? 1900 : 1600, .1), 60);
      if (c.star) { toast('⭐ 별 +' + v + '💰'); addXp(5); }
    }
  }
  let all = true;
  for (const r of RINGS) {
    r.m.rotation.y += dt;
    if (r.got) continue;
    all = false;
    if (Math.abs(r.x - P.x) < 3.2 && Math.abs(r.z - P.z) < 3.2 && Math.abs(r.y - (P.y + 1)) < 3.2) {
      r.got = true;
      r.m.material = basic(0x22c55e, { transparent: true, opacity: .35 });
      const v = addBucks(10, true);
      S.st.rings++;
      quest('ring', 1);
      sfx(1000 + RINGS.filter(x => x.got).length * 40, .12);
      const left = RINGS.filter(x => !x.got).length;
      toast('💫 하늘 고리 ' + (20 - left) + '/20 · 💰 +' + v);
      if (!left) {
        const b = addBucks(400, true);
        addXp(40);
        banner('💫 하늘 고리 완주!', '#fde047');
        toast('보너스 💰 +' + b + ' · 5분 뒤에 고리가 다시 생겨요', 3000);
        award(5);
        ringReset = 300;
        saveNow();
      }
    }
  }
  if (all && ringReset > 0) {
    ringReset -= dt;
    if (ringReset <= 0) RINGS.forEach(r => { r.got = false; r.m.material = basic(0xfde047); });
  }
}
let ringReset = 0;

/* ---------------- 레이스 ---------------- */
const race = { on: false, cd: 0, gate: 0, lap: 0, t: 0, npcs: [], done: false };
const LAPS = 2;
function startRace() {
  if (race.on) return;
  if (!P.ride) return toast('🏇 펫을 타야 레이스에 나갈 수 있어요');
  race.on = true; race.cd = 3.5; race.gate = 1; race.lap = 0; race.t = 0; race.place = 0;
  race.npcs.forEach(n => scene.remove(n.g));
  const lvl = 1 + Math.min(1.5, S.st.wins * .05);
  race.npcs = [['horse', 14.5], ['unicorn', 15.5], ['cheetah', 16.8]].map(([k, v], i) => {
    const g = buildPet(PET[k], { scale: .95 });
    return { k, v: v * (.92 + Math.random() * .1) * Math.min(1.35, lvl), s: -.004 * (i + 1), g, lap: 0, fin: 0 };
  });
  const p0 = trackPt(0);
  P.x = p0.x; P.z = p0.z - 3; P.face = 0;
  cam.yaw = Math.PI;
  $('race').style.display = 'block';
  sfx(440, .2);
}
function updateRace(dt) {
  if (!race.on) return;
  const el = $('race');
  if (race.cd > 0) {
    race.cd -= dt;
    const n = Math.ceil(race.cd);
    el.textContent = race.cd > .5 ? '🏁 ' + Math.max(1, n - 0) + '…' : '출발!';
    if (Math.ceil(race.cd + dt) !== n) sfx(n > 0 ? 600 : 1200, .15);
  } else race.t += dt;
  // NPC
  const circ = Math.PI * Math.sqrt((TRACK.a * TRACK.a + TRACK.b * TRACK.b) / 2) * 2;
  race.npcs.forEach(n => {
    if (race.cd <= 0 && !n.fin) n.s += n.v * dt / circ;
    if (n.s >= LAPS && !n.fin) { n.fin = race.t; }
    const p = trackPt(n.s), p2 = trackPt(n.s + .005), a = Math.atan2(p2.x - p.x, p2.z - p.z);
    const lane = (race.npcs.indexOf(n) - 1) * 2.5;
    n.g.position.set(p.x + Math.cos(a) * lane, 0, p.z - Math.sin(a) * lane);
    n.g.rotation.y = a + Math.PI;
    const u = n.g.userData, sw = Math.sin(P.t * 16 + n.v) * .7;
    if (race.cd <= 0 && !n.fin) u.legs.forEach((l, j) => { l.rotation.x = (j % 2 ? sw : -sw) * (j < 2 ? 1 : -1); });
  });
  // 플레이어 관문
  const gt = GATES[race.gate % GATES.length];
  GATES.forEach((g, i) => { g.g.children.forEach(c => { if (c.isMesh) c.material = mat(i === race.gate % GATES.length ? '#22c55e' : (i === 0 ? '#ef4444' : '#3b82f6')); }); });
  if (dist2(P.x, P.z, gt.x, gt.z) < 7) {
    sfx(900, .06);
    if (race.gate % GATES.length === 0) {
      race.lap++;
      if (race.lap >= LAPS) return finishRace();
      toast('🏁 ' + (race.lap + 1) + '바퀴째!');
    }
    race.gate++;
  }
  if (!P.ride) { toast('펫에서 내려서 레이스를 포기했어요'); endRace(); return; }
  const ahead = race.npcs.filter(n => n.s > race.lap + (race.gate - 1) / GATES.length).length;
  if (race.cd <= 0) el.innerHTML = `🏁 ${race.lap + 1}/${LAPS}바퀴 · 관문 ${((race.gate - 1) % GATES.length) + 1}/8 · ${race.t.toFixed(1)}초<br>현재 ${ahead + 1}등`;
  if (race.t > 150) { toast('⏰ 시간 초과!'); endRace(); }
}
function finishRace() {
  const place = race.npcs.filter(n => n.fin && n.fin < race.t).length + 1;
  const rew = [300, 160, 90, 40][place - 1];
  const b = addBucks(rew, true);
  S.st.races++;
  quest('race', 1);
  if (place === 1) { S.st.wins++; award(4); }
  if (!S.best || race.t < S.best) S.best = +race.t.toFixed(1);
  addXp(place === 1 ? 40 : 20);
  if (mainPet) petXp(mainPet.p, place === 1 ? 60 : 30);
  banner(['🥇 1등!', '🥈 2등!', '🥉 3등!', '4등'][place - 1], '#fde047', 3000);
  toast('💰 +' + b + ' · 기록 ' + race.t.toFixed(1) + '초 (최고 ' + S.best + '초)', 3500);
  jingle();
  endRace();
  saveNow();
}
function endRace() {
  race.on = false;
  race.npcs.forEach(n => scene.remove(n.g));
  race.npcs = [];
  $('race').style.display = 'none';
  GATES.forEach((g, i) => g.g.children.forEach(c => { if (c.isMesh) c.material = mat(i === 0 ? '#ef4444' : '#3b82f6'); }));
}

/* ---------------- 알 ---------------- */
const eggSlots = () => 3 + (S.perk.slots ? 3 : 0);
function buyEgg(id, free) {
  const d = EGGS.find(x => x.id === id);
  if (!d) return;
  if (S.eggs.length >= eggSlots()) return toast('🥚 부화 칸이 가득 찼어요 (' + eggSlots() + '칸) · 먼저 부화시켜요');
  if (!free) {
    if (d.rbOnly) return;
    if (S.bucks < d.price) return toast('💰 벅스가 부족해요');
    S.bucks -= d.price;
  }
  const need = d.hatch * (S.perk.hatch2 ? .5 : 1) * (RBADMIN ? .02 : 1);
  S.eggs.push({ id: uid(), e: id, t: Date.now(), need });
  sfx(660, .1); setTimeout(() => sfx(880, .12), 80);
  toast(d.em + ' ' + d.n + '을(를) 부화기에 넣었어요! (' + Math.round(need) + '초)');
  saveNow();
  if ($('ovShop').classList.contains('on')) renderShop();
  if ($('ovEggs').classList.contains('on')) renderEggs();
}
const eggLeft = e => Math.max(0, e.need - (Date.now() - e.t) / 1000);
function rollPet(eggId) {
  const d = EGGS.find(x => x.id === eggId);
  let x = Math.random() * d.odds.reduce((a, b) => a + b, 0), r = 0;
  for (let i = 0; i < d.odds.length; i++) { x -= d.odds[i]; if (x <= 0) { r = i; break; } }
  const pool = PETS.filter(p => p.egg !== 'rb' && (d.pool === 'all' || p.egg === d.pool) && p.r === r);
  return pick(pool.length ? pool : PETS.filter(p => p.egg === 'basic'));
}
function givePet(k, opt) {
  const p = Object.assign({ id: uid(), k, age: 0, axp: 0, neon: 0, ride: 0, fly: 0 }, opt || {});
  S.pets.push(p);
  const first = !S.dex[k];
  S.dex[k] = (S.dex[k] || 0) + 1;
  if (!S.eq) { S.eq = p.id; refreshPets(); }
  return { p, first };
}
function hatch(eid) {
  const i = S.eggs.findIndex(e => e.id === eid);
  if (i < 0) return;
  const e = S.eggs[i];
  if (eggLeft(e) > 0) return toast('아직 부화 중이에요 (' + Math.ceil(eggLeft(e)) + '초)');
  S.eggs.splice(i, 1);
  const def = rollPet(e.e);
  const { p, first } = givePet(def.k);
  S.st.hatched++;
  quest('hatch', 1);
  addXp(15);
  if (def.r >= 3) award(def.r === 4 ? 15 : 5);
  showHatch(p, first);
  saveNow();
  submitRank();
}
function showHatch(p, first) {
  const d = PET[p.k], r = RAR[d.r];
  $('hatchCard').innerHTML = `<div class="big">${d.em}</div><h2>${esc(petName(p))}</h2>
    <span style="display:inline-block;padding:3px 12px;border-radius:10px;background:${r.c};color:#111;font-weight:900">${r.n}</span>
    ${first ? '<p style="color:#fde047;font-weight:900">🆕 도감에 새로 등록!</p>' : ''}
    <p style="font-size:13px;opacity:.85">할 일을 도와주며 키우고, 탈것 포션을 쓰면 탈 수 있어요!</p>
    <button class="btn g" id="hEq">이 펫 꺼내기</button><button class="btn" id="hOk">확인</button>`;
  $('ovInfo').classList.add('on');
  const big = d.r >= 3;
  sfx(523, .15); setTimeout(() => sfx(659, .15), 120); setTimeout(() => sfx(784, .15), 240); setTimeout(() => sfx(big ? 1568 : 1047, .4), 360);
  $('hEq').onclick = () => { S.eq = p.id; refreshPets(); closeAll(); saveNow(); };
  $('hOk').onclick = () => { $('ovInfo').classList.remove('on'); if ($('ovEggs').classList.contains('on')) renderEggs(); };
}
// 부화 중인 알을 손에 들고 다니는 모습
let heldEgg = null, heldEggId = '';
function updateEggHud(dt) {
  const el = $('eggs');
  if (!S.eggs.length) { el.style.display = 'none'; if (heldEgg) { scene.remove(heldEgg); heldEgg = null; heldEggId = ''; } return; }
  el.style.display = 'block';
  el.innerHTML = '🥚 ' + S.eggs.map(e => { const l = eggLeft(e); return l > 0 ? Math.ceil(l) + '초' : '<b style="color:#86efac">부화!</b>'; }).join(' · ');
  const e0 = S.eggs[0];
  if (heldEggId !== e0.id) { if (heldEgg) scene.remove(heldEgg); heldEgg = buildEgg(e0.e); heldEgg.scale.setScalar(.55); heldEggId = e0.id; }
  const a = P.face;
  heldEgg.position.set(P.x + Math.sin(a) * .55 + Math.cos(a) * .0, avatar.position.y + 1.0, P.z + Math.cos(a) * .55);
  const ready = eggLeft(e0) <= 0;
  heldEgg.rotation.z = ready ? Math.sin(P.t * 20) * .25 : Math.sin(P.t * 2) * .05;
  if (ready && !e0.told) { e0.told = 1; toast('🥚 알이 부화할 준비가 됐어요! (🥚 알 메뉴)', 2600); sfx(1200, .1); }
}

/* ---------------- 네온 · 포션 · 판매 ---------------- */
let neonSel = [];
function fuseNeon() {
  if (neonSel.length !== 4) return toast('같은 펫 4마리를 골라요');
  const ps = neonSel.map(petById);
  const k = ps[0].k, nv = ps[0].neon;
  if (!ps.every(p => p && p.k === k && p.neon === nv && p.age === 5)) return toast('같은 종류 · 같은 등급 · 모두 다 자란 펫이어야 해요');
  if (nv >= 2) return toast('메가 네온은 더 합칠 수 없어요');
  S.pets = S.pets.filter(p => !neonSel.includes(p.id));
  const ride = ps.some(p => p.ride) ? 1 : 0, fly = ps.some(p => p.fly) ? 1 : 0;
  const { p } = givePet(k, { neon: nv + 1, ride, fly });
  if (neonSel.includes(S.eq)) S.eq = p.id;
  if (neonSel.includes(S.eq2)) S.eq2 = null;
  neonSel = [];
  if (nv === 0) S.st.neon++; else S.st.mega++;
  refreshPets();
  banner(nv === 0 ? '✨ 네온 ' + PET[k].n + ' 탄생!' : '🌈 메가 네온 ' + PET[k].n + ' 탄생!', '#f0abfc', 3200);
  jingle();
  award(nv === 0 ? 8 : 25);
  saveNow();
  renderPets();
}
function usePotion(kind, pid) {
  const p = petById(pid);
  if (!p) return;
  if ((S.inv[kind] || 0) <= 0) return toast('포션이 없어요');
  if (kind === 'ride') { if (p.ride) return toast('이미 탈 수 있어요'); p.ride = 1; }
  else if (kind === 'fly') { if (p.fly) return toast('이미 날 수 있어요'); p.fly = 1; }
  else if (kind === 'age') { if (p.age >= 5) return toast('이미 다 자랐어요'); p.age = 5; p.axp = 0; }
  else if (kind === 'neonp') { if (p.neon) return toast('이미 네온이에요'); p.neon = 1; }
  else if (kind === 'grow') { if (p.age >= 5) return toast('이미 다 자랐어요'); S.inv.grow--; petXp(p, 100); renderPets(); saveNow(); return; }
  S.inv[kind]--;
  jingle();
  toast({ ride: '🏇 이제 이 펫을 탈 수 있어요!', fly: '🕊️ 이제 이 펫과 날 수 있어요!', age: '🧪 다 자랐어요!', neonp: '✨ 네온 펫이 됐어요!' }[kind], 2600);
  refreshPets();
  renderPets();
  saveNow();
}
const sellPrice = p => Math.round(RAR[PET[p.k].r].sell * (p.neon === 2 ? 16 : p.neon ? 4 : 1) * (1 + p.age * .12) * (p.ride ? 1.5 : 1) * (p.fly ? 1.8 : 1));
function sellPet(pid) {
  const p = petById(pid);
  if (!p) return;
  if (S.pets.length <= 1) return toast('마지막 펫은 팔 수 없어요');
  const v = sellPrice(p);
  S.pets = S.pets.filter(x => x.id !== pid);
  if (S.eq === pid) S.eq = S.pets[0].id;
  if (S.eq2 === pid) S.eq2 = null;
  S.bucks += v;
  delete S.acc[pid];
  refreshPets();
  sfx(1000, .1);
  toast('💰 ' + PET[p.k].n + '을(를) ' + fmt(v) + '벅스에 팔았어요');
  saveNow();
  renderPets();
}

/* ---------------- 하루 보상 · 월급 ---------------- */
function dailyCheck() {
  const d = new Date().toISOString().slice(0, 10);
  if (S.daily === d) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  S.streak = S.daily === y ? Math.min(7, S.streak + 1) : 1;
  S.daily = d;
  const b = addBucks(150 * S.streak, false);
  S.inv.food += 3; S.inv.water += 3;
  setTimeout(() => {
    banner('🎁 출석 ' + S.streak + '일째!', '#fde047', 3000);
    toast('💰 ' + fmt(b) + ' + 🍖 먹이 3 + 💧 물 3' + (S.streak >= 7 ? ' (최대 보너스!)' : ''), 3500);
  }, 1200);
  saveNow();
}
let payT = 300;
function updatePay(dt) {
  payT -= dt;
  if (payT > 0) return;
  payT = 300;
  const v = addBucks(60 + S.lv * 12, true);
  toast('💵 월급날! 💰 +' + fmt(v), 2600);
  sfx(1300, .1);
  saveNow();
}

/* ---------------- 창 ---------------- */
function anyPanel() { return !!document.querySelector('.ov.on'); }
function closeAll() { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); }
document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => closeAll(); });
function openPanel(n, arg) {
  closeAll();
  $('ov' + n).classList.add('on');
  if (n === 'Pets') renderPets();
  if (n === 'Eggs') renderEggs();
  if (n === 'Bag') renderBag();
  if (n === 'Shop') { shopKind = arg || shopKind; renderShop(); }
  if (n === 'Map') renderMap();
  if (n === 'Dex') renderDex();
  if (n === 'Rank') renderRank();
  if (n === 'Rb') renderRb();
}
let petTab = 'all', selPet = null;
function renderPets() {
  if (!$('ovPets').classList.contains('on')) return;
  const tabs = [['all', '🐾 전체'], ['neon', '✨ 네온 만들기']];
  let h = `<div class="tabs">${tabs.map(([k, n]) => `<button data-pt="${k}" class="${petTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const list = S.pets.slice().sort((a, b) => PET[b.k].r - PET[a.k].r || b.neon - a.neon || b.age - a.age);
  if (petTab === 'neon') {
    h += `<p style="text-align:center;font-size:13px;opacity:.9">✨ <b>다 자란</b> 같은 펫 4마리 → 네온 펫 1마리<br>🌈 다 자란 네온 펫 4마리 → 메가 네온 펫 1마리<br>${inPlace('neon') ? '🟢 네온 동굴 안이에요' : '🔴 네온 동굴에 가야 합칠 수 있어요'}</p>`;
    h += `<p style="text-align:center;font-weight:900">선택 ${neonSel.length}/4</p>`;
    h += '<div class="pgrid">' + list.filter(p => p.age === 5 && p.neon < 2).map(p => {
      const d = PET[p.k];
      return `<div class="pc ${neonSel.includes(p.id) ? 'sel' : ''}" data-ns="${p.id}"><span class="tag">${petTags(p)}</span><div class="e">${d.em}</div><b>${esc(petName(p))}</b>${ageName(p)}</div>`;
    }).join('') + '</div>';
    if (!list.some(p => p.age === 5 && p.neon < 2)) h += '<p style="text-align:center;opacity:.8">다 자란 펫이 없어요. 할 일을 도와주며 키워요!</p>';
    h += `<button class="btn p" id="doFuse" ${neonSel.length === 4 && inPlace('neon') ? '' : 'style="opacity:.5"'}>✨ 네온으로 합치기</button>`;
  } else {
    h += `<p style="text-align:center;margin:2px 0 6px;font-size:13px">펫 ${S.pets.length}마리 · 탭해서 자세히 보기</p>`;
    if (selPet && petById(selPet)) {
      const p = petById(selPet), d = PET[p.k], r = RAR[d.r];
      const nx = p.age < 5 ? `${p.axp || 0}/${AGE_XP[p.age]}` : '최고 나이';
      h += `<div class="row" style="border:2px solid ${r.c}"><div class="em">${d.em}</div><div class="tx"><b>${esc(petName(p))} ${petTags(p)}</b><small><span style="color:${r.c}">${r.n}</span> · ${ageName(p)} · 경험치 ${nx}<br>탈 때 속도 ${Math.round(12 + d.r * 1.8 + p.age * .7 + (p.neon || 0) * 1.5)} · 팔면 💰${fmt(sellPrice(p))}</small></div></div>`;
      h += '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">';
      h += S.eq === p.id ? '<button class="btn" style="flex:1;min-width:120px;margin:0" data-act="uneq">넣기</button>' : '<button class="btn g" style="flex:1;min-width:120px;margin:0" data-act="eq">꺼내기 (주 펫)</button>';
      if (S.eq !== p.id) h += S.eq2 === p.id ? '<button class="btn" style="flex:1;min-width:120px;margin:0" data-act="uneq2">따라오기 해제</button>' : '<button class="btn" style="flex:1;min-width:120px;margin:0;background:#0ea5e9" data-act="eq2">함께 따라오기</button>';
      h += '</div>';
      if (S.eq === p.id) h += '<h3>🎪 묘기</h3><div style="display:flex;gap:6px"><button class="btn" style="margin:0;background:#7c3aed" data-tr="sit">🐕 앉아</button><button class="btn" style="margin:0;background:#7c3aed" data-tr="jump">⤴️ 점프</button><button class="btn" style="margin:0;background:#7c3aed" data-tr="spin">🌀 빙글</button></div>';
      h += '<h3>🧪 포션 쓰기</h3>';
      [['ride', '🏇 탈것 포션', p.ride], ['fly', '🕊️ 날기 포션', p.fly], ['grow', '🍬 성장 사탕', p.age >= 5], ['age', '🧪 성장 포션', p.age >= 5], ['neonp', '✨ 네온 포션', p.neon]].forEach(([k, n, done]) => {
        h += `<div class="row"><div class="tx"><b>${n}</b><small>보유 ${S.inv[k] || 0}개</small></div>${done ? '<button class="dis">완료</button>' : `<button data-pot="${k}" class="${S.inv[k] ? '' : 'dis'}">쓰기</button>`}</div>`;
      });
      h += '<h3>🎩 액세서리</h3><div style="display:flex;gap:6px;flex-wrap:wrap">';
      h += `<button class="btn" style="width:auto;margin:0;padding:8px 10px;font-size:13px" data-acc="">없음</button>`;
      ACC.forEach(a => { if (S.inv['acc_' + a.id]) h += `<button class="btn" style="width:auto;margin:0;padding:8px 10px;font-size:13px;${S.acc[p.id] === a.id ? 'background:#db2777' : ''}" data-acc="${a.id}">${a.em} ${a.n}</button>`; });
      h += '</div>';
      h += `<button class="btn" style="background:#7f1d1d" data-act="sell">💰 ${fmt(sellPrice(p))}벅스에 팔기</button>`;
    }
    h += '<div class="pgrid" style="margin-top:8px">' + list.map(p => {
      const d = PET[p.k];
      return `<div class="pc ${S.eq === p.id ? 'on' : ''} ${selPet === p.id ? 'sel' : ''}" data-sp="${p.id}"><span class="tag">${petTags(p)}${S.eq === p.id ? '⭐' : S.eq2 === p.id ? '👣' : ''}</span><div class="e">${d.em}</div><b style="color:${RAR[d.r].c}">${esc(petName(p))}</b>${ageName(p)}</div>`;
    }).join('') + '</div>';
    if (!S.pets.length) h += '<p style="text-align:center">아직 펫이 없어요. 알 가게에서 알을 사 보세요!</p>';
  }
  $('petsBody').innerHTML = h;
  const q = s => $('petsBody').querySelectorAll(s);
  q('[data-pt]').forEach(b => { b.onclick = () => { petTab = b.dataset.pt; neonSel = []; renderPets(); }; });
  q('[data-sp]').forEach(b => { b.onclick = () => { selPet = selPet === b.dataset.sp ? null : b.dataset.sp; renderPets(); }; });
  q('[data-ns]').forEach(b => { b.onclick = () => {
    const id = b.dataset.ns, i = neonSel.indexOf(id);
    if (i >= 0) neonSel.splice(i, 1);
    else if (neonSel.length < 4) { const f = petById(neonSel[0]), p = petById(id); if (f && (f.k !== p.k || f.neon !== p.neon)) return toast('같은 종류·같은 등급만 골라요'); neonSel.push(id); }
    renderPets();
  }; });
  const fu = $('doFuse');
  if (fu) fu.onclick = () => { if (!inPlace('neon')) return toast('✨ 네온 동굴에 가야 해요 (🗺️ 이동)'); fuseNeon(); };
  q('[data-act]').forEach(b => { b.onclick = () => {
    const p = petById(selPet), a = b.dataset.act;
    if (!p) return;
    if (a === 'eq') { S.eq = p.id; if (S.eq2 === p.id) S.eq2 = null; need = null; needT = 6; }
    if (a === 'uneq') { S.eq = null; need = null; }
    if (a === 'eq2') S.eq2 = p.id;
    if (a === 'uneq2') S.eq2 = null;
    if (a === 'sell') return confirmSell(p);
    refreshPets(); renderPets(); saveNow();
  }; });
  q('[data-pot]').forEach(b => { b.onclick = () => usePotion(b.dataset.pot, selPet); });
  q('[data-tr]').forEach(b => { b.onclick = () => { closeAll(); trick(b.dataset.tr); }; });
  q('[data-acc]').forEach(b => { b.onclick = () => { if (b.dataset.acc) S.acc[selPet] = b.dataset.acc; else delete S.acc[selPet]; refreshPets(); renderPets(); saveNow(); }; });
}
function confirmSell(p) {
  $('hatchCard').innerHTML = `<div class="big">${PET[p.k].em}</div><h2>정말 팔까요?</h2><p>${esc(petName(p))} → 💰 ${fmt(sellPrice(p))}</p><button class="btn" style="background:#dc2626" id="sy">팔기</button><button class="btn" id="sn">취소</button>`;
  $('ovInfo').classList.add('on');
  $('sy').onclick = () => { $('ovInfo').classList.remove('on'); sellPet(p.id); selPet = null; renderPets(); };
  $('sn').onclick = () => $('ovInfo').classList.remove('on');
}
function renderEggs() {
  if (!$('ovEggs').classList.contains('on')) return;
  let h = `<p style="text-align:center;font-size:13px">부화 칸 ${S.eggs.length}/${eggSlots()} · 알은 게임을 꺼도 계속 부화해요${S.perk.hatch2 ? ' · ⚡ 2배 빠름' : ''}</p>`;
  S.eggs.forEach(e => {
    const d = EGGS.find(x => x.id === e.e), l = eggLeft(e);
    h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${d.n}</b><small>${l > 0 ? '⏳ ' + Math.ceil(l) + '초 남음' : '✅ 부화할 수 있어요!'}</small><div style="height:6px;background:#ffffff22;border-radius:4px;margin-top:4px;overflow:hidden"><i style="display:block;height:100%;width:${Math.round((1 - l / e.need) * 100)}%;background:#f472b6"></i></div></div><button data-h="${e.id}" class="${l > 0 ? 'dis' : ''}">부화</button></div>`;
  });
  if (!S.eggs.length) h += '<p style="text-align:center;opacity:.85">부화 중인 알이 없어요. 🥚 알 가게에서 사요!</p>';
  h += `<button class="btn g" id="goNursery">🥚 알 가게로 가기</button>`;
  $('eggsBody').innerHTML = h;
  $('eggsBody').querySelectorAll('[data-h]').forEach(b => { b.onclick = () => hatch(b.dataset.h); });
  $('goNursery').onclick = () => teleport('nursery');
}
function renderBag() {
  const it = [['food', '🍖', '펫 먹이', '배고플 때 줘요'], ['water', '💧', '물병', '목마를 때 줘요'], ['toy', '🎾', '공 장난감', '놀고 싶을 때 🎾 버튼으로 던져요'], ['grow', '🍬', '성장 사탕', '펫 경험치 +100'], ['ride', '🏇', '탈것 포션', '펫 메뉴에서 펫에게 써요'], ['fly', '🕊️', '날기 포션', '펫 메뉴에서 펫에게 써요'], ['age', '🧪', '성장 포션', '바로 다 자라요'], ['neonp', '✨', '네온 포션', '바로 네온이 돼요']];
  let h = `<div class="stats"><span>💰 ${fmt(S.bucks)}</span><span>Lv.${S.lv} ${title()}</span></div>`;
  it.forEach(([k, em, n, t]) => {
    const c = S.inv[k] || 0;
    const use = (k === 'food' || k === 'water') && need && need.n.item === k;
    h += `<div class="row" style="${c ? '' : 'opacity:.55'}"><div class="em">${em}</div><div class="tx"><b>${n} ×${c}</b><small>${t}</small></div>${use && c ? `<button data-give="${k}">지금 주기</button>` : ''}</div>`;
  });
  const accs = ACC.filter(a => S.inv['acc_' + a.id]);
  if (accs.length) h += '<h3>🎩 액세서리</h3><p style="font-size:13px">' + accs.map(a => a.em + ' ' + a.n).join(' · ') + '<br><small style="opacity:.8">펫 메뉴에서 펫을 누르고 씌워요</small></p>';
  h += `<h3>📊 기록</h3><p style="font-size:13px;line-height:1.7;margin:0">부화 ${S.st.hatched} · 할 일 ${S.st.needs} · 레이스 ${S.st.races}회 (1등 ${S.st.wins}) · 최고 기록 ${S.best || '-'}초<br>하늘 고리 ${S.st.rings} · 네온 ${S.st.neon} · 메가 ${S.st.mega} · 걸은 거리 ${fmt(S.st.walked)}m · 번 벅스 ${fmt(S.st.earned)}</p>`;
  h = questHtml() + h;
  $('bagBody').innerHTML = h;
  $('bagBody').querySelectorAll('[data-q]').forEach(b => { b.onclick = () => { claimQuest(+b.dataset.q); renderBag(); }; });
  $('bagBody').querySelectorAll('[data-give]').forEach(b => { b.onclick = () => { useInvForNeed(b.dataset.give); renderBag(); }; });
}
let shopKind = 'shop';
function renderShop() {
  let h = '';
  if (shopKind === 'nursery') {
    $('shopTitle').textContent = '🥚 알 가게';
    h += `<p style="text-align:center;font-size:13px">💰 ${fmt(S.bucks)} · 부화 칸 ${S.eggs.length}/${eggSlots()}</p>`;
    EGGS.forEach(d => {
      const odds = d.odds.map((o, i) => o ? `<span style="color:${RAR[i].c}">${RAR[i].n} ${o}%</span>` : '').filter(Boolean).join(' · ');
      const pool = PETS.filter(p => p.egg !== 'rb' && (d.pool === 'all' || p.egg === d.pool)).map(p => p.em).join('');
      h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${d.n}</b><small>${odds}<br>${pool.length > 40 ? '모든 알의 펫이 나와요' : pool} · 부화 ${Math.round(d.hatch * (S.perk.hatch2 ? .5 : 1))}초</small></div>
        <div style="display:flex;flex-direction:column;gap:4px">${d.rbOnly ? '' : `<button data-egg="${d.id}" class="${S.bucks >= d.price ? '' : 'dis'}">💰 ${fmt(d.price)}</button>`}${d.rb ? `<button class="rb" data-rbk="${d.id === 'royal' ? 'royal' : 'legend'}">R$ ${d.rb}</button>` : ''}</div></div>`;
    });
  } else if (shopKind === 'acc') {
    $('shopTitle').textContent = '🎩 펫 액세서리';
    ACC.forEach(a => { const own = S.inv['acc_' + a.id]; h += `<div class="row"><div class="em">${a.em}</div><div class="tx"><b>${a.n}</b><small>펫 머리에 씌워요 (모든 펫에게 쓸 수 있어요)</small></div>${own ? '<button class="dis">보유</button>' : `<button data-acc="${a.id}" class="${S.bucks >= a.price ? '' : 'dis'}">💰 ${fmt(a.price)}</button>`}</div>`; });
  } else {
    $('shopTitle').textContent = '🛒 펫 상점';
    h += `<p style="text-align:center;font-size:13px">💰 ${fmt(S.bucks)}</p>`;
    SHOP.forEach(s => {
      const own = s.once && S.inv[s.id];
      h += `<div class="row"><div class="em">${s.em}</div><div class="tx"><b>${s.n}</b><small>${s.t}${!s.give && !s.once ? ' · 보유 ' + (S.inv[s.id] || 0) : ''}</small></div>${own ? '<button class="dis">보유</button>' : `<button data-buy="${s.id}" class="${S.bucks >= s.price ? '' : 'dis'}">💰 ${fmt(s.price)}</button>`}</div>`;
    });
    h += '<button class="btn" id="toAcc" style="background:#db2777">🎩 액세서리 보러 가기</button>';
  }
  $('shopBody').innerHTML = h;
  const q = s => $('shopBody').querySelectorAll(s);
  q('[data-egg]').forEach(b => { b.onclick = () => buyEgg(b.dataset.egg); });
  q('[data-rbk]').forEach(b => { b.onclick = () => rbBuy(b.dataset.rbk); });
  q('[data-buy]').forEach(b => { b.onclick = () => {
    const s = SHOP.find(x => x.id === b.dataset.buy);
    if (S.bucks < s.price) return toast('💰 벅스가 부족해요');
    S.bucks -= s.price;
    if (s.give) S.inv[s.give[0]] = (S.inv[s.give[0]] || 0) + s.give[1];
    else S.inv[s.id] = (S.inv[s.id] || 0) + 1;
    sfx(900, .08);
    toast(s.em + ' ' + s.n + ' 구매!');
    saveNow();
    renderShop();
  }; });
  q('[data-acc]').forEach(b => { b.onclick = () => {
    const a = ACC.find(x => x.id === b.dataset.acc);
    if (S.bucks < a.price) return toast('💰 벅스가 부족해요');
    S.bucks -= a.price;
    S.inv['acc_' + a.id] = 1;
    jingle();
    toast(a.em + ' ' + a.n + ' 구매! 펫 메뉴에서 씌워요');
    saveNow();
    renderShop();
  }; });
  const ta = $('toAcc');
  if (ta) ta.onclick = () => { shopKind = 'acc'; renderShop(); };
}
function teleport(k) {
  const p = PLACES[k];
  if (race.on) endRace();
  P.x = p.x + (p.y ? 0 : 0); P.z = p.z + (p.y ? 6 : (p === PLACES.beach ? 10 : p.r * .4 + 2));
  P.y = p.y || 0; P.vy = 0;
  if (p.y && !(P.ride && mainPet && mainPet.p.fly)) toast('☁️ 하늘 섬! 떨어지면 다시 못 올라와요 (날기 펫이 있으면 자유롭게!)', 3000);
  if (mainPet) { mainPet.x = P.x + 2; mainPet.z = P.z + 2; mainPet.y = P.y; }
  if (sidePet) { sidePet.x = P.x - 2; sidePet.z = P.z + 2; sidePet.y = P.y; }
  cam.yaw = Math.atan2(P.x - p.x, P.z - p.z) || 0;
  closeAll();
  sfx(500, .15); setTimeout(() => sfx(800, .15), 100);
}
function renderMap() {
  let h = '<p style="text-align:center;font-size:13px">어디로 갈까요? (공짜예요)</p>';
  Object.keys(PLACES).forEach(k => {
    const p = PLACES[k];
    const hint = { fountain: '💧 목마를 때', nursery: '알 사기', shop: '먹이·포션·장난감', home: '😴 잠 · 🛁 목욕', school: '🏫 학교 할 일', park: '🎾 놀기', camp: '🏕️ 캠핑 · 😴 쉬기', neon: '✨ 네온 펫 만들기', race: '🏁 펫 레이스', sky: '☁️ 하늘 고리 · 성', beach: '🏖️ 바다 · 🛁 씻기' }[k];
    h += `<div class="row"><div class="em">${p.em}</div><div class="tx"><b>${p.n}</b><small>${hint}</small></div><button data-go="${k}">이동</button></div>`;
  });
  $('mapBody').innerHTML = h;
  $('mapBody').querySelectorAll('[data-go]').forEach(b => { b.onclick = () => teleport(b.dataset.go); });
}
function renderDex() {
  const got = Object.keys(S.dex).length;
  let h = `<p style="text-align:center">${got}/${PETS.length}종 발견</p>`;
  const groups = [['basic', '🥚 기본 알'], ['farm', '🐣 농장 알'], ['safari', '🦁 사파리 알'], ['jungle', '🌴 정글 알'], ['rb', '💎 로벅스 전용']];
  groups.forEach(([g, n]) => {
    h += `<h3>${n}</h3><div class="pgrid">`;
    PETS.filter(p => p.egg === g).forEach(p => {
      const c = S.dex[p.k];
      h += `<div class="pc" style="${c ? '' : 'opacity:.45'}"><div class="e">${c ? p.em : '❔'}</div><b style="color:${RAR[p.r].c}">${c ? p.n : '???'}</b>${RAR[p.r].n}${c ? ' · ' + c + '마리' : ''}</div>`;
    });
    h += '</div>';
  });
  $('dexBody').innerHTML = h;
}
function renderRank() {
  $('rankBody').innerHTML = '<p style="text-align:center;opacity:.8">불러오는 중…</p>';
  if (!inFrame) { $('rankBody').innerHTML = '<p style="text-align:center;opacity:.8">사블록스에서 접속하면 순위를 볼 수 있어요</p>'; return; }
  try { parent.postMessage({ type: 'sablox-rank-request', game: 'petride', name: user && user.name, stats: rankStats() }, '*'); } catch (e) { /* 무시 */ }
}
function renderRb() {
  let h = `<p style="text-align:center;font-size:13px">내 로벅스 <b>${RBADMIN ? '∞' : 'R$ ' + fmt(RB)}</b> · ${inFrame ? '로벅스로만 살 수 있는 상품' : '사블록스에서 접속해야 살 수 있어요'}</p>`;
  let g = '';
  RBSHOP.forEach(it => {
    if (it.g !== g) { g = it.g; h += `<h3>${g}</h3>`; }
    const own = it.k === 'perk' && S.perk[it.id];
    const cnt = it.k === 'inv' ? ' · 보유 ' + (S.inv[it.v] || 0) : it.k === 'pet' ? ' · 보유 ' + S.pets.filter(p => p.k === it.v).length : '';
    h += `<div class="row"><div class="tx"><b>${it.n}</b><small>${it.t}${cnt}</small></div>${own ? '<button class="dis">보유</button>' : `<button class="rb" data-rbk="${it.id}">R$ ${it.rb}</button>`}</div>`;
  });
  $('rbBody').innerHTML = h;
  $('rbBody').querySelectorAll('[data-rbk]').forEach(b => { b.onclick = () => rbBuy(b.dataset.rbk); });
}
const rbPend = {};
let rbSeq = 0;
function rbBuy(id) {
  const it = RBSHOP.find(x => x.id === id);
  if (!it) return;
  if (it.k === 'perk' && S.perk[it.id]) return;
  if (it.k === 'egg' && S.eggs.length >= eggSlots()) return toast('🥚 부화 칸이 가득 찼어요');
  if (!inFrame) return toast('로벅스 상품은 사블록스에서 접속해야 살 수 있어요');
  if (!RBADMIN && RB < it.rb) return toast('로벅스가 부족해요 (R$ ' + it.rb + ' 필요)');
  const rq = ++rbSeq;
  rbPend[rq] = { it, t: setTimeout(() => { if (rbPend[rq]) { delete rbPend[rq]; toast('응답이 없어요. 다시 시도해 주세요'); } }, 8000) };
  try { parent.postMessage({ type: 'sablox-spend', game: 'petride', item: id, amount: it.rb, reqId: rq }, '*'); } catch (e) { toast('결제 실패'); }
}
function rbApply(it) {
  if (it.k === 'inv') S.inv[it.v] = (S.inv[it.v] || 0) + 1;
  else if (it.k === 'egg') buyEgg(it.v, true);
  else if (it.k === 'bucks') S.bucks += it.v;
  else if (it.k === 'perk') S.perk[it.id] = 1;
  else if (it.k === 'pet') { const { p } = givePet(it.v, { ride: 1, fly: 1 }); S.eq = p.id; refreshPets(); showHatch(p, false); }
  if (it.k !== 'pet') toast('💎 구매 완료! ' + it.n, 2600);
  jingle();
  saveNow();
  if ($('ovRb').classList.contains('on')) renderRb();
  if ($('ovShop').classList.contains('on')) renderShop();
}

/* ---------------- 낮 · 밤 ---------------- */
const DAYLEN = 480;
let dayT = 120;
const lamps = [];
{
  const lm = mat('#fef9c3', { emissive: 0xfde047, emissiveIntensity: 0 });
  ROADS.forEach(r => {
    const len = Math.hypot(r.x2 - r.x1, r.z2 - r.z1), n = Math.floor(len / 22);
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), x = r.x1 + (r.x2 - r.x1) * t, z = r.z1 + (r.z2 - r.z1) * t;
      if (Math.hypot(x, z) < 24) continue;
      const a = Math.atan2(r.x2 - r.x1, r.z2 - r.z1), ox = Math.cos(a) * 4.2, oz = -Math.sin(a) * 4.2;
      mesh(CYL, mat('#334155'), .2, 4.4, .2, x + ox, 2.2, z + oz);
      lamps.push(mesh(SPH, lm, .7, .7, .7, x + ox, 4.6, z + oz));
    }
  });
  lamps.mat = lm;
}
const moonM = mesh(SPH, basic(0xf1f5f9, { fog: false }), 16, 16, 16, 0, 0, 0);
const starsP = (() => {
  const g = new THREE.BufferGeometry(), a = new Float32Array(600 * 3);
  for (let i = 0; i < 600; i++) {
    const t = Math.random() * 6.28, p = Math.acos(Math.random() * .9 + .1), r = 600;
    a[i * 3] = Math.sin(p) * Math.cos(t) * r; a[i * 3 + 1] = Math.cos(p) * r; a[i * 3 + 2] = Math.sin(p) * Math.sin(t) * r;
  }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const s = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2, transparent: true, opacity: 0, fog: false }));
  scene.add(s);
  return s;
})();
const C_DAY = new THREE.Color(0x8ad4ff), C_SET = new THREE.Color(0xfda4af), C_NIGHT = new THREE.Color(0x1e1b4b);
const isNightNow = () => { const k = dayT / DAYLEN; return k > .62 && k < .95; };
function updateDay(dt) {
  dayT = (dayT + dt) % DAYLEN;
  const k = dayT / DAYLEN;
  // 0~.55 낮, .55~.62 노을, .62~.95 밤, .95~1 새벽
  let L;
  if (k < .55) L = 1;
  else if (k < .62) L = 1 - (k - .55) / .07;
  else if (k < .95) L = 0;
  else L = (k - .95) / .05;
  const c = new THREE.Color();
  if (L > .5) c.copy(C_SET).lerp(C_DAY, (L - .5) * 2); else c.copy(C_NIGHT).lerp(C_SET, L * 2);
  scene.background = c;
  scene.fog.color.copy(c);
  hemi.intensity = .3 + L * .5;
  sun.intensity = .1 + L * .5;
  starsP.material.opacity = clamp(1 - L * 2, 0, 1);
  starsP.position.set(P.x, 0, P.z);
  moonM.visible = L < .6;
  moonM.position.set(P.x - 200, 220, P.z - 300);
  lamps.mat.emissiveIntensity = (1 - L) * 1.2;
  const was = updateDay.night;
  updateDay.night = L < .2;
  if (updateDay.night && !was && ready) { toast('🌙 밤이 됐어요 · 밤에는 하늘에 ⭐ 별이 더 많이 떠요 (2배 벅스)', 3000); }
}

/* ---------------- 선물 상자 ---------------- */
const GIFTS = [];
let giftT = 40;
function spawnGift() {
  if (GIFTS.length >= 4) return;
  for (let i = 0; i < 20; i++) {
    const a = Math.random() * 6.28, r = rnd(25, ISLAND_R - 15);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (SOLIDS.some(s => dist2(s.x, s.z, x, z) < s.r + 3)) continue;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const col = pick(['#ef4444', '#3b82f6', '#22c55e', '#a855f7', '#f59e0b']);
    mesh(BOX, mat(col), 1.6, 1.4, 1.6, 0, .7, 0, g);
    mesh(BOX, mat('#fef08a'), 1.65, 1.45, .3, 0, .7, 0, g);
    mesh(BOX, mat('#fef08a'), .3, 1.45, 1.65, 0, .7, 0, g);
    mesh(SPH, mat('#fef08a'), .6, .4, .6, 0, 1.55, 0, g);
    const beam = mesh(CYL, basic(0xfef08a, { transparent: true, opacity: .25, depthWrite: false }), 1.4, 40, 1.4, 0, 20, 0, g);
    scene.add(g);
    GIFTS.push({ x, z, g, beam });
    return;
  }
}
function openGift(gf) {
  scene.remove(gf.g);
  GIFTS.splice(GIFTS.indexOf(gf), 1);
  const r = Math.random();
  let msg;
  if (r < .4) { const v = addBucks(ri(60, 180), true); msg = '💰 ' + v + ' 벅스'; }
  else if (r < .65) { S.inv.food += 3; S.inv.water += 3; msg = '🍖 먹이 3 + 💧 물 3'; }
  else if (r < .8) { S.inv.grow++; msg = '🍬 성장 사탕'; }
  else if (r < .9) { if (S.eggs.length < eggSlots()) { buyEgg('cracked', true); msg = '🥚 금간 알'; } else { const v = addBucks(300, true); msg = '💰 ' + v + ' 벅스'; } }
  else if (r < .97) { const a = pick(ACC); if (!S.inv['acc_' + a.id]) { S.inv['acc_' + a.id] = 1; msg = a.em + ' ' + a.n + ' 액세서리!'; } else { const v = addBucks(250, true); msg = '💰 ' + v + ' 벅스'; } }
  else { S.inv.ride++; msg = '🏇 탈것 포션!! (아주 드물어요)'; }
  addXp(6);
  quest('gift', 1);
  jingle();
  banner('🎁 선물 상자!', '#fef08a', 1800);
  toast('🎁 ' + msg, 2800);
  saveNow();
}
function updateGifts(dt) {
  giftT -= dt;
  if (giftT <= 0) { giftT = rnd(60, 110); spawnGift(); }
  for (const gf of GIFTS) {
    gf.g.rotation.y += dt;
    gf.g.children[0].position.y = .7 + Math.abs(Math.sin(P.t * 3)) * .15;
    if (dist2(gf.x, gf.z, P.x, P.z) < 2.6 && P.y < 3) { openGift(gf); break; }
  }
}

/* ---------------- 마을 사람 · 잃어버린 펫 찾기 ---------------- */
const NPCS = [];
const NPC_DEF = [
  { n: '하나', col: '#f472b6', home: 'park', talk: ['펫이 말풍선을 띄우면 꼭 들어주세요!', '놀이터는 놀고 싶은 펫이 제일 좋아해요.'] },
  { n: '도윤', col: '#38bdf8', home: 'school', talk: ['학교에 오면 펫이 똑똑해져요 (경험치!)', '레이스 트랙 1등 하면 벅스를 많이 줘요.'] },
  { n: '서아', col: '#a3e635', home: 'camp', talk: ['캠핑장에서는 펫이 푹 쉴 수 있어요.', '다 자란 펫 4마리면 네온 펫이 돼요!'] },
  { n: '준호', col: '#facc15', home: 'fountain', talk: ['분수대 물은 공짜예요!', '하늘 섬 고리 20개를 다 모아 봐요.'] },
  { n: '민지', col: '#c084fc', home: 'shop', talk: ['장난감 공은 한 번 사면 계속 써요.', '선물 상자에서 탈것 포션이 나올 때도 있대요!'] },
  { n: '태오', col: '#fb923c', home: 'beach', talk: ['바다에서 수영하면 시원해요.', '밤에는 하늘에 별이 많아요.'] }
];
let lost = null;
function makeNpc(d) {
  const g = new THREE.Group();
  const part = (c, sx, sy, sz, x, y, z) => mesh(BOX, mat(c), sx, sy, sz, x, y, z, g);
  const legL = mesh(LIMB, mat('#334155'), .3, .75, .32, -.17, .75, 0, g), legR = mesh(LIMB, mat('#334155'), .3, .75, .32, .17, .75, 0, g);
  part(d.col, .7, .75, .4, 0, 1.12, 0);
  part('#fcd34d', .46, .46, .46, 0, 1.75, 0);
  part('#111', .28, .07, .02, 0, 1.7, -.24);
  part('#3f2a14', .5, .16, .5, 0, 2.02, .02);
  const tag = label('💬 ' + d.n, '#fef08a', 2.6);
  tag.position.y = 2.6;
  g.add(tag);
  scene.add(g);
  const h = PLACES[d.home];
  return { d, g, legL, legR, x: h.x + rnd(-5, 5), z: h.z + rnd(-5, 5), hx: h.x, hz: h.z, face: 0, wt: 0, tx: 0, tz: 0, talkT: 0 };
}
NPC_DEF.forEach(d => NPCS.push(makeNpc(d)));
function updateNpcs(dt) {
  for (const n of NPCS) {
    n.wt -= dt;
    if (n.wt <= 0) { n.wt = rnd(3, 8); n.tx = n.hx + rnd(-10, 10); n.tz = n.hz + rnd(-10, 10); n.go = Math.random() < .6; }
    const d = dist2(n.x, n.z, n.tx, n.tz);
    const nearP = dist2(n.x, n.z, P.x, P.z) < 5;
    if (n.go && d > .5 && !nearP) {
      const a = Math.atan2(n.tx - n.x, n.tz - n.z);
      n.face += angDiff(n.face, a) * Math.min(1, dt * 6);
      n.x += Math.sin(n.face) * 2.6 * dt; n.z += Math.cos(n.face) * 2.6 * dt;
      collideSolids(n, .4);
      const sw = Math.sin(P.t * 8 + n.hx) * .6;
      n.legL.rotation.x = sw; n.legR.rotation.x = -sw;
    } else {
      n.legL.rotation.x = n.legR.rotation.x = 0;
      if (nearP) n.face += angDiff(n.face, Math.atan2(P.x - n.x, P.z - n.z)) * Math.min(1, dt * 6);
    }
    n.g.position.set(n.x, 0, n.z);
    n.g.rotation.y = n.face + Math.PI;
  }
}
function npcNear() { return NPCS.find(n => dist2(n.x, n.z, P.x, P.z) < 4 && P.y < 3); }
function talkNpc(n) {
  // 잃어버린 펫 퀘스트
  if (lost && lost.from === n && lost.found) {
    const b = addBucks(lost.reward, true);
    addXp(25);
    if (mainPet) petXp(mainPet.p, 50);
    scene.remove(lost.g);
    lost = null;
    quest('lost', 1);
    jingle();
    banner('💖 고마워요!', '#f9a8d4', 2200);
    toast(n.d.n + ': "찾아줘서 고마워요!" 💰 +' + b, 3000);
    saveNow();
    return;
  }
  if (!lost && Math.random() < .55) {
    const k = pick(PETS.filter(p => p.r <= 2 && p.egg !== 'rb')).k;
    let x, z;
    for (let i = 0; i < 30; i++) {
      const a = Math.random() * 6.28, r = rnd(40, ISLAND_R - 12);
      x = Math.cos(a) * r; z = Math.sin(a) * r;
      if (!SOLIDS.some(s => dist2(s.x, s.z, x, z) < s.r + 3) && dist2(x, z, n.x, n.z) > 60) break;
    }
    const g = buildPet(PET[k], { scale: .7 });
    g.position.set(x, 0, z);
    const tag = label('❓ ' + n.d.n + '의 ' + PET[k].n, '#fef08a', 4);
    tag.position.y = 3;
    g.add(tag);
    lost = { k, x, z, g, from: n, found: false, reward: ri(150, 300) };
    toast(n.d.n + ': "제 ' + PET[k].em + ' ' + PET[k].n + '를 잃어버렸어요… 찾아주실래요?" (🗺️ 지도에 표시돼요)', 4200);
    sfx(500, .2);
    return;
  }
  toast('💬 ' + n.d.n + ': "' + pick(n.d.talk) + '"', 3200);
  sfx(700, .06);
}
function updateLost(dt) {
  if (!lost) return;
  const u = lost.g.userData;
  if (!lost.found) {
    lost.g.rotation.y += dt;
    u.body.position.y = Math.abs(Math.sin(P.t * 5)) * .3;
    if (dist2(lost.x, lost.z, P.x, P.z) < 3 && P.y < 3) {
      lost.found = true;
      sfx(900, .15);
      toast('🐾 찾았다! ' + lost.from.d.n + '에게 데려다줘요', 3000);
    }
  } else {
    // 따라와요
    const tx = P.x + Math.cos(P.face) * 2, tz = P.z - Math.sin(P.face) * 2, d = dist2(lost.x, lost.z, tx, tz);
    if (d > 1) { const a = Math.atan2(tx - lost.x, tz - lost.z); lost.x += Math.sin(a) * Math.min(d * 3, 28) * dt; lost.z += Math.cos(a) * Math.min(d * 3, 28) * dt; lost.g.rotation.y = a + Math.PI; }
    if (d > 50) { lost.x = tx; lost.z = tz; }
    lost.g.position.set(lost.x, Math.max(0, P.y - 1), lost.z);
    const sw = Math.sin(P.t * 12) * .6;
    u.legs.forEach((l, j) => { l.rotation.x = (j % 2 ? sw : -sw); });
  }
}

/* ---------------- 일일 퀘스트 ---------------- */
const QDEF = [
  { k: 'need',  n: '펫 할 일 도와주기',   em: '✅', goal: [5, 8, 12],  rw: 150 },
  { k: 'hatch', n: '알 부화시키기',       em: '🥚', goal: [1, 2, 3],   rw: 200 },
  { k: 'race',  n: '레이스 완주하기',      em: '🏁', goal: [1, 2, 3],   rw: 180 },
  { k: 'ring',  n: '하늘 고리 모으기',     em: '💫', goal: [5, 10, 20], rw: 160 },
  { k: 'walk',  n: '펫과 함께 이동하기(m)', em: '🦮', goal: [500, 1000, 2000], rw: 120 },
  { k: 'gift',  n: '선물 상자 열기',       em: '🎁', goal: [1, 2, 3],   rw: 140 },
  { k: 'lost',  n: '잃어버린 펫 찾아주기', em: '❓', goal: [1, 1, 2],   rw: 220 },
  { k: 'coin',  n: '벅스 동전 줍기',       em: '🪙', goal: [10, 20, 30], rw: 100 }
];
function ensureQuests() {
  const d = new Date().toISOString().slice(0, 10);
  if (S.q && S.q.d === d) return;
  const pool = QDEF.slice().sort(() => Math.random() - .5).slice(0, 3);
  S.q = { d, list: pool.map(q => { const i = ri(0, 2); return { k: q.k, need: q.goal[i], got: 0, rw: Math.round(q.rw * (1 + i * .6)), done: 0 }; }) };
}
function quest(k, v) {
  ensureQuests();
  for (const q of S.q.list) {
    if (q.k !== k || q.done || q.got >= q.need) continue;
    q.got = Math.min(q.need, q.got + v);
    if (q.got >= q.need) { const d = QDEF.find(x => x.k === k); toast('📜 퀘스트 달성: ' + d.em + ' ' + d.n + '! 가방에서 보상을 받아요', 3000); sfx(1200, .15); }
  }
}
function questHtml() {
  ensureQuests();
  let h = '<h3>📜 오늘의 퀘스트</h3>';
  S.q.list.forEach((q, i) => {
    const d = QDEF.find(x => x.k === q.k);
    h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${d.n}</b><small>${fmt(q.got)}/${fmt(q.need)} · 보상 💰 ${q.rw}</small></div>${q.done ? '<button class="dis">완료</button>' : `<button data-q="${i}" class="${q.got >= q.need ? '' : 'dis'}">받기</button>`}</div>`;
  });
  return h;
}
function claimQuest(i) {
  const q = S.q.list[i];
  if (!q || q.done || q.got < q.need) return;
  q.done = 1;
  const b = addBucks(q.rw, true);
  addXp(20);
  jingle();
  toast('📜 퀘스트 보상 💰 +' + b);
  if (S.q.list.every(x => x.done)) { S.inv.grow += 2; toast('🎉 오늘 퀘스트 모두 완료! 🍬 성장 사탕 ×2 보너스', 3200); award(3); }
  saveNow();
}

/* ---------------- 펫 묘기 ---------------- */
function trick(kind) {
  if (!mainPet) return toast('펫을 먼저 꺼내요');
  if (P.ride) return toast('펫에서 내려서 묘기를 시켜요');
  const o = mainPet;
  o.trick = { k: kind, t: 0 };
  sfx(kind === 'spin' ? 700 : kind === 'jump' ? 900 : 500, .1);
  if (mainPet && Math.random() < .5) petXp(mainPet.p, 3);
}
function updateTrick(dt) {
  const o = mainPet;
  if (!o || !o.trick) return;
  const tr = o.trick, u = o.g.userData;
  tr.t += dt;
  if (tr.k === 'spin') o.g.rotation.y += tr.t * 14;
  else if (tr.k === 'jump') u.body.position.y = Math.sin(clamp(tr.t / .7, 0, 1) * Math.PI) * 1.6;
  else if (tr.k === 'sit') { u.body.rotation.x = -.35 * Math.sin(clamp(tr.t / 1.4, 0, 1) * Math.PI); }
  if (tr.t > (tr.k === 'sit' ? 1.4 : .7)) { o.trick = null; u.body.rotation.x = 0; u.body.position.y = 0; }
}

/* ---------------- 미니맵 ---------------- */
const mini = document.createElement('canvas');
mini.width = mini.height = 120;
mini.style.cssText = 'width:120px;height:120px;border-radius:50%;border:3px solid #ffffff88;background:#38bdf8;box-shadow:0 4px 14px #0005';
$('topR').appendChild(mini);
const mx = mini.getContext('2d');
function drawMini() {
  const s = 60 / 260;
  mx.clearRect(0, 0, 120, 120);
  mx.fillStyle = '#38bdf8'; mx.fillRect(0, 0, 120, 120);
  mx.fillStyle = '#86efac';
  mx.beginPath(); mx.arc(60, 60, ISLAND_R * s, 0, 6.28); mx.fill();
  mx.font = '11px sans-serif';
  mx.textAlign = 'center';
  Object.values(PLACES).forEach(p => { mx.fillText(p.em, 60 + p.x * s, 64 + p.z * s); });
  GIFTS.forEach(g => { mx.fillText('🎁', 60 + g.x * s, 64 + g.z * s); });
  if (lost) { mx.fillText(lost.found ? '💬' : '❓', 60 + (lost.found ? lost.from.x : lost.x) * s, 64 + (lost.found ? lost.from.z : lost.z) * s); }
  if (need && need.n.place) { const p = PLACES[need.n.place]; mx.strokeStyle = '#ef4444'; mx.lineWidth = 2; mx.beginPath(); mx.arc(60 + p.x * s, 60 + p.z * s, 7, 0, 6.28); mx.stroke(); }
  mx.save();
  mx.translate(60 + P.x * s, 60 + P.z * s);
  mx.rotate(-P.face + Math.PI);
  mx.fillStyle = '#1e1b4b';
  mx.beginPath(); mx.moveTo(0, -6); mx.lineTo(5, 5); mx.lineTo(-5, 5); mx.fill();
  mx.restore();
}

/* ---------------- HUD · 상황 버튼 ---------------- */
let hudT = 0;
function updateHud(force) {
  hudT -= .016;
  if (!force && hudT > 0) return;
  hudT = .15;
  $('money').textContent = '💰 ' + fmt(S.bucks) + (inFrame ? '  ·  💎 ' + (RBADMIN ? '∞' : fmt(RB)) : '');
  $('lvl').innerHTML = `Lv.${S.lv} ${title()}<small>${mainPet ? PET[mainPet.p.k].em + ' ' + esc(petName(mainPet.p)) + ' · ' + ageName(mainPet.p) + (mainPet.p.age < 5 ? ' (' + (mainPet.p.axp || 0) + '/' + AGE_XP[mainPet.p.age] + ')' : '') : '펫이 없어요 · 🐾 펫 메뉴'}</small><div class="xp"><i style="width:${Math.round(S.xp / (S.lv * 100) * 100)}%"></i></div>`;
  $('cRun').classList.toggle('on', P.run);
}
let ctxKey = '';
function updateCtx() {
  const L = [];
  const at = k => dist2(P.x, P.z, PLACES[k].x, PLACES[k].z) < PLACES[k].r + 3;
  if (at('nursery')) L.push(['nur', '🥚 알 가게 열기', () => openPanel('Shop', 'nursery')]);
  if (at('shop')) L.push(['shop', '🛒 펫 상점 열기', () => openPanel('Shop', 'shop')]);
  if (inPlace('neon')) L.push(['neon', '✨ 네온 펫 만들기', () => { petTab = 'neon'; openPanel('Pets'); }, 'b3']);
  if (!race.on && dist2(P.x, P.z, GATES[0].x, GATES[0].z) < 10) L.push(['race', P.ride ? '🏁 레이스 시작!' : '🏁 펫을 타고 오세요', () => { if (P.ride) startRace(); else mount(); }, 'b2']);
  if (need && (need.n.item === 'food' || need.n.item === 'water') && (S.inv[need.n.item] || 0) > 0) L.push(['give', need.n.item === 'food' ? '🍖 먹이 주기' : '💧 물 주기', () => useInvForNeed(need.n.item), 'b3']);
  const np = npcNear();
  if (np) L.push(['npc' + np.d.n, lost && lost.from === np && lost.found ? '💖 ' + np.d.n + '에게 펫 돌려주기' : '💬 ' + np.d.n + '와(과) 이야기하기', () => talkNpc(np), 'b2']);
  if (need && need.n.k === 'thirsty' && inPlace('fountain')) L.push(['ftn', '⛲ 분수대 물 마시는 중…', () => {}]);
  const k = L.map(x => x[0] + x[1]).join('|');
  if (k === ctxKey) return;
  ctxKey = k;
  const el = $('use');
  el.innerHTML = '';
  el.style.display = L.length ? 'flex' : 'none';
  L.forEach(([id, t, fn, c]) => {
    const b = document.createElement('button');
    b.textContent = t;
    if (c) b.className = c;
    b.onclick = e => { e.stopPropagation(); fn(); ctxKey = ''; };
    el.appendChild(b);
  });
}

/* ---------------- 메시지 (사블록스) ---------------- */
let ready = false;
window.addEventListener('message', e => {
  const d = e.data || {};
  if (inFrame && e.source !== parent) return;
  if (d.type === 'sablox-init') {
    user = d.user || null;
    RB = d.robux | 0;
    RBADMIN = !!(user && user.isAdmin);
    S = merge(d.save);
    if (d.avatar) applyAvatar(d.avatar);
    if (user && user.name) { avatar.remove(nameTag); const t = label(user.name, '#fff', 3); t.position.y = 2.7; avatar.add(t); }
    begin();
  } else if (d.type === 'sablox-avatar') applyAvatar(d.avatar);
  else if (d.type === 'sablox-robux') { RB = d.balance | 0; if (d.admin) RBADMIN = true; if ($('ovRb').classList.contains('on')) renderRb(); }
  else if (d.type === 'sablox-flush') saveNow();
  else if (d.type === 'sablox-respawn') teleport('fountain');
  else if (d.type === 'sablox-spend-result') {
    const p = rbPend[d.reqId];
    if (!p) return;
    clearTimeout(p.t);
    delete rbPend[d.reqId];
    if (!d.ok) return toast(d.error === 'not enough' ? '로벅스가 부족해요' : '결제 실패: ' + d.error);
    RB = d.balance | 0;
    if (d.admin) RBADMIN = true;
    rbApply(p.it);
  } else if (d.type === 'sablox-rank' && d.game === 'petride') {
    const rows = d.rows || [];
    $('rankBody').innerHTML = rows.length ? rows.map((r, i) => `<div class="row"><div class="em">${['🥇', '🥈', '🥉'][i] || (i + 1)}</div><div class="tx"><b>${esc(r.name)}</b><small>전설 ${fmt(r.leg)}마리 · Lv.${fmt(r.lv)}</small></div><div style="font-weight:900">🐾 ${fmt(r.pets)}</div></div>`).join('') : '<p style="text-align:center;opacity:.8">아직 기록이 없어요</p>';
  }
});
function begin() {
  if (ready) return;
  ready = true;
  if (!S.starter) {
    S.starter = 1;
    const { p } = givePet('dog', { ride: 1 });
    S.eq = p.id;
    S.eggs.push({ id: uid(), e: 'cracked', t: Date.now(), need: 30 });
    setTimeout(() => {
      $('hatchCard').innerHTML = `<div class="big">🐶</div><h2>펫 타기 월드에 온 걸 환영해요!</h2>
        <p style="font-size:14px;line-height:1.7">첫 펫 <b>강아지</b>를 선물로 줄게요. 🏇 버튼으로 바로 탈 수 있어요!<br>
        🥚 금간 알도 하나 부화 중이에요 (30초).<br>
        펫이 원하는 걸(왼쪽 위 말풍선) 들어주면 💰 벅스를 벌고 펫이 자라요.<br>
        다 자란 같은 펫 4마리 → ✨ 네온 펫!</p><button class="btn g" id="wOk">시작하기!</button>`;
      $('ovInfo').classList.add('on');
      $('wOk').onclick = () => $('ovInfo').classList.remove('on');
    }, 600);
  }
  refreshPets();
  dailyCheck();
  needT = 10;
  updateHud(true);
  saveNow();
  submitRank();
}

/* ---------------- 입력 ---------------- */
addEventListener('keydown', e => {
  if (e.repeat) return;
  keys[e.code] = 1;
  if (e.code === 'Escape') closeAll();
  if (anyPanel()) return;
  if (e.code === 'Space') { e.preventDefault(); jumpPress(); }
  if (e.code === 'KeyR') { P.ride ? dismount() : mount(); }
  if (e.code === 'KeyT') throwToy();
  if (e.code === 'KeyE') { const b = $('use').querySelector('button'); if (b) b.click(); }
  if (e.code === 'KeyF' && need && need.n.item) useInvForNeed(need.n.item);
  if (e.code === 'KeyP') openPanel('Pets');
  if (e.code === 'KeyM') openPanel('Map');
  if (e.code === 'Digit1') trick('sit');
  if (e.code === 'Digit2') trick('jump');
  if (e.code === 'Digit3') trick('spin');
});
addEventListener('keyup', e => { keys[e.code] = 0; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') P.run = false; });
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && e.clientX < innerWidth * .45 && joy.id < 0) {
    joy.id = e.pointerId; joy.sx = e.clientX; joy.sy = e.clientY; joy.dx = joy.dy = 0;
    const j = $('joy');
    j.style.display = 'block';
    j.style.left = (e.clientX - 65) + 'px';
    j.style.top = (e.clientY - 65) + 'px';
    j.firstElementChild.style.transform = 'translate(0,0)';
  } else if (look.id < 0) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
  try { cv.setPointerCapture(e.pointerId); } catch (x) { /* 무시 */ }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId === joy.id) {
    const dx = e.clientX - joy.sx, dy = e.clientY - joy.sy, l = Math.hypot(dx, dy), m = Math.min(l, 55), k = l > 0 ? m / l : 0;
    joy.dx = dx * k / 55; joy.dy = dy * k / 55;
    $('joy').firstElementChild.style.transform = `translate(${dx * k}px,${dy * k}px)`;
  } else if (e.pointerId === look.id) {
    cam.yaw -= (e.clientX - look.x) * .006;
    cam.pitch = clamp(cam.pitch + (e.clientY - look.y) * .005, -.2, 1.3);
    look.x = e.clientX; look.y = e.clientY;
  }
});
const endPtr = e => {
  if (e.pointerId === joy.id) { joy.id = -1; joy.dx = joy.dy = 0; $('joy').style.display = 'none'; }
  if (e.pointerId === look.id) look.id = -1;
};
cv.addEventListener('pointerup', endPtr);
cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('wheel', e => { cam.dist = clamp(cam.dist + e.deltaY * .01, 5, 24); }, { passive: true });
const hold = (id, fn, holdFn) => {
  const b = $(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (fn) fn(); if (holdFn) holdFn(1); });
  if (holdFn) ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => holdFn(0)));
};
hold('cJump', jumpPress, v => { P.up = v && P.flying ? 1 : 0; });
hold('cUp', () => { if (!P.flying) jumpPress(); }, v => { P.up = v; });
hold('cDown', null, v => { P.down = v; });
hold('cRide', () => { P.ride ? dismount() : mount(); });
hold('cToy', throwToy);
hold('cRun', () => { P.run = !P.run; updateHud(true); });
$('bPets').onclick = () => openPanel('Pets');
$('bEggs').onclick = () => openPanel('Eggs');
$('bBag').onclick = () => openPanel('Bag');
$('bMap').onclick = () => openPanel('Map');
$('bDex').onclick = () => openPanel('Dex');
$('bRank').onclick = () => openPanel('Rank');
$('bRb').onclick = () => openPanel('Rb');

/* ---------------- 메인 루프 ---------------- */
let last = performance.now(), miniT = 0;
function update(dt) {
  if (!ready) return;
  if (!anyPanel()) {
    updatePlayer(dt);
    updatePets(dt);
    updateNeed(dt);
    updateToy(dt);
    updatePickups(dt);
    updateRace(dt);
    updatePay(dt);
    updateGifts(dt);
    updateNpcs(dt);
    updateLost(dt);
    updateTrick(dt);
  }
  updateDay(dt);
  miniT -= dt;
  if (miniT <= 0) { miniT = .25; drawMini(); }
  updateEggHud(dt);
  if ($('ovEggs').classList.contains('on') && Math.random() < dt * 2) renderEggs();
  // 분수 · 구름 · 바다
  jet.scale.y = 2.4 + Math.sin(P.t * 4) * .3;
  clouds.forEach((c, i) => { c.position.x += dt * (1.5 + i * .1); if (c.position.x > 320) c.position.x = -320; });
  sea.position.y = -.6 + Math.sin(P.t * .8) * .08;
  campFire.children.forEach(c => { if (c.material && c.material.type === 'MeshBasicMaterial') c.scale.y = 1.8 + Math.sin(P.t * 14) * .25; });
  // 카메라
  const dist = cam.dist * (P.ride ? 1.25 : 1);
  const tx = P.x, ty = P.y + (P.ride ? 2.6 : 1.7), tz = P.z;
  camera.position.set(tx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * dist, ty + Math.sin(cam.pitch) * dist, tz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * dist);
  if (camera.position.y < -.2) camera.position.y = -.2;
  camera.lookAt(tx, ty, tz);
  sun.position.set(P.x + 60, 120, P.z + 40);
  sun.target.position.set(P.x, 0, P.z);
  sun.target.updateMatrixWorld();
  updateHud();
  updateCtx();
  if (performance.now() - lastSave > 25000) saveNow();
}
function loop(now) {
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
  last = now;
  try { update(dt); } catch (e) { console.error('PETRIDE', e && e.stack || e); }
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
camera.position.set(0, 10, 30);
camera.lookAt(0, 0, 0);
if (inFrame) {
  parent.postMessage({ type: 'sablox-ready' }, '*');
  setTimeout(() => { if (!ready) { S = merge(null); begin(); } }, 4000);
} else {
  try { S = merge(JSON.parse(localStorage.getItem('petride_save') || 'null')); } catch (e) { /* 새 저장 */ }
  begin();
}
requestAnimationFrame(loop);
window.__pr = { S: () => S, P, cam, step: update, mount, dismount, buyEgg, hatch, givePet, refreshPets, teleport, startRace, race, fuseNeon, neonSel: () => neonSel, setNeonSel: a => { neonSel = a; }, usePotion, openPanel, needObj: () => need, newNeed, completeNeed, RINGS, mainPet: () => mainPet, jumpPress, rbApply, RBSHOP };
})();
