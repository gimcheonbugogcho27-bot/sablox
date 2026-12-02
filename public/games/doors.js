/* ============================================================
   🚪 도어즈 — 설정 / 데이터 / 저장 / 사운드
   ============================================================ */
'use strict';
const T = THREE;
const $ = SBX.$;
const RL = 24;      // 방 길이
const RW = 14;      // 방 너비
const RH = 5;       // 방 높이
const NR = 100;     // 총 방 수

// ---------- 방 테마 ----------
const THEMES = {
  hall:    { n: '복도',   floor: 0x4a3320, wall: 0x7a5a3a, ceil: 0x2a1c12, carpet: 0x7a1f2a, lamp: 0xffc880 },
  bedroom: { n: '침실',   floor: 0x5a4a3a, wall: 0x8a6a7a, ceil: 0x3a2a30, carpet: 0x2a3a6a, lamp: 0xffd8a0 },
  library: { n: '도서관', floor: 0x3a2a1a, wall: 0x5a3a20, ceil: 0x1c120a, carpet: 0x1f4a2a, lamp: 0xffb060 },
  green:   { n: '온실',   floor: 0x3a4a2a, wall: 0x4a6a4a, ceil: 0x1a2a1a, carpet: 0x2a5a2a, lamp: 0xc8ffb0 },
  storage: { n: '창고',   floor: 0x3a3a3e, wall: 0x55555a, ceil: 0x1a1a1e, carpet: 0x44444a, lamp: 0xffe0b0 }
};
function themeOf(i) {
  if (i === 49) return 'library';                  // 50번째 방: 도서관 (Figure)
  const order = ['hall', 'bedroom', 'hall', 'storage', 'library', 'green'];
  return order[(i * 7 + 3) % order.length];
}

// ---------- 아이템 ----------
const ITEMS = {
  lighter:  { e: '🔥', n: '라이터',   desc: '60초 동안 주변이 훨씬 밝아져요', price: 120, use: 'light' },
  vitamin:  { e: '💊', n: '비타민',   desc: '15초 동안 빠르게 달려요', price: 150, use: 'speed' },
  bandage:  { e: '🩹', n: '붕대',     desc: '체력 +40', price: 100, use: 'heal' },
  lockpick: { e: '🗝️', n: '만능열쇠', desc: '잠긴 문을 열쇠 없이 열어요', price: 250, use: 'pick' },
  crucifix: { e: '✝️', n: '십자가',   desc: 'Rush/Ambush/Seek에게서 한 번 목숨을 구해요', price: 400, use: 'auto' },
  flare:    { e: '🎇', n: '조명탄',   desc: '10초 동안 방 전체를 환하게 밝혀요', price: 180, use: 'flare' }
};
const UPGRADES = [
  { id: 'torch', n: '🔦 손전등 업그레이드', desc: '시야가 더 멀리 밝아져요', price: 800 },
  { id: 'boots', n: '👟 달리기 신발', desc: '이동 속도 +10%', price: 1500 },
  { id: 'pack', n: '🎒 큰 가방', desc: '아이템 슬롯 +1 (최대 5)', price: 1200 }
];

// ---------- 업적 ----------
const ACH = [
  { id: 'r10', t: '10번째 방 도달', test: s => s.best >= 10, r: 50 },
  { id: 'r30', t: '30번째 방 도달', test: s => s.best >= 30, r: 150 },
  { id: 'r50', t: '50번째 방 (도서관) 돌파', test: s => s.best >= 51, r: 300 },
  { id: 'r75', t: '75번째 방 도달', test: s => s.best >= 75, r: 500 },
  { id: 'win', t: '100번째 방 탈출', test: s => s.wins >= 1, r: 1000 },
  { id: 'hide10', t: '옷장에 10번 숨기', test: s => s.hides >= 10, r: 80 },
  { id: 'gold500', t: '골드 500 모으기 (누적)', test: s => s.totalGold >= 500, r: 100 },
  { id: 'surv', t: 'Rush를 10번 피하기', test: s => s.rushDodged >= 10, r: 150 }
];

// ---------- 저장 ----------
const DEFAULT = {
  gold: 0, totalGold: 0, best: 0, deaths: 0, wins: 0, hides: 0, rushDodged: 0,
  items: { lighter: 1, bandage: 1 }, up: {}, ach: {}, set: { sound: true, sens: 1 }, runs: 0
};
let S = JSON.parse(JSON.stringify(DEFAULT));
function mergeSave(save) {
  if (!save || typeof save !== 'object') return;
  S = Object.assign(S, save);
  S.set = Object.assign({ sound: true, sens: 1 }, save.set || {});
  if (!S.items || typeof S.items !== 'object') S.items = {};
  if (!S.up || typeof S.up !== 'object') S.up = {};
  if (!S.ach || typeof S.ach !== 'object') S.ach = {};
}
function persist() { SBX.save(S); }
function slots() { return S.up.pack ? 5 : 4; }
function checkAch() {
  ACH.forEach(a => {
    if (!S.ach[a.id] && a.test(S)) { S.ach[a.id] = 1; S.gold += a.r; SBX.toast('🏅 업적: ' + a.t + ' (+' + a.r + ')', '#fde047'); }
  });
}

// ---------- 사운드 ----------
const Snd = {
  ctx: null,
  init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; } },
  tone(freq, dur, type, vol, slide) {
    if (!S.set.sound) return;
    this.init();
    const c = this.ctx; if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
    g.gain.value = vol || 0.08; g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  },
  step() { this.tone(90 + Math.random() * 20, 0.06, 'triangle', 0.03); },
  gold() { this.tone(900, 0.1, 'square', 0.05, 500); },
  door() { this.tone(110, 0.4, 'sawtooth', 0.06, -60); },
  rush() { this.tone(70, 1.2, 'sawtooth', 0.15, 200); },
  scare() { this.tone(900, 0.35, 'sawtooth', 0.12, -600); },
  hurt() { this.tone(160, 0.3, 'square', 0.1, -100); },
  win() { [520, 660, 780, 1040].forEach((f, i) => setTimeout(() => this.tone(f, 0.2, 'triangle', 0.08), i * 120)); },
  warn() { this.tone(300, 0.15, 'square', 0.06); }
};
addEventListener('pointerdown', () => Snd.init(), { once: true });

const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

/* ============================================================
   월드: 렌더러 / 방 생성(테마별) / 상호작용 오브젝트
   ============================================================ */
