/* ============================================================
   💩 똥 장사 타이쿤 — 데이터 / 저장
   하수구에서 친구들이 똥을 싸면 모아서 창고에 넣고, 상인이 팔아 슈퍼카를 사요!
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
  { id: 'car', n: '슈퍼카 오너', d: '슈퍼카 구입', k: 'car', v: 1, r: 100000 }
];

const STORY_START = [
  '🕴️ 조폭: "어이, 너! 이 동네에서 장사하려면 신고식을 해야지."',
  '🕴️ 조폭: "내 슈퍼카가 얼마나 멋진지 아냐? 너 같은 꼬마는 평생 못 사."',
  '🧒 나: "두고 보세요. 똥을 팔아서라도 슈퍼카를 사고 말 거예요!"',
  '🚽 하수구로 내려가 친구들을 고용하고, 똥을 모아 팔아 보세요. 💰 $1,000,000을 모으면 슈퍼카를 살 수 있어요!'
];
const STORY_END = [
  '🕴️ 조폭이 갑자기 나타났어요. "그게… 슈퍼카냐?"',
  '🧒 나: "네. 파란색이에요." (파란 슈퍼카를 보여 준다)',
  '🕴️ 조폭이 버튼 하나를 가져와요. "그럼 내 건 이렇게 해야지."',
  '💥 "펑!" 조폭의 슈퍼카가 폭발했어요…',
  '🏆 똥 장사로 슈퍼카를 산 전설이 되었어요!'
];

function defSave() {
  return {
    v: 1, money: 60, total: 0, collected: 0, sold: 0, earned: 0, kicks: 0, golds: 0, events: 0, car: 0, rebirth: 0, bonus: 0,
    carry: 0, carryV: 0, wh: 0, whV: 0, friends: [], dealers: [], upg: {}, ach: {}, day: '', dq: [], last: 0,
    story: 0, sound: 1, sens: 1, prestige: 0, played: 0, biz: defBiz(), life: defLife(), goals: {}, gift: ''
  };
}
let S = defSave();
function mergeSave(d) {
  const s = defSave();
  if (d && typeof d === 'object' && d.v) {
    for (const k in s) if (d[k] !== undefined) s[k] = d[k];
    s.biz = mergeBiz(d.biz);
    s.life = mergeLife(d.life);
    s.upg = Object.assign({}, d.upg || {});
    s.ach = Object.assign({}, d.ach || {});
    s.goals = cleanGoals(d.goals);
    const seen = {};
    s.friends = (Array.isArray(d.friends) ? d.friends : []).filter(f => f && FMAP[f.t] && typeof f.slot === 'number' && f.slot >= 0 && f.slot < SLOTS && !seen[f.slot] && (seen[f.slot] = 1)).map(f => ({ slot: f.slot | 0, t: f.t, tr: TRAIT_IDS.indexOf(f.tr) >= 0 ? f.tr : traitFor(f.slot | 0, f.t), lv: clamp(f.lv | 0 || 1, 1, FRIEND_LV_MAX), box: Math.max(0, f.box | 0), boxV: Math.max(0, +f.boxV || 0), acc: 0, faint: 0, nf: 0 }));
    s.dealers = (Array.isArray(d.dealers) ? d.dealers : []).filter((x, i, all) => x && typeof x.stall === 'number' && all.findIndex(y => y && y.stall === x.stall) === i).slice(0, STALLS).map(x => ({ stall: clamp(x.stall | 0, 0, STALLS - 1), lv: clamp(x.lv | 0 || 1, 1, DEALER_LV_MAX) }));
    // 숫자 칸에 글자·NaN 이 들어온 저장은 기본값으로 되돌려요
    const base = defSave();
    for (const k in base) if (typeof base[k] === 'number' && (typeof s[k] !== 'number' || !isFinite(s[k]))) s[k] = base[k];
    s.dq = (Array.isArray(s.dq) ? s.dq : []).filter(q => q && QUEST_POOL.some(x => x.k === q.k) && q.g > 0 && isFinite(q.p) && isFinite(q.tier));
    if (typeof s.day !== 'string' || s.dq.length < 3) s.day = '';
    ['carry', 'carryV', 'wh', 'whV'].forEach(k => { if (!isFinite(s[k]) || s[k] < 0) s[k] = 0; });
  }
  return s;
}
const upLv = id => S.upg[id] | 0;
const carryCap = () => 5 + upLv('carry') * 4 + perk('carry');
const whCap = () => 30 + upLv('wh') * 40 + perk('wh');
const boxCap = () => 20 + upLv('box') * 8;
const speedMul = () => 1 + upLv('speed') * 0.08 + decoSum('speed') + perk('speed');
const haggleMul = () => (1 + upLv('haggle') * 0.1) * (1 + S.prestige * 0.25) * (1 + dexMul() + repMul() + decoSum('sell') + perk('sell')) * marketPriceMul() * loyalMul();
const goldChance = () => 0.01 + upLv('luck') * 0.008 + perk('gold');
function persist() {
  S.last = Date.now();
  SBX.save(S);
}
/* ============================================================
   💩 장면: 하수구 · 창고 · 시장 · 슈퍼카 전시장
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
  fitText(g, txt, 34);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 7; g.strokeStyle = '#000'; g.strokeText(txt, 128, 34);
  g.fillStyle = col || '#fff'; g.fillText(txt, 128, 34);
  const t = new T.CanvasTexture(c);
  const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  sp.scale.set((s || 3) * 2, (s || 3) * 0.5, 1);
  sp.userData.set = function (nt, nc) {
    g.clearRect(0, 0, 256, 64);
    fitText(g, nt, 34);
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

// ---------- 슈퍼카 전시장 ----------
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
  const sign = textSprite('🏎️ 슈퍼카 ' + money(CAR_PRICE), '#7dd3fc', 5); sign.position.set(0, 4.2, -14); scene.add(sign);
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
      if (c.e.position.x > 27) { freeSprite(c.e); customers.splice(i, 1); }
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
    if (p.l <= 0) { freeSprite(p.s); parts.splice(i, 1); }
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
    if (f.l <= 0) { freeSprite(f.s, true); floaters.splice(i, 1); }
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
  opsIncome(v);
}

// ---------- 친구 · 상인 고용 ----------
function hireFriend(slot, kind) {
  const f = FMAP[kind];
  if (!f || friendAt(slot) || slot < 0 || slot >= SLOTS) return false;
  if (S.money < f.price) { errSfx(); SBX.toast('돈이 부족해요'); return false; }
  S.money -= f.price;
  S.friends.push({ slot, t: kind, tr: pick(TRAITS).id, lv: 1, box: 0, boxV: 0, acc: 0, faint: 0, nf: rnd(50, 90) });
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
  delete S.biz.love[slot];
  delete S.biz.full[slot];
  if (FLY.slot === slot) endFlies();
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
  const rare = rollDex(fr.t, n);
  if (rare) foundDex(rare, slot);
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
  test(0, -11.8, 4, { t: 'car', label: '🏎️ 슈퍼카(E)' });
  test(6, -10.5, 2.5, { t: 'gang', label: '🕴️ 말 걸기(E)' });
  bizActions(test);
  lifeActions(test);
  extActions(test);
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
  else if (a.t.indexOf('lf') === 0) lifeInteract(a);
  else if (a.t.indexOf('ext') === 0) extInteract(a);
  else bizInteract(a);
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
    fr.nf -= dt / (careStay(fr) * traitStay(fr));
    if (fr.nf <= 0 && fr.box > 2) { fr.faint = 1; sfx(180, 0.3, 'sawtooth', 0.04); return; }
    if (fr.nf <= 0) fr.nf = 5;
    fr.acc += kd.rate * friendMul(fr.lv) * careRate(fr) * traitRate(fr) * flood * dt;
    while (fr.acc >= 1) {
      fr.acc -= 1;
      if (fr.box >= boxCap()) { fr.acc = 0; break; }
      const gold = Math.random() < goldChance() * (evActive('gold') ? 4 : 1) * traitGold(fr);
      fr.box++;
      fr.boxV += kd.val * friendMul(fr.lv) * careVal(fr) * traitVal(fr) * (gold ? 10 : 1);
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
    d.t = (d.t || 0) - dt * rush * marketSpeed() * dealerStyle(d).spd;
    if (d.t > 0) return;
    if (S.wh < 1) { d.t = 0.5; return; }
    d.t = DEALER_SPEED[d.lv - 1];
    const avg = S.whV / S.wh;
    let price = avg * DEALER_PRICE_MUL[d.lv - 1] * haggleMul() * dealerStyle(d).price;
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
    const n = Math.min(boxCap() - fr.box, Math.floor(kd.rate * friendMul(fr.lv) * traitRate(fr) * sec));
    if (n > 0) { fr.box += n; fr.boxV += n * kd.val * friendMul(fr.lv) * traitVal(fr); made += n; }
  });
  S.dealers.forEach(d => {
    if (S.wh < 1) return;
    const n = Math.min(Math.floor(S.wh), Math.floor(sec * marketSpeed() / DEALER_SPEED[d.lv - 1]));
    if (n <= 0) return;
    const avg = S.whV / S.wh, price = Math.round(avg * DEALER_PRICE_MUL[d.lv - 1] * haggleMul());
    S.wh -= n; S.whV -= avg * n;
    if (S.wh <= 0) { S.wh = 0; S.whV = 0; }
    S.sold += n; got += price * n; sold += n;
  });
  if (got) earn(got);
  const goods = bizOffline(sec);
  const ripe = lifeOffline(sec);
  finOffline(sec);
  if (made || sold || goods || ripe) setTimeout(() => SBX.banner('😴 자리를 비운 동안<br><small style="font-size:15px">똥 ' + made + '개 생김 · ' + sold + '개 팔림 · ' + money(got) + ' 벌었어요' + (goods ? ' · 상품 ' + goods + '개 완성' : '') + (ripe ? ' · 밭 ' + ripe + '칸 익음' : '') + '</small>', 4000), 2500);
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
  showStory(STORY_END, () => { SBX.banner('🏆 슈퍼카 오너!<br><small style="font-size:15px">환생하면 판매 값이 영구적으로 +25%예요</small>', 4000); });
  return true;
}
function rebirth() {
  if (!S.car) return false;
  const keep = { goals: S.goals, gift: S.gift, prestige: S.prestige + 1, car: 0, biz: bizRebirthKeep(S.biz), life: lifeRebirthKeep(S.life), ach: S.ach, sound: S.sound, sens: S.sens, story: S.story, rebirth: S.rebirth + 1, collected: S.collected, sold: S.sold, earned: S.earned, kicks: S.kicks, golds: S.golds, events: S.events };
  bizReset();
  setWeather('sun');
  FARM_UI.sel = 0;
  S = Object.assign(defSave(), keep);
  showDecos();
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
function closePanel() { $('pnl').style.display = 'none'; UI.cur = ''; UI.html = ''; flushAnn(); }
let panelPressed = false;
$('pnl').addEventListener('pointerdown', () => { panelPressed = true; });
['pointerup', 'pointercancel'].forEach(ev => addEventListener(ev, () => { setTimeout(() => { panelPressed = false; }, 50); }));
function openPanel(tab, arg) {
  UI.tab = tab;
  if (tab === 'friends') UI.slot = arg === undefined ? -1 : arg;
  if (tab === 'dealers') UI.stall = arg === undefined ? -1 : arg;
  UI.cur = tab;
  UI.html = '';
  $('banner').style.opacity = 0;
  $('pnl').style.display = 'flex';
  renderPanel();
}
const TABS = [['friends', '🧒 친구'], ['dealers', '🧑‍💼 상인'], ['upg', '🛠️ 강화'], ['quest', '📋 의뢰'], ['ach', '🏅 업적'], ['car', '🏎️ 슈퍼카'], ['set', '⚙️ 설정']];
function panelFriends() {
  let h = `<p style="font-size:12px;opacity:.85;margin:4px 0">친구가 하수구에서 똥을 싸요. 자리를 골라 모집하세요! (자리 ${S.friends.length}/${SLOTS}) · 기질 ${traitTallyText()}</p>`;
  for (let i = 0; i < SLOTS; i++) {
    const fr = friendAt(i), on = UI.slot === i;
    if (fr) {
      const kd = FMAP[fr.t], c = friendUpCost(kd, fr.lv);
      h += `<div class="rw" style="${on ? 'outline:2px solid #f97316' : ''}"><div class="em">${kd.e}</div><div class="tx"><b>${i + 1}번 · ${kd.n} Lv.${fr.lv}/${FRIEND_LV_MAX}</b><small>초당 ${(kd.rate * friendMul(fr.lv) * traitRate(fr)).toFixed(2)}개 · 값 ${money(Math.round(kd.val * friendMul(fr.lv) * traitVal(fr)))}<br>${traitLabel(fr)}</small></div>${fr.lv >= FRIEND_LV_MAX ? '<button class="dis">최대</button>' : `<button data-fu="${i}" class="${S.money >= c ? '' : 'dis'}">${money(c)}</button>`}<button data-ff="${i}" class="dis">내보내기</button><button data-trr="${i}" class="${S.money >= rerollCost(fr) ? '' : 'dis'}">🎲 기질 ${money(rerollCost(fr))}</button></div>`;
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
      h += `<div class="rw" style="${on ? 'outline:2px solid #f97316' : ''}"><div class="em">🧑‍💼</div><div class="tx"><b>${DEALER_NAMES[i]} Lv.${d.lv}/${DEALER_LV_MAX}</b><small>${DEALER_SPEED[d.lv - 1]}초마다 · 값 ×${DEALER_PRICE_MUL[d.lv - 1]} · ${dealerStyle(d).e} ${dealerStyle(d).n}: ${dealerStyle(d).d}</small></div>${d.lv >= DEALER_LV_MAX ? '<button class="dis">최대</button>' : `<button data-du="${i}" class="${S.money >= c ? '' : 'dis'}">${money(c)}</button>`}</div>`;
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
  let h = `<div class="rw"><div class="em">🏎️</div><div class="tx"><b>파란 슈퍼카</b><small>${money(CAR_PRICE)} · 가지고 있는 돈 ${money(S.money)}</small><div class="pb"><i style="width:${Math.min(100, S.money / CAR_PRICE * 100)}%"></i></div></div></div>`;
  if (!S.car) h += `<button class="btn ${S.money >= CAR_PRICE ? 'g' : ''}" data-car="1" style="width:100%;margin-top:6px;${S.money >= CAR_PRICE ? '' : 'opacity:.5'}">🏎️ 슈퍼카 사기!</button>`;
  else h += `<p style="text-align:center">✅ 슈퍼카를 가지고 있어요!</p><button class="btn o" data-reb="1" style="width:100%">🔄 환생하기 (진행 초기화 · 도감·유물·연구 유지 · 판매 값 영구 +25%) · 지금 환생 ${S.prestige}번</button><button class="btn" data-end="1" style="width:100%;margin-top:6px">🎬 엔딩 다시 보기</button>`;
  return h;
}
function panelSet() {
  return `<div class="rw"><div class="em">🔊</div><div class="tx"><b>소리</b></div><button data-set="sound">${S.sound ? '켜짐' : '꺼짐'}</button></div>
  <div class="rw"><div class="em">🎥</div><div class="tx"><b>시점 속도</b></div><button data-set="sens">${S.sens}배</button></div>
  <div class="rw"><div class="em">📊</div><div class="tx"><b>기록</b><small>주운 똥 ${fmt(S.collected)} · 판 똥 ${fmt(S.sold)} · 번 돈 ${money(S.earned)}<br>깨운 친구 ${S.kicks} · 황금 똥 ${S.golds} · 환생 ${S.prestige}번</small></div></div>`;
}
function renderPanel() {
  if (!UI.cur) return;
  const body = (LIFE_PANELS[UI.tab] || BIZ_PANELS[UI.tab] || { friends: panelFriends, dealers: panelDealers, upg: panelUpg, quest: panelQuest, ach: panelAch, car: panelCar, set: panelSet }[UI.tab])();
  const html = `<div class="pnlh"><h2>💩 똥 장사 · ${money(S.money)}</h2><button class="btn r" id="pX" style="padding:6px 12px">✕</button></div><div class="tabs2 tabbar">` + TABS.map(t => `<button data-tab="${t[0]}" class="${t[0] === UI.tab ? 'on' : ''}">${t[1]}</button>`).join('') + '</div>' + body;
  if (html === UI.html) return;           // 바뀐 게 없으면 다시 그리지 않아요(터치가 씹히는 문제 방지)
  UI.html = html;
  const oldBar = $('pnlBox').querySelector('.tabbar'), keepX = oldBar ? oldBar.scrollLeft : 0;
  $('pnlBox').innerHTML = html;
  const bar2 = $('pnlBox').querySelector('.tabbar');
  if (bar2) {
    const on = bar2.querySelector('.on');
    bar2.scrollLeft = UI.tabShown === UI.tab ? keepX : (on ? Math.max(0, on.offsetLeft - bar2.clientWidth / 2 + on.offsetWidth / 2) : 0);
    UI.tabShown = UI.tab;
  }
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
  q('[data-reb]', b => { b.onclick = () => { if (confirm('환생할까요? 돈 · 친구 · 상인 · 강화 · 밭 · 요리가 초기화되고(도감 · 장식 · 유물 · 연구는 유지) 판매 값이 영구적으로 +25% 늘어요.')) rebirth(); }; });
  q('[data-end]', b => { b.onclick = () => { closePanel(); showStory(STORY_END, null); }; });
  bindBiz(q);
  bindLife(q);
  bindExt(q);
  bindOps(q);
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
  bizViews();
  lifeViews();
  extViews();
}
let uiT = 0, saveT = 0, bob = 0;
function gameStep(dt) {
  updEvents(dt); updProduction(dt); updDealers(dt); bizStep(dt); lifeStep(dt); extStep(dt);
  updCustomers(dt); updParts(dt); updFloaters(dt);
  // 이동
  const mv = SBX.move(), AD = window.SBXA && window.SBXA.on ? window.SBXA : null, sp = 7 * speedMul() * (AD ? AD.mult() : 1);
  if (!UI.cur && !PIPE.run && $('story').style.display !== 'flex') {
    P.x = clamp(P.x + mv.x * sp * dt, WORLD.x0, WORLD.x1);
    P.z = clamp(P.z + mv.z * sp * dt, WORLD.z0, WORLD.z1);
    if (mv.mag > 0.1) { P.face = Math.atan2(mv.x, mv.z); me.rotation.y = P.face; }
    me.userData.walk(dt, mv.mag * sp);
  }
  if (AD && AD.fly) P.fy = Math.max(0, Math.min(20, (P.fy || 0) + AD.vy * dt * 8)); else P.fy = 0;
  me.position.set(P.x, P.fy || 0, P.z);
  if (SBX.in.a1) { SBX.in.a1 = false; if (!UI.cur && !PIPE.run) interact(); }
  if (SBX.in.a2) { SBX.in.a2 = false; $('hMenu').onclick(); }
  stallView.forEach(v => { if (v.flash > 0) { v.flash -= dt; if (v.flash <= 0) v.bag.visible = false; } });
  CAR.rotation.y += dt * 0.6;
  gangster.position.y = 1.4 + Math.sin(performance.now() / 500) * 0.08;
  bob += dt;
  slotView.forEach(v => { if (v.warn.visible) v.warn.position.y = 3.4 + Math.sin(bob * 6) * 0.2; });
  uiT += dt;
  if (uiT > 0.25) { uiT = 0; refreshViews(); refreshHud(); if (UI.cur && !panelPressed && ['upg', 'friends', 'dealers', 'car', 'care', 'factory', 'orders', 'market', 'craft', 'goal', 'ops', 'fin', 'con'].concat(LIFE_LIVE).indexOf(UI.cur) >= 0) renderPanel(); }
  achT -= dt;
  if (achT <= 0) { achT = 2; checkAch(); }
  saveT += dt;
  if (saveT > 25) { saveT = 0; persist(); }
  const d = 14, cx = P.x + Math.sin(SBX.yaw) * Math.cos(SBX.pitch) * d, cz = P.z + Math.cos(SBX.yaw) * Math.cos(SBX.pitch) * d, cy = 1 + Math.sin(SBX.pitch) * d;
  cam.position.set(cx, Math.max(1.5, cy), cz);
  cam.lookAt(P.x, 0.8, P.z - 1.5);
  renderer.render(scene, cam);
}

/* ============================================================
   💩 사업 확장 ① 공용 도구 · 친구 돌보기(간식/친밀도)
   ============================================================ */
function defBiz() {
  return {
    snacks: {}, love: {}, full: {}, dex: {}, dexGot: {}, mach: [], goods: {}, price: {}, hist: {}, priceT: 0,
    orders: [], carryOrder: null, rep: 0, deco: {}, ach: {}, mkt: defMkt(), cr: defCraft(), ops: defOps(), fin: defFin(),
    st: { fed: 0, pet: 0, made: 0, goodsSold: 0, delivered: 0, late: 0, flies: 0, rats: 0, frogs: 0, pipes: 0, perfect: 0, bestPipe: 0, sprays: 0, cleans: 0, complaints: 0, fines: 0, audits: 0, taxPaid: 0 }
  };
}
const GOOD_IDS = ['compost', 'brick', 'paperg', 'gas', 'coffee', 'gem'];
function validOrder(o) {
  return !!o && Number.isInteger(o.house) && o.house >= 0 && o.house < 6 && GOOD_IDS.indexOf(o.good) >= 0 && o.count > 0 && isFinite(o.reward);
}
function mergeBiz(d) {
  const b = defBiz();
  if (!d || typeof d !== 'object') return b;
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  ['snacks', 'love', 'full', 'dex', 'dexGot', 'goods', 'price', 'hist', 'deco', 'ach'].forEach(k => { if (obj(d[k])) b[k] = d[k]; });
  if (obj(d.st)) Object.keys(b.st).forEach(k => { if (isFinite(d.st[k])) b.st[k] = d.st[k]; });
  b.mach = (Array.isArray(d.mach) ? d.mach.filter(m => m && obj(m)) : []).slice(0, 3).map(m => ({ lv: Math.max(1, Math.min(5, m.lv | 0)), good: GOOD_IDS.indexOf(m.good) >= 0 ? m.good : '', left: Math.max(0, +m.left || 0), val: Math.max(0, +m.val || 0), auto: m.auto ? 1 : 0 }));
  const goods = {};
  GOOD_IDS.forEach(id => { const g = b.goods[id]; if (g && g.n > 0 && isFinite(g.n) && isFinite(g.v)) goods[id] = g; });
  b.goods = goods;
  b.orders = Array.isArray(d.orders) ? d.orders.filter(validOrder) : [];
  b.carryOrder = validOrder(d.carryOrder) ? d.carryOrder : null;
  b.rep = isFinite(d.rep) ? Math.max(0, d.rep) : 0;
  b.priceT = isFinite(d.priceT) ? d.priceT : 0;
  b.mkt = mergeMkt(d.mkt);
  b.cr = mergeCraft(d.cr);
  b.ops = mergeOps(d.ops);
  b.fin = mergeFin(d.fin);
  return b;
}
const B = () => S.biz;
const bst = (k, n) => { B().st[k] = (B().st[k] || 0) + (n === undefined ? 1 : n); };
function pay(cost) {
  if (S.money < cost) { errSfx(); SBX.toast('돈이 부족해요 (' + money(cost) + ')'); return false; }
  S.money -= cost;
  return true;
}
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const bar = (v, max) => `<div class="pb"><i style="width:${clamp(v / max * 100, 0, 100)}%"></i></div>`;
const row = (em, title, small, btn, extra) => `<div class="rw"${extra || ''}><div class="em">${em}</div><div class="tx"><b>${title}</b><small>${small}</small></div>${btn || ''}</div>`;
const btn = (attr, label, ok) => `<button ${attr} class="${ok === false ? 'dis' : ''}">${label}</button>`;
const note = t => `<p style="font-size:12px;opacity:.85;margin:4px 0">${t}</p>`;

// ---------- 간식: 친구에게 먹이면 잠깐 효과가 생겨요 ----------
const SNACKS = [
  { id: 'banana', n: '바나나', e: '🍌', price: 40, dur: 120, rate: 1.3, val: 1, stay: 1, love: 3, d: '똥이 30% 더 자주 나와요' },
  { id: 'sweet', n: '고구마', e: '🍠', price: 220, dur: 150, rate: 1.7, val: 1, stay: 1, love: 5, d: '똥이 70% 더 자주 나와요' },
  { id: 'yogurt', n: '요구르트', e: '🥛', price: 300, dur: 240, rate: 1, val: 1, stay: 3, love: 5, d: '4분 동안 잘 쓰러지지 않아요' },
  { id: 'honey', n: '꿀떡', e: '🍡', price: 1400, dur: 180, rate: 1, val: 1.5, stay: 1, love: 8, d: '똥 값이 50% 올라요' },
  { id: 'truffle', n: '송로버섯', e: '🍄', price: 9000, dur: 180, rate: 1.2, val: 2.2, stay: 1, love: 14, d: '똥 값 ×2.2, 속도 20% 증가' },
  { id: 'feast', n: '왕의 만찬', e: '🍱', price: 60000, dur: 300, rate: 1.8, val: 2.5, stay: 4, love: 30, d: '모든 효과가 한 번에!' }
];
const SMAP = {}; SNACKS.forEach(s => { SMAP[s.id] = s; });
const LOVE_STEPS = [0, 15, 45, 100, 190, 320];
const LOVE_NAMES = ['처음 만난 사이', '아는 사이', '친한 사이', '단짝', '가족 같은 사이', '영원한 동료'];
const LOVE_TALK = {
  kid: ['안녕… 여기 냄새 나.', '오늘도 힘낼게!', '형아랑 있으면 재밌어.', '우리 슈퍼카 타고 학교 가자!'],
  dog: ['멍?', '멍멍!', '멍멍멍! (꼬리 살랑)', '월월! (배를 보여 준다)'],
  pig: ['꿀…', '꿀꿀! 밥 줘!', '꿀꿀꿀~ 기분 좋아', '네가 제일 좋아 꿀!'],
  ele: ['뿌…', '뿌우! 반가워', '코로 하이파이브!', '내 등에 타도 돼 뿌우~'],
  dino: ['크르르…', '크앙! (인사)', '크아앙~ 고기보다 네가 좋아', '크르릉! 우린 백악기부터 친구']
};
const loveOf = slot => B().love[slot] || 0;
function loveLv(slot) {
  const v = loveOf(slot);
  let lv = 0;
  LOVE_STEPS.forEach((need, i) => { if (v >= need) lv = i; });
  return lv;
}
const fedNow = slot => { const f = B().full[slot]; return f && f.t > 0 ? SMAP[f.id] : null; };
function careRate(fr) {
  const s = fedNow(fr.slot);
  return (s ? s.rate : 1) * (1 + loveLv(fr.slot) * 0.05) * (flyOn(fr.slot) ? 0.4 : 1) * (1 + decoSum('rate') + perk('rate'));
}
function careVal(fr) {
  const s = fedNow(fr.slot);
  return (s ? s.val : 1) * (1 + loveLv(fr.slot) * 0.04);
}
function careStay(fr) {
  const s = fedNow(fr.slot);
  return (s ? s.stay : 1) * (1 + decoSum('stay'));
}
function buySnack(id, n) {
  const s = SMAP[id];
  if (!s || !(n > 0) || !pay(s.price * n)) return false;
  B().snacks[id] = (B().snacks[id] || 0) + n;
  popSfx();
  persist();
  return true;
}
function addLove(slot, n) {
  const before = loveLv(slot);
  B().love[slot] = Math.min(LOVE_STEPS[LOVE_STEPS.length - 1], loveOf(slot) + n);
  const after = loveLv(slot);
  if (after > before) {
    SBX.toast('💞 ' + (slot + 1) + '번 친구와 "' + LOVE_NAMES[after] + '"가 됐어요!', '#f9a8d4');
    burst(SLOT_POS[slot].x, 2.4, SLOT_POS[slot].z, '💖', 8);
    sfx(880, 0.25);
  }
}
function feedFriend(slot, id) {
  const fr = friendAt(slot), s = SMAP[id];
  if (!fr || !s || !(B().snacks[id] > 0)) return false;
  B().snacks[id]--;
  B().full[slot] = { id, t: s.dur };
  addLove(slot, s.love * traitSnack(fr));
  bst('fed');
  if (fr.faint && s.stay > 1) { fr.faint = 0; SBX.toast(s.e + ' 먹고 벌떡 일어났어요!'); }
  burst(SLOT_POS[slot].x, 1.8, SLOT_POS[slot].z, s.e, 4);
  coinSfx();
  persist();
  return true;
}
const petCool = {};
function petFriend(slot) {
  const fr = friendAt(slot);
  if (!fr || petCool[slot] > 0) return false;
  petCool[slot] = 45;
  addLove(slot, 2 * traitPet(fr));
  bst('pet');
  const talk = LOVE_TALK[fr.t];
  const line = talk[Math.min(talk.length - 1, Math.floor(loveLv(slot) / 1.5))];
  floatText(line, '#fbcfe8', SLOT_POS[slot].x, 3.6, SLOT_POS[slot].z);
  SBX.toast(FMAP[fr.t].e + ' "' + line + '"', '#f9a8d4');
  sfx(620, 0.1);
  return true;
}
function updCare(dt) {
  for (const k in B().full) {
    const f = B().full[k];
    f.t -= dt;
    if (f.t <= 0) delete B().full[k];
  }
  for (const k in petCool) if (petCool[k] > 0) petCool[k] -= dt;
}
function panelCare() {
  let h = note('간식을 사서 친구에게 주면 효과가 생기고 친밀도가 올라요. 친밀도 1단계마다 속도 +5%, 값 +4%!');
  h += SNACKS.map(s => row(s.e, `${s.n} <small>보유 ${B().snacks[s.id] || 0}</small>`, `${s.d} · ${mmss(s.dur)} · 친밀도 +${s.love}`,
    btn(`data-sb="${s.id}:1"`, money(s.price), S.money >= s.price) + btn(`data-sb="${s.id}:5"`, '×5', S.money >= s.price * 5))).join('');
  h += '<h3 style="margin:10px 0 4px;font-size:15px">친구들</h3>';
  if (!S.friends.length) return h + note('아직 친구가 없어요. 하수구에서 먼저 모집해 주세요.');
  S.friends.slice().sort((a, b) => a.slot - b.slot).forEach(fr => {
    const lv = loveLv(fr.slot), next = LOVE_STEPS[lv + 1], f = B().full[fr.slot], kd = FMAP[fr.t];
    const state = f ? `${SMAP[f.id].e} 효과 ${mmss(f.t)}` : '배고파요';
    h += `<div class="rw"><div class="em">${kd.e}</div><div class="tx"><b>${fr.slot + 1}번 ${kd.n} · ${LOVE_NAMES[lv]}</b><small>${state}${next ? ' · 다음 단계 ' + loveOf(fr.slot) + '/' + next : ' · 최고 단계'}</small>${bar(loveOf(fr.slot), next || loveOf(fr.slot) || 1)}</div>${btn(`data-pet="${fr.slot}"`, '쓰담', !(petCool[fr.slot] > 0))}</div>`;
    const have = SNACKS.filter(s => B().snacks[s.id] > 0);
    if (have.length) h += '<div class="tabs2">' + have.map(s => `<button data-feed="${fr.slot}:${s.id}">${s.e} 주기 (${B().snacks[s.id]})</button>`).join('') + '</div>';
  });
  return h;
}
/* ============================================================
   💩 사업 확장 ② 희귀 똥 도감
   ============================================================ */
const DEX = [
  { id: 'round', n: '동글 똥', e: '🟤', w: 40, v: 8, f: 'kid', d: '아이가 만든 완벽한 동그라미.' },
  { id: 'candy', n: '사탕 똥', e: '🍬', w: 14, v: 60, f: 'kid', d: '왠지 달콤한 향이… 맡지 마세요.' },
  { id: 'crayon', n: '크레파스 똥', e: '🖍️', w: 6, v: 300, f: 'kid', d: '크레파스를 먹은 날의 작품.' },
  { id: 'bone', n: '뼈다귀 똥', e: '🦴', w: 34, v: 20, f: 'dog', d: '간식의 흔적이 남아 있어요.' },
  { id: 'sock', n: '양말 똥', e: '🧦', w: 12, v: 150, f: 'dog', d: '잃어버린 양말 한 짝을 찾았다!' },
  { id: 'ball', n: '테니스공 똥', e: '🎾', w: 5, v: 700, f: 'dog', d: '공이 그대로 나왔어요. 어떻게…?' },
  { id: 'acorn', n: '도토리 똥', e: '🌰', w: 30, v: 45, f: 'pig', d: '숲 맛이 나는 고급 비료감.' },
  { id: 'coin', n: '저금통 똥', e: '🪙', w: 10, v: 420, f: 'pig', d: '돼지 저금통답게 동전이 섞였어요.' },
  { id: 'pearl', n: '진주 똥', e: '🦪', w: 4, v: 2200, f: 'pig', d: '꿀꿀이 배 속에서 진주가?!' },
  { id: 'hay', n: '건초 대왕 똥', e: '🌾', w: 28, v: 130, f: 'ele', d: '크기가 압도적이에요.' },
  { id: 'paper', n: '종이 똥', e: '📜', w: 9, v: 1300, f: 'ele', d: '진짜로 종이를 만들 수 있대요.' },
  { id: 'ivory', n: '무지개 똥', e: '🌈', w: 3, v: 7000, f: 'ele', d: '비 온 뒤 코끼리가 남긴 선물.' },
  { id: 'fossil', n: '화석 똥', e: '🪨', w: 24, v: 500, f: 'dino', d: '6천5백만 년을 기다렸어요.' },
  { id: 'amber', n: '호박 보석 똥', e: '🟠', w: 8, v: 4500, f: 'dino', d: '속에 모기가 잠들어 있어요.' },
  { id: 'egg', n: '공룡알 똥', e: '🥚', w: 2.5, v: 26000, f: 'dino', d: '이건… 똥이 맞나요?' },
  { id: 'star', n: '별똥별 똥', e: '🌠', w: 1.2, v: 40000, f: '', d: '누구에게서든 아주 드물게. 소원을 빌어요.' },
  { id: 'clover', n: '네잎 똥', e: '🍀', w: 3, v: 2500, f: '', d: '발견한 날은 운이 좋대요.' },
  { id: 'king', n: '왕관 똥', e: '👑', w: 0.5, v: 150000, f: '', d: '전설 속 똥의 왕.' }
];
const DEXMAP = {}; DEX.forEach(x => { DEXMAP[x.id] = x; });
const DEX_REWARDS = [
  { need: 3, money: 500, d: '판매 값 +2%' },
  { need: 6, money: 3000, d: '판매 값 +2%' },
  { need: 9, money: 15000, d: '판매 값 +3%' },
  { need: 12, money: 60000, d: '판매 값 +3%' },
  { need: 15, money: 150000, d: '판매 값 +5%' },
  { need: 18, money: 500000, d: '판매 값 +10%' }
];
const DEX_BONUS = [0.02, 0.02, 0.03, 0.03, 0.05, 0.10];
const dexCount = () => DEX.filter(x => B().dex[x.id] > 0).length;
const dexMul = () => DEX_REWARDS.reduce((s, r, i) => s + (dexCount() >= r.need ? DEX_BONUS[i] : 0), 0);
function rollDex(kind, count) {
  const chance = Math.min(0.6, count * 0.025) * (1 + decoSum('luck') + perk('luck')) * (evActive('gold') ? 2 : 1);
  if (Math.random() >= chance) return null;
  const pool = DEX.filter(x => !x.f || x.f === kind);
  const total = pool.reduce((s, x) => s + x.w, 0);
  let r = Math.random() * total;
  for (const x of pool) { r -= x.w; if (r <= 0) return x; }
  return pool[pool.length - 1];
}
function foundDex(x, slot) {
  const isNew = !(B().dex[x.id] > 0);
  B().dex[x.id] = (B().dex[x.id] || 0) + 1;
  const p = SLOT_POS[slot];
  burst(p.x + 2.2, 2, p.z, x.e, isNew ? 10 : 3);
  if (isNew) {
    SBX.banner(x.e + ' 새 도감!<br><small style="font-size:15px">' + x.n + ' — ' + x.d + '</small>', 3000);
    S.money += x.v;
    sfx(1200, 0.35);
    checkDexReward();
  } else {
    const v = Math.round(x.v * 0.25);
    earn(v);
    floatText(x.e + ' +' + money(v), '#c4b5fd', p.x + 2.2, 3, p.z);
  }
}
function checkDexReward() {
  DEX_REWARDS.forEach(r => {
    if (dexCount() >= r.need && !B().dexGot[r.need]) {
      B().dexGot[r.need] = 1;
      S.money += r.money;
      SBX.toast('📖 도감 ' + r.need + '종 달성! ' + money(r.money) + ' · ' + r.d, '#c4b5fd');
    }
  });
}
function panelDex() {
  let h = note(`똥을 주울 때 가끔 희귀 똥이 섞여 나와요. 한 번에 많이 주울수록 확률이 높아요. 발견 ${dexCount()}/${DEX.length} · 도감 판매 보너스 +${Math.round(dexMul() * 100)}%`);
  h += DEX_REWARDS.map(r => row(B().dexGot[r.need] ? '✅' : '🎁', `${r.need}종 모으기`, `${money(r.money)} · ${r.d}${bar(dexCount(), r.need)}`)).join('');
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px;margin-top:8px">';
  h += DEX.map(x => {
    const n = B().dex[x.id] || 0;
    const owner = x.f ? FMAP[x.f].e : '🎲';
    return `<button data-dex="${x.id}" style="border:0;border-radius:12px;background:${n ? '#312e81' : '#1e293b'};color:#fff;padding:8px 4px;font-weight:800;font-size:11px"><div style="font-size:26px">${n ? x.e : '❔'}</div>${n ? x.n : '???'}<br><small>${owner} ${n ? '×' + n : ''}</small></button>`;
  }).join('');
  return h + '</div>';
}
function dexInfo(id) {
  const x = DEXMAP[id];
  if (!x) return;
  const who = x.f ? FMAP[x.f].n : '모든 친구';
  SBX.toast(B().dex[id] ? `${x.e} ${x.n}: ${x.d} (처음 보상 ${money(x.v)})` : `❔ 힌트: ${who}에게서 나와요`, '#c4b5fd');
}
/* ============================================================
   💩 사업 확장 ③ 똥 가공 공장 · 상품 시세
   ============================================================ */
