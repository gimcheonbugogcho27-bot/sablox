/* ============================================================
   🌱 정원 가꾸기 — 설정 / 작물 / 날씨 / 펫 / 저장
   ============================================================ */
'use strict';
const T = THREE;
const $ = SBX.$;

// ---------- 작물 (20종) ----------
// price: 씨앗 가격, dur: 성장 시간(초), sell: 기본 판매가, rg: 재수확 시간(초, 있으면 여러 번 수확), stock: 재입고 때 최대 수량
const CROPS = [
  { id: 'carrot',   n: '당근',       e: '🥕', c: 0xff8a1a, price: 10,      dur: 20,   sell: 18,      stock: 30 },
  { id: 'straw',    n: '딸기',       e: '🍓', c: 0xff3b55, price: 60,      dur: 45,   sell: 110,     rg: 30,  stock: 25 },
  { id: 'blue',     n: '블루베리',   e: '🫐', c: 0x4a5aff, price: 400,     dur: 90,   sell: 700,     rg: 60,  stock: 20 },
  { id: 'tomato',   n: '토마토',     e: '🍅', c: 0xff2a1a, price: 900,     dur: 140,  sell: 1700,    rg: 90,  stock: 18 },
  { id: 'corn',     n: '옥수수',     e: '🌽', c: 0xffe14a, price: 2000,    dur: 200,  sell: 4200,    rg: 140, stock: 15 },
  { id: 'daff',     n: '수선화',     e: '🌼', c: 0xfff06a, price: 3500,    dur: 240,  sell: 7600,    stock: 12 },
  { id: 'pump',     n: '호박',       e: '🎃', c: 0xff7a1a, price: 6000,    dur: 320,  sell: 15000,   stock: 10 },
  { id: 'melon',    n: '수박',       e: '🍉', c: 0x2faa4a, price: 20000,   dur: 480,  sell: 56000,   stock: 8 },
  { id: 'apple',    n: '사과',       e: '🍎', c: 0xe02a2a, price: 38000,   dur: 600,  sell: 110000,  rg: 420, stock: 7 },
  { id: 'bamboo',   n: '대나무',     e: '🎍', c: 0x5acc5a, price: 60000,   dur: 700,  sell: 190000,  stock: 6 },
  { id: 'coco',     n: '코코넛',     e: '🥥', c: 0xa0724a, price: 110000,  dur: 900,  sell: 360000,  rg: 600, stock: 5 },
  { id: 'cactus',   n: '선인장',     e: '🌵', c: 0x3aa86a, price: 170000,  dur: 1000, sell: 600000,  stock: 5 },
  { id: 'dragon',   n: '용과',       e: '🐉', c: 0xff3ac8, price: 300000,  dur: 1200, sell: 1100000, stock: 4 },
  { id: 'mango',    n: '망고',       e: '🥭', c: 0xffc43a, price: 520000,  dur: 1400, sell: 2000000, rg: 900, stock: 4 },
  { id: 'grape',    n: '포도',       e: '🍇', c: 0x8a3aff, price: 900000,  dur: 1600, sell: 3800000, rg: 1100, stock: 3 },
  { id: 'mush',     n: '요정버섯',   e: '🍄', c: 0xff5a9a, price: 1500000, dur: 1800, sell: 7000000, stock: 3 },
  { id: 'pepper',   n: '유령고추',   e: '🌶️', c: 0xdd1a3a, price: 2600000, dur: 2100, sell: 13000000, rg: 1400, stock: 2 },
  { id: 'cacao',    n: '카카오',     e: '🍫', c: 0x6a3a1a, price: 4500000, dur: 2400, sell: 25000000, stock: 2 },
  { id: 'ember',    n: '불꽃백합',   e: '🔥', c: 0xff6a1a, price: 9000000, dur: 3000, sell: 56000000, stock: 1 },
  { id: 'sugar',    n: '설탕사과',   e: '🍭', c: 0xff8acf, price: 20000000, dur: 3600, sell: 130000000, stock: 1 }
];
const CMAP = {}; CROPS.forEach(c => CMAP[c.id] = c);

// ---------- 날씨 (이벤트) ----------
const WEATHERS = {
  clear:   { n: '☀️ 맑음', bg: 0x8fd0ff, speed: 1, mut: null },
  rain:    { n: '🌧️ 비 (성장 ×1.5 · 젖음)', bg: 0x6a8aa8, speed: 1.5, mut: { id: 'wet', n: '💧 젖은', k: 2, p: 0.6 }, w: 40 },
  frost:   { n: '❄️ 서리 (얼음 ×4)', bg: 0xbfe4ff, speed: 1, mut: { id: 'frz', n: '🧊 얼음', k: 4, p: 0.55 }, w: 25 },
  thunder: { n: '⛈️ 번개 폭풍 (감전 ×8)', bg: 0x3a3a5a, speed: 1.2, mut: { id: 'shock', n: '⚡ 감전', k: 8, p: 0.4 }, w: 15 },
  moon:    { n: '🌙 달빛 (달빛 ×5)', bg: 0x1a2250, speed: 1, mut: { id: 'moon', n: '🌙 달빛', k: 5, p: 0.5 }, w: 15 },
  meteor:  { n: '☄️ 유성우 (천체 ×15)', bg: 0x20103a, speed: 1, mut: { id: 'cele', n: '☄️ 천체', k: 15, p: 0.3 }, w: 5 }
};
const GOLD_MUT = { n: '✨ 황금', k: 6, p: 0.02 };
const RAINBOW_MUT = { n: '🌈 무지개', k: 20, p: 0.004 };

// ---------- 펫 ----------
const PETS = [
  { id: 'bunny', n: '토끼', e: '🐰', rare: 0, desc: '12초마다 다 자란 작물을 자동 수확', c: 0xffffff },
  { id: 'cat',   n: '고양이', e: '🐱', rare: 0, desc: '판매가 +15%', c: 0xffa040 },
  { id: 'bee',   n: '꿀벌', e: '🐝', rare: 0, desc: '변이 확률 +50%', c: 0xffe14a },
  { id: 'dog',   n: '강아지', e: '🐶', rare: 0, desc: '성장 속도 +10%', c: 0xc08a4a },
  { id: 'fox',   n: '여우', e: '🦊', rare: 1, desc: '판매가 +30%', c: 0xff6a1a },
  { id: 'panda', n: '판다', e: '🐼', rare: 1, desc: '성장 속도 +25%', c: 0x444444 },
  { id: 'dragon', n: '아기 용', e: '🐲', rare: 2, desc: '판매 +40% · 성장 +20% · 변이 +80%', c: 0x44dd66 }
];
const PMAP = {}; PETS.forEach(p => PMAP[p.id] = p);
const EGGS = [
  { id: 'common', n: '일반 알', e: '🥚', price: 2500, pool: [['bunny', 30], ['cat', 30], ['bee', 25], ['dog', 25], ['fox', 4]] },
  { id: 'rare', n: '희귀 알', e: '🪺', price: 80000, pool: [['fox', 40], ['panda', 40], ['bee', 10], ['dragon', 6]] }
];

