/* =====================================================================
   좀비 아레나 (Zombie Arena) — FloxLand
   - 웨이브마다 몰려오는 좀비를 막아내는 3D 슈팅 게임
   - 5웨이브마다 보스! 경기장 5곳 · 무기 24종 · 좀비 18종 · 보스 5종
   - 증강 카드 · 현장 임무 · 경기장 장치 · 투척 장비 · 무기 부품 · 생존 기지
   - 작전 모드(15개) · 전술 지원 7종 · 돌연변이 좀비 4종
   - 원소 각인 · 원소 반응 6종 · 정예 속성 10종 · 웨이브 현상금 · 탈출 헬기
   - 동전으로 매치 중 무기 · 퍼크 · 포탑을 사고, 보석으로 영구 강화
   - 클래스 8종 · 스킬 · 수류탄 · 대시 · 파워업 · 미션 · 업적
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
const d2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtInt = n => Math.floor(n).toLocaleString('ko-KR');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function fmtTime(s) {
  s = Math.max(0, Math.floor(s));
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
  if (h) return h + '시간 ' + m + '분';
  if (m) return m + '분 ' + ss + '초';
  return ss + '초';
}
function wpick(list, wf) {
  let tot = 0;
  for (const it of list) tot += wf(it);
  let r = Math.random() * tot;
  for (const it of list) { r -= wf(it); if (r <= 0) return it; }
  return list[list.length - 1];
}

const D = window.ZAD;
const { ELEMENTS, ELEM_PRICE, REACTIONS, RX_GOALS, AFFIXES, AFFIX_GOALS, BOUNTIES, BOUNTY_REWARD, ZELEM, HURT_TIPS, GUIDE_STEPS, GUIDE_GEM, WEAPONS, WPRICE, WGEM, ZOMBIES, BOSSES, MAPS, CLASSES, SHOPITEMS, PERKS, POWERUPS, UPGRADES, MISSIONS, ACHS, RBSHOP } = D;
const WMAP = {};
WEAPONS.forEach(w => { WMAP[w.id] = w; });
const CMAP = {};
CLASSES.forEach(c => { CMAP[c.id] = c; });
const inFrame = window.parent !== window;
const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
const ARENA = 34;          // 경기장 반지름(정사각형 반 변)
const DIFFS = [
  { n: '쉬움', em: '🙂', hp: .7, dmg: .6, gem: .7, col: '#22c55e' },
  { n: '보통', em: '😐', hp: 1, dmg: 1, gem: 1, col: '#eab308' },
  { n: '어려움', em: '😈', hp: 1.45, dmg: 1.4, gem: 1.5, col: '#ef4444' },
  { n: '악몽', em: '💀', hp: 2.1, dmg: 1.9, gem: 2.2, col: '#a855f7' }
];
const CAMOS = [
  { id: '', n: '기본', col: null, gem: 0 },
  { id: 'forest', n: '숲 위장', col: '#3f6212', gem: 60 },
  { id: 'desert', n: '사막 위장', col: '#d6b370', gem: 60 },
  { id: 'ice', n: '얼음', col: '#7dd3fc', gem: 120 },
  { id: 'lava', n: '용암', col: '#f97316', gem: 160, glow: 1 },
  { id: 'gold', n: '황금', col: '#facc15', gem: 300, glow: 1 },
  { id: 'diamond', n: '다이아몬드', col: '#a5f3fc', gem: 500, glow: 1 },
  { id: 'rainbow', n: '무지개', col: '#ffffff', gem: 800, rainbow: 1 }
];

/* =====================================================================
   2. 소리
   ===================================================================== */
let ac = null;
let soundOn = true;
function audio() {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  return ac;
}
let sndCount = 0, sndReset = 0;
function sfx(f, d, type, vol) {
  if (!soundOn) return;
  const now = performance.now();
  if (now - sndReset > 50) { sndReset = now; sndCount = 0; }
  if (++sndCount > 6) return;     // 너무 많은 소리는 건너뛰기
  try {
    const a = audio(), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.value = f;
    g.gain.value = vol || .05;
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
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), a.currentTime + d);
    g.gain.value = vol || .05;
    o.connect(g);
    g.connect(a.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d);
    o.stop(a.currentTime + d + .02);
  } catch (e) { /* 소리 없음 */ }
}
let noiseBuf = null;
function noise(d, vol, hp) {
  if (!soundOn) return;
  try {
    const a = audio();
    if (!noiseBuf) {
      noiseBuf = a.createBuffer(1, a.sampleRate * .6, a.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    }
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    s.buffer = noiseBuf;
    f.type = 'lowpass';
    f.frequency.value = hp || 1200;
    g.gain.value = vol || .08;
    s.connect(f);
    f.connect(g);
    g.connect(a.destination);
    s.start();
    g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d);
    s.stop(a.currentTime + d + .02);
  } catch (e) { /* 소리 없음 */ }
}
const jingle = () => { sfx(784, .12); setTimeout(() => sfx(988, .12), 90); setTimeout(() => sfx(1318, .25), 180); };
const bigJingle = () => { [523, 659, 784, 1047, 1318].forEach((f, i) => setTimeout(() => sfx(f, .25, 'triangle', .06), i * 110)); };
const coinSfx = () => { sfx(1320, .05, 'square', .025); setTimeout(() => sfx(1760, .07, 'square', .025), 50); };
const errSfx = () => { sfx(200, .15, 'square', .04); };
function gunSfx(w) {
  if (w.melee) return slide(500, 150, .12, 'triangle', .04);
  if (w.id === 'flame') return noise(.12, .03, 700);
  if (w.id === 'freeze') return slide(1800, 1400, .08, 'sine', .02);
  if (w.beam) return slide(1400, 300, .14, 'sawtooth', .03);
  if (w.splash) return noise(.25, .07, 500);
  if (w.pellets > 1) return noise(.18, .09, 1600);
  if (w.dmg > 100) return noise(.3, .09, 2200);
  noise(.07, .05, 2400);
}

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
function banner(t, col, ms, sub) {
  const el = $('banner');
  el.innerHTML = esc(t) + (sub ? '<small>' + esc(sub) + '</small>' : '');
  el.style.color = col || '#fff';
  el.style.opacity = 1;
  el.classList.toggle('mini', !MT.on);
  document.body.classList.add('bannering');   // 낮은 화면에서는 배너가 뜬 동안 팁을 숨겨요
  clearTimeout(bannerT);
  bannerT = setTimeout(() => { el.style.opacity = 0; document.body.classList.remove('bannering'); }, ms || 2400);
}
const floaters = [];
function floatAt(txt, wx, wy, wz, col, size) {
  if (floaters.length > 40) { const o = floaters.shift(); o.el.remove(); }
  const el = document.createElement('div');
  el.className = 'flt';
  el.textContent = txt;
  el.style.color = col || '#fef08a';
  if (size) el.style.fontSize = size + 'px';
  $('floaters').appendChild(el);
  floaters.push({ el, x: wx + rnd(-.3, .3), y: wy, z: wz + rnd(-.3, .3), t: 0, life: .9 });
}
const _v3 = new THREE.Vector3();
function updateFloaters(dt) {
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.t += dt;
    f.y += dt * 2.2;
    if (f.t > f.life) { f.el.remove(); floaters.splice(i, 1); continue; }
    _v3.set(f.x, f.y, f.z).project(camera);
    if (_v3.z > 1) { f.el.style.display = 'none'; continue; }
    f.el.style.display = '';
    f.el.style.left = ((_v3.x + 1) / 2 * innerWidth) + 'px';
    f.el.style.top = ((1 - _v3.y) / 2 * innerHeight) + 'px';
    f.el.style.opacity = 1 - Math.max(0, f.t - f.life * .6) / (f.life * .4);
  }
}

/* =====================================================================
   4. 저장
   ===================================================================== */
function defSave() {
  return {
    v: 1,
    gems: 50, lvl: 1, xp: 0,
    cls: 'soldier', clsOwn: { soldier: 1 },
    wepOwn: { pistol: 1, bat: 1 }, load: 'pistol', melee: 'bat',
    upg: {}, rbp: {}, revives: 0,
    best: {}, bestWave: 0, map: 'city', diff: 1,
    kills: 0, boss: 0, crits: 0, games: 0, coinsTotal: 0, playT: 0, deaths: 0,
    mastery: {}, camoOwn: { '': 1 }, camo: {},
    miss: null, ach: {}, daily: '', streak: 0, chests: 0, dm: false, trial: {}, hist: [], evSeen: {}, bestDiff: {},
    tut: 0, title: '', mode: 'normal', wheelDay: '',
    scrap: 0, xs: {}, medal: {}, cardSeen: {}, partOwn: {}, wpart: {}, gadOwn: {}, gad: 'frag', base: {}, exp: null,
    pet: '', petOwn: {}, petLv: {}, passXp: 0, passGot: {}, titles: {}, wUp: {}, codes: {}, chDone: '', zdex: {},
    op: {},
    mat: {}, item: {}, pouch: [], trap: {}, vil: {},
    lab: {}, react: {}, reactGot: {}, elite: {}, eliteGot: {}, startElem: '', ext: {}, guide: null,
    set: { view: 'tp', sound: 1, quality: 1, autofire: isTouch ? 1 : 0, assist: 1, shake: 1, dmgNum: 1 }
  };
}
let S = defSave();
let user = null, RB = 0, RBADMIN = false;
function merge(d) {
  const s = defSave();
  if (d && typeof d === 'object' && d.v) {
    for (const k in s) if (d[k] !== undefined) s[k] = d[k];
    for (const k of ['clsOwn', 'wepOwn', 'upg', 'rbp', 'best', 'mastery', 'camoOwn', 'camo', 'ach', 'set', 'petOwn', 'petLv', 'passGot', 'titles', 'wUp', 'codes', 'zdex', 'trial', 'evSeen', 'bestDiff', 'xs', 'medal', 'cardSeen', 'partOwn', 'wpart', 'gadOwn', 'base']) s[k] = Object.assign(defSave()[k], d[k] || {});
    if (!Array.isArray(s.hist)) s.hist = [];
    s.hist = s.hist.slice(0, 12).filter(r => r && typeof r === 'object');
    if (!isFinite(s.gems)) s.gems = 0;
    s.lvl = Math.max(1, s.lvl | 0);
    if (!CMAP[s.cls] || !s.clsOwn[s.cls]) s.cls = 'soldier';
    if (!WMAP[s.load] || !s.wepOwn[s.load]) s.load = 'pistol';
    if (!WMAP[s.melee] || !s.wepOwn[s.melee]) s.melee = 'bat';
    if (!MAPS.some(m => m.id === s.map)) s.map = 'city';
    s.diff = clamp(s.diff | 0, 0, 3);
    if (s.pet && !s.petOwn[s.pet]) s.pet = '';
    fixExtraSave(s);
  }
  fixOpSave(s);
  fixVillageSave(s);
  fixPlusSave(s, !!(d && d.v));
  return s;
}
let lastSave = 0;
function saveNow() {
  lastSave = performance.now();
  try { localStorage.setItem('zombie_save', JSON.stringify(S)); } catch (e) { /* 용량 */ }
  if (inFrame) {
    try { parent.postMessage({ type: 'sablox-save', game: 'zombie', data: S }, '*'); } catch (e) { /* 무시 */ }
  }
}
function award(n) {
  if (!inFrame) return;
  try { parent.postMessage({ type: 'sablox-award', game: 'zombie', amount: n }, '*'); } catch (e) { /* 무시 */ }
}
const rankStats = () => ({ wave: S.bestWave, kills: S.kills, lvl: S.lvl });
function submitRank() {
  if (!inFrame) return;
  try { parent.postMessage({ type: 'sablox-rank-submit', game: 'zombie', name: user && user.name, stats: rankStats() }, '*'); } catch (e) { /* 무시 */ }
}

/* =====================================================================
   5. 계정 레벨 · 영구 강화 계산
   ===================================================================== */
const xpNeed = l => Math.floor(120 * Math.pow(l, 1.35));
function addXp(n) {
  S.xp += n;
  let up = 0;
  while (S.xp >= xpNeed(S.lvl)) {
    S.xp -= xpNeed(S.lvl);
    S.lvl++;
    up++;
    S.gems += 10 + S.lvl;
  }
  if (up) {
    toast(`⭐ 계정 레벨 ${S.lvl}! 💎 보석 보상`);
    if (S.lvl % 5 === 0) award(2);
  }
  return up;
}
const upLv = id => S.upg[id] | 0;
const upCost = (u, lv) => Math.floor(u.base * Math.pow(1.55, lv));
const mastLv = id => Math.min(10, Math.floor(Math.sqrt((S.mastery[id] | 0) / 12)));
const mastNext = id => { const l = mastLv(id); return l >= 10 ? 0 : 12 * (l + 1) * (l + 1); };
let OPMAP = null;            // 작전 중에는 작전의 경기장을 써요 (고른 경기장은 그대로)
const curMap = () => OPMAP || MAPS.find(m => m.id === S.map) || MAPS[0];
const mapOpen = m => S.bestWave >= m.need || RBADMIN;

/* =====================================================================
   6. 장면 · 재질
   ===================================================================== */
const cv = $('cv');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#94a3b8');
scene.fog = new THREE.Fog('#a8a29e', 40, 110);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x556655, .9);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, .6);
sun.position.set(20, 40, 10);
scene.add(sun);
const ambient = new THREE.AmbientLight(0xffffff, .12);
scene.add(ambient);
function applyQuality() {
  const q = S.set.quality;
  renderer.setPixelRatio(q === 2 ? Math.min(devicePixelRatio, 2) : q === 1 ? Math.min(devicePixelRatio, 1.25) : .8);
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const BOX = new THREE.BoxGeometry(1, 1, 1);
const SPH = new THREE.SphereGeometry(.5, 12, 9);
const SPH_LO = new THREE.SphereGeometry(.5, 6, 5);
const CYL = new THREE.CylinderGeometry(.5, .5, 1, 12);
const CON = new THREE.ConeGeometry(.5, 1, 10);
const TOR = new THREE.TorusGeometry(.5, .08, 6, 20);
const PLANE = new THREE.PlaneGeometry(1, 1);
const RING = new THREE.RingGeometry(.8, 1, 28);
const LIMB = new THREE.BoxGeometry(1, 1, 1);
LIMB.translate(0, -.5, 0);   // 어깨/엉덩이에서 돌도록
const matCache = {};
function mat(c) {
  const k = 'l' + c;
  if (!matCache[k]) matCache[k] = new THREE.MeshLambertMaterial({ color: c });
  return matCache[k];
}
function basic(c, op) {
  const k = 'b' + c + '_' + (op || 1);
  if (!matCache[k]) matCache[k] = new THREE.MeshBasicMaterial({ color: c, transparent: op !== undefined && op < 1, opacity: op === undefined ? 1 : op, depthWrite: !(op < 1) });
  return matCache[k];
}
function glowMat(c, e) {
  const k = 'g' + c + '_' + e;
  if (!matCache[k]) matCache[k] = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e || .6 });
  return matCache[k];
}
function mesh(g, m, sx, sy, sz, x, y, z, parent) {
  const o = new THREE.Mesh(g, m);
  o.scale.set(sx, sy, sz);
  o.position.set(x || 0, y || 0, z || 0);
  (parent || scene).add(o);
  return o;
}
function label(txt, col, size, bg) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  ctx.font = 'bold 44px system-ui,sans-serif';
  const w = Math.max(64, ctx.measureText(txt).width + 30);
  c.width = w;
  c.height = 64;
  ctx.font = 'bold 44px system-ui,sans-serif';
  if (bg) { ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(0, 4, w, 56, 18) : ctx.rect(0, 4, w, 56); ctx.fill(); }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#000a';
  ctx.strokeText(txt, w / 2, 34);
  ctx.fillStyle = col || '#fff';
  ctx.fillText(txt, w / 2, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  const s = size || 2;
  sp.scale.set(s * w / 64, s, 1);
  sp.renderOrder = 10;
  return sp;
}
function disposeTree(o) {
  o.traverse(c => {
    if (c.material && c.material.map) c.material.map.dispose();
    if (c.isSprite && c.material) c.material.dispose();
  });
}

/* =====================================================================
   7. 경기장 만들기
   ===================================================================== */
// 충돌용 상자 { x, z, hw, hd, h } · 원 { x, z, r }
let COL = [];
let CIRC = [];
let LAVA = [];
let SPAWNS = [];
let arenaGroup = null;
let decoAnim = [];
function addBox(x, z, w, d, h, col, parent, noCol) {
  const m = mesh(BOX, mat(col), w, h, d, x, h / 2, z, parent);
  if (!noCol) COL.push({ x, z, hw: w / 2, hd: d / 2, h });
  return m;
}
function addCirc(x, z, r) { CIRC.push({ x, z, r }); }
function car(x, z, rot, col, g) {
  const c = new THREE.Group();
  mesh(BOX, mat(col), 2.2, .9, 4.4, 0, .75, 0, c);
  mesh(BOX, mat(col), 2, .8, 2.2, 0, 1.55, -.2, c);
  mesh(BOX, mat('#93c5fd'), 2.05, .55, 1.6, 0, 1.55, -.2, c);
  for (const [wx, wz] of [[-1.1, 1.4], [1.1, 1.4], [-1.1, -1.4], [1.1, -1.4]]) {
    const w = mesh(CYL, mat('#111827'), .8, .3, .8, wx, .4, wz, c);
    w.rotation.z = Math.PI / 2;
  }
  c.position.set(x, 0, z);
  c.rotation.y = rot;
  c.rotation.z = rnd(-.05, .05);
  g.add(c);
  const s = Math.abs(Math.sin(rot)) > .7;
  COL.push({ x, z, hw: s ? 2.2 : 1.1, hd: s ? 1.1 : 2.2, h: 2 });
  return c;
}
function tree(x, z, g, col, dead) {
  const t = new THREE.Group();
  mesh(CYL, mat(dead ? '#44403c' : '#78350f'), .5, 3, .5, 0, 1.5, 0, t);
  if (dead) {
    for (let i = 0; i < 3; i++) {
      const b = mesh(BOX, mat('#44403c'), .18, 1.6, .18, 0, 2.6, 0, t);
      b.rotation.z = (i - 1) * .7;
      b.rotation.y = i * 2;
    }
  } else {
    mesh(SPH_LO, mat(col || '#15803d'), 3, 2.6, 3, 0, 3.8, 0, t);
    mesh(SPH_LO, mat(col || '#166534'), 2.2, 2, 2.2, .4, 4.8, .2, t);
  }
  t.position.set(x, 0, z);
  g.add(t);
  addCirc(x, z, .6);
  return t;
}
// 바닥 무늬는 지도마다 한 번만 그려서 다시 써요
const floorMats = {};
function floorMat(M) {
  if (floorMats[M.id]) return floorMats[M.id];
  const N = 512, c = document.createElement('canvas');
  c.width = c.height = N;
  const x = c.getContext('2d');
  const dots = (n, col, a, b) => { x.fillStyle = col; for (let i = 0; i < n; i++) { const r = rnd(a, b); x.fillRect(rnd(0, N - r), rnd(0, N - r), r, r); } };
  const line = (pts, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke(); };
  // 갈라진 금: 조금씩 꺾이며 이어지는 선
  const cracks = (n, col, w) => {
    for (let k = 0; k < n; k++) {
      let px = rnd(30, N - 30), py = rnd(30, N - 30), a = rnd(0, 6.28);
      const pts = [[px, py]];
      for (let i = 0; i < 6; i++) { a += rnd(-.8, .8); px += Math.cos(a) * rnd(8, 20); py += Math.sin(a) * rnd(8, 20); pts.push([px, py]); }
      line(pts, col, w);
    }
  };
  x.fillStyle = M.ground;
  x.fillRect(0, 0, N, N);
  dots(2600, M.ground2, 2, 7);
  dots(700, 'rgba(255,255,255,.05)', 2, 5);
  if (M.id === 'city') {
    for (let i = 0; i <= 2; i++) { line([[i * 256, 0], [i * 256, N]], 'rgba(0,0,0,.28)', 4); line([[0, i * 256], [N, i * 256]], 'rgba(0,0,0,.28)', 4); }
    x.fillStyle = 'rgba(250,204,21,.3)';
    for (let i = 0; i < 2; i++) x.fillRect(122, i * 256 + 60, 9, 90);
    cracks(9, 'rgba(0,0,0,.35)', 2.5);
  } else if (M.id === 'base') {
    for (const off of [110, 160]) line([[off, 0], [off + 20, 170], [off - 10, 340], [off, N]], 'rgba(87,70,30,.25)', 20);
    dots(900, 'rgba(101,84,40,.3)', 2, 6);
    cracks(5, 'rgba(60,45,20,.3)', 2);
  } else if (M.id === 'grave') {
    for (let i = 0; i < 260; i++) { const px = rnd(8, N - 8), py = rnd(12, N - 8); line([[px - 4, py - 8], [px, py], [px + 4, py - 9]], 'rgba(132,204,22,.3)', 2); }
    for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(30,20,10,.3)'; x.beginPath(); x.ellipse(rnd(40, N - 40), rnd(40, N - 40), rnd(14, 34), rnd(8, 20), rnd(0, 3), 0, 6.28); x.fill(); }
  } else if (M.id === 'mall') {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) & 1) { x.fillStyle = 'rgba(180,150,120,.16)'; x.fillRect(i * 128, j * 128, 128, 128); }
    for (let i = 0; i <= 4; i++) { line([[i * 128, 0], [i * 128, N]], 'rgba(120,113,108,.45)', 3); line([[0, i * 128], [N, i * 128]], 'rgba(120,113,108,.45)', 3); }
    x.fillStyle = 'rgba(14,165,233,.3)';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 128 - 8, j * 128 - 8, 16, 16);
  } else {
    cracks(16, 'rgba(249,115,22,.5)', 6);
    cracks(16, 'rgba(253,224,71,.4)', 2);
    dots(500, 'rgba(0,0,0,.35)', 3, 10);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(11, 11);
  tex.anisotropy = 4;
  floorMats[M.id] = new THREE.MeshLambertMaterial({ map: tex });
  return floorMats[M.id];
}
function scatterFloor(M, g) {
  const col = { city: '#736c66', base: '#65763a', grave: '#4d7c0f', mall: '#86a8b8', volcano: '#7c2d12' }[M.id];
  const tall = M.id === 'grave' || M.id === 'base';
  const bits = new THREE.InstancedMesh(tall ? CON : BOX, mat(col), 140);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < 140; i++) {
    const w = rnd(.12, .35), h = tall ? rnd(.25, .55) : rnd(.05, .14);
    q.setFromEuler(e.set(0, rnd(0, 3), 0));
    m4.compose(new THREE.Vector3(rnd(-ARENA, ARENA), h / 2, rnd(-ARENA, ARENA)), q, new THREE.Vector3(w, h, w));
    bits.setMatrixAt(i, m4);
  }
  g.add(bits);
}
function buildArena() {
  if (arenaGroup) { scene.remove(arenaGroup); disposeTree(arenaGroup); }
  if (lobbyGroup) { scene.remove(lobbyGroup); lobbyGroup = null; }
  camera.clearViewOffset();
  COL = [];
  CIRC = [];
  LAVA = [];
  SPAWNS = [];
  decoAnim = [];
  const M = curMap();
  const g = new THREE.Group();
  arenaGroup = g;
  scene.add(g);
  scene.background = new THREE.Color(M.sky);
  scene.fog = new THREE.Fog(M.fog, 38, 105);
  hemi.intensity = .9 * M.light;
  sun.intensity = .7 * M.light;
  // 바닥 (지도마다 다른 무늬) · 자잘한 돌과 풀
  const ground = mesh(PLANE, floorMat(M), 200, 200, 1, 0, 0, 0, g);
  ground.rotation.x = -Math.PI / 2;
  scatterFloor(M, g);
  // 바깥 벽
  const wallCol = { city: '#78716c', base: '#a8a29e', grave: '#3f3f46', mall: '#f5f5f4', volcano: '#292524' }[M.id];
  const W = ARENA + 1;
  for (const [x, z, w, d] of [[0, -W, W * 2 + 2, 1], [0, W, W * 2 + 2, 1], [-W, 0, 1, W * 2 + 2], [W, 0, 1, W * 2 + 2]]) addBox(x, z, w, d, 4, wallCol, g);
  // 출입구(좀비가 나오는 곳)
  const gates = [[0, -ARENA], [0, ARENA], [-ARENA, 0], [ARENA, 0], [-ARENA + 3, -ARENA + 3], [ARENA - 3, ARENA - 3], [ARENA - 3, -ARENA + 3], [-ARENA + 3, ARENA - 3]];
  gates.forEach(([x, z]) => {
    SPAWNS.push({ x, z });
    const glow = mesh(RING, basic(0x65a30d, .55), 2.4, 2.4, 1, x, .05, z, g);
    glow.rotation.x = -Math.PI / 2;
    decoAnim.push(t => { glow.material.opacity = .35 + Math.sin(t * 3) * .2; });
  });
  // 지도별 소품
  if (M.id === 'city') buildCity(g);
  else if (M.id === 'base') buildBase(g);
  else if (M.id === 'grave') buildGrave(g);
  else if (M.id === 'mall') buildMall(g);
  else buildVolcano(g);
  // 바깥 풍경 (벽 너머)
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2, r = rnd(48, 70);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (M.id === 'city' || M.id === 'mall') {
      const h = rnd(10, 30);
      mesh(BOX, mat(pick(['#57534e', '#44403c', '#78716c', '#64748b'])), rnd(6, 12), h, rnd(6, 12), x, h / 2, z, g);
    } else if (M.id === 'volcano') {
      const h = rnd(8, 26);
      mesh(CON, mat('#1c1917'), rnd(10, 18), h, rnd(10, 18), x, h / 2, z, g);
    } else tree(x, z, g, M.id === 'grave' ? '#1e293b' : '#4d7c0f', M.id === 'grave');
  }
}
function buildCity(g) {
  const cols = ['#dc2626', '#2563eb', '#f59e0b', '#64748b', '#0f766e', '#f8fafc'];
  [[-12, -10, .3], [14, 8, 1.7], [-6, 16, 1.4], [18, -14, .1], [-20, 4, 1.6], [6, -22, 2.8]].forEach(([x, z, r], i) => car(x, z, r, cols[i % cols.length], g));
  // 부서진 건물 조각
  [[-22, -22], [22, 22], [-24, 18], [24, -20]].forEach(([x, z]) => {
    addBox(x, z, 6, 6, rnd(3, 6), '#78716c', g);
    mesh(BOX, mat('#57534e'), 2, 1, 2, x + 2, .5, z + 4, g);
  });
  // 가로등
  for (const [x, z] of [[-8, -4], [8, 4], [-4, 9], [10, -9]]) {
    mesh(CYL, mat('#334155'), .2, 6, .2, x, 3, z, g);
    mesh(BOX, glowMat('#fde68a', .8), .8, .3, .5, x, 6, z, g);
    addCirc(x, z, .3);
  }
  // 콘크리트 블록 · 쓰레기통
  for (let i = 0; i < 10; i++) {
    const x = rnd(-28, 28), z = rnd(-28, 28);
    if (Math.hypot(x, z) < 7) continue;
    if (i % 2) addBox(x, z, 2.4, 1, 1, '#a8a29e', g);
    else { mesh(CYL, mat('#15803d'), 1, 1.4, 1, x, .7, z, g); addCirc(x, z, .55); }
  }
}
function buildBase(g) {
  // 모래주머니 원형 진지
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    if (i % 4 === 0) continue;
    const x = Math.cos(a) * 9, z = Math.sin(a) * 9;
    const s = mesh(BOX, mat('#a3a36b'), 2.2, 1, 1, x, .5, z, g);
    s.rotation.y = -a + Math.PI / 2;
    addCirc(x, z, .9);
  }
  // 감시탑
  for (const [x, z] of [[-22, -22], [22, -22], [-22, 22], [22, 22]]) {
    for (const [ox, oz] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) mesh(BOX, mat('#78350f'), .3, 7, .3, x + ox, 3.5, z + oz, g);
    mesh(BOX, mat('#a16207'), 3.4, .4, 3.4, x, 7, z, g);
    mesh(CON, mat('#57534e'), 4.4, 1.6, 4.4, x, 8.8, z, g).rotation.y = Math.PI / 4;
    addCirc(x, z, 1.8);
  }
  // 컨테이너 · 탱크
  [[-14, 6, '#2563eb'], [14, -6, '#b91c1c'], [4, 18, '#15803d'], [-4, -18, '#f59e0b']].forEach(([x, z, c], i) => {
    const b = addBox(x, z, i % 2 ? 6 : 2.6, i % 2 ? 2.6 : 6, 2.6, c, g);
    mesh(BOX, mat('#0003'), .05, 2, 5, 0, 0, 0, b);
  });
  const tank = new THREE.Group();
  mesh(BOX, mat('#4d7c0f'), 4, 1.4, 6, 0, 1, 0, tank);
  mesh(BOX, mat('#3f6212'), 2.6, 1, 2.6, 0, 2.2, 0, tank);
  mesh(CYL, mat('#365314'), .4, 4, .4, 0, 2.3, -2.6, tank).rotation.x = Math.PI / 2;
  tank.position.set(18, 0, 14);
  tank.rotation.y = .6;
  g.add(tank);
  COL.push({ x: 18, z: 14, hw: 2.6, hd: 2.6, h: 2 });
  // 깃발
  mesh(CYL, mat('#e5e7eb'), .15, 8, .15, 0, 4, -12, g);
  const flag = mesh(BOX, mat('#16a34a'), 2, 1.2, .05, 1, 7.2, -12, g);
  decoAnim.push(t => { flag.rotation.y = Math.sin(t * 3) * .2; });
  addCirc(0, -12, .3);
}
function buildGrave(g) {
  // 비석
  for (let i = 0; i < 34; i++) {
    const x = rnd(-29, 29), z = rnd(-29, 29);
    if (Math.hypot(x, z) < 8) continue;
    const s = mesh(BOX, mat(pick(['#71717a', '#52525b', '#a1a1aa'])), 1.2, 1.6, .35, x, .8, z, g);
    s.rotation.y = rnd(-.3, .3);
    mesh(BOX, mat('#3f3f46'), 1.2, .08, 2, x, .04, z + 1.1, g);
    if (i % 5 === 0) mesh(BOX, mat('#a1a1aa'), .2, 1, .2, x, 2, z, g), mesh(BOX, mat('#a1a1aa'), .7, .2, .2, x, 2.2, z, g);
    addCirc(x, z, .55);
    if (i % 4 === 0) SPAWNS.push({ x, z: z + 1.2, grave: 1 });
  }
  // 교회 · 울타리
  addBox(0, -26, 10, 7, 6, '#44403c', g);
  mesh(CON, mat('#1c1917'), 8, 4, 8, 0, 8, -26, g).rotation.y = Math.PI / 4;
  mesh(BOX, mat('#1c1917'), 2.2, 6, 2.2, 3, 9, -26, g);
  const win = mesh(BOX, glowMat('#fde047', 1), 1.4, 1.8, .1, 0, 3, -22.4, g);
  decoAnim.push(t => { win.material.emissiveIntensity = .6 + Math.sin(t * 5) * .3 + Math.random() * .1; });
  // 호박 · 촛불
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const x = Math.cos(a) * 6, z = Math.sin(a) * 6;
    mesh(SPH, mat('#f97316'), .9, .7, .9, x, .35, z, g);
    mesh(BOX, glowMat('#facc15', 1), .2, .2, .05, x, .45, z + .44, g);
  }
  // 달
  mesh(SPH, basic(0xfef9c3), 10, 10, 10, 40, 50, -80, g);
  scene.fog = new THREE.Fog('#312e81', 25, 80);
}
function buildMall(g) {
  // 가운데 분수
  mesh(CYL, mat('#e7e5e4'), 8, .8, 8, 0, .4, 0, g);
  const water = mesh(CYL, mat('#38bdf8'), 7.2, .1, 7.2, 0, .82, 0, g);
  mesh(CYL, mat('#d6d3d1'), 1, 3, 1, 0, 1.5, 0, g);
  const spray = mesh(CON, basic(0x7dd3fc, .7), 1.6, 2, 1.6, 0, 3.6, 0, g);
  decoAnim.push(t => { spray.scale.y = 2 + Math.sin(t * 4) * .3; water.position.y = .82 + Math.sin(t * 2) * .02; });
  addCirc(0, 0, 4.2);
  // 가게
  const shops = [['#ef4444', '🍔'], ['#3b82f6', '👕'], ['#a855f7', '🎮'], ['#22c55e', '🥦'], ['#f59e0b', '🍦'], ['#ec4899', '🧸']];
  shops.forEach(([c, em], i) => {
    const side = i < 3 ? -1 : 1, x = (i % 3 - 1) * 18, z = side * 26;
    addBox(x, z, 12, 5, 6, '#e7e5e4', g);
    mesh(BOX, mat(c), 12.2, 1.4, 5.2, x, 5.4, z, g);
    mesh(BOX, mat('#bae6fd'), 9, 3.4, .1, x, 2, z - side * 2.56, g);
    const l = label(em, '#fff', 2.4);
    l.position.set(x, 7.4, z - side * 2.6);
    g.add(l);
  });
  // 벤치 · 화분 · 에스컬레이터 기둥
  for (const [x, z] of [[-12, -8], [12, 8], [-12, 8], [12, -8]]) {
    addBox(x, z, 3, 1, .8, '#92400e', g);
    mesh(CYL, mat('#a16207'), 1.2, 1, 1.2, x + 3, .5, z, g);
    mesh(SPH_LO, mat('#16a34a'), 1.6, 1.6, 1.6, x + 3, 1.6, z, g);
    addCirc(x + 3, z, .6);
  }
  for (const [x, z] of [[-20, 0], [20, 0]]) addBox(x, z, 2, 2, 8, '#d6d3d1', g);
}
function buildVolcano(g) {
  // 용암 웅덩이 (밟으면 아파요)
  for (const [x, z, r] of [[-14, -12, 3.5], [16, 10, 4], [-10, 18, 3], [12, -18, 3.2], [24, -2, 2.6], [-24, 2, 2.6]]) {
    const l = mesh(CYL, glowMat('#f97316', 1), r * 2, .12, r * 2, x, .06, z, g);
    decoAnim.push(t => { l.material.emissiveIntensity = .8 + Math.sin(t * 2 + x) * .3; });
    LAVA.push({ x, z, r });
  }
  // 바위
  for (let i = 0; i < 16; i++) {
    const x = rnd(-28, 28), z = rnd(-28, 28);
    if (Math.hypot(x, z) < 8 || LAVA.some(l => d2(x, z, l.x, l.z) < l.r + 2)) continue;
    const s = rnd(1.4, 3);
    const r = mesh(SPH_LO, mat(pick(['#292524', '#44403c', '#1c1917'])), s * 1.4, s, s * 1.2, x, s * .35, z, g);
    r.rotation.y = rnd(0, 3);
    addCirc(x, z, s * .6);
  }
  // 화산
  mesh(CON, mat('#1c1917'), 50, 30, 50, 0, 15, -90, g);
  const top = mesh(CYL, glowMat('#f97316', 1.2), 8, 1, 8, 0, 30, -90, g);
  decoAnim.push(t => { top.material.emissiveIntensity = 1 + Math.sin(t * 3) * .4; });
  // 불씨
  const emb = [];
  for (let i = 0; i < 30; i++) emb.push(mesh(BOX, basic(0xfb923c), .15, .15, .15, rnd(-30, 30), rnd(0, 12), rnd(-30, 30), g));
  decoAnim.push((t, dt) => { emb.forEach(e => { e.position.y += dt * 1.5; if (e.position.y > 14) e.position.y = 0; }); });
}
function updateDeco(t, dt) { decoAnim.forEach(f => f(t, dt)); }

/* ---------- 충돌 ---------- */
function pushOut(o, r) {
  for (const b of COL) {
    const dx = o.x - b.x, dz = o.z - b.z;
    const px = b.hw + r - Math.abs(dx), pz = b.hd + r - Math.abs(dz);
    if (px > 0 && pz > 0) {
      if (px < pz) o.x += Math.sign(dx || 1) * px;
      else o.z += Math.sign(dz || 1) * pz;
    }
  }
  for (const c of CIRC) {
    const dx = o.x - c.x, dz = o.z - c.z, d = Math.hypot(dx, dz), m = c.r + r;
    if (d < m && d > .001) { o.x = c.x + dx / d * m; o.z = c.z + dz / d * m; }
  }
  o.x = clamp(o.x, -ARENA + r, ARENA - r);
  o.z = clamp(o.z, -ARENA + r, ARENA - r);
}
// 선분이 벽에 막히는 거리 (총알용)
function rayBlock(x, z, dx, dz, maxD) {
  let best = maxD;
  for (const b of COL) {
    if (b.h < 1.2) continue;   // 낮은 물체는 넘어서 쏠 수 있어요
    let tmin = 0, tmax = best;
    for (const [o, d, lo, hi] of [[x, dx, b.x - b.hw, b.x + b.hw], [z, dz, b.z - b.hd, b.z + b.hd]]) {
      if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { tmin = 1e9; break; } continue; }
      let t1 = (lo - o) / d, t2 = (hi - o) / d;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) break;
    }
    if (tmin <= tmax && tmin < best && tmin > .05) best = tmin;
  }
  return best;
}
function inLava(x, z) { return LAVA.some(l => d2(x, z, l.x, l.z) < l.r); }

/* =====================================================================
   8. 플레이어 모습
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
    torso: part('#2563eb', .78, .8, .42, 0, 1.2, 0),
    armL: part('#fcd34d', .24, .75, .26, -.52, 1.58, 0),
    armR: part('#fcd34d', .24, .75, .26, .52, 1.58, 0),
    head: part('#fcd34d', .5, .5, .5, 0, 1.86, 0)
  };
  const face = new THREE.Mesh(BOX, mat('#111'));
  face.scale.set(.3, .08, .02);
  face.position.set(0, 1.8, -.26);
  g.add(face);
  for (const k of ['legL', 'legR', 'armL', 'armR']) p[k].geometry = LIMB;
  // 무기를 드는 곳
  const gunHold = new THREE.Group();
  gunHold.position.set(.36, 1.45, -.55);
  g.add(gunHold);
  p.gun = gunHold;
  const muzzle = new THREE.Object3D();
  gunHold.add(muzzle);
  p.muzzle = muzzle;
  // 방어막 (무적)
  const shield = mesh(SPH, basic(0x38bdf8, .25), 3, 3, 3, 0, 1.2, 0, g);
  shield.visible = false;
  p.shield = shield;
  // 쓰러졌을 때 표시
  g.userData = p;
  g.scale.setScalar(1.15);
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
let lastAvatar = null;
function applyAvatar(a) {
  lastAvatar = a;
  if (!window.SABLOX_AV || !a) return;
  try { sbxRig = sbxRig || rigOf(); SABLOX_AV.apply(THREE, sbxRig, a); } catch (e) { /* 기본 모습 */ }
}
let nameTag = label('나', '#fff', .9);
nameTag.position.y = 2.7;
avatar.add(nameTag);
function setNameTag() {
  avatar.remove(nameTag);
  const c = CMAP[S.cls];
  nameTag = label((S.title ? S.title + ' ' : '') + (c ? c.em + ' ' : '') + (user && user.name || '나'), '#fff', .55);
  nameTag.position.y = 2.65;
  avatar.add(nameTag);
}

/* ---------- 무기 모양 ---------- */
function camoOf(id) {
  const c = CAMOS.find(x => x.id === (S.camo[id] || ''));
  return c && c.id ? c : null;
}
let rainbowMats = [];
function gunModel(w) {
  const g = new THREE.Group();
  const camo = camoOf(w.id);
  let col = camo ? camo.col : w.col;
  const m = camo && camo.rainbow ? new THREE.MeshLambertMaterial({ color: '#fff', emissive: '#f00', emissiveIntensity: .5 }) : camo && camo.glow ? glowMat(col, .35) : mat(col);
  if (camo && camo.rainbow) rainbowMats.push(m);
  const L = w.len || .8;
  let tip = L;
  if (w.melee) {
    mesh(BOX, mat('#292524'), .1, .1, .35, 0, 0, .1, g);
    if (w.id === 'katana') { mesh(BOX, m, .04, .14, L, 0, 0, -L / 2, g); mesh(BOX, mat('#facc15'), .25, .06, .06, 0, 0, -.06, g); }
    else if (w.id === 'bat') { const b = mesh(CYL, m, .16, L, .16, 0, 0, -L / 2, g); b.rotation.x = Math.PI / 2; b.scale.set(.18, L, .18); }
    else { mesh(BOX, m, .28, .3, .5, 0, 0, -.2, g); mesh(BOX, mat('#a1a1aa'), .06, .16, L * .8, 0, 0, -L * .65, g); }
    tip = L;
  } else {
    mesh(BOX, m, .14, .2, L, 0, 0, -L / 2, g);
    mesh(BOX, mat('#1c1917'), .1, .22, .12, 0, -.18, -.08, g);
    const br = mesh(CYL, mat('#111827'), .07, .3, .07, 0, .03, -L - .12, g);
    br.rotation.x = Math.PI / 2;
    if (w.pellets > 1 || w.id === 'dbarrel') mesh(CYL, mat('#111827'), .07, .3, .07, .06, .03, -L - .1, g).rotation.x = Math.PI / 2;
    if (w.id === 'sniper' || w.id === 'railgun') { const sc = mesh(CYL, mat('#0f172a'), .1, .4, .1, 0, .16, -L * .4, g); sc.rotation.x = Math.PI / 2; }
    if (w.mag >= 30 && !w.beam) mesh(BOX, mat('#292524'), .08, .26, .12, 0, -.2, -L * .45, g);
    if (w.spin) for (let i = 0; i < 4; i++) { const b = mesh(CYL, mat('#3f3f46'), .05, .5, .05, Math.cos(i * 1.57) * .07, Math.sin(i * 1.57) * .07, -L - .1, g); b.rotation.x = Math.PI / 2; }
    if (w.beam || w.chain || w.rb) mesh(BOX, glowMat(w.beam || '#22c55e', 1), .16, .06, L * .6, 0, .12, -L / 2, g);
    if (w.proj && w.splash && !w.rb) { const tb = mesh(CYL, m, .24, L, .24, 0, .05, -L / 2, g); tb.rotation.x = Math.PI / 2; }
    if (w.id === 'crossbow') { mesh(BOX, mat('#78350f'), .9, .05, .08, 0, 0, -L, g); }
    if (w.cone) mesh(CYL, mat('#f59e0b'), .2, .4, .2, 0, -.1, -.2, g);
    tip = L + .3;
  }
  g.userData.tip = tip;
  return g;
}
function setGunModel() {
  const hold = avatar.userData.gun;
  for (let i = hold.children.length - 1; i >= 0; i--) if (hold.children[i] !== avatar.userData.muzzle) hold.remove(hold.children[i]);
  rainbowMats = [];
  const wp = curW();
  if (!wp) return;
  const gm = gunModel(WMAP[wp.id]);
  gm.scale.setScalar(1 + wp.pap * .08);
  if (wp.pap) gm.traverse(c => { if (c.isMesh && c.material && c.material.color && !c.material.emissive) c.material = glowMat('#c084fc', .25); });
  hold.add(gm);
  avatar.userData.muzzle.position.set(0, .03, -gm.userData.tip * (1 + wp.pap * .08));
}

/* =====================================================================
   9. 플레이어 상태
   ===================================================================== */
const P = { x: 0, z: 0, ax: 0, az: -1, aim: 0, vx: 0, vz: 0, moving: false, t: 0, dashT: 0, dashCd: 0, hurtT: 0, down: false, step: 0, kick: 0, lavaT: 0, regenT: 0, slow: 0, burn: 0, poison: 0 };
const cam = { yaw: 0, pitch: .9, dist: 24, tPitch: .9, tDist: 24, rotV: 0, shake: 0, x: 0, y: 20, z: 15, lx: 0, lz: 0, zoom: 1, lobbyYaw: 0, lobbyT: 0, lobbyDist: 0 };
const CAM_MIN_P = .32, CAM_MAX_P = 1.45, CAM_MIN_D = 9, CAM_MAX_D = 42;
// 시점 돌리기 · 기울이기 · 확대 (언제나 자유롭게)
function camRotate(dyaw, dpitch) {
  cam.yaw += dyaw;
  cam.tPitch = clamp(cam.tPitch + dpitch, CAM_MIN_P, CAM_MAX_P);
  cam.lobbyYaw += dyaw;
  cam.lobbyT = 4;
}
function camZoom(f) {
  cam.tDist = clamp(cam.tDist * f, CAM_MIN_D, CAM_MAX_D);
  cam.lobbyDist = clamp((cam.lobbyDist || 1) * f, .6, 2);
  cam.lobbyT = 4;
}
// ---------- 1인칭 / 3인칭 ----------
const fpOn = () => MT.on && S.set.view === 'fp';
let fpPitch = 0;
function applyView() {
  const u = avatar.userData, fp = fpOn();
  if (fp) {
    camera.add(u.gun);
    u.gun.position.set(.2, -.22, -.35);
    u.gun.scale.setScalar(.25);
    scene.add(camera);
    camera.fov = 74;
  } else {
    avatar.add(u.gun);
    u.gun.position.set(.36, 1.45, -.55);
    u.gun.scale.setScalar(1);
    camera.fov = 55;
  }
  camera.updateProjectionMatrix();
  avatar.visible = !fp;
  if (fp) cam.yaw = P.aim + Math.PI;
}
function toggleView() {
  S.set.view = S.set.view === 'fp' ? 'tp' : 'fp';
  applyView();
  saveNow();
  toast(S.set.view === 'fp' ? '👁️ 1인칭 시점' : '🎥 3인칭 시점', 1200);
  if (typeof renderLobby === 'function' && $('lobby').style.display !== 'none') renderLobby();
}
function updateAimFP(dt) {
  if (aimJoy.on) {
    cam.yaw -= aimJoy.dx * dt * 3;
    fpPitch = clamp(fpPitch - aimJoy.dy * dt * 1.8, -1.1, 1.1);
  }
  let a = cam.yaw + Math.PI;
  MT.autoTarget = null;
  P.manualAim = false;
  const w = curW() && WMAP[curW().id];
  const range = w ? (w.melee ? w.melee + 2 : Math.min(w.range, 30) + 2) : 20;
  const fx = Math.sin(a), fz = Math.cos(a);
  if (S.set.assist || S.set.autofire) {
    let best = null, bs = 1e9;
    for (const z of ZS) {
      if (z.dead || z.spawnT > 0) continue;
      const dx = z.x - P.x, dz = z.z - P.z, d = Math.hypot(dx, dz);
      if (d > range) continue;
      const dot = (dx * fx + dz * fz) / (d || 1);
      if (dot < .93) continue;
      const sc = (1 - dot) * 40 + d * .2;
      if (sc < bs) { bs = sc; best = z; }
    }
    if (best) {
      MT.autoTarget = best;
      if (S.set.assist) a = Math.atan2(best.x - P.x, best.z - P.z);
    }
  }
  P.aim = a;
  P.ax = Math.sin(a);
  P.az = Math.cos(a);
}
function camReset() { cam.tPitch = .9; cam.tDist = 24; cam.yaw = 0; }
function camSave() { S.set.camP = cam.tPitch; S.set.camD = cam.tDist; }
const keys = {};
const joy = { id: -1, sx: 0, sy: 0, dx: 0, dy: 0 };
const aimJoy = { id: -1, sx: 0, sy: 0, dx: 0, dy: 0, on: false };
const mouse = { x: 0, y: 0, down: false, has: false };

function playerSpeed() {
  let s = 7.2 * (1 + upLv('speed') * .04);
  if (MT.perks.speed) s *= 1.2;
  if (S.cls === 'ninja') s *= 1.25;
  s *= mutVal('spd', 1);
  s *= 1 + cardSum('spd');
  s *= opCarrySlow();
  const w = curW() && WMAP[curW().id];
  if (w && (w.id === 'minigun' || w.id === 'goldmini' || w.id === 'lmg')) s *= .85;
  if (P.slow > 0) s *= .55;
  s *= vSpeedMul();
  return s;
}
function HALF_MAP_X(){ return ARENA; }
function updatePlayer(dt) {
  P.t += dt;
  const AD = window.SBXA && window.SBXA.on ? window.SBXA : null;
  const u = avatar.userData;
  if (P.down) {
    avatar.rotation.x = lerp(avatar.rotation.x, -Math.PI / 2 + .2, dt * 6);
    avatar.position.y = lerp(avatar.position.y, .3, dt * 6);
    return;
  }
  avatar.rotation.x = 0;
  P.slow = Math.max(0, P.slow - dt);
  P.dashCd = Math.max(0, P.dashCd - dt);
  P.hurtT = Math.max(0, P.hurtT - dt);
  let mx = 0, mz = 0;
  if (keys.KeyW || keys.ArrowUp) mz -= 1;
  if (keys.KeyS || keys.ArrowDown) mz += 1;
  if (keys.KeyA || keys.ArrowLeft) mx -= 1;
  if (keys.KeyD || keys.ArrowRight) mx += 1;
  mx += joy.dx;
  mz += joy.dy;
  const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
  const paused = anyPanel() && !MT.shopOpenInWave;
  let wx = 0, wz = 0;
  if ((mx || mz) && !paused) {
    const l = Math.hypot(mx, mz), nx = mx / Math.max(1, l), nz = mz / Math.max(1, l);
    wx = nx * cy + nz * sy;
    wz = -nx * sy + nz * cy;
    const sp = playerSpeed() * Math.min(1, l) * (AD ? AD.mult() : 1);
    P.vx = lerp(P.vx, wx * sp, Math.min(1, dt * 14));
    P.vz = lerp(P.vz, wz * sp, Math.min(1, dt * 14));
    P.moving = true;
  } else {
    P.vx = lerp(P.vx, 0, Math.min(1, dt * 12));
    P.vz = lerp(P.vz, 0, Math.min(1, dt * 12));
    P.moving = false;
  }
  if (P.dashT > 0) {
    P.dashT -= dt;
    P.x += P.dvx * dt;
    P.z += P.dvz * dt;
    if (Math.random() < .6) puff(P.x, .5, P.z, '#e5e7eb', 1, .4);
  } else {
    P.x += P.vx * dt;
    P.z += P.vz * dt;
  }
  if (!(AD && AD.noclip)) pushOut(P, .55);
  else { P.x = Math.max(-HALF_MAP_X(), Math.min(HALF_MAP_X(), P.x)); P.z = Math.max(-HALF_MAP_X(), Math.min(HALF_MAP_X(), P.z)); }
  // 조준
  updateAim(dt);
  // 용암
  if (inLava(P.x, P.z) && P.dashT <= 0) {
    P.lavaT -= dt;
    if (P.lavaT <= 0) { P.lavaT = .4; hurtPlayer(S.cls === 'pyro' ? 2 : 9, 'lava'); }
  }
  // 상태 이상
  if (P.burn > 0) {
    P.burn -= dt;
    if (S.cls !== 'pyro' && Math.floor(P.burn * 3) !== Math.floor((P.burn + dt) * 3)) hurtPlayer(3, 'burn');
  }
  if (P.poison > 0) {
    P.poison -= dt;
    if (Math.floor(P.poison * 2) !== Math.floor((P.poison + dt) * 2)) hurtPlayer(2, 'poison');
  }
  // 체력 자동 회복 (의무병 · 3초 동안 안 맞으면 조금씩)
  P.regenT += dt;
  const regenRate = S.cls === 'medic' ? 6 : 1.5;
  if (P.regenT > (S.cls === 'medic' ? 1.5 : 4) && MT.hp < MT.maxHp) MT.hp = Math.min(MT.maxHp, MT.hp + regenRate * dt);
  // 그리기
  avatar.position.set(P.x, 0, P.z);
  avatar.rotation.y = Math.atan2(P.ax, P.az) + Math.PI;
  const sp = Math.hypot(P.vx, P.vz);
  P.step += dt * sp * 1.6;
  const sw = Math.sin(P.step) * Math.min(1, sp / 4) * .7;
  // 움직이는 방향과 바라보는 방향이 달라도 다리는 걸어요
  u.legL.rotation.x = sw;
  u.legR.rotation.x = -sw;
  P.kick = Math.max(0, P.kick - dt * 8);
  const wdef = curW() && WMAP[curW().id];
  if (wdef && wdef.melee) {
    const sw2 = MT.swingT > 0 ? Math.sin((1 - MT.swingT / .25) * Math.PI) : 0;
    u.armR.rotation.x = Math.PI / 2 - .3 + sw2 * .3;
    u.armR.rotation.z = -sw2 * 1.2;
    u.gun.rotation.y = sw2 * 1.6 - .4;
    u.gun.rotation.x = 0;
    u.armL.rotation.x = -sw * .6;
  } else {
    u.armR.rotation.x = Math.PI / 2 - P.kick * .3;
    u.armR.rotation.z = 0;
    u.armL.rotation.x = Math.PI / 2 - .1;
    u.armL.rotation.z = -.5;
    u.gun.rotation.set(-P.kick * .25, 0, 0);
  }
  if (MT.spin !== undefined && wdef && wdef.spin) u.gun.rotation.z += MT.spin * dt * 30;
  u.shield.visible = MT.godT > 0 || MT.shieldT > 0;
  if (u.shield.visible) u.shield.rotation.y += dt * 2;
  avatar.position.y = P.dashT > 0 ? .2 : 0;
  // 맞았을 때 빨갛게
  const flash = P.hurtT > .15;
  u.torso.material.emissive && u.torso.material.emissive.setHex(flash ? 0x991b1b : 0x000000);
}
function updateAim(dt) {
  if (fpOn()) { updateAimFP(dt); return; }
  let ax = P.ax, az = P.az, manual = false;
  const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
  if (aimJoy.on && Math.hypot(aimJoy.dx, aimJoy.dy) > .25) {
    const nx = aimJoy.dx, nz = aimJoy.dy;
    ax = nx * cy + nz * sy;
    az = -nx * sy + nz * cy;
    manual = true;
  } else if (mouse.has && !isTouch) {
    const pt = mouseGround();
    if (pt) { ax = pt.x - P.x; az = pt.z - P.z; manual = true; }
  } else if (P.moving && !MT.autoTarget) {
    ax = P.vx;
    az = P.vz;
  }
  const l = Math.hypot(ax, az) || 1;
  ax /= l;
  az /= l;
  // 조준 보조 / 자동 사격
  MT.autoTarget = null;
  const w = curW() && WMAP[curW().id];
  const range = w ? (w.melee ? w.melee + 2 : Math.min(w.range, 30) + 2) : 20;
  if (S.set.assist || (S.set.autofire && !manual)) {
    let best = null, bs = 1e9;
    for (const z of ZS) {
      if (z.dead || z.spawnT > 0) continue;
      const dx = z.x - P.x, dz = z.z - P.z, d = Math.hypot(dx, dz);
      if (d > range) continue;
      const dot = (dx * ax + dz * az) / (d || 1);
      // 손으로 조준 중이면 가까운 방향(약 25도)만 도와줘요
      if (manual && dot < .9) continue;
      const sc = manual ? (1 - dot) * 40 + d * .2 : d - (z.boss ? 6 : 0);
      if (sc < bs) { bs = sc; best = z; }
    }
    if (best) {
      const dx = best.x - P.x, dz = best.z - P.z, d = Math.hypot(dx, dz) || 1;
      if (manual) { ax = lerp(ax, dx / d, .6); az = lerp(az, dz / d, .6); }
      else { ax = dx / d; az = dz / d; }
      MT.autoTarget = best;
    }
  }
  const l2 = Math.hypot(ax, az) || 1;
  const ta = Math.atan2(ax / l2, az / l2);
  P.aim += angDiff(P.aim, ta) * Math.min(1, dt * (manual ? 30 : 16));
  P.ax = Math.sin(P.aim);
  P.az = Math.cos(P.aim);
  P.manualAim = manual;
}
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.3);
const _mv = new THREE.Vector2(), _hit = new THREE.Vector3();
function mouseGround() {
  _mv.set(mouse.x / innerWidth * 2 - 1, -(mouse.y / innerHeight) * 2 + 1);
  raycaster.setFromCamera(_mv, camera);
  return raycaster.ray.intersectPlane(groundPlane, _hit) ? _hit : null;
}
function dash() {
  if (!MT.on || P.down || P.dashCd > 0 || anyPanel()) return;
  let dx = P.vx, dz = P.vz;
  if (Math.hypot(dx, dz) < .5) { dx = P.ax; dz = P.az; }
  const l = Math.hypot(dx, dz) || 1;
  P.dvx = dx / l * 26;
  P.dvz = dz / l * 26;
  P.dashT = .22;
  P.dashCd = 2.2;
  slide(300, 900, .15, 'sine', .05);
}

/* ---------- 카메라 ---------- */
function updateCamera(dt) {
  if (fpOn()) {
    if (cam.rotV) cam.yaw += cam.rotV * dt * 2.2;
    const ey = P.down ? .5 : 1.8, bob = P.moving ? Math.sin(P.step * 2) * .05 : 0;
    camera.position.set(P.x, ey + bob, P.z);
    if (cam.shake > 0 && S.set.shake) camera.position.add(new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(cam.shake * .5));
    cam.shake = Math.max(0, cam.shake - dt * 2.5);
    const cp = Math.cos(fpPitch);
    camera.lookAt(P.x - Math.sin(cam.yaw) * cp, camera.position.y + Math.sin(fpPitch), P.z - Math.cos(cam.yaw) * cp);
    cam.lx = P.x; cam.lz = P.z;
    return;
  }
  const tz = MT.on ? cam.zoom : 1;
  // 버튼/키를 누르고 있으면 계속 돌아요
  if (cam.rotV) cam.yaw += cam.rotV * dt * 2.2;
  cam.pitch = lerp(cam.pitch, cam.tPitch, Math.min(1, dt * 10));
  cam.dist = lerp(cam.dist, cam.tDist, Math.min(1, dt * 10));
  const hz = Math.cos(cam.pitch) * cam.dist * tz;
  const ox = Math.sin(cam.yaw) * hz, oz = Math.cos(cam.yaw) * hz;
  // 조준하는 쪽을 조금 더 보여줘요
  const lead = MT.on ? 3 : 0;
  const tx = P.x + P.ax * lead, tz2 = P.z + P.az * lead;
  if (!updateBossCine(dt)) {
    cam.lx = lerp(cam.lx, tx, Math.min(1, dt * 6));
    cam.lz = lerp(cam.lz, tz2, Math.min(1, dt * 6));
  }
  cam.x = cam.lx + ox;
  cam.y = 1 + Math.sin(cam.pitch) * cam.dist * tz;
  cam.z = cam.lz + oz;
  camera.position.set(cam.x, cam.y, cam.z);
  if (cam.shake > 0 && S.set.shake) {
    camera.position.x += rnd(-1, 1) * cam.shake;
    camera.position.y += rnd(-1, 1) * cam.shake;
    camera.position.z += rnd(-1, 1) * cam.shake;
  }
  cam.shake = Math.max(0, cam.shake - dt * 2.5);
  camera.lookAt(cam.lx, 1, cam.lz);
}
function shake(v) { cam.shake = Math.min(1.2, Math.max(cam.shake, v)); }

/* =====================================================================
   10. 좀비 모양
   ===================================================================== */
const ZS = [];
const ghostMats = {};
function ghostMat(c) {
  if (!ghostMats[c]) ghostMats[c] = new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: .45, emissive: c, emissiveIntensity: .3, depthWrite: false });
  return ghostMats[c];
}
const FLASH = new THREE.MeshBasicMaterial({ color: 0xffffff });
const FROZEN = new THREE.MeshLambertMaterial({ color: 0x7dd3fc, emissive: 0x0ea5e9, emissiveIntensity: .4 });
const BURNM = new THREE.MeshLambertMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: .6 });
function buildZombieMesh(def) {
  const g = new THREE.Group();
  const u = { parts: [], legs: [], arms: [], wings: [], spiderLegs: [] };
  const M = c => def.ghost ? ghostMat(c) : mat(c);
  const add = (geo, c, sx, sy, sz, x, y, z, par) => {
    const m = mesh(geo, M(c), sx, sy, sz, x, y, z, par || g);
    m.userData.base = m.material;
    u.parts.push(m);
    return m;
  };
  if (def.nest) buildNestMesh(u, g, add);
  else if (def.spider) {
    add(SPH, def.col, 2.4, 1.4, 3, 0, 1.4, .4);
    add(SPH, def.col, 1.4, 1.1, 1.4, 0, 1.3, -1.4);
    add(SPH, def.shirt, 1.6, .8, 2, 0, 2, .6);
    for (let i = 0; i < 6; i++) { const e = mesh(SPH_LO, basic(0xef4444), .22, .22, .22, (i % 3 - 1) * .3, 1.5 + Math.floor(i / 3) * .2, -2.05, g); e.userData.eye = 1; }
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1, k = i % 4;
      const leg = new THREE.Group();
      leg.position.set(side * .8, 1.4, -.6 + k * .55);
      const a = add(BOX, def.col, 1.8, .2, .2, side * .9, .3, 0, leg);
      a.rotation.z = side * .5;
      const b = add(BOX, def.col, .2, 1.8, .2, side * 1.7, -.4, 0, leg);
      b.rotation.z = side * -.2;
      g.add(leg);
      leg.userData.side = side;
      leg.userData.k = k;
      u.spiderLegs.push(leg);
    }
  } else if (def.dragon) {
    add(BOX, def.col, 2.4, 2, 4.6, 0, 3, 0);
    add(BOX, def.shirt, 2, .6, 4, 0, 2.1, 0);
    const neck = add(BOX, def.col, 1, 1, 2.4, 0, 3.8, -2.8);
    neck.rotation.x = -.5;
    const head = add(BOX, def.col, 1.6, 1.2, 2.2, 0, 4.6, -4.2);
    u.head = head;
    add(BOX, '#fde68a', 1.2, .3, 1.2, 0, 4.1, -4.7);
    for (const s of [-1, 1]) {
      mesh(SPH_LO, basic(0xfacc15), .35, .35, .35, s * .5, 4.9, -5.1, g).userData.eye = 1;
      add(CON, '#e5e7eb', .3, .7, .3, s * .45, 5.5, -3.8);
      const wing = new THREE.Group();
      wing.position.set(s * 1.2, 3.6, -.4);
      const wm = add(BOX, def.shirt, 5, .15, 3, s * 2.5, 0, 0, wing);
      wm.userData.base = wm.material;
      g.add(wing);
      wing.userData.side = s;
      u.wings.push(wing);
    }
    const tail = add(BOX, def.col, .8, .8, 4, 0, 2.6, 4);
    tail.rotation.x = .3;
    for (let i = 0; i < 4; i++) add(CON, '#7f1d1d', .5, .8, .5, 0, 4.1, -1.6 + i * 1.2);
    for (const [x, z] of [[-1, -1.4], [1, -1.4], [-1, 1.4], [1, 1.4]]) { const l = add(BOX, def.col, .6, 2, .6, x, 2, z); l.geometry = LIMB; l.position.y = 2.2; l.scale.y = 2; u.legs.push(l); }
  } else {
    const fat = def.fat ? 1.5 : 1;
    const legL = add(BOX, def.pants || '#1e3a8a', .34, .8, .36, -.19, .8, 0);
    const legR = add(BOX, def.pants || '#1e3a8a', .34, .8, .36, .19, .8, 0);
    legL.geometry = LIMB;
    legR.geometry = LIMB;
    u.legs.push(legL, legR);
    const torso = add(BOX, def.shirt, .8 * fat, .82, .44 * fat, 0, 1.22, 0);
    u.torso = torso;
    // 찢어진 옷 조각
    add(BOX, def.col, .2, .2, .02, .15, 1.1, -.23 * fat);
    const armL = add(BOX, def.col, .24, .78, .26, -.4 - .12 * fat, 1.6, 0);
    const armR = add(BOX, def.col, .24, .78, .26, .4 + .12 * fat, 1.6, 0);
    armL.geometry = LIMB;
    armR.geometry = LIMB;
    armL.rotation.x = armR.rotation.x = Math.PI / 2;   // 좀비는 팔을 앞으로!
    u.arms.push(armL, armR);
    const head = add(BOX, def.col, .52, .52, .52, 0, 1.9, 0);
    u.head = head;
    const ec = def.ghost ? 0x6366f1 : def.ice ? 0x38bdf8 : def.fire ? 0xfde047 : def.toxic || def.cloud ? 0xd946ef : 0xef4444;
    for (const s of [-1, 1]) mesh(BOX, basic(ec), .1, .08, .02, s * .12, 1.96, -.27, g).userData.eye = 1;
    mesh(BOX, mat('#3f0d0d'), .22, .06, .02, 0, 1.8, -.27, g);
    if (def.helmet) { add(BOX, '#52525b', .6, .28, .6, 0, 2.18, 0); add(BOX, '#a1a1aa', .5, .2, .04, 0, 1.95, -.3); }
    if (def.hood) { add(BOX, def.shirt, .62, .62, .62, 0, 1.95, .04); add(CON, def.shirt, .5, .5, .5, 0, 2.35, .1); }
    if (def.crown) { add(CYL, '#facc15', .6, .25, .6, 0, 2.28, 0); for (let i = 0; i < 5; i++) add(CON, '#facc15', .12, .25, .12, Math.cos(i * 1.26) * .26, 2.48, Math.sin(i * 1.26) * .26); }
    if (def.boom) { const b = add(SPH, '#bef264', .7, .6, .5, 0, 1.25, -.3); b.material = glowMat('#a3e635', .5); u.belly = b; }
    if (def.scream) add(BOX, '#000', .22, .2, .03, 0, 1.78, -.27);
    if (def.potion) { add(BOX, '#e5e7eb', .82, .9, .46, 0, 1.18, 0); const p = add(CYL, '#22c55e', .14, .3, .14, .55, 1.0, -.3); p.material = glowMat('#22c55e', .8); add(BOX, '#94a3b8', .5, .12, .04, 0, 1.98, -.29); }
    if (def.fire) { const f = mesh(CON, basic(0xfb923c, .8), .5, .7, .5, 0, 2.45, 0, g); u.flame = f; }
    if (def.ice) for (let i = 0; i < 3; i++) add(CON, '#e0f2fe', .14, .35, .14, (i - 1) * .18, 2.25, 0);
    if (def.cloud) { const c = mesh(SPH_LO, basic(0xa855f7, .25), 1.6, 1.2, 1.6, 0, 1.4, 0, g); u.cloud = c; }
    if (def.crawl) {
      torso.rotation.x = Math.PI / 2 - .2;
      torso.position.set(0, .45, .2);
      head.position.set(0, .5, -.45);
      u.legs.forEach(l => { l.rotation.x = Math.PI / 2 - .3; l.position.set(l.position.x, .4, .55); });
      armL.position.set(-.35, .55, -.25);
      armR.position.set(.35, .55, -.25);
      g.children.forEach(c => { if (c.userData.eye) c.position.set(c.position.x, .55, -.72); });
    }
  }
  const s = def.big || (def.spider || def.dragon ? 1 : 1);
  g.scale.setScalar(s);
  if (def.lean) g.children.forEach(c => { c.rotation.x += 0; });
  u.s = s;
  // 체력 바
  const hb = new THREE.Group();
  const bg = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x111111, depthTest: false }));
  bg.scale.set(1.2, .16, 1);
  bg.center.set(.5, .5);
  const fg = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x22c55e, depthTest: false }));
  fg.scale.set(1.12, .1, 1);
  fg.center.set(.5, .5);
  bg.renderOrder = 11;
  fg.renderOrder = 12;
  hb.add(bg, fg);
  hb.visible = false;
  hb.position.y = (def.h || 2) / s + .5;
  g.add(hb);
  u.hb = hb;
  u.hbFg = fg;
  g.userData = u;
  return g;
}

/* =====================================================================
   11. 좀비 만들기 · 움직이기
   ===================================================================== */
function zHpMul(w) {
  return (1 + (w - 1) * .11 + Math.max(0, w - 15) * .05 + Math.max(0, w - 30) * .08) * DIFFS[S.diff].hp * mutVal('zhp', 1);
}
function spawnZombie(type, opt) {
  opt = opt || {};
  const def = opt.boss ? opt.boss : ZOMBIES[type];
  let sp = opt.at;
  if (!sp) {
    // 플레이어와 너무 가까운 출입구는 피해요
    const cands = SPAWNS.filter(s => d2(s.x, s.z, P.x, P.z) > 12);
    sp = pick(cands.length ? cands : SPAWNS);
  }
  const w = MT.wave;
  const hpMul = opt.boss ? (1 + ((isRush() ? w : w / 5) - 1) * .35) * DIFFS[S.diff].hp : zHpMul(w);
  const z = {
    def, type: def.id, boss: !!opt.boss,
    x: sp.x + rnd(-1.2, 1.2), z: sp.z + rnd(-1.2, 1.2), y: 0,
    hp: def.hp * hpMul, maxHp: def.hp * hpMul,
    spd: def.spd * (1 + Math.min(.35, w * .012)) * rnd(.9, 1.1),
    r: def.r || .6, h: def.h || 2,
    dmg: (def.dmg || 10) * DIFFS[S.diff].dmg * (1 + Math.min(1, w * .02)),
    atkT: rnd(.3, .8), spT: rnd(1, 3), abT: rnd(2, 5),
    slowT: 0, burnT: 0, burnD: 0, frozen: 0, flash: 0, stun: 0, kvx: 0, kvz: 0,
    spawnT: opt.noRise ? 0 : .9, dead: false, deathT: 0, t: rnd(0, 9), buffT: 0, leapT: 0, face: 0,
    minion: !!opt.minion
  };
  if (MT.op) opEase(z);
  if (opt.elite) { z.elite = true; z.hp *= 2.5; z.maxHp *= 2.5; z.dmg *= 1.4; }
  z.mesh = buildZombieMesh(def);
  if (z.elite) {
    const aura = mesh(RING, basic(0xfacc15, .6), 1.3, 1.3, 1, 0, .08, 0, z.mesh);
    aura.rotation.x = -Math.PI / 2;
    z.mesh.userData.aura = aura;
  }
  decorZombie(z);
  decorMutant(z);
  decorOddball(z);
  decorElite(z);
  z.mesh.position.set(z.x, -2, z.z);
  scene.add(z.mesh);
  ZS.push(z);
  if (!opt.boss && !opt.minion) { applyEventOnSpawn(z); z.spd *= mutVal('zspd', 1); }
  if (opt.boss) { MT.bossZ = z; z.mesh.userData.hb.visible = false; }
  if (!opt.noRise) { const gc = curMap().id === 'grave' ? '#57534e' : '#44403c'; for (let i = 0; i < 4; i++) puff(z.x, .2, z.z, gc, 1.2, .6); }
  return z;
}
function removeZombie(z) {
  scene.remove(z.mesh);
  z.mesh.traverse(c => { if (c.isSprite) { if (c.material.map) c.material.map.dispose(); c.material.dispose(); } });
  const i = ZS.indexOf(z);
  if (i >= 0) ZS.splice(i, 1);
}
// 좀비가 노리는 대상: 플레이어 · 용병 · 포탑 · 바리케이드
function zTarget(z) {
  let best = P.down ? null : { x: P.x, z: P.z, kind: 'p' }, bd = best ? d2(z.x, z.z, P.x, P.z) : 1e9;
  for (const m of MERCS) { if (m.dead) continue; const d = d2(z.x, z.z, m.x, m.z) + 3; if (d < bd) { bd = d; best = { x: m.x, z: m.z, kind: 'm', o: m }; } }
  for (const t of TURRETS) { const d = d2(z.x, z.z, t.x, t.z) + 5; if (d < bd && d < 12) { bd = d; best = { x: t.x, z: t.z, kind: 't', o: t }; } }
  return decoyTarget(z) || opTarget(z) || fleeTarget(z) || best;
}
function updateZombies(dt) {
  const scream = [];
  for (let i = ZS.length - 1; i >= 0; i--) {
    const z = ZS[i];
    z.t += dt;
    const m = z.mesh, u = m.userData;
    if (z.dead) {
      z.deathT += dt;
      m.rotation.x = lerp(m.rotation.x, -Math.PI / 2, Math.min(1, dt * 8));
      m.position.y -= dt * (z.deathT > .5 ? 2 : 0);
      if (z.deathT > 1.1) removeZombie(z);
      continue;
    }
    if (z.spawnT > 0) {
      z.spawnT -= dt;
      m.position.set(z.x, -2 * Math.max(0, z.spawnT) / .9 + (z.def.dragon ? 0 : 0), z.z);
      continue;
    }
    // 상태 이상
    let spMul = 1;
    if (z.slowT > 0) { z.slowT -= dt; spMul *= .45; }
    if (z.frozen > 0) {
      z.frozen -= dt;
      spMul = 0;
      if (z.frozen <= 0 && z.flash <= 0) u.parts.forEach(p => { p.material = p.userData.base; });
    }
    if (z.buffT > 0) { z.buffT -= dt; spMul *= 1.5; }
    if (TIME_SLOW > 0) spMul *= .35;
    if (z.burnT > 0) {
      z.burnT -= dt;
      z.burnAcc = (z.burnAcc || 0) + dt;
      if (z.burnAcc > .33) { z.burnAcc = 0; hitZombie(z, z.burnD, { burnTick: 1, noFlash: 1 }); if (z.dead) continue; }
      if (Math.random() < .3) spark(z.x, z.h * .7, z.z, 0xf97316, 1);
    }
    if (z.stun > 0) { z.stun -= dt; spMul = 0; }
    if (z.flash > 0) {
      z.flash -= dt;
      if (z.flash <= 0) u.parts.forEach(p => { p.material = z.frozen > 0 ? FROZEN : p.userData.base; });
    }
    // 넉백
    if (Math.abs(z.kvx) + Math.abs(z.kvz) > .05) {
      z.x += z.kvx * dt;
      z.z += z.kvz * dt;
      z.kvx *= Math.pow(.02, dt);
      z.kvz *= Math.pow(.02, dt);
    }
    const tg = zTarget(z);
    let dx = 0, dz = 0, dist = 99;
    if (tg) { dx = tg.x - z.x; dz = tg.z - z.z; dist = Math.hypot(dx, dz) || .01; }
    const reach = z.r + (tg && tg.kind === 'p' ? .7 : 1);
    let move = tg && dist > reach * .9;
    // 특수 행동
    z.abT -= dt;
    const D2 = z.def;
    if (D2.ranged && tg && dist < D2.ranged && dist > 4) {
      move = dist > D2.ranged * .8;
      if (z.abT <= 0) { z.abT = 2.4; enemyShot(z, tg, 'spit'); }
    }
    if (D2.leap && tg && z.leapT <= 0 && dist > 4.5 && dist < 11 && z.abT <= 0) {
      z.leapT = .7; z.abT = 4;
      z.lvx = dx / dist * dist / .7; z.lvz = dz / dist * dist / .7;
      slide(300, 120, .3, 'square', .03);
    }
    if (z.leapT > 0) {
      z.leapT -= dt;
      z.x += z.lvx * dt;
      z.z += z.lvz * dt;
      z.y = Math.sin(Math.max(0, z.leapT) / .7 * Math.PI) * 3;
      move = false;
    } else z.y = D2.dragon ? 2.5 + Math.sin(z.t * 2) * .5 : D2.floaty ? .9 + Math.sin(z.t * 3) * .25 : 0;
    if (D2.scream && z.abT <= 0 && dist < 18) { z.abT = 7; scream.push(z); }
    if (D2.summon && z.abT <= 0 && ZS.length < MT.maxAlive + 8) {
      z.abT = z.boss ? 9 : 8;
      const n = z.boss ? 4 : 2;
      for (let k = 0; k < n; k++) {
        const a = rnd(0, 6.28);
        spawnZombie(z.boss && MT.wave > 20 ? pick(['walker', 'runner', 'armored']) : 'walker', { at: { x: z.x + Math.cos(a) * 2.5, z: z.z + Math.sin(a) * 2.5 }, minion: 1 });
      }
      for (let k = 0; k < 8; k++) spark(z.x, 2, z.z, 0xa855f7, 2);
      sfx(160, .4, 'sawtooth', .04);
    }
    if (z.boss) bossAbility(z, tg, dist, dt);
    specialZombie(z, dist);
    oddAct(z, dist, dt);
    if (z.spawnT > 0) continue;
    const held = mutantAct(z, dist, dt);
    if (z.dead) continue;
    if (held) { move = false; z.atkT = Math.max(z.atkT, .4); }
    if (D2.cloud && u.cloud) u.cloud.scale.setScalar(1.6 + Math.sin(z.t * 3) * .2);
    if (u.flame) u.flame.scale.y = .7 + Math.sin(z.t * 18) * .15;
    if (u.belly) u.belly.scale.setScalar(.7 + Math.sin(z.t * 6) * .05 + (dist < 4 ? .2 : 0));
    // 이동
    if (move && tg) {
      const sp = z.spd * spMul;
      // 무리 지어 모이지 않게 조금 밀어내요
      let sx = 0, sz = 0;
      for (const o of ZS) {
        if (o === z || o.dead || o.spawnT > 0) continue;
        const ox = z.x - o.x, oz = z.z - o.z, od = Math.abs(ox) + Math.abs(oz);
        const mr = z.r + o.r;
        if (od < mr * 1.6) { const dd = Math.hypot(ox, oz) || .01; if (dd < mr) { sx += ox / dd * (mr - dd); sz += oz / dd * (mr - dd); } }
      }
      // 막혀서 못 가면 옆으로 돌아가요
      z.chkT = (z.chkT || 0) - dt;
      if (z.chkT <= 0) {
        z.chkT = .6;
        if (z.lx !== undefined && d2(z.x, z.z, z.lx, z.lz) < sp * .6 * .35) { z.detT = 1.5; z.detS = Math.random() < .5 ? -1 : 1; }
        z.lx = z.x;
        z.lz = z.z;
      }
      let mvx = dx / dist, mvz = dz / dist;
      if (z.detT > 0) {
        z.detT -= dt;
        const px = -mvz * z.detS, pz = mvx * z.detS;
        mvx = mvx * .25 + px;
        mvz = mvz * .25 + pz;
        const ml = Math.hypot(mvx, mvz) || 1;
        mvx /= ml;
        mvz /= ml;
      }
      z.x += (mvx * sp) * dt + sx * Math.min(1, dt * 8);
      z.z += (mvz * sp) * dt + sz * Math.min(1, dt * 8);
      z.face = Math.atan2(dx, dz);
    } else if (tg) z.face = Math.atan2(dx, dz);
    if (!D2.dragon && !D2.ghost) {
      const o = { x: z.x, z: z.z };
      pushOut(o, z.r * .8);
      z.x = o.x;
      z.z = o.z;
      // 바리케이드
      for (const b of BARRS) {
        const bx = z.x - b.x, bz = z.z - b.z, bd = Math.hypot(bx, bz), mr = z.r + 1.1;
        if (bd < mr && bd > .01) {
          z.x = b.x + bx / bd * mr;
          z.z = b.z + bz / bd * mr;
          z.atkT -= dt;
          if (z.atkT <= 0 && spMul > 0) { z.atkT = 1; damageBarricade(b, z.dmg); }
        }
      }
    } else {
      z.x = clamp(z.x, -ARENA + 1, ARENA - 1);
      z.z = clamp(z.z, -ARENA + 1, ARENA - 1);
    }
    // 공격
    if (tg && dist <= reach && spMul > 0 && z.leapT <= 0) {
      z.atkT -= dt;
      if (z.atkT <= 0) {
        z.atkT = z.boss ? 1.3 : 1;
        if (D2.boom) { if (tg.kind === 'o') opDamage(z.dmg * 1.5); zombieExplode(z); continue; }
        u.lunge = .25;
        if (tg.kind === 'p') {
          hurtPlayer(z.dmg, D2.id, z);
          oddHit(z);
          if (D2.chill) P.slow = 1.6;
          if (D2.ignite) P.burn = 3;
          if (D2.knock || z.boss) { const k = z.boss ? 14 : 9; P.dvx = dx / dist * k; P.dvz = dz / dist * k; P.dashT = .15; }
        } else if (tg.kind === 'd') tg.o.hp -= z.dmg;
        else if (tg.kind === 'o') opDamage(z.dmg);
        else if (tg.kind === 'm') hurtMerc(tg.o, z.dmg);
        else if (tg.kind === 't') damageTurret(tg.o, z.dmg);
      }
    }
    // 독 구름 (가까이 있으면 독)
    if (D2.cloud && d2(z.x, z.z, P.x, P.z) < 2.2 && !P.down) P.poison = Math.max(P.poison, 1);
    // 그리기
    m.position.set(z.x, z.y, z.z);
    m.rotation.y = z.face + Math.PI;
    const walk = move ? z.t * z.spd * 2.4 * spMul : 0;
    const sw = Math.sin(walk) * .6;
    if (u.legs.length === 2 && !D2.crawl) { u.legs[0].rotation.x = sw; u.legs[1].rotation.x = -sw; }
    if (u.legs.length === 4) u.legs.forEach((l, k) => { l.rotation.x = Math.sin(walk + k * 1.6) * .5; });
    u.lunge = Math.max(0, (u.lunge || 0) - dt);
    u.arms.forEach((a, k) => { a.rotation.x = Math.PI / 2 + Math.sin(z.t * 4 + k) * .12 - (u.lunge > 0 ? .6 : 0); });
    u.spiderLegs.forEach(l => { l.rotation.x = Math.sin(walk * 1.5 + l.userData.k * 1.3 + (l.userData.side > 0 ? 1.5 : 0)) * .35; });
    u.wings.forEach(w => { w.rotation.z = w.userData.side * Math.sin(z.t * 4) * .5; });
    if (u.head && !D2.dragon) u.head.rotation.z = Math.sin(z.t * 1.7) * .15;
    if (u.aura) u.aura.rotation.z += dt * 2;
    if (z.def.lean && move) m.rotation.x = -.25;
    // 체력 바
    if (!z.boss && z.hp < z.maxHp) {
      u.hb.visible = true;
      const f = clamp(z.hp / z.maxHp, 0, 1);
      u.hbFg.scale.x = 1.12 * f;
      u.hbFg.material.color.setHex(f > .5 ? 0x22c55e : f > .25 ? 0xeab308 : 0xef4444);
    }
  }
  // 비명 좀비: 주변 좀비를 빠르게
  for (const s of scream) {
    floatAt('😱 끼아아!', s.x, 3, s.z, '#fca5a5', 16);
    slide(1200, 600, .5, 'sawtooth', .04);
    for (const o of ZS) if (!o.dead && d2(o.x, o.z, s.x, s.z) < 10) o.buffT = 4;
  }
}

/* =====================================================================
   12. 좀비 피해 · 처치
   ===================================================================== */
function dmgMul() {
  let m = 1 + upLv('dmg') * .06;
  m *= mutVal('dmg', 1);
  m *= 1 + cardSum('dmg');
  if (S.cls === 'soldier') m *= 1.1;
  if (MT.perks.tap) m *= 1.1;
  return m;
}
function critChance() {
  let c = .05 + upLv('crit') * .03;
  if (S.cls === 'sniper') c += .2;
  c += cardSum('crit') + (curW() ? partStat(curW().id, 'crit') : 0);
  return c;
}
// o: { crit, melee, splash, src, burnTick, noFlash, gren, x, z }
function hitZombie(z, dmg, o) {
  if (z.dead || z.spawnT > 0) return 0;
  o = o || {};
  if (z.def.ghost && !o.splash && !o.burnTick && Math.random() < z.def.ghost * .5) {
    floatAt('빗나감', z.x, z.h + .5, z.z, '#c7d2fe', 13);
    return 0;
  }
  let d = dmg;
  if (z.def.armor && !o.splash && !o.pierce && !o.burnTick) d *= 1 - z.def.armor;
  d = modHit(z, d, o) * wardGuard(z);
  d = plusHit(z, d, o);
  if (MT.instaT > 0 && !z.boss && !z.def.nest) d = z.hp + 1;
  z.hp -= d;
  MT.dmgDealt += d;
  if (MT.perks.vamp && !o.burnTick) MT.hp = Math.min(MT.maxHp, MT.hp + d * .03);
  if (!o.noFlash) {
    z.flash = .07;
    z.mesh.userData.parts.forEach(p => { p.material = FLASH; });
  }
  if (S.set.dmgNum && (!o.burnTick || Math.random() < .3)) {
    const col = o.crit ? '#facc15' : o.burnTick ? '#fb923c' : '#fff';
    floatAt((o.crit ? '💥' : '') + fmtInt(d), z.x, z.h * (z.mesh.userData.s || 1) * .9 + z.y, z.z, col, o.crit ? 19 : 14);
  }
  if (!o.burnTick) { hitMark(false); }
  if (!o.burnTick) goo(z.x, z.h * .6 + z.y, z.z, Math.min(6, 1 + Math.floor(d / 40)));
  if (z.boss) updateBossBar();
  tryExecute(z, o);
  if (o.crit) objEvent('crit');
  if (z.hp <= 0) killZombie(z, o);
  else plusAfterHit(z, o);
  return d;
}
function killZombie(z, o) {
  if (z.dead) return;
  z.dead = true;
  z.mesh.userData.hb.visible = false;
  if (z.dummy) { goo(z.x, 1, z.z, 10); MT.kills++; return; }
  o = o || {};
  dexAdd(z);
  MT.kills++;
  S.kills++;
  MT.alive = Math.max(0, MT.alive - (z.minion ? 0 : 1));
  if (!z.minion) MT.killedThisWave++;
  // 연속 처치
  MT.combo++;
  MT.comboT = 2.5;
  checkStreak();
  if (MT.combo === 10 || MT.combo === 25 || MT.combo === 50 || MT.combo === 100) {
    banner(MT.combo + ' 연속 처치!', '#facc15', 1400);
    giveCoins(MT.combo * 10, z.x, z.z);
  }
  const wid = o.src;
  if (wid) S.mastery[wid] = (S.mastery[wid] | 0) + 1;
  if (o.melee) missionTick('melee', 1);
  if (o.gren) missionTick('gren', 1);
  missionTick('kills', 1);
  // 동전
  let c = z.def.coin || 15;
  if (z.elite) c *= 3;
  if (z.minion) c = Math.ceil(c * .3);
  if (o.melee) c = Math.ceil(c * 1.5);
  giveCoins(c, z.x, z.z, true);
  goo(z.x, 1, z.z, 10);
  slide(220, 60, .25, 'sawtooth', .03);
  // 특수 죽음
  if (z.def.boom) { zombieExplode(z, true); }
  if (z.def.cloud) addPool(z.x, z.z, 2.8, 5, 'toxic');
  if (z.boss) bossDown(z);
  onKillExtra(z, o);
  scrapFromKill(z);
  cardOnKill(z, o);
  specialDeath(z);
  warKill(z);
  vKill(z, o);
  plusKill(z, o);
  // 파워업
  let pc = .035 * (MT.perks.lucky ? 2 : 1);
  if (z.elite) pc = .5;
  if (!z.minion && Math.random() < pc) dropPower(z.x, z.z);
  // 보석 (아주 가끔)
  if (!z.minion && Math.random() < .004 + (z.elite ? .2 : 0) + (ev2Id() === 'armored' ? .02 : 0)) dropGem(z.x, z.z);
  missionTick('coins', 0);
}
function giveCoins(n, x, z, drop) {
  let m = 1 + upLv('coin') * .08;
  if (MT.doubleT > 0) m *= 2;
  if (S.rbp.x2coin) m *= 2;
  m *= curMap().mul * eventCoinMul() * mutVal('coin', 1);
  m *= (1 + cardSum('coin') + cardSum('greed')) * (1 + facLv('canteen') * .04);
  if (PET && PET.def.coin) m *= 1 + PET.def.coin;
  const v = Math.ceil(n * m);
  if (drop) {
    // 땅에 떨어진 동전 (가까이 가면 빨려와요)
    const c = mesh(CYL, glowMat('#facc15', .4), .5, .12, .5, x + rnd(-.5, .5), .6, z + rnd(-.5, .5));
    c.rotation.x = Math.PI / 2;
    DROPS.push({ kind: 'coin', v, mesh: c, t: 0, x: c.position.x, z: c.position.z, vy: 4 });
  } else addCoins(v);
}
function addCoins(v) {
  MT.coins += v;
  MT.coinsEarned += v;
  S.coinsTotal += v;
  missionTick('coins', v);
}
function zombieExplode(z, onDeath) {
  if (!onDeath) {
    z.hp = 0;
    killZombie(z, {});
  }
  if (z.exploded) return;
  z.exploded = true;
  boom(z.x, z.z, z.def.boom || 4, 0xa3e635);
  if (d2(z.x, z.z, P.x, P.z) < (z.def.boom || 4)) hurtPlayer(z.dmg * (onDeath ? .6 : 1), 'boomer');
  // 주변 좀비도 피해!
  for (const o of ZS) if (o !== z && !o.dead && d2(o.x, o.z, z.x, z.z) < (z.def.boom || 4)) hitZombie(o, 60, { splash: 1 });
  for (const m of MERCS) if (!m.dead && d2(m.x, m.z, z.x, z.z) < 4) hurtMerc(m, z.dmg);
}

/* ---------- 떨어진 물건 ---------- */
const DROPS = [];
function dropPower(x, z) {
  const p = wpick(POWERUPS, q => q.w);
  const g = new THREE.Group();
  mesh(BOX, glowMat('#' + p.col.toString(16).padStart(6, '0'), .8), .9, .9, .9, 0, 0, 0, g);
  const l = label(p.em, '#fff', 1.2);
  l.position.y = 1.1;
  g.add(l);
  const ring = mesh(RING, basic(p.col, .6), 1.2, 1.2, 1, 0, -.9, 0, g);
  ring.rotation.x = -Math.PI / 2;
  g.position.set(x, 1, z);
  scene.add(g);
  DROPS.push({ kind: 'power', p, mesh: g, t: 0, x, z, life: 20 });
  sfx(880, .2, 'triangle', .05);
}
function dropGem(x, z) {
  const g = mesh(SPH_LO, glowMat('#22d3ee', .8), .6, .9, .6, x, 1, z);
  DROPS.push({ kind: 'gem', mesh: g, t: 0, x, z, life: 25 });
}
function updateDrops(dt) {
  const mag = 5 + upLv('coin') * .4;
  for (let i = DROPS.length - 1; i >= 0; i--) {
    const d = DROPS[i];
    d.t += dt;
    const m = d.mesh;
    if (d.kind === 'coin') {
      if (d.vy !== undefined) {
        d.vy -= 20 * dt;
        m.position.y = Math.max(.3, m.position.y + d.vy * dt);
        if (m.position.y <= .3) d.vy = undefined;
      }
      m.rotation.z += dt * 6;
      const dd = d2(d.x, d.z, P.x, P.z);
      if ((dd < mag || d.t > 8 || !MT.on) && !P.down) {
        d.x = lerp(d.x, P.x, Math.min(1, dt * 10));
        d.z = lerp(d.z, P.z, Math.min(1, dt * 10));
        m.position.x = d.x;
        m.position.z = d.z;
      }
      if (dd < 1 || d.t > 10) {
        addCoins(d.v);
        if (Math.random() < .5) coinSfx();
        scene.remove(m);
        DROPS.splice(i, 1);
      }
      continue;
    }
    m.position.y = 1 + Math.sin(d.t * 3) * .25;
    m.rotation.y += dt * 2;
    if (d.life - d.t < 5) m.visible = Math.floor(d.t * 8) % 2 === 0;
    if (d.t > d.life) { scene.remove(m); DROPS.splice(i, 1); continue; }
    if (d2(d.x, d.z, P.x, P.z) < 1.6 && !P.down) {
      scene.remove(m);
      DROPS.splice(i, 1);
      if (d.kind === 'gem') { MT.gemsFound++; floatAt('💎 +1', d.x, 2, d.z, '#67e8f9', 18); jingle(); }
      else usePower(d.p);
    }
  }
}
function usePower(p) {
  missionTick('power', 1);
  MT.powers++;
  bigJingle();
  banner(p.em + ' ' + p.n, '#fde047', 1600, p.d);
  if (p.id === 'nuke') {
    flashScreen('#fff');
    shake(1);
    for (const z of ZS.slice()) if (!z.dead && !z.boss && !z.def.nest) killZombie(z, {});
    addCoins(400);
  } else if (p.id === 'insta') MT.instaT = 20;
  else if (p.id === 'double') MT.doubleT = 20;
  else if (p.id === 'maxammo') { MT.weps.forEach(w => { const d = WMAP[w.id]; w.ammo = magOf(w); w.reserve = resOf(d, w); }); MT.grenades = Math.max(MT.grenades, 4); }
  else if (p.id === 'god') MT.godT = 10;
  else if (p.id === 'fireammo') MT.fireT = 20;
  else if (p.id === 'heal') MT.hp = Math.min(MT.maxHp, MT.hp + 50);
}

/* ---------- 적의 탄 · 웅덩이 ---------- */
const EPROJ = [];
function enemyShot(z, tg, kind) {
  const g = kind === 'web' ? mesh(SPH_LO, basic(0xf8fafc, .9), .6, .6, .6, z.x, 1.5, z.z) :
    kind === 'potion' ? mesh(CYL, glowMat('#22c55e', .9), .35, .6, .35, z.x, 3, z.z) :
    kind === 'fire' ? mesh(SPH_LO, basic(0xf97316), .7, .7, .7, z.x, z.y + 3, z.z) :
    mesh(SPH_LO, basic(0x84cc16), .45, .45, .45, z.x, 1.6, z.z);
  const tx = tg.x + rnd(-1, 1), tz = tg.z + rnd(-1, 1);
  const dist = d2(z.x, z.z, tx, tz) || 1;
  const sp = kind === 'potion' ? 12 : kind === 'fire' ? 16 : 14;
  const T = dist / sp;
  EPROJ.push({ kind, mesh: g, x: z.x, z: z.z, y: g.position.y, vx: (tx - z.x) / T, vz: (tz - z.z) / T, vy: kind === 'potion' ? 9.8 * T / 2 : 0, t: 0, T, dmg: z.dmg * (kind === 'spit' ? .7 : .8) });
  sfx(kind === 'web' ? 500 : 300, .15, 'triangle', .03);
}
function updateEProj(dt) {
  for (let i = EPROJ.length - 1; i >= 0; i--) {
    const p = EPROJ[i];
    p.t += dt;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    if (p.kind === 'potion') { p.vy -= 9.8 * dt; p.y += p.vy * dt; p.mesh.rotation.x += dt * 8; }
    p.mesh.position.set(p.x, p.y, p.z);
    let hit = false;
    if (p.kind !== 'potion' && d2(p.x, p.z, P.x, P.z) < .9 && !P.down) {
      hit = true;
      hurtPlayer(p.dmg, p.kind);
      if (p.kind === 'web') { P.slow = 2.5; toast('🕸️ 거미줄에 걸렸어요!'); }
      if (p.kind === 'fire') P.burn = 3;
      if (p.kind === 'spit') P.poison = Math.max(P.poison, 2);
    }
    if (p.kind === 'potion' && p.y <= .2) { hit = true; addPool(p.x, p.z, 3, 6, 'toxic'); }
    for (const m of MERCS) if (!hit && !m.dead && p.kind !== 'potion' && d2(p.x, p.z, m.x, m.z) < 1) { hit = true; hurtMerc(m, p.dmg); }
    if (!hit && (p.t > p.T + .6 || Math.abs(p.x) > ARENA || Math.abs(p.z) > ARENA)) hit = true;
    if (hit) {
      scene.remove(p.mesh);
      EPROJ.splice(i, 1);
      for (let k = 0; k < 4; k++) spark(p.x, 1, p.z, p.kind === 'web' ? 0xffffff : p.kind === 'fire' ? 0xf97316 : 0x84cc16, 2);
    }
  }
}
const POOLS = [];
function addPool(x, z, r, life, kind) {
  const col = kind === 'toxic' ? 0xa855f7 : 0xf97316;
  const m = mesh(CYL, basic(col, .45), r * 2, .05, r * 2, x, .05, z);
  POOLS.push({ x, z, r, life, t: 0, kind, mesh: m, tick: 0 });
}
function updatePools(dt) {
  for (let i = POOLS.length - 1; i >= 0; i--) {
    const p = POOLS[i];
    p.t += dt;
    p.mesh.scale.y = 1;
    p.mesh.material.opacity = .45 * Math.min(1, (p.life - p.t) / 1);
    if (p.t > p.life) { scene.remove(p.mesh); POOLS.splice(i, 1); continue; }
    if (Math.random() < .2) spark(p.x + rnd(-p.r, p.r) * .7, .3, p.z + rnd(-p.r, p.r) * .7, p.kind === 'fire' ? 0xfb923c : 0xc084fc, 1);
    if (p.kind === 'toxic' && d2(p.x, p.z, P.x, P.z) < p.r) P.poison = Math.max(P.poison, 1.2);
    if (p.kind === 'firezone' && d2(p.x, p.z, P.x, P.z) < p.r) P.burn = Math.max(P.burn, 1.5);
    if (p.kind === 'fire') {
      p.tick -= dt;
      if (p.tick <= 0) { p.tick = .4; for (const z of ZS) if (!z.dead && d2(z.x, z.z, p.x, p.z) < p.r) { z.burnT = 2; z.burnD = 12 * dmgMul(); } }
    }
  }
}

/* =====================================================================
   13. 보스
   ===================================================================== */
function bossAbility(z, tg, dist, dt) {
  const D2 = z.def;
  z.bT = (z.bT || 0) - dt;
  // 체력이 반 이하면 화가 나서 빨라져요
  if (!z.rage && z.hp < z.maxHp * .5) {
    z.rage = true;
    z.spd *= 1.3;
    banner('😡 ' + D2.n + ' 분노!', '#ef4444', 1500);
    z.mesh.userData.parts.forEach(p => { if (p.userData.base && p.userData.base.color) p.userData.base = glowMat('#' + p.userData.base.color.getHexString(), .35); });
  }
  if (z.bT > 0 || !tg) return;
  if (D2.slam && dist < 8) {
    z.bT = z.rage ? 4 : 6;
    z.slamT = .6;
    floatAt('⚠️', z.x, 7, z.z, '#ef4444', 30);
    const ring = mesh(RING, basic(0xef4444, .6), 1, 1, 1, z.x, .1, z.z);
    ring.rotation.x = -Math.PI / 2;
    FX.push({ mesh: ring, t: 0, life: .6, upd: (f, t) => { f.mesh.scale.setScalar(t / .6 * 8); } });
    setTimeout(() => {
      if (z.dead) return;
      boom(z.x, z.z, 8, 0x78716c);
      shake(.9);
      const dd = d2(z.x, z.z, P.x, P.z);
      if (dd < 8) { hurtPlayer(z.dmg * 1.2, 'slam'); const k = 18 / (dd || 1); P.dvx = (P.x - z.x) * k; P.dvz = (P.z - z.z) * k; P.dashT = .2; }
      for (const m of MERCS) if (!m.dead && d2(m.x, m.z, z.x, z.z) < 8) hurtMerc(m, z.dmg);
      for (const b of BARRS.slice()) if (d2(b.x, b.z, z.x, z.z) < 8) damageBarricade(b, 200);
    }, 600);
    return;
  }
  if (D2.web && dist < 22) {
    z.bT = z.rage ? 1.6 : 2.6;
    enemyShot(z, tg, 'web');
    if (z.rage) setTimeout(() => { if (!z.dead) enemyShot(z, { x: P.x, z: P.z }, 'web'); }, 300);
    return;
  }
  if (D2.potion && dist < 24) {
    z.bT = z.rage ? 2 : 3.2;
    enemyShot(z, tg, 'potion');
    if (z.rage) enemyShot(z, { x: tg.x + rnd(-4, 4), z: tg.z + rnd(-4, 4) }, 'potion');
    return;
  }
  if (D2.breath && dist < 26) {
    z.bT = z.rage ? 2.6 : 4;
    banner('🔥 불을 뿜어요!', '#f97316', 900);
    let k = 0;
    const iv = setInterval(() => {
      if (z.dead || ++k > 6) return clearInterval(iv);
      enemyShot(z, { x: P.x + rnd(-2, 2), z: P.z + rnd(-2, 2) }, 'fire');
    }, 150);
    // 지나간 자리에 불길
    setTimeout(() => { if (!z.dead) addPool(P.x, P.z, 2.5, 5, 'firezone'); }, 700);
  }
}
function bossDown(z) {
  S.boss++;
  MT.bossKills++;
  missionTick('boss', 1);
  MT.bossZ = null;
  $('bossBar').style.display = 'none';
  bigJingle();
  banner('👑 ' + z.def.n + ' 처치!', '#fde047', 3000, '+' + z.def.coin + ' 동전 · 💎 보석');
  giveCoins(z.def.coin, z.x, z.z);
  MT.gemsFound += 5 + Math.floor(MT.wave / 5) * 2;
  for (let i = 0; i < 3; i++) dropPower(z.x + rnd(-3, 3), z.z + rnd(-3, 3));
  boom(z.x, z.z, 6, 0xfacc15);
  shake(1);
  if (!MT.op) award(MT.wave >= 20 ? 3 : 1);
}
function updateBossBar() {
  const z = MT.bossZ;
  const el = $('bossBar');
  if (!z || z.dead) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  $('bossName').textContent = z.def.em + ' ' + z.def.n + (z.rage ? ' 😡' : '');
  $('bossFill').style.width = clamp(z.hp / z.maxHp * 100, 0, 100) + '%';
}

/* =====================================================================
   14. 플레이어 피해 · 쓰러짐
   ===================================================================== */
function hurtPlayer(dmg, src, from) {
  if (!MT.on || P.down || MT.godT > 0 || MT.shieldT > 0 || P.dashT > 0 || MT.ended) return;
  if (window.SBXA && SBXA.god) return; // 관리자 무적
  let d = dmg;
  if (S.cls === 'tank') d *= .8;
  if (src === 'burn' && S.cls === 'pyro') return;
  d = modHurt(d, src);
  if (!d) return;
  objEvent('hurt');
  thornHit(from);
  if (P.down) return;
  // 방탄복이 먼저 막아요
  if (MT.armor > 0) {
    const ab = Math.min(MT.armor, d * .6);
    MT.armor -= ab;
    d -= ab;
  }
  MT.hp -= d;
  MT.dmgTaken += d;
  plusHurt(d, src, from);
  P.hurtT = .25;
  P.regenT = 0;
  if (d > 4) { shake(.25); sfx(140, .12, 'square', .05); redFlash(); }
  if (MT.hp <= 0 && !tryGuard()) playerDown();
}
function playerDown() {
  MT.hp = 0;
  P.down = true;
  P.downT = 0;
  S.deaths++;
  slide(400, 60, 1, 'sawtooth', .06);
  // 자가 부활 퍼크
  if (MT.perks.revive) {
    delete MT.perks.revive;
    setTimeout(() => revivePlayer('😇 자가 부활!'), 1500);
    return;
  }
  // 부활 토큰 (루비)
  if (S.revives > 0) {
    $('downBox').style.display = 'flex';
    $('downTxt').innerHTML = `😇 부활 토큰 <b>${S.revives}</b>개 있어요`;
    $('downRevive').style.display = '';
    downTimer = 8;
    return;
  }
  setTimeout(() => endMatch(false), 1800);
}
let downTimer = 0;
function useReviveToken() {
  if (S.revives <= 0) return;
  S.revives--;
  $('downBox').style.display = 'none';
  revivePlayer('😇 부활 토큰 사용!');
  saveNow();
}
function revivePlayer(msg) {
  P.down = false;
  MT.hp = MT.maxHp;
  MT.godT = 3;
  avatar.rotation.x = 0;
  avatar.position.y = 0;
  banner(msg || '부활!', '#fde047', 1600);
  boom(P.x, P.z, 7, 0xfde047, true);
  for (const z of ZS) if (!z.dead && d2(z.x, z.z, P.x, P.z) < 7) { hitZombie(z, 150, { splash: 1 }); const d = d2(z.x, z.z, P.x, P.z) || 1; z.kvx = (z.x - P.x) / d * 14; z.kvz = (z.z - P.z) / d * 14; }
}
function updateDown(dt) {
  if (!P.down || $('downBox').style.display !== 'flex') return;
  downTimer -= dt;
  $('downCnt').textContent = Math.ceil(Math.max(0, downTimer));
  if (downTimer <= 0) { $('downBox').style.display = 'none'; endMatch(false); }
}

/* =====================================================================
   15. 무기
   ===================================================================== */
const curW = () => MT.weps[MT.cur];
const magOf = w => { const d = WMAP[w.id]; return d.melee ? 0 : Math.max(1, Math.round(d.mag * Math.pow(1.5, w.pap) * (1 + partStat(w.id, 'mag')))); };
const resOf = (d, w) => d.melee ? 0 : Math.round(d.reserve * Math.pow(1.5, w ? w.pap : 0) * (1 + partStat(d.id, 'reserve')));
function newWep(id) {
  const d = WMAP[id];
  const w = { id, pap: 0, ammo: 0, reserve: 0, reloadT: 0 };
  w.ammo = magOf(w);
  w.reserve = Math.round(resOf(d, w) * mutVal('ammo', 1));
  return w;
}
function weaponDmg(w) {
  const d = WMAP[w.id];
  let x = d.dmg * Math.pow(1.6, w.pap) * dmgMul() * (1 + mastLv(w.id) * .02) * (1 + wUpLv(w.id) * .1);
  if (d.melee && S.cls === 'ninja') x *= 2;
  if ((d.burn || d.cone) && S.cls === 'pyro') x *= 1.5;
  x *= 1 + partStat(w.id, 'dmg');
  return x;
}
function fireRate(w) {
  const d = WMAP[w.id];
  let r = d.rate;
  if (MT.perks.tap) r /= 1.3;
  r /= (1 + cardSum('rate')) * (1 + partStat(w.id, 'rate'));
  return r;
}
function reloadTime(w) {
  const d = WMAP[w.id];
  let r = d.reload * (1 - upLv('reload') * .06);
  if (MT.perks.quick) r /= 1.6;
  r /= Math.max(.5, (1 + cardSum('reload')) * (1 + partStat(w.id, 'reload')));
  return r;
}
function switchWeapon(i) {
  if (!MT.on || P.down) return;
  if (i === undefined) i = (MT.cur + 1) % MT.weps.length;
  if (i < 0 || i >= MT.weps.length || i === MT.cur) return;
  const w = curW();
  if (w) w.reloadT = 0;
  MT.cur = i;
  MT.fireCd = .25;
  MT.spin = 0;
  setGunModel();
  sfx(600, .05, 'square', .03);
  updateWeaponHud();
}
function startReload() {
  const w = curW();
  if (!w) return;
  const d = WMAP[w.id];
  if (d.melee || w.reloadT > 0 || w.ammo >= magOf(w) || w.reserve <= 0) return;
  w.reloadT = reloadTime(w);
  sfx(330, .08, 'square', .03);
}
function updateWeapon(dt) {
  const w = curW();
  if (!w) return;
  const d = WMAP[w.id];
  MT.fireCd -= dt;
  MT.swingT = Math.max(0, (MT.swingT || 0) - dt);
  if (w.reloadT > 0) {
    w.reloadT -= dt;
    if (w.reloadT <= 0) {
      const need = magOf(w) - w.ammo, take = Math.min(need, w.reserve);
      w.ammo += take;
      w.reserve -= take;
      sfx(520, .06, 'square', .03);
      updateWeaponHud();
    }
    return;
  }
  // 쏘기 결정: 마우스/키 · 오른쪽 조이스틱 · 자동 사격
  let want = mouse.down || keys.Space || keys.KeyJ;
  if (aimJoy.on && Math.hypot(aimJoy.dx, aimJoy.dy) > .3) want = true;
  if (S.set.autofire && MT.autoTarget && !P.manualAim) want = true;
  if (S.set.autofire && MT.autoTarget && aimJoy.on) want = true;
  if (P.down || anyPanel() || MT.ended) want = false;
  if (d.spin) {
    MT.spin = want ? Math.min(1, (MT.spin || 0) + dt / d.spin) : Math.max(0, (MT.spin || 0) - dt * 2);
    if (MT.spin < 1) want = false;
  }
  if (!want || MT.fireCd > 0) return;
  if (!d.melee && w.ammo <= 0) {
    if (w.reserve > 0) startReload();
    else if (!MT.emptyT || performance.now() - MT.emptyT > 900) { MT.emptyT = performance.now(); errSfx(); toast('🔫 탄약이 없어요! 상점에서 탄약을 사요', 1200); }
    return;
  }
  if (!d.auto && !d.melee && MT.semiLock && !(S.set.autofire && MT.autoTarget)) return;
  MT.semiLock = !d.auto;
  MT.fireCd = fireRate(w);
  fireWeapon(w, partDef(w, d));
  if (!d.melee) {
    w.ammo--;
    if (w.ammo <= 0 && w.reserve > 0) startReload();
  }
  updateWeaponHud();
}
const _mz = new THREE.Vector3();
function muzzlePos() {
  avatar.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  avatar.userData.muzzle.getWorldPosition(_mz);
  return _mz;
}
function fireWeapon(w, d) {
  const dmg = weaponDmg(w);
  gunSfx(d);
  P.kick = 1;
  MT.shots++;
  const mp = muzzlePos();
  const ox = mp.x, oy = mp.y, oz = mp.z;
  if (d.melee) {
    MT.swingT = .25;
    meleeSwing(w, d, dmg);
    return;
  }
  muzzleFlash(ox, oy, oz, d);
  if (d.cone) { coneFire(w, d, dmg, ox, oz); return; }
  if (d.chain) { teslaFire(w, d, dmg, ox, oy, oz); return; }
  for (let k = 0; k < d.pellets; k++) {
    const sp = (d.spread || 0) * (P.moving ? 1.3 : 1);
    const a = P.aim + rnd(-sp, sp);
    const dx = Math.sin(a), dz = Math.cos(a);
    if (d.proj) spawnBullet(w, d, dmg, ox, oy, oz, dx, dz);
    else hitscan(w, d, dmg, ox, oy, oz, dx, dz);
  }
  if (d.dmg >= 150 || d.splash) shake(.12);
}
// 총알이 바로 맞는 무기
function hitscan(w, d, dmg, ox, oy, oz, dx, dz) {
  const range = Math.min(d.range, rayBlock(ox, oz, dx, dz, d.range));
  const hits = [];
  for (const z of ZS) {
    if (z.dead || z.spawnT > 0) continue;
    const rx = z.x - ox, rz = z.z - oz;
    const t = rx * dx + rz * dz;
    if (t < 0 || t > range) continue;
    const px = rx - t * dx, pz = rz - t * dz;
    const rr = z.r * (z.mesh.userData.s > 1 ? 1 : 1) + .25;
    if (px * px + pz * pz < rr * rr) hits.push({ z, t });
  }
  hits.sort((a, b) => a.t - b.t);
  let end = range;
  let left = 1 + (d.pierce || 0);
  for (const h of hits) {
    if (left <= 0) break;
    const crit = Math.random() < critChance();
    const fall = d.pellets > 1 ? clamp(1.25 - h.t / d.range, .35, 1) : 1;
    hitZombie(h.z, dmg * fall * (crit ? 2.5 : 1), { crit, src: w.id, pierce: d.pierce > 0 });
    if (crit) { S.crits++; missionTick('crit', 1); }
    if (MT.fireT > 0) { h.z.burnT = 3; h.z.burnD = dmg * .15; }
    if (d.knock) { h.z.kvx += dx * d.knock; h.z.kvz += dz * d.knock; }
    left--;
    end = h.t;
  }
  if (left > 0) end = range;
  barrelsOnRay(ox, oz, dx, dz, end + .8, dmg);
  tracer(ox, oy, oz, ox + dx * end, oy, oz + dz * end, d.beam || (MT.fireT > 0 ? '#fb923c' : '#fde68a'), d.beam ? .12 : .05, d.beam ? .14 : .05);
  if (end < range - .1 || left <= 0) spark(ox + dx * end, oy, oz + dz * end, 0xfde68a, 2);
}
// 근접 공격
function meleeSwing(w, d, dmg) {
  let n = 0;
  for (const z of ZS) {
    if (z.dead || z.spawnT > 0) continue;
    const dx = z.x - P.x, dz = z.z - P.z, dist = Math.hypot(dx, dz);
    if (dist > d.melee + z.r) continue;
    const ang = Math.abs(angDiff(P.aim, Math.atan2(dx, dz)));
    if (ang > d.arc) continue;
    const crit = Math.random() < critChance();
    hitZombie(z, dmg * (crit ? 2.5 : 1), { crit, melee: 1, src: w.id });
    const kb = d.knock || 3;
    z.kvx += dx / (dist || 1) * kb;
    z.kvz += dz / (dist || 1) * kb;
    if (++n > 6) break;
  }
  barrelsInArc(P.aim, d.arc, d.melee, dmg);
  // 칼바람 효과
  const arc = mesh(RING, basic(d.id === 'chainsaw' ? 0xef4444 : 0xffffff, .6), d.melee, d.melee, 1, P.x, 1.2, P.z);
  arc.rotation.x = -Math.PI / 2;
  FX.push({ mesh: arc, t: 0, life: .15, upd: (f, t) => { f.mesh.material.opacity = .6 * (1 - t / .15); } });
  if (n) sfx(180, .08, 'square', .04);
}
// 화염 · 냉동 (원뿔)
function coneFire(w, d, dmg, ox, oz) {
  barrelsInArc(P.aim, .38, d.range, dmg);
  for (const z of ZS) {
    if (z.dead || z.spawnT > 0) continue;
    const dx = z.x - P.x, dz = z.z - P.z, dist = Math.hypot(dx, dz);
    if (dist > d.range + z.r) continue;
    if (Math.abs(angDiff(P.aim, Math.atan2(dx, dz))) > .38) continue;
    hitZombie(z, dmg, { src: w.id, noFlash: 1 });
    if (d.burn) { z.burnT = 3; z.burnD = dmg * 1.2; }
    if (d.slow) {
      z.slowT = 2;
      z.freezeAcc = (z.freezeAcc || 0) + 1;
      if (z.freezeAcc > 18 && !z.boss) { z.freezeAcc = 0; z.frozen = 2; z.mesh.userData.parts.forEach(p => { p.material = FROZEN; }); }
    }
  }
  for (let i = 0; i < 2; i++) {
    const a = P.aim + rnd(-.3, .3), s = rnd(4, 9);
    const p = mesh(SPH_LO, basic(d.slow ? 0xbae6fd : pick([0xf97316, 0xfacc15, 0xef4444]), .8), .5, .5, .5, ox, 1.4, oz);
    FX.push({ mesh: p, t: 0, life: d.range / s * .9, vx: Math.sin(a) * s * 1.6, vz: Math.cos(a) * s * 1.6, upd: (f, t, dt) => { f.mesh.position.x += f.vx * dt; f.mesh.position.z += f.vz * dt; f.mesh.scale.setScalar(.5 + t * 2.5); f.mesh.material.opacity = .8; } });
  }
}
// 번개 연쇄
function teslaFire(w, d, dmg, ox, oy, oz) {
  barrelsOnRay(ox, oz, Math.sin(P.aim), Math.cos(P.aim), d.range, dmg);
  let from = { x: ox, z: oz, y: oy };
  const done = new Set();
  let first = null, bd = d.range;
  for (const z of ZS) {
    if (z.dead || z.spawnT > 0) continue;
    const dx = z.x - P.x, dz = z.z - P.z, dist = Math.hypot(dx, dz);
    if (dist > d.range) continue;
    if (Math.abs(angDiff(P.aim, Math.atan2(dx, dz))) > .5) continue;
    if (dist < bd) { bd = dist; first = z; }
  }
  let cur = first;
  for (let k = 0; k <= d.chain && cur; k++) {
    done.add(cur);
    zap(from.x, from.y, from.z, cur.x, 1.3, cur.z);
    hitZombie(cur, dmg * Math.pow(.85, k), { src: w.id });
    cur.stun = Math.max(cur.stun, .25);
    from = { x: cur.x, y: 1.3, z: cur.z };
    let nx = null, nd = 8;
    for (const z of ZS) { if (z.dead || done.has(z)) continue; const dd = d2(z.x, z.z, from.x, from.z); if (dd < nd) { nd = dd; nx = z; } }
    cur = nx;
  }
  if (!first) zap(ox, oy, oz, ox + Math.sin(P.aim) * 6, oy, oz + Math.cos(P.aim) * 6);
}

/* ---------- 날아가는 탄 ---------- */
const BULLETS = [];
function spawnBullet(w, d, dmg, ox, oy, oz, dx, dz) {
  let m;
  if (d.id === 'rocket') { m = new THREE.Group(); mesh(CYL, mat('#4d7c0f'), .25, .8, .25, 0, 0, 0, m).rotation.x = Math.PI / 2; mesh(CON, mat('#dc2626'), .25, .35, .25, 0, 0, -.55, m).rotation.x = -Math.PI / 2; scene.add(m); }
  else if (d.id === 'crossbow') { m = mesh(BOX, mat('#78350f'), .06, .06, .9, 0, 0, 0); }
  else if (d.id === 'glauncher') m = mesh(SPH_LO, mat('#3f6212'), .35, .35, .35, 0, 0, 0);
  else m = mesh(SPH_LO, basic(d.id === 'raygun' ? 0x22c55e : d.id === 'plasma' ? 0xa855f7 : 0xfde047), .5, .5, .5, 0, 0, 0);
  m.position.set(ox, oy, oz);
  m.rotation.y = Math.atan2(dx, dz) + Math.PI;
  const sp = d.proj;
  const b = { w, d, dmg, x: ox, y: oy, z: oz, vx: dx * sp, vz: dz * sp, vy: d.arc ? 7 : 0, t: 0, mesh: m, pierce: d.pierce || 0, hit: new Set() };
  BULLETS.push(b);
}
function updateBullets(dt) {
  for (let i = BULLETS.length - 1; i >= 0; i--) {
    const b = BULLETS[i];
    b.t += dt;
    const nx = b.x + b.vx * dt, nz = b.z + b.vz * dt;
    let dead = false;
    if (b.d.arc) { b.vy -= 18 * dt; b.y += b.vy * dt; if (b.y <= .2) dead = true; }
    // 벽
    const sp = Math.hypot(b.vx, b.vz) * dt;
    if (rayBlock(b.x, b.z, b.vx / (sp / dt || 1), b.vz / (sp / dt || 1), sp) < sp) dead = true;
    b.x = nx;
    b.z = nz;
    if (BARRELS.some(q => !q.fuse && d2(b.x, b.z, q.x, q.z) < .9)) { barrelsInRadius(b.x, b.z, .4, b.dmg); if (b.d.splash || b.pierce-- <= 0) dead = true; }
    if (Math.abs(b.x) > ARENA || Math.abs(b.z) > ARENA || b.t > 3) dead = true;
    if (!dead) for (const z of ZS) {
      if (z.dead || z.spawnT > 0 || b.hit.has(z)) continue;
      if (d2(b.x, b.z, z.x, z.z) < z.r + .35 && (!b.d.arc || b.y < z.h + 1)) {
        if (b.d.splash) { dead = true; break; }
        b.hit.add(z);
        const crit = Math.random() < critChance();
        hitZombie(z, b.dmg * (crit ? 2.5 : 1), { crit, src: b.w.id, pierce: true });
        if (b.pierce-- <= 0) { dead = true; break; }
      }
    }
    b.mesh.position.set(b.x, b.y, b.z);
    if (b.d.id === 'rocket' && Math.random() < .7) puff(b.x, b.y, b.z, '#d6d3d1', .6, .5);
    if (dead) {
      if (b.d.splash) explodeAt(b.x, b.z, b.d.splash, b.dmg, b.w.id, b.d.id === 'raygun' ? 0x22c55e : b.d.id === 'plasma' ? 0xa855f7 : 0xf97316);
      scene.remove(b.mesh);
      BULLETS.splice(i, 1);
    }
  }
}
function explodeAt(x, z, r, dmg, src, col, opt) {
  boom(x, z, r, col || 0xf97316);
  shake(Math.min(.6, r * .08));
  for (const o of ZS) {
    if (o.dead || o.spawnT > 0) continue;
    const dd = d2(o.x, o.z, x, z);
    if (dd > r + o.r) continue;
    const f = clamp(1.15 - dd / (r + o.r), .4, 1);
    hitZombie(o, dmg * f, { splash: 1, src, gren: opt && opt.gren });
    if (!o.boss) { o.kvx += (o.x - x) / (dd || 1) * 8; o.kvz += (o.z - z) / (dd || 1) * 8; }
  }
  barrelsInRadius(x, z, r, dmg);
  // 내 폭발에 나는 살짝만 다쳐요
  if (!(opt && opt.safe) && d2(P.x, P.z, x, z) < r * .6) hurtPlayer(6, 'self');
}

/* ---------- 수류탄 ---------- */
function throwGrenade() {
  if (!MT.on || P.down || MT.grenades <= 0 || MT.grenCd > 0 || anyPanel()) { if (MT.on && MT.grenades <= 0) toast('💣 던질 장비가 없어요'); return; }
  MT.grenades--;
  MT.grenCd = .6;
  const m = mesh(SPH_LO, mat('#365314'), .4, .45, .4, P.x, 1.6, P.z);
  const dist = MT.autoTarget ? clamp(d2(P.x, P.z, MT.autoTarget.x, MT.autoTarget.z), 4, 16) : 11;
  const T = .8;
  const kind = curGad().id;
  m.material = mat(curGad().col);
  GRENS.push({ kind, mesh: m, x: P.x, z: P.z, y: 1.6, vx: P.ax * dist / T, vz: P.az * dist / T, vy: 9, t: 0, fuse: 1.4 });
  slide(500, 250, .2, 'triangle', .04);
  updateWeaponHud();
}
const GRENS = [];
function updateGrenades(dt) {
  MT.grenCd = Math.max(0, (MT.grenCd || 0) - dt);
  for (let i = GRENS.length - 1; i >= 0; i--) {
    const g = GRENS[i];
    g.t += dt;
    g.vy -= 20 * dt;
    g.x += g.vx * dt;
    g.z += g.vz * dt;
    g.y += g.vy * dt;
    if (g.y < .25) { g.y = .25; g.vy = Math.abs(g.vy) * .35; g.vx *= .5; g.vz *= .5; }
    const o = { x: g.x, z: g.z };
    pushOut(o, .2);
    if (o.x !== g.x) g.vx *= -.5;
    if (o.z !== g.z) g.vz *= -.5;
    g.x = o.x;
    g.z = o.z;
    g.mesh.position.set(g.x, g.y, g.z);
    g.mesh.rotation.x += dt * 10;
    if (Math.floor(g.t * 6) % 2 === 0) g.mesh.material = mat('#ef4444'); else g.mesh.material = mat(GADMAP[g.kind].col);
    if (g.t >= g.fuse) {
      detonate(g);
      scene.remove(g.mesh);
      GRENS.splice(i, 1);
    }
  }
}

/* =====================================================================
   16. 효과
   ===================================================================== */
const FX = [];
const PART = [];
const MAXPART = 260;
function particle(x, y, z, col, s, life, vx, vy, vz, grav) {
  if (PART.length >= MAXPART) { const o = PART.shift(); scene.remove(o.mesh); }
  const m = mesh(BOX, basic(col), s, s, s, x, y, z);
  PART.push({ mesh: m, t: 0, life, vx, vy, vz, grav: grav === undefined ? 14 : grav, s });
}
function puff(x, y, z, col, s, life) {
  particle(x, y, z, new THREE.Color(col).getHex(), (s || 1) * rnd(.3, .6), life || .6, rnd(-1, 1), rnd(1, 2.5), rnd(-1, 1), -1);
}
function spark(x, y, z, col, sp) {
  particle(x, y, z, col, rnd(.1, .2), rnd(.2, .45), rnd(-4, 4) * (sp || 1), rnd(1, 5) * (sp || 1), rnd(-4, 4) * (sp || 1), 10);
}
// 초록 끈적이 (피 대신)
function goo(x, y, z, n) {
  if (S.set.quality === 0) n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) particle(x, y, z, pick([0x65a30d, 0x84cc16, 0x4d7c0f]), rnd(.12, .28), rnd(.4, .8), rnd(-3, 3), rnd(2, 6), rnd(-3, 3), 16);
  if (n >= 6 && Math.random() < .5) {
    const sp = mesh(CYL, basic(0x4d7c0f, .7), rnd(1, 2), .02, rnd(1, 2), x + rnd(-.5, .5), .03, z + rnd(-.5, .5));
    FX.push({ mesh: sp, t: 0, life: 6, upd: (f, t) => { f.mesh.material = t > 5 ? basic(0x4d7c0f, .35) : f.mesh.material; } });
  }
}
function boom(x, z, r, col, gentle) {
  const s = mesh(SPH, basic(col, .7), 1, 1, 1, x, 1, z);
  FX.push({ mesh: s, t: 0, life: .35, upd: (f, t) => { const k = t / .35; f.mesh.scale.setScalar(r * 2 * (.3 + k * .9)); f.mesh.material.opacity = .7 * (1 - k); } });
  const ring = mesh(RING, basic(col, .6), 1, 1, 1, x, .1, z);
  ring.rotation.x = -Math.PI / 2;
  FX.push({ mesh: ring, t: 0, life: .4, upd: (f, t) => { f.mesh.scale.setScalar(r * (.4 + t / .4 * .9)); } });
  for (let i = 0; i < (S.set.quality ? 14 : 6); i++) particle(x, 1, z, pick([col, 0xfde047, 0x57534e]), rnd(.2, .5), rnd(.4, .8), rnd(-8, 8), rnd(4, 10), rnd(-8, 8), 18);
  if (!gentle) noise(.5, .12, 400);
  else sfx(880, .3, 'triangle', .05);
}
const tracerPool = [];
function tracer(x1, y1, z1, x2, y2, z2, col, w, life) {
  const len = Math.hypot(x2 - x1, y2 - y1, z2 - z1);
  if (len < .1) return;
  const m = mesh(BOX, basic(new THREE.Color(col).getHex(), .9), w || .05, w || .05, len, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  m.lookAt(x2, y2, z2);
  FX.push({ mesh: m, t: 0, life: life || .05, upd: (f, t) => { f.mesh.material.opacity = .9; f.mesh.scale.x = f.mesh.scale.y = (w || .05) * (1 - t / (life || .05)); } });
}
function zap(x1, y1, z1, x2, y2, z2) {
  // 지그재그 번개
  let px = x1, py = y1, pz = z1;
  const n = 5;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const nx = lerp(x1, x2, t) + (i < n ? rnd(-.5, .5) : 0), ny = lerp(y1, y2, t) + (i < n ? rnd(-.4, .4) : 0), nz = lerp(z1, z2, t) + (i < n ? rnd(-.5, .5) : 0);
    tracer(px, py, pz, nx, ny, nz, '#a5f3fc', .1, .12);
    px = nx; py = ny; pz = nz;
  }
}
function muzzleFlash(x, y, z, d) {
  if (d.cone) return;
  const m = mesh(SPH_LO, basic(d.beam ? new THREE.Color(d.beam).getHex() : 0xfde047, .9), .5, .5, .5, x, y, z);
  FX.push({ mesh: m, t: 0, life: .05 });
}
let flashEl = null;
function flashScreen(col) {
  const el = $('flash');
  el.style.background = col;
  el.style.transition = 'none';
  el.style.opacity = .9;
  requestAnimationFrame(() => { el.style.transition = 'opacity .8s'; el.style.opacity = 0; });
}
let redT = 0;
function redFlash() { redT = .3; }
function updateFx(dt) {
  for (let i = FX.length - 1; i >= 0; i--) {
    const f = FX[i];
    f.t += dt;
    if (f.upd) f.upd(f, f.t, dt);
    if (f.t >= f.life) { scene.remove(f.mesh); FX.splice(i, 1); }
  }
  for (let i = PART.length - 1; i >= 0; i--) {
    const p = PART[i];
    p.t += dt;
    p.vy -= p.grav * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y = Math.max(.05, p.mesh.position.y + p.vy * dt);
    p.mesh.position.z += p.vz * dt;
    p.mesh.scale.setScalar(p.s * (1 - p.t / p.life));
    if (p.t >= p.life) { scene.remove(p.mesh); PART.splice(i, 1); }
  }
  redT = Math.max(0, redT - dt);
  const low = MT.on && MT.hp < MT.maxHp * .3 && !P.down;
  $('vign').style.opacity = Math.max(redT * 2, low ? .45 + Math.sin(performance.now() / 200) * .15 : 0);
}

/* =====================================================================
   17. 방어 시설 · 용병 · 드론
   ===================================================================== */
const TURRETS = [];
const BARRS = [];
const MINES = [];
const MERCS = [];
let DRONE = null;
let TIME_SLOW = 0;
function placeTurret(free) {
  if (TURRETS.length >= (S.cls === 'engineer' ? 5 : 3)) { toast('🗼 포탑은 최대 ' + (S.cls === 'engineer' ? 5 : 3) + '개'); return false; }
  const x = P.x + P.ax * 2, z = P.z + P.az * 2;
  const g = new THREE.Group();
  mesh(CYL, mat('#334155'), 1.4, .5, 1.4, 0, .25, 0, g);
  mesh(CYL, mat('#475569'), .4, 1, .4, 0, 1, 0, g);
  const head = new THREE.Group();
  head.position.y = 1.6;
  mesh(BOX, mat(S.cls === 'engineer' ? '#f59e0b' : '#64748b'), .9, .6, .9, 0, 0, 0, head);
  const br = mesh(CYL, mat('#111827'), .14, 1, .14, 0, 0, -.7, head);
  br.rotation.x = Math.PI / 2;
  mesh(BOX, basic(0xef4444), .2, .1, .05, 0, .15, -.46, head);
  g.add(head);
  g.position.set(x, 0, z);
  scene.add(g);
  const t = { x, z, mesh: g, head, hp: 300, maxHp: 300, cd: 0, life: free ? 30 : 9999, t: 0, strong: S.cls === 'engineer' ? 2 : 1 };
  TURRETS.push(t);
  sfx(400, .2, 'square', .04);
  return true;
}
function damageTurret(t, d) {
  t.hp -= d;
  spark(t.x, 1.5, t.z, 0xfde68a, 1);
  if (t.hp <= 0) removeTurret(t);
}
function removeTurret(t) {
  const i = TURRETS.indexOf(t);
  if (i < 0) return;
  TURRETS.splice(i, 1);
  scene.remove(t.mesh);
  boom(t.x, t.z, 2, 0x64748b);
}
function updateTurrets(dt) {
  for (const t of TURRETS.slice()) {
    t.t += dt;
    if (t.t > t.life) { removeTurret(t); continue; }
    t.cd -= dt;
    let best = null, bd = 16;
    for (const z of ZS) { if (z.dead || z.spawnT > 0) continue; const d = d2(z.x, z.z, t.x, t.z); if (d < bd) { bd = d; best = z; } }
    if (!best) continue;
    const a = Math.atan2(best.x - t.x, best.z - t.z);
    t.head.rotation.y = a + Math.PI;
    if (t.cd <= 0) {
      t.cd = .18;
      const dmg = (14 + MT.wave * 1.6) * t.strong;
      hitZombie(best, dmg, { src: 'turret', noFlash: Math.random() < .5 });
      tracer(t.x, 1.6, t.z, best.x, 1.2, best.z, '#fde68a', .05, .05);
      if (Math.random() < .3) sfx(900, .03, 'square', .015);
    }
  }
}
function placeBarricade() {
  if (BARRS.length >= 6) { toast('🧱 바리케이드는 최대 6개'); return false; }
  const x = P.x + P.ax * 2.2, z = P.z + P.az * 2.2;
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) mesh(BOX, mat('#92400e'), 2.4, .35, .35, 0, .4 + i * .5, 0, g);
  for (const s of [-1, 1]) mesh(BOX, mat('#78350f'), .3, 1.6, .3, s * 1, .8, 0, g);
  g.position.set(x, 0, z);
  g.rotation.y = P.aim;
  scene.add(g);
  BARRS.push({ x, z, mesh: g, hp: 400 + MT.wave * 20, maxHp: 400 + MT.wave * 20 });
  sfx(250, .15, 'square', .04);
  return true;
}
function damageBarricade(b, d) {
  b.hp -= d;
  b.mesh.rotation.z = rnd(-.05, .05);
  puff(b.x, 1, b.z, '#a16207', .8, .4);
  if (b.hp <= 0) {
    const i = BARRS.indexOf(b);
    if (i >= 0) BARRS.splice(i, 1);
    scene.remove(b.mesh);
    for (let k = 0; k < 8; k++) particle(b.x, 1, b.z, 0x92400e, .3, .7, rnd(-4, 4), rnd(3, 6), rnd(-4, 4));
    sfx(120, .2, 'square', .04);
  }
}
function placeMines(n) {
  for (let i = 0; i < n; i++) {
    const a = P.aim + (i - (n - 1) / 2) * .7;
    const x = P.x + Math.sin(a) * 2.5, z = P.z + Math.cos(a) * 2.5;
    const g = new THREE.Group();
    mesh(CYL, mat('#3f3f46'), .8, .2, .8, 0, .1, 0, g);
    const l = mesh(SPH_LO, basic(0xef4444), .2, .2, .2, 0, .25, 0, g);
    g.position.set(x, 0, z);
    scene.add(g);
    MINES.push({ x, z, mesh: g, light: l, t: 0 });
  }
  sfx(300, .1, 'square', .03);
}
function updateMines(dt) {
  for (let i = MINES.length - 1; i >= 0; i--) {
    const m = MINES[i];
    m.t += dt;
    m.light.visible = Math.floor(m.t * 3) % 2 === 0;
    if (m.t < 1) continue;
    if (ZS.some(z => !z.dead && z.spawnT <= 0 && !z.def.dragon && d2(z.x, z.z, m.x, m.z) < z.r + .8)) {
      explodeAt(m.x, m.z, 4.5, 260 * dmgMul() * (1 + MT.wave * .05), 'mine', 0xf97316, { safe: 1 });
      scene.remove(m.mesh);
      MINES.splice(i, 1);
    }
  }
}

/* ---------- 용병 봇 ---------- */
const MERC_NAMES = ['철수봇', '영희봇', '번개', '탱크', '레이저', '용감이', '블록맨', '로봇킹'];
function addMerc() {
  if (MERCS.filter(m => !m.dead).length >= 2 + (S.rbp.merc ? 1 : 0)) { toast('🤖 용병은 최대 ' + (2 + (S.rbp.merc ? 1 : 0)) + '명'); return false; }
  const g = new THREE.Group();
  const col = pick(['#0ea5e9', '#f97316', '#a855f7', '#14b8a6']);
  mesh(BOX, mat('#334155'), .34, .8, .36, -.19, .4, 0, g);
  mesh(BOX, mat('#334155'), .34, .8, .36, .19, .4, 0, g);
  mesh(BOX, mat(col), .78, .8, .42, 0, 1.2, 0, g);
  mesh(BOX, mat('#cbd5e1'), .5, .5, .5, 0, 1.86, 0, g);
  mesh(BOX, basic(0x22d3ee), .36, .1, .02, 0, 1.9, -.26, g);
  mesh(BOX, mat('#cbd5e1'), .24, .75, .26, -.52, 1.3, -.3, g).rotation.x = -.8;
  const gun = new THREE.Group();
  mesh(BOX, mat('#1f2937'), .14, .2, .9, 0, 0, -.45, gun);
  gun.position.set(.45, 1.4, -.4);
  g.add(gun);
  const nm = pick(MERC_NAMES);
  const tag = label('🤖 ' + nm, '#a5f3fc', .5);
  tag.position.y = 2.5;
  g.add(tag);
  g.scale.setScalar(1.1);
  const a = rnd(0, 6.28);
  const m = { x: P.x + Math.cos(a) * 2, z: P.z + Math.sin(a) * 2, mesh: g, hp: 150 + MT.wave * 8, maxHp: 150 + MT.wave * 8, cd: 0, t: 0, face: 0, dead: false, deadT: 0, nm, off: a };
  scene.add(g);
  MERCS.push(m);
  return true;
}
function hurtMerc(m, d) {
  if (m.dead) return;
  m.hp -= d;
  spark(m.x, 1.5, m.z, 0x38bdf8, 1);
  if (m.hp <= 0) {
    m.dead = true;
    m.deadT = 12;
    m.mesh.rotation.x = -Math.PI / 2;
    m.mesh.position.y = .3;
    toast('🤖 ' + m.nm + ' 고장! 12초 뒤에 다시 일어나요');
  }
}
function updateMercs(dt) {
  for (const m of MERCS) {
    m.t += dt;
    if (m.dead) {
      m.deadT -= dt;
      if (m.deadT <= 0 && MT.on) { m.dead = false; m.hp = m.maxHp; m.mesh.rotation.x = 0; m.mesh.position.y = 0; }
      continue;
    }
    // 플레이어 근처를 따라다니며 싸워요
    const gx = P.x + Math.cos(m.off + m.t * .2) * 3.5, gz = P.z + Math.sin(m.off + m.t * .2) * 3.5;
    let tgt = null, bd = 20;
    for (const z of ZS) { if (z.dead || z.spawnT > 0) continue; const d = d2(z.x, z.z, m.x, m.z); if (d < bd) { bd = d; tgt = z; } }
    const dx = gx - m.x, dz = gz - m.z, dd = Math.hypot(dx, dz);
    if (dd > 1) { const sp = Math.min(7, dd * 2); m.x += dx / dd * sp * dt; m.z += dz / dd * sp * dt; }
    const o = { x: m.x, z: m.z };
    pushOut(o, .5);
    m.x = o.x;
    m.z = o.z;
    m.cd -= dt;
    if (tgt) {
      m.face = Math.atan2(tgt.x - m.x, tgt.z - m.z);
      if (m.cd <= 0) {
        m.cd = .22;
        hitZombie(tgt, 12 + MT.wave * 1.5, { src: 'merc', noFlash: Math.random() < .5 });
        tracer(m.x, 1.5, m.z, tgt.x, 1.2, tgt.z, '#67e8f9', .05, .05);
      }
    } else if (dd > .5) m.face = Math.atan2(dx, dz);
    m.mesh.position.set(m.x, 0, m.z);
    m.mesh.rotation.y = m.face + Math.PI;
  }
}
function clearDefenses() {
  TURRETS.slice().forEach(t => { scene.remove(t.mesh); });
  TURRETS.length = 0;
  BARRS.forEach(b => scene.remove(b.mesh));
  BARRS.length = 0;
  MINES.forEach(m => scene.remove(m.mesh));
  MINES.length = 0;
  MERCS.forEach(m => scene.remove(m.mesh));
  MERCS.length = 0;
  if (DRONE) { scene.remove(DRONE.mesh); DRONE = null; }
}

/* ---------- 사이보그 드론 ---------- */
function addDrone() {
  const g = new THREE.Group();
  mesh(SPH, mat('#cbd5e1'), .9, .5, .9, 0, 0, 0, g);
  mesh(BOX, basic(0xef4444), .2, .1, .2, 0, -.1, -.42, g);
  const props = [];
  for (const [x, z] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) props.push(mesh(BOX, mat('#334155'), .7, .04, .1, x, .25, z, g));
  scene.add(g);
  DRONE = { mesh: g, props, x: P.x, z: P.z, cd: 0, t: 0 };
}
function updateDrone(dt) {
  if (!DRONE) return;
  const d = DRONE;
  d.t += dt;
  d.x = lerp(d.x, P.x + Math.cos(d.t) * 2.5, Math.min(1, dt * 3));
  d.z = lerp(d.z, P.z + Math.sin(d.t) * 2.5, Math.min(1, dt * 3));
  d.mesh.position.set(d.x, 3.4 + Math.sin(d.t * 3) * .2, d.z);
  d.props.forEach((p, i) => { p.rotation.y += dt * 30 * (i % 2 ? 1 : -1); });
  d.cd -= dt;
  if (d.cd > 0) return;
  let best = null, bd = 15;
  for (const z of ZS) { if (z.dead || z.spawnT > 0) continue; const dd = d2(z.x, z.z, d.x, d.z); if (dd < bd) { bd = dd; best = z; } }
  if (!best) return;
  d.cd = .35;
  hitZombie(best, 16 + MT.wave * 2, { src: 'drone' });
  tracer(d.x, 3.3, d.z, best.x, 1.2, best.z, '#ef4444', .07, .08);
}

/* =====================================================================
   18. 매치 상태
   ===================================================================== */
function newMT() {
  return {
    on: false, ended: false, wave: 0, state: 'lobby', prepT: 0, queue: [], spawnT: 0, alive: 0, maxAlive: 20,
    killedThisWave: 0, waveTotal: 0, coins: 0, coinsEarned: 0, hp: 100, maxHp: 100, armor: 0,
    weps: [], cur: 0, perks: {}, grenades: 2, kills: 0, bossKills: 0, gemsFound: 0, powers: 0, shots: 0,
    dmgDealt: 0, dmgTaken: 0, time: 0, instaT: 0, doubleT: 0, godT: 0, fireT: 0, shieldT: 0,
    abilityCd: 0, combo: 0, comboT: 0, fireCd: 0, spin: 0, swingT: 0, papCount: 0, bossZ: null,
    autoTarget: null, shopOpenInWave: false, boxCount: 0, waveStartT: 0, noHitWave: true
  };
}
let MT = newMT();
function maxHpCalc() {
  let h = 100 + upLv('hp') * 15;
  if (S.cls === 'tank') h += 100;
  if (MT.perks.jug) h += 60;
  h += facLv('clinic') * 8 + cardSum('hp') + vilStep('nurse') * 6;
  return Math.round(h * mutVal('hp', 1));
}
function startMatch() {
  const M = curMap();
  if (!OPMAP && !mapOpen(M)) { toast('🔒 최고 ' + M.need + '웨이브를 넘으면 열려요'); return; }
  closeAll();
  clearMatchObjects();
  MT = newMT();
  MT.mut = S.dm && !OPMAP ? dailyMut() : null;
  MT.on = true;
  MT.state = 'prep';
  buildArena();
  P.x = 0; P.z = 0; P.vx = P.vz = 0; P.down = false; P.slow = 0; P.burn = 0; P.poison = 0; P.dashT = 0; P.dashCd = 0;
  avatar.rotation.x = 0;
  avatar.visible = true;
  applyView();
  // 시작 무기: 클래스 무기 + 고른 무기 + 근접 무기
  const c = CMAP[S.cls];
  const ids = [];
  if (c.start && (S.wepOwn[c.start] || true)) ids.push(c.start);
  if (S.load && !ids.includes(S.load)) ids.push(S.load);
  if (S.melee && !ids.includes(S.melee)) ids.push(S.melee);
  MT.weps = ids.slice(0, 3).map(newWep);
  MT.cur = 0;
  if (S.rbp.startPerk) MT.perks.jug = 1;
  MT.maxHp = maxHpCalc();
  MT.hp = MT.maxHp;
  MT.coins = 500 + upLv('start') * 300;
  MT.grenades = 2 + upLv('gren');
  MT.prepT = 10;
  if (S.rbp.merc) addMerc();
  if (S.cls === 'cyborg') addDrone();
  setGunModel();
  setNameTag();
  spawnPet();
  xStart();
  supSetup();
  S.games++;
  $('lobby').style.display = 'none';
  $('hudWrap').style.display = 'block';
  updateWeaponHud();
  updatePerkHud();
  banner(M.em + ' ' + M.n, '#fff', 2200, DIFFS[S.diff].em + ' ' + DIFFS[S.diff].n + ' · 준비하세요!');
  cam.lx = 0; cam.lz = 0;
  if (!S.tut) setTimeout(showTutorial, 600);
}
function clearMatchObjects() {
  ev2End();
  ZS.slice().forEach(removeZombie);
  ZS.length = 0;
  DROPS.forEach(d => scene.remove(d.mesh));
  DROPS.length = 0;
  BULLETS.forEach(b => scene.remove(b.mesh));
  BULLETS.length = 0;
  EPROJ.forEach(b => scene.remove(b.mesh));
  EPROJ.length = 0;
  GRENS.forEach(g => scene.remove(g.mesh));
  GRENS.length = 0;
  POOLS.forEach(p => scene.remove(p.mesh));
  POOLS.length = 0;
  FX.forEach(f => scene.remove(f.mesh));
  FX.length = 0;
  PART.forEach(p => scene.remove(p.mesh));
  PART.length = 0;
  floaters.forEach(f => f.el.remove());
  floaters.length = 0;
  clearDefenses();
  clearMore();
  xClear();
  warClear();
  TIME_SLOW = 0;
  $('bossBar').style.display = 'none';
  $('downBox').style.display = 'none';
  if (CRATE) { scene.remove(CRATE.mesh); CRATE = null; }
  EVT = null;
  crateWave = 0;
  $('feed').innerHTML = '';
  feed.length = 0;
}

/* =====================================================================
   19. 웨이브
   ===================================================================== */
function waveComposition(w) {
  const M = curMap();
  const list = [];
  const boss = w % 5 === 0;
  const total = boss ? Math.min(40, 4 + w * 1.5) : Math.min(90, 6 + Math.floor(w * 3.2));
  const types = Object.values(ZOMBIES).filter(z => z.from <= w || (M.id === 'grave' && z.id === 'ghost' && w >= 6));
  const bias = { grave: { ghost: 2.5, summoner: 2 }, volcano: { fire: 3, boomer: 1.5 }, base: { armored: 2.5, brute: 1.5 }, mall: { runner: 2.5, screamer: 2 }, city: { walker: 1.5, crawler: 1.5 } }[M.id] || {};
  for (let i = 0; i < total; i++) {
    const t = wpick(types, z => (z.id === 'walker' ? Math.max(3, 12 - w * .3) : z.id === 'runner' ? 4 : z.id === 'brute' || z.id === 'summoner' ? 1.2 : 2.2) * (bias[z.id] || 1));
    list.push({ type: t.id, elite: w >= 8 && Math.random() < .03 + w * .002 });
  }
  if (w >= 4 && w % 2 === 0 && !list.some(q => q.elite)) pick(list).elite = true;
  if (isRush()) return { list: list.slice(0, Math.min(12, 2 + w)), boss: BOSSES[(w - 1) % BOSSES.length] };
  return { list, boss: boss ? BOSSES[(w / 5 - 1) % BOSSES.length] : null };
}
function startWave() {
  MT.wave++;
  MT.state = 'wave';
  const comp = waveComposition(MT.wave);
  MT.queue = comp.list;
  if (mutVal('more', 1) > 1) {                               // 좀비 대군: 일부를 한 번 더 불러와요
    const extra = comp.list.filter((q, i) => i % 2 === 0).slice(0, Math.floor(comp.list.length * (mutVal('more', 1) - 1) * 2));
    MT.queue = comp.list.concat(extra.map(q => Object.assign({}, q)));
    comp.list = MT.queue;
  }
  MT.waveTotal = comp.list.length + (comp.boss ? 1 : 0);
  MT.killedThisWave = 0;
  MT.alive = 0;
  MT.maxAlive = Math.min(S.set.quality === 0 ? 28 : 42, 12 + Math.floor(MT.wave * 1.6));
  MT.spawnT = 1;
  MT.waveStartT = MT.time;
  waveSummaryStart();
  MT.noHitWave = true;
  MT.hpAtWave = MT.hp;
  MT.bossToCome = !!comp.boss;
  if (comp.boss) {
    MT.bossT = 2.5;
    MT.bossDef = comp.boss;
    banner('⚠️ ' + MT.wave + '웨이브 · 보스 웨이브!', '#f87171', 2400);
  } else {
    banner('🌊 ' + MT.wave + '웨이브', '#fde047', 2000, MT.waveTotal + '마리가 몰려와요!');
  }
  slide(200, 600, .6, 'sawtooth', .05);
  if (!comp.boss) eventStart();
  xWaveStart();
  updateWaveHud();
}
function updateWave(dt) {
  if (MT.state === 'prep') {
    MT.prepT -= dt;
    if (MT.prepT <= 0) startWave();
    return;
  }
  if (MT.state !== 'wave') return;
  if (MT.bossToCome) {
    MT.bossT -= dt;
    if (MT.bossT <= 0) {
      // 보스 등장!
      MT.bossToCome = false;
      const bd = MT.bossDef;
      const b = spawnZombie(null, { boss: bd, at: pick(SPAWNS.filter(s => !s.grave)) });
      MT.alive++;
      banner(bd.em + ' 보스 등장!', '#ef4444', 2600, bd.n);
      slide(80, 40, 1.5, 'sawtooth', .08);
      shake(.6);
      updateBossBar();
      bossIntro(b);
      if (b.def.dragon) b.y = 3;
    }
  }
  MT.spawnT -= dt;
  if (MT.queue.length && MT.spawnT <= 0 && MT.alive < MT.maxAlive) {
    const n = Math.min(MT.queue.length, MT.wave > 10 ? 3 : 2);
    for (let i = 0; i < n; i++) {
      const q = MT.queue.shift();
      spawnZombie(q.type, { elite: q.elite });
      MT.alive++;
    }
    MT.spawnT = Math.max(.35, 1.6 - MT.wave * .05);
  }
  // 웨이브 끝?
  const realLeft = ZS.filter(z => !z.dead && !z.minion).length;
  if (!MT.queue.length && realLeft === 0 && !MT.bossToCome) waveClear();
}
function waveClear() {
  MT.state = 'prep';
  eventEnd();
  waveSummary();
  const w = MT.wave;
  const bonus = 100 + w * 25;
  addCoins(bonus);
  missionTick('waves', 1);
  if (MT.hpAtWave !== undefined && MT.hp >= MT.hpAtWave - .1) { addCoins(200); floatAt('🛡️ 안 맞고 클리어! +200', P.x, 3, P.z, '#7dd3fc', 18); }
  // 남은 미니언 정리
  for (const z of ZS.slice()) if (!z.dead) { z.hp = 0; killZombie(z, {}); }
  MT.prepT = w % 5 === 4 ? 18 : 14;
  jingle();
  banner('✅ ' + w + '웨이브 클리어!', '#4ade80', 2200, '+' + bonus + ' 🪙 · 다음 웨이브까지 ' + MT.prepT + '초');
  // 체력 조금 회복 · 탄약 보급
  MT.hp = Math.min(MT.maxHp, MT.hp + 25);
  if (w % 3 === 0) { MT.grenades++; toast('💣 수류탄 보급 +1'); }
  if (w > S.bestWave) {
    const old = S.bestWave;
    S.bestWave = w;
    MAPS.forEach(m => { if (m.need > old && m.need <= w) setTimeout(() => banner('🗺️ 새 경기장: ' + m.em + ' ' + m.n, '#a5f3fc', 2600), 2400); });
    if ([10, 20, 30, 40, 50].includes(w)) award(w >= 30 ? 10 : 5);
  }
  S.best[S.map] = Math.max(S.best[S.map] | 0, w);
  milestoneChest(w);
  xWaveClear(w);
  checkAch();
  updateWaveHud();
  saveNow();
}
function skipPrep() {
  if (MT.state === 'prep' && MT.on) {
    if (MT.wave > 0) addCoins(Math.ceil(MT.prepT) * 10);
    MT.prepT = 0;
  }
}
function endMatch(quit) {
  if (!MT.on || MT.ended) return;
  if (MT.practice) { MT.ended = true; leaveToLobby(); return; }
  if (MT.op) { opFinish(false, quit); return; }
  MT.ended = true;
  const survived = Math.max(0, MT.state === 'prep' ? MT.wave : MT.wave - 1);
  const dm = DIFFS[S.diff];
  let gems = Math.floor((survived * 2 + MT.kills / 15 + MT.bossKills * 5) * dm.gem * curMap().mul) + MT.gemsFound;
  if (quit && survived < 3) gems = Math.floor(gems / 2);
  if (S.rbp.x2gem) gems *= 2;
  if (MT.mut) gems = Math.floor(gems * (1 + MT.mut.gem));
  const extracted = !!(MT.plus && MT.plus.extracted);
  gems += takeBag();
  const xp = MT.kills * 2 + survived * 25 + MT.bossKills * 60;
  S.gems += gems;
  const lvUp = addXp(xp);
  addPassXp(xp);
  S.best[S.map] = Math.max(S.best[S.map] | 0, survived);
  S.bestWave = Math.max(S.bestWave, survived);
  S.playT += MT.time;
  pushHistory({ survived, gems });
  const newRec = recordDiff(survived);
  checkAch();
  saveNow();
  submitRank();
  showResults({ survived, gems, xp, lvUp, quit, newRec, extract: extracted });
}
function leaveToLobby() {
  MT.on = false;
  clearMatchObjects();
  OPMAP = null;
  $('hudWrap').style.display = 'none';
  $('lobby').style.display = 'flex';
  $('results').classList.remove('on');
  applyView();
  P.down = false;
  avatar.rotation.x = 0;
  setupLobbyScene();
  renderLobby();
}

/* =====================================================================
   20. 클래스 스킬
   ===================================================================== */
const AB_CD = { airstrike: 25, heal: 20, turret: 30, nova: 18, slowmo: 30, shield: 25, blink: 9, laserstorm: 25 };
const AB_NAME = { airstrike: '📡 폭격 요청', heal: '💚 치유 파동', turret: '🗼 포탑 설치', nova: '🔥 화염 폭발', slowmo: '⏳ 시간 느리게', shield: '🛡️ 무적 방패', blink: '⚡ 순간이동 베기', laserstorm: '🔴 레이저 폭풍' };
function useAbility() {
  if (!MT.on || P.down || MT.abilityCd > 0 || anyPanel() || MT.ended) return;
  const ab = CMAP[S.cls].ab;
  MT.abilityCd = AB_CD[ab] * (1 - cardSum('abCd'));
  banner(AB_NAME[ab], '#a5f3fc', 1200);
  if (ab === 'airstrike') {
    const cx = P.x + P.ax * 8, cz = P.z + P.az * 8;
    for (let i = 0; i < 8; i++) setTimeout(() => {
      if (!MT.on) return;
      const x = cx + rnd(-6, 6), z = cz + rnd(-6, 6);
      explodeAt(x, z, 4.5, 200 * dmgMul() * (1 + MT.wave * .05), 'airstrike', 0xf97316, { safe: 1 });
    }, 300 + i * 180);
    slide(1200, 200, 1, 'sine', .05);
  } else if (ab === 'heal') {
    MT.hp = Math.min(MT.maxHp, MT.hp + 70);
    MERCS.forEach(m => { if (!m.dead) m.hp = m.maxHp; });
    boom(P.x, P.z, 6, 0x4ade80, true);
    for (const z of ZS) if (!z.dead && d2(z.x, z.z, P.x, P.z) < 6) { hitZombie(z, 60, { splash: 1 }); z.stun = 1; }
  } else if (ab === 'turret') {
    if (!placeTurret(true)) MT.abilityCd = 1;
  } else if (ab === 'nova') {
    boom(P.x, P.z, 8, 0xf97316);
    for (const z of ZS) if (!z.dead && d2(z.x, z.z, P.x, P.z) < 8) { hitZombie(z, 90 * dmgMul(), { splash: 1 }); z.burnT = 5; z.burnD = 25 * dmgMul(); }
    addPool(P.x, P.z, 4, 5, 'fire');
  } else if (ab === 'slowmo') {
    TIME_SLOW = 6;
    flashScreen('#7dd3fc');
  } else if (ab === 'shield') {
    MT.shieldT = 5;
  } else if (ab === 'blink') {
    const L = 10;
    const dist = Math.min(L, rayBlock(P.x, P.z, P.ax, P.az, L) - .6);
    const sx = P.x, sz = P.z;
    for (const z of ZS) {
      if (z.dead) continue;
      const rx = z.x - sx, rz = z.z - sz, t = rx * P.ax + rz * P.az;
      if (t < 0 || t > dist + 1) continue;
      const px = rx - t * P.ax, pz = rz - t * P.az;
      if (px * px + pz * pz < (z.r + 1.2) ** 2) hitZombie(z, 220 * dmgMul() * (1 + MT.wave * .05), { melee: 1, crit: true });
    }
    P.x += P.ax * dist;
    P.z += P.az * dist;
    pushOut(P, .55);
    tracer(sx, 1.2, sz, P.x, 1.2, P.z, '#a78bfa', .4, .3);
    MT.godT = Math.max(MT.godT, .5);
  } else if (ab === 'laserstorm') {
    let k = 0;
    const iv = setInterval(() => {
      if (!MT.on || ++k > 25) return clearInterval(iv);
      const alive = ZS.filter(z => !z.dead && z.spawnT <= 0 && d2(z.x, z.z, P.x, P.z) < 22);
      if (!alive.length) return;
      const z = pick(alive);
      tracer(P.x, 6, P.z, z.x, 1, z.z, '#ef4444', .25, .12);
      hitZombie(z, 70 * dmgMul() * (1 + MT.wave * .04), { pierce: 1 });
    }, 100);
  }
  updateAbilityHud();
}

/* =====================================================================
   21. 미션 · 업적
   ===================================================================== */
function ensureMissions() {
  const d = today();
  if (S.miss && S.miss.day === d) return;
  const pool = MISSIONS.slice().sort(() => Math.random() - .5).slice(0, 3);
  S.miss = { day: d, list: pool.map((m, i) => ({ k: m.k, tier: i, p: 0, claimed: false })) };
}
function missionTick(k, v) {
  if (!S.miss || !v) return;
  for (const m of S.miss.list) {
    if (m.k !== k || m.claimed) continue;
    const def = MISSIONS.find(x => x.k === k);
    const goal = def.goal[m.tier];
    const was = m.p < goal;
    m.p += v;
    if (was && m.p >= goal) { toast('📜 미션 완료: ' + def.em + ' ' + def.n + ' — 로비에서 보상을 받아요!'); $('missDot') && ($('missDot').style.display = 'block'); }
  }
}
function claimMission(i) {
  const m = S.miss && S.miss.list[i];
  if (!m || m.claimed) return;
  const def = MISSIONS.find(x => x.k === m.k);
  if (m.p < def.goal[m.tier]) return;
  m.claimed = true;
  S.gems += def.gem[m.tier];
  jingle();
  toast('💎 +' + def.gem[m.tier] + ' 보석!');
  if (S.miss.list.every(x => x.claimed)) { S.gems += 25; award(2); toast('🎉 오늘 미션 모두 완료! 💎 +25 · ♦ +2'); }
  saveNow();
  renderLobby();
}
function achVal(k) {
  if (k === 'kills') return S.kills;
  if (k === 'wave') return S.bestWave;
  if (k === 'boss') return S.boss;
  if (k === 'maps') return MAPS.filter(m => S.bestWave >= m.need).length;
  if (k === 'weps') return Object.keys(S.wepOwn).length;
  if (k === 'lvl') return S.lvl;
  if (k === 'games') return S.games;
  if (k === 'crits') return S.crits;
  if (k === 'coins') return S.coinsTotal;
  if (k === 'deaths') return S.deaths;
  if (k === 'dex') return Object.keys(S.zdex).length;
  if (k === 'chests') return S.chests | 0;
  if (k === 'pets') return Object.keys(S.petOwn).length;
  if (k === 'classes') return Object.keys(S.clsOwn).length;
  if (k === 'upgs') return Object.values(S.upg).reduce((a, b) => a + b, 0);
  if (k === 'mastery') return Object.keys(S.mastery).filter(id => mastLv(id) >= 5).length;
  return 0;
}
function checkAch() {
  for (const a of ACHS) {
    if (S.ach[a.id]) continue;
    if (achVal(a.k) >= a.v) {
      S.ach[a.id] = Date.now();
      S.gems += 20;
      setTimeout(() => { banner('🏅 업적: ' + a.n, '#fde047', 2400, a.d + ' · 💎 +20'); jingle(); }, 300);
      award(1);
    }
  }
}
function dailyLogin() {
  const d = today();
  if (S.daily === d) return;
  const y = new Date(Date.now() - 864e5);
  const yd = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
  S.streak = S.daily === yd ? S.streak + 1 : 1;
  S.daily = d;
  const g = Math.min(60, 10 + S.streak * 5);
  S.gems += g;
  setTimeout(() => toast(`🎁 출석 ${S.streak}일째! 💎 +${g}`, 3000), 1200);
  if (S.streak % 7 === 0) award(3);
  saveNow();
}

/* =====================================================================
   22. 화면 표시 (HUD)
   ===================================================================== */
let hudT = 0;
function updateHud(dt) {
  hudT -= dt;
  if (hudT > 0) return;
  hudT = .1;
  $('hpFill').style.width = clamp(MT.hp / MT.maxHp * 100, 0, 100) + '%';
  $('hpTxt').textContent = '❤️ ' + Math.ceil(Math.max(0, MT.hp)) + ' / ' + MT.maxHp;
  $('arFill').style.width = clamp(MT.armor, 0, 100) + '%';
  $('arWrap').style.display = MT.armor > 0 ? 'block' : 'none';
  $('coins').textContent = '🪙 ' + fmtInt(MT.coins);
  $('killTxt').textContent = '🧟 ' + fmtInt(MT.kills);
  const tm = [];
  if (MT.instaT > 0) tm.push('💀 ' + Math.ceil(MT.instaT));
  if (MT.doubleT > 0) tm.push('💰 ' + Math.ceil(MT.doubleT));
  if (MT.godT > 0) tm.push('🛡️ ' + Math.ceil(MT.godT));
  if (MT.fireT > 0) tm.push('🔥 ' + Math.ceil(MT.fireT));
  if (MT.shieldT > 0) tm.push('🛡️ ' + Math.ceil(MT.shieldT));
  if (TIME_SLOW > 0) tm.push('⏳ ' + Math.ceil(TIME_SLOW));
  if (P.slow > 0) tm.push('🐌');
  if (P.burn > 0 && S.cls !== 'pyro') tm.push('🔥😣');
  if (P.poison > 0) tm.push('🤢');
  $('timers').innerHTML = tm.map(t => '<span>' + t + '</span>').join('');
  $('combo').style.display = MT.combo >= 5 ? 'block' : 'none';
  if (MT.combo >= 5) $('combo').textContent = '🔥 ' + MT.combo + ' 콤보' + comboLabel();
  const w = curW();
  if (w) {
    const d = WMAP[w.id];
    $('ammoT').innerHTML = d.melee ? '∞' : w.reloadT > 0 ? '<span style="color:#fde047">장전 중…</span>' : `<b style="color:${w.ammo <= magOf(w) * .25 ? '#f87171' : '#fff'}">${w.ammo}</b> / ${w.reserve}`;
    $('reloadBar').style.width = w.reloadT > 0 ? (100 - w.reloadT / reloadTime(w) * 100) + '%' : '0';
  }
  updateWaveHud();
  updateAbilityHud();
  $('grenBtn').querySelector('small').textContent = MT.grenades;
  $('dashBtn').classList.toggle('cd', P.dashCd > 0);
}
function updateWaveHud() {
  if (MT.op) { opHud(); return; }
  let t;
  if (MT.state === 'prep') t = MT.wave === 0 ? `준비 시간 ${Math.ceil(MT.prepT)}초` : `다음 웨이브 ${Math.ceil(MT.prepT)}초`;
  else {
    const left = MT.queue.length + ZS.filter(z => !z.dead && !z.minion).length + (MT.bossToCome ? 1 : 0);
    t = `남은 좀비 ${left}`;
  }
  if (MT.practice) t = '🎯 연습장 · 마음껏 쏴 봐요';
  $('waveTxt').innerHTML = `🌊 <b>${MT.wave}</b>웨이브 <small>${t}</small>`;
  $('readyBtn').style.display = MT.state === 'prep' && MT.on ? 'block' : 'none';
}
function updateWeaponHud() {
  const el = $('weps');
  el.innerHTML = MT.weps.map((w, i) => {
    const d = WMAP[w.id];
    return `<button data-w="${i}" class="${i === MT.cur ? 'on' : ''} ${w.elem ? 'el-' + w.elem : ''}"><span>${d.em}${w.elem ? '<sup>' + ELMAP[w.elem].em + w.elv + '</sup>' : ''}</span><small>${esc(d.n)}${w.pap ? ' ⚡'.repeat(w.pap) : ''}</small><i>${i + 1}</i></button>`;
  }).join('');
  el.querySelectorAll('button').forEach(b => { b.onclick = e => { e.stopPropagation(); switchWeapon(+b.dataset.w); }; });
}
function updatePerkHud() {
  $('perks').innerHTML = PERKS.filter(p => MT.perks[p.id]).map(p => `<span style="background:${p.col}" title="${esc(p.n)}">${p.em}</span>`).join('');
}
function updateAbilityHud() {
  const b = $('abBtn');
  const ab = CMAP[S.cls].ab;
  b.firstChild.textContent = AB_NAME[ab].split(' ')[0];
  const cd = MT.abilityCd;
  b.classList.toggle('cd', cd > 0);
  b.querySelector('small').textContent = cd > 0 ? Math.ceil(cd) : '스킬';
}

/* =====================================================================
   23. 매치 상점
   ===================================================================== */
let shopTab = 'wep';
function openShop() {
  if (!MT.on || MT.ended || P.down) return;
  openPanel('Shop');
  renderShop();
}
function tierOpen(t) { return MT.wave >= t * 3 - 2 || t <= 1; }
function renderShop() {
  const tabs = [['wep', '🔫 무기'], ['item', '🎒 아이템'], ['perk', '🥤 퍼크'], ['box', '🎁 미스터리 박스'], ['elem', '⚗️ 각인']];
  let h = `<div class="stats"><span>🪙 ${fmtInt(MT.coins)}</span><span>🌊 ${MT.wave}웨이브</span></div><div class="tabs">${tabs.map(([k, n]) => `<button data-t="${k}" class="${shopTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (shopTab === 'wep') {
    h += '<p class="hint">무기는 최대 3개까지 들 수 있어요. 꽉 차면 지금 든 무기와 바꿔요. 높은 등급은 웨이브가 지나면 열려요.</p>';
    for (const d of WEAPONS) {
      if (d.rb && !S.wepOwn[d.id]) continue;
      const price = d.rb ? 1500 : WPRICE[d.tier];
      const have = MT.weps.find(w => w.id === d.id);
      const open = tierOpen(d.tier) || d.rb;
      const stat = d.melee ? `근접 ${d.dmg}` : `피해 ${d.dmg}${d.pellets > 1 ? '×' + d.pellets : ''} · 탄창 ${d.mag}`;
      h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${esc(d.n)} <span class="tier t${d.tier}">${'★'.repeat(d.tier + 1)}</span></b><small>${stat}${d.splash ? ' · 💥폭발' : ''}${d.pierce ? ' · 관통' : ''}${d.burn ? ' · 🔥' : ''}${d.slow ? ' · ❄️' : ''}${d.chain ? ' · ⚡연쇄' : ''}</small></div>`;
      if (!open) h += `<button class="dis">🔒 ${d.tier * 3 - 2}웨이브</button>`;
      else if (have) h += `<button data-ammo="${d.id}" ${d.melee ? 'class="dis"' : ''}>${d.melee ? '보유 중' : '🔄 탄약 ' + Math.ceil(price / 3)}</button>`;
      else h += `<button data-buy="${d.id}" class="${MT.coins < price ? 'dis' : ''}">🪙 ${fmtInt(price)}</button>`;
      h += '</div>';
    }
  } else if (shopTab === 'item') {
    for (const it of SHOPITEMS) {
      let price = it.price;
      let extra = '';
      if (it.id === 'pap') {
        const w = curW();
        const lv = w ? w.pap : 3;
        price = 5000 * (lv + 1);
        extra = w ? ` (${esc(WMAP[w.id].n)} ${lv}/3)` : '';
        if (lv >= 3) { h += `<div class="row"><div class="em">${it.em}</div><div class="tx"><b>${it.n}${extra}</b><small>최대 강화!</small></div><button class="dis">MAX</button></div>`; continue; }
      }
      h += `<div class="row"><div class="em">${it.em}</div><div class="tx"><b>${it.n}${extra}</b><small>${it.d}</small></div><button data-item="${it.id}" data-p="${price}" class="${MT.coins < price ? 'dis' : ''}">🪙 ${fmtInt(price)}</button></div>`;
    }
  } else if (shopTab === 'perk') {
    h += '<p class="hint">퍼크는 이번 판 동안 계속 효과가 있어요.</p>';
    for (const p of PERKS) {
      const have = MT.perks[p.id];
      h += `<div class="row"><div class="em" style="background:${p.col};border-radius:12px">${p.em}</div><div class="tx"><b>${p.n}</b><small>${p.d}</small></div>${have ? '<button class="dis">✅ 보유</button>' : `<button data-perk="${p.id}" class="${MT.coins < p.price ? 'dis' : ''}">🪙 ${fmtInt(p.price)}</button>`}</div>`;
    }
  } else if (shopTab === 'elem') {
    h += elemShopHtml();
  } else {
    const price = 950 + MT.boxCount * 100;
    h += `<div style="text-align:center;padding:8px"><div style="font-size:80px" id="boxEm">🎁</div><p>아무 무기나 랜덤으로 나와요!<br><b style="color:#fde047">레이건 · 레일건 · 황금 미니건</b>도 나올 수 있어요 (아주 드물게)</p>
      <button class="btn y" id="boxBuy" ${MT.coins < price ? 'disabled style="opacity:.5"' : ''}>🎁 열기 · 🪙 ${fmtInt(price)}</button></div>`;
  }
  $('shopBody').innerHTML = h;
  $('shopBody').querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { shopTab = b.dataset.t; renderShop(); }; });
  $('shopBody').querySelectorAll('[data-buy]').forEach(b => { b.onclick = () => buyWeapon(b.dataset.buy); });
  $('shopBody').querySelectorAll('[data-ammo]').forEach(b => { b.onclick = () => buyAmmoFor(b.dataset.ammo); });
  $('shopBody').querySelectorAll('[data-item]').forEach(b => { b.onclick = () => buyItem(b.dataset.item, +b.dataset.p); });
  $('shopBody').querySelectorAll('[data-perk]').forEach(b => { b.onclick = () => buyPerk(b.dataset.perk); });
  $('shopBody').querySelectorAll('[data-elem]').forEach(b => { b.onclick = () => buyElement(b.dataset.elem); });
  const bb = $('boxBuy');
  if (bb) bb.onclick = openMysteryBox;
}
function pay(n) {
  if (MT.coins < n) { errSfx(); toast('🪙 동전이 부족해요'); return false; }
  MT.coins -= n;
  coinSfx();
  plusPaid();
  return true;
}
function giveWeapon(id) {
  const have = MT.weps.findIndex(w => w.id === id);
  if (have >= 0) { const w = MT.weps[have]; w.ammo = magOf(w); w.reserve = resOf(WMAP[id], w); MT.cur = have; }
  else if (MT.weps.length < 3) { MT.weps.push(newWep(id)); MT.cur = MT.weps.length - 1; }
  else { MT.weps[MT.cur] = newWep(id); }
  setGunModel();
  updateWeaponHud();
}
function buyWeapon(id) {
  if (challengeBlocksWeapons()) { toast('🗓️ 도전 중에는 무기를 못 사요'); return; }
  const d = WMAP[id];
  const price = d.rb ? 1500 : WPRICE[d.tier];
  if (!tierOpen(d.tier) && !d.rb) return;
  if (!pay(price)) return;
  giveWeapon(id);
  toast(d.em + ' ' + d.n + ' 구입!');
  renderShop();
}
function buyAmmoFor(id) {
  const d = WMAP[id];
  if (d.melee) return;
  const price = Math.ceil((d.rb ? 1500 : WPRICE[d.tier]) / 3);
  const w = MT.weps.find(x => x.id === id);
  if (!w || (w.reserve >= resOf(d, w) && w.ammo >= magOf(w))) { toast('탄약이 이미 가득해요'); return; }
  if (!pay(price)) return;
  w.ammo = magOf(w);
  w.reserve = resOf(d, w);
  toast('📦 탄약 가득!');
  updateWeaponHud();
  renderShop();
}
function buyItem(id, price) {
  const w = curW();
  if (id === 'ammo') {
    if (!w || WMAP[w.id].melee) { toast('근접 무기는 탄약이 필요 없어요'); return; }
    if (!pay(price)) return;
    w.ammo = magOf(w); w.reserve = resOf(WMAP[w.id], w);
    toast('📦 탄약 가득!');
  } else if (id === 'armor') {
    if (MT.armor >= 100) { toast('방탄복이 이미 튼튼해요'); return; }
    if (!pay(price)) return;
    MT.armor = 100;
    toast('🦺 방탄복 착용!');
  } else if (id === 'medkit') {
    if (MT.hp >= MT.maxHp) { toast('체력이 가득해요'); return; }
    if (!pay(price)) return;
    MT.hp = MT.maxHp;
    toast('💊 체력 가득!');
  } else if (id === 'grenade') {
    if (!pay(price)) return;
    MT.grenades += 2;
  } else if (id === 'turret') {
    if (TURRETS.length >= (S.cls === 'engineer' ? 5 : 3)) { toast('🗼 포탑이 너무 많아요'); return; }
    if (!pay(price)) return;
    closeAll();
    placeTurret(false);
    toast('🗼 포탑 설치! (바라보는 쪽)');
    return;
  } else if (id === 'barricade') {
    if (BARRS.length >= 6) { toast('🧱 바리케이드가 너무 많아요'); return; }
    if (!pay(price)) return;
    closeAll();
    placeBarricade();
    toast('🧱 바리케이드 설치!');
    return;
  } else if (id === 'mine') {
    if (!pay(price)) return;
    closeAll();
    placeMines(3);
    toast('💥 지뢰 3개 설치!');
    return;
  } else if (id === 'merc') {
    if (MERCS.filter(m => !m.dead).length >= 2 + (S.rbp.merc ? 1 : 0)) { toast('🤖 용병이 너무 많아요'); return; }
    if (!pay(price)) return;
    addMerc();
    toast('🤖 용병 봇이 왔어요!');
  } else if (id === 'pap') {
    if (!w || w.pap >= 3) return;
    if (WMAP[w.id].melee && w.pap >= 3) return;
    if (!pay(price)) return;
    w.pap++;
    w.ammo = magOf(w);
    w.reserve = resOf(WMAP[w.id], w);
    MT.papCount++;
    bigJingle();
    banner('⚡ ' + WMAP[w.id].n + ' 강화 ' + w.pap + '단계!', '#c084fc', 1800);
    setGunModel();
  }
  updateWeaponHud();
  renderShop();
}
function buyPerk(id) {
  const p = PERKS.find(x => x.id === id);
  if (!p || MT.perks[id]) return;
  if (!pay(p.price)) return;
  MT.perks[id] = 1;
  if (id === 'jug') { MT.maxHp = maxHpCalc(); MT.hp += 60; }
  jingle();
  toast(p.em + ' ' + p.n + '!');
  updatePerkHud();
  renderShop();
}
function openMysteryBox() {
  if (challengeBlocksWeapons()) { toast('🗓️ 도전 중에는 미스터리 박스를 못 열어요'); return; }
  const price = 950 + MT.boxCount * 100;
  if (!pay(price)) return;
  MT.boxCount++;
  const pool = WEAPONS.filter(w => !w.melee || w.id !== 'bat');
  let k = 0;
  const em = $('boxEm');
  const bb = $('boxBuy');
  if (bb) bb.disabled = true;
  const iv = setInterval(() => {
    const w = pick(pool);
    if (em) em.textContent = w.em;
    sfx(400 + k * 30, .05, 'square', .03);
    if (++k > 18) {
      clearInterval(iv);
      // 등급이 높을수록 드물게
      const res = wpick(pool, w => w.rb ? .25 : [5, 5, 4, 3, 2, .8][w.tier]);
      if (em) em.textContent = res.em;
      giveWeapon(res.id);
      bigJingle();
      banner('🎁 ' + res.em + ' ' + res.n + '!', res.rb || res.tier >= 4 ? '#fde047' : '#fff', 2000);
      setTimeout(() => { if ($('ovShop').classList.contains('on')) renderShop(); }, 900);
    }
  }, 70);
}

/* =====================================================================
   24. 결과 화면
   ===================================================================== */
function showResults(r) {
  const el = $('results');
  const M = curMap();
  const acc = MT.shots ? Math.min(100, Math.round(MT.kills / MT.shots * 100)) : 0;
  el.innerHTML = `<div class="card">
    <h2>${r.extract ? '🚁 탈출 성공!' : r.quit ? '🏳️ 나가기' : '💀 쓰러졌어요'}</h2>
    <div class="big">${M.em}</div>
    <p style="text-align:center;margin:4px 0 10px">${esc(M.n)} · ${DIFFS[S.diff].em} ${DIFFS[S.diff].n}</p>
    <div class="stats"><span>🌊 ${r.survived}웨이브</span><span>🧟 ${fmtInt(MT.kills)}마리</span><span>👑 보스 ${MT.bossKills}</span><span>⏱️ ${fmtTime(MT.time)}</span></div>
    <div class="stats"><span>🪙 번 동전 ${fmtInt(MT.coinsEarned)}</span><span>💥 피해 ${fmtInt(MT.dmgDealt)}</span><span>⭐ 파워업 ${MT.powers}</span></div>
    ${xResultHtml()}
    ${plusResultHtml()}
    ${reportHtml(r.survived)}
    <div class="reward">💎 +${r.gems} 보석 &nbsp; ⭐ +${r.xp} 경험치${r.lvUp ? ' &nbsp; 🎉 레벨 업!' : ''}</div>
    ${r.survived >= (S.best[S.map] | 0) && r.survived > 0 ? '<p style="text-align:center;color:#fde047;font-weight:900">🏆 이 경기장 최고 기록!</p>' : ''}
    ${r.newRec ? '<p style="text-align:center;color:#86efac;font-weight:900">🎚 ' + DIFFS[S.diff].n + ' 난이도 새 기록!</p>' : ''}
    <button class="btn g" id="resAgain">🔁 다시 하기</button>
    <button class="btn" id="resLobby">🏠 로비로</button>
  </div>`;
  el.classList.add('on');
  $('resAgain').onclick = () => { el.classList.remove('on'); startMatch(); };
  $('resLobby').onclick = leaveToLobby;
  void acc;
}

/* =====================================================================
   25. 튜토리얼 · 일시정지
   ===================================================================== */
function showTutorial() {
  const pc = !isTouch;
  $('infoCard').innerHTML = `<div class="big">🧟</div><h2>좀비 아레나에 온 걸 환영해요!</h2>
    <div class="tut">
    ${pc ? '<p>🎮 <b>WASD</b>로 움직이고 <b>마우스</b>로 조준, <b>클릭</b>해서 쏴요</p><p>🔢 <b>1·2·3</b> 무기 바꾸기 · <b>R</b> 장전 · <b>G</b> 수류탄</p><p>💨 <b>Shift</b> 대시 · <b>Q</b> 스킬 · <b>B</b> 상점</p><p>🎥 <b>오른쪽 버튼 끌기</b>로 시점을 자유롭게 돌리고, <b>휠</b>로 확대해요</p>' : '<p>🕹️ 왼쪽 조이스틱으로 움직여요</p><p>🎯 오른쪽 조이스틱으로 조준하고 쏴요<br><small>(자동 사격이 켜져 있으면 가까운 좀비를 알아서 쏴요!)</small></p><p>💣 수류탄 · 💨 대시 · ⭐ 스킬 버튼을 눌러요</p><p>🎥 화면 <b>위쪽을 끌면</b> 시점이 돌아가요 · 두 손가락으로 확대!</p>'}
    <p>🪙 좀비를 잡으면 동전이 나와요. <b>🛒 상점</b>에서 무기 · 퍼크 · 포탑을 사요</p>
    <p>👑 5웨이브마다 <b>보스</b>가 나와요!</p>
    <p>💎 판이 끝나면 보석을 받아서 로비에서 영구 강화를 해요</p></div>
    <button class="btn g" id="tutOk">알겠어요!</button>`;
  $('ovInfo').classList.add('on');
  $('tutOk').onclick = () => { $('ovInfo').classList.remove('on'); S.tut = 1; saveNow(); };
}
function openPause() {
  if (!MT.on || MT.ended) return;
  openPanel('Pause');
  const c = CMAP[S.cls];
  $('pauseBody').innerHTML = `<div class="stats"><span>${curMap().em} ${esc(curMap().n)}</span><span>${MT.op ? '🎖️ ' + esc(MT.op.def.n) : '🌊 ' + MT.wave + '웨이브'}</span><span>🧟 ${MT.kills}</span></div>
    <div class="stats"><span>${c.em} ${esc(c.n)}</span><span>${DIFFS[S.diff].em} ${DIFFS[S.diff].n}</span></div>
    ${cardListHtml()}
    ${settingsHtml()}
    <button class="btn g" data-close>▶️ 계속하기</button>
    <button class="btn r" id="pQuit">🏳️ 그만하기 (보석 받기)</button>`;
  bindSettings($('pauseBody'));
  $('pQuit').onclick = () => { closeAll(); endMatch(true); };
  $('pauseBody').querySelectorAll('[data-close]').forEach(b => { b.onclick = closeAll; });
}
function settingsHtml() {
  const opt = (k, n) => `<div class="row"><div class="tx"><b>${n}</b></div><button data-set="${k}" class="${S.set[k] ? 'eq' : 'dis'}">${S.set[k] ? '켜짐' : '꺼짐'}</button></div>`;
  return `<h3>⚙️ 설정</h3><div class="row"><div class="tx"><b>👁️ 시점</b></div><button data-view="tp" class="${S.set.view !== 'fp' ? 'eq' : 'dis'}">🎥 3인칭</button><button data-view="fp" class="${S.set.view === 'fp' ? 'eq' : 'dis'}">👁️ 1인칭</button></div>${opt('sound', '🔊 소리')}${opt('autofire', '🎯 자동 사격 (가까운 좀비를 알아서 쏴요)')}${opt('assist', '🧲 조준 보조')}${opt('shake', '📳 화면 흔들림')}${opt('dmgNum', '🔢 피해 숫자')}
    <div class="row"><div class="tx"><b>🖼️ 그래픽</b></div>${['낮음', '보통', '높음'].map((n, i) => `<button data-q="${i}" class="${S.set.quality === i ? 'eq' : 'dis'}">${n}</button>`).join('')}</div>`;
}
function bindSettings(root) {
  root.querySelectorAll('[data-view]').forEach(b => { b.onclick = () => { if ((S.set.view || 'tp') !== b.dataset.view) toggleView(); root.querySelectorAll('[data-view]').forEach(x => { x.className = (S.set.view || 'tp') === x.dataset.view ? 'eq' : 'dis'; }); }; });
  root.querySelectorAll('[data-set]').forEach(b => {
    b.onclick = () => {
      const k = b.dataset.set;
      S.set[k] = S.set[k] ? 0 : 1;
      if (k === 'sound') soundOn = !!S.set.sound;
      saveNow();
      b.className = S.set[k] ? 'eq' : 'dis';
      b.textContent = S.set[k] ? '켜짐' : '꺼짐';
    };
  });
  root.querySelectorAll('[data-q]').forEach(b => {
    b.onclick = () => {
      S.set.quality = +b.dataset.q;
      applyQuality();
      saveNow();
      root.querySelectorAll('[data-q]').forEach(x => { x.className = +x.dataset.q === S.set.quality ? 'eq' : 'dis'; });
    };
  });
}

/* =====================================================================
   26. 로비
   ===================================================================== */
let lobbyTab = 'play';
let lobbyGroup = null;
let lobbyZ = [];
// 무대 뒤로 고른 경기장의 풍경을 둘러요
function lobbyScenery(M, g) {
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * Math.PI * 2, r = rnd(19, 30);
    const x = Math.cos(a) * r, z = Math.sin(a) * r, h = rnd(4, 11);
    if (M.id === 'city' || M.id === 'mall') {
      const w = rnd(3, 5.5);
      mesh(BOX, mat(pick(['#57534e', '#44403c', '#64748b', '#78716c'])), w, h, w, x, h / 2, z, g);
      for (let k = 1; k < h - 1; k += 1.6) mesh(BOX, glowMat('#fde68a', .7), w * .6, .35, w + .05, x, k + .5, z, g);
    } else if (M.id === 'volcano') {
      mesh(CON, mat('#1c1917'), rnd(6, 10), h, rnd(6, 10), x, h / 2, z, g);
      if (i % 4 === 0) mesh(SPH_LO, glowMat('#f97316', 1), 1.2, .5, 1.2, x * .7, .2, z * .7, g);
    } else tree(x, z, g, M.id === 'grave' ? '#1e293b' : '#4d7c0f', M.id === 'grave');
  }
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    mesh(SPH_LO, glowMat(i % 2 ? '#a3e635' : '#fde047', 1), .22, .22, .22, Math.cos(a) * 6.15, .7, Math.sin(a) * 6.15, g);
  }
}
function setupLobbyScene() {
  clearMatchObjects();
  if (arenaGroup) { scene.remove(arenaGroup); arenaGroup = null; }
  if (lobbyGroup) scene.remove(lobbyGroup);
  COL = []; CIRC = []; LAVA = []; SPAWNS = [];
  const g = new THREE.Group();
  lobbyGroup = g;
  scene.add(g);
  const M = curMap();
  scene.background = new THREE.Color(M.sky);
  scene.fog = new THREE.Fog(M.fog, 20, 70);
  hemi.intensity = .75 * Math.max(.7, M.light);
  sun.intensity = .6 * Math.max(.7, M.light);
  const gr = mesh(PLANE, floorMat(M), 120, 120, 1, 0, 0, 0, g);
  gr.rotation.x = -Math.PI / 2;
  lobbyScenery(M, g);
  // 무대
  mesh(CYL, mat('#334155'), 6, .6, 6, 0, .3, 0, g);
  mesh(CYL, glowMat('#15803d', .3), 6.3, .12, 6.3, 0, .62, 0, g);
  // 장식 좀비 (구경꾼)
  lobbyZ = [];
  const types = ['walker', 'runner', 'brute', 'armored', 'ghost', 'fire', 'ice'];
  for (let i = 0; i < 7; i++) {
    const def = ZOMBIES[types[i]];
    const zm = buildZombieMesh(def);
    const a = -Math.PI / 2 + (i - 3) * .32;
    zm.position.set(Math.cos(a) * 11, 0, Math.sin(a) * 11 - 2);
    zm.rotation.y = Math.atan2(-zm.position.x, -zm.position.z) + Math.PI;
    g.add(zm);
    lobbyZ.push(zm);
  }
  // 무기 거치대
  for (let i = 0; i < 4; i++) {
    mesh(BOX, mat('#78350f'), 3, 2, .3, -9 + i * 6, 1, -8, g);
    const w = WEAPONS[[0, 6, 8, 10][i]];
    const gm = gunModel(w);
    gm.position.set(-9 + i * 6 + .8, 1.2, -7.6);
    gm.rotation.y = -Math.PI / 2;
    gm.scale.setScalar(1.5);
    g.add(gm);
  }
  P.x = 0; P.z = 0; P.aim = 0; P.ax = 0; P.az = 1;
  avatar.position.set(0, .62, 0);
  avatar.rotation.set(0, Math.PI, 0);
  MT.weps = [newWep(CMAP[S.cls].start)];
  MT.cur = 0;
  setGunModel();
  setNameTag();
}
function updateLobby(dt, t) {
  // 손으로 돌리면 잠깐 멈췄다가 다시 천천히 돌아요
  cam.lobbyT = Math.max(0, cam.lobbyT - dt);
  if (cam.lobbyT <= 0) cam.lobbyYaw += dt * .15;
  if (cam.rotV) cam.lobbyYaw += cam.rotV * dt * 2;
  const a = cam.lobbyYaw;
  const r = (innerWidth < innerHeight ? 13.5 : 8.5) * (cam.lobbyDist || 1);
  const lp = clamp(cam.tPitch - .9, -.25, .6);
  camera.position.set(Math.sin(a) * r * Math.cos(lp), 3.4 + Math.sin(lp) * r, Math.cos(a) * r * Math.cos(lp));
  if (innerWidth > innerHeight) camera.setViewOffset(innerWidth, innerHeight, Math.min(innerWidth * .24, 240), 0, innerWidth, innerHeight);
  else camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .26, innerWidth, innerHeight);
  camera.lookAt(0, 1.7, 0);
  avatar.position.y = .62;
  avatar.rotation.y = Math.PI + Math.sin(t * .6) * .4;
  const u = avatar.userData;
  u.armR.rotation.x = Math.PI / 2;
  u.armL.rotation.x = Math.PI / 2 - .1;
  u.armL.rotation.z = -.5;
  u.legL.rotation.x = u.legR.rotation.x = 0;
  lobbyZ.forEach((z, i) => {
    const uu = z.userData;
    uu.arms.forEach((ar, k) => { ar.rotation.x = Math.PI / 2 + Math.sin(t * 3 + i + k) * .2; });
    if (uu.head) uu.head.rotation.z = Math.sin(t * 1.5 + i) * .2;
    z.position.y = Math.abs(Math.sin(t * 2 + i)) * .15;
  });
  rainbowMats.forEach(m => m.emissive.setHSL((t * .3) % 1, 1, .5));
}
// 로비 메뉴는 다섯 묶음으로 나눠 보여 줘요
const LOBBY_GROUPS = [
  { id: 'go', n: '출전', em: '▶️', tabs: [['play', '▶️ 플레이'], ['op', '🎖️ 작전']] },
  { id: 'gear', n: '장비', em: '🔫', tabs: [['cls', '🧑 클래스'], ['arm', '🔫 무기고'], ['upg', '⬆️ 강화'], ['lab', '⚗️ 연구실'], ['work', '🔧 작업장'], ['pet', '🐶 펫']] },
  { id: 'town', n: '마을', em: '🏘️', tabs: [['base', '🏕️ 기지'], ['trap', '🪤 함정'], ['craft', '🍳 제작대'], ['vil', '🏘️ 마을']] },
  { id: 'goal', n: '도전', em: '🏅', tabs: [['miss', '📜 미션'], ['pass', '🎟️ 패스'], ['trial', '🎖 시련'], ['ach', '🏅 업적'], ['dex', '📖 도감']] },
  { id: 'more', n: '더보기', em: '⚙️', tabs: [['stats', '📊 기록'], ['rank', '🏆 순위'], ['rb', '💎 루비 상점'], ['set', '⚙️ 설정']] }
];
const groupLast = {};
function openGroup(id) {
  const g = LOBBY_GROUPS.find(x => x.id === id);
  if (!g) return;
  lobbyTab = groupLast[id] || g.tabs[0][0];
  renderLobby();
  $('lbBody').scrollTop = 0;
  if (lobbyTab === 'rank') requestRank();
}
function renderLobby() {
  $('lbGems').textContent = '💎 ' + fmtInt(S.gems);
  $('lbLvl').innerHTML = `⭐ Lv.${S.lvl} <i><b style="width:${clamp(S.xp / xpNeed(S.lvl) * 100, 0, 100)}%"></b></i>`;
  $('lbBest').textContent = '🏆 최고 ' + S.bestWave + '웨이브';
  $('lbRank').innerHTML = rankChip();
  ensureMissions();
  const missReady = S.miss.list.some(m => !m.claimed && m.p >= MISSIONS.find(x => x.k === m.k).goal[m.tier]);
  const dots = {
    base: baseReady(), vil: villageAlert(), miss: missReady, trial: trialSummary().ready, lab: claimable()
  };
  const group = LOBBY_GROUPS.find(g => g.tabs.some(t => t[0] === lobbyTab)) || LOBBY_GROUPS[0];
  const dot = k => (dots[k] ? ' 🔴' : '');
  $('lbGroups').innerHTML = LOBBY_GROUPS.map(g => `<button data-g="${g.id}" class="${g === group ? 'on' : ''}"><span>${g.em}</span>${g.n}${g.tabs.some(t => dots[t[0]]) ? '<i></i>' : ''}</button>`).join('');
  $('lbGroups').querySelectorAll('button').forEach(b => { b.onclick = () => openGroup(b.dataset.g); });
  $('lbTabs').innerHTML = group.tabs.map(([k, n]) => `<button data-t="${k}" class="${lobbyTab === k ? 'on' : ''} ${k === 'rb' ? 'rb' : ''}">${n}${dot(k)}</button>`).join('');
  $('lbTabs').querySelectorAll('button').forEach(b => { b.onclick = () => { lobbyTab = b.dataset.t; groupLast[group.id] = lobbyTab; renderLobby(); $('lbBody').scrollTop = 0; if (lobbyTab === 'rank') requestRank(); }; });
  const body = $('lbBody');
  let h = '';
  if (lobbyTab === 'play') h = lobbyPlay();
  else if (lobbyTab === 'op') h = lobbyOps();
  else if (lobbyTab === 'cls') h = lobbyClass();
  else if (lobbyTab === 'arm') h = lobbyArmory();
  else if (lobbyTab === 'upg') h = lobbyUpg();
  else if (lobbyTab === 'work') h = lobbyWork();
  else if (lobbyTab === 'base') h = lobbyBase();
  else if (lobbyTab === 'trap') h = lobbyTrap();
  else if (lobbyTab === 'craft') h = lobbyCraft();
  else if (lobbyTab === 'vil') h = lobbyVillage();
  else if (lobbyTab === 'miss') h = lobbyMiss();
  else if (lobbyTab === 'ach') h = lobbyAch();
  else if (lobbyTab === 'lab') h = lobbyLab();
  else if (lobbyTab === 'pet') h = lobbyPets();
  else if (lobbyTab === 'dex') h = lobbyDex();
  else if (lobbyTab === 'trial') h = lobbyTrial();
  else if (lobbyTab === 'stats') h = lobbyStats();
  else if (lobbyTab === 'pass') h = lobbyPass();
  else if (lobbyTab === 'rank') h = '<div id="rankBody"><p style="text-align:center;opacity:.8">불러오는 중…</p></div>';
  else if (lobbyTab === 'rb') h = lobbyRb();
  else h = lobbySet();
  body.innerHTML = h;
  bindLobby(body);
}
function lobbyPlay() {
  let h = `<button class="btn y" id="wheelOpen" style="margin:0 0 8px">🎡 행운의 룰렛 ${S.wheelDay !== today() ? '<b style="color:#b91c1c">· 오늘 무료!</b>' : ''}</button>`;
  h += '<h3>🗺️ 경기장 고르기</h3><div class="mapgrid">';
  for (const m of MAPS) {
    const open = mapOpen(m);
    h += `<div class="mapc ${S.map === m.id ? 'on' : ''} ${open ? '' : 'lock'}" data-map="${m.id}" style="background:linear-gradient(160deg,${m.sky},${m.ground})"><div class="e">${open ? m.em : '🔒'}</div><b>${esc(m.n)}</b><small>${open ? '최고 ' + (S.best[m.id] | 0) + '웨이브 · 보상 ×' + m.mul : m.need + '웨이브를 넘으면 열려요'}</small></div>`;
  }
  h += '</div><p class="hint">' + esc(curMap().desc) + '</p><h3>🎮 모드</h3><div class="diffs">';
  h += `<button data-mode="normal" class="${S.mode !== 'rush' ? 'on' : ''}" style="--c:#22c55e">🌊 일반<small>웨이브 버티기</small></button>`;
  h += `<button data-mode="rush" class="${S.mode === 'rush' ? 'on' : ''}" style="--c:#ef4444">👑 보스 러시<small>${S.bestWave >= 10 || RBADMIN ? '매 웨이브 보스!' : '🔒 10웨이브 달성'}</small></button>`;
  h += '</div><h3>😈 난이도</h3><div class="diffs">';
  DIFFS.forEach((d, i) => { h += `<button data-diff="${i}" class="${S.diff === i ? 'on' : ''}" style="--c:${d.col}">${d.em} ${d.n}<small>보석 ×${d.gem}</small></button>`; });
  const c = CMAP[S.cls];
  h += `</div><div class="loadout"><span>${c.em} ${esc(c.n)}</span><span>${WMAP[c.start].em} ${esc(WMAP[c.start].n)}</span><span>${WMAP[S.load].em} ${esc(WMAP[S.load].n)}</span><span>${WMAP[S.melee].em} ${esc(WMAP[S.melee].n)}</span></div>
    <p class="hint" style="text-align:center;margin:6px 0">${nextGoalHint()}</p>
    <button class="btn g big" id="playBtn">▶️ 시작하기!</button>`;
  h += lobbyChallenge();
  h += lobbyMutator();
  return h;
}
function lobbyClass() {
  let h = '<p class="hint">클래스마다 시작 무기와 특별한 스킬이 달라요.</p>';
  for (const c of CLASSES) {
    const own = S.clsOwn[c.id];
    let btn;
    if (S.cls === c.id) btn = '<button class="eq">✅ 사용 중</button>';
    else if (own) btn = `<button data-cls="${c.id}">고르기</button>`;
    else if (c.rb) btn = `<button class="rb" data-rbgo="c_${c.id}">♦ ${c.rb}</button>`;
    else btn = `<button data-buycls="${c.id}" class="${S.gems < c.gem ? 'dis' : ''}">💎 ${c.gem}</button>`;
    h += `<div class="row"><div class="em">${c.em}</div><div class="tx"><b>${esc(c.n)}</b><small>${esc(c.d)}<br>시작 무기: ${WMAP[c.start].em} ${esc(WMAP[c.start].n)}</small></div>${btn}</div>`;
  }
  return h;
}
let armSel = null;
function lobbyArmory() {
  let h = '<p class="hint">💎 보석으로 무기를 영구 해금하면 시작 무기로 고를 수 있어요. 많이 쓸수록 숙련도가 올라 피해가 늘어요 (최대 +20%).</p><div class="agrid">';
  for (const w of WEAPONS) {
    const own = S.wepOwn[w.id];
    const sel = S.load === w.id || S.melee === w.id;
    h += `<div class="ac ${own ? '' : 'lock'} ${armSel === w.id ? 'sel' : ''}" data-arm="${w.id}"><div class="e">${w.em}</div><b>${esc(w.n)}</b><small>${own ? '숙련 Lv.' + mastLv(w.id) : w.rb ? '💎루비 전용' : '💎 ' + WGEM[w.tier]}</small>${sel ? '<span class="tag">✅</span>' : ''}</div>`;
  }
  h += '</div>';
  const w = WMAP[armSel];
  if (w) {
    const own = S.wepOwn[w.id];
    h += `<div class="detail"><h3>${w.em} ${esc(w.n)} <span class="tier t${w.tier}">${'★'.repeat(w.tier + 1)}</span></h3>
      <div class="stats"><span>💥 ${w.dmg}${w.pellets > 1 ? '×' + w.pellets : ''}</span>${w.melee ? `<span>📏 ${w.melee}</span>` : `<span>🔫 ${w.mag}발</span><span>⏱️ ${(1 / w.rate).toFixed(1)}/초</span><span>📏 ${w.range}</span>`}</div>
      <p class="hint">숙련도: ${fmtInt(S.mastery[w.id] | 0)} 처치${mastNext(w.id) ? ' · 다음 레벨까지 ' + fmtInt(mastNext(w.id) - (S.mastery[w.id] | 0)) : ' · 최고!'}</p>`;
    if (!own) h += w.rb ? `<button class="btn p" data-rbgo="w_${w.id}">💎 루비 상점에서 사기</button>` : `<button class="btn y" data-unlock="${w.id}" ${S.gems < WGEM[w.tier] ? 'disabled style="opacity:.5"' : ''}>💎 ${WGEM[w.tier]} 해금</button>`;
    else if (w.melee) h += `<button class="btn ${S.melee === w.id ? '' : 'g'}" data-setmelee="${w.id}">${S.melee === w.id ? '✅ 근접 무기로 사용 중' : '근접 무기로 고르기'}</button>`;
    else h += `<button class="btn ${S.load === w.id ? '' : 'g'}" data-setload="${w.id}">${S.load === w.id ? '✅ 시작 무기로 사용 중' : '시작 무기로 고르기'}</button>`;
    if (own) {
      h += '<h3>🎨 무기 색 (위장)</h3><div class="camos">';
      for (const c of CAMOS) {
        const ownC = S.camoOwn[c.id];
        const eq = (S.camo[w.id] || '') === c.id;
        h += `<button data-camo="${c.id}" class="${eq ? 'on' : ''}" style="--c:${c.col || '#64748b'}">${c.rainbow ? '🌈' : '■'} ${esc(c.n)}<small>${ownC ? (eq ? '사용 중' : '고르기') : '💎 ' + c.gem}</small></button>`;
      }
      h += '</div>';
    }
    h += wUpHtml(w);
    h += '</div>';
  }
  return h;
}
function lobbyUpg() {
  let h = '<p class="hint">💎 보석으로 영구 강화! 모든 판에 효과가 있어요.</p>';
  for (const u of UPGRADES) {
    const lv = upLv(u.id), max = lv >= u.max, cost = upCost(u, lv);
    h += `<div class="row"><div class="em">${u.em}</div><div class="tx"><b>${u.n} <small>Lv.${lv}/${u.max}</small></b><small>${u.d}</small><div class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>${max ? '<button class="dis">MAX</button>' : `<button data-upg="${u.id}" class="${S.gems < cost ? 'dis' : ''}">💎 ${cost}</button>`}</div>`;
  }
  return h;
}
function lobbyMiss() {
  ensureMissions();
  let h = '<p class="hint">매일 새로운 미션 3개! 모두 끝내면 💎 25 + ♦ 2 보너스</p>';
  S.miss.list.forEach((m, i) => {
    const def = MISSIONS.find(x => x.k === m.k);
    const goal = def.goal[m.tier], done = m.p >= goal;
    h += `<div class="row"><div class="em">${def.em}</div><div class="tx"><b>${def.n} ${fmtInt(goal)}</b><div class="bar"><b style="width:${clamp(m.p / goal * 100, 0, 100)}%"></b></div><small>${fmtInt(Math.min(m.p, goal))} / ${fmtInt(goal)}</small></div>${m.claimed ? '<button class="dis">✅ 받음</button>' : done ? `<button data-claim="${i}">💎 ${def.gem[m.tier]} 받기</button>` : `<button class="dis">💎 ${def.gem[m.tier]}</button>`}</div>`;
  });
  h += `<h3>📊 내 기록</h3><div class="stats"><span>🧟 ${fmtInt(S.kills)}</span><span>👑 ${fmtInt(S.boss)}</span><span>🎯 치명타 ${fmtInt(S.crits)}</span><span>🎮 ${fmtInt(S.games)}판</span><span>⏱️ ${fmtTime(S.playT)}</span><span>🔥 출석 ${S.streak}일</span></div>`;
  return h;
}
function lobbyAch() {
  let h = '<div class="agrid">';
  for (const a of ACHS) {
    const got = S.ach[a.id];
    h += `<div class="ac ${got ? '' : 'lock'}"><div class="e">${got ? '🏅' : '🔒'}</div><b>${esc(a.n)}</b><small>${esc(a.d)}<br>${fmtInt(Math.min(achVal(a.k), a.v))}/${fmtInt(a.v)}</small></div>`;
  }
  h += '</div><h3>🏷️ 칭호</h3><div class="camos">';
  const titles = [['', '없음', 0], ...Object.keys(S.titles).map(t => [t, '']), ['🧟 사냥꾼', 'k100'], ['💀 학살자', 'k1000'], ['🌟 전설', 'k10000'], ['🛡️ 생존자', 'w20'], ['♾️ 불멸', 'w50'], ['👑 보스 헌터', 'b25'], ['🎖️ 베테랑', 'lv20']];
  for (const [t, req] of titles) {
    const ok = !req || S.ach[req];
    h += `<button data-title="${esc(t)}" class="${S.title === t ? 'on' : ''} ${ok ? '' : 'lock'}" ${ok ? '' : 'disabled'}>${t || '칭호 없음'}</button>`;
  }
  return h + '</div>';
}
function lobbySet() {
  return settingsHtml() + `<h3>ℹ️ 조작법</h3><p class="hint">${isTouch ? '왼쪽 조이스틱: 이동 · 오른쪽 조이스틱: 조준·사격 · 버튼: 수류탄/대시/스킬/상점<br>🎥 시점: 화면 위쪽을 끌면 돌리기·기울이기 · 두 손가락 벌리기/모으기 = 확대/축소 · 왼쪽 버튼으로도 조절' : 'WASD 이동 · 마우스 조준 · 클릭 사격 · 1/2/3·C 무기 · R 장전 · G/오른쪽 클릭 수류탄 · Shift 대시 · Q 스킬 · B 상점 · Esc 일시정지<br>🎥 시점: 오른쪽 버튼 끌기 = 돌리기·기울이기 · 휠 = 확대/축소 · E/X 누르고 있기 = 돌리기 · Home = 처음 시점'}</p>
    <h3>🎁 코드</h3><div class="row"><input id="codeIn" maxlength="20" placeholder="코드를 입력해요" style="flex:1;min-width:0;padding:9px;border-radius:10px;border:0;font-weight:800;font-size:14px"><button id="codeGo">받기</button></div>
    <button class="btn" id="tutAgain">📖 튜토리얼 다시 보기</button>`;
}
function bindLobby(root) {
  const on = (sel, fn) => root.querySelectorAll(sel).forEach(b => { b.onclick = () => fn(b); });
  on('[data-map]', b => {
    const m = MAPS.find(x => x.id === b.dataset.map);
    if (!mapOpen(m)) { toast('🔒 최고 ' + m.need + '웨이브를 넘으면 열려요'); return; }
    S.map = m.id;
    saveNow();
    setupLobbyScene();
    renderLobby();
  });
  on('[data-diff]', b => { S.diff = +b.dataset.diff; saveNow(); renderLobby(); });
  on('[data-mode]', b => {
    if (b.dataset.mode === 'rush' && S.bestWave < 10 && !RBADMIN) { toast('🔒 일반 모드에서 10웨이브를 넘으면 열려요'); return; }
    S.mode = b.dataset.mode;
    saveNow();
    renderLobby();
  });
  const wb = $('wheelOpen');
  if (wb) wb.onclick = openWheel;
  bindLab(root);
  bindMutator(root);
  bindTrial(root);
  bindWork(root);
  bindBase(root);
  bindOps(root);
  const pb = $('playBtn');
  if (pb) pb.onclick = () => { try { audio(); } catch (e) { /* 무시 */ } startMatch(); };
  on('[data-cls]', b => { S.cls = b.dataset.cls; saveNow(); setupLobbyScene(); renderLobby(); });
  on('[data-buycls]', b => {
    const c = CMAP[b.dataset.buycls];
    if (S.gems < c.gem) { errSfx(); toast('💎 보석이 부족해요'); return; }
    S.gems -= c.gem;
    S.clsOwn[c.id] = 1;
    S.cls = c.id;
    jingle();
    toast(c.em + ' ' + c.n + ' 해금!');
    saveNow();
    setupLobbyScene();
    renderLobby();
  });
  on('[data-rbgo]', () => { lobbyTab = 'rb'; renderLobby(); });
  on('[data-arm]', b => { armSel = b.dataset.arm; renderLobby(); });
  on('[data-unlock]', b => {
    const w = WMAP[b.dataset.unlock];
    if (S.gems < WGEM[w.tier]) { errSfx(); toast('💎 보석이 부족해요'); return; }
    S.gems -= WGEM[w.tier];
    S.wepOwn[w.id] = 1;
    if (w.melee) S.melee = w.id; else S.load = w.id;
    jingle();
    toast(w.em + ' ' + w.n + ' 해금!');
    checkAch();
    saveNow();
    renderLobby();
  });
  on('[data-setload]', b => { S.load = b.dataset.setload; saveNow(); renderLobby(); });
  on('[data-setmelee]', b => { S.melee = b.dataset.setmelee; saveNow(); renderLobby(); });
  on('[data-camo]', b => {
    const c = CAMOS.find(x => x.id === b.dataset.camo);
    if (!S.camoOwn[c.id]) {
      if (S.gems < c.gem) { errSfx(); toast('💎 보석이 부족해요'); return; }
      S.gems -= c.gem;
      S.camoOwn[c.id] = 1;
      jingle();
    }
    S.camo[armSel] = c.id;
    saveNow();
    if (armSel === CMAP[S.cls].start) setGunModel();
    renderLobby();
  });
  on('[data-upg]', b => {
    const u = UPGRADES.find(x => x.id === b.dataset.upg);
    const lv = upLv(u.id), cost = upCost(u, lv);
    if (lv >= u.max) return;
    if (S.gems < cost) { errSfx(); toast('💎 보석이 부족해요'); return; }
    S.gems -= cost;
    S.upg[u.id] = lv + 1;
    jingle();
    saveNow();
    renderLobby();
  });
  on('[data-claim]', b => claimMission(+b.dataset.claim));
  on('[data-title]', b => { S.title = b.dataset.title; saveNow(); setNameTag(); renderLobby(); });
  on('[data-rb]', b => rbBuy(b.dataset.rb));
  bindSettings(root);
  bindPets(root);
  bindWUp(root);
  bindVillage(root);
  on('[data-pass]', b => claimPass(+b.dataset.pass));
  const cs = $('chStart');
  if (cs) cs.onclick = () => { try { audio(); } catch (e) { /* 무시 */ } startChallenge(); };
  const ps = $('prStart');
  if (ps) ps.onclick = () => { try { audio(); } catch (e) { /* 무시 */ } startPractice(); };
  const cg = $('codeGo');
  if (cg) cg.onclick = () => redeemCode($('codeIn').value);
  const ta = $('tutAgain');
  if (ta) ta.onclick = showTutorial;
}
function requestRank() {
  if (!inFrame) { const rb = $('rankBody'); if (rb) rb.innerHTML = '<p style="text-align:center;opacity:.8">플록스랜드에서 열면 순위를 볼 수 있어요</p>'; return; }
  try { parent.postMessage({ type: 'sablox-rank-request', game: 'zombie', name: user && user.name, stats: rankStats() }, '*'); } catch (e) { /* 무시 */ }
}

/* =====================================================================
   27. 루비 상점
   ===================================================================== */
const rbPend = {};
function lobbyRb() {
  let h = `<div class="stats"><span>💎 내 루비: <b>♦ ${RBADMIN ? '∞ (관리자)' : fmtInt(RB)}</b></span><span>😇 부활 토큰 ${S.revives}개</span></div>`;
  let grp = '';
  for (const it of RBSHOP) {
    if (it.g !== grp) { grp = it.g; h += '<h3>' + grp + '</h3>'; }
    const owned = (it.k === 'pet' && S.petOwn[it.v]) || (it.k === 'perk' && S.rbp[it.id]) || (it.k === 'weapon' && S.wepOwn[it.v]) || (it.k === 'class' && S.clsOwn[it.v]);
    h += `<div class="row"><div class="tx"><b>${esc(it.n)}</b><small>${esc(it.t)}</small></div>${owned ? '<button class="dis">✅ 보유</button>' : `<button class="rb" data-rb="${it.id}">♦ ${it.rb}</button>`}</div>`;
  }
  return h;
}
function rbBuy(id) {
  const it = RBSHOP.find(x => x.id === id);
  if (!it) return;
  if (!inFrame) { toast('플록스랜드에서만 살 수 있어요'); return; }
  if (!RBADMIN && !window.__sbxGrant && RB < it.rb) { errSfx(); toast('루비가 부족해요'); return; }
  const rq = 'z' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  rbPend[rq] = { it, t: setTimeout(() => { delete rbPend[rq]; toast('응답이 없어요. 다시 해 봐요'); }, 12000) };
  try { parent.postMessage({ type: 'sablox-spend', game: 'zombie', item: id, amount: it.rb, reqId: rq }, '*'); } catch (e) { toast('결제 실패'); }
}
function rbApply(it) {
  if (it.k === 'gem') S.gems += it.v;
  else if (it.k === 'revive') S.revives++;
  else if (it.k === 'perk') S.rbp[it.id] = 1;
  else if (it.k === 'weapon') { S.wepOwn[it.v] = 1; S.load = it.v; }
  else if (it.k === 'pet') { S.petOwn[it.v] = 1; S.pet = it.v; }
  else if (it.k === 'class') { S.clsOwn[it.v] = 1; S.cls = it.v; setupLobbyScene(); }
  bigJingle();
  banner('💎 ' + it.n, '#c4b5fd', 2200, '구입 완료!');
  checkAch();
  saveNow();
  if ($('lobby').style.display !== 'none') renderLobby();
}

/* =====================================================================
   28. 추가 재미
   ===================================================================== */

/* ---------- 미니맵 ---------- */
const mm = $('minimap');
const mmc = mm.getContext('2d');
let mmT = 0;
function drawMinimap(dt) {
  mmT -= dt;
  if (mmT > 0) return;
  mmT = .15;
  const W = mm.width, H = mm.height, s = W / (ARENA * 2 + 4);
  mmc.clearRect(0, 0, W, H);
  mmc.fillStyle = '#0009';
  mmc.beginPath();
  mmc.arc(W / 2, H / 2, W / 2, 0, Math.PI * 2);
  mmc.fill();
  mmc.save();
  mmc.beginPath();
  mmc.arc(W / 2, H / 2, W / 2 - 2, 0, Math.PI * 2);
  mmc.clip();
  // 카메라가 돌면 지도도 같이 돌아요 (위쪽 = 앞쪽)
  mmc.translate(W / 2, H / 2);
  mmc.rotate(cam.yaw);
  const tx = x => x * s, tz = z => z * s;
  mmc.fillStyle = '#ffffff22';
  for (const b of COL) if (b.hw < 20 && b.hd < 20) mmc.fillRect(tx(b.x - b.hw), tz(b.z - b.hd), b.hw * 2 * s, b.hd * 2 * s);
  mmc.fillStyle = '#f9731688';
  for (const l of LAVA) { mmc.beginPath(); mmc.arc(tx(l.x), tz(l.z), l.r * s, 0, 7); mmc.fill(); }
  mmc.strokeStyle = '#ffffff55';
  mmc.lineWidth = 1.5;
  mmc.strokeRect(tx(-ARENA), tz(-ARENA), ARENA * 2 * s, ARENA * 2 * s);
  for (const d of DROPS) {
    if (d.kind === 'coin') continue;
    mmc.fillStyle = d.kind === 'gem' ? '#22d3ee' : '#fde047';
    mmc.fillRect(tx(d.x) - 2.5, tz(d.z) - 2.5, 5, 5);
  }
  if (CRATE) { mmc.fillStyle = '#a3e635'; mmc.fillRect(tx(CRATE.x) - 3.5, tz(CRATE.z) - 3.5, 7, 7); }
  for (const z of ZS) {
    if (z.dead) continue;
    mmc.fillStyle = z.boss ? '#ef4444' : z.elite ? '#facc15' : z.golden ? '#fde047' : '#84cc16';
    const r = z.boss ? 5 : 2.2;
    mmc.beginPath();
    mmc.arc(tx(z.x), tz(z.z), r, 0, 7);
    mmc.fill();
  }
  mmc.fillStyle = '#38bdf8';
  for (const m of MERCS) if (!m.dead) mmc.fillRect(tx(m.x) - 2, tz(m.z) - 2, 4, 4);
  mmc.fillStyle = '#94a3b8';
  for (const t of TURRETS) mmc.fillRect(tx(t.x) - 2, tz(t.z) - 2, 4, 4);
  xMinimap(tx, tz);
  opMinimap(tx, tz);
  // 나
  mmc.save();
  mmc.translate(tx(P.x), tz(P.z));
  mmc.rotate(-P.aim + Math.PI);
  mmc.fillStyle = '#fff';
  mmc.beginPath();
  mmc.moveTo(0, -6);
  mmc.lineTo(4, 4);
  mmc.lineTo(-4, 4);
  mmc.closePath();
  mmc.fill();
  mmc.restore();
  mmc.restore();
}

/* ---------- 처치 알림 ---------- */
const feed = [];
function killFeed(txt, col) {
  const el = document.createElement('div');
  el.textContent = txt;
  el.style.color = col || '#fff';
  $('feed').prepend(el);
  feed.push({ el, t: 0 });
  while ($('feed').children.length > 5) $('feed').lastChild.remove();
}
function updateFeed(dt) {
  for (let i = feed.length - 1; i >= 0; i--) {
    const f = feed[i];
    f.t += dt;
    if (f.t > 4) { f.el.style.opacity = Math.max(0, 1 - (f.t - 4)); }
    if (f.t > 5) { f.el.remove(); feed.splice(i, 1); }
  }
}
// 특별한 처치만 알려줘요
function onKillExtra(z, o) {
  if (z.boss) killFeed('👑 ' + z.def.n + ' 처치!', '#fde047');
  else if (z.elite) killFeed('⭐ 정예 ' + z.def.n + ' 처치!', '#facc15');
  else if (z.golden) killFeed('💰 황금 좀비를 잡았어요!', '#fde047');
  else if (o && o.crit && Math.random() < .15) killFeed('🎯 헤드샷! ' + z.def.n, '#fca5a5');
  // 조준점 표시
  hitMark(true);
}
let hmT = 0;
function hitMark(kill) {
  const el = $('hitmark');
  el.style.opacity = 1;
  el.style.color = kill ? '#ef4444' : '#fff';
  hmT = .15;
}

/* ---------- 특별 웨이브 이벤트 ---------- */
const EVENTS = [
  { id: 'redmoon', n: '🌕 붉은 달', d: '좀비가 빨라지지만 동전이 2배!', col: '#ef4444' },
  { id: 'fog', n: '🌫️ 짙은 안개', d: '앞이 잘 안 보여요… 조심!', col: '#cbd5e1' },
  { id: 'rush', n: '🏃 질주 웨이브', d: '달리는 좀비만 잔뜩!', col: '#84cc16' },
  { id: 'golden', n: '💰 황금 좀비', d: '도망가는 황금 좀비를 잡으면 동전이 우수수!', col: '#facc15' },
  { id: 'tiny', n: '🐜 꼬마 좀비', d: '작고 빠른 좀비 떼가 와요', col: '#a3e635' },
  { id: 'giant', n: '🦍 거인 좀비', d: '모든 좀비가 크고 튼튼해요 · 동전 1.5배', col: '#f97316' }
];
let EVT = null;
function rollEvent(w) {
  EVT = null;
  if (w < 4 || w % 5 === 0 || Math.random() > .3) return null;
  EVT = pick(EVENTS);
  return EVT;
}
function applyEventOnSpawn(z) {
  if (!EVT || z.boss) return;
  ev2Spawn(z);
  if (EVT.id === 'redmoon') { z.spd *= 1.25; }
  if (EVT.id === 'tiny') { z.mesh.scale.multiplyScalar(.6); z.spd *= 1.35; z.hp *= .6; z.maxHp *= .6; z.r *= .7; }
  if (EVT.id === 'giant') { z.mesh.scale.multiplyScalar(1.5); z.hp *= 2; z.maxHp *= 2; z.r *= 1.3; z.spd *= .85; }
}
function eventStart() {
  const e = rollEvent(MT.wave);
  if (!e) { scene.fog.far = curMap().id === 'grave' ? 80 : 105; return; }
  setTimeout(() => banner(e.n, e.col, 2600, e.d), 2200);
  seeEvent(e.id);
  if (e.id === 'fog') { scene.fog.near = 6; scene.fog.far = 26; }
  if (e.id === 'rush') MT.queue = MT.queue.map(q => ({ type: 'runner', elite: q.elite }));
  if (e.id === 'golden') setTimeout(spawnGolden, 4000);
  if (e.id === 'redmoon') { scene.fog.color = new THREE.Color('#7f1d1d'); scene.background = new THREE.Color('#450a0a'); }
  ev2Start(e);
}
function eventEnd() {
  ev2End();
  if (!EVT) return;
  const M = curMap();
  scene.fog.color = new THREE.Color(M.fog);
  scene.background = new THREE.Color(M.sky);
  scene.fog.near = 38;
  scene.fog.far = M.id === 'grave' ? 80 : 105;
  EVT = null;
}
function eventCoinMul() { return (EVT && EVT.id === 'redmoon' ? 2 : EVT && EVT.id === 'giant' ? 1.5 : EVT && EVT.id === 'night' ? 1.5 : EVT && EVT.id === 'blizzard' ? 1.2 : 1) * comboMul(); }
function spawnGolden() {
  if (!MT.on || MT.state !== 'wave') return;
  const z = spawnZombie('runner', { noRise: false, minion: 1 });
  z.golden = true;
  z.hp = z.maxHp = 400 * zHpMul(MT.wave) / 2;
  z.spd *= 1.15;
  z.mesh.userData.parts.forEach(p => { p.userData.base = glowMat('#facc15', .5); p.material = p.userData.base; });
  z.fleeT = 25;
  killFeed('💰 황금 좀비가 나타났어요!', '#fde047');
}
// 황금 좀비는 도망다녀요
function updateGolden(dt) {
  for (const z of ZS) {
    if (!z.golden || z.dead) continue;
    z.fleeT -= dt;
    const dx = z.x - P.x, dz = z.z - P.z, d = Math.hypot(dx, dz) || 1;
    if (d < 14) { z.x += dx / d * z.spd * 1.3 * dt; z.z += dz / d * z.spd * 1.3 * dt; }
    if (Math.random() < .2) spark(z.x, 1.5, z.z, 0xfacc15, 1);
    if (z.fleeT <= 0) { killFeed('💨 황금 좀비가 도망갔어요…', '#d6d3d1'); puff(z.x, 1, z.z, '#fde047', 2, 1); removeZombie(z); }
  }
}

/* ---------- 보급 상자 ---------- */
let CRATE = null;
function dropCrate() {
  if (CRATE || !MT.on) return;
  let x = 0, z = 0;
  for (let k = 0; k < 20; k++) {
    x = rnd(-ARENA + 5, ARENA - 5);
    z = rnd(-ARENA + 5, ARENA - 5);
    const o = { x, z };
    pushOut(o, 1.2);
    if (Math.abs(o.x - x) + Math.abs(o.z - z) < .01 && !inLava(x, z) && d2(x, z, P.x, P.z) > 8) break;
  }
  const g = new THREE.Group();
  mesh(BOX, mat('#65a30d'), 1.6, 1.2, 1.6, 0, .6, 0, g);
  mesh(BOX, mat('#3f6212'), 1.7, .2, .3, 0, .6, 0, g);
  mesh(BOX, mat('#3f6212'), .3, .2, 1.7, 0, .6, 0, g);
  const chute = new THREE.Group();
  mesh(SPH, mat('#f8fafc'), 3.4, 1.4, 3.4, 0, 4, 0, chute);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = mesh(BOX, mat('#e5e7eb'), .04, 3, .04, a * .8, 2.4, b * .8, chute); l.rotation.z = -a * .25; l.rotation.x = b * .25; }
  g.add(chute);
  const beam = mesh(CYL, basic(0xa3e635, .25), 1.2, 40, 1.2, 0, 20, 0, g);
  g.position.set(x, 18, z);
  scene.add(g);
  CRATE = { x, z, mesh: g, chute, beam, y: 18, t: 0 };
  killFeed('📦 보급 상자가 떨어지고 있어요!', '#a3e635');
  sfx(600, .3, 'triangle', .05);
}
function updateCrate(dt) {
  if (!CRATE) return;
  const c = CRATE;
  c.t += dt;
  if (c.y > 0) { c.y = Math.max(0, c.y - dt * 5); c.mesh.position.y = c.y; c.mesh.rotation.y += dt * .5; }
  else c.chute.visible = false;
  c.beam.material.opacity = .15 + Math.sin(c.t * 4) * .1;
  if (c.y <= 0 && d2(c.x, c.z, P.x, P.z) < 2 && !P.down) openCrate();
  if (c.t > 60) { scene.remove(c.mesh); CRATE = null; }
}
function openCrate() {
  const c = CRATE;
  scene.remove(c.mesh);
  CRATE = null;
  const roll = Math.random();
  let msg;
  if (roll < .3) { const v = 300 + MT.wave * 60; addCoins(v); msg = '🪙 동전 +' + v; }
  else if (roll < .5) { MT.weps.forEach(w => { w.ammo = magOf(w); w.reserve = resOf(WMAP[w.id], w); }); MT.grenades += 2; msg = '🎒 탄약 가득 + 수류탄 2개'; }
  else if (roll < .65) { MT.armor = 100; MT.hp = MT.maxHp; msg = '🦺 방탄복 + 체력 가득'; }
  else if (roll < .8) { const pool = WEAPONS.filter(w => !w.rb && w.tier >= 2 && w.tier <= 4); const w = pick(pool); giveWeapon(w.id); msg = w.em + ' ' + w.n + '!'; }
  else if (roll < .92) { MT.gemsFound += 3; msg = '💎 보석 +3'; }
  else { dropPower(c.x, c.z); dropPower(c.x + 1.5, c.z); msg = '⭐ 파워업 2개!'; }
  boom(c.x, c.z, 3, 0xa3e635, true);
  banner('📦 보급 상자!', '#a3e635', 1800, msg);
  updateWeaponHud();
}

/* ---------- 보스 러시 모드 ---------- */
function isRush() { return S.mode === 'rush' && !OPMAP; }

/* ---------- 하루 한 번 행운의 룰렛 ---------- */
const WHEEL = [
  { n: '💎 10', k: 'gem', v: 10, w: 30, col: '#0ea5e9' },
  { n: '💎 25', k: 'gem', v: 25, w: 20, col: '#22c55e' },
  { n: '💎 50', k: 'gem', v: 50, w: 10, col: '#a855f7' },
  { n: '😇 부활', k: 'revive', v: 1, w: 6, col: '#facc15' },
  { n: '💎 100', k: 'gem', v: 100, w: 4, col: '#ef4444' },
  { n: '⭐ 경험치', k: 'xp', v: 300, w: 20, col: '#f97316' },
  { n: '🎨 위장', k: 'camo', v: 1, w: 8, col: '#14b8a6' },
  { n: '♦ 2', k: 'rb', v: 2, w: 2, col: '#8b5cf6' }
];
let wheelAng = 0, wheelSpin = null;
function openWheel() {
  openPanel('Wheel');
  drawWheel();
  const can = S.wheelDay !== today();
  $('wheelBtn').disabled = !can;
  $('wheelBtn').textContent = can ? '🎡 돌리기! (오늘 무료)' : '내일 또 돌릴 수 있어요';
  $('wheelRes').textContent = '';
}
function drawWheel() {
  const c = $('wheelCv'), x = c.getContext('2d'), W = c.width, R = W / 2 - 6;
  x.clearRect(0, 0, W, W);
  const n = WHEEL.length;
  for (let i = 0; i < n; i++) {
    const a0 = wheelAng + i / n * Math.PI * 2, a1 = a0 + Math.PI * 2 / n;
    x.fillStyle = WHEEL[i].col;
    x.beginPath();
    x.moveTo(W / 2, W / 2);
    x.arc(W / 2, W / 2, R, a0, a1);
    x.closePath();
    x.fill();
    x.strokeStyle = '#fff';
    x.lineWidth = 3;
    x.stroke();
    x.save();
    x.translate(W / 2, W / 2);
    x.rotate((a0 + a1) / 2);
    x.fillStyle = '#fff';
    x.font = 'bold 17px system-ui';
    x.textAlign = 'right';
    x.fillText(WHEEL[i].n, R - 10, 6);
    x.restore();
  }
  x.fillStyle = '#fff';
  x.beginPath();
  x.arc(W / 2, W / 2, 18, 0, 7);
  x.fill();
  // 바늘 (위쪽)
  x.fillStyle = '#ef4444';
  x.beginPath();
  x.moveTo(W / 2 - 12, 2);
  x.lineTo(W / 2 + 12, 2);
  x.lineTo(W / 2, 30);
  x.closePath();
  x.fill();
}
function spinWheel() {
  if (S.wheelDay === today() || wheelSpin) return;
  S.wheelDay = today();
  const res = wpick(WHEEL, w => w.w);
  const idx = WHEEL.indexOf(res), n = WHEEL.length;
  // 바늘은 위(-π/2)에 있어요
  const target = -Math.PI / 2 - (idx + .5) / n * Math.PI * 2;
  const start = wheelAng;
  let end = target;
  while (end < start + Math.PI * 8) end += Math.PI * 2;
  wheelSpin = { t: 0, start, end, res };
  $('wheelBtn').disabled = true;
  saveNow();
}
function updateWheel(dt) {
  if (!wheelSpin) return;
  wheelSpin.t += dt / 3.5;
  const k = Math.min(1, wheelSpin.t);
  wheelAng = lerp(wheelSpin.start, wheelSpin.end, 1 - Math.pow(1 - k, 3));
  drawWheel();
  if (Math.random() < .3) sfx(900, .02, 'square', .02);
  if (k >= 1) {
    const r = wheelSpin.res;
    wheelSpin = null;
    let msg = r.n;
    if (r.k === 'gem') S.gems += r.v;
    else if (r.k === 'revive') S.revives += r.v;
    else if (r.k === 'xp') addXp(r.v);
    else if (r.k === 'rb') award(r.v);
    else if (r.k === 'camo') {
      const left = CAMOS.filter(c => !S.camoOwn[c.id]);
      if (left.length) { const c = left[0]; S.camoOwn[c.id] = 1; msg = '🎨 ' + c.n + ' 위장 해금!'; }
      else { S.gems += 50; msg = '💎 50 (위장을 모두 가졌어요)'; }
    }
    $('wheelRes').textContent = '🎉 ' + msg;
    bigJingle();
    saveNow();
    renderLobby();
    $('wheelBtn').textContent = '내일 또 돌릴 수 있어요';
  }
}
$('wheelBtn').onclick = spinWheel;

/* ---------- 매 프레임 ---------- */
let crateWave = 0;
function updateExtras(dt) {
  drawMinimap(dt);
  updateFeed(dt);
  updateGolden(dt);
  updateCrate(dt);
  hmT -= dt;
  if (hmT <= 0) $('hitmark').style.opacity = 0;
  // 조준점 (컴퓨터)
  if (fpOn()) {
    const c = $('cross');
    c.style.display = 'block';
    c.style.left = '50%';
    c.style.top = '50%';
  } else if (!isTouch && mouse.has) {
    const c = $('cross');
    c.style.display = 'block';
    c.style.left = mouse.x + 'px';
    c.style.top = mouse.y + 'px';
  }
  // 준비 시간에 보급 상자
  if (MT.state === 'prep' && MT.wave > 0 && MT.wave % 2 === 0 && crateWave !== MT.wave) { crateWave = MT.wave; dropCrate(); }
}

/* =====================================================================
   29. 더 많은 재미 — 펫 · 패스 · 무기 강화 · 코드 · 연속 처치 보상 · 오늘의 도전
   ===================================================================== */

/* ---------- 동료 펫 ---------- */
const PETS = [
  { id: 'dog', n: '용감한 강아지', em: '🐶', d: '좀비를 물어요 (근접)', gem: 150, dmg: 30, rate: .6, range: 2.2, spd: 9, col: '#a16207', col2: '#fde68a' },
  { id: 'cat', n: '로봇 고양이', em: '🐱', d: '눈에서 레이저를 쏴요', gem: 300, dmg: 18, rate: .35, range: 12, spd: 8, col: '#94a3b8', col2: '#22d3ee', laser: 1 },
  { id: 'owl', n: '부엉이 정찰병', em: '🦉', d: '하늘에서 정예 좀비를 찾아 공격 · 동전 +10%', gem: 450, dmg: 40, rate: .9, range: 16, spd: 10, col: '#78350f', col2: '#fbbf24', fly: 1, coin: .1 },
  { id: 'dino', n: '아기 공룡', em: '🦖', d: '불을 뿜어 여러 마리를 태워요', gem: 700, dmg: 14, rate: .25, range: 7, spd: 8, col: '#16a34a', col2: '#bbf7d0', fire: 1 },
  { id: 'ghost', n: '꼬마 유령', em: '👻', d: '좀비를 얼려서 멈추게 해요', gem: 900, dmg: 22, rate: .7, range: 10, spd: 9, col: '#e0e7ff', col2: '#818cf8', fly: 1, freeze: 1 },
  { id: 'dragon', n: '황금 드래곤', em: '🐲', d: '불덩이 폭발 · 모든 능력 최강', rb: 1, dmg: 60, rate: .8, range: 14, spd: 11, col: '#facc15', col2: '#f97316', fly: 1, splash: 3 }
];
const PMAP = {};
PETS.forEach(p => { PMAP[p.id] = p; });
let PET = null;
function buildPetMesh(p) {
  const g = new THREE.Group();
  const u = { legs: [], wings: [] };
  if (p.id === 'dog' || p.id === 'cat' || p.id === 'dino') {
    const body = mesh(BOX, mat(p.col), .7, .55, 1.1, 0, .6, 0, g);
    void body;
    const head = mesh(BOX, mat(p.col), .55, .5, .5, 0, .95, -.65, g);
    u.head = head;
    if (p.id === 'dog') { mesh(BOX, mat(p.col2), .3, .25, .3, 0, .85, -.95, g); mesh(BOX, mat('#111'), .1, .1, .05, 0, .92, -1.1, g); for (const s of [-1, 1]) mesh(BOX, mat('#78350f'), .15, .35, .1, s * .3, 1.1, -.6, g); }
    if (p.id === 'cat') { for (const s of [-1, 1]) { mesh(CON, mat(p.col), .2, .3, .2, s * .18, 1.3, -.65, g); mesh(BOX, glowMat(p.col2, 1), .1, .08, .05, s * .13, 1.0, -.91, g); } }
    if (p.id === 'dino') { mesh(BOX, mat(p.col), .45, .35, .5, 0, .9, -1.05, g); for (let i = 0; i < 3; i++) mesh(CON, mat(p.col2), .18, .25, .18, 0, .98 + 0, .3 - i * .35, g).position.y = .98; }
    for (const s of [-1, 1]) for (const f of [-1, 1]) {
      const l = mesh(BOX, mat(p.col), .18, .4, .18, s * .25, .4, f * .35, g);
      l.geometry = LIMB;
      l.position.y = .45;
      u.legs.push(l);
    }
    const tail = mesh(BOX, mat(p.col), .12, .12, .6, 0, .8, .75, g);
    tail.rotation.x = -.6;
    u.tail = tail;
    for (const s of [-1, 1]) if (p.id !== 'cat') mesh(BOX, mat('#111'), .08, .08, .05, s * .14, 1.02, -.91, g);
  } else if (p.id === 'owl') {
    mesh(SPH, mat(p.col), .8, 1, .8, 0, 0, 0, g);
    mesh(SPH, mat('#fde68a'), .55, .6, .3, 0, -.05, -.3, g);
    for (const s of [-1, 1]) { mesh(SPH_LO, mat('#fff'), .28, .28, .1, s * .17, .22, -.38, g); mesh(SPH_LO, mat('#111'), .12, .12, .05, s * .17, .22, -.44, g); const w = mesh(BOX, mat(p.col), .1, .6, .5, s * .45, 0, 0, g); u.wings.push(w); }
    mesh(CON, mat(p.col2), .12, .18, .12, 0, .08, -.44, g).rotation.x = Math.PI;
  } else if (p.id === 'ghost') {
    mesh(SPH, ghostMat(p.col), .9, 1, .9, 0, 0, 0, g);
    mesh(CON, ghostMat(p.col), .9, .7, .9, 0, -.6, 0, g).rotation.x = Math.PI;
    for (const s of [-1, 1]) mesh(SPH_LO, basic(0x312e81), .15, .2, .05, s * .17, .1, -.44, g);
  } else {
    mesh(BOX, mat(p.col), .8, .7, 1.4, 0, 0, 0, g);
    const head = mesh(BOX, mat(p.col), .6, .55, .7, 0, .35, -.9, g);
    u.head = head;
    for (const s of [-1, 1]) { mesh(BOX, glowMat('#ef4444', 1), .1, .1, .05, s * .17, .42, -1.26, g); mesh(CON, mat('#fff'), .1, .3, .1, s * .2, .75, -.8, g); const w = mesh(BOX, mat(p.col2), 1.4, .08, .8, s * .9, .2, 0, g); u.wings.push(w); }
    mesh(BOX, mat(p.col), .25, .25, .9, 0, .05, 1.05, g);
  }
  g.userData = u;
  scene.add(g);
  return g;
}
function spawnPet() {
  if (PET) { scene.remove(PET.mesh); PET = null; }
  const p = PMAP[S.pet];
  if (!p) return;
  const lv = S.petLv[p.id] | 0;
  PET = { def: p, lv, x: P.x + 2, z: P.z + 2, y: 0, mesh: buildPetMesh(p), cd: 0, t: 0, face: 0, tg: null };
  const tag = label(p.em + ' ' + p.n + (lv ? ' Lv.' + (lv + 1) : ''), '#fde68a', .4);
  tag.position.y = p.fly ? 1.2 : 1.7;
  PET.mesh.add(tag);
}
function petDmg() { return PET.def.dmg * (1 + PET.lv * .25) * (1 + MT.wave * .05); }
function updatePet(dt) {
  if (!PET) return;
  const p = PET, d = p.def;
  p.t += dt;
  // 목표 찾기 (부엉이는 정예/보스 먼저)
  let best = null, bd = d.range + 6;
  for (const z of ZS) {
    if (z.dead || z.spawnT > 0) continue;
    const dd = d2(z.x, z.z, p.x, p.z) - (d.id === 'owl' && (z.elite || z.boss) ? 8 : 0);
    if (dd < bd && d2(z.x, z.z, P.x, P.z) < 18) { bd = dd; best = z; }
  }
  p.tg = best;
  let gx, gz;
  if (best && !d.fly && d.range < 4) { gx = best.x; gz = best.z; }
  else if (best) { const a = Math.atan2(best.x - P.x, best.z - P.z); gx = P.x + Math.sin(a) * 2.5; gz = P.z + Math.cos(a) * 2.5; }
  else { gx = P.x + Math.sin(p.t * .5) * 2.4; gz = P.z + Math.cos(p.t * .5) * 2.4; }
  const dx = gx - p.x, dz = gz - p.z, dd = Math.hypot(dx, dz);
  const moving = dd > .6;
  if (moving) {
    const sp = Math.min(d.spd, dd * 3);
    p.x += dx / dd * sp * dt;
    p.z += dz / dd * sp * dt;
    p.face = Math.atan2(dx, dz);
  }
  // 너무 멀어지면 순간이동
  if (d2(p.x, p.z, P.x, P.z) > 25) { p.x = P.x + 1; p.z = P.z + 1; }
  if (!d.fly) { const o = { x: p.x, z: p.z }; pushOut(o, .4); p.x = o.x; p.z = o.z; }
  p.y = d.fly ? 2.6 + Math.sin(p.t * 3) * .3 : Math.abs(Math.sin(p.t * 10)) * (moving ? .15 : 0);
  // 공격
  p.cd -= dt;
  if (best && p.cd <= 0 && d2(best.x, best.z, p.x, p.z) <= d.range + best.r) {
    p.cd = d.rate;
    p.face = Math.atan2(best.x - p.x, best.z - p.z);
    const dmg = petDmg();
    if (d.splash) {
      const b = mesh(SPH_LO, basic(0xf97316), .6, .6, .6, p.x, p.y, p.z);
      FX.push({ mesh: b, t: 0, life: .3, sx: p.x, sy: p.y, sz: p.z, tx: best.x, tz: best.z, upd: (f, t) => { const k = t / .3; f.mesh.position.set(lerp(f.sx, f.tx, k), lerp(f.sy, 1, k), lerp(f.sz, f.tz, k)); } });
      const tx = best.x, tz = best.z;
      setTimeout(() => { if (MT.on) explodeAt(tx, tz, d.splash, dmg, 'pet', 0xf97316, { safe: 1 }); }, 300);
    } else if (d.fire) {
      for (const z of ZS) if (!z.dead && d2(z.x, z.z, p.x, p.z) < d.range && Math.abs(angDiff(p.face, Math.atan2(z.x - p.x, z.z - p.z))) < .5) { hitZombie(z, dmg, { src: 'pet', noFlash: 1 }); z.burnT = 2; z.burnD = dmg * .5; }
      for (let i = 0; i < 3; i++) particle(p.x, p.y + .9, p.z, pick([0xf97316, 0xfacc15]), .3, .4, Math.sin(p.face + rnd(-.3, .3)) * 12, rnd(0, 1), Math.cos(p.face + rnd(-.3, .3)) * 12, 0);
    } else {
      hitZombie(best, dmg, { src: 'pet' });
      if (d.laser) tracer(p.x, p.y + 1, p.z, best.x, 1.2, best.z, '#22d3ee', .06, .08);
      if (d.fly && !d.freeze) tracer(p.x, p.y, p.z, best.x, 1.2, best.z, '#fbbf24', .08, .1);
      if (d.freeze && !best.boss) { best.frozen = 1.2; best.mesh.userData.parts.forEach(q => { q.material = FROZEN; }); tracer(p.x, p.y, p.z, best.x, 1.2, best.z, '#a5b4fc', .1, .15); }
      if (d.id === 'dog') { best.kvx += Math.sin(p.face) * 3; best.kvz += Math.cos(p.face) * 3; }
    }
  }
  // 그리기
  const m = p.mesh, u = m.userData;
  m.position.set(p.x, p.y, p.z);
  m.rotation.y = p.face + Math.PI;
  u.legs.forEach((l, i) => { l.rotation.x = moving ? Math.sin(p.t * 14 + i * 1.6) * .6 : 0; });
  u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(p.t * 12) * .5; });
  if (u.tail) u.tail.rotation.y = Math.sin(p.t * 8) * .5;
}
function lobbyPets() {
  let h = '<p class="hint">펫은 매 판 함께 싸워요. 💎 보석으로 레벨을 올리면 더 강해져요 (레벨당 피해 +25%).</p>';
  for (const p of PETS) {
    const own = S.petOwn[p.id], lv = S.petLv[p.id] | 0, eq = S.pet === p.id;
    const upC = 80 * (lv + 1) * (lv + 1);
    let btn;
    if (!own) btn = p.rb ? `<button class="rb" data-rb="p_${p.id}">♦ 400</button>` : `<button data-petbuy="${p.id}" class="${S.gems < p.gem ? 'dis' : ''}">💎 ${p.gem}</button>`;
    else btn = `<button data-petEq="${p.id}" class="${eq ? 'eq' : ''}">${eq ? '✅ 함께' : '데려가기'}</button>${lv < 4 ? `<button data-petup="${p.id}" class="${S.gems < upC ? 'dis' : ''}">⬆️ 💎 ${upC}</button>` : '<button class="dis">MAX</button>'}`;
    h += `<div class="row"><div class="em">${p.em}</div><div class="tx"><b>${esc(p.n)}${own ? ' <small>Lv.' + (lv + 1) + '/5</small>' : ''}</b><small>${esc(p.d)}</small></div>${btn}</div>`;
  }
  if (S.pet) h += `<button class="btn" data-petEq="">펫 없이 하기</button>`;
  return h;
}
function bindPets(root) {
  root.querySelectorAll('[data-petbuy]').forEach(b => { b.onclick = () => {
    const p = PMAP[b.dataset.petbuy];
    if (S.gems < p.gem) { errSfx(); toast('💎 보석이 부족해요'); return; }
    S.gems -= p.gem;
    S.petOwn[p.id] = 1;
    S.pet = p.id;
    jingle();
    toast(p.em + ' ' + p.n + ' 입양!');
    saveNow();
    renderLobby();
  }; });
  root.querySelectorAll('[data-peteq]').forEach(b => { b.onclick = () => { S.pet = b.dataset.peteq; saveNow(); renderLobby(); }; });
  root.querySelectorAll('[data-petup]').forEach(b => { b.onclick = () => {
    const id = b.dataset.petup, lv = S.petLv[id] | 0, c = 80 * (lv + 1) * (lv + 1);
    if (lv >= 4) return;
    if (S.gems < c) { errSfx(); toast('💎 보석이 부족해요'); return; }
    S.gems -= c;
    S.petLv[id] = lv + 1;
    jingle();
    saveNow();
    renderLobby();
  }; });
}

/* ---------- 생존 패스 (30단계) ---------- */
const PASS = [];
for (let i = 1; i <= 30; i++) {
  let r;
  if (i % 10 === 0) r = { k: 'title', v: ['🎖️ 패스 1단', '🏵️ 패스 2단', '👑 패스 마스터'][i / 10 - 1], n: '칭호' };
  else if (i % 5 === 0) r = { k: 'camo', n: '위장 해금' };
  else if (i % 3 === 0) r = { k: 'revive', v: 1, n: '😇 부활 토큰' };
  else r = { k: 'gem', v: 10 + i * 3, n: '💎 ' + (10 + i * 3) };
  PASS.push(Object.assign({ tier: i, need: 400 + i * 120 }, r));
}
function passTier() {
  let xp = S.passXp | 0, t = 0;
  for (const p of PASS) { if (xp >= p.need) { xp -= p.need; t++; } else break; }
  return { t, xp };
}
function addPassXp(n) {
  const before = passTier().t;
  S.passXp = (S.passXp | 0) + n;
  const after = passTier().t;
  if (after > before) setTimeout(() => toast('🎟️ 생존 패스 ' + after + '단계! 로비에서 보상을 받아요', 2600), 1600);
}
function claimPass(i) {
  const p = PASS[i];
  if (!p || S.passGot[i] || passTier().t <= i) return;
  S.passGot[i] = 1;
  if (p.k === 'gem') S.gems += p.v;
  else if (p.k === 'revive') S.revives += p.v;
  else if (p.k === 'title') { S.titles[p.v] = 1; S.title = p.v; setNameTag(); }
  else if (p.k === 'camo') { const c = CAMOS.find(x => !S.camoOwn[x.id]); if (c) S.camoOwn[c.id] = 1; else S.gems += 80; }
  jingle();
  saveNow();
  renderLobby();
}
function lobbyPass() {
  const { t, xp } = passTier();
  const nx = PASS[t];
  let h = `<div class="stats"><span>🎟️ ${t} / 30단계</span>${nx ? `<span>다음까지 ${fmtInt(nx.need - xp)} 경험치</span>` : '<span>🎉 모두 완료!</span>'}</div>`;
  if (nx) h += `<div class="row"><div class="tx"><div class="bar"><b style="width:${clamp(xp / nx.need * 100, 0, 100)}%"></b></div></div></div>`;
  h += '<p class="hint">판이 끝날 때 받는 경험치로 단계가 올라요.</p><div class="agrid">';
  PASS.forEach((p, i) => {
    const got = S.passGot[i], ok = t > i;
    h += `<div class="ac ${ok ? '' : 'lock'}" ${ok && !got ? `data-pass="${i}"` : ''}><div class="e">${got ? '✅' : p.k === 'gem' ? '💎' : p.k === 'revive' ? '😇' : p.k === 'title' ? '🏷️' : '🎨'}</div><b>${i + 1}단계</b><small>${esc(p.k === 'title' ? p.v : p.n)}${ok && !got ? '<br><b style="color:#fde047">받기!</b>' : ''}</small></div>`;
  });
  return h + '</div>';
}

/* ---------- 무기 영구 강화 (보석) ---------- */
const wUpLv = id => S.wUp[id] | 0;
const wUpCost = (id, lv) => Math.floor((30 + WMAP[id].tier * 25) * Math.pow(1.7, lv));
function wUpHtml(w) {
  const lv = wUpLv(w.id);
  if (!S.wepOwn[w.id]) return '';
  return `<h3>🔧 무기 강화 (피해 +10% / 단계)</h3><div class="row"><div class="tx"><b>${esc(w.n)} +${lv}</b><div class="pips">${Array.from({ length: 5 }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>${lv >= 5 ? '<button class="dis">MAX</button>' : `<button data-wup="${w.id}" class="${S.gems < wUpCost(w.id, lv) ? 'dis' : ''}">💎 ${wUpCost(w.id, lv)}</button>`}</div>`;
}
function bindWUp(root) {
  root.querySelectorAll('[data-wup]').forEach(b => { b.onclick = () => {
    const id = b.dataset.wup, lv = wUpLv(id), c = wUpCost(id, lv);
    if (lv >= 5) return;
    if (S.gems < c) { errSfx(); toast('💎 보석이 부족해요'); return; }
    S.gems -= c;
    S.wUp[id] = lv + 1;
    jingle();
    saveNow();
    renderLobby();
  }; });
}

/* ---------- 코드 ---------- */
const CODES = {
  FloxLand: { n: '💎 50 보석', f: () => { S.gems += 50; } },
  ZOMBIE: { n: '😇 부활 토큰 1개', f: () => { S.revives++; } },
  BRAINS: { n: '🎨 위장 하나', f: () => { const c = CAMOS.find(x => !S.camoOwn[x.id]); if (c) S.camoOwn[c.id] = 1; else S.gems += 50; } },
  ARENA: { n: '⭐ 경험치 500', f: () => { addXp(500); } },
  RAYGUN: { n: '💎 30 보석', f: () => { S.gems += 30; } },
  SURVIVE: { n: '🎟️ 패스 경험치 800', f: () => { addPassXp(800); } }
};
function redeemCode(txt) {
  const k = String(txt || '').trim().toUpperCase();
  if (!k) return;
  const c = CODES[k];
  if (!c) { errSfx(); toast('❌ 없는 코드예요'); return; }
  if (S.codes[k]) { toast('이미 사용한 코드예요'); return; }
  S.codes[k] = 1;
  c.f();
  bigJingle();
  toast('🎁 코드 보상: ' + c.n, 2600);
  saveNow();
  renderLobby();
}

/* ---------- 연속 처치 보상 (한 판) ---------- */
const STREAKS = [
  { n: 15, em: '📡', t: '레이더', d: '30초 동안 미니맵에 파워업이 깜빡여요 + 동전 300', f: () => { addCoins(300); } },
  { n: 30, em: '🚁', t: '지원 헬기', d: '헬기가 좀비를 쏴 줘요!', f: () => supportHeli() },
  { n: 60, em: '☢️', t: '전술 핵', d: '모든 일반 좀비 처치!', f: () => usePower(POWERUPS[0]) }
];
function checkStreak() {
  for (const s of STREAKS) {
    if (MT.combo === s.n) {
      banner(s.em + ' ' + s.t + '!', '#38bdf8', 1800, s.n + ' 연속 처치 보상');
      s.f();
    }
  }
}
let HELI = null;
function supportHeli() {
  if (HELI) { HELI.life += 15; return; }
  const g = new THREE.Group();
  mesh(BOX, mat('#365314'), 1.6, 1.2, 3.4, 0, 0, 0, g);
  mesh(BOX, mat('#93c5fd'), 1.4, .7, 1, 0, .2, -1.4, g);
  mesh(BOX, mat('#365314'), .4, .4, 3, 0, .2, 2.8, g);
  const rot = mesh(BOX, mat('#111827'), 7, .06, .3, 0, .8, 0, g);
  scene.add(g);
  HELI = { mesh: g, rot, t: 0, life: 15, cd: 0 };
}
function updateHeli(dt) {
  if (!HELI) return;
  const h = HELI;
  h.t += dt;
  h.rot.rotation.y += dt * 30;
  const a = h.t * .6;
  h.mesh.position.set(P.x + Math.cos(a) * 9, 9, P.z + Math.sin(a) * 9);
  h.mesh.rotation.y = -a;
  h.cd -= dt;
  if (h.cd <= 0) {
    const alive = ZS.filter(z => !z.dead && z.spawnT <= 0 && d2(z.x, z.z, P.x, P.z) < 26);
    if (alive.length) {
      h.cd = .12;
      const z = pick(alive);
      const p = h.mesh.position;
      tracer(p.x, p.y, p.z, z.x, 1, z.z, '#fde68a', .08, .06);
      hitZombie(z, 30 + MT.wave * 3, { src: 'heli', noFlash: Math.random() < .5 });
    }
  }
  if (h.t > h.life) { scene.remove(h.mesh); HELI = null; }
}

/* ---------- 오늘의 도전 ---------- */
function dailyChallenge() {
  const d = today();
  let hsh = 0;
  for (const ch of d) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
  const maps = MAPS.filter(m => mapOpen(m));
  return {
    day: d,
    map: maps[hsh % maps.length].id,
    wep: WEAPONS.filter(w => !w.rb && !w.melee)[hsh % 18].id,
    goal: 8 + hsh % 5
  };
}
function lobbyChallenge() {
  const c = dailyChallenge();
  const M = MAPS.find(m => m.id === c.map), w = WMAP[c.wep];
  const done = S.chDone === c.day;
  return `<div class="detail" style="margin-top:10px"><h3>🗓️ 오늘의 도전</h3><p class="hint">${M.em} ${esc(M.n)}에서 ${w.em} ${esc(w.n)}만 가지고 <b>${c.goal}웨이브</b> 버티기!<br>성공하면 💎 120 + ♦ 3</p>
    ${done ? '<button class="btn" disabled>✅ 오늘 도전 완료!</button>' : '<button class="btn p" id="chStart">🗓️ 도전하기</button>'}</div>
    <button class="btn" id="prStart">🎯 연습장 (무기 시험하기)</button>`;
}
function startChallenge() {
  const c = dailyChallenge();
  S.map = c.map;
  CH = c;
  startMatch();
  MT.weps = [newWep(c.wep)];
  MT.cur = 0;
  MT.challenge = c;
  setGunModel();
  updateWeaponHud();
  banner('🗓️ 오늘의 도전', '#c4b5fd', 2400, c.goal + '웨이브 버티기!');
}
let CH = null;
function challengeCheck() {
  const c = MT.challenge;
  if (!c || MT.chOk) return;
  if (MT.wave >= c.goal && MT.state === 'prep') {
    MT.chOk = true;
    S.chDone = c.day;
    S.gems += 120;
    award(3);
    bigJingle();
    banner('🗓️ 도전 성공!', '#fde047', 3000, '💎 120 + ♦ 3');
    saveNow();
  }
}
// 도전 중에는 상점에서 무기를 못 사요
function challengeBlocksWeapons() { return !!(MT.challenge); }

/* ---------- 매 프레임 (추가) ---------- */
function updateMore(dt) {
  updatePet(dt);
  updateHeli(dt);
  challengeCheck();
  updatePractice(dt);
  ev2Update(dt);
  xUpdate(dt);
  updateWarfare(dt);
  showTip();
}
function clearMore() {
  if (PET) { scene.remove(PET.mesh); PET = null; }
  if (HELI) { scene.remove(HELI.mesh); HELI = null; }
}

/* =====================================================================
   30-1. 좀비 도감 · 기록 · 팁 · 연습장
   ===================================================================== */

/* ---------- 좀비 도감 ---------- */
const ZINFO = {
  walker: '가장 흔한 좀비. 느리지만 떼로 몰려와요.',
  runner: '아주 빨라요! 멀리서부터 미리 쏴요.',
  crawler: '땅을 기어 와서 잘 안 보여요.',
  brute: '체력이 많고 세게 때려서 밀려나요.',
  boomer: '가까이 오면 펑! 멀리서 터뜨리면 다른 좀비도 다쳐요.',
  spitter: '멀리서 독침을 뱉어요. 맞으면 중독돼요.',
  armored: '갑옷 때문에 일반 총알 피해가 줄어요. 관통/폭발 무기가 좋아요.',
  toxic: '죽으면 독 웅덩이가 생겨요. 가까이 가지 마요!',
  leaper: '멀리서 한 번에 뛰어들어요.',
  screamer: '비명을 지르면 주변 좀비가 빨라져요. 먼저 잡아요!',
  ice: '맞으면 느려져요.',
  fire: '맞으면 불이 붙어요. 파이로는 괜찮아요.',
  ghost: '반투명해서 총알이 가끔 빗나가요. 폭발 무기는 잘 맞아요.',
  summoner: '좀비를 불러내요. 제일 먼저 처치해요!',
  titan: '땅을 내려쳐서 충격파를 만들어요. ⚠️가 보이면 멀리 피해요!',
  king: '충격파 + 부하 좀비 소환. 부하를 정리하면서 싸워요.',
  spider: '거미줄로 느리게 만들어요. 계속 움직이며 피해요.',
  scientist: '독약 병을 던져요. 보라색 웅덩이를 피해요.',
  dragon: '하늘을 날며 불을 뿜어요. 지나간 자리에 불길이 남아요.'
};
function dexAdd(z) {
  const id = z.def.id;
  S.zdex[id] = (S.zdex[id] | 0) + 1;
  const n = S.zdex[id];
  if (n === 1) setTimeout(() => killFeed('📖 새 좀비 발견: ' + (z.def.em || '🧟') + ' ' + z.def.n, '#a5f3fc'), 200);
  if (n === 100 && !z.boss) { S.gems += 15; killFeed('📖 ' + z.def.n + ' 100마리! 💎 +15', '#67e8f9'); }
  if (n === 5 && z.boss) { S.gems += 50; killFeed('📖 ' + z.def.n + ' 5번 처치! 💎 +50', '#67e8f9'); }
}
function lobbyDex() {
  const all = Object.values(ZOMBIES).concat(BOSSES);
  const found = all.filter(z => S.zdex[z.id]).length;
  let h = `<div class="stats"><span>📖 ${found} / ${all.length} 발견</span></div><p class="hint">좀비를 100마리(보스는 5번) 잡으면 💎 보석 보상!</p>`;
  for (const z of all) {
    const n = S.zdex[z.id] | 0;
    const isB = BOSSES.includes(z);
    const goal = isB ? 5 : 100;
    h += `<div class="row ${n ? '' : 'lockrow'}"><div class="em" style="background:${n ? z.col : '#334155'};border-radius:12px">${n ? (z.em || '🧟') : '❓'}</div><div class="tx"><b>${n ? esc(z.n) : '???'}${isB ? ' 👑' : ''}</b><small>${n ? esc(ZINFO[z.id] || '') + affinityText(z.id) : (isB ? '보스 웨이브에서 만나요' : (z.from || 1) + '웨이브부터 나와요')}</small>${n ? `<div class="bar"><b style="width:${clamp(n / goal * 100, 0, 100)}%"></b></div><small>${fmtInt(n)}마리 처치${n >= goal ? ' ✅' : ''}</small>` : ''}</div></div>`;
  }
  return h;
}

/* ---------- 기록 ---------- */
function lobbyStats() {
  const topW = Object.entries(S.mastery).sort((a, b) => b[1] - a[1]).slice(0, 5);
  let h = `<div class="stats"><span>🧟 ${fmtInt(S.kills)}</span><span>👑 ${fmtInt(S.boss)}</span><span>🎯 치명타 ${fmtInt(S.crits)}</span><span>💀 쓰러짐 ${fmtInt(S.deaths)}</span><span>🎮 ${fmtInt(S.games)}판</span><span>🪙 ${fmtInt(S.coinsTotal)}</span><span>⏱️ ${fmtTime(S.playT)}</span></div><h3>🗺️ 경기장 기록</h3>`;
  for (const m of MAPS) h += `<div class="row"><div class="em">${m.em}</div><div class="tx"><b>${esc(m.n)}</b><small>${mapOpen(m) ? '최고 ' + (S.best[m.id] | 0) + '웨이브' : '🔒 잠김'}</small></div></div>`;
  h += '<h3>🔫 가장 많이 쓴 무기</h3>';
  if (!topW.length) h += '<p class="hint">아직 기록이 없어요</p>';
  for (const [id, n] of topW) {
    const w = WMAP[id];
    if (!w) continue;
    h += `<div class="row"><div class="em">${w.em}</div><div class="tx"><b>${esc(w.n)}</b><small>${fmtInt(n)} 처치 · 숙련 Lv.${mastLv(id)}</small></div></div>`;
  }
  h += lobbyDiffRecords();
  h += lobbyHistory();
  h += lobbyEventDex();
  return h;
}

/* ---------- 준비 시간 팁 ---------- */
const TIPS = [
  '💡 갑옷 좀비에게는 저격총 · 레일건 같은 관통 무기가 좋아요',
  '💡 폭발 좀비는 멀리서 쏘면 주변 좀비까지 함께 터져요',
  '💡 보스의 ⚠️ 표시가 보이면 대시(💨)로 피해요',
  '💡 무기 강화(⚡)는 상점 → 아이템에서 할 수 있어요',
  '💡 미스터리 박스에서 레이건이 나올 수도 있어요!',
  '💡 포탑과 바리케이드로 입구를 막아 봐요',
  '💡 근접 무기로 잡으면 동전을 1.5배 받아요',
  '💡 안 맞고 웨이브를 깨면 보너스 동전 +200',
  '💡 네크로맨서와 비명 좀비는 먼저 잡는 게 좋아요',
  '💡 용암 위에서는 불에 타요! (파이로는 조금만 아파요)',
  '💡 짝수 웨이브가 끝나면 📦 보급 상자가 떨어져요',
  '💡 연속 처치 30번이면 🚁 지원 헬기가 와요',
  '💡 펫은 로비의 🐶 펫 탭에서 데려갈 수 있어요',
  '💡 준비 시간에 ⏩ 바로 시작을 누르면 남은 시간만큼 동전을 받아요',
  '💡 황금 좀비는 도망다녀요. 빠른 무기로 잡아요!',
  '💡 붉은 달 웨이브는 동전이 2배예요',
  '💡 냉동 광선을 오래 쏘면 좀비가 꽁꽁 얼어요',
  '💡 테슬라 건 번개는 여러 좀비에게 튕겨 가요',
  '💡 의무병은 체력이 빨리 돌아와요',
  '💡 엔지니어는 포탑을 5개까지 놓을 수 있어요',
  '💡 닌자의 순간이동 베기는 지나가는 길의 좀비를 모두 베어요',
  '💡 수류탄은 3웨이브마다 1개씩 보급돼요',
  '💡 오늘의 도전을 깨면 💎 120 + ♦ 3!',
  '💡 하루 한 번 🎡 행운의 룰렛을 무료로 돌릴 수 있어요',
  '💡 로비 ⚙️ 설정에서 코드를 입력해 봐요'
];
let tipShown = -1;
function showTip() {
  if (!MT.on || MT.state !== 'prep' || tipShown === MT.wave) return;
  tipShown = MT.wave;
  const el = $('tip');
  el.textContent = pick(TIPS);
  el.style.opacity = 1;
  setTimeout(() => { el.style.opacity = 0; }, 6000);
}

/* ---------- 연습장 (과녁 좀비) ---------- */
function startPractice() {
  S.mode = 'normal';
  startMatch();
  MT.practice = true;
  MT.coins = 99999;
  MT.state = 'practice';
  MT.prepT = 0;
  banner('🎯 연습장', '#a5f3fc', 2400, '무기를 마음껏 시험해 봐요 · ⏸️ 메뉴에서 나가요');
  for (let i = 0; i < 6; i++) spawnDummy(i);
}
function spawnDummy(i) {
  const a = i / 6 * Math.PI * 2;
  const z = spawnZombie(i % 3 === 2 ? 'brute' : i % 3 === 1 ? 'armored' : 'walker', { at: { x: Math.cos(a) * 12, z: Math.sin(a) * 12 }, noRise: true, minion: 1 });
  z.dummy = true;
  z.spd = 0;
  z.hp = z.maxHp = 5000;
  z.dmg = 0;
}
function updatePractice(dt) {
  if (!MT.practice) return;
  MT.hp = MT.maxHp;
  // 과녁 좀비는 다시 일어나요
  const dummies = ZS.filter(z => z.dummy && !z.dead);
  if (dummies.length < 6) {
    MT.dummyT = (MT.dummyT || 0) + dt;
    if (MT.dummyT > 2) { MT.dummyT = 0; spawnDummy(ri(0, 5)); }
  }
  for (const z of dummies) z.spd = 0;
}

/* =====================================================================
   30-2. 마무리 손질 — 계급장 · 보스 등장 연출 · 웨이브 요약
   ===================================================================== */

/* ---------- 계급장 (최고 웨이브) ---------- */
const RANKS = [
  { w: 0, n: '신병', em: '🔰', col: '#94a3b8' },
  { w: 5, n: '이병', em: '🎗️', col: '#a3e635' },
  { w: 10, n: '상병', em: '🥉', col: '#d97706' },
  { w: 15, n: '병장', em: '🥈', col: '#cbd5e1' },
  { w: 20, n: '하사', em: '🥇', col: '#facc15' },
  { w: 30, n: '중사', em: '🎖️', col: '#38bdf8' },
  { w: 40, n: '상사', em: '🏅', col: '#c084fc' },
  { w: 50, n: '좀비 장군', em: '👑', col: '#f472b6' }
];
function myRank() {
  let r = RANKS[0];
  for (const x of RANKS) if (S.bestWave >= x.w) r = x;
  return r;
}
function nextRank() { return RANKS.find(x => x.w > S.bestWave) || null; }
function rankChip() {
  const r = myRank(), n = nextRank();
  return `<span class="chip" style="border-color:${r.col}">${r.em} ${r.n}${n ? ` <small style="opacity:.75">→ ${n.em} ${n.w}웨이브</small>` : ''}</span>`;
}

/* ---------- 보스 등장 연출 ---------- */
let bossCine = 0, bossCineZ = null;
function bossIntro(z) {
  bossCine = 1.6;
  bossCineZ = z;
  cam.zoom = 1;
}
function updateBossCine(dt) {
  if (bossCine <= 0 || !bossCineZ) return false;
  bossCine -= dt;
  const z = bossCineZ;
  // 잠깐 보스를 비춰요
  const k = Math.min(1, (1.6 - bossCine) * 3) * Math.min(1, bossCine * 3);
  const tx = lerp(P.x, z.x, k * .7), tz = lerp(P.z, z.z, k * .7);
  cam.lx = lerp(cam.lx, tx, Math.min(1, dt * 5));
  cam.lz = lerp(cam.lz, tz, Math.min(1, dt * 5));
  if (bossCine <= 0) bossCineZ = null;
  return true;
}

/* ---------- 웨이브 요약 ---------- */
let waveStat = { kills: 0, coins: 0, t: 0 };
function waveSummaryStart() { waveStat = { kills: MT.kills, coins: MT.coinsEarned, t: MT.time }; }
function waveSummary() {
  const k = MT.kills - waveStat.kills, c = MT.coinsEarned - waveStat.coins, t = MT.time - waveStat.t;
  killFeed(`📊 ${MT.wave}웨이브: 🧟 ${k} · 🪙 ${fmtInt(c)} · ⏱️ ${fmtTime(t)}`, '#bef264');
}

/* =====================================================================
   30. 창 열고 닫기
   ===================================================================== */
const PANELS = ['Shop', 'Pause', 'Info', 'Wheel', 'Card'];
function anyPanel() { return PANELS.some(p => $('ov' + p) && $('ov' + p).classList.contains('on')) || $('results').classList.contains('on'); }
function openPanel(n) {
  closeAll();
  $('ov' + n).classList.add('on');
  try { document.exitPointerLock(); } catch (e) { /* 무시 */ }
  mouse.down = false;
  joy.id = -1; joy.dx = joy.dy = 0;
  aimJoy.id = -1; aimJoy.on = false; aimJoy.dx = aimJoy.dy = 0;
  $('joy').style.display = 'none';
  $('aimJoy').style.display = 'none';
}
function closeAll() { PANELS.forEach(p => { const e = $('ov' + p); if (e) e.classList.remove('on'); }); }
document.querySelectorAll('[data-close]').forEach(b => { b.onclick = closeAll; });

/* =====================================================================
   31. 메시지 (플록스랜드)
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
  else if (d.type === 'sablox-robux') {
    RB = d.balance | 0;
    if (d.admin) RBADMIN = true;
    if ($('lobby').style.display !== 'none' && lobbyTab === 'rb') renderLobby();
  } else if (d.type === 'sablox-flush') saveNow();
  else if (d.type === 'sablox-respawn') { if (MT.on && !P.down) { P.x = 0; P.z = 0; } }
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
  } else if (d.type === 'sablox-rank' && d.game === 'zombie') {
    const rows = d.rows || [];
    const el = $('rankBody');
    if (!el) return;
    el.innerHTML = rows.length ? rows.map((r, i) => `<div class="row"><div class="em">${['🥇', '🥈', '🥉'][i] || (i + 1)}</div><div class="tx"><b>${esc(r.name)}</b><small>🧟 ${fmtInt(r.kills)}마리 · ⭐ Lv.${fmtInt(r.lvl)}</small></div><div style="font-weight:900;color:#fde047">🌊 ${fmtInt(r.wave)}</div></div>`).join('') : '<p style="text-align:center;opacity:.8">아직 기록이 없어요</p>';
  }
});

/* =====================================================================
   32. 입력
   ===================================================================== */
addEventListener('keydown', e => {
  if (e.repeat) return;
  keys[e.code] = 1;
  if (e.code === 'Escape') { if (anyPanel()) closeAll(); else if (MT.on) openPause(); return; }
  if (!MT.on || anyPanel()) return;
  if (e.code === 'Space') e.preventDefault();
  if (e.code === 'Digit1') switchWeapon(0);
  if (e.code === 'Digit2') switchWeapon(1);
  if (e.code === 'Digit3') switchWeapon(2);
  if (e.code === 'KeyR') startReload();
  if (e.code === 'KeyG') throwGrenade();
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') dash();
  if (e.code === 'KeyQ') useAbility();
  if (e.code === 'KeyB') openShop();
  if (e.code === 'KeyF') skipPrep();
  if (e.code === 'KeyC') switchWeapon();
  if (e.code === 'KeyV') toggleView();
  if (e.code === 'Home') camReset();
});
// E / X(또는 , .) 를 누르고 있으면 시점이 돌아요 · PageUp/PageDown 기울이기 · +/- 확대
function keyCam() {
  cam.rotV = (keys.KeyE || keys.Period ? 1 : 0) - (keys.KeyX || keys.Comma ? 1 : 0);
}
addEventListener('keydown', e => {
  if (e.code === 'PageUp') camRotate(0, .12);
  if (e.code === 'PageDown') camRotate(0, -.12);
  if (e.code === 'Equal' || e.code === 'NumpadAdd') camZoom(.88);
  if (e.code === 'Minus' || e.code === 'NumpadSubtract') camZoom(1.14);
  keyCam();
});
addEventListener('keyup', e => { keys[e.code] = 0; keyCam(); if (/Page|Equal|Minus|Numpad/.test(e.code)) camSave(); if (e.code === 'Space' || e.code === 'KeyJ') MT.semiLock = false; });
// 휠 = 확대/축소 (Shift+휠 = 무기 바꾸기)
cv.addEventListener('wheel', e => {
  e.preventDefault();
  if (anyPanel()) return;
  if (e.shiftKey && MT.on) { switchWeapon(((MT.cur + (e.deltaY > 0 ? 1 : -1)) % MT.weps.length + MT.weps.length) % MT.weps.length); return; }
  camZoom(e.deltaY > 0 ? 1.1 : .91);
  camSave();
}, { passive: false });
// 오른쪽 버튼(또는 가운데 버튼)으로 끌면 시점이 돌아요 · 그냥 오른쪽 클릭 = 수류탄
const rdrag = { on: false, x: 0, y: 0, moved: 0, btn: 0 };
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('mousemove', e => {
  if (fpOn() && document.pointerLockElement === cv) {
    cam.yaw -= e.movementX * .0025*(window.FL_SENS||1);
    fpPitch = clamp(fpPitch - e.movementY * .0025, -1.1, 1.1);
    return;
  }
  if (rdrag.on) {
    const dx = e.clientX - rdrag.x, dy = e.clientY - rdrag.y;
    rdrag.moved += Math.abs(dx) + Math.abs(dy);
    camRotate(-dx * .008, dy * .006);
    rdrag.x = e.clientX;
    rdrag.y = e.clientY;
  }
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.has = true;
});
cv.addEventListener('mousedown', e => {
  if (e.pointerType === 'touch') return;
  try { audio(); } catch (x) { /* 무시 */ }
  if (fpOn() && e.button === 0 && document.pointerLockElement !== cv && !anyPanel()) { try { cv.requestPointerLock(); } catch (x) { /* 무시 */ } return; }
  if (e.button === 2 && fpOn()) { throwGrenade(); return; }
  if (e.button === 0 && MT.on) mouse.down = true;
  if (e.button === 0 && !MT.on) { rdrag.on = true; rdrag.btn = 0; rdrag.x = e.clientX; rdrag.y = e.clientY; rdrag.moved = 0; }
  if (e.button === 2 || e.button === 1) { e.preventDefault(); rdrag.on = true; rdrag.btn = e.button; rdrag.x = e.clientX; rdrag.y = e.clientY; rdrag.moved = 0; }
});
addEventListener('mouseup', e => {
  if (e.button === 0) { mouse.down = false; MT.semiLock = false; }
  if (rdrag.on && e.button === rdrag.btn) {
    rdrag.on = false;
    if (e.button === 2 && rdrag.moved < 6 && MT.on) throwGrenade();
    camSave();
  }
});
// 터치: 위쪽 = 시점 돌리기(두 손가락 = 확대), 왼쪽 아래 = 이동, 오른쪽 아래 = 조준/사격
const camT = new Map();
let pinchD = 0;
function camTouchZone(t) { return !MT.on || t.clientY < innerHeight * .38; }
cv.addEventListener('touchstart', e => {
  try { audio(); } catch (x) { /* 무시 */ }
  for (const t of e.changedTouches) {
    if (camTouchZone(t) || (joy.id !== -1 && aimJoy.id !== -1)) {
      camT.set(t.identifier, { x: t.clientX, y: t.clientY });
      if (camT.size === 2) { const [a, b] = [...camT.values()]; pinchD = Math.hypot(a.x - b.x, a.y - b.y); }
      continue;
    }
    if ((window.FL_LEFT?innerWidth-t.clientX:t.clientX)<innerWidth / 2 && joy.id === -1) {
      joy.id = t.identifier; joy.sx = t.clientX; joy.sy = t.clientY; joy.dx = joy.dy = 0;
      const j = $('joy');
      j.style.display = 'block';
      j.style.left = (t.clientX - 65) + 'px';
      j.style.top = (t.clientY - 65) + 'px';
      j.firstElementChild.style.transform = '';
    } else if ((window.FL_LEFT?innerWidth-t.clientX:t.clientX)>=innerWidth / 2 && aimJoy.id === -1) {
      aimJoy.id = t.identifier; aimJoy.sx = t.clientX; aimJoy.sy = t.clientY; aimJoy.dx = aimJoy.dy = 0; aimJoy.on = true;
      const j = $('aimJoy');
      j.style.display = 'block';
      j.style.left = (t.clientX - 65) + 'px';
      j.style.top = (t.clientY - 65) + 'px';
      j.firstElementChild.style.transform = '';
    }
  }
  e.preventDefault();
}, { passive: false });
cv.addEventListener('touchmove', e => {
  for (const t of e.changedTouches) {
    const c = camT.get(t.identifier);
    if (c) {
      if (camT.size === 1) camRotate(-(t.clientX - c.x) * .01, (t.clientY - c.y) * .008);
      c.x = t.clientX;
      c.y = t.clientY;
      continue;
    }
    const j = t.identifier === joy.id ? joy : t.identifier === aimJoy.id ? aimJoy : null;
    if (!j) continue;
    let dx = (t.clientX - j.sx) / 50, dy = (t.clientY - j.sy) / 50;
    const l = Math.hypot(dx, dy);
    if (l > 1) { dx /= l; dy /= l; }
    j.dx = dx; j.dy = dy; if (j === joy && window.FL_JOY) FL_JOY(joy, 'dx', 'dy');
    $(j === joy ? 'joy' : 'aimJoy').firstElementChild.style.transform = `translate(${dx * 38}px,${dy * 38}px)`;
  }
  if (camT.size === 2) {
    const [a, b] = [...camT.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinchD > 0) camZoom(pinchD / d);
    pinchD = d;
  }
  e.preventDefault();
}, { passive: false });
function touchEnd(e) {
  for (const t of e.changedTouches) {
    if (camT.delete(t.identifier)) { pinchD = 0; camSave(); continue; }
    if (t.identifier === joy.id) { joy.id = -1; joy.dx = joy.dy = 0; $('joy').style.display = 'none'; }
    if (t.identifier === aimJoy.id) {
      // 살짝 톡 건드리면 그 방향으로 한 번 쏴요
      aimJoy.id = -1; aimJoy.on = false; aimJoy.dx = aimJoy.dy = 0; $('aimJoy').style.display = 'none'; MT.semiLock = false;
    }
  }
}
cv.addEventListener('touchend', touchEnd);
cv.addEventListener('touchcancel', touchEnd);
const tap = (id, fn) => { const el = $(id); if (!el) return; el.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); try { audio(); } catch (x) { /* 무시 */ } fn(); }); };
tap('grenBtn', throwGrenade);
tap('dashBtn', dash);
tap('abBtn', useAbility);
tap('shopBtn', openShop);
tap('reloadBtn', startReload);
tap('swapBtn', () => switchWeapon());
tap('pauseBtn', openPause);
tap('viewBtn', toggleView);
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && fpOn() && !anyPanel() && !MT.ended) openPause(); });
tap('readyBtn', skipPrep);
// 시점 버튼: 누르고 있으면 계속 돌아요
function holdBtn(id, down) {
  const el = $(id);
  if (!el) return;
  el.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); down(); });
  const up = () => { cam.rotV = 0; cam.zoomV = 0; cam.tiltV = 0; camSave(); };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointerleave', up);
  el.addEventListener('pointercancel', up);
}
holdBtn('rotL', () => { cam.rotV = -1; });
holdBtn('rotR', () => { cam.rotV = 1; });
holdBtn('zoomIn', () => { cam.zoomV = -1; });
holdBtn('zoomOut', () => { cam.zoomV = 1; });
holdBtn('tiltUp', () => { cam.tiltV = 1; });
holdBtn('tiltDn', () => { cam.tiltV = -1; });
tap('camHome', camReset);
tap('guideSkip', guideSkip);
tap('camToggle', () => { $('camToggle').classList.toggle('on', $('rotBtns').classList.toggle('open')); });
$('downRevive').onclick = useReviveToken;
$('downGive').onclick = () => { $('downBox').style.display = 'none'; endMatch(false); };

/* =====================================================================
   33. 업데이트
   ===================================================================== */
let last = performance.now();
let gt = 0;
let rankT = 60;
function update(dt) {
  gt += dt;
  updateWheel(dt);
  if (cam.zoomV) camZoom(1 + cam.zoomV * dt * 1.2);
  if (cam.tiltV) camRotate(0, cam.tiltV * dt * 1.2);
  if (!MT.on) {
    $('cross').style.display = 'none';
    updateLobby(dt, gt);
    updateFx(dt);
    return;
  }
  updateFloaters(dt);
  updateDeco(gt, dt);
  if (anyPanel() || MT.ended && !P.down) {
    updateCamera(dt);
    return;
  }
  MT.time += dt;
  S.playT += 0;
  TIME_SLOW = Math.max(0, TIME_SLOW - dt);
  for (const k of ['instaT', 'doubleT', 'godT', 'fireT', 'shieldT', 'abilityCd']) MT[k] = Math.max(0, MT[k] - dt);
  MT.comboT -= dt;
  if (MT.comboT <= 0) MT.combo = 0;
  if (!MT.ended) { if (MT.op) updateOp(dt); else updateWave(dt); }
  updatePlayer(dt);
  if (!P.down) updateWeapon(dt);
  updateZombies(dt);
  updateBullets(dt);
  updateGrenades(dt);
  updateEProj(dt);
  updatePools(dt);
  updateDrops(dt);
  updateTurrets(dt);
  updateMines(dt);
  updateMercs(dt);
  updateDrone(dt);
  updateMore(dt);
  updateDown(dt);
  updateExtras(dt);
  updateFx(dt);
  updateCamera(dt);
  updateHud(dt);
  rainbowMats.forEach(m => m.emissive.setHSL((gt * .3) % 1, 1, .5));
  if (performance.now() - lastSave > 30000) saveNow();
  rankT -= dt;
  if (rankT <= 0) { rankT = 90; submitRank(); }
}
function loop(now) {
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
  last = now;
  try { update(dt); } catch (e) { console.error('ZOMBIE', e && e.stack || e); }
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

/* =====================================================================
   35. 🌪️ 새 돌발 이벤트 6종 · 마일스톤 상자 · 연속 처치 배수
   ===================================================================== */
EVENTS.push(
  { id: 'blizzard', n: '❄️ 눈보라', d: '좀비가 느려지고 동전 1.2배! 앞이 하얘요', col: '#bae6fd' },
  { id: 'plague', n: '☣️ 역병', d: '독 웅덩이가 계속 생겨요 · 밟지 마세요', col: '#a855f7' },
  { id: 'meteor', n: '☄️ 유성우', d: '붉은 원이 보이면 피하세요! 좀비도 같이 맞아요', col: '#f97316' },
  { id: 'armored', n: '🛡️ 중무장', d: '좀비가 단단해지지만 보석이 더 자주 나와요', col: '#94a3b8' },
  { id: 'night', n: '🌑 칠흑의 밤', d: '시야가 좁아지지만 동전 1.5배', col: '#6366f1' },
  { id: 'supply', n: '📦 보급 폭탄', d: '보급 상자가 내려오고 탄약이 가득 차요', col: '#a3e635' }
);
const EV2 = { plagueT: 0, meteorT: 2, snowT: 0, meteors: [], hemi0: null };
function ev2Id() { return EVT ? EVT.id : ''; }
function ev2Start(e) {
  EV2.plagueT = 3; EV2.meteorT = 3; EV2.snowT = 0;
  if (e.id === 'blizzard') { scene.fog.color = new THREE.Color('#dbeafe'); scene.fog.near = 4; scene.fog.far = 34; }
  if (e.id === 'night') {
    EV2.hemi0 = hemi.intensity;
    hemi.intensity = EV2.hemi0 * .35;
    scene.fog.color = new THREE.Color('#0b1020');
    scene.fog.near = 3; scene.fog.far = 22;
  }
  if (e.id === 'supply') {
    setTimeout(() => { if (MT.on) dropCrate(); }, 2500);
    MT.weps.forEach(w => { w.ammo = magOf(w); w.reserve = resOf(WMAP[w.id], w); });
    MT.grenades += 2;
    updateWeaponHud();
  }
}
function ev2End() {
  if (EV2.hemi0 !== null) { hemi.intensity = EV2.hemi0; EV2.hemi0 = null; }
  EV2.meteors.forEach(m => scene.remove(m.ring));
  EV2.meteors.length = 0;
}
function ev2Spawn(z) {
  const id = ev2Id();
  if (id === 'armored') { z.hp *= 1.6; z.maxHp *= 1.6; }
  if (id === 'blizzard') z.spd *= .8;
}
function ev2Update(dt) {
  const id = ev2Id();
  if (id === 'plague') {
    EV2.plagueT -= dt;
    if (EV2.plagueT <= 0) {
      EV2.plagueT = rnd(3.5, 6);
      const a = rnd(0, Math.PI * 2), r = rnd(3, 12);
      addPool(clamp(P.x + Math.cos(a) * r, -ARENA + 3, ARENA - 3), clamp(P.z + Math.sin(a) * r, -ARENA + 3, ARENA - 3), rnd(2.2, 3.4), 9, 'toxic');
    }
  }
  if (id === 'blizzard') {
    EV2.snowT -= dt;
    while (EV2.snowT <= 0) {
      EV2.snowT += .04;
      particle(P.x + rnd(-18, 18), rnd(8, 14), P.z + rnd(-18, 18), 0xffffff, .22, 2.4, rnd(-1.5, -.5), rnd(-3, -2), rnd(-.4, .4), 0);
    }
  }
  if (id === 'meteor') {
    EV2.meteorT -= dt;
    if (EV2.meteorT <= 0) {
      EV2.meteorT = Math.max(1.6, 3.6 - MT.wave * .05);
      const x = clamp(P.x + rnd(-13, 13), -ARENA + 3, ARENA - 3), z = clamp(P.z + rnd(-13, 13), -ARENA + 3, ARENA - 3);
      const ring = mesh(RING, basic(0xef4444, .55), 4.2, 4.2, 4.2, x, .12, z);
      ring.rotation.x = -Math.PI / 2;
      EV2.meteors.push({ x, z, t: 0, ring });
      sfx(520, .12, 'triangle', .03);
    }
  }
  for (let i = EV2.meteors.length - 1; i >= 0; i--) {
    const m = EV2.meteors[i];
    m.t += dt;
    m.ring.material.opacity = .25 + Math.abs(Math.sin(m.t * 9)) * .45;
    if (m.t < 1.5) continue;
    scene.remove(m.ring);
    EV2.meteors.splice(i, 1);
    explodeAt(m.x, m.z, 4.2, 70 + MT.wave * 9, 'meteor', 0xf97316, { safe: true });
    if (d2(P.x, P.z, m.x, m.z) < 4.2) hurtPlayer(22 + MT.wave * .6, 'meteor');
    shake(.5);
  }
}

/* ---------- 마일스톤 상자 (10웨이브마다) ---------- */
function milestoneChest(w) {
  if (w % 10 !== 0 || w <= 0) return;
  S.chests = (S.chests | 0) + 1;
  const tier = Math.min(5, w / 10);
  const gem = 4 * tier + ri(0, 4);
  const coin = 400 * tier + w * 40;
  S.gems += gem;
  addCoins(coin);
  const bonusWep = w >= 20 && Math.random() < .35;
  if (bonusWep) {
    const pool = WEAPONS.filter(x => !x.rb && x.tier >= 3 && x.tier <= 5);
    if (pool.length) giveWeapon(pick(pool).id);
  }
  setTimeout(() => {
    banner('🎁 ' + w + '웨이브 마일스톤!', '#fde047', 2800, '💎 +' + gem + ' · 🪙 +' + coin + (bonusWep ? ' · 🔫 무기 선물' : ''));
    bigJingle();
  }, 900);
}

/* ---------- 연속 처치 배수 (콤보가 높으면 동전을 더 줘요) ---------- */
const COMBO_TIERS = [[10, 1.1], [25, 1.25], [50, 1.5], [100, 2]];
function comboMul() {
  let m = 1;
  for (const [n, v] of COMBO_TIERS) if (MT.combo >= n) m = v;
  return m;
}
function comboLabel() {
  const m = comboMul();
  return m > 1 ? ' ×' + m : '';
}

/* ---------- 새 팁 ---------- */
TIPS.push(
  '💡 눈보라가 오면 좀비가 느려져요. 멀리서 차근차근 잡아요',
  '💡 ☄️ 유성우의 붉은 원에 서 있으면 큰 피해! 계속 움직이세요',
  '💡 역병 웅덩이는 좀비를 유인하는 데 써도 좋아요',
  '💡 중무장 웨이브는 보석이 더 자주 나와요. 관통 무기를 꺼내요',
  '💡 칠흑의 밤에는 포탑과 용병이 든든해요',
  '💡 10웨이브마다 마일스톤 상자에서 보석과 동전이 나와요',
  '💡 연속 처치 25번 이상이면 동전 보너스가 붙어요',
  '💡 📦 보급 폭탄 웨이브는 탄약을 마음껏 써도 돼요'
);

/* =====================================================================
   36. 🎲 오늘의 변형 규칙 (하루마다 바뀌는 특별 규칙 · 켜면 보석 보너스)
   - 날짜로 정해져서 모두가 같은 규칙으로 플레이해요
   ===================================================================== */
const DAILY_MUTS = [
  { id: 'glass', n: '🔮 유리 대포', d: '체력이 절반이 되지만 공격력 +60%', hp: .5, dmg: 1.6, gem: .4 },
  { id: 'swift', n: '⚡ 질주', d: '나도 좀비도 25% 빨라요', spd: 1.25, zspd: 1.25, gem: .3 },
  { id: 'scarce', n: '🎒 탄약 부족', d: '시작할 때 예비 탄약이 적어요 · 동전 +40%', ammo: .5, coin: 1.4, gem: .3 },
  { id: 'tough', n: '🧱 단단한 좀비', d: '좀비 체력 +40% · 동전 +25%', zhp: 1.4, coin: 1.25, gem: .35 },
  { id: 'rich', n: '💰 황금 시대', d: '동전 2배, 대신 공격력 -20%', coin: 2, dmg: .8, gem: .2 },
  { id: 'horde', n: '🌊 좀비 대군', d: '좀비가 더 많이, 더 약하게 와요', zhp: .7, more: 1.5, gem: .45 },
  { id: 'fragile', n: '🥚 달걀 껍질', d: '체력 30% 감소 · 이동 +15% · 공격력 +25%', hp: .7, spd: 1.15, dmg: 1.25, gem: .35 }
];
function hashDay(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
const dailyMut = () => DAILY_MUTS[hashDay('zm:' + today()) % DAILY_MUTS.length];
const mutOn = () => MT.mut || null;
const mutVal = (k, d) => { const m = mutOn(); return m && m[k] !== undefined ? m[k] : d; };
function lobbyMutator() {
  const m = dailyMut(), on = !!S.dm;
  return `<h3>🎲 오늘의 변형 규칙</h3><div class="row"><div class="tx"><b>${m.n}</b><small>${esc(m.d)}<br>켜면 보석 +${Math.round(m.gem * 100)}%</small></div><button id="mutToggle" class="${on ? 'on' : ''}">${on ? '켜짐' : '꺼짐'}</button></div>`;
}
function bindMutator(root) {
  const b = root.querySelector('#mutToggle');
  if (b) b.onclick = () => { S.dm = !S.dm; saveNow(); renderLobby(); };
}

/* =====================================================================
   37. 🎖 무기 시련 (무기마다 처치 수를 채우면 보석을 받아요)
   - 처치 수는 기존 무기 숙련(S.mastery) 기록을 그대로 써서 지금까지 한 것도 인정돼요
   - 단계마다 보상이 커지고, 모든 단계를 채우면 칭호 😎 무기의 달인
   ===================================================================== */
const TRIAL_GOALS = [40, 250, 1000, 4000];
const TRIAL_GEMS = [4, 12, 30, 80];
function trialDone(id) { return S.trial && S.trial[id] ? S.trial[id] | 0 : 0; }
function trialCount(id) { return S.mastery[id] | 0; }
function trialReady(id) {
  const t = trialDone(id);
  return t < TRIAL_GOALS.length && trialCount(id) >= TRIAL_GOALS[t];
}
function trialClaim(id) {
  if (!trialReady(id)) return false;
  S.trial = S.trial || {};
  const t = trialDone(id);
  S.trial[id] = t + 1;
  S.gems += TRIAL_GEMS[t];
  jingle();
  toast('🎖 ' + WMAP[id].n + ' 시련 ' + (t + 1) + '단계 완료! 💎 +' + TRIAL_GEMS[t]);
  if (WEAPONS.every(w => w.rb || trialDone(w.id) >= TRIAL_GOALS.length)) {
    S.titles['😎 무기의 달인'] = 1;
    setTimeout(() => banner('😎 무기의 달인!', '#fde047', 2800, '모든 무기 시련 완료 · 칭호를 얻었어요'), 400);
  }
  saveNow();
  return true;
}
function trialSummary() {
  const list = WEAPONS.filter(w => !w.rb);
  const done = list.reduce((a, w) => a + trialDone(w.id), 0);
  return { done, total: list.length * TRIAL_GOALS.length, ready: list.filter(w => trialReady(w.id)).length };
}
function lobbyTrial() {
  const sm = trialSummary();
  let h = `<div class="stats"><span>🎖 ${sm.done}/${sm.total} 단계</span><span>🎁 받을 수 있는 보상 ${sm.ready}개</span></div><p class="hint">무기로 좀비를 잡을수록 시련이 채워져요. 단계별로 처치 ${TRIAL_GOALS.join(' · ')}마리!</p>`;
  for (const w of WEAPONS) {
    if (w.rb) continue;
    const t = trialDone(w.id), n = trialCount(w.id), owned = !!S.wepOwn[w.id];
    const goal = TRIAL_GOALS[Math.min(t, TRIAL_GOALS.length - 1)];
    const full = t >= TRIAL_GOALS.length;
    const pct = full ? 100 : clamp(n / goal * 100, 0, 100);
    const btn = full ? '<button class="dis">완료</button>' : trialReady(w.id) ? `<button data-trial="${w.id}" class="y">💎 ${TRIAL_GEMS[t]}</button>` : '<button class="dis">진행 중</button>';
    h += `<div class="row ${owned ? '' : 'lockrow'}"><div class="em">${owned ? w.em : '🔒'}</div><div class="tx"><b>${esc(w.n)} <span style="opacity:.7">${t}/${TRIAL_GOALS.length}</span></b><small>${fmtInt(n)} / ${full ? '—' : fmtInt(goal)} 처치</small><div style="height:6px;background:#0005;border-radius:4px;margin-top:3px"><div style="height:6px;width:${pct}%;background:#fbbf24;border-radius:4px"></div></div></div>${btn}</div>`;
  }
  return h;
}
function bindTrial(root) {
  root.querySelectorAll('[data-trial]').forEach(b => { b.onclick = () => { if (trialClaim(b.dataset.trial)) renderLobby(); }; });
}

/* =====================================================================
   38. 📜 최근 판 기록 · 돌발 이벤트 도감
   - 끝난 판마다 한 줄씩 남겨서 최근 12판을 기록 탭에서 비교할 수 있어요
   - 이벤트는 만날 때마다 횟수를 세어서 12종을 모두 만나면 칭호를 줘요
   ===================================================================== */
const HIST_MAX = 12;
function pushHistory(r) {
  if (!Array.isArray(S.hist)) S.hist = [];
  S.hist.unshift({
    d: today(), map: S.map, diff: S.diff, cls: S.cls, wave: r.survived | 0, kills: MT.kills | 0,
    boss: MT.bossKills | 0, gems: r.gems | 0, min: Math.round(MT.time / 60), mut: MT.mut ? MT.mut.id : ''
  });
  if (S.hist.length > HIST_MAX) S.hist.length = HIST_MAX;
}
function histAverage() {
  const h = Array.isArray(S.hist) ? S.hist : [];
  if (!h.length) return null;
  const sum = k => h.reduce((a, r) => a + (r[k] | 0), 0);
  return { n: h.length, wave: sum('wave') / h.length, kills: sum('kills') / h.length, gems: sum('gems') / h.length, best: Math.max(...h.map(r => r.wave | 0)) };
}
function histRow(r, i) {
  const m = MAPS.find(x => x.id === r.map) || MAPS[0];
  const c = CMAP[r.cls] || CLASSES[0];
  const mu = r.mut ? (DAILY_MUTS.find(x => x.id === r.mut) || { n: '' }).n.split(' ')[0] : '';
  return `<div class="row"><div class="em">${m.em}</div><div class="tx"><b>${r.wave}웨이브 ${mu}</b><small>${esc(r.d)} · ${c.em} ${esc(c.n)} · 🧟 ${fmtInt(r.kills)} · 👑 ${r.boss} · 💎 ${r.gems} · ⏱ ${r.min}분</small></div><div class="em" style="opacity:.6">#${i + 1}</div></div>`;
}
function lobbyHistory() {
  const h = Array.isArray(S.hist) ? S.hist : [];
  const avg = histAverage();
  let out = '<h3>📜 최근 판</h3>';
  if (!avg) return out + '<p class="hint">아직 끝난 판이 없어요. 한 판 해 보세요!</p>';
  out += `<div class="stats"><span>평균 ${avg.wave.toFixed(1)}웨이브</span><span>평균 🧟 ${Math.round(avg.kills)}</span><span>평균 💎 ${Math.round(avg.gems)}</span><span>최고 ${avg.best}웨이브</span></div>`;
  out += h.map(histRow).join('');
  return out;
}

const EVENT_NAMES = () => EVENTS.map(e => e.id);
function seeEvent(id) {
  S.evSeen = S.evSeen || {};
  const first = !S.evSeen[id];
  S.evSeen[id] = (S.evSeen[id] | 0) + 1;
  if (first) {
    const e = EVENTS.find(x => x.id === id);
    if (e) setTimeout(() => toast('📖 새 돌발 이벤트 발견: ' + e.n), 3200);
  }
  if (EVENT_NAMES().every(k => S.evSeen[k]) && !S.titles['🌪️ 폭풍을 이겨낸 자']) {
    S.titles['🌪️ 폭풍을 이겨낸 자'] = 1;
    setTimeout(() => banner('🌪️ 폭풍을 이겨낸 자', '#fde047', 2800, '돌발 이벤트 12종을 모두 만났어요 · 칭호 획득'), 4200);
  }
}
function lobbyEventDex() {
  const seen = S.evSeen || {};
  const got = EVENTS.filter(e => seen[e.id]).length;
  let h = `<h3>🌪️ 돌발 이벤트 도감 ${got}/${EVENTS.length}</h3>`;
  for (const e of EVENTS) {
    const n = seen[e.id] | 0;
    h += `<div class="row ${n ? '' : 'lockrow'}"><div class="em">${n ? e.n.split(' ')[0] : '❔'}</div><div class="tx"><b>${n ? esc(e.n.split(' ').slice(1).join(' ')) : '???'}</b><small>${n ? esc(e.d) + ' · ' + n + '번 만남' : '10웨이브 안팎에서 가끔 나타나요'}</small></div></div>`;
  }
  return h;
}

/* =====================================================================
   39. 🎚 난이도별 최고 기록 (난이도마다 따로 기록해서 도전 목표를 보여줘요)
   ===================================================================== */
function recordDiff(survived) {
  S.bestDiff = S.bestDiff || {};
  const key = S.diff + ':' + S.map;
  const old = S.bestDiff[key] | 0;
  if (survived > old) { S.bestDiff[key] = survived; return true; }
  return false;
}
function lobbyDiffRecords() {
  const bd = S.bestDiff || {};
  let h = '<h3>🎚 난이도별 최고 기록</h3>';
  for (let d = 0; d < DIFFS.length; d++) {
    const cells = MAPS.filter(m => mapOpen(m)).map(m => m.em + (bd[d + ':' + m.id] | 0)).join('  ');
    h += `<div class="row"><div class="em">${DIFFS[d].em}</div><div class="tx"><b>${esc(DIFFS[d].n || '난이도 ' + (d + 1))}</b><small>${cells || '아직 기록이 없어요'}</small></div></div>`;
  }
  return h;
}
function nextGoalHint() {
  const key = S.diff + ':' + S.map;
  const best = (S.bestDiff && S.bestDiff[key]) | 0;
  const next = [5, 10, 15, 20, 30, 40, 50, 75, 100].find(g => g > best);
  return next ? `🎯 이 난이도 다음 목표: ${next}웨이브` : '🎯 이 난이도 완전 정복!';
}

/* =====================================================================
   40. 🔩 고철 · 통계 · 훈장
   - 고철은 좀비와 임무에서 나오는 로비 재료예요 (작업장 · 기지에서 써요)
   - 훈장은 보석만 한 번씩 줘요 (루비는 주지 않아요)
   ===================================================================== */
const { CARDS, CARD_RAR, GADGETS, SLOTS, PARTS, FACILITIES, EXPEDITIONS, OBJECTIVES, DEVICES, MEDALS, SYNERGIES } = D;
const CARDMAP = {};
CARDS.forEach(c => { CARDMAP[c.id] = c; });
const PARTMAP = {};
PARTS.forEach(p => { PARTMAP[p.id] = p; });
const GADMAP = {};
GADGETS.forEach(g => { GADMAP[g.id] = g; });
Object.assign(ZINFO, {
  shielder: '파란 방패가 정면 총알을 막아요. 폭발 · 관통 · 근접이나 뒤에서 때려요.',
  splitter: '쓰러지면 작은 좀비 3마리로 나뉘어요.',
  medic: '주변 좀비의 체력을 채워 줘요. 가장 먼저 잡아요!',
  digger: '땅속으로 숨었다가 가까이에서 튀어나와요.'
});
TIPS.push(
  '💡 3웨이브마다 🃏 증강 카드를 골라요. 같은 카드는 겹칠수록 강해져요',
  '💡 방패 좀비는 수류탄이나 근접 무기로 방패를 깨요',
  '💡 🛢️ 폭발통을 쏘면 주변 좀비가 한꺼번에 날아가요',
  '💡 현장 임무를 끝내면 동전과 🔩 고철을 많이 줘요',
  '💡 🔧 작업장에서 만든 부품은 무기마다 따로 달 수 있어요',
  '💡 오른쪽 위 투척 버튼(T)으로 던지는 장비를 바꿔요',
  '💡 🏕️ 기지에서 원정대를 보내면 게임을 꺼도 시간이 흘러요'
);
const xStat = k => S.xs[k] | 0;
function xAdd(k, v) {
  if (MT.on && MT.practice) return;   // 연습장 기록은 훈장에 넣지 않아요
  S.xs[k] = xStat(k) + (v === undefined ? 1 : v);
  checkMedals();
}
const facLv = id => S.base[id] | 0;
const baseTotal = () => FACILITIES.reduce((a, f) => a + facLv(f.id), 0);
function medalValue(k) {
  if (k === 'carddex') return Object.keys(S.cardSeen).length;
  if (k === 'parts') return Object.keys(S.partOwn).length;
  if (k === 'gadgets') return 1 + GADGETS.filter(g => g.cost && S.gadOwn[g.id]).length;
  if (k === 'baselv') return baseTotal();
  return xStat(k);
}
function checkMedals() {
  for (const m of MEDALS) {
    if (S.medal[m.id] || medalValue(m.k) < m.v) continue;
    S.medal[m.id] = 1;
    S.gems += m.gem;
    toast(m.em + ' 훈장 획득: ' + esc(m.n) + ' · 💎 +' + m.gem, 2600);
  }
}
function scrapMul() { return 1 + facLv('junk') * .1 + cardSum('scrap'); }
function gainScrap(n, quiet) {
  const v = Math.max(1, Math.round(n * scrapMul()));
  S.scrap = (S.scrap | 0) + v;
  MT.scrap = (MT.scrap | 0) + v;
  xAdd('scrap', v);
  if (!quiet) floatAt('🔩 +' + v, P.x, 3.2, P.z, '#cbd5e1', 16);
  return v;
}
function scrapFromKill(z) {
  if (z.boss) gainScrap(12 + Math.floor(MT.wave / 5) * 3);
  else if (z.elite) gainScrap(5);
  else if (!z.minion && Math.random() < .09) gainScrap(1 + Math.floor(MT.wave / 10), true);
}

/* =====================================================================
   41. 🃏 증강 카드 — 3웨이브마다 세 장 중 한 장 고르기
   ===================================================================== */
const cardCount = id => (MT.cards && MT.cards[id]) | 0;
function cardSum(k) {
  if (!MT.cards) return 0;
  let v = 0;
  for (const id in MT.cards) { const c = CARDMAP[id]; if (c && c.k === k) v += c.v * MT.cards[id]; }
  for (const s of activeSynergies()) if (s.k === k) v += s.v;
  return v;
}
const activeSynergies = () => SYNERGIES.filter(s => s.need.every(id => cardCount(id) > 0));
// 이 카드를 고르면 새로 완성되는 조합
const completes = id => SYNERGIES.find(s => s.need.includes(id) && !cardCount(id) && s.need.every(n => n === id || cardCount(n) > 0)) || null;
function cardWeight(c) {
  const lab = facLv('lab');
  const bonus = c.rar === 0 ? 1 - lab * .06 : 1 + lab * (c.rar === 1 ? .12 : .2);
  return CARD_RAR[c.rar].w * bonus / CARDS.filter(x => x.rar === c.rar).length;
}
function rollCards(n) {
  const pool = CARDS.filter(c => cardCount(c.id) < c.max);
  const out = [];
  while (out.length < n && pool.length) {
    const c = wpick(pool, cardWeight);
    out.push(c.id);
    pool.splice(pool.indexOf(c), 1);
  }
  return out;
}
const rerollCost = () => Math.round((200 + (MT.rerolls | 0) * 150) * (1 - facLv('radio') * .12));
function offerCards() {
  if (MT.practice || MT.offer) return;
  const list = rollCards(3);
  if (!list.length) return;
  MT.offer = list;
  MT.offerT = 1.6;
}
function openCards() {
  if (!MT.on || MT.ended || P.down || !MT.offer) return;
  openPanel('Card');
  renderCards();
}
function renderCards() {
  let h = '<p class="hint" style="text-align:center">한 장을 골라요 · 이번 판 동안 효과가 계속돼요</p><div class="cardrow">';
  for (const id of MT.offer || []) {
    const c = CARDMAP[id], r = CARD_RAR[c.rar], have = cardCount(id);
    h += `<button class="augc" data-card="${id}" style="--c:${r.col}"><span class="e">${c.em}</span><b>${esc(c.n)}</b><i>${r.n}</i><small>${esc(c.d)}</small><small>${have ? '보유 ' + have + ' / ' + c.max : S.cardSeen[id] ? '' : '✨ 처음 보는 카드'}</small>${completes(id) ? '<small class="syn">🔗 ' + completes(id).n + ' 완성!</small>' : ''}</button>`;
  }
  h += `</div><button class="btn y" id="cardReroll" ${MT.coins < rerollCost() ? 'style="opacity:.5"' : ''}>🔁 다시 뽑기 · 🪙 ${fmtInt(rerollCost())}</button>`;
  $('cardBody').innerHTML = h;
  $('cardBody').querySelectorAll('[data-card]').forEach(b => { b.onclick = () => takeCard(b.dataset.card); });
  $('cardReroll').onclick = rerollCards;
}
function rerollCards() {
  if (!MT.offer || !pay(rerollCost())) return false;
  MT.rerolls = (MT.rerolls | 0) + 1;
  MT.offer = rollCards(3);
  renderCards();
  return true;
}
function takeCard(id) {
  if (!MT.offer || !MT.offer.includes(id)) return false;
  const c = CARDMAP[id];
  const oldMax = MT.maxHp, combo = completes(id);
  MT.cards[id] = cardCount(id) + 1;
  MT.offer = null;
  S.cardSeen[id] = (S.cardSeen[id] | 0) + 1;
  if (c.k === 'hp') { MT.maxHp = maxHpCalc(); MT.hp += MT.maxHp - oldMax; }
  if (c.k === 'guard') MT.guards = (MT.guards | 0) + 1;
  xAdd('cards');
  jingle();
  toast(c.em + ' ' + esc(c.n) + ' 획득!');
  closeAll();
  if (combo) { banner(combo.em + ' 조합 완성: ' + combo.n, '#f0abfc', 2400, combo.d); bigJingle(); }
  updateCardHud();
  saveNow();
  return true;
}
function updateCardHud() {
  const ids = Object.keys(MT.cards || {});
  const syn = activeSynergies().map(s => `<span class="on" title="${esc(s.n)}">${s.em}</span>`).join('');
  $('cardStrip').innerHTML = syn + ids.map(id => { const c = CARDMAP[id]; return `<span style="border-color:${CARD_RAR[c.rar].col}" title="${esc(c.n)}">${c.em}${MT.cards[id] > 1 ? '<i>' + MT.cards[id] + '</i>' : ''}</span>`; }).join('');
}
function cardListHtml() {
  const ids = Object.keys(MT.cards || {});
  if (!ids.length) return '<p class="hint">아직 고른 증강 카드가 없어요</p>';
  const syn = activeSynergies().map(s => `<div class="row"><div class="em">${s.em}</div><div class="tx"><b>🔗 ${s.n}</b><small>${s.d}</small></div></div>`).join('');
  return '<h3>🃏 이번 판 증강</h3>' + syn + ids.map(id => { const c = CARDMAP[id]; return `<div class="row"><div class="em">${c.em}</div><div class="tx"><b>${esc(c.n)} ×${MT.cards[id]}</b><small>${esc(c.d)}</small></div></div>`; }).join('');
}
// 좀비를 맞힐 때 카드 · 부품 효과를 더해요
function modHit(z, d, o) {
  const wid = o.src && WMAP[o.src] ? o.src : '';
  if (o.crit) d *= 1 + cardSum('critDmg') + partStat(wid, 'critDmg');
  if (z.boss || z.elite) d *= 1 + cardSum('bossDmg') + partStat(wid, 'bossDmg');
  if (MT.hp < MT.maxHp * .4) d *= 1 + cardSum('rage');
  if (z.def.shieldz) d = shieldBlock(z, d, o);
  if (!o.burnTick && !o.chainBoom) {
    const burn = cardSum('burn') + partStat(wid, 'burn');
    if (burn && Math.random() < burn) { z.burnT = 3; z.burnD = Math.max(z.burnD, d * .18); }
    const chill = cardSum('chill') + partStat(wid, 'chill');
    if (chill && Math.random() < chill) z.slowT = Math.max(z.slowT, 1.5);
  }
  return d;
}
function tryExecute(z, o) {
  const th = cardSum('execute');
  if (!th || z.boss || z.dummy || z.def.nest || z.hp <= 0 || z.hp > z.maxHp * th) return;
  z.hp = 0;
  floatAt('☠️', z.x, z.h + .8, z.z, '#f87171', 22);
}
function cardOnKill(z, o) {
  const heal = cardSum('killHeal');
  if (heal && !P.down) MT.hp = Math.min(MT.maxHp, MT.hp + heal);
  const ch = cardSum('killBoom');
  if (ch && !o.chainBoom && !z.boss && MT.state === 'wave' && Math.random() < ch) MT.booms.push({ x: z.x, z: z.z, t: .18 });
}
function updateBooms(dt) {
  for (let i = MT.booms.length - 1; i >= 0; i--) {
    const b = MT.booms[i];
    b.t -= dt;
    if (b.t > 0) continue;
    MT.booms.splice(i, 1);
    boom(b.x, b.z, 3.2, 0xfb923c);
    for (const z of ZS) if (!z.dead && z.spawnT <= 0 && d2(z.x, z.z, b.x, b.z) < 3.2 + z.r) hitZombie(z, 80 + MT.wave * 12, { splash: 1, chainBoom: 1 });
  }
}
// 맞기 전에: 회피 · 위험한 거래
function modHurt(d, src) {
  if (src !== 'lava' && src !== 'burn' && src !== 'poison' && Math.random() < cardSum('dodge')) {
    floatAt('💨 회피!', P.x, 3, P.z, '#7dd3fc', 17);
    return 0;
  }
  if (cardCount('c_greed')) d *= 1.2;
  return d;
}
function thornHit(from) {
  const t = cardSum('thorns');
  if (t && from && !from.dead) hitZombie(from, t + MT.wave * 8, { splash: 1 });
}
function tryGuard() {
  if (!MT.guards) return false;
  MT.guards--;
  MT.hp = Math.round(MT.maxHp * .4);
  MT.godT = Math.max(MT.godT, 2);
  banner('🪽 수호 천사!', '#fde047', 1600, '남은 수호 ' + MT.guards + '번');
  boom(P.x, P.z, 5, 0xfef08a, true);
  return true;
}

/* =====================================================================
   42. 🧨 투척 장비 5종 (수류탄 · 화염병 · 냉동탄 · 전기 폭탄 · 미끼 인형)
   ===================================================================== */
const DECOYS = [];
const gadOwned = id => id === 'frag' || !!S.gadOwn[id];
const curGad = () => (GADMAP[S.gad] && gadOwned(S.gad) ? GADMAP[S.gad] : GADGETS[0]);
function cycleGadget() {
  const own = GADGETS.filter(g => gadOwned(g.id));
  if (own.length < 2) { toast('🔧 로비의 작업장에서 새 투척 장비를 만들 수 있어요'); return; }
  S.gad = own[(own.indexOf(curGad()) + 1) % own.length].id;
  updateGadgetHud();
  const g = curGad();
  toast(g.em + ' ' + g.n + ' — ' + g.d, 1400);
  saveNow();
}
function updateGadgetHud() {
  const g = curGad();
  $('gearBtn').textContent = g.em;
  $('grenBtn').firstChild.textContent = g.em;
}
function detonate(g) {
  const kind = g.kind || 'frag';
  const power = dmgMul() * (1 + MT.wave * .04);
  const near = r => ZS.filter(z => !z.dead && z.spawnT <= 0 && d2(z.x, z.z, g.x, g.z) < r + z.r);
  if (kind === 'molotov') {
    explodeAt(g.x, g.z, 3, 50 * power, 'grenade', 0xf97316, { gren: 1 });
    addPool(g.x, g.z, 4.6, 7, 'fire');
  } else if (kind === 'cryo') {
    boom(g.x, g.z, 7, 0xbae6fd, true);
    for (const z of near(7)) {
      hitZombie(z, 45 * power, { splash: 1, gren: 1, src: 'grenade' });
      if (z.dead) continue;
      if (z.boss) z.slowT = 3;
      else { z.frozen = 3; z.mesh.userData.parts.forEach(p => { p.material = FROZEN; }); }
    }
  } else if (kind === 'shock') {
    boom(g.x, g.z, 6, 0xa78bfa);
    for (const z of near(6.5)) {
      zap(g.x, 1.5, g.z, z.x, 1.3, z.z);
      z.stun = Math.max(z.stun, z.boss ? .6 : 2.4);
      hitZombie(z, (z.boss ? 260 : 100) * power, { splash: 1, gren: 1, src: 'grenade' });
    }
  } else if (kind === 'decoy') spawnDecoy(g.x, g.z);
  else explodeAt(g.x, g.z, 5.5, 160 * power, 'grenade', 0xf97316, { gren: 1 });
}
function spawnDecoy(x, z) {
  const g = new THREE.Group();
  mesh(SPH, mat('#d97706'), .9, 1, .7, 0, .6, 0, g);
  mesh(SPH, mat('#f59e0b'), .7, .65, .6, 0, 1.4, 0, g);
  for (const s of [-1, 1]) mesh(SPH_LO, mat('#b45309'), .28, .28, .2, s * .28, 1.75, 0, g);
  const ring = mesh(RING, basic(0xf472b6, .5), 2, 2, 1, 0, .08, 0, g);
  ring.rotation.x = -Math.PI / 2;
  g.position.set(x, 0, z);
  scene.add(g);
  DECOYS.push({ x, z, mesh: g, ring, t: 0, hp: 300 + MT.wave * 40, life: 7 });
  slide(700, 1100, .4, 'square', .03);
}
function updateDecoys(dt) {
  for (let i = DECOYS.length - 1; i >= 0; i--) {
    const d = DECOYS[i];
    d.t += dt;
    d.mesh.rotation.y += dt * 4;
    d.ring.scale.setScalar(1.5 + (d.t * 3 % 1) * 3);
    if (d.t < d.life && d.hp > 0) continue;
    scene.remove(d.mesh);
    DECOYS.splice(i, 1);
    explodeAt(d.x, d.z, 6, 220 * dmgMul() * (1 + MT.wave * .05), 'grenade', 0xf472b6, { gren: 1, safe: 1 });
  }
}
function decoyTarget(z) {
  if (z.boss) return null;
  for (const d of DECOYS) if (d2(z.x, z.z, d.x, d.z) < 18) return { x: d.x, z: d.z, kind: 'd', o: d };
  return null;
}

/* =====================================================================
   43. 🔧 무기 부품 (고철로 만들고 무기마다 장착)
   ===================================================================== */
const slotsFor = w => SLOTS.filter(s => (w.melee ? s.melee : s.gun));
function partsOf(wid) {
  const w = WMAP[wid], eq = S.wpart[wid];
  if (!w || !eq) return [];
  return slotsFor(w).map(s => PARTMAP[eq[s.id]]).filter(p => p && S.partOwn[p.id]);
}
function partStat(wid, k) {
  if (!wid || !S.wpart[wid]) return 0;
  let v = 0;
  for (const p of partsOf(wid)) v += p.st[k] || 0;
  return v;
}
// 부품이 사거리 · 퍼짐을 바꾼 무기 정보
function partDef(w, d) {
  const range = partStat(w.id, 'range'), spread = partStat(w.id, 'spread');
  if (!range && !spread) return d;
  return Object.assign({}, d, { range: d.range * (1 + range), spread: d.spread * (1 + spread) });
}
function buyPart(id) {
  const p = PARTMAP[id];
  if (!p || S.partOwn[id]) return false;
  if ((S.scrap | 0) < p.cost) { errSfx(); toast('🔩 고철이 부족해요'); return false; }
  S.scrap -= p.cost;
  S.partOwn[id] = 1;
  jingle();
  toast(p.em + ' ' + p.n + ' 제작 완료!');
  checkMedals();
  saveNow();
  return true;
}
function equipPart(wid, id) {
  const p = PARTMAP[id], w = WMAP[wid];
  if (!p || !w || !S.partOwn[id] || !S.wepOwn[wid] || !slotsFor(w).some(s => s.id === p.slot)) return false;
  const eq = Object.assign({}, S.wpart[wid]);
  if (eq[p.slot] === id) delete eq[p.slot]; else eq[p.slot] = id;
  S.wpart[wid] = eq;
  saveNow();
  return true;
}
function buyGadget(id) {
  const g = GADMAP[id];
  if (!g || gadOwned(id)) return false;
  if ((S.scrap | 0) < g.cost) { errSfx(); toast('🔩 고철이 부족해요'); return false; }
  S.scrap -= g.cost;
  S.gadOwn[id] = 1;
  S.gad = id;
  jingle();
  toast(g.em + ' ' + g.n + ' 제작 완료!');
  checkMedals();
  saveNow();
  return true;
}
let workTab = 'part', workWep = 'pistol';
// 부품을 단 뒤의 실제 수치 (로비에서 비교해 볼 수 있어요)
function weaponSheet(w) {
  const inst = { id: w.id, pap: 0 };
  const mastery = (1 + mastLv(w.id) * .02) * (1 + wUpLv(w.id) * .1);
  const base = w.dmg * mastery, now = base * (1 + partStat(w.id, 'dmg'));
  const rows = [['💥 피해', base, now], ['⏱️ 초당 공격', 1 / w.rate, (1 + partStat(w.id, 'rate')) / w.rate]];
  if (!w.melee) {
    const d = partDef(inst, w);
    rows.push(['🔫 탄창', w.mag, magOf(inst)], ['🎒 예비 탄약', w.reserve, resOf(w, inst)], ['🔄 장전(초)', w.reload, w.reload / (1 + partStat(w.id, 'reload')), 1], ['📏 사거리', w.range, d.range]);
  }
  const fmt = v => (Math.round(v * 10) / 10).toString();
  return `<div class="detail">${rows.map(([n, a, b, low]) => { const diff = Math.abs(b - a) > .01, good = low ? b < a : b > a; return `<div class="statline"><span>${n}</span><b style="color:${diff ? (good ? '#4ade80' : '#f87171') : '#fff'}">${diff ? fmt(a) + ' → ' : ''}${fmt(b)}</b></div>`; }).join('')}</div>`;
}
function lobbyWork() {
  const tabs = [['part', '🔧 무기 부품'], ['gad', '🧨 투척 장비']];
  let h = `<div class="stats"><span>🔩 고철 ${fmtInt(S.scrap | 0)}</span><span>🧩 부품 ${Object.keys(S.partOwn).length} / ${PARTS.length}</span></div><div class="tabs">${tabs.map(([k, n]) => `<button data-wk="${k}" class="${workTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (workTab === 'gad') {
    h += '<p class="hint">고른 장비를 수류탄 대신 던져요. 매치 중에는 오른쪽 위 버튼(T)으로 바꿔요.</p>';
    for (const g of GADGETS) {
      const btn = curGad().id === g.id ? '<button class="eq">✅ 사용 중</button>' : gadOwned(g.id) ? `<button data-gaduse="${g.id}">고르기</button>` : `<button data-gadbuy="${g.id}" class="${(S.scrap | 0) < g.cost ? 'dis' : ''}">🔩 ${g.cost}</button>`;
      h += `<div class="row"><div class="em">${g.em}</div><div class="tx"><b>${g.n}</b><small>${g.d}</small></div>${btn}</div>`;
    }
    return h;
  }
  if (!S.wepOwn[workWep]) workWep = 'pistol';
  h += '<p class="hint">부품은 한 번 만들면 모든 무기에서 쓸 수 있고, 장착은 무기마다 따로 해요.</p><div class="camos">';
  for (const w of WEAPONS) if (S.wepOwn[w.id]) h += `<button data-wkwep="${w.id}" class="${workWep === w.id ? 'on' : ''}">${w.em} ${esc(w.n)}<small>부품 ${partsOf(w.id).length}</small></button>`;
  h += '</div>';
  const w = WMAP[workWep];
  h += weaponSheet(w);
  for (const s of slotsFor(w)) {
    h += `<h3>${s.n}</h3>`;
    for (const p of PARTS.filter(x => x.slot === s.id)) {
      const on = S.wpart[w.id] && S.wpart[w.id][s.id] === p.id;
      const btn = !S.partOwn[p.id] ? `<button data-pbuy="${p.id}" class="${(S.scrap | 0) < p.cost ? 'dis' : ''}">🔩 ${p.cost}</button>` : `<button data-peq="${p.id}" class="${on ? 'eq' : ''}">${on ? '✅ 떼기' : '달기'}</button>`;
      h += `<div class="row"><div class="em">${p.em}</div><div class="tx"><b>${p.n}</b><small>${p.d}</small></div>${btn}</div>`;
    }
  }
  return h;
}
function bindWork(root) {
  const on = (sel, fn) => root.querySelectorAll(sel).forEach(b => { b.onclick = () => { fn(b); renderLobby(); }; });
  on('[data-wk]', b => { workTab = b.dataset.wk; });
  on('[data-wkwep]', b => { workWep = b.dataset.wkwep; });
  on('[data-pbuy]', b => { if (buyPart(b.dataset.pbuy)) equipPart(workWep, b.dataset.pbuy); });
  on('[data-peq]', b => equipPart(workWep, b.dataset.peq));
  on('[data-gadbuy]', b => buyGadget(b.dataset.gadbuy));
  on('[data-gaduse]', b => { S.gad = b.dataset.gaduse; saveNow(); });
}

/* =====================================================================
   44. 🧟 새 좀비의 특별한 행동 (방패 · 분열 · 치료 · 땅굴)
   ===================================================================== */
function decorZombie(z) {
  const def = z.def, g = z.mesh, u = g.userData;
  const part = (geo, m, sx, sy, sz, x, y, zz) => {
    const o = mesh(geo, m, sx, sy, sz, x, y, zz, g);
    o.userData.base = o.material;
    u.parts.push(o);
    return o;
  };
  if (def.shieldz) {
    z.shieldHp = z.maxHp * def.shieldz;
    const sh = new THREE.Group();
    mesh(BOX, glowMat('#3b82f6', .25), 1.15, 1.35, .12, 0, 0, 0, sh);
    mesh(BOX, mat('#e2e8f0'), .16, 1.1, .02, 0, 0, -.08, sh);
    sh.position.set(0, 1.15, -.85);
    g.add(sh);
    z.shieldMesh = sh;
  }
  if (def.healer) {
    part(BOX, mat('#dc2626'), .12, .4, .04, 0, 1.25, -.24);
    part(BOX, mat('#dc2626'), .4, .12, .04, 0, 1.25, -.24);
    part(CYL, mat('#f8fafc'), .56, .18, .56, 0, 2.24, 0);
  }
  if (def.dig) {
    part(CON, mat('#a16207'), .35, .6, .35, 0, 2.38, 0);
    part(BOX, mat('#44403c'), .9, .5, .3, 0, 1.3, .35);
  }
  if (def.split) for (const s of [-1, 1]) part(SPH_LO, mat('#5eead4'), .35, .35, .35, s * .45, 1.55, .1);
}
function breakShield(z) {
  if (!z.shieldMesh) return;
  z.mesh.remove(z.shieldMesh);
  z.shieldMesh = null;
  z.shieldHp = 0;
  xAdd('shields');
  floatAt('🛡️ 방패 파괴!', z.x, z.h + 1, z.z, '#93c5fd', 18);
  for (let i = 0; i < 6; i++) particle(z.x, 1.3, z.z, 0x3b82f6, .22, .6, rnd(-4, 4), rnd(2, 5), rnd(-4, 4), 14);
}
// 정면에서 온 총알은 방패가 막아요 · 방패도 맞을수록 닳아요
function shieldBlock(z, d, o) {
  if (!z.shieldMesh || o.burnTick) return d;
  const front = Math.abs(angDiff(z.face, Math.atan2(P.x - z.x, P.z - z.z))) < 1.15;
  if (!front) return d;
  const heavy = o.splash || o.melee;
  z.shieldHp -= d * (heavy ? 1.5 : 1);
  if (z.shieldHp <= 0) breakShield(z);
  if (heavy || o.pierce) return d;
  spark(z.x, 1.3, z.z, 0x93c5fd, 2);
  return d * .15;
}
function specialZombie(z, dist) {
  const def = z.def;
  if (z.stun > 0 || z.frozen > 0) return;
  if (def.healer && z.abT <= 0) {
    z.abT = 3.5;
    let n = 0;
    for (const o of ZS) {
      if (o === z || o.dead || o.boss || o.hp >= o.maxHp || d2(o.x, o.z, z.x, z.z) > 8) continue;
      o.hp = Math.min(o.maxHp, o.hp + o.maxHp * .15);
      spark(o.x, 2, o.z, 0x4ade80, 2);
      if (++n >= 6) break;
    }
    if (n) floatAt('💚 치료', z.x, 3, z.z, '#86efac', 15);
  }
  if (def.dig && z.abT <= 0 && dist > 9 && !P.down) {
    z.abT = 7;
    for (let i = 0; i < 5; i++) puff(z.x, .3, z.z, '#78716c', 1.4, .7);
    const a = rnd(0, Math.PI * 2);
    const o = { x: P.x + Math.cos(a) * 4.5, z: P.z + Math.sin(a) * 4.5 };
    pushOut(o, z.r);
    z.x = o.x;
    z.z = o.z;
    z.spawnT = 1.1;
    z.mesh.userData.hb.visible = false;
    for (let i = 0; i < 5; i++) puff(z.x, .3, z.z, '#a8a29e', 1.4, .9);
    sfx(90, .35, 'sawtooth', .04);
  }
}
function specialDeath(z) {
  if (!z.def.split || z.splitChild || MT.state !== 'wave') return;
  xAdd('splitk');
  for (let i = 0; i < z.def.split; i++) {
    const a = i / z.def.split * Math.PI * 2;
    const c = spawnZombie('walker', { at: { x: z.x + Math.cos(a) * 1.4, z: z.z + Math.sin(a) * 1.4 } });
    MT.alive++;
    c.splitChild = true;
    c.hp = c.maxHp = c.maxHp * .5;
    c.spd *= 1.4;
    c.r *= .7;
    c.mesh.scale.multiplyScalar(.65);
  }
}

/* =====================================================================
   45. 🛢️ 경기장 장치 (폭발통 · 치료대 · 탄약대 · 발전기 · 사이렌)
   ===================================================================== */
const BARRELS = [];
const GADGET_PADS = [];
function freeSpot(minP, r, reach) {
  let o = { x: 0, z: 0 };
  const lim = ARENA - 5;
  for (let k = 0; k < 30; k++) {
    const x = clamp(reach ? P.x + rnd(-reach, reach) : rnd(-lim, lim), -lim, lim);
    const z = clamp(reach ? P.z + rnd(-reach, reach) : rnd(-lim, lim), -lim, lim);
    o = { x, z };
    pushOut(o, r);
    if (Math.abs(o.x - x) + Math.abs(o.z - z) < .01 && !inLava(x, z) && d2(x, z, P.x, P.z) >= minP) break;
  }
  return o;
}
function addBarrel() {
  const s = freeSpot(7, 1.2);
  const g = new THREE.Group();
  mesh(CYL, mat('#b91c1c'), 1.1, 1.4, 1.1, 0, .7, 0, g);
  mesh(CYL, mat('#facc15'), 1.14, .18, 1.14, 0, .95, 0, g);
  mesh(CYL, mat('#7f1d1d'), .9, .1, .9, 0, 1.44, 0, g);
  g.position.set(s.x, 0, s.z);
  scene.add(g);
  const b = { x: s.x, z: s.z, mesh: g, hp: 40, fuse: 0 };
  BARRELS.push(b);
  return b;
}
function hurtBarrel(b, d) {
  if (b.fuse > 0) return;
  b.hp -= d;
  spark(b.x, 1.2, b.z, 0xfb923c, 2);
  if (b.hp <= 0) b.fuse = .2;
}
function barrelsInRadius(x, z, r, d) {
  for (const b of BARRELS) if (d2(b.x, b.z, x, z) < r + .6) hurtBarrel(b, d);
}
function barrelsOnRay(ox, oz, dx, dz, len, d) {
  for (const b of BARRELS) {
    const rx = b.x - ox, rz = b.z - oz, t = rx * dx + rz * dz;
    if (t < 0 || t > len) continue;
    if (Math.abs(rx * dz - rz * dx) < .75) hurtBarrel(b, d);
  }
}
function barrelsInArc(d, arc, reach, dmg) {
  for (const b of BARRELS) {
    const dx = b.x - P.x, dz = b.z - P.z;
    if (Math.hypot(dx, dz) < reach + .6 && Math.abs(angDiff(d, Math.atan2(dx, dz))) < arc) hurtBarrel(b, dmg);
  }
}
function updateBarrels(dt) {
  for (let i = BARRELS.length - 1; i >= 0; i--) {
    const b = BARRELS[i];
    if (b.fuse <= 0) continue;
    b.fuse -= dt;
    if (b.fuse > 0) continue;
    scene.remove(b.mesh);
    BARRELS.splice(i, 1);
    xAdd('barrels');
    explodeAt(b.x, b.z, 5.5, 220 + MT.wave * 24, 'barrel', 0xef4444, { safe: 1 });
    if (d2(P.x, P.z, b.x, b.z) < 3.5) hurtPlayer(18, 'self');
  }
}
function addDevice(kind) {
  const def = DEVICES[kind], s = freeSpot(6, 2);
  const g = new THREE.Group();
  mesh(BOX, mat('#334155'), 1.3, 1.1, 1.3, 0, .55, 0, g);
  const lamp = mesh(SPH_LO, glowMat(def.col, .8), .55, .55, .55, 0, 1.45, 0, g);
  const ring = mesh(RING, basic(new THREE.Color(def.col).getHex(), .45), 2.4, 2.4, 1, 0, .07, 0, g);
  ring.rotation.x = -Math.PI / 2;
  const l = label(def.em + ' ' + def.n, '#fff', .7);
  l.position.y = 2.4;
  g.add(l);
  g.position.set(s.x, 0, s.z);
  scene.add(g);
  const v = { kind, def, x: s.x, z: s.z, mesh: g, lamp, ring, cd: 0, on: 0, tick: 0 };
  GADGET_PADS.push(v);
  return v;
}
function nearDevice() { return GADGET_PADS.find(v => d2(v.x, v.z, P.x, P.z) < 2.6) || null; }
function useDevice() {
  const v = nearDevice();
  if (!v || !MT.on || P.down || anyPanel()) return false;
  if (v.cd > 0) { toast('⏳ ' + Math.ceil(v.cd) + '초 뒤에 다시 쓸 수 있어요'); return false; }
  if (v.kind === 'heal' && MT.hp >= MT.maxHp) { toast('체력이 가득해요'); return false; }
  if (!pay(v.def.price)) return false;
  v.cd = v.def.cd;
  if (v.kind === 'heal') MT.hp = Math.min(MT.maxHp, MT.hp + MT.maxHp * .6);
  else if (v.kind === 'ammo') { MT.weps.forEach(w => { w.ammo = magOf(w); w.reserve = resOf(WMAP[w.id], w); }); updateWeaponHud(); }
  else if (v.kind === 'fence') v.on = 12;
  else if (v.kind === 'horn') {
    slide(900, 300, 1, 'sawtooth', .06);
    for (const z of ZS) if (!z.dead && d2(z.x, z.z, v.x, v.z) < 16) z.stun = Math.max(z.stun, z.boss ? 1.2 : 4);
    boom(v.x, v.z, 12, 0xfb923c, true);
  }
  xAdd('devices');
  banner(v.def.em + ' ' + v.def.n, v.def.col, 1200, v.def.d);
  return true;
}
function updateDevices(dt) {
  for (const v of GADGET_PADS) {
    v.cd = Math.max(0, v.cd - dt);
    v.lamp.visible = v.cd <= 0 || Math.floor(v.cd * 2) % 2 === 0;
    v.ring.rotation.z += dt;
    if (v.on <= 0) continue;
    v.on -= dt;
    v.tick -= dt;
    if (v.tick > 0) continue;
    v.tick = .45;
    for (const z of ZS) {
      if (z.dead || z.spawnT > 0 || d2(z.x, z.z, v.x, v.z) > 7) continue;
      zap(v.x, 1.5, v.z, z.x, 1.3, z.z);
      hitZombie(z, 28 + MT.wave * 5, { splash: 1 });
      z.stun = Math.max(z.stun, .15);
    }
  }
  const v = nearDevice(), el = $('useBtn');
  const show = v && !P.down ? v.def.em + ' ' + v.def.n + (v.cd > 0 ? ' · ' + Math.ceil(v.cd) + '초' : ' 쓰기 🪙' + v.def.price) : '';
  if (el.dataset.t !== show) { el.dataset.t = show; el.textContent = show; el.style.display = show ? 'block' : 'none'; }
}
function setupDevices() {
  const kinds = Object.keys(DEVICES).sort(() => Math.random() - .5).slice(0, 3);
  kinds.forEach(addDevice);
  for (let i = 0; i < 5; i++) addBarrel();
}

/* =====================================================================
   46. 🚩 웨이브 현장 임무
   ===================================================================== */
let OBJ = null;
function objMarker(x, z, col, r, txt) {
  const g = new THREE.Group();
  const ring = mesh(RING, basic(col, .7), r, r, 1, 0, .12, 0, g);
  ring.rotation.x = -Math.PI / 2;
  mesh(CYL, basic(col, .18), .8, 14, .8, 0, 7, 0, g);
  if (txt) { const l = label(txt, '#fff', 1); l.position.y = 3.4; g.add(l); }
  g.position.set(x, 0, z);
  scene.add(g);
  return g;
}
function survivorMesh() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) mesh(BOX, mat('#1d4ed8'), .3, .75, .32, s * .18, .38, 0, g);
  mesh(BOX, mat('#f97316'), .72, .75, .4, 0, 1.12, 0, g);
  mesh(BOX, mat('#fcd9b6'), .5, .5, .5, 0, 1.75, 0, g);
  mesh(BOX, mat('#451a03'), .54, .18, .54, 0, 2.06, 0, g);
  const l = label('🙋 도와줘!', '#fde68a', .6);
  l.position.y = 2.7;
  g.add(l);
  scene.add(g);
  return g;
}
function startObjective(id) {
  clearObjective();
  const def = OBJECTIVES.find(o => o.id === id);
  if (!def) return null;
  const o = { def, id, p: 0, t: def.time, goal: def.goal, items: [], meshes: [], base: MT.kills, z: null };
  if (id === 'hold') {
    const s = freeSpot(6, 3, 16);
    o.x = s.x; o.z0 = s.z;
    o.meshes.push(objMarker(s.x, s.z, 0x22c55e, 4.5, '🚩'));
  } else if (id === 'parts') {
    for (let i = 0; i < 3; i++) {
      const s = freeSpot(8, 1.5, 22);
      const m = objMarker(s.x, s.z, 0xfacc15, 1.2, '⚙️');
      o.items.push({ x: s.x, z: s.z, mesh: m });
      o.meshes.push(m);
    }
  } else if (id === 'rescue') {
    const s = freeSpot(10, 1.5, 24), e = freeSpot(14, 2, 28);
    const m = survivorMesh();
    m.position.set(s.x, 0, s.z);
    o.npc = { x: s.x, z: s.z, mesh: m, follow: false };
    o.x = e.x; o.z0 = e.z;
    o.meshes.push(m, objMarker(e.x, e.z, 0x38bdf8, 3, '🚁'));
  } else if (id === 'hunt') {
    const z = spawnZombie(pick(['runner', 'armored', 'brute']), { elite: true });
    MT.alive++;
    const l = label('🎯', '#fff', 1.4);
    l.position.y = (z.h || 2) / (z.mesh.userData.s || 1) + 1.4;
    z.mesh.add(l);
    o.z = z;
  }
  OBJ = o;
  banner(def.em + ' 현장 임무: ' + def.n, '#a7f3d0', 2200, def.d);
  updateObjHud();
  return o;
}
function clearObjective() {
  if (!OBJ) return;
  OBJ.meshes.forEach(m => { scene.remove(m); disposeTree(m); });
  OBJ = null;
  $('objChip').style.display = 'none';
}
const objReward = () => ({ coin: 250 + MT.wave * 40, scrap: 6 + Math.floor(MT.wave / 2) });
function finishObjective(ok) {
  if (!OBJ) return;
  const def = OBJ.def;
  if (ok) {
    const r = objReward();
    addCoins(r.coin);
    const sc = gainScrap(r.scrap, true);
    xAdd('obj');
    if (def.id === 'rescue') { xAdd('rescue'); dropPower(P.x + 2, P.z); }
    MT.objDone = (MT.objDone | 0) + 1;
    jingle();
    banner('✅ ' + def.n + ' 성공!', '#4ade80', 2200, '🪙 +' + fmtInt(r.coin) + ' · 🔩 +' + sc);
  } else {
    killFeed('❌ 현장 임무 실패: ' + def.n, '#fca5a5');
    if (OBJ.z && !OBJ.z.dead) { removeZombie(OBJ.z); MT.alive = Math.max(0, MT.alive - 1); }
  }
  clearObjective();
}
function objEvent(kind) {
  if (!OBJ) return;
  if (kind === 'crit' && OBJ.id === 'crits') OBJ.p++;
  if (kind === 'hurt' && OBJ.id === 'nohit') OBJ.p = 0;
}
function updateObjective(dt) {
  const o = OBJ;
  if (!o) return;
  o.t -= dt;
  if (o.id === 'hold') { if (!P.down && d2(P.x, P.z, o.x, o.z0) < 4.5) o.p += dt; }
  else if (o.id === 'parts') {
    for (let i = o.items.length - 1; i >= 0; i--) {
      const it = o.items[i];
      if (P.down || d2(P.x, P.z, it.x, it.z) > 1.8) continue;
      scene.remove(it.mesh);
      o.items.splice(i, 1);
      o.p++;
      coinSfx();
    }
  } else if (o.id === 'rescue') {
    const n = o.npc, dist = d2(n.x, n.z, P.x, P.z);
    if (!n.follow && dist < 2.5 && !P.down) { n.follow = true; toast('🙋 따라갈게요! 파란 기둥으로 가요'); }
    if (n.follow && dist > 2.2) {
      const sp = Math.min(7.5, dist * 2) * dt;
      n.x += (P.x - n.x) / dist * sp;
      n.z += (P.z - n.z) / dist * sp;
      pushOut(n, .5);
      n.mesh.rotation.y = Math.atan2(P.x - n.x, P.z - n.z);
      n.mesh.position.set(n.x, Math.abs(Math.sin(o.t * 9)) * .18, n.z);
    }
    if (n.follow && d2(n.x, n.z, o.x, o.z0) < 3) o.p = 1;
  } else if (o.id === 'hunt') {
    if (o.z.dead) o.p = 1;
  } else if (o.id === 'nohit') o.p += dt;
  else if (o.id === 'rampage') o.p = MT.kills - o.base;
  if (o.p >= o.goal) finishObjective(true);
  else if (o.t <= 0) finishObjective(false);
  else updateObjHud();
}
function updateObjHud() {
  const o = OBJ, el = $('objChip');
  if (!o) { el.style.display = 'none'; return; }
  const txt = `${o.def.em} ${o.def.n} <b>${Math.floor(o.p)}/${o.goal}</b> <small>⏱ ${Math.ceil(Math.max(0, o.t))}</small>`;
  if (el.innerHTML !== txt) el.innerHTML = txt;
  el.style.display = 'block';
}
function maybeObjective() {
  if (OBJ || MT.practice || MT.challenge || MT.wave < 2 || MT.wave % 5 === 0) return;
  if (MT.wave !== 2 && Math.random() > .6) return;
  const pool = OBJECTIVES.filter(d => d.id !== MT.lastObj);
  const d = pick(pool);
  MT.lastObj = d.id;
  MT.objDelay = { id: d.id, t: 3.5 };
}

/* =====================================================================
   47. 매치 연결 (시작 · 웨이브 · 매 프레임 · 끝)
   ===================================================================== */
function xStart() {
  MT.cards = {};
  MT.booms = [];
  MT.offer = null;
  MT.scrap = 0;
  MT.maxHp = maxHpCalc();
  MT.hp = MT.maxHp;
  MT.armor = facLv('forge') * 12;
  setupDevices();
  updateCardHud();
  updateGadgetHud();
  vStart();
  plusStart();
}
function xClear() {
  plusClear();
  vClear();
  clearObjective();
  BARRELS.forEach(b => scene.remove(b.mesh));
  BARRELS.length = 0;
  GADGET_PADS.forEach(v => { scene.remove(v.mesh); disposeTree(v.mesh); });
  GADGET_PADS.length = 0;
  DECOYS.forEach(d => scene.remove(d.mesh));
  DECOYS.length = 0;
  $('useBtn').style.display = 'none';
  $('useBtn').dataset.t = '';
  $('cardBtn').style.display = 'none';
  $('cardStrip').innerHTML = '';
}
function xWaveStart() {
  maybeObjective();
  plusWaveStart();
}
function xWaveClear(w) {
  MT.objDelay = null;
  if (OBJ && OBJ.id !== 'parts' && OBJ.id !== 'rescue') finishObjective(false);   // 줍기 · 구출은 준비 시간에도 이어져요
  MT.booms.length = 0;
  const armor = cardSum('waveArmor');
  if (armor) MT.armor = Math.min(100, MT.armor + armor);
  MT.grenades += cardSum('waveGren');
  if (BARRELS.length < 5) addBarrel();
  if (BARRELS.length < 5) addBarrel();
  gainScrap(1 + Math.floor(w / 4), true);
  xAdd('vwave');
  if (w % PEDDLER_EVERY === 0 && !MT.op) spawnPeddler();
  if (w === 1 || w % 3 === 0) offerCards();
  plusWaveClear(w);
}
function xUpdate(dt) {
  vUpdate(dt);
  plusUpdate(dt);
  updateArrows();
  if (MT.objDelay && MT.state === 'wave') {
    MT.objDelay.t -= dt;
    if (MT.objDelay.t <= 0) { const id = MT.objDelay.id; MT.objDelay = null; startObjective(id); }
  }
  updateObjective(dt);
  updateBooms(dt);
  updateBarrels(dt);
  updateDevices(dt);
  updateDecoys(dt);
  if (MT.offer && MT.offerT > 0) {
    MT.offerT -= dt;
    if (MT.offerT <= 0) openCards();
  }
  const waiting = MT.offer && MT.offerT <= 0 ? 'block' : 'none';
  if ($('cardBtn').style.display !== waiting) $('cardBtn').style.display = waiting;
}
function xMinimap(tx, tz) {
  const dot = (x, z, col, r) => { mmc.fillStyle = col; mmc.beginPath(); mmc.arc(tx(x), tz(z), r, 0, 7); mmc.fill(); };
  for (const b of BARRELS) dot(b.x, b.z, '#ef4444', 2);
  for (const v of GADGET_PADS) dot(v.x, v.z, v.def.col, 3.5);
  for (const v of PLACED) dot(v.x, v.z, v.def.col, 2.5);
  plusMinimap(tx, tz);
  if (!OBJ) return;
  if (OBJ.x !== undefined) dot(OBJ.x, OBJ.z0, OBJ.id === 'hold' ? '#22c55e' : '#38bdf8', 6);
  for (const it of OBJ.items) dot(it.x, it.z, '#facc15', 4);
  if (OBJ.npc) dot(OBJ.npc.x, OBJ.npc.z, '#fb923c', 4);
  if (OBJ.z && !OBJ.z.dead) dot(OBJ.z.x, OBJ.z.z, '#f472b6', 5);
}
function xResultHtml() {
  return `<div class="stats"><span>🔩 고철 +${fmtInt(MT.scrap | 0)}</span><span>🚩 임무 ${MT.objDone | 0}개</span><span>🃏 증강 ${Object.values(MT.cards || {}).reduce((a, b) => a + b, 0)}장</span></div>` + vResultHtml();
}

/* =====================================================================
   48. 🏕️ 생존 기지 — 시설 · 원정대 · 훈장 · 카드 도감
   - 원정대는 실제 시간으로 움직여서 게임을 꺼 두어도 돌아와요
   ===================================================================== */
const FAC_MAX = 5;
const facCost = (f, lv) => Math.floor(f.base * Math.pow(1.7, lv));
function buyFacility(id) {
  const f = FACILITIES.find(x => x.id === id);
  if (!f) return false;
  const lv = facLv(id), c = facCost(f, lv);
  if (lv >= FAC_MAX) return false;
  if ((S.scrap | 0) < c) { errSfx(); toast('🔩 고철이 부족해요'); return false; }
  S.scrap -= c;
  S.base[id] = lv + 1;
  jingle();
  toast(f.em + ' ' + f.n + ' ' + (lv + 1) + '단계!');
  checkMedals();
  saveNow();
  return true;
}
const expMs = e => Math.round(e.min * 60000 * (1 - facLv('radio') * .08));
const expLeft = now => (S.exp ? Math.max(0, S.exp.end - (now || Date.now())) : 0);
function sendExpedition(id) {
  const e = EXPEDITIONS.find(x => x.id === id);
  if (!e || S.exp) return false;
  S.exp = { id, end: Date.now() + expMs(e) };
  sfx(520, .15, 'triangle', .05);
  toast(e.em + ' 원정대가 ' + e.n + '(으)로 떠났어요');
  saveNow();
  return true;
}
function claimExpedition() {
  if (!S.exp || expLeft() > 0) return false;
  const e = EXPEDITIONS.find(x => x.id === S.exp.id);
  S.exp = null;
  if (!e) return false;
  const scrap = Math.round(ri(e.scrap[0], e.scrap[1]) * (1 + facLv('junk') * .1)), gem = ri(e.gem[0], e.gem[1]);
  S.scrap = (S.scrap | 0) + scrap;
  S.gems += gem;
  xAdd('scrap', scrap);
  xAdd('exps');
  bigJingle();
  toast('🎒 원정 보상: 🔩 ' + scrap + (gem ? ' · 💎 ' + gem : ''), 2800);
  saveNow();
  return true;
}
const baseReady = () => !!S.exp && expLeft() <= 0;
let baseTab = 'fac';
function baseFacHtml() {
  let h = '<p class="hint">시설은 모든 판에 효과가 있어요. 고철은 좀비 · 현장 임무 · 원정에서 얻어요.</p>';
  for (const f of FACILITIES) {
    const lv = facLv(f.id), c = facCost(f, lv);
    h += `<div class="row"><div class="em">${f.em}</div><div class="tx"><b>${f.n} <small>Lv.${lv}/${FAC_MAX}</small></b><small>${f.d}</small><div class="pips">${Array.from({ length: FAC_MAX }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>${lv >= FAC_MAX ? '<button class="dis">MAX</button>' : `<button data-fac="${f.id}" class="${(S.scrap | 0) < c ? 'dis' : ''}">🔩 ${c}</button>`}</div>`;
  }
  return h;
}
function baseExpHtml() {
  let h = '<p class="hint">원정대는 한 번에 한 팀만 보낼 수 있어요.</p>';
  for (const e of EXPEDITIONS) {
    const here = S.exp && S.exp.id === e.id;
    let btn;
    if (here) btn = expLeft() > 0 ? `<button class="dis" id="expTimer">⏳ ${fmtTime(expLeft() / 1000)}</button>` : '<button data-expclaim="1">🎒 보상 받기</button>';
    else btn = S.exp ? '<button class="dis">대기</button>' : `<button data-exp="${e.id}">보내기</button>`;
    h += `<div class="row"><div class="em">${e.em}</div><div class="tx"><b>${e.n}</b><small>${e.d} · ${fmtTime(expMs(e) / 1000)}<br>🔩 ${e.scrap[0]}~${e.scrap[1]} · 💎 ${e.gem[0]}~${e.gem[1]}</small></div>${btn}</div>`;
  }
  return h;
}
function baseMedalHtml() {
  const got = MEDALS.filter(m => S.medal[m.id]).length;
  let h = `<div class="stats"><span>🎗 훈장 ${got} / ${MEDALS.length}</span></div><div class="agrid">`;
  const names = { opwin: '작전 성공', sups: '지원 호출', nests: '둥지 파괴', chargers: '돌진 좀비', wardens: '수호 좀비', obj: '현장 임무', cards: '카드 고르기', carddex: '카드 종류', barrels: '폭발통', devices: '장치 사용', rescue: '생존자 구출', scrap: '누적 고철', parts: '부품 제작', gadgets: '투척 장비 종류', exps: '원정 완료', baselv: '시설 단계 합', splitk: '분열 좀비', shields: '방패 파괴', trapset: '함정 설치', trapk: '함정 처치', combo: '함정 연계', crafted: '물건 제작', used: '물건 사용', oddk: '주머니 좀비', quests: '의뢰 완료', delivers: '배달' };
  for (const m of MEDALS) h += `<div class="ac ${S.medal[m.id] ? '' : 'lock'}"><div class="e">${S.medal[m.id] ? m.em : '🔒'}</div><b>${m.n}</b><small>${names[m.k]} ${fmtInt(Math.min(medalValue(m.k), m.v))}/${fmtInt(m.v)}<br>💎 ${m.gem}</small></div>`;
  return h + '</div>';
}
function baseCardHtml() {
  let h = `<div class="stats"><span>🃏 ${Object.keys(S.cardSeen).length} / ${CARDS.length} 종류 사용</span></div><p class="hint">1웨이브와 3 · 6 · 9…웨이브를 깨면 카드를 골라요.</p>`;
  for (const c of CARDS) {
    const n = S.cardSeen[c.id] | 0, r = CARD_RAR[c.rar];
    h += `<div class="row ${n ? '' : 'lockrow'}"><div class="em">${n ? c.em : '❔'}</div><div class="tx"><b style="color:${r.col}">${n ? esc(c.n) : '???'} <small>${r.n}</small></b><small>${esc(c.d)} · 최대 ${c.max}장${n ? ' · ' + n + '번 고름' : ''}</small></div></div>`;
  }
  h += '<h3>🔗 카드 조합</h3>';
  for (const s of SYNERGIES) {
    const known = s.need.every(id => S.cardSeen[id]);
    h += `<div class="row ${known ? '' : 'lockrow'}"><div class="em">${s.em}</div><div class="tx"><b>${s.n}</b><small>${s.need.map(id => S.cardSeen[id] ? CARDMAP[id].em + ' ' + CARDMAP[id].n : '❔ ???').join(' + ')} → ${s.d}</small></div></div>`;
  }
  return h;
}
function lobbyBase() {
  const tabs = [['fac', '🏗️ 시설'], ['exp', '🗺️ 원정대' + (baseReady() ? ' 🔴' : '')], ['medal', '🎗 훈장'], ['card', '🃏 카드 도감']];
  const body = { fac: baseFacHtml, exp: baseExpHtml, medal: baseMedalHtml, card: baseCardHtml }[baseTab] || baseFacHtml;
  return `<div class="stats"><span>🔩 고철 ${fmtInt(S.scrap | 0)}</span><span>🏕️ 시설 ${baseTotal()} / ${FACILITIES.length * FAC_MAX}</span></div><div class="tabs">${tabs.map(([k, n]) => `<button data-bk="${k}" class="${baseTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${body()}`;
}
function bindBase(root) {
  const on = (sel, fn) => root.querySelectorAll(sel).forEach(b => { b.onclick = () => { fn(b); renderLobby(); }; });
  on('[data-bk]', b => { baseTab = b.dataset.bk; });
  on('[data-fac]', b => buyFacility(b.dataset.fac));
  on('[data-exp]', b => sendExpedition(b.dataset.exp));
  on('[data-expclaim]', claimExpedition);
}
// 원정 남은 시간은 글자만 1초마다 바꿔요
setInterval(() => {
  const el = $('expTimer');
  if (!el || !S.exp) return;
  if (expLeft() <= 0) renderLobby();
  else el.textContent = '⏳ ' + fmtTime(expLeft() / 1000);
}, 1000);
function fixExtraSave(s) {
  s.scrap = isFinite(s.scrap) ? Math.max(0, Math.floor(s.scrap)) : 0;
  if (!GADMAP[s.gad] || (s.gad !== 'frag' && !s.gadOwn[s.gad])) s.gad = 'frag';
  if (!s.exp || !EXPEDITIONS.some(e => e.id === s.exp.id) || !isFinite(s.exp.end)) s.exp = null;
  for (const id in s.wpart) if (!s.wpart[id] || typeof s.wpart[id] !== 'object') delete s.wpart[id];
}
tap('useBtn', useDevice);
tap('gearBtn', cycleGadget);
tap('cardBtn', openCards);
addEventListener('keydown', e => {
  if (e.repeat || !MT.on || anyPanel()) return;
  if (e.code === 'KeyH') useDevice();
  if (e.code === 'KeyT') cycleGadget();
  if (e.code === 'KeyN') openCards();
});

/* =====================================================================
   49. 🧬 돌연변이 좀비 — 돌진 · 박격 · 수호 · 둥지
   - 모든 공격은 바닥 표시를 먼저 보여 줘서 보고 피할 수 있어요
   ===================================================================== */
Object.assign(ZINFO, {
  charger: '빨간 길이 보이면 옆으로 비켜요! 벽에 부딪히면 잠깐 기절해요.',
  mortar: '멀리서 폭탄을 쏘아 올려요. 빨간 원에서 벗어나요. 좀비도 같이 맞아요.',
  warden: '청록색 원 안의 좀비는 피해를 덜 받아요. 가장 먼저 잡아요!',
  nest: '움직이지 않지만 좀비를 계속 낳아요. 작전 모드에서 만나요.'
});
TIPS.push(
  '💡 돌진 좀비를 벽 쪽으로 유인하면 스스로 기절해요',
  '💡 박격 좀비의 폭탄은 다른 좀비도 다치게 해요',
  '💡 💠 수호 좀비가 있으면 먼저 처치해야 피해가 제대로 들어가요',
  '💡 로비 🎖️ 작전에서 별을 모으면 새 전술 지원이 열려요',
  '💡 지원 게이지가 차면 왼쪽 위 버튼(U · I)으로 불러요'
);
const WARDENS = [];
const SHELLS = [];
const WARD_R = 7;
function flatRing(col, op, r, parent) {
  const ring = mesh(RING, basic(col, op), r, r, 1, 0, .1, 0, parent);
  ring.rotation.x = -Math.PI / 2;
  return ring;
}
function decorMutant(z) {
  const def = z.def, g = z.mesh, u = g.userData;
  const part = (geo, m, sx, sy, sz, x, y, zz) => {
    const o = mesh(geo, m, sx, sy, sz, x, y, zz, g);
    o.userData.base = o.material;
    u.parts.push(o);
    return o;
  };
  const s = u.s || 1;
  if (def.charger) {
    for (const side of [-1, 1]) {
      const horn = part(CON, mat('#fef3c7'), .16, .55, .16, side * .26, 2.18, -.2);
      horn.rotation.x = -1.1;
      part(BOX, mat('#7c2d12'), .4, .3, .5, side * .55, 1.65, 0);
    }
    // 돌진 예고 길 (좀비가 바라보는 쪽)
    const lane = mesh(PLANE, basic(0xef4444, .35), 1.5 / s, 15 / s, 1, 0, .12, -8 / s, g);
    lane.rotation.x = -Math.PI / 2;
    lane.visible = false;
    z.lane = lane;
    z.cs = 'idle';
    z.cT = rnd(.6, 1.8);
  }
  if (def.mortar) {
    const tube = part(CYL, mat('#27272a'), .42, 1.1, .42, 0, 1.85, .42);
    tube.rotation.x = .5;
    part(BOX, mat('#52525b'), .7, .6, .3, 0, 1.25, .38);
    z.cT = rnd(2, 4);
  }
  if (def.warden) {
    const orb = part(SPH_LO, glowMat('#2dd4bf', .9), .45, .45, .45, 0, 2.55, 0);
    orb.userData.orb = 1;
    z.orb = orb;
    z.wardRing = flatRing(0x2dd4bf, .35, WARD_R / s, g);
  }
}
function buildNestMesh(u, g, add) {
  add(SPH, '#701a75', 3, 1.5, 3, 0, .55, 0);
  add(SPH, '#86198f', 2, 1.6, 2, .2, 1.3, .1);
  add(SPH_LO, '#a21caf', 1.2, 1.2, 1.2, -.4, 2.1, -.2);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    const thorn = add(CON, '#4a044e', .35, 1.1, .35, Math.cos(a) * 1.35, .8, Math.sin(a) * 1.35);
    thorn.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7);
    mesh(SPH_LO, basic(0xf0abfc), .22, .22, .22, Math.cos(a + .4) * 1.05, 1.15 + (i % 3) * .25, Math.sin(a + .4) * 1.05, g).userData.eye = 1;
  }
}
function setLane(z, on) { if (z.lane) z.lane.visible = on; }
function chargerAct(z, dist, dt) {
  if (z.stun > 0 || z.frozen > 0) {
    if (z.cs !== 'idle') { z.cs = 'idle'; z.cT = 3; setLane(z, false); }
    return false;
  }
  z.cT -= dt;
  if (z.cs === 'idle') {
    if (z.cT <= 0 && !P.down && dist > 4 && dist < 16) {
      z.cs = 'aim';
      z.cT = .95;
      const a = Math.atan2(P.x - z.x, P.z - z.z);
      z.cdx = Math.sin(a);
      z.cdz = Math.cos(a);
      setLane(z, true);
      sfx(110, .5, 'sawtooth', .05);
    }
    return false;
  }
  z.face = Math.atan2(z.cdx, z.cdz);
  if (z.cs === 'aim') {
    if (z.cT <= 0) { z.cs = 'dash'; z.cT = .75; z.cHit = false; setLane(z, false); slide(500, 90, .5, 'square', .04); }
    return true;
  }
  if (z.cs === 'dash') {
    const sp = 21 * (z.slowT > 0 ? .55 : 1) * (TIME_SLOW > 0 ? .35 : 1);
    const nx = z.x + z.cdx * sp * dt, nz = z.z + z.cdz * sp * dt;
    const o = { x: nx, z: nz };
    pushOut(o, z.r * .8);
    const crashed = Math.abs(o.x - nx) + Math.abs(o.z - nz) > .12;
    z.x = o.x;
    z.z = o.z;
    if (Math.random() < .7) puff(z.x, .4, z.z, '#a8a29e', 1.2, .4);
    if (!z.cHit && !P.down && d2(z.x, z.z, P.x, P.z) < z.r + .9) {
      z.cHit = true;
      hurtPlayer(z.dmg * 1.7, 'charger', z);
      P.dvx = z.cdx * 17;
      P.dvz = z.cdz * 17;
      P.dashT = .18;
      shake(.5);
    }
    if (!z.cHit && opHitBy(z)) { z.cHit = true; opDamage(z.dmg * 2); }
    if (crashed) {
      z.cs = 'idle';
      z.cT = 4.5;
      z.stun = 2.2;
      floatAt('💫 쾅!', z.x, z.h + 1, z.z, '#fde047', 20);
      noise(.3, .1, 500);
      shake(.35);
      hitZombie(z, z.maxHp * .12, { splash: 1 });
    } else if (z.cT <= 0) { z.cs = 'idle'; z.cT = 4; }
    return true;
  }
  return false;
}
function mortarAct(z, dist, dt) {
  if (z.stun > 0 || z.frozen > 0) return false;
  z.cT -= dt;
  if (z.cT <= 0 && dist < 30 && !P.down) {
    z.cT = 4.6;
    // 플레이어가 가던 방향을 조금 앞서 노려요
    fireShell(z, clamp(P.x + P.vx * .55, -ARENA, ARENA), clamp(P.z + P.vz * .55, -ARENA, ARENA));
  }
  return dist < 17 && dist > 6;
}
function fireShell(z, x, zz) {
  const g = new THREE.Group();
  flatRing(0xef4444, .8, 3.2, g);
  const fill = flatRing(0xf97316, .4, .5, g);
  g.position.set(x, 0, zz);
  scene.add(g);
  const orb = mesh(SPH_LO, glowMat('#f97316', .9), .6, .6, .6, z.x, 2.4, z.z);
  SHELLS.push({ x, z: zz, sx: z.x, sz: z.z, t: 0, T: 1.45, ring: g, fill, orb, dmg: z.dmg * 1.3 });
  slide(260, 800, .4, 'triangle', .035);
}
function updateShells(dt) {
  for (let i = SHELLS.length - 1; i >= 0; i--) {
    const s = SHELLS[i];
    s.t += dt;
    const k = Math.min(1, s.t / s.T);
    s.orb.position.set(lerp(s.sx, s.x, k), 2.4 * (1 - k) + Math.sin(k * Math.PI) * 9, lerp(s.sz, s.z, k));
    s.fill.scale.setScalar(.4 + k * 2.8);
    if (k < 1) continue;
    dropShell(i);
    boom(s.x, s.z, 3.4, 0xf97316);
    if (!P.down && d2(P.x, P.z, s.x, s.z) < 3.3) hurtPlayer(s.dmg, 'mortar');
    for (const o of ZS) if (!o.dead && !o.def.mortar && !o.def.nest && d2(o.x, o.z, s.x, s.z) < 3.3) hitZombie(o, 90 + MT.wave * 8, { splash: 1 });
    opSplash(s.x, s.z, 3.3, s.dmg);
    barrelsInRadius(s.x, s.z, 3, 80);
  }
}
function dropShell(i) {
  const s = SHELLS[i];
  scene.remove(s.ring);
  scene.remove(s.orb);
  SHELLS.splice(i, 1);
}
function nestAct(z, dt) {
  if (z.homeX === undefined) { z.homeX = z.x; z.homeZ = z.z; z.cT = 2.5; }
  z.x = z.homeX;
  z.z = z.homeZ;
  z.kvx = z.kvz = 0;
  const pulse = 1 + Math.sin(z.t * 3) * .04;
  z.mesh.scale.set(pulse, 2 - pulse, pulse);
  if (z.stun > 0 || z.frozen > 0) return;
  z.cT -= dt;
  if (z.cT > 0) return;
  z.cT = 6.5;
  if (ZS.length >= MT.maxAlive + 6) return;
  const pool = MT.op ? MT.op.def.pool : ['walker'];
  for (let i = 0; i < 2; i++) {
    const a = rnd(0, Math.PI * 2);
    spawnZombie(pick(pool), { at: { x: z.x + Math.cos(a) * 2.6, z: z.z + Math.sin(a) * 2.6 }, minion: 1 });
  }
  for (let i = 0; i < 6; i++) spark(z.x, 2, z.z, 0xe879f9, 2);
  sfx(120, .3, 'sawtooth', .035);
}
// 좀비 한 마리의 특별 행동. true 를 돌려주면 이번 프레임에는 걷지 않아요
function mutantAct(z, dist, dt) {
  const def = z.def;
  if (def.charger) return chargerAct(z, dist, dt);
  if (def.mortar) return mortarAct(z, dist, dt);
  if (def.nest) { nestAct(z, dt); return true; }
  if (def.warden) {
    z.wardRing.rotation.z += dt * .6;
    z.orb.position.y = 2.55 + Math.sin(z.t * 4) * .12;
  }
  return false;
}
function wardGuard(z) {
  if (z.def.warden || z.boss) return 1;
  for (const w of WARDENS) if (!w.dead && w.stun <= 0 && w.frozen <= 0 && d2(w.x, w.z, z.x, z.z) < WARD_R) return .6;
  return 1;
}
function mutantKill(z) {
  const def = z.def;
  if (def.charger) { setLane(z, false); xAdd('chargers'); }
  if (def.warden) { z.wardRing.visible = false; xAdd('wardens'); floatAt('💠 방벽 해제!', z.x, z.h + 1.2, z.z, '#5eead4', 17); }
  if (def.nest) {
    xAdd('nests');
    boom(z.x, z.z, 5, 0xc026d3);
    addPool(z.x, z.z, 2.6, 5, 'toxic');
  }
}
function refreshWardens() {
  WARDENS.length = 0;
  for (const z of ZS) if (z.def.warden && !z.dead && z.spawnT <= 0) WARDENS.push(z);
}

/* =====================================================================
   50. 📻 전술 지원 7종 — 게이지를 모아 무전으로 부르는 한 방
   - 로비의 🎖️ 작전 → 지원 탭에서 두 개를 골라 들고 가요 (모든 모드에서 사용)
   ===================================================================== */
const { OP_CHAPTERS, OP_STAGES, SUPPORTS, OP_TALENTS } = D;
const SUPMAP = {};
SUPPORTS.forEach(s => { SUPMAP[s.id] = s; });
const SUP_MAX_LV = 3;
const supQueue = [];
const SWARM = [];
const SUPZONES = [];
const talLv = id => S.op.tal[id] | 0;
const talVal = id => talLv(id) * OP_TALENTS.find(t => t.id === id).v;
function stageStars(id) {
  const m = S.op.stars[id] | 0;
  return (m & 1) + (m >> 1 & 1) + (m >> 2 & 1);
}
const totalStars = () => OP_STAGES.reduce((a, s) => a + stageStars(s.id), 0);
const supOpen = id => !!SUPMAP[id] && (totalStars() >= SUPMAP[id].star || RBADMIN);
const supLv = id => clamp(S.op.supLv[id] | 0, 1, SUP_MAX_LV);
const supCostOf = def => Math.round(def.cost * (1 - talVal('thrift')));
const supPower = id => (1 + (supLv(id) - 1) * .3) * (1 + talVal('power'));
const supUpCost = id => 80 * supLv(id) + SUPMAP[id].cost;
const supDamage = base => base * dmgMul() * (1 + MT.wave * .07);
function addEnergy(v) {
  if (!MT.sup) return;
  MT.sup.e = Math.min(100, MT.sup.e + v * (1 + talVal('charge')));
}
function supSetup() {
  MT.sup = { e: Math.min(100, talVal('ready')), cd: 0, used: 0, shown: '' };
  const box = $('supBox');
  box.style.display = 'flex';
  $('supBtns').innerHTML = S.op.load.map((id, i) => `<button data-sup="${i}">${SUPMAP[id].em}<small></small></button>`).join('');
  $('supBtns').querySelectorAll('button').forEach(b => {
    b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); callSupport(+b.dataset.sup); });
  });
  updateSupHud();
}
function updateSupHud() {
  if (!MT.sup) return;
  const e = Math.floor(MT.sup.e);
  const key = e + '|' + (MT.sup.cd > 0 ? 1 : 0);
  if (MT.sup.shown === key) return;
  MT.sup.shown = key;
  $('supFill').style.width = e + '%';
  const btns = $('supBtns').children;
  for (let i = 0; i < btns.length; i++) {
    const def = SUPMAP[S.op.load[i]], cost = supCostOf(def);
    const ok = e >= cost && MT.sup.cd <= 0;
    btns[i].classList.toggle('ok', ok);
    btns[i].lastElementChild.textContent = ok ? (isTouch ? '준비' : 'UI'[i]) : e + '/' + cost;
  }
}
function callSupport(i) {
  const id = S.op.load[i], def = SUPMAP[id];
  if (!def || !MT.on || !MT.sup || MT.ended || P.down || anyPanel() || MT.sup.cd > 0) return false;
  const cost = supCostOf(def);
  if (MT.sup.e < cost) { errSfx(); toast(def.em + ' ' + def.n + ' — 게이지가 더 필요해요 (' + Math.floor(MT.sup.e) + '/' + cost + ')', 1300); return false; }
  MT.sup.e -= cost;
  MT.sup.cd = 3;
  MT.sup.used++;
  banner(def.em + ' ' + def.n, def.col, 1300);
  slide(1200, 700, .18, 'square', .035);
  SUP_RUN[id](supPower(id), supLv(id));
  xAdd('sups');
  updateSupHud();
  return true;
}
const later = (t, fn) => supQueue.push({ t, fn });
function supNapalm(pw, lv) {
  const ox = P.x, oz = P.z, dx = P.ax, dz = P.az, n = 5 + lv;
  for (let i = 0; i < n; i++) {
    later(.25 + i * .13, () => {
      const x = clamp(ox + dx * (4 + i * 3.6), -ARENA, ARENA), z = clamp(oz + dz * (4 + i * 3.6), -ARENA, ARENA);
      explodeAt(x, z, 3.2, supDamage(65) * pw, 'support', 0xf97316, { safe: 1 });
      addPool(x, z, 2.8, 4 + lv, 'fire');
    });
  }
}
function supDrop(pw, lv) {
  MT.hp = Math.min(MT.maxHp, MT.hp + MT.maxHp * Math.min(1, .45 * pw));
  MT.armor = Math.min(100, MT.armor + Math.round(35 * pw));
  MT.weps.forEach(w => { w.ammo = magOf(w); w.reserve = resOf(WMAP[w.id], w); });
  MT.grenades += lv;
  P.burn = P.poison = P.slow = 0;
  updateWeaponHud();
  boom(P.x, P.z, 4, 0xfde047, true);
  floatAt('🎒 보급 완료!', P.x, 3.2, P.z, '#fde047', 20);
}
function supEmp(pw) {
  const R = 20;
  boom(P.x, P.z, R * .6, 0x38bdf8, true);
  flashScreen('#38bdf855');
  noise(.4, .1, 3000);
  for (const z of ZS) {
    if (z.dead || z.spawnT > 0 || d2(z.x, z.z, P.x, P.z) > R) continue;
    z.stun = Math.max(z.stun, (z.boss ? 1.2 : 3.2) * Math.min(1.8, pw));
    zap(z.x, 4, z.z, z.x, 1, z.z);
    breakShield(z);
    hitZombie(z, supDamage(30) * pw, { splash: 1 });
  }
  for (let i = SHELLS.length - 1; i >= 0; i--) dropShell(i);
  EPROJ.forEach(p => scene.remove(p.mesh));
  EPROJ.length = 0;
}
function nearestZombie(x, z, maxD) {
  let best = null, bd = maxD;
  for (const o of ZS) {
    if (o.dead || o.spawnT > 0) continue;
    const d = d2(x, z, o.x, o.z);
    if (d < bd) { bd = d; best = o; }
  }
  return best;
}
function supSwarm(pw, lv) {
  const n = 5 + lv * 2;
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    mesh(BOX, mat('#4c1d95'), .45, .18, .45, 0, 0, 0, g);
    mesh(SPH_LO, glowMat('#a78bfa', .9), .22, .22, .22, 0, -.1, 0, g);
    const rotor = mesh(BOX, basic(0xe9d5ff, .6), .95, .03, .1, 0, .16, 0, g);
    const a = i / n * Math.PI * 2;
    const d = { x: P.x + Math.cos(a) * 1.6, z: P.z + Math.sin(a) * 1.6, y: 3.5, a, mesh: g, rotor, wait: .3 + i * .22, life: 14, dmg: supDamage(110) * pw, tg: null };
    g.position.set(d.x, d.y, d.z);
    scene.add(g);
    SWARM.push(d);
  }
}
function updateSwarm(dt) {
  for (let i = SWARM.length - 1; i >= 0; i--) {
    const d = SWARM[i];
    d.wait -= dt;
    d.life -= dt;
    d.rotor.rotation.y += dt * 30;
    d.a += dt * 2.5;
    if (d.wait <= 0 && (!d.tg || d.tg.dead)) d.tg = nearestZombie(d.x, d.z, 60);
    const t = d.wait <= 0 ? d.tg : null;
    const tx = t ? t.x : P.x + Math.cos(d.a) * 2.2, tz = t ? t.z : P.z + Math.sin(d.a) * 2.2;
    const dist = d2(d.x, d.z, tx, tz);
    const sp = Math.min(dist, (t ? 17 : 9) * dt);
    if (dist > .01) { d.x += (tx - d.x) / dist * sp; d.z += (tz - d.z) / dist * sp; }
    d.y = lerp(d.y, t && dist < 4 ? 1.4 : 3.5, Math.min(1, dt * 5));
    d.mesh.position.set(d.x, d.y, d.z);
    const hit = t && dist < t.r + .6;
    if (!hit && d.life > 0) continue;
    scene.remove(d.mesh);
    SWARM.splice(i, 1);
    explodeAt(d.x, d.z, 2.8, d.dmg, 'support', 0xa78bfa, { safe: 1 });
  }
}
function addZone(kind, x, z, r, life, col, pw) {
  const g = new THREE.Group();
  const ring = flatRing(col, .8, r, g);
  const inner = flatRing(col, .35, r * .6, g);
  mesh(CYL, basic(col, .14), .9, 9, .9, 0, 4.5, 0, g);
  g.position.set(x, 0, z);
  scene.add(g);
  const o = { kind, x, z, r, life, t: 0, tick: 0, mesh: g, ring, inner, pw };
  SUPZONES.push(o);
  return o;
}
const supSanct = (pw, lv) => { addZone('sanct', P.x, P.z, 5.5, 7 + lv, 0x22c55e, pw); };
function supVortex(pw) {
  const x = clamp(P.x + P.ax * 10, -ARENA + 3, ARENA - 3), z = clamp(P.z + P.az * 10, -ARENA + 3, ARENA - 3);
  addZone('vortex', x, z, 11, 3.2, 0x818cf8, pw);
  slide(900, 60, 3, 'sine', .05);
}
function densestSpot() {
  let best = null, bn = 0;
  for (const a of ZS) {
    if (a.dead || a.spawnT > 0) continue;
    let n = a.boss ? 6 : 1;
    for (const b of ZS) if (b !== a && !b.dead && d2(a.x, a.z, b.x, b.z) < 6) n++;
    if (n > bn) { bn = n; best = a; }
  }
  return best ? { x: best.x, z: best.z } : { x: P.x + P.ax * 10, z: P.z + P.az * 10 };
}
function supOrbital(pw) {
  const s = densestSpot();
  addZone('orbital', s.x, s.z, 8, 1.5, 0xf43f5e, pw);
  sfx(1500, 1.2, 'sawtooth', .025);
}
function zoneTick(o, dt) {
  o.ring.rotation.z += dt * 2;
  o.inner.rotation.z -= dt * 3;
  if (o.kind === 'sanct') {
    if (!P.down && d2(P.x, P.z, o.x, o.z) < o.r) MT.hp = Math.min(MT.maxHp, MT.hp + MT.maxHp * .07 * o.pw * dt);
    for (const m of MERCS) if (!m.dead && d2(m.x, m.z, o.x, o.z) < o.r) m.hp = Math.min(m.maxHp, m.hp + m.maxHp * .1 * dt);
    for (const z of ZS) if (!z.dead && d2(z.x, z.z, o.x, o.z) < o.r) z.slowT = Math.max(z.slowT, .2);
    opRepair(o, dt);
  } else if (o.kind === 'vortex') {
    o.inner.scale.setScalar(o.r * (1 - o.t * 2 % 1));
    for (const z of ZS) {
      if (z.dead || z.spawnT > 0 || z.boss || z.def.nest) continue;
      const d = d2(z.x, z.z, o.x, o.z);
      if (d > o.r || d < .8) continue;
      const pull = Math.min(d, 8 * dt);
      z.x += (o.x - z.x) / d * pull;
      z.z += (o.z - z.z) / d * pull;
      z.stun = Math.max(z.stun, .12);
    }
  } else o.inner.scale.setScalar(Math.max(.3, o.r * (1 - o.t / o.life)));
}
function zoneEnd(o) {
  if (o.kind === 'vortex') explodeAt(o.x, o.z, 5, supDamage(260) * o.pw, 'support', 0x818cf8, { safe: 1 });
  if (o.kind === 'orbital') {
    tracer(o.x, 40, o.z, o.x, 0, o.z, '#fb7185', 2.4, .5);
    explodeAt(o.x, o.z, o.r, supDamage(600) * o.pw, 'support', 0xf43f5e, { safe: 1 });
    flashScreen('#fb718588');
    shake(.9);
  }
}
function removeZone(i) {
  scene.remove(SUPZONES[i].mesh);
  SUPZONES.splice(i, 1);
}
function updateZones(dt) {
  for (let i = SUPZONES.length - 1; i >= 0; i--) {
    const o = SUPZONES[i];
    o.t += dt;
    zoneTick(o, dt);
    if (o.t < o.life) continue;
    removeZone(i);
    zoneEnd(o);
  }
}
const SUP_RUN = { napalm: supNapalm, drop: supDrop, emp: supEmp, swarm: supSwarm, sanct: supSanct, vortex: supVortex, orbital: supOrbital };
function updateWarfare(dt) {
  refreshWardens();
  updateShells(dt);
  if (!MT.sup) return;
  MT.sup.cd = Math.max(0, MT.sup.cd - dt);
  if (MT.state === 'wave') addEnergy(dt * .7);
  if (MT.practice) MT.sup.e = 100;
  for (let i = supQueue.length - 1; i >= 0; i--) {
    const q = supQueue[i];
    q.t -= dt;
    if (q.t > 0) continue;
    supQueue.splice(i, 1);
    q.fn();
  }
  updateSwarm(dt);
  updateZones(dt);
  updateSupHud();
}
function warKill(z) {
  mutantKill(z);
  addEnergy(z.boss ? 25 : z.elite ? 6 : z.minion ? .7 : 1.5);
  opKill(z);
}
function warClear() {
  while (SHELLS.length) dropShell(SHELLS.length - 1);
  while (SUPZONES.length) removeZone(SUPZONES.length - 1);
  SWARM.forEach(d => scene.remove(d.mesh));
  SWARM.length = 0;
  supQueue.length = 0;
  WARDENS.length = 0;
  opClear();
  $('supBox').style.display = 'none';
}

/* =====================================================================
   51. 🎖️ 작전 모드 — 지역 5곳 15개 작전 · 목표 8가지 · ⭐ 별 3개
   - 웨이브 대신 목표를 이루면 승리 (웨이브 최고 기록에는 영향이 없어요)
   ===================================================================== */
const OPMAPPED = {};
OP_STAGES.forEach(s => { OPMAPPED[s.id] = s; });
const OP_TYPE = {
  beacon: { em: '💡', n: '점화' }, defend: { em: '🛡️', n: '방어' }, boss: { em: '👑', n: '토벌' }, fuel: { em: '⛽', n: '회수' },
  escort: { em: '🚚', n: '호위' }, hunt: { em: '🎯', n: '추적' }, nest: { em: '🕸️', n: '소탕' }, extract: { em: '🚁', n: '탈출' }
};
const HUNT_NAMES = ['붉은 뿔', '무쇠 턱', '포격수 모그'];
const CARRY_MAX = 3;
function opStageOpen(def) {
  const i = OP_STAGES.indexOf(def);
  return i === 0 || RBADMIN || !!(S.op.stars[OP_STAGES[i - 1].id] & 1);
}
function opMarker(x, z, col, r, txt) {
  const m = objMarker(x, z, col, r, txt);
  MT.op.meshes.push(m);
  return m;
}
function opDrop(m) {
  scene.remove(m);
  disposeTree(m);
  const i = MT.op.meshes.indexOf(m);
  if (i >= 0) MT.op.meshes.splice(i, 1);
}
// 서로 너무 붙지 않는 자리를 골라요
function opSpot(taken, gap, reach) {
  let s = freeSpot(9, 2.2, reach);
  for (let k = 0; k < 25 && taken.some(t => d2(t.x, t.z, s.x, s.z) < gap); k++) s = freeSpot(9, 2.2, reach);
  taken.push(s);
  return s;
}
function coreMesh(type) {
  const g = new THREE.Group();
  if (type === 'escort') {
    mesh(BOX, mat('#a16207'), 2, .8, 2.6, 0, 1.1, 0, g);
    mesh(BOX, mat('#fbbf24'), 1.6, .6, 1.2, 0, 1.8, .4, g);
    mesh(BOX, mat('#65a30d'), .8, .55, .8, -.2, 1.75, -.8, g);
    for (const [x, z] of [[-1.15, -1], [1.15, -1], [-1.15, 1], [1.15, 1]]) mesh(CYL, glowMat('#38bdf8', .7), .7, .16, .7, x, .55, z, g);
  } else {
    mesh(CYL, mat('#475569'), 2.4, .6, 2.4, 0, .3, 0, g);
    mesh(BOX, mat('#64748b'), .5, 3.6, .5, 0, 2.2, 0, g);
    for (let i = 0; i < 3; i++) mesh(TOR, glowMat('#22d3ee', .8), 2 - i * .45, 2 - i * .45, 1, 0, 1.6 + i * .9, 0, g).rotation.x = Math.PI / 2;
    mesh(SPH_LO, glowMat('#f43f5e', .9), .55, .55, .55, 0, 4.2, 0, g);
  }
  const l = label(type === 'escort' ? '🚚 수송 수레' : '📡 지켜야 해요', '#a5f3fc', .8);
  l.position.y = 5;
  g.add(l);
  scene.add(g);
  MT.op.meshes.push(g);
  return g;
}
function makeCore(x, z) {
  const op = MT.op;
  const hp = Math.round(op.def.core * (1 + talVal('core')));
  const m = coreMesh(op.def.type);
  m.position.set(x, 0, z);
  op.core = { x, z, hp, max: hp, mesh: m, warnT: 0 };
}
const OP_SETUP = {
  defend() {
    const s = freeSpot(5, 3, 9);
    makeCore(s.x, s.z);
    opMarker(s.x, s.z, 0x22d3ee, 3.4);
  },
  escort() {
    const op = MT.op, taken = [{ x: 0, z: 0 }];
    const start = freeSpot(4, 2, 7);
    const turn = Math.random() < .5 ? 1 : -1, a0 = rnd(0, 6.28);
    op.path = [];
    for (let i = 0; i < op.def.goal; i++) {
      const a = a0 + turn * i * 1.5;
      const o = { x: Math.cos(a) * (14 + i % 2 * 7), z: Math.sin(a) * (14 + i % 2 * 7) };
      pushOut(o, 2);
      taken.push(o);
      op.path.push(o);
    }
    makeCore(start.x, start.z);
    op.flag = opMarker(op.path[0].x, op.path[0].z, 0xfacc15, 2.2, '🏁 1');
  },
  beacon() {
    const op = MT.op, taken = [];
    op.items = [];
    for (let i = 0; i < op.def.goal; i++) {
      const s = opSpot(taken, 14, 28);
      const mark = opMarker(s.x, s.z, 0xf59e0b, 3.4, '💡 ' + (i + 1));
      op.items.push({ x: s.x, z: s.z, mark, charge: 0, done: false });
    }
    scene.fog.near = 12;
    scene.fog.far = 52;
  },
  nest() {
    const op = MT.op, taken = [];
    for (let i = 0; i < op.def.goal; i++) {
      const s = opSpot(taken, 16, 28);
      const z = spawnZombie('nest', { at: s, noRise: true, minion: 1 });
      z.x = s.x;
      z.z = s.z;
      z.opNest = true;
      opMarker(s.x, s.z, 0xd946ef, 2.6, '🕸️');
      z.opMark = op.meshes[op.meshes.length - 1];
    }
  },
  fuel() {
    const op = MT.op, s = freeSpot(5, 3, 10);
    op.depot = { x: s.x, z: s.z };
    op.items = [];
    op.carry = 0;
    op.dropT = 2;
    opMarker(s.x, s.z, 0x38bdf8, 3.4, '⛽ 보급 지점');
    for (let i = 0; i < 3; i++) opSpawnCan(freeSpot(10, 1.5, 26));
  },
  extract() { MT.op.zone = null; },
  hunt() {
    MT.op.target = null;
    MT.op.nextT = 3;
  },
  boss() { MT.op.nextT = 4; }
};
function opSpawnCan(s) {
  const op = MT.op;
  if (op.items.length >= 7) return;
  const m = opMarker(s.x, s.z, 0xef4444, 1.1, '⛽');
  mesh(BOX, mat('#dc2626'), .7, .9, .45, 0, .65, 0, m);
  mesh(BOX, mat('#facc15'), .25, .2, .2, .15, 1.2, 0, m);
  op.items.push({ x: s.x, z: s.z, mesh: m });
}
function startOp(id) {
  const def = OPMAPPED[id];
  if (!def) return false;
  if (!opStageOpen(def)) { toast('🔒 앞의 작전을 먼저 성공해요'); return false; }
  OPMAP = MAPS.find(m => m.id === def.map);
  startMatch();
  MT.op = { def, t: 0, p: 0, meshes: [], items: [], core: null, spawnT: 3, cardT: 28, hud: '', done: false, eliteT: 22 };
  MT.wave = def.lvl;
  MT.coins = 800 + def.lvl * 350 + upLv('start') * 300 + talVal('fund');
  MT.prepT = 9;
  MT.maxAlive = Math.min(def.cap, S.set.quality === 0 ? 14 : 24);
  MT.guards = (MT.guards | 0) + talVal('angel');
  OP_SETUP[def.type]();
  updateWaveHud();
  banner(OP_TYPE[def.type].em + ' ' + def.n, '#fde047', 3200, def.d);
  return true;
}
// 작전은 매번 새 장비로 시작하니 같은 웨이브보다 좀비를 약하게 해요
function opEase(z) {
  z.hp = z.maxHp = z.maxHp * (z.boss ? .6 : .7);
  z.dmg *= .7;
}
function opSpawner(dt) {
  const op = MT.op, def = op.def;
  op.spawnT -= dt;
  op.eliteT -= dt;
  if (op.spawnT > 0) return;
  // 시간이 지날수록 조금씩 빨라져요
  op.spawnT = def.rate * Math.max(.65, 1 - op.t / 500);
  let alive = 0;
  for (const z of ZS) if (!z.dead && !z.def.nest) alive++;
  for (let i = 0; i < def.batch && alive + i < MT.maxAlive; i++) {
    const elite = op.eliteT <= 0;
    if (elite) op.eliteT = 30;
    const z = spawnZombie(pick(def.pool), { elite });
    if (def.core && Math.random() < .55) z.sab = true;
    MT.alive++;
  }
}
// 방해꾼 좀비는 플레이어가 아주 가깝지 않으면 목표물을 노려요
function opTarget(z) {
  const op = MT.on && MT.op;
  if (!op || !op.core || !z.sab) return null;
  if (!P.down && d2(z.x, z.z, P.x, P.z) < 4.5) return null;
  return { x: op.core.x, z: op.core.z, kind: 'o' };
}
function opHitBy(z) {
  const c = MT.op && MT.op.core;
  return !!c && d2(z.x, z.z, c.x, c.z) < z.r + 1.4;
}
function opDamage(d) {
  const op = MT.op;
  if (!op || !op.core || op.done || MT.ended) return;
  const c = op.core;
  c.hp -= d;
  spark(c.x, 2, c.z, 0xf87171, 2);
  if (c.warnT <= 0) {
    c.warnT = 6;
    killFeed('⚠️ 목표물이 공격받고 있어요!', '#fca5a5');
    sfx(880, .12, 'square', .04);
  }
  if (c.hp <= 0) {
    c.hp = 0;
    boom(c.x, c.z, 7, 0xef4444);
    opFinish(false, false, '목표물이 부서졌어요');
  }
}
function opSplash(x, z, r, d) {
  const c = MT.op && MT.op.core;
  if (c && d2(c.x, c.z, x, z) < r + 1) opDamage(d);
}
function opRepair(o, dt) {
  const c = MT.op && MT.op.core;
  if (c && d2(c.x, c.z, o.x, o.z) < o.r + 1) c.hp = Math.min(c.max, c.hp + c.max * .02 * o.pw * dt);
}
function opKill(z) {
  const op = MT.op;
  if (!op || op.done) return;
  if (z.opNest) {
    op.p++;
    if (z.opMark) opDrop(z.opMark);
    banner('🕸️ 둥지 파괴! ' + op.p + ' / ' + op.def.goal, '#f0abfc', 1500);
  }
  if (z === op.target) {
    op.p++;
    op.target = null;
    op.nextT = 5;
    gainScrap(8);
    dropPower(z.x, z.z);
    banner('🎯 ' + z.opName + ' 처치!', '#4ade80', 1800);
  }
  if (z.opBoss) op.p++;
  if (op.def.type === 'fuel' && !z.minion && Math.random() < .13) opSpawnCan({ x: z.x, z: z.z });
}
const OP_UPDATE = {
  defend(op) { op.p = op.t; },
  beacon(op, dt) {
    for (const b of op.items) {
      if (b.done) continue;
      const inside = !P.down && d2(P.x, P.z, b.x, b.z) < 3.4;
      b.charge = clamp(b.charge + (inside ? dt * (1 + talVal('quick')) : -dt * .35), 0, 9);
      b.mark.children[0].rotation.z += dt * (inside ? 5 : .5);
      if (b.charge < 9) continue;
      b.done = true;
      op.p++;
      opDrop(b.mark);
      const lamp = opMarker(b.x, b.z, 0x4ade80, 1.4, '✅');
      mesh(SPH_LO, glowMat('#fde047', 1), 1, 1, 1, 0, 2.2, 0, lamp);
      scene.fog.far += 12;
      boom(b.x, b.z, 8, 0xfde047, true);
      for (const z of ZS) if (!z.dead && d2(z.x, z.z, b.x, b.z) < 8) z.stun = Math.max(z.stun, z.boss ? .5 : 2.5);
      banner('💡 점화 ' + op.p + ' / ' + op.def.goal, '#fde047', 1500);
    }
  },
  escort(op, dt) {
    const c = op.core, wp = op.path[op.p];
    if (!wp) return;
    const near = !P.down && d2(P.x, P.z, c.x, c.z) < 7.5;
    let blocked = false;
    for (const z of ZS) if (!z.dead && z.spawnT <= 0 && d2(z.x, z.z, c.x, c.z) < 2.8) { blocked = true; break; }
    op.moving = near && !blocked;
    op.why = !near ? '가까이 오세요' : blocked ? '좀비가 막고 있어요' : '이동 중';
    c.mesh.position.y = Math.sin(op.t * 4) * .1;
    if (!op.moving) return;
    const dist = d2(c.x, c.z, wp.x, wp.z);
    const sp = Math.min(dist, 2.4 * dt);
    if (dist > .05) {
      c.x += (wp.x - c.x) / dist * sp;
      c.z += (wp.z - c.z) / dist * sp;
      c.mesh.position.x = c.x;
      c.mesh.position.z = c.z;
      c.mesh.rotation.y = Math.atan2(wp.x - c.x, wp.z - c.z);
    }
    if (dist > .4) return;
    op.p++;
    jingle();
    c.hp = Math.min(c.max, c.hp + c.max * .12);
    gainScrap(4);
    opDrop(op.flag);
    const next = op.path[op.p];
    if (next) op.flag = opMarker(next.x, next.z, 0xfacc15, 2.2, '🏁 ' + (op.p + 1));
  },
  fuel(op, dt) {
    op.dropT -= dt;
    if (op.dropT <= 0) { op.dropT = 9; opSpawnCan(freeSpot(9, 1.5, 28)); }
    if (P.down) return;
    for (let i = op.items.length - 1; i >= 0 && op.carry < CARRY_MAX; i--) {
      const it = op.items[i];
      if (d2(P.x, P.z, it.x, it.z) > 1.8) continue;
      opDrop(it.mesh);
      op.items.splice(i, 1);
      op.carry++;
      coinSfx();
      floatAt('⛽ ' + op.carry + ' / ' + CARRY_MAX, P.x, 3, P.z, '#fca5a5', 17);
    }
    if (op.carry && d2(P.x, P.z, op.depot.x, op.depot.z) < 3.4) {
      op.p = Math.min(op.def.goal, op.p + op.carry);
      addCoins(op.carry * 120);
      addEnergy(op.carry * 6);
      op.carry = 0;
      jingle();
    }
  },
  nest() { /* 둥지가 부서질 때 opKill 에서 세요 */ },
  extract(op, dt) {
    if (op.t < op.def.goal) { op.p = 0; return; }
    if (!op.zone) {
      const s = freeSpot(12, 3, 26);
      op.zone = { x: s.x, z: s.z, hold: 0 };
      opMarker(s.x, s.z, 0x4ade80, 4.5, '🚁 착륙장');
      banner('🚁 헬기가 왔어요!', '#4ade80', 2600, '착륙장에서 10초만 버텨요');
      bigJingle();
    }
    const inside = !P.down && d2(P.x, P.z, op.zone.x, op.zone.z) < 4.5;
    op.zone.hold = clamp(op.zone.hold + (inside ? dt : -dt * .5), 0, 10);
    if (op.zone.hold >= 10) op.p = op.def.goal;
  },
  hunt(op, dt) {
    if (op.target) {
      if (!ZS.includes(op.target)) { op.target = null; op.nextT = 1; }
      return;
    }
    if (op.p >= op.def.goal) return;
    op.nextT -= dt;
    if (op.nextT > 0) return;
    const type = op.def.targets[op.p % op.def.targets.length];
    const z = spawnZombie(type, { elite: true });
    z.hp = z.maxHp = z.maxHp * 3.2;
    z.opName = HUNT_NAMES[op.p % HUNT_NAMES.length];
    const l = label('🎯 ' + z.opName, '#fda4af', 1);
    l.position.y = (z.h + 1.3) / (z.mesh.userData.s || 1);
    z.mesh.add(l);
    op.target = z;
    MT.alive++;
    banner('🎯 목표 등장: ' + z.opName, '#fda4af', 2200, z.def.n);
  },
  boss(op, dt) {
    if (op.bossUp) return;
    op.nextT -= dt;
    if (op.nextT > 0) return;
    op.bossUp = true;
    const bd = BOSSES.find(b => b.id === op.def.boss);
    const b = spawnZombie(null, { boss: bd, at: pick(SPAWNS.filter(s => !s.grave)) });
    b.opBoss = true;
    if (bd.dragon) b.y = 3;
    MT.alive++;
    banner(bd.em + ' 보스 등장!', '#ef4444', 2600, bd.n);
    updateBossBar();
    bossIntro(b);
    shake(.6);
  }
};
function updateOp(dt) {
  const op = MT.op;
  if (op.done) return;
  if (MT.state === 'prep') {
    MT.prepT -= dt;
    if (MT.prepT <= 0) { MT.state = 'wave'; slide(200, 600, .6, 'sawtooth', .05); }
    opHud();
    return;
  }
  op.t += dt;
  if (op.core) op.core.warnT -= dt;
  opSpawner(dt);
  OP_UPDATE[op.def.type](op, dt);
  if (op.done) return;
  op.cardT -= dt;
  if (op.cardT <= 0) { op.cardT = 48; offerCards(); }
  if (op.p >= op.def.goal) { opFinish(true, false); return; }
  opHud();
}
function opProgressText(op) {
  const def = op.def, c = op.core;
  const hp = c ? ' · 🔋 ' + Math.ceil(c.hp / c.max * 100) + '%' : '';
  if (MT.state === 'prep') return '준비 시간 ' + Math.ceil(MT.prepT) + '초';
  if (def.type === 'defend') return '남은 시간 ' + Math.ceil(def.goal - op.t) + '초' + hp;
  if (def.type === 'escort') return '지점 ' + op.p + '/' + def.goal + ' · ' + (op.why || '') + hp;
  if (def.type === 'beacon') {
    const cur = op.items.find(b => !b.done && b.charge > 0);
    return '점화 ' + op.p + '/' + def.goal + (cur ? ' · ' + Math.floor(cur.charge / 9 * 100) + '%' : '');
  }
  if (def.type === 'fuel') return '납품 ' + op.p + '/' + def.goal + ' · 들고 있음 ' + op.carry + '/' + CARRY_MAX;
  if (def.type === 'extract') return op.zone ? '착륙장 대기 ' + Math.floor(op.zone.hold) + '/10초' : '헬기까지 ' + Math.ceil(def.goal - op.t) + '초';
  if (def.type === 'hunt') return '실험체 ' + op.p + '/' + def.goal + (op.target ? ' · 추적 중' : ' · 신호 탐색');
  if (def.type === 'nest') return '둥지 ' + op.p + '/' + def.goal;
  return op.bossUp ? '보스를 쓰러뜨려요' : '보스가 다가와요…';
}
function opHud() {
  const op = MT.op;
  const html = `${OP_TYPE[op.def.type].em} <b>${esc(op.def.n)}</b><small>${opProgressText(op)}${MT.state === 'prep' ? '' : ' · ⏱ ' + fmtTime(op.t)}</small>`;
  if (op.hud !== html) {
    op.hud = html;
    $('waveTxt').innerHTML = html;
  }
  const show = MT.state === 'prep' ? 'block' : 'none';
  if ($('readyBtn').style.display !== show) $('readyBtn').style.display = show;
}
function opStarMask(op) {
  let m = 1;
  const healthy = op.core ? op.core.hp >= op.core.max * .5 : MT.dmgTaken < MT.maxHp * 1.5;
  if (healthy) m |= 2;
  if (op.t <= op.def.par + .5) m |= 4;
  return m;
}
const opStarText = def => [
  '작전 성공',
  def.core ? '목표물 체력 50% 이상' : '받은 피해가 최대 체력의 1.5배 미만',
  fmtTime(def.par) + ' 안에 끝내기'
];
function opReward(win, mask) {
  const def = MT.op.def, dm = DIFFS[S.diff];
  const old = S.op.stars[def.id] | 0;
  let fresh = 0;
  for (let b = 0; b < 3; b++) if (mask & ~old & (1 << b)) fresh++;
  const gems = Math.floor(((win ? 6 + def.lvl : 0) + MT.kills / 25) * dm.gem) + fresh * 8 + MT.gemsFound;
  const scrap = win ? Math.round((8 + def.lvl) * (1 + facLv('junk') * .1)) + fresh * 15 : 0;
  return { gems: S.rbp.x2gem ? gems * 2 : gems, scrap, fresh, xp: MT.kills * 2 + (win ? 120 + def.lvl * 12 : 30) };
}
function opFinish(win, quit, why) {
  const op = MT.op;
  if (!op || op.done || MT.ended) return;
  op.done = true;
  MT.ended = true;
  closeAll();
  $('downBox').style.display = 'none';
  const def = op.def;
  const mask = win ? opStarMask(op) : 0;
  const r = opReward(win, mask);
  const before = totalStars();
  S.op.stars[def.id] = (S.op.stars[def.id] | 0) | mask;
  S.op.runs++;
  if (win) {
    const t = Math.round(op.t);
    if (!S.op.best[def.id] || t < S.op.best[def.id]) S.op.best[def.id] = t;
    xAdd('opwin');
    bigJingle();
  }
  S.gems += r.gems;
  S.scrap += r.scrap;
  if (r.scrap) xAdd('scrap', r.scrap);
  const lvUp = addXp(r.xp);
  addPassXp(r.xp);
  S.playT += MT.time;
  const unlocked = SUPPORTS.filter(s => s.star > before && s.star <= totalStars());
  checkAch();
  saveNow();
  opResults(def, { win, quit, why, mask, r, lvUp, unlocked, t: op.t });
}
function opResults(def, res) {
  const el = $('results');
  const next = OP_STAGES[OP_STAGES.indexOf(def) + 1];
  const stars = opStarText(def).map((txt, i) => `<div class="statline"><span>${res.mask & (1 << i) ? '⭐' : '☆'} ${txt}</span></div>`).join('');
  el.innerHTML = `<div class="card">
    <h2>${res.win ? '🎖️ 작전 성공!' : res.quit ? '🏳️ 작전 중단' : '💀 작전 실패'}</h2>
    <p style="text-align:center;margin:4px 0">${OP_TYPE[def.type].em} ${esc(def.n)} · ${DIFFS[S.diff].em} ${DIFFS[S.diff].n}${res.why ? '<br>' + res.why : ''}</p>
    ${stars}
    <div class="stats"><span>⏱️ ${fmtTime(res.t)}</span><span>🧟 ${fmtInt(MT.kills)}</span><span>📻 지원 ${MT.sup ? MT.sup.used : 0}회</span></div>
    <div class="reward">💎 +${res.r.gems} &nbsp; 🔩 +${res.r.scrap + (MT.scrap | 0)} &nbsp; ⭐ 경험치 +${res.r.xp}${res.lvUp ? ' 🎉' : ''}</div>
    ${res.unlocked.map(s => `<p style="text-align:center;color:#86efac;font-weight:900">${s.em} 새 전술 지원 해금: ${s.n}</p>`).join('')}
    ${res.win && next ? '<button class="btn y" id="opNext">➡️ 다음 작전: ' + esc(next.n) + '</button>' : ''}
    <button class="btn g" id="opAgain">🔁 다시 하기</button>
    <button class="btn" id="opBack">🏠 작전 지도로</button>
  </div>`;
  el.classList.add('on');
  const go = id => { el.classList.remove('on'); startOp(id); };
  if ($('opNext')) $('opNext').onclick = () => go(next.id);
  $('opAgain').onclick = () => go(def.id);
  $('opBack').onclick = () => { lobbyTab = 'op'; opTab = 'map'; leaveToLobby(); };
}
function opMinimap(tx, tz) {
  const op = MT.op;
  if (!op) return;
  const dot = (x, z, col, r) => { mmc.fillStyle = col; mmc.beginPath(); mmc.arc(tx(x), tz(z), r, 0, 7); mmc.fill(); };
  if (op.core) dot(op.core.x, op.core.z, '#22d3ee', 6);
  if (op.path && op.path[op.p]) dot(op.path[op.p].x, op.path[op.p].z, '#facc15', 5);
  if (op.depot) dot(op.depot.x, op.depot.z, '#38bdf8', 6);
  for (const it of op.items) if (!it.done) dot(it.x, it.z, op.def.type === 'fuel' ? '#ef4444' : '#f59e0b', 4.5);
  if (op.zone) dot(op.zone.x, op.zone.z, '#4ade80', 6);
  if (op.target && !op.target.dead) dot(op.target.x, op.target.z, '#f472b6', 5.5);
  for (const z of ZS) if (z.def.nest && !z.dead) dot(z.x, z.z, '#d946ef', 5);
}
function opClear() {
  if (!MT.op) return;
  MT.op.meshes.slice().forEach(opDrop);
  MT.op = null;
}
function opCarrySlow() {
  const op = MT.op;
  return op && op.carry ? 1 - op.carry * .07 * Math.max(0, 1 - talVal('quick') * 1.5) : 1;
}

/* =====================================================================
   52. 🗺️ 작전 로비 — 작전 지도 · 전술 지원 · 특전 · 기록
   ===================================================================== */
let opTab = 'map';
let opSel = 'o11';
const talSpent = () => OP_TALENTS.reduce((a, t) => a + talLv(t.id) * (talLv(t.id) + 1) / 2, 0);
const talFree = () => totalStars() - talSpent();
function buyTalent(id) {
  const t = OP_TALENTS.find(x => x.id === id);
  if (!t) return false;
  const lv = talLv(id);
  if (lv >= t.max) return false;
  if (talFree() < lv + 1) { errSfx(); toast('⭐ 남은 별이 부족해요'); return false; }
  S.op.tal[id] = lv + 1;
  jingle();
  saveNow();
  return true;
}
function resetTalents() {
  S.op.tal = {};
  toast('↩️ 별을 모두 돌려받았어요');
  saveNow();
}
function upgradeSupport(id) {
  if (!supOpen(id) || supLv(id) >= SUP_MAX_LV) return false;
  const c = supUpCost(id);
  if (S.scrap < c) { errSfx(); toast('🔩 고철이 부족해요'); return false; }
  S.scrap -= c;
  S.op.supLv[id] = supLv(id) + 1;
  jingle();
  toast(SUPMAP[id].em + ' ' + SUPMAP[id].n + ' ' + supLv(id) + '단계!');
  saveNow();
  return true;
}
// 새로 고른 지원은 오래된 칸을 밀어내요 (항상 서로 다른 두 개)
function equipSupport(id) {
  if (!supOpen(id) || S.op.load.includes(id)) return false;
  S.op.load = [S.op.load[1], id];
  saveNow();
  return true;
}
const starRow = id => [0, 1, 2].map(b => (S.op.stars[id] | 0) & (1 << b) ? '⭐' : '☆').join('');
function opDetailHtml(def) {
  const best = S.op.best[def.id];
  const map = MAPS.find(m => m.id === def.map);
  const foes = [...new Set(def.pool)].map(id => ZOMBIES[id].n).join(' · ');
  const lines = opStarText(def).map((t, i) => `<div class="statline"><span>${(S.op.stars[def.id] | 0) & (1 << i) ? '⭐' : '☆'} ${t}</span></div>`).join('');
  return `<div class="detail"><h3>${OP_TYPE[def.type].em} ${esc(def.n)} <small>${OP_TYPE[def.type].n} · 위험도 ${def.lvl}</small></h3>
    <p class="hint">${def.d}<br>${map.em} ${esc(map.n)} · 나오는 좀비: ${foes}</p>${lines}
    <p class="hint">${best ? '🏁 최고 기록 ' + fmtTime(best) : '아직 성공한 적이 없어요'} · 난이도 ${DIFFS[S.diff].em} ${DIFFS[S.diff].n} (▶️ 플레이 탭에서 바꿔요)</p>
    <button class="btn g" data-opgo="${def.id}">🚀 작전 시작</button></div>`;
}
function opMapHtml() {
  let h = '';
  for (const ch of OP_CHAPTERS) {
    const list = OP_STAGES.filter(s => s.map === ch.id);
    const got = list.reduce((a, s) => a + stageStars(s.id), 0);
    h += `<h3>${ch.em} ${ch.n} <small>⭐ ${got}/${list.length * 3}</small></h3><p class="hint">${ch.story}</p><div class="mapgrid">`;
    for (const s of list) {
      const open = opStageOpen(s);
      h += `<div class="mapc opc ${opSel === s.id ? 'on' : ''} ${open ? '' : 'lock'}" data-opsel="${s.id}"><div class="e">${open ? OP_TYPE[s.type].em : '🔒'}</div><b>${esc(s.n)}</b><small>${starRow(s.id)}</small></div>`;
    }
    h += '</div>';
    const sel = list.find(s => s.id === opSel);
    if (sel && opStageOpen(sel)) h += opDetailHtml(sel);
  }
  return h;
}
function opSupHtml() {
  let h = '<p class="hint">두 개를 골라 들고 가요. 좀비를 잡으면 게이지가 차고, 매치 중 왼쪽 위 버튼(PC: U · I)으로 불러요.</p>';
  for (const s of SUPPORTS) {
    const open = supOpen(s.id), lv = supLv(s.id), slot = S.op.load.indexOf(s.id);
    let btns = `<button class="dis">🔒 ⭐${s.star}</button>`;
    if (open) {
      btns = slot >= 0 ? `<button class="eq">${slot + 1}번 칸</button>` : `<button data-supeq="${s.id}">장착</button>`;
      btns += lv >= SUP_MAX_LV ? '<button class="dis">MAX</button>' : `<button data-supup="${s.id}" class="${S.scrap < supUpCost(s.id) ? 'dis' : ''}">🔩 ${supUpCost(s.id)}</button>`;
    }
    h += `<div class="row ${open ? '' : 'lockrow'}"><div class="em">${s.em}</div><div class="tx"><b>${s.n} <small>Lv.${lv} · 게이지 ${supCostOf(s)}</small></b><small>${s.d}</small></div><div class="opbtns">${btns}</div></div>`;
  }
  return h;
}
function opTalHtml() {
  let h = `<div class="stats"><span>남은 별 ⭐ ${talFree()}</span><span>사용 ${talSpent()}</span></div><p class="hint">특전 단계가 오를수록 별이 1 · 2 · 3개 들어요. 초기화는 무료예요.</p>`;
  for (const t of OP_TALENTS) {
    const lv = talLv(t.id);
    const btn = lv >= t.max ? '<button class="dis">MAX</button>' : `<button data-tal="${t.id}" class="${talFree() < lv + 1 ? 'dis' : ''}">⭐ ${lv + 1}</button>`;
    h += `<div class="row"><div class="em">${t.em}</div><div class="tx"><b>${t.n} <small>Lv.${lv}/${t.max}</small></b><small>${t.d} (단계마다)</small><div class="pips">${[0, 1, 2].map(i => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>${btn}</div>`;
  }
  return h + '<button class="btn" data-talreset="1">↩️ 특전 초기화</button>';
}
function lobbyOps() {
  const tabs = [['map', '🗺️ 작전 지도'], ['sup', '📻 전술 지원'], ['tal', '⭐ 특전' + (talFree() > 0 ? ' 🔴' : '')]];
  const body = { map: opMapHtml, sup: opSupHtml, tal: opTalHtml }[opTab] || opMapHtml;
  const wins = OP_STAGES.filter(s => S.op.stars[s.id] & 1).length;
  return `<div class="stats"><span>⭐ ${totalStars()} / ${OP_STAGES.length * 3}</span><span>🎖️ ${wins} / ${OP_STAGES.length}</span><span>🔩 ${fmtInt(S.scrap)}</span></div>
    <div class="tabs">${tabs.map(([k, n]) => `<button data-optab="${k}" class="${opTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${body()}`;
}
function bindOps(root) {
  const on = (sel, fn) => root.querySelectorAll(sel).forEach(b => {
    b.onclick = () => {
      const keep = root.scrollTop;
      if (fn(b) === 'stay') return;
      renderLobby();
      root.scrollTop = keep;
    };
  });
  on('[data-optab]', b => { opTab = b.dataset.optab; });
  on('[data-opsel]', b => {
    const def = OPMAPPED[b.dataset.opsel];
    if (!opStageOpen(def)) toast('🔒 앞의 작전을 먼저 성공해요');
    else opSel = def.id;
  });
  on('[data-opgo]', b => {
    try { audio(); } catch (e) { /* 무시 */ }
    startOp(b.dataset.opgo);
    return 'stay';
  });
  on('[data-supeq]', b => { equipSupport(b.dataset.supeq); });
  on('[data-supup]', b => { upgradeSupport(b.dataset.supup); });
  on('[data-tal]', b => { buyTalent(b.dataset.tal); });
  on('[data-talreset]', resetTalents);
}
// 옛 저장이나 망가진 값은 기본값으로 되돌려요
function fixOpSave(s) {
  const o = s.op && typeof s.op === 'object' ? s.op : {};
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? Object.assign({}, v) : {});
  const stars = obj(o.stars), best = obj(o.best), tal = obj(o.tal), lv = obj(o.supLv);
  for (const id in stars) if (!OPMAPPED[id]) delete stars[id]; else stars[id] = clamp(stars[id] | 0, 0, 7);
  for (const id in best) if (!OPMAPPED[id] || !(best[id] > 0)) delete best[id];
  for (const id in tal) if (!OP_TALENTS.some(t => t.id === id)) delete tal[id]; else tal[id] = clamp(tal[id] | 0, 0, 3);
  const load = (Array.isArray(o.load) ? o.load : []).filter((id, i, a) => SUPMAP[id] && a.indexOf(id) === i).slice(0, 2);
  for (const id of ['napalm', 'drop']) if (load.length < 2 && !load.includes(id)) load.push(id);
  s.op = { stars, best, tal, supLv: lv, load, runs: Math.max(0, o.runs | 0) };
}
addEventListener('keydown', e => {
  if (e.repeat || !MT.on || anyPanel()) return;
  if (e.code === 'KeyU') callSupport(0);
  if (e.code === 'KeyI') callSupport(1);
});

/* =====================================================================
   55. 🎒 재료 · 제작대 · 가방
   - 좀비가 가끔 재료를 떨어뜨려요 (한 판에 줍는 양은 정해져 있어요)
   - 로비의 🍳 제작대에서 만들고, 가방에 3가지를 담아 판에서 써요
   ===================================================================== */
const { MATS, MAT_BIAS, RECIPES, TRAPS, TRAP_COMBOS, VILLAGERS, ORDERS } = D;
const MATMAP = {};
MATS.forEach(m => { MATMAP[m.id] = m; });
const RCMAP = {};
RECIPES.forEach(r => { RCMAP[r.id] = r; });
const TRMAP = {};
TRAPS.forEach(t => { TRMAP[t.id] = t; });
const VILMAP = {};
VILLAGERS.forEach(v => { VILMAP[v.id] = v; });
const ITEM_MAX = 9;
const MAT_MAX = 999;
const MAT_PER_MATCH = 40;     // 한 판에서 주울 수 있는 재료 수
const ITEM_CD = 6;
Object.assign(ZINFO, {
  sack: '때리면 동전을 훔쳐 달아나요! 쓰러뜨리면 덤까지 얹어 돌려줘요.',
  snowman: '지나간 자리에 얼음판을 남겨요. 얼음 위에서는 느려져요.',
  balloon: '둥둥 떠서 바닥 함정을 피해요. 터지면 주변 좀비가 밀려나요.',
  magnet: '파란 고리가 보이면 끌어당기기 직전! 대시로 빠져나와요.'
});

const vilStep = id => S.vil.step[id] | 0;
const matCount = id => S.mat[id] | 0;
const itemCount = id => S.item[id] | 0;
const itemPower = r => r.v * (1 + vilStep('chef') * .06);
const itemText = r => r.d.replace('{v}', Math.round(itemPower(r) * 10) / 10);
const canPay = need => Object.keys(need).every(k => matCount(k) >= need[k]);
const needText = need => Object.keys(need).map(k => `<span style="color:${matCount(k) >= need[k] ? '#86efac' : '#fca5a5'}">${MATMAP[k].em}${matCount(k)}/${need[k]}</span>`).join(' ');
const rewardText = mats => Object.keys(mats || {}).map(k => MATMAP[k].em + '×' + mats[k]).join(' ');
function addMat(id, n) {
  if (!MATMAP[id]) return;
  S.mat[id] = clamp(matCount(id) + n, 0, MAT_MAX);
}
function payMats(need) {
  if (!canPay(need)) return false;
  for (const k in need) addMat(k, -need[k]);
  return true;
}
function craftItem(id) {
  const r = RCMAP[id];
  if (!r || MT.on) return false;
  if (itemCount(id) >= ITEM_MAX) { toast(r.em + ' 더는 담을 수 없어요 (최대 ' + ITEM_MAX + '개)'); return false; }
  if (!payMats(r.need)) { errSfx(); toast('재료가 모자라요. 좀비를 잡으면 떨어져요!'); return false; }
  S.item[id] = itemCount(id) + 1;
  // 처음 만든 물건은 빈 가방 칸에 바로 담아요
  if (S.pouch.length < 3 && !S.pouch.includes(id)) S.pouch.push(id);
  xAdd('crafted');
  jingle();
  toast(r.em + ' ' + r.n + ' 완성!');
  saveNow();
  return true;
}
function togglePouch(id) {
  if (!RCMAP[id]) return false;
  const i = S.pouch.indexOf(id);
  if (i >= 0) S.pouch.splice(i, 1);
  else {
    S.pouch.push(id);
    if (S.pouch.length > 3) S.pouch.shift();
  }
  saveNow();
  return true;
}
// 처치한 좀비에서 재료 떨어뜨리기
function dropMats(z) {
  if (!MT.on || MT.practice || z.minion || z.splitChild || !MT.v) return 0;
  const luck = 1 + vilStep('scout') * .08;
  let n = 0;
  if (z.boss) n = 5;
  else if (Math.random() < (z.elite ? .5 : z.def.sack || z.def.snow || z.def.magnet || z.def.floaty ? .3 : .09) * luck) n = 1;
  n = Math.min(n, MAT_PER_MATCH - MT.v.matGot);
  if (n <= 0) return 0;
  const bias = MAT_BIAS[z.def.id];
  for (let i = 0; i < n; i++) {
    const id = bias && Math.random() < .65 ? bias : wpick(MATS, m => m.w).id;
    addMat(id, 1);
    MT.v.matGot++;
    MT.v.mats[id] = (MT.v.mats[id] | 0) + 1;
    floatAt(MATMAP[id].em + ' +1', z.x, z.h + .4 + i * .35, z.z, MATMAP[id].col, 16);
  }
  xAdd('matk', n);
  if (MT.v.matGot >= MAT_PER_MATCH) toast('🎒 이번 판 재료 주머니가 가득 찼어요 (' + MAT_PER_MATCH + '개)');
  return n;
}

/* ---------- 가방 속 물건 쓰기 ---------- */
const nearZombies = r => ZS.filter(z => !z.dead && z.spawnT <= 0 && d2(z.x, z.z, P.x, P.z) < r);
function freezeZombie(z, sec) {
  if (z.boss) { z.slowT = Math.max(z.slowT, sec); return; }
  z.frozen = Math.max(z.frozen, sec);
  z.mesh.userData.parts.forEach(p => { p.material = FROZEN; });
}
function refillGuns(frac) {
  let used = false;
  for (const w of MT.weps) {
    const d = WMAP[w.id];
    if (d.melee) continue;
    const full = resOf(d, w);
    if (w.reserve < full || w.mag < magOf(w)) used = true;
    w.reserve = Math.min(full, w.reserve + Math.ceil(full * frac));
    w.mag = magOf(w);
  }
  updateWeaponHud();
  return used;
}
function repairAll(frac) {
  let n = 0;
  for (const t of TURRETS) if (t.hp < t.maxHp) { t.hp = Math.min(t.maxHp, t.hp + t.maxHp * frac); n++; }
  for (const b of BARRS) if (b.hp < b.maxHp) { b.hp = Math.min(b.maxHp, b.hp + b.maxHp * frac); n++; }
  for (const t of PLACED) {
    if (t.uses >= t.maxUses && t.t <= 0) continue;
    t.uses = Math.min(t.maxUses, t.uses + Math.ceil(t.maxUses * frac));
    t.t = Math.max(0, t.t - t.life * frac);
    n++;
  }
  return n > 0;
}
// 돌려주는 값이 false 면 쓸모가 없는 상황이라 물건을 아껴요
const ITEM_RUN = {
  sandwich: v => {
    if (MT.hp >= MT.maxHp) return false;
    MT.hp = Math.min(MT.maxHp, MT.hp + v);
    return true;
  },
  tape: v => {
    if (MT.armor >= 100) return false;
    MT.armor = Math.min(100, MT.armor + v);
    return true;
  },
  ammobox: v => refillGuns(v / 100),
  soda: v => { MT.v.speedT = v; return true; },
  popper: v => {
    const list = nearZombies(8);
    if (!list.length) return false;
    boom(P.x, P.z, 8, 0xf472b6, true);
    for (let i = 0; i < 24; i++) particle(P.x, 2, P.z, pick([0xf472b6, 0xfde047, 0x38bdf8, 0x4ade80]), .22, 1, rnd(-9, 9), rnd(4, 11), rnd(-9, 9), 14);
    for (const z of list) hitZombie(z, v * (1 + MT.wave * .08), { splash: 1 });
    return true;
  },
  popsicle: v => {
    const list = nearZombies(11);
    if (!list.length) return false;
    for (const z of list) freezeZombie(z, v);
    boom(P.x, P.z, 11, 0x7dd3fc, true);
    return true;
  },
  charger: v => {
    if (MT.abilityCd <= 0 && (!MT.sup || MT.sup.e >= 100)) return false;
    MT.abilityCd = 0;
    addEnergy(v);
    updateAbilityHud();
    return true;
  },
  cookie: v => {
    if (MT.doubleT >= v) return false;
    MT.doubleT = v;
    return true;
  },
  teddy: v => {
    spawnDecoy(clamp(P.x + P.ax * 4, -ARENA + 2, ARENA - 2), clamp(P.z + P.az * 4, -ARENA + 2, ARENA - 2));
    DECOYS[DECOYS.length - 1].life = v;
    return true;
  },
  wrench: v => repairAll(v / 100),
  rainbow: v => { MT.godT = Math.max(MT.godT, v); return true; },
  feast: v => {
    MT.hp = Math.min(MT.maxHp, MT.hp + MT.maxHp * v / 100);
    MT.armor = Math.min(100, MT.armor + v);
    MT.grenades += 2;
    return true;
  }
};
function useItem(i) {
  const r = RCMAP[S.pouch[i]];
  if (!r || !MT.on || !MT.v || MT.ended || P.down || anyPanel()) return false;
  if (!MT.practice && itemCount(r.id) <= 0) { errSfx(); toast(r.em + ' 다 썼어요. 제작대에서 더 만들어요'); return false; }
  if (MT.v.itemCd > 0) { toast('⏳ ' + Math.ceil(MT.v.itemCd) + '초 뒤에 쓸 수 있어요', 900); return false; }
  if (!ITEM_RUN[r.id](itemPower(r))) { toast(r.em + ' 지금은 쓸 필요가 없어요', 1100); return false; }
  if (!MT.practice) S.item[r.id] = itemCount(r.id) - 1;
  MT.v.itemCd = MT.practice ? 1 : ITEM_CD;
  floatAt(r.em + ' ' + r.n, P.x, 3.4, P.z, '#fef9c3', 18);
  sfx(660, .12, 'triangle', .06);
  slide(500, 900, .22, 'triangle', .04);
  xAdd('used');
  updateKitHud();
  return true;
}

/* =====================================================================
   56. 🪤 함정 8종 · 연계 3종 · 함정 숙련
   - 로비에서 고철로 해금 · 강화하고 3개를 골라 들고 가요
   - 판에서는 왼쪽 위 버튼(Y · O · P)으로 발 앞에 설치해요
   ===================================================================== */
const PLACED = [];
const TRAP_MAX_LV = 3;
const TRAP_MASTER = [30, 120, 400];       // 숙련 점수 (설치 1 + 처치 1)
const trapOwned = id => id === 'pin' || !!S.trap.own[id];
const trapLv = id => clamp(S.trap.lv[id] | 0, 1, TRAP_MAX_LV);
const trapPoints = id => S.trap.k[id] | 0;
const trapMaster = id => TRAP_MASTER.filter(v => trapPoints(id) >= v).length;
const trapPower = id => (1 + (trapLv(id) - 1) * .35) * (1 + trapMaster(id) * .08);
const trapPrice = def => Math.round(def.price * (1 - vilStep('tinker') * .05));
const trapEndure = () => 1 + vilStep('kid') * .06;
const trapUses = def => (def.uses ? Math.ceil(def.uses * (def.id === 'jack' ? 1 : trapEndure() * (1 + (trapLv(def.id) - 1) * .2))) : 1);
const trapUpCost = id => ({ scrap: 50 * trapLv(id) * (trapLv(id) + 1) / 2 + Math.round(TRMAP[id].scrap * .3), mats: { [TRMAP[id].up]: 6 * trapLv(id) } });
function unlockTrap(id) {
  const def = TRMAP[id];
  if (!def || trapOwned(id) || MT.on) return false;
  if (S.scrap < def.scrap) { errSfx(); toast('🔩 고철이 모자라요 (' + def.scrap + ' 필요)'); return false; }
  S.scrap -= def.scrap;
  S.trap.own[id] = 1;
  if (S.trap.load.length < 3) S.trap.load.push(id);
  jingle();
  toast(def.em + ' ' + def.n + ' 해금!');
  saveNow();
  return true;
}
function upgradeTrap(id) {
  if (!TRMAP[id] || !trapOwned(id) || trapLv(id) >= TRAP_MAX_LV || MT.on) return false;
  const c = trapUpCost(id);
  if (S.scrap < c.scrap || !canPay(c.mats)) { errSfx(); toast('고철이나 재료가 모자라요'); return false; }
  S.scrap -= c.scrap;
  payMats(c.mats);
  S.trap.lv[id] = trapLv(id) + 1;
  jingle();
  saveNow();
  return true;
}
function equipTrap(id) {
  if (!TRMAP[id] || !trapOwned(id)) return false;
  const i = S.trap.load.indexOf(id);
  if (i >= 0) S.trap.load.splice(i, 1);
  else {
    S.trap.load.push(id);
    if (S.trap.load.length > 3) S.trap.load.shift();
  }
  saveNow();
  return true;
}
function trapAddPoint(id) {
  if (MT.practice) return;
  const before = trapMaster(id);
  S.trap.k[id] = trapPoints(id) + 1;
  if (trapMaster(id) > before) toast(TRMAP[id].em + ' ' + TRMAP[id].n + ' 숙련 ' + trapMaster(id) + '단계! 위력 +8%', 2400);
}

/* ---------- 함정 모양 ---------- */
function trapMesh(def, dx, dz) {
  const g = new THREE.Group();
  const u = g.userData;
  const flat = (op, r) => flatRing(new THREE.Color(def.col).getHex(), op, r, g);
  if (def.id === 'pin') {
    mesh(CYL, mat('#475569'), 2.6, .08, 2.6, 0, .05, 0, g);
    for (let i = 0; i < 9; i++) {
      const a = i / 8 * Math.PI * 2, r = i === 8 ? 0 : .8;
      mesh(CON, mat('#e2e8f0'), .22, .4, .22, Math.cos(a) * r, .28, Math.sin(a) * r, g);
    }
  } else if (def.id === 'tar') {
    mesh(CYL, mat('#a16207'), def.r * 2, .05, def.r * 2, 0, .04, 0, g);
    for (let i = 0; i < 5; i++) mesh(SPH_LO, glowMat('#facc15', .25), rnd(.4, .8), .2, rnd(.4, .8), rnd(-1.8, 1.8), .1, rnd(-1.8, 1.8), g);
  } else if (def.id === 'spring') {
    for (let i = 0; i < 3; i++) mesh(TOR, mat('#64748b'), 1.5, 1.5, 1.5, 0, .1 + i * .14, 0, g).rotation.x = Math.PI / 2;
    u.pad = mesh(CYL, glowMat('#22c55e', .3), 1.8, .14, 1.8, 0, .55, 0, g);
  } else if (def.id === 'fan') {
    mesh(CYL, mat('#334155'), .35, 1.4, .35, 0, .7, 0, g);
    u.rotor = new THREE.Group();
    u.rotor.position.set(0, 1.6, 0);
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = i * Math.PI / 2;
      mesh(BOX, mat('#7dd3fc'), .32, .85, .06, 0, .5, 0, arm);
      u.rotor.add(arm);
    }
    mesh(SPH_LO, mat('#0369a1'), .35, .35, .35, 0, 0, 0, u.rotor);
    g.add(u.rotor);
    g.rotation.y = Math.atan2(dx, dz);
  } else if (def.id === 'bubble') {
    mesh(BOX, mat('#0891b2'), 1, .7, 1, 0, .35, 0, g);
    u.orb = mesh(SPH, basic(0xa5f3fc, .5), .9, .9, .9, 0, 1.3, 0, g);
  } else if (def.id === 'coil') {
    mesh(CYL, mat('#312e81'), .9, .4, .9, 0, .2, 0, g);
    mesh(CYL, mat('#a5b4fc'), .24, 2.2, .24, 0, 1.4, 0, g);
    for (let i = 0; i < 3; i++) mesh(TOR, mat('#6366f1'), .8 - i * .12, .8 - i * .12, 1, 0, .9 + i * .45, 0, g).rotation.x = Math.PI / 2;
    u.orb = mesh(SPH, glowMat('#c7d2fe', .8), .55, .55, .55, 0, 2.7, 0, g);
  } else if (def.id === 'jack') {
    mesh(BOX, mat('#e11d48'), 1.1, 1, 1.1, 0, .5, 0, g);
    mesh(BOX, mat('#fde047'), 1.15, 1.02, .2, 0, .5, 0, g);
    u.orb = mesh(SPH_LO, mat('#fde047'), .4, .4, .4, 0, 1.2, 0, g);
  } else {
    mesh(CYL, mat('#9a3412'), 1.1, .8, 1.1, 0, .4, 0, g);
    u.orb = mesh(CON, glowMat('#fb923c', .9), .7, 1, .7, 0, 1.25, 0, g);
  }
  if (def.id !== 'pin' && def.id !== 'jack') u.area = flat(def.id === 'tar' ? .35 : .18, def.id === 'fan' ? 1.4 : def.r);
  return g;
}

/* ---------- 설치 · 제거 · 연계 ---------- */
function placeTrap(i) {
  const def = TRMAP[S.trap.load[i]];
  if (!def || !MT.on || !MT.v || MT.ended || P.down || anyPanel() || MT.v.trapCd > 0) return false;
  const price = trapPrice(def);
  if (PLACED.filter(t => t.def === def).length >= def.max) { toast(def.em + ' ' + def.n + '은 한 번에 ' + def.max + '개까지예요'); return false; }
  const o = { x: clamp(P.x + P.ax * 1.8, -ARENA + 2, ARENA - 2), z: clamp(P.z + P.az * 1.8, -ARENA + 2, ARENA - 2) };
  pushOut(o, .8);
  if (PLACED.some(t => d2(t.x, t.z, o.x, o.z) < 1.4)) { toast('🪤 다른 함정과 너무 가까워요', 1100); return false; }
  if (!pay(price)) return false;
  const uses = trapUses(def);
  const life = def.life * (def.uses ? 1 : trapEndure()) * (def.uses ? 3 : 1);
  const t = { def, x: o.x, z: o.z, dx: P.ax, dz: P.az, t: 0, cd: def.id === 'jack' ? 1 : .3, uses, maxUses: uses, life, power: trapPower(def.id), combo: null, mesh: trapMesh(def, P.ax, P.az) };
  t.mesh.position.set(o.x, 0, o.z);
  scene.add(t.mesh);
  PLACED.push(t);
  MT.v.trapCd = .6;
  MT.v.placed++;
  trapAddPoint(def.id);
  xAdd('trapset');
  refreshCombos();
  sfx(300, .1, 'square', .05);
  puff(o.x, .3, o.z, '#e2e8f0', 1.4, .6);
  updateKitHud();
  return true;
}
function removeTrap(i) {
  const t = PLACED[i];
  scene.remove(t.mesh);
  disposeTree(t.mesh);
  PLACED.splice(i, 1);
  refreshCombos();
  updateKitHud();
}
// 연계: 짝이 되는 함정의 범위가 겹치면 두 함정 모두에 표시해요
function refreshCombos() {
  for (const t of PLACED) {
    let found = null;
    for (const c of TRAP_COMBOS) {
      const other = c.a === t.def.id ? c.b : c.b === t.def.id ? c.a : null;
      if (!other) continue;
      if (PLACED.some(o => o.def.id === other && d2(o.x, o.z, t.x, t.z) < Math.max(o.def.r, t.def.r) + 1)) { found = c; break; }
    }
    if (found && !t.combo) {
      floatAt('🔗 ' + found.n + '!', t.x, 3, t.z, '#f0abfc', 18);
      if (found.a === t.def.id) xAdd('combo');
    }
    t.combo = found;
  }
}
const comboIs = (t, id) => !!t.combo && t.combo.id === id;
const trapDamage = t => t.def.dmg * t.power * dmgMul() * (1 + MT.wave * .1);
function trapHit(t, z, dmg) {
  hitZombie(z, dmg, { splash: 1, trap: t.def.id });
}
const grounded = z => !z.def.floaty && !z.def.dragon && !z.def.ghost && z.y < .6;
const trapTargets = (t, r) => ZS.filter(z => !z.dead && z.spawnT <= 0 && d2(z.x, z.z, t.x, t.z) < r + z.r * .5);

/* ---------- 함정마다 다른 작동 ---------- */
const TRAP_TICK = {
  pin: t => {
    for (const z of trapTargets(t, t.def.r)) {
      if (t.uses <= 0) break;
      if (!grounded(z) || z.pinT > MT.time) continue;
      z.pinT = MT.time + .8;
      t.uses--;
      trapHit(t, z, trapDamage(t));
      spark(z.x, .4, z.z, 0xe2e8f0, 1);
    }
  },
  tar: t => {
    for (const z of trapTargets(t, t.def.r)) {
      if (!grounded(z)) continue;
      z.slowT = Math.max(z.slowT, z.boss ? .15 : .3 + (t.power - 1));
      z.gluedT = MT.time + .4;
    }
  },
  spring: t => {
    for (const z of trapTargets(t, t.def.r)) {
      if (t.uses <= 0) break;
      if (!grounded(z) || z.springT > MT.time) continue;
      z.springT = MT.time + 1.5;
      t.uses--;
      if (!z.boss) {
        const dd = d2(z.x, z.z, t.x, t.z);
        const a = dd > .2 ? Math.atan2(z.z - t.z, z.x - t.x) : rnd(0, 6.28);
        z.kvx += Math.cos(a) * 17;
        z.kvz += Math.sin(a) * 17;
        z.stun = Math.max(z.stun, .7);
      }
      slide(200, 900, .18, 'sine', .06);
      t.squash = .25;
      trapHit(t, z, trapDamage(t) * (comboIs(t, 'bounce') ? 1.5 : 1));
    }
  },
  fan: (t, dt) => {
    const tickDmg = t.cd <= 0;
    if (tickDmg) t.cd = .5;
    for (const z of trapTargets(t, t.def.r)) {
      const ox = z.x - t.x, oz = z.z - t.z, dd = Math.hypot(ox, oz) || .01;
      if ((ox * t.dx + oz * t.dz) / dd < .65) continue;
      z.windT = MT.time + .3;
      if (!z.boss && !z.def.nest) {
        const push = (z.def.floaty ? 9 : 4.5) * Math.min(1.7, t.power);
        z.x += t.dx * push * dt;
        z.z += t.dz * push * dt;
      }
      if (tickDmg) trapHit(t, z, trapDamage(t));
    }
    if (Math.random() < dt * 14) particle(t.x + t.dx, 1.4 + rnd(-.5, .5), t.z + t.dz, 0xe0f2fe, .12, .5, t.dx * 13 + rnd(-2, 2), rnd(-.5, .5), t.dz * 13 + rnd(-2, 2), 0);
  },
  bubble: t => {
    if (t.cd > 0) return;
    t.cd = 2.6 / Math.min(1.8, t.power);
    const free = trapTargets(t, t.def.r).filter(z => !z.boss && !z.def.nest && z.stun <= 0 && z.frozen <= 0);
    free.sort((a, b) => d2(a.x, a.z, t.x, t.z) - d2(b.x, b.z, t.x, t.z));
    const grab = comboIs(t, 'foam') ? 2 : 1;
    for (const z of free.slice(0, grab)) {
      z.stun = 2.4;
      const ball = mesh(SPH, basic(0xa5f3fc, .35), 2.1, 2.4, 2.1, z.x, 1.2, z.z);
      FX.push({ mesh: ball, t: 0, life: 2.4, upd: f => { f.mesh.position.set(z.x, 1.2 + Math.sin(gt * 5) * .1, z.z); f.mesh.visible = !z.dead; } });
      sfx(1200, .07, 'sine', .04);
    }
  },
  coil: t => {
    if (t.cd > 0) return;
    const list = trapTargets(t, t.def.r);
    if (!list.length) return;
    t.cd = 1.4;
    list.sort((a, b) => d2(a.x, a.z, t.x, t.z) - d2(b.x, b.z, t.x, t.z));
    for (const z of list.slice(0, 3)) {
      const glued = z.gluedT > MT.time && comboIs(t, 'shockglue');
      zap(t.x, 2.7, t.z, z.x, z.h * .6 + z.y, z.z);
      z.stun = Math.max(z.stun, .2);
      trapHit(t, z, trapDamage(t) * (glued ? 1.6 : 1));
    }
    sfx(1500, .08, 'sawtooth', .03);
  },
  jack: t => {
    if (t.cd > 0) return;
    const near = trapTargets(t, 3);
    if (near.length < 3 && !near.some(z => z.boss)) return;
    const dmg = trapDamage(t);
    t.uses = 0;
    boom(t.x, t.z, t.def.r, 0xf43f5e);
    shake(.5);
    banner('🎁 깜짝이야!', '#fda4af', 900);
    for (const z of trapTargets(t, t.def.r)) {
      if (!z.boss) { const dd = d2(z.x, z.z, t.x, t.z) || 1; z.kvx += (z.x - t.x) / dd * 12; z.kvz += (z.z - t.z) / dd * 12; }
      trapHit(t, z, dmg);
    }
  },
  spa: (t, dt) => {
    if (Math.random() < dt * 6) particle(t.x + rnd(-1, 1), 1.2, t.z + rnd(-1, 1), 0xfdba74, .16, 1, 0, rnd(1, 2), 0, -1);
    if (P.down || d2(P.x, P.z, t.x, t.z) > t.def.r) return;
    MT.hp = Math.min(MT.maxHp, MT.hp + t.def.dmg * t.power * dt);
    P.slow = 0;
    P.poison = 0;
  }
};
function updateTraps(dt) {
  for (let i = PLACED.length - 1; i >= 0; i--) {
    const t = PLACED[i], u = t.mesh.userData;
    t.t += dt;
    t.cd -= dt;
    TRAP_TICK[t.def.id](t, dt);
    if (u.rotor) u.rotor.rotation.z += dt * 18;
    if (u.orb) u.orb.rotation.y += dt * 3;
    if (u.pad) { t.squash = Math.max(0, (t.squash || 0) - dt); u.pad.position.y = .55 + t.squash * 2.4; }
    // 사라지기 직전에는 깜빡여요
    const left = t.life - t.t;
    t.mesh.visible = left > 4 || Math.floor(t.t * 8) % 2 === 0;
    if (t.uses <= 0 || left <= 0) {
      puff(t.x, .5, t.z, '#cbd5e1', 1.6, .6);
      removeTrap(i);
    }
  }
}

/* =====================================================================
   57. 👜 주머니 좀비 4종 — 보따리 · 눈사람 · 풍선 · 자석
   ===================================================================== */
const ICE = [];
const ICE_MAX = 14;
const isOddball = def => !!(def.sack || def.snow || def.floaty || def.magnet);
function decorOddball(z) {
  const def = z.def, g = z.mesh, u = g.userData;
  const part = (geo, m, sx, sy, sz, x, y, zz) => {
    const o = mesh(geo, m, sx, sy, sz, x, y, zz, g);
    o.userData.base = o.material;
    u.parts.push(o);
    return o;
  };
  if (def.sack) {
    part(SPH, mat('#b45309'), 1, 1.1, .9, 0, 1.4, .55);
    part(CON, mat('#92400e'), .35, .35, .35, 0, 2.05, .55);
    u.loot = mesh(CYL, glowMat('#facc15', .6), .45, .1, .45, 0, 2.6, 0, g);
    u.loot.rotation.x = Math.PI / 2;
    u.loot.visible = false;
    z.stolen = 0;
    z.fleeT = 0;
  }
  if (def.snow) {
    part(SPH, mat('#f8fafc'), 1.25, .9, 1.1, 0, .75, 0);
    part(CON, mat('#f97316'), .16, .5, .16, 0, 1.95, -.42).rotation.x = -Math.PI / 2;
    part(CYL, mat('#0f172a'), .5, .38, .5, 0, 2.45, 0);
    z.iceT = 0;
  }
  if (def.floaty) {
    part(CYL, mat('#e2e8f0'), .04, 1, .04, 0, 2.6, 0);
    part(SPH, glowMat('#f43f5e', .25), .95, 1.1, .95, 0, 3.55, 0);
  }
  if (def.magnet) {
    part(BOX, mat('#dc2626'), .8, .22, .25, 0, 2.35, 0);
    for (const side of [-1, 1]) {
      part(BOX, mat('#dc2626'), .22, .45, .25, side * .29, 2.65, 0);
      part(BOX, mat('#f1f5f9'), .22, .18, .25, side * .29, 2.97, 0);
    }
    z.pullRing = flatRing(0x60a5fa, .5, 2, g);
    z.pullRing.visible = false;
    z.pullT = 0;
  }
}
// 동전을 훔친 보따리 좀비는 잠깐 도망가요
function fleeTarget(z) {
  if (!z.def.sack || !(z.fleeT > 0)) return null;
  const a = Math.atan2(z.z - P.z, z.x - P.x);
  const lim = ARENA - 3;
  let x = z.x + Math.cos(a) * 8, zz = z.z + Math.sin(a) * 8;
  // 구석에 몰리면 옆으로 빠져나가요
  if (Math.abs(x) > lim || Math.abs(zz) > lim) { x = z.x + Math.cos(a + 1.9) * 8; zz = z.z + Math.sin(a + 1.9) * 8; }
  return { x: clamp(x, -lim, lim), z: clamp(zz, -lim, lim), kind: 'flee' };
}
function oddHit(z) {
  if (!z.def.sack || z.stolen > 0 || z.dead || MT.godT > 0 || MT.shieldT > 0 || P.dashT > 0 || P.down) return;
  const take = Math.min(MT.coins, 60 + MT.wave * 8);
  if (take <= 0) return;
  MT.coins -= take;
  z.stolen = take;
  z.fleeT = 6;
  z.mesh.userData.loot.visible = true;
  floatAt('👜 -' + take + ' 🪙', P.x, 3, P.z, '#fdba74', 18);
  killFeed('👜 보따리 좀비가 동전을 들고 달아나요!', '#fdba74');
  slide(900, 300, .3, 'square', .04);
}
function addIce(x, z) {
  if (ICE.length >= ICE_MAX) { const o = ICE.shift(); scene.remove(o.mesh); }
  const m = mesh(CYL, basic(0xbae6fd, .55), 2.6, .03, 2.6, x, .03 + Math.random() * .01, z);
  ICE.push({ mesh: m, x, z, life: 7 });
}
function oddAct(z, dist, dt) {
  const def = z.def;
  if (!isOddball(def)) return;
  const u = z.mesh.userData;
  const busy = z.stun > 0 || z.frozen > 0;
  if (def.sack) {
    if (z.fleeT > 0) z.fleeT -= dt;
    if (u.loot.visible) u.loot.rotation.z += dt * 5;
  }
  if (def.snow && !busy) {
    z.iceT -= dt;
    if (z.iceT <= 0) { z.iceT = 1.6; addIce(z.x, z.z); }
  }
  if (def.magnet && !busy) {
    // 1초 예고한 뒤 1.2초 동안 끌어당겨요
    if (z.pullT <= 0 && z.abT <= 0 && dist < def.magnet && dist > 3) {
      z.pullT = 2.2;
      z.abT = 6;
      z.pullRing.visible = true;
      sfx(220, .5, 'sine', .05);
    }
    if (z.pullT > 0) {
      z.pullT -= dt;
      z.pullRing.scale.setScalar(2 * (.4 + (z.pullT * 1.6) % 1));
      const dd = d2(z.x, z.z, P.x, P.z);
      if (z.pullT < 1.2 && dd > 2 && dd < def.magnet + 2 && !P.down && P.dashT <= 0) {
        const o = { x: P.x + (z.x - P.x) / dd * 4.2 * dt, z: P.z + (z.z - P.z) / dd * 4.2 * dt };
        pushOut(o, .6);
        P.x = o.x;
        P.z = o.z;
        if (Math.random() < dt * 20) tracer(P.x, 1.2, P.z, z.x, 2.4, z.z, '#93c5fd', .05, .08);
      }
      if (z.pullT <= 0) z.pullRing.visible = false;
    }
  } else if (def.magnet) {
    z.pullT = 0;
    z.pullRing.visible = false;
  }
}
function oddKill(z) {
  const def = z.def;
  if (!isOddball(def)) return;
  xAdd('oddk');
  if (def.magnet) z.pullRing.visible = false;
  if (def.sack && z.stolen > 0) {
    // 되찾은 돈은 새로 번 돈이 아니라서 미션에는 넣지 않고, 덤만 넣어요
    MT.coins += z.stolen;
    addCoins(Math.ceil(z.stolen * .25));
    floatAt('👜 되찾았다! +' + z.stolen + ' 🪙', z.x, z.h + 1.2, z.z, '#fde047', 19);
    coinSfx();
    z.stolen = 0;
    z.mesh.userData.loot.visible = false;
  }
  if (def.snow) addIce(z.x, z.z);
  if (def.floaty) {
    boom(z.x, z.z, 3.5, 0xf472b6, true);
    for (const o of ZS) {
      if (o === z || o.dead || o.boss || o.spawnT > 0) continue;
      const dd = d2(o.x, o.z, z.x, z.z);
      if (dd > 4.5) continue;
      o.kvx += (o.x - z.x) / (dd || 1) * 11;
      o.kvz += (o.z - z.z) / (dd || 1) * 11;
      o.stun = Math.max(o.stun, .5);
    }
  }
}
function updateIce(dt) {
  let on = false;
  for (let i = ICE.length - 1; i >= 0; i--) {
    const o = ICE[i];
    o.life -= dt;
    if (o.life <= 0) { scene.remove(o.mesh); ICE.splice(i, 1); continue; }
    if (o.life < 1) o.mesh.scale.x = o.mesh.scale.z = 2.6 * o.life;
    if (!on && !P.down && d2(P.x, P.z, o.x, o.z) < 1.3) on = true;
  }
  if (on) P.slow = Math.max(P.slow, .2);
}
/* =====================================================================
   60. 🛺 떠돌이 상인 — 4웨이브마다 준비 시간에 찾아와요
   - 가까이 가면 거래 버튼이 떠요 · 물건은 방문마다 한 번씩만 살 수 있어요
   ===================================================================== */
const PEDDLER_EVERY = 4;
let PEDDLER = null;
// cost: 동전 값 (웨이브가 높을수록 조금 비싸요), run 이 false 면 돈을 받지 않아요
const OFFERS = [
  { id: 'matbag', em: '🎒', n: '재료 보따리', d: '아무 재료 3개', cost: 700, run: () => { for (let i = 0; i < 3; i++) addMat(wpick(MATS, m => m.w).id, 1); return true; } },
  { id: 'rare', em: '🔋', n: '귀한 재료 꾸러미', d: '건전지 1개 · 얼음 결정 1개', cost: 900, run: () => { addMat('cell', 1); addMat('ice', 1); return true; } },
  { id: 'snack', em: '🥪', n: '갓 만든 샌드위치', d: '잼 샌드위치 1개를 창고에', cost: 600, run: () => { if (itemCount('sandwich') >= ITEM_MAX) return false; S.item.sandwich = itemCount('sandwich') + 1; return true; } },
  { id: 'fix', em: '🔧', n: '출장 수리', d: '함정·포탑·바리케이드를 모두 수리', cost: 400, run: () => repairAll(1) },
  { id: 'ammo', em: '📦', n: '탄약 떨이', d: '모든 총의 탄약 가득', cost: 250, run: () => refillGuns(1) },
  { id: 'vest', em: '🦺', n: '중고 조끼', d: '방어구 가득', cost: 400, run: () => { if (MT.armor >= 100) return false; MT.armor = 100; return true; } },
  { id: 'boom', em: '💣', n: '수류탄 묶음', d: '수류탄 +3', cost: 350, run: () => { MT.grenades += 3; return true; } },
  { id: 'radio', em: '📻', n: '무전기 건전지', d: '지원 게이지 +50', cost: 500, run: () => { if (!MT.sup || MT.sup.e >= 100) return false; addEnergy(50); return true; } }
];
const offerPrice = o => Math.round(o.cost * (1 + MT.wave * .04));
function peddlerMesh() {
  const g = new THREE.Group();
  mesh(BOX, mat('#b45309'), 2.4, .9, 1.4, 0, .85, 0, g);
  mesh(BOX, mat('#fde047'), 2.8, .18, 1.8, 0, 2.7, 0, g);
  for (const sx of [-1.15, 1.15]) {
    mesh(CYL, mat('#78350f'), .1, 1.4, .1, sx, 1.95, .6, g);
    mesh(CYL, mat('#0f172a'), .8, .3, .8, sx, .4, .75, g).rotation.x = Math.PI / 2;
  }
  mesh(SPH, mat('#fcd34d'), .6, .6, .6, 0, 1.95, -.2, g);
  mesh(CON, mat('#16a34a'), .8, .5, .8, 0, 2.4, -.2, g);
  for (let i = 0; i < 4; i++) mesh(SPH_LO, mat(['#ef4444', '#22c55e', '#38bdf8', '#f472b6'][i]), .36, .36, .36, -.8 + i * .53, 1.48, .45, g);
  const tag = label('🛺 떠돌이 상인', '#fef08a', .7);
  tag.position.set(0, 3.5, 0);
  g.add(tag);
  return g;
}
function spawnPeddler() {
  leavePeddler();
  const o = freeSpot(5, 2, 12);
  const m = peddlerMesh();
  m.position.set(o.x, 0, o.z);
  scene.add(m);
  const pool = OFFERS.slice(), stock = [];
  while (stock.length < 3) stock.push(pool.splice(ri(0, pool.length - 1), 1)[0]);
  PEDDLER = { x: o.x, z: o.z, mesh: m, stock, sold: {} };
  killFeed('🛺 떠돌이 상인이 찾아왔어요! 웨이브가 시작되면 떠나요', '#fef08a');
  jingle();
}
function leavePeddler() {
  $('peddlerBtn').style.display = 'none';
  if (!PEDDLER) return;
  scene.remove(PEDDLER.mesh);
  disposeTree(PEDDLER.mesh);
  PEDDLER = null;
}
function buyOffer(id) {
  if (!PEDDLER || !MT.on) return false;
  const o = PEDDLER.stock.find(x => x.id === id);
  if (!o || PEDDLER.sold[id]) return false;
  const price = offerPrice(o);
  if (MT.coins < price) { errSfx(); toast('🪙 동전이 부족해요'); return false; }
  if (!o.run()) { toast(o.em + ' 지금은 필요 없어 보여요'); return false; }
  pay(price);
  PEDDLER.sold[id] = 1;
  updateWeaponHud();
  updateKitHud();
  saveNow();
  return true;
}
function openPeddler() {
  if (!PEDDLER || !MT.on || MT.ended || P.down) return;
  const rows = PEDDLER.stock.map(o => `<div class="row"><div class="em">${o.em}</div><div class="tx"><b>${o.n}</b><small>${o.d}</small></div><button data-offer="${o.id}" class="${PEDDLER.sold[o.id] || MT.coins < offerPrice(o) ? 'dis' : ''}">${PEDDLER.sold[o.id] ? '품절' : '🪙 ' + offerPrice(o)}</button></div>`).join('');
  $('infoCard').innerHTML = `<h2>🛺 떠돌이 상인</h2><p class="hint" style="text-align:center">“어서 와요! 가진 동전: 🪙 ${fmtInt(MT.coins)}”</p>${rows}<button class="btn" id="peddlerClose">다녀올게요</button>`;
  openPanel('Info');
  $('infoCard').querySelectorAll('[data-offer]').forEach(b => { b.onclick = () => { buyOffer(b.dataset.offer); openPeddler(); }; });
  $('peddlerClose').onclick = closeAll;
}
function updatePeddler() {
  if (!PEDDLER) return;
  if (MT.state !== 'prep') { leavePeddler(); return; }
  const near = !P.down && d2(P.x, P.z, PEDDLER.x, PEDDLER.z) < 4.2 ? 'block' : 'none';
  if ($('peddlerBtn').style.display !== near) $('peddlerBtn').style.display = near;
}
tap('peddlerBtn', openPeddler);


/* =====================================================================
   58. 🏘️ 생존자 마을 — 의뢰 5단계 × 5명 · 오늘의 배달 3건
   - 의뢰는 "받기"를 누른 뒤의 기록만 세고, 단계마다 보상은 한 번이에요
   ===================================================================== */
const QUEST_NAMES = { matk: '재료 줍기', crafted: '물건 만들기', used: '가방 물건 쓰기', vwave: '웨이브 넘기', trapset: '함정 설치', trapk: '함정 처치', devices: '장치 사용', combo: '함정 연계', obj: '현장 임무', oddk: '주머니 좀비 처치', barrels: '폭발통 터뜨리기', rescue: '생존자 구출', sups: '지원 호출', splitk: '분열 좀비 처치', shields: '방패 파괴' };
const questOf = id => VILMAP[id].quests[vilStep(id)] || null;
const questActive = id => S.vil.base[id] !== undefined;
function questProgress(id) {
  const q = questOf(id);
  if (!q || !questActive(id)) return 0;
  return clamp(xStat(q.k) - S.vil.base[id], 0, q.v);
}
const questReady = id => !!questOf(id) && questActive(id) && questProgress(id) >= questOf(id).v;
function acceptQuest(id) {
  if (!VILMAP[id] || !questOf(id) || questActive(id)) return false;
  S.vil.base[id] = xStat(questOf(id).k);
  sfx(700, .1, 'triangle', .05);
  saveNow();
  return true;
}
function claimQuest(id) {
  if (!VILMAP[id] || !questReady(id)) return false;
  const q = questOf(id), v = VILMAP[id];
  S.vil.step[id] = vilStep(id) + 1;
  delete S.vil.base[id];
  S.scrap += q.scrap;
  S.gems += q.gem;
  for (const k in q.mat) addMat(k, q.mat[k]);
  bigJingle();
  toast(v.em + ' ' + esc(v.n) + ': 고마워! 🔩+' + q.scrap + ' 💎+' + q.gem + ' ' + rewardText(q.mat) + '<br>친밀도 ' + vilStep(id) + '단계 · ' + esc(v.perk), 3200);
  xAdd('quests');
  saveNow();
  return true;
}
// 날짜가 바뀌면 배달 완료 표시를 지워요
function ensureOrders() {
  if (S.vil.day !== today()) {
    S.vil.day = today();
    S.vil.done = {};
  }
}
function todayOrders() {
  const pool = ORDERS.slice();
  let h = hashDay('ord:' + today());
  const out = [];
  while (out.length < 3 && pool.length) {
    out.push(pool.splice(h % pool.length, 1)[0]);
    h = hashDay(h + ':' + out.length);
  }
  return out;
}
function deliverOrder(id) {
  ensureOrders();
  const o = todayOrders().find(x => x.id === id);
  if (!o || S.vil.done[id]) return false;
  if (!payMats(o.need)) { errSfx(); toast('재료가 모자라요'); return false; }
  S.vil.done[id] = 1;
  S.scrap += o.scrap;
  S.gems += o.gem;
  coinSfx();
  toast('📦 배달 완료! 🔩 +' + o.scrap + ' · 💎 +' + o.gem);
  xAdd('delivers');
  if (todayOrders().every(x => S.vil.done[x.id])) {
    S.gems += 8;
    toast('📦 오늘 배달을 모두 마쳤어요! 덤 💎 +8', 2600);
  }
  saveNow();
  return true;
}
function villageAlert() {
  ensureOrders();
  return VILLAGERS.some(v => questReady(v.id)) || todayOrders().some(o => !S.vil.done[o.id] && canPay(o.need));
}

/* =====================================================================
   59. 로비 화면 (함정 · 제작대 · 마을) 과 판 속 버튼
   ===================================================================== */
let trapSel = 'pin', craftTab = 'make', vilTab = 'quest';
const matBar = () => `<div class="stats">${MATS.map(m => `<span title="${m.n}">${m.em} ${m.n} ${matCount(m.id)}</span>`).join('')}</div>`;
const subTabs = (list, cur, attr) => `<div class="tabs">${list.map(([k, n]) => `<button data-${attr}="${k}" class="${cur === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
function lobbyTrap() {
  if (!TRMAP[trapSel]) trapSel = 'pin';
  let h = `<div class="stats"><span>🔩 고철 ${fmtInt(S.scrap)}</span><span>🪤 들고 가기 ${S.trap.load.length}/3</span></div><p class="hint">함정을 눌러 자세히 보고, 3개까지 골라 가요. 판에서는 동전을 내고 발 앞에 설치해요.</p><div class="agrid">`;
  for (const t of TRAPS) {
    const own = trapOwned(t.id);
    h += `<div class="ac ${own ? '' : 'lock'} ${trapSel === t.id ? 'sel' : ''}" data-trsel="${t.id}"><div class="e">${t.em}</div><b>${t.n}</b><small>${own ? 'Lv.' + trapLv(t.id) + ' · 숙련 ' + trapMaster(t.id) : '🔩 ' + t.scrap}</small>${S.trap.load.includes(t.id) ? '<span class="tag">✅</span>' : ''}</div>`;
  }
  h += '</div>';
  const d = TRMAP[trapSel], own = trapOwned(d.id), pw = trapPower(d.id);
  h += `<div class="detail"><h3>${d.em} ${d.n}</h3><p class="hint">${d.d}</p><div class="stats"><span>🪙 설치 ${trapPrice(d)}</span><span>동시에 ${d.max}개</span>${d.dmg ? `<span>${d.id === 'spa' ? '초당 회복' : '기본 피해'} ${Math.round(d.dmg * pw)}</span>` : ''}<span>${d.uses ? '작동 ' + trapUses(d) + '번' : '유지 ' + Math.round(d.life * trapEndure()) + '초'}</span></div>`;
  const next = TRAP_MASTER[trapMaster(d.id)];
  h += `<p class="hint">숙련 점수 ${fmtInt(trapPoints(d.id))}${next ? ' / ' + next + ' (설치·처치마다 +1, 단계마다 위력 +8%)' : ' · 최고 숙련!'}</p>`;
  if (!own) h += `<button class="btn y" data-trbuy="${d.id}">🔓 해금 (🔩 ${d.scrap})</button>`;
  else {
    h += `<button class="btn ${S.trap.load.includes(d.id) ? '' : 'g'}" data-treq="${d.id}">${S.trap.load.includes(d.id) ? '✖️ 빼기' : '✅ 들고 가기'}</button>`;
    if (trapLv(d.id) < TRAP_MAX_LV) {
      const c = trapUpCost(d.id);
      h += `<button class="btn p" data-trup="${d.id}">⬆️ Lv.${trapLv(d.id) + 1} 강화 · 🔩 ${c.scrap} ${needText(c.mats)}</button>`;
    } else h += '<p class="hint">⭐ 최고 단계예요</p>';
  }
  h += '</div><h3>🔗 함정 연계</h3>';
  for (const c of TRAP_COMBOS) h += `<div class="row"><div class="em">${TRMAP[c.a].em}${TRMAP[c.b].em}</div><div class="tx"><b>${c.n}</b><small>${TRMAP[c.a].n} + ${TRMAP[c.b].n}을 가까이 놓으면: ${c.d}</small></div></div>`;
  return h + matBar();
}
function craftMakeHtml() {
  let h = '';
  for (const r of RECIPES) {
    const n = itemCount(r.id), on = S.pouch.includes(r.id);
    h += `<div class="row"><div class="em">${r.em}</div><div class="tx"><b>${r.n} <small>×${n}</small></b><small>${itemText(r)}<br>${needText(r.need)}</small></div><div class="opbtns"><button data-craft="${r.id}" class="${canPay(r.need) && n < ITEM_MAX ? '' : 'dis'}">만들기</button><button data-pouch="${r.id}" class="${on ? 'eq' : 'dis'}">${on ? '가방 속 ✅' : '가방에'}</button></div></div>`;
  }
  return h;
}
function craftBookHtml() {
  let h = '<p class="hint">재료는 좀비를 잡으면 가끔 떨어져요. 한 판에 최대 ' + MAT_PER_MATCH + '개! 아래 좀비는 그 재료를 더 잘 줘요.</p>';
  for (const m of MATS) {
    const from = Object.keys(MAT_BIAS).filter(k => MAT_BIAS[k] === m.id && ZOMBIES[k]).map(k => ZOMBIES[k].n);
    const uses = RECIPES.filter(r => r.need[m.id]).map(r => r.em).join('');
    h += `<div class="row"><div class="em">${m.em}</div><div class="tx"><b>${m.n} <small>×${matCount(m.id)}</small></b><small>${from.length ? '잘 주는 좀비: ' + from.join(', ') : '모든 좀비'}<br>쓰는 곳: ${uses}</small></div></div>`;
  }
  return h;
}
function lobbyCraft() {
  const bag = [0, 1, 2].map(i => { const r = RCMAP[S.pouch[i]]; return `<span>${r ? r.em + ' ' + r.n + ' ×' + itemCount(r.id) : '빈 칸'}</span>`; }).join('');
  return `<h3>🎒 가방 (판에 들고 가는 3칸)</h3><div class="loadout">${bag}</div>${matBar()}` +
    subTabs([['make', '🍳 만들기'], ['book', '📒 재료 수첩']], craftTab, 'crtab') +
    (craftTab === 'book' ? craftBookHtml() : craftMakeHtml());
}
function vilQuestHtml() {
  let h = '';
  for (const v of VILLAGERS) {
    const step = vilStep(v.id), q = questOf(v.id);
    const hearts = '❤️'.repeat(step) + '🤍'.repeat(Math.max(0, v.quests.length - step));
    let body = `<b>${v.n} <small>${hearts}</small></b><small>${v.d}<br>도움: ${v.perk}${step ? ' ×' + step : ''}</small>`;
    let btn = '';
    if (q) {
      const p = questProgress(v.id);
      body += `<small style="display:block;color:#fde68a">“${q.n}” · ${QUEST_NAMES[q.k]} ${questActive(v.id) ? p : 0}/${q.v}<br>보상 🔩${q.scrap} 💎${q.gem} ${rewardText(q.mat)}</small>`;
      if (questActive(v.id)) body += `<div class="bar"><b style="width:${p / q.v * 100}%"></b></div>`;
      btn = !questActive(v.id) ? `<button class="eq" data-qget="${v.id}">의뢰 받기</button>` : `<button data-qdone="${v.id}" class="${questReady(v.id) ? '' : 'dis'}">${questReady(v.id) ? '🎁 완료' : '진행 중'}</button>`;
    } else body += '<small style="display:block;color:#86efac">모든 의뢰 완료! 가장 친한 친구예요</small>';
    h += `<div class="row"><div class="em">${v.em}</div><div class="tx">${body}</div>${btn}</div>`;
  }
  return h;
}
function vilOrderHtml() {
  ensureOrders();
  let h = '<p class="hint">날마다 세 집에서 주문이 와요. 모두 배달하면 덤 💎 8!</p>';
  for (const o of todayOrders()) {
    const done = !!S.vil.done[o.id], v = VILMAP[o.who];
    h += `<div class="row"><div class="em">${o.em}</div><div class="tx"><b>${o.n}</b><small>${v.em} ${v.n}<br>${done ? '배달 완료' : needText(o.need)}<br>보상 🔩${o.scrap} 💎${o.gem}</small></div><button data-deliver="${o.id}" class="${!done && canPay(o.need) ? '' : 'dis'}">${done ? '✅' : '배달'}</button></div>`;
  }
  return h;
}
function lobbyVillage() {
  const hearts = VILLAGERS.reduce((a, v) => a + vilStep(v.id), 0);
  return `<div class="stats"><span>🏘️ 친밀도 ${hearts}/${VILLAGERS.length * 5}</span><span>🔩 ${fmtInt(S.scrap)}</span><span>📦 누적 배달 ${xStat('delivers')}</span></div>` +
    subTabs([['quest', '📜 의뢰'], ['order', '📦 오늘의 배달']], vilTab, 'viltab') +
    (vilTab === 'order' ? vilOrderHtml() + matBar() : vilQuestHtml());
}
function bindVillage(root) {
  const on = (attr, fn) => root.querySelectorAll('[data-' + attr + ']').forEach(b => {
    b.onclick = () => { fn(b.getAttribute('data-' + attr)); renderLobby(); };
  });
  on('trsel', id => { trapSel = id; });
  on('trbuy', unlockTrap);
  on('treq', equipTrap);
  on('trup', upgradeTrap);
  on('craft', craftItem);
  on('pouch', togglePouch);
  on('crtab', k => { craftTab = k; });
  on('viltab', k => { vilTab = k; });
  on('qget', acceptQuest);
  on('qdone', claimQuest);
  on('deliver', deliverOrder);
}

/* ---------- 판 속 함정 · 가방 버튼 ---------- */
function setupKitHud() {
  const make = (box, ids, attr, run) => {
    $(box).innerHTML = ids.map((id, i) => `<button data-${attr}="${i}"><span></span><small></small></button>`).join('');
    $(box).querySelectorAll('button').forEach((b, i) => {
      b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); try { audio(); } catch (x) { /* 무시 */ } run(i); });
    });
  };
  make('trapBtns', S.trap.load, 'trap', placeTrap);
  make('itemBtns', S.pouch, 'item', useItem);
  $('kitBox').style.display = 'flex';
  $('kitBox').classList.toggle('mini', !!S.set.kitMini);
  updateKitHud();
}
function updateKitHud() {
  if (!MT.v) return;
  const setBtn = (b, em, txt, ok) => {
    const key = em + txt + (ok ? 1 : 0);
    if (b.dataset.k === key) return;
    b.dataset.k = key;
    b.firstElementChild.textContent = em;
    b.lastElementChild.textContent = txt;
    b.classList.toggle('ok', ok);
  };
  const trapEls = $('trapBtns').children, itemEls = $('itemBtns').children;
  for (let i = 0; i < trapEls.length; i++) {
    const d = TRMAP[S.trap.load[i]];
    if (!d) continue;
    const n = PLACED.filter(t => t.def === d).length;
    setBtn(trapEls[i], d.em, trapPrice(d) + (n ? ' ·' + n : ''), n < d.max && MT.coins >= trapPrice(d));
  }
  for (let i = 0; i < itemEls.length; i++) {
    const r = RCMAP[S.pouch[i]];
    if (!r) continue;
    const cd = MT.v.itemCd;
    const have = MT.practice ? '∞' : '×' + itemCount(r.id);
    setBtn(itemEls[i], r.em, cd > 0 ? Math.ceil(cd) + '초' : have, cd <= 0 && (MT.practice || itemCount(r.id) > 0));
  }
}

/* ---------- 매치 연결 ---------- */
function vStart() {
  MT.v = { matGot: 0, mats: {}, itemCd: 0, trapCd: 0, speedT: 0, placed: 0, trapKills: 0, hudT: 0 };
  setupKitHud();
}
function vClear() {
  leavePeddler();
  while (PLACED.length) removeTrap(PLACED.length - 1);
  ICE.forEach(o => scene.remove(o.mesh));
  ICE.length = 0;
  $('kitBox').style.display = 'none';
}
function vUpdate(dt) {
  if (!MT.v) return;
  const v = MT.v;
  v.itemCd = Math.max(0, v.itemCd - dt);
  v.trapCd = Math.max(0, v.trapCd - dt);
  if (v.speedT > 0) {
    v.speedT -= dt;
    if (P.moving && Math.random() < dt * 12) particle(P.x, .4, P.z, 0xfde047, .18, .4, 0, 1, 0, 0);
  }
  updateTraps(dt);
  updateIce(dt);
  updatePeddler();
  v.hudT -= dt;
  if (v.hudT <= 0) { v.hudT = .2; updateKitHud(); }
}
const vSpeedMul = () => (MT.on && MT.v && MT.v.speedT > 0 ? 1.35 : 1);
function vKill(z, o) {
  if (!MT.v) return;
  if (o.trap) {
    MT.v.trapKills++;
    trapAddPoint(o.trap);
    xAdd('trapk');
  }
  oddKill(z);
  dropMats(z);
}
function vResultHtml() {
  if (!MT.v) return '';
  const got = rewardText(MT.v.mats);
  return `<div class="stats"><span>🎒 재료 ${got || '없음'}</span><span>🪤 함정 ${MT.v.placed}개 · 처치 ${MT.v.trapKills}</span></div>`;
}
// 옛 저장이나 망가진 값은 기본값으로 되돌려요
function fixVillageSave(s) {
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const counts = (src, map, max) => {
    const out = {};
    for (const k in obj(src)) if (map[k] && Number.isFinite(src[k]) && src[k] > 0) out[k] = Math.min(max, Math.floor(src[k]));
    return out;
  };
  const list = (src, ok) => (Array.isArray(src) ? src.filter((id, i) => src.indexOf(id) === i && ok(id)).slice(0, 3) : []);
  s.mat = counts(s.mat, MATMAP, MAT_MAX);
  s.item = counts(s.item, RCMAP, ITEM_MAX);
  s.pouch = list(s.pouch, id => !!RCMAP[id]);
  const t = obj(s.trap);
  const own = counts(t.own, TRMAP, 1);
  const fresh = !Array.isArray(t.load);
  s.trap = {
    own, lv: counts(t.lv, TRMAP, TRAP_MAX_LV), k: counts(t.k, TRMAP, 1e7),
    load: fresh ? ['pin'] : list(t.load, id => !!TRMAP[id] && (id === 'pin' || !!own[id]))
  };
  const v = obj(s.vil);
  const base = {};
  for (const k in obj(v.base)) if (VILMAP[k] && Number.isFinite(v.base[k])) base[k] = Math.max(0, Math.floor(v.base[k]));
  s.vil = { step: counts(v.step, VILMAP, 5), base, day: typeof v.day === 'string' ? v.day : '', done: Object.assign({}, obj(v.done)) };
}
TIPS.push(
  '💡 🪤 함정 버튼을 누르면 보는 방향 발 앞에 설치돼요 · 짝을 맞추면 연계 효과!',
  '💡 🍳 제작대에서 만든 물건은 가방 3칸에 담아 판에서 써요',
  '💡 👜 보따리 좀비가 훔친 동전은 쓰러뜨리면 덤까지 돌아와요'
);
tap('trapKitToggle', () => { S.set.kitMini = S.set.kitMini ? 0 : 1; $('kitBox').classList.toggle('mini', !!S.set.kitMini); });
addEventListener('keydown', e => {
  if (e.repeat || !MT.on || anyPanel()) return;
  const t = ['KeyY', 'KeyO', 'KeyP'].indexOf(e.code);
  if (t >= 0) placeTrap(t);
  const i = ['Digit4', 'Digit5', 'Digit6'].indexOf(e.code);
  if (i >= 0) useItem(i);
});

/* =====================================================================
   57. ⚗️ 원소 각인 · 원소 반응
   - 매치 상점에서 든 무기에 원소를 새기면, 맞은 좀비에게 그 원소가 남아요
   - 다른 원소가 또 겹치면 둘 다 사라지면서 반응이 터져요 (6가지)
   ===================================================================== */
const ELMAP = {};
ELEMENTS.forEach(e => { ELMAP[e.id] = e; });
const RXMAP = {};
REACTIONS.forEach(r => { RXMAP[r.id] = r; });
const rxOf = (a, b) => REACTIONS.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a));
const labLv = el => clamp(S.lab[el] | 0, 0, 5);
const labCost = lv => Math.floor(40 * Math.pow(lv + 1, 1.5));
const ELEM_START_LV = 3;
const EL_GEO = new THREE.OctahedronGeometry(.5, 0);
function setElement(w, el) {
  if (w.elem === el) w.elv = Math.min(3, w.elv + 1);
  else { w.elem = el; w.elv = 1; }
  guideTick('elem', 1);
  setGunModel();
  updateWeaponHud();
}
function buyElement(el) {
  const w = curW(), e = ELMAP[el];
  if (!w || !e || (w.elem === el && w.elv >= 3)) return;
  const price = ELEM_PRICE[w.elem === el ? w.elv : 0];
  if (!pay(price)) return;
  setElement(w, el);
  jingle();
  banner(e.em + ' ' + WMAP[w.id].n + ' · ' + e.n + ' 각인 ' + w.elv, e.col, 1500, e.lv[w.elv - 1]);
  renderShop();
}
function elemShopHtml() {
  const w = curW();
  if (!w) return '';
  const d = WMAP[w.id];
  let h = `<p class="hint">지금 든 <b>${d.em} ${esc(d.n)}</b> 에 원소를 새겨요. 무기마다 하나씩! 서로 다른 원소 무기를 번갈아 맞히면 <b>원소 반응</b>이 터져요.</p>`;
  for (const e of ELEMENTS) {
    const same = w.elem === e.id;
    const lv = same ? w.elv : 0;
    const pips = [1, 2, 3].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('');
    const btn = lv >= 3 ? '<button class="dis">MAX</button>' : `<button data-elem="${e.id}" class="${MT.coins < ELEM_PRICE[lv] ? 'dis' : ''}">🪙 ${fmtInt(ELEM_PRICE[lv])}</button>`;
    h += `<div class="row"><div class="em">${e.em}</div><div class="tx"><b style="color:${e.col}">${e.n}${same ? ' · 새겨짐' : ''}</b><small>${e.d} · 다음: ${e.lv[Math.min(2, lv)]}</small><div class="pips">${pips}</div></div>${btn}</div>`;
  }
  h += '<h3>💡 반응 조합</h3><div class="rxgrid">';
  for (const r of REACTIONS) h += `<div><b>${ELMAP[r.a].em}+${ELMAP[r.b].em} ${r.em} ${r.n}</b><small>${r.d}</small></div>`;
  return h + '</div>';
}
// 원소가 걸릴 확률: 연사가 빠른 총은 낮게, 산탄은 알갱이가 많으니 낮게
function elemChance(w) {
  const d = WMAP[w.id];
  let c = [.34, .46, .6][w.elv - 1];
  if (d.pellets > 1) c /= 3.5;
  else if (d.melee) c *= 1.6;
  else c *= clamp(d.rate / .2, .45, 1.6);
  return c;
}
function applyElement(z, w) {
  const el = w.elem, lv = w.elv;
  if (affinity(z, el) < 0) return;
  if (z.el && z.el.k !== el && z.reactT <= 0) { react(z, rxOf(z.el.k, el), w); return; }
  z.el = { k: el, t: 4 };
  const base = weaponDmg(w) * (1 + labLv(el) * .08);
  if (el === 'fire') {
    z.burnT = 2.5 + lv * .5;
    z.burnD = Math.max(z.burnD, base * (.1 + lv * .06));
  } else if (el === 'ice') {
    z.slowT = Math.max(z.slowT, 1.2 + lv * .6);
    if (lv >= 3 && !z.boss && Math.random() < .18) freezeZombie(z, 1.2);
  } else if (el === 'volt') {
    if (!z.boss) z.stun = Math.max(z.stun || 0, .15 + lv * .1);
    zap(z.x, z.h * 1.1, z.z, z.x + rnd(-1, 1), .3, z.z + rnd(-1, 1));
    if (lv >= 2) {
      const o = nearestOther(z, 5, [z]);
      if (o) { zap(z.x, 1.2, z.z, o.x, 1.2, o.z); hitZombie(o, base * .35, { splash: 1, react: 1 }); }
    }
  } else {
    z.venomT = 4;
    z.venomD = Math.max(z.venomD || 0, base * (.07 + lv * .04));
    z.venomLv = lv;
  }
}
function nearestOther(z, range, skip) {
  let best = null, bd = range;
  for (const o of ZS) {
    if (o.dead || o.spawnT > 0 || skip.includes(o)) continue;
    const d = d2(o.x, o.z, z.x, z.z);
    if (d < bd) { bd = d; best = o; }
  }
  return best;
}
function areaHit(x, z0, r, dmg, col, then) {
  boom(x, z0, r, col, true);
  for (const o of ZS.slice()) {
    if (o.dead || o.spawnT > 0 || d2(o.x, o.z, x, z0) > r + o.r) continue;
    hitZombie(o, dmg, { splash: 1, react: 1 });
    if (then && !o.dead) then(o);
  }
}
function react(z, rx, w) {
  z.el = null;
  z.reactT = 1.2;
  if (!rx) return;
  const dmg = weaponDmg(w) * rx.mult * (1 + (labLv(rx.a) + labLv(rx.b)) * .06);
  const x = z.x, zz = z.z;
  floatAt(rx.em + ' ' + rx.n + '!', x, z.h + 1.3, zz, rx.col, 18);
  sfx(rx.id === 'frostbite' ? 1400 : 180, .18, rx.id === 'surge' ? 'square' : 'triangle', .05);
  countReaction(rx);
  if (rx.id === 'steam') areaHit(x, zz, 3.5, dmg, 0xe2e8f0);
  else if (rx.id === 'toxfire') areaHit(x, zz, 2.8, dmg, 0xf97316);
  else if (rx.id === 'plasma') {
    boom(x, zz, 1.6, 0xf0abfc, true);
    hitZombie(z, dmg, { splash: 1, react: 1 });
  } else if (rx.id === 'shatter') areaHit(x, zz, 3.2, dmg, 0xa5f3fc, o => freezeZombie(o, 1.4));
  else if (rx.id === 'frostbite') {
    for (let k = 0; k < 8; k++) spark(x, z.h * .6, zz, 0xbfdbfe, 3);
    z.slowT = Math.max(z.slowT, 4);
    hitZombie(z, dmg + z.maxHp * (z.boss ? .02 : .12), { splash: 1, react: 1 });
  } else {
    const seen = [z];
    let cur = z;
    for (let k = 0; k < 5 && cur; k++) {
      if (!cur.dead) hitZombie(cur, dmg * Math.pow(.88, k), { splash: 1, react: 1 });
      const nx = nearestOther(cur, 7, seen);
      if (nx) { zap(cur.x, 1.3, cur.z, nx.x, 1.3, nx.z); seen.push(nx); }
      cur = nx;
    }
  }
}
function countReaction(rx) {
  bountyCount('react');
  if (MT.practice) return;
  S.react[rx.id] = (S.react[rx.id] | 0) + 1;
  MT.plus.reacts++;
  xAdd('react');
  if (S.react[rx.id] === 1) killFeed('⚗️ 새 원소 반응 발견: ' + rx.em + ' ' + rx.n + ' — 도감에서 보상!', '#f0abfc');
}
function claimReaction(id) {
  const r = RXMAP[id];
  if (!r) return;
  const tier = S.reactGot[id] | 0, goal = RX_GOALS[tier];
  if (!goal || (S.react[id] | 0) < goal.n) return;
  S.reactGot[id] = tier + 1;
  S.gems += goal.gem;
  saveNow();
  jingle();
  toast(r.em + ' ' + r.n + ' 연구 보상! 💎 +' + goal.gem);
  renderLobby();
}
function buyLab(el) {
  const lv = labLv(el), cost = labCost(lv);
  if (!ELMAP[el] || lv >= 5) return;
  if (S.gems < cost) { errSfx(); toast('💎 보석이 부족해요'); return; }
  S.gems -= cost;
  S.lab[el] = lv + 1;
  saveNow();
  jingle();
  renderLobby();
}
function setStartElem(el) {
  if (el && labLv(el) < ELEM_START_LV) return;
  S.startElem = S.startElem === el ? '' : el;
  saveNow();
  renderLobby();
}

/* =====================================================================
   58. ⭐ 정예 좀비 속성
   - 정예 좀비는 속성 하나를 갖고 나와요 (18웨이브부터 둘)
   - 속성마다 약한 원소가 있어요
   ===================================================================== */
const AFMAP = {};
AFFIXES.forEach(a => { AFMAP[a.id] = a; });
const BLASTS = [];
const DOME_MAT = new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: .25, depthWrite: false });
const SHADOW_GEO = new THREE.CircleGeometry(1, 16);
function addShadow(group, r, y) {
  const m = mesh(SHADOW_GEO, basic(0x000000, .28), r, r, 1, 0, y, 0, group);
  m.rotation.x = -Math.PI / 2;
  return m;
}
const hasAf = (z, id) => !!z.af && z.af.includes(id);
function afOff(z, id) {
  const weak = AFMAP[id].weak;
  if (weak === 'fire') return z.burnT > 0;
  if (weak === 'ice') return z.frozen > 0 || z.slowT > 0;
  if (weak === 'venom') return z.venomT > 0;
  return weak === 'volt' && z.stun > 0;
}
function decorElite(z) {
  z.reactT = 0;
  const s = z.mesh.userData.s || 1;
  z.shadow = addShadow(z.mesh, z.r * 1.1 / s, .04);
  if (!z.elite || MT.op || MT.practice || z.boss) return;
  const pool = AFFIXES.slice().sort(() => Math.random() - .5);
  z.af = pool.slice(0, MT.wave >= 18 ? 2 : 1).map(a => a.id);
  const first = AFMAP[z.af[0]];
  if (z.mesh.userData.aura) z.mesh.userData.aura.material = basic(new THREE.Color(first.col).getHex(), .8);
  const tag = label(z.af.map(id => AFMAP[id].em + AFMAP[id].n).join(' '), first.col, .62);
  tag.position.y = (z.h + .95) / s;
  tag.scale.multiplyScalar(1 / s);
  z.mesh.add(tag);
  if (hasAf(z, 'shield')) {
    z.shMax = z.sh = z.maxHp * .5;
    z.dome = mesh(SPH, DOME_MAT, z.r * 3.4 / s, z.h * 1.25 / s, z.r * 3.4 / s, 0, z.h * .55 / s, 0, z.mesh);
  }
  if (hasAf(z, 'chief')) { z.hp *= 1.8; z.maxHp *= 1.8; }
  z.afT = rnd(3, 6);
  if (!S.elite.seen) S.elite.seen = {};
  if (!S.elite.seen[first.id]) {
    S.elite.seen[first.id] = 1;
    banner('⭐ 정예: ' + first.em + ' ' + first.n, first.col, 2600, first.tip);
  }
}
// 보호막은 피해를 대신 받아요. 번개 총알에는 3배로 깎여요
function eliteGuard(z, d, o) {
  if (hasAf(z, 'thorns') && !o.burnTick && !o.splash && z.venomT <= 0 && !P.down && d2(z.x, z.z, P.x, P.z) < 4.5 && MT.time - (MT.plus.thornT || 0) > .7) {
    MT.plus.thornT = MT.time;
    hurtPlayer(4 + MT.wave * .3, 'thorn');
    floatAt('🌵 따끔!', P.x, 2.8, P.z, '#a3e635', 15);
  }
  if (!z.sh || z.sh <= 0) return d;
  const w = MT.weps.find(x => x.id === o.src);
  const mul = (w && w.elem === 'volt') || z.stun > 0 ? 3 : 1;
  z.shHitT = MT.time;
  const took = Math.min(z.sh, d * mul);
  z.sh -= took;
  if (z.sh <= 0) {
    z.dome.visible = false;
    floatAt('🛡️ 보호막 파괴!', z.x, z.h + 1.2, z.z, '#93c5fd', 16);
    sfx(900, .15, 'square', .04);
  }
  return Math.max(0, d - took / mul);
}
function eliteAct(z, dt) {
  const u = z.mesh.userData;
  if (z.sh !== undefined && z.sh < z.shMax && MT.time - (z.shHitT || 0) > 4) {
    z.sh = Math.min(z.shMax, z.sh + z.shMax * dt * .35);
    z.dome.visible = true;
  }
  if (hasAf(z, 'regen') && !afOff(z, 'regen') && z.hp < z.maxHp) z.hp = Math.min(z.maxHp, z.hp + z.maxHp * .025 * dt);
  const dist = d2(z.x, z.z, P.x, P.z);
  if (hasAf(z, 'vamp') && u.lunge > 0 && !z.fed && dist < z.r + 1.4 && !afOff(z, 'vamp')) {
    z.fed = 1;
    z.hp = Math.min(z.maxHp, z.hp + z.maxHp * .15);
    floatAt('🩸 회복', z.x, z.h + .8, z.z, '#fda4af', 15);
  } else if (!(u.lunge > 0)) z.fed = 0;
  if (hasAf(z, 'haste') && !afOff(z, 'haste')) {
    for (const o of ZS) if (o !== z && !o.dead && d2(o.x, o.z, z.x, z.z) < 7) o.buffT = Math.max(o.buffT, .2);
    if (Math.random() < dt * 8) particle(z.x + rnd(-1, 1), .4, z.z + rnd(-1, 1), 0xfde047, .15, .5, 0, 2, 0, 0);
  }
  if (hasAf(z, 'frost') && !afOff(z, 'frost')) {
    if (dist < 5 && !P.down) P.slow = Math.max(P.slow, .25);
    if (Math.random() < dt * 14) particle(z.x + rnd(-3, 3), rnd(.2, 1.6), z.z + rnd(-3, 3), 0xbae6fd, .14, .7, 0, -.4, 0, 0);
  }
  if (hasAf(z, 'blink')) updateBlink(z, dt, dist);
}
function updateBlink(z, dt, dist) {
  z.afT -= dt;
  if (z.blinkTo) {
    z.blinkTo.t -= dt;
    if (z.blinkTo.t > 0) return;
    scene.remove(z.blinkTo.mesh);
    if (!afOff(z, 'blink')) {
      puff(z.x, 1, z.z, '#c084fc', 1.4, .5);
      z.x = z.blinkTo.x;
      z.z = z.blinkTo.z;
      puff(z.x, 1, z.z, '#c084fc', 1.4, .5);
      slide(900, 200, .2, 'sine', .04);
    }
    z.blinkTo = null;
  } else if (z.afT <= 0 && dist > 6 && dist < 26) {
    z.afT = 6;
    const a = rnd(0, 6.28);
    const o = { x: clamp(P.x + Math.cos(a) * 4, -ARENA + 2, ARENA - 2), z: clamp(P.z + Math.sin(a) * 4, -ARENA + 2, ARENA - 2) };
    pushOut(o, 1);
    const ring = mesh(RING, basic(0xc084fc, .8), 1.2, 1.2, 1, o.x, .08, o.z);
    ring.rotation.x = -Math.PI / 2;
    z.blinkTo = { x: o.x, z: o.z, t: .8, mesh: ring };
  }
}
function eliteDie(z) {
  if (z.blinkTo) { scene.remove(z.blinkTo.mesh); z.blinkTo = null; }
  if (!z.af) return;
  if (z.dome) z.dome.visible = false;
  MT.plus.elites++;
  xAdd('elitek');
  for (const id of z.af) {
    S.elite[id] = (S.elite[id] | 0) + 1;
    const a = AFMAP[id];
    if (hasAf(z, 'split') && id === 'split' && !afOff(z, 'split')) {
      for (let i = 0; i < 3; i++) {
        const t = i * 2.1;
        const c = spawnZombie('runner', { at: { x: z.x + Math.cos(t) * 1.3, z: z.z + Math.sin(t) * 1.3 } });
        c.hp = c.maxHp = c.maxHp * .5;
        MT.alive++;   // 나뉜 좀비까지 잡아야 웨이브가 끝나요
      }
    }
    if (id === 'blast' && !afOff(z, 'blast')) {
      const ring = mesh(RING, basic(0xef4444, .8), 4, 4, 1, z.x, .1, z.z);
      ring.rotation.x = -Math.PI / 2;
      BLASTS.push({ x: z.x, z: z.z, t: 1.3, mesh: ring });
      floatAt('💣 피해요!', z.x, 2.5, z.z, '#fdba74', 18);
    }
    if (S.elite[id] === AFFIX_GOALS[0].n) killFeed('⭐ 정예 도감: ' + a.em + ' ' + a.n + ' — 로비에서 보상!', '#fde047');
  }
  if (hasAf(z, 'chief')) {
    giveCoins(120 + MT.wave * 10, z.x, z.z);
    dropPower(z.x + 1, z.z);
    dropPower(z.x - 1, z.z);
  }
}
function updateBlasts(dt) {
  for (let i = BLASTS.length - 1; i >= 0; i--) {
    const b = BLASTS[i];
    b.t -= dt;
    b.mesh.scale.setScalar(4 * (1 - .25 * Math.abs(Math.sin(b.t * 12))));
    if (b.t > 0) continue;
    scene.remove(b.mesh);
    BLASTS.splice(i, 1);
    boom(b.x, b.z, 4, 0xfb923c);
    shake(.3);
    if (!P.down && d2(P.x, P.z, b.x, b.z) < 4) hurtPlayer(18 + MT.wave, 'blast');
    for (const o of ZS.slice()) if (!o.dead && o.spawnT <= 0 && d2(o.x, o.z, b.x, b.z) < 4) hitZombie(o, 100 + MT.wave * 15, { splash: 1 });
  }
}
function claimAffix(id) {
  const a = AFMAP[id];
  if (!a) return;
  const tier = S.eliteGot[id] | 0, goal = AFFIX_GOALS[tier];
  if (!goal || (S.elite[id] | 0) < goal.n) return;
  S.eliteGot[id] = tier + 1;
  S.gems += goal.gem;
  saveNow();
  jingle();
  toast(a.em + ' 정예 ' + a.n + ' 보상! 💎 +' + goal.gem);
  renderLobby();
}

/* =====================================================================
   59. 📋 웨이브 현상금
   - 준비 시간에 셋 중 하나를 골라요. 다음 웨이브에 해내면 보상!
   ===================================================================== */
const normalRun = () => MT.on && !MT.op && !MT.practice;
function bountyOk(b) {
  const w = MT.wave + 1;
  if (b.need === 'elem') return MT.weps.some(x => x.elem);
  if (b.need === 'elite') return w >= 4 && w % 2 === 0;
  if (b.need === 'trap') return !!MT.v && MT.v.placed > 0;
  if (b.need === 'melee') return MT.weps.some(x => WMAP[x.id].melee);
  return true;
}
const bountyGoal = (b, w) => Math.min(b.max, Math.round(b.base + w * b.per));
const bountyText = o => o.b.d.replace('{n}', o.goal);
function offerBounties() {
  const w = MT.wave + 1;
  const pool = BOUNTIES.filter(bountyOk).sort(() => Math.random() - .5).slice(0, 3);
  const rewards = ['coins', 'armor', 'heal', 'gren', 'scrap'];
  MT.plus.offers = pool.map(b => {
    let r = b.r === 'elem' && !MT.weps.some(x => x.elem && x.elv < 3) ? 'coins' : b.r;
    if (Math.random() < .25) r = pick(rewards);
    return { b, goal: bountyGoal(b, w), r };
  });
  renderBounty();
}
function renderBounty() {
  const el = $('bountyBox');
  const list = MT.plus && MT.plus.offers;
  el.style.display = list ? 'block' : 'none';
  $('tip').style.visibility = list ? 'hidden' : '';
  if (!list) return;
  el.innerHTML = '<div class="bnT">📋 현상금 하나를 골라요</div><div class="bnRow">' + list.map((o, i) =>
    `<button data-bn="${i}"><b>${o.b.em} ${o.b.n}</b><small>${bountyText(o)}</small><i>${BOUNTY_REWARD[o.r][0]} ${BOUNTY_REWARD[o.r][1]}</i></button>`).join('') + '</div>';
  el.querySelectorAll('[data-bn]').forEach(b => { b.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); takeBounty(+b.dataset.bn); }; });
}
function takeBounty(i) {
  const o = MT.plus.offers && MT.plus.offers[i];
  if (!o) return;
  MT.plus.bounty = { b: o.b, goal: o.goal, r: o.r, n: 0, fail: false, live: false };
  MT.plus.offers = null;
  renderBounty();
  guideTick('bounty', 1);
  sfx(880, .1, 'triangle', .05);
  toast(o.b.em + ' 현상금 수락: ' + bountyText(o));
  updateBountyChip();
}
function bountyStart() {
  MT.plus.offers = null;
  renderBounty();
  const q = MT.plus.bounty;
  if (!q) return;
  q.live = true;
  q.t0 = MT.time;
  q.hurt0 = MT.dmgTaken;
  updateBountyChip();
}
function bountyCount(k) {
  const q = MT.plus && MT.plus.bounty;
  if (!q || !q.live || q.fail || q.b.k !== k || q.n >= q.goal) return;
  q.n++;
  if (q.n >= q.goal) { floatAt('📋 현상금 달성!', P.x, 3.2, P.z, '#86efac', 18); sfx(1040, .15, 'triangle', .05); }
  updateBountyChip();
}
const BOUNTY_TIMED = ['quick', 'nohit', 'lowhurt', 'nodash', 'nogren'];
function bountyWatch(dt) {
  const p = MT.plus, q = p.bounty;
  const dashed = P.dashCd > p.dashCd0, threw = (MT.grenCd || 0) > p.grenCd0;
  p.dashCd0 = P.dashCd;
  p.grenCd0 = MT.grenCd || 0;
  if (!q || !q.live || q.fail) return;
  const k = q.b.k;
  if (k === 'quick') {
    q.n = Math.floor(MT.time - q.t0);
    if (q.n > q.goal) q.fail = true;
  } else if (k === 'nohit' && MT.dmgTaken > q.hurt0) q.fail = true;
  else if (k === 'lowhurt') {
    q.n = Math.round(MT.dmgTaken - q.hurt0);
    if (q.n > q.goal) q.fail = true;
  } else if (k === 'nodash' && dashed) q.fail = true;
  else if (k === 'nogren' && threw) q.fail = true;
  else if (k === 'combo') q.n = Math.min(q.goal, Math.max(q.n, MT.combo));
  else if (k === 'move' && P.moving) q.n = Math.min(q.goal, q.n + dt * playerSpeed() / 1.6);
}
function updateBountyChip() {
  const el = $('bountyChip');
  const q = MT.plus && MT.plus.bounty;
  if (!q) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
  let st;
  if (q.fail) st = '✖ 실패';
  else if (q.b.k === 'quick') st = q.live ? '⏱️ ' + Math.max(0, q.goal - q.n) + '초' : q.goal + '초';
  else if (q.b.k === 'lowhurt') st = Math.max(0, q.goal - q.n) + ' 남음';
  else if (BOUNTY_TIMED.includes(q.b.k)) st = '지키는 중';
  else st = Math.floor(q.n) + '/' + q.goal;
  const t = q.b.em + ' ' + q.b.n + ' <b>' + st + '</b>';
  if (el.dataset.t !== t) { el.dataset.t = t; el.innerHTML = t; }
  el.style.display = 'block';
  el.style.borderColor = q.fail ? '#f87171' : q.n >= q.goal && !BOUNTY_TIMED.includes(q.b.k) ? '#4ade80' : '#fbbf24';
}
function bountyFinish() {
  const q = MT.plus.bounty;
  if (!q || !q.live) return;
  MT.plus.bounty = null;
  updateBountyChip();
  const ok = !q.fail && (BOUNTY_TIMED.includes(q.b.k) || q.n >= q.goal);
  if (!ok) { killFeed('📋 현상금 실패: ' + q.b.n, '#fca5a5'); return; }
  giveBounty(q.r);
  MT.plus.bountyWon++;
  S.ext.bounty = (S.ext.bounty | 0) + 1;
  xAdd('bounty');
  killFeed('📋 현상금 성공! ' + BOUNTY_REWARD[q.r][0] + ' ' + BOUNTY_REWARD[q.r][1], '#86efac');
  setTimeout(() => { if (MT.on) toast('📋 ' + q.b.em + ' ' + q.b.n + ' 성공! ' + BOUNTY_REWARD[q.r][1], 2600); }, 700);
}
function giveBounty(r) {
  const coin = 150 + MT.wave * 30;
  if (r === 'coins') addCoins(coin);
  else if (r === 'armor') MT.armor = Math.min(100, MT.armor + 50);
  else if (r === 'heal') { MT.hp = MT.maxHp; addCoins(Math.round(coin / 3)); }
  else if (r === 'gren') MT.grenades += 2;
  else if (r === 'scrap') { gainScrap(3 + Math.floor(MT.wave / 4), true); addCoins(Math.round(coin / 2)); }
  else {
    const w = MT.weps.find(x => x.elem && x.elv < 3);
    if (w) { w.elv++; updateWeaponHud(); } else addCoins(coin);
  }
}

/* =====================================================================
   60. 🚁 탈출 헬기
   - 5웨이브마다 착륙장이 생겨요. 타면 모아 둔 전리품 보석을 챙겨 돌아가요
   - 계속 싸우면 전리품 배수가 올라가지만, 쓰러지면 전리품을 잃어요
   ===================================================================== */
const EXTRACT_EVERY = 5;
const EXTRACT_HOLD = 3;
let LZ = null;
const extractRun = () => normalRun() && !isRush() && !MT.challenge;
const bagMul = () => Math.min(2, 1 + (MT.plus ? MT.plus.declined : 0) * .25);
function bagAdd(w) {
  if (!extractRun()) return;
  MT.plus.bag += (1 + w * .4) * DIFFS[S.diff].gem * curMap().mul * bagMul();
}
function buildHeli() {
  const g = new THREE.Group();
  mesh(BOX, mat('#f8fafc'), 2, 1.5, 3.6, 0, 0, 0, g);
  mesh(BOX, mat('#38bdf8'), 1.7, .8, 1.2, 0, .25, -1.5, g);
  mesh(BOX, mat('#dc2626'), 2.04, .35, 3.64, 0, -.25, 0, g);
  mesh(BOX, mat('#f8fafc'), .45, .45, 3, 0, .2, 3, g);
  mesh(BOX, mat('#dc2626'), .1, 1.3, .6, 0, .7, 4.4, g);
  for (const s of [-1, 1]) mesh(BOX, mat('#334155'), .16, .16, 3.6, s * .9, -1.1, 0, g);
  const rot = mesh(BOX, mat('#111827'), 7.5, .06, .34, 0, 1.05, 0, g);
  const rot2 = mesh(BOX, mat('#111827'), .34, .06, 7.5, 0, 1.05, 0, g);
  return { g, rot, rot2 };
}
function spawnLZ() {
  removeLZ();
  const s = freeSpot(10, 3.5, 22);
  const root = new THREE.Group();
  root.position.set(s.x, 0, s.z);
  const ring = mesh(RING, basic(0x38bdf8, .9), 3.4, 3.4, 1, 0, .09, 0, root);
  ring.rotation.x = -Math.PI / 2;
  const fill = mesh(SHADOW_GEO, basic(0x38bdf8, .22), 2.7, 2.7, 1, 0, .07, 0, root);
  fill.rotation.x = -Math.PI / 2;
  for (const [x, w, d] of [[-.8, .35, 2.4], [.8, .35, 2.4], [0, 1.6, .35]]) mesh(BOX, mat('#f8fafc'), w, .04, d, x, .1, 0, root);
  const beam = mesh(CYL, basic(0x7dd3fc, .14), 5, 14, 5, 0, 7, 0, root);
  const tag = label('🚁 탈출 지점', '#bae6fd', 1.1);
  tag.position.y = 3.6;
  root.add(tag);
  const heli = buildHeli();
  heli.g.position.set(0, 22, -4.5);
  root.add(heli.g);
  scene.add(root);
  LZ = { x: s.x, z: s.z, root, ring, beam, heli, t: 0, hold: 0 };
}
function removeLZ() {
  if (!LZ) return;
  scene.remove(LZ.root);
  disposeTree(LZ.root);
  LZ = null;
  $('extBox').style.display = 'none';
}
function updateLZ(dt) {
  if (!LZ) return;
  if (MT.state !== 'prep' || MT.ended) { removeLZ(); return; }
  LZ.t += dt;
  LZ.heli.rot.rotation.y += dt * 22;
  LZ.heli.rot2.rotation.y += dt * 22;
  LZ.heli.g.position.y = Math.max(6.5, 22 - LZ.t * 8);
  LZ.ring.rotation.z += dt;
  const inside = !P.down && d2(P.x, P.z, LZ.x, LZ.z) < 3.2;
  LZ.hold = inside ? LZ.hold + dt : Math.max(0, LZ.hold - dt * 2);
  LZ.beam.scale.x = LZ.beam.scale.z = 5 - LZ.hold / EXTRACT_HOLD * 3;
  const el = $('extBox');
  const txt = inside ? '🚁 탑승 중… 그대로 있어요' : `🚁 착륙장 ${Math.round(d2(P.x, P.z, LZ.x, LZ.z))}m · 타면 💎 ${Math.floor(MT.plus.bag)} 챙기기`;
  el.style.display = 'block';
  if (el.firstChild.textContent !== txt) el.firstChild.textContent = txt;
  el.lastChild.style.width = Math.min(100, LZ.hold / EXTRACT_HOLD * 100) + '%';
  if (LZ.hold >= EXTRACT_HOLD) extract();
}
function extract() {
  if (MT.ended || !extractRun()) return;
  MT.plus.extracted = true;
  removeLZ();
  bigJingle();
  endMatch(false);
}
function declineLZ() {
  if (!LZ) return;
  removeLZ();
  MT.plus.declined++;
  if (bagMul() > 1) toast('🎒 전리품 배수 ×' + bagMul().toFixed(2) + ' — 더 버티면 더 벌어요!');
}
// 결과 화면에 넣을 보석. 한 판에 한 번만 더해요
function takeBag() {
  const p = MT.plus;
  if (!p || !p.extracted || p.paid) return 0;
  p.paid = true;
  const gems = Math.floor(p.bag);
  S.ext.n = (S.ext.n | 0) + 1;
  S.ext.best = Math.max(S.ext.best | 0, gems);
  xAdd('extract');
  return gems;
}

/* =====================================================================
   61. 💫 보스 약점
   ===================================================================== */
const WEAK_CD = 9;
const WEAK_DUR = 4;
function updateWeak(dt) {
  const z = MT.bossZ;
  if (!z || z.dead || z.spawnT > 0) return;
  if (!z.core) {
    const s = z.mesh.userData.s || 1;
    z.core = mesh(EL_GEO, glowMat('#22d3ee', 1), 1 / s, 1 / s, 1 / s, 0, z.h * .62 / s, -(z.r + .25) / s, z.mesh);
    z.core.visible = false;
    z.wpCd = WEAK_CD;
    z.wpT = 0;
  }
  if (z.wpT > 0) {
    z.wpT -= dt;
    z.core.rotation.y += dt * 5;
    z.core.scale.setScalar((1 + Math.sin(z.t * 12) * .2) / (z.mesh.userData.s || 1));
    if (z.wpT <= 0) { z.core.visible = false; z.wpCd = WEAK_CD; }
    return;
  }
  z.wpCd -= dt;
  if (z.wpCd <= 0) {
    z.wpT = WEAK_DUR;
    z.wpDmg = 0;
    z.core.visible = true;
    floatAt('💫 약점이 드러났어요!', z.x, z.h + 2, z.z, '#67e8f9', 20);
    sfx(1200, .25, 'sine', .06);
  }
}
function weakHit(z, d, o) {
  if (!(z.wpT > 0) || o.burnTick) return d;
  const boosted = d * 2.2;
  z.wpDmg += boosted;
  if (z.wpDmg >= z.maxHp * .06) {
    z.wpT = 0;
    z.wpCd = WEAK_CD + 3;
    z.core.visible = false;
    z.stun = 3;
    banner('💫 약점 파괴!', '#67e8f9', 1600, '보스가 3초 동안 멈춰요');
    giveCoins(100 + MT.wave * 10, z.x, z.z);
    xAdd('weak');
    boom(z.x, z.z, 3, 0x22d3ee, true);
  }
  return boosted;
}

/* =====================================================================
   62. 🧭 첫걸음 안내 · 화면 밖 좀비 화살표
   ===================================================================== */
const guideOn = () => normalRun() && !S.guide.done;
function guideTick(id, n) {
  if (!guideOn()) return;
  const step = GUIDE_STEPS[S.guide.step];
  if (!step || step.id !== id) return;
  MT.plus.gn += n;
  if (MT.plus.gn >= step.goal) guideNext();
  else renderGuide();
}
function guideNext() {
  S.guide.step++;
  MT.plus.gn = 0;
  if (S.guide.step >= GUIDE_STEPS.length) {
    S.guide.done = 1;
    S.gems += GUIDE_GEM;
    banner('🧭 첫걸음 완료!', '#86efac', 2600, '💎 +' + GUIDE_GEM + ' · 이제 진짜 생존자예요');
    bigJingle();
  } else {
    sfx(990, .12, 'triangle', .05);
  }
  saveNow();
  renderGuide();
}
function guideSkip() {
  S.guide.done = 1;
  saveNow();
  renderGuide();
}
function renderGuide() {
  const el = $('guideBox');
  if (!guideOn()) { el.style.display = 'none'; return; }
  const i = S.guide.step, g = GUIDE_STEPS[i];
  const prog = g.goal > 1 ? ` (${Math.min(g.goal, Math.floor(MT.plus.gn))}/${g.goal})` : '';
  const t = `<b>🧭 ${i + 1}/${GUIDE_STEPS.length} ${g.n}${prog}</b><small>${isTouch ? g.d : g.pc}</small>`;
  el.style.display = 'flex';
  if (el.firstChild.dataset.t !== t) { el.firstChild.dataset.t = t; el.firstChild.innerHTML = t; }
}
// 남은 좀비가 적거나 정예 · 보스가 화면 밖에 있으면 가장자리에 화살표를 띄워요
const ARROWS = [];
for (let i = 0; i < 6; i++) {
  const el = document.createElement('div');
  el.className = 'zarrow';
  el.innerHTML = '<i>▲</i><span></span>';
  $('arrows').appendChild(el);
  ARROWS.push({ el, on: false, ic: '' });
}
const _pv = new THREE.Vector3();
function updateArrows() {
  let used = 0;
  if (MT.on && !MT.ended && !anyPanel()) {
    let alive = 0;
    for (const z of ZS) if (!z.dead && !z.minion) alive++;
    const few = MT.state === 'wave' && !MT.queue.length && alive <= 5;
    const targets = [];
    if (LZ) targets.push({ x: LZ.x, z: LZ.z, ic: '🚁' });
    for (const z of ZS) if (!z.dead && z.spawnT <= 0 && (few || z.boss || z.elite)) targets.push({ x: z.x, z: z.z, ic: z.boss ? '👑' : z.elite ? '⭐' : '🧟' });
    for (const t of targets) {
      if (used >= ARROWS.length) break;
      _pv.set(t.x, 1, t.z).applyMatrix4(camera.matrixWorldInverse);
      const behind = _pv.z > 0;
      _pv.applyMatrix4(camera.projectionMatrix);
      let nx = behind ? -_pv.x : _pv.x, ny = behind ? -_pv.y : _pv.y;
      if (!behind && Math.abs(nx) < .94 && Math.abs(ny) < .9) continue;
      const k = 1 / Math.max(Math.abs(nx) / .82, Math.abs(ny) / .62, .001);
      nx *= k;
      ny *= k;
      const a = ARROWS[used++];
      a.el.style.transform = `translate(${Math.round((nx + 1) / 2 * innerWidth)}px,${Math.round((1 - ny) / 2 * innerHeight)}px)`;
      a.el.firstChild.style.transform = `rotate(${Math.atan2(nx * innerWidth, ny * innerHeight)}rad)`;
      if (a.ic !== t.ic) { a.ic = t.ic; a.el.lastChild.textContent = t.ic; }
      if (!a.on) { a.on = true; a.el.style.display = 'block'; }
    }
  }
  for (let i = used; i < ARROWS.length; i++) if (ARROWS[i].on) { ARROWS[i].on = false; ARROWS[i].el.style.display = 'none'; }
}

/* =====================================================================
   63. 매치 흐름에 연결
   ===================================================================== */
function plusStart() {
  MT.plus = { gn: 0, offers: null, bounty: null, bountyWon: 0, bag: 0, declined: 0, extracted: false, paid: false, reacts: 0, elites: 0, dmgBy: {}, hurtBy: {}, thornT: 0, dashCd0: 0, grenCd0: 0, hudT: 0, bought: 0 };
  if (S.startElem && labLv(S.startElem) >= ELEM_START_LV && !MT.op) {
    const w = MT.weps.find(x => !WMAP[x.id].melee);
    if (w) { w.elem = S.startElem; w.elv = 1; updateWeaponHud(); }
  }
  if (!avatar.userData.shadow) avatar.userData.shadow = addShadow(avatar, .62, .03);
  renderGuide();
  renderBounty();
  updateBountyChip();
}
function plusClear() {
  removeLZ();
  $('tip').style.visibility = '';
  while (BLASTS.length) scene.remove(BLASTS.pop().mesh);
  for (const z of ZS) if (z.blinkTo) { scene.remove(z.blinkTo.mesh); z.blinkTo = null; }
  if (MT.plus) { MT.plus.offers = null; MT.plus.bounty = null; }
  $('bountyBox').style.display = 'none';
  $('bountyChip').style.display = 'none';
  $('guideBox').style.display = 'none';
  $('bagChip').style.display = 'none';
  updateArrows();
}
function plusWaveStart() {
  declineLZ();
  bountyStart();
}
function plusWaveClear(w) {
  bountyFinish();
  if (!normalRun()) return;
  guideTick('wave', 1);
  bagAdd(w);
  offerBounties();
  if (w % EXTRACT_EVERY === 0 && extractRun()) {
    spawnLZ();
    MT.prepT = Math.max(MT.prepT, 24);
    setTimeout(() => { if (LZ && MT.on) banner('🚁 탈출 헬기 도착!', '#7dd3fc', 2800, '착륙장에 서면 전리품을 챙겨 돌아가요 · 무시하면 계속!'); }, 2300);
  }
}
function plusUpdate(dt) {
  const p = MT.plus;
  if (!p) return;
  for (let i = ZS.length - 1; i >= 0; i--) {
    const z = ZS[i];
    if (!z || z.dead) { if (z && z.shadow) z.shadow.visible = false; continue; }
    if (z.shadow) z.shadow.position.y = (.04 - z.mesh.position.y) / (z.mesh.userData.s || 1);
    if (z.spawnT > 0) continue;
    if (z.reactT > 0) z.reactT -= dt;
    if (z.el) {
      z.el.t -= dt;
      if (z.el.t <= 0) z.el = null;
      else if (Math.random() < dt * 9) particle(z.x + rnd(-.4, .4), rnd(1, z.h + .4) + z.y, z.z + rnd(-.4, .4), new THREE.Color(ELMAP[z.el.k].col).getHex(), .2, .45, 0, 1.2, 0, 0);
    }
    if (z.venomT > 0) {
      z.venomT -= dt;
      z.venomAcc = (z.venomAcc || 0) + dt;
      if (z.venomAcc > .5) { z.venomAcc = 0; hitZombie(z, z.venomD, { burnTick: 1, noFlash: 1 }); if (z.dead) continue; }
    }
    if (z.af) eliteAct(z, dt);
  }
  updateBlasts(dt);
  updateWeak(dt);
  updateLZ(dt);
  bountyWatch(dt);
  if (guideOn() && P.moving) guideTick('move', dt * 6);
  p.hudT -= dt;
  if (p.hudT <= 0) {
    p.hudT = .2;
    updateBountyChip();
    renderGuide();
    const bag = $('bagChip');
    const show = extractRun() && p.bag >= 1;
    bag.style.display = show ? 'block' : 'none';
    if (show) bag.textContent = '🎒 전리품 💎' + Math.floor(p.bag) + (bagMul() > 1 ? ' ×' + bagMul().toFixed(2) : '');
  }
}
// 맞히기 전: 약점 · 맹독 · 보호막
function plusHit(z, d, o) {
  if (o.crit) bountyCount('crit');
  if (z.venomT > 0 && !o.burnTick) d *= 1 + (z.venomLv || 1) * .08;
  d = affinityHit(z, weakHit(z, d, o), o);
  if (z.af) d = eliteGuard(z, d, o);
  if (MT.plus) trackDmg(z, d, o);
  return d;
}
// 맞힌 뒤에도 살아 있으면 원소를 남겨요
function plusAfterHit(z, o) {
  if (!MT.plus || o.react || o.burnTick || !o.src) return;
  const w = MT.weps.find(x => x.id === o.src);
  if (w && w.elem && Math.random() < elemChance(w)) applyElement(z, w);
}
function plusKill(z, o) {
  if (!MT.plus) return;
  eliteDie(z);
  if (!z.minion) {
    const dist = d2(z.x, z.z, P.x, P.z);
    if (o.melee) bountyCount('melee');
    if (o.gren) bountyCount('gren');
    if (o.trap) bountyCount('trap');
    if (z.elite) bountyCount('elite');
    if (MT.weps.findIndex(w => w.id === o.src) > 0) bountyCount('second');
    if (dist < 4) bountyCount('close');
    else if (dist > 10) bountyCount('far');
  }
  guideTick('kill', 1);
}
function plusPaid() {
  if (MT.plus) guideTick('shop', 1);
}
function plusMinimap(tx, tz) {
  if (!LZ) return;
  mmc.strokeStyle = '#38bdf8';
  mmc.lineWidth = 3;
  mmc.beginPath();
  mmc.arc(tx(LZ.x), tz(LZ.z), 6, 0, 7);
  mmc.stroke();
}
function plusResultHtml() {
  const p = MT.plus;
  if (!p) return '';
  let h = `<div class="stats"><span>⚗️ 반응 ${p.reacts}</span><span>⭐ 정예 ${p.elites}</span><span>📋 현상금 ${p.bountyWon}</span></div>`;
  if (p.extracted) h += `<p style="text-align:center;color:#7dd3fc;font-weight:900">🚁 전리품 💎${Math.floor(p.bag)} 를 무사히 챙겼어요!</p>`;
  else if (p.bag >= 1) h += `<p style="text-align:center;color:#fca5a5">🎒 전리품 💎${Math.floor(p.bag)} 를 잃었어요 · 다음엔 헬기를 타 보세요</p>`;
  return h;
}

/* =====================================================================
   64. 로비 ⚗️ 연구실
   ===================================================================== */
let labTab = 'el';
function claimable() {
  const r = REACTIONS.some(x => { const g = RX_GOALS[S.reactGot[x.id] | 0]; return g && (S.react[x.id] | 0) >= g.n; });
  return r || AFFIXES.some(a => { const g = AFFIX_GOALS[S.eliteGot[a.id] | 0]; return g && (S.elite[a.id] | 0) >= g.n; });
}
function goalRow(em, name, desc, n, tier, goals, attr, id) {
  const g = goals[tier];
  const btn = !g ? '<button class="dis">완료</button>' : n >= g.n ? `<button ${attr}="${id}">💎 ${g.gem}</button>` : `<button class="dis">${n}/${g.n}</button>`;
  return `<div class="row"><div class="em">${n ? em : '❔'}</div><div class="tx"><b>${name}</b><small>${desc}</small></div>${btn}</div>`;
}
function lobbyLab() {
  const tabs = [['el', '⚗️ 원소 강화'], ['rx', '🌟 반응 도감'], ['af', '⭐ 정예 도감']];
  let h = '<div class="tabs">' + tabs.map(([k, n]) => `<button data-lab="${k}" class="${labTab === k ? 'on' : ''}">${n}</button>`).join('') + '</div>';
  if (labTab === 'el') {
    h += `<p class="hint">보석으로 원소를 연구하면 각인 피해가 세져요. 연구 ${ELEM_START_LV}단계부터는 그 원소를 <b>처음부터</b> 총에 새기고 시작할 수 있어요.</p>`;
    for (const e of ELEMENTS) {
      const lv = labLv(e.id), cost = labCost(lv);
      const pips = [1, 2, 3, 4, 5].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('');
      const up = lv >= 5 ? '<button class="dis">MAX</button>' : `<button data-labup="${e.id}" class="${S.gems < cost ? 'dis' : ''}">💎 ${cost}</button>`;
      const st = lv >= ELEM_START_LV ? `<button data-startel="${e.id}" class="${S.startElem === e.id ? 'eq' : 'rb'}">${S.startElem === e.id ? '✅ 시작 각인' : '시작 각인'}</button>` : '';
      h += `<div class="row"><div class="em">${e.em}</div><div class="tx"><b style="color:${e.col}">${e.n} 연구 ${lv}/5</b><small>${e.d} · 피해 +${lv * 8}%</small><div class="pips">${pips}</div></div><div class="opbtns">${up}${st}</div></div>`;
    }
  } else if (labTab === 'rx') {
    h += '<p class="hint">판에서 원소 반응을 터뜨리면 기록돼요. 1번 · 25번 · 150번마다 보상!</p>';
    for (const r of REACTIONS) h += goalRow(r.em, `${ELMAP[r.a].em}+${ELMAP[r.b].em} ${r.n}`, r.d, S.react[r.id] | 0, S.reactGot[r.id] | 0, RX_GOALS, 'data-rxget', r.id);
  } else {
    h += '<p class="hint">4웨이브부터 이름표를 단 정예 좀비가 나와요. 약점 원소를 알면 훨씬 쉬워요.</p>';
    for (const a of AFFIXES) h += goalRow(a.em, `${a.n} 정예`, a.d + '<br>' + a.tip, S.elite[a.id] | 0, S.eliteGot[a.id] | 0, AFFIX_GOALS, 'data-afget', a.id);
  }
  return h;
}
function bindLab(root) {
  const on = (sel, fn) => root.querySelectorAll(sel).forEach(b => { b.onclick = () => fn(b); });
  on('[data-lab]', b => { labTab = b.dataset.lab; renderLobby(); });
  on('[data-labup]', b => buyLab(b.dataset.labup));
  on('[data-startel]', b => setStartElem(b.dataset.startel));
  on('[data-rxget]', b => claimReaction(b.dataset.rxget));
  on('[data-afget]', b => claimAffix(b.dataset.afget));
}
// 옛 저장이나 망가진 값은 기본값으로 되돌려요
function fixPlusSave(s, old) {
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const num = (v, max) => (Number.isFinite(v) ? clamp(Math.floor(v), 0, max) : 0);
  const clean = (src, ids, max) => { const out = {}; for (const id of ids) if (num(obj(src)[id], max)) out[id] = num(obj(src)[id], max); return out; };
  const elIds = ELEMENTS.map(e => e.id), rxIds = REACTIONS.map(r => r.id), afIds = AFFIXES.map(a => a.id);
  s.lab = clean(s.lab, elIds, 5);
  s.react = clean(s.react, rxIds, 1e9);
  s.reactGot = clean(s.reactGot, rxIds, RX_GOALS.length);
  const seen = clean(obj(s.elite).seen, afIds, 1);
  s.elite = clean(s.elite, afIds, 1e9);
  s.elite.seen = seen;
  s.eliteGot = clean(s.eliteGot, afIds, AFFIX_GOALS.length);
  s.startElem = elIds.includes(s.startElem) && (s.lab[s.startElem] | 0) >= ELEM_START_LV ? s.startElem : '';
  s.ext = clean(s.ext, ['n', 'best', 'bounty'], 1e9);
  // 이미 많이 해 본 사람에게는 첫걸음 안내를 띄우지 않아요
  const vet = !!old && ((s.bestWave | 0) >= 3 || (s.kills | 0) >= 100);
  const g = s.guide && typeof s.guide === 'object' ? s.guide : { step: 0, done: vet ? 1 : 0 };
  s.guide = { step: num(g.step, GUIDE_STEPS.length - 1), done: g.done ? 1 : 0 };
}
TIPS.push(
  '💡 ⚗️ 서로 다른 원소 무기를 번갈아 맞히면 원소 반응이 터져요',
  '💡 📋 준비 시간에 현상금을 고르면 보너스를 받아요',
  '💡 🚁 5웨이브마다 탈출 헬기가 와요. 타면 전리품 보석을 챙겨요',
  '💡 💫 보스 가슴에 푸른 약점이 빛날 때 몰아서 쏘면 기절해요'
);

/* =====================================================================
   65. 🧪 좀비마다 다른 원소 상성
   - 약점 원소 무기는 더 아프고, 저항 원소는 달라붙지 않아요
   ===================================================================== */
const affinity = (z, el) => {
  const a = ZELEM[z.boss ? '' : z.type];
  if (!a || !el) return 0;
  return a.weak === el ? 1 : a.res === el ? -1 : 0;
};
function affinityHit(z, d, o) {
  if (o.burnTick || o.react || !o.src) return d;
  const w = MT.weps.find(x => x.id === o.src);
  if (!w || !w.elem) return d;
  const k = affinity(z, w.elem);
  if (!k) return d;
  if (MT.time - (z.affT || 0) > 2.5) {
    z.affT = MT.time;
    floatAt(k > 0 ? '⬆ 약점!' : '⬇ 저항', z.x, z.h + .9, z.z, k > 0 ? '#fde047' : '#94a3b8', k > 0 ? 17 : 13);
  }
  return d * (k > 0 ? 1.3 : .85);
}
function affinityText(id) {
  const a = ZELEM[id];
  if (!a) return '';
  return (a.weak ? ' · 약점 ' + ELMAP[a.weak].em : '') + (a.res ? ' · 저항 ' + ELMAP[a.res].em : '');
}

/* =====================================================================
   66. 📝 생존 리포트 — 등급 · 무기별 활약 · 다음 판 조언
   ===================================================================== */
const HURT_NAME = { thorn: ['🌵', '가시 정예'], blast: ['💣', '폭발'], lava: ['🌋', '용암'], burn: ['🔥', '불'], poison: ['🤢', '독'] };
function hurtKey(src, from) {
  if (from && from.def) return from.boss ? 'boss' : from.type;
  return src || 'etc';
}
function hurtLabel(key) {
  if (key === 'boss') return ['👑', '보스'];
  if (HURT_NAME[key]) return HURT_NAME[key];
  const z = ZOMBIES[key];
  return z ? [z.em || '🧟', z.n] : ['❓', '여러 가지'];
}
function plusHurt(d, src, from) {
  if (!MT.plus) return;
  const k = hurtKey(src, from);
  MT.plus.hurtBy[k] = (MT.plus.hurtBy[k] || 0) + d;
}
function trackDmg(z, d, o) {
  const id = o.src && WMAP[o.src] ? o.src : o.react ? 'react' : o.trap ? 'trap' : o.gren ? 'gren' : 'etc';
  MT.plus.dmgBy[id] = (MT.plus.dmgBy[id] || 0) + clamp(d, 0, Math.max(0, z.hp));
}
const DMG_NAME = { react: ['⚗️', '원소 반응'], trap: ['🪤', '함정'], gren: ['💣', '투척 장비'], etc: ['✨', '동료 · 스킬 · 기타'] };
const GRADES = [['S', '#fde047', 90], ['A', '#86efac', 70], ['B', '#7dd3fc', 45], ['C', '#c4b5fd', 25], ['D', '#cbd5e1', 0]];
// 버틴 웨이브 · 현상금 · 맞은 정도 · 반응으로 점수를 매겨요
function gradeScore(survived) {
  const p = MT.plus;
  const hurtPer = MT.dmgTaken / Math.max(1, survived);
  return Math.min(60, survived * 4) + Math.min(15, p.bountyWon * 3) + (survived ? clamp(20 - hurtPer / 5, 0, 20) : 0) + Math.min(5, p.reacts / 4) + (p.extracted ? 10 : 0);
}
function adviceFor() {
  const p = MT.plus;
  const top = Object.entries(p.hurtBy).sort((a, b) => b[1] - a[1])[0];
  if (p.extracted) return '전리품을 챙겨 돌아왔어요! 다음엔 한 번 더 버티면 배수가 커져요.';
  if (top && HURT_TIPS[top[0]]) return HURT_TIPS[top[0]];
  if (!MT.weps.some(w => w.elem) && MT.coinsEarned > 900) return '동전이 남으면 ⚗️ 각인을 해 보세요. 원소 반응이 아주 세요.';
  if (!Object.keys(MT.perks).length && MT.wave >= 3) return '상점의 🥤 퍼크는 한 번 사면 판이 끝날 때까지 가요.';
  return '좀비에게 둘러싸이기 전에 크게 원을 그리며 움직여 보세요.';
}
function reportHtml(survived) {
  const p = MT.plus;
  if (!p || MT.op) return '';
  const score = gradeScore(survived);
  const [g, col] = GRADES.find(x => score >= x[2]);
  const list = Object.entries(p.dmgBy).filter(e => e[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const max = list.length ? list[0][1] : 1;
  const bars = list.map(([id, v]) => {
    const [em, n] = DMG_NAME[id] || [WMAP[id].em, WMAP[id].n];
    return `<div class="repbar"><span>${em} ${esc(n)}</span><i><b style="width:${Math.round(v / max * 100)}%"></b></i><small>${fmtInt(v)}</small></div>`;
  }).join('');
  const top = Object.entries(p.hurtBy).sort((a, b) => b[1] - a[1])[0];
  const worst = top ? `<small>가장 아팠던 것: ${hurtLabel(top[0]).join(' ')} (${fmtInt(top[1])})</small>` : '<small>한 번도 안 맞았어요!</small>';
  return `<div class="report"><div class="grade" style="color:${col};border-color:${col}">${g}</div><div class="repbody"><b>📝 생존 리포트</b>${bars}${worst}<p>💡 ${adviceFor()}</p></div></div>`;
}

/* =====================================================================
   34. 시작
   ===================================================================== */
function boot() {
  if (ready) return;
  ready = true;
  soundOn = !!S.set.sound;
  if (S.set.camP) cam.tPitch = cam.pitch = clamp(S.set.camP, CAM_MIN_P, CAM_MAX_P);
  if (S.set.camD) cam.tDist = cam.dist = clamp(S.set.camD, CAM_MIN_D, CAM_MAX_D);
  applyQuality();
  ensureMissions();
  dailyLogin();
  checkAch();
  setupLobbyScene();
  renderLobby();
  $('lobby').style.display = 'flex';
  $('hudWrap').style.display = 'none';
  document.body.classList.toggle('touch', isTouch);
  saveNow();
  submitRank();
}
window.__za = {
  S: () => S, MT: () => MT, P, ZS, MERCS, TURRETS, step: dt => update(dt), startMatch, endMatch, startWave, spawnZombie,
  giveWeapon, buyItem, buyPerk, useAbility, throwGrenade, renderLobby, openShop, renderShop, leaveToLobby, keys, mouse, closeAll, usePower,
  setTab: t => { lobbyTab = t; renderLobby(); }, evt: () => EVT, pushHistory, seeEvent, setEvt: id => { eventEnd(); EVT = EVENTS.find(e => e.id === id) || null; if (EVT) ev2Start(EVT); }, ev2: EV2, dailyMut, trialClaim, trialReady, trialSummary, milestoneChest, comboMul, curMapRef: () => curMap(), setArm: id => { armSel = id; }, rbApply, openWheel: () => openWheel(), cam,
  w: { startOp, opFinish, callSupport, buyTalent, resetTalents, upgradeSupport, equipSupport, totalStars, talFree, fireShell, SHELLS, SWARM, SUPZONES, WARDENS, wardGuard, addEnergy, opDamage, supOpen, stages: OP_STAGES, setOp: (t, id) => { opTab = t; if (id) opSel = id; }, curMap },
  x: { merge, saveNow, offerCards, openCards, takeCard, rerollCards, cardSum, buyPart, equipPart, partStat, buyGadget, cycleGadget, buyFacility, sendExpedition, claimExpedition, startObjective, updateObjective, obj: () => OBJ, BARRELS, PADS: GADGET_PADS, DECOYS, useDevice, hitZombie, hurtPlayer, killZombie, gainScrap, magOf, resOf, maxHpCalc, weaponDmg, fireRate, reloadTime, waveClear, checkMedals, hurtBarrel, setWork: (a, b) => { workTab = a; if (b) workWep = b; }, setBase: a => { baseTab = a; }, setSave: v => { S = v; } },
  v: { spawnPeddler, openPeddler, buyOffer, craftItem, togglePouch, useItem, placeTrap, unlockTrap, upgradeTrap, equipTrap, acceptQuest, claimQuest, deliverOrder, PLACED, ICE }
};
if (inFrame) {
  parent.postMessage({ type: 'sablox-ready' }, '*');
  setTimeout(() => { if (!ready) { S = merge(null); boot(); } }, 4000);
} else {
  try { S = merge(JSON.parse(localStorage.getItem('zombie_save') || 'null')); } catch (e) { /* 새 저장 */ }
  boot();
}
requestAnimationFrame(loop);

{const _ib=waveClear;waveClear=function(){const r=_ib.apply(this,arguments);try{window.SBXIB&&SBXIB.fire('e')}catch(e){}return r}}
/* ===== 📺 광고 보상 (FloxLand 소개 영상) ===== */
if (window.SBXAD) { const adR = () => 30 + S.lvl * 3; SBXAD.mount({ game: 'zombie', ib:{gain:m=>{const r=Math.round(adR()*m);S.gems+=r;saveNow();return '💎 +'+r},lose:m=>{const r=Math.min(S.gems,Math.round(adR()*m));S.gems-=r;saveNow();return r?'💎 -'+r:''}}, text: () => '💎 보석 ' + adR() + '개', give: () => { const r = adR(); S.gems += r; saveNow(); toast('💎 +' + r); return '💎 보석 ' + r + '개!'; } }); }

})();
