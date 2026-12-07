/* ============================================================
   💩 똥 장사 타이쿤 — 데이터 / 저장
   하수구에서 친구들이 똥을 싸면 모아서 창고에 넣고, 상인이 팔아 부가티를 사요!
   ============================================================ */
'use strict';
const T = THREE;
const $ = SBX.$;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => SBX.fmt(n);
const money = n => '$' + fmt(n);
const today = () => new Date().toISOString().slice(0, 10);

const CAR_PRICE = 1000000;
const SLOTS = 8, STALLS = 6;

// 친구 종류: price 고용비, rate 초당 똥, val 똥 하나의 값
const FRIENDS = [
  { id: 'kid', n: '꼬마 친구', e: '🧒', price: 100, rate: 0.16, val: 3, col: 0xfbbf24 },
  { id: 'dog', n: '멍멍이', e: '🐶', price: 900, rate: 0.2, val: 7, col: 0xd97706 },
  { id: 'pig', n: '꿀꿀이', e: '🐷', price: 7000, rate: 0.25, val: 16, col: 0xf9a8d4 },
  { id: 'ele', n: '코끼리', e: '🐘', price: 55000, rate: 0.3, val: 42, col: 0x94a3b8 },
  { id: 'dino', n: '공룡', e: '🦖', price: 420000, rate: 0.35, val: 125, col: 0x4ade80 }
];
const FMAP = {}; FRIENDS.forEach(f => { FMAP[f.id] = f; });
const FRIEND_LV_MAX = 5;
const friendUpCost = (f, lv) => Math.round(f.price * 0.8 * Math.pow(2.1, lv));
const friendMul = lv => 1 + (lv - 1) * 0.35;

// 상인 레벨 1~5: 파는 속도와 값 보정
const DEALER_COST = [150, 1000, 6500, 32000, 160000, 650000];
const DEALER_LV_MAX = 5;
const DEALER_PRICE_MUL = [1, 1.5, 2.2, 3.2, 4.6];
const DEALER_SPEED = [5, 4.2, 3.5, 2.9, 2.4];
const dealerUpCost = (stall, lv) => Math.round(DEALER_COST[stall] * 0.9 * Math.pow(2.3, lv));
const DEALER_NAMES = ['똥 장사 철수', '흥정왕 영희', '능청 삼촌', '뚱보 사장', '수염 아저씨', '미스 똥순'];

// 강화
const UPGRADES = [
  { id: 'carry', n: '큰 가방', e: '🎒', d: '한 번에 들 수 있는 똥 +4', max: 8, base: 60, grow: 1.9 },
  { id: 'wh', n: '넓은 창고', e: '🏚️', d: '창고 용량 +40', max: 10, base: 120, grow: 1.9 },
  { id: 'box', n: '큰 수거함', e: '📦', d: '친구 수거함 용량 +8', max: 8, base: 90, grow: 1.9 },
  { id: 'speed', n: '날쌘 다리', e: '👟', d: '이동 속도 +8%', max: 6, base: 200, grow: 2 },
  { id: 'haggle', n: '흥정 교육', e: '💬', d: '판매 값 +10%', max: 10, base: 300, grow: 2 },
  { id: 'resist', n: '튼튼한 배', e: '💪', d: '친구가 쓰러지는 횟수 감소', max: 6, base: 250, grow: 2 },
  { id: 'robot', n: '수거 로봇', e: '🤖', d: '수거함의 똥을 창고로 자동 이동', max: 5, base: 15000, grow: 3.2 },
  { id: 'luck', n: '황금 똥 확률', e: '✨', d: '황금 똥(값 ×10)이 나올 확률', max: 6, base: 2500, grow: 2.2 }
];
const UMAP = {}; UPGRADES.forEach(u => { UMAP[u.id] = u; });
const upCost = (u, lv) => Math.round(u.base * Math.pow(u.grow, lv));

// 이벤트
const EVENTS = [
  { id: 'vip', n: '🕴️ VIP 손님 등장!', d: '다음 6번 판매가 3배!', dur: 0 },
  { id: 'flood', n: '🌧️ 하수구 범람!', d: '30초 동안 똥이 2배로 나와요', dur: 30 },
  { id: 'raid', n: '🚨 단속 나왔다!', d: '15초 동안 상인이 쉬어요. 뇌물을 주면 넘어가요', dur: 15 },
  { id: 'rush', n: '🔥 똥 대란!', d: '40초 동안 손님이 두 배로 몰려와요', dur: 40 },
  { id: 'gold', n: '🌟 황금 시간!', d: '25초 동안 황금 똥이 잘 나와요', dur: 25 }
];

// 하루 의뢰 풀
const QUEST_POOL = [
  { k: 'collect', n: '똥 {x}개 모으기', e: '💩', g: [30, 80, 160] },
  { k: 'sell', n: '똥 {x}개 팔기', e: '💰', g: [30, 80, 160] },
  { k: 'kick', n: '쓰러진 친구 {x}번 깨우기', e: '🦶', g: [3, 6, 10] },
  { k: 'earn', n: '{x}달러 벌기', e: '💵', g: [500, 3000, 20000] },
  { k: 'drop', n: '창고에 {x}번 넣기', e: '🏚️', g: [5, 12, 25] },
  { k: 'gold', n: '황금 똥 {x}개 찾기', e: '✨', g: [1, 2, 4] }
];

const ACHS = [
  { id: 'first', n: '첫 똥', d: '똥 1개 줍기', k: 'collected', v: 1, r: 20 },
  { id: 'c100', n: '똥 수집가', d: '똥 100개 줍기', k: 'collected', v: 100, r: 100 },
  { id: 'c1k', n: '똥 박사', d: '똥 1,000개 줍기', k: 'collected', v: 1000, r: 600 },
  { id: 'c10k', n: '똥 대부', d: '똥 10,000개 줍기', k: 'collected', v: 10000, r: 8000 },
  { id: 's100', n: '첫 장사', d: '똥 100개 팔기', k: 'sold', v: 100, r: 150 },
  { id: 's2k', n: '단골 장사꾼', d: '똥 2,000개 팔기', k: 'sold', v: 2000, r: 1500 },
  { id: 's20k', n: '똥 재벌', d: '똥 20,000개 팔기', k: 'sold', v: 20000, r: 20000 },
  { id: 'e1k', n: '천 달러', d: '누적 $1,000 벌기', k: 'earned', v: 1000, r: 100 },
  { id: 'e100k', n: '십만 달러', d: '누적 $100,000 벌기', k: 'earned', v: 100000, r: 5000 },
  { id: 'e1m', n: '백만장자', d: '누적 $1,000,000 벌기', k: 'earned', v: 1000000, r: 50000 },
  { id: 'f3', n: '친구 셋', d: '친구 3명 고용', k: 'friends', v: 3, r: 200 },
  { id: 'f8', n: '하수구 파티', d: '친구 8명 고용', k: 'friends', v: 8, r: 3000 },
  { id: 'd3', n: '상인 팀', d: '상인 3명 고용', k: 'dealers', v: 3, r: 500 },
  { id: 'd6', n: '똥 시장', d: '상인 6명 고용', k: 'dealers', v: 6, r: 12000 },
  { id: 'k10', n: '구급 대원', d: '쓰러진 친구 10번 깨우기', k: 'kicks', v: 10, r: 150 },
  { id: 'k100', n: '발차기 명인', d: '쓰러진 친구 100번 깨우기', k: 'kicks', v: 100, r: 2500 },
  { id: 'g1', n: '황금 똥!', d: '황금 똥 1개 찾기', k: 'golds', v: 1, r: 400 },
  { id: 'g25', n: '황금 손', d: '황금 똥 25개 찾기', k: 'golds', v: 25, r: 8000 },
  { id: 'ev10', n: '사건 사고', d: '이벤트 10번 겪기', k: 'events', v: 10, r: 600 },
  { id: 'car', n: '부가티 오너', d: '부가티 구입', k: 'car', v: 1, r: 100000 }
];

