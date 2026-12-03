/* =====================================================================
   99 Nights in the Forest — SABLOX 리메이크
   - 99번의 밤을 버티는 숲 생존 게임
   - 모닥불 · 제작대 · 사슴 괴물 · 늑대/곰/컬트 · 아이 구출 · 클래스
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

// 시드 난수 (같은 시드 → 같은 숲)
function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const D = window.F99;
const { IT, AXES, WEAPONS, LIGHTS, SACKS, MOB, KIDS, FIRE_GROW, FIRE_FOG, FIRE_MAX, BENCH_UP, RECIPES, CHESTS, CLASSES, RBSHOP } = D;

const DAY_LEN = 150;
const NIGHT_LEN = 110;
const GOAL = 99;
const inFrame = window.parent !== window;

/* ---------------- 소리 ---------------- */
let ac = null;
function sfx(f, d, type, vol) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.value = f;
    g.gain.value = vol || .07;
    o.connect(g); g.connect(ac.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + (d || .1));
    o.stop(ac.currentTime + (d || .1) + .02);
  } catch (e) { /* 소리 없음 */ }
}
function noise(d, vol) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const len = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, len, ac.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < len; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = b; g.gain.value = vol || .08;
    s.connect(g); g.connect(ac.destination); s.start();
  } catch (e) { /* 소리 없음 */ }
}

/* ---------------- 알림 ---------------- */
let toastT = 0;
function toast(t, ms) {
  const el = $('toast');
  el.textContent = t;
  el.style.opacity = 1;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.style.opacity = 0; }, ms || 2000);
}
let bannerT = 0;
function banner(t, col, ms) {
  const el = $('banner');
  el.textContent = t;
  el.style.color = col || '#fff';
  el.style.opacity = 1;
  clearTimeout(bannerT);
  bannerT = setTimeout(() => { el.style.opacity = 0; }, ms || 2600);
}
function hurtFx(k) {
  const el = $('hit');
  el.style.boxShadow = `inset 0 0 ${80 + k * 60}px rgba(255,0,0,${clamp(.25 + k * .4, 0, .8)})`;
  setTimeout(() => { el.style.boxShadow = 'inset 0 0 120px rgba(255,0,0,0)'; }, 180);
}

/* ---------------- 저장 (계정 · 영구) ---------------- */
function defMeta() {
  return {
    v: 1, dia: 0, cls: { camper: 1 }, sel: 'camper',
    best: 0, kids: 0, runs: 0, wins: 0, kills: 0,
    totems: 0, perk: {}, run: null
  };
}
let S = defMeta();
let user = null, RB = 0, RBADMIN = false;
function mergeMeta(d) {
  const s = defMeta();
  if (d && typeof d === 'object' && d.v) {
    for (const k in s) if (d[k] !== undefined) s[k] = d[k];
    if (!s.cls || typeof s.cls !== 'object') s.cls = { camper: 1 };
    s.cls.camper = 1;
    if (!s.perk || typeof s.perk !== 'object') s.perk = {};
  }
  return s;
}
let lastSave = 0;
function saveNow() {
  lastSave = performance.now();
  if (R && R.alive) S.run = snapshot();
  try { localStorage.setItem('f99_save', JSON.stringify(S)); } catch (e) { /* 용량 */ }
  if (inFrame) {
    try { parent.postMessage({ type: 'sablox-save', game: 'forest99', data: S }, '*'); } catch (e) { /* 무시 */ }
  }
}
function award(n) {
  if (!inFrame) return;
  try { parent.postMessage({ type: 'sablox-award', game: 'forest99', amount: n }, '*'); } catch (e) { /* 무시 */ }
}
function submitRank() {
  if (!inFrame) return;
  try { parent.postMessage({ type: 'sablox-rank-submit', game: 'forest99', name: user && user.name, stats: rankStats() }, '*'); } catch (e) { /* 무시 */ }
}
const rankStats = () => ({ best: S.best, kids: S.kids, dia: S.dia });
function addDia(n) {
  const v = n * (S.perk.pdia2 ? 2 : 1);
  S.dia += v;
  return v;
}

/* ---------------- 3D 장면 ---------------- */
const cv = $('cv');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fb2c9);
scene.fog = new THREE.Fog(0x8fb2c9, 30, 150);
const camera = new THREE.PerspectiveCamera(62, 1, .1, 600);
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const hemi = new THREE.HemisphereLight(0xdbeafe, 0x3f5a2a, .9);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff3d6, .9);
sun.position.set(40, 80, 20);
scene.add(sun, sun.target);
const fireLight = new THREE.PointLight(0xff8a3d, 2, 30, 1.6);
fireLight.position.set(0, 2.2, 0);
scene.add(fireLight);
const flash = new THREE.SpotLight(0xfff6d5, 0, 20, .35, .45, 1.2);
scene.add(flash, flash.target);

// 재사용 도형
const BOX = new THREE.BoxGeometry(1, 1, 1);
const SPH = new THREE.SphereGeometry(.5, 10, 8);
const CYL = new THREE.CylinderGeometry(.5, .5, 1, 10);
const CON = new THREE.ConeGeometry(.5, 1, 8);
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

/* ---------------- 땅 · 하늘 ---------------- */
const GROUND_R = 340;
const ground = (() => {
  const g = new THREE.PlaneGeometry(GROUND_R * 2, GROUND_R * 2, 90, 90);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position, cols = new Float32Array(pos.count * 3);
  const c = new THREE.Color(), cA = new THREE.Color('#4d7a35'), cB = new THREE.Color('#2f4a22'), cC = new THREE.Color('#1c2618');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z);
    const n = (Math.sin(x * .07) + Math.cos(z * .06) + Math.sin((x + z) * .03)) * .15;
    if (r < 140) c.copy(cA).lerp(cB, clamp(r / 140 + n, 0, 1));
    else c.copy(cB).lerp(cC, clamp((r - 140) / 140 + n, 0, 1));
    if (r < 14) c.lerp(new THREE.Color('#6b5b3a'), clamp(1 - r / 14, 0, 1) * .8);
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
  scene.add(m);
  return m;
})();
const stars = (() => {
  const g = new THREE.BufferGeometry(), a = new Float32Array(500 * 3);
  for (let i = 0; i < 500; i++) {
    const t = Math.random() * Math.PI * 2, p = Math.acos(Math.random() * .9 + .1), r = 400;
    a[i * 3] = Math.sin(p) * Math.cos(t) * r;
    a[i * 3 + 1] = Math.cos(p) * r;
    a[i * 3 + 2] = Math.sin(p) * Math.sin(t) * r;
  }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const s = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, transparent: true, opacity: 0, fog: false }));
  scene.add(s);
  return s;
})();
const moon = mesh(SPH, basic(0xe5e9ff, { fog: false }), 14, 14, 14, -120, 160, -200);
const bloodMoonMat = basic(0xff2a2a, { fog: false });
const moonMat = moon.material;

// 짙은 안개 벽 (모닥불 레벨이 오르면 넓어져요)
const fogWall = new THREE.Mesh(
  new THREE.CylinderGeometry(1, 1, 46, 72, 1, true),
  new THREE.MeshBasicMaterial({ color: 0x140a0c, transparent: true, opacity: .82, side: THREE.DoubleSide, depthWrite: false })
);
fogWall.position.y = 20;
scene.add(fogWall);
let fogR = 92, fogRShow = 92;

/* ---------------- 캠프 (모닥불 · 제작대) ---------------- */
const CAMP = new THREE.Group();
scene.add(CAMP);
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2;
  mesh(SPH, mat('#6b7280'), .7, .45, .6, Math.cos(a) * 1.6, .2, Math.sin(a) * 1.6, CAMP);
}
for (let i = 0; i < 4; i++) {
  const l = mesh(CYL, mat('#5b3a1e'), .3, 2.2, .3, 0, .35, 0, CAMP);
  l.rotation.z = Math.PI / 2;
  l.rotation.y = i * Math.PI / 4;
}
const flames = [];
[['#ff4d00', 1.3, 2.2], ['#ff9a1a', .95, 1.7], ['#ffe066', .55, 1.2]].forEach(([c, r, h], i) => {
  const f = mesh(CON, basic(c, { transparent: true, opacity: .9 }), r, h, r, 0, .5 + h / 2, 0, CAMP);
  f.userData = { r, h, i };
  flames.push(f);
});
// 로그 벤치
for (let i = 0; i < 3; i++) {
  const a = i / 3 * Math.PI * 2 + .5;
  const b = mesh(CYL, mat('#7c4a24'), .45, 2.6, .45, Math.cos(a) * 4.2, .3, Math.sin(a) * 4.2, CAMP);
  b.rotation.z = Math.PI / 2;
  b.rotation.y = -a;
}
// 제작대
const BENCH = { x: 6.5, z: -3.5 };
const benchG = new THREE.Group();
benchG.position.set(BENCH.x, 0, BENCH.z);
scene.add(benchG);
mesh(BOX, mat('#8b5a2b'), 2.6, .25, 1.4, 0, 1, 0, benchG);
for (const [x, z] of [[-1.1, -.55], [1.1, -.55], [-1.1, .55], [1.1, .55]]) mesh(BOX, mat('#5b3a1e'), .18, 1, .18, x, .5, z, benchG);
mesh(BOX, mat('#9ca3af'), .5, .35, .4, -.7, 1.3, 0, benchG);
mesh(CYL, mat('#6b7280'), .5, .1, .5, .6, 1.2, .1, benchG);
const benchLvMesh = [];
for (let i = 0; i < 4; i++) {
  const m = mesh(BOX, mat(['#60a5fa', '#a78bfa', '#f59e0b', '#ef4444'][i]), .22, .22, .22, -1 + i * .55, 1.25, -.5, benchG);
  m.visible = false;
  benchLvMesh.push(m);
}
// 이름표
function label(text, col, w) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(0,0,0,.55)';
  x.fillRect(0, 0, 512, 96);
  x.fillStyle = col || '#fff';
  x.font = 'bold 52px sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 256, 50);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  sp.scale.set(w || 3.2, (w || 3.2) * 96 / 512, 1);
  return sp;
}
const benchLbl = label('🔨 제작대', '#fde68a', 2.6);
benchLbl.position.set(0, 2.4, 0);
benchG.add(benchLbl);

/* ---------------- 플레이어 아바타 ---------------- */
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
    torso: part('#b91c1c', .78, .8, .42, 0, 1.2, 0),
    armL: part('#f1c27d', .24, .75, .26, -.52, 1.58, 0),
    armR: part('#f1c27d', .24, .75, .26, .52, 1.58, 0),
    head: part('#f1c27d', .5, .5, .5, 0, 1.86, 0)
  };
  const face = new THREE.Mesh(BOX, mat('#111'));
  face.scale.set(.3, .08, .02);
  face.position.set(0, 1.8, -.26);
  g.add(face);
  for (const k of ['legL', 'legR', 'armL', 'armR']) p[k].geometry = LIMB;
  // 손에 든 도구
  const tool = new THREE.Group();
  tool.position.set(.52, 1.0, -.1);
  g.add(tool);
  p.tool = tool;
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
function applyAvatar(a) {
  if (!window.SABLOX_AV || !a) return;
  try { sbxRig = sbxRig || rigOf(); SABLOX_AV.apply(THREE, sbxRig, a); } catch (e) { /* 기본 모습 */ }
}
// 손 도구 모양
function setToolMesh() {
  const t = avatar.userData.tool;
  while (t.children.length) t.remove(t.children[0]);
  if (!R) return;
  if (R.hand === 'axe') {
    const a = AXES[R.axe];
    if (a.saw) {
      mesh(BOX, mat('#ef4444'), .2, .25, .5, 0, 0, -.1, t);
      mesh(BOX, mat('#d1d5db'), .06, .14, .9, 0, 0, -.7, t);
    } else {
      mesh(BOX, mat('#6b4423'), .08, .08, 1.0, 0, 0, -.45, t);
      mesh(BOX, mat(a.col), .06, .32, .28, 0, .1, -.9, t);
    }
  } else if (R.wep) {
    const w = R.wep;
    if (w === 'spear') { mesh(BOX, mat('#7c4a24'), .07, .07, 2, 0, 0, -.8, t); mesh(CON, mat('#d1d5db'), .14, .35, .14, 0, 0, -1.9, t).rotation.x = -Math.PI / 2; }
    else if (w === 'katana') { mesh(BOX, mat('#111'), .08, .08, .3, 0, 0, -.1, t); mesh(BOX, mat('#e5e7eb'), .04, .1, 1.1, 0, 0, -.8, t); }
    else if (w === 'revolver') { mesh(BOX, mat('#374151'), .12, .22, .16, 0, -.1, 0, t); mesh(BOX, mat('#1f2937'), .1, .1, .5, 0, 0, -.3, t); }
    else if (w === 'rifle') { mesh(BOX, mat('#6b4423'), .12, .16, .6, 0, 0, .1, t); mesh(BOX, mat('#1f2937'), .08, .08, 1.1, 0, .03, -.6, t); }
    else if (w === 'flame') { mesh(CYL, mat('#dc2626'), .25, .6, .25, 0, 0, 0, t); mesh(BOX, mat('#374151'), .08, .08, .8, 0, 0, -.5, t); }
  }
}

/* ---------------- 숲 생성 ---------------- */
let W = null; // 월드 데이터 (런타임 + 메쉬)
const TREE_MAX = 1300;
const trunkIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(.35, .5, 1, 7), new THREE.MeshLambertMaterial({ color: 0xffffff }), TREE_MAX);
const leafIM = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), TREE_MAX);
const leaf2IM = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), TREE_MAX);
scene.add(trunkIM, leafIM, leaf2IM);
// 인스턴스 색을 처음부터 만들어 둬야 셰이더가 색을 써요
{ const c0 = new THREE.Color(1, 1, 1); for (let i = 0; i < TREE_MAX; i++) { trunkIM.setColorAt(i, c0); leafIM.setColorAt(i, c0); leaf2IM.setColorAt(i, c0); } trunkIM.count = leafIM.count = leaf2IM.count = 0; }
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3(), tmpC = new THREE.Color();
const GRID = 8;
const gkey = (x, z) => (Math.floor(x / GRID) + 200) * 1000 + (Math.floor(z / GRID) + 200);
function setTree(i) {
  const t = W.trees[i];
  const show = t.alive ? 1 : 0;
  const tilt = t.alive ? 0 : 0;
  tmpQ.setFromAxisAngle(new THREE.Vector3(0, 0, 1), tilt);
  tmpP.set(t.x, t.h / 2, t.z); tmpS.set(t.s * show, t.h * show, t.s * show);
  tmpM.compose(tmpP, tmpQ, tmpS); trunkIM.setMatrixAt(i, tmpM);
  tmpQ.set(0, 0, 0, 1);
  tmpP.set(t.x, t.h + t.ch * .38, t.z); tmpS.set(t.cr * show, t.ch * show, t.cr * show);
  tmpM.compose(tmpP, tmpQ, tmpS); leafIM.setMatrixAt(i, tmpM);
  tmpP.set(t.x, t.h + t.ch * .85, t.z); tmpS.set(t.cr * .7 * show, t.ch * .75 * show, t.cr * .7 * show);
  tmpM.compose(tmpP, tmpQ, tmpS); leaf2IM.setMatrixAt(i, tmpM);
}
function treesDirty() {
  trunkIM.instanceMatrix.needsUpdate = true;
  leafIM.instanceMatrix.needsUpdate = true;
  leaf2IM.instanceMatrix.needsUpdate = true;
}

// 아이템 모양
const itemGeo = {
  log: new THREE.CylinderGeometry(.28, .28, 1.4, 8).rotateZ(Math.PI / 2),
  rock: new THREE.DodecahedronGeometry(.4, 0),
  can: new THREE.BoxGeometry(.5, .7, .35),
  box: new THREE.BoxGeometry(.6, .45, .5),
  small: new THREE.BoxGeometry(.3, .2, .3),
  flat: new THREE.BoxGeometry(.8, .08, .6),
  tire: new THREE.TorusGeometry(.35, .14, 6, 12).rotateX(Math.PI / 2),
  food: new THREE.SphereGeometry(.24, 8, 6),
  gem: new THREE.OctahedronGeometry(.3, 0),
  tool: new THREE.BoxGeometry(.25, .25, 1.0)
};
const glowRing = new THREE.RingGeometry(.55, .7, 20).rotateX(-Math.PI / 2);
function makeItemMesh(k) {
  const g = new THREE.Group();
  if (k.startsWith('tool:')) {
    const m = new THREE.Mesh(itemGeo.tool, mat('#facc15', { emissive: 0x6b4f00 }));
    m.position.y = .35;
    m.rotation.y = .6;
    g.add(m);
    const r = new THREE.Mesh(glowRing, basic(0xfde047, { transparent: true, opacity: .8 }));
    r.position.y = .05;
    g.add(r);
  } else if (k === 'dia') {
    const m = new THREE.Mesh(itemGeo.gem, basic(0x67e8f9));
    m.position.y = .5;
    g.add(m);
  } else {
    const d = IT[k];
    const m = new THREE.Mesh(itemGeo[d.shape] || itemGeo.box, mat(d.col));
    m.position.y = d.shape === 'flat' ? .05 : d.shape === 'log' ? .28 : .25;
    m.rotation.y = Math.random() * 6;
    g.add(m);
  }
  scene.add(g);
  return g;
}
function addItem(k, x, z, id, dyn) {
  const it = { id: id || ('d' + Math.random().toString(36).slice(2, 9)), k, x, z, dyn: !!dyn, m: null, bob: Math.random() * 6 };
  it.m = makeItemMesh(k);
  it.m.position.set(x, 0, z);
  W.items.push(it);
  return it;
}
function removeItem(it) {
  scene.remove(it.m);
  const i = W.items.indexOf(it);
  if (i >= 0) W.items.splice(i, 1);
}

// 상자 메쉬
function makeChest(tier) {
  const c = CHESTS[tier], g = new THREE.Group();
  mesh(BOX, mat(c.col), 1.3, .75, .85, 0, .38, 0, g);
  const lid = new THREE.Group();
  lid.position.set(0, .75, -.42);
  g.add(lid);
  mesh(BOX, mat(c.col), 1.32, .3, .87, 0, .15, .42, lid);
  mesh(BOX, mat(c.band), 1.36, .1, .1, 0, .18, .85, lid);
  mesh(BOX, mat(c.band), .14, .8, .9, -.5, .38, 0, g);
  mesh(BOX, mat(c.band), .14, .8, .9, .5, .38, 0, g);
  mesh(BOX, mat('#facc15'), .18, .18, .06, 0, .62, .44, g);
  g.userData.lid = lid;
  scene.add(g);
  return g;
}

// 바위 · 덤불 · 폐허
function makeRock() {
  const g = new THREE.Group();
  const m = mesh(new THREE.DodecahedronGeometry(1, 0), mat('#4b5563'), 1.3, .9, 1.1, 0, .5, 0, g);
  m.rotation.y = Math.random() * 6;
  for (let i = 0; i < 4; i++) mesh(BOX, mat('#111827'), .25, .25, .25, rnd(-.6, .6), rnd(.5, 1), rnd(-.5, .5), g);
  scene.add(g);
  return g;
}
function makeBush(kind) {
  const g = new THREE.Group();
  if (kind === 'carrot') {
    for (let i = 0; i < 3; i++) mesh(CON, mat('#22c55e'), .15, .5, .15, (i - 1) * .2, .25, 0, g);
  } else {
    mesh(SPH, mat('#2f6b2a'), 1.6, 1.1, 1.6, 0, .55, 0, g);
    const berries = [];
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * 6.28;
      berries.push(mesh(SPH, mat('#6366f1'), .18, .18, .18, Math.cos(a) * .7, .6 + Math.sin(i * 3) * .25, Math.sin(a) * .7, g));
    }
    g.userData.berries = berries;
  }
  scene.add(g);
  return g;
}
function makeRuin(rng) {
  const g = new THREE.Group();
  const type = Math.floor(rng() * 3);
  if (type === 0) {
    // 부서진 오두막
    mesh(BOX, mat('#5b3a1e'), 5, 2.4, .3, 0, 1.2, -2.5, g);
    mesh(BOX, mat('#5b3a1e'), .3, 2, 5, -2.5, 1, 0, g);
    mesh(BOX, mat('#4a2f17'), .3, 1.2, 3, 2.5, .6, -1, g);
    const r = mesh(BOX, mat('#3f2a14'), 5.4, .2, 3, 0, 2.3, -1.4, g);
    r.rotation.x = .3;
  } else if (type === 1) {
    // 버려진 차
    mesh(BOX, mat('#7f1d1d'), 2, 1, 4, 0, .7, 0, g);
    mesh(BOX, mat('#991b1b'), 1.8, .8, 2, 0, 1.5, -.3, g);
    mesh(BOX, mat('#93c5fd', { transparent: true, opacity: .5 }), 1.7, .6, .05, 0, 1.5, .72, g);
    for (const [x, z] of [[-1, 1.3], [1, 1.3], [-1, -1.3], [1, -1.3]]) mesh(CYL, mat('#111'), .7, .3, .7, x, .35, z, g).rotation.z = Math.PI / 2;
    g.rotation.z = .08;
  } else {
    // 무너진 텐트
    const t = mesh(CON, mat('#4d7c0f'), 3.4, 2.2, 3.4, 0, 1.1, 0, g);
    t.rotation.z = .35;
    mesh(BOX, mat('#6b4423'), 2, .15, .15, 1.6, .2, 1, g);
  }
  g.rotation.y = rng() * 6.28;
  scene.add(g);
  return g;
}