const renderer = new T.WebGLRenderer({ canvas: $('cv'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new T.Scene();
scene.background = new T.Color(0x050308);
scene.fog = new T.Fog(0x050308, 6, 42);
const cam = new T.PerspectiveCamera(72, 1, 0.1, 100);
scene.add(cam);
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

scene.add(new T.AmbientLight(0x6a5a80, 0.55));
const lamps = [0, 1, 2].map(() => { const l = new T.PointLight(0xffc880, 1, 26); scene.add(l); return l; });
const torch = new T.PointLight(0xfff0d0, 0.8, 14);
cam.add(torch);

const matCache = {};
function mat(c, o) {
  const key = c + JSON.stringify(o || {});
  if (!matCache[key]) matCache[key] = new T.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  return matCache[key];
}
const BOX = new T.BoxGeometry(1, 1, 1);
function bx(grp, m, x, y, z, w, h, d) {
  const o = new T.Mesh(BOX, m);
  o.scale.set(w, h, d);
  o.position.set(x, y, z);
  grp.add(o);
  return o;
}
function plate(text, w, h, bg, fg) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = bg || '#d9b46a'; g.fillRect(0, 0, 128, 64);
  g.fillStyle = fg || '#2a1a08'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center';
  g.fillText(text, 64, 46);
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }));
}

const WOOD = mat(0x6b4425), DARK = mat(0x3a2412), GOLD = mat(0xffd54a, { emissive: 0x886600 }), KEYM = mat(0xffe680, { emissive: 0xaa8800 });
const rooms = {};       // 로드된 방
let boxes = [];         // 모든 충돌 박스
let inter = [];         // 모든 상호작용 오브젝트
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function rebuildLists() {
  boxes = []; inter = [];
  Object.values(rooms).forEach(r => { boxes.push(...r.boxes); inter.push(...r.inter); });
}

