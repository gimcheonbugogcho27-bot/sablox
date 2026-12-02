/* ============================================================
   🔪 머더 미스터리 — 설정 / 데이터 / 저장 / 사운드
   ============================================================ */
'use strict';
const T = THREE;
const $ = SBX.$;

// ---------- 칼 / 총 / 흔적 ----------
const KNIVES = [
  { n: '기본 칼', c: 0xcfd8dc, p: 0 },
  { n: '빨간 칼', c: 0xff3b3b, p: 60 },
  { n: '황금 칼', c: 0xffd54a, p: 200 },
  { n: '푸른 칼', c: 0x4ac3ff, p: 400 },
  { n: '보라 칼', c: 0xb36bff, p: 800 },
  { n: '초록 칼', c: 0x4aff8a, p: 1200 },
  { n: '불꽃 칼', c: 0xff7a1a, p: 2000 },
  { n: '얼음 칼', c: 0xbfefff, p: 3000 },
  { n: '무지개 칼', c: 0xff66cc, p: 6000 },
  { n: '어둠의 칼', c: 0x3a2a5a, p: 10000 }
];
const GUNS = [
  { n: '기본 권총', c: 0x4da3ff, p: 0 },
  { n: '은빛 권총', c: 0xdddddd, p: 300 },
  { n: '황금 권총', c: 0xffd54a, p: 1500 },
  { n: '레이저 건', c: 0xff3b8a, p: 4000 },
  { n: '네온 건', c: 0x39ffb0, p: 9000 }
];
const TRAILS = [
  { n: '없음', c: null, p: 0 },
  { n: '하얀 연기', c: 0xffffff, p: 150 },
  { n: '붉은 불꽃', c: 0xff4a2a, p: 500 },
  { n: '파란 번개', c: 0x4ab0ff, p: 1000 },
  { n: '하트', c: 0xff6ab0, p: 2500 }
];

// ---------- 맵 ----------
const MAPS = [
  { id: 'mansion', n: '🏚️ 낡은 저택', floor: 0x3a3358, wall: 0x241c3c, fog: 0x1a1530, accent: [0x6b4a8a, 0x4a6b8a, 0x8a4a5a, 0x5a8a6b], light: 0xffb060, size: 30, boxes: 16, seed: 7 },
  { id: 'factory', n: '🏭 버려진 공장', floor: 0x4a4a4e, wall: 0x2a2a30, fog: 0x1c1e22, accent: [0x8a6a2a, 0x6a6a70, 0x7a3a2a, 0x3a5a6a], light: 0xff9a40, size: 34, boxes: 22, seed: 19 },
  { id: 'space', n: '🚀 우주 정거장', floor: 0x1e2a4a, wall: 0x0e1430, fog: 0x080c1e, accent: [0x2a6aff, 0x2affb0, 0xaa2aff, 0xff2a8a], light: 0x60c0ff, size: 28, boxes: 14, seed: 31 }
];

// ---------- 게임 모드 ----------
const MODES = [
  { id: 'classic', n: '클래식', w: 70, mu: 1, sh: 1, time: 150, spd: 1, desc: '살인자 1 · 보안관 1' },
  { id: 'double', n: '더블 살인자', w: 15, mu: 2, sh: 2, time: 170, spd: 1, desc: '살인자 2 · 보안관 2' },
  { id: 'rush', n: '속도전', w: 15, mu: 1, sh: 1, time: 110, spd: 1.35, desc: '모두 빠르게! 시간도 짧아요' }
];

// ---------- 파워업 ----------
const POWERS = [
  { id: 'speed', e: '⚡', n: '속도 증가', c: 0xffe14a, dur: 8 },
  { id: 'shield', e: '🛡️', n: '방어막 (찌르기 1회 막기)', c: 0x4ac3ff, dur: 20 },
  { id: 'ghost', e: '👻', n: '투명화', c: 0xb36bff, dur: 6 }
];

// ---------- 퀘스트 / 업적 ----------
const QUEST_POOL = [
  { id: 'coin30', t: '코인 30개 모으기', k: 'coins', n: 30, r: 40 },
  { id: 'coin80', t: '코인 80개 모으기', k: 'coins', n: 80, r: 100 },
  { id: 'win3', t: '3번 승리하기', k: 'wins', n: 3, r: 80 },
  { id: 'kill5', t: '5명 처치하기', k: 'kills', n: 5, r: 90 },
  { id: 'round5', t: '5라운드 플레이', k: 'rounds', n: 5, r: 50 },
  { id: 'surv3', t: '시민으로 3번 생존', k: 'survive', n: 3, r: 70 },
  { id: 'sheriff2', t: '보안관으로 살인자 2번 잡기', k: 'hero', n: 2, r: 120 },
  { id: 'power6', t: '파워업 6개 먹기', k: 'power', n: 6, r: 60 }
];
const ACHIEVEMENTS = [
  { id: 'a_first', t: '첫 승리', test: s => s.wins >= 1, r: 30 },
  { id: 'a_win10', t: '10승 달성', test: s => s.wins >= 10, r: 100 },
  { id: 'a_win50', t: '50승 달성', test: s => s.wins >= 50, r: 400 },
  { id: 'a_kill20', t: '20명 처치', test: s => s.kills >= 20, r: 120 },
  { id: 'a_kill100', t: '100명 처치', test: s => s.kills >= 100, r: 500 },
  { id: 'a_hero', t: '영웅 (보안관으로 살인자 처치 5회)', test: s => s.heroKills >= 5, r: 200 },
  { id: 'a_round50', t: '50라운드 플레이', test: s => s.rounds >= 50, r: 150 },
  { id: 'a_lvl10', t: '레벨 10 도달', test: s => levelOf(s.xp).lvl >= 10, r: 250 }
];

// ---------- 레벨 ----------
function xpNeed(lvl) { return 60 + lvl * 40; }
function levelOf(xp) {
  let lvl = 1, left = xp;
  while (left >= xpNeed(lvl)) { left -= xpNeed(lvl); lvl++; }
  return { lvl, cur: left, need: xpNeed(lvl) };
}