// 아이 · 철창
function makeKid(k) {
  const d = KIDS[k], g = new THREE.Group();
  const p = {};
  p.legL = mesh(LIMB, mat(d.col), .22, .5, .24, -.13, .5, 0, g);
  p.legR = mesh(LIMB, mat(d.col), .22, .5, .24, .13, .5, 0, g);
  p.body = mesh(BOX, mat(d.col), .55, .55, .32, 0, .78, 0, g);
  p.head = mesh(BOX, mat('#f1c27d'), .42, .42, .42, 0, 1.28, 0, g);
  mesh(BOX, mat(d.col), .5, .26, .5, 0, 1.5, .02, g); // 모자(후드)
  if (k === 0) for (let i = 0; i < 4; i++) mesh(CON, mat(d.col2), .12, .2, .12, 0, 1.68 - i * .2, .2 + i * .06, g);
  if (k === 1) for (let i = 0; i < 4; i++) mesh(BOX, mat(d.col2), .08, .3, .08, -.15 + i * .1, 1.75, -.05, g);
  if (k === 2) mesh(CON, mat(d.col2), .3, .3, .3, 0, 1.75, 0, g);
  if (k === 3) { mesh(SPH, mat(d.col2), .24, .24, .1, -.24, 1.6, 0, g); mesh(SPH, mat(d.col2), .24, .24, .1, .24, 1.6, 0, g); }
  mesh(BOX, mat('#111'), .06, .06, .02, -.09, 1.3, -.22, g);
  mesh(BOX, mat('#111'), .06, .06, .02, .09, 1.3, -.22, g);
  g.userData = p;
  const lbl = label(d.em + ' ' + d.n, '#fde68a', 2.4);
  lbl.position.y = 2.3;
  g.add(lbl);
  scene.add(g);
  return g;
}
function makeCage() {
  const g = new THREE.Group();
  mesh(BOX, mat('#374151'), 2.6, .15, 2.6, 0, .07, 0, g);
  mesh(BOX, mat('#374151'), 2.6, .15, 2.6, 0, 2.4, 0, g);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.28;
    mesh(CYL, mat('#6b7280'), .08, 2.4, .08, Math.cos(a) * 1.25, 1.2, Math.sin(a) * 1.25, g);
  }
  scene.add(g);
  return g;
}

/* ---------------- 월드 만들기 / 지우기 ---------------- */
function disposeWorld() {
  if (!W) return;
  W.items.forEach(it => scene.remove(it.m));
  W.chests.forEach(c => scene.remove(c.m));
  W.rocks.forEach(r => scene.remove(r.m));
  W.bushes.forEach(b => scene.remove(b.m));
  W.ruins.forEach(m => scene.remove(m));
  W.kids.forEach(k => { scene.remove(k.m); if (k.cage) scene.remove(k.cage); if (k.deco) scene.remove(k.deco); });
  W.placed.forEach(p => scene.remove(p.m));
  W.mobs.forEach(m => scene.remove(m.m));
  W.fx.forEach(f => scene.remove(f.m));
  W.shots.forEach(s => scene.remove(s.m));
  W = null;
}
function buildWorld(seed) {
  disposeWorld();
  const rng = mulberry(seed);
  const rr = (a, b) => a + rng() * (b - a);
  W = { trees: [], grid: new Map(), rocks: [], bushes: [], items: [], chests: [], ruins: [], ruinPos: [], kids: [], placed: [], mobs: [], fx: [], shots: [], deer: null, owl: null };

  // 아이 야영지 위치
  const a0 = rng() * Math.PI * 2;
  const kidPos = KIDS.map((d, i) => {
    const a = a0 + i * 1.65 + rr(-.2, .2);
    return { x: Math.cos(a) * d.dist, z: Math.sin(a) * d.dist };
  });
  // 폐허
  for (let i = 0; i < 16; i++) {
    const a = rng() * 6.28, r = rr(28, 265);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (kidPos.some(p => dist2(p.x, p.z, x, z) < 18)) { i--; continue; }
    const m = makeRuin(rng);
    m.position.set(x, 0, z);
    W.ruins.push(m);
    W.ruinPos.push({ x, z });
  }
  // 나무
  let tries = 0;
  while (W.trees.length < 1150 && tries++ < 6000) {
    const a = rng() * 6.28, r = Math.sqrt(rng()) * 292;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (r < 15) continue;
    if (kidPos.some(p => dist2(p.x, p.z, x, z) < 12)) continue;
    if (W.ruinPos.some(p => dist2(p.x, p.z, x, z) < 6)) continue;
    const dead = r > 205 && rng() < .45;
    const s = rr(.75, 1.35);
    const t = {
      id: W.trees.length, x, z, s,
      h: rr(2.4, 4.2) * (dead ? 1.3 : 1),
      cr: dead ? .01 : rr(2, 3.3), ch: dead ? .01 : rr(5, 8.5),
      hp: 3 + s * 3, max: 3 + s * 3, alive: true, dead
    };
    W.trees.push(t);
    const k = gkey(x, z);
    if (!W.grid.has(k)) W.grid.set(k, []);
    W.grid.get(k).push(t.id);
  }
  W.trees.forEach((t, i) => {
    const r = Math.hypot(t.x, t.z);
    tmpC.set(t.dead ? '#3f3a35' : '#5b3a1e');
    trunkIM.setColorAt(i, tmpC);
    tmpC.set(r < 120 ? '#2f6b2a' : r < 200 ? '#22502a' : '#1a3a24').offsetHSL(rng() * .04 - .02, 0, rng() * .06 - .03);
    leafIM.setColorAt(i, tmpC);
    tmpC.offsetHSL(0, 0, .04);
    leaf2IM.setColorAt(i, tmpC);
  });
  trunkIM.count = leafIM.count = leaf2IM.count = W.trees.length;
  [trunkIM, leafIM, leaf2IM].forEach(m => { if (m.instanceColor) m.instanceColor.needsUpdate = true; });

  // 석탄 바위
  for (let i = 0; i < 42; i++) {
    const a = rng() * 6.28, r = rr(95, 285);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const m = makeRock();
    m.position.set(x, 0, z);
    W.rocks.push({ id: 'r' + i, x, z, hp: 5, m });
  }
  // 덤불 (베리) · 당근밭
  for (let i = 0; i < 70; i++) {
    const a = rng() * 6.28, r = rr(18, 260);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const m = makeBush('berry');
    m.position.set(x, 0, z);
    W.bushes.push({ id: 'b' + i, kind: 'berry', x, z, m });
  }
  for (let i = 0; i < 12; i++) {
    const a = -1.1 + i * .18, r = 11.5 + (i % 2) * 1.2;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const m = makeBush('carrot');
    m.position.set(x, 0, z);
    W.bushes.push({ id: 'k' + i, kind: 'carrot', x, z, m });
  }
  // 바닥 아이템 (고정)
  const statics = [];
  W.ruinPos.forEach(p => {
    const n = 4 + Math.floor(rng() * 4);
    for (let j = 0; j < n; j++) {
      const pool = ['bolt', 'bolt', 'sheet', 'sheet', 'chair', 'radio', 'tire', 'fan', 'battery', 'carrot', 'apple'];
      if (Math.hypot(p.x, p.z) > 150) pool.push('microwave', 'fuel', 'coal', 'radio');
      statics.push([pool[Math.floor(rng() * pool.length)], p.x + rr(-5, 5), p.z + rr(-5, 5)]);
    }
  });
  const scatter = [['bolt', 20], ['sheet', 14], ['chair', 9], ['tire', 6], ['radio', 6], ['fan', 4], ['apple', 10], ['carrot', 6], ['battery', 5], ['microwave', 2]];
  const sTot = scatter.reduce((a, b) => a + b[1], 0);
  for (let i = 0; i < 95; i++) {
    let x = rng() * sTot, k = 'bolt';
    for (const [kk, w] of scatter) { x -= w; if (x <= 0) { k = kk; break; } }
    const a = rng() * 6.28, r = rr(16, 280);
    statics.push([k, Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let i = 0; i < 22; i++) { const a = rng() * 6.28, r = rr(80, 285); statics.push(['coal', Math.cos(a) * r, Math.sin(a) * r]); }
  for (let i = 0; i < 16; i++) { const a = rng() * 6.28, r = rr(110, 285); statics.push(['fuel', Math.cos(a) * r, Math.sin(a) * r]); }
  // 캠프 근처 시작 통나무
  for (let i = 0; i < 6; i++) statics.push(['log', rr(-8, 8), rr(8, 12)]);
  statics.forEach(([k, x, z], i) => {
    const id = 's' + i;
    if (R.picked[id]) return;
    addItem(k, x, z, id, false);
  });
  (R.drops || []).forEach(d => addItem(d.k, d.x, d.z, null, true));

  // 상자
  const chestDefs = [];
  for (let i = 0; i < 24; i++) { const a = rng() * 6.28, r = rr(22, 108); chestDefs.push(['wood', Math.cos(a) * r, Math.sin(a) * r]); }
  for (let i = 0; i < 16; i++) { const a = rng() * 6.28, r = rr(112, 184); chestDefs.push(['iron', Math.cos(a) * r, Math.sin(a) * r]); }
  for (let i = 0; i < 11; i++) { const a = rng() * 6.28, r = rr(188, 278); chestDefs.push(['gold', Math.cos(a) * r, Math.sin(a) * r]); }
  kidPos.forEach((p, i) => chestDefs.push([i < 2 ? 'iron' : 'gold', p.x + 4, p.z + 3]));
  chestDefs.forEach(([tier, x, z], i) => {
    const m = makeChest(tier);
    m.position.set(x, 0, z);
    m.rotation.y = Math.atan2(-x, -z);
    const c = { id: 'c' + i, tier, x, z, m, open: !!R.opened['c' + i] };
    if (c.open) m.userData.lid.rotation.x = -1.3;
    W.chests.push(c);
  });

  // 아이 야영지
  kidPos.forEach((p, i) => {
    const k = { i, x: p.x, z: p.z, hx: p.x, hz: p.z, m: makeKid(i), cage: null, deco: new THREE.Group(), guarded: false, follow: false };
    scene.add(k.deco);
    k.deco.position.set(p.x, 0, p.z);
    // 야영지 장식
    if (i === 3) {
      for (let j = 0; j < 5; j++) {
        const a = j / 5 * 6.28;
        mesh(BOX, mat('#7f1d1d'), .12, 4, .12, Math.cos(a) * 6, 2, Math.sin(a) * 6, k.deco);
        mesh(BOX, mat('#b91c1c'), .9, 1.4, .05, Math.cos(a) * 6 + .5, 3.2, Math.sin(a) * 6, k.deco);
      }
      mesh(CON, basic(0xff3d00), 1, 1.6, 1, 0, .8, -4, k.deco);
    } else {
      // 굴 입구
      const cave = mesh(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3f3f46'), 6, 4.5, 5, 0, 0, -6, k.deco);
      cave.rotation.y = 0;
      mesh(BOX, basic(0x050505), 2.6, 2.2, .2, 0, 1.1, -1.2, k.deco);
      for (let j = 0; j < 6; j++) mesh(BOX, mat('#e5e7eb'), .5, .12, .12, rr(-4, 4), .06, rr(-2, 3), k.deco).rotation.y = rng() * 6;
    }
    const st = R.kids[i];
    if (st === 2) {
      k.m.position.copy(kidSeat(i));
      k.saved = true;
    } else {
      k.cage = makeCage();
      k.cage.position.set(p.x, 0, p.z);
      k.m.position.set(p.x, 0, p.z);
      if (st === 1) { k.follow = true; scene.remove(k.cage); k.cage = null; k.m.position.set(R.px + 2, 0, R.pz + 2); }
    }
    W.kids.push(k);
  });

  // 나무 상태 반영
  W.trees.forEach(t => {
    const c = R.chopped[t.id];
    if (c !== undefined && R.clock - c < 420) t.alive = false;
    setTree(t.id);
  });
  treesDirty();
  // 바위 · 덤불 상태
  W.rocks.forEach(r => { const s = R.rocks[r.id]; if (s && R.clock - s.t < 300) { r.hp = 0; r.m.visible = false; } });
  W.bushes.forEach(b => setBushVis(b));
  // 설치물
  (R.placed || []).forEach(p => spawnPlaced(p));
}
function kidSeat(i) {
  const a = i / 4 * Math.PI * 2 + .3;
  return new THREE.Vector3(Math.cos(a) * 3.2, 0, Math.sin(a) * 3.2);
}
function bushReady(b) {
  const t = R.bushes[b.id];
  return t === undefined || R.clock - t > (b.kind === 'carrot' ? 75 : 110);
}
function setBushVis(b) {
  const ok = bushReady(b);
  if (b.kind === 'carrot') b.m.visible = ok;
  else b.m.userData.berries.forEach(x => { x.visible = ok; });
}

/* ---------------- 나무 충돌 ---------------- */
function treesNear(x, z, fn) {
  const cx = Math.floor(x / GRID), cz = Math.floor(z / GRID);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const l = W.grid.get((cx + i + 200) * 1000 + (cz + j + 200));
    if (l) for (const id of l) fn(W.trees[id]);
  }
}
function collide(o, rad) {
  treesNear(o.x, o.z, t => {
    if (!t.alive) return;
    const r = .45 * t.s + rad, dx = o.x - t.x, dz = o.z - t.z, d = Math.hypot(dx, dz);
    if (d < r && d > .001) { o.x = t.x + dx / d * r; o.z = t.z + dz / d * r; }
  });
  for (const r of W.rocks) {
    if (r.hp <= 0) continue;
    const dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz), rr = 1.1 + rad;
    if (d < rr && d > .001) { o.x = r.x + dx / d * rr; o.z = r.z + dz / d * rr; }
  }
  // 모닥불
  const d0 = Math.hypot(o.x, o.z);
  if (d0 < 1.9 + rad && d0 > .001) { o.x = o.x / d0 * (1.9 + rad); o.z = o.z / d0 * (1.9 + rad); }
  // 제작대
  if (Math.abs(o.x - BENCH.x) < 1.4 + rad && Math.abs(o.z - BENCH.z) < .8 + rad) {
    const dx = o.x - BENCH.x, dz = o.z - BENCH.z;
    if (Math.abs(dx) / 1.4 > Math.abs(dz) / .8) o.x = BENCH.x + Math.sign(dx) * (1.4 + rad);
    else o.z = BENCH.z + Math.sign(dz) * (.8 + rad);
  }
  const R0 = Math.hypot(o.x, o.z);
  if (R0 > 296) { o.x *= 296 / R0; o.z *= 296 / R0; }
}

/* ---------------- 한 판 (런) 상태 ---------------- */
let R = null;
const P = { x: 0, z: 6, y: 0, vy: 0, face: Math.PI, moving: false, run: false, atkT: 0, swing: 0, hurtT: 0, t: 0, sleep: 0 };
const cam = { yaw: 0, pitch: .42, dist: 10 };
const cls = () => (R && R.cls) || 'camper';
function newRun(clsId) {
  const r = {
    alive: true, seed: (Math.random() * 1e9) | 0, clock: 0, night: 1, phase: 'day', pt: 0,
    hp: 100, maxHp: 100, hunger: 100, stam: 100, bat: 70, flash: false,
    fire: { lv: 1, fuel: 70, grow: 0 }, bench: { lv: 1, pts: 0 },
    axe: 0, light: 0, sack: 0, weps: [], wep: '', hand: 'axe',
    ammo: { rev: 0, rifle: 0, fuelAmmo: 0 },
    bag: [], picked: {}, opened: {}, chopped: {}, rocks: {}, bushes: {},
    kids: [0, 0, 0, 0], placed: [], map: 0, drops: [], slept: 0,
    px: 0, pz: 7, cls: clsId || 'camper',
    st: { kills: 0, chopped: 0, eaten: 0, chests: 0, dia: 0 }
  };
  const pk = S.perk;
  if (pk.pgsack) r.sack = Math.max(r.sack, 1);
  if (pk.pvoid) r.sack = 4;
  if (pk.prev) { r.weps.push('revolver'); r.wep = 'revolver'; r.ammo.rev = 30; }
  if (pk.plight) { r.light = 2; }
  if (pk.psaw) r.axe = 3;
  if (pk.pflame) { r.weps.push('flame'); r.wep = r.wep || 'flame'; r.ammo.fuelAmmo = 100; }
  if (pk.pfire) { r.fire.lv = 2; r.fire.grow = FIRE_GROW[2]; r.fire.fuel = 100; }
  if (pk.pbench) { r.bench.lv = 2; }
  if (clsId === 'lumber' && r.axe < 1) r.axe = 1;
  if (clsId === 'medic') r.bag.push('bandage', 'bandage', 'bandage');
  if (clsId === 'cook') r.bag.push('carrot', 'carrot', 'carrot');
  r.bat = LIGHTS[r.light].bat;
  return r;
}
function snapshot() {
  const o = JSON.parse(JSON.stringify(R));
  o.px = P.x; o.pz = P.z;
  o.drops = W ? W.items.filter(i => i.dyn).slice(-140).map(i => ({ k: i.k, x: +i.x.toFixed(1), z: +i.z.toFixed(1) })) : (R.drops || []);
  return o;
}
function sackCap() { return SACKS[R.sack].cap; }
function bagCount(k) { return R.bag.filter(x => x === k).length; }
function bagTake(k) { const i = R.bag.indexOf(k); if (i >= 0) { R.bag.splice(i, 1); return true; } return false; }
const isNight = () => R && R.phase === 'night';
const bloodMoon = () => R && R.night % 10 === 0;
function fireLit() { return R.fire.fuel > 0; }
function safeR() { return fireLit() ? 8 + R.fire.lv * 2.6 : 0; }
function inSafe(x, z) { return Math.hypot(x, z) < safeR(); }
function zoneOf(x, z) { const r = Math.hypot(x, z); return r < 60 ? 0 : r < 120 ? 1 : r < 180 ? 2 : 3; }

/* ---------------- 모닥불 (같은 방 사람들은 레벨을 함께 써요) ---------------- */
let fireSendT = 0;
function shareFire() {
  if (!inFrame || !R) return;
  try { parent.postMessage({ type: 'sablox-mp-event', game: 'forest99', ev: { k: 'fire', lv: R.fire.lv, grow: Math.round(R.fire.grow) } }, '*'); } catch (e) { /* 무시 */ }
}
function onFireShared(ev) {
  if (!R || !R.alive || ev.k !== 'fire') return;
  const lv = Math.min(6, ev.lv | 0);
  if (lv > R.fire.lv) {
    R.fire.lv = lv;
    R.fire.grow = Math.max(R.fire.grow, FIRE_GROW[lv] || 0);
    R.fire.fuel = Math.max(R.fire.fuel, FIRE_MAX[lv] * .6);
    banner('🔥 모두의 모닥불 Lv.' + lv, '#fdba74');
    toast('같은 방 친구들과 모닥불 레벨이 같아졌어요 (반경 ' + FIRE_FOG[lv] + 'm)', 3000);
    sfx(660, .3);
    updateHud(true);
  }
}
/* ---------------- 모닥불 ---------------- */
function feedFire() {
  let n = 0, grew = false;
  const mul = cls() === 'keeper' ? 1.25 : 1;
  for (let i = R.bag.length - 1; i >= 0; i--) {
    const d = IT[R.bag[i]];
    if (!d.fuel) continue;
    R.fire.fuel = Math.min(FIRE_MAX[R.fire.lv], R.fire.fuel + d.fuel * mul);
    R.fire.grow += d.grow || 0;
    R.bag.splice(i, 1);
    n++;
    while (R.fire.lv < 6 && R.fire.grow >= FIRE_GROW[R.fire.lv + 1]) {
      R.fire.lv++;
      R.fire.fuel = FIRE_MAX[R.fire.lv];
      grew = true;
    }
  }
  if (!n) { toast('주머니에 연료(통나무·석탄·연료통)가 없어요'); return; }
  burst(0, 1.5, 0, 0xffa53d, 18, 5);
  sfx(220, .3, 'sawtooth', .05);
  noise(.4, .05);
  if (grew) {
    banner('🔥 모닥불 레벨 ' + R.fire.lv + '!', '#fdba74');
    toast('안개가 걷혀서 더 멀리 탐험할 수 있어요 (반경 ' + FIRE_FOG[R.fire.lv] + 'm)', 3000);
    sfx(660, .4); setTimeout(() => sfx(990, .4), 150);
    shareFire();
  } else toast('🔥 연료 ' + n + '개를 넣었어요');
  updateHud(true);
}
function cookFood() {
  let n = 0;
  R.bag = R.bag.map(k => { const d = IT[k]; if (d.cook) { n++; return d.cook; } return k; });
  if (!n) { toast('구울 생고기가 없어요'); return; }
  burst(0, 1.2, 0, 0xff7a1a, 10, 3);
  sfx(330, .25, 'square', .04);
  toast('🍗 고기 ' + n + '개를 구웠어요!');
  updateHud(true);
}
function updateFire(dt) {
  if (!R.fire.fuel) return;
  let rate = .5 * (1 + R.fire.lv * .12) * (isNight() ? 1.3 : 1);
  if (cls() === 'keeper') rate *= .6;
  R.fire.fuel = Math.max(0, R.fire.fuel - rate * dt);
  if (cls() === 'guardian') R.fire.fuel = Math.max(R.fire.fuel, FIRE_MAX[R.fire.lv] * .3);
  if (R.fire.fuel <= 0) { banner('🔥 모닥불이 꺼졌어요!', '#ef4444'); toast('어둠 속 괴물이 캠프까지 들어와요. 연료를 넣어 다시 불을 붙여요!', 3500); }
}
function drawFire(t) {
  const k = R ? clamp(R.fire.fuel / FIRE_MAX[R.fire.lv], 0, 1) : .5;
  const lvS = R ? .75 + R.fire.lv * .18 : 1;
  flames.forEach(f => {
    const u = f.userData, fl = 1 + Math.sin(t * (9 + u.i * 3) + u.i) * .1 + Math.sin(t * 23 + u.i) * .05;
    const s = k > 0 ? (.35 + k * .65) * lvS : 0;
    f.scale.set(u.r * s * fl, u.h * s * (fl + .1), u.r * s * fl);
    f.position.y = .5 + u.h * s / 2;
    f.visible = s > 0;
  });
  fireLight.intensity = k > 0 ? (1.4 + k * 1.6) * (1 + Math.sin(t * 17) * .08) : 0;
  fireLight.distance = 16 + (R ? R.fire.lv : 1) * 7;
}

/* ---------------- 제작대 ---------------- */
function feedScrap() {
  let pts = 0, n = 0;
  const mul = cls() === 'scav' ? 1.5 : 1;
  for (let i = R.bag.length - 1; i >= 0; i--) {
    const d = IT[R.bag[i]];
    if (!d.scrap) continue;
    pts += d.scrap * mul;
    R.bag.splice(i, 1);
    n++;
  }
  if (!n) { toast('주머니에 고철이 없어요 (볼트·철판·가죽 등)'); return; }
  R.bench.pts += Math.round(pts);
  sfx(180, .2, 'square', .05); setTimeout(() => sfx(140, .2, 'square', .05), 120);
  burst(BENCH.x, 1.4, BENCH.z, 0xd1d5db, 12, 3);
  toast('⚙️ 고철 ' + n + '개 → 고철 점수 +' + Math.round(pts));
  updateHud(true);
}
function upgradeBench() {
  const lv = R.bench.lv;
  if (lv >= 5) return;
  const c = BENCH_UP[lv + 1];
  if (R.bench.pts < c) return toast('고철 점수가 부족해요 (' + c + ' 필요)');
  R.bench.pts -= c;
  R.bench.lv++;
  banner('🔨 제작대 레벨 ' + R.bench.lv + '!', '#fde68a');
  sfx(500, .3); setTimeout(() => sfx(800, .3), 120);
  syncBench();
  renderCraft();
}
function syncBench() {
  benchLvMesh.forEach((m, i) => { m.visible = R && R.bench.lv >= i + 2; });
}
function craft(id) {
  const r = RECIPES.find(x => x.id === id);
  if (!r) return;
  if (R.bench.lv < r.lv) return toast('제작대 레벨 ' + r.lv + '이 필요해요');
  if (R.bench.pts < r.c) return toast('고철 점수가 부족해요');
  if (r.k === 'once' && R.map) return toast('이미 만들었어요');
  if (r.k === 'sack' && R.sack >= r.v) return toast('이미 더 좋은 주머니가 있어요');
  if (r.k === 'axe' && R.axe >= r.v) return toast('이미 더 좋은 도끼가 있어요');
  if (r.k === 'light' && R.light >= r.v) return toast('이미 더 좋은 손전등이 있어요');
  if (r.k === 'weapon' && R.weps.includes(r.v)) return toast('이미 가지고 있어요');
  if (r.k === 'item' && R.bag.length >= sackCap()) return toast('주머니가 가득 찼어요');
  R.bench.pts -= r.c;
  if (r.k === 'once') R.map = 1;
  else if (r.k === 'item') {
    if (id === 'ammo1') R.ammo.rev += 6;
    else if (id === 'ammo2') R.ammo.rifle += 5;
    else R.bag.push(id);
  } else if (r.k === 'sack') R.sack = r.v;
  else if (r.k === 'axe') { R.axe = r.v; R.hand = 'axe'; }
  else if (r.k === 'light') { R.light = r.v; R.bat = LIGHTS[r.v].bat; }
  else if (r.k === 'weapon') { R.weps.push(r.v); R.wep = r.v; R.hand = 'wep'; }
  else if (r.k === 'place') {
    const fx = Math.sin(P.face), fz = Math.cos(P.face);
    let x = P.x + fx * 3, z = P.z + fz * 3;
    if (id === 'spikes' || id === 'rod' || id === 'turret') { const a = Math.atan2(P.z, P.x); const rr = Math.max(6, Math.min(14, Math.hypot(P.x, P.z))); x = Math.cos(a) * rr; z = Math.sin(a) * rr; }
    const p = { k: id, x: +x.toFixed(2), z: +z.toFixed(2), t: 0, armed: 1 };
    R.placed.push(p);
    spawnPlaced(p);
  }
  sfx(700, .2); setTimeout(() => sfx(1050, .25), 100);
  toast(r.em + ' ' + r.n + ' 완성!');
  setToolMesh();
  renderCraft();
  updateHud(true);
}

/* ---------------- 설치물 ---------------- */
function spawnPlaced(p) {
  const g = new THREE.Group();
  g.position.set(p.x, 0, p.z);
  if (p.k === 'bed') {
    mesh(BOX, mat('#7c4a24'), 1.6, .4, 2.6, 0, .3, 0, g);
    mesh(BOX, mat('#dc2626'), 1.5, .2, 1.8, 0, .6, .35, g);
    mesh(BOX, mat('#f8fafc'), 1.2, .25, .6, 0, .62, -.9, g);
  } else if (p.k === 'rtrap') {
    mesh(BOX, mat('#a16207'), 1, .1, 1, 0, .05, 0, g);
    for (let i = 0; i < 4; i++) mesh(BOX, mat('#78350f'), .08, .6, .08, (i % 2 ? .45 : -.45), .3, (i > 1 ? .45 : -.45), g);
    p.meat = mesh(SPH, mat('#f87171'), .35, .25, .35, 0, .2, 0, g);
    p.meat.visible = !!p.full;
  } else if (p.k === 'wtrap') {
    mesh(CYL, mat('#6b7280'), 1.4, .1, 1.4, 0, .05, 0, g);
    p.jaw = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; p.jaw.push(mesh(CON, mat('#d1d5db'), .12, .35, .12, Math.cos(a) * .55, .2, Math.sin(a) * .55, g)); }
  } else if (p.k === 'pot') {
    mesh(CYL, mat('#1f2937'), 1.2, .8, 1.2, 0, .7, 0, g);
    mesh(CYL, mat('#b45309'), 1.05, .05, 1.05, 0, 1.1, 0, g);
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.28; mesh(BOX, mat('#374151'), .1, .6, .1, Math.cos(a) * .5, .3, Math.sin(a) * .5, g); }
  } else if (p.k === 'chopper') {
    mesh(BOX, mat('#4b5563'), 1.6, 1.2, 1.6, 0, .6, 0, g);
    p.blade = mesh(CYL, mat('#e5e7eb'), 1.1, .06, 1.1, 0, 1.3, 0, g);
    mesh(BOX, mat('#16a34a'), .3, .3, .3, .6, 1.3, .6, g);
  } else if (p.k === 'spikes') {
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; const s = mesh(CON, mat('#78350f'), .25, 1.4, .25, Math.cos(a) * 1.4, .6, Math.sin(a) * 1.4, g); s.rotation.z = Math.cos(a) * .4; s.rotation.x = -Math.sin(a) * .4; }
    mesh(CYL, mat('#5b3a1e'), 1, .2, 1, 0, .1, 0, g);
  } else if (p.k === 'rod') {
    mesh(CYL, mat('#9ca3af'), .2, 6, .2, 0, 3, 0, g);
    mesh(CON, mat('#facc15', { emissive: 0x7a5a00 }), .4, .8, .4, 0, 6.3, 0, g);
    mesh(CYL, mat('#4b5563'), 1, .4, 1, 0, .2, 0, g);
  } else if (p.k === 'turret') {
    mesh(CYL, mat('#57534e'), 1.4, 2.2, 1.4, 0, 1.1, 0, g);
    p.head = new THREE.Group();
    p.head.position.y = 2.5;
    g.add(p.head);
    mesh(BOX, mat('#dc2626'), .9, .7, .9, 0, 0, 0, p.head);
    mesh(CYL, mat('#1f2937'), .25, 1.1, .25, 0, 0, -.7, p.head).rotation.x = Math.PI / 2;
  }
  const names = { bed: '🛏️ 침대', rtrap: '🪤 토끼 덫', wtrap: '⚙️ 곰 덫', pot: '🍲 요리 솥', chopper: '🏭 자동 벌목기', spikes: '🌵 가시 방벽', rod: '⚡ 피뢰침', turret: '🗼 화염 포탑' };
  const l = label(names[p.k] || p.k, '#e5e7eb', 2);
  l.position.y = p.k === 'rod' ? 7.2 : p.k === 'turret' ? 3.6 : 2;
  g.add(l);
  scene.add(g);
  W.placed.push({ p, m: g });
}
function updatePlaced(dt) {
  for (const o of W.placed) {
    const p = o.p;
    p.t = (p.t || 0) + dt;
    if (p.k === 'rtrap' && !p.full && p.t > 40) { p.full = 1; p.t = 0; if (p.meat) p.meat.visible = true; }
    else if (p.k === 'wtrap') {
      if (!p.armed && p.t > 20) { p.armed = 1; p.t = 0; }
      p.jaw.forEach((j, i) => { j.rotation.z = p.armed ? 0 : Math.cos(i / 8 * 6.28) * .9; });
      if (p.armed) for (const m of W.mobs) {
        if (m.def.passive || m.dead || m.special) continue;
        if (dist2(m.x, m.z, p.x, p.z) < 1.5) { damageMob(m, 220, true); m.stun = 4; p.armed = 0; p.t = 0; sfx(120, .3, 'square'); break; }
      }
    } else if (p.k === 'chopper' && p.t > 25) {
      p.t = 0;
      const near = W.items.filter(i => i.k === 'log' && dist2(i.x, i.z, p.x, p.z) < 4).length;
      if (near < 6) addItem('log', p.x + rnd(-2, 2), p.z + rnd(1.2, 2.5), null, true);
    } else if (p.k === 'spikes') {
      for (const m of W.mobs) if (!m.def.passive && !m.dead && !m.special && dist2(m.x, m.z, p.x, p.z) < 3.5) damageMob(m, 18 * dt, true);
    } else if (p.k === 'rod' && isNight() && p.t > 8) {
      p.t = 0;
      const tg = W.mobs.filter(m => !m.def.passive && !m.dead && !m.special && dist2(m.x, m.z, p.x, p.z) < 26);
      if (tg.length) { const m = pick(tg); lightning(m.x, m.z); damageMob(m, 160, true); }
    } else if (p.k === 'turret' && p.t > .7) {
      let best = null, bd = 18;
      for (const m of W.mobs) { if (m.def.passive || m.dead || m.special) continue; const d = dist2(m.x, m.z, p.x, p.z); if (d < bd) { bd = d; best = m; } }
      if (best) { p.t = 0; p.head.rotation.y = Math.atan2(-(best.x - p.x), -(best.z - p.z)); tracer(p.x, 2.5, p.z, best.x, 1, best.z, 0xff7a1a); damageMob(best, 32, true); }
    }
    if (p.blade) p.blade.rotation.y += dt * 8;
  }
}