// ---------- 가구/오브젝트 ----------
function addCloset(R, g, B, k) {
  const side = k === 0 ? (rnd() < 0.5 ? -1 : 1) : -R.cs;
  R.cs = side;
  const x = side * (RW / 2 - 0.9), z = R.z0 + 4 + rnd() * (RL - 9);
  bx(g, mat(0x5a3418), x, 1.5, z, 1.6, 3, 1.4);
  bx(g, DARK, x - side * 0.82, 1.5, z, 0.05, 2.6, 0.06);
  B(x - 0.8, x + 0.8, z - 0.7, z + 0.7);
  R.inter.push({ type: 'closet', x, z, side, r: 2.4, room: R.i });
}
function addBed(R, g, B) {
  const x = (rnd() < 0.5 ? -1 : 1) * (RW / 2 - 2.2), z = R.z0 + 5 + rnd() * (RL - 11);
  bx(g, mat(0x7a4a2a), x, 0.4, z, 2.2, 0.8, 3.4);
  bx(g, mat(0xcfc0d8), x, 0.9, z, 2, 0.3, 3.2);
  bx(g, mat(0xffffff), x, 1.15, z - 1.2, 1.2, 0.25, 0.6);
  B(x - 1.1, x + 1.1, z - 1.7, z + 1.7);
  R.inter.push({ type: 'bed', x, z, side: x > 0 ? 1 : -1, r: 2.6, room: R.i });   // 침대 밑에 숨기
}
function addDrawer(R, g, B) {
  const side = rnd() < 0.5 ? -1 : 1, x = side * (RW / 2 - 0.7), z = R.z0 + 3 + rnd() * (RL - 7);
  const m = bx(g, DARK, x, 0.6, z, 1.1, 1.2, 1.6);
  bx(g, GOLD, x - side * 0.57, 0.9, z, 0.05, 0.12, 0.5);
  B(x - 0.6, x + 0.6, z - 0.8, z + 0.8);
  R.inter.push({ type: 'drawer', x, z, m, used: false, r: 2.2, room: R.i });
}
function addChest(R, g, B) {
  const x = (rnd() < 0.5 ? -1 : 1) * rand(2.8, 4.5), z = R.z0 + 4 + rnd() * (RL - 9);
  const base = bx(g, mat(0x8a5a1a), x, 0.4, z, 1.5, 0.8, 1);
  bx(g, GOLD, x, 0.85, z, 1.52, 0.1, 1.02);
  B(x - 0.75, x + 0.75, z - 0.5, z + 0.5);
  R.inter.push({ type: 'chest', x, z, m: base, used: false, r: 2.2, room: R.i });
}
function addShelf(R, g, B) {
  const side = rnd() < 0.5 ? -1 : 1, x = side * (RW / 2 - 0.7), z = R.z0 + 2 + rnd() * (RL - 5);
  bx(g, mat(0x4a2e14), x, 2, z, 1, 4, 3);
  for (let r = 0; r < 4; r++) bx(g, mat([0x8a2a2a, 0x2a4a8a, 0x2a7a3a, 0x8a7a2a][r]), x - side * 0.1, 0.8 + r * 0.9, z, 0.6, 0.5, 2.6);
  B(x - 0.5, x + 0.5, z - 1.5, z + 1.5);
}
function addPlants(R, g, B) {
  for (let k = 0; k < 3; k++) {
    const x = (rnd() < 0.5 ? -1 : 1) * rand(2.5, 5.5), z = R.z0 + 3 + rnd() * (RL - 6);
    bx(g, mat(0x6a3a1a), x, 0.4, z, 1, 0.8, 1);
    bx(g, mat(0x2f8a3a), x, 1.3, z, 1.2, 1.2, 1.2);
    B(x - 0.6, x + 0.6, z - 0.6, z + 0.6);
  }
}
function addCrates(R, g, B) {
  for (let k = 0; k < 4; k++) {
    const x = (rnd() < 0.5 ? -1 : 1) * rand(2.5, 5.5), z = R.z0 + 3 + rnd() * (RL - 6), s = 1 + rnd();
    bx(g, mat(0x8a6a3a), x, s / 2, z, s, s, s);
    B(x - s / 2, x + s / 2, z - s / 2, z + s / 2);
  }
}
function addFurniture(R, g, B) {
  const n = 2 + Math.floor(rnd() * 3);
  for (let k = 0; k < n; k++) {
    const x = (rnd() * 2 - 1) * (RW / 2 - 3.2), z = R.z0 + 3 + rnd() * (RL - 7), w = 1.5 + rnd() * 2, d = 1 + rnd();
    if (Math.abs(x) < 2.3 && rnd() < 0.7) continue;
    bx(g, WOOD, x, 0.55, z, w, 1.1, d);
    B(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
    if (rnd() < 0.5) bx(g, DARK, x, 1.25, z, 0.6, 0.3, 0.5);
  }
}

// ---------- 방 생성 ----------
function buildRoom(i) {
  seed = i * 7919 + 13;
  const th = THEMES[themeOf(i)];
  const z0 = i * RL, z1 = z0 + RL, g = new T.Group();
  scene.add(g);
  const R = { i, g, z0, z1, boxes: [], inter: [], theme: themeOf(i), locked: (i >= 5 && i % 6 === 5) || i === 49, door: null, open: false, cs: 1, lampColor: th.lamp };
  const B = (x0, x1, za, zb) => R.boxes.push({ x0, x1, z0: za, z1: zb });

  bx(g, mat(th.floor), 0, -0.1, z0 + RL / 2, RW, 0.2, RL);
  bx(g, mat(th.ceil), 0, RH + 0.1, z0 + RL / 2, RW, 0.2, RL);
  bx(g, mat(th.wall), -RW / 2 - 0.25, RH / 2, z0 + RL / 2, 0.5, RH, RL);
  bx(g, mat(th.wall), RW / 2 + 0.25, RH / 2, z0 + RL / 2, 0.5, RH, RL);
  B(-RW / 2 - 1, -RW / 2, z0 - 1, z1 + 1);
  B(RW / 2, RW / 2 + 1, z0 - 1, z1 + 1);
  bx(g, mat(th.carpet), 0, 0.02, z0 + RL / 2, 4, 0.04, RL - 2);

  // 끝 벽 + 문
  const gw = 4;
  [-1, 1].forEach(s => {
    const w = (RW - gw) / 2;
    bx(g, mat(th.wall), s * (gw / 2 + w / 2), RH / 2, z1, w, RH, 0.5);
    B(s > 0 ? gw / 2 : -RW / 2, s > 0 ? RW / 2 : -gw / 2, z1 - 0.3, z1 + 0.3);
  });
  bx(g, mat(th.wall), 0, RH - 0.5, z1, gw, 1, 0.5);
  const dm = bx(g, R.locked ? mat(0x5a2a2a) : mat(0x8a5a2a), 0, 1.9, z1, gw, 3.8, 0.4);
  R.door = { m: dm, box: { x0: -gw / 2, x1: gw / 2, z0: z1 - 0.3, z1: z1 + 0.3 } };
  R.boxes.push(R.door.box);
  const pl = plate(String(i + 2), 1.4, 0.7);
  pl.position.set(0, 3.4, z1 - 0.25); pl.rotation.y = Math.PI; g.add(pl);
  if (R.locked) bx(g, KEYM, 0, 1.6, z1 - 0.25, 0.4, 0.4, 0.1);

  // 테마별 오브젝트
  const nC = 1 + (rnd() < 0.5 ? 1 : 0);
  for (let k = 0; k < nC; k++) addCloset(R, g, B, k);
  if (R.theme === 'bedroom') { addBed(R, g, B); addDrawer(R, g, B); addDrawer(R, g, B); }
  else if (R.theme === 'library') { addShelf(R, g, B); addShelf(R, g, B); addShelf(R, g, B); addDrawer(R, g, B); addChest(R, g, B); }
  else if (R.theme === 'green') { addPlants(R, g, B); addDrawer(R, g, B); }
  else if (R.theme === 'storage') { addCrates(R, g, B); addChest(R, g, B); addDrawer(R, g, B); }
  else { addFurniture(R, g, B); const nD = 1 + Math.floor(rnd() * 3); for (let k = 0; k < nD; k++) addDrawer(R, g, B); if (rnd() < 0.3) addChest(R, g, B); }

  // 열쇠
  if (R.locked) {
    const x = (rnd() < 0.5 ? -1 : 1) * 3.5, z = z0 + 6 + rnd() * 10;
    bx(g, WOOD, x, 0.5, z, 1.6, 1, 1.6);
    B(x - 0.8, x + 0.8, z - 0.8, z + 0.8);
    const km = bx(g, KEYM, x, 1.3, z, 0.5, 0.15, 0.15);
    R.inter.push({ type: 'key', x, z, m: km, used: false, r: 2.4, room: i });
  }
  // 그림
  for (let k = 0; k < 3; k++) {
    const s = rnd() < 0.5 ? -1 : 1;
    bx(g, mat([0x2a4a6a, 0x6a2a4a, 0x3a5a2a][k]), s * (RW / 2 - 0.02), 2.8, z0 + 4 + k * 7, 0.05, 1.6, 2.2);
  }
  // 바닥 아이템 (가끔)
  if (rnd() < 0.35 && i > 0) {
    const keys = Object.keys(ITEMS), id = keys[Math.floor(rnd() * keys.length)];
    const x = rand(-4, 4), z = z0 + 4 + rnd() * (RL - 8);
    const m = bx(g, mat(0x66ccff, { emissive: 0x2266aa }), x, 0.5, z, 0.5, 0.5, 0.5);
    R.inter.push({ type: 'item', id, x, z, m, used: false, r: 2.2, room: i });
  }
  rooms[i] = R;
  rebuildLists();
  return R;
}
function dropRoom(i) {
  const r = rooms[i];
  if (!r) return;
  scene.remove(r.g);
  delete rooms[i];
  rebuildLists();
}

// ---------- 플레이어 상태 ----------
const P = {
  x: 0, z: 3, hide: null, dead: false, key: false,
  hp: 100, maxHp: 100, run: 0, cur: 0, max: 0, crouch: false,
  speedT: 0, lightT: 0, flareT: 0, inv: [], stepT: 0, lookT: 0
};
function ensureRooms() {
  for (let i = Math.max(0, P.cur - 1); i <= Math.min(NR - 1, P.cur + 3); i++) if (!rooms[i]) buildRoom(i);
  Object.keys(rooms).forEach(k => { if (+k < P.cur - 1 || +k > P.cur + 3) dropRoom(+k); });
}
function nearest() {
  let b = null, bd = 99;
  inter.forEach(o => {
    if (o.used) return;
    const d = Math.hypot(o.x - P.x, o.z - P.z);
    if (d < o.r && d < bd) { bd = d; b = o; }
  });
  return b;
}

/* ============================================================
   엔티티: Rush / Ambush / Screech / Seek / Figure
   ============================================================ */
const ents = [];
let eventTimer = -1, eventType = null, flick = 0;
let screech = null;     // {t, g}
let figure = null;

function entityBody(color, big, lightColor) {
  const g = new T.Group();
  g.add(new T.Mesh(new T.SphereGeometry(big ? 2.6 : 2.2, 20, 14), new T.MeshBasicMaterial({ color })));
  const eye = new T.MeshBasicMaterial({ color: 0xffffff });
  [-0.8, 0.8].forEach(x => { const m = new T.Mesh(new T.SphereGeometry(0.4, 8, 8), eye); m.position.set(x, 0.4, 1.8); g.add(m); });
  g.add(new T.PointLight(lightColor || 0xff3030, 2, 30));
  return g;
}

// ---------- 피해 ----------
function useCrucifix() {
  const idx = P.inv.indexOf('crucifix');
  if (idx < 0) return false;
  P.inv.splice(idx, 1);
  S.items.crucifix = Math.max(0, (S.items.crucifix | 0) - 1);
  persist(); refreshInv();
  emitFlash('#ffffff');
  SBX.banner('✝️ 십자가가 당신을 지켜줬어요!', 2200);
  return true;
}
function hurt(n, msg, lethalType) {
  if (P.dead) return;
  if (lethalType && useCrucifix()) return;
  P.hp = Math.max(0, P.hp - n);
  Snd.hurt();
  emitFlash('#ff0000');
  refreshHud();
  if (P.hp <= 0) die(msg);
}
function emitFlash(color) {
  const f = $('flash');
  if (!f) return;
  f.style.background = color; f.style.opacity = 0.55;
  setTimeout(() => { f.style.opacity = 0; }, 160);
}

// ---------- 이벤트 시작 ----------
function startEvent() {
  const room = P.cur;
  if (room < 2 || eventTimer > 0 || ents.length || screech) return;
  const base = Math.min(0.5, 0.15 + room * 0.006);
  if (Math.random() > base) return;
  const pool = [['rush', 5]];
  if (room >= 8) pool.push(['screech', 3]);
  if (room >= 12) pool.push(['ambush', 3]);
  if (room >= 18) pool.push(['seek', 3]);
  const total = pool.reduce((a, x) => a + x[1], 0);
  let r = Math.random() * total, pickT = 'rush';
  for (const [t, w] of pool) { r -= w; if (r <= 0) { pickT = t; break; } }
  eventType = pickT;
  if (pickT === 'rush') { eventTimer = 4.5; flick = 4.5; SBX.banner('💡 불빛이 깜빡여요…<br><small style="font-size:16px">숨으세요! (옷장/침대 E)</small>', 3200); Snd.warn(); }
  else if (pickT === 'ambush') { eventTimer = 5; flick = 5; SBX.banner('💚 이상한 기운이…<br><small style="font-size:16px">여러 번 와요! 숨어 있으세요</small>', 3200); Snd.warn(); }
  else if (pickT === 'screech') { eventTimer = 3 + Math.random() * 3; }
  else if (pickT === 'seek') { eventTimer = 3; flick = 3; SBX.banner('👁️ 시선이 느껴져요…<br><small style="font-size:16px">앞으로 달리세요!</small>', 3000); Snd.warn(); }
}

function spawnRushLike(type) {
  const rush = type === 'rush';
  const g = entityBody(rush ? 0x111111 : 0x114422, !rush, rush ? 0xff3030 : 0x40ff80);
  g.position.set(0, 2.2, P.z - 55);
  scene.add(g);
  ents.push({ type, g, z: P.z - 55, dir: 1, passes: rush ? 1 : 3, speed: rush ? 70 : 85 });
  Snd.rush();
}
function spawnSeek() {
  const g = new T.Group();
  g.add(new T.Mesh(new T.SphereGeometry(1.3, 12, 10), new T.MeshBasicMaterial({ color: 0x000000 })));
  const eye = new T.MeshBasicMaterial({ color: 0xffffff });
  for (let k = 0; k < 4; k++) { const m = new T.Mesh(new T.SphereGeometry(0.28, 8, 8), eye); m.position.set((k - 1.5) * 0.5, 0.6 + (k % 2) * 0.3, 1.05); g.add(m); }
  g.add(new T.PointLight(0xffffff, 1.2, 18));
  g.position.set(0, 1.4, P.z - 16);
  scene.add(g);
  ents.push({ type: 'seek', g, z: P.z - 16, dir: 1, speed: 4.8, life: 28 });
  SBX.banner('🏃 Seek가 쫓아와요! 멈추지 마세요!', 2400);
}
function spawnScreech() {
  const g = new T.Mesh(new T.SphereGeometry(0.7, 10, 8), new T.MeshBasicMaterial({ color: 0x220033 }));
  const dirx = Math.sin(SBX.yaw), dirz = Math.cos(SBX.yaw);   // 카메라 뒤쪽 = 플레이어 뒤
  g.position.set(P.x + dirx * 3, 1.8, P.z + dirz * 3);
  scene.add(g);
  screech = { g, t: 1.4 };
  Snd.scare();
  SBX.banner('👀 쉿… 뒤에 뭔가 있어요!<br><small style="font-size:16px">🙈 버튼을 빨리 누르세요!</small>', 1500);
}

// ---------- Figure (도서관 49번째 방) ----------
function spawnFigure() {
  const R = rooms[49]; if (!R || figure) return;
  const g = new T.Group();
  g.add(new T.Mesh(new T.BoxGeometry(1.4, 3.4, 1), new T.MeshLambertMaterial({ color: 0x3a1a1a })));
  const head = new T.Mesh(new T.SphereGeometry(0.6, 10, 8), new T.MeshBasicMaterial({ color: 0xc9b9a0 }));
  head.position.y = 2.2; g.add(head);
  const l = new T.PointLight(0xff5030, 0.8, 10); l.position.y = 2; g.add(l);
  g.position.set(0, 1.7, R.z0 + 8);
  scene.add(g);
  figure = { g, x: 0, z: R.z0 + 8, tgt: { x: 3, z: R.z0 + 14 }, chase: false, cd: 0 };
  SBX.banner('📚 도서관…<br><small style="font-size:16px">Figure는 소리에 반응해요. 웅크리고 천천히!</small>', 3200);
}
function updateFigure(dt) {
  if (!figure) return;
  const R = rooms[49];
  if (!R) { scene.remove(figure.g); figure = null; return; }
  const dx = P.x - figure.x, dz = P.z - figure.z, d = Math.hypot(dx, dz);
  const moving = Math.hypot(SBX.move().x, SBX.move().z) > 0.1;
  const noisy = moving && !P.crouch;
  if (!P.hide && P.cur === 49) {
    if (d < 2.4) figure.chase = true;
    else if (noisy && d < 10) figure.chase = true;
    else if (d > 14) figure.chase = false;
  } else figure.chase = false;
  let tx, tz, sp;
  if (figure.chase) { tx = P.x; tz = P.z; sp = 5.2; }
  else {
    tx = figure.tgt.x; tz = figure.tgt.z; sp = 2.4;
    if (Math.hypot(tx - figure.x, tz - figure.z) < 1) figure.tgt = { x: rand(-5, 5), z: R.z0 + 3 + Math.random() * (RL - 6) };
  }
  const ddx = tx - figure.x, ddz = tz - figure.z, dd = Math.hypot(ddx, ddz) || 1;
  figure.x += ddx / dd * sp * dt; figure.z += ddz / dd * sp * dt;
  figure.g.position.set(figure.x, 1.7, figure.z);
  figure.g.rotation.y = Math.atan2(ddx, ddz);
  figure.cd -= dt;
  if (!P.dead && !P.hide && d < 1.6 && figure.cd <= 0) { figure.cd = 1.5; hurt(70, '😱 Figure에게 붙잡혔어요!'); }
}

// ---------- 업데이트 ----------
function updateEvents(dt) {
  if (eventTimer > 0) {
    eventTimer -= dt; flick = Math.max(flick, eventTimer);
    if (eventTimer <= 0) {
      if (eventType === 'rush' || eventType === 'ambush') spawnRushLike(eventType);
      else if (eventType === 'seek') spawnSeek();
      else if (eventType === 'screech') spawnScreech();
      eventType = null;
    }
  }
  if (flick > 0) flick -= dt;
  for (let i = ents.length - 1; i >= 0; i--) {
    const e = ents[i];
    if (e.type === 'seek') {
      e.life -= dt;
      const dx = P.x - 0, d = Math.abs(e.z - P.z);
      e.z += (e.z < P.z - 2 ? e.speed : e.speed * 0.4) * dt;   // 플레이어 뒤에서 따라오기
      e.g.position.set(P.x * 0.5, 1.4, e.z); e.g.rotation.y = Math.sin(performance.now() / 150) * 0.3;
      if (!P.dead && d < 1.8 && !P.hide) { hurt(45, '😱 Seek에게 잡혔어요!', 'seek'); scene.remove(e.g); ents.splice(i, 1); continue; }
      if (e.life <= 0 || P.cur >= P.max + 0 && e.z < P.z - 40) { scene.remove(e.g); ents.splice(i, 1); }
      continue;
    }
    e.z += e.dir * e.speed * dt;
    e.g.position.z = e.z; e.g.rotation.z += dt * 6;
    if (!P.dead && !P.hide && Math.abs(e.z - P.z) < 2.6 && Math.abs(P.x) < RW / 2) {
      hurt(100, e.type === 'rush' ? '😱 Rush에게 당했어요!' : '😱 Ambush에게 당했어요!', e.type);
      if (!P.dead) e.hitDone = true;   // 십자가로 살았으면 이번 통과는 무효
    }
    if (e.dir > 0 && e.z > P.z + 70 || e.dir < 0 && e.z < P.z - 70) {
      e.passes--;
      if (!P.dead && !e.hitDone) { S.rushDodged++; checkAch(); }
      e.hitDone = false;
      if (e.passes <= 0) { scene.remove(e.g); ents.splice(i, 1); } else e.dir *= -1;
    }
  }
  if (screech) {
    screech.t -= dt;
    screech.g.position.y = 1.8 + Math.sin(performance.now() / 80) * 0.05;
    if (P.lookT > 0) { scene.remove(screech.g); screech = null; SBX.toast('👁️ Screech를 쫓아냈어요!', '#86efac'); }
    else if (screech.t <= 0) { scene.remove(screech.g); screech = null; hurt(25, '😱 Screech에게 당했어요!'); }
  }
  if (P.lookT > 0) P.lookT -= dt;
  updateFigure(dt);
}
function clearEntities() {
  ents.forEach(e => scene.remove(e.g)); ents.length = 0;
  if (screech) { scene.remove(screech.g); screech = null; }
  if (figure) { scene.remove(figure.g); figure = null; }
  eventTimer = -1; eventType = null; flick = 0;
}

/* ============================================================
   UI: HUD / 인벤토리 / 상점 / 로비 / 사망 화면 / 설정
   ============================================================ */
const UI = {};
function el(tag, attrs, html) {
  const e = document.createElement(tag);
  if (attrs) Object.keys(attrs).forEach(k => { if (k === 'style') e.style.cssText = attrs[k]; else e[k] = attrs[k]; });
  if (html !== undefined) e.innerHTML = html;
  return e;
}

function buildHud() {
  const hud = el('div', { id: 'hud' });
  document.body.appendChild(hud);
  UI.flash = el('div', { id: 'flash', style: 'position:absolute;inset:0;pointer-events:none;z-index:12;opacity:0;transition:opacity .2s' });
  UI.vig = el('div', { style: 'position:absolute;inset:0;pointer-events:none;z-index:4;background:radial-gradient(ellipse at center,transparent 40%,#000d 100%)' });
  UI.room = el('div', { className: 'chip', style: 'left:10px;top:10px;font-size:16px' }, '🚪 방 1 / 100');
  UI.gold = el('div', { className: 'chip', style: 'left:10px;top:46px' }, '💰 0');
  UI.hp = el('div', { className: 'chip', style: 'left:10px;top:82px;width:150px' }, '<div style="height:10px;background:#0006;border-radius:6px"><div id="hpBar" style="height:10px;width:100%;background:#ef4444;border-radius:6px"></div></div><small id="hpTxt">100 / 100</small>');
  UI.key = el('div', { className: 'chip', style: 'left:10px;top:130px;display:none' }, '🔑 열쇠 보유');
  UI.stat = el('div', { className: 'chip', style: 'left:10px;top:166px;display:none' }, '');
  UI.prompt = el('div', { className: 'chip', style: 'left:50%;bottom:calc(200px + env(safe-area-inset-bottom));transform:translateX(-50%);display:none;font-size:15px' });
  UI.hide = el('div', { style: 'position:absolute;inset:0;background:#000;z-index:10;display:none;align-items:center;justify-content:center;font-weight:900;text-align:center;opacity:.93' }, '🚪 숨는 중…<br><small>E로 나가기</small>');
  UI.inv = el('div', { style: 'position:absolute;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:7;display:flex;gap:6px' });
  const bar = el('div', { style: 'position:absolute;right:8px;top:8px;z-index:7;display:flex;flex-direction:column;gap:5px' });
  [['🛒', 'shop'], ['📊', 'stats'], ['⚙️', 'set']].forEach(([ic, key]) => {
    const b = el('button', { className: 'btn', style: 'padding:6px 10px;font-size:16px' }, ic);
    b.onclick = () => openPanel(key);
    bar.appendChild(b);
  });
  hud.append(UI.vig, UI.flash, UI.room, UI.gold, UI.hp, UI.key, UI.stat, UI.prompt, UI.hide, UI.inv, bar);
  UI.panel = el('div', { className: 'panel', id: 'pnl' });
  UI.box = el('div', {});
  UI.panel.appendChild(UI.box);
  document.body.appendChild(UI.panel);
}
function closePanel() { UI.panel.style.display = 'none'; UI.cur = null; }
function head(t) { return '<h3 style="margin:0 0 8px;display:flex;justify-content:space-between;align-items:center">' + t + '<button class="btn r" id="pX" style="padding:4px 10px">닫기</button></h3>'; }
function bindX() { const b = document.getElementById('pX'); if (b) b.onclick = closePanel; }
function openPanel(key) {
  UI.cur = key; UI.panel.style.display = 'flex';
  if (key === 'shop') renderShop(); else if (key === 'stats') renderStats(); else if (key === 'set') renderSet();
}

// ---------- 인벤토리 ----------
function refreshInv() {
  UI.inv.innerHTML = '';
  for (let i = 0; i < slots(); i++) {
    const id = P.inv[i], d = id && ITEMS[id];
    const b = el('button', { className: 'btn', style: 'width:54px;height:54px;font-size:24px;padding:0;background:' + (d ? '#1e3a8a' : '#0f172a99') }, d ? d.e : '·');
    if (d) b.onclick = () => useItem(i);
    UI.inv.appendChild(b);
  }
}
function addItem(id) {
  S.items[id] = (S.items[id] | 0) + 1;
  if (P.inv.length < slots()) P.inv.push(id);
  persist(); refreshInv();
}
function useItem(i) {
  const id = P.inv[i], d = id && ITEMS[id];
  if (!d || P.dead) return;
  if (d.use === 'auto') { SBX.toast('✝️ 십자가는 위험할 때 자동으로 사용돼요'); return; }
  if (d.use === 'light') { P.lightT = 60; }
  else if (d.use === 'speed') { P.speedT = 15; }
  else if (d.use === 'heal') { if (P.hp >= P.maxHp) return SBX.toast('체력이 가득 찼어요'); P.hp = Math.min(P.maxHp, P.hp + 40); refreshHud(); }
  else if (d.use === 'pick') { if (!(rooms[P.cur] && rooms[P.cur].locked && !rooms[P.cur].open)) return SBX.toast('잠긴 문 앞에서 쓰세요'); P.key = true; refreshHud(); }
  else if (d.use === 'flare') { P.flareT = 10; }
  P.inv.splice(i, 1);
  S.items[id] = Math.max(0, (S.items[id] | 0) - 1);
  persist(); refreshInv();
  SBX.toast(d.e + ' ' + d.n + ' 사용!', '#7dd3fc');
}

// ---------- HUD 갱신 ----------
function refreshHud() {
  UI.room.textContent = '🚪 방 ' + (P.cur + 1) + ' / ' + NR + (rooms[P.cur] ? ' · ' + THEMES[rooms[P.cur].theme].n : '');
  UI.gold.textContent = '💰 ' + SBX.fmt(S.gold) + (P.run ? ' (+' + P.run + ')' : '');
  document.getElementById('hpBar').style.width = (P.hp / P.maxHp * 100) + '%';
  document.getElementById('hpTxt').textContent = Math.ceil(P.hp) + ' / ' + P.maxHp;
  UI.key.style.display = P.key ? 'block' : 'none';
  const bits = [];
  if (P.speedT > 0) bits.push('💊' + Math.ceil(P.speedT));
  if (P.lightT > 0) bits.push('🔥' + Math.ceil(P.lightT));
  if (P.flareT > 0) bits.push('🎇' + Math.ceil(P.flareT));
  if (P.crouch) bits.push('🧎 웅크림');
  UI.stat.style.display = bits.length ? 'block' : 'none';
  UI.stat.textContent = bits.join(' ');
}

// ---------- 상점 ----------
let shopTab = 'item';
function renderShop() {
  let h = head('🛒 Jeff의 상점 <small style="opacity:.7">💰 ' + SBX.fmt(S.gold) + '</small>');
  h += '<div style="display:flex;gap:6px;margin-bottom:8px"><button class="btn ' + (shopTab === 'item' ? 'g' : '') + '" data-t="item">🎒 아이템</button><button class="btn ' + (shopTab === 'up' ? 'g' : '') + '" data-t="up">⬆️ 업그레이드</button></div>';
  if (shopTab === 'item') {
    h += Object.keys(ITEMS).map(id => { const d = ITEMS[id]; return `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>${d.e} <b>${d.n}</b> <small style="opacity:.7">×${S.items[id] | 0}<br>${d.desc}</small></span><button class="btn o" data-i="${id}" ${S.gold < d.price ? 'disabled' : ''}>💰 ${d.price}</button></div>`; }).join('');
  } else {
    h += UPGRADES.map(u => `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span><b>${u.n}</b><br><small style="opacity:.7">${u.desc}</small></span>${S.up[u.id] ? '<small>보유 ✅</small>' : `<button class="btn o" data-u="${u.id}" ${S.gold < u.price ? 'disabled' : ''}>💰 ${u.price}</button>`}</div>`).join('');
  }
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { shopTab = b.dataset.t; renderShop(); });
  UI.box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    const d = ITEMS[b.dataset.i];
    if (S.gold >= d.price) { S.gold -= d.price; addItem(b.dataset.i); Snd.gold(); refreshHud(); }
    renderShop();
  });
  UI.box.querySelectorAll('[data-u]').forEach(b => b.onclick = () => {
    const u = UPGRADES.find(x => x.id === b.dataset.u);
    if (S.gold >= u.price && !S.up[u.id]) { S.gold -= u.price; S.up[u.id] = 1; persist(); Snd.gold(); refreshHud(); refreshInv(); }
    renderShop();
  });
}