const STORY_START = [
  '🕴️ 조폭: "어이, 너! 이 동네에서 장사하려면 신고식을 해야지."',
  '🕴️ 조폭: "내 부가티가 얼마나 멋진지 아냐? 너 같은 꼬마는 평생 못 사."',
  '🧒 나: "두고 보세요. 똥을 팔아서라도 부가티를 사고 말 거예요!"',
  '🚽 하수구로 내려가 친구들을 고용하고, 똥을 모아 팔아 보세요. 💰 $1,000,000을 모으면 부가티를 살 수 있어요!'
];
const STORY_END = [
  '🕴️ 조폭이 갑자기 나타났어요. "그게… 부가티냐?"',
  '🧒 나: "네. 파란색이에요." (파란 부가티를 보여 준다)',
  '🕴️ 조폭이 버튼 하나를 가져와요. "그럼 내 건 이렇게 해야지."',
  '💥 "펑!" 조폭의 부가티가 폭발했어요…',
  '🏆 똥 장사로 부가티를 산 전설이 되었어요!'
];

function defSave() {
  return {
    v: 1, money: 60, total: 0, collected: 0, sold: 0, earned: 0, kicks: 0, golds: 0, events: 0, car: 0, rebirth: 0, bonus: 0,
    carry: 0, carryV: 0, wh: 0, whV: 0, friends: [], dealers: [], upg: {}, ach: {}, day: '', dq: [], last: 0,
    story: 0, sound: 1, sens: 1, prestige: 0, played: 0
  };
}
let S = defSave();
function mergeSave(d) {
  const s = defSave();
  if (d && typeof d === 'object' && d.v) {
    for (const k in s) if (d[k] !== undefined) s[k] = d[k];
    s.upg = Object.assign({}, d.upg || {});
    s.ach = Object.assign({}, d.ach || {});
    const seen = {};
    s.friends = (Array.isArray(d.friends) ? d.friends : []).filter(f => f && FMAP[f.t] && typeof f.slot === 'number' && f.slot >= 0 && f.slot < SLOTS && !seen[f.slot] && (seen[f.slot] = 1)).map(f => ({ slot: f.slot | 0, t: f.t, lv: clamp(f.lv | 0 || 1, 1, FRIEND_LV_MAX), box: Math.max(0, f.box | 0), boxV: Math.max(0, +f.boxV || 0), acc: 0, faint: 0, nf: 0 }));
    s.dealers = (Array.isArray(d.dealers) ? d.dealers : []).filter(x => x && typeof x.stall === 'number').slice(0, STALLS).map(x => ({ stall: clamp(x.stall | 0, 0, STALLS - 1), lv: clamp(x.lv | 0 || 1, 1, DEALER_LV_MAX) }));
    if (!isFinite(s.money)) s.money = 0;
    ['carry', 'carryV', 'wh', 'whV'].forEach(k => { if (!isFinite(s[k]) || s[k] < 0) s[k] = 0; });
  }
  return s;
}
const upLv = id => S.upg[id] | 0;
const carryCap = () => 5 + upLv('carry') * 4;
const whCap = () => 30 + upLv('wh') * 40;
const boxCap = () => 20 + upLv('box') * 8;
const speedMul = () => 1 + upLv('speed') * 0.08;
const haggleMul = () => (1 + upLv('haggle') * 0.1) * (1 + S.prestige * 0.25);
const goldChance = () => 0.01 + upLv('luck') * 0.008;
function persist() {
  S.last = Date.now();
  SBX.save(S);
}
/* ============================================================
   💩 장면: 하수구 · 창고 · 시장 · 부가티 전시장
   ============================================================ */