/* ---------------- 효과 ---------------- */
function burst(x, y, z, col, n, sp) {
  for (let i = 0; i < n; i++) {
    const m = mesh(BOX, basic(col, { transparent: true }), .15, .15, .15, x, y, z);
    W.fx.push({ m, vx: rnd(-1, 1) * sp, vy: rnd(.5, 1.5) * sp, vz: rnd(-1, 1) * sp, t: 0, life: rnd(.4, .8) });
  }
}
function tracer(x1, y1, z1, x2, y2, z2, col) {
  const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2);
  const len = a.distanceTo(b);
  const m = mesh(BOX, basic(col || 0xfff7a1, { transparent: true }), .07, .07, len, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  m.lookAt(b);
  W.fx.push({ m, t: 0, life: .1, fade: 1 });
}
let flashT = 0;
function lightning(x, z) {
  const m = mesh(BOX, basic(0xfff9c4, { transparent: true }), .35, 60, .35, x, 30, z);
  W.fx.push({ m, t: 0, life: .25, fade: 1 });
  flashT = .2;
  noise(.6, .12);
  burst(x, 1, z, 0xfde047, 14, 6);
}
function updateFx(dt) {
  for (let i = W.fx.length - 1; i >= 0; i--) {
    const f = W.fx[i];
    f.t += dt;
    if (f.vx !== undefined) {
      f.vy -= 14 * dt;
      f.m.position.x += f.vx * dt; f.m.position.y = Math.max(.05, f.m.position.y + f.vy * dt); f.m.position.z += f.vz * dt;
    }
    if (f.m.material.transparent) f.m.material.opacity = clamp(1 - f.t / f.life, 0, 1);
    if (f.t >= f.life) { scene.remove(f.m); f.m.material.dispose(); W.fx.splice(i, 1); }
  }
  // 화살
  for (let i = W.shots.length - 1; i >= 0; i--) {
    const s = W.shots[i];
    s.t += dt;
    s.x += s.vx * dt; s.z += s.vz * dt;
    s.m.position.set(s.x, 1.3, s.z);
    if (dist2(s.x, s.z, P.x, P.z) < .8 && P.y < 1.5) { hurtPlayer(s.dmg, '화살'); scene.remove(s.m); W.shots.splice(i, 1); continue; }
    if (s.t > 2.5) { scene.remove(s.m); W.shots.splice(i, 1); }
  }
}

/* ---------------- 몬스터 ---------------- */
function buildMobMesh(kind) {
  const d = MOB[kind], g = new THREE.Group(), u = { legs: [] };
  if (d.quad) {
    const s = d.size;
    const body = new THREE.Group();
    g.add(body);
    u.body = body;
    if (kind === 'bunny') {
      mesh(SPH, mat(d.col), 1.1 * s, .9 * s, 1.4 * s, 0, .55 * s, 0, body);
      mesh(SPH, mat(d.col), .8 * s, .8 * s, .8 * s, 0, .95 * s, -.6 * s, body);
      mesh(BOX, mat(d.col), .18 * s, .7 * s, .1 * s, -.15 * s, 1.5 * s, -.6 * s, body);
      mesh(BOX, mat(d.col), .18 * s, .7 * s, .1 * s, .15 * s, 1.5 * s, -.6 * s, body);
      mesh(SPH, mat('#ffffff'), .35 * s, .35 * s, .35 * s, 0, .6 * s, .7 * s, body);
      mesh(BOX, mat('#111'), .08, .08, .04, -.12 * s, 1 * s, -.98 * s, body);
      mesh(BOX, mat('#111'), .08, .08, .04, .12 * s, 1 * s, -.98 * s, body);
    } else {
      const bw = kind === 'bear' || kind === 'polar' ? .95 : .62;
      mesh(BOX, mat(d.col), bw * s, .6 * s, 1.5 * s, 0, .95 * s, 0, body);
      const head = mesh(BOX, mat(d.col), .55 * s, .5 * s, .6 * s, 0, 1.2 * s, -.95 * s, body);
      mesh(BOX, mat(d.col2), .3 * s, .25 * s, .35 * s, 0, 1.08 * s, -1.35 * s, body);
      if (kind === 'bear' || kind === 'polar') {
        mesh(BOX, mat(d.col), .16 * s, .16 * s, .1 * s, -.22 * s, 1.5 * s, -.9 * s, body);
        mesh(BOX, mat(d.col), .16 * s, .16 * s, .1 * s, .22 * s, 1.5 * s, -.9 * s, body);
      } else {
        mesh(CON, mat(d.col), .16 * s, .3 * s, .1 * s, -.17 * s, 1.55 * s, -.88 * s, body);
        mesh(CON, mat(d.col), .16 * s, .3 * s, .1 * s, .17 * s, 1.55 * s, -.88 * s, body);
        const tail = mesh(BOX, mat(d.col), .14 * s, .14 * s, .7 * s, 0, 1.1 * s, .95 * s, body);
        tail.rotation.x = -.5;
      }
      const eyeC = kind === 'alpha' ? 0xff2020 : 0xffd84a;
      u.eyes = [mesh(BOX, basic(eyeC), .08 * s, .06 * s, .03, -.14 * s, 1.28 * s, -1.26 * s, body), mesh(BOX, basic(eyeC), .08 * s, .06 * s, .03, .14 * s, 1.28 * s, -1.26 * s, body)];
      u.head = head;
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        u.legs.push(mesh(LIMB, mat(d.col), .2 * s, .7 * s, .22 * s, x * bw * .35 * s, .7 * s, z * .55 * s, body));
      }
    }
  } else if (d.human) {
    const s = d.big ? 1.6 : 1;
    const body = new THREE.Group();
    g.add(body);
    u.body = body;
    mesh(CON, mat(d.col), .9 * s, 1.6 * s, .9 * s, 0, .9 * s, 0, body);
    mesh(BOX, mat('#e7d3b5'), .42 * s, .42 * s, .42 * s, 0, 1.85 * s, 0, body);
    mesh(CON, mat(d.col2), .62 * s, .7 * s, .62 * s, 0, 2.2 * s, .02, body);
    u.eyes = [mesh(BOX, basic(0xff2a2a), .08 * s, .05 * s, .02, -.1 * s, 1.88 * s, -.22 * s, body), mesh(BOX, basic(0xff2a2a), .08 * s, .05 * s, .02, .1 * s, 1.88 * s, -.22 * s, body)];
    u.arm = mesh(LIMB, mat(d.col), .18 * s, .8 * s, .18 * s, .45 * s, 1.5 * s, 0, body);
    if (kind === 'archer') mesh(BOX, mat('#6b4423'), .08, .08, .9, 0, -.8, -.2, u.arm);
    else if (d.big) mesh(BOX, mat('#4b5563'), .35, .35, 1.4, 0, -.8, -.4, u.arm);
    else mesh(BOX, mat('#9ca3af'), .06, .06, .8, 0, -.8, -.3, u.arm);
  }
  // 체력바
  const hpBg = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x000000, transparent: true, opacity: .6, depthWrite: false }));
  const hpFg = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xef4444, depthWrite: false }));
  const top = (d.quad ? 2 * (d.size || 1) : d.big ? 4.1 : 2.7);
  hpBg.scale.set(1.4, .14, 1); hpBg.position.y = top;
  hpFg.scale.set(1.36, .1, 1); hpFg.position.y = top;
  g.add(hpBg, hpFg);
  u.hpBg = hpBg; u.hpFg = hpFg;
  hpBg.visible = hpFg.visible = false;
  g.userData = u;
  scene.add(g);
  return g;
}
function spawnMob(kind, x, z, opt) {
  const d = MOB[kind];
  const lvl = 1 + Math.max(0, R.night - 1) * .045;
  const m = {
    k: kind, def: d, x, z, face: rnd(0, 6.28), hp: d.hp * lvl, max: d.hp * lvl, dmg: d.dmg * (1 + Math.max(0, R.night - 1) * .025),
    state: 'wander', t: 0, cd: 0, stun: 0, wt: 0, home: null, hit: 0, dead: 0, raid: false
  };
  Object.assign(m, opt || {});
  m.m = buildMobMesh(kind);
  m.m.position.set(x, 0, z);
  W.mobs.push(m);
  return m;
}
function damageMob(m, dmg, noLife) {
  if (m.dead) return;
  if (m.special) { m.stagger = .4; return; }
  m.hp -= dmg;
  m.hit = .15;
  m.m.userData.hpBg.visible = m.m.userData.hpFg.visible = true;
  if (!m.def.passive) { m.state = 'chase'; m.aggro = 8; }
  else m.state = 'flee';
  if (!noLife && cls() === 'vampire') R.hp = Math.min(R.maxHp, R.hp + dmg * .15);
  if (m.hp <= 0) {
    m.dead = 1;
    R.st.kills++;
    S.kills++;
    sfx(140, .3, 'sawtooth', .05);
    burst(m.x, 1, m.z, 0x991b1b, 10, 4);
    const hunt = cls() === 'hunter';
    for (const [k, p] of m.def.drop) {
      if (Math.random() < p * (hunt ? 1.3 : 1)) addItem(k, m.x + rnd(-1, 1), m.z + rnd(-1, 1), null, true);
    }
    if (hunt && (m.k === 'wolf' || m.k === 'bunny')) addItem('morsel', m.x, m.z + .8, null, true);
    if (m.k === 'juggernaut' || (m.k === 'alpha' && Math.random() < .3) || (m.k === 'polar' && Math.random() < .5)) addItem('dia', m.x, m.z, null, true);
  }
}
function hurtPlayer(dmg, src) {
  if (!R.alive || P.hurtT > 0) return;
  P.hurtT = .35;
  P.sleep = 0;
  R.hp -= dmg;
  hurtFx(dmg / 40);
  sfx(110, .2, 'square', .06);
  if (R.hp <= 0) die(src);
}