// ---------- 저장 ----------
const DEFAULT_SAVE = {
  coins: 0, wins: 0, rounds: 0, kills: 0, heroKills: 0, deaths: 0, xp: 0,
  ownK: [0], ownG: [0], ownT: [0], knife: 0, gun: 0, trail: 0,
  quests: [], questDay: '', ach: {}, set: { sound: true, sens: 1, hints: true }, best: { coins: 0 }
};
let S = JSON.parse(JSON.stringify(DEFAULT_SAVE));
function mergeSave(save) {
  if (!save || typeof save !== 'object') return;
  S = Object.assign(S, save);
  S.set = Object.assign({ sound: true, sens: 1, hints: true }, save.set || {});
  S.best = Object.assign({ coins: 0 }, save.best || {});
  ['ownK', 'ownG', 'ownT'].forEach(k => { if (!Array.isArray(S[k]) || !S[k].length) S[k] = [0]; });
  if (!KNIVES[S.knife]) S.knife = 0;
  if (!GUNS[S.gun]) S.gun = 0;
  if (!TRAILS[S.trail]) S.trail = 0;
  if (!Array.isArray(S.quests)) S.quests = [];
  if (typeof S.ach !== 'object' || !S.ach) S.ach = {};
}
function persist() { SBX.save(S); }
function today() { return new Date().toISOString().slice(0, 10); }
function rollQuests() {
  if (S.questDay === today() && S.quests.length) return;
  const pool = QUEST_POOL.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  S.quests = pool.map(q => ({ id: q.id, prog: 0, done: false, claimed: false }));
  S.questDay = today();
}
function questDef(id) { return QUEST_POOL.find(q => q.id === id); }
function questAdd(kind, n) {
  S.quests.forEach(q => {
    const d = questDef(q.id);
    if (!d || q.done || d.k !== kind) return;
    q.prog = Math.min(d.n, q.prog + n);
    if (q.prog >= d.n) { q.done = true; SBX.toast('📜 퀘스트 완료: ' + d.t, '#fde047'); }
  });
}
function checkAchievements() {
  ACHIEVEMENTS.forEach(a => {
    if (!S.ach[a.id] && a.test(S)) {
      S.ach[a.id] = 1; S.coins += a.r;
      SBX.toast('🏅 업적 달성: ' + a.t + ' (+' + a.r + ')', '#fde047');
    }
  });
}

// ---------- 사운드 (WebAudio, 파일 없이) ----------
const Snd = {
  ctx: null,
  init() {
    if (this.ctx) return;
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
  },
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
  coin() { this.tone(900, 0.12, 'square', 0.05, 500); },
  stab() { this.tone(180, 0.18, 'sawtooth', 0.1, -100); },
  shot() { this.tone(120, 0.22, 'square', 0.12, -80); },
  power() { this.tone(500, 0.3, 'triangle', 0.08, 700); },
  win() { [520, 660, 780, 1040].forEach((f, i) => setTimeout(() => this.tone(f, 0.2, 'triangle', 0.08), i * 120)); },
  lose() { [400, 320, 240].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, 'sawtooth', 0.07), i * 150)); },
  tick() { this.tone(700, 0.05, 'square', 0.04); }
};
addEventListener('pointerdown', () => Snd.init(), { once: true });

// ---------- 유틸 ----------
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function weighted(list) {
  const total = list.reduce((a, x) => a + x.w, 0);
  let r = Math.random() * total;
  for (const x of list) { r -= x.w; if (r <= 0) return x; }
  return list[0];
}
const NAMES = ['민준', '서연', '하준', '지우', '도현', '수아', '예준', '하은', '시우', '유나', '지호', '채원', '건우', '다은', '현우', '소율'];

/* ============================================================
   월드: 렌더러 / 맵 생성 / 파티클 / 플레이어 메시
   ============================================================ */
const renderer = new T.WebGLRenderer({ canvas: $('cv'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
const scene = new T.Scene();
scene.background = new T.Color(0x1a1530);
scene.fog = new T.Fog(0x1a1530, 30, 90);
const cam = new T.PerspectiveCamera(65, 1, 0.1, 200);
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

scene.add(new T.HemisphereLight(0xb8a8ff, 0x302040, 0.9));
const sun = new T.DirectionalLight(0xfff0d0, 0.8);
sun.position.set(20, 40, 10);
sun.castShadow = true;
sun.shadow.camera.left = sun.shadow.camera.bottom = -40;
sun.shadow.camera.right = sun.shadow.camera.top = 40;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

// ---------- 맵 ----------
let AR = 30;                 // 맵 반지름
let mapGroup = null;         // 현재 맵의 모든 메시
let walls = [];              // 충돌 박스 {x0,x1,z0,z1}
let curMap = MAPS[0];
let mapLights = [];

function mapRand(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function addBlock(x, z, w, d, h, color, collide) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color }));
  m.position.set(x, h / 2, z);
  m.castShadow = m.receiveShadow = true;
  mapGroup.add(m);
  if (collide !== false) walls.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  return m;
}

function addPillar(x, z, r, h, color) {
  const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 10), new T.MeshLambertMaterial({ color }));
  m.position.set(x, h / 2, z);
  m.castShadow = true;
  mapGroup.add(m);
  walls.push({ x0: x - r, x1: x + r, z0: z - r, z1: z + r });
}

function buildMap(map) {
  if (mapGroup) scene.remove(mapGroup);
  mapLights.forEach(l => scene.remove(l));
  mapLights = [];
  walls = [];
  curMap = map;
  AR = map.size;
  mapGroup = new T.Group();
  scene.add(mapGroup);
  scene.background.set(map.fog);
  scene.fog.color.set(map.fog);

  const floor = new T.Mesh(new T.PlaneGeometry(AR * 2, AR * 2), new T.MeshLambertMaterial({ color: map.floor }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  mapGroup.add(floor);

  // 바닥 격자 장식
  const grid = new T.GridHelper(AR * 2, AR, 0xffffff, 0xffffff);
  grid.material.opacity = 0.06;
  grid.material.transparent = true;
  grid.position.y = 0.02;
  mapGroup.add(grid);

  // 외벽
  addBlock(0, -AR - 1, AR * 2 + 4, 2, 5, map.wall);
  addBlock(0, AR + 1, AR * 2 + 4, 2, 5, map.wall);
  addBlock(-AR - 1, 0, 2, AR * 2, 5, map.wall);
  addBlock(AR + 1, 0, 2, AR * 2, 5, map.wall);

  // 장애물 (고정 시드 → 같은 맵은 항상 같은 모양)
  const rs = mapRand(map.seed);
  for (let i = 0; i < map.boxes; i++) {
    const x = (rs() * 2 - 1) * (AR - 6), z = (rs() * 2 - 1) * (AR - 6);
    if (Math.hypot(x, z) < 5) continue;
    const kind = i % 4;
    const col = map.accent[i % map.accent.length];
    if (kind === 0) addBlock(x, z, 2 + rs() * 5, 2 + rs() * 5, 2.2 + rs() * 2, col);
    else if (kind === 1) addPillar(x, z, 1 + rs() * 0.8, 4, col);
    else if (kind === 2) { // 상자 더미
      addBlock(x, z, 2, 2, 2, col);
      addBlock(x + 1.6, z + 0.4, 1.4, 1.4, 1.4, map.accent[(i + 1) % map.accent.length]);
    } else { // 긴 벽
      if (rs() < 0.5) addBlock(x, z, 7 + rs() * 4, 1, 2.6, col); else addBlock(x, z, 1, 7 + rs() * 4, 2.6, col);
    }
  }

  // 조명
  for (let i = 0; i < 6; i++) {
    const l = new T.PointLight(map.light, 0.7, 24);
    const a = i / 6 * Math.PI * 2;
    l.position.set(Math.cos(a) * AR * 0.6, 4, Math.sin(a) * AR * 0.6);
    scene.add(l);
    mapLights.push(l);
  }

  // 우주 정거장은 별 배경
  if (map.id === 'space') {
    const g = new T.BufferGeometry();
    const pts = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) { pts[i * 3] = rand(-80, 80); pts[i * 3 + 1] = rand(8, 40); pts[i * 3 + 2] = rand(-80, 80); }
    g.setAttribute('position', new T.BufferAttribute(pts, 3));
    mapGroup.add(new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 0.35 })));
  }
}