// ---------- 장비/업그레이드 ----------
const GEAR = [
  { id: 'can', n: '🚿 물뿌리개', desc: '자라는 작물을 탭하면 성장 15% 단축 (쿨 6초)', price: 500 },
  { id: 'sprinkler', n: '💦 스프링클러 (설치형)', desc: '설치한 밭과 주변 밭의 성장 +50%', price: 5000, multi: true },
  { id: 'harvestall', n: '🧺 전체 수확', desc: '버튼 한 번으로 다 자란 작물을 한꺼번에 수확', price: 20000 },
  { id: 'plantall', n: '🌱 전체 심기', desc: '버튼 한 번으로 빈 밭에 선택한 씨앗을 심어요', price: 35000 },
  { id: 'fert', n: '🧪 비료 (소모품)', desc: '작물을 탭하면 성장 40% 단축', price: 1500, multi: true }
];

// ---------- 퀘스트 ----------
const QUESTS = [
  { id: 'plant20', t: '작물 20번 심기', k: 'plant', n: 20, r: 300 },
  { id: 'plant60', t: '작물 60번 심기', k: 'plant', n: 60, r: 900 },
  { id: 'harv15', t: '작물 15번 수확', k: 'harvest', n: 15, r: 400 },
  { id: 'harv50', t: '작물 50번 수확', k: 'harvest', n: 50, r: 1500 },
  { id: 'mut3', t: '변이 작물 3개 수확', k: 'mut', n: 3, r: 800 },
  { id: 'sell10k', t: '판매로 1만 골드 벌기', k: 'earn', n: 10000, r: 600 },
  { id: 'sell1m', t: '판매로 100만 골드 벌기', k: 'earn', n: 1000000, r: 30000 },
  { id: 'rain', t: '비 오는 날 수확 3번', k: 'rainH', n: 3, r: 700 }
];
const ACHS = [
  { id: 'h100', t: '수확 100개', test: s => s.harvested >= 100, r: 800 },
  { id: 'h1000', t: '수확 1000개', test: s => s.harvested >= 1000, r: 12000 },
  { id: 'rainbow', t: '무지개 작물 수확', test: s => s.rainbow >= 1, r: 50000 },
  { id: 'pet3', t: '펫 3마리 모으기', test: s => s.pets.length >= 3, r: 5000 },
  { id: 'rebirth', t: '첫 환생', test: s => s.rebirth >= 1, r: 100000 },
  { id: 'rich', t: '누적 판매 1억', test: s => s.earned >= 1e8, r: 500000 }
];

const REBIRTH_NEED = 5e8;
const rebirthBonus = s => 1 + s.rebirth * 0.5;

// ---------- 저장 ----------
const COLS = 6, MAXPL = 36;
const DEFAULT = {
  money: 30, seeds: { carrot: 3 }, plots: [], unlocked: 6, bag: [], sel: 'carrot',
  gear: {}, sprinklers: [], fert: 0, stock: {}, restockAt: 0, pets: [], active: [], egg: null,
  harvested: 0, planted: 0, earned: 0, rainbow: 0, rebirth: 0, quests: [], questDay: '', ach: {}, loginDay: '',
  set: { sound: true, sens: 1 }
};
let S = JSON.parse(JSON.stringify(DEFAULT));
function mergeSave(save) {
  if (!save || typeof save !== 'object') return;
  S = Object.assign(S, save);
  S.set = Object.assign({ sound: true, sens: 1 }, save.set || {});
  ['seeds', 'gear', 'stock', 'ach'].forEach(k => { if (!S[k] || typeof S[k] !== 'object' || Array.isArray(S[k])) S[k] = {}; });
  ['plots', 'bag', 'pets', 'active', 'sprinklers', 'quests'].forEach(k => { if (!Array.isArray(S[k])) S[k] = []; });
  while (S.plots.length < MAXPL) S.plots.push(null);
  S.plots = S.plots.slice(0, MAXPL);
  S.unlocked = Math.max(6, Math.min(MAXPL, S.unlocked | 0));
  if (!CMAP[S.sel]) S.sel = 'carrot';
  S.active = S.active.filter(id => S.pets.includes(id)).slice(0, 3);
}
function persist() { S.t = Date.now(); SBX.save(S); }
const plotCost = n => Math.floor(150 * Math.pow(1.4, n - 6));
function today() { return new Date().toISOString().slice(0, 10); }
function rollQuests() {
  if (S.questDay === today() && S.quests.length) return;
  S.quests = QUESTS.slice().sort(() => Math.random() - 0.5).slice(0, 3).map(q => ({ id: q.id, prog: 0, done: false, claimed: false }));
  S.questDay = today();
}
function questAdd(kind, n) {
  S.quests.forEach(q => {
    const d = QUESTS.find(x => x.id === q.id);
    if (!d || q.done || d.k !== kind) return;
    q.prog = Math.min(d.n, q.prog + n);
    if (q.prog >= d.n) { q.done = true; SBX.toast('📜 퀘스트 완료: ' + d.t, '#fde047'); }
  });
}
function checkAch() {
  ACHS.forEach(a => { if (!S.ach[a.id] && a.test(S)) { S.ach[a.id] = 1; S.money += a.r; SBX.toast('🏅 업적: ' + a.t + ' (+' + SBX.fmt(a.r) + ')', '#fde047'); } });
}

// ---------- 사운드 ----------
const Snd = {
  ctx: null,
  init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; } },
  tone(f, d, type, v, slide) {
    if (!S.set.sound) return; this.init(); const c = this.ctx; if (!c) return;
    const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), c.currentTime + d);
    g.gain.value = v || 0.07; g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + d);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + d);
  },
  plant() { this.tone(300, 0.1, 'triangle', 0.06, 200); },
  harvest() { this.tone(700, 0.12, 'square', 0.05, 400); },
  sell() { [800, 1000, 1300].forEach((f, i) => setTimeout(() => this.tone(f, 0.12, 'square', 0.05), i * 70)); },
  hatch() { [500, 700, 900, 1200].forEach((f, i) => setTimeout(() => this.tone(f, 0.18, 'triangle', 0.07), i * 110)); },
  no() { this.tone(180, 0.15, 'sawtooth', 0.06, -60); }
};
addEventListener('pointerdown', () => Snd.init(), { once: true });
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
function wpick(list) { const t = list.reduce((a, x) => a + x[1], 0); let r = Math.random() * t; for (const x of list) { r -= x[1]; if (r <= 0) return x[0]; } return list[0][0]; }

/* ============================================================
   월드: 씬 / 밭 / 식물 메시 / 날씨 이펙트 / 펫
   ============================================================ */