// 스폰 관리
let spawnT = 0;
function spawnAround(kind, minD, maxD) {
  for (let i = 0; i < 8; i++) {
    const a = rnd(0, 6.28), d = rnd(minD, maxD), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d;
    if (Math.hypot(x, z) > 290) continue;
    if (inSafe(x, z) || Math.hypot(x, z) < safeR() + 6) continue;
    return spawnMob(kind, x, z);
  }
  return null;
}
function updateSpawns(dt) {
  spawnT -= dt;
  if (spawnT > 0) return;
  spawnT = 1.5;
  const z = zoneOf(P.x, P.z), n = R.night, night = isNight(), bm = bloodMoon() && night;
  const cnt = {};
  for (const m of W.mobs) if (!m.dead && !m.guard && !m.raid && dist2(m.x, m.z, P.x, P.z) < 100) cnt[m.k] = (cnt[m.k] || 0) + 1;
  const want = {
    bunny: night ? 2 : 6,
    wolf: night ? Math.min(10, 2 + z + Math.floor(n / 6)) * (bm ? 1.5 : 1) : (z >= 1 ? 2 : 1),
    alpha: z >= 1 ? (night ? Math.min(4, Math.floor(z + n / 10)) : (z >= 2 ? 1 : 0)) : 0,
    bear: z >= 2 ? (night ? Math.min(3, 1 + Math.floor(n / 15)) : 1) : 0,
    polar: z >= 3 && n >= 15 ? 1 : 0
  };
  for (const k in want) {
    if ((cnt[k] || 0) < Math.floor(want[k])) { spawnAround(k, 38, 62); break; }
  }
  // 멀리 있는 몬스터 정리
  for (let i = W.mobs.length - 1; i >= 0; i--) {
    const m = W.mobs[i];
    if (m.special) continue;
    const d = dist2(m.x, m.z, P.x, P.z);
    if (d > (m.guard ? 170 : m.raid ? 200 : 115)) { scene.remove(m.m); W.mobs.splice(i, 1); }
  }
  // 아이 야영지 경비
  W.kids.forEach(k => {
    if (k.saved || k.follow || k.guarded) return;
    if (dist2(k.hx, k.hz, P.x, P.z) < 75) {
      k.guarded = true;
      KIDS[k.i].guard.forEach(([kind, c]) => {
        for (let j = 0; j < c; j++) spawnMob(kind, k.hx + rnd(-8, 8), k.hz + rnd(-8, 8), { guard: true, home: { x: k.hx, z: k.hz } });
      });
    }
  });
}
function startRaid() {
  if (R.night < 2) return;
  const n = R.night, bm = bloodMoon() ? 2 : 1;
  const c = Math.min(14, 2 + Math.floor(n / 2)) * bm;
  const ar = n >= 6 ? Math.min(6, Math.floor(n / 5)) * bm : 0;
  const jg = n >= 15 ? Math.min(3, Math.floor(n / 15)) : 0;
  const base = rnd(0, 6.28), rad = safeR() + 40;
  const put = (kind, k) => {
    const a = base + rnd(-.6, .6), d = rad + rnd(0, 12);
    spawnMob(kind, Math.cos(a) * d, Math.sin(a) * d, { raid: true, state: 'chase', aggro: 99 });
  };
  for (let i = 0; i < c; i++) put('cultist');
  for (let i = 0; i < ar; i++) put('archer');
  for (let i = 0; i < jg; i++) put('juggernaut');
  toast('🔴 컬트 신도 ' + (c + ar + jg) + '명이 캠프로 몰려와요!', 3200);
}

function updateMobs(dt) {
  const night = isNight(), sr = safeR(), t = P.t;
  for (let i = W.mobs.length - 1; i >= 0; i--) {
    const m = W.mobs[i];
    if (m.special) continue;
    const u = m.m.userData;
    if (m.dead) {
      m.dead += dt;
      m.m.rotation.z = Math.min(1.5, m.dead * 4);
      m.m.position.y = -m.dead * .5;
      if (m.dead > 1.2) { scene.remove(m.m); W.mobs.splice(i, 1); }
      continue;
    }
    m.cd -= dt;
    m.hit -= dt;
    if (u.hpFg.visible) { const k = clamp(m.hp / m.max, 0, 1); u.hpFg.scale.x = 1.36 * k; }
    if (m.stun > 0) { m.stun -= dt; continue; }
    const dP = dist2(m.x, m.z, P.x, P.z);
    let tx = null, tz = null, spd = m.def.spd;
    const pSafe = inSafe(P.x, P.z) && !m.def.human;
    if (m.def.passive) {
      if (dP < 9 || m.state === 'flee') {
        m.state = dP > 20 ? 'wander' : 'flee';
        tx = m.x + (m.x - P.x); tz = m.z + (m.z - P.z);
      }
    } else {
      let ag = (m.def.aggro || 14) * (night ? 1.35 : .8);
      if (m.raid) ag = 999;
      if (m.aggro > 0) { m.aggro -= dt; ag = Math.max(ag, 30); }
      const chase = dP < ag && !pSafe && R.alive;
      if (m.guard && m.home && dist2(m.x, m.z, m.home.x, m.home.z) > 32 && !chase) { tx = m.home.x; tz = m.home.z; }
      else if (chase) {
        m.state = 'chase';
        if (m.def.ranged) {
          if (dP > m.def.ranged * .8) { tx = P.x; tz = P.z; }
          else if (dP < 10) { tx = m.x + (m.x - P.x); tz = m.z + (m.z - P.z); }
          if (dP < m.def.ranged && m.cd <= 0) {
            m.cd = 2.3;
            const a = Math.atan2(P.x - m.x, P.z - m.z), v = 20;
            const ar = mesh(BOX, mat('#d6d3d1'), .06, .06, .8, m.x, 1.3, m.z);
            ar.rotation.y = a;
            W.shots.push({ m: ar, x: m.x, z: m.z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, t: 0, dmg: m.dmg });
            sfx(500, .08, 'triangle', .04);
          }
        } else {
          tx = P.x; tz = P.z;
          if (dP < m.def.r + 1.4 && m.cd <= 0) {
            m.cd = 1.25;
            hurtPlayer(m.dmg, m.def.n);
            if (u.arm) u.arm.rotation.x = -1.6;
          }
        }
      } else if (m.raid) {
        tx = 0; tz = 0;
      } else if (m.state === 'chase') m.state = 'wander';
      // 짐승은 모닥불 빛을 무서워해요
      if (!m.def.human && sr > 0) {
        const dc = Math.hypot(m.x, m.z);
        if (dc < sr + 2) { tx = m.x * 2; tz = m.z * 2; spd *= 1.2; }
      }
    }
    if (tx === null) {
      m.wt -= dt;
      if (m.wt <= 0) { m.wt = rnd(2, 5); m.wander = rnd(0, 6.28); m.wgo = Math.random() < .6; }
      if (m.wgo) { tx = m.x + Math.sin(m.wander) * 5; tz = m.z + Math.cos(m.wander) * 5; spd *= .35; }
    }
    if (m.def.human && m.raid && sr > 0 && Math.hypot(m.x, m.z) < sr && R.fire.fuel > 0) {
      // 신도는 모닥불 연료를 빼앗아요
      R.fire.fuel = Math.max(0, R.fire.fuel - dt * 2.5);
    }
    if (tx !== null) {
      const a = Math.atan2(tx - m.x, tz - m.z);
      m.face += angDiff(m.face, a) * Math.min(1, dt * 8);
      const dd = Math.hypot(tx - m.x, tz - m.z);
      if (dd > .6) {
        const k = (m.state === 'chase' && dP < m.def.r + 1.2) ? 0 : 1;
        m.x += Math.sin(m.face) * spd * dt * k;
        m.z += Math.cos(m.face) * spd * dt * k;
      }
      m.moving = true;
    } else m.moving = false;
    if (dP < 70) collide(m, m.def.r * .7);
    // 그리기
    m.m.position.set(m.x, 0, m.z);
    m.m.rotation.y = m.face + Math.PI;
    const sw = m.moving ? Math.sin(t * 12 + i) * .6 : 0;
    u.legs.forEach((l, j) => { l.rotation.x = (j % 2 ? sw : -sw) * (j < 2 ? 1 : -1); });
    if (m.k === 'bunny' && m.moving) m.m.position.y = Math.abs(Math.sin(t * 12 + i)) * .3;
    if (u.arm) u.arm.rotation.x += (0 - u.arm.rotation.x) * Math.min(1, dt * 5);
    if (u.body) u.body.position.y = m.hit > 0 ? .1 : 0;
    u.eyes && u.eyes.forEach(e => { e.visible = night || m.k === 'alpha' || m.def.human; });
  }
}

/* ---------------- 사슴 괴물 · 올빼미 ---------------- */
function buildDeer(owl) {
  const g = new THREE.Group(), u = { legs: [] };
  if (!owl) {
    mesh(BOX, mat('#1c1410'), .8, .9, 2, 0, 2.6, 0, g);
    mesh(BOX, mat('#1c1410'), .5, 1.4, .5, 0, 3.4, -.9, g).rotation.x = -.4;
    mesh(BOX, mat('#e7e0d4'), .6, .6, .75, 0, 4.1, -1.25, g);
    for (const s of [-1, 1]) {
      const an = new THREE.Group();
      an.position.set(s * .2, 4.4, -1.15);
      g.add(an);
      mesh(BOX, mat('#3b2f25'), .08, 1.4, .08, s * .3, .6, 0, an).rotation.z = -s * .5;
      mesh(BOX, mat('#3b2f25'), .08, .7, .08, s * .55, 1, 0, an).rotation.z = s * .4;
      mesh(BOX, mat('#3b2f25'), .08, .6, .08, s * .2, 1.1, 0, an).rotation.z = s * .2;
    }
    u.eyes = [mesh(BOX, basic(0xff1a1a), .12, .08, .04, -.16, 4.15, -1.63, g), mesh(BOX, basic(0xff1a1a), .12, .08, .04, .16, 4.15, -1.63, g)];
    for (const [x, z] of [[-.3, -.8], [.3, -.8], [-.3, .8], [.3, .8]]) u.legs.push(mesh(LIMB, mat('#1c1410'), .16, 2.3, .16, x, 2.2, z, g));
  } else {
    mesh(SPH, mat('#2a2218'), 1.8, 2.2, 1.6, 0, 3, 0, g);
    mesh(SPH, mat('#3a2e20'), 1.4, 1.2, 1.3, 0, 4.4, -.1, g);
    u.eyes = [mesh(SPH, basic(0xffe600), .4, .4, .1, -.35, 4.5, -.7, g), mesh(SPH, basic(0xffe600), .4, .4, .1, .35, 4.5, -.7, g)];
    mesh(CON, mat('#a16207'), .25, .4, .25, 0, 4.2, -.8, g).rotation.x = Math.PI / 2;
    u.wings = [mesh(BOX, mat('#2a2218'), 3, .15, 1.2, -1.8, 3.4, 0, g), mesh(BOX, mat('#2a2218'), 3, .15, 1.2, 1.8, 3.4, 0, g)];
  }
  g.userData = u;
  scene.add(g);
  return g;
}
function spawnStalker(owl) {
  const a = rnd(0, 6.28), d = 45;
  const s = { owl, x: P.x + Math.cos(a) * d, z: P.z + Math.sin(a) * d, face: 0, stun: 0, light: 0, cd: 0, tp: 10, special: true, def: { n: owl ? '올빼미' : '사슴' } };
  s.m = buildDeer(owl);
  s.m.position.set(s.x, 0, s.z);
  if (owl) W.owl = s; else W.deer = s;
}
function removeStalkers() {
  ['deer', 'owl'].forEach(k => { if (W[k]) { scene.remove(W[k].m); W[k] = null; } });
}
function updateStalker(s, dt) {
  const L = LIGHTS[R.light];
  const dP = dist2(s.x, s.z, P.x, P.z);
  s.cd -= dt;
  s.tp -= dt;
  // 손전등에 비춰지는지
  let lit = false;
  if (R.flash && R.bat > 0 && dP < L.range) {
    const a = Math.atan2(s.x - P.x, s.z - P.z);
    if (Math.abs(angDiff(P.face, a)) < L.ang + .12) lit = true;
  }
  if (lit && s.stun <= 0) {
    s.light += dt * L.stun;
    if (s.light > .45) {
      s.stun = 10 + L.stun * 2;
      s.light = 0;
      sfx(90, .6, 'sawtooth', .08);
      toast(s.owl ? '🦉 올빼미가 빛에 놀라 날아갔어요!' : '🦌 사슴이 손전등 빛에 놀라 도망쳤어요!');
    }
  } else s.light = Math.max(0, s.light - dt);
  let tx, tz, spd;
  const pSafe = inSafe(P.x, P.z);
  if (s.stun > 0) {
    s.stun -= dt;
    tx = s.x + (s.x - P.x); tz = s.z + (s.z - P.z);
    spd = 12;
  } else if (pSafe || !R.alive) {
    // 캠프 밖에서 서성이며 지켜봐요
    const a = Math.atan2(s.z, s.x) + dt * .1, rr = safeR() + 14;
    tx = Math.cos(a) * rr; tz = Math.sin(a) * rr;
    spd = 3;
  } else {
    tx = P.x; tz = P.z;
    spd = s.owl ? 7.5 : 5.6 + Math.min(2, R.night * .04);
    if (dP > 48 && s.tp <= 0) {
      // 플레이어 뒤쪽 나무 사이로 순간이동
      s.tp = 12;
      const a = P.face + Math.PI + rnd(-.8, .8);
      s.x = P.x + Math.sin(a) * 26; s.z = P.z + Math.cos(a) * 26;
    }
    if (dP < 2.4 && s.cd <= 0) {
      s.cd = 2;
      hurtPlayer(s.owl ? 32 : 42 + R.night * .3, s.def.n);
      s.stun = 6;
      sfx(70, .8, 'sawtooth', .1);
    }
  }
  const a = Math.atan2(tx - s.x, tz - s.z);
  s.face += angDiff(s.face, a) * Math.min(1, dt * 6);
  if (s.stagger > 0) { s.stagger -= dt; spd *= .2; }
  s.x += Math.sin(s.face) * spd * dt;
  s.z += Math.cos(s.face) * spd * dt;
  if (!s.owl) collide(s, .6);
  s.m.position.set(s.x, s.owl ? 2 + Math.sin(P.t * 3) * .5 : 0, s.z);
  s.m.rotation.y = s.face + Math.PI;
  const u = s.m.userData || {};
  if (u.legs) { const sw = Math.sin(P.t * 7) * .45; u.legs.forEach((l, j) => { l.rotation.x = j % 2 ? sw : -sw; }); }
  if (u.wings) { const f = Math.sin(P.t * 9) * .5; u.wings[0].rotation.z = f; u.wings[1].rotation.z = -f; }
  // 가까우면 심장 소리
  if (dP < 22 && !pSafe && s.stun <= 0 && Math.random() < dt * 1.2) sfx(55, .25, 'sine', .12);
}
function stalkerMeshUserdata(s) { return s.m.userData; }

/* ---------------- 플레이어 행동 ---------------- */
function camFwd() { return { x: -Math.sin(cam.yaw), z: -Math.cos(cam.yaw) }; }
function attack() {
  if (!R || !R.alive || anyPanel() || P.sleep > 0) return;
  if (P.atkT > 0) return;
  if (R.hand === 'wep' && R.wep) {
    const w = WEAPONS[R.wep];
    P.atkT = w.cd;
    if (w.melee) return melee(w.dmg * dmgMul(), w.range, 0);
    return shoot(w);
  }
  const a = AXES[R.axe];
  P.atkT = a.cd;
  melee(a.dmg * dmgMul(), 2.7, a.chop * (cls() === 'lumber' ? 2 : 1));
}
function dmgMul() { return cls() === 'hunter' ? 1.4 : 1; }
function melee(dmg, reach, chop) {
  P.swing = .25;
  // 가장 가까운 적
  let best = null, bd = reach + 1;
  for (const m of W.mobs) {
    if (m.dead) continue;
    const d = dist2(m.x, m.z, P.x, P.z) - m.def.r * .6;
    if (d > reach) continue;
    const a = Math.abs(angDiff(P.face, Math.atan2(m.x - P.x, m.z - P.z)));
    if (a > 1.6 && d > 2) continue;
    if (d < bd) { bd = d; best = m; }
  }
  for (const s of [W.deer, W.owl]) if (s && dist2(s.x, s.z, P.x, P.z) < reach + .8) { s.stagger = .5; sfx(80, .15, 'square'); }
  if (best) {
    P.face = Math.atan2(best.x - P.x, best.z - P.z);
    damageMob(best, dmg);
    sfx(180, .08, 'square', .06);
    burst(best.x, 1, best.z, 0xb91c1c, 5, 2.5);
    // 넉백
    const a = Math.atan2(best.x - P.x, best.z - P.z);
    best.x += Math.sin(a) * .6; best.z += Math.cos(a) * .6;
    return;
  }
  if (!chop) { sfx(300, .05, 'triangle', .03); return; }
  // 나무 베기
  let tree = null, td = 3.2;
  treesNear(P.x, P.z, t => {
    if (!t.alive) return;
    const d = dist2(t.x, t.z, P.x, P.z) - t.s * .45;
    if (d < td) { td = d; tree = t; }
  });
  if (tree) {
    P.face = Math.atan2(tree.x - P.x, tree.z - P.z);
    tree.hp -= chop;
    sfx(140 + Math.random() * 40, .09, 'square', .06);
    burst(tree.x, 1.2, tree.z, 0x8b5a2b, 4, 2);
    if (tree.hp <= 0) {
      tree.alive = false;
      tree.hp = tree.max;
      R.chopped[tree.id] = R.clock;
      R.st.chopped++;
      setTree(tree.id); treesDirty();
      const n = 2 + Math.floor(tree.s * 1.6);
      for (let i = 0; i < n; i++) addItem('log', tree.x + rnd(-1.4, 1.4), tree.z + rnd(-1.4, 1.4), null, true);
      if (Math.random() < .12) addItem('sapling', tree.x + 1, tree.z, null, true);
      if (Math.random() < .08) addItem('apple', tree.x - 1, tree.z, null, true);
      noise(.35, .06);
    }
    return;
  }
  // 석탄 바위
  for (const r of W.rocks) {
    if (r.hp <= 0 || dist2(r.x, r.z, P.x, P.z) > 3) continue;
    P.face = Math.atan2(r.x - P.x, r.z - P.z);
    r.hp -= chop;
    sfx(420, .06, 'square', .05);
    burst(r.x, 1, r.z, 0x6b7280, 5, 2);
    if (r.hp <= 0) {
      r.m.visible = false;
      R.rocks[r.id] = { t: R.clock };
      for (let i = 0; i < 3; i++) addItem('coal', r.x + rnd(-1.2, 1.2), r.z + rnd(-1.2, 1.2), null, true);
    }
    return;
  }
  sfx(300, .05, 'triangle', .03);
}
function shoot(w) {
  if (w.ammo && R.ammo[w.ammo] <= 0) { toast(w.ammo === 'fuelAmmo' ? '화염방사기 연료가 없어요 (연료통을 주머니에 넣으면 충전돼요)' : '탄약이 없어요! 제작대에서 만들거나 상자에서 찾아요'); return; }
  if (w.ammo) R.ammo[w.ammo]--;
  const f = camFwd();
  const aim = P.moving ? P.face : Math.atan2(f.x, f.z);
  P.face = aim;
  P.swing = .12;
  if (w.cone) {
    for (let i = 0; i < 3; i++) burst(P.x + Math.sin(aim) * (1.5 + i), 1.2, P.z + Math.cos(aim) * (1.5 + i), 0xff7a1a, 2, 2);
    for (const m of W.mobs) {
      if (m.dead) continue;
      const d = dist2(m.x, m.z, P.x, P.z);
      if (d < w.range && Math.abs(angDiff(aim, Math.atan2(m.x - P.x, m.z - P.z))) < .45) damageMob(m, w.dmg * dmgMul());
    }
    if (Math.random() < .3) noise(.1, .03);
    return;
  }
  let best = null, bs = 1e9;
  for (const m of W.mobs) {
    if (m.dead) continue;
    const d = dist2(m.x, m.z, P.x, P.z);
    if (d > w.range) continue;
    const ad = Math.abs(angDiff(aim, Math.atan2(m.x - P.x, m.z - P.z)));
    if (ad > .3 + 2 / Math.max(2, d)) continue;
    const sc = ad * 20 + d;
    if (sc < bs) { bs = sc; best = m; }
  }
  const sx = P.x + Math.sin(aim) * .8, sz = P.z + Math.cos(aim) * .8;
  if (best) {
    tracer(sx, 1.3, sz, best.x, 1, best.z);
    damageMob(best, w.dmg * dmgMul());
    burst(best.x, 1, best.z, 0xb91c1c, 6, 3);
  } else tracer(sx, 1.3, sz, P.x + Math.sin(aim) * w.range, 1.3, P.z + Math.cos(aim) * w.range);
  for (const s of [W.deer, W.owl]) if (s && dist2(s.x, s.z, P.x, P.z) < w.range && Math.abs(angDiff(aim, Math.atan2(s.x - P.x, s.z - P.z))) < .25) s.stagger = 1;
  noise(.15, .1);
  sfx(80, .1, 'square', .08);
}
function swapHand() {
  if (!R) return;
  if (R.hand === 'axe' && R.weps.length) { R.hand = 'wep'; if (!R.wep) R.wep = R.weps[0]; }
  else if (R.hand === 'wep') {
    const i = R.weps.indexOf(R.wep);
    if (i < R.weps.length - 1) R.wep = R.weps[i + 1];
    else R.hand = 'axe';
  } else { toast('다른 무기가 없어요 (상자에서 찾거나 제작대에서 만들어요)'); return; }
  setToolMesh();
  updateHud(true);
  sfx(600, .05);
}
function toggleLight() {
  if (!R) return;
  if (!R.flash && R.bat <= 0) { toast('🔋 배터리가 없어요! 건전지를 쓰거나 모닥불 옆에서 충전해요'); return; }
  R.flash = !R.flash;
  sfx(R.flash ? 900 : 500, .05);
  updateHud(true);
}
function eatBest() {
  if (!R || !R.alive) return;
  const foods = R.bag.filter(k => IT[k].food);
  if (!foods.length) {
    const med = R.bag.find(k => IT[k].heal);
    if (med && R.hp < R.maxHp) return useItem(med);
    return toast('먹을 음식이 없어요 (베리·당근·고기를 찾아요)');
  }
  foods.sort((a, b) => IT[b].food - IT[a].food);
  // 배고픔을 넘치지 않게 고르기
  const need = 100 - R.hunger;
  let k = foods.find(f => IT[f].food <= need + 10) || foods[foods.length - 1];
  useItem(k);
}
function useItem(k) {
  const d = IT[k];
  if (!d || !bagTake(k)) return;
  if (d.food) {
    const mul = cls() === 'cook' ? 1.6 : 1;
    R.hunger = Math.min(100, R.hunger + d.food * mul);
    if (d.raw && Math.random() < .4) { R.hp -= 5; toast('🤢 날고기라 배탈이 났어요… 모닥불에 구워 먹어요'); }
    else toast(d.em + ' ' + d.n + ' 냠냠! (+' + Math.round(d.food * mul) + ')');
    R.st.eaten++;
    sfx(520, .08); setTimeout(() => sfx(620, .08), 90);
  }
  if (d.heal) { R.hp = Math.min(R.maxHp, R.hp + d.heal); toast(d.em + ' 체력 +' + d.heal); sfx(880, .2); }
  if (d.bat) { R.bat = LIGHTS[R.light].bat; toast('🔋 손전등 배터리 가득!'); sfx(1000, .1); }
  if (d.ammo) { R.ammo[d.ammo] += d.amt; toast(d.em + ' 탄약 +' + d.amt); }
  if (d.plant) {
    // 묘목 심기
    const t = W.trees.find(t => !t.alive && dist2(t.x, t.z, P.x, P.z) < 30);
    if (t) { delete R.chopped[t.id]; t.alive = true; t.hp = t.max; setTree(t.id); treesDirty(); toast('🌱 나무가 다시 자라났어요'); }
    else toast('🌱 근처에 심을 자리가 없어요 (벤 나무 자리 근처에서 써요)'), R.bag.push(k);
  }
  updateHud(true);
  if ($('ovBag').classList.contains('on')) renderBag();
}
function dropItem(k) {
  if (!bagTake(k)) return;
  addItem(k, P.x + Math.sin(P.face) * 1.2, P.z + Math.cos(P.face) * 1.2, null, true);
  updateHud(true);
  if ($('ovBag').classList.contains('on')) renderBag();
}
function dropAll() {
  const n = R.bag.length;
  R.bag.forEach((k, i) => addItem(k, P.x + Math.sin(P.face + i) * 1.3, P.z + Math.cos(P.face + i) * 1.3, null, true));
  R.bag = [];
  if (n) toast('주머니를 모두 비웠어요');
  updateHud(true);
}