// ---------- 기록/업적 ----------
function renderStats() {
  let h = head('📊 내 기록');
  h += `<table style="width:100%;font-size:15px;line-height:1.9"><tr><td>🚪 최고 방</td><td>${S.best}</td></tr><tr><td>🏆 100번째 방 탈출</td><td>${S.wins}</td></tr><tr><td>💀 사망</td><td>${S.deaths}</td></tr><tr><td>🎮 도전 횟수</td><td>${S.runs}</td></tr><tr><td>🙈 숨은 횟수</td><td>${S.hides}</td></tr><tr><td>💨 Rush 피함</td><td>${S.rushDodged}</td></tr><tr><td>💰 누적 골드</td><td>${SBX.fmt(S.totalGold)}</td></tr></table>`;
  h += '<hr style="opacity:.2"><b>🏅 업적</b>' + ACH.map(a => `<div style="margin:4px 0;opacity:${S.ach[a.id] ? 1 : 0.5}">${S.ach[a.id] ? '✅' : '⬜'} ${a.t} <small>(💰 ${a.r})</small></div>`).join('');
  UI.box.innerHTML = h; bindX();
}
function renderSet() {
  let h = head('⚙️ 설정');
  h += `<div style="margin:10px 0"><label><input type="checkbox" id="sSnd" ${S.set.sound ? 'checked' : ''}> 🔊 효과음</label></div><div style="margin:10px 0">🎯 시점 민감도 <input type="range" id="sSens" min="0.4" max="2" step="0.1" value="${S.set.sens}"></div>`;
  h += '<hr style="opacity:.2"><b>🎮 조작법</b><div style="font-size:13px;line-height:1.7;opacity:.85">이동: 조이스틱 / WASD · 시점: 화면 드래그<br>E: 상호작용(서랍·열쇠·옷장·침대) · F: 웅크리기/쳐다보기 · 아래 슬롯: 아이템 사용<br>• 깜빡이면 Rush! 옷장이나 침대 밑에 숨으세요.<br>• Screech가 나타나면 빨리 F(🙈)를 누르세요.<br>• Seek는 멈추지 말고 앞으로 달리세요.<br>• 50번째 방 Figure는 웅크리고 조용히!</div>';
  UI.box.innerHTML = h; bindX();
  document.getElementById('sSnd').onchange = e => { S.set.sound = e.target.checked; persist(); };
  document.getElementById('sSens').oninput = e => { S.set.sens = +e.target.value; SBX.sens = S.set.sens; persist(); };
}