const renderer = new T.WebGLRenderer({ canvas: $('cv'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
const scene = new T.Scene();
scene.background = new T.Color(0x8fd0ff);
scene.fog = new T.Fog(0x8fd0ff, 40, 110);
const cam = new T.PerspectiveCamera(60, 1, 0.1, 200);
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const hemi = new T.HemisphereLight(0xffffff, 0x6a9a4a, 0.95);
scene.add(hemi);
const sun = new T.DirectionalLight(0xfff4d6, 0.8);
sun.position.set(15, 30, 10);
sun.castShadow = true;
sun.shadow.camera.left = sun.shadow.camera.bottom = -25;
sun.shadow.camera.right = sun.shadow.camera.top = 25;
scene.add(sun);

const ground = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshLambertMaterial({ color: 0x5fae4a }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ---------- 울타리 / 나무 / 꽃 ----------
const woodMat = new T.MeshLambertMaterial({ color: 0x8a5a2a });
for (let a = -18; a <= 18; a += 2) {
  [[a, -13], [a, 13]].forEach(([x, z]) => {
    const p = new T.Mesh(new T.BoxGeometry(0.4, 1.4, 0.4), woodMat); p.position.set(x, 0.7, z); scene.add(p);
  });
}
for (let a = -12; a <= 12; a += 2) {
  [[-19, a], [19, a]].forEach(([x, z]) => {
    const p = new T.Mesh(new T.BoxGeometry(0.4, 1.4, 0.4), woodMat); p.position.set(x, 0.7, z); scene.add(p);
  });
}
const rails = [[0, -13, 38, 0.2, 0.3], [0, 13, 38, 0.2, 0.3], [-19, 0, 0.3, 0.2, 26], [19, 0, 0.3, 0.2, 26]];
rails.forEach(r => { const m = new T.Mesh(new T.BoxGeometry(r[2], r[3] + 0.2, r[4]), woodMat); m.position.set(r[0], 1, r[1]); scene.add(m); });
for (let i = 0; i < 22; i++) {
  const a = i * 0.3, r = 26 + (i % 4) * 5;
  const t = new T.Group();
  const tr = new T.Mesh(new T.CylinderGeometry(0.5, 0.6, 3, 6), woodMat); tr.position.y = 1.5;
  const lv = new T.Mesh(new T.SphereGeometry(2.4, 8, 6), new T.MeshLambertMaterial({ color: 0x2f8a3a })); lv.position.y = 4.2;
  t.add(tr, lv);
  t.position.set(Math.cos(a * 3.1) * r, 0, Math.sin(a * 3.1) * r);
  scene.add(t);
}
const flowerCols = [0xff6a9a, 0xffe14a, 0xffffff, 0xaa6aff];
for (let i = 0; i < 60; i++) {
  const f = new T.Mesh(new T.SphereGeometry(0.15, 6, 5), new T.MeshLambertMaterial({ color: pick(flowerCols) }));
  f.position.set(rand(-17, 17), 0.15, rand(-12, 12));
  if (Math.abs(f.position.z) < 9 && Math.abs(f.position.x) < 9) continue;
  scene.add(f);
}

// ---------- 판매대 / 상점 간판 ----------
const stand = new T.Mesh(new T.BoxGeometry(3.2, 1.4, 1.4), new T.MeshLambertMaterial({ color: 0xc58a3a }));
stand.position.set(0, 0.7, 10); scene.add(stand);
const roof = new T.Mesh(new T.BoxGeometry(3.8, 0.2, 2), new T.MeshLambertMaterial({ color: 0xe04a4a }));
roof.position.set(0, 3, 10); scene.add(roof);
[-1.6, 1.6].forEach(x => { const pl = new T.Mesh(new T.BoxGeometry(0.2, 3, 0.2), woodMat); pl.position.set(x, 1.5, 9.5); scene.add(pl); });

// ---------- 밭 ----------
const tileGeo = new T.BoxGeometry(2.1, 0.3, 2.1);
const soil = new T.MeshLambertMaterial({ color: 0x6a4424 });
const soilWet = new T.MeshLambertMaterial({ color: 0x3a2412 });
const lockMat = new T.MeshLambertMaterial({ color: 0x555a60 });
const tiles = [], plants = [], sprMesh = [];
for (let i = 0; i < MAXPL; i++) {
  const col = i % COLS, row = Math.floor(i / COLS);
  const m = new T.Mesh(tileGeo, soil);
  m.position.set((col - (COLS - 1) / 2) * 2.5, 0.15, (row - 2.5) * 2.5 - 1.5);
  m.receiveShadow = true;
  m.userData.i = i;
  scene.add(m);
  tiles.push(m); plants.push(null); sprMesh.push(null);
}
function tileNeighbors(i) {
  const col = i % COLS, row = Math.floor(i / COLS), out = [i];
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dc, dr]) => {
    const c = col + dc, r = row + dr;
    if (c >= 0 && c < COLS && r >= 0 && r < MAXPL / COLS) out.push(r * COLS + c);
  });
  return out;
}

// ---------- 식물 메시 ----------
const FLAG_COLOR = { wet: 0x3a8aff, frz: 0x8ae8ff, shock: 0xffee33, moon: 0xaa66ff, cele: 0xff55dd };
function buildPlant(crop) {
  const g = new T.Group();
  const stem = new T.Mesh(new T.CylinderGeometry(0.05, 0.08, 0.9, 5), new T.MeshLambertMaterial({ color: 0x2faa3a }));
  stem.position.y = 0.55;
  const fruit = new T.Mesh(new T.SphereGeometry(0.42, 12, 10), new T.MeshLambertMaterial({ color: crop.c }));
  fruit.position.y = 1.15;
  const leaf = new T.Mesh(new T.ConeGeometry(0.3, 0.5, 5), new T.MeshLambertMaterial({ color: 0x3fc04a }));
  leaf.position.set(0.25, 0.7, 0); leaf.rotation.z = -1;
  const leaf2 = leaf.clone(); leaf2.position.x = -0.25; leaf2.rotation.z = 1;
  g.add(stem, fruit, leaf, leaf2);
  g.userData.fruit = fruit;
  return g;
}
function addPlantMesh(i, pl) {
  const crop = CMAP[pl.s];
  if (!crop) return;
  const g = buildPlant(crop);
  g.position.set(tiles[i].position.x, 0.3, tiles[i].position.z);
  scene.add(g);
  plants[i] = { g, pl };
}
function removePlantMesh(i) {
  if (plants[i]) { scene.remove(plants[i].g); plants[i] = null; }
}
function rebuildPlants() {
  for (let i = 0; i < MAXPL; i++) removePlantMesh(i);
  S.plots.forEach((pl, i) => { if (pl) addPlantMesh(i, pl); });
}
function rebuildSprinklers() {
  sprMesh.forEach((m, i) => { if (m) { scene.remove(m); sprMesh[i] = null; } });
  S.sprinklers.forEach(i => {
    const g = new T.Group();
    const base = new T.Mesh(new T.CylinderGeometry(0.15, 0.2, 0.5, 8), new T.MeshLambertMaterial({ color: 0x4a90e2 }));
    base.position.y = 0.55;
    const ring = new T.Mesh(new T.TorusGeometry(0.35, 0.06, 6, 16), new T.MeshBasicMaterial({ color: 0x9fd4ff }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.85;
    g.add(base, ring);
    g.position.set(tiles[i].position.x + 0.8, 0.3, tiles[i].position.z + 0.8);
    scene.add(g);
    sprMesh[i] = g;
  });
}
function refreshTiles(wet) {
  tiles.forEach((m, i) => { m.material = i < S.unlocked ? (wet ? soilWet : soil) : lockMat; });
}

// ---------- 날씨 효과 ----------
const RAINN = 600;
const rainG = new T.BufferGeometry();
const rp = new Float32Array(RAINN * 3);
for (let i = 0; i < RAINN; i++) { rp[i * 3] = rand(-20, 20); rp[i * 3 + 1] = Math.random() * 20; rp[i * 3 + 2] = rand(-20, 20); }
rainG.setAttribute('position', new T.BufferAttribute(rp, 3));
const rainMat = new T.PointsMaterial({ color: 0xaad4ff, size: 0.25 });
const rainPts = new T.Points(rainG, rainMat);
rainPts.visible = false;
scene.add(rainPts);
let lightning = 0;
const meteors = [];
for (let i = 0; i < 6; i++) {
  const m = new T.Mesh(new T.SphereGeometry(0.4, 8, 6), new T.MeshBasicMaterial({ color: 0xffaa55 }));
  m.visible = false; scene.add(m); meteors.push({ m, t: 0 });
}

// ---------- 펫 ----------
const petMeshes = [];
function emojiSprite(e) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.font = '44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 32, 36);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true }));
  s.scale.set(1.2, 1.2, 1);
  return s;
}
function rebuildPets() {
  petMeshes.forEach(p => scene.remove(p.s)); petMeshes.length = 0;
  S.active.forEach((id, k) => {
    const d = PMAP[id]; if (!d) return;
    const s = emojiSprite(d.e); s.position.set(0, 1, 8); scene.add(s);
    petMeshes.push({ s, id, k, x: 0, z: 8 });
  });
}

// ---------- 플레이어 ----------
const me = SBX.mkChar(SBX.hueOf('x'), T);
scene.add(me);
const P = { x: 0, z: 8, face: 0 };

function prog(pl) {
  const dur = (pl.rg2 ? CMAP[pl.s].rg : CMAP[pl.s].dur) * 1000;
  return Math.min(1, (Date.now() - pl.t0) / dur);
}

/* ============================================================
   게임 로직: 성장 / 변이 / 수확 / 판매 / 날씨 / 재입고 / 펫 / 환생
   ============================================================ */
let weather = { t: 'clear', until: 0, next: Date.now() + 40000 };
let tool = 'seed';          // seed | spr | fert
let canCd = 0;
let petTimer = 0;

// ---------- 보너스 계산 ----------
function petBonus(kind) {
  let v = 0;
  S.active.forEach(id => {
    if (kind === 'sell') v += { cat: 0.15, fox: 0.3, dragon: 0.4 }[id] || 0;
    else if (kind === 'speed') v += { dog: 0.1, panda: 0.25, dragon: 0.2 }[id] || 0;
    else if (kind === 'mut') v += { bee: 0.5, dragon: 0.8 }[id] || 0;
  });
  return v;
}
function hasSprinkler(i) { return tileNeighbors(i).some(n => S.sprinklers.includes(n)); }
function growMul(i) {
  return WEATHERS[weather.t].speed * (1 + petBonus('speed')) * (hasSprinkler(i) ? 1.5 : 1);
}
function stockOf(id) { return S.stock[id] | 0; }

// ---------- 변이 ----------
function rollMutation(pl) {
  const bee = 1 + petBonus('mut');
  const list = [];
  if (Math.random() < RAINBOW_MUT.p * bee) list.push(RAINBOW_MUT);
  if (Math.random() < GOLD_MUT.p * bee) list.push(GOLD_MUT);
  Object.keys(pl.f || {}).forEach(id => {
    const w = Object.values(WEATHERS).find(x => x.mut && x.mut.id === id);
    if (w && Math.random() < w.mut.p * Math.min(1.8, bee)) list.push(w.mut);
  });
  if (!list.length) return { n: '', k: 1 };
  return list.reduce((a, b) => (b.k > a.k ? b : a));
}

// ---------- 심기 / 수확 ----------
function plantAt(i, id) {
  if (S.plots[i] || i >= S.unlocked) return false;
  if ((S.seeds[id] | 0) <= 0) return false;
  S.seeds[id]--;
  S.plots[i] = { s: id, t0: Date.now(), f: {} };
  addPlantMesh(i, S.plots[i]);
  S.planted++; questAdd('plant', 1);
  Snd.plant();
  return true;
}
function harvest(i) {
  const pl = S.plots[i];
  if (!pl || prog(pl) < 1) return false;
  const c = CMAP[pl.s], m = rollMutation(pl), size = 0.9 + Math.random() * 0.4;
  const v = Math.floor(c.sell * m.k * size);
  S.bag.push({ n: (m.n ? m.n + ' ' : '') + c.n, e: c.e, v });
  if (S.bag.length > 500) S.bag.shift();
  S.harvested++; questAdd('harvest', 1);
  if (m.k > 1) questAdd('mut', 1);
  if (weather.t === 'rain') questAdd('rainH', 1);
  if (m === RAINBOW_MUT) S.rainbow++;
  if (c.rg) { pl.rg2 = true; pl.t0 = Date.now(); pl.f = {}; }
  else { removePlantMesh(i); S.plots[i] = null; }
  Snd.harvest();
  checkAch();
  return { c, m, v };
}
function harvestAll() {
  let n = 0, total = 0;
  for (let i = 0; i < S.unlocked; i++) { const r = harvest(i); if (r) { n++; total += r.v; } }
  return { n, total };
}
function plantAll() {
  let n = 0;
  for (let i = 0; i < S.unlocked; i++) { if (!S.plots[i] && plantAt(i, S.sel)) n++; else if (!S.plots[i]) break; }
  return n;
}
function bagValue() {
  const raw = S.bag.reduce((a, f) => a + f.v, 0);
  return Math.floor(raw * rebirthBonus(S) * (1 + petBonus('sell')));
}
function sellAll() {
  if (!S.bag.length) return 0;
  const v = bagValue();
  S.money += v; S.earned += v; questAdd('earn', v);
  const cnt = S.bag.length;
  S.bag = [];
  SBX.award(Math.min(50, v / 200 + cnt));
  Snd.sell(); checkAch();
  return v;
}

// ---------- 탭 동작 ----------
function tap(i) {
  if (i >= S.unlocked) { SBX.toast('🔒 상점에서 밭을 넓히세요'); Snd.no(); return; }
  const pl = S.plots[i];
  if (tool === 'spr') {
    if (S.sprinklers.includes(i)) { SBX.toast('이미 스프링클러가 있어요'); return; }
    if ((S.gear.sprinkler | 0) <= 0) { SBX.toast('💦 스프링클러가 없어요. 상점에서 사세요'); tool = 'seed'; refreshBar(); return; }
    S.gear.sprinkler--; S.sprinklers.push(i); rebuildSprinklers(); SBX.toast('💦 스프링클러 설치!', '#7dd3fc');
    if (!S.gear.sprinkler) tool = 'seed';
    persist(); refreshBar(); return;
  }
  if (!pl) {
    const id = S.sel;
    if ((S.seeds[id] | 0) <= 0) { SBX.toast('씨앗이 없어요! 🛒 상점에서 사세요'); Snd.no(); return; }
    plantAt(i, id); persist(); refreshBar(); return;
  }
  if (prog(pl) >= 1) {
    const r = harvest(i);
    if (r) SBX.toast(`${r.c.e} ${r.m.n} ${r.c.n} 수확! 💰 ${SBX.fmt(r.v)}`, r.m.k > 1 ? '#fde047' : '#86efac');
    persist(); refreshBar(); return;
  }
  if (tool === 'fert') {
    if ((S.fert | 0) <= 0) { SBX.toast('🧪 비료가 없어요'); tool = 'seed'; refreshBar(); return; }
    S.fert--; pl.t0 -= (pl.rg2 ? CMAP[pl.s].rg : CMAP[pl.s].dur) * 400;
    SBX.toast('🧪 성장 40% 단축!', '#86efac'); if (!S.fert) tool = 'seed'; persist(); refreshBar(); return;
  }
  if (S.gear.can) {
    if (canCd <= 0) { pl.t0 -= (pl.rg2 ? CMAP[pl.s].rg : CMAP[pl.s].dur) * 150; canCd = 6; SBX.toast('🚿 성장 15% 단축!', '#7dd3fc'); persist(); }
    else SBX.toast('🚿 재충전 중… ' + Math.ceil(canCd) + 's');
  } else {
    const c = CMAP[pl.s];
    SBX.toast(`${c.e} 자라는 중… ${Math.ceil((pl.rg2 ? c.rg : c.dur) * (1 - prog(pl)))}초`);
  }
}

// ---------- 날씨 ----------
function setWeather(t, ms) {
  weather.t = t; weather.until = Date.now() + ms;
  const w = WEATHERS[t];
  scene.background.set(w.bg); scene.fog.color.set(w.bg);
  rainPts.visible = t === 'rain' || t === 'thunder' || t === 'frost';
  rainMat.color.setHex(t === 'frost' ? 0xffffff : 0xaad4ff);
  hemi.intensity = t === 'moon' || t === 'meteor' ? 0.5 : t === 'thunder' ? 0.65 : 0.95;
  if (t !== 'clear') SBX.banner(w.n.split(' (')[0] + ' 이벤트!<br><small style="font-size:14px">' + (w.n.split(' (')[1] || '').replace(')', '') + '</small>', 2600);
  refreshWeatherUi();
  refreshTiles(t === 'rain' || t === 'thunder');
}
function updateWeather(dt) {
  const now = Date.now();
  if (weather.t === 'clear' && now > weather.next) {
    const list = Object.keys(WEATHERS).filter(k => k !== 'clear').map(k => [k, WEATHERS[k].w]);
    setWeather(wpick(list), 45000 + Math.random() * 25000);
  } else if (weather.t !== 'clear' && now > weather.until) {
    setWeather('clear', 0);
    weather.next = now + 80000 + Math.random() * 80000;
  }
  if (weather.t === 'thunder') { lightning -= dt; if (lightning <= 0) { lightning = rand(2, 6); hemi.intensity = 2.5; setTimeout(() => { hemi.intensity = 0.65; }, 120); } }
  if (weather.t === 'meteor') {
    meteors.forEach(m => {
      if (m.t <= 0 && Math.random() < dt * 0.6) { m.t = 1.2; m.x = rand(-15, 15); m.z = rand(-10, 8); m.m.visible = true; }
      if (m.t > 0) { m.t -= dt; m.m.position.set(m.x + (1.2 - m.t) * 8, 22 - (1.2 - m.t) * 20, m.z); if (m.t <= 0) m.m.visible = false; }
    });
  }
  if (rainPts.visible) {
    const a = rainG.attributes.position, fall = weather.t === 'frost' ? 4 : 18;
    for (let i = 0; i < RAINN; i++) { let y = a.getY(i) - fall * dt; if (y < 0) y = 20; a.setY(i, y); }
    a.needsUpdate = true; rainPts.position.set(P.x, 0, P.z);
  }
}

// ---------- 재입고 ----------
function restock() {
  CROPS.forEach((c, idx) => {
    const base = Math.random();
    let n = 0;
    if (idx <= 1) n = c.stock;                              // 당근/딸기는 항상 가득
    else if (base < 0.75 - idx * 0.02) n = Math.max(1, Math.floor(c.stock * rand(0.4, 1)));
    S.stock[c.id] = n;
  });
  S.restockAt = Date.now() + 300000;
}
function ensureStock() {
  if (!S.restockAt || Date.now() >= S.restockAt) restock();
}

// ---------- 펫 / 알 ----------
function hatchEgg() {
  if (!S.egg || Date.now() < S.egg.done) return null;
  const e = EGGS.find(x => x.id === S.egg.id);
  const id = wpick(e.pool);
  S.egg = null;
  let dup = false;
  if (S.pets.includes(id)) { dup = true; S.money += Math.floor(e.price * 0.4); }
  else { S.pets.push(id); if (S.active.length < 3) S.active.push(id); }
  rebuildPets(); Snd.hatch(); checkAch(); persist();
  return { id, dup, refund: Math.floor(e.price * 0.4) };
}
function updatePets(dt) {
  petMeshes.forEach((p, k) => {
    const tx = P.x + Math.cos(k * 2.1 + performance.now() / 1500) * 2, tz = P.z + 1.6 + Math.sin(k * 2.1 + performance.now() / 1500) * 1.4;
    p.x += (tx - p.x) * Math.min(1, dt * 3); p.z += (tz - p.z) * Math.min(1, dt * 3);
    p.s.position.set(p.x, 0.9 + Math.abs(Math.sin(performance.now() / 250 + k)) * 0.3, p.z);
  });
  if (S.active.includes('bunny')) {
    petTimer += dt;
    if (petTimer > 12) {
      petTimer = 0;
      for (let i = 0; i < S.unlocked; i++) {
        if (S.plots[i] && prog(S.plots[i]) >= 1) { const r = harvest(i); if (r) { SBX.toast('🐰 토끼가 ' + r.c.n + ' 수확!', '#86efac'); persist(); refreshBar(); } break; }
      }
    }
  }
}

// ---------- 환생 ----------
function canRebirth() { return S.money + bagValue() >= REBIRTH_NEED; }
function doRebirth() {
  if (!canRebirth()) return false;
  S.rebirth++;
  S.money = 30; S.seeds = { carrot: 3 }; S.plots = new Array(MAXPL).fill(null); S.unlocked = 6;
  S.bag = []; S.sprinklers = []; S.fert = 0; S.gear = {}; S.sel = 'carrot'; S.stock = {}; S.restockAt = 0;
  restock();
  rebuildPlants(); rebuildSprinklers(); refreshTiles(false);
  checkAch(); persist();
  return true;
}

// ---------- 성장 업데이트 ----------
function updateGrowth(dt) {
  const mut = WEATHERS[weather.t].mut;
  plants.forEach((p, i) => {
    if (!p) return;
    const pl = p.pl, pr = prog(pl);
    if (pr < 1) {
      const mul = growMul(i);
      if (mul > 1) pl.t0 -= dt * 1000 * (mul - 1);
      if (mut) pl.f[mut.id] = 1;
    }
    const sc = 0.25 + pr * 0.75;
    p.g.scale.setScalar(sc);
    const fr = p.g.userData.fruit;
    if (pr >= 1) { fr.position.y = 1.15 + Math.sin(Date.now() / 250 + i) * 0.08; fr.scale.setScalar(1.15); }
    else fr.scale.setScalar(1);
    const fl = Object.keys(pl.f || {})[0];
    fr.material.emissive.setHex(fl ? FLAG_COLOR[fl] || 0 : 0);
    fr.material.emissiveIntensity = fl ? 0.35 : 0;
  });
}

/* ============================================================
   UI: HUD / 하단 바 / 상점(씨앗·장비·펫) / 퀘스트 / 기록·환생 / 설정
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
  UI.money = el('div', { className: 'chip', style: 'left:10px;top:10px;font-size:16px' }, '💰 0');
  UI.weather = el('div', { className: 'chip', style: 'left:10px;top:46px;max-width:60vw' }, '☀️ 맑음');
  UI.bag = el('div', { className: 'chip', style: 'left:10px;top:82px' }, '🧺 0개');
  UI.stock = el('div', { className: 'chip', style: 'left:10px;top:118px;font-size:12px' }, '🔄 재입고');
  UI.pets = el('div', { className: 'chip', style: 'left:10px;top:150px;display:none;font-size:12px' }, '');
  const col = el('div', { style: 'position:absolute;right:8px;top:8px;z-index:7;display:flex;flex-direction:column;gap:5px;align-items:stretch' });
  UI.btnShop = el('button', { className: 'btn' }, '🛒 상점');
  UI.btnSell = el('button', { className: 'btn g' }, '💰 전부 팔기');
  UI.btnHA = el('button', { className: 'btn o', style: 'display:none' }, '🧺 전체 수확');
  UI.btnPA = el('button', { className: 'btn', style: 'display:none;background:#0d9488' }, '🌱 전체 심기');
  const row = el('div', { style: 'display:flex;gap:5px' });
  UI.btnQ = el('button', { className: 'btn', style: 'flex:1;padding:8px' }, '📜');
  UI.btnS = el('button', { className: 'btn', style: 'flex:1;padding:8px' }, '📊');
  UI.btnC = el('button', { className: 'btn', style: 'flex:1;padding:8px' }, '⚙️');
  row.append(UI.btnQ, UI.btnS, UI.btnC);
  col.append(UI.btnShop, UI.btnSell, UI.btnHA, UI.btnPA, row);
  UI.bar = el('div', { style: 'position:absolute;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom));z-index:7;display:flex;gap:6px;max-width:96vw;overflow-x:auto;padding:4px' });
  hud.append(UI.money, UI.weather, UI.bag, UI.stock, UI.pets, col, UI.bar);
  UI.panel = el('div', { className: 'panel' });
  UI.box = el('div', {});
  UI.panel.appendChild(UI.box);
  document.body.appendChild(UI.panel);

  UI.btnShop.onclick = () => openPanel('shop');
  UI.btnQ.onclick = () => openPanel('quest');
  UI.btnS.onclick = () => openPanel('stats');
  UI.btnC.onclick = () => openPanel('set');
  UI.btnSell.onclick = () => {
    if (!S.bag.length) return SBX.toast('팔 작물이 없어요');
    const n = S.bag.length, v = sellAll();
    SBX.toast(`💰 ${n}개 판매! +${SBX.fmt(v)}`, '#fde047'); persist(); refreshBar();
  };
  UI.btnHA.onclick = () => {
    const r = harvestAll();
    SBX.toast(r.n ? `🧺 ${r.n}개 수확! (가치 ${SBX.fmt(r.total)})` : '수확할 작물이 없어요'); persist(); refreshBar();
  };
  UI.btnPA.onclick = () => {
    const n = plantAll();
    SBX.toast(n ? `🌱 ${n}개 심었어요` : '심을 수 없어요 (씨앗/빈 밭 확인)'); persist(); refreshBar();
  };
}
function closePanel() { UI.panel.style.display = 'none'; UI.cur = null; }
function head(t) { return '<h3 style="margin:0 0 8px;display:flex;justify-content:space-between;align-items:center">' + t + '<button class="btn r" id="pX" style="padding:4px 10px">닫기</button></h3>'; }
function bindX() { const b = document.getElementById('pX'); if (b) b.onclick = closePanel; }
function openPanel(k) {
  UI.cur = k; UI.panel.style.display = 'flex';
  ({ shop: renderShop, quest: renderQuests, stats: renderStats, set: renderSet })[k]();
}

// ---------- 하단 바 ----------
function refreshBar() {
  UI.money.textContent = '💰 ' + SBX.fmt(S.money);
  UI.bag.textContent = `🧺 ${S.bag.length}개 · 💰 ${SBX.fmt(bagValue())}`;
  UI.btnHA.style.display = S.gear.harvestall ? 'block' : 'none';
  UI.btnPA.style.display = S.gear.plantall ? 'block' : 'none';
  let h = CROPS.filter(c => (S.seeds[c.id] | 0) > 0 || (S.sel === c.id && tool === 'seed')).map(c =>
    `<button class="btn ${S.sel === c.id && tool === 'seed' ? 'g' : ''}" data-s="${c.id}" style="min-width:56px;padding:5px 7px;font-size:20px">${c.e}<br><small style="font-size:11px">×${S.seeds[c.id] | 0}</small></button>`).join('');
  if (S.gear.sprinkler) h += `<button class="btn ${tool === 'spr' ? 'g' : ''}" data-tool="spr" style="min-width:56px;padding:5px 7px;font-size:20px">💦<br><small style="font-size:11px">×${S.gear.sprinkler}</small></button>`;
  if (S.fert) h += `<button class="btn ${tool === 'fert' ? 'g' : ''}" data-tool="fert" style="min-width:56px;padding:5px 7px;font-size:20px">🧪<br><small style="font-size:11px">×${S.fert}</small></button>`;
  UI.bar.innerHTML = h;
  UI.bar.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { S.sel = b.dataset.s; tool = 'seed'; refreshBar(); });
  UI.bar.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => { tool = tool === b.dataset.tool ? 'seed' : b.dataset.tool; refreshBar(); SBX.toast(tool === 'spr' ? '💦 밭을 탭해 설치하세요' : tool === 'fert' ? '🧪 자라는 작물을 탭하세요' : '🌱 심기 모드'); });
  UI.pets.style.display = S.active.length ? 'block' : 'none';
  UI.pets.textContent = S.active.map(id => PMAP[id].e).join(' ') + ' 펫';
}
function refreshWeatherUi() { UI.weather.textContent = WEATHERS[weather.t].n; }
function refreshStockTimer() {
  const s = Math.max(0, Math.ceil((S.restockAt - Date.now()) / 1000));
  UI.stock.textContent = '🔄 씨앗 재입고 ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

// ---------- 상점 ----------
let shopTab = 'seed';
function renderShop() {
  ensureStock();
  const tabs = [['seed', '🌱 씨앗'], ['gear', '🛠️ 장비'], ['pet', '🐾 펫']];
  let h = head('🛒 상점 <small style="opacity:.7">💰 ' + SBX.fmt(S.money) + '</small>');
  h += '<div style="display:flex;gap:6px;margin-bottom:8px">' + tabs.map(t => `<button class="btn ${shopTab === t[0] ? 'g' : ''}" data-t="${t[0]}">${t[1]}</button>`).join('') + '</div>';
  if (shopTab === 'seed') {
    h += '<small style="opacity:.7">🔄 재입고 ' + Math.max(0, Math.ceil((S.restockAt - Date.now()) / 1000)) + '초 후 · 재고가 한정돼 있어요</small>';
    h += CROPS.map(c => {
      const st = stockOf(c.id);
      return `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>${c.e} <b>${c.n}</b> <small style="opacity:.7">${c.dur}초${c.rg ? ' · 재수확' : ''} · 판매 ${SBX.fmt(c.sell)}<br>재고 ${st}</small></span><span><button class="btn" data-b="${c.id}" ${S.money < c.price || st < 1 ? 'disabled' : ''}>💰 ${SBX.fmt(c.price)}</button> <button class="btn g" data-b5="${c.id}" ${S.money < c.price * 5 || st < 5 ? 'disabled' : ''}>×5</button></span></div>`;
    }).join('');
  } else if (shopTab === 'gear') {
    h += GEAR.map(g => {
      const own = g.multi ? (g.id === 'fert' ? S.fert : S.gear[g.id]) | 0 : !!S.gear[g.id];
      return `<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0"><span><b>${g.n}</b> ${g.multi ? '<small>(보유 ' + own + ')</small>' : ''}<br><small style="opacity:.7">${g.desc}</small></span>${!g.multi && own ? '<small>보유 ✅</small>' : `<button class="btn o" data-g="${g.id}" ${S.money < g.price ? 'disabled' : ''}>💰 ${SBX.fmt(g.price)}</button>`}</div>`;
    }).join('');
    if (S.unlocked < MAXPL) {
      const c = plotCost(S.unlocked + 1);
      h += `<hr style="opacity:.2"><div style="display:flex;justify-content:space-between;align-items:center"><span>🟫 <b>밭 넓히기</b> (${S.unlocked} → ${S.unlocked + 1})</span><button class="btn o" data-plot ${S.money < c ? 'disabled' : ''}>💰 ${SBX.fmt(c)}</button></div>`;
    }
  } else {
    h += '<b>🥚 알 구매</b>' + EGGS.map(e => `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>${e.e} <b>${e.n}</b></span><button class="btn o" data-egg="${e.id}" ${S.money < e.price || S.egg ? 'disabled' : ''}>💰 ${SBX.fmt(e.price)}</button></div>`).join('');
    if (S.egg) {
      const left = Math.ceil((S.egg.done - Date.now()) / 1000);
      h += left > 0 ? `<div style="margin:8px 0">🥚 부화 중… ${left}초</div>` : '<button class="btn g" id="bHatch">🐣 알 열기!</button>';
    }
    h += '<hr style="opacity:.2"><b>🐾 내 펫 (최대 3마리 장착)</b>' + (S.pets.length ? S.pets.map(id => { const d = PMAP[id], on = S.active.includes(id); return `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>${d.e} <b>${d.n}</b><br><small style="opacity:.7">${d.desc}</small></span><button class="btn ${on ? 'g' : ''}" data-p="${id}">${on ? '장착 중' : '장착'}</button></div>`; }).join('') : '<p style="opacity:.6">아직 펫이 없어요</p>');
  }
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { shopTab = b.dataset.t; renderShop(); });
  const buy = (id, n) => { const c = CMAP[id], tot = c.price * n; if (S.money >= tot && stockOf(id) >= n) { S.money -= tot; S.stock[id] -= n; S.seeds[id] = (S.seeds[id] | 0) + n; S.sel = id; tool = 'seed'; persist(); refreshBar(); } renderShop(); };
  UI.box.querySelectorAll('[data-b]').forEach(b => b.onclick = () => buy(b.dataset.b, 1));
  UI.box.querySelectorAll('[data-b5]').forEach(b => b.onclick = () => buy(b.dataset.b5, 5));
  UI.box.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    const g = GEAR.find(x => x.id === b.dataset.g);
    if (S.money >= g.price) { S.money -= g.price; if (g.id === 'fert') S.fert++; else if (g.multi) S.gear[g.id] = (S.gear[g.id] | 0) + 1; else S.gear[g.id] = 1; persist(); refreshBar(); }
    renderShop();
  });
  const bp = UI.box.querySelector('[data-plot]');
  if (bp) bp.onclick = () => { const c = plotCost(S.unlocked + 1); if (S.money >= c) { S.money -= c; S.unlocked++; refreshTiles(false); persist(); refreshBar(); } renderShop(); };
  UI.box.querySelectorAll('[data-egg]').forEach(b => b.onclick = () => { const e = EGGS.find(x => x.id === b.dataset.egg); if (S.money >= e.price && !S.egg) { S.money -= e.price; S.egg = { id: e.id, done: Date.now() + 20000 }; persist(); refreshBar(); } renderShop(); });
  const bh = document.getElementById('bHatch');
  if (bh) bh.onclick = () => { const r = hatchEgg(); if (r) SBX.banner(`${PMAP[r.id].e} ${PMAP[r.id].n} 부화!` + (r.dup ? `<br><small style="font-size:14px">이미 있는 펫이라 💰 ${SBX.fmt(r.refund)} 환급</small>` : ''), 2800); refreshBar(); renderShop(); };
  UI.box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const id = b.dataset.p, i = S.active.indexOf(id);
    if (i >= 0) S.active.splice(i, 1); else if (S.active.length < 3) S.active.push(id); else SBX.toast('최대 3마리까지 장착할 수 있어요');
    rebuildPets(); persist(); refreshBar(); renderShop();
  });
}

// ---------- 퀘스트/업적 ----------
function renderQuests() {
  rollQuests();
  let h = head('📜 오늘의 퀘스트');
  h += S.quests.map((q, i) => {
    const d = QUESTS.find(x => x.id === q.id); if (!d) return '';
    const pct = Math.floor(q.prog / d.n * 100);
    const btn = q.claimed ? '<small>수령 완료</small>' : q.done ? `<button class="btn g" data-c="${i}">💰 ${SBX.fmt(d.r)} 받기</button>` : `<small>💰 ${SBX.fmt(d.r)}</small>`;
    return `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;align-items:center"><span>${d.t}</span>${btn}</div><div style="height:8px;background:#0006;border-radius:5px;margin-top:4px"><div style="height:8px;width:${pct}%;background:#22c55e;border-radius:5px"></div></div><small style="opacity:.7">${SBX.fmt(q.prog)} / ${SBX.fmt(d.n)}</small></div>`;
  }).join('');
  h += '<hr style="opacity:.2"><b>🏅 업적</b>' + ACHS.map(a => `<div style="margin:4px 0;opacity:${S.ach[a.id] ? 1 : 0.5}">${S.ach[a.id] ? '✅' : '⬜'} ${a.t} <small>(💰 ${SBX.fmt(a.r)})</small></div>`).join('');
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const q = S.quests[+b.dataset.c], d = QUESTS.find(x => x.id === q.id);
    if (q.done && !q.claimed) { q.claimed = true; S.money += d.r; Snd.sell(); persist(); refreshBar(); }
    renderQuests();
  });
}

// ---------- 기록 / 환생 ----------
function renderStats() {
  const need = REBIRTH_NEED, have = S.money + bagValue();
  let h = head('📊 기록 · 환생');
  h += `<table style="width:100%;font-size:15px;line-height:1.9"><tr><td>🌱 심은 횟수</td><td>${S.planted}</td></tr><tr><td>🧺 수확한 작물</td><td>${S.harvested}</td></tr><tr><td>💰 누적 판매</td><td>${SBX.fmt(S.earned)}</td></tr><tr><td>🌈 무지개 작물</td><td>${S.rainbow}</td></tr><tr><td>🐾 펫</td><td>${S.pets.length} / ${PETS.length}</td></tr><tr><td>♻️ 환생</td><td>${S.rebirth}회 (판매가 ×${rebirthBonus(S).toFixed(1)})</td></tr></table>`;
  h += `<hr style="opacity:.2"><b>♻️ 환생</b><p style="font-size:13px;opacity:.8">돈이 ${SBX.fmt(need)} 이상이면 환생할 수 있어요. 돈·씨앗·밭·장비는 초기화되지만 <b>판매가가 영구 +50%</b>! 펫과 업적은 유지돼요.</p><div style="height:8px;background:#0006;border-radius:5px"><div style="height:8px;width:${Math.min(100, have / need * 100)}%;background:#a78bfa;border-radius:5px"></div></div><small>${SBX.fmt(have)} / ${SBX.fmt(need)}</small><br><button class="btn o" id="bReb" ${canRebirth() ? '' : 'disabled'} style="margin-top:8px">♻️ 환생하기</button>`;
  UI.box.innerHTML = h; bindX();
  const b = document.getElementById('bReb');
  if (b) b.onclick = () => { if (confirm('정말 환생할까요? 돈/씨앗/밭/장비가 초기화돼요.') && doRebirth()) { SBX.banner('♻️ 환생 완료!<br><small style="font-size:14px">판매가 ×' + rebirthBonus(S).toFixed(1) + '</small>', 2800); refreshBar(); renderStats(); } };
}
function renderSet() {
  let h = head('⚙️ 설정');
  h += `<div style="margin:10px 0"><label><input type="checkbox" id="sSnd" ${S.set.sound ? 'checked' : ''}> 🔊 효과음</label></div><div style="margin:10px 0">🎯 시점 민감도 <input type="range" id="sSens" min="0.4" max="2" step="0.1" value="${S.set.sens}"></div>`;
  h += '<hr style="opacity:.2"><b>🎮 도움말</b><div style="font-size:13px;line-height:1.7;opacity:.85">• 밭을 탭해서 씨앗을 심고, 다 자라면 탭해서 수확해요.<br>• 💰 전부 팔기로 작물을 팔아 씨앗과 밭을 늘려요.<br>• 비·서리·번개·달빛·유성우가 오면 변이 작물이 나올 수 있어요!<br>• 🐾 펫과 💦 스프링클러로 더 빨리 키워요.<br>• 이동: 조이스틱 / WASD · 시점: 화면 드래그</div>';
  UI.box.innerHTML = h; bindX();
  document.getElementById('sSnd').onchange = e => { S.set.sound = e.target.checked; persist(); };
  document.getElementById('sSens').oninput = e => { S.set.sens = +e.target.value; SBX.sens = S.set.sens; persist(); };
}

/* ============================================================
   메인: 입력 / 시작 / 루프
   ============================================================ */
// 탭 → 레이캐스트
const ray = new T.Raycaster(), v2 = new T.Vector2();
let downInfo = null;
$('cv').addEventListener('pointerdown', e => { downInfo = { x: e.clientX, y: e.clientY, t: performance.now() }; });
$('cv').addEventListener('pointerup', e => {
  if (!downInfo || UI.cur) return;
  const d = Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y), t = performance.now() - downInfo.t;
  downInfo = null;
  if (d > 10 || t > 400) return;
  v2.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(v2, cam);
  const targets = tiles.concat(plants.filter(Boolean).map(p => p.g.children).flat());
  const hit = ray.intersectObjects(targets, false)[0];
  if (!hit) return;
  let i = hit.object.userData.i;
  if (i === undefined) i = plants.findIndex(p => p && p.g.children.includes(hit.object));
  if (i >= 0) tap(i);
});

SBX.controls([], $('cv'), { jump: false });
SBX.pitch = 0.85;

SBX.start('garden', save => {
  mergeSave(save);
  rollQuests();
  buildHud();
  SBX.sens = S.set.sens;
  me.userData.body.material.color.setHSL(SBX.hueOf((SBX.user && SBX.user.name) || 'x'), 0.6, 0.5);
  window.SBX_POS = () => [P.x, 0, P.z, P.face];
  SBX.onFlush = persist;

  // 오프라인 재입고 / 일일 접속 보너스
  ensureStock();
  if (S.loginDay !== today()) {
    S.loginDay = today();
    const b = 200 * (S.rebirth + 1);
    S.money += b;
    setTimeout(() => SBX.toast('🎁 오늘 첫 접속 보너스 💰 ' + SBX.fmt(b), '#fde047'), 3500);
  }
  rebuildPlants(); rebuildSprinklers(); rebuildPets(); refreshTiles(false); refreshBar(); refreshStockTimer();
  SBX.banner('🌱 정원 가꾸기<br><small style="font-size:15px">밭을 탭해서 심고, 다 자라면 탭해서 수확!</small>', 3200);

  let saveT = 0, uiT = 0;
  SBX.loop(dt => {
    canCd = Math.max(0, canCd - dt);
    updateWeather(dt);
    updateGrowth(dt);
    updatePets(dt);
    // 이동
    const mv = SBX.move(), sp = 6;
    P.x = Math.max(-17, Math.min(17, P.x + mv.x * sp * dt));
    P.z = Math.max(-11, Math.min(11.5, P.z + mv.z * sp * dt));
    if (mv.mag > 0.1) { P.face = Math.atan2(mv.x, mv.z); me.rotation.y = P.face; }
    me.position.set(P.x, 0, P.z);
    me.userData.walk(dt, mv.mag * sp);
    // 재입고 / UI 갱신
    uiT += dt;
    if (uiT > 1) {
      uiT = 0; ensureStock(); refreshStockTimer(); refreshBar();
      if (UI.cur === 'shop' && shopTab === 'pet') renderShop();
    }
    saveT += dt; if (saveT > 30) { saveT = 0; persist(); }
    // 카메라
    const d = 13, cx = P.x + Math.sin(SBX.yaw) * Math.cos(SBX.pitch) * d, cz = P.z + Math.cos(SBX.yaw) * Math.cos(SBX.pitch) * d, cy = 1 + Math.sin(SBX.pitch) * d;
    cam.position.set(cx, Math.max(1.5, cy), cz);
    cam.lookAt(P.x, 0.5, P.z - 2);
    renderer.render(scene, cam);
  });
});