const renderer = new T.WebGLRenderer({ canvas: $('cv'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
const scene = new T.Scene();
scene.background = new T.Color(0x9ad0ff);
scene.fog = new T.Fog(0x9ad0ff, 40, 90);
const cam = new T.PerspectiveCamera(60, 1, 0.1, 200);
function resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
scene.add(new T.HemisphereLight(0xffffff, 0x8a7a5a, 0.95));
const sun = new T.DirectionalLight(0xfff4e0, 0.7);
sun.position.set(20, 40, 15);
scene.add(sun);

const mats = {};
const mat = c => mats[c] || (mats[c] = new T.MeshLambertMaterial({ color: c }));
const BOX = new T.BoxGeometry(1, 1, 1), SPH = new T.SphereGeometry(1, 14, 10), CYL = new T.CylinderGeometry(1, 1, 1, 14);
function mk(geo, c, sx, sy, sz, x, y, z, par) {
  const m = new T.Mesh(geo, typeof c === 'number' ? mat(c) : c);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  (par || scene).add(m);
  return m;
}
const texCache = {};
function emojiTex(e, size) {
  const k = e + size;
  if (texCache[k]) return texCache[k];
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.font = '96px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(e, 64, 72);
  const t = new T.CanvasTexture(c);
  texCache[k] = t;
  return t;
}
function emojiSprite(e, s) {
  const sp = new T.Sprite(new T.SpriteMaterial({ map: emojiTex(e, 1), transparent: true, depthWrite: false }));
  sp.scale.set(s || 1.4, s || 1.4, 1);
  return sp;
}
function textSprite(txt, col, s) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.font = '900 34px system-ui, "Malgun Gothic", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 7; g.strokeStyle = '#000'; g.strokeText(txt, 128, 34);
  g.fillStyle = col || '#fff'; g.fillText(txt, 128, 34);
  const t = new T.CanvasTexture(c);
  const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  sp.scale.set((s || 3) * 2, (s || 3) * 0.5, 1);
  sp.userData.set = function (nt, nc) {
    g.clearRect(0, 0, 256, 64);
    g.strokeStyle = '#000'; g.lineWidth = 7; g.strokeText(nt, 128, 34);
    g.fillStyle = nc || col || '#fff'; g.fillText(nt, 128, 34);
    t.needsUpdate = true;
  };
  return sp;
}

// ---------- 지형 ----------
const WORLD = { x0: -27, x1: 27, z0: -17, z1: 12.5 };
mk(BOX, 0x8fcf6a, 60, 0.4, 40, 0, -0.2, -2);             // 잔디
mk(BOX, 0x6b5a3a, 20, 0.45, 22, -17, -0.18, 0);            // 하수구 바닥
mk(BOX, 0xb8b0a0, 18, 0.45, 8, 17, -0.18, 0);              // 시장 바닥
mk(BOX, 0x8a8f99, 8, 0.45, 8, 0, -0.18, -3);               // 창고 앞마당
mk(BOX, 0xe2e8f0, 14, 0.45, 7, 0, -0.18, -14);             // 전시장 바닥
(function sewer() {
  // 하수구 벽과 파이프
  mk(BOX, 0x4a4030, 20, 4, 0.8, -17, 2, -11.2);
  mk(BOX, 0x4a4030, 0.8, 4, 22, -27.2, 2, 0);
  mk(BOX, 0x4a4030, 0.8, 4, 8, -7, 2, -7);
  for (let i = 0; i < 4; i++) mk(CYL, 0x5a8a5a, 0.5, 20, 0.5, -17, 3.4 - i * 0.2, -10.5 + i * 0.2).rotation.z = Math.PI / 2;
  const lamp = (x, z) => { mk(CYL, 0x333333, 0.08, 1.4, 0.08, x, 2.8, z); const b = mk(SPH, 0xffe68a, 0.25, 0.25, 0.25, x, 2.0, z); b.material = new T.MeshBasicMaterial({ color: 0xffe68a }); };
  lamp(-22, -7); lamp(-14, -7); lamp(-22, 5); lamp(-14, 5);
  const sign = textSprite('🚽 하수구', '#a3e635', 2.6); sign.position.set(-8, 3.8, 9); scene.add(sign);
  const gate = mk(BOX, 0x333333, 5, 0.3, 0.3, -8, 3, 9); gate.visible = false;
})();
(function market() {
  const sign = textSprite('💰 똥 시장', '#fde047', 4); sign.position.set(17, 4.5, -8); scene.add(sign);
  // 도로
  mk(BOX, 0x555a66, 6, 0.46, 30, 25, -0.17, -2);
})();
(function warehouse() {
  mk(BOX, 0x94a3b8, 6.4, 3.2, 4.4, 0, 1.6, -8);
  mk(BOX, 0x64748b, 6.8, 0.5, 4.8, 0, 3.4, -8);
  mk(BOX, 0x1e293b, 3.2, 2.4, 0.2, 0, 1.2, -5.7);
  const sign = textSprite('🏚️ 창고', '#fff', 3.4); sign.position.set(0, 4.6, -8); scene.add(sign);
})();
(function trees() {
  const spots = [[-24, 10], [24, 10], [-3, 10], [8, 10], [-25, -14], [25, -14], [12, -15], [-12, -15]];
  spots.forEach(p => { mk(CYL, 0x7c4a21, 0.3, 2, 0.3, p[0], 1, p[1]); mk(SPH, 0x3da35a, 1.5, 1.4, 1.5, p[0], 2.8, p[1]); });
})();

// ---------- 부가티 전시장 ----------
const CAR = new T.Group();
(function showroom() {
  mk(BOX, 0xfef3c7, 14, 0.3, 7, 0, 0.05, -14);
  mk(CYL, 0x94a3b8, 3.2, 0.3, 3.2, 0, 0.25, -14);
  const body = mk(BOX, 0x1d4ed8, 3.8, 0.7, 1.7, 0, 0.9, 0, CAR);
  mk(BOX, 0x1e40af, 2.0, 0.6, 1.5, -0.1, 1.45, 0, CAR);
  mk(BOX, 0x93c5fd, 1.7, 0.45, 1.55, -0.1, 1.5, 0, CAR);
  [[-1.3, -0.85], [-1.3, 0.85], [1.3, -0.85], [1.3, 0.85]].forEach(p => { const w = mk(CYL, 0x111111, 0.42, 0.3, 0.42, p[0], 0.5, p[1], CAR); w.rotation.x = Math.PI / 2; });
  mk(BOX, 0xfde047, 0.2, 0.18, 1.2, 1.95, 0.95, 0, CAR);
  CAR.position.set(0, 0.3, -14);
  scene.add(CAR);
  const sign = textSprite('🏎️ 부가티 ' + money(CAR_PRICE), '#7dd3fc', 5); sign.position.set(0, 4.2, -14); scene.add(sign);
})();
const cloth = mk(BOX, 0x777777, 4.6, 2.4, 2.6, 0, 1.7, -14);   // 안 샀을 때 덮개
cloth.material = new T.MeshLambertMaterial({ color: 0x777777, transparent: true, opacity: 0.92 });

// ---------- 플레이어 ----------
const me = SBX.mkChar(SBX.hueOf('x'), T);
SBX.dress(T, me);
scene.add(me);
const P = { x: 0, z: 6, face: 0 };
const carryBag = emojiSprite('💩', 1.0);
carryBag.position.set(0, 3.0, 0);
me.add(carryBag);
const carryTxt = textSprite('0', '#fde047', 1.6);
carryTxt.position.set(0, 3.8, 0);
me.add(carryTxt);

// ---------- 친구 자리 ----------
const SLOT_POS = [];
for (let c = 0; c < 2; c++) for (let r = 0; r < 4; r++) SLOT_POS.push({ x: c ? -11 : -20, z: -6 + r * 3.8 });
const slotView = SLOT_POS.map((p, i) => {
  const g = new T.Group();
  g.position.set(p.x, 0, p.z);
  scene.add(g);
  mk(CYL, 0xe5e7eb, 0.8, 0.5, 0.8, 0, 0.25, 0, g);         // 변기
  mk(BOX, 0xe5e7eb, 0.9, 0.9, 0.3, 0, 0.9, -0.6, g);
  const box = mk(BOX, 0x8b5a2b, 1.2, 0.9, 1.2, 2.2, 0.45, 0, g);   // 수거함
  const bt = textSprite('0', '#fff', 2); bt.position.set(2.2, 1.9, 0); g.add(bt);
  const em = emojiSprite('❔', 1.7); em.position.set(0, 2.1, 0.2); g.add(em);
  const pile = emojiSprite('💩', 0.9); pile.position.set(2.2, 1.2, 0); pile.visible = false; g.add(pile);
  const warn = emojiSprite('😵', 1.0); warn.position.set(0, 3.4, 0.2); warn.visible = false; g.add(warn);
  const empty = textSprite('빈 자리', '#fde047', 1.8); empty.position.set(0, 2.2, 0); g.add(empty);
  const base = mk(CYL, 0x3f3a2d, 1.5, 0.05, 1.5, 0, 0.03, 0, g);
  return { g, bt, em, pile, warn, empty, box, base, last: '' };
});

// ---------- 시장 가판대 ----------
const STALL_POS = [];
for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) STALL_POS.push({ x: 10 + c * 5.2, z: r ? 5 : -5 });
const stallView = STALL_POS.map((p, i) => {
  const g = new T.Group();
  g.position.set(p.x, 0, p.z);
  scene.add(g);
  const front = i < 3 ? 1 : -1;
  mk(BOX, 0xb45309, 3.2, 1.0, 1.4, 0, 0.5, 0, g);
  mk(BOX, i % 2 ? 0xdc2626 : 0x2563eb, 3.6, 0.3, 2.0, 0, 3.0, 0, g);
  [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.8], [1.5, 0.8]].forEach(q => mk(BOX, 0x7c4a21, 0.12, 2.6, 0.12, q[0], 1.6, q[1], g));
  const dealer = new T.Group();
  mk(BOX, 0x64748b, 0.7, 1.0, 0.5, 0, 1.1, -0.4 * front, dealer);
  mk(SPH, 0xfcd9b0, 0.35, 0.35, 0.35, 0, 1.9, -0.4 * front, dealer);
  mk(BOX, 0x111827, 0.5, 0.2, 0.5, 0, 2.2, -0.4 * front, dealer);
  dealer.visible = false;
  g.add(dealer);
  const label = textSprite('빈 가판대', '#fde047', 3); label.position.set(0, 4.2, 0); g.add(label);
  const bag = emojiSprite('🛍️', 1.0); bag.position.set(0, 2.9, 0.3 * front); bag.visible = false; g.add(bag);
  return { g, dealer, label, bag, front, flash: 0 };
});
const customers = [];
const CUST_EMOJI = ['🧔', '👩', '👴', '🧑‍🎤', '🤵', '👵', '🧑‍🍳', '🦹'];
function spawnCustomer(stall) {
  const e = emojiSprite(pick(CUST_EMOJI), 1.6);
  const p = STALL_POS[stall];
  e.position.set(26, 1.1, p.z + stallView[stall].front * 2.0);
  scene.add(e);
  const bag = emojiSprite('💩', 0.8); bag.visible = false; e.add(bag); bag.position.set(0.4, 0.2, 0);
  customers.push({ e, bag, stall, state: 'in', t: 0, tx: p.x + (stall % 3 - 1) * 0.5, tz: p.z + stallView[stall].front * 2.0 });
}
function updCustomers(dt) {
  for (let i = customers.length - 1; i >= 0; i--) {
    const c = customers[i];
    if (c.state === 'in') {
      const dx = c.tx - c.e.position.x;
      c.e.position.x += Math.sign(dx) * Math.min(Math.abs(dx), 5 * dt);
      c.e.position.y = 1.1 + Math.abs(Math.sin(performance.now() / 120 + i)) * 0.18;
      if (Math.abs(dx) < 0.1) { c.state = 'buy'; c.t = 0; }
    } else if (c.state === 'buy') {
      c.t += dt;
      if (c.t > 1.4) { c.state = 'out'; c.bag.visible = true; }
    } else {
      c.e.position.x += 5.5 * dt;
      c.e.position.y = 1.1 + Math.abs(Math.sin(performance.now() / 100 + i)) * 0.25;
      c.bag.position.y = 0.2 + Math.sin(performance.now() / 90) * 0.25;
      if (c.e.position.x > 27) { scene.remove(c.e); customers.splice(i, 1); }
    }
  }
}