const GOODS = [
  { id: 'compost', n: '퇴비', e: '🌱', need: 5, time: 20, mul: 1.5, unlock: 0, d: '기본 가공품. 농부들이 좋아해요.' },
  { id: 'brick', n: '친환경 벽돌', e: '🧱', need: 10, time: 45, mul: 1.8, unlock: 2000, d: '냄새 없는 튼튼한 벽돌.' },
  { id: 'paperg', n: '코끼리 종이', e: '📄', need: 14, time: 60, mul: 2.0, unlock: 12000, d: '관광 기념품으로 인기.' },
  { id: 'gas', n: '바이오 가스', e: '🔋', need: 22, time: 90, mul: 2.3, unlock: 45000, d: '똥으로 전기를 만들어요.' },
  { id: 'coffee', n: '똥 커피', e: '☕', need: 30, time: 150, mul: 2.9, unlock: 150000, d: '세계에서 제일 비싼 커피 중 하나.' },
  { id: 'gem', n: '압축 보석', e: '💎', need: 50, time: 260, mul: 3.8, unlock: 400000, d: '엄청난 압력이 만든 반짝임.' }
];
const GMAP = {}; GOODS.forEach(g => { GMAP[g.id] = g; });
const MACH_MAX = 3, MACH_LV_MAX = 5, GOOD_STOCK_MAX = 30;
const machCost = n => [800, 18000, 200000][n];
const machUpCost = (i, lv) => Math.round(machCost(i) * 1.2 * Math.pow(2, lv));
const machSpeed = m => 1 + (m.lv - 1) * 0.25 + decoSum('factory') + perk('factory');
const goodUnlocked = g => S.earned >= g.unlock;
const goodsTotal = () => GOODS.reduce((s, g) => s + goodStock(g.id), 0);
const goodStock = id => (B().goods[id] ? B().goods[id].n : 0);
function buyMachine() {
  const n = B().mach.length;
  if (n >= MACH_MAX || !pay(machCost(n))) return false;
  B().mach.push({ lv: 1, good: '', left: 0, val: 0, auto: 0 });
  coinSfx();
  burst(FACTORY.x, 3, FACTORY.z, '⚙️', 8);
  SBX.toast('🏭 가공 기계 ' + (n + 1) + '호 설치!', '#7dd3fc');
  persist();
  return true;
}
function upMachine(i) {
  const m = B().mach[i];
  if (!m || m.lv >= MACH_LV_MAX || !pay(machUpCost(i, m.lv))) return false;
  m.lv++;
  coinSfx();
  persist();
  return true;
}
function startMake(i, id) {
  const m = B().mach[i], g = GMAP[id];
  if (!m || !g || m.good || !goodUnlocked(g)) return false;
  if (S.wh < g.need) { errSfx(); SBX.toast('창고에 똥이 ' + g.need + '개 필요해요'); return false; }
  const avg = S.whV / S.wh;
  m.good = id;
  m.left = g.time;
  m.val = avg * g.need * g.mul;
  S.wh -= g.need;
  S.whV -= avg * g.need;
  if (S.wh <= 0) { S.wh = 0; S.whV = 0; }
  popSfx();
  persist();
  return true;
}
function finishMake(m) {
  const id = m.good, g = GMAP[id];
  if (!g) { m.good = ''; return false; }
  const st = B().goods[id] || (B().goods[id] = { n: 0, v: 0 });
  if (st.n >= GOOD_STOCK_MAX) return false;
  st.n++;
  st.v += m.val;
  m.good = '';
  m.left = 0;
  bst('made');
  floatText(g.e + ' 완성!', '#7dd3fc', FACTORY.x, 5, FACTORY.z);
  sfx(740, 0.15);
  return true;
}
function toggleAuto(i) {
  const m = B().mach[i];
  if (!m) return;
  m.auto = m.auto ? 0 : 1;
  persist();
}
let smokeT = 0;
function updFactory(dt) {
  let busy = false;
  B().mach.forEach(m => {
    if (!m.good) return;
    busy = true;
    m.left = Math.max(0, m.left - dt * machSpeed(m));
    if (m.left > 0) return;
    const again = m.good;
    if (finishMake(m) && m.auto && S.wh >= GMAP[again].need) startMake(B().mach.indexOf(m), again);
  });
  smokeT -= dt;
  if (busy && smokeT <= 0) { smokeT = 1.1; puffSmoke(); }
}

// ---------- 시세: 45초마다 오르내려요 ----------
const priceOf = id => B().price[id] || 1;
function updPrices(dt) {
  B().priceT -= dt;
  if (B().priceT > 0) return;
  B().priceT = 45;
  stepPrices();
}
function stepPrices() {
  GOODS.forEach(g => {
    let p = priceOf(g.id);
    p += rnd(-0.22, 0.22) + (1 - p) * 0.18;
    if (Math.random() < 0.04) p += pick([-0.35, 0.55]);
    p = clamp(Math.round(p * 100) / 100, 0.5, 2.2);
    B().price[g.id] = p;
    const h = B().hist[g.id] || (B().hist[g.id] = []);
    h.push(p);
    while (h.length > 14) h.shift();
  });
}
function goodUnitValue(id) {
  const st = B().goods[id];
  if (!st || !st.n) return 0;
  return Math.max(1, Math.round(st.v / st.n * priceOf(id) * haggleMul()));
}
function takeGood(id) {
  const st = B().goods[id];
  if (!st || st.n <= 0) return null;
  const base = st.v / st.n;
  st.n--;
  st.v = st.n ? st.v - base : 0;
  return base;
}
function sellGoods(id, n) {
  let got = 0, count = 0;
  while (count < n && goodStock(id) > 0) {
    got += goodUnitValue(id);
    takeGood(id);
    count++;
  }
  if (!count) return 0;
  earn(got);
  bst('goodsSold', count);
  coinSfx();
  SBX.toast(GMAP[id].e + ' ' + count + '개 판매 · +' + money(got), '#fde047');
  const p = B().price[id] || 1;
  B().price[id] = Math.max(0.5, Math.round((p - count * 0.01) * 100) / 100);
  checkAch(); persist();
  return got;
}
const SPARK = '▁▂▃▄▅▆▇█';
const spark = list => (list || []).map(p => SPARK[clamp(Math.floor((p - 0.5) / 1.7 * 8), 0, 7)]).join('');
function panelFactory() {
  let h = note(`창고의 똥을 가공하면 훨씬 비싼 상품이 돼요. 지금 창고 ${Math.floor(S.wh)}개. 공장은 시장 뒤쪽에 있어요.`);
  B().mach.forEach((m, i) => {
    const g = GMAP[m.good];
    const up = m.lv >= MACH_LV_MAX ? '<button class="dis">최대</button>' : btn(`data-mu="${i}"`, '⬆ ' + money(machUpCost(i, m.lv)), S.money >= machUpCost(i, m.lv));
    const state = g ? `${g.e} ${g.n} 만드는 중 · ${mmss(m.left / machSpeed(m))}${bar(g.time - m.left, g.time)}` : '쉬는 중 — 만들 상품을 골라요';
    h += row('⚙️', `${i + 1}호기 Lv.${m.lv}`, state, btn(`data-auto="${i}"`, m.auto ? '🔁 반복' : '1회', !!m.auto) + up);
    if (!g) h += '<div class="tabs2">' + GOODS.map(x => goodUnlocked(x)
      ? `<button data-mk="${i}:${x.id}" style="${S.wh >= x.need ? '' : 'opacity:.5'}">${x.e} ${x.n} (${x.need})</button>`
      : `<button style="opacity:.35">🔒 누적 ${money(x.unlock)}</button>`).join('') + '</div>';
  });
  const n = B().mach.length;
  if (n < MACH_MAX) h += row('➕', `기계 ${n + 1}호 설치`, '기계가 많으면 한꺼번에 여러 상품을 만들어요', btn('data-mb="1"', money(machCost(n)), S.money >= machCost(n)));
  h += `<h3 style="margin:10px 0 4px;font-size:15px">📈 상품 시세 (${Math.max(0, Math.ceil(B().priceT))}초 뒤 변동)</h3>`;
  GOODS.filter(goodUnlocked).forEach(g => {
    const p = priceOf(g.id), have = goodStock(g.id);
    const col = p >= 1.2 ? '#4ade80' : p <= 0.85 ? '#f87171' : '#fff';
    h += row(g.e, `${g.n} ×${have} <small style="color:${col}">시세 ${Math.round(p * 100)}%</small>`,
      `${g.d}<br><span style="color:${col};letter-spacing:1px">${spark(B().hist[g.id])}</span>${have ? ' · 개당 ' + money(goodUnitValue(g.id)) : ''}`,
      btn(`data-gs="${g.id}:1"`, '팔기', have > 0) + btn(`data-gs="${g.id}:999"`, '전부', have > 0));
  });
  return h;
}
/* ============================================================
   💩 사업 확장 ④ 배달 주문 · 가게 평판
   ============================================================ */
const HOUSES = [
  { n: '농부 박씨', e: '👨‍🌾', x: -18, z: 11.4, roof: 0xdc2626, likes: 'compost' },
  { n: '건축가 최씨', e: '👷', x: -10.5, z: 11.6, roof: 0xf59e0b, likes: 'brick' },
  { n: '문구점', e: '✏️', x: 13, z: 11.4, roof: 0x16a34a, likes: 'paperg' },
  { n: '발전소', e: '⚡', x: 21, z: 11.4, roof: 0x2563eb, likes: 'gas' },
  { n: '고급 카페', e: '🍵', x: 22.5, z: -11.5, roof: 0x7c3aed, likes: 'coffee' },
  { n: '보석 수집가', e: '🧐', x: 9.5, z: -15, roof: 0x0d9488, likes: 'gem' }
];
const ORDER_LINES = ['빨리 가져다줘요!', '오늘 꼭 필요해요.', '단골 할 테니 잘 부탁해요.', '지난번 것 정말 좋았어요!', '급해요 급해!', '천천히… 하지만 너무 늦진 말고요.'];
const REP_LEVELS = [
  { need: 0, n: '동네 똥 장수', bonus: 0 },
  { need: 40, n: '믿음직한 가게', bonus: 0.05 },
  { need: 120, n: '소문난 맛집… 아니 똥집', bonus: 0.1 },
  { need: 300, n: '시청 지정 업체', bonus: 0.18 },
  { need: 700, n: '전국구 똥 브랜드', bonus: 0.28 },
  { need: 1500, n: '세계적인 똥 그룹', bonus: 0.45 }
];
const repLv = () => REP_LEVELS.reduce((best, r, i) => (B().rep >= r.need ? i : best), 0);
const repMul = () => REP_LEVELS[repLv()].bonus;
function addRep(n) {
  const before = repLv();
  B().rep = Math.max(0, B().rep + n);
  const after = repLv();
  if (after > before) {
    announce('🎖️ 평판 상승!<br><small style="font-size:15px">' + REP_LEVELS[after].n + ' · 판매 값 +' + Math.round(REP_LEVELS[after].bonus * 100) + '%</small>', 3200);
    sfx(1100, 0.4);
  }
}
const ORDER_SLOTS = 3;
function makeOrder() {
  const open = GOODS.filter(goodUnlocked);
  const free = HOUSES.map((h, i) => i).filter(i => !B().orders.some(o => o.house === i) && !(B().carryOrder && B().carryOrder.house === i));
  if (!free.length) return null;
  const house = pick(free);
  const like = GMAP[HOUSES[house].likes];
  const good = goodUnlocked(like) && Math.random() < 0.6 ? like : pick(open);
  const count = 1 + Math.floor(Math.random() * (good.need > 20 ? 2 : 3));
  const unit = Math.max(good.need * 8, S.wh > 0 ? S.whV / S.wh * good.need * good.mul : good.need * 8);
  const reward = Math.round(unit * count * (good.id === like.id ? 2.4 : 1.9) * haggleMul());
  return { house, good: good.id, count, reward, line: pick(ORDER_LINES), expire: 360, rep: 6 + GOODS.indexOf(good) * 4 + count * 2 };
}
function fillOrders() {
  while (B().orders.length < ORDER_SLOTS) {
    const o = makeOrder();
    if (!o) break;
    B().orders.push(o);
  }
}
let orderCool = 0;
function acceptOrder(i) {
  const o = B().orders[i];
  if (!o) return false;
  if (B().carryOrder) { errSfx(); SBX.toast('이미 배달 중이에요. 먼저 끝내 주세요'); return false; }
  if (goodStock(o.good) < o.count) { errSfx(); SBX.toast(GMAP[o.good].n + ' ' + o.count + '개가 필요해요. 공장에서 만들어요'); return false; }
  for (let k = 0; k < o.count; k++) takeGood(o.good);
  const h = HOUSES[o.house];
  const dist = Math.hypot(h.x - P.x, h.z - P.z);
  const limit = Math.round(10 + dist / (7 * speedMul()) * 2.2);
  B().carryOrder = Object.assign({}, o, { left: limit, limit });
  B().orders.splice(i, 1);
  closePanel();
  SBX.toast('📦 ' + h.n + '에게 배달 출발! 노란 화살표를 따라가요 (' + limit + '초)', '#fde047');
  popSfx();
  persist();
  return true;
}
function skipOrder(i) {
  if (!B().orders[i] || orderCool > 0) return false;
  B().orders.splice(i, 1);
  orderCool = 30;
  fillOrders();
  persist();
  return true;
}
function deliver() {
  const o = B().carryOrder;
  if (!o) return false;
  const h = HOUSES[o.house];
  const onTime = o.left > 0;
  const quick = onTime && o.left > o.limit * 0.5;
  const got = Math.round(o.reward * (onTime ? (quick ? 1.25 : 1) : 0.5) * moodPay(o.house));
  earn(got);
  bst('delivered');
  if (!onTime) bst('late');
  addRep(onTime ? o.rep + (quick ? 3 : 0) : -4);
  B().carryOrder = null;
  burst(h.x, 2.5, h.z, quick ? '🌟' : '💵', 10);
  floatText('+' + money(got), '#4ade80', h.x, 4, h.z);
  SBX.toast(h.e + ' ' + (quick ? '"번개 배달! 팁이에요"' : onTime ? '"고마워요!"' : '"늦었네요… 반값만 드릴게요"') + ' +' + money(got), onTime ? '#4ade80' : '#f87171');
  coinSfx();
  fillOrders();
  checkAch(); persist();
  return true;
}
function updOrders(dt) {
  orderCool = Math.max(0, orderCool - dt);
  let changed = false;
  for (let i = B().orders.length - 1; i >= 0; i--) {
    const o = B().orders[i];
    o.expire -= dt;
    if (o.expire <= 0) { B().orders.splice(i, 1); changed = true; }
  }
  if (changed || B().orders.length < ORDER_SLOTS) fillOrders();
  const c = B().carryOrder;
  if (c && c.left > 0) {
    c.left -= dt;
    if (c.left <= 0) { c.left = 0; SBX.toast('⏰ 배달 시간이 지났어요! 그래도 가져다주면 반값', '#f87171'); errSfx(); }
  }
}
function panelOrders() {
  const lv = repLv(), next = REP_LEVELS[lv + 1];
  let h = row('🎖️', REP_LEVELS[lv].n, `평판 ${Math.floor(B().rep)}${next ? ' / ' + next.need : ''} · 판매 값 +${Math.round(repMul() * 100)}%${bar(B().rep, next ? next.need : B().rep || 1)}`);
  h += note('공장에서 만든 상품을 집까지 직접 배달하면 큰돈과 평판을 받아요. 절반 시간 안에 도착하면 팁 25%!');
  const c = B().carryOrder;
  if (c) h += row('🚚', `${HOUSES[c.house].n}에게 배달 중`, `${GMAP[c.good].e} ×${c.count} · 남은 시간 ${Math.ceil(c.left)}초 · 보상 ${money(c.reward)}`);
  fillOrders();
  B().orders.forEach((o, i) => {
    const hs = HOUSES[o.house], g = GMAP[o.good], ok = !c && goodStock(o.good) >= o.count;
    h += row(hs.e, `${hs.n} · ${g.e} ${g.n} ×${o.count}`, `"${o.line}" · 보상 ${money(o.reward)} · 평판 +${o.rep} · 동네 기분 ${moodOf(o.house)}%<br>가진 개수 ${goodStock(o.good)} · ${mmss(o.expire)} 뒤 사라짐`,
      btn(`data-oa="${i}"`, '배달', ok) + btn(`data-os="${i}"`, '넘기기', orderCool <= 0));
  });
  return h;
}
/* ============================================================
   💩 사업 확장 ⑤ 하수구 소동(파리·쥐·황금 개구리) · 파이프 뚫기
   ============================================================ */
const FLY = { slot: -1, t: 0, next: 70, hits: 0, sprites: [] };
const RAT = { on: false, x: 0, z: 0, slot: -1, state: '', next: 95, stolen: 0, value: 0, e: null };
const FROG = { on: false, x: 0, z: 0, tx: 0, tz: 0, t: 0, next: 140, e: null };
const flyOn = slot => FLY.slot === slot;
function startFlies(slot) {
  if (FLY.slot >= 0 || !friendAt(slot)) return false;
  FLY.slot = slot;
  FLY.t = 60;
  FLY.hits = 3;
  for (let i = 0; i < 6; i++) {
    const s = emojiSprite('🪰', 0.6);
    scene.add(s);
    FLY.sprites.push(s);
  }
  SBX.toast('🪰 ' + (slot + 1) + '번 자리에 파리 떼! 가서 쫓아 주세요 (생산 -60%)', '#f87171');
  return true;
}
function endFlies() {
  FLY.sprites.forEach(s => freeSprite(s));
  FLY.sprites.length = 0;
  FLY.slot = -1;
  FLY.next = rnd(90, 160) * (1 + decoSum('calm'));
}
function swatFlies() {
  if (FLY.slot < 0) return false;
  FLY.hits--;
  const p = SLOT_POS[FLY.slot];
  burst(p.x, 2.2, p.z, '💨', 4);
  sfx(420, 0.07, 'square', 0.05);
  const gone = FLY.sprites.pop(), gone2 = FLY.sprites.pop();
  if (gone) freeSprite(gone);
  if (gone2) freeSprite(gone2);
  if (FLY.hits > 0) return true;
  const reward = Math.round(30 + S.earned * 0.001);
  earn(reward);
  bst('flies');
  addRep(1);
  SBX.toast('🧹 파리 소탕! +' + money(reward), '#4ade80');
  endFlies();
  checkAch();
  return true;
}
function startRat() {
  const targets = S.friends.filter(f => f.box >= 3);
  if (RAT.on || !targets.length) return false;
  const fr = pick(targets);
  Object.assign(RAT, { on: true, x: -26, z: pick([-9, 9]), slot: fr.slot, state: 'go', stolen: 0, value: 0 });
  RAT.e = emojiSprite('🐀', 1.5);
  RAT.e.position.set(RAT.x, 0.8, RAT.z);
  scene.add(RAT.e);
  SBX.toast('🐀 하수구 쥐가 나타났어요! 똥을 훔치기 전에 잡아요', '#f87171');
  sfx(1500, 0.1, 'sawtooth', 0.03);
  return true;
}
function removeRat() {
  if (RAT.e) freeSprite(RAT.e);
  RAT.e = null;
  RAT.on = false;
  RAT.next = rnd(100, 180) * (1 + decoSum('calm'));
}
function catchRat() {
  if (!RAT.on) return false;
  const fr = friendAt(RAT.slot);
  if (fr && RAT.stolen) { fr.box += RAT.stolen; fr.boxV += RAT.value; }
  const reward = Math.round(80 + S.earned * 0.002);
  earn(reward);
  bst('rats');
  addRep(2);
  burst(RAT.x, 1.4, RAT.z, '💥', 7);
  SBX.toast('🐀 잡았다! 똥을 되찾고 현상금 +' + money(reward), '#4ade80');
  removeRat();
  coinSfx();
  checkAch();
  return true;
}
function moveToward(o, tx, tz, speed, dt) {
  const dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz);
  const step = Math.min(d, speed * dt);
  if (d > 1e-3) { o.x += dx / d * step; o.z += dz / d * step; }
  return d - step;
}
function updRat(dt) {
  if (!RAT.on) return;
  const p = SLOT_POS[RAT.slot];
  if (RAT.state === 'go') {
    if (moveToward(RAT, p.x + 2.2, p.z, 4.2, dt) < 0.1) { RAT.state = 'eat'; RAT.t = 2.5; }
  } else if (RAT.state === 'eat') {
    RAT.t -= dt;
    if (RAT.t <= 0) {
      const fr = friendAt(RAT.slot);
      if (fr && fr.box > 0) {
        const n = Math.ceil(fr.box / 2), v = fr.boxV * (n / fr.box);
        fr.box -= n; fr.boxV -= v;
        RAT.stolen = n; RAT.value = v;
      }
      RAT.state = 'run';
    }
  } else if (moveToward(RAT, -26.5, p.z, 3.6, dt) < 0.1) {
    SBX.toast('🐀 쥐가 똥 ' + RAT.stolen + '개를 들고 도망쳤어요…', '#f87171');
    insRefundTheft(RAT.value);
    removeRat();
    return;
  }
  RAT.e.position.set(RAT.x, 0.8 + Math.abs(Math.sin(performance.now() / 80)) * 0.2, RAT.z);
  if (Math.hypot(P.x - RAT.x, P.z - RAT.z) < 1.2) catchRat();
}
function startFrog() {
  if (FROG.on) return false;
  Object.assign(FROG, { on: true, x: rnd(-6, 6), z: rnd(1, 9), t: 25 });
  FROG.tx = FROG.x; FROG.tz = FROG.z;
  FROG.e = emojiSprite('🐸', 1.4);
  FROG.e.material.color.setHex(0xffe066);
  scene.add(FROG.e);
  SBX.toast('🐸✨ 황금 개구리가 나타났어요! 25초 안에 잡으면 대박', '#fde047');
  return true;
}
function removeFrog() {
  if (FROG.e) freeSprite(FROG.e);
  FROG.e = null;
  FROG.on = false;
  FROG.next = rnd(180, 300);
}
function catchFrog() {
  if (!FROG.on) return false;
  const reward = Math.round(300 + S.earned * 0.01);
  earn(reward);
  bst('frogs');
  burst(FROG.x, 1.6, FROG.z, '🪙', 12);
  SBX.banner('🐸 황금 개구리 포획!<br><small style="font-size:15px">+' + money(reward) + '</small>', 2500);
  removeFrog();
  coinSfx();
  checkAch();
  return true;
}
function updFrog(dt) {
  if (!FROG.on) return;
  FROG.t -= dt;
  if (FROG.t <= 0) { SBX.toast('🐸 개구리가 폴짝 사라졌어요'); removeFrog(); return; }
  if (Math.hypot(P.x - FROG.x, P.z - FROG.z) < 4 || moveToward(FROG, FROG.tx, FROG.tz, 6.2, dt) < 0.2) {
    const away = Math.atan2(FROG.z - P.z, FROG.x - P.x) + rnd(-1.2, 1.2);
    FROG.tx = clamp(FROG.x + Math.cos(away) * 5, -7, 7);
    FROG.tz = clamp(FROG.z + Math.sin(away) * 5, -2, 11);
  }
  FROG.e.position.set(FROG.x, 0.8 + Math.abs(Math.sin(performance.now() / 150)) * 0.9, FROG.z);
  if (Math.hypot(P.x - FROG.x, P.z - FROG.z) < 1.3) catchFrog();
}
function updMischief(dt) {
  if (S.friends.length) {
    if (FLY.slot < 0) {
      FLY.next -= dt;
      if (FLY.next <= 0) { FLY.next = 20; startFlies(pick(S.friends).slot); }
    } else {
      FLY.t -= dt;
      const p = SLOT_POS[FLY.slot], now = performance.now() / 300;
      FLY.sprites.forEach((s, i) => s.position.set(p.x + Math.cos(now * (1 + i * 0.13) + i) * 1.3, 2.4 + Math.sin(now * 1.7 + i) * 0.5, p.z + Math.sin(now * (1.2 + i * 0.07) + i * 2) * 1.1));
      if (FLY.t <= 0 || !friendAt(FLY.slot)) endFlies();
    }
    if (!RAT.on) {
      RAT.next -= dt;
      if (RAT.next <= 0) { RAT.next = 15; startRat(); }
    }
  }
  if (!FROG.on && S.earned > 500) {
    FROG.next -= dt;
    if (FROG.next <= 0) startFrog();
  }
  updRat(dt);
  updFrog(dt);
}

// ---------- 파이프 뚫기: 바늘이 초록 칸에 왔을 때 누르기 ----------
const PIPE = { cool: 0, run: false, pos: 0, dir: 1, speed: 0.9, zone: 0.5, width: 0.22, hits: 0, miss: 0, perfect: 0 };
const PIPE_COOL = 150, PIPE_NEED = 5, PIPE_LIVES = 3;
function openPipe() {
  if (PIPE.cool > 0) { SBX.toast('🔧 파이프는 ' + mmss(PIPE.cool) + ' 뒤에 다시 막혀요'); return false; }
  Object.assign(PIPE, { run: true, pos: 0, dir: 1, speed: 0.75, width: 0.24, hits: 0, miss: 0, perfect: 0, zone: rnd(0.25, 0.75) });
  $('pipe').style.display = 'flex';
  drawPipe('초록 칸에서 "뚫어!"를 눌러요');
  return true;
}
function drawPipe(msg) {
  $('pipeInfo').textContent = msg + ' · 성공 ' + PIPE.hits + '/' + PIPE_NEED + ' · 실수 ' + PIPE.miss + '/' + PIPE_LIVES;
  const z = $('pipeZone');
  z.style.left = (PIPE.zone - PIPE.width / 2) * 100 + '%';
  z.style.width = PIPE.width * 100 + '%';
}
function hitPipe() {
  if (!PIPE.run) return false;
  const off = Math.abs(PIPE.pos - PIPE.zone);
  const ok = off <= PIPE.width / 2;
  if (ok) {
    PIPE.hits++;
    const great = off <= PIPE.width / 8;
    if (great) { PIPE.perfect++; bst('perfect'); }
    sfx(great ? 1200 : 760, 0.1);
    PIPE.speed += 0.18;
    PIPE.width = Math.max(0.1, PIPE.width - 0.025);
    PIPE.zone = rnd(0.2, 0.8);
    drawPipe(great ? '🌟 완벽!' : '👍 좋아요!');
  } else {
    PIPE.miss++;
    errSfx();
    drawPipe('💦 빗나갔어요!');
  }
  if (PIPE.hits >= PIPE_NEED) endPipe(true);
  else if (PIPE.miss >= PIPE_LIVES) endPipe(false);
  return ok;
}
function endPipe(win) {
  PIPE.run = false;
  PIPE.cool = win ? PIPE_COOL : PIPE_COOL / 3;
  $('pipe').style.display = 'none';
  if (!win) { SBX.toast('💦 다음에 다시 뚫어 봐요', '#f87171'); return; }
  const score = PIPE.hits * 10 + PIPE.perfect * 15 - PIPE.miss * 5;
  const reward = Math.round((100 + S.earned * 0.004) * (1 + score / 100));
  earn(reward);
  bst('pipes');
  if (score > B().st.bestPipe) B().st.bestPipe = score;
  addRep(3 + PIPE.perfect);
  S.friends.forEach(fr => { if (fr.faint) fr.faint = 0; });
  SBX.banner('🚰 뻥! 파이프가 뚫렸어요<br><small style="font-size:15px">' + score + '점 · +' + money(reward) + ' · 쓰러진 친구도 벌떡!</small>', 3000);
  burst(PIPE_AT.x, 2.5, PIPE_AT.z, '💦', 14);
  coinSfx();
  checkAch(); persist();
}
function updPipe(dt) {
  if (PIPE.cool > 0) PIPE.cool -= dt;
  if (!PIPE.run) return;
  PIPE.pos += PIPE.dir * PIPE.speed * dt;
  if (PIPE.pos >= 1) { PIPE.pos = 1; PIPE.dir = -1; }
  if (PIPE.pos <= 0) { PIPE.pos = 0; PIPE.dir = 1; }
  $('pipeNeedle').style.left = PIPE.pos * 100 + '%';
}
/* ============================================================
   💩 사업 확장 ⑥ 3D 장소 · 장식 가게
   ============================================================ */
const FACTORY = { x: 18, z: -13.5 };
const PIPE_AT = { x: -17, z: -9.2 };
const factoryView = (function () {
  const g = new T.Group();
  g.position.set(FACTORY.x, 0, FACTORY.z);
  scene.add(g);
  mk(BOX, 0x9ca3af, 6, 2.6, 3.4, 0, 1.3, 0, g);
  mk(BOX, 0x475569, 6.4, 0.3, 3.8, 0, 2.75, 0, g);
  mk(CYL, 0xb91c1c, 0.4, 2.4, 0.4, -2, 3.8, -0.6, g);
  mk(CYL, 0xb91c1c, 0.3, 1.6, 0.3, -0.9, 3.4, -0.6, g);
  mk(BOX, 0x1e293b, 1.4, 1.7, 0.1, 1.4, 0.85, 1.72, g);
  [-1.9, -0.6].forEach(x => mk(BOX, 0xfde68a, 0.9, 0.7, 0.1, x, 1.6, 1.72, g));
  const sign = textSprite('🏭 가공 공장', '#7dd3fc', 3);
  sign.position.set(0.8, 4.2, 0);
  g.add(sign);
  return { g };
})();
const smokes = [];
function puffSmoke() {
  if (smokes.length > 8) return;
  const s = emojiSprite('☁️', 1.1);
  s.position.set(FACTORY.x - 2, 5.1, FACTORY.z - 0.6);
  scene.add(s);
  smokes.push({ s, l: 2.4 });
}
function updSmoke(dt) {
  for (let i = smokes.length - 1; i >= 0; i--) {
    const p = smokes[i];
    p.l -= dt;
    p.s.position.y += dt * 1.1;
    p.s.position.x += dt * 0.35;
    p.s.material.opacity = clamp(p.l / 2.4, 0, 1);
    if (p.l <= 0) { freeSprite(p.s); smokes.splice(i, 1); }
  }
}
const houseViews = HOUSES.map(h => {
  const g = new T.Group();
  g.position.set(h.x, 0, h.z);
  scene.add(g);
  mk(BOX, 0xfef3c7, 2.4, 1.7, 1.6, 0, 0.85, 0, g);
  mk(BOX, h.roof, 2.8, 0.45, 2, 0, 1.9, 0, g);
  mk(BOX, h.roof, 1.8, 0.4, 1.4, 0, 2.3, 0, g);
  mk(BOX, 0x7c4a21, 0.6, 1.0, 0.1, 0, 0.5, h.z > 0 ? -0.82 : 0.82, g);
  const face = emojiSprite(h.e, 1.2);
  face.position.set(0, 3.2, 0);
  g.add(face);
  const mark = emojiSprite('❗', 1.3);
  mark.position.set(0, 4.5, 0);
  mark.visible = false;
  g.add(mark);
  return { g, mark };
});
const pipeView = (function () {
  const g = new T.Group();
  g.position.set(PIPE_AT.x, 0, PIPE_AT.z);
  scene.add(g);
  const tube = mk(CYL, 0x3f6212, 0.7, 2.2, 0.7, 0, 0.9, -0.7, g);
  tube.rotation.x = Math.PI / 3;
  mk(CYL, 0x1c1917, 0.9, 0.06, 0.9, 0, 0.06, 0.3, g);
  const mark = emojiSprite('🔧', 1.1);
  mark.position.set(0, 2.6, 0);
  g.add(mark);
  return { g, mark };
})();
const arrow = emojiSprite('🔻', 1.2);
arrow.visible = false;
scene.add(arrow);
function updArrow() {
  const c = B().carryOrder;
  arrow.visible = !!c;
  if (!c) return;
  const h = HOUSES[c.house];
  const dx = h.x - P.x, dz = h.z - P.z, d = Math.hypot(dx, dz);
  const bounce = Math.sin(performance.now() / 160) * 0.25;
  if (d < 6) arrow.position.set(h.x, 5.4 + bounce, h.z);
  else arrow.position.set(P.x + dx / d * 3.2, 1.6 + bounce, P.z + dz / d * 3.2);
}

// ---------- 장식: 한 번 사면 계속 남고 효과가 있어요 ----------
const DECOS = [
  { id: 'flower', n: '향기 꽃밭', e: '🌷', price: 600, k: 'sell', v: 0.03, x: -4, z: 2, s: 1.4, d: '판매 값 +3%' },
  { id: 'fan', n: '대형 환풍기', e: '🌀', price: 2500, k: 'stay', v: 0.4, x: -25, z: 0.5, s: 2.0, d: '친구가 40% 덜 쓰러져요' },
  { id: 'trap', n: '쥐덫과 끈끈이', e: '🪤', price: 4000, k: 'calm', v: 0.6, x: -25, z: 7, s: 1.2, d: '파리·쥐가 훨씬 덜 와요' },
  { id: 'radio', n: '하수구 라디오', e: '📻', price: 9000, k: 'rate', v: 0.1, x: -15.5, z: 8.8, s: 1.4, d: '모든 친구 생산 +10%' },
  { id: 'cat', n: '행운의 고양이', e: '🐱', price: 20000, k: 'luck', v: 0.35, x: 4, z: 2, s: 1.5, d: '희귀 똥 확률 +35%' },
  { id: 'cart', n: '배달 손수레', e: '🛒', price: 35000, k: 'speed', v: 0.1, x: 7, z: 7.5, s: 1.6, d: '이동 속도 +10%' },
  { id: 'gear', n: '황금 톱니', e: '⚙️', price: 60000, k: 'factory', v: 0.25, x: 22, z: -15, s: 1.8, d: '공장 속도 +25%' },
  { id: 'fountain', n: '분수대', e: '⛲', price: 90000, k: 'sell', v: 0.08, x: 0, z: 2.5, s: 2.6, d: '판매 값 +8%' },
  { id: 'statue', n: '황금 똥 동상', e: '🏆', price: 250000, k: 'sell', v: 0.15, x: -5.5, z: -8, s: 2.6, d: '판매 값 +15%' }
];
const decoSum = k => DECOS.reduce((s, d) => s + (d.k === k && S.biz.deco[d.id] ? d.v : 0), 0);
const decoViews = {};
function showDecos() {
  DECOS.forEach(d => {
    const own = !!B().deco[d.id];
    if (own && !decoViews[d.id]) {
      const g = new T.Group();
      g.position.set(d.x, 0, d.z);
      mk(CYL, 0xd6d3d1, d.s * 0.45, 0.2, d.s * 0.45, 0, 0.1, 0, g);
      const sp = emojiSprite(d.e, d.s);
      sp.position.set(0, 0.2 + d.s / 2, 0);
      g.add(sp);
      scene.add(g);
      decoViews[d.id] = g;
    }
    if (decoViews[d.id]) decoViews[d.id].visible = own;
  });
}
function buyDeco(id) {
  const d = DECOS.find(x => x.id === id);
  if (!d || B().deco[id] || !pay(d.price)) return false;
  B().deco[id] = 1;
  showDecos();
  burst(d.x, 1.8, d.z, '🎉', 8);
  coinSfx();
  SBX.toast(d.e + ' ' + d.n + ' 설치! ' + d.d, '#f9a8d4');
  addRep(4);
  checkAch(); persist();
  return true;
}
function panelDeco() {
  const n = DECOS.filter(d => B().deco[d.id]).length;
  return note(`장식은 환생해도 그대로 남아요. 설치 ${n}/${DECOS.length}`) + DECOS.map(d => row(d.e, d.n, d.d,
    B().deco[d.id] ? '<button class="dis">설치됨</button>' : btn(`data-deco="${d.id}"`, money(d.price), S.money >= d.price))).join('');
}
/* ============================================================
   💩 사업 확장 ⑦ 새 업적 · 안내 · 연결(패널/상호작용/루프)
   ============================================================ */
const BIZ_ACHS = [
  { id: 'fed1', e: '🍌', n: '첫 간식', d: '간식 1번 주기', get: () => B().st.fed, v: 1, r: 80 },
  { id: 'fed50', e: '🍱', n: '하수구 영양사', d: '간식 50번 주기', get: () => B().st.fed, v: 50, r: 6000 },
  { id: 'love', e: '💞', n: '영원한 동료', d: '친밀도 최고 단계 친구 만들기', get: () => S.friends.reduce((m, f) => Math.max(m, loveLv(f.slot)), 0), v: LOVE_STEPS.length - 1, r: 20000 },
  { id: 'dex5', e: '📖', n: '관찰 일기', d: '희귀 똥 5종 발견', get: () => dexCount(), v: 5, r: 1500 },
  { id: 'dexall', e: '📚', n: '똥 대백과', d: '희귀 똥 전부 발견', get: () => dexCount(), v: DEX.length, r: 300000 },
  { id: 'made10', e: '🏭', n: '사장님의 공장', d: '상품 10개 생산', get: () => B().st.made, v: 10, r: 1200 },
  { id: 'made200', e: '🏗️', n: '산업 혁명', d: '상품 200개 생산', get: () => B().st.made, v: 200, r: 40000 },
  { id: 'trader', e: '📈', n: '시세 읽기', d: '상품 50개 직접 팔기', get: () => B().st.goodsSold, v: 50, r: 7000 },
  { id: 'del1', e: '🚚', n: '첫 배달', d: '배달 1번 성공', get: () => B().st.delivered, v: 1, r: 500 },
  { id: 'del30', e: '🛵', n: '배달의 달인', d: '배달 30번 성공', get: () => B().st.delivered, v: 30, r: 25000 },
  { id: 'fly10', e: '🧹', n: '파리 사냥꾼', d: '파리 떼 10번 소탕', get: () => B().st.flies, v: 10, r: 3000 },
  { id: 'rat10', e: '🐀', n: '하수구 보안관', d: '쥐 10마리 잡기', get: () => B().st.rats, v: 10, r: 5000 },
  { id: 'frog3', e: '🐸', n: '개구리 왕자', d: '황금 개구리 3마리 잡기', get: () => B().st.frogs, v: 3, r: 8000 },
  { id: 'pipe10', e: '🚰', n: '배관공', d: '파이프 10번 뚫기', get: () => B().st.pipes, v: 10, r: 6000 },
  { id: 'perfect', e: '🎯', n: '명중', d: '완벽한 타이밍 25번', get: () => B().st.perfect, v: 25, r: 9000 },
  { id: 'deco', e: '🎀', n: '꾸미기 왕', d: '장식 전부 설치', get: () => DECOS.filter(d => B().deco[d.id]).length, v: DECOS.length, r: 100000 },
  { id: 'rep', e: '🎖️', n: '세계적인 브랜드', d: '평판 최고 등급', get: () => repLv(), v: REP_LEVELS.length - 1, r: 200000 }
];
function checkBizAch() {
  BIZ_ACHS.forEach(a => {
    if (B().ach[a.id] || a.get() < a.v) return;
    B().ach[a.id] = 1;
    S.money += a.r;
    SBX.toast('🏅 업적: ' + a.n + ' (+' + money(a.r) + ')', '#a78bfa');
    sfx(1050, 0.2);
  });
}
function panelRecord() {
  const st = B().st;
  const done = BIZ_ACHS.filter(a => B().ach[a.id]).length;
  let h = row('📊', '사업 기록', `간식 ${st.fed} · 쓰다듬기 ${st.pet} · 생산 ${st.made} · 상품 판매 ${st.goodsSold}<br>배달 ${st.delivered} (지각 ${st.late}) · 파리 ${st.flies} · 쥐 ${st.rats} · 개구리 ${st.frogs}<br>파이프 ${st.pipes} (최고 ${st.bestPipe}점)`);
  h += row('💹', '지금 판매 보너스', `흥정·환생 포함 ×${haggleMul().toFixed(2)} (도감 +${Math.round(dexMul() * 100)}% · 평판 +${Math.round(repMul() * 100)}% · 장식 +${Math.round(decoSum('sell') * 100)}%)`);
  h += note(`사업 업적 ${done}/${BIZ_ACHS.length}`);
  h += BIZ_ACHS.map(a => {
    const v = Math.min(a.get(), a.v), got = B().ach[a.id];
    return row(got ? '🏅' : a.e, a.n, `${a.d} · ${v}/${a.v} · +${money(a.r)}${got ? '' : bar(v, a.v)}`);
  }).join('');
  return h;
}
const GUIDE = [
  ['🍌', '친구 돌보기', '📋 메뉴 → 돌보기에서 간식을 사서 주세요. 친구 앞에서 "쓰담"을 해도 친해져요.'],
  ['📖', '희귀 똥', '똥을 모았다가 한 번에 주우면 희귀 똥이 더 잘 나와요. 친구마다 나오는 종류가 달라요.'],
  ['🏭', '가공 공장', '시장 뒤 공장에서 창고의 똥을 상품으로 만들어요. 🔁 반복을 켜면 계속 만들어요.'],
  ['📈', '시세', '상품 값은 45초마다 변해요. 한꺼번에 많이 팔면 값이 조금 내려가요.'],
  ['🚚', '배달', '주문을 받으면 화살표를 따라 집으로 가서 E를 눌러요.'],
  ['🪰', '소동', '파리는 E로 3번 쫓고, 쥐와 황금 개구리는 몸으로 부딪혀 잡아요.'],
  ['🔧', '파이프', '하수구 안쪽 파이프가 막히면 뚫어서 보너스를 받아요.']
];
const panelGuide = () => note('새로 생긴 즐길 거리 안내예요.') + GUIDE.map(g => row(g[0], g[1], g[2])).join('');