function isFree(x, z, r) {
  for (const b of walls) {
    if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return false;
  }
  return true;
}
function randPos(margin) {
  const m = margin || 3;
  for (let k = 0; k < 80; k++) {
    const x = rand(-(AR - m), AR - m), z = rand(-(AR - m), AR - m);
    if (isFree(x, z, 1.2)) return { x, z };
  }
  return { x: 0, z: 0 };
}

// ---------- 파티클 ----------
const PART_MAX = 160;
const partGeo = new T.BoxGeometry(0.18, 0.18, 0.18);
const parts = [];
for (let i = 0; i < PART_MAX; i++) {
  const m = new T.Mesh(partGeo, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
  m.visible = false;
  scene.add(m);
  parts.push({ m, life: 0, vx: 0, vy: 0, vz: 0 });
}
let partIdx = 0;
function emit(x, y, z, color, count, speed, life) {
  for (let i = 0; i < count; i++) {
    const p = parts[partIdx = (partIdx + 1) % PART_MAX];
    p.m.position.set(x, y, z);
    p.m.material.color.setHex(color);
    p.m.material.opacity = 1;
    p.m.visible = true;
    p.life = p.max = life || 0.6;
    const sp = speed || 5;
    p.vx = rand(-sp, sp); p.vy = rand(0, sp); p.vz = rand(-sp, sp);
  }
}
function updateParts(dt) {
  for (const p of parts) {
    if (p.life <= 0) continue;
    p.life -= dt;
    if (p.life <= 0) { p.m.visible = false; continue; }
    p.vy -= 9 * dt;
    p.m.position.x += p.vx * dt; p.m.position.y = Math.max(0.05, p.m.position.y + p.vy * dt); p.m.position.z += p.vz * dt;
    p.m.material.opacity = p.life / p.max;
  }
}

// ---------- 라벨 ----------
function makeLabel(text, color) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.font = 'bold 32px sans-serif';
  g.textAlign = 'center';
  g.fillStyle = '#0008';
  g.fillRect(0, 8, 256, 48);
  g.fillStyle = color || '#fff';
  g.fillText(text, 128, 44);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false }));
  s.scale.set(3, 0.75, 1);
  s.position.y = 2.9;
  s.renderOrder = 9;
  return s;
}

// ---------- 플레이어 ----------
const players = [];
let me = null;
function mkPlayer(name, isMe) {
  const mesh = SBX.mkChar(SBX.hueOf(name), T);
  scene.add(mesh);
  const lb = makeLabel(name);
  mesh.add(lb);
  // 방어막 구체
  const sh = new T.Mesh(new T.SphereGeometry(1.5, 14, 10), new T.MeshBasicMaterial({ color: 0x4ac3ff, transparent: true, opacity: 0.25 }));
  sh.position.y = 1.2; sh.visible = false; mesh.add(sh);
  const p = {
    name, isMe, mesh, lb, shieldMesh: sh,
    x: 0, y: 0, z: 0, vy: 0, face: 0, mface: 0, spd: 0,
    role: 'in', alive: true, hero: false,
    cd: 0, cd2: 0, cd3: 0, ammo: 1, reload: 0,
    tgt: null, tt: 0, coins: 0, kills: 0,
    speedT: 0, shieldT: 0, ghostT: 0, dashT: 0,
    brave: Math.random(), greed: Math.random()
  };
  players.push(p);
  return p;
}
function alivePlayers() { return players.filter(p => p.alive); }
function isMurderer(p) { return p.role === 'mu'; }
function hasGun(p) { return p.role === 'sh' || p.hero; }

/* ============================================================
   게임 로직: 라운드 / 전투 / 봇 AI / 파워업
   ============================================================ */
const coins = [];       // {m,x,z}
const powerUps = [];    // {m,x,z,def}
const projectiles = []; // 던진 칼
const feed = [];        // 킬 피드 문자열
let gunDrop = null;
let state = 'lobby';    // lobby | play | end
let stTime = 5;         // 상태 남은 시간
let alertFlag = false;  // 첫 사망 이후 모두 경계
let curMode = MODES[0];
let mapIndex = 0;
let roundNo = 0;
let lastResult = null;
let spectateTarget = null;

const coinMat = new T.MeshLambertMaterial({ color: 0xffd54a, emissive: 0x886600 });
const coinGeo = new T.CylinderGeometry(0.4, 0.4, 0.12, 14);

function addFeed(text) {
  feed.unshift({ t: text, life: 6 });
  if (feed.length > 5) feed.pop();
}

function clearRound() {
  coins.forEach(c => scene.remove(c.m)); coins.length = 0;
  powerUps.forEach(c => scene.remove(c.m)); powerUps.length = 0;
  projectiles.forEach(p => scene.remove(p.m)); projectiles.length = 0;
  if (gunDrop) { scene.remove(gunDrop.m); gunDrop = null; }
  feed.length = 0;
}

function spawnCoin() {
  const q = randPos();
  const m = new T.Mesh(coinGeo, coinMat);
  m.rotation.x = Math.PI / 2;
  m.position.set(q.x, 0.9, q.z);
  scene.add(m);
  coins.push({ m, x: q.x, z: q.z });
}
function spawnPower() {
  const q = randPos();
  const def = pick(POWERS);
  const m = new T.Mesh(new T.OctahedronGeometry(0.6), new T.MeshLambertMaterial({ color: def.c, emissive: def.c, emissiveIntensity: 0.4 }));
  m.position.set(q.x, 1.2, q.z);
  scene.add(m);
  powerUps.push({ m, x: q.x, z: q.z, def });
}

function newRound() {
  clearRound();
  roundNo++;
  mapIndex = (mapIndex + 1) % MAPS.length;
  if (roundNo === 1) mapIndex = Math.floor(Math.random() * MAPS.length);
  buildMap(MAPS[mapIndex]);
  curMode = weighted(MODES);
  alertFlag = false;
  spectateTarget = null;

  const ids = players.map((_, i) => i).sort(() => Math.random() - 0.5);
  players.forEach(p => {
    p.alive = true; p.role = 'in'; p.hero = false;
    p.cd = p.cd2 = p.cd3 = 0; p.ammo = 1; p.reload = 0;
    p.coins = 0; p.kills = 0; p.tt = 0; p.tgt = null;
    p.speedT = p.shieldT = p.ghostT = p.dashT = 0;
    p.mesh.rotation.set(0, 0, 0);
    p.mesh.visible = true;
    p.lb.visible = !p.isMe;
    const q = randPos();
    p.x = q.x; p.z = q.z; p.y = 0; p.vy = 0;
  });
  let k = 0;
  for (let i = 0; i < curMode.mu; i++) players[ids[k++]].role = 'mu';
  for (let i = 0; i < curMode.sh; i++) players[ids[k++]].role = 'sh';

  for (let i = 0; i < 28; i++) spawnCoin();
  for (let i = 0; i < 4; i++) spawnPower();
  state = 'play';
  stTime = curMode.time;
  refreshRoleUi();
  const r = me.role;
  SBX.banner((r === 'mu' ? '🔪 당신은 <span style="color:#f87171">살인자</span>!' : r === 'sh' ? '🔫 당신은 <span style="color:#60a5fa">보안관</span>!' : '😇 당신은 <span style="color:#86efac">시민</span>')
    + '<br><small style="font-size:14px">' + MAPS[mapIndex].n + ' · ' + curMode.n + ' (' + curMode.desc + ')</small>', 3200);
  Snd.power();
}