// ---------- 하수구 입구 · 고용 게시판 · 강화 책상 ----------
const boardHire = (function () {
  const g = new T.Group(); g.position.set(-5, 0, 8); scene.add(g);
  mk(BOX, 0x7c4a21, 3, 2.2, 0.3, 0, 1.4, 0, g);
  const t = textSprite('📋 모집/강화', '#fff', 2.2); t.position.set(0, 3.2, 0); g.add(t);
  return g;
})();
const deskUp = (function () {
  const g = new T.Group(); g.position.set(5, 0, 8); scene.add(g);
  mk(BOX, 0x1e3a8a, 3.4, 1.0, 1.2, 0, 0.5, 0, g);
  const t = textSprite('🛠️ 강화 책상', '#7dd3fc', 3); t.position.set(0, 2.6, 0); g.add(t);
  return g;
})();
const drop = (function () {
  const g = new T.Group(); g.position.set(0, 0, -4.3); scene.add(g);
  mk(CYL, 0xfde047, 1.6, 0.06, 1.6, 0, 0.05, 0, g);
  const t = textSprite('창고 0/0', '#fff', 3); t.position.set(0, 2.2, 0); g.add(t);
  return { g, t };
})();
const gangster = (function () {
  const e = emojiSprite('🕴️', 2.2);
  e.position.set(6, 1.4, -11); scene.add(e);
  return e;
})();

// ---------- 입자 (똥 방울 · 달러) ----------
const parts = [];
function burst(x, y, z, emoji, n) {
  for (let i = 0; i < n; i++) {
    const s = emojiSprite(emoji, 0.7);
    s.position.set(x, y, z);
    scene.add(s);
    parts.push({ s, vx: rnd(-2.5, 2.5), vy: rnd(3, 6), vz: rnd(-2.5, 2.5), l: 0.9 });
  }
}
function updParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.l -= dt; p.vy -= 12 * dt;
    p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
    p.s.material.opacity = Math.max(0, p.l * 1.4);
    if (p.l <= 0) { scene.remove(p.s); parts.splice(i, 1); }
  }
}
const floaters = [];
function floatText(txt, col, x, y, z) {
  const s = textSprite(txt, col, 2.2);
  s.position.set(x, y, z);
  scene.add(s);
  floaters.push({ s, l: 1.3 });
}
function updFloaters(dt) {
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.l -= dt;
    f.s.position.y += 1.6 * dt;
    f.s.material.opacity = clamp(f.l, 0, 1);
    if (f.l <= 0) { scene.remove(f.s); floaters.splice(i, 1); }
  }
}
/* ============================================================
   💩 규칙: 똥 만들기 · 줍기 · 창고 · 상인 · 이벤트 · 의뢰 · 업적 · 엔딩
   ============================================================ */
let AC = null;
function sfx(f, d, type, vol) {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'triangle'; o.frequency.value = f;
    g.gain.value = vol || 0.05;
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + (d || 0.1));
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + (d || 0.1));
  } catch (e) { /* 소리 없음 */ }
}
const coinSfx = () => { sfx(900, 0.08); setTimeout(() => sfx(1300, 0.1), 60); };
const popSfx = () => sfx(300 + Math.random() * 200, 0.08, 'square', 0.03);
const errSfx = () => sfx(160, 0.15, 'sawtooth', 0.05);

const friendAt = slot => S.friends.find(f => f.slot === slot);
const dealerAt = stall => S.dealers.find(d => d.stall === stall);
const EV = { id: '', t: 0, vip: 0 };
function evActive(id) { return EV.id === id && EV.t > 0; }

// ---------- 의뢰 · 업적 ----------
function rollQuests() {
  if (S.day === today() && S.dq.length) return;
  S.day = today();
  const tier = S.earned < 3000 ? 0 : S.earned < 60000 ? 1 : 2;
  const pool = QUEST_POOL.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  S.dq = pool.map(q => ({ k: q.k, g: q.g[tier], p: 0, claim: 0, tier }));
}
function qAdd(k, n) {
  S.dq.forEach(q => { if (q.k === k && q.p < q.g) q.p = Math.min(q.g, q.p + n); });
}
function qReward(q) { return Math.round((60 + q.g * (q.k === 'earn' ? 0.25 : 4)) * (1 + q.tier * 2.2)); }
function qClaim(i) {
  const q = S.dq[i];
  if (!q || q.claim || q.p < q.g) return false;
  q.claim = 1;
  const r = qReward(q);
  S.money += r;
  coinSfx();
  SBX.toast('📋 의뢰 완료! +' + money(r), '#fde047');
  persist();
  return true;
}
function achVal(k) {
  if (k === 'friends') return S.friends.length;
  if (k === 'dealers') return S.dealers.length;
  return S[k] || 0;
}
function checkAch() {
  ACHS.forEach(a => {
    if (!S.ach[a.id] && achVal(a.k) >= a.v) {
      S.ach[a.id] = 1;
      S.money += a.r;
      SBX.toast('🏅 업적: ' + a.n + ' (+' + money(a.r) + ')', '#a78bfa');
      sfx(1000, 0.2);
    }
  });
}

// ---------- 돈 ----------
function earn(v) {
  S.money += v;
  S.earned += v;
  qAdd('earn', v);
}

// ---------- 친구 · 상인 고용 ----------
function hireFriend(slot, kind) {
  const f = FMAP[kind];
  if (!f || friendAt(slot) || slot < 0 || slot >= SLOTS) return false;
  if (S.money < f.price) { errSfx(); SBX.toast('돈이 부족해요'); return false; }
  S.money -= f.price;
  S.friends.push({ slot, t: kind, lv: 1, box: 0, boxV: 0, acc: 0, faint: 0, nf: rnd(50, 90) });
  popSfx(); coinSfx();
  burst(SLOT_POS[slot].x, 1.5, SLOT_POS[slot].z, f.e, 6);
  SBX.toast(f.e + ' ' + f.n + ' 합류!', '#a3e635');
  checkAch(); persist();
  return true;
}
function upFriend(slot) {
  const fr = friendAt(slot);
  if (!fr || fr.lv >= FRIEND_LV_MAX) return false;
  const c = friendUpCost(FMAP[fr.t], fr.lv);
  if (S.money < c) { errSfx(); SBX.toast('돈이 부족해요'); return false; }
  S.money -= c; fr.lv++;
  coinSfx();
  burst(SLOT_POS[slot].x, 1.5, SLOT_POS[slot].z, '⭐', 5);
  persist();
  return true;
}
function fireFriend(slot) {
  const i = S.friends.findIndex(f => f.slot === slot);
  if (i < 0) return false;
  const fr = S.friends[i];
  S.money += Math.floor(FMAP[fr.t].price * 0.4);
  S.friends.splice(i, 1);
  persist();
  return true;
}
function hireDealer(stall) {
  if (dealerAt(stall) || stall < 0 || stall >= STALLS) return false;
  const c = DEALER_COST[stall];
  if (S.money < c) { errSfx(); SBX.toast('돈이 부족해요'); return false; }
  S.money -= c;
  S.dealers.push({ stall, lv: 1, t: rnd(0, 3) });
  coinSfx(); popSfx();
  burst(STALL_POS[stall].x, 2, STALL_POS[stall].z, '💰', 6);
  SBX.toast('🧑‍💼 ' + DEALER_NAMES[stall] + ' 합류!', '#fde047');
  checkAch(); persist();
  return true;
}
function upDealer(stall) {
  const d = dealerAt(stall);
  if (!d || d.lv >= DEALER_LV_MAX) return false;
  const c = dealerUpCost(stall, d.lv);
  if (S.money < c) { errSfx(); SBX.toast('돈이 부족해요'); return false; }
  S.money -= c; d.lv++;
  coinSfx();
  burst(STALL_POS[stall].x, 2, STALL_POS[stall].z, '⭐', 5);
  persist();
  return true;
}
function buyUpg(id) {
  const u = UMAP[id], lv = upLv(id);
  if (!u || lv >= u.max) return false;
  const c = upCost(u, lv);
  if (S.money < c) { errSfx(); SBX.toast('돈이 부족해요'); return false; }
  S.money -= c;
  S.upg[id] = lv + 1;
  coinSfx();
  SBX.toast(u.e + ' ' + u.n + ' Lv.' + (lv + 1), '#7dd3fc');
  persist();
  return true;
}