TABS.splice(4, 0, ['care', '🍌 돌보기'], ['factory', '🏭 공장'], ['orders', '🚚 배달'], ['dex', '📖 도감'], ['deco', '🎀 장식']);
TABS.splice(TABS.length - 1, 0, ['record', '📊 기록'], ['guide', '❓ 안내']);
const BIZ_PANELS = { care: panelCare, factory: panelFactory, orders: panelOrders, dex: panelDex, deco: panelDeco, record: panelRecord, guide: panelGuide };
function bindBiz(q) {
  const redo = () => renderPanel();
  const on = (attr, fn) => q('[data-' + attr + ']', b => { b.onclick = () => { fn(b.getAttribute('data-' + attr)); redo(); }; });
  const pair = v => v.split(':');
  on('sb', v => buySnack(pair(v)[0], +pair(v)[1]));
  on('feed', v => feedFriend(+pair(v)[0], pair(v)[1]));
  on('pet', v => petFriend(+v));
  on('mb', () => buyMachine());
  on('mu', v => upMachine(+v));
  on('auto', v => toggleAuto(+v));
  on('mk', v => startMake(+pair(v)[0], pair(v)[1]));
  on('gs', v => sellGoods(pair(v)[0], +pair(v)[1]));
  on('oa', v => acceptOrder(+v));
  on('os', v => skipOrder(+v));
  on('dex', v => dexInfo(v));
  on('deco', v => buyDeco(v));
}

// ---------- 월드 상호작용 ----------
function bizActions(test) {
  const c = B().carryOrder;
  if (c) test(HOUSES[c.house].x, HOUSES[c.house].z, 3.2, { t: 'deliver', label: '📦 배달하기(E)' });
  if (FLY.slot >= 0) {
    const p = SLOT_POS[FLY.slot];
    test(p.x + 0.01, p.z, 3.4, { t: 'swat', label: '🪰 파리 쫓기(E) ' + FLY.hits });
  }
  test(FACTORY.x, FACTORY.z + 2.4, 3.2, { t: 'factory', label: '🏭 공장(E)' });
  if (PIPE.cool <= 0) test(PIPE_AT.x, PIPE_AT.z, 2.4, { t: 'pipe', label: '🔧 파이프 뚫기(E)' });
  S.friends.forEach(fr => {
    const p = SLOT_POS[fr.slot];
    if (!fr.faint && !(petCool[fr.slot] > 0)) test(p.x - 1.8, p.z, 1.5, { t: 'pet', slot: fr.slot, label: '🤚 쓰다듬기(E)' });
  });
}
function bizInteract(a) {
  if (a.t === 'deliver') deliver();
  else if (a.t === 'swat') swatFlies();
  else if (a.t === 'factory') openPanel('factory');
  else if (a.t === 'pipe') openPipe();
  else if (a.t === 'pet') petFriend(a.slot);
}
let bizAchT = 0;
function bizStep(dt) {
  updCare(dt);
  updFactory(dt);
  updPrices(dt);
  updOrders(dt);
  updMischief(dt);
  updPipe(dt);
  updSmoke(dt);
  updOps(dt);
  updArrow();
  pipeView.mark.visible = PIPE.cool <= 0;
  pipeView.mark.position.y = 2.6 + Math.sin(performance.now() / 250) * 0.2;
  bizAchT -= dt;
  if (bizAchT <= 0) { bizAchT = 2; checkBizAch(); }
}
function bizViews() {
  const c = B().carryOrder;
  houseViews.forEach((v, i) => { v.mark.visible = !!c && c.house === i; });
  const chip = $('hBiz');
  const parts2 = [];
  if (c) parts2.push('🚚 ' + HOUSES[c.house].n + ' ' + (c.left > 0 ? Math.ceil(c.left) + '초' : '지각!'));
  const busy = B().mach.filter(m => m.good).length;
  if (B().mach.length) parts2.push('🏭 ' + busy + '/' + B().mach.length);
  if (goodsTotal()) parts2.push('📦 ' + goodsTotal());
  const cj = craftStatus();
  if (cj) parts2.push(cj);
  chip.style.display = parts2.length ? 'block' : 'none';
  chip.textContent = parts2.join(' · ');
}
// 자리를 비운 동안에도 공장은 돌아가요 (최대 8시간)
function bizOffline(sec) {
  let made = 0;
  B().mach.forEach(m => {
    if (!m.good) return;
    m.left = Math.max(0, m.left - sec * machSpeed(m));
    if (m.left <= 0 && finishMake(m)) made++;
  });
  B().full = {};
  made += craftOffline(sec);
  return made;
}
function bizReset() {
  endFlies();
  removeRat();
  removeFrog();
  PIPE.run = false;
  PIPE.cool = 0;
  $('pipe').style.display = 'none';
}
// 환생: 도감·장식·평판·업적·기록은 남고 공장·간식·친밀도·상품은 처음부터
function bizRebirthKeep(old) {
  const fresh = defBiz();
  ['dex', 'dexGot', 'deco', 'ach', 'st', 'rep'].forEach(k => { fresh[k] = old[k]; });
  fresh.mkt.policy = old.mkt.policy;
  fresh.mkt.camps = old.mkt.camps;
  fresh.mkt.won = old.mkt.won;
  fresh.cr.built = old.cr.built;
  fresh.cr.lv = old.cr.lv;
  fresh.cr.mast = old.cr.mast;
  fresh.cr.made = old.cr.made;
  fresh.cr.ordersDone = old.cr.ordersDone;
  fresh.ops.fan = old.ops.fan;
  fresh.ops.books = old.ops.books;
  fresh.fin = finRebirthKeep(old.fin);
  return fresh;
}
function buildBizHud() {
  const d = document.createElement('div');
  d.innerHTML = `<div class="chip" id="hBiz" style="left:10px;top:120px;display:none"></div>
  <div class="panel" id="pipe" style="z-index:38"><div style="text-align:center">
    <h3 style="margin:0 0 8px">🔧 막힌 파이프 뚫기</h3>
    <p id="pipeInfo" style="font-size:13px;margin:0 0 10px"></p>
    <div style="position:relative;height:34px;background:#334155;border-radius:10px;overflow:hidden">
      <div id="pipeZone" style="position:absolute;top:0;bottom:0;background:#22c55e"></div>
      <div id="pipeNeedle" style="position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;background:#fff"></div>
    </div>
    <button class="btn o" id="pipeHit" style="width:100%;margin-top:12px;font-size:20px;padding:16px">뚫어!</button>
    <button class="btn" id="pipeQuit" style="margin-top:8px">그만두기</button>
  </div></div>`;
  document.body.appendChild(d);
  $('pipeHit').addEventListener('pointerdown', e => { e.preventDefault(); hitPipe(); });
  $('pipeQuit').onclick = () => endPipe(false);
  addEventListener('keydown', e => {
    if (!PIPE.run || (e.code !== 'KeyE' && e.code !== 'Space')) return;
    e.preventDefault();
    SBX.in.a1 = false;
    if (!e.repeat) hitPipe();
  });
}
buildBizHud();

/* ============================================================
   💩 뒷마당 ① 저장 · 공용 효과 · 기록
   ============================================================ */
function defLifeStats() {
  return { harvest: 0, perfectCrop: 0, weeds: 0, cooked: 0, served: 0, missed: 0, eaten: 0, digs: 0, bestFloor: 0, digEarned: 0 };
}
function defLife() {
  return {
    plots: PLOT_FREE, field: [], basket: {}, stoves: 1, cooking: [], dishes: {}, mastery: {}, buffs: [], diner: null, dinerT: 25,
    dig: null, digCool: 0, tools: {}, relics: {}, setGot: {}, rp: 0, res: {}, ach: {}, st: defLifeStats()
  };
}
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const numOr = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
const countOf = v => Math.max(0, Math.floor(numOr(v, 0)));
// 이름표가 맞는 개수만 골라 담아요 (손상된 저장 방어)
function cleanCounts(src, table) {
  const out = {};
  if (!isObj(src)) return out;
  Object.keys(table).forEach(k => { const n = countOf(src[k]); if (n > 0) out[k] = n; });
  return out;
}
function cleanPlot(p) {
  if (!isObj(p) || !CROPMAP[p.crop]) return null;
  const c = CROPMAP[p.crop];
  return { crop: p.crop, grown: clamp(numOr(p.grown, 0), 0, c.time), wet: Math.max(0, numOr(p.wet, 0)), care: Math.max(0, numOr(p.care, 0)), pest: p.pest === 'bug' || p.pest === 'weed' ? p.pest : '' };
}
function cleanDig(d) {
  if (!isObj(d) || !Array.isArray(d.tiles) || d.tiles.length !== DIG_SIZE * DIG_SIZE) return null;
  if (!d.tiles.every(t => isObj(t) && typeof t.k === 'string')) return null;
  return {
    floor: Math.max(1, countOf(d.floor)), energy: countOf(d.energy), loot: countOf(d.loot), tool: '',
    log: typeof d.log === 'string' ? d.log : '', tiles: d.tiles.map(t => ({ k: t.k, open: t.open ? 1 : 0, mark: t.mark ? 1 : 0 }))
  };
}
function mergeLife(d) {
  const l = defLife();
  if (!isObj(d)) return l;
  l.plots = clamp(countOf(d.plots) || PLOT_FREE, PLOT_FREE, PLOT_COST.length);
  l.field = PLOT_COST.map((c, i) => (Array.isArray(d.field) ? cleanPlot(d.field[i]) : null));
  l.basket = cleanCounts(d.basket, CROPMAP);
  l.dishes = cleanCounts(d.dishes, RMAP);
  l.mastery = cleanCounts(d.mastery, RMAP);
  l.relics = cleanCounts(d.relics, RELMAP);
  l.stoves = clamp(countOf(d.stoves) || 1, 1, STOVE_COST.length);
  l.cooking = (Array.isArray(d.cooking) ? d.cooking : []).filter(c => isObj(c) && RMAP[c.id]).slice(0, l.stoves).map(c => ({ id: c.id, left: Math.max(0, numOr(c.left, 0)) }));
  l.buffs = (Array.isArray(d.buffs) ? d.buffs : []).filter(b => isObj(b) && RMAP[b.id] && numOr(b.t, 0) > 0).map(b => ({ id: b.id, t: b.t }));
  if (isObj(d.diner) && DINERS[d.diner.who] && RMAP[d.diner.want]) l.diner = { who: d.diner.who, want: d.diner.want, t: Math.max(1, numOr(d.diner.t, 30)), max: Math.max(1, numOr(d.diner.max, 100)) };
  l.dinerT = clamp(numOr(d.dinerT, 25), 0, 120);
  l.dig = cleanDig(d.dig);
  l.digCool = clamp(numOr(d.digCool, 0), 0, 600);
  DIG_TOOLS.forEach(t => { if (isObj(d.tools)) l.tools[t.id] = Math.min(9, countOf(d.tools[t.id])); });
  RESEARCH.forEach(r => { const lv = isObj(d.res) ? Math.min(r.max, countOf(d.res[r.id])) : 0; if (lv) l.res[r.id] = lv; });
  if (isObj(d.setGot)) RELIC_SETS.forEach(s => { if (d.setGot[s.id]) l.setGot[s.id] = 1; });
  if (isObj(d.ach)) LIFE_ACHS.forEach(a => { if (d.ach[a.id]) l.ach[a.id] = 1; });
  if (isObj(d.st)) Object.keys(l.st).forEach(k => { l.st[k] = countOf(d.st[k]); });
  l.rp = countOf(d.rp);
  return l;
}
// 환생: 유물·연구·숙련·업적·기록·탐험 대기시간은 남고, 밭·재고·도구는 처음부터
function lifeRebirthKeep(old) {
  const fresh = defLife();
  ['mastery', 'relics', 'setGot', 'rp', 'res', 'ach', 'st', 'digCool'].forEach(k => { fresh[k] = old[k]; });
  return fresh;
}
const L = () => S.life;
const lst = (k, n) => { L().st[k] += n === undefined ? 1 : n; };

// ---------- 효과 합산: 연구 + 유물 묶음 + 먹은 요리 ----------
const resLvOf = id => L().res[id] | 0;
const setDone = id => RELICS.filter(r => r.set === id).every(r => L().relics[r.id] > 0);
function perk(k) {
  let sum = 0;
  RESEARCH.forEach(r => { if (r.k === k) sum += r.v * resLvOf(r.id); });
  RELIC_SETS.forEach(s => { if (s.k === k && setDone(s.id)) sum += s.v; });
  // 같은 종류의 요리 효과는 가장 센 것 하나만 적용해요
  let food = 0;
  L().buffs.forEach(b => { const r = RMAP[b.id]; if (r.buff.k === k) food = Math.max(food, r.buff.v); });
  return sum + food;
}
function addRp(n) {
  const got = Math.max(0, Math.round(n * (1 + perk('rp'))));
  L().rp += got;
  return got;
}
function lifeStat(k) {
  if (k === 'relicKinds') return RELICS.filter(r => L().relics[r.id] > 0).length;
  if (k === 'resLv') return RESEARCH.reduce((s, r) => s + resLvOf(r.id), 0);
  return L().st[k] || 0;
}
function checkLifeAch() {
  LIFE_ACHS.forEach(a => {
    if (L().ach[a.id] || lifeStat(a.k) < a.v) return;
    L().ach[a.id] = 1;
    S.money += a.r;
    L().rp += a.p;
    SBX.toast('🏅 업적: ' + a.n + ' (+' + money(a.r) + (a.p ? ' · 연구 ' + a.p : '') + ')', '#a78bfa');
    sfx(1050, 0.2);
  });
}
// 지워지는 스프라이트의 GPU 자원을 풀어 줘요 (이모지 그림은 캐시라서 남기고, 글자 그림은 버려요)
function freeSprite(s, ownMap) {
  scene.remove(s);
  if (ownMap && s.material.map) s.material.map.dispose();
  s.material.dispose();
  s.children.slice().forEach(c => { if (c.isSprite) c.material.dispose(); });
}
/* ============================================================
   💩 뒷마당 ② 텃밭 · 날씨
   ============================================================ */
const WATER_SEC = 50;
const waterSec = () => WATER_SEC * (1 + perk('water'));
const cropUnlocked = c => L().st.harvest >= c.unlock;
const plotAt = i => L().field[i] || null;
const isRipe = p => !!p && p.grown >= CROPMAP[p.crop].time;
const FARM_UI = { sel: 0 };

// ---------- 날씨 ----------
const SKY = { id: 'sun', t: 90, next: 'cloud' };
function rollWeather() {
  const total = WEATHERS.reduce((s, w) => s + w.w, 0);
  let r = Math.random() * total;
  for (const w of WEATHERS) { r -= w.w; if (r <= 0) return w.id; }
  return 'sun';
}
function setWeather(id) {
  const w = WMAP[id];
  if (!w) return false;
  SKY.id = id;
  SKY.t = id === 'bow' ? 45 : rnd(70, 120);
  scene.background.setHex(w.sky);
  scene.fog.color.setHex(w.sky);
  rainView.visible = id === 'rain';
  return true;
}
function updWeather(dt) {
  SKY.t -= dt;
  if (SKY.t <= 0) {
    setWeather(SKY.next);
    SKY.next = rollWeather();
    SBX.toast(WMAP[SKY.id].e + ' 날씨: ' + WMAP[SKY.id].n + ' — ' + WMAP[SKY.id].d, '#bae6fd');
  }
  if (!rainView.visible) return;
  const pos = rainView.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let y = pos.getY(i) - dt * 14;
    if (y < 0) y += 11;
    pos.setY(i, y);
  }
  pos.needsUpdate = true;
  rainView.position.set(P.x, 0, P.z);
}

// ---------- 거름: 가방의 똥부터 쓰고 모자라면 창고에서 ----------
const manureHave = () => Math.floor(S.carry) + Math.floor(S.wh);
function useManure(n) {
  if (manureHave() < n) return false;
  const fromBag = Math.min(n, Math.floor(S.carry));
  if (fromBag > 0) {
    S.carryV -= S.carryV * (fromBag / S.carry);
    S.carry -= fromBag;
    if (S.carry <= 0) { S.carry = 0; S.carryV = 0; }
  }
  const rest = n - fromBag;
  if (rest > 0) {
    S.whV -= S.whV * (rest / S.wh);
    S.wh -= rest;
    if (S.wh <= 0) { S.wh = 0; S.whV = 0; }
  }
  return true;
}

// ---------- 심기 · 돌보기 · 수확 ----------
function buyPlot() {
  const n = L().plots;
  if (n >= PLOT_COST.length || !pay(PLOT_COST[n])) return false;
  L().plots++;
  coinSfx();
  SBX.toast('🟫 새 밭 ' + (n + 1) + '번이 생겼어요!', '#a3e635');
  burst(PLOT_POS[n].x, 1.2, PLOT_POS[n].z, '🌱', 7);
  persist();
  return true;
}
function plantCrop(i, id) {
  const c = CROPMAP[id];
  if (!c || i < 0 || i >= L().plots || plotAt(i)) return false;
  if (!cropUnlocked(c)) { errSfx(); SBX.toast('수확을 ' + c.unlock + '번 하면 심을 수 있어요'); return false; }
  if (manureHave() < c.poop) { errSfx(); SBX.toast('거름으로 쓸 똥이 ' + c.poop + '개 필요해요 (가방+창고)'); return false; }
  if (!pay(c.seed)) return false;
  useManure(c.poop);
  L().field[i] = { crop: id, grown: 0, wet: WMAP[SKY.id].wet ? waterSec() : 0, care: 0, pest: '' };
  popSfx();
  burst(PLOT_POS[i].x, 0.8, PLOT_POS[i].z, '🟤', 4);
  persist();
  return true;
}
function waterPlot(i) {
  const p = plotAt(i);
  if (!p || isRipe(p) || p.wet > waterSec() * 0.5) return false;
  p.wet = waterSec();
  sfx(520, 0.12, 'sine', 0.06);
  burst(PLOT_POS[i].x, 1.6, PLOT_POS[i].z, '💧', 5);
  return true;
}
function cleanPest(i) {
  const p = plotAt(i);
  if (!p || !p.pest) return false;
  burst(PLOT_POS[i].x, 1.2, PLOT_POS[i].z, p.pest === 'bug' ? '🐛' : '🌾', 5);
  p.pest = '';
  lst('weeds');
  popSfx();
  checkLifeAch();
  return true;
}
// 자라는 동안 젖어 있던 비율이 높을수록 별이 늘어요
function cropStars(p) {
  const ratio = p.care / CROPMAP[p.crop].time;
  return ratio >= 0.6 ? 3 : ratio >= 0.25 ? 2 : 1;
}
function harvestPlot(i) {
  const p = plotAt(i);
  if (!isRipe(p)) return false;
  const c = CROPMAP[p.crop], stars = cropStars(p);
  const n = stars === 3 && Math.random() < 0.5 ? 2 : 1;   // 별 3개면 절반 확률로 2개
  L().basket[c.id] = (L().basket[c.id] || 0) + n;
  L().field[i] = null;
  const before = CROPS.filter(cropUnlocked).length;
  lst('harvest');
  if (stars === 3) lst('perfectCrop');
  const rp = addRp(stars === 3 ? 2 : 1);
  if (stars === 2) earn(Math.round(c.sell * 0.15));
  floatText(c.e + ' ×' + n + ' ' + '★'.repeat(stars), '#fde047', PLOT_POS[i].x, 2.6, PLOT_POS[i].z);
  burst(PLOT_POS[i].x, 1.4, PLOT_POS[i].z, c.e, 4 + stars * 2);
  coinSfx();
  const open = CROPS.filter(cropUnlocked);
  if (open.length > before) SBX.banner('🌱 새 씨앗!<br><small style="font-size:15px">' + open[open.length - 1].e + ' ' + open[open.length - 1].n + '을 심을 수 있어요</small>', 2600);
  else SBX.toast(c.e + ' ' + c.n + ' ' + n + '개 수확 · 연구 +' + rp, '#a3e635');
  checkLifeAch();
  persist();
  return true;
}
function tendAll(kind) {
  if (!perk('all')) return 0;
  let n = 0;
  for (let i = 0; i < L().plots; i++) {
    if (kind === 'water') { if (waterPlot(i)) n++; continue; }
    cleanPest(i);
    if (harvestPlot(i)) n++;
  }
  if (!n) SBX.toast(kind === 'water' ? '물 줄 밭이 없어요' : '아직 다 익은 작물이 없어요');
  return n;
}
const cropPrice = id => Math.round(CROPMAP[id].sell * (1 + S.prestige * 0.1));
function sellCrop(id, n) {
  const have = L().basket[id] || 0;
  const k = Math.min(have, Math.floor(n));
  if (!(k > 0)) return 0;
  const got = cropPrice(id) * k;
  L().basket[id] = have - k;
  earn(got);
  coinSfx();
  SBX.toast(CROPMAP[id].e + ' ' + k + '개 판매 · +' + money(got), '#fde047');
  persist();
  return got;
}
function growField(dt) {
  const w = WMAP[SKY.id];
  const speed = w.grow * (1 + perk('grow'));
  for (let i = 0; i < L().plots; i++) {
    const p = plotAt(i);
    if (!p || isRipe(p)) continue;
    if (w.wet) p.wet = waterSec();
    const wet = p.wet > 0;
    // 마른 밭은 절반 속도, 벌레·잡초가 있으면 다시 절반
    const step = dt * speed * (wet ? 1 : 0.5) * (p.pest ? 0.4 : 1);
    p.grown = Math.min(CROPMAP[p.crop].time, p.grown + step);
    if (wet && !p.pest) p.care += step;
    p.wet = Math.max(0, p.wet - dt * (SKY.id === 'hot' ? 1.8 : 1));
    if (!p.pest && Math.random() < dt / 160 * w.pest * Math.max(0.1, 1 - perk('calm'))) p.pest = Math.random() < 0.5 ? 'bug' : 'weed';
    if (isRipe(p)) { sfx(840, 0.15); SBX.toast(CROPMAP[p.crop].e + ' ' + (i + 1) + '번 밭이 다 익었어요!', '#a3e635'); }
  }
}
function plotState(p) {
  if (!p) return '빈 밭';
  const c = CROPMAP[p.crop];
  if (isRipe(p)) return '다 익었어요! ' + '★'.repeat(cropStars(p));
  const left = (c.time - p.grown) / Math.max(0.05, WMAP[SKY.id].grow * (1 + perk('grow')) * (p.wet > 0 ? 1 : 0.5) * (p.pest ? 0.4 : 1));
  return mmss(left) + ' 남음 · ' + (p.wet > 0 ? '💧 촉촉' : '🏜️ 마름') + (p.pest ? (p.pest === 'bug' ? ' · 🐛 벌레' : ' · 🌾 잡초') : '');
}
function panelFarm() {
  const w = WMAP[SKY.id];
  let h = row(w.e, '지금 ' + w.n, `${w.d}<br>${Math.max(0, Math.ceil(SKY.t))}초 뒤 ${WMAP[SKY.next].e} ${WMAP[SKY.next].n} 예보`);
  h += note(`거름으로 쓸 똥 ${manureHave()}개 · 수확 ${L().st.harvest}번. 밭을 고른 뒤 씨앗을 눌러 심어요.`);
  if (perk('all')) h += '<div class="tabs2"><button data-lf="allwater">🚿 모두 물주기</button><button data-lf="allpick">🧺 모두 수확</button></div>';
  if (FARM_UI.sel >= L().plots) FARM_UI.sel = 0;
  for (let i = 0; i < L().plots; i++) {
    const p = plotAt(i), on = FARM_UI.sel === i;
    let act = btn(`data-lf="sel:${i}"`, on ? '선택됨' : '선택', !on);
    if (p && isRipe(p)) act = btn(`data-lf="harvest:${i}"`, '🧺 수확', true);
    else if (p && p.pest) act = btn(`data-lf="clean:${i}"`, '🧤 치우기', true);
    else if (p) act = btn(`data-lf="water:${i}"`, '💧 물', p.wet <= waterSec() * 0.5);
    h += row(p ? CROPMAP[p.crop].e : '🟫', `${i + 1}번 밭${p ? ' · ' + CROPMAP[p.crop].n : ''}`, plotState(p) + (p ? bar(p.grown, CROPMAP[p.crop].time) : ''), act, on ? ' style="outline:2px solid #a3e635"' : '');
  }
  if (L().plots < PLOT_COST.length) h += row('➕', '밭 넓히기', `${L().plots}/${PLOT_COST.length}칸`, btn('data-lf="plot"', money(PLOT_COST[L().plots]), S.money >= PLOT_COST[L().plots]));
  h += `<h3 style="margin:10px 0 4px;font-size:15px">씨앗 → ${FARM_UI.sel + 1}번 밭</h3>`;
  h += CROPS.map(c => {
    if (!cropUnlocked(c)) return row('🔒', '???', `수확 ${c.unlock}번이면 열려요 (${L().st.harvest}/${c.unlock})`);
    const ok = !plotAt(FARM_UI.sel) && S.money >= c.seed && manureHave() >= c.poop;
    return row(c.e, c.n, `${c.d} · 거름 ${c.poop} · ${mmss(c.time)} · 팔면 ${money(cropPrice(c.id))}`, btn(`data-lf="plant:${c.id}"`, money(c.seed), ok));
  }).join('');
  h += '<h3 style="margin:10px 0 4px;font-size:15px">🧺 바구니</h3>';
  const kept = CROPS.filter(c => L().basket[c.id] > 0);
  if (!kept.length) return h + note('아직 수확한 작물이 없어요.');
  return h + kept.map(c => row(c.e, `${c.n} ×${L().basket[c.id]}`, `개당 ${money(cropPrice(c.id))} · 요리하면 더 비싸요`,
    btn(`data-lf="csell:${c.id}:1"`, '팔기', true) + btn(`data-lf="csell:${c.id}:999"`, '전부', true))).join('');
}
/* ============================================================
   💩 뒷마당 ③ 식당: 요리 · 숙련 · 손님 · 먹기 효과
   ============================================================ */
const recipeUnlocked = r => L().st.cooked >= r.unlock;
const needText = r => Object.keys(r.need).map(k => CROPMAP[k].e + (L().basket[k] || 0) + '/' + r.need[k]).join(' ');
const hasNeed = r => Object.keys(r.need).every(k => (L().basket[k] || 0) >= r.need[k]);
function masteryLv(id) {
  const n = L().mastery[id] || 0;
  let lv = 0;
  MASTERY_STEPS.forEach((need, i) => { if (n >= need) lv = i; });
  return lv;
}
function dishPrice(id) {
  const r = RMAP[id];
  const base = Object.keys(r.need).reduce((s, k) => s + cropPrice(k) * r.need[k], 0);
  return Math.round(base * r.mul * (1 + masteryLv(id) * 0.04) * (1 + perk('dishval')));
}
const cookSpeed = () => 1 + perk('cookspd');
function buyStove() {
  const n = L().stoves;
  if (n >= STOVE_COST.length || !pay(STOVE_COST[n])) return false;
  L().stoves++;
  coinSfx();
  SBX.toast('🔥 화덕이 ' + L().stoves + '개가 됐어요!', '#fdba74');
  persist();
  return true;
}
function startCook(id) {
  const r = RMAP[id];
  if (!r || !recipeUnlocked(r)) return false;
  if (L().cooking.length >= L().stoves) { errSfx(); SBX.toast('화덕이 모두 사용 중이에요'); return false; }
  if (!hasNeed(r)) { errSfx(); SBX.toast('재료가 부족해요. 텃밭에서 수확해요'); return false; }
  Object.keys(r.need).forEach(k => { L().basket[k] -= r.need[k]; });
  L().cooking.push({ id, left: r.time });
  popSfx();
  persist();
  return true;
}
function finishCook(i) {
  const job = L().cooking[i];
  if (!job || job.left > 0) return false;
  const r = RMAP[job.id], lv = masteryLv(r.id);
  L().cooking.splice(i, 1);
  L().dishes[r.id] = (L().dishes[r.id] || 0) + 1;
  L().mastery[r.id] = (L().mastery[r.id] || 0) + 1;
  const before = RECIPES.filter(recipeUnlocked).length;
  lst('cooked');
  if (masteryLv(r.id) > lv) SBX.toast('👨‍🍳 ' + r.n + ' 숙련 ' + masteryLv(r.id) + '단계! 값이 올랐어요', '#fdba74');
  else SBX.toast(r.e + ' ' + r.n + ' 완성!', '#fdba74');
  const open = RECIPES.filter(recipeUnlocked);
  if (open.length > before) SBX.banner('📖 새 요리법!<br><small style="font-size:15px">' + open[open.length - 1].e + ' ' + open[open.length - 1].n + '</small>', 2600);
  floatText(r.e, '#fff', KITCHEN.x, 4.2, KITCHEN.z);
  sfx(990, 0.15);
  checkLifeAch();
  return true;
}
function sellDish(id) {
  if (!(L().dishes[id] > 0)) return 0;
  const got = dishPrice(id);
  L().dishes[id]--;
  earn(got);
  coinSfx();
  SBX.toast(RMAP[id].e + ' 포장 판매 +' + money(got), '#fde047');
  persist();
  return got;
}
function eatDish(id) {
  const r = RMAP[id];
  if (!r || !(L().dishes[id] > 0)) return false;
  L().dishes[id]--;
  const dur = Math.round(r.buff.dur * (1 + perk('buffdur')));
  const same = L().buffs.find(b => b.id === id);
  if (same) same.t = dur;
  else L().buffs.push({ id, t: dur });
  lst('eaten');
  SBX.toast(r.e + ' 냠냠! ' + r.d + ' (' + mmss(dur) + ')', '#f9a8d4');
  burst(P.x, 2.4, P.z, r.e, 5);
  sfx(660, 0.2, 'sine', 0.07);
  checkLifeAch();
  persist();
  return true;
}
// ---------- 손님: 만들 수 있게 열린 요리 중에서 주문해요 ----------
function newDiner() {
  const open = RECIPES.filter(recipeUnlocked);
  if (!open.length) return null;
  const who = Math.floor(Math.random() * DINERS.length);
  // 이미 만들어 둔 요리를 주문할 때가 조금 더 많아요
  const ready = open.filter(r => L().dishes[r.id] > 0);
  const want = ready.length && Math.random() < 0.5 ? pick(ready) : pick(open);
  const wait = Math.round(DINERS[who].wait * (1 + perk('patience')) + want.time);
  L().diner = { who, want: want.id, t: wait, max: wait };
  SBX.toast(DINERS[who].e + ' ' + DINERS[who].n + ': "' + DINERS[who].hi + '" (' + want.e + ')', '#fdba74');
  return L().diner;
}
function serveDiner() {
  const d = L().diner;
  if (!d) return false;
  if (!(L().dishes[d.want] > 0)) { errSfx(); SBX.toast(RMAP[d.want].n + '이(가) 필요해요'); return false; }
  const g = DINERS[d.who];
  const fast = d.t > d.max * 0.6;
  const got = Math.round(dishPrice(d.want) * g.tip * (fast ? 1.15 : 1));
  L().dishes[d.want]--;
  L().diner = null;
  L().dinerT = rnd(25, 45);
  earn(got);
  lst('served');
  const rp = addRp(3);
  addRep(2);
  SBX.toast(g.e + ' "' + g.ok + '" +' + money(got) + ' · 연구 +' + rp, '#4ade80');
  burst(KITCHEN.x, 2.6, KITCHEN.z + 2, fast ? '💖' : '💵', 8);
  coinSfx();
  checkLifeAch();
  persist();
  return true;
}
function sendAway() {
  if (!L().diner) return false;
  L().diner = null;
  L().dinerT = 40;
  persist();
  return true;
}
function updKitchen(dt) {
  const jobs = L().cooking;
  for (let i = jobs.length - 1; i >= 0; i--) {
    jobs[i].left = Math.max(0, jobs[i].left - dt * cookSpeed());
    if (jobs[i].left <= 0) finishCook(i);
  }
  for (let i = L().buffs.length - 1; i >= 0; i--) {
    const b = L().buffs[i];
    b.t -= dt;
    if (b.t <= 0) { SBX.toast(RMAP[b.id].e + ' 효과가 끝났어요'); L().buffs.splice(i, 1); }
  }
  const d = L().diner;
  if (d) {
    d.t -= dt;
    if (d.t <= 0) {
      lst('missed');
      SBX.toast(DINERS[d.who].e + ' "' + DINERS[d.who].bad + '"', '#f87171');
      L().diner = null;
      L().dinerT = rnd(40, 60);
    }
  } else if (L().st.cooked > 0) {
    L().dinerT -= dt;
    if (L().dinerT <= 0) { L().dinerT = 35; newDiner(); }
  }
}
function panelCook() {
  let h = '';
  const d = L().diner;
  if (d) {
    const g = DINERS[d.who], r = RMAP[d.want];
    h += row(g.e, `${g.n} · ${r.e} ${r.n}`, `"${g.hi}" · 팁 ×${g.tip} · ${Math.ceil(d.t)}초 기다려요${bar(d.t, d.max)}`,
      btn('data-lf="serve"', money(Math.round(dishPrice(d.want) * g.tip)), L().dishes[d.want] > 0) + btn('data-lf="away"', '돌려보내기', false));
  } else h += note(L().st.cooked ? '곧 손님이 올 거예요.' : '첫 요리를 완성하면 손님이 찾아와요.');
  h += note(`화덕 ${L().cooking.length}/${L().stoves} 사용 중. 요리는 팔거나 먹거나 손님에게 대접해요.`);
  L().cooking.forEach(job => {
    const r = RMAP[job.id];
    h += row('🔥', `${r.e} ${r.n} 요리 중`, `${mmss(job.left / cookSpeed())} 남음${bar(r.time - job.left, r.time)}`);
  });
  if (L().stoves < STOVE_COST.length) h += row('➕', '화덕 늘리기', '동시에 여러 요리를 해요', btn('data-lf="stove"', money(STOVE_COST[L().stoves]), S.money >= STOVE_COST[L().stoves]));
  const made = RECIPES.filter(r => L().dishes[r.id] > 0);
  if (made.length) h += '<h3 style="margin:10px 0 4px;font-size:15px">🍽️ 완성된 요리</h3>';
  h += made.map(r => row(r.e, `${r.n} ×${L().dishes[r.id]}`, `${r.d} · ${mmss(r.buff.dur * (1 + perk('buffdur')))}`,
    btn(`data-lf="eat:${r.id}"`, '먹기', true) + btn(`data-lf="dsell:${r.id}"`, money(dishPrice(r.id)), true))).join('');
  h += `<h3 style="margin:10px 0 4px;font-size:15px">📖 요리책 (누적 ${L().st.cooked}번)</h3>`;
  h += RECIPES.map(r => {
    if (!recipeUnlocked(r)) return row('🔒', '???', `요리 ${r.unlock}번이면 열려요`);
    const lv = masteryLv(r.id), next = MASTERY_STEPS[lv + 1];
    return row(r.e, `${r.n} <small>${'★'.repeat(lv)}${next ? ' ' + (L().mastery[r.id] || 0) + '/' + next : ''}</small>`, `${needText(r)} · ${mmss(r.time / cookSpeed())} · 값 ${money(dishPrice(r.id))}<br>먹으면: ${r.d}`,
      btn(`data-lf="cook:${r.id}"`, '요리', hasNeed(r) && L().cooking.length < L().stoves));
  }).join('');
  return h;
}
/* ============================================================
   💩 뒷마당 ④ 하수도 보물 탐험 · 유물 박물관
   ============================================================ */