// ---------- 시작/사망 ----------
function showLobby() {
  UI.cur = 'lobby'; UI.panel.style.display = 'flex';
  UI.box.innerHTML = `<div style="text-align:center"><h2 style="margin:0 0 4px">🚪 도어즈</h2><p style="margin:4px 0;opacity:.8">100개의 방을 지나 탈출하세요!<br>최고 기록: 방 ${S.best} · 💰 ${SBX.fmt(S.gold)}</p><button class="btn g" id="bGo" style="font-size:18px;padding:12px 24px">▶ 시작하기</button> <button class="btn o" id="bSh">🛒 상점</button></div>`;
  document.getElementById('bGo').onclick = () => { closePanel(); startRun(); };
  document.getElementById('bSh').onclick = () => { UI.cur = 'shop'; renderShop(); };
}
function showDead(msg, title) {
  UI.cur = 'dead'; UI.panel.style.display = 'flex';
  UI.box.innerHTML = `<div style="text-align:center"><h2 style="margin:0 0 6px">${title || '💀 사망'}</h2><p>${msg}<br>도달한 방 ${P.max + 1} · 최고 ${S.best} · 💰 ${SBX.fmt(S.gold)}</p><button class="btn o" id="bRev" ${S.gold < 50 || title ? 'disabled' : ''}>부활 (💰 50)</button> <button class="btn" id="bRes">처음부터</button> <button class="btn g" id="bSh2">🛒 상점</button></div>`;
  document.getElementById('bRev').onclick = () => { if (S.gold >= 50) { S.gold -= 50; persist(); closePanel(); revive(); } };
  document.getElementById('bRes').onclick = () => { closePanel(); startRun(); };
  document.getElementById('bSh2').onclick = () => { UI.cur = 'shop'; renderShop(); const x = document.getElementById('pX'); if (x) x.onclick = () => showDead(msg, title); };
}