// ---------- 줍기 · 넣기 · 깨우기 ----------
function pickUp(slot) {
  const fr = friendAt(slot);
  if (!fr || fr.box <= 0) return 0;
  const room = carryCap() - S.carry;
  if (room <= 0) { errSfx(); SBX.toast('가방이 가득 찼어요! 창고에 넣어요'); return 0; }
  const n = Math.min(room, fr.box);
  const v = fr.boxV * (n / fr.box);
  fr.box -= n; fr.boxV -= v;
  if (fr.box <= 0) { fr.box = 0; fr.boxV = 0; }
  S.carry += n; S.carryV += v;
  S.collected += n;
  qAdd('collect', n);
  popSfx();
  burst(SLOT_POS[slot].x + 2.2, 1.4, SLOT_POS[slot].z, '💩', Math.min(6, n));
  checkAch();
  return n;
}
function dropAll() {
  if (S.carry <= 0) return 0;
  const room = whCap() - S.wh;
  if (room <= 0) { errSfx(); SBX.toast('창고가 가득 찼어요! 더 넣으면 넘쳐요'); return 0; }
  const n = Math.min(room, S.carry);
  const v = S.carryV * (n / S.carry);
  S.carry -= n; S.carryV -= v; S.wh += n; S.whV += v;
  if (S.carry <= 0) { S.carry = 0; S.carryV = 0; }
  qAdd('drop', 1);
  sfx(500, 0.12);
  burst(0, 1.6, -4.3, '💩', Math.min(8, n));
  if (S.carry > 0) SBX.toast('창고가 가득 차서 ' + S.carry + '개가 남았어요');
  persist();
  return n;
}
function kickFriend(slot) {
  const fr = friendAt(slot);
  if (!fr || !fr.faint) return false;
  fr.faint = 0;
  fr.nf = rnd(55, 100) * (1 + upLv('resist') * 0.4);
  S.kicks++; qAdd('kick', 1);
  sfx(250, 0.15, 'square', 0.05);
  burst(SLOT_POS[slot].x, 1.5, SLOT_POS[slot].z, '💥', 5);
  checkAch();
  return true;
}

// ---------- 근처 상호작용 ----------
function nearestAction() {
  const best = { d: 1e9, a: null };
  const test = (x, z, r, act) => { const d = Math.hypot(P.x - x, P.z - z); if (d < r && d < best.d) { best.d = d; best.a = act; } };
  SLOT_POS.forEach((p, i) => {
    const fr = friendAt(i);
    if (fr && fr.faint) test(p.x, p.z, 3.2, { t: 'kick', slot: i, label: '🦶 깨우기(E)' });
    else if (fr && fr.box > 0) test(p.x + 2.2, p.z, 2.6, { t: 'pick', slot: i, label: '💩 줍기(E)' });
    else if (fr) test(p.x, p.z, 2.6, { t: 'fr', slot: i, label: '⭐ 친구 강화(E)' });
    else test(p.x, p.z, 2.6, { t: 'hire', slot: i, label: '➕ 친구 모집(E)' });
  });
  test(0, -4.3, 3.2, { t: 'drop', label: '🏚️ 창고에 넣기(E)' });
  STALL_POS.forEach((p, i) => test(p.x, p.z + (i < 3 ? 2.2 : -2.2), 3, { t: 'stall', stall: i, label: dealerAt(i) ? '🧑‍💼 상인 관리(E)' : '➕ 상인 고용(E)' }));
  test(-5, 8, 3, { t: 'board', label: '📋 모집 · 강화(E)' });
  test(5, 8, 3, { t: 'desk', label: '🛠️ 강화 책상(E)' });
  test(0, -11.8, 4, { t: 'car', label: '🏎️ 부가티(E)' });
  test(6, -10.5, 2.5, { t: 'gang', label: '🕴️ 말 걸기(E)' });
  return best.a;
}
function interact() {
  const a = nearestAction();
  if (!a) return;
  if (a.t === 'pick') pickUp(a.slot);
  else if (a.t === 'drop') dropAll();
  else if (a.t === 'kick') kickFriend(a.slot);
  else if (a.t === 'hire' || a.t === 'fr') openPanel('friends', a.slot);
  else if (a.t === 'stall') openPanel('dealers', a.stall);
  else if (a.t === 'board') openPanel('friends', -1);
  else if (a.t === 'desk') openPanel('upg');
  else if (a.t === 'car') openPanel('car');
  else if (a.t === 'gang') showStory(S.car ? STORY_END : STORY_START, null);
}

// ---------- 이벤트 ----------
let evNext = rnd(80, 130);
function startEvent(id) {
  const e = EVENTS.find(x => x.id === id);
  if (!e) return;
  EV.id = id; EV.t = e.dur || 1;
  if (id === 'vip') EV.vip = 6;
  S.events++;
  SBX.banner(e.n + '<br><small style="font-size:15px">' + e.d + '</small>', 2800);
  sfx(700, 0.3, 'square', 0.05);
  checkAch();
}
function bribe() {
  if (!evActive('raid')) return false;
  const c = Math.max(50, Math.round(S.money * 0.05));
  if (S.money < c) { errSfx(); SBX.toast('뇌물이 모자라요'); return false; }
  S.money -= c; EV.t = 0;
  SBX.toast('🤝 뇌물 ' + money(c) + '! 단속이 지나갔어요');
  return true;
}
function updEvents(dt) {
  if (EV.t > 0) {
    EV.t -= dt;
    if (EV.id === 'vip' && EV.vip <= 0) EV.t = 0;
  }
  evNext -= dt;
  if (evNext <= 0 && (S.dealers.length || S.friends.length)) {
    evNext = rnd(100, 170);
    const pool = S.dealers.length ? EVENTS : EVENTS.filter(e => e.id !== 'raid' && e.id !== 'vip' && e.id !== 'rush');
    startEvent(pick(pool).id);
  }
}