const DIG_ICON = { empty: '·', coin: '💰', relic: '🏺', note: '📘', rock: '🪨', water: '💦', snack: '🍙', ladder: '🪜', chest: '🎁' };
const TREASURE = { coin: 1, relic: 1, note: 1, chest: 1 };
const DIG_BASE_ENERGY = 18, DIG_COOL = 180;
const digMaxEnergy = () => DIG_BASE_ENERGY + perk('energy');
function digNeighbors(i) {
  const x = i % DIG_SIZE, y = Math.floor(i / DIG_SIZE), out = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < DIG_SIZE && ny < DIG_SIZE) out.push(ny * DIG_SIZE + nx);
    }
  }
  return out;
}
// 한 층에 들어갈 칸 종류를 정해진 개수만큼 담고 섞어요
function makeFloor(floor) {
  const bag = [];
  const put = (k, n) => { for (let i = 0; i < n; i++) bag.push(k); };
  put('ladder', 1);
  put('coin', 5);
  put('note', 2);
  put('snack', 2);
  put('rock', Math.min(10, 4 + floor));
  put('water', Math.min(6, 1 + Math.floor(floor / 2)));
  if (Math.random() < 0.35 + floor * 0.05) put('chest', 1);
  if (Math.random() < Math.min(0.95, 0.45 * (1 + perk('relic')) + floor * 0.05)) put('relic', 1);
  put('empty', DIG_SIZE * DIG_SIZE - bag.length);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = bag[i]; bag[i] = bag[j]; bag[j] = t;
  }
  return bag.map(k => ({ k, open: 0, mark: 0 }));
}
function lightFloor(tiles) {
  if (!perk('lamp')) return;
  const dark = tiles.map((t, i) => i).filter(i => tiles[i].k === 'empty');
  for (let n = 0; n < 2 && dark.length; n++) tiles[dark.splice(Math.floor(Math.random() * dark.length), 1)[0]].open = 1;
}
function startDig() {
  if (L().dig) return false;
  if (L().digCool > 0) { errSfx(); SBX.toast('⛏️ ' + mmss(L().digCool) + ' 쉬고 다시 갈 수 있어요'); return false; }
  const tiles = makeFloor(1);
  lightFloor(tiles);
  L().dig = { floor: 1, energy: digMaxEnergy(), loot: 0, tool: '', log: '맨홀 아래로 내려왔어요. 칸을 눌러 파 보세요!', tiles };
  L().st.bestFloor = Math.max(L().st.bestFloor, 1);
  sfx(220, 0.3, 'sine', 0.08);
  persist();
  return true;
}
const digMoney = (floor, base) => Math.round(Math.min(4000 * floor, base * floor + S.earned * 0.0005));
function rollRelic(floor) {
  const pool = RELICS.filter(r => r.floor <= floor);
  // 아직 없는 유물은 두 배 잘 나와요
  const weight = r => r.w * (L().relics[r.id] ? 1 : 2);
  let n = Math.random() * pool.reduce((s, r) => s + weight(r), 0);
  for (const r of pool) { n -= weight(r); if (n <= 0) return r; }
  return pool[0];
}
function gainRelic(r) {
  const fresh = !L().relics[r.id];
  L().relics[r.id] = (L().relics[r.id] || 0) + 1;
  if (!fresh) return r.e + ' ' + r.n + ' 또 발견 → 연구 +' + addRp(5);
  addRp(8);
  SBX.banner(r.e + ' 새 유물!<br><small style="font-size:15px">' + r.n + ' — ' + r.d + '</small>', 3000);
  sfx(1250, 0.4);
  const set = RELIC_SETS.find(s => s.id === r.set);
  if (setDone(set.id) && !L().setGot[set.id]) {
    L().setGot[set.id] = 1;
    SBX.toast(set.e + ' ' + set.n + ' 완성! ' + set.d, '#fde047');
  }
  return r.e + ' ' + r.n + ' 발견!';
}
// 칸 하나를 열고 결과 글을 돌려줘요 (체력 소모는 부른 쪽에서)
function openTile(i) {
  const d = L().dig, t = d.tiles[i];
  if (!t || t.open) return '';
  t.open = 1;
  t.mark = 0;
  if (t.k === 'coin') {
    const v = digMoney(d.floor, 60);
    earn(v); d.loot += v; lst('digEarned', v);
    return '💰 ' + money(v) + ' 발견';
  }
  if (t.k === 'chest') {
    const v = digMoney(d.floor, 220);
    earn(v); d.loot += v; lst('digEarned', v);
    const tool = pick(DIG_TOOLS);
    L().tools[tool.id] = Math.min(9, (L().tools[tool.id] || 0) + 1);
    return '🎁 보물 상자! ' + money(v) + ' + ' + tool.e + ' ' + tool.n;
  }
  if (t.k === 'relic') return gainRelic(rollRelic(d.floor));
  if (t.k === 'note') return '📘 옛 연구 노트! 연구 +' + addRp(2);
  if (t.k === 'snack') { d.energy = Math.min(digMaxEnergy(), d.energy + 3); return '🍙 주먹밥! 체력 +3'; }
  if (t.k === 'rock') { d.energy = Math.max(0, d.energy - 1); return '🪨 단단한 바위… 체력 -1 더'; }
  if (t.k === 'water') { d.energy = Math.max(0, d.energy - 2); return '💦 물벼락! 체력 -2'; }
  if (t.k === 'ladder') return '🪜 사다리를 찾았어요! 사다리를 다시 누르면 내려가요';
  return '아무것도 없어요';
}
function digTap(i) {
  const d = L().dig;
  if (!d || !d.tiles[i]) return false;
  const t = d.tiles[i];
  if (d.tool === 'bomb') return useBomb(i);
  if (t.open) {
    if (t.k !== 'ladder') return false;
    return goDeeper();
  }
  if (d.energy <= 0) return false;
  d.energy--;
  d.log = openTile(i);
  sfx(TREASURE[t.k] ? 900 : 240, 0.1, 'square', 0.04);
  checkLifeAch();
  if (d.energy <= 0 && !d.tiles.some(x => x.open && x.k === 'ladder')) endDig('체력이 다 떨어졌어요');
  return true;
}
function goDeeper() {
  const d = L().dig;
  if (!d || !d.tiles.some(t => t.open && t.k === 'ladder')) return false;
  if (d.energy <= 0) { endDig('체력이 없어서 올라왔어요'); return false; }
  d.floor++;
  d.tiles = makeFloor(d.floor);
  lightFloor(d.tiles);
  L().st.bestFloor = Math.max(L().st.bestFloor, d.floor);
  d.log = '지하 ' + d.floor + '층 도착! 연구 +' + addRp(d.floor);
  sfx(180, 0.35, 'sine', 0.08);
  checkLifeAch();
  persist();
  return true;
}
function endDig(why) {
  const d = L().dig;
  if (!d) return false;
  L().dig = null;
  L().digCool = Math.round(DIG_COOL * Math.max(0.3, 1 - perk('digrest')));
  lst('digs');
  SBX.banner('⛏️ 탐험 끝<br><small style="font-size:15px">' + (why || '무사히 올라왔어요') + ' · 지하 ' + d.floor + '층 · ' + money(d.loot) + '</small>', 3000);
  checkLifeAch();
  persist();
  return true;
}
function buyTool(id) {
  const t = DIG_TOOLS.find(x => x.id === id);
  if (!t || (L().tools[id] || 0) >= 9 || !pay(t.price)) return false;
  L().tools[id] = (L().tools[id] || 0) + 1;
  popSfx();
  persist();
  return true;
}
function useTool(id) {
  const d = L().dig;
  if (!d || !(L().tools[id] > 0)) return false;
  if (id === 'bomb') {
    d.tool = d.tool === 'bomb' ? '' : 'bomb';
    d.log = d.tool ? '🧨 터뜨릴 가운데 칸을 골라요' : '폭죽을 넣었어요';
    return true;
  }
  if (id === 'drink') {
    if (d.energy >= digMaxEnergy()) return false;
    d.energy = Math.min(digMaxEnergy(), d.energy + 6);
    d.log = '🥤 꿀꺽! 체력 +6';
  } else {
    const hidden = d.tiles.filter(t => !t.open && !t.mark && (TREASURE[t.k] || t.k === 'ladder'));
    if (!hidden.length) { d.log = '📡 더 찾을 게 없어요'; return false; }
    // 유물과 사다리를 먼저 알려 줘요
    const best = hidden.find(t => t.k === 'relic') || hidden.find(t => t.k === 'ladder') || pick(hidden);
    best.mark = 1;
    d.log = '📡 삐빅! 반짝이는 칸을 찾았어요';
  }
  L().tools[id]--;
  sfx(700, 0.2);
  return true;
}
function useBomb(i) {
  const d = L().dig;
  if (!d || !(L().tools.bomb > 0)) return false;
  L().tools.bomb--;
  d.tool = '';
  const energy = d.energy;
  const found = [i].concat(digNeighbors(i)).map(openTile).filter(s => s && s !== '아무것도 없어요');
  d.energy = Math.max(d.energy, energy);   // 폭죽은 바위·물에도 체력이 줄지 않아요
  d.log = '🧨 펑! ' + (found.length ? found.slice(0, 3).join(' / ') : '흙먼지만 날려요');
  sfx(90, 0.4, 'sawtooth', 0.1);
  checkLifeAch();
  return true;
}
const digHint = i => digNeighbors(i).filter(n => TREASURE[L().dig.tiles[n].k] && !L().dig.tiles[n].open).length;
function panelDig() {
  const d = L().dig;
  let h = '';
  if (!d) {
    h += note(`지하 하수도를 파서 돈·연구 점수·유물을 찾아요. 체력 ${digMaxEnergy()} · 최고 지하 ${L().st.bestFloor}층`);
    h += L().digCool > 0 ? row('😴', '쉬는 중', `${mmss(L().digCool)} 뒤에 다시 갈 수 있어요`) : '<button class="btn o" data-lf="dig" style="width:100%">⛏️ 탐험 시작</button>';
  } else {
    h += row('🕳️', `지하 ${d.floor}층 · 체력 ${d.energy}/${digMaxEnergy()}`, d.log + bar(d.energy, digMaxEnergy()));
    h += `<div style="display:grid;grid-template-columns:repeat(${DIG_SIZE},1fr);gap:4px;max-width:340px;margin:6px auto">`;
    h += d.tiles.map((t, i) => {
      const n = t.open && t.k === 'empty' ? digHint(i) : 0;
      const face = t.open ? (t.k === 'empty' ? (n || '') : DIG_ICON[t.k]) : t.mark ? '✨' : '';
      const bg = t.open ? '#292524' : d.tool ? '#b45309' : '#78350f';
      return `<button data-lf="tile:${i}" style="aspect-ratio:1;border:0;border-radius:8px;background:${bg};color:#fde68a;font-size:20px;font-weight:900">${face}</button>`;
    }).join('') + '</div>';
    h += '<div class="tabs2">' + DIG_TOOLS.map(t => `<button data-lf="use:${t.id}" style="${L().tools[t.id] > 0 ? '' : 'opacity:.4'}">${t.e} ${t.n} ×${L().tools[t.id] || 0}</button>`).join('') + '<button data-lf="up">⬆ 올라가기</button></div>';
    if (d.tiles.some(t => t.open && t.k === 'ladder')) h += '<button class="btn g" data-lf="deeper" style="width:100%">🪜 더 깊이 내려가기</button>';
  }
  h += '<h3 style="margin:10px 0 4px;font-size:15px">🧰 도구 가게</h3>';
  h += DIG_TOOLS.map(t => row(t.e, `${t.n} ×${L().tools[t.id] || 0}`, t.d, btn(`data-lf="tool:${t.id}"`, money(t.price), S.money >= t.price))).join('');
  h += `<h3 style="margin:10px 0 4px;font-size:15px">🏛️ 유물 박물관 ${lifeStat('relicKinds')}/${RELICS.length}</h3>`;
  RELIC_SETS.forEach(s => {
    const list = RELICS.filter(r => r.set === s.id);
    const shown = list.map(r => (L().relics[r.id] ? `${r.e} ${r.n}` : `❔ 지하 ${r.floor}층부터`)).join(' · ');
    h += row(setDone(s.id) ? '✅' : s.e, `${s.n} <small>${s.d}</small>`, shown + bar(list.filter(r => L().relics[r.id]).length, list.length));
  });
  return h;
}
/* ============================================================
   💩 뒷마당 ⑤ 연구소 · 뒷마당 기록
   ============================================================ */
const resCost = (r, lv) => Math.round(r.cost * Math.pow(1.8, lv));
const resOpen = r => !r.req || resLvOf(r.req) > 0;
function buyResearch(id) {
  const r = RESMAP[id];
  if (!r || !resOpen(r)) return false;
  const lv = resLvOf(id);
  if (lv >= r.max) return false;
  const c = resCost(r, lv);
  if (L().rp < c) { errSfx(); SBX.toast('연구 점수가 모자라요 (' + c + ')'); return false; }
  L().rp -= c;
  L().res[id] = lv + 1;
  SBX.toast('🔬 ' + r.n + ' ' + (lv + 1) + '단계! ' + r.d, '#7dd3fc');
  burst(LAB.x, 3, LAB.z, '🧪', 8);
  sfx(950, 0.25);
  checkLifeAch();
  persist();
  return true;
}
function panelLab() {
  let h = row('🔬', `연구 점수 ${L().rp}`, `수확·손님 대접·탐험으로 모아요. 연구는 환생해도 남아요. 완료 ${lifeStat('resLv')}/${RESEARCH.reduce((s, r) => s + r.max, 0)}`);
  RES_BRANCHES.forEach(b => {
    h += `<h3 style="margin:10px 0 4px;font-size:15px">${b[1]}</h3>`;
    h += RESEARCH.filter(r => r.b === b[0]).map(r => {
      const lv = resLvOf(r.id), mx = lv >= r.max;
      if (!resOpen(r)) return row('🔒', r.n, `먼저 "${RESMAP[r.req].n}" 연구가 필요해요`);
      return row(r.e, `${r.n} ${lv}/${r.max}`, r.d + bar(lv, r.max), mx ? '<button class="dis">완료</button>' : btn(`data-lf="res:${r.id}"`, '🧪 ' + resCost(r, lv), L().rp >= resCost(r, lv)));
    }).join('');
  });
  const st = L().st;
  h += '<h3 style="margin:10px 0 4px;font-size:15px">📒 뒷마당 기록</h3>';
  h += row('📊', '지금까지', `수확 ${st.harvest} (★3 ${st.perfectCrop}) · 잡초/벌레 ${st.weeds}<br>요리 ${st.cooked} · 손님 ${st.served} (놓침 ${st.missed}) · 먹기 ${st.eaten}<br>탐험 ${st.digs} · 최고 지하 ${st.bestFloor}층 · 탐험 수입 ${money(st.digEarned)}`);
  h += note(`뒷마당 업적 ${LIFE_ACHS.filter(a => L().ach[a.id]).length}/${LIFE_ACHS.length}`);
  h += LIFE_ACHS.map(a => {
    const v = Math.min(lifeStat(a.k), a.v), got = L().ach[a.id];
    return row(got ? '🏅' : a.e, a.n, `${a.d} · ${v}/${a.v} · +${money(a.r)}${a.p ? ' · 연구 ' + a.p : ''}${got ? '' : bar(v, a.v)}`);
  }).join('');
  h += '<h3 style="margin:10px 0 4px;font-size:15px">❓ 뒷마당 안내</h3>';
  return h + LIFE_GUIDE.map(g => row(g[0], g[1], g[2])).join('');
}
/* ============================================================
   💩 뒷마당 ⑥ 3D 장소 · 연결(패널/상호작용/루프)
   ============================================================ */
const PLOT_POS = PLOT_COST.map((c, i) => ({ x: -13.5 + (i % 4) * 3.4, z: 17 + Math.floor(i / 4) * 4.2 }));
const KITCHEN = { x: 8, z: 18.5 };
const MANHOLE = { x: -21, z: 19 };
const LAB = { x: 18, z: 19.5 };
WORLD.z1 = 25.5;

function signAt(text, color, x, y, z, size, parent) {
  const s = textSprite(text, color, size);
  s.position.set(x, y, z);
  (parent || scene).add(s);
  return s;
}
(function backyard() {
  mk(BOX, 0x7fc45c, 60, 0.4, 16, 0, -0.22, 23);                 // 뒷마당 잔디
  mk(BOX, 0xd6bb8a, 3.4, 0.42, 13, 1.6, -0.2, 17.5);            // 오솔길
  signAt('🌱 뒷마당', '#bbf7d0', 1.6, 3.4, 13.8, 2.4);
  for (let x = -26; x <= 26; x += 4) {                           // 울타리
    mk(BOX, 0xa16207, 0.25, 1.2, 0.25, x, 0.6, 27);
    mk(BOX, 0xca8a04, 4, 0.14, 0.12, x + 2, 0.85, 27);
  }
})();
const plotViews = PLOT_POS.map((p, i) => {
  const g = new T.Group();
  g.position.set(p.x, 0, p.z);
  scene.add(g);
  const soil = mk(BOX, 0x92400e, 2.8, 0.3, 2.8, 0, 0.1, 0, g);
  const plants = [[-0.6, -0.6], [0.6, -0.6], [0, 0.6]].map(q => {
    const sp = emojiSprite('🌱', 1);
    sp.position.set(q[0], 0.7, q[1]);
    sp.visible = false;
    g.add(sp);
    return sp;
  });
  const mark = emojiSprite('💧', 0.9);
  mark.position.set(0, 2.2, 0);
  mark.visible = false;
  g.add(mark);
  return { g, soil, plants, mark, face: '', state: '' };
});
const kitchenView = (function () {
  const g = new T.Group();
  g.position.set(KITCHEN.x, 0, KITCHEN.z);
  scene.add(g);
  mk(BOX, 0xfff1d6, 5, 2.4, 2.6, 0, 1.2, -0.6, g);
  mk(BOX, 0xe11d48, 5.6, 0.35, 3.6, 0, 2.7, -0.3, g);
  mk(BOX, 0x7c4a21, 4.4, 0.9, 0.7, 0, 0.45, 1.2, g);
  mk(CYL, 0x57534e, 0.3, 1.3, 0.3, -1.7, 3.4, -0.8, g);
  signAt('🍳 하수구 식당', '#fdba74', 0, 4.3, 0, 3, g);
  const guest = emojiSprite('🧑‍🎓', 1.7);
  guest.position.set(-0.8, 1.2, 2.4);
  guest.visible = false;
  g.add(guest);
  const wish = emojiSprite('🥗', 1.0);
  wish.position.set(0.5, 2.5, 2.4);
  wish.visible = false;
  g.add(wish);
  const fire = emojiSprite('🔥', 0.9);
  fire.position.set(1.5, 1.5, 1.2);
  fire.visible = false;
  g.add(fire);
  return { g, guest, wish, fire, who: -1, want: '' };
})();
(function manhole() {
  const g = new T.Group();
  g.position.set(MANHOLE.x, 0, MANHOLE.z);
  scene.add(g);
  mk(CYL, 0x44403c, 1.7, 0.2, 1.7, 0, 0.1, 0, g);
  mk(CYL, 0x0c0a09, 1.2, 0.24, 1.2, 0, 0.11, 0, g);
  mk(BOX, 0xfacc15, 0.15, 1.4, 0.15, 0.5, 0.7, -0.9, g);
  mk(BOX, 0xfacc15, 0.15, 1.4, 0.15, -0.5, 0.7, -0.9, g);
  [0.4, 0.8, 1.2].forEach(y => mk(BOX, 0xfacc15, 1, 0.1, 0.1, 0, y, -0.9, g));
  signAt('⛏️ 보물 맨홀', '#fde68a', 0, 3, 0, 2.6, g);
})();
(function labHouse() {
  const g = new T.Group();
  g.position.set(LAB.x, 0, LAB.z);
  scene.add(g);
  mk(BOX, 0xe0f2fe, 4.2, 2.4, 3, 0, 1.2, 0, g);
  mk(SPH, 0x38bdf8, 1.5, 1.1, 1.5, 0, 2.4, 0, g);
  mk(CYL, 0x94a3b8, 0.1, 1.2, 0.1, 1.5, 3.2, 0, g);
  mk(BOX, 0x1e293b, 0.9, 1.4, 0.1, 0, 0.7, -1.52, g);
  signAt('🔬 연구소', '#7dd3fc', 0, 4.3, 0, 2.8, g);
})();
const rainView = (function () {
  const n = 220, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = rnd(-14, 14);
    arr[i * 3 + 1] = rnd(0, 11);
    arr[i * 3 + 2] = rnd(-14, 10);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(arr, 3));
  const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xdbeafe, size: 0.16, transparent: true, opacity: 0.8 }));
  pts.frustumCulled = false;
  pts.visible = false;
  scene.add(pts);
  return pts;
})();

function setPlant(v, emoji) {
  if (v.face === emoji) return;
  v.face = emoji;
  v.plants.forEach(sp => { sp.material.map = emojiTex(emoji, 1); });
}
function lifeViews() {
  plotViews.forEach((v, i) => {
    const open = i < L().plots, p = open ? plotAt(i) : null;
    v.soil.material = mat(!open ? 0x6b7280 : p && p.wet > 0 ? 0x57310c : 0x92400e);
    v.plants.forEach(sp => { sp.visible = !!p; });
    if (p) {
      const c = CROPMAP[p.crop], ratio = p.grown / c.time;
      setPlant(v, ratio >= 1 ? c.e : ratio >= 0.45 ? '🌿' : '🌱');
      const size = 0.55 + Math.min(1, ratio) * 0.75;
      v.plants.forEach(sp => sp.scale.set(size, size, 1));
    }
    const state = !p ? '' : isRipe(p) ? '✨' : p.pest === 'bug' ? '🐛' : p.pest === 'weed' ? '🌾' : p.wet <= 0 ? '💧' : '';
    v.mark.visible = !!state;
    if (state && v.state !== state) { v.state = state; v.mark.material.map = emojiTex(state, 1); }
  });
  const d = L().diner, k = kitchenView;
  k.guest.visible = !!d;
  k.wish.visible = !!d;
  if (d && (k.who !== d.who || k.want !== d.want)) {
    k.who = d.who; k.want = d.want;
    k.guest.material.map = emojiTex(DINERS[d.who].e, 1);
    k.wish.material.map = emojiTex(RMAP[d.want].e, 1);
  }
  k.fire.visible = L().cooking.length > 0;
  const chip = $('hLife'), bits = [WMAP[SKY.id].e + ' ' + WMAP[SKY.id].n];
  const ripe = L().field.filter(isRipe).length;
  if (ripe) bits.push('🧺 ' + ripe);
  if (d) bits.push('🛎️ ' + RMAP[d.want].e + ' ' + Math.ceil(d.t) + '초');
  L().buffs.forEach(b => bits.push(RMAP[b.id].e + ' ' + mmss(b.t)));
  chip.textContent = bits.join(' · ');
}
const LIFE_PANELS = { farm: panelFarm, cook: panelCook, dig: panelDig, lab: panelLab };
const LIFE_LIVE = ['farm', 'cook', 'dig'];
TABS.splice(4, 0, ['farm', '🌱 텃밭'], ['cook', '🍳 식당'], ['dig', '⛏️ 탐험'], ['lab', '🔬 연구']);
const LIFE_CMDS = {
  sel: a => { FARM_UI.sel = +a; },
  plot: () => buyPlot(),
  plant: a => { if (plantCrop(FARM_UI.sel, a)) selectEmptyPlot(); },
  water: a => waterPlot(+a),
  clean: a => cleanPest(+a),
  harvest: a => { if (harvestPlot(+a)) FARM_UI.sel = +a; },
  allwater: () => tendAll('water'),
  allpick: () => tendAll('pick'),
  csell: (a, n) => sellCrop(a, +n),
  stove: () => buyStove(),
  cook: a => startCook(a),
  eat: a => eatDish(a),
  dsell: a => sellDish(a),
  serve: () => serveDiner(),
  away: () => sendAway(),
  dig: () => startDig(),
  tile: a => digTap(+a),
  use: a => useTool(a),
  tool: a => buyTool(a),
  up: () => endDig(),
  deeper: () => goDeeper(),
  res: a => buyResearch(a)
};
function selectEmptyPlot() {
  for (let i = 0; i < L().plots; i++) if (!plotAt(i)) { FARM_UI.sel = i; return; }
}
function bindLife(q) {
  q('[data-lf]', b => {
    b.onclick = () => {
      const a = b.getAttribute('data-lf').split(':');
      if (LIFE_CMDS[a[0]]) LIFE_CMDS[a[0]](a[1], a[2]);
      renderPanel();
    };
  });
}
// ---------- 월드 상호작용: 밭 앞에서는 상황에 맞는 행동 ----------
function plotAction(i) {
  if (i >= L().plots) return { t: 'lfopen', tab: 'farm', label: '➕ 밭 넓히기(E)' };
  const p = plotAt(i);
  if (!p) return { t: 'lfopen', tab: 'farm', sel: i, label: '🌱 씨앗 심기(E)' };
  if (isRipe(p)) return { t: 'lfharvest', plot: i, label: '🧺 수확하기(E)' };
  if (p.pest) return { t: 'lfclean', plot: i, label: p.pest === 'bug' ? '🐛 벌레 잡기(E)' : '🌾 잡초 뽑기(E)' };
  if (p.wet <= waterSec() * 0.5) return { t: 'lfwater', plot: i, label: '💧 물 주기(E)' };
  return { t: 'lfopen', tab: 'farm', sel: i, label: '🔍 밭 살피기(E)' };
}
function lifeActions(test) {
  PLOT_POS.forEach((p, i) => test(p.x, p.z, 2.1, plotAction(i)));
  const d = L().diner;
  if (d && L().dishes[d.want] > 0) test(KITCHEN.x, KITCHEN.z + 2.6, 3, { t: 'lfserve', label: '🛎️ 손님 대접(E)' });
  else test(KITCHEN.x, KITCHEN.z + 2.6, 3, { t: 'lfopen', tab: 'cook', label: '🍳 요리하기(E)' });
  test(MANHOLE.x, MANHOLE.z, 2.8, { t: 'lfopen', tab: 'dig', label: '⛏️ 보물 탐험(E)' });
  test(LAB.x, LAB.z - 2.4, 3, { t: 'lfopen', tab: 'lab', label: '🔬 연구하기(E)' });
}
function lifeInteract(a) {
  if (a.t === 'lfharvest') harvestPlot(a.plot);
  else if (a.t === 'lfclean') cleanPest(a.plot);
  else if (a.t === 'lfwater') waterPlot(a.plot);
  else if (a.t === 'lfserve') serveDiner();
  else if (a.t === 'lfopen') {
    if (a.sel !== undefined) FARM_UI.sel = a.sel;
    openPanel(a.tab);
  }
}
let lifeAchT = 0;
function lifeStep(dt) {
  updWeather(dt);
  growField(dt);
  updKitchen(dt);
  if (L().digCool > 0) L().digCool = Math.max(0, L().digCool - dt);
  plotViews.forEach(v => { if (v.mark.visible) v.mark.position.y = 2.2 + Math.sin(performance.now() / 220) * 0.15; });
  lifeAchT -= dt;
  if (lifeAchT <= 0) { lifeAchT = 2; checkLifeAch(); }
}
// 자리를 비운 동안: 밭은 마른 속도로 자라고, 화덕은 끝까지 익고, 효과·손님은 시간이 지나요
function lifeOffline(sec) {
  let ripe = 0;
  for (let i = 0; i < L().plots; i++) {
    const p = plotAt(i);
    if (!p || isRipe(p)) continue;
    const c = CROPMAP[p.crop];
    const wetSec = Math.min(p.wet, sec);
    const step = Math.min(c.time - p.grown, (wetSec + (sec - wetSec) * 0.5) * (p.pest ? 0.4 : 1));
    if (!p.pest) p.care += Math.min(wetSec, step);
    p.grown += step;
    p.wet = Math.max(0, p.wet - sec);
    if (isRipe(p)) ripe++;
  }
  L().cooking.forEach(job => { job.left = Math.max(0, job.left - sec * cookSpeed()); });
  L().buffs = L().buffs.filter(b => { b.t -= sec; return b.t > 0; });
  L().digCool = Math.max(0, L().digCool - sec);
  L().diner = null;
  return ripe;
}
function buildLifeHud() {
  const d = document.createElement('div');
  d.innerHTML = '<div class="chip" id="hLife" style="right:10px;top:100px;max-width:48vw;text-align:right"></div>';
  document.body.appendChild(d);
  setWeather('sun');
}
buildLifeHud();

// 글자 그림이 칸을 넘으면 글씨를 조금씩 줄여서 잘리지 않게 해요 (긴 상인 이름 등)
function fitText(g, txt, base) {
  let f = base;
  g.font = '900 ' + f + 'px system-ui, "Malgun Gothic", sans-serif';
  while (g.measureText(txt).width > 232 && f > 16) {
    f -= 2;
    g.font = '900 ' + f + 'px system-ui, "Malgun Gothic", sans-serif';
  }
}

/* ============================================================
   💩 사업 확장 ⑧ 똥왕국 마트 · 가격 정책 · 세일 · 홍보 캠페인 · 시장 점유율
   옆 가게 똥왕국 마트와 손님을 나눠 가져요. 값을 낮추면 손님이 늘고,
   명품 값을 붙이면 한 개당 돈이 커지지만 손님은 줄어요.
   ============================================================ */
const M = () => S.biz.mkt;
const CR = () => S.biz.cr;
const RIVAL_AT = { x: 24.5, z: 6 };
const MKT_POLICY = [
  { id: 'low', n: '싼값 세일', e: '🏷️', price: 0.85, pull: 0.22, d: '값을 15% 낮춰요. 손님이 몰려서 점유율이 올라가요.' },
  { id: 'mid', n: '보통 값', e: '⚖️', price: 1, pull: 0, d: '평범한 값이에요. 점유율은 그대로예요.' },
  { id: 'high', n: '명품 값', e: '💎', price: 1.3, pull: -0.2, d: '값을 30% 올려요. 한 개당 돈은 많지만 손님이 줄어요.' }
];
const MKT_MAP = {};
MKT_POLICY.forEach(p => { MKT_MAP[p.id] = p; });
const MKT_SALE_DUR = 40, MKT_SALE_GAP = [150, 230], MKT_HOT_NEED = 120, FEST_PULL = 0.06;
// 똥왕국 마트의 소식: d 는 점유율이 바로 바뀌는 크기예요
const MKT_NEWS = [
  { t: '🏬 똥왕국 마트가 신상품 똥 향수를 냈어요', d: -0.06 },
  { t: '📣 손님 리뷰가 쏟아졌어요! 우리 가게 인기 상승', d: 0.06 },
  { t: '⚡ 마트 계산대가 고장 나서 줄이 길어졌어요', d: -0.04 },
  { t: '🧹 우리 가게가 깨끗하다고 소문이 났어요', d: 0.05 },
  { t: '🚚 똥왕국 마트가 배달 서비스를 시작했어요', d: -0.05 },
  { t: '🎁 손님 추첨 이벤트! 우리 가게로 발걸음이 늘어요', d: 0.04 },
  { t: '🕴️ 조폭이 똥왕국 마트에 들렀대요… 손님이 쏠렸어요', d: -0.08 },
  { t: '🧑‍🍳 우리 가게 요리사가 방송에 나왔어요!', d: 0.07 },
  { t: '🌧️ 비가 와서 사람들이 집 안에 머물러요', d: 0 },
  { t: '🛒 똥왕국 마트가 1+1 행사를 시작했어요', d: -0.07 },
  { t: '🏅 우리 가게가 지역 위생상을 받았어요', d: 0.06 },
  { t: '🐀 쥐가 똥왕국 마트 창고에 나타났대요', d: 0.03 },
  { t: '🎈 동네 축제가 열려 시장이 붐벼요', d: 0.02 },
  { t: '🧾 똥왕국 마트가 가격표를 잘못 붙였어요', d: 0.05 },
  { t: '🧃 똥왕국 마트에서 음료수 쿠폰을 뿌렸어요', d: -0.03 },
  { t: '🪧 손님들이 우리 가게 간판을 사진으로 찍어 가요', d: 0.04 }
];
// 홍보 캠페인: 돈을 내고 잠깐 손님을 끌어와요. 끝나면 쉬는 시간이 있어요
const CAMPAIGNS = [
  { id: 'flyer', e: '📰', n: '전단지 돌리기', cost: 800, dur: 60, cool: 120, boost: 0.08, d: '60초 동안 손님이 조금 더 와요' },
  { id: 'radio', e: '📻', n: '동네 라디오 광고', cost: 4000, dur: 90, cool: 180, boost: 0.12, d: '90초 동안 우리 가게 이야기가 나와요' },
  { id: 'board', e: '🪧', n: '번쩍 간판', cost: 15000, dur: 120, cool: 240, boost: 0.16, d: '120초 동안 눈에 잘 띄어요' },
  { id: 'coupon', e: '🎟️', n: '손님 쿠폰', cost: 40000, dur: 60, cool: 300, boost: 0.24, d: '쿠폰이 인기! 60초 동안 손님이 몰려요' }
];
const CAMP_MAP = {};
CAMPAIGNS.forEach(c => { CAMP_MAP[c.id] = c; });
const mktPolicy = () => MKT_MAP[M().policy] || MKT_POLICY[1];
const marketPriceMul = () => mktPolicy().price;
const marketSpeed = () => 0.75 + M().share * 0.5;
const campActive = () => (M().ct > 0 && CAMP_MAP[M().camp]) ? CAMP_MAP[M().camp] : null;
function defMkt() {
  return { policy: 'mid', share: 0.5, sale: 0, next: rnd(150, 220), news: rnd(60, 95), hot: 0, won: 0, ht: 0, hist: [], log: [], camp: '', ct: 0, cool: {}, camps: 0, loyal: 0 };
}
function mergeMkt(d) {
  const m = defMkt();
  if (!isObj(d)) return m;
  if (MKT_MAP[d.policy]) m.policy = d.policy;
  m.share = clamp(numOr(d.share, 0.5), 0.05, 0.95);
  m.sale = clamp(numOr(d.sale, 0), 0, MKT_SALE_DUR);
  m.next = clamp(numOr(d.next, m.next), 5, 400);
  m.news = clamp(numOr(d.news, m.news), 20, 400);
  m.hot = clamp(numOr(d.hot, 0), 0, 1e6);
  m.won = countOf(d.won);
  m.ht = clamp(numOr(d.ht, 0), 0, 5);
  m.hist = (Array.isArray(d.hist) ? d.hist : []).filter(x => typeof x === 'number' && isFinite(x)).slice(-16).map(x => clamp(x, 0, 1));
  m.log = (Array.isArray(d.log) ? d.log : []).filter(x => typeof x === 'string').slice(0, 4).map(x => x.slice(0, 90));
  m.camp = CAMP_MAP[d.camp] ? d.camp : '';
  m.ct = m.camp ? clamp(numOr(d.ct, 0), 0, 300) : 0;
  m.cool = cleanCounts(d.cool, CAMP_MAP);
  m.camps = countOf(d.camps);
  m.loyal = clamp(numOr(d.loyal, 0), 0, 1e6);
  return m;
}
// 손님이 몰리는 정도: 세일 중이면 줄고, 평판·캠페인·축제·대란이면 늘어요
function marketTarget() {
  const m = M();
  let t = 0.5 + mktPolicy().pull + Math.min(0.15, repLv() * 0.03);
  if (m.sale > 0) t -= 0.2;
  const c = campActive();
  if (c) t += c.boost;
  if (evActive('fest')) t += FEST_PULL;
  if (evActive('rush')) t += 0.05;
  return clamp(t, 0.05, 0.95);
}
function mktLog(t, col) {
  const m = M();
  m.log.unshift(t);
  m.log = m.log.slice(0, 4);
  SBX.toast(t, col || '#fca5a5');
}
function setPolicy(id) {
  const m = M();
  if (!MKT_MAP[id] || m.policy === id) return false;
  m.policy = id;
  popSfx();
  SBX.toast('🏬 ' + MKT_MAP[id].n + ' 정책으로 바꿨어요. ' + MKT_MAP[id].d.split('.')[0], '#fde047');
  persist();
  return true;
}
function startCampaign(id) {
  const c = CAMP_MAP[id], m = M();
  if (!c) return false;
  if (m.ct > 0) { errSfx(); SBX.toast('이미 홍보 중이에요'); return false; }
  if ((m.cool[id] || 0) > 0) { errSfx(); SBX.toast('다시 하려면 ' + Math.ceil(m.cool[id]) + '초 기다려요'); return false; }
  if (!pay(c.cost)) return false;
  m.camp = id;
  m.ct = c.dur;
  m.cool[id] = c.cool;
  m.camps++;
  for (let i = 0; i < 3 && customers.length < 8; i++) spawnCustomer(Math.floor(Math.random() * STALLS));
  popSfx();
  SBX.toast(c.e + ' ' + c.n + ' 시작! ' + c.d, '#fde047');
  persist();
  return true;
}
function updMarket(dt) {
  const m = M();
  m.share += (marketTarget() - m.share) * Math.min(1, dt * 0.12);
  if (m.ct > 0) {
    m.ct -= dt;
    if (m.ct <= 0) {
      m.ct = 0;
      mktLog('📢 ' + CAMP_MAP[m.camp].n + ' 끝났어요');
      m.camp = '';
    }
  }
  for (const k in m.cool) if (m.cool[k] > 0) m.cool[k] -= dt;
  if (m.sale > 0) {
    m.sale -= dt;
    if (m.sale <= 0) {
      m.sale = 0;
      if (m.share >= 0.5) m.won++;
      mktLog('🏬 똥왕국 마트의 세일이 끝났어요' + (m.share >= 0.5 ? ' · 우리 가게가 버텼어요!' : ''));
    }
  } else {
    m.next -= dt;
    if (m.next <= 0) {
      m.sale = MKT_SALE_DUR;
      m.next = rnd(MKT_SALE_GAP[0], MKT_SALE_GAP[1]);
      mktLog('🏬 똥왕국 마트 세일 시작! 손님이 그쪽으로 가요');
      SBX.banner('🏬 똥왕국 마트 세일!<br><small style="font-size:15px">' + MKT_SALE_DUR + '초 동안 손님이 줄어요. 싼값 세일로 맞서 봐요</small>', 2800);
      sfx(440, 0.25, 'square', 0.05);
    }
  }
  if (m.share > 0.85 && m.sale <= 0) m.next -= dt * 0.5;
  m.news -= dt;
  if (m.news <= 0) {
    m.news = rnd(60, 95);
    const e = pick(MKT_NEWS);
    m.share = clamp(m.share + e.d, 0.05, 0.95);
    mktLog(e.t, e.d >= 0 ? '#bbf7d0' : '#fca5a5');
  }
  if (m.share >= 0.8) m.hot += dt;
  else if (m.share < 0.7) m.hot = Math.max(0, m.hot - dt * 0.5);
  m.ht -= dt;
  if (m.ht <= 0) {
    m.ht = 5;
    m.hist.push(Math.round(m.share * 100) / 100);
    if (m.hist.length > 16) m.hist.shift();
  }
}
const sparkShare = list => (list || []).map(p => SPARK[clamp(Math.floor(p * 8), 0, 7)]).join('');
function panelMarket() {
  const m = M(), pct = Math.round(m.share * 100), pol = mktPolicy();
  const perMin = S.dealers.reduce((s, d) => s + 60 * marketSpeed() * dealerStyle(d).spd / DEALER_SPEED[d.lv - 1], 0);
  let h = note('시장에는 우리 가게와 똥왕국 마트, 두 곳뿐이에요. 손님은 값이 싸고 소문이 좋은 쪽으로 가요.');
  h += row('🏬', '시장 점유율', `우리 ${pct}% · 똥왕국 ${100 - pct}%${m.sale ? ' · 세일 중 ' + Math.ceil(m.sale) + '초' : ''}${bar(m.share, 1)}`, '');
  h += row('💹', '지금 정책: ' + pol.e + ' ' + pol.n, `값 ×${pol.price.toFixed(2)} · 상인 속도 ×${marketSpeed().toFixed(2)} · 세일 이겨 낸 횟수 ${m.won}번`, '');
  h += panelMarketLoyal();
  h += row('📅', '다음 세일', m.sale ? `지금 세일 중 · ${Math.ceil(m.sale)}초 남았어요` : `${Math.ceil(m.next)}초 뒤 똥왕국 마트가 세일을 해요`, '');
  h += row('🧾', '시장 예상', `상인이 분당 약 ${perMin.toFixed(1)}개 팔아요 · 홍보 ${m.camps}번 · 세일 ${m.sale ? '진행 중' : '없음'}`, '');
  h += '<div class="tabs2">' + MKT_POLICY.map(p => `<button data-mpol="${p.id}" class="${p.id === m.policy ? 'on' : ''}">${p.e} ${p.n}</button>`).join('') + '</div>';
  h += note(pol.d);
  h += '<h3 style="margin:10px 0 4px;font-size:15px">📢 홍보 캠페인</h3>';
  h += CAMPAIGNS.map(c => {
    const cd = m.cool[c.id] || 0, on = m.camp === c.id && m.ct > 0;
    const state = on ? `진행 중 · ${Math.ceil(m.ct)}초 남았어요` : cd > 0 ? `쉬는 중 · ${Math.ceil(cd)}초 뒤 다시 할 수 있어요` : c.d;
    return row(c.e, `${c.n} <small>${money(c.cost)}</small>`, state, btn(`data-camp="${c.id}"`, on ? '진행 중' : '시작', !on && cd <= 0 && S.money >= c.cost));
  }).join('');
  h += '<h3 style="margin:10px 0 4px;font-size:15px">📰 소식</h3>';
  h += (m.log.length ? m.log : ['아직 소식이 없어요.']).map(t => note(t)).join('');
  h += `<p style="font-size:13px;margin:6px 0">점유율 추이 <span style="letter-spacing:1px;color:#fde047">${sparkShare(m.hist)}</span></p>`;
  h += note(`점유율 80% 이상을 ${MKT_HOT_NEED}초 유지하면 '똥 시장 점령' 업적이에요. 지금 ${Math.floor(m.hot)}초`);
  return h;
}