/* ============================================================
   메인: 런 시작/부활/사망 · 조작 · 루프
   ============================================================ */
SBX.controls([
  { k: 'a1', t: '🖐️<br>조작', c: '#ea580cb0', key: 'KeyE' },
  { k: 'a2', t: '🙈<br>웅크리기', c: '#7c3aedb0', key: 'KeyF' }
], $('cv'), { jump: false });
SBX.yaw = Math.PI;

function startRun() {
  clearEntities();
  Object.keys(rooms).forEach(k => dropRoom(+k));
  P.cur = 0; P.max = 0; P.key = false; P.run = 0; P.x = 0; P.z = 3; P.hide = null; P.dead = false;
  P.hp = P.maxHp = 100; P.crouch = false; P.speedT = P.lightT = P.flareT = 0; P.lookT = 0;
  P.inv = [];
  Object.keys(S.items).forEach(id => { for (let k = 0; k < (S.items[id] | 0); k++) if (P.inv.length < slots() && ITEMS[id]) P.inv.push(id); });
  S.runs++;
  SBX.yaw = Math.PI;
  UI.hide.style.display = 'none';
  ensureRooms(); refreshInv(); refreshHud(); persist();
  SBX.banner('🚪 방 1<br><small style="font-size:15px">문을 열며 앞으로! 깜빡이면 숨으세요</small>', 2600);
}
function revive() {
  clearEntities();
  P.dead = false; P.hp = P.maxHp; P.hide = null; P.crouch = false;
  P.x = 0; P.z = rooms[P.cur] ? rooms[P.cur].z0 + 3 : 3;
  UI.hide.style.display = 'none';
  refreshHud();
}
function die(msg) {
  if (P.dead) return;
  P.dead = true; S.deaths++;
  S.best = Math.max(S.best, P.max + 1);
  SBX.award(P.run); P.run = 0;
  checkAch(); persist();
  UI.hide.style.display = 'none';
  showDead(msg);
}
function winGame() {
  P.dead = true; S.wins++; S.gold += 500; S.totalGold += 500; P.run += 500;
  S.best = 100; SBX.award(P.run); P.run = 0; Snd.win(); checkAch(); persist();
  showDead('🎉 100번째 방을 탈출했어요! 💰 +500', '🏆 탈출 성공!');
}