// ---------- 생산 · 판매 ----------
let robotT = 0;
function updProduction(dt) {
  const flood = evActive('flood') ? 2 : 1;
  S.friends.forEach(fr => {
    const kd = FMAP[fr.t];
    if (fr.faint) return;
    fr.nf -= dt;
    if (fr.nf <= 0 && fr.box > 2) { fr.faint = 1; sfx(180, 0.3, 'sawtooth', 0.04); return; }
    if (fr.nf <= 0) fr.nf = 5;
    fr.acc += kd.rate * friendMul(fr.lv) * flood * dt;
    while (fr.acc >= 1) {
      fr.acc -= 1;
      if (fr.box >= boxCap()) { fr.acc = 0; break; }
      const gold = Math.random() < goldChance() * (evActive('gold') ? 4 : 1);
      fr.box++;
      fr.boxV += kd.val * friendMul(fr.lv) * (gold ? 10 : 1);
      if (gold) { S.golds++; qAdd('gold', 1); burst(SLOT_POS[fr.slot].x + 2.2, 1.6, SLOT_POS[fr.slot].z, '✨', 5); SBX.toast('✨ 황금 똥을 찾았어요! 값 ×10', '#fde047'); checkAch(); }
    }
  });
  const rl = upLv('robot');
  if (rl > 0) {
    robotT += dt;
    if (robotT >= Math.max(1.2, 6 - rl)) {
      robotT = 0;
      let best = null;
      S.friends.forEach(fr => { if (fr.box > 0 && (!best || fr.box > best.box)) best = fr; });
      const room = whCap() - S.wh;
      if (best && room > 0) {
        const n = Math.min(rl * 3, best.box, room), v = best.boxV * (n / best.box);
        best.box -= n; best.boxV -= v; S.wh += n; S.whV += v;
        S.collected += n; qAdd('collect', n);
      }
    }
  }
}
function updDealers(dt) {
  if (evActive('raid')) return;
  const rush = evActive('rush') ? 1.7 : 1;
  S.dealers.forEach(d => {
    d.t = (d.t || 0) - dt * rush;
    if (d.t > 0) return;
    if (S.wh < 1) { d.t = 0.5; return; }
    d.t = DEALER_SPEED[d.lv - 1];
    const avg = S.whV / S.wh;
    let price = avg * DEALER_PRICE_MUL[d.lv - 1] * haggleMul();
    if (EV.id === 'vip' && EV.vip > 0) { price *= 3; EV.vip--; }
    price = Math.max(1, Math.round(price));
    S.wh -= 1; S.whV -= avg;
    if (S.wh <= 0) { S.wh = 0; S.whV = 0; }
    S.sold++; qAdd('sell', 1);
    earn(price);
    const sp = STALL_POS[d.stall], sv = stallView[d.stall];
    if (customers.length < 8) spawnCustomer(d.stall);
    sv.bag.visible = true; sv.flash = 0.8;
    floatText('+' + money(price), '#fde047', sp.x, 4, sp.z);
    coinSfx();
  });
  checkAchSoon();
}
let achT = 0;
function checkAchSoon() { achT = Math.min(achT, 0.1); }
function offlineGain() {
  if (!S.last) return;
  const sec = Math.min(8 * 3600, (Date.now() - S.last) / 1000);
  if (sec < 30) return;
  let made = 0, sold = 0, got = 0;
  S.friends.forEach(fr => {
    const kd = FMAP[fr.t];
    const n = Math.min(boxCap() - fr.box, Math.floor(kd.rate * friendMul(fr.lv) * sec));
    if (n > 0) { fr.box += n; fr.boxV += n * kd.val * friendMul(fr.lv); made += n; }
  });
  S.dealers.forEach(d => {
    if (S.wh < 1) return;
    const n = Math.min(Math.floor(S.wh), Math.floor(sec / DEALER_SPEED[d.lv - 1]));
    if (n <= 0) return;
    const avg = S.whV / S.wh, price = Math.round(avg * DEALER_PRICE_MUL[d.lv - 1] * haggleMul());
    S.wh -= n; S.whV -= avg * n;
    if (S.wh <= 0) { S.wh = 0; S.whV = 0; }
    S.sold += n; got += price * n; sold += n;
  });
  if (got) earn(got);
  if (made || sold) setTimeout(() => SBX.banner('😴 자리를 비운 동안<br><small style="font-size:15px">똥 ' + made + '개 생김 · ' + sold + '개 팔림 · ' + money(got) + ' 벌었어요</small>', 4000), 2500);
}

// ---------- 엔딩 · 환생 ----------
function buyCar() {
  if (S.car) return false;
  if (S.money < CAR_PRICE) { errSfx(); SBX.toast('돈이 부족해요 (' + money(CAR_PRICE) + ')'); return false; }
  S.money -= CAR_PRICE;
  S.car = 1;
  cloth.visible = false;
  checkAch();
  SBX.award(5);
  persist();
  closePanel();
  showStory(STORY_END, () => { SBX.banner('🏆 부가티 오너!<br><small style="font-size:15px">환생하면 판매 값이 영구적으로 +25%예요</small>', 4000); });
  return true;
}
function rebirth() {
  if (!S.car) return false;
  const keep = { prestige: S.prestige + 1, car: 1, ach: S.ach, sound: S.sound, sens: S.sens, story: S.story, rebirth: S.rebirth + 1, collected: S.collected, sold: S.sold, earned: S.earned, kicks: S.kicks, golds: S.golds, events: S.events };
  S = Object.assign(defSave(), keep);
  S.money = 200 * (1 + S.prestige);
  rollQuests();
  persist();
  closePanel();
  SBX.banner('🔄 환생 ' + S.prestige + '번째!<br><small style="font-size:15px">판매 값 +' + (S.prestige * 25) + '%</small>', 3500);
  return true;
}
/* ============================================================
   💩 화면(UI): 상태 칩 · 상호작용 버튼 · 패널 · 이야기 · 메인 루프
   ============================================================ */
const hud = document.createElement('div');
hud.innerHTML = `<div class="chip" id="hMoney" style="left:10px;top:10px;font-size:16px;color:#fde047"></div>
<div class="chip" id="hCarry" style="left:10px;top:48px"></div>
<div class="chip" id="hWh" style="left:10px;top:84px"></div>
<div class="chip" id="hEv" style="left:50%;top:10px;transform:translateX(-50%);display:none"></div>
<button class="btn o" id="hMenu" style="position:absolute;right:10px;top:10px;z-index:8">📋 메뉴</button>
<button class="btn r" id="hBribe" style="position:absolute;right:10px;top:56px;z-index:8;display:none">🤝 뇌물</button>
<div id="hAct" style="position:absolute;left:50%;bottom:calc(190px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:7;background:#0f172ae0;border:2px solid #fde047;border-radius:14px;padding:8px 14px;font-weight:900;display:none"></div>
<div class="panel" id="pnl"><div id="pnlBox"></div></div>
<div class="panel" id="story" style="z-index:40"><div id="storyBox" style="text-align:center"></div></div>`;
document.body.appendChild(hud);
const st = document.createElement('style');
st.textContent = '.tabs2{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0}.tabs2 button{border:0;border-radius:9px;background:#334155;color:#fff;padding:7px 10px;font-weight:800;font-size:13px}.tabs2 button.on{background:#f97316}.rw{display:flex;align-items:center;gap:8px;background:#1e293b;border-radius:12px;padding:8px 10px;margin:6px 0;font-size:13px}.rw .em{font-size:26px;flex:0 0 36px;text-align:center}.rw .tx{flex:1;min-width:0}.rw .tx b{display:block;font-size:14px}.rw .tx small{opacity:.85}.rw button{border:0;border-radius:10px;padding:8px 11px;font-weight:900;background:#facc15;color:#422006;white-space:nowrap}.rw button.dis{background:#334155;color:#94a3b8}.pb{height:7px;background:#334155;border-radius:4px;overflow:hidden;margin:4px 0}.pb i{display:block;height:100%;background:linear-gradient(90deg,#f97316,#fde047)}.pnlh{display:flex;justify-content:space-between;align-items:center}.pnlh h2{margin:0;font-size:18px}';
document.head.appendChild(st);
SBX.controls([{ k: 'a1', t: 'E<br>상호작용', c: '#f97316d0', key: 'KeyE' }, { k: 'a2', t: '📋', c: '#6d5efcd0', key: 'KeyM' }], $('cv'), { jump: false });
SBX.pitch = 0.9;