/* ============================================================
   💩 사업 확장 ⑨ 친구 기질 · 단짝 보너스 · 기질 바꾸기 · 기질 표시
   친구마다 성격이 하나씩 있어요. 같은 기질 친구가 옆 자리에 있으면 단짝 보너스가 붙어요.
   ============================================================ */
const TRAITS = [
  { id: 'busy', e: '🐝', n: '부지런쟁이', d: '똥을 25% 더 싸요. 대신 금방 지쳐요', rate: 1.25, stay: 0.8, val: 1, pet: 1, snack: 1, gold: 1 },
  { id: 'lazy', e: '🦥', n: '느긋이', d: '똥은 15% 적게 싸지만 잘 쓰러지지 않아요', rate: 0.85, stay: 1.4, val: 1, pet: 1, snack: 1, gold: 1 },
  { id: 'glutton', e: '🍽️', n: '대식가', d: '간식 효과가 2배예요. 똥 값도 10% 올라요', rate: 1, stay: 1, val: 1.1, pet: 1, snack: 2, gold: 1 },
  { id: 'shy', e: '🙈', n: '수줍음쟁이', d: '쓰다듬기 친밀도가 2배로 올라요', rate: 0.95, stay: 1, val: 1, pet: 2, snack: 1, gold: 1 },
  { id: 'chatty', e: '🗣️', n: '수다쟁이', d: '손님에게 똥을 비싸게 팔아요 (값 +15%)', rate: 1, stay: 1, val: 1.15, pet: 1, snack: 1, gold: 1 },
  { id: 'brave', e: '💪', n: '용감이', d: '좀처럼 쓰러지지 않아요 (버티는 시간 +50%)', rate: 1, stay: 1.5, val: 1, pet: 1, snack: 1, gold: 1 },
  { id: 'lucky', e: '🍀', n: '행운아', d: '황금 똥이 3배로 잘 나와요', rate: 0.95, stay: 1, val: 1, pet: 1, snack: 1, gold: 3 }
];
const TRAIT_MAP = {};
TRAITS.forEach(t => { TRAIT_MAP[t.id] = t; });
const TRAIT_IDS = TRAITS.map(t => t.id);
const PAIR_BONUS = 0.06, PAIR_MAX = 2;
// 예전 저장에는 기질이 없어서, 자리와 종류로 정해 줘요 (항상 같은 기질이 나와요)
function traitFor(slot, kind) {
  const i = Math.max(0, FRIENDS.findIndex(f => f.id === kind));
  return TRAITS[(slot * 2 + i) % TRAITS.length].id;
}
const traitOf = fr => TRAIT_MAP[fr.tr] || TRAIT_MAP[traitFor(fr.slot, fr.t)];
function pairCount(fr) {
  const me = traitOf(fr).id;
  return S.friends.filter(o => o !== fr && Math.abs(o.slot - fr.slot) === 1 && traitOf(o).id === me).length;
}
const pairMul = fr => 1 + Math.min(PAIR_MAX, pairCount(fr)) * PAIR_BONUS;
const traitRate = fr => traitOf(fr).rate * pairMul(fr) * (evActive('fest') ? 1.5 : 1);
const traitStay = fr => traitOf(fr).stay;
const traitVal = fr => traitOf(fr).val;
const traitPet = fr => traitOf(fr).pet;
const traitSnack = fr => traitOf(fr).snack;
const traitGold = fr => traitOf(fr).gold;
function traitLabel(fr) {
  const t = traitOf(fr), pc = Math.min(PAIR_MAX, pairCount(fr));
  return `${t.e} ${t.n} · ${t.d}` + (pc ? ` · 단짝 보너스 +${Math.round(pc * PAIR_BONUS * 100)}%` : '');
}
function pairsCount() {
  return S.friends.reduce((n, f) => n + (S.friends.some(o => o.slot === f.slot + 1 && traitOf(o).id === traitOf(f).id) ? 1 : 0), 0);
}
function traitTally() {
  const t = {};
  S.friends.forEach(f => { const id = traitOf(f).id; t[id] = (t[id] || 0) + 1; });
  return t;
}
function traitTallyText() {
  const t = traitTally();
  return Object.keys(t).map(k => TRAIT_MAP[k].e + t[k]).join(' ') || '없음';
}
const rerollCost = fr => Math.round(1500 * friendMul(fr.lv));
function rerollTrait(slot) {
  const fr = friendAt(slot);
  if (!fr) return false;
  if (!pay(rerollCost(fr))) return false;
  const cur = traitOf(fr).id;
  fr.tr = pick(TRAITS.filter(t => t.id !== cur)).id;
  burst(SLOT_POS[slot].x, 2.6, SLOT_POS[slot].z, traitOf(fr).e, 6);
  SBX.toast('🎲 기질이 바뀌었어요: ' + traitOf(fr).e + ' ' + traitOf(fr).n, '#e9d5ff');
  popSfx();
  persist();
  return true;
}
// 친구 머리 위에 기질 아이콘을 달고, 쓰러진 친구에게는 💤 을 보여 줘요
const traitTags = SLOT_POS.map(p => {
  const s = emojiSprite('🐝', 0.8);
  s.visible = false;
  s.position.set(p.x + 1.1, 3.1, p.z);
  scene.add(s);
  return s;
});
const zzzTags = SLOT_POS.map(p => {
  const s = emojiSprite('💤', 1.0);
  s.visible = false;
  s.position.set(p.x - 1.3, 3.2, p.z);
  scene.add(s);
  return s;
});
function updFaintFx() {
  SLOT_POS.forEach((p, i) => {
    const fr = friendAt(i), tag = traitTags[i], zz = zzzTags[i];
    tag.visible = !!fr;
    if (fr) {
      const pc = pairCount(fr) * 0.15;
      tag.scale.set(0.8 + pc, 0.8 + pc, 1);
      const e = traitOf(fr).e;
      if (tag.userData.e !== e) {
        tag.userData.e = e;
        tag.material.map = emojiTex(e, 1);
        tag.material.needsUpdate = true;
      }
    }
    zz.visible = !!fr && !!fr.faint;
    if (zz.visible) zz.position.y = 3.2 + Math.sin(performance.now() / 260 + i) * 0.2;
  });
}

/* ============================================================
   💩 사업 확장 ⑩ 특산품 공방 · 제작 · 숙련 · 업그레이드 · 주문 · 진열
   공장에서 만든 상품을 더 비싼 특산품으로 바꿔요. 많이 만들수록 숙련도가 올라 값이 올라가요.
   ============================================================ */
const CRAFTS = [
  { id: 'pot', e: '🪴', n: '똥거름 화분', need: { compost: 3, brick: 1 }, val: 2600, time: 25, unlock: 0, d: '베란다를 꾸미기 좋아요' },
  { id: 'note', e: '📒', n: '재생 공책', need: { paperg: 2, coffee: 1 }, val: 4200, time: 40, unlock: 6000, d: '학생들이 줄 서서 사요' },
  { id: 'toy', e: '🧸', n: '똥곰 인형', need: { compost: 4, brick: 1 }, val: 3800, time: 30, unlock: 12000, d: '아이들이 좋아해요' },
  { id: 'soap', e: '🧼', n: '똥 비누', need: { compost: 2, gas: 1 }, val: 6000, time: 38, unlock: 20000, d: '향이 오래 가요' },
  { id: 'candle', e: '🕯️', n: '향기 초', need: { gas: 1, gem: 1 }, val: 9000, time: 55, unlock: 60000, d: '은은한 향이 나요' },
  { id: 'lamp', e: '💡', n: '바이오 전등', need: { gas: 2, brick: 1 }, val: 13000, time: 60, unlock: 90000, d: '전기 요금이 공짜예요' },
  { id: 'cafeset', e: '☕', n: '똥 원두 세트', need: { coffee: 2, compost: 2 }, val: 16000, time: 70, unlock: 200000, d: '고급 카페에 납품해요' },
  { id: 'perfume', e: '🧴', n: '명품 향수', need: { gas: 1, gem: 1, coffee: 1 }, val: 30000, time: 85, unlock: 300000, d: '부자들이 줄 서요' },
  { id: 'bag', e: '👜', n: '재생 가방', need: { paperg: 3, gem: 1 }, val: 26000, time: 75, unlock: 250000, d: '패션 쇼에 나가요' },
  { id: 'ring', e: '💍', n: '보석 반지', need: { gem: 2, brick: 2 }, val: 42000, time: 90, unlock: 400000, d: '보석 수집가들이 탐내요' },
  { id: 'vase', e: '🏺', n: '옛날 항아리', need: { brick: 2, compost: 2, gem: 1 }, val: 70000, time: 110, unlock: 600000, d: '박물관이 사고 싶어 해요' },
  { id: 'idol', e: '🗿', n: '똥 조각상', need: { brick: 3, gem: 1, gas: 1 }, val: 120000, time: 130, unlock: 1000000, d: '박물관에 세울 예정이에요' }
];
const CRAFT_MAP = {};
CRAFTS.forEach(c => { CRAFT_MAP[c.id] = c; });
const CRAFT_BUILD = 12000, CRAFT_AT = { x: 5.6, z: -9.6 };
const CRAFT_MASTER_STEP = 0.02, CRAFT_MASTER_MAX = 0.5, ORDER_LIFE = 200;
const CRAFT_UP = [
  { n: '숫돌 추가', cost: 15000, mul: 0.85, d: '작업 시간이 15% 줄어요' },
  { n: '전기 모터', cost: 90000, mul: 0.7, d: '작업 시간이 30% 줄어요' },
  { n: '자동 선반', cost: 400000, mul: 0.55, d: '작업 시간이 45% 줄어요' }
];
// 숙련 단계마다 보너스 돈을 줘요
const CRAFT_MILE = [
  { n: 10, r: 3000, t: '숙련 10단계' },
  { n: 30, r: 25000, t: '숙련 30단계' }
];
// 주문 종류: 기한과 보상이 달라요
const ORDER_KINDS = [
  { id: 'normal', n: '일반 주문', life: 200, mul: 2.4, cnt: [1, 1, 2] },
  { id: 'rush', n: '급한 주문', life: 90, mul: 3.2, cnt: [1] },
  { id: 'bulk', n: '대량 주문', life: 260, mul: 2.9, cnt: [3, 3, 2] }
];
const craftUnlocked = c => S.earned >= c.unlock;
const craftMul = id => 1 + Math.min(CRAFT_MASTER_MAX, (CR().mast[id] | 0) * CRAFT_MASTER_STEP);
const craftValue = id => Math.round(CRAFT_MAP[id].val * craftMul(id) * haggleMul());
const craftStock = id => CR().prod[id] | 0;
const craftNeedOk = c => Object.keys(c.need).every(k => goodStock(k) >= c.need[k]);
const craftNeedText = c => Object.keys(c.need).map(k => GMAP[k].e + ' ' + GMAP[k].n + ' ' + goodStock(k) + '/' + c.need[k]).join(' · ');
const craftTime = c => c.time * (CR().lv > 0 ? CRAFT_UP[CR().lv - 1].mul : 1);
const craftStars = id => {
  const lv = CR().mast[id] | 0;
  return lv >= 30 ? '⭐⭐⭐' : lv >= 10 ? '⭐⭐' : lv >= 1 ? '⭐' : '☆';
};
function defCraft() {
  return { built: 0, lv: 0, job: null, prod: {}, mast: {}, made: 0, sold: 0, order: null, oT: rnd(200, 300), ordersDone: 0 };
}
function mergeCraft(d) {
  const c = defCraft();
  if (!isObj(d)) return c;
  c.built = d.built ? 1 : 0;
  c.lv = clamp(countOf(d.lv), 0, CRAFT_UP.length);
  c.made = countOf(d.made);
  c.sold = countOf(d.sold);
  c.ordersDone = countOf(d.ordersDone);
  c.prod = cleanCounts(d.prod, CRAFT_MAP);
  c.mast = cleanCounts(d.mast, CRAFT_MAP);
  if (isObj(d.job) && CRAFT_MAP[d.job.id]) {
    const time = CRAFT_MAP[d.job.id].time * (c.lv > 0 ? CRAFT_UP[c.lv - 1].mul : 1);
    c.job = { id: d.job.id, left: clamp(numOr(d.job.left, time), 0.5, time), total: time };
  }
  if (isObj(d.order) && CRAFT_MAP[d.order.id]) {
    c.order = {
      id: d.order.id,
      n: clamp(countOf(d.order.n) || 1, 1, 3),
      left: clamp(numOr(d.order.left, ORDER_LIFE), 1, ORDER_LIFE),
      reward: Math.max(1, countOf(d.order.reward)),
      kind: ORDER_KINDS.some(k => k.id === d.order.kind) ? d.order.kind : 'normal'
    };
  }
  c.oT = clamp(numOr(d.oT, 240), 20, 400);
  return c;
}
// 완성한 특산품을 진열대와 창고에 넣고, 숙련 단계가 되면 보너스를 줘요
function addCrafted(id) {
  CR().prod[id] = craftStock(id) + 1;
  CR().mast[id] = (CR().mast[id] | 0) + 1;
  CR().made++;
  CRAFT_MILE.forEach(ms => {
    if (CR().mast[id] !== ms.n) return;
    S.money += ms.r;
    SBX.banner(CRAFT_MAP[id].e + ' ' + CRAFT_MAP[id].n + ' ' + ms.t + '!<br><small style="font-size:15px">보너스 ' + money(ms.r) + '</small>', 2600);
    sfx(1300, 0.25);
  });
}
function buildCraft() {
  if (CR().built) return false;
  if (!pay(CRAFT_BUILD)) return false;
  CR().built = 1;
  CR().oT = rnd(40, 70);
  coinSfx();
  burst(CRAFT_AT.x, 1.8, CRAFT_AT.z, '🔨', 6);
  SBX.banner('🏺 특산품 공방 완성!<br><small style="font-size:15px">상품을 골라 특산품을 만들고, 손님의 주문도 받아요</small>', 3000);
  persist();
  return true;
}
function buyCraftUp() {
  const c = CR();
  if (!c.built || c.lv >= CRAFT_UP.length) return false;
  const u = CRAFT_UP[c.lv];
  if (!pay(u.cost)) return false;
  c.lv++;
  coinSfx();
  burst(CRAFT_AT.x, 2.4, CRAFT_AT.z, '⚙️', 5);
  SBX.toast('🛠️ 공방 업그레이드: ' + u.n + '! ' + u.d, '#fde68a');
  persist();
  return true;
}
function startCraft(id) {
  const c = CRAFT_MAP[id];
  if (!c || !CR().built) return false;
  if (CR().job) { errSfx(); SBX.toast('공방이 이미 만들고 있어요'); return false; }
  if (!craftUnlocked(c)) { errSfx(); SBX.toast('🔒 누적 ' + money(c.unlock) + '을 벌면 만들 수 있어요'); return false; }
  if (!craftNeedOk(c)) { errSfx(); SBX.toast('재료가 부족해요. 공장에서 상품을 만들어요'); return false; }
  Object.keys(c.need).forEach(k => { for (let i = 0; i < c.need[k]; i++) takeGood(k); });
  const time = craftTime(c);
  CR().job = { id, left: time, total: time };
  popSfx();
  persist();
  return true;
}
function finishCraft(id) {
  const c = CRAFT_MAP[id];
  CR().job = null;
  addCrafted(id);
  burst(CRAFT_AT.x, 1.8, CRAFT_AT.z, c.e, 5);
  floatText(c.e + ' 완성!', '#fde68a', CRAFT_AT.x, 3.6, CRAFT_AT.z);
  SBX.toast(c.e + ' ' + c.n + ' 완성! 지금 값 ' + money(craftValue(id)), '#fde68a');
  sfx(1100, 0.18);
  checkBizAch();
}
function newCraftOrder() {
  const pool = CRAFTS.filter(craftUnlocked);
  const c = pick(pool);
  const kind = pick(ORDER_KINDS);
  const n = pick(kind.cnt);
  const fest = evActive('fest') ? 2 : 1;
  CR().order = { id: c.id, n, left: kind.life, reward: Math.round(c.val * n * kind.mul * fest), kind: kind.id };
  CR().oT = rnd(200, 300);
  SBX.toast('📜 ' + kind.n + ' 도착: ' + c.e + ' ' + c.n + ' ' + n + '개 (보상 ' + money(CR().order.reward) + ')', '#fde68a');
  sfx(780, 0.15);
}
function updCraft(dt) {
  const c = CR();
  if (!c.built) return;
  if (c.job) {
    c.job.left -= dt;
    if (c.job.left <= 0) finishCraft(c.job.id);
  }
  if (c.order) {
    c.order.left -= dt;
    if (c.order.left <= 0) {
      c.order = null;
      c.oT = rnd(200, 300);
      SBX.toast('📜 공방 주문 기한이 지나 취소됐어요', '#fca5a5');
    }
  } else {
    c.oT -= dt;
    if (c.oT <= 0) newCraftOrder();
  }
}
function deliverCraftOrder() {
  const o = CR().order;
  if (!o) return false;
  if (craftStock(o.id) < o.n) { errSfx(); SBX.toast('주문한 ' + CRAFT_MAP[o.id].n + ' ' + o.n + '개가 아직 부족해요'); return false; }
  CR().prod[o.id] -= o.n;
  CR().order = null;
  CR().oT = rnd(200, 300);
  CR().ordersDone++;
  earn(o.reward);
  coinSfx();
  burst(CRAFT_AT.x, 2.2, CRAFT_AT.z, '📦', 5);
  SBX.toast('📦 주문 납품 완료! +' + money(o.reward), '#fde047');
  checkBizAch();
  persist();
  return true;
}
function sellCraft(id, n) {
  const k = Math.min(n, craftStock(id));
  if (!(k > 0)) return 0;
  const got = craftValue(id) * k;
  CR().prod[id] -= k;
  CR().sold += k;
  earn(got);
  coinSfx();
  SBX.toast(CRAFT_MAP[id].e + ' ' + CRAFT_MAP[id].n + ' ' + k + '개 판매 · +' + money(got), '#fde047');
  persist();
  return got;
}
// 자리를 비운 동안 공방 작업도 끝나요 (주문은 기한만 줄어요)
function craftOffline(sec) {
  const c = CR();
  if (!c.built) return 0;
  let made = 0;
  if (c.job) {
    c.job.left -= sec;
    if (c.job.left <= 0) {
      const id = c.job.id;
      c.job = null;
      addCrafted(id);
      made++;
    }
  }
  if (c.order) {
    c.order.left -= sec;
    if (c.order.left <= 0) c.order = null;
  }
  return made;
}
function craftStatus() {
  const c = CR();
  if (!c.built) return '';
  if (c.job) return '🏺 ' + CRAFT_MAP[c.job.id].e + ' ' + Math.ceil(c.job.left) + '초';
  if (c.order) return '📜 주문 ' + Math.ceil(c.order.left) + '초';
  return '';
}
function panelCraft() {
  const c = CR();
  if (!c.built) {
    return note('특산품 공방에서는 가공품을 더 비싼 특산품으로 바꿔요. 만든 만큼 숙련도가 쌓여서 값이 올라가요.') +
      row('🏺', '공방 짓기', `건설비 ${money(CRAFT_BUILD)} · 지금 가진 돈 ${money(S.money)}`, btn('data-cbuild="1"', money(CRAFT_BUILD), S.money >= CRAFT_BUILD));
  }
  let h = '';
  if (c.job) {
    const j = CRAFT_MAP[c.job.id];
    h += row(j.e, '만드는 중: ' + j.n, `${Math.ceil(c.job.left)}초 남았어요${bar(c.job.total - c.job.left, c.job.total)}`, '');
  } else h += note('만들 특산품을 골라요. 재료는 공장에서 만든 상품을 써요.');
  if (c.lv < CRAFT_UP.length) {
    const u = CRAFT_UP[c.lv];
    h += row('⚙️', `다음 업그레이드: ${u.n} (${c.lv + 1}/${CRAFT_UP.length})`, u.d, btn('data-cup="1"', money(u.cost), S.money >= u.cost));
  } else h += note('⚙️ 공방 업그레이드를 모두 했어요.');
  if (c.order) {
    const j = CRAFT_MAP[c.order.id], have = craftStock(c.order.id);
    const kn = (ORDER_KINDS.find(k => k.id === c.order.kind) || ORDER_KINDS[0]).n;
    h += row('📜', `${kn}: ${j.e} ${j.n} ×${c.order.n}`, `${Math.ceil(c.order.left)}초 안에 · 보상 ${money(c.order.reward)} · 지금 ${have}개`, btn('data-corder="1"', '납품', have >= c.order.n));
  } else h += note('📜 손님의 주문이 곧 들어와요.');
  h += CRAFTS.map(x => {
    if (!craftUnlocked(x)) return row('🔒', x.n, '누적 ' + money(x.unlock) + '을 벌면 열려요', '');
    const can = !c.job && craftNeedOk(x);
    const sell = craftStock(x.id) > 0 ? btn(`data-csell="${x.id}:1"`, '1개 팔기', true) + btn(`data-csell="${x.id}:999"`, '전부', true) : '';
    const title = `${x.n} ×${craftStock(x.id)} <small>${craftStars(x.id)} · 값 ${money(craftValue(x.id))}</small>`;
    const nextM = CRAFT_MILE.find(ms => (CR().mast[x.id] | 0) < ms.n);
    const small = `${x.d} · ${craftNeedText(x)} · ${Math.round(craftTime(x))}초` + (nextM ? ` · 다음 보너스 ${nextM.n}단계` : ' · 숙련 최고!');
    return row(x.e, title, small, btn(`data-cmk="${x.id}"`, '만들기', can) + sell);
  }).join('');
  const made = CRAFTS.filter(x => (c.mast[x.id] | 0) > 0).length;
  h += note(`📚 특산품 도감 ${made}/${CRAFTS.length} · 전체 만든 수 ${c.made}개 · 판 수 ${c.sold}개 · 주문 납품 ${c.ordersDone}번`);
  return h;
}

/* ============================================================
   💩 사업 확장 ⑪ 첫날 목표 · 화살표 안내 · 축하 연출 · 팁
   처음 하는 친구도 뭘 해야 할지 알 수 있게, 목표를 순서대로 보여 주고 화면에 화살표로 가리켜요.
   ============================================================ */
const firstEmptySlotPos = () => {
  for (let i = 0; i < SLOTS; i++) if (!friendAt(i)) return SLOT_POS[i];
  return SLOT_POS[0];
};
const friendWithBox = () => {
  const f = S.friends.find(x => x.box > 0) || S.friends[0];
  return f ? SLOT_POS[f.slot] : SLOT_POS[0];
};
const GOALS = [
  { id: 'hire1', n: '첫 친구 모집하기', h: '하수구 입구의 빈 자리(➕)에서 친구를 골라요', r: 200, at: firstEmptySlotPos, ok: () => S.friends.length >= 1 },
  { id: 'coll10', n: '똥 10개 주워 모으기', h: '친구 옆 똥더미에 가서 E를 누르면 주워요', r: 150, at: friendWithBox, ok: () => S.collected >= 10 },
  { id: 'dealer1', n: '상인 고용하고 똥 20개 팔기', h: '📋 메뉴 → 🧑‍💼 상인에서 가판대를 골라요', r: 400, at: () => STALL_POS[0], ok: () => S.dealers.length >= 1 && S.sold >= 20 },
  { id: 'carry1', n: '큰 가방 1단계 사기', h: '📋 메뉴 → 🛠️ 강화에서 큰 가방을 골라요', r: 500, at: () => ({ x: 5, z: 6 }), ok: () => upLv('carry') >= 1 },
  { id: 'hire3', n: '친구 3명 모으기', h: '빈 자리를 골라 다른 친구를 모집해요', r: 1000, at: firstEmptySlotPos, ok: () => S.friends.length >= 3 },
  { id: 'feed1', n: '친구에게 간식 주기', h: '📋 메뉴 → 🍌 돌보기에서 간식을 사서 친구에게 줘요', r: 800, at: friendWithBox, ok: () => B().st.fed >= 1 },
  { id: 'pet1', n: '친구 쓰다듬기', h: '친구 왼쪽에 서서 E를 누르면 쓰다듬을 수 있어요', r: 600, at: friendWithBox, ok: () => B().st.pet >= 1 },
  { id: 'fac1', n: '공장에서 상품 1개 만들기', h: '시장 뒤 🏭 공장에서 똥을 골라 상품으로 만들어요', r: 2500, at: () => ({ x: FACTORY.x, z: FACTORY.z + 2.4 }), ok: () => B().st.made >= 1 },
  { id: 'farm1', n: '텃밭에서 작물 수확하기', h: '아래쪽 밭에서 🌱 심고, 💧 물 주고, 익으면 🧺 수확해요', r: 3000, at: () => PLOT_POS[0], ok: () => L().st.harvest >= 1 },
  { id: 'earn10k', n: '돈 1만 달러 벌기', h: '상인과 상품 판매로 누적 $10,000을 벌어요', r: 1500, at: () => STALL_POS[0], ok: () => S.earned >= 10000 },
  { id: 'mkt1', n: '똥왕국 마트 손님 뺏기 (점유율 60%)', h: '📋 메뉴 → 🏬 마트에서 가격 정책을 골라요', r: 6000, at: () => RIVAL_AT, ok: () => M().share >= 0.6 },
  { id: 'craft1', n: '공방 짓고 특산품 만들기', h: '시장 옆 🏺 공방에서 건설비 $12,000로 지어요', r: 9000, at: () => CRAFT_AT, ok: () => CR().made >= 1 },
  { id: 'mkt2', n: '똥 시장 점령 (점유율 80%)', h: '싼값 세일과 홍보 캠페인으로 손님을 모아요', r: 20000, at: () => RIVAL_AT, ok: () => M().share >= 0.8 },
  { id: 'car', n: '파란 슈퍼카 사기', h: '돈을 $1,000,000 모으면 전시장에서 살 수 있어요', r: 0, at: () => ({ x: 0, z: -11.8 }), ok: () => !!S.car }
];
GOALS.splice(GOALS.length - 1, 0,
  { id: 'dealer3', n: '상인 3명 고용하기', h: '가판대 여러 곳에 상인을 고용해요. 상인마다 스타일이 달라요', r: 5000, at: () => STALL_POS[2], ok: () => S.dealers.length >= 3 },
  { id: 'lv3', n: '친구 한 명을 Lv.3으로 키우기', h: '📋 메뉴 → 🧒 친구에서 ⭐ 강화 버튼을 눌러요', r: 3000, at: friendWithBox, ok: () => S.friends.some(f => f.lv >= 3) },
  { id: 'trait4', n: '서로 다른 기질 친구 4종 모으기', h: '🎲 버튼으로 기질을 바꾸거나 다른 친구를 모집해요', r: 6000, at: firstEmptySlotPos, ok: () => Object.keys(traitTally()).length >= 4 },
  { id: 'camp1', n: '홍보 캠페인 한 번 하기', h: '📋 메뉴 → 🏬 마트에서 📰 전단지를 돌려 봐요', r: 2000, at: () => RIVAL_AT, ok: () => M().camps >= 1 },
  { id: 'cmas', n: '특산품 숙련 10단계 달성', h: '같은 특산품을 10번 만들면 숙련도가 올라요', r: 8000, at: () => CRAFT_AT, ok: () => Object.keys(CR().mast).some(k => (CR().mast[k] | 0) >= 10) }
);
const GOAL_CHEERS = ['🎉', '🥳', '🎊', '✨'];
let goalT = 1;
function curGoal() { return GOALS.find(g => !S.goals[g.id]) || null; }
function cleanGoals(d) {
  const o = {};
  if (isObj(d)) GOALS.forEach(g => { if (d[g.id]) o[g.id] = 1; });
  return o;
}
function updGoals(dt) {
  goalT -= dt;
  if (goalT > 0) return;
  goalT = 1;
  const g = GOALS.find(x => !S.goals[x.id] && x.ok());
  if (!g) return;
  S.goals[g.id] = 1;
  if (g.r) { S.money += g.r; coinSfx(); }
  sfx(1200, 0.2);
  burst(P.x, 2.8, P.z, pick(GOAL_CHEERS), 8);
  announce('🎯 목표 달성!<br><small style="font-size:15px">' + g.n + (g.r ? ' · +' + money(g.r) : '') + '</small>', 2600);
  persist();
}
function panelGoal() {
  const cur = curGoal(), done = GOALS.filter(g => S.goals[g.id]).length;
  let h = note(`처음 하는 분을 위한 목표예요. 순서대로 하면 슈퍼카까지 갈 수 있어요. 달성 ${done}/${GOALS.length}`);
  h += row('🎁', '오늘의 선물', giftReady() ? `받으면 ${money(giftValue())} · 하루에 한 번 받을 수 있어요` : '오늘은 이미 받았어요. 내일 또 오세요', btn('data-gift="1"', '받기', giftReady()));
  h += GOALS.map(g => {
    const got = !!S.goals[g.id], isCur = !!cur && cur.id === g.id;
    const mark = got ? '✅' : isCur ? '👉' : '⬜';
    const small = got ? '달성했어요!' : g.h + (isCur ? ' · 🔻 화살표가 가리키는 곳이에요' : '') + (g.r ? ' · 보상 ' + money(g.r) : '') + goalProgText(g);
    return `<div class="rw" style="${isCur ? 'outline:2px solid #fde047;' : ''}"><div class="em">${mark}</div><div class="tx"><b>${g.n}</b><small>${small}</small></div></div>`;
  }).join('');
  return h;
}
const goalArrow = emojiSprite('🔻', 1.2);
goalArrow.visible = false;
scene.add(goalArrow);
function updGoalArrow() {
  const g = curGoal();
  const pos = g && g.at ? g.at() : null;
  goalArrow.visible = !!pos && !UI.cur;
  if (pos) goalArrow.position.set(pos.x, 3.6 + Math.sin(performance.now() / 300) * 0.25, pos.z);
}
const TIPS = [
  '💡 같은 기질 친구가 옆 자리에 있으면 단짝 보너스를 받아요.',
  '💡 공장에서 만든 상품은 공방 재료가 돼요. 똥 → 상품 → 특산품 순서예요.',
  '💡 점유율이 높으면 상인이 더 빨리 팔아요. 싼값 세일로 손님을 모아 봐요.',
  '💡 똥왕국 마트 세일 중에는 점유율이 떨어져요. 홍보 캠페인으로 버텨 봐요.',
  '💡 쓰러진 친구는 🦶으로 깨워요. 간식을 주면 바로 벌떡 일어나요.',
  '💡 주문에는 기한이 있어요. 재료가 모자라면 공장에서 먼저 상품을 만들어요.',
  '💡 기질은 🎲 버튼으로 바꿀 수 있어요. 친구 레벨이 높을수록 돈이 더 들어요.',
  '💡 공방 숙련도가 10, 30단계가 되면 보너스 돈을 받아요.',
  '💡 똥 축제가 열리면 친구 생산이 늘고 공방 주문 보상이 2배예요.',
  '💡 목표 화살표(🔻)를 따라가면 다음 할 일을 바로 알 수 있어요.',
  '💡 상인마다 스타일이 달라요. ⚡ 빠른 손은 빨리, 🧐 깐깐한 손은 비싸게 팔아요.',
  '💡 환생하면 도감·업적·공방 숙련도와 목표는 그대로 남아요.'
];
let tipT = 90, tipI = 0;
function updTips(dt) {
  tipT -= dt;
  if (tipT > 0) return;
  tipT = 90;
  if ($('story').style.display === 'flex') return;
  SBX.toast(TIPS[tipI % TIPS.length], '#e0f2fe');
  tipI++;
}

/* ============================================================
   💩 사업 확장 ⑫ 상인 스타일 · 축제 이벤트 · 주문 종류
   ============================================================ */
const DEALER_STYLES = [
  { id: 'steady', e: '🙂', n: '평범한 손', spd: 1, price: 1, d: '무난하게 팔아요' },
  { id: 'fast', e: '⚡', n: '빠른 손', spd: 1.12, price: 0.95, d: '빨리 팔지만 값을 조금 깎아요' },
  { id: 'pricey', e: '🧐', n: '깐깐한 손', spd: 0.9, price: 1.12, d: '천천히 팔지만 값을 잘 받아요' }
];
const dealerStyle = d => DEALER_STYLES[d.stall % DEALER_STYLES.length];
EVENTS.push({ id: 'fest', n: '🎪 똥 축제!', d: '60초 동안 친구가 더 많이 싸고, 주문 보상과 손님이 늘어요', dur: 60 });
const FEST_LIGHTS = [];
for (let i = 0; i < 10; i++) {
  const col = [0xef4444, 0xfde047, 0x22c55e, 0x3b82f6, 0xa855f7][i % 5];
  FEST_LIGHTS.push(mk(BOX, col, 0.9, 0.9, 0.9, 13.5, 4.8 + Math.sin(i * 0.9) * 0.15, -15 + i * 2.6));
}
FEST_LIGHTS.forEach(m => { m.visible = false; });

/* ============================================================
   💩 사업 확장 ⑬ 새 업적 · 패널 연결 · 월드 오브젝트 · 화면
   ============================================================ */
BIZ_ACHS.push(
  { id: 'mk1', e: '🏬', n: '동네 마트 점장', d: '점유율 80% 이상 달성', get: () => (M().share >= 0.8 ? 1 : 0), v: 1, r: 4000 },
  { id: 'mk2', e: '👑', n: '똥 시장 점령', d: `점유율 80% 이상을 ${MKT_HOT_NEED}초 유지`, get: () => Math.floor(M().hot), v: MKT_HOT_NEED, r: 60000 },
  { id: 'mk3', e: '🏷️', n: '세일 전쟁 승리', d: '똥왕국 세일이 끝날 때 점유율 50% 이상을 3번', get: () => M().won, v: 3, r: 9000 },
  { id: 'camp5', e: '📢', n: '홍보왕', d: '홍보 캠페인 5번 하기', get: () => M().camps, v: 5, r: 12000 },
  { id: 'pair2', e: '🤝', n: '단짝 삼총사', d: '같은 기질끼리 단짝 2쌍 만들기', get: () => pairsCount(), v: 2, r: 15000 },
  { id: 'trait4', e: '🌈', n: '다채로운 하수구', d: '서로 다른 기질 친구 4종 모으기', get: () => Object.keys(traitTally()).length, v: 4, r: 8000 },
  { id: 'cr10', e: '🏺', n: '특산품 장인', d: '특산품 10개 만들기', get: () => CR().made, v: 10, r: 4000 },
  { id: 'cr100', e: '🏆', n: '특산품 명장', d: '특산품 100개 만들기', get: () => CR().made, v: 100, r: 60000 },
  { id: 'cuplv', e: '⚙️', n: '공방 장인', d: '공방 업그레이드 3단계 모두 사기', get: () => CR().lv, v: CRAFT_UP.length, r: 25000 },
  { id: 'ord5', e: '📦', n: '주문 달인', d: '공방 주문 5번 납품', get: () => CR().ordersDone, v: 5, r: 20000 },
  { id: 'goal8', e: '🎯', n: '목표 척척박사', d: '첫날 목표 8개 달성', get: () => GOALS.filter(g => S.goals[g.id]).length, v: 8, r: 3000 }
);
TABS.splice(TABS.length - 1, 0, ['market', '🏬 마트'], ['craft', '🏺 공방'], ['goal', '🎯 목표']);
BIZ_PANELS.market = panelMarket;
BIZ_PANELS.craft = panelCraft;
BIZ_PANELS.goal = panelGoal;
function bindExt(q) {
  q('[data-mpol]', b => { b.onclick = () => { setPolicy(b.dataset.mpol); renderPanel(); }; });
  q('[data-camp]', b => { b.onclick = () => { startCampaign(b.dataset.camp); renderPanel(); }; });
  q('[data-cbuild]', b => { b.onclick = () => { buildCraft(); renderPanel(); }; });
  q('[data-cup]', b => { b.onclick = () => { buyCraftUp(); renderPanel(); }; });
  q('[data-cmk]', b => { b.onclick = () => { startCraft(b.dataset.cmk); renderPanel(); }; });
  q('[data-csell]', b => { b.onclick = () => { const a = b.dataset.csell.split(':'); sellCraft(a[0], +a[1]); renderPanel(); }; });
  q('[data-corder]', b => { b.onclick = () => { deliverCraftOrder(); renderPanel(); }; });
  q('[data-trr]', b => { b.onclick = () => { rerollTrait(+b.dataset.trr); renderPanel(); }; });
  q('[data-gift]', b => { b.onclick = () => { claimGift(); renderPanel(); }; });
  bindFin(q);
}
function extActions(test) {
  const c = CR();
  if (c.built && c.order && craftStock(c.order.id) >= c.order.n) test(CRAFT_AT.x, CRAFT_AT.z + 2.2, 2.8, { t: 'extdeliver', label: '📦 주문 납품하기(E)' });
  else test(CRAFT_AT.x, CRAFT_AT.z + 2.2, 2.8, { t: 'extopen', tab: 'craft', label: c.built ? '🏺 공방 열기(E)' : '🔒 공방 짓기(E)' });
  test(RIVAL_AT.x - 2.2, RIVAL_AT.z, 2.8, { t: 'extopen', tab: 'market', label: '🏬 마트 가격 정책(E)' });
  finActions(test);
  opsActions(test);
}
function extInteract(a) {
  if (a.t === 'extopen') openPanel(a.tab);
  else if (a.t === 'extdeliver') deliverCraftOrder();
  else if (a.t === 'extclean') cleanHouse(a.house);
}
const rivalView = (function () {
  const g = new T.Group();
  g.position.set(RIVAL_AT.x, 0, RIVAL_AT.z);
  scene.add(g);
  mk(BOX, 0xf97316, 2.6, 2.2, 2.0, 0, 1.1, 0, g);
  mk(BOX, 0xfde047, 3.0, 0.3, 2.4, 0, 2.4, 0, g);
  const sign = textSprite('🏬 똥왕국 마트', '#fdba74', 2.8);
  sign.position.set(0, 3.4, 0);
  g.add(sign);
  const share = textSprite('', '#fff', 3);
  share.position.set(0, 4.2, 0);
  g.add(share);
  const news = textSprite('', '#fff', 2.4);
  news.position.set(0, 5.0, 0);
  g.add(news);
  return { g, sign, share, news, last: -1, lastSale: '', lastNews: '' };
})();
const craftView = (function () {
  const g = new T.Group();
  g.position.set(CRAFT_AT.x, 0, CRAFT_AT.z);
  scene.add(g);
  mk(BOX, 0x92400e, 2.8, 1.0, 1.4, 0, 0.5, 0, g);
  mk(BOX, 0xb45309, 3.0, 0.2, 1.6, 0, 1.1, 0, g);
  mk(BOX, 0x78350f, 0.2, 2.4, 2.6, -1.6, 2.2, 0, g);
  const sign = textSprite('🏺 공방', '#fde68a', 2.6);
  sign.position.set(0, 3.0, 0);
  g.add(sign);
  const hammer = emojiSprite('🔨', 1.0);
  hammer.position.set(0.9, 2.0, 0);
  hammer.visible = false;
  g.add(hammer);
  const lock = emojiSprite('🔒', 1.1);
  lock.position.set(-0.9, 2.0, 0);
  g.add(lock);
  const shelf = [0, 1, 2].map(i => {
    const s = emojiSprite('🪴', 0.9);
    s.visible = false;
    s.position.set(-1.6 + 0.02, 2.4 + i * 0.7 - 0.7, -0.9 + i * 0.9);
    g.add(s);
    return s;
  });
  return { g, sign, hammer, lock, shelf, last: '' };
})();
const extChips = document.createElement('div');
extChips.innerHTML = '<div class="chip" id="hMkt" style="left:10px;top:192px;display:none"></div>' +
  '<div class="chip" id="hGoal" style="left:50%;top:46px;transform:translateX(-50%);max-width:88vw;text-align:center;font-size:13px;line-height:1.35;pointer-events:auto;cursor:pointer;display:none"></div>';