// ---------- 상호작용 ----------
function doInteract(o) {
  if (o.type === 'closet' || o.type === 'bed') {
    P.hide = { x: o.x, z: o.z, side: o.side, type: o.type };
    P.x = o.x; P.z = o.z; S.hides++;
    UI.hide.innerHTML = (o.type === 'bed' ? '🛏️ 침대 밑에 숨는 중…' : '🚪 옷장에 숨는 중…') + '<br><small>E로 나가기</small>';
    UI.hide.style.display = 'flex';
  } else if (o.type === 'drawer') {
    o.used = true; o.m.position.x += (o.x > 0 ? -0.5 : 0.5);
    const g = 1 + Math.floor(Math.random() * 12 + P.cur * 0.4);
    gainGold(g);
    if (Math.random() < 0.08) { const ids = Object.keys(ITEMS); addItem(pick(ids)); SBX.toast('🎁 아이템을 찾았어요!', '#7dd3fc'); }
  } else if (o.type === 'chest') {
    o.used = true; o.m.material = mat(0x4a2e0a);
    const g = 6 + Math.floor(Math.random() * 20 + P.cur * 0.8);
    gainGold(g);
    if (Math.random() < 0.3) { addItem(pick(Object.keys(ITEMS))); SBX.toast('🎁 상자에서 아이템!', '#7dd3fc'); }
  } else if (o.type === 'key') {
    o.used = true; o.m.visible = false; P.key = true; SBX.toast('🔑 열쇠를 얻었어요!', '#fde047'); refreshHud();
  } else if (o.type === 'item') {
    o.used = true; o.m.visible = false; addItem(o.id); SBX.toast('🎁 ' + ITEMS[o.id].n + ' 획득!', '#7dd3fc');
  }
}
function gainGold(g) {
  S.gold += g; S.totalGold += g; P.run += g;
  Snd.gold(); SBX.toast('💰 골드 +' + g, '#fde047');
  checkAch(); persist(); refreshHud();
}
const PROMPT = { closet: '🚪 E: 옷장에 숨기', bed: '🛏️ E: 침대 밑에 숨기', drawer: '🗄️ E: 서랍 열기', chest: '🧰 E: 상자 열기', key: '🔑 E: 열쇠 줍기', item: '🎁 E: 아이템 줍기' };