// ---------- 처치 / 종료 ----------
function kill(victim, by, how) {
  if (!victim.alive) return;
  // 방어막: 찌르기/던진 칼 1회 방어
  if (victim.shieldT > 0 && (how === 'stab' || how === 'throw')) {
    victim.shieldT = 0;
    victim.shieldMesh.visible = false;
    emit(victim.x, 1.4, victim.z, 0x4ac3ff, 14, 6);
    if (victim.isMe) SBX.toast('🛡️ 방어막이 공격을 막았어요!', '#7dd3fc');
    return;
  }
  victim.alive = false;
  victim.mesh.rotation.x = -Math.PI / 2;
  victim.mesh.position.y = 0.3;
  victim.lb.visible = false;
  alertFlag = true;
  emit(victim.x, 1.2, victim.z, 0xcc2222, 18, 6, 0.8);
  if (by) by.kills++;
  addFeed((by ? by.name : '???') + ' ➜ ' + victim.name + (how === 'shot' ? ' 🔫' : ' 🔪'));
  Snd.stab();
  if (by && by.isMe) { S.kills++; questAdd('kills', 1); }
  if (victim.isMe) { S.deaths++; SBX.banner('💀 당신은 사망했어요<br><small style="font-size:14px">탭해서 관전 대상 바꾸기</small>', 2600); Snd.lose(); }
  if (by && by.isMe && by.role === 'sh' && victim.role === 'mu') { S.heroKills++; questAdd('hero', 1); }
  if (by && by.isMe && by.hero && victim.role === 'mu') { S.heroKills++; questAdd('hero', 1); }

  // 총 드롭
  if (hasGun(victim) && !isMurderer(victim)) {
    const m = new T.Mesh(new T.BoxGeometry(0.7, 0.25, 0.25), new T.MeshLambertMaterial({ color: GUNS[S.gun].c, emissive: 0x113355 }));
    m.position.set(victim.x, 0.4, victim.z);
    scene.add(m);
    if (gunDrop) scene.remove(gunDrop.m);
    gunDrop = { m, x: victim.x, z: victim.z };
    SBX.toast('🔫 총이 떨어졌어요! 시민이 주울 수 있어요');
  }
  checkWin();
}

function checkWin() {
  if (state !== 'play') return;
  const murderers = alivePlayers().filter(isMurderer);
  const others = alivePlayers().filter(p => !isMurderer(p));
  if (!murderers.length) return endRound('in');
  if (!others.length) return endRound('mu');
}

function endRound(winner) {
  if (state !== 'play') return;
  state = 'end';
  stTime = 8;
  S.rounds++;
  const myTeamMu = me.role === 'mu';
  const won = (winner === 'mu') === myTeamMu;
  if (won) { S.wins++; questAdd('wins', 1); }
  questAdd('rounds', 1);
  if (!myTeamMu && me.alive) questAdd('survive', 1);
  questAdd('coins', me.coins);
  const bonus = (won ? 15 : 3) + (me.alive ? 4 : 0) + Math.floor(me.kills * 3);
  const got = me.coins + bonus;
  const xp = 10 + (won ? 20 : 5) + me.kills * 5 + Math.floor(me.coins / 2);
  const before = levelOf(S.xp).lvl;
  S.xp += xp;
  S.coins += got;
  S.best.coins = Math.max(S.best.coins, me.coins);
  const after = levelOf(S.xp).lvl;
  if (after > before) { S.coins += 50 * (after - before); SBX.toast('⬆️ 레벨 ' + after + '! 보너스 💰 ' + 50 * (after - before), '#fde047'); }
  checkAchievements();
  SBX.award(got);
  persist();
  lastResult = {
    winner, won, got, xp,
    list: players.map(p => ({ name: p.name, role: p.role, alive: p.alive, kills: p.kills, coins: p.coins, me: p.isMe }))
  };
  if (won) Snd.win(); else Snd.lose();
  showScoreboard();
  refreshCoinUi();
}

// ---------- 전투 ----------
function faceDir(p) { return { x: Math.sin(p.face), z: Math.cos(p.face) }; }

function stab(a) {
  let best = null, bd = 3.3;
  alivePlayers().forEach(p => {
    if (p === a) return;
    const d = Math.hypot(p.x - a.x, p.z - a.z);
    if (d >= bd) return;
    const f = faceDir(a);
    if (((p.x - a.x) * f.x + (p.z - a.z) * f.z) / (d || 1) > -0.3) { bd = d; best = p; }
  });
  const f = faceDir(a);
  emit(a.x + f.x * 1.2, 1.3, a.z + f.z * 1.2, a.isMe ? KNIVES[S.knife].c : 0xffffff, 8, 4, 0.25);
  Snd.stab();
  if (best) kill(best, a, 'stab');
}

function throwKnife(a) {
  const col = a.isMe ? KNIVES[S.knife].c : 0xffffff;
  const m = new T.Mesh(new T.BoxGeometry(0.15, 0.15, 0.75), new T.MeshBasicMaterial({ color: col }));
  m.position.set(a.x, 1.4, a.z);
  m.rotation.y = a.face;
  scene.add(m);
  const f = faceDir(a);
  projectiles.push({ m, x: a.x, z: a.z, dx: f.x, dz: f.z, t: 0.9, by: a, trail: a.isMe ? TRAILS[S.trail].c : null });
  Snd.stab();
}

function shoot(a) {
  if (a.ammo <= 0) { if (a.isMe) SBX.toast('🔫 재장전 중…'); return false; }
  a.ammo--; a.reload = 1.8;
  let best = null, bestAng = 0.34;
  alivePlayers().forEach(p => {
    if (p === a) return;
    const dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz);
    if (d > 36 || d < 0.1) return;
    const f = faceDir(a);
    const ang = Math.acos(Math.max(-1, Math.min(1, (dx * f.x + dz * f.z) / d)));
    if (ang < bestAng) { bestAng = ang; best = p; }
  });
  const f = faceDir(a);
  for (let i = 1; i <= 8; i++) emit(a.x + f.x * i * 2, 1.4, a.z + f.z * i * 2, a.isMe ? GUNS[S.gun].c : 0xffff88, 1, 0.5, 0.2);
  Snd.shot();
  if (best) {
    if (isMurderer(best)) kill(best, a, 'shot');
    else {
      kill(best, a, 'shot');
      if (a.alive) { if (a.isMe) SBX.toast('😱 무고한 사람을 쐈어요!'); kill(a, null, 'shot'); }
    }
  }
  return true;
}

function dash(a) {
  a.dashT = 0.25;
  const f = faceDir(a);
  a.dvx = f.x * 22; a.dvz = f.z * 22;
  emit(a.x, 0.8, a.z, 0xcccccc, 8, 3, 0.4);
}