/* ---------------- 줍기 · 상호작용 ---------------- */
const TOOLNAMES = { gaxe: '좋은 도끼', saxe: '강한 도끼', chainsaw: '전기톱', gsack: '좋은 주머니', bsack: '거대한 주머니', isack: '지옥불 주머니', spear: '창', katana: '카타나', revolver: '리볼버', rifle: '소총', slight: '강한 손전등', tlight: '전술 손전등' };
function itemName(k) {
  if (k.startsWith('tool:')) return '🎁 ' + TOOLNAMES[k.slice(5)];
  if (k === 'dia') return '💎 다이아';
  return IT[k].em + ' ' + IT[k].n;
}
function pickup(it) {
  if (it.k === 'dia') {
    const v = addDia(1);
    R.st.dia += v;
    toast('💎 다이아 +' + v);
    sfx(1400, .15); setTimeout(() => sfx(1800, .15), 80);
  } else if (it.k.startsWith('tool:')) {
    const t = it.k.slice(5);
    let msg = '';
    if (t === 'gaxe' || t === 'saxe' || t === 'chainsaw') {
      const v = { gaxe: 1, saxe: 2, chainsaw: 3 }[t];
      if (v > R.axe || (t === 'chainsaw')) { R.axe = Math.max(R.axe, v); R.hand = 'axe'; msg = '새 도끼 장착!'; }
      else { R.bench.pts += 10; msg = '이미 더 좋은 도끼가 있어서 고철 +10'; }
    } else if (t.endsWith('sack')) {
      const v = { gsack: 1, bsack: 2, isack: 3 }[t];
      if (v > R.sack) { R.sack = v; msg = '주머니가 ' + SACKS[v].cap + '칸으로 커졌어요!'; }
      else { R.bench.pts += 8; msg = '고철 +8'; }
    } else if (t === 'slight' || t === 'tlight') {
      const v = t === 'slight' ? 1 : 2;
      if (v > R.light) { R.light = v; R.bat = LIGHTS[v].bat; msg = '손전등 강화!'; }
      else { R.bench.pts += 8; msg = '고철 +8'; }
    } else {
      if (!R.weps.includes(t)) { R.weps.push(t); R.wep = t; R.hand = 'wep'; msg = '🔄 버튼으로 무기를 바꿔요'; }
      else msg = '이미 있어요';
      if (t === 'revolver') R.ammo.rev += 12;
      if (t === 'rifle') R.ammo.rifle += 8;
    }
    toast('🎁 ' + TOOLNAMES[t] + ' 획득! ' + msg, 2600);
    sfx(900, .15); setTimeout(() => sfx(1300, .2), 100);
    setToolMesh();
  } else {
    if (R.bag.length >= sackCap()) { toast('🎒 주머니가 가득 찼어요 (' + sackCap() + '칸) · 캠프에 가져다 놓아요'); return false; }
    if (it.k === 'fuel' && R.weps.includes('flame') && R.ammo.fuelAmmo < 100) { R.ammo.fuelAmmo = Math.min(200, R.ammo.fuelAmmo + 60); toast('🔥 화염방사기 연료 충전!'); }
    else R.bag.push(it.k);
    sfx(700, .06);
  }
  if (!it.dyn) R.picked[it.id] = 1;
  removeItem(it);
  updateHud(true);
  return true;
}
function openChest(c) {
  if (c.open) return;
  c.open = true;
  R.opened[c.id] = 1;
  R.st.chests++;
  c.m.userData.lid.rotation.x = -1.3;
  const d = CHESTS[c.tier];
  let n = ri(d.n0, d.n1) + (cls() === 'scav' ? 1 : 0);
  const out = [];
  for (let i = 0; i < n; i++) out.push(pick(d.loot));
  if (Math.random() < d.sp + (cls() === 'scav' ? .1 : 0)) {
    const tot = d.special.reduce((a, b) => a + b[1], 0);
    let x = Math.random() * tot;
    for (const [k, w] of d.special) { x -= w; if (x <= 0) { out.push(k); break; } }
  }
  if (d.dia) for (let i = 0; i < ri(1, 3); i++) out.push('dia');
  out.forEach((k, i) => {
    const a = c.m.rotation.y + (i - (out.length - 1) / 2) * .5;
    addItem(k, c.x + Math.sin(a) * 1.6, c.z + Math.cos(a) * 1.6, null, true);
  });
  burst(c.x, 1, c.z, 0xfde047, 14, 4);
  sfx(600, .12); setTimeout(() => sfx(900, .15), 110); setTimeout(() => sfx(1300, .2), 220);
  toast('📦 ' + d.n + '를 열었어요! 아이템을 주워요');
}
let holdT = 0, holdKid = null;
function updateKids(dt) {
  for (const k of W.kids) {
    const u = k.m.userData;
    if (k.saved) {
      k.m.position.y = 0;
      k.m.rotation.y = Math.atan2(k.m.position.x, k.m.position.z) + Math.PI;
      u.legL.rotation.x = u.legR.rotation.x = -1.3;
      continue;
    }
    if (k.follow) {
      const kx = k.m.position.x, kz = k.m.position.z, d = dist2(kx, kz, P.x, P.z);
      if (d > 2.6) {
        const a = Math.atan2(P.x - kx, P.z - kz), sp = Math.min(d * 2, 11);
        k.m.position.x += Math.sin(a) * sp * dt;
        k.m.position.z += Math.cos(a) * sp * dt;
        k.m.rotation.y = a + Math.PI;
        const sw = Math.sin(P.t * 12) * .6;
        u.legL.rotation.x = sw; u.legR.rotation.x = -sw;
      } else u.legL.rotation.x = u.legR.rotation.x = 0;
      if (d > 60) { k.m.position.set(P.x + 2, 0, P.z + 2); }
      if (Math.hypot(k.m.position.x, k.m.position.z) < Math.max(10, safeR())) saveKid(k);
    } else {
      k.m.rotation.y += dt * .3;
      k.m.position.y = Math.abs(Math.sin(P.t * 2 + k.i)) * .1;
    }
  }
}
function saveKid(k) {
  k.follow = false;
  k.saved = true;
  R.kids[k.i] = 2;
  k.m.position.copy(kidSeat(k.i));
  S.kids++;
  const v = addDia(5);
  R.st.dia += v;
  award(10);
  banner(KIDS[k.i].em + ' ' + KIDS[k.i].n + ' 구출!', '#86efac', 3200);
  toast('💎 다이아 +' + v + ' · 모닥불이 활활 타올라요!', 3000);
  R.fire.fuel = FIRE_MAX[R.fire.lv];
  R.maxHp += 10;
  R.hp = R.maxHp;
  sfx(784, .2); setTimeout(() => sfx(988, .2), 150); setTimeout(() => sfx(1318, .35), 300);
  if (R.kids.every(x => x === 2)) {
    const b = addDia(30);
    banner('🎉 아이 4명을 모두 구했어요!', '#fde68a', 4000);
    toast('보너스 💎 +' + b, 3500);
  }
  saveNow();
  submitRank();
}

// 근처 상호작용 목록
let ctxList = [], ctxKey = '';
function findCtx() {
  const L = [];
  if (!R || !R.alive) return L;
  // 아이템
  let bi = null, bd = 2.6;
  for (const it of W.items) { const d = dist2(it.x, it.z, P.x, P.z); if (d < bd) { bd = d; bi = it; } }
  if (bi) L.push({ id: 'it' + bi.id, t: (bi.k.startsWith('tool:') || bi.k === 'dia' ? '✋ ' : '🎒 줍기: ') + itemName(bi.k), fn: () => pickup(bi) });
  // 모닥불
  const dc = Math.hypot(P.x, P.z);
  if (dc < 4.6) {
    const fuelN = R.bag.filter(k => IT[k].fuel).length, rawN = R.bag.filter(k => IT[k].cook).length;
    if (fuelN) L.push({ id: 'fire', t: '🔥 연료 넣기 (' + fuelN + ')', fn: feedFire, c: 'b3' });
    if (rawN) L.push({ id: 'cook', t: '🍗 고기 굽기 (' + rawN + ')', fn: cookFood });
  }
  // 제작대
  if (dist2(P.x, P.z, BENCH.x, BENCH.z) < 3.6) {
    const sN = R.bag.filter(k => IT[k].scrap && !IT[k].fuel).length;
    if (sN) L.push({ id: 'scrap', t: '⚙️ 고철 넣기 (' + sN + ')', fn: feedScrap, c: 'b2' });
    L.push({ id: 'craft', t: '🔨 제작대 열기', fn: () => openPanel('Craft'), c: 'b2' });
  }
  // 상자
  for (const c of W.chests) if (!c.open && dist2(c.x, c.z, P.x, P.z) < 2.8) { L.push({ id: 'ch' + c.id, t: '📦 ' + CHESTS[c.tier].n + ' 열기', fn: () => openChest(c) }); break; }
  // 덤불
  for (const b of W.bushes) {
    if (dist2(b.x, b.z, P.x, P.z) > 2.6 || !bushReady(b)) continue;
    L.push({ id: 'bu' + b.id, t: b.kind === 'carrot' ? '🥕 당근 뽑기' : '🫐 베리 따기', fn: () => harvest(b), c: 'b3' });
    break;
  }
  // 철창
  for (const k of W.kids) {
    if (k.saved || k.follow || !k.cage) continue;
    if (dist2(k.hx, k.hz, P.x, P.z) < 3.4) L.push({ id: 'kid' + k.i, t: '🔓 철창 열기 (꾹 누르기)', hold: k });
  }
  // 설치물
  for (const o of W.placed) {
    const p = o.p;
    if (dist2(p.x, p.z, P.x, P.z) > 2.8) continue;
    if (p.k === 'bed' && isNight()) L.push({ id: 'bed', t: R.slept === R.night ? '🛏️ 오늘 밤은 이미 잤어요' : '😴 잠자기 (밤 빨리 넘기기)', fn: sleep });
    if (p.k === 'rtrap' && p.full) L.push({ id: 'rt', t: '🥩 덫에서 고기 꺼내기', fn: () => { if (R.bag.length >= sackCap()) return toast('주머니가 가득 찼어요'); p.full = 0; p.t = 0; p.meat.visible = false; R.bag.push('morsel'); if (Math.random() < .3 && R.bag.length < sackCap()) R.bag.push('foot'); sfx(700, .06); updateHud(true); } });
    if (p.k === 'pot') L.push({ id: 'pot', t: '🍲 스튜 만들기', fn: makeStew });
  }
  return L.slice(0, 3);
}
function harvest(b) {
  const k = b.kind === 'carrot' ? 'carrot' : 'berry';
  const n = b.kind === 'carrot' ? 1 : 2;
  let got = 0;
  for (let i = 0; i < n; i++) if (R.bag.length < sackCap()) { R.bag.push(k); got++; }
  if (!got) return toast('주머니가 가득 찼어요');
  R.bushes[b.id] = R.clock;
  setBushVis(b);
  sfx(800, .06);
  toast(IT[k].em + ' ' + IT[k].n + ' +' + got);
  updateHud(true);
}
function makeStew() {
  const meat = ['csteak', 'cmorsel', 'steak', 'morsel'].find(k => R.bag.includes(k));
  const veg = ['carrot', 'berry', 'apple'].find(k => R.bag.includes(k));
  if (!meat || !veg) return toast('고기 1개 + 채소(당근·베리·사과) 1개가 필요해요');
  bagTake(meat); bagTake(veg);
  R.bag.push('stew');
  burst(W.placed.find(o => o.p.k === 'pot').p.x, 1.4, W.placed.find(o => o.p.k === 'pot').p.z, 0xfbbf24, 10, 3);
  sfx(500, .2); setTimeout(() => sfx(700, .2), 120);
  toast('🍲 맛있는 스튜 완성!');
  updateHud(true);
}
function sleep() {
  if (R.slept === R.night) return;
  if (!fireLit()) return toast('모닥불이 꺼져 있어서 잘 수 없어요');
  R.slept = R.night;
  P.sleep = 3;
  banner('💤 쿨쿨…', '#c7d2fe', 2500);
  R.pt = Math.max(R.pt, NIGHT_LEN - 12);
  R.hp = Math.min(R.maxHp, R.hp + 40);
  sfx(300, .6, 'sine', .05);
}

/* ---------------- 낮과 밤 ---------------- */
function updateTime(dt) {
  R.pt += dt * (P.sleep > 0 ? 1 : 1);
  if (R.phase === 'day' && R.pt >= DAY_LEN) {
    R.phase = 'night';
    R.pt = 0;
    const bm = bloodMoon();
    banner((bm ? '🩸 핏빛 달 · ' : '🌙 ') + '밤 ' + R.night, bm ? '#f87171' : '#c7d2fe', 3000);
    sfx(150, 1.2, 'sine', .08);
    if (!W.deer) spawnStalker(false);
    if (R.night >= 25 && !W.owl) spawnStalker(true);
    startRaid();
    moon.material = bm ? bloodMoonMat : moonMat;
  } else if (R.phase === 'night' && R.pt >= NIGHT_LEN) {
    // 새벽 — 밤 하나를 버텼어요
    const survived = R.night;
    R.phase = 'day';
    R.pt = 0;
    R.night++;
    removeStalkers();
    for (const m of W.mobs) if (m.raid) m.aggro = 0, m.raid = false;
    const v = addDia(1 + (survived % 5 === 0 ? 2 : 0));
    R.st.dia += v;
    if (survived > S.best) S.best = survived;
    award(survived % 5 === 0 ? 6 : 2);
    banner('☀️ ' + survived + '번째 밤을 버텼어요!', '#fde68a', 3200);
    toast('💎 다이아 +' + v + ' · 남은 밤 ' + Math.max(0, GOAL - survived), 2800);
    sfx(523, .2); setTimeout(() => sfx(659, .2), 140); setTimeout(() => sfx(784, .3), 280);
    saveNow();
    submitRank();
    if (survived >= GOAL) win();
  }
}
function updateSurvival(dt) {
  const L = LIGHTS[R.light];
  let hRate = 100 / 240;
  if (P.run && P.moving) hRate *= 1.4;
  R.hunger = Math.max(0, R.hunger - hRate * dt);
  if (R.hunger <= 0) { R.hp -= 2 * dt; if (Math.random() < dt * .3) toast('🍖 배가 너무 고파요! 음식을 먹어요'); }
  let regen = R.hunger > 50 ? .5 : 0;
  if (cls() === 'medic') regen *= 3;
  if (inSafe(P.x, P.z)) regen += .6;
  R.hp = Math.min(R.maxHp, R.hp + regen * dt);
  // 기력
  const stMax = cls() === 'ranger' ? 150 : 100;
  if (P.run && P.moving) R.stam = Math.max(0, R.stam - 20 * dt);
  else R.stam = Math.min(stMax, R.stam + 14 * dt);
  if (R.stam <= 0) P.run = false;
  // 손전등
  if (R.flash) { R.bat = Math.max(0, R.bat - dt); if (R.bat <= 0) { R.flash = false; toast('🔋 손전등 배터리가 다 됐어요'); } }
  else if (dist2(P.x, P.z, 0, 0) < 6 && fireLit()) R.bat = Math.min(L.bat, R.bat + 4 * dt);
  // 짙은 안개
  const r = Math.hypot(P.x, P.z);
  const inMist = r > fogR - 1;
  $('mist').style.opacity = inMist ? 1 : clamp((r - fogR + 14) / 14, 0, 1) * .5;
  if (inMist) {
    R.hp -= 8 * dt;
    P.x *= (fogR - 1.5) / r; P.z *= (fogR - 1.5) / r;
    if (Math.random() < dt * 2) toast('🌫️ 안개가 너무 짙어요! 모닥불 레벨을 올려야 더 멀리 갈 수 있어요');
  }
  // 불의 수호자: 주변 화염 피해
  if (cls() === 'guardian') for (const m of W.mobs) if (!m.dead && !m.def.passive && dist2(m.x, m.z, P.x, P.z) < 4) damageMob(m, 12 * dt, true);
  if (R.hp <= 0) die('굶주림');
}
function die(src) {
  if (!R.alive) return;
  // 침대 → 부활 토템 순서로 되살아나요
  const bed = W.placed.find(o => o.p.k === 'bed');
  if (bed && !R.bedUsed) {
    R.bedUsed = 1;
    R.hp = R.maxHp * .5;
    dropAll();
    P.x = bed.p.x + 1.5; P.z = bed.p.z;
    banner('🛏️ 침대에서 다시 일어났어요', '#c7d2fe');
    toast('주머니 아이템은 쓰러진 곳에 떨어졌어요 · 침대 부활은 한 번뿐이에요', 3500);
    return;
  }
  if (S.totems > 0) {
    S.totems--;
    R.hp = R.maxHp * .6;
    dropAll();
    P.x = 0; P.z = 6;
    banner('🪶 부활 토템 발동!', '#c4b5fd');
    toast('남은 부활 토템 ' + S.totems + '개', 3000);
    saveNow();
    return;
  }
  R.alive = false;
  R.hp = 0;
  endRun(false, src);
}
function win() {
  R.alive = false;
  S.wins++;
  const v = addDia(100);
  award(50);
  endRun(true, '', v);
}
function endRun(won, src, bonus) {
  const survived = won ? GOAL : R.night - 1;
  if (survived > S.best) S.best = survived;
  S.runs++;
  S.run = null;
  const st = R.st;
  saveNow();
  submitRank();
  sfx(won ? 784 : 160, .8, won ? 'sine' : 'sawtooth', .08);
  const kids = R.kids.filter(x => x === 2).length;
  showInfo(`<h2>${won ? '🏆 99번의 밤을 모두 버텼어요!' : '💀 쓰러졌어요…'}</h2>
    ${won ? '' : `<p style="text-align:center;opacity:.85">${esc(src || '')}에게 당했어요</p>`}
    <div class="stats"><span>🌙 버틴 밤 ${survived}</span><span>🧒 구한 아이 ${kids}/4</span><span>🏅 최고 ${S.best}밤</span></div>
    <div class="stats"><span>⚔️ 처치 ${st.kills}</span><span>🌲 벌목 ${st.chopped}</span><span>📦 상자 ${st.chests}</span><span>💎 이번 판 +${st.dia + (bonus || 0)}</span></div>
    <button class="btn g" id="toLobby">로비로</button>`);
  $('toLobby').onclick = () => { closeAll(); showLobby(); };
}