document.body.appendChild(extChips);
$('hGoal').onclick = () => openPanel('goal');
function shelfUpdate() {
  const list = CRAFTS.filter(c => craftStock(c.id) > 0).slice(0, craftView.shelf.length);
  craftView.shelf.forEach((s, i) => {
    const c = list[i];
    s.visible = !!c;
    if (c && s.userData.e !== c.e) {
      s.userData.e = c.e;
      s.material.map = emojiTex(c.e, 1);
      s.material.needsUpdate = true;
    }
  });
}
function extViews() {
  const g = curGoal(), gc = $('hGoal');
  if (g) {
    const done = GOALS.filter(x => S.goals[x.id]).length;
    gc.style.display = 'block';
    gc.innerHTML = `🎯 목표 ${done + 1}/${GOALS.length} · <b>${g.n}</b><br><small style="opacity:.9">💡 ${g.h}</small>`;
  } else gc.style.display = 'none';
  const m = M(), pct = Math.round(m.share * 100), mc = $('hMkt');
  mc.style.display = 'block';
  mc.textContent = '🏬 점유율 ' + pct + '%' + (m.sale ? ' · 세일 중!' : '') + (campActive() ? ' · 📢 홍보 중' : '');
  mc.style.color = m.sale ? '#fca5a5' : pct >= 50 ? '#bbf7d0' : '#fff';
  if (rivalView.last !== pct) {
    rivalView.last = pct;
    rivalView.share.userData.set('우리 ' + pct + '% : 똥왕국 ' + (100 - pct) + '%', pct >= 50 ? '#bbf7d0' : '#fca5a5');
  }
  const sale = m.sale ? '🏬 세일 중!' : '🏬 똥왕국 마트';
  if (rivalView.lastSale !== sale) {
    rivalView.lastSale = sale;
    rivalView.sign.userData.set(sale, m.sale ? '#fca5a5' : '#fdba74');
  }
  const news = m.log[0] ? m.log[0].slice(0, 22) : '소식 없음';
  if (rivalView.lastNews !== news) {
    rivalView.lastNews = news;
    rivalView.news.userData.set(news, '#e2e8f0');
  }
  const c = CR();
  craftView.lock.visible = !c.built;
  craftView.hammer.visible = !!c.job;
  const label = c.built ? (c.job ? '🏺 만드는 중' : '🏺 특산품 공방') : '🏺 공방 짓기 ' + money(CRAFT_BUILD);
  if (craftView.last !== label) {
    craftView.last = label;
    craftView.sign.userData.set(label, '#fde68a');
  }
  shelfUpdate();
  const fest = evActive('fest');
  FEST_LIGHTS.forEach(v => { v.visible = fest; });
  updGoalArrow();
  opsViews();
  finViews();
}
function extStep(dt) {
  updMarket(dt);
  updCraft(dt);
  updGoals(dt);
  updTips(dt);
  updFaintFx();
  loyalStep(dt);
  loyalTierWatch();
  festWatch();
  shelfAutoSell(dt);
  luckySparkle(dt);
  boardUpdate();
  festConfetti(dt);
  craftPctUpdate();
  rivalPulse();
  allGoalsCheck();
  finStep(dt);
}

/* ============================================================
   💩 사업 확장 ⑭ 단골 손님 · 기질 도감 · 주문 게시판 · 오늘의 선물 · 목표 진행도
   ============================================================ */
const LOYAL_TIERS = [
  { need: 0, n: '새 손님', bonus: 0 },
  { need: 40, n: '동네 단골', bonus: 0.03 },
  { need: 150, n: '우리 집 단골', bonus: 0.06 },
  { need: 400, n: '똥 마니아', bonus: 0.1 },
  { need: 1000, n: '전설의 단골', bonus: 0.15 }
];
const loyalTier = () => {
  let t = 0;
  LOYAL_TIERS.forEach((x, i) => { if (M().loyal >= x.need) t = i; });
  return t;
};
const loyalMul = () => 1 + LOYAL_TIERS[loyalTier()].bonus;
// 가게 점유율이 높을수록 단골이 빨리 쌓여요
function loyalStep(dt) {
  M().loyal += dt * M().share * 0.6;
}
// 진열대 자동 판매: 공방 전기 모터 이상이면, 가장 많이 쌓인 특산품을 조금 싸게 팔아 줘요
let shelfSellT = 45;
function shelfAutoSell(dt) {
  if (CR().lv < 2 || !CR().built) return;
  shelfSellT -= dt;
  if (shelfSellT > 0) return;
  shelfSellT = 45;
  const best = CRAFTS.filter(c => craftStock(c.id) > 0).sort((a, b) => craftStock(b.id) - craftStock(a.id))[0];
  if (!best) return;
  const got = Math.round(craftValue(best.id) * 0.9);
  CR().prod[best.id]--;
  CR().sold++;
  earn(got);
  floatText('🛍️ +' + money(got), '#fde047', CRAFT_AT.x, 3.8, CRAFT_AT.z);
}
function panelMarketLoyal() {
  const t = loyalTier(), nx = LOYAL_TIERS[t + 1];
  return row('🧑‍🤝‍🧑', '단골 손님 · ' + LOYAL_TIERS[t].n, `판매 값 +${Math.round(LOYAL_TIERS[t].bonus * 100)}% · 단골 ${Math.floor(M().loyal)}점${nx ? ' (다음 ' + nx.n + ' ' + nx.need + '점)' : ' (최고 단계!)'}`, '', '') +
    (nx ? bar(M().loyal - LOYAL_TIERS[t].need, nx.need - LOYAL_TIERS[t].need) : '');
}
function panelTrait() {
  const tally = traitTally();
  let h = note('친구의 기질은 똥을 싸는 방식과 간식·쓰다듬기 효과를 바꿔요. 같은 기질이 옆 자리에 있으면 단짝 보너스가 붙어요.');
  h += TRAITS.map(t => {
    const n = tally[t.id] || 0;
    const fx = [t.rate !== 1 ? `똥 ×${t.rate}` : '', t.stay !== 1 ? `버티기 ×${t.stay}` : '', t.val !== 1 ? `값 ×${t.val}` : '', t.pet !== 1 ? `쓰다듬기 ×${t.pet}` : '', t.snack !== 1 ? `간식 ×${t.snack}` : '', t.gold !== 1 ? `황금 똥 ×${t.gold}` : ''].filter(Boolean).join(' · ');
    return row(t.e, `${t.n} <small>${n ? '지금 ' + n + '명' : '없음'}</small>`, `${t.d}<br>${fx || '기본 효과'}`, '');
  }).join('');
  h += note(`단짝 보너스: 같은 기질이 옆에 한 명 있으면 똥 생산 +${Math.round(PAIR_BONUS * 100)}%, 두 명이면 +${Math.round(PAIR_BONUS * PAIR_MAX * 100)}%`);
  h += note(`지금 단짝 ${pairsCount()}쌍 · 자리를 옮길 수는 없어요. 기질을 🎲으로 바꾸거나 새 친구를 옆에 모집해요.`);
  return h;
}
const GIFT_BASE = 500;
const giftReady = () => S.gift !== today();
const giftValue = () => Math.round(GIFT_BASE * (1 + S.prestige) + S.earned * 0.01);
function claimGift() {
  if (!giftReady()) return false;
  const r = giftValue();
  S.money += r;
  S.gift = today();
  coinSfx();
  burst(P.x, 2.6, P.z, '🎁', 6);
  SBX.toast('🎁 오늘의 선물 +' + money(r), '#fde047');
  persist();
  return true;
}
// 목표 진행도: 목표마다 지금 숫자와 목표 숫자를 보여 줘요
const GOAL_PROG = {
  coll10: [() => S.collected, 10],
  dealer1: [() => S.sold, 20],
  carry1: [() => upLv('carry'), 1],
  hire3: [() => S.friends.length, 3],
  earn10k: [() => S.earned, 10000],
  fac1: [() => B().st.made, 1],
  farm1: [() => L().st.harvest, 1],
  mkt1: [() => Math.round(M().share * 100), 60],
  mkt2: [() => Math.round(M().share * 100), 80],
  craft1: [() => CR().made, 1],
  dealer3: [() => S.dealers.length, 3],
  lv3: [() => Math.max(0, ...S.friends.map(f => f.lv)), 3],
  trait4: [() => Object.keys(traitTally()).length, 4],
  camp1: [() => M().camps, 1],
  cmas: [() => Math.max(0, ...Object.values(CR().mast)), 10],
  car: [() => S.money, CAR_PRICE],
  feed1: [() => B().st.fed, 1],
  pet1: [() => B().st.pet, 1],
  hire1: [() => S.friends.length, 1]
};
function goalProgText(g) {
  const p = GOAL_PROG[g.id];
  if (!p) return '';
  const cur = Math.min(p[0](), p[1]);
  return ` · 진행 ${fmt(cur)}/${fmt(p[1])}${bar(cur, p[1])}`;
}
// 공방 주문 게시판: 공방 위에 지금 주문을 보여 줘요
const craftBoard = (function () {
  const sp = textSprite('', '#fde68a', 2.6);
  sp.position.set(CRAFT_AT.x, 4.1, CRAFT_AT.z);
  sp.visible = false;
  scene.add(sp);
  return { sp, last: '' };
})();
function boardUpdate() {
  const o = CR().order;
  craftBoard.sp.visible = !!(CR().built && o);
  if (!o) return;
  const txt = '📜 ' + CRAFT_MAP[o.id].e + ' ×' + o.n + ' · ' + Math.ceil(o.left) + '초';
  if (craftBoard.last !== txt) {
    craftBoard.last = txt;
    craftBoard.sp.userData.set(txt, '#fde68a');
  }
}
// 행운아 친구는 가끔 반짝여요
let sparkT = 0;
function luckySparkle(dt) {
  sparkT -= dt;
  if (sparkT > 0) return;
  sparkT = 3;
  S.friends.forEach(fr => {
    if (traitOf(fr).id !== 'lucky' || fr.faint) return;
    floatText('✨', '#fde047', SLOT_POS[fr.slot].x, 3.0, SLOT_POS[fr.slot].z);
  });
}
TABS.splice(TABS.length - 1, 0, ['trait', '🧬 기질']);
BIZ_PANELS.trait = panelTrait;

/* ============================================================
   💩 사업 확장 ⑮ 축제 연출 · 공방 진행 표시 · 첫날 목표 완주 축하 · 특산품 장인 업적
   ============================================================ */
// 축제 중에는 색종이가 떨어져요 (화면 연출)
let confettiT = 0;
function festConfetti(dt) {
  if (!evActive('fest')) return;
  confettiT -= dt;
  if (confettiT > 0) return;
  confettiT = 0.45;
  const i = Math.floor(Math.random() * FEST_LIGHTS.length);
  const b = FEST_LIGHTS[i];
  burst(b.position.x + rnd(-0.6, 0.6), b.position.y, b.position.z, pick(['🎉', '🎊', '✨', '🎈']), 1);
}
// 공방이 만드는 중이면 작업대 위에 퍼센트를 보여 줘요
const craftPct = (function () {
  const sp = textSprite('', '#fff', 2.2);
  sp.position.set(CRAFT_AT.x, 3.8, CRAFT_AT.z);
  sp.visible = false;
  scene.add(sp);
  return { sp, last: '' };
})();
function craftPctUpdate() {
  const j = CR().job;
  craftPct.sp.visible = !!j;
  if (!j) return;
  const txt = '🔨 ' + Math.round((1 - j.left / j.total) * 100) + '%';
  if (craftPct.last !== txt) {
    craftPct.last = txt;
    craftPct.sp.userData.set(txt, '#bbf7d0');
  }
}
// 싼값 세일 중에는 손님이 조금 더 자주 와요 (정책이 보이는 연출)
const lowSpawnBoost = () => (M().policy === 'low' && M().sale > 0 && customers.length < 6 && Math.random() < 0.35);
function rivalPulse() {
  const hot = M().sale > 0;
  const k = hot ? 1 + Math.sin(performance.now() / 180) * 0.05 : 1;
  rivalView.g.scale.set(k, k, k);
}
// 첫날 목표를 모두 채우면 한 번 축하해요
function allGoalsCheck() {
  if (S.goals._all || GOALS.some(g => !S.goals[g.id])) return;
  S.goals._all = 1;
  S.money += 30000;
  coinSfx();
  SBX.banner('🏆 첫날 목표 전부 달성!<br><small style="font-size:15px">보너스 $30,000 · 이제 똥 장사 전문가예요!</small>', 4200);
  burst(P.x, 3.2, P.z, '🏆', 10);
  persist();
}
const CRAFT_MASTER_ACHS = CRAFTS.map(c => ({ id: 'cm_' + c.id, e: c.e, n: c.n + ' 장인', d: c.n + ' 숙련 10단계', get: () => CR().mast[c.id] | 0, v: 10, r: 2500 }));
BIZ_ACHS.push(...CRAFT_MASTER_ACHS);
BIZ_ACHS.push(
  { id: 'loyal2', e: '🧑‍🤝‍🧑', n: '우리 집 단골', d: '단골 손님 2단계 되기', get: () => loyalTier(), v: 2, r: 5000 },
  { id: 'loyal4', e: '👑', n: '전설의 단골', d: '단골 손님 최고 단계 되기', get: () => loyalTier(), v: 4, r: 50000 }
);
GOALS.splice(GOALS.length - 1, 0,
  { id: 'loyal2g', n: '우리 집 단골 되기', h: '점유율을 높게 유지하면 단골이 쌓여요', r: 7000, at: () => RIVAL_AT, ok: () => loyalTier() >= 2 },
  { id: 'gift1', n: '오늘의 선물 받기', h: '📋 메뉴 → 📋 목표 맨 위의 🎁 받기 버튼을 눌러요', r: 0, at: () => ({ x: -5, z: 10 }), ok: () => S.gift === today() },
  { id: 'shelf3', n: '진열대에 특산품 3종 올리기', h: '공방에서 서로 다른 특산품을 3가지 만들어 두세요', r: 9000, at: () => CRAFT_AT, ok: () => CRAFTS.filter(c => craftStock(c.id) > 0).length >= 3 }
);
const EXTRA_NEWS = [
  { t: '🧁 똥왕국 마트에 디저트 코너가 생겼어요', d: -0.04 },
  { t: '🎤 우리 가게 노래자랑 대회가 열렸어요!', d: 0.05 },
  { t: '🧯 똥왕국 마트에서 작은 불이 났대요 (금방 꺼졌어요)', d: 0.02 },
  { t: '🧴 똥왕국 마트가 똥 향수 샘플을 나눠 줬어요', d: -0.03 },
  { t: '🎶 우리 가게 앞에서 버스킹 공연이 열렸어요', d: 0.03 },
  { t: '🚧 똥왕국 마트 앞 도로 공사로 길이 막혔어요', d: -0.02 }
];
MKT_NEWS.push(...EXTRA_NEWS);
TIPS.push(
  '💡 단골 손님은 점유율이 높을 때 쌓여요. 단골 단계마다 판매 값이 올라가요.',
  '💡 공방 주문은 종류마다 기한과 보상이 달라요. 급한 주문은 보상이 가장 커요.',
  '💡 🎁 오늘의 선물은 하루에 한 번이에요. 목표 메뉴 맨 위에서 받아요.',
  '💡 목표 칸의 진행도(막대)를 보면 얼마나 남았는지 알 수 있어요.',
  '💡 공방 전기 모터를 사면 진열대에 쌓인 특산품이 자동으로 조금씩 팔려요.',
  '💡 첫날 목표를 모두 달성하면 축하 보너스가 있어요.',
  '💡 똥왕국 마트의 점유율이 너무 높으면 똥왕국도 세일을 더 자주 열어요.',
  '💡 재생 가방처럼 비싼 특산품은 재료가 많이 들지만 값도 아주 비싸요.',
  '💡 기질 아이콘이 커지면 단짝 보너스를 받고 있다는 뜻이에요.',
  '💡 친구가 💤 을 달고 있으면 쓰러진 거예요. 🦶으로 깨워 주세요.',
  '💡 똥을 많이 싸는 친구는 창고 로봇 🤖 강화와 궁합이 좋아요.'
);
// 단골 단계가 오르면 알려 줘요
let loyalTierSeen = 0;
function loyalTierWatch() {
  const t = loyalTier();
  if (t <= loyalTierSeen) return;
  loyalTierSeen = t;
  const x = LOYAL_TIERS[t];
  SBX.banner('🧑‍🤝‍🧑 단골 승격: ' + x.n + '!<br><small style="font-size:15px">판매 값 +' + Math.round(x.bonus * 100) + '%</small>', 2600);
  mktLog('🧑‍🤝‍🧑 손님들이 "' + x.n + '"이 됐어요', '#bbf7d0');
  sfx(960, 0.2);
}
// 축제가 끝나면 시장에도 알려요
let festWasOn = false;
function festWatch() {
  const on = evActive('fest');
  if (festWasOn && !on) mktLog('🎪 똥 축제가 끝났어요. 다음 축제도 기대해요!', '#fde68a');
  festWasOn = on;
}
BIZ_ACHS.push(
  { id: 'camp10', e: '📣', n: '광고 장인', d: '홍보 캠페인 10번 하기', get: () => M().camps, v: 10, r: 20000 },
  { id: 'shelf6', e: '🛍️', n: '진열대 가득', d: '특산품 6종을 진열대에 올리기', get: () => CRAFTS.filter(c => craftStock(c.id) > 0).length, v: 6, r: 15000 }
);
TIPS.push(
  '💡 단골이 오르면 손님들이 "승격"을 알려 줘요. 단골이 많을수록 판매 값이 올라요.',
  '💡 축제가 끝나면 똥왕국 마트 소식판에서 확인할 수 있어요.'
);
// 메뉴 탭이 22개라서, 폰 가로 화면(낮은 화면)에서는 탭을 한 줄로 가로로 넘겨 보게 해요
/* ============================================================
   💩 운영 관리 ① 상수 · 저장 · 계산 (냄새, 세금, 장부, 환기 팬)
   ============================================================ */
const OPS = {
  AUDIT_EVERY: 240,
  STINK_RATE: 0.012,
  STINK_WARN: 55,
  STINK_COMPLAIN: 75,
  COMPLAIN_EVERY: 40,
  DIRTY_LIMIT: 75,
  DIRTY_MOOD: 15,
  SPRAY_COST: 400,
  SPRAY_MAX: 10,
  SPRAY_DROP: 30,
  MOOD_START: 80,
  FINE_BASE: 500,
  INTEREST: 0.1,
  BOOKS: [
    { n: '장부 없음', rate: 0.08, cost: 0, d: '세금 8%를 내요' },
    { n: '간이 장부', rate: 0.05, cost: 3000, d: '세금이 5%로 줄어요' },
    { n: '전문 회계사', rate: 0.03, cost: 30000, d: '세금이 3%로 줄어요' }
  ],
  FANS: [
    { n: '환기 팬 1단', cost: 2500, pull: 0.5 },
    { n: '환기 팬 2단', cost: 12000, pull: 0.9 },
    { n: '환기 팬 3단', cost: 60000, pull: 1.5 }
  ]
};
const OPS_AT = { x: -4.6, z: -6.8 };
const NEWS_MAX = 12;
const STINK_NAMES = ['🌸 상쾌해요', '🙂 살짝 냄새나요', '😖 냄새가 심해요', '🤬 이웃이 폭발 직전!'];
const COMPLAINTS = ['냄새 좀 어떻게 해 주세요!', '창문을 열 수가 없어요…', '빨래에 똥내가 배었어요!', '손님들이 다 도망가요!', '여기 파리가 너무 많아요!'];

// 저장 기본값: 함수 안에서 다른 const 를 쓰지 않아요 (defSave 가 파일 맨 위에서 먼저 불리기 때문)
function defOps() {
  return { stink: 0, fan: 0, spray: 0, mood: {}, dirty: {}, due: 0, income: 0, audit: 240, books: 0, last: null, cw: 40, log: [] };
}
function mergeOps(d) {
  const o = defOps();
  if (!isObj(d)) return o;
  o.stink = clamp(numOr(d.stink, 0), 0, 100);
  o.fan = clamp(countOf(d.fan), 0, OPS.FANS.length);
  o.spray = clamp(countOf(d.spray), 0, OPS.SPRAY_MAX);
  o.books = clamp(countOf(d.books), 0, OPS.BOOKS.length - 1);
  o.due = Math.max(0, numOr(d.due, 0));
  o.income = Math.max(0, numOr(d.income, 0));
  o.audit = clamp(numOr(d.audit, OPS.AUDIT_EVERY), 10, OPS.AUDIT_EVERY);
  o.cw = clamp(numOr(d.cw, OPS.COMPLAIN_EVERY), 0, OPS.COMPLAIN_EVERY);
  if (isObj(d.mood)) Object.keys(d.mood).forEach(k => { if (/^[0-5]$/.test(k) && isFinite(d.mood[k])) o.mood[k] = clamp(+d.mood[k], 0, 100); });
  if (isObj(d.dirty)) Object.keys(d.dirty).forEach(k => { if (/^[0-5]$/.test(k) && isFinite(d.dirty[k]) && d.dirty[k] > 0) o.dirty[k] = Math.min(OPS.DIRTY_LIMIT, +d.dirty[k]); });
  if (isObj(d.last)) o.last = { inc: numOr(d.last.inc, 0), tax: numOr(d.last.tax, 0), paid: numOr(d.last.paid, 0), due: numOr(d.last.due, 0), pen: numOr(d.last.pen, 0) };
  if (Array.isArray(d.log)) o.log = d.log.filter(x => typeof x === 'string').slice(-NEWS_MAX);
  return o;
}

const opsB = () => B().ops;
// 똥이 많을수록(가방·창고·수거함) 냄새가 나고, 더운 날엔 더 나요. 비가 오면 씻겨 내려가요
const stinkSource = () => S.carry + S.wh * 0.4 + S.friends.reduce((s, f) => s + f.box, 0) * 0.2;
const weatherStink = () => (SKY.id === 'rain' ? 0.6 : SKY.id === 'sun' ? 1.25 : 1);
const stinkGrow = () => OPS.STINK_RATE * stinkSource() * weatherStink();
const fanPull = () => (opsB().fan > 0 ? OPS.FANS[opsB().fan - 1].pull : 0);
const taxRate = () => OPS.BOOKS[opsB().books].rate;
const moodOf = i => (typeof opsB().mood[i] === 'number' ? opsB().mood[i] : OPS.MOOD_START);
const moodPay = i => 0.7 + 0.3 * (moodOf(i) / 100);
const stinkLv = () => { const s = opsB().stink; return s >= OPS.STINK_COMPLAIN ? 3 : s >= OPS.STINK_WARN ? 2 : s >= 25 ? 1 : 0; };
const cleanCost = () => 120 + Math.round(opsB().stink * 4);
function opsNews(text) {
  const o = opsB();
  o.log.push(new Date().toTimeString().slice(0, 5) + ' ' + text);
  if (o.log.length > NEWS_MAX) o.log.splice(0, o.log.length - NEWS_MAX);
}

/* ============================================================
   💩 운영 관리 ② 알림 대기열 · 냄새 · 이웃 기분 · 민원 · 과태료
   ============================================================ */
// 패널이 열려 있을 때는 큰 배너가 목록을 가리니까, 닫은 뒤에 차례대로 보여 줘요
const annQ = [];
function announce(t, ms) {
  if (!UI.cur) { SBX.banner(t, ms); return; }
  if (annQ.length < 3) annQ.push([t, ms]);
  SBX.toast('📬 ' + t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 48) + ' (닫으면 다시 알려 드려요)', '#fde047');
}
function flushAnn() {
  if (UI.cur || !annQ.length) return;
  const next = annQ.shift();
  SBX.banner(next[0], next[1]);
  if (annQ.length) setTimeout(flushAnn, next[1] + 300);
}
function updStink(dt) {
  const o = opsB();
  o.stink = clamp(o.stink + (stinkGrow() - fanPull()) * dt, 0, 100);
  // 냄새가 심하면 파리가 더 자주 와요
  if (stinkLv() >= 2 && FLY.slot < 0) FLY.next -= dt * 0.5;
}
function updMood(dt) {
  const o = opsB();
  if (o.stink >= 40) return;
  const target = o.stink < 20 ? 100 : OPS.MOOD_START;
  HOUSES.forEach((h, i) => { const m = moodOf(i); if (m < target) o.mood[i] = Math.min(target, m + dt * 0.4); });
}
function updComplaints(dt) {
  const o = opsB();
  if (o.stink < OPS.STINK_COMPLAIN) { o.cw = Math.min(OPS.COMPLAIN_EVERY, o.cw + dt * 0.5); return; }
  o.cw -= dt;
  if (o.cw > 0) return;
  o.cw = OPS.COMPLAIN_EVERY;
  complain(pick(HOUSES.map((h, i) => i)));
}
function complain(i) {
  const o = opsB(), h = HOUSES[i], line = pick(COMPLAINTS);
  o.mood[i] = clamp(moodOf(i) - 12 - Math.round(o.stink / 20), 0, 100);
  if (!(o.dirty[i] > 0)) o.dirty[i] = OPS.DIRTY_LIMIT;
  B().st.complaints++;
  addRep(-2);
  opsNews('💢 ' + h.n + ' 민원: ' + line);
  sfx(180, 0.25, 'sawtooth', 0.04);
  floatText('💢', '#f87171', h.x, 4.8, h.z);
  SBX.toast('💢 ' + h.n + ': "' + line + '" · 집 앞을 🧹 치워 주세요', '#f87171');
  if (o.mood[i] <= 0) fine(i);
}
function updDirty(dt) {
  const o = opsB();
  Object.keys(o.dirty).forEach(k => {
    o.dirty[k] -= dt;
    if (o.dirty[k] > 0) return;
    delete o.dirty[k];
    const i = +k, h = HOUSES[i];
    o.mood[i] = clamp(moodOf(i) - OPS.DIRTY_MOOD, 0, 100);
    addRep(-3);
    opsNews('🗑️ ' + h.n + ' 앞을 치우지 않아 기분이 나빠졌어요');
    SBX.toast('🗑️ ' + h.n + ': "치워 주기로 했잖아요!" 평판 -3', '#f87171');
    if (o.mood[i] <= 0) fine(i);
  });
}
// 기분이 바닥나면 구청에서 과태료를 물려요. 돈이 모자라면 있는 만큼만 내요
function fine(i) {
  const o = opsB(), h = HOUSES[i];
  const amt = insPay('fine', Math.min(S.money, Math.round(OPS.FINE_BASE + S.earned * 0.002)));
  S.money -= amt;
  o.mood[i] = 35;
  B().st.fines++;
  addRep(-6);
  opsNews((amt ? '🚨 구청 과태료 ' + money(amt) : '🛡️ 보험으로 과태료 면제') + ' (' + h.n + ' 민원)');
  errSfx();
  announce((amt ? '🚨 구청 과태료 -' + money(amt) : '🛡️ 민원 보험으로 과태료 면제!') + '<br><small style="font-size:15px">' + h.n + ' 기분이 바닥났어요. 냄새를 빨리 잡아요!</small>', 3600);
  return amt;
}
function cleanHouse(i) {
  const o = opsB(), h = HOUSES[i];
  if (!(o.dirty[i] > 0)) return false;
  const cost = cleanCost();
  if (S.money < cost) { errSfx(); SBX.toast('청소 도구값이 부족해요 (' + money(cost) + ')'); return false; }
  S.money -= cost;
  delete o.dirty[i];
  o.mood[i] = clamp(moodOf(i) + 25, 0, 100);
  B().st.cleans++;
  addRep(1);
  opsNews('🧹 ' + h.n + ' 앞을 깨끗이 치웠어요');
  burst(h.x, 2.4, h.z, '🧹', 8);
  floatText('✨ 깨끗!', '#bbf7d0', h.x, 4.6, h.z);
  popSfx();
  SBX.toast(h.e + ' "고마워요! 이제 숨을 쉬겠어요" · -' + money(cost), '#4ade80');
  checkBizAch();
  persist();
  return true;
}

/* ============================================================
   💩 운영 관리 ③ 탈취제 · 환기 팬 · 장부 구입
   ============================================================ */
function buySpray(n) {
  const o = opsB();
  const room = OPS.SPRAY_MAX - o.spray;
  if (room <= 0) { SBX.toast('탈취제 보관함이 가득 찼어요 (' + OPS.SPRAY_MAX + '개)'); return false; }
  const k = Math.min(n, room), cost = OPS.SPRAY_COST * k;
  if (S.money < cost) { errSfx(); SBX.toast('돈이 부족해요 (' + money(cost) + ')'); return false; }
  S.money -= cost;
  o.spray += k;
  popSfx();
  SBX.toast('🧴 탈취제 ' + k + '개를 샀어요 (-' + money(cost) + ')', '#a7f3d0');
  persist();
  return true;
}
function sprayStink() {
  const o = opsB(), c = drop.g.position;
  if (o.spray <= 0) { errSfx(); SBX.toast('탈취제가 없어요. 사무실에서 사요'); return false; }
  if (o.stink <= 0) { SBX.toast('지금은 냄새가 없어요 🌸'); return false; }
  o.spray--;
  o.stink = Math.max(0, o.stink - OPS.SPRAY_DROP);
  B().st.sprays++;
  burst(c.x, 2.6, c.z, '🌸', 8);
  sfx(1500, 0.12, 'sine', 0.04);
  SBX.toast('🧴 칙칙! 냄새가 ' + Math.round(o.stink) + '%로 줄었어요', '#a7f3d0');
  checkBizAch();
  persist();
  return true;
}
function buyFan() {
  const o = opsB();
  if (o.fan >= OPS.FANS.length) return false;
  const f = OPS.FANS[o.fan];
  if (S.money < f.cost) { errSfx(); SBX.toast('돈이 부족해요 (' + money(f.cost) + ')'); return false; }
  S.money -= f.cost;
  o.fan++;
  opsNews('🌬️ ' + f.n + ' 설치');
  popSfx();
  SBX.toast('🌬️ ' + f.n + ' 설치! 냄새가 초당 ' + f.pull + '씩 빠져요', '#7dd3fc');
  checkBizAch();
  persist();
  return true;
}
function buyBooks() {
  const o = opsB(), nx = OPS.BOOKS[o.books + 1];
  if (!nx) return false;
  if (S.money < nx.cost) { errSfx(); SBX.toast('돈이 부족해요 (' + money(nx.cost) + ')'); return false; }
  S.money -= nx.cost;
  o.books++;
  opsNews('🧾 ' + nx.n + ' 고용 (' + nx.d + ')');
  coinSfx();
  SBX.toast('🧾 ' + nx.n + ' 고용! ' + nx.d, '#fde047');
  checkBizAch();
  persist();
  return true;
}

/* ============================================================
   💩 운영 관리 ④ 세무 감사 · 세금 · 미납 이자
   ============================================================ */
// 상품 판매·배달·상인 매출을 '번 돈'으로 쌓아 두었다가 감사 때 세금을 매겨요
function opsIncome(v) { if (v > 0) opsB().income += v; }
function updAudit(dt) {
  const o = opsB();
  o.audit -= dt;
  if (o.audit > 0) return;
  o.audit = OPS.AUDIT_EVERY;
  runAudit();
}
function runAudit() {
  const o = opsB();
  const inc = Math.round(o.income);
  const tax = Math.round(inc * taxRate());
  const owe = tax + Math.round(o.due);
  const paid = Math.max(0, Math.min(S.money, owe));
  S.money -= paid;
  o.due = owe - paid;
  let pen = 0;
  if (o.due > 0) { pen = insPay('tax', Math.round(o.due * OPS.INTEREST)); o.due += pen; addRep(-4); }
  o.income = 0;
  o.last = { inc, tax, paid, due: o.due, pen };
  B().st.audits++;
  B().st.taxPaid += paid;
  if (o.due > 0) {
    errSfx();
    opsNews('🚨 세금 미납 ' + money(o.due) + ' (이자 ' + money(pen) + ' 포함)');
    announce('🚨 세금 미납!<br><small style="font-size:15px">미납 ' + money(o.due) + ' (이자 포함) · 평판 -4</small>', 3600);
  } else if (owe > 0) {
    coinSfx();
    opsNews('🧾 세무 감사 통과 · 세금 ' + money(paid));
    announce('🧾 세무 감사 통과!<br><small style="font-size:15px">세금 ' + money(paid) + ' 냄 · 장부를 정리하면 더 줄어요</small>', 3000);
  } else {
    opsNews('🧾 세무 감사 통과 · 낼 세금 없음');
    announce('🧾 세무 감사 통과!<br><small style="font-size:15px">이번에는 낼 세금이 없어요</small>', 2800);
  }
  checkBizAch();
  persist();
}
function updOps(dt) {
  updStink(dt);
  updMood(dt);
  updComplaints(dt);
  updDirty(dt);
  updAudit(dt);
}

/* ============================================================
   💩 운영 관리 ⑤ 패널 · 버튼 · 머리 위 표시 · 3D 사무실 · 냄새 구름
   ============================================================ */