// ---------- 파워업 ----------
function givePower(p, def) {
  if (def.id === 'speed') p.speedT = def.dur;
  else if (def.id === 'shield') { p.shieldT = def.dur; p.shieldMesh.visible = true; }
  else if (def.id === 'ghost') p.ghostT = def.dur;
  if (p.isMe) { SBX.toast(def.e + ' ' + def.n, '#fde047'); questAdd('power', 1); Snd.power(); }
}

// ---------- 봇 AI ----------
function moveBot(p, tx, tz, sp, dt) {
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
  if (d < 0.4) { p.spd = 0; return; }
  const pr = { x: p.x + dx / d * sp * dt, z: p.z + dz / d * sp * dt };
  SBX.collide(pr, walls, 0.6);
  p.x = Math.max(-AR + 1, Math.min(AR - 1, pr.x));
  p.z = Math.max(-AR + 1, Math.min(AR - 1, pr.z));
  p.spd = sp;
  if (!isMurderer(p)) p.face = Math.atan2(dx, dz);
  p.mface = Math.atan2(dx, dz);
}

function nearestOf(p, list) {
  let b = null, bd = 1e9;
  list.forEach(o => { const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < bd) { bd = d; b = o; } });
  return { o: b, d: bd };
}

function botMurderer(p, dt) {
  const others = alivePlayers().filter(o => o !== p && !isMurderer(o));
  const sp = 5.2 * curMode.spd * (p.speedT > 0 ? 1.4 : 1);
  const n = nearestOf(p, others);
  if (!n.o) return;
  p.face = Math.atan2(n.o.x - p.x, n.o.z - p.z);
  moveBot(p, n.o.x, n.o.z, sp, dt);
  if (n.d < 2.6 && p.cd <= 0) { p.cd = 1.1; stab(p); }
  else if (n.d > 5 && n.d < 18 && p.cd2 <= 0 && Math.random() < 0.012) { p.cd2 = 4; throwKnife(p); }
  else if (n.d > 8 && n.d < 14 && p.cd3 <= 0 && Math.random() < 0.01) { p.cd3 = 6; dash(p); }
}

function botGunner(p, dt) {
  const mus = alivePlayers().filter(isMurderer);
  const n = nearestOf(p, mus);
  const sp = 4.8 * curMode.spd;
  if (!n.o) return;
  p.face = Math.atan2(n.o.x - p.x, n.o.z - p.z);
  if (n.d < 18) {
    p.spd = 0;
    if (p.ammo > 0 && p.cd <= 0) { p.cd = 1.6; if (Math.random() < 0.5) shoot(p); else { p.ammo--; p.reload = 1.8; Snd.shot(); } }
  } else moveBot(p, n.o.x, n.o.z, sp, dt);
}

function botInnocent(p, dt) {
  const sp = 4.6 * curMode.spd * (p.speedT > 0 ? 1.4 : 1);
  const mus = alivePlayers().filter(isMurderer);
  const n = nearestOf(p, mus);
  // 도망 (용감도에 따라 거리 다름)
  const fear = 6 + (1 - p.brave) * 4;
  if (n.o && alertFlag && n.d < fear) {
    const dx = p.x - n.o.x, dz = p.z - n.o.z, l = Math.hypot(dx, dz) || 1;
    moveBot(p, p.x + dx / l * 6, p.z + dz / l * 6, sp * 1.1, dt);
    return;
  }
  // 총 줍기
  if (gunDrop && Math.hypot(gunDrop.x - p.x, gunDrop.z - p.z) < 14 && p.brave > 0.35) {
    moveBot(p, gunDrop.x, gunDrop.z, sp, dt);
    return;
  }
  // 파워업 / 코인
  p.tt -= dt;
  if (!p.tgt || p.tt <= 0) {
    let best = null, bd = 1e9;
    coins.forEach(c => { const d = Math.hypot(c.x - p.x, c.z - p.z) + Math.random() * 8; if (d < bd) { bd = d; best = c; } });
    powerUps.forEach(c => { const d = Math.hypot(c.x - p.x, c.z - p.z) * (0.6 + p.greed * 0.3); if (d < bd) { bd = d; best = c; } });
    p.tgt = best ? { x: best.x, z: best.z } : randPos();
    p.tt = 2 + Math.random() * 2;
  }
  moveBot(p, p.tgt.x, p.tgt.z, sp, dt);
}

function botAI(p, dt) {
  if (isMurderer(p)) botMurderer(p, dt);
  else if (hasGun(p) && alertFlag) botGunner(p, dt);
  else botInnocent(p, dt);
  // 총 줍기(봇)
  if (gunDrop && !isMurderer(p) && !p.hero && p.role === 'in' && Math.hypot(gunDrop.x - p.x, gunDrop.z - p.z) < 1.5) {
    p.hero = true; scene.remove(gunDrop.m); gunDrop = null;
  }
}

// ---------- 아이템 수집 / 투사체 업데이트 ----------
function updatePickups(dt) {
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i];
    c.m.rotation.z += dt * 3;
    let got = null;
    for (const p of alivePlayers()) if (Math.hypot(p.x - c.x, p.z - c.z) < 1.2) { got = p; break; }
    if (got) {
      got.coins++;
      scene.remove(c.m); coins.splice(i, 1);
      if (got.isMe) { Snd.coin(); refreshCoinUi(); }
      if (state === 'play' && coins.length < 12) spawnCoin();
    }
  }
  for (let i = powerUps.length - 1; i >= 0; i--) {
    const c = powerUps[i];
    c.m.rotation.y += dt * 2; c.m.position.y = 1.2 + Math.sin(performance.now() / 300 + i) * 0.2;
    let got = null;
    for (const p of alivePlayers()) if (Math.hypot(p.x - c.x, p.z - c.z) < 1.4) { got = p; break; }
    if (got) { givePower(got, c.def); scene.remove(c.m); powerUps.splice(i, 1); }
  }
  if (gunDrop) gunDrop.m.rotation.y += dt * 2;
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.t -= dt;
    p.x += p.dx * 34 * dt; p.z += p.dz * 34 * dt;
    p.m.position.set(p.x, 1.4, p.z);
    if (p.trail) emit(p.x, 1.4, p.z, p.trail, 1, 0.6, 0.4);
    let hit = false;
    for (const o of alivePlayers()) {
      if (o !== p.by && Math.hypot(o.x - p.x, o.z - p.z) < 1.1) { kill(o, p.by, 'throw'); hit = true; break; }
    }
    if (!hit) for (const b of walls) if (p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1) hit = true;
    if (hit || p.t <= 0) { scene.remove(p.m); projectiles.splice(i, 1); }
  }
}