/* ---------------- 하늘 · 조명 ---------------- */
const C_DAY = new THREE.Color(0x8fb2c9), C_DUSK = new THREE.Color(0xd9875a), C_NIGHT = new THREE.Color(0x05070d), C_BLOOD = new THREE.Color(0x1a0405);
const cTmp = new THREE.Color();
function dayLight() {
  // 0 = 깊은 밤, 1 = 한낮
  if (!R) return 1;
  if (R.phase === 'day') {
    const k = R.pt / DAY_LEN;
    if (k < .08) return .35 + k / .08 * .65;
    if (k > .88) return 1 - (k - .88) / .12 * .7;
    return 1;
  }
  const k = R.pt / NIGHT_LEN;
  if (k < .1) return .3 - k / .1 * .3;
  if (k > .92) return (k - .92) / .08 * .35;
  return 0;
}
function updateSky() {
  const L = dayLight(), bm = isNight() && bloodMoon();
  if (L > .5) cTmp.copy(C_DUSK).lerp(C_DAY, (L - .5) * 2);
  else cTmp.copy(bm ? C_BLOOD : C_NIGHT).lerp(C_DUSK, L * 2);
  scene.background = cTmp;
  scene.fog.color.copy(cTmp);
  scene.fog.near = lerp(4, 35, L);
  scene.fog.far = lerp(46, 170, L) + (R && R.flash ? 8 : 0);
  hemi.intensity = lerp(.2, .95, L) + (flashT > 0 ? 2 : 0);
  sun.intensity = lerp(0, .85, L);
  sun.position.set(P.x + 40, 80, P.z + 20);
  sun.target.position.set(P.x, 0, P.z);
  stars.material.opacity = clamp(1 - L * 2.5, 0, 1);
  stars.position.set(P.x, 0, P.z);
  moon.position.set(P.x - 120, 160, P.z - 200);
  moon.visible = L < .4;
  fogWall.material.opacity = lerp(.92, .7, L);
  flashT = Math.max(0, flashT - .016);
}

/* ---------------- 이동 ---------------- */
const keys = {};
const joy = { id: -1, sx: 0, sy: 0, dx: 0, dy: 0 };
const look = { id: -1, x: 0, y: 0, x0: 0, y0: 0, t0: 0 };
function updatePlayer(dt) {
  P.t += dt;
  P.atkT = Math.max(0, P.atkT - dt);
  P.hurtT = Math.max(0, P.hurtT - dt);
  P.swing = Math.max(0, P.swing - dt);
  if (P.sleep > 0) P.sleep -= dt;
  let mx = 0, mz = 0;
  if (keys.KeyW || keys.ArrowUp) mz -= 1;
  if (keys.KeyS || keys.ArrowDown) mz += 1;
  if (keys.KeyA || keys.ArrowLeft) mx -= 1;
  if (keys.KeyD || keys.ArrowRight) mx += 1;
  mx += joy.dx; mz += joy.dy;
  if (keys.ShiftLeft || keys.ShiftRight) P.run = R.stam > 5;
  const busy = anyPanel() || !R.alive || P.sleep > 0;
  if ((mx || mz) && !busy) {
    const l = Math.hypot(mx, mz), nx = mx / Math.max(1, l), nz = mz / Math.max(1, l);
    const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
    const wx = nx * cy + nz * sy, wz = -nx * sy + nz * cy;
    let sp = (P.run && R.stam > 0 ? 11 : 7) * Math.min(1, l);
    if (cls() === 'ranger') sp *= 1.15;
    if (cls() === 'vampire' && isNight()) sp *= 1.1;
    if (R.hunger <= 0) sp *= .8;
    P.x += wx * sp * dt; P.z += wz * sp * dt;
    if (P.atkT <= 0 || !R.flash) P.face += angDiff(P.face, Math.atan2(wx, wz)) * Math.min(1, dt * 12);
    P.moving = true;
  } else {
    P.moving = false;
    // 가만히 있으면 카메라가 보는 쪽으로 (손전등·총 조준)
    if (!busy && (R.flash || R.hand === 'wep')) { const f = camFwd(); P.face += angDiff(P.face, Math.atan2(f.x, f.z)) * Math.min(1, dt * 5); }
  }
  // 점프
  P.vy -= 24 * dt;
  P.y += P.vy * dt;
  if (P.y <= 0) { P.y = 0; P.vy = 0; }
  collide(P, .45);
  // 아바타
  avatar.position.set(P.x, P.y, P.z);
  avatar.rotation.y = P.face + Math.PI;
  const u = avatar.userData;
  const sw = P.moving ? Math.sin(P.t * (P.run ? 15 : 10)) * .75 : 0;
  u.legL.rotation.x = sw; u.legR.rotation.x = -sw;
  u.armL.rotation.x = -sw * .7;
  u.armR.rotation.x = P.swing > 0 ? -2.2 + (1 - P.swing / .25) * 2.6 : (R.flash ? -1.2 : sw * .7);
  u.tool.rotation.x = P.swing > 0 ? -1 + P.swing * 3 : 0;
  avatar.rotation.z = P.sleep > 0 ? Math.PI / 2 : 0;
  // 손전등
  const L = LIGHTS[R.light];
  flash.intensity = R.flash ? 2.4 : 0;
  flash.distance = L.range * 1.3;
  flash.angle = L.ang + .1;
  flash.position.set(P.x + Math.sin(P.face) * .4, 1.5 + P.y, P.z + Math.cos(P.face) * .4);
  flash.target.position.set(P.x + Math.sin(P.face) * 10, .4, P.z + Math.cos(P.face) * 10);
}
function updateCamera() {
  const d = cam.dist, x = P.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * d, z = P.z + Math.cos(cam.yaw) * Math.cos(cam.pitch) * d;
  const y = 1.8 + Math.sin(cam.pitch) * d;
  camera.position.set(x, Math.max(.8, y + P.y), z);
  camera.lookAt(P.x, 1.6 + P.y, P.z);
}

/* ---------------- HUD ---------------- */
let hudT = 0;
function updateHud(force) {
  if (!R) return;
  updateHotbar();
  hudT -= .016;
  if (!force && hudT > 0) return;
  hudT = .12;
  const left = Math.ceil((R.phase === 'day' ? DAY_LEN : NIGHT_LEN) - R.pt);
  $('night').innerHTML = (R.phase === 'day' ? '☀️ ' + R.night + '일차 낮' : (bloodMoon() ? '🩸 밤 ' : '🌙 밤 ') + R.night) +
    `<small>${R.phase === 'day' ? '밤까지' : '새벽까지'} ${left}초 · 목표 ${GOAL}밤 · 💎 ${fmt(S.dia)}</small>`;
  const bar = (id, v, max) => { $(id).firstElementChild.style.width = clamp(v / max * 100, 0, 100) + '%'; };
  bar('hpB', R.hp, R.maxHp);
  bar('huB', R.hunger, 100);
  bar('stB', R.stam, cls() === 'ranger' ? 150 : 100);
  bar('fiB', R.fire.fuel, FIRE_MAX[R.fire.lv]);
  bar('batB', R.bat, LIGHTS[R.light].bat);
  $('fiB').lastElementChild.textContent = '🔥 모닥불 Lv.' + R.fire.lv + (fireLit() ? '' : ' (꺼짐!)');
  $('hpB').lastElementChild.textContent = '❤️ ' + Math.ceil(R.hp) + '/' + R.maxHp;
  const handTxt = R.hand === 'wep' && R.wep ? WEAPONS[R.wep].em + ' ' + WEAPONS[R.wep].n + (WEAPONS[R.wep].ammo ? ' · 탄 ' + R.ammo[WEAPONS[R.wep].ammo] : '') : AXES[R.axe].em + ' ' + AXES[R.axe].n;
  $('hand').textContent = '✋ ' + handTxt + ' · 🔦 ' + LIGHTS[R.light].n + ' · 🔨 Lv.' + R.bench.lv + ' (' + R.bench.pts + ')';
  const cnt = {};
  R.bag.forEach(k => { cnt[k] = (cnt[k] || 0) + 1; });
  $('sack').innerHTML = '🎒 ' + R.bag.length + '/' + sackCap() + ' ' + Object.keys(cnt).map(k => IT[k].em + (cnt[k] > 1 ? '×' + cnt[k] : '')).join(' ');
  $('cLight').classList.toggle('on', !!R.flash);
  $('cRun').classList.toggle('on', !!P.run);
  $('cAtk').textContent = R.hand === 'wep' && R.wep ? WEAPONS[R.wep].em : AXES[R.axe].em;
  $('mini').style.display = R.map ? 'block' : 'none';
  $('cross').style.display = R.hand === 'wep' && R.wep && !WEAPONS[R.wep].melee ? 'block' : 'none';
}
function updateUse() {
  const L = findCtx();
  const key = L.map(x => x.id + x.t).join('|');
  ctxList = L;
  if (key === ctxKey) return;
  ctxKey = key;
  const el = $('use');
  el.innerHTML = '';
  el.style.display = L.length ? 'flex' : 'none';
  L.forEach(c => {
    const b = document.createElement('button');
    b.textContent = c.t;
    if (c.c) b.className = c.c;
    if (c.hold) {
      const start = e => { e.preventDefault(); holdKid = c.hold; holdT = 0; };
      const stop = () => { holdKid = null; holdT = 0; $('prog').style.display = 'none'; };
      b.addEventListener('pointerdown', start);
      b.addEventListener('pointerup', stop);
      b.addEventListener('pointerleave', stop);
      b.addEventListener('pointercancel', stop);
    } else b.onclick = e => { e.stopPropagation(); c.fn(); ctxKey = ''; };
    el.appendChild(b);
  });
}
function updateHold(dt) {
  if (!holdKid) return;
  if (dist2(holdKid.hx, holdKid.hz, P.x, P.z) > 3.6) { holdKid = null; $('prog').style.display = 'none'; return; }
  holdT += dt;
  $('prog').style.display = 'block';
  $('prog').firstElementChild.style.width = clamp(holdT / 3 * 100, 0, 100) + '%';
  if (holdT >= 3) {
    const k = holdKid;
    holdKid = null;
    $('prog').style.display = 'none';
    scene.remove(k.cage);
    k.cage = null;
    k.follow = true;
    R.kids[k.i] = 1;
    sfx(660, .2); setTimeout(() => sfx(880, .25), 120);
    toast(KIDS[k.i].em + ' ' + KIDS[k.i].n + ': "고마워요! 모닥불까지 데려다주세요!"', 3200);
    ctxKey = '';
  }
}
// 미니맵
const mctx = $('mini').getContext('2d');
function drawMini() {
  if (!R || !R.map) return;
  const s = 130 / 600, cx = 65, cz = 65;
  mctx.clearRect(0, 0, 130, 130);
  mctx.fillStyle = '#0b1a0d';
  mctx.beginPath(); mctx.arc(cx, cz, 300 * s, 0, 6.28); mctx.fill();
  mctx.strokeStyle = '#7f1d1d'; mctx.lineWidth = 2;
  mctx.beginPath(); mctx.arc(cx, cz, fogR * s, 0, 6.28); mctx.stroke();
  mctx.fillStyle = '#f97316';
  mctx.beginPath(); mctx.arc(cx, cz, 3, 0, 6.28); mctx.fill();
  for (const c of W.chests) { if (c.open || Math.hypot(c.x, c.z) > fogR) continue; mctx.fillStyle = CHESTS[c.tier].col; mctx.fillRect(cx + c.x * s - 1.5, cz + c.z * s - 1.5, 3, 3); }
  for (const k of W.kids) { if (k.saved) continue; mctx.fillStyle = '#86efac'; mctx.font = '10px sans-serif'; mctx.fillText(KIDS[k.i].em, cx + k.hx * s - 5, cz + k.hz * s + 4); }
  mctx.save();
  mctx.translate(cx + P.x * s, cz + P.z * s);
  mctx.rotate(-P.face + Math.PI);
  mctx.fillStyle = '#fff';
  mctx.beginPath(); mctx.moveTo(0, -5); mctx.lineTo(4, 4); mctx.lineTo(-4, 4); mctx.fill();
  mctx.restore();
  if (W.deer && isNight()) { mctx.fillStyle = '#ef4444'; mctx.fillRect(cx + W.deer.x * s - 2, cz + W.deer.z * s - 2, 4, 4); }
}

/* ---------------- 창 (주머니 · 제작 · 메뉴) ---------------- */
function anyPanel() { return !!document.querySelector('.ov.on'); }
function closeAll() { document.querySelectorAll('.ov.on').forEach(o => { if (o.id !== 'lobby') o.classList.remove('on'); }); }
document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => closeAll(); });
function openPanel(n) {
  if (!R || !R.alive) return;
  closeAll();
  $('ov' + n).classList.add('on');
  if (n === 'Bag') renderBag();
  if (n === 'Craft') renderCraft();
  if (n === 'Menu') renderMenu();
}
function showInfo(html) {
  $('infoCard').innerHTML = html;
  $('ovInfo').classList.add('on');
}
let invSel = null;
function itemTags(d) { return [d.fuel ? '🔥연료 ' + d.fuel : '', d.scrap ? '⚙️고철 ' + d.scrap : '', d.food ? '🍖+' + d.food : '', d.heal ? '❤️+' + d.heal : '', d.bat ? '🔋충전' : '', d.cook ? '모닥불에 구울 수 있어요' : ''].filter(Boolean).join(' · '); }
function renderBag() {
  const cnt = {};
  R.bag.forEach(k => { cnt[k] = (cnt[k] || 0) + 1; });
  const cap = sackCap(), stacks = Object.keys(cnt);
  const cells = [];
  stacks.forEach(k => cells.push({ t: 'item', k, em: IT[k].em, n: cnt[k] }));
  const total = Math.max(cap, stacks.length);
  let h = `<p style="text-align:center;margin:0 0 6px">${SACKS[R.sack].n} · ${R.bag.length}/${cap}칸</p><div class="invGrid">`;
  for (let i = 0; i < total; i++) {
    const c = cells[i];
    const locked = i >= cap && !c;
    h += c ? `<button class="slot ${invSel && invSel.t === c.t && invSel.k === c.k ? 'sel' : ''}" data-s="item:${c.k}">${c.em}<b>${c.n > 1 ? c.n : ''}</b></button>` : `<div class="slot empty${locked ? ' lock' : ''}">${locked ? '🔒' : ''}</div>`;
  }
  h += '</div><h3>🧰 장비</h3><div class="invGrid eq">';
  const eqs = [{ t: 'axe', k: R.axe, em: AXES[R.axe].em }];
  R.weps.forEach(w => eqs.push({ t: 'wep', k: w, em: WEAPONS[w].em }));
  eqs.push({ t: 'light', k: R.light, em: '🔦' });
  eqs.forEach(c => {
    const on = (c.t === 'axe' && R.hand === 'axe') || (c.t === 'wep' && R.hand === 'wep' && R.wep === c.k);
    h += `<button class="slot ${on ? 'on' : ''} ${invSel && invSel.t === c.t && invSel.k === c.k ? 'sel' : ''}" data-s="${c.t}:${c.k}">${c.em}${on ? '<b>✋</b>' : ''}</button>`;
  });
  h += '</div><div id="invDet"></div>';
  h += `<p style="font-size:12px;opacity:.8;line-height:1.6">💡 통나무·석탄은 모닥불에, 고철은 제작대에 넣어요. 날고기는 모닥불에서 구워 먹어요. 1~7번 키(또는 왼쪽 아래 퀵슬롯)로 바로 쓸 수 있어요.</p>`;
  if (R.bag.length) h += '<button class="btn r" id="dropAllB">주머니 모두 비우기</button>';
  $('bagBody').innerHTML = h;
  $('bagBody').querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { const [t, k] = b.dataset.s.split(':'); invSel = { t, k }; renderBag(); }; });
  const det = $('invDet');
  if (invSel) {
    const { t, k } = invSel;
    if (t === 'item' && cnt[k]) {
      const d = IT[k], use = d.food ? '먹기' : d.heal ? '치료' : d.bat ? '충전' : d.ammo ? '장전' : d.plant ? '심기' : '';
      det.innerHTML = `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${d.n} ×${cnt[k]}</b><small>${itemTags(d) || '재료'}</small></div>${use ? `<button class="eq" data-use="${k}">${use}</button>` : ''}<button class="dis" data-drop="${k}">버리기</button></div>`;
    } else if (t === 'wep' && WEAPONS[k]) {
      const d = WEAPONS[k];
      det.innerHTML = `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${d.n}</b><small>공격 ${d.dmg} · 사거리 ${d.range}m${d.ammo ? ' · 탄약 ' + R.ammo[d.ammo] : ''}</small></div><button class="eq" data-wep="${k}">들기</button></div>`;
    } else if (t === 'axe') det.innerHTML = `<div class="row"><div class="em">${AXES[R.axe].em}</div><div class="tx"><b>${AXES[R.axe].n}</b><small>공격 ${AXES[R.axe].dmg} · 벌목 ${AXES[R.axe].chop}</small></div><button class="eq" data-axe="1">들기</button></div>`;
    else if (t === 'light') det.innerHTML = `<div class="row"><div class="em">🔦</div><div class="tx"><b>${LIGHTS[R.light].n}</b><small>사거리 ${LIGHTS[R.light].range}m · 배터리 ${Math.ceil(R.bat)}/${LIGHTS[R.light].bat}초</small></div></div>`;
    else det.innerHTML = '';
  } else det.innerHTML = '<p style="text-align:center;opacity:.7;font-size:12px">칸을 눌러 자세히 봐요</p>';
  $('bagBody').querySelectorAll('[data-use]').forEach(b => { b.onclick = () => useItem(b.dataset.use); });
  $('bagBody').querySelectorAll('[data-drop]').forEach(b => { b.onclick = () => dropItem(b.dataset.drop); });
  $('bagBody').querySelectorAll('[data-wep]').forEach(b => { b.onclick = () => { R.wep = b.dataset.wep; R.hand = 'wep'; setToolMesh(); updateHud(true); renderBag(); }; });
  $('bagBody').querySelectorAll('[data-axe]').forEach(b => { b.onclick = () => { R.hand = 'axe'; setToolMesh(); updateHud(true); renderBag(); }; });
  const da = $('dropAllB');
  if (da) da.onclick = () => { dropAll(); renderBag(); };
}
/* 퀵슬롯 (왼쪽 아래) */
let hotSig = '', hotList = [];
function updateHotbar() {
  if (!R) return;
  const list = [{ t: 'axe', em: AXES[R.axe].em, on: R.hand === 'axe' }];
  R.weps.forEach(w => list.push({ t: 'wep', k: w, em: WEAPONS[w].em, on: R.hand === 'wep' && R.wep === w }));
  const cnt = {};
  R.bag.forEach(k => { const d = IT[k]; if (d.food || d.heal || d.bat || d.ammo || d.plant) cnt[k] = (cnt[k] || 0) + 1; });
  Object.keys(cnt).forEach(k => list.push({ t: 'item', k, em: IT[k].em, n: cnt[k] }));
  hotList = list.slice(0, 9);
  const sig = hotList.map(c => c.t + (c.k || '') + (c.n || '') + (c.on ? '*' : '')).join('|');
  if (sig === hotSig) return;
  hotSig = sig;
  const el = $('hotbar');
  el.innerHTML = hotList.map((c, i) => `<button class="${c.on ? 'on' : ''}" data-h="${i}"><i>${i + 1}</i>${c.em}${c.n > 1 ? '<b>' + c.n + '</b>' : ''}</button>`).join('');
  el.querySelectorAll('button').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); hotUse(+b.dataset.h); }); });
}
function hotUse(i) {
  const c = hotList[i];
  if (!c || !R || !R.alive || anyPanel()) return;
  if (c.t === 'axe') R.hand = 'axe';
  else if (c.t === 'wep') { R.wep = c.k; R.hand = 'wep'; }
  else { useItem(c.k); hotSig = ''; return; }
  setToolMesh(); sfx(600, .05); updateHud(true); hotSig = '';
}
function renderCraft() {
  if (!$('ovCraft').classList.contains('on')) return;
  const near = dist2(P.x, P.z, BENCH.x, BENCH.z) < 4;
  const lv = R.bench.lv;
  let h = `<div class="stats"><span>🔨 제작대 Lv.${lv}</span><span>⚙️ 고철 점수 ${R.bench.pts}</span></div>`;
  if (!near) h += '<p style="text-align:center;color:#fca5a5">제작대 가까이 가야 만들 수 있어요</p>';
  if (lv < 5) h += `<div class="row"><div class="em">⬆️</div><div class="tx"><b>제작대 레벨 ${lv + 1}로 강화</b><small>고철 점수 ${BENCH_UP[lv + 1]} 필요 · 더 좋은 물건을 만들 수 있어요</small></div><button id="benchUp" class="${near && R.bench.pts >= BENCH_UP[lv + 1] ? '' : 'dis'}">강화</button></div>`;
  for (let l = 1; l <= 5; l++) {
    h += `<h3>레벨 ${l} ${l > lv ? '🔒' : ''}</h3>`;
    RECIPES.filter(r => r.lv === l).forEach(r => {
      let owned = false;
      if (r.k === 'once') owned = !!R.map;
      if (r.k === 'sack') owned = R.sack >= r.v;
      if (r.k === 'axe') owned = R.axe >= r.v;
      if (r.k === 'light') owned = R.light >= r.v;
      if (r.k === 'weapon') owned = R.weps.includes(r.v);
      const ok = near && !owned && lv >= r.lv && R.bench.pts >= r.c;
      h += `<div class="row" style="${lv >= r.lv ? '' : 'opacity:.5'}"><div class="em">${r.em}</div><div class="tx"><b>${r.n}</b><small>${r.t}</small></div>${owned ? '<button class="dis">보유</button>' : `<button data-craft="${r.id}" class="${ok ? '' : 'dis'}">⚙️ ${r.c}</button>`}</div>`;
    });
  }
  $('craftBody').innerHTML = h;
  const bu = $('benchUp');
  if (bu) bu.onclick = () => { if (near) upgradeBench(); };
  $('craftBody').querySelectorAll('[data-craft]').forEach(b => { b.onclick = () => { if (!near) return toast('제작대 가까이 가요'); craft(b.dataset.craft); }; });
}
function renderMenu() {
  const kids = R.kids.map((k, i) => `${KIDS[i].em} ${KIDS[i].n}: ${k === 2 ? '✅ 구출' : k === 1 ? '🚶 데려가는 중' : '🔒 ' + KIDS[i].den + ' (약 ' + KIDS[i].dist + 'm)'}`).join('<br>');
  $('menuBody').innerHTML = `
    <div class="stats"><span>🌙 밤 ${R.night}/${GOAL}</span><span>🔥 모닥불 Lv.${R.fire.lv}</span><span>🌫️ 탐험 반경 ${FIRE_FOG[R.fire.lv]}m</span></div>
    <h3>🧒 잃어버린 아이들</h3><p style="font-size:13px;line-height:1.7;margin:0">${kids}</p>
    <h3>📖 살아남는 법</h3>
    <p style="font-size:13px;line-height:1.7;margin:0">
    🪓 나무를 베어 통나무를 주머니에 담고 모닥불에 넣어요. 불이 커지면(레벨업) 안개가 걷혀 더 멀리 갈 수 있어요.<br>
    ⚙️ 고철(볼트·철판·라디오 등)을 제작대에 넣어 점수를 모으고 침대·덫·도구를 만들어요.<br>
    🦌 밤에는 사슴 괴물이 다가와요. 손전등(🔦)으로 비추면 놀라서 도망가요. 모닥불 빛 안은 안전해요.<br>
    🔴 2번째 밤부터 컬트 신도가 캠프로 쳐들어와요. 모닥불 연료를 빼앗으니 막아요!<br>
    🧒 숲 곳곳의 굴에 갇힌 아이 4명을 구하면 다이아와 최대 체력이 늘어요.<br>
    ⌨️ 이동 WASD · 공격 클릭 · 줍기 E · 손전등 F · 달리기 Shift · 점프 Space · 무기 바꾸기 Q · 먹기 R · 주머니 B · 제작 C</p>
    <button class="btn y" id="mSave">💾 저장하고 로비로</button>
    <button class="btn r" id="mGiveUp">🏳️ 이번 판 포기하기</button>`;
  $('mSave').onclick = () => { saveNow(); closeAll(); showLobby(); };
  $('mGiveUp').onclick = () => {
    showInfo(`<h2>정말 포기할까요?</h2><p style="text-align:center">지금까지 버틴 밤(${R.night - 1})은 기록돼요.</p><button class="btn r" id="gyes">포기하기</button><button class="btn" id="gno">계속하기</button>`);
    $('gyes').onclick = () => { $('ovInfo').classList.remove('on'); closeAll(); R.alive = false; endRun(false, '포기'); };
    $('gno').onclick = () => $('ovInfo').classList.remove('on');
  };
}