function updatePlayer(dt) {
  if (P.dead) return;
  if (P.hide) {
    if (SBX.eat('a1')) {
      const h = P.hide; P.hide = null;
      P.x = h.x - h.side * 1.7; P.z = h.z;
      UI.hide.style.display = 'none';
    }
    SBX.in.a2 = false;
    return;
  }
  const mv = SBX.move();
  const sp = 5.2 * (S.up.boots ? 1.1 : 1) * (P.speedT > 0 ? 1.5 : 1) * (P.crouch ? 0.5 : 1);
  P.x += mv.x * sp * dt; P.z += mv.z * sp * dt;
  const pp = { x: P.x, z: P.z };
  SBX.collide(pp, boxes, 0.5);
  P.x = pp.x; P.z = pp.z;
  if (mv.mag > 0.1 && !P.crouch) { P.stepT -= dt; if (P.stepT <= 0) { P.stepT = 0.42; Snd.step(); } }

  if (SBX.eat('a2')) {
    if (screech) P.lookT = 1;
    else { P.crouch = !P.crouch; refreshHud(); }
  }
  const pr = nearest();
  const R = rooms[P.cur];
  let txt = pr ? PROMPT[pr.type] : null;
  if (!txt && R && R.locked && !R.open && Math.abs(P.z - R.z1) < 4) txt = P.key ? '🔓 문으로 가까이' : '🔒 열쇠를 찾으세요' + (R.i === 49 ? ' (Figure 조심!)' : '');
  UI.prompt.style.display = txt ? 'block' : 'none';
  if (txt) UI.prompt.textContent = txt;
  if (SBX.eat('a1') && pr) doInteract(pr);

  // 문
  if (R && !R.open && Math.abs(P.z - R.z1) < 3.2) {
    if (!R.locked || P.key) {
      R.open = true; Snd.door();
      if (R.locked) { P.key = false; refreshHud(); }
      R.boxes.splice(R.boxes.indexOf(R.door.box), 1);
      boxes = boxes.filter(b => b !== R.door.box);
    } else if (!P._lt || P._lt < performance.now()) {
      P._lt = performance.now() + 2500;
      SBX.toast('🔒 잠겨 있어요! 이 방의 열쇠를 찾으세요', '#f87171');
    }
  }
  if (R && R.open && R.door.m.position.y < 5.8) R.door.m.position.y += dt * 4;

  // 방 이동
  if (P.z >= (P.cur + 1) * RL + 0.8 && P.cur < NR - 1) {
    P.cur++;
    if (P.cur > P.max) {
      P.max = P.cur; S.best = Math.max(S.best, P.max + 1);
      checkAch(); persist(); startEvent();
    }
    if (P.cur === 49) spawnFigure();
    ensureRooms(); refreshHud();
  }
  if (P.cur >= NR - 1 && P.z > NR * RL - 2) winGame();
}

function updateLights(dt) {
  if (P.speedT > 0) P.speedT -= dt;
  if (P.lightT > 0) P.lightT -= dt;
  if (P.flareT > 0) P.flareT -= dt;
  lamps.forEach((l, k) => {
    const r = rooms[P.cur + k];
    l.color.setHex(r ? r.lampColor : 0xffc880);
    l.position.set(0, RH - 0.8, (P.cur + k) * RL + RL / 2);
    const base = (k === 0 ? 1.1 : 0.7) * (P.flareT > 0 ? 2.5 : 1);
    l.intensity = base * (flick > 0 ? (Math.random() < 0.5 ? 0.1 : 1) : 1);
  });
  torch.distance = (S.up.torch ? 20 : 14) + (P.lightT > 0 ? 14 : 0);
  torch.intensity = 0.8 + (P.lightT > 0 ? 0.6 : 0) + (S.up.torch ? 0.2 : 0);
  scene.fog.far = P.flareT > 0 ? 70 : 42;
}

function updateCamera() {
  const hh = P.hide ? 1.1 : P.crouch ? 1.1 : 1.7;
  cam.position.set(P.x, hh, P.z);
  const lp = Math.max(-1, Math.min(1, 0.35 - SBX.pitch));
  cam.rotation.order = 'YXZ';
  cam.rotation.set(lp, SBX.yaw, 0);
}

SBX.start('doors', save => {
  mergeSave(save);
  buildHud();
  SBX.sens = S.set.sens;
  window.SBX_POS = () => [P.x, 0, P.z, SBX.yaw + Math.PI];
  SBX.onFlush = persist;
  SBX.onRespawn = () => { if (!P.dead) revive(); };
  document.querySelectorAll('.ab').forEach((e, i) => { e.id = 'btnA' + (i + 1); });
  P.dead = true;           // 로비 화면 동안 정지
  ensureRooms(); refreshInv(); refreshHud();
  showLobby();
  let acc = 0;
  SBX.loop(dt => {
    if (!UI.cur) {            // 패널(상점/로비/사망)이 열려 있으면 게임 정지
      updatePlayer(dt);
      updateEvents(dt);
    }
    updateLights(dt);
    updateCamera();
    acc += dt; if (acc > 0.25) { acc = 0; refreshHud(); }
    renderer.render(scene, cam);
  });
});