/* ============================================================
   UI: HUD / 상점 / 퀘스트 / 통계 / 설정 / 미니맵 / 스코어보드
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
  UI.role = el('div', { className: 'chip', style: 'left:10px;top:10px;max-width:58vw' }, '대기 중…');
  UI.coin = el('div', { className: 'chip', style: 'left:10px;top:46px' }, '🪙 0');
  UI.lvl = el('div', { className: 'chip', style: 'left:10px;top:82px' }, 'Lv.1');
  UI.time = el('div', { className: 'chip', style: 'left:50%;top:10px;transform:translateX(-50%);font-size:20px' }, '--');
  UI.alive = el('div', { className: 'chip', style: 'left:50%;top:50px;transform:translateX(-50%)' }, '생존 8');
  UI.status = el('div', { className: 'chip', style: 'left:10px;top:118px;display:none' }, '');
  UI.feed = el('div', { className: 'chip', style: 'left:10px;bottom:170px;display:none;font-size:12px;line-height:1.5;background:#0f172a99' }, '');
  hud.append(UI.role, UI.coin, UI.lvl, UI.time, UI.alive, UI.status, UI.feed);

  // 우측 버튼 줄
  const bar = el('div', { style: 'position:absolute;right:8px;top:8px;z-index:7;display:flex;flex-direction:column;gap:5px;align-items:flex-end' });
  [['🛒', 'shop', '상점'], ['📜', 'quest', '퀘스트'], ['📊', 'stats', '기록'], ['⚙️', 'set', '설정']].forEach(([ic, key, tt]) => {
    const b = el('button', { className: 'btn', title: tt, style: 'padding:6px 10px;font-size:16px' }, ic);
    b.onclick = () => openPanel(key);
    bar.appendChild(b);
  });
  hud.appendChild(bar);

  // 미니맵
  UI.mini = el('canvas', { width: 120, height: 120, style: 'position:absolute;right:8px;top:178px;z-index:5;border-radius:10px;background:#0009;border:2px solid #ffffff33;pointer-events:none' });
  hud.appendChild(UI.mini);

  // 패널
  UI.panel = el('div', { className: 'panel', id: 'pnl' });
  UI.panelBox = el('div', {});
  UI.panel.appendChild(UI.panelBox);
  document.body.appendChild(UI.panel);
  UI.panel.addEventListener('pointerdown', e => { if (e.target === UI.panel) closePanel(); });
}

function closePanel() { UI.panel.style.display = 'none'; UI.cur = null; }
function openPanel(key) {
  UI.cur = key;
  UI.panel.style.display = 'flex';
  if (key === 'shop') renderShop();
  else if (key === 'quest') renderQuests();
  else if (key === 'stats') renderStats();
  else if (key === 'set') renderSettings();
}
function panelHead(title) {
  return '<h3 style="margin:0 0 8px;display:flex;justify-content:space-between;align-items:center">' + title + '<button class="btn r" id="pX" style="padding:4px 10px">닫기</button></h3>';
}
function bindClose() { const b = document.getElementById('pX'); if (b) b.onclick = closePanel; }

// ---------- 상점 ----------
let shopTab = 'knife';
function renderShop() {
  const tabs = [['knife', '🔪 칼'], ['gun', '🔫 총'], ['trail', '✨ 흔적']];
  const data = { knife: [KNIVES, 'ownK', 'knife'], gun: [GUNS, 'ownG', 'gun'], trail: [TRAILS, 'ownT', 'trail'] }[shopTab];
  const [list, ownKey, selKey] = data;
  let h = panelHead('🛒 상점 <small style="opacity:.7">🪙 ' + SBX.fmt(S.coins) + '</small>');
  h += '<div style="display:flex;gap:6px;margin-bottom:8px">' + tabs.map(t => `<button class="btn ${shopTab === t[0] ? 'g' : ''}" data-tab="${t[0]}">${t[1]}</button>`).join('') + '</div>';
  h += list.map((k, i) => {
    const own = S[ownKey].includes(i);
    const col = k.c === null ? '#888' : '#' + k.c.toString(16).padStart(6, '0');
    return `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><b style="color:${col}">${k.n}</b>` +
      (own ? `<button class="btn ${S[selKey] === i ? 'g' : ''}" data-e="${i}">${S[selKey] === i ? '사용 중' : '장착'}</button>`
           : `<button class="btn o" data-b="${i}" ${S.coins < k.p ? 'disabled' : ''}>🪙 ${SBX.fmt(k.p)}</button>`) + '</div>';
  }).join('');
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { shopTab = b.dataset.tab; renderShop(); });
  UI.panelBox.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { S[selKey] = +b.dataset.e; persist(); renderShop(); });
  UI.panelBox.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
    const i = +b.dataset.b;
    if (S.coins >= list[i].p) { S.coins -= list[i].p; S[ownKey].push(i); S[selKey] = i; persist(); refreshCoinUi(); Snd.power(); }
    renderShop();
  });
}

// ---------- 퀘스트 ----------
function renderQuests() {
  rollQuests();
  let h = panelHead('📜 오늘의 퀘스트');
  h += S.quests.map((q, i) => {
    const d = questDef(q.id); if (!d) return '';
    const pct = Math.floor(q.prog / d.n * 100);
    const btn = q.claimed ? '<small>수령 완료</small>' : q.done ? `<button class="btn g" data-c="${i}">🪙 ${d.r} 받기</button>` : `<small>🪙 ${d.r}</small>`;
    return `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;align-items:center"><span>${d.t}</span>${btn}</div><div style="height:8px;background:#0006;border-radius:5px;margin-top:4px"><div style="height:8px;width:${pct}%;background:#22c55e;border-radius:5px"></div></div><small style="opacity:.7">${q.prog} / ${d.n}</small></div>`;
  }).join('');
  h += '<hr style="opacity:.2"><b>🏅 업적</b>' + ACHIEVEMENTS.map(a => `<div style="margin:4px 0;opacity:${S.ach[a.id] ? 1 : 0.5}">${S.ach[a.id] ? '✅' : '⬜'} ${a.t} <small>(🪙 ${a.r})</small></div>`).join('');
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const q = S.quests[+b.dataset.c], d = questDef(q.id);
    if (q.done && !q.claimed) { q.claimed = true; S.coins += d.r; SBX.award(d.r / 2); persist(); refreshCoinUi(); Snd.power(); }
    renderQuests();
  });
}

// ---------- 기록 ----------
function renderStats() {
  const lv = levelOf(S.xp);
  const winRate = S.rounds ? Math.round(S.wins / S.rounds * 100) : 0;
  let h = panelHead('📊 내 기록');
  h += `<div style="font-size:18px;font-weight:900">Lv.${lv.lvl}</div><div style="height:10px;background:#0006;border-radius:6px"><div style="height:10px;width:${Math.floor(lv.cur / lv.need * 100)}%;background:#a78bfa;border-radius:6px"></div></div><small style="opacity:.7">XP ${lv.cur} / ${lv.need}</small>`;
  h += `<table style="width:100%;margin-top:10px;font-size:15px;line-height:1.9"><tr><td>🏆 승리</td><td>${S.wins}</td></tr><tr><td>🎮 플레이한 라운드</td><td>${S.rounds}</td></tr><tr><td>📈 승률</td><td>${winRate}%</td></tr><tr><td>🔪 처치</td><td>${S.kills}</td></tr><tr><td>🦸 살인자 처치 (보안관)</td><td>${S.heroKills}</td></tr><tr><td>💀 사망</td><td>${S.deaths}</td></tr><tr><td>🪙 한 라운드 최다 코인</td><td>${S.best.coins}</td></tr><tr><td>🪙 보유</td><td>${SBX.fmt(S.coins)}</td></tr></table>`;
  UI.panelBox.innerHTML = h;
  bindClose();
}

// ---------- 설정 ----------
function renderSettings() {
  let h = panelHead('⚙️ 설정');
  h += `<div style="margin:10px 0"><label><input type="checkbox" id="sSound" ${S.set.sound ? 'checked' : ''}> 🔊 효과음</label></div>`;
  h += `<div style="margin:10px 0"><label><input type="checkbox" id="sHints" ${S.set.hints ? 'checked' : ''}> 💡 도움말 표시</label></div>`;
  h += `<div style="margin:10px 0">🎯 시점 민감도 <input type="range" id="sSens" min="0.4" max="2" step="0.1" value="${S.set.sens}"></div>`;
  h += `<hr style="opacity:.2"><b>🎮 조작법</b><div style="font-size:13px;line-height:1.7;opacity:.85">이동: 조이스틱 / WASD<br>시점: 화면 드래그<br>E: 공격·발사 · F: 칼 던지기 · Q: 대시(살인자) · Space: 점프<br>시민: 코인과 파워업을 모아 살아남기!</div>`;
  UI.panelBox.innerHTML = h;
  bindClose();
  document.getElementById('sSound').onchange = e => { S.set.sound = e.target.checked; persist(); };
  document.getElementById('sHints').onchange = e => { S.set.hints = e.target.checked; persist(); };
  document.getElementById('sSens').oninput = e => { S.set.sens = +e.target.value; SBX.sens = S.set.sens; persist(); };
}

// ---------- 스코어보드 ----------
function showScoreboard() {
  const r = lastResult; if (!r) return;
  const rows = r.list.slice().sort((a, b) => b.kills - a.kills || b.coins - a.coins).map(p => {
    const role = p.role === 'mu' ? '🔪' : p.role === 'sh' ? '🔫' : '😇';
    return `<tr style="${p.me ? 'background:#a16207aa' : ''}"><td>${role} ${p.name}</td><td>${p.alive ? '생존' : '사망'}</td><td>${p.kills}</td><td>${p.coins}</td></tr>`;
  }).join('');
  UI.panelBox.innerHTML = `<div style="text-align:center;font-size:22px;font-weight:900">${r.winner === 'mu' ? '🔪 살인자 승리!' : '😇 시민 승리!'}</div><div style="text-align:center;margin:4px 0 8px">${r.won ? '🏆 승리' : '😢 패배'} · 🪙 +${r.got} · XP +${r.xp}</div><table style="width:100%;font-size:14px;text-align:center"><tr style="opacity:.7"><td>이름</td><td>상태</td><td>처치</td><td>코인</td></tr>${rows}</table><div style="text-align:center;margin-top:8px"><button class="btn" id="pX">닫기</button></div>`;
  UI.panel.style.display = 'flex'; UI.cur = 'score';
  bindClose();
}

// ---------- HUD 갱신 ----------
function refreshRoleUi() {
  const r = me.role;
  UI.role.textContent = r === 'mu' ? '🔪 살인자 — 모두를 처치하세요' : r === 'sh' ? '🔫 보안관 — 살인자를 찾아 쏘세요 (오발 주의)' : '😇 시민 — 살아남고 코인을 모으세요';
  UI.role.style.background = r === 'mu' ? '#7f1d1dd9' : r === 'sh' ? '#1e3a8ad9' : '#14532dd9';
  const b1 = document.getElementById('btnA1'), b2 = document.getElementById('btnA2'), b3 = document.getElementById('btnA3');
  if (b1) b1.innerHTML = r === 'mu' ? '🔪<br>찌르기' : (r === 'sh' || me.hero) ? '🔫<br>발사' : '—';
  if (b2) b2.innerHTML = r === 'mu' ? '🗡️<br>던지기' : '—';
  if (b3) b3.innerHTML = r === 'mu' ? '💨<br>대시' : '—';
}
function refreshCoinUi() {
  const lv = levelOf(S.xp);
  UI.coin.textContent = '🪙 ' + SBX.fmt(S.coins) + (state === 'play' && me ? ' (+' + me.coins + ')' : '');
  UI.lvl.textContent = 'Lv.' + lv.lvl + ' · XP ' + lv.cur + '/' + lv.need;
}
function refreshStatus() {
  const bits = [];
  if (me.speedT > 0) bits.push('⚡' + Math.ceil(me.speedT));
  if (me.shieldT > 0) bits.push('🛡️' + Math.ceil(me.shieldT));
  if (me.ghostT > 0) bits.push('👻' + Math.ceil(me.ghostT));
  if (hasGun(me) && me.ammo <= 0) bits.push('🔫 재장전');
  UI.status.style.display = bits.length ? 'block' : 'none';
  UI.status.textContent = bits.join(' ');
}
function drawMinimap() {
  const c = UI.mini, g = c.getContext('2d'), s = c.width;
  g.clearRect(0, 0, s, s);
  const k = s / (AR * 2);
  g.fillStyle = '#ffffff33';
  walls.forEach(b => g.fillRect((b.x0 + AR) * k, (b.z0 + AR) * k, Math.max(1, (b.x1 - b.x0) * k), Math.max(1, (b.z1 - b.z0) * k)));
  g.fillStyle = '#ffd54a';
  coins.forEach(cn => g.fillRect((cn.x + AR) * k - 1, (cn.z + AR) * k - 1, 2, 2));
  powerUps.forEach(cn => { g.fillStyle = '#' + cn.def.c.toString(16).padStart(6, '0'); g.fillRect((cn.x + AR) * k - 2, (cn.z + AR) * k - 2, 4, 4); });
  players.forEach(p => {
    if (!p.alive) return;
    // 살인자는 본인에게만 다른 살인자 표시 (더블 모드)
    g.fillStyle = p.isMe ? '#22d3ee' : (me.role === 'mu' && isMurderer(p)) ? '#f87171' : '#e5e7eb';
    g.beginPath(); g.arc((p.x + AR) * k, (p.z + AR) * k, p.isMe ? 3.5 : 2.2, 0, 7); g.fill();
  });
}
function drawFeed(dt) {
  feed.forEach(f => f.life -= dt);
  while (feed.length && feed[feed.length - 1].life <= 0) feed.pop();
  UI.feed.style.display = feed.length ? 'block' : 'none';
  UI.feed.innerHTML = feed.map(f => f.t).join('<br>');
}

/* ============================================================
   메인: 조작 / 시작 / 루프
   ============================================================ */