const UI = { cur: '', tab: 'friends', slot: -1, stall: -1 };
function closePanel() { $('pnl').style.display = 'none'; UI.cur = ''; }
function openPanel(tab, arg) {
  UI.tab = tab;
  if (tab === 'friends') UI.slot = arg === undefined ? -1 : arg;
  if (tab === 'dealers') UI.stall = arg === undefined ? -1 : arg;
  UI.cur = tab;
  $('pnl').style.display = 'flex';
  renderPanel();
}
const TABS = [['friends', '🧒 친구'], ['dealers', '🧑‍💼 상인'], ['upg', '🛠️ 강화'], ['quest', '📋 의뢰'], ['ach', '🏅 업적'], ['car', '🏎️ 부가티'], ['set', '⚙️ 설정']];
function panelFriends() {
  let h = `<p style="font-size:12px;opacity:.85;margin:4px 0">친구가 하수구에서 똥을 싸요. 자리를 골라 모집하세요! (자리 ${S.friends.length}/${SLOTS})</p>`;
  for (let i = 0; i < SLOTS; i++) {
    const fr = friendAt(i), on = UI.slot === i;
    if (fr) {
      const kd = FMAP[fr.t], c = friendUpCost(kd, fr.lv);
      h += `<div class="rw" style="${on ? 'outline:2px solid #f97316' : ''}"><div class="em">${kd.e}</div><div class="tx"><b>${i + 1}번 · ${kd.n} Lv.${fr.lv}/${FRIEND_LV_MAX}</b><small>초당 ${(kd.rate * friendMul(fr.lv)).toFixed(2)}개 · 값 ${money(Math.round(kd.val * friendMul(fr.lv)))}</small></div>${fr.lv >= FRIEND_LV_MAX ? '<button class="dis">최대</button>' : `<button data-fu="${i}" class="${S.money >= c ? '' : 'dis'}">${money(c)}</button>`}<button data-ff="${i}" class="dis">내보내기</button></div>`;
    } else {
      h += `<div class="rw" style="${on ? 'outline:2px solid #f97316' : ''}"><div class="em">➕</div><div class="tx"><b>${i + 1}번 빈 자리</b><small>누구를 모집할까요?</small></div></div><div class="tabs2">` + FRIENDS.map(f => `<button data-fh="${i}:${f.id}" style="${S.money >= f.price ? '' : 'opacity:.5'}">${f.e} ${money(f.price)}</button>`).join('') + '</div>';
    }
  }
  return h;
}
function panelDealers() {
  let h = '<p style="font-size:12px;opacity:.85;margin:4px 0">상인은 창고의 똥을 손님에게 팔아 줘요. 레벨이 높을수록 빠르고 비싸게 팔아요.</p>';
  for (let i = 0; i < STALLS; i++) {
    const d = dealerAt(i), on = UI.stall === i;
    if (d) {
      const c = dealerUpCost(i, d.lv);
      h += `<div class="rw" style="${on ? 'outline:2px solid #f97316' : ''}"><div class="em">🧑‍💼</div><div class="tx"><b>${DEALER_NAMES[i]} Lv.${d.lv}/${DEALER_LV_MAX}</b><small>${DEALER_SPEED[d.lv - 1]}초마다 · 값 ×${DEALER_PRICE_MUL[d.lv - 1]}</small></div>${d.lv >= DEALER_LV_MAX ? '<button class="dis">최대</button>' : `<button data-du="${i}" class="${S.money >= c ? '' : 'dis'}">${money(c)}</button>`}</div>`;
    } else {
      h += `<div class="rw" style="${on ? 'outline:2px solid #f97316' : ''}"><div class="em">➕</div><div class="tx"><b>${i + 1}번 가판대</b><small>상인을 고용해요</small></div><button data-dh="${i}" class="${S.money >= DEALER_COST[i] ? '' : 'dis'}">${money(DEALER_COST[i])}</button></div>`;
    }
  }
  return h;
}
function panelUpg() {
  return UPGRADES.map(u => {
    const lv = upLv(u.id), mx = lv >= u.max, c = upCost(u, lv);
    return `<div class="rw"><div class="em">${u.e}</div><div class="tx"><b>${u.n} Lv.${lv}/${u.max}</b><small>${u.d}</small><div class="pb"><i style="width:${lv / u.max * 100}%"></i></div></div>${mx ? '<button class="dis">최대</button>' : `<button data-up="${u.id}" class="${S.money >= c ? '' : 'dis'}">${money(c)}</button>`}</div>`;
  }).join('');
}
function panelQuest() {
  rollQuests();
  return `<p style="font-size:12px;opacity:.85;margin:4px 0">의뢰는 매일 새로 바뀌어요.</p>` + S.dq.map((q, i) => {
    const d = QUEST_POOL.find(x => x.k === q.k), r = qReward(q), ok = q.p >= q.g && !q.claim;
    return `<div class="rw"><div class="em">${d.e}</div><div class="tx"><b>${d.n.replace('{x}', fmt(q.g))}</b><small>${fmt(q.p)}/${fmt(q.g)} · 보상 ${money(r)}</small><div class="pb"><i style="width:${q.p / q.g * 100}%"></i></div></div><button data-qc="${i}" class="${ok ? '' : 'dis'}">${q.claim ? '✅' : ok ? '받기' : '진행'}</button></div>`;
  }).join('');
}
function panelAch() {
  const n = ACHS.filter(a => S.ach[a.id]).length;
  return `<p style="font-size:12px;opacity:.85;margin:4px 0">달성 ${n}/${ACHS.length}</p>` + ACHS.map(a => {
    const v = Math.min(achVal(a.k), a.v), got = S.ach[a.id];
    return `<div class="rw" style="opacity:${got ? 1 : .75}"><div class="em">${got ? '🏅' : '🔒'}</div><div class="tx"><b>${a.n}</b><small>${a.d} · ${fmt(v)}/${fmt(a.v)} · +${money(a.r)}</small></div></div>`;
  }).join('');
}
function panelCar() {
  let h = `<div class="rw"><div class="em">🏎️</div><div class="tx"><b>파란 부가티</b><small>${money(CAR_PRICE)} · 가지고 있는 돈 ${money(S.money)}</small><div class="pb"><i style="width:${Math.min(100, S.money / CAR_PRICE * 100)}%"></i></div></div></div>`;
  if (!S.car) h += `<button class="btn ${S.money >= CAR_PRICE ? 'g' : ''}" data-car="1" style="width:100%;margin-top:6px;${S.money >= CAR_PRICE ? '' : 'opacity:.5'}">🏎️ 부가티 사기!</button>`;
  else h += `<p style="text-align:center">✅ 부가티를 가지고 있어요!</p><button class="btn o" data-reb="1" style="width:100%">🔄 환생하기 (모든 진행 초기화 · 판매 값 영구 +25%) · 지금 환생 ${S.prestige}번</button><button class="btn" data-end="1" style="width:100%;margin-top:6px">🎬 엔딩 다시 보기</button>`;
  return h;
}
function panelSet() {
  return `<div class="rw"><div class="em">🔊</div><div class="tx"><b>소리</b></div><button data-set="sound">${S.sound ? '켜짐' : '꺼짐'}</button></div>
  <div class="rw"><div class="em">🎥</div><div class="tx"><b>시점 속도</b></div><button data-set="sens">${S.sens}배</button></div>
  <div class="rw"><div class="em">📊</div><div class="tx"><b>기록</b><small>주운 똥 ${fmt(S.collected)} · 판 똥 ${fmt(S.sold)} · 번 돈 ${money(S.earned)}<br>깨운 친구 ${S.kicks} · 황금 똥 ${S.golds} · 환생 ${S.prestige}번</small></div></div>`;
}
function renderPanel() {
  if (!UI.cur) return;
  const body = { friends: panelFriends, dealers: panelDealers, upg: panelUpg, quest: panelQuest, ach: panelAch, car: panelCar, set: panelSet }[UI.tab]();
  $('pnlBox').innerHTML = `<div class="pnlh"><h2>💩 똥 장사 · ${money(S.money)}</h2><button class="btn r" id="pX" style="padding:6px 12px">✕</button></div><div class="tabs2">` + TABS.map(t => `<button data-tab="${t[0]}" class="${t[0] === UI.tab ? 'on' : ''}">${t[1]}</button>`).join('') + '</div>' + body;
  const q = (s, f) => $('pnlBox').querySelectorAll(s).forEach(f);
  $('pX').onclick = closePanel;
  q('[data-tab]', b => { b.onclick = () => { UI.tab = b.dataset.tab; renderPanel(); }; });
  q('[data-fh]', b => { b.onclick = () => { const a = b.dataset.fh.split(':'); hireFriend(+a[0], a[1]); renderPanel(); }; });
  q('[data-fu]', b => { b.onclick = () => { upFriend(+b.dataset.fu); renderPanel(); }; });
  q('[data-ff]', b => { b.onclick = () => { if (confirm('내보낼까요? 구입가의 40%를 돌려받아요.')) { fireFriend(+b.dataset.ff); renderPanel(); } }; });
  q('[data-dh]', b => { b.onclick = () => { hireDealer(+b.dataset.dh); renderPanel(); }; });
  q('[data-du]', b => { b.onclick = () => { upDealer(+b.dataset.du); renderPanel(); }; });
  q('[data-up]', b => { b.onclick = () => { buyUpg(b.dataset.up); renderPanel(); }; });
  q('[data-qc]', b => { b.onclick = () => { qClaim(+b.dataset.qc); renderPanel(); }; });
  q('[data-car]', b => { b.onclick = () => buyCar(); });
  q('[data-reb]', b => { b.onclick = () => { if (confirm('환생할까요? 돈 · 친구 · 상인 · 강화가 초기화되고 판매 값이 영구적으로 +25% 늘어요.')) rebirth(); }; });
  q('[data-end]', b => { b.onclick = () => { closePanel(); showStory(STORY_END, null); }; });
  q('[data-set]', b => {
    b.onclick = () => {
      if (b.dataset.set === 'sound') S.sound = S.sound ? 0 : 1;
      else S.sens = S.sens >= 2 ? 0.5 : S.sens >= 1.5 ? 2 : S.sens >= 1 ? 1.5 : 1;
      SBX.sens = S.sens;
      persist(); renderPanel();
    };
  });
}
$('hMenu').onclick = () => { if (UI.cur) closePanel(); else openPanel(UI.tab || 'friends'); };
$('hBribe').onclick = () => bribe();

