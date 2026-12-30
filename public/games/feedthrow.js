/* =====================================================================
   동물에게 먹이 던지기 (Throw Food For Animals) — FloxLand
   - 파워 게이지로 먹이를 멀리 던지면, 떨어진 지역의 동물이 먹으러 와요
   - 잡은 동물을 기지에 두면 1초마다 돈을 벌어요 (꺼져 있어도!)
   - 철봉 운동으로 레벨을 올리면 더 멀리 던질 수 있어요 (레벨당 5스터드)
   - 모험 수첩: 하늘 비행 조종 · 동물 배틀 · 기지 습격 방어 · 원정 길드
   - 지역 17곳 · 동물 136종 · 먹이 51종 · 철봉 46종 · 크기/변이 · 알 · 환생
   ===================================================================== */
(() => {
'use strict';

/* =====================================================================
   1. 기본 도구
   ===================================================================== */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

const D = window.FTD;
const { RANKS, FRAR, SIZES, MUTS, AREAS, LANE_END, ANIMALS, FOODS, BARS, BARCOL, EGGS, RBEGGS, RBSHOP, QUESTS, ACHS } = D;
const inFrame = window.parent !== window;
const NA = AREAS.length;

/* ---------- 큰 숫자 ---------- */
const SUFFIX = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg', 'Uvg', 'Dvg', 'Tvg'];
function fmtN(n) {
  if (!isFinite(n)) return '∞';
  if (n < 0) return '-' + fmtN(-n);
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : String(Math.floor(n));
  let i = 0;
  while (n >= 1000 && i < SUFFIX.length - 1) { n /= 1000; i++; }
  return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + SUFFIX[i];
}
const money = n => '$' + fmtN(n);
const fmtInt = n => Math.floor(n).toLocaleString('ko-KR');
function fmtTime(s) {
  s = Math.max(0, Math.floor(s));
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
  if (h) return h + '시간 ' + m + '분';
  if (m) return m + '분 ' + ss + '초';
  return ss + '초';
}

/* =====================================================================
   2. 소리
   ===================================================================== */
let ac = null;
let soundOn = true;
function audio() {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  return ac;
}
function sfx(f, d, type, vol) {
  if (!soundOn) return;
  try {
    const a = audio(), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.value = f;
    g.gain.value = vol || .06;
    o.connect(g);
    g.connect(a.destination);
    o.start();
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
    o.frequency.exponentialRampToValueAtTime(f2, a.currentTime + d);
    g.gain.value = vol || .06;
    o.connect(g);
    g.connect(a.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d);
    o.stop(a.currentTime + d + .02);
  } catch (e) { /* 소리 없음 */ }
}
const jingle = () => { sfx(784, .12); setTimeout(() => sfx(988, .12), 90); setTimeout(() => sfx(1318, .25), 180); };
const bigJingle = () => { [523, 659, 784, 1047, 1318].forEach((f, i) => setTimeout(() => sfx(f, .25, 'triangle', .07), i * 110)); };
const coinSfx = () => { sfx(1320, .05, 'square', .03); setTimeout(() => sfx(1760, .07, 'square', .03), 50); };

/* =====================================================================
   3. 알림 · 떠오르는 글자
   ===================================================================== */
let toastT = 0;
function toast(t, ms) {
  const el = $('toast');
  el.innerHTML = t;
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
const floaters = [];
function floatText(txt, x, y, col, size) {
  const el = document.createElement('div');
  el.className = 'flt';
  el.textContent = txt;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  if (col) el.style.color = col;
  if (size) el.style.fontSize = size + 'px';
  $('floaters').appendChild(el);
  floaters.push({ el, x, y, t: 0 });
}
// 3D 위치에 떠오르는 글자
const projV = new THREE.Vector3();
function floatAt(txt, x, y, z, col, size) {
  projV.set(x, y, z).project(camera);
  if (projV.z > 1) return;
  floatText(txt, (projV.x + 1) / 2 * innerWidth, (1 - projV.y) / 2 * innerHeight, col, size);
}
function updateFloaters(dt) {
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.t += dt;
    f.el.style.top = (f.y - f.t * 45) + 'px';
    f.el.style.opacity = clamp(1.4 - f.t, 0, 1);
    if (f.t > 1.4) { f.el.remove(); floaters.splice(i, 1); }
  }
}

/* =====================================================================
   4. 저장
   ===================================================================== */
// 발굴지 크기와 힘 (저장 기본값에서 쓰므로 여기에 둬요)
const DIG_W = 7, DIG_H = 6;
const DIG_MAX_E = 30, DIG_REGEN = 120;
// 기지 팀·성격 효과 (수입 계산이 먼저 읽을 수 있게 여기에 둬요)
const teamNow = { cash: 0, luck: 0, lucky: 0, coach: 0, finder: 0, boss: {}, active: {} };
function defAim() {
  return { style: 'normal', used: { normal: 1 }, seen: {}, stamps: {}, combo: 0, best: 0, hits: 0, fever: 0, hearts: 0, best3: 0, traits: 0, goal: 0, zonesOn: 1, bondOn: 1,
    thread: 0, up: {}, wish: null, wishAt: 0, wishDone: 0, cup: { best: 0, played: 0, day: '', medals: {} }, log: [], byStyle: {}, areaBest: {} };
}
function defSave() {
  return {
    v: 1,
    money: 0, earned: 0,
    lvl: 1, xp: 0,
    bars: 1, bar: 0,
    foods: { 0: 1 }, food: 0,
    slotUp: 0,
    animals: [], store: [],
    dex: {}, dexMut: {}, dexClaim: {},
    best: 0, bestArea: 0,
    caught: 0, throws: 0, perfects: 0, reps: 0, myth: 0, gig: 0, rain: 0, sold: 0, bonus: 0,
    perk: {}, luckUntil: 0, luckMul: 1,
    reb: 0,
    q: null, ach: {},
    daily: '', streak: 0,
    lastT: Date.now(),
    eggs: { lucky: 0, rainbow: 0 },
    helpers: [], hown: {}, trail: '', trOwn: { '': 1 }, codes: {}, carnBest: 0, tut: 0,
    pot: {}, star: 0, passGot: {}, passSeen: 0, spins: 0, wheelDay: '', fused: 0, trades: 0,
    exp: null, expCount: 0, mail: {}, candy: 0, hfood: 0, useHfood: false, duelW: 0, duelP: 0,
    chal: {},
    lab: { lv: {}, cur: null, done: 0 }, vis: { n: 0, streak: 0, best: 0, tips: 0 },
    adv: defAdv(),
    wild: defWild(),
    town: defTown(),
    aim: defAim(),
    set: { sound: 1, quality: 1, music: 1 }
  };
}
let S = defSave();
let user = null, RB = 0, RBADMIN = false;
function merge(d) {
  const s = defSave();
  if (d && typeof d === 'object' && d.v) {
    for (const k in s) if (d[k] !== undefined) s[k] = d[k];
    for (const k of ['foods', 'dex', 'dexMut', 'dexClaim', 'perk', 'ach', 'eggs', 'set', 'hown', 'trOwn', 'codes', 'pot', 'passGot', 'mail', 'chal']) s[k] = Object.assign(defSave()[k], d[k] || {});
    if (!Array.isArray(s.helpers)) s.helpers = [];
    s.adv = mergeAdv(d.adv);
    s.wild = mergeWild(d.wild);
    s.town = mergeTown(d.town);
    s.aim = mergeAim(d.aim);
    s.lab = Object.assign({ lv: {}, cur: null, done: 0 }, d.lab || {});
    s.lab.lv = Object.assign({}, (d.lab && d.lab.lv) || {});
    s.vis = Object.assign({ n: 0, streak: 0, best: 0, tips: 0 }, d.vis || {});
    s.animals = (s.animals || []).filter(validAnimal);
    s.store = (s.store || []).filter(validAnimal);
    if (!isFinite(s.money)) s.money = 0;
    s.lvl = Math.max(1, s.lvl | 0);
  }
  return s;
}
function validAnimal(an) {
  return an && typeof an === 'object' && (an.k === 'pumpkin' || (ANIMALS[an.a] && ANIMALS[an.a][an.r - 1]));
}
let lastSave = 0;
function saveNow() {
  lastSave = performance.now();
  S.lastT = Date.now();
  try { localStorage.setItem('feedthrow_save', JSON.stringify(S)); } catch (e) { /* 용량 */ }
  if (inFrame) {
    try { parent.postMessage({ type: 'sablox-save', game: 'feedthrow', data: S }, '*'); } catch (e) { /* 무시 */ }
  }
}
function award(n) {
  if (!inFrame) return;
  try { parent.postMessage({ type: 'sablox-award', game: 'feedthrow', amount: n }, '*'); } catch (e) { /* 무시 */ }
}
const rankStats = () => ({ inc: incomePerSec(), best: Math.floor(S.best), caught: S.caught });
let rankT = 0;
function submitRank() {
  if (!inFrame) return;
  try { parent.postMessage({ type: 'sablox-rank-submit', game: 'feedthrow', name: user && user.name, stats: rankStats() }, '*'); } catch (e) { /* 무시 */ }
}

/* =====================================================================
   5. 경제 계산
   ===================================================================== */
const U = a => Math.pow(45, a);
function animalDef(an) {
  if (an.k === 'pumpkin') return { n: '호박 괴물', em: '🎃', t: 'biped', c: '#f97316', c2: '#111827', big: 1, pumpkin: 1, glow: 1, s: 2 };
  return ANIMALS[an.a][an.r - 1];
}
function baseIncome(an) {
  return U(an.a) * RANKS[an.r].m * SIZES[an.sz].m * MUTS[an.mu].m * (an.boost || 1) * lvMul(an) * traitMul(an);
}
function globalMul() {
  let m = 1;
  if (S.perk.x2cash) m *= 2;
  m *= 1 + S.reb * .5;
  m *= dexBonus();
  m *= 1 + helperBonus('cash');
  m *= 1 + resBonus('cash');
  m *= 1 + advBonus('cash');
  if (potOn('cash')) m *= 1.5;
  m *= 1 + teamNow.cash;
  if (evt.k === 'gold' && evt.t > 0) m *= 2;
  return m;
}
function animalIncome(an) { return baseIncome(an) * globalMul() * happyMul(an) * bossMul(an); }
function incomePerSec() {
  let s = 0;
  for (const an of S.animals) s += baseIncome(an) * happyMul(an) * bossMul(an);
  return s * globalMul();
}
const sellValue = an => baseIncome(an) * 20 * (an.tr === 'trader' ? 1.8 : 1) * (1 + S.reb * .5) * (1 + resBonus('sell') + advBonus('sell'));
function slotCap() { return 6 + S.slotUp * 2 + (S.perk.slots ? 10 : 0) + labLv('slots'); }
const STORE_CAP = 60;
function slotUpPrice() { return Math.round(200 * Math.pow(9, S.slotUp)); }
const SLOT_MAX_UP = 17;
function dexBonus() {
  let done = 0;
  for (let a = 0; a < NA; a++) if (areaDexDone(a)) done++;
  return 1 + done * .05;
}
function areaDexDone(a) {
  for (let r = 1; r <= 8; r++) if (!S.dex[a + '_' + r]) return false;
  return true;
}
function luck() {
  let l = 1;
  if (S.luckUntil > Date.now()) l *= S.luckMul;
  if (evt.k === 'luck' && evt.t > 0) l *= 3;
  l *= 1 + S.reb * .1;
  l *= 1 + helperBonus('luck');
  l *= 1 + resBonus('luck');
  l *= 1 + advBonus('luck');
  if (potOn('luck')) l *= 2;
  l *= 1 + teamNow.luck + teamNow.lucky + stampRows() * .03;
  return l;
}

/* ---------- 레벨 · 거리 ---------- */
function xpNeed(L) {
  const g = L < 300 ? (L - 45) / 16 : (300 - 45) / 16 + (L - 300) / 29;
  return Math.max(10, Math.round(120 * Math.pow(2, g)));
}
function throwPower() { return Math.round((12 + S.lvl * 5) * (1 + helperBonus('pow') + resBonus('pow') + advBonus('pow') + (potOn('pow') ? .15 : 0))); }
function throwDist(meter) { return throwPower() + meter + WX.wind; }
function areaAt(d) {
  let a = 0;
  for (let i = 0; i < NA; i++) if (d >= AREAS[i].start) a = i;
  return a;
}
function areaEnd(a) { return a + 1 < NA ? AREAS[a + 1].start : LANE_END; }
function areaFrac(d) {
  const a = areaAt(d), s = AREAS[a].start, e = areaEnd(a);
  return clamp((d - s) / (e - s), 0, 1);
}

/* =====================================================================
   6. 3D 장면
   ===================================================================== */
const cv = $('cv');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
const scene = new THREE.Scene();
const skyCol = new THREE.Color(AREAS[0].sky);
scene.background = skyCol.clone();
scene.fog = new THREE.Fog(AREAS[0].fog, 90, 380);
const camera = new THREE.PerspectiveCamera(60, 1, .1, 1400);
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
const hemi = new THREE.HemisphereLight(0xffffff, 0x557a3a, .72);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff3d6, .55);
sun.position.set(60, 120, 30);
scene.add(sun, sun.target);

const BOX = new THREE.BoxGeometry(1, 1, 1);
const SPH = new THREE.SphereGeometry(.5, 12, 9);
const SPH_LO = new THREE.SphereGeometry(.5, 7, 5);
const CYL = new THREE.CylinderGeometry(.5, .5, 1, 12);
const CYL_LO = new THREE.CylinderGeometry(.5, .5, 1, 6);
const CON = new THREE.ConeGeometry(.5, 1, 10);
const CON4 = new THREE.ConeGeometry(.5, 1, 4);
const CON6 = new THREE.ConeGeometry(.5, 1, 6);
const DOD = new THREE.DodecahedronGeometry(.6, 0);
const OCT = new THREE.OctahedronGeometry(.5, 0);
const TOR = new THREE.TorusGeometry(.5, .12, 6, 18);
const LIMB = new THREE.BoxGeometry(1, 1, 1);
LIMB.translate(0, -.5, 0);
const matCache = {};
function mat(c, o) {
  const key = c + (o ? JSON.stringify(o) : '');
  if (matCache[key]) return matCache[key];
  const m = new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  matCache[key] = m;
  return m;
}
function basic(c, o) {
  const key = 'b' + c + (o ? JSON.stringify(o) : '');
  if (matCache[key]) return matCache[key];
  const m = new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
  matCache[key] = m;
  return m;
}
function mesh(geo, m, sx, sy, sz, x, y, z, parent) {
  const o = new THREE.Mesh(geo, m);
  o.scale.set(sx, sy, sz);
  o.position.set(x, y, z);
  (parent || scene).add(o);
  return o;
}
function label(text, col, w, bg) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 110;
  const x = c.getContext('2d');
  x.fillStyle = bg || 'rgba(20,83,45,.85)';
  if (x.roundRect) { x.beginPath(); x.roundRect(4, 4, 504, 102, 30); x.fill(); } else x.fillRect(0, 0, 512, 110);
  x.fillStyle = col || '#fff';
  x.font = 'bold 54px sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 256, 58);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  sp.scale.set(w || 5, (w || 5) * 110 / 512, 1);
  return sp;
}
function bigSign(text, sub, col, bg) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 300;
  const x = c.getContext('2d');
  x.fillStyle = bg || '#14532d';
  if (x.roundRect) { x.beginPath(); x.roundRect(8, 8, 1008, 284, 40); x.fill(); } else x.fillRect(0, 0, 1024, 300);
  x.strokeStyle = '#ffffff';
  x.lineWidth = 10;
  if (x.roundRect) { x.beginPath(); x.roundRect(14, 14, 996, 272, 36); x.stroke(); }
  x.fillStyle = col || '#fef08a';
  x.font = 'bold 120px sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 512, 120);
  x.fillStyle = '#ffffff';
  x.font = 'bold 60px sans-serif';
  x.fillText(sub || '', 512, 230);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 300 / 1024), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, side: THREE.DoubleSide }));
  return m;
}

/* =====================================================================
   7. 기지 (던지는 곳 · 상점 · 철봉 · 동물 우리)
   ===================================================================== */
const HUB = new THREE.Group();
scene.add(HUB);
// 기지 땅
{
  const g = mesh(new THREE.PlaneGeometry(120, 100), mat('#6fbf4a'), 1, 1, 1, 0, .02, 42, HUB);
  g.rotation.x = -Math.PI / 2;
  // 길
  const p = mesh(new THREE.PlaneGeometry(10, 80), mat('#e7d8b8'), 1, 1, 1, 0, .04, 44, HUB);
  p.rotation.x = -Math.PI / 2;
  // 울타리
  for (let i = -55; i <= 55; i += 5) {
    mesh(BOX, mat('#a16207'), .4, 1.6, .4, i, .8, 91, HUB);
  }
  mesh(BOX, mat('#ca8a04'), 112, .25, .25, 0, 1.3, 91, HUB);
  for (const sx of [-1, 1]) {
    for (let z = -5; z <= 90; z += 5) mesh(BOX, mat('#a16207'), .4, 1.6, .4, sx * 57, .8, z, HUB);
    mesh(BOX, mat('#ca8a04'), .25, .25, 96, sx * 57, 1.3, 43, HUB);
  }
}
// 던지는 무대
const STAGE = { x: 0, z: 4 };
{
  mesh(CYL, mat('#a16207'), 9, 1.2, 9, 0, .6, STAGE.z, HUB);
  mesh(CYL, mat('#fbbf24'), 8.2, .1, 8.2, 0, 1.22, STAGE.z, HUB);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    mesh(BOX, mat(i % 2 ? '#ef4444' : '#f8fafc'), 1.2, .12, .5, Math.cos(a) * 3.6, 1.25, STAGE.z + Math.sin(a) * 3.6, HUB).rotation.y = -a;
  }
  // 아치
  for (const sx of [-1, 1]) {
    mesh(BOX, mat('#7c2d12'), .8, 9, .8, sx * 6, 4.5, -1, HUB);
  }
  mesh(BOX, mat('#7c2d12'), 13, 1, 1, 0, 9, -1, HUB);
  const sg = bigSign('🥕 먹이 던지기', '멀리 던질수록 희귀한 동물!', '#fef08a', '#9a3412');
  sg.scale.set(11, 11, 11);
  sg.position.set(0, 11.2, -1);
  HUB.add(sg);
}
// 장소들 (가까이 가면 버튼이 떠요)
const SPOTS = {
  shop:  { x: -16, z: 14, r: 6, n: '🏪 먹이 상점' },
  sell:  { x: 16, z: 6, r: 5, n: '💵 동물 팔기' },
  bars:  { x: -32, z: 34, r: 9, n: '💪 철봉 훈련장' },
  egg:   { x: -16, z: 46, r: 6, n: '🥚 알 상점' },
  dex:   { x: -40, z: 62, r: 6, n: '📖 동물 도감' },
  reb:   { x: 0, z: 84, r: 6, n: '🌀 환생 제단' },
  base:  { x: 27, z: 44, r: 20, n: '🏡 동물 우리' },
  carn:  { x: -12, z: -6, r: 5, n: '🎯 과녁 맞히기' }
};
function stall(x, z, col, roof, txt, rot) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rot || 0;
  HUB.add(g);
  mesh(BOX, mat(col), 7, 1.6, 3, 0, .8, 0, g);
  mesh(BOX, mat('#f8fafc'), 7.2, .2, 3.2, 0, 1.7, 0, g);
  for (const sx of [-1, 1]) mesh(BOX, mat('#7c2d12'), .3, 4.4, .3, sx * 3.4, 2.2, -1.4, g);
  for (let i = 0; i < 7; i++) mesh(BOX, mat(i % 2 ? roof : '#f8fafc'), 1, .3, 4, -3 + i, 4.5, -.6, g).rotation.x = -.25;
  const l = label(txt, '#fef08a', 6);
  l.position.set(0, 6, 0);
  g.add(l);
  return g;
}
const shopStall = stall(SPOTS.shop.x, SPOTS.shop.z, '#f97316', '#ef4444', '🏪 먹이 상점', Math.PI / 2);
// 상점 위 먹이 모형
for (let i = 0; i < 5; i++) mesh(SPH, mat(['#f97316', '#ef4444', '#facc15', '#a16207', '#22c55e'][i]), .7, .7, .7, 0, 2.1, -2 + i, shopStall).position.x = 0;
const sellStall = stall(SPOTS.sell.x, SPOTS.sell.z, '#ef4444', '#ef4444', '💵 동물 팔기', -Math.PI / 2);
const eggStall = stall(SPOTS.egg.x, SPOTS.egg.z, '#a855f7', '#f0abfc', '🥚 알 상점', Math.PI / 2);
for (let i = 0; i < 3; i++) mesh(SPH, mat(['#fef3c7', '#bfdbfe', '#fbcfe8'][i]), .9, 1.2, .9, 0, 2.2, -1.6 + i * 1.6, eggStall);
// 도감 게시판
{
  const g = new THREE.Group();
  g.position.set(SPOTS.dex.x, 0, SPOTS.dex.z);
  g.rotation.y = Math.PI / 2;
  HUB.add(g);
  for (const sx of [-1, 1]) mesh(BOX, mat('#7c2d12'), .4, 6, .4, sx * 4, 3, 0, g);
  mesh(BOX, mat('#a16207'), 9, 4.5, .4, 0, 4, 0, g);
  const s = bigSign('📖 도감', '지역을 모두 모으면 수입 +5%', '#fef08a', '#78350f');
  s.scale.set(8.4, 8.4, 8.4);
  s.position.set(0, 4, .25);
  g.add(s);
}
// 환생 제단
const rebAltar = new THREE.Group();
{
  rebAltar.position.set(SPOTS.reb.x, 0, SPOTS.reb.z);
  HUB.add(rebAltar);
  mesh(CYL, mat('#6d28d9'), 7, 1, 7, 0, .5, 0, rebAltar);
  mesh(CYL, mat('#a78bfa'), 5, .6, 5, 0, 1.3, 0, rebAltar);
  const gem = mesh(OCT, basic(0xe9d5ff), 2.4, 3.4, 2.4, 0, 4.5, 0, rebAltar);
  rebAltar.userData.gem = gem;
  const l = label('🌀 환생 제단', '#e9d5ff', 6, 'rgba(76,29,149,.85)');
  l.position.set(0, 8, 0);
  rebAltar.add(l);
}
// 철봉 훈련장
const barSpots = [];
const barGroup = new THREE.Group();
HUB.add(barGroup);
function buildBars() {
  while (barGroup.children.length) dropObj(barGroup.children[0]);
  barSpots.length = 0;
  const shown = 6;
  const start = Math.max(0, Math.min(S.bars - 1, BARS.length - 1) - shown + 1);
  for (let i = 0; i < shown; i++) {
    const id = start + i;
    if (id >= BARS.length) break;
    const x = SPOTS.bars.x - 8 + (i % 3) * 8, z = SPOTS.bars.z - 5 + Math.floor(i / 3) * 10;
    const own = id < S.bars;
    const col = own ? BARCOL[id % BARCOL.length] : '#4b5563';
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    barGroup.add(g);
    for (const sx of [-1, 1]) mesh(CYL, mat(col), .35, 6, .35, sx * 2.2, 3, 0, g);
    mesh(CYL, mat(own ? '#e5e7eb' : '#6b7280'), .2, 4.8, .2, 0, 5.6, 0, g).rotation.z = Math.PI / 2;
    mesh(BOX, mat('#374151'), 5.5, .3, 1.6, 0, .15, 0, g);
    const l = label((own ? '' : '🔒 ') + BARS[id].n + ' · ' + fmtN(BARS[id].xp) + 'XP', own ? '#fef08a' : '#cbd5e1', 5);
    l.position.set(0, 7.4, 0);
    g.add(l);
    barSpots.push({ id, x, z, g, own });
  }
}
// 동물 우리 (칸)
const PADS = [];
const PAD_COLS = 5;
function padPos(i) {
  const col = i % PAD_COLS, row = Math.floor(i / PAD_COLS);
  return { x: 15 + col * 6.4, z: 13 + row * 7.6 };
}
const padGroup = new THREE.Group();
HUB.add(padGroup);
function buildPads() {
  while (padGroup.children.length) dropObj(padGroup.children[0]);
  PADS.length = 0;
  const cap = slotCap();
  const show = Math.min(50, Math.max(cap + 2, 10));
  for (let i = 0; i < show; i++) {
    const p = padPos(i);
    const open = i < cap;
    const g = new THREE.Group();
    g.position.set(p.x, 0, p.z);
    padGroup.add(g);
    mesh(BOX, mat(open ? '#86efac' : '#57534e'), 5.6, .3, 6.6, 0, .15, 0, g);
    mesh(BOX, mat(open ? '#4ade80' : '#44403c'), 5, .32, 6, 0, .17, 0, g);
    if (!open) {
      const l = label('🔒 ' + (i + 1), '#e7e5e4', 2.4, 'rgba(41,37,36,.85)');
      l.position.set(0, 1.4, 0);
      g.add(l);
    }
    PADS.push({ i, x: p.x, z: p.z, g, open });
  }
}
// 장식 나무 · 꽃
{
  for (let i = 0; i < 24; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * rnd(53.5, 55.5), z = rnd(0, 88);
    mesh(CYL, mat('#7c4a24'), .6, 3, .6, x, 1.5, z, HUB);
    mesh(SPH_LO, mat(pick(['#22c55e', '#16a34a', '#4ade80'])), 4, 4, 4, x, 4.4, z, HUB);
  }
  for (let i = 0; i < 80; i++) mesh(SPH_LO, mat(pick(['#f472b6', '#facc15', '#f8fafc', '#a78bfa'])), .4, .4, .4, rnd(-50, -10), .2, rnd(5, 88), HUB);
}

/* =====================================================================
   8. 던지기 길 (지역 17곳)
   ===================================================================== */
const LANE_W = 26;
const areaGroups = [];
const wild = [];        // 지역마다 서성이는 동물 (먹이를 먹으러 와요)
const decoAnim = [];    // 움직이는 장식
// 지역 장식 만들기
const DECO = {
  forest(g, x, z) {
    if (Math.random() < .6) { mesh(CYL_LO, mat('#7c4a24'), .7, 4, .7, x, 2, z, g); mesh(CON6, mat(pick(['#166534', '#15803d', '#14532d'])), 5, 9, 5, x, 7.5, z, g); }
    else if (Math.random() < .5) { mesh(CYL_LO, mat('#7c4a24'), .6, 3, .6, x, 1.5, z, g); mesh(SPH_LO, mat(pick(['#22c55e', '#4ade80'])), 5, 4.4, 5, x, 4.6, z, g); }
    else { mesh(CYL_LO, mat('#f5f5f4'), .3, .8, .3, x, .4, z, g); mesh(SPH_LO, mat('#ef4444'), 1.4, .7, 1.4, x, 1, z, g); }
  },
  savanna(g, x, z) {
    if (Math.random() < .45) {
      mesh(CYL_LO, mat('#78350f'), .6, 6, .6, x, 3, z, g).rotation.z = rnd(-.15, .15);
      mesh(CYL_LO, mat('#65a30d'), 9, 1.2, 9, x, 6.4, z, g);
    } else if (Math.random() < .6) {
      for (let i = 0; i < 4; i++) mesh(CON4, mat('#d9b44a'), .5, 2.4, .5, x + rnd(-1, 1), 1.2, z + rnd(-1, 1), g);
    } else mesh(DOD, mat('#a8a29e'), rnd(1.5, 3), rnd(1, 2), rnd(1.5, 3), x, .6, z, g);
  },
  desert(g, x, z) {
    const r = Math.random();
    if (r < .45) {
      mesh(CYL_LO, mat('#16a34a'), 1, 5, 1, x, 2.5, z, g);
      mesh(CYL_LO, mat('#16a34a'), .7, 2.4, .7, x + 1.1, 3, z, g);
      mesh(CYL_LO, mat('#16a34a'), .7, 1.2, .7, x + .6, 2.1, z, g).rotation.z = Math.PI / 2;
      mesh(CYL_LO, mat('#16a34a'), .6, 2, .6, x - 1, 3.6, z, g);
    } else if (r < .8) mesh(SPH_LO, mat('#e2b863'), rnd(8, 16), rnd(2, 4), rnd(8, 16), x, 0, z, g);
    else { mesh(SPH_LO, mat('#f5f5f4'), 1.4, 1.2, 1.6, x, .6, z, g); mesh(BOX, mat('#111'), .3, .3, .1, x - .3, .8, z - .8, g); mesh(BOX, mat('#111'), .3, .3, .1, x + .3, .8, z - .8, g); }
  },
  jungle(g, x, z) {
    if (Math.random() < .55) {
      const h = rnd(7, 11);
      mesh(CYL_LO, mat('#92400e'), .6, h, .6, x, h / 2, z, g).rotation.z = rnd(-.2, .2);
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; const l = mesh(BOX, mat('#15803d'), .4, .15, 5, x + Math.cos(a) * 2, h, z + Math.sin(a) * 2, g); l.rotation.y = -a + Math.PI / 2; l.rotation.x = .35; }
    } else mesh(SPH_LO, mat(pick(['#166534', '#14532d', '#15803d'])), rnd(3, 6), rnd(2, 4), rnd(3, 6), x, 1.2, z, g);
  },
  ocean(g, x, z) {
    if (Math.random() < .3) {
      mesh(CYL_LO, mat('#fde68a'), 6, .6, 6, x, -.1, z, g);
      mesh(CYL_LO, mat('#92400e'), .4, 6, .4, x, 3, z, g).rotation.z = .2;
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; const l = mesh(BOX, mat('#16a34a'), .4, .1, 3.4, x + .6 + Math.cos(a) * 1.4, 6, z + Math.sin(a) * 1.4, g); l.rotation.y = -a + Math.PI / 2; l.rotation.x = .4; }
    } else if (Math.random() < .5) {
      const b = mesh(CYL_LO, mat(pick(['#ef4444', '#f8fafc'])), .9, 1.6, .9, x, .3, z, g);
      decoAnim.push({ m: b, k: 'bob', y: .3, p: Math.random() * 6 });
    } else mesh(DOD, mat('#64748b'), rnd(1.5, 3), rnd(1, 2), rnd(1.5, 3), x, 0, z, g);
  },
  mountain(g, x, z) {
    if (Math.abs(x) > 40 && Math.random() < .5) {
      const s = rnd(25, 45);
      mesh(CON6, mat('#78716c'), s, s * 1.1, s, x * 1.4, s * .5, z, g);
      mesh(CON6, mat('#f8fafc'), s * .3, s * .33, s * .3, x * 1.4, s * .93, z, g);
    } else if (Math.random() < .5) { mesh(CYL_LO, mat('#57534e'), .6, 3, .6, x, 1.5, z, g); mesh(CON6, mat('#14532d'), 4, 8, 4, x, 6.5, z, g); }
    else mesh(DOD, mat('#9ca3af'), rnd(1.5, 3.5), rnd(1, 2.5), rnd(1.5, 3.5), x, .7, z, g);
  },
  taiga(g, x, z) {
    if (Math.random() < .7) {
      mesh(CYL_LO, mat('#57534e'), .6, 3, .6, x, 1.5, z, g);
      mesh(CON6, mat('#14532d'), 5, 8, 5, x, 6.5, z, g);
      mesh(CON6, mat('#f8fafc'), 3, 3, 3, x, 9.6, z, g);
    } else { const l = mesh(CYL_LO, mat('#7c4a24'), .8, 5, .8, x, .4, z, g); l.rotation.z = Math.PI / 2; l.rotation.y = rnd(0, 3); }
  },
  winter(g, x, z) {
    const r = Math.random();
    if (r < .3) {
      mesh(SPH_LO, mat('#ffffff'), 2.6, 2.4, 2.6, x, 1.2, z, g);
      mesh(SPH_LO, mat('#ffffff'), 1.9, 1.8, 1.9, x, 3.1, z, g);
      mesh(SPH_LO, mat('#ffffff'), 1.3, 1.3, 1.3, x, 4.5, z, g);
      mesh(CON, mat('#f97316'), .2, .7, .2, x, 4.5, z - .8, g).rotation.x = -Math.PI / 2;
    } else if (r < .55) mesh(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e0f2fe'), 4, 3, 4, x, 0, z, g);
    else if (r < .8) { const c = mesh(OCT, mat('#7dd3fc', { emissive: 0x0c4a6e }), 1.2, 3.4, 1.2, x, 1.7, z, g); c.rotation.z = rnd(-.3, .3); }
    else { mesh(CYL_LO, mat('#57534e'), .5, 3, .5, x, 1.5, z, g); mesh(CON6, mat('#f1f5f9'), 4.4, 7, 4.4, x, 6, z, g); }
  },
  prehistoric(g, x, z) {
    const r = Math.random();
    if (r < .35) for (let i = 0; i < 5; i++) { const f = mesh(CON4, mat('#4d7c0f'), .6, 4, 2, x, 1.8, z, g); f.rotation.y = i / 5 * 6.28; f.rotation.z = .5; }
    else if (r < .55 && Math.abs(x) > 40) {
      mesh(CON6, mat('#57534e'), 30, 26, 30, x * 1.3, 13, z, g);
      const lv = mesh(CYL_LO, basic(0xff5a1a), 6, 1, 6, x * 1.3, 25.6, z, g);
      decoAnim.push({ m: lv, k: 'glow' });
    } else if (r < .75) { mesh(CYL_LO, mat('#f5f5f4'), .7, 3, .7, x, 1.5, z, g); mesh(SPH_LO, mat('#d946ef'), 5, 2, 5, x, 3.4, z, g); }
    else mesh(SPH_LO, mat('#fef3c7'), 1.6, 2.2, 1.6, x, 1.1, z, g);
  },
  deep(g, x, z) {
    const r = Math.random();
    if (r < .4) { for (let i = 0; i < 3; i++) { const k = mesh(BOX, mat('#15803d'), .3, rnd(5, 10), .3, x + i * .6, 3, z, g); decoAnim.push({ m: k, k: 'sway', p: Math.random() * 6 }); } }
    else if (r < .75) mesh(DOD, mat(pick(['#f472b6', '#fb923c', '#a78bfa'])), rnd(1.2, 2.4), rnd(1.2, 2.4), rnd(1.2, 2.4), x, .8, z, g);
    else { const b = mesh(SPH_LO, basic(0xbae6fd, { transparent: true, opacity: .5 }), .6, .6, .6, x, rnd(2, 10), z, g); decoAnim.push({ m: b, k: 'bubble', y0: 1, p: Math.random() * 10 }); }
  },
  hell(g, x, z) {
    const r = Math.random();
    if (r < .35) { const p = mesh(CYL_LO, basic(0xff5a1a), rnd(4, 8), .2, rnd(4, 8), x, .05, z, g); decoAnim.push({ m: p, k: 'glow' }); }
    else if (r < .7) { const s = mesh(CON4, mat('#1c1917'), rnd(1, 2), rnd(4, 9), rnd(1, 2), x, 2.5, z, g); s.rotation.z = rnd(-.3, .3); }
    else { const f = mesh(CON, basic(0xff8a1a, { transparent: true, opacity: .85 }), 1.2, 2.6, 1.2, x, 1.3, z, g); decoAnim.push({ m: f, k: 'flame', p: Math.random() * 6 }); }
  },
  ruins(g, x, z) {
    const r = Math.random();
    if (r < .45) { const h = rnd(2, 8); mesh(CYL_LO, mat('#e7d8b8'), 1.6, h, 1.6, x, h / 2, z, g); }
    else if (r < .65 && Math.abs(x) > 40) mesh(CON4, mat('#d6b98c'), 30, 22, 30, x * 1.3, 11, z, g).rotation.y = Math.PI / 4;
    else mesh(BOX, mat('#c8b78a'), rnd(2, 4), rnd(1, 2), rnd(2, 4), x, .6, z, g).rotation.y = rnd(0, 3);
  },
  paradise(g, x, z) {
    const r = Math.random();
    if (r < .35) mesh(SPH_LO, mat('#ffffff'), rnd(4, 8), rnd(2, 3), rnd(4, 8), x, rnd(1, 6), z, g);
    else if (r < .6) { const c = mesh(OCT, mat(pick(['#f0abfc', '#a5f3fc', '#fde68a']), { emissive: 0x4a044e }), 1, 2.6, 1, x, 1.6, z, g); decoAnim.push({ m: c, k: 'spin' }); }
    else { mesh(CYL_LO, mat('#a7f3d0'), .3, 2, .3, x, 1, z, g); mesh(SPH_LO, mat(pick(['#f9a8d4', '#fde047', '#c4b5fd'])), 1.6, 1.6, 1.6, x, 2.4, z, g); }
  },
  shadow(g, x, z) {
    const r = Math.random();
    if (r < .4) { mesh(CYL_LO, mat('#0a0a0a'), .5, 6, .5, x, 3, z, g); for (let i = 0; i < 3; i++) { const b = mesh(CYL_LO, mat('#0a0a0a'), .2, 3, .2, x, 5, z, g); b.rotation.z = rnd(-1, 1); b.rotation.y = i * 2; } }
    else if (r < .7) { const c = mesh(OCT, mat('#7c3aed', { emissive: 0x3b0764 }), 1.2, 3.2, 1.2, x, 1.6, z, g); c.rotation.z = rnd(-.3, .3); }
    else { const o = mesh(SPH_LO, basic(0xc084fc), .6, .6, .6, x, rnd(2, 6), z, g); decoAnim.push({ m: o, k: 'bob', y: o.position.y, p: Math.random() * 6 }); }
  },
  harvest(g, x, z) {
    const r = Math.random();
    if (r < .35) { mesh(SPH_LO, mat('#f97316'), 2, 1.5, 2, x, .7, z, g); mesh(CYL_LO, mat('#166534'), .2, .5, .2, x, 1.6, z, g); }
    else if (r < .6) mesh(CYL_LO, mat('#eab308'), 2, 1.6, 2, x, .8, z, g).rotation.z = Math.PI / 2;
    else if (r < .85) for (let i = 0; i < 3; i++) { mesh(CYL_LO, mat('#84cc16'), .15, 4, .15, x + i * .5, 2, z, g); mesh(CYL_LO, mat('#facc15'), .35, .9, .35, x + i * .5, 3, z, g); }
    else { mesh(BOX, mat('#a16207'), .2, 4, .2, x, 2, z, g); mesh(BOX, mat('#a16207'), 3, .2, .2, x, 3, z, g); mesh(SPH_LO, mat('#f97316'), 1, 1, 1, x, 4.2, z, g); mesh(CON, mat('#1c1917'), 1.4, 1, 1.4, x, 5, z, g); }
  },
  phantom(g, x, z) {
    const r = Math.random();
    if (r < .25 && Math.abs(x) > 30) {
      const s = new THREE.Group();
      s.position.set(x, 0, z);
      s.rotation.y = rnd(0, 6);
      s.rotation.z = .25;
      g.add(s);
      mesh(BOX, mat('#3f2a14'), 4, 3, 14, 0, 1, 0, s);
      mesh(CYL_LO, mat('#3f2a14'), .4, 10, .4, 0, 6, 0, s);
      mesh(BOX, mat('#ccfbf1', { transparent: true, opacity: .5 }), .1, 5, 5, .3, 7, 0, s);
    } else if (r < .6) { const l = mesh(SPH_LO, basic(0x5eead4), .7, .7, .7, x, rnd(1.5, 5), z, g); decoAnim.push({ m: l, k: 'bob', y: l.position.y, p: Math.random() * 6 }); }
    else mesh(CYL_LO, mat('#57534e'), 1.2, 1.6, 1.2, x, .8, z, g);
  },
  nuclear(g, x, z) {
    const r = Math.random();
    if (r < .4) { mesh(CYL_LO, mat('#facc15'), 1.4, 2, 1.4, x, 1, z, g); mesh(CYL_LO, mat('#1c1917'), 1.42, .4, 1.42, x, 1.2, z, g); }
    else if (r < .7) { const p = mesh(CYL_LO, basic(0x84cc16), rnd(3, 7), .2, rnd(3, 7), x, .05, z, g); decoAnim.push({ m: p, k: 'glow' }); }
    else { const h = rnd(6, 14); mesh(BOX, mat('#57534e'), 3, h, 3, x, h / 2, z, g).rotation.z = rnd(-.15, .15); }
  }
};
function buildArea(a) {
  const ar = AREAS[a], z0 = -ar.start, z1 = -areaEnd(a), len = z0 - z1, zc = (z0 + z1) / 2;
  const g = new THREE.Group();
  scene.add(g);
  const water = ar.deco === 'ocean' || ar.deco === 'deep';
  // 바닥
  const side = mesh(new THREE.PlaneGeometry(700, len), mat(water ? ar.ground2 : ar.ground2), 1, 1, 1, 0, water ? -.6 : -.02, zc, g);
  side.rotation.x = -Math.PI / 2;
  if (water) {
    side.material = mat(ar.ground2, { transparent: true, opacity: .9 });
    decoAnim.push({ m: side, k: 'wave' });
    const floor = mesh(new THREE.PlaneGeometry(700, len), mat(ar.deco === 'deep' ? '#0b1a2e' : '#d6c08a'), 1, 1, 1, 0, -4, zc, g);
    floor.rotation.x = -Math.PI / 2;
    // 나무 다리 (길)
    for (let z = z0; z > z1; z -= 3) mesh(BOX, mat(z % 6 ? '#a16207' : '#92400e'), LANE_W, .4, 2.6, 0, -.2, z - 1.5, g);
    for (let z = z0; z > z1; z -= 14) for (const sx of [-1, 1]) mesh(CYL_LO, mat('#78350f'), .6, 4, .6, sx * LANE_W / 2, -1.5, z, g);
  } else {
    const lane = mesh(new THREE.PlaneGeometry(LANE_W, len), mat(ar.ground), 1, 1, 1, 0, .01, zc, g);
    lane.rotation.x = -Math.PI / 2;
    for (const sx of [-1, 1]) mesh(BOX, mat('#ffffff', { transparent: true, opacity: .5 }), .4, .05, len, sx * LANE_W / 2, .04, zc, g);
  }
  // 지역 문
  const gate = new THREE.Group();
  gate.position.set(0, 0, z0 - 2);
  g.add(gate);
  for (const sx of [-1, 1]) mesh(BOX, mat('#78350f'), 1.4, 12, 1.4, sx * (LANE_W / 2 + 2), 6, 0, gate);
  const sg = bigSign(ar.em + ' ' + ar.n, fmtInt(ar.start) + ' 스터드', '#fef08a', '#14532d');
  sg.scale.set(LANE_W + 5, LANE_W + 5, LANE_W + 5);
  sg.position.set(0, 13, 0);
  gate.add(sg);
  // 거리 표지판
  const step = len > 600 ? 100 : 50;
  for (let d = Math.ceil(ar.start / step) * step; d < areaEnd(a); d += step) {
    if (d - ar.start < 20) continue;
    const l = label(fmtInt(d) + ' 스터드', '#ffffff', 5, 'rgba(0,0,0,.55)');
    l.position.set(LANE_W / 2 + 3, 3.2, -d);
    g.add(l);
    mesh(BOX, mat('#f8fafc'), .3, 2.4, .3, LANE_W / 2 + 3, 1.2, -d, g);
  }
  // 장식
  const n = Math.min(90, Math.max(30, Math.floor(len / 6)));
  for (let i = 0; i < n; i++) {
    const sx = Math.random() < .5 ? -1 : 1;
    const x = sx * rnd(LANE_W / 2 + 5, 95), z = z0 - Math.random() * len;
    DECO[ar.deco](g, x, z);
  }
  areaGroups.push({ a, g, z0, z1 });
  return g;
}
function buildLane() {
  for (let a = 0; a < NA; a++) buildArea(a);
  // 끝
  const wall = bigSign('🏁 세상의 끝', fmtInt(LANE_END) + ' 스터드', '#fef08a', '#1c1917');
  wall.scale.set(60, 60, 60);
  wall.position.set(0, 20, -LANE_END);
  scene.add(wall);
  spawnWild();
}
// 지역마다 서성이는 동물 (구경용)
function spawnWild() {
  for (let a = 0; a < NA; a++) {
    const ar = AREAS[a];
    for (let i = 0; i < 5; i++) {
      const r = i === 4 ? ri(5, 8) : ri(1, 4);
      const def = ANIMALS[a][r - 1];
      const m = buildAnimal(def, { scale: 1 });
      const d = ar.start + rnd(.1, .95) * (areaEnd(a) - ar.start);
      const x = (Math.random() < .5 ? -1 : 1) * rnd(LANE_W / 2 + 4, 30);
      m.position.set(x, groundY(a), -d);
      scene.add(m);
      wild.push({ m, a, r, x, z: -d, hx: x, hz: -d, face: rnd(0, 6), t: rnd(0, 5), wt: 0 });
    }
  }
}
function groundY(a) { const dc = AREAS[a].deco; return dc === 'ocean' || dc === 'deep' ? 0 : 0; }
function updateLaneVis(camZ) {
  for (const ag of areaGroups) ag.g.visible = camZ < ag.z0 + 420 && camZ > ag.z1 - 420;
  for (const w of wild) w.m.visible = Math.abs(w.z - camZ) < 420;
}
function updateDecoAnim(t) {
  for (const d of decoAnim) {
    if (!d.m.parent || !d.m.parent.visible) continue;
    if (d.k === 'bob') d.m.position.y = d.y + Math.sin(t * 2 + d.p) * .4;
    else if (d.k === 'sway') d.m.rotation.z = Math.sin(t * 1.4 + d.p) * .25;
    else if (d.k === 'spin') d.m.rotation.y = t;
    else if (d.k === 'flame') d.m.scale.y = 2.6 + Math.sin(t * 12 + d.p) * .5;
    else if (d.k === 'bubble') d.m.position.y = (d.y0 + ((t + d.p) * 2) % 12);
    else if (d.k === 'wave') d.m.position.y = -.6 + Math.sin(t * .9) * .12;
  }
}
function updateWild(dt, t) {
  for (const w of wild) {
    if (!w.m.visible || w.busy) continue;
    w.wt -= dt;
    if (w.wt <= 0) { w.wt = rnd(2, 6); w.tx = w.hx + rnd(-6, 6); w.tz = w.hz + rnd(-8, 8); w.go = Math.random() < .55; }
    const u = w.m.userData;
    if (w.go) {
      const dx = w.tx - w.x, dz = w.tz - w.z, d = Math.hypot(dx, dz);
      if (d > .5) {
        const a = Math.atan2(dx, dz);
        w.face += angDiff(w.face, a) * Math.min(1, dt * 5);
        w.x += Math.sin(w.face) * 2.4 * dt;
        w.z += Math.cos(w.face) * 2.4 * dt;
        animWalk(u, t * 9, 1);
      } else { w.go = false; animWalk(u, 0, 0); }
    } else animIdle(u, t + w.hx);
    w.m.position.x = w.x;
    w.m.position.z = w.z;
    w.m.rotation.y = w.face + Math.PI;
  }
}

/* =====================================================================
   9. 동물 모델 (모양 11가지 + 크기 + 변이)
   ===================================================================== */
const ANIMAL_SCALE = 1.5;
const rainbowMats = new Set();
const blackM = new THREE.MeshLambertMaterial({ color: 0x111111 });
const whiteM = new THREE.MeshLambertMaterial({ color: 0xffffff });
function mutMaterialFactory(def, mu, glowAll) {
  const mid = MUTS[mu || 0].id;
  const tmpC = new THREE.Color();
  return function M(c, opts) {
    const o = Object.assign({ color: c }, opts || {});
    if (!mid && !glowAll && !o.emissive) return mat(c);
    const m = new THREE.MeshLambertMaterial(o);
    if (glowAll && !mid) { m.emissive = new THREE.Color(def.c2); m.emissiveIntensity = .35; }
    if (mid === 'gold') { m.color.lerp(tmpC.set('#facc15'), .75); m.emissive = new THREE.Color(0x7a5a00); m.emissiveIntensity = .55; }
    else if (mid === 'diamond') { m.color.lerp(tmpC.set('#a5f3fc'), .65); m.emissive = new THREE.Color(0x0e7490); m.emissiveIntensity = .5; }
    else if (mid === 'neon') { m.emissive = new THREE.Color(def.c2); m.emissiveIntensity = .9; }
    else if (mid === 'rainbow') { m.color.set('#ffffff'); m.emissive = new THREE.Color(0xff0000); m.emissiveIntensity = .6; rainbowMats.add(m); }
    else if (mid === 'cosmic') { m.color.lerp(tmpC.set('#312e81'), .7); m.emissive = new THREE.Color(0x7c3aed); m.emissiveIntensity = .7; }
    return m;
  };
}
function buildAnimal(def, opt) {
  opt = opt || {};
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  const u = { legs: [], wings: [], tails: [], body, heads: [], t: def.t, fins: [], tent: [] };
  const M = mutMaterialFactory(def, opt.mu, def.glow);
  const add = (geo, c, sx, sy, sz, x, y, z, parent) => mesh(geo, typeof c === 'string' ? M(c) : c, sx, sy, sz, x, y, z, parent || body);
  const eyeM = def.eyes ? basic(def.eyes) : blackM;
  const eyes = (head, y, z, w) => {
    add(BOX, eyeM, .09, .1, .04, -(w || .15), y, z, head);
    add(BOX, eyeM, .09, .1, .04, (w || .15), y, z, head);
  };
  const T = def.t;
  if (T === 'quad') buildQuad(def, u, add, eyes, M);
  else if (T === 'bird') buildBird(def, u, add, eyes, M);
  else if (T === 'fish') buildFish(def, u, add, eyes, M);
  else if (T === 'octo') buildOcto(def, u, add, eyes, M);
  else if (T === 'serpent') buildSerpent(def, u, add, eyes, M);
  else if (T === 'biped') buildBiped(def, u, add, eyes, M);
  else if (T === 'insect') buildInsect(def, u, add, eyes, M);
  else if (T === 'blob') buildBlob(def, u, add, eyes, M);
  else if (T === 'crab') buildCrab(def, u, add, eyes, M);
  else if (T === 'hop') buildHop(def, u, add, eyes, M);
  else if (T === 'dino') buildDino(def, u, add, eyes, M);
  // 공통 장식
  if (def.halo && u.head) { const h = add(TOR, basic(0xfde047), .5, .5, .5, 0, .55, 0, u.head); h.rotation.x = Math.PI / 2; }
  if (def.crown && u.head) { add(CYL, '#facc15', .45, .14, .45, 0, .35, 0, u.head); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; add(CON, '#facc15', .08, .2, .08, Math.cos(a) * .2, .5, Math.sin(a) * .2, u.head); } }
  if (def.hat && u.head) {
    if (def.hat === 2) { add(BOX, '#111827', .9, .12, .5, 0, .35, 0, u.head); add(CON4, '#111827', .6, .4, .4, 0, .55, 0, u.head); add(BOX, '#f8fafc', .15, .15, .02, 0, .5, -.21, u.head); }
    else { add(CYL, '#1e1b4b', .9, .06, .9, 0, .3, 0, u.head); add(CON, '#1e1b4b', .5, .8, .5, 0, .7, 0, u.head); }
  }
  if (def.fire && u.head) {
    for (let i = 0; i < 3; i++) { const f = add(CON, basic(i % 2 ? 0xfde047 : 0xff6a00, { transparent: true, opacity: .85 }), .25, .6, .25, (i - 1) * .18, .45, .1, u.head); u.fins.push(f); }
  }
  if (def.ghost) body.traverse(o => { if (o.material && o.material.color) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .6; } });
  const sc = (def.s || 1) * ANIMAL_SCALE * (opt.scale || 1) * (opt.size !== undefined ? SIZES[opt.size].s : 1);
  g.scale.setScalar(sc);
  u.scale = sc;
  u.mu = opt.mu || 0;
  g.userData = u;
  return g;
}
const LEGLEN = { short: .32, normal: .55, long: .85 };
function buildQuad(d, u, add, eyes, M) {
  const L = LEGLEN[d.legs || 'normal'];
  const bw = .72, bh = .62, bl = 1.25;
  const by = L + bh / 2;
  if (d.shell === 1) { add(SPH, d.c2, bw * 1.25, bh * 1.3, bl * 1.1, 0, by + .05, 0); for (let i = 0; i < 4; i++) add(BOX, d.c, bw * 1.1, .05, .08, 0, by + .2, -.4 + i * .27); }
  else if (d.shell === 2) { add(SPH, d.c2, bw * 1.6, bh * 1.1, bl * 1.15, 0, by + .05, 0); add(SPH, d.c, bw * 1.3, bh * .5, bl * .95, 0, by + .3, 0); }
  else add(BOX, d.c, bw, bh, bl, 0, by, 0);
  if (d.fluffy) for (let i = 0; i < 6; i++) add(SPH, d.c, .55, .5, .55, (i % 2 ? .18 : -.18), by + .28, -.45 + Math.floor(i / 2) * .45);
  if (d.hump) for (let i = 0; i < d.hump; i++) add(SPH, d.c, .55, .6, .5, 0, by + .35, -.2 + i * .45);
  if (d.spikes) for (let i = 0; i < 5; i++) add(CON, d.c2, .16, .32, .16, 0, by + bh / 2 + .14, -.5 + i * .25);
  if (d.pat === 'stripes') for (let i = 0; i < 4; i++) add(BOX, d.pc || d.c2, bw + .02, bh + .02, .1, 0, by, -.45 + i * .3);
  if (d.pat === 'spots') for (let i = 0; i < 7; i++) add(BOX, d.pc || d.c2, .18, .04, .18, rnd(-.25, .25), by + bh / 2 + .01, rnd(-.5, .5));
  let hy = by + .3, hz = -bl / 2 - .15;
  if (d.neck) {
    const nk = add(BOX, d.c, .3, 1.5, .3, 0, by + .75, -bl / 2 + .1);
    nk.rotation.x = .25;
    hy = by + 1.5;
    hz = -bl / 2 - .2;
  }
  if (d.mane === 1) add(BOX, d.c2, .16, .28, d.neck ? .3 : .8, 0, by + bh / 2 + .1, -.25);
  const nh = d.heads || 1;
  for (let hi = 0; hi < nh; hi++) {
    const head = new THREE.Group();
    const off = nh > 1 ? (hi - (nh - 1) / 2) * .55 : 0;
    head.position.set(off, hy + (nh > 1 && hi !== (nh - 1) / 2 ? -.05 : 0), hz);
    if (nh > 1) head.rotation.y = -off * .6;
    u.body.add(head);
    u.heads.push(head);
    if (d.pumpkin) { add(SPH, '#f97316', .7, .6, .7, 0, 0, 0, head); add(CYL, '#166534', .1, .2, .1, 0, .35, 0, head); add(BOX, basic(0xfde047), .3, .06, .02, 0, -.1, -.35, head); }
    else add(BOX, d.c, .58, .52, .6, 0, 0, 0, head);
    if (d.mane === 2) add(BOX, d.c2, .95, .85, .35, 0, -.02, .25, head);
    if (d.snout === 1) add(BOX, d.c2, .3, .22, .14, 0, -.08, -.36, head);
    else if (d.snout === 2) add(BOX, d.c, .42, .24, .75, 0, -.12, -.6, head);
    else if (d.beak) { const b = add(CON, '#f59e0b', .22, .4, .22, 0, -.05, -.45, head); b.rotation.x = -Math.PI / 2; }
    else if (!d.trunk && !d.pumpkin) add(BOX, d.c2, .3, .2, .14, 0, -.12, -.33, head);
    if (!d.pumpkin) eyes(head, .08, -.31);
    if (d.trunk) { const tr = add(BOX, d.c, .18, .85, .18, 0, -.4, -.34, head); tr.rotation.x = -.25; }
    if (d.tusk) for (const sx of [-1, 1]) { const t = add(CON, '#f8fafc', .08, d.tusk === 2 ? .5 : .35, .08, sx * .14, -.3, -.3, head); t.rotation.x = d.tusk === 2 ? Math.PI : -2.4; }
    // 귀
    if (d.ears === 'pointy') for (const sx of [-1, 1]) add(CON, d.c, .16, .3, .1, sx * .19, .38, .05, head);
    else if (d.ears === 'big') for (const sx of [-1, 1]) add(CON, d.c, .26, .55, .1, sx * .22, .5, .05, head);
    else if (d.ears === 'long') for (const sx of [-1, 1]) add(BOX, d.c, .12, .6, .08, sx * .14, .55, .08, head);
    else if (d.ears === 'round') for (const sx of [-1, 1]) add(SPH, d.c, .22, .22, .08, sx * .24, .3, .05, head);
    else if (d.ears === 'floppy') for (const sx of [-1, 1]) add(BOX, d.c2 === '#111827' ? d.c : d.c2, .1, .38, .26, sx * .33, .02, .02, head);
    const hc = d.hc || '#facc15';
    if (d.horn === 'one') { const h = add(CON, hc, .12, .5, .12, 0, .45, -.18, head); h.rotation.x = -.35; }
    else if (d.horn === 'twin') for (const sx of [-1, 1]) { const h = add(CON, hc, .1, .35, .1, sx * .16, .38, .08, head); h.rotation.z = -sx * .35; }
    else if (d.horn === 'nose') { const h = add(CON, '#e5e7eb', .14, .4, .14, 0, .12, -.42, head); h.rotation.x = -.6; }
    else if (d.horn === 'antler') for (const sx of [-1, 1]) {
      add(BOX, '#78350f', .06, .5, .06, sx * .2, .5, 0, head).rotation.z = -sx * .4;
      add(BOX, '#78350f', .06, .3, .06, sx * .33, .65, -.05, head).rotation.z = sx * .5;
    }
    if (d.hat && hi === 0) { /* 공통 장식에서 처리 */ }
  }
  u.head = u.heads[Math.floor(nh / 2)];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) u.legs.push(add(LIMB, d.c, .2, L + .02, .22, sx * bw * .32, L, sz * bl * .36));
  // 꼬리
  if (d.tail !== 'none') {
    let t;
    if (d.tail === 'fluffy') t = add(SPH, d.mane ? d.c2 : d.c, .45, .45, .55, 0, by + .15, bl / 2 + .2);
    else if (d.tail === 'short') t = add(BOX, d.c, .16, .16, .22, 0, by + .15, bl / 2 + .1);
    else if (d.tail === 'paddle') { t = add(BOX, d.c2, .4, .08, .6, 0, by - .15, bl / 2 + .3); }
    else if (d.tail === 'nine') {
      for (let i = 0; i < 9; i++) { const a = (i - 4) * .22; const tt = add(SPH, i % 2 ? d.c : d.c2, .22, .22, .9, Math.sin(a) * .6, by + .35, bl / 2 + .35); tt.rotation.y = a; tt.rotation.x = -.6; u.tails.push(tt); }
    } else { t = add(BOX, d.c, .1, .1, d.tail === 'long' ? 1.1 : .7, 0, by + .25, bl / 2 + .35); t.rotation.x = -.6; }
    if (t) u.tails.push(t);
  }
  if (d.wings) for (const sx of [-1, 1]) {
    const w = new THREE.Group();
    w.position.set(sx * bw / 2, by + bh / 2 - .05, -.1);
    u.body.add(w);
    const wc = d.wings === 'bat' ? d.c2 : '#f8fafc';
    add(BOX, wc, 1.2, .06, .7, sx * .6, 0, 0, w);
    add(BOX, wc, .7, .05, .45, sx * 1.35, -.05, .1, w);
    u.wings.push(w);
  }
  if (d.rider) {
    // 머리 없는 기사
    add(BOX, '#1f2937', .45, .7, .3, 0, by + bh / 2 + .4, 0);
    add(SPH, basic(0xff6a00), .45, .4, .45, .45, by + bh / 2 + .5, -.2);
  }
  u.top = by + bh / 2;
}
function buildBird(d, u, add, eyes) {
  const legH = d.longLegs ? 1.1 : .35;
  if (d.penguin) {
    add(SPH, d.c, .8, 1.2, .75, 0, .7, 0);
    add(SPH, d.c2, .6, .95, .4, 0, .65, -.2);
  } else add(SPH, d.c, .85, .95, 1.05, 0, legH + .4, 0);
  const head = new THREE.Group();
  head.position.set(0, d.penguin ? 1.4 : legH + 1, d.penguin ? -.05 : -.32);
  u.body.add(head);
  u.head = head;
  u.heads.push(head);
  add(SPH, d.c, .62, .6, .62, 0, 0, 0, head);
  const bk = add(CON, d.c2, d.bigBeak ? .32 : .2, d.bigBeak ? .8 : .38, d.bigBeak ? .32 : .2, 0, -.05, d.bigBeak ? -.6 : -.42, head);
  bk.rotation.x = -Math.PI / 2;
  if (d.bigBeak) bk.material = mutMaterialFactory(d, 0)('#f97316');
  eyes(head, .07, -.29, .16);
  if (d.crest) for (let i = 0; i < 3; i++) add(CON, d.c2, .1, .4, .1, 0, .35 + i * .02, .05 + i * .12, head).rotation.x = .4 + i * .3;
  if (d.ptero) { const c = add(CON, d.c2, .15, .8, .15, 0, .15, .5, head); c.rotation.x = Math.PI / 2 + .4; }
  for (const sx of [-1, 1]) {
    const w = new THREE.Group();
    w.position.set(sx * .42, d.penguin ? .9 : legH + .6, 0);
    u.body.add(w);
    if (d.bat || d.ptero) { add(BOX, d.c2, 1.4, .06, .8, sx * .7, 0, 0, w); }
    else add(BOX, d.c2, .12, .55, .75, sx * .06, -.2, 0, w);
    u.wings.push(w);
  }
  if (d.fan) for (let i = 0; i < 7; i++) { const f = add(BOX, i % 2 ? d.c2 : '#facc15', .2, 1.1, .06, Math.sin((i - 3) * .3) * .6, legH + 1, .6); f.rotation.z = -(i - 3) * .3; }
  else { const tl = add(BOX, d.c2, .4, .08, .55, 0, legH + .45, .55); tl.rotation.x = -.5; u.tails.push(tl); }
  for (const sx of [-1, 1]) u.legs.push(add(LIMB, '#f59e0b', .08, legH, .08, sx * .18, legH, .05));
  u.top = legH + 1;
}
function buildFish(d, u, add, eyes) {
  const y = .9;
  if (d.seahorse) {
    add(SPH, d.c, .45, 1.1, .45, 0, 1.1, 0);
    const head = new THREE.Group();
    head.position.set(0, 1.8, -.1);
    u.body.add(head);
    u.head = head;
    add(BOX, d.c, .32, .32, .5, 0, 0, -.1, head);
    add(BOX, d.c2, .1, .1, .35, 0, -.05, -.45, head);
    eyes(head, .05, -.2, .17);
    const t = add(TOR, d.c, .4, .4, .4, 0, .5, .15);
    t.rotation.y = Math.PI / 2;
    u.top = 2;
    return;
  }
  if (d.ray) {
    add(SPH, d.c, 2.2, .25, 1.6, 0, .4, 0);
    add(SPH, d.c2, 1.8, .1, 1.2, 0, .3, 0);
    const t = add(BOX, d.c, .06, .06, 1.8, 0, .4, 1.5);
    u.tails.push(t);
    const head = new THREE.Group();
    head.position.set(0, .5, -.7);
    u.body.add(head);
    u.head = head;
    eyes(head, .05, -.05, .3);
    u.wings.push(u.body.children[0]);
    u.top = .6;
    return;
  }
  const len = d.whale ? 2.6 : 1.6;
  if (d.seal) {
    add(SPH, d.c, .9, .8, 1.6, 0, .4, 0);
    add(SPH, d.c, .6, .6, .7, 0, .85, -.6);
  } else add(SPH, d.c, .9, .8, len, 0, y, 0);
  add(SPH, d.c2, .7, .4, len * .85, 0, y - .25, 0);
  const head = new THREE.Group();
  head.position.set(0, d.seal ? 1 : y + .05, d.seal ? -.85 : -len * .42);
  u.body.add(head);
  u.head = head;
  if (d.seal) add(SPH, d.c, .55, .5, .55, 0, 0, 0, head);
  eyes(head, .1, -.28, d.seal ? .14 : .32);
  if (d.teeth) for (let i = 0; i < 5; i++) add(CON, '#ffffff', .06, .12, .06, (i - 2) * .1, -.15, -.32, head).rotation.x = Math.PI;
  if (d.tusk) for (const sx of [-1, 1]) add(CON, '#f8fafc', .07, .5, .07, sx * .12, -.4, -.25, head).rotation.x = Math.PI;
  if (d.angler) { const st = add(BOX, d.c, .04, .6, .04, 0, .5, -.15, head); st.rotation.x = -.5; add(SPH, basic(0xfde047), .2, .2, .2, 0, .75, -.45, head); }
  if (d.fin) { const f = add(CON4, d.c, .5, .7, .2, 0, y + .55, 0); u.fins.push(f); }
  if (!d.seal) {
    const tail = new THREE.Group();
    tail.position.set(0, y, len / 2);
    u.body.add(tail);
    add(CON4, d.c, .9, .7, .15, 0, 0, .3, tail).rotation.x = Math.PI / 2;
    u.tails.push(tail);
  } else {
    for (const sx of [-1, 1]) { const f = add(BOX, d.c, .5, .06, .35, sx * .5, .2, -.3); u.legs.push(f); }
    add(BOX, d.c, .7, .06, .4, 0, .1, .85);
  }
  for (const sx of [-1, 1]) { const p = add(BOX, d.c2, .5, .06, .3, sx * .45, y - .2, -len * .1); p.rotation.z = sx * .4; u.wings.push(p); }
  u.top = d.seal ? 1.3 : y + .4;
}
function buildOcto(d, u, add, eyes) {
  const head = new THREE.Group();
  head.position.set(0, 1.5, 0);
  u.body.add(head);
  u.head = head;
  if (d.jelly) add(new THREE.SphereGeometry(.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), d.c, 1.4, 1.2, 1.4, 0, 0, 0, head);
  else if (d.squid) { add(CON, d.c, 1, 1.4, 1, 0, .4, 0, head); add(SPH, d.c, .9, .8, .9, 0, -.3, 0, head); }
  else add(SPH, d.c, 1.3, 1.2, 1.3, 0, .1, 0, head);
  if (!d.jelly) eyes(head, -.1, -.6, .25);
  const n = d.jelly ? 6 : 8;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    const t = new THREE.Group();
    t.position.set(Math.cos(a) * .4, 1.2, Math.sin(a) * .4);
    u.body.add(t);
    add(LIMB, d.jelly ? d.c2 : d.c, d.jelly ? .06 : .16, d.jelly ? 1.4 : 1.1, d.jelly ? .06 : .16, 0, 0, 0, t);
    t.rotation.z = Math.cos(a) * .4;
    t.rotation.x = -Math.sin(a) * .4;
    t.userData.a = a;
    u.tent.push(t);
  }
  u.top = 2.2;
}
function buildSerpent(d, u, add, eyes) {
  const nh = d.heads || 1;
  const segs = 7;
  for (let i = 0; i < segs; i++) {
    const s = add(SPH, i % 2 ? d.c : d.c2, .55 - i * .03, .5 - i * .03, .7, Math.sin(i * .9) * .5, .3, -.1 + i * .5);
    u.tails.push(s);
  }
  for (let hi = 0; hi < nh; hi++) {
    const head = new THREE.Group();
    const off = nh > 1 ? (hi - (nh - 1) / 2) * .5 : 0;
    head.position.set(off, nh > 1 ? 1.4 + Math.abs(off) * -.3 : 1, -.6 - Math.abs(off) * .2);
    u.body.add(head);
    u.heads.push(head);
    const nk = add(BOX, d.c, .3, nh > 1 ? 1.4 : .9, .3, off * .5, nh > 1 ? .7 : .55, -.45);
    nk.rotation.z = -off * .6;
    add(BOX, d.c, .5, .35, .65, 0, 0, -.1, head);
    eyes(head, .1, -.43, .14);
    const tg = add(BOX, basic(0xef4444), .05, .02, .3, 0, -.1, -.55, head);
    u.fins.push(tg);
    if (d.crown) add(CON, '#facc15', .2, .3, .2, 0, .3, 0, head);
  }
  u.head = u.heads[0];
  u.top = 1.4;
}
function buildBiped(d, u, add, eyes) {
  const big = d.big ? 1.25 : 1;
  const legL = add(LIMB, d.c, .32 * big, .8, .34 * big, -.2 * big, .8, 0);
  const legR = add(LIMB, d.c, .32 * big, .8, .34 * big, .2 * big, .8, 0);
  u.legs.push(legL, legR);
  if (d.ghost) { legL.visible = legR.visible = false; add(CON, d.c, 1.1 * big, 1.2, 1.1 * big, 0, .6, 0).rotation.x = Math.PI; }
  add(BOX, d.c, .85 * big, .85, .5 * big, 0, 1.25, 0);
  if (d.fluffy) for (let i = 0; i < 4; i++) add(SPH, d.c, .5, .5, .5, (i % 2 ? .25 : -.25) * big, 1.1 + Math.floor(i / 2) * .4, .1);
  if (d.rocky) for (let i = 0; i < 5; i++) add(DOD, d.c2, .35, .35, .35, rnd(-.4, .4), rnd(.9, 1.6), rnd(-.3, .3));
  const head = new THREE.Group();
  head.position.set(0, 1.95, 0);
  u.body.add(head);
  u.head = head;
  u.heads.push(head);
  if (d.pumpkin) { add(SPH, '#f97316', .9, .8, .9, 0, .05, 0, head); add(BOX, basic(0xfde047), .5, .08, .02, 0, -.1, -.45, head); add(BOX, basic(0xfde047), .12, .12, .02, -.2, .12, -.44, head); add(BOX, basic(0xfde047), .12, .12, .02, .2, .12, -.44, head); add(CYL, '#166534', .12, .25, .12, 0, .5, 0, head); }
  else { add(BOX, d.c2 && !d.ghost ? d.c2 : d.c, .55, .55, .55, 0, 0, 0, head); eyes(head, .05, -.29); }
  if (d.horns) for (const sx of [-1, 1]) { const h = add(CON, '#1c1917', .1, .4, .1, sx * .2, .4, 0, head); h.rotation.z = -sx * .4; }
  for (const sx of [-1, 1]) {
    const arm = add(LIMB, d.c, .26 * big, .85 * (d.big ? 1.2 : 1), .28 * big, sx * .55 * big, 1.6, 0);
    u.legs.push(arm);
  }
  if (d.tail) { const t = add(BOX, d.c, .08, .08, .9, 0, 1, .45); t.rotation.x = -.8; u.tails.push(t); }
  if (d.wings) for (const sx of [-1, 1]) {
    const w = new THREE.Group();
    w.position.set(sx * .3, 1.5, .3);
    u.body.add(w);
    add(BOX, d.c2, 1.2, .06, .7, sx * .6, 0, 0, w).rotation.x = -.3;
    u.wings.push(w);
  }
  u.biped = 1;
  u.top = 2.3;
}
function buildInsect(d, u, add, eyes) {
  add(SPH, d.c, .8, .45, 1.1, 0, .45, .2);
  add(SPH, d.c2, .55, .4, .55, 0, .45, -.5);
  const head = new THREE.Group();
  head.position.set(0, .5, -.85);
  u.body.add(head);
  u.head = head;
  add(SPH, d.c, .45, .4, .4, 0, 0, 0, head);
  eyes(head, .05, -.18, .12);
  const nl = d.legs8 ? 4 : 3;
  for (let i = 0; i < nl; i++) for (const sx of [-1, 1]) {
    const l = add(LIMB, d.c, .06, .55, .06, sx * .35, .5, -.4 + i * .35);
    l.rotation.z = sx * 1;
    u.legs.push(l);
  }
  if (d.sting) {
    for (let i = 0; i < 4; i++) add(SPH, d.c, .22, .22, .22, 0, .55 + i * .2, .7 + i * .12 - (i > 2 ? .2 : 0));
    add(CON, d.c2, .12, .3, .12, 0, 1.3, .55).rotation.x = -2.4;
    for (const sx of [-1, 1]) add(BOX, d.c, .25, .12, .4, sx * .35, .4, -1.15);
  }
  if (d.wingsI) for (const sx of [-1, 1]) {
    const w = new THREE.Group();
    w.position.set(sx * .3, .75, 0);
    u.body.add(w);
    add(BOX, d.wingsI === 2 ? d.c2 : basic(0xe0f2fe, { transparent: true, opacity: .6 }), 1.4, .04, d.wingsI === 2 ? 1.1 : .5, sx * .7, 0, 0, w);
    u.wings.push(w);
  }
  u.top = .9;
}
function buildBlob(d, u, add, eyes) {
  const b = add(SPH, d.c, 1.4, 1.2, 1.4, 0, .6, 0);
  if (d.slime) { b.material = b.material.clone(); b.material.transparent = true; b.material.opacity = .8; }
  const head = new THREE.Group();
  head.position.set(0, .8, -.6);
  u.body.add(head);
  u.head = head;
  eyes(head, 0, 0, .25);
  if (d.flame) for (let i = 0; i < 5; i++) { const f = add(CON, basic(i % 2 ? 0xfde047 : 0xff6a00, { transparent: true, opacity: .85 }), .5, 1.2, .5, rnd(-.4, .4), 1.4, rnd(-.4, .4)); u.fins.push(f); }
  if (d.ghost) { add(CON, d.c, 1.3, 1, 1.3, 0, .1, 0).rotation.x = Math.PI; }
  u.blob = b;
  u.top = 1.3;
}
function buildCrab(d, u, add, eyes) {
  add(SPH, d.c, 1.2, .5, .9, 0, .45, 0);
  const head = new THREE.Group();
  head.position.set(0, .8, -.3);
  u.body.add(head);
  u.head = head;
  for (const sx of [-1, 1]) { add(CYL, d.c, .06, .3, .06, sx * .15, 0, 0, head); add(SPH, blackM, .12, .12, .12, sx * .15, .17, 0, head); }
  for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) {
    const l = add(LIMB, d.c, .07, .5, .07, sx * .5, .4, -.2 + i * .25);
    l.rotation.z = sx * 1.1;
    u.legs.push(l);
  }
  for (const sx of [-1, 1]) {
    const cl = new THREE.Group();
    cl.position.set(sx * .55, .55, -.55);
    u.body.add(cl);
    add(SPH, d.c, .35, .25, .45, 0, 0, -.1, cl);
    add(BOX, d.c2, .1, .1, .3, sx * .1, 0, -.35, cl);
    u.wings.push(cl);
  }
  u.top = .9;
}
function buildHop(d, u, add, eyes) {
  add(SPH, d.c, .8, 1.1, .7, 0, 1, 0);
  add(SPH, d.c2, .55, .8, .3, 0, .95, -.25);
  const head = new THREE.Group();
  head.position.set(0, 1.75, -.15);
  u.body.add(head);
  u.head = head;
  add(BOX, d.c, .45, .45, .55, 0, 0, 0, head);
  add(BOX, d.c2, .22, .18, .14, 0, -.1, -.32, head);
  eyes(head, .07, -.28, .12);
  for (const sx of [-1, 1]) add(BOX, d.c, .1, .4, .1, sx * .15, .38, .05, head);
  for (const sx of [-1, 1]) u.legs.push(add(LIMB, d.c, .22, .55, .5, sx * .25, .55, .1));
  for (const sx of [-1, 1]) add(BOX, d.c, .1, .35, .1, sx * .25, 1.25, -.35).rotation.x = -.6;
  const t = add(BOX, d.c, .18, .18, 1.1, 0, .45, .7);
  t.rotation.x = .3;
  u.tails.push(t);
  u.hop = 1;
  u.top = 2;
}
function buildDino(d, u, add, eyes) {
  const k = d.kind;
  if (k === 'trex' || k === 'raptor') {
    const big = k === 'trex' ? 1.4 : 1;
    add(BOX, d.c, .8 * big, .9 * big, 1.6 * big, 0, 1.4 * big, 0).rotation.x = -.25;
    const head = new THREE.Group();
    head.position.set(0, 2.2 * big, -1 * big);
    u.body.add(head);
    u.head = head;
    add(BOX, d.c, .7 * big, .6 * big, 1 * big, 0, 0, -.2, head);
    add(BOX, '#ffffff', .6 * big, .06, .6 * big, 0, -.25 * big, -.4 * big, head);
    eyes(head, .12 * big, -.3 * big, .3 * big);
    for (const sx of [-1, 1]) u.legs.push(add(LIMB, d.c, .3 * big, 1.1 * big, .4 * big, sx * .35 * big, 1.1 * big, .2));
    for (const sx of [-1, 1]) add(BOX, d.c, .1, .35, .1, sx * .4 * big, 1.5 * big, -.7 * big).rotation.x = -.8;
    const t = add(BOX, d.c, .35 * big, .35 * big, 1.8 * big, 0, 1.4 * big, 1.5 * big);
    t.rotation.x = -.25;
    u.tails.push(t);
    if (d.spikes) for (let i = 0; i < 5; i++) add(CON, d.c2, .2, .4, .2, 0, (1.9 - i * .15) * big, (-.4 + i * .5) * big);
    if (k === 'raptor') add(CON, '#f8fafc', .08, .3, .08, .3, .1, -.2, u.legs[0]).rotation.x = Math.PI / 2;
    u.top = 2.6 * big;
    return;
  }
  if (k === 'plesio') {
    add(SPH, d.c, 1.4, .8, 2.2, 0, .6, 0);
    const nk = add(BOX, d.c, .35, 2.6, .35, 0, 1.8, -1.4);
    nk.rotation.x = .45;
    const head = new THREE.Group();
    head.position.set(0, 2.9, -2);
    u.body.add(head);
    u.head = head;
    add(BOX, d.c, .5, .4, .8, 0, 0, -.1, head);
    eyes(head, .1, -.4, .15);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const f = add(BOX, d.c2, .9, .08, .4, sx * .9, .4, sz * .6); f.rotation.y = sx * sz * .4; u.wings.push(f); }
    const t = add(CON, d.c, .4, 1.6, .4, 0, .6, 1.8);
    t.rotation.x = Math.PI / 2;
    u.tails.push(t);
    u.top = 3.2;
    return;
  }
  // 네 발 공룡들
  const L = k === 'brachio' ? 1.6 : .8;
  const bl = k === 'brachio' ? 2.4 : 2;
  add(BOX, d.c, 1.1, 1, bl, 0, L + .5, 0);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) u.legs.push(add(LIMB, d.c, .35, L + .02, .4, sx * .4, L, sz * bl * .35));
  const head = new THREE.Group();
  u.body.add(head);
  u.head = head;
  if (k === 'brachio') {
    const nk = add(BOX, d.c, .4, 3.4, .4, 0, L + 2.2, -bl / 2 - .2);
    nk.rotation.x = .3;
    head.position.set(0, L + 3.8, -bl / 2 - 1);
  } else head.position.set(0, L + .5, -bl / 2 - .3);
  add(BOX, d.c, .6, .55, .7, 0, 0, 0, head);
  eyes(head, .1, -.36, .2);
  if (k === 'trike') {
    add(CYL, d.c2, 1.6, .15, 1.6, 0, .3, .3, head).rotation.x = Math.PI / 2 - .4;
    for (const sx of [-1, 1]) add(CON, '#f8fafc', .12, .7, .12, sx * .2, .4, -.3, head).rotation.x = -1.1;
    add(CON, '#f8fafc', .1, .35, .1, 0, 0, -.45, head).rotation.x = -1.3;
  }
  if (k === 'stego') for (let i = 0; i < 6; i++) add(CON4, d.c2, .4, .8, .15, 0, L + 1.3, -bl / 2 + .3 + i * .38);
  if (k === 'ankylo') { for (let i = 0; i < 8; i++) add(CON, d.c2, .2, .3, .2, (i % 2 ? .4 : -.4), L + 1.05, -bl / 2 + .3 + Math.floor(i / 2) * .5); }
  const t = add(BOX, d.c, .35, .35, 2, 0, L + .4, bl / 2 + .9);
  t.rotation.x = .2;
  u.tails.push(t);
  if (k === 'ankylo') add(SPH, d.c2, .7, .6, .7, 0, L + .2, bl / 2 + 1.9);
  if (k === 'stego') for (let i = 0; i < 4; i++) add(CON, '#f8fafc', .1, .5, .1, (i % 2 ? .2 : -.2), L + .5, bl / 2 + 1.5 + Math.floor(i / 2) * .3).rotation.z = (i % 2 ? -1 : 1);
  u.top = k === 'brachio' ? L + 4.2 : L + 1.1;
}
// 애니메이션
function animWalk(u, ph, k) {
  const sw = Math.sin(ph) * .7 * k;
  if (u.hop) { u.body.position.y = Math.abs(Math.sin(ph * .5)) * .5 * k; u.legs.forEach(l => { l.rotation.x = -Math.abs(sw); }); return; }
  if (u.t === 'fish' || u.t === 'octo') {
    u.tails.forEach(t => { t.rotation.y = Math.sin(ph) * .4 * k; });
    u.wings.forEach((w, i) => { w.rotation.z = (i % 2 ? 1 : -1) * Math.sin(ph) * .4 * k; });
    u.tent.forEach(t => { t.rotation.z = Math.cos(t.userData.a) * (.4 + Math.sin(ph + t.userData.a) * .3 * k); });
    u.body.position.y = Math.sin(ph * .5) * .15 * k;
    return;
  }
  if (u.t === 'serpent') { u.tails.forEach((s, i) => { s.position.x = Math.sin(ph + i * .9) * .5; }); return; }
  if (u.t === 'blob') { if (u.blob) u.blob.scale.y = 1.2 * (1 + Math.sin(ph) * .12 * k); u.body.position.y = Math.abs(Math.sin(ph)) * .25 * k; return; }
  u.legs.forEach((l, j) => {
    if (u.biped && j >= 2) { l.rotation.x = (j % 2 ? sw : -sw) * .8; return; }
    if (u.t === 'insect' || u.t === 'crab') { l.rotation.x = (j % 2 ? sw : -sw) * .5; return; }
    l.rotation.x = (j % 2 ? sw : -sw) * (j < 2 ? 1 : -1);
  });
  u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(ph * 1.5) * .3 * k; });
}
function animIdle(u, t) {
  u.tails.forEach((tl, i) => { if (u.t !== 'serpent') tl.rotation.y = Math.sin(t * 3 + i) * .25; });
  if (u.head) u.head.rotation.y = Math.sin(t * .7) * .3;
  u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t * 2) * .08; });
  u.tent.forEach(tt => { tt.rotation.z = Math.cos(tt.userData.a) * (.4 + Math.sin(t * 2 + tt.userData.a) * .15); });
  if (u.blob) u.blob.scale.y = 1.2 * (1 + Math.sin(t * 3) * .05);
  if (u.t === 'fish' || u.t === 'octo' || u.t === 'blob') u.body.position.y = Math.sin(t * 2) * .12;
  u.fins.forEach((f, i) => { f.scale.y = (f.userData.sy || (f.userData.sy = f.scale.y)) * (1 + Math.sin(t * 12 + i) * .15); });
}
function animEat(u, t) {
  if (u.head) u.head.rotation.x = Math.abs(Math.sin(t * 10)) * .5;
  u.body.position.y = 0;
}
const rainbowCol = new THREE.Color();
function updateRainbow(t) {
  if (!rainbowMats.size) return;
  const c = rainbowCol.setHSL((t * .25) % 1, 1, .5);
  rainbowMats.forEach(m => { m.emissive.copy(c); });
}

/* =====================================================================
   10. 플레이어
   ===================================================================== */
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
    torso: part('#16a34a', .78, .8, .42, 0, 1.2, 0),
    armL: part('#fcd34d', .24, .75, .26, -.52, 1.58, 0),
    armR: part('#fcd34d', .24, .75, .26, .52, 1.58, 0),
    head: part('#fcd34d', .5, .5, .5, 0, 1.86, 0)
  };
  const face = new THREE.Mesh(BOX, mat('#111'));
  face.scale.set(.3, .08, .02);
  face.position.set(0, 1.8, -.26);
  g.add(face);
  for (const k of ['legL', 'legR', 'armL', 'armR']) p[k].geometry = LIMB;
  // 손에 든 먹이
  const hand = new THREE.Group();
  hand.position.set(0, -.8, 0);
  p.armR.add(hand);
  p.hand = hand;
  g.userData = p;
  g.scale.setScalar(1.3);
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
function applyAvatar(a) {
  if (!window.SABLOX_AV || !a) return;
  try { sbxRig = sbxRig || rigOf(); SABLOX_AV.apply(THREE, sbxRig, a); } catch (e) { /* 기본 모습 */ }
}
let nameTag = label('나', '#fff', 3);
nameTag.position.y = 2.75;
avatar.add(nameTag);

const P = { x: 0, z: 20, y: 0, vy: 0, face: Math.PI, moving: false, t: 0, run: false, onBar: null, throwT: 0 };
const cam = { yaw: 0, pitch: .42, dist: 14, mode: 'hub', x: 0, y: 10, z: 30, lx: 0, ly: 0, lz: 0, shake: 0 };
const keys = {};
const joy = { id: -1, sx: 0, sy: 0, dx: 0, dy: 0 };
const look = { id: -1, x: 0, y: 0, x0: 0, y0: 0, t0: 0 };

// 손에 든 먹이 모양
function foodMesh(food, s) {
  const g = new THREE.Group();
  const cols = ['#f97316', '#ef4444', '#facc15', '#a16207', '#fb923c', '#a3e635', '#fde68a', '#78350f', '#f472b6', '#e879f9'];
  const col = cols[food.id % cols.length];
  const sh = food.id % 4;
  if (sh === 0) { mesh(CON, mat(col), .5, 1.1, .5, 0, 0, 0, g).rotation.x = Math.PI; mesh(CON, mat('#22c55e'), .3, .4, .3, 0, .7, 0, g); }
  else if (sh === 1) { mesh(SPH, mat(col), .8, .8, .8, 0, 0, 0, g); mesh(BOX, mat('#7c2d12'), .08, .3, .08, 0, .5, 0, g); }
  else if (sh === 2) mesh(BOX, mat(col), .9, .5, .6, 0, 0, 0, g);
  else { mesh(CYL, mat(col), .8, .35, .8, 0, 0, 0, g); mesh(CYL, mat('#fef3c7'), .7, .12, .7, 0, .22, 0, g); }
  if (food.rar >= 4) { const r = mesh(TOR, basic(new THREE.Color(FRAR[food.rar].c).getHex()), .9, .9, .9, 0, 0, 0, g); r.rotation.x = Math.PI / 2; }
  g.scale.setScalar(s || 1);
  return g;
}
function setHandFood() {
  const h = avatar.userData.hand;
  while (h.children.length) h.remove(h.children[0]);
  const f = FOODS[S.food];
  if (f) h.add(foodMesh(f, .45));
}

/* ---------- 걷기 ---------- */
function updatePlayer(dt) {
  P.t += dt;
  const AD = window.SBXA && window.SBXA.on ? window.SBXA : null;
  let mx = 0, mz = 0;
  if (keys.KeyW || keys.ArrowUp) mz -= 1;
  if (keys.KeyS || keys.ArrowDown) mz += 1;
  if (keys.KeyA || keys.ArrowLeft) mx -= 1;
  if (keys.KeyD || keys.ArrowRight) mx += 1;
  mx += joy.dx;
  mz += joy.dy;
  const busy = anyPanel() || TH.st !== 'idle';
  if ((mx || mz) && !busy) {
    if (P.onBar !== null) stopTrain();
    const l = Math.hypot(mx, mz), nx = mx / Math.max(1, l), nz = mz / Math.max(1, l);
    const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
    const wx = nx * cy + nz * sy, wz = -nx * sy + nz * cy;
    const sp = (keys.ShiftLeft || keys.ShiftRight ? 14 : 10) * Math.min(1, l) * (AD ? AD.mult() : 1);
    P.x += wx * sp * dt;
    P.z += wz * sp * dt;
    P.face += angDiff(P.face, Math.atan2(wx, wz)) * Math.min(1, dt * 12);
    P.moving = true;
  } else P.moving = false;
  P.x = clamp(P.x, -55, 55);
  P.z = clamp(P.z, -12, 89);
  // 건물 충돌 (간단)
  for (const s of (AD && AD.noclip ? [] : [SPOTS.shop, SPOTS.sell, SPOTS.egg])) {
    const dx = P.x - s.x, dz = P.z - s.z;
    if (Math.abs(dx) < 2.4 && Math.abs(dz) < 4.2) { if (Math.abs(dx) / 2.4 > Math.abs(dz) / 4.2) P.x = s.x + Math.sign(dx) * 2.4; else P.z = s.z + Math.sign(dz) * 4.2; }
  }
  if (!(AD && AD.noclip)) {
    const dx = P.x - SPOTS.reb.x, dz = P.z - SPOTS.reb.z, d = Math.hypot(dx, dz);
    if (d < 4 && d > .01) { P.x = SPOTS.reb.x + dx / d * 4; P.z = SPOTS.reb.z + dz / d * 4; }
  }
  const onStage = dist2(P.x, P.z, STAGE.x, STAGE.z) < 4.6;
  P.y = onStage ? 1.25 : 0;
  if (AD && AD.fly) { P.fy = Math.max(0, Math.min(30, (P.fy || 0) + AD.vy * dt * 10)); P.y = Math.max(P.y, P.fy); } else P.fy = 0;
  // 그리기
  const u = avatar.userData;
  avatar.position.set(P.x, P.y, P.z);
  avatar.rotation.y = P.face + Math.PI;
  if (P.onBar !== null) {
    const b = barSpots.find(s => s.id === P.onBar);
    if (b) {
      const k = (Math.sin(trainPh * Math.PI * 2) + 1) / 2;
      avatar.position.set(b.x, 2.6 + k * 1.3, b.z + .2);
      avatar.rotation.y = 0;
      u.armL.rotation.x = u.armR.rotation.x = Math.PI;
      u.armL.rotation.z = -.25 + k * .1;
      u.armR.rotation.z = .25 - k * .1;
      u.legL.rotation.x = .3;
      u.legR.rotation.x = .2;
    }
    return;
  }
  u.armL.rotation.z = u.armR.rotation.z = 0;
  const sw = P.moving ? Math.sin(P.t * 11) * .75 : 0;
  u.legL.rotation.x = sw;
  u.legR.rotation.x = -sw;
  u.armL.rotation.x = -sw * .8;
  if (P.throwT > 0) {
    P.throwT -= dt;
    const k = 1 - P.throwT / .45;
    u.armR.rotation.x = k < .4 ? -1 - k * 4 : -2.6 + (k - .4) * 5;
  } else if (TH.st === 'meter') u.armR.rotation.x = -2.6 + Math.sin(P.t * 6) * .1;
  else u.armR.rotation.x = sw * .8;
}

/* ---------- 카메라 ---------- */
const camTarget = new THREE.Vector3(), camLook = new THREE.Vector3(), fogCol = new THREE.Color();
function updateCamera(dt) {
  let tx, ty, tz, lx, ly, lz, k = Math.min(1, dt * 5);
  if (cam.mode === 'hub') {
    const d = cam.dist;
    lx = P.x; ly = P.y + 2.2; lz = P.z;
    tx = lx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * d;
    ty = ly + Math.sin(cam.pitch) * d;
    tz = lz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * d;
    k = Math.min(1, dt * 9);
  } else if (cam.mode === 'aim') {
    tx = STAGE.x + 3; ty = 7.5; tz = STAGE.z + 12;
    lx = 0; ly = 3; lz = STAGE.z - 30;
  } else if (cam.mode === 'flight') {
    const f = TH.proj;
    tx = f.x + 4; ty = f.y + 4 + Math.min(18, f.y * .08); tz = f.z + 11 + Math.min(16, TH.vz * .01);
    lx = f.x; ly = f.y; lz = f.z - 8;
    k = Math.min(1, dt * 8);
  } else if (cam.mode === 'tour') {
    tourCamera(dt);
    tx = camera.position.x; ty = camera.position.y; tz = camera.position.z;
    lx = cam.lx; ly = cam.ly; lz = cam.lz;
    k = 0;
  } else if (cam.mode === 'catch') {
    const L = TH.land;
    tx = L.x + 14; ty = 9; tz = L.z + 14;
    lx = L.x; ly = 1.5; lz = L.z;
    k = Math.min(1, dt * 4);
  }
  camTarget.set(tx, ty, tz);
  camLook.set(lx, ly, lz);
  camera.position.lerp(camTarget, k);
  cam.lx = lerp(cam.lx, lx, k); cam.ly = lerp(cam.ly, ly, k); cam.lz = lerp(cam.lz, lz, k);
  if (cam.mode === 'flight') { cam.lx = lx; cam.ly = ly; cam.lz = lz; }
  if (cam.shake > 0) { cam.shake -= dt; camera.position.x += rnd(-.3, .3) * cam.shake * 3; camera.position.y += rnd(-.3, .3) * cam.shake * 3; }
  camera.lookAt(cam.lx, cam.ly, cam.lz);
  if (camera.position.y < .6) camera.position.y = .6;
  // 하늘 · 안개 (카메라가 있는 지역 색)
  const camD = -camera.position.z;
  const a = areaAt(Math.max(0, camD));
  const ar = AREAS[a];
  skyCol.set(ar.sky);
  scene.background.lerp(skyCol, Math.min(1, dt * 2));
  scene.fog.color.lerp(fogCol.set(ar.fog), Math.min(1, dt * 2));
  const deep = ar.deco === 'deep' || ar.deco === 'shadow' || ar.deco === 'hell';
  scene.fog.near = deep ? 40 : 90;
  scene.fog.far = deep ? 260 : 420;
  hemi.intensity = deep ? .6 : .72;
  sun.position.set(camera.position.x + 60, 120, camera.position.z + 30);
  sun.target.position.set(camera.position.x, 0, camera.position.z - 20);
  updateLaneVis(camera.position.z);
}

/* =====================================================================
   11. 던지기
   ===================================================================== */
// 상태: idle → meter → flight → lure → eat → done
const TH = { st: 'idle', t: 0, meter: 0, mv: 0, dist: 0, perfect: false, proj: null, land: null, runners: [], fast: 1, area: -1, auto: false, autoT: 0, catchAn: null };
const METER_SPEED = 1.35;
function meterVal(t) {
  // 0 → 20 → 0 을 오가요 (끝에서 살짝 느려져요)
  const ph = (t * METER_SPEED * (CARN.on ? 1 : curStyle().meter)) % 2;
  const x = ph < 1 ? ph : 2 - ph;
  return 20 * (1 - Math.pow(1 - x, 1.6));
}
function throwPress() {
  if (anyPanel()) return;
  if (CARN.on) { if (TH.st === 'meter') carnShoot(); return; }
  if (TH.st === 'tour') { endTour(); return; }
  if (TH.st === 'bond') bondTap();
  else if (TH.st === 'idle') startMeter();
  else if (TH.st === 'meter') releaseThrow();
  else if (TH.st === 'flight') { TH.fast = 3; }
  else if (TH.st === 'lure' || TH.st === 'eat') { TH.fast = 3; }
}
function startMeter() {
  TH.autoRel = false;
  if (P.onBar !== null) stopTrain();
  closeAll();
  P.x = STAGE.x;
  P.z = STAGE.z + 1;
  P.face = Math.PI;
  setHandFood();
  TH.st = 'meter';
  TH.t = Math.random() * .3;
  TH.fast = 1;
  cam.mode = 'aim';
  $('meter').style.display = 'block';
  $('throwBtn').innerHTML = '🎯<small>지금!</small>';
  if (zonesAllowed() && !ZN.list.length) rollZones();
  drawMeterMarks();
  toast(windText() + ' · ' + wxName(), 1500);
  sfx(500, .06);
}
function releaseThrow(forced) {
  const m = forced !== undefined ? forced : meterVal(TH.t);
  TH.meter = m;
  TH.perfect = m >= 19;
  const food = FOODS[S.food];
  TH.super = SUPER.active;
  aimOnRelease();
  TH.dist = clamp(throwDist(m) * TH.style.dist * (TH.super ? 1.5 : 1), 6, LANE_END - 15);
  superAfterThrow();
  if (TH.super) { banner('⚡ 슈퍼 던지기!', '#facc15', 1500); cam.shake = .4; }
  TH.food = food;
  S.throws++;
  quest('throw', 1);
  starAdd(1);
  if (TH.perfect) { S.perfects++; quest('perfect', 1); starAdd(2); }
  $('meter').style.display = 'none';
  $('throwBtn').classList.add('busy');
  $('throwBtn').innerHTML = '⏩<small>빨리</small>';
  P.throwT = .45;
  avatar.userData.hand.visible = false;
  // 먹이 날아가기
  const pm = foodMesh(food, 2.4);
  scene.add(pm);
  const emo = label(food.em, '#fff', 3, 'rgba(0,0,0,0)');
  emo.position.y = 1.6;
  pm.add(emo);
  const dur = (.8 + Math.log10(TH.dist + 10) * 1.35) * TH.style.dur;
  TH.proj = { m: pm, x: 0, y: 3.5, z: STAGE.z - 1, t: 0, dur, h: Math.min(420, TH.dist * .32 + 10) * TH.style.h, trail: [] };
  TH.vz = TH.dist / dur;
  TH.st = 'flight';
  TH.t = 0;
  TH.area = -1;
  cam.mode = 'flight';
  $('flight').style.display = 'block';
  if (TH.perfect) { banner('🎯 완벽한 던지기!', '#fde047', 1400); bigJingle(); }
  slide(300, 900, .5, 'triangle', .07);
  skyStart();
}
function updateThrow(dt) {
  if (TH.st === 'meter') {
    TH.t += dt;
    if (TH.autoRel && TH.t > .5 && !CARN.on) { TH.autoRel = false; releaseThrow(rnd(19.2, 20)); return; }
    const v = meterVal(TH.t);
    const el = $('meter');
    el.querySelector('.needle').style.left = (v / 20 * 100) + '%';
    el.querySelector('.val').textContent = v.toFixed(1);
    el.querySelector('.val').style.color = v >= 19 ? '#fde047' : '#fff';
    drawAimText(v);
    $('flDist').textContent = '';
    return;
  }
  if (TH.st === 'idle') {
    if (TH.auto && S.perk.auto && !anyPanel()) {
      TH.autoT -= dt;
      if (TH.autoT <= 0) { TH.autoT = .4; startMeter(); TH.autoRel = true; }
    }
    return;
  }
  const sdt = dt * TH.fast;
  if (TH.st === 'flight') {
    const p = TH.proj;
    const prevK = p.t / p.dur;
    p.t += sdt;
    const k = clamp(p.t / p.dur, 0, 1);
    skyFlight(sdt, p, k, prevK);
    const d = TH.dist * easeInOut(k * .85 + k * k * .15);
    p.z = STAGE.z - 1 - d;
    p.y = TH.style.hops ? 3.5 + Math.abs(Math.sin(k * Math.PI * TH.style.hops)) * p.h * (1 - k * .55) : 3.5 + 4 * p.h * k * (1 - k) * (1 - k * .15);
    if (TH.style.hops) skipBounce(p, k);
    p.m.position.set(p.x, p.y, p.z);
    p.m.rotation.x += sdt * 9;
    p.m.rotation.z += sdt * 5;
    // 꼬리 효과
    if (Math.random() < .6) {
      const tr = mesh(SPH_LO, new THREE.MeshBasicMaterial({ color: trailColor(), transparent: true, opacity: .6 }), .5, .5, .5, p.x, p.y, p.z);
      fx.push({ m: tr, t: 0, life: .6, shrink: 1, own: 1 });
    }
    const a = areaAt(d);
    $('flDist').textContent = fmtInt(d) + ' 스터드';
    if (a !== TH.area) {
      TH.area = a;
      $('flArea').textContent = AREAS[a].em + ' ' + AREAS[a].n;
      if (a > 0) { sfx(700 + a * 30, .12, 'triangle'); banner(AREAS[a].em + ' ' + AREAS[a].n, '#fef08a', 1200); }
    }
    if (k >= 1) land();
    return;
  }
  if (TH.st === 'lure') {
    TH.t += sdt;
    const L = TH.land;
    let arrived = null;
    for (const r of TH.runners) {
      const u = r.m.userData;
      const dx = L.x - r.x, dz = L.z - r.z, dd = Math.hypot(dx, dz);
      if (dd > r.stop) {
        const a = Math.atan2(dx, dz);
        r.face = a;
        r.x += Math.sin(a) * r.sp * sdt;
        r.z += Math.cos(a) * r.sp * sdt;
        r.ph += sdt * 12;
        animWalk(u, r.ph, 1);
      } else {
        animWalk(u, 0, 0);
        if (r.win && !arrived) arrived = r;
      }
      r.m.position.set(r.x, 0, r.z);
      r.m.rotation.y = r.face + Math.PI;
    }
    if (arrived || TH.t > 5) {
      TH.st = 'eat';
      TH.t = 0;
      sfx(300, .1);
      // 진 동물들은 실망하고 돌아가요
      TH.runners.forEach(r => { if (!r.win) r.lose = true; });
    }
    return;
  }
  if (TH.st === 'eat') {
    TH.t += sdt;
    const L = TH.land;
    for (const r of TH.runners) {
      const u = r.m.userData;
      if (r.win) {
        animEat(u, TH.t);
        if (TH.food3d) TH.food3d.scale.setScalar(Math.max(.01, 1.4 * (1 - TH.t / 1.2)));
        if (Math.random() < sdt * 6) floatAt('❤️', r.x + rnd(-1, 1), 3 + rnd(0, 1), r.z, '#f472b6', 22);
      } else {
        const a = Math.atan2(r.x - L.x, r.z - L.z);
        r.face = a;
        r.x += Math.sin(a) * r.sp * .6 * sdt;
        r.z += Math.cos(a) * r.sp * .6 * sdt;
        r.ph += sdt * 10;
        animWalk(u, r.ph, 1);
        r.m.position.set(r.x, 0, r.z);
        r.m.rotation.y = r.face + Math.PI;
      }
    }
    if (TH.t > 1.4 && !bondStart()) finishCatch();
    return;
  }
  if (TH.st === 'bond') bondStep(dt);
}
function land() {
  const p = TH.proj;
  TH.st = 'lure';
  TH.t = 0;
  TH.fast = 1;
  skyLand(p);
  const d = TH.dist;
  lastLand = d;
  TH.land = { x: p.x, z: p.z, d };
  dropObj(p.m);
  TH.food3d = foodMesh(TH.food, 1.4);
  TH.food3d.position.set(p.x, .5, p.z);
  scene.add(TH.food3d);
  cam.mode = 'catch';
  cam.shake = .35;
  sfx(160, .25, 'square', .06);
  burst(p.x, .6, p.z, 0xfef3c7, 16, 5);
  $('flight').style.display = 'none';
  if (d > S.best) {
    const firstArea = areaAt(d) > S.bestArea;
    S.best = d;
    if (firstArea) {
      S.bestArea = areaAt(d);
      banner('🎉 새 지역 ' + AREAS[S.bestArea].em + ' ' + AREAS[S.bestArea].n + '!', '#fde047', 3000);
      award(Math.min(30, 3 + S.bestArea * 2));
      checkAch();
    }
  }
  // 누가 먹으러 올까?
  aimOnLand(d);
  const a = areaAt(d), frac = areaFrac(d);
  let food = TH.food;
  if (S.useHfood && S.hfood > 0) { S.hfood--; if (!S.hfood) S.useHfood = false; food = { a: 99, t: 2 }; feed('🍬 사탕 먹이를 썼어요!', '#fdba74'); }
  const win = legendCheck(d) || wishLand(d, TH.food) || rollCatch(a, frac, food);
  Object.assign(MOD, { luck: 1, size: 1, mut: 1, rank: 0 });
  duelRecord(d);
  advOnLand(d, food);
  mealTick();
  TH.catchAn = win;
  TH.runners.forEach(r => dropObj(r.m));
  TH.runners = [];
  const n = 3;
  const winIdx = ri(0, n - 1);
  for (let i = 0; i < n; i++) {
    const isWin = i === winIdx;
    const an = isWin ? win : { a, r: clamp(win.r + pick([-2, -1, 1]), 1, 8), sz: 1, mu: 0 };
    const def = animalDef(an);
    const m = buildAnimal(def, { size: an.sz, mu: an.mu });
    const side = i % 2 ? 1 : -1;
    const x = p.x + side * (isWin ? rnd(10, 14) : rnd(13, 20)), z = p.z + rnd(-14, -2) - i * 2;
    m.position.set(x, 0, z);
    scene.add(m);
    TH.runners.push({ m, an, win: isWin, x, z, face: 0, ph: rnd(0, 6), sp: isWin ? 11 : rnd(6, 8.5), stop: isWin ? 1.2 + (def.s || 1) * 1.1 * SIZES[an.sz].s : 3.2 + i });
  }
}
// 동물 뽑기
function rollCatch(a, frac, food) {
  let center;
  if (food.a < a) center = 1.2;
  else if (food.a > a) center = 8;
  else center = [2, 5, 8][food.t];
  const L = luck() * MOD.luck;
  let c = center + (frac - .5) * 2.4 + Math.log2(L) * .45 + mastShift(a) + MOD.rank;
  const w = [];
  let tot = 0;
  for (let r = 1; r <= 8; r++) {
    let v = Math.exp(-Math.pow(r - c, 2) / (2 * 1.3 * 1.3));
    if (r > center + 1) v *= Math.pow(.55, r - center - 1) * Math.min(4, Math.sqrt(L));
    if (r === 8) v *= .6;
    w.push(v);
    tot += v;
  }
  let x = Math.random() * tot, r = 1;
  for (let i = 0; i < 8; i++) { x -= w[i]; if (x <= 0) { r = i + 1; break; } }
  // 크기
  let sw = SIZES.map((s, i) => s.w * (i >= 2 ? Math.pow(L, .6) : 1) * (i >= 2 && TH.perfect ? 1.3 : 1) * (TH.super && i < 2 ? 0 : 1) * (i >= 2 ? (1 + advBonus('size')) * MOD.size : 1));
  let st = sw.reduce((p, q) => p + q, 0), sx = Math.random() * st, sz = 1;
  for (let i = 0; i < sw.length; i++) { sx -= sw[i]; if (sx <= 0) { sz = i; break; } }
  // 변이
  const mw = MUTS.map((m, i) => m.w * (i > 0 ? L * (1 + helperBonus('mut')) : 1) * (i === 4 && WX.kind === 'storm' ? 2 : 1) * (i === 3 && nightNow() ? 2 : 1) * (i > 0 ? (1 + advBonus('mut')) * MOD.mut : 1));
  let mt = mw.reduce((p, q) => p + q, 0), mx = Math.random() * mt, mu = 0;
  for (let i = 0; i < mw.length; i++) { mx -= mw[i]; if (mx <= 0) { mu = i; break; } }
  if (evt.k === 'rainbow' && evt.t > 0 && Math.random() < .25) mu = Math.max(mu, 4);
  return { id: uid(), a, r, sz, mu };
}
function animalTitle(an) {
  const d = animalDef(an), s = SIZES[an.sz], m = MUTS[an.mu];
  return (m.n ? m.n + ' ' : '') + (s.n ? s.n + ' ' : '') + d.n;
}
function finishCatch() {
  const an = TH.catchAn;
  TH.st = 'done';
  TH.runners.forEach(r => { if (!r.win) dropObj(r.m); });
  TH.runners = TH.runners.filter(r => r.win);
  if (TH.food3d) { scene.remove(TH.food3d); TH.food3d = null; }
  registerCatch(an);
  // 자동 던지기면 바로 넣고 계속
  const placed = autoPlace(an);
  const pal = friendCheck(an);
  TH.extra = pal ? [pal] : [];
  if (TH.auto && S.perk.auto) {
    toast(placed.msg, 1500);
    endThrow();
    return;
  }
  showCatchCard(an, placed);
}
function registerCatch(an) {
  S.caught++;
  quest('catch', 1);
  starAdd(an.r);
  candyGain(an);
  advOnCatch(an);
  if (an.r >= 5) quest('rare', 1);
  if (an.r === 8) S.myth++;
  if (an.sz === 4) S.gig++;
  if (MUTS[an.mu].id === 'rainbow') S.rain++;
  const key = an.a + '_' + an.r;
  const first = !S.dex[key];
  S.dex[key] = (S.dex[key] || 0) + 1;
  if (an.mu) S.dexMut[MUTS[an.mu].id] = (S.dexMut[MUTS[an.mu].id] || 0) + 1;
  an.first = first;
  traitGive(an);
  if (an.r >= 7 || an.sz >= 3 || an.mu >= 3) award(an.r === 8 || an.mu >= 4 ? 6 : 2);
  checkAch();
  if (first && areaDexDone(an.a)) setTimeout(() => { banner('📖 ' + AREAS[an.a].n + ' 도감 완성!', '#fde047', 2800); toast('모든 수입 +5% 영구 보너스!', 3000); }, 800);
}
// 기지 빈칸 → 보관함 → 팔기 순서로 넣어요
function autoPlace(an) {
  if (S.animals.length < slotCap()) { S.animals.push(an); spawnPlotAnimal(an); return { k: 'base', msg: '🏡 ' + animalTitle(an) + ' → 기지 (' + money(animalIncome(an)) + '/초)' }; }
  if (S.store.length < STORE_CAP) { S.store.push(an); return { k: 'store', msg: '📦 기지가 꽉 차서 보관함에 넣었어요' }; }
  const v = sellValue(an);
  S.money += v;
  S.earned += v;
  return { k: 'sold', msg: '💵 자리가 없어서 ' + money(v) + '에 팔았어요' };
}
function showCatchCard(an, placed) {
  const d = animalDef(an), rk = RANKS[an.r], m = MUTS[an.mu];
  const mutTxt = m.n ? (m.id === 'rainbow' ? `<span class="rainbowT">🌈 ${m.n} ×${m.m}</span>` : `<span style="color:${m.c}">✨ ${m.n} ×${m.m}</span>`) : '';
  const szTxt = SIZES[an.sz].n ? `📏 ${SIZES[an.sz].n} ×${SIZES[an.sz].m}` : '';
  $('catchCard').innerHTML = `<div id="pvHost" style="min-height:170px"><div class="big">${d.em}</div></div>
    <h2 style="margin:6px 0">${esc(animalTitle(an))}</h2>
    <span class="rar" style="background:${rk.c}">${rk.n} · ${an.r}순위</span>
    <span class="rar" style="background:#e2e8f0">${AREAS[an.a].em} ${AREAS[an.a].n}</span>
    <p style="margin:8px 0 2px;font-size:14px">${[szTxt, mutTxt].filter(Boolean).join(' · ')}</p>
    <p style="margin:4px 0;font-size:18px;color:#fef08a;font-weight:900">💵 ${money(animalIncome(an))} / 초</p>
    <p style="margin:2px 0;font-size:13px;opacity:.85">📏 ${fmtInt(TH.land ? TH.land.d : 0)} 스터드${TH.perfect ? ' · 🎯 완벽!' : ''}${an.first ? ' · 🆕 도감 등록!' : ''}</p>
    <p style="margin:6px 0;font-size:13px;color:#bbf7d0">${placed.msg}</p>
    ${catchExtraHtml(an)}
    <div class="ccbtns">
      ${placed.k !== 'sold' ? `<button class="btn y" id="ccSell" style="flex:1">💵 팔기 ${money(sellValue(an))}</button>` : ''}
      <button class="btn g" id="ccOk" style="flex:1">좋아요! (다시 던지기)</button>
    </div>`;
  $('ovInfo').classList.add('on');
  previewShow(an, $('pvHost'));
  if (an.r >= 7 || an.mu >= 3 || an.sz >= 3) bigJingle(); else jingle();
  setTimeout(() => animalCry(an), 400);
  const close = () => { $('ovInfo').classList.remove('on'); endThrow(); };
  $('ccOk').onclick = close;
  const sb = $('ccSell');
  if (sb) sb.onclick = () => {
    if (placed.k === 'base') removePlotAnimal(an.id);
    else S.store = S.store.filter(x => x.id !== an.id);
    sellAnimalValue(an);
    close();
  };
}
function endThrow() {
  TH.runners.forEach(r => dropObj(r.m));
  TH.runners = [];
  TH.st = 'idle';
  TH.fast = 1;
  TH.zones = [];
  rollZones();
  cam.mode = 'hub';
  cam.yaw = 0;
  camera.position.set(P.x, 12, P.z + 16);
  avatar.userData.hand.visible = true;
  $('throwBtn').classList.remove('busy');
  $('throwBtn').innerHTML = FOODS[S.food].em + '<small>던지기</small>';
  updateHud(true);
  saveNow();
  if (CUP.on && CUP.n >= CUP_N) cupFinish();
}

/* =====================================================================
   12. 효과
   ===================================================================== */
const fx = [];
function burst(x, y, z, col, n, sp) {
  for (let i = 0; i < n; i++) {
    const m = mesh(BOX, basic(col), .25, .25, .25, x, y, z);
    fx.push({ m, vx: rnd(-1, 1) * sp, vy: rnd(.5, 1.6) * sp, vz: rnd(-1, 1) * sp, t: 0, life: rnd(.5, .9) });
  }
}
function updateFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i];
    f.t += dt;
    if (f.vx !== undefined) {
      f.vy -= 16 * dt;
      f.m.position.x += f.vx * dt;
      f.m.position.y = Math.max(.1, f.m.position.y + f.vy * dt);
      f.m.position.z += f.vz * dt;
      f.m.rotation.x += dt * 6;
    }
    const k = 1 - f.t / f.life;
    if (f.shrink) f.m.scale.setScalar(Math.max(.01, .5 * k));
    else f.m.scale.setScalar(.25 * Math.max(.1, k));
    if (f.t >= f.life) { scene.remove(f.m); if (f.own) f.m.material.dispose(); fx.splice(i, 1); }
  }
}

/* =====================================================================
   13. 기지 동물 · 수입
   ===================================================================== */
const plotObjs = new Map();   // 동물 id → 3D
function spawnPlotAnimal(an) {
  const idx = S.animals.indexOf(an);
  if (idx < 0) return;
  const pad = padPos(idx);
  const m = buildAnimal(animalDef(an), { size: an.sz, mu: an.mu, scale: .62 });
  m.position.set(pad.x, .32, pad.z);
  m.rotation.y = Math.PI;
  scene.add(m);
  const tag = label((an.name ? an.name : animalDef(an).em) + ' ' + money(animalIncome(an)) + '/초', '#fef08a', 3.6);
  tag.position.y = (m.userData.top || 1.5) + 1.2 / m.userData.scale;
  tag.scale.multiplyScalar(1 / m.userData.scale);
  m.add(tag);
  plotObjs.set(an.id, { m, an, tag, x: pad.x, z: pad.z, hx: pad.x, hz: pad.z, face: Math.PI, wt: rnd(1, 4), go: false, ph: rnd(0, 6), popT: rnd(0, 3) });
}
function rebuildPlot() {
  plotObjs.forEach(o => dropObj(o.m));
  plotObjs.clear();
  teamRefresh();
  S.animals.forEach(spawnPlotAnimal);
}
function removePlotAnimal(id) {
  const i = S.animals.findIndex(a => a.id === id);
  if (i < 0) return null;
  const an = S.animals.splice(i, 1)[0];
  rebuildPlot();
  return an;
}
function sellAnimalValue(an) {
  const v = sellValue(an);
  S.money += v;
  S.earned += v;
  S.sold++;
  quest('sell', 1);
  coinSfx();
  toast('💵 ' + esc(animalTitle(an)) + ' → ' + money(v));
  return v;
}
// 수입 (매 프레임 조금씩)
let incAcc = 0, incShowT = 0;
function updateIncome(dt) {
  const ips = incomePerSec();
  const g = ips * dt;
  S.money += g;
  S.earned += g;
  incAcc += g;
  incShowT -= dt;
  // 동물 머리 위로 💵 이 톡톡
  plotObjs.forEach(o => {
    o.popT -= dt;
    if (o.popT <= 0) {
      o.popT = rnd(2.5, 4);
      if (dist2(o.x, o.z, camera.position.x, camera.position.z) < 70 && cam.mode === 'hub') floatAt((happyMul(o.an) > 1 ? '😍 +' : '+') + money(animalIncome(o.an) * 3), o.x, 3.2, o.z, happyMul(o.an) > 1 ? '#f9a8d4' : '#bbf7d0', 13);
    }
  });
}
function updatePlotAnimals(dt, t) {
  plotObjs.forEach(o => {
    if (!o.m.visible) return;
    const u = o.m.userData;
    o.wt -= dt;
    if (o.wt <= 0) { o.wt = rnd(2, 5); o.tx = o.hx + rnd(-1.6, 1.6); o.tz = o.hz + rnd(-2, 2); o.go = Math.random() < .5; }
    if (o.go) {
      const dx = o.tx - o.x, dz = o.tz - o.z, d = Math.hypot(dx, dz);
      if (d > .2) {
        const a = Math.atan2(dx, dz);
        o.face += angDiff(o.face, a) * Math.min(1, dt * 6);
        o.x += Math.sin(o.face) * 1.6 * dt;
        o.z += Math.cos(o.face) * 1.6 * dt;
        o.ph += dt * 9;
        animWalk(u, o.ph, 1);
      } else o.go = false;
    } else animIdle(u, t + o.hx);
    if (o.jump > 0) { o.jump -= dt; u.body.position.y = Math.abs(Math.sin(o.jump * 12)) * .5; }
    o.m.position.x = o.x;
    o.m.position.z = o.z;
    o.m.rotation.y = o.face + Math.PI;
  });
  const far = cam.mode !== 'hub';
  plotObjs.forEach(o => { o.m.visible = !far; });
}
// 오프라인 수입
function offlineEarn() {
  const away = (Date.now() - (S.lastT || Date.now())) / 1000;
  if (away < 60 || !S.animals.length) return;
  const cap = (S.perk.offline ? 86400 : 21600) + helperBonus('off') + labLv('off') * 3600 + advBonus('offline') * 3600;
  const sec = Math.min(cap, away);
  const g = incomePerSec() * sec;
  S.money += g;
  S.earned += g;
  setTimeout(() => {
    $('catchCard').innerHTML = `<div class="big">🌙</div><h2>다시 왔군요!</h2>
      <p style="font-size:15px">자리를 비운 <b>${fmtTime(away)}</b> 동안<br>동물들이 <b style="color:#fef08a;font-size:20px">${money(g)}</b> 를 벌었어요!</p>
      <p style="font-size:12px;opacity:.8">최대 ${+(cap / 3600).toFixed(1)}시간까지 쌓여요${S.perk.offline ? '' : ' (💎 루비 상점에서 24시간으로 늘릴 수 있어요)'}</p>
      <button class="btn g" id="offOk">받기!</button>`;
    $('ovInfo').classList.add('on');
    $('offOk').onclick = () => { $('ovInfo').classList.remove('on'); coinSfx(); };
  }, 900);
}

/* =====================================================================
   14. 철봉 훈련
   ===================================================================== */
let trainPh = 0, repT = 0, bonusT = 4, bonusOn = false, repCount = 0;
function startTrain(id) {
  if (TH.st !== 'idle') return;
  if (id === undefined) id = S.bar;
  if (id >= S.bars) return toast('🔒 아직 없는 철봉이에요 · 상점에서 사요');
  closeAll();
  S.bar = id;
  P.onBar = id;
  repCount = 0;
  bonusT = rnd(4, 6);
  $('trainBtn').classList.add('on');
  $('trainBtn').textContent = '✋ 그만하기';
  $('trainHud').style.display = 'block';
  // 카메라를 철봉 쪽으로
  const b = barSpots.find(s => s.id === id);
  if (b) { P.x = b.x; P.z = b.z + 3; cam.yaw = 0; }
  sfx(600, .1);
}
function stopTrain() {
  P.onBar = null;
  bonusOn = false;
  $('bonus').style.display = 'none';
  $('trainBtn').classList.remove('on');
  $('trainBtn').textContent = '💪 운동하기';
  $('trainHud').style.display = 'none';
  const b = barSpots.find(s => s.id === S.bar);
  if (b) { P.x = b.x; P.z = b.z + 3; }
}
function addXp(v) {
  S.xp += v;
  let up = 0;
  while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; up++; }
  if (up) {
    floatAt('⬆️ Lv.' + S.lvl, P.x, 6, P.z, '#fde047', 22);
    levelRing();
    sfx(880, .1); setTimeout(() => sfx(1320, .14), 80);
    if (S.lvl % 25 === 0) { banner('💪 레벨 ' + S.lvl + '!', '#fde047'); award(3); }
    checkAch();
  }
  return up;
}
function rep(bonus) {
  const xp = BARS[S.bar].xp * (S.perk.x2train ? 2 : 1) * (1 + S.reb * .1) * (1 + helperBonus('xp') + teamNow.coach) * (1 + resBonus('xp')) * (1 + advBonus('xp')) * (potOn('xp') ? 2 : 1) * (evt.k === 'train' && evt.t > 0 ? 2 : 1) * (bonus ? 5 : 1);
  addXp(xp);
  S.reps++;
  repCount++;
  quest('reps', 1);
  const b = barSpots.find(s => s.id === S.bar);
  if (b && Math.random() < .5) floatAt('+' + fmtN(xp) + ' XP', b.x + rnd(-1, 1), 8, b.z, bonus ? '#fde047' : '#93c5fd', bonus ? 20 : 13);
}
function updateTrain(dt) {
  if (P.onBar === null) return;
  trainPh += dt * 2;
  repT += dt;
  if (repT >= .5) { repT -= .5; rep(false); }
  bonusT -= dt;
  if (bonusT <= 0 && !bonusOn) {
    bonusOn = true;
    const el = $('bonus');
    el.style.display = 'block';
    el.style.left = rnd(innerWidth * .2, innerWidth * .7) + 'px';
    el.style.top = rnd(innerHeight * .25, innerHeight * .55) + 'px';
    setTimeout(() => { if (bonusOn) { bonusOn = false; el.style.display = 'none'; bonusT = rnd(4, 6); } }, 2200);
  }
  const need = xpNeed(S.lvl);
  $('repTxt').textContent = '💪 ' + repCount + '회';
  $('repSub').textContent = BARS[S.bar].n + ' · 1회 +' + fmtN(BARS[S.bar].xp * (S.perk.x2train ? 2 : 1)) + 'XP · 다음 레벨까지 ' + fmtN(Math.max(0, need - S.xp)) + 'XP';
}
function hitBonus() {
  if (!bonusOn) return;
  bonusOn = false;
  $('bonus').style.display = 'none';
  bonusT = rnd(4, 6);
  S.bonus++;
  quest('bonus', 1);
  rep(true);
  sfx(1200, .1); setTimeout(() => sfx(1600, .12), 70);
}

/* =====================================================================
   15. 이벤트 · 출석 · 퀘스트 · 업적
   ===================================================================== */
const EVENTS = [
  { k: 'gold', n: '💰 황금 시간', d: '모든 수입 2배', t: 120 },
  { k: 'luck', n: '🍀 행운 폭풍', d: '행운 3배', t: 120 },
  { k: 'train', n: '💪 근육 축제', d: '철봉 경험치 2배', t: 120 },
  { k: 'rainbow', n: '🌈 무지개 비', d: '무지개 변이가 잘 나와요', t: 90 }
];
const evt = { k: '', t: 0, next: 240 };
function updateEvent(dt) {
  if (evt.t > 0) {
    evt.t -= dt;
    const e = EVENTS.find(x => x.k === evt.k);
    $('evt').style.display = 'block';
    $('evt').textContent = e.n + ' · ' + Math.ceil(evt.t) + '초 · ' + e.d;
    if (evt.t <= 0) { evt.k = ''; $('evt').style.display = 'none'; }
    return;
  }
  evt.next -= dt;
  if (evt.next <= 0) {
    evt.next = rnd(300, 480);
    const e = pick(EVENTS);
    evt.k = e.k;
    evt.t = e.t;
    banner(e.n + '!', '#fde047', 2600);
    toast(e.d + ' (' + e.t + '초)', 2600);
    bigJingle();
  }
}
function dailyCheck() {
  const d = new Date().toISOString().slice(0, 10);
  if (S.daily === d) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  S.streak = S.daily === y ? Math.min(7, S.streak + 1) : 1;
  S.daily = d;
  const g = Math.max(100, incomePerSec() * 120 * S.streak);
  S.money += g;
  S.earned += g;
  if (S.streak >= 7) { S.luckUntil = Math.max(Date.now(), S.luckUntil) + 600000; S.luckMul = Math.max(S.luckMul, 2); }
  setTimeout(() => {
    banner('🎁 출석 ' + S.streak + '일째!', '#fde047', 2800);
    toast('💵 ' + money(g) + (S.streak >= 7 ? ' + 🍀 행운 2배 10분' : ''), 3200);
  }, 2400);
}
function ensureQuests() {
  const d = new Date().toISOString().slice(0, 10);
  if (S.q && S.q.d === d) return;
  const pool = QUESTS.slice().sort(() => Math.random() - .5).slice(0, 4);
  S.q = { d, list: pool.map(q => { const i = ri(0, 2); return { k: q.k, need: q.goal[i], got: 0, tier: i, done: 0 }; }) };
}
function quest(k, v) {
  ensureQuests();
  for (const q of S.q.list) {
    if (q.k !== k || q.done || q.got >= q.need) continue;
    q.got = Math.min(q.need, q.got + v);
    if (q.got >= q.need) {
      const d = QUESTS.find(x => x.k === k);
      toast('📜 퀘스트 달성: ' + d.em + ' ' + d.n + '! 퀘스트에서 보상을 받아요', 2800);
      sfx(1200, .12);
    }
  }
  $('qDot').classList.toggle('on', S.q.list.some(q => !q.done && q.got >= q.need));
}
function questReward(q) { return Math.max(200, incomePerSec() * [60, 150, 360][q.tier]); }
function claimQuest(i) {
  const q = S.q.list[i];
  if (!q || q.done || q.got < q.need) return;
  q.done = 1;
  const g = questReward(q);
  S.money += g;
  S.earned += g;
  jingle();
  toast('📜 보상 ' + money(g));
  if (S.q.list.every(x => x.done)) {
    S.luckUntil = Math.max(Date.now(), S.luckUntil) + 900000;
    S.luckMul = Math.max(S.luckMul, 2);
    banner('🎉 오늘의 퀘스트 완료!', '#fde047');
    toast('🍀 행운 2배 15분 보너스!', 3000);
    award(4);
  }
  $('qDot').classList.toggle('on', S.q.list.some(x => !x.done && x.got >= x.need));
  saveNow();
}
function achVal(k) {
  if (k === 'caught') return S.caught;
  if (k === 'area') return S.bestArea;
  if (k === 'lvl') return S.lvl;
  if (k === 'gig') return S.gig;
  if (k === 'rain') return S.rain;
  if (k === 'myth') return S.myth;
  if (k === 'dex') return Object.keys(S.dex).length;
  if (k === 'reb') return S.reb;
  return 0;
}
function checkAch() {
  for (const a of ACHS) {
    if (S.ach[a.id]) continue;
    if (achVal(a.k) >= a.v) {
      S.ach[a.id] = 1;
      setTimeout(() => { banner('🏅 ' + a.n, '#fde047', 2400); toast('업적 달성: ' + a.d); jingle(); }, 300);
      award(2);
    }
  }
}

/* =====================================================================
   16. 창 (상점 · 기지 · 알 · 도감 · 퀘스트 · 메뉴 · ♦)
   ===================================================================== */
function anyPanel() { return !!document.querySelector('.ov.on'); }
function closeAll() { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); }
document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => closeAll(); });
function openPanel(n, arg) {
  if (TH.st !== 'idle') return;
  closeAll();
  $('ov' + n).classList.add('on');
  if (n === 'Shop') { if (arg) shopTab = arg; renderShop(); }
  if (n === 'Base') renderBase();
  if (n === 'Egg') renderEgg();
  if (n === 'Dex') renderDex();
  if (n === 'Quest') renderQuest();
  if (n === 'Rank') renderRank();
  if (n === 'Menu') renderMenu();
  if (n === 'Rb') renderRb();
  if (n === 'Adv') renderAdv();
  if (n === 'Town') renderTown();
  if (n === 'Style') renderStyle();
  if (n === 'Goal') renderGoal();
  sfx(700, .04);
}
function refreshOpen() {
  if ($('ovShop').classList.contains('on')) renderShop();
  if ($('ovBase').classList.contains('on')) renderBase();
  if ($('ovEgg').classList.contains('on')) renderEgg();
  if ($('ovRb').classList.contains('on')) renderRb();
}
function spend(p) {
  if (S.money < p) { toast('💵 돈이 부족해요 (' + money(p) + ' 필요)'); sfx(160, .15, 'square'); return false; }
  S.money -= p;
  coinSfx();
  return true;
}
/* ---------- 상점 ---------- */
let shopTab = 'food';
function renderShop() {
  const tabs = [['food', '🥕 먹이'], ['bar', '💪 철봉'], ['plot', '🏡 기지 확장'], ['pot', '🧪 물약'], ['helper', '🐕 도우미'], ['trail', '✨ 꼬리']];
  let h = `<div class="stats"><span>💵 ${money(S.money)}</span><span>💪 Lv.${S.lvl} · ${fmtInt(throwPower())}~${fmtInt(throwPower() + 20)} 스터드</span></div>`;
  h += `<div class="tabs">${tabs.map(([k, n]) => `<button data-st="${k}" class="${shopTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (shopTab === 'food') {
    h += '<p style="font-size:12px;opacity:.85;text-align:center;margin:0 0 4px">먹이마다 잘 끌어오는 지역이 있어요. 그 지역 뒤쪽(먼 곳)에 떨어질수록 희귀한 동물이 와요</p>';
    let shownLocked = 0;
    FOODS.forEach(f => {
      const own = !!S.foods[f.id], eq = S.food === f.id;
      if (!own && f.id > 0 && !S.foods[f.id - 1]) { if (shownLocked++ > 1) return; }
      const ar = AREAS[f.a];
      const target = ['2순위', '5순위', '8순위(최고)'][f.t];
      h += `<div class="row"><div class="em">${f.em}</div><div class="tx"><b><span style="color:${FRAR[f.rar].c}">${FRAR[f.rar].n}</span> ${f.n}</b><small>${ar.em} ${ar.n}용 · ${target} 동물을 끌어요</small></div>
        ${eq ? '<button class="dis">사용 중</button>' : own ? `<button class="eq" data-fe="${f.id}">사용</button>` : `<button data-fb="${f.id}" class="${S.money >= f.price ? '' : 'dis'}">${f.price ? money(f.price) : '무료'}</button>`}</div>`;
    });
  } else if (shopTab === 'bar') {
    h += '<p style="font-size:12px;opacity:.85;text-align:center;margin:0 0 4px">철봉에서 0.5초마다 1회! ⭐ 보너스를 누르면 5배. 레벨 1당 5스터드 더 멀리</p>';
    BARS.forEach((b, i) => {
      if (i > S.bars + 1) return;
      const own = i < S.bars, eq = S.bar === i;
      h += `<div class="row"><div class="em" style="color:${BARCOL[i % BARCOL.length]}">🏋️</div><div class="tx"><b>${b.n}</b><small>1회 +${fmtN(b.xp)} XP${S.perk.x2train ? ' (×2)' : ''}</small></div>
        ${eq ? `<button class="eq" data-tr="${i}">운동하기</button>` : own ? `<button class="eq" data-tr="${i}">이걸로 운동</button>` : i === S.bars ? `<button data-bb="${i}" class="${S.money >= b.price ? '' : 'dis'}">${money(b.price)}</button>` : '<button class="dis">🔒</button>'}</div>`;
    });
  } else if (shopTab === 'pot') {
    h += renderPotions();
  } else if (shopTab === 'helper') {
    h += renderHelpers();
  } else if (shopTab === 'trail') {
    h += renderTrails();
  } else {
    const cap = slotCap();
    h += `<div class="row"><div class="em">🏡</div><div class="tx"><b>기지 칸 ${cap}칸</b><small>동물 ${S.animals.length}/${cap} · 보관함 ${S.store.length}/${STORE_CAP}</small></div></div>`;
    if (S.slotUp < SLOT_MAX_UP) h += `<div class="row"><div class="em">➕</div><div class="tx"><b>기지 +2칸 (${S.slotUp + 1}/${SLOT_MAX_UP})</b><small>동물을 더 많이 두면 수입이 늘어요</small></div><button data-plot="1" class="${S.money >= slotUpPrice() ? '' : 'dis'}">${money(slotUpPrice())}</button></div>`;
    else h += '<p style="text-align:center">🏡 기지를 최대로 넓혔어요!</p>';
    if (!S.perk.slots) h += '<div class="row"><div class="em">💎</div><div class="tx"><b>기지 +10칸</b><small>루비 상점 영구 패스</small></div><button class="rb" data-gorb="1">♦ 보기</button></div>';
  }
  $('shopBody').innerHTML = h;
  const q = s => $('shopBody').querySelectorAll(s);
  q('[data-st]').forEach(b => { b.onclick = () => { shopTab = b.dataset.st; renderShop(); }; });
  q('[data-fe]').forEach(b => { b.onclick = () => { S.food = +b.dataset.fe; setHandFood(); updateHud(true); renderShop(); saveNow(); }; });
  q('[data-fb]').forEach(b => { b.onclick = () => {
    const f = FOODS[+b.dataset.fb];
    if (!spend(f.price)) return;
    S.foods[f.id] = 1;
    S.food = f.id;
    setHandFood();
    toast(f.em + ' ' + f.n + ' 구매! 바로 사용해요');
    updateHud(true);
    renderShop();
    saveNow();
  }; });
  q('[data-bb]').forEach(b => { b.onclick = () => {
    const i = +b.dataset.bb;
    if (!spend(BARS[i].price)) return;
    S.bars = i + 1;
    S.bar = i;
    buildBars();
    toast('🏋️ ' + BARS[i].n + ' 구매!');
    jingle();
    renderShop();
    saveNow();
  }; });
  q('[data-tr]').forEach(b => { b.onclick = () => startTrain(+b.dataset.tr); });
  q('[data-plot]').forEach(b => { b.onclick = () => {
    if (!spend(slotUpPrice())) return;
    S.slotUp++;
    buildPads();
    rebuildPlot();
    toast('🏡 기지가 ' + slotCap() + '칸이 됐어요!');
    jingle();
    pullFromStore();
    renderShop();
    saveNow();
  }; });
  q('[data-gorb]').forEach(b => { b.onclick = () => openPanel('Rb'); });
  q('[data-pot]').forEach(b => { b.onclick = () => drinkPotion(b.dataset.pot); });
  if (shopTab === 'helper') bindHelpers($('shopBody'));
  if (shopTab === 'trail') bindTrails($('shopBody'));
}
function pullFromStore() {
  // 빈칸이 생기면 보관함에서 가장 비싼 동물을 꺼내요
  let moved = 0;
  while (S.animals.length < slotCap() && S.store.length) {
    S.store.sort((a, b) => baseIncome(b) - baseIncome(a));
    S.animals.push(S.store.shift());
    moved++;
  }
  if (moved) { rebuildPlot(); toast('📦 보관함에서 ' + moved + '마리를 기지로 옮겼어요'); }
}
/* ---------- 기지 ---------- */
let baseTab = 'base';
function animalRow(an, where, i) {
  const d = animalDef(an), rk = RANKS[an.r], m = MUTS[an.mu];
  const mt = m.n ? (m.id === 'rainbow' ? '<span class="rainbowT">무지개</span> ' : `<span style="color:${m.c}">${m.n}</span> `) : '';
  return `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${an.name ? '「' + esc(an.name) + '」 ' : ''}${mt}${esc((SIZES[an.sz].n ? SIZES[an.sz].n + ' ' : '') + d.n)}${(an.lv || 1) > 1 ? ' <span style="color:#fde047">Lv.' + an.lv + '</span>' : ''}${animalBadge(an)}</b><small><span style="color:${rk.c}">${rk.n}</span> · ${an.k === 'pumpkin' ? '🎃 특별' : AREAS[an.a].em + ' ' + AREAS[an.a].n} · 💵 ${money(animalIncome(an))}/초</small></div>
    ${where === 'store' ? `<button class="eq" data-take="${i}">기지로</button>` : `${(an.lv || 1) < ANIMAL_MAX_LV ? `<button data-lvu="${i}" title="레벨업">⬆️${money(lvPrice(an))}</button>` : ''}<button class="eq" data-nm="${i}" title="이름">🏷️</button><button class="eq" data-put="${i}">보관</button>`}<button class="red" data-sell="${where}:${i}">${money(sellValue(an))}</button></div>`;
}
function renderBase() {
  const tabs = [['base', '🏡 기지 (' + S.animals.length + '/' + slotCap() + ')'], ['store', '📦 보관함 (' + S.store.length + '/' + STORE_CAP + ')'], ['fuse', '🧬 합성 (' + fuseGroups().length + ')'], ['team', '🤝 팀 (' + Object.keys(teamNow.active).length + ')']];
  let h = `<div class="stats"><span>💵 ${money(S.money)}</span><span>📈 ${money(incomePerSec())}/초</span><span>✖️ 보너스 ×${globalMul().toFixed(2)}</span></div>`;
  h += `<div class="tabs">${tabs.map(([k, n]) => `<button data-bt="${k}" class="${baseTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (baseTab === 'team') {
    $('baseBody').innerHTML = h + renderTeams();
    $('baseBody').querySelectorAll('[data-bt]').forEach(b => { b.onclick = () => { baseTab = b.dataset.bt; renderBase(); }; });
    $('baseBody').querySelectorAll('[data-team]:not(.dis)').forEach(b => { b.onclick = () => { if (teamFill(b.dataset.team)) renderBase(); }; });
    return;
  }
  if (baseTab === 'fuse') {
    h += renderFuse();
    $('baseBody').innerHTML = h;
    $('baseBody').querySelectorAll('[data-bt]').forEach(b => { b.onclick = () => { baseTab = b.dataset.bt; renderBase(); }; });
    const gs = fuseGroups();
    $('baseBody').querySelectorAll('[data-fu]').forEach(b => { b.onclick = () => { doFuse(gs[+b.dataset.fu]); renderBase(); }; });
    return;
  }
  const list = baseTab === 'base' ? S.animals : S.store;
  const order = list.map((an, i) => [an, i]).sort((a, b) => baseIncome(b[0]) - baseIncome(a[0]));
  if (!list.length) h += `<p style="text-align:center;opacity:.85">${baseTab === 'base' ? '아직 동물이 없어요. 먹이를 던져서 잡아요!' : '보관함이 비어 있어요'}</p>`;
  order.forEach(([an, i]) => { h += animalRow(an, baseTab, i); });
  if (list.length > 1) {
    h += `<button class="btn y" id="sellWeak">💵 ${baseTab === 'base' ? '기지' : '보관함'}에서 약한 동물 절반 팔기</button>`;
    if (baseTab === 'store') h += '<button class="btn r" id="sellAllStore">💵 보관함 모두 팔기</button>';
  }
  if (baseTab === 'base') h += '<button class="btn g" id="bestSwap">🔄 가장 비싼 동물로 기지 채우기</button>';
  h += '<p style="font-size:12px;opacity:.8;text-align:center">동물을 팔면 1초 수입의 20배를 받아요. 기지에 있는 동물만 돈을 벌어요</p>';
  $('baseBody').innerHTML = h;
  const q = s => $('baseBody').querySelectorAll(s);
  q('[data-bt]').forEach(b => { b.onclick = () => { baseTab = b.dataset.bt; renderBase(); }; });
  q('[data-put]').forEach(b => { b.onclick = () => {
    if (S.store.length >= STORE_CAP) return toast('보관함이 가득 찼어요');
    const an = S.animals.splice(+b.dataset.put, 1)[0];
    S.store.push(an);
    rebuildPlot();
    renderBase();
    saveNow();
  }; });
  q('[data-nm]').forEach(b => { b.onclick = () => renameAnimal(S.animals[+b.dataset.nm]); });
  q('[data-lvu]').forEach(b => { b.onclick = () => { levelUpAnimal(S.animals[+b.dataset.lvu]); renderBase(); }; });
  q('[data-take]').forEach(b => { b.onclick = () => {
    if (S.animals.length >= slotCap()) return toast('기지가 가득 찼어요 · 먼저 보관하거나 팔아요');
    const an = S.store.splice(+b.dataset.take, 1)[0];
    S.animals.push(an);
    rebuildPlot();
    renderBase();
    saveNow();
  }; });
  q('[data-sell]').forEach(b => { b.onclick = () => {
    const [w, i] = b.dataset.sell.split(':');
    const list2 = w === 'store' ? S.store : S.animals;
    const an = list2[+i];
    if (!an) return;
    if (an.r >= 7 || an.mu >= 3 || an.sz >= 3 || an.k === 'pumpkin') return confirmSell(an, w, +i);
    list2.splice(+i, 1);
    if (w !== 'store') rebuildPlot();
    sellAnimalValue(an);
    renderBase();
    saveNow();
  }; });
  const sw = $('sellWeak');
  if (sw) sw.onclick = () => {
    const l = baseTab === 'base' ? S.animals : S.store;
    l.sort((a, b) => baseIncome(a) - baseIncome(b));
    const n = Math.floor(l.length / 2);
    let tot = 0;
    const keep = [];
    l.forEach((an, i) => { if (i < n && an.r < 7 && an.mu < 3 && an.sz < 3) { tot += sellValue(an); S.sold++; } else keep.push(an); });
    if (baseTab === 'base') { S.animals = keep; rebuildPlot(); pullFromStore(); } else S.store = keep;
    S.money += tot;
    S.earned += tot;
    coinSfx();
    toast('💵 ' + money(tot) + ' (전설·변이·큰 동물은 남겨요)');
    renderBase();
    saveNow();
  };
  const sa = $('sellAllStore');
  if (sa) sa.onclick = () => {
    let tot = 0;
    S.store.forEach(an => { tot += sellValue(an); S.sold++; });
    S.store = [];
    S.money += tot;
    S.earned += tot;
    coinSfx();
    toast('💵 보관함을 모두 팔았어요: ' + money(tot));
    renderBase();
    saveNow();
  };
  const bs = $('bestSwap');
  if (bs) bs.onclick = () => {
    const all = S.animals.concat(S.store).sort((a, b) => baseIncome(b) - baseIncome(a));
    S.animals = all.slice(0, slotCap());
    S.store = all.slice(slotCap(), slotCap() + STORE_CAP);
    rebuildPlot();
    toast('🔄 가장 좋은 동물들로 기지를 채웠어요');
    renderBase();
    saveNow();
  };
}
function confirmSell(an, w, i) {
  $('catchCard').innerHTML = `<div class="big">${animalDef(an).em}</div><h2>정말 팔까요?</h2><p>${esc(animalTitle(an))}<br>💵 ${money(sellValue(an))}</p><button class="btn r" id="csY">팔기</button><button class="btn" id="csN">취소</button>`;
  $('ovInfo').classList.add('on');
  $('csY').onclick = () => {
    const l = w === 'store' ? S.store : S.animals;
    const idx = l.indexOf(an);
    if (idx >= 0) l.splice(idx, 1);
    if (w !== 'store') rebuildPlot();
    sellAnimalValue(an);
    $('ovInfo').classList.remove('on');
    renderBase();
    saveNow();
  };
  $('csN').onclick = () => $('ovInfo').classList.remove('on');
}
/* ---------- 알 ---------- */
function renderEgg() {
  let h = `<div class="stats"><span>💵 ${money(S.money)}</span><span>🍀 행운 ×${luck().toFixed(1)}</span></div>`;
  h += '<h3>🥚 지역 알 (돈)</h3><p style="font-size:12px;opacity:.85;margin:0">그 지역 동물이 무작위로 나와요 · 갔던 지역 알만 살 수 있어요</p>';
  EGGS.forEach(e => {
    if (e.a > S.bestArea + 1) return;
    const lock = e.a > S.bestArea;
    h += `<div class="row" style="${lock ? 'opacity:.5' : ''}"><div class="em">🥚</div><div class="tx"><b>${AREAS[e.a].em} ${e.n}</b><small>${ANIMALS[e.a].map(x => x.em).join('')}</small></div>${lock ? '<button class="dis">🔒</button>' : `<button data-egg="${e.id}" class="${S.money >= e.price ? '' : 'dis'}">${money(e.price)}</button>`}</div>`;
  });
  h += '<h3>💎 특별한 알 (루비)</h3>';
  RBEGGS.forEach(e => {
    const own = S.eggs[e.id] || 0;
    h += `<div class="row"><div class="em">${e.id === 'lucky' ? '🍀' : '🌈'}</div><div class="tx"><b>${e.n}</b><small>${e.t}${own ? ' · 보유 ' + own + '개' : ''}</small></div><div style="display:flex;flex-direction:column;gap:4px">${own ? `<button class="eq" data-open="${e.id}">열기</button>` : ''}<button class="rb" data-rbk="${e.id}">♦ ${e.rb}</button></div></div>`;
  });
  $('eggBody').innerHTML = h;
  const q = s => $('eggBody').querySelectorAll(s);
  q('[data-egg]').forEach(b => { b.onclick = () => {
    const e = EGGS.find(x => x.id === b.dataset.egg);
    if (!spend(e.price)) return;
    hatchArea(e.a);
  }; });
  q('[data-open]').forEach(b => { b.onclick = () => openSpecialEgg(b.dataset.open); });
  q('[data-rbk]').forEach(b => { b.onclick = () => rbBuy(b.dataset.rbk); });
}
function hatchArea(a) {
  const w = [30, 25, 18, 12, 7, 4, 2.5, 1.5];
  const L = luck();
  let tot = 0;
  const ww = w.map((v, i) => { const x = v * (i >= 4 ? Math.min(6, L) : 1); tot += x; return x; });
  let x = Math.random() * tot, r = 1;
  for (let i = 0; i < 8; i++) { x -= ww[i]; if (x <= 0) { r = i + 1; break; } }
  const an = rollCatch(a, .5, { a: 99, t: 0 });
  an.r = r;
  eggReveal(an, '🥚');
}
function bestAnimal() {
  let best = null;
  for (const an of S.animals.concat(S.store)) if (!best || baseIncome(an) > baseIncome(best)) best = an;
  return best;
}
function openSpecialEgg(id) {
  if (!(S.eggs[id] > 0)) return;
  S.eggs[id]--;
  let an;
  if (id === 'lucky') {
    const b = bestAnimal() || { a: Math.max(0, S.bestArea), r: 4, sz: 1, mu: 0 };
    if (Math.random() < .01) an = { id: uid(), k: 'pumpkin', a: b.a, r: 8, sz: 3, mu: 0, boost: 25 };
    else {
      const k = ri(1, 9);
      an = { id: uid(), a: b.a, r: b.r, sz: b.sz, mu: b.mu, boost: (b.boost || 1) * k };
    }
  } else {
    const a = clamp(S.bestArea, 0, NA - 1);
    an = rollCatch(a, .6, { a: 99, t: 0 });
    an.mu = 4;
    an.sz = 4;
  }
  eggReveal(an, id === 'lucky' ? '🍀' : '🌈');
  saveNow();
}
function eggReveal(an, em) {
  closeAll();
  registerCatch(an);
  const placed = autoPlace(an);
  $('catchCard').innerHTML = `<div class="big" id="eggBig">${em}</div><h2 id="eggTitle">부화 중…</h2><div id="eggRest"></div>`;
  $('ovInfo').classList.add('on');
  let n = 0;
  const shake = setInterval(() => {
    n++;
    const el = $('eggBig');
    if (el) el.style.transform = `rotate(${n % 2 ? 18 : -18}deg) scale(${1 + n * .04})`;
    sfx(400 + n * 60, .06);
    if (n >= 8) {
      clearInterval(shake);
      const d = animalDef(an), rk = RANKS[an.r];
      $('eggBig').style.transform = '';
      $('eggBig').textContent = d.em;
      $('eggTitle').textContent = animalTitle(an) + (an.boost > 1 ? ' ×' + (an.boost % 1 ? an.boost.toFixed(1) : an.boost) : '');
      previewShow(an, $('eggBig').parentNode.insertBefore(document.createElement('div'), $('eggBig')));
      $('eggBig').style.display = 'none';
      $('eggRest').innerHTML = `<span class="rar" style="background:${rk.c}">${rk.n}</span><p style="font-size:18px;color:#fef08a;font-weight:900">💵 ${money(animalIncome(an))}/초</p><p style="font-size:13px;color:#bbf7d0">${placed.msg}</p><button class="btn g" id="eggOk">좋아요!</button>`;
      bigJingle();
      $('eggOk').onclick = () => { $('ovInfo').classList.remove('on'); saveNow(); };
    }
  }, 160);
}
/* ---------- 도감 ---------- */
let dexArea = 0;
function renderDex() {
  const total = Object.keys(S.dex).length;
  let h = `<p style="text-align:center;margin:0 0 6px">${total}/136종 발견 · 완성한 지역마다 모든 수입 +5% (지금 ×${dexBonus().toFixed(2)})</p>`;
  h += `<div class="tabs">${AREAS.map((ar, a) => `<button data-da="${a}" class="${dexArea === a ? 'on' : ''}">${ar.em} ${areaDexDone(a) ? '✅' : ''}</button>`).join('')}</div>`;
  const ar = AREAS[dexArea];
  h += `<h3>${ar.em} ${ar.n} · ${fmtInt(ar.start)} 스터드부터</h3><div class="agrid">`;
  ANIMALS[dexArea].forEach((d, i) => {
    const n = S.dex[dexArea + '_' + (i + 1)];
    const rk = RANKS[i + 1];
    h += `<div class="ac ${n ? '' : 'lock'}"><span class="tag" style="color:${rk.c}">${i + 1}</span><div class="e">${n ? d.em : '❔'}</div><b style="color:${n ? rk.c : '#94a3b8'}">${n ? d.n : '???'}</b>${rk.n}${n ? '<br>' + n + '마리' : ''}<br><small>${money(U(dexArea) * rk.m)}/초</small></div>`;
  });
  h += '</div>' + renderDexRewards() + '<h3>✨ 변이 도감</h3><div class="agrid">';
  MUTS.slice(1).forEach(m => {
    const n = S.dexMut[m.id];
    h += `<div class="ac ${n ? '' : 'lock'}"><div class="e" style="color:${m.c === 'rainbow' ? '#f472b6' : m.c}">✨</div><b>${n ? m.n : '???'}</b>×${m.m}${n ? '<br>' + n + '마리' : ''}</div>`;
  });
  h += '</div>';
  $('dexBody').innerHTML = h;
  $('dexBody').querySelectorAll('[data-da]').forEach(b => { b.onclick = () => { dexArea = +b.dataset.da; renderDex(); }; });
  $('dexBody').querySelectorAll('[data-dxr]').forEach(b => { b.onclick = () => { claimDexReward(+b.dataset.dxr); renderDex(); }; });
}
/* ---------- 퀘스트 ---------- */
let questTab = 'q';
function renderQuest() {
  ensureQuests();
  const tabs = [['q', '📜 퀘스트'], ['pass', '⭐ 별 패스'], ['ach', '🏅 업적']];
  let h = `<div class="tabs">${tabs.map(([k, n]) => `<button data-qt="${k}" class="${questTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (questTab === 'pass') { h += renderPass(); $('questBody').innerHTML = h; bindQuestTabs(); $('questBody').querySelectorAll('[data-pass]').forEach(b => { b.onclick = () => { claimPass(+b.dataset.pass); renderQuest(); }; }); return; }
  if (questTab === 'ach') { ACHS.forEach(a => { const ok = S.ach[a.id]; h += `<div class="row" style="${ok ? '' : 'opacity:.6'}"><div class="em">${ok ? '🏅' : '🔒'}</div><div class="tx"><b>${a.n}</b><small>${a.d} · ${fmtInt(Math.min(achVal(a.k), a.v))}/${fmtInt(a.v)}</small></div></div>`; }); $('questBody').innerHTML = h; bindQuestTabs(); return; }
  h += '<h3>📜 오늘의 퀘스트</h3>';
  S.q.list.forEach((q, i) => {
    const d = QUESTS.find(x => x.k === q.k);
    h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${d.n} ${fmtInt(q.need)}</b><small>${fmtInt(q.got)}/${fmtInt(q.need)} · 보상 ${money(questReward(q))}</small></div>${q.done ? '<button class="dis">완료</button>' : `<button data-q="${i}" class="${q.got >= q.need ? '' : 'dis'}">받기</button>`}</div>`;
  });
  h += '<p style="font-size:12px;opacity:.8;text-align:center">4개를 모두 끝내면 🍀 행운 2배 15분!</p>';
  $('questBody').innerHTML = h;
  bindQuestTabs();
  $('questBody').querySelectorAll('[data-q]').forEach(b => { b.onclick = () => { claimQuest(+b.dataset.q); renderQuest(); }; });
}
/* ---------- 순위 ---------- */
function renderRank() {
  $('rankBody').innerHTML = '<p style="text-align:center;opacity:.8">불러오는 중…</p>';
  if (!inFrame) { $('rankBody').innerHTML = '<p style="text-align:center;opacity:.8">플록스랜드에서 접속하면 순위를 볼 수 있어요</p>'; return; }
  try { parent.postMessage({ type: 'sablox-rank-request', game: 'feedthrow', name: user && user.name, stats: rankStats() }, '*'); } catch (e) { /* 무시 */ }
}
/* ---------- 메뉴 (환생 · 설정 · 도움말) ---------- */
const REB_AREA = 4;
function rebCost() { return U(REB_AREA + S.reb) * 4e5; }
function renderMenu() {
  const canReb = S.bestArea >= REB_AREA + Math.min(S.reb, NA - REB_AREA - 1) && S.money >= rebCost();
  let h = `<div class="stats"><span>🐾 잡은 동물 ${fmtInt(S.caught)}</span><span>🥕 던진 횟수 ${fmtInt(S.throws)}</span><span>🎯 완벽 ${fmtInt(S.perfects)}</span><span>📏 최고 ${fmtInt(S.best)} 스터드</span><span>💵 총 수입 ${money(S.earned)}</span><span>💪 운동 ${fmtInt(S.reps)}회</span></div>`;
  h += `<h3>🌀 환생 (${S.reb}회)</h3>
    <p style="font-size:13px;line-height:1.6;margin:0">돈·동물·레벨·먹이·철봉·기지 확장이 처음으로 돌아가요.<br>대신 <b>수입 +50%</b>, <b>철봉 경험치 +10%</b>, <b>행운 +10%</b>가 영원히 쌓여요! (도감·업적·루비 패스는 그대로)</p>
    <div class="row"><div class="em">🌀</div><div class="tx"><b>다음 환생 조건</b><small>${AREAS[Math.min(NA - 1, REB_AREA + Math.min(S.reb, NA - REB_AREA - 1))].em} ${AREAS[Math.min(NA - 1, REB_AREA + Math.min(S.reb, NA - REB_AREA - 1))].n}까지 던지기 + ${money(rebCost())}</small></div><button id="doReb" class="${canReb ? 'red' : 'dis'}">환생</button></div>`;
  h += `<h3>⚙️ 설정</h3>
    <div class="row"><div class="em">🔊</div><div class="tx"><b>소리</b></div><button id="setSnd" class="eq">${S.set.sound ? '켜짐' : '꺼짐'}</button></div>
    <div class="row"><div class="em">🖼️</div><div class="tx"><b>그래픽</b><small>느리면 '빠르게'로 바꿔요</small></div><button id="setQ" class="eq">${S.set.quality ? '예쁘게' : '빠르게'}</button></div>
    <div class="row"><div class="em">📸</div><div class="tx"><b>사진 찍기</b><small>지금 화면을 그림 파일로 저장해요 (P 키)</small></div><button id="setP" class="eq">찰칵</button></div>
    <div class="row"><div class="em">🎵</div><div class="tx"><b>배경 음악</b></div><button id="setM" class="eq">${S.set.music ? '켜짐' : '꺼짐'}</button></div>`;
  h += `<h3>🎯 미니게임</h3><div class="row"><div class="em">🎯</div><div class="tx"><b>과녁 맞히기</b><small>8번 던져서 움직이는 과녁을 맞혀요 · 최고 ${S.carnBest || 0}점</small></div><button id="goCarn">시작</button></div>`;
  h += `<h3>🎁 코드 입력</h3><div class="row"><input id="codeIn" placeholder="코드를 입력해요" style="flex:1;padding:9px;border-radius:10px;border:0;font-size:14px;font-weight:800"><button id="codeGo">받기</button></div><p style="font-size:11px;opacity:.7;margin:0">힌트: FloxLand · THROW · MUSCLE · ANIMAL</p>`;
  h += `<h3>📊 기록</h3><div class="stats">
    <span>🧬 합성 ${fmtInt(S.fused || 0)}회</span>
    <span>🤝 교환 ${fmtInt(S.trades || 0)}회</span>
    <span>🧭 원정 ${fmtInt(S.expCount || 0)}회</span>
    <span>🤺 대결 ${fmtInt(S.duelW || 0)}승/${fmtInt(S.duelP || 0)}판</span>
    <span>🎯 과녁 최고 ${fmtInt(S.carnBest || 0)}점</span>
    <span>💵 판 동물 ${fmtInt(S.sold)}마리</span>
    <span>⭐ 별 ${fmtInt(S.star || 0)}</span>
    <span>🌈 무지개 ${fmtInt(S.rain)} · 초거대 ${fmtInt(S.gig)} · 신화 ${fmtInt(S.myth)}</span>
  </div>`;
  h += `<h3>🔬 연구 · 통계</h3><div class="row"><div class="em">🔬</div><div class="tx"><b>연구소</b><small>연구 ${labTotal()}단계 · 영구 보너스</small></div><button id="goLab">열기</button></div><div class="row"><div class="em">📊</div><div class="tx"><b>동물 통계</b><small>등급별 보유와 플레이 기록</small></div><button id="goStat">보기</button></div><div class="row"><div class="em">🏅</div><div class="tx"><b>도전 과제</b><small>${Object.keys(S.chal || {}).length}/${CHAL.length} 달성</small></div><button id="goChal">보기</button></div>`;
  h += renderTourList();
  h += `<h3>❓ 하는 법</h3><p style="font-size:13px;line-height:1.7;margin:0">
    1️⃣ 🥕 <b>던지기</b>를 누르면 파워 게이지가 움직여요. 20 근처(🎯)에서 다시 누르면 완벽한 던지기!<br>
    2️⃣ 먹이가 떨어진 <b>지역</b>의 동물이 먹으러 와요. 먹은 동물은 내 것!<br>
    3️⃣ 동물은 <b>기지</b>에서 1초마다 돈을 벌어요 (게임을 꺼도 6시간까지).<br>
    4️⃣ 돈으로 <b>더 좋은 먹이</b>를 사면 희귀한 동물이 와요. 지역 뒤쪽일수록 더 희귀!<br>
    5️⃣ <b>💪 철봉</b>에서 운동하면 레벨이 올라 더 멀리 던져요 (레벨당 5스터드). ⭐을 누르면 5배!<br>
    6️⃣ 크기(작은~초거대)와 변이(황금·다이아·네온·무지개·우주)는 수입을 크게 늘려요.<br>
    ⌨️ 이동 WASD · 던지기 Space · 운동 T · 상점 E · 기지 B</p>`;
  $('menuBody').innerHTML = h;
  $('doReb').onclick = () => { if (canReb) confirmReb(); };
  $('menuBody').querySelectorAll('[data-tour]').forEach(b => { b.onclick = () => { if (b.dataset.tour !== '') startTour(+b.dataset.tour); }; });
  $('setSnd').onclick = () => { S.set.sound = S.set.sound ? 0 : 1; soundOn = !!S.set.sound; renderMenu(); saveNow(); };
  $('setQ').onclick = () => { S.set.quality = S.set.quality ? 0 : 1; applyQuality(); renderMenu(); saveNow(); };
  $('setP').onclick = () => { closeAll(); setTimeout(takePhoto, 100); };
  $('setM').onclick = () => { S.set.music = S.set.music ? 0 : 1; renderMenu(); saveNow(); };
  $('goCarn').onclick = () => startCarnival();
  $('goLab').onclick = () => labOpen();
  $('goStat').onclick = () => statsOpen();
  $('goChal').onclick = () => chalOpen();
  $('codeGo').onclick = () => redeem($('codeIn').value);
  $('codeIn').addEventListener('keydown', e => e.stopPropagation());
}
function applyQuality() {
  renderer.setPixelRatio(S.set.quality ? Math.min(window.devicePixelRatio || 1, 1.5) : .75);
  resize();
}
function confirmReb() {
  $('catchCard').innerHTML = `<div class="big">🌀</div><h2>정말 환생할까요?</h2><p style="font-size:14px">돈 · 동물 · 레벨 · 먹이 · 철봉이 처음으로 돌아가요.<br>영구 보너스: 수입 ×${(1 + (S.reb + 1) * .5).toFixed(1)} · 행운 +${(S.reb + 1) * 10}%</p><button class="btn r" id="rbY">환생하기</button><button class="btn" id="rbN">취소</button>`;
  $('ovInfo').classList.add('on');
  $('rbY').onclick = () => {
    S.reb++;
    S.money = 0;
    S.lvl = 1;
    S.xp = 0;
    S.bars = 1;
    S.bar = 0;
    S.foods = { 0: 1 };
    S.food = 0;
    S.slotUp = 0;
    S.animals = [];
    S.store = [];
    S.best = 0;
    S.bestArea = 0;
    S.adv.giant = null;
    S.adv.chests = [];
    S.adv.orders = [];
    S.adv.league = 0;
    townReborn();
    Object.assign(S.aim, { wish: null, wishAt: S.throws, combo: 0, fever: 0 });
    cupQuit();
    rollZones();
    rebuildPlot();
    buildPads();
    buildBars();
    setHandFood();
    closeAll();
    banner('🌀 환생 ' + S.reb + '회!', '#c4b5fd', 3200);
    bigJingle();
    award(10);
    checkAch();
    saveNow();
    updateHud(true);
  };
  $('rbN').onclick = () => $('ovInfo').classList.remove('on');
}
/* ---------- 루비 상점 ---------- */
function renderRb() {
  let h = `<p style="text-align:center;font-size:13px">내 루비 <b>${RBADMIN ? '∞' : '♦ ' + fmtInt(RB)}</b> · ${inFrame ? '루비로만 살 수 있는 상품' : '플록스랜드에서 접속해야 살 수 있어요'}</p>`;
  if (S.luckUntil > Date.now()) h += `<p style="text-align:center;color:#a7f3d0">🍀 행운 ×${S.luckMul} · ${fmtTime((S.luckUntil - Date.now()) / 1000)} 남음</p>`;
  let g = '';
  RBSHOP.forEach(it => {
    if (it.g !== g) { g = it.g; h += `<h3>${g}</h3>`; }
    const own = it.k === 'perk' && S.perk[it.id];
    const extra = it.k === 'egg' && S.eggs[it.id] ? ' · 보유 ' + S.eggs[it.id] : it.k === 'cash' ? ' (지금 ' + money(incomePerSec() * it.v) + ')' : '';
    h += `<div class="row"><div class="tx"><b>${it.n}</b><small>${it.t}${extra}</small></div>${own ? '<button class="dis">보유</button>' : `<button class="rb" data-rbk="${it.id}">♦ ${it.rb}</button>`}</div>`;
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
  if (!inFrame) return toast('루비 상품은 플록스랜드에서 접속해야 살 수 있어요');
  if (!RBADMIN && !window.__sbxGrant && RB < it.rb) return toast('루비가 부족해요 (♦ ' + it.rb + ' 필요)');
  const rq = ++rbSeq;
  rbPend[rq] = { it, t: setTimeout(() => { if (rbPend[rq]) { delete rbPend[rq]; toast('응답이 없어요. 다시 시도해 주세요'); } }, 8000) };
  try { parent.postMessage({ type: 'sablox-spend', game: 'feedthrow', item: id, amount: it.rb, reqId: rq }, '*'); } catch (e) { toast('결제 실패'); }
}
function rbApply(it) {
  if (it.k === 'perk') {
    S.perk[it.id] = 1;
    if (it.id === 'slots') { buildPads(); pullFromStore(); }
    if (it.id === 'auto') $('autoBtn').style.display = 'block';
  } else if (it.k === 'luck') {
    S.luckMul = it.v;
    S.luckUntil = Math.max(Date.now(), S.luckUntil > Date.now() && S.luckMul === it.v ? S.luckUntil : Date.now()) + 1800000;
  } else if (it.k === 'egg') S.eggs[it.id] = (S.eggs[it.id] || 0) + 1;
  else if (it.k === 'cash') { const g = Math.max(1000, incomePerSec() * it.v); S.money += g; S.earned += g; }
  else if (it.k === 'lv') { S.lvl += it.v; checkAch(); }
  toast('💎 구매 완료! ' + it.n, 2600);
  bigJingle();
  saveNow();
  updateHud(true);
  refreshOpen();
}
function bindQuestTabs() {
  $('questBody').querySelectorAll('[data-qt]').forEach(b => { b.onclick = () => { questTab = b.dataset.qt; renderQuest(); }; });
}

/* =====================================================================
   17. 함께 노는 친구들 (다른 플레이어 NPC)
   ===================================================================== */
const BOT_NAMES = ['민준', '서연', '도윤', '하은', '지호', '수아', '예준', '지아', '시우', '하린'];
const bots = [];
const feedEl = (() => {
  const el = document.createElement('div');
  el.style.cssText = 'position:absolute;left:10px;bottom:calc(48px + env(safe-area-inset-bottom));z-index:6;display:flex;flex-direction:column;gap:3px;pointer-events:none;max-width:min(330px,52vw)';
  el.id = 'feed';
  document.body.appendChild(el);
  return el;
})();
function feed(txt, col) {
  const d = document.createElement('div');
  d.style.cssText = 'background:#0009;border-radius:10px;padding:4px 9px;font-size:12px;font-weight:800;transition:opacity .6s;color:' + (col || '#fff');
  d.innerHTML = txt;
  feedEl.appendChild(d);
  while (feedEl.children.length > 5) feedEl.removeChild(feedEl.firstChild);
  setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 700); }, 7000);
}
function makeBotAvatar(col) {
  const g = new THREE.Group();
  const p = {};
  p.legL = mesh(LIMB, mat('#1f2937'), .34, .8, .36, -.19, .8, 0, g);
  p.legR = mesh(LIMB, mat('#1f2937'), .34, .8, .36, .19, .8, 0, g);
  mesh(BOX, mat(col), .78, .8, .42, 0, 1.2, 0, g);
  p.armL = mesh(LIMB, mat('#fcd34d'), .24, .75, .26, -.52, 1.58, 0, g);
  p.armR = mesh(LIMB, mat('#fcd34d'), .24, .75, .26, .52, 1.58, 0, g);
  mesh(BOX, mat('#fcd34d'), .5, .5, .5, 0, 1.86, 0, g);
  mesh(BOX, mat('#111'), .3, .08, .02, 0, 1.8, -.26, g);
  mesh(BOX, mat(pick(['#3f2a14', '#111827', '#a16207', '#f59e0b'])), .54, .18, .54, 0, 2.15, .02, g);
  g.userData = p;
  g.scale.setScalar(1.3);
  scene.add(g);
  return g;
}
function spawnBots() {
  const names = BOT_NAMES.slice().sort(() => Math.random() - .5).slice(0, 4);
  names.forEach((n, i) => {
    const side = i % 2 ? 1 : -1, row = Math.floor(i / 2);
    const x = side * (9 + row * 5), z = STAGE.z + 3 + row * 2;
    const m = makeBotAvatar(pick(['#ef4444', '#3b82f6', '#a855f7', '#f59e0b', '#14b8a6', '#ec4899']));
    m.position.set(x, 0, z);
    m.rotation.y = 0;
    const tag = label(n, '#e0f2fe', 2.6);
    tag.position.y = 2.75;
    m.add(tag);
    // 봇 무대
    mesh(CYL, mat('#92400e'), 3.4, .5, 3.4, x, .25, z, HUB);
    bots.push({ n, m, x, z, t: rnd(3, 10), lvl: Math.max(1, Math.round(S.lvl * rnd(.4, 1.3))), proj: null, throwT: 0 });
  });
}
function updateBots(dt) {
  for (const b of bots) {
    const u = b.m.userData;
    b.t -= dt;
    if (b.t <= 0 && !b.proj) {
      b.t = rnd(9, 18);
      b.throwT = .45;
      const d = clamp(12 + b.lvl * 5 + rnd(5, 20), 10, LANE_END - 30);
      const f = FOODS[clamp(Math.floor(areaAt(d) * 3 + rnd(0, 2.9)), 0, FOODS.length - 1)];
      const pm = foodMesh(f, 1.1);
      scene.add(pm);
      b.proj = { m: pm, d, t: 0, dur: .8 + Math.log10(d + 10) * 1.35, h: Math.min(420, d * .32 + 10), x0: b.x, f };
    }
    if (b.proj) {
      const p = b.proj;
      p.t += dt;
      const k = clamp(p.t / p.dur, 0, 1);
      p.m.position.set(lerp(p.x0, 0, k) * (1 - k * .5), 3.5 + 4 * p.h * k * (1 - k), b.z - 1 - p.d * easeInOut(k));
      p.m.rotation.x += dt * 8;
      if (k >= 1) {
        scene.remove(p.m);
        const a = areaAt(p.d);
        const r = Math.random() < .08 ? ri(7, 8) : ri(1, 6);
        const def = ANIMALS[a][r - 1];
        const mu = Math.random() < .05 ? pick([1, 2, 3]) : 0;
        if (r >= 7 || mu) feed(`🐾 <b>${b.n}</b>님이 ${MUTS[mu].n ? MUTS[mu].n + ' ' : ''}${def.em} ${def.n}을(를) 잡았어요!`, r === 8 ? '#fca5a5' : '#fde68a');
        b.proj = null;
        if (Math.random() < .3) b.lvl += ri(1, 3);
        // 가끔 서버 행운을 사요 (모두에게 행운!)
        if (Math.random() < .025 && S.luckUntil < Date.now()) {
          S.luckMul = 2;
          S.luckUntil = Date.now() + 300000;
          feed(`🍀 <b>${b.n}</b>님이 서버 행운 ×2 (5분)을 켰어요! 모두에게 행운!`, '#86efac');
          banner('🍀 서버 행운 ×2!', '#86efac', 2200);
        }
      }
    }
    // 던지는 몸짓
    if (b.throwT > 0) {
      b.throwT -= dt;
      const k = 1 - b.throwT / .45;
      u.armR.rotation.x = k < .4 ? -1 - k * 4 : -2.6 + (k - .4) * 5;
    } else u.armR.rotation.x = Math.sin(P.t * 2 + b.x) * .1;
  }
}

/* =====================================================================
   18. 바람 · 날씨
   ===================================================================== */
const WX = { wind: 0, kind: 'sun', t: 60, drops: null };
const WX_KINDS = [
  { k: 'sun', n: '☀️ 맑음', w: 5 },
  { k: 'breeze', n: '🍃 산들바람', w: 3 },
  { k: 'rain', n: '🌧️ 비', w: 2 },
  { k: 'storm', n: '⛈️ 폭풍', w: 1 },
  { k: 'snow', n: '❄️ 눈', w: 1 }
];
function newWind() {
  const base = WX.kind === 'storm' ? 18 : WX.kind === 'breeze' ? 10 : 5;
  WX.wind = Math.round(rnd(-base * .5, base));
}
function windText() { return (WX.wind >= 0 ? '🌬️ 뒷바람 +' : '🌬️ 맞바람 ') + WX.wind + ' 스터드'; }
const dropGeo = new THREE.BufferGeometry();
const DROPS = 400;
{
  const a = new Float32Array(DROPS * 3);
  for (let i = 0; i < DROPS; i++) { a[i * 3] = rnd(-40, 40); a[i * 3 + 1] = rnd(0, 30); a[i * 3 + 2] = rnd(-40, 40); }
  dropGeo.setAttribute('position', new THREE.BufferAttribute(a, 3));
}
const dropMat = new THREE.PointsMaterial({ color: 0xbfdbfe, size: .25, transparent: true, opacity: .8 });
const drops = new THREE.Points(dropGeo, dropMat);
drops.visible = false;
drops.frustumCulled = false;
scene.add(drops);
function updateWeather(dt) {
  WX.t -= dt;
  if (WX.t <= 0) {
    WX.t = rnd(90, 180);
    const tot = WX_KINDS.reduce((a, b) => a + b.w, 0);
    let x = Math.random() * tot;
    for (const k of WX_KINDS) { x -= k.w; if (x <= 0) { WX.kind = k.k; break; } }
    newWind();
    const k = WX_KINDS.find(z => z.k === WX.kind);
    feed('날씨가 바뀌었어요: ' + k.n + ' · ' + windText(), '#bae6fd');
    if (WX.kind === 'storm') feed('⛈️ 폭풍 속에서는 바람이 세고 🌈 무지개 변이가 조금 더 잘 나와요!', '#c4b5fd');
  }
  const rain = WX.kind === 'rain' || WX.kind === 'storm', snow = WX.kind === 'snow';
  drops.visible = (rain || snow) && cam.mode === 'hub';
  if (drops.visible) {
    dropMat.color.setHex(snow ? 0xffffff : 0xbfdbfe);
    dropMat.size = snow ? .45 : .22;
    const a = dropGeo.attributes.position.array, sp = snow ? 4 : 26;
    for (let i = 0; i < DROPS; i++) {
      a[i * 3 + 1] -= sp * dt;
      if (snow) a[i * 3] += Math.sin(P.t + i) * dt;
      if (a[i * 3 + 1] < 0) { a[i * 3 + 1] = 30; a[i * 3] = rnd(-40, 40); a[i * 3 + 2] = rnd(-40, 40); }
    }
    dropGeo.attributes.position.needsUpdate = true;
    drops.position.set(camera.position.x, 0, camera.position.z - 10);
  }
  if (WX.kind === 'storm' && Math.random() < dt * .08 && cam.mode === 'hub') { hemi.intensity = 2.5; setTimeout(() => { hemi.intensity = .85; }, 90); slide(80, 40, .8, 'sawtooth', .05); }
}
const wxName = () => WX_KINDS.find(k => k.k === WX.kind).n;

/* =====================================================================
   19. 도우미 펫
   ===================================================================== */
const HELPERS = [
  { id: 'dog',    n: '물어오기 강아지', em: '🐕', d: '던지는 거리 +5%', price: 5000, k: 'pow', v: .05, def: { t: 'quad', c: '#b45309', c2: '#fde68a', ears: 'floppy', tail: 'thin', s: .55 } },
  { id: 'parrot', n: '행운 앵무새',    em: '🦜', d: '행운 +15%', price: 2e6, k: 'luck', v: .15, def: { t: 'bird', c: '#ef4444', c2: '#3b82f6', crest: 1, s: .45 } },
  { id: 'owl',    n: '똑똑한 부엉이',  em: '🦉', d: '철봉 경험치 +25%', price: 8e8, k: 'xp', v: .25, def: { t: 'bird', c: '#92400e', c2: '#fde68a', crest: 1, s: .5 } },
  { id: 'cat',    n: '부자 고양이',    em: '🐱', d: '모든 수입 +20%', price: 4e11, k: 'cash', v: .2, def: { t: 'quad', c: '#f97316', c2: '#fff7ed', ears: 'pointy', tail: 'long', pat: 'stripes', pc: '#c2410c', s: .5 } },
  { id: 'turtle', n: '느긋한 거북',    em: '🐢', d: '오프라인 수입 시간 +6시간', price: 3e14, k: 'off', v: 21600, def: { t: 'quad', c: '#16a34a', c2: '#a16207', shell: 2, legs: 'short', ears: 'none', tail: 'short', s: .5 } },
  { id: 'unicorn', n: '무지개 유니콘', em: '🦄', d: '변이 확률 +50%', price: 2e18, k: 'mut', v: .5, def: { t: 'quad', c: '#f8fafc', c2: '#f0abfc', ears: 'pointy', tail: 'fluffy', horn: 'one', mane: 1, legs: 'long', s: .6 } },
  { id: 'dragon', n: '아기 황금 용',   em: '🐉', d: '거리 +10% · 수입 +30%', price: 5e23, k: 'dragon', v: 0, def: { t: 'quad', c: '#facc15', c2: '#fef08a', ears: 'none', tail: 'long', horn: 'twin', wings: 'bat', spikes: 1, glow: 1, s: .6 } }
];
const helperObjs = [];
function helperOn(k) { return (S.helpers || []).filter(id => { const h = HELPERS.find(x => x.id === id); return h && (h.k === k || (h.k === 'dragon' && (k === 'pow' || k === 'cash'))); }); }
function helperBonus(k) {
  let v = 0;
  (S.helpers || []).forEach(id => {
    const h = HELPERS.find(x => x.id === id);
    if (!h) return;
    if (h.k === k) v += h.v;
    if (h.k === 'dragon') { if (k === 'pow') v += .1; if (k === 'cash') v += .3; }
  });
  return v;
}
const helperSlots = () => 2 + (S.perk.helper3 ? 1 : 0);
function spawnHelpers() {
  helperObjs.forEach(o => scene.remove(o.m));
  helperObjs.length = 0;
  (S.helpers || []).forEach((id, i) => {
    const h = HELPERS.find(x => x.id === id);
    if (!h) return;
    const m = buildAnimal(h.def, { scale: 1 });
    scene.add(m);
    helperObjs.push({ h, m, x: P.x + 2, z: P.z + 2, face: 0, ph: 0, i });
  });
}
function updateHelpers(dt, t) {
  for (const o of helperObjs) {
    const tx = P.x + (o.i ? 2.4 : -2.4), tz = P.z + 2.6;
    const d = dist2(o.x, o.z, tx, tz);
    const u = o.m.userData;
    if (d > .5) {
      const a = Math.atan2(tx - o.x, tz - o.z);
      o.face += angDiff(o.face, a) * Math.min(1, dt * 8);
      const sp = Math.min(d * 3, 16);
      o.x += Math.sin(a) * sp * dt;
      o.z += Math.cos(a) * sp * dt;
      o.ph += dt * 12;
      animWalk(u, o.ph, 1);
    } else { o.face += angDiff(o.face, P.face) * Math.min(1, dt * 3); animIdle(u, t + o.i); }
    if (d > 30) { o.x = tx; o.z = tz; }
    const fly = o.h.def.t === 'bird' || o.h.def.wings;
    o.m.position.set(o.x, fly ? 2.6 + Math.sin(t * 3 + o.i) * .3 : (P.y > 1 && d < 6 ? P.y : 0), o.z);
    o.m.rotation.y = o.face + Math.PI;
    o.m.visible = cam.mode === 'hub';
  }
}
function renderHelpers() {
  let h = `<p style="text-align:center;font-size:13px">도우미는 ${helperSlots()}마리까지 데리고 다닐 수 있어요 · 따라다니며 능력을 줘요</p>`;
  HELPERS.forEach(x => {
    const own = (S.hown || {})[x.id], on = (S.helpers || []).includes(x.id);
    h += `<div class="row"><div class="em">${x.em}</div><div class="tx"><b>${x.n}</b><small>${x.d}</small></div>${own ? `<button class="${on ? 'red' : 'eq'}" data-hq="${x.id}">${on ? '빼기' : '데려가기'}</button>` : `<button data-hb="${x.id}" class="${S.money >= x.price ? '' : 'dis'}">${money(x.price)}</button>`}</div>`;
  });
  if (!S.perk.helper3) h += '<div class="row"><div class="em">💎</div><div class="tx"><b>도우미 칸 +1</b><small>루비 상점</small></div><button class="rb" data-gorb="1">♦ 보기</button></div>';
  return h;
}
function bindHelpers(root) {
  root.querySelectorAll('[data-hb]').forEach(b => { b.onclick = () => {
    const x = HELPERS.find(y => y.id === b.dataset.hb);
    if (!spend(x.price)) return;
    S.hown = S.hown || {};
    S.hown[x.id] = 1;
    S.helpers = S.helpers || [];
    if (S.helpers.length < helperSlots()) S.helpers.push(x.id);
    spawnHelpers();
    toast(x.em + ' ' + x.n + '이(가) 함께해요!');
    jingle();
    renderShop();
    saveNow();
  }; });
  root.querySelectorAll('[data-hq]').forEach(b => { b.onclick = () => {
    S.helpers = S.helpers || [];
    const id = b.dataset.hq, i = S.helpers.indexOf(id);
    if (i >= 0) S.helpers.splice(i, 1);
    else { if (S.helpers.length >= helperSlots()) return toast('도우미 칸이 가득 찼어요'); S.helpers.push(id); }
    spawnHelpers();
    renderShop();
    saveNow();
  }; });
  root.querySelectorAll('[data-gorb]').forEach(b => { b.onclick = () => openPanel('Rb'); });
}

/* =====================================================================
   20. 기지 동물 쓰다듬기 (행복하면 수입 2배)
   ===================================================================== */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function happyMul(an) { return an.happy && an.happy > Date.now() ? (an.tr === 'cuddly' ? 2.5 : 2) : 1; }
function tryPetAt(cx, cy) {
  if (cam.mode !== 'hub' || anyPanel()) return false;
  ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const objs = [];
  plotObjs.forEach(o => objs.push(o.m));
  const hits = raycaster.intersectObjects(objs, true);
  if (!hits.length) return false;
  let o = null;
  for (const [, v] of plotObjs) { let p = hits[0].object; while (p) { if (p === v.m) { o = v; break; } p = p.parent; } if (o) break; }
  if (!o) return false;
  const an = o.an;
  const now = Date.now();
  if (an.petCd && an.petCd > now) { toast('😊 ' + animalDef(an).n + '는 아직 행복해요 (' + fmtTime((an.petCd - now) / 1000) + ' 뒤에 다시)'); return true; }
  an.happy = now + 60000;
  an.petCd = now + 300000;
  for (let i = 0; i < 6; i++) setTimeout(() => floatAt('❤️', o.x + rnd(-1, 1), 3 + rnd(0, 1.5), o.z, '#f472b6', 22), i * 80);
  sfx(880, .08); setTimeout(() => sfx(1175, .1), 80);
  toast('😍 ' + animalDef(an).n + '가 행복해요! 1분 동안 수입 2배');
  o.jump = .6;
  return true;
}
function feedAllPrice() { return Math.max(100, incomePerSec() * 600); }
function feedAll() {
  if (!S.animals.length) return toast('기지에 동물이 없어요');
  if (!spend(feedAllPrice())) return;
  const until = Date.now() + 180000;
  S.animals.forEach(an => { an.happy = until; });
  plotObjs.forEach(o => { o.jump = .8; floatAt('😋', o.x, 3.5, o.z, '#fde68a', 22); });
  banner('😋 모두 배불러요! 3분 동안 수입 2배', '#fde68a', 2600);
  jingle();
  saveNow();
}

/* =====================================================================
   21. 전설의 동물 출현 (이벤트)
   ===================================================================== */
const LEG = { on: false, a: 0, d: 0, t: 0, next: 420, m: null, beam: null };
function startLegend() {
  const maxA = Math.max(0, areaAt(throwPower() + 20));
  const a = ri(Math.max(0, maxA - 2), maxA);
  const s = AREAS[a].start, e = areaEnd(a);
  const top = Math.min(e - 10, throwPower() + 18);
  if (top <= s + 5) { LEG.next = 120; return; }
  LEG.on = true;
  LEG.a = a;
  LEG.d = rnd(s + 5, top);
  LEG.t = 150;
  const g = new THREE.Group();
  g.position.set(0, 0, -LEG.d);
  scene.add(g);
  LEG.beam = mesh(CYL, basic(0xfde047, { transparent: true, opacity: .35, depthWrite: false }), 8, 160, 8, 0, 80, 0, g);
  const def = ANIMALS[a][7];
  const an = buildAnimal(def, { mu: 1, size: 3 });
  an.position.set(0, 0, 0);
  g.add(an);
  LEG.anim = an;
  const l = label('⭐ 전설 ' + def.n + ' · ' + fmtInt(LEG.d) + ' 스터드', '#fde047', 12);
  l.position.y = 14;
  g.add(l);
  LEG.m = g;
  banner('⭐ 전설의 ' + def.em + ' ' + def.n + ' 출현!', '#fde047', 3200);
  feed(`⭐ <b>${AREAS[a].n}</b> ${fmtInt(LEG.d)} 스터드 근처에 황금 ${def.n}이(가) 나타났어요! 근처(±40)에 먹이를 떨어뜨려요`, '#fde047');
  bigJingle();
}
function endLegend(caught) {
  if (LEG.m) scene.remove(LEG.m);
  LEG.m = null;
  LEG.on = false;
  LEG.next = rnd(480, 720);
  if (!caught) feed('⭐ 전설의 동물이 떠났어요…', '#cbd5e1');
}
function updateLegend(dt, t) {
  if (!LEG.on) {
    LEG.next -= dt;
    if (LEG.next <= 0 && S.caught >= 5) startLegend();
    return;
  }
  LEG.t -= dt;
  if (LEG.anim) { animIdle(LEG.anim.userData, t); LEG.anim.rotation.y = t * .5; }
  if (LEG.beam) LEG.beam.material.opacity = .25 + Math.sin(t * 4) * .1;
  if (LEG.t <= 0) endLegend(false);
}
function legendCheck(d) {
  if (!LEG.on || Math.abs(d - LEG.d) > 40) return null;
  const an = { id: uid(), a: LEG.a, r: 8, sz: Math.max(2, ri(2, 4)), mu: Math.random() < .3 ? 2 : 1 };
  endLegend(true);
  feed('⭐ 전설의 동물을 잡았어요!', '#fde047');
  award(8);
  return an;
}

/* =====================================================================
   22. 과녁 맞히기 (미니게임)
   ===================================================================== */
const CARN = { on: false, shots: 0, score: 0, targets: [], proj: null, best: 0 };
function startCarnival() {
  if (TH.st !== 'idle') return;
  closeAll();
  if (P.onBar !== null) stopTrain();
  CARN.on = true;
  CARN.shots = 8;
  CARN.score = 0;
  CARN.targets.forEach(t => scene.remove(t.m));
  CARN.targets = [];
  for (let i = 0; i < 5; i++) {
    const d = 18 + i * 22 + rnd(-4, 4);
    const g = new THREE.Group();
    g.position.set(rnd(-6, 6), 0, STAGE.z - d);
    scene.add(g);
    mesh(CYL, mat('#7c2d12'), .3, 4, .3, 0, 2, 0, g);
    const face = new THREE.Group();
    face.position.y = 4.6;
    g.add(face);
    [['#ef4444', 2.4], ['#f8fafc', 1.8], ['#ef4444', 1.2], ['#facc15', .6]].forEach(([c, r], j) => { const dsk = mesh(CYL, mat(c), r * 2, .15, r * 2, 0, 0, j * .02, face); dsk.rotation.x = Math.PI / 2; });
    CARN.targets.push({ m: g, d, x: g.position.x, pts: 10 + i * 10, hit: false, ph: rnd(0, 6) });
  }
  cam.mode = 'aim';
  P.x = STAGE.x; P.z = STAGE.z + 1; P.face = Math.PI;
  toast('🎯 과녁 맞히기! 파워 게이지로 거리를 맞춰요 (게이지 0 → 15스터드, 20 → 130스터드)', 4000);
  $('throwBtn').innerHTML = '🎯<small>과녁</small>';
  carnNext();
}
function carnNext() {
  if (CARN.shots <= 0) return endCarnival();
  TH.st = 'meter';
  TH.t = Math.random() * .3;
  $('meter').style.display = 'block';
}
function carnShoot() {
  const m = meterVal(TH.t);
  TH.st = 'carn';
  $('meter').style.display = 'none';
  CARN.shots--;
  const d = 15 + m / 20 * 115 + WX.wind * .3;
  const aimX = 0;
  const f = FOODS[S.food];
  const pm = foodMesh(f, 1.1);
  scene.add(pm);
  CARN.proj = { m: pm, d, t: 0, dur: 1.3, x: aimX };
  P.throwT = .45;
  sfx(500, .1, 'triangle');
}
function updateCarnival(dt, t) {
  if (!CARN.on) return;
  CARN.targets.forEach(tg => { tg.m.position.x = tg.x + Math.sin(t * 1.2 + tg.ph) * 5; });
  const p = CARN.proj;
  if (!p) return;
  p.t += dt;
  const k = clamp(p.t / p.dur, 0, 1);
  p.m.position.set(0, 3.5 + 4 * 6 * k * (1 - k) + k * 1.1, STAGE.z - 1 - p.d * k);
  if (k >= 1) {
    scene.remove(p.m);
    CARN.proj = null;
    let best = null, bd = 1e9;
    CARN.targets.forEach(tg => {
      if (tg.hit) return;
      const dd = Math.hypot(tg.m.position.x - 0, (STAGE.z - tg.d) - (STAGE.z - 1 - p.d));
      if (dd < bd) { bd = dd; best = tg; }
    });
    if (best && bd < 3.2) {
      const bonus = bd < 1 ? 2 : 1;
      CARN.score += best.pts * bonus;
      best.hit = true;
      best.m.visible = false;
      burst(best.m.position.x, 4.6, best.m.position.z, 0xfde047, 14, 5);
      toast((bonus > 1 ? '🎯 정중앙! ' : '✅ 명중! ') + '+' + best.pts * bonus + '점');
      jingle();
    } else { toast('😅 빗나갔어요 (' + Math.round(bd) + ' 스터드 차이)'); sfx(200, .2, 'square'); }
    setTimeout(carnNext, 700);
  }
}
function endCarnival() {
  CARN.on = false;
  TH.st = 'idle';
  CARN.targets.forEach(tg => scene.remove(tg.m));
  CARN.targets = [];
  cam.mode = 'hub';
  $('meter').style.display = 'none';
  $('throwBtn').innerHTML = FOODS[S.food].em + '<small>던지기</small>';
  const g = Math.max(50, incomePerSec() * CARN.score * 3);
  S.money += g;
  S.earned += g;
  if (CARN.score > (S.carnBest || 0)) S.carnBest = CARN.score;
  if (CARN.score >= 150) { S.luckMul = Math.max(S.luckMul, 2); S.luckUntil = Math.max(Date.now(), S.luckUntil) + 300000; }
  $('catchCard').innerHTML = `<div class="big">🎯</div><h2>과녁 맞히기 끝!</h2><p style="font-size:18px">점수 <b>${CARN.score}</b> (최고 ${S.carnBest || 0})</p><p style="color:#fef08a;font-weight:900">💵 ${money(g)}${CARN.score >= 150 ? ' + 🍀 행운 2배 5분' : ''}</p><button class="btn g" id="cnOk">확인</button>`;
  $('ovInfo').classList.add('on');
  $('cnOk').onclick = () => $('ovInfo').classList.remove('on');
  saveNow();
}

/* =====================================================================
   23. 지역 진행 막대
   ===================================================================== */
const prog = (() => {
  const el = document.createElement('div');
  el.style.cssText = 'position:absolute;left:50%;bottom:calc(8px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(440px,46vw);height:16px;border-radius:9px;overflow:hidden;z-index:5;border:2px solid #ffffff88;display:flex;pointer-events:none;box-shadow:0 3px 10px #0005';
  AREAS.forEach((ar, a) => {
    const s = document.createElement('div');
    const w = (areaEnd(a) - ar.start) / LANE_END * 100;
    s.style.cssText = `width:${w}%;height:100%;background:${ar.ground};opacity:.9`;
    s.title = ar.n;
    el.appendChild(s);
  });
  const mk = (col, w) => { const m = document.createElement('div'); m.style.cssText = `position:absolute;top:-2px;bottom:-2px;width:${w}px;background:${col};border-radius:2px;box-shadow:0 0 4px #000`; el.appendChild(m); return m; };
  const range = document.createElement('div');
  range.style.cssText = 'position:absolute;top:0;bottom:0;background:#ffffff66;border-left:2px solid #fff;border-right:2px solid #fff';
  el.appendChild(range);
  const best = mk('#fde047', 3), last = mk('#f97316', 3);
  document.body.appendChild(el);
  const lbl = document.createElement('div');
  lbl.style.cssText = 'position:absolute;left:50%;bottom:calc(27px + env(safe-area-inset-bottom));transform:translateX(-50%);font-size:11px;font-weight:900;z-index:5;pointer-events:none;text-shadow:0 1px 3px #000;white-space:nowrap';
  document.body.appendChild(lbl);
  return { el, range, best, last, lbl };
})();
let lastLand = 0;
function updateProg() {
  const a = throwPower(), b = throwPower() + 20;
  const sc = v => clamp(v / LANE_END * 100, 0, 100) + '%';
  prog.range.style.left = sc(a);
  prog.range.style.width = Math.max(.6, (b - a) / LANE_END * 100) + '%';
  prog.best.style.left = sc(S.best);
  prog.last.style.left = sc(lastLand);
  const ar = AREAS[areaAt(b)];
  prog.lbl.textContent = `던지기 범위 ${fmtInt(a)}~${fmtInt(b)} 스터드 (${ar.em} ${ar.n}) · 🟡 최고 ${fmtInt(S.best)}`;
}

/* =====================================================================
   24. 처음 하는 친구를 위한 안내
   ===================================================================== */
const TUT = [
  { k: 'throw', t: '👉 오른쪽 아래 🥕 <b>던지기</b>를 눌러 봐요!', done: () => S.throws >= 1 },
  { k: 'perfect', t: '🎯 게이지가 <b>20 근처</b>일 때 누르면 완벽한 던지기! 한 번 해 봐요', done: () => S.perfects >= 1 },
  { k: 'catch3', t: '🐾 동물을 3마리 잡아 봐요. 기지에서 돈을 벌어요!', done: () => S.caught >= 3 },
  { k: 'train', t: '💪 <b>운동하기</b>를 눌러 철봉에 매달려요. ⭐가 뜨면 꼭 눌러요!', done: () => S.reps >= 20 },
  { k: 'food', t: '🏪 <b>상점</b>에서 🍎 사과를 사 보세요. 더 좋은 동물이 와요', done: () => !!S.foods[1] },
  { k: 'far', t: '🦁 레벨을 올려서 <b>사바나</b>(173 스터드)까지 던져 봐요!', done: () => S.bestArea >= 1 }
];
const tutEl = (() => {
  const el = document.createElement('div');
  el.style.cssText = 'position:absolute;left:50%;top:48px;transform:translateX(-50%);z-index:7;background:#fef08aee;color:#422006;border-radius:14px;padding:7px 14px;font-weight:900;font-size:13px;display:none;pointer-events:none;box-shadow:0 4px 14px #0005;text-align:center;max-width:86vw';
  document.body.appendChild(el);
  return el;
})();
let tutT = 0;
function updateTut(dt) {
  tutT -= dt;
  if (tutT > 0) return;
  tutT = .5;
  S.tut = S.tut || 0;
  while (S.tut < TUT.length && TUT[S.tut].done()) {
    S.tut++;
    if (S.tut <= TUT.length) { sfx(1000, .08); const g = Math.max(20, incomePerSec() * 30); S.money += g; S.earned += g; floatText('안내 완료! +' + money(g), innerWidth / 2, 80, '#fde047', 16); }
  }
  if (S.tut >= TUT.length || TH.st !== 'idle' || anyPanel()) { tutEl.style.display = 'none'; return; }
  tutEl.style.display = 'block';
  tutEl.innerHTML = '📘 ' + TUT[S.tut].t;
}

/* =====================================================================
   25. 배경 음악 (짧은 멜로디 반복)
   ===================================================================== */
const MUSIC = { on: false, t: 0, step: 0 };
const MEL = [523, 0, 659, 0, 784, 659, 523, 0, 587, 0, 698, 0, 880, 698, 587, 0, 523, 659, 784, 1047, 880, 784, 659, 0, 587, 523, 494, 523, 0, 0, 0, 0];
const BASS = [131, 131, 165, 165, 147, 147, 175, 175];
function updateMusic(dt) {
  if (!S.set.music || !soundOn || !ac) return;
  MUSIC.t -= dt;
  if (MUSIC.t > 0) return;
  MUSIC.t = .2;
  const n = MEL[MUSIC.step % MEL.length];
  if (n) sfx(n, .18, 'triangle', .022);
  if (MUSIC.step % 4 === 0) sfx(BASS[Math.floor(MUSIC.step / 4) % BASS.length], .35, 'sine', .03);
  MUSIC.step++;
}

/* =====================================================================
   26. 먹이 꼬리 (꾸미기)
   ===================================================================== */
const TRAILS = [
  { id: '', n: '기본 하얀 꼬리', col: 0xffffff, price: 0 },
  { id: 'fire', n: '🔥 불꽃 꼬리', col: 0xff6a00, price: 5e4 },
  { id: 'star', n: '⭐ 별빛 꼬리', col: 0xfde047, price: 5e7 },
  { id: 'heart', n: '💗 하트 꼬리', col: 0xf472b6, price: 5e10 },
  { id: 'ice', n: '❄️ 얼음 꼬리', col: 0x7dd3fc, price: 5e13 },
  { id: 'rainbow', n: '🌈 무지개 꼬리', col: -1, price: 5e17 }
];
function trailColor() {
  const tr = TRAILS.find(x => x.id === (S.trail || '')) || TRAILS[0];
  if (tr.col < 0) return new THREE.Color().setHSL((P.t * .8) % 1, 1, .55).getHex();
  return tr.col;
}
function renderTrails() {
  let h = '<p style="text-align:center;font-size:13px">던진 먹이 뒤에 남는 꼬리 모양이에요 (꾸미기)</p>';
  S.trOwn = S.trOwn || { '': 1 };
  TRAILS.forEach(t => {
    const own = S.trOwn[t.id], on = (S.trail || '') === t.id;
    h += `<div class="row"><div class="em" style="color:#${(t.col < 0 ? 0xf472b6 : t.col).toString(16).padStart(6, '0')}">●</div><div class="tx"><b>${t.n}</b></div>${on ? '<button class="dis">사용 중</button>' : own ? `<button class="eq" data-tre="${t.id}">사용</button>` : `<button data-trb="${t.id}" class="${S.money >= t.price ? '' : 'dis'}">${money(t.price)}</button>`}</div>`;
  });
  return h;
}
function bindTrails(root) {
  root.querySelectorAll('[data-tre]').forEach(b => { b.onclick = () => { S.trail = b.dataset.tre; renderShop(); saveNow(); }; });
  root.querySelectorAll('[data-trb]').forEach(b => { b.onclick = () => {
    const t = TRAILS.find(x => x.id === b.dataset.trb);
    if (!spend(t.price)) return;
    S.trOwn = S.trOwn || { '': 1 };
    S.trOwn[t.id] = 1;
    S.trail = t.id;
    jingle();
    renderShop();
    saveNow();
  }; });
}

/* =====================================================================
   27. 칭호 · 코드 · 놀이 시간 선물
   ===================================================================== */
const TITLES = [
  { v: 0, n: '새싹 던지기꾼' }, { v: 1, n: '사바나 탐험가' }, { v: 3, n: '정글 사냥꾼' }, { v: 5, n: '산악 등반가' },
  { v: 8, n: '공룡 조련사' }, { v: 10, n: '지옥 생존자' }, { v: 12, n: '신화 수집가' }, { v: 14, n: '수확의 왕' }, { v: 16, n: '세상 끝의 전설' }
];
function myTitle() { let t = TITLES[0].n; TITLES.forEach(x => { if (S.bestArea >= x.v) t = x.n; }); return (S.reb ? '🌀' + S.reb + ' ' : '') + t; }
let tagKey = '';
function updateNameTag() {
  const key = (user && user.name || '나') + '|' + myTitle();
  if (key === tagKey) return;
  tagKey = key;
  dropObj(nameTag);
  const c = document.createElement('canvas');
  c.width = 512; c.height = 150;
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(20,83,45,.85)';
  if (x.roundRect) { x.beginPath(); x.roundRect(4, 4, 504, 142, 30); x.fill(); } else x.fillRect(0, 0, 512, 150);
  x.textAlign = 'center';
  x.fillStyle = '#fde68a';
  x.font = 'bold 36px sans-serif';
  x.fillText(myTitle(), 256, 50);
  x.fillStyle = '#fff';
  x.font = 'bold 54px sans-serif';
  x.fillText((user && user.name) || '나', 256, 115);
  nameTag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  nameTag.scale.set(2.3, 2.3 * 150 / 512, 1);
  nameTag.position.y = 2.75;
  avatar.add(nameTag);
}
const CODES = {
  FloxLand: { n: '플록스랜드 환영 선물', f: () => { const g = Math.max(500, incomePerSec() * 300); S.money += g; return money(g); } },
  THROW: { n: '던지기 선물', f: () => { S.luckMul = Math.max(S.luckMul, 2); S.luckUntil = Math.max(Date.now(), S.luckUntil) + 600000; return '🍀 행운 2배 10분'; } },
  MUSCLE: { n: '근육 선물', f: () => { addXp(xpNeed(S.lvl) * 3); return '💪 레벨업 경험치'; } },
  ANIMAL: { n: '동물 선물', f: () => { const a = Math.max(0, S.bestArea); const an = { id: uid(), a, r: 6, sz: 2, mu: 1 }; registerCatch(an); autoPlace(an); return '🐾 황금 ' + animalDef(an).n; } }
};
function redeem(code) {
  code = String(code || '').trim().toUpperCase();
  S.codes = S.codes || {};
  if (!CODES[code]) return toast('❌ 없는 코드예요');
  if (S.codes[code]) return toast('이미 받은 코드예요');
  S.codes[code] = 1;
  const r = CODES[code].f();
  bigJingle();
  toast('🎁 ' + CODES[code].n + ': ' + r, 3000);
  saveNow();
}
const GIFT_TIMES = [120, 300, 600, 900, 1500, 2400];
const GIFT = { play: 0, got: {} };
function giftReady() { return GIFT_TIMES.filter((t, i) => GIFT.play >= t && !GIFT.got[i]).length; }
function claimGifts() {
  let n = 0, tot = 0;
  GIFT_TIMES.forEach((t, i) => {
    if (GIFT.play >= t && !GIFT.got[i]) {
      GIFT.got[i] = 1;
      n++;
      const g = Math.max(100, incomePerSec() * (40 + i * 40));
      tot += g;
    }
  });
  if (!n) return toast('아직 받을 선물이 없어요');
  S.money += tot;
  S.earned += tot;
  if (GIFT.got[GIFT_TIMES.length - 1]) { S.luckMul = Math.max(S.luckMul, 2); S.luckUntil = Math.max(Date.now(), S.luckUntil) + 600000; }
  bigJingle();
  toast('🎁 놀이 선물 ' + n + '개: ' + money(tot), 2800);
}
const giftBtn = (() => {
  const b = document.createElement('button');
  b.style.cssText = 'position:absolute;left:10px;top:50%;transform:translateY(-50%);z-index:6;border:2px solid #fff;border-radius:14px;padding:8px 10px;font-weight:900;font-size:12px;color:#fff;background:linear-gradient(180deg,#f472b6,#be185d);cursor:pointer;text-align:center;line-height:1.3';
  b.onclick = () => claimGifts();
  document.body.appendChild(b);
  return b;
})();
let giftUiT = 0;
function updateGifts(dt) {
  GIFT.play += dt;
  giftUiT -= dt;
  if (giftUiT > 0) return;
  giftUiT = 1;
  const ready = giftReady();
  const nextI = GIFT_TIMES.findIndex((t, i) => !GIFT.got[i] && GIFT.play < t);
  if (ready) { giftBtn.innerHTML = '🎁<br>선물 ' + ready + '개!'; giftBtn.style.animation = 'pulse .5s infinite alternate'; }
  else if (nextI >= 0) { giftBtn.innerHTML = '🎁<br>' + fmtTime(GIFT_TIMES[nextI] - GIFT.play); giftBtn.style.animation = ''; }
  else giftBtn.style.display = 'none';
}

// 과녁 맞히기 부스
{
  const g = new THREE.Group();
  g.position.set(SPOTS.carn.x, 0, SPOTS.carn.z);
  HUB.add(g);
  mesh(BOX, mat('#dc2626'), 4, 2, 2, 0, 1, 0, g);
  for (let i = 0; i < 3; i++) { const t = mesh(CYL, mat(i % 2 ? '#f8fafc' : '#ef4444'), 1.4 - i * .4, .1, 1.4 - i * .4, 0, 3 + i * .01, 0, g); t.rotation.x = Math.PI / 2; }
  mesh(BOX, mat('#7c2d12'), .2, 3, .2, 0, 1.5, .1, g);
  const l = label('🎯 과녁 맞히기', '#fde68a', 5);
  l.position.set(0, 5, 0);
  g.add(l);
}
RBSHOP.push({ id: 'helper3', g: '♾️ 영구 패스', n: '🐕 도우미 칸 +1', t: '도우미 펫을 3마리까지 데리고 다녀요', rb: 79, k: 'perk' });

/* =====================================================================
   33. 동물 합성 (같은 동물 3마리 → 한 단계 큰 동물)
   ===================================================================== */
const fuseKey = an => an.k === 'pumpkin' ? '' : an.a + '_' + an.r + '_' + an.sz + '_' + an.mu;
function fuseGroups() {
  const g = {};
  S.animals.concat(S.store).forEach(an => {
    if (an.boost || an.sz >= 4 || an.k === 'pumpkin') return;
    const k = fuseKey(an);
    (g[k] = g[k] || []).push(an);
  });
  return Object.values(g).filter(l => l.length >= 3).sort((a, b) => baseIncome(b[0]) - baseIncome(a[0]));
}
function fusePrice(an) { return baseIncome(an) * 60; }
function doFuse(list) {
  const three = list.slice(0, 3);
  const price = fusePrice(three[0]);
  if (!spend(price)) return;
  const ids = new Set(three.map(a => a.id));
  const wasBase = three.some(a => S.animals.includes(a));
  S.animals = S.animals.filter(a => !ids.has(a.id));
  S.store = S.store.filter(a => !ids.has(a.id));
  const nu = { id: uid(), a: three[0].a, r: three[0].r, sz: three[0].sz + 1, mu: three[0].mu, lv: Math.max(...three.map(a => a.lv || 1)) };
  if (Math.random() < .08 * luck() && nu.mu < 3) { nu.mu++; toast('✨ 합성 중에 변이가 생겼어요!', 2500); }
  if (S.animals.length < slotCap()) S.animals.push(nu); else S.store.push(nu);
  if (wasBase || S.animals.includes(nu)) rebuildPlot();
  S.fused = (S.fused || 0) + 1;
  starAdd(5);
  bigJingle();
  banner('🧬 ' + animalTitle(nu) + '!', '#a5f3fc', 2400);
  saveNow();
}
function renderFuse() {
  let h = '<p style="font-size:13px;text-align:center;margin:0 0 6px">똑같은 동물(지역·순위·크기·변이) <b>3마리</b>를 합치면 한 단계 큰 동물 1마리가 돼요!<br>작은 → 보통 → 큰 → 거대한 → 초거대 (수입 ×0.8 → ×1 → ×1.5 → ×3 → ×10)</p>';
  const gs = fuseGroups();
  if (!gs.length) h += '<p style="text-align:center;opacity:.8">합칠 수 있는 동물이 아직 없어요 (같은 동물 3마리 필요)</p>';
  gs.forEach((l, i) => {
    const an = l[0], d = animalDef(an);
    const next = Object.assign({}, an, { sz: an.sz + 1 });
    h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${esc(animalTitle(an))} ×${l.length}</b><small>→ ${esc(animalTitle(next))} · ${money(animalIncome(an) * 3)} → ${money(animalIncome(next))}/초</small></div><button data-fu="${i}" class="${S.money >= fusePrice(an) ? '' : 'dis'}">🧬 ${money(fusePrice(an))}</button></div>`;
  });
  return h;
}

/* =====================================================================
   34. 동물 레벨업 (맛있는 간식 주기)
   ===================================================================== */
const ANIMAL_MAX_LV = 10;
const lvMul = an => 1 + ((an.lv || 1) - 1) * .25;
function lvPrice(an) { return baseIncome(an) / lvMul(an) * 90 * Math.pow(an.lv || 1, 1.6); }
function levelUpAnimal(an) {
  if ((an.lv || 1) >= ANIMAL_MAX_LV) return toast('이미 최고 레벨이에요');
  if (!spend(lvPrice(an))) return;
  an.lv = (an.lv || 1) + 1;
  const o = plotObjs.get(an.id);
  if (o) { o.jump = .8; floatAt('⬆️ Lv.' + an.lv, o.x, 4, o.z, '#fde047', 20); }
  sfx(900, .1); setTimeout(() => sfx(1350, .12), 80);
  toast('🍖 ' + animalDef(an).n + ' Lv.' + an.lv + '! 수입 +25%');
  saveNow();
}

/* =====================================================================
   35. 물약 (돈으로 사는 5분 효과)
   ===================================================================== */
const POTIONS = [
  { id: 'luck', n: '🍀 행운 물약', d: '행운 ×2 (5분)', mul: 300 },
  { id: 'pow',  n: '💪 힘 물약',   d: '던지는 거리 +15% (5분)', mul: 400 },
  { id: 'cash', n: '💰 돈 물약',   d: '모든 수입 ×1.5 (5분)', mul: 500 },
  { id: 'xp',   n: '📘 공부 물약', d: '철봉 경험치 ×2 (5분)', mul: 200 }
];
function potOn(id) { return S.pot && S.pot[id] && S.pot[id] > Date.now(); }
function potPrice(p) { return Math.max(300, incomePerSec() * p.mul); }
function drinkPotion(id) {
  const p = POTIONS.find(x => x.id === id);
  if (!spend(potPrice(p))) return;
  S.pot = S.pot || {};
  S.pot[id] = Math.max(Date.now(), S.pot[id] || 0) + 300000;
  slide(400, 1200, .4, 'sine', .07);
  toast('🧪 ' + p.n + '! ' + p.d, 2400);
  saveNow();
  renderShop();
}
function renderPotions() {
  let h = '<p style="text-align:center;font-size:13px">마시면 5분 동안 효과가 있어요 · 여러 번 마시면 시간이 늘어나요</p>';
  POTIONS.forEach(p => {
    const left = potOn(p.id) ? fmtTime((S.pot[p.id] - Date.now()) / 1000) : '';
    h += `<div class="row"><div class="em">🧪</div><div class="tx"><b>${p.n}</b><small>${p.d}${left ? ' · ✅ ' + left + ' 남음' : ''}</small></div><button data-pot="${p.id}" class="${S.money >= potPrice(p) ? '' : 'dis'}">${money(potPrice(p))}</button></div>`;
  });
  return h;
}
function potLabel() {
  const on = POTIONS.filter(p => potOn(p.id)).map(p => p.n.split(' ')[0] + fmtTime((S.pot[p.id] - Date.now()) / 1000));
  return on.join(' ');
}

/* =====================================================================
   36. 잡은 동물 3D 미리보기
   ===================================================================== */
let prevR = null, prevS = null, prevC = null, prevObj = null;
function previewInit() {
  if (prevR) return;
  prevR = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  prevR.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  prevR.setSize(220, 170);
  prevS = new THREE.Scene();
  prevS.add(new THREE.HemisphereLight(0xffffff, 0x88aa66, 1));
  const dl = new THREE.DirectionalLight(0xffffff, .6);
  dl.position.set(3, 6, 4);
  prevS.add(dl);
  prevC = new THREE.PerspectiveCamera(35, 220 / 170, .1, 100);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, .3, 24), new THREE.MeshLambertMaterial({ color: 0x4ade80 }));
  base.position.y = -.15;
  prevS.add(base);
}
function previewShow(an, host) {
  try {
    previewInit();
    if (prevObj) dropObj(prevObj);
    prevObj = buildAnimal(animalDef(an), { size: an.sz, mu: an.mu, scale: 1 });
    scene.remove(prevObj);
    const box = new THREE.Box3().setFromObject(prevObj);
    const size = box.getSize(new THREE.Vector3());
    const k = 2.6 / Math.max(size.x, size.y, size.z, .1);
    prevObj.scale.multiplyScalar(k);
    prevS.add(prevObj);
    const box2 = new THREE.Box3().setFromObject(prevObj);
    const h = box2.max.y - box2.min.y;
    prevC.position.set(0, h * .6 + 1, 6);
    prevC.lookAt(0, h * .45, 0);
    host.innerHTML = '';
    host.appendChild(prevR.domElement);
    prevR.domElement.style.cssText = 'width:220px;height:170px;display:block;margin:0 auto';
  } catch (e) { /* 미리보기 없이 */ }
}
function updatePreview(t) {
  if (!prevObj || !prevR || !$('ovInfo').classList.contains('on') || !prevR.domElement.isConnected) return;
  prevObj.rotation.y = t * .9;
  animIdle(prevObj.userData, t);
  prevR.render(prevS, prevC);
}

/* =====================================================================
   37. 행운의 룰렛 (하루 1번 무료)
   ===================================================================== */
const WHEEL = [
  { n: '💵 5분 수입', c: '#22c55e', f: () => { const g = Math.max(200, incomePerSec() * 300); S.money += g; S.earned += g; return money(g); } },
  { n: '🍀 행운 ×2 10분', c: '#10b981', f: () => { S.luckMul = Math.max(S.luckMul, 2); S.luckUntil = Math.max(Date.now(), S.luckUntil) + 600000; return '행운 ×2 10분'; } },
  { n: '💪 레벨 +3', c: '#3b82f6', f: () => { S.lvl += 3; return '레벨 +3'; } },
  { n: '💵 30분 수입', c: '#16a34a', f: () => { const g = Math.max(800, incomePerSec() * 1800); S.money += g; S.earned += g; return money(g); } },
  { n: '🧪 돈 물약', c: '#f59e0b', f: () => { S.pot = S.pot || {}; S.pot.cash = Math.max(Date.now(), S.pot.cash || 0) + 300000; return '돈 물약 5분'; } },
  { n: '⭐ 별 +20', c: '#eab308', f: () => { starAdd(20); return '별 +20'; } },
  { n: '🥚 지역 알', c: '#a855f7', f: () => { setTimeout(() => hatchArea(Math.max(0, S.bestArea)), 600); return AREAS[Math.max(0, S.bestArea)].n + ' 알'; } },
  { n: '🍀 행운의 알!', c: '#ef4444', w: .25, f: () => { S.eggs.lucky = (S.eggs.lucky || 0) + 1; return '🍀 행운의 알 (알 상점에서 열기)'; } }
];
const wheelBtn = (() => {
  const b = document.createElement('button');
  b.style.cssText = 'position:absolute;left:10px;top:calc(50% + 52px);z-index:6;border:2px solid #fff;border-radius:14px;padding:8px 10px;font-weight:900;font-size:12px;color:#fff;background:linear-gradient(180deg,#facc15,#b45309);cursor:pointer;text-align:center;line-height:1.3';
  b.innerHTML = '🎡<br>룰렛';
  b.onclick = () => openWheel();
  document.body.appendChild(b);
  return b;
})();
function wheelFree() { return S.wheelDay !== new Date().toISOString().slice(0, 10); }
let wheelSpin = null;
function openWheel() {
  if (TH.st !== 'idle') return;
  closeAll();
  const spins = (S.spins || 0) + (wheelFree() ? 1 : 0);
  $('catchCard').innerHTML = `<h2>🎡 행운의 룰렛</h2><canvas id="wheelC" width="300" height="300" style="width:260px;height:260px;display:block;margin:0 auto"></canvas>
    <p style="text-align:center;font-size:13px">남은 돌리기 <b>${spins}</b>번 · 하루 1번 무료 · ⭐ 별 패스에서도 얻어요</p>
    <button class="btn y" id="wSpin" ${spins ? '' : 'style="opacity:.5"'}>돌리기!</button><button class="btn" id="wClose">닫기</button>`;
  $('ovInfo').classList.add('on');
  drawWheel(0);
  $('wClose').onclick = () => { if (!wheelSpin) $('ovInfo').classList.remove('on'); };
  $('wSpin').onclick = () => {
    if (wheelSpin) return;
    if (wheelFree()) S.wheelDay = new Date().toISOString().slice(0, 10);
    else if ((S.spins || 0) > 0) S.spins--;
    else return toast('돌리기가 없어요');
    const tot = WHEEL.reduce((a, b) => a + (b.w || 1), 0);
    let x = Math.random() * tot, idx = 0;
    for (let i = 0; i < WHEEL.length; i++) { x -= WHEEL[i].w || 1; if (x <= 0) { idx = i; break; } }
    const seg = Math.PI * 2 / WHEEL.length;
    const target = Math.PI * 2 * 6 + (Math.PI * 1.5 - (idx + .5) * seg);
    wheelSpin = { t: 0, dur: 3.6, to: target, idx };
  };
}
function drawWheel(ang) {
  const c = $('wheelC');
  if (!c) return;
  const x = c.getContext('2d'), n = WHEEL.length, seg = Math.PI * 2 / n;
  x.clearRect(0, 0, 300, 300);
  for (let i = 0; i < n; i++) {
    x.beginPath();
    x.moveTo(150, 150);
    x.arc(150, 150, 140, ang + i * seg, ang + (i + 1) * seg);
    x.fillStyle = WHEEL[i].c;
    x.fill();
    x.strokeStyle = '#fff';
    x.lineWidth = 3;
    x.stroke();
    x.save();
    x.translate(150, 150);
    x.rotate(ang + (i + .5) * seg);
    x.fillStyle = '#fff';
    x.font = 'bold 15px sans-serif';
    x.textAlign = 'right';
    x.fillText(WHEEL[i].n, 130, 5);
    x.restore();
  }
  x.beginPath(); x.arc(150, 150, 22, 0, Math.PI * 2); x.fillStyle = '#fff'; x.fill();
  x.beginPath(); x.moveTo(150, 2); x.lineTo(138, 26); x.lineTo(162, 26); x.fillStyle = '#ef4444'; x.fill();
}
function updateWheel(dt) {
  if (!wheelSpin) return;
  wheelSpin.t += dt;
  const k = clamp(wheelSpin.t / wheelSpin.dur, 0, 1);
  const ang = wheelSpin.to * easeOut(k);
  drawWheel(ang);
  if (Math.floor(ang / (Math.PI * 2 / WHEEL.length)) !== wheelSpin.lastSeg) { wheelSpin.lastSeg = Math.floor(ang / (Math.PI * 2 / WHEEL.length)); sfx(900, .02, 'square', .03); }
  if (k >= 1) {
    const w = WHEEL[wheelSpin.idx];
    wheelSpin = null;
    const r = w.f();
    bigJingle();
    toast('🎡 ' + w.n + ' 당첨! ' + r, 3200);
    saveNow();
    setTimeout(() => { if ($('wheelC')) openWheel(); }, 1200);
  }
}

/* =====================================================================
   38. ⭐ 별 패스 (놀면서 별을 모아 보상 받기)
   ===================================================================== */
const PASS_TIERS = 30;
const PASS_STEP = 40;
function passReward(i) {
  const kinds = ['cash', 'cash', 'luck', 'spin', 'cash', 'pot', 'cash', 'egg', 'cash', 'spin'];
  const k = i === PASS_TIERS - 1 ? 'lucky' : kinds[i % kinds.length];
  return k;
}
function passRewardText(i) {
  const k = passReward(i);
  if (k === 'cash') return '💵 ' + (2 + i) + '분 수입';
  if (k === 'luck') return '🍀 행운 ×2 10분';
  if (k === 'spin') return '🎡 룰렛 1번';
  if (k === 'pot') return '🧪 돈 물약';
  if (k === 'egg') return '🥚 지역 알';
  return '🍀 행운의 알!';
}
function starAdd(v) {
  v = Math.max(1, Math.round(v * (1 + resBonus('star'))));
  S.star = (S.star || 0) + v;
  const tier = Math.floor(S.star / PASS_STEP);
  S.passGot = S.passGot || {};
  if (tier > (S.passSeen || 0)) {
    S.passSeen = tier;
    if (tier <= PASS_TIERS) { feed('⭐ 별 패스 ' + Math.min(tier, PASS_TIERS) + '단계 달성! 📜 퀘스트에서 보상을 받아요', '#fde047'); $('qDot').classList.add('on'); }
  }
}
function claimPass(i) {
  S.passGot = S.passGot || {};
  if (S.passGot[i] || Math.floor((S.star || 0) / PASS_STEP) <= i) return;
  S.passGot[i] = 1;
  const k = passReward(i);
  if (k === 'cash') { const g = Math.max(300, incomePerSec() * 60 * (2 + i)); S.money += g; S.earned += g; }
  else if (k === 'luck') { S.luckMul = Math.max(S.luckMul, 2); S.luckUntil = Math.max(Date.now(), S.luckUntil) + 600000; }
  else if (k === 'spin') S.spins = (S.spins || 0) + 1;
  else if (k === 'pot') { S.pot = S.pot || {}; S.pot.cash = Math.max(Date.now(), S.pot.cash || 0) + 300000; }
  else if (k === 'egg') setTimeout(() => hatchArea(Math.max(0, S.bestArea)), 300);
  else if (k === 'lucky') { S.eggs.lucky = (S.eggs.lucky || 0) + 1; award(5); }
  jingle();
  toast('⭐ ' + passRewardText(i) + ' 받았어요!');
  saveNow();
}
function renderPass() {
  const tier = Math.floor((S.star || 0) / PASS_STEP);
  let h = `<p style="text-align:center;font-size:13px;margin:0">던지기 · 잡기 · 완벽한 던지기 · 합성으로 ⭐ 별을 모아요<br>⭐ ${fmtInt(S.star || 0)} · ${Math.min(tier, PASS_TIERS)}/${PASS_TIERS}단계 (다음 단계까지 ${PASS_STEP - (S.star || 0) % PASS_STEP})</p>`;
  for (let i = 0; i < PASS_TIERS; i++) {
    const ok = tier > i, got = S.passGot && S.passGot[i];
    h += `<div class="row" style="${ok ? '' : 'opacity:.55'}"><div class="em">${got ? '✅' : ok ? '🎁' : '🔒'}</div><div class="tx"><b>${i + 1}단계 · ⭐ ${(i + 1) * PASS_STEP}</b><small>${passRewardText(i)}</small></div>${got ? '<button class="dis">받음</button>' : `<button data-pass="${i}" class="${ok ? '' : 'dis'}">받기</button>`}</div>`;
  }
  return h;
}

/* =====================================================================
   39. 친구 봇의 교환 제안
   ===================================================================== */
let tradeT = 200;
function updateTrades(dt) {
  if (S.animals.length < 4 || TH.st !== 'idle' || anyPanel()) return;
  tradeT -= dt;
  if (tradeT > 0) return;
  tradeT = rnd(220, 380);
  offerTrade();
}
function offerTrade() {
  if (!bots.length) return;
  const b = pick(bots);
  // 내 동물 중 하나를 원해요 (보통 약한 동물)
  const mine = S.animals.slice().sort((x, y) => baseIncome(x) - baseIncome(y));
  const want = mine[Math.floor(Math.random() * Math.max(1, Math.floor(mine.length / 2)))];
  const a = clamp(want.a + (Math.random() < .5 ? 0 : 1), 0, Math.max(0, S.bestArea));
  const give = { id: uid(), a, r: clamp(want.r + ri(0, 2), 1, 8), sz: ri(1, 2), mu: Math.random() < .12 ? 1 : 0 };
  if (baseIncome(give) <= baseIncome(want)) give.r = clamp(give.r + 1, 1, 8);
  const dw = animalDef(want), dg = animalDef(give);
  $('catchCard').innerHTML = `<h2>🤝 ${esc(b.n)}님의 교환 제안</h2>
    <div style="display:flex;align-items:center;justify-content:space-around;gap:8px;margin:10px 0">
      <div style="text-align:center"><div style="font-size:50px">${dw.em}</div><b>${esc(animalTitle(want))}</b><br><small>${money(animalIncome(want))}/초</small><br><span style="color:#fca5a5">줘요</span></div>
      <div style="font-size:34px">➡️</div>
      <div style="text-align:center"><div style="font-size:50px">${dg.em}</div><b>${esc(animalTitle(give))}</b><br><small>${money(animalIncome(give))}/초</small><br><span style="color:#86efac">받아요</span></div>
    </div>
    <p style="text-align:center;font-size:13px">"${pick(['이거랑 바꿀래?', '나 이 동물 정말 갖고 싶어!', '좋은 거래야, 어때?', '내 동물도 귀여워!'])}"</p>
    <button class="btn g" id="trY">바꾸기</button><button class="btn" id="trN">거절하기</button>`;
  $('ovInfo').classList.add('on');
  sfx(700, .1); setTimeout(() => sfx(900, .1), 100);
  $('trY').onclick = () => {
    const i = S.animals.indexOf(want);
    if (i < 0) { $('ovInfo').classList.remove('on'); return; }
    S.animals[i] = give;
    registerCatch(give);
    rebuildPlot();
    S.trades = (S.trades || 0) + 1;
    feed(`🤝 <b>${b.n}</b>님과 교환했어요! ${dg.em} ${dg.n}`, '#86efac');
    jingle();
    $('ovInfo').classList.remove('on');
    saveNow();
  };
  $('trN').onclick = () => { $('ovInfo').classList.remove('on'); feed(`🙅 <b>${b.n}</b>님의 제안을 거절했어요`, '#cbd5e1'); };
}

/* =====================================================================
   40. 지역 구경하기 (카메라 여행)
   ===================================================================== */
const TOUR = { on: false, a: 0, t: 0 };
function startTour(a) {
  if (TH.st !== 'idle') return;
  closeAll();
  if (P.onBar !== null) stopTrain();
  TOUR.on = true;
  TOUR.a = a;
  TOUR.t = 0;
  TH.st = 'tour';
  cam.mode = 'tour';
  banner(AREAS[a].em + ' ' + AREAS[a].n + ' 구경', '#fef08a', 2000);
  $('throwBtn').innerHTML = '⏹️<small>그만</small>';
}
function endTour() {
  TOUR.on = false;
  TH.st = 'idle';
  cam.mode = 'hub';
  camera.position.set(P.x, 12, P.z + 16);
  updateHud(true);
}
function tourCamera(dt) {
  TOUR.t += dt;
  const a = TOUR.a, s = AREAS[a].start, e = areaEnd(a);
  const k = (TOUR.t / 14) % 1;
  const d = s + (e - s) * k;
  const tx = Math.sin(TOUR.t * .4) * 22, ty = 14 + Math.sin(TOUR.t * .3) * 4, tz = -d + 20;
  camera.position.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * 2));
  cam.lx = 0; cam.ly = 2; cam.lz = -d - 10;
  camera.lookAt(cam.lx, cam.ly, cam.lz);
  if (TOUR.t > 28) endTour();
}
function renderTourList() {
  let h = '<h3>🗺️ 지역 구경하기</h3><p style="font-size:12px;opacity:.85;margin:0">가 본 지역을 카메라로 날아가며 구경해요</p><div class="agrid">';
  AREAS.forEach((ar, a) => {
    const ok = a <= S.bestArea;
    h += `<div class="ac ${ok ? '' : 'lock'}" data-tour="${ok ? a : ''}"><div class="e">${ok ? ar.em : '🔒'}</div><b>${ar.n}</b>${fmtInt(ar.start)}</div>`;
  });
  return h + '</div>';
}

/* =====================================================================
   41. 자랑 전시관 (가장 비싼 동물 6마리)
   ===================================================================== */
const SHOW = { x: -40, z: 80, objs: [], key: '' };
{
  const g = new THREE.Group();
  g.position.set(SHOW.x, 0, SHOW.z);
  HUB.add(g);
  mesh(BOX, mat('#e7e5e4'), 26, .4, 12, 0, .2, 0, g);
  mesh(BOX, mat('#a8a29e'), 26, 8, .5, 0, 4, 6, g);
  for (const sx of [-1, 1]) mesh(BOX, mat('#a8a29e'), .5, 8, 12, sx * 13, 4, 0, g);
  for (let i = 0; i < 6; i++) {
    mesh(CYL, mat('#facc15'), 2.6, 1.2, 2.6, -10 + i * 4, .9, 1, g);
    mesh(CYL, mat('#fef08a'), 2.2, .1, 2.2, -10 + i * 4, 1.55, 1, g);
  }
  const s = bigSign('🏆 자랑 전시관', '내가 잡은 최고의 동물들', '#fef08a', '#78350f');
  s.scale.set(14, 14, 14);
  s.position.set(0, 10.5, 6);
  s.rotation.y = Math.PI;
  g.add(s);
  SHOW.g = g;
}
function updateShowcase() {
  const top = S.animals.concat(S.store).slice().sort((a, b) => baseIncome(b) - baseIncome(a)).slice(0, 6);
  const key = top.map(a => a.id + (a.lv || 1)).join(',');
  if (key === SHOW.key) return;
  SHOW.key = key;
  SHOW.objs.forEach(o => SHOW.g.remove(o));
  SHOW.objs = [];
  top.forEach((an, i) => {
    const m = buildAnimal(animalDef(an), { size: an.sz, mu: an.mu, scale: .5 });
    m.position.set(-10 + i * 4, 1.6, 1);
    m.rotation.y = Math.PI;
    SHOW.g.add(m);
    const l = label((an.name ? an.name + ' · ' : '') + money(animalIncome(an)) + '/초', RANKS[an.r].c, 3.2);
    l.position.set(-10 + i * 4, 6.2, 1);
    SHOW.g.add(l);
    SHOW.objs.push(m, l);
  });
}
function animShowcase(t) {
  SHOW.objs.forEach((o, i) => { if (o.userData && o.userData.body) { o.rotation.y = Math.PI + Math.sin(t * .6 + i) * .6; animIdle(o.userData, t + i); } });
}

/* =====================================================================
   42. 슈퍼 던지기 (10번 던지면 1번 충전)
   ===================================================================== */
const SUPER = { charge: 0, ready: false, active: false };
const superBtn = (() => {
  const b = document.createElement('button');
  b.style.cssText = 'border:2px solid #fff;border-radius:14px;padding:7px 10px;font-weight:900;font-size:12px;color:#fff;background:#475569;cursor:pointer';
  b.textContent = '⚡ 0/10';
  b.onclick = () => {
    if (!SUPER.ready) return toast('⚡ 10번 던지면 슈퍼 던지기가 충전돼요');
    SUPER.active = !SUPER.active;
    b.style.background = SUPER.active ? 'linear-gradient(180deg,#facc15,#ea580c)' : 'linear-gradient(180deg,#a855f7,#6d28d9)';
    toast(SUPER.active ? '⚡ 다음 던지기가 슈퍼 던지기! (거리 ×1.5 · 큰 동물 확정)' : '⚡ 슈퍼 던지기를 아껴 둬요');
  };
  $('throwWrap').insertBefore(b, $('throwWrap').firstChild);
  return b;
})();
function superAfterThrow() {
  if (SUPER.active) {
    SUPER.active = false;
    SUPER.ready = false;
    SUPER.charge = 0;
  } else if (!SUPER.ready) {
    SUPER.charge++;
    if (SUPER.charge >= 10) { SUPER.ready = true; feed('⚡ 슈퍼 던지기 충전 완료! ⚡ 버튼을 눌러 써요', '#fde047'); sfx(1500, .2); }
  }
  superBtn.textContent = SUPER.ready ? (SUPER.active ? '⚡ 슈퍼 ON' : '⚡ 슈퍼 준비!') : '⚡ ' + SUPER.charge + '/10';
  superBtn.style.background = SUPER.active ? 'linear-gradient(180deg,#facc15,#ea580c)' : SUPER.ready ? 'linear-gradient(180deg,#a855f7,#6d28d9)' : '#475569';
}

/* =====================================================================
   43. 동물 이름 짓기 · 울음소리
   ===================================================================== */
function renameAnimal(an) {
  $('catchCard').innerHTML = `<div class="big">${animalDef(an).em}</div><h2>이름 지어 주기</h2>
    <input id="nmIn" maxlength="10" value="${esc(an.name || '')}" placeholder="${esc(animalDef(an).n)}" style="width:100%;padding:12px;border-radius:12px;border:0;font-size:18px;font-weight:900;text-align:center">
    <button class="btn g" id="nmOk">좋아요</button><button class="btn" id="nmNo">취소</button>`;
  $('ovInfo').classList.add('on');
  const inp = $('nmIn');
  inp.addEventListener('keydown', e => e.stopPropagation());
  setTimeout(() => inp.focus(), 50);
  $('nmOk').onclick = () => {
    const v = inp.value.replace(/[<>]/g, '').trim().slice(0, 10);
    an.name = v || undefined;
    $('ovInfo').classList.remove('on');
    SHOW.key = '';
    rebuildPlot();
    saveNow();
    toast(v ? '🏷️ ' + v + '(이)라고 부를게요!' : '이름을 지웠어요');
  };
  $('nmNo').onclick = () => $('ovInfo').classList.remove('on');
}
function animalCry(an) {
  const t = animalDef(an).t;
  if (t === 'bird') { sfx(1600, .08, 'sine', .05); setTimeout(() => sfx(1900, .08, 'sine', .05), 90); }
  else if (t === 'fish' || t === 'octo') slide(500, 250, .3, 'sine', .05);
  else if (t === 'dino' || an.r >= 7) slide(200, 90, .6, 'sawtooth', .06);
  else if (t === 'insect') sfx(2400, .05, 'square', .02);
  else slide(700, 400, .25, 'triangle', .05);
}

/* =====================================================================
   44. 낮과 밤
   ===================================================================== */
const DAYN = { t: 60, len: 600 };
const nightNow = () => { const k = DAYN.t / DAYN.len; return k > .7; };
const lampMat = new THREE.MeshLambertMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 0 });
{
  for (let i = 0; i < 8; i++) {
    const x = i % 2 ? 7 : -7, z = 28 + Math.floor(i / 2) * 16;
    mesh(CYL, mat('#334155'), .25, 5, .25, x, 2.5, z, HUB);
    mesh(SPH, lampMat, .9, .9, .9, x, 5.3, z, HUB);
  }
}
let wasNight = false;
function updateDayNight(dt) {
  DAYN.t = (DAYN.t + dt) % DAYN.len;
  const n = nightNow();
  const k = DAYN.t / DAYN.len;
  const dark = k > .7 ? Math.min(1, (k - .7) / .05) * (k > .95 ? (1 - k) / .05 : 1) : 0;
  lampMat.emissiveIntensity = dark * 1.3;
  sun.intensity = .55 * (1 - dark * .7);
  scene.background.lerp(new THREE.Color(0x1e1b4b), dark * .55);
  scene.fog.color.lerp(new THREE.Color(0x1e1b4b), dark * .5);
  if (n !== wasNight) {
    wasNight = n;
    if (n) { feed('🌙 밤이 됐어요! 밤에는 🌟 네온 변이가 2배로 잘 나와요', '#c4b5fd'); }
    else feed('☀️ 아침이 밝았어요', '#fde68a');
  }
}

/* =====================================================================
   45. 수입 그래프 · 다음 추천
   ===================================================================== */
const incHist = [];
let incHistT = 0;
function updateIncHist(dt) {
  incHistT -= dt;
  if (incHistT > 0) return;
  incHistT = 10;
  incHist.push(incomePerSec());
  if (incHist.length > 60) incHist.shift();
}
function drawIncChart(host) {
  const c = document.createElement('canvas');
  c.width = 480; c.height = 150;
  c.style.cssText = 'width:100%;height:auto;background:#052e16;border-radius:12px;display:block';
  const x = c.getContext('2d');
  const data = incHist.length > 1 ? incHist : [0, incomePerSec()];
  const mx = Math.max(...data, 1), mn = Math.min(...data);
  x.strokeStyle = '#ffffff22';
  for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, i * 37); x.lineTo(480, i * 37); x.stroke(); }
  x.strokeStyle = '#4ade80';
  x.lineWidth = 3;
  x.beginPath();
  data.forEach((v, i) => {
    const px = i / (data.length - 1) * 470 + 5, py = 140 - (v - mn * .9) / (mx - mn * .9 || 1) * 125;
    if (i) x.lineTo(px, py); else x.moveTo(px, py);
  });
  x.stroke();
  x.fillStyle = '#fef08a';
  x.font = 'bold 14px sans-serif';
  x.fillText('최고 ' + money(mx) + '/초', 8, 18);
  x.fillStyle = '#bbf7d0';
  x.fillText('최근 10분 수입 변화', 330, 18);
  host.appendChild(c);
}
function recommend() {
  const nextFood = FOODS.find(f => !S.foods[f.id]);
  const nextBar = BARS[S.bars];
  const opts = [];
  if (S.animals.length < slotCap()) opts.push('🏡 기지에 빈칸이 있어요 · 먹이를 더 던져요!');
  if (nextFood && S.money >= nextFood.price) opts.push(`🛒 ${nextFood.em} ${nextFood.n}을(를) 살 수 있어요 (${money(nextFood.price)})`);
  if (nextBar && S.money >= nextBar.price) opts.push(`🏋️ ${nextBar.n}을(를) 살 수 있어요 (더 빨리 레벨업)`);
  if (S.slotUp < SLOT_MAX_UP && S.money >= slotUpPrice() && S.animals.length >= slotCap()) opts.push('🏡 기지를 넓힐 수 있어요');
  if (fuseGroups().length) opts.push('🧬 합성할 수 있는 동물이 있어요 (🏡 기지 › 합성)');
  const nextArea = AREAS[Math.min(NA - 1, areaAt(throwPower() + 20) + 1)];
  if (nextArea) opts.push(`💪 ${nextArea.em} ${nextArea.n}(${fmtInt(nextArea.start)} 스터드)까지 레벨 ${Math.max(0, Math.ceil((nextArea.start - 32) / 5) - S.lvl)} 더!`);
  return opts.slice(0, 3);
}

/* =====================================================================
   46. 우편함
   ===================================================================== */
const MAIL = [
  { id: 'welcome', t: '🎉 동물에게 먹이 던지기에 온 걸 환영해요!', b: '선물로 💵 5분 수입과 🍀 행운 2배 10분을 보내요.', f: () => { const g = Math.max(200, incomePerSec() * 300); S.money += g; S.luckMul = Math.max(S.luckMul, 2); S.luckUntil = Math.max(Date.now(), S.luckUntil) + 600000; return money(g); } },
  { id: 'update1', t: '📢 업데이트: 합성 · 별 패스 · 룰렛!', b: '같은 동물 3마리를 합치면 더 큰 동물이 돼요. 놀면서 ⭐ 별을 모아 보상을 받아요.', f: () => { S.spins = (S.spins || 0) + 1; return '🎡 룰렛 1번'; } },
  { id: 'update2', t: '📢 도우미 펫이 생겼어요!', b: '상점 › 도우미 탭에서 강아지·앵무새 같은 도우미를 데려가요.', f: () => { starAdd(30); return '⭐ 별 30개'; } }
];
const mailBtn = (() => {
  const b = document.createElement('button');
  b.style.cssText = 'position:absolute;left:10px;top:calc(50% + 104px);z-index:6;border:2px solid #fff;border-radius:14px;padding:8px 10px;font-weight:900;font-size:12px;color:#fff;background:linear-gradient(180deg,#38bdf8,#0369a1);cursor:pointer;text-align:center;line-height:1.3;display:none';
  b.innerHTML = '📮<br>우편';
  b.onclick = () => openMail();
  document.body.appendChild(b);
  return b;
})();
function unreadMail() { S.mail = S.mail || {}; return MAIL.filter(m => !S.mail[m.id]); }
function openMail() {
  if (TH.st !== 'idle') return;
  closeAll();
  const l = unreadMail();
  let h = '<h2>📮 우편함</h2>';
  if (!l.length) h += '<p style="text-align:center;opacity:.8">새 우편이 없어요</p>';
  l.forEach(m => { h += `<div class="row"><div class="em">✉️</div><div class="tx"><b>${m.t}</b><small>${m.b}</small></div><button data-mail="${m.id}">받기</button></div>`; });
  h += '<h3>💡 지금 하면 좋은 일</h3>' + recommend().map(t => `<div class="row"><div class="tx"><small>${t}</small></div></div>`).join('');
  h += '<h3>📈 수입 그래프</h3><div id="incChart"></div><button class="btn" id="mlClose">닫기</button>';
  $('catchCard').innerHTML = h;
  $('ovInfo').classList.add('on');
  drawIncChart($('incChart'));
  $('mlClose').onclick = () => $('ovInfo').classList.remove('on');
  $('catchCard').querySelectorAll('[data-mail]').forEach(b => { b.onclick = () => {
    const m = MAIL.find(x => x.id === b.dataset.mail);
    S.mail[m.id] = 1;
    const r = m.f();
    jingle();
    toast('📮 ' + r + ' 받았어요!');
    saveNow();
    openMail();
  }; });
}
let mailT = 0;
function updateMailBtn(dt) {
  mailT -= dt;
  if (mailT > 0) return;
  mailT = 2;
  const n = unreadMail().length;
  mailBtn.style.display = 'block';
  mailBtn.innerHTML = n ? '📮<br>우편 ' + n : '📮<br>우편';
  mailBtn.style.animation = n ? 'pulse .5s infinite alternate' : '';
}

/* =====================================================================
   47. 🎃 할로윈 이벤트 (사탕 모으기 · 사탕 상점)
   ===================================================================== */
const HALLO = {
  on: true,
  items: [
    { id: 'hfood', n: '🍬 사탕 먹이', d: '던지면 어느 지역이든 7~8순위 동물이 잘 와요 (1번 쓰면 사라져요)', c: 60, k: 'food' },
    { id: 'hegg', n: '🎃 할로윈 알', d: '가장 좋은 동물의 1~9배 · 1%로 호박 괴물!', c: 250, k: 'egg' },
    { id: 'htrail', n: '🦇 박쥐 꼬리', d: '먹이 뒤에 보라색 박쥐 꼬리', c: 120, k: 'trail' },
    { id: 'hluck', n: '👻 유령 행운 ×3 (10분)', d: '행운 ×3', c: 90, k: 'luck' },
    { id: 'hpump', n: '🎃 호박 괴물 (확정)', d: '특별한 호박 괴물 1마리 (수입 ×25)', c: 1500, k: 'pump' }
  ]
};
const candyBadge = (() => {
  const d = document.createElement('div');
  d.className = 'chip';
  d.style.cssText = 'background:#7c2d12d9;border-color:#fdba74;color:#fed7aa;cursor:pointer;pointer-events:auto';
  d.onclick = () => openHalloween();
  $('hud').appendChild(d);
  return d;
})();
function candyGain(an) {
  if (!HALLO.on) return;
  const n = 1 + (an.r >= 5 ? 1 : 0) + (an.r >= 7 ? 2 : 0) + (an.mu ? 2 : 0) + (AREAS[an.a].deco === 'harvest' ? 3 : 0);
  S.candy = (S.candy || 0) + n;
  setTimeout(() => floatText('🍬 +' + n, innerWidth / 2, innerHeight * .3, '#fdba74', 20), 300);
}
function openHalloween() {
  if (TH.st !== 'idle') return;
  closeAll();
  let h = `<h2>🎃 할로윈 사탕 상점</h2><p style="text-align:center">🍬 사탕 <b>${fmtInt(S.candy || 0)}</b>개 · 동물을 잡을 때마다 사탕이 생겨요 (수확의 들판에서는 더 많이!)</p>`;
  HALLO.items.forEach(it => {
    const own = it.k === 'trail' && S.trOwn && S.trOwn.bat;
    const extra = it.k === 'food' ? ' · 보유 ' + (S.hfood || 0) : '';
    h += `<div class="row"><div class="tx"><b>${it.n}</b><small>${it.d}${extra}</small></div>${own ? '<button class="dis">보유</button>' : `<button data-hw="${it.id}" class="${(S.candy || 0) >= it.c ? '' : 'dis'}">🍬 ${it.c}</button>`}</div>`;
  });
  if (S.hfood) h += `<button class="btn y" id="useHF">${S.useHfood ? '🍬 사탕 먹이 사용 중 (끄기)' : '🍬 다음 던지기에 사탕 먹이 쓰기'}</button>`;
  h += '<button class="btn" id="hwClose">닫기</button>';
  $('catchCard').innerHTML = h;
  $('ovInfo').classList.add('on');
  $('hwClose').onclick = () => $('ovInfo').classList.remove('on');
  const uh = $('useHF');
  if (uh) uh.onclick = () => { S.useHfood = !S.useHfood; openHalloween(); };
  $('catchCard').querySelectorAll('[data-hw]').forEach(b => { b.onclick = () => buyHalloween(b.dataset.hw); });
}
function buyHalloween(id) {
  const it = HALLO.items.find(x => x.id === id);
  if ((S.candy || 0) < it.c) return toast('🍬 사탕이 부족해요');
  S.candy -= it.c;
  if (it.k === 'food') { S.hfood = (S.hfood || 0) + 1; S.useHfood = true; toast('🍬 사탕 먹이! 다음 던지기에 써요'); }
  else if (it.k === 'egg') { S.eggs.lucky = (S.eggs.lucky || 0) + 1; toast('🎃 할로윈 알! 🥚 알 상점에서 열어요'); }
  else if (it.k === 'trail') { S.trOwn = S.trOwn || { '': 1 }; S.trOwn.bat = 1; S.trail = 'bat'; toast('🦇 박쥐 꼬리!'); }
  else if (it.k === 'luck') { S.luckMul = Math.max(S.luckMul, 3); S.luckUntil = Math.max(Date.now(), S.luckUntil) + 600000; toast('👻 유령 행운 ×3!'); }
  else if (it.k === 'pump') { const b = bestAnimal() || { a: 0 }; const an = { id: uid(), k: 'pumpkin', a: b.a, r: 8, sz: 3, mu: 0, boost: 25 }; closeAll(); eggReveal(an, '🎃'); return; }
  bigJingle();
  saveNow();
  openHalloween();
}
TRAILS.push({ id: 'bat', n: '🦇 박쥐 꼬리 (할로윈)', col: 0x7c3aed, price: Infinity });
let candyT = 0;
function updateCandy(dt) {
  candyT -= dt;
  if (candyT > 0) return;
  candyT = .5;
  candyBadge.style.display = HALLO.on ? 'block' : 'none';
  candyBadge.textContent = '🎃 사탕 ' + fmtInt(S.candy || 0) + (S.hfood ? ' · 🍬먹이 ' + S.hfood + (S.useHfood ? '✔' : '') : '') + ' (눌러서 상점)';
}

/* =====================================================================
   48. 친구와 거리 대결
   ===================================================================== */
const DUEL = { on: false, bot: null, me: [], them: [], round: 0 };
function startDuel() {
  if (TH.st !== 'idle' || !bots.length) return;
  closeAll();
  const b = pick(bots);
  DUEL.on = true;
  DUEL.bot = b;
  DUEL.me = [];
  DUEL.them = [];
  DUEL.round = 0;
  b.lvl = Math.max(1, Math.round(S.lvl * rnd(.85, 1.15)));
  banner('🤺 ' + b.n + '님과 거리 대결!', '#fde047', 2200);
  feed(`🤺 <b>${b.n}</b>님과 3번씩 던져서 더 멀리 던진 쪽이 이겨요!`, '#fde047');
}
function duelRecord(d) {
  if (!DUEL.on) return;
  DUEL.me.push(d);
  const bd = clamp(12 + DUEL.bot.lvl * 5 + rnd(6, 20) + WX.wind, 6, LANE_END - 15);
  DUEL.them.push(bd);
  DUEL.round++;
  feed(`🤺 ${DUEL.round}라운드: 나 ${fmtInt(d)} vs ${DUEL.bot.n} ${fmtInt(bd)} 스터드`, d >= bd ? '#86efac' : '#fca5a5');
  if (DUEL.round >= 3) setTimeout(endDuel, 1500);
}
function endDuel() {
  const me = DUEL.me.reduce((a, b) => a + b, 0), them = DUEL.them.reduce((a, b) => a + b, 0);
  const win = me >= them;
  DUEL.on = false;
  S.duelW = (S.duelW || 0) + (win ? 1 : 0);
  S.duelP = (S.duelP || 0) + 1;
  const g = Math.max(100, incomePerSec() * (win ? 240 : 60));
  S.money += g;
  S.earned += g;
  if (win) starAdd(15);
  $('catchCard').innerHTML = `<div class="big">${win ? '🏆' : '😅'}</div><h2>${win ? '대결 승리!' : '아깝게 졌어요'}</h2>
    <p>나 <b>${fmtInt(me)}</b> 스터드 vs ${esc(DUEL.bot.n)} <b>${fmtInt(them)}</b> 스터드</p>
    <p style="color:#fef08a;font-weight:900">💵 ${money(g)}${win ? ' + ⭐ 15' : ''}</p><p style="font-size:12px;opacity:.8">대결 전적 ${S.duelW}승 / ${S.duelP}판</p>
    <button class="btn g" id="duOk">확인</button>`;
  $('ovInfo').classList.add('on');
  $('duOk').onclick = () => $('ovInfo').classList.remove('on');
  if (win) bigJingle();
  saveNow();
}
const duelBtn = (() => {
  const b = document.createElement('button');
  b.style.cssText = 'position:absolute;left:10px;top:calc(50% + 156px);z-index:6;border:2px solid #fff;border-radius:14px;padding:8px 10px;font-weight:900;font-size:12px;color:#fff;background:linear-gradient(180deg,#f87171,#b91c1c);cursor:pointer;text-align:center;line-height:1.3';
  b.innerHTML = '🤺<br>대결';
  b.onclick = () => { if (DUEL.on) toast('🤺 대결 중! ' + DUEL.round + '/3 라운드'); else startDuel(); };
  document.body.appendChild(b);
  return b;
})();

/* =====================================================================
   49. 🧭 동물 원정대 (보관함 동물을 탐험 보내기)
   ===================================================================== */
const EXPS = [
  { id: 'short', n: '🌳 가까운 숲 산책', min: 5, mul: 400, d: '5분 · 돈을 조금 가져와요' },
  { id: 'mid', n: '⛰️ 산 너머 탐험', min: 20, mul: 1800, d: '20분 · 돈 + 별' },
  { id: 'long', n: '🏝️ 먼 섬 대모험', min: 60, mul: 6000, d: '60분 · 돈 + 별 + 알 (가끔 행운의 알!)' }
];
function expPower(list) { return list.reduce((a, an) => a + baseIncome(an), 0); }
function expOpen() {
  if (TH.st !== 'idle') return;
  closeAll();
  S.exp = S.exp || null;
  let h = '<h2>🧭 동물 원정대</h2><p style="text-align:center;font-size:13px">보관함에서 쉬는 동물을 원정 보내면 선물을 가져와요<br>강한 동물을 보낼수록 많이 가져와요 · 원정 중인 동물은 보관함에서 빠져요</p>';
  if (S.exp) {
    const left = (S.exp.until - Date.now()) / 1000;
    const def = EXPS.find(x => x.id === S.exp.k);
    h += `<div class="row"><div class="em">🧭</div><div class="tx"><b>${def.n}</b><small>${S.exp.team.map(a => animalDef(a).em).join('')} · ${left > 0 ? '⏳ ' + fmtTime(left) + ' 남음' : '✅ 돌아왔어요!'}</small></div>${left > 0 ? '<button class="dis">원정 중</button>' : '<button id="expDone">보상 받기</button>'}</div>`;
  } else {
    const team = S.store.slice().sort((a, b) => baseIncome(b) - baseIncome(a)).slice(0, 5);
    if (!team.length) h += '<p style="text-align:center;opacity:.8">보관함에 동물이 없어요. 기지가 꽉 차면 동물이 보관함으로 가요</p>';
    else {
      h += `<p style="text-align:center">보낼 팀 (보관함 최고 5마리): ${team.map(a => animalDef(a).em).join(' ')}</p>`;
      EXPS.forEach(e => { h += `<div class="row"><div class="tx"><b>${e.n}</b><small>${e.d} · 예상 ${money(expPower(team) * e.mul * globalMul())}</small></div><button data-exp="${e.id}">보내기</button></div>`; });
    }
  }
  h += '<button class="btn" id="expClose">닫기</button>';
  $('catchCard').innerHTML = h;
  $('ovInfo').classList.add('on');
  $('expClose').onclick = () => $('ovInfo').classList.remove('on');
  const dn = $('expDone');
  if (dn) dn.onclick = expClaim;
  $('catchCard').querySelectorAll('[data-exp]').forEach(b => { b.onclick = () => expSend(b.dataset.exp); });
}
function expSend(k) {
  const e = EXPS.find(x => x.id === k);
  const team = S.store.slice().sort((a, b) => baseIncome(b) - baseIncome(a)).slice(0, 5);
  if (!team.length) return;
  const ids = new Set(team.map(a => a.id));
  S.store = S.store.filter(a => !ids.has(a.id));
  S.exp = { k, team, until: Date.now() + e.min * 60000 * (RBADMIN ? .01 : 1), pow: expPower(team) };
  toast('🧭 ' + e.n + ' 출발! ' + e.min + '분 뒤에 돌아와요', 2600);
  sfx(600, .1); setTimeout(() => sfx(900, .15), 100);
  saveNow();
  expOpen();
}
function expClaim() {
  if (!S.exp || S.exp.until > Date.now()) return;
  const e = EXPS.find(x => x.id === S.exp.k);
  const g = Math.max(200, S.exp.pow * e.mul * globalMul());
  S.money += g;
  S.earned += g;
  const out = ['💵 ' + money(g)];
  if (e.id !== 'short') { const st = e.id === 'mid' ? 15 : 40; starAdd(st); out.push('⭐ ' + st); }
  if (e.id === 'long') {
    if (Math.random() < .2) { S.eggs.lucky = (S.eggs.lucky || 0) + 1; out.push('🍀 행운의 알!'); }
    else { setTimeout(() => hatchArea(Math.max(0, S.bestArea)), 800); out.push('🥚 지역 알'); }
  }
  // 동물들은 보관함으로 돌아와요 (자리가 없으면 팔아요)
  S.exp.team.forEach(an => { if (S.store.length < STORE_CAP) S.store.push(an); else { S.money += sellValue(an); } });
  S.exp = null;
  S.expCount = (S.expCount || 0) + 1;
  bigJingle();
  toast('🧭 원정대 귀환! ' + out.join(' · '), 3400);
  saveNow();
  expOpen();
}
const expBtn = (() => {
  const b = document.createElement('button');
  b.style.cssText = 'position:absolute;left:10px;top:calc(50% - 52px);z-index:6;border:2px solid #fff;border-radius:14px;padding:8px 10px;font-weight:900;font-size:12px;color:#fff;background:linear-gradient(180deg,#34d399,#047857);cursor:pointer;text-align:center;line-height:1.3';
  b.innerHTML = '🧭<br>원정';
  b.onclick = () => expOpen();
  document.body.appendChild(b);
  return b;
})();
let expT = 0;
function updateExpBtn(dt) {
  expT -= dt;
  if (expT > 0) return;
  expT = 1;
  if (S.exp) {
    const left = (S.exp.until - Date.now()) / 1000;
    expBtn.innerHTML = left > 0 ? '🧭<br>' + fmtTime(left) : '🧭<br>귀환!';
    expBtn.style.animation = left > 0 ? '' : 'pulse .5s infinite alternate';
  } else { expBtn.innerHTML = '🧭<br>원정'; expBtn.style.animation = ''; }
}

/* =====================================================================
   50. 도감 지역 완성 보상
   ===================================================================== */
function dexAreaReward(a) { return Math.max(500, U(a) * 28 * 1200); }
function renderDexRewards() {
  let h = '<h3>🎁 도감 완성 보상</h3><p style="font-size:12px;opacity:.85;margin:0">지역의 동물 8종을 모두 잡으면 큰 보상을 받아요</p>';
  AREAS.forEach((ar, a) => {
    if (a > S.bestArea + 1) return;
    const done = areaDexDone(a), got = S.dexClaim[a];
    const n = ANIMALS[a].filter((x, i) => S.dex[a + '_' + (i + 1)]).length;
    h += `<div class="row" style="${done ? '' : 'opacity:.6'}"><div class="em">${ar.em}</div><div class="tx"><b>${ar.n} ${n}/8</b><small>💵 ${money(dexAreaReward(a))} + 🍀 행운 ×2 10분 + ⭐ 25</small></div>${got ? '<button class="dis">받음</button>' : `<button data-dxr="${a}" class="${done ? '' : 'dis'}">받기</button>`}</div>`;
  });
  return h;
}
function claimDexReward(a) {
  if (!areaDexDone(a) || S.dexClaim[a]) return;
  S.dexClaim[a] = 1;
  const g = dexAreaReward(a);
  S.money += g;
  S.earned += g;
  S.luckMul = Math.max(S.luckMul, 2);
  S.luckUntil = Math.max(Date.now(), S.luckUntil) + 600000;
  starAdd(25);
  award(3);
  bigJingle();
  toast('📖 ' + AREAS[a].n + ' 도감 보상! ' + money(g), 3000);
  saveNow();
}

/* =====================================================================
   51. 왼쪽 빠른 버튼 모으기
   ===================================================================== */
const sideBox = (() => {
  const box = document.createElement('div');
  box.style.cssText = 'position:absolute;left:10px;top:max(300px,46%);z-index:6;display:flex;flex-direction:column;gap:6px';
  document.body.appendChild(box);
  [expBtn, giftBtn, wheelBtn, mailBtn, duelBtn].forEach(b => {
    b.style.position = 'static';
    b.style.transform = 'none';
    b.style.padding = '5px 8px';
    b.style.minWidth = '58px';
    b.style.fontSize = '11px';
    box.appendChild(b);
  });
  return box;
})();
function updateSideBox() {
  // 화면이 낮으면 버튼을 가로로 놓아요
  const low = innerHeight < 520;
  sideBox.style.flexDirection = low ? 'row' : 'column';
  sideBox.style.top = low ? 'auto' : 'max(300px,46%)';
  sideBox.style.bottom = low ? 'calc(70px + env(safe-area-inset-bottom))' : 'auto';
  feedEl.style.bottom = low ? 'calc(128px + env(safe-area-inset-bottom))' : 'calc(48px + env(safe-area-inset-bottom))';
}
addEventListener('resize', updateSideBox);
updateSideBox();

/* =====================================================================
   52. 사진 찍기
   ===================================================================== */
function takePhoto() {
  try {
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = '먹이던지기_' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    flashScreen();
    sfx(1800, .05, 'square', .04); setTimeout(() => sfx(1200, .08, 'square', .03), 60);
    toast('📸 사진을 저장했어요!');
  } catch (e) { toast('사진을 찍지 못했어요'); }
}
function flashScreen() {
  const f = document.createElement('div');
  f.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:50;pointer-events:none;transition:opacity .4s';
  document.body.appendChild(f);
  requestAnimationFrame(() => { f.style.opacity = 0; });
  setTimeout(() => f.remove(), 450);
}
addEventListener('keydown', e => { if (e.code === 'KeyP' && !anyPanel()) takePhoto(); });

/* =====================================================================
   53. 레벨업 빛 고리
   ===================================================================== */
const rings = [];
function levelRing() {
  const m = mesh(new THREE.RingGeometry(.6, 1, 32), basic(0xfde047, { transparent: true, side: THREE.DoubleSide, depthWrite: false }), 1, 1, 1, P.x, .2, P.z);
  m.rotation.x = -Math.PI / 2;
  m.material = m.material.clone();
  rings.push({ m, t: 0 });
}
function updateRings(dt) {
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i];
    r.t += dt;
    r.m.scale.setScalar(1 + r.t * 8);
    r.m.position.y = .2 + r.t * 2;
    r.m.material.opacity = Math.max(0, 1 - r.t / .8);
    if (r.t > .8) { scene.remove(r.m); rings.splice(i, 1); }
  }
}

/* =====================================================================
   28. HUD · 상황 버튼
   ===================================================================== */
let hudT = 0;
function updateHud(force) {
  hudT -= .016;
  if (!force && hudT > 0) return;
  hudT = .15;
  const ips = incomePerSec();
  $('money').innerHTML = '💵 ' + money(S.money) + `<small>+${money(ips)}/초 · 🏡 ${S.animals.length}/${slotCap()}${inFrame ? ' · 💎 ♦ ' + (RBADMIN ? '∞' : fmtInt(RB)) : ''}</small>`;
  const need = xpNeed(S.lvl);
  $('lvl').innerHTML = `💪 Lv.${fmtInt(S.lvl)} · ${fmtInt(throwPower())}~${fmtInt(throwPower() + 20)} 스터드<small>${BARS[S.bar].n} · 다음 레벨 ${fmtN(Math.max(0, need - S.xp))}XP · ${wxName()} ${WX.wind >= 0 ? '+' : ''}${WX.wind}</small><div class="xp"><i style="width:${clamp(S.xp / need * 100, 0, 100)}%"></i></div>`;
  const f = FOODS[S.food];
  $('foodChip').innerHTML = `${f.em} <span style="color:${FRAR[f.rar].c}">${f.n}</span> · ${AREAS[f.a].em} ${AREAS[f.a].n}용`;
  const L = luck(), pl = potLabel();
  if (L > 1.01 || pl) { $('luck').style.display = 'block'; $('luck').textContent = (L > 1.01 ? '🍀 행운 ×' + L.toFixed(1) + (S.luckUntil > Date.now() ? ' · ' + fmtTime((S.luckUntil - Date.now()) / 1000) : '') : '') + (pl ? ' ' + pl : ''); }
  else $('luck').style.display = 'none';
  if (TH.st === 'idle' && !CARN.on) $('throwBtn').innerHTML = f.em + '<small>던지기</small>';
  $('autoBtn').style.display = S.perk.auto ? 'block' : 'none';
  $('autoBtn').classList.toggle('on', TH.auto);
  $('autoBtn').textContent = '🤖 자동 ' + (TH.auto ? 'ON' : 'OFF');
  updateProg();
  updateNameTag();
}
let ctxKey = '';
function updateCtx() {
  const L = [];
  if (TH.st === 'idle' && !anyPanel() && P.onBar === null) {
    const near = k => dist2(P.x, P.z, SPOTS[k].x, SPOTS[k].z) < SPOTS[k].r;
    if (near('shop')) L.push(['shop', '🏪 먹이 상점 열기', () => openPanel('Shop', 'food')]);
    if (near('sell')) L.push(['sell', '💵 동물 팔기 · 정리', () => { baseTab = 'base'; openPanel('Base'); }]);
    if (near('bars')) L.push(['bars', '💪 철봉에 매달리기', () => startTrain()]);
    if (near('egg')) L.push(['egg', '🥚 알 상점 열기', () => openPanel('Egg')]);
    if (near('dex')) L.push(['dex', '📖 도감 보기', () => openPanel('Dex')]);
    if (near('reb')) L.push(['reb', '🌀 환생 제단', () => openPanel('Menu')]);
    const thief = RAID.on && raidNear();
    if (thief) L.push(['raid' + thief.id, '👊 ' + thief.def.n + ' 쫓아내기', () => raidStrike(thief)]);
    if (dist2(P.x, P.z, FARM.x, FARM.z) < 8) L.push(['farm', '🌱 텃밭 돌보기', () => advOpen('farm')]);
    if (near('carn')) L.push(['carn', '🎯 과녁 맞히기 시작', startCarnival]);
    if (near('base') && S.animals.length) L.push(['feed', '😋 모두 먹이 주기 (' + money(feedAllPrice()) + ')', feedAll]);
  }
  const k = L.map(x => x[0]).join('|');
  if (k === ctxKey) return;
  ctxKey = k;
  const el = $('use');
  el.innerHTML = '';
  el.style.display = L.length ? 'flex' : 'none';
  L.forEach(([id, t, fn]) => {
    const b = document.createElement('button');
    b.textContent = t;
    b.onclick = e => { e.stopPropagation(); fn(); ctxKey = ''; };
    el.appendChild(b);
  });
}

/* =====================================================================
   29. 메시지 (플록스랜드)
   ===================================================================== */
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
    boot();
  } else if (d.type === 'sablox-avatar') applyAvatar(d.avatar);
  else if (d.type === 'sablox-robux') { RB = d.balance | 0; if (d.admin) RBADMIN = true; if ($('ovRb').classList.contains('on')) renderRb(); }
  else if (d.type === 'sablox-flush') saveNow();
  else if (d.type === 'sablox-respawn') { P.x = 0; P.z = 20; }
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
  } else if (d.type === 'sablox-rank' && d.game === 'feedthrow') {
    const rows = d.rows || [];
    $('rankBody').innerHTML = rows.length ? rows.map((r, i) => `<div class="row"><div class="em">${['🥇', '🥈', '🥉'][i] || (i + 1)}</div><div class="tx"><b>${esc(r.name)}</b><small>📏 최고 ${fmtInt(r.best)} 스터드 · 🐾 ${fmtInt(r.caught)}마리</small></div><div style="font-weight:900;color:#fef08a">${money(r.inc)}/초</div></div>`).join('') : '<p style="text-align:center;opacity:.8">아직 기록이 없어요</p>';
  }
});

/* =====================================================================
   30. 입력
   ===================================================================== */
addEventListener('keydown', e => {
  if (e.repeat) return;
  keys[e.code] = 1;
  if (e.code === 'Escape') closeAll();
  if (anyPanel()) return;
  if (e.code === 'Space') { e.preventDefault(); throwPress(); }
  if (e.code === 'KeyT') { P.onBar !== null ? stopTrain() : startTrain(); }
  if (e.code === 'KeyE') openPanel('Shop');
  if (e.code === 'KeyB') openPanel('Base');
  if (e.code === 'KeyF') hitBonus();
});
addEventListener('keyup', e => { keys[e.code] = 0; });
cv.addEventListener('pointerdown', e => {
  try { audio(); } catch (x) { /* 무시 */ }
  if (e.pointerType === 'touch' && (window.FL_LEFT?innerWidth-e.clientX:e.clientX)<innerWidth * .45 && joy.id < 0 && cam.mode === 'hub') {
    joy.id = e.pointerId; joy.sx = e.clientX; joy.sy = e.clientY; joy.dx = joy.dy = 0;
    const j = $('joy');
    j.style.display = 'block';
    j.style.left = (e.clientX - 65) + 'px';
    j.style.top = (e.clientY - 65) + 'px';
    j.firstElementChild.style.transform = 'translate(0,0)';
  } else if (look.id < 0) { look.id = e.pointerId; look.x = look.x0 = e.clientX; look.y = look.y0 = e.clientY; look.t0 = performance.now(); }
  try { cv.setPointerCapture(e.pointerId); } catch (x) { /* 무시 */ }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId === joy.id) {
    const dx = e.clientX - joy.sx, dy = e.clientY - joy.sy, l = Math.hypot(dx, dy), m = Math.min(l, 55), k = l > 0 ? m / l : 0;
    joy.dx = dx * k / 55;
    joy.dy = dy * k / 55; if (window.FL_JOY) FL_JOY(joy, 'dx', 'dy');
    $('joy').firstElementChild.style.transform = `translate(${dx * k}px,${dy * k}px)`;
  } else if (e.pointerId === look.id) {
    cam.yaw -= (e.clientX - look.x) * .006*(window.FL_SENS||1);
    cam.pitch = clamp(cam.pitch + (e.clientY - look.y) * .005, .05, 1.35);
    look.x = e.clientX;
    look.y = e.clientY;
  }
});
function endPtr(e) {
  if (e.pointerId === joy.id) { joy.id = -1; joy.dx = joy.dy = 0; $('joy').style.display = 'none'; }
  if (e.pointerId === look.id) {
    look.id = -1;
    const tap = Math.hypot(e.clientX - look.x0, e.clientY - look.y0) < 10 && performance.now() - look.t0 < 300;
    if (tap && e.type === 'pointerup' && !raidTap(e.clientX, e.clientY)) {
      if (TH.st === 'flight' || TH.st === 'lure' || TH.st === 'eat') TH.fast = 3;
      else tryPetAt(e.clientX, e.clientY);
    }
  }
}
cv.addEventListener('pointerup', endPtr);
cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('wheel', e => { cam.dist = clamp(cam.dist + e.deltaY * .01, 6, 34); }, { passive: true });
$('throwBtn').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { audio(); } catch (x) { /* 무시 */ } throwPress(); });
$('trainBtn').onclick = () => { P.onBar !== null ? stopTrain() : startTrain(); };
$('autoBtn').onclick = () => { TH.auto = !TH.auto; updateHud(true); toast(TH.auto ? '🤖 자동 던지기 켜짐 (멈추려면 다시 눌러요)' : '🤖 자동 던지기 꺼짐'); };
$('bonus').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); hitBonus(); });
$('bShop').onclick = () => openPanel('Shop');
$('bBase').onclick = () => openPanel('Base');
$('bEgg').onclick = () => openPanel('Egg');
$('bDex').onclick = () => openPanel('Dex');
$('bQuest').onclick = () => openPanel('Quest');
$('bRank').onclick = () => openPanel('Rank');
$('bMenu').onclick = () => openPanel('Menu');
$('bRb').onclick = () => openPanel('Rb');

/* =====================================================================
   50. 🔬 연구소 (돈으로 연구해서 영구 보너스를 얻어요)
   - 연구는 한 번에 하나만, 시간이 걸려요 (꺼져 있어도 진행돼요)
   - 비용은 내 초당 수익에 맞춰 커져서 어느 단계에서든 의미 있는 선택이에요
   ===================================================================== */
const LAB = [
  { id: 'cash', n: '사료 배합 연구', e: '🥣', max: 12, per: .12, base: 900, min: 2, d: lv => `모든 수익 +${Math.round(lv * 12)}%` },
  { id: 'pow', n: '근력 강화 연구', e: '💪', max: 10, per: .06, base: 1400, min: 3, d: lv => `던지기 거리 +${Math.round(lv * 6)}%` },
  { id: 'luck', n: '동물 행동학', e: '🔭', max: 8, per: .08, base: 2600, min: 4, d: lv => `희귀 동물 운 +${Math.round(lv * 8)}%` },
  { id: 'xp', n: '운동 과학', e: '🏋️', max: 8, per: .12, base: 1800, min: 3, d: lv => `철봉 경험치 +${Math.round(lv * 12)}%` },
  { id: 'off', n: '자동 수집기', e: '🧺', max: 6, per: 1, base: 3200, min: 5, d: lv => `오프라인 수익 시간 +${lv}시간` },
  { id: 'slots', n: '기지 확장 설계', e: '📐', max: 5, per: 1, base: 9000, min: 8, d: lv => `기지 자리 +${lv}칸` },
  { id: 'sell', n: '중고 거래망', e: '🏷️', max: 6, per: .15, base: 2200, min: 4, d: lv => `동물 판매가 +${Math.round(lv * 15)}%` },
  { id: 'visit', n: '관광 상품 개발', e: '🎟️', max: 6, per: .2, base: 2000, min: 3, d: lv => `방문객 팁 +${Math.round(lv * 20)}%` },
  { id: 'star', n: '별 수집 연구', e: '⭐', max: 5, per: .12, base: 4000, min: 6, d: lv => `별 획득량 +${Math.round(lv * 12)}%` },
  { id: 'cut', n: '연구 단축 기술', e: '⏱️', max: 5, per: .1, base: 6000, min: 6, d: lv => `연구 시간 -${Math.round(lv * 10)}%` }
];
const LAB_MAP = {};
LAB.forEach(l => { LAB_MAP[l.id] = l; });
const labLv = id => ((S.lab && S.lab.lv && S.lab.lv[id]) | 0);
const resBonus = id => labLv(id) * (LAB_MAP[id] ? LAB_MAP[id].per : 0);
// 연구 총 단계가 높을수록 새로운 연구가 열려요 (순서대로 해금)
const labUnlockNeed = i => i * 3;
const labTotal = () => LAB.reduce((a, l) => a + labLv(l.id), 0);
function labCost(l) { return Math.max(1500, incomePerSec() * l.base * Math.pow(1.9, labLv(l.id)) * .05); }
function labMinutes(l) { return Math.max(.2, l.min * (1 + labLv(l.id) * .8) * (1 - resBonus('cut'))) * (RBADMIN ? .01 : 1); }
function labSkipPrice(c) { return Math.max(1, Math.ceil((c.until - Date.now()) / 60000 / 5)); }
function labStart(id) {
  const l = LAB_MAP[id], i = LAB.indexOf(l);
  if (S.lab.cur) return toast('🔬 이미 다른 연구를 하고 있어요');
  if (labTotal() < labUnlockNeed(i)) return toast('🔒 연구 ' + labUnlockNeed(i) + '단계가 필요해요');
  if (labLv(id) >= l.max) return toast('이미 최고 단계예요');
  const c = labCost(l);
  if (!spend(c)) return;
  S.lab.cur = { id, until: Date.now() + labMinutes(l) * 60000 };
  toast('🔬 ' + l.n + ' 연구 시작! (' + fmtTime(labMinutes(l) * 60) + ')', 2400);
  saveNow();
  renderLab();
}
function labFinish() {
  const c = S.lab.cur;
  if (!c || c.until > Date.now()) return false;
  const l = LAB_MAP[c.id];
  S.lab.lv[c.id] = labLv(c.id) + 1;
  S.lab.cur = null;
  S.lab.done = (S.lab.done | 0) + 1;
  bigJingle();
  banner('🔬 연구 완료!', '#a78bfa', 3200);
  toast(l.e + ' ' + l.n + ' Lv.' + labLv(c.id) + ' · ' + l.d(labLv(c.id)), 3200);
  if (c.id === 'slots') { buildPads(); pullFromStore(); rebuildPlot(); }
  saveNow();
  if ($('ovInfo').classList.contains('on') && $('catchCard').querySelector('#labBody')) renderLab();
  return true;
}
function labSkip() {
  const c = S.lab.cur;
  if (!c) return;
  const p = labSkipPrice(c);
  if (RB < p) return toast('💎 루비 가 부족해요 (' + p + ' 필요)');
  if (!inFrame) return toast('💎 플랫폼에서만 쓸 수 있어요');
  c.until = Date.now();
  labFinish();
}
function renderLab() {
  let h = `<div id="labBody"><h2>🔬 연구소</h2><p style="text-align:center;font-size:13px">연구 완료 ${fmtInt(S.lab.done | 0)}회 · 총 ${labTotal()}단계 · 연구는 한 번에 하나만 할 수 있어요</p>`;
  const cur = S.lab.cur;
  if (cur) {
    const l = LAB_MAP[cur.id], left = (cur.until - Date.now()) / 1000;
    const full = labMinutes(l) * 60, pct = clamp(100 - left / full * 100, 0, 100);
    h += `<div class="row"><div class="em">${l.e}</div><div class="tx"><b>${l.n} → Lv.${labLv(cur.id) + 1}</b><small>${left > 0 ? '⏳ ' + fmtTime(left) + ' 남음' : '✅ 완료!'}</small><div class="xp" style="margin-top:4px"><i style="width:${pct}%"></i></div></div>${left > 0 ? '' : '<button id="labDone">받기</button>'}</div>`;
  }
  LAB.forEach((l, i) => {
    const lv = labLv(l.id), lock = labTotal() < labUnlockNeed(i), max = lv >= l.max;
    const cost = labCost(l);
    h += `<div class="row" style="opacity:${lock ? .5 : 1}"><div class="em">${l.e}</div><div class="tx"><b>${l.n} <span style="opacity:.7">Lv.${lv}/${l.max}</span></b><small>${l.d(Math.max(1, lv))}${lock ? ' · 🔒 연구 ' + labUnlockNeed(i) + '단계 필요' : max ? '' : ' · ⏱ ' + fmtTime(labMinutes(l) * 60)}</small></div>${max ? '<button class="dis">최고</button>' : lock || cur ? '<button class="dis">' + money(cost) + '</button>' : `<button data-lab="${l.id}">${money(cost)}</button>`}</div>`;
  });
  h += '<button class="btn" id="labClose">닫기</button></div>';
  $('catchCard').innerHTML = h;
  $('ovInfo').classList.add('on');
  $('labClose').onclick = () => $('ovInfo').classList.remove('on');
  const dn = $('labDone');
  if (dn) dn.onclick = () => { labFinish(); renderLab(); };
  $('catchCard').querySelectorAll('[data-lab]').forEach(b => { b.onclick = () => labStart(b.dataset.lab); });
}
function labOpen() {
  if (TH.st !== 'idle') return;
  closeAll();
  renderLab();
}
let labT = 0;
function updateLab(dt) {
  labT -= dt;
  if (labT > 0) return;
  labT = 1;
  if (S.lab.cur) {
    const left = (S.lab.cur.until - Date.now()) / 1000;
    labBtn.innerHTML = left > 0 ? '🔬<br>' + fmtTime(left) : '🔬<br>완료!';
    labBtn.style.animation = left > 0 ? '' : 'pulse .5s infinite alternate';
    if (left <= 0) labFinish();
  } else { labBtn.innerHTML = '🔬<br>연구소'; labBtn.style.animation = ''; }
  if ($('catchCard').querySelector('#labBody') && $('ovInfo').classList.contains('on')) renderLab();
}
const labBtn = (() => {
  const b = document.createElement('button');
  b.style.cssText = 'position:absolute;left:10px;top:calc(50% + 4px);z-index:6;border:2px solid #fff;border-radius:14px;padding:8px 10px;font-weight:900;font-size:12px;color:#fff;background:linear-gradient(180deg,#a78bfa,#5b21b6);cursor:pointer;text-align:center;line-height:1.3';
  b.innerHTML = '🔬<br>연구소';
  b.onclick = () => labOpen();
  document.body.appendChild(b);
  return b;
})();

/* =====================================================================
   51. 🧑‍🤝‍🧑 방문객 (동물원을 구경하러 온 손님이 팁을 줘요)
   - 방문객은 보고 싶은 동물의 지역·등급을 말해요 (기지/보관함에 있으면 보여 줄 수 있어요)
   - 원하는 동물을 보여 주면 팁 + 별, 연속으로 맞히면 보너스
   ===================================================================== */
const VIS_KINDS = [
  { n: '꼬마 관광객', em: '🧒', tip: 1, ask: 'low' },
  { n: '사진작가', em: '📸', tip: 1.5, ask: 'mid' },
  { n: '동물 학자', em: '🧑‍🔬', tip: 2.2, ask: 'rare' },
  { n: '부자 여행자', em: '🤵', tip: 3.2, ask: 'rare' },
  { n: '왕실 손님', em: '👸', tip: 5, ask: 'epic' }
];
const VIS = { cur: null, next: 90, left: 0 };
function visPick() {
  const top = Math.min(NA - 1, Math.max(0, S.bestArea));
  const roll = Math.random();
  const kind = roll < .38 ? VIS_KINDS[0] : roll < .65 ? VIS_KINDS[1] : roll < .85 ? VIS_KINDS[2] : roll < .96 ? VIS_KINDS[3] : VIS_KINDS[4];
  const area = clamp(top - ri(0, Math.min(3, top)), 0, NA - 1);
  const rank = kind.ask === 'low' ? ri(1, 2) : kind.ask === 'mid' ? ri(2, 4) : kind.ask === 'rare' ? ri(4, 6) : ri(6, 8);
  return { kind, area, rank, until: Date.now() + 100000 };
}
function visOwned(v) {
  const all = S.animals.concat(S.store || []);
  return all.find(an => an.k !== 'pumpkin' && an.a === v.area && an.r >= v.rank) || null;
}
function visTip(v, an) {
  const base = Math.max(300, incomePerSec() * 90) * v.kind.tip * (1 + resBonus('visit'));
  return base * (1 + Math.min(10, S.vis.streak) * .1) * (an && an.r >= v.rank + 2 ? 1.5 : 1);
}
function visOpen() {
  if (!VIS.cur) return;
  if (TH.st !== 'idle') return;
  closeAll();
  const v = VIS.cur, a = AREAS[v.area], own = visOwned(v), left = Math.max(0, (v.until - Date.now()) / 1000);
  let h = `<div class="big">${v.kind.em}</div><h2>${v.kind.n}이(가) 왔어요!</h2>
    <p style="font-size:15px;line-height:1.7">“<b>${a.em} ${a.n}</b> 지역의 <b style="color:${RANKS[v.rank].c}">${RANKS[v.rank].n}</b> 등급(★${v.rank}) 이상 동물을 보고 싶어요!”</p>
    <p style="font-size:12px;opacity:.8">연속 성공 ${S.vis.streak}번 (최대 +100%) · ${fmtTime(left)} 안에 보여 주세요</p>`;
  if (own) {
    const def = animalDef(own);
    h += `<div class="row"><div class="em">${def.em}</div><div class="tx"><b>${esc(own.name || def.n)}</b><small>${RANKS[own.r].n} ★${own.r} · 팁 예상 ${money(visTip(v, own))}</small></div><button id="visShow">보여 주기</button></div>`;
  } else h += '<p style="color:#fca5a5;font-weight:800">아직 그런 동물이 없어요… 던져서 잡아 보세요!</p>';
  h += '<button class="btn" id="visBye">' + (own ? '나중에' : '닫기') + '</button>';
  $('catchCard').innerHTML = h;
  $('ovInfo').classList.add('on');
  $('visBye').onclick = () => $('ovInfo').classList.remove('on');
  const sh = $('visShow');
  if (sh) sh.onclick = () => visShow(own);
}
function visShow(an) {
  const v = VIS.cur;
  if (!v) return;
  const tip = visTip(v, an);
  S.money += tip;
  S.earned += tip;
  S.vis.n++;
  S.vis.streak++;
  S.vis.best = Math.max(S.vis.best | 0, S.vis.streak);
  S.vis.tips = (S.vis.tips || 0) + tip;
  const st = 2 + Math.min(10, S.vis.streak);
  starAdd(st);
  VIS.cur = null;
  VIS.next = rnd(110, 200);
  visBtn.style.display = 'none';
  coinSfx();
  toast(`${v.kind.em} 대만족! 팁 ${money(tip)} · ⭐ ${st}`, 3000);
  floatAt('+' + money(tip), P.x, 6, P.z, '#fde047', 18);
  quest('visit', 1);
  checkAch();
  saveNow();
  $('ovInfo').classList.remove('on');
}
function visLeave() {
  if (!VIS.cur) return;
  const v = VIS.cur;
  VIS.cur = null;
  VIS.next = rnd(110, 200);
  visBtn.style.display = 'none';
  S.vis.streak = 0;
  feed(v.kind.em + ' ' + v.kind.n + '이(가) 아쉬워하며 돌아갔어요…', '#fca5a5');
}
function updateVisitor(dt) {
  if (!S.animals.length) return;
  if (VIS.cur) {
    if (VIS.cur.until <= Date.now()) { visLeave(); return; }
    visBtn.innerHTML = VIS.cur.kind.em + '<br>' + fmtTime((VIS.cur.until - Date.now()) / 1000);
    return;
  }
  if (anyPanel() || TH.st !== 'idle') return;
  VIS.next -= dt;
  if (VIS.next > 0) return;
  VIS.cur = visPick();
  visBtn.style.display = 'block';
  visBtn.style.animation = 'pulse .5s infinite alternate';
  feed(VIS.cur.kind.em + ' ' + VIS.cur.kind.n + '이(가) 구경하러 왔어요!', '#fde68a');
  sfx(660, .08); setTimeout(() => sfx(880, .1), 90);
}
const visBtn = (() => {
  const b = document.createElement('button');
  b.style.cssText = 'display:none;position:absolute;left:10px;top:calc(50% + 60px);z-index:6;border:2px solid #fff;border-radius:14px;padding:8px 10px;font-weight:900;font-size:12px;color:#fff;background:linear-gradient(180deg,#fb7185,#be123c);cursor:pointer;text-align:center;line-height:1.3';
  b.onclick = () => visOpen();
  document.body.appendChild(b);
  return b;
})();

/* =====================================================================
   52. 📊 동물 통계 (보유 동물 분석 · 다음 목표 추천)
   ===================================================================== */
function statsOpen() {
  if (TH.st !== 'idle') return;
  closeAll();
  const all = S.animals.concat(S.store || []);
  const byRank = {};
  const byArea = {};
  let topAn = null;
  all.forEach(an => {
    if (an.k === 'pumpkin') return;
    byRank[an.r] = (byRank[an.r] | 0) + 1;
    byArea[an.a] = (byArea[an.a] | 0) + 1;
    if (!topAn || baseIncome(an) > baseIncome(topAn)) topAn = an;
  });
  let doneAreas = 0;
  for (let a = 0; a < NA; a++) if (areaDexDone(a)) doneAreas++;
  const dexN = Object.keys(S.dex).length, dexAll = NA * 8;
  let h = `<h2>📊 동물 통계</h2><div class="row"><div class="tx"><b>보유</b><small>기지 ${S.animals.length}/${slotCap()} · 보관함 ${(S.store || []).length}/${STORE_CAP} · 초당 ${money(incomePerSec())}</small></div></div>`;
  if (topAn) { const d = animalDef(topAn); h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>최고 수익 동물</b><small>${esc(topAn.name || d.n)} · ${RANKS[topAn.r].n} · 초당 ${money(animalIncome(topAn))}</small></div></div>`; }
  h += `<div class="row"><div class="tx"><b>도감</b><small>${dexN}/${dexAll}종 (${Math.floor(dexN / dexAll * 100)}%) · 완성 지역 ${doneAreas}/${NA} (수익 +${doneAreas * 5}%)</small></div></div>`;
  h += '<p style="text-align:center;font-weight:900;margin:8px 0 2px">등급별 보유</p>';
  for (let r = 1; r <= 8; r++) {
    const n = byRank[r] | 0, max = Math.max(1, ...Object.values(byRank));
    h += `<div style="display:flex;align-items:center;gap:6px;font-size:12px;margin:2px 0"><span style="width:62px;color:${RANKS[r].c}">★${r} ${RANKS[r].n}</span><div style="flex:1;height:8px;background:#0005;border-radius:5px"><div style="height:8px;width:${n / max * 100}%;background:${RANKS[r].c};border-radius:5px"></div></div><b style="width:26px;text-align:right">${n}</b></div>`;
  }
  h += `<p style="text-align:center;font-weight:900;margin:8px 0 2px">플레이 기록</p>
    <div class="row"><div class="tx"><small>🥕 던지기 ${fmtInt(S.throws)}번 · 🎯 완벽 ${fmtInt(S.perfects)}번 · 🐾 포획 ${fmtInt(S.caught)}마리<br>💪 운동 ${fmtInt(S.reps)}번 · 🧑‍🤝‍🧑 방문객 ${fmtInt(S.vis.n)}명 (최고 ${S.vis.best | 0}연속) · 🔬 연구 ${fmtInt(S.lab.done | 0)}회<br>💵 누적 수익 ${money(S.earned)} · 🌀 환생 ${S.reb}회</small></div></div>`;
  h += '<button class="btn" id="stClose">닫기</button>';
  $('catchCard').innerHTML = h;
  $('ovInfo').classList.add('on');
  $('stClose').onclick = () => $('ovInfo').classList.remove('on');
}
/* =====================================================================
   53. 🏅 도전 과제 (연구·방문객·원정·합성 등 새 활동을 위한 추가 업적)
   - 달성하면 돈과 별을 받아요. 수익이 늘수록 보상도 같이 커져요.
   ===================================================================== */
const CHAL = [
  { id: 'lab1', n: '첫 연구', d: '연구를 1번 완료해요', t: () => (S.lab.done | 0) >= 1, r: 20, s: 3 },
  { id: 'lab5', n: '연구원', d: '연구를 5번 완료해요', t: () => (S.lab.done | 0) >= 5, r: 60, s: 6 },
  { id: 'lab15', n: '수석 연구원', d: '연구를 15번 완료해요', t: () => (S.lab.done | 0) >= 15, r: 200, s: 15 },
  { id: 'lab40', n: '연구소장', d: '연구 총 40단계', t: () => labTotal() >= 40, r: 900, s: 40 },
  { id: 'labMax', n: '완벽한 설계', d: '연구 하나를 최고 단계로', t: () => LAB.some(l => labLv(l.id) >= l.max), r: 400, s: 25 },
  { id: 'vis1', n: '첫 손님', d: '방문객에게 동물을 보여 줘요', t: () => S.vis.n >= 1, r: 20, s: 3 },
  { id: 'vis10', n: '인기 동물원', d: '방문객 10명', t: () => S.vis.n >= 10, r: 100, s: 8 },
  { id: 'vis50', n: '명소', d: '방문객 50명', t: () => S.vis.n >= 50, r: 500, s: 25 },
  { id: 'visStreak', n: '단골 맞춤', d: '방문객 5연속 성공', t: () => (S.vis.best | 0) >= 5, r: 250, s: 15 },
  { id: 'exp5', n: '탐험가', d: '원정 5회', t: () => (S.expCount | 0) >= 5, r: 120, s: 8 },
  { id: 'exp30', n: '대탐험가', d: '원정 30회', t: () => (S.expCount | 0) >= 30, r: 800, s: 30 },
  { id: 'fuse5', n: '합성 입문', d: '합성 5번', t: () => (S.fused | 0) >= 5, r: 100, s: 6 },
  { id: 'fuse30', n: '합성 장인', d: '합성 30번', t: () => (S.fused | 0) >= 30, r: 600, s: 20 },
  { id: 'trade5', n: '장사꾼', d: '교환 5번', t: () => (S.trades | 0) >= 5, r: 120, s: 8 },
  { id: 'duel3', n: '도전자', d: '대결 3번 이기기', t: () => (S.duelW | 0) >= 3, r: 150, s: 10 },
  { id: 'perf50', n: '정확한 손', d: '완벽한 던지기 50번', t: () => S.perfects >= 50, r: 200, s: 12 },
  { id: 'perf500', n: '신의 손', d: '완벽한 던지기 500번', t: () => S.perfects >= 500, r: 1500, s: 40 },
  { id: 'throw1k', n: '던지기 천 번', d: '던지기 1,000번', t: () => S.throws >= 1000, r: 600, s: 20 },
  { id: 'reps2k', n: '근육맨', d: '운동 2,000번', t: () => S.reps >= 2000, r: 500, s: 20 },
  { id: 'dex40', n: '도감 사냥꾼', d: '도감 40종', t: () => Object.keys(S.dex).length >= 40, r: 300, s: 15 },
  { id: 'dex100', n: '도감 박사', d: '도감 100종', t: () => Object.keys(S.dex).length >= 100, r: 2500, s: 60 },
  { id: 'areas5', n: '지역 정복자', d: '지역 5곳의 도감 완성', t: () => { let n = 0; for (let a = 0; a < NA; a++) if (areaDexDone(a)) n++; return n >= 5; }, r: 1200, s: 40 },
  { id: 'reb3', n: '윤회', d: '환생 3번', t: () => S.reb >= 3, r: 3000, s: 50 },
  { id: 'zoo20', n: '꽉 찬 동물원', d: '기지 자리 20칸 이상', t: () => slotCap() >= 20, r: 800, s: 25 }
];
function chalCheck() {
  S.chal = S.chal || {};
  let got = 0;
  CHAL.forEach(c => {
    if (S.chal[c.id] || !c.t()) return;
    S.chal[c.id] = 1;
    const g = Math.max(500, incomePerSec() * 60 * c.r / 20);
    S.money += g;
    S.earned += g;
    starAdd(c.s);
    got++;
    feed('🏅 도전 과제: ' + c.n + ' (+' + money(g) + ' · ⭐' + c.s + ')', '#fde047');
  });
  if (got) { coinSfx(); saveNow(); }
}
let chalT = 5;
function updateChal(dt) { chalT -= dt; if (chalT <= 0) { chalT = 6; chalCheck(); } }
function chalOpen() {
  if (TH.st !== 'idle') return;
  closeAll();
  S.chal = S.chal || {};
  const done = CHAL.filter(c => S.chal[c.id]).length;
  let h = `<h2>🏅 도전 과제</h2><p style="text-align:center;font-size:13px">${done}/${CHAL.length} 달성 · 달성하면 돈과 ⭐을 받아요</p>`;
  CHAL.forEach(c => {
    const ok = !!S.chal[c.id];
    h += `<div class="row" style="opacity:${ok ? 1 : .65}"><div class="em">${ok ? '✅' : '⬜'}</div><div class="tx"><b>${c.n}</b><small>${c.d} · ⭐${c.s}</small></div></div>`;
  });
  h += '<button class="btn" id="chClose">닫기</button>';
  $('catchCard').innerHTML = h;
  $('ovInfo').classList.add('on');
  $('chClose').onclick = () => $('ovInfo').classList.remove('on');
}

/* =====================================================================
   54. 💡 게임 팁 (몇 분마다 알려 줘요 · 아는 기능이 늘면 비슷한 팁은 건너뛰어요)
   ===================================================================== */
const TIPS = [
  { k: 'throw', t: '파워 게이지가 20 근처(🎯)일 때 누르면 완벽한 던지기! 별도 더 많이 받아요.' },
  { k: 'throw', t: '바람이 뒷바람이면 더 멀리 날아가요. 맞바람일 땐 잠깐 기다려도 좋아요.' },
  { k: 'throw', t: '슈퍼 던지기는 10번 던지면 충전돼요. 어려운 지역에서 쓰면 좋아요.' },
  { k: 'food', t: '먹이가 좋을수록 희귀한 동물이 와요. 상점에서 새 먹이를 확인해 보세요.' },
  { k: 'food', t: '비 오는 날에는 희귀 동물이 조금 더 자주 나타난다고 해요.' },
  { k: 'train', t: '철봉에서 ⭐ 보너스를 누르면 경험치가 5배예요. 놓치지 마세요!' },
  { k: 'train', t: '철봉도 레벨이 올라가면 더 좋은 철봉이 열려요. 상점의 철봉 탭을 확인하세요.' },
  { k: 'base', t: '기지가 가득 차면 새 동물이 보관함으로 가요. 약한 동물은 팔거나 합성하세요.' },
  { k: 'base', t: '같은 동물 여러 마리를 합치면 한 단계 위로 올라가요 (합성).' },
  { k: 'base', t: '동물을 탭해서 쓰다듬으면 잠깐 동안 수익이 2배가 돼요.' },
  { k: 'base', t: '동물의 이름을 지어 주면 방문객과 도감에서 이름으로 보여요.' },
  { k: 'dex', t: '한 지역의 도감을 모두 채우면 모든 수익이 영구적으로 5% 올라요.' },
  { k: 'dex', t: '도감을 채우면 보상을 받을 수 있어요. 도감 창에서 확인하세요.' },
  { k: 'egg', t: '알은 지역마다 달라요. 지금 가장 먼 지역의 알이 제일 좋은 동물을 줘요.' },
  { k: 'egg', t: '무지개 알과 행운의 알은 루비 상점이나 원정, 이벤트에서 얻어요.' },
  { k: 'reb', t: '환생하면 수입 +50%, 운동 +10%, 행운 +10%가 영구적으로 생겨요.' },
  { k: 'reb', t: '환생 직전에는 돈을 아끼지 말고 쓰는 게 좋아요. 어차피 처음으로 돌아가요.' },
  { k: 'lab', t: '🔬 연구소 연구는 꺼져 있어도 진행돼요. 접속을 끝내기 전에 하나 시작해 두세요.' },
  { k: 'lab', t: '연구 단축 기술을 올리면 모든 연구 시간이 줄어요. 먼저 올려 두면 이득이에요.' },
  { k: 'lab', t: '자동 수집기 연구는 자리를 비운 동안 벌 수 있는 시간을 늘려 줘요.' },
  { k: 'vis', t: '방문객이 원하는 동물이 없으면 그 지역으로 던져서 잡아 보세요. 팁이 꽤 커요.' },
  { k: 'vis', t: '방문객을 연속으로 만족시키면 팁이 최대 2배까지 늘어나요.' },
  { k: 'exp', t: '🧭 원정은 보관함의 동물만 보낼 수 있어요. 기지에 두기 아까운 동물이 아니라 쉬는 동물을 보내세요.' },
  { k: 'exp', t: '긴 원정에서는 행운의 알이 나올 때도 있어요.' },
  { k: 'pot', t: '물약은 동시에 여러 개 마실 수 있어요. 큰 던지기 전에 마시면 효과가 좋아요.' },
  { k: 'helper', t: '도우미 동물은 장착한 것만 도와줘요. 자리를 아껴서 꼭 필요한 종류로 고르세요.' },
  { k: 'quest', t: '퀘스트와 업적, 별 패스 보상은 📜 퀘스트 창에서 한꺼번에 받을 수 있어요.' },
  { k: 'sell', t: '동물을 팔면 돈이 생기지만 도감에는 그대로 남아요. 걱정 없이 정리하세요.' },
  { k: 'event', t: '황금 시간이나 행운 시간 이벤트 중에는 던지기를 아끼지 말고 계속 던지세요.' },
  { k: 'legend', t: '가끔 하늘에 전설의 동물이 나타나요. 빛줄기를 따라가 보세요.' },
  { k: 'wheel', t: '하루에 한 번 무료 룰렛을 돌릴 수 있어요. 잊지 말고 눌러 보세요.' },
  { k: 'night', t: '밤에는 지역의 분위기가 달라져요. 가로등이 켜지는 걸 구경해 보세요.' },
  { k: 'score', t: '순위는 초당 수익, 최고 거리, 잡은 동물 수로 매겨져요.' },
  { k: 'chal', t: '🏅 도전 과제를 달성하면 별과 돈을 한꺼번에 받아요. 메뉴에서 목록을 볼 수 있어요.' },
  { k: 'code', t: '메뉴의 코드 입력 칸에 이벤트 코드를 넣으면 선물을 받아요.' },
  { k: 'photo', t: '메뉴의 사진 찍기로 멋진 동물 사진을 저장해 보세요 (P 키).' }
];
const TIPBOX = { t: 150, i: Math.floor(Math.random() * TIPS.length), seen: {} };
function nextTip() {
  for (let k = 0; k < TIPS.length; k++) {
    TIPBOX.i = (TIPBOX.i + 1) % TIPS.length;
    const tp = TIPS[TIPBOX.i];
    if ((TIPBOX.seen[TIPBOX.i] | 0) >= 2) continue;               // 같은 팁은 두 번까지만
    if (tp.k === 'reb' && S.bestArea < 2) continue;
    if (tp.k === 'lab' && S.lvl < 20) continue;
    if (tp.k === 'vis' && !S.animals.length) continue;
    if (tp.k === 'exp' && !(S.store || []).length) continue;
    return tp;
  }
  return null;
}
function updateTips(dt) {
  if (S.caught < 3) return;                                          // 처음에는 튜토리얼이 먼저예요
  TIPBOX.t -= dt;
  if (TIPBOX.t > 0 || anyPanel() || TH.st !== 'idle') return;
  TIPBOX.t = rnd(150, 240);
  const tp = nextTip();
  if (!tp) return;
  TIPBOX.seen[TIPBOX.i] = (TIPBOX.seen[TIPBOX.i] | 0) + 1;
  feed('💡 ' + tp.t, '#bae6fd');
}

/* =====================================================================
   55. 🗺️ 모험 수첩 — 공통 (저장 · 보너스 · 창)
   - 텃밭, 부엌, 주문, 경주, 사냥(거인·보물), 꾸미기, 숙련, 기록을 한 창에 모았어요
   - 보상은 돈·별·재료·유물뿐이에요 (루비는 주지 않아요)
   ===================================================================== */
const { CROPS, WILDING, RECIPES, BUFFN, CLIENTS, REPS, TRACKS, LEAGUES, GIANTS, RELICSETS, DECOS, MASTERY, ADVACH } = D.ADV;
const CROP_MAP = {};
CROPS.forEach(c => { CROP_MAP[c.id] = c; });
const ING = {};
CROPS.concat(WILDING).forEach(c => { ING[c.id] = c; });
const PLOT_N = 6;
function defAdv() {
  return {
    plots: [], bag: {}, harvest: 0,
    meal: null, cooked: 0, book: {},
    orders: [], ordersDone: 0, rep: 0, skipDay: '', skips: 0,
    league: 0, topLeague: 0, wins: 0, races: 0, raceDay: '', paid: 0,
    giant: null, giantNext: 0, giants: 0, giantKinds: {},
    chests: [], chestN: 0, relics: {}, dust: 0,
    deco: {},
    mast: {}, mastClaim: {},
    ach: {}, log: [],
    trialBest: 0, trialDay: ''
  };
}
// 예전 저장에 없던 칸은 기본값으로 채우고, 모양이 이상한 값은 버려요
function mergeAdv(d) {
  const s = defAdv();
  if (!d || typeof d !== 'object') return s;
  for (const k in s) if (d[k] !== undefined && d[k] !== null) s[k] = d[k];
  for (const k of ['bag', 'book', 'giantKinds', 'relics', 'deco', 'mast', 'mastClaim', 'ach']) s[k] = Object.assign({}, d[k] || {});
  s.plots = Array.isArray(d.plots) ? d.plots.slice(0, PLOT_N).map(p => (p && D.ADV.CROPS.some(c => c.id === p.id) ? p : null)) : [];
  s.orders = Array.isArray(d.orders) ? d.orders.filter(o => o && o.need > 0 && AREAS[o.area]) : [];
  s.chests = Array.isArray(d.chests) ? d.chests.filter(c => c && isFinite(c.d)) : [];
  s.log = Array.isArray(d.log) ? d.log.slice(0, 30) : [];
  if (s.meal && !D.ADV.RECIPES.some(r => r.id === s.meal.id)) s.meal = null;
  if (s.giant && !D.ADV.GIANTS[s.giant.i]) s.giant = null;
  return s;
}
const today = () => new Date().toISOString().slice(0, 10);
const decoLv = id => (S.adv.deco[id] | 0);
const decoTotal = () => DECOS.reduce((s, d) => s + decoLv(d.id), 0);
const repTier = () => REPS.reduce((t, r, i) => (S.adv.rep >= r.v ? i : t), 0);
const relicCount = () => Object.keys(S.adv.relics).length;
const relicSetDone = i => RELICSETS[i].items.every((x, j) => S.adv.relics[i + '_' + j]);
const mastLv = a => MASTERY.filter(v => (S.adv.mast[a] | 0) >= v).length;
function mastTotal() {
  let s = 0;
  for (let a = 0; a < NA; a++) s += mastLv(a);
  return s;
}
// 모험 수첩에서 얻는 모든 보너스를 한 곳에서 더해요
function advBonus(k) {
  const A2 = S.adv;
  let v = 0;
  if (A2.meal && A2.meal.left > 0) {
    const r = RECIPES.find(x => x.id === A2.meal.id);
    if (r && r.buff[k]) v += r.buff[k];
  }
  for (const d of DECOS) if (d.buff[k]) v += d.buff[k] * decoLv(d.id);
  for (let i = 0; i < RELICSETS.length; i++) if (RELICSETS[i].buff[k] && relicSetDone(i)) v += RELICSETS[i].buff[k];
  v += REPS[repTier()].buff[k] || 0;
  v += wildBonus(k);
  v += townBonus(k);
  if (k === 'cash') v += mastTotal() * .005;
  if (k === 'pow') v += Math.min(5, A2.topLeague) * .006;
  return v;
}
function buffText(b) {
  return Object.keys(b).map(k => k === 'offline' ? '오프라인 시간 +' + b[k] + '시간' : k === 'sell' ? '판매가 +' + Math.round(b[k] * 100) + '%' : BUFFN[k] + ' +' + +(b[k] * 100).toFixed(1) + '%').join(' · ');
}
function advLog(t) {
  S.adv.log.unshift({ t, at: Date.now() });
  if (S.adv.log.length > 30) S.adv.log.length = 30;
}
// 초당 수입에 비례하는 돈 (처음에도 쓸모 있도록 최소값이 있어요)
const advCash = (sec, min) => Math.max(min, incomePerSec() * sec);
function advPay(g) {
  S.money += g;
  S.earned += g;
  return g;
}
function bagAdd(id, n) { S.adv.bag[id] = (S.adv.bag[id] | 0) + n; }
function disposeSprite(s) {
  if (s.parent) s.parent.remove(s);
  if (s.material.map) s.material.map.dispose();
  s.material.dispose();
}
const ADV_TABS = [['farm', '🌱 텃밭'], ['cook', '🍳 부엌'], ['order', '📦 주문'], ['race', '🏁 경주'], ['hunt', '🗺️ 사냥'], ['deco', '⛲ 꾸미기'], ['mast', '🎖️ 숙련'], ['sky', '🪽 하늘'], ['battle', '🥊 배틀'], ['raid', '🦝 방어'], ['guild', '🏵️ 길드'], ['log', '📔 기록']];
let advTab = 'farm';
function advOpen(tab) {
  if (tab) advTab = tab;
  openPanel('Adv');
}
function advRow(em, title, sub, btn, style) {
  return `<div class="row" style="${style || ''}"><div class="em">${em}</div><div class="tx"><b>${title}</b><small>${sub}</small></div>${btn || ''}</div>`;
}
function advBtn(act, arg, text, ok, cls) {
  return `<button data-act="${act}" data-arg="${arg}" class="${ok === false ? 'dis' : cls || ''}">${text}</button>`;
}
function renderAdv() {
  if (advTab !== 'race' && RACE.on) raceAbort();
  let h = `<div class="tabs" style="flex-wrap:wrap;justify-content:center">${ADV_TABS.map(([k, n]) => `<button data-at="${k}" class="${advTab === k ? 'on' : ''}">${n}${advDot(k) ? ' 🔴' : ''}</button>`).join('')}</div>`;
  h += `<div class="stats"><span>💵 ${money(S.money)}</span><span>⭐ ${fmtInt(S.star || 0)}</span></div>`;
  const draw = { farm: farmHtml, cook: cookHtml, order: orderHtml, race: raceHtml, hunt: huntHtml, deco: decoHtml, mast: mastHtml, log: logHtml, sky: skyHtml, battle: battleHtml, raid: raidHtml, guild: guildHtml };
  h += draw[advTab]();
  const body = $('advBody');
  body.innerHTML = h;
  body.querySelectorAll('[data-at]').forEach(b => { b.onclick = () => { advTab = b.dataset.at; renderAdv(); }; });
  body.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => advAct(b.dataset.act, b.dataset.arg); });
  if (advTab === 'race') raceBind();
}
function advAct(act, arg) {
  const fn = {
    plant: () => plantCrop(arg), seed: () => { farmSeed = arg; }, water: () => waterPlot(+arg), harvest: () => harvestPlot(+arg),
    harvestAll: harvestAll, plantAll: plantAll, cook: () => cookRecipe(arg), deliver: () => claimOrder(+arg), skip: () => skipOrder(+arg),
    pick: () => { RACE.pick = arg; }, race: raceStart, league: () => { S.adv.league = +arg; }, summon: summonGiant, flee: () => endGiant(false),
    chest: refreshChests, trial: startTrial, quit: () => endTrial(true), deco: () => buyDeco(arg), mast: () => claimMastery(+arg),
    forge: forgeRelic, goto: () => { advTab = arg; }
  }[act];
  if (fn) fn();
  else if (WILD_ACTS[act]) WILD_ACTS[act](arg);
  else return;
  if ($('ovAdv').classList.contains('on')) renderAdv();
}
function advDot(k) {
  const A2 = S.adv;
  if (wildDot(k)) return true;
  if (k === 'farm') return A2.plots.some(p => p && cropLeft(p) <= 0);
  if (k === 'order') return A2.orders.some(o => o.got >= o.need);
  if (k === 'hunt') return !A2.giant && Date.now() >= A2.giantNext && S.caught >= 10;
  if (k === 'mast') return AREAS.some((ar, a) => (A2.mastClaim[a] | 0) < mastLv(a));
  return false;
}

/* =====================================================================
   56. 🌱 텃밭 (실제 시간으로 자라요 · 꺼져 있어도 자라요)
   ===================================================================== */
let farmSeed = 'carrot';
const cropLeft = p => (p.at + CROP_MAP[p.id].sec * 1000 - Date.now()) / 1000;
const plotOpen = i => i < 2 + Math.min(PLOT_N - 2, Math.floor(S.adv.harvest / 6));
const cropOpen = c => S.adv.harvest >= c.need;
const seedPrice = c => Math.round(advCash(c.cost, c.min));
function plantAt(i, c) {
  if (!plotOpen(i) || S.adv.plots[i] || !cropOpen(c)) return false;
  const price = seedPrice(c);
  if (S.money < price) return false;
  S.money -= price;
  for (let k = 0; k < i; k++) if (S.adv.plots[k] === undefined) S.adv.plots[k] = null;
  S.adv.plots[i] = { id: c.id, at: Date.now(), wet: 0 };
  return true;
}
function plantCrop(i) {
  const c = CROP_MAP[farmSeed];
  if (!plantAt(+i, c)) return toast('🌱 심을 수 없어요 · 씨앗값 ' + money(seedPrice(c)));
  sfx(520, .1);
  saveNow();
}
function plantAll() {
  const c = CROP_MAP[farmSeed];
  let n = 0;
  for (let i = 0; i < PLOT_N; i++) if (plantAt(i, c)) n++;
  toast(n ? '🌱 ' + c.n + ' ' + n + '칸 심었어요' : '심을 빈 밭이 없거나 돈이 부족해요');
  if (n) saveNow();
}
// 물은 작물마다 한 번 줄 수 있고 남은 시간의 30%를 줄여요
function waterPlot(i) {
  const p = S.adv.plots[i];
  if (!p || p.wet) return;
  const left = cropLeft(p);
  if (left <= 0) return;
  p.at -= left * 300;
  p.wet = 1;
  sfx(900, .08, 'sine');
  saveNow();
}
function harvestPlot(i, quiet) {
  const p = S.adv.plots[i];
  if (!p || cropLeft(p) > 0) return 0;
  const c = CROP_MAP[p.id];
  const rainy = WX.kind === 'rain' || WX.kind === 'storm';
  const n = c.yield + (p.wet ? 1 : 0) + (rainy && Math.random() < .5 ? 1 : 0);
  bagAdd(c.id, n);
  S.adv.plots[i] = null;
  S.adv.harvest++;
  if (!quiet) { toast(c.em + ' ' + c.n + ' ' + n + '개 수확!'); coinSfx(); saveNow(); }
  advAchCheck();
  return n;
}
function harvestAll() {
  let n = 0;
  for (let i = 0; i < PLOT_N; i++) n += harvestPlot(i, true);
  toast(n ? '🧺 재료 ' + n + '개 수확!' : '아직 다 자란 작물이 없어요');
  if (n) { coinSfx(); saveNow(); }
}
function bagText() {
  const list = Object.keys(ING).filter(k => S.adv.bag[k] > 0).map(k => `<span>${ING[k].em} ${ING[k].n} ${S.adv.bag[k]}</span>`);
  return `<div class="stats">${list.length ? list.join('') : '<span>🎒 재료가 없어요</span>'}</div>`;
}
function farmHtml() {
  let h = bagText() + '<h3>🌰 심을 씨앗 고르기</h3><div class="agrid">';
  CROPS.forEach(c => {
    const open = cropOpen(c);
    h += `<div class="ac ${open ? '' : 'lock'}" ${open ? `data-act="seed" data-arg="${c.id}"` : ''} style="${farmSeed === c.id ? 'border-color:#facc15' : ''}"><div class="e">${open ? c.em : '🔒'}</div><b>${c.n}</b>${open ? money(seedPrice(c)) + '<br>' + fmtTime(c.sec) : '수확 ' + c.need + '번'}</div>`;
  });
  h += '</div><h3>🪴 내 밭 (수확 ' + fmtInt(S.adv.harvest) + '번 · 6번마다 밭이 늘어요)</h3>';
  for (let i = 0; i < PLOT_N; i++) {
    const p = S.adv.plots[i];
    if (!plotOpen(i)) h += advRow('🔒', (i + 1) + '번 밭', '수확 ' + (i - 1) * 6 + '번이면 열려요', '', 'opacity:.5');
    else if (!p) h += advRow('🟫', (i + 1) + '번 밭', '비어 있어요', advBtn('plant', i, CROP_MAP[farmSeed].em + ' 심기', S.money >= seedPrice(CROP_MAP[farmSeed])));
    else {
      const c = CROP_MAP[p.id], left = cropLeft(p);
      const btn = left <= 0 ? advBtn('harvest', i, '수확', true) : p.wet ? advBtn('', i, '💧 줬음', false) : advBtn('water', i, '💧 물 주기', true, 'eq');
      h += advRow(left <= 0 ? c.em : '🌿', (i + 1) + '번 밭 · ' + c.n, `<span data-until="${p.at + c.sec * 1000}">${left > 0 ? '⏳ ' + fmtTime(left) : '✅ 다 자랐어요!'}</span>`, btn);
    }
  }
  return h + '<div style="display:flex;gap:6px"><button class="btn g" data-act="harvestAll" data-arg="">🧺 모두 수확</button><button class="btn y" data-act="plantAll" data-arg="">🌱 빈 밭 모두 심기</button></div>';
}
/* ---------- 3D 텃밭 ---------- */
const FARM = { x: -45, z: 14, crops: [], keys: [] };
{
  const g = new THREE.Group();
  g.position.set(FARM.x, 0, FARM.z);
  HUB.add(g);
  for (let i = 0; i < PLOT_N; i++) {
    const px = (i % 2) * 5 - 2.5, pz = Math.floor(i / 2) * 5 - 5;
    mesh(BOX, mat('#78350f'), 4.2, .35, 4.2, px, .18, pz, g);
    const crop = new THREE.Group();
    crop.position.set(px, .35, pz);
    g.add(crop);
    FARM.crops.push(crop);
  }
  const l = label('🌱 내 텃밭', '#bbf7d0', 6);
  l.position.set(0, 5, -8);
  g.add(l);
}
function updateFarm3d() {
  FARM.crops.forEach((g, i) => {
    const p = S.adv.plots[i];
    const stage = !plotOpen(i) ? -1 : !p ? 0 : cropLeft(p) <= 0 ? 3 : cropLeft(p) < CROP_MAP[p.id].sec / 2 ? 2 : 1;
    const key = stage + (p ? p.id : '');
    if (FARM.keys[i] === key) return;
    FARM.keys[i] = key;
    while (g.children.length) g.remove(g.children[0]);
    if (stage < 0) { mesh(BOX, mat('#57534e'), 3.6, .2, 3.6, 0, .1, 0, g); return; }
    if (!stage) return;
    const fruit = ['carrot', 'wheat', 'berry', 'corn', 'pepper', 'melon', 'star'].indexOf(p.id);
    const col = ['#f97316', '#fde68a', '#ef4444', '#facc15', '#dc2626', '#15803d', '#fef08a'][fruit];
    for (let k = 0; k < 4; k++) {
      const x = (k % 2) * 1.8 - .9, z = Math.floor(k / 2) * 1.8 - .9, h = stage * .45;
      mesh(CYL, mat('#16a34a'), .2, h, .2, x, h / 2, z, g);
      mesh(SPH_LO, mat(stage === 3 ? col : '#4ade80'), .35 * stage, .35 * stage, .35 * stage, x, h + .15, z, g);
    }
  });
}

/* =====================================================================
   57. 🍳 부엌 (재료로 요리를 만들어 먹으면 몇 번 던지는 동안 힘이 나요)
   ===================================================================== */
const canCook = r => Object.keys(r.need).every(k => (S.adv.bag[k] | 0) >= r.need[k]);
function cookRecipe(id) {
  const r = RECIPES.find(x => x.id === id);
  if (!r) return;
  if (!canCook(r)) return toast('🍳 재료가 부족해요');
  for (const k in r.need) S.adv.bag[k] -= r.need[k];
  const first = !S.adv.book[id];
  S.adv.book[id] = (S.adv.book[id] | 0) + 1;
  S.adv.cooked++;
  // 같은 요리는 횟수가 쌓이고, 다른 요리를 먹으면 바뀌어요
  const keep = S.adv.meal && S.adv.meal.id === id ? S.adv.meal.left : 0;
  S.adv.meal = { id, left: Math.min(60, keep + r.throws) };
  if (first) { starAdd(10); advLog('📗 새 요리: ' + r.n); }
  toast(r.em + ' ' + r.n + ' 냠냠! ' + buffText(r.buff) + (first ? ' · 🆕 ⭐10' : ''), 3000);
  jingle();
  advAchCheck();
  updateHud(true);
  saveNow();
}
function mealTick() {
  const m = S.adv.meal;
  if (!m) return;
  m.left--;
  if (m.left <= 0) {
    S.adv.meal = null;
    feed('🍽️ 요리의 힘이 다 됐어요. 부엌에서 새로 만들어 보세요', '#fdba74');
  }
}
function cookHtml() {
  let h = bagText();
  const m = S.adv.meal;
  if (m) {
    const r = RECIPES.find(x => x.id === m.id);
    h += advRow(r.em, '지금 먹은 요리: ' + r.n, buffText(r.buff) + ' · 던지기 ' + m.left + '번 남음', '', 'border:2px solid #facc15');
  }
  h += `<h3>📗 요리책 (${Object.keys(S.adv.book).length}/${RECIPES.length})</h3>`;
  RECIPES.forEach(r => {
    const need = Object.keys(r.need).map(k => `<span style="color:${(S.adv.bag[k] | 0) >= r.need[k] ? '#86efac' : '#fca5a5'}">${ING[k].em}${S.adv.bag[k] | 0}/${r.need[k]}</span>`).join(' ');
    h += advRow(r.em, r.n + (S.adv.book[r.id] ? ' ×' + S.adv.book[r.id] : ' 🆕'), need + '<br>' + buffText(r.buff) + ' (' + r.throws + '번)', advBtn('cook', r.id, '요리', canCook(r)));
  });
  h += '<h3>🧺 야생 재료 찾는 곳</h3>' + WILDING.map(w => advRow(w.em, w.n, w.areas.map(a => AREAS[a].em + AREAS[a].n).join(', ') + ' 동물을 잡으면 나와요')).join('');
  return h;
}
function dropIngredient(an) {
  const w = WILDING.find(x => x.areas.includes(an.a));
  if (!w || Math.random() > .45 + an.r * .04) return;
  const n = an.sz >= 3 || an.mu ? 2 : 1;
  bagAdd(w.id, n);
  setTimeout(() => floatText(w.em + ' +' + n, innerWidth / 2, innerHeight * .36, '#bbf7d0', 20), 500);
}

/* =====================================================================
   58. 📦 주문 게시판 (원하는 동물을 새로 잡으면 보상 · 평판이 올라요)
   ===================================================================== */
const ORDER_KINDS = ['count', 'rank', 'size', 'mut', 'perfect'];
function makeOrder() {
  const reach = areaAt(throwPower() + 10);
  const area = Math.max(0, reach - ri(0, Math.min(2, reach)));
  const k = pick(ORDER_KINDS);
  const o = { id: uid(), k, area, got: 0, need: 1, rank: 0, who: ri(0, CLIENTS.length - 1), val: 1 };
  if (k === 'count') { o.need = ri(3, 6); o.val = 1; }
  if (k === 'rank') { o.rank = ri(4, 6); o.need = ri(1, 2); o.val = o.rank - 2; }
  if (k === 'size') { o.need = 1; o.val = 3; }
  if (k === 'mut') { o.need = 1; o.val = 4; }
  if (k === 'perfect') { o.need = ri(2, 4); o.val = 2; }
  return o;
}
function fillOrders() {
  while (S.adv.orders.length < 3) S.adv.orders.push(makeOrder());
}
function orderText(o) {
  const a = AREAS[o.area].em + ' ' + AREAS[o.area].n;
  if (o.k === 'count') return a + ' 동물 ' + o.need + '마리';
  if (o.k === 'rank') return a + '의 ' + o.rank + '순위 이상 동물 ' + o.need + '마리';
  if (o.k === 'size') return a + '의 큰 동물(큰 크기 이상)';
  if (o.k === 'mut') return '아무 지역에서나 변이 동물';
  return a + '에 완벽한 던지기로 ' + o.need + '마리';
}
function orderMatch(o, an, perfect) {
  if (o.k === 'mut') return an.mu > 0;
  if (an.a !== o.area) return false;
  if (o.k === 'rank') return an.r >= o.rank;
  if (o.k === 'size') return an.sz >= 2;
  if (o.k === 'perfect') return perfect;
  return true;
}
function orderProgress(an) {
  for (const o of S.adv.orders) {
    if (o.got >= o.need || !orderMatch(o, an, TH.st === 'done' && TH.perfect)) continue;
    o.got++;
    if (o.got >= o.need) {
      feed(CLIENTS[o.who].em + ' 주문 준비 완료! 🗺️ 모험 › 📦 주문에서 배달해요', '#86efac');
      sfx(1100, .12);
    }
  }
}
function orderReward(o) {
  return { cash: advCash(o.val * 70, o.val * 150 * (1 + o.area * o.area)), stars: o.val * 4, rep: o.val };
}
function claimOrder(i) {
  const o = S.adv.orders[i];
  if (!o || o.got < o.need) return;
  const r = orderReward(o);
  const before = repTier();
  advPay(r.cash);
  starAdd(r.stars);
  S.adv.rep += r.rep;
  S.adv.ordersDone++;
  const w = pick(WILDING);
  bagAdd(w.id, 2);
  S.adv.orders[i] = makeOrder();
  toast('📦 배달 완료! ' + money(r.cash) + ' · ⭐' + r.stars + ' · ' + w.em + '×2', 2800);
  coinSfx();
  if (repTier() > before) { banner('🎖️ ' + REPS[repTier()].n + ' 승급!', '#fde047', 2800); advLog('🎖️ 평판 승급: ' + REPS[repTier()].n); }
  advAchCheck();
  saveNow();
}
function skipOrder(i) {
  if (!S.adv.orders[i]) return;
  if (S.adv.skipDay !== today()) { S.adv.skipDay = today(); S.adv.skips = 0; }
  if (S.adv.skips >= 5) return toast('오늘은 주문을 더 바꿀 수 없어요');
  S.adv.skips++;
  S.adv.orders[i] = makeOrder();
  saveNow();
}
function orderHtml() {
  fillOrders();
  const t = repTier(), next = REPS[t + 1];
  let h = advRow('🎖️', REPS[t].n + ' (평판 ' + S.adv.rep + ')', (buffText(REPS[t].buff) || '아직 보너스가 없어요') + (next ? '<br>다음: ' + next.n + ' (평판 ' + next.v + ') ' + buffText(next.buff) : ''));
  const left = S.adv.skipDay === today() ? 5 - S.adv.skips : 5;
  h += `<h3>📋 오늘의 주문 · 완료 ${fmtInt(S.adv.ordersDone)}건</h3>`;
  S.adv.orders.forEach((o, i) => {
    const c = CLIENTS[o.who], r = orderReward(o);
    const btn = o.got >= o.need ? advBtn('deliver', i, '배달!', true) : advBtn('skip', i, '바꾸기 ' + left, left > 0, 'eq');
    h += advRow(c.em, c.n + ' · ' + o.got + '/' + o.need, orderText(o) + '<br>💵 ' + money(r.cash) + ' · ⭐ ' + r.stars + ' · 평판 +' + r.rep, btn);
  });
  return h + '<p style="font-size:12px;opacity:.8;text-align:center">주문을 받은 뒤에 새로 잡은 동물만 세어요. 동물은 계속 내 것이에요.</p>';
}

/* =====================================================================
   59. 🏁 동물 경주 (허들 앞에서 점프! · 응원하면 빨라지지만 지쳐요)
   ===================================================================== */
const RACE = { on: false, pick: '', run: [], t: 0, hurdles: [], track: 0, order: [], result: null, cv: null };
const RACE_PAID = 8;
function raceTeam() {
  return S.animals.concat(S.store).slice().sort((a, b) => (b.r + b.sz) - (a.r + a.sz) || (b.lv || 1) - (a.lv || 1)).slice(0, 8);
}
const raceTrack = () => (S.adv.races + S.adv.league) % TRACKS.length;
function raceSpeed(r, sz, lv, type, tr) {
  const fit = tr.fast.includes(type) ? 1.12 : tr.slow.includes(type) ? .9 : 1;
  return (8 + r * .55 + sz * .25 + Math.min(20, lv - 1) * .08) * fit;
}
const raceFee = () => Math.round(advCash(20, 50 * (S.adv.league + 1)));
function raceStart() {
  if (RACE.on) return;
  const an = raceTeam().find(x => x.id === RACE.pick) || raceTeam()[0];
  if (!an) return toast('🐾 동물이 있어야 경주에 나갈 수 있어요');
  const fee = raceFee();
  if (S.money < fee) return toast('참가비가 부족해요 (' + money(fee) + ')');
  S.money -= fee;
  const lg = LEAGUES[S.adv.league];
  RACE.track = raceTrack();
  const tr = TRACKS[RACE.track], d = animalDef(an);
  const mk = (em, name, sp, me) => ({ em, name, sp, me, x: 0, st: 100, boost: 0, stun: 0, air: 0, next: 0, done: 0 });
  RACE.run = [mk(d.em, an.name || d.n, raceSpeed(an.r, an.sz, an.lv || 1, d.t, tr), true)];
  for (let i = 0; i < 3; i++) {
    const rd = ANIMALS[ri(0, Math.max(0, S.bestArea))][clamp(Math.round(lg.rank), 1, 8) - 1];
    RACE.run.push(mk(rd.em, rd.n, raceSpeed(lg.rank, 1, 3, rd.t, tr) * rnd(.93, 1.06), false));
  }
  RACE.hurdles = [];
  for (let i = 1; i <= tr.hurdles; i++) RACE.hurdles.push(tr.len * i / (tr.hurdles + 1) + rnd(-4, 4));
  RACE.on = true;
  RACE.t = -2;
  RACE.order = [];
  RACE.result = null;
  S.adv.races++;
  sfx(440, .15);
}
function raceJump() {
  const me = RACE.run[0];
  if (!RACE.on || RACE.t < 0 || me.air > 0 || me.stun > 0) return;
  me.air = .55;
  sfx(760, .07);
}
function raceCheer() {
  const me = RACE.run[0];
  if (!RACE.on || RACE.t < 0 || me.st < 20) return;
  me.st -= 20;
  me.boost = Math.min(1.5, me.boost + .7);
  sfx(980, .06, 'square', .04);
}
function raceAbort() {
  RACE.on = false;
  RACE.run = [];
  toast('🏳️ 경주를 포기했어요');
  saveNow();
}
function raceStep(dt) {
  RACE.t += dt;
  if (RACE.t < 0) return;
  const tr = TRACKS[RACE.track];
  for (const r of RACE.run) {
    if (r.done) continue;
    r.stun = Math.max(0, r.stun - dt);
    r.air = Math.max(0, r.air - dt);
    r.boost = Math.max(0, r.boost - dt);
    r.st = Math.min(100, r.st + dt * 7);
    const tired = r.me && r.st < 15 ? .88 : 1;
    const v = r.stun > 0 ? r.sp * .3 : r.sp * tired * (r.boost > 0 ? 1.3 : 1) * (r.me ? 1 : 1 + Math.sin(RACE.t * 2 + r.sp) * .08);
    const before = r.x;
    r.x += v * dt;
    const h = RACE.hurdles[r.next];
    if (h !== undefined) {
      // 경쟁 동물은 가끔 실수해요
      if (!r.me && r.air <= 0 && h - r.x < r.sp * .2 && Math.random() < .8 - S.adv.league * .02) r.air = .55;
      if (before < h && r.x >= h) {
        r.next++;
        if (r.air <= 0) { r.stun = .9; if (r.me) sfx(150, .2, 'sawtooth', .05); }
        else if (r.me) r.st = Math.min(100, r.st + 8);
      }
    }
    if (r.x >= tr.len) { r.x = tr.len; r.done = RACE.t; RACE.order.push(r); }
  }
  if (RACE.run[0].done || RACE.order.length >= 3) raceFinish();
}
function raceFinish() {
  const me = RACE.run[0];
  const place = me.done ? RACE.order.indexOf(me) + 1 : 4;
  RACE.on = false;
  const lg = LEAGUES[S.adv.league];
  if (S.adv.raceDay !== today()) { S.adv.raceDay = today(); S.adv.paid = 0; }
  const full = S.adv.paid < RACE_PAID;
  const share = [1, .45, .2, 0][place - 1];
  let g = 0, stars = 0;
  if (share) {
    g = advPay(advCash(lg.pay, 300 * (S.adv.league + 1)) * share * (full ? 1 : .15));
    if (full) { stars = Math.max(1, Math.round(lg.stars * share)); starAdd(stars); S.adv.paid++; }
  }
  let up = '';
  if (place === 1) {
    S.adv.wins++;
    if (S.adv.league + 1 > S.adv.topLeague) {
      S.adv.topLeague = S.adv.league + 1;
      up = LEAGUES[S.adv.league + 1] ? '🔓 ' + LEAGUES[S.adv.league + 1].n + ' 개방! 던지기 거리 +0.6%' : '👑 모든 리그 제패!';
      advLog('🏁 ' + lg.n + ' 첫 우승 (' + me.name + ')');
    }
    bigJingle();
  } else jingle();
  RACE.result = { place, g, stars, up };
  advAchCheck();
  saveNow();
  if ($('ovAdv').classList.contains('on') && advTab === 'race') renderAdv();
}
function raceDraw() {
  const c = RACE.cv;
  if (!c || !c.isConnected) return;
  const x = c.getContext('2d'), tr = TRACKS[RACE.track];
  const W = c.width, lane = c.height / 4, px = v => 20 + v / tr.len * (W - 70);
  x.fillStyle = tr.col;
  x.fillRect(0, 0, W, c.height);
  x.fillStyle = '#ffffff55';
  for (let i = 1; i < 4; i++) x.fillRect(0, i * lane, W, 2);
  x.fillStyle = '#fff';
  x.fillRect(px(tr.len) + 14, 0, 5, c.height);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  RACE.run.forEach((r, i) => {
    const y = i * lane + lane * .6;
    x.font = '18px sans-serif';
    RACE.hurdles.forEach(h => x.fillText('🚧', px(h) + 14, y + 4));
    x.font = '28px sans-serif';
    const jump = r.air > 0 ? Math.sin((1 - r.air / .55) * Math.PI) * 20 : 0;
    x.fillText(r.em, px(r.x) + 6, y - jump);
    x.font = 'bold 11px sans-serif';
    if (r.me) x.fillText('▶ 나', 16, i * lane + 10);
    if (r.stun > 0) x.fillText('💫', px(r.x) + 24, y - 14);
    if (r.boost > 0) x.fillText('💨', px(r.x) - 20, y);
  });
  const me = RACE.run[0];
  x.fillStyle = '#0008';
  x.fillRect(W - 112, 4, 106, 12);
  x.fillStyle = me && me.st < 20 ? '#ef4444' : '#facc15';
  x.fillRect(W - 109, 6, me ? me.st : 100, 8);
  if (RACE.on && RACE.t < 0) {
    x.font = 'bold 46px sans-serif';
    x.fillStyle = '#fff';
    x.fillText(Math.ceil(-RACE.t), W / 2, c.height / 2);
  }
}
function raceHtml() {
  const tr = TRACKS[RACE.on || RACE.result ? RACE.track : raceTrack()], lg = LEAGUES[S.adv.league];
  if (RACE.on) {
    return `<h3>${tr.em} ${tr.n} · ${lg.n}</h3><canvas id="raceCv" width="520" height="220" style="width:100%;height:auto;border-radius:12px"></canvas>
      <div style="display:flex;gap:10px"><button class="btn y" id="rcJump" style="padding:20px;font-size:20px">⤴️ 점프</button><button class="btn r" id="rcCheer" style="padding:20px;font-size:20px">📣 응원</button></div>
      <p style="font-size:12px;text-align:center;opacity:.85">🚧 바로 앞에서 점프! 응원은 노란 체력을 20 써요</p>`;
  }
  let h = '';
  const res = RACE.result;
  if (res) h += advRow(['🥇', '🥈', '🥉', '😅'][res.place - 1], res.place + '등!', (res.g ? '💵 ' + money(res.g) + (res.stars ? ' · ⭐ ' + res.stars : '') : '아쉬워요, 다시 도전!') + (res.up ? '<br>' + res.up : ''), '', 'border:2px solid #facc15');
  h += '<h3>🏆 리그</h3><div class="agrid">';
  LEAGUES.forEach((l, i) => {
    const open = i <= S.adv.topLeague;
    h += `<div class="ac ${open ? '' : 'lock'}" ${open ? `data-act="league" data-arg="${i}"` : ''} style="${S.adv.league === i ? 'border-color:#facc15' : ''}"><div class="e">${!open ? '🔒' : S.adv.topLeague > i ? '🏅' : '🏁'}</div><b>${l.n}</b>상금 ${l.pay}초 수입</div>`;
  });
  const left = S.adv.raceDay === today() ? RACE_PAID - S.adv.paid : RACE_PAID;
  h += `</div><h3>${tr.em} 다음 코스: ${tr.n} (허들 ${tr.hurdles}개)</h3><p style="font-size:12px;margin:0">잘 달리는 몸: ${tr.fast.map(t => RACE_BODY[t]).join(', ')} · 느린 몸: ${tr.slow.map(t => RACE_BODY[t]).join(', ')}<br>오늘 제대로 된 상금 ${Math.max(0, left)}번 남음 (그 뒤에는 15%) · 통산 ${S.adv.wins}승/${S.adv.races}판</p>`;
  const team = raceTeam();
  if (!team.length) return h + '<p style="text-align:center">먼저 동물을 잡아 오세요</p>';
  if (!team.some(a => a.id === RACE.pick)) RACE.pick = team[0].id;
  h += '<h3>🐾 선수 고르기</h3><div class="agrid">';
  team.forEach(a => {
    const d = animalDef(a), mul = tr.fast.includes(d.t) ? '⬆️ 유리' : tr.slow.includes(d.t) ? '⬇️ 불리' : '보통';
    h += `<div class="ac" data-act="pick" data-arg="${a.id}" style="${RACE.pick === a.id ? 'border-color:#facc15' : ''}"><div class="e">${d.em}</div><b>${esc(a.name || d.n)}</b>★${a.r} ${mul}</div>`;
  });
  return h + `</div><button class="btn g" data-act="race" data-arg="">🏁 출발! (참가비 ${money(raceFee())})</button>`;
}
const RACE_BODY = { quad: '네 발', bird: '새', fish: '물고기', octo: '문어', serpent: '뱀', biped: '두 발', insect: '곤충', blob: '말랑이', crab: '게', hop: '깡충이', dino: '공룡' };
function raceBind() {
  RACE.cv = $('advBody').querySelector('#raceCv');
  if (!RACE.cv) return;
  const bind = (id, fn) => { const b = $('advBody').querySelector(id); b.addEventListener('pointerdown', e => { e.preventDefault(); fn(); }); };
  bind('#rcJump', raceJump);
  bind('#rcCheer', raceCheer);
  raceDraw();
}
function updateRace(dt) {
  if (!RACE.on) return;
  if (!$('ovAdv').classList.contains('on')) { raceAbort(); return; }
  raceStep(dt);
  if (RACE.on) raceDraw();
}

/* =====================================================================
   60. 🍖 배고픈 거인 (정해진 거리 가까이 먹이를 떨어뜨려 배를 채워 줘요)
   ===================================================================== */
const GIANT = { m: null, label: null, key: '', anim: null };
const GIANT_SEC = 300, GIANT_THROWS = 12;
function giantPick() {
  const reach = areaAt(throwPower() + 20);
  const list = GIANTS.map((g, i) => i).filter(i => GIANTS[i].a <= reach);
  const fresh = list.filter(i => !S.adv.giantKinds[i]);
  return pick(fresh.length ? fresh : list);
}
// 거인은 지금 힘으로 닿는 거리에 앉아 있어요
const reachSpot = () => clamp(throwPower() + rnd(4, 16) + WX.wind, 12, LANE_END - 30);
function summonGiant() {
  if (S.adv.giant) return;
  if (S.caught < 10) return toast('🐾 동물을 10마리 잡으면 거인을 부를 수 있어요');
  if (Date.now() < S.adv.giantNext) return toast('거인이 아직 배고프지 않아요');
  const i = giantPick(), g = GIANTS[i];
  S.adv.giant = { i, d: reachSpot(), full: 0, until: Date.now() + GIANT_SEC * 1000, left: GIANT_THROWS };
  closeAll();
  banner('🍖 ' + g.n + ' 등장!', '#fb923c', 3000);
  feed(`🍖 <b>${g.n}</b>이(가) ${fmtInt(S.adv.giant.d)} 스터드에 나타났어요! 가까이 떨어뜨릴수록 배가 빨리 차요`, '#fdba74');
  bigJingle();
  saveNow();
}
function giantGain(d, perfect, foodArea) {
  const st = S.adv.giant, g = GIANTS[st.i];
  const miss = Math.abs(d - st.d);
  if (miss > 25) return 0;
  const near = 1 - miss / 25;
  return Math.round((40 + near * 90 + (perfect ? 25 : 0)) * (foodArea >= g.a ? 1.4 : 1));
}
function giantLand(d, food) {
  const st = S.adv.giant;
  if (!st) return;
  const g = GIANTS[st.i];
  const gain = giantGain(d, TH.perfect, food.a);
  st.left--;
  st.full += gain;
  st.d = gain && st.full < g.hp ? reachSpot() : st.d;
  if (gain) {
    floatAt('🍖 +' + gain, 0, 12, -d, '#fb923c', 26);
    feed(`🍖 ${g.n} 포만감 ${Math.min(st.full, g.hp)}/${g.hp} · 남은 먹이 ${st.left}`, '#fdba74');
  } else feed(`🍖 너무 멀어요! ${g.n}은(는) ${fmtInt(st.d)} 스터드에 있어요`, '#fca5a5');
  if (st.full >= g.hp) endGiant(true);
  else if (st.left <= 0) endGiant(false);
}
function endGiant(won) {
  const st = S.adv.giant;
  if (!st) return;
  const g = GIANTS[st.i];
  S.adv.giant = null;
  S.adv.giantNext = Date.now() + (won ? 600000 : 180000);
  if (won) {
    const first = !S.adv.giantKinds[st.i];
    S.adv.giantKinds[st.i] = (S.adv.giantKinds[st.i] | 0) + 1;
    S.adv.giants++;
    const cash = advPay(advCash(300 + st.i * 60, 800 * (1 + st.i * st.i)));
    const stars = 20 + st.i * 6 + (first ? 20 : 0);
    starAdd(stars);
    const w = WILDING.find(x => x.areas.includes(g.a)) || pick(WILDING);
    bagAdd(w.id, 5);
    const relic = Math.random() < (first ? 1 : .35) ? grantRelic() : '';
    banner('🎉 ' + g.n + ' 배부름!', '#fde047', 3000);
    toast('💵 ' + money(cash) + ' · ⭐' + stars + ' · ' + w.em + '×5' + (relic ? ' · ' + relic : ''), 3600);
    advLog('🍖 ' + g.n + '을(를) 배불리 먹였어요');
    bigJingle();
    advAchCheck();
  } else feed('🍖 ' + g.n + '이(가) 배고픈 채로 돌아갔어요…', '#cbd5e1');
  saveNow();
}
function updateGiant3d(t) {
  const st = S.adv.giant;
  if (st && Date.now() > st.until) { endGiant(false); return; }
  const key = st ? st.i + ':' + Math.round(st.d) + ':' + st.full : '';
  if (key !== GIANT.key) {
    GIANT.key = key;
    if (GIANT.m) { scene.remove(GIANT.m); disposeSprite(GIANT.label); GIANT.m = GIANT.label = GIANT.anim = null; }
    if (st) {
      const g = GIANTS[st.i];
      GIANT.m = new THREE.Group();
      GIANT.m.position.set(0, 0, -st.d);
      GIANT.anim = buildAnimal(ANIMALS[g.a][g.r - 1], { size: 4, scale: 1.15 });
      GIANT.m.add(GIANT.anim);
      mesh(CYL, basic(0xfb923c, { transparent: true, opacity: .3, depthWrite: false }), 12, .3, 12, 0, .2, 0, GIANT.m);
      GIANT.label = label(g.n + ' ' + Math.floor(st.full / g.hp * 100) + '%', '#fed7aa', 16);
      GIANT.label.position.y = 17;
      GIANT.m.add(GIANT.label);
      scene.add(GIANT.m);
    }
  }
  if (GIANT.anim) { animIdle(GIANT.anim.userData, t); GIANT.anim.rotation.y = Math.PI + Math.sin(t) * .3; }
}

/* =====================================================================
   61. 🎁 보물 상자와 유물 (표시된 거리에 ±3 안으로 떨어뜨리면 열려요)
   ===================================================================== */
const CHEST_R = 3, CHEST_N = 3;
const chestObjs = [];
function newChest() {
  const gold = Math.random() < .15;
  return { id: uid(), d: reachSpot(), gold };
}
// 힘이 바뀌어 닿을 수 없는 상자는 새 자리로 옮겨요
const chestStale = c => c.d < throwPower() - 12 || c.d > throwPower() + 35;
function fillChests() {
  let changed = false;
  const list = S.adv.chests.map(c => (chestStale(c) ? (changed = true, Object.assign(newChest(), { gold: c.gold })) : c));
  while (list.length < CHEST_N) { list.push(newChest()); changed = true; }
  S.adv.chests = list;
  return changed;
}
function refreshChests() {
  const price = Math.round(advCash(45, 100));
  if (!spend(price)) return;
  S.adv.chests = [];
  fillChests();
  toast('🗺️ 새 보물 지도를 샀어요');
  saveNow();
}
function grantRelic() {
  const all = [];
  RELICSETS.forEach((s, i) => s.items.forEach((x, j) => all.push([i, j])));
  const missing = all.filter(([i, j]) => !S.adv.relics[i + '_' + j]);
  const [i, j] = missing.length && Math.random() < .75 ? pick(missing) : pick(all);
  const it = RELICSETS[i].items[j];
  if (S.adv.relics[i + '_' + j]) {
    S.adv.dust++;
    return it[0] + ' 중복 → ✨가루 1';
  }
  S.adv.relics[i + '_' + j] = 1;
  advLog(it[0] + ' 유물 발견: ' + it[1]);
  if (relicSetDone(i)) setTimeout(() => { banner('🏺 ' + RELICSETS[i].n + ' 세트 완성!', '#fde047', 3000); toast(buffText(RELICSETS[i].buff), 3000); }, 900);
  advAchCheck();
  return it[0] + ' ' + it[1] + ' 발견!';
}
const FORGE_COST = 5;
function forgeRelic() {
  if (S.adv.dust < FORGE_COST) return toast('✨ 가루가 ' + FORGE_COST + '개 필요해요');
  const missing = [];
  RELICSETS.forEach((s, i) => s.items.forEach((x, j) => { if (!S.adv.relics[i + '_' + j]) missing.push([i, j]); }));
  if (!missing.length) return toast('🏺 모든 유물을 모았어요!');
  S.adv.dust -= FORGE_COST;
  const [i, j] = pick(missing);
  S.adv.relics[i + '_' + j] = 1;
  toast('✨ ' + RELICSETS[i].items[j][0] + ' ' + RELICSETS[i].items[j][1] + ' 복원!', 2600);
  jingle();
  advAchCheck();
  saveNow();
}
function openChest(k) {
  const c = S.adv.chests[k];
  S.adv.chests.splice(k, 1);
  S.adv.chestN++;
  const cash = advPay(advCash(c.gold ? 240 : 60, c.gold ? 2000 : 200));
  const out = ['💵 ' + money(cash)];
  if (c.gold || Math.random() < .35) out.push(grantRelic());
  else if (Math.random() < .5) { const w = pick(WILDING); bagAdd(w.id, 3); out.push(w.em + '×3'); }
  else { starAdd(6); out.push('⭐ 6'); }
  burst(0, 1, -c.d, c.gold ? 0xfde047 : 0xf59e0b, 24, 7);
  setTimeout(() => toast((c.gold ? '🌟 황금 상자! ' : '🎁 보물 상자! ') + out.join(' · '), 3200), 600);
  coinSfx();
  advAchCheck();
}
function chestLand(d) {
  const k = S.adv.chests.findIndex(c => Math.abs(c.d - d) <= CHEST_R);
  if (k >= 0) openChest(k);
}
function updateChest3d(t) {
  const want = S.adv.chests;
  for (let i = chestObjs.length - 1; i >= 0; i--) {
    const o = chestObjs[i];
    if (want.some(c => c.id === o.id)) { o.top.position.y = 2.1 + Math.sin(t * 3 + i) * .25; continue; }
    scene.remove(o.g);
    disposeSprite(o.l);
    chestObjs.splice(i, 1);
  }
  want.forEach(c => {
    if (chestObjs.some(o => o.id === c.id)) return;
    const g = new THREE.Group();
    g.position.set(rnd(-5, 5), 0, -c.d);
    mesh(BOX, mat(c.gold ? '#facc15' : '#92400e'), 2.4, 1.3, 1.6, 0, .7, 0, g);
    const top = mesh(BOX, mat(c.gold ? '#fef08a' : '#b45309'), 2.5, .5, 1.7, 0, 2.1, 0, g);
    mesh(BOX, mat('#fde047'), .4, .5, .2, 0, 1.1, .85, g);
    mesh(CYL, basic(0xfef08a, { transparent: true, opacity: .25, depthWrite: false }), CHEST_R * 2, .2, CHEST_R * 2, 0, .15, 0, g);
    const l = label((c.gold ? '🌟 ' : '🎁 ') + fmtInt(c.d) + ' 스터드', '#fef08a', 6);
    l.position.y = 4;
    g.add(l);
    scene.add(g);
    chestObjs.push({ id: c.id, g, top, l });
  });
}

/* =====================================================================
   62. 🎯 던지기 시험 (정해 준 거리에 5번 · 가까울수록 높은 점수)
   ===================================================================== */
const TRIAL = { on: false, n: 0, score: 0, target: 0, marks: [] };
const TRIAL_N = 5;
const trialTarget = () => Math.round(clamp(throwPower() + rnd(3, 17) + WX.wind, 8, LANE_END - 20));
function startTrial() {
  if (TRIAL.on) return;
  TRIAL.on = true;
  TRIAL.n = 0;
  TRIAL.score = 0;
  TRIAL.marks = [];
  TRIAL.target = trialTarget();
  closeAll();
  banner('🎯 던지기 시험 시작!', '#7dd3fc', 2200);
}
const trialPoint = miss => Math.max(0, Math.round(100 - miss * 12));
function trialLand(d) {
  if (!TRIAL.on) return;
  const miss = Math.abs(d - TRIAL.target), p = trialPoint(miss);
  TRIAL.score += p;
  TRIAL.n++;
  TRIAL.marks.push(p);
  feed(`🎯 ${TRIAL.n}/${TRIAL_N}: 목표 ${fmtInt(TRIAL.target)} · 오차 ${miss.toFixed(1)} → ${p}점`, p >= 70 ? '#86efac' : '#fde68a');
  if (TRIAL.n >= TRIAL_N) setTimeout(() => endTrial(false), 900);
  else TRIAL.target = trialTarget();
}
function endTrial(quit) {
  if (!TRIAL.on) return;
  TRIAL.on = false;
  if (quit) return toast('시험을 그만뒀어요');
  const sc = TRIAL.score, best = sc > S.adv.trialBest;
  if (best) S.adv.trialBest = sc;
  const medal = sc >= 400 ? '🥇' : sc >= 300 ? '🥈' : sc >= 200 ? '🥉' : '📝';
  let reward = '보상은 하루에 한 번이에요';
  if (S.adv.trialDay !== today() && sc >= 100) {
    S.adv.trialDay = today();
    const cash = advPay(advCash(sc, sc * 5)), stars = Math.floor(sc / 20);
    starAdd(stars);
    reward = '💵 ' + money(cash) + ' · ⭐ ' + stars;
    if (sc >= 400) reward += ' · ' + grantRelic();
  }
  toast(`${medal} 시험 ${sc}점${best ? ' (최고 기록!)' : ''} · ${reward}`, 4200);
  advLog('🎯 던지기 시험 ' + sc + '점 ' + medal);
  bigJingle();
  advAchCheck();
  saveNow();
}
function huntHtml() {
  const st = S.adv.giant;
  let h = '<h3>🍖 배고픈 거인</h3>';
  if (st) {
    const g = GIANTS[st.i];
    h += advRow(ANIMALS[g.a][g.r - 1].em, g.n + ' · ' + fmtInt(st.d) + ' 스터드', `포만감 ${st.full}/${g.hp} · 먹이 ${st.left}번 · <span data-until="${st.until}">⏳ ${fmtTime((st.until - Date.now()) / 1000)}</span><br>±25 안에 떨어뜨려요. ${AREAS[g.a].n}용 이상의 먹이는 1.4배!`, advBtn('flee', '', '포기', true, 'red'));
  } else {
    const wait = (S.adv.giantNext - Date.now()) / 1000;
    h += advRow('🍖', '거인 부르기', GIANT_THROWS + '번 안에 배를 채워 주면 큰 보상과 유물!' + (wait > 0 ? `<br><span data-until="${S.adv.giantNext}">⏳ ${fmtTime(wait)}</span>` : ''), advBtn('summon', '', '부르기', wait <= 0 && S.caught >= 10));
  }
  h += '<div class="agrid">' + GIANTS.map((g, i) => `<div class="ac ${S.adv.giantKinds[i] ? '' : 'lock'}"><div class="e">${ANIMALS[g.a][g.r - 1].em}</div><b>${g.n}</b>${S.adv.giantKinds[i] ? S.adv.giantKinds[i] + '번' : AREAS[g.a].n}</div>`).join('') + '</div>';
  h += `<h3>🎁 보물 지도 (연 상자 ${fmtInt(S.adv.chestN)}개)</h3>`;
  S.adv.chests.forEach(c => { h += advRow(c.gold ? '🌟' : '🎁', fmtInt(c.d) + ' 스터드', AREAS[areaAt(c.d)].n + ' · ±' + CHEST_R + ' 안에 먹이를 떨어뜨리면 열려요 · 지금 바람 ' + (WX.wind >= 0 ? '+' : '') + WX.wind); });
  h += `<button class="btn y" data-act="chest" data-arg="">🗺️ 새 지도 사기 (${money(Math.round(advCash(45, 100)))})</button>`;
  h += '<h3>🎯 던지기 시험</h3>';
  h += advRow('🎯', TRIAL.on ? `진행 중 ${TRIAL.n}/${TRIAL_N} · ${TRIAL.score}점` : '5번 던지기 · 최고 ' + S.adv.trialBest + '점', TRIAL.on ? '다음 목표 ' + fmtInt(TRIAL.target) + ' 스터드' : S.adv.trialDay === today() ? '오늘 보상은 받았어요 (연습 가능)' : '100점부터 보상 · 400점이면 유물', TRIAL.on ? advBtn('quit', '', '그만', true, 'red') : advBtn('trial', '', '시작', true));
  h += `<h3>🏺 유물 (${relicCount()}/24) · ✨ 가루 ${S.adv.dust}</h3>`;
  RELICSETS.forEach((s, i) => {
    h += advRow(relicSetDone(i) ? '🏆' : '🏺', s.n + ' — ' + buffText(s.buff), s.items.map((x, j) => (S.adv.relics[i + '_' + j] ? x[0] + ' ' + x[1] : '❔')).join(' · '), '', relicSetDone(i) ? 'border:2px solid #facc15' : '');
  });
  return h + `<button class="btn p" data-act="forge" data-arg="">✨ 가루 ${FORGE_COST}개로 없는 유물 복원</button>`;
}

/* =====================================================================
   63. ⛲ 기지 꾸미기 (오른쪽 울타리 앞에 세워져요 · 단계마다 보너스)
   ===================================================================== */
const DECO_MAX = 5;
const decoPrice = d => Math.round(Math.max(d.min * Math.pow(5, decoLv(d.id)), incomePerSec() * d.cost * (1 + decoLv(d.id) * .8)));
function buyDeco(id) {
  const d = DECOS.find(x => x.id === id);
  if (!d || decoLv(id) >= DECO_MAX) return;
  if (!spend(decoPrice(d))) return;
  S.adv.deco[id] = decoLv(id) + 1;
  buildDecos();
  toast(d.em + ' ' + d.n + ' ' + decoLv(id) + '단계! ' + buffText(d.buff), 2600);
  if (decoLv(id) === DECO_MAX) advLog(d.em + ' ' + d.n + ' 최고 단계 완성');
  bigJingle();
  advAchCheck();
  updateHud(true);
  saveNow();
}
const decoGroup = new THREE.Group();
HUB.add(decoGroup);
const decoSpin = [];
const decoLabels = [];
const DECO_SHAPES = {
  fountain: (g, m) => {
    mesh(CYL, mat('#cbd5e1'), 3.6, .7, 3.6, 0, .35, 0, g);
    mesh(CYL, m, 3, .2, 3, 0, .75, 0, g);
    mesh(CYL, mat('#cbd5e1'), .6, 2.2, .6, 0, 1.6, 0, g);
    return mesh(OCT, m, 1.1, 1.4, 1.1, 0, 3.3, 0, g);
  },
  flower: (g, m) => {
    mesh(BOX, mat('#65a30d'), 3.6, .4, 3.6, 0, .2, 0, g);
    for (let i = 0; i < 9; i++) {
      const x = (i % 3 - 1) * 1.1, z = (Math.floor(i / 3) - 1) * 1.1;
      mesh(CYL, mat('#15803d'), .12, .8, .12, x, .8, z, g);
      mesh(SPH_LO, i % 2 ? m : mat('#fde047'), .6, .45, .6, x, 1.35, z, g);
    }
  },
  dumbbell: (g, m) => {
    mesh(BOX, mat('#57534e'), 3, .8, 2, 0, .4, 0, g);
    mesh(BOX, m, 2.6, .35, .35, 0, 2.2, 0, g);
    for (const s of [-1, 1]) mesh(SPH, m, 1.2, 1.6, 1.6, s * 1.4, 2.2, 0, g);
    mesh(BOX, mat('#a8a29e'), .4, 1.4, .4, 0, 1.4, 0, g);
  },
  windmill: (g, m) => {
    mesh(CYL, mat('#b45309'), 1.6, 4.4, 1.6, 0, 2.2, 0, g);
    const hub = new THREE.Group();
    hub.position.set(-1, 4.2, 0);
    g.add(hub);
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      arm.rotation.x = i * Math.PI / 2;
      hub.add(arm);
      mesh(BOX, m, .15, 2.4, .6, 0, 1.3, 0, arm);
    }
    return hub;
  },
  stall: (g, m) => {
    mesh(BOX, mat('#fef3c7'), 2.4, 1.4, 3.2, 0, .7, 0, g);
    for (const s of [-1, 1]) mesh(BOX, mat('#92400e'), .2, 2, .2, 0, 2.4, s * 1.4, g);
    mesh(BOX, m, 3, .4, 3.8, 0, 3.5, 0, g);
    for (let i = 0; i < 3; i++) mesh(SPH_LO, mat(['#f472b6', '#38bdf8', '#a3e635'][i]), .6, .6, .6, -.4, 1.75, i - 1, g);
  },
  tower: (g, m) => {
    mesh(BOX, m, 2, 5, 2, 0, 2.5, 0, g);
    mesh(CYL, mat('#f8fafc'), 1.6, .2, 1.6, -1.1, 4, 0, g).rotation.z = Math.PI / 2;
    mesh(CON, mat('#7f1d1d'), 2.8, 1.6, 2.8, 0, 5.8, 0, g);
    const hand = new THREE.Group();
    hand.position.set(-1.25, 4, 0);
    g.add(hand);
    mesh(BOX, mat('#111827'), .1, .7, .12, 0, .3, 0, hand);
    return hand;
  },
  crystal: (g, m) => {
    mesh(CYL, mat('#334155'), 3, .5, 3, 0, .25, 0, g);
    for (const s of [-1, 1]) mesh(OCT, m, .8, 2, .8, s * .9, 1.4, s * .5, g);
    return mesh(OCT, m, 1.5, 3.8, 1.5, 0, 2.9, 0, g);
  },
  statue: (g, m) => {
    mesh(BOX, mat('#57534e'), 3.2, 1, 3.2, 0, .5, 0, g);
    mesh(SPH, m, 2.2, 2.2, 2, 0, 2.1, 0, g);
    mesh(SPH, m, 1.6, 1.5, 1.5, -.3, 3.7, 0, g);
    for (const s of [-1, 1]) mesh(CON, m, .5, .9, .5, -.3, 4.6, s * .55, g);
  }
};
// 꾸미기를 살 때와 시작할 때만 다시 만들어요
function buildDecos() {
  decoLabels.forEach(disposeSprite);
  decoLabels.length = 0;
  decoSpin.length = 0;
  while (decoGroup.children.length) decoGroup.remove(decoGroup.children[0]);
  DECOS.forEach((d, i) => {
    const lv = decoLv(d.id);
    if (!lv) return;
    const g = new THREE.Group();
    g.position.set(47.5, 0, 14 + i * 9);
    decoGroup.add(g);
    const body = new THREE.Group();
    body.scale.setScalar(.75 + lv * .09);
    g.add(body);
    const moving = DECO_SHAPES[d.shape](body, mat(d.c));
    if (moving) decoSpin.push({ o: moving, shape: d.shape });
    const l = label(d.em + ' ' + d.n + ' ' + '★'.repeat(lv), '#fef9c3', 5);
    l.position.y = 7;
    g.add(l);
    decoLabels.push(l);
  });
}
function updateDecos(dt) {
  for (const s of decoSpin) {
    if (s.shape === 'windmill') s.o.rotation.x += dt * (1 + Math.abs(WX.wind) * .12);
    else if (s.shape === 'tower') s.o.rotation.x -= dt * .8;
    else s.o.rotation.y += dt * 1.4;
  }
}
function decoHtml() {
  let h = `<p style="font-size:13px;text-align:center;margin:0">기지 오른쪽에 멋진 장식을 세워요 · 총 ${decoTotal()}/${DECOS.length * DECO_MAX}단계 · 환생해도 남아요</p>`;
  DECOS.forEach(d => {
    const lv = decoLv(d.id), max = lv >= DECO_MAX;
    h += advRow(d.em, d.n + ' ' + '★'.repeat(lv) + '☆'.repeat(DECO_MAX - lv), '단계당 ' + buffText(d.buff), max ? advBtn('', '', '최고', false) : advBtn('deco', d.id, money(decoPrice(d)), S.money >= decoPrice(d)));
  });
  return h;
}

/* =====================================================================
   64. 🎖️ 지역 숙련 (같은 지역 동물을 많이 잡을수록 그 지역 전문가가 돼요)
   ===================================================================== */
function masteryGain(an) {
  const before = mastLv(an.a);
  S.adv.mast[an.a] = (S.adv.mast[an.a] | 0) + 1;
  if (mastLv(an.a) > before) {
    feed('🎖️ ' + AREAS[an.a].n + ' 숙련 ' + mastLv(an.a) + '단계! 모험 › 숙련에서 상자를 받아요', '#c4b5fd');
    sfx(1250, .15);
    advAchCheck();
  }
}
function claimMastery(a) {
  const got = S.adv.mastClaim[a] | 0;
  if (got >= mastLv(a)) return;
  const lv = got + 1;
  S.adv.mastClaim[a] = lv;
  const cash = advPay(advCash(60 * lv, 150 * lv * (1 + a * a))), stars = 6 * lv;
  starAdd(stars);
  const extra = lv >= 3 ? ' · ' + grantRelic() : '';
  toast('🎖️ ' + money(cash) + ' · ⭐' + stars + extra, 2800);
  coinSfx();
  saveNow();
}
// 숙련한 지역에서는 높은 순위의 동물이 조금 더 잘 와요
const mastShift = a => mastLv(a) * .09;
function mastHtml() {
  let h = `<p style="font-size:13px;text-align:center;margin:0">총 ${mastTotal()}단계 · 단계마다 모든 수입 +0.5% · 그 지역의 높은 순위 동물 확률 증가<br>3단계부터는 상자에 유물이 들어 있어요</p>`;
  AREAS.forEach((ar, a) => {
    if (a > S.bestArea) return;
    const n = S.adv.mast[a] | 0, lv = mastLv(a), next = MASTERY[lv] || MASTERY[MASTERY.length - 1];
    const can = (S.adv.mastClaim[a] | 0) < lv;
    h += advRow(ar.em, ar.n + ' ' + '★'.repeat(lv) + '☆'.repeat(MASTERY.length - lv), `${n}마리 · ${lv < MASTERY.length ? '다음 단계 ' + next + '마리' : '완전 정복!'}<div class="xp"><i style="width:${clamp(n / next * 100, 0, 100)}%"></i></div>`, can ? advBtn('mast', a, '🎁 받기', true) : '');
  });
  return h;
}

/* =====================================================================
   65. 📔 모험 업적 · 일지 · 알림
   ===================================================================== */
function advVal(k) {
  const A2 = S.adv;
  const map = {
    harvest: () => A2.harvest, cooked: () => A2.cooked, recipes: () => Object.keys(A2.book).length, orders: () => A2.ordersDone,
    wins: () => A2.wins, league: () => A2.topLeague, giants: () => A2.giants, kinds: () => Object.keys(A2.giantKinds).length,
    chests: () => A2.chestN, relics: relicCount, deco: decoTotal, mastery: mastTotal, trial: () => A2.trialBest
  };
  return map[k] ? map[k]() : 0;
}
function advAchCheck() {
  for (const a of ADVACH) {
    if (S.adv.ach[a.id] || advVal(a.k) < a.v) continue;
    S.adv.ach[a.id] = 1;
    const cash = advPay(advCash(90, a.stars * 40));
    starAdd(a.stars);
    advLog('🏅 ' + a.n);
    feed('🏅 모험 업적: ' + a.n + ' (+' + money(cash) + ' · ⭐' + a.stars + ')', '#fde047');
  }
}
function agoText(at) {
  const s = Math.max(0, (Date.now() - at) / 1000);
  return s < 60 ? '방금' : s < 3600 ? Math.floor(s / 60) + '분 전' : s < 86400 ? Math.floor(s / 3600) + '시간 전' : Math.floor(s / 86400) + '일 전';
}
function activeBonusText() {
  const out = {};
  for (const k of ['pow', 'luck', 'cash', 'xp', 'size', 'mut', 'sell', 'offline']) { const v = advBonus(k); if (v > 0) out[k] = v; }
  return buffText(out) || '아직 없어요';
}
function logHtml() {
  const done = ADVACH.filter(a => S.adv.ach[a.id]).length;
  let h = advRow('✨', '지금 받고 있는 모험 보너스', activeBonusText());
  h += `<h3>🏅 모험 업적 (${done}/${ADVACH.length})</h3>`;
  ADVACH.forEach(a => {
    const ok = !!S.adv.ach[a.id];
    h += advRow(ok ? '✅' : '⬜', a.n, a.d + ' · ' + Math.min(a.v, advVal(a.k)) + '/' + a.v + ' · ⭐' + a.stars, '', ok ? '' : 'opacity:.7');
  });
  h += '<h3>📔 모험 일지</h3>';
  if (!S.adv.log.length) h += '<p style="text-align:center;opacity:.8">아직 적힌 이야기가 없어요</p>';
  S.adv.log.forEach(l => { h += `<div class="row"><div class="tx"><small>${esc(l.t)} <span style="opacity:.6">· ${agoText(l.at)}</span></small></div></div>`; });
  return h;
}

/* =====================================================================
   66. 모험 연결 (던지기 · 포획 · 매 프레임)
   ===================================================================== */
function advOnLand(d, food) {
  trialLand(d);
  giantLand(d, food);
  chestLand(d);
}
function advOnCatch(an) {
  if (an.k === 'pumpkin') return;
  dropIngredient(an);
  orderProgress(an);
  masteryGain(an);
}
const advHud = (() => {
  const d = document.createElement('div');
  d.className = 'chip';
  d.style.cssText = 'display:none;background:#1e3a8ad9;border-color:#93c5fd;font-size:12px;cursor:pointer;pointer-events:auto';
  d.onclick = () => advOpen(TRIAL.on || S.adv.giant ? 'hunt' : 'cook');
  $('hud').appendChild(d);
  return d;
})();
function advHudText() {
  const out = [];
  if (TRIAL.on) out.push(`🎯 시험 ${TRIAL.n + 1 > TRIAL_N ? TRIAL_N : TRIAL.n + 1}/${TRIAL_N} 목표 ${fmtInt(TRIAL.target)}`);
  const st = S.adv.giant;
  if (st) out.push(`🍖 거인 ${fmtInt(st.d)} · ${Math.floor(st.full / GIANTS[st.i].hp * 100)}% · ${st.left}번`);
  const m = S.adv.meal;
  if (m) out.push(RECIPES.find(x => x.id === m.id).em + ' ' + m.left + '번');
  return out.join(' | ');
}
const advButton = (() => {
  const b = document.createElement('button');
  b.style.cssText = 'border:2px solid #fff;border-radius:14px;font-weight:900;color:#fff;background:linear-gradient(180deg,#fbbf24,#b45309);cursor:pointer;line-height:1.3';
  b.innerHTML = '🗺️<br>모험';
  b.onclick = () => advOpen();
  return b;
})();
// 연구소·방문객 버튼이 빠른 버튼 줄과 겹치던 것을 두 줄 격자로 함께 모아요
function arrangeSide() {
  [labBtn, visBtn, advButton].forEach(b => {
    Object.assign(b.style, { position: 'static', padding: '5px 8px', minWidth: '52px', fontSize: '11px' });
    sideBox.appendChild(b);
  });
  layoutSide();
}
function layoutSide() {
  const low = innerHeight < 520;
  // 낮은 화면은 맨 아래 한 줄, 보통 화면은 왼쪽 정보 칩 아래 두 줄
  Object.assign(sideBox.style, { display: 'grid', gridTemplateColumns: low ? 'repeat(9,auto)' : 'repeat(2,auto)', gap: '5px' });
  Object.assign(sideBox.style, low ? { top: 'auto', bottom: 'calc(44px + env(safe-area-inset-bottom))' } : { top: 'max(330px,46%)', bottom: 'auto' });
}
arrangeSide();
addEventListener('resize', layoutSide);
let advT = 0;
function updateAdv(dt, t) {
  updateRace(dt);
  updateDecos(dt);
  updateGiant3d(t);
  updateChest3d(t);
  advT -= dt;
  if (advT > 0) return;
  advT = .5;
  if (TH.st === 'idle' && !TRIAL.on) fillChests();
  fillOrders();
  updateFarm3d();
  const txt = advHudText();
  advHud.style.display = txt ? 'block' : 'none';
  advHud.textContent = txt;
  advButton.style.animation = ADV_TABS.some(([k]) => advDot(k)) ? 'pulse .5s infinite alternate' : '';
  if (!$('ovAdv').classList.contains('on')) return;
  // 창을 다시 그리지 않고 남은 시간 글자만 바꿔요 (누르던 버튼이 사라지지 않게)
  let finished = false;
  $('advBody').querySelectorAll('[data-until]').forEach(el => {
    const left = (+el.dataset.until - Date.now()) / 1000;
    if (left > 0) el.textContent = '⏳ ' + fmtTime(left);
    else finished = true;
  });
  if (finished) renderAdv();
}
function advBoot() {
  fillOrders();
  fillChests();
  buildDecos();
  updateFarm3d();
  advAchCheck();
}

/* =====================================================================
   67. 야생 원정 — 공통 (저장 · 보너스 · 계산)
   - 하늘 비행, 동물 배틀, 기지 습격, 원정 길드가 모험 수첩에 함께 들어가요
   ===================================================================== */
const { SKYOBJ, WINGS, BODIES, BASIC_MOVE, MOVES, CHAMPS, TRAINS, SNACKS, RAIDERS, DEFENSES, CONTRACTS, GUILDRANK, MEDALSHOP, WILDACH } = D.WILD;
function defWild() {
  return {
    feather: 0, feathers: 0, wing: {}, combo: 0, flights: 0, steerOn: 1,
    badges: 0, bp: 0, train: {}, snack: {}, team: [], arena: 0, arenaBest: 0, duels: 0,
    def: {}, bonks: 0, bosses: 0, raids: 0, perfect: 0, lost: 0, raidOn: 1,
    medal: 0, merit: 0, jobs: 0, day: '', job: [], ach: {}
  };
}
function mergeWild(d) {
  const s = defWild();
  if (!d || typeof d !== 'object') return s;
  for (const k in s) if (typeof d[k] === typeof s[k] && d[k] !== null) s[k] = d[k];
  for (const k of ['wing', 'train', 'snack', 'def', 'ach']) s[k] = Object.assign({}, d[k] || {});
  s.team = Array.isArray(d.team) ? d.team.filter(x => typeof x === 'string').slice(0, 3) : [];
  s.job = Array.isArray(d.job) ? d.job.filter(j => j && CONTRACTS[j.i]).slice(0, 3) : [];
  s.badges = clamp(s.badges | 0, 0, CHAMPS.length);
  for (const k of ['feather', 'bp', 'medal', 'merit']) if (!isFinite(s[k]) || s[k] < 0) s[k] = 0;
  return s;
}
const wingLv = id => (S.wild.wing[id] | 0);
const trainLv = id => (S.wild.train[id] | 0);
const defLv = id => (S.wild.def[id] | 0);
const guildTier = () => GUILDRANK.reduce((t, r, i) => (S.wild.merit >= r.v ? i : t), 0);
// 배지와 길드 계급이 주는 영구 보너스
function wildBonus(k) {
  const W = S.wild;
  let v = GUILDRANK[guildTier()].buff[k] || 0;
  if (k === 'cash') v += W.badges * .012;
  if (k === 'pow') v += W.badges * .004;
  return v;
}
function wildSpend(key, cost) {
  if (S.wild[key] < cost) { toast('재화가 부족해요 (' + cost + ' 필요)'); sfx(160, .15, 'square'); return false; }
  S.wild[key] -= cost;
  coinSfx();
  return true;
}
const upCost = (u, lv) => Math.round(u.base * Math.pow(1.7, lv));
function buyLevel(list, store, key, id) {
  const u = list.find(x => x.id === id);
  if (!u) return false;
  const lv = S.wild[store][id] | 0;
  if (lv >= u.max || !wildSpend(key, upCost(u, lv))) return false;
  S.wild[store][id] = lv + 1;
  toast(u.em + ' ' + u.n + ' ' + (lv + 1) + '단계! ' + u.d(lv + 1));
  saveNow();
  return true;
}
function upgradeRows(list, store, key, act, unit) {
  return list.map(u => {
    const lv = S.wild[store][u.id] | 0, max = lv >= u.max, cost = upCost(u, lv);
    return advRow(u.em, u.n + ' ' + lv + '/' + u.max, max ? u.d(lv) + ' · 최고 단계' : (lv ? '지금: ' + u.d(lv) + '<br>' : '') + '다음: ' + u.d(lv + 1), max ? advBtn('', '', '최고', false) : advBtn(act, u.id, unit + ' ' + cost, S.wild[key] >= cost));
  }).join('');
}

/* =====================================================================
   68. 🪽 하늘 비행 (날아가는 먹이를 좌우로 조종해 하늘의 물건을 모아요)
   - 거리를 바꾸는 물건은 가운데 직선 밖에만 있어서, 가만히 두면 원래 거리 그대로예요
   - 던지기 시험 중과 자동 던지기에서는 쉬어요
   ===================================================================== */
const SKY = { on: false, items: [], base: 0, target: 0, dir: 0, vx: 0, combo: 0, got: {}, hits: 0, dash: 0, shield: 0, dashT: 0, mats: {}, btn: {}, lastDir: 0 };
const SKY_MAP = {};
SKYOBJ.forEach(o => { SKY_MAP[o.id] = o; });
const SKY_SIDE = 14;
function skyMat(kind) {
  if (SKY.mats[kind]) return SKY.mats[kind];
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = SKY_MAP[kind].bad ? 'rgba(127,29,29,.55)' : 'rgba(255,255,255,.4)';
  x.beginPath();
  x.arc(64, 64, 60, 0, Math.PI * 2);
  x.fill();
  x.font = '76px sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(SKY_MAP[kind].em, 64, 70);
  SKY.mats[kind] = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false });
  return SKY.mats[kind];
}
function skyKind() {
  const tot = SKYOBJ.reduce((s, o) => s + o.w, 0);
  let x = Math.random() * tot;
  for (const o of SKYOBJ) { x -= o.w; if (x <= 0) return o.id; }
  return 'feather';
}
function skyPlace(kind, k, x) {
  const o = SKY_MAP[kind];
  if (o.push && Math.abs(x) < o.r + 3.5) x = (x < 0 ? -1 : 1) * (o.r + rnd(3.6, 7));
  const sp = new THREE.Sprite(skyMat(kind));
  sp.scale.setScalar(o.r * 1.35);
  sp.visible = false;
  scene.add(sp);
  const it = { kind, k, x, sp, done: false };
  SKY.items.push(it);
  return it;
}
function skyClear() {
  for (const it of SKY.items) scene.remove(it.sp);
  SKY.items.length = 0;
  SKY.on = false;
  SKY.dir = 0;
  skyPad.style.display = 'none';
  sideBox.style.visibility = '';
}
function skyStart() {
  skyClear();
  if (!S.wild.steerOn || TH.auto || TRIAL.on || !TH.proj || TH.dist < 30) return false;
  Object.assign(SKY, { on: true, base: TH.dist, target: TH.dist, vx: 0, combo: 0, got: {}, hits: 0, dashT: 0, dash: wingLv('dash'), shield: wingLv('shield') });
  const count = clamp(Math.round(5 + Math.log10(TH.dist) * 2.2), 6, 14) + wingLv('lucky') * 2;
  let trail = rnd(-6, 6);
  for (let i = 0; i < count; i++) {
    const k = .14 + (i + rnd(.15, .85)) / count * .76;
    const kind = skyKind();
    // 좋은 물건은 구불구불한 길을 따라, 방해물은 아무 데나 놓여요
    trail = clamp(trail + rnd(-5.5, 5.5), -11, 11);
    skyPlace(kind, k, SKY_MAP[kind].bad ? rnd(-12, 12) : trail);
  }
  SKY.items.sort((a, b) => a.k - b.k);
  skyPad.style.display = 'flex';
  // 낮은 화면에서는 빠른 버튼 줄과 겹치지 않게 비행 동안 숨겨요
  sideBox.style.visibility = 'hidden';
  skyPadText();
  S.wild.flights++;
  if (S.wild.flights <= 3) toast('🪽 ◀ ▶ (또는 A·D)로 날아가는 먹이를 조종해요!', 2600);
  return true;
}
function skyPush(rate) {
  SKY.target = clamp(SKY.target + SKY.base * rate, 6, LANE_END - 15);
}
function skyDash() {
  if (!SKY.on || SKY.dash <= 0 || TH.st !== 'flight') return false;
  SKY.dash--;
  SKY.dashT = .6;
  skyPush(.03);
  slide(500, 1400, .35, 'sawtooth', .05);
  skyPadText();
  return true;
}
function skyTouch(it, p) {
  const o = SKY_MAP[it.kind];
  if (o.bad) {
    if (SKY.shield > 0) {
      SKY.shield--;
      floatAt('🫧 막았다!', p.x, p.y + 2, p.z, '#bae6fd', 22);
      sfx(620, .12, 'triangle');
      skyPadText();
      return 'blocked';
    }
    SKY.hits++;
    SKY.combo = 0;
    if (it.kind === 'crow') S.wild.feather = Math.max(0, S.wild.feather - 3);
    skyPush(o.push);
    cam.shake = .25;
    sfx(140, .25, 'sawtooth', .06);
    floatAt(o.em + ' ' + o.n + '!', p.x, p.y + 2, p.z, '#fca5a5', 22);
    return 'hit';
  }
  SKY.got[it.kind] = (SKY.got[it.kind] | 0) + 1;
  let text = o.n;
  if (it.kind === 'feather') {
    const n = 1 + (TH.perfect ? 1 : 0);
    S.wild.feather += n;
    S.wild.feathers += n;
    wildCount('feather', n);
    text = '🪶 +' + n;
  } else if (it.kind === 'coin') text = '🪙 ' + money(advPay(advCash(8, 20 * (1 + areaAt(SKY.base)))));
  else if (it.kind === 'ring') {
    SKY.combo++;
    S.wild.combo = Math.max(S.wild.combo, SKY.combo);
    wildCount('ring', 1);
    const n = Math.min(6, SKY.combo);
    S.wild.feather += n;
    S.wild.feathers += n;
    text = '⭕ ' + SKY.combo + '연속 · 🪶 +' + n;
  } else if (it.kind === 'star') { starAdd(6); text = '🌟 별!'; }
  else if (it.kind === 'parcel') {
    const w = pick(WILDING);
    bagAdd(w.id, 2);
    text = w.em + ' +2';
  }
  if (o.push) { skyPush(o.push); text = o.em + ' 거리 +' + +(o.push * 100).toFixed(1) + '%'; }
  floatAt(text, p.x, p.y + 2, p.z, '#fef08a', 20);
  sfx(880 + SKY.combo * 70, .09, 'triangle', .06);
  return 'got';
}
// 비행 중 매 프레임: 조종 · 부딪힘 · 거리 변화
function skyFlight(dt, p, k, prevK) {
  if (!SKY.on) return;
  const key = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  const dir = clamp(SKY.dir + key, -1, 1);
  const speed = 12 + wingLv('steer') * 2.5;
  SKY.vx = lerp(SKY.vx, dir * speed, Math.min(1, dt * 9));
  p.x = clamp(p.x + SKY.vx * dt + (dir ? WX.wind * .04 * dt : 0), -SKY_SIDE, SKY_SIDE);
  SKY.dashT = Math.max(0, SKY.dashT - dt);
  TH.dist += (SKY.target - TH.dist) * Math.min(1, dt * 3);
  const mag = wingLv('magnet') * .6;
  for (const it of SKY.items) {
    if (it.done) continue;
    const bad = SKY_MAP[it.kind].bad, reach = SKY_MAP[it.kind].r + (bad ? -.4 : SKY_MAP[it.kind].push ? 0 : mag);
    // 먹이 바로 앞에서 다가오도록 보여 줘요 (높은 포물선에서도 미리 보고 피할 수 있게)
    const gap = Math.max(0, it.k - k);
    it.sp.visible = gap < .42;
    it.sp.position.set(it.x, p.y + gap * 26 + Math.sin(gt * 4 + it.k * 30) * .3, p.z - gap * 105);
    if (k < it.k || prevK >= it.k) continue;
    it.done = true;
    if (Math.abs(p.x - it.x) <= reach) {
      skyTouch(it, p);
      it.sp.visible = false;
    }
  }
}
function skyLand(p) {
  if (!SKY.on) return;
  TH.dist = SKY.target;
  p.z = STAGE.z - 1 - TH.dist;
  const feathers = SKY.got.feather | 0, rings = SKY.got.ring | 0;
  const goods = Object.values(SKY.got).reduce((s, n) => s + n, 0);
  if (!SKY.hits && goods >= 3) {
    wildCount('clean', 1);
    S.wild.feather += 3;
    S.wild.feathers += 3;
    feed('✨ 무사고 비행! 🪶 +3', '#bae6fd');
  }
  if (goods) feed('🪽 하늘에서 ' + goods + '개 · 깃털 ' + feathers + ' · 고리 ' + rings, '#fef9c3');
  skyClear();
  wildAchCheck();
}
const skyPad = (() => {
  const d = document.createElement('div');
  d.style.cssText = 'position:absolute;left:10px;right:140px;bottom:calc(48px + env(safe-area-inset-bottom));z-index:11;display:none;gap:10px;align-items:flex-end;justify-content:center;touch-action:none';
  const make = (key, text, bg) => {
    const b = document.createElement('button');
    b.style.cssText = 'width:min(84px,22vw);height:74px;border-radius:20px;border:3px solid #fff;font-size:26px;font-weight:900;color:#fff;touch-action:none;cursor:pointer;background:' + bg;
    b.textContent = text;
    d.appendChild(b);
    SKY.btn[key] = b;
    return b;
  };
  const hold = (b, dir) => {
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      SKY.dir = dir;
      SKY.lastDir = e.pointerId;
      try { b.setPointerCapture(e.pointerId); } catch (x) { /* 무시 */ }
    });
    const up = e => { if (e.pointerId === SKY.lastDir) SKY.dir = 0; };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
  };
  hold(make('l', '◀', '#2563ebcc'), -1);
  make('dash', '🚀', '#ea580ccc').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); skyDash(); });
  hold(make('r', '▶', '#2563ebcc'), 1);
  document.body.appendChild(d);
  return d;
})();
function skyPadText() {
  const b = SKY.btn.dash;
  b.style.display = wingLv('dash') ? 'block' : 'none';
  b.textContent = '🚀' + SKY.dash + (SKY.shield ? ' 🫧' + SKY.shield : '');
  b.style.fontSize = '16px';
  b.style.whiteSpace = 'nowrap';
  b.style.opacity = SKY.dash ? 1 : .5;
}
addEventListener('keydown', e => {
  if (!e.repeat && (e.code === 'KeyW' || e.code === 'ArrowUp') && SKY.on) skyDash();
});
function skyHtml() {
  const W = S.wild;
  let h = `<div class="stats"><span>🪶 깃털 ${fmtInt(W.feather)}</span><span>⭕ 최고 ${W.combo}연속</span><span>🪽 비행 ${fmtInt(W.flights)}번</span></div>`;
  h += advRow('🕹️', '하늘 조종 ' + (W.steerOn ? '켜짐' : '꺼짐'), '던진 뒤 ◀ ▶ / A·D 로 조종, 🚀 / W 로 부스트<br>정확한 거리만 노리고 싶으면 꺼도 돼요', advBtn('steerToggle', '', W.steerOn ? '끄기' : '켜기', true, 'eq'));
  h += '<h3>🛠️ 날개 강화</h3>' + upgradeRows(WINGS, 'wing', 'feather', 'wing', '🪶');
  h += '<h3>☁️ 하늘에서 만나는 것</h3>' + SKYOBJ.map(o => advRow(o.em, o.n, o.d, '', o.bad ? 'border:1px solid #f87171' : '')).join('');
  return h;
}

/* =====================================================================
   69. 🥊 동물 배틀 (동물 3마리로 겨루는 차례제 대결 · 지역 챔피언과 투기장)
   ===================================================================== */
const BT = { on: false, mine: [], foe: [], me: 0, op: 0, log: [], turn: 0, mode: '', stage: 0, over: null, bag: false };
const EN_MAX = 8;
const bodyOf = def => (BODIES[def.t] ? def.t : 'quad');
function fighter(an, ally) {
  const def = animalDef(an), t = bodyOf(def), b = BODIES[t];
  const lv = Math.min(30, an.lv || 1), tier = 1 + an.a * .035;
  const hp = Math.round((70 + an.r * 20 + an.sz * 14 + lv * 3 + an.mu * 9) * b.hp * tier * (ally ? 1 + trainLv('hp') * .05 : 1));
  const atk = (11 + an.r * 3 + an.sz * 2 + lv * .55 + an.mu * 1.8) * b.atk * tier * (ally ? 1 + trainLv('atk') * .04 : 1);
  return {
    id: an.id, em: def.em, n: (an.name || def.n), t, ally, hp, max: hp, atk, spd: b.spd + lv * .1 + an.r * .2,
    en: 2 + (ally ? trainLv('spark') : 0), mod: 0, poison: 0, stun: false, guard: 0, dodge: false
  };
}
const battlePool = () => S.animals.concat(S.store);
const battlePower = an => { const f = fighter(an, true); return f.max / 5 + f.atk; };
function battleTeam() {
  const pool = battlePool();
  const team = S.wild.team.map(id => pool.find(a => a.id === id)).filter(Boolean);
  const rest = pool.filter(a => !team.includes(a)).sort((a, b) => battlePower(b) - battlePower(a));
  while (team.length < 3 && rest.length) team.push(rest.shift());
  return team;
}
function teamPick(id) {
  const cur = battleTeam().map(a => a.id);
  if (cur.includes(id)) S.wild.team = cur.filter(x => x !== id).concat(id);
  else S.wild.team = [id].concat(cur).slice(0, 3);
  saveNow();
}
function foeTeam(a, c, extra) {
  const out = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    const area = clamp(a - (i === 0 && a > 0 ? 1 : 0), 0, NA - 1);
    const r = clamp(c.rank - (i === 2 ? 0 : 1) + (i === 1 && extra > 4 ? 1 : 0), 1, 8);
    let ar = area;
    if (used.has(ar + '_' + r)) ar = clamp(ar - 1, 0, NA - 1);
    used.add(ar + '_' + r);
    out.push(fighter({ id: 'foe' + i, a: ar, r, sz: i === 2 ? c.size : Math.max(1, c.size - 1), mu: 0, lv: c.lv + extra }, false));
  }
  return out;
}
function arenaChamp(wave) {
  const a = Math.min(NA - 1, Math.max(0, S.wild.badges - 2) + Math.floor(wave / 3));
  const base = CHAMPS[a];
  return { a, c: { n: '투기장 ' + (wave + 1) + '번 도전자', em: '🥷', rank: base.rank, size: base.size, lv: Math.max(1, base.lv - 3), ai: Math.min(.95, base.ai + wave * .02) }, extra: Math.floor(wave * 1.3) };
}
function battleStart(mode, stage) {
  if (BT.on) return false;
  const team = battleTeam();
  if (team.length < 3) { toast('🥊 동물이 3마리 있어야 배틀할 수 있어요'); return false; }
  let foe, who;
  if (mode === 'champ') {
    if (stage > S.wild.badges || stage > S.bestArea || !CHAMPS[stage]) return false;
    who = CHAMPS[stage];
    foe = foeTeam(stage, who, 0);
  } else {
    const ar = arenaChamp(S.wild.arena);
    who = ar.c;
    foe = foeTeam(ar.a, who, ar.extra);
  }
  Object.assign(BT, { on: true, mine: team.map(a => fighter(a, true)), foe, me: 0, op: 0, turn: 1, mode, stage, who, over: null, bag: false, log: [who.em + ' ' + who.n + '이(가) 승부를 걸어왔어요!'] });
  sfx(330, .15, 'square', .05);
  return true;
}
function btLog(t) {
  BT.log.push(t);
  if (BT.log.length > 7) BT.log.shift();
}
const typeMul = (a, d) => (BODIES[a.t].strong.includes(d.t) ? 1.5 : BODIES[d.t].strong.includes(a.t) ? .7 : 1);
const movesOf = f => [BASIC_MOVE].concat(MOVES[f.t]);
function hurt(f, n) {
  f.hp = Math.max(0, Math.round(f.hp - n)); if (window.FL_HIT) FL_HIT();
  if (!f.hp) btLog('💀 ' + f.n + ' 기절!');
}
function useMove(att, def, mv) {
  if (att.hp <= 0 || def.hp <= 0) return;
  if (att.stun) { att.stun = false; btLog('💫 ' + att.n + '은(는) 어질어질해서 쉬어요'); return; }
  att.en = clamp(att.en - mv.cost, 0, EN_MAX);
  btLog(mv.em + ' ' + (att.ally ? '' : '상대 ') + att.n + ': ' + mv.n);
  if (mv.heal) att.hp = Math.min(att.max, Math.round(att.hp + att.max * mv.heal));
  if (mv.guard) att.guard = mv.guard;
  if (mv.dodge) att.dodge = true;
  if (mv.atkUp) att.mod = Math.min(.9, att.mod + mv.atkUp);
  if (!mv.pow) return;
  if (def.dodge) { def.dodge = false; btLog('💨 ' + def.n + ' 회피!'); return; }
  const tm = typeMul(att, def);
  const crit = Math.random() < .05 + (att.ally ? trainLv('crit') * .04 : 0);
  let total = 0;
  for (let i = 0; i < (mv.hits || 1); i++) {
    let dmg = att.atk * mv.pow * (1 + att.mod) * tm * rnd(.88, 1.12) * (crit ? 1.6 : 1);
    if (def.guard && !mv.pierce) dmg *= 1 - def.guard;
    total += Math.max(1, dmg);
  }
  hurt(def, total);
  btLog(`→ ${Math.round(total)} 피해${tm > 1 ? ' · 효과 굉장!' : tm < 1 ? ' · 효과 별로' : ''}${crit ? ' · 급소!' : ''}`);
  if (att.ally && tm > 1) wildCount('super', 1);
  if (mv.drain) att.hp = Math.min(att.max, Math.round(att.hp + total * mv.drain));
  if (def.hp <= 0) return;
  if (mv.poison) def.poison = mv.poison;
  if (mv.atkDown) def.mod = Math.max(-.6, def.mod - mv.atkDown);
  if (mv.stun && Math.random() < mv.stun) { def.stun = true; btLog('💫 ' + def.n + ' 기절 직전! 다음 차례를 쉬어요'); }
}
// 상대의 선택: 똑똑할수록 가장 좋은 기술을 골라요
function aiMove(f, target) {
  const list = movesOf(f).filter(m => m.cost <= f.en);
  if (Math.random() > BT.who.ai) return pick(list);
  let best = list[0], score = -1;
  for (const m of list) {
    let s = m.pow * (m.hits || 1) * typeMul(f, target);
    if (m.heal) s += f.hp < f.max * .45 ? 3 : 0;
    if (m.guard) s += target.en >= 3 && !f.guard ? 1.4 : .3;
    if (m.atkUp) s += f.mod < .3 && f.hp > f.max * .6 ? 1.8 : 0;
    if (m.poison) s += target.poison ? 0 : 1.2;
    if (m.stun) s += target.stun ? 0 : m.stun;
    s += rnd(0, .25);
    if (s > score) { score = s; best = m; }
  }
  return best;
}
function nextAlive(list, from) {
  for (let k = 0; k < list.length; k++) {
    const i = (from + k) % list.length;
    if (list[i].hp > 0) return i;
  }
  return -1;
}
function endRound() {
  for (const f of [BT.mine[BT.me], BT.foe[BT.op]]) {
    if (f.hp <= 0) continue;
    if (f.poison > 0) { f.poison--; btLog('☠️ ' + f.n + ' 독 피해'); hurt(f, f.max * .07); }
    f.en = Math.min(EN_MAX, f.en + 1);
  }
  BT.turn++;
  const a = nextAlive(BT.mine, BT.me), b = nextAlive(BT.foe, BT.op);
  if (b < 0) return battleEnd(true);
  if (a < 0) return battleEnd(false);
  if (b !== BT.op) btLog('🔁 상대는 ' + BT.foe[b].n + '을(를) 내보냈어요');
  BT.me = a;
  BT.op = b;
  if (BT.turn > 60) battleEnd(false);
}
// action: 기술 번호, 교체(swap) 또는 간식(snack)
function battleAct(action, arg) {
  if (!BT.on || BT.over) return false;
  const me = BT.mine[BT.me], op = BT.foe[BT.op];
  const opMove = aiMove(op, me);
  me.guard = 0;
  op.guard = 0;
  if (action === 'move') {
    const mv = movesOf(me)[arg];
    if (!mv || mv.cost > me.en) return false;
    const meFirst = mv.first && !opMove.first ? true : opMove.first && !mv.first ? false : me.spd >= op.spd;
    // 방어 기술은 늦게 움직여도 먼저 자세를 잡아요
    if (!meFirst && mv.guard) me.guard = mv.guard;
    if (meFirst && opMove.guard) op.guard = opMove.guard;
    if (meFirst) { useMove(me, op, mv); useMove(op, me, opMove); }
    else { useMove(op, me, opMove); useMove(me, op, mv); }
  } else if (action === 'swap') {
    if (!BT.mine[arg] || arg === BT.me || BT.mine[arg].hp <= 0) return false;
    me.mod = 0;
    BT.me = arg;
    btLog('🔁 ' + BT.mine[arg].n + ', 나가!');
    useMove(op, BT.mine[arg], opMove);
  } else if (action === 'snack') {
    if (!useSnack(arg)) return false;
    useMove(op, me, opMove);
  } else return false;
  BT.bag = false;
  sfx(260 + Math.random() * 120, .08, 'square', .04);
  endRound();
  return true;
}
function useSnack(id) {
  if ((S.wild.snack[id] | 0) <= 0) return false;
  const me = BT.mine[BT.me], op = BT.foe[BT.op];
  if (id === 'bandage') {
    if (me.hp >= me.max) return false;
    me.hp = Math.min(me.max, Math.round(me.hp + me.max * .45));
    me.poison = 0;
  } else if (id === 'drink') me.en = Math.min(EN_MAX, me.en + 4);
  else if (id === 'bomb') hurt(op, op.max * .25);
  else if (id === 'revive') {
    const down = BT.mine.find(f => f.hp <= 0);
    if (!down) return false;
    Object.assign(down, { hp: Math.round(down.max / 2), poison: 0, stun: false, mod: 0 });
  } else return false;
  S.wild.snack[id]--;
  const s = SNACKS.find(x => x.id === id);
  btLog(s.em + ' ' + s.n + ' 사용!');
  return true;
}
function battleEnd(win) {
  if (BT.over) return;
  const W = S.wild;
  const out = [];
  if (win) {
    W.duels++;
    wildCount('duel', 1);
    if (BT.mode === 'champ') {
      const first = BT.stage === W.badges;
      const bp = first ? 6 + BT.stage * 2 : 2 + Math.floor(BT.stage / 3);
      const cash = advPay(advCash(first ? 240 : 40, (first ? 400 : 80) * (1 + BT.stage * BT.stage)));
      W.bp += bp;
      out.push('💵 ' + money(cash), '🎗️ ' + bp);
      if (first) {
        W.badges++;
        starAdd(15 + BT.stage * 3);
        out.push('🏅 ' + AREAS[BT.stage].n + ' 배지! 수입 +1.2% · 던지기 +0.4%');
        advLog('🥊 ' + BT.who.n + '에게 승리');
        award(3);
      }
    } else {
      W.arena++;
      W.arenaBest = Math.max(W.arenaBest, W.arena);
      const bp = 2 + Math.floor(W.arena / 2);
      W.bp += bp;
      out.push('🔥 ' + W.arena + '연승', '🎗️ ' + bp, '💵 ' + money(advPay(advCash(30 + W.arena * 8, 100 * W.arena))));
      if (W.arena % 5 === 0) out.push(grantRelic());
    }
    bigJingle();
  } else {
    if (BT.mode === 'arena') { out.push('연승 ' + W.arena + '에서 멈췄어요'); W.arena = 0; }
    else out.push('상성을 보고 팀을 바꿔 보세요');
    W.bp += 1;
    out.push('🎗️ 1 (참가상)');
    slide(400, 150, .5, 'sawtooth', .05);
  }
  BT.over = { win, text: out.join(' · ') };
  wildAchCheck();
  saveNow();
}
function battleClose(forfeit) {
  if (forfeit && !BT.over) battleEnd(false);
  BT.on = false;
  BT.over = null;
}
const snackPrice = s => Math.round(advCash(s.cost, s.min));
function buySnack(id) {
  const s = SNACKS.find(x => x.id === id);
  if (!s || (S.wild.snack[id] | 0) >= 9 || !spend(snackPrice(s))) return false;
  S.wild.snack[id] = (S.wild.snack[id] | 0) + 1;
  saveNow();
  return true;
}
function fighterCard(f, label2) {
  const state = (f.poison ? '☠️' : '') + (f.stun ? '💫' : '') + (f.guard ? '🛡️' : '') + (f.mod > 0 ? '⬆️' : f.mod < 0 ? '⬇️' : '');
  const pct = f.hp / f.max * 100;
  return `<div class="row"><div class="em">${f.em}</div><div class="tx"><b>${label2} ${esc(f.n)} ${state}</b><small>${BODIES[f.t].em} ${BODIES[f.t].n} · ❤️ ${f.hp}/${f.max} · ⚡ ${f.en}/${EN_MAX}</small>
    <div class="xp"><i style="width:${pct}%;background:${pct > 50 ? '#22c55e' : pct > 20 ? '#facc15' : '#ef4444'}"></i></div></div></div>`;
}
function fightHtml() {
  const me = BT.mine[BT.me], op = BT.foe[BT.op];
  const dots = list => list.map(f => (f.hp > 0 ? '🟢' : '⚫')).join('');
  let h = `<h3>${BT.who.em} ${BT.who.n} ${dots(BT.foe)}</h3>` + fighterCard(op, '상대');
  h += `<div style="background:#0006;border-radius:10px;padding:7px 10px;font-size:12px;line-height:1.55;min-height:96px">${BT.log.slice(-5).map(esc).join('<br>')}</div>`;
  h += fighterCard(me, '나의') + `<div class="stats"><span>${BT.turn}번째 차례</span><span>우리 팀 ${dots(BT.mine)}</span></div>`;
  if (BT.over) return h + advRow(BT.over.win ? '🏆' : '😵', BT.over.win ? '승리!' : '패배…', BT.over.text, '', 'border:2px solid #facc15') + '<button class="btn g" data-act="btClose" data-arg="">돌아가기</button>';
  h += '<div style="display:flex;gap:5px">' + movesOf(me).map((m, i) => `<button class="btn ${m.cost <= me.en ? 'y' : ''}" data-act="btMove" data-arg="${i}" style="flex:1;padding:12px 4px;font-size:13px">${m.em} ${m.n}<br><small>${m.cost < 0 ? '⚡+1' : '⚡' + m.cost}${m.pow ? typeMul(me, op) > 1 ? ' · ▲' : typeMul(me, op) < 1 ? ' · ▼' : '' : ' · 보조'}</small></button>`).join('') + '</div>';
  BT.mine.forEach((f, i) => {
    if (i !== BT.me) h += advRow(f.em, esc(f.n), '❤️ ' + f.hp + '/' + f.max + (f.hp > 0 && typeMul(f, op) > 1 ? ' · ▲ 상성 유리' : ''), advBtn('btSwap', i, '교체', f.hp > 0, 'eq'));
  });
  if (BT.bag) h += SNACKS.map(s => advRow(s.em, s.n + ' ×' + (S.wild.snack[s.id] | 0), s.d, advBtn('btSnack', s.id, '쓰기', (S.wild.snack[s.id] | 0) > 0))).join('');
  return h + `<div style="display:flex;gap:6px"><button class="btn p" data-act="btBag" data-arg="">🎒 간식 ${BT.bag ? '닫기' : '쓰기'}</button><button class="btn r" data-act="btQuit" data-arg="">🏳️ 항복</button></div>`;
}
function battleHtml() {
  if (BT.on) return fightHtml();
  const W = S.wild;
  let h = `<div class="stats"><span>🎗️ 배틀 점수 ${fmtInt(W.bp)}</span><span>🏅 배지 ${W.badges}/${CHAMPS.length}</span><span>🔥 투기장 최고 ${W.arenaBest}</span></div>`;
  const team = battleTeam(), ids = team.map(a => a.id);
  const pool = battlePool().slice().sort((a, b) => battlePower(b) - battlePower(a)).slice(0, 12);
  if (team.length < 3) return h + '<p style="text-align:center">동물을 3마리 이상 잡으면 배틀할 수 있어요</p>';
  h += '<h3>👥 출전 팀 (눌러서 넣기 · 첫 번째가 선봉)</h3><div class="agrid">';
  team.concat(pool.filter(a => !ids.includes(a.id))).forEach(a => {
    const f = fighter(a, true), n = ids.indexOf(a.id);
    h += `<div class="ac" data-act="btTeam" data-arg="${a.id}" style="${n >= 0 ? 'border-color:#facc15' : ''}">${n >= 0 ? `<span class="tag">${n + 1}</span>` : ''}<div class="e">${f.em}</div><b>${esc(f.n)}</b>${BODIES[f.t].em} ❤️${f.max} ⚔️${Math.round(f.atk)}</div>`;
  });
  h += '</div><h3>🔥 끝없는 투기장</h3>' + advRow('🥷', (W.arena + 1) + '번째 도전', '이길수록 강해지고, 지면 처음부터 · 5연승마다 유물', advBtn('btArena', '', '도전', true, 'red'));
  h += '<h3>🏟️ 지역 챔피언</h3>';
  const last2 = Math.min(CHAMPS.length - 1, W.badges);
  for (let i = last2; i >= 0; i--) {
    const c = CHAMPS[i], open = i <= S.bestArea;
    const bodies = [...new Set(foeTeam(i, c, 0).map(f => BODIES[f.t].em))].join('');
    h += advRow(open ? c.em : '🔒', AREAS[i].em + ' ' + c.n + (i < W.badges ? ' 🏅' : ''), open ? '상대 ' + bodies + ' · ' + c.rank + '순위급' : AREAS[i].n + '까지 던지면 열려요', open ? advBtn('btChamp', i, i < W.badges ? '다시' : '도전!', true) : '');
  }
  h += '<h3>🏋️ 팀 훈련</h3>' + upgradeRows(TRAINS, 'train', 'bp', 'btTrain', '🎗️');
  h += '<h3>🧃 배틀 간식 (최대 9개)</h3>' + SNACKS.map(s => advRow(s.em, s.n + ' ×' + (W.snack[s.id] | 0), s.d, advBtn('btBuy', s.id, money(snackPrice(s)), S.money >= snackPrice(s) && (W.snack[s.id] | 0) < 9))).join('');
  h += '<h3>🔺 상성표 (1.5배)</h3>' + Object.values(BODIES).map(b => `<div class="row"><div class="tx"><small>${b.em} ${b.n} → ${b.strong.map(t => BODIES[t].em + ' ' + BODIES[t].n).join(', ')}</small></div></div>`).join('');
  return h;
}

/* =====================================================================
   70. 🦝 기지 습격 (가끔 도둑이 울타리를 넘어와요 · 탭하거나 다가가서 쫓아내요)
   - 동물은 절대 잃지 않고, 놓치면 돈만 조금 가져가요
   - 창을 열었거나 던지는 중에는 도둑도 기다려 줘요
   ===================================================================== */
const RAID = { on: false, list: [], t: rnd(200, 320), warn: 0, wave: 0, escaped: 0, caught: 0, stolen: 0, boss: false, drill: false, dog: null, dogCd: 0, hitCd: 0 };
const RAID_REACH = 5.5;
const raiderDef = r => RAIDERS.find(x => x.id === r);
function raidPlan() {
  const pool = RAIDERS.filter(r => !r.boss && r.from <= S.bestArea);
  const n = clamp(2 + Math.floor(S.bestArea / 3), 2, 6);
  const out = [];
  for (let i = 0; i < n; i++) out.push(pick(pool).id);
  const boss = S.bestArea >= 2 && (S.wild.raids + 1) % 4 === 0;
  if (boss) out.push('bandit');
  return { ids: out, boss };
}
function spawnRaider(id, delay) {
  const d = raiderDef(id);
  const side = Math.random() < .5;
  const x = side ? 56 : rnd(10, 52), z = side ? rnd(8, 84) : 90;
  const open = S.animals.length ? Math.min(S.animals.length, 50) : 6;
  const pad = padPos(ri(0, open - 1));
  const m = buildAnimal(d, { size: 1, mu: 0, scale: d.s * .8 });
  m.position.set(x, 0, z);
  m.visible = false;
  scene.add(m);
  const tag = label(d.em + ' ' + '❤️'.repeat(Math.min(5, d.hp)), '#fecaca', 3.4, 'rgba(127,29,29,.85)');
  tag.position.set(x, 4.2 * Math.max(1, d.s * .8), z);
  tag.visible = false;
  scene.add(tag);
  const r = { id: uid(), kind: id, def: d, m, tag, x, z, ex: x, ez: z, tx: pad.x, tz: pad.z, hp: d.hp, st: 'wait', wait: delay, stun: 0, ph: rnd(0, 6), loot: 0, shown: Math.min(5, d.hp), trapped: false, face: 0 };
  RAID.list.push(r);
  return r;
}
function raiderTag(r) {
  const hearts = Math.ceil(r.hp / r.def.hp * Math.min(5, r.def.hp));
  if (hearts === r.shown) return;
  r.shown = hearts;
  const pos = r.tag.position.clone();
  disposeSprite(r.tag);
  r.tag = label((r.loot ? '💰' : r.def.em) + ' ' + '❤️'.repeat(Math.max(1, hearts)), '#fecaca', 3.4, 'rgba(127,29,29,.85)');
  r.tag.position.copy(pos);
  scene.add(r.tag);
}
function removeRaider(r) {
  scene.remove(r.m);
  disposeSprite(r.tag);
  const i = RAID.list.indexOf(r);
  if (i >= 0) RAID.list.splice(i, 1);
}
function raidStart(drill) {
  if (RAID.on) return false;
  const plan = raidPlan();
  Object.assign(RAID, { on: true, escaped: 0, caught: 0, stolen: 0, boss: plan.boss, drill: !!drill, warn: 4 });
  plan.ids.forEach((id, i) => spawnRaider(id, 4 + i * 2.2));
  banner(plan.boss ? '🐻 대장곰이 쳐들어와요!' : '🚨 기지에 도둑이 와요!', '#fca5a5', 2600);
  feed('👊 도둑을 탭해서 쫓아내세요', '#fecaca');
  [660, 440, 660, 440].forEach((f, i) => setTimeout(() => sfx(f, .14, 'square', .05), i * 160));
  return true;
}
const raidLoss = r => Math.min(S.money * .08, incomePerSec() * r.def.steal * (1 - defLv('safe') * .15));
function raiderHit(r, dmg, by) {
  if (!RAID.list.includes(r) || r.st === 'wait') return false;
  if (by === 'player' && r.def.dodge && r.stun <= 0 && Math.random() < r.def.dodge) {
    r.x += rnd(-3, 3);
    r.z += rnd(-3, 3);
    floatAt('💨 휙!', r.x, 4, r.z, '#e2e8f0', 20);
    return false;
  }
  r.hp -= dmg;
  r.stun = Math.max(r.stun, r.def.boss ? .25 : .6);
  burst(r.x, 1.8, r.z, 0xfde047, 5, 3);
  floatAt(by === 'dog' ? '🐕 왕!' : '👊 -' + dmg, r.x, 4, r.z, '#fde047', 20);
  sfx(by === 'dog' ? 520 : 200, .08, 'square', .06);
  if (r.hp > 0) { raiderTag(r); return true; }
  raiderCaught(r);
  return true;
}
function raiderCaught(r) {
  const W = S.wild;
  const cash = advPay(r.loot + advCash(r.def.steal * .35, r.def.hp * 40));
  RAID.stolen -= r.loot;
  RAID.caught++;
  W.bonks++;
  wildCount('bonk', 1);
  if (r.def.boss) {
    W.bosses++;
    starAdd(25);
    banner('🏆 대장곰을 쫓아냈어요!', '#fde047', 2400);
    toast(grantRelic(), 2600);
    bigJingle();
  } else starAdd(1);
  floatAt((r.loot ? '💰 되찾음! ' : '💵 ') + money(cash), r.x, 5, r.z, '#bbf7d0', 22);
  burst(r.x, 1.5, r.z, 0xfca5a5, 14, 5);
  removeRaider(r);
}
function raidFinish() {
  RAID.on = false;
  RAID.t = rnd(220, 380);
  S.wild.raids++;
  const perfect = !RAID.escaped;
  if (perfect) {
    S.wild.perfect++;
    wildCount('defend', 1);
    const med = RAID.boss ? 3 : 1;
    S.wild.medal += med;
    const cash = advPay(advCash(RAID.drill ? 30 : 90, 300));
    banner('🛡️ 완벽 방어!', '#86efac', 2200);
    toast('쫓아낸 도둑 ' + RAID.caught + ' · 💵 ' + money(cash) + ' · 🎖️ 메달 ' + med, 3200);
    jingle();
  } else toast('도둑 ' + RAID.escaped + '마리가 ' + money(Math.max(0, RAID.stolen)) + '을 가져갔어요. 방어 시설을 지어 보세요', 3600);
  wildAchCheck();
  saveNow();
}
function raidAbort() {
  RAID.list.slice().forEach(removeRaider);
  RAID.on = false;
}
function raiderWalk(r, tx, tz, sp, dt) {
  const dx = tx - r.x, dz = tz - r.z, d = Math.hypot(dx, dz);
  if (d < .5) return true;
  r.face = Math.atan2(dx, dz);
  const step = Math.min(d, sp * dt);
  r.x += dx / d * step;
  r.z += dz / d * step;
  r.ph += dt * 11;
  animWalk(r.m.userData, r.ph, 1);
  return false;
}
function raidStep(dt) {
  RAID.warn = Math.max(0, RAID.warn - dt);
  RAID.hitCd = Math.max(0, RAID.hitCd - dt);
  const slow = 1 - defLv('scare') * .07;
  for (let i = RAID.list.length - 1; i >= 0; i--) {
    const r = RAID.list[i];
    if (r.st === 'wait') {
      r.wait -= dt;
      if (r.wait <= 0) { r.st = 'in'; r.m.visible = r.tag.visible = true; burst(r.x, 1, r.z, 0x9ca3af, 8, 3); }
      continue;
    }
    if (r.stun > 0) r.stun -= dt;
    else if (r.st === 'in') {
      if (!r.trapped && Math.hypot(r.x - r.ex, r.z - r.ez) > 6) {
        r.trapped = true;
        if (!r.def.fly && Math.random() < defLv('trap') * .14) { r.stun = 3; floatAt('🍌 미끌!', r.x, 4, r.z, '#fde047', 22); }
      }
      if (raiderWalk(r, r.tx, r.tz, r.def.sp * slow, dt)) { r.st = 'grab'; r.wait = 3.5; }
    } else if (r.st === 'grab') {
      r.wait -= dt;
      animEat(r.m.userData, r.wait);
      if (r.wait <= 0) {
        r.loot = Math.floor(raidLoss(r));
        S.money -= r.loot;
        RAID.stolen += r.loot;
        r.st = 'out';
        r.shown = -1;
        raiderTag(r);
        floatAt('💰 -' + money(r.loot), r.x, 5, r.z, '#fca5a5', 22);
        sfx(180, .2, 'sawtooth', .05);
      }
    } else if (raiderWalk(r, r.ex, r.ez, r.def.sp * slow * .8, dt)) {
      RAID.escaped++;
      S.wild.lost++;
      removeRaider(r);
      continue;
    }
    const y = r.def.fly ? r.def.fly + Math.sin(r.ph) * .3 : 0;
    r.m.position.set(r.x, r.st === 'grab' && r.def.fly ? .4 : y, r.z);
    r.m.rotation.y = r.face + Math.PI;
    r.tag.position.set(r.x, y + 3.4 + r.def.s, r.z);
  }
  dogStep(dt);
  if (!RAID.list.length) raidFinish();
}
function dogStep(dt) {
  const lv = defLv('dog');
  if (!lv) return;
  if (!RAID.dog) {
    const m = buildAnimal({ n: '콩이', em: '🐕', t: 'quad', c: '#d97706', c2: '#fef3c7', s: .9 }, { size: 1, mu: 0, scale: .75 });
    scene.add(m);
    RAID.dog = { m, x: 12, z: 20, ph: 0, face: 0 };
  }
  const g = RAID.dog;
  RAID.dogCd -= dt;
  let best = null, bd = 1e9;
  for (const r of RAID.list) {
    if (r.st === 'wait') continue;
    const d = dist2(g.x, g.z, r.x, r.z) - (r.st === 'out' ? 8 : 0);
    if (d < bd) { bd = d; best = r; }
  }
  if (best) {
    const near = dist2(g.x, g.z, best.x, best.z) < 2.5;
    if (!near) raiderWalk(g, best.x, best.z, 6 + lv * 1.1, dt);
    else if (RAID.dogCd <= 0) { RAID.dogCd = 3.2 - lv * .4; raiderHit(best, 1, 'dog'); }
  }
  g.m.position.set(g.x, 0, g.z);
  g.m.rotation.y = g.face + Math.PI;
}
const gloveDmg = () => 1 + defLv('glove');
function raidStrike(r) {
  if (RAID.hitCd > 0) return false;
  RAID.hitCd = .28;
  return raiderHit(r, gloveDmg(), 'player');
}
const raidNear = () => RAID.list.find(r => r.st !== 'wait' && dist2(P.x, P.z, r.x, r.z) < RAID_REACH);
const rayHit = new THREE.Vector3();
// 화면에서 도둑 근처를 누르면 한 대 때려요
function raidTap(cx, cy) {
  if (!RAID.on || cam.mode !== 'hub' || anyPanel()) return false;
  let best = null, bd = 56;
  for (const r of RAID.list) {
    if (r.st === 'wait') continue;
    rayHit.set(r.x, r.m.position.y + 1.4, r.z).project(camera);
    if (rayHit.z > 1) continue;
    const d = Math.hypot((rayHit.x + 1) / 2 * innerWidth - cx, (1 - rayHit.y) / 2 * innerHeight - cy);
    if (d < bd) { bd = d; best = r; }
  }
  if (!best) return false;
  raidStrike(best);
  return true;
}
function raidGo() {
  const r = RAID.list.find(x => x.st === 'out') || RAID.list.find(x => x.st !== 'wait');
  if (!r || TH.st !== 'idle') return;
  if (P.onBar !== null) stopTrain();
  closeAll();
  P.x = clamp(r.x - 2.5, -54, 54);
  P.z = clamp(r.z + 2.5, -3, 88);
  burst(P.x, 1, P.z, 0xffffff, 10, 3);
}
function updateRaid(dt) {
  const free = TH.st === 'idle' && !anyPanel() && !CARN.on && P.onBar === null && cam.mode === 'hub';
  if (RAID.dog && !RAID.on) { scene.remove(RAID.dog.m); RAID.dog = null; }
  if (RAID.on) {
    const show = cam.mode === 'hub';
    for (const r of RAID.list) r.m.visible = r.tag.visible = show && r.st !== 'wait';
    if (TH.st === 'idle' && !anyPanel() && !CARN.on) raidStep(dt);
    return;
  }
  if (!S.wild.raidOn || S.animals.length < 3 || S.caught < 15 || !free || incomePerSec() <= 0) return;
  RAID.t -= dt;
  if (RAID.t <= 0) raidStart(false);
}
const defPrice = u => Math.round(Math.max(u.min * Math.pow(4, defLv(u.id)), incomePerSec() * u.cost * (1 + defLv(u.id))));
function buyDefense(id) {
  const u = DEFENSES.find(x => x.id === id);
  if (!u || defLv(id) >= u.max || !spend(defPrice(u))) return false;
  S.wild.def[id] = defLv(id) + 1;
  toast(u.em + ' ' + u.n + ' ' + defLv(id) + '단계! ' + u.d(defLv(id)), 2600);
  saveNow();
  return true;
}
function raidHtml() {
  const W = S.wild;
  let h = `<div class="stats"><span>👊 쫓아낸 도둑 ${fmtInt(W.bonks)}</span><span>🛡️ 완벽 방어 ${W.perfect}/${W.raids}</span><span>🐻 대장곰 ${W.bosses}</span></div>`;
  if (RAID.on) h += advRow('🚨', '습격 중! 남은 도둑 ' + RAID.list.length, '창을 닫고 동물 우리로 가세요', advBtn('raidGo', '', '달려가기', true, 'red'), 'border:2px solid #ef4444');
  else {
    h += advRow('📣', '방어 연습', S.animals.length ? '도둑을 지금 불러요 (진짜처럼 돈을 가져가요)' : '기지에 동물이 있어야 해요', advBtn('raidDrill', '', '시작', S.animals.length > 0));
    h += advRow('🔔', '습격 ' + (W.raidOn ? '켜짐' : '꺼짐'), '동물 3마리 이상 · 15번 잡은 뒤부터 몇 분마다 찾아와요', advBtn('raidToggle', '', W.raidOn ? '끄기' : '켜기', true, 'eq'));
  }
  h += '<h3>🏗️ 방어 시설</h3>';
  DEFENSES.forEach(u => {
    const lv = defLv(u.id), max = lv >= u.max;
    h += advRow(u.em, u.n + ' ' + lv + '/' + u.max, max ? u.d(lv) : '다음: ' + u.d(lv + 1), max ? advBtn('', '', '최고', false) : advBtn('defBuy', u.id, money(defPrice(u)), S.money >= defPrice(u)));
  });
  h += '<h3>🕵️ 도둑 수배서</h3>';
  RAIDERS.forEach(r => {
    const open = r.from <= S.bestArea;
    h += advRow(open ? r.em : '❓', open ? r.n : '아직 만나지 못함', open ? '체력 ' + r.hp + ' · 속도 ' + r.sp + (r.fly ? ' · 날아서 덫을 피해요' : '') + (r.dodge ? ' · 가끔 피해요' : '') + (r.boss ? ' · 네 번째 습격마다 등장, 유물 보유' : '') : AREAS[r.from].n + ' 이후 등장');
  });
  return h;
}

/* =====================================================================
   71. 🏵️ 원정 길드 (매일 의뢰 3건 · 메달 상점 · 계급 · 원정 업적)
   ===================================================================== */
// 날짜로 정해지는 의뢰: 같은 날에는 언제 열어도 같아요
function dailyJobs(day) {
  let seed = 0;
  for (const ch of day) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const pool = CONTRACTS.map((c, i) => i);
  const out = [];
  for (let n = 0; n < 3; n++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    out.push({ i: pool.splice((seed >>> 16) % pool.length, 1)[0], got: 0, done: 0 });
  }
  return out;
}
function ensureJobs() {
  if (S.wild.day === today() && S.wild.job.length === 3) return;
  S.wild.day = today();
  S.wild.job = dailyJobs(S.wild.day);
}
function wildCount(k, n) {
  ensureJobs();
  for (const j of S.wild.job) {
    const c = CONTRACTS[j.i];
    if (c.k !== k || j.got >= c.need) continue;
    j.got = Math.min(c.need, j.got + n);
    if (j.got >= c.need) {
      feed('🏵️ 길드 의뢰 완료: ' + c.n + ' · 모험 › 길드에서 보고해요', '#fde68a');
      sfx(1180, .14);
    }
  }
}
function claimJob(i) {
  const j = S.wild.job[i];
  if (!j || j.done) return false;
  const c = CONTRACTS[j.i];
  if (j.got < c.need) return false;
  j.done = 1;
  const before = guildTier();
  S.wild.jobs++;
  S.wild.medal += c.med;
  S.wild.merit += c.med;
  const cash = advPay(advCash(c.med * 45, c.med * 200));
  starAdd(c.med * 4);
  const bonus = S.wild.job.every(x => x.done);
  if (bonus) { S.wild.medal += 5; S.wild.merit += 5; }
  toast('🏵️ 🎖️ ' + c.med + ' · 💵 ' + money(cash) + (bonus ? '<br>🎉 오늘 의뢰 모두 완료! 메달 +5' : ''), 3000);
  coinSfx();
  if (guildTier() > before) {
    const r = GUILDRANK[guildTier()];
    banner(r.em + ' ' + r.n + ' 승급!', '#fde047', 2800);
    advLog(r.em + ' 길드 승급: ' + r.n);
  }
  wildAchCheck();
  saveNow();
  return true;
}
function medalBuy(id) {
  const it = MEDALSHOP.find(x => x.id === id);
  if (!it || !wildSpend('medal', it.price)) return false;
  let got = it.d;
  if (id === 'pantry') {
    const picks = WILDING.slice().sort(() => Math.random() - .5).slice(0, 3);
    picks.forEach(w => bagAdd(w.id, 3));
    got = picks.map(w => w.em + '×3').join(' ');
  } else if (id === 'stars') starAdd(40);
  else if (id === 'down') S.wild.feather += 20;
  else if (id === 'snacks') SNACKS.forEach(s => { S.wild.snack[s.id] = Math.min(9, (S.wild.snack[s.id] | 0) + 1); });
  else if (id === 'relic') got = grantRelic();
  else if (id === 'egg') S.eggs.lucky = (S.eggs.lucky | 0) + 1;
  toast(it.em + ' ' + it.n + ' · ' + got, 2600);
  saveNow();
  return true;
}
function wildVal(k) {
  const W = S.wild;
  return k === 'arena' ? W.arenaBest : W[k] | 0;
}
function wildAchCheck() {
  for (const a of WILDACH) {
    if (S.wild.ach[a.id] || wildVal(a.k) < a.v) continue;
    S.wild.ach[a.id] = 1;
    starAdd(a.stars);
    S.wild.medal += 2;
    advLog('🎗️ ' + a.n);
    feed('🎗️ 원정 업적: ' + a.n + ' (⭐' + a.stars + ' · 🎖️2)', '#fde047');
  }
}
function guildHtml() {
  ensureJobs();
  const W = S.wild, t = guildTier(), r = GUILDRANK[t], next = GUILDRANK[t + 1];
  let h = `<div class="stats"><span>🎖️ 메달 ${fmtInt(W.medal)}</span><span>📜 의뢰 ${fmtInt(W.jobs)}건</span></div>`;
  h += advRow(r.em, r.n + ' (공적 ' + W.merit + ')', (buffText(r.buff) || '아직 보너스가 없어요') + (next ? `<br>다음: ${next.n} (공적 ${next.v}) ${buffText(next.buff)}<div class="xp"><i style="width:${clamp((W.merit - r.v) / (next.v - r.v) * 100, 0, 100)}%"></i></div>` : ''));
  h += '<h3>📜 오늘의 의뢰 (모두 끝내면 메달 +5)</h3>';
  const where = { feather: 'sky', ring: 'sky', clean: 'sky', duel: 'battle', super: 'battle', bonk: 'raid', defend: 'raid' };
  W.job.forEach((j, i) => {
    const c = CONTRACTS[j.i];
    const btn = j.done ? advBtn('', '', '완료', false) : j.got >= c.need ? advBtn('job', i, '보고!', true) : advBtn('goto', where[c.k], '가기', true, 'eq');
    h += advRow(j.done ? '✅' : '📌', c.n + ' ' + j.got + '/' + c.need, '🎖️ ' + c.med, btn);
  });
  h += '<h3>🛍️ 메달 상점</h3>' + MEDALSHOP.map(m => advRow(m.em, m.n, m.d, advBtn('medal', m.id, '🎖️ ' + m.price, W.medal >= m.price))).join('');
  h += `<h3>🎗️ 원정 업적 (${WILDACH.filter(a => W.ach[a.id]).length}/${WILDACH.length})</h3>`;
  WILDACH.forEach(a => {
    const ok = !!W.ach[a.id];
    h += advRow(ok ? '✅' : '⬜', a.n, a.d + ' · ' + Math.min(a.v, wildVal(a.k)) + '/' + a.v + ' · ⭐' + a.stars, '', ok ? '' : 'opacity:.7');
  });
  return h;
}

/* =====================================================================
   72. 야생 원정 연결 (창 버튼 · HUD · 매 프레임)
   ===================================================================== */
const WILD_ACTS = {
  wing: id => buyLevel(WINGS, 'wing', 'feather', id),
  steerToggle: () => { S.wild.steerOn = S.wild.steerOn ? 0 : 1; saveNow(); },
  btTeam: teamPick,
  btChamp: i => battleStart('champ', +i),
  btArena: () => battleStart('arena', 0),
  btMove: i => battleAct('move', +i),
  btSwap: i => battleAct('swap', +i),
  btSnack: id => battleAct('snack', id),
  btBag: () => { BT.bag = !BT.bag; },
  btQuit: () => battleEnd(false),
  btClose: () => battleClose(false),
  btTrain: id => buyLevel(TRAINS, 'train', 'bp', id),
  btBuy: buySnack,
  raidDrill: () => { closeAll(); P.x = 12; P.z = 40; raidStart(true); },
  raidGo,
  raidToggle: () => { S.wild.raidOn = S.wild.raidOn ? 0 : 1; saveNow(); },
  defBuy: buyDefense,
  job: i => claimJob(+i),
  medal: medalBuy
};
function wildDot(k) {
  if (k === 'raid') return RAID.on;
  if (k === 'guild') return S.wild.job.some(j => !j.done && j.got >= CONTRACTS[j.i].need);
  if (k === 'battle') return BT.on && !BT.over;
  return false;
}
const raidHud = (() => {
  const d = document.createElement('div');
  d.className = 'chip';
  d.style.cssText = 'display:none;background:#991b1bd9;border-color:#fecaca;font-size:12px;cursor:pointer;pointer-events:auto';
  d.onclick = raidGo;
  $('hud').appendChild(d);
  return d;
})();
let wildT = 0;
function updateWildlife(dt) {
  updateRaid(dt);
  // 비행이 다른 이유로 끝나면 하늘 물건을 치워요
  if (SKY.on && TH.st !== 'flight') skyClear();
  wildT -= dt;
  if (wildT > 0) return;
  wildT = .4;
  ensureJobs();
  let text = '';
  if (RAID.on) {
    const out = RAID.list.filter(r => r.st === 'out').length;
    text = `🚨 도둑 ${RAID.list.length}${out ? ' · 💰도주 ' + out : ''} · 눌러서 달려가기`;
  }
  if (raidHud.textContent !== text) raidHud.textContent = text;
  raidHud.style.display = text ? 'block' : 'none';
}

/* =====================================================================
   73. 🏘️ 동물 마을 — 공통 (저장 · 보너스 · 창)
   - 새총 퍼즐, 화석 발굴, 동물원, 아기 둥지를 한 창에 모았어요
   - 보상은 게임 안의 돈·별·티켓·뼛가루뿐이에요 (루비는 주지 않아요)
   ===================================================================== */
const ZOO_HALL_COST = [0, 40, 150, 400, 900, 2000];
const ZOO_SLOT = 3;
function defTown() {
  return {
    sling: { stars: {}, gift: {}, shots: 0, fed: 0, ch: 0 },
    dig: { e: DIG_MAX_E, at: Date.now(), dust: 0, site: 0, board: null, parts: {}, boards: 0, found: 0, tool: 'brush' },
    zoo: { halls: [], fac: {}, tickets: 0, total: 0, at: Date.now(), till: 0, day: '', bought: {}, sel: 0 },
    nest: { eggs: [], rest: {}, hatched: 0, genes: {} },
    ach: {}
  };
}
// 저장에 없거나 모양이 이상한 값은 기본값으로 되돌려요
function mergeTown(d) {
  const T = D.TOWN, s = defTown();
  if (!d || typeof d !== 'object') return s;
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const num = (v, def, lo, hi) => (typeof v === 'number' && isFinite(v) ? clamp(v, lo, hi) : def);
  const sl = obj(d.sling), dg = obj(d.dig), zo = obj(d.zoo), ne = obj(d.nest);
  s.sling.stars = Object.assign({}, obj(sl.stars));
  for (const k in s.sling.stars) s.sling.stars[k] = num(s.sling.stars[k], 0, 0, 3) | 0;
  s.sling.gift = Object.assign({}, obj(sl.gift));
  s.sling.shots = num(sl.shots, 0, 0, 1e9);
  s.sling.fed = num(sl.fed, 0, 0, 1e9);
  s.sling.ch = num(sl.ch, 0, 0, T.CHAPTERS.length - 1) | 0;
  for (const k of ['dust', 'boards', 'found']) s.dig[k] = num(dg[k], 0, 0, 1e9) | 0;
  s.dig.e = num(dg.e, DIG_MAX_E, 0, 99) | 0;
  s.dig.at = num(dg.at, Date.now(), 0, Date.now());
  s.dig.site = num(dg.site, 0, 0, T.DIGSITES.length - 1) | 0;
  s.dig.tool = T.DIGTOOLS.some(x => x.id === dg.tool) ? dg.tool : 'brush';
  s.dig.parts = Object.assign({}, obj(dg.parts));
  s.dig.board = validBoard(dg.board) ? dg.board : null;
  s.zoo.halls = (Array.isArray(zo.halls) ? zo.halls : []).slice(0, ZOO_HALL_COST.length).filter(h => h && T.THEMES.some(t => t.id === h.th))
    .map(h => ({ th: h.th, ids: (Array.isArray(h.ids) ? h.ids : []).filter(x => typeof x === 'string').slice(0, ZOO_SLOT) }));
  s.zoo.fac = Object.assign({}, obj(zo.fac));
  for (const k of ['tickets', 'total', 'till']) s.zoo[k] = num(zo[k], 0, 0, 1e9);
  s.zoo.at = num(zo.at, Date.now(), 0, Date.now());
  s.zoo.day = typeof zo.day === 'string' ? zo.day : '';
  s.zoo.bought = Object.assign({}, obj(zo.bought));
  s.zoo.sel = num(zo.sel, 0, 0, ZOO_HALL_COST.length - 1) | 0;
  s.nest.eggs = (Array.isArray(ne.eggs) ? ne.eggs : []).filter(validEgg).slice(0, 3);
  s.nest.rest = Object.assign({}, obj(ne.rest));
  s.nest.hatched = num(ne.hatched, 0, 0, 1e9) | 0;
  s.nest.genes = Object.assign({}, obj(ne.genes));
  s.ach = Object.assign({}, obj(d.ach));
  return s;
}
function validBoard(b) {
  return !!(b && Array.isArray(b.cells) && b.cells.length === DIG_W * DIG_H && b.cells.every(c => c && isFinite(c.h)) &&
    Array.isArray(b.finds) && b.finds.every(f => f && Array.isArray(f.at) && D.TOWN.SKELETONS[f.s] && D.TOWN.SKELETONS[f.s].parts[f.p]));
}
function validEgg(e) {
  return !!(e && AREAS[e.a] && e.r1 >= 1 && e.r1 <= 8 && e.r2 >= 1 && e.r2 <= 8 && isFinite(e.start) && e.dur > 0 && Array.isArray(e.cares));
}
const slingStarTotal = () => Object.values(S.town.sling.stars).reduce((a, b) => a + b, 0);
const slingCleared = () => Object.values(S.town.sling.stars).filter(v => v > 0).length;
const slingPerk = id => { const p = D.TOWN.SLINGPERK.find(x => x.id === id); return !!p && slingStarTotal() >= p.need; };
const skelDone = i => D.TOWN.SKELETONS[i].parts.every((x, j) => S.town.dig.parts[i + '_' + j]);
const skelCount = () => D.TOWN.SKELETONS.filter((x, i) => skelDone(i)).length;
const partCount = () => Object.keys(S.town.dig.parts).length;
const zooRank = () => D.TOWN.ZOORANK.reduce((t, r, i) => (S.town.zoo.total >= r.need ? i : t), 0);
// 마을에서 얻는 영구 보너스 (advBonus 에서 함께 더해요)
function townBonus(k) {
  let v = D.TOWN.ZOORANK[zooRank()].buff[k] || 0;
  for (const p of D.TOWN.SLINGPERK) if (p.buff && p.buff[k] && slingPerk(p.id)) v += p.buff[k];
  D.TOWN.SKELETONS.forEach((sk, i) => { if (sk.buff[k] && skelDone(i)) v += sk.buff[k]; });
  return v;
}
const TOWN_TABS = [['sling', '🎯 새총 퍼즐'], ['dig', '⛏️ 화석 발굴'], ['zoo', '🎡 동물원'], ['nest', '🪺 아기 둥지'], ['tach', '🏅 마을 업적']];
let townTab = 'sling';
function townOpen(tab) {
  if (tab) townTab = tab;
  openPanel('Town');
}
function townDot(k) {
  const T = S.town;
  if (k === 'dig') return digEnergy() >= DIG_MAX_E;
  if (k === 'zoo') return T.zoo.till >= 20;
  if (k === 'nest') return T.nest.eggs.some(e => eggLeft(e) <= 0 || eggNeed(e) !== null);
  return false;
}
function renderTown() {
  if (townTab !== 'sling') slingStop();
  const body = $('townBody');
  let h = `<div class="tabs" style="flex-wrap:wrap;justify-content:center">${TOWN_TABS.map(([k, n]) => `<button data-tt="${k}" class="${townTab === k ? 'on' : ''}">${n}${townDot(k) ? ' 🔴' : ''}</button>`).join('')}</div>`;
  h += { sling: slingHtml, dig: digHtml, zoo: zooHtml, nest: nestHtml, tach: townAchHtml }[townTab]();
  body.innerHTML = h;
  body.querySelectorAll('[data-tt]').forEach(b => { b.onclick = () => { townTab = b.dataset.tt; renderTown(); }; });
  body.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => townAct(b.dataset.act, b.dataset.arg); });
  if (townTab === 'sling' && SL.on) slingBind();
}
function townAct(act, arg) {
  const fn = TOWN_ACTS[act];
  if (!fn) return;
  fn(arg);
  townAchCheck();
  if ($('ovTown').classList.contains('on')) renderTown();
}
function townVal(k) {
  const T = S.town;
  const map = {
    cleared: slingCleared, pstars: slingStarTotal, parts: partCount, skel: skelCount, boards: () => T.dig.boards,
    tickets: () => T.zoo.total, halls: () => T.zoo.halls.length, hatched: () => T.nest.hatched, genes: () => Object.keys(T.nest.genes).length
  };
  return map[k] ? map[k]() : 0;
}
function townAchCheck() {
  for (const a of D.TOWN.TOWNACH) {
    if (S.town.ach[a.id] || townVal(a.k) < a.v) continue;
    S.town.ach[a.id] = 1;
    starAdd(a.stars);
    advLog('🏘️ ' + a.n);
    feed('🏘️ 마을 업적: ' + a.n + ' (⭐' + a.stars + ')', '#fde047');
  }
}
function townAchHtml() {
  const got = D.TOWN.TOWNACH.filter(a => S.town.ach[a.id]).length;
  let h = `<div class="stats"><span>🏅 ${got}/${D.TOWN.TOWNACH.length}</span></div>`;
  h += D.TOWN.TOWNACH.map(a => {
    const done = !!S.town.ach[a.id], cur = Math.min(a.v, Math.floor(townVal(a.k)));
    return advRow(done ? '🏅' : '🔒', a.n, a.d + ' · ' + (done ? '달성!' : cur + '/' + a.v) + ' · ⭐' + a.stars, '', done ? 'border:2px solid #fde047' : '');
  }).join('');
  const buffs = {};
  for (const k of Object.keys(BUFFN).concat('sell')) { const v = townBonus(k); if (v) buffs[k] = v; }
  h += `<h3>✨ 마을에서 받는 보너스</h3><p style="font-size:13px">${Object.keys(buffs).length ? buffText(buffs) : '아직 없어요. 퍼즐 별, 화석 뼈대, 동물원 등급으로 얻어요.'}</p>`;
  return h;
}

/* =====================================================================
   74. 🎯 새총 퍼즐 (손가락으로 당겼다 놓아요)
   ===================================================================== */
const SLW = 480, SLH = 270, SL_FLOOR = 250;
const SL_X = 52, SL_Y = 196, SL_PULL = 70, SL_POWER = 7.4, SL_GRAV = 400, SL_DT = 1 / 120;
const SL = { on: false, ch: 0, st: 0, left: 0, used: 0, ball: null, fed: {}, broken: {}, drag: null, clock: 0, acc: 0, trail: [], msg: '', result: null, cv: null };
const slingStage = () => D.TOWN.CHAPTERS[SL.ch].stages[SL.st];
const slingKey = (c, i) => D.TOWN.CHAPTERS[c].id + i;
// 앞 장에서 별을 어느 정도 모아야 다음 장이 열려요
const chapterNeed = c => c * 10;
const chapterOpen = c => slingStarTotal() >= chapterNeed(c);
const stageOpen = (c, i) => chapterOpen(c) && (i === 0 || (S.town.sling.stars[slingKey(c, i - 1)] | 0) > 0);
// 당긴 거리(dx, dy)를 날아가는 속도로 바꿔요
function slingVel(dx, dy) {
  const len = Math.hypot(dx, dy), k = len > SL_PULL ? SL_PULL / len : 1;
  return { vx: dx * k * SL_POWER, vy: dy * k * SL_POWER };
}
function slingBall(vx, vy) {
  return { x: SL_X, y: SL_Y, vx, vy, t: 0, dead: false, port: 0 };
}
// 움직이는 벽의 지금 위치
function slingRect(o, clock) {
  if (o[0] !== 'v') return { x: o[1], y: o[2], w: o[3], h: o[4] };
  const k = (1 - Math.cos(clock / o[7] * Math.PI * 2)) / 2;
  return { x: o[1] + o[5] * k, y: o[2] + o[6] * k, w: o[3], h: o[4] };
}
const inRect = (x, y, r, pad) => x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad;
// 어느 면에 부딪혔는지 보고 속도를 뒤집어요
function slingBounce(b, r, px, py, keep) {
  const wasSide = px <= r.x - 5 || px >= r.x + r.w + 5;
  if (wasSide) b.vx = -b.vx * keep;
  else b.vy = -b.vy * keep;
  b.x = px;
  b.y = py;
}
// 한 칸(1/120초) 움직여요. 화면과 상관없는 계산이라 따로 시험할 수 있어요
function slingStep(b, stage, fed, broken, clock) {
  const ev = [];
  const px = b.x, py = b.y;
  let ax = 0, ay = SL_GRAV;
  for (const o of stage.o) if (o[0] === 'f' && inRect(b.x, b.y, slingRect(o, clock), 0)) { ax += o[5]; ay += o[6]; }
  b.vx += ax * SL_DT;
  b.vy += ay * SL_DT;
  b.x += b.vx * SL_DT;
  b.y += b.vy * SL_DT;
  b.t += SL_DT;
  if (b.port > 0) b.port -= SL_DT;
  for (let i = 0; i < stage.o.length; i++) {
    const o = stage.o[i];
    if (o[0] === 'f') continue;
    if (o[0] === 'p') {
      if (b.port > 0) continue;
      const a = Math.hypot(b.x - o[1], b.y - o[2]) < 17, z = Math.hypot(b.x - o[3], b.y - o[4]) < 17;
      if (!a && !z) continue;
      b.x = a ? o[3] : o[1];
      b.y = a ? o[4] : o[2];
      b.port = .5;
      ev.push(['port']);
      continue;
    }
    if (o[0] === 'k' && broken[i]) continue;
    const r = slingRect(o, clock);
    if (!inRect(b.x, b.y, r, 5)) continue;
    if (o[0] === 'm') { b.dead = true; ev.push(['mud']); }
    else if (o[0] === 'b') { slingBounce(b, r, px, py, .92); ev.push(['boing']); }
    else if (o[0] === 'k') { broken[i] = 1; b.vx *= .45; b.vy *= .45; ev.push(['crack']); }
    else { slingBounce(b, r, px, py, .35); ev.push(['hit']); }
  }
  stage.t.forEach((t, i) => {
    if (!fed[i] && Math.hypot(b.x - t[0], b.y - t[1]) < 17) { fed[i] = 1; ev.push(['feed', i]); }
  });
  if (b.y > SL_FLOOR - 5) {
    b.y = SL_FLOOR - 5;
    if (Math.abs(b.vy) < 70) b.dead = true;
    b.vy = -b.vy * .35;
    b.vx *= .7;
    ev.push(['floor']);
  }
  if (b.x < -20 || b.x > SLW + 20 || b.y < -160 || b.t > 7) b.dead = true;
  return ev;
}
function slingStart(c, i) {
  if (!D.TOWN.CHAPTERS[c] || !D.TOWN.CHAPTERS[c].stages[i]) return false;
  if (!stageOpen(c, i)) { toast('🔒 앞 퍼즐을 먼저 통과해요'); return false; }
  Object.assign(SL, { on: true, ch: c, st: i, used: 0, ball: null, fed: {}, broken: {}, drag: null, clock: 0, acc: 0, trail: [], result: null });
  SL.left = slingStage().shots + (slingPerk('extra') ? 1 : 0);
  SL.msg = '화면을 누른 채 뒤로 당겼다가 놓아요';
  return true;
}
function slingStop() {
  SL.on = false;
  SL.cv = null;
  SL.ball = null;
  SL.drag = null;
}
function slingFire(dx, dy) {
  if (!SL.on || SL.ball || SL.result || SL.left <= 0) return false;
  if (Math.hypot(dx, dy) < 8) { SL.msg = '조금 더 세게 당겨요'; return false; }
  const v = slingVel(dx, dy);
  SL.ball = slingBall(v.vx, v.vy);
  SL.trail = [];
  SL.left--;
  SL.used++;
  S.town.sling.shots++;
  SL.msg = '';
  slide(300, 800, .18, 'triangle', .05);
  return true;
}
function slingEvents(ev) {
  for (const [k] of ev) {
    if (k === 'feed') { S.town.sling.fed++; sfx(900, .1, 'triangle', .07); SL.msg = '😋 냠냠!'; }
    else if (k === 'boing') slide(200, 600, .15, 'sine', .05);
    else if (k === 'crack') sfx(150, .1, 'square', .05);
    else if (k === 'port') slide(900, 300, .25, 'sine', .05);
    else if (k === 'mud') { sfx(110, .2, 'sawtooth', .05); SL.msg = '🟤 진흙에 빠졌어요'; }
  }
}
// 남긴 먹이가 많을수록 별이 많아요
function slingRating() {
  const spare = slingStage().shots - SL.used;
  const need = slingStage().t.length > 2 ? 1 : 2;
  return spare >= need ? 3 : spare >= need - 1 ? 2 : 1;
}
function slingFinish(win) {
  if (SL.result) return;
  if (!win) {
    SL.result = { win: false, stars: 0, gain: [] };
    SL.msg = '먹이가 다 떨어졌어요. 다시 해 봐요!';
    return;
  }
  const T = S.town.sling, key = slingKey(SL.ch, SL.st), before = T.stars[key] | 0, stars = slingRating(), gain = [];
  // 보상은 새로 얻은 별에만 줘요 (같은 퍼즐을 반복해도 다시 주지 않아요)
  if (stars > before) {
    T.stars[key] = stars;
    const add = stars - before;
    const star = add * (3 + SL.ch * 2);
    const cash = advPay(advCash(25 * add, add * 60 * (SL.ch + 1)));
    starAdd(star);
    gain.push('⭐ ' + star, '💵 ' + money(cash));
  }
  const chap = D.TOWN.CHAPTERS[SL.ch];
  if (!T.gift[chap.id] && chap.stages.every((x, i) => (T.stars[chap.id + i] | 0) > 0)) {
    T.gift[chap.id] = 1;
    starAdd(chap.gift);
    S.town.dig.dust += 5 + SL.ch * 3;
    gain.push('🎁 ' + chap.n + ' 완주! ⭐ ' + chap.gift + ' · 🦴 ' + (5 + SL.ch * 3));
    award(3);
  }
  SL.result = { win: true, stars, gain };
  SL.msg = '모두 배불러요!';
  bigJingle();
  townAchCheck();
  saveNow();
}
function slingTick(dt) {
  if (!SL.on) return;
  SL.acc += Math.min(.1, dt);
  const stage = slingStage();
  let ended = false;
  while (SL.acc >= SL_DT) {
    SL.acc -= SL_DT;
    SL.clock += SL_DT;
    if (!SL.ball) continue;
    slingEvents(slingStep(SL.ball, stage, SL.fed, SL.broken, SL.clock));
    if ((SL.clock * 120 | 0) % 4 === 0) SL.trail.push([SL.ball.x, SL.ball.y]);
    if (!SL.ball.dead) continue;
    SL.ball = null;
    const win = stage.t.every((t, i) => SL.fed[i]);
    if (win || SL.left <= 0) { slingFinish(win); ended = true; }
  }
  // 마지막 동물이 먹으면 공이 멈추길 기다리지 않고 끝내요
  if (!SL.result && stage.t.every((t, i) => SL.fed[i])) { SL.ball = null; slingFinish(true); ended = true; }
  if (ended && $('ovTown').classList.contains('on') && townTab === 'sling') renderTown();
}
function slingPreview(dx, dy) {
  const v = slingVel(dx, dy), b = slingBall(v.vx, v.vy), pts = [];
  const steps = slingPerk('guide') ? 110 : 45;
  const stage = slingStage(), fed = {}, broken = Object.assign({}, SL.broken);
  for (let i = 0; i < steps && !b.dead; i++) {
    slingStep(b, stage, fed, broken, SL.clock + i * SL_DT);
    if (i % 5 === 4) pts.push([b.x, b.y]);
  }
  return pts;
}
function slingDraw() {
  const c = SL.cv;
  if (!c) return;
  const g = c.getContext('2d'), stage = slingStage(), chap = D.TOWN.CHAPTERS[SL.ch];
  const dot = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  const emo = (t, x, y, s, col) => { g.font = s + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col || '#fff'; g.fillText(t, x, y); };
  g.fillStyle = chap.sky;
  g.fillRect(0, 0, SLW, SLH);
  g.fillStyle = chap.ground;
  g.fillRect(0, SL_FLOOR, SLW, SLH - SL_FLOOR);
  stage.o.forEach((o, i) => {
    if (o[0] === 'p') {
      for (const [x, y] of [[o[1], o[2]], [o[3], o[4]]]) { dot(x, y, 17, '#7c3aed'); dot(x, y, 10 + Math.sin(SL.clock * 6) * 3, '#e9d5ff'); }
      return;
    }
    if (o[0] === 'k' && SL.broken[i]) return;
    const r = slingRect(o, SL.clock);
    if (o[0] === 'f') {
      g.fillStyle = '#ffffff55';
      g.fillRect(r.x, r.y, r.w, r.h);
      const arrow = Math.abs(o[5]) > Math.abs(o[6]) ? (o[5] > 0 ? '➡️' : '⬅️') : (o[6] > 0 ? '⬇️' : '⬆️');
      emo(arrow, r.x + r.w / 2, r.y + r.h / 2, 18);
      return;
    }
    g.fillStyle = { w: '#57534e', b: '#ec4899', m: '#78350f', k: '#d97706', v: '#0f766e' }[o[0]];
    g.fillRect(r.x, r.y, r.w, r.h);
    g.strokeStyle = '#0006';
    g.lineWidth = 2;
    g.strokeRect(r.x, r.y, r.w, r.h);
    if (o[0] === 'k') { g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x + r.w, r.y + r.h); g.stroke(); }
  });
  stage.t.forEach((t, i) => {
    dot(t[0], t[1], 17, SL.fed[i] ? '#bbf7d0' : '#ffffffcc');
    emo(stage.em, t[0], t[1] + 1, 22);
    if (SL.fed[i]) emo('💕', t[0] + 12, t[1] - 16, 13);
  });
  g.strokeStyle = '#7c2d12';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(SL_X, SL_FLOOR);
  g.lineTo(SL_X, SL_Y + 14);
  g.lineTo(SL_X - 11, SL_Y - 6);
  g.moveTo(SL_X, SL_Y + 14);
  g.lineTo(SL_X + 11, SL_Y - 6);
  g.stroke();
  for (const [x, y] of SL.trail) dot(x, y, 2, '#00000044');
  const d = SL.drag;
  if (d) {
    // 왼쪽 끝에서 잘리지 않게 고무줄은 당긴 길이의 60%만 그려요
    const v = slingVel(d.dx, d.dy), bx = SL_X - v.vx / SL_POWER * .6, by = SL_Y - v.vy / SL_POWER * .6;
    g.strokeStyle = '#451a03';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(SL_X - 11, SL_Y - 6);
    g.lineTo(bx, by);
    g.lineTo(SL_X + 11, SL_Y - 6);
    g.stroke();
    for (const [x, y] of slingPreview(d.dx, d.dy)) dot(x, y, 2.5, '#1e293bbb');
    emo('🥕', bx, by, 18);
    emo(Math.round(Math.hypot(v.vx, v.vy) / (SL_PULL * SL_POWER) * 100) + '%', SL_X, SL_Y - 34, 13, '#0f172a');
  } else if (!SL.ball && SL.left > 0 && !SL.result) emo('🥕', SL_X, SL_Y - 2, 18);
  if (SL.ball) emo('🥕', SL.ball.x, SL.ball.y, 18);
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.font = 'bold 15px sans-serif';
  g.fillStyle = '#0f172a';
  g.fillText('남은 먹이 ' + '🥕'.repeat(SL.left), 8, 6);
  if (SL.msg) { g.textAlign = 'center'; g.fillText(SL.msg, SLW / 2, SL_FLOOR + 3); }
}
// 화면 좌표를 퍼즐 좌표로 바꿔 당기기를 처리해요
function slingPoint(e) {
  const r = SL.cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * SLW / r.width, y: (e.clientY - r.top) * SLH / r.height };
}
function slingBind() {
  const c = $('slingCv');
  SL.cv = c;
  if (!c) return;
  // 어디를 눌러도 누른 자리에서 반대쪽으로 당기면 돼요 (작은 화면에서도 편하게)
  c.onpointerdown = e => {
    e.preventDefault();
    if (SL.ball || SL.result || SL.left <= 0) return;
    const p = slingPoint(e);
    SL.drag = { id: e.pointerId, x: p.x, y: p.y, dx: 0, dy: 0 };
    try { c.setPointerCapture(e.pointerId); } catch (x) { /* 무시 */ }
  };
  c.onpointermove = e => {
    if (!SL.drag || SL.drag.id !== e.pointerId) return;
    const p = slingPoint(e);
    SL.drag.dx = SL.drag.x - p.x;
    SL.drag.dy = SL.drag.y - p.y;
  };
  c.onpointerup = e => {
    if (!SL.drag || SL.drag.id !== e.pointerId) return;
    const d = SL.drag;
    SL.drag = null;
    slingFire(d.dx, d.dy);
  };
  c.onpointercancel = () => { SL.drag = null; };
  slingDraw();
}
function slingHtml() {
  const T = S.town.sling;
  if (SL.on) {
    const stage = slingStage(), r = SL.result;
    let h = `<h3 style="text-align:center">${D.TOWN.CHAPTERS[SL.ch].em} ${SL.st + 1}. ${stage.n} · 동물 ${stage.t.length}마리</h3>
      <canvas id="slingCv" width="${SLW}" height="${SLH}" style="width:100%;height:auto;border-radius:14px;touch-action:none;cursor:crosshair"></canvas>`;
    if (r) {
      h += `<p style="text-align:center;font-size:26px;margin:6px 0">${r.win ? '⭐'.repeat(r.stars) + '☆'.repeat(3 - r.stars) : '😢'}</p>`;
      h += `<p style="text-align:center;font-size:13px">${r.win ? (r.gain.length ? '받은 보상: ' + r.gain.join(' · ') : '이미 받은 별이라 새 보상은 없어요') : '다시 도전해요'}</p>`;
      const next = D.TOWN.CHAPTERS[SL.ch].stages[SL.st + 1];
      if (r.win && next) h += `<button class="btn g" data-act="slNext" data-arg="">다음 퍼즐 ▶</button>`;
    }
    h += `<button class="btn y" data-act="slRetry" data-arg="">🔁 다시 하기</button><button class="btn" data-act="slQuit" data-arg="">퍼즐 목록으로</button>`;
    return h;
  }
  const c = T.ch, chap = D.TOWN.CHAPTERS[c];
  let h = `<div class="stats"><span>⭐ 퍼즐 별 ${slingStarTotal()}/90</span><span>😋 먹인 동물 ${fmtInt(T.fed)}</span></div>`;
  h += `<div class="tabs" style="flex-wrap:wrap;justify-content:center">${D.TOWN.CHAPTERS.map((x, i) => `<button data-act="slCh" data-arg="${i}" class="${i === c ? 'on' : ''}">${chapterOpen(i) ? x.em : '🔒'} ${x.n}</button>`).join('')}</div>`;
  if (!chapterOpen(c)) h += `<p style="text-align:center">🔒 퍼즐 별 ${chapterNeed(c)}개를 모으면 열려요</p>`;
  h += `<div class="agrid">${chap.stages.map((x, i) => {
    const open = stageOpen(c, i), s = T.stars[chap.id + i] | 0;
    return `<div class="ac ${open ? '' : 'lock'}" data-act="slGo" data-arg="${i}"><div class="e">${open ? x.em : '🔒'}</div><b>${i + 1}. ${x.n}</b>${'⭐'.repeat(s)}${'☆'.repeat(3 - s)}</div>`;
  }).join('')}</div>`;
  h += `<p style="font-size:12px;text-align:center">챕터를 모두 통과하면 🎁 ⭐${chap.gift}${T.gift[chap.id] ? ' (받았어요)' : ''}</p><h3>🏹 새총 능력</h3>`;
  h += D.TOWN.SLINGPERK.map(p => advRow(p.em, p.n, p.d + ' · 별 ' + p.need + '개', '', slingPerk(p.id) ? 'border:2px solid #fde047' : 'opacity:.6')).join('');
  return h;
}

/* =====================================================================
   75. ⛏️ 화석 발굴 (흙을 벗겨 뼈 조각을 찾아요)
   ===================================================================== */
const digIdx = (x, y) => y * DIG_W + x;
const digSiteOpen = i => S.town.dig.boards >= D.TOWN.DIGSITES[i].need;
let digMsg = '';
// 힘은 시간이 지나면 저절로 차요 (최대를 넘긴 힘은 그대로 남아요)
function digEnergy() {
  const g = S.town.dig, now = Date.now();
  if (g.e >= DIG_MAX_E) { g.at = now; return g.e; }
  const n = Math.floor(Math.max(0, now - g.at) / (DIG_REGEN * 1000));
  if (n > 0) {
    g.e = Math.min(DIG_MAX_E, g.e + n);
    g.at = g.e >= DIG_MAX_E ? now : g.at + n * DIG_REGEN * 1000;
  }
  return g.e;
}
// 아직 없는 조각이 더 잘 나와요
function digPickPart(site) {
  const pool = [];
  D.TOWN.SKELETONS.forEach((sk, i) => {
    if (sk.depth > site) return;
    sk.parts.forEach((p, j) => {
      const w = (S.town.dig.parts[i + '_' + j] ? 1 : 4) * (sk.depth === site ? 3 : 1);
      for (let k = 0; k < w; k++) pool.push([i, j]);
    });
  });
  return pick(pool);
}
function digPlace(taken, shape) {
  const w = Math.max(...shape.map(c => c[0])) + 1, h = Math.max(...shape.map(c => c[1])) + 1;
  for (let n = 0; n < 60; n++) {
    const ox = ri(0, DIG_W - w), oy = ri(0, DIG_H - h);
    const at = shape.map(c => digIdx(ox + c[0], oy + c[1]));
    if (at.some(i => taken[i])) continue;
    at.forEach(i => { taken[i] = 1; });
    return at;
  }
  return null;
}
function digNewBoard(site) {
  const info = D.TOWN.DIGSITES[site];
  const cells = [];
  for (let i = 0; i < DIG_W * DIG_H; i++) {
    const rock = Math.random() < info.rock;
    cells.push({ h: rock ? 3 : ri(1, site >= 2 ? 3 : 2), rock: rock ? 1 : 0, item: '', crack: 0 });
  }
  const taken = {}, finds = [], used = {};
  const count = 2 + (Math.random() < .4 ? 1 : 0);
  for (let n = 0; n < 12 && finds.length < count; n++) {
    const [s, p] = digPickPart(site);
    if (used[s + '_' + p]) continue;
    const at = digPlace(taken, D.TOWN.SKELETONS[s].parts[p][1]);
    if (!at) continue;
    used[s + '_' + p] = 1;
    finds.push({ s, p, at, done: 0 });
  }
  // 화석이 없는 칸에는 작은 보물이 숨어 있어요
  for (const item of ['coin', 'coin', 'snack', 'dust', 'dust']) {
    const free = cells.map((c, i) => i).filter(i => !taken[i] && !cells[i].item);
    if (free.length) cells[pick(free)].item = item;
  }
  return { site, cells, finds, moves: 0 };
}
function digStart(site) {
  const g = S.town.dig;
  if (!D.TOWN.DIGSITES[site] || !digSiteOpen(site)) return false;
  if (g.board && g.board.finds.some(f => !f.done)) { toast('지금 발굴지를 먼저 끝내거나 덮어요'); return false; }
  g.site = site;
  g.board = digNewBoard(site);
  digMsg = '화석 ' + g.board.finds.length + '개가 묻혀 있어요';
  saveNow();
  return true;
}
function digItem(cell) {
  const g = S.town.dig, k = cell.item;
  cell.item = '';
  if (k === 'coin') digMsg = '💰 동전 항아리! +' + money(advPay(advCash(12, 40)));
  else if (k === 'snack') { g.e += 3; digMsg = '🍙 주먹밥! 힘 +3'; }
  else if (k === 'dust') { g.dust += 2; digMsg = '🦴 뼛조각! 뼛가루 +2'; }
  coinSfx();
}
// 흙 한 칸을 layers 겹 벗겨요. soft(붓)가 아니면 드러난 화석이 금이 갈 수 있어요
function digPeel(b, i, layers, soft) {
  const c = b.cells[i];
  if (c.rock && soft) return false;
  if (c.h <= 0) {
    if (!soft && b.finds.some(f => !f.done && f.at.includes(i))) { c.crack = 1; digMsg = '💥 앗, 화석에 금이 갔어요!'; }
    return false;
  }
  c.h = Math.max(0, c.h - layers);
  if (c.rock && c.h < 2) c.rock = 0;
  if (c.h === 0 && c.item) digItem(c);
  return true;
}
function digCollect(b, f) {
  const g = S.town.dig, key = f.s + '_' + f.p, sk = D.TOWN.SKELETONS[f.s];
  f.done = 1;
  const cracks = f.at.filter(i => b.cells[i].crack).length;
  const value = 2 + sk.depth * 2;
  if (cracks * 2 > f.at.length) {
    g.dust += value;
    digMsg = '😥 너무 많이 부서졌어요. 뼛가루 +' + value;
    return;
  }
  if (g.parts[key]) {
    g.dust += value + (cracks ? 0 : 2);
    digMsg = '🦴 이미 있는 ' + sk.parts[f.p][0] + ' → 뼛가루 +' + (value + (cracks ? 0 : 2));
    return;
  }
  g.parts[key] = cracks ? 1 : 2;
  g.found++;
  starAdd(4 + sk.depth * 3);
  digMsg = '✨ ' + sk.em + ' ' + sk.n + '의 ' + sk.parts[f.p][0] + (cracks ? ' 발견!' : ' 완벽 발굴!');
  bigJingle();
  if (skelDone(f.s)) digSkelCheer(f.s);
}
function digSkelCheer(i) {
  const sk = D.TOWN.SKELETONS[i];
  banner(sk.em + ' ' + sk.n + ' 뼈대 완성!', '#fde047', 2800);
  advLog('🦴 ' + sk.n + ' 뼈대 완성');
  toast('영구 보너스: ' + buffText(sk.buff), 3200);
  award(4);
}
function digHit(i) {
  const g = S.town.dig, b = g.board;
  if (!b || !b.cells[i] || b.finds.every(f => f.done)) return false;
  const tool = D.TOWN.DIGTOOLS.find(t => t.id === g.tool);
  if (tool.soft && (b.cells[i].rock || b.cells[i].h <= 0)) {
    digMsg = b.cells[i].rock ? '🪨 바위는 곡괭이나 폭약으로 깨요' : '이미 다 판 칸이에요';
    return false;
  }
  if (digEnergy() < tool.energy) { digMsg = '😪 힘이 모자라요. 잠깐 쉬면 다시 차요'; return false; }
  if (g.dust < tool.dust) { digMsg = '🦴 뼛가루가 모자라요'; return false; }
  g.e -= tool.energy;
  g.dust -= tool.dust;
  b.moves++;
  digMsg = '';
  const x = i % DIG_W, y = Math.floor(i / DIG_W);
  digPeel(b, i, tool.layers, tool.soft);
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      if (tool.area === 0 || (tool.area === 1 && dx && dy)) continue;
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < DIG_W && ny < DIG_H) digPeel(b, digIdx(nx, ny), tool.area === 2 ? tool.layers : 1, false);
    }
  }
  sfx(tool.id === 'bomb' ? 90 : tool.id === 'pick' ? 220 : 600, .08, 'square', .04);
  for (const f of b.finds) if (!f.done && f.at.every(j => b.cells[j].h === 0)) digCollect(b, f);
  if (b.finds.every(f => f.done)) {
    g.boards++;
    const star = 3 + b.site * 2;
    starAdd(star);
    digMsg += ' 🏁 발굴 끝! ⭐ +' + star;
  }
  saveNow();
  return true;
}
// 뼛가루로 아직 안 나온 화석 칸 하나를 알려 줘요
function digRadar() {
  const g = S.town.dig, b = g.board;
  if (!b) return false;
  if (g.dust < 4) { digMsg = '🦴 뼛가루 4개가 필요해요'; return false; }
  const hidden = [];
  for (const f of b.finds) if (!f.done) for (const i of f.at) if (b.cells[i].h > 0 && !b.cells[i].seen) hidden.push(i);
  if (!hidden.length) { digMsg = '더 알려 줄 곳이 없어요'; return false; }
  g.dust -= 4;
  b.cells[pick(hidden)].seen = 1;
  digMsg = '📡 삐빅! 어딘가에 반응이 있어요';
  slide(400, 1200, .3, 'sine', .05);
  saveNow();
  return true;
}
function digAbandon() {
  S.town.dig.board = null;
  digMsg = '';
  saveNow();
}
const digPartCost = i => 14 + D.TOWN.SKELETONS[i].depth * 10;
// 마지막 남은 조각은 뼛가루로 맞춰 살 수 있어요
function digRestore(i) {
  const g = S.town.dig, sk = D.TOWN.SKELETONS[i];
  if (!sk || !digSiteOpen(sk.depth)) return false;
  const j = sk.parts.findIndex((p, k) => !g.parts[i + '_' + k]);
  if (j < 0) return false;
  const cost = digPartCost(i);
  if (g.dust < cost) { toast('🦴 뼛가루 ' + cost + '개가 필요해요'); return false; }
  g.dust -= cost;
  g.parts[i + '_' + j] = 1;
  g.found++;
  toast('🧩 ' + sk.n + '의 ' + sk.parts[j][0] + ' 복원!');
  if (skelDone(i)) digSkelCheer(i);
  saveNow();
  return true;
}
function digCellHtml(b, i) {
  const c = b.cells[i], site = D.TOWN.DIGSITES[b.site];
  const f = b.finds.find(x => x.at.includes(i));
  let face = '', bg = '#292524';
  if (c.h > 0) {
    bg = c.rock ? '#6b7280' : site.soil[c.h - 1];
    face = c.rock ? '🪨' : c.seen ? '📡' : '';
  } else if (f) {
    bg = f.done ? '#365314' : '#57534e';
    face = c.crack ? '💔' : '🦴';
  }
  return `<button data-act="digHit" data-arg="${i}" style="aspect-ratio:1;border:2px solid #0005;border-radius:8px;background:${bg};font-size:20px;padding:0;cursor:pointer;color:#fff">${face}</button>`;
}
function digHtml() {
  const g = S.town.dig, b = g.board, T = D.TOWN;
  const e = digEnergy();
  const wait = e < DIG_MAX_E ? ` <small>(+1 ${fmtTime(DIG_REGEN - (Date.now() - g.at) / 1000)})</small>` : '';
  let h = `<div class="stats"><span>🔋 힘 ${e}/${DIG_MAX_E}${wait}</span><span>🦴 뼛가루 ${g.dust}</span><span>🏁 끝낸 발굴지 ${g.boards}</span></div>`;
  if (b) {
    h += `<div class="tabs" style="justify-content:center">${T.DIGTOOLS.map(t => `<button data-act="digTool" data-arg="${t.id}" class="${g.tool === t.id ? 'on' : ''}">${t.em} ${t.n} 🔋${t.energy}</button>`).join('')}</div>`;
    h += `<p style="font-size:12px;text-align:center;margin:4px 0">${T.DIGTOOLS.find(t => t.id === g.tool).d}</p>`;
    h += `<div style="display:grid;grid-template-columns:repeat(${DIG_W},1fr);gap:4px;max-width:380px;margin:0 auto">${b.cells.map((c, i) => digCellHtml(b, i)).join('')}</div>`;
    h += `<p style="text-align:center;font-weight:900;min-height:20px">${digMsg}</p>`;
    h += `<p style="text-align:center;font-size:13px">${b.finds.map(f => (f.done ? '✅ ' : '❔ ') + T.SKELETONS[f.s].parts[f.p][1].length + '칸 화석').join(' · ')}</p>`;
    const done = b.finds.every(f => f.done);
    if (!done) h += `<button class="btn y" data-act="digRadar" data-arg="">📡 탐지기 (🦴 4)</button>`;
    h += `<button class="btn ${done ? 'g' : ''}" data-act="digLeave" data-arg="">${done ? '✨ 새 발굴지 고르기' : '이 발굴지 덮고 나가기'}</button>`;
  } else {
    h += T.DIGSITES.map((s, i) => advRow(s.em, s.n, digSiteOpen(i) ? '바위 ' + Math.round(s.rock * 100) + '% · ' + T.SKELETONS.filter(k => k.depth === i).map(k => k.em + k.n).join(' ') : '발굴지 ' + s.need + '곳을 끝내면 열려요',
      advBtn('digStart', i, digSiteOpen(i) ? '파러 가기' : '🔒', digSiteOpen(i)))).join('');
  }
  h += `<h3>🏛️ 화석 박물관 (${skelCount()}/${T.SKELETONS.length})</h3>`;
  h += T.SKELETONS.map((sk, i) => {
    const have = sk.parts.filter((p, j) => g.parts[i + '_' + j]).length, open = digSiteOpen(sk.depth);
    const list = sk.parts.map((p, j) => (g.parts[i + '_' + j] === 2 ? '🌟' : g.parts[i + '_' + j] ? '✅' : '⬜') + p[0]).join(' ');
    const btn = have < sk.parts.length ? advBtn('digRestore', i, '복원 🦴' + digPartCost(i), open && g.dust >= digPartCost(i)) : '';
    return advRow(open || have ? sk.em : '❓', sk.n + ' ' + have + '/' + sk.parts.length, list + '<br>완성 보너스: ' + buffText(sk.buff), btn, skelDone(i) ? 'border:2px solid #fde047' : '');
  }).join('');
  return h;
}

/* =====================================================================
   76. 🎡 동물원 (기지·보관함 동물을 전시해 티켓을 벌어요)
   - 동물은 옮겨지지 않고 그대로 수입을 벌어요. 전시는 '명단'일 뿐이에요
   ===================================================================== */
const zooFac = id => clamp(S.town.zoo.fac[id] | 0, 0, 20);
const zooCapHours = () => 4 + zooFac('safe') * 2;
const allAnimals = () => S.animals.concat(S.store);
const findAnimal = id => allAnimals().find(a => a.id === id) || null;
// 날짜마다 다른 단체 손님이 와요
function zooDayTheme() {
  const s = today();
  let n = 0;
  for (let i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 9973;
  return D.TOWN.THEMES[n % D.TOWN.THEMES.length];
}
function zooAnimalScore(an) {
  let v = 2 + an.r + an.sz * 1.5;
  if (an.mu) v += an.mu * 2 * (1 + zooFac('photo') * .15);
  v += an.a * .5;
  v += ((an.lv || 1) - 1) * .4;
  return v;
}
function zooHallInfo(hall) {
  const th = D.TOWN.THEMES.find(t => t.id === hall.th);
  const list = hall.ids.map(findAnimal).filter(Boolean);
  let score = 0, match = 0;
  const kinds = {};
  for (const an of list) {
    const d = animalDef(an), ok = th.types.includes(d.t);
    if (ok) match++;
    score += zooAnimalScore(an) * (ok ? 1.4 + zooFac('guide') * .06 : 1);
    kinds[d.n] = 1;
  }
  const variety = Object.keys(kinds).length;
  const full = list.length === ZOO_SLOT && match === ZOO_SLOT;
  if (variety > 1) score *= 1 + (variety - 1) * .08;
  if (full) score *= 1.2;
  const group = th.id === zooDayTheme().id && match > 0;
  if (group) score *= 1.3;
  return { th, list, score, match, variety, full, group };
}
const zooAppeal = () => S.town.zoo.halls.reduce((s, h) => s + zooHallInfo(h).score, 0);
const zooRate = () => zooAppeal() * .6 * (1 + zooFac('snack') * .08);
// 팔았거나 합친 동물, 두 번 올라간 동물은 명단에서 빼요
function zooPrune() {
  const seen = {};
  for (const h of S.town.zoo.halls) h.ids = h.ids.filter(id => { if (seen[id] || !findAnimal(id)) return false; seen[id] = 1; return true; });
}
function zooAccrue() {
  const z = S.town.zoo, now = Date.now();
  const hours = Math.max(0, now - z.at) / 3600000;
  z.at = now;
  if (!z.halls.length || hours <= 0) return;
  zooPrune();
  const rate = zooRate();
  const cap = rate * zooCapHours();
  if (z.till < cap) z.till = Math.min(cap, z.till + rate * hours);
}
function zooCollect() {
  const z = S.town.zoo;
  zooAccrue();
  const n = Math.floor(z.till);
  if (n < 1) { toast('아직 모인 티켓이 없어요'); return 0; }
  const rankBefore = zooRank();
  z.till -= n;
  z.tickets += n;
  z.total += n;
  coinSfx();
  toast('🎟️ 티켓 ' + fmtInt(n) + '장을 받았어요');
  if (zooRank() > rankBefore) {
    const r = D.TOWN.ZOORANK[zooRank()];
    banner(r.em + ' ' + r.n + ' 승급!', '#fde047', 2600);
    advLog('🎡 ' + r.n);
    bigJingle();
  }
  saveNow();
  return n;
}
function zooSpend(cost) {
  const z = S.town.zoo;
  if (z.tickets < cost) { toast('🎟️ 티켓 ' + cost + '장이 필요해요'); sfx(160, .15, 'square'); return false; }
  z.tickets -= cost;
  coinSfx();
  return true;
}
function zooOpenHall(thId) {
  const z = S.town.zoo;
  if (!D.TOWN.THEMES.some(t => t.id === thId) || z.halls.some(h => h.th === thId) || z.halls.length >= ZOO_HALL_COST.length) return false;
  zooAccrue();
  if (!zooSpend(ZOO_HALL_COST[z.halls.length])) return false;
  z.halls.push({ th: thId, ids: [] });
  z.sel = z.halls.length - 1;
  saveNow();
  return true;
}
function zooAssign(id) {
  const z = S.town.zoo, h = z.halls[z.sel];
  if (!h || !findAnimal(id)) return false;
  zooAccrue();
  if (h.ids.includes(id)) h.ids = h.ids.filter(x => x !== id);
  else {
    if (h.ids.length >= ZOO_SLOT) { toast('한 전시장에는 ' + ZOO_SLOT + '마리까지예요'); return false; }
    z.halls.forEach(o => { o.ids = o.ids.filter(x => x !== id); });
    h.ids.push(id);
    animalCry(findAnimal(id));
  }
  saveNow();
  return true;
}
// 빈 자리를 가장 매력적인 동물로 채워요 (테마에 맞는 동물 먼저)
function zooAuto() {
  const z = S.town.zoo;
  zooAccrue();
  z.halls.forEach(h => { h.ids = []; });
  const used = {};
  for (let pass = 0; pass < 2; pass++) {
    for (const h of z.halls) {
      const th = D.TOWN.THEMES.find(t => t.id === h.th);
      const pool = allAnimals().filter(a => !used[a.id] && (pass === 1 || th.types.includes(animalDef(a).t)))
        .sort((a, b) => zooAnimalScore(b) - zooAnimalScore(a));
      while (h.ids.length < ZOO_SLOT && pool.length) {
        const an = pool.shift();
        h.ids.push(an.id);
        used[an.id] = 1;
      }
    }
  }
  toast('✨ 전시장을 새로 꾸몄어요');
  saveNow();
}
function zooBuyFac(id) {
  const f = D.TOWN.ZOOFAC.find(x => x.id === id);
  if (!f) return false;
  const lv = zooFac(id);
  zooAccrue();
  if (lv >= f.max || !zooSpend(upCost(f, lv))) return false;
  S.town.zoo.fac[id] = lv + 1;
  toast(f.em + ' ' + f.n + ' ' + (lv + 1) + '단계! ' + f.d(lv + 1));
  saveNow();
  return true;
}
function zooBoughtToday(id) {
  const z = S.town.zoo;
  if (z.day !== today()) { z.day = today(); z.bought = {}; }
  return z.bought[id] | 0;
}
function zooShopBuy(id) {
  const it = D.TOWN.ZOOSHOP.find(x => x.id === id);
  if (!it) return false;
  const n = zooBoughtToday(id);
  if (n >= it.day) { toast('오늘은 다 샀어요. 내일 또 와요'); return false; }
  // 더 센 행운이 켜져 있을 때 시간을 늘려 주면 안 되므로 팔지 않아요
  if (id === 'luck' && S.luckUntil > Date.now() && S.luckMul > 2) { toast('지금은 더 센 행운이 켜져 있어요'); return false; }
  if (!zooSpend(it.price)) return false;
  S.town.zoo.bought[id] = n + 1;
  if (id === 'cash') toast('💰 +' + money(advPay(advCash(480, 800))));
  else if (id === 'energy') { digEnergy(); S.town.dig.e = Math.min(99, S.town.dig.e + 15); toast('🔋 발굴 힘 +15'); }
  else if (id === 'dust') { S.town.dig.dust += 8; toast('🦴 뼛가루 +8'); }
  else if (id === 'star') { starAdd(25); toast('⭐ 별 +25'); }
  else if (id === 'luck') {
    S.luckMul = 2;
    S.luckUntil = Math.max(Date.now(), S.luckUntil) + 300000;
    toast('🍀 행운 ×2 5분 추가');
  }
  saveNow();
  return true;
}
function zooReview() {
  const z = S.town.zoo;
  if (!z.halls.length) return { score: 0, text: '아직 손님이 없어요. 첫 전시장을 열어 봐요.' };
  const infos = z.halls.map(zooHallInfo);
  const shown = infos.reduce((s, x) => s + x.list.length, 0);
  const match = infos.reduce((s, x) => s + x.match, 0);
  const slots = z.halls.length * ZOO_SLOT;
  let score = Math.round(shown / slots * 40 + match / slots * 35 + z.halls.length * 3 + zooFac('bench') * 4);
  score = clamp(score, 0, 100);
  const empty = infos.find(x => x.list.length < ZOO_SLOT);
  const wrong = infos.find(x => x.match < x.list.length);
  let text = '“정말 멋진 동물원이에요! 또 올래요.”';
  if (empty) text = `“${empty.th.n}에 빈자리가 있어요.”`;
  else if (wrong) text = `“${wrong.th.n}에 안 어울리는 친구가 있어요.”`;
  else if (score < 80) text = '“앉아 쉴 곳이나 전시장이 더 있으면 좋겠어요.”';
  return { score, text };
}
function zooHtml() {
  const z = S.town.zoo, T = D.TOWN;
  zooAccrue();
  const rank = T.ZOORANK[zooRank()], next = T.ZOORANK[zooRank() + 1], rev = zooReview(), rate = zooRate();
  let h = `<div class="stats"><span>${rank.em} ${rank.n}</span><span>🎟️ ${fmtInt(z.tickets)}</span><span>⏱️ 시간당 ${fmtInt(rate)}장</span><span>😊 평점 ${rev.score}</span></div>`;
  h += `<p style="text-align:center;font-size:13px;margin:4px 0">${rev.text}<br>🚌 오늘의 단체 손님: ${zooDayTheme().em} ${zooDayTheme().n} (+30%)${next ? ' · 다음 등급까지 ' + fmtInt(next.need - z.total) + '장' : ''}</p>`;
  if (z.halls.length) h += `<button class="btn g" data-act="zooCollect" data-arg="">🎟️ 티켓 받기 (${fmtInt(z.till)}장 / 최대 ${fmtInt(rate * zooCapHours())})</button>`;
  h += '<h3>🏟️ 전시장</h3>';
  h += z.halls.map((hall, i) => {
    const x = zooHallInfo(hall);
    const who = x.list.map(a => animalDef(a).em).join(' ') || '비어 있음';
    const tags = (x.full ? ' · 💯 테마 완성' : '') + (x.group ? ' · 🚌 단체 손님' : '');
    return advRow(x.th.em, x.th.n + ' ' + who, '매력 ' + Math.round(x.score) + ' · 어울림 ' + x.match + '/' + ZOO_SLOT + tags, advBtn('zooSel', i, z.sel === i ? '고르는 중' : '동물 고르기', true, z.sel === i ? 'eq' : ''));
  }).join('');
  const left = T.THEMES.filter(t => !z.halls.some(x => x.th === t.id));
  if (left.length && z.halls.length < ZOO_HALL_COST.length) {
    const cost = ZOO_HALL_COST[z.halls.length];
    h += `<p style="font-size:12px">새 전시장 열기 (🎟️ ${cost})</p><div class="tabs" style="flex-wrap:wrap">${left.map(t => `<button data-act="zooHall" data-arg="${t.id}">${t.em} ${t.n}</button>`).join('')}</div>`;
  }
  const hall = z.halls[z.sel];
  if (hall) {
    const th = T.THEMES.find(t => t.id === hall.th);
    const pool = allAnimals().sort((a, b) => (th.types.includes(animalDef(b).t) - th.types.includes(animalDef(a).t)) || zooAnimalScore(b) - zooAnimalScore(a)).slice(0, 40);
    h += `<h3>🐾 ${th.n}에 넣을 동물 · 어울리는 모양: ${th.types.map(t => BODIES[t].n).join(', ')}</h3>`;
    h += `<button class="btn y" data-act="zooAuto" data-arg="">✨ 모든 전시장 자동 꾸미기</button>`;
    h += pool.length ? `<div class="agrid">${pool.map(a => {
      const inHere = hall.ids.includes(a.id), other = !inHere && z.halls.some(o => o.ids.includes(a.id));
      return `<div class="ac" data-act="zooPut" data-arg="${a.id}" style="${inHere ? 'border-color:#fde047' : ''}"><div class="e">${animalDef(a).em}</div><b>${esc(a.name || animalDef(a).n)}</b>${th.types.includes(animalDef(a).t) ? '💚' : '▫️'} ${Math.round(zooAnimalScore(a))}<span class="tag">${inHere ? '✅' : other ? '🔁' : ''}</span></div>`;
    }).join('')}</div>` : '<p style="text-align:center">먼저 먹이를 던져 동물을 잡아 와요</p>';
  }
  h += '<h3>🔧 편의 시설</h3>';
  h += T.ZOOFAC.map(f => {
    const lv = zooFac(f.id), max = lv >= f.max, cost = upCost(f, lv);
    return advRow(f.em, f.n + ' ' + lv + '/' + f.max, max ? f.d(lv) + ' · 최고 단계' : '다음: ' + f.d(lv + 1), max ? advBtn('', '', '최고', false) : advBtn('zooFac', f.id, '🎟️ ' + cost, z.tickets >= cost));
  }).join('');
  h += '<h3>🎁 기념품 가게 (하루 구매 횟수)</h3>';
  h += T.ZOOSHOP.map(it => {
    const n = zooBoughtToday(it.id);
    return advRow(it.em, it.n + ' ' + n + '/' + it.day, it.d, advBtn('zooShop', it.id, '🎟️ ' + it.price, n < it.day && z.tickets >= it.price));
  }).join('');
  return h;
}

/* =====================================================================
   77. 🪺 아기 둥지 (같은 지역 동물 두 마리에게서 알을 받아요)
   ===================================================================== */
const NEST_REST = 15 * 60 * 1000;
const NEST_PTS = [.2, .5, .8];
const nest = { a: '', b: '' };
const nestCap = () => 1 + (S.town.nest.hatched >= 5 ? 1 : 0) + (S.town.nest.hatched >= 20 ? 1 : 0);
const eggLeft = e => (e.start + e.dur * 1000 - Date.now()) / 1000;
const resting = id => Math.max(0, ((S.town.nest.rest[id] || 0) - Date.now()) / 1000);
const nestDur = (r1, r2) => 60 + Math.round((r1 + r2) / 2) * 45;
// 알을 품는 값: 부모 두 마리의 평균 수입 8분치 (되팔아도 이득이 없어요)
function nestPrice(a, b) {
  return Math.max(500, (baseIncome(a) + baseIncome(b)) / 2 * globalMul() * 480);
}
function nestCheck(a, b) {
  if (!a || !b) return '부모 두 마리를 골라요';
  if (a.id === b.id) return '서로 다른 두 마리여야 해요';
  if (a.k === 'pumpkin' || b.k === 'pumpkin') return '호박 괴물은 알을 낳지 않아요';
  if (a.a !== b.a) return '같은 지역에서 온 동물끼리만 돼요';
  if (resting(a.id) > 0 || resting(b.id) > 0) return '부모가 아직 쉬는 중이에요';
  if (S.town.nest.eggs.length >= nestCap()) return '빈 둥지가 없어요';
  return '';
}
function nestPick(id) {
  const an = findAnimal(id);
  if (!an) return;
  if (nest.a === id) nest.a = '';
  else if (nest.b === id) nest.b = '';
  else if (!findAnimal(nest.a)) nest.a = id;
  else nest.b = id;
}
function nestStart() {
  const a = findAnimal(nest.a), b = findAnimal(nest.b), why = nestCheck(a, b);
  if (why) { toast(why); return false; }
  if (!spend(nestPrice(a, b))) return false;
  const N = S.town.nest, until = Date.now() + NEST_REST;
  for (const k in N.rest) if (N.rest[k] < Date.now()) delete N.rest[k];
  N.rest[a.id] = until;
  N.rest[b.id] = until;
  N.eggs.push({
    a: a.a, r1: a.r, r2: b.r, sz: Math.max(a.sz, b.sz), mu: Math.max(a.mu, b.mu),
    start: Date.now(), dur: nestDur(a.r, b.r), score: 0,
    cares: NEST_PTS.map(() => ({ id: pick(D.TOWN.CARES).id, done: 0 }))
  });
  nest.a = nest.b = '';
  toast('🥚 둥지에 알이 생겼어요! 잘 돌봐 주세요');
  slide(500, 900, .3, 'sine', .05);
  saveNow();
  return true;
}
// 지금 돌봄이 필요한 순서 번호 (없으면 null). 놓친 돌봄은 다음 것이 오면 지나가요
function eggNeed(e) {
  const p = clamp(1 - eggLeft(e) / e.dur, 0, 1);
  if (p >= 1) return null;
  let k = null;
  NEST_PTS.forEach((v, i) => { if (p >= v && e.cares[i]) k = i; });
  return k !== null && !e.cares[k].done ? k : null;
}
function nestCare(arg) {
  const [i, id] = String(arg).split(':');
  const e = S.town.nest.eggs[+i];
  if (!e) return false;
  const k = eggNeed(e);
  if (k === null) return false;
  const c = e.cares[k];
  c.done = 1;
  if (c.id === id) {
    e.score++;
    toast('💗 알이 좋아해요! (돌봄 ' + e.score + '/3)');
    sfx(880, .12, 'triangle', .06);
  } else {
    toast('🤔 그게 아니었나 봐요');
    sfx(200, .15, 'square', .04);
  }
  saveNow();
  return true;
}
function geneRoll(score) {
  const pool = D.TOWN.GENES.filter(g => g.q <= score);
  const weight = g => g.w * (1 + score * g.q * .35);
  let x = Math.random() * pool.reduce((s, g) => s + weight(g), 0);
  for (const g of pool) { x -= weight(g); if (x <= 0) return g; }
  return pool[0];
}
function nestChild(e) {
  const base = Math.floor((e.r1 + e.r2 + (Math.random() < .5 ? 1 : 0)) / 2);
  const up = Math.random() < .08 + e.score * .07 ? 1 : 0;
  const r = clamp(base + up, 1, Math.min(8, Math.max(e.r1, e.r2) + 1));
  const gene = geneRoll(e.score);
  const sz = clamp(Math.random() < .6 ? Math.max(0, e.sz - 1) : e.sz, 0, SIZES.length - 1);
  const mu = e.mu && Math.random() < .12 + e.score * .06 ? clamp(e.mu, 0, MUTS.length - 1) : 0;
  return { an: { id: uid(), a: e.a, r, sz, mu, boost: gene.m, gene: gene.id }, gene };
}
function nestHatch(i) {
  const N = S.town.nest, e = N.eggs[i];
  if (!e || eggLeft(e) > 0) return null;
  if (S.animals.length >= slotCap() && S.store.length >= STORE_CAP) { toast('기지와 보관함이 꽉 찼어요. 자리를 비워 주세요'); return null; }
  N.eggs.splice(i, 1);
  const { an, gene } = nestChild(e);
  an.name = gene.n;
  N.hatched++;
  N.genes[gene.id] = (N.genes[gene.id] || 0) + 1;
  const key = an.a + '_' + an.r;
  S.dex[key] = (S.dex[key] || 0) + 1;
  starAdd(3 + e.score * 2);
  const placed = autoPlace(an);
  const d = animalDef(an), rk = RANKS[an.r];
  closeAll();
  $('catchCard').innerHTML = `<div class="big">🐣</div><h2>${gene.em} ${gene.n} ${d.em} ${esc(d.n)}</h2><span class="rar" style="background:${rk.c}">${rk.n}</span>
    <p style="font-size:16px;color:#fef08a;font-weight:900">💵 ${money(animalIncome(an))}/초 · 성격 ×${gene.m}</p><p style="font-size:13px">${placed.msg}</p>
    <button class="btn g" id="nestOk">반가워!</button>`;
  $('ovInfo').classList.add('on');
  $('nestOk').onclick = () => { $('ovInfo').classList.remove('on'); townOpen('nest'); };
  bigJingle();
  townAchCheck();
  checkAch();
  saveNow();
  return an;
}
function nestHtml() {
  const N = S.town.nest, T = D.TOWN;
  let h = `<div class="stats"><span>🪺 둥지 ${N.eggs.length}/${nestCap()}</span><span>🐣 부화 ${N.hatched}</span><span>🧬 성격 ${Object.keys(N.genes).length}/${T.GENES.length}</span></div>`;
  h += N.eggs.map((e, i) => {
    const left = eggLeft(e), k = eggNeed(e);
    let sub = '돌봄 ' + e.score + '/3 · ';
    sub += left > 0 ? `<span data-egg="${e.start}" data-end="${e.start + e.dur * 1000}">⏳ ${fmtTime(left)}</span>` : '지금 태어날 수 있어요!';
    let row = advRow(left > 0 ? '🥚' : '🐣', AREAS[e.a].n + '의 알', sub, left <= 0 ? advBtn('nestHatch', i, '부화!', true) : '');
    if (k !== null) {
      const c = T.CARES.find(x => x.id === e.cares[k].id) || T.CARES[0];
      row += `<p style="text-align:center;margin:4px 0">💬 ${c.ask}</p><div class="tabs" style="justify-content:center;flex-wrap:wrap">${T.CARES.map(x => `<button data-act="nestCare" data-arg="${i}:${x.id}">${x.em} ${x.n}</button>`).join('')}</div>`;
    }
    return row;
  }).join('');
  if (N.eggs.length < nestCap()) {
    const a = findAnimal(nest.a), b = findAnimal(nest.b);
    const show = an => (an ? animalDef(an).em + ' ' + esc(animalTitle(an)) : '❔ 아직 안 골랐어요');
    const why = nestCheck(a, b);
    h += `<h3>👪 부모 고르기</h3><p style="font-size:13px;text-align:center">${show(a)} 💞 ${show(b)}</p>`;
    if (why) h += `<p style="font-size:12px;text-align:center;color:#fde68a">${why}</p>`;
    else h += `<button class="btn g" data-act="nestStart" data-arg="">🥚 알 품기 (${money(nestPrice(a, b))} · ${fmtTime(nestDur(a.r, b.r))})</button>`;
    const pool = allAnimals().filter(x => x.k !== 'pumpkin' && (!a || x.a === a.a)).sort((x, y) => y.r - x.r || y.a - x.a).slice(0, 40);
    h += pool.length ? `<div class="agrid">${pool.map(x => {
      const on = x.id === nest.a || x.id === nest.b, zz = resting(x.id);
      return `<div class="ac ${zz ? 'lock' : ''}" data-act="nestPick" data-arg="${x.id}" style="${on ? 'border-color:#fde047' : ''}"><div class="e">${animalDef(x).em}</div><b>${esc(x.name || animalDef(x).n)}</b>${AREAS[x.a].em} ${RANKS[x.r].n}<span class="tag">${on ? '✅' : zz ? '💤' : ''}</span></div>`;
    }).join('')}</div>` : '<p style="text-align:center">동물이 더 필요해요</p>';
  }
  h += `<p style="font-size:12px">🪺 아기를 5마리, 20마리 부화시키면 둥지가 하나씩 늘어요. 알을 품은 부모는 15분 쉬어요. 돌봄을 잘할수록 좋은 성격과 높은 등급이 잘 나와요.</p><h3>🧬 성격 도감</h3>`;
  h += `<div class="agrid">${T.GENES.map(g => {
    const n = N.genes[g.id] | 0;
    return `<div class="ac ${n ? '' : 'lock'}"><div class="e">${n ? g.em : '❓'}</div><b>${n ? g.n : '???'}</b>수입 ×${g.m}${n ? ' · ' + n + '마리' : ''}</div>`;
  }).join('')}</div>`;
  return h;
}

/* =====================================================================
   78. 마을 연결 (버튼 · 매 프레임)
   ===================================================================== */
const TOWN_ACTS = {
  slCh: i => { S.town.sling.ch = clamp(+i | 0, 0, D.TOWN.CHAPTERS.length - 1); },
  slGo: i => { slingStart(S.town.sling.ch, +i); },
  slRetry: () => { slingStart(SL.ch, SL.st); },
  slNext: () => { slingStart(SL.ch, SL.st + 1); },
  slQuit: () => { S.town.sling.ch = SL.ch; slingStop(); },
  digStart: i => digStart(+i),
  digTool: id => { if (D.TOWN.DIGTOOLS.some(t => t.id === id)) S.town.dig.tool = id; },
  digHit: i => digHit(+i),
  digRadar,
  digLeave: digAbandon,
  digRestore: i => digRestore(+i),
  zooCollect,
  zooSel: i => { S.town.zoo.sel = +i; },
  zooHall: zooOpenHall,
  zooPut: zooAssign,
  zooAuto,
  zooFac: zooBuyFac,
  zooShop: zooShopBuy,
  nestPick,
  nestStart,
  nestCare,
  nestHatch: i => nestHatch(+i)
};
const townButton = (() => {
  const b = document.createElement('button');
  b.id = 'bTown';
  b.style.cssText = 'position:static;border:2px solid #fff;border-radius:14px;padding:5px 8px;min-width:52px;font-size:11px;font-weight:900;color:#fff;background:linear-gradient(180deg,#34d399,#047857);cursor:pointer;line-height:1.3';
  b.innerHTML = '🏘️<br>마을';
  b.onclick = () => townOpen();
  sideBox.appendChild(b);
  return b;
})();
let townT = 0;
function updateTown(dt) {
  const open = $('ovTown').classList.contains('on');
  if (SL.on) {
    // 창을 닫으면 퍼즐은 그만둬요
    if (!open) slingStop();
    else { slingTick(dt); slingDraw(); }
  }
  townT -= dt;
  if (townT > 0) return;
  townT = 1;
  zooAccrue();
  townButton.style.animation = TOWN_TABS.some(([k]) => townDot(k)) ? 'pulse .5s infinite alternate' : '';
  if (!open || townTab !== 'nest') return;
  // 남은 시간만 고쳐 쓰고, 돌봄이 새로 필요하거나 알이 다 자라면 다시 그려요
  let redraw = false;
  $('townBody').querySelectorAll('[data-egg]').forEach(el => {
    const left = (+el.dataset.end - Date.now()) / 1000;
    if (left > 0) el.textContent = '⏳ ' + fmtTime(left);
    else redraw = true;
  });
  const sig = S.town.nest.eggs.map(e => String(eggNeed(e))).join(',');
  if (sig !== nestSig) { nestSig = sig; redraw = true; }
  if (redraw) renderTown();
}
let nestSig = '';
function townBoot() {
  slingStop();
  zooAccrue();
  townAchCheck();
}
// 환생하면 동물이 사라지므로 둥지의 알과 전시 명단도 비워요 (퍼즐·화석·티켓은 남아요)
function townReborn() {
  zooAccrue();
  S.town.nest.eggs = [];
  S.town.nest.rest = {};
  S.town.zoo.halls.forEach(h => { h.ids = []; });
  nest.a = nest.b = '';
}

/* =====================================================================
   79. 착지 명당 — 공통 (저장 · 값 · 3D 표시)
   ===================================================================== */
const AIM = D.AIM;
const byId = list => Object.fromEntries(list.map(x => [x.id, x]));
const UP_MAP = byId(AIM.GLOVE);
const ZONE_MAP = byId(AIM.ZONES), STYLE_MAP = byId(AIM.STYLES), TRAIT_MAP = byId(AIM.TRAITS);
function mergeAim(d) {
  const s = defAim();
  if (!d || typeof d !== 'object') return s;
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  for (const k of ['combo', 'best', 'hits', 'fever', 'hearts', 'best3', 'traits', 'goal']) {
    if (typeof d[k] === 'number' && isFinite(d[k])) s[k] = Math.max(0, Math.floor(d[k]));
  }
  s.style = STYLE_MAP[d.style] ? d.style : 'normal';
  s.used = Object.assign(s.used, obj(d.used));
  s.seen = Object.assign(s.seen, obj(d.seen));
  s.stamps = Object.assign({}, obj(d.stamps));
  if (d.zonesOn === 0) s.zonesOn = 0;
  if (d.bondOn === 0) s.bondOn = 0;
  return mergeAimMore(s, d);
}
const curStyle = () => STYLE_MAP[S.aim.style] || AIM.STYLES[0];
// 이번 던지기에만 적용되는 뽑기 보정 (명당 · 기술)
const MOD = { luck: 1, size: 1, mut: 1, rank: 0, twin: 0, heart: 0, note: '' };
function modReset() { Object.assign(MOD, { luck: 1, size: 1, mut: 1, rank: 0, twin: 0, heart: 0, note: '' }); }
const stampCount = () => Object.keys(S.aim.stamps).length;
function stampRows() {
  let n = 0;
  for (let a = 0; a < NA; a++) if (AIM.ZONES.every(z => S.aim.stamps[a + '_' + z.id])) n++;
  return n;
}

// 명당은 게이지 눈금(m)으로 기억해요. 바람·레벨이 바뀌어도 게이지의 같은 자리에 있어요
const ZN = { list: [], objs: {} };
function zonesAllowed() { return !!S.aim.zonesOn && !TRIAL.on && !CARN.on && S.throws >= 1; }
function zoneDist(m) { return clamp((throwPower() + WX.wind + m) * curStyle().dist, 8, LANE_END - 18); }
function zoneHalf(t) {
  return ZONE_MAP[t].w * (curStyle().zone || 1) * (S.aim.fever > 0 ? 1.4 : 1) * (1 + upLv('wide') * .08);
}
function rollZones() {
  ZN.list.length = 0;
  const n = S.aim.fever > 0 || CUP.on || Math.random() < upLv('third') * .12 ? 3 : 2;
  const types = AIM.ZONES.map(z => z.id).sort(() => Math.random() - .5);
  for (let tries = 0; ZN.list.length < n && tries < 60; tries++) {
    const m = Math.round(rnd(3, 18.4) * 10) / 10;
    if (ZN.list.some(z => Math.abs(z.m - m) < 4.6)) continue;
    ZN.list.push({ t: types[ZN.list.length], m });
  }
}
const zonePlane = new THREE.PlaneGeometry(1, 1);
function zoneObj(t) {
  if (ZN.objs[t]) return ZN.objs[t];
  const T = ZONE_MAP[t], g = new THREE.Group();
  const col = new THREE.Color(T.c).getHex();
  const floor = mesh(zonePlane, basic(col, { transparent: true, opacity: .55, depthWrite: false }), LANE_W, 1, 1, 0, .14, 0, g);
  floor.rotation.x = -Math.PI / 2;
  for (const sx of [-1, 1]) mesh(CYL_LO, basic(col, { transparent: true, opacity: .35, depthWrite: false }), 1.4, 26, 1.4, sx * LANE_W / 2, 13, 0, g);
  const l = label(T.em + ' ' + T.n, '#ffffff', 9, 'rgba(0,0,0,.6)');
  l.position.set(0, 6.5, 0);
  g.add(l);
  g.visible = false;
  scene.add(g);
  return (ZN.objs[t] = { g, floor });
}
function updateZones3d(t) {
  const show = zonesAllowed() && cam.mode !== 'tour' && TH.st !== 'done' && TH.st !== 'bond';
  for (const k in ZN.objs) ZN.objs[k].g.visible = false;
  if (!show) return;
  // 날아가는 동안에는 던질 때 정한 자리를 그대로 보여 줘요
  const list = TH.st === 'idle' || TH.st === 'meter' ? ZN.list.map(z => ({ t: z.t, d: zoneDist(z.m), w: zoneHalf(z.t) })) : (TH.zones || []);
  for (const z of list) {
    const o = zoneObj(z.t);
    o.g.visible = true;
    o.g.position.z = STAGE.z - 1 - z.d;
    o.floor.scale.y = z.w * 2 * (1 + Math.sin(t * 4) * .06);
  }
}

/* =====================================================================
   80. 게이지 위의 명당 띠 · 착지 판정 · 연속 보상
   ===================================================================== */
const meterMarks = (() => {
  const box = $('meter');
  const marks = [0, 1, 2, 3].map(() => {
    const d = document.createElement('div');
    d.className = 'zmark';
    box.querySelector('.track').appendChild(d);
    return d;
  });
  const txt = document.createElement('div');
  txt.className = 'aimtxt';
  box.appendChild(txt);
  return { marks, txt, last: '' };
})();
function drawMeterMarks() {
  const on = zonesAllowed();
  // 슈퍼 던지기는 거리가 1.5배라 명당 자리가 게이지에서 달라져요
  const sup = SUPER.active ? 1.5 : 1;
  drawWishMark(sup);
  meterMarks.marks.slice(0, 3).forEach((el, i) => {
    const z = on ? ZN.list[i] : null;
    if (!z) { el.style.display = 'none'; return; }
    const d = zoneDist(z.m), half = zoneHalf(z.t) / (curStyle().dist * sup);
    const mid = d / (curStyle().dist * sup) - throwPower() - WX.wind;
    if (mid + half < 0 || mid - half > 20) { el.style.display = 'none'; return; }
    const lo = clamp(mid - half, 0, 20), hi = clamp(mid + half, 0, 20);
    el.style.display = 'flex';
    el.style.left = (lo * 5) + '%';
    el.style.width = ((hi - lo) * 5) + '%';
    el.style.background = ZONE_MAP[z.t].c;
    el.textContent = ZONE_MAP[z.t].em;
  });
  meterMarks.last = '';
}
// 부탁 자리는 점선 띠로 (다른 먹이를 들고 있으면 흐리게)
function drawWishMark(sup) {
  const el = meterMarks.marks[3], w = S.aim.wish;
  if (!w || CUP.on || TRIAL.on || CARN.on || sup > 1) { el.style.display = 'none'; return; }
  const half = wishHalf() / curStyle().dist;
  el.classList.add('wish');
  el.style.display = 'flex';
  el.style.left = (clamp(w.m - half, 0, 20) * 5) + '%';
  el.style.width = ((clamp(w.m + half, 0, 20) - clamp(w.m - half, 0, 20)) * 5) + '%';
  el.style.opacity = S.food === w.f ? 1 : .45;
  el.textContent = '💭';
}
function drawAimText(v) {
  const d = Math.round(throwDist(v) * curStyle().dist * (SUPER.active ? 1.5 : 1));
  const ar = AREAS[areaAt(d)];
  let hit = null;
  if (zonesAllowed()) hit = ZN.list.find(z => Math.abs(d - zoneDist(z.m)) <= zoneHalf(z.t));
  const w = S.aim.wish;
  const wished = !!w && !CUP.on && S.food === w.f && Math.abs(d - wishDist(w)) <= wishHalf();
  const t = `${curStyle().em} ${fmtInt(d)} 스터드 · ${ar.em} ${ar.n}` + (wished ? ' · <b style="color:#f9a8d4">💭 부탁 자리!</b>' : '') + (hit ? ` · <b style="color:${ZONE_MAP[hit.t].c}">${ZONE_MAP[hit.t].em} ${ZONE_MAP[hit.t].n}! ${ZONE_MAP[hit.t].d}</b>` : '');
  if (t === meterMarks.last) return;
  meterMarks.last = t;
  meterMarks.txt.innerHTML = t;
}
// 던지는 순간: 명당 자리를 고정하고 기술 보정을 정해요
function aimOnRelease() {
  TH.cupMeter = TH.meter;
  TH.zones = zonesAllowed() ? ZN.list.map(z => ({ t: z.t, d: zoneDist(z.m), w: zoneHalf(z.t) })) : [];
  TH.style = curStyle();
  TH.heartZone = 0;
  TH.hop = 0;
  TH.extra = [];
  S.aim.used[TH.style.id] = 1;
}
// 물수제비: 튕길 때마다 동전을 주워요
function skipBounce(p, k) {
  const n = TH.style.hops;
  const i = Math.floor(k * n);
  if (i <= TH.hop || i >= n) return;
  TH.hop = i;
  const g = Math.max(10, incomePerSec() * 2);
  S.money += g;
  S.earned += g;
  burst(p.x, .5, p.z, 0xfacc15, 10, 4);
  floatAt('🪙 +' + money(g), p.x, 3, p.z, '#fde047', 20);
  sfx(900 + i * 200, .12, 'square', .04);
}
function comboMul() { return 1 + .15 * Math.min(10, Math.max(0, S.aim.combo - 1)); }
function zoneHit(z, d) {
  const T = ZONE_MAP[z.t], A = S.aim;
  A.hits++;
  A.combo++;
  A.best = Math.max(A.best, A.combo);
  MOD.luck *= (T.luck || 1) * (1 + Math.min(10, A.combo - 1) * .08);
  MOD.size *= T.size || 1;
  MOD.mut *= T.mut || 1;
  MOD.rank += T.rank || 0;
  if (T.heart) MOD.heart = 1;
  const g = Math.max(T.cash ? 100 : 20, incomePerSec() * (T.cash || 3)) * comboMul() * (1 + teamNow.finder + upLv('purse') * .2);
  threadGain(1 + (A.combo % 3 === 0 ? 1 : 0));
  S.money += g;
  S.earned += g;
  MOD.note = `${T.em} ${T.n} 명중${A.combo > 1 ? ' · ' + A.combo + '연속' : ''} · +${money(g)}`;
  const a = areaAt(d), key = a + '_' + z.t;
  if (!A.stamps[key]) {
    A.stamps[key] = 1;
    feed(`📮 새 명당 도장: ${AREAS[a].em} ${AREAS[a].n} ${T.em}`, T.c);
    if (AIM.ZONES.every(x => A.stamps[a + '_' + x.id])) {
      toast(`📮 ${AREAS[a].n} 도장 줄 완성! 행운 +3% 영구`, 3200);
      saveNow();
      award(3);
    }
  }
  banner(A.combo > 1 ? `${T.em} ${A.combo}연속!` : `${T.em} 명중!`, T.c, 1500);
  burst(TH.proj.x, 1, TH.proj.z, new THREE.Color(T.c).getHex(), 24, 7);
  starAdd(1);
  jingle();
  if (A.combo % 5 === 0) {
    A.fever = 4 + upLv('fever');
    bigJingle();
    setTimeout(() => toast('🔥 명당 피버! 다음 ' + (3 + upLv('fever')) + '번은 명당이 셋이고 더 넓어요', 3000), 600);
  }
}
function aimOnLand(d) {
  modReset();
  const st = TH.style || AIM.STYLES[0];
  MOD.luck = st.luck || 1;
  MOD.size = st.size || 1;
  MOD.mut = st.mut || 1;
  MOD.rank = st.rank || 0;
  MOD.twin = st.twin || 0;
  const list = TH.zones || [];
  let hit = null;
  for (const z of list) {
    const off = Math.abs(d - z.d);
    if (off <= z.w && (!hit || off < Math.abs(d - hit.d))) hit = z;
  }
  if (S.aim.fever > 0) S.aim.fever--;
  logThrow(d, hit);
  cupThrow(d, hit, TH.cupMeter);
  if (hit) zoneHit(hit, d);
  else if (list.length && !TH.auto) {
    if (S.aim.combo > 1) feed('💨 명당 연속이 ' + S.aim.combo + '에서 끊겼어요', '#cbd5e1');
    S.aim.combo = 0;
    const near = list.reduce((a, z) => (Math.abs(d - z.d) - z.w < Math.abs(d - a.d) - a.w ? z : a), list[0]);
    const gap = Math.abs(d - near.d) - near.w;
    if (gap < 1.2) floatAt('😮 아깝다! ' + gap.toFixed(1) + ' 스터드', TH.proj.x, 4, TH.proj.z, '#fde68a', 20);
  }
  TH.heartZone = MOD.heart;
}

/* =====================================================================
   81. 🤝 교감 타이밍 (먹는 동물을 쓰다듬어 친해져요)
   ===================================================================== */
const BOND = { el: null, ring: null, msg: null, dots: null, round: 0, t: 0, hearts: 0, tapped: false, wait: 0, any: false };
function bondBuild() {
  if (BOND.el) return;
  const el = document.createElement('div');
  el.id = 'bond';
  el.innerHTML = '<div class="bbox"><b class="bmsg"></b><div class="bstage"><i class="btarget"></i><i class="bring"></i><span class="bface"></span></div><div class="bdots"></div><button class="bskip">그냥 데려가기</button></div>';
  document.body.appendChild(el);
  BOND.el = el;
  BOND.ring = el.querySelector('.bring');
  BOND.msg = el.querySelector('.bmsg');
  BOND.dots = el.querySelector('.bdots');
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    if (e.target.classList.contains('bskip')) bondEnd();
    else bondTap();
  });
}
function bondWanted(an) {
  if (!S.aim.bondOn || !an || an.k === 'pumpkin' || CARN.on || (TH.auto && S.perk.auto)) return false;
  return !!TH.heartZone || an.r >= 3 || an.sz >= 2 || an.mu > 0 || !S.dex[an.a + '_' + an.r];
}
const bondScale = () => 2.3 - BOND.t * 1.35;
const bondSlack = () => (TH.heartZone ? .42 : .3) + upLv('calm') * .03;
function bondStart() {
  const an = TH.catchAn;
  if (!bondWanted(an)) return false;
  bondBuild();
  TH.st = 'bond';
  TH.fast = 1;
  Object.assign(BOND, { round: 0, t: 0, hearts: 0, tapped: false, wait: 0, any: false });
  BOND.el.querySelector('.bface').textContent = animalDef(an).em;
  BOND.msg.textContent = '🤝 분홍 원이 흰 원에 딱 맞을 때 눌러요!';
  BOND.el.classList.add('on');
  bondDots();
  return true;
}
function bondDots() {
  BOND.dots.textContent = [0, 1, 2].map(i => (i < BOND.hearts ? '❤️' : i < BOND.round ? '🖤' : '🤍')).join(' ');
}
function bondTap() {
  if (TH.st !== 'bond' || BOND.tapped || BOND.wait > 0 || BOND.t < .25) return;
  BOND.tapped = true;
  BOND.any = true;
  const off = Math.abs(bondScale() - 1);
  if (off <= bondSlack()) {
    BOND.hearts++;
    BOND.msg.textContent = off < bondSlack() / 2 ? '💖 완벽해요!' : '💗 좋아요!';
    sfx(880 + BOND.hearts * 220, .16, 'triangle', .07);
  } else {
    BOND.msg.textContent = bondScale() > 1 ? '조금 빨랐어요' : '조금 늦었어요';
    sfx(220, .14, 'square', .04);
  }
  BOND.wait = .45;
}
function bondStep(dt) {
  if (BOND.wait > 0) {
    BOND.wait -= dt;
    if (BOND.wait > 0) return;
    BOND.round++;
    bondDots();
    // 한 번도 안 누르면 바로 넘어가요
    if (BOND.round >= 3 || !BOND.any) return bondEnd();
    BOND.t = 0;
    BOND.tapped = false;
    return;
  }
  BOND.t += dt;
  const s = bondScale();
  BOND.ring.style.transform = `scale(${Math.max(.2, s).toFixed(3)})`;
  BOND.ring.style.borderColor = Math.abs(s - 1) <= bondSlack() ? '#fde047' : '#f472b6';
  if (s < .35) {
    if (!BOND.tapped) BOND.msg.textContent = '놓쳤어요';
    BOND.wait = .3;
  }
}
function bondEnd() {
  if (TH.st !== 'bond') return;
  BOND.el.classList.remove('on');
  const an = TH.catchAn, h = BOND.hearts;
  if (h > 0) {
    an.bond = h;
    S.aim.hearts += h;
    if (h === 3) S.aim.best3++;
    floatAt('❤️'.repeat(h) + ' 수입 +' + h * 8 + '%', TH.land.x, 5, TH.land.z, '#f9a8d4', 24);
  }
  finishCatch();
}
// 교감 3하트나 도시락 던지기는 친구 동물이 따라올 수 있어요
function friendCheck(an) {
  if (an.k === 'pumpkin') return null;
  const chance = MOD.twin + (an.bond === 3 ? (TH.heartZone ? .4 : .2) + upLv('friend') * .06 : 0);
  if (Math.random() >= chance) return null;
  const f = { id: uid(), a: an.a, r: an.r, sz: Math.random() < .3 ? 0 : 1, mu: 0 };
  S.caught++;
  S.dex[f.a + '_' + f.r] = (S.dex[f.a + '_' + f.r] || 0) + 1;
  traitGive(f);
  const placed = autoPlace(f);
  feed('👫 친구도 따라왔어요! ' + animalDef(f).em + ' ' + animalTitle(f), '#f9a8d4');
  return { f, placed };
}

/* =====================================================================
   82. 동물 성격
   ===================================================================== */
function traitGive(an) {
  if (an.tr || an.k === 'pumpkin') return;
  if (an.bond !== 3 && Math.random() > .65) return;
  const tot = AIM.TRAITS.reduce((s, t) => s + t.w, 0);
  let x = Math.random() * tot;
  for (const t of AIM.TRAITS) {
    x -= t.w;
    if (x <= 0) { an.tr = t.id; break; }
  }
  if (an.tr) S.aim.traits++;
}
const traitMul = an => (an.tr === 'busy' ? 1.15 : 1) * (1 + .08 * clamp(an.bond | 0, 0, 3));
function animalBadge(an) {
  const t = TRAIT_MAP[an.tr];
  const h = an.bond ? ' <span style="color:#f9a8d4">' + '♥'.repeat(clamp(an.bond | 0, 1, 3)) + '</span>' : '';
  return (t ? ' <span title="' + t.d + '">' + t.em + '</span>' : '') + h;
}
function catchExtraHtml(an) {
  const t = TRAIT_MAP[an.tr], out = [];
  if (MOD.note) out.push(`<span style="color:#fde047">${MOD.note}</span>`);
  if (t) out.push(`${t.em} <b>${t.n}</b> — ${t.d}`);
  if (an.bond) out.push(`❤️ 교감 ${an.bond} · 수입 +${an.bond * 8}%`);
  for (const x of TH.extra || []) out.push(`👫 친구 ${animalDef(x.f).em} ${esc(animalTitle(x.f))}도 왔어요`);
  return out.length ? `<p style="margin:4px 0;font-size:13px;line-height:1.6">${out.join('<br>')}</p>` : '';
}

/* =====================================================================
   83. 기지 팀 효과
   ===================================================================== */
const TEAM_KIND = {
  bird: an => animalDef(an).t === 'bird',
  sea: an => ['fish', 'octo', 'crab'].includes(animalDef(an).t),
  dino: an => animalDef(an).t === 'dino',
  hop: an => ['biped', 'hop', 'blob'].includes(animalDef(an).t),
  shiny: an => an.mu > 0,
  giants: an => an.sz >= 3,
  tiny: an => an.sz === 0,
  royal: an => an.r >= 7,
  bff: an => an.bond === 3
};
// 묶어서 세는 팀: home 은 가장 많은 한 지역, trip·shapes 는 서로 다른 종류 수
const TEAM_GROUP = { home: an => an.a, trip: an => an.a, shapes: an => animalDef(an).t };
function teamCount(T, list) {
  if (TEAM_KIND[T.by]) return list.filter(TEAM_KIND[T.by]).length;
  const n = {};
  for (const an of list) { const k = TEAM_GROUP[T.by](an); n[k] = (n[k] || 0) + 1; }
  return T.by === 'home' ? Math.max(0, ...Object.values(n)) : Object.keys(n).length;
}
function teamRefresh() {
  let cash = 0, lk = 0, lucky = 0, coach = 0, finder = 0;
  const active = {}, boss = {};
  for (const an of S.animals) {
    if (an.tr === 'boss') boss[an.a] = 1;
    else if (an.tr === 'lucky') lucky += .03;
    else if (an.tr === 'coach') coach += .04;
    else if (an.tr === 'finder') finder += .1;
  }
  for (const T of AIM.TEAMS) {
    if (teamCount(T, S.animals) < T.need) continue;
    active[T.id] = 1;
    cash += T.cash || 0;
    lk += T.luck || 0;
  }
  Object.assign(teamNow, { cash, luck: lk, lucky: Math.min(.15, lucky), coach: Math.min(.2, coach), finder: Math.min(.5, finder), boss, active });
}
const bossMul = an => (teamNow.boss[an.a] ? 1.05 : 1);
const teamBonusText = T => [T.cash ? '수입 +' + Math.round(T.cash * 100) + '%' : '', T.luck ? '행운 +' + Math.round(T.luck * 100) + '%' : ''].filter(Boolean).join(' · ');
// 팀을 이룰 동물을 기지와 보관함에서 골라요 (비싼 동물부터)
function teamPickMembers(T) {
  const all = S.animals.concat(S.store).sort((a, b) => baseIncome(b) - baseIncome(a));
  if (TEAM_KIND[T.by]) return all.filter(TEAM_KIND[T.by]).slice(0, T.need);
  if (T.by === 'home') {
    const n = {};
    for (const an of all) (n[an.a] = n[an.a] || []).push(an);
    const best = Object.values(n).filter(l => l.length >= T.need).sort((a, b) => baseIncome(b[0]) - baseIncome(a[0]))[0];
    return best ? best.slice(0, T.need) : [];
  }
  const seen = {}, out = [];
  for (const an of all) {
    const k = TEAM_GROUP[T.by](an);
    if (seen[k] || out.length >= T.need) continue;
    seen[k] = 1;
    out.push(an);
  }
  return out;
}
function teamFill(id) {
  const T = AIM.TEAMS.find(x => x.id === id);
  if (!T) return false;
  const want = teamPickMembers(T);
  if (want.length < T.need) { toast('아직 동물이 모자라요. 더 잡아 봐요!'); return false; }
  if (T.need > slotCap()) { toast('기지 칸이 ' + T.need + '개 필요해요'); return false; }
  for (const an of want) {
    if (S.animals.includes(an)) continue;
    S.store.splice(S.store.indexOf(an), 1);
    if (S.animals.length >= slotCap()) {
      // 팀원이 아닌 가장 약한 동물이 보관함으로 가요
      const out = S.animals.filter(x => !want.includes(x)).sort((a, b) => baseIncome(a) - baseIncome(b))[0];
      S.animals.splice(S.animals.indexOf(out), 1);
      S.store.push(out);
    }
    S.animals.push(an);
  }
  rebuildPlot();
  saveNow();
  jingle();
  toast(T.em + ' ' + T.n + ' 완성! ' + teamBonusText(T), 2800);
  return true;
}
function renderTeams() {
  teamRefresh();
  const all = S.animals.concat(S.store);
  let h = `<div class="stats"><span>🤝 켜진 팀 ${Object.keys(teamNow.active).length}/${AIM.TEAMS.length}</span><span>💵 팀 수입 +${Math.round(teamNow.cash * 100)}%</span><span>🍀 팀 행운 +${Math.round((teamNow.luck + teamNow.lucky) * 100)}%</span></div>`;
  h += '<p style="font-size:12px;opacity:.85;text-align:center;margin:2px 0">기지에 함께 있으면 보너스가 켜져요. 동물 하나가 여러 팀에 들 수 있어요</p>';
  for (const T of AIM.TEAMS) {
    const on = teamNow.active[T.id], now = Math.min(T.need, teamCount(T, S.animals));
    const can = !on && T.need <= slotCap() && teamCount(T, all) >= T.need;
    h += `<div class="row" style="${on ? 'box-shadow:inset 0 0 0 2px #4ade80' : ''}"><div class="em">${T.em}</div><div class="tx"><b>${T.n} <span style="color:#fde68a">${now}/${T.need}</span></b><small>${T.d} · ${teamBonusText(T)}</small></div>
      <button class="${on ? 'dis' : can ? 'eq' : 'dis'}" data-team="${T.id}">${on ? '✅ 켜짐' : can ? '모으기' : '부족'}</button></div>`;
  }
  return h;
}

/* =====================================================================
   84. 던지기 기술 · 명당 도장판 창
   ===================================================================== */
let styleTab = 'style';
function statVal(k) {
  const A = S.aim;
  switch (k) {
    case 'foods': return Object.keys(S.foods).length;
    case 'area': return S.bestArea;
    case 'dex': return Object.keys(S.dex).length;
    case 'slots': return S.slotUp;
    case 'styles': return Object.keys(A.used).length;
    case 'stamps': return stampCount();
    case 'rows': return stampRows();
    case 'combo': return A.best;
    case 'wishes': return A.wishDone;
    case 'teams': return Object.keys(teamNow.active).length;
    case 'hits': case 'hearts': case 'best3': case 'traits': return A[k];
    default: return S[k] || 0;
  }
}
const NEED_NAME = { throws: '던지기', perfects: '완벽한 던지기', hits: '명당 명중', combo: '명당 연속', caught: '잡은 동물' };
const styleOpen = s => !s.need || !!S.aim.seen[s.id] || statVal(s.need.k) >= s.need.v;
function pickStyle(id) {
  const s = STYLE_MAP[id];
  if (!s || !styleOpen(s) || TH.st !== 'idle') return false;
  S.aim.style = id;
  S.aim.used[id] = 1;
  styleBtnText();
  saveNow();
  toast(s.em + ' ' + s.n + ' 준비!');
  return true;
}
function renderStyle() {
  const tabs = [['style', '🤾 던지기 기술'], ['stamp', '📮 도장판'], ['craft', '🧵 장갑'], ['cup', '🏆 대회'], ['log', '📈 기록'], ['opt', '⚙️ 설정']];
  let h = `<div class="tabs">${tabs.map(([k, n]) => `<button data-yt="${k}" class="${styleTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (styleTab === 'style') {
    for (const s of AIM.STYLES) {
      const open = styleOpen(s), on = S.aim.style === s.id;
      const lock = open ? '' : `<br>🔒 ${NEED_NAME[s.need.k]} ${Math.min(s.need.v, statVal(s.need.k))}/${s.need.v}`;
      h += `<div class="row" style="${open ? '' : 'opacity:.6'}"><div class="em">${s.em}</div><div class="tx"><b>${s.n}</b><small>${s.d}${lock}</small></div><button data-style="${s.id}" class="${on || !open ? 'dis' : 'eq'}">${on ? '사용 중' : open ? '고르기' : '잠김'}</button></div>`;
    }
  } else if (styleTab === 'stamp') {
    h += `<div class="stats"><span>📮 ${stampCount()}/${NA * AIM.ZONES.length}</span><span>🍀 완성 줄 ${stampRows()} · 행운 +${stampRows() * 3}%</span><span>🎯 명중 ${fmtInt(S.aim.hits)} · 최고 ${S.aim.best}연속</span></div>`;
    h += AIM.ZONES.map(z => `<div style="font-size:12px;margin:2px 0">${z.em} <b style="color:${z.c}">${z.n}</b> · ${z.d}</div>`).join('');
    for (let a = 0; a <= Math.min(NA - 1, S.bestArea + 1); a++) {
      const full = AIM.ZONES.every(z => S.aim.stamps[a + '_' + z.id]);
      h += `<div class="stamprow${full ? ' full' : ''}"><b>${AREAS[a].em} ${AREAS[a].n}</b>${AIM.ZONES.map(z => `<span class="${S.aim.stamps[a + '_' + z.id] ? 'got' : ''}">${z.em}</span>`).join('')}</div>`;
    }
  } else if (styleTab === 'craft') h += renderCraft();
  else if (styleTab === 'cup') h += renderCup();
  else if (styleTab === 'log') h += renderLog();
  else {
    h += `<div class="row"><div class="em">🎯</div><div class="tx"><b>착지 명당</b><small>게이지의 색 띠를 맞히면 보너스</small></div><button data-opt="zonesOn" class="eq">${S.aim.zonesOn ? '켜짐' : '꺼짐'}</button></div>`;
    h += `<div class="row"><div class="em">🤝</div><div class="tx"><b>교감 타이밍</b><small>동물이 먹을 때 쓰다듬기 놀이</small></div><button data-opt="bondOn" class="eq">${S.aim.bondOn ? '켜짐' : '꺼짐'}</button></div>`;
  }
  const body = $('styleBody');
  body.innerHTML = h;
  body.querySelectorAll('[data-yt]').forEach(b => { b.onclick = () => { styleTab = b.dataset.yt; renderStyle(); }; });
  body.querySelectorAll('[data-up]').forEach(b => { b.onclick = () => { if (buyUp(b.dataset.up)) renderStyle(); }; });
  const go = $('cupGo');
  if (go) go.onclick = () => { if (!CUP.on) cupStart(); else { cupQuit(); renderStyle(); } };
  body.querySelectorAll('[data-style]').forEach(b => { b.onclick = () => { if (pickStyle(b.dataset.style)) closeAll(); }; });
  body.querySelectorAll('[data-opt]').forEach(b => { b.onclick = () => { S.aim[b.dataset.opt] = S.aim[b.dataset.opt] ? 0 : 1; saveNow(); renderStyle(); }; });
}
const styleBtn = (() => {
  const b = document.createElement('button');
  b.id = 'styleBtn';
  b.onclick = () => openPanel('Style');
  const row = document.createElement('div');
  row.id = 'throwRow';
  row.appendChild(b);
  row.appendChild(superBtn);
  $('throwWrap').insertBefore(row, $('throwWrap').firstChild);
  return b;
})();
function styleBtnText() { styleBtn.textContent = curStyle().em + ' 기술'; }
function styleUnlockCheck() {
  for (const s of AIM.STYLES) {
    if (!s.need || S.aim.seen[s.id] || statVal(s.need.k) < s.need.v) continue;
    S.aim.seen[s.id] = 1;
    feed('🔓 새 던지기 기술: ' + s.em + ' ' + s.n + ' (기술 버튼)', '#fde047');
    sfx(1400, .18);
  }
}

/* =====================================================================
   85. 🎯 목표 길잡이
   ===================================================================== */
const GOALS = AIM.GOALS.flatMap((ch, ci) => ch.list.map((g, i) => Object.assign({ ci, i }, g)));
const curGoal = () => GOALS[S.aim.goal] || null;
const goalDone = g => !!g && statVal(g.k) >= g.v;
function goalReward(g) {
  const ch = AIM.GOALS[g.ci];
  return Math.max(ch.min, incomePerSec() * ch.sec);
}
function claimGoal() {
  const g = curGoal();
  if (!goalDone(g)) return false;
  const pay = goalReward(g), ch = AIM.GOALS[g.ci], last = g.i === ch.list.length - 1;
  S.aim.goal++;
  S.money += pay;
  S.earned += pay;
  if (last) {
    S.luckUntil = Math.max(Date.now(), S.luckUntil) + 600000;
    S.luckMul = Math.max(S.luckMul, 2);
  }
  saveNow();
  if (last) {
    award(4);
    banner(ch.em + ' ' + ch.n + ' 완료!', '#fde047', 2800);
    toast('🍀 행운 2배 10분 · 💵 ' + money(pay), 3000);
    bigJingle();
  } else {
    toast('🎯 목표 달성! 💵 ' + money(pay));
    jingle();
  }
  return true;
}
function goalGo(go) {
  closeAll();
  if (TH.st !== 'idle') return;
  if (go === 'throw') { if (P.onBar !== null) stopTrain(); P.x = STAGE.x; P.z = STAGE.z + 6; cam.yaw = 0; toast('🥕 오른쪽 아래 던지기 버튼을 눌러요'); }
  else if (go === 'train') startTrain();
  else if (go === 'shop') openPanel('Shop', 'food');
  else if (go === 'plot') openPanel('Shop', 'plot');
  else if (go === 'shop-bar') openPanel('Shop', 'bar');
  else if (go === 'style' || go === 'stamp') { styleTab = go; openPanel('Style'); }
  else if (go === 'team' || go === 'base') { baseTab = go; openPanel('Base'); }
  else if (go === 'dex') openPanel('Dex');
  else if (go === 'menu') openPanel('Menu');
}
function renderGoal() {
  teamRefresh();
  const g = curGoal();
  const ci = g ? g.ci : AIM.GOALS.length - 1;
  let h = `<div class="stats"><span>🎯 ${S.aim.goal}/${GOALS.length} 달성</span><span>📚 ${ci + 1}장 · ${AIM.GOALS[ci].em} ${AIM.GOALS[ci].n}</span></div>`;
  if (!g) h += '<p style="text-align:center;font-size:16px">👑 모든 목표를 이뤘어요! 전설의 사육사예요.</p>';
  for (const x of GOALS.filter(q => q.ci === ci)) {
    const idx = GOALS.indexOf(x), done = idx < S.aim.goal, now = idx === S.aim.goal;
    const val = Math.min(x.v, statVal(x.k));
    const prog = x.k === 'area' ? (val >= x.v ? '도착' : '아직') : fmtInt(val) + '/' + fmtInt(x.v);
    let btn = `<button class="dis">${done ? '✅' : '다음'}</button>`;
    if (now) btn = goalDone(x) ? `<button id="goalGet">받기 ${money(goalReward(x))}</button>` : `<button class="eq" data-go="${x.go}">바로가기</button>`;
    h += `<div class="row" style="${now ? 'box-shadow:inset 0 0 0 2px #fde047' : done ? 'opacity:.55' : 'opacity:.8'}"><div class="em">${done ? '✅' : now ? '🎯' : '🔒'}</div><div class="tx"><b>${x.t}</b><small>${now ? x.h + ' · ' : ''}${done ? '완료' : prog}</small></div>${btn}</div>`;
  }
  h += '<p style="font-size:12px;opacity:.8;text-align:center">한 장을 모두 끝내면 🍀 행운 2배 10분과 특별 보상!</p>';
  $('goalBody').innerHTML = h;
  const get = $('goalGet');
  if (get) get.onclick = () => { if (claimGoal()) renderGoal(); };
  $('goalBody').querySelectorAll('[data-go]').forEach(b => { b.onclick = () => goalGo(b.dataset.go); });
}
const goalHud = (() => {
  const d = document.createElement('div');
  d.className = 'chip';
  d.id = 'goalChip';
  d.onclick = () => openPanel('Goal');
  $('hud').insertBefore(d, $('foodChip'));
  return d;
})();
const comboHud = (() => {
  const d = document.createElement('div');
  d.className = 'chip';
  d.id = 'comboChip';
  d.onclick = () => { styleTab = 'stamp'; openPanel('Style'); };
  $('hud').appendChild(d);
  return d;
})();
function goalHudUpdate() {
  const g = curGoal();
  // 처음 안내가 끝난 뒤에 보여 줘요 (설명이 두 개면 헷갈려요)
  const show = !!g && (S.tut || 0) >= TUT.length;
  goalHud.style.display = show ? 'block' : 'none';
  if (show) {
    const done = goalDone(g);
    const prog = g.k === 'area' ? '' : ' <span>' + fmtN(Math.min(g.v, statVal(g.k))) + '/' + fmtN(g.v) + '</span>';
    const html = done ? '✅ <b>목표 달성!</b> 눌러서 보상 받기' : '🎯 ' + g.t + prog;
    if (goalHud.innerHTML !== html) goalHud.innerHTML = html;
    goalHud.classList.toggle('done', done);
  }
  const A = S.aim;
  const text = A.fever > 0 ? `🔥 명당 피버 ${A.fever}번 · ${A.combo}연속` : A.combo > 1 ? `🎯 명당 ${A.combo}연속 · 보상 ×${comboMul().toFixed(2)}` : '';
  comboHud.style.display = text ? 'block' : 'none';
  if (comboHud.textContent !== text) comboHud.textContent = text;
}

/* =====================================================================
   86. 명당 · 교감 · 목표 연결 (시작 · 매 프레임)
   ===================================================================== */
// 높은 화면에서는 왼쪽 빠른 버튼을 정보 칩 바로 아래로 내려요
function placeSideBox() {
  if (innerHeight < 520) return;
  const top = Math.max(330, Math.round($('hud').getBoundingClientRect().bottom) + 8) + 'px';
  if (sideBox.style.top !== top) sideBox.style.top = top;
}
let aimT = 0;
function updateAim(dt, t) {
  updateZones3d(t);
  updateWish(t);
  document.body.classList.toggle('throwing', TH.st !== 'idle');
  document.body.classList.toggle('bonding', TH.st === 'bond');
  aimT -= dt;
  if (aimT > 0) return;
  aimT = .4;
  teamRefresh();
  placeSideBox();
  wishCheck();
  wishModel();
  wishHudUpdate();
  styleUnlockCheck();
  goalHudUpdate();
  if (TH.st === 'idle' && zonesAllowed() && !ZN.list.length) rollZones();
}
function aimBoot() {
  modReset();
  teamRefresh();
  // 예전 저장은 이미 채운 조건의 기술을 조용히 열어 둬요
  for (const s of AIM.STYLES) if (s.need && statVal(s.need.k) >= s.need.v) S.aim.seen[s.id] = 1;
  rollZones();
  styleBtnText();
  goalHudUpdate();
}

/* =====================================================================
   87. 🧵 장갑 공방 (명당을 맞히고 얻은 실로 던지기 장갑을 꿰매요)
   ===================================================================== */
const upLv = id => clamp(S.aim.up[id] | 0, 0, UP_MAP[id].max);
const upPrice = id => UP_MAP[id].cost * (upLv(id) + 1);
function threadGain(n) {
  S.aim.thread += n;
  floatAt('🧵 +' + n, TH.proj.x + 4, 2.5, TH.proj.z, '#c4b5fd', 18);
}
function buyUp(id) {
  const U2 = UP_MAP[id];
  if (!U2 || upLv(id) >= U2.max) return false;
  const price = upPrice(id);
  if (S.aim.thread < price) { toast('🧵 실이 모자라요 (' + price + '개 필요). 명당을 맞혀 모아요'); sfx(160, .15, 'square'); return false; }
  S.aim.thread -= price;
  S.aim.up[id] = upLv(id) + 1;
  saveNow();
  jingle();
  toast(U2.em + ' ' + U2.n + ' ' + upLv(id) + '단계!');
  return true;
}
function renderCraft() {
  let h = `<div class="stats"><span>🧵 실 ${fmtInt(S.aim.thread)}</span><span>명중 1번에 1개 · 연속 3번마다 +1</span></div>`;
  for (const u of AIM.GLOVE) {
    const lv = upLv(u.id), max = lv >= u.max;
    h += `<div class="row"><div class="em">${u.em}</div><div class="tx"><b>${u.n} <span style="color:#fde68a">${'●'.repeat(lv)}${'○'.repeat(u.max - lv)}</span></b><small>${u.d}</small></div><button data-up="${u.id}" class="${max || S.aim.thread < upPrice(u.id) ? 'dis' : ''}">${max ? '완성' : '🧵 ' + upPrice(u.id)}</button></div>`;
  }
  return h;
}

/* =====================================================================
   88. 🏆 명당 대회 (8번 던져 점수 겨루기 · 상은 하루 한 번)
   ===================================================================== */
const CUP = { on: false, n: 0, score: 0, combo: 0, hits: 0, marks: [] };
const CUP_N = 8;
// 오늘의 상대 점수는 날짜로 정해요 (같은 날에는 누구나 같아요)
function cupRivals() {
  let seed = 0;
  for (const c of today()) seed = (seed * 31 + c.charCodeAt(0)) % 100003;
  const next = () => (seed = (seed * 137 + 187) % 100003) / 100003;
  return AIM.RIVALS.map(r => ({ name: r.n, em: r.em, score: Math.round((r.base + next() * r.spread) / 10) * 10 }));
}
const cupMedal = score => AIM.MEDALS.reduce((m, x) => (score >= x.v ? x : m), null);
function cupStart() {
  if (TH.st !== 'idle' || TRIAL.on || CARN.on) return false;
  if (!S.aim.zonesOn) { S.aim.zonesOn = 1; toast('착지 명당을 다시 켰어요'); }
  if (S.throws < 1) { toast('먼저 먹이를 한 번 던져 봐요!'); return false; }
  closeAll();
  if (P.onBar !== null) stopTrain();
  TH.auto = false;
  SUPER.active = false;
  Object.assign(CUP, { on: true, n: 0, score: 0, combo: 0, hits: 0, marks: [] });
  rollZones();
  banner('🏆 명당 대회 시작!', '#fde047', 2000);
  toast('8번 던져요. 띠 가운데일수록, 연속일수록 점수가 커요', 3200);
  cupHudUpdate();
  bigJingle();
  return true;
}
function cupThrow(d, hit, meter) {
  if (!CUP.on || TRIAL.on) return;
  let pt = 0;
  if (hit) {
    CUP.combo++;
    CUP.hits++;
    const aim = 1 - clamp(Math.abs(d - hit.d) / hit.w, 0, 1);
    pt = Math.round((100 + aim * 60) * (1 + (CUP.combo - 1) * .15));
  } else CUP.combo = 0;
  if (meter >= 19) pt += 20;
  CUP.n++;
  CUP.score += pt;
  CUP.marks.push(hit ? ZONE_MAP[hit.t].em : '▫️');
  floatAt('🏆 +' + pt, TH.proj.x - 4, 5, TH.proj.z, '#fde047', 26);
  cupHudUpdate();
}
function cupFinish() {
  CUP.on = false;
  const c = S.aim.cup, score = CUP.score, medal = cupMedal(score);
  const best = score > c.best;
  c.best = Math.max(c.best, score);
  c.played++;
  const fresh = c.day !== today();
  let reward = '';
  if (medal) c.medals[medal.id] = (c.medals[medal.id] | 0) + 1;
  if (fresh && medal) {
    c.day = today();
    const pay = Math.max(medal.min, incomePerSec() * medal.sec);
    S.money += pay;
    S.earned += pay;
    S.aim.thread += medal.thread;
    saveNow();
    if (medal.rb) award(medal.rb);
    reward = `💵 ${money(pay)} · 🧵 ${medal.thread}` + (medal.rb && inFrame ? ` · 💎 ${medal.rb}` : '');
  }
  saveNow();
  cupHudUpdate();
  const table = cupRivals().concat([{ name: (user && user.name) || '나', em: '⭐', score, me: true }]).sort((a, b) => b.score - a.score);
  $('catchCard').innerHTML = `<div class="big">${medal ? medal.em : '🏆'}</div><h2>${score}점${best ? ' · 새 기록!' : ''}</h2>
    <p style="margin:4px 0">${CUP.marks.join(' ')} · 명중 ${CUP.hits}/${CUP_N}</p>
    ${table.map((r, i) => `<div class="row" style="${r.me ? 'box-shadow:inset 0 0 0 2px #fde047' : ''}"><div class="em">${['🥇', '🥈', '🥉'][i] || i + 1}</div><div class="tx"><b>${r.em} ${esc(r.name)}</b></div><b>${r.score}점</b></div>`).join('')}
    <p style="font-size:13px">${reward ? '🎁 ' + reward : medal ? '오늘의 상은 이미 받았어요. 기록에 도전해요!' : AIM.MEDALS[0].v + '점부터 메달을 받아요'}</p>
    <div class="ccbtns"><button class="btn g" id="cupOk">확인</button></div>`;
  $('ovInfo').classList.add('on');
  $('cupOk').onclick = () => $('ovInfo').classList.remove('on');
  if (medal) bigJingle(); else jingle();
}
function cupQuit() {
  if (!CUP.on) return;
  CUP.on = false;
  cupHudUpdate();
  toast('대회를 그만뒀어요');
}
function renderCup() {
  const c = S.aim.cup;
  let h = `<div class="stats"><span>🏆 최고 ${c.best}점</span><span>참가 ${c.played}번</span>${AIM.MEDALS.map(m => `<span>${m.em} ${c.medals[m.id] | 0}</span>`).join('')}</div>`;
  h += `<p style="font-size:13px;text-align:center;line-height:1.6">${CUP_N}번 던져요. 명당 명중 100~160점, 연속이면 한 번에 +15%, 완벽 +20점.<br>명당은 3개씩 나와요. 상은 하루에 한 번, 처음 메달을 딸 때 받아요.</p>`;
  h += AIM.MEDALS.map(m => `<div class="row"><div class="em">${m.em}</div><div class="tx"><b>${m.n} · ${m.v}점</b><small>💵 수입 ${fmtTime(m.sec)}치 · 🧵 ${m.thread}${m.rb ? ' · 💎 ♦ ' + m.rb : ''}</small></div></div>`).join('');
  h += '<h3>오늘의 상대</h3>';
  h += cupRivals().sort((a, b) => b.score - a.score).map(r => `<div class="row"><div class="em">${r.em}</div><div class="tx"><b>${r.name}</b></div><b>${r.score}점</b></div>`).join('');
  h += `<button class="btn ${CUP.on ? 'r' : 'y'}" id="cupGo">${CUP.on ? '대회 그만하기' : c.day === today() ? '다시 도전 (오늘 상 받음)' : '대회 시작!'}</button>`;
  return h;
}
const cupHud = (() => {
  const d = document.createElement('div');
  d.className = 'chip';
  d.id = 'cupChip';
  d.onclick = () => { styleTab = 'cup'; openPanel('Style'); };
  $('hud').insertBefore(d, $('goalChip'));
  return d;
})();
function cupHudUpdate() {
  cupHud.style.display = CUP.on ? 'block' : 'none';
  if (CUP.on) cupHud.textContent = `🏆 대회 ${Math.min(CUP_N, CUP.n + 1)}/${CUP_N} · ${CUP.score}점`;
}

/* =====================================================================
   89. 📈 던지기 기록 (최근 던지기 · 지역 기록 · 기술별 명중률)
   ===================================================================== */
const LOG_N = 24;
function logThrow(d, hit) {
  const A = S.aim, id = (TH.style || AIM.STYLES[0]).id, a = areaAt(d);
  A.log.push([Math.round(d), hit ? hit.t : '', id]);
  while (A.log.length > LOG_N) A.log.shift();
  const st = A.byStyle[id] || (A.byStyle[id] = [0, 0]);
  st[0]++;
  if (hit) st[1]++;
  A.areaBest[a] = Math.max(A.areaBest[a] || 0, Math.round(d));
}
function renderLog() {
  const A = S.aim;
  if (!A.log.length) return '<p style="text-align:center;opacity:.85">아직 기록이 없어요. 먹이를 던져 봐요!</p>';
  const top = Math.max(...A.log.map(x => x[0]));
  const hits = A.log.filter(x => x[1]).length;
  const avg = A.log.reduce((s, x) => s + x[0], 0) / A.log.length;
  let h = `<div class="stats"><span>📏 최고 ${fmtInt(S.best)}</span><span>평균 ${fmtInt(avg)}</span><span>🎯 최근 ${A.log.length}번 중 ${hits}번 명중</span></div>`;
  h += '<div class="logbars">' + A.log.map(([d, z]) => `<span title="${d}" style="height:${Math.max(6, d / top * 100)}%;background:${z ? ZONE_MAP[z].c : '#64748b'}">${z ? ZONE_MAP[z].em : ''}</span>`).join('') + '</div>';
  h += '<p style="font-size:12px;opacity:.8;margin:2px 0;text-align:center">← 예전 · 색 막대는 명당 명중 · 최근 →</p><h3>기술별 명중률</h3>';
  for (const s of AIM.STYLES) {
    const st = A.byStyle[s.id];
    if (!st) continue;
    const pct = Math.round(st[1] / st[0] * 100);
    h += `<div class="row"><div class="em">${s.em}</div><div class="tx"><b>${s.n}</b><div class="xp"><i style="width:${pct}%"></i></div><small>${fmtInt(st[0])}번 · 명중 ${fmtInt(st[1])}번 (${pct}%)</small></div></div>`;
  }
  h += '<h3>지역별 가장 먼 착지</h3><div class="stats">';
  h += Object.keys(A.areaBest).filter(a => AREAS[a]).map(a => `<span>${AREAS[a].em} ${fmtInt(A.areaBest[a])}</span>`).join('');
  return h + '</div>';
}
function mergeAimMore(s, d) {
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const num = v => (typeof v === 'number' && isFinite(v) && v > 0 ? Math.floor(v) : 0);
  s.thread = num(d.thread);
  s.wishAt = num(d.wishAt);
  s.wishDone = num(d.wishDone);
  const w = d.wish;
  if (w && typeof w === 'object' && ANIMALS[w.a] && ANIMALS[w.a][w.r - 1] && FOODS[w.f]) s.wish = { a: w.a | 0, r: w.r | 0, f: w.f | 0, m: clamp(num(w.m), 2, 18), left: clamp(num(w.left), 1, 9) };
  for (const u of AIM.GLOVE) if (obj(d.up)[u.id]) s.up[u.id] = Math.min(u.max, num(d.up[u.id]));
  const c = obj(d.cup);
  s.cup = { best: num(c.best), played: num(c.played), day: typeof c.day === 'string' ? c.day : '', medals: Object.assign({}, obj(c.medals)) };
  s.log = (Array.isArray(d.log) ? d.log : []).filter(x => Array.isArray(x) && x[0] > 0 && (!x[1] || ZONE_MAP[x[1]])).slice(-LOG_N);
  for (const id in obj(d.byStyle)) if (STYLE_MAP[id] && Array.isArray(d.byStyle[id])) s.byStyle[id] = [num(d.byStyle[id][0]), num(d.byStyle[id][1])];
  for (const a in obj(d.areaBest)) if (AREAS[a]) s.areaBest[a] = num(d.areaBest[a]);
  return s;
}

/* =====================================================================
   90. 💭 동물의 부탁 (먹고 싶은 먹이를 그 지역에 던져 주면 꼭 따라와요)
   ===================================================================== */
const WISH_TRIES = 4, WISH_WAIT = 5;
const WISH = { m: null, key: '' };
// 부탁 자리도 명당처럼 게이지 눈금(m)으로 기억해서 언제나 닿을 수 있어요
const wishDist = w => zoneDist(w.m);
const wishHalf = () => 2.8 * (1 + upLv('wide') * .08);
function wishValid(w) {
  return !!w && !!ANIMALS[w.a] && !!ANIMALS[w.a][w.r - 1] && !!FOODS[w.f] && !!S.foods[w.f] && w.left > 0 && w.m >= 0 && areaAt(wishDist(w) + 20) >= w.a && areaAt(wishDist(w)) - w.a <= 2;
}
function wishMake() {
  const m = Math.round(rnd(3, 17));
  const owned = Object.keys(S.foods).filter(id => S.foods[id] && FOODS[id]).map(Number);
  const r = Math.random() < .15 ? ri(6, 7) : ri(2, 5);
  return { a: areaAt(zoneDist(m)), r, f: pick(owned), m, left: WISH_TRIES };
}
const wishName = w => ANIMALS[w.a][w.r - 1].em + ' ' + ANIMALS[w.a][w.r - 1].n;
// 던진 횟수가 차면 새 부탁이 생겨요 (처음 몇 번은 던지기에 익숙해지도록 쉬어요)
function wishCheck() {
  if (S.aim.wish && !wishValid(S.aim.wish)) S.aim.wish = null;
  if (S.aim.wish || S.throws < 6 || S.throws - S.aim.wishAt < WISH_WAIT || TH.st !== 'idle' || CUP.on) return;
  const w = (S.aim.wish = wishMake());
  feed(`💭 ${wishName(w)}: "${FOODS[w.f].em} ${FOODS[w.f].n} 먹고 싶어!" (게이지 ${w.m} 근처)`, '#fbcfe8');
  sfx(1100, .1);
  setTimeout(() => sfx(1480, .14), 110);
}
// 착지했을 때: 부탁을 들어줬으면 그 동물이 와요
function wishLand(d, food) {
  const w = S.aim.wish;
  if (!w || CUP.on) return null;
  const gap = d - wishDist(w);
  if (Math.abs(gap) > wishHalf() || food.id !== w.f) {
    w.left--;
    if (food.id === w.f) floatAt(gap < 0 ? '💭 조금 더 멀리!' : '💭 조금 더 가까이!', TH.land.x, 6, TH.land.z, '#fbcfe8', 22);
    if (w.left <= 0) {
      feed(`💨 ${wishName(w)}이(가) 기다리다 돌아갔어요`, '#cbd5e1');
      S.aim.wish = null;
      S.aim.wishAt = S.throws;
    }
    return null;
  }
  S.aim.wish = null;
  S.aim.wishAt = S.throws;
  S.aim.wishDone++;
  const five = S.aim.wishDone % 5 === 0;
  const pay = Math.max(100, incomePerSec() * 40);
  S.money += pay;
  S.earned += pay;
  S.aim.thread += five ? 6 : 2;
  banner('💞 부탁 성공!', '#f9a8d4', 2000);
  toast(`💵 ${money(pay)} · 🧵 ${five ? 6 : 2} · 부탁 ${S.aim.wishDone}번 성공`, 3000);
  bigJingle();
  // 부탁한 동물은 교감 놀이가 꼭 나오고, 가끔 반짝이는 모습으로 와요
  TH.heartZone = 1;
  MOD.note = (MOD.note ? MOD.note + ' · ' : '') + '💞 부탁한 동물';
  const sz = Math.random() < .2 ? 2 : 1;
  const mu = Math.random() < .08 * (MOD.mut || 1) ? 1 : 0;
  return { id: uid(), a: w.a, r: w.r, sz, mu };
}
function wishUse() {
  const w = S.aim.wish;
  if (!w || TH.st !== 'idle') return false;
  S.food = w.f;
  setHandFood();
  updateHud(true);
  toast(`${FOODS[w.f].em} ${FOODS[w.f].n}을(를) 들었어요 · 게이지의 💭 자리(${w.m})에서 멈춰요`, 3600);
  return true;
}
const wishHud = (() => {
  const d = document.createElement('div');
  d.className = 'chip';
  d.id = 'wishChip';
  d.onclick = wishUse;
  $('hud').insertBefore(d, $('comboChip'));
  return d;
})();
// 부탁한 동물은 그 지역 길가에서 기다려요
function wishModel() {
  const w = S.aim.wish;
  const key = w ? w.a + '_' + w.r + '_' + w.f : '';
  // 레벨이나 바람이 바뀌면 기다리는 자리도 따라 옮겨요
  if (WISH.m && w) WISH.m.position.z = -wishDist(w);
  if (key === WISH.key) return;
  WISH.key = key;
  if (WISH.m) { dropObj(WISH.m); WISH.m = null; }
  if (!w) return;
  const m = buildAnimal(ANIMALS[w.a][w.r - 1], { scale: 1.2 });
  const bubble = label('💭 ' + FOODS[w.f].em + ' 주세요!', '#831843', 7, 'rgba(252,231,243,.95)');
  bubble.scale.multiplyScalar(1 / m.userData.scale);
  bubble.position.y = (m.userData.top || 1.8) + 2.2 / m.userData.scale;
  m.add(bubble);
  m.position.set(-LANE_W / 2 - 2, 0, -wishDist(w));
  m.rotation.y = -Math.PI / 2;
  scene.add(m);
  WISH.m = m;
}
function updateWish(t) {
  if (!WISH.m) return;
  WISH.m.visible = Math.abs(WISH.m.position.z - camera.position.z) < 420 && TH.st !== 'lure' && TH.st !== 'eat';
  if (WISH.m.visible) {
    animIdle(WISH.m.userData, t);
    WISH.m.userData.body.position.y = Math.abs(Math.sin(t * 3)) * .25;
  }
}
function wishHudUpdate() {
  const w = S.aim.wish;
  const show = !!w && !CUP.on;
  wishHud.style.display = show ? 'block' : 'none';
  if (!show) return;
  const html = `💭 ${wishName(w)} · ${FOODS[w.f].em} 게이지 ${w.m} <span>(${w.left}번)</span>${S.food === w.f ? ' ✔' : ' · 눌러서 들기'}`;
  if (wishHud.innerHTML !== html) wishHud.innerHTML = html;
}

/* =====================================================================
   91. 메모리 정리 (지운 3D 물체의 글씨 그림과 재료를 돌려줘요)
   ===================================================================== */
let cachedMats = null;
function freeObj(o) {
  if (!cachedMats) cachedMats = new Set();
  if (cachedMats.size !== Object.keys(matCache).length + 2) cachedMats = new Set([...Object.values(matCache), blackM, whiteM]);
  o.traverse(x => {
    if (x.isSprite) {
      if (x.material.map) x.material.map.dispose();
      x.material.dispose();
    } else if (x.isMesh && !cachedMats.has(x.material)) {
      rainbowMats.delete(x.material);
      x.material.dispose();
    }
  });
}
function dropObj(o) {
  if (!o) return;
  if (o.parent) o.parent.remove(o);
  freeObj(o);
}

/* =====================================================================
   31. 메인 루프
   ===================================================================== */
let last = performance.now(), gt = 0, showT = 0;
function update(dt) {
  gt += dt;
  if (!ready) return;
  updatePlayer(dt);
  updateThrow(dt);
  updateCarnival(dt, gt);
  updateTrain(dt);
  updateIncome(dt);
  updatePlotAnimals(dt, gt);
  updateWild(dt, gt);
  updateBots(dt);
  updateHelpers(dt, gt);
  updateLegend(dt, gt);
  updateWeather(dt);
  updateEvent(dt);
  updateGifts(dt);
  updateTut(dt);
  updateMusic(dt);
  updateWheel(dt);
  updateRings(dt);
  updateExpBtn(dt);
  updateCandy(dt);
  updateDayNight(dt);
  updateIncHist(dt);
  updateMailBtn(dt);
  updateLab(dt);
  updateChal(dt);
  updateTips(dt);
  updateVisitor(dt);
  updateAdv(dt, gt);
  updateWildlife(dt);
  updateTown(dt);
  updateAim(dt, gt);
  animShowcase(gt);
  showT -= dt;
  if (showT <= 0) { showT = 3; updateShowcase(); }
  updatePreview(gt);
  updateTrades(dt);
  updateFx(dt);
  updateFloaters(dt);
  updateDecoAnim(gt);
  updateRainbow(gt);
  updateCamera(dt);
  rebAltar.userData.gem.rotation.y = gt;
  rebAltar.userData.gem.position.y = 4.5 + Math.sin(gt * 2) * .3;
  updateHud();
  updateCtx();
  if (performance.now() - lastSave > 20000) saveNow();
  rankT -= dt;
  if (rankT <= 0) { rankT = 60; submitRank(); }
}
function loop(now) {
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
  last = now;
  try { update(dt); } catch (e) { console.error('FEEDTHROW', e && e.stack || e); }
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

/* =====================================================================
   32. 시작
   ===================================================================== */
function boot() {
  if (ready) return;
  ready = true;
  soundOn = !!S.set.sound;
  applyQuality();
  buildLane();
  buildPads();
  buildBars();
  rebuildPlot();
  advBoot();
  raidAbort();
  skyClear();
  ensureJobs();
  wildAchCheck();
  townBoot();
  aimBoot();
  setHandFood();
  spawnBots();
  spawnHelpers();
  newWind();
  ensureQuests();
  offlineEarn();
  dailyCheck();
  checkAch();
  P.x = 0;
  P.z = 18;
  P.face = Math.PI;
  cam.yaw = 0;
  camera.position.set(0, 14, 36);
  updateHud(true);
  if (S.caught === 0) setTimeout(() => {
    $('catchCard').innerHTML = `<div class="big">🥕</div><h2>동물에게 먹이 던지기!</h2>
      <p style="font-size:14px;line-height:1.7">🥕 먹이를 멀리 던지면 그 지역의 동물이 먹으러 와요.<br>
      잡은 동물은 🏡 기지에서 1초마다 돈을 벌어요.<br>
      💪 철봉 운동으로 레벨을 올리면 더 멀리 던질 수 있어요!<br>
      🌲 숲에서 ☢️ 핵 폐기장까지, 17개 지역을 모두 가 봐요.</p>
      <button class="btn g" id="welOk">시작하기!</button>`;
    $('ovInfo').classList.add('on');
    $('welOk').onclick = () => $('ovInfo').classList.remove('on');
  }, 500);
  saveNow();
  submitRank();
}
camera.position.set(0, 14, 36);
camera.lookAt(0, 0, 0);
if (inFrame) {
  parent.postMessage({ type: 'sablox-ready' }, '*');
  setTimeout(() => { if (!ready) { S = merge(null); boot(); } }, 4000);
} else {
  try { S = merge(JSON.parse(localStorage.getItem('feedthrow_save') || 'null')); } catch (e) { /* 새 저장 */ }
  boot();
}
requestAnimationFrame(loop);
window.__ft = { aim: { WISH, wishMake, wishCheck, wishUse, wishLand, freeObj, CUP, cupStart, cupFinish, cupQuit, buyUp, mergeAim, rollZones, ZN, MOD, BOND, bondStart, bondTap, bondEnd, teamRefresh, teamNow, teamFill, claimGoal, goalGo, pickStyle, zoneDist, statVal, traitGive }, town: { mergeTown, townOpen, townAct, slingStart, slingStep, digHit, zooAccrue, nestHatch }, wild: { mergeWild, SKY, skyStart, skyPlace, skyDash, skyClear, skyTouch, wingLv, BT, battleStart, battleAct, battleEnd, battleClose, battleTeam, fighter, buySnack, RAID, raidStart, raidStep, raidTap, raidStrike, raiderHit, raidAbort, raidGo, buyDefense, dailyJobs, ensureJobs, wildCount, claimJob, medalBuy, wildAchCheck, wildBonus, advAct, advOpen, WILD_ACTS, CHAMPS }, adv: { mergeAdv, defSave, merge, advBonus, advOpen, advAct, renderAdv, plantCrop, plantAll, waterPlot, harvestPlot, harvestAll, cookRecipe, mealTick, makeOrder, orderProgress, claimOrder, skipOrder, RACE, raceStart, raceStep, raceJump, raceCheer, raceTeam, summonGiant, giantLand, endGiant, updateGiant3d, fillChests, chestLand, chestObjs, updateChest3d, grantRelic, forgeRelic, refreshChests, TRIAL, startTrial, trialLand, endTrial, buyDeco, buildDecos, decoGroup, masteryGain, claimMastery, mastLv, advAchCheck, advOnLand, advOnCatch, rollCatch, registerCatch, saveNow, throwPower, globalMul, luck, sellValue, rebuildPlot, labFinish, slotCap, PADS, updateAdv, CROPS, RECIPES, DECOS }, chalCheck, chalOpen, CHAL, labStart, labFinish, labCost, labLv, labTotal, LAB, resBonus, VIS, visPick, visOwned, visShow, visOpen, statsOpen, labOpen, offerTrade, openWheel, doFuse, fuseGroups, levelUpAnimal, drinkPotion, startTour, claimPass, starAdd, S: () => S, P, cam, TH, step: update, throwPress, releaseThrow, startMeter, startTrain, stopTrain, rep, hitBonus, rollCatch, openPanel, rbApply, RBSHOP, startLegend, LEG, startCarnival, CARN, feedAll, redeem, claimGifts, GIFT, setMoney: v => { S.money = v; }, setLvl: v => { S.lvl = v; }, incomePerSec, renderShop: () => renderShop(), WX, endThrow };

{const _ib=finishCatch;finishCatch=function(){const r=_ib.apply(this,arguments);try{window.SBXIB&&SBXIB.fire('e')}catch(e){}return r}}
/* ===== 📺 광고 보상 (FloxLand 소개 영상) ===== */
if (window.SBXAD) { const adR = () => Math.max(300, Math.round((S.earned || 0) * 0.01)); SBXAD.mount({ game: 'feedthrow', ib:{gain:m=>{const r=Math.round(adR()*m);S.money+=r;saveNow();return '💰 +'+fmtInt(r)},lose:m=>{const r=Math.min(S.money,Math.round(adR()*m));S.money-=r;saveNow();return r?'💰 -'+fmtInt(r):''}}, text: () => '💰 ' + fmtInt(adR()), give: () => { const r = adR(); S.money += r; saveNow(); toast('💰 +' + fmtInt(r)); return '💰 ' + fmtInt(r) + '!'; } }); }

})();