SBX.controls([
  { k: 'a1', t: '—', c: '#dc2626b0', key: 'KeyE' },
  { k: 'a2', t: '—', c: '#7c3aedb0', key: 'KeyF' },
  { k: 'a3', t: '—', c: '#0891b2b0', key: 'KeyQ' }
], $('cv'));
document.querySelectorAll('.ab').forEach((e, i) => { if (i >= 1) e.id = 'btnA' + i; });

function setGhostLook(p, on) {
  if (p._ghostOn === on) return;
  p._ghostOn = on;
  p.mesh.traverse(o => {
    if (o.isMesh && o.material && o !== p.shieldMesh) { o.material.transparent = true; o.material.opacity = on ? (p.isMe ? 0.3 : 0.12) : 1; }
  });
}

function updateMe(dt) {
  const canAct = state === 'play' && me.alive;
  const mv = SBX.move();
  if (me.alive) {
    let sp = (isMurderer(me) ? 6.4 : 6) * curMode.spd * (me.speedT > 0 ? 1.4 : 1);
    let nx = me.x + mv.x * sp * dt, nz = me.z + mv.z * sp * dt;
    if (me.dashT > 0) { nx += me.dvx * dt; nz += me.dvz * dt; me.dashT -= dt; }
    const pr = { x: nx, z: nz };
    SBX.collide(pr, walls, 0.6);
    me.x = Math.max(-AR + 1, Math.min(AR - 1, pr.x));
    me.z = Math.max(-AR + 1, Math.min(AR - 1, pr.z));
    me.spd = mv.mag * sp;
    me.face = SBX.yaw + Math.PI;
    if (mv.mag > 0.1) me.mface = Math.atan2(mv.x, mv.z);
    if (SBX.jumpHeld() && me.y <= 0.01) me.vy = 7.5;
    me.vy -= 20 * dt;
    me.y = Math.max(0, me.y + me.vy * dt);
    if (me.y === 0) me.vy = 0;

    if (canAct) {
      if (SBX.eat('a1')) {
        if (isMurderer(me) && me.cd <= 0) { me.cd = 0.8; stab(me); }
        else if (hasGun(me) && me.cd <= 0) { me.cd = 0.5; shoot(me); }
      }
      if (SBX.eat('a2') && isMurderer(me) && me.cd2 <= 0) { me.cd2 = 3; throwKnife(me); }
      if (SBX.eat('a3') && isMurderer(me) && me.cd3 <= 0) { me.cd3 = 6; dash(me); }
      if (gunDrop && me.role === 'in' && !me.hero && Math.hypot(gunDrop.x - me.x, gunDrop.z - me.z) < 1.6) {
        me.hero = true; scene.remove(gunDrop.m); gunDrop = null;
        SBX.toast('🔫 총을 주웠어요! 살인자를 쏘세요'); refreshRoleUi();
      }
    } else { SBX.in.a1 = SBX.in.a2 = SBX.in.a3 = false; }
  } else { SBX.in.a1 = SBX.in.a2 = SBX.in.a3 = false; }
}