/* ---------------- 로비 ---------------- */
let lobbyTab = 'play';
function showLobby() {
  if (window.F99Room) F99Room.onLobby();
  R && (R.alive = R.alive && false);
  R = null;
  disposeWorld();
  enterHub();
}
function renderLobby() {
  const tabs = [['play', '🔥 시작'], ['cls', '🧑 클래스'], ['rb', '💎 R$ 상점'], ['rank', '🏆 순위'], ['help', '❓ 방법']];
  let h = `<div class="logo">🌲 99일의 밤 🌲</div><div class="sub">99 Nights in the Forest · 숲에서 99번의 밤을 버텨요</div>
    <div class="stats"><span>🏅 최고 ${S.best}밤</span><span>🧒 구한 아이 ${S.kids}</span><span>💎 ${fmt(S.dia)}</span><span>🪶 토템 ${S.totems}</span>${inFrame ? `<span>💠 R$ ${RBADMIN ? '∞' : fmt(RB)}</span>` : ''}</div>
    <div class="tabs">${tabs.map(([k, n]) => `<button data-lt="${k}" class="${k === lobbyTab ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (lobbyTab === 'play') {
    const c = CLASSES.find(x => x.id === S.sel) || CLASSES[0];
    h += `<div class="row"><div class="em">${c.em}</div><div class="tx"><b>선택한 클래스: ${c.n}</b><small>${c.d}</small></div><button class="eq" data-lt="cls">바꾸기</button></div>`;
    if (S.run) h += `<button class="btn g" id="lCont">▶ 이어하기 (밤 ${S.run.night} · ${S.run.phase === 'day' ? '낮' : '밤'})</button>`;
    h += `<button class="btn ${S.run ? 'y' : 'g'}" id="lNew">🔥 새 게임 시작</button>`;
    if (S.run) h += '<p style="text-align:center;font-size:12px;opacity:.75">새 게임을 시작하면 지금 진행 중인 판은 사라져요</p>';
    const perks = RBSHOP.filter(x => x.k === 'perk' && S.perk[x.id]);
    if (perks.length) h += `<p style="font-size:12px;opacity:.85;text-align:center">♾️ 적용 중: ${perks.map(p => p.n).join(' · ')}</p>`;
  } else if (lobbyTab === 'cls') {
    h += '<div class="grid">' + CLASSES.map(c => {
      const own = !!S.cls[c.id], on = S.sel === c.id;
      const pr = own ? `<span class="pr ok">${on ? '선택됨' : '보유'}</span>` : c.rb ? `<span class="pr rb">R$ ${c.rb}</span>` : `<span class="pr">💎 ${c.dia}</span>`;
      return `<div class="cls ${on ? 'on' : ''}" data-cls="${c.id}"><div class="e">${c.em}</div><b>${c.n}</b>${c.d}<br>${pr}</div>`;
    }).join('') + '</div><p style="text-align:center;font-size:12px;opacity:.8">💎 다이아는 밤을 버티거나 아이를 구하고, 금 상자에서 얻어요</p>';
  } else if (lobbyTab === 'rb') {
    h += `<p style="text-align:center;font-size:12px;opacity:.85">${inFrame ? '로벅스로만 살 수 있는 상품이에요' : '사블록스에서 접속해야 살 수 있어요'}</p>`;
    let g = '';
    RBSHOP.forEach(it => {
      if (it.g !== g) { g = it.g; h += `<h3>${g}</h3>`; }
      const own = it.k === 'perk' && S.perk[it.id];
      h += `<div class="row"><div class="tx"><b>${it.n}</b><small>${it.t}${it.k === 'totem' ? ' · 보유 ' + S.totems : ''}</small></div>${own ? '<button class="dis">보유</button>' : `<button class="rb" data-rb="${it.id}">R$ ${it.rb}</button>`}</div>`;
    });
  } else if (lobbyTab === 'rank') {
    h += '<div id="rankBody"><p style="text-align:center;opacity:.8">불러오는 중…</p></div>';
  } else {
    h += `<p style="font-size:13px;line-height:1.8">
      🔥 <b>모닥불</b>이 꺼지지 않게 통나무·석탄·연료통을 넣어요. 연료를 많이 넣으면 모닥불 레벨이 올라 <b>짙은 안개</b>가 걷혀요.<br>
      🦌 <b>사슴 괴물</b>은 죽지 않아요. 손전등으로 비추면 놀라서 도망가요. 모닥불 빛 안에는 들어오지 못해요.<br>
      🦉 25번째 밤부터는 하늘을 나는 <b>올빼미</b>도 나타나요.<br>
      🐺 늑대·알파 늑대·곰은 밤에 더 사나워져요. 🔴 컬트 신도는 캠프를 습격해요.<br>
      🩸 10번째 밤마다 <b>핏빛 달</b>이 떠서 몬스터가 두 배가 돼요.<br>
      📦 상자는 멀리 갈수록 좋아져요 (나무 → 철 → 금). 금 상자에는 다이아가 들어 있어요.<br>
      🧒 갇힌 아이 4명을 모닥불까지 데려오면 큰 보상을 받아요.<br>
      🛏️ 침대를 만들면 밤을 빨리 넘기고, 쓰러지면 한 번 다시 일어날 수 있어요.</p>`;
  }
  if (LB.on) h += '<button class="btn" id="lClose">✖ 닫고 로비 돌아다니기</button>';
  $('lobbyCard').innerHTML = h;
  if ($('lClose')) $('lClose').onclick = () => { $('lobby').classList.remove('on'); };
  const q = s => $('lobbyCard').querySelectorAll(s);
  q('[data-lt]').forEach(b => { b.onclick = () => { lobbyTab = b.dataset.lt; renderLobby(); if (lobbyTab === 'rank') requestRank(); }; });
  const lc = $('lCont');
  if (lc) lc.onclick = () => startRun(true);
  const ln = $('lNew');
  if (ln) ln.onclick = () => startRun(false);
  q('[data-cls]').forEach(b => { b.onclick = () => clsClick(b.dataset.cls); });
  q('[data-rb]').forEach(b => { b.onclick = () => rbBuy(b.dataset.rb); });
}
function clsClick(id) {
  const c = CLASSES.find(x => x.id === id);
  if (S.cls[id]) { S.sel = id; saveNow(); renderLobby(); return; }
  if (c.rb) return rbBuy('cls:' + id);
  if (S.dia < c.dia) return toast('💎 다이아가 부족해요 (' + c.dia + ' 필요)');
  S.dia -= c.dia;
  S.cls[id] = 1;
  S.sel = id;
  sfx(900, .2); setTimeout(() => sfx(1200, .25), 120);
  toast(c.em + ' ' + c.n + ' 클래스를 얻었어요!');
  saveNow();
  renderLobby();
}
function requestRank() {
  if (!inFrame) { const el = $('rankBody'); if (el) el.innerHTML = '<p style="text-align:center;opacity:.8">사블록스에서 접속하면 순위를 볼 수 있어요</p>'; return; }
  try { parent.postMessage({ type: 'sablox-rank-request', game: 'forest99', name: user && user.name, stats: rankStats() }, '*'); } catch (e) { /* 무시 */ }
}

/* ---------------- 로벅스 결제 ---------------- */
const rbPend = {};
let rbSeq = 0;
function rbBuy(id) {
  let it = RBSHOP.find(x => x.id === id), price, apply;
  if (id.startsWith('cls:')) {
    const c = CLASSES.find(x => x.id === id.slice(4));
    price = c.rb;
    apply = () => { S.cls[c.id] = 1; S.sel = c.id; toast(c.em + ' ' + c.n + ' 클래스 구매!'); };
  } else if (it) {
    price = it.rb;
    apply = () => {
      if (it.k === 'dia') S.dia += it.v;
      else if (it.k === 'totem') S.totems++;
      else if (it.k === 'perk') S.perk[it.id] = 1;
      toast('💎 구매 완료! ' + it.n);
    };
    if (it.k === 'perk' && S.perk[it.id]) return;
  } else return;
  if (!inFrame) return toast('로벅스 상품은 사블록스에서 접속해야 살 수 있어요');
  if (!RBADMIN && RB < price) return toast('로벅스가 부족해요 (R$ ' + price + ' 필요)');
  const rq = ++rbSeq;
  rbPend[rq] = { apply, t: setTimeout(() => { if (rbPend[rq]) { delete rbPend[rq]; toast('응답이 없어요. 다시 시도해 주세요'); } }, 8000) };
  try { parent.postMessage({ type: 'sablox-spend', game: 'forest99', item: id, amount: price, reqId: rq }, '*'); } catch (e) { toast('결제 실패'); }
}


/* ---------------- 3D 로비 (텔레포터) ---------------- */
const HX = 3000, HZ = 3000, HUB_R = 38;
const LB = { on: false, g: null, tele: 0, t: 0, flames: [], rings: [], portal: null, beam: null, going: false };
function buildHub() {
  const g = new THREE.Group();
  g.position.set(HX, 0, HZ);
  scene.add(g);
  LB.g = g;
  mesh(CYL, mat('#3f6b35'), HUB_R * 2 + 30, .2, HUB_R * 2 + 30, 0, -.15, 0, g);
  mesh(CYL, mat('#78716c'), 30, .3, 30, 0, 0, 0, g);
  mesh(CYL, mat('#a8a29e'), 20, .35, 20, 0, 0, 0, g);
  // 횃불
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, x = Math.cos(a) * 13, z = Math.sin(a) * 13;
    mesh(BOX, mat('#57534e'), .3, 2.2, .3, x, 1.1, z, g);
    const f = mesh(SPH, basic('#fb923c'), .6, .8, .6, x, 2.4, z, g);
    LB.flames.push(f);
  }
  // 모닥불
  mesh(CYL, mat('#44403c'), 3.2, .4, 3.2, -8, .2, 4, g);
  for (let i = 0; i < 4; i++) mesh(BOX, mat('#78350f'), .3, .3, 2, -8 + Math.cos(i * 1.57) * .5, .5, 4 + Math.sin(i * 1.57) * .5, g).rotation.y = i * .8;
  const bf = mesh(SPH, basic('#f97316'), 1.1, 1.6, 1.1, -8, 1.1, 4, g); LB.flames.push(bf);
  const pl = new THREE.PointLight(0xff8a3c, 1.4, 22); pl.position.set(-8, 2, 4); g.add(pl);
  // 텔레포터
  const px = 0, pz = -9;
  mesh(CYL, mat('#334155'), 7, .5, 7, px, .25, pz, g);
  mesh(CYL, basic('#38bdf8', { transparent: true, opacity: .5 }), 6, .06, 6, px, .53, pz, g);
  for (const sx of [-1, 1]) mesh(BOX, mat('#475569'), .9, 6, .9, px + sx * 2.8, 3, pz, g);
  mesh(BOX, mat('#475569'), 6.6, .9, .9, px, 6.2, pz, g);
  mesh(BOX, mat('#7dd3fc'), .5, .5, .5, px, 6.9, pz, g).rotation.set(.8, .8, 0);
  LB.portal = mesh(new THREE.CircleGeometry(2.6, 28), new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: .75, side: THREE.DoubleSide }), 1, 1, 1, px, 3.1, pz, g);
  for (let i = 0; i < 2; i++) { const r = mesh(new THREE.TorusGeometry(2.6 - i * .7, .12, 8, 32), basic(i ? '#c4b5fd' : '#e0f2fe'), 1, 1, 1, px, 3.1, pz + .05, g); LB.rings.push(r); }
  LB.beam = mesh(CYL, basic('#67e8f9', { transparent: true, opacity: .18 }), 5, 30, 5, px, 15, pz, g);
  const pl2 = new THREE.PointLight(0x67e8f9, 1.2, 18); pl2.position.set(px, 3, pz + 2); g.add(pl2);
  const lb = label('🌀 텔레포터 → 숲으로', '#a5f3fc', 5.2); lb.position.set(px, 7.8, pz); g.add(lb);
  // 안내판 (메뉴)
  mesh(BOX, mat('#78350f'), .3, 2, .3, 9, 1, 5, g);
  mesh(BOX, mat('#a16207'), 3.2, 1.6, .25, 9, 2.4, 5, g);
  const kb = label('📋 메뉴 · 클래스·상점·순위', '#fde68a', 4); kb.position.set(9, 4, 5); g.add(kb);
  LB.kiosk = { x: HX + 9, z: HZ + 5 };
  // 노란 방 만들기 구역: 안에 들어가면 방을 만들거나 참가할 수 있어요
  const zx = 15, zz = -17, zw = 9, zd = 6;
  LB.zone = { x: HX + zx, z: HZ + zz, hw: zw / 2, hd: zd / 2 };
  LB.zoneFill = mesh(BOX, basic('#fde047', { transparent: true, opacity: .28 }), zw, .05, zd, zx, .07, zz, g);
  for (const sz of [-1, 1]) mesh(BOX, basic('#facc15'), zw + .3, .08, .3, zx, .09, zz + sz * zd / 2, g);
  for (const sx of [-1, 1]) mesh(BOX, basic('#facc15'), .3, .08, zd, zx + sx * zw / 2, .09, zz, g);
  const zl = label('🏠 방 만들기 · 참가 (최대 5명)', '#fde047', 5.6); zl.position.set(zx, 3.2, zz); g.add(zl);
  const zl2 = label('노란 구역에 들어가요', '#fef9c3', 4); zl2.position.set(zx, 2.3, zz); g.add(zl2);
  // 나무
  const rng = mulberry(77);
  for (let i = 0; i < 40; i++) {
    const a = rng() * 6.28, r = 20 + rng() * 17, x = Math.cos(a) * r, z = Math.sin(a) * r, s = .8 + rng() * .7;
    mesh(CYL, mat('#5b3a1e'), .6 * s, 3 * s, .6 * s, x, 1.5 * s, z, g);
    mesh(new THREE.ConeGeometry(1.8, 4.5, 8), mat(rng() < .5 ? '#1f5130' : '#2a6a3c'), s, s, s, x, 5 * s, z, g);
  }
  // 둘레 바위 울타리
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; mesh(BOX, mat('#78716c'), 1.6, 1, 1.2, Math.cos(a) * HUB_R, .5, Math.sin(a) * HUB_R, g).rotation.y = -a; }
}
function enterHub() {
  if (!LB.g) buildHub();
  LB.g.visible = true; LB.on = true; LB.tele = 0; LB.going = false;
  document.body.classList.add('inlobby');
  P.x = HX + 2; P.z = HZ + 7; P.y = 0; P.vy = 0; P.face = Math.PI; P.sleep = 0;
  avatar.visible = true; avatar.rotation.z = 0; avatar.position.set(P.x, 0, P.z);
  cam.yaw = 0; cam.pitch = .38; cam.dist = 11;
  scene.background.set(0x20304a); scene.fog.color.set(0x20304a); scene.fog.near = 40; scene.fog.far = 130;
  flash.intensity = 0;
  closeAll(); $('lobby').classList.remove('on');
  toast('🌀 텔레포터에 걸어 들어가면 숲으로 출발해요!', 3500);
}
function leaveHub() {
  LB.on = false; LB.going = false;
  if (LB.g) LB.g.visible = false;
  document.body.classList.remove('inlobby');
  $('fade').style.opacity = 0;
}
function openLobbyMenu() { lobbyTab = lobbyTab || 'play'; $('lobby').classList.add('on'); renderLobby(); }
function updateLobby(dt) {
  LB.t += dt;
  P.t += dt;
  const busy = anyPanel() || LB.going;
  let mx = 0, mz = 0;
  if (keys.KeyW || keys.ArrowUp) mz -= 1;
  if (keys.KeyS || keys.ArrowDown) mz += 1;
  if (keys.KeyA || keys.ArrowLeft) mx -= 1;
  if (keys.KeyD || keys.ArrowRight) mx += 1;
  mx += joy.dx; mz += joy.dy;
  if ((mx || mz) && !busy) {
    const l = Math.hypot(mx, mz), nx = mx / Math.max(1, l), nz = mz / Math.max(1, l);
    const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
    const wx = nx * cy + nz * sy, wz = -nx * sy + nz * cy, sp = (keys.ShiftLeft ? 11 : 8) * Math.min(1, l);
    P.x += wx * sp * dt; P.z += wz * sp * dt;
    P.face += angDiff(P.face, Math.atan2(wx, wz)) * Math.min(1, dt * 12);
    P.moving = true;
  } else P.moving = false;
  const dx = P.x - HX, dz = P.z - HZ, r = Math.hypot(dx, dz);
  if (r > HUB_R - 2) { P.x = HX + dx / r * (HUB_R - 2); P.z = HZ + dz / r * (HUB_R - 2); }
  if (keys.Space && P.y <= 0 && !busy) P.vy = 8.5;
  P.vy -= 24 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; }
  avatar.position.set(P.x, P.y, P.z);
  avatar.rotation.y = P.face + Math.PI;
  const u = avatar.userData, sw = P.moving ? Math.sin(P.t * 10) * .75 : 0;
  u.legL.rotation.x = sw; u.legR.rotation.x = -sw; u.armL.rotation.x = -sw * .7; u.armR.rotation.x = sw * .7;
  // 불꽃·포털 효과
  LB.flames.forEach((f, i) => { const k = 1 + Math.sin(LB.t * 9 + i * 2) * .18; f.scale.y = (i === LB.flames.length - 1 ? 1.6 : .8) * k; });
  const boost = 1 + LB.tele * 3;
  LB.portal.rotation.z += dt * 1.5 * boost;
  LB.rings[0].rotation.z += dt * 2 * boost; LB.rings[1].rotation.z -= dt * 3 * boost;
  LB.portal.material.opacity = .65 + Math.sin(LB.t * 4) * .15 + LB.tele * .3;
  LB.beam.material.opacity = .15 + Math.sin(LB.t * 3) * .05 + LB.tele * .35;
  // 텔레포터에 들어갔는지
  const pd = Math.hypot(P.x - HX, P.z - (HZ - 9));
  if (!busy && pd < 2.4) {
    LB.tele += dt / 1.4;
    if (LB.tele > .15 && Math.random() < .2) sfx(500 + LB.tele * 900, .08, 'sine', .04);
    $('fade').style.opacity = clamp(LB.tele - .4, 0, 1);
    if (LB.tele >= 1) teleportGo();
  } else if (!LB.going) { LB.tele = Math.max(0, LB.tele - dt * 2); $('fade').style.opacity = clamp(LB.tele - .4, 0, 1); }
  // 안내판
  if (LB.kiosk && !busy && Math.hypot(P.x - LB.kiosk.x, P.z - LB.kiosk.z) < 2.4 && !LB.kioskCd) { LB.kioskCd = 1; openLobbyMenu(); }
  if (LB.kiosk && Math.hypot(P.x - LB.kiosk.x, P.z - LB.kiosk.z) > 3.6) LB.kioskCd = 0;
  // 노란 방 구역
  if (LB.zone) {
    const inZ = Math.abs(P.x - LB.zone.x) < LB.zone.hw && Math.abs(P.z - LB.zone.z) < LB.zone.hd;
    LB.zoneFill.material.opacity = .22 + Math.sin(LB.t * 3) * .08 + (inZ ? .15 : 0);
    if (inZ && !busy && !LB.zoneCd && window.F99Room) { LB.zoneCd = 1; F99Room.open(); }
    if (!inZ) LB.zoneCd = 0;
  }
  drawFire(P.t);
  updateCamera();
}
function teleportGo() {
  if (window.SBXNet && SBXNet.room) SBXNet.leave();
  LB.going = true;
  sfx(1200, .4, 'triangle', .06); setTimeout(() => sfx(1700, .5, 'sine', .05), 120);
  if (S.run) {
    // 이어할지 새로 할지 고르기
    LB.going = false; LB.tele = 0; $('fade').style.opacity = 0;
    P.z = HZ - 4;
    lobbyTab = 'play'; openLobbyMenu();
    toast('이어하기 / 새 게임을 골라요');
    return;
  }
  $('fade').style.opacity = 1;
  setTimeout(() => startRun(false), 500);
}