function panelOps() {
  const o = opsB(), lv = stinkLv(), pct = Math.round(o.stink);
  let h = row('💨', '냄새 ' + pct + '% · ' + STINK_NAMES[lv], `창고·가방·수거함의 똥이 많을수록, 더운 날일수록 냄새가 나요 · 초당 +${stinkGrow().toFixed(2)} / ${fanPull() ? '환기 -' + fanPull().toFixed(2) : '환기 없음'}${bar(o.stink, 100)}`);
  h += row('🧴', '탈취제 ' + o.spray + '/' + OPS.SPRAY_MAX, `칙칙 뿌리면 냄새가 ${OPS.SPRAY_DROP}% 줄어요 · 한 통 ${money(OPS.SPRAY_COST)}`,
    '<div class="ops-btns">' + btn('data-ospr="1"', '1개 사기', S.money >= OPS.SPRAY_COST && o.spray < OPS.SPRAY_MAX) +
    btn('data-ospr="5"', '5개 사기', S.money >= OPS.SPRAY_COST * 5 && o.spray + 5 <= OPS.SPRAY_MAX) +
    btn('data-ospu="1"', '🧴 칙칙!', o.spray > 0 && o.stink > 0) + '</div>');
  if (o.fan < OPS.FANS.length) {
    const f = OPS.FANS[o.fan];
    h += row('🌬️', (o.fan ? '지금: ' + OPS.FANS[o.fan - 1].n : '환기 팬 없음') + ' → ' + f.n, `냄새가 초당 ${f.pull}씩 빠져요`, btn('data-opfan="1"', money(f.cost), S.money >= f.cost));
  } else h += row('🌬️', OPS.FANS[o.fan - 1].n + ' (최고 단계)', `냄새가 초당 ${fanPull()}씩 빠져요`);
  const bk = OPS.BOOKS[o.books], nb = OPS.BOOKS[o.books + 1];
  h += nb ? row('🧾', '장부: ' + bk.n, `다음 단계 ${nb.n} · ${nb.d}`, btn('data-opbk="1"', money(nb.cost), S.money >= nb.cost)) : row('🧾', '장부: ' + bk.n, bk.d + ' (최고 단계)');
  const est = Math.round(o.income * taxRate());
  h += row('⏱️', '세무 감사까지 ' + mmss(Math.ceil(o.audit)), `이번 기간 번 돈 ${money(Math.round(o.income))} · 예상 세금 ${money(est)} (${Math.round(taxRate() * 100)}%)` + (o.due ? ` · 🚨 미납 ${money(o.due)}` : ''));
  if (o.last) h += note(`지난 감사: 매출 ${money(o.last.inc)} · 세금 ${money(o.last.tax)} · 낸 돈 ${money(o.last.paid)}${o.last.due ? ' · 미납 ' + money(o.last.due) : ''}`);
  h += note('동네 이웃 · 기분이 낮으면 배달 보수가 줄고 민원이 와요');
  HOUSES.forEach((hs, i) => {
    const m = Math.round(moodOf(i)), dirty = o.dirty[i] > 0, c = cleanCost();
    h += row(hs.e, hs.n + (dirty ? ' · 🧹 치워 주세요!' : ''), `기분 ${m}% · 배달 보수 ×${moodPay(i).toFixed(2)}${bar(m, 100)}`,
      dirty ? btn(`data-opcl="${i}"`, '🧹 ' + money(c), S.money >= c) : '');
  });
  h += note('📰 동네 소식');
  h += o.log.length ? o.log.slice(-6).reverse().map(x => `<div style="font-size:12px;padding:3px 6px;background:#0f172a;border-radius:8px;margin:3px 0">${x}</div>`).join('') : '<div style="font-size:12px;opacity:.7">아직 소식이 없어요</div>';
  h += note('냄새가 75%를 넘으면 이웃이 민원을 넣어요. 민원을 오래 두거나 기분이 바닥나면 과태료가 나와요. 집 앞에서 E를 눌러 치워 주세요.');
  return h;
}
function bindOps(q) {
  q('[data-ospr]', b => { b.onclick = () => { buySpray(+b.dataset.ospr); renderPanel(); }; });
  q('[data-ospu]', b => { b.onclick = () => { sprayStink(); renderPanel(); }; });
  q('[data-opfan]', b => { b.onclick = () => { buyFan(); renderPanel(); }; });
  q('[data-opbk]', b => { b.onclick = () => { buyBooks(); renderPanel(); }; });
  q('[data-opcl]', b => { b.onclick = () => { cleanHouse(+b.dataset.opcl); renderPanel(); }; });
}
function opsActions(test) {
  test(OPS_AT.x, OPS_AT.z + 2.2, 2.8, { t: 'extopen', tab: 'ops', label: '🧾 사무실 열기(E)' });
  HOUSES.forEach((h, i) => {
    if (!(opsB().dirty[i] > 0)) return;
    if (B().carryOrder && B().carryOrder.house === i) return;
    test(h.x, h.z + (h.z > 0 ? -2.2 : 2.2), 2.4, { t: 'extclean', house: i, label: '🧹 집 앞 치우기 ' + money(cleanCost()) + '(E)' });
  });
}
const stinkCloud = [0, 1, 2].map(i => {
  const s = emojiSprite('💨', 1.6);
  s.position.set((i - 1) * 1.3, 4.4 + i * 0.45, 0);
  s.visible = false;
  drop.g.add(s);
  return s;
});
houseViews.forEach(v => {
  v.angry = emojiSprite('💢', 1.1);
  v.angry.position.set(1.5, 4.7, 0);
  v.angry.visible = false;
  v.g.add(v.angry);
});
const opsView = (function () {
  const g = new T.Group();
  g.position.set(OPS_AT.x, 0, OPS_AT.z);
  scene.add(g);
  mk(BOX, 0xe2e8f0, 2.6, 1.6, 1.8, 0, 0.8, 0, g);
  mk(BOX, 0x0f766e, 2.9, 0.25, 2.1, 0, 1.7, 0, g);
  const sign = textSprite('🧾 사무실', '#a7f3d0', 2.6);
  sign.position.set(0, 3.0, 0);
  g.add(sign);
  const fan = emojiSprite('🌬️', 1.0);
  fan.position.set(0, 2.2, 0);
  fan.visible = false;
  g.add(fan);
  return { g, fan };
})();
const opsChip = document.createElement('div');
opsChip.className = 'chip';
opsChip.id = 'hOps';
opsChip.style.cssText = 'left:10px;top:156px;display:none';
document.body.appendChild(opsChip);
let opsTxt = '';
function opsViews() {
  const o = opsB(), pct = Math.round(o.stink);
  const txt = '💨 냄새 ' + pct + '%' + (o.spray ? ' · 🧴' + o.spray : '') + ' · 🧾 ' + mmss(Math.max(0, Math.ceil(o.audit))) + (o.due ? ' · 🚨 미납 ' + money(o.due) : '') + (finB().loan.owed > 0 ? ' · 🏦 빚 ' + money(Math.ceil(finB().loan.owed)) : '');
  if (txt !== opsTxt) { opsTxt = txt; opsChip.textContent = txt; }
  opsChip.style.display = 'block';
  opsChip.style.color = stinkLv() >= 2 ? '#fca5a5' : '#fff';
  opsChip.style.borderColor = o.due ? '#f87171' : '#ffffff2a';
  const cloudN = clamp(Math.floor((o.stink - 10) / 25), 0, 3);
  stinkCloud.forEach((s, i) => { s.visible = i < cloudN; });
  houseViews.forEach((v, i) => { v.angry.visible = o.dirty[i] > 0; });
  opsView.fan.visible = o.fan > 0;
  opsView.fan.material.rotation = performance.now() / 300;
}

/* ============================================================
   💩 운영 관리 ⑥ 탭 · 안내 · 업적 · 목표 연결
   ============================================================ */
TABS.splice(TABS.findIndex(t => t[0] === 'record'), 0, ['ops', '🧾 운영']);
BIZ_PANELS.ops = panelOps;
GUIDE.push(
  ['💨', '냄새와 민원', '똥이 많을수록 냄새가 나요. 75%를 넘으면 이웃이 민원을 넣어요. 🧴 탈취제나 🌬️ 환기 팬으로 줄여요.'],
  ['🧹', '집 앞 청소', '민원이 오면 그 집 앞에서 E를 눌러 치워 주세요. 오래 두면 이웃 기분이 더 나빠져요.'],
  ['🧾', '세무 감사', '4분마다 세무 감사가 와요. 그동안 번 돈의 세금을 내야 해요. 장부를 정리하면 세금이 줄어요.']
);
BIZ_ACHS.push(
  { id: 'ops1', e: '🧾', n: '첫 세금 신고', d: '세무 감사 1번 받기', get: () => B().st.audits, v: 1, r: 1500 },
  { id: 'ops10', e: '📑', n: '성실 납세자', d: '세무 감사 10번 받기', get: () => B().st.audits, v: 10, r: 15000 },
  { id: 'spray15', e: '🧴', n: '탈취 장인', d: '탈취제 15번 뿌리기', get: () => B().st.sprays, v: 15, r: 5000 },
  { id: 'clean10', e: '🧹', n: '동네 청소부', d: '집 앞 청소 10번 하기', get: () => B().st.cleans, v: 10, r: 6000 },
  { id: 'nocomp', e: '🌸', n: '냄새 없는 동네', d: '세무 감사 3번 동안 민원 0번', get: () => (B().st.audits >= 3 && B().st.complaints === 0 ? 1 : 0), v: 1, r: 8000 },
  { id: 'fine0', e: '🏛️', n: '모범 업체', d: '과태료 없이 세무 감사 5번 통과', get: () => (B().st.audits >= 5 && B().st.fines === 0 ? 1 : 0), v: 1, r: 9000 },
  { id: 'fan3', e: '🌬️', n: '환기 완비', d: '환기 팬 3단 설치', get: () => opsB().fan, v: OPS.FANS.length, r: 12000 },
  { id: 'books2', e: '🎓', n: '회계 박사', d: '전문 회계사 장부 고용', get: () => opsB().books, v: OPS.BOOKS.length - 1, r: 20000 }
);
GOALS.splice(GOALS.length - 1, 0,
  { id: 'stink1', n: '탈취제로 냄새 잡기', h: '🧾 사무실에서 탈취제를 사서 🧴 칙칙! 뿌려요', r: 1000, at: () => OPS_AT, ok: () => B().st.sprays >= 1 },
  { id: 'tax1', n: '첫 세무 감사 통과하기', h: '4분마다 세무 감사가 와요. 번 돈의 세금을 내면 통과!', r: 1500, at: () => OPS_AT, ok: () => B().st.audits >= 1 }
);
Object.assign(GOAL_PROG, { stink1: [() => B().st.sprays, 1], tax1: [() => B().st.audits, 1] });

/* ============================================================
   💩 금융 확장 ① 상수 · 상품 · 신용 등급 · 해금
   은행에서 돈을 빌리고(대출), 저축하고(적금), 보험에 들고(보험),
   거래처와 납품 계약을 맺어요. 모두 게임 안의 돈이에요.
   ============================================================ */
const FIN = {
  CREDIT_MAX: 100,
  CREDIT_START: 50,
  CH_MAX: 12,
  NEWS_MAX: 8,
  SETTLE_MAX: 10,
  SETTLE_EVERY: 240,
  LOAN_FEE: 0.1,
  LOAN_LATE_CREDIT: 15,
  LOAN_ON_TIME_CREDIT: 6,
  LOAN_LATE_PAY_CREDIT: 2,
  URGENT_MIN_CREDIT: 40,
  URGENT_CAP: 0.5,
  LOAN_LIMIT_RATE: 0.08,
  LIMIT_FLOOR: 1000,
  LIMIT_CAP: 5000000,
  DEP_RATE: 0.004,
  GOAL_BONUS: 0.05,
  INS_MAX: 5400,
  AUTO_RENEW_AT: 60,
  CON_MAX: 2,
  BOARD_MAX: 3,
  BOARD_EVERY: 35,
  BOARD_TTL: 150,
  CON_PREMIUM: 0.3,
  CON_BONUS: 0.15,
  CON_UNIT: 30,
  CON_EXPIRE_CREDIT: 4,
  CON_CANCEL_CREDIT: 2,
  CON_DONE_CREDIT: 3,
  CON_LOYAL_MIN: 2,
  CON_LOYAL_MUL: 1.05,
  AUTO_DELIVER_EVERY: 20,
  AUTO_DELIVER_MAX: 2,
  CON_WARN_AT: 60,
  INS_WARN_AT: 60,
  EARLY_PAY_CREDIT: 2,
  HAGGLE_UP: 1.12,
  RATE_TRUST_MUL: 0.04,
  RECOVER_MIN_CREDIT: 40,
  RECOVER_GAIN: 8,
  RECOVER_COOL: 300,
  OFFLINE_CAP: 1800,
  UNLOCK: { loan: 800, dep: 300, ins: 1500, con: 2000 }
};
const FIN_LOAN_TERMS = {
  short: { n: '단기', sec: 600, rate: 0.015, d: '10분 안에 · 이자 1분 1.5%' },
  long: { n: '장기', sec: 1200, rate: 0.008, d: '20분 안에 · 이자 1분 0.8%' },
  urgent: { n: '긴급', sec: 300, rate: 0.03, d: '5분 안에 · 이자 1분 3% · 한도 절반' }
};
const FIN_CON_TERMS = {
  rush: { n: '급행', e: '⚡', time: 0.5, price: 1.35, d: '기한 절반 · 단가 +35%' },
  std: { n: '보통', e: '📦', time: 1, price: 1, d: '기본 기한과 단가' },
  long: { n: '장기', e: '🗓️', time: 1.8, price: 0.85, d: '기한 1.8배 · 단가 -15%' }
};
const FIN_INS = [
  { id: 'tax', n: '세무 보험', e: '🧾', cost: 5000, sec: 1800, d: '세금 미납 이자를 대신 내줘요' },
  { id: 'fine', n: '민원 보험', e: '🏛️', cost: 4000, sec: 1800, d: '구청 과태료를 전부 면제해 줘요' },
  { id: 'theft', n: '도난 보험', e: '🐀', cost: 3000, sec: 1800, d: '쥐에게 뺏긴 똥의 값을 돌려줘요' }
];
const FIN_INS_MAP = {};
FIN_INS.forEach(x => { FIN_INS_MAP[x.id] = x; });
const FIN_BUYERS = [
  { n: '호텔 주방', e: '🏨', mul: 1.25, need: [8, 18], days: [600, 900], rep: 2 },
  { n: '동네 학교 급식', e: '🏫', mul: 1.0, need: [4, 10], days: [480, 720], rep: 1 },
  { n: '화학 공장', e: '🏭', mul: 1.4, need: [12, 30], days: [720, 1080], rep: 3 },
  { n: '예술 축제 운영위', e: '🎨', mul: 1.6, need: [3, 8], days: [360, 540], rep: 2 }
];
// 신용 등급: 대출 이자 · 보험료 · 계약 단가가 등급에 따라 달라져요
const FIN_CREDIT_LV = [
  { min: 0, n: '주의 🚫', rate: 1.3, ins: 1.2, offer: 0.9, d: '이자 +30% · 보험료 +20% · 계약 단가 -10%' },
  { min: 40, n: '보통 🙂', rate: 1, ins: 1, offer: 1, d: '기본 조건이에요' },
  { min: 70, n: '우수 ⭐', rate: 0.8, ins: 0.9, offer: 1.05, d: '이자 -20% · 보험료 -10% · 계약 단가 +5%' },
  { min: 90, n: '최우수 👑', rate: 0.6, ins: 0.8, offer: 1.1, d: '이자 -40% · 보험료 -20% · 계약 단가 +10%' }
];
const FIN_EVENTS = [
  { id: 'cut', n: '금리 인하 주간', e: '📉', t: 90, loan: 0.5, ins: 1, board: 1, d: '대출 이자가 절반으로 내려가요' },
  { id: 'hike', n: '금리 인상 소식', e: '📈', t: 90, loan: 1.6, ins: 1, board: 1, d: '대출 이자가 60% 올라요' },
  { id: 'sale', n: '보험 할인 기간', e: '🏷️', t: 120, loan: 1, ins: 0.6, board: 1, d: '보험료가 40% 할인돼요' },
  { id: 'rush', n: '계약 러시', e: '🏃', t: 120, loan: 1, ins: 1, board: 0.4, d: '거래처에서 계약 제안이 자주 와요' },
  { id: 'dep', n: '적금 특별 금리', e: '🐷', t: 90, loan: 1, ins: 1, board: 1, dep: 2, d: '적금 이자가 두 배로 붙어요' }
];
const FIN_GOAL_STEPS = [10000, 100000, 1000000];
const FIN_TIPS = [
  '💡 빚은 기한 안에 갚으면 이자가 적고 신용도 올라가요.',
  '💡 신용이 높을수록 이자가 싸지고, 보험료도 싸져요.',
  '💡 적금은 복리라서 오래 둘수록 많이 불어나요.',
  '💡 계약은 창고 재고를 보고 고르세요. 재고가 없으면 납품할 수 없어요.',
  '💡 급행 계약은 비싸지만 빨리 끝나요. 장기 계약은 싸지만 오래 걸려요.',
  '💡 보험은 민원 과태료와 쥐 도난을 막아 줘요. 자동 갱신을 켜면 끊기지 않아요.',
  '💡 흥정은 제안마다 한 번만 할 수 있어요. 실패하면 거래처가 제안을 거둬요.',
  '💡 결산은 4분마다 해요. 순자산이 오르고 있는지 지켜보세요.'
];
const FIN_UI = { term: 'short' };
const FIN_EV = { cur: null, t: 0, next: 200 };
const BANK_AT = { x: -12, z: -14.5 };

// 저장 기본값: 이 함수 안에서는 파일 뒤쪽의 const 를 쓰지 않아요 (defSave 가 맨 위에서 먼저 불려요)
function defFin() {
  return {
    credit: 50,
    ch: [],
    loan: { base: 0, owed: 0, due: 0, rate: 0, term: 0, late: 0, warn: 0, taken: 0, repaidN: 0, defaults: 0 },
    repaid: 0,
    dep: 0,
    depIn: 0,
    depGain: 0,
    goal: 0,
    goalN: 0,
    ins: { tax: 0, fine: 0, theft: 0 },
    claims: { tax: 0, fine: 0, theft: 0 },
    auto: 0,
    autoDel: 0,
    autoT: 20,
    tipT: 90,
    tipI: 0,
    bdone: [0, 0, 0, 0],
    bpaid: [0, 0, 0, 0],
    board: [],
    boardT: 10,
    con: [],
    rate: [0, 0, 0, 0],
    done: 0,
    failed: 0,
    cancels: 0,
    flow: { con: 0, bonus: 0, ins: 0, prem: 0, loanInt: 0, fee: 0 },
    settle: [],
    settleT: 120,
    recT: 0,
    log: []
  };
}
function validOffer(o) {
  return isObj(o) && Number.isInteger(o.b) && o.b >= 0 && o.b < FIN_BUYERS.length && GOOD_IDS.indexOf(o.good) >= 0 && !!FIN_CON_TERMS[o.term] && o.need >= 1 && o.price >= 1;
}
function normOffer(o) {
  const need = Math.max(1, Math.floor(o.need));
  const price = Math.max(1, Math.round(o.price));
  return {
    id: String(o.id || 'o'),
    b: o.b,
    good: o.good,
    need: need,
    term: o.term,
    price: price,
    total: need * price,
    days: Math.max(30, numOr(o.days, 300)),
    hag: o.hag ? 1 : 0,
    loyal: o.loyal ? 1 : 0
  };
}
function mergeFin(d) {
  const f = defFin();
  if (!isObj(d)) return f;
  f.credit = clamp(numOr(d.credit, FIN.CREDIT_START), 0, FIN.CREDIT_MAX);
  f.ch = (Array.isArray(d.ch) ? d.ch : []).filter(x => isFinite(x)).map(x => clamp(+x, 0, FIN.CREDIT_MAX)).slice(-FIN.CH_MAX);
  f.repaid = Math.max(0, numOr(d.repaid, 0));
  f.dep = Math.max(0, numOr(d.dep, 0));
  f.depIn = Math.max(0, numOr(d.depIn, 0));
  f.depGain = Math.max(0, numOr(d.depGain, 0));
  f.goal = Math.max(0, numOr(d.goal, 0));
  f.goalN = Math.max(0, Math.floor(numOr(d.goalN, 0)));
  f.auto = d.auto ? 1 : 0;
  f.autoDel = d.autoDel ? 1 : 0;
  f.autoT = clamp(numOr(d.autoT, 20), 0, FIN.AUTO_DELIVER_EVERY);
  f.tipT = clamp(numOr(d.tipT, 90), 10, 240);
  f.tipI = Math.max(0, Math.floor(numOr(d.tipI, 0)));
  if (Array.isArray(d.bdone)) FIN_BUYERS.forEach((_, i) => { f.bdone[i] = Math.max(0, Math.floor(numOr(d.bdone[i], 0))); });
  if (Array.isArray(d.bpaid)) FIN_BUYERS.forEach((_, i) => { f.bpaid[i] = Math.max(0, numOr(d.bpaid[i], 0)); });
  f.boardT = clamp(numOr(d.boardT, 10), 0, FIN.BOARD_EVERY);
  f.done = Math.max(0, Math.floor(numOr(d.done, 0)));
  f.failed = Math.max(0, Math.floor(numOr(d.failed, 0)));
  f.cancels = Math.max(0, Math.floor(numOr(d.cancels, 0)));
  f.settleT = clamp(numOr(d.settleT, FIN.SETTLE_EVERY), 10, FIN.SETTLE_EVERY);
  f.recT = clamp(numOr(d.recT, 0), 0, FIN.RECOVER_COOL);
  if (isObj(d.loan)) {
    const L = f.loan, s = d.loan;
    L.owed = Math.max(0, numOr(s.owed, 0));
    L.base = clamp(numOr(s.base, 0), 0, L.owed);
    L.rate = clamp(numOr(s.rate, FIN_LOAN_TERMS.short.rate), 0, 0.05);
    L.term = clamp(numOr(s.term, FIN_LOAN_TERMS.short.sec), 60, 3600);
    L.due = clamp(numOr(s.due, L.term), 0, 3600);
    L.late = s.late ? 1 : 0;
    L.warn = clamp(numOr(s.warn, 0), 0, 2);
    ['taken', 'repaidN', 'defaults'].forEach(k => { L[k] = Math.max(0, Math.floor(numOr(s[k], 0))); });
    if (L.owed <= 0) {
      L.owed = 0;
      L.base = 0;
      L.due = 0;
      L.late = 0;
      L.warn = 0;
    }
  }
  if (isObj(d.ins)) FIN_INS.forEach(x => { f.ins[x.id] = clamp(numOr(d.ins[x.id], 0), 0, FIN.INS_MAX); });
  if (isObj(d.claims)) FIN_INS.forEach(x => { f.claims[x.id] = Math.max(0, Math.floor(numOr(d.claims[x.id], 0))); });
  if (isObj(d.flow)) Object.keys(f.flow).forEach(k => { f.flow[k] = Math.max(0, numOr(d.flow[k], 0)); });
  if (Array.isArray(d.rate)) FIN_BUYERS.forEach((_, i) => { f.rate[i] = clamp(Math.floor(numOr(d.rate[i], 0)), 0, 5); });
  if (Array.isArray(d.settle)) f.settle = d.settle.filter(x => isFinite(x)).slice(-FIN.SETTLE_MAX);
  if (Array.isArray(d.board)) {
    f.board = d.board.filter(validOffer).slice(0, FIN.BOARD_MAX).map(o => {
      const n = normOffer(o);
      n.exp = clamp(numOr(o.exp, FIN.BOARD_TTL), 5, FIN.BOARD_TTL);
      return n;
    });
  }
  if (Array.isArray(d.con)) {
    f.con = d.con.filter(validOffer).slice(0, FIN.CON_MAX).map(c => {
      const n = normOffer(c);
      n.got = clamp(Math.floor(numOr(c.got, 0)), 0, n.need);
      n.left = Math.max(1, numOr(c.left, 60));
      n.warned = c.warned ? 1 : 0;
      return n;
    });
  }
  if (Array.isArray(d.log)) f.log = d.log.filter(x => typeof x === 'string').slice(-FIN.NEWS_MAX);
  return f;
}
// 환생: 신용 · 기록 · 통계 · 거래처 신뢰는 남고, 빚 · 적금 · 보험 · 계약은 처음부터 다시 시작해요
function finRebirthKeep(old) {
  const f = defFin();
  f.credit = old.credit;
  f.ch = old.ch.slice(-FIN.CH_MAX);
  f.loan.taken = old.loan.taken;
  f.loan.repaidN = old.loan.repaidN;
  f.loan.defaults = old.loan.defaults;
  f.repaid = old.repaid;
  f.done = old.done;
  f.failed = old.failed;
  f.cancels = old.cancels;
  f.rate = old.rate.slice();
  f.bdone = old.bdone.slice();
  f.bpaid = old.bpaid.slice();
  f.flow = Object.assign({}, old.flow);
  f.claims = Object.assign({}, old.claims);
  f.log = old.log.slice(-FIN.NEWS_MAX);
  return f;
}

/* ============================================================
   💩 금융 확장 ② 신용 · 한도 · 소식 · 은행 이벤트 · 보조 함수
   ============================================================ */
const finB = () => B().fin;
const finUnlocked = k => S.earned >= FIN.UNLOCK[k];
const finClaimsTotal = () => FIN_INS.reduce((s, d) => s + finB().claims[d.id], 0);
const finCreditLv = () => FIN_CREDIT_LV.reduce((best, x) => (finB().credit >= x.min ? x : best), FIN_CREDIT_LV[0]);
const finRate = bi => finB().rate[bi] | 0;
const finNet = () => S.money + Math.floor(finB().dep) - Math.ceil(finB().loan.owed);
const finMoney = v => (v < 0 ? '-' + money(-v) : money(v));
const finSpark = list => (list || []).map(v => SPARK[clamp(Math.floor(v / 100 * 8), 0, 7)]).join('');
// 값의 높낮이를 그 기록 안에서 상대적으로 보여 줘요 (순자산처럼 값이 커도 잘 보이게)
function finSparkRel(list) {
  const arr = (list || []).map(v => (isFinite(v) ? v : 0));
  if (!arr.length) return '';
  const lo = Math.min(...arr), hi = Math.max(...arr), span = Math.max(1, hi - lo);
  return arr.map(v => SPARK[clamp(Math.floor((v - lo) / span * 7.99), 0, 7)]).join('');
}
function finLimit() {
  const f = finB();
  const base = Math.max(FIN.LIMIT_FLOOR, Math.round(S.earned * FIN.LOAN_LIMIT_RATE));
  return clamp(Math.round(base * (0.3 + f.credit / 100)), 0, FIN.LIMIT_CAP);
}
function finNews(text) {
  const f = finB();
  f.log.push(new Date().toTimeString().slice(0, 5) + ' ' + text);
  if (f.log.length > FIN.NEWS_MAX) f.log.splice(0, f.log.length - FIN.NEWS_MAX);
}
function finCredit(n) {
  const f = finB();
  const before = f.credit;
  f.credit = clamp(f.credit + n, 0, FIN.CREDIT_MAX);
  if (f.credit !== before) {
    f.ch.push(Math.round(f.credit));
    if (f.ch.length > FIN.CH_MAX) f.ch.splice(0, f.ch.length - FIN.CH_MAX);
  }
}
function finDeny(msg) {
  errSfx();
  SBX.toast(msg);
  return false;
}
function finEvMul(k) { return FIN_EV.cur && FIN_EV.cur[k] ? FIN_EV.cur[k] : 1; }
// 실제 이자율: 고른 기간의 이율 × 은행 이벤트 × 신용 등급
function finIntRate() {
  const L = finB().loan;
  return L.rate * finEvMul('loan') * finCreditLv().rate;
}
const finInsCost = d => Math.round(d.cost * (1 + S.prestige * 0.5) * finEvMul('ins') * finCreditLv().ins);
function finEvStep(dt) {
  if (FIN_EV.cur) {
    FIN_EV.t -= dt;
    if (FIN_EV.t <= 0) {
      FIN_EV.cur = null;
      finNews('📰 은행 이벤트가 끝났어요');
    }
    return;
  }
  FIN_EV.next -= dt;
  if (FIN_EV.next > 0 || !finUnlocked('loan')) return;
  const ev = pick(FIN_EVENTS);
  FIN_EV.cur = ev;
  FIN_EV.t = ev.t;
  FIN_EV.next = rnd(240, 420);
  finNews(ev.e + ' ' + ev.n + ' · ' + ev.d);
  announce(ev.e + ' ' + ev.n + '<br><small style="font-size:15px">' + ev.d + '</small>', 3200);
}
function finRecoverCost() { return Math.max(500, Math.round(S.earned * 0.01)); }

/* ============================================================
   💩 금융 확장 ③ 대출 · 연체 · 독촉 · 상환 · 신용 회복
   빌린 돈은 단기·장기·긴급 중 하나로 빌려요. 기한을 넘기면 벌금이 붙고 신용이 떨어져요.
   독촉장이 두 번 와요. 신용이 낮으면 신용 회복 상담을 받을 수 있어요.
   ============================================================ */
function loanTake(pct) {
  const f = finB(), L = f.loan;
  const tm = FIN_LOAN_TERMS[FIN_UI.term] || FIN_LOAN_TERMS.short;
  if (!finUnlocked('loan')) return finDeny('누적 번 돈 ' + money(FIN.UNLOCK.loan) + ' 이상이면 대출할 수 있어요');
  if (L.owed > 0) return finDeny('먼저 빌린 돈을 갚아야 다시 빌릴 수 있어요');
  if (FIN_UI.term === 'urgent' && f.credit < FIN.URGENT_MIN_CREDIT) return finDeny('긴급 대출은 신용 ' + FIN.URGENT_MIN_CREDIT + '점 이상부터 가능해요');
  const cap = FIN_UI.term === 'urgent' ? FIN.URGENT_CAP : 1;
  const amt = Math.floor(finLimit() * cap * pct / 100);
  if (amt < 100) return finDeny('지금 신용으로는 빌릴 수 없어요. 제때 갚으면 신용이 올라요');
  L.base = amt;
  L.owed = amt;
  L.rate = tm.rate;
  L.term = tm.sec;
  L.due = tm.sec;
  L.late = 0;
  L.warn = 0;
  L.taken++;
  S.money += amt;
  finNews('🏦 ' + money(amt) + ' 빌림 · ' + tm.n + ' ' + Math.round(tm.sec / 60) + '분 안에 갚아요');
  coinSfx();
  SBX.toast('🏦 ' + money(amt) + ' 빌렸어요! ' + Math.round(tm.sec / 60) + '분 안에 갚으면 신용이 올라요', '#bfdbfe');
  checkBizAch();
  persist();
  return true;
}
function loanClose() {
  const f = finB(), L = f.loan;
  const ontime = !L.late;
  const early = ontime && L.due > L.term * 0.5;
  const gain = (ontime ? FIN.LOAN_ON_TIME_CREDIT : FIN.LOAN_LATE_PAY_CREDIT) + (early ? FIN.EARLY_PAY_CREDIT : 0);
  L.base = 0;
  L.owed = 0;
  L.due = 0;
  L.warn = 0;
  L.repaidN++;
  finCredit(gain);
  finNews('✅ 대출 상환 완료 · 신용 +' + gain + (early ? ' (일찍 갚아 보너스)' : ''));
  SBX.toast('✅ 빚을 모두 갚았어요! ' + finCreditLv().n + ' · 신용 ' + Math.round(f.credit) + '점', '#86efac');
  sfx(1200, 0.2);
  checkBizAch();
}
function loanRepay(pct) {
  const f = finB(), L = f.loan;
  if (L.owed <= 0) return false;
  const want = pct >= 100 ? L.owed : Math.ceil(L.owed * pct / 100);
  const pay = Math.min(S.money, want);
  if (pay <= 0) return finDeny('갚을 돈이 없어요');
  S.money -= pay;
  L.owed = Math.max(0, L.owed - pay);
  if (L.owed < 1) L.owed = 0;
  L.base = Math.min(L.base, L.owed);
  f.repaid += pay;
  if (L.owed <= 0) loanClose();
  else finNews('💵 빚 ' + money(pay) + ' 갚음 · 남은 빚 ' + money(Math.ceil(L.owed)));
  coinSfx();
  persist();
  return true;
}
// 기한이 절반·5분의 1쯤 남으면 독촉장을 보내요
function loanWarn() {
  const L = finB().loan;
  const left = L.term ? L.due / L.term : 0;
  if (L.warn < 1 && left <= 0.5) {
    L.warn = 1;
    finNews('📮 독촉장이 왔어요 · 빚 ' + money(Math.ceil(L.owed)));
    announce('📮 독촉장이 왔어요!<br><small style="font-size:15px">빚 ' + money(Math.ceil(L.owed)) + ' · 기한 ' + mmss(Math.ceil(L.due)) + ' 남음</small>', 3000);
  }
  if (L.warn < 2 && left <= 0.2) {
    L.warn = 2;
    finNews('⚠️ 최후통첩 · 빨리 갚지 않으면 벌금이 붙어요');
    announce('⚠️ 최후통첩!<br><small style="font-size:15px">기한이 얼마 안 남았어요. 지금 갚으면 벌금을 피해요</small>', 3400);
    sfx(260, 0.2, 'sawtooth', 0.04);
  }
}
function loanStep(dt) {
  const f = finB(), L = f.loan;
  if (L.owed <= 0) return;
  const int = L.base * finIntRate() * dt / 60;
  L.owed += int;
  f.flow.loanInt += int;
  L.due -= dt;
  loanWarn();
  if (L.due <= 0) loanDefault();
}
function loanDefault() {
  const f = finB(), L = f.loan;
  const fee = Math.round(L.owed * FIN.LOAN_FEE);
  L.owed += fee;
  f.flow.fee += fee;
  L.due = L.term || FIN_LOAN_TERMS.short.sec;
  L.late = 1;
  L.warn = 0;
  L.defaults++;
  finCredit(-FIN.LOAN_LATE_CREDIT);
  addRep(-3);
  finNews('🚨 대출 연체 · 벌금 ' + money(fee) + ' · 신용 -' + FIN.LOAN_LATE_CREDIT);
  errSfx();
  announce('🚨 대출 연체!<br><small style="font-size:15px">벌금 ' + money(fee) + ' 추가 · 신용 -' + FIN.LOAN_LATE_CREDIT + ' · 평판 -3</small>', 3600);
  persist();
}
function loanProgress() {
  const L = finB().loan;
  if (!L.term) return 0;
  return clamp(1 - L.due / L.term, 0, 1) * 100;
}
// 신용 회복 상담: 신용이 낮을 때 돈을 내고 신용을 조금 올려요. 상담은 5분마다 한 번만 받을 수 있어요
function finRecover() {
  const f = finB();
  if (f.credit >= FIN.RECOVER_MIN_CREDIT) return finDeny('신용이 ' + FIN.RECOVER_MIN_CREDIT + '점 미만일 때 상담을 받을 수 있어요');
  if (f.recT > 0) return finDeny('상담은 ' + mmss(Math.ceil(f.recT)) + ' 뒤에 다시 받을 수 있어요');
  const cost = finRecoverCost();
  if (S.money < cost) return finDeny('상담료가 부족해요 (' + money(cost) + ')');
  S.money -= cost;
  finCredit(FIN.RECOVER_GAIN);
  f.recT = FIN.RECOVER_COOL;
  finNews('🤝 신용 회복 상담 · 신용 +' + FIN.RECOVER_GAIN);
  coinSfx();
  SBX.toast('🤝 상담을 받았어요! 신용 +' + FIN.RECOVER_GAIN, '#bbf7d0');
  persist();
  return true;
}

/* ============================================================
   💩 금융 확장 ④ 적금 · 이자 · 저금 목표
   맡겨 둔 돈은 1분마다 조금씩 복리로 불어나요. 목표 금액을 채우면 보너스를 받아요.
   ============================================================ */
function depPut(pct) {
  const f = finB();
  if (!finUnlocked('dep')) return finDeny('누적 번 돈 ' + money(FIN.UNLOCK.dep) + ' 이상이면 적금을 들 수 있어요');
  const amt = Math.floor(S.money * pct / 100);
  if (amt < 100) return finDeny('넣을 돈이 너무 적어요');
  S.money -= amt;
  f.dep += amt;
  f.depIn += amt;
  finNews('🐷 적금에 ' + money(amt) + ' 넣었어요');
  coinSfx();
  persist();
  return true;
}
function depTake(pct) {
  const f = finB();
  const amt = pct >= 100 ? Math.floor(f.dep) : Math.floor(f.dep * pct / 100);
  if (amt < 1) return finDeny('찾을 적금이 없어요');
  f.dep = Math.max(0, f.dep - amt);
  if (f.dep < 1) f.dep = 0;
  S.money += amt;
  finNews('💵 적금에서 ' + money(amt) + ' 찾았어요');
  coinSfx();
  persist();
  return true;
}
function depStep(dt) {
  const f = finB();
  if (f.dep <= 0) return;
  const g = f.dep * FIN.DEP_RATE * finEvMul('dep') * dt / 60;
  f.dep += g;
  f.depGain += g;
}
function goalSet(t) {
  const f = finB();
  if (!finUnlocked('dep')) return finDeny('적금 통장이 열리면 목표를 정할 수 있어요');
  f.goal = t;
  finNews(t > 0 ? '🎯 저금 목표 ' + money(t) + ' 정함' : '🎯 저금 목표를 취소했어요');
  coinSfx();
  persist();
  return true;
}
function goalStep() {
  const f = finB();
  if (f.goal <= 0 || f.dep < f.goal) return;
  const bonus = Math.round(f.goal * FIN.GOAL_BONUS);
  S.money += bonus;
  finNews('🏆 저금 목표 달성! 보너스 ' + money(bonus));
  announce('🏆 저금 목표 달성!<br><small style="font-size:15px">' + money(f.goal) + ' 모았어요 · 보너스 +' + money(bonus) + '</small>', 3600);
  sfx(1300, 0.25);
  f.goal = 0;
  f.goalN++;
  checkBizAch();
  persist();
}

/* ============================================================
   💩 금융 확장 ⑤ 보험 · 보장 시간 · 자동 갱신 · 보험금 청구
   보험에 들면 30분 동안 보장해요. 또 가입하면 시간이 더해지고 최대 90분까지 쌓여요.
   민원 과태료, 세금 이자, 쥐 도난 피해가 생기면 자동으로 보험금이 나와요.
   ============================================================ */
function insBuy(id) {
  const d = FIN_INS_MAP[id], f = finB();
  if (!d) return false;
  if (!finUnlocked('ins')) return finDeny('누적 번 돈 ' + money(FIN.UNLOCK.ins) + ' 이상이면 보험에 들 수 있어요');
  const cost = finInsCost(d);
  if (S.money < cost) return finDeny('돈이 부족해요 (' + money(cost) + ')');
  S.money -= cost;
  f.flow.prem += cost;
  f.ins[id] = Math.min(FIN.INS_MAX, f.ins[id] + d.sec);
  finNews('🛡️ ' + d.n + ' 가입 · 보장 ' + insMin(id) + '분');
  coinSfx();
  SBX.toast(d.e + ' ' + d.n + ' 가입! 보장 ' + insMin(id) + '분 남았어요', '#93c5fd');
  persist();
  return true;
}
const insMin = id => Math.ceil(finB().ins[id] / 60);
const insActive = id => finB().ins[id] > 0;
// 보장 중이면 보험금을 받고 금액은 0이 돼요 (청구 기록도 남아요)
function insPay(id, amount) {
  if (amount <= 0 || !insActive(id)) return amount;
  const d = FIN_INS_MAP[id];
  finB().claims[id]++;
  finNews('🛡️ ' + d.n + ' 적용 · ' + money(Math.round(amount)) + ' 면제');
  SBX.toast(d.e + ' ' + d.n + ' 적용! ' + money(Math.round(amount)) + ' 면제', '#93c5fd');
  checkBizAch();
  return 0;
}
// 쥐에게 뺏긴 똥을 도난 보험으로 되돌려 받아요
function insRefundTheft(value) {
  const f = finB();
  if (value <= 0 || !insActive('theft')) return 0;
  const pay = Math.round(value);
  S.money += pay;
  f.claims.theft++;
  finNews('🛡️ 도난 보험금 ' + money(pay) + ' 받음');
  SBX.toast('🛡️ 도난 보험금 +' + money(pay), '#93c5fd');
  checkBizAch();
  persist();
  return pay;
}
function insStep(dt) {
  const f = finB();
  FIN_INS.forEach(d => {
    const was = f.ins[d.id];
    if (was > 0) {
      f.ins[d.id] = Math.max(0, was - dt);
      if (was > FIN.INS_WARN_AT && f.ins[d.id] <= FIN.INS_WARN_AT) SBX.toast(d.e + ' ' + d.n + ' 보장이 1분 남았어요. 자동 갱신을 켜면 끊기지 않아요', '#fde047');
      if (f.ins[d.id] <= 0) {
        finNews('🛡️ ' + d.n + ' 보장이 끝났어요');
        SBX.toast(d.e + ' ' + d.n + ' 보장이 끝났어요', '#fca5a5');
      }
    }
    if (!f.auto || !finUnlocked('ins') || f.ins[d.id] >= FIN.AUTO_RENEW_AT) return;
    const c = finInsCost(d);
    if (S.money < c) return;
    S.money -= c;
    f.flow.prem += c;
    f.ins[d.id] = Math.min(FIN.INS_MAX, f.ins[d.id] + d.sec);
    finNews('🔁 ' + d.n + ' 자동 갱신 · ' + money(c));
  });
}
function insToggleAuto() {
  const f = finB();
  f.auto = f.auto ? 0 : 1;
  finNews(f.auto ? '🔁 보험 자동 갱신을 켰어요' : '🔁 보험 자동 갱신을 껐어요');
  coinSfx();
  persist();
  return true;
}

/* ============================================================
   💩 금융 확장 ⑥ 계약 제안 · 흥정 · 계약 맺기 · 납품 · 기한 · 단골
   거래처는 계약 제안을 가져와요. 급행은 빨리 내는 대신 비싸고, 장기는 느긋하지만 싸요.
   거래처 신뢰도가 올라가면 단가가 조금씩 올라가고, 다 내면 다음 제안을 또 줘요.
   ============================================================ */