function updateTimers(dt) {
  players.forEach(p => {
    p.cd -= dt; p.cd2 -= dt; p.cd3 -= dt;
    if (p.speedT > 0) p.speedT -= dt;
    if (p.ghostT > 0) p.ghostT -= dt;
    if (p.shieldT > 0) { p.shieldT -= dt; if (p.shieldT <= 0) p.shieldMesh.visible = false; }
    if (p.ammo <= 0) { p.reload -= dt; if (p.reload <= 0) p.ammo = 1; }
    setGhostLook(p, p.ghostT > 0);
  });
}

function updateMeshes(dt) {
  players.forEach(p => {
    if (p.alive) {
      p.mesh.position.set(p.x, p.y, p.z);
      p.mesh.rotation.y = p.isMe ? p.mface : p.face;
      p.mesh.userData.walk(dt, p.spd || 0);
    } else p.mesh.position.set(p.x, 0.3, p.z);
  });
}

function updateCamera() {
  let tx = me.x, ty = me.y, tz = me.z;
  if (!me.alive && state === 'play') {
    if (!spectateTarget || !spectateTarget.alive) spectateTarget = alivePlayers()[0] || me;
    tx = spectateTarget.x; ty = spectateTarget.y; tz = spectateTarget.z;
  }
  const d = 9;
  const cx = tx + Math.sin(SBX.yaw) * Math.cos(SBX.pitch) * d;
  const cz = tz + Math.cos(SBX.yaw) * Math.cos(SBX.pitch) * d;
  const cy = ty + 2 + Math.sin(SBX.pitch) * d;
  cam.position.set(cx, Math.max(0.6, cy), cz);
  cam.lookAt(tx, ty + 1.6, tz);
}

// 탭하면 관전 대상 변경
let tapDown = null;
$('cv').addEventListener('pointerdown', e => { tapDown = { x: e.clientX, y: e.clientY, t: performance.now() }; });
$('cv').addEventListener('pointerup', e => {
  if (!tapDown) return;
  const moved = Math.hypot(e.clientX - tapDown.x, e.clientY - tapDown.y), dt = performance.now() - tapDown.t;
  tapDown = null;
  if (moved > 10 || dt > 350) return;
  if (me && !me.alive && state === 'play') {
    const list = alivePlayers();
    if (list.length) spectateTarget = list[(list.indexOf(spectateTarget) + 1) % list.length];
  }
});

SBX.start('mm2', save => {
  mergeSave(save);
  rollQuests();
  buildHud(); SBX.sens = S.set.sens;
  const nm = (SBX.user && SBX.user.name) || '나';
  me = mkPlayer(nm, true);
  const used = {}; used[nm] = 1;
  for (let i = 0; i < 7; i++) { let n; do n = pick(NAMES); while (used[n]); used[n] = 1; mkPlayer(n, false); }
  me.lb.visible = false;
  window.SBX_POS = () => [me.x, me.y, me.z, me.face];
  SBX.onFlush = persist;
  buildMap(MAPS[0]);
  refreshCoinUi();
  state = 'lobby'; stTime = 4;
  SBX.banner('🔪 머더 미스터리<br><small style="font-size:15px">곧 시작합니다…</small>', 3000);
  if (S.set.hints && S.rounds === 0) setTimeout(() => SBX.toast('💡 우측 상단 🛒 상점 · 📜 퀘스트 · 📊 기록 · ⚙️ 설정'), 3600);

  let slow = 0;
  SBX.loop(dt => {
    stTime -= dt;
    slow += dt;
    UI.time.textContent = state === 'play' ? Math.max(0, Math.ceil(stTime)) + 's' : state === 'lobby' ? '시작 ' + Math.ceil(stTime) : '다음 라운드 ' + Math.ceil(stTime);
    if (state === 'lobby' && stTime <= 0) newRound();
    else if (state === 'end' && stTime <= 0) { state = 'lobby'; stTime = 0.3; if (UI.cur === 'score') closePanel(); }
    else if (state === 'play' && stTime <= 0) endRound('in');
    UI.alive.textContent = '생존 ' + alivePlayers().length + ' · ' + MAPS[mapIndex].n;

    updateTimers(dt);
    updateMe(dt);
    if (state === 'play') players.forEach(p => { if (!p.isMe && p.alive) botAI(p, dt); });
    updatePickups(dt);
    updateProjectiles(dt);
    updateParts(dt);
    updateMeshes(dt);
    updateCamera();
    if (slow > 0.15) { slow = 0; refreshStatus(); refreshCoinUi(); drawMinimap(); }
    drawFeed(dt);
    renderer.render(scene, cam);
  });
});