// ---------- 이야기 ----------
let storyI = 0, storyList = [], storyDone = null;
function showStory(list, done) {
  storyList = list; storyI = 0; storyDone = done;
  $('story').style.display = 'flex';
  renderStory();
}
function renderStory() {
  $('storyBox').innerHTML = `<div style="background:#111a33;border:3px solid #fde047;border-radius:18px;padding:20px 22px;width:min(92vw,460px);margin:0 auto"><p style="font-size:17px;line-height:1.6;min-height:84px;margin:0 0 14px">${storyList[storyI]}</p><button class="btn o" id="sNext" style="width:100%">${storyI >= storyList.length - 1 ? '확인' : '다음 ▶'}</button></div>`;
  $('sNext').onclick = () => {
    storyI++;
    if (storyI >= storyList.length) {
      $('story').style.display = 'none';
      if (storyList === STORY_START) S.story = 1;
      if (storyDone) storyDone();
      persist();
    } else renderStory();
  };
}

// ---------- 화면 갱신 ----------
let lastAct = '';
function refreshHud() {
  $('hMoney').textContent = '💰 ' + money(S.money);
  $('hCarry').textContent = '🎒 ' + S.carry + '/' + carryCap();
  $('hWh').textContent = '🏚️ 창고 ' + Math.floor(S.wh) + '/' + whCap() + (S.wh >= whCap() ? ' (가득!)' : '');
  const e = $('hEv');
  if (EV.t > 0 && EV.id) {
    const d = EVENTS.find(x => x.id === EV.id);
    e.style.display = 'block';
    e.textContent = d.n + (EV.id === 'vip' ? ' (' + EV.vip + '번)' : ' ' + Math.ceil(EV.t) + '초');
  } else e.style.display = 'none';
  $('hBribe').style.display = evActive('raid') ? 'block' : 'none';
  const a = nearestAction(), act = $('hAct');
  if (a && !UI.cur) { act.style.display = 'block'; if (lastAct !== a.label) { act.textContent = a.label; lastAct = a.label; } } else { act.style.display = 'none'; lastAct = ''; }
}
function refreshViews() {
  carryTxt.userData.set(S.carry + '/' + carryCap(), S.carry >= carryCap() ? '#f87171' : '#fde047');
  carryBag.visible = S.carry > 0;
  drop.t.userData.set('창고 ' + Math.floor(S.wh) + '/' + whCap(), S.wh >= whCap() ? '#f87171' : '#fff');
  slotView.forEach((v, i) => {
    const fr = friendAt(i);
    v.empty.visible = !fr; v.em.visible = !!fr;
    if (fr) {
      const kd = FMAP[fr.t];
      if (v.last !== kd.id) { v.em.material.map = emojiTex(kd.e, 1); v.last = kd.id; }
      v.warn.visible = !!fr.faint;
      v.pile.visible = fr.box > 0;
      v.bt.userData.set(fr.box + '/' + boxCap(), fr.box >= boxCap() ? '#f87171' : '#fff');
    } else { v.last = ''; v.warn.visible = false; v.pile.visible = false; v.bt.userData.set('0/' + boxCap(), '#aaa'); }
  });
  stallView.forEach((v, i) => {
    const d = dealerAt(i);
    v.dealer.visible = !!d;
    v.label.userData.set(d ? DEALER_NAMES[i] + ' Lv.' + d.lv : '빈 가판대', d ? '#fde047' : '#aaa');
  });
  cloth.visible = !S.car;
}
let uiT = 0, saveT = 0, bob = 0;
function gameStep(dt) {
  if (S.story || true) {
    updEvents(dt); updProduction(dt); updDealers(dt);
  }
  updCustomers(dt); updParts(dt); updFloaters(dt);
  // 이동
  const mv = SBX.move(), sp = 7 * speedMul();
  if (!UI.cur && $('story').style.display !== 'flex') {
    P.x = clamp(P.x + mv.x * sp * dt, WORLD.x0, WORLD.x1);
    P.z = clamp(P.z + mv.z * sp * dt, WORLD.z0, WORLD.z1);
    if (mv.mag > 0.1) { P.face = Math.atan2(mv.x, mv.z); me.rotation.y = P.face; }
    me.userData.walk(dt, mv.mag * sp);
  }
  me.position.set(P.x, 0, P.z);
  if (SBX.in.a1) { SBX.in.a1 = false; if (!UI.cur) interact(); }
  if (SBX.in.a2) { SBX.in.a2 = false; $('hMenu').onclick(); }
  stallView.forEach(v => { if (v.flash > 0) { v.flash -= dt; if (v.flash <= 0) v.bag.visible = false; } });
  CAR.rotation.y += dt * 0.6;
  gangster.position.y = 1.4 + Math.sin(performance.now() / 500) * 0.08;
  bob += dt;
  slotView.forEach(v => { if (v.warn.visible) v.warn.position.y = 3.4 + Math.sin(bob * 6) * 0.2; });
  uiT += dt;
  if (uiT > 0.25) { uiT = 0; refreshViews(); refreshHud(); if (UI.cur && ['upg', 'friends', 'dealers', 'car'].indexOf(UI.cur) >= 0 && (Math.random() < 0.4)) renderPanel(); }
  achT -= dt;
  if (achT <= 0) { achT = 2; checkAch(); }
  saveT += dt;
  if (saveT > 25) { saveT = 0; persist(); }
  const d = 14, cx = P.x + Math.sin(SBX.yaw) * Math.cos(SBX.pitch) * d, cz = P.z + Math.cos(SBX.yaw) * Math.cos(SBX.pitch) * d, cy = 1 + Math.sin(SBX.pitch) * d;
  cam.position.set(cx, Math.max(1.5, cy), cz);
  cam.lookAt(P.x, 0.8, P.z - 1.5);
  renderer.render(scene, cam);
}

SBX.start('poop', save => {
  S = mergeSave(save);
  rollQuests();
  SBX.sens = S.sens;
  { const bm = me.userData.body.material; if (bm && !Array.isArray(bm) && bm.color && !bm.map) bm.color.setHSL(SBX.hueOf((SBX.user && SBX.user.name) || 'x'), 0.6, 0.5); }
  S.friends.forEach(f => { f.nf = rnd(40, 90); });
  S.dealers.forEach(d => { d.t = rnd(0, 3); });
  offlineGain();
  window.SBX_POS = () => [P.x, 0, P.z, P.face];
  SBX.onFlush = persist;
  refreshViews(); refreshHud();
  SBX.banner('💩 똥 장사 타이쿤<br><small style="font-size:15px">친구가 싼 똥을 모아 창고에 넣고, 상인이 팔아 줘요!</small>', 3200);
  if (!S.story) setTimeout(() => showStory(STORY_START, null), 800);
  SBX.loop(gameStep);
});

/* ===== 📺 광고 보상 (SABLOX 소개 영상) ===== */
if (window.SBXAD) { const adR = () => Math.max(500, Math.round((S.earned || 0) * 0.02)); SBXAD.mount({ game: 'poop', text: () => '💰 ' + money(adR()), give: () => { const r = adR(); S.money += r; persist(); return '💰 ' + money(r) + '!'; } }); }

