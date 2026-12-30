/* =====================================================================
   펫 타기 월드 — FloxLand
   - 알을 부화시켜 펫을 키우고, 탈것·날기 포션으로 함께 달리고 날아요
   - 펫 할 일 · 나이 · 네온/메가 네온 · 레이스 · 하늘 고리 · 액세서리
   - 날씨 · 낚시 · 텃밭 · 요리 · 어질리티 · 깜짝 이벤트
   - 펫 배틀: 속성 · 리그 · 친선 매치 · 배틀 탑 · 야생 펫
   - 마을 생활: 펫 택배 · 마당 꾸미기 · 펫 콘테스트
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
    perk: {}, daily: '', streak: 0, payT: 0, best: 0, starter: 0, q: null, x: {}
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
  if (!s.x || typeof s.x !== 'object' || Array.isArray(s.x)) s.x = {};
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
// 펫마다 새로 만든 재질 · 이름표 그림 · 전용 도형은 지울 때 함께 비워요 (공용 도형은 남겨요)
function petDispose(g) {
  if (!g) return;
  scene.remove(g);
  (g.userData.mats || []).forEach(m => m.dispose());
  g.traverse(o => {
    if (o.isSprite) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
    else if (o.isMesh && o.geometry !== BOX && o.geometry !== SPH && o.geometry !== CYL && o.geometry !== CON && o.geometry !== LIMB) { o.geometry.dispose(); o.material.dispose(); }
  });
}
function refreshPets() {
  if (mainPet) petDispose(mainPet.g);
  if (sidePet) petDispose(sidePet.g);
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
  if (!mainPet.p.ride) return toast('🏇 탈것 포션이 필요해요! 펫 상점이나 💎 루비 상점에서 사서 펫에게 써요');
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
  const AD = window.SBXA && window.SBXA.on ? window.SBXA : null;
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
    sp *= Math.min(1, l) * (AD ? AD.mult() : 1);
    P.x += wx * sp * dt; P.z += wz * sp * dt;
    P.face += angDiff(P.face, Math.atan2(wx, wz)) * Math.min(1, dt * 10);
    P.moving = true;
  } else P.moving = false;
  // 위아래 (날기)
  if (AD && AD.fly && !P.flying) { P.flying = true; P.y = Math.max(P.y, groundY(P.x, P.z) + .5); }
  if (P.flying) {
    const up = (keys.Space || P.up ? 1 : 0) - (keys.KeyC || keys.ControlLeft || P.down ? 1 : 0) + (AD && AD.fly ? AD.vy : 0);
    P.y = clamp(P.y + up * 14 * dt, groundY(P.x, P.z), 140);
    P.vy = 0;
    if (P.y <= groundY(P.x, P.z) + .01 && up <= 0 && !P.moving) P.flying = false;
  } else {
    P.vy -= 26 * dt;
    P.y += P.vy * dt;
    const gy = P.swim ? -.9 : groundY(P.x, P.z);
    if (P.y <= gy) { P.y = gy; P.vy = 0; P.ground = true; } else P.ground = false;
  }
  if (P.y < 3 && !(AD && AD.noclip)) collideSolids(P, P.ride ? 1 : .45);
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
  try { updateRemotePets(dt); } catch (e) { /* 무시 */ }
}

/* ---------------- 다른 사람의 펫 보이기 (멀티플레이) ---------------- */
const RPETS = {};
window.__prd = { S, P, givePet, refreshPets, mount, RPETS, scene, PET };   // 사람 id -> { k, neon, age, rd, g, x, z, y, face, sig }
let rpetSent = '', rpetT = 0;
function sendMyPet() {
  const o = mainPet;
  const ev = o ? { k: 'pet', pk: o.p.k, n: o.p.neon || 0, a: o.p.age || 0, rd: P.ride ? 1 : 0, fl: o.p.fly ? 1 : 0 } : { k: 'pet', pk: '', n: 0, a: 0, rd: 0, fl: 0 };
  const sig = JSON.stringify(ev), now = performance.now();
  if (sig === rpetSent && now - rpetT < 3000) return;
  rpetSent = sig; rpetT = now;
  try { parent.postMessage({ type: 'sablox-mp-event', game: 'petride', ev }, '*'); } catch (e) { /* 무시 */ }
}
setInterval(() => { try { sendMyPet(); } catch (e) { /* 무시 */ } }, 700);
window.addEventListener('message', e => {
  if (e.source !== parent) return;
  const d = e.data || {};
  if (d.type !== 'sablox-mp-event' || !d.ev || d.ev.k !== 'pet' || !d.from) return;
  const ev = d.ev, id = d.from;
  let r = RPETS[id];
  const sig = ev.pk + '|' + ev.n + '|' + Math.min(5, ev.a | 0);
  if (!ev.pk || !PET[ev.pk]) { if (r) { petDispose(r.g); delete RPETS[id]; } return; }
  if (!r || r.sig !== sig) {
    const old = r; if (old) petDispose(old.g);
    const g = buildPet(PET[ev.pk], { neon: ev.n | 0, scale: .58 + Math.min(5, ev.a | 0) * .085 });
    scene.add(g);
    r = RPETS[id] = { g, sig, x: old ? old.x : null, z: old ? old.z : null, y: 0, face: old ? old.face : 0, fly: 0 };
  }
  r.rd = ev.rd ? 1 : 0; r.fly = ev.fl ? 1 : 0; r.seen = performance.now();
});
function updateRemotePets(dt) {
  if (typeof __sbxPeerPos !== 'function') return;
  const ids = window.__sbxPeerIds ? window.__sbxPeerIds() : [];
  for (const id in RPETS) {
    const r = RPETS[id], pos = ids.indexOf(id) >= 0 ? window.__sbxPeerPos(id) : null;
    if (!pos || performance.now() - r.seen > 12000) { petDispose(r.g); delete RPETS[id]; continue; }
    const g = r.g, pu = g.userData, face = pos.ry - Math.PI;
    let tx, tz, ty;
    if (r.rd) { tx = pos.x; tz = pos.z; ty = pos.y - (pu.seat * pu.baseScale - .55); }
    else { tx = pos.x - Math.sin(face) * 3.4; tz = pos.z - Math.cos(face) * 3.4; ty = pos.y; }
    if (r.x == null) { r.x = tx; r.z = tz; r.y = ty; r.face = face; }
    const dd = Math.hypot(tx - r.x, tz - r.z);
    let moving = false;
    if (r.rd || dd > 40) { r.x = tx; r.z = tz; r.face = face; moving = dd > .05; }
    else if (dd > .6) {
      const a = Math.atan2(tx - r.x, tz - r.z), sp = Math.min(dd * 3, 30);
      r.x += Math.sin(a) * sp * dt; r.z += Math.cos(a) * sp * dt;
      r.face += angDiff(r.face, a) * Math.min(1, dt * 8); moving = true;
    } else r.face += angDiff(r.face, face) * Math.min(1, dt * 3);
    r.y += (ty - r.y) * Math.min(1, dt * 8);
    const sw = moving ? Math.sin(P.t * 11) * .7 : 0;
    pu.legs.forEach((l, j) => { l.rotation.x = (j % 2 ? sw : -sw) * (j < 2 ? 1 : -1); });
    pu.wings.forEach((w, j) => { const f = Math.sin(P.t * 2) * .08; w.rotation.z = j ? -f : f; });
    g.position.set(r.x, r.y, r.z); g.rotation.y = r.face + Math.PI;
  }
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
  race.npcs.forEach(n => petDispose(n.g));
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
  race.npcs.forEach(n => petDispose(n.g));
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
        <div style="display:flex;flex-direction:column;gap:4px">${d.rbOnly ? '' : `<button data-egg="${d.id}" class="${S.bucks >= d.price ? '' : 'dis'}">💰 ${fmt(d.price)}</button>`}${d.rb ? `<button class="rb" data-rbk="${d.id === 'royal' ? 'royal' : 'legend'}">♦ ${d.rb}</button>` : ''}</div></div>`;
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
    const hint = { fountain: '💧 목마를 때', nursery: '알 사기', shop: '먹이·포션·장난감', home: '😴 잠 · 🛁 목욕', school: '🏫 학교 할 일', park: '🎾 놀기', camp: '🏕️ 캠핑 · 😴 쉬기', neon: '✨ 네온 펫 만들기', race: '🏁 펫 레이스', sky: '☁️ 하늘 고리 · 성', beach: '🏖️ 바다 · 🛁 씻기 · 🎣 낚시', pond: '🎣 연못 낚시', farm: '🥕 씨앗 심고 수확', agility: '🐕 펫 장애물 달리기', arena: '⚔️ 펫 배틀 · 리그 · 탑', post: '📦 택배 배달 일', stage: '🎀 펫 콘테스트' }[k];
    h += `<div class="row"><div class="em">${p.em}</div><div class="tx"><b>${p.n}</b><small>${hint}</small></div><button data-go="${k}">이동</button></div>`;
  });
  $('mapBody').innerHTML = h;
  $('mapBody').querySelectorAll('[data-go]').forEach(b => { b.onclick = () => teleport(b.dataset.go); });
}
function renderDex() {
  const got = Object.keys(S.dex).length;
  let h = `<p style="text-align:center">${got}/${PETS.length}종 발견</p>`;
  const groups = [['basic', '🥚 기본 알'], ['farm', '🐣 농장 알'], ['safari', '🦁 사파리 알'], ['jungle', '🌴 정글 알'], ['rb', '💎 루비 전용']];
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
  if (!inFrame) { $('rankBody').innerHTML = '<p style="text-align:center;opacity:.8">플록스랜드에서 접속하면 순위를 볼 수 있어요</p>'; return; }
  try { parent.postMessage({ type: 'sablox-rank-request', game: 'petride', name: user && user.name, stats: rankStats() }, '*'); } catch (e) { /* 무시 */ }
}
function renderRb() {
  let h = `<p style="text-align:center;font-size:13px">내 루비 <b>${RBADMIN ? '∞' : '♦ ' + fmt(RB)}</b> · ${inFrame ? '루비로만 살 수 있는 상품' : '플록스랜드에서 접속해야 살 수 있어요'}</p>`;
  let g = '';
  RBSHOP.forEach(it => {
    if (it.g !== g) { g = it.g; h += `<h3>${g}</h3>`; }
    const own = it.k === 'perk' && S.perk[it.id];
    const cnt = it.k === 'inv' ? ' · 보유 ' + (S.inv[it.v] || 0) : it.k === 'pet' ? ' · 보유 ' + S.pets.filter(p => p.k === it.v).length : '';
    h += `<div class="row"><div class="tx"><b>${it.n}</b><small>${it.t}${cnt}</small></div>${own ? '<button class="dis">보유</button>' : `<button class="rb" data-rbk="${it.id}">♦ ${it.rb}</button>`}</div>`;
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
  if (!inFrame) return toast('루비 상품은 플록스랜드에서 접속해야 살 수 있어요');
  if (!RBADMIN && !window.__sbxGrant && RB < it.rb) return toast('루비가 부족해요 (♦ ' + it.rb + ' 필요)');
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
    petDispose(lost.g);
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
const CTX_EXTRA = [];   // 확장 모듈이 상황 버튼을 더해요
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
  CTX_EXTRA.forEach(f => f(L, at));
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

/* ---------------- 메시지 (플록스랜드) ---------------- */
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
  else if (d.type === 'sablox-grant') { window.__sbxGrant = true; try { rbBuy(d.item); } finally { window.__sbxGrant = false; } }
  else if (d.type === 'sablox-spend-result') {
    const p = rbPend[d.reqId];
    if (!p) return;
    clearTimeout(p.t);
    delete rbPend[d.reqId];
    if (!d.ok) return toast(d.error === 'not enough' ? '루비가 부족해요' : '결제 실패: ' + d.error);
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
  if (e.pointerType === 'touch' && (window.FL_LEFT?innerWidth-e.clientX:e.clientX)<innerWidth * .45 && joy.id < 0) {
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
    joy.dx = dx * k / 55; joy.dy = dy * k / 55; if (window.FL_JOY) FL_JOY(joy, 'dx', 'dy');
    $('joy').firstElementChild.style.transform = `translate(${dx * k}px,${dy * k}px)`;
  } else if (e.pointerId === look.id) {
    cam.yaw -= (e.clientX - look.x) * .006*(window.FL_SENS||1);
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
/* =====================================================================
   확장 모듈 공통: 저장 공간(S.x) · 순간 알림(hook) · '📚 더보기' 창
   - 새 기능은 S.x.<이름> 아래에 저장해서 예전 저장 파일도 안전해요
   - 퀘스트가 세는 순간(할 일 · 부화 · 레이스 · 고리 · 이동 · 선물 · 잃어버린 펫 · 동전)에 알려 줘요
   ===================================================================== */
const XH = { ev: [], pet: [], age: [], race: [], neon: [], sell: [], egg: [], tick: [] };
function xfire(name, a, b) {
  (XH[name] || []).forEach(f => { try { f(a, b); } catch (e) { console.error('PRx', name, e); } });
}
function xs(key, def) {
  if (!S.x || typeof S.x !== 'object') S.x = {};
  if (!S.x[key] || typeof S.x[key] !== 'object' || Array.isArray(S.x[key])) S.x[key] = {};
  const o = S.x[key];
  for (const k in def) {
    const d = def[k];
    // 기본값이 null 이면 '비어 있을 수 있는 값'이라 종류를 따지지 않아요
    const bad = d === null ? o[k] === undefined : (o[k] === undefined || o[k] === null || typeof o[k] !== typeof d || Array.isArray(o[k]) !== Array.isArray(d));
    if (bad) o[k] = d && typeof d === 'object' ? JSON.parse(JSON.stringify(d)) : d;
  }
  return o;
}
const xDay = () => new Date().toISOString().slice(0, 10);
function xHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function xRand(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
// 보상: { b: 벅스, x: 경험치, inv: { food: 2 } } — 레벨이 높을수록 벅스가 조금 늘어요
function xScale(b) { return Math.round(b * (1 + Math.min(40, S.lv) * .04)); }
function xGive(r) {
  const out = [];
  if (r.b) { const v = xScale(r.b); S.bucks += v; S.st.earned += v; out.push('💰 ' + fmt(v)); }
  if (r.x) { addXp(r.x); out.push('⭐ ' + r.x); }
  if (r.inv) for (const k in r.inv) { S.inv[k] = (S.inv[k] || 0) + r.inv[k]; out.push(({ food: '🍖', water: '💧', toy: '🎾', grow: '🍬', age: '🧪', ride: '🏇', fly: '🕊️', neonp: '✨' }[k] || '🎁') + r.inv[k]); }
  jingle();
  saveNow();
  return out.join(' · ');
}
function xRw(r) {
  const out = [];
  if (r.b) out.push('💰 ' + fmt(xScale(r.b)));
  if (r.x) out.push('⭐ ' + r.x);
  if (r.inv) for (const k in r.inv) out.push(({ food: '🍖', water: '💧', toy: '🎾', grow: '🍬', age: '🧪', ride: '🏇', fly: '🕊️', neonp: '✨' }[k] || '🎁') + r.inv[k]);
  return out.join(' · ');
}

// ----- 순간 알림 연결 -----
const _xQuest = quest;
quest = function (k, v) { _xQuest(k, v); xfire('ev', k, v); };
const _xGive = givePet;
givePet = function (k, opt) {
  const r = _xGive(k, opt);
  xfire('pet', r.p, r.first);
  return r;
};
const _xPetXp = petXp;
petXp = function (p, v) {
  const a0 = p.age;
  _xPetXp(p, v);
  if (p.age > a0) xfire('age', p);
};
const _xFinish = finishRace;
finishRace = function () {
  const place = race.npcs.filter(n => n.fin && n.fin < race.t).length + 1, t = race.t;
  _xFinish();
  xfire('race', { place, t });
};
const _xFuse = fuseNeon;
fuseNeon = function () {
  const n0 = S.st.neon, m0 = S.st.mega;
  _xFuse();
  if (S.st.neon > n0) xfire('neon', 1);
  if (S.st.mega > m0) xfire('neon', 2);
};
const _xSell = sellPet;
sellPet = function (pid) {
  const n0 = S.pets.length, p = petById(pid), d = p ? PET[p.k] : null;
  _xSell(pid);
  if (S.pets.length < n0 && d) xfire('sell', { p, d });
};
const _xBuyEgg = buyEgg;
buyEgg = function (id, free) {
  const n0 = S.eggs.length;
  _xBuyEgg(id, free);
  if (S.eggs.length > n0) xfire('egg', S.eggs[S.eggs.length - 1]);
};
const _xUpdate = update;
let xTickT = 0;
update = function (dt) {
  _xUpdate(dt);
  xTickT += dt;
  if (xTickT >= 1) { const s = xTickT; xTickT = 0; xfire('tick', s); }
};

// ----- '📚 더보기' 창 -----
const MORE = [];
let moreSub = '';
(function buildMoreUi() {
  const ov = document.createElement('div');
  ov.className = 'ov'; ov.id = 'ovMore';
  ov.innerHTML = '<div class="card"><h2>📚 더보기</h2><div id="moreBody"></div><button class="btn" data-close>닫기</button></div>';
  document.body.appendChild(ov);
  ov.querySelector('[data-close]').onclick = () => closeAll();
  const bar = $('bar'), btn = document.createElement('button');
  btn.id = 'bMore'; btn.textContent = '📚 더보기';
  btn.onclick = () => openMore();
  if (bar) bar.appendChild(btn);
})();
function openMore() { closeAll(); $('ovMore').classList.add('on'); moreRender(); }
function moreRender() {
  const body = $('moreBody');
  if (!body || !$('ovMore').classList.contains('on')) return;
  let h;
  const m = MORE.find(x => x.id === moreSub);
  if (!m) {
    moreSub = '';
    h = '<div class="pgrid">' + MORE.slice().sort((a, b) => (safeBadge(b) ? 1 : 0) - (safeBadge(a) ? 1 : 0)).map(x => `<div class="pc" data-ms="${x.id}"><span class="tag">${x.badge && safeBadge(x) && (typeof optOn !== 'function' || optOn('dots')) ? '🔴' : ''}</span><div class="e">${x.em}</div><b>${x.n}</b>${x.d}</div>`).join('') + '</div>';
  } else {
    h = `<button class="btn" data-ms="" style="margin:0 0 6px">◀ 더보기 목록</button><h3 style="margin:6px 0">${m.em} ${m.n}</h3>` + m.html();
  }
  body.innerHTML = h;
  const q = s => body.querySelectorAll(s);
  q('[data-ms]').forEach(b => { b.onclick = () => { moreSub = b.dataset.ms; moreRender(); }; });
  if (m && m.bind) m.bind(q);
}
function safeBadge(m) { try { return !!m.badge(); } catch (e) { return false; } }
function moreBadgeCount() { return MORE.filter(m => m.badge && safeBadge(m)).length; }
XH.tick.push(() => { const b = $('bMore'); if (b) { const n = moreBadgeCount(); const t = '📚 더보기' + (n ? ' 🔴' + n : ''); if (b.textContent !== t) b.textContent = t; } });

/* =====================================================================
   🏅 도감 보상: 등급별로 모든 펫을 모으거나, 전체 종류 수를 채우면 보상을 받아요
   ===================================================================== */
function dxSpecies() { return PETS.filter(p => p.egg !== 'rb'); }
function dxOwned(k) { return !!S.dex[k]; }
function dxByRar(r) { return dxSpecies().filter(p => p.r === r); }
function dxRarDone(r) { const l = dxByRar(r); return l.length > 0 && l.every(p => dxOwned(p.k)); }
function dxCount() { return dxSpecies().filter(p => dxOwned(p.k)).length; }
function dxData() { return xs('dx', { claim: {} }); }
const DX_RAR_REW = [{ b: 1500 }, { b: 4000 }, { b: 9000, inv: { grow: 2 } }, { b: 25000, inv: { age: 1 } }, { b: 80000, inv: { neonp: 1 } }];
const DX_TOTAL = [
  { n: 10, r: { b: 2000, inv: { food: 5, water: 5 } } },
  { n: 20, r: { b: 8000, inv: { grow: 2 } } },
  { n: 30, r: { b: 30000, inv: { age: 1 } } },
  { n: 0, r: { b: 120000, inv: { neonp: 2, fly: 1 } } }              // n = 0 이면 전체
];
function dxTotalGoal(i) { return DX_TOTAL[i].n || dxSpecies().length; }
function dxReadyRar(r) { return dxRarDone(r) && !dxData().claim['r' + r]; }
function dxReadyTot(i) { return dxCount() >= dxTotalGoal(i) && !dxData().claim['t' + i]; }
function dxAnyReady() { return RAR.some((x, r) => dxReadyRar(r)) || DX_TOTAL.some((x, i) => dxReadyTot(i)); }
function dxClaimRar(r) { if (!dxReadyRar(r)) return false; dxData().claim['r' + r] = 1; toast('🏅 ' + RAR[r].n + ' 등급 도감 완성! ' + xGive(DX_RAR_REW[r]), 3200); return true; }
function dxClaimTot(i) { if (!dxReadyTot(i)) return false; dxData().claim['t' + i] = 1; toast('🏅 도감 ' + dxTotalGoal(i) + '종! ' + xGive(DX_TOTAL[i].r), 3200); return true; }
MORE.push({
  id: 'dx', em: '🏅', n: '도감 보상', d: '등급별 · 전체 수집',
  badge: dxAnyReady,
  html() {
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">모은 펫 ${dxCount()} / ${dxSpecies().length}종 (로열·전설 알 전용 펫 제외)</p><h3>등급별 완성</h3>`;
    RAR.forEach((r, i) => {
      const l = dxByRar(i), got = l.filter(p => dxOwned(p.k)).length, done = dxData().claim['r' + i];
      h += `<div class="row"><div class="tx"><b style="color:${r.c}">${r.n} ${got}/${l.length}</b><small>보상 ${xRw(DX_RAR_REW[i])}</small></div>${dxReadyRar(i) ? `<button data-dxr="${i}">받기</button>` : `<button class="dis">${done ? '받음' : '진행 중'}</button>`}</div>`;
    });
    h += '<h3>전체 수집</h3>';
    DX_TOTAL.forEach((t, i) => {
      const n = dxTotalGoal(i), done = dxData().claim['t' + i];
      h += `<div class="row"><div class="tx"><b>${n}종 모으기 <small>(${Math.min(n, dxCount())}/${n})</small></b><small>보상 ${xRw(t.r)}</small></div>${dxReadyTot(i) ? `<button data-dxt="${i}">받기</button>` : `<button class="dis">${done ? '받음' : '진행 중'}</button>`}</div>`;
    });
    h += '<h3>아직 못 모은 펫</h3><div class="pgrid">' + dxSpecies().filter(p => !dxOwned(p.k)).slice(0, 12).map(p => `<div class="pc" style="opacity:.6"><div class="e">❔</div><b>${p.n}</b>${RAR[p.r].n} · ${(EGGS.find(e => e.pool === p.egg) || { n: '?' }).n}</div>`).join('') + '</div>';
    return h;
  },
  bind(q) {
    q('[data-dxr]').forEach(b => { b.onclick = () => { dxClaimRar(+b.dataset.dxr); moreRender(); }; });
    q('[data-dxt]').forEach(b => { b.onclick = () => { dxClaimTot(+b.dataset.dxt); moreRender(); }; });
  }
});

/* =====================================================================
   🏆 업적: 여러 가지 목표를 이루면 벅스 · 아이템을 받아요
   ===================================================================== */
const ST = () => S.st;
const PR_ACH = [
  { id: 'h10', em: '🥚', n: '부화 초보', d: '알 10개 부화', v: () => ST().hatched, g: 10, r: { b: 1500 } },
  { id: 'h50', em: '🥚', n: '부화 달인', d: '알 50개 부화', v: () => ST().hatched, g: 50, r: { b: 8000, inv: { grow: 2 } } },
  { id: 'h200', em: '🐣', n: '부화 장인', d: '알 200개 부화', v: () => ST().hatched, g: 200, r: { b: 40000, inv: { age: 1 } } },
  { id: 'n50', em: '✅', n: '친절한 주인', d: '펫 할 일 50번', v: () => ST().needs, g: 50, r: { b: 3000 } },
  { id: 'n300', em: '✅', n: '다정한 주인', d: '펫 할 일 300번', v: () => ST().needs, g: 300, r: { b: 15000, inv: { food: 10, water: 10 } } },
  { id: 'n1000', em: '💖', n: '최고의 주인', d: '펫 할 일 1,000번', v: () => ST().needs, g: 1000, r: { b: 60000, inv: { grow: 3 } } },
  { id: 'r5', em: '🏁', n: '레이서', d: '레이스 5번 완주', v: () => ST().races, g: 5, r: { b: 2000 } },
  { id: 'r30', em: '🏁', n: '베테랑 레이서', d: '레이스 30번 완주', v: () => ST().races, g: 30, r: { b: 12000 } },
  { id: 'w3', em: '🥇', n: '우승 맛보기', d: '레이스 3번 우승', v: () => ST().wins, g: 3, r: { b: 4000 } },
  { id: 'w15', em: '🥇', n: '우승 단골', d: '레이스 15번 우승', v: () => ST().wins, g: 15, r: { b: 25000, inv: { ride: 1 } } },
  { id: 'w50', em: '🏆', n: '전설의 챔피언', d: '레이스 50번 우승', v: () => ST().wins, g: 50, r: { b: 100000, inv: { fly: 1 } } },
  { id: 'g30', em: '💫', n: '고리 수집가', d: '하늘 고리 30개', v: () => ST().rings, g: 30, r: { b: 2500 } },
  { id: 'g200', em: '💫', n: '하늘의 곡예사', d: '하늘 고리 200개', v: () => ST().rings, g: 200, r: { b: 20000 } },
  { id: 'g1k', em: '🌠', n: '하늘의 지배자', d: '하늘 고리 1,000개', v: () => ST().rings, g: 1000, r: { b: 90000, inv: { fly: 1 } } },
  { id: 'e1', em: '💰', n: '첫 만 벅스', d: '벅스 1만 모으기(누적)', v: () => ST().earned, g: 1e4, r: { b: 1000 } },
  { id: 'e2', em: '💰', n: '벅스 부자', d: '벅스 10만 모으기(누적)', v: () => ST().earned, g: 1e5, r: { b: 8000 } },
  { id: 'e3', em: '💰', n: '벅스 갑부', d: '벅스 100만 모으기(누적)', v: () => ST().earned, g: 1e6, r: { b: 60000 } },
  { id: 'ne1', em: '✨', n: '첫 네온', d: '네온 펫 1마리 만들기', v: () => ST().neon, g: 1, r: { b: 8000 } },
  { id: 'ne5', em: '✨', n: '네온 연구가', d: '네온 펫 5마리 만들기', v: () => ST().neon, g: 5, r: { b: 40000, inv: { neonp: 1 } } },
  { id: 'me1', em: '🌈', n: '메가 네온', d: '메가 네온 펫 1마리', v: () => ST().mega, g: 1, r: { b: 100000, inv: { age: 2 } } },
  { id: 'wk1', em: '🦮', n: '산책 시작', d: '펫과 10km 이동', v: () => ST().walked, g: 1e4, r: { b: 3000 } },
  { id: 'wk2', em: '🦮', n: '장거리 산책', d: '펫과 100km 이동', v: () => ST().walked, g: 1e5, r: { b: 25000 } },
  { id: 'lv10', em: '⭐', n: '레벨 10', d: '레벨 10 달성', v: () => S.lv, g: 10, r: { b: 5000 } },
  { id: 'lv25', em: '⭐', n: '레벨 25', d: '레벨 25 달성', v: () => S.lv, g: 25, r: { b: 30000, inv: { grow: 3 } } },
  { id: 'lv50', em: '🌟', n: '레벨 50', d: '레벨 50 달성', v: () => S.lv, g: 50, r: { b: 150000, inv: { age: 2 } } },
  { id: 'p10', em: '🐾', n: '펫 가족', d: '펫 10마리 보유', v: () => S.pets.length, g: 10, r: { b: 4000 } },
  { id: 'p30', em: '🐾', n: '펫 동물원', d: '펫 30마리 보유', v: () => S.pets.length, g: 30, r: { b: 30000 } },
  { id: 'lg1', em: '👑', n: '전설의 주인', d: '전설 펫 1마리 보유', v: () => S.pets.filter(p => PET[p.k].r === 4).length, g: 1, r: { b: 20000 } },
  { id: 'lg5', em: '👑', n: '전설 수집가', d: '전설 펫 5마리 보유', v: () => S.pets.filter(p => PET[p.k].r === 4).length, g: 5, r: { b: 150000, inv: { neonp: 2 } } },
  { id: 'rf', em: '🏇', n: '하늘을 나는 탈것', d: '타고 나는 펫 1마리 (탈것 + 날기)', v: () => S.pets.filter(p => p.ride && p.fly).length, g: 1, r: { b: 6000 } }
];
function achData() { return xs('ach', { claim: {} }); }
function achDone(a) { return a.v() >= a.g; }
function achReady(a) { return achDone(a) && !achData().claim[a.id]; }
function achAnyReady() { return PR_ACH.some(achReady); }
function achClaim(id) {
  const a = PR_ACH.find(x => x.id === id);
  if (!a || !achReady(a)) return false;
  achData().claim[id] = 1;
  banner('🏆 ' + a.n, '#fde047', 2400);
  toast(a.em + ' 업적 보상! ' + xGive(a.r), 3000);
  return true;
}
function achClaimAll() { let n = 0; PR_ACH.forEach(a => { if (achClaim(a.id)) n++; }); return n; }
function achCount() { return PR_ACH.filter(a => achData().claim[a.id]).length; }
MORE.push({
  id: 'ach', em: '🏆', n: '업적', d: '목표 달성 보상',
  badge: achAnyReady,
  html() {
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">보상 받은 업적 ${achCount()} / ${PR_ACH.length}</p><button class="btn p" data-ach-all="1" style="margin-top:0" ${achAnyReady() ? '' : 'style="opacity:.5"'}>🎁 받을 보상 모두 받기</button>`;
    PR_ACH.slice().sort((a, b) => (achReady(b) ? 1 : 0) - (achReady(a) ? 1 : 0) || (achData().claim[a.id] ? 1 : 0) - (achData().claim[b.id] ? 1 : 0)).forEach(a => {
      const got = achData().claim[a.id];
      h += `<div class="row" style="opacity:${got ? .55 : 1}"><div class="em">${got ? '✅' : a.em}</div><div class="tx"><b>${a.n}</b><small>${a.d} · ${fmt(Math.min(a.g, a.v()))}/${fmt(a.g)}<br>보상 ${xRw(a.r)}</small></div>${achReady(a) ? `<button data-ach="${a.id}">받기</button>` : ''}</div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-ach]').forEach(b => { b.onclick = () => { achClaim(b.dataset.ach); moreRender(); }; });
    q('[data-ach-all]').forEach(b => { b.onclick = () => { achClaimAll(); moreRender(); }; });
  }
});

/* =====================================================================
   📅 주간 도전: 매주 월요일에 바뀌는 5가지 목표 (주 번호로 정해서 모두가 같아요)
   ===================================================================== */
function wkId() {
  const d = new Date(), t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return Math.floor((t / 864e5 + 3) / 7);          // 월요일 시작 주 번호
}
function wkDaysLeft() {
  const d = new Date(), dow = (d.getUTCDay() + 6) % 7;   // 월=0 … 일=6
  return 7 - dow;
}
const WK_POOL = [
  { k: 'hatch', n: '알 부화시키기', em: '🥚', ev: 'hatch', goal: [6, 10, 16], rw: { b: 2500, x: 60 } },
  { k: 'need', n: '펫 할 일 해주기', em: '✅', ev: 'need', goal: [30, 50, 80], rw: { b: 3000, x: 70 } },
  { k: 'race', n: '레이스 완주', em: '🏁', ev: 'race', goal: [6, 10, 15], rw: { b: 3500, x: 80 } },
  { k: 'win', n: '레이스 1등', em: '🥇', ev: 'win', goal: [2, 4, 6], rw: { b: 5000, x: 100, inv: { grow: 1 } } },
  { k: 'ring', n: '하늘 고리 모으기', em: '💫', ev: 'ring', goal: [60, 100, 160], rw: { b: 3000, x: 70 } },
  { k: 'walk', n: '펫과 함께 이동(m)', em: '🦮', ev: 'walk', goal: [4000, 7000, 10000], rw: { b: 2800, x: 60 } },
  { k: 'age', n: '펫 성장시키기', em: '🌱', ev: 'age', goal: [3, 5, 8], rw: { b: 3500, x: 80, inv: { grow: 1 } } },
  { k: 'gift', n: '선물 상자 열기', em: '🎁', ev: 'gift', goal: [4, 7, 10], rw: { b: 2600, x: 60 } },
  { k: 'coin', n: '벅스 동전 줍기', em: '🪙', ev: 'coin', goal: [60, 100, 150], rw: { b: 2400, x: 50 } },
  { k: 'neon', n: '네온 펫 만들기', em: '✨', ev: 'neon', goal: [1, 1, 2], rw: { b: 9000, x: 150, inv: { age: 1 } } }
];
function wkData() {
  const d = xs('wk', { id: 0, list: [], bonus: 0 });
  const id = wkId();
  if (d.id !== id) {
    const rnd = xRand(id * 7919 + 13);
    const pool = WK_POOL.slice();
    const list = [];
    while (list.length < 5 && pool.length) {
      const i = Math.floor(rnd() * pool.length), q = pool.splice(i, 1)[0];
      const t = Math.floor(rnd() * 3);                                       // 쉬움 · 보통 · 어려움
      list.push({ k: q.k, need: q.goal[t], got: 0, done: 0, mul: 1 + t * .5 });
    }
    d.id = id; d.list = list; d.bonus = 0;
  }
  return d;
}
function wkDef(k) { return WK_POOL.find(q => q.k === k); }
function wkAdd(ev, n) {
  const d = wkData();
  d.list.forEach(q => {
    const def = wkDef(q.k);
    if (!def || def.ev !== ev || q.done) return;
    const was = q.got;
    q.got = Math.min(q.need, q.got + n);
    if (was < q.need && q.got >= q.need) toast('📅 주간 도전 달성: ' + def.em + ' ' + def.n + '!', 2600);
  });
}
function wkReward(q) {
  const r = wkDef(q.k).rw, m = q.mul, o = {};
  if (r.b) o.b = Math.round(r.b * m);
  if (r.x) o.x = Math.round(r.x * m);
  if (r.inv) o.inv = r.inv;
  return o;
}
function wkReady(q) { return !q.done && q.got >= q.need; }
function wkClaim(i) {
  const d = wkData(), q = d.list[i];
  if (!q || !wkReady(q)) return false;
  q.done = 1;
  toast('📅 ' + wkDef(q.k).em + ' 주간 보상! ' + xGive(wkReward(q)), 3000);
  return true;
}
const WK_BONUS = { b: 20000, x: 300, inv: { age: 1, grow: 2 } };
function wkBonusReady() { const d = wkData(); return !d.bonus && d.list.length > 0 && d.list.every(q => q.done); }
function wkBonusClaim() {
  if (!wkBonusReady()) return false;
  wkData().bonus = 1;
  banner('📅 주간 도전 완료!', '#fde047', 2800);
  toast('🎉 이번 주 모두 완료! ' + xGive(WK_BONUS), 3600);
  award(5);
  return true;
}
function wkAnyReady() { const d = wkData(); return d.list.some(wkReady) || wkBonusReady(); }
// 순간 알림 → 주간 도전 집계
XH.ev.push((k, v) => {
  const map = { need: 'need', hatch: 'hatch', race: 'race', ring: 'ring', walk: 'walk', gift: 'gift', coin: 'coin' };
  if (map[k]) wkAdd(map[k], v);
});
XH.race.push(r => { if (r.place === 1) wkAdd('win', 1); });
XH.age.push(() => wkAdd('age', 1));
XH.neon.push(() => wkAdd('neon', 1));
MORE.push({
  id: 'wk', em: '📅', n: '주간 도전', d: '매주 월요일 새 목표',
  badge: wkAnyReady,
  html() {
    const d = wkData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">새 목표까지 ${wkDaysLeft()}일 남음 · 모두 끝내면 큰 보너스!</p>`;
    d.list.forEach((q, i) => {
      const def = wkDef(q.k), lv = ['쉬움', '보통', '어려움'][Math.round((q.mul - 1) / .5)];
      h += `<div class="row"><div class="em">${def.em}</div><div class="tx"><b>${def.n} <small>(${lv})</small></b><small>${fmt(q.got)}/${fmt(q.need)} · 보상 ${xRw(wkReward(q))}</small><div class="xp"><i style="width:${Math.min(100, q.got / q.need * 100)}%"></i></div></div>${q.done ? '<button class="dis">완료</button>' : `<button data-wk="${i}" class="${wkReady(q) ? '' : 'dis'}">받기</button>`}</div>`;
    });
    h += `<button class="btn ${wkBonusReady() ? 'p' : ''}" data-wkb="1">${d.bonus ? '✅ 주간 보너스 받음' : '🎁 주간 보너스 · ' + xRw(WK_BONUS)}</button>`;
    return h;
  },
  bind(q) {
    q('[data-wk]').forEach(b => { b.onclick = () => { wkClaim(+b.dataset.wk); moreRender(); }; });
    q('[data-wkb]').forEach(b => { b.onclick = () => { wkBonusClaim(); moreRender(); }; });
  }
});

/* =====================================================================
   🧭 펫 탐험: 메인 펫이 아닌 펫을 탐험대에 보내면 시간이 지난 뒤 보물을 가져와요
   - 게임을 꺼도 시간은 계속 흘러요 (저장된 시작 시각으로 계산)
   ===================================================================== */
const EXP_ZONES = [
  { id: 'meadow', n: '푸른 들판', em: '🌾', sec: 180, base: 400, lv: 1, inv: ['food', 'water'], t: '가까워서 금방 돌아와요' },
  { id: 'forest', n: '속삭이는 숲', em: '🌲', sec: 420, base: 1100, lv: 5, inv: ['food', 'toy'], t: '숲 열매와 장난감을 찾아요' },
  { id: 'cave', n: '반짝 동굴', em: '💎', sec: 900, base: 2800, lv: 10, inv: ['grow'], t: '성장 사탕이 나올 수 있어요' },
  { id: 'reef', n: '산호 바다', em: '🐚', sec: 1500, base: 5200, lv: 18, inv: ['grow', 'water'], t: '조개 속에 보물이 있어요' },
  { id: 'cloud', n: '구름 위 신전', em: '☁️', sec: 2400, base: 9500, lv: 28, inv: ['age', 'grow'], t: '아주 먼 곳 · 귀한 포션이 나와요' }
];
const EXP_RAR_MUL = [1, 1.35, 1.9, 2.8, 4.2];          // 보내는 펫의 등급에 따라 보물이 커져요
function expData() { return xs('exp', { list: [], done: 0, best: 0 }); }
function expSlots() { return 1 + (S.lv >= 15 ? 1 : 0) + (S.lv >= 30 ? 1 : 0) + (S.perk.slots ? 1 : 0); }
function expZone(id) { return EXP_ZONES.find(z => z.id === id); }
function expPower(p) {
  const d = PET[p.k];
  return EXP_RAR_MUL[d.r] * (1 + p.age * .12) * (p.neon === 2 ? 2.2 : p.neon ? 1.5 : 1) * (p.ride ? 1.1 : 1) * (p.fly ? 1.15 : 1);
}
function expBusy(pid) { return expData().list.some(e => e.pid === pid); }
function expLeft(e) { return Math.max(0, e.sec - (Date.now() - e.t) / 1000); }
function expCanSend(p) { return !!p && !expBusy(p.id) && !(mainPet && mainPet.p.id === p.id) && p.id !== S.eq2; }
function expSend(pid, zid) {
  const d = expData(), p = petById(pid), z = expZone(zid);
  if (!p || !z) return false;
  if (S.lv < z.lv) { toast('레벨 ' + z.lv + '부터 갈 수 있어요'); return false; }
  if (d.list.length >= expSlots()) { toast('탐험대가 가득 찼어요 (' + expSlots() + '팀)'); return false; }
  if (!expCanSend(p)) { toast('이 펫은 지금 보낼 수 없어요 (꺼내 둔 펫 · 탐험 중인 펫)'); return false; }
  d.list.push({ pid, z: zid, t: Date.now(), sec: Math.round(z.sec * (RBADMIN ? .02 : 1)) });
  toast(z.em + ' ' + petName(p) + '이(가) ' + z.n + '로 떠났어요!', 2600);
  sfx(700, .12);
  saveNow();
  return true;
}
function expReward(e) {
  const p = petById(e.pid), z = expZone(e.z);
  const pw = p ? expPower(p) : 1;
  const rnd = xRand(xHash(e.pid + ':' + e.t));
  const r = { b: Math.round(z.base * pw * (.8 + rnd() * .5)), x: Math.round(z.sec / 12), inv: {} };
  z.inv.forEach(k => { if (rnd() < .55) r.inv[k] = (r.inv[k] || 0) + 1 + (rnd() < .25 ? 1 : 0); });
  if (z.id === 'cloud' && rnd() < .08 * pw) r.inv.neonp = 1;
  if (!Object.keys(r.inv).length) delete r.inv;
  return r;
}
function expCollect(i) {
  const d = expData(), e = d.list[i];
  if (!e || expLeft(e) > 0) return false;
  const r = expReward(e), p = petById(e.pid);
  d.list.splice(i, 1);
  d.done++;
  if (p) petXp(p, 40 + Math.round(e.sec / 30));
  if (r.b > d.best) d.best = r.b;
  toast('🧭 탐험 성공! ' + xGive(r), 3200);
  xfire('ev', 'expedition', 1);
  return true;
}
function expCollectAll() { const d = expData(); let n = 0; for (let i = d.list.length - 1; i >= 0; i--) if (expCollect(i)) n++; return n; }
function expReadyCount() { return expData().list.filter(e => expLeft(e) <= 0).length; }
// 팔거나 합쳐서 사라진 펫이 탐험 중이면 대원 목록에서 지워 줘요
function expClean() {
  const d = expData(), n = d.list.length;
  d.list = d.list.filter(e => petById(e.pid));
  return n - d.list.length;
}
XH.sell.push(expClean);
XH.neon.push(expClean);
let expPick = '';
MORE.push({
  id: 'exp', em: '🧭', n: '펫 탐험', d: '보내 놓으면 보물을 가져와요',
  badge: () => expReadyCount() > 0,
  html() {
    const d = expData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">탐험대 ${d.list.length}/${expSlots()}팀 · 성공 ${d.done}번 · 최고 보물 💰 ${fmt(d.best)}</p>`;
    d.list.forEach((e, i) => {
      const p = petById(e.pid), z = expZone(e.z), l = expLeft(e);
      h += `<div class="row"><div class="em">${z.em}</div><div class="tx"><b>${p ? PET[p.k].em + ' ' + esc(petName(p)) : '?'} → ${z.n}</b><small>${l > 0 ? Math.ceil(l / 60) + '분 남음' : '<b style="color:#86efac">돌아왔어요!</b>'}</small></div><button data-ec="${i}" class="${l > 0 ? 'dis' : ''}">받기</button></div>`;
    });
    if (d.list.length > 1 && expReadyCount() > 1) h += '<button class="btn p" data-eall="1">🎁 모두 받기</button>';
    h += '<h3>🗺️ 보낼 곳 고르기</h3>';
    EXP_ZONES.forEach(z => {
      h += `<div class="row" style="${expPick === z.id ? 'outline:2px solid #f472b6' : ''}"><div class="em">${z.em}</div><div class="tx"><b>${z.n}</b><small>${Math.round(z.sec / 60)}분 · Lv.${z.lv}+ · ${z.t}</small></div><button data-ez="${z.id}" class="${S.lv >= z.lv ? 'eq' : 'dis'}">${expPick === z.id ? '선택됨' : '선택'}</button></div>`;
    });
    if (expPick) {
      const ps = S.pets.filter(expCanSend).sort((a, b) => expPower(b) - expPower(a)).slice(0, 12);
      h += '<h3>보낼 펫 (보물이 클수록 위에)</h3>' + (ps.length ? '<div class="pgrid">' + ps.map(p => `<div class="pc" data-ep="${p.id}"><div class="e">${PET[p.k].em}</div><b>${esc(petName(p))}</b>${ageName(p)} · 💰 약 ${fmt(expZone(expPick).base * expPower(p))}</div>`).join('') + '</div>' : '<p style="text-align:center;opacity:.8">보낼 수 있는 펫이 없어요. 펫을 더 모아요!</p>');
    }
    return h;
  },
  bind(q) {
    q('[data-ec]').forEach(b => { b.onclick = () => { expCollect(+b.dataset.ec); moreRender(); }; });
    q('[data-eall]').forEach(b => { b.onclick = () => { expCollectAll(); moreRender(); }; });
    q('[data-ez]').forEach(b => { b.onclick = () => { expPick = expPick === b.dataset.ez ? '' : b.dataset.ez; moreRender(); }; });
    q('[data-ep]').forEach(b => { b.onclick = () => { if (expSend(b.dataset.ep, expPick)) expPick = ''; moreRender(); }; });
  }
});

/* =====================================================================
   🌟 재능: 레벨을 올리면 재능 점수를 받아서 여섯 가지 능력을 키워요
   - 점수는 (레벨 - 1) + 보상 받은 업적 5개마다 1점
   - 다시 나누고 싶으면 벅스를 내고 초기화할 수 있어요
   ===================================================================== */
const TAL = [
  { id: 'money', em: '💰', n: '벅스 사냥꾼', d: '벅스를 벌 때 +4%', per: .04, max: 8 },
  { id: 'wise', em: '🧠', n: '영리한 조련사', d: '펫 경험치 +5%', per: .05, max: 8 },
  { id: 'dash', em: '🏇', n: '질주 본능', d: '탈것 속도 +2%', per: .02, max: 8 },
  { id: 'hatch', em: '🥚', n: '따뜻한 품', d: '알 부화 시간 -4%', per: .04, max: 6 },
  { id: 'lucky', em: '🍀', n: '행운의 손길', d: '할 일을 끝내면 6% 확률로 먹이 +1', per: .06, max: 6 },
  { id: 'trade', em: '🤝', n: '장사 수완', d: '펫을 팔 때 +5%', per: .05, max: 6 }
];
function talData() { return xs('tal', { lv: {}, resets: 0 }); }
function talLv(id) { return talData().lv[id] || 0; }
function talMul(id) { const t = TAL.find(x => x.id === id); return t ? talLv(id) * t.per : 0; }
function talTotal() { return Math.max(0, S.lv - 1) + Math.floor(achCount() / 5); }
function talUsed() { let n = 0; TAL.forEach(t => { n += talLv(t.id); }); return n; }
function talFree() { return Math.max(0, talTotal() - talUsed()); }
function talUp(id) {
  const t = TAL.find(x => x.id === id);
  if (!t || talLv(id) >= t.max) return false;
  if (talFree() <= 0) { toast('재능 점수가 없어요 · 레벨을 올려요'); return false; }
  talData().lv[id] = talLv(id) + 1;
  sfx(900, .1);
  saveNow();
  return true;
}
const TAL_RESET_COST = () => 2000 + S.lv * 150;
function talReset() {
  if (!talUsed()) return false;
  const c = TAL_RESET_COST();
  if (S.bucks < c) { toast('💰 초기화에는 ' + fmt(c) + ' 벅스가 필요해요'); return false; }
  S.bucks -= c;
  const d = talData();
  d.lv = {}; d.resets++;
  toast('🔄 재능을 모두 되돌렸어요', 2400);
  saveNow();
  return true;
}
// 능력 적용
const _tAddBucks = addBucks;
addBucks = function (n, vipOk) { return _tAddBucks(n > 0 ? n * (1 + talMul('money')) : n, vipOk); };
const _tPetXp = petXp;
petXp = function (p, v) { _tPetXp(p, Math.round(v * (1 + talMul('wise')))); };
const _tRide = rideSpeed;
rideSpeed = function () { return _tRide() * (1 + talMul('dash')); };
const _tBuyEgg = buyEgg;
buyEgg = function (id, free) {
  const n0 = S.eggs.length;
  _tBuyEgg(id, free);
  if (S.eggs.length > n0) { const e = S.eggs[S.eggs.length - 1]; e.need = Math.max(5, e.need * (1 - talMul('hatch'))); }
};
const _tComplete = completeNeed;
completeNeed = function () {
  _tComplete();
  if (Math.random() < talMul('lucky')) { S.inv.food++; toast('🍀 행운! 먹이를 하나 주웠어요', 1800); }
};
const _tSell = sellPet;
sellPet = function (pid) {
  const p = petById(pid), n0 = S.pets.length, v = p ? sellPrice(p) : 0;
  _tSell(pid);
  if (S.pets.length < n0 && talMul('trade') > 0) { const e = Math.round(v * talMul('trade')); S.bucks += e; toast('🤝 장사 수완 +💰 ' + fmt(e), 2000); }
};
MORE.push({
  id: 'tal', em: '🌟', n: '재능', d: '점수를 나눠 능력 키우기',
  badge: () => talFree() > 0,
  html() {
    let h = `<p style="text-align:center;font-size:14px"><b>남은 점수 ${talFree()}</b> <small style="opacity:.8">(전체 ${talTotal()} · 레벨 + 업적)</small></p>`;
    TAL.forEach(t => {
      const lv = talLv(t.id);
      h += `<div class="row"><div class="em">${t.em}</div><div class="tx"><b>${t.n} <small>${lv}/${t.max}</small></b><small>${t.d}${lv ? ' · 지금 ' + Math.round(talMul(t.id) * 100) + '%' : ''}</small><div class="xp"><i style="width:${lv / t.max * 100}%"></i></div></div><button data-tu="${t.id}" class="${lv >= t.max || talFree() <= 0 ? 'dis' : ''}">＋</button></div>`;
    });
    h += `<button class="btn" data-tr="1" ${talUsed() ? '' : 'style="opacity:.5"'}>🔄 다시 나누기 (💰 ${fmt(TAL_RESET_COST())})</button>`;
    return h;
  },
  bind(q) {
    q('[data-tu]').forEach(b => { b.onclick = () => { talUp(b.dataset.tu); moreRender(); }; });
    q('[data-tr]').forEach(b => { b.onclick = () => { talReset(); moreRender(); }; });
  }
});

/* =====================================================================
   🧩 펫 퀴즈: 하루 3문제, 맞히면 벅스 · 정답이 틀리면 설명을 알려 줘요
   - 질문은 날짜로 정해져서 하루에 한 번만 풀 수 있어요
   ===================================================================== */
const QZ = [
  { q: '알을 가장 빨리 부화시키는 방법은?', a: ['부화기에 넣어 두고 기다린다', '알을 던진다', '펫을 판다', '장난감을 산다'], c: 0, e: '알은 게임을 꺼도 계속 부화해요. 시간이 지나면 열 수 있어요.' },
  { q: '다 자란 같은 펫 몇 마리를 합치면 네온 펫이 될까요?', a: ['2마리', '3마리', '4마리', '10마리'], c: 2, e: '같은 종류 · 같은 등급의 다 자란 펫 4마리가 필요해요.' },
  { q: '네온 동굴은 어디에서 합칠 수 있을까요?', a: ['놀이터', '네온 동굴', '해변', '학교'], c: 1, e: '네온 동굴에서 4마리를 골라 합쳐요.' },
  { q: '펫이 "목말라요" 라고 할 때 갈 수 있는 곳은?', a: ['분수대', '캠핑장', '학교', '레이스 트랙'], c: 0, e: '분수대에서 잠깐 머물거나 물병을 주면 돼요.' },
  { q: '탈것 포션을 쓰면 어떻게 될까요?', a: ['펫이 사라진다', '그 펫을 탈 수 있다', '펫이 커진다', '벅스가 늘어난다'], c: 1, e: '포션을 쓴 펫 1마리를 영구적으로 탈 수 있어요.' },
  { q: '하늘을 날려면 무엇이 필요할까요?', a: ['날기 포션', '성장 사탕', '장난감', '먹이'], c: 0, e: '날기 포션을 쓴 펫을 타면 하늘을 날 수 있어요.' },
  { q: '다음 중 가장 높은 등급은?', a: ['일반', '희귀', '전설', '고급'], c: 2, e: '일반 < 고급 < 희귀 < 영웅 < 전설 순서예요.' },
  { q: '펫을 오래 함께 키우면 무엇이 오를까요?', a: ['나이 단계', '키보드 속도', '날씨', '밤낮'], c: 0, e: '할 일을 도우면 펫 경험치가 쌓여 아기 → 다 자람으로 커져요.' },
  { q: '레이스에서 꼭 필요한 것은?', a: ['탈 수 있는 펫', '네온 펫', '날개', '알'], c: 0, e: '탈것 포션을 쓴 펫을 타야 레이스를 달릴 수 있어요.' },
  { q: '"하늘 섬"에는 무엇을 타고 갈 수 있을까요?', a: ['날 수 있는 펫', '아무 펫', '알', '공'], c: 0, e: '날기 포션 펫을 타고 높이 올라가요. 순간 이동도 쓸 수 있어요.' },
  { q: '마지막 한 마리 펫은…?', a: ['팔 수 없다', '비싸게 팔린다', '알이 된다', '도망간다'], c: 0, e: '펫이 하나도 없으면 안 되기 때문에 마지막 펫은 팔 수 없어요.' },
  { q: '출석 보상이 가장 커지는 연속 출석일은?', a: ['3일', '5일', '7일', '30일'], c: 2, e: '연속 7일이 최대예요. 하루를 빼먹으면 다시 1일부터!' },
  { q: '"놀고 싶어요" 를 해결하는 방법이 아닌 것은?', a: ['놀이터 가기', '공 장난감 던지기', '캠핑장에서 잠자기', '둘 다 맞다'], c: 2, e: '잠자기는 "졸려요"를 해결해요.' },
  { q: '펫을 팔면 무엇을 얻을까요?', a: ['벅스', '알', '포션', '레벨'], c: 0, e: '등급 · 나이 · 네온 · 탈것 · 날기에 따라 값이 달라져요.' },
  { q: '알 부화 칸은 기본으로 몇 칸일까요?', a: ['1칸', '2칸', '3칸', '10칸'], c: 2, e: '기본 3칸이고 특별 혜택으로 3칸이 더 늘어나요.' },
  { q: '메가 네온 펫은 어떻게 만들까요?', a: ['네온 펫 4마리를 합친다', '일반 펫 4마리를 합친다', '알을 4개 깬다', '레벨 50 달성'], c: 0, e: '같은 네온 펫 4마리를 한 번 더 합치면 메가 네온!' },
  { q: '펫 탐험에서 보낼 수 없는 펫은?', a: ['지금 꺼내 둔 펫', '쉬고 있는 펫', '레어 펫', '어린 펫'], c: 0, e: '꺼내서 함께 다니는 펫은 보낼 수 없어요.' },
  { q: '주간 도전은 언제 바뀔까요?', a: ['매일', '매주 월요일', '매달 1일', '바뀌지 않는다'], c: 1, e: '월요일마다 새로운 다섯 가지 목표가 나와요.' },
  { q: '"산책하고 싶어요" 를 해결하려면?', a: ['펫과 150m 걷기', '물 주기', '학교 가기', '해변 가기'], c: 0, e: '펫과 함께 150m 걸어요.' },
  { q: '낮 · 밤 중 반짝이는 가로등이 켜지는 때는?', a: ['밤', '낮', '아침', '하루 종일'], c: 0, e: '밤이 되면 마을 가로등이 켜져요.' },
  { q: '도감에 처음 등록되는 순간에 나오는 표시는?', a: ['🆕', '💀', '🎵', '🔒'], c: 0, e: '부화할 때 "도감에 새로 등록!" 이라고 알려 줘요.' },
  { q: '펫에게 물을 주려면 무엇이 필요할까요?', a: ['물병', '먹이', '공', '알'], c: 0, e: '상점에서 물병을 사 두면 편해요.' },
  { q: '성장 사탕을 먹으면?', a: ['펫 경험치 +100', '벅스 +100', '레벨업', '알 부화'], c: 0, e: '아기 펫을 빨리 키울 때 좋아요.' },
  { q: '레이스는 몇 바퀴를 달릴까요?', a: ['1바퀴', '2~3바퀴', '10바퀴', '바퀴가 없다'], c: 1, e: '여러 바퀴를 돌아 결승선을 통과하면 돼요.' },
  { q: '재능 점수는 무엇으로 받을까요?', a: ['레벨업', '장난감', '알 구매', '산책'], c: 0, e: '레벨을 올릴수록 점수가 많아져요.' }
];
function qzData() { return xs('qz', { d: '', ids: [], done: [], right: 0, total: 0, streak: 0, best: 0 }); }
function qzToday() {
  const d = qzData(), day = xDay();
  if (d.d !== day) {
    const rnd = xRand(xHash(day + 'qz'));
    const pool = QZ.map((x, i) => i);
    const ids = [];
    while (ids.length < 3) ids.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    d.d = day; d.ids = ids; d.done = [0, 0, 0];
  }
  return d;
}
const QZ_RW = { b: 600, x: 20 };
function qzAnswer(i, a) {
  const d = qzToday();
  if (d.done[i]) return null;
  const q = QZ[d.ids[i]], ok = a === q.c;
  d.done[i] = ok ? 1 : 2;
  d.total++;
  if (ok) {
    d.right++; d.streak++;
    if (d.streak > d.best) d.best = d.streak;
    toast('🧩 정답! ' + xGive(QZ_RW), 2600);
  } else { d.streak = 0; sfx(200, .2); saveNow(); }
  return { ok, e: q.e };
}
const QZ_ALL = { b: 2500, x: 60, inv: { grow: 1 } };
function qzAllReady() { const d = qzToday(); return d.done.every(x => x === 1) && !d.all; }
function qzAllClaim() { if (!qzAllReady()) return false; qzToday().all = 1; toast('🧩 세 문제 모두 정답! ' + xGive(QZ_ALL), 3200); return true; }
function qzPending() { return qzToday().done.some(x => x === 0) || qzAllReady(); }
let qzMsg = '';
MORE.push({
  id: 'qz', em: '🧩', n: '펫 퀴즈', d: '하루 3문제',
  badge: qzPending,
  html() {
    const d = qzToday();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">누적 정답 ${d.right}/${d.total} · 연속 정답 ${d.streak} (최고 ${d.best})</p>`;
    if (qzMsg) h += `<p style="background:#15123a;border-radius:12px;padding:8px;font-size:13px">${qzMsg}</p>`;
    d.ids.forEach((id, i) => {
      const q = QZ[id], st = d.done[i];
      h += `<div class="row" style="flex-direction:column;align-items:stretch"><b>${i + 1}. ${q.q} ${st === 1 ? '✅' : st === 2 ? '❌' : ''}</b>`;
      h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">' + q.a.map((t, k) => `<button class="${st ? (k === q.c ? '' : 'dis') : 'eq'}" data-qa="${i}:${k}" style="${st && k === q.c ? 'outline:2px solid #86efac' : ''}">${t}</button>`).join('') + '</div></div>';
    });
    h += `<button class="btn ${qzAllReady() ? 'p' : ''}" data-qall="1">${d.all ? '✅ 모두 정답 보너스 받음' : '🎁 세 문제 모두 정답 · ' + xRw(QZ_ALL)}</button>`;
    return h;
  },
  bind(q) {
    q('[data-qa]').forEach(b => {
      b.onclick = () => {
        const [i, k] = b.dataset.qa.split(':').map(Number), r = qzAnswer(i, k);
        if (r) qzMsg = (r.ok ? '⭕ ' : '❌ ') + r.e;
        moreRender();
      };
    });
    q('[data-qall]').forEach(b => { b.onclick = () => { qzAllClaim(); moreRender(); }; });
  }
});

/* =====================================================================
   🧺 세트 수집: 테마별로 펫을 모으면 보상 · 네온으로 모으면 더 큰 보상
   ===================================================================== */
const SETS = [
  { id: 'home', em: '🏠', n: '집 동물 친구들', keys: ['dog', 'cat', 'mouse', 'chick', 'bunny', 'pig', 'fox'], r: { b: 3000, x: 60 }, rn: { b: 15000, inv: { grow: 2 } } },
  { id: 'farm', em: '🚜', n: '농장 가족', keys: ['cow', 'sheep', 'goat', 'duck', 'horse', 'llama', 'turkey', 'goose'], r: { b: 5000, x: 80 }, rn: { b: 25000, inv: { grow: 3 } } },
  { id: 'safari', em: '🦒', n: '사파리 대탐험', keys: ['meerkat', 'hyena', 'zebra', 'hippo', 'elephant', 'rhino', 'giraffe', 'cheetah', 'glion'], r: { b: 8000, x: 100 }, rn: { b: 40000, inv: { age: 1 } } },
  { id: 'jungle', em: '🌴', n: '정글 모험단', keys: ['frog', 'toucan', 'monkey', 'sloth', 'panther', 'croc', 'kingmonkey', 'tiger'], r: { b: 8000, x: 100 }, rn: { b: 40000, inv: { age: 1 } } },
  { id: 'cats', em: '🐈', n: '고양이과 한자리', keys: ['cat', 'lion', 'cheetah', 'panther', 'tiger', 'glion'], r: { b: 6000, x: 90 }, rn: { b: 30000, inv: { grow: 3 } } },
  { id: 'birds', em: '🐦', n: '하늘의 새들', keys: ['chick', 'owl', 'parrot', 'toucan', 'duck', 'turkey', 'goose', 'phoenix'], r: { b: 9000, x: 110 }, rn: { b: 45000, inv: { fly: 1 } } },
  { id: 'big', em: '🐘', n: '덩치 큰 친구들', keys: ['hippo', 'elephant', 'rhino', 'giraffe', 'horse'], r: { b: 5000, x: 80 }, rn: { b: 25000, inv: { ride: 1 } } },
  { id: 'dragons', em: '🐲', n: '용의 가문', keys: ['dragon', 'shadowdragon', 'batdragon', 'frostdragon'], r: { b: 30000, x: 200, inv: { age: 1 } }, rn: { b: 120000, inv: { neonp: 1 } } },
  { id: 'magic', em: '🦄', n: '마법의 생물', keys: ['unicorn', 'evilunicorn', 'gunicorn', 'pegasus', 'phoenix', 'griffin'], r: { b: 35000, x: 220, inv: { age: 1 } }, rn: { b: 140000, inv: { neonp: 1 } } },
  { id: 'gold', em: '🥇', n: '황금 컬렉션', keys: ['glion', 'goose', 'gunicorn'], r: { b: 25000, x: 180 }, rn: { b: 100000, inv: { age: 1, grow: 3 } } }
];
function setKeys(s) { return s.keys.filter(k => PET[k]); }
function setOwned(s) { return setKeys(s).filter(k => !!S.dex[k]); }
function setNeonOwned(s) { return setKeys(s).filter(k => S.pets.some(p => p.k === k && p.neon >= 1)); }
function setData() { return xs('sets', { c: {}, cn: {} }); }
function setDone(s) { return setKeys(s).length > 0 && setOwned(s).length === setKeys(s).length; }
function setNeonDone(s) { return setKeys(s).length > 0 && setNeonOwned(s).length === setKeys(s).length; }
function setReady(s) { return setDone(s) && !setData().c[s.id]; }
function setNeonReady(s) { return setNeonDone(s) && !setData().cn[s.id]; }
function setAnyReady() { return SETS.some(s => setReady(s) || setNeonReady(s)); }
function setClaim(id, neon) {
  const s = SETS.find(x => x.id === id);
  if (!s) return false;
  if (neon ? !setNeonReady(s) : !setReady(s)) return false;
  (neon ? setData().cn : setData().c)[id] = 1;
  banner(s.em + ' ' + s.n + (neon ? ' (네온)' : ''), '#f0abfc', 2600);
  toast('🧺 세트 완성! ' + xGive(neon ? s.rn : s.r), 3200);
  return true;
}
function setClaimAll() { let n = 0; SETS.forEach(s => { if (setClaim(s.id, 0)) n++; if (setClaim(s.id, 1)) n++; }); return n; }
let setOpen = '';
MORE.push({
  id: 'sets', em: '🧺', n: '세트 수집', d: '테마별 펫 모으기',
  badge: setAnyReady,
  html() {
    const total = SETS.length, done = SETS.filter(s => setData().c[s.id]).length, nd = SETS.filter(s => setData().cn[s.id]).length;
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">일반 세트 ${done}/${total} · 네온 세트 ${nd}/${total}</p>`;
    if (setAnyReady()) h += '<button class="btn p" data-sall="1" style="margin-top:0">🎁 받을 수 있는 보상 모두 받기</button>';
    SETS.forEach(s => {
      const keys = setKeys(s), got = setOwned(s).length, ng = setNeonOwned(s).length, open = setOpen === s.id;
      h += `<div class="row" style="flex-wrap:wrap"><div class="em">${s.em}</div><div class="tx" data-so="${s.id}" style="cursor:pointer"><b>${s.n}</b><small>모은 펫 ${got}/${keys.length} · 네온 ${ng}/${keys.length}</small><div class="xp"><i style="width:${got / keys.length * 100}%"></i></div></div>`;
      h += setData().c[s.id] ? '<button class="dis">받음</button>' : `<button data-sc="${s.id}" class="${setReady(s) ? '' : 'dis'}">받기</button>`;
      if (open) {
        h += '<div style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">' + keys.map(k => `<span style="padding:3px 8px;border-radius:9px;background:${S.dex[k] ? '#14532d' : '#334155'};opacity:${S.dex[k] ? 1 : .6}">${S.dex[k] ? PET[k].em : '❔'} ${PET[k].n}${setNeonOwned(s).includes(k) ? ' ✨' : ''}</span>`).join('') + '</div>';
        h += `<div style="flex-basis:100%;display:flex;gap:8px;align-items:center;margin-top:4px"><small style="flex:1">일반 ${xRw(s.r)}<br>네온 ${xRw(s.rn)}</small>${setData().cn[s.id] ? '<button class="dis">네온 받음</button>' : `<button data-sn="${s.id}" class="${setNeonReady(s) ? '' : 'dis'}">네온 받기</button>`}</div>`;
      }
      h += '</div>';
    });
    return h;
  },
  bind(q) {
    q('[data-so]').forEach(b => { b.onclick = () => { setOpen = setOpen === b.dataset.so ? '' : b.dataset.so; moreRender(); }; });
    q('[data-sc]').forEach(b => { b.onclick = () => { setClaim(b.dataset.sc, 0); moreRender(); }; });
    q('[data-sn]').forEach(b => { b.onclick = () => { setClaim(b.dataset.sn, 1); moreRender(); }; });
    q('[data-sall]').forEach(b => { b.onclick = () => { setClaimAll(); moreRender(); }; });
  }
});

/* =====================================================================
   🏁 레이스 기록실: 레이스 결과 · 종류별 최고 기록 · 도전 과제
   ===================================================================== */
function rlData() { return xs('rl', { h: [], by: {}, streak: 0, bestStreak: 0, podium: 0, claim: {} }); }
function rlLast() { const h = rlData().h; return h.length ? h[h.length - 1] : null; }
XH.race.push(r => {
  const d = rlData(), p = mainPet ? mainPet.p : null, k = p ? p.k : '?';
  d.h.push({ day: xDay(), place: r.place, t: +r.t.toFixed(1), k });
  if (d.h.length > 40) d.h.shift();
  const b = d.by[k] || (d.by[k] = { n: 0, win: 0, best: 0 });
  b.n++;
  if (r.place === 1) b.win++;
  if (!b.best || r.t < b.best) b.best = +r.t.toFixed(1);
  if (r.place === 1) { d.streak++; if (d.streak > d.bestStreak) d.bestStreak = d.streak; } else d.streak = 0;
  if (r.place <= 3) d.podium++;
});
const RL_GOALS = [
  { id: 'p5', n: '시상대 5번', d: '3등 안에 5번 들기', v: () => rlData().podium, g: 5, r: { b: 3000, x: 50 } },
  { id: 'p25', n: '시상대 25번', d: '3등 안에 25번 들기', v: () => rlData().podium, g: 25, r: { b: 15000, x: 150 } },
  { id: 's2', n: '2연승', d: '1등을 연속 2번', v: () => rlData().bestStreak, g: 2, r: { b: 4000, x: 60 } },
  { id: 's4', n: '4연승', d: '1등을 연속 4번', v: () => rlData().bestStreak, g: 4, r: { b: 20000, x: 160, inv: { grow: 2 } } },
  { id: 's7', n: '7연승', d: '1등을 연속 7번', v: () => rlData().bestStreak, g: 7, r: { b: 70000, x: 300, inv: { age: 1 } } },
  { id: 'sp3', n: '여러 펫으로', d: '서로 다른 펫 3종류로 레이스', v: () => Object.keys(rlData().by).length, g: 3, r: { b: 6000, x: 80 } },
  { id: 'sp8', n: '레이스 만능', d: '서로 다른 펫 8종류로 레이스', v: () => Object.keys(rlData().by).length, g: 8, r: { b: 40000, x: 200, inv: { ride: 1 } } }
];
function rlReady(g) { return g.v() >= g.g && !rlData().claim[g.id]; }
function rlAnyReady() { return RL_GOALS.some(rlReady); }
function rlClaim(id) {
  const g = RL_GOALS.find(x => x.id === id);
  if (!g || !rlReady(g)) return false;
  rlData().claim[id] = 1;
  toast('🏁 ' + g.n + '! ' + xGive(g.r), 3000);
  return true;
}
function rlWinRate() { const h = rlData().h; return h.length ? Math.round(h.filter(x => x.place === 1).length / h.length * 100) : 0; }
function rlAvg() { const h = rlData().h; return h.length ? h.reduce((a, b) => a + b.t, 0) / h.length : 0; }
MORE.push({
  id: 'rl', em: '🏁', n: '레이스 기록실', d: '기록 · 도전',
  badge: rlAnyReady,
  html() {
    const d = rlData();
    let h = `<div class="pgrid" style="margin-bottom:8px"><div class="pc"><div class="e">🥇</div><b>우승률 ${rlWinRate()}%</b>최근 ${d.h.length}번</div><div class="pc"><div class="e">⏱️</div><b>최고 ${S.best ? S.best + '초' : '-'}</b>평균 ${d.h.length ? rlAvg().toFixed(1) + '초' : '-'}</div><div class="pc"><div class="e">🔥</div><b>연승 ${d.streak}</b>최고 ${d.bestStreak}</div></div><h3>도전 과제</h3>`;
    RL_GOALS.forEach(g => {
      h += `<div class="row"><div class="tx"><b>${g.n}</b><small>${g.d} · ${Math.min(g.g, g.v())}/${g.g} · ${xRw(g.r)}</small></div>${d.claim[g.id] ? '<button class="dis">받음</button>' : `<button data-rg="${g.id}" class="${rlReady(g) ? '' : 'dis'}">받기</button>`}</div>`;
    });
    const ks = Object.keys(d.by).sort((a, b) => d.by[a].best - d.by[b].best);
    h += '<h3>펫별 최고 기록</h3>' + (ks.length ? ks.map(k => `<div class="row"><div class="em">${PET[k] ? PET[k].em : '❔'}</div><div class="tx"><b>${PET[k] ? PET[k].n : k}</b><small>${d.by[k].best}초 · ${d.by[k].n}번 중 ${d.by[k].win}번 우승</small></div></div>`).join('') : '<p style="text-align:center;opacity:.8">아직 기록이 없어요. 레이스 트랙으로 가요!</p>');
    const rec = d.h.slice(-8).reverse();
    if (rec.length) h += '<h3>최근 결과</h3>' + rec.map(x => `<div class="row" style="padding:6px 10px"><div class="tx"><b>${['🥇', '🥈', '🥉', '4등'][x.place - 1]} ${x.t}초</b><small>${PET[x.k] ? PET[x.k].n : ''} · ${x.day}</small></div></div>`).join('');
    return h;
  },
  bind(q) { q('[data-rg]').forEach(b => { b.onclick = () => { rlClaim(b.dataset.rg); moreRender(); }; }); }
});

/* =====================================================================
   🔬 알 연구소: 부화 운 기록 · 천장(보장) 시스템 · 확률표
   - 영웅(★4) 이상이 25번 연속 안 나오면 다음 부화는 영웅 이상이 보장돼요
   ===================================================================== */
const LAB_PITY = 25;
function labData() { return xs('lab', { miss: 0, n: 0, by: [0, 0, 0, 0, 0], eggs: {}, pity: 0, lastBig: '' }); }
const _lRoll = rollPet;
rollPet = function (eggId) {
  const d = labData(), egg = EGGS.find(x => x.id === eggId);
  let def = null, forced = false;
  if (egg && d.miss >= LAB_PITY - 1 && !egg.rbOnly) {
    const pool = PETS.filter(p => p.egg !== 'rb' && (egg.pool === 'all' || p.egg === egg.pool) && p.r >= 3);
    if (pool.length) { def = pick(pool); forced = true; }
  }
  if (!def) def = _lRoll(eggId);
  d.n++; d.by[def.r]++; d.eggs[eggId] = (d.eggs[eggId] || 0) + 1;
  if (def.r >= 3) { d.miss = 0; d.lastBig = def.k; } else d.miss++;
  if (forced) { d.pity++; setTimeout(() => toast('🔬 연구소 보장! 높은 등급이 나왔어요', 2600), 600); }
  return def;
};
function labProb(egg, r) { const s = egg.odds.reduce((a, b) => a + b, 0); return s ? egg.odds[r] / s : 0; }
function labPerPet(egg, def) {
  const pool = PETS.filter(p => p.egg !== 'rb' && (egg.pool === 'all' || p.egg === egg.pool) && p.r === def.r);
  return pool.length ? labProb(egg, def.r) / pool.length : 0;
}
function labLuck() {
  const d = labData();
  if (d.n < 5) return null;
  // 기대 영웅 이상 수 대비 실제 수
  let exp = 0;
  Object.keys(d.eggs).forEach(id => { const e = EGGS.find(x => x.id === id); if (e) exp += d.eggs[id] * (labProb(e, 3) + labProb(e, 4)); });
  const real = d.by[3] + d.by[4];
  return exp ? real / exp : null;
}
function labLuckText(v) {
  if (v === null) return '5번 이상 부화하면 알 수 있어요';
  if (v >= 1.6) return '🍀 엄청난 행운! (' + v.toFixed(1) + '배)';
  if (v >= 1.1) return '😊 운이 좋은 편 (' + v.toFixed(1) + '배)';
  if (v >= .8) return '🙂 평균 (' + v.toFixed(1) + '배)';
  return '😢 조금 아쉬운 편 (' + v.toFixed(1) + '배) · 보장이 도와줄 거예요';
}
let labEgg = 'pet';
MORE.push({
  id: 'lab', em: '🔬', n: '알 연구소', d: '확률표 · 부화 운 · 보장',
  html() {
    const d = labData(), egg = EGGS.find(x => x.id === labEgg) || EGGS[0];
    let h = `<div class="pgrid" style="margin-bottom:8px"><div class="pc"><div class="e">🥚</div><b>부화 ${d.n}번</b>보장 ${d.pity}번 발동</div><div class="pc"><div class="e">🎯</div><b>보장까지 ${Math.max(0, LAB_PITY - d.miss)}번</b>영웅 이상</div></div>`;
    h += `<p style="text-align:center;font-size:13px">운 점수: ${labLuckText(labLuck())}</p><div class="xp"><i style="width:${Math.min(100, d.miss / LAB_PITY * 100)}%;background:linear-gradient(90deg,#fde047,#f97316)"></i></div>`;
    h += '<h3>등급별 나온 횟수</h3><div style="display:flex;gap:6px;flex-wrap:wrap">' + RAR.map((r, i) => `<span style="padding:4px 10px;border-radius:10px;background:${r.c};color:#111;font-weight:900">${r.n} ${d.by[i] || 0}</span>`).join('') + '</div>';
    h += '<h3>알 확률표</h3><div class="tabs">' + EGGS.filter(e => !e.rbOnly).map(e => `<button data-le="${e.id}" class="${e.id === egg.id ? 'on' : ''}">${e.em} ${e.n}</button>`).join('') + '</div>';
    RAR.forEach((r, i) => {
      const p = labProb(egg, i) * 100;
      if (p <= 0) return;
      h += `<div class="row" style="padding:6px 10px"><div class="tx"><b style="color:${r.c}">${r.n}</b><div class="xp"><i style="width:${Math.min(100, p * 2)}%;background:${r.c}"></i></div></div><b>${p.toFixed(p < 10 ? 1 : 0)}%</b></div>`;
    });
    h += `<p style="font-size:12px;opacity:.8;text-align:center">${egg.n}: ${fmt(egg.price)}벅스 · 부화 ${egg.hatch}초</p>`;
    return h;
  },
  bind(q) { q('[data-le]').forEach(b => { b.onclick = () => { labEgg = b.dataset.le; moreRender(); }; }); }
});

/* =====================================================================
   🗓️ 출석 달력: 이번 달에 접속한 날마다 도장을 찍고, 7 · 14 · 21 · 28일에 보상
   ===================================================================== */
const CAL_MILES = [
  { n: 3, r: { b: 1200, inv: { food: 3 } } },
  { n: 7, r: { b: 3500, x: 60, inv: { grow: 1 } } },
  { n: 14, r: { b: 9000, x: 120, inv: { grow: 2 } } },
  { n: 21, r: { b: 18000, x: 200, inv: { age: 1 } } },
  { n: 28, r: { b: 45000, x: 400, inv: { neonp: 1 } } }
];
function calMonthKey() {
  return xDay().slice(0, 7);
}
function calData() {
  const d = xs('cal', { m: '', days: [], claim: {} });
  const mk = calMonthKey();
  if (d.m !== mk) {
    d.m = mk;
    d.days = [];
    d.claim = {};
  }
  return d;
}
function calStamp() {
  const d = calData(), today = +xDay().slice(8, 10);
  if (d.days.indexOf(today) >= 0) return false;
  d.days.push(today);
  d.days.sort((a, b) => a - b);
  saveNow();
  return true;
}
function calDaysInMonth() {
  const y = +calMonthKey().slice(0, 4), m = +calMonthKey().slice(5, 7);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}
function calFirstDow() {
  const y = +calMonthKey().slice(0, 4), m = +calMonthKey().slice(5, 7);
  return new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
}
function calReady(i) {
  const d = calData(), m = CAL_MILES[i];
  return d.days.length >= m.n && !d.claim[i];
}
function calAnyReady() {
  return CAL_MILES.some((m, i) => calReady(i));
}
function calClaim(i) {
  if (!calReady(i)) return false;
  calData().claim[i] = 1;
  toast('🗓️ 출석 ' + CAL_MILES[i].n + '일 보상! ' + xGive(CAL_MILES[i].r), 3200);
  return true;
}
XH.tick.push(function () {
  const d = calData();
  const today = +xDay().slice(8, 10);
  if (d.days.indexOf(today) < 0) calStamp();
});
MORE.push({
  id: 'cal', em: '🗓️', n: '출석 달력', d: '이번 달 도장 모으기',
  badge: calAnyReady,
  html() {
    const d = calData(), n = calDaysInMonth(), first = calFirstDow(), today = +xDay().slice(8, 10);
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">${calMonthKey()} · 도장 ${d.days.length}개</p>`;
    h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:12px">';
    ['일', '월', '화', '수', '목', '금', '토'].forEach(function (w) {
      h += `<b style="opacity:.7">${w}</b>`;
    });
    for (let i = 0; i < first; i++) h += '<span></span>';
    for (let day = 1; day <= n; day++) {
      const on = d.days.indexOf(day) >= 0, isToday = day === today;
      h += `<span style="padding:6px 0;border-radius:8px;background:${on ? '#db2777' : '#15123a'};${isToday ? 'outline:2px solid #fde047;' : ''}opacity:${day > today ? .45 : 1}">${on ? '🐾' : day}</span>`;
    }
    h += '</div><h3>도장 보상</h3>';
    CAL_MILES.forEach(function (m, i) {
      h += `<div class="row"><div class="tx"><b>도장 ${m.n}개</b><small>${xRw(m.r)}</small></div>`;
      h += d.claim[i] ? '<button class="dis">받음</button>' : `<button data-cc="${i}" class="${calReady(i) ? '' : 'dis'}">${Math.min(m.n, d.days.length)}/${m.n}</button>`;
      h += '</div>';
    });
    return h;
  },
  bind(q) {
    q('[data-cc]').forEach(function (b) {
      b.onclick = function () { calClaim(+b.dataset.cc); moreRender(); };
    });
  }
});

/* =====================================================================
   🏷️ 오늘의 특가: 날짜마다 바뀌는 5가지 상품 · 하루에 한 번씩만 살 수 있어요
   ===================================================================== */
const DEAL_POOL = [
  { id: 'food20', em: '🍖', n: '펫 먹이 ×20', price: 220, inv: { food: 20 }, t: '평소보다 20% 싸요' },
  { id: 'water20', em: '💧', n: '물병 ×20', price: 150, inv: { water: 20 }, t: '평소보다 25% 싸요' },
  { id: 'grow1', em: '🍬', n: '성장 사탕 ×2', price: 800, inv: { grow: 2 }, t: '한 개 값에 두 개에 가까워요' },
  { id: 'grow5', em: '🍬', n: '성장 사탕 ×5', price: 1800, inv: { grow: 5 }, t: '대용량 특가' },
  { id: 'toy', em: '🎾', n: '공 장난감 ×3', price: 260, inv: { toy: 3 }, t: '던지기 놀이용' },
  { id: 'age1', em: '🧪', n: '성장 포션 ×1', price: 5000, inv: { age: 1 }, t: '아기 펫을 단번에 다 자라게' },
  { id: 'ride1', em: '🏇', n: '탈것 포션 ×1', price: 1500, inv: { ride: 1 }, t: '평소보다 300벅스 싸요' },
  { id: 'fly1', em: '🕊️', n: '날기 포션 ×1', price: 3000, inv: { fly: 1 }, t: '평소보다 500벅스 싸요' },
  { id: 'mix', em: '🎒', n: '돌봄 세트', price: 520, inv: { food: 8, water: 8, toy: 1 }, t: '먹이 · 물 · 장난감' },
  { id: 'xp', em: '⭐', n: '경험치 주머니', price: 700, xp: 200, t: '레벨 경험치 +200' }
];
function dealData() {
  const d = xs('deal', { d: '', ids: [], bought: {}, saved: 0 });
  const day = xDay();
  if (d.d !== day) {
    const rnd = xRand(xHash(day + 'deal'));
    const pool = DEAL_POOL.slice();
    const ids = [];
    while (ids.length < 5) ids.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0].id);
    d.d = day;
    d.ids = ids;
    d.bought = {};
  }
  return d;
}
function dealDef(id) {
  return DEAL_POOL.find(function (x) { return x.id === id; });
}
function dealBuy(id) {
  const d = dealData(), def = dealDef(id);
  if (!def || d.ids.indexOf(id) < 0) return false;
  if (d.bought[id]) { toast('오늘은 이미 샀어요'); return false; }
  if (S.bucks < def.price) { toast('💰 벅스가 부족해요'); return false; }
  S.bucks -= def.price;
  d.bought[id] = 1;
  if (def.inv) for (const k in def.inv) S.inv[k] = (S.inv[k] || 0) + def.inv[k];
  if (def.xp) addXp(def.xp);
  sfx(1000, .1);
  toast('🏷️ ' + def.n + ' 구매!', 2000);
  saveNow();
  return true;
}
function dealLeftCount() {
  const d = dealData();
  return d.ids.filter(function (id) { return !d.bought[id]; }).length;
}
MORE.push({
  id: 'deal', em: '🏷️', n: '오늘의 특가', d: '날마다 바뀌는 5가지',
  html() {
    const d = dealData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">남은 특가 ${dealLeftCount()}개 · 💰 ${fmt(S.bucks)}</p>`;
    d.ids.forEach(function (id) {
      const def = dealDef(id), got = d.bought[id];
      h += `<div class="row" style="opacity:${got ? .55 : 1}"><div class="em">${def.em}</div><div class="tx"><b>${def.n}</b><small>${def.t}</small></div>`;
      h += got ? '<button class="dis">품절</button>' : `<button data-db="${id}" class="${S.bucks >= def.price ? '' : 'dis'}">💰 ${fmt(def.price)}</button>`;
      h += '</div>';
    });
    return h;
  },
  bind(q) {
    q('[data-db]').forEach(function (b) {
      b.onclick = function () { dealBuy(b.dataset.db); moreRender(); };
    });
  }
});

/* =====================================================================
   💞 친밀도: 함께 다니고 도와주고 간식을 주면 펫과 더 가까워져요
   - 친밀도가 오르면 그 펫이 받는 경험치가 늘고, 특별한 단계에서 선물을 받아요
   ===================================================================== */
const BOND_NEED = [0, 30, 80, 150, 250, 400, 600, 850, 1150, 1500, 2000];  // 단계별 필요한 누적 점수
const BOND_GIFT = {
  3: { b: 800 },
  5: { b: 2500, inv: { grow: 1 } },
  7: { b: 6000, x: 80 },
  9: { b: 14000, inv: { grow: 2 } },
  10: { b: 30000, x: 200, inv: { age: 1 } }
};
const BOND_TREAT_PER_DAY = 5;
function bondData() {
  return xs('bond', { p: {}, treat: {}, day: '', gift: {} });
}
function bondDayReset() {
  const d = bondData(), day = xDay();
  if (d.day !== day) { d.day = day; d.treat = {}; }
}
function bondPts(pid) {
  return bondData().p[pid] || 0;
}
function bondLv(pid) {
  const v = bondPts(pid);
  let lv = 0;
  for (let i = 1; i < BOND_NEED.length; i++) if (v >= BOND_NEED[i]) lv = i;
  return lv;
}
function bondAdd(pid, n) {
  if (!pid) return;
  const d = bondData(), before = bondLv(pid);
  d.p[pid] = (d.p[pid] || 0) + n;
  const after = bondLv(pid);
  if (after > before) {
    const p = petById(pid);
    toast('💞 ' + (p ? petName(p) : '펫') + '와(과) 친밀도 ' + after + '단계!', 2600);
    sfx(1000, .1);
  }
}
function bondGiftReady(pid, lv) {
  return BOND_GIFT[lv] && bondLv(pid) >= lv && !bondData().gift[pid + ':' + lv];
}
function bondGiftClaim(pid, lv) {
  if (!bondGiftReady(pid, lv)) return false;
  bondData().gift[pid + ':' + lv] = 1;
  toast('💞 친밀도 ' + lv + '단계 선물! ' + xGive(BOND_GIFT[lv]), 3000);
  return true;
}
function bondAnyReady() {
  return S.pets.some(function (p) {
    return Object.keys(BOND_GIFT).some(function (lv) { return bondGiftReady(p.id, +lv); });
  });
}
function bondTreat(pid) {
  bondDayReset();
  const d = bondData();
  if ((d.treat[pid] || 0) >= BOND_TREAT_PER_DAY) { toast('오늘은 간식을 충분히 먹었어요'); return false; }
  if ((S.inv.food || 0) < 1) { toast('먹이가 없어요'); return false; }
  S.inv.food--;
  d.treat[pid] = (d.treat[pid] || 0) + 1;
  bondAdd(pid, 8);
  sfx(880, .08);
  saveNow();
  return true;
}
function bondXpBonus(p) {
  return 1 + bondLv(p.id) * .02;
}
// 능력 연결: 경험치 보너스 · 도움을 줄 때, 함께 달릴 때 점수 쌓기
const _bPetXp = petXp;
petXp = function (p, v) {
  _bPetXp(p, Math.round(v * bondXpBonus(p)));
};
XH.ev.push(function (k, v) {
  if (!mainPet) return;
  const id = mainPet.p.id;
  if (k === 'need') bondAdd(id, 3);
  else if (k === 'race') bondAdd(id, 5);
  else if (k === 'walk') bondAdd(id, Math.max(1, Math.round(v / 120)));
  else if (k === 'ring') bondAdd(id, 1);
});
XH.race.push(function (r) {
  if (mainPet) bondAdd(mainPet.p.id, r.place === 1 ? 6 : 2);
});
XH.age.push(function (p) {
  bondAdd(p.id, 12);
});
XH.sell.push(function (a) {
  const d = bondData();
  delete d.p[a.p.id];
  delete d.treat[a.p.id];
});
let bondSel = '';
MORE.push({
  id: 'bond', em: '💞', n: '친밀도', d: '간식 · 선물 · 경험치 보너스',
  badge: bondAnyReady,
  html() {
    bondDayReset();
    const list = S.pets.slice().sort(function (a, b) { return bondPts(b.id) - bondPts(a.id); });
    let h = '<p style="text-align:center;font-size:13px;opacity:.85">할 일을 돕고 함께 달리면 오르고, 먹이로 간식도 줄 수 있어요 (하루 ' + BOND_TREAT_PER_DAY + '번)<br>🍖 ' + (S.inv.food || 0) + '</p>';
    list.slice(0, 15).forEach(function (p) {
      const lv = bondLv(p.id), pts = bondPts(p.id), nxt = BOND_NEED[Math.min(10, lv + 1)];
      const cur = BOND_NEED[lv], open = bondSel === p.id, left = BOND_TREAT_PER_DAY - (bondData().treat[p.id] || 0);
      h += `<div class="row" style="flex-wrap:wrap"><div class="em">${PET[p.k].em}</div><div class="tx" data-bs="${p.id}" style="cursor:pointer"><b>${esc(petName(p))} <small>친밀도 ${lv}/10</small></b><small>${lv >= 10 ? '최고 단계!' : pts + '/' + nxt + ' · 경험치 +' + lv * 2 + '%'}</small><div class="xp"><i style="width:${lv >= 10 ? 100 : (pts - cur) / (nxt - cur) * 100}%;background:linear-gradient(90deg,#f472b6,#fb7185)"></i></div></div><button data-bt="${p.id}" class="${left > 0 && S.inv.food > 0 ? 'eq' : 'dis'}">🍖 간식 ${left}</button>`;
      if (open) {
        h += '<div style="flex-basis:100%;display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">';
        Object.keys(BOND_GIFT).forEach(function (g) {
          const done = bondData().gift[p.id + ':' + g], ready = bondGiftReady(p.id, +g);
          h += `<button data-bg="${p.id}:${g}" class="${ready ? '' : 'dis'}" style="padding:6px 8px;border:0;border-radius:9px;font-weight:800;background:${ready ? '#22c55e' : '#334155'};color:${ready ? '#052e16' : '#94a3b8'}">${g}단계 ${done ? '✅' : xRw(BOND_GIFT[g])}</button>`;
        });
        h += '</div>';
      }
      h += '</div>';
    });
    return h;
  },
  bind(q) {
    q('[data-bs]').forEach(function (b) { b.onclick = function () { bondSel = bondSel === b.dataset.bs ? '' : b.dataset.bs; moreRender(); }; });
    q('[data-bt]').forEach(function (b) { b.onclick = function () { bondTreat(b.dataset.bt); moreRender(); }; });
    q('[data-bg]').forEach(function (b) {
      b.onclick = function () {
        const a = b.dataset.bg.split(':');
        bondGiftClaim(a[0], +a[1]);
        moreRender();
      };
    });
  }
});

/* =====================================================================
   📘 펫 백과: 모든 펫의 정보 · 이야기 · 나오는 알 · 나올 확률 · 팔 때 값
   ===================================================================== */
const LORE = {
  dog: '사람과 가장 오래 함께 살아온 친구예요. 주인이 오면 꼬리를 흔들어요.',
  cat: '높은 곳을 좋아하고 햇볕 아래 낮잠을 즐겨요. 도도하지만 속은 따뜻해요.',
  mouse: '작지만 날쌔고 호기심이 많아서 좁은 틈도 쏙쏙 들어가요.',
  chick: '막 알에서 나온 노란 솜털 친구예요. 삐약삐약 졸졸 따라와요.',
  bunny: '긴 귀로 멀리 있는 소리도 들어요. 당근을 보면 눈이 반짝여요.',
  pig: '깨끗한 걸 좋아하고 영리해요. 진흙 목욕을 아주 좋아해요.',
  fox: '꾀가 많고 재빠른 숲의 친구예요. 푹신한 꼬리는 겨울에도 따뜻해요.',
  unicorn: '이마의 뿔이 반짝이는 마법의 말이에요. 착한 마음을 가진 사람 곁에 머물러요.',
  owl: '밤에도 잘 보는 커다란 눈을 가진 지혜로운 새예요.',
  deer: '조용한 숲을 사뿐사뿐 걷는 우아한 친구예요.',
  parrot: '들은 말을 따라 하는 알록달록 수다쟁이예요.',
  lion: '초원의 왕이에요. 큰 갈기와 우렁찬 울음소리를 가졌어요.',
  dragon: '불을 뿜는 전설의 생물이에요. 용기 있는 주인과 함께 날아다녀요.',
  griffin: '독수리의 머리와 사자의 몸을 가진 하늘의 수호자예요.',
  meerkat: '두 발로 서서 망을 보는 사막의 파수꾼이에요.',
  hyena: '무리 지어 다니며 웃음소리 같은 울음을 내요.',
  zebra: '줄무늬는 모두 달라서 세상에 같은 얼룩말은 없어요.',
  hippo: '커다란 입으로 하품하는 물가의 느긋한 친구예요.',
  elephant: '긴 코로 물도 뿌리고 친구와 인사도 해요. 기억력이 아주 좋아요.',
  rhino: '단단한 뿔을 가졌지만 마음은 순해요.',
  giraffe: '키가 가장 큰 동물이에요. 높은 나뭇잎도 쉽게 먹어요.',
  cheetah: '땅에서 가장 빠르게 달리는 친구예요. 달릴 때 바람 소리가 나요.',
  glion: '온몸이 황금빛으로 빛나는 사자예요. 햇빛 아래서는 눈이 부셔요.',
  frog: '비 오는 날이 가장 신나요. 폴짝폴짝 멀리 뛰어요.',
  toucan: '커다란 주황 부리가 멋진 정글의 새예요.',
  monkey: '나무를 타고 장난치기를 좋아하는 개구쟁이예요.',
  sloth: '느릿느릿 움직이지만 언제나 평화로워요.',
  panther: '어둠 속에서도 반짝이는 눈을 가진 조용한 사냥꾼이에요.',
  croc: '강가에서 눈만 빼꼼 내놓고 기다리는 느긋한 친구예요.',
  kingmonkey: '정글의 모든 원숭이가 따르는 왕이에요. 작은 왕관을 쓰고 있어요.',
  tiger: '멋진 줄무늬의 힘센 친구예요. 헤엄도 아주 잘 쳐요.',
  evilunicorn: '검은 뿔을 가진 장난꾸러기 유니콘이에요. 알고 보면 외로움을 타요.',
  cow: '아침마다 우유를 나눠 주는 농장의 든든한 친구예요.',
  sheep: '폭신폭신한 털이 구름 같아요. 졸리면 꾸벅꾸벅해요.',
  goat: '바위 위에서도 균형을 잘 잡는 산의 곡예사예요.',
  duck: '뒤뚱뒤뚱 걷고 물에서는 우아하게 헤엄쳐요.',
  horse: '바람처럼 달리는 믿음직한 친구예요. 주인과 마음이 잘 통해요.',
  llama: '긴 목과 곱슬곱슬한 털이 매력적이에요. 가끔 침을 뱉기도 해요.',
  turkey: '화려하게 펼친 깃털로 멋을 부리는 농장의 신사예요.',
  goose: '황금알을 낳는다고 전해지는 신비한 거위예요.',
  pegasus: '하얀 날개로 구름 위를 달리는 하늘의 말이에요.',
  shadowdragon: '그림자 속에서 나타나는 어둠의 용이에요. 한밤중에 가장 강해요.',
  batdragon: '박쥐 같은 날개를 가진 작은 용이에요. 동굴을 좋아해요.',
  frostdragon: '차가운 숨결로 눈보라를 일으키는 서리의 용이에요.',
  gunicorn: '온몸이 금빛으로 반짝이는 전설의 유니콘이에요.',
  phoenix: '불꽃 속에서 다시 태어나는 불사의 새예요.'
};
function wikiLore(k) {
  return LORE[k] || '아직 알려지지 않은 신비한 친구예요.';
}
function wikiEggs(k) {
  const d = PET[k], out = [];
  EGGS.forEach(function (e) {
    if (e.rbOnly) return;
    const pool = PETS.filter(function (p) { return p.egg !== 'rb' && (e.pool === 'all' || p.egg === e.pool) && p.r === d.r; });
    if (!pool.some(function (p) { return p.k === k; })) return;
    const pr = labProb(e, d.r) / pool.length * 100;
    if (pr > 0) out.push({ e, pr });
  });
  return out;
}
function wikiSellTable(k) {
  const base = RAR[PET[k].r].sell;
  return {
    baby: base,
    grown: Math.round(base * (1 + 5 * .12)),
    neon: Math.round(base * 4 * (1 + 5 * .12)),
    mega: Math.round(base * 16 * (1 + 5 * .12))
  };
}
function wikiSpeed(k) {
  const d = PET[k];
  return { baby: 12 + d.r * 1.8, grown: 12 + d.r * 1.8 + 5 * .7, neon: 12 + d.r * 1.8 + 5 * .7 + 1.5 };
}
let wikiFilter = -1, wikiOpen = '';
MORE.push({
  id: 'wiki', em: '📘', n: '펫 백과', d: '모든 펫의 정보',
  html() {
    let h = '<div class="tabs"><button data-wf="-1" class="' + (wikiFilter === -1 ? 'on' : '') + '">전체</button>' + RAR.map(function (r, i) { return `<button data-wf="${i}" class="${wikiFilter === i ? 'on' : ''}">${r.n}</button>`; }).join('') + '</div>';
    const list = PETS.filter(function (p) { return p.egg !== 'rb' && (wikiFilter < 0 || p.r === wikiFilter); });
    h += '<div class="pgrid">' + list.map(function (p) {
      const got = !!S.dex[p.k];
      return `<div class="pc ${wikiOpen === p.k ? 'on' : ''}" data-wo="${p.k}" style="${got ? '' : 'opacity:.7'}"><div class="e">${got ? p.em : '❔'}</div><b style="color:${RAR[p.r].c}">${got ? p.n : '???'}</b>${RAR[p.r].n}</div>`;
    }).join('') + '</div>';
    if (wikiOpen && PET[wikiOpen]) {
      const k = wikiOpen, d = PET[k], got = !!S.dex[k], sp = wikiSpeed(k), sl = wikiSellTable(k), eg = wikiEggs(k);
      h += `<div class="row" style="flex-direction:column;align-items:stretch;margin-top:10px"><div style="text-align:center;font-size:44px">${got ? d.em : '❔'}</div><b style="text-align:center;font-size:16px;color:${RAR[d.r].c}">${got ? d.n : '아직 만나지 못했어요'} · ${RAR[d.r].n}</b>`;
      h += `<p style="margin:6px 0">${got ? wikiLore(k) : '이 펫을 부화시키면 이야기를 알 수 있어요!'}</p>`;
      h += `<small>🏇 탈 때 속도: 아기 ${sp.baby.toFixed(1)} · 다 자람 ${sp.grown.toFixed(1)} · 네온 ${sp.neon.toFixed(1)}</small>`;
      h += `<small>💰 팔 때 값(다 자람): 일반 ${fmt(sl.grown)} · 네온 ${fmt(sl.neon)} · 메가 ${fmt(sl.mega)}</small>`;
      h += '<small>🥚 나오는 알: ' + (eg.length ? eg.map(function (x) { return x.e.n + ' ' + x.pr.toFixed(x.pr < 10 ? 2 : 1) + '%'; }).join(' · ') : '특별한 방법으로만 얻어요') + '</small></div>';
    }
    return h;
  },
  bind(q) {
    q('[data-wf]').forEach(function (b) { b.onclick = function () { wikiFilter = +b.dataset.wf; moreRender(); }; });
    q('[data-wo]').forEach(function (b) { b.onclick = function () { wikiOpen = wikiOpen === b.dataset.wo ? '' : b.dataset.wo; moreRender(); }; });
  }
});

/* =====================================================================
   🧩 퀴즈 문제 추가 + 🏆 업적 추가 (앞 모듈의 목록에 이어서 붙여요)
   ===================================================================== */
[
  { q: '펫을 꺼내 두는 이유는?', a: ['함께 다니려고', '벅스가 줄어서', '알이 깨져서', '레벨이 오르려고'], c: 0, e: '꺼낸 펫과 함께 다니며 할 일을 도와요.' },
  { q: '다 자란 펫은 무엇이 달라질까요?', a: ['값이 오른다', '사라진다', '알이 된다', '이름이 바뀐다'], c: 0, e: '나이가 많을수록 팔 때 값이 높아져요.' },
  { q: '같은 종류의 펫 4마리를 합칠 때 꼭 같아야 하는 것은?', a: ['종류와 등급', '이름', '색깔', '나이만'], c: 0, e: '종류가 같고 네온 등급이 같아야 하고, 모두 다 자라야 해요.' },
  { q: '알을 부화기에 넣고 게임을 끄면?', a: ['계속 부화한다', '멈춘다', '깨진다', '사라진다'], c: 0, e: '시작한 시각을 저장해서 시간이 계속 흘러요.' },
  { q: '"학교 가고 싶어요" 는 어디에서 해결할까요?', a: ['학교', '놀이터', '캠핑장', '분수대'], c: 0, e: '학교 건물 근처에 잠깐 머물러요.' },
  { q: '"졸려요" 를 해결할 수 있는 곳은?', a: ['집이나 캠핑장', '분수대', '레이스 트랙', '네온 동굴'], c: 0, e: '집 침대나 캠핑장에서 쉬어요.' },
  { q: '"씻고 싶어요" 를 해결할 수 있는 곳은?', a: ['집 욕조나 해변', '학교', '놀이터', '펫 상점'], c: 0, e: '집이나 남쪽 해변의 물가로 가요.' },
  { q: '다음 중 새는?', a: ['앵무새', '하마', '호랑이', '악어'], c: 0, e: '앵무새는 말을 따라 하는 새예요.' },
  { q: '다음 중 농장 알에서 나오는 펫은?', a: ['젖소', '코끼리', '개구리', '호랑이'], c: 0, e: '젖소 · 양 · 염소 · 오리 같은 농장 친구들이 나와요.' },
  { q: '다음 중 사파리 알에서 나오는 펫은?', a: ['기린', '여우', '사슴', '돼지'], c: 0, e: '기린 · 코끼리 · 치타 같은 초원의 친구들이 나와요.' },
  { q: '다음 중 정글 알에서 나오는 펫은?', a: ['호랑이', '고양이', '양', '병아리'], c: 0, e: '호랑이 · 원숭이 · 악어 같은 정글 친구들이 나와요.' },
  { q: '친밀도를 올리는 방법이 아닌 것은?', a: ['펫을 판다', '간식을 준다', '함께 달린다', '할 일을 도와준다'], c: 0, e: '펫을 팔면 친밀도 기록도 함께 사라져요.' },
  { q: '펫 탐험이 끝나면?', a: ['돌아와서 보물을 받는다', '펫이 사라진다', '레벨이 내려간다', '알이 깨진다'], c: 0, e: '탐험이 끝나면 받기 버튼으로 보물을 받아요.' },
  { q: '재능을 다시 나누려면?', a: ['벅스를 내고 초기화', '새 계정을 만든다', '펫을 판다', '불가능하다'], c: 0, e: '벅스를 내면 재능을 되돌리고 다시 정할 수 있어요.' },
  { q: '출석 달력에서 도장은 언제 찍힐까요?', a: ['그날 접속하면', '레이스 1등', '알 부화', '펫 판매'], c: 0, e: '하루 한 번 접속하면 자동으로 도장이 찍혀요.' },
  { q: '오늘의 특가는 얼마나 자주 바뀔까요?', a: ['하루마다', '일주일마다', '한 달마다', '바뀌지 않는다'], c: 0, e: '날짜가 바뀌면 새로운 다섯 가지 상품이 나와요.' },
  { q: '알 연구소의 보장은 무엇일까요?', a: ['영웅 이상이 안 나오면 다음엔 보장', '알이 공짜', '펫이 두 마리', '레벨이 오른다'], c: 0, e: '25번 연속 못 나오면 다음 부화는 영웅 이상이에요.' },
  { q: '하늘 고리를 모으려면?', a: ['하늘을 나는 펫을 탄다', '걷는다', '알을 깬다', '펫을 판다'], c: 0, e: '날 수 있는 펫을 타고 고리를 통과해요.' },
  { q: '메가 네온을 더 합칠 수 있을까요?', a: ['없어요', '있어요', '한 번 더', '벅스를 내면'], c: 0, e: '메가 네온이 가장 높은 단계예요.' },
  { q: '펫이 하는 말풍선에 나오는 것은?', a: ['필요한 것', '노래 가사', '날씨', '순위'], c: 0, e: '펫이 원하는 것을 알려 줘요. 도와주면 보상을 받아요.' }
].forEach(function (x) { QZ.push(x); });
[
  { id: 'q10', em: '🧩', n: '퀴즈 새싹', d: '퀴즈 정답 10번', v: () => qzData().right, g: 10, r: { b: 3000 } },
  { id: 'q50', em: '🧩', n: '퀴즈 박사', d: '퀴즈 정답 50번', v: () => qzData().right, g: 50, r: { b: 20000, inv: { grow: 2 } } },
  { id: 'qs5', em: '🔥', n: '연속 정답 5', d: '퀴즈 5문제 연속 정답', v: () => qzData().best, g: 5, r: { b: 8000 } },
  { id: 'ex5', em: '🧭', n: '탐험 대장', d: '탐험 5번 성공', v: () => expData().done, g: 5, r: { b: 5000 } },
  { id: 'ex30', em: '🧭', n: '탐험왕', d: '탐험 30번 성공', v: () => expData().done, g: 30, r: { b: 50000, inv: { age: 1 } } },
  { id: 'bd1', em: '💞', n: '절친', d: '친밀도 5단계 펫 만들기', v: () => S.pets.filter(p => bondLv(p.id) >= 5).length, g: 1, r: { b: 8000 } },
  { id: 'bd2', em: '💞', n: '영원한 친구', d: '친밀도 10단계 펫 만들기', v: () => S.pets.filter(p => bondLv(p.id) >= 10).length, g: 1, r: { b: 60000, inv: { neonp: 1 } } },
  { id: 'st3', em: '🧺', n: '세트 수집가', d: '일반 세트 3개 완성', v: () => SETS.filter(s => setDone(s)).length, g: 3, r: { b: 12000 } },
  { id: 'st8', em: '🧺', n: '세트 마스터', d: '일반 세트 8개 완성', v: () => SETS.filter(s => setDone(s)).length, g: 8, r: { b: 80000, inv: { age: 2 } } },
  { id: 'cal2', em: '🗓️', n: '개근상', d: '이번 달 도장 20개', v: () => calData().days.length, g: 20, r: { b: 15000 } },
  { id: 'tl5', em: '🌟', n: '재능 부자', d: '재능 점수 20점 쓰기', v: () => talUsed(), g: 20, r: { b: 12000 } },
  { id: 'lb1', em: '🔬', n: '연구소 단골', d: '알 100번 부화', v: () => labData().n, g: 100, r: { b: 50000, inv: { grow: 3 } } }
].forEach(function (x) { PR_ACH.push(x); });

/* =====================================================================
   🏋️ 훈련소: 펫에게 속도 · 체력 · 매력을 훈련시켜요 (시간이 걸리는 훈련)
   - 속도: 탈 때 속도 증가   - 체력: 탐험 보물 증가   - 매력: 팔 때 값 증가
   ===================================================================== */
const TR_STATS = [
  { id: 'spd', em: '💨', n: '속도', per: .015, d: '탈 때 속도 +1.5%/단계' },
  { id: 'sta', em: '💪', n: '체력', per: .03, d: '탐험 보물 +3%/단계' },
  { id: 'chm', em: '💖', n: '매력', per: .025, d: '팔 때 값 +2.5%/단계' }
];
const TR_MAX = 10;
function trCost(lv) {
  return Math.round(300 * Math.pow(1.45, lv));
}
function trSec(lv) {
  return 60 + lv * 45;
}
function trData() {
  return xs('tr', { st: {}, job: null, done: 0, slots: 1 });
}
function trLv(pid, id) {
  const s = trData().st[pid];
  return s && s[id] ? s[id] : 0;
}
function trMul(pid, id) {
  const def = TR_STATS.find(function (x) { return x.id === id; });
  return def ? trLv(pid, id) * def.per : 0;
}
function trLeft(j) {
  return Math.max(0, j.sec - (Date.now() - j.t) / 1000);
}
function trStart(pid, id) {
  const d = trData(), p = petById(pid);
  if (!p) return false;
  if (d.job) { toast('이미 훈련 중이에요'); return false; }
  const lv = trLv(pid, id);
  if (lv >= TR_MAX) { toast('이미 최고 단계예요'); return false; }
  const c = trCost(lv);
  if (S.bucks < c) { toast('💰 ' + fmt(c) + ' 벅스가 필요해요'); return false; }
  S.bucks -= c;
  d.job = { pid: pid, id: id, t: Date.now(), sec: Math.round(trSec(lv) * (RBADMIN ? .02 : 1)) };
  toast('🏋️ ' + petName(p) + ' 훈련 시작!', 2200);
  sfx(600, .1);
  saveNow();
  return true;
}
function trFinish() {
  const d = trData(), j = d.job;
  if (!j || trLeft(j) > 0) return false;
  const p = petById(j.pid);
  if (p) {
    const s = d.st[j.pid] || (d.st[j.pid] = {});
    s[j.id] = (s[j.id] || 0) + 1;
    petXp(p, 25);
    toast('🏋️ 훈련 성공! ' + TR_STATS.find(function (x) { return x.id === j.id; }).n + ' ' + s[j.id] + '단계', 2800);
    bondAdd(p.id, 6);
  }
  d.job = null;
  d.done++;
  jingle();
  saveNow();
  return true;
}
function trReady() {
  const j = trData().job;
  return !!j && trLeft(j) <= 0;
}
// 능력 연결: 속도 · 팔 때 값 · 탐험 보물
const _trRide = rideSpeed;
rideSpeed = function () {
  const v = _trRide();
  return mainPet ? v * (1 + trMul(mainPet.p.id, 'spd')) : v;
};
const _trSell = sellPet;
sellPet = function (pid) {
  const p = petById(pid), n0 = S.pets.length, base = p ? sellPrice(p) : 0, m = p ? trMul(pid, 'chm') : 0;
  _trSell(pid);
  if (S.pets.length < n0 && m > 0) {
    const e = Math.round(base * m);
    S.bucks += e;
    toast('💖 매력 보너스 +💰 ' + fmt(e), 2000);
  }
  if (S.pets.length < n0) delete trData().st[pid];
};
const _trExpReward = expReward;
expReward = function (e) {
  const r = _trExpReward(e), m = trMul(e.pid, 'sta');
  if (m > 0) r.b = Math.round(r.b * (1 + m));
  return r;
};
XH.tick.push(function () {
  const d = trData();
  if (d.job && trLeft(d.job) <= 0 && !d.job.told) {
    d.job.told = 1;
    toast('🏋️ 훈련이 끝났어요! 훈련소에서 확인해요', 2600);
  }
});
let trSel = '';
MORE.push({
  id: 'tr', em: '🏋️', n: '훈련소', d: '속도 · 체력 · 매력',
  badge: trReady,
  html() {
    const d = trData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">훈련 ${d.done}번 · 한 번에 한 마리</p>`;
    if (d.job) {
      const p = petById(d.job.pid), l = trLeft(d.job), def = TR_STATS.find(function (x) { return x.id === d.job.id; });
      h += `<div class="row" style="outline:2px solid #fde047"><div class="em">${def.em}</div><div class="tx"><b>${p ? esc(petName(p)) : '?'} · ${def.n} 훈련</b><small>${l > 0 ? Math.ceil(l) + '초 남음' : '<b style="color:#86efac">끝났어요!</b>'}</small></div><button data-tf="1" class="${l > 0 ? 'dis' : ''}">받기</button></div>`;
    }
    h += '<h3>훈련할 펫</h3><div class="pgrid">' + S.pets.slice(0, 18).map(function (p) {
      return `<div class="pc ${trSel === p.id ? 'on' : ''}" data-tp="${p.id}"><div class="e">${PET[p.k].em}</div><b>${esc(petName(p))}</b>💨${trLv(p.id, 'spd')} 💪${trLv(p.id, 'sta')} 💖${trLv(p.id, 'chm')}</div>`;
    }).join('') + '</div>';
    if (trSel && petById(trSel)) {
      h += '<h3>' + esc(petName(petById(trSel))) + '의 능력</h3>';
      TR_STATS.forEach(function (s) {
        const lv = trLv(trSel, s.id);
        h += `<div class="row"><div class="em">${s.em}</div><div class="tx"><b>${s.n} <small>${lv}/${TR_MAX}</small></b><small>${s.d}${lv ? ' · 지금 +' + (trMul(trSel, s.id) * 100).toFixed(1) + '%' : ''}</small><div class="xp"><i style="width:${lv / TR_MAX * 100}%"></i></div></div><button data-ts="${s.id}" class="${lv >= TR_MAX || d.job ? 'dis' : ''}">${lv >= TR_MAX ? '최고' : '💰 ' + fmt(trCost(lv))}</button></div>`;
      });
    }
    return h;
  },
  bind(q) {
    q('[data-tp]').forEach(function (b) { b.onclick = function () { trSel = b.dataset.tp; moreRender(); }; });
    q('[data-ts]').forEach(function (b) { b.onclick = function () { trStart(trSel, b.dataset.ts); moreRender(); }; });
    q('[data-tf]').forEach(function (b) { b.onclick = function () { trFinish(); moreRender(); }; });
  }
});

/* =====================================================================
   📮 펫 의뢰: 마을 사람들이 원하는 펫을 구해 주면 큰 보상을 받아요
   - 날마다 의뢰가 바뀌고, 완료하면 해당 펫이 사라지지 않고 '보여 주기'만 해요 (가진 펫 확인)
   ===================================================================== */
const ORD_NPCS = [
  { n: '농부 하늘', em: '🧑‍🌾' },
  { n: '모험가 보람', em: '🧗' },
  { n: '요리사 다온', em: '🧑‍🍳' },
  { n: '선생님 마루', em: '🧑‍🏫' },
  { n: '마법사 이든', em: '🧙' },
  { n: '화가 새봄', em: '🧑‍🎨' },
  { n: '어부 바다', em: '🎣' },
  { n: '과학자 나래', em: '🧑‍🔬' }
];
const ORDER_KINDS = [
  { id: 'rar', t: (n, r) => `${RAR[r].n} 등급 펫을 ${n}마리 보여 주세요`, pick: rnd => ({ r: 1 + Math.floor(rnd() * 3), n: 1 + Math.floor(rnd() * 3) }), ok: o => S.pets.filter(p => PET[p.k].r >= o.r).length >= o.n, rw: o => ({ b: 1500 * o.n * (o.r + 1), x: 30 * o.n }) },
  { id: 'age', t: (n) => `다 자란 펫을 ${n}마리 보여 주세요`, pick: rnd => ({ n: 1 + Math.floor(rnd() * 4) }), ok: o => S.pets.filter(p => p.age >= 5).length >= o.n, rw: o => ({ b: 1800 * o.n, x: 30 * o.n }) },
  { id: 'ride', t: (n) => `탈 수 있는 펫을 ${n}마리 보여 주세요`, pick: rnd => ({ n: 1 + Math.floor(rnd() * 2) }), ok: o => S.pets.filter(p => p.ride).length >= o.n, rw: o => ({ b: 3500 * o.n, x: 40 * o.n }) },
  { id: 'fly', t: (n) => `날 수 있는 펫을 ${n}마리 보여 주세요`, pick: rnd => ({ n: 1 }), ok: o => S.pets.filter(p => p.fly).length >= o.n, rw: o => ({ b: 6000, x: 60 }) },
  { id: 'neon', t: (n) => `네온 펫을 ${n}마리 보여 주세요`, pick: rnd => ({ n: 1 }), ok: o => S.pets.filter(p => p.neon >= 1).length >= o.n, rw: o => ({ b: 10000, x: 100, inv: { grow: 1 } }) },
  { id: 'cnt', t: (n) => `펫을 모두 ${n}마리 가지고 있어야 해요`, pick: rnd => ({ n: 5 + Math.floor(rnd() * 4) * 3 }), ok: o => S.pets.length >= o.n, rw: o => ({ b: 200 * o.n, x: 20 }) },
  { id: 'dex', t: (n) => `도감을 ${n}종 채워 주세요`, pick: rnd => ({ n: 6 + Math.floor(rnd() * 5) * 3 }), ok: o => dxCount() >= o.n, rw: o => ({ b: 350 * o.n, x: 30 }) },
  { id: 'bond', t: (n) => `친밀도 ${n}단계 이상의 펫을 보여 주세요`, pick: rnd => ({ n: 2 + Math.floor(rnd() * 3) }), ok: o => S.pets.some(p => bondLv(p.id) >= o.n), rw: o => ({ b: 2500 * o.n, x: 40 * o.n }) }
];
function ordData() {
  const d = xs('ord', { d: '', list: [], done: 0 });
  const day = xDay();
  if (d.d !== day) {
    const rnd = xRand(xHash(day + 'ord'));
    const kinds = ORDER_KINDS.slice();
    const list = [];
    for (let i = 0; i < 3; i++) {
      const k = kinds.splice(Math.floor(rnd() * kinds.length), 1)[0];
      const npc = ORD_NPCS[Math.floor(rnd() * ORD_NPCS.length)];
      list.push({ k: k.id, a: k.pick(rnd), npc: npc.n, em: npc.em, got: 0 });
    }
    d.d = day;
    d.list = list;
  }
  return d;
}
function ordKind(id) {
  return ORDER_KINDS.find(function (x) { return x.id === id; });
}
function ordText(o) {
  const k = ordKind(o.k);
  return k.t(o.a.n, o.a.r || 0);
}
function ordReward(o) {
  return ordKind(o.k).rw(o.a);
}
function ordReady(o) {
  return !o.got && ordKind(o.k).ok(o.a);
}
function ordAnyReady() {
  return ordData().list.some(ordReady);
}
function ordClaim(i) {
  const d = ordData(), o = d.list[i];
  if (!o || !ordReady(o)) return false;
  o.got = 1;
  d.done++;
  toast('📮 ' + o.npc + '이(가) 기뻐해요! ' + xGive(ordReward(o)), 3200);
  xfire('ev', 'order', 1);
  return true;
}
MORE.push({
  id: 'ord', em: '📮', n: '펫 의뢰', d: '마을 사람들의 부탁',
  badge: ordAnyReady,
  html() {
    const d = ordData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">오늘의 의뢰 3건 · 지금까지 ${d.done}건 완료</p>`;
    d.list.forEach(function (o, i) {
      h += `<div class="row"><div class="em">${o.em}</div><div class="tx"><b>${o.npc}</b><small>${ordText(o)}<br>보상 ${xRw(ordReward(o))}</small></div>`;
      h += o.got ? '<button class="dis">완료</button>' : `<button data-od="${i}" class="${ordReady(o) ? '' : 'dis'}">${ordReady(o) ? '완료!' : '아직'}</button>`;
      h += '</div>';
    });
    return h;
  },
  bind(q) {
    q('[data-od]').forEach(function (b) { b.onclick = function () { ordClaim(+b.dataset.od); moreRender(); }; });
  }
});

/* =====================================================================
   🗺️ 보물 지도: 오늘 숨겨진 장소 세 곳을 찾아가면 보물을 받아요
   - 장소는 날짜로 정해지고, 단서를 읽고 마을을 돌아다녀요 (순간 이동도 OK)
   ===================================================================== */
const TS_SPOTS = [
  { id: 'fountain', clue: '물이 시원하게 솟는 곳 근처에 반짝이는 게 있대요', r: { b: 800, x: 20 } },
  { id: 'nursery', clue: '알을 파는 가게 앞에 뭔가 묻혀 있어요', r: { b: 1000, x: 20 } },
  { id: 'shop', clue: '펫 용품이 가득한 가게 뒤쪽을 찾아봐요', r: { b: 1000, x: 20 } },
  { id: 'home', clue: '내 집 마당에서 오래된 상자를 발견했다는 소문이 있어요', r: { b: 800, x: 20, inv: { food: 2 } } },
  { id: 'school', clue: '학교 운동장 한가운데에 비밀 주머니가 있어요', r: { b: 1200, x: 25 } },
  { id: 'park', clue: '미끄럼틀 아래 모래 속을 파 보세요', r: { b: 1200, x: 25, inv: { toy: 1 } } },
  { id: 'camp', clue: '캠핑장 모닥불 옆에 은빛 상자가 있어요', r: { b: 1500, x: 30, inv: { water: 3 } } },
  { id: 'beach', clue: '남쪽 바닷가 모래에 조개 보물이 있대요', r: { b: 1800, x: 35, inv: { grow: 1 } } },
  { id: 'race', clue: '레이스 트랙 출발선 근처에서 금빛이 보였대요', r: { b: 1800, x: 35 } },
  { id: 'neon', clue: '네온 동굴 입구에서 형형색색 빛나는 돌이 있어요', r: { b: 2200, x: 45, inv: { grow: 1 } } }
];
function tsData() {
  const d = xs('ts', { d: '', ids: [], found: [], total: 0, all: 0 });
  const day = xDay();
  if (d.d !== day) {
    const rnd = xRand(xHash(day + 'ts'));
    const pool = TS_SPOTS.map(function (s) { return s.id; });
    const ids = [];
    while (ids.length < 3) ids.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    d.d = day;
    d.ids = ids;
    d.found = [];
    d.all = 0;
  }
  return d;
}
function tsSpot(id) {
  return TS_SPOTS.find(function (s) { return s.id === id; });
}
function tsFind(id) {
  const d = tsData();
  if (d.ids.indexOf(id) < 0 || d.found.indexOf(id) >= 0) return false;
  const s = tsSpot(id);
  d.found.push(id);
  d.total++;
  banner('🗺️ 보물 발견!', '#fde047', 2200);
  toast(PLACES[id].em + ' ' + PLACES[id].n + ' 보물! ' + xGive(s.r), 3200);
  xfire('ev', 'treasure', 1);
  if (d.found.length === 3) setTimeout(tsAllCheck, 600);
  return true;
}
const TS_ALL = { b: 5000, x: 100, inv: { grow: 1 } };
function tsAllCheck() {
  const d = tsData();
  if (d.found.length < 3 || d.all) return false;
  d.all = 1;
  toast('🗺️ 오늘의 보물 모두 찾았어요! ' + xGive(TS_ALL), 3400);
  award(2);
  return true;
}
XH.tick.push(function () {
  if (!P || typeof inPlace !== 'function') return;
  const d = tsData();
  for (let i = 0; i < d.ids.length; i++) {
    const id = d.ids[i];
    if (d.found.indexOf(id) < 0 && inPlace(id)) tsFind(id);
  }
});
MORE.push({
  id: 'ts', em: '🗺️', n: '보물 지도', d: '오늘의 숨은 장소 3곳',
  badge: function () { return tsData().found.length < 3; },
  html() {
    const d = tsData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">찾은 보물 ${d.found.length}/3 · 지금까지 ${d.total}개</p>`;
    d.ids.forEach(function (id) {
      const s = tsSpot(id), got = d.found.indexOf(id) >= 0;
      h += `<div class="row" style="opacity:${got ? .6 : 1}"><div class="em">${got ? '✅' : '🗺️'}</div><div class="tx"><b>${got ? PLACES[id].em + ' ' + PLACES[id].n : '숨겨진 장소'}</b><small>${s.clue}<br>보상 ${xRw(s.r)}</small></div></div>`;
    });
    h += `<p style="text-align:center;font-size:12px;opacity:.8">세 곳을 모두 찾으면 보너스 ${xRw(TS_ALL)}</p>`;
    return h;
  }
});

/* =====================================================================
   🎪 주간 이벤트: 주마다 바뀌는 특별 혜택 (벅스 · 경험치 · 부화 · 판매)
   ===================================================================== */
const EVENTS = [
  { id: 'coin', em: '💰', n: '벅스 축제', d: '벅스를 벌 때 +25%', m: { b: .25 } },
  { id: 'study', em: '📚', n: '펫 학교 주간', d: '펫 경험치 +30%', m: { p: .3 } },
  { id: 'warm', em: '🔥', n: '따뜻한 봄바람', d: '알 부화 시간 -20%', m: { h: .2 } },
  { id: 'market', em: '🛍️', n: '큰 장터', d: '펫을 팔 때 +20%', m: { s: .2 } },
  { id: 'party', em: '🎉', n: '펫 파티', d: '벅스 +10% · 경험치 +10%', m: { b: .1, p: .1 } },
  { id: 'race', em: '🏁', n: '레이스 대회', d: '레이스 보상 +50%', m: { r: .5 } },
  { id: 'quiet', em: '🌙', n: '고요한 주간', d: '탐험 보물 +30%', m: { e: .3 } }
];
function evOfWeek(w) {
  const rnd = xRand(xHash('ev' + w));
  return EVENTS[Math.floor(rnd() * EVENTS.length)];
}
function evNow() {
  return evOfWeek(wkId());
}
function evM(key) {
  const e = evNow();
  return e.m[key] || 0;
}
const _evAddBucks = addBucks;
addBucks = function (n, vipOk) {
  return _evAddBucks(n > 0 ? n * (1 + evM('b')) : n, vipOk);
};
const _evPetXp = petXp;
petXp = function (p, v) {
  _evPetXp(p, Math.round(v * (1 + evM('p'))));
};
const _evBuyEgg = buyEgg;
buyEgg = function (id, free) {
  const n0 = S.eggs.length;
  _evBuyEgg(id, free);
  if (S.eggs.length > n0 && evM('h') > 0) {
    const e = S.eggs[S.eggs.length - 1];
    e.need = Math.max(5, e.need * (1 - evM('h')));
  }
};
const _evSell = sellPet;
sellPet = function (pid) {
  const p = petById(pid), n0 = S.pets.length, v = p ? sellPrice(p) : 0;
  _evSell(pid);
  if (S.pets.length < n0 && evM('s') > 0) {
    const e = Math.round(v * evM('s'));
    S.bucks += e;
    toast('🛍️ 장터 보너스 +💰 ' + fmt(e), 2000);
  }
};
XH.race.push(function (r) {
  if (evM('r') <= 0) return;
  const base = [300, 160, 90, 40][r.place - 1] || 0;
  const e = Math.round(base * evM('r'));
  if (e > 0) {
    S.bucks += e;
    S.st.earned += e;
    toast('🏁 대회 보너스 +💰 ' + fmt(e), 2200);
  }
});
const _evExp = expReward;
expReward = function (e) {
  const r = _evExp(e);
  if (evM('e') > 0) r.b = Math.round(r.b * (1 + evM('e')));
  return r;
};
let evToldWeek = 0;
XH.tick.push(function () {
  const w = wkId();
  if (evToldWeek !== w && $('ovInfo') && !$('ovInfo').classList.contains('on')) {
    evToldWeek = w;
    const e = evNow();
    setTimeout(function () { toast(e.em + ' 이번 주 이벤트: ' + e.n + ' · ' + e.d, 4200); }, 2500);
  }
});
MORE.push({
  id: 'event', em: '🎪', n: '주간 이벤트', d: '이번 주 특별 혜택',
  html() {
    const w = wkId(), e = evNow();
    let h = `<div class="row" style="outline:2px solid #fde047"><div class="em">${e.em}</div><div class="tx"><b>${e.n}</b><small>${e.d} · ${wkDaysLeft()}일 남음</small></div></div><h3>앞으로의 이벤트</h3>`;
    for (let i = 1; i <= 4; i++) {
      const n = evOfWeek(w + i);
      h += `<div class="row" style="padding:6px 10px;opacity:.85"><div class="em" style="font-size:22px">${n.em}</div><div class="tx"><b>${i}주 뒤: ${n.n}</b><small>${n.d}</small></div></div>`;
    }
    return h;
  }
});

/* =====================================================================
   🐷 저금통 + 🎡 행운의 룰렛
   - 저금통: 맡긴 벅스에 하루 1% 이자 (이자는 저금액의 10%까지만 쌓여요)
   - 룰렛: 하루에 한 번 무료, 추가는 벅스로
   ===================================================================== */
function pgData() {
  return xs('pg', { amt: 0, last: '', earned: 0 });
}
function pgDays(last) {
  if (!last) return 0;
  const a = Date.parse(last + 'T00:00:00Z'), b = Date.parse(xDay() + 'T00:00:00Z');
  return Math.max(0, Math.round((b - a) / 864e5));
}
function pgCap() {
  return Math.round(pgData().amt * .1);
}
function pgInterest() {
  const d = pgData();
  if (!d.amt || !d.last) return 0;
  const days = Math.min(30, pgDays(d.last));
  return Math.min(pgCap(), Math.floor(d.amt * .01 * days));
}
function pgDeposit(n) {
  const d = pgData();
  n = Math.min(Math.floor(n), Math.floor(S.bucks));
  if (n <= 0) { toast('맡길 벅스가 없어요'); return false; }
  pgCollect(true);
  S.bucks -= n;
  d.amt += n;
  if (!d.last) d.last = xDay();
  sfx(900, .1);
  saveNow();
  return true;
}
function pgCollect(silent) {
  const d = pgData(), i = pgInterest();
  if (i > 0) {
    S.bucks += i;
    d.earned += i;
    if (!silent) toast('🐷 이자 💰 ' + fmt(i), 2400);
  }
  if (d.amt) d.last = xDay();
  saveNow();
  return i;
}
function pgWithdraw(n) {
  const d = pgData();
  pgCollect(true);
  n = Math.min(Math.floor(n), d.amt);
  if (n <= 0) return false;
  d.amt -= n;
  S.bucks += n;
  if (!d.amt) d.last = '';
  sfx(700, .1);
  saveNow();
  return true;
}
const WHEEL = [
  { n: '💰 벅스 500', w: 26, r: { b: 500 } },
  { n: '💰 벅스 1,500', w: 18, r: { b: 1500 } },
  { n: '🍖 먹이 5', w: 16, r: { inv: { food: 5 } } },
  { n: '💧 물 5', w: 14, r: { inv: { water: 5 } } },
  { n: '🎾 장난감 1', w: 8, r: { inv: { toy: 1 } } },
  { n: '🍬 성장 사탕 1', w: 7, r: { inv: { grow: 1 } } },
  { n: '⭐ 경험치 150', w: 6, r: { x: 150 } },
  { n: '💰 벅스 8,000', w: 3, r: { b: 8000 } },
  { n: '🧪 성장 포션 1', w: 1.5, r: { inv: { age: 1 } } },
  { n: '🏇 탈것 포션 1', w: .8, r: { inv: { ride: 1 } } },
  { n: '✨ 네온 포션 1', w: .3, r: { inv: { neonp: 1 } } }
];
function whData() {
  const d = xs('wh', { d: '', free: 0, n: 0, last: '' });
  const day = xDay();
  if (d.d !== day) { d.d = day; d.free = 0; }
  return d;
}
function whCost() {
  return 400 + Math.min(10, S.lv) * 40;
}
function whRoll() {
  const sum = WHEEL.reduce(function (a, b) { return a + b.w; }, 0);
  let x = Math.random() * sum;
  for (let i = 0; i < WHEEL.length; i++) {
    x -= WHEEL[i].w;
    if (x <= 0) return WHEEL[i];
  }
  return WHEEL[0];
}
function whSpin() {
  const d = whData();
  if (d.free) {
    const c = whCost();
    if (S.bucks < c) { toast('💰 ' + fmt(c) + ' 벅스가 필요해요'); return null; }
    S.bucks -= c;
  } else d.free = 1;
  const p = whRoll();
  d.n++;
  d.last = p.n;
  toast('🎡 ' + p.n + '! ' + xGive(p.r), 3000);
  return p;
}
MORE.push({
  id: 'pig', em: '🐷', n: '저금통 · 룰렛', d: '이자 받기 · 하루 한 번 룰렛',
  badge: function () { return !whData().free; },
  html() {
    const d = pgData(), w = whData(), i = pgInterest();
    let h = `<h3>🐷 저금통</h3><div class="row"><div class="tx"><b>맡긴 벅스 💰 ${fmt(d.amt)}</b><small>받을 이자 💰 ${fmt(i)} (하루 1% · 최대 ${fmt(pgCap())}) · 지금까지 이자 ${fmt(d.earned)}</small></div><button data-pc="1" class="${i > 0 ? '' : 'dis'}">이자 받기</button></div>`;
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button class="btn" data-pd="1000" style="margin:0;font-size:13px">＋ 1,000 맡기기</button><button class="btn" data-pd="10000" style="margin:0;font-size:13px">＋ 10,000 맡기기</button><button class="btn" data-pw="1000" style="margin:0;font-size:13px">－ 1,000 찾기</button><button class="btn" data-pw="999999999" style="margin:0;font-size:13px">－ 전부 찾기</button></div>';
    h += `<h3>🎡 행운의 룰렛</h3><div class="row"><div class="tx"><b>${w.free ? '오늘 무료는 사용함' : '오늘 무료 1번!'}</b><small>${w.last ? '마지막 결과: ' + w.last : '당첨 후보: 벅스 · 먹이 · 사탕 · 포션 …'}<br>추가 돌리기 💰 ${fmt(whCost())}</small></div><button data-ws="1" class="p">돌리기</button></div>`;
    return h;
  },
  bind(q) {
    q('[data-pc]').forEach(function (b) { b.onclick = function () { pgCollect(); moreRender(); }; });
    q('[data-pd]').forEach(function (b) { b.onclick = function () { pgDeposit(+b.dataset.pd); moreRender(); }; });
    q('[data-pw]').forEach(function (b) { b.onclick = function () { pgWithdraw(+b.dataset.pw); moreRender(); }; });
    q('[data-ws]').forEach(function (b) { b.onclick = function () { whSpin(); moreRender(); }; });
  }
});

/* =====================================================================
   🃏 짝 맞추기: 펫 카드 8쌍을 뒤집어서 짝을 찾아요 (적게 뒤집을수록 큰 보상)
   - 하루 3번까지 보상을 받을 수 있고, 연습은 얼마든지 가능해요
   ===================================================================== */
const MM_PAIRS = 8;
function mmData() {
  const d = xs('mm', { d: '', plays: 0, best: 0, wins: 0 });
  const day = xDay();
  if (d.d !== day) { d.d = day; d.plays = 0; }
  return d;
}
let mm = null;
function mmStart() {
  const pool = PETS.filter(function (p) { return p.egg !== 'rb'; }).map(function (p) { return p.em; });
  const picks = [];
  while (picks.length < MM_PAIRS) picks.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  const cards = picks.concat(picks).map(function (e, i) { return { e: e, open: 0, done: 0, id: i }; });
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)), t = cards[i];
    cards[i] = cards[j];
    cards[j] = t;
  }
  mm = { cards: cards, first: -1, lock: 0, moves: 0, found: 0, rewarded: 0 };
}
function mmRewardFor(moves) {
  if (moves <= 12) return { b: 1500, x: 40, inv: { grow: 1 } };
  if (moves <= 16) return { b: 900, x: 30 };
  if (moves <= 22) return { b: 500, x: 20 };
  return { b: 250, x: 10 };
}
function mmFlip(i) {
  if (!mm || mm.lock) return false;
  const c = mm.cards[i];
  if (!c || c.open || c.done) return false;
  c.open = 1;
  if (mm.first < 0) {
    mm.first = i;
    return true;
  }
  mm.moves++;
  const a = mm.cards[mm.first];
  if (a.e === c.e) {
    a.done = c.done = 1;
    a.open = c.open = 0;
    mm.found++;
    mm.first = -1;
    sfx(1100, .08);
    if (mm.found === MM_PAIRS) mmWin();
  } else {
    mm.lock = 1;
    const f = mm.first;
    mm.first = -1;
    setTimeout(function () {
      if (!mm) return;
      mm.cards[f].open = 0;
      c.open = 0;
      mm.lock = 0;
      moreRender();
    }, 700);
  }
  return true;
}
function mmWin() {
  const d = mmData();
  d.wins++;
  if (!d.best || mm.moves < d.best) d.best = mm.moves;
  if (d.plays < 3) {
    d.plays++;
    mm.rewarded = 1;
    toast('🃏 성공! ' + mm.moves + '번 만에! ' + xGive(mmRewardFor(mm.moves)), 3200);
  } else {
    toast('🃏 성공! 오늘 보상은 다 받았어요 (연습)', 2600);
    saveNow();
  }
  xfire('ev', 'memory', 1);
}
MORE.push({
  id: 'mm', em: '🃏', n: '짝 맞추기', d: '기억력 놀이 · 하루 보상 3번',
  badge: function () { return mmData().plays < 3; },
  html() {
    const d = mmData();
    if (!mm) mmStart();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">뒤집기 ${mm.moves}번 · 맞춘 짝 ${mm.found}/${MM_PAIRS} · 오늘 보상 ${d.plays}/3 · 최고 ${d.best ? d.best + '번' : '-'}</p>`;
    h += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">';
    mm.cards.forEach(function (c, i) {
      const show = c.open || c.done;
      h += `<button data-mf="${i}" style="aspect-ratio:1;border:0;border-radius:12px;font-size:30px;background:${c.done ? '#14532d' : show ? '#3b0764' : '#312e81'};color:#fff;cursor:pointer">${show ? c.e : '❓'}</button>`;
    });
    h += '</div>';
    h += `<button class="btn ${mm.found === MM_PAIRS ? 'p' : ''}" data-mn="1">🔄 새 판 시작</button>`;
    return h;
  },
  bind(q) {
    q('[data-mf]').forEach(function (b) { b.onclick = function () { mmFlip(+b.dataset.mf); moreRender(); }; });
    q('[data-mn]').forEach(function (b) { b.onclick = function () { mmStart(); moreRender(); }; });
  }
});

/* =====================================================================
   🎵 소리 따라 하기: 펫 소리의 순서를 기억해서 따라 눌러요 (점점 길어져요)
   ===================================================================== */
const SM_PADS = [
  { em: '🐶', col: '#f97316', f: 392 },
  { em: '🐱', col: '#22c55e', f: 494 },
  { em: '🐭', col: '#3b82f6', f: 587 },
  { em: '🐥', col: '#eab308', f: 698 }
];
function smData() {
  const d = xs('sm', { d: '', plays: 0, best: 0 });
  const day = xDay();
  if (d.d !== day) { d.d = day; d.plays = 0; }
  return d;
}
let sm = null;
function smReward(n) {
  return { b: 120 * n, x: 4 * n };
}
function smStart() {
  sm = { seq: [], pos: 0, show: 0, over: 0, round: 0, lit: -1, busy: 0 };
  smNext();
}
function smNext() {
  sm.seq.push(Math.floor(Math.random() * SM_PADS.length));
  sm.round = sm.seq.length;
  sm.pos = 0;
  smPlay();
}
function smPlay() {
  sm.busy = 1;
  let i = 0;
  const my = sm;
  const step = function () {
    if (sm !== my) return;
    if (i >= my.seq.length) {
      my.lit = -1;
      my.busy = 0;
      moreRender();
      return;
    }
    my.lit = my.seq[i];
    sfx(SM_PADS[my.lit].f, .25);
    moreRender();
    i++;
    setTimeout(function () {
      if (sm !== my) return;
      my.lit = -1;
      moreRender();
      setTimeout(step, 180);
    }, 420);
  };
  setTimeout(step, 500);
}
function smPress(i) {
  if (!sm || sm.busy || sm.over) return false;
  sfx(SM_PADS[i].f, .2);
  if (sm.seq[sm.pos] !== i) {
    sm.over = 1;
    smEnd();
    return true;
  }
  sm.pos++;
  if (sm.pos >= sm.seq.length) {
    toast('🎵 ' + sm.seq.length + '단계 성공!', 1200);
    smNext();
  }
  return true;
}
function smEnd() {
  const d = smData(), n = sm.seq.length - 1;
  if (n > d.best) d.best = n;
  if (n >= 1 && d.plays < 3) {
    d.plays++;
    toast('🎵 ' + n + '단계까지! ' + xGive(smReward(n)), 3000);
  } else if (n >= 1) {
    toast('🎵 ' + n + '단계까지! (오늘 보상은 다 받았어요)', 2400);
  } else {
    toast('🎵 아쉬워요! 다시 도전해요', 1800);
  }
  xfire('ev', 'simon', n);
}
MORE.push({
  id: 'sm', em: '🎵', n: '소리 따라 하기', d: '순서 기억 · 하루 보상 3번',
  badge: function () { return smData().plays < 3; },
  html() {
    const d = smData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">오늘 보상 ${d.plays}/3 · 최고 ${d.best}단계</p>`;
    if (!sm) {
      h += '<button class="btn p" data-ss="1">▶ 시작하기</button>';
      h += '<p style="text-align:center;font-size:12px;opacity:.8">반짝이는 순서를 잘 보고 똑같이 눌러요. 단계가 오를수록 보상이 커져요!</p>';
      return h;
    }
    h += `<p style="text-align:center;font-size:15px"><b>${sm.over ? '게임 끝! ' + (sm.seq.length - 1) + '단계' : sm.busy ? '👀 잘 보세요…' : '👆 ' + sm.round + '단계 · 따라 눌러요 (' + sm.pos + '/' + sm.seq.length + ')'}</b></p>`;
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
    SM_PADS.forEach(function (p, i) {
      h += `<button data-sp="${i}" style="height:90px;border:0;border-radius:18px;font-size:42px;background:${p.col};opacity:${sm.lit === i ? 1 : .45};transform:scale(${sm.lit === i ? 1.05 : 1});cursor:pointer">${p.em}</button>`;
    });
    h += '</div>';
    if (sm.over) h += '<button class="btn p" data-ss="1">🔄 다시 하기</button>';
    return h;
  },
  bind(q) {
    q('[data-ss]').forEach(function (b) { b.onclick = function () { smStart(); moreRender(); }; });
    q('[data-sp]').forEach(function (b) { b.onclick = function () { smPress(+b.dataset.sp); moreRender(); }; });
  }
});

/* =====================================================================
   📓 펫 일기 + 📊 내 기록: 있었던 일을 자동으로 적고, 통계를 보여 줘요
   ===================================================================== */
function jnData() {
  return xs('jn', { l: [] });
}
function jnAdd(em, text) {
  const d = jnData();
  d.l.push({ t: Date.now(), em: em, s: text });
  if (d.l.length > 60) d.l.shift();
}
function jnTime(t) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return '방금';
  if (m < 60) return m + '분 전';
  if (m < 1440) return Math.floor(m / 60) + '시간 전';
  return Math.floor(m / 1440) + '일 전';
}
XH.pet.push(function (p, first) {
  const d = PET[p.k];
  jnAdd(first ? '🆕' : '🥚', petName(p) + (first ? ' 도감 등록!' : ' 만남') + ' (' + RAR[d.r].n + ')');
});
XH.age.push(function (p) {
  jnAdd('🌱', petName(p) + ' → ' + ageName(p));
});
XH.race.push(function (r) {
  jnAdd('🏁', ['1등', '2등', '3등', '4등'][r.place - 1] + ' · ' + r.t.toFixed(1) + '초');
});
XH.neon.push(function (lv) {
  jnAdd(lv === 2 ? '🌈' : '✨', lv === 2 ? '메가 네온 탄생' : '네온 펫 탄생');
});
XH.sell.push(function (a) {
  jnAdd('💰', petName(a.p) + ' 판매');
});
function jnStats() {
  const S0 = S.st;
  const rows = [
    ['🥚', '부화한 알', S0.hatched],
    ['✅', '도와준 할 일', S0.needs],
    ['🏁', '완주한 레이스', S0.races],
    ['🥇', '레이스 우승', S0.wins],
    ['💫', '모은 하늘 고리', S0.rings],
    ['💰', '지금까지 번 벅스', S0.earned],
    ['✨', '네온 펫', S0.neon],
    ['🌈', '메가 네온 펫', S0.mega],
    ['🦮', '함께 이동한 거리(m)', Math.round(S0.walked)],
    ['🐾', '지금 가진 펫', S.pets.length],
    ['📖', '도감 등록', dxCount() + '/' + dxSpecies().length],
    ['🏆', '받은 업적', achCount() + '/' + PR_ACH.length],
    ['🧭', '탐험 성공', expData().done],
    ['📮', '의뢰 완료', ordData().done],
    ['🧩', '퀴즈 정답', qzData().right]
  ];
  return rows;
}
let jnTab = 'stat';
MORE.push({
  id: 'jn', em: '📓', n: '펫 일기 · 내 기록', d: '통계 · 최근 있었던 일',
  html() {
    let h = '<div class="tabs"><button data-jt="stat" class="' + (jnTab === 'stat' ? 'on' : '') + '">📊 내 기록</button><button data-jt="log" class="' + (jnTab === 'log' ? 'on' : '') + '">📓 일기</button></div>';
    if (jnTab === 'stat') {
      h += `<p style="text-align:center;font-size:14px"><b>${title()}</b> · Lv.${S.lv}</p>`;
      jnStats().forEach(function (r) {
        h += `<div class="row" style="padding:6px 10px"><div class="em" style="font-size:22px;flex-basis:30px">${r[0]}</div><div class="tx"><b>${r[1]}</b></div><b>${typeof r[2] === 'number' ? fmt(r[2]) : r[2]}</b></div>`;
      });
    } else {
      const l = jnData().l.slice().reverse();
      h += l.length ? l.slice(0, 30).map(function (x) {
        return `<div class="row" style="padding:6px 10px"><div class="em" style="font-size:22px;flex-basis:30px">${x.em}</div><div class="tx"><b>${esc(x.s)}</b><small>${jnTime(x.t)}</small></div></div>`;
      }).join('') : '<p style="text-align:center;opacity:.8">아직 적힌 일이 없어요. 알을 깨고 달려 봐요!</p>';
    }
    return h;
  },
  bind(q) {
    q('[data-jt]').forEach(function (b) { b.onclick = function () { jnTab = b.dataset.jt; moreRender(); }; });
  }
});

/* =====================================================================
   🗂️ 펫 관리: 별명 짓기 · 잠금(실수로 팔지 않게) · 정리해서 한꺼번에 팔기
   ===================================================================== */
function mgData() {
  return xs('mg', { nick: {}, lock: {}, sold: 0, soldBucks: 0 });
}
function mgNick(pid) {
  return mgData().nick[pid] || '';
}
function mgLocked(pid) {
  return !!mgData().lock[pid];
}
function mgSetNick(pid, name) {
  const d = mgData();
  name = String(name || '').replace(/[<>"'&]/g, '').trim().slice(0, 8);
  if (!name) delete d.nick[pid];
  else d.nick[pid] = name;
  refreshPets();
  saveNow();
  return name;
}
function mgToggleLock(pid) {
  const d = mgData();
  if (d.lock[pid]) delete d.lock[pid];
  else d.lock[pid] = 1;
  saveNow();
}
// 별명이 있으면 이름 앞에 붙이고, 잠긴 펫은 판매를 막아요
const _mgName = petName;
petName = function (p) {
  const n = mgNick(p.id);
  return n ? n + '(' + _mgName(p) + ')' : _mgName(p);
};
const _mgSell = sellPet;
sellPet = function (pid) {
  if (mgLocked(pid)) { toast('🔒 잠긴 펫이에요. 잠금을 풀어야 팔 수 있어요'); return; }
  _mgSell(pid);
};
// 정리 후보: 잠기지 않았고, 꺼내 두지 않았고, 탐험 중이 아니고, 같은 종류가 2마리 이상일 때 낮은 쪽부터
function mgCandidates(maxRar, keepBest) {
  const byKind = {};
  S.pets.forEach(function (p) {
    (byKind[p.k] = byKind[p.k] || []).push(p);
  });
  const out = [];
  Object.keys(byKind).forEach(function (k) {
    const list = byKind[k].slice().sort(function (a, b) { return sellPrice(b) - sellPrice(a); });
    list.slice(keepBest).forEach(function (p) {
      if (PET[p.k].r > maxRar || mgLocked(p.id) || p.id === S.eq || p.id === S.eq2 || p.neon || p.ride || p.fly) return;
      if (typeof expBusy === 'function' && expBusy(p.id)) return;
      out.push(p);
    });
  });
  return out;
}
function mgBulkSell(maxRar, keepBest) {
  const list = mgCandidates(maxRar, keepBest);
  let total = 0, n = 0;
  list.forEach(function (p) {
    if (S.pets.length <= 1) return;
    const v = sellPrice(p);
    S.pets = S.pets.filter(function (x) { return x.id !== p.id; });
    delete S.acc[p.id];
    total += v;
    n++;
    xfire('sell', { p: p, d: PET[p.k] });
  });
  if (!n) { toast('정리할 펫이 없어요'); return 0; }
  S.bucks += total;
  const d = mgData();
  d.sold += n;
  d.soldBucks += total;
  refreshPets();
  sfx(1000, .1);
  toast('🗂️ ' + n + '마리를 정리해서 💰 ' + fmt(total) + ' 벅스!', 3000);
  saveNow();
  return n;
}
let mgSel = '', mgRar = 1, mgKeep = 1;
MORE.push({
  id: 'mg', em: '🗂️', n: '펫 관리', d: '별명 · 잠금 · 정리 판매',
  html() {
    const cand = mgCandidates(mgRar, mgKeep), sum = cand.reduce(function (a, p) { return a + sellPrice(p); }, 0);
    let h = '<h3>🧹 같은 펫 정리하기</h3>';
    h += `<div class="row" style="flex-direction:column;align-items:stretch"><small>같은 종류 중 가장 비싼 ${mgKeep}마리는 남겨요. 네온 · 탈것 · 날기 · 꺼낸 펫 · 잠긴 펫은 빼요.</small>`;
    h += `<div class="tabs" style="margin:6px 0 0">${RAR.slice(0, 4).map(function (r, i) { return `<button data-gr="${i}" class="${mgRar === i ? 'on' : ''}">${r.n} 이하</button>`; }).join('')}</div>`;
    h += `<div class="tabs" style="margin:6px 0 0">${[1, 2, 3].map(function (n) { return `<button data-gk="${n}" class="${mgKeep === n ? 'on' : ''}">${n}마리 남김</button>`; }).join('')}</div>`;
    h += `<button class="btn ${cand.length ? 'g' : ''}" data-gb="1" style="${cand.length ? '' : 'opacity:.5'}">${cand.length}마리 팔기 · 💰 ${fmt(sum)}</button></div>`;
    h += '<h3>🏷️ 별명 · 잠금</h3><div class="pgrid">' + S.pets.slice(0, 24).map(function (p) {
      return `<div class="pc ${mgSel === p.id ? 'on' : ''}" data-gp="${p.id}"><span class="tag">${mgLocked(p.id) ? '🔒' : ''}</span><div class="e">${PET[p.k].em}</div><b>${esc(petName(p))}</b>${ageName(p)}</div>`;
    }).join('') + '</div>';
    if (mgSel && petById(mgSel)) {
      const p = petById(mgSel);
      h += `<div class="row" style="flex-direction:column;align-items:stretch;margin-top:8px"><b>${PET[p.k].em} ${esc(petName(p))}</b><input id="mgIn" maxlength="8" placeholder="별명 (8글자까지)" value="${esc(mgNick(p.id))}" style="margin:6px 0;padding:10px;border-radius:10px;border:2px solid #ffffff33;background:#0f0a2a;color:#fff;font-size:15px"><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button class="btn g" data-gn="1" style="margin:0;font-size:14px">저장</button><button class="btn" data-gl="1" style="margin:0;font-size:14px">${mgLocked(p.id) ? '🔓 잠금 풀기' : '🔒 잠그기'}</button></div></div>`;
    }
    h += `<p style="text-align:center;font-size:12px;opacity:.75">지금까지 정리 ${mgData().sold}마리 · 💰 ${fmt(mgData().soldBucks)}</p>`;
    return h;
  },
  bind(q) {
    q('[data-gr]').forEach(function (b) { b.onclick = function () { mgRar = +b.dataset.gr; moreRender(); }; });
    q('[data-gk]').forEach(function (b) { b.onclick = function () { mgKeep = +b.dataset.gk; moreRender(); }; });
    q('[data-gb]').forEach(function (b) { b.onclick = function () { mgBulkSell(mgRar, mgKeep); moreRender(); }; });
    q('[data-gp]').forEach(function (b) { b.onclick = function () { mgSel = mgSel === b.dataset.gp ? '' : b.dataset.gp; moreRender(); }; });
    q('[data-gn]').forEach(function (b) {
      b.onclick = function () {
        const inp = document.getElementById('mgIn');
        mgSetNick(mgSel, inp ? inp.value : '');
        toast('🏷️ 별명을 저장했어요', 1600);
        moreRender();
      };
    });
    q('[data-gl]').forEach(function (b) { b.onclick = function () { mgToggleLock(mgSel); moreRender(); }; });
  }
});

/* =====================================================================
   🧭 길잡이: 다음에 무엇을 하면 좋을지 알려 주는 추천 + 레벨 보상 로드맵
   ===================================================================== */
function advMissing(egg) {
  const pool = PETS.filter(function (p) { return p.egg !== 'rb' && (egg.pool === 'all' || p.egg === egg.pool); });
  let miss = 0;
  pool.forEach(function (p) {
    if (!S.dex[p.k] && labProb(egg, p.r) > 0) miss += labProb(egg, p.r) / pool.filter(function (x) { return x.r === p.r; }).length;
  });
  return miss;
}
function advEggPick() {
  let best = null, bs = 0;
  EGGS.forEach(function (e) {
    if (e.rbOnly) return;
    const m = advMissing(e), score = e.price ? m / Math.sqrt(e.price) : 0;
    if (m > 0 && score > bs && S.bucks >= e.price) { bs = score; best = { e: e, m: m }; }
  });
  return best;
}
function advTips() {
  const out = [];
  const nowEgg = S.eggs.filter(function (e) { return eggLeft(e) <= 0; }).length;
  if (nowEgg) out.push({ em: '🥚', t: '부화할 준비가 된 알이 ' + nowEgg + '개 있어요', how: '알 메뉴에서 열어요' });
  if (S.eggs.length < eggSlots() && S.bucks >= 350) {
    const pk = advEggPick();
    if (pk) out.push({ em: pk.e.em, t: pk.e.n + '을(를) 사면 새 펫을 만날 확률이 높아요 (' + (pk.m * 100).toFixed(0) + '%)', how: '알 가게로 가요' });
  }
  if (!S.pets.some(function (p) { return p.ride; })) out.push({ em: '🏇', t: '탈것 포션으로 펫을 탈 수 있게 해요', how: '펫 상점 · 레이스도 할 수 있어요' });
  else if (!S.pets.some(function (p) { return p.fly; }) && S.bucks >= 3500) out.push({ em: '🕊️', t: '날기 포션으로 하늘 섬에 가 볼 수 있어요', how: '펫 상점' });
  const babies = S.pets.filter(function (p) { return p.age < 5; }).length;
  if (babies && (S.inv.grow || 0) > 0) out.push({ em: '🍬', t: '성장 사탕이 ' + S.inv.grow + '개 있어요. 어린 펫에게 먹여요', how: '펫 메뉴' });
  const four = {};
  S.pets.forEach(function (p) {
    if (p.age === 5 && p.neon < 2) { const key = p.k + ':' + p.neon; four[key] = (four[key] || 0) + 1; }
  });
  Object.keys(four).forEach(function (key) {
    if (four[key] >= 4) out.push({ em: '✨', t: PET[key.split(':')[0]].n + ' 4마리를 합치면 더 반짝이는 펫이 돼요', how: '네온 동굴' });
  });
  if (wkAnyReady()) out.push({ em: '📅', t: '받을 수 있는 주간 도전 보상이 있어요', how: '더보기 › 주간 도전' });
  if (achAnyReady()) out.push({ em: '🏆', t: '받을 수 있는 업적 보상이 있어요', how: '더보기 › 업적' });
  if (!whData().free) out.push({ em: '🎡', t: '오늘의 무료 룰렛이 남아 있어요', how: '더보기 › 저금통 · 룰렛' });
  if (talFree() > 0) out.push({ em: '🌟', t: '재능 점수가 ' + talFree() + '점 남았어요', how: '더보기 › 재능' });
  if (expReadyCount() > 0) out.push({ em: '🧭', t: '탐험에서 돌아온 펫이 있어요', how: '더보기 › 펫 탐험' });
  if (!out.length) out.push({ em: '🌈', t: '모두 잘 하고 있어요! 알을 깨거나 레이스를 달려 봐요', how: '' });
  return out;
}
const LV_ROAD = [
  { lv: 3, r: { b: 400 }, t: '재능 점수 첫 사용' },
  { lv: 5, r: { b: 800, inv: { grow: 1 } }, t: '탐험 · 들판' },
  { lv: 10, r: { b: 2000, inv: { food: 5, water: 5 } }, t: '두 번째 탐험대 (Lv.15)' },
  { lv: 15, r: { b: 4000, inv: { grow: 2 } }, t: '탐험대 2팀' },
  { lv: 20, r: { b: 8000, x: 0, inv: { ride: 1 } }, t: '탈것 포션 선물' },
  { lv: 25, r: { b: 12000, inv: { grow: 3 } }, t: '재능 점수 24점' },
  { lv: 30, r: { b: 20000, inv: { fly: 1 } }, t: '탐험대 3팀' },
  { lv: 40, r: { b: 40000, inv: { age: 1 } }, t: '펫 조련사의 길' },
  { lv: 50, r: { b: 80000, inv: { neonp: 1 } }, t: '펫 마스터' }
];
function roadData() {
  return xs('road', { c: {} });
}
function roadReady(m) {
  return S.lv >= m.lv && !roadData().c[m.lv];
}
function roadAnyReady() {
  return LV_ROAD.some(roadReady);
}
function roadClaim(lv) {
  const m = LV_ROAD.find(function (x) { return x.lv === lv; });
  if (!m || !roadReady(m)) return false;
  roadData().c[lv] = 1;
  toast('🛣️ 레벨 ' + lv + ' 선물! ' + xGive(m.r), 3000);
  return true;
}
MORE.push({
  id: 'adv', em: '🧭', n: '길잡이', d: '추천 · 레벨 로드맵',
  badge: roadAnyReady,
  html() {
    let h = '<h3>💡 지금 하면 좋은 일</h3>';
    advTips().slice(0, 6).forEach(function (t) {
      h += `<div class="row"><div class="em">${t.em}</div><div class="tx"><b style="font-size:13px">${t.t}</b>${t.how ? '<small>📍 ' + t.how + '</small>' : ''}</div></div>`;
    });
    h += '<h3>🛣️ 레벨 로드맵</h3>';
    LV_ROAD.forEach(function (m) {
      const c = roadData().c[m.lv];
      h += `<div class="row" style="opacity:${c ? .55 : 1}"><div class="em" style="font-size:20px">Lv.${m.lv}</div><div class="tx"><b style="font-size:13px">${m.t}</b><small>${xRw(m.r)}</small></div>${c ? '<button class="dis">받음</button>' : `<button data-rl="${m.lv}" class="${roadReady(m) ? '' : 'dis'}">${roadReady(m) ? '받기' : '잠김'}</button>`}</div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-rl]').forEach(function (b) { b.onclick = function () { roadClaim(+b.dataset.rl); moreRender(); }; });
  }
});

/* =====================================================================
   🏷️ 스티커 도감: 여러 활동에서 스티커가 떨어져요. 모아서 쪽을 채우면 보상!
   - 알 부화 · 할 일 · 레이스 · 탐험 · 의뢰 · 보물찾기 등에서 랜덤으로 얻어요
   ===================================================================== */
const STK_PAGES = [
  {
    id: 'spring', n: '봄 쪽', em: '🌸', r: { b: 6000, x: 80 },
    items: [
      { k: 'sp1', em: '🌷', n: '튤립' }, { k: 'sp2', em: '🦋', n: '나비' }, { k: 'sp3', em: '🐝', n: '꿀벌' },
      { k: 'sp4', em: '🌼', n: '데이지' }, { k: 'sp5', em: '🐛', n: '애벌레' }, { k: 'sp6', em: '🌈', n: '무지개' }
    ]
  },
  {
    id: 'sea', n: '바다 쪽', em: '🌊', r: { b: 8000, x: 100, inv: { grow: 1 } },
    items: [
      { k: 'se1', em: '🐚', n: '조개' }, { k: 'se2', em: '🦀', n: '게' }, { k: 'se3', em: '🐠', n: '열대어' },
      { k: 'se4', em: '🐙', n: '문어' }, { k: 'se5', em: '⭐', n: '불가사리' }, { k: 'se6', em: '🐢', n: '거북이' }
    ]
  },
  {
    id: 'sky', n: '하늘 쪽', em: '☁️', r: { b: 10000, x: 120, inv: { grow: 2 } },
    items: [
      { k: 'sk1', em: '☁️', n: '구름' }, { k: 'sk2', em: '🌙', n: '달' }, { k: 'sk3', em: '☀️', n: '해' },
      { k: 'sk4', em: '⭐', n: '별' }, { k: 'sk5', em: '🪁', n: '연' }, { k: 'sk6', em: '🎈', n: '풍선' }
    ]
  },
  {
    id: 'treat', n: '간식 쪽', em: '🍰', r: { b: 12000, x: 140, inv: { age: 1 } },
    items: [
      { k: 'tr1', em: '🍪', n: '쿠키' }, { k: 'tr2', em: '🍩', n: '도넛' }, { k: 'tr3', em: '🍓', n: '딸기' },
      { k: 'tr4', em: '🍯', n: '꿀' }, { k: 'tr5', em: '🥕', n: '당근' }, { k: 'tr6', em: '🍎', n: '사과' }
    ]
  },
  {
    id: 'magic', n: '마법 쪽', em: '🔮', r: { b: 25000, x: 220, inv: { neonp: 1 } },
    items: [
      { k: 'mg1', em: '🔮', n: '수정구' }, { k: 'mg2', em: '🪄', n: '요술봉' }, { k: 'mg3', em: '📜', n: '두루마리' },
      { k: 'mg4', em: '🧿', n: '부적' }, { k: 'mg5', em: '👑', n: '왕관' }, { k: 'mg6', em: '💎', n: '보석' }
    ]
  }
];
function stkData() {
  return xs('stk', { have: {}, claim: {}, drops: 0, dup: 0 });
}
function stkAll() {
  const out = [];
  STK_PAGES.forEach(function (p) { p.items.forEach(function (i) { out.push(i); }); });
  return out;
}
function stkPageDone(p) {
  const d = stkData();
  return p.items.every(function (i) { return d.have[i.k]; });
}
function stkReady(p) {
  return stkPageDone(p) && !stkData().claim[p.id];
}
function stkAnyReady() {
  return STK_PAGES.some(stkReady);
}
function stkDrop(chance) {
  if (Math.random() >= chance) return null;
  const all = stkAll(), d = stkData();
  const missing = all.filter(function (i) { return !d.have[i.k]; });
  // 아직 없는 스티커를 더 잘 뽑게 해요 (중복이 너무 많이 나오면 지루해서)
  const pool = missing.length && Math.random() < .75 ? missing : all;
  const it = pool[Math.floor(Math.random() * pool.length)];
  d.drops++;
  if (d.have[it.k]) {
    d.dup++;
    d.have[it.k]++;
    return null;
  }
  d.have[it.k] = 1;
  toast('🏷️ 새 스티커! ' + it.em + ' ' + it.n, 2200);
  sfx(1200, .08);
  return it;
}
function stkClaim(id) {
  const p = STK_PAGES.find(function (x) { return x.id === id; });
  if (!p || !stkReady(p)) return false;
  stkData().claim[id] = 1;
  banner(p.em + ' ' + p.n + ' 완성!', '#f9a8d4', 2400);
  toast('🏷️ ' + p.n + ' 보상! ' + xGive(p.r), 3200);
  return true;
}
// 스티커가 떨어지는 순간
XH.pet.push(function () { stkDrop(.5); });
XH.race.push(function (r) { stkDrop(r.place === 1 ? .6 : .3); });
XH.age.push(function () { stkDrop(.35); });
XH.ev.push(function (k) {
  if (k === 'need') stkDrop(.12);
  else if (k === 'expedition') stkDrop(.5);
  else if (k === 'order') stkDrop(.6);
  else if (k === 'treasure') stkDrop(.5);
  else if (k === 'memory') stkDrop(.3);
});
MORE.push({
  id: 'stk', em: '🏷️', n: '스티커 도감', d: '모아서 쪽 채우기',
  badge: stkAnyReady,
  html() {
    const d = stkData(), have = stkAll().filter(function (i) { return d.have[i.k]; }).length;
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">모은 스티커 ${have}/${stkAll().length} · 받은 스티커 ${d.drops}장 (중복 ${d.dup})</p>`;
    STK_PAGES.forEach(function (p) {
      const got = p.items.filter(function (i) { return d.have[i.k]; }).length;
      h += `<div class="row" style="flex-direction:column;align-items:stretch"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1">${p.em} ${p.n} ${got}/${p.items.length}</b>${d.claim[p.id] ? '<button style="border:0;border-radius:10px;padding:7px 10px;background:#334155;color:#94a3b8;font-weight:900">받음</button>' : `<button data-kc="${p.id}" style="border:0;border-radius:10px;padding:7px 10px;font-weight:900;background:${stkReady(p) ? '#22c55e' : '#334155'};color:${stkReady(p) ? '#052e16' : '#94a3b8'}">받기</button>`}</div>`;
      h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;font-size:26px">' + p.items.map(function (i) {
        return `<span title="${i.n}" style="opacity:${d.have[i.k] ? 1 : .25};filter:${d.have[i.k] ? 'none' : 'grayscale(1)'}">${i.em}</span>`;
      }).join('') + '</div><small style="margin-top:4px">보상 ' + xRw(p.r) + '</small></div>';
    });
    return h;
  },
  bind(q) {
    q('[data-kc]').forEach(function (b) { b.onclick = function () { stkClaim(b.dataset.kc); moreRender(); }; });
  }
});

/* =====================================================================
   ⚙️ 편의 설정 · 🐾 펫 이야기: 자동 받기 · 알림 · 펫 상식 알려 주기
   ===================================================================== */
const OPT_DEF = { auto: 0, facts: 1, dots: 1, quiet: 0 };
function optData() {
  return xs('opt', { auto: 0, facts: 1, dots: 1, quiet: 0, n: 0 });
}
function optOn(k) {
  return !!optData()[k];
}
function optToggle(k) {
  const d = optData();
  d[k] = d[k] ? 0 : 1;
  saveNow();
}
// 자동 받기: 탐험 · 훈련 · 업적 · 세트 · 의뢰 · 로드맵 등 눌러야 받는 보상을 대신 받아 줘요 (켜 둔 경우만)
function autoSweep() {
  let n = 0;
  n += expCollectAll();
  if (trReady()) { trFinish(); n++; }
  n += achClaimAll();
  SETS.forEach(function (s) {
    if (setClaim(s.id, 0)) n++;
    if (setClaim(s.id, 1)) n++;
  });
  ordData().list.forEach(function (o, i) { if (ordClaim(i)) n++; });
  LV_ROAD.forEach(function (m) { if (roadClaim(m.lv)) n++; });
  wkData().list.forEach(function (q, i) { if (wkClaim(i)) n++; });
  if (wkBonusClaim()) n++;
  STK_PAGES.forEach(function (p) { if (stkClaim(p.id)) n++; });
  RAR.forEach(function (r, i) { if (dxClaimRar(i)) n++; });
  DX_TOTAL.forEach(function (t, i) { if (dxClaimTot(i)) n++; });
  CAL_MILES.forEach(function (m, i) { if (calClaim(i)) n++; });
  return n;
}
let autoT = 0;
XH.tick.push(function (dt) {
  autoT += dt;
  if (autoT < 20) return;
  autoT = 0;
  if (optOn('auto')) {
    const n = autoSweep();
    if (n > 0) optData().n += n;
  }
});
const FACTS = [
  '코끼리는 거울 속의 자기 모습을 알아볼 수 있는 몇 안 되는 동물이에요.',
  '고양이는 하루의 절반 이상을 자면서 보내요.',
  '기린의 혀는 보랏빛이고 아주 길어서 귀까지 닦을 수 있어요.',
  '앵무새는 소리를 따라 하며 말을 배워요.',
  '개는 사람의 표정을 보고 기분을 알아채요.',
  '토끼는 눈이 얼굴 옆에 있어서 뒤쪽까지 잘 봐요.',
  '올빼미는 목을 거의 한 바퀴 가까이 돌릴 수 있어요.',
  '치타는 몇 초 만에 아주 빠른 속도까지 달릴 수 있어요.',
  '얼룩말의 줄무늬는 한 마리 한 마리가 모두 달라요.',
  '하마는 낮에 물속에서 쉬고 밤에 풀을 먹으러 나와요.',
  '나무늘보는 느릿느릿하지만 헤엄은 꽤 잘 쳐요.',
  '펭귄은 물속에서 날갯짓하며 헤엄치듯 날아요.',
  '꿀벌은 춤으로 꿀이 있는 곳을 친구에게 알려 줘요.',
  '문어는 심장이 세 개나 있어요.',
  '거북이는 등딱지가 몸의 일부라서 벗을 수 없어요.',
  '박쥐는 초음파 소리로 어둠 속에서도 길을 찾아요.',
  '오리의 깃털은 물을 튕겨 내서 젖지 않아요.',
  '말은 서서도 잠을 잘 수 있어요.',
  '여우는 먹이를 높이 뛰어올라 덮치는 걸 좋아해요.',
  '사자는 무리를 지어 함께 사냥하고 새끼를 돌봐요.',
  '소는 방향을 느끼는 감각이 좋아서 길을 잘 찾아요.',
  '양은 얼굴을 기억하는 능력이 있어요.',
  '돼지는 땀샘이 적어서 진흙으로 몸을 식혀요.',
  '병아리는 알 속에 있을 때부터 엄마 소리를 들어요.',
  '쥐는 꼬리로 몸의 균형을 잡아요.',
  '원숭이는 손으로 도구를 쓸 줄 알아요.',
  '악어는 입을 다물 때 아주 강한 힘을 내지만 열 때는 약해요.',
  '개구리는 피부로도 숨을 쉬어요.',
  '라마는 위협을 느끼면 침을 뱉기도 해요.',
  '염소는 바위가 많은 산도 잘 타요.',
  '고슴도치는 놀라면 몸을 동그랗게 말아요.',
  '다람쥐는 도토리를 땅에 묻어 두고 잊어버리기도 해요.',
  '고래는 노래로 멀리 있는 친구와 이야기해요.',
  '공작은 꽁지깃을 활짝 펴서 멋을 뽐내요.',
  '캥거루는 뒤로 걸을 수 없어요.',
  '낙타의 혹에는 물이 아니라 지방이 들어 있어요.'
];
let factT = 0;
XH.tick.push(function (dt) {
  if (!optOn('facts') || optOn('quiet')) return;
  factT += dt;
  if (factT < 240) return;
  factT = 0;
  if (document.querySelector('.ov.on')) return;
  toast('🐾 상식 · ' + pick(FACTS), 5200);
});
function optSummary() {
  return [
    ['auto', '🤖', '자동 받기', '20초마다 받을 수 있는 보상을 대신 받아 줘요'],
    ['facts', '🐾', '펫 상식', '가끔 재미있는 동물 이야기를 알려 줘요'],
    ['dots', '🔴', '빨간 점 표시', '더보기 목록에 받을 것이 있으면 점으로 알려 줘요'],
    ['quiet', '🔕', '조용히 하기', '상식 알림을 모두 꺼요']
  ];
}
MORE.push({
  id: 'opt', em: '⚙️', n: '편의 설정', d: '자동 받기 · 알림',
  html() {
    let h = '';
    optSummary().forEach(function (o) {
      const on = optOn(o[0]);
      h += `<div class="row"><div class="em">${o[1]}</div><div class="tx"><b>${o[2]}</b><small>${o[3]}</small></div><button data-ot="${o[0]}" class="${on ? '' : 'dis'}">${on ? '켜짐' : '꺼짐'}</button></div>`;
    });
    h += `<p style="text-align:center;font-size:12px;opacity:.75">자동 받기로 받은 보상 ${optData().n}개 · 상식 ${FACTS.length}가지</p>`;
    h += '<button class="btn" data-os="1">🎁 지금 받을 수 있는 것 한꺼번에 받기</button>';
    return h;
  },
  bind(q) {
    q('[data-ot]').forEach(function (b) { b.onclick = function () { optToggle(b.dataset.ot); moreRender(); }; });
    q('[data-os]').forEach(function (b) {
      b.onclick = function () {
        const n = autoSweep();
        if (!n) toast('지금 받을 수 있는 보상이 없어요', 1800);
        moreRender();
      };
    });
  }
});

/* =====================================================================
   ✅ 오늘의 할 일 모음 + 🔮 오늘의 운세
   - 하루에 할 수 있는 활동을 한곳에 모아 보여 주고, 운세로 작은 행운을 줘요
   ===================================================================== */
function todayItems() {
  const items = [];
  const q = S.q ? S.q.list : [];
  items.push({ em: '📜', n: '일일 퀘스트', done: q.length > 0 && q.every(function (x) { return x.done; }), info: q.filter(function (x) { return x.done; }).length + '/' + q.length, to: '가방 › 퀘스트' });
  const wk = wkData();
  items.push({ em: '📅', n: '주간 도전', done: wk.list.every(function (x) { return x.done; }), info: wk.list.filter(function (x) { return x.done; }).length + '/' + wk.list.length, to: 'wk' });
  items.push({ em: '🧩', n: '펫 퀴즈', done: qzToday().done.every(function (x) { return x !== 0; }), info: qzToday().done.filter(function (x) { return x !== 0; }).length + '/3', to: 'qz' });
  items.push({ em: '📮', n: '펫 의뢰', done: ordData().list.every(function (o) { return o.got; }), info: ordData().list.filter(function (o) { return o.got; }).length + '/3', to: 'ord' });
  items.push({ em: '🗺️', n: '보물 지도', done: tsData().found.length >= 3, info: tsData().found.length + '/3', to: 'ts' });
  items.push({ em: '🎡', n: '무료 룰렛', done: !!whData().free, info: whData().free ? '완료' : '1번 가능', to: 'pig' });
  items.push({ em: '🃏', n: '짝 맞추기', done: mmData().plays >= 3, info: mmData().plays + '/3', to: 'mm' });
  items.push({ em: '🎵', n: '소리 따라 하기', done: smData().plays >= 3, info: smData().plays + '/3', to: 'sm' });
  items.push({ em: '🏷️', n: '오늘의 특가', done: dealLeftCount() === 0, info: '남은 ' + dealLeftCount() + '개', to: 'deal' });
  items.push({ em: '🧭', n: '탐험대', done: expData().list.length >= expSlots(), info: expData().list.length + '/' + expSlots(), to: 'exp' });
  items.push({ em: '🏋️', n: '훈련', done: !!trData().job, info: trData().job ? '훈련 중' : '비어 있음', to: 'tr' });
  items.push({ em: '🗓️', n: '출석 도장', done: calData().days.indexOf(+xDay().slice(8, 10)) >= 0, info: '도장 ' + calData().days.length + '개', to: 'cal' });
  return items;
}
// 오늘의 운세: 날짜로 정해지는 행운의 펫 · 장소 · 색
const LUCK_COLORS = ['빨강', '주황', '노랑', '초록', '파랑', '보라', '분홍', '하양'];
const LUCK_LINES = [
  '오늘은 새로운 친구를 만나기 좋은 날이에요!',
  '레이스에서 좋은 기록이 나올 것 같아요.',
  '작은 도움이 큰 보상으로 돌아와요.',
  '알이 뜻밖의 얼굴을 보여 줄지도 몰라요.',
  '조용히 펫과 산책하면 마음이 편안해져요.',
  '오늘은 하늘 고리가 잘 보이는 날이에요.',
  '친구에게 펫 자랑을 하면 기분이 좋아져요.'
];
function luckToday() {
  const rnd = xRand(xHash(xDay() + 'luck'));
  const kinds = PETS.filter(function (p) { return p.egg !== 'rb'; });
  const placeKeys = Object.keys(PLACES);
  return {
    pet: kinds[Math.floor(rnd() * kinds.length)],
    place: PLACES[placeKeys[Math.floor(rnd() * placeKeys.length)]],
    color: LUCK_COLORS[Math.floor(rnd() * LUCK_COLORS.length)],
    num: 1 + Math.floor(rnd() * 9),
    line: LUCK_LINES[Math.floor(rnd() * LUCK_LINES.length)]
  };
}
function luckActive() {
  return !!mainPet && mainPet.p.k === luckToday().pet.k;
}
// 행운의 펫을 꺼내 두면 벅스를 벌 때 +8%
const _lkAddBucks = addBucks;
addBucks = function (n, vipOk) {
  return _lkAddBucks(n > 0 && luckActive() ? n * 1.08 : n, vipOk);
};
MORE.push({
  id: 'today', em: '✅', n: '오늘의 할 일 · 운세', d: '하루 활동 한눈에 보기',
  badge: function () { return !whData().free || qzPending() || tsData().found.length < 3; },
  html() {
    const items = todayItems(), done = items.filter(function (i) { return i.done; }).length, lk = luckToday();
    let h = `<div class="row" style="flex-direction:column;align-items:stretch;background:#312e81"><b>🔮 오늘의 운세</b><small>${lk.line}</small><small>행운의 펫: <b>${lk.pet.em} ${lk.pet.n}</b>${luckActive() ? ' ✅ 함께 다니는 중! 벅스 +8%' : ' (꺼내 두면 벅스 +8%)'}</small><small>행운의 장소: ${lk.place.em} ${lk.place.n} · 행운의 색: ${lk.color} · 행운의 숫자: ${lk.num}</small></div>`;
    h += `<p style="text-align:center;font-size:13px;opacity:.85">오늘 한 일 ${done}/${items.length}</p><div class="xp"><i style="width:${done / items.length * 100}%"></i></div>`;
    items.forEach(function (i) {
      const go = MORE.find(function (m) { return m.id === i.to; });
      h += `<div class="row" style="padding:6px 10px;opacity:${i.done ? .6 : 1}"><div class="em" style="font-size:22px;flex-basis:30px">${i.done ? '✅' : i.em}</div><div class="tx"><b>${i.n}</b><small>${i.info}${go ? '' : ' · ' + i.to}</small></div>${go ? `<button data-td="${i.to}" class="eq">가기</button>` : ''}</div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-td]').forEach(function (b) { b.onclick = function () { moreSub = b.dataset.td; moreRender(); }; });
  }
});

/* =====================================================================
   🔎 이 펫은 누구? · ⚖️ 펫 비교
   - 그림자만 보고 이름 맞히기 (하루 보상 3번)
   - 가진 펫 두 마리의 속도 · 값 · 능력을 비교해요
   ===================================================================== */
function gsData() {
  const d = xs('gs', { d: '', plays: 0, right: 0, best: 0, streak: 0 });
  const day = xDay();
  if (d.d !== day) { d.d = day; d.plays = 0; }
  return d;
}
let gs = null;
function gsNew() {
  const all = PETS.filter(function (p) { return p.egg !== 'rb'; });
  const ans = pick(all), opts = [ans];
  while (opts.length < 4) {
    const c = pick(all);
    if (!opts.some(function (o) { return o.k === c.k; })) opts.push(c);
  }
  opts.sort(function () { return Math.random() - .5; });
  gs = { ans: ans, opts: opts, res: 0, picked: '' };
}
function gsPick(k) {
  if (!gs || gs.res) return false;
  const d = gsData();
  gs.picked = k;
  if (k === gs.ans.k) {
    gs.res = 1;
    d.right++;
    d.streak++;
    if (d.streak > d.best) d.best = d.streak;
    if (d.plays < 6) {
      d.plays++;
      toast('🔎 정답! ' + xGive({ b: 250 + d.streak * 30, x: 6 }), 2400);
    } else {
      toast('🔎 정답! (오늘 보상은 다 받았어요)', 1800);
    }
  } else {
    gs.res = 2;
    d.streak = 0;
    sfx(220, .2);
  }
  saveNow();
  return true;
}
// 비교
function cmpStats(p) {
  const d = PET[p.k];
  const spd = (12 + d.r * 1.8 + p.age * .7 + (p.neon || 0) * 1.5) * (1 + (typeof trMul === 'function' ? trMul(p.id, 'spd') : 0));
  return {
    speed: spd,
    sell: sellPrice(p),
    exp: expPower(p),
    bond: bondLv(p.id),
    age: p.age + (p.neon ? 6 : 0)
  };
}
let cmpA = '', cmpB = '', gsTab = 'guess';
function cmpRow(label, a, b, fmtFn) {
  const win = a > b ? 'a' : a < b ? 'b' : '';
  return `<div class="row" style="padding:6px 10px"><b style="flex:1;text-align:center;color:${win === 'a' ? '#86efac' : '#fff'}">${fmtFn(a)}</b><div class="tx" style="flex:0 0 74px;text-align:center"><small>${label}</small></div><b style="flex:1;text-align:center;color:${win === 'b' ? '#86efac' : '#fff'}">${fmtFn(b)}</b></div>`;
}
MORE.push({
  id: 'gs', em: '🔎', n: '이 펫은 누구? · 비교', d: '그림자 퀴즈 · 펫 비교',
  badge: function () { return gsData().plays < 6; },
  html() {
    let h = '<div class="tabs"><button data-gt="guess" class="' + (gsTab === 'guess' ? 'on' : '') + '">🔎 이 펫은 누구?</button><button data-gt="cmp" class="' + (gsTab === 'cmp' ? 'on' : '') + '">⚖️ 펫 비교</button></div>';
    if (gsTab === 'guess') {
      const d = gsData();
      if (!gs) gsNew();
      h += `<p style="text-align:center;font-size:13px;opacity:.85">오늘 보상 ${d.plays}/6 · 연속 ${d.streak} (최고 ${d.best}) · 정답 ${d.right}</p>`;
      h += `<div style="text-align:center;font-size:90px;margin:6px 0;filter:${gs.res ? 'none' : 'brightness(0)'};transition:filter .3s">${gs.ans.em}</div>`;
      h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + gs.opts.map(function (o) {
        const mark = gs.res && o.k === gs.ans.k ? 'outline:3px solid #86efac;' : gs.picked === o.k && gs.res === 2 ? 'outline:3px solid #ef4444;' : '';
        return `<button class="btn" data-gk="${o.k}" style="margin:0;${mark}">${o.n}</button>`;
      }).join('') + '</div>';
      if (gs.res) h += `<button class="btn p" data-gn="1">다음 문제 ▶</button><p style="text-align:center;font-size:12px;opacity:.8">${gs.ans.n}: ${wikiLore(gs.ans.k)}</p>`;
    } else {
      const A = petById(cmpA), B = petById(cmpB);
      h += '<p style="text-align:center;font-size:12px;opacity:.8">가진 펫 두 마리를 차례로 눌러서 비교해요</p><div class="pgrid">' + S.pets.slice(0, 20).map(function (p) {
        return `<div class="pc ${p.id === cmpA ? 'on' : p.id === cmpB ? 'sel' : ''}" data-cp="${p.id}"><div class="e">${PET[p.k].em}</div><b>${esc(petName(p))}</b>${ageName(p)}</div>`;
      }).join('') + '</div>';
      if (A && B) {
        const a = cmpStats(A), b = cmpStats(B);
        h += `<div style="margin-top:8px"><div class="row" style="padding:6px 10px"><b style="flex:1;text-align:center">${PET[A.k].em} ${esc(petName(A))}</b><div style="flex:0 0 40px;text-align:center">VS</div><b style="flex:1;text-align:center">${PET[B.k].em} ${esc(petName(B))}</b></div>`;
        h += cmpRow('속도', a.speed, b.speed, function (v) { return v.toFixed(1); });
        h += cmpRow('팔 때', a.sell, b.sell, function (v) { return '💰 ' + fmt(v); });
        h += cmpRow('탐험력', a.exp, b.exp, function (v) { return v.toFixed(2); });
        h += cmpRow('친밀도', a.bond, b.bond, function (v) { return v + '단계'; });
        h += cmpRow('성장', a.age, b.age, function (v) { return v >= 6 ? '네온 ' + (v - 6) : v + '단계'; });
        h += '</div>';
      }
    }
    return h;
  },
  bind(q) {
    q('[data-gt]').forEach(function (b) { b.onclick = function () { gsTab = b.dataset.gt; moreRender(); }; });
    q('[data-gk]').forEach(function (b) { b.onclick = function () { gsPick(b.dataset.gk); moreRender(); }; });
    q('[data-gn]').forEach(function (b) { b.onclick = function () { gsNew(); moreRender(); }; });
    q('[data-cp]').forEach(function (b) {
      b.onclick = function () {
        const id = b.dataset.cp;
        if (cmpA === id) cmpA = '';
        else if (cmpB === id) cmpB = '';
        else if (!cmpA) cmpA = id;
        else cmpB = id;
        moreRender();
      };
    });
  }
});

/* =====================================================================
   🎯 위시리스트: 갖고 싶은 것을 골라 두면 얼마나 모았는지 알려 주고, 모으면 알려 줘요
   ===================================================================== */
function wsItems() {
  const items = [];
  EGGS.forEach(function (e) {
    if (e.rbOnly || !e.price) return;
    items.push({ id: 'egg:' + e.id, em: e.em, n: e.n, price: e.price, t: '알' });
  });
  SHOP.forEach(function (s) {
    if (s.once) return;
    items.push({ id: 'shop:' + s.id, em: s.em, n: s.n, price: s.price, t: '상점' });
  });
  items.push({ id: 'talent', em: '🌟', n: '재능 초기화', price: TAL_RESET_COST(), t: '재능' });
  return items;
}
function wsData() {
  return xs('ws', { list: [], told: {}, done: 0 });
}
function wsFind(id) {
  return wsItems().find(function (x) { return x.id === id; });
}
function wsToggle(id) {
  const d = wsData(), i = d.list.indexOf(id);
  if (i >= 0) {
    d.list.splice(i, 1);
    delete d.told[id];
  } else if (d.list.length < 5) {
    d.list.push(id);
  } else {
    toast('위시리스트는 5개까지예요');
    return false;
  }
  saveNow();
  return true;
}
function wsPct(it) {
  return Math.min(100, Math.floor(S.bucks / it.price * 100));
}
function wsReadyList() {
  return wsData().list.map(wsFind).filter(function (it) { return it && S.bucks >= it.price; });
}
XH.tick.push(function () {
  const d = wsData();
  d.list.forEach(function (id) {
    const it = wsFind(id);
    if (!it) return;
    if (S.bucks >= it.price && !d.told[id]) {
      d.told[id] = 1;
      toast('🎯 ' + it.em + ' ' + it.n + ' 살 벅스를 모았어요!', 3200);
      sfx(1000, .1);
    } else if (S.bucks < it.price && d.told[id]) {
      delete d.told[id];
    }
  });
});
// 위시리스트 물건을 직접 사는 지름길 (알 · 상점)
function wsBuy(id) {
  const it = wsFind(id);
  if (!it) return false;
  if (S.bucks < it.price) { toast('💰 벅스가 부족해요'); return false; }
  if (id.indexOf('egg:') === 0) {
    const n0 = S.eggs.length;
    buyEgg(id.slice(4));
    if (S.eggs.length === n0) return false;
  } else if (id.indexOf('shop:') === 0) {
    const s = SHOP.find(function (x) { return x.id === id.slice(5); });
    if (!s) return false;
    S.bucks -= s.price;
    if (s.give) S.inv[s.give[0]] = (S.inv[s.give[0]] || 0) + s.give[1];
    else S.inv[s.id] = (S.inv[s.id] || 0) + 1;
    sfx(1000, .1);
    toast('🛒 ' + s.n + ' 구매!', 1800);
    saveNow();
  } else return false;
  const d = wsData();
  d.done++;
  const i = d.list.indexOf(id);
  if (i >= 0) { d.list.splice(i, 1); delete d.told[id]; }
  return true;
}
MORE.push({
  id: 'ws', em: '🎯', n: '위시리스트', d: '갖고 싶은 것 저금 목표',
  badge: function () { return wsReadyList().length > 0; },
  html() {
    const d = wsData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">💰 ${fmt(S.bucks)} · 고른 목표 ${d.list.length}/5 · 지금까지 장만 ${d.done}번</p>`;
    d.list.forEach(function (id) {
      const it = wsFind(id);
      if (!it) return;
      const pct = wsPct(it);
      h += `<div class="row"><div class="em">${it.em}</div><div class="tx"><b>${it.n}</b><small>💰 ${fmt(it.price)} · ${pct >= 100 ? '살 수 있어요!' : '부족 ' + fmt(it.price - S.bucks)}</small><div class="xp"><i style="width:${pct}%;background:${pct >= 100 ? '#22c55e' : ''}"></i></div></div><button data-wb="${id}" class="${pct >= 100 ? '' : 'dis'}">사기</button><button data-wx="${id}" class="red">✕</button></div>`;
    });
    h += '<h3>목표 고르기</h3><div class="pgrid">' + wsItems().map(function (it) {
      const on = d.list.indexOf(it.id) >= 0;
      return `<div class="pc ${on ? 'on' : ''}" data-wt="${it.id}"><div class="e">${it.em}</div><b>${it.n}</b>💰 ${fmt(it.price)}</div>`;
    }).join('') + '</div>';
    return h;
  },
  bind(q) {
    q('[data-wt]').forEach(function (b) { b.onclick = function () { wsToggle(b.dataset.wt); moreRender(); }; });
    q('[data-wx]').forEach(function (b) { b.onclick = function () { wsToggle(b.dataset.wx); moreRender(); }; });
    q('[data-wb]').forEach(function (b) { b.onclick = function () { wsBuy(b.dataset.wb); moreRender(); }; });
  }
});

/* =====================================================================
   📈 활동 그래프: 최근 7일 동안 번 벅스 · 걸은 거리 · 모은 고리를 막대로 보여 줘요
   - 게임이 켜져 있는 동안 S.st 의 값이 늘어난 만큼을 날짜별로 기록해요
   ===================================================================== */
function grData() {
  return xs('gr', { days: {}, last: null });
}
function grKeep() {
  const d = grData(), keys = Object.keys(d.days).sort();
  while (keys.length > 14) delete d.days[keys.shift()];
}
function grSnap() {
  return { e: S.st.earned, w: S.st.walked, r: S.st.rings, h: S.st.hatched, c: S.st.races };
}
function grTickRun() {
  const d = grData(), now = grSnap(), day = xDay();
  if (!d.last) { d.last = now; return; }
  const row = d.days[day] || (d.days[day] = { e: 0, w: 0, r: 0, h: 0, c: 0 });
  ['e', 'w', 'r', 'h', 'c'].forEach(function (k) {
    const diff = now[k] - d.last[k];
    if (diff > 0) row[k] += diff;
  });
  d.last = now;
  grKeep();
}
let grT = 0;
XH.tick.push(function (dt) {
  grT += dt;
  if (grT < 5) return;
  grT = 0;
  grTickRun();
});
function grLast7() {
  const d = grData(), out = [];
  for (let i = 6; i >= 0; i--) {
    const key = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    const row = d.days[key] || { e: 0, w: 0, r: 0, h: 0, c: 0 };
    out.push({ key: key, label: key.slice(8, 10), e: row.e, w: row.w, r: row.r, h: row.h, c: row.c });
  }
  return out;
}
const GR_METRICS = [
  { id: 'e', em: '💰', n: '번 벅스', col: '#fde047' },
  { id: 'w', em: '🦮', n: '이동 거리(m)', col: '#22d3ee' },
  { id: 'r', em: '💫', n: '하늘 고리', col: '#f0abfc' },
  { id: 'h', em: '🥚', n: '부화', col: '#86efac' },
  { id: 'c', em: '🏁', n: '레이스', col: '#fb923c' }
];
let grMetric = 'e';
MORE.push({
  id: 'gr', em: '📈', n: '활동 그래프', d: '최근 7일 기록',
  html() {
    grTickRun();
    const rows = grLast7(), met = GR_METRICS.find(function (m) { return m.id === grMetric; });
    const max = Math.max(1, Math.max.apply(null, rows.map(function (r) { return r[grMetric]; })));
    const total = rows.reduce(function (a, r) { return a + r[grMetric]; }, 0);
    let h = '<div class="tabs">' + GR_METRICS.map(function (m) {
      return `<button data-gm="${m.id}" class="${m.id === grMetric ? 'on' : ''}">${m.em} ${m.n}</button>`;
    }).join('') + '</div>';
    h += `<p style="text-align:center;font-size:13px">최근 7일 합계 <b>${fmt(total)}</b> · 하루 평균 ${fmt(total / 7)}</p>`;
    h += '<div style="display:flex;align-items:flex-end;gap:6px;height:130px;padding:6px;background:#15123a;border-radius:14px">';
    rows.forEach(function (r) {
      const v = r[grMetric], ht = Math.max(3, Math.round(v / max * 100));
      h += `<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><small style="font-size:10px">${v ? fmt(v) : ''}</small><div style="width:100%;height:${ht}%;background:${met.col};border-radius:6px 6px 2px 2px;opacity:${v ? 1 : .25}"></div></div>`;
    });
    h += '</div><div style="display:flex;gap:6px;padding:0 6px">' + rows.map(function (r) {
      return `<small style="flex:1;text-align:center;opacity:.8">${r.label}일</small>`;
    }).join('') + '</div>';
    h += '<p style="text-align:center;font-size:12px;opacity:.75">게임을 켜 둔 동안 기록돼요</p>';
    return h;
  },
  bind(q) {
    q('[data-gm]').forEach(function (b) { b.onclick = function () { grMetric = b.dataset.gm; moreRender(); }; });
  }
});

/* =====================================================================
   🎖️ 칭호: 업적과 기록으로 얻은 칭호를 골라서 달아요
   ===================================================================== */
const TTL = [
  { id: 'newbie', n: '새내기', em: '🌱', d: '처음부터 가지고 있어요', ok: function () { return true; } },
  { id: 'hatcher', n: '부화 장인', em: '🥚', d: '알 50개 부화', ok: function () { return S.st.hatched >= 50; } },
  { id: 'helper', n: '다정한 주인', em: '💖', d: '펫 할 일 300번', ok: function () { return S.st.needs >= 300; } },
  { id: 'racer', n: '질주하는 자', em: '🏁', d: '레이스 30번 완주', ok: function () { return S.st.races >= 30; } },
  { id: 'champ', n: '챔피언', em: '🏆', d: '레이스 15번 우승', ok: function () { return S.st.wins >= 15; } },
  { id: 'sky', n: '하늘의 곡예사', em: '🌠', d: '하늘 고리 200개', ok: function () { return S.st.rings >= 200; } },
  { id: 'rich', n: '벅스 부자', em: '💰', d: '누적 100만 벅스', ok: function () { return S.st.earned >= 1e6; } },
  { id: 'neon', n: '네온 연구가', em: '✨', d: '네온 펫 3마리', ok: function () { return S.st.neon >= 3; } },
  { id: 'mega', n: '메가 주인', em: '🌈', d: '메가 네온 1마리', ok: function () { return S.st.mega >= 1; } },
  { id: 'dex', n: '도감 박사', em: '📖', d: '도감 25종', ok: function () { return dxCount() >= 25; } },
  { id: 'zoo', n: '동물원장', em: '🦁', d: '펫 30마리', ok: function () { return S.pets.length >= 30; } },
  { id: 'legend', n: '전설의 주인', em: '👑', d: '전설 펫 3마리', ok: function () { return S.pets.filter(function (p) { return PET[p.k].r === 4; }).length >= 3; } },
  { id: 'explorer', n: '탐험왕', em: '🧭', d: '탐험 20번 성공', ok: function () { return expData().done >= 20; } },
  { id: 'quiz', n: '퀴즈 박사', em: '🧩', d: '퀴즈 정답 40번', ok: function () { return qzData().right >= 40; } },
  { id: 'bestie', n: '영원한 단짝', em: '💞', d: '친밀도 10단계 펫', ok: function () { return S.pets.some(function (p) { return bondLv(p.id) >= 10; }); } },
  { id: 'collector', n: '세트 수집왕', em: '🧺', d: '일반 세트 6개', ok: function () { return SETS.filter(setDone).length >= 6; } },
  { id: 'lv50', n: '펫 마스터', em: '🌟', d: '레벨 50', ok: function () { return S.lv >= 50; } },
  { id: 'stk', n: '스티커 왕', em: '🏷️', d: '스티커 쪽 3개 완성', ok: function () { return STK_PAGES.filter(stkPageDone).length >= 3; } },
  { id: 'orders', n: '마을의 해결사', em: '📮', d: '펫 의뢰 30건', ok: function () { return ordData().done >= 30; } },
  { id: 'trainer', n: '명코치', em: '🏋️', d: '훈련 15번 성공', ok: function () { return trData().done >= 15; } },
  { id: 'treasure', n: '보물 사냥꾼', em: '🗺️', d: '보물 20개', ok: function () { return tsData().total >= 20; } },
  { id: 'lucky', n: '행운아', em: '🍀', d: '알 연구소 보장 3번 발동', ok: function () { return labData().pity >= 3; } },
  { id: 'saver', n: '알뜰 주인', em: '🐷', d: '저금통 이자 5,000 받기', ok: function () { return pgData().earned >= 5000; } }
];
function ttlData() {
  return xs('ttl', { eq: 'newbie' });
}
function ttlOwned() {
  return TTL.filter(function (t) { return t.ok(); });
}
function ttlEquip(id) {
  const t = TTL.find(function (x) { return x.id === id; });
  if (!t || !t.ok()) return false;
  ttlData().eq = id;
  saveNow();
  return true;
}
function ttlCurrent() {
  const t = TTL.find(function (x) { return x.id === ttlData().eq; });
  return t && t.ok() ? t : TTL[0];
}
MORE.push({
  id: 'ttl', em: '🎖️', n: '칭호', d: '골라서 달기',
  html() {
    const cur = ttlCurrent();
    let h = `<p style="text-align:center;font-size:15px">지금 칭호: <b>${cur.em} ${cur.n}</b><br><small style="opacity:.8">얻은 칭호 ${ttlOwned().length}/${TTL.length}</small></p>`;
    TTL.forEach(function (t) {
      const own = t.ok();
      h += `<div class="row" style="opacity:${own ? 1 : .55}"><div class="em">${own ? t.em : '🔒'}</div><div class="tx"><b>${t.n}</b><small>${t.d}</small></div><button data-te="${t.id}" class="${own ? (cur.id === t.id ? 'eq' : '') : 'dis'}">${cur.id === t.id ? '착용 중' : own ? '달기' : '잠김'}</button></div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-te]').forEach(function (b) { b.onclick = function () { ttlEquip(b.dataset.te); moreRender(); }; });
  }
});

/* =====================================================================
   ❓ 도움말 + 📤 자랑 카드: 처음 하는 친구를 위한 설명, 그리고 내 기록을 글로 만들어 복사해요
   ===================================================================== */
const HELP = [
  { q: '펫은 어떻게 얻나요?', a: '알 가게에서 알을 사서 부화기에 넣어요. 시간이 지나면 펫이 태어나요. 게임을 꺼도 시간은 흘러요.' },
  { q: '벅스는 어떻게 모으나요?', a: '펫의 할 일을 도와주면 벅스를 받아요. 레이스 · 퀘스트 · 탐험 · 저금통 이자도 있어요.' },
  { q: '펫을 타려면 어떻게 하나요?', a: '탈것 포션을 쓴 펫이 있어야 해요. 펫을 꺼내서 🏇 버튼을 눌러요.' },
  { q: '하늘을 날고 싶어요!', a: '날기 포션을 쓴 펫을 타고 ⬆️ 버튼을 눌러요. 하늘 섬에서는 고리를 모을 수 있어요.' },
  { q: '네온 펫은 어떻게 만드나요?', a: '다 자란 같은 펫 4마리를 네온 동굴에서 합쳐요. 네온 4마리를 또 합치면 메가 네온이 돼요.' },
  { q: '펫이 자라지 않아요', a: '할 일을 도와주면 펫 경험치가 올라요. 성장 사탕이나 훈련소도 도움이 돼요.' },
  { q: '더보기에 빨간 점이 떠요', a: '받을 수 있는 보상이 있다는 뜻이에요. 열어서 받기 버튼을 눌러요. 설정에서 자동 받기도 켤 수 있어요.' },
  { q: '펫을 실수로 팔면 어떡해요?', a: '펫 관리에서 잠금을 걸어 두면 팔 수 없어요. 아끼는 펫은 꼭 잠가 두세요.' },
  { q: '레이스는 어디서 하나요?', a: '오른쪽 아래 레이스 트랙으로 가서 시작해요. 펫을 타고 관문을 순서대로 지나가요.' },
  { q: '친밀도는 무엇인가요?', a: '꺼낸 펫과 함께 다니면 올라요. 높을수록 그 펫이 받는 경험치가 늘어나고 선물도 받아요.' },
  { q: '재능은 어떻게 쓰나요?', a: '레벨이 오르면 점수를 얻어요. 더보기 › 재능에서 원하는 능력에 나눠 줘요.' },
  { q: '저장은 어떻게 되나요?', a: '자동으로 저장돼요. 로그인해서 하면 다른 기기에서도 이어서 할 수 있어요.' }
];
let helpOpen = -1;
function shareText() {
  const cur = ttlCurrent();
  const lines = [
    '🐾 펫 타기 월드 내 기록',
    cur.em + ' ' + cur.n + ' · Lv.' + S.lv,
    '펫 ' + S.pets.length + '마리 · 도감 ' + dxCount() + '/' + dxSpecies().length,
    '전설 펫 ' + S.pets.filter(function (p) { return PET[p.k].r === 4; }).length + '마리 · 네온 ' + S.st.neon + ' · 메가 ' + S.st.mega,
    '레이스 우승 ' + S.st.wins + '번 · 최고 기록 ' + (S.best ? S.best + '초' : '-'),
    '업적 ' + achCount() + '/' + PR_ACH.length + ' · 스티커 ' + stkAll().filter(function (i) { return stkData().have[i.k]; }).length + '/' + stkAll().length
  ];
  return lines.join('\n');
}
function shareCopy() {
  const t = shareText();
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t);
      toast('📤 복사했어요! 친구에게 붙여넣기 해요', 2400);
      return true;
    }
  } catch (e) { /* 복사 권한 없음 */ }
  toast('복사할 수 없어요. 글을 길게 눌러서 복사해요', 2600);
  return false;
}
MORE.push({
  id: 'help', em: '❓', n: '도움말 · 자랑 카드', d: '자주 묻는 질문 · 기록 복사',
  html() {
    let h = '<h3>📤 내 자랑 카드</h3><div class="row" style="flex-direction:column;align-items:stretch;user-select:text"><pre style="margin:0;white-space:pre-wrap;font-family:inherit;font-size:13px;user-select:text">' + esc(shareText()) + '</pre><button class="btn g" data-hs="1">복사하기</button></div><h3>❓ 자주 묻는 질문</h3>';
    HELP.forEach(function (x, i) {
      h += `<div class="row" style="flex-direction:column;align-items:stretch;cursor:pointer" data-hq="${i}"><b>${helpOpen === i ? '▼' : '▶'} ${x.q}</b>${helpOpen === i ? '<small style="margin-top:4px;font-size:13px">' + x.a + '</small>' : ''}</div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-hq]').forEach(function (b) { b.onclick = function () { helpOpen = helpOpen === +b.dataset.hq ? -1 : +b.dataset.hq; moreRender(); }; });
    q('[data-hs]').forEach(function (b) { b.onclick = function () { shareCopy(); }; });
  }
});

/* =====================================================================
   🎁 하루 올클리어 보너스 + 업적 · 퀴즈 추가
   - 오늘의 할 일 모음에서 8개 이상 끝내면 보너스를 받아요 (하루 한 번)
   ===================================================================== */
const ALLCLEAR_MIN = 8;
const ALLCLEAR_RW = { b: 6000, x: 120, inv: { grow: 1, food: 5 } };
function acData() {
  const d = xs('ac', { d: '', got: 0, total: 0 });
  const day = xDay();
  if (d.d !== day) { d.d = day; d.got = 0; }
  return d;
}
function acDone() {
  return todayItems().filter(function (i) { return i.done; }).length;
}
function acReady() {
  return !acData().got && acDone() >= ALLCLEAR_MIN;
}
function acClaim() {
  if (!acReady()) return false;
  const d = acData();
  d.got = 1;
  d.total++;
  banner('🎁 오늘 할 일 클리어!', '#fde047', 2600);
  toast('🎁 올클리어 보너스! ' + xGive(ALLCLEAR_RW), 3400);
  award(2);
  return true;
}
const _acToday = MORE.find(function (m) { return m.id === 'today'; });
const _acHtml = _acToday.html, _acBind = _acToday.bind, _acBadge = _acToday.badge;
_acToday.badge = function () { return acReady() || _acBadge(); };
_acToday.html = function () {
  const d = acData();
  let h = `<button class="btn ${acReady() ? 'p' : ''}" data-ac="1" style="margin:0 0 8px;${acReady() || d.got ? '' : 'opacity:.55'}">${d.got ? '✅ 오늘 올클리어 보너스 받음' : '🎁 ' + ALLCLEAR_MIN + '개 이상 끝내면 보너스 (' + acDone() + '/' + ALLCLEAR_MIN + ') · ' + xRw(ALLCLEAR_RW)}</button>`;
  return h + _acHtml();
};
_acToday.bind = function (q) {
  _acBind(q);
  q('[data-ac]').forEach(function (b) { b.onclick = function () { acClaim(); moreRender(); }; });
};
[
  { id: 'wk1', em: '📅', n: '주간 도전 완주', d: '주간 보너스 2번 받기', v: () => xs('wkAll', { n: 0 }).n, g: 2, r: { b: 12000 } },
  { id: 'od10', em: '📮', n: '심부름꾼', d: '펫 의뢰 10건 완료', v: () => ordData().done, g: 10, r: { b: 12000 } },
  { id: 'od50', em: '📮', n: '마을의 해결사', d: '펫 의뢰 50건 완료', v: () => ordData().done, g: 50, r: { b: 60000, inv: { age: 1 } } },
  { id: 'ts30', em: '🗺️', n: '보물 사냥꾼', d: '보물 30개 찾기', v: () => tsData().total, g: 30, r: { b: 20000 } },
  { id: 'tr20', em: '🏋️', n: '열혈 코치', d: '훈련 20번 성공', v: () => trData().done, g: 20, r: { b: 25000, inv: { grow: 2 } } },
  { id: 'mm10', em: '🃏', n: '기억력 천재', d: '짝 맞추기 10번 성공', v: () => mmData().wins, g: 10, r: { b: 8000 } },
  { id: 'gs20', em: '🔎', n: '그림자 탐정', d: '이 펫은 누구? 20번 정답', v: () => gsData().right, g: 20, r: { b: 8000 } },
  { id: 'sk10', em: '🏷️', n: '스티커 수집가', d: '스티커 10종 모으기', v: () => stkAll().filter(i => stkData().have[i.k]).length, g: 10, r: { b: 9000 } },
  { id: 'sk30', em: '🏷️', n: '스티커 마스터', d: '스티커 30종 모으기', v: () => stkAll().filter(i => stkData().have[i.k]).length, g: 30, r: { b: 60000, inv: { neonp: 1 } } },
  { id: 'pg1', em: '🐷', n: '알뜰 저금왕', d: '저금통 이자 10,000 받기', v: () => pgData().earned, g: 1e4, r: { b: 10000 } },
  { id: 'ac7', em: '🎁', n: '성실한 주인', d: '올클리어 7번', v: () => acData().total, g: 7, r: { b: 30000, inv: { age: 1 } } },
  { id: 'ws5', em: '🎯', n: '계획적인 주인', d: '위시리스트로 5번 장만', v: () => wsData().done, g: 5, r: { b: 8000 } }
].forEach(function (x) { PR_ACH.push(x); });
[
  { q: '펫을 꺼내 두면 벅스가 늘어나는 운세는?', a: ['오늘의 행운의 펫', '아무 펫', '알', '전설 펫만'], c: 0, e: '오늘의 운세에서 알려 주는 행운의 펫을 꺼내 두면 벅스를 벌 때 +8%예요.' },
  { q: '위시리스트에 담을 수 있는 목표는 몇 개일까요?', a: ['5개', '1개', '20개', '제한 없음'], c: 0, e: '최대 5개까지 고를 수 있어요.' },
  { q: '저금통 이자는 하루에 얼마일까요?', a: ['1%', '10%', '50%', '0%'], c: 0, e: '하루 1%이고, 맡긴 벅스의 10%까지만 쌓여요.' },
  { q: '훈련소에서 올릴 수 없는 능력은?', a: ['지능', '속도', '체력', '매력'], c: 0, e: '속도 · 체력 · 매력 세 가지를 훈련해요.' },
  { q: '스티커가 가장 잘 나오는 때는?', a: ['레이스 1등 · 의뢰 · 탐험', '가만히 있을 때', '펫을 팔 때', '로그아웃'], c: 0, e: '활동을 마칠 때 일정한 확률로 나와요.' }
].forEach(function (x) { QZ.push(x); });

const _acWkBonus = wkBonusClaim;
wkBonusClaim = function () {
  const ok = _acWkBonus();
  if (ok) xs('wkAll', { n: 0 }).n++;
  return ok;
};
[
  { q: '출석 달력에서 28일 보상으로 받는 특별한 것은?', a: ['네온 포션', '먹이 1개', '물 1병', '없다'], c: 0, e: '28일을 채우면 네온 포션과 큰 보상을 받아요.' },
  { q: '알 연구소 보장은 몇 번 연속으로 못 나오면 켜질까요?', a: ['25번', '3번', '1번', '100번'], c: 0, e: '영웅 이상이 25번 연속 안 나오면 다음 부화는 보장이에요.' },
  { q: '펫 의뢰는 얼마나 자주 바뀔까요?', a: ['하루마다', '일주일마다', '바뀌지 않는다', '레벨마다'], c: 0, e: '날짜가 바뀌면 새 의뢰 3건이 나와요.' },
  { q: '친밀도 간식은 하루에 몇 번 줄 수 있을까요?', a: ['펫마다 5번', '1번', '제한 없음', '10번'], c: 0, e: '펫 한 마리당 하루 5번까지 줄 수 있어요.' },
  { q: '펫 탐험의 보물이 커지는 조건이 아닌 것은?', a: ['펫 이름이 길다', '높은 등급', '다 자란 펫', '네온 펫'], c: 0, e: '등급 · 나이 · 네온 · 체력 훈련이 보물을 키워 줘요.' },
  { q: '주간 이벤트는 언제 바뀔까요?', a: ['월요일', '매일 밤', '한 달마다', '바뀌지 않는다'], c: 0, e: '주간 도전과 같은 월요일에 이벤트도 바뀌어요.' },
  { q: '잠금을 건 펫은?', a: ['팔 수 없다', '더 빨리 자란다', '탐험만 간다', '사라진다'], c: 0, e: '잠금을 풀 때까지 팔 수 없어요.' },
  { q: '자동 받기를 켜면?', a: ['보상을 대신 받아 준다', '펫이 자란다', '벅스가 두 배', '레이스가 빨라진다'], c: 0, e: '20초마다 받을 수 있는 보상을 대신 받아 줘요.' },
  { q: '룰렛의 무료 횟수는?', a: ['하루 1번', '한 달 1번', '무제한', '없다'], c: 0, e: '하루에 한 번 무료이고 추가는 벅스로 돌려요.' },
  { q: '다음 중 스티커 쪽 이름이 아닌 것은?', a: ['우주 쪽', '봄 쪽', '바다 쪽', '마법 쪽'], c: 0, e: '봄 · 바다 · 하늘 · 간식 · 마법 쪽이 있어요.' }
].forEach(function (x) { QZ.push(x); });

/* =====================================================================
   🌦️ 날씨: 맑음 · 흐림 · 비 · 눈 · 무지개 (낚시와 텃밭에 영향을 줘요)
   ===================================================================== */
const { FISH, FISH_WEIGHT, RODS, CROPS, PLOT_PRICES, RECIPES, BUFFS, WEATHER, COURSES } = D;
const wx = { id: 'clear', left: 160, next: 'cloudy', k: 0 };
const WX_N = 700;
const wxPts = (() => {
  const g = new THREE.BufferGeometry(), a = new Float32Array(WX_N * 3);
  for (let i = 0; i < WX_N; i++) { a[i * 3] = rnd(-30, 30); a[i * 3 + 1] = rnd(0, 30); a[i * 3 + 2] = rnd(-30, 30); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xbae6fd, size: .22, transparent: true, opacity: .85, depthWrite: false }));
  pts.visible = false;
  pts.frustumCulled = false;
  scene.add(pts);
  return pts;
})();
const rainbowArc = (() => {
  const g = new THREE.Group();
  ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6'].forEach((c, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(150 - i * 4, 2, 5, 48, Math.PI), basic(c, { transparent: true, opacity: .55, fog: false }));
    g.add(m);
  });
  g.visible = false;
  scene.add(g);
  return g;
})();
const wxDef = id => WEATHER.find(w => w.id === id) || WEATHER[0];
function wxRoll(prev) {
  const pool = WEATHER.filter(w => w.id !== prev && (w.id !== 'rainbow' || prev === 'rain'));
  const list = prev === 'rain' ? pool.map(w => Object.assign({}, w, w.id === 'rainbow' ? { w: 60 } : {})) : pool;
  let x = Math.random() * list.reduce((a, w) => a + w.w, 0);
  for (const w of list) { x -= w.w; if (x <= 0) return w.id; }
  return 'clear';
}
function wxSet(id) {
  wx.id = wxDef(id).id;
  wx.left = wx.id === 'rainbow' ? rnd(70, 110) : rnd(120, 220);
  wx.next = wxRoll(wx.id);
  wxPts.visible = wx.id === 'rain' || wx.id === 'snow';
  wxPts.material.color.set(wx.id === 'snow' ? 0xffffff : 0x93c5fd);
  wxPts.material.size = wx.id === 'snow' ? .34 : .2;
  rainbowArc.visible = wx.id === 'rainbow';
  if (wx.id === 'rainbow') rainbowArc.position.set(P.x, -10, P.z - 160);
  if (wx.id === 'rain') farmRainWater();
  wxChip();
}
function wxFrame(dt) {
  wx.k += dt;
  if (!wxPts.visible) return;
  const a = wxPts.geometry.attributes.position, arr = a.array, snow = wx.id === 'snow';
  const fall = (snow ? 4 : 24) * dt;
  for (let i = 0; i < WX_N; i++) {
    arr[i * 3 + 1] -= fall;
    if (snow) arr[i * 3] += Math.sin(wx.k * 2 + i) * dt;
    if (arr[i * 3 + 1] < 0) { arr[i * 3 + 1] = 30; arr[i * 3] = rnd(-30, 30); }
  }
  a.needsUpdate = true;
  wxPts.position.set(P.x, P.y, P.z);
}
const _wxDay = updateDay;
const WX_GREY = new THREE.Color(0x94a3b8);
updateDay = function (dt) {
  _wxDay(dt);
  const dim = wx.id === 'rain' ? .55 : wx.id === 'snow' ? .4 : wx.id === 'cloudy' ? .3 : 0;
  if (!dim || !scene.background) return;
  scene.background.lerp(WX_GREY, dim);
  scene.fog.color.copy(scene.background);
  sun.intensity *= 1 - dim * .6;
};
const wxChipEl = (() => {
  const el = document.createElement('div');
  el.className = 'chip';
  el.id = 'wxChip';
  el.style.cssText = 'font-size:12px;pointer-events:auto;cursor:pointer';
  $('hud').appendChild(el);
  el.onclick = () => { const w = wxDef(wx.id); toast(w.em + ' ' + w.n + ' · ' + w.d + ' · 다음 날씨 ' + wxDef(wx.next).em, 3200); };
  return el;
})();
const buffChipEl = (() => {
  const el = document.createElement('div');
  el.className = 'chip';
  el.id = 'buffChip';
  el.style.cssText = 'font-size:12px;display:none';
  $('hud').appendChild(el);
  return el;
})();
function wxChip() { const w = wxDef(wx.id); wxChipEl.textContent = w.em + ' ' + w.n; }
XH.tick.push(dt => {
  wx.left -= dt;
  if (wx.left > 0) return;
  wxSet(wx.next);
  const w = wxDef(wx.id);
  toast(w.em + ' 날씨가 바뀌었어요: ' + w.n + ' · ' + w.d, 3200);
});

/* =====================================================================
   🍀 요리 버프: 남은 시간은 저장되고, 게임을 하는 동안에만 줄어요
   ===================================================================== */
function cookData() { return xs('cook', { dish: {}, buff: {}, made: 0, ate: 0, by: {} }); }
const buffOn = k => (cookData().buff[k] || 0) > 0;
function buffAdd(k, sec) {
  const d = cookData();
  const keys2 = k === 'all' ? Object.keys(BUFFS) : [k];
  keys2.forEach(x => { d.buff[x] = Math.min(1800, (d.buff[x] || 0) + sec); });
  buffChip();
}
function buffTime(s) { s = Math.ceil(s); return s >= 60 ? Math.floor(s / 60) + '분 ' + (s % 60) + '초' : s + '초'; }
function buffChip() {
  const d = cookData();
  const on = Object.keys(BUFFS).filter(k => d.buff[k] > 0);
  const t = on.map(k => BUFFS[k].em + Math.ceil(d.buff[k]) + 's').join(' ');
  buffChipEl.style.display = on.length ? 'block' : 'none';
  if (buffChipEl.textContent !== t) buffChipEl.textContent = t;
}
XH.tick.push(dt => {
  const d = cookData();
  for (const k in d.buff) {
    if (!(d.buff[k] > 0)) continue;
    d.buff[k] = Math.max(0, d.buff[k] - dt);
    if (!d.buff[k] && BUFFS[k]) toast(BUFFS[k].em + ' ' + BUFFS[k].n + ' 효과가 끝났어요', 2000);
  }
  buffChip();
});
const _lzBucks = addBucks;
addBucks = function (n, vipOk) {
  const m = 1 + (buffOn('coin') ? .2 : 0) + (wx.id === 'rainbow' ? .15 : 0);
  return _lzBucks(n > 0 ? n * m : n, vipOk);
};
const _lzPetXp = petXp;
petXp = function (p, v) { _lzPetXp(p, buffOn('xp') ? Math.round(v * 1.3) : v); };
const _lzPlayer = updatePlayer;
updatePlayer = function (dt) {
  const ox = P.x, oz = P.z;
  _lzPlayer(dt);
  if (!buffOn('speed') || !P.moving) return;
  const dx = P.x - ox, dz = P.z - oz;
  if (Math.hypot(dx, dz) > 3) return;
  P.x += dx * .2; P.z += dz * .2;
  if (P.y < 3) collideSolids(P, P.ride ? 1 : .45);
};
const _lzJump = jumpPress;
jumpPress = function () {
  const was = P.ground;
  _lzJump();
  if (was && !P.ground && P.vy > 0 && buffOn('jump')) P.vy *= 1.16;
};
function magnetPull(dt) {
  const on = buffOn('magnet');
  for (const c of COINS) {
    if (c.star) continue;
    if (c.home && (c.t > 0 || !on)) {
      c.x = c.home[0]; c.z = c.home[1]; c.home = null;
      c.m.position.x = c.x; c.m.position.z = c.z;
      continue;
    }
    if (!on || c.t > 0 || P.y > 5) continue;
    const dx = P.x - c.x, dz = P.z - c.z, d = Math.hypot(dx, dz);
    if (d > 11 || d < .1) continue;
    if (!c.home) c.home = [c.x, c.z];
    const step = Math.min(d, 16 * dt);
    c.x += dx / d * step; c.z += dz / d * step;
    c.m.position.x = c.x; c.m.position.z = c.z;
  }
}

/* =====================================================================
   🎣 낚시: 연못과 해변에서 던지기 → 입질 → 챔질 → 줄 당기기
   ===================================================================== */
{
  const p = PLACES.pond;
  const water = mesh(new THREE.CircleGeometry(11, 36), mat('#0ea5e9'), 1, 1, 1, p.x, .09, p.z);
  water.rotation.x = -Math.PI / 2;
  const rim = mesh(new THREE.TorusGeometry(11.2, .45, 6, 40), mat('#a8a29e'), 1, 1, 1, p.x, .12, p.z);
  rim.rotation.x = Math.PI / 2;
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.28 + .3, r = 5 + (i % 3) * 2;
    mesh(CYL, mat('#16a34a'), 1.3, .06, 1.3, p.x + Math.cos(a) * r, .13, p.z + Math.sin(a) * r);
    if (i % 3 === 0) mesh(SPH, mat('#f9a8d4'), .45, .35, .45, p.x + Math.cos(a) * r, .3, p.z + Math.sin(a) * r);
  }
  mesh(BOX, mat('#92400e'), 3, .3, 6, p.x - 10.5, .3, p.z);
  const l = label('🎣 낚시 연못', '#bae6fd', 7);
  l.position.set(p.x, 7, p.z);
  scene.add(l);
}
function fishData() { return xs('fish', { bag: {}, dex: {}, rod: 0, total: 0, sold: 0, miss: 0, big: 0 }); }
const fishDef = id => FISH.find(f => f.id === id);
const rodNow = () => RODS[clamp(fishData().rod | 0, 0, RODS.length - 1)];
function fishWhere() {
  if (P.y > 3) return '';
  if (dist2(P.x, P.z, PLACES.pond.x, PLACES.pond.z) < PLACES.pond.r + 2) return 'pond';
  return inPlace('beach') ? 'beach' : '';
}
function fishPool(at, night, weather) {
  return FISH.filter(f => (f.at === at || f.at === 'both') && (f.when === 'any' || (f.when === 'night') === night) && (!f.wx || f.wx === weather));
}
function fishWeight(f) {
  let w = FISH_WEIGHT[f.r];
  if (f.r >= 2) w *= rodNow().luck * (buffOn('luck') ? 1.6 : 1);
  if (f.wx) w *= 2.5;
  return w;
}
function fishRoll(at) {
  const pool = fishPool(at, isNightNow(), wx.id);
  let x = Math.random() * pool.reduce((a, f) => a + fishWeight(f), 0);
  for (const f of pool) { x -= fishWeight(f); if (x <= 0) return f; }
  return pool[0];
}
let fg = null;
(function buildFishUi() {
  const ov = document.createElement('div');
  ov.className = 'ov'; ov.id = 'ovFish';
  ov.innerHTML = '<div class="card" style="max-width:420px;text-align:center"><h2 id="fgTitle">🎣 낚시</h2><div id="fgIcon" style="font-size:64px;line-height:1.2">🎣</div><p id="fgMsg" style="min-height:40px;font-weight:800;margin:6px 0"></p>'
    + '<div id="fgBars" style="display:none;text-align:left;font-size:12px">줄의 팽팽함 (빨간 곳까지 가면 끊어져요)<div class="xp" style="height:16px;position:relative"><i id="fgTen" style="background:#22c55e"></i></div>끌어온 거리<div class="xp" style="height:16px"><i id="fgProg" style="background:#38bdf8"></i></div></div>'
    + '<button class="btn p" id="fgBtn" style="padding:20px;font-size:20px;touch-action:none">던지기</button><button class="btn" id="fgBook">📘 물고기 수첩</button><button class="btn" id="fgClose">그만하기</button></div>';
  document.body.appendChild(ov);
  const b = $('fgBtn');
  b.addEventListener('pointerdown', e => { e.preventDefault(); fishPress(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => { if (fg) fg.hold = false; }));
  $('fgClose').onclick = () => { fg = null; closeAll(); };
  $('fgBook').onclick = () => { fg = null; openSub('fish'); };
})();
function openSub(id) { moreSub = id; openMore(); }
function fishOpen() {
  const at = fishWhere();
  if (!at) return toast('🎣 낚시 연못이나 남쪽 해변에서 낚시할 수 있어요');
  if (race.on) return toast('🏁 레이스 중에는 낚시할 수 없어요');
  closeAll();
  fg = { at, state: 'idle', t: 0, hold: false, fish: null, ten: .3, prog: 0, slack: 0, pull: 1, pullT: 0, msg: '던지기 버튼을 눌러요!', icon: '🎣' };
  $('ovFish').classList.add('on');
  $('fgTitle').textContent = at === 'pond' ? '🎣 연못 낚시' : '🎣 바다 낚시';
  fishDraw();
}
function fishPress() {
  if (!fg) return;
  if (fg.state === 'idle' || fg.state === 'done') {
    fg.state = 'wait';
    const quick = wx.id === 'rain' || wx.id === 'cloudy' ? .7 : 1;
    fg.t = rnd(1.8, 5.5) * quick;
    fg.msg = '찌를 지켜보는 중… (너무 빨리 당기지 마요)';
    fg.icon = '🌊';
    sfx(420, .1, 'triangle');
  } else if (fg.state === 'wait') {
    fishEnd(false, '너무 빨랐어요! 물고기가 놀라 도망갔어요');
  } else if (fg.state === 'bite') {
    fg.state = 'reel';
    fg.fish = fishRoll(fg.at);
    fg.ten = .35; fg.prog = .12; fg.slack = 0; fg.hold = true;
    fg.msg = '걸렸다! 누르면 당기고, 떼면 풀어 줘요';
    fg.icon = '❗';
    sfx(880, .1);
  } else if (fg.state === 'reel') fg.hold = true;
  fishDraw();
}
function fishEnd(ok, msg) {
  if (!fg) return;
  fg.state = 'done';
  fg.hold = false;
  fg.msg = msg;
  if (!ok) { fg.icon = '💨'; fishData().miss++; sfx(220, .2, 'sawtooth', .04); }
  fishDraw();
}
function fishCatch(f) {
  const d = fishData();
  const roll = Math.pow(Math.random(), buffOn('luck') ? 1.2 : 1.8);
  const size = Math.round((f.size[0] + (f.size[1] - f.size[0]) * roll) * 10) / 10;
  const e = d.dex[f.id] || { n: 0, max: 0 };
  const first = !e.n, record = size > e.max;
  e.n++;
  if (record) e.max = size;
  d.dex[f.id] = e;
  d.bag[f.id] = (d.bag[f.id] || 0) + 1;
  d.total++;
  if (size > f.size[0] + (f.size[1] - f.size[0]) * .85) d.big++;
  addXp(4 + f.r * 5);
  if (mainPet) petXp(mainPet.p, 6 + f.r * 8);
  lzEvent('fish', 1);
  if (f.r >= 3) { banner(f.em + ' ' + f.n + '!', RAR[f.r].c, 2400); jnAdd('🎣', f.n + ' ' + size + 'cm'); }
  jingle();
  saveNow();
  return { first, record, size };
}
function fishStep(dt) {
  if (!fg) return;
  if (!$('ovFish').classList.contains('on')) { fg = null; return; }
  if (fg.state === 'wait') {
    fg.t -= dt;
    if (fg.t <= 0) { fg.state = 'bite'; fg.t = 1.3; fg.msg = '❗ 입질! 지금 챔질!'; fg.icon = '❗'; sfx(1400, .15); fishDraw(); }
  } else if (fg.state === 'bite') {
    fg.t -= dt;
    if (fg.t <= 0) fishEnd(false, '놓쳤어요… 입질이 오면 바로 눌러요');
  } else if (fg.state === 'reel') {
    const f = fg.fish, ease = rodNow().ease;
    fg.pullT -= dt;
    if (fg.pullT <= 0) { fg.pullT = rnd(.5, 1.3); fg.pull = Math.random() < .35 ? 1.7 : rnd(.5, 1); }
    const force = f.pull * fg.pull;
    if (fg.hold) {
      fg.ten += (.2 + .34 * force) * ease * dt;
      fg.prog += (.34 - f.pull * .08) * (fg.pull > 1.4 ? .45 : 1) * dt;
    } else {
      fg.ten -= .75 * dt;
      fg.prog -= .06 * f.pull * dt;
    }
    fg.ten = Math.max(0, fg.ten);
    fg.slack = fg.ten < .04 ? fg.slack + dt : 0;
    fg.icon = fg.pull > 1.4 ? '💥' : '🐟';
    if (fg.ten >= 1) return fishEnd(false, '💔 줄이 끊어졌어요! 힘이 셀 때는 손을 떼요');
    if (fg.slack > 2.2 || fg.prog <= 0) return fishEnd(false, '줄이 너무 느슨해서 빠져나갔어요');
    if (fg.prog >= 1) {
      const r = fishCatch(f);
      fg.icon = f.em;
      fg.prog = 1;
      return fishEnd(true, f.n + ' ' + r.size + 'cm · ' + RAR[f.r].n + (r.first ? ' · 🆕 수첩 등록!' : r.record ? ' · 📏 최고 기록!' : ''));
    }
    fishDraw();
  }
}
function fishDraw() {
  if (!fg) return;
  $('fgIcon').textContent = fg.icon;
  $('fgMsg').textContent = fg.msg;
  $('fgBars').style.display = fg.state === 'reel' ? 'block' : 'none';
  const t = $('fgTen');
  t.style.width = Math.min(100, fg.ten * 100) + '%';
  t.style.background = fg.ten > .75 ? '#ef4444' : fg.ten > .5 ? '#facc15' : '#22c55e';
  $('fgProg').style.width = clamp(fg.prog * 100, 0, 100) + '%';
  const label2 = { idle: '던지기', wait: '기다려요…', bite: '❗ 챔질!', reel: '꾹 눌러 당기기', done: '다시 던지기' }[fg.state];
  if ($('fgBtn').textContent !== label2) $('fgBtn').textContent = label2;
}
function fishSell(id) {
  const d = fishData(), f = fishDef(id), n = d.bag[id] || 0;
  if (!f || n <= 0) return 0;
  const v = addBucks(f.sell * n, false);
  d.bag[id] = 0;
  d.sold += n;
  toast(f.em + ' ' + f.n + ' ' + n + '마리 판매 💰 +' + fmt(v));
  saveNow();
  return v;
}
function fishFeed(id) {
  const d = fishData(), f = fishDef(id);
  if (!f || !(d.bag[id] > 0)) return false;
  if (!mainPet) { toast('펫을 먼저 꺼내요'); return false; }
  if (mainPet.p.age >= 5) { toast('다 자란 펫은 간식이 필요 없어요'); return false; }
  d.bag[id]--;
  petXp(mainPet.p, 15 + f.r * 30);
  mainPet.emote = 1;
  if (need && need.n.k === 'hungry') needProgress(1);
  toast(f.em + ' ' + PET[mainPet.p.k].n + '가 맛있게 먹었어요!');
  saveNow();
  return true;
}
function rodBuy() {
  const d = fishData(), next = RODS[d.rod + 1];
  if (!next) return false;
  if (S.bucks < next.price) { toast('💰 벅스가 부족해요'); return false; }
  S.bucks -= next.price;
  d.rod++;
  jingle();
  toast(next.em + ' ' + next.n + ' 장만!');
  saveNow();
  return true;
}
let fishTab = 'pond';
MORE.push({
  id: 'fish', em: '🎣', n: '물고기 수첩', d: '낚은 물고기 · 낚싯대',
  html() {
    const d = fishData(), rod = rodNow(), next = RODS[d.rod + 1];
    const got = FISH.filter(f => d.dex[f.id]).length;
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">발견 ${got}/${FISH.length}종 · 낚은 수 ${d.total} · 놓친 수 ${d.miss}</p>`;
    h += `<div class="row"><div class="em">${rod.em}</div><div class="tx"><b>${rod.n}</b><small>${next ? '다음: ' + next.n + ' (줄이 덜 팽팽 · 희귀 확률↑)' : '최고의 낚싯대예요'}</small></div>${next ? `<button data-rod="1" class="${S.bucks >= next.price ? '' : 'dis'}">💰 ${fmt(next.price)}</button>` : ''}</div>`;
    h += '<div class="tabs">' + [['pond', '🎣 연못'], ['beach', '🏖️ 바다'], ['bag', '🧺 바구니']].map(([k, n]) => `<button data-ft="${k}" class="${fishTab === k ? 'on' : ''}">${n}</button>`).join('') + '</div>';
    const list = fishTab === 'bag' ? FISH.filter(f => d.bag[f.id] > 0) : FISH.filter(f => f.at === fishTab || f.at === 'both');
    if (!list.length) h += '<p style="text-align:center;opacity:.8">바구니가 비어 있어요</p>';
    list.forEach(f => {
      const e = d.dex[f.id], n = d.bag[f.id] || 0;
      const cond = (f.when === 'day' ? '☀️ 낮' : f.when === 'night' ? '🌙 밤' : '🕐 언제나') + (f.wx ? ' · ' + wxDef(f.wx).em + ' ' + wxDef(f.wx).n : '');
      const info = e ? '최대 ' + e.max + 'cm · ' + e.n + '번 · 바구니 ' + n : cond;
      h += `<div class="row" style="${e ? '' : 'opacity:.6'}"><div class="em">${e ? f.em : '❓'}</div><div class="tx"><b style="color:${RAR[f.r].c}">${e ? f.n : '???'}</b><small>${info}</small></div>`;
      if (fishTab === 'bag') h += `<button data-ff="${f.id}" class="eq">먹이기</button><button data-fs="${f.id}">팔기 ${fmt(f.sell * n)}</button>`;
      h += '</div>';
    });
    return h;
  },
  bind(q) {
    q('[data-ft]').forEach(b => { b.onclick = () => { fishTab = b.dataset.ft; moreRender(); }; });
    q('[data-fs]').forEach(b => { b.onclick = () => { fishSell(b.dataset.fs); moreRender(); }; });
    q('[data-ff]').forEach(b => { b.onclick = () => { fishFeed(b.dataset.ff); moreRender(); }; });
    q('[data-rod]').forEach(b => { b.onclick = () => { rodBuy(); moreRender(); }; });
  }
});
CTX_EXTRA.push(L => {
  if (fishWhere() && !race.on) L.push(['fish', '🎣 낚시하기', fishOpen, 'b2']);
});

/* =====================================================================
   🥕 텃밭: 씨앗을 심고 물을 주면 실제 시간이 흘러 자라요 (게임을 꺼도)
   ===================================================================== */
const cropDef = id => CROPS.find(c => c.id === id);
function farmData() {
  const d = xs('farm', { plots: [], open: 4, bag: {}, harvest: 0, planted: 0, sel: 'carrot' });
  d.open = clamp(d.open | 0, 4, PLOT_PRICES.length);
  while (d.plots.length < PLOT_PRICES.length) d.plots.push(null);
  return d;
}
const plotPos = i => ({ x: PLACES.farm.x + ((i % 4) - 1.5) * 5, z: PLACES.farm.z + (Math.floor(i / 4) - 1) * 5 });
const PLOT_MESH = [];
{
  const p = PLACES.farm;
  for (let i = 0; i < PLOT_PRICES.length; i++) {
    const at = plotPos(i);
    const soil = mesh(BOX, mat('#a8a29e'), 3.8, .24, 3.8, at.x, .12, at.z);
    const crop = new THREE.Group();
    crop.position.set(at.x, .24, at.z);
    scene.add(crop);
    const parts = [];
    for (const [dx, dz] of [[-.9, -.9], [.9, -.9], [0, 0], [-.9, .9], [.9, .9]]) {
      const stem = mesh(CON, mat('#16a34a'), .7, 1, .7, dx, .5, dz, crop);
      const fruit = mesh(SPH, mat('#f97316'), .6, .6, .6, dx, 1.05, dz, crop);
      parts.push({ stem, fruit });
    }
    crop.visible = false;
    PLOT_MESH.push({ soil, crop, parts, sig: '' });
  }
  for (const sx of [-1, 1]) {
    mesh(BOX, mat('#92400e'), .35, 1, 17, p.x + sx * 11.4, .5, p.z);
    mesh(BOX, mat('#92400e'), 8, 1, .35, p.x + sx * 7.4, .5, p.z + 8.6);
  }
  mesh(BOX, mat('#92400e'), 23, 1, .35, p.x, .5, p.z - 8.6);
  const l = label('🥕 텃밭', '#bbf7d0', 6);
  l.position.set(p.x, 7, p.z - 8);
  scene.add(l);
}
function plotLeft(pl) {
  if (!pl) return 0;
  const c = cropDef(pl.c);
  if (!c) return 0;
  const need2 = c.sec * (pl.w ? .7 : 1);
  return Math.max(0, need2 - (Date.now() - pl.t) / 1000);
}
function plotStage(pl) {
  if (!pl || !cropDef(pl.c)) return -1;
  const left = plotLeft(pl);
  if (left <= 0) return 3;
  return Math.min(2, Math.floor((1 - left / cropDef(pl.c).sec) * 3));
}
function farmSync() {
  const d = farmData();
  PLOT_MESH.forEach((m, i) => {
    const pl = d.plots[i], st = plotStage(pl), open = i < d.open;
    const sig = (open ? 1 : 0) + ':' + (pl ? pl.c + st + (pl.w ? 'w' : '') : '');
    if (sig === m.sig) return;
    m.sig = sig;
    m.soil.material = mat(!open ? '#a8a29e' : pl && pl.w ? '#5b3416' : '#92602f');
    m.crop.visible = open && st >= 0;
    if (st < 0) return;
    const c = cropDef(pl.c), grow = [.35, .6, .85, 1][st];
    m.crop.scale.setScalar(grow);
    m.parts.forEach(x => { x.fruit.visible = st >= 2; x.fruit.material = mat(c.col); });
  });
}
const nearFarm = () => P.y < 3 && dist2(P.x, P.z, PLACES.farm.x, PLACES.farm.z) < PLACES.farm.r + 3;
function farmPlant(i, id) {
  const d = farmData(), c = cropDef(id);
  if (!c || i < 0 || i >= d.open || d.plots[i]) return false;
  if (S.lv < c.lv) { toast('Lv.' + c.lv + '부터 심을 수 있어요'); return false; }
  if (S.bucks < c.seed) { toast('💰 씨앗 살 벅스가 부족해요'); return false; }
  S.bucks -= c.seed;
  d.plots[i] = { c: id, t: Date.now(), w: wx.id === 'rain' ? 1 : 0 };
  d.planted++;
  sfx(520, .08, 'triangle');
  farmSync();
  saveNow();
  return true;
}
function farmPlantAll() {
  const d = farmData();
  let n = 0;
  for (let i = 0; i < d.open; i++) {
    if (d.plots[i]) continue;
    if (!farmPlant(i, d.sel)) break;
    n++;
  }
  return n;
}
function farmWater(i) {
  const pl = farmData().plots[i];
  if (!pl || pl.w || plotLeft(pl) <= 0) return false;
  pl.w = 1;
  lzEvent('water', 1);
  sfx(760, .08);
  farmSync();
  return true;
}
function farmWaterAll() {
  let n = 0;
  farmData().plots.forEach((pl, i) => { if (farmWater(i)) n++; });
  if (n) { toast('💧 ' + n + '칸에 물을 줬어요 (자라는 시간 -30%)'); saveNow(); }
  return n;
}
function farmRainWater() {
  if (!S.x || !S.x.farm) return;
  farmData().plots.forEach(pl => { if (pl) pl.w = 1; });
  farmSync();
}
function farmHarvest(i) {
  const d = farmData(), pl = d.plots[i];
  if (!pl || plotLeft(pl) > 0) return 0;
  const c = cropDef(pl.c);
  d.plots[i] = null;
  if (!c) return 0;
  const q = ri(c.qty[0], c.qty[1]) + (buffOn('luck') && Math.random() < .5 ? 1 : 0);
  d.bag[c.id] = (d.bag[c.id] || 0) + q;
  d.harvest += q;
  addXp(3 + Math.floor(c.sec / 120));
  lzEvent('harvest', q);
  farmSync();
  return q;
}
function farmHarvestAll() {
  const got = {};
  farmData().plots.forEach((pl, i) => {
    if (!pl) return;
    const id = pl.c, q = farmHarvest(i);
    if (q) got[id] = (got[id] || 0) + q;
  });
  const t = Object.keys(got).map(k => cropDef(k).em + got[k]).join(' ');
  if (t) { jingle(); toast('🧺 수확! ' + t, 2600); saveNow(); }
  return got;
}
function farmExpand() {
  const d = farmData();
  if (d.open >= PLOT_PRICES.length) return false;
  const price = PLOT_PRICES[d.open];
  if (S.bucks < price) { toast('💰 벅스가 부족해요'); return false; }
  S.bucks -= price;
  d.open++;
  jingle();
  farmSync();
  saveNow();
  return true;
}
function cropSell(id) {
  const d = farmData(), c = cropDef(id), n = d.bag[id] || 0;
  if (!c || n <= 0) return 0;
  const v = addBucks(c.sell * n, false);
  d.bag[id] = 0;
  toast(c.em + ' ' + c.n + ' ' + n + '개 판매 💰 +' + fmt(v));
  saveNow();
  return v;
}
const farmReady = () => farmData().plots.filter(pl => pl && plotLeft(pl) <= 0).length;
MORE.push({
  id: 'farm', em: '🥕', n: '텃밭', d: '심고 · 물 주고 · 수확',
  badge: () => farmReady() > 0,
  html() {
    const d = farmData(), here = nearFarm(), dis = here ? '' : 'dis';
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">${here ? '🟢 텃밭에 있어요' : '심기 · 물 주기 · 수확은 텃밭에서 해요'} · 지금까지 수확 ${d.harvest}개</p>`;
    if (!here) h += '<button class="btn g" data-fgo="1" style="margin:0 0 8px">🥕 텃밭으로 이동</button>';
    h += '<div class="pgrid">';
    for (let i = 0; i < PLOT_PRICES.length; i++) {
      const pl = d.plots[i];
      if (i >= d.open) { h += i === d.open ? `<div class="pc" data-fx="1"><div class="e">🔓</div><b>칸 열기</b>💰 ${fmt(PLOT_PRICES[i])}</div>` : '<div class="pc" style="opacity:.4"><div class="e">🔒</div><b>잠김</b></div>'; continue; }
      if (!pl) { h += `<div class="pc" data-fp="${i}"><div class="e">🟫</div><b>빈 칸</b>눌러서 심기</div>`; continue; }
      const c = cropDef(pl.c), left = plotLeft(pl);
      h += `<div class="pc${left <= 0 ? ' on' : ''}" data-fp="${i}"><span class="tag">${pl.w ? '💧' : ''}</span><div class="e">${left <= 0 ? c.em : '🌱'}</div><b>${c.n}</b>${left <= 0 ? '수확!' : buffTime(left)}</div>`;
    }
    h += `</div><div class="row"><div class="tx"><b>한 번에 하기</b></div><button data-fa="plant" class="${dis}">모두 심기</button><button data-fa="water" class="${dis || 'eq'}">💧 물</button><button data-fa="harvest" class="${dis || 'rb'}">🧺 수확</button></div><h3>🌰 씨앗 고르기</h3>`;
    CROPS.forEach(c => {
      const locked = S.lv < c.lv, n = d.bag[c.id] || 0;
      h += `<div class="row" style="${locked ? 'opacity:.5' : ''}"><div class="em">${c.em}</div><div class="tx"><b>${c.n} · 창고 ${n}</b><small>${locked ? 'Lv.' + c.lv + ' 필요' : '씨앗 💰' + c.seed + ' · ' + buffTime(c.sec) + ' · ' + c.qty[0] + '~' + c.qty[1] + '개'}</small></div>`;
      h += `<button data-fc="${c.id}" class="${locked ? 'dis' : d.sel === c.id ? 'eq' : ''}">${d.sel === c.id ? '선택됨' : '선택'}</button>${n ? `<button data-fv="${c.id}">팔기 ${fmt(c.sell * n)}</button>` : ''}</div>`;
    });
    return h;
  },
  bind(q) {
    const need2 = () => { if (nearFarm()) return true; toast('🥕 텃밭에 가야 할 수 있어요'); return false; };
    q('[data-fgo]').forEach(b => { b.onclick = () => { teleport('farm'); openSub('farm'); }; });
    q('[data-fx]').forEach(b => { b.onclick = () => { farmExpand(); moreRender(); }; });
    q('[data-fc]').forEach(b => { b.onclick = () => { if (S.lv >= cropDef(b.dataset.fc).lv) farmData().sel = b.dataset.fc; moreRender(); }; });
    q('[data-fv]').forEach(b => { b.onclick = () => { cropSell(b.dataset.fv); moreRender(); }; });
    q('[data-fp]').forEach(b => {
      b.onclick = () => {
        if (!need2()) return;
        const i = +b.dataset.fp, pl = farmData().plots[i];
        if (!pl) farmPlant(i, farmData().sel);
        else if (plotLeft(pl) <= 0) { const n = farmHarvest(i); toast('🧺 +' + n); saveNow(); } else if (farmWater(i)) saveNow();
        moreRender();
      };
    });
    q('[data-fa]').forEach(b => {
      b.onclick = () => {
        if (!need2()) return;
        const k = b.dataset.fa;
        if (k === 'plant') farmPlantAll(); else if (k === 'water') farmWaterAll(); else farmHarvestAll();
        moreRender();
      };
    });
  }
});
CTX_EXTRA.push(L => {
  if (!nearFarm()) return;
  const n = farmReady();
  if (n) L.push(['harv', '🧺 수확하기 (' + n + '칸)', farmHarvestAll]);
  L.push(['farm', '🥕 텃밭 가꾸기', () => openSub('farm'), 'b3']);
});

/* =====================================================================
   🍳 펫 부엌: 낚은 물고기와 수확한 작물로 요리해서 효과를 얻어요 (집 · 캠핑장)
   ===================================================================== */
const canCookHere = () => inPlace('home') || inPlace('camp');
function ingInfo(key) {
  const [t, id] = key.split('.');
  const def = t === 'c' ? cropDef(id) : fishDef(id);
  const bag = t === 'c' ? farmData().bag : fishData().bag;
  return { def, bag, id, have: bag[id] || 0 };
}
function cookCan(r) { return Object.keys(r.need).every(k => ingInfo(k).have >= r.need[k]); }
function cookMake(rid) {
  const r = RECIPES.find(x => x.id === rid);
  if (!r) return false;
  if (!canCookHere()) { toast('🍳 내 집이나 캠핑장에서 요리할 수 있어요'); return false; }
  if (!cookCan(r)) { toast('재료가 모자라요'); return false; }
  for (const k in r.need) { const i = ingInfo(k); i.bag[i.id] -= r.need[k]; }
  const d = cookData();
  d.dish[r.id] = (d.dish[r.id] || 0) + 1;
  d.by[r.id] = (d.by[r.id] || 0) + 1;
  d.made++;
  addXp(10);
  lzEvent('cook', 1);
  jingle();
  toast(r.em + ' ' + r.n + ' 완성!' + (d.by[r.id] === 1 ? ' 🆕 새 요리!' : ''), 2400);
  saveNow();
  return true;
}
function dishEat(rid) {
  const r = RECIPES.find(x => x.id === rid), d = cookData();
  if (!r || !(d.dish[rid] > 0)) return false;
  d.dish[rid]--;
  d.ate++;
  buffAdd(r.buff[0], r.buff[1]);
  if (mainPet) {
    petXp(mainPet.p, r.pxp);
    mainPet.emote = 1.4;
    if (need && need.n.k === 'hungry') needProgress(1);
  }
  const b = r.buff[0] === 'all' ? '모든 효과' : BUFFS[r.buff[0]].em + ' ' + BUFFS[r.buff[0]].n;
  toast(r.em + ' 냠냠! ' + b + ' ' + buffTime(r.buff[1]), 2800);
  sfx(990, .12);
  saveNow();
  return true;
}
function dishSellValue(r) { return Math.round(Object.keys(r.need).reduce((a, k) => a + ingInfo(k).def.sell * r.need[k], 0) * 1.35); }
function dishSell(rid) {
  const r = RECIPES.find(x => x.id === rid), d = cookData();
  if (!r || !(d.dish[rid] > 0)) return 0;
  d.dish[rid]--;
  const v = addBucks(dishSellValue(r), false);
  toast(r.em + ' 판매 💰 +' + fmt(v));
  saveNow();
  return v;
}
MORE.push({
  id: 'kitchen', em: '🍳', n: '펫 부엌', d: '요리 · 효과',
  badge: () => canCookHere() && RECIPES.some(r => cookCan(r) && !cookData().by[r.id]),
  html() {
    const d = cookData(), here = canCookHere();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">${here ? '🟢 여기서 요리할 수 있어요' : '요리는 🏠 내 집 · 🏕️ 캠핑장에서'} · 만든 요리 ${d.made} · 종류 ${Object.keys(d.by).length}/${RECIPES.length}</p>`;
    if (!here) h += '<button class="btn g" data-kgo="1" style="margin:0 0 8px">🏠 집으로 이동</button>';
    const on = Object.keys(BUFFS).filter(k => d.buff[k] > 0);
    if (on.length) h += '<div class="stats">' + on.map(k => `<span>${BUFFS[k].em} ${BUFFS[k].d} · ${buffTime(d.buff[k])}</span>`).join('') + '</div>';
    RECIPES.forEach(r => {
      const needs = Object.keys(r.need).map(k => { const i = ingInfo(k); return `<span style="color:${i.have >= r.need[k] ? '#86efac' : '#fca5a5'}">${i.def.em}${i.have}/${r.need[k]}</span>`; }).join(' ');
      const eff = r.buff[0] === 'all' ? '🌟 모든 효과' : BUFFS[r.buff[0]].em + ' ' + BUFFS[r.buff[0]].d;
      const n = d.dish[r.id] || 0;
      h += `<div class="row"><div class="em">${r.em}</div><div class="tx"><b>${r.n}${n ? ' ×' + n : ''}</b><small>${needs}<br>${eff} · ${buffTime(r.buff[1])} · 펫 경험치 ${r.pxp}</small></div>`;
      h += `<button data-km="${r.id}" class="${here && cookCan(r) ? '' : 'dis'}">요리</button>${n ? `<button data-ke="${r.id}" class="eq">먹기</button><button data-ks="${r.id}" class="rb">팔기 ${fmt(dishSellValue(r))}</button>` : ''}</div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-kgo]').forEach(b => { b.onclick = () => { teleport('home'); openSub('kitchen'); }; });
    q('[data-km]').forEach(b => { b.onclick = () => { cookMake(b.dataset.km); moreRender(); }; });
    q('[data-ke]').forEach(b => { b.onclick = () => { dishEat(b.dataset.ke); moreRender(); }; });
    q('[data-ks]').forEach(b => { b.onclick = () => { dishSell(b.dataset.ks); moreRender(); }; });
  }
});
CTX_EXTRA.push(L => {
  if (canCookHere()) L.push(['cook', '🍳 요리하기', () => openSub('kitchen'), 'b3']);
});

/* =====================================================================
   🐕 어질리티: 펫과 함께 폴 · 허들 · 링을 순서대로 통과해요 (허들은 점프!)
   ===================================================================== */
const agiEl = (() => {
  const el = document.createElement('div');
  el.id = 'agiHud';
  el.style.cssText = 'position:absolute;left:50%;top:70px;transform:translateX(-50%);z-index:7;display:none;background:#1e1b4bdd;border:2px solid #4ade80;border-radius:14px;padding:6px 10px;font-weight:900;font-size:13px;text-align:center;white-space:nowrap';
  el.innerHTML = '<span id="agiTxt"></span> <button id="agiQuit" style="border:0;border-radius:10px;padding:8px 12px;font-weight:900;background:#ef4444;color:#fff">포기</button>';
  document.body.appendChild(el);
  el.querySelector('button').onclick = () => agiStop('코스를 그만뒀어요');
  return el;
})();
const ringBig = new THREE.TorusGeometry(2, .25, 7, 24);
const agiMark = mesh(CON, basic(0xfacc15), 1.4, 1.8, 1.4, 0, -20, 0);
agiMark.rotation.x = Math.PI;
agiMark.visible = false;
{
  const p = PLACES.agility;
  const field = mesh(new THREE.CircleGeometry(28, 40), mat('#65a30d'), 1, 1, 1, p.x, .11, p.z);
  field.rotation.x = -Math.PI / 2;
  const l = label('🐕 어질리티 장', '#bbf7d0', 8);
  l.position.set(p.x, 9, p.z);
  scene.add(l);
  mesh(BOX, mat('#7c3aed'), 3, .3, 3, p.x, .2, p.z);
}
function agiData() { return xs('agi', { best: {}, medal: {}, runs: 0, clean: 0, day: '', paid: 0, last: 'c1' }); }
let agi = null;
const agiProps = new THREE.Group();
scene.add(agiProps);
function agiBuild(course) {
  while (agiProps.children.length) agiProps.remove(agiProps.children[0]);
  const c = PLACES.agility;
  course.pts.forEach(([t, dx, dz], i) => {
    const g = new THREE.Group();
    g.position.set(c.x + dx, 0, c.z + dz);
    const prev = i ? course.pts[i - 1] : ['s', 0, 0];
    g.rotation.y = Math.atan2(dx - prev[1], dz - prev[2]);
    if (t === 'h') {
      for (const sx of [-1, 1]) mesh(BOX, mat('#f8fafc'), .25, 1.5, .25, sx * 2.1, .75, 0, g);
      mesh(BOX, mat('#ef4444'), 4.3, .22, .22, 0, .9, 0, g);
    } else if (t === 'r') {
      mesh(ringBig, mat('#3b82f6'), 1, 1, 1, 0, 2.1, 0, g);
    } else {
      mesh(CYL, mat('#f59e0b'), .45, 3, .45, 0, 1.5, 0, g);
      mesh(SPH, mat('#fef08a'), .7, .7, .7, 0, 3.2, 0, g);
    }
    agiProps.add(g);
  });
}
function agiStart(id) {
  const c = COURSES.find(x => x.id === id);
  if (!c) return false;
  if (S.lv < c.lv) { toast('Lv.' + c.lv + '부터 도전할 수 있어요'); return false; }
  if (!mainPet) { toast('🐾 함께 달릴 펫을 먼저 꺼내요'); return false; }
  if (race.on) { toast('🏁 레이스 중에는 할 수 없어요'); return false; }
  teleport('agility');
  P.x = PLACES.agility.x; P.z = PLACES.agility.z; P.y = 0;
  agiBuild(c);
  agi = { c, i: 0, t: 0, cd: 3, pen: 0, faults: 0, px: P.x, pz: P.z };
  agiData().last = id;
  agiEl.style.display = 'block';
  agiPoint();
  return true;
}
function agiPoint() {
  const [, dx, dz] = agi.c.pts[agi.i];
  agiMark.visible = true;
  agiMark.position.set(PLACES.agility.x + dx, 5.2, PLACES.agility.z + dz);
}
function agiStop(msg) {
  agi = null;
  agiEl.style.display = 'none';
  agiMark.visible = false;
  while (agiProps.children.length) agiProps.remove(agiProps.children[0]);
  if (msg) toast(msg);
}
// 지난 위치와 지금 위치를 잇는 선분에서 목표까지의 거리 (빠르게 지나가도 놓치지 않게)
function segDist(ax, az, bx, bz, x, z) {
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
  const t = L ? clamp(((x - ax) * dx + (z - az) * dz) / L, 0, 1) : 0;
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
}
function agiStep(dt) {
  if (!agi) return;
  if (anyPanel()) return;
  const txt = $('agiTxt'), c = PLACES.agility;
  if (agi.cd > 0) {
    agi.cd -= dt;
    P.x = c.x; P.z = c.z;
    agi.px = P.x; agi.pz = P.z;
    txt.textContent = agi.c.em + ' ' + Math.max(1, Math.ceil(agi.cd)) + '…';
    if (agi.cd <= 0) sfx(1200, .15);
    return;
  }
  agi.t += dt;
  if (P.flying) { P.flying = false; toast('🐕 코스에서는 날 수 없어요', 1400); }
  const [t, dx, dz] = agi.c.pts[agi.i];
  const hit = t === 'h' ? hurdleCross(agiProps.children[agi.i], agi.px, agi.pz, P.x, P.z) : segDist(agi.px, agi.pz, P.x, P.z, c.x + dx, c.z + dz) < 2.6;
  if (hit && P.y < 6) {
    if (t === 'h' && P.y < .55) {
      agi.pen += 3; agi.faults++;
      toast('💥 허들에 걸렸어요! +3초', 1400);
      sfx(180, .2, 'sawtooth', .05);
    } else sfx(800 + agi.i * 60, .1);
    agi.i++;
    if (agi.i >= agi.c.pts.length) return agiFinish();
    agiPoint();
  }
  agi.px = P.x; agi.pz = P.z;
  agiMark.position.y = 5.2 + Math.sin(P.t * 6) * .4;
  const tip = { h: '⤴️ 점프로 허들', p: '🟠 폴 지나기', r: '🔵 링 통과' }[agi.c.pts[agi.i][0]];
  txt.textContent = (agi.t + agi.pen).toFixed(1) + '초 · ' + (agi.i + 1) + '/' + agi.c.pts.length + ' ' + tip;
  if (dist2(P.x, P.z, c.x, c.z) > 60) return agiStop('코스를 너무 벗어났어요');
  if (agi.t > 150) agiStop('⏰ 시간 초과!');
}
// 허들은 가로대를 실제로 넘는 순간에 높이를 봐요
function hurdleCross(g, ax, az, bx, bz) {
  const sx = Math.sin(g.rotation.y), cz = Math.cos(g.rotation.y), x = g.position.x, z = g.position.z;
  const a = (ax - x) * sx + (az - z) * cz, b = (bx - x) * sx + (bz - z) * cz;
  if (a === b || (a < 0) === (b < 0)) return false;
  const k = a / (a - b), hx = ax + (bx - ax) * k - x, hz = az + (bz - az) * k - z;
  return Math.abs(hx * cz - hz * sx) < 2.5;
}
const MEDAL_EM = ['', '🥉', '🥈', '🥇'];
function agiMedal(c, time) { return time <= c.medal[0] ? 3 : time <= c.medal[1] ? 2 : time <= c.medal[2] ? 1 : 0; }
function agiFinish() {
  const c = agi.c, time = +(agi.t + agi.pen).toFixed(1), faults = agi.faults;
  const d = agiData(), day = xDay();
  if (d.day !== day) { d.day = day; d.paid = 0; }
  const m = agiMedal(c, time), old = d.medal[c.id] || 0;
  const best = !d.best[c.id] || time < d.best[c.id];
  if (best) d.best[c.id] = time;
  d.runs++;
  if (!faults) d.clean++;
  let bucks = 0;
  // 새 메달은 한 번 크게, 반복 완주는 하루 5번까지 조금씩
  for (let k = old + 1; k <= m; k++) bucks += c.reward[3 - k];
  if (m > old) d.medal[c.id] = m;
  if (m && d.paid < 5) { d.paid++; bucks += 40 * m; }
  const got = bucks ? addBucks(bucks, false) : 0;
  addXp(10 + m * 10);
  if (mainPet) { petXp(mainPet.p, 25 + m * 20 + (faults ? 0 : 20)); mainPet.emote = 1.6; }
  lzEvent('agi', 1);
  agiStop('');
  banner((MEDAL_EM[m] || '🏁') + ' ' + time + '초', '#fde047', 2800);
  toast(c.n + (best ? ' · 최고 기록!' : '') + (faults ? ' · 실수 ' + faults + '번' : ' · 무결점!') + (got ? ' · 💰 +' + fmt(got) : ''), 3600);
  jingle();
  saveNow();
}
MORE.push({
  id: 'agi', em: '🐕', n: '어질리티', d: '펫 장애물 달리기',
  html() {
    const d = agiData();
    let h = `<p style="text-align:center;font-size:13px;opacity:.85">완주 ${d.runs}번 · 무결점 ${d.clean}번 · 노란 화살표를 따라가요</p>`;
    COURSES.forEach(c => {
      const locked = S.lv < c.lv;
      h += `<div class="row" style="${locked ? 'opacity:.55' : ''}"><div class="em">${c.em}</div><div class="tx"><b>${c.n} ${MEDAL_EM[d.medal[c.id] || 0]}</b><small>🥇${c.medal[0]}초 🥈${c.medal[1]}초 🥉${c.medal[2]}초<br>${locked ? 'Lv.' + c.lv + ' 필요' : '내 최고 ' + (d.best[c.id] ? d.best[c.id] + '초' : '-') + ' · 장애물 ' + c.pts.length + '개'}</small></div><button data-ag="${c.id}" class="${locked ? 'dis' : ''}">출발</button></div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-ag]').forEach(b => { b.onclick = () => { if (!agiStart(b.dataset.ag)) moreRender(); }; });
  }
});
CTX_EXTRA.push((L, at) => {
  if (!agi && at('agility') && P.y < 3) L.push(['agi', '🐕 어질리티 도전', () => openSub('agi'), 'b2']);
});
const _agTeleport = teleport;
teleport = function (k) {
  if (agi) agiStop('이동해서 코스를 그만뒀어요');
  _agTeleport(k);
};
const _agRace = startRace;
startRace = function () {
  if (agi) agiStop('');
  _agRace();
};

/* =====================================================================
   🎈 깜짝 이벤트: 황금 토끼 추격 · 풍선 축제 · 별똥별 줍기
   ===================================================================== */
function funData() { return xs('fun', { done: { bunny: 0, balloon: 0, meteor: 0 }, popped: 0, meteors: 0, fail: 0 }); }
const FUN = [
  { k: 'bunny', em: '🐇', n: '황금 토끼 추격', d: '도망가는 황금 토끼를 잡아요!', sec: 60 },
  { k: 'balloon', em: '🎈', n: '풍선 축제', d: '풍선 10개를 모두 터뜨려요', sec: 75 },
  { k: 'meteor', em: '🌠', n: '별똥별 줍기', d: '떨어지는 별 조각 8개를 주워요', sec: 70 }
];
let fun = null, funWait = 150;
const funEl = (() => {
  const el = document.createElement('div');
  el.className = 'chip';
  el.id = 'funChip';
  el.style.cssText = 'font-size:12px;display:none';
  $('hud').appendChild(el);
  return el;
})();
function funSpot(min, max) {
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * 6.28, r = rnd(min, max);
    const x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r;
    if (Math.hypot(x, z) < ISLAND_R - 10 && !SOLIDS.some(s => dist2(s.x, s.z, x, z) < s.r + 3)) return { x, z };
  }
  return { x: rnd(-20, 20), z: rnd(15, 30) };
}
function funItem(kind) {
  const g = new THREE.Group();
  const at = funSpot(kind === 'bunny' ? 20 : 10, kind === 'bunny' ? 30 : 55);
  if (kind === 'balloon') {
    mesh(SPH, mat(pick(['#ef4444', '#3b82f6', '#22c55e', '#f472b6', '#a855f7'])), 1.4, 1.7, 1.4, 0, 0, 0, g);
    mesh(CYL, mat('#f8fafc'), .05, 1.6, .05, 0, -1.6, 0, g);
  } else if (kind === 'meteor') {
    mesh(SPH, mat('#fde047', { emissive: 0xf59e0b }), 1.1, 1.1, 1.1, 0, 0, 0, g);
    mesh(CYL, basic(0xfef08a, { transparent: true, opacity: .25, depthWrite: false }), .6, 24, .6, 0, 12, 0, g);
  } else {
    g.add(buildPet(PET.bunny, { neon: 1, scale: .8 }));
    const l = label('🐇 황금 토끼', '#fde047', 4);
    l.position.y = 3.4;
    g.add(l);
  }
  const y = kind === 'balloon' ? rnd(2.2, 3.8) : kind === 'meteor' ? rnd(30, 45) : 0;
  g.position.set(at.x, y, at.z);
  scene.add(g);
  return { x: at.x, y, z: at.z, g, k: rnd(0, 6) };
}
function funStart(kind) {
  if (fun || race.on || agi) return false;
  const def = FUN.find(f => f.k === kind) || pick(FUN);
  const n = def.k === 'bunny' ? 1 : def.k === 'balloon' ? 10 : 8;
  fun = { def, left: def.sec, got: 0, n, items: [] };
  for (let i = 0; i < n; i++) fun.items.push(funItem(def.k));
  if (P.y > 10) fun.left += 15;
  banner(def.em + ' ' + def.n, '#fde047', 2600);
  toast(def.d + ' (' + def.sec + '초 · 지도의 ' + def.em + ')', 3600);
  jingle();
  return true;
}
function funEnd(win) {
  if (!fun) return;
  const f = fun, d = funData();
  f.items.forEach(it => scene.remove(it.g));
  fun = null;
  funWait = rnd(200, 320);
  funEl.style.display = 'none';
  if (!win) {
    d.fail++;
    const part = f.got ? addBucks(f.got * 15, false) : 0;
    toast(f.def.em + ' 이벤트 끝' + (part ? ' · 참가상 💰 +' + part : ' · 다음에 다시!'), 2800);
    return;
  }
  d.done[f.def.k] = (d.done[f.def.k] || 0) + 1;
  const bonus = Math.round(f.left * 4);
  const v = addBucks({ bunny: 350, balloon: 320, meteor: 380 }[f.def.k] + bonus, false);
  addXp(30);
  if (mainPet) petXp(mainPet.p, 60);
  if (f.def.k === 'bunny') S.inv.grow = (S.inv.grow || 0) + 1;
  lzEvent('fun', 1);
  banner('🎉 성공!', '#86efac', 2400);
  toast('💰 +' + fmt(v) + (f.def.k === 'bunny' ? ' · 🍬 성장 사탕' : ''), 3200);
  jingle();
  saveNow();
}
function bunnyMove(it, dt) {
  const dx = it.x - P.x, dz = it.z - P.z, d = Math.hypot(dx, dz);
  it.k += dt;
  const flee = d < 24;
  let a = flee ? Math.atan2(dx, dz) + Math.sin(it.k * 2.3) * .8 : it.k * .5;
  if (Math.hypot(it.x, it.z) > ISLAND_R - 25) a = Math.atan2(-it.x, -it.z) + Math.sin(it.k * 3);
  // 지치면 느려져서 걸어서도 따라잡을 수 있어요
  const tired = fun.left < fun.def.sec * .5 ? .7 : 1;
  const sp = (flee ? (d < 8 ? 11.5 : 9) : 3) * tired * (it.k % 7 > 5.4 ? .25 : 1);
  it.x += Math.sin(a) * sp * dt; it.z += Math.cos(a) * sp * dt;
  collideSolids(it, .6);
  it.g.position.set(it.x, Math.abs(Math.sin(it.k * 9)) * .6, it.z);
  it.g.rotation.y = a + Math.PI;
}
function funStep(dt) {
  if (anyPanel()) return;
  if (!fun) {
    if (race.on || agi) return;
    funWait -= dt;
    if (funWait <= 0) funStart(pick(FUN).k);
    return;
  }
  fun.left -= dt;
  for (let i = fun.items.length - 1; i >= 0; i--) {
    const it = fun.items[i];
    if (fun.def.k === 'bunny') bunnyMove(it, dt);
    else if (fun.def.k === 'balloon') { it.k += dt; it.g.position.y = it.y + Math.sin(it.k * 2) * .35; }
    else { it.y = Math.max(.7, it.y - 11 * dt); it.g.position.y = it.y; it.g.rotation.y += dt * 3; }
    const reach = fun.def.k === 'bunny' ? 2.4 : 2.2;
    if (dist2(it.x, it.z, P.x, P.z) < reach && Math.abs(it.g.position.y - (P.y + 1)) < 3.4) {
      scene.remove(it.g);
      fun.items.splice(i, 1);
      fun.got++;
      if (fun.def.k === 'balloon') funData().popped++;
      if (fun.def.k === 'meteor') funData().meteors++;
      sfx(900 + fun.got * 60, .1);
    }
  }
  if (!fun.items.length) return funEnd(true);
  if (fun.left <= 0) return funEnd(false);
  funEl.style.display = 'block';
  funEl.textContent = fun.def.em + ' ' + fun.got + '/' + fun.n + ' · ' + Math.ceil(fun.left) + '초';
}
const _funMini = drawMini;
drawMini = function () {
  _funMini();
  if (!fun) return;
  const s = 60 / 260;
  mx.font = '12px sans-serif';
  fun.items.forEach(it => mx.fillText(fun.def.em, 60 + it.x * s, 64 + it.z * s));
};

/* =====================================================================
   🏕️ 여가 생활: 오늘의 여가 부탁 3가지 · 여가 업적 · 한눈에 보기
   ===================================================================== */
const LZ_POOL = [
  { k: 'fish', em: '🎣', n: '물고기 낚기', need: [3, 6], b: 600 },
  { k: 'harvest', em: '🧺', n: '작물 수확', need: [6, 14], b: 550 },
  { k: 'water', em: '💧', n: '텃밭에 물 주기', need: [3, 6], b: 350 },
  { k: 'cook', em: '🍳', n: '요리하기', need: [1, 3], b: 700 },
  { k: 'agi', em: '🐕', n: '어질리티 완주', need: [1, 3], b: 650 },
  { k: 'fun', em: '🎈', n: '깜짝 이벤트 성공', need: [1, 1], b: 800 }
];
function lzData() {
  const d = xs('lz', { d: '', list: [], bonus: 0, done: 0 });
  const day = xDay();
  if (d.d !== day || d.list.length !== 3) {
    const r = xRand(xHash('lz' + day));
    const pool = LZ_POOL.slice();
    d.d = day; d.bonus = 0; d.list = [];
    for (let i = 0; i < 3; i++) {
      const t = pool.splice(Math.floor(r() * pool.length), 1)[0];
      d.list.push({ k: t.k, need: t.need[0] + Math.floor(r() * (t.need[1] - t.need[0] + 1)), got: 0, paid: 0 });
    }
  }
  return d;
}
function lzEvent(k, v) {
  lzData().list.forEach(t => {
    if (t.k !== k || t.got >= t.need) return;
    t.got = Math.min(t.need, t.got + v);
    if (t.got >= t.need) toast('🏕️ 여가 부탁 달성! 📚 더보기 › 여가 생활에서 받아요', 2800);
  });
}
const lzReady = t => !t.paid && t.got >= t.need;
function lzClaim(i) {
  const d = lzData(), t = d.list[i];
  if (!t || !lzReady(t)) return false;
  t.paid = 1;
  d.done++;
  toast('🏕️ 보상! ' + xGive({ b: LZ_POOL.find(x => x.k === t.k).b, x: 20 }), 2800);
  return true;
}
const lzBonusReady = () => !lzData().bonus && lzData().list.every(t => t.paid);
function lzBonus() {
  if (!lzBonusReady()) return false;
  lzData().bonus = 1;
  toast('🌟 오늘의 여가 완료! ' + xGive({ b: 1500, x: 60, inv: { grow: 1 } }), 3200);
  return true;
}
const lzAnyReady = () => lzData().list.some(lzReady) || lzBonusReady();
MORE.push({
  id: 'leisure', em: '🏕️', n: '여가 생활', d: '오늘의 부탁 · 한눈에',
  badge: lzAnyReady,
  html() {
    const d = lzData(), w = wxDef(wx.id);
    const fd = fishData(), ag = agiData(), fn = funData();
    let h = `<div class="stats"><span>${w.em} ${w.n} → ${wxDef(wx.next).em} ${buffTime(Math.max(0, wx.left))} 뒤</span><span>🎣 ${FISH.filter(f => fd.dex[f.id]).length}/${FISH.length}</span><span>🧺 ${farmData().harvest}</span><span>🍳 ${cookData().made}</span><span>🐕 ${Object.keys(ag.medal).length}/${COURSES.length} 메달</span><span>🎉 ${Object.values(fn.done).reduce((a, b) => a + b, 0)}</span></div><h3>📋 오늘의 여가 부탁</h3>`;
    d.list.forEach((t, i) => {
      const def = LZ_POOL.find(x => x.k === t.k);
      h += `<div class="row"><div class="em">${def.em}</div><div class="tx"><b>${def.n} ${t.got}/${t.need}</b><small>${xRw({ b: def.b, x: 20 })}</small></div><button data-lc="${i}" class="${lzReady(t) ? '' : 'dis'}">${t.paid ? '받음' : '받기'}</button></div>`;
    });
    h += `<button class="btn ${lzBonusReady() ? 'p' : ''}" data-lb="1">${d.bonus ? '✅ 오늘 보너스 받음' : '🌟 세 부탁을 모두 받으면 보너스'}</button><h3>바로 가기</h3>`;
    [['fish', '🎣 물고기 수첩', 'pond'], ['farm', '🥕 텃밭', 'farm'], ['kitchen', '🍳 펫 부엌', 'home'], ['agi', '🐕 어질리티', 'agility']].forEach(([k, n, place]) => {
      h += `<div class="row" style="padding:6px 10px"><div class="tx"><b>${n}</b></div><button data-lv="${k}" class="eq">열기</button><button data-lg="${place}">${PLACES[place].em} 이동</button></div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-lc]').forEach(b => { b.onclick = () => { lzClaim(+b.dataset.lc); moreRender(); }; });
    q('[data-lb]').forEach(b => { b.onclick = () => { lzBonus(); moreRender(); }; });
    q('[data-lv]').forEach(b => { b.onclick = () => { moreSub = b.dataset.lv; moreRender(); }; });
    q('[data-lg]').forEach(b => { b.onclick = () => teleport(b.dataset.lg); });
  }
});
const fishKinds = () => FISH.filter(f => fishData().dex[f.id]).length;
[
  { id: 'fi10', em: '🎣', n: '초보 낚시꾼', d: '물고기 10마리 낚기', v: () => fishData().total, g: 10, r: { b: 1500 } },
  { id: 'fi100', em: '🎣', n: '강태공', d: '물고기 100마리 낚기', v: () => fishData().total, g: 100, r: { b: 12000, inv: { grow: 2 } } },
  { id: 'fk9', em: '📘', n: '물고기 박사', d: '물고기 9종 발견', v: fishKinds, g: 9, r: { b: 5000 } },
  { id: 'fkall', em: '🐳', n: '바다의 전설', d: '모든 물고기 발견', v: fishKinds, g: FISH.length, r: { b: 60000, inv: { age: 1 } } },
  { id: 'fbig', em: '📏', n: '대어 사냥꾼', d: '아주 큰 물고기 10마리', v: () => fishData().big, g: 10, r: { b: 8000 } },
  { id: 'hv50', em: '🧺', n: '새싹 농부', d: '작물 50개 수확', v: () => farmData().harvest, g: 50, r: { b: 3000 } },
  { id: 'hv500', em: '🌾', n: '풍년 농부', d: '작물 500개 수확', v: () => farmData().harvest, g: 500, r: { b: 30000, inv: { grow: 3 } } },
  { id: 'ck10', em: '🍳', n: '꼬마 요리사', d: '요리 10번', v: () => cookData().made, g: 10, r: { b: 4000 } },
  { id: 'ckall', em: '👨‍🍳', n: '펫 셰프', d: '모든 요리 만들어 보기', v: () => Object.keys(cookData().by).length, g: RECIPES.length, r: { b: 40000, inv: { age: 1 } } },
  { id: 'ag10', em: '🐕', n: '달리기 단짝', d: '어질리티 10번 완주', v: () => agiData().runs, g: 10, r: { b: 5000 } },
  { id: 'agg', em: '🥇', n: '어질리티 챔피언', d: '모든 코스 금메달', v: () => COURSES.filter(c => agiData().medal[c.id] === 3).length, g: COURSES.length, r: { b: 35000, inv: { neonp: 1 } } },
  { id: 'fb', em: '🐇', n: '토끼보다 빠르게', d: '황금 토끼 5번 잡기', v: () => funData().done.bunny || 0, g: 5, r: { b: 6000 } },
  { id: 'fp', em: '🎈', n: '풍선 달인', d: '풍선 100개 터뜨리기', v: () => funData().popped, g: 100, r: { b: 9000 } }
].forEach(x => { PR_ACH.push(x); });
const _lzToday = todayItems;
todayItems = function () {
  const items = _lzToday(), l = lzData().list;
  items.push({ em: '🏕️', n: '여가 부탁', done: l.every(t => t.got >= t.need), info: l.filter(t => t.got >= t.need).length + '/3', to: 'leisure' });
  return items;
};
let lzPanelT = 0;
XH.tick.push(dt => {
  farmSync();
  lzPanelT += dt;
  if (lzPanelT < 5) return;
  lzPanelT = 0;
  if (moreSub === 'farm' && $('ovMore').classList.contains('on')) moreRender();
});
const _lzUpdate = update;
update = function (dt) {
  _lzUpdate(dt);
  if (!ready) return;
  wxFrame(dt);
  fishStep(dt);
  agiStep(dt);
  funStep(dt);
  if (!anyPanel()) magnetPull(dt);
};
wxChip();
buffChip();
farmSync();

/* =====================================================================
   ⚔️ 펫 배틀 (1) 저장 · 능력치 · 팀
   - S.x.bt 아래에만 저장해요. 싸워 본 펫만 기록이 남아요
   ===================================================================== */
const BT = D.BT;
const BT_MAX_LV = 30, BT_TEAM = 3, BT_SLOTS = 4, BT_ENERGY = 10;
const BT_SK = {};
BT.SKILLS.forEach(s => { BT_SK[s.id] = s; });
const BT_EL_OF = {};
Object.keys(BT.KIND).forEach(el => BT.KIND[el].split(' ').forEach(k => { BT_EL_OF[k] = el; }));
function btData() {
  return xs('bt', {
    coin: 60, pet: {}, team: [], it: { potion: 3, juice: 1, treat: 2 }, charm: {}, league: {}, tower: { best: 0, runs: 0 },
    rate: 1000, topRate: 1000, tierGot: {}, wins: 0, losses: 0, wild: 0, friends: 0, seen: {}, super: 0, streak: 0, bestStreak: 0,
    day: '', ms: [], msBonus: 0, auto: 0, fast: 0, intro: 0
  });
}
const btElem = k => BT_EL_OF[k] || 'rock';
const btNeed = lv => 30 + lv * 18;
function btPetRec(pid, make) {
  const d = btData();
  let r = d.pet[pid];
  if (!r && make) r = d.pet[pid] = { lv: 1, x: 0, s: null, c: '' };
  return r || { lv: 1, x: 0, s: null, c: '' };
}
function btGainXp(pid, v) {
  const r = btPetRec(pid, true);
  const l0 = r.lv;
  r.x += Math.round(v);
  while (r.lv < BT_MAX_LV && r.x >= btNeed(r.lv)) { r.x -= btNeed(r.lv); r.lv++; }
  if (r.lv >= BT_MAX_LV) r.x = 0;
  const learned = BT.SKILLS.filter(s => s.lv > l0 && s.lv <= r.lv && (!s.el || s.el === btElem((petById(pid) || {}).k)));
  return { up: r.lv - l0, lv: r.lv, learned };
}
// 이 펫이 지금 레벨에서 배운 기술
function btKnown(kind, lv) {
  const el = btElem(kind);
  return BT.SKILLS.filter(s => (!s.el || s.el === el) && s.lv <= lv);
}
// 고른 기술이 없으면 센 속성 기술부터 채워요. 기본 공격은 늘 포함
function btAutoSkills(kind, lv) {
  const known = btKnown(kind, lv).filter(s => s.id !== 'tackle');
  known.sort((a, b) => (b.el ? 1 : 0) - (a.el ? 1 : 0) || b.lv - a.lv);
  return ['tackle'].concat(known.slice(0, BT_SLOTS - 1).map(s => s.id));
}
function btLoadout(pid) {
  const p = petById(pid);
  if (!p) return ['tackle'];
  const r = btPetRec(pid);
  const known = btKnown(p.k, r.lv).map(s => s.id);
  if (!Array.isArray(r.s)) return btAutoSkills(p.k, r.lv);
  const list = r.s.filter(id => known.includes(id) && id !== 'tackle').slice(0, BT_SLOTS - 1);
  return ['tackle'].concat(list);
}
function btToggleSkill(pid, sid) {
  const p = petById(pid);
  if (!p || sid === 'tackle' || !BT_SK[sid]) return false;
  const r = btPetRec(pid, true);
  if (!btKnown(p.k, r.lv).some(s => s.id === sid)) return false;
  const list = btLoadout(pid).slice(1);
  const i = list.indexOf(sid);
  if (i >= 0) list.splice(i, 1);
  else {
    if (list.length >= BT_SLOTS - 1) list.shift();
    list.push(sid);
  }
  r.s = list;
  saveNow();
  return true;
}
const btCharmDef = id => BT.CHARMS.find(c => c.id === id);
function btEquipCharm(pid, cid) {
  const d = btData(), r = btPetRec(pid, true);
  if (cid && !d.charm[cid]) return false;
  if (cid) for (const k in d.pet) if (d.pet[k].c === cid) d.pet[k].c = '';   // 부적은 한 번에 한 마리
  r.c = cid || '';
  saveNow();
  return true;
}
// 펫 종류 · 레벨 · 나이 · 네온으로 능력치를 정해요
function btStats(kind, lv, age, neon, charm, train) {
  const d = PET[kind];
  let hp = 70 + d.r * 14 + age * 7 + neon * 18 + lv * 7;
  let atk = 13 + d.r * 2.6 + age * 1.2 + neon * 3.5 + lv * 1.35;
  let def = 9 + d.r * 1.8 + age + neon * 2.5 + lv * 1.05;
  let spd = 10 + d.r * 1.4 + age * .4 + lv * .5;
  let crit = .07;
  if (d.t === 'bird') { spd *= 1.25; hp *= .92; }
  if (d.t === 'dragon') { atk *= 1.1; }
  if (d.legs === 'long') spd *= 1.12;
  if (d.legs === 'short') def *= 1.12;
  const size = d.size || 1;
  hp *= 1 + (size - 1) * .45;
  spd *= 1 - (size - 1) * .25;
  if (train) { spd *= 1 + train.spd; hp *= 1 + train.sta; crit += train.chm; }
  const m = (btCharmDef(charm) || {}).m || {};
  return {
    hp: Math.round(hp * (1 + (m.hp || 0))), atk: atk * (1 + (m.atk || 0)), def: def * (1 + (m.def || 0)),
    spd: spd * (1 + (m.spd || 0)), crit: crit + (m.crit || 0), regen: m.regen || 0, drain: m.drain || 0, will: m.will || 0
  };
}
function btUnit(kind, lv, age, neon, o) {
  o = o || {};
  const st = btStats(kind, lv, age, neon, o.charm, o.train);
  return {
    pid: o.pid || '', k: kind, el: btElem(kind), lv, name: o.name || (neon ? '네온 ' : '') + PET[kind].n, em: PET[kind].em,
    st, max: st.hp, hp: st.hp, nrg: 4, shield: 0, fx: {}, skills: o.skills || btAutoSkills(kind, lv), willLeft: st.will, fought: false
  };
}
function btMyUnit(pid) {
  const p = petById(pid);
  if (!p) return null;
  const r = btPetRec(pid);
  const train = { spd: trMul(pid, 'spd'), sta: trMul(pid, 'sta'), chm: trMul(pid, 'chm') };
  return btUnit(p.k, r.lv, p.age, p.neon || 0, { pid, name: petName(p), charm: r.c, train, skills: btLoadout(pid) });
}
// 사라진 펫을 지우고, 팀이 비었으면 가장 센 펫으로 채워요
function btTeam() {
  const d = btData();
  d.team = d.team.filter((id, i) => petById(id) && d.team.indexOf(id) === i).slice(0, BT_TEAM);
  if (!d.team.length) d.team = S.pets.slice().sort((a, b) => btPower(b) - btPower(a)).slice(0, BT_TEAM).map(p => p.id);
  return d.team;
}
function btPower(p) {
  const r = btPetRec(p.id);
  const s = btStats(p.k, r.lv, p.age, p.neon || 0, r.c);
  return Math.round(s.hp * .5 + s.atk * 4 + s.def * 3 + s.spd * 2);
}
function btTeamLv() {
  const t = btTeam();
  return t.length ? Math.round(t.reduce((a, id) => a + btPetRec(id).lv, 0) / t.length) : 1;
}
function btTeamToggle(pid) {
  const t = btTeam(), i = t.indexOf(pid);
  if (i >= 0) { if (t.length <= 1) { toast('팀에는 적어도 한 마리가 필요해요'); return false; } t.splice(i, 1); }
  else if (t.length >= BT_TEAM) { toast('팀은 ' + BT_TEAM + '마리까지예요. 먼저 한 마리를 빼요'); return false; }
  else if (petById(pid)) t.push(pid);
  saveNow();
  return true;
}
function btLead(pid) {
  const t = btTeam(), i = t.indexOf(pid);
  if (i <= 0) return false;
  t.splice(i, 1);
  t.unshift(pid);
  saveNow();
  return true;
}
function btClean() {
  const d = btData();
  for (const id in d.pet) if (!petById(id)) delete d.pet[id];
}
XH.sell.push(btClean);
XH.neon.push(btClean);

/* =====================================================================
   ⚔️ 펫 배틀 (2) 턴 계산 — 화면과 상관없이 결과를 '장면 목록'으로 만들어요
   ===================================================================== */
let bt = null;     // 진행 중인 배틀 (저장하지 않아요)
const btCur = side => bt.side[side].list[bt.side[side].i];
const btAlive = side => bt.side[side].list.filter(u => u.hp > 0).length;
function btSay(t, o) { bt.queue.push(Object.assign({ t, snap: btSnap() }, o || {})); }
function btSnap() {
  return [0, 1].map(s => {
    const u = btCur(s);
    return { i: bt.side[s].i, hp: Math.max(0, u.hp), nrg: u.nrg, shield: u.shield, fx: Object.keys(u.fx) };
  });
}
function btEff(atkEl, defEl) {
  if (!atkEl) return 1;
  if (BT.ELEM[atkEl].beats.includes(defEl)) return 1.5;
  if (BT.ELEM[defEl].beats.includes(atkEl)) return .7;
  return 1;
}
const btAtk = u => u.st.atk * (u.fx.atkUp ? 1.35 : 1) * (u.fx.atkDown ? .72 : 1);
const btDef = u => u.st.def * (u.fx.defUp ? 1.4 : 1) * (u.fx.defDown ? .68 : 1);
const btSpd = u => u.st.spd * (u.fx.slow ? .6 : 1);
// 한 번 때릴 때의 기본 피해 (난수 · 급소 제외)
function btBase(a, b, sk) {
  let v = btAtk(a) * 1.65 * (sk.per || sk.pow) * (60 / (60 + btDef(b) * 1.6));
  v *= btEff(sk.el, b.el);
  if (sk.el && sk.el === a.el) v *= 1.1;
  if (sk.combo && b.fx[sk.combo]) v *= 1.4;
  if (sk.desperate) v *= 1 + (1 - a.hp / a.max) * .8;
  return v;
}
function btHurt(u, dmg, pierce) {
  // 관리자 무적: 내 팀(0번) 유닛은 피해를 받지 않아요
  if (window.SBXA && SBXA.god && bt && bt.side && bt.side[0].list.includes(u)) return { dealt: 0, blocked: 0 };
  let left = Math.max(1, Math.round(dmg)), blocked = 0;
  if (u.shield > 0) {
    if (pierce) u.shield = 0;
    else { blocked = Math.min(u.shield, left); u.shield -= blocked; left -= blocked; }
  }
  if (left >= u.hp && u.hp > 1 && u.willLeft) { u.willLeft = 0; left = u.hp - 1; btSay('📿 ' + u.name + '이(가) 꿋꿋이 버텼어요!'); }
  u.hp = Math.max(0, u.hp - left);
  return { dealt: left, blocked };
}
function btHeal(u, v) {
  const before = u.hp;
  u.hp = Math.min(u.max, u.hp + Math.round(v));
  return u.hp - before;
}
function btApplyFx(side, fx) {
  const [kind, chance, who, val] = fx;
  const ts = who === 'me' ? side : 1 - side;
  const u = btCur(ts);
  if (u.hp <= 0 || Math.random() > chance) return;
  if (kind === 'heal') { const v = btHeal(u, u.max * val); btSay('💚 ' + u.name + ' 체력 +' + v, { hit: ts, heal: 1 }); }
  else if (kind === 'shield') { u.shield = Math.min(u.max, u.shield + Math.round(u.max * val)); btSay('🛡️ ' + u.name + '에게 방어막!'); }
  else if (kind === 'energy') { u.nrg = Math.min(BT_ENERGY, u.nrg + val); btSay('🔋 ' + u.name + ' 기력 +' + val); }
  else if (kind === 'cleanse') { Object.keys(u.fx).forEach(k => { if (BT.STATUS[k].bad) delete u.fx[k]; }); btSay('🫧 ' + u.name + '의 나쁜 상태가 씻겼어요'); }
  else if (kind === 'stun') {
    if (u.stunGuard > 0) return;           // 연속 기절 방지
    u.fx.stun = 1;
    btSay('💫 ' + u.name + '이(가) 기절했어요!');
  } else {
    u.fx[kind] = Math.max(u.fx[kind] || 0, val);
    btSay(BT.STATUS[kind].em + ' ' + u.name + ' · ' + BT.STATUS[kind].n);
  }
}
function btUseSkill(side, sid) {
  const a = btCur(side), b = btCur(1 - side), sk = BT_SK[sid] || BT_SK.tackle;
  a.nrg = Math.max(0, a.nrg - sk.cost);
  btSay(sk.em + ' ' + a.name + '의 ' + sk.n + '!', { act: side });
  if (side === 0 && sk.el) btMission('skill', 1);
  let total = 0;
  if (sk.pow > 0) {
    const eff = btEff(sk.el, b.el);
    const hits = sk.hits ? ri(sk.hits[0], sk.hits[1]) : 1;
    let crits = 0, blocked = 0;
    for (let i = 0; i < hits && b.hp > 0; i++) {
      const crit = Math.random() < a.st.crit + (sk.crit || 0);
      if (crit) crits++;
      const r = btHurt(b, btBase(a, b, sk) * rnd(.9, 1.1) * (crit ? 1.6 : 1), sk.pierce);
      total += r.dealt; blocked += r.blocked;
    }
    const tags = (hits > 1 ? ' ' + hits + '연타' : '') + (crits ? ' 💢급소' : '') + (eff > 1 ? ' · 효과가 굉장해!' : eff < 1 ? ' · 효과가 별로…' : '') + (blocked ? ' (방어막 ' + blocked + ')' : '');
    btSay('💥 ' + b.name + '에게 ' + total + ' 피해' + tags, { hit: 1 - side, dmg: total, crit: crits });
    if (side === 0 && eff > 1) { btData().super++; btMission('super', 1); }
    const drain = (sk.drain || 0) + a.st.drain;
    if (drain && total) { const v = btHeal(a, total * drain); if (v) btSay('🩸 ' + a.name + ' 체력 +' + v, { hit: side, heal: 1 }); }
    if (sk.recoil && total) { const v = Math.max(1, Math.round(total * sk.recoil)); a.hp = Math.max(1, a.hp - v); btSay('💢 반동으로 ' + a.name + ' -' + v); }
  }
  if (sk.fx) sk.fx.forEach(f => btApplyFx(side, f));
}
function btItemUsable(id) {
  const u = btCur(0);
  if (!(btData().it[id] > 0)) return false;
  if (id === 'potion' || id === 'bigpot') return u.hp < u.max;
  if (id === 'juice') return u.nrg < BT_ENERGY;
  if (id === 'powder') return Object.keys(u.fx).some(k => BT.STATUS[k].bad);
  if (id === 'feather') return bt.side[0].list.some(x => x.hp <= 0);
  if (id === 'treat') return bt.mode === 'wild' && btCur(1).hp < btCur(1).max * .5;
  return false;
}
function btUseItem(id) {
  const d = btData(), u = btCur(0);
  d.it[id]--;
  btMission('item', 1);
  const def = BT.ITEMS.find(x => x.id === id);
  btSay(def.em + ' ' + def.n + '을(를) 썼어요', { act: 0 });
  if (id === 'potion' || id === 'bigpot') btSay('💚 ' + u.name + ' 체력 +' + btHeal(u, u.max * (id === 'potion' ? .4 : .8)), { hit: 0, heal: 1 });
  else if (id === 'juice') { u.nrg = Math.min(BT_ENERGY, u.nrg + 6); btSay('🔋 기력이 차올랐어요'); }
  else if (id === 'powder') btApplyFx(0, ['cleanse', 1, 'me', 0]);
  else if (id === 'feather') {
    const x = bt.side[0].list.find(m => m.hp <= 0);
    x.hp = Math.round(x.max * .5); x.fx = {};
    btSay('🪶 ' + x.name + '이(가) 다시 일어났어요!');
  } else if (id === 'treat') btTame();
}
function btTameChance() {
  const e = btCur(1);
  return clamp((.72 - PET[e.k].r * .14) * (1.25 - e.hp / e.max), .04, .9);
}
function btTame() {
  const e = btCur(1);
  if (Math.random() >= btTameChance()) return btSay('🍪 ' + e.name + '이(가) 간식만 먹고 모른 척해요…');
  bt.tamed = true;
  btSay('💞 ' + e.name + '이(가) 친구가 되었어요!');
  btFinish(true);
}
// 상대의 선택: 끝낼 수 있으면 끝내고, 위험하면 회복 · 방어, 아니면 점수가 높은 기술
function btChoose(side) {
  const a = btCur(side), b = btCur(1 - side);
  const usable = a.skills.map(id => BT_SK[id]).filter(s => s && s.cost <= a.nrg);
  let best = BT_SK.tackle, bs = -1;
  usable.forEach(s => {
    let v = 0;
    if (s.pow > 0) {
      v = btBase(a, b, s) * (s.hits ? (s.hits[0] + s.hits[1]) / 2 : 1);
      if (v >= b.hp + b.shield) v += 500 - s.cost * 5;
      v -= s.cost * 1.2;
    }
    (s.fx || []).forEach(([kind, ch, who, val]) => {
      const t = who === 'me' ? a : b;
      if (kind === 'heal') v += t.hp < t.max * .5 ? t.max * val * 1.3 : 0;
      else if (kind === 'shield') v += t.shield ? 0 : t.max * val * (t.hp < t.max * .6 ? .8 : .3);
      else if (kind === 'energy') v += a.nrg < 4 ? 12 : 2;
      else if (kind === 'cleanse') v += Object.keys(a.fx).some(k => BT.STATUS[k].bad) ? 18 : 0;
      else if (!t.fx[kind]) v += ch * (kind === 'stun' ? 26 : 16);
    });
    v *= rnd(.8, 1.2);
    if (v > bs) { bs = v; best = s; }
  });
  return best.id;
}
function btBestSwitch(side) {
  const sd = bt.side[side], foe = btCur(1 - side);
  let best = -1, bs = -1e9;
  sd.list.forEach((u, i) => {
    if (u.hp <= 0) return;
    const v = btEff(u.el, foe.el) * 100 - btEff(foe.el, u.el) * 60 + u.hp / u.max * 40;
    if (v > bs) { bs = v; best = i; }
  });
  return best;
}
function btSendOut(side, i) {
  const sd = bt.side[side];
  sd.i = i;
  const u = btCur(side);
  u.fought = true;
  if (side === 1) btData().seen[u.k] = 1;
  btSay((side ? '⬅️ 상대는 ' : '➡️ 가라, ') + u.name + (side ? '을(를) 내보냈어요' : '!'), { swap: side });
}
function btAct(side, act) {
  const u = btCur(side);
  if (u.hp <= 0 || bt.over) return;
  if (u.fx.stun) { delete u.fx.stun; u.stunGuard = 2; return btSay('💫 ' + u.name + '은(는) 어질어질해서 움직이지 못했어요'); }
  if (act.type === 'item') btUseItem(act.id);
  else btUseSkill(side, act.id);
}
// 턴 끝: 지속 피해 · 재생 · 남은 턴 · 기력
function btEndTurn() {
  [0, 1].forEach(s => {
    const u = btCur(s);
    if (u.hp <= 0) return;
    if (u.fx.burn) { const v = Math.max(1, Math.round(u.max * .065)); u.hp = Math.max(0, u.hp - v); btSay('🥵 ' + u.name + ' 화상 -' + v, { hit: s }); }
    if (u.fx.poison) { u.venom = Math.min(4, (u.venom || 0) + 1); const v = Math.max(1, Math.round(u.max * (.03 + u.venom * .015))); u.hp = Math.max(0, u.hp - v); btSay('🤢 ' + u.name + ' 중독 -' + v, { hit: s }); }
    else u.venom = 0;
    if (u.hp > 0 && u.fx.regen) { const v = btHeal(u, u.max * .08); if (v) btSay('💚 ' + u.name + ' 재생 +' + v, { hit: s, heal: 1 }); }
    Object.keys(u.fx).forEach(k => { if (k !== 'stun' && --u.fx[k] <= 0) delete u.fx[k]; });
    if (u.stunGuard > 0) u.stunGuard--;
    if (u.hp > 0) u.nrg = Math.min(BT_ENERGY, u.nrg + 2 + u.st.regen);
  });
}
function btCheckDown() {
  for (const s of [1, 0]) {
    if (bt.over) return;
    const u = btCur(s);
    if (u.hp > 0) continue;
    if (!u.downSaid) { u.downSaid = true; btSay('😵 ' + u.name + '이(가) 쓰러졌어요', { down: s }); }
    if (!btAlive(s)) return btFinish(s === 1);
    if (s === 1) { btSendOut(1, btBestSwitch(1)); btCur(1).downSaid = false; }
    else bt.needSwitch = true;
  }
}
// 플레이어의 한 턴. act = {type:'skill'|'item'|'switch', id}
function btTurn(act) {
  if (!bt || bt.over) return false;
  if (bt.needSwitch) {
    if (act.type !== 'switch' || !bt.side[0].list[act.id] || bt.side[0].list[act.id].hp <= 0) return false;
    bt.needSwitch = false;
    btSendOut(0, act.id);
    btCur(0).downSaid = false;
    return true;
  }
  const me = btCur(0);
  if (act.type === 'skill' && (!me.skills.includes(act.id) || BT_SK[act.id].cost > me.nrg)) return false;
  if (act.type === 'item' && !btItemUsable(act.id)) return false;
  if (act.type === 'switch' && (act.id === bt.side[0].i || !bt.side[0].list[act.id] || bt.side[0].list[act.id].hp <= 0)) return false;
  bt.turn++;
  const foeAct = { type: 'skill', id: btChoose(1) };
  const pri = a => a.type !== 'skill' ? 2 : (BT_SK[a.id].prio || 0);
  let order = [0, 1];
  const dp = pri(foeAct) - pri(act);
  if (dp > 0 || (dp === 0 && btSpd(btCur(1)) * rnd(.92, 1.08) > btSpd(me))) order = [1, 0];
  if (act.type === 'switch') { btSendOut(0, act.id); order = [1]; }
  for (const s of order) {
    if (bt.over) break;
    btAct(s, s ? foeAct : act);
    if (btCur(0).hp <= 0 || btCur(1).hp <= 0) break;   // 쓰러지면 남은 행동은 없어요
  }
  if (!bt.over) btEndTurn();
  if (!bt.over) btCheckDown();
  if (!bt.over && bt.turn >= 60) { btSay('⌛ 너무 오래 걸려서 판정을 해요'); btFinish(btRatio(0) >= btRatio(1)); }
  return true;
}
const btRatio = s => bt.side[s].list.reduce((a, u) => a + Math.max(0, u.hp) / u.max, 0) / bt.side[s].list.length;
function btBegin(mode, foes, info) {
  if (bt && !bt.over) { btShow(); toast('진행 중인 배틀이 있어요'); return false; }
  // 배틀 탑은 처음 데려간 팀으로 끝까지 올라가요
  const mine = (mode === 'tower' ? tower.team : btTeam()).map(btMyUnit).filter(Boolean);
  if (mode === 'tower' && !mine.some(u => tower.hp[u.pid] !== 0)) { toast(btTowerCash(true) || '🗼 함께 오를 펫이 없어요'); return false; }
  if (!mine.length) { toast('🐾 펫이 있어야 배틀할 수 있어요'); return false; }
  if (race.on || agi) { toast('지금은 배틀할 수 없어요 (레이스 · 어질리티 중)'); return false; }
  bt = { mode, info: info || {}, side: [{ list: mine, i: 0 }, { list: foes, i: 0 }], queue: [], turn: 0, over: false, win: false, needSwitch: false, result: '', wait: 0 };
  if (mode === 'tower') btTowerPrep(mine);
  mine[bt.side[0].i].fought = true;
  btData().seen[foes[0].k] = 1;
  btSay((info && info.say) || '⚔️ 배틀 시작!');
  btShow();
  sfx(330, .12, 'square', .04);
  setTimeout(() => sfx(660, .18, 'square', .04), 130);
  return true;
}

/* =====================================================================
   ⚔️ 펫 배틀 (3) 리그 · 친선 매치 · 배틀 탑 · 야생 배틀과 결과 보상
   ===================================================================== */
function btFoes(team) { return team.map(([k, lv, age, neon]) => btUnit(k, lv, age, neon)); }
const btLeagueOpen = i => i === 0 || !!btData().league[BT.LEAGUE[i - 1].id];
function btLeagueStart(i) {
  const t = BT.LEAGUE[i];
  if (!t) return false;
  if (!btLeagueOpen(i)) { toast('앞의 상대를 먼저 이겨야 해요'); return false; }
  return btBegin('league', btFoes(t.team), { i, name: t.n, say: t.em + ' ' + t.n + ': "' + t.say + '"' });
}
function btTier(rate) {
  let i = 0;
  BT.TIERS.forEach((t, n) => { if (rate >= t.at) i = n; });
  return i;
}
// 내 팀 레벨과 점수에 맞춰 상대 팀을 만들어요
function btLadderFoes() {
  const d = btData(), lv = btTeamLv(), size = Math.max(1, btTeam().length), ti = btTier(d.rate);
  const pool = PETS.filter(p => p.egg !== 'rb' && p.r <= Math.min(4, 1 + ti));
  const out = [];
  for (let i = 0; i < size; i++) {
    const p = pick(pool);
    const l = clamp(lv + ri(-2, 1) + Math.floor(ti / 2), 1, BT_MAX_LV);
    out.push(btUnit(p.k, l, clamp(Math.round(l / 5) + ri(0, 1), 0, 5), ti >= 4 && Math.random() < .5 ? 1 : 0));
  }
  return out;
}
const BT_NAMES = ['콩이네', '보리네', '초코네', '하늘이', '다온이', '솔이네', '루비네', '단풍이', '마루네', '별찌'];
function btLadderStart() {
  const name = pick(BT_NAMES);
  return btBegin('ladder', btLadderFoes(), { name, say: '🏅 친선 매치 · 상대: ' + name });
}
function btTierClaim(i) {
  const d = btData(), t = BT.TIERS[i];
  if (!t || d.tierGot[i] || d.topRate < t.at) return false;
  d.tierGot[i] = 1;
  d.coin += t.coin;
  toast(t.em + ' ' + t.n + ' 등급 보상! 🪙 +' + t.coin + ' · ' + xGive({ b: 500 + i * 1500, x: 20 + i * 15 }), 3200);
  return true;
}
const btTierReady = () => BT.TIERS.some((t, i) => !btData().tierGot[i] && btData().topRate >= t.at);

// ----- 배틀 탑: 체력이 이어지고, 층마다 축복을 골라요 -----
let tower = null;
function btTowerStart() {
  if (bt && !bt.over) { btShow(); return false; }
  if (race.on || agi) { toast('지금은 도전할 수 없어요'); return false; }
  if (!btTeam().length) { toast('🐾 펫이 있어야 해요'); return false; }
  tower = { floor: 1, team: btTeam().slice(), coin: 0, hp: {}, mod: { atk: 0, def: 0, hp: 0, nrg: 0, crit: 0 }, choice: null };
  btData().tower.runs++;
  return btTowerFight();
}
function btTowerFoes(floor) {
  const boss = floor % 5 === 0;
  const lv = clamp(Math.round(btTeamLv() * .45 + floor) - 1, 1, 45);
  const maxR = Math.min(4, 1 + Math.floor(floor / 4));
  const pool = PETS.filter(p => p.r <= maxR && (floor > 12 || p.egg !== 'rb'));
  const n = boss ? 1 : floor < 3 ? 1 : floor < 8 ? 2 : 3;
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = boss ? pick(pool.filter(x => x.r === maxR)) : pick(pool);
    const u = btUnit(p.k, lv, clamp(Math.floor(floor / 2), 0, 5), floor >= 15 ? 1 : 0);
    if (boss) {
      u.name = '👑 대왕 ' + PET[p.k].n;
      u.max = u.hp = Math.round(u.max * 2.1);
      u.st.atk *= 1.12;
    }
    out.push(u);
  }
  return out;
}
function btTowerFight() {
  if (!tower || tower.choice) return false;
  return btBegin('tower', btTowerFoes(tower.floor), { say: '🗼 배틀 탑 ' + tower.floor + '층' + (tower.floor % 5 === 0 ? ' · 대왕이 기다려요!' : '') });
}
function btTowerPrep(mine) {
  const m = tower.mod;
  mine.forEach(u => {
    u.st.atk *= 1 + m.atk;
    u.st.def *= 1 + m.def;
    u.st.crit += m.crit;
    u.max = Math.round(u.max * (1 + m.hp));
    const keep = tower.hp[u.pid];
    u.hp = keep === undefined ? u.max : Math.round(u.max * keep);
    u.nrg = Math.min(BT_ENERGY, u.nrg + m.nrg);
  });
  const first = mine.findIndex(u => u.hp > 0);
  bt.side[0].i = Math.max(0, first);
}
function btTowerOffer() {
  const down = Object.values(tower.hp).some(v => v <= 0);
  const pool = BT.BLESS.filter(b => b.id !== 'revive' || down);
  const out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
  if (down && !out.includes('revive') && Math.random() < .6) out[0] = 'revive';
  return out;
}
function btBless(id) {
  if (!tower || !tower.choice || !tower.choice.includes(id)) return false;
  const m = tower.mod;
  if (id === 'rest') for (const k in tower.hp) { if (tower.hp[k] > 0) tower.hp[k] = Math.min(1, tower.hp[k] + .35); }
  else if (id === 'revive') for (const k in tower.hp) { if (tower.hp[k] <= 0) tower.hp[k] = .3; }
  else if (id === 'atk') m.atk += .1;
  else if (id === 'def') m.def += .12;
  else if (id === 'hp') m.hp += .1;
  else if (id === 'nrg') m.nrg += 2;
  else if (id === 'crit') m.crit += .08;
  else if (id === 'coin') tower.coin = Math.round(tower.coin * 1.25) + 5;
  tower.choice = null;
  tower.floor++;
  sfx(880, .1);
  return true;
}
// 탑에서 나가며 모은 보상을 받아요 (지면 코인 절반)
function btTowerCash(lost) {
  if (!tower) return '';
  const cleared = lost || !tower.choice ? tower.floor - 1 : tower.floor;
  const coin = Math.round(tower.coin * (lost ? .5 : 1));
  tower = null;
  if (!cleared) return '';
  btData().coin += coin;
  return '🗼 ' + cleared + '층 돌파 · 🪙 +' + coin + ' · ' + xGive({ b: cleared * cleared * 40 + cleared * 120, x: cleared * 8 });
}

// ----- 배틀이 끝났을 때 -----
function btReward(win) {
  const d = btData(), foes = bt.side[1].list, mode = bt.mode;
  const avg = foes.reduce((a, u) => a + u.lv, 0) / foes.length;
  const lines = [];
  const xpAll = (12 + avg * 5) * foes.length * (win ? 1 : .3) * (mode === 'league' ? 1.6 : 1);
  const team = bt.side[0].list;
  team.forEach(u => {
    const r = btGainXp(u.pid, xpAll * (u.fought ? 1 : .45));
    if (r.up) lines.push('⬆️ ' + u.name + ' 배틀 Lv.' + r.lv + (r.learned.length ? ' · 새 기술 ' + r.learned.map(s => s.n).join(', ') : ''));
    const p = petById(u.pid);
    if (p && win && u.fought) petXp(p, Math.round(8 + avg));
  });
  if (win) {
    d.wins++;
    d.streak++;
    d.bestStreak = Math.max(d.bestStreak, d.streak);
    btMission('win', 1);
  } else { d.losses++; d.streak = 0; }
  if (mode === 'league') {
    const t = BT.LEAGUE[bt.info.i];
    if (win) {
      const first = !d.league[t.id];
      d.league[t.id] = (d.league[t.id] || 0) + 1;
      const coin = first ? t.coin : Math.round(t.coin * .2);
      d.coin += coin;
      lines.unshift((first ? '🎖️ 첫 승리! ' : '') + '🪙 +' + coin + ' · ' + xGive({ b: first ? t.bucks : Math.round(t.bucks * .1), x: first ? 60 : 12 }));
      if (first) award(bt.info.i === BT.LEAGUE.length - 1 ? 20 : 3);
    }
  } else if (mode === 'ladder') {
    const gap = 1000 + (avg - btTeamLv()) * 20;
    const delta = win ? Math.round(clamp(28 + (gap - 1000) / 8 + Math.min(10, d.streak * 2), 15, 48)) : -18;
    d.rate = Math.max(800, d.rate + delta);
    d.topRate = Math.max(d.topRate, d.rate);
    lines.unshift('🏅 점수 ' + (delta > 0 ? '+' : '') + delta + ' → ' + d.rate);
    if (win) {
      const coin = 14 + btTier(d.rate) * 6;
      d.coin += coin;
      btMission('ladder', 1);
      lines.unshift('🪙 +' + coin + ' · ' + xGive({ b: 180 + btTier(d.rate) * 110, x: 14 }));
    }
  } else if (mode === 'tower') {
    // 층을 넘으면 버틴 펫은 잠깐 숨을 골라요
    team.forEach(u => { tower.hp[u.pid] = u.hp > 0 ? Math.min(1, u.hp / u.max + (win ? .12 : 0)) : 0; });
    if (win && !btAlive(0)) tower.hp[btCur(0).pid] = .1;    // 함께 쓰러지면 선봉은 겨우 버텨요
    if (win) {
      const gain = 8 + tower.floor * 3 + (tower.floor % 5 === 0 ? 30 : 0);
      tower.coin += gain;
      d.tower.best = Math.max(d.tower.best, tower.floor);
      btMission('floor', 1);
      tower.choice = btTowerOffer();
      lines.unshift('🗼 ' + tower.floor + '층 돌파! 탑 코인 ' + tower.coin + ' (나갈 때 받아요)');
    } else lines.unshift(btTowerCash(true) || '🗼 1층에서 물러났어요');
  } else if (mode === 'wild') {
    if (win) {
      const e = foes[0];
      d.wild++;
      btMission('wild', 1);
      const coin = 6 + Math.round(e.lv * 1.4) + PET[e.k].r * 6;
      d.coin += coin;
      lines.unshift('🪙 +' + coin + ' · ' + xGive({ b: 60 + e.lv * 22, x: 8 + e.lv }));
      if (bt.tamed) {
        const { p } = givePet(e.k, {});
        d.friends++;
        btPetRec(p.id, true).lv = Math.max(1, e.lv - 2);
        lines.unshift('💞 새 친구 ' + PET[e.k].n + ' 합류!');
        submitRank();
      } else if (Math.random() < .12) { d.it.treat = (d.it.treat || 0) + 1; lines.push('🍪 우정 간식을 주웠어요'); }
      btWildRemove(bt.info.w);
    }
  }
  return lines;
}
function btFinish(win) {
  if (!bt || bt.over) return;
  bt.over = true;
  bt.win = win;
  bt.needSwitch = false;
  bt.result = btReward(win);
  btSay(win ? '🎉 이겼어요!' : '😢 졌어요… 다음엔 이길 수 있어요', { end: 1 });
  if (win) jingle(); else sfx(200, .4, 'sawtooth', .04);
  saveNow();
}
function btForfeit() {
  if (!bt || bt.over) return false;
  if (bt.mode === 'wild') {      // 야생에서는 그냥 달아나면 돼요
    bt = null;
    closeAll();
    toast('💨 무사히 도망쳤어요');
    return true;
  }
  btSay('🏳️ 배틀을 포기했어요');
  btFinish(false);
  return true;
}

// ----- 오늘의 배틀 임무 -----
function btMissions() {
  const d = btData(), day = xDay();
  if (d.day !== day || d.ms.length !== 3) {
    const r = xRand(xHash('bt' + day)), pool = BT.MISSIONS.slice();
    d.day = day; d.msBonus = 0; d.ms = [];
    for (let i = 0; i < 3; i++) d.ms.push({ k: pool.splice(Math.floor(r() * pool.length), 1)[0].k, got: 0, paid: 0 });
  }
  return d.ms;
}
const btMsDef = k => BT.MISSIONS.find(m => m.k === k);
function btMission(k, v) {
  btMissions().forEach(m => {
    const def = btMsDef(m.k);
    if (m.k !== k || !def || m.got >= def.need) return;
    m.got = Math.min(def.need, m.got + v);
    if (m.got >= def.need) toast('⚔️ 배틀 임무 달성: ' + def.n, 2400);
  });
}
const btMsReady = m => !!btMsDef(m.k) && !m.paid && m.got >= btMsDef(m.k).need;
function btMsClaim(i) {
  const d = btData(), m = btMissions()[i];
  if (!m || !btMsReady(m)) return false;
  const def = btMsDef(m.k);
  m.paid = 1;
  d.coin += def.coin;
  toast('⚔️ 임무 보상 🪙 +' + def.coin + ' · ' + xGive({ b: 400, x: 20 }), 2800);
  return true;
}
const btMsBonusReady = () => !btData().msBonus && btMissions().every(m => m.paid);
function btMsBonus() {
  if (!btMsBonusReady()) return false;
  btData().msBonus = 1;
  btData().coin += 120;
  toast('🌟 오늘의 배틀 완료! 🪙 +120 · ' + xGive({ b: 1200, inv: { grow: 1 } }), 3200);
  return true;
}
function btBuy(id) {
  const d = btData(), def = BT.ITEMS.find(x => x.id === id);
  if (!def) return false;
  if (d.coin < def.coin) { toast('🪙 배틀 코인이 부족해요'); return false; }
  if ((d.it[id] || 0) >= 99) { toast('더 가질 수 없어요'); return false; }
  d.coin -= def.coin;
  d.it[id] = (d.it[id] || 0) + 1;
  sfx(900, .08);
  saveNow();
  return true;
}
function btBuyCharm(id) {
  const d = btData(), def = btCharmDef(id);
  if (!def || d.charm[id]) return false;
  if (d.coin < def.coin) { toast('🪙 배틀 코인이 부족해요'); return false; }
  d.coin -= def.coin;
  d.charm[id] = 1;
  jingle();
  toast(def.em + ' ' + def.n + ' 획득! 팀 화면에서 달아 줘요', 2800);
  saveNow();
  return true;
}
// 벅스를 배틀 코인으로
function btExchange() {
  if (S.bucks < 1000) { toast('💰 1,000벅스가 필요해요'); return false; }
  S.bucks -= 1000;
  btData().coin += 25;
  sfx(1100, .08);
  saveNow();
  return true;
}

/* =====================================================================
   ⚔️ 펫 배틀 (4) 배틀 화면 — 뼈대는 한 번만 만들고 글자와 막대만 바꿔요
   ===================================================================== */
const btUi = (() => {
  const css = document.createElement('style');
  css.textContent = `
#ovBattle .card{max-width:620px;padding:12px}
.btside{display:flex;gap:10px;align-items:center;background:#15123a;border-radius:16px;padding:8px 10px;margin-bottom:6px;border:2px solid #ffffff14}
.btside.foe{flex-direction:row-reverse;text-align:right}
.btface{font-size:52px;line-height:1.1;flex:0 0 64px;text-align:center;transition:transform .18s,opacity .3s}
.btside.act .btface{transform:scale(1.25)}
.btside.hurt{animation:btshake .35s}
.btside.heal{border-color:#4ade80}
.btside.down .btface{opacity:.25;transform:rotate(90deg)}
@keyframes btshake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
.btinfo{flex:1;min-width:0;font-size:12px}
.btinfo b{font-size:14px}
.btbar{height:10px;background:#ffffff22;border-radius:6px;overflow:hidden;margin:3px 0}
.btbar i{display:block;height:100%;width:100%;transition:width .35s,background .35s}
.btbar.n{height:6px}
.btbar.n i{background:#38bdf8}
.btsub{display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap}
.btside.foe .btsub{flex-direction:row-reverse}
#btLog{background:#0006;border-radius:12px;padding:7px 10px;height:62px;overflow:hidden;font-size:13px;line-height:1.45;display:flex;flex-direction:column;justify-content:flex-end}
#btLog div{opacity:.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#btLog div:last-child{opacity:1;font-weight:900}
#btActs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:7px}
#btActs button,.btmini button{border:0;border-radius:12px;padding:9px 6px;font-weight:900;font-size:13px;color:#fff;background:#4338ca;cursor:pointer;touch-action:manipulation;min-height:46px}
#btActs button small{display:block;font-weight:700;font-size:10px;opacity:.85}
#btActs button:disabled,.btmini button:disabled{opacity:.4;cursor:default}
.btmini{display:flex;gap:6px;margin-top:6px}
.btmini button{flex:1;background:#334155;min-height:40px;font-size:12px;white-space:nowrap;padding:8px 3px}
.btmini button.on{background:#db2777}
#btRes{font-size:13px;text-align:center;line-height:1.7}
@media (max-height:520px){.btface{font-size:36px;flex-basis:46px}.btside{padding:4px 8px;margin-bottom:4px}#btLog{height:40px}#btActs{grid-template-columns:repeat(4,1fr);margin-top:4px}#btActs button{min-height:40px;padding:5px}.btmini{margin-top:4px}.btmini button{min-height:34px;padding:5px}#ovBattle{padding:4px}#ovBattle .card{max-height:98vh;padding:8px}#ovBattle h2{display:none}}`;
  document.head.appendChild(css);
  const ov = document.createElement('div');
  ov.className = 'ov'; ov.id = 'ovBattle';
  const side = (id, cls) => `<div class="btside ${cls}" id="${id}"><div class="btface"></div><div class="btinfo"><b></b><div class="btbar"><i></i></div><div class="btsub"><span class="hp"></span><span class="fx"></span></div><div class="btbar n"><i></i></div><div class="team"></div></div></div>`;
  ov.innerHTML = `<div class="card"><h2 id="btTitle">⚔️ 펫 배틀</h2>${side('btFoe', 'foe')}${side('btMe', '')}<div id="btLog"></div><div id="btRes"></div><div id="btActs"></div><div class="btmini" id="btMini"></div></div>`;
  document.body.appendChild(ov);
  const parts = id => {
    const el = ov.querySelector('#' + id);
    const q = s => el.querySelector(s);
    return { el, face: q('.btface'), name: q('.btinfo b'), hp: q('.btbar i'), hpt: q('.hp'), fx: q('.fx'), nrg: q('.btbar.n i'), team: q('.team') };
  };
  return { ov, side: [parts('btMe'), parts('btFoe')], log: ov.querySelector('#btLog'), acts: ov.querySelector('#btActs'), mini: ov.querySelector('#btMini'), res: ov.querySelector('#btRes'), title: ov.querySelector('#btTitle'), menu: '', flash: 0 };
})();
const BT_TITLE = { league: '🎖️ 배틀 리그', ladder: '🏅 친선 매치', tower: '🗼 배틀 탑', wild: '🌾 야생 배틀' };
function btShow() {
  if (!bt) return;
  closeAll();
  btUi.ov.classList.add('on');
  btUi.title.textContent = BT_TITLE[bt.mode] || '⚔️ 펫 배틀';
  btUi.log.innerHTML = '';
  btUi.menu = '';
  btPaint(bt.queue.length ? bt.queue[0].snap : btSnap());
  btMenu();
}
function btPaint(snap) {
  snap.forEach((v, s) => {
    const u = bt.side[s].list[v.i], p = btUi.side[s], ratio = v.hp / u.max;
    p.face.textContent = u.em;
    p.name.textContent = u.name + ' Lv.' + u.lv + ' ' + BT.ELEM[u.el].em;
    p.hp.style.width = Math.round(ratio * 100) + '%';
    p.hp.style.background = ratio > .5 ? '#22c55e' : ratio > .2 ? '#facc15' : '#ef4444';
    p.hpt.textContent = '❤️ ' + v.hp + '/' + u.max + (v.shield ? ' 🛡️' + v.shield : '') + ' · 🔋' + v.nrg;
    p.fx.textContent = v.fx.map(k => BT.STATUS[k].em + BT.STATUS[k].n).join(' ');
    p.nrg.style.width = v.nrg / BT_ENERGY * 100 + '%';
    p.team.textContent = bt.side[s].list.map((x, i) => i === v.i ? '🔵' : x.hp > 0 ? '⚪' : '✖️').join('');
    p.el.classList.toggle('down', v.hp <= 0);
  });
}
function btFlash(ev) {
  btUi.side.forEach((p, s) => {
    p.el.classList.remove('act', 'hurt', 'heal');
    if (ev.act === s) p.el.classList.add('act');
    if (ev.hit === s) { void p.el.offsetWidth; p.el.classList.add(ev.heal ? 'heal' : 'hurt'); }
  });
  if (ev.dmg) sfx(ev.crit ? 130 : 190, .09, 'square', .05);
  else if (ev.heal) sfx(990, .08);
}
function btLogLine(t) {
  const line = document.createElement('div');
  line.textContent = t;
  btUi.log.appendChild(line);
  while (btUi.log.children.length > 3) btUi.log.removeChild(btUi.log.firstChild);
}
// 장면을 하나씩 보여 줘요
function btStep(dt) {
  if (!bt || !btUi.ov.classList.contains('on')) return;
  bt.wait -= dt;
  if (bt.wait > 0) return;
  const ev = bt.queue.shift();
  if (ev) {
    btLogLine(ev.t);
    btPaint(ev.snap);
    btFlash(ev);
    bt.wait = btData().fast ? .18 : .55;
    if (!bt.queue.length) { btPaint(btSnap()); btMenu(); }
    return;
  }
  if (btData().auto && !bt.over) {
    bt.wait = .2;
    btAutoTurn();
  }
}
function btAutoTurn() {
  if (!bt || bt.over) return false;
  if (bt.needSwitch) return btDo({ type: 'switch', id: btBestSwitch(0) });
  const u = btCur(0);
  if (u.hp < u.max * .3 && btItemUsable('potion')) return btDo({ type: 'item', id: 'potion' });
  return btDo({ type: 'skill', id: btChoose(0) });
}
function btDo(act) {
  if (!bt || !btTurn(act)) return false;
  btUi.menu = '';
  if (bt) { bt.wait = 0; btMenu(); }
  return true;
}
function btSkillBtn(sid) {
  const u = btCur(0), s = BT_SK[sid], eff = s.pow ? btEff(s.el, btCur(1).el) : 1;
  const mark = eff > 1 ? ' ▲유리' : eff < 1 ? ' ▼불리' : '';
  return `<button data-bs="${sid}" ${s.cost > u.nrg ? 'disabled' : ''}>${s.em} ${s.n}${mark}<small>🔋${s.cost} · ${s.d}</small></button>`;
}
function btMenuHtml() {
  const d = btData();
  if (btUi.menu === 'item') return BT.ITEMS.map(it => `<button data-bi="${it.id}" ${btItemUsable(it.id) ? '' : 'disabled'}>${it.em} ${it.n} ×${d.it[it.id] || 0}<small>${it.id === 'treat' && bt.mode === 'wild' ? '지금 성공률 ' + Math.round(btTameChance() * 100) + '% (체력 50% 아래)' : it.d}</small></button>`).join('');
  if (btUi.menu === 'swap' || bt.needSwitch) return bt.side[0].list.map((u, i) => `<button data-bw="${i}" ${u.hp <= 0 || i === bt.side[0].i ? 'disabled' : ''}>${u.em} ${esc(u.name)}<small>${BT.ELEM[u.el].em} 체력 ${Math.max(0, u.hp)}/${u.max} · ${btEff(u.el, btCur(1).el) > 1 ? '공격 유리' : btEff(btCur(1).el, u.el) > 1 ? '받는 피해 큼' : '보통'}</small></button>`).join('');
  return btCur(0).skills.map(btSkillBtn).join('');
}
function btMenu() {
  if (!bt) return;
  const busy = bt.queue.length > 0, d = btData();
  const q = s => btUi.ov.querySelectorAll(s);
  btUi.res.innerHTML = '';
  if (bt.over && !busy) return btResultMenu();
  btUi.acts.innerHTML = btMenuHtml();
  if (busy) btUi.acts.querySelectorAll('button').forEach(b => { b.disabled = true; });
  btUi.mini.innerHTML = `<button data-bm="swap" class="${btUi.menu === 'swap' ? 'on' : ''}">🔁 교체</button><button data-bm="item" class="${btUi.menu === 'item' ? 'on' : ''}">🎒 도구</button><button data-bm="auto" class="${d.auto ? 'on' : ''}">🤖 자동</button><button data-bm="fast" class="${d.fast ? 'on' : ''}">⏩ 빠르게</button><button data-bm="run">${bt.mode === 'wild' ? '💨 도망' : '🏳️ 포기'}</button>`;
  q('[data-bs]').forEach(b => { b.onclick = () => btDo({ type: 'skill', id: b.dataset.bs }); });
  q('[data-bi]').forEach(b => { b.onclick = () => btDo({ type: 'item', id: b.dataset.bi }); });
  q('[data-bw]').forEach(b => { b.onclick = () => btDo({ type: 'switch', id: +b.dataset.bw }); });
  q('[data-bm]').forEach(b => { b.onclick = () => {
    const k = b.dataset.bm;
    if (k === 'auto' || k === 'fast') { d[k] = d[k] ? 0 : 1; saveNow(); }
    else if (k === 'run') { btForfeit(); if (!bt) return; }
    else btUi.menu = btUi.menu === k ? '' : k;
    btMenu();
  }; });
}
function btResultMenu() {
  btUi.res.innerHTML = (bt.result || []).map(esc).join('<br>');
  let h = '';
  if (bt.mode === 'tower' && tower && tower.choice) {
    h = tower.choice.map(id => { const b = BT.BLESS.find(x => x.id === id); return `<button data-bb="${id}">${b.em} ${b.n}<small>${b.d} → ${tower.floor + 1}층</small></button>`; }).join('');
    h += `<button data-be="cash" style="background:#15803d">💰 여기서 나가기<small>탑 코인 ${tower.coin} 받기</small></button>`;
  } else {
    if (bt.mode === 'ladder') h += '<button data-be="again">🏅 다음 상대<small>친선 매치 한 판 더</small></button>';
    if (bt.mode === 'league' && bt.win && BT.LEAGUE[bt.info.i + 1]) h += `<button data-be="next">🎖️ 다음 상대<small>${BT.LEAGUE[bt.info.i + 1].n}</small></button>`;
    if (bt.mode === 'league' && !bt.win) h += '<button data-be="retry">🔁 다시 도전<small>팀과 기술을 바꿔 볼 수도 있어요</small></button>';
    h += '<button data-be="team" style="background:#0369a1">🐾 팀 · 기술<small>배틀 광장 열기</small></button><button data-be="close" style="background:#334155">닫기<small>섬으로 돌아가기</small></button>';
  }
  btUi.acts.innerHTML = h;
  btUi.mini.innerHTML = '';
  btUi.acts.querySelectorAll('[data-bb]').forEach(b => { b.onclick = () => { if (btBless(b.dataset.bb)) { bt = null; btTowerFight(); } }; });
  btUi.acts.querySelectorAll('[data-be]').forEach(b => { b.onclick = () => btLeave(b.dataset.be); });
}
function btLeave(how) {
  if (!bt || !bt.over) return;
  const i = bt.info.i;
  if (how === 'cash') { const msg = btTowerCash(false); if (msg) toast(msg, 3600); saveNow(); }
  bt = null;
  closeAll();
  if (how === 'again') btLadderStart();
  else if (how === 'next') btLeagueStart(i + 1);
  else if (how === 'retry') btLeagueStart(i);
  else if (how === 'team') btOpen('team');
}
// 탑의 축복을 고르는 중에 창을 닫아도 이어서 할 수 있어요
function btResume() {
  if (bt) { btShow(); return true; }
  if (tower) { if (tower.choice) return false; return btTowerFight(); }
  return false;
}

/* =====================================================================
   ⚔️ 펫 배틀 (5) 경기장과 야생 펫
   ===================================================================== */
{
  const p = PLACES.arena;
  const floor = mesh(new THREE.CircleGeometry(15, 40), mat('#d6b98c'), 1, 1, 1, p.x, .12, p.z);
  floor.rotation.x = -Math.PI / 2;
  const line = mesh(new THREE.TorusGeometry(9, .22, 6, 40), mat('#f8fafc'), 1, 1, 1, p.x, .16, p.z);
  line.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    if (Math.cos(a) < -.85 || Math.sin(a) > .85) continue;      // 광장 쪽과 남쪽은 입구
    const x = p.x + Math.cos(a) * 16, z = p.z + Math.sin(a) * 16;
    mesh(CYL, mat('#e5e7eb'), 1, 5, 1, x, 2.5, z);
    mesh(CON, mat(i % 2 ? '#ef4444' : '#3b82f6'), 1.6, 1.4, 1.6, x, 5.7, z);
    SOLIDS.push({ x, z, r: .6 });
  }
  const sign = label('⚔️ 배틀 경기장', '#fca5a5', 9);
  sign.position.set(p.x, 10, p.z);
  scene.add(sign);
}
const wilds = [];
const BT_WILD_BACK = 45;     // 다시 나타나기까지(초)
function btWildSpot(zone) {
  for (let i = 0; i < 25; i++) {
    const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * zone.r;
    const x = zone.x + Math.cos(a) * r, z = zone.z + Math.sin(a) * r;
    if (Math.hypot(x, z) < ISLAND_R - 6 && !SOLIDS.some(s => dist2(s.x, s.z, x, z) < s.r + 2)) return { x, z };
  }
  return { x: zone.x, z: zone.z };
}
function btWildSpawn(zi, slot) {
  const zone = BT.WILD[zi];
  const kind = pick(zone.pool), lv = ri(zone.lv[0], zone.lv[1]);
  const at = btWildSpot(zone);
  const g = buildPet(PET[kind], { scale: .78 });
  const tag = label('⚔️ 야생 ' + PET[kind].n + ' Lv.' + lv, '#fecaca', 4);
  tag.position.y = (g.userData.seat + 1.3) / g.userData.baseScale;
  tag.scale.multiplyScalar(.7 / g.userData.baseScale);
  g.add(tag);
  g.position.set(at.x, 0, at.z);
  scene.add(g);
  const w = { zi, kind, lv, g, tag, x: at.x, z: at.z, tx: at.x, tz: at.z, wait: rnd(0, 3), face: rnd(0, 6), back: 0, k: rnd(0, 6) };
  if (slot === undefined) wilds.push(w);
  else wilds[slot] = w;
  return w;
}
function btWildFree(w) {
  scene.remove(w.g);
  w.g.userData.mats.forEach(m => m.dispose());
  w.tag.material.map.dispose();
  w.tag.material.dispose();
}
function btWildRemove(w) {
  if (!w || !w.g || !wilds.includes(w) || w.back > 0) return;
  btWildFree(w);
  w.back = BT_WILD_BACK;
}
function btWildNear() {
  if (P.y > 4) return null;
  return wilds.find(w => !w.back && dist2(w.x, w.z, P.x, P.z) < 5) || null;
}
function btWildStart(w) {
  if (!w || w.back > 0) return false;
  const age = clamp(Math.round(w.lv / 6) + 1, 0, 5);
  return btBegin('wild', [btUnit(w.kind, w.lv, age, 0)], { w, say: '🌾 야생 ' + PET[w.kind].n + '이(가) 겨루고 싶어 해요!' });
}
function btWildStep(dt) {
  wilds.forEach((w, i) => {
    if (w.back > 0) {
      w.back -= dt;
      if (w.back <= 0) btWildSpawn(w.zi, i);
      return;
    }
    const far = Math.abs(w.x - P.x) > 110 || Math.abs(w.z - P.z) > 110;
    w.g.visible = !far;
    if (far) return;
    w.k += dt;
    let moving = false;
    if (dist2(w.x, w.z, P.x, P.z) < 8) w.face += angDiff(w.face, Math.atan2(P.x - w.x, P.z - w.z)) * Math.min(1, dt * 5);
    else if (w.wait > 0) {
      w.wait -= dt;
      if (w.wait <= 0) { const at = btWildSpot(BT.WILD[w.zi]); w.tx = at.x; w.tz = at.z; }
    } else {
      const d = dist2(w.x, w.z, w.tx, w.tz);
      if (d < .6) w.wait = rnd(1.5, 5);
      else {
        const a = Math.atan2(w.tx - w.x, w.tz - w.z);
        w.x += Math.sin(a) * 2.6 * dt; w.z += Math.cos(a) * 2.6 * dt;
        w.face += angDiff(w.face, a) * Math.min(1, dt * 6);
        collideSolids(w, .6);
        moving = true;
        if (w.k > 9) { w.k = 0; w.wait = 1; }    // 막히면 잠깐 쉬고 다른 곳으로
      }
    }
    const sw = moving ? Math.sin(w.k * 10) * .6 : 0;
    w.g.userData.legs.forEach((l, j) => { l.rotation.x = (j % 2 ? sw : -sw) * (j < 2 ? 1 : -1); });
    w.g.position.set(w.x, 0, w.z);
    w.g.rotation.y = w.face + Math.PI;
  });
}
BT.WILD.forEach((z, i) => { btWildSpawn(i); btWildSpawn(i); });
CTX_EXTRA.push((L, at) => {
  if (bt || tower) L.push(['btres', '⚔️ 진행 중인 배틀 이어하기', () => { if (!btResume()) btOpen('tower'); }, 'b3']);
  if (at('arena')) L.push(['arena', '⚔️ 배틀 광장 열기', () => btOpen('league'), 'b2']);
  const w = btWildNear();
  if (w && !bt && !race.on && !agi && !fun) L.push(['wild' + wilds.indexOf(w) + w.kind, '⚔️ 야생 ' + PET[w.kind].n + ' Lv.' + w.lv + '와(과) 겨루기', () => btWildStart(w), 'b3']);
});
const _btMini = drawMini;
drawMini = function () {
  _btMini();
  const s = 60 / 260;
  mx.fillStyle = '#dc2626';
  wilds.forEach(w => { if (!w.back) mx.fillRect(60 + w.x * s - 1.5, 60 + w.z * s - 1.5, 3, 3); });
};

/* =====================================================================
   ⚔️ 펫 배틀 (6) '배틀 광장' 메뉴 · 업적 · 연결
   ===================================================================== */
let btTab = 'league', btSel = '';
function btOpen(tab) { if (tab) btTab = tab; openSub('battle'); }
function btTeamHtml() {
  const team = btTeam(), d = btData();
  let h = `<p style="text-align:center;font-size:12px;opacity:.85">배틀 팀 ${team.length}/${BT_TEAM} · 첫 번째 펫이 먼저 나가요</p><div class="pgrid">`;
  const list = S.pets.slice().sort((a, b) => (team.indexOf(a.id) + 1 || 99) - (team.indexOf(b.id) + 1 || 99) || btPower(b) - btPower(a));
  h += list.slice(0, 30).map(p => {
    const i = team.indexOf(p.id), r = btPetRec(p.id);
    return `<div class="pc ${i >= 0 ? 'on' : ''} ${btSel === p.id ? 'sel' : ''}" data-btp="${p.id}"><span class="tag">${i >= 0 ? ['①', '②', '③'][i] : ''}</span><div class="e">${PET[p.k].em}</div><b>${esc(petName(p))}</b>${BT.ELEM[btElem(p.k)].em} Lv.${r.lv} · 💪${btPower(p)}</div>`;
  }).join('') + '</div>';
  const p = petById(btSel);
  if (!p) return h + '<p style="text-align:center;font-size:12px">펫을 눌러 팀 · 기술 · 부적을 정해요</p>';
  const r = btPetRec(p.id), el = BT.ELEM[btElem(p.k)], u = btMyUnit(p.id), load = btLoadout(p.id);
  h += `<h3>${PET[p.k].em} ${esc(petName(p))} · ${el.em} ${el.n} 속성</h3>`;
  h += `<div class="stats"><span>❤️ ${u.max}</span><span>⚔️ ${Math.round(u.st.atk)}</span><span>🛡️ ${Math.round(u.st.def)}</span><span>💨 ${Math.round(u.st.spd)}</span><span>🎯 ${Math.round(u.st.crit * 100)}%</span></div>`;
  h += `<p style="font-size:12px;text-align:center">배틀 Lv.${r.lv}${r.lv < BT_MAX_LV ? ' (' + r.x + '/' + btNeed(r.lv) + ')' : ' 최고'} · 강한 상대 ${el.beats.map(k => BT.ELEM[k].em + BT.ELEM[k].n).join(' ')}</p>`;
  h += `<div style="display:flex;gap:6px"><button class="btn ${team.includes(p.id) ? '' : 'g'}" style="margin:0" data-btm="${p.id}">${team.includes(p.id) ? '팀에서 빼기' : '팀에 넣기'}</button>${team.indexOf(p.id) > 0 ? `<button class="btn p" style="margin:0" data-btl="${p.id}">선봉으로</button>` : ''}</div>`;
  h += '<h3>기술 (기본 공격 + 3개)</h3>';
  BT.SKILLS.filter(s => !s.el || s.el === btElem(p.k)).forEach(s => {
    const known = s.lv <= r.lv, on = load.includes(s.id);
    h += `<div class="row" style="padding:6px 9px${known ? '' : ';opacity:.5'}"><div class="em">${s.em}</div><div class="tx"><b>${s.n} <small>🔋${s.cost}${s.pow ? ' · 위력 ' + Math.round(s.pow * 100) : ''}</small></b><small>${s.d}</small></div>${s.id === 'tackle' ? '<button class="dis">기본</button>' : known ? `<button data-bts="${s.id}" class="${on ? 'eq' : ''}">${on ? '사용 중' : '장착'}</button>` : `<button class="dis">Lv.${s.lv}</button>`}</div>`;
  });
  h += '<h3>부적</h3><div style="display:flex;gap:6px;flex-wrap:wrap">';
  h += `<button class="btn" style="width:auto;margin:0;padding:8px 10px;font-size:12px" data-btc="">없음</button>`;
  BT.CHARMS.filter(c => d.charm[c.id]).forEach(c => { h += `<button class="btn" style="width:auto;margin:0;padding:8px 10px;font-size:12px;${r.c === c.id ? 'background:#db2777' : ''}" data-btc="${c.id}">${c.em} ${c.n}</button>`; });
  h += '</div>';
  if (!Object.keys(d.charm).length) h += '<p style="font-size:12px;opacity:.8">부적은 상점에서 배틀 코인으로 살 수 있어요</p>';
  return h;
}
function btLeagueHtml() {
  const d = btData();
  let h = '';
  BT.LEAGUE.forEach((t, i) => {
    const open = btLeagueOpen(i), won = d.league[t.id];
    const foes = open ? t.team.map(([k, lv]) => PET[k].em + BT.ELEM[btElem(k)].em + lv).join(' ') : '앞의 상대를 이기면 열려요';
    h += `<div class="row" style="${open ? '' : 'opacity:.5'}"><div class="em">${open ? t.em : '🔒'}</div><div class="tx"><b>${i + 1}. ${t.n} ${won ? '🎖️' : ''}</b><small>${foes}<br>${won ? '재대결 보상 🪙' + Math.round(t.coin * .2) : '첫 승리 🪙' + t.coin + ' · 💰' + fmt(xScale(t.bucks))}</small></div><button data-btg="${i}" class="${open ? '' : 'dis'}">도전</button></div>`;
  });
  return h;
}
function btArenaHtml() {
  const d = btData(), ti = btTier(d.rate), cur = BT.TIERS[ti], nx = BT.TIERS[ti + 1];
  let h = `<h3>🏅 친선 매치</h3><div class="row"><div class="em">${cur.em}</div><div class="tx"><b>${cur.n} · ${d.rate}점</b><small>${nx ? '다음 등급 ' + nx.n + ' 까지 ' + (nx.at - d.rate) + '점' : '최고 등급!'} · 연승 ${d.streak} (최고 ${d.bestStreak})</small></div><button data-bta="ladder">대결</button></div>`;
  h += '<div style="display:flex;gap:5px;flex-wrap:wrap">' + BT.TIERS.map((t, i) => `<button class="btn ${!d.tierGot[i] && d.topRate >= t.at ? 'p' : ''}" style="width:auto;margin:0;padding:7px 9px;font-size:12px;${d.topRate >= t.at ? '' : 'opacity:.45'}" data-btr="${i}">${t.em} ${d.tierGot[i] ? '✅' : '🪙' + t.coin}</button>`).join('') + '</div>';
  h += `<h3>🗼 배틀 탑</h3><p style="font-size:12px;opacity:.85">체력이 다음 층으로 이어져요. 층을 넘을 때마다 축복을 하나 골라요. 5층마다 👑 대왕! 지면 탑 코인은 절반만 받아요.</p><div class="row"><div class="em">🗼</div><div class="tx"><b>최고 ${d.tower.best}층</b><small>${tower ? '도전 중 · ' + tower.floor + '층 · 탑 코인 ' + tower.coin : '도전 ' + d.tower.runs + '번'}</small></div><button data-bta="tower">${tower ? '이어하기' : '도전'}</button></div>`;
  if (tower && tower.choice) {
    h += '<h3>축복 고르기</h3>' + tower.choice.map(id => { const b = BT.BLESS.find(x => x.id === id); return `<div class="row"><div class="em">${b.em}</div><div class="tx"><b>${b.n}</b><small>${b.d}</small></div><button data-btb="${id}">선택</button></div>`; }).join('');
    h += '<button class="btn g" data-bta="cash">💰 탑에서 나가고 보상 받기</button>';
  }
  h += '<h3>🌾 야생 펫</h3>';
  BT.WILD.forEach((z, i) => {
    const alive = wilds.filter(w => w.zi === i && !w.back);
    h += `<div class="row" style="padding:6px 9px"><div class="tx"><b>${z.n} <small>Lv.${z.lv[0]}~${z.lv[1]}</small></b><small>${alive.map(w => PET[w.kind].em + w.lv).join(' ') || '잠시 후 다시 나타나요'}</small></div><button data-btz="${i}">찾아가기</button></div>`;
  });
  return h + '<p style="font-size:12px;opacity:.8">야생 펫의 체력을 절반 아래로 낮추고 🍪 우정 간식을 주면 친구가 될 수 있어요.</p>';
}
function btShopHtml() {
  const d = btData();
  let h = '<button class="btn" data-bta="exch" style="margin:0 0 8px">💰 1,000벅스 → 🪙 25</button><h3>배틀 도구</h3>';
  BT.ITEMS.forEach(it => { h += `<div class="row"><div class="em">${it.em}</div><div class="tx"><b>${it.n} <small>보유 ${d.it[it.id] || 0}</small></b><small>${it.d}</small></div><button data-bti="${it.id}" class="${d.coin >= it.coin ? '' : 'dis'}">🪙 ${it.coin}</button></div>`; });
  h += '<h3>부적</h3>';
  BT.CHARMS.forEach(c => { h += `<div class="row"><div class="em">${c.em}</div><div class="tx"><b>${c.n}</b><small>${c.d}</small></div>${d.charm[c.id] ? '<button class="dis">보유</button>' : `<button data-btq="${c.id}" class="${d.coin >= c.coin ? '' : 'dis'}">🪙 ${c.coin}</button>`}</div>`; });
  return h;
}
function btNotesHtml() {
  const d = btData();
  let h = `<div class="stats"><span>승 ${d.wins}</span><span>패 ${d.losses}</span><span>🌾 ${d.wild}</span><span>💞 ${d.friends}</span><span>🎯 ${d.super}</span></div><h3>📋 오늘의 배틀 임무</h3>`;
  btMissions().forEach((m, i) => {
    const def = btMsDef(m.k);
    if (!def) return;
    h += `<div class="row"><div class="em">${def.em}</div><div class="tx"><b>${def.n} ${m.got}/${def.need}</b><small>🪙 ${def.coin} · ${xRw({ b: 400, x: 20 })}</small></div><button data-btn="${i}" class="${btMsReady(m) ? '' : 'dis'}">${m.paid ? '받음' : '받기'}</button></div>`;
  });
  h += `<button class="btn ${btMsBonusReady() ? 'p' : ''}" data-bta="bonus">${d.msBonus ? '✅ 오늘 보너스 받음' : '🌟 세 임무를 모두 받으면 보너스'}</button><h3>속성 상성</h3>`;
  Object.values(BT.ELEM).forEach(e => { h += `<div class="row" style="padding:5px 10px"><div class="tx"><b style="color:${e.c}">${e.em} ${e.n}</b></div><small>→ ${e.beats.map(k => BT.ELEM[k].em + BT.ELEM[k].n).join(' ')}에게 강해요</small></div>`; });
  const seen = PETS.filter(p => d.seen[p.k]);
  h += `<h3>겨뤄 본 펫 ${seen.length}/${PETS.length}</h3><div class="pgrid">` + seen.map(p => `<div class="pc"><div class="e">${p.em}</div><b>${p.n}</b>${BT.ELEM[btElem(p.k)].em} ${BT.ELEM[btElem(p.k)].n}</div>`).join('') + '</div>';
  return h;
}
const BT_TABS = [['league', '🎖️ 리그', btLeagueHtml], ['tower', '🏟️ 대결 · 탑', btArenaHtml], ['team', '🐾 팀', btTeamHtml], ['shop', '🪙 상점', btShopHtml], ['note', '📋 임무', btNotesHtml]];
const btAnyReady = () => btMissions().some(btMsReady) || btMsBonusReady() || btTierReady();
MORE.push({
  id: 'battle', em: '⚔️', n: '배틀 광장', d: '리그 · 탑 · 야생',
  badge: btAnyReady,
  html() {
    const d = btData(), tab = BT_TABS.find(t => t[0] === btTab) || BT_TABS[0];
    let h = `<div class="stats"><span>🪙 ${fmt(d.coin)}</span><span>팀 ${btTeam().map(id => PET[petById(id).k].em).join('')}</span><span>🎖️ ${Object.keys(d.league).length}/${BT.LEAGUE.length}</span></div>`;
    if (bt && !bt.over) h += '<button class="btn p" data-bta="resume" style="margin:0 0 8px">⚔️ 진행 중인 배틀로 돌아가기</button>';
    h += `<div class="tabs">${BT_TABS.map(([k, n]) => `<button data-btt="${k}" class="${tab[0] === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    if (!d.intro) h += '<div class="row"><div class="tx"><small>턴마다 기술을 골라 싸워요. 기력(🔋)은 매 턴 차오르고, 상성이 유리하면 피해가 1.5배! 배틀은 언제나 체력이 가득한 상태로 시작해요.</small></div><button data-bta="intro">알겠어요</button></div>';
    return h + tab[2]();
  },
  bind(q) {
    const on = (sel, fn) => q(sel).forEach(b => { b.onclick = () => { fn(b); if ($('ovMore').classList.contains('on')) moreRender(); }; });
    on('[data-btt]', b => { btTab = b.dataset.btt; });
    on('[data-btp]', b => { btSel = btSel === b.dataset.btp ? '' : b.dataset.btp; });
    on('[data-btm]', b => btTeamToggle(b.dataset.btm));
    on('[data-btl]', b => btLead(b.dataset.btl));
    on('[data-bts]', b => btToggleSkill(btSel, b.dataset.bts));
    on('[data-btc]', b => btEquipCharm(btSel, b.dataset.btc));
    on('[data-btg]', b => btLeagueStart(+b.dataset.btg));
    on('[data-btr]', b => btTierClaim(+b.dataset.btr));
    on('[data-btb]', b => { if (btBless(b.dataset.btb)) { if (bt && bt.over) bt = null; btTowerFight(); } });
    on('[data-btz]', b => btGoWild(+b.dataset.btz));
    on('[data-bti]', b => btBuy(b.dataset.bti));
    on('[data-btq]', b => btBuyCharm(b.dataset.btq));
    on('[data-btn]', b => btMsClaim(+b.dataset.btn));
    on('[data-bta]', b => {
      const k = b.dataset.bta;
      if (k === 'intro') { btData().intro = 1; saveNow(); }
      else if (k === 'resume') btShow();
      else if (k === 'exch') btExchange();
      else if (k === 'bonus') btMsBonus();
      else if (k === 'ladder') btLadderStart();
      else if (k === 'tower') { if (!tower) btTowerStart(); else if (!tower.choice) btResume(); }
      else if (k === 'cash') { const msg = btTowerCash(false); if (bt && bt.over) bt = null; if (msg) toast(msg, 3600); saveNow(); }
    });
  }
});
function btGoWild(zi) {
  const z = BT.WILD[zi];
  if (!z) return false;
  if (race.on || agi) { toast('지금은 이동할 수 없어요'); return false; }
  const w = wilds.find(x => x.zi === zi && !x.back);
  teleport('fountain');
  P.x = w ? w.x : z.x; P.z = w ? w.z + 4 : z.z;
  [mainPet, sidePet].forEach((o, i) => { if (o) { o.x = P.x - 2 + i * 4; o.z = P.z + 2; } });
  cam.yaw = .75;     // 비스듬히 보면 눈앞의 펫이 가려지지 않아요
  P.face = Math.PI;
  return true;
}
const btLeagueCount = () => Object.keys(btData().league).length;
const btTopLv = () => Object.values(btData().pet).reduce((a, r) => Math.max(a, r.lv), 0);
[
  { id: 'bt1', em: '⚔️', n: '첫 승리', d: '배틀에서 처음 이기기', v: () => btData().wins, g: 1, r: { b: 1000 } },
  { id: 'bt50', em: '⚔️', n: '배틀 베테랑', d: '배틀 50번 이기기', v: () => btData().wins, g: 50, r: { b: 18000, inv: { grow: 2 } } },
  { id: 'btl4', em: '🎖️', n: '리그 절반', d: '리그 상대 4명 이기기', v: btLeagueCount, g: 4, r: { b: 6000 } },
  { id: 'btch', em: '👑', n: '배틀 챔피언', d: '리그의 모든 상대 이기기', v: btLeagueCount, g: BT.LEAGUE.length, r: { b: 80000, inv: { neonp: 1 } } },
  { id: 'btf10', em: '🗼', n: '탑 오르기', d: '배틀 탑 10층 돌파', v: () => btData().tower.best, g: 10, r: { b: 15000 } },
  { id: 'btf20', em: '🗼', n: '구름 위의 탑', d: '배틀 탑 20층 돌파', v: () => btData().tower.best, g: 20, r: { b: 70000, inv: { age: 1 } } },
  { id: 'btw30', em: '🌾', n: '들판의 도전자', d: '야생 배틀 30번 이기기', v: () => btData().wild, g: 30, r: { b: 12000 } },
  { id: 'btfr', em: '💞', n: '마음을 얻는 법', d: '야생 펫 5마리와 친구 되기', v: () => btData().friends, g: 5, r: { b: 14000, inv: { grow: 2 } } },
  { id: 'btlv', em: '💪', n: '역전의 용사', d: '배틀 Lv.20 펫 키우기', v: btTopLv, g: 20, r: { b: 25000 } },
  { id: 'btgd', em: '🥇', n: '금빛 승부사', d: '친선 매치 금 등급', v: () => btData().topRate, g: 1450, r: { b: 20000 } },
  { id: 'btsk', em: '🎯', n: '상성 박사', d: '유리한 속성 공격 100번', v: () => btData().super, g: 100, r: { b: 16000 } }
].forEach(x => { PR_ACH.push(x); });
const _btToday = todayItems;
todayItems = function () {
  const items = _btToday(), ms = btMissions();
  const n = ms.filter(m => btMsDef(m.k) && m.got >= btMsDef(m.k).need).length;
  items.push({ em: '⚔️', n: '배틀 임무', done: n >= 3, info: n + '/3', to: 'battle' });
  return items;
};
const _btUpdate = update;
update = function (dt) {
  _btUpdate(dt);
  if (!ready) return;
  if (!anyPanel()) btWildStep(dt);
  btStep(dt);
};
/* =====================================================================
   📦 펫 택배 (1): 우체국 · 주문 게시판 · 배달 규칙
   - 상자마다 조심할 점이 달라요 (점프 · 달리기 · 비 · 녹음 · 시간)
   - 하루 12번까지는 배달비를 모두 받고, 그 뒤에는 연습 배달(25%)이에요
   ===================================================================== */
const { PARCELS, DLV_RANKS, DLV_UPG, CUSTOMERS, FURN, YARD_SETS, YARD_GUESTS, SHOW_THEMES, SHOW_RANKS, SHOW_RIVALS, SHOW_CALLS, SHOW_JUDGES } = D.TOWN;
const DLV_FULL = 12, DLV_OFFERS = 4, DLV_STORY_AT = [2, 5, 9];
let dlv = null, dlvTab = 'board';
const townMap = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const townNum = v => (Number.isFinite(v) && v > 0 ? v : 0);
function dlvData() {
  const d = xs('dlv', { pts: 0, total: 0, fails: 0, day: '', today: 0, next: 0, taken: [], upg: {}, cust: {}, story: {}, stamp: {}, rank: {}, tips: 0, perfect: 0, streak: 0, bestStreak: 0, record: {} });
  for (const k of ['pts', 'total', 'fails', 'today', 'next', 'tips', 'perfect', 'streak', 'bestStreak']) d[k] = Math.floor(townNum(d[k]));
  for (const k of ['upg', 'cust', 'story', 'stamp', 'rank', 'record']) d[k] = townMap(d[k]);
  const day = xDay();
  if (d.day !== day) { d.day = day; d.today = 0; d.taken = []; d.next = 0; }
  return d;
}
const dlvUpg = id => Math.min(DLV_UPG.find(u => u.id === id).max, Math.floor(townNum(dlvData().upg[id])));
function dlvRank() {
  const pts = dlvData().pts;
  let r = 0;
  DLV_RANKS.forEach((x, i) => { if (pts >= x.need) r = i; });
  return r;
}
// 받는 곳까지의 거리 (우체국 또는 앞 정류장 기준)
function dlvDist(path) {
  let from = PLACES.post, sum = 0;
  path.forEach(id => {
    const to = PLACES[CUSTOMERS.find(c => c.id === id).at];
    sum += dist2(from.x, from.z, to.x, to.z);
    from = to;
  });
  return sum;
}
function dlvMake(n) {
  const d = dlvData(), rank = dlvRank();
  const rand = xRand(xHash(d.day + 'dlv' + n));
  const pool = PARCELS.filter(p => p.rank <= rank);
  const parcel = pool[Math.floor(rand() * pool.length)];
  const people = CUSTOMERS.slice(), path = [];
  for (let i = 0; i < (parcel.stops || 1); i++) path.push(people.splice(Math.floor(rand() * people.length), 1)[0].id);
  const far = dlvDist(path);
  // 걸어가도 닿을 수 있는 시간을 기준으로 상자마다 빡빡함이 달라요
  const time = Math.round((far / 7.5 + 10) * parcel.time * (1 + dlvUpg('watch') * .08));
  const pay = Math.round((parcel.base + far * 1.6) * (1 + dlvUpg('card') * .08));
  return { n, parcel: parcel.id, path, time, pay, far: Math.round(far) };
}
function dlvBoard() {
  const d = dlvData();
  d.taken = (Array.isArray(d.taken) ? d.taken : []).filter(Number.isInteger);
  const out = [];
  for (let n = d.next; out.length < DLV_OFFERS && n < d.next + 200; n++) if (!d.taken.includes(n)) out.push(dlvMake(n));
  return out;
}
const dlvParcel = id => PARCELS.find(p => p.id === id);
const dlvCust = id => CUSTOMERS.find(c => c.id === id);
function dlvNearPost() { return dist2(P.x, P.z, PLACES.post.x, PLACES.post.z) < PLACES.post.r + 4 && P.y < 4; }
function dlvStart(n) {
  if (dlv) { toast('📦 지금 배달부터 끝내요'); return false; }
  if (race.on || agi) { toast('다른 경기를 끝내고 와요'); return false; }
  if (!dlvNearPost()) { toast('📦 펫 우체국에 가야 상자를 받을 수 있어요'); return false; }
  const offer = dlvBoard().find(o => o.n === n);
  if (!offer) return false;
  const d = dlvData();
  d.taken.push(n);
  while (d.taken.includes(d.next)) { d.taken.splice(d.taken.indexOf(d.next), 1); d.next++; }
  dlv = { offer, leg: 0, left: offer.time, cond: 100, hit: 0, ground: P.ground, x: P.x, z: P.z, ui: 0 };
  closeAll();
  dlvShowHud();
  const par = dlvParcel(offer.parcel);
  banner(par.em + ' 배달 출발!', '#fde047', 1800);
  toast(par.tip + ' → ' + dlvCust(offer.path[0]).n, 3600);
  sfx(660, .12); setTimeout(() => sfx(880, .16), 110);
  saveNow();
  return true;
}
function dlvStop(why) {
  if (!dlv) return;
  dlv = null;
  dlvData().fails++;
  dlvData().streak = 0;
  dlvHideHud();
  if (why) { toast('📦 ' + why, 3000); sfx(200, .3, 'sawtooth', .04); }
  saveNow();
}
function dlvHurt(v) {
  if (!dlv || v <= 0) return;
  dlv.cond = Math.max(0, dlv.cond - v);
  dlv.hit += v;
}
// 이번 프레임에 상자가 받는 충격
function dlvDamage(dt) {
  const par = dlvParcel(dlv.offer.parcel);
  const soft = 1 - dlvUpg('pad') * .22;
  const jumped = dlv.ground && !P.ground && !P.flying && P.vy > 3;
  dlv.ground = P.ground;
  if (jumped && par.jump) { dlvHurt(par.jump * soft); sfx(260, .12, 'square', .04); }
  if (par.run && P.moving && P.run) dlvHurt(par.run * 2 * soft * dt);
  if (par.melt) dlvHurt(par.melt * (1 - dlvUpg('cold') * .22) * (wx.id === 'snow' ? .6 : 1) * dt);
  if (par.wet && (wx.id === 'rain' || wx.id === 'snow')) dlvHurt(par.wet * (1 - dlvUpg('cover') * .45) * dt);
}
function dlvArrived() {
  const at = dlvCust(dlv.offer.path[dlv.leg]).at;
  if (at === 'beach') return inPlace('beach');
  const p = PLACES[at];
  return dist2(P.x, P.z, p.x, p.z) < p.r + 1.5 && P.y < 5;
}
function dlvStep(dt) {
  if (!dlv) return;
  // 순간 이동이나 다른 경기로 자리가 갑자기 바뀌면 배달은 취소돼요
  const jumpDist = dist2(P.x, P.z, dlv.x, dlv.z);
  dlv.x = P.x; dlv.z = P.z;
  if (jumpDist > 9 || race.on || agi) return dlvStop('순간 이동을 해서 배달이 취소됐어요');
  dlv.left -= dt;
  dlvDamage(dt);
  if (dlv.left <= 0) return dlvStop('시간이 다 됐어요. 다음엔 펫을 타고 가 봐요!');
  if (dlv.cond <= 0) return dlvStop('상자가 망가졌어요… 조심조심 다시 해 봐요');
  if (dlvArrived()) dlvReach();
  if (!dlv) return;
  dlv.ui -= dt;
  if (dlv.ui <= 0) dlvDrawHud();
}
function dlvStars(cond, leftRate) {
  if (cond >= 85 && leftRate >= .2) return 3;
  return cond >= 55 ? 2 : 1;
}
function dlvReach() {
  const cust = dlvCust(dlv.offer.path[dlv.leg]);
  dlvVisit(cust.id);
  if (dlv.leg < dlv.offer.path.length - 1) {
    dlv.leg++;
    dlv.ui = 0;
    toast(cust.em + ' ' + cust.n + ' 전달 완료! 다음은 ' + dlvCust(dlv.offer.path[dlv.leg]).n, 3000);
    sfx(990, .15);
    return;
  }
  dlvFinish(cust);
}
// 손님을 만난 횟수가 쌓이면 이야기가 이어지고 선물은 한 번씩만 받아요
function dlvVisit(id) {
  const d = dlvData();
  d.cust[id] = townNum(d.cust[id]) + 1;
  const step = townNum(d.story[id]);
  if (step < DLV_STORY_AT.length && d.cust[id] >= DLV_STORY_AT[step]) {
    const c = dlvCust(id);
    d.story[id] = step + 1;
    const got = xGive(c.gift[step]);
    jnAdd(c.em, c.n + '의 이야기 ' + (step + 1) + '장');
    dlvLetter(c, step, got);
  }
}
function dlvFinish(cust) {
  const d = dlvData(), o = dlv.offer, par = dlvParcel(o.parcel);
  const stars = dlvStars(dlv.cond, dlv.left / o.time);
  const practice = d.today >= DLV_FULL;
  let pay = Math.round(o.pay * [0, .6, .85, 1][stars]);
  // 별 3개를 이어서 받으면 팁이 5%씩 늘어요 (최대 +25%)
  const tip = stars === 3 ? Math.round(o.pay * (.25 + Math.min(5, d.streak) * .05)) : 0;
  d.streak = stars === 3 ? d.streak + 1 : 0;
  d.bestStreak = Math.max(d.bestStreak, d.streak);
  const used = Math.max(1, Math.round(o.time - dlv.left));
  // 상자와 받는 곳이 같은 길끼리 가장 빠른 시간을 겨뤄요
  const road = o.parcel + ':' + o.path.join('>');
  const newBest = townNum(d.record[road]) > 0 && used < d.record[road];
  if (!townNum(d.record[road]) || used < d.record[road]) d.record[road] = used;
  pay += tip;
  if (practice) pay = Math.round(pay * .25);
  d.today++;
  d.total++;
  if (!practice) { d.pts += stars; d.tips += tip; }
  if (stars === 3) { d.perfect++; d.stamp[o.parcel] = 1; d.stamp['@' + cust.id] = 1; }
  const before = dlvRank();
  const got = xGive({ b: pay, x: practice ? 4 : 8 + stars * 6 });
  if (mainPet) { petXp(mainPet.p, practice ? 5 : 15 + stars * 5); if (!practice) bondAdd(mainPet.p.id, stars); }
  dlv = null;
  dlvHideHud();
  banner('★'.repeat(stars) + '☆'.repeat(3 - stars) + ' 배달 완료!', '#fde047', 2600);
  toast(par.em + ' → ' + cust.n + ' · ' + got + (tip && !practice ? ' (팁 포함)' : '') + (practice ? ' · 연습 배달' : ''), 3800);
  xfire('ev', 'delivery', 1);
  if (newBest) toast('⏱️ 이 길의 새 기록! ' + used + '초', 2600);
  if (dlvRank() > before) toast(DLV_RANKS[dlvRank()].em + ' 새 배달 등급! 우체국에서 보상을 받아요', 3600);
  saveNow();
  return stars;
}
function dlvRankClaim(i) {
  const d = dlvData(), r = DLV_RANKS[i];
  if (!r || !r.rw || d.rank[i] || d.pts < r.need) return false;
  d.rank[i] = 1;
  toast(r.em + ' ' + r.n + ' 보상! ' + xGive(r.rw), 3000);
  return true;
}
const dlvRankReady = () => DLV_RANKS.some((r, i) => r.rw && !dlvData().rank[i] && dlvData().pts >= r.need);
function dlvBuyUpg(id) {
  const u = DLV_UPG.find(x => x.id === id);
  if (!u) return false;
  const lv = dlvUpg(id);
  if (lv >= u.max) return false;
  if (S.bucks < u.price[lv]) { toast('💰 벅스가 모자라요'); return false; }
  S.bucks -= u.price[lv];
  dlvData().upg[id] = lv + 1;
  jingle();
  toast(u.em + ' ' + u.n + ' ' + (lv + 1) + '단계!');
  saveNow();
  return true;
}
/* =====================================================================
   📦 펫 택배 (2): 우체국 건물 · 도착 표시 · 배달 알림판 · 더보기 화면
   ===================================================================== */
placeBuilding('post', 11, 9, 6, '#fee2e2', '#b91c1c');
{
  const p = PLACES.post;
  // 빨간 우체통
  mesh(CYL, mat('#dc2626'), 1.1, 1.7, 1.1, p.x - 5, .85, p.z - 2);
  mesh(SPH, mat('#dc2626'), 1.15, .7, 1.15, p.x - 5, 1.75, p.z - 2);
  mesh(BOX, mat('#111111'), .7, .12, .1, p.x - 5, 1.35, p.z - 2.58);
  [0, 1, 2].forEach(i => mesh(BOX, mat(['#d6a15c', '#c2894a', '#e0b070'][i]), 1.1, .9, 1.1, p.x + 5 + (i === 2 ? .6 : i * 1.2), i === 2 ? 1.35 : .45, p.z - 2));
}
const dlvBeacon = new THREE.Group();
mesh(CYL, basic(0xfde047, { transparent: true, opacity: .28, depthWrite: false }), 5, 40, 5, 0, 20, 0, dlvBeacon);
const dlvArrow = mesh(CON, basic(0xf59e0b), 2.2, 2.6, 2.2, 0, 8, 0, dlvBeacon);
dlvArrow.rotation.x = Math.PI;
dlvBeacon.visible = false;
const dlvBox = new THREE.Group();
mesh(BOX, mat('#d6a15c'), .75, .6, .55, 0, 0, 0, dlvBox);
mesh(BOX, mat('#dc2626'), .77, .12, .57, 0, .05, 0, dlvBox);
mesh(BOX, mat('#dc2626'), .12, .62, .57, 0, 0, 0, dlvBox);
dlvBox.visible = false;
scene.add(dlvBox);
(function buildDlvUi() {
  const st = document.createElement('style');
  st.textContent = `#dlvHud{position:absolute;left:50%;top:25%;transform:translateX(-50%);z-index:8;display:none;width:min(300px,60vw);text-align:center;pointer-events:none}
#dlvHud .xp{height:9px}#dlvHud button{pointer-events:auto;border:0;border-radius:8px;padding:5px 12px;margin-top:5px;font-weight:900;background:#ef4444;color:#fff}
#dlvArw{display:inline-block;font-size:20px;line-height:1;transition:transform .12s}
.townGrid{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.townGrid button{min-height:58px;border:2px solid #ffffff33;border-radius:10px;background:#15123a;color:#fff;font-size:22px;padding:2px}
.townGrid button small{display:block;font-size:10px}.townGrid button.on{border-color:#f472b6;background:#3b0764}
#ovShow{background:transparent;align-items:flex-end}#ovShow .card{max-width:620px;background:#1e1b4bee}
.calls{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.calls button{border:0;border-radius:14px;padding:12px 2px;font-size:22px;font-weight:900;color:#fff;background:#6d28d9;touch-action:manipulation}
.calls button small{display:block;font-size:12px}
@media (max-height:520px){#dlvHud{top:6px;font-size:11px}}`;
  document.head.appendChild(st);
  const hud = document.createElement('div');
  hud.id = 'dlvHud'; hud.className = 'chip';
  hud.innerHTML = '<div id="dlvTx"></div><div class="xp"><i id="dlvBar"></i></div><button id="dlvQuit">배달 그만두기</button>';
  document.body.appendChild(hud);
  $('dlvQuit').onclick = () => dlvStop('배달을 그만뒀어요');
})();
function dlvShowHud() {
  scene.add(dlvBeacon);
  dlvBeacon.visible = true;
  dlvBox.visible = true;
  $('dlvHud').style.display = 'block';
  dlvDrawHud();
}
function dlvHideHud() {
  dlvBeacon.visible = false;
  dlvBox.visible = false;
  $('dlvHud').style.display = 'none';
}
function dlvDrawHud() {
  if (!dlv) return;
  dlv.ui = .12;
  const o = dlv.offer, cust = dlvCust(o.path[dlv.leg]), place = PLACES[cust.at];
  const far = Math.round(dist2(P.x, P.z, place.x, place.z));
  // 화살표는 지금 카메라가 보는 방향을 위쪽으로 해요
  const turn = cam.yaw - Math.atan2(P.x - place.x, P.z - place.z);
  $('dlvTx').innerHTML = `${dlvParcel(o.parcel).em} ${cust.em} ${esc(cust.n)} (${place.em} ${place.n})<br><span id="dlvArw" style="transform:rotate(${-turn}rad)">⬆️</span> ${far}m · ⏱️ ${Math.ceil(dlv.left)}초 · 상태 ${Math.ceil(dlv.cond)}%${o.path.length > 1 ? ' · ' + (dlv.leg + 1) + '/' + o.path.length : ''}`;
  const bar = $('dlvBar');
  bar.style.width = dlv.cond + '%';
  bar.style.background = dlv.cond >= 85 ? '#22c55e' : dlv.cond >= 55 ? '#facc15' : '#ef4444';
}
// 도착 표시와 등에 멘 상자를 움직여요
function dlvFrame() {
  if (!dlv) return;
  const place = PLACES[dlvCust(dlv.offer.path[dlv.leg]).at];
  dlvBeacon.position.set(place.x, 0, place.z);
  dlvArrow.position.y = 8 + Math.sin(P.t * 4) * .8;
  dlvArrow.rotation.y = P.t * 2;
  const back = .55;
  dlvBox.position.set(avatar.position.x - Math.sin(P.face) * back, avatar.position.y + 1.25, avatar.position.z - Math.cos(P.face) * back);
  dlvBox.rotation.y = P.face;
}
function dlvLetter(c, step, got) {
  $('hatchCard').innerHTML = `<div class="big">${c.em}</div><h2>${esc(c.n)}의 이야기 ${step + 1}/${c.story.length}</h2><p style="font-size:14px;line-height:1.7">"${esc(c.story[step])}"</p><p style="font-weight:900;color:#fde047">🎁 ${got}</p><button class="btn g" id="dlvOk">고마워요!</button>`;
  $('ovInfo').classList.add('on');
  $('dlvOk').onclick = () => $('ovInfo').classList.remove('on');
}
function dlvBoardHtml() {
  const d = dlvData();
  let h = `<p style="text-align:center;font-size:12px">오늘 배달 ${d.today}번 · ${d.today < DLV_FULL ? '배달비를 모두 받는 횟수 ' + (DLV_FULL - d.today) + '번 남음' : '지금은 연습 배달(배달비 25%)'}</p>`;
  if (dlv) return h + '<div class="row"><div class="em">🏃</div><div class="tx"><b>배달 중이에요</b><small>노란 빛기둥을 따라가요</small></div><button class="red" data-dq="1">그만두기</button></div>';
  if (!dlvNearPost()) h += '<button class="btn p" data-dgo="1" style="margin:0 0 6px">📦 우체국으로 이동해서 상자 받기</button>';
  dlvBoard().forEach(o => {
    const par = dlvParcel(o.parcel);
    const to = o.path.map(id => dlvCust(id).em + dlvCust(id).n).join(' → ');
    h += `<div class="row"><div class="em">${par.em}</div><div class="tx"><b>${par.n} <small>💰 ${fmt(xScale(o.pay))}</small></b><small>${to}<br>⏱️ ${o.time}초 · ${o.far}m · ${par.tip}${d.record[o.parcel + ':' + o.path.join('>')] ? ' · 내 기록 ' + d.record[o.parcel + ':' + o.path.join('>')] + '초' : ''}</small></div><button data-do="${o.n}" class="${dlvNearPost() ? '' : 'dis'}">받기</button></div>`;
  });
  return h;
}
function dlvGearHtml() {
  let h = '<h3>배달 장비</h3>';
  DLV_UPG.forEach(u => {
    const lv = dlvUpg(u.id);
    h += `<div class="row"><div class="em">${u.em}</div><div class="tx"><b>${u.n} <small>${'●'.repeat(lv)}${'○'.repeat(u.max - lv)}</small></b><small>단계마다 ${u.d}</small></div>${lv >= u.max ? '<button class="dis">최고</button>' : `<button data-du="${u.id}" class="${S.bucks >= u.price[lv] ? '' : 'dis'}">💰 ${fmt(u.price[lv])}</button>`}</div>`;
  });
  h += '<h3>배달 등급</h3>';
  const d = dlvData();
  DLV_RANKS.forEach((r, i) => {
    const open = d.pts >= r.need;
    const btn = !r.rw ? '' : d.rank[i] ? '<button class="dis">받음</button>' : `<button data-dr="${i}" class="${open ? 'rb' : 'dis'}">받기</button>`;
    h += `<div class="row" style="${open ? '' : 'opacity:.55'}"><div class="em">${r.em}</div><div class="tx"><b>${r.n}</b><small>별 ${Math.min(d.pts, r.need)}/${r.need}${r.rw ? ' · ' + xRw(r.rw) : ''}</small></div>${btn}</div>`;
  });
  return h;
}
function dlvBookHtml() {
  const d = dlvData();
  let h = `<div class="stats"><span>배달 ${d.total}</span><span>⭐3 ${d.perfect}</span><span>실패 ${d.fails}</span><span>팁 💰${fmt(d.tips)}</span><span>🔥 연속 ${d.streak} (최고 ${d.bestStreak})</span></div><h3>단골손님</h3>`;
  CUSTOMERS.forEach(c => {
    const step = townNum(d.story[c.id]), n = townNum(d.cust[c.id]);
    const told = c.story.slice(0, step).map((s, i) => `${i + 1}. ${esc(s)}`).join('<br>');
    h += `<div class="row"><div class="em">${c.em}</div><div class="tx"><b>${c.n} <small>${'❤️'.repeat(step)}${'🤍'.repeat(3 - step)}</small></b><small>${PLACES[c.at].n} · 방문 ${n}번${step < 3 ? ' (다음 이야기 ' + DLV_STORY_AT[step] + '번)' : ''}${told ? '<br>' + told : ''}</small></div></div>`;
  });
  h += `<h3>별 3개 도장 ${PARCELS.filter(p => d.stamp[p.id]).length}/${PARCELS.length}</h3><div class="pgrid">`;
  h += PARCELS.map(p => `<div class="pc" style="${d.stamp[p.id] ? '' : 'opacity:.4'}"><div class="e">${p.em}</div><b>${p.n}</b>${d.stamp[p.id] ? '✅ 완벽 배달' : DLV_RANKS[p.rank].n + '부터'}</div>`).join('');
  return h + '</div>';
}
MORE.push({
  id: 'dlv', em: '📦', n: '펫 택배', d: '상자를 배달해요',
  badge: dlvRankReady,
  html() {
    const d = dlvData(), r = DLV_RANKS[dlvRank()];
    const tabs = [['board', '📋 주문', dlvBoardHtml], ['gear', '🧰 장비 · 등급', dlvGearHtml], ['book', '💌 손님 · 도장', dlvBookHtml]];
    const cur = tabs.find(x => x[0] === dlvTab) || tabs[0];
    return `<div class="stats"><span>${r.em} ${r.n}</span><span>⭐ ${d.pts}</span></div><div class="tabs">${tabs.map(([k, n]) => `<button data-dt="${k}" class="${cur[0] === k ? 'on' : ''}">${n}</button>`).join('')}</div>` + cur[2]();
  },
  bind(q) {
    const on = (sel, fn) => q(sel).forEach(b => { b.onclick = () => { fn(b); if ($('ovMore').classList.contains('on')) moreRender(); }; });
    on('[data-dt]', b => { dlvTab = b.dataset.dt; });
    on('[data-do]', b => dlvStart(+b.dataset.do));
    on('[data-du]', b => dlvBuyUpg(b.dataset.du));
    on('[data-dr]', b => dlvRankClaim(+b.dataset.dr));
    on('[data-dq]', () => dlvStop('배달을 그만뒀어요'));
    on('[data-dgo]', () => { teleport('post'); openSub('dlv'); });
  }
});
CTX_EXTRA.push((L, at) => {
  if (!dlv && at('post') && P.y < 4) L.push(['post', '📦 택배 일 받기', () => { dlvTab = 'board'; openSub('dlv'); }, 'b2']);
});
/* =====================================================================
   🛋️ 마당 꾸미기: 내 집 앞마당에 가구를 놓고, 놀고, 손님을 맞아요
   - 가구는 한 번 사면 계속 내 것 · 아늑함이 오르면 자리가 늘어요
   - 휴식 선물 · 손님 · 가구 놀이 보상은 하루에 한 번씩
   ===================================================================== */
// [옆, 앞] 위치. 앞 = 광장 쪽. need = 열리는 데 필요한 아늑함
const YARD_SLOTS = [
  [-6, 6, 0], [6, 6, 0], [-10, 2, 0], [10, 2, 0], [-6, 11, 0],
  [6, 11, 15], [-11, 9, 40], [11, 9, 70], [-15, 4, 110], [15, 4, 160]
];
let yardSel = 0, yardTab = 'yard', yardKey = '', yardGuest = null, yardPlay = null;
const yardGroup = new THREE.Group();
scene.add(yardGroup);
const furnDef = id => FURN.find(f => f.id === id);
function yardData() {
  const d = xs('yard', { own: {}, slot: {}, rot: {}, day: '', rest: 0, guest: 0, played: {}, met: {}, rests: 0, plays: 0, visits: 0, preset: {} });
  for (const k of ['own', 'slot', 'rot', 'played', 'met', 'preset']) d[k] = townMap(d[k]);
  for (const k of ['rest', 'guest', 'rests', 'plays', 'visits']) d[k] = Math.floor(townNum(d[k]));
  const seen = {};
  // 없는 가구 · 사지 않은 가구 · 두 곳에 놓인 가구는 치워요
  for (const i in d.slot) {
    const id = d.slot[i];
    if (!furnDef(id) || !d.own[id] || !YARD_SLOTS[i] || seen[id]) delete d.slot[i];
    else seen[id] = 1;
  }
  const day = xDay();
  if (d.day !== day) { d.day = day; d.rest = 0; d.guest = 0; d.played = {}; }
  return d;
}
function yardPos(i) {
  const h = PLACES.home, len = Math.hypot(h.x, h.z), fx = -h.x / len, fz = -h.z / len;
  const [u, v] = YARD_SLOTS[i];
  return { x: h.x - fz * u + fx * v, z: h.z + fx * u + fz * v, face: Math.atan2(fx, fz) };
}
const yardPlaced = () => Object.keys(yardData().slot).map(i => ({ i: +i, f: furnDef(yardData().slot[i]) }));
function yardTagCount(tag) { return yardPlaced().filter(x => x.f.tag === tag).length; }
const yardSetOn = tag => { const s = YARD_SETS.find(x => x.tag === tag); return !!s && yardTagCount(tag) >= s.need; };
function yardComfort() { return yardPlaced().reduce((a, x) => a + x.f.comfort, 0); }
const yardSlotOpen = i => !!YARD_SLOTS[i] && yardComfort() >= YARD_SLOTS[i][2];
const YARD_GEO = { b: BOX, s: SPH, c: CYL, k: CON };
function furnBuild(f) {
  const g = new THREE.Group();
  g.userData.anim = [];
  f.parts.forEach(([shape, col, sx, sy, sz, x, y, z, anim], n) => {
    const o = mesh(YARD_GEO[shape], mat(col), sx, sy, sz, x, y, z, g);
    if (anim) g.userData.anim.push({ o, anim, y, n });
  });
  return g;
}
// 저장된 배치가 바뀌었을 때만 다시 지어요 (도형과 색은 공용이라 새로 만들지 않아요)
function yardSync() {
  const d = yardData();
  const key = YARD_SLOTS.map((s, i) => (d.slot[i] || '') + (d.rot[i] || 0)).join('|');
  if (key === yardKey) return;
  yardKey = key;
  while (yardGroup.children.length) yardGroup.remove(yardGroup.children[0]);
  yardPlaced().forEach(({ i, f }) => {
    const g = furnBuild(f), at = yardPos(i);
    g.position.set(at.x, 0, at.z);
    g.rotation.y = at.face + (townNum(d.rot[i]) % 4) * Math.PI / 2;
    yardGroup.add(g);
  });
}
function yardAnimate(t) {
  yardGroup.children.forEach(g => g.userData.anim.forEach(a => {
    if (a.anim === 'spin') a.o.rotation.y = t * 1.6;
    else if (a.anim === 'bob') a.o.position.y = a.y + Math.sin(t * 2 + a.n) * .15;
    else a.o.rotation.z = Math.sin(t * 2.4) * .3;
  }));
}
function furnBuy(id) {
  const d = yardData(), f = furnDef(id);
  if (!f || d.own[id]) return false;
  if (S.bucks < f.price) { toast('💰 벅스가 모자라요'); return false; }
  S.bucks -= f.price;
  d.own[id] = 1;
  jingle();
  toast(f.em + ' ' + f.n + '을(를) 샀어요! 마당 자리를 골라 놓아 봐요');
  jnAdd(f.em, f.n + ' 장만');
  saveNow();
  return true;
}
function yardPut(i, id) {
  const d = yardData();
  if (!d.own[id] || !yardSlotOpen(i)) return false;
  for (const k in d.slot) if (d.slot[k] === id) delete d.slot[k];
  d.slot[i] = id;
  yardPlay = null;
  yardSync();
  sfx(700, .08);
  saveNow();
  return true;
}
function yardRemove(i) {
  const d = yardData();
  if (!d.slot[i]) return false;
  delete d.slot[i];
  yardPlay = null;
  yardSync();
  saveNow();
  return true;
}
function yardTurn(i) {
  const d = yardData();
  if (!d.slot[i]) return false;
  d.rot[i] = (townNum(d.rot[i]) + 1) % 4;
  yardSync();
  saveNow();
  return true;
}
function yardRestReward() {
  const c = yardComfort(), r = { b: 150 + c * 9, x: 10 + Math.floor(c / 4), inv: { food: 1, water: 1 } };
  if (yardSetOn('cozy')) r.b += 500;
  if (yardSetOn('nature')) { r.inv.food += 3; r.inv.water += 3; }
  if (yardSetOn('space')) r.x += 60;
  if (c >= 150) r.inv.grow = 1;
  return r;
}
function yardRest() {
  const d = yardData();
  if (d.rest) { toast('오늘은 이미 푹 쉬었어요. 내일 또!'); return false; }
  if (!yardPlaced().length) { toast('🛋️ 가구를 하나라도 놓아야 쉴 수 있어요'); return false; }
  d.rest = 1;
  d.rests++;
  toast('😌 마당에서 푹 쉬었어요! ' + xGive(yardRestReward()), 3400);
  xfire('ev', 'rest', 1);
  return true;
}
// 가구 놀이: 펫이 가구로 가서 놀아요. 친밀도는 가구마다 하루 한 번
function yardUse(i) {
  const d = yardData(), f = furnDef(d.slot[i]);
  if (!f) return false;
  if (!mainPet) { toast('🐾 펫을 먼저 꺼내요'); return false; }
  if (P.ride) { toast('펫에서 내려서 놀게 해 줘요'); return false; }
  if (yardPlay) return false;
  const fresh = !d.played[f.id];
  d.played[f.id] = 1;
  yardPlay = { i, t: 0, pet: mainPet.p.id };
  closeAll();
  if (fresh) {
    d.plays++;
    const bond = yardSetOn('party') ? 6 : 4;
    const xp = Math.round((8 + f.comfort / 2) * (yardSetOn('play') ? 1.5 : 1));
    bondAdd(mainPet.p.id, bond);
    petXp(mainPet.p, xp);
    toast(f.em + ' ' + f.act + '! 💞 +' + bond + ' · 펫 경험치 +' + xp, 3000);
  } else toast(f.em + ' ' + f.act + '! 즐거워 보여요 (보상은 내일 또)', 2600);
  sfx(880, .12);
  saveNow();
  return true;
}
function yardPlayStep(dt) {
  if (!yardPlay) return;
  yardPlay.t += dt;
  if (!mainPet || mainPet.p.id !== yardPlay.pet || P.ride || yardPlay.t > 3.5) { yardPlay = null; return; }
  const at = yardPos(yardPlay.i), k = yardPlay.t;
  // 가구 둘레를 폴짝폴짝 돌아요
  mainPet.x = at.x + Math.cos(k * 3) * 1.9;
  mainPet.z = at.z + Math.sin(k * 3) * 1.9;
  mainPet.g.position.set(mainPet.x, Math.abs(Math.sin(k * 7)) * .8, mainPet.z);
  mainPet.g.rotation.y = -k * 3 + Math.PI;
}
// 마음에 드는 배치를 두 가지까지 저장해 두고 바꿔 가며 꾸며요
const YARD_PRESETS = ['a', 'b'];
function yardSavePreset(key) {
  const d = yardData();
  if (!YARD_PRESETS.includes(key) || !Object.keys(d.slot).length) { toast('저장할 가구가 없어요'); return false; }
  d.preset[key] = { slot: Object.assign({}, d.slot), rot: Object.assign({}, d.rot) };
  toast('💾 배치를 저장했어요');
  saveNow();
  return true;
}
function yardLoadPreset(key) {
  const d = yardData(), pre = townMap(d.preset[key]);
  if (!Object.keys(townMap(pre.slot)).length) return false;
  d.slot = Object.assign({}, pre.slot);
  d.rot = Object.assign({}, townMap(pre.rot));
  yardData();          // 지금은 없는 가구를 걸러 내요
  yardPlay = null;
  yardSync();
  toast('🏡 저장해 둔 배치로 바꿨어요');
  saveNow();
  return true;
}
function yardPresetHtml() {
  const d = yardData();
  return '<h3>배치 저장함</h3>' + YARD_PRESETS.map((key, n) => {
    const slot = townMap(townMap(d.preset[key]).slot);
    const icons = Object.values(slot).map(id => (furnDef(id) ? furnDef(id).em : '')).join('');
    return `<div class="row" style="padding:6px 9px"><div class="tx"><b>배치 ${n + 1}</b><small>${icons || '비어 있어요'}</small></div><button class="eq" data-yk="${key}">저장</button><button data-yl="${key}" class="${icons ? '' : 'dis'}">불러오기</button></div>`;
  }).join('');
}
const yardGuestToday = () => YARD_GUESTS[xHash(xDay() + 'guest') % YARD_GUESTS.length];
const yardGuestHappy = g => yardTagCount(g.want) >= g.need;
function yardGuestSync() {
  const g = yardGuestToday(), d = yardData();
  const want = !d.guest && ready;
  if (yardGuest && (!want || yardGuest.id !== g.id)) { petDispose(yardGuest.g); yardGuest = null; }
  if (!want || yardGuest) return;
  const obj = buildPet(PET[g.pet], { scale: .9 });
  const at = yardPos(0), h = PLACES.home;
  obj.position.set((at.x + h.x) / 2, 0, (at.z + h.z) / 2);
  obj.rotation.y = at.face + Math.PI;
  const tag = label('👋 ' + g.n, '#fef08a', 4);
  tag.position.y = 3 / obj.userData.baseScale;
  tag.scale.multiplyScalar(1 / obj.userData.baseScale);
  obj.add(tag);
  yardGuest = { id: g.id, g: obj };
}
function yardWelcome() {
  const d = yardData(), g = yardGuestToday();
  if (d.guest) return false;
  if (!yardGuestHappy(g)) { const s = YARD_SETS.find(x => x.tag === g.want); toast(g.n + ': "' + g.line + '" (' + s.em + ' ' + s.n + ' 가구 ' + g.need + '개)', 4000); return false; }
  d.guest = 1;
  d.visits++;
  const first = !d.met[g.id];
  d.met[g.id] = townNum(d.met[g.id]) + 1;
  const got = xGive({ b: 500 + g.need * 350 + (first ? 1000 : 0), x: 15 + g.need * 10, inv: first && g.need >= 3 ? { grow: 1 } : { toy: 1 } });
  banner(PET[g.pet].em + ' 손님이 좋아해요!', '#f9a8d4', 2400);
  toast(g.n + (first ? ' (첫 만남!) ' : ' ') + got, 3400);
  yardGuestSync();
  saveNow();
  return true;
}
function yardYardHtml() {
  const d = yardData(), c = yardComfort(), g = yardGuestToday();
  let h = `<div class="row"><div class="em">${PET[g.pet].em}</div><div class="tx"><b>오늘의 손님 · ${g.n}</b><small>"${g.line}" (${YARD_SETS.find(s => s.tag === g.want).n} 가구 ${yardTagCount(g.want)}/${g.need})</small></div><button data-yw="1" class="${!d.guest && yardGuestHappy(g) ? 'rb' : 'dis'}">${d.guest ? '다녀감' : '맞이하기'}</button></div>`;
  h += `<div class="row"><div class="em">😌</div><div class="tx"><b>마당 휴식</b><small>${xRw(yardRestReward())}</small></div><button data-yr="1" class="${!d.rest && yardPlaced().length ? '' : 'dis'}">${d.rest ? '쉬었음' : '쉬기'}</button></div><h3>마당 자리 (광장 쪽이 아래)</h3><div class="townGrid">`;
  h += YARD_SLOTS.map((s, i) => {
    const f = furnDef(d.slot[i]);
    return `<button data-ys="${i}" class="${yardSel === i ? 'on' : ''}">${yardSlotOpen(i) || f ? (f ? f.em : '➕') : '🔒'}<small>${f ? f.n : yardSlotOpen(i) ? i + 1 + '번' : '아늑함 ' + s[2]}</small></button>`;
  }).join('') + '</div>';
  const f = furnDef(d.slot[yardSel]);
  if (f) h += `<div class="row"><div class="em">${f.em}</div><div class="tx"><b>${f.n}</b><small>아늑함 +${f.comfort} · ${d.played[f.id] ? '오늘 놀았어요' : '놀면 친밀도가 올라요'}</small></div><button data-yu="${yardSel}">${f.act}</button><button class="eq" data-yt="${yardSel}">돌리기</button><button class="red" data-yx="${yardSel}">치우기</button></div>`;
  if (yardSlotOpen(yardSel)) {
    const free = FURN.filter(x => d.own[x.id] && !Object.values(d.slot).includes(x.id));
    h += `<h3>${yardSel + 1}번 자리에 놓기</h3>` + (free.length ? '<div class="pgrid">' + free.map(x => `<div class="pc" data-yp="${x.id}"><div class="e">${x.em}</div><b>${x.n}</b>+${x.comfort}</div>`).join('') + '</div>' : '<p style="font-size:12px;text-align:center">남은 가구가 없어요. 🛒 가구점에서 장만해요!</p>');
  } else h += '<p style="font-size:12px;text-align:center">아늑함을 더 올리면 열리는 자리예요</p>';
  return h + yardPresetHtml() + '<button class="btn" data-ygo="1">🏠 우리 집 마당 보러 가기</button>';
}
function yardShopHtml() {
  const d = yardData();
  let h = '';
  YARD_SETS.forEach(s => {
    h += `<h3>${s.em} ${s.n} <small>${yardTagCount(s.tag)}/${s.need} ${yardSetOn(s.tag) ? '✅' : ''} · ${s.d}</small></h3>`;
    FURN.filter(f => f.tag === s.tag).forEach(f => {
      h += `<div class="row" style="padding:6px 9px"><div class="em">${f.em}</div><div class="tx"><b>${f.n}</b><small>아늑함 +${f.comfort} · ${f.act}</small></div>${d.own[f.id] ? '<button class="dis">보유</button>' : `<button data-yb="${f.id}" class="${S.bucks >= f.price ? '' : 'dis'}">💰 ${fmt(f.price)}</button>`}</div>`;
    });
  });
  return h;
}
function yardBookHtml() {
  const d = yardData();
  let h = `<div class="stats"><span>휴식 ${d.rests}</span><span>가구 놀이 ${d.plays}</span><span>손님 ${d.visits}</span></div><h3>손님 방명록 ${Object.keys(d.met).length}/${YARD_GUESTS.length}</h3><div class="pgrid">`;
  h += YARD_GUESTS.map(g => `<div class="pc" style="${d.met[g.id] ? '' : 'opacity:.4'}"><div class="e">${d.met[g.id] ? PET[g.pet].em : '❔'}</div><b>${d.met[g.id] ? g.n : '???'}</b>${d.met[g.id] ? d.met[g.id] + '번 방문' : YARD_SETS.find(s => s.tag === g.want).n + ' ' + g.need + '개'}</div>`).join('');
  return h + '</div>';
}
MORE.push({
  id: 'yard', em: '🛋️', n: '마당 꾸미기', d: '가구 · 휴식 · 손님',
  badge: () => yardPlaced().length > 0 && (!yardData().rest || (!yardData().guest && yardGuestHappy(yardGuestToday()))),
  html() {
    const tabs = [['yard', '🏡 마당', yardYardHtml], ['shop', '🛒 가구점', yardShopHtml], ['book', '📖 방명록', yardBookHtml]];
    const cur = tabs.find(x => x[0] === yardTab) || tabs[0];
    return `<div class="stats"><span>아늑함 ${yardComfort()}</span><span>가구 ${Object.keys(yardData().own).length}/${FURN.length}</span></div><div class="tabs">${tabs.map(([k, n]) => `<button data-yv="${k}" class="${cur[0] === k ? 'on' : ''}">${n}</button>`).join('')}</div>` + cur[2]();
  },
  bind(q) {
    const on = (sel, fn) => q(sel).forEach(b => { b.onclick = () => { fn(b); if ($('ovMore').classList.contains('on')) moreRender(); }; });
    on('[data-yv]', b => { yardTab = b.dataset.yv; });
    on('[data-ys]', b => { yardSel = +b.dataset.ys; });
    on('[data-yp]', b => yardPut(yardSel, b.dataset.yp));
    on('[data-yx]', b => yardRemove(+b.dataset.yx));
    on('[data-yt]', b => yardTurn(+b.dataset.yt));
    on('[data-yu]', b => yardUse(+b.dataset.yu));
    on('[data-yb]', b => furnBuy(b.dataset.yb));
    on('[data-yr]', () => yardRest());
    on('[data-yk]', b => yardSavePreset(b.dataset.yk));
    on('[data-yl]', b => yardLoadPreset(b.dataset.yl));
    on('[data-yw]', () => yardWelcome());
    on('[data-ygo]', () => teleport('home'));
  }
});
CTX_EXTRA.push((L, at) => {
  if (!at('home') || P.y > 3) return;
  L.push(['yard', '🛋️ 마당 꾸미기', () => openSub('yard'), 'b2']);
  if (yardGuest && dist2(P.x, P.z, yardGuest.g.position.x, yardGuest.g.position.z) < 5) L.push(['guest', '👋 손님 맞이하기', yardWelcome, 'b3']);
  const near = yardPlaced().find(x => { const q = yardPos(x.i); return dist2(P.x, P.z, q.x, q.z) < 3; });
  if (near && !P.ride && !yardPlay) L.push(['furn' + near.i, near.f.em + ' ' + near.f.act, () => yardUse(near.i)]);
});
/* =====================================================================
   🎀 펫 콘테스트: 날마다 바뀌는 주제 · 생김새 · 정성 · 신호 맞추기 묘기
   - 보상은 하루 3번 (더 참가하면 리본 없는 연습 무대)
   ===================================================================== */
const SHOW_PAID = 3;
let show = null, showSel = '', showTab = 'enter';
function showData() {
  const d = xs('show', { day: '', used: 0, rank: 0, ribbon: {}, wins: 0, joins: 0, best: 0, perfect: 0, got: {} });
  for (const k of ['used', 'rank', 'wins', 'joins', 'best', 'perfect']) d[k] = Math.floor(townNum(d[k]));
  d.rank = Math.min(d.rank, SHOW_RANKS.length - 1);
  for (const k of ['ribbon', 'got']) d[k] = townMap(d[k]);
  const day = xDay();
  if (d.day !== day) { d.day = day; d.used = 0; }
  return d;
}
const showTheme = () => SHOW_THEMES[xHash(xDay() + 'show') % SHOW_THEMES.length];
// 펫 생김새에서 뽑은 특징
const SHOW_TRAIT = {
  small: d => (d.size || 1) < .9 || d.t === 'bird',
  big: d => (d.size || 1) >= 1.15 || d.t === 'dragon',
  softEar: d => d.t === 'quad' && (d.ears === 'round' || d.ears === 'long'),
  shortLeg: d => d.legs === 'short',
  longLeg: d => d.legs === 'long',
  pattern: d => !!d.pat,
  wings: d => !!d.wings || d.t === 'bird',
  horn: d => !!d.horn,
  rare: d => d.r >= 3,
  fluffy: d => !!d.fluffy || d.tail === 'fluffy',
  mane: d => !!d.mane,
  bird: d => d.t === 'bird'
};
// 생김새 40점 + 정성 30점. 나머지 30점은 무대 묘기
function showLook(p, theme) {
  const def = PET[p.k], lines = [];
  let look = 6;
  theme.traits.forEach(([key, name, pts]) => { if (SHOW_TRAIT[key](def)) { look += pts; lines.push(name + ' +' + pts); } });
  if (theme.acc.includes(S.acc[p.id])) { look += 12; lines.push('주제 액세서리 +12'); }
  else if (S.acc[p.id]) { look += 4; lines.push('액세서리 +4'); }
  look = Math.min(40, look);
  const age = p.age * 2.4, neon = (p.neon || 0) * 4, bond = Math.min(10, bondLv(p.id) * 1.5);
  const care = Math.min(30, Math.round(age + neon + bond));
  return { look, care, lines };
}
function showOpenRank(i) { return i <= showData().rank; }
const showStage = new THREE.Group();
{
  const p = PLACES.stage;
  showStage.position.set(p.x, 0, p.z);
  scene.add(showStage);
  mesh(CYL, mat('#be185d'), 20, .5, 20, 0, .25, 0, showStage);
  mesh(CYL, mat('#fbcfe8'), 17, .1, 17, 0, .55, 0, showStage);
  mesh(BOX, mat('#7c3aed'), 18, 7, .6, 0, 3.5, -9.5, showStage);
  for (const sx of [-1, 1]) {
    mesh(CYL, mat('#facc15'), .6, 8, .6, sx * 9, 4, -9, showStage);
    mesh(SPH, basic(0xfef08a), 1.4, 1.4, 1.4, sx * 9, 8.4, -9, showStage);
    mesh(BOX, mat('#dc2626'), 2.4, 6, .5, sx * 7, 3.5, -9, showStage);
  }
  [-6, -2, 2, 6].forEach((x, i) => mesh(CYL, mat(i === 1 ? '#facc15' : '#e5e7eb'), 2.6, .5, 2.6, x, .8, -2, showStage));
  const l = label('🎀 콘테스트 무대', '#fbcfe8', 9);
  l.position.set(0, 9, -9);
  showStage.add(l);
}
(function buildShowUi() {
  const ov = document.createElement('div');
  ov.className = 'ov'; ov.id = 'ovShow';
  ov.innerHTML = '<div class="card"><div id="showBody"></div></div>';
  document.body.appendChild(ov);
})();
function showRivals(rank, rand) {
  const pool = SHOW_RIVALS.slice(), out = [];
  for (let i = 0; i < 3; i++) {
    const r = pool.splice(Math.floor(rand() * pool.length), 1)[0];
    // 셋 가운데 하나는 우승 후보, 하나는 도전해 볼 만한 상대
    out.push({ n: r.n, pet: r.pet, score: Math.round(SHOW_RANKS[rank].rival + [4, -3, -11][i] + (rand() * 6 - 3)) });
  }
  return out;
}
function showStart(pid, rank) {
  if (show) return false;
  const p = petById(pid), r = SHOW_RANKS[rank], d = showData();
  if (!p || !r || !showOpenRank(rank)) return false;
  if (race.on || agi) { toast('다른 경기를 끝내고 와요'); return false; }
  if (bt && !bt.over) { toast('⚔️ 배틀부터 끝내요'); return false; }
  const practice = d.used >= SHOW_PAID;
  if (!practice && S.bucks < r.fee) { toast('참가비 💰 ' + fmt(r.fee) + '이 필요해요'); return false; }
  if (dlv) dlvStop('콘테스트에 가느라 배달이 취소됐어요');
  if (!practice) { S.bucks -= r.fee; d.used++; }
  d.joins++;
  const theme = showTheme(), look = showLook(p, theme);
  const rand = xRand(xHash(uid() + pid));
  const calls = [];
  for (let i = 0; i < r.calls; i++) calls.push(SHOW_CALLS[Math.floor(rand() * SHOW_CALLS.length)]);
  const rivals = showRivals(rank, rand);
  teleport('stage');
  const sp = PLACES.stage;
  P.x = sp.x; P.z = sp.z + 8.5; P.face = Math.PI;
  const actors = [{ k: p.k, opt: { neon: p.neon, scale: ageScale(p), acc: S.acc[p.id] } }, ...rivals.map(v => ({ k: v.pet, opt: { scale: .9 } }))].map((a, i) => {
    const g = buildPet(PET[a.k], a.opt);
    const x = sp.x + [-2, -6, 2, 6][i];
    g.position.set(x, 1.05, sp.z - 2);
    g.rotation.y = Math.PI;
    return { g, x, trick: null, t: 0 };
  });
  show = { pid, rank, practice, theme, look, calls, rivals, actors, i: -1, wait: 1.6, left: 0, score: 0, hits: 0, msg: '곧 시작해요! 신호에 맞는 버튼을 눌러요', done: null };
  $('ovShow').classList.add('on');
  showRender();
  jingle();
  saveNow();
  return true;
}
function showAct(actor, kind) { actor.trick = kind; actor.t = 0; }
function showNext() {
  show.i++;
  if (show.i >= show.calls.length) return showFinish();
  show.left = SHOW_RANKS[show.rank].window;
  show.msg = show.calls[show.i].em + ' ' + show.calls[show.i].n;
  sfx(740, .1);
  showRender();
}
function showPress(k) {
  if (!show || show.done || show.i < 0 || show.left <= 0) return false;
  const call = show.calls[show.i], win = SHOW_RANKS[show.rank].window;
  const ok = call.k === k;
  if (ok) {
    // 빨리 맞힐수록 점수가 높아요
    const quick = clamp(show.left / (win * .65), 0, 1);
    show.score += (30 / show.calls.length) * (.6 + .4 * quick);
    show.hits++;
    showAct(show.actors[0], k);
    show.msg = quick > .75 ? '✨ 완벽해요!' : '👍 좋아요!';
    sfx(988, .12);
  } else {
    show.msg = '😅 아차, 다른 신호였어요';
    sfx(220, .2, 'square', .04);
  }
  show.left = 0;
  show.wait = .9;
  showRender();
  return ok;
}
function showStep(dt) {
  if (!show) return;
  if (!$('ovShow').classList.contains('on')) return showClose('콘테스트 무대에서 내려왔어요');
  show.actors.forEach((a, i) => {
    a.t += dt;
    const u = a.g.userData, k = clamp(a.t / .8, 0, 1), arc = Math.sin(k * Math.PI);
    a.g.rotation.y = Math.PI + (a.trick === 'spin' ? k * Math.PI * 2 : 0);
    a.g.position.y = 1.05 + (a.trick === 'jump' ? arc * 1.8 : 0);
    u.body.rotation.x = a.trick === 'sit' ? -.5 * arc : 0;
    u.body.rotation.z = a.trick === 'pose' ? .35 * arc : 0;
    if (i && a.t > 2.4 + i * .4 && !show.done) showAct(a, SHOW_CALLS[(i + Math.floor(a.t * 10)) % SHOW_CALLS.length].k);
  });
  // 무대가 잘 보이게 카메라를 앞에 둬요 (카드가 아래를 가려서 살짝 낮게 바라봐요)
  const sp = PLACES.stage;
  camera.position.set(sp.x, 7.5, sp.z + 14);
  camera.lookAt(sp.x, -1.2, sp.z - 2);
  if (show.done) return;
  if (show.left > 0) {
    show.left -= dt;
    const bar = $('showBar');
    if (bar) bar.style.width = Math.max(0, show.left / SHOW_RANKS[show.rank].window * 100) + '%';
    if (show.left <= 0) { show.left = 0; show.wait = .9; show.msg = '⌛ 놓쳤어요'; showRender(); }
  } else {
    show.wait -= dt;
    if (show.wait <= 0) showNext();
  }
}
function showFinish() {
  const d = showData(), r = SHOW_RANKS[show.rank], p = petById(show.pid);
  const act = Math.round(show.score), total = show.look.look + show.look.care + act;
  const place = 1 + show.rivals.filter(v => v.score > total).length;
  const lines = SHOW_JUDGES.map((j, i) => {
    const v = [show.look.care / 30, show.look.look / 40, act / 30][i];
    return j.em + ' ' + (v >= .75 ? j.hi : v >= .45 ? j.mid : j.lo);
  });
  let got = '', up = false;
  d.best = Math.max(d.best, total);
  if (show.hits === show.calls.length) d.perfect++;
  if (!show.practice) {
    if (place <= 3) got = xGive({ b: r.prize[place - 1], x: [40, 22, 12][place - 1] + show.rank * 10 });
    if (place === 1) {
      d.wins++;
      const key = show.theme.id + show.rank;
      if (!d.ribbon[key]) { d.ribbon[key] = 1; got += ' · 🎀 새 리본!'; }
      if (show.rank === d.rank && d.rank < SHOW_RANKS.length - 1) { d.rank++; up = true; }
    }
    if (p) { petXp(p, 25 + show.rank * 10); bondAdd(p.id, 3); }
    xfire('ev', 'contest', 1);
  }
  show.done = { total, act, place, lines, got, up };
  show.msg = place === 1 ? '🏆 우승!' : place + '등!';
  if (place === 1) { jingle(); banner('🏆 우승!', '#fde047', 2200); jnAdd('🎀', r.n + ' 우승 (' + total + '점)'); }
  saveNow();
  showRender();
}
function showClose(why) {
  if (!show) return;
  show.actors.forEach(a => petDispose(a.g));
  show = null;
  $('ovShow').classList.remove('on');
  if (why) toast(why);
}
function showRender() {
  if (!show) return;
  const r = SHOW_RANKS[show.rank];
  let h = `<h2>${r.em} ${r.n} · ${show.theme.em} ${show.theme.n}</h2>`;
  if (!show.done) {
    h += `<p style="text-align:center;font-size:30px;font-weight:900;margin:4px 0">${show.msg}</p><div class="xp" style="height:10px"><i id="showBar" style="width:${show.left > 0 ? 100 : 0}%"></i></div>`;
    h += `<p style="text-align:center;font-size:12px">신호 ${Math.max(0, show.i + 1)}/${show.calls.length} · 성공 ${show.hits} · 묘기 ${Math.round(show.score)}/30</p><div class="calls">${SHOW_CALLS.map(c => `<button data-sc="${c.k}">${c.em}<small>${c.n}</small></button>`).join('')}</div><button class="btn" data-sx="1">그만두기</button>`;
  } else {
    const f = show.done;
    const board = [{ n: '우리 팀', pet: petById(show.pid) ? petById(show.pid).k : 'dog', score: f.total, me: 1 }, ...show.rivals].sort((a, b) => b.score - a.score || (b.me || 0) - (a.me || 0));
    h += `<p style="text-align:center;font-size:24px;font-weight:900;margin:2px 0">${show.msg} ${f.total}점</p><div class="stats"><span>생김새 ${show.look.look}/40</span><span>정성 ${show.look.care}/30</span><span>묘기 ${f.act}/30</span></div>`;
    h += board.map((b, i) => `<div class="row" style="padding:4px 10px${b.me ? ';background:#3b0764' : ''}"><div class="em">${['🥇', '🥈', '🥉', '4'][i]}</div><div class="tx"><b>${PET[b.pet].em} ${b.n}</b></div><b>${b.score}</b></div>`).join('');
    h += `<p style="font-size:12px;line-height:1.7">${f.lines.join('<br>')}</p><p style="text-align:center;font-weight:900;color:#fde047">${show.practice ? '연습 무대라 상은 없어요' : f.got || '다음엔 꼭!'}${f.up ? '<br>⬆️ ' + SHOW_RANKS[showData().rank].n + ' 참가 자격을 얻었어요!' : ''}</p><button class="btn g" data-sx="1">무대에서 내려가기</button>`;
  }
  const body = $('showBody');
  body.innerHTML = h;
  // 태블릿에서 늦지 않게 누르는 순간 바로 반응해요
  body.querySelectorAll('[data-sc]').forEach(b => { b.onpointerdown = e => { e.preventDefault(); showPress(b.dataset.sc); }; b.onclick = e => { if (!e.detail) showPress(b.dataset.sc); }; });
  body.querySelectorAll('[data-sx]').forEach(b => { b.onclick = () => showClose(''); });
}
function showEnterHtml() {
  const d = showData(), theme = showTheme();
  const accNames = theme.acc.map(id => ACC.find(a => a.id === id)).map(a => a.em + a.n).join(' · ');
  let h = `<div class="row"><div class="em">${theme.em}</div><div class="tx"><b>오늘의 주제 · ${theme.n}</b><small>좋아하는 특징: ${theme.traits.map(x => x[1]).join(', ')}<br>어울리는 액세서리: ${accNames}</small></div></div>`;
  const list = S.pets.map(p => ({ p, s: showLook(p, theme) })).sort((a, b) => b.s.look + b.s.care - a.s.look - a.s.care).slice(0, 12);
  if (!list.length) return h + '<p style="text-align:center">참가할 펫이 없어요</p>';
  if (!list.some(x => x.p.id === showSel)) showSel = list[0].p.id;
  h += '<h3>참가할 펫 (점수 높은 순)</h3><div class="pgrid">' + list.map(({ p, s }) => `<div class="pc ${showSel === p.id ? 'on' : ''}" data-sp="${p.id}"><div class="e">${PET[p.k].em}</div><b>${esc(petName(p))}</b>${s.look + s.care}/70</div>`).join('') + '</div>';
  const mine = list.find(x => x.p.id === showSel);
  h += `<p style="font-size:12px;text-align:center">생김새 ${mine.s.look}/40 · 정성 ${mine.s.care}/30 (나이 · 네온 · 친밀도)<br>${mine.s.lines.join(' · ') || '주제와 맞는 특징이 아직 없어요'}</p>`;
  h += `<h3>대회 (상 받는 참가 ${Math.max(0, SHOW_PAID - d.used)}번 남음)</h3>`;
  SHOW_RANKS.forEach((r, i) => {
    const open = showOpenRank(i);
    h += `<div class="row" style="${open ? '' : 'opacity:.5'}"><div class="em">${open ? r.em : '🔒'}</div><div class="tx"><b>${r.n}</b><small>${open ? '신호 ' + r.calls + '번 · 우승 점수 약 ' + (r.rival + 5) + ' · 상금 ' + fmt(xScale(r.prize[0])) + ' · 참가비 ' + fmt(r.fee) : '아래 대회에서 우승하면 열려요'}</small></div><button data-sg="${i}" class="${open ? '' : 'dis'}">${d.used < SHOW_PAID ? '참가' : '연습'}</button></div>`;
  });
  return h;
}
function showRibbonHtml() {
  const d = showData();
  let h = `<div class="stats"><span>참가 ${d.joins}</span><span>우승 ${d.wins}</span><span>최고 ${d.best}점</span><span>무실수 ${d.perfect}</span></div><h3>리본 ${Object.keys(d.ribbon).length}/${SHOW_THEMES.length * SHOW_RANKS.length}</h3>`;
  SHOW_THEMES.forEach(t => {
    const n = SHOW_RANKS.filter((r, i) => d.ribbon[t.id + i]).length;
    const full = n === SHOW_RANKS.length;
    h += `<div class="row" style="padding:6px 9px"><div class="em">${t.em}</div><div class="tx"><b>${t.n}</b><small>${SHOW_RANKS.map((r, i) => (d.ribbon[t.id + i] ? r.em : '⚪')).join(' ')}</small></div><button data-sk="${t.id}" class="${full && !d.got[t.id] ? 'rb' : 'dis'}">${d.got[t.id] ? '받음' : '💰 ' + fmt(xScale(8000))}</button></div>`;
  });
  return h + '<p style="font-size:12px;text-align:center">한 주제의 리본 4개를 모두 모으면 주제 보상!</p>';
}
function showThemeClaim(id) {
  const d = showData();
  if (d.got[id] || !SHOW_RANKS.every((r, i) => d.ribbon[id + i])) return false;
  d.got[id] = 1;
  toast('🎀 리본 모음 보상! ' + xGive({ b: 8000, inv: { grow: 2 } }), 3200);
  return true;
}
const showClaimReady = () => SHOW_THEMES.some(t => !showData().got[t.id] && SHOW_RANKS.every((r, i) => showData().ribbon[t.id + i]));
MORE.push({
  id: 'show', em: '🎀', n: '펫 콘테스트', d: '주제 · 묘기 · 리본',
  badge: showClaimReady,
  html() {
    const tabs = [['enter', '🎤 참가', showEnterHtml], ['ribbon', '🎀 리본', showRibbonHtml]];
    const cur = tabs.find(x => x[0] === showTab) || tabs[0];
    return `<div class="tabs">${tabs.map(([k, n]) => `<button data-sv="${k}" class="${cur[0] === k ? 'on' : ''}">${n}</button>`).join('')}</div>` + cur[2]();
  },
  bind(q) {
    const on = (sel, fn) => q(sel).forEach(b => { b.onclick = () => { fn(b); if ($('ovMore').classList.contains('on')) moreRender(); }; });
    on('[data-sv]', b => { showTab = b.dataset.sv; });
    on('[data-sp]', b => { showSel = b.dataset.sp; });
    on('[data-sg]', b => showStart(showSel, +b.dataset.sg));
    on('[data-sk]', b => showThemeClaim(b.dataset.sk));
  }
});
CTX_EXTRA.push((L, at) => {
  if (!show && at('stage') && P.y < 4) L.push(['stage', '🎀 콘테스트 참가하기', () => { showTab = 'enter'; openSub('show'); }, 'b3']);
});
/* =====================================================================
   📦🛋️🎀 마을 생활 연결: 업적 · 오늘의 할 일 · 지도 · 화면 갱신
   ===================================================================== */
[
  { id: 'dl1', em: '📦', n: '첫 배달', d: '택배 1번 배달', v: () => dlvData().total, g: 1, r: { b: 800 } },
  { id: 'dl50', em: '🚚', n: '배달의 달인', d: '택배 50번 배달', v: () => dlvData().total, g: 50, r: { b: 15000, inv: { grow: 2 } } },
  { id: 'dlp', em: '💯', n: '흠집 없는 상자', d: '별 3개 배달 20번', v: () => dlvData().perfect, g: 20, r: { b: 12000 } },
  { id: 'dls', em: '💌', n: '마을의 친구', d: '단골손님 이야기 30장 모두 듣기', v: () => Object.values(dlvData().story).reduce((a, v) => a + townNum(v), 0), g: CUSTOMERS.length * 3, r: { b: 40000, inv: { age: 1 } } },
  { id: 'yd5', em: '🛋️', n: '꾸미기 시작', d: '가구 5개 장만', v: () => Object.keys(yardData().own).length, g: 5, r: { b: 2500 } },
  { id: 'ydall', em: '🏰', n: '가구 수집가', d: '모든 가구 장만', v: () => Object.keys(yardData().own).length, g: FURN.length, r: { b: 30000, inv: { neonp: 1 } } },
  { id: 'yd150', em: '😌', n: '최고의 쉼터', d: '아늑함 150 만들기', v: yardComfort, g: 150, r: { b: 9000 } },
  { id: 'ydg', em: '👋', n: '인기 만점 마당', d: '손님 10종류 모두 맞이하기', v: () => Object.keys(yardData().met).length, g: YARD_GUESTS.length, r: { b: 25000, inv: { grow: 3 } } },
  { id: 'sw1', em: '🎀', n: '첫 리본', d: '콘테스트 우승', v: () => showData().wins, g: 1, r: { b: 2000 } },
  { id: 'sw12', em: '🌟', n: '무대의 별', d: '서로 다른 리본 12개', v: () => Object.keys(showData().ribbon).length, g: 12, r: { b: 30000, inv: { age: 1 } } },
  { id: 'swp', em: '🎯', n: '척척 호흡', d: '묘기 무실수 10번', v: () => showData().perfect, g: 10, r: { b: 10000 } }
].forEach(x => { PR_ACH.push(x); });
const _tnToday = todayItems;
todayItems = function () {
  const items = _tnToday(), dd = dlvData(), yd = yardData(), sd = showData();
  items.push({ em: '📦', n: '택배 3번', done: dd.today >= 3, info: Math.min(3, dd.today) + '/3', to: 'dlv' });
  items.push({ em: '🛋️', n: '마당 휴식', done: !!yd.rest, info: yd.rest ? '완료' : '대기', to: 'yard' });
  items.push({ em: '🎀', n: '콘테스트 참가', done: sd.used >= 1, info: sd.used + '/' + SHOW_PAID, to: 'show' });
  return items;
};
const _tnMini = drawMini;
drawMini = function () {
  _tnMini();
  if (!dlv) return;
  const s = 60 / 260, p = PLACES[dlvCust(dlv.offer.path[dlv.leg]).at];
  mx.strokeStyle = '#f59e0b';
  mx.lineWidth = 3;
  mx.beginPath(); mx.arc(60 + p.x * s, 60 + p.z * s, 8, 0, 6.28); mx.stroke();
  mx.beginPath(); mx.moveTo(60 + P.x * s, 60 + P.z * s); mx.lineTo(60 + p.x * s, 60 + p.z * s); mx.stroke();
};
// 배달 중에 지도를 열면 순간 이동하기 전에 알려 줘요
const _tnMap = renderMap;
renderMap = function () {
  _tnMap();
  if (!dlv) return;
  const warn = document.createElement('p');
  warn.style.cssText = 'text-align:center;font-weight:900;color:#fde047';
  warn.textContent = '📦 배달 중이에요! 순간 이동하면 배달이 취소돼요';
  $('mapBody').prepend(warn);
};
let townSyncT = 0, townClock = 0;
function townStep(dt) {
  townClock += dt;
  townSyncT -= dt;
  // 마당 · 손님은 저장 파일이 늦게 도착해도 맞춰지도록 가끔 다시 확인해요
  if (townSyncT <= 0) { townSyncT = 1; yardSync(); yardGuestSync(); }
  yardAnimate(townClock);
  if (!anyPanel()) { dlvStep(dt); yardPlayStep(dt); }
  dlvFrame();
  showStep(dt);
}
const _tnUpdate = update;
update = function (dt) {
  _tnUpdate(dt);
  if (ready) townStep(dt);
};
window.__prt = {
  yardSavePreset, yardLoadPreset, dlvData, dlvBoard, dlvStart, dlvStop, dlvStep, dlvFinish, dlvBuyUpg, dlvRankClaim, dlvVisit, state: () => dlv,
  yardData, furnBuy, yardPut, yardRemove, yardTurn, yardRest, yardUse, yardWelcome, yardComfort, yardSync,
  showData, showStart, showPress, showStep, showClose, showLook, showThemeClaim, showState: () => show, townStep
};

window.__prb = {
  data: btData, state: () => bt, tower: () => tower, wilds, btElem, btEff, btStats, btMyUnit, btTeam, btTeamToggle, btLead, btLoadout, btToggleSkill, btEquipCharm, btGainXp,
  btLeagueStart, btLadderStart, btTowerStart, btTowerFight, btBless, btTowerCash, btWildStart, btWildRemove, btWildStep, btGoWild, btDo, btTurn, btAutoTurn, btItemUsable, btForfeit, btLeave, btResume,
  btMissions, btMsClaim, btMsBonus, btMission, btBuy, btBuyCharm, btExchange, btTierClaim, btOpen, btStep, btShow, BT
};

window.__prl = {
  S: () => S, wx, wxSet, wxRoll, fishOpen, fishPress, fishStep, fishState: () => fg, fishRoll, fishPool, fishCatch, fishSell, fishFeed, rodBuy, fishData, fishDef,
  farmData, farmPlant, farmPlantAll, farmWater, farmWaterAll, farmHarvest, farmHarvestAll, farmExpand, cropSell, plotLeft, PLOT_MESH,
  hurdleCross, agiProps, P, cookData, cookMake, dishEat, dishSell, buffOn, buffAdd, addBucks: n => addBucks(n, false), COINS, magnetPull, agiStart, agiStep, agiData, agiState: () => agi, agiStop,
  funStart, funStep, funEnd, funData, funState: () => fun, lzData, lzEvent, lzClaim, lzBonus, openSub, todayItems: () => todayItems(), saveNow: () => saveNow(),
  merge: d => { S = merge(d); }, tick: s => xfire('tick', s)
};

window.__prx = {
  MORE, QZ, XH, openMore, moreRender, setSub: id => { moreSub = id; },
  xs, xGive, xRw, dxCount, achAnyReady, achCount, achClaimAll, wkData, expData, expSend, expCollect, talFree, talUp, talLv, qzToday, qzAnswer,
  labData, rlData, bondLv, bondPts, bondTreat, dealData, dealBuy, calData,
  trData, trStart, trFinish, ordData, ordReady, ordClaim, tsData, tsFind, evNow, pgDeposit, pgWithdraw, pgCollect, pgData, whSpin, whData,
  mmStart, mmFlip, mmState: () => mm, smStart, smPress, jnData, mgSetNick, mgToggleLock, mgBulkSell, mgCandidates, advTips, roadClaim,
  wikiOpenSet: k => { wikiOpen = k; },
  stkData, stkDrop, stkClaim, stkAll, autoSweep, optToggle, optOn, todayItems, acReady, acClaim, gsNew, gsPick, gsState: () => gs, wsToggle, wsBuy, wsData,
  finishRace: () => finishRace(), sellPet: id => sellPet(id), raceObj: () => race, grLast7, grTickRun, ttlEquip, ttlOwned, shareText, luckToday, setClaimAll, dxClaimRar, PR_ACH, TTL, petNameFn: () => petName
};

requestAnimationFrame(loop);
window.__pr = { S: () => S, P, cam, step: update, mount, dismount, buyEgg, hatch, givePet, refreshPets, teleport, startRace, race, fuseNeon, neonSel: () => neonSel, setNeonSel: a => { neonSel = a; }, usePotion, openPanel, needObj: () => need, newNeed, completeNeed, RINGS, mainPet: () => mainPet, jumpPress, rbApply, RBSHOP };

{const _ib=hatch;hatch=function(){const r=_ib.apply(this,arguments);try{window.SBXIB&&SBXIB.fire('e')}catch(e){}return r}}
/* ===== 📺 광고 보상 (FloxLand 소개 영상) ===== */
if (window.SBXAD) { const adR = () => Math.max(500, S.lv * 300); SBXAD.mount({ game: 'petride', ib:{gain:m=>{const r=Math.round(adR()*m);S.bucks+=r;saveNow();return '💵 +'+r},lose:m=>{const r=Math.min(S.bucks,Math.round(adR()*m));S.bucks-=r;saveNow();return r?'💵 -'+r:''}}, text: () => '💵 ' + adR() + ' 벅스', give: () => { const r = adR(); S.bucks += r; saveNow(); toast('💵 +' + r); return '💵 ' + r + ' 벅스!'; } }); }

})();