/* ---------------- 시작 ---------------- */
let ready = false;
function startRun(cont, roomSeed) {
  ac = ac || null;
  if (cont && S.run) {
    R = S.run;
    R.alive = true;
    // 이전 버전 저장 보정
    R.ammo = R.ammo || { rev: 0, rifle: 0, fuelAmmo: 0 };
    R.st = R.st || { kills: 0, chopped: 0, eaten: 0, chests: 0, dia: 0 };
  } else {
    R = newRun(S.sel);
    if (roomSeed) R.seed = roomSeed;
    S.run = null;
  }
  if (window.F99Room && !F99Room.run) F99Room.onRunStart(false);
  buildWorld(R.seed);
  P.x = R.px; P.z = R.pz; P.y = 0; P.vy = 0; P.face = Math.PI; P.sleep = 0;
  cam.yaw = Math.atan2(P.x, P.z);
  fogR = fogRShow = FIRE_FOG[R.fire.lv];
  moon.material = isNight() && bloodMoon() ? bloodMoonMat : moonMat;
  if (isNight()) spawnStalker(false), R.night >= 25 && spawnStalker(true);
  syncBench();
  setToolMesh();
  $('lobby').classList.remove('on');
  leaveHub();
  ctxKey = '';
  updateHud(true);
  banner(isNight() ? '🌙 밤 ' + R.night : '☀️ ' + R.night + '일차', '#fff');
  if (!cont) toast('🪓 나무를 베어 통나무를 모닥불에 넣고, 밤을 버텨요!', 3500);
  saveNow();
}

/* ---------------- 메시지 (사블록스) ---------------- */
window.addEventListener('message', e => {
  const d = e.data || {};
  if (inFrame && e.source !== parent) return;
  if (d.type === 'sablox-mp-event') { if (d.ev && window.F99Room && F99Room.accept(d.from)) onFireShared(d.ev); return; }
  if (d.type === 'sablox-init') {
    user = d.user || null;
    RB = d.robux | 0;
    RBADMIN = !!(user && user.isAdmin);
    S = mergeMeta(d.save);
    if (d.avatar) applyAvatar(d.avatar);
    boot();
  } else if (d.type === 'sablox-avatar') applyAvatar(d.avatar);
  else if (d.type === 'sablox-robux') { RB = d.balance | 0; if (d.admin) RBADMIN = true; if ($('lobby').classList.contains('on')) renderLobby(); }
  else if (d.type === 'sablox-flush') saveNow();
  else if (d.type === 'sablox-respawn') { if (R && R.alive) { P.x = 0; P.z = 6; toast('캠프로 돌아왔어요'); } }
  else if (d.type === 'sablox-spend-result') {
    const p = rbPend[d.reqId];
    if (!p) return;
    clearTimeout(p.t);
    delete rbPend[d.reqId];
    if (!d.ok) return toast(d.error === 'not enough' ? '로벅스가 부족해요' : '결제 실패: ' + d.error);
    RB = d.balance | 0;
    if (d.admin) RBADMIN = true;
    p.apply();
    sfx(1500, .25); setTimeout(() => sfx(1900, .3), 100);
    saveNow();
    if ($('lobby').classList.contains('on')) renderLobby();
  } else if (d.type === 'sablox-rank' && d.game === 'forest99') {
    const el = $('rankBody');
    if (!el) return;
    const rows = d.rows || [];
    el.innerHTML = rows.length ? rows.map((r, i) => `<div class="row"><div class="em">${['🥇', '🥈', '🥉'][i] || (i + 1)}</div><div class="tx"><b>${esc(r.name)}</b><small>구한 아이 ${fmt(r.kids)} · 💎 ${fmt(r.dia)}</small></div><div style="font-weight:900">🌙 ${fmt(r.best)}밤</div></div>`).join('') : '<p style="text-align:center;opacity:.8">아직 기록이 없어요</p>';
  }
});
function boot() {
  if (ready) return;
  ready = true;
  showLobby();
  if (window.F99Room) F99Room.init();
}

/* ---------------- 입력 ---------------- */
function useFirst(down) {
  const c = ctxList[0];
  if (!c) return;
  if (c.hold) { if (down) { holdKid = c.hold; holdT = 0; } else { holdKid = null; $('prog').style.display = 'none'; } return; }
  if (down) { c.fn(); ctxKey = ''; }
}
addEventListener('keydown', e => {
  if (e.repeat) return;
  keys[e.code] = 1;
  if (!R || !R.alive) return;
  if (e.code === 'Escape') { if (anyPanel()) closeAll(); else openPanel('Menu'); return; }
  if (anyPanel()) return;
  if (e.code === 'Space') { e.preventDefault(); jump(); }
  if (e.code === 'KeyE') useFirst(true);
  if (e.code === 'KeyF') toggleLight();
  if (e.code === 'KeyQ') swapHand();
  if (e.code === 'KeyR') eatBest();
  if (e.code === 'KeyB' || e.code === 'Tab') { e.preventDefault(); openPanel('Bag'); }
  if (e.code === 'KeyC') openPanel('Craft');
  if (/^Digit[1-9]$/.test(e.code)) hotUse(+e.code.slice(5) - 1);
});
addEventListener('keyup', e => {
  keys[e.code] = 0;
  if (e.code === 'KeyE') useFirst(false);
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') P.run = false;
});
function jump() { if (R && R.alive && P.y <= 0 && P.sleep <= 0) { P.vy = 8.5; sfx(400, .06, 'triangle', .04); } }
cv.addEventListener('pointerdown', e => {
  if (!R && !LB.on) return;
  if (e.pointerType === 'touch' && e.clientX < innerWidth * .45 && joy.id < 0) {
    joy.id = e.pointerId; joy.sx = e.clientX; joy.sy = e.clientY; joy.dx = joy.dy = 0;
    const j = $('joy');
    j.style.display = 'block';
    j.style.left = (e.clientX - 65) + 'px';
    j.style.top = (e.clientY - 65) + 'px';
    j.firstElementChild.style.transform = 'translate(0,0)';
  } else if (look.id < 0) {
    look.id = e.pointerId; look.x = look.x0 = e.clientX; look.y = look.y0 = e.clientY; look.t0 = performance.now();
  }
  try { cv.setPointerCapture(e.pointerId); } catch (x) { /* 무시 */ }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId === joy.id) {
    const dx = e.clientX - joy.sx, dy = e.clientY - joy.sy, l = Math.hypot(dx, dy), m = Math.min(l, 55), k = l > 0 ? m / l : 0;
    joy.dx = dx * k / 55; joy.dy = dy * k / 55;
    $('joy').firstElementChild.style.transform = `translate(${dx * k}px,${dy * k}px)`;
  } else if (e.pointerId === look.id) {
    cam.yaw -= (e.clientX - look.x) * .006;
    cam.pitch = clamp(cam.pitch + (e.clientY - look.y) * .005, .05, 1.25);
    look.x = e.clientX; look.y = e.clientY;
  }
});
function endPtr(e) {
  if (e.pointerId === joy.id) { joy.id = -1; joy.dx = joy.dy = 0; $('joy').style.display = 'none'; }
  if (e.pointerId === look.id) {
    look.id = -1;
    // 짧게 누르면 공격
    if (e.type === 'pointerup' && Math.hypot(e.clientX - look.x0, e.clientY - look.y0) < 10 && performance.now() - look.t0 < 300 && R) attack();
  }
}
cv.addEventListener('pointerup', endPtr);
cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('wheel', e => { cam.dist = clamp(cam.dist + e.deltaY * .01, 5, 18); }, { passive: true });
let atkHold = false;
const btn = (id, fn, holdFn) => {
  const b = $(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); if (holdFn) holdFn(true); });
  if (holdFn) { b.addEventListener('pointerup', () => holdFn(false)); b.addEventListener('pointerleave', () => holdFn(false)); b.addEventListener('pointercancel', () => holdFn(false)); }
};
btn('cAtk', attack, v => { atkHold = v; });
btn('cLight', toggleLight);
btn('cRun', () => { P.run = !P.run && R && R.stam > 5; updateHud(true); });
btn('cJump', jump);
btn('cSwap', swapHand);
btn('cEat', eatBest);
$('bBag').onclick = () => openPanel('Bag');
$('bCraft').onclick = () => {
  if (R && dist2(P.x, P.z, BENCH.x, BENCH.z) > 4) toast('🔨 제작대는 모닥불 옆에 있어요. 목록은 볼 수 있지만 만들려면 가까이 가요');
  openPanel('Craft');
};
$('bMenu').onclick = () => openPanel('Menu');
$('lbMenu').onclick = () => openLobbyMenu();
let mouseAtk = false;
addEventListener('mousedown', e => { if (e.button === 0 && e.target === cv) mouseAtk = true; });
addEventListener('mouseup', () => { mouseAtk = false; });

/* ---------------- 메인 루프 ---------------- */
let last = performance.now(), miniT = 0;
function update(dt) {
  if (!R && LB.on) { updateLobby(dt); return; }
  if (!R || !W) { drawFire(performance.now() / 1000); return; }
  if (R.alive && !anyPanel()) {
    R.clock += dt;
    updateTime(dt);
    updateFire(dt);
    updateSurvival(dt);
    updateSpawns(dt);
  }
  if (!R) return;
  fireSendT -= dt; if (fireSendT <= 0) { fireSendT = 3; shareFire(); }
  updatePlayer(dt);
  if (R.alive && !anyPanel()) {
    updateMobs(dt);
    if (W.deer) updateStalker(W.deer, dt);
    if (W.owl) updateStalker(W.owl, dt);
    updatePlaced(dt);
    updateKids(dt);
    updateHold(dt);
    if ((atkHold || (mouseAtk && R.axe === 3 && R.hand === 'axe')) && P.atkT <= 0) attack();
    if (atkHold && R.hand === 'wep' && R.wep === 'flame') attack();
  }
  updateFx(dt);
  // 아이템 빙글빙글
  for (const it of W.items) {
    if (Math.abs(it.x - P.x) > 40 || Math.abs(it.z - P.z) > 40) continue;
    it.bob += dt;
    const c = it.m.children[0];
    if (it.k.startsWith('tool:') || it.k === 'dia') { c.rotation.y += dt * 2; c.position.y = .45 + Math.sin(it.bob * 3) * .12; }
  }
  // 나무 · 바위 · 덤불 다시 자라기
  growT -= dt;
  if (growT <= 0) {
    growT = 3;
    let dirty = false;
    for (const id in R.chopped) {
      if (R.clock - R.chopped[id] > 420) { const t = W.trees[id]; if (t && dist2(t.x, t.z, P.x, P.z) > 25) { t.alive = true; delete R.chopped[id]; setTree(+id); dirty = true; } }
    }
    if (dirty) treesDirty();
    for (const r of W.rocks) { const s = R.rocks[r.id]; if (s && R.clock - s.t > 300) { r.hp = 5; r.m.visible = true; delete R.rocks[r.id]; } }
    W.bushes.forEach(setBushVis);
  }
  // 안개 벽
  fogR = FIRE_FOG[R.fire.lv];
  fogRShow += (fogR - fogRShow) * Math.min(1, dt * 1.5);
  fogWall.scale.set(fogRShow, 1, fogRShow);
  drawFire(P.t);
  updateSky();
  updateCamera();
  updateHud();
  updateUse();
  miniT -= dt;
  if (miniT <= 0) { miniT = .2; drawMini(); }
  if (R.alive && performance.now() - lastSave > 20000) saveNow();
}
let growT = 3;
function loop(now) {
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
  last = now;
  try { update(dt); } catch (e) { console.error('F99', e && e.stack || e); }
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
camera.position.set(0, 8, 16);
camera.lookAt(0, 1, 0);
if (inFrame) {
  parent.postMessage({ type: 'sablox-ready' }, '*');
  setTimeout(() => { if (!ready) { S = mergeMeta(null); boot(); } }, 4000);
} else {
  try { S = mergeMeta(JSON.parse(localStorage.getItem('f99_save') || 'null')); } catch (e) { /* 새 저장 */ }
  boot();
}
/* ===== 방 만들기 (노란 구역) ===== */
{
  const CD = 10;           // 시작까지 카운트다운(초)
  const MAXCAP = 5;        // 한 방 최대 인원
  const F = window.F99Room = {
    cap: 3, run: null, ready: false,
    init() {
      const N = window.SBXNet;
      if (this.ready || !N || !user) return;
      this.ready = true;
      N.init('forest99', user);
      N.on('room', () => { this.updateChip(); if (isOpen()) F.render(); });
      N.on('rooms', () => { if (isOpen()) F.render(); });
      N.on('peers', () => { if (isOpen()) F.render(); });
      N.on('kicked', m => toast('🚪 ' + m, 2500));
      N.on('joinFail', m => toast('⚠️ ' + m, 2500));
      N.on('go', info => F.onGo(info));
      // 경기 중에는 같은 방 사람만, 로비에서는 로비 사람만 보이게
      window.SBX_MP_FILTER = id => {
        const sid = N.sidOf(id);
        if (F.run) return F.run.members.has(sid);
        if (R && R.alive) return false;
        const p = N.peers[sid];
        return !p || p.st !== 'play';
      };
      this.chip = document.createElement('div');
      this.chip.style.cssText = 'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:8;background:#854d0ed9;border:2px solid #fde047;border-radius:14px;padding:6px 14px;font-weight:900;font-size:14px;display:none;cursor:pointer;text-align:center';
      this.chip.onclick = () => F.open();
      document.body.appendChild(this.chip);
      setInterval(() => F.updateChip(), 500);
    },
    accept(fromId) {
      // 불 레벨 공유는 같은 방 사람끼리만
      const N = window.SBXNet;
      if (!F.run || !N) return false;
      return F.run.members.has(N.sidOf(fromId));
    },
    onRunStart(fromRoom) {
      const N = window.SBXNet;
      if (!fromRoom && N && N.ready) N.setState('play');
    },
    onLobby() {
      const N = window.SBXNet;
      F.run = null;
      if (N && N.ready) N.backToLobby();
      this.updateChip();
    },
    // 방장이 시작을 눌렀거나 카운트다운이 끝남
    onGo(info) {
      const N = window.SBXNet;
      if (!R && !LB.on) return;
      F.run = { members: new Set(info.members.map(m => m.sid)), info };
      closeAll();
      if (F.chip) F.chip.style.display = 'none';
      const names = info.members.map(m => m.name).join(', ');
      toast('🌲 ' + info.members.length + '명이 함께 출발해요! ' + names, 3200);
      $('fade').style.opacity = 1;
      setTimeout(() => { F.onRunStart(true); startRun(false, info.seed); }, 700);
    },
    updateChip() {
      const N = window.SBXNet;
      if (!this.chip) return;
      const room = N && N.room;
      if (!room || !LB.on || room.st === 'go') { this.chip.style.display = 'none'; return; }
      const n = Object.keys(room.members).length;
      this.chip.style.display = 'block';
      this.chip.innerHTML = '🏠 방 시작까지 <span style="font-size:20px;color:#fde047">' + room.left + '</span>초<br><small>👥 ' + n + ' / ' + room.cap + '명 · 눌러서 보기</small>';
    },
    open() {
      $('ovRoom').classList.add('on');
      F.render();
    },
    close() { $('ovRoom').classList.remove('on'); },
    render() {
      const N = window.SBXNet, card = $('roomCard');
      if (!card) return;
      let h = '<h2>🏠 방 만들기</h2>';
      if (!N || !N.online || !N.ready) {
        h += '<p style="text-align:center;line-height:1.7;font-size:14px">방 만들기는 <b>사블록스에 로그인해서 접속</b>했을 때 쓸 수 있어요.<br>혼자 하려면 파란 <b>텔레포터</b>로 들어가세요.</p>';
        card.innerHTML = h + '<button class="btn" id="rmClose">닫기</button>';
        $('rmClose').onclick = () => F.close();
        return;
      }
      const room = N.room;
      if (!room) {
        h += '<p style="text-align:center;font-size:13px;opacity:.85;margin:0 0 8px">함께할 인원을 고르고 방을 만들면 <b>' + CD + '초 뒤</b> 방에 들어온 사람들만 시작해요.</p>';
        h += '<h3>👥 최대 인원</h3><div style="display:flex;gap:6px;justify-content:center">' +
          [1, 2, 3, 4, 5].map(n => '<button class="btn ' + (F.cap === n ? 'g' : '') + '" data-cap="' + n + '" style="width:48px;padding:10px 0">' + n + '</button>').join('') + '</div>';
        h += '<p style="text-align:center;font-size:12px;opacity:.7;margin:6px 0">' + (F.cap === 1 ? '혼자 시작해요' : F.cap + '명까지 들어올 수 있어요') + '</p>';
        if (S.run) h += '<p style="text-align:center;font-size:12px;color:#fca5a5;margin:4px 0">⚠️ 진행 중인 판이 있으면 새 게임으로 바뀌어 사라져요</p>';
        h += '<button class="btn g" id="rmMake">🏠 방 만들기</button>';
        const rooms = N.roomList();
        h += '<h3>📋 열린 방 (' + rooms.length + ')</h3>';
        if (!rooms.length) h += '<p style="text-align:center;opacity:.65;font-size:13px">지금 열린 방이 없어요</p>';
        rooms.forEach(r => {
          h += '<div class="row"><div class="em">🏠</div><div class="tx"><b>' + esc(r.h) + '님의 방</b><small>👥 ' + r.n + ' / ' + r.cap + ' · ⏱️ ' + r.left + '초 뒤 시작</small></div><button class="eq" data-join="' + r.r + '" ' + (r.n >= r.cap ? 'disabled' : '') + '>참가</button></div>';
        });
        h += '<button class="btn" id="rmClose" style="margin-top:8px">닫기</button>';
      } else {
        const members = Object.keys(room.members).map(k => room.members[k]).sort((a, b) => a.i - b.i);
        h += '<div style="text-align:center;font-size:13px;opacity:.85">' + (room.host ? '👑 내가 만든 방' : '🏠 참가한 방') + ' · 👥 ' + members.length + ' / ' + room.cap + '명</div>';
        h += '<div style="text-align:center;margin:8px 0"><div style="font-size:13px">시작까지</div><div style="font-size:54px;font-weight:900;color:#fde047;line-height:1">' + room.left + '</div></div>';
        h += '<h3>참가자</h3>' + members.map(m => '<div class="row"><div class="em">' + (m.sid === room.r ? '👑' : '🙂') + '</div><div class="tx"><b>' + esc(m.name) + (m.sid === N.me.sid ? ' (나)' : '') + '</b></div></div>').join('');
        h += '<p style="text-align:center;font-size:12px;opacity:.7">시간이 끝나면 지금 방에 있는 사람만 함께 시작해요</p>';
        h += '<button class="btn r" id="rmLeave">' + (room.host ? '방 닫기' : '방 나가기') + '</button> <button class="btn" id="rmClose">닫기</button>';
      }
      card.innerHTML = h;
      card.querySelectorAll('[data-cap]').forEach(b => b.onclick = () => { F.cap = +b.dataset.cap; F.render(); });
      card.querySelectorAll('[data-join]').forEach(b => b.onclick = () => N.join(b.dataset.join));
      const mk = $('rmMake');
      if (mk) mk.onclick = () => { N.createRoom({ cap: F.cap, cd: CD, auto: true, minStart: 1 }); sfx(900, .15, 'triangle', .06); F.render(); };
      const lv = $('rmLeave');
      if (lv) lv.onclick = () => { N.leave(); F.render(); };
      const cl = $('rmClose');
      if (cl) cl.onclick = () => F.close();
    }
  };
  function isOpen() { const e = $('ovRoom'); return e && e.classList.contains('on'); }
}
requestAnimationFrame(loop);
window.__f99 = { LB, enterHub, updateLobby, teleportGo, S: () => S, R: () => R, W: () => W, P, cam, startRun, step: update, attack, feedFire, feedScrap, craft, pickup, openChest, spawnMob, spawnStalker, saveKid, die, updateTime, findCtx, toggleLight, useItem, eatBest, upgradeBench, renderLobby, rbBuy, showLobby, setLobbyTab: t => { lobbyTab = t; renderLobby(); } };
})();
