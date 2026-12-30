/* =====================================================================
   Forest Survival Camp — FloxLand 리메이크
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
    totems: 0, perk: {}, run: null, x: {}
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
  if (!s.x || typeof s.x !== 'object' || Array.isArray(s.x)) s.x = {};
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
  const tw = x.measureText(text).width;
  if (tw > 492) x.font = 'bold ' + Math.floor(52 * 492 / tw) + 'px sans-serif';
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
  // 설치물에 붙여 둔 메쉬는 저장하지 않아요 (저장 용량이 크게 불어나던 문제)
  const placed = (R.placed || []).map(plainPlaced);
  const o = JSON.parse(JSON.stringify(Object.assign({}, R, { placed })));
  o.px = P.x; o.pz = P.z;
  o.drops = W ? W.items.filter(i => i.dyn).slice(-140).map(i => ({ k: i.k, x: +i.x.toFixed(1), z: +i.z.toFixed(1) })) : (R.drops || []);
  return o;
}
function plainPlaced(p) {
  const o = {};
  for (const k in p) {
    const v = p[k];
    if (v === null || typeof v !== 'object' || (Array.isArray(v) && v.every(x => typeof x === 'string'))) o[k] = v;
  }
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
const PLACE_EXT = {};                   // 확장 설치물: 모양 · 이름표 (아래 모듈에서 채워요)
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
  const ex = PLACE_EXT[p.k];
  if (ex) ex.build(p, g);
  const l = label(names[p.k] || (ex && ex.label) || p.k, '#e5e7eb', 2);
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
  if (window.SBXA && SBXA.god) return; // 관리자 무적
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
    const pSafe = inSafe(P.x, P.z) && !m.def.human && !m.def.bold;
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
      if (!m.def.human && !m.def.bold && sr > 0) {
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
    const t = W.trees.find(t => !t.alive && !t.gone && dist2(t.x, t.z, P.x, P.z) < 30);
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
  const AD = window.SBXA && window.SBXA.on ? window.SBXA : null;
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
    if (AD) sp *= AD.mult();
    P.x += wx * sp * dt; P.z += wz * sp * dt;
    if (P.atkT <= 0 || !R.flash) P.face += angDiff(P.face, Math.atan2(wx, wz)) * Math.min(1, dt * 12);
    P.moving = true;
  } else {
    P.moving = false;
    // 가만히 있으면 카메라가 보는 쪽으로 (손전등·총 조준)
    if (!busy && (R.flash || R.hand === 'wep')) { const f = camFwd(); P.face += angDiff(P.face, Math.atan2(f.x, f.z)) * Math.min(1, dt * 5); }
  }
  // 점프
  if (AD && AD.fly) { P.vy = 0; P.y = Math.max(0, Math.min(40, P.y + AD.vy * dt * 10)); }
  else { P.vy -= 24 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; } }
  if (!(AD && AD.noclip)) collide(P, .45);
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
  // 할 일이 사라졌을 때(ctxKey 를 비운 직후 포함) 옛 버튼이 화면에 남지 않게 해요
  if (key === ctxKey && (L.length || $('use').style.display === 'none')) return;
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
function itemTags(d) { return [d.fuel ? '🔥연료 ' + d.fuel : '', d.scrap ? '⚙️고철 ' + d.scrap : '', d.food ? '🍖+' + d.food : '', d.heal ? '❤️+' + d.heal : '', d.bat ? '🔋충전' : '', d.cook ? '모닥불에 구울 수 있어요' : '', d.seed ? '텃밭 상자에 심어요' : ''].filter(Boolean).join(' · '); }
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
    ⌨️ 이동 WASD · 공격 클릭 · 줍기 E · 손전등 F · 달리기 Shift · 점프 Space · 무기 바꾸기 Q · 먹기 R · 주머니 B · 제작 C · 던지기 G · 투척 바꾸기 H · 동료 명령 V · 폭약 T · 기름병 Y · 광산 수첩 U<br>
    🧭 위쪽 야영 버튼에서 의뢰 · 날씨 · 장비 · 상인을 봐요.<br>
    👆 왼쪽 위 「지금 할 일」 칸을 누르면 지도 · 울타리(🧱 Z 키) · 필살기(🌀 X 키) · 새벽 특기를 볼 수 있어요.<br>
    ⛏️ 캠프 근처 갱도 입구로 내려가면 광석을 캐고 유물을 찾아요. 광석은 입구나 제작대에서 장비를 벼리는 데 써요.</p>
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
  const tabs = [['play', '🔥 시작'], ['cls', '🧑 클래스'], ['more', '📚 더보기'], ['rb', '💎 루비 상점'], ['rank', '🏆 순위'], ['help', '❓ 방법']];
  let h = `<div class="logo">🌲 숲속 생존 🌲</div><div class="sub">Forest Survival Camp · 숲에서 99번의 밤을 버텨요</div>${xTitleHtml()}
    <div class="stats"><span>🏅 최고 ${S.best}밤</span><span>🧒 구한 아이 ${S.kids}</span><span>💎 ${fmt(S.dia)}</span><span>🪶 토템 ${S.totems}</span>${inFrame ? `<span>💠 ♦ ${RBADMIN ? '∞' : fmt(RB)}</span>` : ''}</div>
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
      const pr = own ? `<span class="pr ok">${on ? '선택됨' : '보유'}</span>` : c.rb ? `<span class="pr rb">♦ ${c.rb}</span>` : `<span class="pr">💎 ${c.dia}</span>`;
      return `<div class="cls ${on ? 'on' : ''}" data-cls="${c.id}"><div class="e">${c.em}</div><b>${c.n}</b>${c.d}<br>${pr}</div>`;
    }).join('') + '</div><p style="text-align:center;font-size:12px;opacity:.8">💎 다이아는 밤을 버티거나 아이를 구하고, 금 상자에서 얻어요</p>';
  } else if (lobbyTab === 'more') {
    h += moreHtml();
  } else if (lobbyTab === 'rb') {
    h += `<p style="text-align:center;font-size:12px;opacity:.85">${inFrame ? '루비로만 살 수 있는 상품이에요' : '플록스랜드에서 접속해야 살 수 있어요'}</p>`;
    let g = '';
    RBSHOP.forEach(it => {
      if (it.g !== g) { g = it.g; h += `<h3>${g}</h3>`; }
      const own = it.k === 'perk' && S.perk[it.id];
      h += `<div class="row"><div class="tx"><b>${it.n}</b><small>${it.t}${it.k === 'totem' ? ' · 보유 ' + S.totems : ''}</small></div>${own ? '<button class="dis">보유</button>' : `<button class="rb" data-rb="${it.id}">♦ ${it.rb}</button>`}</div>`;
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
  if (lobbyTab === 'more') moreBind(q);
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
  if (!inFrame) { const el = $('rankBody'); if (el) el.innerHTML = '<p style="text-align:center;opacity:.8">플록스랜드에서 접속하면 순위를 볼 수 있어요</p>'; return; }
  try { parent.postMessage({ type: 'sablox-rank-request', game: 'forest99', name: user && user.name, stats: rankStats() }, '*'); } catch (e) { /* 무시 */ }
}

/* ---------------- 루비 결제 ---------------- */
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
  if (!inFrame) return toast('루비 상품은 플록스랜드에서 접속해야 살 수 있어요');
  if (!RBADMIN && !window.__sbxGrant && RB < price) return toast('루비가 부족해요 (♦ ' + price + ' 필요)');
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

/* ---------------- 메시지 (플록스랜드) ---------------- */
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
  else if (d.type === 'sablox-grant') { window.__sbxGrant = true; try { rbBuy(d.item); } finally { window.__sbxGrant = false; } }
  else if (d.type === 'sablox-spend-result') {
    const p = rbPend[d.reqId];
    if (!p) return;
    clearTimeout(p.t);
    delete rbPend[d.reqId];
    if (!d.ok) return toast(d.error === 'not enough' ? '루비가 부족해요' : '결제 실패: ' + d.error);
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
  if (e.pointerType === 'touch' && (window.FL_LEFT?innerWidth-e.clientX:e.clientX)<innerWidth * .45 && joy.id < 0) {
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
    joy.dx = dx * k / 55; joy.dy = dy * k / 55; if (window.FL_JOY) FL_JOY(joy, 'dx', 'dy');
    $('joy').firstElementChild.style.transform = `translate(${dx * k}px,${dy * k}px)`;
  } else if (e.pointerId === look.id) {
    cam.yaw -= (e.clientX - look.x) * .006*(window.FL_SENS||1);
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
        h += '<p style="text-align:center;line-height:1.7;font-size:14px">방 만들기는 <b>플록스랜드에 로그인해서 접속</b>했을 때 쓸 수 있어요.<br>혼자 하려면 파란 <b>텔레포터</b>로 들어가세요.</p>';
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
/* =====================================================================
   확장 모듈 공통: 저장 공간(S.x) · 이벤트 갈래(hook) · 로비 '더보기' 메뉴
   - 새 기능들은 S.x.<이름> 아래에 저장해서, 예전 저장 파일이 있어도 안전해요
   - 처치 · 벌목 · 식사 · 상자 · 아이 구출 · 새벽 · 판 끝 같은 순간을 알려 줘요
   ===================================================================== */
const XH = { kill: [], chest: [], kid: [], dawn: [], runEnd: [], eat: [], chop: [], start: [] };
function xfire(name, a, b) {
  (XH[name] || []).forEach(f => { try { f(a, b); } catch (e) { console.error('F99x', name, e); } });
}
// S.x.<key> 를 기본값(def)과 맞춰서 돌려줘요. 빠진 칸은 채우고 종류가 다른 칸은 되돌려요
function xs(key, def) {
  if (!S.x || typeof S.x !== 'object') S.x = {};
  if (!S.x[key] || typeof S.x[key] !== 'object' || Array.isArray(S.x[key])) S.x[key] = {};
  const o = S.x[key];
  for (const k in def) {
    const d = def[k];
    if (o[k] === undefined || typeof o[k] !== typeof d || Array.isArray(o[k]) !== Array.isArray(d) || (d === null) !== (o[k] === null)) {
      o[k] = d && typeof d === 'object' ? JSON.parse(JSON.stringify(d)) : d;
    }
  }
  return o;
}
function xDay() { return new Date().toISOString().slice(0, 10); }
// 고정 보상: 다이아 · 토템 (addDia 의 보너스 배율을 받지 않아요)
function xGive(dia, totem) {
  if (dia) S.dia += dia;
  if (totem) S.totems += totem;
  sfx(880, .15); setTimeout(() => sfx(1180, .2), 110);
  saveNow();
}
function xRewardText(dia, totem) { return (dia ? '💎 ' + dia : '') + (dia && totem ? ' · ' : '') + (totem ? '🪶 ' + totem : ''); }

// ----- 순간 알림 연결 -----
const _xDamage = damageMob;
damageMob = function (m, dmg, noLife) {
  const was = m.dead;
  _xDamage(m, dmg, noLife);
  if (!was && m.dead) xfire('kill', m);
};
const _xChest = openChest;
openChest = function (c) {
  const was = c.open;
  _xChest(c);
  if (!was && c.open) xfire('chest', c);
};
const _xUse = useItem;
useItem = function (k) {
  const had = R && R.bag.indexOf(k) >= 0, eaten = R ? R.st.eaten : 0;
  _xUse(k);
  if (had && R && R.st.eaten > eaten) xfire('eat', k);
};
const _xEnd = endRun;
endRun = function (won, src, bonus) {
  const info = { won: !!won, night: won ? GOAL : R.night - 1, st: Object.assign({}, R.st), cls: R.cls, kids: R.kids.filter(x => x === 2).length, clock: R.clock, cu: (R.cu || []).slice(), ws: R.wseed || '' };
  _xEnd(won, src, bonus);
  xfire('runEnd', info);
};
const _xStart = startRun;
startRun = function (cont, roomSeed) {
  _xStart(cont, roomSeed);
  xp.run = null;
  xfire('start', !!cont);
};
// 벌목 · 새벽 · 아이는 숫자가 바뀌는 순간으로 알아채요
const xp = { run: null, chop: 0, night: 0, kids: 0 };
function xpoll() {
  if (!R || !R.alive) { xp.run = null; return; }
  const kids = R.kids.filter(x => x === 2).length;
  if (xp.run !== R) { xp.run = R; xp.chop = R.st.chopped; xp.night = R.night; xp.kids = kids; return; }
  if (R.st.chopped > xp.chop) { xfire('chop', R.st.chopped - xp.chop); xp.chop = R.st.chopped; }
  if (kids > xp.kids) { xfire('kid', kids); xp.kids = kids; }
  if (R.night > xp.night) { const n = R.night - 1; xp.night = R.night; xfire('dawn', n); }
}
const _xUpdate = update;
update = function (dt) {
  _xUpdate(dt);
  xpoll();
};

// ----- 로비 '더보기' -----
const MORE = [];
let moreSub = '';
function moreHtml() {
  if (!moreSub || !MORE.some(m => m.id === moreSub)) {
    moreSub = '';
    return '<div class="grid">' + MORE.map(m => `<div class="cls" data-ms="${m.id}"><div class="e">${m.em}</div><b>${m.n}</b>${m.d}${m.badge && m.badge() ? '<br><span class="pr ok">🔴 받을 것</span>' : ''}</div>`).join('') + '</div>';
  }
  const m = MORE.find(x => x.id === moreSub);
  return `<button class="btn" data-ms="" style="margin-bottom:6px">◀ 더보기 목록</button><h3>${m.em} ${m.n}</h3>` + m.html();
}
function moreBind(q) {
  q('[data-ms]').forEach(b => { b.onclick = () => { moreSub = b.dataset.ms; renderLobby(); }; });
  const m = MORE.find(x => x.id === moreSub);
  if (m && m.bind) m.bind(q);
}
function moreRefresh() { if (lobbyTab === 'more') renderLobby(); }
// 로비 위쪽에 보여 줄 칭호 (11번 모듈이 채워요)
let xTitleHtml = function () { return ''; };

/* =====================================================================
   📖 몬스터 도감: 종류별 처치 수를 기록하고, 단계마다 보상을 줘요
   - 단계: 1 · 10 · 50 · 200마리 / 몬스터마다 따로 받아요
   ===================================================================== */
const BST_TIERS = [
  { n: 1, dia: 1, t: '발견' },
  { n: 10, dia: 3, t: '사냥꾼' },
  { n: 50, dia: 8, t: '정복자' },
  { n: 200, dia: 20, totem: 0, t: '전설' }
];
const BST_NOTES = {
  bunny: '숲 어디서나 보이는 순한 토끼. 모닥불 곁에서도 잘 뛰어다녀요.',
  wolf: '무리 지어 다니는 늑대. 밤이 깊을수록 사나워져요.',
  alpha: '무리의 우두머리. 붉은 눈이 보이면 거리를 벌려요.',
  bear: '느리지만 한 방이 아파요. 멀리서 총으로 상대해요.',
  polar: '눈 덮인 먼 숲의 곰. 가죽이 아주 튼튼해요.',
  cultist: '밤마다 캠프를 습격하는 붉은 두건의 신도.',
  archer: '멀리서 석궁을 쏘는 신도. 엄폐물 뒤에서 접근해요.',
  juggernaut: '컬트의 거대한 전사. 쓰러뜨리면 다이아를 떨어뜨려요.'
};
function bstData() { return xs('bst', { k: {}, claim: {} }); }
function bstCount(id) { return bstData().k[id] | 0; }
function bstTier(id) {
  const c = bstCount(id);
  let t = -1;
  BST_TIERS.forEach((x, i) => { if (c >= x.n) t = i; });
  return t;
}
function bstReady(id, i) { return bstCount(id) >= BST_TIERS[i].n && !bstData().claim[id + ':' + i]; }
function bstAnyReady() { return Object.keys(MOB).some(id => BST_TIERS.some((t, i) => bstReady(id, i))); }
function bstClaim(id, i) {
  if (!MOB[id] || !BST_TIERS[i] || !bstReady(id, i)) return false;
  const t = BST_TIERS[i];
  bstData().claim[id + ':' + i] = 1;
  xGive(t.dia, t.totem || 0);
  toast('📖 ' + MOB[id].n + ' ' + t.t + ' 보상! ' + xRewardText(t.dia, t.totem || 0));
  return true;
}
function bstClaimAll() {
  let n = 0;
  Object.keys(MOB).forEach(id => BST_TIERS.forEach((t, i) => { if (bstClaim(id, i)) n++; }));
  return n;
}
function bstTotal() { return Object.keys(MOB).reduce((a, id) => a + bstCount(id), 0); }
XH.kill.push(function (m) {
  const d = bstData();
  d.k[m.k] = (d.k[m.k] | 0) + 1;
  const t = bstTier(m.k);
  if (t >= 0 && d.k[m.k] === BST_TIERS[t].n && t > 0) toast('📖 도감: ' + MOB[m.k].n + ' ' + BST_TIERS[t].t + ' 단계! (로비 더보기에서 보상을 받아요)', 2600);
});
MORE.push({
  id: 'bst', em: '📖', n: '몬스터 도감', d: '처치 기록 · 단계 보상',
  badge: bstAnyReady,
  html() {
    let h = '<p style="font-size:12px;opacity:.8;text-align:center">지금까지 처치 ' + fmt(bstTotal()) + '마리</p>';
    h += '<button class="btn y" data-bst-all="1" ' + (bstAnyReady() ? '' : 'disabled') + '>🎁 받을 보상 모두 받기</button>';
    Object.keys(MOB).forEach(id => {
      const d = MOB[id], c = bstCount(id), t = bstTier(id), nx = BST_TIERS[t + 1];
      h += `<div class="row" style="flex-wrap:wrap"><div class="tx" style="flex:1 1 100%"><b>${d.n} <small>${c ? '처치 ' + fmt(c) + ' · ' + (t >= 0 ? BST_TIERS[t].t : '') : '아직 만나지 못했어요'}</small></b>`;
      h += `<small>❤️ ${d.hp} · ⚔️ ${d.dmg} · 💨 ${d.spd}${d.ranged ? ' · 🏹 원거리' : ''}${d.passive ? ' · 순한 동물' : ''}</small>`;
      h += `<small style="display:block;margin-top:2px">${c ? BST_NOTES[id] || '' : '??? 한 번 쓰러뜨리면 정보가 보여요'}</small>`;
      if (c) h += `<small style="display:block;margin-top:2px">떨어뜨리는 것: ${d.drop.map(x => IT[x[0]].em + IT[x[0]].n).join(' ')}</small>`;
      h += '</div>';
      BST_TIERS.forEach((x, i) => { if (bstReady(id, i)) h += `<button class="eq" data-bst="${id}:${i}">${x.t} 🎁 💎${x.dia}</button>`; });
      if (nx) h += `<small style="flex:1 1 100%;opacity:.7">다음 단계 ${nx.t}: ${fmt(c)} / ${fmt(nx.n)}</small>`;
      h += '</div>';
    });
    return h;
  },
  bind(q) {
    q('[data-bst]').forEach(b => { b.onclick = () => { const p = b.dataset.bst.split(':'); bstClaim(p[0], +p[1]); renderLobby(); }; });
    q('[data-bst-all]').forEach(b => { b.onclick = () => { bstClaimAll(); renderLobby(); }; });
  }
});

/* =====================================================================
   🏅 업적: 서른 가지 목표를 이루면 다이아 · 토템을 받아요
   - 값은 저장된 기록(S)과 이번 확장 기록에서 바로 계산해서, 이미 달성한 업적도 바로 인정돼요
   ===================================================================== */
const ACH_LIST = [
  { id: 'n5', em: '🌙', n: '다섯 밤', d: '최고 5밤 버티기', v: () => S.best, g: 5, dia: 3 },
  { id: 'n10', em: '🌙', n: '열 밤', d: '최고 10밤 버티기', v: () => S.best, g: 10, dia: 6 },
  { id: 'n25', em: '🌕', n: '스물다섯 밤', d: '최고 25밤 버티기', v: () => S.best, g: 25, dia: 15 },
  { id: 'n50', em: '🌕', n: '반환점', d: '최고 50밤 버티기', v: () => S.best, g: 50, dia: 30, totem: 1 },
  { id: 'n75', em: '🌟', n: '새벽이 가까워요', d: '최고 75밤 버티기', v: () => S.best, g: 75, dia: 50 },
  { id: 'w1', em: '🏆', n: '숲의 주인', d: '99밤을 모두 버티기', v: () => S.wins, g: 1, dia: 100, totem: 2 },
  { id: 'k1', em: '🧒', n: '첫 구조', d: '아이 1명 구하기', v: () => S.kids, g: 1, dia: 3 },
  { id: 'k4', em: '🧒', n: '네 아이의 친구', d: '아이 4명 구하기', v: () => S.kids, g: 4, dia: 10 },
  { id: 'k20', em: '👨‍👧‍👦', n: '든든한 보호자', d: '아이 20명 구하기', v: () => S.kids, g: 20, dia: 40, totem: 1 },
  { id: 'kl50', em: '⚔️', n: '숲의 사냥꾼', d: '몬스터 50마리 처치', v: () => S.kills, g: 50, dia: 5 },
  { id: 'kl300', em: '⚔️', n: '숲의 학살자', d: '몬스터 300마리 처치', v: () => S.kills, g: 300, dia: 20 },
  { id: 'kl2k', em: '⚔️', n: '전설의 전사', d: '몬스터 2,000마리 처치', v: () => S.kills, g: 2000, dia: 60, totem: 1 },
  { id: 'r5', em: '🔥', n: '다섯 번째 모험', d: '5판 플레이', v: () => S.runs, g: 5, dia: 3 },
  { id: 'r30', em: '🔥', n: '단골 모험가', d: '30판 플레이', v: () => S.runs, g: 30, dia: 15 },
  { id: 'cl3', em: '🧑', n: '다재다능', d: '클래스 3개 보유', v: () => Object.keys(S.cls).length, g: 3, dia: 5 },
  { id: 'cl6', em: '🧑', n: '클래스 수집가', d: '클래스 6개 보유', v: () => Object.keys(S.cls).length, g: 6, dia: 20 },
  { id: 'bs8', em: '📖', n: '도감 완성', d: '모든 몬스터 도감 등록', v: () => Object.keys(MOB).filter(id => bstCount(id) > 0).length, g: Object.keys(MOB).length, dia: 20 },
  { id: 'bt5', em: '📖', n: '도감 사냥꾼', d: '도감 단계 5개 달성', v: () => Object.keys(MOB).reduce((a, id) => a + bstTier(id) + 1, 0), g: 5, dia: 8 },
  { id: 'ch20', em: '📦', n: '상자 수집가', d: '상자 20개 열기 (누적)', v: () => (xs('st', ST_DEF).chests), g: 20, dia: 6 },
  { id: 'ch200', em: '📦', n: '상자 달인', d: '상자 200개 열기 (누적)', v: () => (xs('st', ST_DEF).chests), g: 200, dia: 30 },
  { id: 'cw500', em: '🪓', n: '나무꾼', d: '나무 500그루 베기 (누적)', v: () => (xs('st', ST_DEF).chopped), g: 500, dia: 10 },
  { id: 'cw5k', em: '🪓', n: '숲의 벌목왕', d: '나무 5,000그루 베기 (누적)', v: () => (xs('st', ST_DEF).chopped), g: 5000, dia: 40 },
  { id: 'ea100', em: '🍖', n: '먹보', d: '음식 100번 먹기 (누적)', v: () => (xs('st', ST_DEF).eaten), g: 100, dia: 8 },
  { id: 'dw1', em: '☀️', n: '새벽의 첫 빛', d: '밤을 넘겨 새벽 맞이 50번 (누적)', v: () => (xs('st', ST_DEF).dawns), g: 50, dia: 10 },
  { id: 'dw2', em: '☀️', n: '새벽의 단골', d: '새벽 500번 맞이 (누적)', v: () => (xs('st', ST_DEF).dawns), g: 500, dia: 40 },
  { id: 'di1', em: '💎', n: '다이아 부자', d: '다이아 100개 보유', v: () => S.dia, g: 100, dia: 10 },
  { id: 'di2', em: '💎', n: '다이아 갑부', d: '다이아 1,000개 보유', v: () => S.dia, g: 1000, dia: 50 },
  { id: 'to3', em: '🪶', n: '부활 준비', d: '부활 토템 3개 보유', v: () => S.totems, g: 3, dia: 5 },
  { id: 'fl3', em: '🔥', n: '큰 모닥불', d: '한 판에서 모닥불 레벨 4 이상 (누적 판 수)', v: () => (xs('st', ST_DEF).bigfire), g: 1, dia: 8 },
  { id: 'dq7', em: '📅', n: '일주일의 약속', d: '일일 임무 7일 완료 (누적)', v: () => (typeof dqDays === 'function' ? dqDays() : 0), g: 7, dia: 25 }
];
// 누적 기록 (여러 모듈이 함께 써요)
const ST_DEF = { chests: 0, chopped: 0, eaten: 0, dawns: 0, bigfire: 0, play: 0 };
XH.chest.push(() => { xs('st', ST_DEF).chests++; });
XH.chop.push(n => { xs('st', ST_DEF).chopped += n; });
XH.eat.push(() => { xs('st', ST_DEF).eaten++; });
XH.dawn.push(() => {
  const st = xs('st', ST_DEF);
  st.dawns++;
  if (R && R.fire.lv >= 4 && !R.bigFireCounted) { R.bigFireCounted = 1; st.bigfire++; }
});
function achData() { return xs('ach', { claim: {} }); }
function achProg(a) { return Math.min(a.g, a.v()); }
function achDone(a) { return a.v() >= a.g; }
function achReady(a) { return achDone(a) && !achData().claim[a.id]; }
function achAnyReady() { return ACH_LIST.some(achReady); }
function achClaim(id) {
  const a = ACH_LIST.find(x => x.id === id);
  if (!a || !achReady(a)) return false;
  achData().claim[id] = 1;
  xGive(a.dia, a.totem || 0);
  banner('🏅 ' + a.n, '#fde68a', 2400);
  toast(a.em + ' 업적 보상! ' + xRewardText(a.dia, a.totem || 0));
  return true;
}
function achClaimAll() { let n = 0; ACH_LIST.forEach(a => { if (achClaim(a.id)) n++; }); return n; }
function achCount() { return ACH_LIST.filter(a => achData().claim[a.id]).length; }
MORE.push({
  id: 'ach', em: '🏅', n: '업적', d: '30가지 목표 · 보상',
  badge: achAnyReady,
  html() {
    let h = '<p style="font-size:12px;opacity:.8;text-align:center">보상 받은 업적 ' + achCount() + ' / ' + ACH_LIST.length + '</p>';
    h += '<button class="btn y" data-ach-all="1" ' + (achAnyReady() ? '' : 'disabled') + '>🎁 받을 보상 모두 받기</button>';
    ACH_LIST.slice().sort((a, b) => (achReady(b) ? 1 : 0) - (achReady(a) ? 1 : 0) || (achData().claim[a.id] ? 1 : 0) - (achData().claim[b.id] ? 1 : 0)).forEach(a => {
      const got = achData().claim[a.id], ok = achDone(a), pr = achProg(a);
      h += `<div class="row" style="opacity:${got ? .55 : 1}"><div class="em">${got ? '✅' : a.em}</div><div class="tx"><b>${a.n}</b><small>${a.d}</small><small>${fmt(pr)} / ${fmt(a.g)} · 보상 ${xRewardText(a.dia, a.totem || 0)}</small></div>${ok && !got ? `<button class="eq" data-ach="${a.id}">받기</button>` : ''}</div>`;
    });
    return h;
  },
  bind(q) {
    q('[data-ach]').forEach(b => { b.onclick = () => { achClaim(b.dataset.ach); renderLobby(); }; });
    q('[data-ach-all]').forEach(b => { b.onclick = () => { achClaimAll(); renderLobby(); }; });
  }
});

/* =====================================================================
   📅 일일 임무: 날마다 바뀌는 세 가지 임무 (날짜로 정해져서 같은 날엔 모두 같아요)
   - 임무를 끝내면 다이아 · 세 개를 모두 끝내면 보너스 · 7일 모으면 토템
   ===================================================================== */
const DQ_POOL = [
  { id: 'kill', em: '⚔️', t: n => `몬스터 ${n}마리 처치`, ev: 'kill', min: 10, max: 30, step: 5, dia: 3 },
  { id: 'wolf', em: '🐺', t: n => `늑대 · 알파 늑대 ${n}마리 처치`, ev: 'kill', f: m => m.k === 'wolf' || m.k === 'alpha', min: 4, max: 12, step: 2, dia: 3 },
  { id: 'cult', em: '🔴', t: n => `컬트 신도 ${n}명 처치`, ev: 'kill', f: m => !!m.def.human, min: 3, max: 8, step: 1, dia: 4 },
  { id: 'chop', em: '🪓', t: n => `나무 ${n}그루 베기`, ev: 'chop', min: 20, max: 60, step: 10, dia: 3 },
  { id: 'chest', em: '📦', t: n => `상자 ${n}개 열기`, ev: 'chest', min: 2, max: 6, step: 1, dia: 4 },
  { id: 'eat', em: '🍖', t: n => `음식 ${n}번 먹기`, ev: 'eat', min: 4, max: 10, step: 2, dia: 2 },
  { id: 'dawn', em: '☀️', t: n => `새벽 ${n}번 맞이`, ev: 'dawn', min: 2, max: 5, step: 1, dia: 4 },
  { id: 'kid', em: '🧒', t: n => `아이 ${n}명 구하기`, ev: 'kidc', min: 1, max: 1, step: 1, dia: 8 },
  { id: 'night', em: '🌙', t: n => `한 판에서 ${n}번째 밤 넘기기`, ev: 'night', min: 4, max: 12, step: 2, dia: 5 }
];
function dqHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function dqData() {
  const d = xs('dq', { day: '', p: {}, claim: {}, all: 0, days: 0, last: '' });
  if (d.day !== xDay()) { d.day = xDay(); d.p = {}; d.claim = {}; d.all = 0; }
  return d;
}
function dqToday(day) {
  const rnd2 = mulberry(dqHash('f99-' + (day || xDay())));
  const pool = DQ_POOL.slice(), out = [];
  while (out.length < 3 && pool.length) {
    const t = pool.splice(Math.floor(rnd2() * pool.length), 1)[0];
    const steps = Math.floor((t.max - t.min) / t.step) + 1;
    out.push({ t, g: t.min + Math.floor(rnd2() * steps) * t.step });
  }
  return out;
}
function dqDays() { return dqData().days; }
function dqProg(m) { return Math.min(m.g, dqData().p[m.t.id] | 0); }
function dqAdd(ev, amt, mob) {
  const d = dqData();
  dqToday().forEach(m => {
    if (m.t.ev !== ev && !(ev === 'kid' && m.t.ev === 'kidc')) return;
    if (m.t.f && (!mob || !m.t.f(mob))) return;
    const cur = d.p[m.t.id] | 0;
    if (ev === 'night') d.p[m.t.id] = Math.max(cur, amt);
    else d.p[m.t.id] = cur + amt;
    if (cur < m.g && (d.p[m.t.id] | 0) >= m.g) toast('📅 일일 임무 달성: ' + m.t.t(m.g) + '! (로비 더보기에서 받아요)', 2600);
  });
}
XH.kill.push(m => dqAdd('kill', 1, m));
XH.chop.push(n => dqAdd('chop', n));
XH.chest.push(() => dqAdd('chest', 1));
XH.eat.push(() => dqAdd('eat', 1));
XH.dawn.push(n => { dqAdd('dawn', 1); dqAdd('night', n); });
XH.kid.push(() => dqAdd('kid', 1));
function dqReady(m) { return dqProg(m) >= m.g && !dqData().claim[m.t.id]; }
function dqAnyReady() { return dqToday().some(dqReady) || dqAllReady(); }
function dqAllDone() { const d = dqData(); return dqToday().every(m => d.claim[m.t.id]); }
function dqAllReady() { return dqAllDone() && !dqData().all; }
function dqClaim(id) {
  const m = dqToday().find(x => x.t.id === id);
  if (!m || !dqReady(m)) return false;
  dqData().claim[id] = 1;
  xGive(m.t.dia);
  toast(m.t.em + ' 일일 임무 보상! 💎 ' + m.t.dia);
  return true;
}
function dqClaimAll() {
  const d = dqData();
  if (!dqAllReady()) return false;
  d.all = 1;
  d.days++;
  const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  d.streak = d.last === y ? (d.streak | 0) + 1 : 1;
  d.last = xDay();
  const totem = d.days % 7 === 0 ? 1 : 0;
  xGive(8 + Math.min(10, d.streak), totem);
  banner('📅 오늘의 임무 모두 완료!', '#fde68a', 2600);
  return true;
}
MORE.push({
  id: 'dq', em: '📅', n: '일일 임무', d: '날마다 3개 · 보너스',
  badge: dqAnyReady,
  html() {
    const d = dqData();
    let h = `<p style="font-size:12px;opacity:.8;text-align:center">${xDay()} · 모두 끝낸 날 ${d.days}일${d.streak > 1 ? ' · 🔥 연속 ' + d.streak + '일' : ''}</p>`;
    dqToday().forEach(m => {
      const got = d.claim[m.t.id], pr = dqProg(m);
      h += `<div class="row" style="opacity:${got ? .55 : 1}"><div class="em">${got ? '✅' : m.t.em}</div><div class="tx"><b>${m.t.t(m.g)}</b><small>${fmt(pr)} / ${fmt(m.g)} · 보상 💎 ${m.t.dia}</small><div style="height:5px;background:#000a;border-radius:3px;margin-top:3px"><div style="height:100%;width:${Math.round(pr / m.g * 100)}%;background:#22c55e;border-radius:3px"></div></div></div>${dqReady(m) ? `<button class="eq" data-dq="${m.t.id}">받기</button>` : ''}</div>`;
    });
    h += `<div class="row"><div class="em">🎁</div><div class="tx"><b>세 임무 모두 완료 보너스</b><small>💎 ${8 + Math.min(10, d.streak | 0)} (연속일수만큼 더, 최대 +10) · 7일 모을 때마다 🪶 토템 1개</small></div>${dqAllReady() ? '<button class="eq" data-dq-all="1">받기</button>' : `<button class="dis">${d.all ? '받음' : '진행 중'}</button>`}</div>`;
    h += '<p style="font-size:11px;opacity:.65;text-align:center">임무는 게임을 하는 동안(판 안에서) 쌓여요. 이어하기로 이어서 해도 괜찮아요.</p>';
    return h;
  },
  bind(q) {
    q('[data-dq]').forEach(b => { b.onclick = () => { dqClaim(b.dataset.dq); renderLobby(); }; });
    q('[data-dq-all]').forEach(b => { b.onclick = () => { dqClaimAll(); renderLobby(); }; });
  }
});

/* =====================================================================
   ⭐ 탐험가 레벨과 재능: 경험치로 레벨이 오르고, 레벨마다 재능 점수 1점을 받아요
   - 경험치: 새벽 · 처치 · 아이 구출 · 상자 · 판 끝  /  재능은 새 판을 시작할 때 적용돼요
   ===================================================================== */
const LV_MAX = 60;
const TALENTS = [
  { id: 'hp', em: '❤️', n: '튼튼한 몸', d: '시작 최대 체력 +4', max: 10 },
  { id: 'fuel', em: '🔥', n: '불씨 모으기', d: '모닥불 시작 연료 +6', max: 8 },
  { id: 'snack', em: '🫐', n: '간식 주머니', d: '시작 베리 +1개', max: 5 },
  { id: 'dia', em: '💎', n: '반짝이는 눈', d: '얻는 다이아 +3%', max: 10 },
  { id: 'scrap', em: '🔧', n: '손재주', d: '제작대 시작 고철 점수 +2', max: 10 },
  { id: 'luck', em: '🍀', n: '행운의 손길', d: '상자를 열 때 아이템 하나 더 나올 확률 +6%', max: 8 },
  { id: 'blade', em: '🗡️', n: '날카로운 날', d: '모든 공격 피해 +2%', max: 10 },
  { id: 'rest', em: '🛏️', n: '꿀잠', d: '잘 때 체력 회복 +4', max: 5 }
];
function lvData() { return xs('lv', { xp: 0, spent: {}, resets: 0 }); }
function lvNeed(l) { return 60 + 40 * l; }                       // l → l+1 에 필요한 경험치
function lvInfo() {
  let xp = lvData().xp, l = 1;
  while (l < LV_MAX && xp >= lvNeed(l)) { xp -= lvNeed(l); l++; }
  return { lv: l, cur: l >= LV_MAX ? 0 : xp, need: l >= LV_MAX ? 0 : lvNeed(l) };
}
function lvSpent() { const sp = lvData().spent; return Object.keys(sp).reduce((a, k) => a + (sp[k] | 0), 0); }
function lvPoints() { return Math.max(0, lvInfo().lv - 1 - lvSpent()); }
function tRank(id) { return lvData().spent[id] | 0; }
function lvAddXp(n) {
  const before = lvInfo().lv;
  lvData().xp += Math.max(0, Math.round(n));
  const after = lvInfo().lv;
  if (after > before) { banner('⭐ 탐험가 Lv.' + after + '!', '#fde68a', 2600); toast('재능 점수를 받았어요 (로비 더보기 → 탐험가 재능)', 2800); }
}
function tBuy(id) {
  const t = TALENTS.find(x => x.id === id);
  if (!t || tRank(id) >= t.max || lvPoints() < 1) return false;
  lvData().spent[id] = tRank(id) + 1;
  sfx(900, .12);
  saveNow();
  return true;
}
function tReset() {
  const d = lvData();
  if (!lvSpent()) return false;
  const cost = 20;
  if (S.dia < cost) { toast('💎 다이아가 부족해요 (' + cost + ' 필요)'); return false; }
  S.dia -= cost; d.spent = {}; d.resets++;
  saveNow();
  return true;
}
XH.kill.push(() => lvAddXp(1));
XH.chest.push(() => lvAddXp(3));
XH.kid.push(() => lvAddXp(40));
XH.dawn.push(n => lvAddXp(10 + Math.floor(n / 5) * 5));
XH.runEnd.push(i => lvAddXp(i.won ? 400 : 15 + i.night * 2));
// 새 판 · 다이아 · 공격 · 상자 · 잠에 재능을 적용
const _xNewRun = newRun;
newRun = function (clsId) {
  const r = _xNewRun(clsId);
  r.maxHp += tRank('hp') * 4; r.hp = r.maxHp;
  r.fire.fuel = Math.min(FIRE_MAX[r.fire.lv], r.fire.fuel + tRank('fuel') * 6);
  for (let i = 0; i < tRank('snack'); i++) r.bag.push('berry');
  r.bench.pts += tRank('scrap') * 2;
  return r;
};
const _xAddDia = addDia;
addDia = function (n) { return _xAddDia(Math.max(1, Math.round(n * (1 + tRank('dia') * .03)))); };
const _xDmgMul = dmgMul;
dmgMul = function () { return _xDmgMul() * (1 + tRank('blade') * .02); };
const _xSleep = sleep;
sleep = function () {
  const was = R && R.slept;
  _xSleep();
  if (R && R.slept !== was && tRank('rest')) R.hp = Math.min(R.maxHp, R.hp + tRank('rest') * 4);
};
XH.chest.push(c => {
  const r = tRank('luck');
  if (r && Math.random() < r * .06) {
    const d = CHESTS[c.tier];
    addItem(pick(d.loot), c.x + rnd(-1, 1), c.z + 1.8, null, true);
    toast('🍀 행운! 아이템이 하나 더 나왔어요');
  }
});
MORE.push({
  id: 'tal', em: '⭐', n: '탐험가 재능', d: '레벨 · 재능 찍기',
  badge: () => lvPoints() > 0,
  html() {
    const li = lvInfo(), pts = lvPoints();
    let h = `<div style="text-align:center;margin:4px 0"><div style="font-size:28px;font-weight:900">⭐ Lv.${li.lv}${li.lv >= LV_MAX ? ' (최고)' : ''}</div>`;
    h += li.lv < LV_MAX ? `<div style="height:8px;background:#000a;border-radius:4px;margin:6px 0"><div style="height:100%;width:${Math.round(li.cur / li.need * 100)}%;background:#facc15;border-radius:4px"></div></div><small>경험치 ${fmt(li.cur)} / ${fmt(li.need)}</small>` : '';
    h += `<div style="margin-top:4px;font-size:14px">남은 재능 점수 <b style="color:#fde047">${pts}</b></div></div>`;
    TALENTS.forEach(t => {
      const r = tRank(t.id);
      h += `<div class="row"><div class="em">${t.em}</div><div class="tx"><b>${t.n} <small>${r} / ${t.max}</small></b><small>${t.d}</small></div><button class="${r >= t.max || !pts ? 'dis' : 'eq'}" ${r >= t.max || !pts ? '' : `data-tal="${t.id}"`}>${r >= t.max ? '최대' : '+1'}</button></div>`;
    });
    h += `<button class="btn" data-tal-reset="1" style="margin-top:6px" ${lvSpent() ? '' : 'disabled'}>🔄 재능 다시 찍기 (💎 20)</button>`;
    h += '<p style="font-size:11px;opacity:.65;text-align:center">재능은 새 게임을 시작할 때 적용돼요. 이어하기 중인 판에는 바뀌지 않아요.</p>';
    return h;
  },
  bind(q) {
    q('[data-tal]').forEach(b => { b.onclick = () => { tBuy(b.dataset.tal); renderLobby(); }; });
    q('[data-tal-reset]').forEach(b => { b.onclick = () => { tReset(); renderLobby(); }; });
  }
});

/* =====================================================================
   🕯️ 저주 도전: 새 판을 어렵게 만드는 대신 얻는 다이아를 늘려요
   - 저주를 고르고 '새 게임'을 시작하면 그 판에만 적용돼요 (이어하기 판에는 영향 없음)
   - 저주 하나마다 이번 판에서 얻는 💎 +25%
   ===================================================================== */
const CURSES = [
  { id: 'hungry', em: '🍽️', n: '허기', d: '배고픔이 60% 더 빨리 줄어요' },
  { id: 'strong', em: '💪', n: '강한 몬스터', d: '몬스터 체력 ×1.4' },
  { id: 'fierce', em: '🩸', n: '사나운 몬스터', d: '몬스터 공격력 ×1.3' },
  { id: 'dark', em: '🔦', n: '짙은 어둠', d: '손전등 배터리가 2.5배 빨리 닳아요' },
  { id: 'frail', em: '🥀', n: '약한 몸', d: '시작 최대 체력 -30' },
  { id: 'cold', em: '❄️', n: '찬바람', d: '모닥불 연료가 더 빨리 줄어요' }
];
const CU_BONUS = .25;
function cuData() { return xs('cu', { on: [], runs: 0, wins: 0, best: 0, bestN: 0 }); }
function cuHas(id) { return !!(R && R.cu && R.cu.indexOf(id) >= 0); }
function cuMul() { return 1 + CU_BONUS * (R && R.cu ? R.cu.length : 0); }
function cuToggle(id) {
  const d = cuData(), i = d.on.indexOf(id);
  if (!CURSES.some(c => c.id === id)) return false;
  if (i >= 0) d.on.splice(i, 1); else d.on.push(id);
  saveNow();
  return true;
}
const _cuNewRun = newRun;
newRun = function (clsId) {
  const r = _cuNewRun(clsId);
  const on = cuData().on.filter(id => CURSES.some(c => c.id === id));
  if (on.length) {
    r.cu = on.slice();
    if (on.indexOf('frail') >= 0) { r.maxHp = Math.max(30, r.maxHp - 30); r.hp = r.maxHp; }
  }
  return r;
};
const _cuSpawn = spawnMob;
spawnMob = function (kind, x, z, opt) {
  const m = _cuSpawn(kind, x, z, opt);
  if (cuHas('strong')) { m.hp *= 1.4; m.max *= 1.4; }
  if (cuHas('fierce')) m.dmg *= 1.3;
  return m;
};
const _cuSurv = updateSurvival;
updateSurvival = function (dt) {
  if (R && R.alive) {
    if (cuHas('hungry')) R.hunger = Math.max(0, R.hunger - 100 / 240 * .6 * dt);
    if (cuHas('dark') && R.flash && R.bat > 0) R.bat = Math.max(0, R.bat - 1.5 * dt);
  }
  _cuSurv(dt);
};
const _cuFire = updateFire;
updateFire = function (dt) {
  _cuFire(dt);
  if (R && R.alive && cuHas('cold') && R.fire.fuel > 0) R.fire.fuel = Math.max(0, R.fire.fuel - .35 * dt);
};
const _cuAdd = addDia;
addDia = function (n) { return _cuAdd(R && R.cu && R.alive ? Math.max(1, Math.round(n * cuMul())) : n); };
XH.runEnd.push(i => {
  if (!i.cu.length) return;
  const d = cuData();
  d.runs++;
  if (i.won) d.wins++;
  if (i.cu.length > d.best || (i.cu.length === d.best && i.night > d.bestN)) { d.best = i.cu.length; d.bestN = i.night; }
});
MORE.push({
  id: 'cu', em: '🕯️', n: '저주 도전', d: '어렵게 · 💎 더 많이',
  html() {
    const d = cuData(), n = d.on.length;
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">고른 저주 ${n}개 → 다음 <b>새 게임</b>의 💎 획득 ×${(1 + CU_BONUS * n).toFixed(2)}</p>`;
    CURSES.forEach(c => {
      const on = d.on.indexOf(c.id) >= 0;
      h += `<div class="row" style="${on ? 'outline:2px solid #a855f7' : ''}"><div class="em">${c.em}</div><div class="tx"><b>${c.n}</b><small>${c.d}</small></div><button class="${on ? 'eq' : 'dis'}" style="${on ? 'background:#a855f7;color:#fff' : ''}" data-cu="${c.id}">${on ? '선택됨' : '고르기'}</button></div>`;
    });
    h += `<p style="font-size:12px;opacity:.8;text-align:center">저주 도전 ${d.runs}판 · 완주 ${d.wins}번 · 최고 기록: 저주 ${d.best}개로 ${d.bestN}밤</p>`;
    h += '<p style="font-size:11px;opacity:.65;text-align:center">시작 화면의 🔥 새 게임을 누를 때 적용돼요. 이어하기 판에는 적용되지 않아요.</p>';
    return h;
  },
  bind(q) { q('[data-cu]').forEach(b => { b.onclick = () => { cuToggle(b.dataset.cu); renderLobby(); }; }); }
});

/* =====================================================================
   🧾 최근 기록: 마지막 20판의 결과와 클래스별 최고 기록
   ===================================================================== */
function hiData() { return xs('hi', { list: [], bestCls: {}, total: 0 }); }
XH.runEnd.push(i => {
  const d = hiData();
  d.total++;
  d.list.unshift({ t: Date.now(), n: i.night, w: i.won ? 1 : 0, k: i.st.kills, kid: i.kids, dia: i.st.dia, c: i.cls, cu: i.cu.length, ck: Math.round(i.clock) });
  if (d.list.length > 20) d.list.length = 20;
  if (i.night > (d.bestCls[i.cls] | 0)) d.bestCls[i.cls] = i.night;
});
function hiAvg(field) {
  const l = hiData().list;
  return l.length ? l.reduce((a, r) => a + (r[field] | 0), 0) / l.length : 0;
}
function hiMin(sec) { return Math.floor(sec / 60) + '분'; }
function hiClassName(id) { const c = CLASSES.find(x => x.id === id); return c ? c.em + c.n : id; }
function hiBars() {
  const l = hiData().list.slice(0, 12).reverse();
  if (!l.length) return '';
  const mx = Math.max(5, ...l.map(r => r.n));
  return '<div style="display:flex;align-items:flex-end;gap:3px;height:70px;margin:8px 0">' + l.map(r => `<div style="flex:1;text-align:center"><div style="height:${Math.max(3, Math.round(r.n / mx * 60))}px;background:${r.w ? '#facc15' : '#38bdf8'};border-radius:3px 3px 0 0"></div><div style="font-size:9px;opacity:.7">${r.n}</div></div>`).join('') + '</div><div style="font-size:10px;opacity:.6;text-align:center">최근 12판의 버틴 밤 (노랑 = 완주)</div>';
}
MORE.push({
  id: 'hi', em: '🧾', n: '최근 기록', d: '마지막 20판',
  html() {
    const d = hiData();
    if (!d.list.length) return '<p style="text-align:center;opacity:.75;margin:24px 0">아직 끝낸 판이 없어요. 한 판을 끝내면 여기에 기록돼요.</p>';
    let h = `<div class="stats"><span>평균 ${hiAvg('n').toFixed(1)}밤</span><span>평균 처치 ${hiAvg('k').toFixed(0)}</span><span>총 ${fmt(d.total)}판</span></div>` + hiBars();
    h += '<h3>🏅 클래스별 최고 기록</h3><div class="stats">' + Object.keys(d.bestCls).map(id => `<span>${hiClassName(id)} ${d.bestCls[id]}밤</span>`).join('') + '</div>';
    h += '<h3>📜 판마다 기록</h3>';
    d.list.forEach(r => {
      const dt = new Date(r.t);
      h += `<div class="row"><div class="em">${r.w ? '🏆' : '💀'}</div><div class="tx"><b>${r.n}밤 · ${hiClassName(r.c)}${r.cu ? ' · 🕯️' + r.cu : ''}</b><small>${dt.getMonth() + 1}/${dt.getDate()} ${('0' + dt.getHours()).slice(-2)}:${('0' + dt.getMinutes()).slice(-2)} · ⚔️ ${r.k} · 🧒 ${r.kid}/4 · 💎 +${r.dia} · ⏱️ ${hiMin(r.ck)}</small></div></div>`;
    });
    return h;
  }
});

/* =====================================================================
   📓 숲의 기록: 상자와 새벽에서 찾는 낡은 쪽지 16장을 모아 이야기를 읽어요
   - 상자를 열 때 낮은 확률로, 10번째 밤마다 반드시 한 장씩 찾아요
   ===================================================================== */
const NOTES = [
  { t: '첫 번째 쪽지', x: '캠핑을 온 가족이 길을 잃었다. 아빠는 모닥불을 지키겠다며 아이들을 텐트에 재웠다. 아침에 텐트는 비어 있었다.' },
  { t: '붉은 두건', x: '숲 깊은 곳에서 붉은 두건을 쓴 사람들이 노래를 부른다. 그들은 아이들이 "숲의 약속"이라고 말한다.' },
  { t: '사슴의 눈', x: '손전등을 비추면 사슴이 얼어붙는다. 하지만 불빛이 꺼지면 눈이 다시 반짝인다. 그건 사슴이 아니다.' },
  { t: '늑대의 규칙', x: '늑대는 모닥불 빛 안으로 들어오지 않는다. 하지만 불이 작아지는 순간을 정확히 안다.' },
  { t: '통나무 계산', x: '통나무 하나는 15, 석탄은 32, 연료통은 65. 밤마다 필요한 건 결국 숫자다.' },
  { t: '공룡 소년의 일기', x: '늑대 굴에 갇혔지만 무섭지 않다. 구해 줄 누군가가 올 거라고 믿는다.' },
  { t: '크라켄 소년의 낙서', x: '벽에 문어를 그렸다. 문어는 다리가 여덟 개라서 외롭지 않다고 한다.' },
  { t: '곰의 동굴', x: '곰은 겨울잠을 자지 않는다. 이 숲의 곰은 배가 고파서 잠들지 못한다.' },
  { t: '오징어 소년', x: '동굴 안은 차갑지만 가끔 아주 먼 곳에서 모닥불 냄새가 난다. 그쪽으로 가고 싶다.' },
  { t: '핏빛 달', x: '열 번째 밤마다 달이 붉어진다. 그날의 밤은 보통의 두 배로 길고 두 배로 시끄럽다.' },
  { t: '코알라 소년', x: '컬트 야영지의 가장 안쪽에 갇혀 있다. 신도들은 나를 "마지막 열쇠"라고 부른다.' },
  { t: '올빼미의 경고', x: '스물다섯 번째 밤부터 하늘에서 울음소리가 들린다. 고개를 들면 늦는다. 불 옆에 있어야 한다.' },
  { t: '요리사의 노트', x: '날고기는 배탈이 난다. 구운 고기는 힘이 난다. 스튜는 모든 걸 낫게 한다. 요리는 마법이다.' },
  { t: '지도 조각', x: '모닥불 레벨이 오를수록 안개가 물러난다. 안개 너머엔 더 큰 나무와 더 좋은 상자가 있다.' },
  { t: '마지막 약속', x: '아이들을 모두 불 곁으로 데려오면 숲은 약속을 지킬 것이다. 그리고 아침이 올 것이다.' },
  { t: '아침', x: '아흔아홉 번째 새벽, 숲에는 처음으로 새소리가 들렸다. 모닥불 곁에는 다섯 사람이 앉아 있었다.' }
];
const NOTE_REW = [
  { n: 4, dia: 5 }, { n: 8, dia: 12 }, { n: 12, dia: 25, totem: 1 }, { n: 16, dia: 50, totem: 1 }
];
function loData() { return xs('lo', { got: [], claim: {}, read: -1 }); }
function loFound(i) { return loData().got.indexOf(i) >= 0; }
function loGive(why) {
  const d = loData(), left = NOTES.map((n, i) => i).filter(i => d.got.indexOf(i) < 0);
  if (!left.length) return -1;
  const i = pick(left);
  d.got.push(i);
  toast('📓 낡은 쪽지를 찾았어요: ' + NOTES[i].t + (why ? ' (' + why + ')' : '') + ' · 로비 더보기에서 읽어요', 3200);
  saveNow();
  return i;
}
XH.chest.push(c => { if (Math.random() < .12) loGive('상자'); });
XH.dawn.push(n => { if (n % 10 === 0) loGive(n + '번째 밤'); });
function loReady(i) { return loData().got.length >= NOTE_REW[i].n && !loData().claim[NOTE_REW[i].n]; }
function loAnyReady() { return NOTE_REW.some((x, i) => loReady(i)); }
function loClaim(i) {
  if (!NOTE_REW[i] || !loReady(i)) return false;
  const r = NOTE_REW[i];
  loData().claim[r.n] = 1;
  xGive(r.dia, r.totem || 0);
  toast('📓 쪽지 ' + r.n + '장 보상! ' + xRewardText(r.dia, r.totem || 0));
  return true;
}
MORE.push({
  id: 'lo', em: '📓', n: '숲의 기록', d: '쪽지 16장 모으기',
  badge: loAnyReady,
  html() {
    const d = loData();
    let h = `<p style="font-size:12px;opacity:.8;text-align:center">모은 쪽지 ${d.got.length} / ${NOTES.length}</p>`;
    NOTE_REW.forEach((r, i) => {
      h += `<div class="row"><div class="em">${d.claim[r.n] ? '✅' : '🎁'}</div><div class="tx"><b>쪽지 ${r.n}장 모으기</b><small>${xRewardText(r.dia, r.totem || 0)}</small></div>${loReady(i) ? `<button class="eq" data-lo-r="${i}">받기</button>` : ''}</div>`;
    });
    h += '<h3>📜 쪽지 목록</h3><div class="grid">' + NOTES.map((n, i) => loFound(i) ? `<div class="cls ${d.read === i ? 'on' : ''}" data-lo="${i}"><div class="e">📜</div><b>${n.t}</b></div>` : `<div class="cls" style="opacity:.4"><div class="e">❔</div><b>아직 못 찾았어요</b></div>`).join('') + '</div>';
    if (d.read >= 0 && loFound(d.read)) h += `<div class="row" style="margin-top:8px;display:block"><b>${NOTES[d.read].t}</b><p style="margin:6px 0 0;font-size:13px;line-height:1.7">${NOTES[d.read].x}</p></div>`;
    return h;
  },
  bind(q) {
    q('[data-lo]').forEach(b => { b.onclick = () => { loData().read = +b.dataset.lo; renderLobby(); }; });
    q('[data-lo-r]').forEach(b => { b.onclick = () => { loClaim(+b.dataset.loR); renderLobby(); }; });
  }
});

/* =====================================================================
   🎒 시작 키트: 다이아로 일회용 키트를 사 두면, 새 게임을 시작할 때 하나를 골라 가져가요
   - 새 게임을 시작할 때 고른 키트 1개를 써요 (이어하기에서는 쓰지 않아요)
   ===================================================================== */
const KITS = [
  { id: 'snack', em: '🍱', n: '간식팩', d: '베리 3 · 당근 2 · 사과 1로 시작', dia: 5, bag: ['berry', 'berry', 'berry', 'carrot', 'carrot', 'apple'] },
  { id: 'med', em: '🩹', n: '의료팩', d: '붕대 3 · 구급상자 1로 시작', dia: 8, bag: ['bandage', 'bandage', 'bandage', 'medkit'] },
  { id: 'fire', em: '🔥', n: '불씨팩', d: '통나무 4 · 석탄 3 · 연료통 1로 시작', dia: 8, bag: ['log', 'log', 'log', 'log', 'coal', 'coal', 'coal', 'fuel'] },
  { id: 'axe', em: '🪓', n: '도끼팩', d: '좋은 도끼로 시작', dia: 10, fx: r => { r.axe = Math.max(r.axe, 1); } },
  { id: 'spear', em: '🔱', n: '창팩', d: '창과 붕대 1개로 시작', dia: 12, bag: ['bandage'], fx: r => { if (r.weps.indexOf('spear') < 0) r.weps.push('spear'); if (!r.wep) r.wep = 'spear'; } },
  { id: 'lamp', em: '🔦', n: '불빛팩', d: '강한 손전등 · 건전지 2개로 시작', dia: 15, bag: ['battery', 'battery'], fx: r => { r.light = Math.max(r.light, 1); r.bat = LIGHTS[r.light].bat; } },
  { id: 'gun', em: '🔫', n: '화약팩', d: '리볼버와 탄약 18발로 시작', dia: 20, fx: r => { if (r.weps.indexOf('revolver') < 0) r.weps.push('revolver'); r.ammo.rev += 18; if (!r.wep) r.wep = 'revolver'; } }
];
function kitData() { return xs('kit', { stock: {}, sel: '', used: 0 }); }
function kitStock(id) { return kitData().stock[id] | 0; }
function kitBuy(id, n) {
  const k = KITS.find(x => x.id === id), cnt = Math.max(1, n | 0);
  if (!k) return false;
  if (kitStock(id) + cnt > 20) { toast('키트는 20개까지 보관할 수 있어요'); return false; }
  if (S.dia < k.dia * cnt) { toast('💎 다이아가 부족해요 (' + k.dia * cnt + ' 필요)'); return false; }
  S.dia -= k.dia * cnt;
  kitData().stock[id] = kitStock(id) + cnt;
  sfx(700, .1); saveNow();
  return true;
}
function kitSelect(id) {
  const d = kitData();
  d.sel = d.sel === id ? '' : id;
  saveNow();
}
const _kitNewRun = newRun;
newRun = function (clsId) {
  const r = _kitNewRun(clsId);
  const d = kitData(), k = KITS.find(x => x.id === d.sel);
  if (k && kitStock(k.id) > 0) {
    d.stock[k.id]--; d.used++;
    (k.bag || []).forEach(it => r.bag.push(it));
    if (k.fx) k.fx(r);
    r.kit = k.id;
    if (kitStock(k.id) <= 0) d.sel = '';
  }
  return r;
};
XH.start.push(cont => { if (!cont && R && R.kit) { const k = KITS.find(x => x.id === R.kit); if (k) toast(k.em + ' ' + k.n + '을 가지고 시작했어요', 2600); } });
MORE.push({
  id: 'kit', em: '🎒', n: '시작 키트', d: '일회용 · 다이아로 구매',
  html() {
    const d = kitData();
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">💎 ${fmt(S.dia)} · 고른 키트: ${d.sel ? KITS.find(k => k.id === d.sel).em + KITS.find(k => k.id === d.sel).n : '없음'} · 지금까지 ${d.used}번 사용</p>`;
    KITS.forEach(k => {
      const st = kitStock(k.id), on = d.sel === k.id;
      h += `<div class="row" style="${on ? 'outline:2px solid #22c55e' : ''}"><div class="em">${k.em}</div><div class="tx"><b>${k.n} <small>보유 ${st}</small></b><small>${k.d}</small></div><div style="display:flex;flex-direction:column;gap:4px"><button class="eq" data-kit-buy="${k.id}">💎 ${k.dia}</button>${st ? `<button class="${on ? 'eq' : 'dis'}" data-kit-sel="${k.id}">${on ? '선택됨' : '고르기'}</button>` : ''}</div></div>`;
    });
    h += '<p style="font-size:11px;opacity:.65;text-align:center">주머니 칸이 5개라서, 키트 아이템이 많으면 처음엔 꽉 차 있을 수 있어요. 필요 없는 건 버리면 돼요.</p>';
    return h;
  },
  bind(q) {
    q('[data-kit-buy]').forEach(b => { b.onclick = () => { kitBuy(b.dataset.kitBuy, 1); renderLobby(); }; });
    q('[data-kit-sel]').forEach(b => { b.onclick = () => { kitSelect(b.dataset.kitSel); renderLobby(); }; });
  }
});

/* =====================================================================
   🧑‍🎓 클래스 숙련: 클래스마다 버틴 밤을 모아 단계 보상을 받아요
   - 새벽을 넘길 때마다 지금 쓰는 클래스에 1점 · 단계마다 💎 보상 (클래스별로 따로)
   ===================================================================== */
const CM_TIERS = [
  { n: 10, dia: 3, t: '입문' },
  { n: 30, dia: 6, t: '숙련' },
  { n: 70, dia: 12, t: '달인' },
  { n: 150, dia: 25, totem: 1, t: '전문가' }
];
function cmData() { return xs('cm', { pts: {}, claim: {}, wins: {} }); }
function cmPts(id) { return cmData().pts[id] | 0; }
function cmTier(id) { let t = -1; CM_TIERS.forEach((x, i) => { if (cmPts(id) >= x.n) t = i; }); return t; }
XH.dawn.push(() => { if (R) { const d = cmData(); d.pts[R.cls] = (d.pts[R.cls] | 0) + 1; } });
XH.runEnd.push(i => { if (i.won) { const d = cmData(); d.wins[i.cls] = (d.wins[i.cls] | 0) + 1; } });
function cmReady(id, i) { return cmPts(id) >= CM_TIERS[i].n && !cmData().claim[id + ':' + i]; }
function cmAnyReady() { return CLASSES.some(c => CM_TIERS.some((t, i) => cmReady(c.id, i))); }
function cmClaim(id, i) {
  if (!CM_TIERS[i] || !cmReady(id, i)) return false;
  const t = CM_TIERS[i];
  cmData().claim[id + ':' + i] = 1;
  xGive(t.dia, t.totem || 0);
  const c = CLASSES.find(x => x.id === id);
  toast((c ? c.em + c.n : id) + ' ' + t.t + ' 보상! ' + xRewardText(t.dia, t.totem || 0));
  return true;
}
function cmClaimAll() { let n = 0; CLASSES.forEach(c => CM_TIERS.forEach((t, i) => { if (cmClaim(c.id, i)) n++; })); return n; }
MORE.push({
  id: 'cm', em: '🧑‍🎓', n: '클래스 숙련', d: '클래스별 단계 보상',
  badge: cmAnyReady,
  html() {
    const d = cmData();
    let h = '<button class="btn y" data-cm-all="1" ' + (cmAnyReady() ? '' : 'disabled') + '>🎁 받을 보상 모두 받기</button>';
    CLASSES.forEach(c => {
      const own = !!S.cls[c.id], p = cmPts(c.id), t = cmTier(c.id), nx = CM_TIERS[t + 1];
      h += `<div class="row" style="flex-wrap:wrap;opacity:${own || p ? 1 : .5}"><div class="em">${c.em}</div><div class="tx"><b>${c.n} <small>${t >= 0 ? CM_TIERS[t].t : '미숙련'} · ${p}점${d.wins[c.id] ? ' · 완주 ' + d.wins[c.id] : ''}</small></b><small>${nx ? '다음 ' + nx.t + ' ' + p + ' / ' + nx.n : '최고 단계!'}</small></div>`;
      CM_TIERS.forEach((x, i) => { if (cmReady(c.id, i)) h += `<button class="eq" data-cm="${c.id}:${i}">${x.t} 💎${x.dia}</button>`; });
      h += '</div>';
    });
    return h;
  },
  bind(q) {
    q('[data-cm]').forEach(b => { b.onclick = () => { const p = b.dataset.cm.split(':'); cmClaim(p[0], +p[1]); renderLobby(); }; });
    q('[data-cm-all]').forEach(b => { b.onclick = () => { cmClaimAll(); renderLobby(); }; });
  }
});

/* =====================================================================
   🍲 요리 도감: 먹어 본 음식을 기록하고, 처음 먹은 음식마다 작은 보상을 받아요
   - 먹은 횟수 · 만든 스튜 · 구운 고기를 모아 보여 줘요
   ===================================================================== */
const FOODS = Object.keys(IT).filter(k => IT[k].food);
const CB_FIRST = { dia: 1 };
function cbkData() { return xs('cbk', { eat: {}, stew: 0, cooked: 0, rawHurt: 0, claim: {} }); }
function cbkCount(k) { return cbkData().eat[k] | 0; }
function cbkKinds() { return FOODS.filter(k => cbkCount(k) > 0).length; }
XH.eat.push(k => {
  const d = cbkData();
  const first = !d.eat[k];
  d.eat[k] = (d.eat[k] | 0) + 1;
  if (first && IT[k]) { S.dia += CB_FIRST.dia; toast('🍲 처음 먹은 음식! ' + IT[k].em + IT[k].n + ' 도감에 등록 (💎 +' + CB_FIRST.dia + ')', 2600); }
});
const _cbkStew = makeStew;
makeStew = function () {
  const n = R ? R.bag.filter(k => k === 'stew').length : 0;
  _cbkStew();
  if (R && R.bag.filter(k => k === 'stew').length > n) cbkData().stew++;
};
const _cbkCook = cookFood;
cookFood = function () {
  const raw = R ? R.bag.filter(k => IT[k].cook).length : 0;
  _cbkCook();
  if (raw) cbkData().cooked += raw;
};
const CBK_REW = [
  { n: 4, dia: 4, t: '음식 4종 맛보기' },
  { n: 8, dia: 10, t: '음식 8종 맛보기' },
  { n: FOODS.length, dia: 25, totem: 1, t: '모든 음식 맛보기' }
];
function cbkReady(i) { return cbkKinds() >= CBK_REW[i].n && !cbkData().claim[CBK_REW[i].n]; }
function cbkAnyReady() { return CBK_REW.some((x, i) => cbkReady(i)); }
function cbkClaim(i) {
  if (!CBK_REW[i] || !cbkReady(i)) return false;
  const r = CBK_REW[i];
  cbkData().claim[r.n] = 1;
  xGive(r.dia, r.totem || 0);
  toast('🍲 ' + r.t + ' 보상! ' + xRewardText(r.dia, r.totem || 0));
  return true;
}
MORE.push({
  id: 'cbk', em: '🍲', n: '요리 도감', d: '먹어 본 음식 기록',
  badge: cbkAnyReady,
  html() {
    const d = cbkData();
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">맛본 음식 ${cbkKinds()} / ${FOODS.length} · 스튜 ${d.stew}번 · 구운 고기 ${d.cooked}개</p>`;
    CBK_REW.forEach((r, i) => {
      h += `<div class="row"><div class="em">${d.claim[r.n] ? '✅' : '🎁'}</div><div class="tx"><b>${r.t}</b><small>${xRewardText(r.dia, r.totem || 0)}</small></div>${cbkReady(i) ? `<button class="eq" data-cbk="${i}">받기</button>` : ''}</div>`;
    });
    h += '<div class="grid">' + FOODS.map(k => {
      const c = cbkCount(k), d2 = IT[k];
      return `<div class="cls" style="opacity:${c ? 1 : .45}"><div class="e">${c ? d2.em : '❔'}</div><b>${c ? d2.n : '???'}</b>${c ? '배고픔 +' + d2.food + (d2.heal ? ' · 체력 +' + d2.heal : '') + '<br>먹은 횟수 ' + c : '아직 못 먹어 봤어요'}</div>`;
    }).join('') + '</div>';
    h += '<p style="font-size:11px;opacity:.65;text-align:center">💡 생고기는 모닥불 근처에서 구우면 배고픔 회복이 훨씬 커져요. 솥에서 고기 + 채소로 스튜를 만들 수도 있어요.</p>';
    return h;
  },
  bind(q) { q('[data-cbk]').forEach(b => { b.onclick = () => { cbkClaim(+b.dataset.cbk); renderLobby(); }; }); }
});

/* =====================================================================
   📊 내 기록과 칭호: 누적 기록을 한눈에 보고, 달성한 칭호를 골라 로비에 걸어요
   ===================================================================== */
const TITLES_X = [
  { id: 'rookie', n: '숲 초보', t: () => true },
  { id: 'camper', n: '불 지키는 사람', t: () => S.best >= 10 },
  { id: 'hunter', n: '밤의 사냥꾼', t: () => S.kills >= 300 },
  { id: 'savior', n: '아이들의 영웅', t: () => S.kids >= 20 },
  { id: 'cook', n: '숲속 요리사', t: () => cbkKinds() >= 8 },
  { id: 'lore', n: '기록 수집가', t: () => loData().got.length >= 8 },
  { id: 'cursed', n: '저주를 먹는 자', t: () => cuData().wins >= 1 },
  { id: 'daily', n: '성실한 탐험가', t: () => dqDays() >= 7 },
  { id: 'lv30', n: '숲의 베테랑', t: () => lvInfo().lv >= 30 },
  { id: 'king', n: '99일의 주인', t: () => S.wins >= 1 }
];
function stxData() { return xs('stx', { play: 0, title: 'rookie' }); }
function titleOwned(t) { try { return !!t.t(); } catch (e) { return false; } }
function titleNow() {
  const t = TITLES_X.find(x => x.id === stxData().title);
  return t && titleOwned(t) ? t : TITLES_X[0];
}
xTitleHtml = function () { return `<div style="text-align:center;font-size:12px;color:#fde68a;margin:-2px 0 6px">🎖️ ${titleNow().n} · ⭐ Lv.${lvInfo().lv}</div>`; };
const _stxUpdate = update;
update = function (dt) {
  _stxUpdate(dt);
  if (R && R.alive && !anyPanel()) stxData().play += dt;
};
function stxTime(sec) {
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60);
  return h ? h + '시간 ' + m + '분' : m + '분';
}
MORE.push({
  id: 'stx', em: '📊', n: '내 기록 · 칭호', d: '누적 기록 · 칭호 고르기',
  html() {
    const st = xs('st', ST_DEF), d = stxData();
    let h = '<div class="stats">' + [
      ['⏱️ 플레이', stxTime(d.play)], ['🌅 새벽', fmt(st.dawns)], ['⚔️ 처치', fmt(S.kills)], ['🪓 벌목', fmt(st.chopped)],
      ['📦 상자', fmt(st.chests)], ['🍖 식사', fmt(st.eaten)], ['🧒 구출', fmt(S.kids)], ['🏆 완주', fmt(S.wins)],
      ['🔥 판 수', fmt(S.runs)], ['🪶 토템', fmt(S.totems)]
    ].map(x => `<span>${x[0]} ${x[1]}</span>`).join('') + '</div>';
    h += '<h3>🎖️ 칭호 (달성하면 고를 수 있어요)</h3>';
    TITLES_X.forEach(t => {
      const ok = titleOwned(t), on = titleNow().id === t.id;
      h += `<div class="row" style="opacity:${ok ? 1 : .45}"><div class="em">${ok ? '🎖️' : '🔒'}</div><div class="tx"><b>${t.n}</b></div>${ok ? `<button class="${on ? 'eq' : 'dis'}" data-ti="${t.id}">${on ? '착용 중' : '착용'}</button>` : ''}</div>`;
    });
    return h;
  },
  bind(q) { q('[data-ti]').forEach(b => { b.onclick = () => { stxData().title = b.dataset.ti; saveNow(); renderLobby(); }; }); }
});

/* =====================================================================
   🌅 새벽의 갈림길: 밤을 넘기면 가끔 숲의 사건이 일어나 선택을 해야 해요
   - 선택마다 얻는 것과 잃는 것이 달라요 · 선택하는 동안 시간은 멈춰요
   - 새벽 이후 약 45% 확률 (2밤째부터), 같은 사건이 연달아 나오지 않아요
   ===================================================================== */
const EVT_CHANCE = .45;
function evBag(k, n) { let c = 0; for (let i = 0; i < n; i++) if (R.bag.length < sackCap()) { R.bag.push(k); c++; } return c; }
function evHas(k, n) { return bagCount(k) >= n; }
function evTake(k, n) { for (let i = 0; i < n; i++) bagTake(k); }
const EVENTS = [
  { id: 'wander', em: '🧙', t: '떠돌이 여행자', d: '해진 망토의 여행자가 모닥불 곁에 앉아요. "먹을 것 좀 나눠 줄래요?"',
    o: [
      { t: '당근 1개를 나눠 준다', ok: () => evHas('carrot', 1), fx: () => { evTake('carrot', 1); const v = addDia(3); return '여행자가 고마워하며 💎 +' + v + '을 건네요.'; } },
      { t: '모른 척한다', fx: () => '여행자는 조용히 떠났어요.' }
    ] },
  { id: 'well', em: '⛲', t: '오래된 우물', d: '이끼 낀 우물에서 맑은 물소리가 나요.',
    o: [
      { t: '물을 마신다', fx: () => { R.hp = Math.min(R.maxHp, R.hp + 30); R.hunger = Math.min(100, R.hunger + 10); return '시원해요! 체력 +30, 배고픔 +10.'; } },
      { t: '병에 담아 간다', fx: () => { const n = evBag('bandage', 1); return n ? '붕대를 만드는 데 쓸 깨끗한 물을 챙겼어요. (붕대 +1)' : '주머니가 가득 차서 가져갈 수 없었어요.'; } }
    ] },
  { id: 'wolfpup', em: '🐺', t: '다친 새끼 늑대', d: '덤불 속에서 다친 새끼 늑대가 떨고 있어요.',
    o: [
      { t: '붕대를 감아 준다', ok: () => evHas('bandage', 1), fx: () => { evTake('bandage', 1); R.hunger = Math.min(100, R.hunger + 20); const n = evBag('foot', 1); return '늑대는 고마운 듯 꼬리를 흔들며 사라졌어요. 행운의 토끼 발이 남아 있어요.' + (n ? '' : ' (주머니가 가득 차 못 가져갔어요)'); } },
      { t: '조용히 지나간다', fx: () => '새끼 늑대의 울음이 멀어져요.' }
    ] },
  { id: 'trader', em: '🧳', t: '숲 상인', d: '상인이 낡은 가방을 열어요. "고철을 주면 좋은 걸 줄게요."',
    o: [
      { t: '볼트 2개를 건넨다', ok: () => evHas('bolt', 2), fx: () => { evTake('bolt', 2); const n = evBag('medkit', 1); return n ? '구급상자를 받았어요!' : '주머니가 가득 차 거래가 취소됐어요.'; } },
      { t: '철판 1개를 건넨다', ok: () => evHas('sheet', 1), fx: () => { evTake('sheet', 1); const n = evBag('battery', 2); return '건전지 ' + n + '개를 받았어요.'; } },
      { t: '거래하지 않는다', fx: () => '상인은 어깨를 으쓱하고 떠났어요.' }
    ] },
  { id: 'cache', em: '📦', t: '버려진 보급품', d: '나무 밑에 비에 젖은 보급품 상자가 있어요. 자물쇠가 단단해요.',
    o: [
      { t: '억지로 연다 (체력 -10)', fx: () => { R.hp = Math.max(1, R.hp - 10); const a = evBag('coal', 2), b = evBag('ammo1', 1); return '열었어요! 석탄 ' + a + '개와 탄약 ' + b + '개를 얻었어요.'; } },
      { t: '그냥 둔다', fx: () => '욕심은 금물이에요.' }
    ] },
  { id: 'camp', em: '⛺', t: '버려진 텐트', d: '누가 급하게 떠난 듯한 텐트예요. 안에 먹다 만 음식이 있어요.',
    o: [
      { t: '음식을 먹는다', fx: () => { R.hunger = Math.min(100, R.hunger + 35); if (Math.random() < .3) { R.hp -= 8; return '상한 음식이었어요… 배고픔 +35, 체력 -8.'; } return '다행히 멀쩡해요! 배고픔 +35.'; } },
      { t: '쓸 만한 걸 챙긴다', fx: () => { const n = evBag(pick(['bolt', 'sheet', 'coal']), 2); return '쓸 만한 물건을 ' + n + '개 챙겼어요.'; } }
    ] },
  { id: 'owlnest', em: '🦉', t: '올빼미 둥지', d: '높은 나무 위 둥지에서 반짝이는 것이 보여요.',
    o: [
      { t: '올라가 본다 (체력 -12)', fx: () => { R.hp = Math.max(1, R.hp - 12); if (Math.random() < .55) { const v = addDia(4); return '반짝이는 보석을 찾았어요! 💎 +' + v; } return '둥지는 비어 있었어요.'; } },
      { t: '올려다보기만 한다', fx: () => '올빼미가 부엉 하고 울었어요.' }
    ] },
  { id: 'spring', em: '🌳', t: '쓰러진 큰 나무', d: '밤사이 큰 나무가 쓰러져 있어요. 통나무를 많이 얻을 수 있겠어요.',
    o: [
      { t: '통나무를 챙긴다', fx: () => { const n = evBag('log', 4); return '통나무 ' + n + '개를 챙겼어요.'; } },
      { t: '모닥불에 바로 넣는다', fx: () => { R.fire.fuel = Math.min(FIRE_MAX[R.fire.lv], R.fire.fuel + 30); return '모닥불이 환하게 타올라요. (연료 +30)'; } }
    ] },
  { id: 'fog', em: '🌫️', t: '짙은 안개의 속삭임', d: '안개 속에서 누군가 속삭여요. "불을 줄이면 아이를 찾을 수 있어…"',
    o: [
      { t: '귀 기울인다 (연료 -20)', fx: () => { R.fire.fuel = Math.max(5, R.fire.fuel - 20); const v = addDia(6); return '손에 차가운 💎 +' + v + '이 쥐어져 있어요.'; } },
      { t: '귀를 막는다', fx: () => '속삭임이 점점 작아져요.' }
    ] },
  { id: 'cultist', em: '🔴', t: '도망친 신도', d: '붕대를 감은 신도가 무릎을 꿇어요. "제발… 살려 주세요."',
    o: [
      { t: '음식을 준다', ok: () => R.bag.some(k => IT[k].food), fx: () => { const f = R.bag.find(k => IT[k].food); bagTake(f); R.maxHp += 5; return '신도는 숲의 비밀을 알려 줬어요. 최대 체력 +5!'; } },
      { t: '쫓아낸다', fx: () => '신도는 비틀거리며 숲으로 사라졌어요.' }
    ] },
  { id: 'mushroom', em: '🍄', t: '빛나는 버섯', d: '푸른 빛을 내는 버섯 무리가 있어요.',
    o: [
      { t: '먹어 본다', fx: () => { const r = Math.random(); if (r < .5) { R.hp = Math.min(R.maxHp, R.hp + 50); return '몸에 힘이 솟아요! 체력 +50.'; } if (r < .8) { R.hunger = Math.min(100, R.hunger + 40); return '든든해요! 배고픔 +40.'; } R.hp = Math.max(1, R.hp - 25); return '배가 아파요… 체력 -25.'; } },
      { t: '구경만 한다', fx: () => '버섯은 은은하게 빛나요.' }
    ] },
  { id: 'radio', em: '📻', t: '지직거리는 라디오', d: '풀숲에서 낡은 라디오가 신호를 잡았어요. 누군가의 목소리가 들려요.',
    o: [
      { t: '주파수를 맞춰 본다', fx: () => { const k = pick(['아이는 동쪽 어딘가에…', '모닥불을 키워야 안개가 물러나', '밤 10의 배수엔 달이 붉어져']); return '들려요: "' + k + '"'; } },
      { t: '라디오를 챙긴다', fx: () => { const n = evBag('radio', 1); return n ? '낡은 라디오를 챙겼어요. (제작대에서 고철 점수가 돼요)' : '주머니가 가득 찼어요.'; } }
    ] },
  { id: 'bear', em: '🐻', t: '잠든 곰', d: '커다란 곰이 바위 틈에서 코를 골고 있어요.',
    o: [
      { t: '몰래 지나간다', fx: () => { if (Math.random() < .7) return '숨을 죽이고 지나갔어요.'; R.hp = Math.max(1, R.hp - 20); return '곰이 깨어 앞발로 쳤어요! 체력 -20.'; } },
      { t: '곁에 있는 먹이를 훔친다', fx: () => { const n = evBag('steak', 1); if (Math.random() < .5) { R.hp = Math.max(1, R.hp - 25); return '스테이크를 훔쳤지만 곰이 깼어요! 체력 -25.'; } return '스테이크 ' + n + '개를 훔쳤어요!'; } }
    ] },
  { id: 'fireflies', em: '✨', t: '반딧불이 떼', d: '수많은 반딧불이가 모닥불 주위를 빙글빙글 돌아요.',
    o: [
      { t: '잠시 바라본다', fx: () => { R.hp = Math.min(R.maxHp, R.hp + 15); R.stam = 100; return '마음이 편안해져요. 체력 +15, 기력이 가득 찼어요.'; } },
      { t: '손전등을 충전한다', fx: () => { R.bat = LIGHTS[R.light].bat; return '손전등 배터리가 가득 찼어요!'; } }
    ] },
  { id: 'scrapyard', em: '🚗', t: '낡은 자동차', d: '이끼 낀 자동차가 나무 사이에 서 있어요. 쓸 만한 부품이 있을지도 몰라요.',
    o: [
      { t: '타이어를 떼어 간다', fx: () => { const n = evBag('tire', 1); return n ? '타이어를 챙겼어요. (연료로도 고철로도 좋아요)' : '주머니가 가득 찼어요.'; } },
      { t: '트렁크를 뒤진다', fx: () => { const k = pick(['fuel', 'battery', 'medkit', 'ammo2']); const n = evBag(k, 1); return n ? IT[k].em + ' ' + IT[k].n + '을(를) 찾았어요!' : '주머니가 가득 찼어요.'; } }
    ] }
];
const EV = { last: '', open: false, shown: 0 };
function evData() { return xs('ev', { seen: {}, n: 0, picks: 0 }); }
function evShow(ev) {
  const avail = ev.o.map(o => !o.ok || o.ok());
  let h = `<h2>${ev.em} ${ev.t}</h2><p style="text-align:center;font-size:14px;line-height:1.7;margin:4px 0 10px">${ev.d}</p>`;
  ev.o.forEach((o, i) => { h += `<button class="btn ${avail[i] ? 'g' : ''}" data-evo="${i}" ${avail[i] ? '' : 'disabled'} style="margin:6px 0">${o.t}${avail[i] ? '' : ' (조건이 안 돼요)'}</button>`; });
  showInfo(h);
  EV.open = true;
  document.querySelectorAll('#infoCard [data-evo], [data-evo]').forEach(b => {
    b.onclick = () => {
      const o = ev.o[+b.dataset.evo];
      if (!o || (o.ok && !o.ok())) return;
      const txt = o.fx();
      evData().picks++;
      EV.open = false;
      showInfo(`<h2>${ev.em} ${ev.t}</h2><p style="text-align:center;font-size:14px;line-height:1.7">${txt}</p><button class="btn g" id="evOk">계속하기</button>`);
      $('evOk').onclick = () => { closeAll(); updateHud(true); };
      sfx(660, .12); updateHud(true);
    };
  });
}
function evPick() {
  const list = EVENTS.filter(e => e.id !== EV.last);
  return pick(list);
}
function evTrigger(force) {
  if (!R || !R.alive || anyPanel()) return false;
  const ev = force && typeof force === 'object' ? force : evPick();
  EV.last = ev.id;
  const d = evData();
  d.n++; d.seen[ev.id] = (d.seen[ev.id] | 0) + 1;
  evShow(ev);
  return true;
}
XH.dawn.push(n => {
  if (n < 1 || !optOn('events') || Math.random() > EVT_CHANCE) return;
  setTimeout(() => { if (R && R.alive && !anyPanel()) evTrigger(); }, 2600);
});
MORE.push({
  id: 'ev', em: '🌅', n: '새벽의 갈림길', d: '만난 사건 기록',
  html() {
    const d = evData();
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">밤을 넘기면 가끔 숲의 사건을 만나요 · 지금까지 ${d.n}번 · 선택 ${d.picks}번 · 만난 종류 ${Object.keys(d.seen).length} / ${EVENTS.length}</p>`;
    h += '<div class="grid">' + EVENTS.map(e => d.seen[e.id] ? `<div class="cls"><div class="e">${e.em}</div><b>${e.t}</b>${d.seen[e.id]}번 만남</div>` : '<div class="cls" style="opacity:.4"><div class="e">❔</div><b>???</b>아직 못 만났어요</div>').join('') + '</div>';
    return h;
  }
});

/* =====================================================================
   🏕️ 캠프 꾸미기: 다이아로 캠프 시설을 지어 두면 새 판을 시작할 때 도움이 돼요
   - 시설마다 3단계 · 단계가 오를수록 비싸지고 효과도 커져요 (새 게임을 시작할 때 적용)
   ===================================================================== */
const CAMPB = [
  { id: 'tent', em: '⛺', n: '튼튼한 텐트', d: lv => `시작 최대 체력 +${lv * 8}`, costs: [10, 25, 60] },
  { id: 'woodpile', em: '🪵', n: '장작더미', d: lv => `시작 모닥불 연료 +${lv * 10}`, costs: [8, 20, 50] },
  { id: 'garden', em: '🥕', n: '텃밭', d: lv => `시작 당근 +${lv}개`, costs: [8, 18, 45] },
  { id: 'workshop', em: '🔨', n: '작업대', d: lv => `제작대 시작 고철 점수 +${lv * 4}`, costs: [12, 30, 70] },
  { id: 'lamp', em: '🏮', n: '등불 걸이', d: lv => `시작 손전등 배터리 가득 + 건전지 ${lv >= 2 ? 1 : 0}개`, costs: [10, 24, 55] },
  { id: 'bell', em: '🔔', n: '경보 종', d: lv => `새벽에 체력 ${lv * 3} 회복`, costs: [15, 35, 80] }
];
function campData() { return xs('camp', { lv: {} }); }
function campLv(id) { return campData().lv[id] | 0; }
function campCost(c) { const l = campLv(c.id); return l >= c.costs.length ? 0 : c.costs[l]; }
function campBuy(id) {
  const c = CAMPB.find(x => x.id === id);
  if (!c || campLv(id) >= c.costs.length) return false;
  const cost = campCost(c);
  if (S.dia < cost) { toast('💎 다이아가 부족해요 (' + cost + ' 필요)'); return false; }
  S.dia -= cost;
  campData().lv[id] = campLv(id) + 1;
  sfx(520, .1); setTimeout(() => sfx(780, .15), 90);
  saveNow();
  return true;
}
function campTotal() { return CAMPB.reduce((a, c) => a + campLv(c.id), 0); }
const _campNewRun = newRun;
newRun = function (clsId) {
  const r = _campNewRun(clsId);
  r.maxHp += campLv('tent') * 8; r.hp = r.maxHp;
  r.fire.fuel = Math.min(FIRE_MAX[r.fire.lv], r.fire.fuel + campLv('woodpile') * 10);
  for (let i = 0; i < campLv('garden'); i++) r.bag.push('carrot');
  r.bench.pts += campLv('workshop') * 4;
  if (campLv('lamp') >= 1) r.bat = LIGHTS[r.light].bat;
  if (campLv('lamp') >= 2) r.bag.push('battery');
  return r;
};
XH.dawn.push(() => { const b = campLv('bell'); if (R && R.alive && b) R.hp = Math.min(R.maxHp, R.hp + b * 3); });
function campScene() {
  const row = CAMPB.map(c => campLv(c.id) ? c.em.repeat(campLv(c.id)) : '▫️').join(' ');
  return `<div style="text-align:center;font-size:24px;letter-spacing:2px;padding:10px;background:#0a110b;border-radius:12px;margin-bottom:6px">${row}</div>`;
}
MORE.push({
  id: 'camp', em: '🏕️', n: '캠프 꾸미기', d: '시설 지어 영구 보너스',
  html() {
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">💎 ${fmt(S.dia)} · 지은 단계 ${campTotal()} / ${CAMPB.length * 3}</p>` + campScene();
    CAMPB.forEach(c => {
      const l = campLv(c.id), cost = campCost(c);
      h += `<div class="row"><div class="em">${c.em}</div><div class="tx"><b>${c.n} <small>Lv.${l} / ${c.costs.length}</small></b><small>${l ? '지금: ' + c.d(l) : '아직 짓지 않았어요'}</small>${l < c.costs.length ? `<small>다음: ${c.d(l + 1)}</small>` : ''}</div>${cost ? `<button class="eq" data-camp="${c.id}">💎 ${cost}</button>` : '<button class="dis">최대</button>'}</div>`;
    });
    h += '<p style="font-size:11px;opacity:.65;text-align:center">새 게임을 시작할 때 적용돼요. 이어하기 판에는 바뀌지 않아요.</p>';
    return h;
  },
  bind(q) { q('[data-camp]').forEach(b => { b.onclick = () => { campBuy(b.dataset.camp); renderLobby(); }; }); }
});

/* =====================================================================
   🗓️ 주간 도전: 한 주 동안 이어지는 큰 목표 4개 (월요일에 새로 바뀌어요)
   - 일일 임무보다 목표가 크고 보상도 커요
   ===================================================================== */
const WK_POOL = [
  { id: 'kill', em: '⚔️', t: n => `몬스터 ${n}마리 처치`, ev: 'kill', min: 80, max: 200, step: 20, dia: 15 },
  { id: 'cult', em: '🔴', t: n => `컬트 신도 ${n}명 처치`, ev: 'kill', f: m => !!m.def.human, min: 20, max: 50, step: 5, dia: 18 },
  { id: 'chop', em: '🪓', t: n => `나무 ${n}그루 베기`, ev: 'chop', min: 150, max: 400, step: 50, dia: 15 },
  { id: 'chest', em: '📦', t: n => `상자 ${n}개 열기`, ev: 'chest', min: 15, max: 35, step: 5, dia: 15 },
  { id: 'eat', em: '🍖', t: n => `음식 ${n}번 먹기`, ev: 'eat', min: 25, max: 60, step: 5, dia: 12 },
  { id: 'dawn', em: '☀️', t: n => `새벽 ${n}번 맞이`, ev: 'dawn', min: 12, max: 30, step: 3, dia: 18 },
  { id: 'kid', em: '🧒', t: n => `아이 ${n}명 구하기`, ev: 'kid', min: 3, max: 6, step: 1, dia: 20 },
  { id: 'night', em: '🌙', t: n => `한 판에서 ${n}번째 밤 넘기기`, ev: 'night', min: 15, max: 40, step: 5, dia: 25 }
];
function wkKey(t) {
  const d = new Date(t || Date.now());
  const day = (d.getUTCDay() + 6) % 7;                       // 월요일 = 0
  const mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day));
  return mon.toISOString().slice(0, 10);
}
function wkData() {
  const d = xs('wk', { key: '', p: {}, claim: {}, all: 0, weeks: 0 });
  if (d.key !== wkKey()) { d.key = wkKey(); d.p = {}; d.claim = {}; d.all = 0; }
  return d;
}
function wkToday() {
  const rnd2 = mulberry(dqHash('f99-week-' + wkKey()));
  const pool = WK_POOL.slice(), out = [];
  while (out.length < 4 && pool.length) {
    const t = pool.splice(Math.floor(rnd2() * pool.length), 1)[0];
    const steps = Math.floor((t.max - t.min) / t.step) + 1;
    out.push({ t, g: t.min + Math.floor(rnd2() * steps) * t.step });
  }
  return out;
}
function wkProg(m) { return Math.min(m.g, wkData().p[m.t.id] | 0); }
function wkAdd(ev, amt, mob) {
  const d = wkData();
  wkToday().forEach(m => {
    if (m.t.ev !== ev) return;
    if (m.t.f && (!mob || !m.t.f(mob))) return;
    const cur = d.p[m.t.id] | 0;
    d.p[m.t.id] = ev === 'night' ? Math.max(cur, amt) : cur + amt;
    if (cur < m.g && d.p[m.t.id] >= m.g) toast('🗓️ 주간 도전 달성: ' + m.t.t(m.g) + '!', 2600);
  });
}
XH.kill.push(m => wkAdd('kill', 1, m));
XH.chop.push(n => wkAdd('chop', n));
XH.chest.push(() => wkAdd('chest', 1));
XH.eat.push(() => wkAdd('eat', 1));
XH.dawn.push(n => { wkAdd('dawn', 1); wkAdd('night', n); });
XH.kid.push(() => wkAdd('kid', 1));
function wkReady(m) { return wkProg(m) >= m.g && !wkData().claim[m.t.id]; }
function wkAllReady() { const d = wkData(); return !d.all && wkToday().every(m => d.claim[m.t.id]); }
function wkAnyReady() { return wkToday().some(wkReady) || wkAllReady(); }
function wkClaim(id) {
  const m = wkToday().find(x => x.t.id === id);
  if (!m || !wkReady(m)) return false;
  wkData().claim[id] = 1;
  xGive(m.t.dia);
  toast('🗓️ 주간 도전 보상! 💎 ' + m.t.dia);
  return true;
}
function wkClaimAll() {
  if (!wkAllReady()) return false;
  const d = wkData();
  d.all = 1; d.weeks++;
  xGive(40, 1);
  banner('🗓️ 이번 주 도전 모두 완료!', '#fde68a', 2600);
  return true;
}
function wkLeftDays() { const d = new Date(); return 7 - ((d.getUTCDay() + 6) % 7); }
MORE.push({
  id: 'wk', em: '🗓️', n: '주간 도전', d: '월요일마다 새로 · 큰 보상',
  badge: wkAnyReady,
  html() {
    const d = wkData();
    let h = `<p style="font-size:12px;opacity:.8;text-align:center">이번 주(${d.key} ~) · 약 ${wkLeftDays()}일 남음 · 모두 끝낸 주 ${d.weeks}번</p>`;
    wkToday().forEach(m => {
      const got = d.claim[m.t.id], pr = wkProg(m);
      h += `<div class="row" style="opacity:${got ? .55 : 1}"><div class="em">${got ? '✅' : m.t.em}</div><div class="tx"><b>${m.t.t(m.g)}</b><small>${fmt(pr)} / ${fmt(m.g)} · 보상 💎 ${m.t.dia}</small><div style="height:5px;background:#000a;border-radius:3px;margin-top:3px"><div style="height:100%;width:${Math.round(pr / m.g * 100)}%;background:#a855f7;border-radius:3px"></div></div></div>${wkReady(m) ? `<button class="eq" data-wk="${m.t.id}">받기</button>` : ''}</div>`;
    });
    h += `<div class="row"><div class="em">🎁</div><div class="tx"><b>네 가지 모두 완료 보너스</b><small>💎 40 · 🪶 토템 1개</small></div>${wkAllReady() ? '<button class="eq" data-wk-all="1">받기</button>' : `<button class="dis">${d.all ? '받음' : '진행 중'}</button>`}</div>`;
    return h;
  },
  bind(q) {
    q('[data-wk]').forEach(b => { b.onclick = () => { wkClaim(b.dataset.wk); renderLobby(); }; });
    q('[data-wk-all]').forEach(b => { b.onclick = () => { wkClaimAll(); renderLobby(); }; });
  }
});

/* =====================================================================
   🎰 오늘의 행운 상자: 하루에 한 번 공짜로 열 수 있고, 다이아를 내면 더 열 수 있어요
   - 상자 안에는 💎 · 🪶 · 시작 키트 · 경험치가 들어 있어요 (확률은 아래 표에 모두 적어 뒀어요)
   ===================================================================== */
const LUCKY = [
  { w: 34, em: '💎', t: '다이아 2개', fx: () => { S.dia += 2; } },
  { w: 24, em: '💎', t: '다이아 5개', fx: () => { S.dia += 5; } },
  { w: 10, em: '💎', t: '다이아 12개', fx: () => { S.dia += 12; } },
  { w: 3, em: '💎', t: '다이아 40개', fx: () => { S.dia += 40; } },
  { w: 8, em: '⭐', t: '경험치 120', fx: () => lvAddXp(120) },
  { w: 6, em: '🍱', t: '간식팩 1개', fx: () => { kitData().stock.snack = Math.min(20, kitStock('snack') + 1); } },
  { w: 6, em: '🩹', t: '의료팩 1개', fx: () => { kitData().stock.med = Math.min(20, kitStock('med') + 1); } },
  { w: 4, em: '🔥', t: '불씨팩 1개', fx: () => { kitData().stock.fire = Math.min(20, kitStock('fire') + 1); } },
  { w: 3, em: '🪶', t: '부활 토템 1개', fx: () => { S.totems++; } },
  { w: 2, em: '🔫', t: '화약팩 1개', fx: () => { kitData().stock.gun = Math.min(20, kitStock('gun') + 1); } }
];
const LUCKY_COST = 6;
function luData() { return xs('lu', { day: '', free: 0, n: 0, spent: 0, log: [] }); }
function luFreeLeft() { const d = luData(); return d.day === xDay() && d.free ? 0 : 1; }
function luTotalW() { return LUCKY.reduce((a, x) => a + x.w, 0); }
function luRoll(r) {
  let x = (r === undefined ? Math.random() : r) * luTotalW();
  for (const it of LUCKY) { x -= it.w; if (x <= 0) return it; }
  return LUCKY[0];
}
function luOpen(paid) {
  const d = luData();
  if (paid) {
    if (S.dia < LUCKY_COST) { toast('💎 다이아가 부족해요 (' + LUCKY_COST + ' 필요)'); return null; }
    S.dia -= LUCKY_COST; d.spent += LUCKY_COST;
  } else {
    if (!luFreeLeft()) return null;
    d.day = xDay(); d.free = 1;
  }
  const it = luRoll();
  it.fx();
  d.n++;
  d.log.unshift(it.em + ' ' + it.t);
  if (d.log.length > 8) d.log.length = 8;
  sfx(600, .12); setTimeout(() => sfx(900, .15), 100); setTimeout(() => sfx(1250, .2), 200);
  saveNow();
  return it;
}
let luLast = null;
MORE.push({
  id: 'lu', em: '🎰', n: '행운 상자', d: '하루 한 번 공짜',
  badge: () => luFreeLeft() > 0,
  html() {
    const d = luData(), tw = luTotalW();
    let h = `<div style="text-align:center;margin:6px 0"><div style="font-size:46px">${luLast ? luLast.em : '🎁'}</div><b>${luLast ? luLast.t + ' 획득!' : '상자를 열어 보세요'}</b></div>`;
    h += `<button class="btn ${luFreeLeft() ? 'g' : ''}" data-lu="free" ${luFreeLeft() ? '' : 'disabled'}>🎁 오늘의 공짜 상자 ${luFreeLeft() ? '열기' : '(내일 또 와요)'}</button>`;
    h += `<button class="btn y" data-lu="paid">💎 ${LUCKY_COST}로 한 번 더 열기</button>`;
    h += `<h3>📊 나올 수 있는 것 (확률)</h3><div class="stats">${LUCKY.map(x => `<span>${x.em} ${x.t} ${(x.w / tw * 100).toFixed(0)}%</span>`).join('')}</div>`;
    if (d.log.length) h += `<p style="font-size:12px;opacity:.8;text-align:center">최근: ${d.log.join(' · ')}</p>`;
    h += `<p style="font-size:11px;opacity:.65;text-align:center">지금까지 ${d.n}번 열었고 유료로 💎 ${d.spent}를 썼어요. 유료 상자는 다이아가 손해일 수 있어요.</p>`;
    return h;
  },
  bind(q) {
    q('[data-lu]').forEach(b => { b.onclick = () => { const it = luOpen(b.dataset.lu === 'paid'); if (it) luLast = it; renderLobby(); }; });
  }
});

/* =====================================================================
   🧪 숲 연구소: 시간이 지나야 끝나는 연구로 영구 효과를 키워요
   - 한 번에 연구 하나 · 시간은 실제 시간으로 흘러요 (게임을 꺼 둬도 계속돼요)
   - 급하면 💎로 남은 시간을 당길 수 있어요
   ===================================================================== */
const RS_MIN = 60000;
const RESEARCH = [
  { id: 'butcher', em: '🔪', n: '해체술', d: lv => `몬스터가 고기 조각을 더 떨어뜨려요 (+${lv * 8}% 확률)`, max: 5 },
  { id: 'medicine', em: '🌿', n: '약초학', d: lv => `회복 아이템의 효과 +${lv * 10}%`, max: 5 },
  { id: 'cuisine', em: '🍳', n: '요리 연구', d: lv => `음식으로 얻는 배고픔 회복 +${lv * 8}%`, max: 5 },
  { id: 'embers', em: '🔥', n: '불씨 보존', d: lv => `모닥불 연료가 ${lv * 3}% 천천히 줄어요`, max: 5 },
  { id: 'stamina', em: '🏃', n: '지구력', d: lv => `기력 회복 속도 +${lv * 6}%`, max: 5 },
  { id: 'prospect', em: '⛏️', n: '탐사', d: lv => `몬스터 처치 경험치 +${lv * 10}%`, max: 5 }
];
const RS_MINUTES = [2, 6, 15, 40, 90];                           // 단계별 걸리는 시간(분)
const RS_COST = [4, 9, 18, 34, 60];
function rsData() { return xs('rs', { lv: {}, cur: '', end: 0, done: 0, rushed: 0 }); }
function rsLv(id) { return rsData().lv[id] | 0; }
function rsLeftMs() { const d = rsData(); return d.cur ? Math.max(0, d.end - Date.now()) : 0; }
function rsTick() {
  const d = rsData();
  if (!d.cur || Date.now() < d.end) return false;
  d.lv[d.cur] = rsLv(d.cur) + 1;
  const r = RESEARCH.find(x => x.id === d.cur);
  d.cur = ''; d.end = 0; d.done++;
  toast('🧪 연구 완료: ' + (r ? r.em + r.n + ' Lv.' + d.lv[r.id] : ''), 3000);
  saveNow();
  return true;
}
function rsStart(id) {
  const d = rsData(), r = RESEARCH.find(x => x.id === id);
  if (!r || d.cur || rsLv(id) >= r.max) return false;
  const lv = rsLv(id), cost = RS_COST[lv];
  if (S.dia < cost) { toast('💎 다이아가 부족해요 (' + cost + ' 필요)'); return false; }
  S.dia -= cost;
  d.cur = id; d.end = Date.now() + RS_MINUTES[lv] * RS_MIN;
  sfx(500, .1); saveNow();
  return true;
}
function rsRushCost() { return Math.max(1, Math.ceil(rsLeftMs() / (5 * RS_MIN))); }
function rsRush() {
  const d = rsData();
  if (!d.cur) return false;
  const c = rsRushCost();
  if (S.dia < c) { toast('💎 다이아가 부족해요 (' + c + ' 필요)'); return false; }
  S.dia -= c; d.end = Date.now() - 1; d.rushed += c;
  rsTick();
  return true;
}
function rsLeftText(ms) {
  const s = Math.ceil(ms / 1000);
  return s >= 3600 ? Math.floor(s / 3600) + '시간 ' + Math.floor(s % 3600 / 60) + '분' : s >= 60 ? Math.floor(s / 60) + '분 ' + (s % 60) + '초' : s + '초';
}
// ----- 효과 -----
XH.kill.push(m => {
  const b = rsLv('butcher');
  if (b && !m.def.human && Math.random() < b * .08) addItem('morsel', m.x + rnd(-1, 1), m.z + rnd(-1, 1), null, true);
  const p = rsLv('prospect');
  if (p) lvAddXp(p * .1);
});
const _rsUse = useItem;
useItem = function (k) {
  const d = IT[k], hp0 = R ? R.hp : 0, hu0 = R ? R.hunger : 0, had = R && R.bag.indexOf(k) >= 0;
  _rsUse(k);
  if (!d || !had || !R) return;
  const med = rsLv('medicine'), cu = rsLv('cuisine');
  if (d.heal && med && R.hp > hp0) R.hp = Math.min(R.maxHp, R.hp + d.heal * med * .1);
  if (d.food && cu && R.hunger > hu0) R.hunger = Math.min(100, R.hunger + d.food * cu * .08);
};
const _rsFire = updateFire;
updateFire = function (dt) {
  const f0 = R ? R.fire.fuel : 0;
  _rsFire(dt);
  const e = rsLv('embers');
  if (R && R.alive && e && R.fire.fuel < f0) R.fire.fuel = Math.min(f0, R.fire.fuel + (f0 - R.fire.fuel) * e * .03);
};
const _rsSurv = updateSurvival;
updateSurvival = function (dt) {
  const s0 = R ? R.stam : 0;
  _rsSurv(dt);
  const st = rsLv('stamina');
  if (R && R.alive && st && R.stam > s0) R.stam = Math.min(cls() === 'ranger' ? 150 : 100, R.stam + (R.stam - s0) * st * .06);
};
let rsT = 0;
const _rsUpdate = update;
update = function (dt) {
  _rsUpdate(dt);
  rsT -= dt;
  if (rsT <= 0) { rsT = 2; rsTick(); }
};
MORE.push({
  id: 'rs', em: '🧪', n: '숲 연구소', d: '시간이 걸리는 영구 연구',
  badge: () => !rsData().cur,
  html() {
    rsTick();
    const d = rsData();
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">💎 ${fmt(S.dia)} · 끝낸 연구 ${d.done}번</p>`;
    if (d.cur) {
      const r = RESEARCH.find(x => x.id === d.cur), ms = rsLeftMs(), total = RS_MINUTES[rsLv(d.cur)] * RS_MIN;
      h += `<div class="row" style="outline:2px solid #38bdf8"><div class="em">${r.em}</div><div class="tx"><b>연구 중: ${r.n} → Lv.${rsLv(d.cur) + 1}</b><small>남은 시간 ${rsLeftText(ms)}</small><div style="height:6px;background:#000a;border-radius:3px;margin-top:3px"><div style="height:100%;width:${Math.round((1 - ms / total) * 100)}%;background:#38bdf8;border-radius:3px"></div></div></div><button class="eq" data-rs-rush="1">💎 ${rsRushCost()}<br>당기기</button></div>`;
    }
    RESEARCH.forEach(r => {
      const l = rsLv(r.id), busy = !!d.cur;
      h += `<div class="row"><div class="em">${r.em}</div><div class="tx"><b>${r.n} <small>Lv.${l} / ${r.max}</small></b><small>${l ? '지금: ' + r.d(l) : '아직 연구하지 않았어요'}</small>${l < r.max ? `<small>다음: ${r.d(l + 1)} · ⏱️ ${RS_MINUTES[l]}분</small>` : ''}</div>${l >= r.max ? '<button class="dis">최대</button>' : `<button class="${busy ? 'dis' : 'eq'}" ${busy ? '' : `data-rs="${r.id}"`}>💎 ${RS_COST[l]}</button>`}</div>`;
    });
    h += '<p style="font-size:11px;opacity:.65;text-align:center">연구 효과는 바로 적용돼요. 연구 시간은 실제 시간이라 게임을 꺼 둬도 흘러요.</p>';
    return h;
  },
  bind(q) {
    q('[data-rs]').forEach(b => { b.onclick = () => { rsStart(b.dataset.rs); renderLobby(); }; });
    q('[data-rs-rush]').forEach(b => { b.onclick = () => { rsRush(); renderLobby(); }; });
  }
});

/* =====================================================================
   🧭 판 안에서 보는 상태: 메뉴에 오늘의 임무 · 적용 중인 저주 · 숲의 축복을 보여 줘요
   ===================================================================== */
const _riMenu = renderMenu;
renderMenu = function () {
  _riMenu();
  const body = $('menuBody');
  if (!body) return;
  let h = '<h3>🧭 지금 상태</h3><div style="font-size:13px;line-height:1.7">';
  const ms = dqToday();
  h += '📅 일일 임무 ' + ms.filter(m => dqData().claim[m.t.id] || dqProg(m) >= m.g).length + ' / ' + ms.length + ' 달성<br>';
  ms.forEach(m => { h += `&nbsp;&nbsp;${m.t.em} ${m.t.t(m.g)} (${fmt(dqProg(m))}/${fmt(m.g)})<br>`; });
  if (R.cu && R.cu.length) h += '🕯️ 저주: ' + R.cu.map(id => { const c = CURSES.find(x => x.id === id); return c ? c.em + c.n : id; }).join(' ') + ` (💎 ×${cuMul().toFixed(2)})<br>`;
  if (R.kit) { const k = KITS.find(x => x.id === R.kit); if (k) h += k.em + ' 시작 키트: ' + k.n + '<br>'; }
  if (R.bless) { const b = BLESS.find(x => x.id === R.bless); if (b) h += b.em + ' 오늘의 축복: ' + b.n + ' — ' + b.d + '<br>'; }
  const li = lvInfo();
  h += `⭐ 탐험가 Lv.${li.lv}` + (li.lv < LV_MAX ? ` (${fmt(li.cur)}/${fmt(li.need)})` : '') + '</div>';
  const first = body.querySelector('h3');
  if (first) first.insertAdjacentHTML('beforebegin', h); else body.insertAdjacentHTML('afterbegin', h);
};

/* =====================================================================
   🌤️ 오늘의 숲 축복: 날마다 하나씩 바뀌는 효과가 그날 시작한 판에 붙어요
   - 날짜로 정해져서 모두 같아요 · 판이 끝날 때까지 유지돼요
   ===================================================================== */
const BLESS = [
  { id: 'harvest', em: '🌾', n: '풍년', d: '시작 주머니에 당근 3개' },
  { id: 'warm', em: '☀️', n: '따뜻한 날', d: '모닥불이 8% 천천히 꺼져요' },
  { id: 'brave', em: '🦁', n: '용기의 날', d: '모든 공격 피해 +10%' },
  { id: 'lucky', em: '🍀', n: '행운의 날', d: '상자를 열 때 25% 확률로 아이템 하나 더' },
  { id: 'fit', em: '💪', n: '활기찬 날', d: '시작 최대 체력 +20' },
  { id: 'rich', em: '💎', n: '다이아의 날', d: '이번 판 💎 획득 +15%' },
  { id: 'gentle', em: '🕊️', n: '고요한 날', d: '몬스터가 5% 약해요' }
];
function blToday(day) { return BLESS[dqHash('f99-bless-' + (day || xDay())) % BLESS.length]; }
function blActive(id) { return !!(R && R.bless === id); }
const _blNewRun = newRun;
newRun = function (clsId) {
  const r = _blNewRun(clsId);
  const b = blToday();
  r.bless = b.id;
  if (b.id === 'harvest') r.bag.push('carrot', 'carrot', 'carrot');
  if (b.id === 'fit') { r.maxHp += 20; r.hp = r.maxHp; }
  return r;
};
const _blFire = updateFire;
updateFire = function (dt) {
  const f0 = R ? R.fire.fuel : 0;
  _blFire(dt);
  if (R && R.alive && blActive('warm') && R.fire.fuel < f0) R.fire.fuel = Math.min(f0, R.fire.fuel + (f0 - R.fire.fuel) * .08);
};
const _blDmg = dmgMul;
dmgMul = function () { return _blDmg() * (blActive('brave') ? 1.1 : 1); };
const _blSpawn = spawnMob;
spawnMob = function (kind, x, z, opt) {
  const m = _blSpawn(kind, x, z, opt);
  if (blActive('gentle')) { m.hp *= .95; m.max *= .95; }
  return m;
};
const _blAdd = addDia;
addDia = function (n) { return _blAdd(R && R.alive && blActive('rich') ? Math.max(1, Math.round(n * 1.15)) : n); };
XH.chest.push(c => {
  if (blActive('lucky') && Math.random() < .25) {
    addItem(pick(CHESTS[c.tier].loot), c.x + rnd(-1, 1), c.z - 1.8, null, true);
    toast('🍀 오늘의 축복! 아이템이 하나 더 나왔어요');
  }
});
XH.start.push(cont => { if (!cont && R && R.bless) { const b = BLESS.find(x => x.id === R.bless); if (b) setTimeout(() => toast(b.em + ' 오늘의 축복: ' + b.n + ' — ' + b.d, 3200), 1200); } });
// 로비 '시작' 탭에서도 오늘의 축복을 보여 줘요
const _blLobby = renderLobby;
renderLobby = function () {
  _blLobby();
  if (lobbyTab !== 'play') return;
  const card = $('lobbyCard'), b = blToday();
  const anchor = card && card.querySelector('.row');
  if (anchor) anchor.insertAdjacentHTML('beforebegin', `<div class="row" style="background:#16301a"><div class="em">${b.em}</div><div class="tx"><b>오늘의 숲 축복: ${b.n}</b><small>${b.d}</small></div></div>`);
};

/* =====================================================================
   🌍 이번 주의 숲: 모두 같은 숲(같은 시드)에서 한 주 동안 가장 오래 버텨 봐요
   - 월요일마다 새 숲 · 이번 주 최고 기록에 따라 보상을 받아요 (주 1회씩)
   - 시작하면 지금 진행 중인 판은 사라지니 조심하세요
   ===================================================================== */
const WS_REW = [
  { n: 10, dia: 5 },
  { n: 25, dia: 12 },
  { n: 50, dia: 30, totem: 1 },
  { n: 99, dia: 80, totem: 2 }
];
function wsSeed(key) { return 100000 + dqHash('f99-wseed-' + (key || wkKey())) % 899999999; }
function wsData() { return xs('ws', { best: {}, claim: {}, runs: 0 }); }
function wsBest(key) { return wsData().best[key || wkKey()] | 0; }
function wsReady(i) { return wsBest() >= WS_REW[i].n && !wsData().claim[wkKey() + ':' + WS_REW[i].n]; }
function wsAnyReady() { return WS_REW.some((r, i) => wsReady(i)); }
function wsClaim(i) {
  if (!WS_REW[i] || !wsReady(i)) return false;
  const r = WS_REW[i];
  wsData().claim[wkKey() + ':' + r.n] = 1;
  xGive(r.dia, r.totem || 0);
  toast('🌍 이번 주의 숲 ' + r.n + '밤 보상! ' + xRewardText(r.dia, r.totem || 0));
  return true;
}
function wsTrim() {
  const d = wsData(), keys = Object.keys(d.best).sort();
  while (keys.length > 12) delete d.best[keys.shift()];
}
function wsBegin() {
  startRun(false, wsSeed());
  if (R) { R.wseed = wkKey(); wsData().runs++; }
}
XH.runEnd.push(i => {
  if (!i.ws) return;
  const d = wsData();
  if (i.night > (d.best[i.ws] | 0)) d.best[i.ws] = i.night;
  wsTrim();
});
// 진행 중인 판에서 새벽을 넘길 때마다 이번 주 기록을 바로 올려 둬요 (도중에 로비로 나가도 남도록)
XH.dawn.push(n => {
  if (!R || !R.wseed) return;
  const d = wsData();
  if (n > (d.best[R.wseed] | 0)) d.best[R.wseed] = n;
});
let wsAsk = false;
MORE.push({
  id: 'ws', em: '🌍', n: '이번 주의 숲', d: '같은 숲 · 주간 기록',
  badge: wsAnyReady,
  html() {
    const d = wsData(), key = wkKey(), best = wsBest();
    let h = `<div style="text-align:center;margin:6px 0"><div style="font-size:34px">🌍</div><b>숲 #${wsSeed() % 10000}</b><div style="font-size:12px;opacity:.8">이번 주(${key} ~) · 내 최고 ${best}밤 · 도전 ${d.runs}번</div></div>`;
    if (!wsAsk) h += '<button class="btn g" data-ws="ask">🌍 이번 주의 숲에서 새 게임 시작</button>';
    else h += `<div class="row" style="background:#3b1d1d"><div class="tx"><b>⚠️ 정말 시작할까요?</b><small>${S.run ? '진행 중인 판이 사라져요. ' : ''}선택한 클래스(${(CLASSES.find(c => c.id === S.sel) || CLASSES[0]).n})로 시작해요.</small></div><button class="eq" data-ws="go">시작</button><button class="dis" data-ws="no">취소</button></div>`;
    h += '<h3>🎁 이번 주 보상</h3>';
    WS_REW.forEach((r, i) => {
      const got = d.claim[key + ':' + r.n];
      h += `<div class="row"><div class="em">${got ? '✅' : best >= r.n ? '🎁' : '🔒'}</div><div class="tx"><b>${r.n}밤 버티기</b><small>${xRewardText(r.dia, r.totem || 0)}</small></div>${wsReady(i) ? `<button class="eq" data-ws-r="${i}">받기</button>` : ''}</div>`;
    });
    const weeks = Object.keys(d.best).sort().reverse().slice(0, 6);
    if (weeks.length) h += '<h3>📜 지난 주 기록</h3><div class="stats">' + weeks.map(k => `<span>${k.slice(5)} ${d.best[k]}밤</span>`).join('') + '</div>';
    h += '<p style="font-size:11px;opacity:.65;text-align:center">같은 시드라서 나무 · 상자 · 아이 위치가 모두 같아요. 어디가 좋은지 알수록 유리해요!</p>';
    return h;
  },
  bind(q) {
    q('[data-ws]').forEach(b => {
      b.onclick = () => {
        const a = b.dataset.ws;
        if (a === 'ask') { wsAsk = true; renderLobby(); } else if (a === 'no') { wsAsk = false; renderLobby(); } else if (a === 'go') { wsAsk = false; wsBegin(); }
      };
    });
    q('[data-ws-r]').forEach(b => { b.onclick = () => { wsClaim(+b.dataset.wsR); renderLobby(); }; });
  }
});

/* =====================================================================
   🎓 숲 학교: 숲 생존 지식 퀴즈. 하루 3문제를 풀면 💎를 받아요
   - 한 번 틀리면 정답과 이유를 알려 줘요 · 문제는 날마다 달라져요
   ===================================================================== */
const QUIZ = [
  ['모닥불 레벨을 올리면 무엇이 좋아질까요?', ['탐험할 수 있는 반경이 넓어져요', '몬스터가 사라져요', '낮이 길어져요', '체력이 두 배가 돼요'], 0, '레벨이 오를수록 안개가 걷혀 더 멀리 갈 수 있어요.'],
  ['사슴 괴물을 쫓아내는 가장 좋은 방법은?', ['도끼로 베기', '손전등으로 비추기', '달리기', '숨어서 자기'], 1, '손전등을 비추면 놀라서 도망가요. 모닥불 빛 안에는 들어오지 못해요.'],
  ['핏빛 달은 몇 번째 밤마다 떠요?', ['5번째', '7번째', '10번째', '25번째'], 2, '10의 배수 밤마다 핏빛 달이 떠서 몬스터가 두 배가 돼요.'],
  ['올빼미는 몇 번째 밤부터 나타나요?', ['10번째', '25번째', '50번째', '99번째'], 1, '25번째 밤부터 하늘을 나는 올빼미가 나와요.'],
  ['숲에서 구해야 할 갇힌 아이는 모두 몇 명일까요?', ['2명', '3명', '4명', '5명'], 2, '공룡 · 크라켄 · 오징어 · 코알라 소년, 모두 4명이에요.'],
  ['연료가 가장 많은 아이템은?', ['통나무', '석탄', '연료통', '의자'], 2, '연료통 65 > 석탄 32 > 통나무 15 순서예요.'],
  ['석탄 하나의 연료는 통나무의 약 몇 배일까요?', ['1배', '2배', '4배', '8배'], 1, '석탄은 32, 통나무는 15라서 약 2배예요.'],
  ['구운 스테이크는 배고픔을 얼마나 채워 줄까요?', ['7', '25', '45', '100'], 2, '구운 스테이크는 45, 구운 고기 조각은 25예요. (생스테이크는 7)'],
  ['스튜가 채워 주는 배고픔은?', ['25', '45', '70', '100'], 3, '스튜는 배고픔을 100 채우고 체력도 20 회복해요.'],
  ['게임의 승리 조건은?', ['아이 4명 구출', '99번째 밤 버티기', '모든 몬스터 처치', '모닥불 레벨 6'], 1, '99번의 밤을 모두 버티면 이겨요.'],
  ['낮은 몇 초일까요?', ['90초', '110초', '150초', '240초'], 2, '낮은 150초, 밤은 110초예요.'],
  ['곰 가죽은 제작대에서 고철 몇 점일까요?', ['3', '7', '11', '15'], 2, '늑대 가죽 3 · 알파 늑대 가죽 7 · 곰 가죽 11이에요.'],
  ['컬트 보석은 고철 몇 점일까요?', ['5', '10', '15', '20'], 2, '컬트 보석은 15점으로 꽤 비싸요.'],
  ['붕대가 회복해 주는 체력은?', ['10', '30', '50', '80'], 1, '붕대 +30, 구급상자 +80이에요.'],
  ['요리사 클래스의 특징은?', ['벌목 ×2', '음식 회복 +60%', '이동 속도 +15%', '체력 자동 회복 ×3'], 1, '요리사는 음식 회복이 60% 커지고 굽기가 즉시 끝나요.'],
  ['날고기를 먹으면 어떻게 될 수 있나요?', ['레벨이 올라요', '배탈이 나서 체력이 줄어요', '다이아가 나와요', '아무 일도 없어요'], 1, '날고기는 40% 확률로 배탈이 나요. 구워서 먹는 게 좋아요.'],
  ['안개 밖으로 나가면 어떻게 될까요?', ['체력이 계속 줄어요', '속도가 빨라져요', '보물을 얻어요', '낮이 돼요'], 0, '짙은 안개 속에서는 체력이 계속 줄어요. 모닥불 레벨을 올려요.'],
  ['금 상자에는 무엇이 들어 있을 수 있나요?', ['다이아', '나무', '돌멩이', '빈 상자'], 0, '금 상자는 다이아를 포함해 가장 좋은 보상을 줘요.'],
  ['거대 신도를 쓰러뜨리면 무엇을 얻나요?', ['다이아', '곰 가죽', '볼트', '아무것도 없어요'], 0, '거대 신도는 반드시 다이아를 떨어뜨려요.'],
  ['모닥불 레벨은 최대 몇일까요?', ['3', '4', '6', '9'], 2, '모닥불은 6레벨까지 키울 수 있어요.'],
  ['전기톱의 장점은?', ['사거리가 길어요', '아주 빠르게 휘둘러요', '불이 붙어요', '던질 수 있어요'], 1, '전기톱은 공격 간격이 아주 짧아 빠르게 벨 수 있어요.'],
  ['피해가 가장 큰 총기는?', ['리볼버', '소총', '화염방사기', '없어요'], 1, '소총은 한 발 피해 120으로 가장 강해요.'],
  ['아이를 구하면 최대 체력은 어떻게 될까요?', ['변화 없어요', '+10', '+30', '두 배'], 1, '구출할 때마다 최대 체력이 10씩 늘어요.'],
  ['달리면 배고픔은 어떻게 될까요?', ['더 천천히 줄어요', '더 빨리 줄어요', '안 줄어요', '체력이 돼요'], 1, '달리는 동안 배고픔이 1.4배 빨리 줄어요.'],
  ['쓰러졌을 때 침대가 있으면?', ['게임이 끝나요', '한 번 다시 일어나요', '다이아를 얻어요', '낮이 돼요'], 1, '침대가 있으면 한 번 되살아나요. (주머니 아이템은 떨어져요)'],
  ['손전등 배터리를 채우는 아이템은?', ['붕대', '건전지', '볼트', '묘목'], 1, '건전지를 쓰면 배터리가 가득 차요.'],
  ['묘목은 어디에 쓰나요?', ['베어 낸 나무 자리 근처에 심어요', '먹어요', '모닥불에 넣어요', '던져요'], 0, '벤 나무 자리 근처에서 쓰면 나무가 다시 자라요.'],
  ['컬트 신도는 모닥불에 무엇을 하나요?', ['불을 키워요', '연료를 빼앗아요', '아무것도 안 해요', '아이를 돌려줘요'], 1, '신도는 모닥불 연료를 빼앗으니 막아야 해요.'],
  ['밤을 한 번 넘길 때 기본으로 얻는 다이아는?', ['0개', '1개', '5개', '10개'], 1, '기본 1개이고, 5의 배수 밤은 3개를 받아요.'],
  ['제작대 레벨을 올리는 데 쓰는 점수는?', ['다이아', '고철 점수', '경험치', '토템'], 1, '볼트 · 철판 · 라디오 같은 고철을 넣으면 점수가 쌓여요.']
];
const SCHOOL_REW = 2;
function scData() { return xs('sc', { day: '', done: [], ok: 0, tried: 0, streak: 0, last: '' }); }
function scToday() {
  const rnd2 = mulberry(dqHash('f99-quiz-' + xDay()));
  const idx = QUIZ.map((q, i) => i), out = [];
  while (out.length < 3) out.push(idx.splice(Math.floor(rnd2() * idx.length), 1)[0]);
  return out;
}
function scState() {
  const d = scData();
  if (d.day !== xDay()) { d.day = xDay(); d.done = []; }
  return d;
}
function scAnswer(qi, pick1) {
  const d = scState();
  if (d.done.some(x => x.q === qi) || !QUIZ[qi]) return null;
  const q = QUIZ[qi], right = pick1 === q[2];
  d.done.push({ q: qi, ok: right ? 1 : 0 });
  d.tried++;
  if (right) { d.ok++; xGive(SCHOOL_REW); }
  if (d.done.length >= 3) {
    const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    d.streak = d.last === y ? d.streak + 1 : 1; d.last = xDay();
    if (d.done.every(x => x.ok)) { xGive(3); }
  }
  saveNow();
  return { right, why: q[3] };
}
let scMsg = '';
MORE.push({
  id: 'sc', em: '🎓', n: '숲 학교', d: '하루 3문제 퀴즈',
  badge: () => scState().done.length < 3,
  html() {
    const d = scState(), qs = scToday();
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">오늘 ${d.done.length} / 3 · 정답 누적 ${d.ok}/${d.tried}${d.streak > 1 ? ' · 🔥 연속 ' + d.streak + '일' : ''}</p>`;
    if (scMsg) h += `<div class="row" style="background:#16301a"><div class="tx"><small>${scMsg}</small></div></div>`;
    qs.forEach((qi, n) => {
      const q = QUIZ[qi], done = d.done.find(x => x.q === qi);
      h += `<div class="row" style="display:block;opacity:${done ? .6 : 1}"><b>${n + 1}. ${q[0]}</b>`;
      q[1].forEach((o, i) => { h += `<button class="btn ${done && i === q[2] ? 'g' : ''}" data-sc="${qi}:${i}" ${done ? 'disabled' : ''} style="margin:4px 0;text-align:left">${'①②③④'[i]} ${o}</button>`; });
      if (done) h += `<small>${done.ok ? '✅ 정답!' : '❌ 아쉬워요.'} ${q[3]}</small>`;
      h += '</div>';
    });
    if (d.done.length >= 3) h += '<p style="text-align:center;font-size:13px">오늘의 숲 학교 끝! 세 문제를 모두 맞히면 보너스 💎 3을 받았어요. 내일 또 만나요.</p>';
    h += `<p style="font-size:11px;opacity:.65;text-align:center">정답 하나마다 💎 ${SCHOOL_REW} · 문제 은행 ${QUIZ.length}문제</p>`;
    return h;
  },
  bind(q) {
    q('[data-sc]').forEach(b => { b.onclick = () => { const p = b.dataset.sc.split(':'), r = scAnswer(+p[0], +p[1]); scMsg = r ? (r.right ? '🎉 정답! 💎 +' + SCHOOL_REW : '😅 오답이에요') : ''; renderLobby(); }; });
  }
});

/* =====================================================================
   📚 숲 백과: 아이템 · 도구 · 제작 · 몬스터 · 모닥불 숫자를 한곳에 모아서 보여 줘요
   - 게임 데이터에서 바로 읽어 와서, 나중에 숫자가 바뀌어도 백과가 같이 바뀌어요
   ===================================================================== */
const WIKI_TABS = [['item', '🎒 아이템'], ['tool', '🪓 도구'], ['craft', '⚙️ 제작'], ['mob', '👹 몬스터'], ['fire', '🔥 모닥불']];
let wikiTab = 'item';
function wikiItems() {
  const groups = [['🔥 연료', k => IT[k].fuel], ['⚙️ 고철', k => IT[k].scrap], ['🍖 음식', k => IT[k].food], ['🩹 회복 · 도구', k => IT[k].heal || IT[k].bat || IT[k].ammo || IT[k].plant], ['🌱 씨앗', k => IT[k].seed]];
  const seen = {};
  let h = '';
  groups.forEach(([name, f]) => {
    const list = Object.keys(IT).filter(k => f(k) && !seen[k]);
    if (!list.length) return;
    h += `<h3>${name}</h3>`;
    list.forEach(k => {
      seen[k] = 1;
      const d = IT[k];
      const tags = [d.fuel ? '연료 ' + d.fuel : '', d.grow ? '불 성장 +' + d.grow : '', d.scrap ? '고철 ' + d.scrap : '', d.food ? '배고픔 +' + d.food : '', d.heal ? '체력 +' + d.heal : '', d.bat ? '배터리 충전' : '', d.ammo ? '탄약 +' + d.amt : '', d.cook ? '구우면 ' + IT[d.cook].em + IT[d.cook].n : '', d.plant ? '나무 심기' : '', d.seed ? '텃밭 상자에 심어요' : ''].filter(Boolean).join(' · ');
      h += `<div class="row"><div class="em">${d.em}</div><div class="tx"><b>${d.n}</b><small>${tags}</small></div></div>`;
    });
  });
  return h;
}
function wikiTools() {
  let h = '<h3>🪓 도끼</h3>';
  AXES.forEach((a, i) => { h += `<div class="row"><div class="em">${a.em}</div><div class="tx"><b>${a.n}</b><small>공격력 ${a.dmg} · 벌목 ×${a.chop} · 휘두르는 간격 ${a.cd}초${a.saw ? ' · 꾹 누르면 연속' : ''}</small></div></div>`; });
  h += '<h3>🔫 무기</h3>';
  Object.keys(WEAPONS).forEach(k => { const w = WEAPONS[k]; h += `<div class="row"><div class="em">${w.em}</div><div class="tx"><b>${w.n}</b><small>피해 ${w.dmg} · 사거리 ${w.range} · 간격 ${w.cd}초${w.ammo ? ' · 탄약 필요' : ''}${w.cone ? ' · 부채꼴' : ''}</small></div></div>`; });
  h += '<h3>🔦 손전등</h3>';
  LIGHTS.forEach(l => { h += `<div class="row"><div class="em">🔦</div><div class="tx"><b>${l.n}</b><small>사거리 ${l.range} · 배터리 ${l.bat}초 · 사슴 기절 ${l.stun}초</small></div></div>`; });
  h += '<h3>🎒 주머니</h3>';
  SACKS.forEach(s => { h += `<div class="row"><div class="em">🎒</div><div class="tx"><b>${s.n}</b><small>${s.cap}칸</small></div></div>`; });
  return h;
}
function wikiCraft() {
  let h = '<p style="font-size:12px;opacity:.8">제작대 레벨은 고철 점수로 올려요. 레벨별 필요 점수: ' + BENCH_UP.map((c, i) => i >= 2 ? `Lv.${i} ${c}` : '').filter(Boolean).join(' · ') + '</p>';
  [1, 2, 3, 4, 5].forEach(lv => {
    const list = RECIPES.filter(r => r.lv === lv);
    if (!list.length) return;
    h += `<h3>🔨 제작대 Lv.${lv}</h3>`;
    list.forEach(r => { h += `<div class="row"><div class="em">${r.em}</div><div class="tx"><b>${r.n} <small>고철 ${r.c}</small></b><small>${r.t}</small></div></div>`; });
  });
  return h;
}
function wikiMobs() {
  let h = '';
  Object.keys(MOB).forEach(id => {
    const d = MOB[id], c = bstCount(id);
    h += `<div class="row"><div class="tx"><b>${d.n}</b><small>❤️ ${d.hp} · ⚔️ ${d.dmg} · 💨 ${d.spd} · 감지 ${d.aggro || '-'}${d.ranged ? ' · 원거리 ' + d.ranged : ''}</small><small>드랍: ${d.drop.map(x => IT[x[0]].em + Math.round(x[1] * 100) + '%').join(' ')}</small></div><div style="opacity:.7;font-size:11px">처치 ${fmt(c)}</div></div>`;
  });
  return h + '<p style="font-size:11px;opacity:.65">몬스터 체력은 밤이 갈수록 조금씩 강해져요 (밤마다 약 4.5%, 공격력 2.5%).</p>';
}
function wikiFire() {
  let h = '<p style="font-size:12px;opacity:.8">연료를 넣으면 성장 점수가 쌓여 레벨이 올라요.</p>';
  for (let lv = 1; lv < FIRE_FOG.length; lv++) {
    h += `<div class="row"><div class="em">🔥</div><div class="tx"><b>모닥불 Lv.${lv}</b><small>탐험 반경 ${FIRE_FOG[lv]}m · 최대 연료 ${FIRE_MAX[lv]} · 안전 반경 약 ${(8 + lv * 2.6).toFixed(0)}m${lv >= 2 ? ' · 성장 점수 ' + FIRE_GROW[lv] : ''}</small></div></div>`;
  }
  KIDS.forEach(k => { h += `<div class="row"><div class="em">${k.em}</div><div class="tx"><b>${k.n}</b><small>${k.den} · 약 ${k.dist}m · 지키는 몬스터 ${k.guard.map(g => MOB[g[0]].n + '×' + g[1]).join(', ')}</small></div></div>`; });
  return h;
}
MORE.push({
  id: 'wiki', em: '📚', n: '숲 백과', d: '아이템 · 도구 · 제작 · 몬스터',
  html() {
    const f = { item: wikiItems, tool: wikiTools, craft: wikiCraft, mob: wikiMobs, fire: wikiFire }[wikiTab] || wikiItems;
    return '<div class="tabs">' + WIKI_TABS.map(([k, n]) => `<button data-wt="${k}" class="${k === wikiTab ? 'on' : ''}">${n}</button>`).join('') + '</div>' + f();
  },
  bind(q) { q('[data-wt]').forEach(b => { b.onclick = () => { wikiTab = b.dataset.wt; renderLobby(); }; }); }
});

/* =====================================================================
   📆 출석 도장: 하루에 한 번 도장을 찍으면 28일 달력이 채워져요
   - 날마다 보상이 있고, 7 · 14 · 21 · 28일째는 특별 보상이에요
   - 하루를 빠뜨려도 도장은 사라지지 않아요 (총 28개를 모으면 한 바퀴)
   ===================================================================== */
const AT_LEN = 28;
function atReward(n) {                                         // n: 1~28
  if (n === 28) return { dia: 40, totem: 2, t: '큰 보상' };
  if (n === 21) return { dia: 20, totem: 1, t: '특별 보상' };
  if (n === 14) return { dia: 12, totem: 1, t: '특별 보상' };
  if (n === 7) return { dia: 8, totem: 1, t: '특별 보상' };
  return { dia: 1 + Math.floor((n - 1) / 7), totem: 0, t: '' };
}
function atData() { return xs('at', { n: 0, last: '', rounds: 0, total: 0 }); }
function atCan() { return atData().last !== xDay(); }
function atStamp() {
  if (!atCan()) return false;
  const d = atData();
  d.n++; d.total++; d.last = xDay();
  const r = atReward(d.n);
  xGive(r.dia, r.totem);
  banner('📆 출석 ' + d.n + '일째!', '#fde68a', 2200);
  toast('📆 출석 보상 ' + xRewardText(r.dia, r.totem));
  if (d.n >= AT_LEN) { d.n = 0; d.rounds++; }
  saveNow();
  return true;
}
function atCells() {
  const d = atData(), cells = [];
  for (let i = 1; i <= AT_LEN; i++) cells.push({ i, done: i <= d.n, r: atReward(i), today: i === d.n + 1 && atCan() });
  return cells;
}
MORE.push({
  id: 'at', em: '📆', n: '출석 도장', d: '28일 달력 · 매일 보상',
  badge: atCan,
  html() {
    const d = atData();
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">이번 바퀴 ${d.n} / ${AT_LEN}일 · 완주 ${d.rounds}번 · 총 출석 ${d.total}일</p>`;
    h += `<button class="btn ${atCan() ? 'g' : ''}" data-at="1" ${atCan() ? '' : 'disabled'}>${atCan() ? '📆 오늘 도장 찍기' : '오늘은 이미 찍었어요'}</button>`;
    h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:8px">' + atCells().map(c => `<div style="text-align:center;padding:6px 0;border-radius:8px;font-size:11px;background:${c.done ? '#166534' : c.today ? '#854d0e' : '#0a110b'};outline:${c.r.t ? '1px solid #facc15' : 'none'}"><div style="font-size:16px">${c.done ? '✅' : c.r.totem ? '🪶' : '💎'}</div>${c.i}</div>`).join('') + '</div>';
    h += '<p style="font-size:11px;opacity:.65;text-align:center">노란 테두리는 7일마다 오는 특별 보상(토템)이에요. 28일을 채우면 처음부터 다시 시작해요.</p>';
    return h;
  },
  bind(q) { q('[data-at]').forEach(b => { b.onclick = () => { atStamp(); renderLobby(); }; }); }
});

/* =====================================================================
   🎯 현상금 게시판: 오늘 사냥할 몬스터를 골라 두면 처치할 때마다 보너스를 받아요
   - 하루 하나만 걸 수 있고, 걸어 둔 몬스터를 목표 수만큼 잡으면 💎를 받아요
   - 목표 수가 클수록 보상 배율이 커져요
   ===================================================================== */
const BOUNTY_GOALS = [
  { id: 'bunny', n: 8, dia: 3 },
  { id: 'wolf', n: 8, dia: 6 },
  { id: 'alpha', n: 3, dia: 8 },
  { id: 'bear', n: 2, dia: 9 },
  { id: 'polar', n: 1, dia: 8 },
  { id: 'cultist', n: 6, dia: 8 },
  { id: 'archer', n: 4, dia: 8 },
  { id: 'juggernaut', n: 1, dia: 10 }
];
function buData() {
  const d = xs('bu', { day: '', pick: '', n: 0, done: 0, total: 0, streak: 0 });
  if (d.day !== xDay()) { d.day = xDay(); d.pick = ''; d.n = 0; d.done = 0; }
  return d;
}
function buGoal(id) { return BOUNTY_GOALS.find(x => x.id === id); }
function buSet(id) {
  const d = buData();
  if (d.pick || !buGoal(id)) return false;
  d.pick = id; d.n = 0;
  saveNow();
  return true;
}
XH.kill.push(m => {
  const d = buData();
  if (!d.pick || d.done || m.k !== d.pick) return;
  d.n++;
  const g = buGoal(d.pick);
  if (d.n >= g.n) toast('🎯 현상금 목표 달성! (로비 더보기에서 보상을 받아요)', 2800);
});
function buReady() { const d = buData(), g = buGoal(d.pick); return !!g && !d.done && d.n >= g.n; }
function buClaim() {
  if (!buReady()) return false;
  const d = buData(), g = buGoal(d.pick);
  d.done = 1; d.total++;
  xGive(g.dia);
  toast('🎯 현상금 보상! 💎 ' + g.dia);
  return true;
}
MORE.push({
  id: 'bu', em: '🎯', n: '현상금 게시판', d: '오늘의 사냥 목표',
  badge: () => buReady() || !buData().pick,
  html() {
    const d = buData(), g = buGoal(d.pick);
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">오늘 하나를 골라요 · 지금까지 완료 ${d.total}번</p>`;
    if (g) {
      const mob = MOB[g.id];
      h += `<div class="row" style="outline:2px solid #f97316"><div class="em">🎯</div><div class="tx"><b>${mob.n} ${g.n}마리 사냥</b><small>${fmt(Math.min(d.n, g.n))} / ${g.n} · 보상 💎 ${g.dia}</small><div style="height:6px;background:#000a;border-radius:3px;margin-top:3px"><div style="height:100%;width:${Math.round(Math.min(1, d.n / g.n) * 100)}%;background:#f97316;border-radius:3px"></div></div></div>${buReady() ? '<button class="eq" data-bu-claim="1">받기</button>' : d.done ? '<button class="dis">완료</button>' : ''}</div>`;
    } else {
      BOUNTY_GOALS.forEach(b => { const mob = MOB[b.id]; h += `<div class="row"><div class="tx"><b>${mob.n} ${b.n}마리</b><small>❤️ ${mob.hp} · ⚔️ ${mob.dmg} · 보상 💎 ${b.dia}</small></div><button class="eq" data-bu="${b.id}">걸기</button></div>`; });
    }
    h += '<p style="font-size:11px;opacity:.65;text-align:center">몬스터를 쓰러뜨리면 바로 세어져요. 자정이 지나면 새 현상금을 고를 수 있어요.</p>';
    return h;
  },
  bind(q) {
    q('[data-bu]').forEach(b => { b.onclick = () => { buSet(b.dataset.bu); renderLobby(); }; });
    q('[data-bu-claim]').forEach(b => { b.onclick = () => { buClaim(); renderLobby(); }; });
  }
});

/* =====================================================================
   🪶 토템 공방: 다이아로 부활 토템을 만들어요 (살수록 재료비가 올라요)
   - 한 번에 가질 수 있는 토템은 최대 6개예요
   ===================================================================== */
const TOTEM_MAX = 6;
function tsData() { return xs('ts', { made: 0, spent: 0 }); }
function tsCost() { return 30 + Math.min(10, tsData().made) * 8; }
function tsMake() {
  const c = tsCost();
  if (S.totems >= TOTEM_MAX) { toast('토템은 ' + TOTEM_MAX + '개까지 가질 수 있어요'); return false; }
  if (S.dia < c) { toast('💎 다이아가 부족해요 (' + c + ' 필요)'); return false; }
  S.dia -= c;
  S.totems++;
  const d = tsData(); d.made++; d.spent += c;
  sfx(520, .15); setTimeout(() => sfx(780, .2), 120); setTimeout(() => sfx(1040, .3), 240);
  saveNow();
  return true;
}
MORE.push({
  id: 'ts', em: '🪶', n: '토템 공방', d: '다이아로 부활 토템',
  html() {
    const d = tsData();
    return `<div style="text-align:center;margin:8px 0"><div style="font-size:46px">🪶</div><b>부활 토템 ${S.totems} / ${TOTEM_MAX}</b><div style="font-size:12px;opacity:.8;margin-top:4px">쓰러져도 한 번 다시 일어나게 해 줘요 · 💎 ${fmt(S.dia)} 보유</div></div>` +
      `<button class="btn ${S.totems < TOTEM_MAX && S.dia >= tsCost() ? 'g' : ''}" data-ts="1">🪶 토템 만들기 (💎 ${tsCost()})</button>` +
      `<p style="font-size:12px;opacity:.75;text-align:center">지금까지 ${d.made}개를 만들었고 💎 ${fmt(d.spent)}을 썼어요. 만들수록 재료비가 +8씩 올라요(최대 +80).</p>`;
  },
  bind(q) { q('[data-ts]').forEach(b => { b.onclick = () => { tsMake(); renderLobby(); }; }); }
});

/* =====================================================================
   🎖️ 레벨 보상 길: 탐험가 레벨이 오를 때마다 정해진 보상을 받아요
   - Lv.2 ~ Lv.40 까지 모든 레벨에 보상이 있어요 (5레벨마다 큰 보상)
   ===================================================================== */
const SEASON_MAX = 40;
function seReward(l) {                                         // l: 2~40
  if (l % 10 === 0) return { dia: 30, totem: 1, kit: 'gun', t: '큰 보상' };
  if (l % 5 === 0) return { dia: 12, totem: 0, kit: 'lamp', t: '큰 보상' };
  if (l % 2 === 0) return { dia: 3 + Math.floor(l / 10), totem: 0, kit: '', t: '' };
  return { dia: 2 + Math.floor(l / 10), totem: 0, kit: l % 3 === 0 ? 'snack' : '', t: '' };
}
function seData() { return xs('se', { claim: {}, total: 0 }); }
function seReady(l) { return l >= 2 && l <= SEASON_MAX && lvInfo().lv >= l && !seData().claim[l]; }
function seAnyReady() { for (let l = 2; l <= SEASON_MAX; l++) if (seReady(l)) return true; return false; }
function seClaim(l) {
  if (!seReady(l)) return false;
  const r = seReward(l);
  seData().claim[l] = 1; seData().total++;
  xGive(r.dia, r.totem);
  if (r.kit) kitData().stock[r.kit] = Math.min(20, kitStock(r.kit) + 1);
  toast('🎖️ Lv.' + l + ' 보상! ' + xRewardText(r.dia, r.totem) + (r.kit ? ' · ' + KITS.find(k => k.id === r.kit).em + '키트' : ''));
  return true;
}
function seClaimAll() { let n = 0; for (let l = 2; l <= SEASON_MAX; l++) if (seClaim(l)) n++; return n; }
MORE.push({
  id: 'se', em: '🎖️', n: '레벨 보상 길', d: 'Lv.2~40 보상',
  badge: seAnyReady,
  html() {
    const lv = lvInfo().lv, d = seData();
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">내 레벨 Lv.${lv} · 받은 보상 ${d.total} / ${SEASON_MAX - 1}</p>`;
    h += `<button class="btn y" data-se-all="1" ${seAnyReady() ? '' : 'disabled'}>🎁 받을 보상 모두 받기</button>`;
    h += '<div style="max-height:46vh;overflow:auto">';
    for (let l = 2; l <= SEASON_MAX; l++) {
      const r = seReward(l), got = d.claim[l], ok = lv >= l;
      h += `<div class="row" style="padding:5px 8px;opacity:${got ? .5 : ok ? 1 : .6};${r.t ? 'outline:1px solid #facc15' : ''}"><div class="em" style="font-size:16px;flex-basis:44px">Lv.${l}</div><div class="tx"><b style="font-size:13px">${xRewardText(r.dia, r.totem)}${r.kit ? ' · ' + KITS.find(k => k.id === r.kit).em + KITS.find(k => k.id === r.kit).n : ''}</b></div>${seReady(l) ? `<button class="eq" data-se="${l}">받기</button>` : got ? '✅' : '🔒'}</div>`;
    }
    return h + '</div>';
  },
  bind(q) {
    q('[data-se]').forEach(b => { b.onclick = () => { seClaim(+b.dataset.se); renderLobby(); }; });
    q('[data-se-all]').forEach(b => { b.onclick = () => { seClaimAll(); renderLobby(); }; });
  }
});

/* =====================================================================
   👑 정예 몬스터: 밤이 깊어질수록 크고 강한 정예 몬스터가 섞여 나와요
   - 체력 ×2 · 공격력 ×1.3 · 몸집 ×1.25 · 처치하면 보상이 더 좋아요
   - 정예가 나올 확률: 밤 3부터 시작해서 밤마다 늘어나 최대 18%
   ===================================================================== */
function eliteChance() { return R ? Math.min(.18, Math.max(0, (R.night - 2)) * .012) : 0; }
const _elSpawn = spawnMob;
spawnMob = function (kind, x, z, opt) {
  const m = _elSpawn(kind, x, z, opt);
  if (R && !m.def.passive && !m.special && Math.random() < eliteChance()) {
    m.elite = 1;
    m.hp *= 2; m.max *= 2; m.dmg *= 1.3;
    if (m.m && m.m.scale) m.m.scale.multiplyScalar(1.25);
  }
  return m;
};
function elData() { return xs('el', { kills: 0, dia: 0, best: 0 }); }
XH.kill.push(m => {
  if (!m.elite) return;
  const d = elData();
  d.kills++;
  addItem(pick(['medkit', 'coal', 'fuel', 'battery', 'ammo1']), m.x + rnd(-1, 1), m.z + rnd(-1, 1), null, true);
  lvAddXp(5);
  if (Math.random() < .35) { addItem('dia', m.x, m.z, null, true); d.dia++; }
  if (R.night > d.best) d.best = R.night;
  burst(m.x, 1.4, m.z, 0xfacc15, 14, 5);
  toast('👑 정예 ' + m.def.n + ' 처치! 전리품이 떨어졌어요', 2200);
});
MORE.push({
  id: 'el', em: '👑', n: '정예 몬스터', d: '정보 · 처치 기록',
  html() {
    const d = elData();
    return `<div class="stats"><span>👑 정예 처치 ${fmt(d.kills)}</span><span>💎 정예가 준 다이아 ${fmt(d.dia)}</span><span>🌙 최고 ${d.best}밤</span></div>` +
      '<div class="row"><div class="em">👑</div><div class="tx"><b>정예 몬스터란?</b><small>일반 몬스터보다 체력이 2배, 공격력이 1.3배이고 몸집이 커요. 밤 3부터 나타나며 밤마다 확률이 조금씩 올라 최대 18%까지 늘어요.</small></div></div>' +
      '<div class="row"><div class="em">🎁</div><div class="tx"><b>보상</b><small>쓰러뜨리면 구급상자 · 석탄 · 연료통 · 건전지 · 탄약 중 하나가 떨어지고, 35% 확률로 다이아도 나와요. 경험치도 5 더 받아요.</small></div></div>' +
      '<div class="row"><div class="em">💡</div><div class="tx"><b>요령</b><small>순한 동물과 특수 몬스터는 정예가 되지 않아요. 모닥불 빛 안에서 싸우거나 덫을 활용하면 유리해요.</small></div></div>';
  }
});

/* =====================================================================
   ⚙️ 추가 설정: 새로 생긴 기능 중 켜고 끌 수 있는 것을 모았어요
   ===================================================================== */
const OPTS = [
  { id: 'events', n: '새벽의 갈림길 사건', d: '밤을 넘기면 가끔 나오는 선택 사건', def: true },
  { id: 'summary', n: '판이 끝나면 기록 알림', d: '끝낸 판이 최근 기록에 저장됐다고 알려 줘요', def: false },
  { id: 'clearCurse', n: '판이 끝나면 저주 해제', d: '저주 선택을 매판 다시 하고 싶을 때', def: false }
];
function optData() { return xs('opt', { v: {} }); }
function optOn(id) {
  const o = OPTS.find(x => x.id === id), v = optData().v[id];
  return v === undefined ? !!(o && o.def) : !!v;
}
function optToggle(id) {
  if (!OPTS.some(o => o.id === id)) return false;
  optData().v[id] = !optOn(id);
  saveNow();
  return true;
}
XH.runEnd.push(() => { if (optOn('clearCurse')) cuData().on = []; });
XH.runEnd.push(i => { if (optOn('summary')) setTimeout(() => toast('🧾 이번 판 기록이 저장됐어요: ' + i.night + '밤', 2600), 600); });
MORE.push({
  id: 'opt', em: '⚙️', n: '추가 설정', d: '사건 · 알림 켜고 끄기',
  html() {
    let h = '';
    OPTS.forEach(o => { const on = optOn(o.id); h += `<div class="row"><div class="tx"><b>${o.n}</b><small>${o.d}</small></div><button class="${on ? 'eq' : 'dis'}" data-opt="${o.id}">${on ? '켜짐' : '꺼짐'}</button></div>`; });
    return h + '<p style="font-size:11px;opacity:.65;text-align:center">설정은 이 계정에 저장돼요.</p>';
  },
  bind(q) { q('[data-opt]').forEach(b => { b.onclick = () => { optToggle(b.dataset.opt); renderLobby(); }; }); }
});

/* =====================================================================
   🎚️ 난이도: 새 게임을 시작할 때 쉬움 · 보통 · 어려움 · 악몽을 골라요
   - 몬스터의 체력 · 공격력이 달라지고, 얻는 다이아도 같이 달라져요
   ===================================================================== */
const DIFFS = [
  { id: 'easy', em: '🌱', n: '쉬움', hp: .8, dmg: .8, dia: .8, d: '몬스터 체력 · 공격력 ×0.8 · 💎 ×0.8' },
  { id: 'normal', em: '🌲', n: '보통', hp: 1, dmg: 1, dia: 1, d: '기본 난이도' },
  { id: 'hard', em: '🔥', n: '어려움', hp: 1.25, dmg: 1.2, dia: 1.3, d: '몬스터 체력 ×1.25 · 공격력 ×1.2 · 💎 ×1.3' },
  { id: 'night', em: '💀', n: '악몽', hp: 1.6, dmg: 1.45, dia: 1.7, d: '몬스터 체력 ×1.6 · 공격력 ×1.45 · 💎 ×1.7' }
];
function dfData() { return xs('df', { sel: 'normal', wins: {}, best: {} }); }
function dfOf(id) { return DIFFS.find(d => d.id === id) || DIFFS[1]; }
function dfRun() { return R ? dfOf(R.diff) : DIFFS[1]; }
function dfSelect(id) { if (!DIFFS.some(d => d.id === id)) return false; dfData().sel = id; saveNow(); return true; }
const _dfNewRun = newRun;
newRun = function (clsId) {
  const r = _dfNewRun(clsId);
  r.diff = dfData().sel;
  return r;
};
const _dfSpawn = spawnMob;
spawnMob = function (kind, x, z, opt) {
  const m = _dfSpawn(kind, x, z, opt), d = dfRun();
  if (!m.def.passive && !m.special) { m.hp *= d.hp; m.max *= d.hp; m.dmg *= d.dmg; }
  return m;
};
const _dfAdd = addDia;
addDia = function (n) { const d = dfRun(); return _dfAdd(R && R.alive && d.dia !== 1 ? Math.max(1, Math.round(n * d.dia)) : n); };
XH.runEnd.push(i => {
  if (!R) return;
  const d = dfData(), id = R.diff || 'normal';
  if (i.night > (d.best[id] | 0)) d.best[id] = i.night;
  if (i.won) d.wins[id] = (d.wins[id] | 0) + 1;
});
MORE.push({
  id: 'df', em: '🎚️', n: '난이도', d: '쉬움 ~ 악몽',
  html() {
    const d = dfData();
    let h = '<p style="font-size:12px;opacity:.85;text-align:center">다음 <b>새 게임</b>부터 적용돼요. 이어하기 판은 바뀌지 않아요.</p>';
    DIFFS.forEach(x => {
      const on = d.sel === x.id;
      h += `<div class="row" style="${on ? 'outline:2px solid #22c55e' : ''}"><div class="em">${x.em}</div><div class="tx"><b>${x.n} <small>최고 ${d.best[x.id] | 0}밤${d.wins[x.id] ? ' · 완주 ' + d.wins[x.id] : ''}</small></b><small>${x.d}</small></div><button class="${on ? 'eq' : 'dis'}" data-df="${x.id}">${on ? '선택됨' : '고르기'}</button></div>`;
    });
    return h + '<p style="font-size:11px;opacity:.65;text-align:center">저주 · 축복 · 난이도의 💎 배율은 모두 곱해져요.</p>';
  },
  bind(q) { q('[data-df]').forEach(b => { b.onclick = () => { dfSelect(b.dataset.df); renderLobby(); }; }); }
});

/* =====================================================================
   🧺 수집 도감: 주워 본 아이템을 모두 기록해요
   - 처음 줍는 아이템마다 알림 · 종류를 모을 때마다 보상 · 가장 많이 주운 아이템 순위
   ===================================================================== */
function colData() { return xs('col', { n: {}, claim: {}, total: 0 }); }
function colKeys() { return Object.keys(IT).filter(k => k !== 'dia'); }
function colKinds() { return colKeys().filter(k => (colData().n[k] | 0) > 0).length; }
const _colPickup = pickup;
pickup = function (it) {
  const k = it && it.k, had = !!(W && W.items.indexOf(it) >= 0);
  _colPickup(it);
  if (!had || !W || W.items.indexOf(it) >= 0 || !IT[k]) return;
  const d = colData(), first = !d.n[k];
  d.n[k] = (d.n[k] | 0) + 1; d.total++;
  if (first) toast('🧺 처음 주운 아이템: ' + IT[k].em + IT[k].n + ' (' + colKinds() + '/' + colKeys().length + ')', 2400);
};
const COL_REW = [
  { n: 8, dia: 3 }, { n: 14, dia: 8 }, { n: 20, dia: 15 }, { n: colKeys().length, dia: 30, totem: 1 }
];
function colReady(i) { return colKinds() >= COL_REW[i].n && !colData().claim[COL_REW[i].n]; }
function colAnyReady() { return COL_REW.some((r, i) => colReady(i)); }
function colClaim(i) {
  if (!COL_REW[i] || !colReady(i)) return false;
  const r = COL_REW[i];
  colData().claim[r.n] = 1;
  xGive(r.dia, r.totem || 0);
  toast('🧺 수집 ' + r.n + '종 보상! ' + xRewardText(r.dia, r.totem || 0));
  return true;
}
MORE.push({
  id: 'col', em: '🧺', n: '수집 도감', d: '주워 본 아이템 기록',
  badge: colAnyReady,
  html() {
    const d = colData(), keys = colKeys();
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">수집 ${colKinds()} / ${keys.length}종 · 총 ${fmt(d.total)}개 주웠어요</p>`;
    COL_REW.forEach((r, i) => { h += `<div class="row"><div class="em">${d.claim[r.n] ? '✅' : '🎁'}</div><div class="tx"><b>${r.n}종 모으기</b><small>${xRewardText(r.dia, r.totem || 0)}</small></div>${colReady(i) ? `<button class="eq" data-col="${i}">받기</button>` : ''}</div>`; });
    h += '<div class="grid">' + keys.map(k => { const c = d.n[k] | 0; return `<div class="cls" style="opacity:${c ? 1 : .4}"><div class="e">${c ? IT[k].em : '❔'}</div><b>${c ? IT[k].n : '???'}</b>${c ? fmt(c) + '개' : '미발견'}</div>`; }).join('') + '</div>';
    const top = keys.filter(k => d.n[k]).sort((a, b) => d.n[b] - d.n[a]).slice(0, 3);
    if (top.length) h += '<p style="font-size:12px;opacity:.8;text-align:center">가장 많이 주운 것: ' + top.map(k => IT[k].em + IT[k].n + ' ' + fmt(d.n[k])).join(' · ') + '</p>';
    return h;
  },
  bind(q) { q('[data-col]').forEach(b => { b.onclick = () => { colClaim(+b.dataset.col); renderLobby(); }; }); }
});

/* =====================================================================
   🔨 제작 기록: 만들어 본 것을 기록하고, 종류를 늘릴 때마다 보상을 받아요
   ===================================================================== */
function clgData() { return xs('clg', { n: {}, claim: {}, total: 0, scrap: 0 }); }
function clgKinds() { return RECIPES.filter(r => (clgData().n[r.id] | 0) > 0).length; }
const _clgCraft = craft;
craft = function (id) {
  const pts = R ? R.bench.pts : 0;
  _clgCraft(id);
  const r = RECIPES.find(x => x.id === id);
  if (!R || !r || R.bench.pts >= pts) return;
  const d = clgData(), first = !d.n[id];
  d.n[id] = (d.n[id] | 0) + 1; d.total++; d.scrap += pts - R.bench.pts;
  if (first) toast('🔨 처음 만든 것: ' + r.em + r.n + ' (' + clgKinds() + '/' + RECIPES.length + ')', 2400);
};
const CLG_REW = [
  { n: 5, dia: 3 }, { n: 10, dia: 8 }, { n: 15, dia: 16 }, { n: RECIPES.length, dia: 35, totem: 1 }
];
function clgReady(i) { return clgKinds() >= CLG_REW[i].n && !clgData().claim[CLG_REW[i].n]; }
function clgAnyReady() { return CLG_REW.some((r, i) => clgReady(i)); }
function clgClaim(i) {
  if (!CLG_REW[i] || !clgReady(i)) return false;
  const r = CLG_REW[i];
  clgData().claim[r.n] = 1;
  xGive(r.dia, r.totem || 0);
  toast('🔨 제작 ' + r.n + '종 보상! ' + xRewardText(r.dia, r.totem || 0));
  return true;
}
MORE.push({
  id: 'clg', em: '🔨', n: '제작 기록', d: '만들어 본 것들',
  badge: clgAnyReady,
  html() {
    const d = clgData();
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">제작 ${clgKinds()} / ${RECIPES.length}종 · 총 ${fmt(d.total)}번 · 쓴 고철 점수 ${fmt(d.scrap)}</p>`;
    CLG_REW.forEach((r, i) => { h += `<div class="row"><div class="em">${d.claim[r.n] ? '✅' : '🎁'}</div><div class="tx"><b>${r.n}종 만들기</b><small>${xRewardText(r.dia, r.totem || 0)}</small></div>${clgReady(i) ? `<button class="eq" data-clg="${i}">받기</button>` : ''}</div>`; });
    h += '<div class="grid">' + RECIPES.map(r => { const c = d.n[r.id] | 0; return `<div class="cls" style="opacity:${c ? 1 : .45}"><div class="e">${r.em}</div><b>${r.n}</b>${c ? fmt(c) + '번 제작' : '고철 ' + r.c + ' · Lv.' + r.lv}</div>`; }).join('') + '</div>';
    return h;
  },
  bind(q) { q('[data-clg]').forEach(b => { b.onclick = () => { clgClaim(+b.dataset.clg); renderLobby(); }; }); }
});

/* =====================================================================
   🌅 새벽의 갈림길 2: 사건을 더 늘려요 (밤이 깊을수록 만나는 사건)
   - 12번째 밤 이후, 25번째 밤 이후에만 나오는 사건이 있어요
   ===================================================================== */
EVENTS.push(
  { id: 'smoke', em: '🌫️', t: '멀리 피어오르는 연기', d: '숲 저편에서 연기가 올라와요. 다른 생존자일까요, 컬트일까요?', min: 5,
    o: [
      { t: '다가가 본다 (체력 -8)', fx: () => { R.hp = Math.max(1, R.hp - 8); if (Math.random() < .6) { const n = evBag('fuel', 1); return '버려진 야영지에서 연료통을 찾았어요!' + (n ? '' : ' (주머니가 가득 차 못 가져갔어요)'); } return '함정이었어요… 아무것도 없었어요.'; } },
      { t: '무시한다', fx: () => '연기는 서서히 흩어졌어요.' }
    ] },
  { id: 'stag', em: '🦌', t: '하얀 사슴', d: '평범한 사슴이 아니에요. 흰 털이 달빛처럼 빛나요.', min: 8,
    o: [
      { t: '조용히 바라본다', fx: () => { R.hp = R.maxHp; return '사슴이 이마를 대자 몸이 가벼워졌어요. 체력이 가득 찼어요!'; } },
      { t: '손전등을 비춘다', ok: () => R.flash || R.bat > 0, fx: () => { const v = addDia(5); return '사슴이 놀라 뛰어가며 반짝이는 것을 떨어뜨렸어요. 💎 +' + v; } }
    ] },
  { id: 'blood', em: '🩸', t: '핏자국', d: '캠프 바깥에 핏자국이 길게 이어져 있어요. 어딘가 다친 사람이 있어요.', min: 10,
    o: [
      { t: '따라가 본다 (체력 -15)', fx: () => { R.hp = Math.max(1, R.hp - 15); const a = evBag('medkit', 1), b = evBag('ammo1', 2); return '쓰러진 사냥꾼의 가방을 찾았어요. 구급상자 ' + a + '개, 탄약 ' + b + '개.'; } },
      { t: '붕대를 남겨 둔다', ok: () => evHas('bandage', 1), fx: () => { evTake('bandage', 1); R.maxHp += 4; return '누군가의 고마움이 느껴져요. 최대 체력 +4.'; } },
      { t: '돌아선다', fx: () => '발자국은 안개 속으로 사라졌어요.' }
    ] },
  { id: 'chant', em: '🔴', t: '컬트의 노랫소리', d: '밤새 들리던 노랫소리가 갑자기 멈췄어요. 정적이 더 무서워요.', min: 12,
    o: [
      { t: '불을 크게 키운다 (통나무 2개)', ok: () => evHas('log', 2), fx: () => { evTake('log', 2); R.fire.fuel = Math.min(FIRE_MAX[R.fire.lv], R.fire.fuel + 50); return '불이 높이 솟았어요. 모닥불 연료 +50!'; } },
      { t: '숨죽이고 기다린다', fx: () => { if (Math.random() < .5) { R.hunger = Math.max(0, R.hunger - 15); return '아무 일도 없었지만 긴장해서 배가 고파요. (배고픔 -15)'; } return '노랫소리는 다시 시작되지 않았어요.'; } }
    ] },
  { id: 'chest2', em: '🗝️', t: '녹슨 열쇠', d: '나무뿌리 사이에 녹슨 열쇠가 걸려 있어요.', min: 6,
    o: [
      { t: '챙긴다', fx: () => { const t = pick(['bolt', 'sheet', 'radio', 'tire']); const n = evBag(t, 1); return n ? '열쇠 대신 근처에서 ' + IT[t].em + IT[t].n + '을(를) 찾았어요.' : '주머니가 가득 찼어요.'; } },
      { t: '부수어 고철로 쓴다', fx: () => { R.bench.pts += 6; return '고철 점수 +6.'; } }
    ] },
  { id: 'wolfpack', em: '🐺', t: '늑대 무리의 시선', d: '안개 너머에서 눈동자 여럿이 이쪽을 보고 있어요. 습격하려는 걸까요?', min: 15,
    o: [
      { t: '먹을 것을 던져 준다', ok: () => R.bag.some(k => IT[k].food), fx: () => { const f = R.bag.find(k => IT[k].food); bagTake(f); return '늑대들은 먹이를 물고 사라졌어요. 이번엔 안전해요.'; } },
      { t: '맞서 싸울 준비를 한다 (체력 -10)', fx: () => { R.hp = Math.max(1, R.hp - 10); W.mobs.length < 80 && spawnMob('wolf', Math.cos(1) * 20, Math.sin(1) * 20); return '늑대 한 마리가 달려들어요! 대비하세요.'; } }
    ] },
  { id: 'comet', em: '☄️', t: '새벽의 별똥별', d: '이른 아침 하늘에 별똥별이 떨어졌어요. 근처에서 반짝이는 조각이 보여요.', min: 20,
    o: [
      { t: '조각을 줍는다', fx: () => { const v = addDia(8); return '뜨거운 별 조각을 주웠어요. 💎 +' + v; } },
      { t: '소원을 빈다', fx: () => { R.maxHp += 8; R.hp = R.maxHp; return '마음이 따뜻해졌어요. 최대 체력 +8, 체력이 가득 찼어요.'; } }
    ] },
  { id: 'ghostkid', em: '👻', t: '아이의 속삭임', d: '"모닥불에서… 멀리… 가지 마…" 어디선가 아이 목소리가 들려요.', min: 25,
    o: [
      { t: '귀를 기울인다', fx: () => { const n = Math.min(R.kids.filter(x => x !== 2).length, 4); const k = R.kids.findIndex(x => x !== 2); return k >= 0 ? KIDS[k].em + ' ' + KIDS[k].n + '이(가) 있는 곳은 ' + KIDS[k].den + ' 쪽이에요. (약 ' + KIDS[k].dist + 'm)' : '모든 아이가 이미 안전해요. 속삭임이 고맙다고 말해요.'; } },
      { t: '손을 모아 기도한다', fx: () => { R.fire.fuel = Math.min(FIRE_MAX[R.fire.lv], R.fire.fuel + 25); return '모닥불이 따뜻하게 일렁여요. 연료 +25.'; } }
    ] }
);
// 'min' 이 붙은 사건은 그 밤 이후에만 나와요
evPick = function () {
  const night = R ? R.night : 1;
  const list = EVENTS.filter(e => e.id !== EV.last && (e.min || 0) <= night);
  return pick(list.length ? list : EVENTS.filter(e => !e.min));
};

/* =====================================================================
   🏅 업적 2: 새 기능들과 이어지는 업적을 더해요 (업적 목록에 합쳐져요)
   ===================================================================== */
ACH_LIST.push(
  { id: 'bu5', em: '🎯', n: '현상금 사냥꾼', d: '현상금 5번 완료', v: () => buData().total, g: 5, dia: 12 },
  { id: 'bu30', em: '🎯', n: '전설의 현상금꾼', d: '현상금 30번 완료', v: () => buData().total, g: 30, dia: 50, totem: 1 },
  { id: 'sc20', em: '🎓', n: '숲 학교 우등생', d: '퀴즈 정답 20개', v: () => scData().ok, g: 20, dia: 15 },
  { id: 'sc100', em: '🎓', n: '숲 학교 수석', d: '퀴즈 정답 100개', v: () => scData().ok, g: 100, dia: 60, totem: 1 },
  { id: 'ev10', em: '🌅', n: '길 위의 선택', d: '갈림길 사건 10번 겪기', v: () => evData().n, g: 10, dia: 10 },
  { id: 'ev40', em: '🌅', n: '숲의 방랑자', d: '갈림길 사건 40번 겪기', v: () => evData().n, g: 40, dia: 40 },
  { id: 'el10', em: '👑', n: '왕관 사냥꾼', d: '정예 몬스터 10마리 처치', v: () => elData().kills, g: 10, dia: 12 },
  { id: 'el50', em: '👑', n: '왕관 파괴자', d: '정예 몬스터 50마리 처치', v: () => elData().kills, g: 50, dia: 45, totem: 1 },
  { id: 'cp6', em: '🏕️', n: '캠프 건축가', d: '캠프 시설 6단계 짓기', v: () => campTotal(), g: 6, dia: 15 },
  { id: 'cp18', em: '🏕️', n: '캠프의 주인', d: '캠프 시설 모두 최대로', v: () => campTotal(), g: 18, dia: 60, totem: 1 },
  { id: 'rs5', em: '🧪', n: '연구원', d: '연구 5번 끝내기', v: () => rsData().done, g: 5, dia: 12 },
  { id: 'rs20', em: '🧪', n: '수석 연구원', d: '연구 20번 끝내기', v: () => rsData().done, g: 20, dia: 50 },
  { id: 'lv10', em: '⭐', n: '숲의 견습생', d: '탐험가 Lv.10', v: () => lvInfo().lv, g: 10, dia: 10 },
  { id: 'lv30', em: '⭐', n: '숲의 개척자', d: '탐험가 Lv.30', v: () => lvInfo().lv, g: 30, dia: 40, totem: 1 },
  { id: 'at14', em: '📆', n: '꾸준한 출석', d: '출석 도장 14일', v: () => atData().total, g: 14, dia: 15 },
  { id: 'wk1', em: '🗓️', n: '주간 도전자', d: '주간 도전 모두 완료 1번', v: () => wkData().weeks, g: 1, dia: 15 },
  { id: 'col20', em: '🧺', n: '수집가', d: '아이템 20종 주워 보기', v: () => colKinds(), g: 20, dia: 15 },
  { id: 'clg10', em: '🔨', n: '제작자', d: '제작 10종 만들어 보기', v: () => clgKinds(), g: 10, dia: 12 }
);

/* =====================================================================
   💡 숲 소식: 로비 시작 화면에 날마다 다른 팁을 보여 주고, 더보기 탭에 받을 보상 수를 표시해요
   ===================================================================== */
const TIPS = [
  '밤마다 모닥불 연료를 70% 이상으로 채워 두면 마음이 편해요.',
  '컬트 신도는 2번째 밤부터 와요. 곰 덫은 모닥불 근처에 설치하세요.',
  '석탄은 통나무보다 연료가 두 배 이상이에요. 밤 전에 챙겨 두세요.',
  '아이를 구하면 최대 체력이 늘어요. 가까운 순서대로 구하는 게 안전해요.',
  '붕대는 만들기 쉬워요. 제작대 Lv.1에서 고철 4점이면 돼요.',
  '손전등 배터리는 모닥불 근처에서 천천히 충전돼요.',
  '생고기는 구워 먹으면 훨씬 배불러요. 솥에서는 스튜도 만들 수 있어요.',
  '침대는 밤을 빠르게 넘기고, 쓰러질 때 한 번 되살려 줘요.',
  '일일 임무 세 개를 모두 끝내면 보너스와 연속 출석 보너스가 있어요.',
  '저주를 골라 두면 얻는 💎가 늘어나요. 쉬운 저주부터 시작해 보세요.',
  '연구소는 게임을 꺼 둬도 시간이 흘러요. 자기 전에 긴 연구를 시켜 두세요.',
  '이번 주의 숲은 모두 같은 지도예요. 친구와 기록을 비교해 보세요.',
  '정예 몬스터는 보상이 좋아요. 모닥불 빛 안에서 싸우면 안전해요.',
  '핏빛 달 밤에는 몬스터가 두 배! 미리 탄약과 붕대를 준비하세요.',
  '현상금은 하루 하나만 걸 수 있어요. 약한 몬스터를 골라도 보상이 쏠쏠해요.',
  '숲 학교 퀴즈를 모두 맞히면 보너스 💎가 있어요.',
  '캠프 시설은 한 번 지으면 계속 도움이 돼요. 장작더미부터 올려 보세요.',
  '행운 상자는 하루 한 번 공짜예요. 매일 열어 보세요.'
];
function tipToday() { return TIPS[dqHash('f99-tip-' + xDay()) % TIPS.length]; }
function moreBadgeCount() { return MORE.filter(m => { try { return m.badge && m.badge(); } catch (e) { return false; } }).length; }
const _nwLobby = renderLobby;
renderLobby = function () {
  _nwLobby();
  const card = $('lobbyCard');
  if (!card) return;
  const n = moreBadgeCount();
  const tab = card.querySelector('[data-lt="more"]');
  if (tab && n) tab.textContent = '📚 더보기 🔴' + n;
  if (lobbyTab === 'play') {
    const anchor = card.querySelector('.row');
    if (anchor) anchor.insertAdjacentHTML('beforebegin', `<div style="font-size:12px;text-align:center;opacity:.85;margin:4px 0">💡 ${tipToday()}</div>`);
  }
};

/* =====================================================================
   ➕ 재능 · 저주 · 퀴즈 추가분
   - 재능 2개: 채집 달인 · 재활용 / 저주 2개: 무딘 날 · 출혈 / 퀴즈 8문제
   ===================================================================== */
TALENTS.push(
  { id: 'forage', em: '🫐', n: '채집 달인', d: '덤불에서 열매를 딸 때 15% 확률로 하나 더', max: 5 },
  { id: 'recycle', em: '♻️', n: '재활용', d: '제작대에 넣은 고철 점수 +4%', max: 5 }
);
const _mrHarvest = harvest;
harvest = function (b) {
  const n0 = R ? R.bag.length : 0, r = tRank('forage');
  _mrHarvest(b);
  if (R && r && R.bag.length > n0 && R.bag.length < sackCap() && Math.random() < r * .15) {
    R.bag.push(R.bag[R.bag.length - 1]);
    toast('🫐 채집 달인! 하나 더 땄어요');
    updateHud(true);
  }
};
const _mrScrap = feedScrap;
feedScrap = function () {
  const p0 = R ? R.bench.pts : 0, r = tRank('recycle');
  _mrScrap();
  if (R && r && R.bench.pts > p0) R.bench.pts += Math.round((R.bench.pts - p0) * r * .04);
};
CURSES.push(
  { id: 'dull', em: '🔪', n: '무딘 날', d: '모든 공격 피해 -15%' },
  { id: 'bleed', em: '🩸', n: '출혈', d: '밤에는 체력이 서서히 줄어요' }
);
const _mrDmg = dmgMul;
dmgMul = function () { return _mrDmg() * (cuHas('dull') ? .85 : 1); };
const _mrSurv = updateSurvival;
updateSurvival = function (dt) {
  if (R && R.alive && cuHas('bleed') && R.phase === 'night' && !inSafe(P.x, P.z)) R.hp = Math.max(1, R.hp - .25 * dt);
  _mrSurv(dt);
};
QUIZ.push(
  ['밤에 모닥불 안전 지대 안에 있으면 체력은 어떻게 될까요?', ['더 빨리 회복해요', '줄어요', '변화 없어요', '다이아를 얻어요'], 0, '모닥불 빛 안에서는 체력이 더 빨리 회복돼요.'],
  ['곰 덫은 몇 초마다 재장전될까요?', ['5초', '10초', '20초', '60초'], 2, '곰 덫은 20초마다 다시 장전돼요.'],
  ['토끼 덫은 몇 초마다 고기를 얻나요?', ['10초', '40초', '90초', '5분'], 1, '40초마다 생고기 조각이 잡혀요.'],
  ['지도를 만들면 무엇이 생기나요?', ['미니맵', '새 무기', '침대', '아이'], 0, '미니맵에 상자와 아이 위치가 표시돼요.'],
  ['소총을 쓰려면 무엇이 필요한가요?', ['소총 탄약', '리볼버 탄약', '연료통', '건전지'], 0, '소총은 소총 탄약을 써요. 리볼버와 탄약이 달라요.'],
  ['화염방사기가 쓰는 것은?', ['연료 탄약', '건전지', '통나무', '볼트'], 0, '화염방사기는 연료 탄약으로 불을 뿜어요.'],
  ['일찍 자면 무엇이 좋을까요?', ['밤이 빨리 지나가고 체력이 회복돼요', '다이아가 늘어요', '몬스터가 사라져요', '낮이 돼요'], 0, '자면 밤이 빠르게 흐르고 체력도 조금 회복돼요.'],
  ['가장 먼 곳에 있는 아이는?', ['공룡 소년', '크라켄 소년', '오징어 소년', '코알라 소년'], 3, '코알라 소년은 약 218m 떨어진 컬트 야영지에 있어요.']
);

/* =====================================================================
   🛣️ 99밤 이정표: 최고 기록이 10밤을 넘을 때마다 길 위의 이정표 보상을 받아요
   ===================================================================== */
const RM_STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 99];
function rmReward(n) { return n === 99 ? { dia: 120, totem: 3 } : { dia: Math.round(n / 5) + 4, totem: n % 30 === 0 ? 1 : 0 }; }
function rmData() { return xs('rm', { claim: {} }); }
function rmReady(n) { return S.best >= n && !rmData().claim[n]; }
function rmAnyReady() { return RM_STEPS.some(rmReady); }
function rmClaim(n) {
  if (!RM_STEPS.includes(n) || !rmReady(n)) return false;
  const r = rmReward(n);
  rmData().claim[n] = 1;
  xGive(r.dia, r.totem);
  toast('🛣️ ' + n + '밤 이정표! ' + xRewardText(r.dia, r.totem));
  return true;
}
MORE.push({
  id: 'rm', em: '🛣️', n: '99밤 이정표', d: '최고 기록 보상 길',
  badge: rmAnyReady,
  html() {
    let h = `<p style="font-size:12px;opacity:.85;text-align:center">내 최고 기록 ${S.best}밤 / ${GOAL}밤</p>`;
    h += `<div style="height:10px;background:#000a;border-radius:5px;margin:4px 0 8px"><div style="height:100%;width:${Math.round(Math.min(1, S.best / GOAL) * 100)}%;background:linear-gradient(90deg,#22c55e,#facc15);border-radius:5px"></div></div>`;
    RM_STEPS.forEach(n => {
      const r = rmReward(n), got = rmData().claim[n];
      h += `<div class="row" style="opacity:${got ? .55 : S.best >= n ? 1 : .6}"><div class="em">${got ? '✅' : S.best >= n ? '🎁' : '🔒'}</div><div class="tx"><b>${n}밤 이정표</b><small>${xRewardText(r.dia, r.totem)}</small></div>${rmReady(n) ? `<button class="eq" data-rm="${n}">받기</button>` : ''}</div>`;
    });
    return h;
  },
  bind(q) { q('[data-rm]').forEach(b => { b.onclick = () => { rmClaim(+b.dataset.rm); renderLobby(); }; }); }
});

/* =====================================================================
   🧭 야영 확장 공통: 판 안 상태(R.f9) · 계정 기록 · 월드 소품 · 상호작용 연결
   - 판 상태는 R 안에 있어서 이어하기에도 남고, 예전 저장은 빈 값으로 채워요
   ===================================================================== */
const { WEATHER, FISH, CROPS, THROWS, GEAR, DEALS, REQS, SITES } = D;
function f9r() {
  if (!R.f9 || typeof R.f9 !== 'object') R.f9 = {};
  const o = R.f9;
  if (!o.gear) o.gear = {};
  if (!o.th) o.th = {};
  if (!o.sel) o.sel = '';
  if (!o.sites) o.sites = {};
  if (!o.req || typeof o.req !== 'object') o.req = { day: 0, p: {}, done: {} };
  if (!o.deals || typeof o.deals !== 'object') o.deals = { day: 0, used: {} };
  if (!o.pet) o.pet = null;
  if (!o.boss) o.boss = 0;
  if (!o.crate) o.crate = null;
  if (!o.buff) o.buff = null;
  return o;
}
function f9m() { return xs('f9', { fish: {}, crop: {}, boss: 0, tame: 0, sites: {}, trades: 0, reqs: 0, throws: 0, crates: 0, claim: {} }); }
const f9has = id => !!(R && R.f9 && R.f9.gear && R.f9.gear[id]);
const f9sum = o => Object.keys(o).reduce((a, k) => a + (o[k] | 0), 0);
// 주머니에 넣고, 자리가 없으면 발밑에 떨어뜨려요
function f9put(k, n) {
  for (let i = 0; i < n; i++) {
    if (R.bag.length < sackCap()) R.bag.push(k);
    else addItem(k, P.x + rnd(-1.2, 1.2), P.z + rnd(-1.2, 1.2), null, true);
  }
  updateHud(true);
}
function f9haveAll(need) { return Object.keys(need).every(k => bagCount(k) >= need[k]); }
function f9takeAll(need) { Object.keys(need).forEach(k => { for (let i = 0; i < need[k]; i++) bagTake(k); }); }
function f9needText(need) { return Object.keys(need).map(k => IT[k].em + IT[k].n + ' ' + need[k]).join(' + '); }
// 월드 소품: 한 판의 월드와 함께 만들고 지워요
let FX9 = null;
const F9_BUILD = [], F9_CTX = [], F9_TICK = [], F9_MAP = [];
const discGeo = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
const ringGeo = new THREE.RingGeometry(.86, 1, 40).rotateX(-Math.PI / 2);
function f9label(text, col, y, parent) {
  const l = label(text, col, 3);
  l.position.y = y;
  parent.add(l);
  FX9.labels.push(l);
  return l;
}
function f9group(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  FX9.root.add(g);
  return g;
}
// 시드로 정하는 빈 자리 (아이 야영지 · 서로 겹치지 않게)
function f9spot(rng, near, far, gap) {
  for (let i = 0; i < 40; i++) {
    const a = rng() * 6.28, r = near + rng() * (far - near), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (W.kids.some(k => dist2(k.hx, k.hz, x, z) < 20)) continue;
    if (FX9.used.some(p => dist2(p.x, p.z, x, z) < gap)) continue;
    FX9.used.push({ x, z });
    return { x, z };
  }
  return { x: near, z: near * .5 };
}
// 장소 둘레의 나무는 치워요
function f9clear(x, z, rad) {
  W.trees.forEach((t, i) => { if (dist2(t.x, t.z, x, z) < rad) { t.alive = false; t.gone = 1; t.hp = 0; W.grid.forEach(l => { const j = l.indexOf(i); if (j >= 0) l.splice(j, 1); }); setTree(i); } });
  treesDirty();
}
const _f9Dispose = disposeWorld;
disposeWorld = function () {
  if (FX9) {
    scene.remove(FX9.root);
    FX9.labels.forEach(l => { l.material.map.dispose(); l.material.dispose(); });
    FX9 = null;
  }
  _f9Dispose();
};
const _f9Build = buildWorld;
buildWorld = function (seed) {
  _f9Build(seed);
  FX9 = { root: new THREE.Group(), labels: [], used: [], ponds: [], sites: [], shots: [], trader: null, crate: null, pet: null, den: null, ring: null };
  scene.add(FX9.root);
  f9r();
  const rng = mulberry((seed ^ 0x5f99a7) >>> 0);
  F9_BUILD.forEach(f => f(rng));
};
const _f9Ctx = findCtx;
findCtx = function () {
  const L = _f9Ctx();
  if (!R || !R.alive || !FX9) return L;
  const mine = [];
  F9_CTX.forEach(f => f(mine));
  if (!mine.length) return L;
  return L.slice(0, Math.max(1, 3 - mine.length)).concat(mine).slice(0, 3);
};
const _f9Update = update;
update = function (dt) {
  _f9Update(dt);
  if (R && W && FX9 && R.alive && !anyPanel()) F9_TICK.forEach(f => f(dt));
};
const _f9Map = drawMini;
drawMini = function () {
  _f9Map();
  if (!R || !R.map || !FX9) return;
  const s = 130 / 600;
  const dot = (x, z, col, r) => { mctx.fillStyle = col; mctx.beginPath(); mctx.arc(65 + x * s, 65 + z * s, r || 2, 0, 6.28); mctx.fill(); };
  F9_MAP.forEach(f => f(dot));
};
// 오른쪽 아래 조작 버튼 위의 보조 버튼 줄 (투척 · 동료)
const side = document.createElement('div');
side.id = 'f9side';
document.body.appendChild(side);
function f9button(id, fn) {
  const b = document.createElement('button');
  b.id = id;
  side.appendChild(b);
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
  return b;
}

/* =====================================================================
   🌦️ 날씨: 낮과 밤마다 바뀌어요 (같은 숲 · 같은 밤이면 모두 같은 날씨)
   ===================================================================== */
function weatherAt(seed, night, phase) {
  if (night <= 1 && phase === 'day') return 'clear';
  const rng = mulberry((seed ^ (night * 7919 + (phase === 'night' ? 3571 : 0))) >>> 0);
  rng();
  const keys9 = Object.keys(WEATHER).filter(k => !(k === 'aurora' && phase === 'day') && !(k === 'snow' && night < 4));
  let x = rng() * keys9.reduce((a, k) => a + WEATHER[k].w, 0);
  for (const k of keys9) { x -= WEATHER[k].w; if (x <= 0) return k; }
  return 'clear';
}
let wxForce = '';
function wxId() { return wxForce || (R ? weatherAt(R.seed, R.night, R.phase) : 'clear'); }
function wx() { return WEATHER[wxId()]; }
const DROPS = 500;
const dropGeo = new THREE.BufferGeometry();
const dropPos = new Float32Array(DROPS * 3);
for (let i = 0; i < DROPS; i++) { dropPos[i * 3] = rnd(-30, 30); dropPos[i * 3 + 1] = rnd(0, 22); dropPos[i * 3 + 2] = rnd(-30, 30); }
dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPos, 3));
const dropMat = new THREE.PointsMaterial({ color: 0x93c5fd, size: .16, transparent: true, opacity: .75, depthWrite: false });
const drops9 = new THREE.Points(dropGeo, dropMat);
drops9.visible = false;
drops9.frustumCulled = false;
scene.add(drops9);
const wxChip = document.createElement('div');
wxChip.className = 'chip';
wxChip.id = 'wxChip';
$('hud').appendChild(wxChip);
let wxShown = '', boltT = 8;
function updateDrops(dt) {
  const type = R ? wx().drop : '';
  drops9.visible = !!type;
  if (!type) return;
  const snow = type === 'snow', v = snow ? 3 : 24;
  dropMat.color.setHex(snow ? 0xffffff : 0x93c5fd);
  dropMat.size = snow ? .24 : .14;
  for (let i = 0; i < DROPS; i++) {
    let y = dropPos[i * 3 + 1] - v * dt;
    if (y < 0) y += 22;
    dropPos[i * 3 + 1] = y;
    if (snow) dropPos[i * 3] += Math.sin(P.t + i) * dt;
  }
  dropGeo.attributes.position.needsUpdate = true;
  drops9.position.set(P.x, 0, P.z);
}
const _wxSky = updateSky;
updateSky = function () {
  _wxSky();
  if (!R) return;
  const w = wx();
  scene.fog.far *= w.fog;
  scene.fog.near *= Math.min(1, w.fog);
  if (wxId() === 'aurora' && isNight()) hemi.intensity += .22 + Math.sin(P.t) * .05;
};
const _wxFire = updateFire;
updateFire = function (dt) { _wxFire(R && R.alive ? dt * wx().fire : dt); };
const _wxSurv = updateSurvival;
updateSurvival = function (dt) {
  const h0 = R.hunger, s0 = R.stam, w = wx();
  _wxSurv(dt);
  if (!R || !R.alive) return;
  if (R.hunger < h0) R.hunger = Math.max(0, h0 - (h0 - R.hunger) * (f9has('coat') ? Math.min(1, w.hunger) : w.hunger));
  if (w.calm && R.stam > s0) R.stam = Math.min(cls() === 'ranger' ? 150 : 100, R.stam + (R.stam - s0) * .5);
  if (w.cold && !f9has('coat') && Math.hypot(P.x, P.z) > safeR() + 12 && R.hp > 15) R.hp = Math.max(15, R.hp - 1.1 * dt);
};
F9_TICK.push(dt => {
  const id = wxId(), key = R.night + R.phase + id;
  if (key !== wxShown) {
    wxShown = key;
    wxChip.textContent = WEATHER[id].em + ' ' + WEATHER[id].n;
    if (id !== 'clear') toast(WEATHER[id].em + ' ' + WEATHER[id].n + ': ' + WEATHER[id].t, 3200);
  }
  updateDrops(dt);
  if (!WEATHER[id].bolt) return;
  boltT -= dt;
  if (boltT > 0) return;
  boltT = rnd(6, 13);
  const targets = W.mobs.filter(m => !m.dead && !m.special && dist2(m.x, m.z, P.x, P.z) < 35 && !inSafe(m.x, m.z));
  if (targets.length && Math.random() < .6) {
    const m = pick(targets);
    lightning(m.x, m.z);
    damageMob(m, 90, true);
  } else {
    const a = rnd(0, 6.28), d = rnd(9, 24), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d;
    lightning(x, z);
    if (Math.random() < .25) addItem('coal', x, z, null, true);
  }
  noise(.6, .09);
});

/* =====================================================================
   🎣 연못과 낚시: 낚싯대를 만들면 연못에서 물고기를 낚아요
   - 움직이는 표시가 초록 칸에 들어왔을 때 '당기기'를 눌러요 · 움직이면 취소돼요
   ===================================================================== */
const pondMat = basic(0x2b6cb0, { transparent: true, opacity: .85 });
F9_BUILD.push(rng => {
  for (let i = 0; i < 7; i++) {
    const p = i === 0 ? f9spot(rng, 24, 34, 26) : f9spot(rng, 40, 250, 30);
    const rad = 3.4 + rng() * 2.2;
    f9clear(p.x, p.z, rad + 2.5);
    const g = f9group(p.x, p.z);
    mesh(discGeo, mat('#3f6212'), rad + .8, 1, rad + .8, 0, .03, 0, g);
    mesh(discGeo, pondMat, rad, 1, rad, 0, .07, 0, g);
    for (let j = 0; j < 7; j++) {
      const a = rng() * 6.28;
      mesh(CON, mat('#65a30d'), .25, .9 + rng() * .6, .25, Math.cos(a) * (rad + .4), .45, Math.sin(a) * (rad + .4), g);
    }
    f9label('🎣 연못', '#bae6fd', 2.2, g);
    FX9.ponds.push({ x: p.x, z: p.z, r: rad });
  }
});
const fishBox = document.createElement('div');
fishBox.id = 'fishBox';
fishBox.innerHTML = '<div id="fishMsg"></div><div id="fishBar"><i></i><b></b></div><div><button id="fishPull">🎣 당기기!</button><button id="fishStop">그만</button></div>';
document.body.appendChild(fishBox);
const FS = { on: false, state: '', t: 0, fish: null, pos: 0, zone: .5, x: 0, z: 0 };
function fishPick() {
  const au = wxId() === 'aurora';
  const list = FISH.filter(f => (!f.night || isNight()) && (!f.aurora || au));
  let x = Math.random() * list.reduce((a, f) => a + f.w, 0);
  for (const f of list) { x -= f.w; if (x <= 0) return f; }
  return list[0];
}
function fishStart() {
  if (!f9has('frod')) return toast('🎣 제작대에서 낚싯대를 먼저 만들어요 (고철 7)');
  if (R.bag.length >= sackCap()) return toast('주머니가 가득 찼어요');
  Object.assign(FS, { on: true, state: 'wait', t: rnd(1.5, 4.5) / wx().bite, fish: null, x: P.x, z: P.z });
  fishBox.className = 'on';
  $('fishMsg').textContent = '🌊 입질을 기다려요…';
  $('fishBar').style.visibility = 'hidden';
  sfx(420, .1, 'sine', .04);
}
function fishEnd(msg) {
  FS.on = false;
  fishBox.className = '';
  if (msg) toast(msg);
}
function fishBite() {
  const f = FS.fish = fishPick();
  FS.state = 'bite';
  FS.t = 6;
  FS.pos = 0;
  FS.zone = rnd(f.zone / 2, 1 - f.zone / 2);
  $('fishMsg').textContent = '❗ 입질! 초록 칸에서 당겨요';
  const bar = $('fishBar');
  bar.style.visibility = 'visible';
  bar.firstElementChild.style.left = ((FS.zone - f.zone / 2) * 100) + '%';
  bar.firstElementChild.style.width = (f.zone * 100) + '%';
  sfx(1200, .1); setTimeout(() => sfx(1200, .1), 130);
}
function fishPull() {
  if (!FS.on) return;
  if (FS.state === 'wait') return fishEnd('너무 일찍 당겼어요');
  if (Math.abs(FS.pos - FS.zone) > FS.fish.zone / 2) return fishEnd('🐟 물고기가 도망갔어요…');
  const k = FS.fish.k, m = f9m();
  m.fish[k] = (m.fish[k] | 0) + 1;
  f9put(k, 1);
  f9req('fish', 1);
  lvAddXp(3);
  if (Math.random() < .12) f9put(pick(['sdherb', 'sdpump', 'bolt']), 1);
  sfx(800, .12); setTimeout(() => sfx(1100, .18), 110);
  fishEnd('🎣 ' + IT[k].em + ' ' + IT[k].n + '을(를) 낚았어요!');
}
$('fishPull').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fishPull(); });
$('fishStop').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fishEnd(); });
F9_TICK.push(dt => {
  if (!FS.on) return;
  if (dist2(P.x, P.z, FS.x, FS.z) > 1.2) return fishEnd('움직여서 낚시를 그만뒀어요');
  FS.t -= dt;
  if (FS.state === 'wait') { if (FS.t <= 0) fishBite(); return; }
  FS.pos = .5 - Math.cos((6 - FS.t) * FS.fish.speed * 2.4) * .5;
  $('fishBar').lastElementChild.style.left = (FS.pos * 100) + '%';
  if (FS.t <= 0) fishEnd('🐟 너무 늦었어요…');
});
F9_CTX.push(L => {
  const p = FX9.ponds.find(q => dist2(q.x, q.z, P.x, P.z) < q.r + 1.8);
  if (p && !FS.on) L.push({ id: 'fish', t: f9has('frod') ? '🎣 낚시하기' : '🎣 낚시 (낚싯대 필요)', fn: fishStart, c: 'b2' });
});
F9_MAP.push(dot => FX9.ponds.forEach(p => { if (Math.hypot(p.x, p.z) < fogR) dot(p.x, p.z, '#38bdf8'); }));
XH.start.push(() => fishEnd());
XH.runEnd.push(() => fishEnd());

/* =====================================================================
   🌾 농사 · 훈제 · 빗물: 설치물에 씨앗을 심고 음식을 맡겨요
   - 설치물 상태(p)는 판 저장에 그대로 남아요
   ===================================================================== */
const soilMat = mat('#4a2f1b'), wetMat = mat('#2b1b10');
PLACE_EXT.planter = {
  label: '🪴 텃밭',
  build(p, g) {
    mesh(BOX, mat('#a16207'), 2.2, .4, 1.4, 0, .2, 0, g);
    p.soil = mesh(BOX, soilMat, 2, .12, 1.2, 0, .43, 0, g);
    p.plants = [-.65, 0, .65].map(x => mesh(CON, mat('#22c55e'), .35, .6, .35, x, .75, 0, g));
    p.fruits = [-.65, 0, .65].map(x => mesh(SPH, mat('#f97316'), .32, .32, .32, x, .7, .22, g));
    cropLook(p);
  }
};
PLACE_EXT.smoker = {
  label: '🪵 훈제기',
  build(p, g) {
    mesh(BOX, mat('#44403c'), 1.2, 1.5, 1.2, 0, .75, 0, g);
    mesh(CON, mat('#78350f'), 1.7, .7, 1.7, 0, 1.85, 0, g);
    p.glow = mesh(BOX, basic(0xff7a1a), .5, .25, .05, 0, .5, .62, g);
    p.glow.visible = false;
  }
};
PLACE_EXT.collector = {
  label: '🛢️ 정수통',
  build(p, g) {
    mesh(CYL, mat('#1d4ed8'), 1.2, 1.2, 1.2, 0, .6, 0, g);
    p.water = mesh(CYL, basic(0x7dd3fc), 1.05, .06, 1.05, 0, 1.22, 0, g);
    p.water.visible = (p.w || 0) >= 30;
  }
};
const lampGlow = basic(0xfde68a);
PLACE_EXT.lantern = {
  label: '🏮 등불',
  build(p, g) {
    mesh(CYL, mat('#57534e'), .18, 2.6, .18, 0, 1.3, 0, g);
    mesh(SPH, lampGlow, .6, .7, .6, 0, 2.8, 0, g);
    mesh(ringGeo, basic(0xfde68a, { transparent: true, opacity: .25 }), LAMP_R, 1, LAMP_R, 0, .08, 0, g);
  }
};
const LAMP_R = 8;
function nearLamp(x, z) { return !!W && W.placed.some(o => o.p.k === 'lantern' && dist2(o.p.x, o.p.z, x, z) < LAMP_R); }
function cropLook(p) {
  if (!p.plants) return;
  const c = CROPS[p.crop], k = c ? clamp((p.grow || 0) / c.time, 0, 1) : 0;
  p.plants.forEach(m => { m.visible = !!c; m.scale.set(.15 + k * .3, .15 + k * .55, .15 + k * .3); m.position.y = .5 + k * .25; });
  p.fruits.forEach(m => { m.visible = !!c && k >= 1; if (c) m.material = mat(c.col); });
}
function plantSeed(p, k) {
  if (p.crop || !IT[k] || !CROPS[IT[k].seed] || !bagTake(k)) return false;
  p.crop = IT[k].seed;
  p.grow = 0;
  p.wet = 0;
  cropLook(p);
  sfx(520, .1);
  toast('🌱 ' + CROPS[p.crop].n + ' 씨앗을 심었어요');
  updateHud(true);
  return true;
}
function waterCrop(p) {
  p.wet = 60;
  if (p.soil) p.soil.material = wetMat;
  sfx(640, .12, 'sine', .04);
  toast('💧 물을 줬어요 (1분 동안 더 빨리 자라요)');
}
function reapCrop(p) {
  const c = CROPS[p.crop];
  if (!c || p.grow < c.time) return false;
  const n = ri(c.min, c.max);
  f9put(c.out, n);
  if (Math.random() < .6) f9put('sd' + (p.crop === 'pumpkin' ? 'pump' : p.crop), 1);
  const m = f9m();
  m.crop[p.crop] = (m.crop[p.crop] | 0) + 1;
  p.crop = '';
  p.grow = 0;
  cropLook(p);
  f9req('farm', 1);
  lvAddXp(4);
  sfx(700, .1); setTimeout(() => sfx(940, .14), 100);
  toast(c.em + ' ' + c.n + ' ' + n + '개 수확!');
  return true;
}
const SMOKE_T = 18;
function smokerPut(p) {
  const raw = R.bag.filter(k => IT[k].cook);
  const room = 4 - (p.q || []).length;
  if (!raw.length || room <= 0) return toast(room <= 0 ? '훈제기가 가득 찼어요' : '맡길 생고기나 생선이 없어요');
  p.q = p.q || [];
  raw.slice(0, room).forEach(k => { bagTake(k); p.q.push(k); });
  toast('🪵 훈제기에 ' + Math.min(room, raw.length) + '개를 걸었어요');
  updateHud(true);
}
function smokerTake(p) {
  const n = (p.done || []).length;
  if (!n) return;
  p.done.forEach(k => f9put(k, 1));
  p.done = [];
  sfx(760, .1);
  toast('🍖 훈제 음식 ' + n + '개를 꺼냈어요');
}
function drinkWater(p) {
  if ((p.w || 0) < 30) return;
  p.w -= 30;
  R.stam = cls() === 'ranger' ? 150 : 100;
  R.hp = Math.min(R.maxHp, R.hp + 15);
  if (p.water) p.water.visible = p.w >= 30;
  sfx(600, .2, 'sine', .05);
  toast('💧 시원해요! 기력 가득 · 체력 +15');
}
F9_TICK.push(dt => {
  const w = wx(), rain = w.drop === 'rain';
  for (const o of W.placed) {
    const p = o.p;
    if (p.k === 'planter') {
      if (rain) p.wet = Math.max(p.wet || 0, 20);
      const c = CROPS[p.crop];
      p.wet = Math.max(0, (p.wet || 0) - dt);
      if (p.soil) p.soil.material = p.wet > 0 ? wetMat : soilMat;
      if (!c || p.grow >= c.time) continue;
      p.grow += dt * (p.wet > 0 ? 1.6 : 1) * (w.cold ? .5 : 1);
      p.look = (p.look || 0) - dt;
      if (p.grow >= c.time) { toast(c.em + ' ' + c.n + '이(가) 다 자랐어요!'); cropLook(p); }
      else if (p.look <= 0) { p.look = 3; cropLook(p); }
    } else if (p.k === 'smoker') {
      if (p.glow) p.glow.visible = !!(p.q && p.q.length);
      if (!p.q || !p.q.length) { p.st = 0; continue; }
      p.st = (p.st || 0) + dt;
      if (p.st < SMOKE_T) continue;
      p.st = 0;
      const k = p.q.shift();
      (p.done = p.done || []).push(IT[k].cook);
    } else if (p.k === 'collector' && rain) {
      p.w = Math.min(90, (p.w || 0) + dt * 1.5);
      if (p.water) p.water.visible = p.w >= 30;
    }
  }
});
F9_CTX.push(L => {
  for (const o of W.placed) {
    const p = o.p;
    if (dist2(p.x, p.z, P.x, P.z) > 2.8) continue;
    if (p.k === 'planter') {
      const c = CROPS[p.crop];
      if (!c) {
        const seeds = [...new Set(R.bag.filter(k => IT[k].seed))];
        if (!seeds.length) L.push({ id: 'noseed', t: '🪴 씨앗이 필요해요 (상자·덤불·상인)', fn: () => toast('덤불을 따거나 상자를 열면 씨앗이 나와요') });
        else seeds.slice(0, 2).forEach(k => L.push({ id: 'sow' + k, t: IT[k].em + ' ' + CROPS[IT[k].seed].n + ' 심기', fn: () => plantSeed(p, k), c: 'b3' }));
      } else if (p.grow >= c.time) L.push({ id: 'reap', t: c.em + ' 수확하기', fn: () => reapCrop(p), c: 'b3' });
      else L.push({ id: 'water' + Math.floor(p.grow / c.time * 10), t: '💧 물주기 · ' + c.n + ' ' + Math.floor(p.grow / c.time * 10) * 10 + '%', fn: () => waterCrop(p), c: 'b2' });
    } else if (p.k === 'smoker') {
      if (p.done && p.done.length) L.push({ id: 'smk-out', t: '🍖 꺼내기 (' + p.done.length + ')', fn: () => smokerTake(p) });
      if (R.bag.some(k => IT[k].cook)) L.push({ id: 'smk-in', t: '🪵 훈제 맡기기', fn: () => smokerPut(p), c: 'b2' });
    } else if (p.k === 'collector') L.push({ id: 'drink', t: (p.w || 0) >= 30 ? '💧 물 마시기' : '🛢️ 비를 기다려요', fn: () => drinkWater(p), c: 'b2' });
    break;
  }
});
const _sdHarvest = harvest;
harvest = function (b) {
  const before = R.bushes[b.id];
  _sdHarvest(b);
  if (R.bushes[b.id] !== before && Math.random() < .22) {
    const k = b.kind === 'carrot' ? 'sdcarrot' : pick(['sdcarrot', 'sdcorn', 'sdpump', 'sdherb']);
    f9put(k, 1);
    toast(IT[k].em + ' ' + IT[k].n + '을(를) 발견했어요');
  }
};
XH.chest.push(c => {
  if (Math.random() < (c.tier === 'wood' ? .35 : .55)) addItem(pick(['sdcorn', 'sdpump', 'sdherb', 'sdcarrot']), c.x + rnd(-1.5, 1.5), c.z + 1.6, null, true);
});

/* =====================================================================
   🎯 투척 도구와 방어구: 제작대에서 만들어 보조 버튼(또는 G 키)으로 던져요
   ===================================================================== */
const _grCraft = craft;
craft = function (id) {
  const r = RECIPES.find(x => x.id === id);
  if (!r || !R) return;
  const gear = r.k === 'gear', need = gear ? GEAR[id].need : r.need || {};
  if (!gear && r.k !== 'throw') return _grCraft(id);
  const o = f9r();
  if (R.bench.lv < r.lv) return toast('제작대 레벨 ' + r.lv + '이 필요해요');
  if (R.bench.pts < r.c) return toast('고철 점수가 부족해요');
  if (gear && o.gear[id]) return toast('이미 가지고 있어요');
  if (!gear && (o.th[id] | 0) >= 9) return toast('같은 투척 도구는 9개까지예요');
  if (!f9haveAll(need)) return toast('재료가 필요해요: ' + f9needText(need));
  _grCraft(id);
  f9takeAll(need);
  if (gear) {
    o.gear[id] = 1;
    if (id === 'charm') { R.maxHp += 25; R.hp += 25; }
  } else {
    o.th[id] = (o.th[id] | 0) + 1;
    o.sel = id;
  }
  throwButtons();
  renderCraft();
  updateHud(true);
};
const _grCraftView = renderCraft;
renderCraft = function () {
  _grCraftView();
  if (!R || !$('ovCraft').classList.contains('on')) return;
  RECIPES.filter(r => r.k === 'gear' || r.k === 'throw').forEach(r => {
    const b = $('craftBody').querySelector(`[data-craft="${r.id}"]`);
    if (!b) return;
    if (r.k === 'gear' && f9has(r.id)) { b.textContent = '보유'; b.className = 'dis'; return; }
    const need = r.k === 'gear' ? GEAR[r.id].need : r.need || {};
    if (!f9haveAll(need)) b.className = 'dis';
    if (r.k === 'throw') b.textContent += ' · 보유 ' + (f9r().th[r.id] | 0);
  });
};
const _grHurt = hurtPlayer;
hurtPlayer = function (dmg, src) {
  const k = f9has('bearmail') ? .7 : f9has('vest') ? .85 : 1;
  const buff = f9buff('guard') ? .8 : 1;
  _grHurt(dmg * k * buff, src);
};
const _grPlayer = updatePlayer;
updatePlayer = function (dt) {
  const x = P.x, z = P.z;
  _grPlayer(dt);
  if (!R) return;
  let k = f9has('boots') ? 1.1 : 1;
  if (f9buff('swift')) k *= 1.12;
  if (P.web > 0) { P.web -= dt; k *= f9has('boots') ? .75 : .5; }
  if (k === 1 || !P.moving) return;
  P.x = x + (P.x - x) * k;
  P.z = z + (P.z - z) * k;
  collide(P, .45);
  avatar.position.set(P.x, P.y, P.z);
};
F9_TICK.push(dt => { if (f9has('charm')) R.hp = Math.min(R.maxHp, R.hp + .35 * dt); });
const throwBtn = f9button('cThrow', () => throwItem());
const swapBtn = f9button('cThrowSwap', () => throwCycle());
let thSig = '';
function throwButtons() {
  const o = R && R.alive ? f9r() : null;
  const have = o ? Object.keys(THROWS).filter(k => o.th[k] > 0) : [];
  if (o && have.length && !have.includes(o.sel)) o.sel = have[0];
  const sig = have.length ? o.sel + o.th[o.sel] + ':' + have.length : '';
  if (sig === thSig) return;
  thSig = sig;
  throwBtn.style.display = have.length ? 'block' : 'none';
  swapBtn.style.display = have.length > 1 ? 'block' : 'none';
  if (have.length) throwBtn.innerHTML = THROWS[o.sel].em + '<b>' + o.th[o.sel] + '</b>';
  swapBtn.textContent = '⇄';
}
function throwCycle() {
  if (!R || !R.alive) return;
  const o = f9r(), have = Object.keys(THROWS).filter(k => o.th[k] > 0);
  if (!have.length) return;
  o.sel = have[(have.indexOf(o.sel) + 1) % have.length];
  toast(THROWS[o.sel].em + ' ' + THROWS[o.sel].n);
  throwButtons();
}
function throwItem() {
  if (!R || !R.alive || anyPanel() || P.sleep > 0 || !FX9) return false;
  const o = f9r(), id = o.sel;
  if (!(o.th[id] > 0)) { toast('던질 것이 없어요 (제작대에서 만들어요)'); return false; }
  o.th[id]--;
  const t = THROWS[id], f = P.moving ? { x: Math.sin(P.face), z: Math.cos(P.face) } : camFwd();
  const m = mesh(SPH, basic(t.col), .4, .4, .4, P.x, 1.6, P.z, FX9.root);
  FX9.shots.push({ id, m, x: P.x, z: P.z, y: 1.6, vx: f.x * 11, vz: f.z * 11, vy: 5, t: 0, live: 0 });
  P.swing = .25;
  f9m().throws++;
  f9req('throw', 1);
  sfx(340, .12, 'triangle', .05);
  throwButtons();
  return true;
}
function throwLand(s) {
  const t = THROWS[s.id];
  const near = W.mobs.filter(m => !m.dead && !m.special && dist2(m.x, m.z, s.x, s.z) < t.rad);
  burst(s.x, .8, s.z, t.col, 18, 6);
  noise(.35, .08);
  if (t.lure) {
    s.live = t.lure;
  } else if (t.burn) {
    near.forEach(m => damageMob(m, t.dmg * (m.def.boss ? 2 : 1), true));
    s.live = t.burn;
  } else {
    near.forEach(m => { if (t.dmg) damageMob(m, t.dmg, true); m.stun = m.def.boss ? 1.5 : t.stun; });
    if (s.id === 'flare') {
      [W.deer, W.owl].forEach(k => { if (k && dist2(k.x, k.z, s.x, s.z) < t.rad + 6) k.stun = 18; });
      flashT = .6;
      s.live = t.stun;
    }
  }
  if (!s.live) { FX9.root.remove(s.m); return; }
  s.m.position.set(s.x, .3, s.z);
  if (t.burn) { s.m.geometry = discGeo; s.m.scale.set(t.rad, 1, t.rad); s.m.material = basic(t.col, { transparent: true, opacity: .45 }); s.m.position.y = .12; }
}
F9_TICK.push(dt => {
  throwButtons();
  for (let i = FX9.shots.length - 1; i >= 0; i--) {
    const s = FX9.shots[i], t = THROWS[s.id];
    if (!s.live) {
      s.t += dt;
      s.vy -= 16 * dt;
      s.x += s.vx * dt; s.z += s.vz * dt; s.y += s.vy * dt;
      s.m.position.set(s.x, s.y, s.z);
      if (s.y > .2 && s.t < 2) continue;
      throwLand(s);
      if (!s.live) FX9.shots.splice(i, 1);
      continue;
    }
    s.live -= dt;
    if (t.burn) {
      W.mobs.forEach(m => { if (!m.dead && !m.special && dist2(m.x, m.z, s.x, s.z) < t.rad) damageMob(m, 22 * dt, true); });
    } else if (t.lure) {
      W.mobs.forEach(m => {
        if (m.dead || m.special || m.def.human || m.def.boss || dist2(m.x, m.z, s.x, s.z) > t.rad) return;
        const a = Math.atan2(s.x - m.x, s.z - m.z), step = dist2(m.x, m.z, s.x, s.z) > 1.5 ? m.def.spd * dt : 0;
        m.x += Math.sin(a) * step; m.z += Math.cos(a) * step;
        m.stun = .1; m.face = a;
        m.m.position.set(m.x, 0, m.z); m.m.rotation.y = a + Math.PI;
      });
    }
    if (s.live <= 0) { FX9.root.remove(s.m); FX9.shots.splice(i, 1); }
  }
});
addEventListener('keydown', e => {
  if (e.repeat || !R || !R.alive || anyPanel()) return;
  if (e.code === 'KeyG') throwItem();
  if (e.code === 'KeyH') throwCycle();
  if (e.code === 'KeyV') petCommand();
});
XH.start.push(() => { thSig = '?'; throwButtons(); P.web = 0; });

/* =====================================================================
   🐗 새 몬스터: 멧돼지(돌진) · 독거미(거미줄) · 도깨비불(배터리 흡수)
   ===================================================================== */
Object.assign(BST_NOTES, {
  boar: '고개를 낮추면 곧 돌진해요. 옆으로 비켜서 피해요.',
  spider: '물리면 거미줄에 감겨 느려져요. 장화가 도움이 돼요.',
  wisp: '밤에 떠다니는 푸른 불. 손전등과 등불에 약해요.',
  treant: '일곱 번째 밤마다 깨어나는 숲의 주인. 불에 아주 약해요.'
});
const _nmBuild = buildMobMesh;
buildMobMesh = function (kind) {
  const g = _nmBuild(kind), u = g.userData, d = MOB[kind];
  if (kind === 'boar') {
    const s = d.size;
    [-1, 1].forEach(k => mesh(CON, mat(d.col2), .1, .4, .1, k * .22 * s, 1.05 * s, -1.5 * s, u.body).rotation.x = -1);
    mesh(BOX, mat('#292524'), .2 * s, .3 * s, 1.1 * s, 0, 1.38 * s, .1, u.body);
  } else if (d.crawl) {
    u.body = new THREE.Group();
    g.add(u.body);
    mesh(SPH, mat(d.col), 1.1, .7, 1.3, 0, .6, .35, u.body);
    mesh(SPH, mat(d.col), .7, .5, .6, 0, .55, -.45, u.body);
    u.eyes = [-.15, .15].map(x => mesh(BOX, basic(d.col2), .1, .08, .04, x, .65, -.76, u.body));
    for (let i = 0; i < 8; i++) {
      const side9 = i < 4 ? -1 : 1, l = mesh(LIMB, mat(d.col), .1, .85, .1, side9 * .35, .75, -.45 + (i % 4) * .34, u.body);
      l.rotation.z = side9 * 1.05;
      u.legs.push(l);
    }
  } else if (d.ghost) {
    u.body = new THREE.Group();
    g.add(u.body);
    mesh(SPH, basic(d.col, { transparent: true, opacity: .55 }), 1.1, 1.3, 1.1, 0, 1.4, 0, u.body);
    mesh(SPH, basic(d.col2), .45, .55, .45, 0, 1.4, 0, u.body);
    mesh(CON, basic(d.col, { transparent: true, opacity: .4 }), .7, .9, .7, 0, .6, 0, u.body).rotation.x = Math.PI;
  } else if (d.boss) {
    u.body = new THREE.Group();
    g.add(u.body);
    mesh(CYL, mat(d.col), 2.2, 3.6, 2.2, 0, 3, 0, u.body);
    mesh(CON, mat(d.col2), 5, 3, 5, 0, 6.6, 0, u.body);
    mesh(CON, mat('#365314'), 3.4, 2.4, 3.4, 0, 8.2, 0, u.body);
    u.eyes = [-.5, .5].map(x => mesh(BOX, basic(0xffb020), .35, .22, .08, x, 3.9, -1.12, u.body));
    u.legs = [-.7, .7].map(x => mesh(LIMB, mat(d.col), .8, 1.5, .8, x, 1.5, 0, u.body));
    u.arm = mesh(LIMB, mat(d.col), .7, 2.8, .7, 1.5, 4.2, 0, u.body);
    mesh(LIMB, mat(d.col), .7, 2.8, .7, -1.5, 4.2, 0, u.body);
    u.hpBg.position.y = u.hpFg.position.y = 10;
  }
  return g;
};
const _nmSpawns = updateSpawns;
let nmT = 4;
updateSpawns = function (dt) {
  _nmSpawns(dt);
  nmT -= dt;
  if (nmT > 0) return;
  nmT = 4;
  const z = zoneOf(P.x, P.z), night = isNight(), cnt = {};
  W.mobs.forEach(m => { if (!m.dead && dist2(m.x, m.z, P.x, P.z) < 100) cnt[m.k] = (cnt[m.k] || 0) + 1; });
  const want = {
    boar: R.night >= 2 && z <= 2 ? 1 + (z >= 1 ? 1 : 0) : 0,
    spider: R.night >= 3 && z >= 1 ? (wxId() === 'mist' ? 5 : night ? 3 : 1) : 0,
    wisp: night && R.night >= 5 && !inSafe(P.x, P.z) ? Math.min(3, 1 + Math.floor(R.night / 15)) : 0
  };
  const k = Object.keys(want).find(id => (cnt[id] || 0) < want[id]);
  if (k) spawnAround(k, 32, 55);
};
const _nmHurt = hurtPlayer;
hurtPlayer = function (dmg, src) {
  const fresh = P.hurtT <= 0;
  _nmHurt(dmg, src);
  if (!fresh || !R || !R.alive) return;
  if (src === MOB.spider.n) { P.web = 3; toast('🕸️ 거미줄에 감겼어요!', 1200); }
  if (src === MOB.wisp.n && R.bat > 0) { R.bat = Math.max(0, R.bat - 18); toast('✨ 도깨비불이 배터리를 빨아들여요', 1200); }
};
function inBeam(x, z) {
  if (!R.flash || R.bat <= 0) return false;
  const L = LIGHTS[R.light];
  return dist2(x, z, P.x, P.z) < L.range && Math.abs(angDiff(P.face, Math.atan2(x - P.x, z - P.z))) < L.ang + .12;
}
function boarTick(m, dt) {
  m.chg = (m.chg === undefined ? 3 : m.chg) - dt;
  const d = dist2(m.x, m.z, P.x, P.z);
  if (m.dash > 0) {
    m.dash -= dt;
    m.stun = .1;
    m.x += Math.sin(m.dashA) * 15 * dt; m.z += Math.cos(m.dashA) * 15 * dt;
    m.face = m.dashA;
    collide(m, .7);
    m.m.position.set(m.x, 0, m.z);
    if (d < 1.8 && !m.rammed) { m.rammed = 1; hurtPlayer(m.dmg * 1.6, m.def.n); }
    if (m.dash <= 0) m.stun = 1.2;
  } else if (m.wind > 0) {
    m.wind -= dt;
    m.stun = .1;
    m.m.userData.body.rotation.x = -.25;
    if (m.wind <= 0) { m.dash = .85; m.rammed = 0; m.dashA = Math.atan2(P.x - m.x, P.z - m.z); m.m.userData.body.rotation.x = 0; }
  } else if (m.chg <= 0 && d > 5 && d < 15 && m.state === 'chase' && !inSafe(P.x, P.z) && !(m.stun > 0)) {
    m.chg = 6;
    m.wind = .7;
    sfx(120, .4, 'sawtooth', .06);
  }
}
F9_TICK.push(dt => {
  for (let i = W.mobs.length - 1; i >= 0; i--) {
    const m = W.mobs[i];
    if (m.dead || m.special) continue;
    if (m.k === 'boar') boarTick(m, dt);
    else if (m.def.ghost) {
      m.m.position.y = .4 + Math.sin(P.t * 3 + i) * .3;
      if (inBeam(m.x, m.z)) damageMob(m, 26 * LIGHTS[R.light].stun * dt, true);
      if (!m.dead && nearLamp(m.x, m.z)) damageMob(m, 20 * dt, true);
      if (!m.dead && !isNight()) { scene.remove(m.m); W.mobs.splice(i, 1); }
    }
  }
  [W.deer, W.owl].forEach(s => { if (s && s.stun <= 0 && nearLamp(s.x, s.z)) { s.stun = 5; if (dist2(s.x, s.z, P.x, P.z) < 30) toast('🏮 등불이 괴물을 밀어냈어요'); } });
});

/* =====================================================================
   🌳 고목 거인: 7번째 밤마다 깨어나는 우두머리
   - 땅을 내려치기 전에 붉은 원이 보여요 · 체력이 줄면 거미를 불러요 · 새벽이면 돌아가요
   ===================================================================== */
const bossBar = document.createElement('div');
bossBar.id = 'bossBar';
bossBar.innerHTML = '<b></b><div><i></i></div>';
document.body.appendChild(bossBar);
const STOMP_R = 7;
const warnMat = basic(0xef4444, { transparent: true, opacity: .7, depthWrite: false });
function bossAlive() { return W ? W.mobs.find(m => m.def.boss && !m.dead) || null : null; }
function bossSpawn() {
  if (!R || !R.alive || bossAlive()) return null;
  const a = rnd(0, 6.28), d = safeR() + 30;
  const m = spawnMob('treant', Math.cos(a) * d, Math.sin(a) * d, { raid: true, state: 'chase', aggro: 999, stomp: 6, wave: 0 });
  const grow = 1 + Math.floor(R.night / 7 - 1) * .35;
  m.hp *= Math.max(1, grow); m.max = m.hp;
  if (m.elite) { m.elite = 0; m.hp /= 2; m.max = m.hp; m.dmg /= 1.3; m.m.scale.set(1, 1, 1); }
  f9r().boss = R.night;
  banner('🌳 고목 거인이 깨어났어요!', '#a3e635', 3600);
  toast('불(화염병)에 약해요. 붉은 원이 보이면 벗어나요!', 3600);
  sfx(60, 1.4, 'sawtooth', .1);
  return m;
}
function bossRing(on, m) {
  if (!FX9.ring) { FX9.ring = mesh(ringGeo, warnMat, STOMP_R, 1, STOMP_R, 0, .15, 0, FX9.root); }
  FX9.ring.visible = on;
  if (on) FX9.ring.position.set(m.x, .15, m.z);
}
function bossStomp(m) {
  bossRing(false);
  burst(m.x, .5, m.z, 0x84cc16, 24, 8);
  noise(.7, .12);
  sfx(55, .6, 'square', .09);
  if (dist2(m.x, m.z, P.x, P.z) < STOMP_R && P.y < .6) hurtPlayer(m.dmg * 1.2, m.def.n);
  if (m.m.userData.arm) m.m.userData.arm.rotation.x = -2.4;
  treesNear(m.x, m.z, t => { if (t.alive && dist2(t.x, t.z, m.x, m.z) < 5) { t.alive = false; t.hp = 0; R.chopped[t.id] = R.clock; setTree(t.id); treesDirty(); addItem('log', t.x, t.z, null, true); } });
}
F9_TICK.push(dt => {
  const o = f9r();
  if (isNight() && R.night % 7 === 0 && o.bossDown !== R.night && R.pt > 12 && !bossAlive()) bossSpawn();
  const m = bossAlive();
  bossBar.style.display = m ? 'block' : 'none';
  if (!m) { if (FX9.ring) FX9.ring.visible = false; return; }
  bossBar.firstElementChild.textContent = '🌳 ' + m.def.n + ' · ' + Math.ceil(m.hp) + ' / ' + Math.ceil(m.max);
  bossBar.querySelector('i').style.width = clamp(m.hp / m.max * 100, 0, 100) + '%';
  if (!isNight() && o.boss && R.night > o.boss) {
    scene.remove(m.m);
    W.mobs.splice(W.mobs.indexOf(m), 1);
    bossRing(false);
    toast('🌳 고목 거인이 새벽빛을 피해 숲으로 돌아갔어요');
    return;
  }
  if (m.wind > 0) {
    m.wind -= dt;
    m.stun = .1;
    warnMat.opacity = .4 + Math.abs(Math.sin(P.t * 14)) * .5;
    if (m.wind <= 0) bossStomp(m);
  } else {
    m.stomp -= dt;
    if (m.stomp <= 0 && dist2(m.x, m.z, P.x, P.z) < STOMP_R + 3) { m.stomp = 8; m.wind = 1.4; bossRing(true, m); sfx(200, .8, 'sawtooth', .05); }
  }
  const stage = m.hp < m.max * .33 ? 2 : m.hp < m.max * .66 ? 1 : 0;
  if (stage > m.wave) {
    m.wave = stage;
    for (let i = 0; i < 2 + stage; i++) spawnMob('spider', m.x + rnd(-5, 5), m.z + rnd(-5, 5), { raid: true, state: 'chase', aggro: 60 });
    toast('🕷️ 거인의 껍질에서 거미가 쏟아져요!');
  }
});
XH.kill.push(m => {
  if (!m.def.boss) return;
  f9m().boss++;
  f9r().bossDown = R.night;
  const v = addDia(6);
  R.st.dia += v;
  R.fire.fuel = FIRE_MAX[R.fire.lv];
  lvAddXp(40);
  addItem(pick(['sdpump', 'sdherb']), m.x + 2, m.z, null, true);
  addItem('medkit', m.x - 2, m.z, null, true);
  banner('🏆 고목 거인을 쓰러뜨렸어요!', '#fde68a', 3600);
  toast('💎 +' + v + ' · 고목의 심장이 떨어졌어요 · 모닥불이 가득 차요', 3400);
  bossBar.style.display = 'none';
  if (FX9.ring) FX9.ring.visible = false;
});
XH.start.push(() => { bossBar.style.display = 'none'; });

/* =====================================================================
   🐶 숲의 동료: 다친 새끼 늑대에게 고기를 세 번 주면 함께 다녀요
   - 명령: 따라오기(공격) · 지키기(그 자리) · 물어오기(주변 아이템 줍기)
   ===================================================================== */
const PET_MODES = [
  { id: 'follow', em: '🐕', n: '따라오기' },
  { id: 'guard', em: '🛡️', n: '여기 지키기' },
  { id: 'fetch', em: '🦴', n: '물어오기' }
];
const MEATS = ['morsel', 'steak', 'cmorsel', 'csteak'];
const petLevel = p => 1 + Math.min(4, Math.floor((p.xp || 0) / 6));
function petMesh(p) {
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  mesh(BOX, mat('#d6a46a'), .45, .45, .9, 0, .65, 0, body);
  mesh(BOX, mat('#d6a46a'), .45, .42, .42, 0, 1, -.55, body);
  mesh(BOX, mat('#fff7ed'), .24, .18, .25, 0, .9, -.85, body);
  [-.16, .16].forEach(x => mesh(CON, mat('#92400e'), .18, .28, .1, x, 1.32, -.5, body));
  mesh(BOX, mat('#dc2626'), .48, .1, .46, 0, .86, -.35, body);
  const tail = mesh(BOX, mat('#92400e'), .12, .12, .5, 0, .85, .62, body);
  const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => mesh(LIMB, mat('#a16207'), .14, .45, .14, x * .16, .46, z * .3, body));
  g.userData = { legs, tail };
  g.position.set(p.x, 0, p.z);
  FX9.root.add(g);
  return g;
}
F9_BUILD.push(rng => {
  const o = f9r(), spot = f9spot(rng, 34, 56, 18);
  if (o.pet) {
    o.pet.x = R.px + 1.5; o.pet.z = R.pz + 1;
    if (o.pet.mode === 'guard') { o.pet.x = o.pet.gx; o.pet.z = o.pet.gz; }
    FX9.pet = petMesh(o.pet);
    return;
  }
  FX9.den = { x: spot.x, z: spot.z };
  const den = { x: spot.x, z: spot.z };
  FX9.pet = petMesh(den);
  FX9.pet.rotation.z = .3;
  FX9.den.tag = f9label('🐾 다친 새끼 늑대', '#fcd34d', 2.4, FX9.pet);
});
function petFeed() {
  const o = f9r();
  if (o.pet || !FX9.den) return false;
  const k = MEATS.find(x => R.bag.includes(x));
  if (!k) { toast('🥩 고기를 가져다주면 마음을 열 것 같아요'); return false; }
  bagTake(k);
  o.fed = (o.fed || 0) + 1;
  sfx(640, .12); updateHud(true);
  if (o.fed < 3) { toast('🐶 낑낑… 조금 나아졌어요 (' + o.fed + '/3)'); return true; }
  o.pet = { x: FX9.den.x, z: FX9.den.z, mode: 'follow', xp: 0, gx: 0, gz: 0 };
  FX9.pet.rotation.z = 0;
  FX9.den.tag.visible = false;
  FX9.den = null;
  f9m().tame++;
  banner('🐶 새로운 동료!', '#fcd34d');
  toast('새끼 늑대가 함께해요! 오른쪽 아래 🐕 버튼(V 키)으로 명령해요', 3600);
  return true;
}
function petCommand() {
  if (!R || !R.alive || !R.f9 || !R.f9.pet) return false;
  const p = R.f9.pet, i = PET_MODES.findIndex(x => x.id === p.mode), next = PET_MODES[(i + 1) % PET_MODES.length];
  p.mode = next.id;
  p.gx = p.x; p.gz = p.z;
  p.carry = p.carry || '';
  toast(next.em + ' 동료: ' + next.n + ' (Lv.' + petLevel(p) + ')');
  sfx(560, .08);
  return true;
}
const petBtn = f9button('cPet', () => petCommand());
function petMove(p, tx, tz, spd, dt, stop) {
  const d = dist2(p.x, p.z, tx, tz);
  if (d <= stop + .05) return false;
  const a = Math.atan2(tx - p.x, tz - p.z), step = Math.min(spd * dt, d - stop);
  p.x += Math.sin(a) * step; p.z += Math.cos(a) * step;
  FX9.pet.rotation.y = a + Math.PI;
  return true;
}
function petTick(p, dt) {
  const lv = petLevel(p);
  p.cd = (p.cd || 0) - dt;
  const base = p.mode === 'guard' ? { x: p.gx, z: p.gz } : P;
  let foe = null, best = p.mode === 'fetch' ? 4 : 10;
  for (const m of W.mobs) {
    if (m.dead || m.special || m.def.passive) continue;
    const d = dist2(m.x, m.z, base.x, base.z);
    if (d < best) { best = d; foe = m; }
  }
  let moving = false;
  if (foe) {
    moving = petMove(p, foe.x, foe.z, 11, dt, foe.def.r + .5);
    if (!moving && p.cd <= 0) {
      p.cd = 1.1;
      const had = foe.dead;
      damageMob(foe, 9 + lv * 5, true);
      sfx(260, .08, 'square', .03);
      if (!had && foe.dead) {
        p.xp = (p.xp || 0) + 1;
        if (petLevel(p) > lv) toast('🐶 동료가 Lv.' + petLevel(p) + '이 됐어요! 더 세게 물어요');
      }
    }
  } else if (p.mode === 'fetch' && R.bag.length < sackCap()) {
    const it = W.items.find(i => !i.k.startsWith('tool:') && i.k !== 'dia' && dist2(i.x, i.z, P.x, P.z) < 14 && dist2(i.x, i.z, P.x, P.z) > 3 && Math.hypot(i.x, i.z) > 6);
    if (it) {
      moving = petMove(p, it.x, it.z, 10 + lv, dt, .6);
      if (!moving && p.cd <= 0) { p.cd = 2.2 - lv * .25; toast('🦴 동료가 ' + itemName(it.k) + '을(를) 가져왔어요', 1200); pickup(it); }
    } else moving = petMove(p, P.x, P.z, 10, dt, 2.5);
  } else moving = petMove(p, base.x, base.z, 10 + lv * .5, dt, p.mode === 'guard' ? .4 : 2.5);
  if (p.mode !== 'guard' && dist2(p.x, p.z, P.x, P.z) > 45) { p.x = P.x + 1.5; p.z = P.z + 1.5; }
  const u = FX9.pet.userData, sw = moving ? Math.sin(P.t * 16) * .7 : 0;
  u.legs.forEach((l, i) => { l.rotation.x = i % 3 ? -sw : sw; });
  u.tail.rotation.y = Math.sin(P.t * (moving ? 5 : 12)) * .5;
  FX9.pet.position.set(p.x, 0, p.z);
}
let petSig = '';
F9_TICK.push(dt => {
  const p = f9r().pet, sig = p ? p.mode : '';
  if (sig !== petSig) {
    petSig = sig;
    petBtn.style.display = p ? 'block' : 'none';
    if (p) petBtn.textContent = PET_MODES.find(x => x.id === p.mode).em;
  }
  if (p) petTick(p, dt);
});
F9_CTX.push(L => {
  if (FX9.den && dist2(FX9.den.x, FX9.den.z, P.x, P.z) < 3) L.push({ id: 'pup' + (f9r().fed || 0), t: '🥩 고기 주기 (' + (f9r().fed || 0) + '/3)', fn: petFeed, c: 'b3' });
});
F9_MAP.push(dot => {
  if (FX9.den && Math.hypot(FX9.den.x, FX9.den.z) < fogR) dot(FX9.den.x, FX9.den.z, '#fcd34d', 2.5);
  if (R.f9.pet) dot(R.f9.pet.x, R.f9.pet.z, '#fdba74', 2);
});
XH.start.push(() => { petSig = '?'; petBtn.style.display = 'none'; });

/* =====================================================================
   ⛩️ 숲의 장소: 돌제단(축복) · 감시탑(지도) · 광맥(석탄) · 야영터(보급)
   - 같은 숲에서는 같은 자리에 있어요 · 한 번 쓴 곳은 며칠 뒤에 다시 쓸 수 있어요
   ===================================================================== */
const BUFFS = [
  { id: 'guard', em: '🛡️', n: '돌의 가호', t: '받는 피해 -20%' },
  { id: 'swift', em: '💨', n: '바람의 걸음', t: '이동 속도 +12%' },
  { id: 'might', em: '⚔️', n: '사냥의 힘', t: '공격 피해 +25%' },
  { id: 'warm', em: '☀️', n: '태양의 온기', t: '체력이 서서히 회복' }
];
const SITE_CD = { shrine: 2, tower: 99, mine: 3, camp: 4 };
function f9buff(id) { return !!(R && R.f9 && R.f9.buff && R.f9.buff.id === id && R.clock < R.f9.buff.end); }
function giveBuff(id, sec) {
  const b = BUFFS.find(x => x.id === id);
  f9r().buff = { id, end: R.clock + sec };
  banner(b.em + ' ' + b.n, '#ddd6fe');
  toast(b.t + ' (' + Math.round(sec / 60) + '분)', 2800);
}
const SITE_LOOK = {
  shrine(g) {
    [-1.2, 1.2].forEach(x => mesh(BOX, mat('#78716c'), .5, 3, .5, x, 1.5, 0, g));
    mesh(BOX, mat('#a8a29e'), 3.6, .35, .8, 0, 3.1, 0, g);
    return mesh(SPH, basic(0xc4b5fd), .7, .7, .7, 0, 1.6, 0, g);
  },
  tower(g) {
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => mesh(BOX, mat('#7c4a24'), .25, 7, .25, x * 1.1, 3.5, z * 1.1, g));
    mesh(BOX, mat('#a16207'), 3, .25, 3, 0, 6.4, 0, g);
    mesh(CON, mat('#7f1d1d'), 3.8, 1.5, 3.8, 0, 8.6, 0, g);
    return mesh(SPH, basic(0xfcd34d), .5, .5, .5, 0, 7.2, 0, g);
  },
  mine(g) {
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; mesh(itemGeo.rock, mat('#52525b'), 2.4, 2 + (i % 3), 2.4, Math.cos(a) * 1.7, .6, Math.sin(a) * 1.7, g); }
    return mesh(itemGeo.gem, mat('#111827'), 3, 3.6, 3, 0, 1, 0, g);
  },
  camp(g) {
    mesh(CON, mat('#c2410c'), 3.4, 2.4, 3.4, -.8, 1.2, 0, g);
    mesh(BOX, mat('#111827'), .9, 1, .1, -.8, .5, 1.25, g);
    return mesh(BOX, mat('#15803d', { emissive: 0x0f3d1f }), .9, .6, .6, 1.8, .3, .6, g);
  }
};
F9_BUILD.push(rng => {
  Object.keys(SITES).forEach(type => {
    const d = SITES[type];
    for (let i = 0; i < d.cnt; i++) {
      const p = f9spot(rng, d.near, d.far, 24);
      f9clear(p.x, p.z, 5);
      const g = f9group(p.x, p.z);
      const core = SITE_LOOK[type](g);
      f9label(d.em + ' ' + d.n, d.col, type === 'tower' ? 10.2 : 4.4, g);
      FX9.sites.push({ id: type + i, type, x: p.x, z: p.z, core });
    }
  });
});
function siteReady(s) {
  const last = f9r().sites[s.id];
  return !last || R.night - last >= SITE_CD[s.type];
}
const SITE_USE = {
  shrine() {
    const rawFood = R.bag.find(k => IT[k].food);
    if (!rawFood) { toast('⛩️ 제단에 바칠 음식이 필요해요'); return false; }
    bagTake(rawFood);
    giveBuff(pick(BUFFS).id, 150);
    return true;
  },
  tower() {
    R.map = 1;
    R.bat = LIGHTS[R.light].bat;
    const k = W.kids.find(x => !x.saved && !x.follow);
    banner('🗼 숲이 한눈에 보여요', '#fcd34d');
    toast('지도를 얻었어요' + (k ? ' · ' + KIDS[k.i].n + '의 굴은 약 ' + Math.round(dist2(k.hx, k.hz, P.x, P.z)) + 'm 거리' : ''), 3600);
    f9put('battery', 1);
    return true;
  },
  mine() {
    if (R.stam < 40) { toast('⛏️ 기력이 40 이상 있어야 캘 수 있어요'); return false; }
    R.stam -= 40;
    const n = ri(3, 5) + (R.axe >= 2 ? 1 : 0);
    f9put('coal', n);
    f9put('sheet', 2);
    if (Math.random() < .2) f9put('gem', 1);
    toast('⛏️ 석탄 ' + n + '개와 철판을 캤어요');
    if (Math.random() < .5) spawnMob('spider', P.x + 6, P.z + 4, { state: 'chase', aggro: 20 });
    return true;
  },
  camp() {
    const loot = [pick(['bandage', 'medkit']), pick(['battery', 'ammo1', 'ammo2']), pick(['sdcorn', 'sdpump', 'sdherb']), pick(['apple', 'cmorsel', 'cfish'])];
    loot.forEach(k => f9put(k, 1));
    if (!f9has('frod')) { f9r().gear.frod = 1; toast('🎣 탐험가가 두고 간 낚싯대를 얻었어요!', 3000); }
    else toast('⛺ 보급품: ' + loot.map(k => IT[k].em).join(' '));
    return true;
  }
};
function useSite(s) {
  if (!siteReady(s)) return toast('아직 다시 쓸 수 없어요');
  if (!SITE_USE[s.type]()) return;
  const o = f9r(), first = !o.sites[s.id];
  o.sites[s.id] = R.night;
  const m = f9m();
  m.sites[s.type] = (m.sites[s.type] | 0) + 1;
  if (first) { f9req('shrine', 1); lvAddXp(8); }
  sfx(660, .2); setTimeout(() => sfx(990, .25), 130);
  burst(s.x, 2, s.z, 0xfde68a, 14, 4);
  updateHud(true);
}
const SITE_VERB = { shrine: '⛩️ 음식 바치기', tower: '🗼 감시탑 오르기', mine: '⛏️ 광맥 캐기', camp: '⛺ 야영터 뒤지기' };
F9_CTX.push(L => {
  const s = FX9.sites.find(x => dist2(x.x, x.z, P.x, P.z) < 4.2);
  if (s) L.push({ id: 'site' + s.id + siteReady(s), t: siteReady(s) ? SITE_VERB[s.type] : SITES[s.type].em + ' 이미 다녀갔어요', fn: () => useSite(s), c: 'b2' });
});
F9_MAP.push(dot => FX9.sites.forEach(s => { if (Math.hypot(s.x, s.z) < fogR && siteReady(s)) dot(s.x, s.z, SITES[s.type].col, 2.5); }));
F9_TICK.push(dt => {
  if (f9buff('warm')) R.hp = Math.min(R.maxHp, R.hp + 1.2 * dt);
  FX9.sites.forEach(s => { if (dist2(s.x, s.z, P.x, P.z) < 60) { s.core.rotation.y += dt; s.core.visible = s.type !== 'shrine' || siteReady(s); } });
});
const _bfDmg = dmgMul;
dmgMul = function () { return _bfDmg() * (f9buff('might') ? 1.25 : 1); };

/* =====================================================================
   📦 보급 상자 투하: 3일째부터 4일마다 낮에 하늘에서 상자가 떨어져요
   ===================================================================== */
const crateMat = mat('#b45309', { emissive: 0x3a1d00 });
const beamMat = basic(0xfacc15, { transparent: true, opacity: .28, depthWrite: false });
function crateShow(c) {
  const g = f9group(c.x, c.z);
  const box = mesh(BOX, crateMat, 1.5, 1.5, 1.5, 0, c.fall ? 40 : .75, 0, g);
  mesh(CYL, beamMat, 1, 60, 1, 0, 30, 0, g);
  FX9.crate = { g, box, c };
}
function crateDrop() {
  const o = f9r(), reach = Math.min(FIRE_FOG[R.fire.lv] - 12, 150), a = rnd(0, 6.28), d = rnd(30, Math.max(34, reach));
  o.crate = { x: +(Math.cos(a) * d).toFixed(1), z: +(Math.sin(a) * d).toFixed(1), night: R.night, fall: 1 };
  if (FX9.crate) FX9.root.remove(FX9.crate.g);
  crateShow(o.crate);
  banner('📦 보급 상자 투하!', '#facc15');
  toast('노란 빛기둥을 따라가요 (약 ' + Math.round(d) + 'm) · 밤이 되기 전에!', 3600);
  sfx(990, .3); setTimeout(() => sfx(740, .3), 200);
}
function crateOpen() {
  const o = f9r();
  if (!o.crate || !FX9.crate) return false;
  const c = o.crate;
  const loot = ['fuel', 'medkit', pick(['ammo1', 'ammo2']), pick(['sdpump', 'sdherb']), pick(['microwave', 'radio', 'fan']), 'battery'];
  loot.forEach((k, i) => addItem(k, c.x + Math.cos(i) * 2, c.z + Math.sin(i) * 2, null, true));
  o.th.flare = Math.min(9, (o.th.flare | 0) + 1);
  FX9.root.remove(FX9.crate.g);
  FX9.crate = null;
  o.crate = null;
  o.crateDone = R.night;
  f9m().crates++;
  burst(c.x, 1, c.z, 0xfacc15, 22, 6);
  toast('📦 보급품이 쏟아졌어요! 조명탄 +1');
  return true;
}
F9_BUILD.push(() => { const o = f9r(); if (o.crate) crateShow(o.crate); });
F9_TICK.push(dt => {
  const o = f9r();
  if (R.phase === 'day' && R.night >= 3 && (R.night - 3) % 4 === 0 && R.pt > 20 && R.pt < 60 && !o.crate && o.crateDone !== R.night) crateDrop();
  if (!FX9.crate) return;
  const k = FX9.crate;
  if (k.c.fall) {
    k.box.position.y = Math.max(.75, k.box.position.y - dt * 7);
    k.box.rotation.y += dt;
    if (k.box.position.y <= .75) { k.c.fall = 0; noise(.3, .06); }
  }
  if (isNight() && R.night > k.c.night) { FX9.root.remove(k.g); FX9.crate = null; o.crate = null; }
});
F9_CTX.push(L => {
  const k = FX9.crate;
  if (k && !k.c.fall && dist2(k.c.x, k.c.z, P.x, P.z) < 3) L.unshift({ id: 'crate', t: '📦 보급 상자 열기', fn: crateOpen });
});
F9_MAP.push(dot => { if (FX9.crate) dot(FX9.crate.c.x, FX9.crate.c.z, '#facc15', 4); });

/* =====================================================================
   📋 야영 의뢰: 날마다 세 가지 부탁 · 끝내면 고철 점수와 물건을 받아요
   ===================================================================== */
function reqList() {
  const rng = mulberry((R.seed ^ (R.night * 104729)) >>> 0), pool = REQS.slice(), out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return out;
}
function reqState() {
  const o = f9r();
  if (o.req.day !== R.night) o.req = { day: R.night, p: {}, done: {} };
  return o.req;
}
function f9req(id, n) {
  if (!R || !R.alive) return;
  const st = reqState(), q = reqList().find(x => x.id === id);
  if (!q || st.done[id]) return;
  const was = st.p[id] | 0;
  st.p[id] = Math.min(q.n, was + n);
  if (was < q.n && st.p[id] >= q.n) toast('📋 의뢰 달성: ' + q.t(q.n) + ' (위쪽 🧭 야영에서 받아요)', 2800);
}
function reqClaim(id) {
  const st = reqState(), q = reqList().find(x => x.id === id);
  if (!q || st.done[id] || (st.p[id] | 0) < q.n) return false;
  st.done[id] = 1;
  R.bench.pts += q.scrap;
  f9put(q.item, 1);
  f9m().reqs++;
  lvAddXp(6);
  sfx(760, .15);
  toast('📋 보상: ⚙️ +' + q.scrap + ' · ' + IT[q.item].em + ' ' + IT[q.item].n);
  return true;
}
const reqReady = () => reqList().filter(q => !reqState().done[q.id] && (reqState().p[q.id] | 0) >= q.n).length;
XH.chop.push(n => f9req('chop', n));
XH.kill.push(() => f9req('hunt', 1));
XH.chest.push(() => f9req('chest', 1));
XH.eat.push(() => f9req('eat', 1));

/* =====================================================================
   🧳 떠돌이 상인: 3의 배수 날 낮에 캠프 옆에 와요 · 물물교환만 해요
   ===================================================================== */
const TRADER_AT = { x: -7.5, z: -4 };
const traderDay = () => R.phase === 'day' && R.night % 3 === 0;
function traderDeals(seed, night) {
  const rng = mulberry((seed ^ (night * 65537)) >>> 0), pool = DEALS.map((d, i) => i), out = [];
  while (out.length < 4) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return out;
}
function dealState() {
  const o = f9r();
  if (o.deals.day !== R.night) o.deals = { day: R.night, used: {} };
  return o.deals;
}
function trade(i) {
  const d = DEALS[i], st = dealState();
  if (!d || !traderDay() || !traderDeals(R.seed, R.night).includes(i)) return false;
  if ((st.used[i] | 0) >= 2) { toast('이 거래는 오늘 다 했어요'); return false; }
  if (!f9haveAll(d.give)) { toast('재료가 부족해요: ' + f9needText(d.give)); return false; }
  f9takeAll(d.give);
  Object.keys(d.get).forEach(k => f9put(k, d.get[k]));
  st.used[i] = (st.used[i] | 0) + 1;
  f9m().trades++;
  sfx(700, .1); setTimeout(() => sfx(900, .12), 90);
  return true;
}
F9_BUILD.push(() => {
  const g = f9group(TRADER_AT.x, TRADER_AT.z);
  mesh(CON, mat('#0f766e'), 1, 1.6, 1, 0, .9, 0, g);
  mesh(BOX, mat('#e7d3b5'), .45, .45, .45, 0, 1.9, 0, g);
  mesh(CON, mat('#854d0e'), 1.2, .5, 1.2, 0, 2.35, 0, g);
  mesh(BOX, mat('#92400e'), .9, 1.1, .7, 0, 1.3, .55, g);
  mesh(BOX, mat('#a16207'), 1.8, .6, .9, 1.7, .3, 0, g);
  f9label('🧳 떠돌이 상인', '#99f6e4', 3.2, g);
  g.visible = false;
  FX9.trader = g;
});
let traderSeen = 0;
F9_TICK.push(() => {
  const here = traderDay();
  FX9.trader.visible = here;
  if (here && traderSeen !== R.night && R.pt > 6) { traderSeen = R.night; toast('🧳 떠돌이 상인이 캠프에 왔어요! 밤이 되면 떠나요', 3200); }
});
F9_CTX.push(L => {
  if (traderDay() && dist2(P.x, P.z, TRADER_AT.x, TRADER_AT.z) < 3.2) L.unshift({ id: 'trader', t: '🧳 상인과 거래', fn: () => openCamp('trade'), c: 'b2' });
});
F9_MAP.push(dot => { if (traderDay()) dot(TRADER_AT.x, TRADER_AT.z, '#2dd4bf', 3); });
XH.start.push(() => { traderSeen = 0; });

/* =====================================================================
   🧭 야영 수첩 (판 안): 의뢰 · 날씨 · 장비 · 낚시/농사 · 상인
   ===================================================================== */
const CAMP_TABS = [['req', '📋 의뢰'], ['wx', '🌦️ 날씨'], ['gear', '🧰 장비·동료'], ['book', '🎣 낚시·농사'], ['trade', '🧳 상인']];
let campTab = 'req';
const row9 = (em, title, sub, btn9) => `<div class="row"><div class="em">${em}</div><div class="tx"><b>${title}</b><small>${sub}</small></div>${btn9 || ''}</div>`;
const CAMP_VIEW = {
  req() {
    const st = reqState();
    return `<p style="font-size:12px;text-align:center;opacity:.85">${R.night}일차 부탁 · 다음 날이면 새로 바뀌어요</p>` + reqList().map(q => {
      const n = st.p[q.id] | 0, done = st.done[q.id];
      return row9(done ? '✅' : q.em, q.t(q.n), `${n} / ${q.n} · 보상 ⚙️${q.scrap} + ${IT[q.item].em}${IT[q.item].n}`, !done && n >= q.n ? `<button class="eq" data-req="${q.id}">받기</button>` : '');
    }).join('');
  },
  wx() {
    const now = wxId(), next = R.phase === 'day' ? weatherAt(R.seed, R.night, 'night') : weatherAt(R.seed, R.night + 1, 'day');
    const later = weatherAt(R.seed, R.night + 1, R.phase === 'day' ? 'day' : 'night');
    const line = (when, id) => row9(WEATHER[id].em, when + ': ' + WEATHER[id].n, WEATHER[id].t);
    const boss = Math.ceil(R.night / 7) * 7;
    return line('지금', now) + line('다음', next) + line('그 뒤', later) + row9('🌳', '고목 거인', boss === R.night && f9r().bossDown === R.night ? '오늘 밤은 이미 쓰러뜨렸어요' : boss + '번째 밤에 깨어나요');
  },
  gear() {
    const o = f9r();
    let h = Object.keys(GEAR).map(k => row9(GEAR[k].em, GEAR[k].n, GEAR[k].t, `<button class="dis">${o.gear[k] ? '착용 중' : '없음'}</button>`)).join('');
    h += '<h3>🎯 투척 도구</h3>' + Object.keys(THROWS).map(k => row9(THROWS[k].em, THROWS[k].n + ' ×' + (o.th[k] | 0), '범위 ' + THROWS[k].rad + 'm', o.th[k] > 0 ? `<button class="${o.sel === k ? 'eq' : ''}" data-thsel="${k}">${o.sel === k ? '선택됨' : '고르기'}</button>` : '')).join('');
    h += '<h3>🐶 동료</h3>' + (o.pet ? row9('🐶', '새끼 늑대 Lv.' + petLevel(o.pet), '명령: ' + PET_MODES.find(x => x.id === o.pet.mode).n + ' · 사냥 ' + (o.pet.xp | 0) + '번', '<button class="eq" data-petcmd="1">명령 바꾸기</button>') : row9('🐾', '아직 동료가 없어요', '캠프 근처 어딘가에 다친 새끼 늑대가 있어요. 고기를 세 번 주세요.'));
    if (o.buff && R.clock < o.buff.end) { const b = BUFFS.find(x => x.id === o.buff.id); h += '<h3>✨ 축복</h3>' + row9(b.em, b.n, b.t + ' · ' + Math.ceil(o.buff.end - R.clock) + '초 남음'); }
    return h;
  },
  book() {
    const m = f9m();
    let h = `<p style="font-size:12px;text-align:center;opacity:.85">낚싯대 ${f9has('frod') ? '보유' : '없음 (제작대 Lv.1)'}</p><h3>🎣 물고기</h3>`;
    h += FISH.map(f => row9(m.fish[f.k] ? IT[f.k].em : '❔', m.fish[f.k] ? IT[f.k].n : '???', (f.night ? '밤에만' : f.aurora ? '오로라 밤에만' : '언제나') + ' · 낚은 횟수 ' + (m.fish[f.k] | 0))).join('');
    h += '<h3>🌾 작물</h3>' + Object.keys(CROPS).map(k => row9(CROPS[k].em, CROPS[k].n, '자라는 시간 약 ' + CROPS[k].time + '초 · 수확 ' + (m.crop[k] | 0) + '번')).join('');
    return h;
  },
  trade() {
    if (!traderDay()) return row9('🧳', '상인이 없어요', '3일차, 6일차처럼 3의 배수 날 낮에 와요.');
    const near = dist2(P.x, P.z, TRADER_AT.x, TRADER_AT.z) < 4.5, st = dealState();
    return (near ? '' : '<p style="text-align:center;color:#fca5a5;font-size:12px">상인 가까이 가야 거래할 수 있어요</p>') + traderDeals(R.seed, R.night).map(i => {
      const d = DEALS[i], left = 2 - (st.used[i] | 0), ok = near && left > 0 && f9haveAll(d.give);
      return row9(IT[Object.keys(d.get)[0]].em, Object.keys(d.get).map(k => IT[k].n + ' ×' + d.get[k]).join(' + '), '내는 것: ' + f9needText(d.give) + ' · 남은 횟수 ' + left, `<button class="${ok ? '' : 'dis'}" ${ok ? `data-deal="${i}"` : ''}>교환</button>`);
    }).join('');
  }
};
function openCamp(tab) {
  if (!R || !R.alive) return;
  closeAll();
  campTab = tab || campTab;
  showInfo(`<h2>🧭 야영 수첩</h2><div class="tabs">${CAMP_TABS.map(([k, n]) => `<button data-ct="${k}" class="${k === campTab ? 'on' : ''}">${n}</button>`).join('')}</div>${CAMP_VIEW[campTab]()}<button class="btn" id="campClose">닫기</button>`);
  const q = s => $('infoCard').querySelectorAll(s);
  q('[data-ct]').forEach(b => { b.onclick = () => openCamp(b.dataset.ct); });
  q('[data-req]').forEach(b => { b.onclick = () => { reqClaim(b.dataset.req); openCamp(); }; });
  q('[data-deal]').forEach(b => { b.onclick = () => { trade(+b.dataset.deal); openCamp(); }; });
  q('[data-thsel]').forEach(b => { b.onclick = () => { f9r().sel = b.dataset.thsel; throwButtons(); openCamp(); }; });
  q('[data-petcmd]').forEach(b => { b.onclick = () => { petCommand(); openCamp(); }; });
  $('campClose').onclick = () => closeAll();
}
const campBtn = document.createElement('button');
campBtn.id = 'bCamp';
campBtn.textContent = '🧭 야영';
$('bar').appendChild(campBtn);
campBtn.onclick = () => openCamp();
let campBadgeT = 0;
F9_TICK.push(dt => {
  campBadgeT -= dt;
  if (campBadgeT > 0) return;
  campBadgeT = 1;
  const n = reqReady();
  campBtn.textContent = n ? '🧭 야영 🔴' + n : '🧭 야영';
});
// 판이 끝나거나 로비로 나가면 판 안 전용 화면을 숨겨요
const _f9Lobby = showLobby;
showLobby = function () {
  _f9Lobby();
  fishEnd();
  drops9.visible = false;
  bossBar.style.display = 'none';
  throwBtn.style.display = swapBtn.style.display = petBtn.style.display = 'none';
  thSig = petSig = wxShown = '';
};

/* =====================================================================
   🏅 개척 업적 · 로비 기록: 낚시 · 농사 · 우두머리 · 동료 · 장소
   ===================================================================== */
ACH_LIST.push(
  { id: 'f9fish1', em: '🎣', n: '첫 월척', d: '물고기 10번 낚기', v: () => f9sum(f9m().fish), g: 10, dia: 8 },
  { id: 'f9fish2', em: '🐡', n: '낚시 도감 완성', d: '모든 종류 낚기', v: () => FISH.filter(f => f9m().fish[f.k]).length, g: FISH.length, dia: 25 },
  { id: 'f9farm1', em: '🌾', n: '새내기 농부', d: '작물 10번 수확', v: () => f9sum(f9m().crop), g: 10, dia: 10 },
  { id: 'f9farm2', em: '🎃', n: '골고루 농사', d: '네 가지 작물 모두 수확', v: () => Object.keys(CROPS).filter(k => f9m().crop[k]).length, g: 4, dia: 14 },
  { id: 'f9boss1', em: '🌳', n: '거인 사냥', d: '고목 거인 쓰러뜨리기', v: () => f9m().boss, g: 1, dia: 20, totem: 1 },
  { id: 'f9boss5', em: '🌲', n: '숲의 평정자', d: '고목 거인 5번 쓰러뜨리기', v: () => f9m().boss, g: 5, dia: 40 },
  { id: 'f9pet', em: '🐶', n: '좋은 친구', d: '동료 3번 길들이기', v: () => f9m().tame, g: 3, dia: 12 },
  { id: 'f9site', em: '⛩️', n: '숲길 탐험가', d: '네 종류의 장소 모두 이용', v: () => Object.keys(SITES).filter(k => f9m().sites[k]).length, g: 4, dia: 15 },
  { id: 'f9trade', em: '🧳', n: '흥정의 달인', d: '상인과 15번 거래', v: () => f9m().trades, g: 15, dia: 12 },
  { id: 'f9req', em: '📋', n: '믿음직한 야영객', d: '야영 의뢰 20개 완료', v: () => f9m().reqs, g: 20, dia: 18 },
  { id: 'f9throw', em: '🍾', n: '투척 전문가', d: '투척 도구 30번 사용', v: () => f9m().throws, g: 30, dia: 12 },
  { id: 'f9crate', em: '📦', n: '보급 추적자', d: '보급 상자 5개 확보', v: () => f9m().crates, g: 5, dia: 14 }
);
MORE.find(x => x.id === 'ach').d = ACH_LIST.length + '가지 목표 · 보상';
MORE.push({
  id: 'f9', em: '🗺️', n: '개척 기록', d: '낚시 · 농사 · 우두머리',
  html() {
    const m = f9m();
    let h = `<div class="stats"><span>🌳 거인 ${m.boss}</span><span>🐶 동료 ${m.tame}</span><span>📋 의뢰 ${m.reqs}</span><span>🧳 거래 ${m.trades}</span><span>📦 보급 ${m.crates}</span></div><h3>🎣 낚시 도감</h3>`;
    h += '<div class="grid">' + FISH.map(f => `<div class="cls" style="opacity:${m.fish[f.k] ? 1 : .4}"><div class="e">${m.fish[f.k] ? IT[f.k].em : '❔'}</div><b>${m.fish[f.k] ? IT[f.k].n : '???'}</b>${m.fish[f.k] | 0}번</div>`).join('') + '</div>';
    h += '<h3>🌾 농사</h3><div class="grid">' + Object.keys(CROPS).map(k => `<div class="cls" style="opacity:${m.crop[k] ? 1 : .4}"><div class="e">${CROPS[k].em}</div><b>${CROPS[k].n}</b>${m.crop[k] | 0}번 수확</div>`).join('') + '</div>';
    h += '<h3>🌦️ 날씨 안내</h3>' + Object.keys(WEATHER).map(k => row9(WEATHER[k].em, WEATHER[k].n, WEATHER[k].t)).join('');
    h += '<h3>🗺️ 숲의 장소</h3>' + Object.keys(SITES).map(k => row9(SITES[k].em, SITES[k].n, '이용 ' + (m.sites[k] | 0) + '번 · 한 숲에 ' + SITES[k].cnt + '곳')).join('');
    return h;
  }
});
QUIZ.push(
  ['고목 거인은 몇 번째 밤마다 깨어날까요?', ['3번째', '5번째', '7번째', '10번째'], 2, '7의 배수 밤에 깨어나요. 불에 약해요.'],
  ['낚시를 하려면 무엇이 필요한가요?', ['낚싯대', '창', '건전지', '지도'], 0, '제작대에서 낚싯대를 만들거나 탐험가 야영터에서 얻어요.'],
  ['비가 오면 텃밭은?', ['빨리 자라요', '사라져요', '멈춰요', '불타요'], 0, '빗물이 저절로 물을 줘요.'],
  ['한파에 필요한 장비는?', ['털옷', '장화', '미끼', '그물'], 0, '털옷이 있으면 얼지 않아요.']
);
TIPS.push(
  '캠프 가까운 연못에서 낚시하면 밤이 오기 전에 배를 채울 수 있어요.',
  '다친 새끼 늑대를 찾으면 고기를 세 번 주세요. 든든한 동료가 돼요.',
  '고목 거인이 오는 밤에는 화염병을 미리 챙겨 두세요.',
  '등불 기둥은 모닥불 밖의 텃밭을 지키는 데 좋아요.'
);

/* =====================================================================
   ⛏️ 지하 폐광 공통: 판 안 상태(R.ug) · 계정 기록(S.x.ug) · 광석 · 강화 계산
   - 지상 월드에서 아주 먼 자리(UG_X)에 층을 만들어서 지상은 그대로 남아요
   - 층 모양은 판에 저장하지 않고, 들어갈 때마다 새로 파여요
   ===================================================================== */
const { ORES, UG_THEMES, UG_TRAITS, FORGE, UG_GOODS, RELICS, UG_STORY, UG_EVENTS, UG_ORDERS, UG_PERKS } = D;
const UG_X = 2000, UG_N = 11, UG_C = 6, UG_HALF = UG_N * UG_C / 2, UG_WALL_H = 2.4;
const UG_RELIC_MAX = 3, UG_ORE_BASE = 40, UG_OIL_BASE = 120, UG_CHECK = [1, 6, 11];
let UG = null;                                   // 지금 내려가 있는 층 (지상이면 null)
function ugm() { return xs('ug', { best: 0, ore: {}, relics: {}, golem: 0, visits: 0, orders: 0, bombs: 0, perk: {}, claim: {}, story: 0 }); }
function ugPerk(id) { return Math.min(UG_PERKS[id].cost.length, ugm().perk[id] | 0); }
function ugr() {
  if (!R.ug || typeof R.ug !== 'object') R.ug = {};
  const o = R.ug;
  ['ore', 'forge', 'goods', 'rec', 'order'].forEach(k => { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; });
  if (!Array.isArray(o.relics)) o.relics = [];
  o.relics = o.relics.filter(id => RELICS[id]).slice(0, UG_RELIC_MAX);
  if (!o.start) {
    o.start = 1;
    o.goods.oil = (o.goods.oil | 0) + ugPerk('oil');
    o.goods.bomb = (o.goods.bomb | 0) + ugPerk('bomb');
    if (ugPerk('ore')) o.ore.copper = (o.ore.copper | 0) + ugPerk('ore') * 5;
  }
  if (typeof o.oil !== 'number') o.oil = UG_OIL_BASE;
  if (typeof o.step !== 'number') o.step = 0;
  return o;
}
const ugHas = id => !!(R && R.ug && Array.isArray(R.ug.relics) && R.ug.relics.includes(id));
const ugLv = id => (R && R.ug && R.ug.forge && R.ug.forge[id]) | 0;
const ugOilMax = () => UG_OIL_BASE + ugLv('lamp') * 30;
const ugOreCap = () => UG_ORE_BASE + ugLv('satchel') * 20;
const ugOreSum = () => Object.keys(ORES).reduce((a, k) => a + (ugr().ore[k] | 0), 0);
const ugPower = () => (1 + ugLv('pick') * .35) * (ugHas('gloves') ? 1.5 : 1);
const ugCostText = c => Object.keys(c).map(k => ORES[k].em + ORES[k].n + ' ' + c[k]).join(' + ');
const ugCanPay = c => Object.keys(c).every(k => (ugr().ore[k] | 0) >= c[k]);
function ugPay(c) {
  if (!ugCanPay(c)) return false;
  Object.keys(c).forEach(k => { ugr().ore[k] -= c[k]; });
  return true;
}
// 광석은 주머니 칸을 쓰지 않고 광석 자루에 담아요
function ugGainOre(k, n) {
  const o = ugr(), got = Math.max(0, Math.min(n, ugOreCap() - ugOreSum()));
  if (!got) { toast('👜 광석 자루가 가득 찼어요 (' + ugOreCap() + ') · 대장간에서 쓰거나 늘려요'); return 0; }
  o.ore[k] = (o.ore[k] | 0) + got;
  const m = ugm();
  m.ore[k] = (m.ore[k] | 0) + got;
  return got;
}
function ugRec(k, n) {
  if (!R) return;
  const r = ugr().rec;
  r[k] = k === 'depth' ? Math.max(r[k] | 0, n) : (r[k] | 0) + n;
}
const ugTheme = d => UG_THEMES.reduce((a, t) => (d >= t.from ? t : a), UG_THEMES[0]);
const ugIsBoss = d => d % 5 === 0;

/* =====================================================================
   🗺️ 층 만들기: 칸 격자를 파 내려가며 길을 만들고, 먼 칸에 사다리를 놓아요
   ===================================================================== */
const ugIdx = (i, j) => j * UG_N + i;
const ugCellX = i => UG_X - UG_HALF + (i + .5) * UG_C;
const ugCellZ = j => -UG_HALF + (j + .5) * UG_C;
const ugColOf = x => Math.floor((x - UG_X + UG_HALF) / UG_C);
const ugRowOf = z => Math.floor((z + UG_HALF) / UG_C);
const ugSolid = (i, j) => !UG || i < 0 || j < 0 || i >= UG_N || j >= UG_N || !UG.open[ugIdx(i, j)];
function ugCarve(rng, depth) {
  const open = new Uint8Array(UG_N * UG_N), start = { i: UG_N >> 1, j: UG_N - 2 };
  const want = Math.min(78, 40 + depth * 3);
  let i = start.i, j = start.j, count = 0, guard = 0;
  const dig = (a, b) => { if (!open[ugIdx(a, b)]) { open[ugIdx(a, b)] = 1; count++; } };
  dig(i, j);
  while (count < want && guard++ < 4000) {
    if (rng() < .08) {
      // 이미 판 칸에서 새 갈래를 시작해요
      const dug = [];
      open.forEach((v, k) => { if (v) dug.push(k); });
      const k = dug[Math.floor(rng() * dug.length)];
      i = k % UG_N; j = Math.floor(k / UG_N);
    }
    const d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rng() * 4)];
    const a = i + d[0], b = j + d[1];
    if (a < 1 || b < 1 || a > UG_N - 2 || b > UG_N - 2) continue;
    i = a; j = b;
    dig(i, j);
    if (rng() < .1 && a + 1 < UG_N - 1 && b + 1 < UG_N - 1) { dig(a + 1, b); dig(a, b + 1); dig(a + 1, b + 1); }
  }
  return { open, start };
}
// 시작 칸에서의 걸음 수 (사다리는 가장 먼 칸에)
function ugDistances(open, start) {
  const dist = new Int16Array(UG_N * UG_N).fill(-1), queue = [ugIdx(start.i, start.j)];
  dist[queue[0]] = 0;
  for (let h = 0; h < queue.length; h++) {
    const k = queue[h], i = k % UG_N, j = Math.floor(k / UG_N);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => {
      const a = i + dx, b = j + dz;
      if (a < 0 || b < 0 || a >= UG_N || b >= UG_N) return;
      const n = ugIdx(a, b);
      if (open[n] && dist[n] < 0) { dist[n] = dist[k] + 1; queue.push(n); }
    });
  }
  return { dist, order: queue };
}
function ugDeadEnds(open, order) {
  return order.filter(k => {
    const i = k % UG_N, j = Math.floor(k / UG_N);
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dz]) => open[ugIdx(i + dx, j + dz)]).length === 1;
  });
}
function ugPickTrait(rng, depth) {
  if (depth === 1 || ugIsBoss(depth)) return 'plain';
  const keys9 = Object.keys(UG_TRAITS);
  let x = rng() * keys9.reduce((a, k) => a + UG_TRAITS[k].w, 0);
  for (const k of keys9) { x -= UG_TRAITS[k].w; if (x <= 0) return k; }
  return 'plain';
}
function ugPickOre(rng, depth) {
  const list = Object.keys(ORES).filter(k => ORES[k].min <= depth);
  const weight = k => ORES[k].w * (1 + Math.max(0, depth - ORES[k].min) * (ORES[k].worth > 2 ? .12 : 0));
  let x = rng() * list.reduce((a, k) => a + weight(k), 0);
  for (const k of list) { x -= weight(k); if (x <= 0) return k; }
  return 'copper';
}
// 층의 설계도: 어디에 무엇이 놓일지 (같은 씨앗이면 같은 모양)
function ugPlan(seed, depth, visit) {
  const rng = mulberry((seed ^ (depth * 92821) ^ (visit * 68917)) >>> 0);
  rng(); rng();
  const { open, start } = ugCarve(rng, depth);
  const { dist, order } = ugDistances(open, start);
  const trait = ugPickTrait(rng, depth), tr = UG_TRAITS[trait];
  const far = order[order.length - 1], used = new Set([ugIdx(start.i, start.j), far]);
  const free = order.filter(k => dist[k] >= 2 && k !== far);
  const take = list => {
    const l = list.filter(k => !used.has(k));
    if (!l.length) return -1;
    const k = l[Math.floor(rng() * l.length)];
    used.add(k);
    return k;
  };
  const plan = { open, start, dist, ladder: far, trait, depth, ores: [], chests: [], events: [], traps: [], lava: [], barrels: [], kegs: [], mobs: [] };
  const ends = ugDeadEnds(open, order);
  const chests = 1 + (tr.relic ? 1 : 0);
  for (let n = 0; n < chests; n++) { let k = take(ends); if (k < 0) k = take(free); if (k >= 0) plan.chests.push(k); }
  if (rng() < .75) { const k = take(free); if (k >= 0) { const ids = Object.keys(UG_EVENTS); plan.events.push({ k, id: ids[Math.floor(rng() * ids.length)] }); } }
  for (let n = 0; n < 2; n++) { const k = take(free); if (k >= 0) plan.barrels.push(k); }
  for (let n = 0; n < 1 + (rng() < .4 ? 1 : 0); n++) { const k = take(free); if (k >= 0) plan.kegs.push(k); }
  const traps = depth < 2 ? 0 : Math.min(7, 1 + Math.floor(depth / 2));
  for (let n = 0; n < traps; n++) { const k = take(free); if (k >= 0) plan.traps.push({ k, off: rng() * 3 }); }
  if (ugTheme(depth).lava) for (let n = 0; n < Math.min(8, depth - 6); n++) { const k = take(free); if (k >= 0) plan.lava.push(k); }
  const oreN = Math.round((10 + Math.min(10, depth)) * tr.ore);
  const walkable = order.filter(k => dist[k] >= 1 && k !== far);
  for (let n = 0; n < oreN; n++) {
    const k = walkable[Math.floor(rng() * walkable.length)], a = rng() * 6.28, r = 1.2 + rng() * 1.2;
    plan.ores.push({ type: ugPickOre(rng, depth), x: ugCellX(k % UG_N) + Math.cos(a) * r, z: ugCellZ(Math.floor(k / UG_N)) + Math.sin(a) * r });
  }
  const kinds = ugTheme(depth).mobs;
  const mobN = Math.round(Math.min(16, 4 + depth * .9) * tr.mob);
  const spots = order.filter(k => dist[k] >= 3);
  for (let n = 0; n < mobN && spots.length; n++) {
    const k = spots[Math.floor(rng() * spots.length)];
    const kind = trait === 'swarm' && rng() < .7 ? 'cavebat' : kinds[Math.floor(rng() * kinds.length)];
    plan.mobs.push({ kind, x: ugCellX(k % UG_N) + (rng() - .5) * 3, z: ugCellZ(Math.floor(k / UG_N)) + (rng() - .5) * 3 });
  }
  return plan;
}
/* =====================================================================
   🏗️ 층 그리기: 벽·바닥·광맥·상자·함정을 한 묶음(UG.root)에 만들고 한 번에 치워요
   ===================================================================== */
const ugLight = new THREE.PointLight(0xffd7a0, 0, 30, 1.6);
scene.add(ugLight);
const ugLavaMat = basic(0xff5a1f), ugLavaCoreMat = basic(0xfacc15), ugFuseMat = basic(0xfde047), ugBloodMat = basic(0xdc2626), ugSpringMat = basic(0x7dd3fc);
const ugGhostMat = basic(0x67e8f9, { transparent: true, opacity: .5 });
const ugWarnMat = basic(0xef4444, { transparent: true, opacity: .6, depthWrite: false });
const ugPlateMat = mat('#57534e'), ugSpikeMat = mat('#d6d3d1'), ugRockMat = mat('#78716c');
const ugLadderOn = basic(0x86efac, { transparent: true, opacity: .45, depthWrite: false });
const ugLadderOff = basic(0xf87171, { transparent: true, opacity: .45, depthWrite: false });
const ugOreMats = {};
Object.keys(ORES).forEach(k => { ugOreMats[k] = mat(ORES[k].col, { emissive: new THREE.Color(ORES[k].col).multiplyScalar(.28) }); });
function ugAt(k) { return { x: ugCellX(k % UG_N), z: ugCellZ(Math.floor(k / UG_N)) }; }
function ugProp(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  UG.root.add(g);
  return g;
}
function ugLabel(text, col, y, g) {
  const l = label(text, col, 2.6);
  l.position.y = y;
  g.add(l);
  UG.labels.push(l);
  return l;
}
function ugBuildWalls(theme) {
  const cells = [];
  for (let j = 0; j < UG_N; j++) for (let i = 0; i < UG_N; i++) {
    if (!ugSolid(i, j)) continue;
    // 길에 닿은 벽만 그려요
    let near = false;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!ugSolid(i + a, j + b)) near = true;
    if (near) cells.push([i, j]);
  }
  const walls = new THREE.InstancedMesh(BOX, mat(theme.wall), cells.length);
  const dummy = new THREE.Object3D();
  cells.forEach(([i, j], n) => {
    const h = UG_WALL_H + ((i * 7 + j * 13) % 5) * .18;
    dummy.position.set(ugCellX(i), h / 2, ugCellZ(j));
    dummy.scale.set(UG_C, h, UG_C);
    dummy.updateMatrix();
    walls.setMatrixAt(n, dummy.matrix);
  });
  walls.frustumCulled = false;
  UG.root.add(walls);
  UG.walls = walls;
  mesh(BOX, mat(theme.floor), UG_N * UG_C, .2, UG_N * UG_C, UG_X, -.09, 0, UG.root);
}
function ugBuildOre(o) {
  const g = ugProp(o.x, o.z);
  mesh(itemGeo.rock, ugRockMat, 1.5, 1.1, 1.5, 0, .3, 0, g);
  for (let n = 0; n < 3; n++) mesh(itemGeo.gem, ugOreMats[o.type], .75, 1.1, .75, Math.cos(n * 2.1) * .38, .7 + (n % 2) * .2, Math.sin(n * 2.1) * .38, g);
  const hp = ORES[o.type].hp;
  UG.ores.push({ type: o.type, x: o.x, z: o.z, g, hp, max: hp });
}
function ugBuildChest(k) {
  const p = ugAt(k), g = ugProp(p.x, p.z);
  mesh(BOX, mat('#6d28d9'), 1.4, .8, 1, 0, .4, 0, g);
  const lid = mesh(BOX, mat('#a78bfa'), 1.5, .3, 1.1, 0, .95, 0, g);
  mesh(BOX, mat('#fde047', { emissive: 0x6b5200 }), .25, .3, .1, 0, .75, .56, g);
  ugLabel('🏺 유물 상자', '#ddd6fe', 2.1, g);
  UG.chests.push({ x: p.x, z: p.z, lid, open: false });
}
function ugBuildBarrel(k) {
  const p = ugAt(k), g = ugProp(p.x + 1.4, p.z - 1.4);
  mesh(CYL, mat('#92400e'), 1, 1.2, 1, 0, .6, 0, g);
  mesh(CYL, mat('#f59e0b'), 1.06, .16, 1.06, 0, .85, 0, g);
  ugLabel('🛢️ 기름통', '#fdba74', 1.9, g);
  UG.barrels.push({ x: g.position.x, z: g.position.z, g });
}
function ugBuildKeg(k) {
  const p = ugAt(k), g = ugProp(p.x - 1.4, p.z + 1.2);
  mesh(CYL, mat('#b91c1c'), .9, 1.1, .9, 0, .55, 0, g);
  mesh(CYL, mat('#1f2937'), .96, .14, .96, 0, .75, 0, g);
  mesh(SPH, ugFuseMat, .16, .16, .16, 0, 1.25, 0, g);
  UG.kegs.push({ x: g.position.x, z: g.position.z, g, live: true });
}
function ugBuildTrap(t) {
  const p = ugAt(t.k), g = ugProp(p.x, p.z);
  mesh(BOX, ugPlateMat, 3.2, .08, 3.2, 0, .05, 0, g);
  const spikes = new THREE.Group();
  g.add(spikes);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) mesh(CON, ugSpikeMat, .3, 1, .3, a, .5, b, spikes);
  spikes.position.y = -1;
  UG.traps.push({ x: p.x, z: p.z, t: t.off, spikes, up: false });
}
function ugBuildLava(k) {
  const p = ugAt(k), g = ugProp(p.x, p.z);
  mesh(discGeo, ugLavaMat, 2.1, 1, 2.1, 0, .06, 0, g);
  mesh(discGeo, ugLavaCoreMat, 1, 1, 1, .4, .08, -.3, g);
  UG.lava.push({ x: p.x, z: p.z, r: 2.1 });
}
const UG_EVENT_LOOK = {
  miner(g) { mesh(CON, mat('#b45309'), .8, 1.2, .8, 0, .6, 0, g); mesh(BOX, mat('#e7d3b5'), .42, .42, .42, 0, 1.4, 0, g); mesh(CYL, mat('#facc15'), .56, .2, .56, 0, 1.7, 0, g); },
  altar(g) { mesh(BOX, mat('#1f1b2e'), 1.8, .9, 1.2, 0, .45, 0, g); mesh(SPH, ugBloodMat, .5, .5, .5, 0, 1.4, 0, g); },
  cart(g) { mesh(BOX, mat('#57534e'), 1.7, .8, 1.1, 0, .75, 0, g); [-.6, .6].forEach(x => mesh(itemGeo.tire, mat('#111827'), 1, 1, 1, x, .3, .6, g).rotation.x = Math.PI / 2); },
  spring(g) { mesh(CYL, mat('#64748b'), 2.4, .35, 2.4, 0, .18, 0, g); mesh(discGeo, ugSpringMat, 1, 1, 1, 0, .38, 0, g); },
  dice(g) { mesh(SPH, ugGhostMat, .9, 1.5, .9, 0, 1.1, 0, g); mesh(BOX, mat('#f8fafc'), .45, .45, .45, .8, .3, .3, g).rotation.y = .6; }
};
function ugBuildEvent(e) {
  const p = ugAt(e.k), g = ugProp(p.x, p.z), d = UG_EVENTS[e.id];
  UG_EVENT_LOOK[e.id](g);
  ugLabel(d.em + ' ' + d.n, '#fef3c7', 2.6, g);
  UG.events.push({ id: e.id, x: p.x, z: p.z, g, done: false });
}
function ugBuildExits(plan) {
  const s = { x: ugCellX(plan.start.i), z: ugCellZ(plan.start.j) }, up = ugProp(s.x, s.z - 2.1);
  [-.45, .45].forEach(x => mesh(BOX, mat('#a16207'), .14, 3.4, .14, x, 1.7, 0, up));
  for (let n = 0; n < 6; n++) mesh(BOX, mat('#854d0e'), .9, .1, .1, 0, .4 + n * .5, 0, up);
  ugLabel('⬆️ 지상으로', '#fde68a', 3.9, up);
  UG.up = { x: up.position.x, z: up.position.z };
  const l = ugAt(plan.ladder), down = ugProp(l.x, l.z);
  mesh(discGeo, mat('#000000'), 1.5, 1, 1.5, 0, .07, 0, down);
  const ring = mesh(ringGeo, ugLadderOn, 1.9, 1, 1.9, 0, .1, 0, down);
  ugLabel('⬇️ 아래층', '#bbf7d0', 2.4, down);
  UG.down = { x: l.x, z: l.z, ring, locked: ugIsBoss(plan.depth) };
  ring.material = UG.down.locked ? ugLadderOff : ugLadderOn;
}
// 지하 몬스터는 밤 수가 아니라 깊이에 따라 강해져요
function ugSpawn(kind, x, z, opt) {
  const m = spawnMob(kind, x, z, Object.assign({ ug: 1, home: { x, z } }, opt || {}));
  const k = 1 + Math.max(0, UG.depth - 1) * .11;
  if (m.elite && m.def.chief) { m.elite = 0; m.hp /= 2; m.dmg /= 1.3; m.m.scale.set(1, 1, 1); }
  m.hp *= k; m.max = m.hp; m.dmg *= 1 + Math.max(0, UG.depth - 1) * .045;
  return m;
}
function ugClearFloor() {
  if (!UG || !UG.root) return;
  scene.remove(UG.root);
  UG.labels.forEach(l => { l.material.map.dispose(); l.material.dispose(); });
  if (UG.walls) UG.walls.dispose();
  UG.rocks.forEach(r => scene.remove(r.ring));
  if (!W) return;
  for (let i = W.mobs.length - 1; i >= 0; i--) if (W.mobs[i].ug) { scene.remove(W.mobs[i].m); W.mobs.splice(i, 1); }
  for (let i = W.items.length - 1; i >= 0; i--) if (W.items[i].x > UG_X / 2) removeItem(W.items[i]);
  W.shots.forEach(s => scene.remove(s.m));
  W.shots.length = 0;
}
function ugBuildFloor(depth) {
  const o = ugr();
  ugClearFloor();
  const visit = o.rec.floors | 0, plan = ugPlan(R.seed, depth, visit);
  const entry = UG && UG.entry;
  UG = { depth, plan, open: plan.open, trait: plan.trait, theme: ugTheme(depth), entry, root: new THREE.Group(), labels: [], ores: [], chests: [], barrels: [], kegs: [], traps: [], lava: [], events: [], rocks: [], seen: new Uint8Array(UG_N * UG_N), rockT: 6, warn: 0, spawnT: 12 };
  scene.add(UG.root);
  ugBuildWalls(UG.theme);
  plan.ores.forEach(ugBuildOre);
  plan.chests.forEach(ugBuildChest);
  plan.barrels.forEach(ugBuildBarrel);
  plan.kegs.forEach(ugBuildKeg);
  plan.traps.forEach(ugBuildTrap);
  plan.lava.forEach(ugBuildLava);
  plan.events.forEach(ugBuildEvent);
  ugBuildExits(plan);
  P.x = ugCellX(plan.start.i); P.z = ugCellZ(plan.start.j); P.y = 0; P.vy = 0;
  cam.yaw = 0;
  plan.mobs.forEach(s => ugSpawn(s.kind, s.x, s.z));
  if (ugIsBoss(depth)) {
    const g = ugSpawn('golem', UG.down.x, UG.down.z + .5, { slam: 5, shard: 3 });
    const grow = 1 + (depth / 5 - 1) * .45;
    g.hp *= grow; g.max = g.hp;
  }
  o.rec.floors = visit + 1;
  ugRec('depth', depth);
  const m = ugm();
  if (depth > m.best) m.best = depth;
  if (ugHas('powder')) o.goods.bomb = Math.min(UG_GOODS.bomb.max, (o.goods.bomb | 0) + 1);
}
/* =====================================================================
   🚪 드나들기: 지상의 갱도 입구 · 내려가기 · 올라오기
   ===================================================================== */
let ugEntrance = null;
F9_BUILD.push(rng => {
  const p = f9spot(rng, 27, 44, 20);
  f9clear(p.x, p.z, 6);
  const g = f9group(p.x, p.z);
  [-1.6, 1.6].forEach(x => mesh(BOX, mat('#7c4a24'), .5, 3.2, .6, x, 1.6, 0, g));
  mesh(BOX, mat('#a16207'), 4.2, .5, .8, 0, 3.4, 0, g);
  mesh(BOX, basic(0x050302), 2.7, 3, .2, 0, 1.5, -.25, g);
  for (let i = 0; i < 7; i++) mesh(itemGeo.rock, ugRockMat, 2.6, 2 + (i % 3) * .7, 2.4, -3 + i, .7, -1.5 - (i % 2) * .4, g);
  mesh(CYL, mat('#57534e'), .2, 1.6, .2, 2.7, .8, .6, g);
  mesh(SPH, basic(0xfde68a), .45, .5, .45, 2.7, 1.8, .6, g);
  mesh(CON, mat('#475569'), .9, 1.4, .9, -3, .8, 1.1, g);
  mesh(BOX, mat('#e7d3b5'), .42, .42, .42, -3, 1.75, 1.1, g);
  mesh(CYL, mat('#facc15'), .6, .22, .6, -3, 2.05, 1.1, g);
  f9label('⛏️ 지하 폐광', '#fdba74', 4.5, g);
  ugEntrance = { x: p.x, z: p.z + 1.6 };
  ugr();
});
const ugStartDepths = () => UG_CHECK.filter(d => d === 1 || (ugr().rec.depth | 0) >= d);
function ugEnter(depth) {
  if (!R || !R.alive || UG || !ugEntrance) return false;
  if (W.kids.some(k => k.follow)) { toast('🧒 아이를 먼저 모닥불까지 데려다주세요'); return false; }
  if (!ugStartDepths().includes(depth)) return false;
  const o = ugr();
  closeAll();
  fishEnd();
  UG = { entry: { x: ugEntrance.x, z: ugEntrance.z + 1, yaw: cam.yaw, pitch: cam.pitch }, rocks: [], labels: [] };
  o.oil = Math.max(o.oil, ugOilMax() * .75);
  ugBuildFloor(depth);
  ugRec('visits', 1);
  ugm().visits++;
  ugShowHud(true);
  ugAnnounce();
  sfx(220, .4, 'sine', .07); setTimeout(() => sfx(160, .5, 'sine', .07), 200);
  ctxKey = '';
  updateHud(true);
  return true;
}
function ugAnnounce() {
  const th = UG.theme, tr = UG_TRAITS[UG.trait];
  banner(th.em + ' 지하 ' + UG.depth + '층', th.glow, 2600);
  toast(ugIsBoss(UG.depth) ? '💎 수정 골렘이 사다리를 지키고 있어요!' : tr.em + ' ' + th.n + ' · ' + tr.n + ': ' + tr.t, 3200);
}
function ugDescend() {
  if (!UG || !UG.down) return false;
  if (UG.down.locked) { toast('🔒 골렘을 쓰러뜨려야 사다리가 열려요'); return false; }
  const next = UG.depth + 1;
  if (ugHas('idol')) { const v = addDia(1); R.st.dia += v; }
  ugBuildFloor(next);
  lvAddXp(5 + next);
  ugAnnounce();
  sfx(300, .25, 'sine', .06); setTimeout(() => sfx(200, .35, 'sine', .06), 150);
  ctxKey = '';
  return true;
}
// 층을 치우고 지상으로 (teleport=false 면 위치는 그대로 둬요)
function ugLeave(teleport) {
  if (!UG) return false;
  const entry = UG.entry;
  ugClearFloor();
  UG = null;
  ugLight.intensity = 0;
  ugShowHud(false);
  if (teleport !== false && entry) {
    P.x = entry.x; P.z = entry.z;
    cam.yaw = entry.yaw; cam.pitch = entry.pitch;
  }
  $('mist').style.opacity = 0;
  wxShown = '';
  ctxKey = '';
  if (R) updateHud(true);
  return true;
}
function ugClimb() {
  if (!ugLeave(true)) return false;
  toast('⬆️ 지상으로 올라왔어요');
  sfx(520, .2); setTimeout(() => sfx(700, .2), 120);
  saveNow();
  return true;
}
const _ugDispose = disposeWorld;
disposeWorld = function () {
  if (UG) { ugClearFloor(); UG = null; ugLight.intensity = 0; ugShowHud(false); }
  ugEntrance = null;
  _ugDispose();
};
// 저장할 때는 입구 앞에 서 있는 것으로 남겨요 (층은 저장하지 않아요)
const _ugSnap = snapshot;
snapshot = function () {
  const o = _ugSnap();
  if (UG && UG.entry) { o.px = UG.entry.x; o.pz = UG.entry.z; }
  if (Array.isArray(o.drops)) o.drops = o.drops.filter(d => d.x < UG_X / 2);
  return o;
};

/* ---------------- 지하의 규칙: 벽 · 안개 · 스폰 · 날씨 ---------------- */
function ugCollide(o, rad) {
  const i = ugColOf(o.x), j = ugRowOf(o.z);
  if (ugSolid(i, j)) {
    // 벽 속에 끼면 가장 가까운 길로
    let best = null, bd = 1e9;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      if (ugSolid(i + a, j + b)) continue;
      const d = dist2(o.x, o.z, ugCellX(i + a), ugCellZ(j + b));
      if (d < bd) { bd = d; best = [i + a, j + b]; }
    }
    if (!best) best = [UG.plan.start.i, UG.plan.start.j];
    o.x = clamp(o.x, ugCellX(best[0]) - UG_C / 2 + rad, ugCellX(best[0]) + UG_C / 2 - rad);
    o.z = clamp(o.z, ugCellZ(best[1]) - UG_C / 2 + rad, ugCellZ(best[1]) + UG_C / 2 - rad);
    return;
  }
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    if ((!a && !b) || !ugSolid(i + a, j + b)) continue;
    const cx = ugCellX(i + a), cz = ugCellZ(j + b), h = UG_C / 2;
    const nx = clamp(o.x, cx - h, cx + h), nz = clamp(o.z, cz - h, cz + h);
    const dx = o.x - nx, dz = o.z - nz, d = Math.hypot(dx, dz);
    if (d < rad && d > .0001) { o.x = nx + dx / d * rad; o.z = nz + dz / d * rad; }
  }
  for (const r of UG.ores) {
    if (r.hp <= 0) continue;
    const dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz), rr = .65 + rad;
    if (d < rr && d > .001) { o.x = r.x + dx / d * rr; o.z = r.z + dz / d * rr; }
  }
}
const _ugCollide = collide;
collide = function (o, rad) {
  if (o.x < UG_X / 2) return _ugCollide(o, rad);
  if (UG && UG.open) ugCollide(o, rad);
};
const _ugSpawns = updateSpawns;
updateSpawns = function (dt) { if (!UG) _ugSpawns(dt); };
const _ugStalk = updateStalker;
updateStalker = function (s, dt) {
  if (s.m) s.m.visible = !UG;
  if (!UG) _ugStalk(s, dt);
};
const _ugWx = wxId;
wxId = function () { return UG ? 'clear' : _ugWx(); };
const _ugSurv = updateSurvival;
updateSurvival = function (dt) {
  if (!UG) return _ugSurv(dt);
  const fog = fogR, h = R.hunger;
  fogR = 1e9;
  _ugSurv(dt);
  fogR = fog;
  if (R && ugHas('bread') && R.hunger < h) R.hunger = h - (h - R.hunger) * .7;
};
const _ugFire = updateFire;
updateFire = function (dt) { _ugFire(dt * (1 - ugLv('ember') * .09)); };
const _ugSky = updateSky;
updateSky = function () {
  _ugSky();
  if (!UG || !R) return;
  const o = ugr(), k = clamp(o.oil / 45, 0, 1), moss = ugHas('moss') ? .45 : 0, v = Math.max(k, moss);
  cTmp.setHex(UG.theme.sky);
  scene.background = cTmp;
  scene.fog.color.copy(cTmp);
  scene.fog.near = 6 + v * 14;
  scene.fog.far = 17 + v * 33 + (R.flash ? 7 : 0);
  hemi.intensity = .22 + v * .3;
  sun.intensity = 0;
  stars.material.opacity = 0;
  moon.visible = false;
  ugLight.intensity = .35 + v * 1.25 + Math.sin(P.t * 11) * .05;
  ugLight.position.set(P.x, 4.2, P.z);
};
const _ugCam = updateCamera;
updateCamera = function () {
  if (!UG) return _ugCam();
  const dist = cam.dist, pitch = cam.pitch;
  cam.pitch = Math.max(.95, pitch);
  cam.dist = Math.min(11.5, dist);
  _ugCam();
  cam.dist = dist; cam.pitch = pitch;
};
const _ugMove = updatePlayer;
updatePlayer = function (dt) {
  const x = P.x, z = P.z;
  _ugMove(dt);
  if (!UG || !R || !P.moving || !ugHas('spurs')) return;
  P.x = x + (P.x - x) * 1.14;
  P.z = z + (P.z - z) * 1.14;
  collide(P, .45);
  avatar.position.set(P.x, P.y, P.z);
};
const _ugCraft = craft;
craft = function (id) {
  const r = RECIPES.find(x => x.id === id);
  if (UG && r) return toast('⛏️ 지하에서는 제작대를 쓸 수 없어요');
  return _ugCraft(id);
};
/* =====================================================================
   ⚒️ 채굴 · 전투 · 폭약: 도끼로 광맥을 두드려요
   ===================================================================== */
function ugBreakOre(r) {
  r.hp = 0;
  r.g.visible = false;
  burst(r.x, .8, r.z, new THREE.Color(ORES[r.type].col).getHex(), 10, 3.5);
  noise(.22, .05);
  let n = 1 + (Math.random() < .35 ? 1 : 0);
  if (ugHas('clover') && Math.random() < .35) n++;
  if (Math.random() < ugPerk('eye') * .08) n++;
  const got = ugGainOre(r.type, n);
  if (!got) { r.hp = 1; r.g.visible = true; return false; }
  ugRec('mined', got);
  lvAddXp(1);
  toast(ORES[r.type].em + ' ' + ORES[r.type].n + ' +' + got, 1100);
  if (Math.random() < .08) addItem('coal', r.x, r.z, null, true);
  updateHud(true);
  return true;
}
function ugNearestOre(reach) {
  let best = null, bd = reach;
  for (const r of UG.ores) {
    if (r.hp <= 0) continue;
    const d = dist2(r.x, r.z, P.x, P.z);
    if (d < bd) { bd = d; best = r; }
  }
  return best;
}
function ugMine(chop) {
  const r = ugNearestOre(3);
  if (!r) return false;
  P.face = Math.atan2(r.x - P.x, r.z - P.z);
  P.swing = .25;
  r.hp -= chop * ugPower();
  r.g.scale.setScalar(.75 + .25 * clamp(r.hp / r.max, 0, 1));
  sfx(520 + Math.random() * 120, .05, 'square', .05);
  burst(r.x, .8, r.z, 0x9ca3af, 3, 2);
  if (r.hp <= 0) ugBreakOre(r);
  return true;
}
const _ugMelee = melee;
melee = function (dmg, reach, chop) {
  if (!UG) return _ugMelee(dmg, reach, chop);
  const foe = W.mobs.some(m => !m.dead && m.ug && dist2(m.x, m.z, P.x, P.z) - m.def.r * .6 <= reach);
  const keg = UG.kegs.find(k => k.live && dist2(k.x, k.z, P.x, P.z) < reach);
  if (!foe && keg) { P.swing = .25; return ugBoom(keg.x, keg.z, 1, keg); }
  if (!foe && chop && ugMine(chop)) return;
  _ugMelee(dmg, reach, foe ? chop : 0);
};
const _ugDmgMul = dmgMul;
dmgMul = function () { return _ugDmgMul() * (1 + ugLv('edge') * .09) * (ugHas('ember') ? 1.18 : 1); };
// 총과 투척 도구에도 대장간 날 벼리기가 적용돼요
const _ugDamage = damageMob;
damageMob = function (m, dmg, noLife) {
  const hp = m.hp;
  const gun = R && R.hand === 'wep' && R.wep && WEAPONS[R.wep] && !WEAPONS[R.wep].melee && !noLife;
  _ugDamage(m, gun ? dmg * (1 + ugLv('edge') * .09) : dmg, noLife);
  if (!noLife && ugHas('fang') && R.alive) R.hp = Math.min(R.maxHp, R.hp + Math.max(0, hp - Math.max(0, m.hp)) * .08);
};
const _ugHurt = hurtPlayer;
hurtPlayer = function (dmg, src) {
  const fresh = P.hurtT <= 0;
  let k = (1 - ugLv('plate') * .05) * (ugHas('heart') ? .86 : 1);
  if (UG) k *= 1 - ugPerk('tough') * .06;
  _ugHurt(dmg * k, src);
  if (!fresh || !R || !R.alive || !ugHas('mirror') || !W) return;
  const m = W.mobs.find(x => !x.dead && !x.special && !x.def.passive && dist2(x.x, x.z, P.x, P.z) < 4);
  if (m) { damageMob(m, 20 + dmg, true); tracer(P.x, 1.4, P.z, m.x, 1, m.z, 0xc4b5fd); }
};
// 함정·낙석·용암처럼 갱도에서 오는 피해
function ugHazard(dmg, src) { hurtPlayer(dmg * (ugHas('feather') ? .4 : 1), src); }
function ugBoom(x, z, mul, keg) {
  if (!UG) return false;
  if (keg) { keg.live = false; keg.g.visible = false; }
  const rad = 6, power = 150 * mul * (ugHas('powder') ? 2 : 1);
  burst(x, 1, z, 0xff7a1a, 26, 8);
  burst(x, 1.4, z, 0xfde047, 14, 5);
  noise(.7, .14);
  flashT = .35;
  W.mobs.forEach(m => { if (!m.dead && m.ug && dist2(m.x, m.z, x, z) < rad) { damageMob(m, power, true); m.stun = m.def.chief ? .6 : 2; } });
  UG.ores.forEach(r => { if (r.hp > 0 && dist2(r.x, r.z, x, z) < rad) ugBreakOre(r); });
  UG.kegs.forEach(k => { if (k.live && dist2(k.x, k.z, x, z) < rad) ugBoom(k.x, k.z, 1, k); });
  if (keg && dist2(x, z, P.x, P.z) < 3.4) ugHazard(18, '폭발');
  return true;
}

/* ---------------- 소모품 ---------------- */
function ugUse(id) {
  if (!R || !R.alive) return false;
  const o = ugr();
  if (!(o.goods[id] > 0)) { toast(UG_GOODS[id].em + ' ' + UG_GOODS[id].n + '이(가) 없어요 (대장간에서 만들어요)'); return false; }
  if (id === 'oil') {
    if (o.oil >= ugOilMax() - 5) { toast('🏮 기름이 이미 가득해요'); return false; }
    o.oil = Math.min(ugOilMax(), o.oil + 60);
    sfx(700, .12, 'sine', .05);
  } else if (id === 'bomb') {
    if (!UG) { toast('🧨 폭약은 지하에서만 써요'); return false; }
    if (UG.fuse) return false;
    const f = camFwd(), face = P.moving ? { x: Math.sin(P.face), z: Math.cos(P.face) } : f;
    const spot = { x: P.x + face.x * 2.2, z: P.z + face.z * 2.2 };
    ugCollide(spot, .4);
    const stick = mesh(CYL, mat('#b91c1c'), .35, .8, .35, spot.x, .45, spot.z, UG.root);
    UG.fuse = { x: spot.x, z: spot.z, t: 1.3, m: stick };
    ugm().bombs++;
    toast('🧨 폭약에 불을 붙였어요!', 1000);
    sfx(900, .5, 'sawtooth', .03);
  } else if (id === 'rope') {
    if (!UG) { toast('🪢 밧줄은 지하에서만 써요'); return false; }
    o.goods.rope--;
    return ugClimb();
  } else if (id === 'tonic') {
    R.hp = Math.min(R.maxHp, R.hp + 55);
    R.stam = cls() === 'ranger' ? 150 : 100;
    toast('🧪 힘이 솟아요! 체력 +55');
    sfx(880, .2);
  } else return false;
  o.goods[id]--;
  ugButtons();
  updateHud(true);
  return true;
}

/* ---------------- 유물 ---------------- */
function ugRollRelics(n) {
  const pool = Object.keys(RELICS).filter(id => !ugHas(id)), out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out;
}
function ugTakeRelic(id, slot) {
  const o = ugr();
  if (!RELICS[id] || ugHas(id)) return false;
  if (o.relics.length < UG_RELIC_MAX) o.relics.push(id);
  else if (slot >= 0 && slot < UG_RELIC_MAX) o.relics[slot] = id;
  else return false;
  const m = ugm();
  m.relics[id] = (m.relics[id] | 0) + 1;
  ugRec('relics', 1);
  if (id === 'wick') o.oil = ugOilMax();
  banner(RELICS[id].em + ' ' + RELICS[id].n, '#ddd6fe', 2600);
  toast(RELICS[id].t, 3000);
  sfx(660, .2); setTimeout(() => sfx(990, .2), 120); setTimeout(() => sfx(1320, .3), 240);
  return true;
}
function ugOffer() {
  const o = ugr();
  if (!o.offer || !o.offer.every(id => RELICS[id] && !ugHas(id))) o.offer = ugRollRelics(3);
  if (!o.offer.length) { o.offer = null; ugGainOre('crystal', 4); return toast('유물을 모두 가졌어요! 대신 수정 4개'); }
  ugOfferView(-1);
}
// 고르기 전에 상자를 또 열면 차례를 쌓아 둬요
function ugGrantPick() {
  const o = ugr();
  if (o.offer) o.queue = (o.queue | 0) + 1;
  ugOffer();
}
function ugPickDone() {
  const o = ugr();
  o.offer = null;
  closeAll();
  if (!(o.queue > 0)) return;
  o.queue--;
  ugOffer();
}
function ugOfferView(pickI) {
  const o = ugr();
  if (!o.offer) return;
  let h = '<h2>🏺 유물 고르기</h2>';
  if (pickI >= 0) {
    const id = o.offer[pickI];
    h += `<p style="text-align:center;font-size:13px">${RELICS[id].em} <b>${RELICS[id].n}</b>와 바꿀 유물을 골라요</p>`;
    h += o.relics.map((r, s) => row9(RELICS[r].em, RELICS[r].n, RELICS[r].t, `<button class="eq" data-swap="${s}">버리기</button>`)).join('');
    h += '<button class="btn" id="ugBack">◀ 다시 고르기</button>';
  } else {
    h += `<p style="text-align:center;font-size:12px;opacity:.8">가진 유물 ${o.relics.length} / ${UG_RELIC_MAX} · 한 가지만 가져갈 수 있어요</p>`;
    h += o.offer.map((id, i) => row9(RELICS[id].em, RELICS[id].n, RELICS[id].t, `<button class="eq" data-relic="${i}">고르기</button>`)).join('');
    h += '<button class="btn" id="ugSkip">가져가지 않기</button>';
  }
  showInfo(h);
  const q = s => $('infoCard').querySelectorAll(s);
  q('[data-relic]').forEach(b => {
    b.onclick = () => {
      const i = +b.dataset.relic;
      if (ugr().relics.length >= UG_RELIC_MAX) return ugOfferView(i);
      if (ugTakeRelic(ugr().offer[i], -1)) ugPickDone();
    };
  });
  q('[data-swap]').forEach(b => { b.onclick = () => { if (ugTakeRelic(ugr().offer[pickI], +b.dataset.swap)) ugPickDone(); }; });
  q('#ugBack').forEach(b => { b.onclick = () => ugOfferView(-1); });
  q('#ugSkip').forEach(b => { b.onclick = ugPickDone; });
}
function ugOpenChest(c) {
  if (c.open) return false;
  c.open = true;
  c.lid.rotation.x = -1.1;
  c.lid.position.z = -.4;
  ugGainOre(ugPickOre(Math.random, UG.depth), ri(2, 4));
  if (Math.random() < .5) ugr().goods.oil = Math.min(UG_GOODS.oil.max, (ugr().goods.oil | 0) + 1);
  burst(c.x, 1.2, c.z, 0xa78bfa, 14, 4);
  ugButtons();
  ugGrantPick();
  return true;
}

/* ---------------- 갱도에서 만나는 일 ---------------- */
const UG_EVENT_DO = {
  miner(e) {
    const food = R.bag.filter(k => IT[k].food).sort((a, b) => IT[a].food - IT[b].food)[0];
    if (!food) { toast('👷 건넬 음식이 없어요'); return false; }
    bagTake(food);
    ugr().goods.bomb = Math.min(UG_GOODS.bomb.max, (ugr().goods.bomb | 0) + 1);
    ugGainOre(ugPickOre(Math.random, UG.depth + 2), 4);
    UG.seen.fill(1);
    toast('👷 "고맙네! 이 층 지도와 광석을 가져가게." (폭약 +1)', 3400);
    return true;
  },
  altar() {
    if (R.hp <= 30) { toast('🩸 바칠 체력이 모자라요'); return false; }
    R.hp -= 25;
    hurtFx(.7);
    ugGrantPick();
    return true;
  },
  cart(e) {
    const loot = [pick(['bandage', 'medkit']), pick(['ammo1', 'battery', 'fuel']), 'coal'];
    loot.forEach((k, i) => addItem(k, e.x + Math.cos(i * 2) * 1.8, e.z + Math.sin(i * 2) * 1.8, null, true));
    ugGainOre('copper', ri(3, 6));
    for (let i = 0; i < 3; i++) { const s = { x: e.x + rnd(-4, 4), z: e.z + rnd(-4, 4) }; ugCollide(s, .6); ugSpawn('cavebat', s.x, s.z, { state: 'chase', aggro: 30 }); }
    toast('🛒 덜컹! 소리를 듣고 박쥐가 몰려와요', 2600);
    return true;
  },
  spring() {
    R.hp = R.maxHp;
    R.stam = cls() === 'ranger' ? 150 : 100;
    R.hunger = Math.min(100, R.hunger + 25);
    toast('💧 몸이 개운해요! 체력 가득 · 배고픔 +25');
    return true;
  },
  dice() {
    if (!ugPay({ copper: 5 })) { toast('🎲 구리 광석 5개가 필요해요'); return false; }
    if (Math.random() < .45) { ugGainOre('copper', 15); toast('🎲 이겼어요! 구리 15개'); sfx(1200, .3); }
    else { toast('🎲 졌어요… 유령이 낄낄 웃어요'); sfx(150, .4, 'sawtooth', .05); }
    return true;
  }
};
function ugDoEvent(e) {
  if (!UG || e.done || !UG_EVENT_DO[e.id](e)) return false;
  e.done = true;
  e.g.visible = false;
  ugRec('events', 1);
  updateHud(true);
  return true;
}
function ugEventView(e) {
  const d = UG_EVENTS[e.id];
  showInfo(`<h2>${d.em} ${d.n}</h2><p style="text-align:center;font-size:14px;line-height:1.7">${d.t}</p><button class="btn g" id="ugEvA">${d.a}</button><button class="btn" id="ugEvB">${d.b}</button>`);
  $('ugEvA').onclick = () => { closeAll(); ugDoEvent(e); };
  $('ugEvB').onclick = () => closeAll();
}
/* =====================================================================
   🕯️ 지하의 시간: 등불 기름 · 함정 · 낙석 · 지하 몬스터의 버릇
   ===================================================================== */
const _ugMesh = buildMobMesh;
buildMobMesh = function (kind) {
  const g = _ugMesh(kind), u = g.userData, d = MOB[kind];
  if (!d.cave) return g;
  const body = new THREE.Group();
  g.add(body);
  u.body = body;
  const eyes = (y, z, gap, col) => { u.eyes = [-gap, gap].map(x => mesh(BOX, basic(col), .12, .08, .04, x, y, z, body)); };
  if (d.cave === 'bat') {
    mesh(SPH, mat(d.col), .6, .55, .6, 0, 1.4, 0, body);
    u.wings = [-1, 1].map(s => mesh(BOX, mat(d.col), .9, .06, .45, s * .65, 1.45, 0, body));
    eyes(1.45, -.3, .12, d.col2);
  } else if (d.cave === 'grub') {
    [0, 1, 2, 3].forEach(i => mesh(SPH, mat(i ? d.col : d.col2), .95 - i * .13, .7 - i * .08, .85, 0, .45, i * .55 - .55, body));
    eyes(.65, -.98, .18, 0xfef08a);
  } else if (d.cave === 'shade') {
    mesh(CON, mat(d.col, { transparent: true, opacity: .75 }), 1, 1.8, 1, 0, 1, 0, body);
    mesh(SPH, mat(d.col), .65, .65, .65, 0, 2.05, 0, body);
    mesh(CYL, mat('#a16207'), .85, .2, .85, 0, 2.4, 0, body);
    eyes(2.05, -.33, .13, d.col2);
  } else {
    const s = d.chief ? 2 : 1;
    mesh(itemGeo.rock, mat(d.col), 1.9 * s, 1.7 * s, 1.6 * s, 0, 1 * s, 0, body);
    mesh(itemGeo.rock, mat(d.col), 1.05 * s, .95 * s, 1 * s, 0, 1.85 * s, -.15 * s, body);
    u.legs = [-.4, .4].map(x => mesh(LIMB, mat(d.col), .36 * s, .6 * s, .36 * s, x * s, .35 * s, 0, body));
    u.arm = mesh(LIMB, mat(d.col), .34 * s, 1 * s, .34 * s, .85 * s, 1.1 * s, 0, body);
    mesh(LIMB, mat(d.col), .34 * s, 1 * s, .34 * s, -.85 * s, 1.1 * s, 0, body);
    if (d.chief) [-.6, 0, .6].forEach((x, i) => mesh(itemGeo.gem, mat(d.col2, { emissive: 0x155e75 }), 1.6, 2.6, 1.6, x * s, 2.3 * s - Math.abs(x), .4 + i * .1, body));
    eyes(1.9 * s, -.66 * s, .2 * s, d.col2);
  }
  u.hpBg.position.y = u.hpFg.position.y = d.chief ? 5.6 : d.cave === 'grub' ? 1.4 : 2.9;
  return g;
};
Object.assign(BST_NOTES, {
  cavebat: '갱도를 날아다니는 박쥐. 약하지만 떼로 몰려와요.',
  grub: '땅속으로 숨었다가 발밑에서 튀어나와요.',
  shade: '가까이 오면 등불 기름을 빨아들여요. 손전등 빛에 약해요.',
  rockling: '느리고 단단해요. 폭약이 잘 통해요.',
  golem: '5층마다 사다리를 지켜요. 붉은 원과 수정 파편을 피해요.'
});
function ugBat(m, dt, i) {
  m.m.position.y = Math.sin(P.t * 5 + i) * .25 + (dist2(m.x, m.z, P.x, P.z) < 2.5 ? -.35 : .15);
  const w = m.m.userData.wings;
  if (w) w.forEach((x, s) => { x.rotation.z = (s ? 1 : -1) * Math.sin(P.t * 18 + i) * .6; });
}
function ugGrub(m, dt) {
  m.dig = (m.dig === undefined ? rnd(2, 5) : m.dig) - dt;
  if (m.under > 0) {
    m.under -= dt;
    m.stun = .1;
    m.x += clamp(P.x - m.x, -5 * dt, 5 * dt); m.z += clamp(P.z - m.z, -5 * dt, 5 * dt);
    collide(m, .5);
    m.m.position.set(m.x, -1.3, m.z);
    if (Math.random() < dt * 6) burst(m.x, .15, m.z, 0x78716c, 2, 1.5);
    if (m.under <= 0) {
      m.m.position.y = 0;
      burst(m.x, .5, m.z, 0xa8a29e, 12, 4);
      if (dist2(m.x, m.z, P.x, P.z) < 2.2 && P.y < .5) ugHazard(m.dmg * 1.3, m.def.n);
    }
  } else if (m.dig <= 0 && m.state === 'chase' && dist2(m.x, m.z, P.x, P.z) > 3.5) {
    m.dig = rnd(6, 9);
    m.under = 1.6;
  }
}
function ugShade(m, dt) {
  const o = ugr(), d = dist2(m.x, m.z, P.x, P.z);
  m.m.position.y = .25 + Math.sin(P.t * 2.4) * .15;
  if (d < 5 && o.oil > 0) o.oil = Math.max(0, o.oil - 2.2 * dt);
  if (inBeam(m.x, m.z)) damageMob(m, 22 * LIGHTS[R.light].stun * dt, true);
}
function ugRing(x, z, rad) {
  const ring = mesh(ringGeo, ugWarnMat, rad, 1, rad, x, .14, z);
  return ring;
}
function ugGolem(m, dt) {
  const d = dist2(m.x, m.z, P.x, P.z);
  if (d > 24) return;
  if (m.wind > 0) {
    m.wind -= dt;
    m.stun = .1;
    if (m.wind > 0) return;
    const r = m.ring;
    if (r) { UG.rocks.splice(UG.rocks.indexOf(r), 1); scene.remove(r.ring); m.ring = null; }
    burst(m.x, .5, m.z, 0x67e8f9, 24, 8);
    noise(.6, .12);
    if (d < 6 && P.y < .6) ugHazard(m.dmg * 1.3, m.def.n);
    return;
  }
  m.slam -= dt;
  m.shard -= dt;
  if (m.slam <= 0 && d < 8) {
    m.slam = 7;
    m.wind = 1.3;
    m.ring = { ring: ugRing(m.x, m.z, 6), t: 99, boss: 1 };
    UG.rocks.push(m.ring);
    sfx(180, .7, 'sawtooth', .06);
  } else if (m.shard <= 0 && d > 4) {
    m.shard = m.hp < m.max * .5 ? 3 : 5;
    const base = Math.atan2(P.x - m.x, P.z - m.z), n = m.hp < m.max * .5 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const a = base + (i - (n - 1) / 2) * .28, s = mesh(itemGeo.gem, mat('#a5f3fc', { emissive: 0x0e7490 }), 1, 1.6, 1, m.x, 1.3, m.z);
      W.shots.push({ m: s, x: m.x, z: m.z, vx: Math.sin(a) * 13, vz: Math.cos(a) * 13, t: 0, dmg: m.dmg * .6 });
    }
    sfx(1100, .2, 'triangle', .05);
  }
  if (m.hp < m.max * .5 && !m.called) {
    m.called = 1;
    for (let i = 0; i < 2; i++) { const s = { x: m.x + rnd(-4, 4), z: m.z + rnd(-4, 4) }; ugCollide(s, .9); ugSpawn('rockling', s.x, s.z, { state: 'chase', aggro: 30 }); }
    toast('💎 골렘이 돌 꼬마를 깨웠어요!');
  }
}
const UG_BEHAVE = { cavebat: ugBat, grub: ugGrub, shade: ugShade, golem: ugGolem };
function ugOilTick(dt) {
  const o = ugr(), drain = UG_TRAITS[UG.trait].oil * (ugHas('wick') ? .65 : 1);
  const was = o.oil;
  o.oil = Math.max(0, o.oil - drain * dt);
  if (was > 30 && o.oil <= 30) toast('🏮 기름이 얼마 안 남았어요! 기름병이나 기름통을 찾아요', 2800);
  if (ugHas('moss')) { R.hp = Math.min(R.maxHp, R.hp + .4 * dt); return; }
  if (o.oil > 0) return;
  // 캄캄하면 서서히 다치고 망령이 다가와요
  R.hp -= 1.4 * dt;
  UG.spawnT -= dt;
  if (UG.spawnT <= 0) {
    UG.spawnT = 14;
    const s = { x: P.x + rnd(-9, 9), z: P.z + rnd(-9, 9) };
    ugCollide(s, .7);
    if (W.mobs.filter(m => m.ug && !m.dead).length < 18) ugSpawn('shade', s.x, s.z, { state: 'chase', aggro: 40 });
    toast('🌑 어둠 속에서 무언가 다가와요…');
  }
  if (R.hp <= 0) die('어둠');
}
function ugTrapTick(dt) {
  for (const t of UG.traps) {
    t.t = (t.t + dt) % 3.4;
    const up = t.t > 2.4, soon = t.t > 1.9 && !up;
    t.spikes.position.y = up ? 0 : soon ? -.72 : -1;
    t.up = up;
    if (up && P.y < .5 && Math.abs(P.x - t.x) < 1.6 && Math.abs(P.z - t.z) < 1.6) ugHazard(14 + UG.depth, '가시 함정');
  }
  for (const l of UG.lava) if (P.y < .4 && dist2(l.x, l.z, P.x, P.z) < l.r) ugHazard(18, '용암');
}
function ugRockTick(dt) {
  if (UG_TRAITS[UG.trait].rock) {
    UG.rockT -= dt;
    if (UG.rockT <= 0) {
      UG.rockT = rnd(2.5, 5);
      const x = P.x + rnd(-3, 3), z = P.z + rnd(-3, 3);
      UG.rocks.push({ x, z, t: 1.4, ring: ugRing(x, z, 2) });
    }
  }
  ugWarnMat.opacity = .35 + Math.abs(Math.sin(P.t * 12)) * .5;
  for (let i = UG.rocks.length - 1; i >= 0; i--) {
    const r = UG.rocks[i];
    if (r.boss) continue;
    r.t -= dt;
    if (r.t > 0) continue;
    scene.remove(r.ring);
    UG.rocks.splice(i, 1);
    burst(r.x, .6, r.z, 0x78716c, 16, 5);
    noise(.25, .07);
    if (dist2(r.x, r.z, P.x, P.z) < 2) ugHazard(20 + UG.depth, '낙석');
    W.mobs.forEach(m => { if (m.ug && !m.dead && dist2(m.x, m.z, r.x, r.z) < 2) damageMob(m, 60, true); });
  }
}
function ugReveal() {
  const i = ugColOf(P.x), j = ugRowOf(P.z);
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
    const x = i + a, z = j + b;
    if (x >= 0 && z >= 0 && x < UG_N && z < UG_N) UG.seen[ugIdx(x, z)] = 1;
  }
}
F9_TICK.push(dt => {
  if (!UG) return;
  // 다른 이유로 지상에 옮겨지면(다시 태어나기 등) 층을 정리해요
  if (P.x < UG_X / 2) { ugLeave(false); return; }
  ugReveal();
  ugOilTick(dt);
  if (!UG || !R.alive) return;
  ugTrapTick(dt);
  if (!UG || !R.alive) return;
  ugRockTick(dt);
  if (!UG || !R.alive) return;
  if (UG.fuse) {
    const f = UG.fuse;
    f.t -= dt;
    f.m.scale.y = .8 + Math.sin(f.t * 30) * .1;
    if (f.t <= 0) { UG.root.remove(f.m); UG.fuse = null; ugBoom(f.x, f.z, 1.4); }
  }
  for (let i = W.mobs.length - 1; i >= 0 && UG; i--) {
    const m = W.mobs[i];
    if (!m.ug || m.dead || !UG_BEHAVE[m.k]) continue;
    UG_BEHAVE[m.k](m, dt, i);
  }
});
XH.kill.push(m => {
  if (!UG || !m.ug) return;
  ugRec('kills', 1);
  if (m.k === 'rockling' && Math.random() < .6) ugGainOre(ugPickOre(Math.random, UG.depth), 1);
  if (!m.def.chief) return;
  if (m.ring) { scene.remove(m.ring.ring); UG.rocks.splice(UG.rocks.indexOf(m.ring), 1); m.ring = null; }
  UG.down.locked = false;
  UG.down.ring.material = ugLadderOn;
  ugRec('golem', 1);
  ugm().golem++;
  ugGainOre('crystal', 5);
  ugGainOre(UG.depth >= 10 ? 'obsidian' : 'silver', 3);
  const v = addDia(5);
  R.st.dia += v;
  lvAddXp(30);
  banner('🏆 수정 골렘을 쓰러뜨렸어요!', '#a5f3fc', 3200);
  toast('💎 +' + v + ' · 사다리가 열렸어요', 3000);
});
// 쓰러졌지만 다시 일어날 수 있으면, 먼저 입구 밖으로 끌려 나와요
const _ugDie = die;
die = function (src) {
  if (!UG || !R || !R.alive) return _ugDie(src);
  const bed = !!W.placed.find(o => o.p.k === 'bed') && !R.bedUsed;
  if (bed || S.totems > 0) {
    const o = ugr();
    let lost = 0;
    Object.keys(o.ore).forEach(k => { const n = Math.floor((o.ore[k] | 0) / 3); o.ore[k] -= n; lost += n; });
    // 몬스터 목록을 도는 중일 수 있어서, 층 정리는 다음 틱(지상 감지)에 맡겨요
    P.x = UG.entry.x; P.z = UG.entry.z;
    if (lost) setTimeout(() => toast('⛏️ 끌려 나오며 광석 ' + lost + '개를 잃었어요', 3000), 600);
  }
  _ugDie(src);
};
/* =====================================================================
   🔨 대장간 · 광부 할아버지 · 광석 의뢰: 갱도 입구와 지하 화면에서 열어요
   ===================================================================== */
const ugNearGate = () => !UG && !!ugEntrance && dist2(P.x, P.z, ugEntrance.x, ugEntrance.z) < 8;
const ugNearForge = () => ugNearGate() || (!UG && dist2(P.x, P.z, BENCH.x, BENCH.z) < 4.5);
function ugForge(id) {
  const f = FORGE[id], lv = ugLv(id);
  if (!f || !R || !R.alive) return false;
  if (!ugNearForge()) { toast('🔨 갱도 입구나 제작대 옆에서 벼릴 수 있어요'); return false; }
  if (lv >= f.max) { toast('이미 최고 단계예요'); return false; }
  if (!ugPay(f.cost[lv])) { toast('광석이 부족해요: ' + ugCostText(f.cost[lv])); return false; }
  ugr().forge[id] = lv + 1;
  if (id === 'lamp') ugr().oil = ugOilMax();
  ugRec('forged', 1);
  sfx(420, .1, 'square', .06); setTimeout(() => sfx(980, .25), 130);
  toast(f.em + ' ' + f.n + ' ' + (lv + 1) + '단계: ' + f.t(lv + 1), 2600);
  updateHud(true);
  return true;
}
function ugMake(id) {
  const g = UG_GOODS[id];
  if (!g || !R || !R.alive) return false;
  if (!ugNearForge()) { toast('🔨 갱도 입구나 제작대 옆에서 만들 수 있어요'); return false; }
  const o = ugr();
  if ((o.goods[id] | 0) >= g.max) { toast('더 들 수 없어요'); return false; }
  if (!ugPay(g.cost)) { toast('광석이 부족해요: ' + ugCostText(g.cost)); return false; }
  if (id === 'brick') R.bench.pts += 18;
  else if (id === 'gemcut') { const v = addDia(3); R.st.dia += v; }
  else o.goods[id] = (o.goods[id] | 0) + 1;
  sfx(760, .12);
  toast(g.em + ' ' + g.n + ' 완성!');
  ugButtons();
  updateHud(true);
  return true;
}
function ugStoryNow() { return UG_STORY[ugr().step] || null; }
function ugStoryProg(q) { return Math.min(q.n, ugr().rec[q.k] | 0); }
function ugStoryReady() { const q = ugStoryNow(); return !!q && ugStoryProg(q) >= q.n; }
function ugRewardText(r) {
  const out = [];
  if (r.ore) out.push(ugCostText(r.ore));
  if (r.goods) out.push(Object.keys(r.goods).map(k => UG_GOODS[k].em + UG_GOODS[k].n + ' ' + r.goods[k]).join(' + '));
  if (r.scrap) out.push('⚙️ 고철 ' + r.scrap);
  if (r.relic) out.push('🏺 유물 고르기');
  if (r.dia) out.push('💎 ' + r.dia);
  return out.join(' · ');
}
function ugStoryClaim() {
  if (!R || !R.alive || !ugStoryReady()) return false;
  if (!ugNearGate()) { toast('👷 광부 할아버지에게 가까이 가요'); return false; }
  const q = ugStoryNow(), r = q.rew, o = ugr();
  if (r.ore) Object.keys(r.ore).forEach(k => ugGainOre(k, r.ore[k]));
  if (r.goods) Object.keys(r.goods).forEach(k => { o.goods[k] = Math.min(UG_GOODS[k].max, (o.goods[k] | 0) + r.goods[k]); });
  if (r.scrap) R.bench.pts += r.scrap;
  if (r.dia) { const v = addDia(r.dia); R.st.dia += v; }
  o.step++;
  const m = ugm();
  if (o.step > m.story) m.story = o.step;
  lvAddXp(12);
  banner('📖 ' + q.title + ' 완료', '#fde68a', 2400);
  sfx(784, .2); setTimeout(() => sfx(1046, .3), 140);
  ugButtons();
  updateHud(true);
  if (r.relic) ugGrantPick();
  return true;
}
// 날마다 두 가지 광석 의뢰 (같은 숲 · 같은 날이면 같아요)
function ugOrders(seed, night) {
  const rng = mulberry((seed ^ (night * 49157)) >>> 0);
  const limit = night < 3 ? 4 : night < 8 ? 5 : UG_ORDERS.length;
  const pool = UG_ORDERS.slice(0, limit).map((x, i) => i), out = [];
  while (out.length < 2 && pool.length) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return out;
}
function ugOrderState() {
  const o = ugr();
  if (o.order.day !== R.night) o.order = { day: R.night, done: {} };
  return o.order;
}
function ugDeliver(i) {
  const q = UG_ORDERS[i], st = ugOrderState();
  if (!q || st.done[i] || !ugOrders(R.seed, R.night).includes(i)) return false;
  if (!ugNearGate()) { toast('👷 광부 할아버지에게 가까이 가요'); return false; }
  if (!ugPay(q.give)) { toast('광석이 부족해요: ' + ugCostText(q.give)); return false; }
  st.done[i] = 1;
  R.bench.pts += q.scrap;
  f9put(q.item, 1);
  if (q.dia) { const v = addDia(q.dia); R.st.dia += v; }
  ugm().orders++;
  lvAddXp(7);
  sfx(760, .15);
  toast('📦 납품 완료: ⚙️ +' + q.scrap + ' · ' + IT[q.item].em + ' ' + IT[q.item].n);
  return true;
}
const UG_TABS = [['go', '⛏️ 갱도'], ['forge', '🔨 대장간'], ['bag', '🎒 광부 가방'], ['story', '👷 할아버지']];
let ugTab = 'go';
const ugBtnHtml = (ok, attr, text) => `<button class="${ok ? 'eq' : 'dis'}" ${attr}>${text}</button>`;
const ugOreHtml = () => `<div class="stats">${Object.keys(ORES).map(k => `<span>${ORES[k].em} ${ugr().ore[k] | 0}</span>`).join('')}<span>👜 ${ugOreSum()}/${ugOreCap()}</span></div>`;
const UG_VIEW = {
  go() {
    if (UG) {
      const tr = UG_TRAITS[UG.trait];
      return row9(UG.theme.em, '지하 ' + UG.depth + '층 · ' + UG.theme.n, tr.em + ' ' + tr.n + ': ' + tr.t) +
        row9('🏮', '등불 기름 ' + Math.ceil(ugr().oil) + ' / ' + ugOilMax(), '다 닳으면 어두워지고 체력이 줄어요') +
        row9('🪜', '지상으로 돌아가기', '시작한 자리의 사다리로 가거나 귀환 밧줄을 써요');
    }
    const near = ugNearGate();
    let h = `<p style="text-align:center;font-size:12px;opacity:.85">${near ? '어느 층부터 내려갈까요? 낮과 밤은 지하에서도 흘러요' : '숲의 갱도 입구(지도의 주황 점)로 가면 내려갈 수 있어요'}</p>`;
    h += UG_CHECK.map(d => {
      const open = ugStartDepths().includes(d), th = ugTheme(d);
      return row9(open ? th.em : '🔒', '지하 ' + d + '층 · ' + th.n, open ? '여기부터 시작' : '이번 판에 ' + d + '층까지 가면 열려요', ugBtnHtml(open && near, open && near ? `data-ugo="${d}"` : '', '내려가기'));
    }).join('');
    return h + row9('📏', '이번 판 가장 깊이 ' + (ugr().rec.depth | 0) + '층', '전체 최고 ' + ugm().best + '층 · 5층마다 수정 골렘');
  },
  forge() {
    const near = ugNearForge();
    let h = ugOreHtml() + (near ? '' : '<p style="text-align:center;color:#fca5a5;font-size:12px">갱도 입구나 제작대 옆에서 쓸 수 있어요</p>');
    h += '<h3>⚒️ 강화 (이번 판)</h3>' + Object.keys(FORGE).map(id => {
      const f = FORGE[id], lv = ugLv(id), max = lv >= f.max, ok = near && !max && ugCanPay(f.cost[lv]);
      return row9(f.em, f.n + ' ' + lv + '/' + f.max, (max ? f.t(lv) : '다음: ' + f.t(lv + 1) + ' · ' + ugCostText(f.cost[lv])), ugBtnHtml(ok, ok ? `data-forge="${id}"` : '', max ? '완성' : '벼리기'));
    }).join('');
    h += '<h3>🧰 만들기</h3>' + Object.keys(UG_GOODS).map(id => {
      const g = UG_GOODS[id], ok = near && ugCanPay(g.cost) && (ugr().goods[id] | 0) < g.max;
      return row9(g.em, g.n + (g.max < 99 ? ' ×' + (ugr().goods[id] | 0) : ''), g.t + ' · ' + ugCostText(g.cost), ugBtnHtml(ok, ok ? `data-make="${id}"` : '', '만들기'));
    }).join('');
    return h;
  },
  bag() {
    const o = ugr();
    let h = ugOreHtml() + '<h3>🧰 소모품</h3>' + ['oil', 'bomb', 'rope', 'tonic'].map(id => {
      const g = UG_GOODS[id], ok = (o.goods[id] | 0) > 0 && (UG || id === 'oil' || id === 'tonic');
      return row9(g.em, g.n + ' ×' + (o.goods[id] | 0), g.t, ugBtnHtml(ok, ok ? `data-use="${id}"` : '', '쓰기'));
    }).join('');
    h += '<h3>🏺 지닌 유물 ' + o.relics.length + '/' + UG_RELIC_MAX + '</h3>';
    h += o.relics.length ? o.relics.map(id => row9(RELICS[id].em, RELICS[id].n, RELICS[id].t)).join('') : row9('❔', '유물이 없어요', '지하의 보라색 상자에서 찾아요');
    if (o.offer) h += '<button class="btn p" id="ugPending">🏺 고르지 않은 유물 보기</button>';
    return h;
  },
  story() {
    const near = ugNearGate(), q = ugStoryNow(), st = ugOrderState();
    let h = q ? row9('👷', (ugr().step + 1) + '. ' + q.title + ' (' + ugStoryProg(q) + '/' + q.n + ')', '"' + q.say + '"<br>보상: ' + ugRewardText(q.rew), ugBtnHtml(near && ugStoryReady(), near && ugStoryReady() ? 'data-story="1"' : '', '받기'))
      : row9('👷', '이야기를 모두 들었어요', '"자네 덕분에 갱도가 다시 살아났네."');
    h += '<h3>📦 오늘의 광석 납품</h3>' + ugOrders(R.seed, R.night).map(i => {
      const d = UG_ORDERS[i], done = st.done[i], ok = near && !done && ugCanPay(d.give);
      return row9(done ? '✅' : IT[d.item].em, ugCostText(d.give), '보상: ⚙️' + d.scrap + ' + ' + IT[d.item].n + (d.dia ? ' + 💎' + d.dia : ''), ugBtnHtml(ok, ok ? `data-order="${i}"` : '', done ? '완료' : '납품'));
    }).join('');
    return h + (near ? '' : '<p style="text-align:center;font-size:12px;opacity:.75">갱도 입구에서 할아버지와 이야기해요</p>');
  }
};
function ugOpen(tab) {
  if (!R || !R.alive) return;
  closeAll();
  ugTab = tab || ugTab;
  showInfo(`<h2>⛏️ 광부 수첩</h2><div class="tabs">${UG_TABS.map(([k, n]) => `<button data-ut="${k}" class="${k === ugTab ? 'on' : ''}">${n}</button>`).join('')}</div>${UG_VIEW[ugTab]()}<button class="btn" id="ugClose">닫기</button>`);
  const q = s => $('infoCard').querySelectorAll(s);
  const act = (attr, fn) => q('[data-' + attr + ']').forEach(b => { b.onclick = () => { const v = b.getAttribute('data-' + attr); fn(v); ugOpen(); }; });
  q('[data-ut]').forEach(b => { b.onclick = () => ugOpen(b.dataset.ut); });
  q('[data-ugo]').forEach(b => { b.onclick = () => ugEnter(+b.dataset.ugo); });
  q('[data-use]').forEach(b => { b.onclick = () => { closeAll(); ugUse(b.dataset.use); }; });
  act('forge', ugForge);
  act('make', ugMake);
  q('[data-story]').forEach(b => { b.onclick = () => { const now = ugStoryNow(); if (ugStoryClaim() && !now.rew.relic) ugOpen(); }; });
  act('order', v => ugDeliver(+v));
  q('#ugPending').forEach(b => { b.onclick = () => ugOffer(); });
  $('ugClose').onclick = () => closeAll();
}

/* ---------------- 지하 화면: 기름 막대 · 보조 버튼 · 지도 ---------------- */
const ugBtn = document.createElement('button');
ugBtn.id = 'bMine';
ugBtn.textContent = '⛏️ 광산';
$('bar').appendChild(ugBtn);
ugBtn.onclick = () => ugOpen(UG ? 'bag' : undefined);
const ugChip = document.createElement('div');
ugChip.className = 'chip';
ugChip.id = 'ugChip';
ugChip.innerHTML = '<span></span><div class="bar"><i></i><b></b></div><small></small>';
$('hud').insertBefore(ugChip, $('hand'));
const ugBombBtn = f9button('cBomb', () => ugUse('bomb'));
const ugOilBtn = f9button('cOil', () => ugUse('oil'));
let ugSig = '';
function ugButtons() {
  const o = UG && R && R.alive ? ugr() : null;
  const sig = o ? (o.goods.bomb | 0) + ':' + (o.goods.oil | 0) : '';
  if (sig === ugSig) return;
  ugSig = sig;
  ugBombBtn.style.display = ugOilBtn.style.display = o ? 'block' : 'none';
  if (!o) return;
  ugBombBtn.innerHTML = '🧨<b>' + (o.goods.bomb | 0) + '</b>';
  ugOilBtn.innerHTML = '🫙<b>' + (o.goods.oil | 0) + '</b>';
}
function ugShowHud(on) {
  ugChip.style.display = on ? 'block' : 'none';
  wxChip.style.display = on ? 'none' : '';
  ugSig = '?';
  ugButtons();
}
let ugHudSig = '';
function ugHud() {
  const o = ugr(), sig = UG.depth + ':' + Math.ceil(o.oil) + ':' + ugOreSum() + ':' + UG.down.locked + ':' + o.relics.join();
  ugButtons();
  if (sig === ugHudSig && ugChip.firstElementChild.textContent) return;
  ugHudSig = sig;
  ugChip.firstElementChild.textContent = UG.theme.em + ' 지하 ' + UG.depth + '층' + (UG.down.locked ? ' 🔒' : '');
  const bar = ugChip.querySelector('.bar');
  bar.firstElementChild.style.width = clamp(o.oil / ugOilMax() * 100, 0, 100) + '%';
  bar.lastElementChild.textContent = '🏮 기름 ' + Math.ceil(o.oil);
  ugChip.lastElementChild.textContent = '👜 ' + ugOreSum() + '/' + ugOreCap() + ' ' + o.relics.map(id => RELICS[id].em).join('');
}
const _ugHudBase = updateHud;
updateHud = function (force) {
  _ugHudBase(force);
  if (!R || !UG) return;
  ugHud();
  $('mini').style.display = 'block';
};
const _ugMini = drawMini;
drawMini = function () {
  if (!UG) return _ugMini();
  const s = 130 / UG_N, all = ugHas('compass');
  mctx.clearRect(0, 0, 130, 130);
  mctx.fillStyle = '#0a0705';
  mctx.fillRect(0, 0, 130, 130);
  for (let j = 0; j < UG_N; j++) for (let i = 0; i < UG_N; i++) {
    const k = ugIdx(i, j);
    if (!UG.open[k] || !(all || UG.seen[k])) continue;
    mctx.fillStyle = '#57534e';
    mctx.fillRect(i * s, j * s, s + .5, s + .5);
  }
  const px = x => (x - UG_X + UG_HALF) / (UG_N * UG_C) * 130, pz = z => (z + UG_HALF) / (UG_N * UG_C) * 130;
  const dot = (x, z, col, r) => { if (!all && !UG.seen[ugIdx(ugColOf(x), ugRowOf(z))]) return; mctx.fillStyle = col; mctx.fillRect(px(x) - r, pz(z) - r, r * 2, r * 2); };
  UG.ores.forEach(r => { if (r.hp > 0) dot(r.x, r.z, ORES[r.type].col, 1.3); });
  UG.chests.forEach(c => { if (!c.open) dot(c.x, c.z, '#a78bfa', 3); });
  UG.events.forEach(e => { if (!e.done) dot(e.x, e.z, '#fef08a', 2.5); });
  UG.barrels.forEach(b => { if (b.g.visible) dot(b.x, b.z, '#fb923c', 2); });
  dot(UG.up.x, UG.up.z, '#fde68a', 3);
  dot(UG.down.x, UG.down.z, UG.down.locked ? '#f87171' : '#4ade80', 3.5);
  mctx.fillStyle = '#fff';
  mctx.beginPath(); mctx.arc(px(P.x), pz(P.z), 3, 0, 6.28); mctx.fill();
};
F9_CTX.push(L => {
  if (!UG) {
    if (ugNearGate() && dist2(P.x, P.z, ugEntrance.x, ugEntrance.z) < 4.2) {
      L.unshift({ id: 'ugtalk' + ugStoryReady(), t: ugStoryReady() ? '👷 이야기 보상 받기' : '👷 할아버지 · 대장간', fn: () => ugOpen(ugStoryReady() ? 'story' : 'forge'), c: 'b2' });
      L.unshift({ id: 'uggo', t: '⛏️ 갱도로 내려가기', fn: () => (ugStartDepths().length > 1 ? ugOpen('go') : ugEnter(1)) });
    }
    return;
  }
  if (dist2(P.x, P.z, UG.up.x, UG.up.z) < 2.4) L.push({ id: 'ugup', t: '⬆️ 지상으로 올라가기', fn: ugClimb, c: 'b2' });
  if (dist2(P.x, P.z, UG.down.x, UG.down.z) < 2.6) L.unshift({ id: 'ugdn' + UG.down.locked, t: UG.down.locked ? '🔒 골렘이 지키는 사다리' : '⬇️ 지하 ' + (UG.depth + 1) + '층으로', fn: ugDescend });
  const c = UG.chests.find(x => !x.open && dist2(x.x, x.z, P.x, P.z) < 2.6);
  if (c) L.unshift({ id: 'ugchest', t: '🏺 유물 상자 열기', fn: () => ugOpenChest(c) });
  const e = UG.events.find(x => !x.done && dist2(x.x, x.z, P.x, P.z) < 2.8);
  if (e) L.unshift({ id: 'ugev' + e.id, t: UG_EVENTS[e.id].em + ' ' + UG_EVENTS[e.id].n, fn: () => ugEventView(e), c: 'b3' });
  const b = UG.barrels.find(x => x.g.visible && dist2(x.x, x.z, P.x, P.z) < 2.4);
  if (b) L.push({ id: 'ugoil', t: '🛢️ 등불에 기름 붓기', fn: () => { if (!b.g.visible) return; b.g.visible = false; ugr().oil = Math.min(ugOilMax(), ugr().oil + 70); sfx(640, .15, 'sine', .05); toast('🏮 기름 +70'); updateHud(true); }, c: 'b3' });
  if (ugr().oil < ugOilMax() - 35 && R.bag.includes('coal')) L.push({ id: 'ugcoal', t: '⚫ 석탄으로 등불 지피기', fn: () => { if (!bagTake('coal')) return; ugr().oil = Math.min(ugOilMax(), ugr().oil + 35); sfx(300, .2); toast('🏮 기름 +35'); updateHud(true); } });
});
F9_MAP.push(dot => { if (ugEntrance) dot(ugEntrance.x, ugEntrance.z, '#f97316', 3.5); });
addEventListener('keydown', e => {
  if (e.repeat || !R || !R.alive || anyPanel()) return;
  if (e.code === 'KeyT') ugUse('bomb');
  if (e.code === 'KeyY') ugUse('oil');
  if (e.code === 'KeyU') ugOpen();
});
let ugBadgeT = 0;
F9_TICK.push(dt => {
  ugBadgeT -= dt;
  if (ugBadgeT > 0) return;
  ugBadgeT = 1;
  ugBtn.textContent = ugStoryReady() || ugr().offer ? '⛏️ 광산 🔴' : '⛏️ 광산';
});
XH.start.push(() => { ugShowHud(false); ugHudSig = ''; });
const _ugLobby = showLobby;
showLobby = function () {
  _ugLobby();
  ugShowHud(false);
};

/* =====================================================================
   📕 로비 '폐광 기록': 광석·유물 도감과 영구 광부 상점 · 업적
   ===================================================================== */
const UG_DEPTH_REW = [
  { n: 3, dia: 6 }, { n: 5, dia: 10 }, { n: 8, dia: 14 }, { n: 10, dia: 18, totem: 1 }, { n: 15, dia: 30, totem: 1 }, { n: 20, dia: 50, totem: 2 }
];
const ugDepthReady = r => ugm().best >= r.n && !ugm().claim[r.n];
function ugDepthClaim(n) {
  const r = UG_DEPTH_REW.find(x => x.n === n);
  if (!r || !ugDepthReady(r)) return false;
  ugm().claim[n] = 1;
  xGive(r.dia, r.totem || 0);
  toast('📕 ' + n + '층 도달 보상! ' + xRewardText(r.dia, r.totem || 0));
  return true;
}
function ugBuyPerk(id) {
  const p = UG_PERKS[id];
  if (!p) return false;
  const lv = ugPerk(id);
  if (lv >= p.cost.length) return false;
  if (S.dia < p.cost[lv]) { toast('💎 다이아가 부족해요 (' + p.cost[lv] + ' 필요)'); return false; }
  S.dia -= p.cost[lv];
  ugm().perk[id] = lv + 1;
  sfx(900, .2);
  toast(p.em + ' ' + p.n + ' ' + (lv + 1) + '단계! 새 게임부터 확실하게 적용돼요');
  saveNow();
  return true;
}
MORE.push({
  id: 'ug', em: '📕', n: '폐광 기록', d: '깊이 · 광석 · 유물 · 광부 상점',
  badge: () => UG_DEPTH_REW.some(ugDepthReady),
  html() {
    const m = ugm();
    let h = `<div class="stats"><span>📏 최고 ${m.best}층</span><span>💎 골렘 ${m.golem}</span><span>🚪 탐험 ${m.visits}</span><span>📦 납품 ${m.orders}</span><span>📖 이야기 ${m.story}/${UG_STORY.length}</span></div><h3>📏 깊이 보상</h3>`;
    h += UG_DEPTH_REW.map(r => row9(m.claim[r.n] ? '✅' : m.best >= r.n ? '🎁' : '🔒', '지하 ' + r.n + '층 도달', xRewardText(r.dia, r.totem || 0), ugDepthReady(r) ? `<button class="eq" data-ugd="${r.n}">받기</button>` : '')).join('');
    h += '<h3>🛒 광부 상점 (영구 · 💎)</h3>' + Object.keys(UG_PERKS).map(id => {
      const p = UG_PERKS[id], lv = ugPerk(id), max = lv >= p.cost.length;
      return row9(p.em, p.n + ' ' + lv + '/' + p.cost.length, max ? p.t(lv) : '다음: ' + p.t(lv + 1), max ? '<button class="dis">완성</button>' : `<button class="${S.dia >= p.cost[lv] ? 'rb' : 'dis'}" data-ugp="${id}">💎 ${p.cost[lv]}</button>`);
    }).join('');
    h += '<h3>⛏️ 광석 도감</h3><div class="grid">' + Object.keys(ORES).map(k => `<div class="cls" style="opacity:${m.ore[k] ? 1 : .4}"><div class="e">${m.ore[k] ? ORES[k].em : '❔'}</div><b>${m.ore[k] ? ORES[k].n : '???'}</b>지하 ${ORES[k].min}층부터<br>${fmt(m.ore[k] | 0)}개</div>`).join('') + '</div>';
    h += '<h3>🏺 유물 도감 ' + Object.keys(RELICS).filter(k => m.relics[k]).length + '/' + Object.keys(RELICS).length + '</h3><div class="grid">' + Object.keys(RELICS).map(k => `<div class="cls" style="opacity:${m.relics[k] ? 1 : .4}"><div class="e">${m.relics[k] ? RELICS[k].em : '❔'}</div><b>${m.relics[k] ? RELICS[k].n : '???'}</b>${m.relics[k] ? RELICS[k].t : '아직 못 찾았어요'}</div>`).join('') + '</div>';
    h += '<h3>🪨 갱도 안내</h3>' + UG_THEMES.map(t => row9(t.em, '지하 ' + t.from + '층부터 · ' + t.n, [...new Set(t.mobs)].map(k => MOB[k].n).join(' · '))).join('');
    return h;
  },
  bind(q) {
    q('[data-ugd]').forEach(b => { b.onclick = () => { ugDepthClaim(+b.dataset.ugd); renderLobby(); }; });
    q('[data-ugp]').forEach(b => { b.onclick = () => { ugBuyPerk(b.dataset.ugp); renderLobby(); }; });
  }
});
ACH_LIST.push(
  { id: 'ug1', em: '⛏️', n: '지하의 문', d: '갱도에 처음 들어가기', v: () => ugm().visits, g: 1, dia: 4 },
  { id: 'ug5', em: '📏', n: '깊은 숨', d: '지하 5층 도달', v: () => ugm().best, g: 5, dia: 10 },
  { id: 'ug12', em: '🌋', n: '심장부 도달', d: '지하 12층 도달', v: () => ugm().best, g: 12, dia: 30, totem: 1 },
  { id: 'ugore', em: '🟤', n: '부지런한 광부', d: '광석 200개 모으기', v: () => f9sum(ugm().ore), g: 200, dia: 18 },
  { id: 'ugkind', em: '💎', n: '광석 수집가', d: '다섯 가지 광석 모두 캐기', v: () => Object.keys(ORES).filter(k => ugm().ore[k]).length, g: 5, dia: 20 },
  { id: 'uggo', em: '🗿', n: '골렘 사냥꾼', d: '수정 골렘 3번 쓰러뜨리기', v: () => ugm().golem, g: 3, dia: 25 },
  { id: 'ugrel', em: '🏺', n: '유물 학자', d: '유물 10종 찾기', v: () => Object.keys(RELICS).filter(k => ugm().relics[k]).length, g: 10, dia: 25 },
  { id: 'ugbomb', em: '🧨', n: '발파 기술자', d: '폭약 20번 사용', v: () => ugm().bombs, g: 20, dia: 12 },
  { id: 'ugord', em: '📦', n: '믿음직한 납품', d: '광석 의뢰 12번 납품', v: () => ugm().orders, g: 12, dia: 15 },
  { id: 'ugtale', em: '📖', n: '할아버지의 마지막 이야기', d: '광부 이야기를 끝까지', v: () => ugm().story, g: UG_STORY.length, dia: 35, totem: 1 }
);
MORE.find(x => x.id === 'ach').d = ACH_LIST.length + '가지 목표 · 보상';
QUIZ.push(
  ['지하 폐광에서 광석을 캐려면?', ['도끼로 두드려요', '낚싯대를 써요', '횃불을 던져요', '손으로 파요'], 0, '광맥 가까이에서 공격 버튼을 누르면 도끼로 캐요.'],
  ['수정 골렘은 몇 층마다 나올까요?', ['2층', '3층', '5층', '9층'], 2, '5의 배수 층에서 사다리를 지켜요.'],
  ['등불 기름이 다 떨어지면?', ['어두워지고 다쳐요', '지상으로 돌아가요', '광석이 사라져요', '아무 일 없어요'], 0, '기름병·기름통·석탄으로 채워요.'],
  ['광부 망령에게 잘 통하는 것은?', ['손전등', '당근', '미끼', '침대'], 0, '손전등 빛을 비추면 피해를 받아요.']
);
TIPS.push(
  '갱도에 가기 전에 석탄을 챙기면 등불 기름 대신 쓸 수 있어요.',
  '가시 함정은 올라오기 직전에 끝이 살짝 보여요. 그때 기다려요.',
  '폭약은 광맥 여러 개를 한 번에 부술 수 있어요.',
  '위험하면 귀환 밧줄을 써요. 광석을 하나도 잃지 않아요.'
);

/* =====================================================================
   🌿 자연 탐험 공통: 판 안 상태(R.wild) · 계정 기록(S.x.wild)
   - 채집 · 요리 · 곤충 채집 · 보물지도가 함께 써요
   - 예전 저장이나 망가진 칸은 빈 값으로 되돌려요
   ===================================================================== */
const { FORAGE, DISHES, MEALS, BUGS, BUGSWAPS, TREASURES } = D;
const WD_JAR = 20, WD_PIECES = 3, WD_DIG_MAX = 3;
const wdObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
function wdr() {
  if (!wdObj(R.wild)) R.wild = {};
  const o = R.wild;
  if (!wdObj(o.picked)) o.picked = {};
  if (!wdObj(o.jar)) o.jar = {};
  for (const k in o.jar) if (!BUGS[k] || !(o.jar[k] > 0)) delete o.jar[k];
  if (!wdObj(o.known)) o.known = {};
  if (o.meal && (!MEALS[o.meal.id] || !Number.isFinite(o.meal.end))) o.meal = null;
  if (!o.meal) o.meal = null;
  o.pieces = clamp(o.pieces | 0, 0, 9);
  o.digs = Math.max(0, o.digs | 0);
  o.starNight = o.starNight | 0;
  if (o.map && (!TREASURES[o.map.kind] || !Number.isFinite(o.map.x) || !Number.isFinite(o.map.z))) o.map = null;
  if (!o.map) o.map = null;
  o.lure = Number.isFinite(o.lure) ? o.lure : 0;
  return o;
}
function wdm() {
  const m = xs('wild', { bug: {}, donated: {}, forage: {}, dish: {}, found: {}, perfect: 0, digs: 0, claim: {} });
  m.perfect = Math.max(0, m.perfect | 0);
  m.digs = Math.max(0, m.digs | 0);
  return m;
}
const wdKinds = rec => Object.keys(rec).filter(k => rec[k] > 0).length;
const wdSum = rec => Object.keys(rec).reduce((a, k) => a + (rec[k] | 0), 0);
const wdMealOn = id => !!(R && R.wild && R.wild.meal && R.wild.meal.id === id && R.clock < R.wild.meal.end);
// 주머니에 들어온 재료를 기억해서 요리법을 알려 줘요 (낚시 · 농사 · 줍기 어디서 얻어도)
const WD_INGREDIENTS = [...new Set(DISHES.reduce((a, d) => a.concat(Object.keys(d.need)), []))];
function wdKnows(d) { return Object.keys(d.need).every(k => wdm().found[k]); }
function wdNotice() {
  const m = wdm();
  let fresh = null;
  for (const k of R.bag) {
    if (m.found[k] || !WD_INGREDIENTS.includes(k)) continue;
    const before = DISHES.filter(wdKnows).length;
    m.found[k] = 1;
    const now = DISHES.filter(wdKnows);
    if (now.length > before) fresh = now.find(d => d.need[k]);
  }
  if (fresh) toast('📖 새 요리법을 알았어요: ' + IT[fresh.id].em + ' ' + IT[fresh.id].n, 3000);
}

/* =====================================================================
   🍄 채집: 숲 곳곳의 버섯 · 밤 · 산마늘 · 벌집. 며칠 지나면 다시 나요
   - 자리는 숲 씨앗으로 정해서 같은 방 사람들은 같은 곳에서 찾아요
   ===================================================================== */
let WDF = [];
const wdLeafGeo = new THREE.ConeGeometry(.16, .9, 4);
function wdForageMesh(kind, rng) {
  const f = FORAGE[kind], g = new THREE.Group();
  const col = mat(f.col), stem = mat('#f1e7d0'), wood = mat('#6b4423');
  if (f.look === 'cap' || f.look === 'dots' || f.look === 'glow') {
    const capMat = f.look === 'glow' ? basic(0x5eead4) : col;
    for (let i = 0; i < 3; i++) {
      const s = .7 + rng() * .5, x = (i - 1) * .42 + rng() * .15, z = rng() * .4 - .2;
      mesh(CYL, stem, .14 * s, .4 * s, .14 * s, x, .2 * s, z, g);
      mesh(CON, capMat, .55 * s, .28 * s, .55 * s, x, .5 * s, z, g);
      if (f.look === 'dots') mesh(SPH, stem, .09, .09, .09, x + .08, .56 * s, z + .13, g);
    }
  } else if (f.look === 'burr') {
    for (let i = 0; i < 4; i++) {
      const b = mesh(itemGeo.rock, col, .55, .45, .55, rng() * 1.1 - .55, .18, rng() * 1.1 - .55, g);
      b.rotation.set(rng() * 3, rng() * 3, 0);
    }
    mesh(SPH, mat('#7c2d12'), .26, .22, .26, 0, .34, 0, g);
  } else if (f.look === 'pile') {
    for (let i = 0; i < 7; i++) mesh(SPH, col, .2, .26, .2, rng() * .9 - .45, .13, rng() * .9 - .45, g);
    mesh(SPH, wood, .22, .1, .22, 0, .3, 0, g);
  } else if (f.look === 'leaf') {
    for (let i = 0; i < 6; i++) {
      const leaf = mesh(wdLeafGeo, col, 1, .7 + rng() * .5, .4, rng() * .6 - .3, .35, rng() * .6 - .3, g);
      leaf.rotation.set(rng() * .7 - .35, rng() * 6, rng() * .7 - .35);
    }
  } else if (f.look === 'hive') {
    mesh(CYL, wood, .75, 1.3, .75, 0, .65, 0, g);
    for (let i = 0; i < 3; i++) mesh(SPH, col, .85 - i * .18, .3, .85 - i * .18, 0, 1.4 + i * .22, 0, g);
    mesh(BOX, basic(0x1c1917), .18, .18, .06, 0, 1.45, .43, g);
  }
  return g;
}
F9_BUILD.push(() => {
  const o = wdr();
  const rng = mulberry((R.seed ^ 0x2b71c3) >>> 0);
  WDF = [];
  Object.keys(FORAGE).forEach(kind => {
    const f = FORAGE[kind];
    for (let i = 0; i < f.cnt; i++) {
      let x = f.near, z = 0;
      for (let t = 0; t < 12; t++) {
        const a = rng() * 6.2832, r = f.near + rng() * (f.far - f.near);
        x = Math.cos(a) * r; z = Math.sin(a) * r;
        if (!W.kids.some(k => dist2(k.hx, k.hz, x, z) < 9) && !WDF.some(s => dist2(s.x, s.z, x, z) < 5)) break;
      }
      const g = wdForageMesh(kind, rng);
      g.position.set(x, 0, z);
      FX9.root.add(g);
      WDF.push({ id: kind + i, kind, x, z, g });
    }
  });
  for (const id in o.picked) if (!WDF.some(s => s.id === id)) delete o.picked[id];
  wdForageShow();
});
function wdRegrow(f) { return Math.max(1, f.regrow - (wxId() === 'rain' || wxId() === 'storm' ? 1 : 0)); }
function wdReady(s) {
  const f = FORAGE[s.kind], day = wdr().picked[s.id];
  if (f.dark && !(isNight() || wxId() === 'mist')) return false;
  return day === undefined || R.night - day >= wdRegrow(f);
}
function wdForageShow() {
  for (const s of WDF) s.g.visible = dist2(s.x, s.z, P.x, P.z) < 85 && wdReady(s);
}
function wdPick(s) {
  if (!R || !R.alive || !wdReady(s)) return false;
  const f = FORAGE[s.kind], o = wdr();
  if (R.bag.length >= sackCap()) { toast('🎒 주머니가 가득 찼어요'); return false; }
  let n = ri(f.n0, f.n1) + (wdMealOn('keen') ? 1 : 0);
  n = Math.min(n, sackCap() - R.bag.length);
  o.picked[s.id] = R.night;
  s.g.visible = false;
  for (let i = 0; i < n; i++) R.bag.push(f.item);
  wdm().forage[s.kind] = (wdm().forage[s.kind] | 0) + n;
  sfx(760, .07); setTimeout(() => sfx(940, .07), 70);
  let msg = IT[f.item].em + ' ' + IT[f.item].n + ' +' + n;
  if (f.sting && Math.random() < f.sting) {
    if (R.bag.includes('mint')) msg += ' · 박하향 덕분에 벌이 얌전해요';
    else { hurtPlayer(8, '화난 벌'); msg += ' · 🐝 벌에게 쏘였어요! (박하를 지니면 안 쏘여요)'; }
  }
  if (s.kind === 'toadstool') msg += ' · 먹지는 말고 곤충 미끼로 써요';
  if (Math.random() < .035 && wdAddPiece()) msg += ' · 🧩 지도 조각 발견!';
  toast(msg, 2600);
  wdNotice();
  wdGoalPing();
  updateHud(true);
  return true;
}
F9_CTX.push(L => {
  if (UG) return;
  const s = WDF.find(w => dist2(w.x, w.z, P.x, P.z) < 2.4 && wdReady(w));
  if (s) L.push({ id: 'fg' + s.id, t: IT[FORAGE[s.kind].item].em + ' ' + FORAGE[s.kind].n + ' 채집', fn: () => wdPick(s), c: 'b3' });
});
F9_MAP.push(dot => {
  if (!wdMealOn('keen')) return;
  for (const s of WDF) if (dist2(s.x, s.z, P.x, P.z) < 70 && wdReady(s)) dot(s.x, s.z, FORAGE[s.kind].col, 1.5);
});
/* =====================================================================
   🍳 야영 요리: 모닥불이나 요리 솥에서 재료를 넣고 박자에 맞춰 저어요
   - 세 번 모두 초록 칸에서 저으면 '대성공' 으로 한 그릇이 더 나와요
   - 요리를 먹으면 한 가지 요리 효과가 생겨요 (새로 먹으면 바뀌어요)
   ===================================================================== */
const COOK = { dish: null, pos: 0, dir: 1, zone: .5, width: .24, tries: 0, hits: 0 };
function wdAtStove() {
  if (!R || !R.alive || UG) return false;
  if (Math.hypot(P.x, P.z) < 4.8 && fireLit()) return true;
  return !!W && W.placed.some(o => o.p.k === 'pot' && dist2(o.p.x, o.p.z, P.x, P.z) < 3);
}
function wdCanCook(d) { return wdKnows(d) && f9haveAll(d.need); }
function wdCookStart(id) {
  const d = DISHES.find(x => x.id === id);
  if (!d || !R || !R.alive) return false;
  if (!wdAtStove()) { toast('🔥 불 붙은 모닥불이나 요리 솥 가까이에서 만들어요'); return false; }
  if (!wdCanCook(d)) { toast('재료가 필요해요: ' + f9needText(d.need)); return false; }
  Object.assign(COOK, { dish: d, pos: 0, dir: 1, tries: 0, hits: 0 });
  wdCookZone();
  wdCookView();
  return true;
}
function wdCookZone() {
  COOK.width = Math.max(.16, .28 - COOK.tries * .04);
  COOK.zone = rnd(.05, .95 - COOK.width);
}
const wdCookStars = () => '⭐'.repeat(COOK.hits) + '▫️'.repeat(COOK.tries - COOK.hits) + '⚪'.repeat(3 - COOK.tries);
function wdCookView() {
  const d = COOK.dish;
  showInfo(`<h2>${IT[d.id].em} ${IT[d.id].n} 요리 중</h2>
    <p style="text-align:center;font-size:13px">흰 막대가 초록 칸에 왔을 때 저어요! (${COOK.tries}/3)</p>
    <div id="wdBar" style="position:relative;height:30px;background:#0008;border-radius:15px;overflow:hidden">
      <i style="position:absolute;top:0;bottom:0;background:#22c55e;left:${COOK.zone * 100}%;width:${COOK.width * 100}%"></i>
      <b id="wdMark" style="position:absolute;top:0;bottom:0;width:7px;margin-left:-3px;background:#fff;left:${COOK.pos * 100}%"></b>
    </div>
    <p style="text-align:center;font-size:20px">${wdCookStars()}</p>
    <button class="btn y" id="wdStir">🥄 젓기</button><button class="btn" id="wdQuit">그만두기 (재료는 그대로)</button>`);
  $('wdStir').onpointerdown = e => { e.preventDefault(); wdStir(); };
  $('wdStir').onclick = e => { if (e.detail === 0) wdStir(); };
  $('wdQuit').onclick = () => { COOK.dish = null; closeAll(); };
}
function wdCookTick(dt) {
  if (!COOK.dish) return;
  const mark = $('wdMark');
  if (!mark || !$('ovInfo').classList.contains('on')) { COOK.dish = null; return; }
  COOK.pos += COOK.dir * dt * (.75 + COOK.tries * .18);
  if (COOK.pos >= 1) { COOK.pos = 1; COOK.dir = -1; }
  if (COOK.pos <= 0) { COOK.pos = 0; COOK.dir = 1; }
  mark.style.left = COOK.pos * 100 + '%';
}
function wdStir() {
  if (!COOK.dish || COOK.tries >= 3) return false;
  const hit = COOK.pos >= COOK.zone && COOK.pos <= COOK.zone + COOK.width;
  COOK.tries++;
  if (hit) COOK.hits++;
  sfx(hit ? 880 : 220, .1, hit ? 'sine' : 'square', .05);
  if (COOK.tries < 3) { wdCookZone(); wdCookView(); }
  else wdCookFinish();
  return hit;
}
function wdCookFinish() {
  const d = COOK.dish;
  COOK.dish = null;
  if (!d || !f9haveAll(d.need)) { closeAll(); return false; }
  f9takeAll(d.need);
  const perfect = COOK.hits === 3, num = perfect ? 2 : 1, m = wdm();
  f9put(d.id, num);
  m.dish[d.id] = (m.dish[d.id] | 0) + 1;
  if (perfect) m.perfect++;
  closeAll();
  banner(perfect ? '🌟 요리 대성공!' : IT[d.id].em + ' 요리 완성', perfect ? '#fde047' : '#fff');
  toast(IT[d.id].em + ' ' + IT[d.id].n + ' ×' + num + ' · 먹으면 ' + MEALS[IT[d.id].dish].em + MEALS[IT[d.id].dish].n, 3200);
  sfx(660, .15); setTimeout(() => sfx(990, .2), 120);
  wdGoalPing();
  saveNow();
  return true;
}
function wdGiveMeal(id) {
  const meal = MEALS[id];
  if (!meal) return;
  wdr().meal = { id, end: R.clock + meal.sec * (cls() === 'cook' ? 1.3 : 1) };
  banner(meal.em + ' ' + meal.n, '#fed7aa');
  toast(meal.t, 3000);
}
const _wdUse = useItem;
useItem = function (k) {
  const d = IT[k], had = !!R && R.bag.indexOf(k) >= 0;
  _wdUse(k);
  if (d && had && R && R.alive && d.dish) wdGiveMeal(d.dish);
};
const _wdTags = itemTags;
itemTags = function (d) {
  const extra = d.dish ? MEALS[d.dish].em + ' ' + MEALS[d.dish].t : d.lure ? '🥅 곤충 미끼로 쓸 수 있어요' : '';
  return [_wdTags(d), extra].filter(Boolean).join(' · ');
};
const _wdDmg = dmgMul;
dmgMul = function () { return _wdDmg() * (wdMealOn('might') ? 1.2 : 1); };
const _wdHurt = hurtPlayer;
hurtPlayer = function (dmg, src) { _wdHurt(dmg * (wdMealOn('tough') ? .82 : 1), src); };
const _wdSurv = updateSurvival;
updateSurvival = function (dt) {
  const hunger = R.hunger, stam = R.stam, bat = R.bat, hp = R.hp;
  _wdSurv(dt);
  if (!R || !R.alive || !R.wild || !R.wild.meal) return;
  if (wdMealOn('full') && R.hunger < hunger) R.hunger = hunger - (hunger - R.hunger) * .5;
  if (wdMealOn('breath') && R.stam > stam) R.stam = Math.min(cls() === 'ranger' ? 150 : 100, R.stam + (R.stam - stam) * .8);
  if (wdMealOn('light') && R.flash && R.bat < bat) R.bat = bat;
  if (wdMealOn('warm')) {
    // 한파에 떨며 잃는 체력(날씨 규칙과 같은 조건)을 돌려줘요
    if (wx().cold && !f9has('coat') && Math.hypot(P.x, P.z) > safeR() + 12 && R.hp > 15 && R.hp < hp) R.hp = Math.min(R.maxHp, R.hp + 1.1 * dt);
    R.hp = Math.min(R.maxHp, R.hp + .9 * dt);
  }
  if (R.clock >= R.wild.meal.end) { R.wild.meal = null; toast('요리 효과가 끝났어요'); }
};
const _wdMove = updatePlayer;
updatePlayer = function (dt) {
  const x = P.x, z = P.z;
  _wdMove(dt);
  if (!R || !P.moving || !wdMealOn('swift')) return;
  P.x = x + (P.x - x) * 1.12;
  P.z = z + (P.z - z) * 1.12;
  collide(P, .45);
  avatar.position.set(P.x, P.y, P.z);
};
F9_CTX.push(L => {
  if (!wdAtStove()) return;
  const n = DISHES.filter(wdCanCook).length;
  if (n) L.push({ id: 'wdcook' + n, t: '🍳 야영 요리 (' + n + '가지 가능)', fn: () => openNature('cook') });
});
/* =====================================================================
   🦋 곤충 채집: 채집망을 만들면 낮밤 · 날씨 · 구역마다 다른 곤충을 잡아요
   - 달리면 달아나요. 살금살금 다가가면 놓치지 않아요
   - 캠프의 곤충 박사에게 처음 보여 주면 다이아, 병 속 곤충은 물건과 바꿔요
   ===================================================================== */
const WD_STAND = { x: -1.5, z: -9.5 };
const WD_BUG_MAX = 6, WD_CATCH_R = 2.7;
let WDB = [], wdSpawnT = 0;
const wdWingGeo = new THREE.CircleGeometry(.24, 8).translate(.22, 0, 0).rotateX(-Math.PI / 2);
const wdBugMats = {};
function wdBugMat(k) {
  if (!wdBugMats[k]) wdBugMats[k] = new THREE.MeshBasicMaterial({ color: BUGS[k].col, side: THREE.DoubleSide });
  return wdBugMats[k];
}
function wdBugMesh(k) {
  const d = BUGS[k], g = new THREE.Group(), m = wdBugMat(k), wings = [];
  mesh(SPH, mat('#27272a'), .14, .12, .34, 0, 0, 0, g);
  if (k === 'snail') {
    mesh(SPH, m, .4, .4, .34, 0, .14, .06, g);
    mesh(BOX, mat('#f5d0a9'), .12, .09, .5, 0, -.06, -.08, g);
  } else {
    const big = d.fly >= 1 ? 1 : .6;
    for (const side9 of [-1, 1]) {
      const w = mesh(wdWingGeo, m, big, 1, big, 0, .04, 0, g);
      w.rotation.y = side9 < 0 ? Math.PI : 0;
      wings.push(w);
    }
    if (k === 'rhino' || k === 'stag') mesh(CON, m, .1, .3, .1, 0, .1, -.24, g).rotation.x = -1.2;
  }
  if (d.glow) mesh(SPH, m, .2, .2, .2, 0, 0, .18, g);
  g.userData.wings = wings;
  return g;
}
function wdBugPool(zone) {
  const phase = R.phase, now = wxId();
  return Object.keys(BUGS).filter(k => {
    const d = BUGS[k];
    return (d.when === 'any' || d.when === phase) && zone >= d.zone && (!d.only || d.only.includes(now));
  });
}
function wdBugRoll(zone, r) {
  const pool = wdBugPool(zone);
  if (!pool.length) return '';
  // 먼 구역일수록 그 구역의 귀한 곤충이 잘 나와요
  const weight = k => BUGS[k].w * (BUGS[k].zone === zone && zone > 0 ? 1.8 : 1);
  let x = (r === undefined ? Math.random() : r) * pool.reduce((a, k) => a + weight(k), 0);
  for (const k of pool) { x -= weight(k); if (x <= 0) return k; }
  return pool[pool.length - 1];
}
function wdBugAdd(k, x, z) {
  if (!BUGS[k] || !FX9) return null;
  const g = wdBugMesh(k);
  g.position.set(x, BUGS[k].fly, z);
  FX9.root.add(g);
  const b = { k, x, z, g, a: rnd(0, 6.28), t: rnd(0, 6), turn: 0, flee: 0, life: rnd(35, 60) };
  WDB.push(b);
  return b;
}
function wdBugRemove(b) {
  const i = WDB.indexOf(b);
  if (i < 0) return;
  WDB.splice(i, 1);
  if (FX9) FX9.root.remove(b.g);
}
function wdBugSpawn() {
  const lured = R.clock < wdr().lure;
  if (WDB.length >= (lured ? WD_BUG_MAX + 4 : WD_BUG_MAX)) return null;
  const a = rnd(0, 6.28), d = lured ? rnd(3, 8) : rnd(9, 26);
  const x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d;
  if (Math.hypot(x, z) > Math.min(285, fogR - 3)) return null;
  const k = wdBugRoll(zoneOf(x, z));
  return k ? wdBugAdd(k, x, z) : null;
}
function wdBugTick(dt) {
  if (UG) { while (WDB.length) wdBugRemove(WDB[0]); return; }
  wdSpawnT -= dt;
  if (wdSpawnT <= 0) {
    wdSpawnT = R.clock < wdr().lure ? 1 : 4;
    wdBugSpawn();
  }
  const lured = R.clock < wdr().lure, calm = wdMealOn('keen');
  for (let i = WDB.length - 1; i >= 0; i--) {
    const b = WDB[i], d = BUGS[b.k], far = dist2(b.x, b.z, P.x, P.z);
    b.life -= dt;
    if (b.life <= 0 || far > 48 || (d.when !== 'any' && d.when !== R.phase)) { wdBugRemove(b); continue; }
    b.t += dt;
    b.turn -= dt;
    let spd = d.spd * .45;
    if (!calm && P.run && P.moving && far < 6) b.flee = 1.4;
    if (b.flee > 0) {
      b.flee -= dt;
      b.a = Math.atan2(b.z - P.z, b.x - P.x);
      spd = d.spd * 1.5;
    } else if (b.turn <= 0) {
      b.turn = rnd(.6, 2.2);
      b.a = lured && far > 2.5 ? Math.atan2(P.z - b.z, P.x - b.x) + rnd(-.5, .5) : b.a + rnd(-2, 2);
    }
    b.x += Math.cos(b.a) * spd * dt;
    b.z += Math.sin(b.a) * spd * dt;
    const bob = d.hop ? Math.abs(Math.sin(b.t * 4)) * .5 : Math.sin(b.t * 2.3) * d.fly * .2;
    b.g.position.set(b.x, Math.max(.12, d.fly + bob), b.z);
    b.g.rotation.y = -b.a - Math.PI / 2;
    const flap = Math.sin(b.t * (d.fly > 1 ? 16 : 7)) * .8;
    b.g.userData.wings.forEach((w, n) => { w.rotation.z = n ? flap : -flap; });
  }
}
const wdJarCount = () => wdSum(wdr().jar);
function wdNearBug() {
  let best = null, bd = WD_CATCH_R;
  for (const b of WDB) { const d = dist2(b.x, b.z, P.x, P.z); if (d < bd) { bd = d; best = b; } }
  return best;
}
function wdCatch(b) {
  if (!R || !R.alive || !b || !WDB.includes(b)) return false;
  if (!f9has('bugnet')) { toast('🥅 제작대에서 곤충 채집망을 먼저 만들어요'); return false; }
  if (wdJarCount() >= WD_JAR) { toast('🫙 곤충 병이 가득해요 (' + WD_JAR + '마리) · 곤충 박사에게 가요'); return false; }
  P.swing = .25;
  const rushed = P.run && P.moving && !wdMealOn('keen');
  if (rushed && Math.random() < .5) {
    b.flee = 1.8;
    sfx(200, .12, 'square', .04);
    toast('휙! 놓쳤어요. 달리지 말고 살금살금 다가가요');
    return false;
  }
  const o = wdr(), m = wdm(), d = BUGS[b.k], first = !m.bug[b.k];
  o.jar[b.k] = (o.jar[b.k] | 0) + 1;
  m.bug[b.k] = (m.bug[b.k] | 0) + 1;
  burst(b.x, d.fly, b.z, new THREE.Color(d.col).getHex(), 6, 2);
  wdBugRemove(b);
  sfx(1100, .09); setTimeout(() => sfx(1400, .12), 90);
  if (first) banner('🆕 ' + d.em + ' ' + d.n, '#bbf7d0');
  toast(d.em + ' ' + d.n + ' 잡았다! 병 ' + wdJarCount() + '/' + WD_JAR + (first ? ' · 곤충 박사에게 보여 줘요' : ''), 2400);
  wdGoalPing();
  return true;
}
function wdLure(k) {
  const d = IT[k];
  if (!R || !R.alive || !d || !d.lure || UG) return false;
  if (!bagTake(k)) return false;
  wdr().lure = R.clock + d.lure;
  wdSpawnT = 0;
  burst(P.x, .5, P.z, 0xf59e0b, 10, 2);
  toast(d.em + ' 미끼를 놓았어요! ' + d.lure + '초 동안 곤충이 모여요', 2600);
  updateHud(true);
  return true;
}
const wdNearStand = () => !UG && dist2(P.x, P.z, WD_STAND.x, WD_STAND.z) < 4.5;
function wdPending() { const o = wdr(), m = wdm(); return Object.keys(o.jar).filter(k => !m.donated[k]); }
// 처음 보여 주는 곤충만 다이아를 줘요 (계정에 한 번)
function wdDonate() {
  if (!wdNearStand()) { toast('🏕️ 캠프의 곤충 박사 가까이 가요'); return 0; }
  const list = wdPending(), m = wdm();
  if (!list.length) { toast('새로 보여 줄 곤충이 없어요'); return 0; }
  let dia = 0;
  list.forEach(k => { m.donated[k] = 1; dia += BUGS[k].dia; });
  xGive(dia, 0);
  R.st.dia += dia;
  banner('🏛️ 표본 ' + list.length + '종 등록', '#bbf7d0');
  toast('곤충 박사: "처음 보는 친구들이구나!" 💎 +' + dia, 3000);
  updateHud(true);
  return dia;
}
// 점수를 낼 때는 흔한 곤충부터 써요
function wdJarPoints() { const o = wdr(); return Object.keys(o.jar).reduce((a, k) => a + o.jar[k] * BUGS[k].pt, 0); }
function wdJarSpend(need) {
  if (wdJarPoints() < need) return false;
  const o = wdr(), keep = wdPending();
  const order = Object.keys(o.jar).sort((a, b) => (keep.includes(a) ? 1 : 0) - (keep.includes(b) ? 1 : 0) || BUGS[a].pt - BUGS[b].pt);
  let paid = 0;
  for (const k of order) {
    while (o.jar[k] > 0 && paid < need) { o.jar[k]--; paid += BUGS[k].pt; }
    if (!o.jar[k]) delete o.jar[k];
  }
  return true;
}
function wdSwap(id) {
  const s = BUGSWAPS.find(x => x.id === id);
  if (!s || !R || !R.alive) return false;
  if (!wdNearStand()) { toast('🏕️ 캠프의 곤충 박사 가까이 가요'); return false; }
  if (s.piece && !wdCanPiece()) { toast('🧩 지금은 지도 조각을 더 가질 수 없어요'); return false; }
  if (!wdJarSpend(s.pt)) { toast('곤충 점수가 모자라요 (' + wdJarPoints() + '/' + s.pt + ')'); return false; }
  if (s.item) f9put(s.item, s.num);
  if (s.seeds) for (let i = 0; i < s.seeds; i++) f9put(pick(['sdcarrot', 'sdcorn', 'sdpump', 'sdherb']), 1);
  if (s.piece) wdAddPiece();
  sfx(740, .12); setTimeout(() => sfx(990, .12), 100);
  toast(s.em + ' ' + s.n + '와(과) 바꿨어요');
  return true;
}
F9_BUILD.push(() => {
  WDB = [];
  wdSpawnT = 2;
  f9clear(WD_STAND.x, WD_STAND.z, 3);
  const g = f9group(WD_STAND.x, WD_STAND.z);
  mesh(BOX, mat('#7c5a3a'), 2.2, .18, 1, 0, .9, 0, g);
  for (const x of [-1, 1]) mesh(BOX, mat('#5b3d24'), .15, .9, .8, x * .95, .45, 0, g);
  for (let i = 0; i < 3; i++) mesh(CYL, mat('#bae6fd', { transparent: true, opacity: .6 }), .35, .5, .35, (i - 1) * .65, 1.25, 0, g);
  f9label('🔍 곤충 박사', '#bbf7d0', 2.4, g);
});
F9_CTX.push(L => {
  if (UG) return;
  const b = wdNearBug();
  if (b && f9has('bugnet')) L.push({ id: 'bug' + b.k, t: '🥅 ' + BUGS[b.k].n + ' 잡기', fn: () => wdCatch(wdNearBug()), c: 'b2' });
  else if (b) L.push({ id: 'nonet', t: '🥅 채집망이 있으면 ' + BUGS[b.k].n + '을(를) 잡아요', fn: () => wdCatch(b), c: 'b2' });
  if (wdNearStand()) L.push({ id: 'wdstand', t: '🔍 곤충 박사 만나기', fn: () => openNature('bug'), c: 'b2' });
});
F9_MAP.push(dot => { if (wdr().meal && wdMealOn('keen')) WDB.forEach(b => dot(b.x, b.z, '#a7f3d0', 1.5)); });
/* =====================================================================
   🧩 보물지도: 조각 세 개를 모으면 묻힌 보물의 위치가 정해져요
   - 따뜻함 표시를 따라가 땅을 파요 · 한 판에 세 번까지만 나와요
   ===================================================================== */
const wdChip = document.createElement('div');
wdChip.className = 'chip';
wdChip.id = 'wdChip';
wdChip.style.cssText = 'display:none;font-size:12px;align-self:flex-start';
$('hud').appendChild(wdChip);
let wdMound = null;
function wdCanPiece() {
  const o = wdr();
  return !o.map && o.digs < WD_DIG_MAX && o.pieces < WD_PIECES;
}
function wdAddPiece() {
  if (!wdCanPiece()) return false;
  const o = wdr();
  o.pieces++;
  sfx(1250, .15);
  if (o.pieces >= WD_PIECES) wdMakeMap();
  else toast('🧩 보물지도 조각 ' + o.pieces + '/' + WD_PIECES, 2200);
  return true;
}
function wdTreasureRoll(r) {
  const keys9 = Object.keys(TREASURES);
  let x = r * keys9.reduce((a, k) => a + TREASURES[k].w, 0);
  for (const k of keys9) { x -= TREASURES[k].w; if (x <= 0) return k; }
  return keys9[0];
}
function wdMakeMap() {
  const o = wdr();
  const rng = mulberry((R.seed ^ (0x9e37 * (o.digs + 1))) >>> 0);
  const reach = Math.max(40, Math.min(FIRE_FOG[R.fire.lv] - 15, 190));
  const a = rng() * 6.2832, r = 30 + rng() * (reach - 30);
  o.pieces = 0;
  o.map = { x: +(Math.cos(a) * r).toFixed(1), z: +(Math.sin(a) * r).toFixed(1), kind: wdTreasureRoll(rng()) };
  wdMoundShow();
  banner('🗺️ 보물지도 완성!', '#fde68a');
  toast('왼쪽의 따뜻함 표시를 따라 보물을 찾아요 (약 ' + Math.round(r) + 'm)', 3600);
}
function wdMoundShow() {
  if (wdMound && FX9) FX9.root.remove(wdMound);
  wdMound = null;
  const map = R && wdr().map;
  if (!map || !FX9) return;
  const g = wdMound = f9group(map.x, map.z);
  mesh(SPH, mat('#6b4f35'), 1.8, .5, 1.8, 0, .05, 0, g);
  const a = mesh(BOX, mat('#dc2626'), 1.2, .09, .2, 0, .34, 0, g), b = mesh(BOX, mat('#dc2626'), 1.2, .09, .2, 0, .34, 0, g);
  a.rotation.y = .78; b.rotation.y = -.78;
  g.visible = false;
}
function wdHeat(d) {
  if (d < 3) return '🎯 바로 여기!';
  if (d < 12) return '🔥 뜨거워요';
  if (d < 30) return '🌡️ 따뜻해요';
  if (d < 70) return '😐 미지근해요';
  return '❄️ 차가워요';
}
function wdArrow(map) {
  const f = camFwd(), want = Math.atan2(map.x - P.x, map.z - P.z), face = Math.atan2(f.x, f.z);
  const turn = angDiff(face, want);
  if (Math.abs(turn) < .6) return '⬆️';
  if (Math.abs(turn) > 2.4) return '⬇️';
  return turn > 0 ? '⬅️' : '➡️';
}
function wdDig() {
  const o = wdr(), map = o.map;
  if (!R || !R.alive || !map || UG) return false;
  if (dist2(P.x, P.z, map.x, map.z) > 3.2) { toast('🗺️ 아직 보물 위가 아니에요'); return false; }
  const t = TREASURES[map.kind];
  o.map = null;
  o.digs++;
  wdm().digs++;
  t.items.forEach((k, i) => { const a = i / t.items.length * 6.2832; addItem(k, map.x + Math.cos(a) * 1.7, map.z + Math.sin(a) * 1.7, null, true); });
  if (t.scrap) R.bench.pts += t.scrap;
  const dia = addDia(t.dia);
  R.st.dia += dia;
  burst(map.x, .6, map.z, 0x92400e, 18, 5);
  burst(map.x, 1.2, map.z, 0xfde047, 14, 6);
  wdMoundShow();
  banner(t.em + ' ' + t.n, '#fde047', 2800);
  toast('보물 발견! 💎 +' + dia + (t.scrap ? ' · ⚙️ +' + t.scrap : '') + ' · 남은 기회 ' + (WD_DIG_MAX - o.digs) + '번', 3400);
  sfx(520, .15); setTimeout(() => sfx(780, .15), 130); setTimeout(() => sfx(1040, .3), 260);
  wdGoalPing();
  updateHud(true);
  saveNow();
  return true;
}
F9_BUILD.push(() => wdMoundShow());
F9_CTX.push(L => {
  const map = wdr().map;
  if (!UG && map && dist2(P.x, P.z, map.x, map.z) <= 3.2) L.push({ id: 'wddig', t: '⛏️ 보물 파기', fn: wdDig });
});
XH.chest.push(c => {
  const chance = c.tier === 'gold' ? .5 : c.tier === 'iron' ? .25 : .12;
  if (R && R.alive && Math.random() < chance && wdAddPiece()) toast('📦 상자 바닥에서 지도 조각이 나왔어요!', 2400);
});

/* ---------------- 자연 탐험의 흐름: 곤충 움직임 · 채집물 갱신 · 표시 ---------------- */
let wdSlowT = 0, wdChipSig = '';
function wdChipDraw() {
  const o = wdr(), lines = [];
  if (o.meal && R.clock < o.meal.end) lines.push(MEALS[o.meal.id].em + ' ' + MEALS[o.meal.id].n + ' ' + Math.ceil(o.meal.end - R.clock) + '초');
  if (o.map && !UG) {
    const d = dist2(P.x, P.z, o.map.x, o.map.z);
    lines.push('🗺️ ' + wdArrow(o.map) + ' ' + wdHeat(d));
  }
  if (o.lure > R.clock) lines.push('🍯 곤충 미끼 ' + Math.ceil(o.lure - R.clock) + '초');
  const sig = lines.join('<br>');
  if (sig === wdChipSig) return;
  wdChipSig = sig;
  wdChip.innerHTML = sig;
  wdChip.style.display = sig ? 'block' : 'none';
}
F9_TICK.push(dt => {
  wdBugTick(dt);
  wdSlowT -= dt;
  if (wdSlowT > 0) return;
  wdSlowT = .5;
  wdNotice();
  wdForageShow();
  wdChipDraw();
  const map = wdr().map;
  if (wdMound && map) wdMound.visible = dist2(P.x, P.z, map.x, map.z) < 12;
});
const _wdUpdate = update;
update = function (dt) {
  _wdUpdate(dt);
  wdCookTick(dt);
};
const _wdDispose = disposeWorld;
disposeWorld = function () {
  WDF = [];
  WDB = [];
  wdMound = null;
  COOK.dish = null;
  wdChipSig = '';
  wdChip.style.display = 'none';
  _wdDispose();
};
// 이어하기: 목록에 없는 아이템이 남아 있으면 가방 화면이 멈추던 문제를 막아요
const _wdStartRun = startRun;
startRun = function (cont, roomSeed) {
  if (cont && S.run) wdRepairRun(S.run);
  _wdStartRun(cont, roomSeed);
};
function wdRepairRun(run) {
  const known = k => typeof k === 'string' && (Object.prototype.hasOwnProperty.call(IT, k) || k === 'dia' || (k.startsWith('tool:') && !!TOOLNAMES[k.slice(5)]));
  run.bag = Array.isArray(run.bag) ? run.bag.filter(k => known(k) && Object.prototype.hasOwnProperty.call(IT, k)) : [];
  run.drops = Array.isArray(run.drops) ? run.drops.filter(d => d && known(d.k) && Number.isFinite(d.x) && Number.isFinite(d.z)) : [];
  return run;
}
/* =====================================================================
   🌿 자연 수첩 (판 안): 요리 · 곤충 · 채집 · 보물 · 별
   ===================================================================== */
const NATURE_TABS = [['cook', '🍳 요리'], ['bug', '🦋 곤충'], ['forage', '🍄 채집'], ['map', '🗺️ 보물']];
let natureTab = 'cook';
const wdBtn = (ok, attr, text) => `<button class="${ok ? 'eq' : 'dis'}" ${ok ? attr : ''}>${text}</button>`;
const wdBagText = need => Object.keys(need).map(k => IT[k].em + IT[k].n + ' ' + Math.min(bagCount(k), need[k]) + '/' + need[k]).join(' · ');
const NATURE_VIEW = {
  cook() {
    const stove = wdAtStove(), known = DISHES.filter(wdKnows);
    let h = `<div class="stats"><span>📖 아는 요리 ${known.length}/${DISHES.length}</span><span>🌟 대성공 ${wdm().perfect}</span></div>`;
    if (!stove) h += '<p style="text-align:center;color:#fca5a5;font-size:12px">불 붙은 모닥불이나 요리 솥 가까이에서 만들 수 있어요</p>';
    known.slice().sort((a, b) => (wdCanCook(b) ? 1 : 0) - (wdCanCook(a) ? 1 : 0)).forEach(d => {
      const it = IT[d.id], meal = MEALS[it.dish], have = bagCount(d.id);
      h += row9(it.em, it.n + (have ? ' (가진 것 ' + have + ')' : ''), wdBagText(d.need) + '<br>🍖+' + it.food + (it.heal ? ' ❤️+' + it.heal : '') + ' · ' + meal.em + ' ' + meal.t,
        (have ? `<button data-eat="${d.id}">먹기</button>` : '') + wdBtn(stove && wdCanCook(d), `data-cook="${d.id}"`, '만들기'));
    });
    const hidden = DISHES.length - known.length;
    if (hidden) h += row9('❔', '아직 모르는 요리 ' + hidden + '가지', '버섯 · 열매 · 생선 · 작물 같은 새 재료를 주머니에 담으면 알게 돼요');
    return h;
  },
  bug() {
    const o = wdr(), m = wdm(), near = wdNearStand();
    let h = `<div class="stats"><span>🫙 병 ${wdJarCount()}/${WD_JAR}</span><span>⭐ 점수 ${wdJarPoints()}</span><span>🏛️ 표본 ${wdKinds(m.donated)}/${Object.keys(BUGS).length}</span></div>`;
    if (!f9has('bugnet')) h += row9('🥅', '곤충 채집망이 없어요', '제작대 레벨 1에서 고철 점수 5로 만들어요');
    const inJar = Object.keys(o.jar);
    h += '<h3>🫙 병 속</h3>' + (inJar.length ? inJar.map(k => row9(BUGS[k].em, BUGS[k].n + ' ×' + o.jar[k], '점수 ' + BUGS[k].pt + (m.donated[k] ? '' : ' · 🆕 첫 표본 💎' + BUGS[k].dia))).join('') : '<p style="text-align:center;font-size:12px;opacity:.7">비어 있어요</p>');
    h += '<h3>🔍 곤충 박사</h3>' + (near ? '' : '<p style="text-align:center;color:#fca5a5;font-size:12px">캠프 북쪽의 곤충 박사 탁자 가까이 가요</p>');
    h += row9('🏛️', '새 표본 보여 주기', '처음 보는 종류마다 다이아를 받아요 (계정에 한 번)', wdBtn(near && wdPending().length, 'data-donate="1"', '보여 주기'));
    h += BUGSWAPS.map(s => row9(s.em, s.n, '곤충 점수 ' + s.pt + (s.piece ? ' · 지도 조각은 모으는 중일 때만' : ''), wdBtn(near && wdJarPoints() >= s.pt && (!s.piece || wdCanPiece()), `data-swap="${s.id}"`, '바꾸기'))).join('');
    const lures = [...new Set(R.bag.filter(k => IT[k].lure))];
    h += '<h3>🍯 곤충 미끼</h3>' + (lures.length ? lures.map(k => row9(IT[k].em, IT[k].n + ' ×' + bagCount(k), IT[k].lure + '초 동안 곤충이 내 주위로 모여요', wdBtn(!UG, `data-lure="${k}"`, '놓기'))).join('') : '<p style="text-align:center;font-size:12px;opacity:.7">벌꿀이나 알록 독버섯이 미끼가 돼요</p>');
    h += '<h3>🕒 지금 나올 수 있는 곤충</h3>';
    const zone = zoneOf(P.x, P.z), pool = wdBugPool(zone);
    h += `<p style="text-align:center;font-size:13px">${pool.length ? pool.map(k => (m.bug[k] ? BUGS[k].em + BUGS[k].n : '❔')).join(' · ') : '지금 이곳엔 없어요'}</p>`;
    return h;
  },
  forage() {
    let h = '<p style="text-align:center;font-size:12px;opacity:.85">비가 오면 하루 빨리 다시 나요</p>';
    Object.keys(FORAGE).forEach(k => {
      const f = FORAGE[k], mine = WDF.filter(s => s.kind === k), ready = mine.filter(wdReady);
      let nearest = Infinity;
      ready.forEach(s => { nearest = Math.min(nearest, dist2(s.x, s.z, P.x, P.z)); });
      const when = f.dark ? '밤이나 물안개 때만 · ' : '';
      h += row9(IT[f.item].em, f.n + ' · 가진 것 ' + bagCount(f.item), when + '캠프에서 ' + f.near + '~' + f.far + 'm · ' + (ready.length ? '가장 가까운 곳 약 ' + Math.round(nearest) + 'm' : '지금은 딸 곳이 없어요') + ' · ' + f.regrow + '일마다');
    });
    return h;
  },
  map() {
    const o = wdr();
    let h = `<div class="stats"><span>🧩 조각 ${o.pieces}/${WD_PIECES}</span><span>⛏️ 이번 판 ${o.digs}/${WD_DIG_MAX}</span><span>🏅 누적 ${wdm().digs}</span></div>`;
    if (o.map) h += row9('🗺️', '완성된 보물지도', wdHeat(dist2(P.x, P.z, o.map.x, o.map.z)) + ' · 화살표는 지금 보는 방향 기준: ' + wdArrow(o.map));
    else if (o.digs >= WD_DIG_MAX) h += row9('✅', '이 숲의 보물을 모두 찾았어요', '새 판에서 다시 찾을 수 있어요');
    else h += row9('🧩', '조각을 모아요', '상자 열기 · 채집 · 곤충 박사 교환에서 나와요');
    h += '<h3>💰 묻혀 있을지 모르는 보물</h3>' + Object.keys(TREASURES).map(k => {
      const t = TREASURES[k];
      return row9(t.em, t.n, [...new Set(t.items)].map(i => IT[i].em).join(' ') + ' · 💎 ' + t.dia + (t.scrap ? ' · ⚙️ ' + t.scrap : ''));
    }).join('');
    return h;
  }
};
function openNature(tab) {
  if (!R || !R.alive) return;
  closeAll();
  COOK.dish = null;
  natureTab = NATURE_VIEW[tab] ? tab : natureTab;
  wdr();
  showInfo(`<h2>🌿 자연 수첩</h2><div class="tabs">${NATURE_TABS.map(([k, n]) => `<button data-nt="${k}" class="${k === natureTab ? 'on' : ''}">${n}</button>`).join('')}</div>${NATURE_VIEW[natureTab]()}<button class="btn" id="natureClose">닫기</button>`);
  const q = s => $('infoCard').querySelectorAll(s);
  q('[data-nt]').forEach(b => { b.onclick = () => openNature(b.dataset.nt); });
  q('[data-cook]').forEach(b => { b.onclick = () => wdCookStart(b.dataset.cook); });
  q('[data-eat]').forEach(b => { b.onclick = () => { useItem(b.dataset.eat); openNature(); }; });
  q('[data-donate]').forEach(b => { b.onclick = () => { wdDonate(); openNature(); }; });
  q('[data-swap]').forEach(b => { b.onclick = () => { wdSwap(b.dataset.swap); openNature(); }; });
  q('[data-lure]').forEach(b => { b.onclick = () => { if (wdLure(b.dataset.lure)) closeAll(); }; });
  $('natureClose').onclick = () => closeAll();
}
const natureBtn = document.createElement('button');
natureBtn.id = 'bNature';
natureBtn.textContent = '🌿 자연';
$('bar').appendChild(natureBtn);
natureBtn.onclick = () => openNature();
addEventListener('keydown', e => { if (e.code === 'KeyJ' && !e.repeat && R && R.alive && !anyPanel()) openNature(); });
const _wdMenu = renderMenu;
renderMenu = function () {
  _wdMenu();
  const p = document.createElement('p');
  p.style.cssText = 'font-size:13px;line-height:1.7';
  p.innerHTML = '🌿 자연 버튼(J 키): 버섯과 열매를 모아 모닥불에서 요리하고, 채집망으로 곤충을 잡고, 지도 조각 3개로 보물을 찾아요.';
  $('menuBody').insertBefore(p, $('mSave'));
};

/* =====================================================================
   🏛️ 자연 박물관 (로비) · 단계 보상 · 업적
   - 보상은 단계마다 계정에 한 번만 받아요
   ===================================================================== */
const WD_GOALS = [
  { id: 'bug',    em: '🦋', n: '표본 종류',   v: () => wdKinds(wdm().donated), steps: [[3, 6], [6, 10], [9, 16], [12, 24], [14, 40]] },
  { id: 'dish',   em: '🍳', n: '만든 요리 종류', v: () => wdKinds(wdm().dish), steps: [[3, 5], [6, 10], [10, 18], [14, 35]] },
  { id: 'forage', em: '🍄', n: '모은 채집물',  v: () => wdSum(wdm().forage), steps: [[20, 4], [80, 10], [200, 18], [500, 30]] },
  { id: 'chef',   em: '🌟', n: '요리 대성공',  v: () => wdm().perfect, steps: [[1, 3], [10, 10], [30, 22]] },
  { id: 'dig',    em: '🗺️', n: '찾은 보물',    v: () => wdm().digs, steps: [[1, 4], [5, 12], [15, 28]] }
];
const wdStepReady = (g, i) => g.v() >= g.steps[i][0] && !wdm().claim[g.id + ':' + g.steps[i][0]];
const wdAnyReady = () => WD_GOALS.some(g => g.steps.some((s, i) => wdStepReady(g, i)));
function wdClaim(id, i) {
  const g = WD_GOALS.find(x => x.id === id);
  if (!g || !g.steps[i] || !wdStepReady(g, i)) return false;
  wdm().claim[id + ':' + g.steps[i][0]] = 1;
  xGive(g.steps[i][1], 0);
  toast(g.em + ' ' + g.n + ' ' + g.steps[i][0] + ' 달성! 💎 +' + g.steps[i][1]);
  return true;
}
// 판 중에 단계를 새로 채우면 한 번 알려 줘요
const wdTold = {};
function wdGoalPing() {
  WD_GOALS.forEach(g => g.steps.forEach((s, i) => {
    const key = g.id + ':' + s[0];
    if (wdTold[key] || !wdStepReady(g, i)) return;
    wdTold[key] = 1;
    setTimeout(() => toast('🏛️ 자연 박물관에 받을 보상이 있어요 (로비 → 더보기)', 2800), 2600);
  }));
}
MORE.push({
  id: 'wild', em: '🏛️', n: '자연 박물관', d: '곤충 · 요리 · 채집 도감',
  badge: wdAnyReady,
  html() {
    const m = wdm();
    let h = '<h3>🎁 단계 보상</h3>';
    WD_GOALS.forEach(g => {
      const i = g.steps.findIndex(s => !m.claim[g.id + ':' + s[0]]), v = g.v();
      if (i < 0) { h += row9('✅', g.n, '모든 단계를 받았어요'); return; }
      const [need, dia] = g.steps[i];
      h += row9(g.em, g.n + ' ' + (i + 1) + '/' + g.steps.length + '단계', Math.min(v, need) + ' / ' + need + ' · 보상 💎 ' + dia, wdBtn(v >= need, `data-wdc="${g.id}:${i}"`, '받기'));
    });
    h += `<h3>🦋 곤충 표본 ${wdKinds(m.donated)}/${Object.keys(BUGS).length}</h3><div class="grid">`;
    const when = d => (d.when === 'day' ? '낮' : d.when === 'night' ? '밤' : '언제나') + ' · ' + (d.zone ? ['', '60m', '120m', '180m'][d.zone] + ' 밖' : '어디서나') + (d.only ? ' · ' + d.only.map(w => WEATHER[w].em).join('') : '');
    h += Object.keys(BUGS).map(k => {
      const d = BUGS[k], got = m.bug[k] | 0;
      return `<div class="cls" style="opacity:${got ? 1 : .45}"><div class="e">${got ? d.em : '❔'}</div><b style="color:${got ? d.col : '#fff'}">${got ? d.n : '???'}</b>${when(d)}<br>${got}마리${m.donated[k] ? ' · 🏛️' : ''}</div>`;
    }).join('');
    h += `</div><h3>🍳 요리책 ${wdKinds(m.dish)}/${DISHES.length}</h3>`;
    h += DISHES.map(d => {
      const known = wdKnows(d);
      return row9(known ? IT[d.id].em : '❔', known ? IT[d.id].n : '???', known ? f9needText(d.need) + ' · 만든 횟수 ' + (m.dish[d.id] | 0) : '재료를 모두 한 번씩 얻으면 알게 돼요');
    }).join('');
    h += '<h3>🍄 채집 기록</h3><div class="grid">' + Object.keys(FORAGE).map(k => {
      const f = FORAGE[k], n = m.forage[k] | 0;
      return `<div class="cls" style="opacity:${n ? 1 : .45}"><div class="e">${n ? IT[f.item].em : '❔'}</div><b>${n ? IT[f.item].n : '???'}</b>${n}개</div>`;
    }).join('') + '</div>';
    return h;
  },
  bind(q) {
    q('[data-wdc]').forEach(b => { b.onclick = () => { const [id, i] = b.dataset.wdc.split(':'); wdClaim(id, +i); renderLobby(); }; });
  }
});
ACH_LIST.push(
  { id: 'wdbug1', em: '🥅', n: '첫 곤충 친구', d: '곤충 한 마리 잡기', v: () => wdSum(wdm().bug), g: 1, dia: 3 },
  { id: 'wdbug2', em: '🌟', n: '황금빛 행운', d: '황금 풍뎅이 잡기', v: () => wdm().bug.goldbug | 0, g: 1, dia: 15 },
  { id: 'wdcook', em: '👨‍🍳', n: '숲속 요리사', d: '요리 30번 만들기', v: () => wdSum(wdm().dish), g: 30, dia: 15 },
  { id: 'wdfor', em: '🧺', n: '바구니 가득', d: '아홉 가지 채집물 모두 모으기', v: () => wdKinds(wdm().forage), g: Object.keys(FORAGE).length, dia: 20 },
  { id: 'wddig', em: '💰', n: '보물 사냥꾼', d: '보물 10번 찾기', v: () => wdm().digs, g: 10, dia: 20, totem: 1 }
);
MORE.find(x => x.id === 'ach').d = ACH_LIST.length + '가지 목표 · 보상';
QUIZ.push(
  ['알록 독버섯은 어떻게 써야 할까요?', ['곤충 미끼로 써요', '날로 먹어요', '스튜에 넣어요', '아이에게 줘요'], 0, '모르는 버섯은 절대 먹지 않아요. 게임에서는 곤충 미끼로 써요.'],
  ['곤충을 놓치지 않으려면?', ['살금살금 다가가요', '달려가요', '소리를 질러요', '점프만 해요'], 0, '달리면 곤충이 달아나요.'],
  ['벌집에서 벌에게 안 쏘이려면 무엇을 지닐까요?', ['박하', '석탄', '타이어', '볼트'], 0, '박하향이 있으면 벌이 얌전해요.']
);
TIPS.push(
  '새 재료를 주머니에 담으면 새 요리법이 떠올라요. 자연 수첩을 열어 보세요.',
  '요리를 세 번 모두 초록 칸에서 저으면 두 그릇이 나와요.',
  '밤 산책을 하면 반딧불이와 빛버섯을 만날 수 있어요. 불빛 밖은 조심해요.'
);

/* =====================================================================
   🔭 별 관측: 맑은 밤 · 오로라 밤에 캠프 망원경으로 별을 순서대로 이어요
   - 하룻밤에 한 번, 완성한 별자리의 축복을 받아요
   - 처음 완성한 별자리만 다이아를 주고 별 지도에 남아요 (계정에 한 번)
   ===================================================================== */
const { STARS } = D;
const WD_SCOPE = { x: 9.5, z: 4.5 };
const STAR = { cur: null, step: 0, miss: 0, order: [] };
function stData() {
  const d = xs('stars', { seen: {}, total: 0, clean: 0 });
  d.total = Math.max(0, d.total | 0);
  d.clean = Math.max(0, d.clean | 0);
  return d;
}
const stCount = () => STARS.filter(c => stData().seen[c.id]).length;
const stSkyOpen = () => !!R && isNight() && (wxId() === 'clear' || wxId() === 'aurora');
const stNear = () => !UG && dist2(P.x, P.z, WD_SCOPE.x, WD_SCOPE.z) < 3.6;
function stWhyNot() {
  if (!isNight()) return '별은 밤에만 보여요';
  if (!stSkyOpen()) return '구름 때문에 별이 안 보여요 (맑음 · 오로라 밤)';
  if (wdr().starNight === R.night) return '오늘 밤 별은 이미 봤어요';
  return '';
}
// 아직 못 본 별자리를 먼저 보여 줘요
function stTonight(seed, night) {
  const unseen = STARS.filter(c => !stData().seen[c.id]);
  const list = unseen.length ? unseen : STARS;
  return list[dqHash('f99-star-' + seed + '-' + night) % list.length];
}
function stStart() {
  if (!R || !R.alive) return false;
  if (!stNear()) { toast('🔭 캠프의 망원경 가까이 가요'); return false; }
  const why = stWhyNot();
  if (why) { toast('🔭 ' + why); return false; }
  closeAll();
  const c = stTonight(R.seed, R.night);
  const rng = mulberry(dqHash(c.id + R.night) >>> 0);
  const order = c.stars.map((s, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = order[i]; order[i] = order[j]; order[j] = t; }
  Object.assign(STAR, { cur: c, step: 0, miss: 0, order });
  stView();
  return true;
}
function stSvg() {
  const c = STAR.cur;
  const pts = c.stars.slice(0, STAR.step).map(s => s.join(',')).join(' ');
  // 다음에 이을 별은 크게 반짝여요. 두 번 틀리면 노란 테두리도 보여 줘요
  const dots = STAR.order.map(i => {
    const [x, y] = c.stars[i], done = i < STAR.step, next = i === STAR.step;
    const hint = next && STAR.miss >= 2 ? `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#fde047" stroke-width="1"/>` : '';
    return `${hint}<circle cx="${x}" cy="${y}" r="${done ? 3.4 : next ? 3.1 : 2.1}" fill="${done ? '#fde047' : '#e0f2fe'}"/><circle data-star="${i}" cx="${x}" cy="${y}" r="7.5" fill="transparent" style="cursor:pointer"/>`;
  }).join('');
  const guide = c.stars.map(s => s.join(',')).join(' ');
  return `<svg viewBox="0 0 100 100" style="width:min(100%,56vh);display:block;margin:0 auto;background:radial-gradient(circle,#172554,#020617);border-radius:16px;touch-action:manipulation">
    <polyline points="${guide}" fill="none" stroke="#ffffff22" stroke-width=".7" stroke-dasharray="2 2"/>
    <polyline points="${pts}" fill="none" stroke="#fde047" stroke-width="1.1"/>${dots}</svg>`;
}
function stView() {
  const c = STAR.cur;
  showInfo(`<h2>🔭 ${c.em} ${c.n}</h2><p style="text-align:center;font-size:12px;margin:4px 0">점선을 따라 크게 반짝이는 별을 차례로 눌러요 (${STAR.step}/${c.stars.length})</p>${stSvg()}<button class="btn" id="stQuit">그만 보기</button>`);
  $('infoCard').querySelectorAll('[data-star]').forEach(el => { el.onclick = () => stTap(+el.getAttribute('data-star')); });
  $('stQuit').onclick = () => { STAR.cur = null; closeAll(); };
}
function stTap(i) {
  const c = STAR.cur;
  if (!c || !R || !R.alive) return false;
  if (i < STAR.step) return false;
  if (i !== STAR.step) {
    STAR.miss++;
    sfx(180, .12, 'square', .04);
    toast('그 별이 아니에요. 더 크게 반짝이는 별을 찾아요');
    stView();
    return false;
  }
  STAR.step++;
  sfx(520 + STAR.step * 70, .12);
  if (STAR.step >= c.stars.length) stFinish();
  else stView();
  return true;
}
function stFinish() {
  const c = STAR.cur;
  STAR.cur = null;
  const o = wdr(), d = stData(), first = !d.seen[c.id], b = BUFFS.find(x => x.id === c.buff);
  o.starNight = R.night;
  d.total++;
  if (!STAR.miss) d.clean++;
  closeAll();
  giveBuff(c.buff, STAR.miss ? 90 : 120);
  banner(c.em + ' ' + c.n + ' 완성', '#c7d2fe', 2600);
  if (first) {
    d.seen[c.id] = 1;
    xGive(c.dia, 0);
    R.st.dia += c.dia;
    toast('🌌 새 별자리! 💎 +' + c.dia + ' · ' + b.em + ' ' + b.n, 3400);
  } else toast(b.em + ' ' + b.n + ' · ' + b.t, 3000);
  wdGoalPing();
  saveNow();
  return true;
}
F9_BUILD.push(() => {
  f9clear(WD_SCOPE.x, WD_SCOPE.z, 2.4);
  const g = f9group(WD_SCOPE.x, WD_SCOPE.z);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094;
    const leg = mesh(CYL, mat('#5b3d24'), .09, 1.3, .09, Math.cos(a) * .3, .6, Math.sin(a) * .3, g);
    leg.rotation.set(Math.sin(a) * .4, 0, -Math.cos(a) * .4);
  }
  const tube = mesh(CYL, mat('#b45309'), .32, 1.4, .32, 0, 1.45, 0, g);
  tube.rotation.z = -.9;
  mesh(SPH, basic(0xbae6fd), .3, .3, .3, .58, 1.9, 0, g);
  f9label('🔭 망원경', '#c7d2fe', 2.7, g);
});
F9_CTX.push(L => {
  if (!stNear()) return;
  const why = stWhyNot();
  L.push({ id: 'scope' + why, t: why ? '🔭 ' + why : '🔭 별 관측하기', fn: stStart, c: 'b2' });
});
NATURE_TABS.push(['star', '🔭 별']);
NATURE_VIEW.star = () => {
  const d = stData(), why = stWhyNot();
  let h = `<div class="stats"><span>🌌 별자리 ${stCount()}/${STARS.length}</span><span>🔭 관측 ${d.total}번</span><span>✨ 한 번에 ${d.clean}</span></div>`;
  h += row9('🔭', why || '오늘 밤 하늘이 열렸어요', '망원경은 모닥불 동쪽에 있어요', wdBtn(!why && stNear(), 'data-scope="1"', '관측'));
  h += STARS.map(c => {
    const b = BUFFS.find(x => x.id === c.buff), got = d.seen[c.id];
    return row9(got ? c.em : '❔', got ? c.n : '아직 못 본 별자리', '별 ' + c.stars.length + '개 · 축복 ' + b.em + ' ' + b.n + (got ? '' : ' · 첫 관측 💎 ' + c.dia));
  }).join('');
  return h;
};
const _stOpen = openNature;
openNature = function (tab) {
  _stOpen(tab);
  $('infoCard').querySelectorAll('[data-scope]').forEach(b => { b.onclick = () => stStart(); });
};
WD_GOALS.push({ id: 'star', em: '🌌', n: '찾은 별자리', v: stCount, steps: [[2, 5], [5, 12], [8, 30]] });
ACH_LIST.push({ id: 'wdstar', em: '🌌', n: '별 헤는 밤', d: '모든 별자리 완성', v: stCount, g: STARS.length, dia: 25, totem: 1 });
MORE.find(x => x.id === 'ach').d = ACH_LIST.length + '가지 목표 · 보상';
TIPS.push('맑은 밤에는 모닥불 동쪽 망원경으로 별자리를 이어 보세요. 축복을 받아요.');

/* ---------------- 보상 중복 수령 막기 ---------------- */
// '모두 모으기' 보상은 받은 기록을 그때의 전체 개수로 남겨서, 종류가 늘 때마다 다시 받을 수 있던 문제
function wdAllClaimed(claim, rewards) {
  const below = rewards[rewards.length - 2].n;
  return Object.keys(claim).some(k => +k > below);
}
const wdOnceAll = (ready, data, rewards) => i => ready(i) && !(i === rewards.length - 1 && wdAllClaimed(data().claim, rewards));
cbkReady = wdOnceAll(cbkReady, cbkData, CBK_REW);
colReady = wdOnceAll(colReady, colData, COL_REW);
clgReady = wdOnceAll(clgReady, clgData, CLG_REW);

requestAnimationFrame(loop);
/* =====================================================================
   🧭 생존 확장 공통: 판 안 상태(R.gd) · 계정 기록(S.x.gd) · 특기 계산
   - R.gd 는 이어하기에도 남고, 예전 저장에는 빈 값을 채워 넣어요
   ===================================================================== */
const { FAMILIES, PERKS, NIGHT_CH, STAR_REW, WALLS, SKILLS, GUIDE } = D;
const SEEN_C = 25, SEEN_N = 24, WALL_MAX = 24, WALL_HALF = 1.6, GAUGE_MAX = 100;
const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
function gdr() {
  if (!obj(R.gd)) R.gd = {};
  const o = R.gd;
  if (!obj(o.kits)) o.kits = {};
  if (!obj(o.perks)) o.perks = {};
  if (!obj(o.seen)) o.seen = {};
  if (!Array.isArray(o.offer)) o.offer = null;
  if (!obj(o.ch)) o.ch = null;
  if (!obj(o.pin)) o.pin = null;
  if (!obj(o.report)) o.report = null;
  o.picks = o.picks | 0;
  o.gauge = +o.gauge || 0;
  o.wallSel = WALLS[o.wallSel] ? o.wallSel : '';
  return o;
}
function gdm() { return xs('gd', { done: {}, cards: {}, stars: 0, claim: {}, ch: 0, combo: 0, walls: 0, skills: 0, sel: 'spin', lastOpen: '' }); }
const pk = id => (R && obj(R.gd) && obj(R.gd.perks) ? R.gd.perks[id] | 0 : 0);
const famCount = f => PERKS.filter(p => p.f === f && pk(p.id) > 0).length;
const famOn = f => famCount(f) >= 3;
const onSurface = () => !UG;

/* =====================================================================
   🃏 새벽 특기: 첫 새벽부터 이틀에 한 번, 세 장 가운데 하나를 골라요
   ===================================================================== */
const PERK_WEIGHT = [62, 28, 10], PERK_RARE = ['흔함', '드묾', '귀함'];
function perkOffer(salt) {
  const rng = mulberry((R.seed ^ (R.night * 7919) ^ (salt * 104729)) >>> 0);
  const pool = PERKS.filter(p => pk(p.id) < p.max), out = [];
  while (out.length < 3 && pool.length) {
    let x = rng() * pool.reduce((a, p) => a + PERK_WEIGHT[p.r], 0), i = 0;
    while (i < pool.length - 1 && (x -= PERK_WEIGHT[pool[i].r]) > 0) i++;
    out.push(pool.splice(i, 1)[0].id);
  }
  return out;
}
function perkTake(id) {
  const p = PERKS.find(x => x.id === id), g = gdr();
  if (!p || g.picks <= 0 || !g.offer || g.offer.indexOf(id) < 0 || pk(id) >= p.max) return false;
  const lifeWas = famOn('life'), famWas = famOn(p.f);
  g.perks[id] = pk(id) + 1;
  g.picks--;
  g.offer = null;
  if (id === 'heart') { R.maxHp += 15; R.hp = Math.min(R.maxHp, R.hp + 15); }
  if (!lifeWas && famOn('life')) { R.maxHp += 20; R.hp += 20; }
  const m = gdm();
  m.cards[id] = (m.cards[id] | 0) + 1;
  sfx(660, .15); setTimeout(() => sfx(990, .2), 100);
  toast(!famWas && famOn(p.f) ? FAMILIES[p.f].em + ' ' + FAMILIES[p.f].n + ' 묶음 효과! ' + FAMILIES[p.f].bonus : p.em + ' ' + p.n + ' 특기를 얻었어요', 2800);
  syncWalls();
  saveNow();
  updateHud(true);
  return true;
}
function perkReroll() {
  const g = gdr();
  if (g.rerolled || g.picks <= 0) return false;
  g.rerolled = 1;
  g.offer = perkOffer(1);
  saveNow();
  return true;
}
function perkSkip() {
  const g = gdr();
  if (g.picks <= 0) return false;
  g.picks--;
  g.offer = null;
  R.bench.pts += 12;
  toast('⚙️ 특기 대신 고철 점수 +12');
  saveNow();
  return true;
}
const _gdDmgMul = dmgMul;
dmgMul = function () {
  let k = 1 + pk('blade') * .12;
  if (pk('rage') && R.hp < R.maxHp * .35) k *= 1.4;
  return _gdDmgMul() * k;
};
const _gdCap = sackCap;
sackCap = function () { return _gdCap() + pk('pocket') * 3; };
const _gdHurt = hurtPlayer;
hurtPlayer = function (dmg, src) {
  if (!R || !R.alive || P.hurtT > 0) return _gdHurt(dmg, src);
  let k = 1 - pk('skin') * .08;
  if (pk('rage') && R.hp < R.maxHp * .35) k *= .8;
  const c = gdr().ch;
  if (c && isNight()) c.hurt += dmg * k;
  if (pk('second') && !R.gd.secondUsed && R.hp - dmg * k <= 0) {
    R.gd.secondUsed = 1;
    R.hp = Math.max(40, R.hp);
    P.hurtT = 2;
    banner('🕊️ 끈질긴 목숨!', '#bbf7d0', 2200);
    return;
  }
  gdShake = Math.min(.5, gdShake + .1 + dmg * .008);
  _gdHurt(dmg * k, src);
  if (!R || !R.alive || !pk('thorns') || !W) return;
  const m = W.mobs.find(x => !x.dead && !x.special && !x.def.passive && dist2(x.x, x.z, P.x, P.z) < x.def.r + 2.2);
  if (m) damageMob(m, 18 * pk('thorns'), true);
};
const _gdSurv = updateSurvival;
updateSurvival = function (dt) {
  const hunger = R.hunger, stam = R.stam, bat = R.bat;
  _gdSurv(dt);
  if (!R || !R.alive) return;
  if (R.hunger < hunger) R.hunger = hunger - (hunger - R.hunger) * (1 - pk('belly') * .14);
  if (R.stam > stam) R.stam = Math.min(cls() === 'ranger' ? 150 : 100, R.stam + pk('breath') * 8 * dt);
  if (R.flash && R.bat < bat) R.bat = bat - (bat - R.bat) * (1 - pk('dynamo') * .3);
  let regen = pk('heal') * .5 + (inSafe(P.x, P.z) ? pk('hearth') * 1.2 : 0);
  if (mendT > 0) { mendT -= dt; regen += 5; }
  if (regen) R.hp = Math.min(R.maxHp, R.hp + regen * dt);
};
const _gdFire = updateFire;
updateFire = function (dt) {
  const before = R.fire.fuel;
  _gdFire(dt);
  if (R.fire.fuel < before && R.fire.fuel > 0) {
    const save = Math.min(.6, pk('embers') * .12 + (famOn('camp') ? .15 : 0));
    R.fire.fuel += (before - R.fire.fuel) * save;
  }
};
const _gdPlayer = updatePlayer;
updatePlayer = function (dt) {
  const x = P.x, z = P.z;
  _gdPlayer(dt);
  const bonus = pk('legs') * .06;
  if (bonus && P.moving) { P.x += (P.x - x) * bonus; P.z += (P.z - z) * bonus; }
  if (R && W && onSurface() && W.placed.length) wallCollide(P, .45, P.y > .7);
};
const _gdSky = updateSky;
updateSky = function () {
  _gdSky();
  const e = pk('eyes');
  if (e && isNight()) { hemi.intensity += e * .14; scene.fog.far += e * 9; }
};
XH.kill.push(m => {
  if (!R || !R.alive) return;
  if (pk('leech')) R.hp = Math.min(R.maxHp, R.hp + pk('leech') * 7);
  if (m.def.quad && Math.random() < pk('butcher') * .35) addItem('morsel', m.x + rnd(-1, 1), m.z + rnd(-1, 1), null, true);
});
XH.chop.push(n => { for (let i = 0; R && i < pk('lumber') * n; i++) addItem('log', P.x + rnd(-2, 2), P.z + rnd(-2, 2), null, true); });
XH.chest.push(c => {
  const loot = CHESTS[c.tier].loot;
  for (let i = 0; i < pk('treasure') * 2; i++) addItem(pick(loot), c.x + rnd(-1.8, 1.8), c.z + rnd(-1.8, 1.8), null, true);
});
let magT = 0;
function magnetTick(dt) {
  magT -= dt;
  if (magT > 0) return;
  magT = .25;
  const reach = pk('magnet') * 2.5 + (famOn('gather') ? 2 : 0);
  if (!reach) return;
  const it = W.items.find(i => !i.k.startsWith('tool:') && (i.k === 'dia' || R.bag.length < sackCap()) && dist2(i.x, i.z, P.x, P.z) < reach);
  if (it) pickup(it);
}

/* =====================================================================
   🧱 울타리: 만들어 두었다가 바라보는 쪽에 세워요. 적과 화살을 막아요
   ===================================================================== */
const wallMaxHp = k => Math.round(WALLS[k].hp * (1 + pk('carpent') * .4));
const wallList = () => (W ? W.placed.filter(o => WALLS[o.p.k]) : []);
const wallStock = () => Object.keys(WALLS).reduce((a, k) => a + (gdr().kits[k] | 0), 0);
function wallNext() {
  const g = gdr();
  if (g.wallSel && g.kits[g.wallSel] > 0) return g.wallSel;
  return Object.keys(WALLS).find(k => g.kits[k] > 0) || '';
}
function buildWall(p, g) {
  const d = WALLS[p.k], body = new THREE.Group();
  if (!(p.a >= -10 && p.a <= 10)) p.a = +P.face.toFixed(3);
  if (!(p.hp > 0)) p.hp = wallMaxHp(p.k);
  g.rotation.y = p.a;
  if (p.k === 'wfence' || p.k === 'wthorn') {
    for (let i = -3; i <= 3; i++) {
      mesh(BOX, mat(p.k === 'wthorn' ? '#5b3a1e' : d.col), .24, 1.5, .24, i * .48, .75, 0, body);
      mesh(CON, mat(p.k === 'wthorn' ? d.col : '#c08457'), .34, .34, .34, i * .48, 1.65, 0, body);
      if (p.k === 'wthorn') { const s = mesh(CON, mat('#d9f99d'), .14, .6, .14, i * .46, .7 + (i & 1) * .3, .28, body); s.rotation.x = Math.PI / 2; }
    }
    mesh(BOX, mat('#7c4a24'), 3.2, .16, .16, 0, .55, .14, body);
    mesh(BOX, mat('#7c4a24'), 3.2, .16, .16, 0, 1.1, .14, body);
  } else if (p.k === 'wstone') {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) {
      mesh(BOX, mat((row + i) % 2 ? d.col : '#6b7078'), .76, .46, .6, -1.2 + i * .8 + (row % 2 ? .1 : -.1), .25 + row * .48, 0, body);
    }
  } else {
    mesh(BOX, mat(d.col), 3.2, 1.7, .25, 0, .85, 0, body);
    for (let i = -1; i <= 1; i++) mesh(BOX, mat('#334155'), .18, 1.9, .36, i * 1.45, .95, 0, body);
    for (let i = -3; i <= 3; i += 2) mesh(SPH, mat('#e2e8f0'), .14, .14, .14, i * .45, 1.35, .15, body);
  }
  const bar = mesh(BOX, basic(0x22c55e), 2.4, .12, .12, 0, 2.15, 0, g);
  g.add(body);
  p.body = body; p.bar = bar;
  wallLook(p);
}
function wallLook(p) {
  if (!p.body) return;
  const k = clamp(p.hp / wallMaxHp(p.k), 0, 1);
  p.body.scale.y = .55 + k * .45;
  p.bar.visible = k < .995;
  p.bar.scale.x = 2.4 * Math.max(.05, k);
  p.bar.material.color.setHex(k > .6 ? 0x22c55e : k > .3 ? 0xfacc15 : 0xef4444);
}
function syncWalls() { wallList().forEach(o => { o.p.hp = Math.min(o.p.hp, wallMaxHp(o.p.k)); wallLook(o.p); }); }
Object.keys(WALLS).forEach(k => { PLACE_EXT[k] = { label: WALLS[k].n, build: buildWall }; });
// 울타리는 이름표 대신 내구 막대만 보여요
const _gdSpawnPlaced = spawnPlaced;
spawnPlaced = function (p) {
  _gdSpawnPlaced(p);
  if (!WALLS[p.k]) return;
  const g = W.placed[W.placed.length - 1].m;
  const l = g.children.find(c => c.isSprite);
  if (l) { g.remove(l); l.material.map.dispose(); l.material.dispose(); }
};
function dropWall(o) {
  scene.remove(o.m);
  if (o.p.bar) o.p.bar.material.dispose();
  W.placed.splice(W.placed.indexOf(o), 1);
  const i = R.placed.indexOf(o.p);
  if (i >= 0) R.placed.splice(i, 1);
}
function placeWall() {
  if (!R || !R.alive || !W || anyPanel()) return false;
  if (!onSurface()) return toast('⛏️ 지하에는 울타리를 세울 수 없어요'), false;
  const k = wallNext();
  if (!k) return toast('🧱 먼저 제작대에서 울타리를 만들어요'), false;
  if (wallList().length >= WALL_MAX) return toast('울타리는 ' + WALL_MAX + '개까지만 세울 수 있어요'), false;
  const x = +(P.x + Math.sin(P.face) * 2.2).toFixed(2), z = +(P.z + Math.cos(P.face) * 2.2).toFixed(2);
  if (Math.hypot(x, z) < 3.2 || dist2(x, z, BENCH.x, BENCH.z) < 2.6) return toast('모닥불이나 제작대에 너무 가까워요. 조금 떨어진 곳에 세워요'), false;
  if (wallList().some(o => dist2(o.p.x, o.p.z, x, z) < 1.3)) return toast('이미 울타리가 있는 자리예요'), false;
  const p = { k, x, z, a: +P.face.toFixed(3), t: 0, hp: wallMaxHp(k) };
  gdr().kits[k]--;
  R.placed.push(p);
  spawnPlaced(p);
  burst(x, .6, z, 0xa16207, 10, 3);
  sfx(220, .12, 'square', .07); setTimeout(() => sfx(330, .14, 'square', .06), 90);
  gdm().walls++;
  guideDone('wall');
  saveNow();
  return true;
}
function removeWall(i) {
  const o = wallList()[i];
  if (!o) return false;
  if (o.p.hp >= wallMaxHp(o.p.k) - 1) { const g = gdr(); g.kits[o.p.k] = (g.kits[o.p.k] | 0) + 1; toast('울타리를 거둬들였어요'); }
  else toast('부서진 울타리를 치웠어요');
  dropWall(o);
  saveNow();
  return true;
}
function repairWall(o) {
  const d = WALLS[o.p.k];
  if (!bagTake(d.fix)) return toast(IT[d.fix].em + ' ' + IT[d.fix].n + '이(가) 있어야 고칠 수 있어요'), false;
  o.p.hp = Math.min(wallMaxHp(o.p.k), o.p.hp + wallMaxHp(o.p.k) * .6);
  wallLook(o.p);
  sfx(500, .1, 'square', .06);
  updateHud(true);
  return true;
}
// 벽 좌표(가로 lx · 두께 lz)로 바꿔서 겹치면 밀어내요
function wallCollide(o, rad, over) {
  if (over) return null;
  let hit = null;
  for (const w of W.placed) {
    const p = w.p;
    if (!WALLS[p.k] || Math.abs(o.x - p.x) > 4 || Math.abs(o.z - p.z) > 4) continue;
    const s = Math.sin(p.a), c = Math.cos(p.a), dx = o.x - p.x, dz = o.z - p.z;
    const lx = dx * c - dz * s, lz = dx * s + dz * c, th = .35 + rad;
    if (Math.abs(lx) >= WALL_HALF + rad * .6 || Math.abs(lz) >= th) continue;
    const push = (lz >= 0 ? th : -th) - lz;
    o.x += s * push; o.z += c * push;
    hit = w;
  }
  return hit;
}
function damageWall(o, dmg) {
  o.p.hp -= dmg;
  if (o.p.hp <= 0) {
    burst(o.p.x, .8, o.p.z, 0x8b5a2b, 16, 4);
    noise(.3, .07);
    toast('💥 ' + WALLS[o.p.k].n + '가 부서졌어요!');
    dropWall(o);
  } else wallLook(o.p);
}
const _gdMobs = updateMobs;
updateMobs = function (dt) {
  _gdMobs(dt);
  if (!R || !W || !onSurface()) return;
  const any = W.placed.some(o => WALLS[o.p.k]);
  for (const m of W.mobs) {
    if (m.burn > 0 && !m.dead) { m.burn -= dt; damageMob(m, 20 * dt, true); }
    if (!any || m.dead || m.special || m.def.ghost) continue;
    const w = wallCollide(m, m.def.r * .6);
    if (!w) continue;
    m.m.position.set(m.x, m.m.position.y, m.z);
    m.wcd = (m.wcd || 0) - dt;
    if (m.def.passive || m.stun > 0 || m.wcd > 0 || (m.state !== 'chase' && !m.raid)) continue;
    m.wcd = 1.2;
    sfx(120, .08, 'square', .04);
    if (m.m.userData.arm) m.m.userData.arm.rotation.x = -1.6;
    if (WALLS[w.p.k].thorn) damageMob(m, WALLS[w.p.k].thorn, true);
    damageWall(w, m.dmg * (m.def.big || m.def.boss ? 3 : 1));
  }
  if (any) for (let i = W.shots.length - 1; i >= 0; i--) {
    const s = W.shots[i], w = wallCollide({ x: s.x, z: s.z }, .1);
    if (!w) continue;
    damageWall(w, s.dmg * .5);
    scene.remove(s.m);
    W.shots.splice(i, 1);
  }
};
const _gdCraft = craft;
craft = function (id) {
  const r = RECIPES.find(x => x.id === id), before = R.bench.pts;
  _gdCraft(id);
  if (!r || R.bench.pts >= before) return;
  guideDone('craft');
  if (r.k === 'wallkit') {
    const g = gdr();
    g.kits[id] = (g.kits[id] | 0) + WALLS[id].num;
    g.wallSel = id;
    saveNow();
  }
};

/* =====================================================================
   💥 필살기 · 타격감: 때리면 게이지가 차고, 피해 숫자 · 흔들림 · 연속 처치가 보여요
   ===================================================================== */
let gdShake = 0, mendT = 0, combo = 0, comboT = 0, skillCd = 0;
const skillOpen = id => S.best >= SKILLS[id].need;
function skillSel() { const s = gdm().sel; return SKILLS[s] && skillOpen(s) ? s : 'spin'; }
function skillPick(id) {
  if (!SKILLS[id] || !skillOpen(id)) return false;
  gdm().sel = id;
  saveNow();
  return true;
}
// 필살기마다 쓴 횟수가 쌓여 숙련 단계가 올라요 (단계마다 위력 +12%)
const MASTERY = [0, 8, 24, 55, 110];
const skillUses = id => { const d = gdm(); if (!obj(d.use)) d.use = {}; return d.use[id] | 0; };
const skillLv = id => MASTERY.filter(n => skillUses(id) >= n).length;
function skillPractice(id) {
  const before = skillLv(id);
  gdm().use[id] = skillUses(id) + 1;
  if (skillLv(id) > before) setTimeout(() => toast(SKILLS[id].em + ' ' + SKILLS[id].n + ' 숙련 ' + skillLv(id) + '단계! 위력이 세졌어요'), 1000);
}
function gaugeAdd(n) {
  const g = gdr(), was = g.gauge;
  g.gauge = Math.min(GAUGE_MAX, was + n * (1 + pk('charge') * .3 + (famOn('fight') ? .25 : 0)));
  if (was < GAUGE_MAX && g.gauge >= GAUGE_MAX) { toast(SKILLS[skillSel()].em + ' 필살기 준비 완료!'); sfx(1200, .12, 'triangle', .06); }
}
// 피해 숫자: 스프라이트를 돌려 써서 새로 만들지 않아요
const NUMS = [];
let numNext = 0;
function numMake() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
  sp.visible = false;
  scene.add(sp);
  return { sp, ctx: c.getContext('2d'), tex, t: 1 };
}
function floatNum(x, y, z, text, col, big) {
  if (NUMS.length < 16) NUMS.push(numMake());
  const n = NUMS[numNext++ % NUMS.length];
  n.ctx.clearRect(0, 0, 128, 64);
  n.ctx.font = 'bold ' + (big ? 48 : 38) + 'px sans-serif';
  n.ctx.textAlign = 'center'; n.ctx.textBaseline = 'middle';
  n.ctx.lineWidth = 7; n.ctx.strokeStyle = '#000c';
  n.ctx.strokeText(text, 64, 32);
  n.ctx.fillStyle = col;
  n.ctx.fillText(text, 64, 32);
  n.tex.needsUpdate = true;
  n.sp.position.set(x + rnd(-.4, .4), y, z);
  n.sp.scale.set(big ? 2.4 : 1.8, big ? 1.2 : .9, 1);
  n.sp.visible = true;
  n.t = 0;
}
function numTick(dt) {
  for (const n of NUMS) {
    if (!n.sp.visible) continue;
    n.t += dt;
    n.sp.position.y += dt * 2.2;
    n.sp.material.opacity = clamp(2 - n.t * 2.4, 0, 1);
    if (n.t > .85) n.sp.visible = false;
  }
}
const _gdDamage = damageMob;
damageMob = function (m, dmg, noLife) {
  if (!R || m.dead || m.special) return _gdDamage(m, dmg, noLife);
  const crit = !noLife && Math.random() < pk('crit') * .12, hp = m.hp;
  _gdDamage(m, crit ? dmg * 2 : dmg, noLife);
  const done = Math.max(0, hp - Math.max(0, m.hp));
  if (dist2(m.x, m.z, P.x, P.z) > 30) return;
  if (!skillCd) gaugeAdd(Math.min(done, 90) * (noLife ? .03 : .16));
  // 덫 · 가시처럼 조금씩 들어가는 피해는 모았다가 한 번에 보여 줘요
  m.acc = (m.acc || 0) + done;
  if (m.acc >= 1 && (!noLife || m.acc >= 15 || m.dead)) {
    floatNum(m.x, m.def.quad ? 1.8 * (m.def.size || 1) + .4 : 3, m.z, (crit ? '💥' : '') + Math.round(m.acc), crit ? '#fde047' : noLife ? '#fdba74' : '#ffffff', crit);
    m.acc = 0;
  }
  if (!noLife) gdShake = Math.min(.5, gdShake + (crit ? .22 : .08));
};
XH.kill.push(m => {
  if (!R || !R.alive) return;
  combo = comboT > 0 ? combo + 1 : 1;
  comboT = 5;
  if (!skillCd) gaugeAdd(10);
  const d = gdm();
  if (combo > d.combo) d.combo = combo;
  if (combo >= 3) floatNum(P.x, 3.2, P.z, combo + '연속!', '#fb923c', true);
  if (combo % 5 === 0) { R.bench.pts += 3; toast('🔗 ' + combo + '연속 처치! 고철 점수 +3'); }
  chBump('combo', combo, true);
  if (!m.def.passive) chBump('hunt', 1);
});
function ringFx(rad, col) {
  const m = mesh(ringGeo, basic(col, { transparent: true, side: THREE.DoubleSide }), rad, 1, rad, P.x, .35, P.z);
  W.fx.push({ m, t: 0, life: .45, fade: 1 });
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; burst(P.x + Math.cos(a) * rad * .7, .8, P.z + Math.sin(a) * rad * .7, col, 1, 2.5); }
}
function useSkill() {
  if (!R || !R.alive || !W || anyPanel() || P.sleep > 0) return false;
  const g = gdr(), id = skillSel(), s = SKILLS[id];
  if (g.gauge < GAUGE_MAX) return toast('⏳ 게이지 ' + Math.floor(g.gauge) + '% · 몬스터를 때리면 차올라요'), false;
  g.gauge = 0;
  skillCd = 1;
  const boost = 1 + (skillLv(id) - 1) * .12, power = AXES[R.axe].dmg * dmgMul();
  const near = W.mobs.filter(m => !m.dead && !m.special && !m.def.passive && dist2(m.x, m.z, P.x, P.z) < s.rad + m.def.r);
  ringFx(s.rad, s.col);
  if (id === 'spin') {
    P.swing = .25;
    near.forEach(m => {
      const a = Math.atan2(m.x - P.x, m.z - P.z);
      damageMob(m, (45 + power * 2) * boost);
      if (!m.def.boss) { m.x += Math.sin(a) * 3; m.z += Math.cos(a) * 3; }
    });
    noise(.3, .1);
  } else if (id === 'roar') {
    near.forEach(m => { m.stun = (m.def.boss ? 1.2 : 3.5) * boost; damageMob(m, 12 * boost, true); });
    for (const st of [W.deer, W.owl]) if (st && dist2(st.x, st.z, P.x, P.z) < 18) { st.stun = 4; st.stagger = 1; }
    sfx(90, .7, 'sawtooth', .12);
  } else if (id === 'blaze') {
    near.forEach(m => { damageMob(m, (60 + power) * boost); m.burn = 4 * boost; });
    R.fire.fuel = Math.min(FIRE_MAX[R.fire.lv], R.fire.fuel + 12);
    noise(.7, .11);
  } else {
    R.hp = Math.min(R.maxHp, R.hp + 40 * boost);
    mendT = 6 * boost;
    sfx(520, .3); setTimeout(() => sfx(780, .4), 130);
  }
  skillCd = 0;
  gdShake = .45;
  banner(s.em + ' ' + s.n + '!', '#fde68a', 900);
  gdm().skills++;
  skillPractice(id);
  chBump('skill', 1);
  guideDone('skill');
  updateHud(true);
  return true;
}
const _gdCamera = updateCamera;
updateCamera = function () {
  _gdCamera();
  if (gdShake > .01) { camera.position.x += rnd(-1, 1) * gdShake * .4; camera.position.y += rnd(-1, 1) * gdShake * .3; }
};
// 카메라와 나 사이를 가리는 나뭇잎은 잠시 작게 줄여서 앞이 보이게 해요
const faded = new Set();
let fadeT = 0;
function setLeaf(i, k) {
  const t = W.trees[i];
  tmpQ.set(0, 0, 0, 1);
  tmpP.set(t.x, t.h / 2, t.z); tmpS.set(t.s * .3, t.h, t.s * .3);
  tmpM.compose(tmpP, tmpQ, tmpS); trunkIM.setMatrixAt(i, tmpM);
  tmpP.set(t.x, t.h + t.ch * .38, t.z); tmpS.set(t.cr * k, t.ch * k, t.cr * k);
  tmpM.compose(tmpP, tmpQ, tmpS); leafIM.setMatrixAt(i, tmpM);
  tmpP.set(t.x, t.h + t.ch * .85, t.z); tmpS.set(t.cr * .7 * k, t.ch * .75 * k, t.cr * .7 * k);
  tmpM.compose(tmpP, tmpQ, tmpS); leaf2IM.setMatrixAt(i, tmpM);
}
function fadeTick(dt) {
  fadeT -= dt;
  if (fadeT > 0) return;
  fadeT = .1;
  const ax = camera.position.x, az = camera.position.z, bx = P.x - ax, bz = P.z - az, len = bx * bx + bz * bz || 1;
  const now = new Set(), reach = Math.sqrt(len) + 6;
  for (let gx = -reach; gx <= reach; gx += GRID) for (let gz = -reach; gz <= reach; gz += GRID) {
    const list = W.grid.get(gkey(P.x + gx, P.z + gz));
    if (!list) continue;
    for (const id of list) {
      const t = W.trees[id];
      if (!t.alive) continue;
      const s = clamp(((t.x - ax) * bx + (t.z - az) * bz) / len, 0, .93);
      if (Math.hypot(ax + bx * s - t.x, az + bz * s - t.z) < t.cr * .95 + .3) now.add(id);
    }
  }
  let dirty = false;
  now.forEach(id => { if (!faded.has(id)) { faded.add(id); dirty = true; } setLeaf(id, .16); });
  faded.forEach(id => {
    if (now.has(id)) return;
    faded.delete(id);
    if (W.trees[id]) setTree(id);
    dirty = true;
  });
  if (dirty || now.size) treesDirty();
}

/* =====================================================================
   🌙 밤의 도전 · 새벽 성적표: 밤마다 목표 하나, 새벽에 별 1~3개
   ===================================================================== */
function chPick(night) {
  const rng = mulberry((R.seed ^ (night * 2654435)) >>> 0);
  const have = wallList().length;
  const pool = NIGHT_CH.filter(c => (c.min || 1) <= night && (c.walls || 0) <= have);
  const c = pool[Math.floor(rng() * pool.length)];
  return { id: c.id, night, g: c.mode === 'count' ? Math.round(c.g + (c.grow || 0) * (night - 1)) : 1, p: 0, fail: 0, hurt: 0 };
}
const chDef = c => (c ? NIGHT_CH.find(x => x.id === c.id) : null);
function chDone(c) {
  const d = chDef(c);
  return !!d && (d.mode === 'count' ? c.p >= c.g : !c.fail);
}
function chBump(id, n, asMax) {
  if (!R || !R.alive || !isNight()) return;
  const c = gdr().ch;
  if (!c || c.id !== id || c.p >= c.g) return;
  c.p = Math.min(c.g, asMax ? Math.max(c.p, n) : c.p + n);
  if (c.p >= c.g) { toast('🌟 밤의 도전 성공!'); sfx(1000, .15); }
}
function chTick(dt) {
  if (!isNight()) return;
  const g = gdr();
  if (!g.ch || g.ch.night !== R.night) {
    g.ch = chPick(R.night);
    const d = chDef(g.ch);
    setTimeout(() => { if (R && R.alive && isNight()) toast('🌙 밤의 도전: ' + d.em + ' ' + d.d(g.ch.g), 3600); }, 3400);
    return;
  }
  const c = g.ch;
  if (c.id === 'brave' && onSurface() && !inSafe(P.x, P.z)) chBump('brave', dt);
  if (c.fail) return;
  let broke = false;
  if (c.id === 'fire') broke = R.fire.fuel < FIRE_MAX[R.fire.lv] * .35 && R.pt > 8;
  else if (c.id === 'home') broke = R.pt > 10 && (!onSurface() || !inSafe(P.x, P.z));
  else if (c.id === 'safe') broke = c.hurt >= 25;
  else if (c.id === 'dark') broke = R.flash;
  else if (c.id === 'wall') broke = wallList().length < 2;
  if (broke) { c.fail = 1; toast('🌘 이번 밤의 도전은 놓쳤어요. 새벽까지 버텨요!'); }
}
XH.eat.push(() => { chBump('eat', 1); guideDone('eat'); });
XH.chop.push(n => { chBump('chop', n); guideDone('chop'); });
const _gdPickup = pickup;
pickup = function (it) {
  const ok = _gdPickup(it);
  if (ok) chBump('gather', 1);
  return ok;
};
function dawnReport(night) {
  const g = gdr(), c = g.ch && g.ch.night === night ? g.ch : null;
  const done = chDone(c), calm = !!c && c.hurt < R.maxHp * .35;
  const stars = 1 + (done ? 1 : 0) + (calm ? 1 : 0);
  const pts = stars * 4 + (done ? Math.min(10, night) : 0);
  const items = [];
  if (done) items.push(pick(night >= 10 ? ['medkit', 'fuel', 'coal', 'csteak'] : ['bandage', 'coal', 'apple', 'battery']));
  if (stars === 3) items.push(pick(['sheet', 'microwave', 'coal', 'carrot']));
  R.bench.pts += pts;
  items.forEach(k => f9put(k, 1));
  const d = gdm();
  d.stars += stars;
  if (done) d.ch++;
  if (pk('scrap')) R.bench.pts += pk('scrap') * 8;
  if (pk('carpent')) wallList().forEach(o => { o.p.hp = wallMaxHp(o.p.k); wallLook(o.p); });
  g.report = { night, stars, done, calm, pts, items, ch: c ? { id: c.id, g: c.g } : null };
  if (night % 2 === 1) g.picks++;
  g.ch = null;
  dawnWait = 4.6;
  guideDone('night');
  saveNow();
}
XH.dawn.push(n => { if (R && R.alive) dawnReport(n); });

function gdOverlay(id) {
  const d = document.createElement('div');
  d.className = 'ov';
  d.id = id;
  d.innerHTML = '<div class="card"></div>';
  document.body.appendChild(d);
  return d;
}
const ovDawn = gdOverlay('ovDawn');
let dawnWait = 0;
function renderDawn() {
  const g = gdr(), r = g.report, el = ovDawn.firstChild;
  let h = '<h2>🌅 새벽 보고</h2>';
  if (r) {
    const d = r.ch && chDef(r.ch);
    h += `<div class="gdStars">${[1, 2, 3].map(i => `<span class="${i <= r.stars ? 'on' : ''}">★</span>`).join('')}</div>
      <div class="gdChecks"><span>✅ ${r.night}번째 밤 생존</span>${d ? `<span>${r.done ? '✅' : '⬜'} ${d.em} ${d.d(r.ch.g)}</span>` : ''}<span>${r.calm ? '✅' : '⬜'} 큰 피해 없이 (체력의 35% 아래)</span></div>
      <p class="gdNote">보상: ⚙️ 고철 점수 +${r.pts}${r.items.map(k => ' · ' + IT[k].em + ' ' + IT[k].n).join('')}</p>`;
  }
  if (g.picks > 0) {
    if (!g.offer) g.offer = perkOffer(g.rerolled ? 1 : 0);
    h += `<h3>🃏 새벽 특기: 하나를 골라요${g.picks > 1 ? ' (남은 선택 ' + g.picks + ')' : ''}</h3><div class="gdCards">` + g.offer.map(id => {
      const p = PERKS.find(x => x.id === id), f = FAMILIES[p.f];
      return `<button class="gdCard r${p.r}" data-pk="${id}"><i>${p.em}</i><b>${p.n}</b><small>${p.t}</small><em style="color:${f.col}">${f.em} ${f.n} ${famCount(p.f)}/3 · ${PERK_RARE[p.r]}${pk(id) ? ' · 지금 ' + pk(id) + '단계' : ''}</em></button>`;
    }).join('') + '</div><div class="gdRow">' + (g.rerolled ? '' : '<button class="btn p" data-re="1">🎲 다시 뽑기 (판마다 1번)</button>') + '<button class="btn" data-skip="1">⚙️ 고철 +12 받기</button></div>';
  } else h += '<button class="btn g" data-ok="1">☀️ 새 하루 시작</button>';
  el.innerHTML = h;
  const after = () => {
    g.report = null;
    if (g.picks > 0) renderDawn();
    else ovDawn.classList.remove('on');
  };
  el.querySelectorAll('[data-pk]').forEach(b => { b.onclick = () => { if (perkTake(b.dataset.pk)) after(); }; });
  el.querySelectorAll('[data-re]').forEach(b => { b.onclick = () => { if (perkReroll()) renderDawn(); }; });
  el.querySelectorAll('[data-skip]').forEach(b => { b.onclick = () => { if (perkSkip()) after(); }; });
  el.querySelectorAll('[data-ok]').forEach(b => { b.onclick = () => { g.report = null; ovDawn.classList.remove('on'); }; });
}
function dawnTick(dt) {
  const g = gdr();
  if (!g.report && g.picks <= 0) return;
  dawnWait -= dt;
  if (dawnWait > 0 || anyPanel()) return;
  dawnWait = 1.5;
  closeAll();
  ovDawn.classList.add('on');
  renderDawn();
}

/* =====================================================================
   🧭 길잡이: 지금 할 일 · 방향 화살표 · 큰 지도
   ===================================================================== */
function guideDone(id) {
  const step = GUIDE.find(x => x.id === id), d = gdm();
  if (!step || d.done[id] || !R) return false;
  d.done[id] = 1;
  S.dia += step.dia;
  saveNow();
  setTimeout(() => { toast('✅ ' + step.em + ' ' + step.n + ' 해냈어요! 💎 +' + step.dia, 2200); sfx(880, .12); }, 500);
  return true;
}
const _gdFeedFire = feedFire;
feedFire = function () {
  const had = R.bag.length;
  _gdFeedFire();
  if (R.bag.length < had) guideDone('fire');
};
const _gdScrap = feedScrap;
feedScrap = function () {
  const had = R.bag.length;
  _gdScrap();
  if (R.bag.length < had) guideDone('scrap');
};
XH.chest.push(() => guideDone('chest'));
XH.kid.push(() => guideDone('kid'));
const nearestOf = (list, ok, pos) => {
  let best = null, bd = 1e9;
  for (const x of list) {
    if (ok && !ok(x)) continue;
    const q = pos ? pos(x) : x, d = dist2(q.x, q.z, P.x, P.z);
    if (d < bd && Math.hypot(q.x, q.z) < fogR) { bd = d; best = q; }
  }
  return best;
};
const CAMP_AT = { x: 0, z: 0 };
function guideTarget(to) {
  if (to === 'camp') return CAMP_AT;
  if (to === 'bench') return BENCH;
  if (to === 'tree') return nearestOf(W.trees, t => t.alive);
  if (to === 'fuel') return R.bag.some(k => IT[k].fuel) ? CAMP_AT : nearestOf(W.items, i => IT[i.k] && IT[i.k].fuel) || nearestOf(W.trees, t => t.alive);
  if (to === 'scrap') return R.bag.some(k => IT[k].scrap && !IT[k].fuel) ? BENCH : nearestOf(W.items, i => IT[i.k] && IT[i.k].scrap);
  if (to === 'food') return R.bag.some(k => IT[k].food) ? null : nearestOf(W.items, i => IT[i.k] && IT[i.k].food) || nearestOf(W.bushes, b => bushReady(b));
  if (to === 'chest') return nearestOf(W.chests, c => !c.open);
  if (to === 'kid') return nearestOf(W.kids, k => !k.saved && !k.follow, k => ({ x: k.hx, z: k.hz }));
  if (to === 'mob') return nearestOf(W.mobs, m => !m.dead && !m.def.passive);
  return null;
}
// 급한 일 → 처음 배우는 순서 → 직접 꽂은 핀 → 다음 모험 순서로 알려 줘요
function guideNow() {
  if (!onSurface()) return { em: '⛏️', t: '지하 탐험 중 · 광석을 캐고 올라와요', at: null };
  if (R.hp < R.maxHp * .3) return { em: '🩹', t: R.bag.some(k => IT[k].heal) ? '위험! 붕대나 약을 써요' : '위험! 모닥불 곁에서 쉬어요', at: R.bag.some(k => IT[k].heal) ? null : CAMP_AT, hot: 1 };
  if (R.fire.fuel < FIRE_MAX[R.fire.lv] * .25) return { em: '🔥', t: '모닥불이 꺼져 가요! 연료를 넣어요', at: guideTarget('fuel'), hot: 1 };
  if (R.hunger < 25) return { em: '🍖', t: '배고파요! 음식을 먹어요', at: guideTarget('food'), hot: 1 };
  if (W.kids.some(k => k.follow)) return { em: '🧒', t: '아이를 캠프로 데려다줘요', at: CAMP_AT };
  if (g9pin()) return { em: '📍', t: '내가 찍은 곳으로', at: g9pin() };
  if (isNight() && !inSafe(P.x, P.z) && !R.flash) return { em: '🏕️', t: '밤이에요. 모닥불 빛으로 돌아가요', at: CAMP_AT };
  const d = gdm().done, step = GUIDE.find(x => !d[x.id] && (x.id !== 'night' || isNight()) && (x.id !== 'skill' || gdr().gauge >= GAUGE_MAX) && (x.id !== 'wall' || wallStock() > 0 || R.bench.pts >= WALLS.wfence.c));
  if (step) return { em: step.em, t: step.n, at: guideTarget(step.to), step };
  if (R.bag.length >= sackCap()) return { em: '🎒', t: '주머니가 가득! 캠프에 가져가요', at: CAMP_AT };
  const kid = guideTarget('kid');
  if (kid) return { em: '🧒', t: '갇힌 아이를 구해요', at: kid };
  if (R.fire.lv < 6 && R.kids.some(k => k === 0)) return { em: '🔥', t: '모닥불을 키워 안개를 걷어요', at: guideTarget('fuel') };
  const ch = guideTarget('chest');
  return ch ? { em: '📦', t: '상자를 찾아요', at: ch } : { em: '🌲', t: '밤을 대비해 장작을 모아요', at: guideTarget('tree') };
}
function g9pin() {
  const p = R.gd && R.gd.pin;
  if (p && dist2(p.x, p.z, P.x, P.z) < 5) { R.gd.pin = null; toast('📍 찍은 곳에 도착했어요'); return null; }
  return p || null;
}
const gdChip = document.createElement('button');
gdChip.id = 'gdChip';
gdChip.className = 'chip';
$('hud').insertBefore(gdChip, $('night').nextSibling);
gdChip.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); openGuide(); });
const arrow = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.1, 4).rotateX(Math.PI / 2), basic(0xfde047, { transparent: true, opacity: .9, depthTest: false }));
arrow.visible = false;
arrow.renderOrder = 5;
scene.add(arrow);
let gdAt = null, gdT = 0, chipSig = '';
function guideTick(dt) {
  gdT -= dt;
  if (gdT <= 0) {
    gdT = .3;
    const now = guideNow();
    gdAt = now.at;
    const dist = gdAt ? Math.round(dist2(gdAt.x, gdAt.z, P.x, P.z)) : 0;
    const c = isNight() ? gdr().ch : null, cd = chDef(c);
    const sub = cd ? `${cd.em} ${cd.n} ${cd.mode === 'count' ? Math.floor(c.p) + '/' + c.g : c.fail ? '실패' : '지키는 중'}` : '';
    const sig = now.em + now.t + (dist > 4 ? dist : '') + sub + (now.hot || '');
    if (sig !== chipSig) {
      chipSig = sig;
      gdChip.classList.toggle('hot', !!now.hot);
      gdChip.innerHTML = `<span>${now.em} ${now.t}${dist > 4 ? ' <u>' + dist + 'm</u>' : ''} <u>▸</u></span>${sub ? `<small class="${c.p >= c.g && cd.mode === 'count' ? 'ok' : ''}">${sub}</small>` : ''}`;
    }
    explore();
  }
  const d = gdAt ? dist2(gdAt.x, gdAt.z, P.x, P.z) : 0;
  arrow.visible = d > 5;
  if (arrow.visible) {
    const a = Math.atan2(gdAt.x - P.x, gdAt.z - P.z), r = 2.3 + Math.sin(P.t * 5) * .2;
    arrow.position.set(P.x + Math.sin(a) * r, .35, P.z + Math.cos(a) * r);
    arrow.rotation.y = a;
  }
}
// 걸어 본 곳 둘레를 지도에 밝혀요
function explore() {
  const seen = gdr().seen, ci = Math.floor(P.x / SEEN_C) + SEEN_N / 2, cj = Math.floor(P.z / SEEN_C) + SEEN_N / 2;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) seen[(ci + i) * 100 + cj + j] = 1;
}
const isSeen = (x, z) => !!R.gd.seen[(Math.floor(x / SEEN_C) + SEEN_N / 2) * 100 + Math.floor(z / SEEN_C) + SEEN_N / 2];
let mapSpan = 100;
function drawBigMap(cvs) {
  const c = cvs.getContext('2d'), W2 = cvs.width / 2;
  mapSpan = fogR + 14;
  const s = W2 / mapSpan, X = x => W2 + x * s;
  c.clearRect(0, 0, cvs.width, cvs.width);
  c.fillStyle = '#05100a'; c.fillRect(0, 0, cvs.width, cvs.width);
  c.save();
  c.beginPath(); c.arc(W2, W2, fogR * s, 0, 6.29); c.clip();
  c.fillStyle = '#16291a'; c.fillRect(0, 0, cvs.width, cvs.width);
  c.fillStyle = '#31572c';
  for (const k in R.gd.seen) {
    const i = Math.floor(k / 100) - SEEN_N / 2, j = (k % 100) - SEEN_N / 2;
    c.fillRect(X(i * SEEN_C), X(j * SEEN_C), SEEN_C * s + 1, SEEN_C * s + 1);
  }
  c.restore();
  c.strokeStyle = '#b91c1c'; c.lineWidth = 4;
  c.beginPath(); c.arc(W2, W2, fogR * s, 0, 6.29); c.stroke();
  c.strokeStyle = '#f97316aa'; c.setLineDash([8, 6]);
  c.beginPath(); c.arc(W2, W2, safeR() * s, 0, 6.29); c.stroke();
  c.setLineDash([]);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const put = (x, z, em, size) => { c.font = (size || 24) + 'px sans-serif'; c.fillStyle = '#fff'; c.fillText(em, X(x), X(z)); };
  const known = o => Math.hypot(o.x, o.z) < fogR && isSeen(o.x, o.z);
  if (FX9) {
    FX9.ponds.filter(known).forEach(p => put(p.x, p.z, '🎣'));
    FX9.sites.filter(known).forEach(p => put(p.x, p.z, SITES[p.type].em));
  }
  W.chests.filter(o => !o.open && known(o)).forEach(o => put(o.x, o.z, '📦', 20));
  W.kids.forEach(k => { if (!k.saved) put(k.hx, k.hz, KIDS[k.i].em, 30); });
  wallList().forEach(o => {
    const dx = Math.cos(o.p.a) * WALL_HALF, dz = -Math.sin(o.p.a) * WALL_HALF;
    c.strokeStyle = '#fcd34d'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(X(o.p.x - dx), X(o.p.z - dz)); c.lineTo(X(o.p.x + dx), X(o.p.z + dz)); c.stroke();
  });
  put(0, 0, '🔥', 30);
  if (ugEntrance) put(ugEntrance.x, ugEntrance.z, '⛏️', 22);
  if (R.gd.pin) put(R.gd.pin.x, R.gd.pin.z, '📍', 32);
  c.save();
  c.translate(X(P.x), X(P.z)); c.rotate(-P.face + Math.PI);
  c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, -14); c.lineTo(10, 10); c.lineTo(0, 4); c.lineTo(-10, 10); c.closePath(); c.fill(); c.stroke();
  c.restore();
}
function setPin(x, z) {
  const r = Math.hypot(x, z);
  if (r > fogR - 3) { x *= (fogR - 3) / r; z *= (fogR - 3) / r; }
  gdr().pin = { x: +x.toFixed(1), z: +z.toFixed(1) };
  chipSig = ''; gdT = 0;
  sfx(900, .08);
}

const ovGuide = gdOverlay('ovGuide');
const GD_TABS = [['todo', '🧭 할 일'], ['map', '🗺️ 지도'], ['wall', '🧱 울타리'], ['skill', '💥 필살기'], ['perk', '🃏 특기']];
let gdTab = 'todo';
const GD_VIEW = {
  todo() {
    const now = guideNow(), done = gdm().done, c = R.gd.ch, cd = chDef(c);
    let h = `<div class="row"><div class="em">${now.em}</div><div class="tx"><b>${now.t}</b><small>${now.step ? now.step.d : '노란 화살표를 따라가요'}</small></div></div>`;
    h += cd ? `<div class="row"><div class="em">🌙</div><div class="tx"><b>오늘 밤의 도전: ${cd.n}</b><small>${cd.d(c.g)}${cd.mode === 'count' ? ' · ' + Math.floor(c.p) + '/' + c.g : c.fail ? ' · 실패' : ' · 지키는 중'}</small></div></div>` : '<p class="gdNote">🌙 밤이 되면 도전이 하나 생겨요. 새벽에 별(★)을 받아요.</p>';
    h += `<h3>처음 배우기 ${GUIDE.filter(x => done[x.id]).length} / ${GUIDE.length}</h3>`;
    GUIDE.forEach(x => { h += `<div class="row" style="opacity:${done[x.id] ? .5 : 1}"><div class="em">${done[x.id] ? '✅' : x.em}</div><div class="tx"><b>${x.n}</b><small>${x.d} · 💎 ${x.dia}</small></div></div>`; });
    return h;
  },
  map() {
    return `<canvas id="gdMap" width="600" height="600"></canvas><p class="gdNote">지도를 누르면 📍 핀이 꽂히고 화살표가 안내해요. 걸어 본 곳이 밝아져요.</p>${R.gd.pin ? '<button class="btn" data-unpin="1">📍 핀 지우기</button>' : ''}`;
  },
  wall() {
    const g = R.gd, list = wallList();
    let h = '<p class="gdNote">제작대에서 만들고, 원하는 곳을 바라보며 🧱 버튼(Z 키)을 눌러요. 점프하면 넘을 수 있어요.</p>';
    Object.keys(WALLS).forEach(k => {
      const w = WALLS[k], n = g.kits[k] | 0;
      h += `<div class="row"><div class="em">${w.em}</div><div class="tx"><b>${w.n} · ${n}개</b><small>내구 ${wallMaxHp(k)} · 제작대 Lv.${w.lv} · 수리 ${IT[w.fix].em}${w.thorn ? ' · 때린 적도 다쳐요' : ''}</small></div><button class="${wallNext() === k ? 'eq' : n ? '' : 'dis'}" data-wsel="${k}">${wallNext() === k ? '선택됨' : '선택'}</button></div>`;
    });
    if (wallStock() > 0) h += '<button class="btn y" data-ring="1">⭕ 캠프 둘레에 한 번에 세우기 (' + wallStock() + '개 보유)</button>';
    h += `<h3>세워 둔 울타리 ${list.length} / ${WALL_MAX}</h3>`;
    list.forEach((o, i) => { h += `<div class="row"><div class="em">${WALLS[o.p.k].em}</div><div class="tx"><b>${Math.round(dist2(o.p.x, o.p.z, P.x, P.z))}m 거리</b><small>내구 ${Math.ceil(o.p.hp)} / ${wallMaxHp(o.p.k)}</small></div><button data-wrm="${i}">${o.p.hp >= wallMaxHp(o.p.k) - 1 ? '거두기' : '치우기'}</button></div>`; });
    return h;
  },
  skill() {
    let h = `<p class="gdNote">지금 게이지 ${Math.floor(R.gd.gauge)}% · 때리고 쓰러뜨리면 차올라요 (X 키) · 최고 연속 처치 ${gdm().combo}</p>`;
    Object.keys(SKILLS).forEach(id => {
      const s = SKILLS[id], open = skillOpen(id), sel = skillSel() === id;
      h += `<div class="row" style="opacity:${open ? 1 : .55}"><div class="em">${open ? s.em : '🔒'}</div><div class="tx"><b>${s.n}</b><small>${open ? s.t : '최고 기록 ' + s.need + '밤을 넘기면 열려요'}</small>${open ? `<small>숙련 ${skillLv(id)}단계 · ${skillUses(id)}번 사용${skillLv(id) < MASTERY.length ? ' (다음 ' + MASTERY[skillLv(id)] + '번)' : ' (최고)'}</small>` : ''}</div>${open ? `<button class="${sel ? 'eq' : ''}" data-sk="${id}">${sel ? '사용 중' : '고르기'}</button>` : ''}</div>`;
    });
    return h;
  },
  perk() {
    let h = '<div class="stats">' + Object.keys(FAMILIES).map(f => `<span style="color:${famOn(f) ? FAMILIES[f].col : '#fff8'}">${FAMILIES[f].em} ${famCount(f)}/3</span>`).join('') + '</div>';
    Object.keys(FAMILIES).forEach(f => { if (famOn(f)) h += `<p class="gdNote">${FAMILIES[f].em} 묶음 효과: ${FAMILIES[f].bonus}</p>`; });
    const own = PERKS.filter(p => pk(p.id) > 0);
    if (R.gd.picks > 0) h += `<button class="btn y" data-pickopen="1">🃏 아직 고르지 않은 특기 ${R.gd.picks}개</button>`;
    h += own.map(p => `<div class="row"><div class="em">${p.em}</div><div class="tx"><b>${p.n}${p.max > 1 ? ' ' + pk(p.id) + '/' + p.max : ''}</b><small>${p.t}</small></div></div>`).join('');
    return h || '';
  }
};
function renderGuide() {
  gdr();
  const el = ovGuide.firstChild, keep = el.scrollTop;
  let body = GD_VIEW[gdTab]();
  if (gdTab === 'perk' && !PERKS.some(p => pk(p.id))) body += '<p class="gdNote">아직 특기가 없어요. 밤을 버티면 새벽에 골라요 (1·3·5…번째 새벽).</p>';
  el.innerHTML = '<div class="tabs">' + GD_TABS.map(t => `<button class="${t[0] === gdTab ? 'on' : ''}" data-tab="${t[0]}">${t[1]}</button>`).join('') + '</div>' + body + '<button class="btn" data-x="1">계속하기</button>';
  el.scrollTop = keep;
  const q = (sel, fn) => el.querySelectorAll(sel).forEach(b => { b.onclick = () => fn(b); });
  q('[data-tab]', b => { gdTab = b.dataset.tab; el.scrollTop = 0; renderGuide(); });
  q('[data-x]', () => ovGuide.classList.remove('on'));
  q('[data-unpin]', () => { R.gd.pin = null; chipSig = ''; renderGuide(); });
  q('[data-wsel]', b => { R.gd.wallSel = b.dataset.wsel; renderGuide(); });
  q('[data-wrm]', b => { removeWall(+b.dataset.wrm); renderGuide(); });
  q('[data-ring]', () => { ringWalls(); renderGuide(); });
  q('[data-sk]', b => { skillPick(b.dataset.sk); renderGuide(); });
  q('[data-pickopen]', () => { ovGuide.classList.remove('on'); dawnWait = 0; });
  const map = el.querySelector('#gdMap');
  if (map) {
    drawBigMap(map);
    map.onclick = e => {
      const r = map.getBoundingClientRect();
      setPin(((e.clientX - r.left) / r.width * 2 - 1) * mapSpan, ((e.clientY - r.top) / r.height * 2 - 1) * mapSpan);
      renderGuide();
    };
  }
}
function openGuide(tab) {
  if (!R || !R.alive) return;
  closeAll();
  if (tab) gdTab = tab;
  ovGuide.classList.add('on');
  renderGuide();
}
$('mini').addEventListener('pointerdown', e => { e.preventDefault(); openGuide('map'); });
addEventListener('keydown', e => {
  if (e.repeat || !R || !R.alive || anyPanel()) return;
  if (e.code === 'KeyX') useSkill();
  if (e.code === 'KeyZ') placeWall();
  if (e.code === 'KeyM') openGuide('map');
});

// 보조 버튼: 필살기 · 울타리
const skillBtn = f9button('cSkill', useSkill), wallBtn = f9button('cWall', placeWall);
let btnSig = '';
function btnTick() {
  const s = SKILLS[skillSel()], pct = Math.floor(R.gd.gauge), k = onSurface() ? wallNext() : '';
  const sig = s.em + pct + k + (k ? R.gd.kits[k] : '');
  if (sig === btnSig) return;
  btnSig = sig;
  skillBtn.style.display = 'block';
  skillBtn.textContent = s.em;
  skillBtn.classList.toggle('full', pct >= GAUGE_MAX);
  skillBtn.style.background = `conic-gradient(${pct >= GAUGE_MAX ? '#f59e0b' : '#38bdf8aa'} ${pct}%, #0b1226cc ${pct}%)`;
  wallBtn.style.display = k ? 'block' : 'none';
  if (k) wallBtn.innerHTML = WALLS[k].em + '<b>' + R.gd.kits[k] + '</b>';
}
// 근처의 다친 울타리는 고칠 수 있어요
const _gdCtx = findCtx;
findCtx = function () {
  const L = _gdCtx();
  if (!R || !R.alive || !W || !onSurface()) return L;
  const o = wallList().find(x => x.p.hp < wallMaxHp(x.p.k) - 1 && dist2(x.p.x, x.p.z, P.x, P.z) < 2.6);
  if (o && L.length < 3) L.push({ id: 'wfix' + Math.ceil(o.p.hp), t: '🔧 울타리 고치기 (' + IT[WALLS[o.p.k].fix].em + ' 1)', fn: () => repairWall(o), c: 'b2' });
  return L;
};
const _gdBuild = buildWorld;
buildWorld = function (seed) {
  faded.clear();
  gdr();
  _gdBuild(seed);
  combo = comboT = mendT = gdShake = 0;
  gdT = 0; chipSig = btnSig = ''; gdAt = null; dawnWait = 2;
  NUMS.forEach(n => { n.sp.visible = false; });
};
const _gdUpdate = update;
update = function (dt) {
  _gdUpdate(dt);
  if (!R || !W || !R.alive) { arrow.visible = false; threatHide(); return; }
  numTick(dt);
  if (anyPanel()) return;
  gdr();
  if (comboT > 0) comboT -= dt;
  gdShake = Math.max(0, gdShake - dt * 1.8);
  chTick(dt);
  magnetTick(dt);
  guideTick(dt);
  btnTick();
  fadeTick(dt);
  threatTick(dt);
  dawnTick(dt);
};

/* =====================================================================
   ⚠️ 위협 표시: 화면 밖에서 나를 노리는 적의 방향을 가장자리에 알려 줘요
   ===================================================================== */
const threats = [];
for (let i = 0; i < 4; i++) {
  const d = document.createElement('div');
  d.className = 'gdThreat';
  document.body.appendChild(d);
  threats.push(d);
}
const projV = new THREE.Vector3();
let threatT = 0;
function threatHide() { threats.forEach(d => { d.style.display = 'none'; }); }
function threatTick(dt) {
  threatT -= dt;
  if (threatT > 0) return;
  threatT = .15;
  const list = [];
  for (const m of W.mobs) {
    if (m.dead || m.special || m.def.passive || !(m.state === 'chase' || m.raid)) continue;
    const d = dist2(m.x, m.z, P.x, P.z);
    if (d < 24) list.push({ x: m.x, z: m.z, d, em: m.def.human ? '🔴' : '🐾' });
  }
  for (const [st, em] of [[W.deer, '🦌'], [W.owl, '🦉']]) if (st && onSurface() && isNight()) {
    const d = dist2(st.x, st.z, P.x, P.z);
    if (d < 30) list.push({ x: st.x, z: st.z, d, em });
  }
  list.sort((a, b) => a.d - b.d);
  let used = 0;
  for (const t of list) {
    if (used >= threats.length) break;
    projV.set(t.x, 1, t.z).applyMatrix4(camera.matrixWorldInverse);
    const behind = projV.z > 0;
    projV.applyMatrix4(camera.projectionMatrix);
    if (!behind && Math.abs(projV.x) < .95 && Math.abs(projV.y) < .95) continue;
    const a = Math.atan2(behind ? -Math.abs(projV.y) - .5 : projV.y, behind ? -projV.x : projV.x);
    const el = threats[used++];
    el.style.display = 'block';
    el.style.left = (50 + Math.cos(a) * 34) + '%';
    el.style.top = (48 - Math.sin(a) * 36) + '%';
    el.textContent = t.em + ' ' + Math.round(t.d) + 'm';
  }
  for (let i = used; i < threats.length; i++) threats[i].style.display = 'none';
}

/* ---------- 캠프 둘레에 한 번에 세우기 · 판 끝 요약 ---------- */
function ringWalls() {
  if (!R || !R.alive || !W || !onSurface()) return 0;
  const rad = clamp(safeR() || 10, 9, 16), slots = Math.floor(6.283 * rad / (WALL_HALF * 2 + .5));
  let made = 0;
  for (let i = 0; i < slots && wallList().length < WALL_MAX; i++) {
    const k = wallNext(), t = i / slots * 6.283, x = +(Math.sin(t) * rad).toFixed(2), z = +(Math.cos(t) * rad).toFixed(2);
    if (!k) break;
    if (dist2(x, z, BENCH.x, BENCH.z) < 2.6 || wallList().some(o => dist2(o.p.x, o.p.z, x, z) < 2.6)) continue;
    const p = { k, x, z, a: +t.toFixed(3), t: 0, hp: wallMaxHp(k) };
    gdr().kits[k]--;
    R.placed.push(p);
    spawnPlaced(p);
    made++;
  }
  if (made) {
    gdm().walls += made;
    guideDone('wall');
    sfx(260, .2, 'square', .07);
    saveNow();
  }
  toast(made ? '🧱 캠프 둘레에 ' + made + '개를 세웠어요' : '세울 울타리나 빈자리가 없어요');
  return made;
}
const _gdEnd = endRun;
endRun = function (won, src, bonus) {
  const own = R && obj(R.gd) ? PERKS.filter(p => pk(p.id) > 0) : [];
  _gdEnd(won, src, bonus);
  threatHide();
  arrow.visible = false;
  const b = $('toLobby');
  if (!b || !own.length) return;
  const box = document.createElement('div');
  box.className = 'stats';
  box.innerHTML = own.map(p => `<span>${p.em} ${p.n}${pk(p.id) > 1 ? ' ×' + pk(p.id) : ''}</span>`).join('');
  b.parentNode.insertBefore(box, b);
};

/* =====================================================================
   📘 생존 기록 (로비) · 별 보상 · 업적
   ===================================================================== */
const starReady = i => gdm().stars >= STAR_REW[i].n && !gdm().claim[STAR_REW[i].n];
const starAnyReady = () => STAR_REW.some((x, i) => starReady(i));
function starClaim(i) {
  const r = STAR_REW[i];
  if (!r || !starReady(i)) return false;
  gdm().claim[r.n] = 1;
  xGive(r.dia, r.totem || 0);
  toast('⭐ 별 ' + r.n + '개 보상! ' + xRewardText(r.dia, r.totem || 0));
  return true;
}
MORE.unshift({
  id: 'gd', em: '🌟', n: '생존 기록', d: '새벽 별 · 특기 도감',
  badge: starAnyReady,
  html() {
    const d = gdm();
    let h = `<div class="stats"><span>⭐ 모은 별 ${d.stars}</span><span>🌙 도전 성공 ${d.ch}</span><span>🔗 최고 연속 ${d.combo}</span><span>🧱 세운 울타리 ${d.walls}</span></div>`;
    h += '<h3>⭐ 별 보상</h3><p class="gdNote">새벽마다 별 1~3개를 받아요. 도전을 이루고 큰 피해 없이 버티면 3개!</p>';
    STAR_REW.forEach((r, i) => {
      const got = d.claim[r.n];
      h += `<div class="row" style="opacity:${got ? .55 : 1}"><div class="em">${got ? '✅' : '⭐'}</div><div class="tx"><b>별 ${r.n}개</b><small>${Math.min(d.stars, r.n)} / ${r.n} · 보상 ${xRewardText(r.dia, r.totem || 0)}</small></div>${starReady(i) ? `<button class="eq" data-star="${i}">받기</button>` : ''}</div>`;
    });
    h += `<h3>🃏 특기 도감 ${PERKS.filter(p => d.cards[p.id]).length} / ${PERKS.length}</h3>`;
    Object.keys(FAMILIES).forEach(f => {
      h += `<p class="gdNote" style="color:${FAMILIES[f].col}">${FAMILIES[f].em} ${FAMILIES[f].n} · 3종류 묶음: ${FAMILIES[f].bonus}</p><div class="gdDex">` + PERKS.filter(p => p.f === f).map(p => d.cards[p.id] ? `<span><i>${p.em}</i><b>${p.n}</b><small>${p.t}</small></span>` : '<span class="no"><i>❔</i><b>???</b><small>새벽에 만나 보세요</small></span>').join('') + '</div>';
    });
    return h;
  },
  bind(q) { q('[data-star]').forEach(b => { b.onclick = () => { starClaim(+b.dataset.star); renderLobby(); }; }); }
});
ACH_LIST.push(
  { id: 'gdstar', em: '⭐', n: '별 수집가', d: '새벽 별 30개 모으기', g: 30, v: () => gdm().stars, dia: 10 },
  { id: 'gdch', em: '🌙', n: '밤의 도전자', d: '밤의 도전 15번 성공', g: 15, v: () => gdm().ch, dia: 12 },
  { id: 'gdcombo', em: '🔗', n: '멈추지 않는 손', d: '8연속 처치 만들기', g: 8, v: () => gdm().combo, dia: 10 },
  { id: 'gdskill', em: '💥', n: '필살의 달인', d: '필살기 50번 쓰기', g: 50, v: () => gdm().skills, dia: 12 },
  { id: 'gdwall', em: '🧱', n: '성벽 건축가', d: '울타리 40개 세우기', g: 40, v: () => gdm().walls, dia: 10 },
  { id: 'gddex', em: '🃏', n: '특기 박사', d: '특기 20종류 만나 보기', g: 20, v: () => Object.keys(gdm().cards).length, dia: 20, totem: 1 }
);

window.__f99 = { ug: () => ({ UG: () => UG, ugr, ugm, ugEnter, ugDescend, ugClimb, ugLeave, ugPlan, ugDistances, ugForge, ugMake, ugUse, ugBoom, ugMine, ugBreakOre, ugNearestOre, ugGainOre, ugOffer, ugTakeRelic, ugOpenChest, ugDoEvent, ugOpen, ugStoryClaim, ugStoryReady, ugOrders, ugDeliver, ugBuyPerk, ugDepthClaim, ugSpawn, ugEntrance: () => ugEntrance, ugSolid, ugColOf, ugRowOf, snapshot: () => snapshot(), UG_EVENTS, UG_X, FORGE, RELICS }), f9: () => ({ f9r, f9m, wxId, weatherAt, setWx: v => { wxForce = v; }, FS, fishStart, fishBite, fishPull, plantSeed, reapCrop, waterCrop, smokerPut, smokerTake, drinkWater, throwItem, throwCycle, bossSpawn, bossAlive, petFeed, petCommand, useSite, siteReady, crateDrop, crateOpen, reqList, reqState, f9req, reqClaim, traderDeals, trade, openCamp, f9buff, giveBuff, inBeam, nearLamp, FX: () => FX9, hurtPlayer: (a, b) => hurtPlayer(a, b), IT, MOB, DEALS, ACH_LIST, achClaim, saveNow, showLobby, closeAll, harvest, useItem, mergeMeta, setS: v => { S = v; }, openPanel }), damageMob, ext: () => ({ EVENTS, evTrigger, dqToday, wkToday, QUIZ, MORE, XH, KITS, CURSES, RESEARCH, rsStart, rsTick, rsLv, DIFFS, BLESS, TALENTS, tRank, lvAddXp, lvInfo, wsBegin, atStamp, luOpen, scAnswer, scToday, evShow, buSet, tsMake, seClaim, cbkKinds }), LB, enterHub, updateLobby, teleportGo, S: () => S, R: () => R, W: () => W, P, cam, startRun, step: update, attack, feedFire, feedScrap, craft, pickup, openChest, spawnMob, spawnStalker, saveKid, die, updateTime, findCtx, toggleLight, useItem, eatBest, upgradeBench, renderLobby, rbBuy, showLobby, setLobbyTab: t => { lobbyTab = t; renderLobby(); } };

{const _ib=endRun;endRun=function(){const r=_ib.apply(this,arguments);try{window.SBXIB&&SBXIB.fire('e')}catch(e){}return r}}
/* ===== 📺 광고 보상 (FloxLand 소개 영상) ===== */
if (window.SBXAD) SBXAD.mount({ game: 'forest99', ib:{gain:m=>{const r=Math.max(1,Math.round(5*m));S.dia+=r;saveNow();return '💎 +'+r},lose:m=>{const r=Math.min(S.dia,Math.round(5*m));S.dia-=r;saveNow();return r?'💎 -'+r:''}}, text: () => '💎 다이아 10개', give: () => { S.dia += 10; saveNow(); toast('💎 +10'); return '💎 다이아 10개!'; } });

})();