function conUnitPrice(good, buyer) {
  const base = FIN.CON_UNIT * GMAP[good].mul * priceOf(good) * buyer.mul;
  return Math.max(10, Math.round(base * (1 + FIN.CON_PREMIUM) * (1 + S.prestige * 0.1)));
}
// opt 가 있으면 그 조건으로(단골 제안), 없으면 무작위로 계약 제안을 만들어요
function boardOffer(opt) {
  const f = finB();
  const o0 = opt || {};
  const open = GOODS.filter(goodUnlocked);
  if (!open.length) return false;
  const bi = o0.b !== undefined ? o0.b : Math.floor(Math.random() * FIN_BUYERS.length);
  const buyer = FIN_BUYERS[bi];
  const tk = o0.term || pick(Object.keys(FIN_CON_TERMS));
  const term = FIN_CON_TERMS[tk];
  const good = o0.good || pick(open).id;
  const need = o0.need || Math.round(rnd(buyer.need[0], buyer.need[1]));
  let price = o0.price;
  if (!price) {
    const trust = 1 + finRate(bi) * FIN.RATE_TRUST_MUL;
    price = Math.max(10, Math.round(conUnitPrice(good, buyer) * term.price * finCreditLv().offer * trust));
  }
  const days = o0.days || Math.round(rnd(buyer.days[0], buyer.days[1]) * term.time);
  const o = {
    id: 'o' + Date.now().toString(36) + Math.floor(rnd(10, 99)),
    b: bi,
    good: good,
    need: need,
    term: tk,
    price: price,
    total: need * price,
    days: days,
    exp: FIN.BOARD_TTL,
    hag: 0,
    loyal: o0.loyal ? 1 : 0
  };
  f.board.push(o);
  const tag = o.loyal ? '🤝 단골 제안' : '📨 계약 제안';
  finNews(tag + ': ' + buyer.n + ' · ' + GMAP[good].n + ' ' + need + '개 · ' + term.n);
  SBX.toast(tag + '! ' + buyer.e + ' ' + buyer.n + ' · ' + GMAP[good].e + ' ' + need + '개', '#fde68a');
  sfx(880, 0.12);
  return true;
}
function boardStep(dt) {
  const f = finB();
  for (let i = f.board.length - 1; i >= 0; i--) {
    f.board[i].exp -= dt;
    if (f.board[i].exp <= 0) {
      finNews('⌛ 계약 제안이 사라졌어요 · ' + FIN_BUYERS[f.board[i].b].n);
      f.board.splice(i, 1);
    }
  }
  f.boardT -= dt;
  if (f.boardT > 0) return;
  f.boardT = FIN.BOARD_EVERY * finEvMul('board');
  if (finUnlocked('con') && f.board.length < FIN.BOARD_MAX) boardOffer();
}
function conAccept(bi) {
  const f = finB(), o = f.board[bi];
  if (!o) return false;
  if (f.con.length >= FIN.CON_MAX) return finDeny('계약은 최대 ' + FIN.CON_MAX + '개까지 맺을 수 있어요');
  f.board.splice(bi, 1);
  f.con.push({ id: o.id, b: o.b, good: o.good, need: o.need, term: o.term, price: o.price, total: o.total, days: o.days, hag: o.hag, loyal: o.loyal, got: 0, left: o.days, warned: 0 });
  finNews('✍️ 계약 체결: ' + FIN_BUYERS[o.b].n + ' · ' + FIN_CON_TERMS[o.term].n + ' · 기한 ' + mmss(o.days));
  sfx(880, 0.2);
  SBX.toast('✍️ 계약 체결! 기한 ' + mmss(o.days) + ' 안에 납품해요', '#fde68a');
  persist();
  return true;
}
// 흥정은 제안마다 한 번만 할 수 있어요. 성공하면 단가가 오르고, 실패하면 거래처가 제안을 거둬요
function offerHaggle(bi) {
  const f = finB(), o = f.board[bi];
  if (!o) return false;
  if (o.hag) return finDeny('이 제안은 이미 흥정했어요');
  o.hag = 1;
  const chance = clamp(0.4 + f.credit / 200 + finRate(o.b) * 0.05, 0.2, 0.9);
  if (Math.random() < chance) {
    o.price = Math.round(o.price * FIN.HAGGLE_UP);
    o.total = o.need * o.price;
    finNews('💬 흥정 성공 · 개당 ' + money(o.price));
    sfx(1000, 0.15);
    SBX.toast('💬 흥정 성공! 개당 ' + money(o.price), '#86efac');
  } else {
    f.board.splice(bi, 1);
    f.rate[o.b] = Math.max(0, finRate(o.b) - 1);
    finNews('😤 흥정 실패 · ' + FIN_BUYERS[o.b].n + ' 제안을 거뒀어요');
    errSfx();
    SBX.toast('😤 흥정 실패! 거래처 신뢰 -1', '#fca5a5');
  }
  persist();
  return true;
}
function conCancel(ci) {
  const f = finB(), c = f.con[ci];
  if (!c) return false;
  const buyer = FIN_BUYERS[c.b];
  f.con.splice(ci, 1);
  f.cancels++;
  finCredit(-FIN.CON_CANCEL_CREDIT);
  addRep(-buyer.rep);
  f.rate[c.b] = Math.max(0, finRate(c.b) - 1);
  finNews('🚫 계약 파기 · ' + buyer.n + ' · 평판 -' + buyer.rep);
  errSfx();
  SBX.toast('🚫 계약을 깼어요. 평판 -' + buyer.rep + ' · 신용 -' + FIN.CON_CANCEL_CREDIT, '#fca5a5');
  persist();
  return true;
}
function conExpire(ci) {
  const f = finB(), c = f.con[ci];
  if (!c) return;
  const buyer = FIN_BUYERS[c.b];
  f.con.splice(ci, 1);
  f.failed++;
  finCredit(-FIN.CON_EXPIRE_CREDIT);
  addRep(-buyer.rep);
  f.rate[c.b] = Math.max(0, finRate(c.b) - 1);
  finNews('⌛ 계약 기한 만료 · ' + buyer.n + ' (' + c.got + '/' + c.need + ')');
  errSfx();
  announce('⌛ 계약 기한이 끝났어요<br><small style="font-size:15px">' + buyer.n + ' ' + c.got + '/' + c.need + '개 · 평판 -' + buyer.rep + ' · 신용 -' + FIN.CON_EXPIRE_CREDIT + '</small>', 3600);
}
function conStep(dt) {
  const f = finB();
  for (let i = f.con.length - 1; i >= 0; i--) {
    const c = f.con[i];
    c.left -= dt;
    if (c.left <= 0) {
      conExpire(i);
      continue;
    }
    if (!c.warned && c.left <= FIN.CON_WARN_AT) {
      c.warned = 1;
      announce('⏰ 계약 기한이 얼마 안 남았어요!<br><small style="font-size:15px">' + FIN_BUYERS[c.b].n + ' · ' + c.got + '/' + c.need + '개 납품했어요</small>', 3000);
    }
  }
}
// 자동 납품: 켜 두면 창고에 상품이 있을 때 계약 하나에 조금씩 알아서 넣어요 (한 번에 한 계약만)
function conAutoStep(dt) {
  const f = finB();
  if (!f.autoDel || !f.con.length) return;
  f.autoT -= dt;
  if (f.autoT > 0) return;
  f.autoT = FIN.AUTO_DELIVER_EVERY;
  for (let i = 0; i < f.con.length; i++) {
    const c = f.con[i];
    const st = goodStock(c.good);
    if (st <= 0) continue;
    conDeliver(i, Math.min(FIN.AUTO_DELIVER_MAX, st));
    return;
  }
}
function conToggleAuto() {
  const f = finB();
  f.autoDel = f.autoDel ? 0 : 1;
  finNews(f.autoDel ? '🤖 자동 납품을 켰어요' : '🤖 자동 납품을 껐어요');
  coinSfx();
  persist();
  return true;
}
// 납품: 창고에 있는 상품을 계약 단가로 넘겨요. 세금 계산에도 매출로 들어가요
function conDeliver(ci, n) {
  const f = finB(), c = f.con[ci];
  if (!c) return 0;
  const buyer = FIN_BUYERS[c.b], g = GMAP[c.good];
  const stock = goodStock(c.good);
  const k = Math.min(n, stock, c.need - c.got);
  if (k <= 0) {
    errSfx();
    SBX.toast(stock <= 0 ? g.e + ' ' + g.n + ' 재고가 없어요. 공장에서 만들어요' : '이미 필요한 만큼 납품했어요');
    return 0;
  }
  for (let i = 0; i < k; i++) takeGood(c.good);
  const pay = k * c.price;
  c.got += k;
  f.flow.con += pay;
  f.bpaid[c.b] += pay;
  earn(pay);
  coinSfx();
  SBX.toast(buyer.e + ' ' + g.n + ' ' + k + '개 납품 · +' + money(pay), '#fde047');
  if (c.got >= c.need) conComplete(ci);
  checkBizAch();
  persist();
  return pay;
}
// 다 채우면 보너스를 받고 거래처 신뢰가 올라가요. 신뢰가 쌓이면 단골 제안이 바로 와요
function conComplete(ci) {
  const f = finB(), c = f.con[ci];
  if (!c) return;
  const buyer = FIN_BUYERS[c.b];
  const bonus = Math.round(c.total * FIN.CON_BONUS);
  f.con.splice(ci, 1);
  f.done++;
  f.bdone[c.b]++;
  f.flow.bonus += bonus;
  earn(bonus);
  finCredit(FIN.CON_DONE_CREDIT);
  addRep(buyer.rep);
  f.rate[c.b] = Math.min(5, finRate(c.b) + 1);
  finNews('✅ 계약 완수 · ' + buyer.n + ' 보너스 ' + money(bonus) + ' · 신뢰 ' + f.rate[c.b] + '/5');
  coinSfx();
  announce('✅ 납품 계약 완수!<br><small style="font-size:15px">' + buyer.n + ' 보너스 +' + money(bonus) + ' · 평판 +' + buyer.rep + ' · 신용 +' + FIN.CON_DONE_CREDIT + '</small>', 3400);
  if (f.rate[c.b] >= FIN.CON_LOYAL_MIN && f.board.length < FIN.BOARD_MAX) {
    boardOffer({ b: c.b, good: c.good, need: c.need, term: c.term, price: Math.round(c.price * FIN.CON_LOYAL_MUL), days: c.days, loyal: true });
  }
}

/* ============================================================
   💩 금융 확장 ⑦ 결산 · 틱 · 자리 비움 계산
   ============================================================ */
// 일정 시간마다 순자산(가진 돈 + 적금 - 빚)을 계산해 지난 결산과 비교해요
function finSettle() {
  const f = finB(), net = finNet();
  const prev = f.settle.length ? f.settle[f.settle.length - 1] : null;
  f.settle.push(net);
  if (f.settle.length > FIN.SETTLE_MAX) f.settle.splice(0, f.settle.length - FIN.SETTLE_MAX);
  if (prev === null) return;
  const d = net - prev;
  const pctTxt = prev ? ' (' + (d >= 0 ? '+' : '') + Math.round(d / Math.max(1, Math.abs(prev)) * 100) + '%)' : '';
  finNews('📊 결산 · 순자산 ' + finMoney(net) + pctTxt);
  SBX.toast('📊 결산: 순자산 ' + finMoney(net) + ' · ' + (d >= 0 ? '▲ ' : '▼ ') + money(Math.abs(d)), d >= 0 ? '#86efac' : '#fca5a5');
}
function settleStep(dt) {
  const f = finB();
  f.settleT -= dt;
  if (f.settleT > 0) return;
  f.settleT = FIN.SETTLE_EVERY;
  finSettle();
}
function tipStep(dt) {
  const f = finB();
  f.tipT -= dt;
  if (f.tipT > 0) return;
  f.tipT = 120;
  if (!finUnlocked('loan') || $('story').style.display === 'flex' || UI.cur) return;
  SBX.toast(FIN_TIPS[f.tipI % FIN_TIPS.length], '#e0f2fe');
  f.tipI++;
}
function finStep(dt) {
  const f = finB();
  if (f.recT > 0) f.recT = Math.max(0, f.recT - dt);
  finEvStep(dt);
  loanStep(dt);
  depStep(dt);
  goalStep();
  insStep(dt);
  boardStep(dt);
  conStep(dt);
  conAutoStep(dt);
  settleStep(dt);
  tipStep(dt);
}
// 자리를 비운 동안: 이자는 최대 30분치만, 계약 기한과 보험 시간은 실제 시간대로 흘러요
function finOffline(sec) {
  const f = finB(), t = Math.min(sec, FIN.OFFLINE_CAP);
  if (f.dep > 0) {
    const g = f.dep * FIN.DEP_RATE * finEvMul('dep') * t / 60;
    f.dep += g;
    f.depGain += g;
  }
  if (f.loan.owed > 0) {
    const int = f.loan.base * finIntRate() * t / 60;
    f.loan.owed += int;
    f.flow.loanInt += int;
    f.loan.due -= t;
    if (f.loan.due <= 0) loanDefault();
  }
  f.recT = Math.max(0, f.recT - sec);
  FIN_INS.forEach(d => { f.ins[d.id] = Math.max(0, f.ins[d.id] - sec); });
  for (let i = f.con.length - 1; i >= 0; i--) {
    f.con[i].left -= sec;
    if (f.con[i].left <= 0) conExpire(i);
  }
  for (let i = f.board.length - 1; i >= 0; i--) {
    f.board[i].exp -= sec;
    if (f.board[i].exp <= 0) f.board.splice(i, 1);
  }
  f.settleT -= sec;
  if (f.settleT <= 0) { f.settleT = FIN.SETTLE_EVERY; finSettle(); }
  if (finUnlocked('con') && f.board.length < FIN.BOARD_MAX && sec > 60) boardOffer();
}

/* ============================================================
   💩 금융 확장 ⑧ 화면 · 패널 · 버튼 · 은행 건물 · 머리 위 표시
   ============================================================ */
const finH = t => `<h3 style="margin:12px 0 4px;font-size:15px">${t}</h3>`;
const finLog = f => (f.log.length ? f.log.slice(-5).reverse().map(x => `<div style="font-size:12px;padding:3px 6px;background:#0f172a;border-radius:8px;margin:3px 0">${x}</div>`).join('') : '<div style="font-size:12px;opacity:.7">아직 소식이 없어요</div>');
function finReport() {
  const f = finB(), dep = Math.floor(f.dep), owed = Math.ceil(f.loan.owed);
  const assets = S.money + dep;
  const net = assets - owed;
  let h = row('💼', '자산 합계 ' + money(assets), '가진 돈 ' + money(S.money) + ' + 적금 ' + money(dep));
  h += row('🏦', '빚 ' + money(owed), owed > 0 ? '갚을 빚이 남아 있어요' : '빚이 없어요');
  h += row('⚖️', '순자산 ' + finMoney(net), net >= 0 ? '빚을 빼고 남은 재산이에요' : '빚이 재산보다 많아요. 먼저 갚아요!');
  h += row('🧮', '빚 비율 ' + (assets > 0 ? Math.round(owed / assets * 100) : 0) + '%', '자산에 비해 빚이 얼마나 큰지 보여 줘요. 낮을수록 안전해요');
  h += row('📦', '계약 납품 수입 ' + money(Math.round(f.flow.con)), '계약으로 받은 돈 (세금 계산에 들어가요)');
  h += row('🎁', '계약 보너스 ' + money(Math.round(f.flow.bonus)), '전부 납품해서 받은 보너스');
  h += row('🛡️', '보험금 ' + money(Math.round(f.flow.ins)), '보험으로 면제되거나 돌려받은 돈');
  h += row('🐷', '적금 이자 ' + money(Math.floor(f.depGain)), '맡겨 둔 돈에서 생긴 이자');
  h += row('📉', '대출 이자 ' + money(Math.round(f.flow.loanInt)), '빌린 돈에 낸 이자');
  h += row('🚨', '연체 벌금 ' + money(Math.round(f.flow.fee)), '기한을 넘겨 낸 벌금');
  h += row('🧾', '낸 세금 ' + money(B().st.taxPaid), '세무 감사 때 낸 세금');
  const inc = f.flow.con + f.flow.bonus + f.flow.ins + f.depGain;
  const part = v => (inc > 0 ? Math.round(v / inc * 100) : 0);
  h += row('📊', '금융 수입 ' + money(Math.round(inc)), '계약 ' + part(f.flow.con) + '% · 보너스 ' + part(f.flow.bonus) + '% · 보험 ' + part(f.flow.ins) + '% · 적금 ' + part(f.depGain) + '%', bar(inc ? f.flow.con : 0, inc || 1));
  h += row('🧷', '보험료 낸 돈 ' + money(Math.round(f.flow.prem)), f.flow.prem > 0 ? '보험금으로 돌려받은 돈은 ' + Math.round(f.flow.ins / f.flow.prem * 100) + '%예요' : '아직 보험에 든 적이 없어요');
  h += row('📈', '순자산 추이', f.settle.length ? '4분마다 계산해요. 지금 ' + finMoney(f.settle[f.settle.length - 1]) : '첫 결산을 기다리는 중이에요', f.settle.length >= 2 ? '<span style="letter-spacing:1px">' + finSparkRel(f.settle) + '</span>' : '');
  return h;
}
// 지금 신경 써야 할 일을 알려 줘요 (은행 · 계약 탭 맨 위, 최대 3줄)
function finAdvice() {
  const f = finB(), out = [];
  if (f.loan.owed > 0 && f.loan.due < 120) out.push('🚨 빚 기한이 ' + mmss(Math.ceil(f.loan.due)) + ' 남았어요. 지금 갚아요');
  if (f.loan.owed > 0 && f.loan.due >= 120 && S.money >= f.loan.owed) out.push('💵 돈이 충분해요. 빚을 미리 갚으면 신용이 더 올라요');
  if (f.credit < FIN.RECOVER_MIN_CREDIT && f.recT <= 0) out.push('🤝 신용이 낮아요. 신용 회복 상담을 받아 보세요');
  if (finUnlocked('ins') && !f.auto && FIN_INS.some(d => f.ins[d.id] < FIN.AUTO_RENEW_AT)) out.push('🔁 보험이 끊기기 전에 자동 갱신을 켜 두세요');
  if (f.auto && S.money < 1000) out.push('🔁 자동 갱신에 돈이 모자랄 수 있어요');
  f.con.forEach(c => { if (c.got < c.need && goodStock(c.good) === 0) out.push('📦 ' + GMAP[c.good].n + ' 재고가 없어서 계약이 위험해요'); });
  f.board.forEach(o => { if (o.exp < 30) out.push('⌛ ' + FIN_BUYERS[o.b].n + ' 제안이 곧 사라져요'); });
  if (f.goal > 0 && f.dep >= f.goal * 0.8) out.push('🎯 저금 목표가 거의 다 찼어요!');
  if (FIN_EV.cur && FIN_EV.cur.loan > 1 && f.loan.owed <= 0 && finUnlocked('loan')) out.push('📉 금리가 오르는 중이에요. 지금은 빌리지 않는 게 좋아요');
  if (!out.length) out.push('✅ 지금은 급한 일이 없어요');
  return out.slice(0, 3);
}
function panelFin() {
  const f = finB(), L = f.loan, lim = finLimit(), lv = finCreditLv();
  let h = note('은행은 돈을 빌려주고, 맡아 주고, 보험도 팔아요. 빚은 기한 안에 갚아야 신용이 올라요.');
  h += finAdvice().map(t => note(t)).join('');
  if (FIN_EV.cur) h += row(FIN_EV.cur.e, FIN_EV.cur.n + ' · ' + Math.ceil(FIN_EV.t) + '초 남음', FIN_EV.cur.d);
  h += row('📈', '신용 ' + Math.round(f.credit) + '점 · ' + lv.n, lv.d + (f.ch.length ? '<br><span style="letter-spacing:1px">' + finSpark(f.ch) + '</span>' : ''), bar(f.credit, FIN.CREDIT_MAX));
  if (f.credit < FIN.RECOVER_MIN_CREDIT) {
    h += row('🤝', '신용 회복 상담', '신용이 낮을 때 상담료를 내면 신용이 올라요 · 5분마다 한 번',
      btn('data-frec="1"', f.recT > 0 ? mmss(Math.ceil(f.recT)) : '상담 ' + money(finRecoverCost()), f.recT <= 0 && S.money >= finRecoverCost()));
  }
  h += finH('💵 대출');
  if (!finUnlocked('loan')) {
    h += row('🔒', '대출 창구', '누적 번 돈 ' + money(FIN.UNLOCK.loan) + ' 이상이면 열려요');
  } else if (L.owed > 0) {
    const rate = Math.round(finIntRate() * 1000) / 10;
    const warnTxt = L.warn >= 2 ? ' · ⚠️ 최후통첩' : L.warn >= 1 ? ' · 📮 독촉장' : '';
    h += row(L.late ? '🚨' : '⏳', '빚 ' + money(Math.ceil(L.owed)) + (L.late ? ' · 연체 중' : '') + warnTxt,
      '빌린 돈 ' + money(Math.round(L.base)) + ' · 이자 1분 ' + rate + '% · 갚을 기한 ' + mmss(Math.max(0, Math.ceil(L.due))) + ' 남음' + bar(loanProgress(), 100),
      '<div class="ops-btns">' + btn('data-finr="25"', '25%', S.money > 0) + btn('data-finr="50"', '50%', S.money > 0) + btn('data-finr="100"', '전부 갚기', S.money > 0) + '</div>');
  } else {
    h += '<div class="tabs2">' + Object.keys(FIN_LOAN_TERMS).map(k => `<button data-fterm="${k}" class="${FIN_UI.term === k ? 'on' : ''}">${FIN_LOAN_TERMS[k].n} · ${FIN_LOAN_TERMS[k].d}</button>`).join('') + '</div>';
    const cap = FIN_UI.term === 'urgent' ? FIN.URGENT_CAP : 1;
    const avail = Math.floor(lim * cap);
    const urgentLock = FIN_UI.term === 'urgent' && f.credit < FIN.URGENT_MIN_CREDIT;
    const tm = FIN_LOAN_TERMS[FIN_UI.term] || FIN_LOAN_TERMS.short;
    const ex = Math.max(100, Math.floor(avail * 0.5));
    const projInt = Math.round(ex * tm.rate * finEvMul('loan') * lv.rate * tm.sec / 60);
    h += row('🏦', '빌리기 · 한도 ' + money(avail), '지금까지 ' + L.taken + '번 빌렸어요. 한 번에 하나만 빌릴 수 있어요 · ' + money(ex) + '을 빌리면 기한까지 이자 약 ' + money(projInt) + (urgentLock ? ' · 긴급 대출은 신용 ' + FIN.URGENT_MIN_CREDIT + '점부터' : ''),
      '<div class="ops-btns">' + btn('data-finl="25"', '25%', avail >= 100 && !urgentLock) + btn('data-finl="50"', '50%', avail >= 100 && !urgentLock) + btn('data-finl="100"', '최대', avail >= 100 && !urgentLock) + '</div>');
  }
  h += finH('💰 적금 · 저금 목표');
  if (!finUnlocked('dep')) {
    h += row('🔒', '적금 통장', '누적 번 돈 ' + money(FIN.UNLOCK.dep) + ' 이상이면 열려요');
  } else {
    h += row('🐷', '적금 ' + money(Math.floor(f.dep)), '1분마다 잔액의 ' + (FIN.DEP_RATE * 100).toFixed(1) + '%가 복리로 붙어요 · 지금까지 이자 ' + money(Math.floor(f.depGain)) + ' · 10분 뒤 약 +' + money(Math.round(f.dep * ((1 + FIN.DEP_RATE) ** 10 - 1))),
      '');
    h += '<div class="ops-btns" style="margin:-4px 0 8px 44px">' + btn('data-fdp="10"', '10% 넣기', S.money >= 100) + btn('data-fdp="50"', '절반 넣기', S.money >= 100) + btn('data-fdw="50"', '절반 찾기', f.dep >= 1) + btn('data-fdw="100"', '전부 찾기', f.dep >= 1) + '</div>';
    const goalTxt = f.goal > 0 ? '목표 ' + money(f.goal) + ' · ' + Math.min(100, Math.floor(f.dep / f.goal * 100)) + '%' + bar(f.dep, f.goal) : '목표를 정하면 채웠을 때 보너스를 받아요';
    h += row('🎯', '저금 목표', goalTxt, '<div class="ops-btns">' + FIN_GOAL_STEPS.map(t => btn(`data-fgoal="${t}"`, money(t), f.goal !== t)).join('') + (f.goal > 0 ? btn('data-fgoal="0"', '취소', true) : '') + '</div>');
  }
  h += finH('🛡️ 보험');
  if (!finUnlocked('ins')) {
    h += row('🔒', '보험 창구', '누적 번 돈 ' + money(FIN.UNLOCK.ins) + ' 이상이면 열려요');
  } else {
    h += row('🔁', '자동 갱신 ' + (f.auto ? '켜짐' : '꺼짐'), '보장이 1분 남기 전에 자동으로 다시 들어요 (돈이 있을 때만)', btn('data-fauto="1"', f.auto ? '끄기' : '켜기', true));
    h += note('한 번 가입하면 30분 보장이에요. 또 가입하면 시간이 더해지고, 최대 90분까지 쌓여요.');
    FIN_INS.forEach(d => {
      const c = finInsCost(d), on = insActive(d.id);
      h += row(d.e, d.n + (on ? ' · 보장 중 ' + insMin(d.id) + '분' : ' · 가입 안 함'), d.d + ' · 청구 ' + f.claims[d.id] + '번',
        btn(`data-fin="${d.id}"`, (on ? '연장 ' : '가입 ') + money(c), S.money >= c));
    });
  }
  h += row('📜', '빚 기록', '빌린 ' + L.taken + '번 · 다 갚은 ' + L.repaidN + '번 · 연체 ' + L.defaults + '번', '');
  h += row('🧾', '보험금 청구 ' + finClaimsTotal() + '번', '세무 ' + f.claims.tax + ' · 민원 ' + f.claims.fine + ' · 도난 ' + f.claims.theft, '');
  h += finH('🏦 은행 소식');
  h += finLog(f);
  return h;
}
function panelCon() {
  const f = finB();
  let h = note('거래처와 계약하면 정해진 기한 안에 상품을 납품해요. 다 내면 보너스가 붙고, 못 맞추면 평판이 떨어져요.');
  h += finAdvice().map(t => note(t)).join('');
  if (!finUnlocked('con')) return h + row('🔒', '계약 창구', '누적 번 돈 ' + money(FIN.UNLOCK.con) + ' 이상이면 열려요');
  h += row('🏁', '완수 ' + f.done + ' · 실패 ' + f.failed + ' · 파기 ' + f.cancels, '완수하면 보너스를 받고 거래처 신뢰가 올라가요. 실패하거나 파기하면 평판과 신용이 떨어져요');
  h += row('📊', '진행 중 계약 ' + f.con.length + '/' + FIN.CON_MAX, '계약을 맺으면 그 거래처에 정해진 수만큼 내야 해요. 창고 재고를 남겨 두세요.');
  h += row('🤖', '자동 납품 ' + (f.autoDel ? '켜짐' : '꺼짐'), '창고에 상품이 있으면 계약 하나에 20초마다 최대 2개씩 알아서 넣어요', btn('data-fadel="1"', f.autoDel ? '끄기' : '켜기', true));
  h += finH('📝 진행 중인 계약');
  if (!f.con.length) h += row('📭', '진행 중인 계약이 없어요', '아래 계약 제안에서 골라 맺어요');
  f.con.forEach((c, i) => {
    const buyer = FIN_BUYERS[c.b], g = GMAP[c.good], st = goodStock(c.good), tm = FIN_CON_TERMS[c.term];
    const bt = '<div class="ops-btns">' + btn(`data-fdel="${i}:1"`, '1개', st > 0) + btn(`data-fdel="${i}:5"`, '5개', st > 0) + btn(`data-fdel="${i}:999"`, '가능한 만큼', st > 0) + btn(`data-fcx="${i}"`, '🚫 파기', true) + '</div>';
    h += row(buyer.e, buyer.n + ' · ' + g.e + ' ' + g.n + ' ' + c.got + '/' + c.need + ' · ' + tm.n + (c.loyal ? ' · 🤝' : ''),
      '개당 ' + money(c.price) + ' · 총 ' + money(c.total) + ' · 전부 내면 보너스 +' + Math.round(FIN.CON_BONUS * 100) + '% · 기한 ' + mmss(Math.max(0, Math.ceil(c.left))) + ' · 창고 ' + st + '개' + bar(c.got, c.need), '');
    h += '<div style="margin:-4px 0 8px 44px">' + bt + '</div>';
  });
  h += finH('📨 계약 제안 (' + f.board.length + '/' + FIN.BOARD_MAX + ')');
  if (!f.board.length) h += note('새 제안을 기다리는 중이에요. 잠시 뒤에 또 와요.');
  f.board.forEach((o, i) => {
    const buyer = FIN_BUYERS[o.b], g = GMAP[o.good], tm = FIN_CON_TERMS[o.term];
    const acts = '<div class="ops-btns">' + btn(`data-facc="${i}"`, '계약하기', f.con.length < FIN.CON_MAX) + btn(`data-fhag="${i}"`, o.hag ? '흥정 끝' : '💬 흥정', !o.hag) + '</div>';
    h += row(buyer.e, (o.loyal ? '🤝 ' : '') + buyer.n + ' · ' + g.e + ' ' + g.n + ' ' + o.need + '개 · ' + tm.e + ' ' + tm.n,
      tm.d + ' · 개당 ' + money(o.price) + ' · 총 ' + money(o.total) + ' · 기한 ' + mmss(o.days) + ' · 제안 ' + Math.ceil(o.exp) + '초 남음', acts);
  });
  h += finH('🤝 거래처 신뢰도');
  FIN_BUYERS.forEach((b, i) => {
    const r = finRate(i);
    const rec = '완수 ' + f.bdone[i] + '번 · 납품 ' + money(Math.round(f.bpaid[i]));
    h += row(b.e, b.n + ' · ' + '★'.repeat(r) + '☆'.repeat(5 - r), (r >= FIN.CON_LOYAL_MIN ? '신뢰가 쌓였어요. 계약을 다 내면 단골 제안이 와요' : '계약을 제때 끝내면 신뢰가 올라가요') + ' · ' + rec + bar(r, 5));
  });
  h += finH('📊 재무 보고서');
  h += finReport();
  h += finH('📰 계약 소식');
  h += finLog(f);
  return h;
}
function bindFin(q) {
  q('[data-finl]', b => { b.onclick = () => { loanTake(+b.dataset.finl); renderPanel(); }; });
  q('[data-finr]', b => { b.onclick = () => { loanRepay(+b.dataset.finr); renderPanel(); }; });
  q('[data-fterm]', b => { b.onclick = () => { FIN_UI.term = b.dataset.fterm; renderPanel(); }; });
  q('[data-frec]', b => { b.onclick = () => { finRecover(); renderPanel(); }; });
  q('[data-fdp]', b => { b.onclick = () => { depPut(+b.dataset.fdp); renderPanel(); }; });
  q('[data-fdw]', b => { b.onclick = () => { depTake(+b.dataset.fdw); renderPanel(); }; });
  q('[data-fgoal]', b => { b.onclick = () => { goalSet(+b.dataset.fgoal); renderPanel(); }; });
  q('[data-fauto]', b => { b.onclick = () => { insToggleAuto(); renderPanel(); }; });
  q('[data-fadel]', b => { b.onclick = () => { conToggleAuto(); renderPanel(); }; });
  q('[data-fin]', b => { b.onclick = () => { insBuy(b.dataset.fin); renderPanel(); }; });
  q('[data-facc]', b => { b.onclick = () => { conAccept(+b.dataset.facc); renderPanel(); }; });
  q('[data-fhag]', b => { b.onclick = () => { offerHaggle(+b.dataset.fhag); renderPanel(); }; });
  q('[data-fdel]', b => { b.onclick = () => { const a = b.dataset.fdel.split(':'); conDeliver(+a[0], +a[1]); renderPanel(); }; });
  q('[data-fcx]', b => { b.onclick = () => { if (confirm('계약을 깰까요? 평판과 신용이 떨어지고 거래처 신뢰도도 떨어져요.')) conCancel(+b.dataset.fcx); renderPanel(); }; });
}
TABS.splice(TABS.findIndex(t => t[0] === 'ops'), 0, ['fin', '🏦 은행'], ['con', '📝 계약']);
BIZ_PANELS.fin = panelFin;
BIZ_PANELS.con = panelCon;
GUIDE.push(
  ['🏦', '은행 대출', '🏦 은행에서 돈을 빌려요. 5분(긴급)·10분(단기)·20분(장기) 안에 갚아야 신용이 올라요. 독촉장이 오면 서둘러 갚아요.'],
  ['🐷', '적금 · 저금 목표', '남는 돈을 맡기면 1분마다 복리로 불어나요. 목표를 정해 채우면 보너스를 받아요.'],
  ['🛡️', '보험', '민원 과태료, 세금 이자, 쥐 도난 피해를 보험으로 막아요. 자동 갱신을 켜면 끊기지 않아요.'],
  ['📝', '납품 계약', '📝 계약에서 거래처 제안을 골라 맺어요. 흥정으로 단가를 올릴 수 있어요. 기한 안에 창고 상품을 넣고, 다 채우면 보너스와 단골 제안이 와요.']
);
BIZ_ACHS.push(
  { id: 'fin_loan1', e: '🏦', n: '첫 대출', d: '은행에서 처음 돈 빌리기', get: () => finB().loan.taken, v: 1, r: 800 },
  { id: 'fin_pay3', e: '✅', n: '성실한 채무자', d: '대출을 3번 다 갚기', get: () => finB().loan.repaidN, v: 3, r: 6000 },
  { id: 'fin_cr90', e: '👑', n: '신용 최우수', d: '신용 90점 이상 올리기', get: () => Math.floor(finB().credit), v: 90, r: 15000 },
  { id: 'fin_dep', e: '🐷', n: '저축왕', d: '적금 잔액 10만 넘기기', get: () => Math.floor(finB().dep), v: 100000, r: 20000 },
  { id: 'fin_ins3', e: '🛡️', n: '든든한 보험', d: '보험 보장을 3번 받기', get: () => finClaimsTotal(), v: 3, r: 8000 },
  { id: 'fin_con5', e: '📝', n: '납품 달인', d: '납품 계약 5번 완수', get: () => finB().done, v: 5, r: 20000 },
  { id: 'fin_con20', e: '🏭', n: '거래처 부자', d: '납품 계약 20번 완수', get: () => finB().done, v: 20, r: 90000 },
  { id: 'fin_goal', e: '🎯', n: '목표 달성', d: '저금 목표 한 번 채우기', get: () => finB().goalN, v: 1, r: 5000 },
  { id: 'fin_rich', e: '💼', n: '금융 큰손', d: '금융으로 번 돈 100만 넘기기', get: () => Math.floor(finB().flow.con + finB().flow.bonus + finB().flow.ins), v: 1000000, r: 50000 },
  { id: 'fin_auto', e: '🤖', n: '자동화 사장님', d: '자동 납품을 켜고 계약 10번 완수', get: () => (finB().autoDel ? finB().done : 0), v: 10, r: 30000 }
);

// 은행 건물 (3D) · 머리 위 글자는 빚과 적금 상태를 보여 줘요
const bankView = (function () {
  const g = new T.Group();
  g.position.set(BANK_AT.x, 0, BANK_AT.z);
  scene.add(g);
  mk(BOX, 0xe0f2fe, 2.8, 2.0, 2.0, 0, 1.0, 0, g);
  mk(BOX, 0x1d4ed8, 3.2, 0.3, 2.4, 0, 2.15, 0, g);
  [-1.1, -0.37, 0.37, 1.1].forEach(x => mk(CYL, 0xf8fafc, 0.16, 1.9, 0.16, x, 1.0, 1.1, g));
  mk(BOX, 0x0f172a, 0.9, 1.2, 0.05, 0, 0.6, 1.02, g);
  const sign = textSprite('🏦 은행', '#bfdbfe', 2.6);
  sign.position.set(0, 3.2, 0);
  g.add(sign);
  return { g, sign, last: '' };
})();
function finViews() {
  const f = finB(), L = f.loan;
  const label = L.owed > 0 ? '🏦 빚 ' + money(Math.ceil(L.owed)) : (f.dep >= 1 ? '🏦 적금 ' + money(Math.floor(f.dep)) : '🏦 은행');
  if (bankView.last !== label) {
    bankView.last = label;
    bankView.sign.userData.set(label, L.owed > 0 ? '#fca5a5' : '#bfdbfe');
  }
}
function finActions(test) {
  test(BANK_AT.x + 2.2, BANK_AT.z, 2.8, { t: 'extopen', tab: 'fin', label: '🏦 은행 열기(E)' });
}

const tabBarCss = document.createElement('style');
tabBarCss.textContent = '.tabbar{flex-wrap:nowrap!important;overflow-x:auto;overflow-y:hidden;padding-bottom:4px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}.tabbar button{flex:0 0 auto;white-space:nowrap;min-height:36px}.ops-btns{display:flex;gap:4px;flex-wrap:wrap}@media (max-height:520px){#pnl .rw{padding:5px 8px;margin:3px 0}#pnl .rw .em{font-size:22px;flex-basis:30px}#pnl .rw .tx b{font-size:13px}#pnl .rw .tx small{font-size:11px}#pnl .rw button{padding:6px 9px}}#toast{top:112px}@media (max-height:520px){#hGoal{font-size:11px!important;max-width:70vw!important}}';
document.head.appendChild(tabBarCss);

SBX.start('poop', save => {
  S = mergeSave(save);
  rollQuests();
  SBX.sens = S.sens;
  { const bm = me.userData.body.material; if (bm && !Array.isArray(bm) && bm.color && !bm.map) bm.color.setHSL(SBX.hueOf((SBX.user && SBX.user.name) || 'x'), 0.6, 0.5); }
  S.friends.forEach(f => { f.nf = rnd(40, 90); });
  S.dealers.forEach(d => { d.t = rnd(0, 3); });
  offlineGain();
  fillOrders();
  showDecos();
  window.SBX_POS = () => [P.x, 0, P.z, P.face];
  SBX.onFlush = persist;
  refreshViews(); refreshHud();
  SBX.banner('💩 똥 장사 타이쿤<br><small style="font-size:15px">친구가 싼 똥을 모아 창고에 넣고, 상인이 팔아 줘요!</small>', 3200);
  if (!S.story) setTimeout(() => showStory(STORY_START, null), 800);
  SBX.loop(gameStep);
});

/* ===== 📺 광고 보상 (FloxLand 소개 영상) ===== */
if (window.SBXAD) { const adR = () => Math.max(500, Math.round((S.earned || 0) * 0.02)); SBXAD.mount({ game: 'poop', ib:{gain:m=>{const r=Math.round(adR()*m);S.money+=r;persist();return '💰 +'+money(r)},lose:m=>{const r=Math.min(S.money,Math.round(adR()*m));S.money-=r;persist();return r?'💰 -'+money(r):''}}, text: () => '💰 ' + money(adR()), give: () => { const r = adR(); S.money += r; persist(); return '💰 ' + money(r) + '!'; } }); }

