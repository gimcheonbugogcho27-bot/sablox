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
const COLS = 6, MAXPL = 48;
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
  S.active = S.active.filter(id => S.pets.includes(id)).slice(0, petSlots());
  SAVE_FIX.forEach(f => f(S));
}
// ---------- 확장 훅 ----------
const GROW_MULS = [];     // (plotIndex, plot) => 배수
const SELL_MULS = [];     // () => 배수
const HARVEST_HOOKS = []; // (plotIndex, crop, mutation, value) => 값 보정(숫자) 또는 undefined
const PLANT_HOOKS = [];   // (plotIndex, cropId)
const TICK_HOOKS = [];    // (dt)
const MUT_HOOKS = [];     // (plot, list) 변이 후보를 추가
const SELL_HOOKS = [];    // (value, count)
// 확장 모듈이 저장 필드를 추가할 때 사용: 기본값에 병합하고 현재 S에도 즉시 채워 넣는다
function extendDefault(obj) {
  Object.assign(DEFAULT, obj);
  Object.keys(obj).forEach(k => { if (S[k] === undefined) S[k] = JSON.parse(JSON.stringify(obj[k])); });
}
const UI = {};
const PANEL_EXT = {};   // 확장 패널: key -> render 함수
const TAP_HOOKS = [];     // (raycaster) => true 이면 입력을 소비
const START_HOOKS = [];   // 게임 시작(저장 불러온 뒤)에 실행할 함수들
const SAVE_FIX = [];     // 확장 모듈이 저장 데이터를 보정할 때 쓰는 함수들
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
   작물 40종 추가 (총 60종) / 계절 / 숙련도 / 환생 요구량
   season: 'spring' | 'summer' | 'autumn' | 'winter' | null(사계절)
   ============================================================ */
const NEW_CROPS = [
  { id: 'lettuce',  n: '상추',       e: '🥬', c: 0x6adf4a, price: 25,         dur: 30,    sell: 45,          stock: 28, season: 'spring' },
  { id: 'potato',   n: '감자',       e: '🥔', c: 0xc8a060, price: 150,        dur: 60,    sell: 270,         stock: 24, season: 'autumn' },
  { id: 'onion',    n: '양파',       e: '🧅', c: 0xe8c48a, price: 250,        dur: 75,    sell: 450,         stock: 22, season: 'autumn' },
  { id: 'garlic',   n: '마늘',       e: '🧄', c: 0xf4eedd, price: 600,        dur: 100,   sell: 1100,        stock: 20, season: 'autumn' },
  { id: 'cucumber', n: '오이',       e: '🥒', c: 0x3aa03a, price: 700,        dur: 110,   sell: 1300,        rg: 70,   stock: 18, season: 'summer' },
  { id: 'eggplant', n: '가지',       e: '🍆', c: 0x6a2a8a, price: 1300,       dur: 160,   sell: 2500,        stock: 16, season: 'summer' },
  { id: 'broccoli', n: '브로콜리',   e: '🥦', c: 0x2a8a3a, price: 1500,       dur: 170,   sell: 2900,        stock: 14, season: 'winter' },
  { id: 'peanut',   n: '땅콩',       e: '🥜', c: 0xc89a5a, price: 2500,       dur: 220,   sell: 5100,        stock: 14, season: 'autumn' },
  { id: 'chestnut', n: '밤',         e: '🌰', c: 0x7a4a2a, price: 4500,       dur: 280,   sell: 10500,       stock: 11, season: 'autumn' },
  { id: 'cherry',   n: '체리',       e: '🍒', c: 0xc0102a, price: 8000,       dur: 360,   sell: 19000,       rg: 250,  stock: 9, season: 'spring' },
  { id: 'peach',    n: '복숭아',     e: '🍑', c: 0xffa08a, price: 12000,      dur: 420,   sell: 32000,       rg: 300,  stock: 8, season: 'summer' },
  { id: 'pear',     n: '배',         e: '🍐', c: 0xcadf5a, price: 26000,      dur: 520,   sell: 76000,       stock: 7, season: 'autumn' },
  { id: 'lemon',    n: '레몬',       e: '🍋', c: 0xffee3a, price: 45000,      dur: 650,   sell: 140000,      rg: 450,  stock: 6, season: 'summer' },
  { id: 'orange',   n: '오렌지',     e: '🍊', c: 0xff9a1a, price: 75000,      dur: 780,   sell: 240000,      rg: 520,  stock: 6, season: 'winter' },
  { id: 'kiwi',     n: '키위',       e: '🥝', c: 0x7aaa2a, price: 130000,     dur: 950,   sell: 440000,      stock: 5, season: 'spring' },
  { id: 'pine',     n: '파인애플',   e: '🍍', c: 0xffc82a, price: 230000,     dur: 1100,  sell: 800000,      stock: 4, season: 'summer' },
  { id: 'olive',    n: '올리브',     e: '🫒', c: 0x6a7a2a, price: 400000,     dur: 1300,  sell: 1500000,     stock: 4, season: null },
  { id: 'pea',      n: '완두콩',     e: '🫛', c: 0x5acf5a, price: 650000,     dur: 1450,  sell: 2600000,     rg: 950,  stock: 4, season: 'spring' },
  { id: 'ginger',   n: '생강',       e: '🫚', c: 0xd8b070, price: 1000000,    dur: 1700,  sell: 4800000,     stock: 3, season: 'winter' },
  { id: 'rice',     n: '벼',         e: '🌾', c: 0xe8d070, price: 1800000,    dur: 1900,  sell: 8500000,     stock: 3, season: 'autumn' },
  { id: 'tea',      n: '찻잎',       e: '🍵', c: 0x4aaa4a, price: 3000000,    dur: 2200,  sell: 15000000,    rg: 1500, stock: 2, season: 'spring' },
  { id: 'coffee',   n: '커피콩',     e: '☕', c: 0x5a3a2a, price: 5500000,    dur: 2500,  sell: 29000000,    rg: 1700, stock: 2, season: null },
  { id: 'lotus',    n: '연꽃',       e: '🪷', c: 0xff9ac8, price: 8000000,    dur: 2700,  sell: 43000000,    stock: 2, season: 'summer' },
  { id: 'sakura',   n: '벚꽃',       e: '🌸', c: 0xffb0d0, price: 12000000,   dur: 2900,  sell: 68000000,    stock: 2, season: 'spring' },
  { id: 'sunflow',  n: '해바라기',   e: '🌻', c: 0xffc800, price: 15000000,   dur: 3100,  sell: 90000000,    stock: 2, season: 'summer' },
  { id: 'clover',   n: '네잎클로버', e: '🍀', c: 0x2acf4a, price: 24000000,   dur: 3400,  sell: 150000000,   stock: 2, season: 'spring' },
  { id: 'maple',    n: '단풍잎',     e: '🍁', c: 0xe0501a, price: 35000000,   dur: 3600,  sell: 230000000,   stock: 1, season: 'autumn' },
  { id: 'snowfl',   n: '눈꽃',       e: '❄️', c: 0xcfeaff, price: 50000000,   dur: 3800,  sell: 340000000,   stock: 1, season: 'winter' },
  { id: 'crystal',  n: '수정초',     e: '💎', c: 0x6adfff, price: 80000000,   dur: 4200,  sell: 570000000,   stock: 1, season: null },
  { id: 'starf',    n: '별사탕',     e: '⭐', c: 0xffe84a, price: 140000000,  dur: 4600,  sell: 1000000000,  stock: 1, season: null },
  { id: 'comet',    n: '혜성열매',   e: '☄️', c: 0xff7a3a, price: 250000000,  dur: 5000,  sell: 1900000000,  stock: 1, season: null },
  { id: 'moonf',    n: '달맞이꽃',   e: '🌙', c: 0xdad0ff, price: 450000000,  dur: 5500,  sell: 3600000000,  stock: 1, season: null },
  { id: 'aurorafl', n: '오로라꽃',   e: '🌈', c: 0x7affc8, price: 800000000,  dur: 6000,  sell: 6800000000,  stock: 1, season: 'winter' },
  { id: 'timef',    n: '시간의 열매', e: '⏳', c: 0xd0b060, price: 1.5e9,     dur: 6600,  sell: 1.3e10,      stock: 1, season: null },
  { id: 'worldleaf', n: '세계수 잎', e: '🌳', c: 0x2a9a4a, price: 3e9,        dur: 7200,  sell: 2.7e10,      stock: 1, season: null },
  { id: 'galaxy',   n: '은하꽃',     e: '🌌', c: 0x4a3acf, price: 6e9,        dur: 8000,  sell: 5.8e10,      stock: 1, season: null },
  { id: 'voidf',    n: '공허꽃',     e: '🕳️', c: 0x2a1a3a, price: 1.2e10,     dur: 9000,  sell: 1.3e11,      stock: 1, season: null },
  { id: 'godf',     n: '신의 열매',  e: '👑', c: 0xffd84a, price: 3e10,       dur: 10000, sell: 3.2e11,      stock: 1, season: null }
];
// 기존 작물에 계절 부여
const OLD_SEASON = { carrot: 'spring', straw: 'spring', blue: 'summer', tomato: 'summer', corn: 'summer', daff: 'spring', pump: 'autumn', melon: 'summer', apple: 'autumn', bamboo: null, coco: 'summer', cactus: null, dragon: 'summer', mango: 'summer', grape: 'autumn', mush: 'autumn', pepper: 'summer', cacao: null, ember: 'winter', sugar: 'winter' };
CROPS.forEach(c => { c.season = OLD_SEASON[c.id] === undefined ? null : OLD_SEASON[c.id]; });
NEW_CROPS.forEach(c => CROPS.push(c));
CROPS.sort((a, b) => a.price - b.price);
CROPS.forEach(c => { CMAP[c.id] = c; });
CROPS.forEach((c, k) => { c.rank = k; });

// ---------- 계절 ----------
const SEASONS = {
  spring: { n: '🌸 봄',   ground: 0x6fc25a, leaf: 0x7fd06a, bg: 0x9fdcff, note: '봄 작물 성장 +25%' },
  summer: { n: '☀️ 여름', ground: 0x4fa83a, leaf: 0x2f8a3a, bg: 0x7fc8ff, note: '여름 작물 성장 +25%' },
  autumn: { n: '🍁 가을', ground: 0x9a8e3e, leaf: 0xd8782a, bg: 0xe8c89a, note: '가을 작물 성장 +25%' },
  winter: { n: '⛄ 겨울', ground: 0xdcecf4, leaf: 0xa8c4d0, bg: 0xcfe4f0, note: '겨울 작물 성장 +25%' }
};
const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];
const SEASON_MS = 30 * 60 * 1000;            // 한 계절 = 실제 30분
function seasonAt(t) { return SEASON_ORDER[Math.floor(t / SEASON_MS) % 4]; }
function curSeason() { return seasonAt(Date.now()); }
function seasonLeftMs() { return SEASON_MS - (Date.now() % SEASON_MS); }
function seasonFit(c) {
  if (!c.season) return 0;                                   // 사계절 작물
  const cur = SEASON_ORDER.indexOf(curSeason()), mine = SEASON_ORDER.indexOf(c.season);
  const d = (mine - cur + 4) % 4;
  return d === 0 ? 1 : d === 2 ? -1 : 0;                     // 1 제철 / -1 반대 계절 / 0 보통
}
const seasonGrow = c => 1 + 0.25 * (seasonFit(c) > 0 ? 1 : 0) - 0.15 * (seasonFit(c) < 0 ? 1 : 0);
const seasonSell = c => 1 + 0.15 * (seasonFit(c) > 0 ? 1 : 0) - 0.1 * (seasonFit(c) < 0 ? 1 : 0);

// ---------- 숙련도 (작물별 수확 횟수 → 레벨) ----------
function masteryLv(id) { return Math.min(10, Math.floor(Math.sqrt(((S.mast || {})[id] | 0) / 4))); }
function masteryNeed(lv) { return lv * lv * 4; }
const masteryMul = id => 1 + 0.03 * masteryLv(id);

// ---------- 환생 요구량: 환생할수록 3배 ----------
const rebirthNeed = () => REBIRTH_NEED * Math.pow(3, S.rebirth);

// 저장 데이터 확장
extendDefault({ mast: {}, codexSeen: {}, bestHarvest: {}, seasonHarv: 0 });
SAVE_FIX.push(s => {
  ['mast', 'codexSeen', 'bestHarvest'].forEach(k => { if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {}; });
  s.seasonHarv = s.seasonHarv | 0;
});

// 제철/숙련도를 성장·판매에 반영
GROW_MULS.push((i, pl) => pl && CMAP[pl.s] ? seasonGrow(CMAP[pl.s]) : 1);
HARVEST_HOOKS.push((i, c, m, v) => {
  S.mast[c.id] = (S.mast[c.id] | 0) + 1;
  S.codexSeen[c.id] = 1;
  if (m.n) S.codexSeen[c.id + ':' + m.n] = 1;
  S.bestHarvest[c.id] = Math.max(S.bestHarvest[c.id] | 0, v);
  if (seasonFit(c) > 0) S.seasonHarv++;
  return Math.floor(v * seasonSell(c) * masteryMul(c.id));
});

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

const hemi = new T.HemisphereLight(0xffffff, 0x6a9a4a, 0.72);
scene.add(hemi);
const sun = new T.DirectionalLight(0xfff4d6, 0.45);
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
const treeLeaves = [], groundFlowers = [];
for (let i = 0; i < 22; i++) {
  const a = i * 0.3, r = 26 + (i % 4) * 5;
  const t = new T.Group();
  const tr = new T.Mesh(new T.CylinderGeometry(0.5, 0.6, 3, 6), woodMat); tr.position.y = 1.5;
  const lv = new T.Mesh(new T.SphereGeometry(2.4, 8, 6), new T.MeshLambertMaterial({ color: 0x2f8a3a })); lv.position.y = 4.2;
  t.add(tr, lv); treeLeaves.push(lv);
  t.position.set(Math.cos(a * 3.1) * r, 0, Math.sin(a * 3.1) * r);
  scene.add(t);
}
const flowerCols = [0xff6a9a, 0xffe14a, 0xffffff, 0xaa6aff];
for (let i = 0; i < 60; i++) {
  const f = new T.Mesh(new T.SphereGeometry(0.15, 6, 5), new T.MeshLambertMaterial({ color: pick(flowerCols) }));
  f.position.set(rand(-17, 17), 0.15, rand(-12, 12));
  if (Math.abs(f.position.z) < 9 && Math.abs(f.position.x) < 9) continue;
  scene.add(f); groundFlowers.push(f);
}

// ---------- 판매대 / 상점 간판 ----------
const stand = new T.Mesh(new T.BoxGeometry(3.2, 1.4, 1.4), new T.MeshLambertMaterial({ color: 0xc58a3a, transparent: true }));
stand.position.set(0, 0.7, 10.6); scene.add(stand);
const roof = new T.Mesh(new T.BoxGeometry(3.8, 0.2, 2), new T.MeshLambertMaterial({ color: 0xe04a4a, transparent: true }));
roof.position.set(0, 3, 10.6); scene.add(roof);
[-1.6, 1.6].forEach(x => { const pl = new T.Mesh(new T.BoxGeometry(0.2, 3, 0.2), woodMat); pl.position.set(x, 1.5, 10.1); scene.add(pl); });

// ---------- 밭 ----------
const tileGeo = new T.BoxGeometry(2.1, 0.3, 2.1);
const furrowTex = (function () {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
  for (let k = 0; k < 4; k++) { g.fillStyle = '#b9a89a'; g.fillRect(k * 16 + 4, 3, 7, 58); g.fillStyle = '#e9ded4'; g.fillRect(k * 16 + 11, 3, 2, 58); }
  return new T.CanvasTexture(c);
})();
const soil = new T.MeshLambertMaterial({ color: 0x946238, map: furrowTex });
const soilWet = new T.MeshLambertMaterial({ color: 0x5c3c20, map: furrowTex });
const lockMat = new T.MeshLambertMaterial({ color: 0x5f7d44 });
const tiles = [], plants = [], sprMesh = [];
for (let i = 0; i < MAXPL; i++) {
  const col = i % COLS, row = Math.floor(i / COLS);
  const m = new T.Mesh(tileGeo, soil);
  m.position.set((col - (COLS - 1) / 2) * 2.5, 0.15, (row - 3.5) * 2.5 - 1.5);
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
// 모형 조각(geometry)과 색(material)은 만들어 두고 모든 작물이 함께 써요
const PG = {}, PM = {};
function pgeo(key, make) { return PG[key] || (PG[key] = make()); }
function pmat(color, glow) {
  const key = color + ':' + (glow || 0);
  return PM[key] || (PM[key] = new T.MeshLambertMaterial({ color, emissive: glow || 0, emissiveIntensity: glow ? 0.45 : 0 }));
}
const gBall = () => pgeo('ball', () => new T.SphereGeometry(1, 9, 7));
const gCone = () => pgeo('cone', () => new T.ConeGeometry(1, 1, 6));
const gCyl = () => pgeo('cyl', () => new T.CylinderGeometry(1, 1.2, 1, 6));
const gGem = () => pgeo('gem', () => new T.OctahedronGeometry(1, 0));
function part(parent, geo, color, x, y, z, sx, sy, sz) {
  const m = new T.Mesh(geo, pmat(color));
  m.position.set(x, y, z); m.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz);
  parent.add(m);
  return m;
}
const LEAF = 0x3fc04a, STEM = 0x2f9a3a, BARK = 0x7a5230;
const around = (n, r, f) => { for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + 0.4; f(Math.cos(a) * r, Math.sin(a) * r, k, a); } };
// 모양마다 base(줄기·잎)와 fruit(작물 색을 띠는 부분)를 채워요
const PLANT_SHAPES = {
  root(base, fr, c) {
    around(3, 0.16, (x, z, k, a) => { const l = part(base, gCone(), LEAF, x, 0.62, z, 0.14, 0.7, 0.07); l.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); });
    part(fr, gBall(), c, 0, 0.2, 0, 0.36, 0.32, 0.36);
    part(fr, gCone(), c, 0, 0.45, 0, 0.2, 0.22, 0.2);
  },
  veg(base, fr, c) {
    part(base, gCyl(), STEM, 0, 0.45, 0, 0.06, 0.9, 0.06);
    part(base, gBall(), STEM, 0, 0.7, 0, 0.46, 0.36, 0.46);
    around(3, 0.42, (x, z, k) => part(fr, gBall(), c, x, 0.62 + k * 0.16, z, 0.22, 0.24, 0.22));
  },
  leaf(base, fr, c) {
    part(base, gCyl(), STEM, 0, 0.18, 0, 0.09, 0.3, 0.09);
    around(5, 0.3, (x, z, k, a) => { const l = part(fr, gBall(), c, x, 0.42, z, 0.34, 0.1, 0.24); l.rotation.set(0, -a, 0.55); });
    part(fr, gBall(), c, 0, 0.55, 0, 0.26, 0.3, 0.26);
  },
  berry(base, fr, c) {
    part(base, gBall(), STEM, 0, 0.36, 0, 0.55, 0.34, 0.55);
    around(5, 0.48, (x, z, k) => part(fr, gBall(), c, x, 0.42 + (k % 2) * 0.22, z, 0.17));
    part(fr, gBall(), c, 0, 0.75, 0, 0.19);
  },
  fruit(base, fr, c) {
    part(base, gCyl(), BARK, 0, 0.45, 0, 0.11, 0.9, 0.11);
    part(base, gBall(), STEM, 0, 1.15, 0, 0.62, 0.55, 0.62);
    around(4, 0.56, (x, z, k) => part(fr, gBall(), c, x, 1.0 + (k % 2) * 0.3, z, 0.18));
    part(fr, gBall(), c, 0, 1.68, 0, 0.18);
  },
  flower(base, fr, c) {
    part(base, gCyl(), STEM, 0, 0.5, 0, 0.05, 1, 0.05);
    const l = part(base, gBall(), LEAF, 0.2, 0.4, 0, 0.25, 0.06, 0.13); l.rotation.z = 0.5;
    around(6, 0.27, (x, z) => part(fr, gBall(), c, x, 1.08, z, 0.19, 0.09, 0.19));
    part(fr, gBall(), 0xffe58a, 0, 1.14, 0, 0.15, 0.13, 0.15);
  },
  sun(base, fr, c) {
    part(base, gCyl(), STEM, 0, 0.7, 0, 0.07, 1.4, 0.07);
    around(2, 0.28, (x, z, k, a) => { const l = part(base, gBall(), LEAF, x, 0.6 + k * 0.25, z, 0.28, 0.06, 0.16); l.rotation.y = -a; });
    around(9, 0.34, (x, y) => part(fr, gBall(), c, x, 1.45 + y, 0.02, 0.15, 0.15, 0.07));
    part(fr, gBall(), 0x6a3a14, 0, 1.45, 0.08, 0.25, 0.25, 0.1);
  },
  lotus(base, fr, c) {
    part(base, gCyl(), 0x3aa0c8, 0, 0.06, 0, 0.72, 0.06, 0.72);
    part(base, gBall(), LEAF, -0.3, 0.14, 0.25, 0.3, 0.03, 0.3);
    around(7, 0.24, (x, z, k, a) => { const p = part(fr, gCone(), c, x, 0.36, z, 0.13, 0.42, 0.08); p.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); });
    part(fr, gBall(), 0xffe14a, 0, 0.34, 0, 0.13);
  },
  grain(base, fr, c) {
    around(4, 0.24, (x, z, k) => {
      part(base, gCyl(), 0x9aba4a, x, 0.5 + k * 0.05, z, 0.035, 1 + k * 0.1, 0.035);
      part(fr, gBall(), c, x, 1.08 + k * 0.1, z, 0.12, 0.28, 0.12);
    });
    const l = part(base, gCone(), LEAF, 0, 0.45, 0, 0.1, 0.9, 0.05); l.rotation.z = 0.7;
  },
  gourd(base, fr, c) {
    part(base, gBall(), LEAF, -0.45, 0.14, 0.2, 0.34, 0.07, 0.26);
    part(base, gBall(), LEAF, 0.42, 0.14, -0.3, 0.3, 0.07, 0.24);
    part(fr, gBall(), c, 0, 0.42, 0, 0.6, 0.45, 0.6);
    around(3, 0.3, (x, z) => part(fr, gBall(), c, x, 0.42, z, 0.34, 0.47, 0.34));
    part(base, gCyl(), BARK, 0, 0.92, 0, 0.06, 0.18, 0.06);
  },
  cactus(base, fr, c) {
    part(base, gBall(), 0x2f8a52, 0, 0.6, 0, 0.26, 0.64, 0.26);
    [-1, 1].forEach((s, k) => { part(base, gBall(), 0x2f8a52, s * 0.34, 0.62 + k * 0.18, 0, 0.13, 0.28, 0.13); part(base, gBall(), 0x2f8a52, s * 0.22, 0.48 + k * 0.18, 0, 0.18, 0.09, 0.09); });
    part(fr, gBall(), c, 0, 1.26, 0, 0.16);
    part(fr, gBall(), 0xff7ab8, 0.34, 0.92, 0, 0.1);
  },
  bamboo(base, fr, c) {
    [[-0.3, 0.1, 1.5], [0.05, -0.22, 1.85], [0.3, 0.2, 1.25]].forEach(([x, z, h]) => {
      part(fr, gCyl(), c, x, h / 2, z, 0.08, h, 0.08);
      for (let y = 0.4; y < h; y += 0.45) part(base, gCyl(), 0x2a7a2a, x, y, z, 0.1, 0.04, 0.1);
      const l = part(base, gCone(), LEAF, x + 0.14, h - 0.1, z, 0.08, 0.4, 0.04); l.rotation.z = -1.1;
    });
  },
  mushroom(base, fr, c) {
    [[0, 0, 1], [0.4, 0.3, 0.55], [-0.36, 0.28, 0.45]].forEach(([x, z, s]) => {
      part(base, gCyl(), 0xf4ead8, x, 0.3 * s, z, 0.12 * s, 0.6 * s, 0.12 * s);
      part(fr, gBall(), c, x, 0.65 * s, z, 0.42 * s, 0.28 * s, 0.42 * s);
      part(fr, gBall(), 0xffffff, x + 0.14 * s, 0.9 * s, z + 0.1 * s, 0.08 * s);
    });
  },
  gem(base, fr, c) {
    part(base, gCone(), 0x5a6a8a, 0, 0.2, 0, 0.45, 0.4, 0.45);
    part(fr, gGem(), c, 0, 1.0, 0, 0.36, 0.55, 0.36);
    around(3, 0.45, (x, z, k) => part(fr, gGem(), c, x, 0.6 + k * 0.12, z, 0.14, 0.22, 0.14));
  },
  magic(base, fr, c) {
    part(base, gCyl(), 0x4a6a5a, 0, 0.5, 0, 0.06, 1, 0.06);
    around(3, 0.22, (x, z, k, a) => { const l = part(base, gBall(), 0x3aa88a, x, 0.35, z, 0.26, 0.05, 0.12); l.rotation.y = -a; });
    part(fr, gBall(), c, 0, 1.18, 0, 0.32);
    around(5, 0.5, (x, z, k) => part(fr, gGem(), c, x, 1.18 + Math.sin(k * 2.5) * 0.18, z, 0.08));
  }
};
function buildPlant(crop) {
  const g = new T.Group(), sprout = new T.Group(), base = new T.Group(), fruit = new T.Group();
  // 어릴 때는 떡잎, 자라면서 제 모양이 나타나요
  part(sprout, gCyl(), STEM, 0, 0.18, 0, 0.05, 0.36, 0.05);
  [-1, 1].forEach(s => { const l = part(sprout, gBall(), 0x7ae06a, s * 0.24, 0.42, 0, 0.28, 0.07, 0.17); l.rotation.z = s * 0.5; });
  (PLANT_SHAPES[GARDEN_DATA.shapeOf(crop.id)] || PLANT_SHAPES.magic)(base, fruit, crop.c);
  const fruitParts = fruit.children.filter(m => m.material === pmat(crop.c));
  const star = new T.Mesh(gGem(), pmat(0xffe14a, 0xffc400));
  star.position.y = 2.05; star.scale.set(0.13, 0.2, 0.13); star.visible = false;
  g.add(sprout, base, fruit, star);
  g.userData = { sprout, base, fruit, fruitParts, star, color: crop.c, glow: 0 };
  return g;
}
function addPlantMesh(i, pl) {
  const crop = CMAP[pl.s];
  if (!crop) return;
  const g = buildPlant(crop);
  g.position.set(tiles[i].position.x, 0.3, tiles[i].position.z);
  g.rotation.y = i * 2.4;
  g.userData.plot = i;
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
  sprMesh.forEach((m, i) => { if (m) { scene.remove(m); m.children.forEach(c => { c.geometry.dispose(); c.material.dispose(); }); sprMesh[i] = null; } });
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
  petMeshes.forEach(p => { scene.remove(p.s); p.s.material.map.dispose(); p.s.material.dispose(); }); petMeshes.length = 0;
  S.active.forEach((id, k) => {
    const d = PMAP[id]; if (!d) return;
    const s = emojiSprite(d.e); s.position.set(0, 1, 8); scene.add(s);
    petMeshes.push({ s, id, k, x: 0, z: 8 });
  });
}

// ---------- 플레이어 ----------
const me = SBX.mkChar(SBX.hueOf('x'), T);
SBX.dress(T, me);
scene.add(me);
const P = { x: 0, z: 8, face: 0 };

function prog(pl) {
  const dur = (pl.rg2 ? CMAP[pl.s].rg : CMAP[pl.s].dur) * 1000;
  return Math.min(1, (Date.now() - pl.t0) / dur);
}
/* ============================================================
   계절 연출: 땅/나뭇잎 색, 떨어지는 꽃잎·낙엽·눈, 계절 표지판
   ============================================================ */
const SEASON_FX = { cur: null, particles: null, kind: null, hue: 0 };
const SPN = 160;
(function buildSeasonParticles() {
  const g = new T.BufferGeometry();
  const p = new Float32Array(SPN * 3);
  for (let i = 0; i < SPN; i++) { p[i * 3] = rand(-22, 22); p[i * 3 + 1] = Math.random() * 16; p[i * 3 + 2] = rand(-22, 22); }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  const m = new T.PointsMaterial({ color: 0xffb0d0, size: 0.35, transparent: true, opacity: 0.9 });
  SEASON_FX.particles = new T.Points(g, m);
  SEASON_FX.geo = g; SEASON_FX.mat = m;
  scene.add(SEASON_FX.particles);
})();

// ---------- 계절 표지판 (밭 입구) ----------
const signGroup = new T.Group();
(function () {
  const post = new T.Mesh(new T.BoxGeometry(0.2, 2.4, 0.2), woodMat);
  post.position.set(-9, 1.2, 9.5); signGroup.add(post);
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  SEASON_FX.signCanvas = c; SEASON_FX.signTex = new T.CanvasTexture(c);
  const board = new T.Mesh(new T.PlaneGeometry(2.6, 1.3), new T.MeshBasicMaterial({ map: SEASON_FX.signTex }));
  board.position.set(-9, 2.5, 9.62); signGroup.add(board);
  scene.add(signGroup);
})();
function drawSign() {
  const c = SEASON_FX.signCanvas, x = c.getContext('2d'), s = SEASONS[curSeason()];
  x.fillStyle = '#5a3a1a'; x.fillRect(0, 0, 256, 128);
  x.fillStyle = '#f0e0b0'; x.fillRect(8, 8, 240, 112);
  x.fillStyle = '#3a2410'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(s.n, 128, 44);
  x.font = '22px sans-serif';
  const m = Math.ceil(seasonLeftMs() / 60000);
  x.fillText('다음 계절까지 ' + m + '분', 128, 92);
  SEASON_FX.signTex.needsUpdate = true;
}

function applySeason(force) {
  const k = curSeason();
  if (!force && SEASON_FX.cur === k) return;
  const first = SEASON_FX.cur === null;
  SEASON_FX.cur = k;
  const s = SEASONS[k];
  ground.material.color.setHex(s.ground);
  treeLeaves.forEach((lv, i) => lv.material.color.setHex(k === 'autumn' ? [0xd8782a, 0xc8501a, 0xe8a82a][i % 3] : k === 'winter' ? (i % 3 === 0 ? 0xe8f4fa : 0x9fc4d0) : k === 'spring' ? [0x7fd06a, 0xffb0d0, 0x8fe07a][i % 3] : s.leaf));
  groundFlowers.forEach(f => f.visible = k !== 'winter');
  if (weather.t === 'clear') { scene.background.setHex(s.bg); scene.fog.color.setHex(s.bg); }
  SEASON_FX.kind = { spring: 'petal', summer: null, autumn: 'leaf', winter: 'snow' }[k];
  SEASON_FX.particles.visible = !!SEASON_FX.kind;
  SEASON_FX.mat.color.setHex({ petal: 0xffb0d0, leaf: 0xe08a2a, snow: 0xffffff }[SEASON_FX.kind] || 0xffffff);
  SEASON_FX.mat.size = SEASON_FX.kind === 'snow' ? 0.14 : 0.2;
  drawSign();
  if (!first) SBX.banner(s.n + '이 되었어요!<br><small style="font-size:14px">' + s.note + '</small>', 3000);
}
function updateSeasonFx(dt) {
  applySeason(false);
  SEASON_FX.signT = (SEASON_FX.signT || 0) + dt;
  if (SEASON_FX.signT > 20) { SEASON_FX.signT = 0; drawSign(); }
  if (!SEASON_FX.particles.visible) return;
  const a = SEASON_FX.geo.attributes.position, kind = SEASON_FX.kind;
  const fall = kind === 'snow' ? 1.6 : kind === 'leaf' ? 2.2 : 1.3;
  const t = performance.now() / 1000;
  for (let i = 0; i < SPN; i++) {
    let y = a.getY(i) - fall * dt;
    let x = a.getX(i) + Math.sin(t * 0.8 + i) * dt * (kind === 'leaf' ? 1.8 : 0.9);
    if (y < 0) { y = 16; x = rand(-22, 22); a.setZ(i, rand(-22, 22)); }
    a.setY(i, y); a.setX(i, x);
  }
  a.needsUpdate = true;
  SEASON_FX.particles.position.set(P.x * 0.6, 0, P.z * 0.6);
}
TICK_HOOKS.push(updateSeasonFx);
// 날씨가 끝났을 때 계절 배경색으로 복귀
const _setWeather0 = setWeather;
setWeather = function (t, ms) {
  _setWeather0(t, ms);
  if (t === 'clear') { const s = SEASONS[curSeason()]; scene.background.setHex(s.bg); scene.fog.color.setHex(s.bg); }
};
/* ============================================================
   풍경 확장: 낮밤 순환 / 별·달 / 반딧불 / 구름 / 새 / 나비 / 농가 / 개울
   하루는 실제 시간 12분. 시간대는 Date.now()로 계산하므로 저장하지 않는다.
   ============================================================ */
const DAY_MS = 12 * 60 * 1000;
const SCN = { day: 1, phase: 0, birds: [], butter: [], clouds: [] };
function dayPhase() { return (Date.now() % DAY_MS) / DAY_MS; }       // 0 = 새벽 시작
// 0.0 새벽 / 0.25 정오 / 0.5 해질녘 / 0.75 한밤
function dayFactor(p) {
  // 낮 밝기 0(밤) ~ 1(낮)
  const v = Math.sin(p * Math.PI * 2) * 0.5 + 0.5;
  return Math.max(0, Math.min(1, (v - 0.18) / 0.5));
}
function timeLabel(p) {
  const h = Math.floor(((p * 24) + 6) % 24), m = Math.floor((((p * 24) + 6) % 1) * 60);
  const icon = SCN.day > 0.75 ? '🌞' : SCN.day > 0.35 ? '🌅' : '🌙';
  return icon + ' ' + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
renderer.toneMapping = T.LinearToneMapping;
renderer.toneMappingExposure = 1;

// ---------- 별과 달 ----------
(function () {
  const g = new T.BufferGeometry(), N = 260, p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, b = Math.random() * 1.2 + 0.15, r = 90;
    p[i * 3] = Math.cos(a) * Math.cos(b) * r; p[i * 3 + 1] = Math.sin(b) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(b) * r;
  }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  SCN.stars = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 0.9, transparent: true, opacity: 0, fog: false }));
  scene.add(SCN.stars);
  SCN.moon = new T.Mesh(new T.SphereGeometry(4, 16, 12), new T.MeshBasicMaterial({ color: 0xf4f0d8, fog: false }));
  scene.add(SCN.moon);
  SCN.sunBall = new T.Mesh(new T.SphereGeometry(5, 16, 12), new T.MeshBasicMaterial({ color: 0xfff2a8, fog: false }));
  scene.add(SCN.sunBall);
})();

// ---------- 반딧불 ----------
(function () {
  const N = 40, g = new T.BufferGeometry(), p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { p[i * 3] = rand(-18, 18); p[i * 3 + 1] = rand(0.5, 3); p[i * 3 + 2] = rand(-13, 13); }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  SCN.fly = new T.Points(g, new T.PointsMaterial({ color: 0xd8ff6a, size: 0.35, transparent: true, opacity: 0 }));
  SCN.flyGeo = g; SCN.flyN = N; scene.add(SCN.fly);
})();

// ---------- 구름 ----------
for (let i = 0; i < 9; i++) {
  const c = new T.Group();
  const mat = new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
  for (let k = 0; k < 4; k++) { const s = new T.Mesh(new T.SphereGeometry(rand(1.6, 2.8), 8, 6), mat); s.position.set(k * 2 - 3, rand(-0.3, 0.5), rand(-0.8, 0.8)); s.scale.y = 0.6; c.add(s); }
  c.position.set(rand(-60, 60), rand(24, 34), rand(-60, 20));
  scene.add(c); SCN.clouds.push({ g: c, mat, sp: rand(0.4, 1.1) });
}
// ---------- 새 (낮에 하늘을 돈다) ----------
for (let i = 0; i < 5; i++) {
  const b = new T.Group();
  [-1, 1].forEach(s => { const w = new T.Mesh(new T.BoxGeometry(0.9, 0.04, 0.25), new T.MeshBasicMaterial({ color: 0x2a2a30 })); w.position.x = s * 0.45; b.add(w); });
  scene.add(b); SCN.birds.push({ g: b, a: Math.random() * 6.28, r: rand(14, 30), h: rand(10, 18), sp: rand(0.2, 0.45) });
}
// ---------- 나비 (봄·여름 낮) ----------
for (let i = 0; i < 6; i++) {
  const b = new T.Group();
  const col = pick([0xff9ac8, 0xffe14a, 0x9ad8ff, 0xffffff]);
  [-1, 1].forEach(s => { const w = new T.Mesh(new T.PlaneGeometry(0.28, 0.22), new T.MeshBasicMaterial({ color: col, side: T.DoubleSide })); w.position.x = s * 0.14; w.userData.side = s; b.add(w); });
  b.position.set(rand(-15, 15), 1.2, rand(-10, 10)); scene.add(b);
  SCN.butter.push({ g: b, t: Math.random() * 10, cx: b.position.x, cz: b.position.z });
}

// ---------- 농가와 개울 ----------
(function () {
  const house = new T.Group();
  const wall = new T.Mesh(new T.BoxGeometry(6, 3.6, 4.6), new T.MeshLambertMaterial({ color: 0xe8d8b8 })); wall.position.y = 1.8; house.add(wall);
  const roofM = new T.Mesh(new T.ConeGeometry(4.8, 2.2, 4), new T.MeshLambertMaterial({ color: 0xb04a3a })); roofM.position.y = 4.7; roofM.rotation.y = Math.PI / 4; house.add(roofM);
  const door = new T.Mesh(new T.BoxGeometry(1, 2, 0.1), new T.MeshLambertMaterial({ color: 0x6a4a2a })); door.position.set(0, 1, 2.35); house.add(door);
  SCN.windows = [-1.9, 1.9].map(x => { const w = new T.Mesh(new T.BoxGeometry(1, 1, 0.1), new T.MeshBasicMaterial({ color: 0x5a6a7a })); w.position.set(x, 2, 2.35); house.add(w); return w; });
  const chim = new T.Mesh(new T.BoxGeometry(0.7, 1.6, 0.7), new T.MeshLambertMaterial({ color: 0x8a5a4a })); chim.position.set(1.8, 5, -1); house.add(chim);
  house.position.set(-24, 0, -18); house.rotation.y = 0.5; scene.add(house);
  SCN.smoke = [];
  for (let k = 0; k < 5; k++) { const s = new T.Mesh(new T.SphereGeometry(0.4, 6, 6), new T.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.4 })); s.userData.t = k * 0.8; scene.add(s); SCN.smoke.push(s); }
  SCN.chimPos = new T.Vector3(-24 + 1.8 * Math.cos(0.5) - (-1) * Math.sin(0.5) * 0, 5.8, -18 + 1.8 * Math.sin(-0.5));
  SCN.houseLight = new T.PointLight(0xffc060, 0, 14); SCN.houseLight.position.set(-24, 3, -15.5); scene.add(SCN.houseLight);
  // 개울
  SCN.river = new T.Mesh(new T.PlaneGeometry(6, 70, 1, 12), new T.MeshLambertMaterial({ color: 0x4aa8e8, transparent: true, opacity: 0.85 }));
  SCN.river.rotation.x = -Math.PI / 2; SCN.river.position.set(26, 0.04, 0); scene.add(SCN.river);
  for (let k = 0; k < 18; k++) { const r = new T.Mesh(new T.DodecahedronGeometry(rand(0.3, 0.6)), new T.MeshLambertMaterial({ color: 0x8a8a90 })); r.position.set(23 + rand(0, 6) * (k % 2 ? 1 : 0.2), 0.2, rand(-28, 28)); scene.add(r); }
  // 먼 산
  for (let k = 0; k < 7; k++) {
    const m = new T.Mesh(new T.ConeGeometry(rand(10, 18), rand(14, 26), 6), new T.MeshLambertMaterial({ color: [0x6a8a7a, 0x7a9a8a, 0x5a7a6a][k % 3] }));
    m.position.set(-70 + k * 24, 6, -75); scene.add(m);
  }
})();

// ---------- 매 프레임 ----------
const SKY_NIGHT = new T.Color(0x0a1030), SKY_DUSK = new T.Color(0xff9a6a), _c1 = new T.Color();
function updateScenery(dt) {
  const p = dayPhase(); SCN.phase = p;
  const f = dayFactor(p); SCN.day = f;
  // 하늘/안개 색: 날씨(또는 계절) 기본색 → 해질녘 주황 → 밤
  const base = weather.t === 'clear' ? SEASONS[curSeason()].bg : WEATHERS[weather.t].bg;
  _c1.setHex(base);
  const dusk = Math.max(0, 1 - Math.abs(f - 0.45) * 4) * (weather.t === 'clear' ? 0.5 : 0.2);
  _c1.lerp(SKY_NIGHT, 1 - f).lerp(SKY_DUSK, dusk);
  scene.background.copy(_c1); scene.fog.color.copy(_c1);
  renderer.toneMappingExposure = 0.72 + 0.28 * f;
  // 해와 달
  const ang = p * Math.PI * 2;                           // p=0.25 → 정오(머리 위)
  const sx = Math.cos(ang) * 60, sy = Math.sin(ang) * 55;
  SCN.sunBall.position.set(sx, sy, -50); SCN.sunBall.visible = sy > 2;
  SCN.moon.position.set(-sx, -sy, -50); SCN.moon.visible = -sy > 2;
  sun.position.set(sx * 0.4, Math.max(8, Math.abs(sy)), 10);
  sun.intensity = 0.2 + 0.26 * f;
  sun.color.setHex(f > 0.6 ? 0xfff4d6 : 0xffb070);
  SCN.stars.material.opacity = Math.max(0, 0.9 - f * 1.8);
  SCN.stars.visible = SCN.stars.material.opacity > 0.02;
  // 반딧불과 창문 불빛
  const night = 1 - f;
  SCN.fly.material.opacity = Math.max(0, night - 0.3) * 1.2;
  SCN.fly.visible = SCN.fly.material.opacity > 0.02;
  if (SCN.fly.visible) {
    const a = SCN.flyGeo.attributes.position, t = performance.now() / 1000;
    for (let i = 0; i < SCN.flyN; i++) { a.setX(i, a.getX(i) + Math.sin(t * 0.7 + i * 3) * dt * 0.8); a.setY(i, 1.2 + Math.sin(t * 0.9 + i) * 0.9 + 1); a.setZ(i, a.getZ(i) + Math.cos(t * 0.6 + i) * dt * 0.8); }
    a.needsUpdate = true;
  }
  SCN.houseLight.intensity = night > 0.4 ? 1.4 : 0;
  SCN.windows.forEach(w => w.material.color.setHex(night > 0.4 ? 0xffd870 : 0x5a6a7a));
  // 구름
  SCN.clouds.forEach(c => { c.g.position.x += c.sp * dt; if (c.g.position.x > 70) c.g.position.x = -70; c.mat.opacity = weather.t === 'clear' || weather.t === 'wind' ? 0.9 : 0.97; c.mat.color.setHex(weather.t === 'thunder' ? 0x666a7a : 0xffffff).multiplyScalar(0.35 + 0.65 * f); c.g.visible = weather.t !== 'aurora' && weather.t !== 'meteor'; });
  // 새
  SCN.birds.forEach(b => { b.a += b.sp * dt; b.g.position.set(Math.cos(b.a) * b.r, b.h + Math.sin(b.a * 3) * 0.6, Math.sin(b.a) * b.r - 8); b.g.rotation.y = -b.a; b.g.children.forEach((w, k) => { w.rotation.z = Math.sin(performance.now() / 120 + b.a) * 0.5 * (k ? 1 : -1); }); b.g.visible = f > 0.5 && weather.t !== 'thunder' && weather.t !== 'snow'; });
  // 나비
  const butterOn = f > 0.55 && (curSeason() === 'spring' || curSeason() === 'summer') && (weather.t === 'clear' || weather.t === 'rainbow');
  SCN.butter.forEach(b => {
    b.g.visible = butterOn; if (!butterOn) return;
    b.t += dt;
    b.g.position.set(b.cx + Math.sin(b.t * 0.7) * 3, 1.2 + Math.sin(b.t * 2) * 0.35, b.cz + Math.cos(b.t * 0.5) * 3);
    b.g.children.forEach(w => { w.rotation.y = Math.sin(performance.now() / 70 + b.t) * 0.9 * w.userData.side; });
  });
  // 굴뚝 연기
  SCN.smoke.forEach(s => {
    s.userData.t = (s.userData.t + dt * 0.6) % 4;
    s.position.set(SCN.chimPos.x + Math.sin(s.userData.t) * 0.4, SCN.chimPos.y + s.userData.t * 0.9, SCN.chimPos.z);
    s.material.opacity = 0.4 * (1 - s.userData.t / 4); s.scale.setScalar(1 + s.userData.t * 0.5);
  });
  // 개울 반짝임
  SCN.river.material.color.setHSL(0.56 + Math.sin(performance.now() / 2000) * 0.01, 0.7, 0.35 + 0.15 * f);
}
TICK_HOOKS.push(updateScenery);

/* ============================================================
   게임 로직: 성장 / 변이 / 수확 / 판매 / 날씨 / 재입고 / 펫 / 환생
   ============================================================ */
let weather = { t: 'clear', until: 0, next: Date.now() + 40000 };
let tool = 'seed';          // seed | spr | fert
let canCd = 0;
let petTimer = 0;

// ---------- 보너스 계산 ----------
function hasSprinkler(i) { return tileNeighbors(i).some(n => S.sprinklers.includes(n)); }
function growMul(i) {
  let m = WEATHERS[weather.t].speed * (1 + petBonus('speed')) * (hasSprinkler(i) ? 1.5 : 1);
  GROW_MULS.forEach(f => { m *= f(i, S.plots[i]); });
  return m;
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
  MUT_HOOKS.forEach(f => f(pl, list));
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
  PLANT_HOOKS.forEach(f => f(i, id));
  Snd.plant();
  return true;
}
function harvest(i) {
  const pl = S.plots[i];
  if (!pl || prog(pl) < 1) return false;
  const c = CMAP[pl.s], m = rollMutation(pl), size = 0.9 + Math.random() * 0.4;
  let v = Math.floor(c.sell * m.k * size);
  HARVEST_HOOKS.forEach(f => { const r = f(i, c, m, v); if (typeof r === 'number') v = r; });
  S.bag.push({ n: (m.n ? m.n + ' ' : '') + c.n, e: c.e, v, id: c.id });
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
  const raw = S.bag.reduce((a, f) => a + f.v * (f.id ? marketMul(f.id) : 1), 0);
  let mul = rebirthBonus(S) * (1 + petBonus('sell'));
  SELL_MULS.forEach(f => { mul *= f(); });
  return Math.floor(raw * mul);
}
function sellAll() {
  if (!S.bag.length) return 0;
  const v = bagValue();
  S.money += v; S.earned += v; questAdd('earn', v);
  const cnt = S.bag.length;
  SELL_HOOKS.forEach(f => f(v, cnt));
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
    if (canCd <= 0) { pl.t0 -= (pl.rg2 ? CMAP[pl.s].rg : CMAP[pl.s].dur) * canPct() * 10; canCd = canCool(); SBX.toast('🚿 성장 ' + canPct() + '% 단축!', '#7dd3fc'); persist(); }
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
  hemi.intensity = t === 'moon' || t === 'meteor' ? 0.42 : t === 'thunder' ? 0.52 : 0.72;
  if (t !== 'clear') SBX.banner(w.n.split(' (')[0] + ' 이벤트!<br><small style="font-size:14px">' + (w.n.split(' (')[1] || '').replace(')', '') + '</small>', 2600);
  refreshWeatherUi();
  refreshTiles(t === 'rain' || t === 'thunder');
}
function updateWeather(dt) {
  const now = Date.now();
  if (weather.t === 'clear' && now > weather.next) {
    setWeather(weather.nextType || pickWeather(), 45000 + Math.random() * 25000);
    weather.nextType = null;
  } else if (weather.t !== 'clear' && now > weather.until) {
    setWeather('clear', 0);
    weather.next = now + 80000 + Math.random() * 80000;
    weather.nextType = pickWeather();
  }
  if (weather.t === 'thunder') { lightning -= dt; if (lightning <= 0) { lightning = rand(2, 6); hemi.intensity = 2.5; setTimeout(() => { hemi.intensity = 0.52; }, 120); } }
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
  else { S.pets.push(id); if (S.active.length < petSlots()) S.active.push(id); }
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
        if (S.plots[i] && prog(S.plots[i]) >= 1 && !fdGiantAt(i)) { const r = harvest(i); if (r) { SBX.toast('🐰 토끼가 ' + r.c.n + ' 수확!', '#86efac'); persist(); refreshBar(); } break; }
      }
    }
  }
}

// ---------- 환생 ----------
function canRebirth() { return S.money + bagValue() >= rebirthNeed(); }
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
    const u = p.g.userData, young = pr < 0.3;
    u.sprout.visible = young; u.base.visible = !young; u.fruit.visible = pr >= 0.55;
    p.g.scale.setScalar(young ? 0.7 + pr : 0.45 + pr * 0.55);
    u.fruit.position.y = pr >= 1 ? Math.abs(Math.sin(Date.now() / 320 + i)) * 0.12 : 0;
    u.star.visible = pr >= 1;
    if (u.star.visible) u.star.rotation.y = Date.now() / 300 + i;
    let fl = '';
    for (const k in pl.f) { fl = k; break; }
    const glow = FLAG_COLOR[fl] || 0;
    if (glow !== u.glow) { u.glow = glow; const m = pmat(u.color, glow); u.fruitParts.forEach(x => { x.material = m; }); }
  });
}
/* ============================================================
   재입고 재설계 (작물 60종) + 상점 필터 + 제철 표시
   ============================================================ */
// 등급(rank)이 높을수록 입고 확률이 낮아지고, 제철 작물은 확률이 높아진다.
function restock() {
  const N = CROPS.length;
  CROPS.forEach(c => {
    let p = 0.92 - (c.rank / N) * 0.55 + (seasonFit(c) > 0 ? 0.12 : 0) - (seasonFit(c) < 0 ? 0.08 : 0);
    p = Math.max(0.12, Math.min(0.97, p));
    let n = 0;
    if (c.rank <= 2) n = c.stock;                            // 가장 싼 작물 3종은 항상 가득
    else if (Math.random() < p) n = Math.max(1, Math.floor(c.stock * rand(0.4, 1)));
    S.stock[c.id] = n;
  });
  S.restockAt = Date.now() + 300000;
}
let shopFilter = 'all';
const SHOP_FILTERS = [['all', '전체'], ['own', '보유'], ['now', '🌿 제철'], ['stock', '재고 있음'], ['cheap', '💲 저렴'], ['rich', '💎 고급']];
function shopCropFilter(c) {
  switch (shopFilter) {
    case 'own': return (S.seeds[c.id] | 0) > 0;
    case 'now': return seasonFit(c) > 0;
    case 'stock': return stockOf(c.id) > 0;
    case 'cheap': return c.rank < 20;
    case 'rich': return c.rank >= 40;
  }
  return true;
}
function shopFilterBar() {
  return '<div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0">' + SHOP_FILTERS.map(f =>
    `<button class="btn ${shopFilter === f[0] ? 'o' : ''}" data-sf="${f[0]}" style="padding:3px 8px;font-size:12px">${f[1]}</button>`).join('') + '</div>';
}
/* ============================================================
   날씨 6종 추가 + 계절별 날씨 확률 + 일기예보 + 날씨 연출
   ============================================================ */
Object.assign(WEATHERS, {
  fog:    { n: '🌫️ 안개 (이슬 ×3)',       bg: 0xb8c4cc, speed: 0.9, mut: { id: 'mist', n: '🌫️ 이슬', k: 3, p: 0.6 }, w: 20 },
  heat:   { n: '🥵 폭염 (햇살 ×3.5)',      bg: 0xffd89a, speed: 1.3, mut: { id: 'sun', n: '🌞 햇살', k: 3.5, p: 0.5 }, w: 18 },
  aurora: { n: '🌌 오로라 (극광 ×12)',     bg: 0x10183a, speed: 1.1, mut: { id: 'aur', n: '🌌 극광', k: 12, p: 0.3 }, w: 4 },
  snow:   { n: '🌨️ 눈보라 (서릿발 ×4.5)',  bg: 0xdfeaf2, speed: 0.8, mut: { id: 'ice2', n: '❄️ 서릿발', k: 4.5, p: 0.5 }, w: 16 },
  wind:   { n: '🍃 강풍 (바람 ×2.5)',      bg: 0xa8dcd0, speed: 1.2, mut: { id: 'gale', n: '🍃 바람맞은', k: 2.5, p: 0.6 }, w: 18 },
  rainbow:{ n: '🌈 무지개 (무지개 확률 ×6)', bg: 0xa8e4ff, speed: 1.1, mut: null, w: 6 }
});
Object.assign(FLAG_COLOR, { mist: 0xcfe4ee, sun: 0xffc84a, aur: 0x6affc8, ice2: 0xbfeaff, gale: 0x8affd0 });

// 계절별 가중치: [rain, frost, thunder, moon, meteor, fog, heat, aurora, snow, wind, rainbow]
const SEASON_WEATHER = {
  spring: { rain: 2, wind: 1.5, rainbow: 2, fog: 1.2, frost: 0.3, snow: 0, heat: 0.3, aurora: 0.2 },
  summer: { heat: 2.5, thunder: 2, rain: 1.2, meteor: 1.5, frost: 0, snow: 0, aurora: 0.1, fog: 0.5 },
  autumn: { fog: 2, wind: 2, rain: 1.4, moon: 1.4, frost: 0.8, heat: 0.2, snow: 0.2 },
  winter: { snow: 2.5, frost: 2, aurora: 3, moon: 1.4, rain: 0.2, heat: 0, thunder: 0.1, wind: 1.2 }
};
function pickWeather() {
  const sw = SEASON_WEATHER[curSeason()] || {};
  const list = Object.keys(WEATHERS).filter(k => k !== 'clear').map(k => [k, WEATHERS[k].w * (sw[k] === undefined ? 1 : sw[k])]).filter(x => x[1] > 0);
  return wpick(list);
}

// ---------- 연출 ----------
const WFX = {};
(function () {
  // 눈보라 입자
  const N = 500, g = new T.BufferGeometry(), p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { p[i * 3] = rand(-22, 22); p[i * 3 + 1] = Math.random() * 18; p[i * 3 + 2] = rand(-22, 22); }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  WFX.snow = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 0.3 }));
  WFX.snow.visible = false; WFX.snowN = N; WFX.snowGeo = g; scene.add(WFX.snow);
  // 강풍 입자 (가로로 날리는 잎)
  const g2 = new T.BufferGeometry(), p2 = new Float32Array(120 * 3);
  for (let i = 0; i < 120; i++) { p2[i * 3] = rand(-25, 25); p2[i * 3 + 1] = rand(0.5, 8); p2[i * 3 + 2] = rand(-20, 20); }
  g2.setAttribute('position', new T.BufferAttribute(p2, 3));
  WFX.wind = new T.Points(g2, new T.PointsMaterial({ color: 0x9ae890, size: 0.45 }));
  WFX.wind.visible = false; WFX.windGeo = g2; scene.add(WFX.wind);
  // 무지개: 일곱 색 반원
  WFX.rainbow = new T.Group();
  [0xff3b3b, 0xff9a2a, 0xffe83a, 0x3ad84a, 0x3aa0ff, 0x4a4aff, 0x9a3aff].forEach((c, k) => {
    const t = new T.Mesh(new T.TorusGeometry(15 - k * 0.45, 0.22, 6, 40, Math.PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.75 }));
    WFX.rainbow.add(t);
  });
  WFX.rainbow.position.set(0, 0, -22); WFX.rainbow.visible = false; scene.add(WFX.rainbow);
  // 오로라 리본
  WFX.aurora = new T.Group();
  for (let k = 0; k < 3; k++) {
    const geo = new T.PlaneGeometry(50, 7, 24, 1);
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: [0x4affc8, 0x7a7aff, 0xff7ad0][k], transparent: true, opacity: 0.3, side: T.DoubleSide }));
    m.position.set(0, 16 + k * 2, -26 + k * 4); m.rotation.x = -0.25; WFX.aurora.add(m);
  }
  WFX.aurora.visible = false; scene.add(WFX.aurora);
})();

function weatherFxOn(t) {
  WFX.snow.visible = t === 'snow';
  WFX.wind.visible = t === 'wind';
  WFX.rainbow.visible = t === 'rainbow';
  WFX.aurora.visible = t === 'aurora';
  scene.fog.near = t === 'fog' ? 6 : 40; scene.fog.far = t === 'fog' ? 38 : t === 'snow' ? 60 : 110;
  hemi.intensity = t === 'heat' ? 0.9 : t === 'aurora' ? 0.45 : t === 'fog' ? 0.62 : t === 'snow' ? 0.68 : hemi.intensity;
  if (t === 'wind') Snd.tone(220, 0.6, 'sawtooth', 0.03, 160);
}
const _setWeather1 = setWeather;
setWeather = function (t, ms) { _setWeather1(t, ms); weatherFxOn(t); };

TICK_HOOKS.push(function (dt) {
  const tm = performance.now() / 1000;
  if (WFX.snow.visible) {
    const a = WFX.snowGeo.attributes.position;
    for (let i = 0; i < WFX.snowN; i++) {
      let y = a.getY(i) - 5 * dt, x = a.getX(i) + Math.sin(tm + i) * dt * 2.2;
      if (y < 0) y = 18;
      a.setY(i, y); a.setX(i, x);
    }
    a.needsUpdate = true; WFX.snow.position.set(P.x, 0, P.z);
  }
  if (WFX.wind.visible) {
    const a = WFX.windGeo.attributes.position;
    for (let i = 0; i < 120; i++) {
      let x = a.getX(i) + 14 * dt; if (x > 25) x = -25;
      a.setX(i, x); a.setY(i, a.getY(i) + Math.sin(tm * 2 + i) * dt);
    }
    a.needsUpdate = true;
  }
  if (WFX.aurora.visible) {
    WFX.aurora.children.forEach((m, k) => {
      const a = m.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) { a.setZ(i, Math.sin(tm * 0.8 + a.getX(i) * 0.25 + k) * 1.6); }
      a.needsUpdate = true; m.material.opacity = 0.22 + Math.sin(tm * 0.7 + k * 2) * 0.1;
    });
  }
  if (WFX.rainbow.visible) WFX.rainbow.children.forEach((t, k) => { t.material.opacity = 0.6 + Math.sin(tm + k) * 0.1; });
});

// 무지개 날에는 무지개 변이 확률이 6배
MUT_HOOKS.push(function (pl, list) {
  if (weather.t === 'rainbow' && Math.random() < RAINBOW_MUT.p * 6 * (1 + petBonus('mut')) && !list.includes(RAINBOW_MUT)) list.push(RAINBOW_MUT);
});

// ---------- 일기예보 ----------
function forecastText() {
  if (weather.t !== 'clear') {
    const left = Math.max(0, Math.ceil((weather.until - Date.now()) / 1000));
    return WEATHERS[weather.t].n.split(' (')[0] + ' · ' + left + '초 남음';
  }
  if (!weather.nextType) weather.nextType = pickWeather();
  const sec = Math.max(0, Math.ceil((weather.next - Date.now()) / 1000));
  return '📡 ' + sec + '초 뒤 ' + WEATHERS[weather.nextType].n.split(' (')[0];
}
/* ============================================================
   해충과 잡초: 잡초 / 까마귀 / 벌레 / 허수아비 / 살충제
   ============================================================ */
extendDefault({ weeds: {}, scares: [], pestStat: { weeds: 0, crows: 0, bugs: 0, eaten: 0 } });
SAVE_FIX.push(s => {
  if (!s.weeds || typeof s.weeds !== 'object' || Array.isArray(s.weeds)) s.weeds = {};
  if (!Array.isArray(s.scares)) s.scares = [];
  if (!s.pestStat || typeof s.pestStat !== 'object') s.pestStat = { weeds: 0, crows: 0, bugs: 0, eaten: 0 };
  ['weeds', 'crows', 'bugs', 'eaten'].forEach(k => { s.pestStat[k] = s.pestStat[k] | 0; });
});
GEAR.push(
  { id: 'scarecrow', n: '🧑‍🌾 허수아비 (설치형)', desc: '설치한 밭과 주변 밭을 까마귀에게서 지켜줘요', price: 8000, multi: true },
  { id: 'bugspray', n: '🧴 살충제 (소모품)', desc: '모든 밭의 벌레를 한 번에 쫓아내요', price: 3000, multi: true },
  { id: 'weeder', n: '🧤 잡초 장갑', desc: '잡초를 뽑을 때 씨앗을 줍는 확률이 두 배', price: 12000 }
);

// ---------- 메시 ----------
const PEST = { weedMesh: [], scareMesh: [], bugMesh: [], crows: [], crowT: {}, weedT: 20, bugT: 40 };
function buildWeed() {
  const g = new T.Group();
  for (let k = 0; k < 5; k++) {
    const b = new T.Mesh(new T.ConeGeometry(0.13, 0.9, 4), new T.MeshLambertMaterial({ color: k % 2 ? 0x3a7a2a : 0x4a8a2a }));
    b.position.set(Math.cos(k * 1.3) * 0.35, 0.45, Math.sin(k * 1.3) * 0.35); b.rotation.z = (k - 2) * 0.15; g.add(b);
  }
  return g;
}
function buildScarecrow() {
  const g = new T.Group();
  const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 2, 6), woodMat); pole.position.y = 1; g.add(pole);
  const arm = new T.Mesh(new T.BoxGeometry(1.4, 0.1, 0.1), woodMat); arm.position.y = 1.5; g.add(arm);
  const shirt = new T.Mesh(new T.BoxGeometry(0.6, 0.7, 0.3), new T.MeshLambertMaterial({ color: 0xd04a3a })); shirt.position.y = 1.35; g.add(shirt);
  const head = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), new T.MeshLambertMaterial({ color: 0xe8d070 })); head.position.y = 2.05; g.add(head);
  const hat = new T.Mesh(new T.CylinderGeometry(0.2, 0.42, 0.22, 8), new T.MeshLambertMaterial({ color: 0x6a4a2a })); hat.position.y = 2.3; g.add(hat);
  return g;
}
function buildBug() {
  const g = new T.Group();
  const b = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), new T.MeshLambertMaterial({ color: 0xd02a2a })); b.scale.set(1, 0.7, 1.3); g.add(b);
  [-1, 1].forEach(s => { const l = new T.Mesh(new T.BoxGeometry(0.02, 0.02, 0.4), new T.MeshBasicMaterial({ color: 0x222222 })); l.position.set(s * 0.13, -0.03, 0); g.add(l); });
  return g;
}
function buildCrow() {
  const g = new T.Group();
  const body = new T.Mesh(new T.SphereGeometry(0.35, 8, 6), new T.MeshLambertMaterial({ color: 0x1a1a22 })); body.scale.set(1, 0.8, 1.4); g.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), new T.MeshLambertMaterial({ color: 0x1a1a22 })); head.position.set(0, 0.28, 0.45); g.add(head);
  const beak = new T.Mesh(new T.ConeGeometry(0.07, 0.25, 5), new T.MeshLambertMaterial({ color: 0xe8a030 })); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.26, 0.7); g.add(beak);
  const wings = [-1, 1].map(s => { const w = new T.Mesh(new T.BoxGeometry(0.7, 0.04, 0.4), new T.MeshLambertMaterial({ color: 0x14141a })); w.position.set(s * 0.5, 0.1, 0); g.add(w); return w; });
  g.userData.wings = wings;
  return g;
}
function tileXZ(i) { return [tiles[i].position.x, tiles[i].position.z]; }
function rebuildPests() {
  PEST.weedMesh.forEach(m => m && scene.remove(m)); PEST.weedMesh = [];
  PEST.scareMesh.forEach(m => m && scene.remove(m)); PEST.scareMesh = [];
  Object.keys(S.weeds).forEach(k => { const i = +k; if (S.weeds[k] && i < MAXPL) { const m = buildWeed(), [x, z] = tileXZ(i); m.position.set(x, 0.3, z); scene.add(m); PEST.weedMesh[i] = m; } });
  S.scares.forEach(i => { const m = buildScarecrow(), [x, z] = tileXZ(i); m.position.set(x - 0.8, 0.3, z - 0.8); scene.add(m); PEST.scareMesh[i] = m; });
}
function protectedFromCrow(i) { return tileNeighbors(i).some(n => S.scares.includes(n)); }

// ---------- 스폰 / 업데이트 ----------
function spawnWeed() {
  const empties = [];
  for (let i = 0; i < S.unlocked; i++) if (!S.plots[i] && !S.weeds[i]) empties.push(i);
  if (!empties.length) return;
  const i = pick(empties);
  S.weeds[i] = 1;
  const m = buildWeed(), [x, z] = tileXZ(i); m.position.set(x, 0.3, z); m.scale.setScalar(0.1); scene.add(m); PEST.weedMesh[i] = m;
}
function spawnBug() {
  const growing = [];
  S.plots.forEach((pl, i) => { if (pl && i < S.unlocked && !pl.bug && prog(pl) < 0.9) growing.push(i); });
  if (!growing.length) return;
  const i = pick(growing); S.plots[i].bug = 1;
}
function spawnCrow(i) {
  const c = buildCrow(), [x, z] = tileXZ(i);
  c.position.set(x + rand(-14, 14), 12, z - 16); scene.add(c);
  PEST.crows.push({ m: c, i, state: 'fly', t: 0, tx: x, tz: z });
}
function removeCrow(cr) { scene.remove(cr.m); PEST.crows.splice(PEST.crows.indexOf(cr), 1); }

function updatePests(dt) {
  // 잡초: 봄/여름에 더 자주 자란다
  const rate = (curSeason() === 'spring' || curSeason() === 'summer') ? 1 : 0.5;
  PEST.weedT -= dt * rate;
  if (PEST.weedT <= 0) { PEST.weedT = rand(50, 90); if (Math.random() < 0.8) spawnWeed(); }
  PEST.weedMesh.forEach(m => { if (m && m.scale.x < 1) m.scale.setScalar(Math.min(1, m.scale.x + dt * 0.5)); });
  // 벌레
  PEST.bugT -= dt;
  if (PEST.bugT <= 0) { PEST.bugT = rand(70, 130); if (Math.random() < 0.55) spawnBug(); }
  // 벌레가 붙은 밭은 성장이 절반
  S.plots.forEach((pl, i) => {
    if (!pl) return;
    const p = plants[i];
    if (pl.bug) {
      pl.t0 += dt * 1000 * 0.5 * growMul(i);                 // 성장 속도 일부 되돌리기
      if (!PEST.bugMesh[i] && p) { const b = buildBug(); b.position.set(tiles[i].position.x + 0.5, 1.1, tiles[i].position.z + 0.3); scene.add(b); PEST.bugMesh[i] = b; }
      if (PEST.bugMesh[i]) { const t = performance.now() / 400 + i; PEST.bugMesh[i].position.x = tiles[i].position.x + 0.5 + Math.sin(t) * 0.25; PEST.bugMesh[i].position.z = tiles[i].position.z + 0.3 + Math.cos(t) * 0.25; PEST.bugMesh[i].rotation.y = t; }
    } else if (PEST.bugMesh[i]) { scene.remove(PEST.bugMesh[i]); PEST.bugMesh[i] = null; }
  });
  // 까마귀: 다 자란 채 90초 이상 방치된 작물을 노린다
  S.plots.forEach((pl, i) => {
    if (!pl || i >= S.unlocked) return;
    if (prog(pl) >= 1) {
      PEST.crowT[i] = (PEST.crowT[i] || 0) + dt;
      if (PEST.crowT[i] > 90 && !PEST.crows.some(c => c.i === i) && !protectedFromCrow(i) && PEST.crows.length < 3 && Math.random() < dt * 0.1) spawnCrow(i);
    } else PEST.crowT[i] = 0;
  });
  for (let k = PEST.crows.length - 1; k >= 0; k--) {
    const cr = PEST.crows[k], m = cr.m;
    cr.t += dt;
    m.userData.wings.forEach((w, n) => { w.rotation.z = Math.sin(cr.t * 18) * (cr.state === 'fly' ? 0.7 : 0.15) * (n ? -1 : 1); });
    if (!S.plots[cr.i] || prog(S.plots[cr.i]) < 1 || protectedFromCrow(cr.i)) { cr.state = 'leave'; }
    if (cr.state === 'fly') {
      const dx = cr.tx - m.position.x, dz = cr.tz - m.position.z, dy = 1.9 - m.position.y, d = Math.hypot(dx, dy, dz);
      m.position.x += dx / d * 7 * dt; m.position.y += dy / d * 7 * dt; m.position.z += dz / d * 7 * dt;
      m.rotation.y = Math.atan2(dx, dz);
      if (d < 0.5) { cr.state = 'eat'; cr.t = 0; Snd.tone(300, 0.1, 'square', 0.04); SBX.toast('🐦‍⬛ 까마귀가 작물을 노려요! 탭해서 쫓으세요', '#fca5a5'); }
    } else if (cr.state === 'eat') {
      m.position.y = 1.9 + Math.abs(Math.sin(cr.t * 8)) * 0.1;
      if (cr.t > 8) {
        const pl = S.plots[cr.i], c = pl && CMAP[pl.s];
        if (c) { removePlantMesh(cr.i); S.plots[cr.i] = null; S.pestStat.eaten++; SBX.toast('🐦‍⬛ 까마귀가 ' + c.n + '을(를) 먹어버렸어요…', '#f87171'); Snd.no(); persist(); }
        cr.state = 'leave';
      }
    } else {
      m.position.y += dt * 7; m.position.z -= dt * 8;
      if (m.position.y > 18) removeCrow(cr);
    }
  }
}
TICK_HOOKS.push(updatePests);
START_HOOKS.push(rebuildPests);

// ---------- 탭 처리 ----------
function pestTap(i) {
  // 까마귀 쫓기
  const cr = PEST.crows.find(c => c.i === i && c.state !== 'leave');
  if (cr) {
    cr.state = 'leave'; S.pestStat.crows++;
    const b = Math.floor(30 * (S.rebirth + 1) * (1 + S.pestStat.crows * 0.02));
    S.money += b; SBX.toast('🐦‍⬛ 쫓아냈어요! 💰 +' + SBX.fmt(b), '#86efac'); Snd.tone(900, 0.1, 'square', 0.05, 300);
    persist(); return true;
  }
  // 잡초 뽑기
  if (S.weeds[i]) {
    delete S.weeds[i]; if (PEST.weedMesh[i]) { scene.remove(PEST.weedMesh[i]); PEST.weedMesh[i] = null; }
    S.pestStat.weeds++;
    const chance = S.gear.weeder ? 0.5 : 0.25;
    let msg = '🌿 잡초를 뽑았어요';
    if (Math.random() < chance) {
      const cheap = CROPS.filter(c => c.rank < 14), c = pick(cheap);
      S.seeds[c.id] = (S.seeds[c.id] | 0) + 1; msg += ' · ' + c.e + ' 씨앗 발견!';
    }
    if (Math.random() < 0.15) { const b = Math.floor(50 * (S.rebirth + 1)); S.money += b; msg += ' · 💰 +' + b; }
    SBX.toast(msg, '#86efac'); Snd.plant(); persist(); refreshBar(); return true;
  }
  // 벌레 잡기
  const pl = S.plots[i];
  if (pl && pl.bug) {
    pl.bug = 0; S.pestStat.bugs++; Snd.tone(500, 0.08, 'square', 0.05, -200);
    SBX.toast('🐞 벌레를 잡았어요!', '#86efac'); persist(); return true;
  }
  // 허수아비 설치 도구
  if (tool === 'scare') {
    if (S.scares.includes(i)) { SBX.toast('이미 허수아비가 있어요'); return true; }
    if ((S.gear.scarecrow | 0) <= 0) { SBX.toast('🧑‍🌾 허수아비가 없어요. 상점에서 사세요'); tool = 'seed'; refreshBar(); return true; }
    S.gear.scarecrow--; S.scares.push(i); rebuildPests();
    SBX.toast('🧑‍🌾 허수아비 설치!', '#fde68a');
    if (!S.gear.scarecrow) tool = 'seed';
    persist(); refreshBar(); return true;
  }
  return false;
}
const _tap0 = tap;
tap = function (i) {
  if (i < S.unlocked && pestTap(i)) return;
  _tap0(i);
};
const _plantAt0 = plantAt;
plantAt = function (i, id) {
  if (S.weeds[i]) { SBX.toast('🌿 잡초부터 뽑아야 해요! (밭 탭)'); Snd.no(); return false; }
  return _plantAt0(i, id);
};
// 살충제
function useBugSpray() {
  if ((S.gear.bugspray | 0) <= 0) return SBX.toast('🧴 살충제가 없어요');
  let n = 0; S.plots.forEach(pl => { if (pl && pl.bug) { pl.bug = 0; n++; } });
  if (!n) return SBX.toast('벌레가 없어요');
  S.gear.bugspray--; S.pestStat.bugs += n; SBX.toast('🧴 벌레 ' + n + '마리 퇴치!', '#86efac'); persist(); refreshBar();
}
// 환생 시 해충 초기화
const _doRebirth0 = doRebirth;
doRebirth = function () { const r = _doRebirth0(); if (r) { S.weeds = {}; S.scares = []; rebuildPests(); } return r; };
// 도구 버튼 (하단 바)
const _refreshBar0 = refreshBar;
refreshBar = function () {
  _refreshBar0();
  let h = '';
  if (S.gear.scarecrow) h += `<button class="btn ${tool === 'scare' ? 'g' : ''}" data-tool2="scare" style="min-width:56px;padding:5px 7px;font-size:20px">🧑‍🌾<br><small style="font-size:11px">×${S.gear.scarecrow}</small></button>`;
  if (S.gear.bugspray) h += `<button class="btn" data-tool2="spray" style="min-width:56px;padding:5px 7px;font-size:20px">🧴<br><small style="font-size:11px">×${S.gear.bugspray}</small></button>`;
  if (!h) return;
  UI.bar.insertAdjacentHTML('beforeend', h);
  UI.bar.querySelectorAll('[data-tool2]').forEach(b => b.onclick = () => {
    if (b.dataset.tool2 === 'spray') return useBugSpray();
    tool = tool === 'scare' ? 'seed' : 'scare'; refreshBar(); if (tool === 'scare') SBX.toast('🧑‍🌾 밭을 탭해 설치하세요');
  });
};
/* ============================================================
   펫 확장: 13종 추가(총 20종) / 레벨·먹이 / 장착 슬롯 / 알 4종 / 특수 능력
   ============================================================ */
extendDefault({ petXp: {}, petFeeds: 0 });
SAVE_FIX.push(s => { if (!s.petXp || typeof s.petXp !== 'object' || Array.isArray(s.petXp)) s.petXp = {}; s.petFeeds = s.petFeeds | 0; });

function petSlots() { return 3 + Math.min(2, S.rebirth | 0); }

// rare: 0 일반 · 1 희귀 · 2 특별 · 3 전설 · 4 신화
PETS.forEach(p => { p.rare = p.rare || 0; });
[
  { id: 'hamster',  n: '햄스터',   e: '🐹', rare: 0, desc: '판매가 +10%', c: 0xe8b080 },
  { id: 'chick',    n: '병아리',   e: '🐥', rare: 0, desc: '성장 속도 +8%', c: 0xffe14a },
  { id: 'frog',     n: '개구리',   e: '🐸', rare: 1, desc: '30초마다 잡초를 자동으로 뽑아요', c: 0x4acf4a },
  { id: 'ladybug',  n: '무당벌레', e: '🐞', rare: 1, desc: '20초마다 벌레를 자동으로 잡아요', c: 0xdd2a2a },
  { id: 'owl',      n: '부엉이',   e: '🦉', rare: 1, desc: '까마귀가 모든 밭에 접근하지 못해요', c: 0xa08a6a },
  { id: 'penguin',  n: '펭귄',     e: '🐧', rare: 1, desc: '서리·눈보라 변이 확률 +100%', c: 0x2a3a5a },
  { id: 'tiger',    n: '호랑이',   e: '🐯', rare: 2, desc: '판매가 +45%', c: 0xff9a2a },
  { id: 'deer',     n: '사슴',     e: '🦌', rare: 2, desc: '변이 확률 +60% · 성장 +10%', c: 0xc8a070 },
  { id: 'koala',    n: '코알라',   e: '🐨', rare: 2, desc: '25초마다 빈 밭에 선택한 씨앗을 자동으로 심어요', c: 0xa0a0a8 },
  { id: 'otter',    n: '수달',     e: '🦦', rare: 2, desc: '1분마다 최고가 작물 판매가의 일부를 선물해요', c: 0x8a6a4a },
  { id: 'unicorn',  n: '유니콘',   e: '🦄', rare: 3, desc: '판매가 +60% · 무지개 확률 ×3', c: 0xffb0f0 },
  { id: 'phoenix',  n: '불사조',   e: '🐦‍🔥', rare: 3, desc: '성장 +40% · 30초마다 작물 하나를 즉시 성장', c: 0xff6a1a },
  { id: 'alien',    n: '외계인',   e: '👽', rare: 4, desc: '장착한 다른 펫의 효과 +25%', c: 0x6aff8a }
].forEach(p => PETS.push(p));
PETS.forEach(p => { PMAP[p.id] = p; });
const RARE_NAME = ['일반', '희귀', '특별', '전설', '신화'];
const RARE_COLOR = ['#9ca3af', '#60a5fa', '#c084fc', '#fbbf24', '#f472b6'];

// 펫별 수치 (레벨당 +8%)
const PET_EFFECTS = {
  cat: { sell: 0.15 }, fox: { sell: 0.3 }, dragon: { sell: 0.4, speed: 0.2, mut: 0.8 },
  dog: { speed: 0.1 }, panda: { speed: 0.25 }, bee: { mut: 0.5 },
  hamster: { sell: 0.1 }, chick: { speed: 0.08 }, penguin: { coldMut: 1.0 }, tiger: { sell: 0.45 },
  deer: { mut: 0.6, speed: 0.1 }, unicorn: { sell: 0.6, rainbow: 2 }, phoenix: { speed: 0.4 }
};
function petLv(id) {
  const xp = S.petXp[id] | 0;
  let lv = 0;
  while (lv < 10 && xp >= petNeed(lv + 1)) lv++;
  return lv;
}
const petNeed = lv => 40 * lv * lv;
const petLvMul = id => 1 + 0.08 * petLv(id);
const hasPet = id => S.active.includes(id);
function petBonus(kind) {
  const al = hasPet('alien') ? 1.25 : 1;
  let v = 0;
  S.active.forEach(id => {
    const e = PET_EFFECTS[id];
    if (e && e[kind]) v += e[kind] * petLvMul(id) * (id === 'alien' ? 1 : al);
  });
  return v;
}
function addPetXp(id, n) {
  const before = petLv(id);
  S.petXp[id] = (S.petXp[id] | 0) + n;
  const after = petLv(id);
  if (after > before) { SBX.banner(PMAP[id].e + ' ' + PMAP[id].n + ' 레벨 ' + after + '!', 2000); Snd.hatch(); }
}
// 가방에서 가장 싼 작물을 먹이로 준다
function feedPet(id) {
  if (!S.bag.length) return SBX.toast('먹일 작물이 없어요 (가방이 비었어요)');
  if (petLv(id) >= 10) return SBX.toast('이미 최고 레벨이에요');
  let k = 0;
  for (let i = 1; i < S.bag.length; i++) if (S.bag[i].v < S.bag[k].v) k = i;
  const f = S.bag.splice(k, 1)[0];
  const xp = Math.max(1, Math.floor(Math.sqrt(f.v) * 1.5));
  S.petFeeds++;
  addPetXp(id, xp);
  SBX.toast(PMAP[id].e + ' ' + f.e + ' ' + f.n + ' 냠냠! 경험치 +' + xp, '#fde68a');
  persist(); refreshBar();
}

// ---------- 알 ----------
[
  { id: 'epic', n: '특별 알', e: '🥚', price: 900000, pool: [['koala', 25], ['deer', 25], ['otter', 25], ['tiger', 20], ['unicorn', 5]] },
  { id: 'legend', n: '전설 알', e: '🥚', price: 60000000, pool: [['unicorn', 40], ['phoenix', 40], ['dragon', 12], ['alien', 8]] }
].forEach(e => EGGS.push(e));
EGGS[0].pool = [['bunny', 20], ['cat', 20], ['bee', 15], ['dog', 15], ['hamster', 15], ['chick', 15], ['fox', 3]];
EGGS[1].pool = [['fox', 20], ['panda', 20], ['frog', 15], ['ladybug', 15], ['owl', 12], ['penguin', 12], ['bee', 5], ['dragon', 2]];
const EGG_SEC = { common: 20, rare: 40, epic: 90, legend: 180 };
const _hatch0 = hatchEgg;
hatchEgg = function () {
  const had = S.pets.slice();
  const r = _hatch0();
  if (r && r.dup) addPetXp(r.id, 25);                         // 중복 펫은 환급 + 경험치
  return r;
};

// ---------- 특수 능력 ----------
const PETX = { frog: 0, ladybug: 0, koala: 0, phoenix: 0, otter: 0 };
TICK_HOOKS.push(function (dt) {
  if (hasPet('frog')) {
    PETX.frog += dt;
    if (PETX.frog > 30) {
      PETX.frog = 0; const k = Object.keys(S.weeds)[0];
      if (k !== undefined) { const i = +k; delete S.weeds[i]; if (PEST.weedMesh[i]) { scene.remove(PEST.weedMesh[i]); PEST.weedMesh[i] = null; } S.pestStat.weeds++; SBX.toast('🐸 개구리가 잡초를 뽑았어요', '#86efac'); persist(); }
    }
  }
  if (hasPet('ladybug')) {
    PETX.ladybug += dt;
    if (PETX.ladybug > 20) {
      PETX.ladybug = 0; const i = S.plots.findIndex(pl => pl && pl.bug);
      if (i >= 0) { S.plots[i].bug = 0; S.pestStat.bugs++; SBX.toast('🐞 무당벌레가 벌레를 잡았어요', '#86efac'); persist(); }
    }
  }
  if (hasPet('koala')) {
    PETX.koala += dt;
    if (PETX.koala > 25) {
      PETX.koala = 0;
      for (let i = 0; i < S.unlocked; i++) if (!S.plots[i] && !S.weeds[i] && (S.seeds[S.sel] | 0) > 0) { plantAt(i, S.sel); SBX.toast('🐨 코알라가 씨앗을 심었어요', '#86efac'); persist(); refreshBar(); break; }
    }
  }
  if (hasPet('phoenix')) {
    PETX.phoenix += dt;
    if (PETX.phoenix > 30) {
      PETX.phoenix = 0;
      const i = S.plots.findIndex((pl, k) => pl && prog(pl) < 1 && k < S.unlocked);
      if (i >= 0) { S.plots[i].t0 -= (S.plots[i].rg2 ? CMAP[S.plots[i].s].rg : CMAP[S.plots[i].s].dur) * 1000; SBX.toast('🐦‍🔥 불사조의 불꽃으로 작물이 한 번에 자랐어요', '#fdba74'); persist(); }
    }
  }
  if (hasPet('otter')) {
    PETX.otter += dt;
    if (PETX.otter > 60) {
      PETX.otter = 0;
      const best = CROPS.filter(c => (S.mast[c.id] | 0) > 0).pop();
      const g = best ? Math.floor(best.sell * 0.05 * petLvMul('otter')) : 50;
      S.money += g; SBX.toast('🦦 수달이 💰 ' + SBX.fmt(g) + ' 가져왔어요', '#fde047'); persist();
    }
  }
});
// 부엉이: 까마귀 방지
const _protected0 = protectedFromCrow;
protectedFromCrow = function (i) { return hasPet('owl') || _protected0(i); };
// 무지개·한파 변이 보정
MUT_HOOKS.push(function (pl, list) {
  const rb = petBonus('rainbow');
  if (rb > 0 && !list.includes(RAINBOW_MUT) && Math.random() < RAINBOW_MUT.p * rb) list.push(RAINBOW_MUT);
  const cold = petBonus('coldMut');
  if (cold > 0) ['frz', 'ice2'].forEach(id => { if ((pl.f || {})[id]) { const w = Object.values(WEATHERS).find(x => x.mut && x.mut.id === id); if (w && !list.includes(w.mut) && Math.random() < w.mut.p * cold) list.push(w.mut); } });
});
/* ============================================================
   시장: 작물별 시세 변동 / 수요 폭발 / 배달 주문 / 평판
   시세는 시간 슬롯(5분)마다 결정적으로 계산되므로 따로 저장하지 않아도 모든 기기에서 같다.
   ============================================================ */
extendDefault({ rep: 0, orders: [], orderSlot: -1, orderDone: 0, marketSold: 0 });
SAVE_FIX.push(s => { if (!Array.isArray(s.orders)) s.orders = []; s.rep = s.rep | 0; s.orderSlot = s.orderSlot === undefined ? -1 : s.orderSlot | 0; s.orderDone = s.orderDone | 0; s.marketSold = s.marketSold | 0; });

const MKT_SLOT = 5 * 60 * 1000;
function hash32(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
function slotOf(t) { return Math.floor((t || Date.now()) / MKT_SLOT); }
// 한 슬롯의 기본 시세 (0.7 ~ 1.5), 드물게 수요 폭발(×2)
function rawPrice(id, slot) {
  const r = hash32(id + ':' + slot);
  let m = 0.7 + r * 0.8;
  if (hash32('boom:' + id + ':' + slot) < 0.04) m = 2;
  return m;
}
// 슬롯 사이를 부드럽게 이어 준다
function marketMul(id, t) {
  t = t || Date.now();
  const s = slotOf(t), f = (t % MKT_SLOT) / MKT_SLOT;
  const a = rawPrice(id, s), b = rawPrice(id, s + 1);
  const e = f * f * (3 - 2 * f);
  return a + (b - a) * e;
}
function isBoom(id) { return rawPrice(id, slotOf()) >= 2; }
function marketHist(id, n) {
  const out = [], now = Date.now();
  for (let k = n - 1; k >= 0; k--) out.push(marketMul(id, now - k * MKT_SLOT));
  return out;
}
function marketTrend(id) {
  const now = Date.now(), a = marketMul(id, now), b = marketMul(id, now + MKT_SLOT);
  return b > a * 1.04 ? 1 : b < a * 0.96 ? -1 : 0;
}
// 평판: 배달을 완료할수록 오르고, 판매가 보너스가 된다 (최대 +20%)
const repLevel = () => Math.min(10, Math.floor(Math.sqrt((S.rep | 0) / 8)));
SELL_MULS.push(() => 1 + 0.02 * repLevel());

// 특정 작물만 시세에 맞춰 팔기
function sellCrop(id) {
  const items = S.bag.filter(f => f.id === id);
  if (!items.length) return 0;
  const mul = rebirthBonus(S) * (1 + petBonus('sell')) * SELL_MULS.reduce((a, f) => a * f(), 1);
  const v = Math.floor(items.reduce((a, f) => a + f.v * marketMul(id), 0) * mul);
  S.bag = S.bag.filter(f => f.id !== id);
  S.money += v; S.earned += v; S.marketSold += items.length; questAdd('earn', v);
  SELL_HOOKS.forEach(f => f(v, items.length));
  Snd.sell(); checkAch(); persist(); refreshBar();
  return v;
}

// ---------- 배달 주문 ----------
function rollOrders(force) {
  const slot = Math.floor(Date.now() / (30 * 60 * 1000));       // 30분마다 새 주문
  if (!force && S.orderSlot === slot && S.orders.length) return;
  S.orderSlot = slot;
  const known = CROPS.filter(c => S.codexSeen[c.id] || c.rank < 6);
  const pool = known.length ? known : CROPS.slice(0, 6);
  const picks = [];
  const lvCap = Math.max(6, Math.min(CROPS.length, Math.floor(6 + Math.sqrt(S.harvested | 0) * 1.2)));
  while (picks.length < 3) {
    const c = pick(pool.filter(x => x.rank < lvCap));
    if (c && !picks.includes(c)) picks.push(c);
    if (picks.length >= pool.length) break;
  }
  S.orders = picks.map(c => {
    const n = Math.max(1, Math.floor(rand(2, 6) * (c.rank > 20 ? 0.5 : 1)));
    return { id: c.id, n, bonus: +rand(1.5, 2.4).toFixed(2), done: false };
  });
}
function orderHave(o) { return S.bag.filter(f => f.id === o.id).length; }
function fulfillOrder(k) {
  const o = S.orders[k];
  if (!o || o.done) return false;
  if (orderHave(o) < o.n) { SBX.toast('가방에 ' + CMAP[o.id].n + '이(가) 부족해요'); Snd.no(); return false; }
  let take = o.n, total = 0;
  S.bag = S.bag.filter(f => { if (f.id === o.id && take > 0) { take--; total += f.v; return false; } return true; });
  const reward = Math.floor(total * o.bonus * rebirthBonus(S));
  o.done = true; S.money += reward; S.earned += reward; S.rep += 5 + o.n; S.orderDone++;
  questAdd('earn', reward);
  SBX.toast('📦 주문 완료! 💰 ' + SBX.fmt(reward) + ' · 평판 +' + (5 + o.n), '#fde047');
  Snd.sell(); checkAch(); persist(); refreshBar();
  return true;
}

// ---------- 시장 패널 ----------
function sparkline(vals, w, h, color) {
  const mn = Math.min(...vals), mx = Math.max(...vals), rg = Math.max(0.01, mx - mn);
  const pts = vals.map((v, i) => (i / (vals.length - 1) * w).toFixed(1) + ',' + (h - (v - mn) / rg * (h - 4) - 2).toFixed(1)).join(' ');
  return `<svg width="${w}" height="${h}" style="vertical-align:middle"><polyline fill="none" stroke="${color}" stroke-width="2" points="${pts}"/></svg>`;
}
let mktTab = 'price';
PANEL_EXT.market = function () {
  UI.cur = 'market'; UI.panel.style.display = 'flex';
  rollOrders(false);
  let h = head('🏪 시장 <small style="opacity:.7">평판 Lv.' + repLevel() + ' (판매 +' + repLevel() * 2 + '%)</small>');
  h += '<div style="display:flex;gap:6px;margin-bottom:8px">' + [['price', '📈 시세'], ['order', '📦 주문']].map(t => `<button class="btn ${mktTab === t[0] ? 'g' : ''}" data-mt="${t[0]}">${t[1]}</button>`).join('') + '</div>';
  if (mktTab === 'price') {
    const have = {}; S.bag.forEach(f => { if (f.id) have[f.id] = (have[f.id] || 0) + 1; });
    const list = CROPS.filter(c => S.codexSeen[c.id] || have[c.id]);
    if (!list.length) h += '<div style="opacity:.7;font-size:13px">수확한 작물이 아직 없어요.</div>';
    h += list.map(c => {
      const m = marketMul(c.id), tr = marketTrend(c.id), boom = isBoom(c.id);
      const col = m >= 1.1 ? '#4ade80' : m < 0.9 ? '#f87171' : '#e5e7eb';
      return `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;padding:6px;background:#ffffff10;border-radius:8px"><span>${c.e} <b>${c.n}</b> ${boom ? '🔥' : ''}<br><small style="color:${col}">×${m.toFixed(2)} ${tr > 0 ? '▲' : tr < 0 ? '▼' : '▬'}</small> ${sparkline(marketHist(c.id, 12), 70, 22, col)}</span>` +
        (have[c.id] ? `<button class="btn o" data-sc="${c.id}" style="padding:4px 8px;font-size:12px">${have[c.id]}개 팔기</button>` : '<small style="opacity:.5">재고 없음</small>') + '</div>';
    }).join('');
    h += '<div style="font-size:12px;opacity:.7;margin-top:6px">시세는 5분마다 바뀌어요. ▲는 곧 오른다는 뜻! 🔥는 수요 폭발(×2)</div>';
  } else {
    h += S.orders.map((o, k) => {
      const c = CMAP[o.id], have = orderHave(o);
      return `<div style="margin:8px 0;padding:8px;background:#ffffff10;border-radius:10px;opacity:${o.done ? 0.5 : 1}"><div>${c.e} <b>${c.n}</b> ${o.n}개 배달 <small style="opacity:.7">(보유 ${have})</small></div><div style="font-size:12px;opacity:.8">가치의 ×${o.bonus} 지급</div>` +
        (o.done ? '<small>완료 ✅</small>' : `<button class="btn ${have >= o.n ? 'g' : ''}" data-od="${k}" style="margin-top:4px">📦 납품하기</button>`) + '</div>';
    }).join('');
    const left = Math.ceil((30 * 60 * 1000 - (Date.now() % (30 * 60 * 1000))) / 60000);
    h += '<div style="font-size:12px;opacity:.7">새 주문까지 약 ' + left + '분 · 완료한 주문 ' + S.orderDone + '건</div>';
  }
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { mktTab = b.dataset.mt; PANEL_EXT.market(); });
  UI.box.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { const v = sellCrop(b.dataset.sc); if (v) SBX.toast('💰 ' + SBX.fmt(v) + ' 판매!', '#fde047'); PANEL_EXT.market(); });
  UI.box.querySelectorAll('[data-od]').forEach(b => b.onclick = () => { fulfillOrder(+b.dataset.od); PANEL_EXT.market(); });
};
START_HOOKS.push(() => rollOrders(false));
/* ============================================================
   정원 장식: 구매해서 정원 가장자리에 놓으면 영구 보너스!
   ============================================================ */
extendDefault({ decor: [] });
SAVE_FIX.push(s => { if (!Array.isArray(s.decor)) s.decor = []; s.decor = s.decor.filter(id => DECOR_MAP[id]); });

const DECORS = [
  { id: 'bench',    n: '나무 벤치',   e: '🪑', price: 3000,       desc: '판매가 +2%',          eff: { sell: 0.02 } },
  { id: 'flowerbed', n: '꽃밭',       e: '💐', price: 12000,      desc: '판매가 +3%',          eff: { sell: 0.03 } },
  { id: 'gnome',    n: '정원 요정',   e: '🧙', price: 40000,      desc: '변이 확률 +10%',       eff: { mut: 0.1 } },
  { id: 'birdbath', n: '새 목욕통',   e: '🐦', price: 90000,      desc: '성장 속도 +3%',        eff: { grow: 0.03 } },
  { id: 'cart',     n: '수레',        e: '🛒', price: 150000,     desc: '씨앗 재입고 10% 빨라짐', eff: { restock: 0.1 } },
  { id: 'beehive',  n: '벌통',        e: '🍯', price: 400000,     desc: '변이 확률 +20%',       eff: { mut: 0.2 } },
  { id: 'windmill', n: '풍차',        e: '🌬️', price: 1200000,    desc: '성장 속도 +6%',        eff: { grow: 0.06 } },
  { id: 'pond',     n: '연못',        e: '⛲', price: 3500000,    desc: '성장 +4% · 판매 +3%',   eff: { grow: 0.04, sell: 0.03 } },
  { id: 'statue',   n: '황금 동상',   e: '🗿', price: 12000000,   desc: '판매가 +6%',          eff: { sell: 0.06 } },
  { id: 'lamp',     n: '정원등',      e: '🏮', price: 30000000,   desc: '성장 +5% · 변이 +10%',  eff: { grow: 0.05, mut: 0.1 } },
  { id: 'gazebo',   n: '정자',        e: '🏛️', price: 90000000,   desc: '성장 +8% · 판매 +4%',   eff: { grow: 0.08, sell: 0.04 } },
  { id: 'tower',    n: '요정의 탑',   e: '🗼', price: 300000000,  desc: '모든 보너스 +5%',      eff: { grow: 0.05, sell: 0.05, mut: 0.15 } }
];
const DECOR_MAP = {}; DECORS.forEach(d => { DECOR_MAP[d.id] = d; });
// 장식을 놓을 수 있는 자리 (울타리 안쪽 가장자리)
const DECOR_SPOTS = [[-16, -11], [-12, -11.5], [-6, -11.5], [0, -11.5], [6, -11.5], [12, -11.5], [16, -11], [-16.5, -4], [16.5, -4], [-16.5, 3], [16.5, 3], [-16, 10], [-13, 11.5], [13, 11.5], [16, 10], [9, 11.2]];
const decorMeshes = [];
function decorBonus(kind) {
  let v = 0;
  S.decor.forEach(id => { if (DECOR_MAP[id].eff[kind]) v += DECOR_MAP[id].eff[kind]; });
  return v;
}
GROW_MULS.push(() => 1 + decorBonus('grow'));
SELL_MULS.push(() => 1 + decorBonus('sell'));
MUT_HOOKS.push((pl, list) => { /* 변이 확률은 petBonus 대신 별도로 한 번 더 굴린다 */
  const b = decorBonus('mut');
  if (b > 0 && Math.random() < GOLD_MUT.p * b * 3 && !list.includes(GOLD_MUT)) list.push(GOLD_MUT);
});

// ---------- 메시 ----------
function mk(geo, color, x, y, z) { const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color })); m.position.set(x, y, z); return m; }
function buildDecor(id) {
  const g = new T.Group();
  const box = (w, h, d, c, x, y, z) => g.add(mk(new T.BoxGeometry(w, h, d), c, x, y, z));
  const cyl = (r, h, c, x, y, z, rb) => g.add(mk(new T.CylinderGeometry(r, rb === undefined ? r : rb, h, 10), c, x, y, z));
  const sph = (r, c, x, y, z) => g.add(mk(new T.SphereGeometry(r, 10, 8), c, x, y, z));
  switch (id) {
    case 'bench': box(1.6, 0.12, 0.5, 0x8a5a2a, 0, 0.5, 0); box(1.6, 0.5, 0.1, 0x8a5a2a, 0, 0.85, -0.22); [-0.7, 0.7].forEach(x => box(0.1, 0.5, 0.4, 0x5a3a1a, x, 0.25, 0)); break;
    case 'flowerbed': box(1.6, 0.3, 1.2, 0x6a4424, 0, 0.15, 0); [0xff6a9a, 0xffe14a, 0xaa6aff, 0xff8a3a, 0xffffff, 0xff4a6a].forEach((c, k) => sph(0.18, c, -0.6 + (k % 3) * 0.6, 0.45, -0.3 + Math.floor(k / 3) * 0.6)); break;
    case 'gnome': cyl(0.25, 0.5, 0x4a7aff, 0, 0.25, 0); sph(0.22, 0xf0c8a0, 0, 0.65, 0); g.add(mk(new T.ConeGeometry(0.25, 0.6, 8), 0xe03a3a, 0, 1.05, 0)); box(0.3, 0.25, 0.05, 0xffffff, 0, 0.55, 0.2); break;
    case 'birdbath': cyl(0.12, 0.8, 0xb0b0b8, 0, 0.4, 0); cyl(0.5, 0.15, 0xc8c8d0, 0, 0.85, 0); cyl(0.4, 0.05, 0x5aa8e8, 0, 0.95, 0); break;
    case 'cart': box(1.4, 0.5, 0.9, 0x9a6a30, 0, 0.6, 0); [-0.6, 0.6].forEach(x => { const w = mk(new T.CylinderGeometry(0.3, 0.3, 0.1, 10), 0x3a2a1a, x, 0.3, 0.5); w.rotation.z = Math.PI / 2; g.add(w); }); box(1.4, 0.15, 0.1, 0x6a4a20, 0, 0.9, 0.45); sph(0.25, 0xff4a4a, -0.3, 0.95, 0); sph(0.25, 0xffd84a, 0.3, 0.95, 0); break;
    case 'beehive': cyl(0.45, 0.9, 0xe8b830, 0, 0.55, 0, 0.35); cyl(0.5, 0.15, 0xc89820, 0, 1.05, 0, 0.1); box(0.08, 0.2, 0.05, 0x222222, 0, 0.4, 0.4); box(1.0, 0.1, 0.8, 0x6a4a2a, 0, 0.05, 0); break;
    case 'windmill': box(1, 2.4, 1, 0xd8c8a8, 0, 1.2, 0); g.add(mk(new T.ConeGeometry(0.9, 0.8, 4), 0x8a3a2a, 0, 2.8, 0)); for (let k = 0; k < 4; k++) { const b = mk(new T.BoxGeometry(0.15, 1.7, 0.05), 0xf0f0f0, 0, 0, 0); b.position.set(0, 2.2, 0.55); b.rotation.z = k * Math.PI / 2; b.geometry.translate(0, 0.85, 0); b.userData.blade = true; g.add(b); } break;
    case 'pond': cyl(1.2, 0.2, 0x8a8a92, 0, 0.1, 0); cyl(1.05, 0.05, 0x3a8aca, 0, 0.21, 0); sph(0.15, 0x3aaa5a, 0.3, 0.26, 0.2); sph(0.12, 0xff9ac8, -0.3, 0.27, -0.2); break;
    case 'statue': box(0.9, 0.5, 0.9, 0x8a8a92, 0, 0.25, 0); cyl(0.3, 1.2, 0xffd84a, 0, 1.1, 0, 0.4); sph(0.28, 0xffd84a, 0, 1.9, 0); break;
    case 'lamp': cyl(0.07, 2.2, 0x3a3a42, 0, 1.1, 0); sph(0.3, 0xffe8a0, 0, 2.3, 0); { const l = new T.PointLight(0xffd890, 0.6, 9); l.position.set(0, 2.3, 0); g.add(l); } break;
    case 'gazebo': [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => cyl(0.1, 2.4, 0xf0f0f0, x, 1.2, z)); g.add(mk(new T.ConeGeometry(1.8, 1, 6), 0x5a8ae8, 0, 2.9, 0)); cyl(1.2, 0.1, 0xc8b898, 0, 0.05, 0); break;
    case 'tower': cyl(0.7, 3, 0xe0d0f8, 0, 1.5, 0, 0.9); g.add(mk(new T.ConeGeometry(0.9, 1.4, 8), 0xaa6aff, 0, 3.7, 0)); sph(0.22, 0xffe84a, 0, 4.6, 0); break;
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function rebuildDecor() {
  decorMeshes.forEach(m => scene.remove(m)); decorMeshes.length = 0;
  S.decor.forEach((id, k) => {
    const sp = DECOR_SPOTS[k % DECOR_SPOTS.length];
    const m = buildDecor(id); m.position.set(sp[0], 0, sp[1]);
    m.rotation.y = sp[1] < 0 ? 0 : sp[1] > 5 ? Math.PI : sp[0] < 0 ? Math.PI / 2 : -Math.PI / 2;
    scene.add(m); decorMeshes.push(m);
  });
}
START_HOOKS.push(rebuildDecor);
TICK_HOOKS.push(function (dt) {
  decorMeshes.forEach((m, k) => m.children.forEach(c => { if (c.userData.blade) c.rotation.z += dt * 1.2; }));
});
// 재입고 시간 단축
const _ensureStock0 = ensureStock;
ensureStock = function () {
  const r = decorBonus('restock');
  if (r > 0 && S.restockAt && Date.now() < S.restockAt) { S.restockAt = Math.min(S.restockAt, Date.now() + 300000 * (1 - r)); }
  _ensureStock0();
};

// ---------- 패널 ----------
PANEL_EXT.decor = function () {
  UI.cur = 'decor'; UI.panel.style.display = 'flex';
  let h = head('🏡 정원 장식 <small style="opacity:.7">💰 ' + SBX.fmt(S.money) + ' · ' + S.decor.length + ' / ' + DECOR_SPOTS.length + '</small>');
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:6px">장식은 한 종류당 하나씩! 효과는 영구적으로 유지돼요. (환생해도 남아요)</div>';
  h += DECORS.map(d => {
    const own = S.decor.includes(d.id);
    return `<div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0"><span>${d.e} <b>${d.n}</b><br><small style="opacity:.75">${d.desc}</small></span>` +
      (own ? `<button class="btn r" data-dr="${d.id}" style="padding:4px 8px;font-size:12px">철거 (50%)</button>` : `<button class="btn o" data-db="${d.id}" ${S.money < d.price ? 'disabled' : ''}>💰 ${SBX.fmt(d.price)}</button>`) + '</div>';
  }).join('');
  const tot = ['grow', 'sell', 'mut', 'restock'].map(k => [k, decorBonus(k)]).filter(x => x[1] > 0).map(x => ({ grow: '성장', sell: '판매', mut: '변이', restock: '재입고' }[x[0]]) + ' +' + Math.round(x[1] * 100) + '%').join(' · ');
  h += '<hr style="opacity:.2"><small>현재 보너스: ' + (tot || '없음') + '</small>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-db]').forEach(b => b.onclick = () => {
    const d = DECOR_MAP[b.dataset.db];
    if (S.money < d.price || S.decor.includes(d.id) || S.decor.length >= DECOR_SPOTS.length) return;
    S.money -= d.price; S.decor.push(d.id); rebuildDecor(); Snd.sell(); persist(); refreshBar(); PANEL_EXT.decor();
  });
  UI.box.querySelectorAll('[data-dr]').forEach(b => b.onclick = () => {
    const d = DECOR_MAP[b.dataset.dr]; S.decor = S.decor.filter(x => x !== d.id); S.money += Math.floor(d.price * 0.5); rebuildDecor(); persist(); refreshBar(); PANEL_EXT.decor();
  });
};
/* ============================================================
   환생 나무: 환생할 때마다 새싹을 얻고, 새싹으로 영구 능력을 키워요
   ============================================================ */
extendDefault({ sprouts: 0, tree: {}, earnedAtRebirth: 0, bestLife: 0 });
SAVE_FIX.push(s => {
  if (!s.tree || typeof s.tree !== 'object' || Array.isArray(s.tree)) s.tree = {};
  s.sprouts = s.sprouts | 0; s.earnedAtRebirth = +s.earnedAtRebirth || 0; s.bestLife = +s.bestLife || 0;
});

const TREE = [
  { id: 'grow',    n: '빠른 뿌리',     e: '🌱', max: 5,  base: 1, desc: '성장 속도 +5% /레벨', per: 0.05 },
  { id: 'sell',    n: '풍성한 열매',   e: '🍎', max: 5,  base: 1, desc: '판매가 +8% /레벨', per: 0.08 },
  { id: 'mut',     n: '신비한 꽃가루', e: '🌸', max: 5,  base: 2, desc: '변이 확률 +10% /레벨', per: 0.1 },
  { id: 'money',   n: '두둑한 시작',   e: '💰', max: 5,  base: 1, desc: '환생 시작 돈 +20,000 /레벨', per: 20000 },
  { id: 'plots',   n: '넓은 땅',       e: '🟫', max: 6,  base: 2, desc: '환생 시작 밭 +2 /레벨', per: 2 },
  { id: 'seed',    n: '씨앗 주머니',   e: '🎒', max: 4,  base: 2, desc: '환생 시작 시 비싼 씨앗을 선물', per: 1 },
  { id: 'weed',    n: '깨끗한 흙',     e: '🌿', max: 3,  base: 2, desc: '잡초가 덜 자라요 (-25% /레벨)', per: 0.25 },
  { id: 'rep',     n: '단골 손님',     e: '🤝', max: 5,  base: 2, desc: '평판 획득 +20% /레벨', per: 0.2 },
  { id: 'petxp',   n: '다정한 손길',   e: '🐾', max: 5,  base: 2, desc: '펫 경험치 +20% /레벨', per: 0.2 },
  { id: 'stock',   n: '넉넉한 창고',   e: '📦', max: 5,  base: 3, desc: '씨앗 재고 +15% /레벨', per: 0.15 },
  { id: 'rain',    n: '비의 축복',     e: '🌧️', max: 3,  base: 3, desc: '날씨 이벤트가 더 오래 지속 (+20% /레벨)', per: 0.2 },
  { id: 'scythe',  n: '큰 낫',         e: '🪓', max: 3,  base: 4, desc: '작물을 탭하면 주변 밭도 함께 수확 (레벨당 +1칸)', per: 1 },
  { id: 'luck',    n: '행운의 클로버', e: '🍀', max: 5,  base: 3, desc: '황금·무지개 확률 +25% /레벨', per: 0.25 },
  { id: 'fertile', n: '기름진 땅',     e: '🌾', max: 4,  base: 4, desc: '재수확 작물 성장 +15% /레벨', per: 0.15 },
  { id: 'sprout',  n: '새싹의 마음',   e: '✨', max: 5,  base: 5, desc: '환생 때 새싹을 +1 더 얻어요 /레벨', per: 1 },
  { id: 'offline', n: '밤새 자라는 밭', e: '🌙', max: 3,  base: 5, desc: '접속하지 않은 동안 성장 +% (레벨당 +10분치)', per: 600 }
];
const TREE_MAP = {}; TREE.forEach(t => { TREE_MAP[t.id] = t; });
const treeLv = id => (S.tree[id] | 0);
const treeVal = id => treeLv(id) * TREE_MAP[id].per;
const treeCost = id => TREE_MAP[id].base * (treeLv(id) + 1);

GROW_MULS.push((i, pl) => 1 + treeVal('grow') + (pl && pl.rg2 ? treeVal('fertile') : 0));
SELL_MULS.push(() => 1 + treeVal('sell'));
MUT_HOOKS.push((pl, list) => {
  const l = treeVal('luck');
  if (l > 0 && Math.random() < (GOLD_MUT.p * l) && !list.includes(GOLD_MUT)) list.push(GOLD_MUT);
  const m = treeVal('mut');
  if (m > 0) Object.keys(pl.f || {}).forEach(id => { const w = Object.values(WEATHERS).find(x => x.mut && x.mut.id === id); if (w && !list.includes(w.mut) && Math.random() < w.mut.p * m) list.push(w.mut); });
});
const lifeEarned = () => Math.max(0, S.earned - S.earnedAtRebirth);
function sproutsFor(life) { return Math.max(1, Math.min(60, Math.floor(Math.sqrt(life / 1e7)))) + treeVal('sprout'); }

// ---------- 환생 보상 ----------
const _doRebirth1 = doRebirth;
doRebirth = function () {
  if (!canRebirth()) return false;
  const gain = sproutsFor(lifeEarned());
  const ok = _doRebirth1();
  if (!ok) return false;
  S.bestLife = Math.max(S.bestLife, lifeEarned());
  S.earnedAtRebirth = S.earned;
  S.sprouts += gain;
  // 환생 시작 보너스
  S.money += 20000 * treeLv('money');
  S.unlocked = Math.min(MAXPL, S.unlocked + 2 * treeLv('plots'));
  const lvS = treeLv('seed');
  if (lvS > 0) {
    const pool = CROPS.filter(c => c.rank >= 6 && c.rank < 6 + lvS * 5);
    for (let k = 0; k < 2 + lvS; k++) { const c = pick(pool); S.seeds[c.id] = (S.seeds[c.id] | 0) + 1; }
  }
  refreshTiles(false); persist(); refreshBar();
  SBX.toast('🌱 새싹 +' + gain + ' (총 ' + S.sprouts + ')', '#86efac');
  return true;
};
// 날씨 지속시간 / 잡초 / 평판 / 펫 경험치 / 재고 보정
const _setWeather2 = setWeather;
setWeather = function (t, ms) { _setWeather2(t, t === 'clear' ? ms : Math.floor(ms * (1 + treeVal('rain')))); };
const _addPetXp0 = addPetXp;
addPetXp = function (id, n) { _addPetXp0(id, Math.max(1, Math.round(n * (1 + treeVal('petxp'))))); };
const _restock1 = restock;
restock = function () { _restock1(); const k = treeVal('stock'); if (k > 0) CROPS.forEach(c => { if (S.stock[c.id] > 0) S.stock[c.id] = Math.ceil(S.stock[c.id] * (1 + k)); }); };
const _spawnWeed0 = spawnWeed;
spawnWeed = function () { if (Math.random() < treeVal('weed')) return; _spawnWeed0(); };
const _fulfill0 = fulfillOrder;
fulfillOrder = function (k) { const r0 = S.rep; const ok = _fulfill0(k); if (ok && treeVal('rep') > 0) S.rep += Math.floor((S.rep - r0) * treeVal('rep')); return ok; };
// 큰 낫: 수확 시 주변 밭도 함께 거둔다
const _tap1 = tap;
tap = function (i) {
  const pl = S.plots[i];
  const ripe = pl && prog(pl) >= 1 && !PEST.crows.some(c => c.i === i && c.state !== 'leave');
  _tap1(i);
  const r = treeLv('scythe');
  if (ripe && r > 0) {
    const col = i % COLS, row = Math.floor(i / COLS);
    let n = 0;
    for (let dc = -r; dc <= r; dc++) for (let dr = -r; dr <= r; dr++) {
      const c = col + dc, rr = row + dr;
      if (c < 0 || c >= COLS || rr < 0 || rr >= MAXPL / COLS || (dc === 0 && dr === 0)) continue;
      const j = rr * COLS + c;
      if (j < S.unlocked && S.plots[j] && prog(S.plots[j]) >= 1 && harvest(j)) n++;
    }
    if (n) { SBX.toast('🪓 큰 낫으로 ' + n + '개 더 수확!', '#fdba74'); persist(); refreshBar(); }
  }
};
// 밤새 자라는 밭: 접속했을 때 오프라인 시간만큼 성장 보정
START_HOOKS.push(function () {
  const lv = treeLv('offline');
  if (lv > 0) S.plots.forEach(pl => { if (pl && prog(pl) < 1) pl.t0 -= 600 * lv * 1000; });
});

// ---------- 패널 ----------
PANEL_EXT.tree = function () {
  UI.cur = 'tree'; UI.panel.style.display = 'flex';
  let h = head('🌳 환생 나무 <small style="opacity:.7">🌱 새싹 ' + S.sprouts + '</small>');
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:6px">환생하면 이번 생에 번 돈에 따라 새싹을 얻어요. (이번 생 ' + SBX.fmt(lifeEarned()) + ' → 새싹 ' + sproutsFor(lifeEarned()) + ')</div>';
  h += TREE.map(t => {
    const lv = treeLv(t.id), full = lv >= t.max, c = treeCost(t.id);
    return `<div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0"><span>${t.e} <b>${t.n}</b> <small>Lv.${lv}/${t.max}</small><br><small style="opacity:.75">${t.desc}</small></span>` +
      (full ? '<small>MAX</small>' : `<button class="btn ${S.sprouts >= c ? 'g' : ''}" data-tr="${t.id}" ${S.sprouts < c ? 'disabled' : ''}>🌱 ${c}</button>`) + '</div>';
  }).join('');
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => {
    const id = b.dataset.tr, c = treeCost(id);
    if (S.sprouts < c || treeLv(id) >= TREE_MAP[id].max) return;
    S.sprouts -= c; S.tree[id] = treeLv(id) + 1; Snd.hatch(); persist(); PANEL_EXT.tree();
  });
};
/* ============================================================
   이웃 주민과 이야기: 봄 할아버지 / 꼬마 미나 / 요리사 루미
   각 주민은 8장의 이야기를 가지고 있고, 목표를 달성하면 보상을 줘요.
   진행도는 수락한 시점의 카운터와 현재 카운터의 차이로 계산한다.
   ============================================================ */
extendDefault({ npc: {}, mutHarv: 0 });
SAVE_FIX.push(s => { if (!s.npc || typeof s.npc !== 'object' || Array.isArray(s.npc)) s.npc = {}; s.mutHarv = s.mutHarv | 0; });
HARVEST_HOOKS.push((i, c, m) => { if (m.k > 1) S.mutHarv++; });

// 목표 종류 → 현재 카운터
const GOAL_COUNTER = {
  harvest: () => S.harvested, plant: () => S.planted, earn: () => S.earned, mut: () => S.mutHarv,
  weed: () => S.pestStat.weeds, bug: () => S.pestStat.bugs, crow: () => S.pestStat.crows,
  order: () => S.orderDone, feed: () => S.petFeeds, sold: () => S.marketSold, season: () => S.seasonHarv,
  rebirth: () => S.rebirth, decor: () => S.decor.length, pets: () => S.pets.length, cook: () => S.cooked | 0, fish: () => S.fishCaught | 0
};
const GOAL_ABS = { rebirth: 1, decor: 1, pets: 1 };       // 누적이 아니라 현재 값 기준
const GOAL_TEXT = {
  harvest: n => '작물 ' + n + '개 수확하기', plant: n => '작물 ' + n + '번 심기', earn: n => '판매로 ' + SBX.fmt(n) + ' 벌기', mut: n => '변이 작물 ' + n + '개 수확하기',
  weed: n => '잡초 ' + n + '개 뽑기', bug: n => '벌레 ' + n + '마리 잡기', crow: n => '까마귀 ' + n + '마리 쫓기', order: n => '배달 주문 ' + n + '건 완료하기',
  feed: n => '펫에게 먹이 ' + n + '번 주기', sold: n => '시세 판매로 작물 ' + n + '개 팔기', season: n => '제철 작물 ' + n + '개 수확하기',
  rebirth: n => '환생 ' + n + '회 달성하기', decor: n => '장식 ' + n + '개 설치하기', pets: n => '펫 ' + n + '마리 모으기', cook: n => '요리 ' + n + '번 만들기', fish: n => '물고기 ' + n + '마리 낚기'
};
const NPCS = [
  {
    id: 'bom', n: '봄 할아버지', e: '👴', pos: [-15.5, 9], hat: 0xc8a050, body: 0x4a7a3a,
    ch: [
      { t: '첫 인사', say: ['어서 오렴, 새 농부야. 이 정원은 내가 평생 가꿔 온 곳이란다.', '우선 씨앗부터 심어 보렴. 땅은 정직하거든.'], goal: ['plant', 10], reward: { money: 300 }, done: '허허, 손이 빠르구나!' },
      { t: '첫 수확', say: ['심었으면 거둬야지. 다 익은 작물을 탭해 보렴.', '당근은 20초면 충분하단다.'], goal: ['harvest', 15], reward: { money: 900, seed: ['straw', 3] }, done: '보기 좋은 열매로구나.' },
      { t: '잡초 뽑기', say: ['땅이 비어 있으면 잡초가 올라와.', '잡초를 뽑으면 가끔 씨앗이 나오기도 한단다.'], goal: ['weed', 5], reward: { money: 2500 }, done: '깨끗해졌구나!' },
      { t: '벌레 퇴치', say: ['벌레가 붙으면 작물이 더디게 자라.', '보이는 즉시 잡아 주렴.'], goal: ['bug', 5], reward: { money: 6000, seed: ['blue', 2] }, done: '꼼꼼하구나.' },
      { t: '까마귀와의 전쟁', say: ['다 익은 작물을 오래 두면 까마귀가 온단다.', '허수아비를 세우거나 직접 쫓아내 보렴.'], goal: ['crow', 3], reward: { money: 30000 }, done: '까마귀가 혼쭐났겠구나!' },
      { t: '제철의 맛', say: ['작물은 제철에 먹는 게 최고지.', '표지판의 계절을 보고 맞는 작물을 심어 보렴.'], goal: ['season', 40], reward: { money: 150000, seed: ['peach', 2] }, done: '제철 작물은 달라도 다르지?' },
      { t: '정원을 꾸미자', say: ['밭만 있다고 정원은 아니란다.', '장식을 몇 개 놓아 보렴. 보너스도 받고 예쁘기도 하지.'], goal: ['decor', 4], reward: { money: 800000 }, done: '이제야 정원 같구나!' },
      { t: '마지막 가르침', say: ['이제 내가 가르칠 건 더 없구나.', '한 번 모든 걸 내려놓고 새로 시작해 보렴. 그게 환생이란다.'], goal: ['rebirth', 1], reward: { money: 5000000, sprouts: 3 }, done: '훌륭한 농부가 됐구나. 정원을 부탁한다.' }
    ]
  },
  {
    id: 'mina', n: '꼬마 미나', e: '👧', pos: [15.5, 9], hat: 0xff7aa0, body: 0xffd04a,
    ch: [
      { t: '펫이 갖고 싶어요', say: ['안녕! 나는 미나야. 동물 친구가 갖고 싶어.', '알을 하나 부화시켜 줄래?'], goal: ['pets', 1], reward: { money: 1500 }, done: '와아, 귀여워!' },
      { t: '맛있는 거 주기', say: ['펫도 배고프대. 작물을 먹여 주자!', '먹이를 주면 레벨이 올라가.'], goal: ['feed', 5], reward: { money: 5000 }, done: '냠냠 잘 먹는다!' },
      { t: '친구가 더 많았으면', say: ['세 마리는 있어야 심심하지 않아.'], goal: ['pets', 3], reward: { money: 25000, seed: ['cherry', 2] }, done: '이제 외롭지 않겠다!' },
      { t: '시장 구경', say: ['시장에 가면 주문이 있대.', '배달을 해 보자!'], goal: ['order', 3], reward: { money: 80000 }, done: '배달 원정대 최고!' },
      { t: '무지개를 찾아서', say: ['변이 작물은 반짝반짝 예쁘대.', '몇 개만 모아 줄래?'], goal: ['mut', 10], reward: { money: 400000 }, done: '반짝반짝 예뻐!' },
      { t: '펫 대장', say: ['펫이 여섯 마리면 대장 아니야?'], goal: ['pets', 6], reward: { money: 2000000, seed: ['pine', 2] }, done: '펫 대장 만세!' },
      { t: '요리 대회', say: ['루미 언니랑 요리 대회에 나가고 싶어.', '요리를 다섯 번 만들어 줘!'], goal: ['cook', 5], reward: { money: 6000000 }, done: '우승이야!' },
      { t: '약속', say: ['펫들이랑 영원히 같이 있을 거지?', '환생해도 우리는 함께야!'], goal: ['rebirth', 2], reward: { money: 20000000, sprouts: 5 }, done: '약속이야, 꼭!' }
    ]
  },
  {
    id: 'lumi', n: '요리사 루미', e: '👩‍🍳', pos: [-15.5, -9.5], hat: 0xffffff, body: 0xe85a5a,
    ch: [
      { t: '재료 모으기', say: ['안녕하세요, 루미예요. 정원 재료로 요리하는 게 꿈이에요.', '재료가 되도록 작물을 모아 주세요.'], goal: ['harvest', 40], reward: { money: 2000 }, done: '싱싱한 재료네요!' },
      { t: '첫 요리', say: ['요리 메뉴에서 레시피를 골라 만들어 보세요.', '두 가지 이상 재료가 필요해요.'], goal: ['cook', 1], reward: { money: 8000 }, done: '맛있어요!' },
      { t: '손맛', say: ['요리는 반복이 중요해요. 열 번 만들어 봐요.'], goal: ['cook', 10], reward: { money: 60000, seed: ['lemon', 2] }, done: '손맛이 늘었어요!' },
      { t: '낚시도 좋아요', say: ['연못에서 잡은 물고기도 훌륭한 재료예요.'], goal: ['fish', 5], reward: { money: 250000 }, done: '싱싱한 생선이네요!' },
      { t: '시장의 단골', say: ['요리는 팔아야 제맛이죠.', '시장 주문을 열 건 처리해 봐요.'], goal: ['order', 10], reward: { money: 1200000 }, done: '단골이 늘었어요!' },
      { t: '미식가의 입맛', say: ['변이 작물로 만든 요리는 값이 두 배예요.', '변이 작물을 모아 주세요.'], goal: ['mut', 40], reward: { money: 5000000, seed: ['mango', 2] }, done: '이건 예술이에요!' },
      { t: '요리 스무 번', say: ['이제 거의 일류 요리사네요.'], goal: ['cook', 30], reward: { money: 30000000 }, done: '일류 요리사 인정!' },
      { t: '별 세 개', say: ['미슐랭 별 세 개가 목표예요.', '마지막으로 요리 오십 번만 부탁해요!'], goal: ['cook', 50], reward: { money: 100000000, sprouts: 5 }, done: '별 세 개! 고마워요!' }
    ]
  }
];
const NPC_MAP = {}; NPCS.forEach(n => { NPC_MAP[n.id] = n; });
const npcState = id => { if (!S.npc[id]) S.npc[id] = { ch: 0, base: null }; return S.npc[id]; };
function npcCounter(g) { return GOAL_COUNTER[g[0]](); }
function npcProgress(id) {
  const st = npcState(id), d = NPC_MAP[id], ch = d.ch[st.ch];
  if (!ch || st.base === null) return 0;
  const cur = npcCounter(ch.goal);
  return Math.max(0, Math.min(ch.goal[1], GOAL_ABS[ch.goal[0]] ? cur : cur - st.base));
}
function npcReady(id) { const d = NPC_MAP[id], st = npcState(id), ch = d.ch[st.ch]; return !!ch && st.base !== null && npcProgress(id) >= ch.goal[1]; }
function npcStart(id) { const st = npcState(id), ch = NPC_MAP[id].ch[st.ch]; if (!ch || st.base !== null) return; st.base = GOAL_ABS[ch.goal[0]] ? 0 : npcCounter(ch.goal); persist(); }
function npcClaim(id) {
  const st = npcState(id), d = NPC_MAP[id], ch = d.ch[st.ch];
  if (!npcReady(id)) return false;
  const r = ch.reward;
  if (r.money) S.money += r.money * (1 + 0.5 * S.rebirth);
  if (r.seed) S.seeds[r.seed[0]] = (S.seeds[r.seed[0]] | 0) + r.seed[1];
  if (r.sprouts) S.sprouts += r.sprouts;
  st.ch++; st.base = null; S.npcDone = (S.npcDone | 0) + 1;
  Snd.hatch(); persist(); refreshBar();
  return true;
}

// ---------- 메시 ----------
const npcMeshes = {};
function buildNpc(d) {
  const g = new T.Group();
  const body = new T.Mesh(new T.CylinderGeometry(0.32, 0.42, 1.1, 8), new T.MeshLambertMaterial({ color: d.body })); body.position.y = 0.65; g.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), new T.MeshLambertMaterial({ color: 0xf2cba0 })); head.position.y = 1.45; g.add(head);
  const hat = new T.Mesh(new T.CylinderGeometry(0.25, 0.38, 0.22, 10), new T.MeshLambertMaterial({ color: d.hat })); hat.position.y = 1.78; g.add(hat);
  const mark = emojiSprite('❗'); mark.position.y = 2.7; mark.scale.set(1, 1, 1); g.add(mark); g.userData.mark = mark;
  g.userData.npc = d.id;
  g.traverse(o => { if (o.isMesh) o.userData.npc = d.id; });
  return g;
}
START_HOOKS.push(function () {
  NPCS.forEach(d => { const g = buildNpc(d); g.position.set(d.pos[0], 0, d.pos[1]); g.rotation.y = d.pos[0] < 0 ? 0.8 : -0.8; scene.add(g); npcMeshes[d.id] = g; npcState(d.id); });
});
TICK_HOOKS.push(function (dt) {
  const t = performance.now() / 500;
  NPCS.forEach((d, k) => {
    const g = npcMeshes[d.id]; if (!g) return;
    const st = npcState(d.id), ch = d.ch[st.ch];
    const m = g.userData.mark;
    m.visible = !!ch;                                      // 이야기가 남아 있으면 표시
    m.position.y = 2.7 + Math.sin(t + k) * 0.12;
    m.material.color.setHex(npcReady(d.id) ? 0xffff66 : st.base === null ? 0xffffff : 0x9a9a9a);
    g.children[0].scale.y = 1 + Math.sin(t * 0.7 + k) * 0.02;
  });
});
// 탭하면 대화
TAP_HOOKS.push(function (ray) {
  const objs = []; Object.values(npcMeshes).forEach(g => g.traverse(o => { if (o.isMesh || o.isSprite) objs.push(o); }));
  const hit = ray.intersectObjects(objs, false)[0];
  if (!hit) return false;
  let o = hit.object; while (o && !o.userData.npc && o.parent) o = o.parent;
  const id = o && (o.userData.npc || (o.parent && o.parent.userData.npc));
  if (!id) return false;
  openNpc(id); return true;
});

// ---------- 대화 패널 ----------
function openNpc(id) {
  UI.cur = 'npc'; UI.panel.style.display = 'flex';
  const d = NPC_MAP[id], st = npcState(id), ch = d.ch[st.ch];
  let h = head(d.e + ' ' + d.n + ' <small style="opacity:.7">(' + Math.min(st.ch, d.ch.length) + ' / ' + d.ch.length + ')</small>');
  if (!ch) {
    h += '<div style="margin:10px 0;line-height:1.7">“이야기를 모두 들려주었어. 고마워, 정말로!”</div>';
  } else if (st.base === null) {
    h += '<div style="font-size:16px;font-weight:900;margin:6px 0">📖 ' + ch.t + '</div>' + ch.say.map(s => '<p style="margin:8px 0;line-height:1.7">“' + s + '”</p>').join('') +
      '<div style="margin:8px 0;padding:8px;background:#ffffff12;border-radius:8px;font-size:13px">🎯 목표: ' + GOAL_TEXT[ch.goal[0]](ch.goal[1]) + '<br>🎁 보상: ' + rewardText(ch.reward) + '</div><button class="btn g" id="npAcc">✅ 수락하기</button>';
  } else if (npcReady(id)) {
    h += '<div style="font-size:16px;font-weight:900;margin:6px 0">📖 ' + ch.t + '</div><p style="margin:8px 0;line-height:1.7">“' + ch.done + '”</p><div style="margin:8px 0;font-size:13px">🎁 ' + rewardText(ch.reward) + '</div><button class="btn g" id="npClaim">🎁 보상 받기</button>';
  } else {
    const p = npcProgress(id), n = ch.goal[1];
    h += '<div style="font-size:16px;font-weight:900;margin:6px 0">📖 ' + ch.t + '</div><div style="margin:8px 0">🎯 ' + GOAL_TEXT[ch.goal[0]](n) + '</div><div style="height:10px;background:#0006;border-radius:6px"><div style="height:10px;width:' + Math.floor(p / n * 100) + '%;background:#f59e0b;border-radius:6px"></div></div><div style="font-size:12px;opacity:.8;margin-top:4px">' + SBX.fmt(p) + ' / ' + SBX.fmt(n) + '</div>';
  }
  UI.box.innerHTML = h; bindX();
  const a = document.getElementById('npAcc'); if (a) a.onclick = () => { npcStart(id); openNpc(id); };
  const c = document.getElementById('npClaim'); if (c) c.onclick = () => { if (npcClaim(id)) { SBX.banner(d.e + ' 이야기 완료!<br><small style="font-size:14px">' + ch.t + '</small>', 2400); } openNpc(id); };
}
function rewardText(r) {
  const a = [];
  if (r.money) a.push('💰 ' + SBX.fmt(r.money * (1 + 0.5 * S.rebirth)));
  if (r.seed) a.push(CMAP[r.seed[0]].e + ' ' + CMAP[r.seed[0]].n + ' 씨앗 ×' + r.seed[1]);
  if (r.sprouts) a.push('🌱 새싹 ' + r.sprouts);
  return a.join(' · ');
}
PANEL_EXT.npc = function () {
  UI.cur = 'npc'; UI.panel.style.display = 'flex';
  let h = head('👥 이웃 주민');
  h += NPCS.map(d => { const st = npcState(d.id), ch = d.ch[st.ch]; return `<button class="btn" data-np="${d.id}" style="display:block;width:100%;margin:6px 0;padding:10px;text-align:left">${d.e} <b>${d.n}</b> <small>(${Math.min(st.ch, d.ch.length)}/${d.ch.length})</small><br><small style="opacity:.8">${ch ? (npcReady(d.id) ? '🎁 보상을 받을 수 있어요!' : st.base === null ? '❗ 새 이야기' : '진행 중: ' + ch.t) : '완료!'}</small></button>`; }).join('');
  h += '<div style="font-size:12px;opacity:.7">정원 가장자리에 서 있는 주민을 직접 탭해도 돼요.</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-np]').forEach(b => b.onclick = () => { openNpc(b.dataset.np); const x = document.getElementById('pX'); if (x) x.onclick = () => openPanel('npc'); });
};
/* ============================================================
   요리: 가방의 작물을 재료로 써서 값비싼 요리를 만들어요
   요리는 가방에 들어가고, 가치 = 재료 가치 합 × 배수 × (1 + 숙련도)
   ============================================================ */
extendDefault({ cooked: 0, recipes: {}, dishBest: 0 });
SAVE_FIX.push(s => { if (!s.recipes || typeof s.recipes !== 'object' || Array.isArray(s.recipes)) s.recipes = {}; s.cooked = s.cooked | 0; s.dishBest = +s.dishBest || 0; });

// need: [재료 id, 개수]. 'fish' = 물고기 아무거나
const RECIPES = [
  { id: 'carrotsal', n: '당근 샐러드',     e: '🥗', need: [['carrot', 2], ['lettuce', 1]], mul: 2.0, unlock: 0 },
  { id: 'strawjam',  n: '딸기잼',          e: '🍯', need: [['straw', 3]], mul: 2.2, unlock: 0 },
  { id: 'smoothie',  n: '베리 스무디',     e: '🥤', need: [['straw', 2], ['blue', 2]], mul: 2.3, unlock: 1 },
  { id: 'tomsoup',   n: '토마토 수프',     e: '🍲', need: [['tomato', 2], ['onion', 1]], mul: 2.2, unlock: 2 },
  { id: 'chowder',   n: '옥수수 차우더',   e: '🥣', need: [['corn', 2], ['potato', 1]], mul: 2.2, unlock: 3 },
  { id: 'pumppie',   n: '호박 파이',       e: '🥧', need: [['pump', 2], ['peanut', 1]], mul: 2.4, unlock: 4 },
  { id: 'friedpot',  n: '감자튀김',        e: '🍟', need: [['potato', 3], ['garlic', 1]], mul: 2.1, unlock: 4 },
  { id: 'ratatouille', n: '라따뚜이',      e: '🍛', need: [['eggplant', 1], ['tomato', 1], ['cucumber', 1], ['onion', 1]], mul: 2.8, unlock: 5 },
  { id: 'melonsorb', n: '수박 셔벗',       e: '🍧', need: [['melon', 2], ['lemon', 1]], mul: 2.5, unlock: 6 },
  { id: 'applepie',  n: '애플 파이',       e: '🥧', need: [['apple', 2], ['cherry', 1]], mul: 2.6, unlock: 7 },
  { id: 'lemonade',  n: '레모네이드',      e: '🍹', need: [['lemon', 2], ['straw', 2]], mul: 2.4, unlock: 7 },
  { id: 'peachtart', n: '복숭아 타르트',   e: '🍰', need: [['peach', 2], ['blue', 1]], mul: 2.6, unlock: 8 },
  { id: 'citrus',    n: '시트러스 샐러드', e: '🥗', need: [['orange', 1], ['lemon', 1], ['kiwi', 1]], mul: 2.8, unlock: 9 },
  { id: 'cocotea',   n: '코코넛 밀크티',   e: '🧋', need: [['coco', 1], ['tea', 1]], mul: 2.7, unlock: 10 },
  { id: 'mangosmo',  n: '망고 빙수',       e: '🍨', need: [['mango', 2], ['coco', 1]], mul: 2.9, unlock: 11 },
  { id: 'cacaocake', n: '초콜릿 케이크',   e: '🎂', need: [['cacao', 1], ['straw', 2], ['corn', 1]], mul: 3.0, unlock: 12 },
  { id: 'riceball',  n: '주먹밥',          e: '🍙', need: [['rice', 2], ['pea', 1]], mul: 2.6, unlock: 12 },
  { id: 'sushi',     n: '생선 초밥',       e: '🍣', need: [['rice', 1], ['fish', 2]], mul: 3.2, unlock: 13 },
  { id: 'grilled',   n: '생선구이',        e: '🐟', need: [['fish', 2], ['lemon', 1], ['garlic', 1]], mul: 3.0, unlock: 13 },
  { id: 'fishsoup',  n: '매운탕',          e: '🍜', need: [['fish', 3], ['pepper', 1], ['onion', 1]], mul: 3.3, unlock: 15 },
  { id: 'grapewine', n: '포도주',          e: '🍷', need: [['grape', 3]], mul: 3.0, unlock: 16 },
  { id: 'ginger',    n: '생강차',          e: '🍵', need: [['ginger', 2], ['orange', 1]], mul: 2.8, unlock: 17 },
  { id: 'coffeecake', n: '커피 케이크',    e: '☕', need: [['coffee', 2], ['cacao', 1]], mul: 3.1, unlock: 18 },
  { id: 'lotustea',  n: '연꽃차',          e: '🫖', need: [['lotus', 1], ['tea', 2]], mul: 3.0, unlock: 20 },
  { id: 'sakuramochi', n: '벚꽃 떡',       e: '🍡', need: [['sakura', 1], ['rice', 2]], mul: 3.2, unlock: 22 },
  { id: 'mushpasta', n: '버섯 파스타',     e: '🍝', need: [['mush', 2], ['garlic', 2], ['olive', 1]], mul: 3.2, unlock: 24 },
  { id: 'fairypie',  n: '요정 파이',       e: '🥮', need: [['mush', 1], ['clover', 1], ['sunflow', 1]], mul: 3.5, unlock: 28 },
  { id: 'dragonstew', n: '용과 스튜',      e: '🥘', need: [['dragon', 2], ['pepper', 1], ['ember', 1]], mul: 3.6, unlock: 32 },
  { id: 'stardessert', n: '별빛 디저트',   e: '🧁', need: [['starf', 1], ['moonf', 1], ['crystal', 1]], mul: 4.0, unlock: 38 },
  { id: 'feast',     n: '정원 대연회',     e: '🍽️', need: [['godf', 1], ['worldleaf', 1], ['galaxy', 1], ['sugar', 1]], mul: 5.0, unlock: 45 }
];
const RECIPE_MAP = {}; RECIPES.forEach(r => { RECIPE_MAP[r.id] = r; });
let cookCd = 0;
const recipeLv = id => Math.min(5, Math.floor((S.recipes[id] | 0) / 10));       // 10번마다 +5%
function matches(f, id) { return id === 'fish' ? (f.id || '').indexOf('fish:') === 0 : f.id === id; }
function canCook(r) { return r.need.every(([id, n]) => S.bag.filter(f => matches(f, id)).length >= n); }
function recipeUnlocked(r) { return S.cooked >= r.unlock; }
function cook(id) {
  const r = RECIPE_MAP[id];
  if (!r || !recipeUnlocked(r)) return null;
  if (cookCd > 0) { SBX.toast('🍳 아직 조리 중이에요 (' + Math.ceil(cookCd) + '초)'); return null; }
  if (!canCook(r)) { SBX.toast('재료가 부족해요'); Snd.no(); return null; }
  let total = 0;
  r.need.forEach(([nid, n]) => {
    for (let k = 0; k < n; k++) {
      // 가치가 가장 낮은 재료부터 사용
      let bi = -1;
      S.bag.forEach((f, i) => { if (matches(f, nid) && (bi < 0 || f.v < S.bag[bi].v)) bi = i; });
      total += S.bag[bi].v; S.bag.splice(bi, 1);
    }
  });
  const v = Math.floor(total * r.mul * (1 + 0.05 * recipeLv(id)));
  S.bag.push({ n: r.n, e: r.e, v, id: 'dish:' + r.id });
  S.cooked++; S.recipes[id] = (S.recipes[id] | 0) + 1; S.dishBest = Math.max(S.dishBest, v);
  cookCd = 3;
  Snd.sell(); persist(); refreshBar();
  return { r, v };
}
TICK_HOOKS.push(dt => { cookCd = Math.max(0, cookCd - dt); });

PANEL_EXT.cook = function () {
  UI.cur = 'cook'; UI.panel.style.display = 'flex';
  const open = RECIPES.filter(recipeUnlocked).length;
  let h = head('🍳 요리 <small style="opacity:.7">레시피 ' + open + ' / ' + RECIPES.length + ' · 만든 요리 ' + S.cooked + '</small>');
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:6px">요리를 만들 때마다 새 레시피가 열려요. 같은 요리를 10번 만들면 +5% (최대 +25%)</div>';
  h += RECIPES.map(r => {
    if (!recipeUnlocked(r)) return r.unlock <= S.cooked + 3 ? `<div style="margin:6px 0;opacity:.45">🔒 <b>???</b> <small>(요리 ${r.unlock}번 만들면 해금)</small></div>` : '';
    const ok = canCook(r), lv = recipeLv(r.id);
    const need = r.need.map(([id, n]) => { const nm = ingredientName(id); const have = S.bag.filter(f => matches(f, id)).length; return `<span style="color:${have >= n ? '#86efac' : '#fca5a5'}">${nm} ${have}/${n}</span>`; }).join(' · ');
    return `<div style="margin:7px 0;padding:7px;background:#ffffff10;border-radius:8px"><div style="display:flex;justify-content:space-between;align-items:center"><span>${r.e} <b>${r.n}</b> <small>×${r.mul}${lv ? ' +' + lv * 5 + '%' : ''} · ${S.recipes[r.id] | 0}회</small></span><button class="btn ${ok ? 'g' : ''}" data-ck="${r.id}" ${ok ? '' : 'disabled'} style="padding:4px 10px">만들기</button></div><div style="font-size:12px;margin-top:3px">${need}</div></div>`;
  }).join('');
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => {
    const r = cook(b.dataset.ck);
    if (r) SBX.toast(r.r.e + ' ' + r.r.n + ' 완성! 가치 ' + SBX.fmt(r.v), '#fde047');
    PANEL_EXT.cook();
  });
};
/* ============================================================
   낚시터: 정원 옆 연못에서 낚시를 해요
   - 찌를 던지고 → 입질(❗)이 오면 → 타이밍 맞춰 탭
   - 물고기 24종 / 도감 / 낚싯대 6단계 / 미끼 3종
   - 잡은 물고기는 가방에 들어가고, 요리 재료나 판매에 쓸 수 있어요
   ============================================================ */
extendDefault({ fishCaught: 0, fishDex: {}, fishBig: {}, rod: 0, bait: { worm: 5, corn: 0, gold: 0 }, fishStreak: 0, fishBestStreak: 0 });
SAVE_FIX.push(s => {
  s.fishCaught = s.fishCaught | 0;
  if (!s.fishDex || typeof s.fishDex !== 'object' || Array.isArray(s.fishDex)) s.fishDex = {};
  if (!s.fishBig || typeof s.fishBig !== 'object' || Array.isArray(s.fishBig)) s.fishBig = {};
  s.rod = Math.max(0, Math.min(5, s.rod | 0));
  if (!s.bait || typeof s.bait !== 'object') s.bait = { worm: 5, corn: 0, gold: 0 };
  ['worm', 'corn', 'gold'].forEach(k => { s.bait[k] = s.bait[k] | 0; });
  s.fishStreak = s.fishStreak | 0; s.fishBestStreak = s.fishBestStreak | 0;
});

// rar: 0 흔함 / 1 보통 / 2 희귀 / 3 전설.  v: 기본 판매가(무게 보정 전), w: [최소,최대] kg, time: 낮/밤 선호
const FISH = [
  { id: 'minnow',   n: '피라미',       e: '🐟', rar: 0, v: 40,        w: [0.05, 0.2],  time: 'any' },
  { id: 'crucian',  n: '붕어',         e: '🐟', rar: 0, v: 90,        w: [0.2, 1.2],   time: 'any' },
  { id: 'carp',     n: '잉어',         e: '🐠', rar: 0, v: 160,       w: [0.8, 6],     time: 'any' },
  { id: 'loach',    n: '미꾸라지',     e: '🪱', rar: 0, v: 70,        w: [0.03, 0.15], time: 'night' },
  { id: 'shrimp',   n: '새우',         e: '🦐', rar: 0, v: 120,       w: [0.02, 0.1],  time: 'any' },
  { id: 'frog',     n: '청개구리',     e: '🐸', rar: 0, v: 55,        w: [0.01, 0.05], time: 'day' },
  { id: 'catfish',  n: '메기',         e: '🐟', rar: 1, v: 520,       w: [1, 9],       time: 'night' },
  { id: 'trout',    n: '송어',         e: '🐟', rar: 1, v: 760,       w: [0.5, 4],     time: 'day' },
  { id: 'eel',      n: '뱀장어',       e: '🐍', rar: 1, v: 980,       w: [0.4, 3],     time: 'night' },
  { id: 'crab',     n: '민물게',       e: '🦀', rar: 1, v: 640,       w: [0.1, 0.6],   time: 'any' },
  { id: 'bass',     n: '배스',         e: '🐟', rar: 1, v: 880,       w: [0.8, 5],     time: 'day' },
  { id: 'turtle',   n: '자라',         e: '🐢', rar: 1, v: 1400,      w: [0.5, 3],     time: 'day' },
  { id: 'salmon',   n: '연어',         e: '🐟', rar: 2, v: 4200,      w: [2, 12],      time: 'day' },
  { id: 'pufferf',  n: '복어',         e: '🐡', rar: 2, v: 6100,      w: [0.3, 2],     time: 'any' },
  { id: 'octopus',  n: '문어',         e: '🐙', rar: 2, v: 7800,      w: [1, 8],       time: 'night' },
  { id: 'lobster',  n: '바닷가재',     e: '🦞', rar: 2, v: 9600,      w: [0.5, 4],     time: 'night' },
  { id: 'koi',      n: '비단잉어',     e: '🎏', rar: 2, v: 12000,     w: [1, 8],       time: 'day' },
  { id: 'squid',    n: '오징어',       e: '🦑', rar: 2, v: 5200,      w: [0.3, 3],     time: 'night' },
  { id: 'goldfish', n: '황금 물고기',  e: '🐠', rar: 3, v: 60000,     w: [0.5, 3],     time: 'day' },
  { id: 'whale',    n: '아기 고래',    e: '🐳', rar: 3, v: 140000,    w: [30, 90],     time: 'any' },
  { id: 'shark',    n: '꼬마 상어',    e: '🦈', rar: 3, v: 210000,    w: [8, 40],      time: 'night' },
  { id: 'mermaid',  n: '인어의 비늘',  e: '🧜', rar: 3, v: 480000,    w: [0.1, 0.1],   time: 'night' },
  { id: 'dragonf',  n: '용어',         e: '🐉', rar: 3, v: 1200000,   w: [20, 60],     time: 'any' },
  { id: 'starfish', n: '별가사리',     e: '⭐', rar: 3, v: 3500000,   w: [0.1, 0.5],   time: 'night' }
];
const FISH_MAP = {}; FISH.forEach(f => { FISH_MAP[f.id] = f; });
const RAR_NAME = ['흔함', '보통', '희귀', '전설'], RAR_COL = ['#cbd5e1', '#86efac', '#93c5fd', '#fde047'];

const RODS = [
  { n: '나무 낚싯대',    e: '🎣', cost: 0,         luck: 0,    window: 0.95, speed: 1.0 },
  { n: '대나무 낚싯대',  e: '🎋', cost: 5000,      luck: 0.08, window: 1.05, speed: 0.9 },
  { n: '강철 낚싯대',    e: '🔩', cost: 80000,     luck: 0.18, window: 1.15, speed: 0.8 },
  { n: '탄소 낚싯대',    e: '⚫', cost: 2000000,   luck: 0.32, window: 1.25, speed: 0.7 },
  { n: '크리스탈 낚싯대', e: '💎', cost: 90000000,  luck: 0.5,  window: 1.4,  speed: 0.6 },
  { n: '전설의 낚싯대',  e: '🔱', cost: 3000000000, luck: 0.8, window: 1.6,  speed: 0.5 }
];
const BAITS = {
  worm: { n: '지렁이', e: '🪱', cost: 200,    luck: 0,    bite: 1.0 },
  corn: { n: '옥수수 미끼', e: '🌽', cost: 1500,  luck: 0.15, bite: 0.8 },
  gold: { n: '황금 미끼', e: '✨', cost: 30000, luck: 0.6,  bite: 0.6 }
};

// 낚시 상태 (저장하지 않음)
const FS = { state: 'idle', t: 0, wait: 0, win: 0, bait: 'worm', fish: null, msg: '', pondPos: new T.Vector3(-19, 0, 2) };
const fishLuck = () => RODS[S.rod].luck + (S.bait ? 0 : 0) + (BAITS[FS.bait] ? BAITS[FS.bait].luck : 0) + (petFishLuck());
function petFishLuck() { try { return S.pets.indexOf('otter') >= 0 ? 0.25 : 0; } catch (e) { return 0; } }
function pickFish() {
  const night = dayFactor() < 0.35, lk = fishLuck();
  // 희귀도 가중치: 운이 오를수록 높은 등급 확률이 증가
  const rw = [60 - lk * 20, 30 + lk * 4, 8 + lk * 14, 1.2 + lk * 3.2].map(x => Math.max(0.2, x));
  let r = Math.random() * rw.reduce((a, b) => a + b, 0), rar = 0;
  for (let i = 0; i < 4; i++) { r -= rw[i]; if (r <= 0) { rar = i; break; } rar = i; }
  let pool = FISH.filter(f => f.rar === rar && (f.time === 'any' || (night ? f.time === 'night' : f.time === 'day')));
  if (!pool.length) pool = FISH.filter(f => f.rar === rar);
  return pool[Math.floor(Math.random() * pool.length)];
}
function fishWeight(f) { const t = Math.pow(Math.random(), 1.6); return Math.round((f.w[0] + (f.w[1] - f.w[0]) * t) * 100) / 100; }
function fishValue(f, w) {
  const mid = (f.w[0] + f.w[1]) / 2;
  const sc = f.w[0] === f.w[1] ? 1 : 0.6 + 0.8 * (w / Math.max(0.01, f.w[1]));
  void mid;
  return Math.max(1, Math.round(f.v * sc * (1 + 0.1 * S.rebirth)));
}
function castLine() {
  if (FS.state !== 'idle') return;
  const b = BAITS[FS.bait];
  if ((S.bait[FS.bait] | 0) <= 0) { FS.msg = '미끼가 없어요! 아래에서 구입하세요.'; Snd.no(); return; }
  if (S.bag.length >= bagCap()) { FS.msg = '가방이 가득 찼어요. 먼저 판매하세요.'; Snd.no(); return; }
  S.bait[FS.bait]--; FS.state = 'wait'; FS.t = 0;
  FS.wait = (1.5 + Math.random() * 3.5) * b.bite * RODS[S.rod].speed;
  FS.msg = '찌를 던졌어요… 🌊'; Snd.plant();
}
const bagCap = () => 480;     // 03_logic 은 500개를 넘으면 오래된 것부터 버리므로 여유를 둔다
function reelIn() {
  if (FS.state === 'wait') { FS.state = 'idle'; FS.msg = '너무 일찍 당겼어요… 놓쳤다!'; S.fishStreak = 0; Snd.no(); return; }
  if (FS.state !== 'bite') return;
  const f = pickFish(), w = fishWeight(f), v = fishValue(f, w);
  S.bag.push({ n: f.n + ' ' + w + 'kg', e: f.e, v, id: 'fish:' + f.id });
  S.fishCaught++; S.fishStreak++; S.fishBestStreak = Math.max(S.fishBestStreak, S.fishStreak);
  S.fishDex[f.id] = (S.fishDex[f.id] | 0) + 1;
  const newRec = w > (S.fishBig[f.id] || 0); if (newRec) S.fishBig[f.id] = w;
  FS.state = 'idle'; FS.fish = { f, w, v, newRec };
  FS.msg = f.e + ' ' + f.n + ' ' + w + 'kg 낚았다!' + (newRec ? ' (신기록!)' : '');
  (f.rar >= 2 ? Snd.hatch : Snd.harvest).call(Snd); persist(); refreshBar();
  if (f.rar === 3) SBX.banner('🎣 전설의 물고기!<br><small style="font-size:14px">' + f.n + ' ' + w + 'kg</small>', 2600);
}
TICK_HOOKS.push(dt => {
  if (FS.state === 'wait') { FS.t += dt; if (FS.t >= FS.wait) { FS.state = 'bite'; FS.t = 0; FS.win = RODS[S.rod].window; FS.msg = '❗ 입질이 왔어요! 지금 당기세요!'; Snd.tone(900, 0.1, 'square', 0.06); } }
  else if (FS.state === 'bite') { FS.t += dt; if (FS.t >= FS.win) { FS.state = 'idle'; FS.msg = '놓쳤어요… 물고기가 도망갔어요'; S.fishStreak = 0; } }
  if (UI.cur === 'fish') fishRefresh();
  // 연못 위 찌 애니메이션
  if (pond && pond.float) {
    pond.float.visible = FS.state !== 'idle';
    pond.float.position.y = 0.12 + (FS.state === 'bite' ? Math.sin(performance.now() / 40) * 0.1 : Math.sin(performance.now() / 400) * 0.03);
    pond.float.material.color.setHex(FS.state === 'bite' ? 0xff3030 : 0xffffff);
  }
});

// ---------- 연못 메시 ----------
let pond = null;
START_HOOKS.push(function () {
  const g = new T.Group();
  const water = new T.Mesh(new T.CircleGeometry(3.4, 28), new T.MeshLambertMaterial({ color: 0x3a98d8, transparent: true, opacity: 0.9 }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0.06; g.add(water);
  const rim = new T.Mesh(new T.RingGeometry(3.4, 3.9, 28), new T.MeshLambertMaterial({ color: 0x8a7a68 }));
  rim.rotation.x = -Math.PI / 2; rim.position.y = 0.07; g.add(rim);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, r = 3.7 + (i % 2) * 0.2;
    const st = new T.Mesh(new T.DodecahedronGeometry(0.35 + (i % 3) * 0.08), new T.MeshLambertMaterial({ color: 0x9a9a98 }));
    st.position.set(Math.cos(a) * r, 0.2, Math.sin(a) * r); g.add(st);
  }
  for (let i = 0; i < 4; i++) {                                    // 연잎
    const lp = new T.Mesh(new T.CircleGeometry(0.4, 10), new T.MeshLambertMaterial({ color: 0x3fa84a }));
    lp.rotation.x = -Math.PI / 2; lp.position.set(-1.5 + i * 1.0, 0.08, -1 + (i % 2) * 1.4); g.add(lp);
  }
  const fl = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff }));
  fl.position.set(0.4, 0.12, 0.4); g.add(fl);
  const sign = emojiSprite('🎣'); sign.position.set(0, 2.2, 4.4); g.add(sign);
  g.position.copy(FS.pondPos); g.userData.pond = true;
  g.traverse(o => { if (o.isMesh || o.isSprite) o.userData.pond = true; });
  scene.add(g); pond = { g, float: fl };
});
TAP_HOOKS.push(function (ray) {
  if (!pond) return false;
  const objs = []; pond.g.traverse(o => { if (o.isMesh || o.isSprite) objs.push(o); });
  if (!ray.intersectObjects(objs, false)[0]) return false;
  openFish(); return true;
});

// ---------- 패널 ----------
function openFish() { UI.cur = 'fish'; UI.panel.style.display = 'flex'; fishRender(); }
function fishRender() {
  const rod = RODS[S.rod], next = RODS[S.rod + 1];
  let h = head('🎣 낚시터 <small style="opacity:.7">낚은 수 ' + S.fishCaught + ' · 연속 ' + S.fishStreak + '</small>');
  h += '<div id="fsStage" style="text-align:center;padding:10px;background:#0b3a5c;border-radius:10px;margin-bottom:8px"><div id="fsMsg" style="font-size:15px;font-weight:900;min-height:22px"></div><div id="fsBar" style="height:8px;background:#0006;border-radius:6px;margin:8px 0"><div id="fsFill" style="height:8px;width:0;border-radius:6px;background:#f59e0b"></div></div><button class="btn g" id="fsGo" style="width:100%;padding:12px;font-size:18px"></button></div>';
  h += '<div style="font-size:13px;margin-bottom:6px">미끼 선택: ' + Object.keys(BAITS).map(k => '<button class="btn ' + (FS.bait === k ? 'o' : '') + '" data-bt="' + k + '" style="padding:4px 8px;margin:2px">' + BAITS[k].e + ' ' + BAITS[k].n + ' ×' + S.bait[k] + '</button>').join('') + '</div>';
  h += '<div style="font-size:13px;margin-bottom:6px">미끼 구입: ' + Object.keys(BAITS).map(k => '<button class="btn" data-by="' + k + '" style="padding:4px 8px;margin:2px">' + BAITS[k].e + ' ×10 · 💰' + SBX.fmt(BAITS[k].cost * 10) + '</button>').join('') + '</div>';
  h += '<div style="padding:8px;background:#ffffff10;border-radius:8px;font-size:13px;margin-bottom:6px">' + rod.e + ' <b>' + rod.n + '</b> (운 +' + Math.round(rod.luck * 100) + '%)' + (next ? ' <button class="btn" id="fsUp" style="padding:4px 8px">' + next.e + ' 업그레이드 💰' + SBX.fmt(next.cost) + '</button>' : ' <span style="opacity:.7">최고 단계!</span>') + '</div>';
  h += '<button class="btn" id="fsDex" style="width:100%;padding:8px">📖 물고기 도감 (' + Object.keys(S.fishDex).length + '/' + FISH.length + ')</button>';
  UI.box.innerHTML = h; bindX();
  document.getElementById('fsGo').onclick = () => { if (FS.state === 'idle') castLine(); else reelIn(); fishRefresh(); };
  UI.box.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => { FS.bait = b.dataset.bt; fishRender(); });
  UI.box.querySelectorAll('[data-by]').forEach(b => b.onclick = () => { const k = b.dataset.by, c = BAITS[k].cost * 10; if (S.money < c) { Snd.no(); return; } S.money -= c; S.bait[k] += 10; persist(); refreshBar(); fishRender(); });
  const up = document.getElementById('fsUp'); if (up) up.onclick = () => { if (S.money < next.cost) { Snd.no(); SBX.toast('돈이 부족해요'); return; } S.money -= next.cost; S.rod++; persist(); refreshBar(); fishRender(); };
  document.getElementById('fsDex').onclick = fishDex;
  fishRefresh();
}
function fishRefresh() {
  const m = document.getElementById('fsMsg'); if (!m) return;
  m.textContent = FS.msg || '버튼을 눌러 찌를 던져 보세요';
  const f = document.getElementById('fsFill'), go = document.getElementById('fsGo');
  if (FS.state === 'bite') { f.style.width = Math.max(0, 100 - FS.t / FS.win * 100) + '%'; f.style.background = '#ef4444'; go.textContent = '❗ 당기기!'; go.className = 'btn r'; }
  else if (FS.state === 'wait') { f.style.width = Math.min(100, FS.t / FS.wait * 100) + '%'; f.style.background = '#38bdf8'; go.textContent = '기다리는 중… (너무 일찍 당기면 실패)'; go.className = 'btn'; }
  else { f.style.width = '0%'; go.textContent = '🎣 찌 던지기'; go.className = 'btn g'; }
}
function fishDex() {
  UI.cur = 'fishdex';
  let h = head('📖 물고기 도감 <small style="opacity:.7">' + Object.keys(S.fishDex).length + '/' + FISH.length + '</small>');
  h += FISH.map(f => { const n = S.fishDex[f.id] | 0; return n ? '<div style="margin:5px 0;padding:6px;background:#ffffff10;border-radius:8px">' + f.e + ' <b style="color:' + RAR_COL[f.rar] + '">' + f.n + '</b> <small>(' + RAR_NAME[f.rar] + ') · ' + n + '마리 · 최대 ' + S.fishBig[f.id] + 'kg · 기본가 💰' + SBX.fmt(f.v) + '</small></div>' : '<div style="margin:5px 0;opacity:.4">❔ ??? <small>(' + RAR_NAME[f.rar] + ' · ' + (f.time === 'night' ? '밤' : f.time === 'day' ? '낮' : '언제나') + ')</small></div>'; }).join('');
  h += '<button class="btn" id="fsBack" style="width:100%;margin-top:6px">← 낚시터로</button>';
  UI.box.innerHTML = h; bindX();
  document.getElementById('fsBack').onclick = openFish;
}
PANEL_EXT.fish = openFish;
/* ============================================================
   도구와 비료
   - 비료 5종: 자라는 작물에 뿌리면 성장/가치/황금 변이에 효과 (수확하면 사라짐)
   - 퇴비통: 가방의 작물을 퇴비로 바꿔 비료를 직접 만들 수 있어요
   - 호미: 심을 때 주변 밭에도 같은 씨앗을 한 번에 심어요 (5단계)
   - 물뿌리개: 성장 단축량이 늘고 재충전이 짧아져요 (5단계)
   ============================================================ */
extendDefault({ ferts: {}, fertSel: 'gro', compost: 0, hoe: 0, canLv: 0, fertUsed: 0 });
SAVE_FIX.push(s => {
  if (!s.ferts || typeof s.ferts !== 'object' || Array.isArray(s.ferts)) s.ferts = {};
  s.compost = Math.max(0, +s.compost || 0); s.hoe = Math.max(0, Math.min(4, s.hoe | 0)); s.canLv = Math.max(0, Math.min(4, s.canLv | 0));
  s.fertUsed = s.fertUsed | 0; if (typeof s.fertSel !== 'string') s.fertSel = 'gro';
});

const FERTS = [
  { id: 'gro',     n: '성장 비료',   e: '🧪', price: 1500,   comp: 10,  grow: 1.5,                    desc: '성장 속도 ×1.5' },
  { id: 'mega',    n: '초강력 비료', e: '⚗️', price: 12000,  comp: 40,  grow: 2.5,                    desc: '성장 속도 ×2.5' },
  { id: 'luck',    n: '행운 비료',   e: '🍀', price: 20000,  comp: 60,  luck: 0.25,                   desc: '황금 변이 확률 +25%' },
  { id: 'sweet',   n: '달콤 비료',   e: '🍬', price: 15000,  comp: 50,  sell: 1.5,                    desc: '수확 가치 ×1.5' },
  { id: 'miracle', n: '기적의 비료', e: '🌈', price: 200000, comp: 400, grow: 2, sell: 1.5, luck: 0.3, desc: '성장 ×2 · 가치 ×1.5 · 황금 +30%' }
];
const FERT_MAP = {}; FERTS.forEach(f => { FERT_MAP[f.id] = f; });
const fertOf = pl => (pl && pl.fx && FERT_MAP[pl.fx]) || null;

// ---------- 효과 훅 ----------
GROW_MULS.push((i, pl) => { const f = fertOf(pl); return f && f.grow ? f.grow : 1; });
MUT_HOOKS.push((pl, list) => { const f = fertOf(pl); if (f && f.luck && Math.random() < f.luck) list.push(GOLD_MUT); });
HARVEST_HOOKS.push((i, c, m, v) => {
  const pl = S.plots[i], f = fertOf(pl);
  if (!f) return undefined;
  pl.fx = null; markFx(i);
  return f.sell ? Math.floor(v * f.sell) : undefined;
});

// ---------- 퇴비통 ----------
const compostOf = f => Math.max(1, Math.floor(Math.sqrt(f.v) / 4));
function makeCompost(n) {
  if (!S.bag.length) { SBX.toast('가방이 비었어요'); return 0; }
  const order = S.bag.slice().sort((a, b) => a.v - b.v).slice(0, n);
  let gain = 0; order.forEach(f => { gain += compostOf(f); });
  const set = new Set(order); S.bag = S.bag.filter(f => !set.has(f));
  S.compost += gain; persist(); refreshBar();
  return gain;
}
function craftFert(id) {
  const f = FERT_MAP[id];
  if (S.compost < f.comp) { SBX.toast('퇴비가 부족해요'); Snd.no(); return false; }
  S.compost -= f.comp; S.ferts[id] = (S.ferts[id] | 0) + 1; persist(); refreshBar(); Snd.hatch(); return true;
}
function buyFert(id, n) {
  const f = FERT_MAP[id], cost = f.price * n;
  if (S.money < cost) { SBX.toast('돈이 부족해요'); Snd.no(); return false; }
  S.money -= cost; S.ferts[id] = (S.ferts[id] | 0) + n; persist(); refreshBar(); Snd.sell(); return true;
}

// ---------- 호미 · 물뿌리개 ----------
const HOES = [
  { n: '맨손',        cost: 0,         off: [[0, 0]] },
  { n: '나무 호미',   cost: 20000,     off: [[0, 0], [0, 1]] },
  { n: '철 호미',     cost: 400000,    off: [[0, 0], [0, 1], [0, -1]] },
  { n: '십자 호미',   cost: 8000000,   off: [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]] },
  { n: '황금 호미',   cost: 250000000, off: [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]] }
];
const CANS = [
  { n: '양철 물뿌리개',   cost: 0,         pct: 15, cool: 6 },
  { n: '구리 물뿌리개',   cost: 15000,     pct: 20, cool: 5 },
  { n: '은 물뿌리개',     cost: 300000,    pct: 26, cool: 4 },
  { n: '금 물뿌리개',     cost: 6000000,   pct: 33, cool: 3 },
  { n: '무지개 물뿌리개', cost: 150000000, pct: 40, cool: 2 }
];
const canPct = () => CANS[S.canLv | 0].pct, canCool = () => CANS[S.canLv | 0].cool;
function hoeCells(i) {
  const col = i % COLS, row = Math.floor(i / COLS), out = [];
  HOES[S.hoe | 0].off.forEach(([dr, dc]) => {
    const c = col + dc, r = row + dr;
    if (c >= 0 && c < COLS && r >= 0 && r < MAXPL / COLS) out.push(r * COLS + c);
  });
  return out;
}
const _tapH = tap;
tap = function (i) {
  const wasEmpty = i < S.unlocked && !S.plots[i];
  _tapH(i);
  if (wasEmpty && tool === 'seed' && S.plots[i] && (S.hoe | 0) > 0) {
    let n = 0;
    hoeCells(i).forEach(j => { if (j !== i && j < S.unlocked && !S.plots[j] && (S.seeds[S.sel] | 0) > 0 && plantAt(j, S.sel)) n++; });
    if (n) { SBX.toast('⛏️ 호미로 ' + n + '칸 더 심었어요', '#a3e635'); persist(); refreshBar(); }
  }
};
// 비료 도구
const _tapF = tap;
tap = function (i) {
  if (tool === 'fert2' && i < S.unlocked) {
    const pl = S.plots[i], f = FERT_MAP[S.fertSel];
    if (!pl) { SBX.toast('작물이 자라는 밭에 뿌려요'); return; }
    if (prog(pl) >= 1) { _tapF(i); return; }
    if (pl.fx) { SBX.toast('이미 ' + FERT_MAP[pl.fx].n + '를 뿌렸어요'); return; }
    if ((S.ferts[f.id] | 0) <= 0) { SBX.toast(f.e + ' ' + f.n + '가 없어요'); tool = 'seed'; refreshBar(); return; }
    S.ferts[f.id]--; pl.fx = f.id; S.fertUsed++; markFx(i); Snd.plant();
    SBX.toast(f.e + ' ' + f.n + ' 살포! ' + f.desc, '#86efac');
    if (!S.ferts[f.id]) tool = 'seed';
    persist(); refreshBar(); return;
  }
  _tapF(i);
};
// ---------- 밭 위 비료 표시 ----------
const FXMESH = {};
function markFx(i) {
  const pl = S.plots[i], f = fertOf(pl);
  if (FXMESH[i]) { scene.remove(FXMESH[i]); delete FXMESH[i]; }
  if (!f || !tiles[i]) return;
  const col = { gro: 0x8bd13f, mega: 0x4ac0ff, luck: 0x34d399, sweet: 0xff8fb8, miracle: 0xffd166 }[f.id];
  const g = new T.Group();
  for (let k = 0; k < 5; k++) {
    const d = new T.Mesh(new T.SphereGeometry(0.1, 6, 5), new T.MeshBasicMaterial({ color: col }));
    const a = k / 5 * Math.PI * 2; d.position.set(Math.cos(a) * 0.9, 0.3, Math.sin(a) * 0.9); g.add(d);
  }
  g.position.copy(tiles[i].position); scene.add(g); FXMESH[i] = g;
}
function rebuildFx() { Object.keys(FXMESH).forEach(k => { scene.remove(FXMESH[k]); delete FXMESH[k]; }); S.plots.forEach((p, i) => { if (p && p.fx) markFx(i); }); }
START_HOOKS.push(rebuildFx);
TICK_HOOKS.push(() => { const t = performance.now() / 600; Object.keys(FXMESH).forEach(k => { FXMESH[k].rotation.y = t; }); });
const _dr = doRebirth;
doRebirth = function () { const r = _dr(); if (r) { S.plots.forEach(p => { if (p) p.fx = null; }); rebuildFx(); } return r; };

// ---------- 하단 바: 비료 선택 ----------
const _rb2 = refreshBar;
refreshBar = function () {
  _rb2();
  const have = FERTS.filter(f => (S.ferts[f.id] | 0) > 0);
  if (!have.length) return;
  if (!have.some(f => f.id === S.fertSel)) S.fertSel = have[0].id;
  const f = FERT_MAP[S.fertSel];
  UI.bar.insertAdjacentHTML('beforeend', `<button class="btn ${tool === 'fert2' ? 'g' : ''}" data-fx="1" style="min-width:56px;padding:5px 7px;font-size:20px">${f.e}<br><small style="font-size:11px">×${S.ferts[f.id]}</small></button>`);
  UI.bar.querySelector('[data-fx]').onclick = () => {
    if (tool === 'fert2') {                                      // 한 번 더 누르면 다음 비료로 돌린다
      const k = have.findIndex(x => x.id === S.fertSel);
      if (have.length > 1 && k >= 0 && k < have.length - 1) S.fertSel = have[k + 1].id; else tool = 'seed';
    } else tool = 'fert2';
    refreshBar(); if (tool === 'fert2') SBX.toast(FERT_MAP[S.fertSel].e + ' ' + FERT_MAP[S.fertSel].n + ' — 자라는 작물을 탭 (버튼을 다시 누르면 다음 비료)');
  };
};

// ---------- 패널 ----------
PANEL_EXT.tools = function () {
  UI.cur = 'tools'; UI.panel.style.display = 'flex';
  const hoe = HOES[S.hoe | 0], nh = HOES[(S.hoe | 0) + 1], can = CANS[S.canLv | 0], nc = CANS[(S.canLv | 0) + 1];
  let h = head('🛠 도구 · 비료 <small style="opacity:.7">퇴비 ' + SBX.fmt(S.compost) + '</small>');
  h += '<div style="padding:8px;background:#ffffff10;border-radius:8px;margin-bottom:8px"><b>⛏️ ' + hoe.n + '</b> <small>(심을 때 ' + hoe.off.length + '칸)</small>' + (nh ? ' <button class="btn" id="tHoe" style="padding:4px 8px;margin-top:4px">업그레이드 💰' + SBX.fmt(nh.cost) + '</button>' : ' <small>최고 단계</small>') + '</div>';
  h += '<div style="padding:8px;background:#ffffff10;border-radius:8px;margin-bottom:8px"><b>🚿 ' + can.n + '</b> <small>(성장 -' + can.pct + '% · 쿨 ' + can.cool + '초' + (S.gear.can ? '' : ' · 상점에서 물뿌리개를 먼저 구입하세요') + ')</small>' + (nc ? ' <button class="btn" id="tCan" style="padding:4px 8px;margin-top:4px">업그레이드 💰' + SBX.fmt(nc.cost) + '</button>' : ' <small>최고 단계</small>') + '</div>';
  h += '<div style="padding:8px;background:#6b3f1a55;border-radius:8px;margin-bottom:8px"><b>🪣 퇴비통</b><br><small>가방에서 가장 싼 작물부터 퇴비로 바꿔요</small><br><button class="btn" data-cp="10" style="padding:4px 8px;margin:4px 2px 0 0">10개</button><button class="btn" data-cp="50" style="padding:4px 8px;margin:4px 2px 0 0">50개</button><button class="btn r" data-cp="999" style="padding:4px 8px;margin-top:4px">전부</button></div>';
  h += FERTS.map(f => '<div style="margin:6px 0;padding:7px;background:#ffffff10;border-radius:8px"><div>' + f.e + ' <b>' + f.n + '</b> <small>보유 ' + (S.ferts[f.id] | 0) + '</small></div><div style="font-size:12px;opacity:.8">' + f.desc + '</div><div style="margin-top:4px"><button class="btn" data-fb="' + f.id + '" style="padding:4px 8px;margin-right:4px">💰' + SBX.fmt(f.price) + '</button><button class="btn g" data-fc="' + f.id + '" style="padding:4px 8px">퇴비 ' + f.comp + '</button></div></div>').join('');
  UI.box.innerHTML = h; bindX();
  const up = (id, arr, key, nxt) => { const b = document.getElementById(id); if (b) b.onclick = () => { if (S.money < nxt.cost) { Snd.no(); SBX.toast('돈이 부족해요'); return; } S.money -= nxt.cost; S[key]++; persist(); refreshBar(); Snd.hatch(); PANEL_EXT.tools(); }; };
  if (nh) up('tHoe', HOES, 'hoe', nh); if (nc) up('tCan', CANS, 'canLv', nc);
  UI.box.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { const g = makeCompost(+b.dataset.cp); if (g) SBX.toast('🪣 퇴비 +' + g); PANEL_EXT.tools(); });
  UI.box.querySelectorAll('[data-fb]').forEach(b => b.onclick = () => { buyFert(b.dataset.fb, 1); PANEL_EXT.tools(); });
  UI.box.querySelectorAll('[data-fc]').forEach(b => b.onclick = () => { craftFert(b.dataset.fc); PANEL_EXT.tools(); });
};
/* ============================================================
   축제와 떠돌이 상인
   - 20분마다 7분 동안 축제가 열려요 (모든 기기에서 같은 시간에 열림)
   - 축제마다 다른 보너스 / 참가 도장 / 불꽃놀이와 장식
   - 25분마다 5분 동안 떠돌이 상인이 와서 특가품을 팔아요
   ============================================================ */
extendDefault({ fest: { slot: -1, h: 0, done: false }, stamps: 0, stampClaim: 0, merch: { slot: -1, bought: {} }, merchBuy: 0 });
SAVE_FIX.push(s => {
  if (!s.fest || typeof s.fest !== 'object') s.fest = { slot: -1, h: 0, done: false };
  s.fest.slot = s.fest.slot === undefined ? -1 : s.fest.slot | 0; s.fest.h = s.fest.h | 0; s.fest.done = !!s.fest.done;
  s.stamps = s.stamps | 0; s.stampClaim = s.stampClaim | 0; s.merchBuy = s.merchBuy | 0;
  if (!s.merch || typeof s.merch !== 'object') s.merch = { slot: -1, bought: {} };
  if (!s.merch.bought || typeof s.merch.bought !== 'object') s.merch.bought = {};
});

const FEST_PERIOD = 20 * 60 * 1000, FEST_LEN = 7 * 60 * 1000;
const MERCH_PERIOD = 25 * 60 * 1000, MERCH_LEN = 5 * 60 * 1000, MERCH_OFF = 9 * 60 * 1000;
const FESTS = [
  { id: 'sakura',  n: '벚꽃 축제',     e: '🌸', col: 0xffb7d5, desc: '모든 판매 가격 ×1.15' },
  { id: 'pumpkin', n: '호박 축제',     e: '🎃', col: 0xff9a2e, desc: '호박·수박·오이 가격 ×2.5' },
  { id: 'harvest', n: '수확 감사제',   e: '🌾', col: 0xe8c860, desc: '수확하는 작물 가치 ×1.3' },
  { id: 'fire',    n: '불꽃놀이 축제', e: '🎆', col: 0xff5a5a, desc: '황금 변이 확률 +4%p · 하늘에 불꽃!' },
  { id: 'fishing', n: '낚시 대회',     e: '🎣', col: 0x4aa8e8, desc: '물고기 가격 ×2' },
  { id: 'cooking', n: '요리 대회',     e: '🍳', col: 0xffffff, desc: '요리 가격 ×2' },
  { id: 'star',    n: '별빛 축제',     e: '⭐', col: 0xfff08a, desc: '작물 성장 속도 ×1.25' },
  { id: 'bazaar',  n: '대장터',        e: '🎪', col: 0xc084fc, desc: '판매 ×1.1 · 상인 특가 20% 추가 할인' }
];
const FEST_MAP = {}; FESTS.forEach(f => { FEST_MAP[f.id] = f; });
const festSlot = t => Math.floor((t || Date.now()) / FEST_PERIOD);
function curFest(t) {
  t = t || Date.now();
  if (t % FEST_PERIOD >= FEST_LEN) return null;
  return FESTS[Math.floor(hash32('fest:' + festSlot(t)) * FESTS.length)];
}
const festLeftMs = () => FEST_LEN - (Date.now() % FEST_PERIOD);
const festNextMs = () => FEST_PERIOD - (Date.now() % FEST_PERIOD);
const isFest = id => { const f = curFest(); return !!f && f.id === id; };

// ---------- 효과 ----------
SELL_MULS.push(() => (isFest('sakura') ? 1.15 : 1) * (isFest('bazaar') ? 1.1 : 1));
GROW_MULS.push(() => (isFest('star') ? 1.25 : 1));
MUT_HOOKS.push((pl, list) => { if (isFest('fire') && Math.random() < 0.04) list.push(GOLD_MUT); });
HARVEST_HOOKS.push((i, c, m, v) => {
  const f = curFest();
  if (f) {
    if (S.fest.slot !== festSlot()) { S.fest = { slot: festSlot(), h: 0, done: false }; }
    S.fest.h++;
    if (!S.fest.done && S.fest.h >= 10) {
      S.fest.done = true; S.stamps++;
      const bonus = Math.floor(2000 * Math.pow(1.6, Math.min(30, S.rebirth * 2 + S.stamps / 3)));
      S.money += bonus; SBX.banner(f.e + ' ' + f.n + ' 도장 획득!<br><small style="font-size:14px">💰 ' + SBX.fmt(bonus) + ' · 누적 ' + S.stamps + '개</small>', 2400); Snd.hatch();
    }
  }
  return isFest('harvest') ? Math.floor(v * 1.3) : undefined;
});
// 물고기 · 요리 · 호박류 시세에 축제 배수를 곱한다
const _mm0 = marketMul;
marketMul = function (id, t) {
  let m = _mm0(id, t);
  if (typeof id === 'string') {
    if (id.indexOf('fish:') === 0 && isFest('fishing')) m *= 2;
    else if (id.indexOf('dish:') === 0 && isFest('cooking')) m *= 2;
    else if ((id === 'pump' || id === 'melon' || id === 'cucumber') && isFest('pumpkin')) m *= 2.5;
  }
  return m;
};

// ---------- 장식 · 불꽃 ----------
const FX = { flags: null, lanterns: null, bursts: [], burstT: 0, lastId: '', merch: null };
function buildFestDeco() {
  const flags = new T.Group(), lan = new T.Group();
  for (let k = 0; k < 17; k++) {
    const x = -16 + k * 2, sag = Math.sin(k / 16 * Math.PI) * -0.5;
    const f = new T.Mesh(new T.ConeGeometry(0.28, 0.6, 3), new T.MeshLambertMaterial({ color: [0xff5a5a, 0xffd04a, 0x4ad0ff, 0x7aff7a][k % 4] }));
    f.rotation.z = Math.PI; f.position.set(x, 4.2 + sag, -12.8); flags.add(f);
  }
  for (let k = 0; k < 6; k++) {
    const l = new T.Mesh(new T.SphereGeometry(0.32, 10, 8), new T.MeshBasicMaterial({ color: 0xff7a3a }));
    l.position.set(-15 + k * 6, 3.4, 11.8); lan.add(l);
  }
  flags.visible = lan.visible = false;
  scene.add(flags, lan); FX.flags = flags; FX.lanterns = lan;
}
function burst(x, y, z, col) {
  const N = 46, pos = new Float32Array(N * 3), vel = [];
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1), s = 4 + Math.random() * 2.5;
    vel.push([Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s]);
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(geo, new T.PointsMaterial({ color: col, size: 0.45, transparent: true, opacity: 1 }));
  scene.add(pts); FX.bursts.push({ pts, vel, t: 0, N });
}
function festTick(dt) {
  const f = curFest();
  if (FX.flags) { FX.flags.visible = !!f; FX.lanterns.visible = !!f; }
  if (f && FX.lanterns) FX.lanterns.children.forEach((l, i) => { l.position.y = 3.4 + Math.sin(performance.now() / 500 + i) * 0.12; });
  const id = f ? f.id : '';
  if (id !== FX.lastId) {
    FX.lastId = id;
    if (f) { SBX.banner(f.e + ' ' + f.n + ' 시작!<br><small style="font-size:14px">' + f.desc + '</small>', 3000); Snd.hatch(); burst(0, 9, -6, f.col); }
  }
  if (f && f.id === 'fire') { FX.burstT -= dt; if (FX.burstT <= 0) { FX.burstT = 1.4 + Math.random() * 1.6; burst((Math.random() - 0.5) * 24, 8 + Math.random() * 5, -8 - Math.random() * 6, [0xff4a4a, 0xffd04a, 0x4ad0ff, 0xb06aff, 0x7aff7a][Math.floor(Math.random() * 5)]); } }
  for (let i = FX.bursts.length - 1; i >= 0; i--) {
    const b = FX.bursts[i]; b.t += dt;
    const p = b.pts.geometry.attributes.position;
    for (let k = 0; k < b.N; k++) { b.vel[k][1] -= 4 * dt; p.array[k * 3] += b.vel[k][0] * dt; p.array[k * 3 + 1] += b.vel[k][1] * dt; p.array[k * 3 + 2] += b.vel[k][2] * dt; }
    p.needsUpdate = true; b.pts.material.opacity = Math.max(0, 1 - b.t / 1.8);
    if (b.t > 1.8) { scene.remove(b.pts); b.pts.geometry.dispose(); b.pts.material.dispose(); FX.bursts.splice(i, 1); }
  }
  // 칩
  if (UI.fest) {
    UI.fest.style.display = '';
    UI.fest.textContent = f ? f.e + ' ' + f.n + ' · ' + Math.ceil(festLeftMs() / 60000) + '분 남음 (' + Math.min(10, S.fest.slot === festSlot() ? S.fest.h : 0) + '/10)' : '🎪 다음 축제 ' + Math.ceil(festNextMs() / 60000) + '분 뒤';
    UI.fest.style.background = f ? '#7c3aedcc' : '';
  }
  merchTick();
}
START_HOOKS.push(function () {
  buildFestDeco(); buildMerch();
  const hud = document.getElementById('hud');
  UI.fest = el('div', { className: 'chip', style: 'left:10px;top:246px;font-size:12px' }, '');
  hud.append(UI.fest);
});
TICK_HOOKS.push(festTick);

// ---------- 떠돌이 상인 ----------
const merchSlot = t => Math.floor(((t || Date.now()) + MERCH_OFF) / MERCH_PERIOD);
const merchHere = () => ((Date.now() + MERCH_OFF) % MERCH_PERIOD) < MERCH_LEN;
const merchLeftMs = () => MERCH_LEN - ((Date.now() + MERCH_OFF) % MERCH_PERIOD);
const MERCH_POOL = [
  { k: 'seed', crop: 'straw',  n: 5 }, { k: 'seed', crop: 'tomato', n: 5 }, { k: 'seed', crop: 'pump',   n: 4 },
  { k: 'seed', crop: 'melon',  n: 3 }, { k: 'seed', crop: 'mango',  n: 2 }, { k: 'seed', crop: 'dragon', n: 1 },
  { k: 'seed', crop: 'peach',  n: 3 }, { k: 'seed', crop: 'grape',  n: 3 }, { k: 'seed', crop: 'cacao',  n: 2 },
  { k: 'fert', id: 'gro', n: 3 },  { k: 'fert', id: 'luck', n: 2 }, { k: 'fert', id: 'sweet', n: 2 }, { k: 'fert', id: 'mega', n: 1 },
  { k: 'bait', id: 'corn', n: 10 }, { k: 'bait', id: 'gold', n: 3 },
  { k: 'comp', n: 60 }, { k: 'comp', n: 200 },
  { k: 'sprout', n: 1 }
];
function merchOffers() {
  const sl = merchSlot(), seen = {}, out = [];
  for (let k = 0; out.length < 6 && k < 60; k++) {
    const idx = Math.floor(hash32('m:' + sl + ':' + k) * MERCH_POOL.length);
    if (seen[idx]) continue; seen[idx] = 1;
    const o = Object.assign({ idx }, MERCH_POOL[idx]);
    const disc = 0.55 + hash32('d:' + sl + ':' + idx) * 0.2 - (isFest('bazaar') ? 0.2 : 0);
    if (o.k === 'seed') { o.price = Math.max(1, Math.floor(CMAP[o.crop].price * o.n * disc)); o.name = CMAP[o.crop].e + ' ' + CMAP[o.crop].n + ' 씨앗 ×' + o.n; }
    else if (o.k === 'fert') { o.price = Math.floor(FERT_MAP[o.id].price * o.n * disc); o.name = FERT_MAP[o.id].e + ' ' + FERT_MAP[o.id].n + ' ×' + o.n; }
    else if (o.k === 'bait') { o.price = Math.floor(BAITS[o.id].cost * o.n * disc); o.name = BAITS[o.id].e + ' ' + BAITS[o.id].n + ' ×' + o.n; }
    else if (o.k === 'comp') { o.price = Math.floor(o.n * 90 * disc * (1 + S.rebirth)); o.name = '🪣 퇴비 ×' + o.n; }
    else { o.price = Math.floor(2000000 * Math.pow(2.2, S.rebirth) * disc); o.name = '🌱 환생 새싹 ×1'; }
    o.disc = Math.round(disc * 100);
    out.push(o);
  }
  return out;
}
function merchBuy(idx) {
  const sl = merchSlot();
  if (!merchHere()) { SBX.toast('상인이 떠났어요…'); return false; }
  if (S.merch.slot !== sl) S.merch = { slot: sl, bought: {} };
  const o = merchOffers().find(x => x.idx === idx);
  if (!o || S.merch.bought[idx]) return false;
  if (S.money < o.price) { SBX.toast('돈이 부족해요'); Snd.no(); return false; }
  S.money -= o.price; S.merch.bought[idx] = 1; S.merchBuy++;
  if (o.k === 'seed') S.seeds[o.crop] = (S.seeds[o.crop] | 0) + o.n;
  else if (o.k === 'fert') S.ferts[o.id] = (S.ferts[o.id] | 0) + o.n;
  else if (o.k === 'bait') S.bait[o.id] = (S.bait[o.id] | 0) + o.n;
  else if (o.k === 'comp') S.compost += o.n;
  else S.sprouts += 1;
  Snd.sell(); persist(); refreshBar(); return true;
}
function buildMerch() {
  const g = new T.Group();
  const cart = new T.Mesh(new T.BoxGeometry(2.4, 0.9, 1.4), new T.MeshLambertMaterial({ color: 0x8a5a2a })); cart.position.y = 0.9; g.add(cart);
  const canopy = new T.Mesh(new T.ConeGeometry(2, 1.1, 4), new T.MeshLambertMaterial({ color: 0xc03a3a })); canopy.position.y = 2.4; canopy.rotation.y = Math.PI / 4; g.add(canopy);
  [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6]].forEach(([x, z]) => { const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1.5), new T.MeshLambertMaterial({ color: 0x5a3a1a })); p.position.set(x, 1.7, z); g.add(p); });
  [-1.2, 1.2].forEach(x => { const w = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.15, 14), new T.MeshLambertMaterial({ color: 0x3a2a1a })); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, 0.85); g.add(w); });
  const sp = emojiSprite('🧳'); sp.position.y = 3.6; g.add(sp);
  g.position.set(17.5, 0, -9); g.rotation.y = -0.6; g.visible = false;
  g.traverse(o => { if (o.isMesh || o.isSprite) o.userData.merch = true; });
  scene.add(g); FX.merch = g;
}
let merchSeen = false;
function merchTick() {
  const here = merchHere();
  if (FX.merch) FX.merch.visible = here;
  if (here && !merchSeen) SBX.toast('🧳 떠돌이 상인이 도착했어요! 오른쪽 뒤편을 확인하세요', '#fde047');
  merchSeen = here;
}
TAP_HOOKS.push(function (ray) {
  if (!FX.merch || !FX.merch.visible) return false;
  const objs = []; FX.merch.traverse(o => { if (o.isMesh || o.isSprite) objs.push(o); });
  if (!ray.intersectObjects(objs, false)[0]) return false;
  PANEL_EXT.merch(); return true;
});
PANEL_EXT.merch = function () {
  UI.cur = 'merch'; UI.panel.style.display = 'flex';
  const here = merchHere(), sl = merchSlot();
  if (S.merch.slot !== sl) S.merch = { slot: sl, bought: {} };
  let h = head('🧳 떠돌이 상인');
  if (!here) {
    const next = Math.ceil((MERCH_PERIOD - ((Date.now() + MERCH_OFF) % MERCH_PERIOD)) / 60000);
    h += '<div style="margin:10px 0">상인은 지금 없어요. 약 <b>' + next + '분</b> 뒤에 다시 와요.</div>';
  } else {
    h += '<div style="font-size:12px;opacity:.8;margin-bottom:6px">' + Math.ceil(merchLeftMs() / 60000) + '분 뒤에 떠나요 · 품목당 1회 구매' + (isFest('bazaar') ? ' · 🎪 대장터 추가 할인 중!' : '') + '</div>';
    h += merchOffers().map(o => { const sold = S.merch.bought[o.idx]; return '<div style="margin:6px 0;padding:8px;background:#ffffff10;border-radius:8px;display:flex;justify-content:space-between;align-items:center;opacity:' + (sold ? 0.4 : 1) + '"><span>' + o.name + '<br><small style="opacity:.7">' + o.disc + '% 가격</small></span><button class="btn ' + (sold ? '' : 'g') + '" data-mb="' + o.idx + '" ' + (sold ? 'disabled' : '') + ' style="padding:5px 10px">' + (sold ? '품절' : '💰' + SBX.fmt(o.price)) + '</button></div>'; }).join('');
  }
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-mb]').forEach(b => b.onclick = () => { if (merchBuy(+b.dataset.mb)) SBX.toast('구매 완료!', '#86efac'); PANEL_EXT.merch(); });
};

// ---------- 축제 패널 (도장 보상) ----------
const STAMP_REWARDS = [
  { at: 3,   text: '💰 큰 돈',        give() { S.money += 50000 * (1 + S.rebirth); } },
  { at: 8,   text: '🍀 행운 비료 ×5', give() { S.ferts.luck = (S.ferts.luck | 0) + 5; } },
  { at: 15,  text: '🪣 퇴비 500',     give() { S.compost += 500; } },
  { at: 25,  text: '🌱 새싹 3개',     give() { S.sprouts += 3; } },
  { at: 40,  text: '🌈 기적의 비료 ×3', give() { S.ferts.miracle = (S.ferts.miracle | 0) + 3; } },
  { at: 60,  text: '🌱 새싹 10개',    give() { S.sprouts += 10; } },
  { at: 100, text: '✨ 황금 미끼 ×30', give() { S.bait.gold += 30; } }
];
PANEL_EXT.fest = function () {
  UI.cur = 'fest'; UI.panel.style.display = 'flex';
  const f = curFest();
  let h = head('🎪 축제 <small style="opacity:.7">도장 ' + S.stamps + '</small>');
  h += '<div style="padding:8px;background:#7c3aed44;border-radius:8px;margin-bottom:8px">' + (f ? f.e + ' <b>' + f.n + '</b> 진행 중!<br><small>' + f.desc + '<br>이번 축제에서 작물 10개를 수확하면 도장 1개</small>' : '지금은 축제가 없어요. 다음 축제까지 <b>' + Math.ceil(festNextMs() / 60000) + '분</b>') + '</div>';
  h += '<div style="font-weight:900;margin:8px 0 4px">도장 보상</div>';
  h += STAMP_REWARDS.map((r, k) => { const got = k < S.stampClaim, ok = !got && S.stamps >= r.at; return '<div style="margin:5px 0;padding:6px;background:#ffffff10;border-radius:8px;display:flex;justify-content:space-between;align-items:center"><span>' + r.at + '개 · ' + r.text + '</span><button class="btn ' + (ok ? 'g' : '') + '" data-sr="' + k + '" ' + (ok ? '' : 'disabled') + ' style="padding:4px 10px">' + (got ? '✅' : ok ? '받기' : '🔒') + '</button></div>'; }).join('');
  h += '<div style="font-weight:900;margin:10px 0 4px">축제 종류</div>' + FESTS.map(x => '<div style="font-size:13px;margin:3px 0">' + x.e + ' <b>' + x.n + '</b> — ' + x.desc + '</div>').join('');
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-sr]').forEach(b => b.onclick = () => { const k = +b.dataset.sr; if (k !== S.stampClaim) return; STAMP_REWARDS[k].give(); S.stampClaim++; Snd.hatch(); persist(); refreshBar(); PANEL_EXT.fest(); });
};
/* ============================================================
   퀘스트 · 업적 · 칭호 확장
   - 일일 퀘스트 5개 (쉬움2 / 보통2 / 어려움1), 주간 퀘스트 3개
   - 업적 50개 추가, 칭호 18개 (획득한 칭호 하나당 판매가 +0.5%)
   - 퀘스트 보상은 환생 횟수에 따라 커져요
   ============================================================ */
extendDefault({ wk: { id: '', list: [] }, title: '', questDoneTotal: 0 });
SAVE_FIX.push(s => {
  if (!s.wk || typeof s.wk !== 'object' || !Array.isArray(s.wk.list)) s.wk = { id: '', list: [] };
  if (typeof s.title !== 'string') s.title = '';
  s.questDoneTotal = s.questDoneTotal | 0;
});
const QMUL = () => 1 + S.rebirth * 0.8;

// ---------- 일일 퀘스트 추가 (k = questAdd 종류) ----------
[
  ['plant150', '작물 150번 심기', 'plant', 150, 2500], ['plant400', '작물 400번 심기', 'plant', 400, 9000],
  ['harv120', '작물 120번 수확', 'harvest', 120, 5000], ['harv300', '작물 300번 수확', 'harvest', 300, 16000],
  ['mut8', '변이 작물 8개 수확', 'mut', 8, 9000], ['mut20', '변이 작물 20개 수확', 'mut', 20, 30000],
  ['sell100m', '판매로 1억 골드 벌기', 'earn', 1e8, 120000], ['sell10b', '판매로 100억 골드 벌기', 'earn', 1e10, 1500000],
  ['rain8', '비 오는 날 수확 8번', 'rainH', 8, 6000],
  ['weed6', '잡초 6개 뽑기', 'weed', 6, 1200], ['weed20', '잡초 20개 뽑기', 'weed', 20, 5000],
  ['bug6', '벌레 6마리 잡기', 'bug', 6, 1800], ['bug20', '벌레 20마리 잡기', 'bug', 20, 7000],
  ['crow3', '까마귀 3마리 쫓기', 'crow', 3, 2500], ['crow10', '까마귀 10마리 쫓기', 'crow', 10, 9000],
  ['fish3', '물고기 3마리 낚기', 'fish', 3, 1500], ['fish12', '물고기 12마리 낚기', 'fish', 12, 8000], ['fish30', '물고기 30마리 낚기', 'fish', 30, 26000],
  ['cook2', '요리 2번 만들기', 'cook', 2, 2200], ['cook8', '요리 8번 만들기', 'cook', 8, 11000],
  ['order2', '배달 주문 2건 완료', 'order', 2, 3500], ['order6', '배달 주문 6건 완료', 'order', 6, 20000],
  ['feed4', '펫에게 먹이 4번 주기', 'feed', 4, 2000], ['feed15', '펫에게 먹이 15번 주기', 'feed', 15, 9000],
  ['fert4', '비료 4번 뿌리기', 'fert', 4, 3000], ['fert15', '비료 15번 뿌리기', 'fert', 15, 14000],
  ['season25', '제철 작물 25개 수확', 'season', 25, 6000], ['season80', '제철 작물 80개 수확', 'season', 80, 22000],
  ['sold20', '시세 판매로 20개 팔기', 'sold', 20, 4000],
  ['stamp1', '축제 도장 1개 모으기', 'stamp', 1, 12000], ['merch1', '떠돌이 상인에게 1번 구매', 'merchant', 1, 8000]
].forEach(([id, t, k, n, r]) => QUESTS.push({ id, t, k, n, r }));
const qTier = d => (d.r < 3000 ? 0 : d.r < 25000 ? 1 : 2);
rollQuests = function () {
  if (S.questDay === today() && S.quests.length >= 5) return;
  const pool = QUESTS.filter(q => !q.weekly);
  const pick = (tier, n, used) => {
    const c = pool.filter(q => qTier(q) === tier && !used.has(q.k + ':' + tier));
    const out = [];
    while (out.length < n && c.length) { const q = c.splice(Math.floor(Math.random() * c.length), 1)[0]; if (!out.some(o => o.k === q.k)) out.push(q); }
    return out;
  };
  const used = new Set(), sel = [].concat(pick(0, 2, used), pick(1, 2, used), pick(2, 1, used));
  while (sel.length < 5) { const q = pool[Math.floor(Math.random() * pool.length)]; if (!sel.includes(q)) sel.push(q); }
  S.quests = sel.map(q => ({ id: q.id, prog: 0, done: false, claimed: false }));
  S.questDay = today();
};

// ---------- 주간 퀘스트 ----------
const WEEKLY = [
  { id: 'w_harv',   t: '이번 주: 작물 1,000개 수확',    k: 'harvest', n: 1000, sp: 2 },
  { id: 'w_earn',   t: '이번 주: 판매로 1조 골드 벌기', k: 'earn',    n: 1e12, sp: 3 },
  { id: 'w_mut',    t: '이번 주: 변이 작물 80개 수확',  k: 'mut',     n: 80,   sp: 2 },
  { id: 'w_fish',   t: '이번 주: 물고기 100마리 낚기',  k: 'fish',    n: 100,  sp: 2 },
  { id: 'w_cook',   t: '이번 주: 요리 40번 만들기',     k: 'cook',    n: 40,   sp: 2 },
  { id: 'w_order',  t: '이번 주: 배달 주문 25건 완료',  k: 'order',   n: 25,   sp: 3 },
  { id: 'w_weed',   t: '이번 주: 잡초 120개 뽑기',      k: 'weed',    n: 120,  sp: 1 },
  { id: 'w_crow',   t: '이번 주: 까마귀 40마리 쫓기',   k: 'crow',    n: 40,   sp: 2 },
  { id: 'w_season', t: '이번 주: 제철 작물 400개 수확', k: 'season',  n: 400,  sp: 2 },
  { id: 'w_feed',   t: '이번 주: 펫에게 먹이 60번',     k: 'feed',    n: 60,   sp: 2 },
  { id: 'w_stamp',  t: '이번 주: 축제 도장 4개',        k: 'stamp',   n: 4,    sp: 3 },
  { id: 'w_plant',  t: '이번 주: 작물 1,500번 심기',    k: 'plant',   n: 1500, sp: 1 }
];
function weekId() { const d = new Date(), j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return d.getUTCFullYear() + 'W' + Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - j) / 604800000); }
function rollWeekly() {
  const id = weekId();
  if (S.wk.id === id && S.wk.list.length) return;
  const idx = [], seed = hash32('wk:' + id);
  for (let k = 0; idx.length < 3; k++) { const x = Math.floor(hash32('wk:' + id + ':' + k + ':' + seed) * WEEKLY.length); if (!idx.includes(x)) idx.push(x); }
  S.wk = { id, list: idx.map(i => ({ id: WEEKLY[i].id, prog: 0, claimed: false })) };
}
const _qa0 = questAdd;
questAdd = function (kind, n) {
  const before = S.quests.filter(q => q.done).length;
  _qa0(kind, n);
  S.questDoneTotal += Math.max(0, S.quests.filter(q => q.done).length - before);
  rollWeekly();
  S.wk.list.forEach(q => { const d = WEEKLY.find(x => x.id === q.id); if (d && d.k === kind && q.prog < d.n) q.prog = Math.min(d.n, q.prog + n); });
};
// 소스가 따로 없는 카운터는 변화량을 감시해서 questAdd 로 전달한다
const WATCH = { weed: () => S.pestStat.weeds, bug: () => S.pestStat.bugs, crow: () => S.pestStat.crows, fish: () => S.fishCaught, cook: () => S.cooked, order: () => S.orderDone,
  feed: () => S.petFeeds, fert: () => S.fertUsed, season: () => S.seasonHarv, sold: () => S.marketSold, stamp: () => S.stamps, merchant: () => S.merchBuy };
let watchPrev = null, watchT = 0;
TICK_HOOKS.push(dt => {
  watchT -= dt; if (watchT > 0) return; watchT = 0.5;
  if (!watchPrev) { watchPrev = {}; Object.keys(WATCH).forEach(k => { watchPrev[k] = WATCH[k]() | 0; }); return; }
  Object.keys(WATCH).forEach(k => { const v = WATCH[k]() | 0, d = v - watchPrev[k]; watchPrev[k] = v; if (d > 0) questAdd(k, d); else if (d < 0) watchPrev[k] = v; });
});
START_HOOKS.push(() => { watchPrev = null; rollQuests(); rollWeekly(); });

// ---------- 업적 추가 ----------
const cnt = o => Object.keys(o || {}).length;
[
  ['h500', '수확 500개', s => s.harvested >= 500, 3000], ['h5k', '수확 5,000개', s => s.harvested >= 5000, 60000], ['h20k', '수확 20,000개', s => s.harvested >= 20000, 900000], ['h100k', '수확 100,000개', s => s.harvested >= 1e5, 30000000],
  ['p300', '심기 300번', s => s.planted >= 300, 2500], ['p3k', '심기 3,000번', s => s.planted >= 3000, 80000], ['p30k', '심기 30,000번', s => s.planted >= 30000, 5000000],
  ['e1m', '누적 판매 100만', s => s.earned >= 1e6, 20000], ['e1b', '누적 판매 10억', s => s.earned >= 1e9, 2000000], ['e1t', '누적 판매 1조', s => s.earned >= 1e12, 200000000], ['e1q', '누적 판매 1,000조', s => s.earned >= 1e15, 5e10],
  ['r2', '환생 2회', s => s.rebirth >= 2, 3000000], ['r3', '환생 3회', s => s.rebirth >= 3, 40000000], ['r5', '환생 5회', s => s.rebirth >= 5, 2e9], ['r10', '환생 10회', s => s.rebirth >= 10, 5e12],
  ['pet5', '펫 5마리', s => s.pets.length >= 5, 40000], ['pet10', '펫 10마리', s => s.pets.length >= 10, 2000000], ['pet20', '펫 도감 완성', s => s.pets.length >= 20, 2e9],
  ['mut10', '변이 10개 수확', s => (s.mutHarv | 0) >= 10, 6000], ['mut100', '변이 100개 수확', s => (s.mutHarv | 0) >= 100, 400000], ['mut1k', '변이 1,000개 수확', s => (s.mutHarv | 0) >= 1000, 80000000],
  ['wd50', '잡초 50개 뽑기', s => s.pestStat.weeds >= 50, 8000], ['wd500', '잡초 500개 뽑기', s => s.pestStat.weeds >= 500, 1500000],
  ['bg50', '벌레 50마리 잡기', s => s.pestStat.bugs >= 50, 10000], ['bg500', '벌레 500마리 잡기', s => s.pestStat.bugs >= 500, 2000000],
  ['cr20', '까마귀 20마리 쫓기', s => s.pestStat.crows >= 20, 15000], ['cr200', '까마귀 200마리 쫓기', s => s.pestStat.crows >= 200, 3000000],
  ['or10', '배달 10건', s => s.orderDone >= 10, 30000], ['or50', '배달 50건', s => s.orderDone >= 50, 1500000], ['or200', '배달 200건', s => s.orderDone >= 200, 4e8],
  ['fs10', '물고기 10마리', s => s.fishCaught >= 10, 8000], ['fs100', '물고기 100마리', s => s.fishCaught >= 100, 900000], ['fs500', '물고기 500마리', s => s.fishCaught >= 500, 3e8],
  ['fdex', '물고기 도감 완성', s => cnt(s.fishDex) >= FISH.length, 5e8], ['frod', '전설의 낚싯대', s => s.rod >= 5, 1e9],
  ['ck10', '요리 10번', s => s.cooked >= 10, 15000], ['ck50', '요리 50번', s => s.cooked >= 50, 1200000], ['ck200', '요리 200번', s => s.cooked >= 200, 6e8],
  ['st5', '축제 도장 5개', s => s.stamps >= 5, 100000], ['st30', '축제 도장 30개', s => s.stamps >= 30, 50000000],
  ['mc5', '상인 구매 5번', s => s.merchBuy >= 5, 80000], ['dc6', '장식 6개', s => s.decor.length >= 6, 300000], ['dc12', '장식 모두 설치', s => s.decor.length >= 12, 2e8],
  ['cx20', '도감 20종', s => cnt(s.codexSeen) >= 20, 100000], ['cx58', '작물 도감 완성', s => cnt(s.codexSeen) >= CROPS.length, 3e9],
  ['nv8', '주민 이야기 8개', s => (s.npcDone | 0) >= 8, 800000], ['nv24', '주민 이야기 모두 완료', s => (s.npcDone | 0) >= 24, 3e9],
  ['fu20', '비료 20번 사용', s => s.fertUsed >= 20, 90000], ['hoe4', '황금 호미', s => s.hoe >= 4, 4e8], ['can4', '무지개 물뿌리개', s => s.canLv >= 4, 3e8],
  ['qd30', '퀘스트 30개 완료', s => s.questDoneTotal >= 30, 400000]
].forEach(([id, t, test, r]) => ACHS.push({ id, t, test, r }));
let achT = 0;
TICK_HOOKS.push(dt => { achT -= dt; if (achT > 0) return; achT = 4; try { checkAch(); } catch (e) { /* 일부 값이 아직 없는 경우 무시 */ } });

// ---------- 칭호 ----------
const TITLES = [
  { id: 'new',    n: '새싹 농부',      test: s => true },
  { id: 'h1k',    n: '부지런한 일꾼',  test: s => s.harvested >= 1000 },
  { id: 'rich',   n: '골드 수집가',    test: s => s.earned >= 1e9 },
  { id: 'reb',    n: '환생의 농부',    test: s => s.rebirth >= 1 },
  { id: 'reb5',   n: '윤회의 달인',    test: s => s.rebirth >= 5 },
  { id: 'pet',    n: '동물 친구',      test: s => s.pets.length >= 10 },
  { id: 'fish',   n: '낚시꾼',         test: s => s.fishCaught >= 100 },
  { id: 'fishm',  n: '강태공',         test: s => cnt(s.fishDex) >= FISH.length },
  { id: 'cook',   n: '요리사',         test: s => s.cooked >= 50 },
  { id: 'cookm',  n: '미슐랭 셰프',    test: s => s.cooked >= 200 },
  { id: 'pest',   n: '해충 사냥꾼',    test: s => s.pestStat.weeds + s.pestStat.bugs + s.pestStat.crows >= 300 },
  { id: 'trade',  n: '시장의 단골',    test: s => s.orderDone >= 50 },
  { id: 'fest',   n: '축제의 주인공',  test: s => s.stamps >= 20 },
  { id: 'story',  n: '이웃의 친구',    test: s => (s.npcDone | 0) >= 24 },
  { id: 'dex',    n: '작물 박사',      test: s => cnt(s.codexSeen) >= CROPS.length },
  { id: 'mut',    n: '변이 수집가',    test: s => (s.mutHarv | 0) >= 500 },
  { id: 'deco',   n: '정원 디자이너',  test: s => s.decor.length >= 12 },
  { id: 'ach',    n: '업적 사냥꾼',    test: s => Object.keys(s.ach).length >= 60 }
];
const titlesOwned = () => TITLES.filter(t => { try { return t.test(S); } catch (e) { return false; } });
SELL_MULS.push(() => 1 + 0.005 * Math.max(0, titlesOwned().length - 1));
const titleName = () => { const t = TITLES.find(x => x.id === S.title); return t && titlesOwned().includes(t) ? t.n : ''; };

// ---------- 패널 ----------
let qTab = 'day';
PANEL_EXT.quest = function () {
  UI.cur = 'quest'; UI.panel.style.display = 'flex';
  rollQuests(); rollWeekly();
  const tabs = [['day', '📜 오늘'], ['week', '🗓 주간'], ['ach', '🏅 업적'], ['title', '🎖 칭호']];
  let h = head('퀘스트') + '<div style="display:flex;gap:4px;margin-bottom:8px">' + tabs.map(([k, n]) => '<button class="btn ' + (qTab === k ? 'g' : '') + '" data-qt="' + k + '" style="flex:1;padding:6px 2px;font-size:13px">' + n + '</button>').join('') + '</div>';
  const bar = (p, n) => '<div style="height:8px;background:#0006;border-radius:5px;margin-top:4px"><div style="height:8px;width:' + Math.floor(Math.min(1, p / n) * 100) + '%;background:#22c55e;border-radius:5px"></div></div><small style="opacity:.7">' + SBX.fmt(p) + ' / ' + SBX.fmt(n) + '</small>';
  if (qTab === 'day') {
    h += '<div style="font-size:12px;opacity:.7;margin-bottom:4px">완료한 퀘스트 보상은 환생할수록 커져요 (현재 ×' + QMUL().toFixed(1) + ')</div>';
    h += S.quests.map((q, i) => {
      const d = QUESTS.find(x => x.id === q.id); if (!d) return '';
      const btn = q.claimed ? '<small>수령 완료</small>' : q.done ? '<button class="btn g" data-c="' + i + '">💰 ' + SBX.fmt(d.r * QMUL()) + ' 받기</button>' : '<small>💰 ' + SBX.fmt(d.r * QMUL()) + '</small>';
      return '<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;align-items:center"><span>' + ['🟢', '🟡', '🔴'][qTier(d)] + ' ' + d.t + '</span>' + btn + '</div>' + bar(q.prog, d.n) + '</div>';
    }).join('');
  } else if (qTab === 'week') {
    h += '<div style="font-size:12px;opacity:.7;margin-bottom:4px">매주 월요일에 바뀌어요 · 보상은 🌱 새싹과 큰 돈</div>';
    h += S.wk.list.map((q, i) => {
      const d = WEEKLY.find(x => x.id === q.id); if (!d) return '';
      const done = q.prog >= d.n, rw = Math.floor(2e5 * QMUL() * Math.pow(3, d.sp));
      const btn = q.claimed ? '<small>수령 완료</small>' : done ? '<button class="btn g" data-w="' + i + '">🎁 받기</button>' : '<small>💰 ' + SBX.fmt(rw) + ' + 🌱 ' + d.sp + '</small>';
      return '<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;align-items:center"><span>' + d.t + '</span>' + btn + '</div>' + bar(q.prog, d.n) + '</div>';
    }).join('');
  } else if (qTab === 'ach') {
    h += '<div style="font-size:12px;opacity:.7;margin-bottom:4px">달성 ' + Object.keys(S.ach).length + ' / ' + ACHS.length + '</div>';
    h += ACHS.map(a => '<div style="margin:3px 0;opacity:' + (S.ach[a.id] ? 1 : 0.5) + '">' + (S.ach[a.id] ? '✅' : '⬜') + ' ' + a.t + ' <small>(💰 ' + SBX.fmt(a.r) + ')</small></div>').join('');
  } else {
    const own = titlesOwned();
    h += '<div style="font-size:12px;opacity:.7;margin-bottom:4px">칭호 1개당 판매가 +0.5% · 현재 보너스 +' + (Math.max(0, own.length - 1) * 0.5).toFixed(1) + '%</div>';
    h += TITLES.map(t => { const ok = own.includes(t); return '<div style="margin:4px 0;padding:6px;background:#ffffff10;border-radius:8px;display:flex;justify-content:space-between;align-items:center;opacity:' + (ok ? 1 : 0.45) + '"><span>' + (ok ? '🎖' : '🔒') + ' ' + t.n + '</span>' + (ok ? '<button class="btn ' + (S.title === t.id ? 'g' : '') + '" data-ti="' + t.id + '" style="padding:3px 8px">' + (S.title === t.id ? '착용 중' : '착용') + '</button>' : '') + '</div>'; }).join('');
  }
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-qt]').forEach(b => b.onclick = () => { qTab = b.dataset.qt; PANEL_EXT.quest(); });
  UI.box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const q = S.quests[+b.dataset.c], d = QUESTS.find(x => x.id === q.id);
    if (q.done && !q.claimed) { q.claimed = true; S.money += d.r * QMUL(); S.earned += 0; Snd.sell(); persist(); refreshBar(); }
    PANEL_EXT.quest();
  });
  UI.box.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
    const q = S.wk.list[+b.dataset.w], d = WEEKLY.find(x => x.id === q.id);
    if (q.prog >= d.n && !q.claimed) { q.claimed = true; S.money += Math.floor(2e5 * QMUL() * Math.pow(3, d.sp)); S.sprouts += d.sp; Snd.hatch(); persist(); refreshBar(); }
    PANEL_EXT.quest();
  });
  UI.box.querySelectorAll('[data-ti]').forEach(b => b.onclick = () => { S.title = b.dataset.ti; persist(); PANEL_EXT.quest(); });
};
/* ============================================================
   출석 달력과 행운의 룰렛
   - 매일 한 번 접속 보상 (28일 주기, 연속 출석이면 보너스)
   - 하루 한 번 무료 룰렛 + 도장/주간 퀘스트로 얻는 추가 룰렛
   ============================================================ */
extendDefault({ cal: { day: 0, last: '', streak: 0, total: 0 }, wheel: { free: '', extra: 0, spun: 0, jack: 0 } });
SAVE_FIX.push(s => {
  if (!s.cal || typeof s.cal !== 'object') s.cal = { day: 0, last: '', streak: 0, total: 0 };
  s.cal.day = Math.max(0, Math.min(27, s.cal.day | 0)); s.cal.streak = s.cal.streak | 0; s.cal.total = s.cal.total | 0; if (typeof s.cal.last !== 'string') s.cal.last = '';
  if (!s.wheel || typeof s.wheel !== 'object') s.wheel = { free: '', extra: 0, spun: 0, jack: 0 };
  if (typeof s.wheel.free !== 'string') s.wheel.free = ''; s.wheel.extra = s.wheel.extra | 0; s.wheel.spun = s.wheel.spun | 0; s.wheel.jack = s.wheel.jack | 0;
});
const dayMoney = m => Math.floor(m * Math.pow(2.4, Math.min(14, S.rebirth)) * (1 + 0.02 * S.rebirth));
const dayNum = s => Math.floor(Date.parse(s + 'T00:00:00Z') / 86400000);

// 28일 보상표: 7일마다 큰 보상
const CAL = [
  { t: '💰 500', g: () => { S.money += dayMoney(500); } },
  { t: '🥕 당근 씨앗 ×10', g: () => { S.seeds.carrot = (S.seeds.carrot | 0) + 10; } },
  { t: '🪱 지렁이 ×10', g: () => { S.bait.worm += 10; } },
  { t: '💰 2,000', g: () => { S.money += dayMoney(2000); } },
  { t: '🧪 성장 비료 ×2', g: () => { S.ferts.gro = (S.ferts.gro | 0) + 2; } },
  { t: '🪣 퇴비 30', g: () => { S.compost += 30; } },
  { t: '🎁 주간 선물: 룰렛 +1, 💰 10,000', g: () => { S.wheel.extra++; S.money += dayMoney(10000); } },
  { t: '💰 20,000', g: () => { S.money += dayMoney(20000); } },
  { t: '🍓 딸기 씨앗 ×8', g: () => { S.seeds.straw = (S.seeds.straw | 0) + 8; } },
  { t: '🍬 달콤 비료 ×2', g: () => { S.ferts.sweet = (S.ferts.sweet | 0) + 2; } },
  { t: '💰 60,000', g: () => { S.money += dayMoney(60000); } },
  { t: '🌽 옥수수 미끼 ×15', g: () => { S.bait.corn += 15; } },
  { t: '🍀 행운 비료 ×2', g: () => { S.ferts.luck = (S.ferts.luck | 0) + 2; } },
  { t: '🎁 주간 선물: 룰렛 +2, 💰 150,000', g: () => { S.wheel.extra += 2; S.money += dayMoney(150000); } },
  { t: '💰 200,000', g: () => { S.money += dayMoney(200000); } },
  { t: '🍉 수박 씨앗 ×5', g: () => { S.seeds.melon = (S.seeds.melon | 0) + 5; } },
  { t: '⚗️ 초강력 비료 ×2', g: () => { S.ferts.mega = (S.ferts.mega | 0) + 2; } },
  { t: '💰 600,000', g: () => { S.money += dayMoney(600000); } },
  { t: '🪣 퇴비 200', g: () => { S.compost += 200; } },
  { t: '✨ 황금 미끼 ×5', g: () => { S.bait.gold += 5; } },
  { t: '🎁 주간 선물: 룰렛 +3, 🌱 새싹 1', g: () => { S.wheel.extra += 3; S.sprouts += 1; } },
  { t: '💰 2,000,000', g: () => { S.money += dayMoney(2000000); } },
  { t: '🥭 망고 씨앗 ×4', g: () => { S.seeds.mango = (S.seeds.mango | 0) + 4; } },
  { t: '🍀 행운 비료 ×5', g: () => { S.ferts.luck = (S.ferts.luck | 0) + 5; } },
  { t: '💰 8,000,000', g: () => { S.money += dayMoney(8000000); } },
  { t: '🌈 기적의 비료 ×1', g: () => { S.ferts.miracle = (S.ferts.miracle | 0) + 1; } },
  { t: '🪣 퇴비 600', g: () => { S.compost += 600; } },
  { t: '👑 한 달 개근: 🌱 새싹 5 + 룰렛 +5', g: () => { S.sprouts += 5; S.wheel.extra += 5; } }
];
function calReady() { return S.cal.last !== today(); }
function calClaim() {
  if (!calReady()) return false;
  const gap = S.cal.last ? dayNum(today()) - dayNum(S.cal.last) : 1;
  if (gap > 1) S.cal.streak = 0;                                   // 하루 이상 빠지면 연속이 끊긴다 (달력 진행은 유지)
  S.cal.streak++; S.cal.total++;
  CAL[S.cal.day].g();
  if (S.cal.streak > 0 && S.cal.streak % 7 === 0) { S.money += dayMoney(30000 * S.cal.streak / 7); SBX.toast('🔥 ' + S.cal.streak + '일 연속 출석 보너스!', '#fde047'); }
  S.cal.last = today(); S.cal.day = (S.cal.day + 1) % CAL.length;
  Snd.hatch(); persist(); refreshBar(); return true;
}

// ---------- 룰렛 ----------
const WHEEL = [
  { n: '💰 소액',       w: 22, g: () => { const v = dayMoney(3000); S.money += v; return '💰 ' + SBX.fmt(v); } },
  { n: '💰 중간',       w: 14, g: () => { const v = dayMoney(25000); S.money += v; return '💰 ' + SBX.fmt(v); } },
  { n: '🌱 씨앗 묶음',  w: 14, g: () => { const keys = Object.keys(S.seeds).filter(k => CMAP[k]); const c = CROPS[Math.min(CROPS.length - 1, 6 + Math.floor(Math.random() * 12))]; S.seeds[c.id] = (S.seeds[c.id] | 0) + 4; void keys; return c.e + ' ' + c.n + ' 씨앗 ×4'; } },
  { n: '🧪 비료',       w: 12, g: () => { const f = FERTS[Math.floor(Math.random() * 4)]; S.ferts[f.id] = (S.ferts[f.id] | 0) + 2; return f.e + ' ' + f.n + ' ×2'; } },
  { n: '🪱 미끼',       w: 10, g: () => { S.bait.corn += 8; return '🌽 옥수수 미끼 ×8'; } },
  { n: '🪣 퇴비',       w: 10, g: () => { const v = 40 + 20 * S.rebirth; S.compost += v; return '🪣 퇴비 ' + v; } },
  { n: '🎟 룰렛 한 번 더', w: 7, g: () => { S.wheel.extra++; return '🎟 룰렛 +1'; } },
  { n: '💰 대박',       w: 6, g: () => { const v = dayMoney(400000); S.money += v; return '💰 ' + SBX.fmt(v); } },
  { n: '🌱 새싹',       w: 4, g: () => { S.sprouts++; return '🌱 환생 새싹 +1'; } },
  { n: '👑 잭팟',       w: 1, g: () => { const v = dayMoney(20000000); S.money += v; S.sprouts += 3; S.wheel.jack++; return '👑 💰 ' + SBX.fmt(v) + ' + 🌱 3'; } }
];
const wheelFree = () => S.wheel.free !== today();
const wheelSpins = () => (wheelFree() ? 1 : 0) + S.wheel.extra;
function spinWheel() {
  if (!wheelSpins()) { SBX.toast('룰렛을 돌릴 기회가 없어요'); Snd.no(); return null; }
  if (wheelFree()) S.wheel.free = today(); else S.wheel.extra--;
  let r = Math.random() * WHEEL.reduce((a, x) => a + x.w, 0), idx = 0;
  for (let i = 0; i < WHEEL.length; i++) { r -= WHEEL[i].w; if (r <= 0) { idx = i; break; } idx = i; }
  const text = WHEEL[idx].g(); S.wheel.spun++;
  persist(); refreshBar();
  return { idx, text };
}
// 도장 · 주간 퀘스트로 룰렛 얻기
let stampPrev = null;
TICK_HOOKS.push(() => { if (stampPrev === null) { stampPrev = S.stamps; return; } if (S.stamps > stampPrev) { S.wheel.extra += S.stamps - stampPrev; SBX.toast('🎟 룰렛 이용권 +' + (S.stamps - stampPrev)); } stampPrev = S.stamps; });
START_HOOKS.push(() => { stampPrev = null; if (calReady()) setTimeout(() => SBX.toast('📅 오늘의 출석 보상을 받으세요! (메뉴 → 출석)', '#fde047'), 2500); });

// ---------- 패널 ----------
function wheelStyle() {
  const n = WHEEL.length, cols = ['#ef4444', '#f59e0b', '#22c55e', '#06b6d4', '#6366f1', '#a855f7', '#ec4899', '#eab308', '#10b981', '#f43f5e'];
  return 'conic-gradient(' + WHEEL.map((x, i) => cols[i % cols.length] + ' ' + (i / n * 360) + 'deg ' + ((i + 1) / n * 360) + 'deg').join(',') + ')';
}
let wheelAng = 0;
PANEL_EXT.daily = function () {
  UI.cur = 'daily'; UI.panel.style.display = 'flex';
  let h = head('📅 출석 · 룰렛 <small style="opacity:.7">연속 ' + S.cal.streak + '일 · 총 ' + S.cal.total + '일</small>');
  h += '<div style="padding:8px;background:#ffffff10;border-radius:8px;margin-bottom:8px"><div>오늘: <b>' + CAL[S.cal.day].t + '</b></div><button class="btn ' + (calReady() ? 'g' : '') + '" id="dClaim" ' + (calReady() ? '' : 'disabled') + ' style="width:100%;margin-top:6px;padding:8px">' + (calReady() ? '🎁 출석 보상 받기' : '✅ 오늘은 받았어요') + '</button></div>';
  h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-bottom:10px">' + CAL.map((c, i) => '<div style="text-align:center;font-size:11px;padding:4px 0;border-radius:6px;background:' + (i < S.cal.day ? '#16a34a88' : i === S.cal.day ? '#f59e0b' : '#ffffff14') + '">' + (i + 1) + '<br>' + (i % 7 === 6 ? '🎁' : i < S.cal.day ? '✔' : '·') + '</div>').join('') + '</div>';
  h += '<div style="text-align:center;font-weight:900;margin:6px 0">🎡 행운의 룰렛 <small style="opacity:.7">남은 기회 ' + wheelSpins() + '</small></div>';
  h += '<div style="position:relative;width:170px;height:170px;margin:0 auto"><div id="whl" style="width:170px;height:170px;border-radius:50%;background:' + wheelStyle() + ';border:4px solid #fff;transition:transform 3s cubic-bezier(.15,.7,.1,1);transform:rotate(' + wheelAng + 'deg)"></div><div style="position:absolute;left:50%;top:-8px;transform:translateX(-50%);font-size:22px">🔻</div></div>';
  h += '<div id="whRes" style="text-align:center;min-height:22px;margin:8px 0;font-weight:900"></div><button class="btn g" id="whSpin" style="width:100%;padding:10px" ' + (wheelSpins() ? '' : 'disabled') + '>돌리기!</button>';
  h += '<div style="font-size:11px;opacity:.7;margin-top:6px">슬롯: ' + WHEEL.map(x => x.n).join(' · ') + '</div>';
  UI.box.innerHTML = h; bindX();
  const c = document.getElementById('dClaim'); if (c) c.onclick = () => { if (calClaim()) SBX.toast('출석 완료!', '#86efac'); PANEL_EXT.daily(); };
  const sp = document.getElementById('whSpin');
  if (sp) sp.onclick = () => {
    const r = spinWheel(); if (!r) return;
    sp.disabled = true;
    const seg = 360 / WHEEL.length, target = 360 - (r.idx + 0.5) * seg;      // 화살표가 가리키는 위치
    wheelAng += 360 * 5 + ((target - (wheelAng % 360)) + 360) % 360;
    const w = document.getElementById('whl'); if (w) w.style.transform = 'rotate(' + wheelAng + 'deg)';
    setTimeout(() => {
      Snd.hatch(); if (UI.cur !== 'daily') return;
      const rr = document.getElementById('whRes'); if (rr) rr.textContent = '🎉 ' + r.text;
      const b = document.getElementById('whSpin'); if (b) { b.disabled = !wheelSpins(); }
      if (r.idx === WHEEL.length - 1) SBX.banner('👑 룰렛 잭팟!', 2400);
    }, 3100);
  };
};
/* ============================================================
   목장: 닭 · 젖소 · 양 · 꿀벌
   - 동물을 사서 먹이(작물)를 주면 10분 동안 생산해요 (접속하지 않아도 이어짐)
   - 생산물은 탭해서 거두고, 요리 재료나 판매에 쓰세요
   ============================================================ */
extendDefault({ farm: {}, farmFeeds: 0, farmCollected: 0 });
SAVE_FIX.push(s => {
  if (!s.farm || typeof s.farm !== 'object' || Array.isArray(s.farm)) s.farm = {};
  s.farmFeeds = s.farmFeeds | 0; s.farmCollected = s.farmCollected | 0;
  Object.keys(s.farm).forEach(k => { const a = s.farm[k]; if (!a || typeof a !== 'object') delete s.farm[k]; else { a.n = Math.max(0, Math.min(8, a.n | 0)); a.last = +a.last || 0; a.fed = +a.fed || 0; a.acc = +a.acc || 0; } });
});
const FEED_MS = 10 * 60 * 1000, FEED_CAP = 60 * 60 * 1000;
const ANIMALS = [
  { id: 'chicken', n: '닭',   e: '🐔', prod: 'egg',   pn: '달걀',  pe: '🥚', every: 60000,  v: 200,     cost: 5000,       grow: 3.0, z: -4.2, zone: 'coop' },
  { id: 'cow',     n: '젖소', e: '🐄', prod: 'milk',  pn: '우유',  pe: '🥛', every: 90000,  v: 600,     cost: 80000,      grow: 3.2, z: -1.4, zone: 'barn' },
  { id: 'sheep',   n: '양',   e: '🐑', prod: 'wool',  pn: '양모',  pe: '🧶', every: 120000, v: 2000,    cost: 1500000,    grow: 3.4, z: 1.6,  zone: 'pen' },
  { id: 'bee',     n: '꿀벌 통', e: '🐝', prod: 'honey', pn: '꿀', pe: '🍯', every: 150000, v: 9000,    cost: 30000000,   grow: 3.6, z: 4.4,  zone: 'hive' }
];
const AN_MAP = {}; ANIMALS.forEach(a => { AN_MAP[a.id] = a; });
const farmOf = id => { if (!S.farm[id]) S.farm[id] = { n: 0, last: 0, fed: 0, acc: 0 }; return S.farm[id]; };
const animalCost = a => Math.floor(a.cost * Math.pow(a.grow, farmOf(a.id).n));
const prodValue = a => Math.floor(a.v * (1 + 0.25 * S.rebirth) * (1 + 0.1 * farmOf(a.id).n));
function settle(a) {
  const f = farmOf(a.id), now = Date.now(), t = Math.min(now, f.fed);
  if (f.n > 0 && t > f.last && f.last > 0) f.acc += (t - f.last) / a.every * f.n;
  if (t > f.last) f.last = t;
  f.acc = Math.min(f.acc, f.n * 12);                                    // 한 번에 쌓이는 양에는 상한이 있다
}
const readyCount = a => { settle(a); return Math.floor(farmOf(a.id).acc); };
function buyAnimal(id) {
  const a = AN_MAP[id], f = farmOf(id);
  if (f.n >= 8) { SBX.toast('최대 8마리예요'); return false; }
  const c = animalCost(a);
  if (S.money < c) { SBX.toast('돈이 부족해요'); Snd.no(); return false; }
  settle(a); S.money -= c; f.n++; Snd.hatch(); persist(); refreshBar(); rebuildFarm(); return true;
}
function feedAnimals() {
  let fed = 0, need = 0;
  ANIMALS.forEach(a => { const f = farmOf(a.id); if (f.n > 0 && f.fed - Date.now() < FEED_CAP - FEED_MS) need += f.n; });
  if (!need) { SBX.toast('먹이를 줄 동물이 없거나 이미 배불러요'); return 0; }
  if (!S.bag.length) { SBX.toast('먹이로 줄 작물이 가방에 없어요'); Snd.no(); return 0; }
  ANIMALS.forEach(a => {
    const f = farmOf(a.id); if (f.n <= 0 || f.fed - Date.now() >= FEED_CAP - FEED_MS) return;
    // 가방에서 작물(물고기·요리·생산물 제외) 중 가장 싼 것을 마리당 1개 소모
    let takes = 0;
    for (let k = 0; k < f.n; k++) {
      let bi = -1;
      S.bag.forEach((x, i) => { if (CMAP[x.id] && (bi < 0 || x.v < S.bag[bi].v)) bi = i; });
      if (bi < 0) break; S.bag.splice(bi, 1); takes++;
    }
    if (takes < f.n) return;                                           // 전부 먹일 수 없으면 건너뜀
    settle(a);
    if (f.fed < Date.now()) { f.last = Date.now(); f.fed = Date.now(); }
    f.fed += FEED_MS; fed += f.n; S.farmFeeds++;
  });
  if (fed) { Snd.harvest(); persist(); refreshBar(); }
  else SBX.toast('먹이로 줄 작물이 부족해요 (마리당 작물 1개)');
  return fed;
}
function collectFarm() {
  let total = 0, val = 0;
  ANIMALS.forEach(a => {
    const n = readyCount(a); if (n <= 0) return;
    const f = farmOf(a.id); f.acc -= n;
    for (let k = 0; k < n; k++) S.bag.push({ n: a.pn, e: a.pe, v: prodValue(a), id: 'prod:' + a.prod });
    total += n; val += n * prodValue(a);
  });
  if (!total) { SBX.toast('거둘 게 아직 없어요'); return 0; }
  S.farmCollected += total; if (S.bag.length > 500) S.bag.splice(0, S.bag.length - 500);
  Snd.sell(); persist(); refreshBar(); SBX.toast('🧺 ' + total + '개 수확! 가치 ' + SBX.fmt(val), '#fde047');
  return total;
}
// 새 요리 레시피 (생산물 재료)
RECIPES.push(
  { id: 'omelet',   n: '오믈렛',        e: '🍳', need: [['prod:egg', 2], ['onion', 1]], mul: 2.4, unlock: 5 },
  { id: 'pancake',  n: '팬케이크',      e: '🥞', need: [['prod:egg', 1], ['prod:milk', 1], ['straw', 1]], mul: 2.8, unlock: 9 },
  { id: 'cheese',   n: '치즈 그라탕',   e: '🧀', need: [['prod:milk', 2], ['potato', 1]], mul: 2.6, unlock: 11 },
  { id: 'honeytoast', n: '꿀 토스트',   e: '🍞', need: [['prod:honey', 1], ['prod:egg', 1]], mul: 3.0, unlock: 16 },
  { id: 'woolcake', n: '구름 케이크',   e: '☁️', need: [['prod:wool', 1], ['prod:milk', 1], ['prod:egg', 2]], mul: 3.2, unlock: 19 },
  { id: 'honeywine', n: '벌꿀술',       e: '🍯', need: [['prod:honey', 2], ['grape', 1]], mul: 3.4, unlock: 26 }
);
// 재료 이름: 생산물은 CMAP 에 없으므로 요리 패널에서 쓰는 표기를 확장
const PRODNAME = { 'prod:egg': '🥚 달걀', 'prod:milk': '🥛 우유', 'prod:wool': '🧶 양모', 'prod:honey': '🍯 꿀' };
function ingredientName(id) { return PRODNAME[id] || (id === 'fish' ? '🐟 물고기' : CMAP[id] ? CMAP[id].e + CMAP[id].n : id); }

// ---------- 메시 ----------
const FARM = { group: null, ani: [], zones: {} };
function rebuildFarm() {
  if (FARM.group) { scene.remove(FARM.group); }
  const g = new T.Group(); FARM.ani = [];
  // 울타리와 헛간
  const barn = new T.Mesh(new T.BoxGeometry(3.4, 2.4, 5), new T.MeshLambertMaterial({ color: 0xb23a2a })); barn.position.set(22.5, 1.2, 0.4); g.add(barn);
  const roof = new T.Mesh(new T.ConeGeometry(3.6, 1.5, 4), new T.MeshLambertMaterial({ color: 0x5a3a2a })); roof.position.set(22.5, 3.1, 0.4); roof.rotation.y = Math.PI / 4; roof.scale.z = 1.35; g.add(roof);
  for (let z = -6; z <= 7; z += 1.6) { const p = new T.Mesh(new T.BoxGeometry(0.15, 1, 0.15), new T.MeshLambertMaterial({ color: 0x8a6a3a })); p.position.set(16, 0.5, z); g.add(p); }
  const rail = new T.Mesh(new T.BoxGeometry(0.1, 0.1, 13.6), new T.MeshLambertMaterial({ color: 0x8a6a3a })); rail.position.set(16, 0.8, 0.6); g.add(rail);
  const sign = emojiSprite('🐄'); sign.position.set(16, 2, -6.5); g.add(sign);
  ANIMALS.forEach(a => {
    const f = farmOf(a.id);
    for (let k = 0; k < f.n; k++) {
      const s = emojiSprite(a.e); s.scale.set(1.0, 1.0, 1); s.position.set(19 + Math.random() * 3, 0.6, a.z + (Math.random() - 0.5) * 2); s.userData.vx = (Math.random() - 0.5); s.userData.vz = (Math.random() - 0.5); s.userData.zc = a.z; g.add(s); FARM.ani.push(s);
    }
  });
  g.traverse(o => { if (o.isMesh || o.isSprite) o.userData.farm = true; });
  scene.add(g); FARM.group = g;
}
START_HOOKS.push(rebuildFarm);
let farmT = 0;
TICK_HOOKS.push(dt => {
  FARM.ani.forEach(s => {
    s.position.x += s.userData.vx * dt * 0.6; s.position.z += s.userData.vz * dt * 0.6;
    if (s.position.x < 17 || s.position.x > 21.2) s.userData.vx *= -1;
    if (Math.abs(s.position.z - s.userData.zc) > 1.2) s.userData.vz *= -1;
    s.position.y = 0.6 + Math.abs(Math.sin(performance.now() / 300 + s.position.x * 3)) * 0.12;
    if (Math.random() < dt * 0.4) { s.userData.vx = (Math.random() - 0.5); s.userData.vz = (Math.random() - 0.5); }
  });
  farmT -= dt;
  if (farmT <= 0 && UI.cur === 'farm') { farmT = 1; PANEL_EXT.farm(); }
});
TAP_HOOKS.push(function (ray) {
  if (!FARM.group) return false;
  const objs = []; FARM.group.traverse(o => { if (o.isMesh || o.isSprite) objs.push(o); });
  if (!ray.intersectObjects(objs, false)[0]) return false;
  PANEL_EXT.farm(); return true;
});

// ---------- 패널 ----------
PANEL_EXT.farm = function () {
  UI.cur = 'farm'; UI.panel.style.display = 'flex';
  const now = Date.now();
  let h = head('🐄 목장 <small style="opacity:.7">먹이 ' + S.farmFeeds + '회 · 수확 ' + S.farmCollected + '개</small>');
  h += '<div style="display:flex;gap:6px;margin-bottom:8px"><button class="btn g" id="fmFeed" style="flex:1;padding:8px">🌾 먹이 주기</button><button class="btn o" id="fmGet" style="flex:1;padding:8px">🧺 모두 거두기</button></div>';
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:6px">먹이는 마리당 작물 1개 (가장 싼 것부터). 한 번에 10분, 최대 60분까지 쌓여요.</div>';
  h += ANIMALS.map(a => {
    const f = farmOf(a.id), left = Math.max(0, f.fed - now), rd = readyCount(a), cap = f.n >= 8;
    return '<div style="margin:6px 0;padding:8px;background:#ffffff10;border-radius:8px"><div style="display:flex;justify-content:space-between;align-items:center"><span>' + a.e + ' <b>' + a.n + '</b> ×' + f.n + (f.n ? ' <small>(' + a.pe + ' ' + SBX.fmt(prodValue(a)) + ')</small>' : '') + '</span><button class="btn ' + (cap ? '' : 'g') + '" data-fa="' + a.id + '" ' + (cap ? 'disabled' : '') + ' style="padding:4px 8px">' + (cap ? '최대' : '구입 💰' + SBX.fmt(animalCost(a))) + '</button></div>' + (f.n ? '<div style="font-size:12px;margin-top:4px">' + (left > 0 ? '🌾 먹이 ' + Math.ceil(left / 60000) + '분 남음' : '<span style="color:#fca5a5">배고파요</span>') + ' · ' + a.pe + ' 수확 가능 <b>' + rd + '</b>개 · 주기 ' + Math.round(a.every / 1000 / Math.max(1, 1)) + '초/마리</div>' : '') + '</div>';
  }).join('');
  UI.box.innerHTML = h; bindX();
  document.getElementById('fmFeed').onclick = () => { feedAnimals(); PANEL_EXT.farm(); };
  document.getElementById('fmGet').onclick = () => { collectFarm(); PANEL_EXT.farm(); };
  UI.box.querySelectorAll('[data-fa]').forEach(b => b.onclick = () => { buyAnimal(b.dataset.fa); PANEL_EXT.farm(); });
};
/* ============================================================
   깜짝 이벤트: 몇 분마다 정원에 무슨 일이 생겨요
   - 유성우 / 행운의 클로버 / 보급 상자 / 여우 / 황금 비 / 꿀벌 떼
   - 화면의 반짝이는 것을 직접 탭해서 얻어요 (제한 시간 있음)
   - 줍기 시스템(addPickup)은 땅 파기 모듈에서도 같이 써요
   ============================================================ */
extendDefault({ ev: {}, evTotal: 0 });
SAVE_FIX.push(s => { if (!s.ev || typeof s.ev !== 'object' || Array.isArray(s.ev)) s.ev = {}; s.evTotal = s.evTotal | 0; });

const PK = { list: [], next: 90 + Math.random() * 60 };
// kind 마다 모양/탭 동작이 다른 줍기 물체
function addPickup(o) {
  // o: { emoji, x, z, y, ttl, onTap(p), float, fall, label }
  const sp = emojiSprite(o.emoji); sp.scale.set(o.size || 1.2, o.size || 1.2, 1);
  sp.position.set(o.x, o.fall ? o.y || 12 : o.y || 0.8, o.z);
  sp.userData.pk = true; scene.add(sp);
  const p = Object.assign({ mesh: sp, age: 0, ttl: 20, base: o.y || 0.8 }, o);
  PK.list.push(p); return p;
}
function removePickup(p) { scene.remove(p.mesh); const i = PK.list.indexOf(p); if (i >= 0) PK.list.splice(i, 1); }
TICK_HOOKS.push(dt => {
  for (let i = PK.list.length - 1; i >= 0; i--) {
    const p = PK.list[i]; p.age += dt;
    if (p.fall && p.mesh.position.y > p.base) p.mesh.position.y = Math.max(p.base, p.mesh.position.y - dt * (p.fallSpeed || 9));
    else if (p.float !== false) p.mesh.position.y = p.base + Math.sin(performance.now() / 300 + i) * 0.15;
    if (p.move) p.move(p, dt);
    if (p.ttl - p.age < 4) p.mesh.visible = Math.floor(p.age * 6) % 2 === 0;       // 사라지기 직전에 깜빡임
    if (p.age >= p.ttl) { if (p.onExpire) p.onExpire(p); removePickup(p); }
  }
  evTick(dt);
});
TAP_HOOKS.push(function (ray) {
  if (!PK.list.length) return false;
  const objs = PK.list.map(p => p.mesh);
  const hit = ray.intersectObjects(objs, false)[0];
  if (!hit) return false;
  const p = PK.list.find(x => x.mesh === hit.object);
  if (!p) return false;
  const keep = p.onTap(p);
  if (!keep) removePickup(p);
  return true;
});

// ---------- 이벤트 정의 ----------
const rnd = (a, b) => a + Math.random() * (b - a);
const evMoney = m => Math.floor(m * Math.pow(2.2, Math.min(16, S.rebirth)) * (1 + 0.05 * S.rebirth));
function giveRandomReward(tier) {
  // tier 0..2: 보상 하나를 뽑아 지급하고 문장을 돌려준다
  const r = Math.random();
  if (r < 0.34) { const v = evMoney([2500, 25000, 300000][tier]); S.money += v; return '💰 ' + SBX.fmt(v); }
  if (r < 0.52) { const f = FERTS[Math.min(FERTS.length - 1, Math.floor(rnd(0, 2 + tier * 1.2)))]; S.ferts[f.id] = (S.ferts[f.id] | 0) + 1 + tier; return f.e + ' ' + f.n + ' ×' + (1 + tier); }
  if (r < 0.70) { const v = [20, 120, 700][tier] * (1 + S.rebirth); S.compost += v; return '🪣 퇴비 ' + v; }
  if (r < 0.86) { const k = ['worm', 'corn', 'gold'][Math.min(2, tier)]; S.bait[k] += 4 + tier * 4; return BAITS[k].e + ' ' + BAITS[k].n + ' ×' + (4 + tier * 4); }
  if (r < 0.97) { const c = CROPS[Math.min(CROPS.length - 1, Math.floor(rnd(3, 12 + tier * 10)))]; S.seeds[c.id] = (S.seeds[c.id] | 0) + 3; return c.e + ' ' + c.n + ' 씨앗 ×3'; }
  S.sprouts += 1; return '🌱 환생 새싹 +1';
}
const EVENTS = [
  { id: 'meteor', n: '유성우', e: '🌠', w: 3, night: true, run() {
      SBX.banner('🌠 유성우!<br><small style="font-size:14px">떨어지는 별똥별을 탭하세요</small>', 2400);
      for (let k = 0; k < 8; k++) addPickup({ emoji: '⭐', x: rnd(-12, 12), z: rnd(-11, 11), y: rnd(10, 18), fall: true, fallSpeed: rnd(4, 7), ttl: 28, size: 1.1,
        onTap() { const t = giveRandomReward(1); SBX.toast('⭐ 별똥별! ' + t, '#fde047'); Snd.harvest(); return false; } });
    } },
  { id: 'clover', n: '행운의 클로버', e: '🍀', w: 4, run() {
      const idx = []; S.plots.forEach((p, i) => { if (p && i < S.unlocked && prog(p) < 1) idx.push(i); });
      if (!idx.length) return false;
      const i = idx[Math.floor(Math.random() * idx.length)], tp = tiles[i].position;
      SBX.toast('🍀 행운의 클로버가 나타났어요!', '#86efac');
      addPickup({ emoji: '🍀', x: tp.x, z: tp.z, y: 1.6, ttl: 25, size: 1.0,
        onTap() { const pl = S.plots[i]; if (pl) { pl.fx = 'luck'; markFx(i); } SBX.toast('🍀 이 밭의 작물에 행운이 깃들었어요 (황금 변이 확률 상승)', '#86efac'); Snd.hatch(); return false; } });
    } },
  { id: 'drop', n: '보급 상자', e: '📦', w: 4, run() {
      SBX.toast('📦 하늘에서 보급 상자가 떨어졌어요!', '#fde047');
      addPickup({ emoji: '📦', x: rnd(-9, 9), z: rnd(-8, 8), y: 14, fall: true, fallSpeed: 6, ttl: 45, size: 1.5, base: 0.9,
        onTap() { const a = giveRandomReward(1), b = giveRandomReward(0); SBX.banner('📦 상자 열림!<br><small style="font-size:14px">' + a + ' · ' + b + '</small>', 2600); Snd.hatch(); return false; } });
    } },
  { id: 'rain', n: '황금 비', e: '💰', w: 2, run() {
      SBX.banner('💰 황금 비!<br><small style="font-size:14px">떨어지는 동전을 탭하세요</small>', 2200);
      for (let k = 0; k < 14; k++) setTimeout(() => addPickup({ emoji: '🪙', x: rnd(-13, 13), z: rnd(-11, 11), y: rnd(9, 14), fall: true, fallSpeed: rnd(5, 8), ttl: 14, size: 0.9,
        onTap() { const v = evMoney(900); S.money += v; Snd.tone(1100, 0.06, 'square', 0.04); SBX.toast('🪙 +' + SBX.fmt(v), '#fde047'); refreshBar(); return false; } }), k * 350);
    } },
  { id: 'fox', n: '여우 침입', e: '🦊', w: 3, run() {
      if (S.bag.length < 3) return false;
      SBX.toast('🦊 여우가 가방을 노리고 있어요! 두 번 탭해서 쫓아내세요', '#fca5a5');
      let hp = 2; const dir = Math.random() < 0.5 ? -1 : 1;
      addPickup({ emoji: '🦊', x: dir * 14, z: rnd(-4, 4), y: 0.7, ttl: 11, size: 1.4, float: false,
        move(p, dt) { p.mesh.position.x -= dir * dt * 1.5; p.mesh.position.y = 0.7 + Math.abs(Math.sin(p.age * 8)) * 0.3; },
        onTap(p) { hp--; Snd.tone(300, 0.08, 'square', 0.05, -100); if (hp > 0) { SBX.toast('🦊 한 번 더!', '#fde68a'); return true; } const t = giveRandomReward(0); SBX.toast('🦊 쫓아냈다! 놓고 간 선물: ' + t, '#86efac'); return false; },
        onExpire() { const k = Math.floor(Math.random() * S.bag.length), f = S.bag.splice(k, 1)[0]; if (f) { SBX.toast('🦊 여우가 ' + f.e + ' ' + f.n + '을(를) 가져갔어요…', '#fca5a5'); refreshBar(); } } });
    } },
  { id: 'bees', n: '꿀벌 떼', e: '🐝', w: 3, run() {
      let n = 0; S.plots.forEach((p, i) => { if (p && i < S.unlocked && prog(p) < 1) { p.t0 -= (CMAP[p.s].dur) * 60; n++; } });
      if (!n) return false;
      SBX.toast('🐝 꿀벌들이 꽃가루를 옮겨요! 자라는 작물 ' + n + '개의 성장이 6% 빨라졌어요', '#fde047'); return true;
    } },
  { id: 'rainbow', n: '무지개 아이', e: '🌈', w: 1, run() {
      SBX.banner('🌈 무지개 요정이 나타났어요!', 2200);
      addPickup({ emoji: '🧚', x: rnd(-8, 8), z: rnd(-6, 6), y: 2.2, ttl: 18, size: 1.5,
        move(p, dt) { p.mesh.position.x += Math.sin(p.age * 1.7) * dt * 3; p.mesh.position.z += Math.cos(p.age * 1.3) * dt * 3; },
        onTap() { const a = giveRandomReward(2), b = giveRandomReward(2); SBX.banner('🧚 요정의 선물!<br><small style="font-size:14px">' + a + ' · ' + b + '</small>', 2800); Snd.hatch(); return false; } });
    } }
];
function fireEvent(id) {
  const evs = id ? EVENTS.filter(e => e.id === id) : EVENTS.filter(e => !e.night || dayFactor() < 0.4);
  if (!evs.length) return false;
  let ev;
  if (id) ev = evs[0]; else { let r = Math.random() * evs.reduce((a, e) => a + e.w, 0); ev = evs.find(e => (r -= e.w) <= 0) || evs[0]; }
  const res = ev.run();
  if (res === false) return false;
  S.ev[ev.id] = (S.ev[ev.id] | 0) + 1; S.evTotal++; persist();
  return ev.id;
}
function evTick(dt) {
  PK.next -= dt;
  if (PK.next > 0) return;
  PK.next = 150 + Math.random() * 200;
  if (UI.cur) { PK.next = 30; return; }              // 패널을 열어 둔 동안에는 미룬다
  fireEvent();
}
// 환생하면 남은 물체 정리
const _dr3 = doRebirth;
doRebirth = function () { const r = _dr3(); if (r) PK.list.slice().forEach(removePickup); return r; };
/* ============================================================
   땅 파기: 정원 둘레에 생기는 반짝이는 흙더미를 파면 보물이 나와요
   - 흙더미는 몇 분마다 생기고 최대 5개까지 남아요
   - 보물 지도 조각 4개를 모으면 보물 상자를 찾아가요
   ============================================================ */
extendDefault({ dig: { n: 0, maps: 0, chests: 0, fossils: {}, shovel: 0 } });
SAVE_FIX.push(s => {
  if (!s.dig || typeof s.dig !== 'object') s.dig = { n: 0, maps: 0, chests: 0, fossils: {}, shovel: 0 };
  ['n', 'maps', 'chests', 'shovel'].forEach(k => { s.dig[k] = s.dig[k] | 0; }); s.dig.shovel = Math.min(4, s.dig.shovel);
  if (!s.dig.fossils || typeof s.dig.fossils !== 'object') s.dig.fossils = {};
});
const FOSSILS = [
  { id: 'shell',  n: '조개 화석',     e: '🐚', v: 4000 },   { id: 'fern',   n: '고사리 화석',  e: '🌿', v: 12000 },
  { id: 'tooth',  n: '이빨 화석',     e: '🦷', v: 45000 },  { id: 'bone',   n: '공룡 뼈',      e: '🦴', v: 150000 },
  { id: 'amber',  n: '호박 속 곤충',  e: '🟠', v: 600000 }, { id: 'egg',    n: '화석 알',      e: '🥚', v: 2500000 },
  { id: 'crown',  n: '고대 왕관',     e: '👑', v: 20000000 }
];
const SHOVELS = [
  { n: '맨손',       cost: 0,        luck: 0 },       { n: '나무 삽',   cost: 30000,    luck: 0.1 },
  { n: '철 삽',      cost: 600000,   luck: 0.22 },    { n: '다이아 삽', cost: 20000000, luck: 0.4 },
  { n: '전설의 삽',  cost: 800000000, luck: 0.7 }
];
const DIG = { spots: [], next: 45 };
const digMoney = m => Math.floor(m * Math.pow(2.3, Math.min(16, S.rebirth)));
function digReward(luck) {
  const L = luck + SHOVELS[S.dig.shovel].luck, r = Math.random() * (1 + L * 0.5);
  if (r < 0.30) { const v = digMoney(2000 * (1 + L)); S.money += v; return { t: '💰 ' + SBX.fmt(v), big: false }; }
  if (r < 0.46) { const c = Math.floor(Math.random() * 6 + 4 * (1 + L)); S.bait.worm += c; return { t: '🪱 지렁이 ×' + c, big: false }; }
  if (r < 0.60) { const v = 25 + 15 * S.rebirth; S.compost += v; return { t: '🪣 퇴비 ' + v, big: false }; }
  if (r < 0.72) { const c = CROPS[Math.min(CROPS.length - 1, Math.floor(Math.random() * 14 + 4 * L))]; S.seeds[c.id] = (S.seeds[c.id] | 0) + 2; return { t: '📦 ' + c.e + ' ' + c.n + ' 씨앗 ×2', big: false }; }
  if (r < 0.90) {
    const fi = Math.min(FOSSILS.length - 1, Math.floor(Math.pow(Math.random(), 1.6 + 0.0) * (3 + L * 4)));
    const f = FOSSILS[fi], v = Math.floor(f.v * (1 + 0.3 * S.rebirth));
    S.bag.push({ n: f.n, e: f.e, v, id: 'fossil:' + f.id }); S.dig.fossils[f.id] = (S.dig.fossils[f.id] | 0) + 1;
    return { t: f.e + ' ' + f.n + ' 발견! (가치 ' + SBX.fmt(v) + ')', big: fi >= 3 };
  }
  if (r < 0.97 + L * 0.01) { S.dig.maps++; return { t: '🗺 보물 지도 조각 (' + (S.dig.maps % 4 === 0 ? 4 : S.dig.maps % 4) + '/4)', big: false }; }
  S.sprouts++; return { t: '🌱 환생 새싹!', big: true };
}
function spawnSpot() {
  if (DIG.spots.length >= 5) return;
  // 밭(x±8, z±10)과 낚시터/목장/주민 근처를 피해 정원 바깥 풀밭에 만든다
  let x = 0, z = 0, ok = false;
  for (let t = 0; t < 30 && !ok; t++) {
    x = rnd(-23, 23); z = rnd(-13, 13);
    ok = !(Math.abs(x) < 9.5 && Math.abs(z) < 12.8) && Math.hypot(x + 19, z - 2) > 5.5 && !(x > 15 && x < 25 && z > -7 && z < 8) && !(x > 12 && x < 24 && z < -6.5 && z > -12) && x < 23;
  }
  if (!ok) return;
  const p = addPickup({ emoji: '✨', x, z, y: 0.5, ttl: 600, size: 1.0, float: true, label: 'dig',
    onTap(pp) { return digHere(pp); } });
  DIG.spots.push(p);
}
function digHere(p) {
  const r = digReward(0); S.dig.n++;
  Snd.plant();
  if (S.dig.maps >= 4) {
    S.dig.maps -= 4; S.dig.chests++;
    const v = digMoney(600000), s2 = 1 + Math.floor(S.rebirth / 3);
    S.money += v; S.sprouts += s2; S.compost += 300;
    SBX.banner('🏴‍☠️ 보물 상자 발견!<br><small style="font-size:14px">💰 ' + SBX.fmt(v) + ' · 🌱 ' + s2 + ' · 🪣 300</small>', 3200); Snd.hatch();
  } else SBX.toast('⛏️ ' + r.t, r.big ? '#fde047' : '#e7d3a8');
  DIG.spots = DIG.spots.filter(x => x !== p);
  persist(); refreshBar(); return false;
}
TICK_HOOKS.push(dt => {
  DIG.next -= dt;
  if (DIG.next <= 0) { DIG.next = 120 + Math.random() * 120; spawnSpot(); }
  DIG.spots = DIG.spots.filter(p => PK.list.includes(p));
});
START_HOOKS.push(() => { DIG.spots = []; DIG.next = 8; });
PANEL_EXT.dig = function () {
  UI.cur = 'dig'; UI.panel.style.display = 'flex';
  const sh = SHOVELS[S.dig.shovel], nx = SHOVELS[S.dig.shovel + 1];
  let h = head('⛏️ 땅 파기 <small style="opacity:.7">판 횟수 ' + S.dig.n + '</small>');
  h += '<div style="padding:8px;background:#ffffff10;border-radius:8px;margin-bottom:8px">흙더미 ✨가 정원 바깥 풀밭에 몇 분마다 생겨요. 지금 <b>' + DIG.spots.length + '</b>개 남아 있어요.<br>🗺 지도 조각 <b>' + S.dig.maps + '</b>개 (4개마다 보물 상자) · 찾은 상자 ' + S.dig.chests + '개</div>';
  h += '<div style="padding:8px;background:#ffffff10;border-radius:8px;margin-bottom:8px">🪏 <b>' + sh.n + '</b> (운 +' + Math.round(sh.luck * 100) + '%)' + (nx ? ' <button class="btn" id="dgUp" style="padding:4px 8px">업그레이드 💰' + SBX.fmt(nx.cost) + '</button>' : ' <small>최고 단계</small>') + '</div>';
  h += '<div style="font-weight:900;margin:6px 0">🦴 화석 도감 ' + Object.keys(S.dig.fossils).length + '/' + FOSSILS.length + '</div>';
  h += FOSSILS.map(f => { const n = S.dig.fossils[f.id] | 0; return '<div style="margin:4px 0;opacity:' + (n ? 1 : 0.4) + '">' + (n ? f.e + ' ' + f.n + ' ×' + n : '❔ ???') + ' <small>(' + SBX.fmt(f.v) + ')</small></div>'; }).join('');
  UI.box.innerHTML = h; bindX();
  const up = document.getElementById('dgUp'); if (up) up.onclick = () => { if (S.money < nx.cost) { Snd.no(); SBX.toast('돈이 부족해요'); return; } S.money -= nx.cost; S.dig.shovel++; persist(); refreshBar(); Snd.hatch(); PANEL_EXT.dig(); };
};
/* ============================================================
   곤충 채집: 정원 위를 날아다니는 곤충을 잠자리채로 잡아요
   - 곤충 24종: 계절과 시간대마다 나타나는 종류가 달라요
   - 잠자리채 5단계 / 곤충 도감 / 잡은 곤충은 가방에 들어가 팔 수 있어요
   - 줍기 시스템(addPickup)을 같이 사용해요
   ============================================================ */
extendDefault({ bugDex: {}, bugBest: {}, net: 0, bugCaught: 0, bugMiss: 0 });
SAVE_FIX.push(s => {
  if (!s.bugDex || typeof s.bugDex !== 'object' || Array.isArray(s.bugDex)) s.bugDex = {};
  if (!s.bugBest || typeof s.bugBest !== 'object' || Array.isArray(s.bugBest)) s.bugBest = {};
  s.net = Math.max(0, Math.min(4, s.net | 0)); s.bugCaught = s.bugCaught | 0; s.bugMiss = s.bugMiss | 0;
});

// season: 0 봄 1 여름 2 가을 3 겨울 / -1 사계절.  time: day | night | any.  rar 0~3, spd 날아가는 속도, v 판매가
const INSECTS = [
  { id: 'ant',       n: '일개미',       e: '🐜', rar: 0, season: -1, time: 'day',   spd: 0.8, v: 60 },
  { id: 'fly',       n: '파리',         e: '🪰', rar: 0, season: 1,  time: 'day',   spd: 2.2, v: 40 },
  { id: 'cricket',   n: '귀뚜라미',     e: '🦗', rar: 0, season: 2,  time: 'night', spd: 1.6, v: 120 },
  { id: 'grasshop',  n: '메뚜기',       e: '🦗', rar: 0, season: 2,  time: 'day',   spd: 1.8, v: 110 },
  { id: 'worm',      n: '배추벌레',     e: '🐛', rar: 0, season: 0,  time: 'day',   spd: 0.5, v: 90 },
  { id: 'snail',     n: '달팽이',       e: '🐌', rar: 0, season: 0,  time: 'any',   spd: 0.3, v: 150 },
  { id: 'ladybug',   n: '무당벌레',     e: '🐞', rar: 1, season: 0,  time: 'day',   spd: 1.0, v: 500 },
  { id: 'bee',       n: '꿀벌',         e: '🐝', rar: 1, season: 1,  time: 'day',   spd: 2.0, v: 650 },
  { id: 'butterfly', n: '호랑나비',     e: '🦋', rar: 1, season: 0,  time: 'day',   spd: 1.4, v: 800 },
  { id: 'dragonfly', n: '잠자리',       e: '🦟', rar: 1, season: 2,  time: 'day',   spd: 2.6, v: 720 },
  { id: 'beetle',    n: '장수풍뎅이',   e: '🪲', rar: 1, season: 1,  time: 'night', spd: 1.1, v: 1100 },
  { id: 'mantis',    n: '사마귀',       e: '🦗', rar: 1, season: 2,  time: 'day',   spd: 1.3, v: 900 },
  { id: 'moth',      n: '불나방',       e: '🦋', rar: 1, season: -1, time: 'night', spd: 1.6, v: 700 },
  { id: 'cicada',    n: '매미',         e: '🪰', rar: 1, season: 1,  time: 'day',   spd: 1.2, v: 850 },
  { id: 'firefly',   n: '반딧불이',     e: '✨', rar: 2, season: 1,  time: 'night', spd: 0.9, v: 4800 },
  { id: 'stagbeet',  n: '사슴벌레',     e: '🪲', rar: 2, season: 1,  time: 'night', spd: 1.0, v: 6200 },
  { id: 'scorpion',  n: '전갈',         e: '🦂', rar: 2, season: -1, time: 'night', spd: 1.4, v: 7500 },
  { id: 'spider',    n: '황금 거미',    e: '🕷️', rar: 2, season: 2,  time: 'any',   spd: 1.5, v: 5400 },
  { id: 'snowfly',   n: '눈벌레',       e: '❄️', rar: 2, season: 3,  time: 'day',   spd: 1.2, v: 6800 },
  { id: 'blueb',     n: '푸른 나비',    e: '🦋', rar: 2, season: 0,  time: 'day',   spd: 1.5, v: 9500 },
  { id: 'rainbowb',  n: '무지개 나비',  e: '🌈', rar: 3, season: -1, time: 'day',   spd: 2.4, v: 80000 },
  { id: 'goldbeet',  n: '황금 풍뎅이',  e: '🟡', rar: 3, season: 1,  time: 'any',   spd: 2.0, v: 150000 },
  { id: 'moonmoth',  n: '달빛 나방',    e: '🌙', rar: 3, season: -1, time: 'night', spd: 2.2, v: 320000 },
  { id: 'phoenixf',  n: '불사조 반딧불', e: '🔥', rar: 3, season: 3,  time: 'night', spd: 2.6, v: 1500000 }
];
const INS_MAP = {}; INSECTS.forEach(b => { INS_MAP[b.id] = b; });
const NETS = [
  { n: '맨손',          cost: 0,         catch: 0.55, size: 1.0 },
  { n: '대나무 잠자리채', cost: 8000,      catch: 0.68, size: 1.1 },
  { n: '그물 잠자리채',  cost: 250000,    catch: 0.80, size: 1.25 },
  { n: '은빛 잠자리채',  cost: 9000000,   catch: 0.90, size: 1.4 },
  { n: '황금 잠자리채',  cost: 400000000, catch: 0.98, size: 1.6 }
];
const BUG = { next: 25 };
const bugWeight = (b, night, season) => {
  let w = [10, 5, 1.6, 0.35][b.rar];
  if (b.season >= 0) w *= b.season === season ? 2.4 : 0.18;
  if (b.time === 'night') w *= night ? 2.2 : 0.05; else if (b.time === 'day') w *= night ? 0.06 : 1.6;
  return w;
};
function pickInsect() {
  const night = dayFactor() < 0.35, season = SEASON_ORDER.indexOf(curSeason());
  const ws = INSECTS.map(b => bugWeight(b, night, season)), tot = ws.reduce((a, b) => a + b, 0);
  let r = Math.random() * tot;
  for (let i = 0; i < INSECTS.length; i++) { r -= ws[i]; if (r <= 0) return INSECTS[i]; }
  return INSECTS[0];
}
function insectSize(b) { return Math.round((0.6 + Math.random() * 0.9) * 10) / 10; }   // cm 단위의 몸길이
function spawnInsect(force) {
  const b = force ? INS_MAP[force] : pickInsect();
  const startSide = Math.random() < 0.5 ? -1 : 1;
  let fleeing = false, escapes = 0;
  addPickup({ emoji: b.e, x: startSide * rnd(14, 17), z: rnd(-8, 8), y: rnd(1.2, 3.2), ttl: 26, size: 1.0 + NETS[S.net].size * 0.15, float: false, bugId: b.id,
    move(p, dt) {
      const t = p.age, sp = b.spd * (fleeing ? 3 : 1);
      p.mesh.position.x += (Math.sin(t * 0.9 + b.spd) * 1.4 - startSide * 0.45) * dt * sp;
      p.mesh.position.z += Math.cos(t * 1.3 + b.spd * 2) * dt * sp * 1.2;
      p.mesh.position.y = Math.max(0.5, 1.8 + Math.sin(t * 2.4 + b.spd) * 0.9 * (b.id === 'snail' || b.id === 'ant' || b.id === 'worm' ? 0.1 : 1));
      if (Math.abs(p.mesh.position.x) > 22 && p.age > 3) p.age = p.ttl;      // 멀리 날아가면 사라진다
    },
    onTap(p) {
      const ok = Math.random() < NETS[S.net].catch - escapes * 0.12 + (S.pets.indexOf('ladybug') >= 0 ? 0.06 : 0);
      if (!ok) {
        S.bugMiss++; escapes++; fleeing = true; Snd.no();
        if (escapes >= 2) { SBX.toast(b.e + ' ' + b.n + '이(가) 도망갔어요…', '#fca5a5'); return false; }
        SBX.toast('앗, 놓쳤다! 한 번 더!', '#fde68a'); return true;
      }
      catchInsect(b); return false;
    } });
}
function catchInsect(b) {
  const sz = insectSize(b), first = !(S.bugDex[b.id] | 0);
  S.bugDex[b.id] = (S.bugDex[b.id] | 0) + 1; S.bugCaught++;
  const rec = sz > (S.bugBest[b.id] || 0); if (rec) S.bugBest[b.id] = sz;
  const v = Math.floor(b.v * (0.7 + sz * 0.5) * (1 + 0.15 * S.rebirth));
  S.bag.push({ n: b.n + ' ' + sz + 'cm', e: b.e, v, id: 'bug:' + b.id });
  if (S.bag.length > 500) S.bag.splice(0, S.bag.length - 500);
  (b.rar >= 2 ? Snd.hatch : Snd.harvest).call(Snd);
  SBX.toast(b.e + ' ' + b.n + ' ' + sz + 'cm 포획!' + (first ? ' ✨신종 발견!' : rec ? ' (신기록)' : ''), b.rar >= 2 ? '#fde047' : '#bbf7d0');
  if (first) { const bonus = Math.floor(b.v * 4 * (1 + S.rebirth)); S.money += bonus; SBX.toast('도감 등록 보너스 💰' + SBX.fmt(bonus), '#fde047'); }
  if (b.rar === 3) SBX.banner('🦋 전설의 곤충!<br><small style="font-size:14px">' + b.n + '</small>', 2600);
  persist(); refreshBar();
}
TICK_HOOKS.push(dt => {
  BUG.next -= dt;
  if (BUG.next > 0) return;
  BUG.next = 35 + Math.random() * 55;
  if (PK.list.filter(p => p.bugId).length >= 3) return;
  if (!UI.cur) spawnInsect();
});
START_HOOKS.push(() => { BUG.next = 12; });
// 환생 후에도 같은 곤충이 이어서 나오도록 별도 초기화는 하지 않는다

PANEL_EXT.bugs = function () {
  UI.cur = 'bugs'; UI.panel.style.display = 'flex';
  const nt = NETS[S.net], nx = NETS[S.net + 1], got = Object.keys(S.bugDex).length;
  const seasonName = SEASONS[curSeason()].n;
  let h = head('🦋 곤충 도감 <small style="opacity:.7">' + got + '/' + INSECTS.length + ' · 포획 ' + S.bugCaught + ' · 놓침 ' + S.bugMiss + '</small>');
  h += '<div style="font-size:12px;opacity:.8;margin-bottom:6px">정원 위를 날아다니는 곤충을 탭하세요. 지금은 ' + seasonName + ' · ' + (dayFactor() < 0.35 ? '밤' : '낮') + '이에요.</div>';
  h += '<div style="padding:8px;background:#ffffff10;border-radius:8px;margin-bottom:8px">🥅 <b>' + nt.n + '</b> (성공 확률 ' + Math.round(nt.catch * 100) + '%)' + (nx ? ' <button class="btn" id="bgUp" style="padding:4px 8px">업그레이드 💰' + SBX.fmt(nx.cost) + '</button>' : ' <small>최고 단계</small>') + '</div>';
  h += INSECTS.map(b => {
    const n = S.bugDex[b.id] | 0, sn = b.season < 0 ? '사계절' : SEASONS[SEASON_ORDER[b.season]].n.replace(/[^가-힣]/g, ''), tm = b.time === 'night' ? '밤' : b.time === 'day' ? '낮' : '언제나';
    return n ? '<div style="margin:4px 0;padding:5px;background:#ffffff10;border-radius:8px">' + b.e + ' <b style="color:' + RAR_COL[b.rar] + '">' + b.n + '</b> <small>(' + RAR_NAME[b.rar] + ') ×' + n + ' · 최대 ' + S.bugBest[b.id] + 'cm · 💰' + SBX.fmt(b.v) + '</small></div>'
      : '<div style="margin:4px 0;opacity:.4">❔ ??? <small>(' + RAR_NAME[b.rar] + ' · ' + sn + ' · ' + tm + ')</small></div>';
  }).join('');
  UI.box.innerHTML = h; bindX();
  const up = document.getElementById('bgUp'); if (up) up.onclick = () => { if (S.money < nx.cost) { Snd.no(); SBX.toast('돈이 부족해요'); return; } S.money -= nx.cost; S.net++; persist(); refreshBar(); Snd.hatch(); PANEL_EXT.bugs(); };
};
/* ============================================================
   정원 로봇: 반복 작업을 대신 해 주는 일꾼
   - 심기 로봇 / 수확 로봇 / 물주기 로봇 / 청소 로봇(잡초·벌레)
   - 각 로봇은 5단계까지 업그레이드, 배터리가 닳으면 충전이 필요해요
   - 로봇은 한 번에 한 칸씩, 일정 간격으로 일해요 (직접 하는 것보다 느린 대신 쉬지 않아요)
   ============================================================ */
extendDefault({ bots: {}, botWork: 0, botCharge: 0 });
SAVE_FIX.push(s => {
  if (!s.bots || typeof s.bots !== 'object' || Array.isArray(s.bots)) s.bots = {};
  s.botWork = s.botWork | 0; s.botCharge = s.botCharge | 0;
  Object.keys(s.bots).forEach(k => { const b = s.bots[k]; if (!b || typeof b !== 'object') { delete s.bots[k]; return; } b.lv = Math.max(0, Math.min(5, b.lv | 0)); b.bat = Math.max(0, Math.min(100, +b.bat || 0)); b.on = b.on !== false; });
});
const BOTS = [
  { id: 'planter',   n: '심기 로봇',   e: '🤖', unlock: '심기', base: 100000,   grow: 6, every: [0, 9, 7, 5.5, 4, 3], desc: '빈 밭에 선택한 씨앗을 심어요' },
  { id: 'harvester', n: '수확 로봇',   e: '🦾', unlock: '수확', base: 250000,   grow: 6, every: [0, 8, 6, 4.5, 3, 2], desc: '다 익은 작물을 거둬요' },
  { id: 'waterer',   n: '물주기 로봇', e: '🚿', unlock: '물주기', base: 800000, grow: 6, every: [0, 12, 9, 7, 5, 4], desc: '자라는 작물의 성장을 앞당겨요' },
  { id: 'cleaner',   n: '청소 로봇',   e: '🧹', unlock: '청소', base: 2000000,  grow: 6, every: [0, 14, 10, 7, 5, 4], desc: '잡초를 뽑고 벌레를 잡아요' }
];
const BOT_MAP = {}; BOTS.forEach(b => { BOT_MAP[b.id] = b; });
const botOf = id => { if (!S.bots[id]) S.bots[id] = { lv: 0, bat: 0, on: true, t: 0 }; return S.bots[id]; };
const botCost = d => Math.floor(d.base * Math.pow(d.grow, botOf(d.id).lv));
const BATTERY_COST = 40;                         // 작업 1회당 배터리 소모 (100 = 만충)
const chargeCost = d => Math.floor(d.base * 0.04 * (1 + botOf(d.id).lv));
function upgradeBot(id) {
  const d = BOT_MAP[id], b = botOf(id);
  if (b.lv >= 5) { SBX.toast('최고 단계예요'); return false; }
  const c = botCost(d);
  if (S.money < c) { SBX.toast('돈이 부족해요'); Snd.no(); return false; }
  S.money -= c; b.lv++; if (b.lv === 1) b.bat = 100; Snd.hatch(); persist(); refreshBar(); return true;
}
function chargeBot(id) {
  const d = BOT_MAP[id], b = botOf(id), c = chargeCost(d);
  if (b.lv < 1) return false;
  if (b.bat >= 100) { SBX.toast('이미 가득 충전됐어요'); return false; }
  if (S.money < c) { SBX.toast('돈이 부족해요'); Snd.no(); return false; }
  S.money -= c; b.bat = 100; S.botCharge++; Snd.plant(); persist(); refreshBar(); return true;
}
function botBatteryDrain(b) { b.bat = Math.max(0, b.bat - BATTERY_COST / 20 / (1 + b.lv * 0.35)); }   // 레벨이 높을수록 효율적
function botTick(d, dt) {
  const b = botOf(d.id);
  if (b.lv < 1 || !b.on || b.bat <= 0) return;
  b.t = (b.t || 0) + dt;
  if (b.t < d.every[b.lv]) return;
  b.t = 0;
  let did = false;
  if (d.id === 'planter') {
    let idx = -1;
    for (let k = 0; k < S.unlocked; k++) { if (!S.plots[k]) { idx = k; break; } }
    if (idx >= 0 && (S.seeds[S.sel] | 0) > 0) did = !!plantAt(idx, S.sel) || !!S.plots[idx];
  } else if (d.id === 'harvester') {
    for (let k = 0; k < S.unlocked; k++) { const p = S.plots[k]; if (p && prog(p) >= 1 && !fdGiantAt(k)) { harvest(k); did = true; break; } }
  } else if (d.id === 'waterer') {
    for (let k = 0; k < S.unlocked; k++) { const p = S.plots[k]; if (p && prog(p) < 1 && !p.botw) { p.t0 -= (p.rg2 ? CMAP[p.s].rg : CMAP[p.s].dur) * 80; p.botw = true; did = true; break; } }
  } else if (d.id === 'cleaner') {
    // 03d_pests 의 pestTap 이 잡초와 벌레를 모두 처리한다 (잡초를 먼저, 그다음 벌레)
    for (let k = 0; k < S.unlocked && !did; k++) { if (S.weeds[k]) did = !!pestTap(k); }
    for (let k = 0; k < S.unlocked && !did; k++) { const p = S.plots[k]; if (p && p.bug) did = !!pestTap(k); }
  }
  if (did) { botBatteryDrain(b); S.botWork++; botFx(d.id); }
}
// 로봇 모양: 정원 앞쪽을 돌아다니는 작은 상자 로봇 (일할 때 반짝)
const BOTM = {};
function buildBots() {
  Object.keys(BOTM).forEach(k => { scene.remove(BOTM[k]); delete BOTM[k]; });
  BOTS.forEach((d, k) => {
    const b = botOf(d.id); if (b.lv < 1) return;
    const g = new T.Group();
    const body = new T.Mesh(new T.BoxGeometry(0.8, 0.6, 0.8), new T.MeshLambertMaterial({ color: [0x5aa0e0, 0xe08a3a, 0x3ac0a0, 0xb06ae0][k] })); body.position.y = 0.55; g.add(body);
    const head = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), new T.MeshLambertMaterial({ color: 0xdddddd })); head.position.y = 1.15; g.add(head);
    const eye = new T.Mesh(new T.SphereGeometry(0.08, 6, 5), new T.MeshBasicMaterial({ color: 0x20ff80 })); eye.position.set(0.15, 1.2, 0.22); g.add(eye); g.userData.eye = eye;
    [-0.3, 0.3].forEach(x => { const w = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.14, 10), new T.MeshLambertMaterial({ color: 0x333333 })); w.rotation.z = Math.PI / 2; w.position.set(x, 0.18, 0); g.add(w); });
    g.position.set(-7 + k * 4.6, 0, 12.4); g.userData.k = k; scene.add(g); BOTM[d.id] = g;
  });
}
function botFx(id) { const g = BOTM[id]; if (g) g.userData.flash = 0.5; }
START_HOOKS.push(buildBots);
let botSave = 0;
TICK_HOOKS.push(dt => {
  BOTS.forEach(d => botTick(d, dt));
  const t = performance.now() / 400;
  Object.keys(BOTM).forEach(id => {
    const g = BOTM[id], b = botOf(id), k = g.userData.k;
    g.position.x = -7 + k * 4.6 + Math.sin(t * 0.5 + k * 2) * (b.on && b.bat > 0 ? 1.4 : 0);
    g.rotation.y = Math.cos(t * 0.5 + k * 2) * 0.6;
    if (g.userData.flash > 0) g.userData.flash -= dt;
    g.userData.eye.material.color.setHex(b.bat <= 0 ? 0xff3030 : g.userData.flash > 0 ? 0xffff40 : 0x20ff80);
    g.position.y = g.userData.flash > 0 ? 0.15 : 0;
  });
  botSave -= dt; if (botSave <= 0) { botSave = 5; if (UI.cur === 'bots') PANEL_EXT.bots(); }
});
const _upg = upgradeBot;
upgradeBot = function (id) { const r = _upg(id); if (r) buildBots(); return r; };

PANEL_EXT.bots = function () {
  UI.cur = 'bots'; UI.panel.style.display = 'flex';
  let h = head('🤖 정원 로봇 <small style="opacity:.7">작업 ' + SBX.fmt(S.botWork) + '회 · 충전 ' + S.botCharge + '회</small>');
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:6px">배터리가 다 닳면 멈춰요. 레벨이 높을수록 작업이 빠르고 배터리도 오래가요.</div>';
  h += BOTS.map(d => {
    const b = botOf(d.id), on = b.lv >= 1;
    return '<div style="margin:7px 0;padding:8px;background:#ffffff10;border-radius:8px"><div style="display:flex;justify-content:space-between;align-items:center"><span>' + d.e + ' <b>' + d.n + '</b> <small>Lv ' + b.lv + '/5' + (on ? ' · ' + d.every[b.lv] + '초마다' : '') + '</small></span>' + (on ? '<label style="font-size:12px"><input type="checkbox" data-bo="' + d.id + '" ' + (b.on ? 'checked' : '') + '> 작동</label>' : '') + '</div><div style="font-size:12px;opacity:.8;margin:3px 0">' + d.desc + '</div>' +
      (on ? '<div style="height:8px;background:#0006;border-radius:5px"><div style="height:8px;width:' + Math.round(b.bat) + '%;border-radius:5px;background:' + (b.bat > 30 ? '#22c55e' : '#ef4444') + '"></div></div><div style="font-size:11px;opacity:.7">배터리 ' + Math.round(b.bat) + '%</div>' : '') +
      '<div style="margin-top:4px"><button class="btn ' + (b.lv >= 5 ? '' : 'g') + '" data-bu="' + d.id + '" ' + (b.lv >= 5 ? 'disabled' : '') + ' style="padding:4px 8px;margin-right:4px">' + (b.lv >= 5 ? '최고 단계' : (on ? '업그레이드' : '구입') + ' 💰' + SBX.fmt(botCost(d))) + '</button>' + (on ? '<button class="btn o" data-bc="' + d.id + '" style="padding:4px 8px">🔋 충전 💰' + SBX.fmt(chargeCost(d)) + '</button>' : '') + '</div></div>';
  }).join('');
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-bu]').forEach(x => x.onclick = () => { upgradeBot(x.dataset.bu); PANEL_EXT.bots(); });
  UI.box.querySelectorAll('[data-bc]').forEach(x => x.onclick = () => { chargeBot(x.dataset.bc); PANEL_EXT.bots(); });
  UI.box.querySelectorAll('[data-bo]').forEach(x => x.onchange = () => { botOf(x.dataset.bo).on = x.checked; persist(); });
};
/* ============================================================
   📔 농장 일지: 계절 · 날씨 · 작물별로 내가 해 온 일을 기록하고 마일스톤 보상을 줘요
   - 수확 / 판매는 HARVEST_HOOKS · SELL_HOOKS 로, 날씨 경험 시간은 TICK_HOOKS 로 모아요
   ============================================================ */
// 허브 메뉴(HUB)는 04b_ui2 에서 만들어져서, 03 모듈은 여기에 모아 두었다가 04z_hubadd 에서 한 번에 넣어요
const HUB_ADD = [];
const ALM_BLANK = () => ({ seasons: {}, weather: {}, cropH: {}, cropBest: {}, claim: {}, days: 0, lastDay: '', bestV: 0, bestN: '' });
extendDefault({ alm: ALM_BLANK() });
SAVE_FIX.push(s => {
  const b = ALM_BLANK();
  if (!s.alm || typeof s.alm !== 'object' || Array.isArray(s.alm)) s.alm = b;
  ['seasons', 'weather', 'cropH', 'cropBest', 'claim'].forEach(k => { if (!s.alm[k] || typeof s.alm[k] !== 'object' || Array.isArray(s.alm[k])) s.alm[k] = {}; });
  s.alm.days = s.alm.days | 0; s.alm.bestV = +s.alm.bestV || 0;
  if (typeof s.alm.lastDay !== 'string') s.alm.lastDay = '';
  if (typeof s.alm.bestN !== 'string') s.alm.bestN = '';
});
function almSeason(id) { return S.alm.seasons[id] || (S.alm.seasons[id] = { h: 0, earn: 0, sold: 0, mut: 0 }); }
HARVEST_HOOKS.push(function (i, c, m, v) {
  const a = S.alm, sn = almSeason(curSeason());
  sn.h++;
  if (m && m.k > 1) sn.mut++;
  a.cropH[c.id] = (a.cropH[c.id] | 0) + 1;
  if (v > (a.cropBest[c.id] | 0)) a.cropBest[c.id] = v;
  if (v > a.bestV) { a.bestV = v; a.bestN = (m && m.n ? m.n + ' ' : '') + c.e + c.n; }
});
SELL_HOOKS.push(function (v, cnt) {
  const sn = almSeason(curSeason());
  sn.earn += v; sn.sold += cnt;
});
let almTick = 0;
TICK_HOOKS.push(function (dt) {
  almTick += dt;
  if (almTick < 1) return;
  const sec = Math.floor(almTick); almTick -= sec;
  const k = weather && weather.t ? weather.t : 'clear';
  S.alm.weather[k] = (S.alm.weather[k] | 0) + sec;
});
START_HOOKS.push(function () {
  if (S.alm.lastDay !== today()) { S.alm.lastDay = today(); S.alm.days++; persist(); }
});

// ---------- 마일스톤: 계절마다 수확 100 · 500 · 2,000 ----------
const ALM_STEPS = [
  { n: 100, m: 20000, t: '수확 100개' },
  { n: 500, m: 150000, t: '수확 500개' },
  { n: 2000, m: 1200000, t: '수확 2,000개', sprout: 1 }
];
function almReady(sid, st) { return (almSeason(sid).h | 0) >= st.n && !S.alm.claim[sid + ':' + st.n]; }
function almAnyReady() { return SEASON_ORDER.some(sid => ALM_STEPS.some(st => almReady(sid, st))); }
function almClaim(sid, n) {
  const st = ALM_STEPS.find(x => x.n === n);
  if (!st || !almReady(sid, st)) return false;
  S.alm.claim[sid + ':' + n] = 1;
  const v = dayMoney(st.m);
  S.money += v;
  if (st.sprout) S.sprouts += st.sprout;
  Snd.hatch(); persist(); refreshBar();
  SBX.toast('📔 ' + SEASONS[sid].n + ' ' + st.t + '! 💰 ' + SBX.fmt(v) + (st.sprout ? ' · 🌱 +' + st.sprout : ''), '#fde047');
  return true;
}
function almTopCrops(k) {
  return Object.keys(S.alm.cropH).filter(id => CMAP[id]).sort((a, b) => S.alm.cropH[b] - S.alm.cropH[a]).slice(0, k);
}
function almBar(pct, col) {
  return '<div style="height:7px;background:#0006;border-radius:4px;overflow:hidden"><div style="height:100%;width:' + Math.max(0, Math.min(100, pct)) + '%;background:' + (col || '#22c55e') + '"></div></div>';
}
let almTab = 'season';
PANEL_EXT.almanac = function () {
  UI.cur = 'almanac'; UI.panel.style.display = 'flex';
  const a = S.alm;
  let h = head('📔 농장 일지 <small style="opacity:.7">' + a.days + '일째 접속</small>');
  h += '<div style="display:flex;gap:5px;margin-bottom:8px">' + [['season', '🍂 계절'], ['weather', '🌦️ 날씨'], ['crop', '🌾 작물'], ['rec', '🏆 기록']].map(([k, t]) => '<button class="btn ' + (almTab === k ? 'g' : '') + '" data-at="' + k + '" style="flex:1;padding:5px 2px;font-size:12px">' + t + '</button>').join('') + '</div>';
  if (almTab === 'season') {
    const mx = Math.max(1, ...SEASON_ORDER.map(sid => almSeason(sid).h));
    SEASON_ORDER.forEach(sid => {
      const sn = almSeason(sid);
      h += '<div style="margin:8px 0;padding:8px 10px;border-radius:10px;background:#ffffff10"><div style="display:flex;justify-content:space-between"><b>' + SEASONS[sid].n + (sid === curSeason() ? ' <small style="color:#fde047">지금</small>' : '') + '</b><small>수확 ' + SBX.fmt(sn.h) + ' · 변이 ' + sn.mut + '</small></div>' +
        almBar(sn.h / mx * 100, '#4ade80') + '<div style="font-size:11px;opacity:.75;margin:3px 0">판매 ' + SBX.fmt(sn.sold) + '개 · 💰 ' + SBX.fmt(sn.earn) + '</div><div style="display:flex;gap:5px;flex-wrap:wrap">' +
        ALM_STEPS.map(st => {
          if (S.alm.claim[sid + ':' + st.n]) return '<small style="opacity:.6">' + st.t + ' ✅</small>';
          if (almReady(sid, st)) return '<button class="btn g" data-ac="' + sid + ':' + st.n + '" style="padding:2px 7px;font-size:11px">' + st.t + ' 받기</button>';
          return '<small style="opacity:.5">' + st.t + ' 🔒</small>';
        }).join('') + '</div></div>';
    });
  } else if (almTab === 'weather') {
    const keys = Object.keys(WEATHERS), tot = Math.max(1, keys.reduce((s, k) => s + (a.weather[k] | 0), 0));
    h += '<div style="font-size:12px;opacity:.7;margin-bottom:4px">날씨를 경험한 시간 (게임을 켜 둔 동안)</div>';
    h += keys.map(k => {
      const sec = a.weather[k] | 0;
      return '<div style="margin:7px 0"><div style="display:flex;justify-content:space-between;font-size:13px"><span>' + WEATHERS[k].n.split(' (')[0] + '</span><span style="opacity:.8">' + Math.floor(sec / 60) + '분 · ' + Math.round(sec / tot * 100) + '%</span></div>' + almBar(sec / tot * 100, '#38bdf8') + '</div>';
    }).join('');
  } else if (almTab === 'crop') {
    const top = almTopCrops(10);
    h += top.length ? top.map((id, i) => {
      const c = CMAP[id];
      return '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>' + (i + 1) + '. ' + c.e + ' <b>' + c.n + '</b></span><span style="font-size:12px;opacity:.85">수확 ' + SBX.fmt(a.cropH[id]) + ' · 최고가 💰 ' + SBX.fmt(a.cropBest[id] | 0) + '</span></div>';
    }).join('') : '<p style="opacity:.7;font-size:13px">아직 수확 기록이 없어요</p>';
    h += '<div style="font-size:11px;opacity:.65;margin-top:6px">작물 ' + Object.keys(a.cropH).length + '/' + CROPS.length + '종을 수확해 봤어요</div>';
  } else {
    h += '<table style="width:100%;font-size:14px;line-height:2"><tr><td>🏅 한 번에 가장 비싼 수확</td><td style="text-align:right">' + (a.bestV ? SBX.fmt(a.bestV) : '-') + '</td></tr><tr><td colspan="2" style="font-size:12px;opacity:.7;line-height:1.4">' + (a.bestN || '') + '</td></tr>' +
      '<tr><td>📅 접속한 날</td><td style="text-align:right">' + a.days + '일</td></tr><tr><td>🌾 총 수확</td><td style="text-align:right">' + SBX.fmt(S.harvested) + '</td></tr><tr><td>🌱 총 심은 수</td><td style="text-align:right">' + SBX.fmt(S.planted) + '</td></tr>' +
      '<tr><td>💰 누적 판매액</td><td style="text-align:right">' + SBX.fmt(S.earned) + '</td></tr><tr><td>🌈 무지개 작물</td><td style="text-align:right">' + (S.rainbow | 0) + '개</td></tr></table>';
  }
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-at]').forEach(b => b.onclick = () => { almTab = b.dataset.at; PANEL_EXT.almanac(); });
  UI.box.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { const [sid, n] = b.dataset.ac.split(':'); almClaim(sid, +n); PANEL_EXT.almanac(); });
};
HUB_ADD.push(['almanac', '📔', '농장 일지', '계절·날씨']);
ACHS.push(
  { id: 'alm30', t: '30일 접속하기', test: s => !!(s.alm && s.alm.days >= 30), r: 500 },
  { id: 'almc', t: '작물 20종 수확해 보기', test: s => !!(s.alm && Object.keys(s.alm.cropH).length >= 20), r: 400 }
);
/* ============================================================
   🧑‍🌾 농부 레벨: 심고 · 수확하고 · 팔 때마다 경험치가 쌓여요
   - 레벨 1~60. 5레벨마다 스킬 포인트 1개 → 성장 / 판매 / 변이 / 행운 스킬에 투자해요
   - 환생해도 레벨은 유지돼요
   ============================================================ */
extendDefault({ fl: { xp: 0, pts: 0, spent: {}, claim: {} } });
SAVE_FIX.push(s => {
  if (!s.fl || typeof s.fl !== 'object' || Array.isArray(s.fl)) s.fl = { xp: 0, pts: 0, spent: {}, claim: {} };
  s.fl.xp = Math.max(0, +s.fl.xp || 0); s.fl.pts = Math.max(0, s.fl.pts | 0);
  ['spent', 'claim'].forEach(k => { if (!s.fl[k] || typeof s.fl[k] !== 'object' || Array.isArray(s.fl[k])) s.fl[k] = {}; });
});
const FL_MAX = 60;
const flNeed = lv => Math.floor(60 * Math.pow(lv, 1.55));            // lv -> lv+1 에 필요한 경험치
function flLevelOf(xp) {
  let lv = 1, left = xp;
  while (lv < FL_MAX && left >= flNeed(lv)) { left -= flNeed(lv); lv++; }
  return { lv, cur: left, need: lv >= FL_MAX ? 0 : flNeed(lv) };
}
function flInfo() { return flLevelOf(S.fl.xp); }
let flLast = 0;
function flAdd(n) {
  if (n <= 0) return;
  const before = flInfo().lv;
  S.fl.xp += n;
  const after = flInfo().lv;
  if (after > before) {
    for (let l = before + 1; l <= after; l++) if (l % 5 === 0) S.fl.pts++;
    Snd.hatch();
    SBX.toast('🧑‍🌾 농부 레벨 ' + after + '!' + (after % 5 === 0 ? ' · 스킬 포인트 +1' : ''), '#fde047');
    persist();
  }
}
PLANT_HOOKS.push(function () { flAdd(1); });
HARVEST_HOOKS.push(function (i, c, m) {
  const tier = Math.max(1, CROPS.indexOf(c) / 6 + 1);
  flAdd(Math.round(tier * (1 + (m && m.k > 1 ? Math.min(4, Math.log2(m.k)) : 0))));
});
SELL_HOOKS.push(function (v, cnt) { flAdd(Math.round(cnt * 1.5 + Math.log10(Math.max(10, v)) * 2)); });

// ---------- 스킬 ----------
const FL_SKILLS = [
  { id: 'grow', e: '🌱', n: '푸른 손', desc: '작물 성장 속도 +2%', max: 10, per: 0.02 },
  { id: 'sell', e: '💰', n: '장사 수완', desc: '판매가 +2%', max: 10, per: 0.02 },
  { id: 'mut', e: '🧬', n: '변이 감각', desc: '황금 변이가 생길 확률 +0.4%p', max: 8, per: 0.004 },
  { id: 'luck', e: '🍀', n: '행운의 손길', desc: '수확할 때 비싼 크기가 나올 확률 +3%', max: 6, per: 0.03 }
];
const FL_SK_MAP = {}; FL_SKILLS.forEach(k => { FL_SK_MAP[k.id] = k; });
const flSkill = id => Math.min(FL_SK_MAP[id].max, S.fl.spent[id] | 0);
function flBuy(id) {
  const k = FL_SK_MAP[id];
  if (!k || S.fl.pts <= 0 || flSkill(id) >= k.max) return false;
  S.fl.pts--; S.fl.spent[id] = flSkill(id) + 1;
  Snd.plant(); persist();
  return true;
}
function flReset() {
  const used = Object.keys(S.fl.spent).reduce((a, k) => a + (S.fl.spent[k] | 0), 0);
  const cost = Math.max(1, used) * dayMoney(50000);
  if (!used || S.money < cost) return false;
  S.money -= cost; S.fl.pts += used; S.fl.spent = {};
  persist(); refreshBar();
  return cost;
}
GROW_MULS.push(function () { return 1 + flSkill('grow') * 0.02; });
SELL_MULS.push(function () { return 1 + flSkill('sell') * 0.02; });
MUT_HOOKS.push(function (pl, list) {
  const lv = flSkill('mut');
  if (lv && list && Math.random() < lv * 0.004 && !list.includes(GOLD_MUT)) list.push(GOLD_MUT);
});
HARVEST_HOOKS.push(function (i, c, m, v) {
  const l = flSkill('luck') * 0.03;
  if (l && Math.random() < l) return Math.floor(v * 1.25);
});

// ---------- 레벨 보상 (10레벨마다 1번) ----------
const FL_REWARDS = [
  { lv: 5, m: 50000, t: '💰 5만' }, { lv: 10, m: 400000, t: '💰 40만', sprout: 1 }, { lv: 20, m: 6e6, t: '💰 600만', sprout: 1 },
  { lv: 30, m: 8e7, t: '💰 8천만', sprout: 2 }, { lv: 40, m: 1e9, t: '💰 10억', sprout: 2 }, { lv: 50, m: 2e10, t: '💰 200억', sprout: 3 }, { lv: 60, m: 5e11, t: '💰 5,000억', sprout: 5 }
];
function flRewardReady(r) { return flInfo().lv >= r.lv && !S.fl.claim[r.lv]; }
function flAnyReady() { return FL_REWARDS.some(flRewardReady) || S.fl.pts > 0; }
function flClaim(lv) {
  const r = FL_REWARDS.find(x => x.lv === lv);
  if (!r || !flRewardReady(r)) return false;
  S.fl.claim[lv] = 1;
  const v = dayMoney(r.m);
  S.money += v; if (r.sprout) S.sprouts += r.sprout;
  Snd.hatch(); persist(); refreshBar();
  SBX.toast('🧑‍🌾 Lv.' + lv + ' 보상! 💰 ' + SBX.fmt(v) + (r.sprout ? ' · 🌱 +' + r.sprout : ''), '#fde047');
  return true;
}
PANEL_EXT.flv = function () {
  UI.cur = 'flv'; UI.panel.style.display = 'flex';
  const it = flInfo();
  let h = head('🧑‍🌾 농부 레벨');
  h += '<div style="text-align:center"><div style="font-size:34px;font-weight:900">Lv.' + it.lv + '</div><small style="opacity:.75">' + (it.need ? SBX.fmt(it.cur) + ' / ' + SBX.fmt(it.need) + ' XP' : '최고 레벨!') + '</small></div>';
  h += '<div style="height:9px;background:#0006;border-radius:5px;overflow:hidden;margin:6px 0"><div style="height:100%;width:' + (it.need ? Math.round(it.cur / it.need * 100) : 100) + '%;background:#fbbf24"></div></div>';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0"><b>🎯 스킬 포인트 ' + S.fl.pts + '</b>' + (Object.keys(S.fl.spent).length ? '<button class="btn" id="flRe" style="padding:3px 8px;font-size:11px">다시 배분 (💰)</button>' : '') + '</div>';
  h += FL_SKILLS.map(k => {
    const lv = flSkill(k.id), maxed = lv >= k.max;
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;padding:8px 10px;background:#ffffff10;border-radius:10px"><span>' + k.e + ' <b>' + k.n + '</b> <small style="color:#fde047">' + '●'.repeat(lv) + '○'.repeat(k.max - lv) + '</small><br><small style="opacity:.75">' + k.desc + '</small></span>' +
      (maxed ? '<small>최대 ✅</small>' : '<button class="btn o" data-fs="' + k.id + '" ' + (S.fl.pts > 0 ? '' : 'disabled') + '>+1</button>') + '</div>';
  }).join('');
  h += '<hr style="opacity:.2"><b>🎁 레벨 보상</b>';
  h += FL_REWARDS.map(r => {
    const got = S.fl.claim[r.lv], ok = flRewardReady(r);
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:5px 0"><span>Lv.' + r.lv + '</span>' + (got ? '<small>받음 ✅</small>' : ok ? '<button class="btn g" data-fr="' + r.lv + '" style="padding:3px 8px">' + r.t + (r.sprout ? ' + 🌱' + r.sprout : '') + '</button>' : '<small style="opacity:.55">🔒 ' + r.t + '</small>') + '</div>';
  }).join('');
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { flBuy(b.dataset.fs); PANEL_EXT.flv(); });
  UI.box.querySelectorAll('[data-fr]').forEach(b => b.onclick = () => { flClaim(+b.dataset.fr); PANEL_EXT.flv(); });
  const re = document.getElementById('flRe');
  if (re) re.onclick = () => { if (!flReset()) { SBX.toast('돈이 부족해요'); Snd.no(); } PANEL_EXT.flv(); };
};
HUB_ADD.push(['flv', '🧑‍🌾', '농부 레벨', '스킬·보상']);
ACHS.push(
  { id: 'fl10', t: '농부 레벨 10 달성', test: s => !!(s.fl && flLevelOf(s.fl.xp).lv >= 10), r: 200000 },
  { id: 'fl30', t: '농부 레벨 30 달성', test: s => !!(s.fl && flLevelOf(s.fl.xp).lv >= 30), r: 40000000 }
);
/* ============================================================
   요리 확장: 새 레시피 16개 + 👨‍🍳 오늘의 특선 요리
   - 특선 요리는 날짜마다 하나씩 정해져요. 특선으로 만들면 가치가 ×1.6!
   ============================================================ */
extendDefault({ spec: { day: '', done: 0, total: 0, streak: 0, lastDone: '' } });
SAVE_FIX.push(s => {
  if (!s.spec || typeof s.spec !== 'object' || Array.isArray(s.spec)) s.spec = { day: '', done: 0, total: 0, streak: 0, lastDone: '' };
  ['done', 'total', 'streak'].forEach(k => { s.spec[k] = s.spec[k] | 0; });
  ['day', 'lastDone'].forEach(k => { if (typeof s.spec[k] !== 'string') s.spec[k] = ''; });
});
[
  { id: 'letsand', n: '상추 샌드위치', e: '🥪', need: [['lettuce', 2], ['tomato', 1]], mul: 2.0, unlock: 1 },
  { id: 'cornbread', n: '옥수수빵', e: '🍞', need: [['corn', 3]], mul: 2.1, unlock: 2 },
  { id: 'garlicbread', n: '마늘빵', e: '🥖', need: [['garlic', 2], ['corn', 1]], mul: 2.3, unlock: 5 },
  { id: 'cukpickle', n: '오이 피클', e: '🥒', need: [['cucumber', 3], ['onion', 1]], mul: 2.2, unlock: 6 },
  { id: 'broccsoup', n: '브로콜리 수프', e: '🥣', need: [['broccoli', 2], ['potato', 1]], mul: 2.5, unlock: 8 },
  { id: 'chestroast', n: '군밤', e: '🌰', need: [['chestnut', 3]], mul: 2.4, unlock: 9 },
  { id: 'pearjuice', n: '배 주스', e: '🧃', need: [['pear', 2], ['pine', 1]], mul: 2.7, unlock: 11 },
  { id: 'kiwiyog', n: '키위 요거트', e: '🍨', need: [['kiwi', 2], ['straw', 1]], mul: 2.6, unlock: 12 },
  { id: 'oliveoil', n: '올리브 오일', e: '🫒', need: [['olive', 3]], mul: 2.5, unlock: 14 },
  { id: 'peapesto', n: '완두 페스토', e: '🥬', need: [['pea', 2], ['olive', 1], ['garlic', 1]], mul: 3.0, unlock: 16 },
  { id: 'cherrycake', n: '체리 케이크', e: '🍰', need: [['cherry', 3], ['cacao', 1]], mul: 3.1, unlock: 19 },
  { id: 'maplesyrup', n: '단풍 시럽', e: '🍁', need: [['maple', 2]], mul: 2.9, unlock: 21 },
  { id: 'snowdessert', n: '눈꽃 빙수', e: '🍧', need: [['snowfl', 1], ['straw', 2], ['melon', 1]], mul: 3.2, unlock: 25 },
  { id: 'crystalcandy', n: '수정 사탕', e: '🍬', need: [['crystal', 1], ['sugar', 1]], mul: 3.4, unlock: 30 },
  { id: 'auroratea', n: '오로라 차', e: '🫖', need: [['aurorafl', 1], ['tea', 2], ['ginger', 1]], mul: 3.6, unlock: 35 },
  { id: 'cometpie', n: '혜성 파이', e: '🥧', need: [['comet', 1], ['apple', 2], ['cacao', 1]], mul: 3.8, unlock: 40 }
].forEach(r => { if (!RECIPE_MAP[r.id]) { RECIPES.push(r); RECIPE_MAP[r.id] = r; } });

function specHash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
// 오늘 만들 수 있는(해금된) 레시피 중에서 날짜로 하나를 고른다
function specialToday() {
  const open = RECIPES.filter(recipeUnlocked);
  if (!open.length) return null;
  return open[specHash('spec:' + today()) % open.length];
}
function specialDone() { return S.spec.lastDone === today(); }
const _cookBase = cook;
cook = function (id) {
  const sp = specialToday(), wasDone = specialDone();
  const res = _cookBase(id);
  if (!res) return res;
  if (sp && sp.id === id && !wasDone) {
    const last = S.bag[S.bag.length - 1];
    if (last && last.id === 'dish:' + id) { last.v = Math.floor(last.v * 1.6); res.v = last.v; }
    const gap = S.spec.lastDone ? dayNum(today()) - dayNum(S.spec.lastDone) : 1;
    S.spec.streak = gap === 1 ? S.spec.streak + 1 : 1;
    S.spec.lastDone = today(); S.spec.done++; S.spec.total++;
    const bonus = dayMoney(8000 * Math.min(10, S.spec.streak));
    S.money += bonus;
    SBX.toast('👨‍🍳 오늘의 특선 완성! 가치 ×1.6 · 보너스 💰 ' + SBX.fmt(bonus) + ' (연속 ' + S.spec.streak + '일)', '#fde047');
    persist(); refreshBar();
  }
  return res;
};
function specNeedText(r) {
  return r.need.map(([nid, n]) => {
    const have = S.bag.filter(f => matches(f, nid)).length;
    const nm = nid === 'fish' ? '🐟 물고기' : (CMAP[nid] ? CMAP[nid].e + CMAP[nid].n : nid);
    return '<span style="color:' + (have >= n ? '#86efac' : '#fca5a5') + '">' + nm + ' ' + have + '/' + n + '</span>';
  }).join(' · ');
}
PANEL_EXT.special = function () {
  UI.cur = 'special'; UI.panel.style.display = 'flex';
  const sp = specialToday();
  let h = head('👨‍🍳 오늘의 특선 요리');
  if (!sp) h += '<p style="opacity:.75;font-size:13px">요리를 한 번 만들어 레시피를 해금하면 특선이 정해져요. (메뉴 → 요리)</p>';
  else {
    const done = specialDone();
    h += '<div style="text-align:center;margin:8px 0"><div style="font-size:52px">' + sp.e + '</div><div style="font-size:19px;font-weight:900">' + sp.n + '</div><small style="opacity:.8">특선으로 만들면 가치 ×1.6 + 보너스 골드!</small></div>';
    h += '<div style="font-size:13px;line-height:1.8;text-align:center">' + specNeedText(sp) + '</div>';
    h += '<button class="btn ' + (done ? '' : 'g') + '" id="spCook" style="width:100%;margin:10px 0;padding:10px" ' + (done || !canCook(sp) ? 'disabled' : '') + '>' + (done ? '오늘 특선은 완료했어요 ✅' : canCook(sp) ? '🍳 지금 만들기' : '재료가 부족해요') + '</button>';
  }
  h += '<table style="width:100%;font-size:13px;line-height:1.9;margin-top:6px"><tr><td>🔥 연속 특선</td><td style="text-align:right">' + S.spec.streak + '일</td></tr><tr><td>👨‍🍳 총 특선 횟수</td><td style="text-align:right">' + S.spec.total + '번</td></tr><tr><td>🍳 만든 요리 전체</td><td style="text-align:right">' + (S.cooked | 0) + '번</td></tr></table>';
  UI.box.innerHTML = h; bindX();
  const b = document.getElementById('spCook');
  if (b) b.onclick = () => { const r = cook(sp.id); if (r) SBX.toast(r.r.e + ' ' + r.r.n + ' 완성! 💰 ' + SBX.fmt(r.v)); PANEL_EXT.special(); };
};
HUB_ADD.push(['special', '👨‍🍳', '오늘의 특선', '×1.6 보너스']);
ACHS.push(
  { id: 'sp1', t: '오늘의 특선 처음 만들기', test: s => !!(s.spec && s.spec.total >= 1), r: 100000 },
  { id: 'sp10', t: '특선 요리 10번', test: s => !!(s.spec && s.spec.total >= 10), r: 8000000 },
  { id: 'sp7', t: '특선 7일 연속', test: s => !!(s.spec && s.spec.streak >= 7), r: 30000000 },
  { id: 'rc40', t: '레시피 40종 해금', test: s => RECIPES.filter(r => (s.cooked | 0) >= r.unlock).length >= 40, r: 2e8 }
);
/* ============================================================
   🧬 변이 도감: 어떤 작물에서 어떤 변이를 얻어 봤는지 모아요
   - 변이 × 작물 조합마다 한 칸! 조합을 많이 모을수록 보상이 커져요
   ============================================================ */
extendDefault({ md: { pairs: {}, cnt: {}, best: {}, claim: {} } });
SAVE_FIX.push(s => {
  if (!s.md || typeof s.md !== 'object' || Array.isArray(s.md)) s.md = { pairs: {}, cnt: {}, best: {}, claim: {} };
  ['pairs', 'cnt', 'best', 'claim'].forEach(k => { if (!s.md[k] || typeof s.md[k] !== 'object' || Array.isArray(s.md[k])) s.md[k] = {}; });
});
const mdList = () => [GOLD_MUT, RAINBOW_MUT].concat(Object.values(WEATHERS).filter(w => w.mut).map(w => w.mut)).filter((m, i, a) => a.findIndex(x => x.n === m.n) === i);
function mdKey(m) { return m.n; }
HARVEST_HOOKS.push(function (i, c, m, v) {
  if (!m || !(m.k > 1) || !m.n) return;
  const key = mdKey(m), md = S.md;
  const pk = key + '|' + c.id;
  const fresh = !md.pairs[pk];
  md.pairs[pk] = 1;
  md.cnt[key] = (md.cnt[key] | 0) + 1;
  if (v > (md.best[key] | 0)) md.best[key] = v;
  if (fresh) {
    const n = mdPairCount();
    if (n === 1 || n % 10 === 0) setTimeout(() => SBX.toast('🧬 변이 도감 ' + n + '칸!', '#c4b5fd'), 300);
  }
});
function mdPairCount() { return Object.keys(S.md.pairs).filter(k => CMAP[k.split('|')[1]]).length; }
function mdKindCount() { return mdList().filter(m => (S.md.cnt[mdKey(m)] | 0) > 0).length; }
const MD_STEPS = [
  { n: 5, m: 60000, t: '5칸' }, { n: 15, m: 500000, t: '15칸' }, { n: 40, m: 8e6, t: '40칸' },
  { n: 90, m: 1.2e8, t: '90칸', sprout: 1 }, { n: 180, m: 2e9, t: '180칸', sprout: 2 }, { n: 320, m: 5e10, t: '320칸', sprout: 4 }
];
function mdReady(st) { return mdPairCount() >= st.n && !S.md.claim[st.n]; }
function mdAnyReady() { return MD_STEPS.some(mdReady); }
function mdClaim(n) {
  const st = MD_STEPS.find(x => x.n === n);
  if (!st || !mdReady(st)) return false;
  S.md.claim[n] = 1;
  const v = dayMoney(st.m);
  S.money += v; if (st.sprout) S.sprouts += st.sprout;
  Snd.hatch(); persist(); refreshBar();
  SBX.toast('🧬 변이 도감 ' + st.t + ' 보상! 💰 ' + SBX.fmt(v) + (st.sprout ? ' · 🌱 +' + st.sprout : ''), '#fde047');
  return true;
}
let mdSel = null;
PANEL_EXT.mutdex = function () {
  UI.cur = 'mutdex'; UI.panel.style.display = 'flex';
  const list = mdList(), pairs = mdPairCount();
  let h = head('🧬 변이 도감 <small style="opacity:.7">' + pairs + '칸 · 변이 ' + mdKindCount() + '/' + list.length + '종</small>');
  if (mdSel) {
    const m = list.find(x => mdKey(x) === mdSel);
    if (m) {
      const have = CROPS.filter(c => S.md.pairs[mdKey(m) + '|' + c.id]);
      h += '<button class="btn" id="mdBack" style="margin-bottom:8px;padding:4px 10px">◀ 목록</button>';
      h += '<div style="text-align:center;margin:6px 0"><div style="font-size:20px;font-weight:900">' + m.n + '</div><small style="opacity:.8">가치 ×' + m.k + ' · 수확 ' + SBX.fmt(S.md.cnt[mdKey(m)] | 0) + '번' + (S.md.best[mdKey(m)] ? ' · 최고 💰 ' + SBX.fmt(S.md.best[mdKey(m)]) : '') + '</small></div>';
      h += '<div style="font-size:12px;opacity:.7;margin-bottom:4px">얻어 본 작물 ' + have.length + '/' + CROPS.length + '</div><div style="display:flex;flex-wrap:wrap;gap:4px">' +
        CROPS.map(c => '<span style="font-size:20px;padding:3px 5px;border-radius:8px;background:' + (S.md.pairs[mdKey(m) + '|' + c.id] ? '#14532d88' : '#ffffff0d') + ';opacity:' + (S.md.pairs[mdKey(m) + '|' + c.id] ? 1 : 0.35) + '" title="' + c.n + '">' + c.e + '</span>').join('') + '</div>';
    }
  } else {
    h += list.map(m => {
      const n = S.md.cnt[mdKey(m)] | 0, kinds = CROPS.filter(c => S.md.pairs[mdKey(m) + '|' + c.id]).length;
      return '<div data-mm="' + mdKey(m) + '" style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;padding:8px 10px;border-radius:10px;background:' + (n ? '#ffffff14' : '#ffffff08') + ';cursor:pointer;opacity:' + (n ? 1 : 0.55) + '"><span><b>' + (n ? m.n : '❔ ???') + '</b><br><small style="opacity:.7">' + (n ? '가치 ×' + m.k : '아직 못 얻었어요') + '</small></span><span style="text-align:right;font-size:12px">' + kinds + '/' + CROPS.length + '종<br>' + SBX.fmt(n) + '번</span></div>';
    }).join('');
    h += '<hr style="opacity:.2"><b>🎁 도감 보상</b>' + MD_STEPS.map(st => {
      const got = S.md.claim[st.n], ok = mdReady(st);
      return '<div style="display:flex;justify-content:space-between;align-items:center;margin:5px 0"><span>' + st.t + '</span>' + (got ? '<small>받음 ✅</small>' : ok ? '<button class="btn g" data-mc="' + st.n + '" style="padding:3px 8px">받기</button>' : '<small style="opacity:.55">🔒 ' + (st.n - pairs) + '칸 남음</small>') + '</div>';
    }).join('');
  }
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-mm]').forEach(b => b.onclick = () => { mdSel = b.dataset.mm; PANEL_EXT.mutdex(); });
  UI.box.querySelectorAll('[data-mc]').forEach(b => b.onclick = () => { mdClaim(+b.dataset.mc); PANEL_EXT.mutdex(); });
  const bk = document.getElementById('mdBack'); if (bk) bk.onclick = () => { mdSel = null; PANEL_EXT.mutdex(); };
};
HUB_ADD.push(['mutdex', '🧬', '변이 도감', '조합 수집']);
ACHS.push(
  { id: 'md10', t: '변이 도감 10칸', test: s => !!(s.md && Object.keys(s.md.pairs).length >= 10), r: 300000 },
  { id: 'md90', t: '변이 도감 90칸', test: s => !!(s.md && Object.keys(s.md.pairs).length >= 90), r: 4e8 },
  { id: 'mdk', t: '변이 종류 모두 한 번씩 얻기', test: s => !!(s.md && Object.keys(s.md.cnt).length >= mdList().length), r: 3e7 }
);
/* ============================================================
   💌 우편함: 이웃들이 편지를 보내고, 편지에는 작은 선물이 들어 있어요
   - 게임을 켠 채로 20분마다 새 편지가 와요 (우편함에는 최대 6통)
   - 편지를 읽으면 선물을 받고, 모든 편지를 모으면 특별한 상을 받아요
   ============================================================ */
extendDefault({ mb: { box: [], next: 0, got: 0, read: {}, t: 0 } });
SAVE_FIX.push(s => {
  if (!s.mb || typeof s.mb !== 'object' || Array.isArray(s.mb)) s.mb = { box: [], next: 0, got: 0, read: {}, t: 0 };
  if (!Array.isArray(s.mb.box)) s.mb.box = [];
  s.mb.box = s.mb.box.filter(x => Number.isInteger(x) && x >= 0).slice(0, 6);
  s.mb.next = s.mb.next | 0; s.mb.got = s.mb.got | 0; s.mb.t = Math.max(0, +s.mb.t || 0);
  if (!s.mb.read || typeof s.mb.read !== 'object' || Array.isArray(s.mb.read)) s.mb.read = {};
});
const addSeeds = (id, n) => { if (CMAP[id]) S.seeds[id] = (S.seeds[id] | 0) + n; return CMAP[id] ? CMAP[id].e + ' ' + CMAP[id].n + ' 씨앗 ×' + n : ''; };
const LETTERS = [
  { from: '🧓 이웃 할머니', t: '새 농장 소식을 들었단다. 작은 선물이지만 잘 키워 보렴.', g: () => addSeeds('carrot', 8) },
  { from: '👨‍🌾 옆 밭 아저씨', t: '올해는 비가 잘 와서 풍년이 들겠구먼. 같이 힘내세.', g: () => { const v = dayMoney(4000); S.money += v; return '💰 ' + SBX.fmt(v); } },
  { from: '👧 꼬마 농부', t: '언니(오빠)네 당근 정말 맛있어요! 우리 집 지렁이 나눠 드릴게요.', g: () => { S.bait.worm += 6; return '🪱 지렁이 ×6'; } },
  { from: '🐝 양봉가', t: '꿀벌이 꽃가루를 잔뜩 모았어요. 딸기에 써 보세요.', g: () => addSeeds('straw', 6) },
  { from: '🍳 마을 요리사', t: '당신의 작물로 만든 수프가 손님들에게 인기였어요!', g: () => { const v = dayMoney(15000); S.money += v; return '💰 ' + SBX.fmt(v); } },
  { from: '🎣 낚시꾼', t: '어제 큰 놈을 낚았어요. 미끼가 남아서 보내요.', g: () => { S.bait.corn += 8; return '🌽 옥수수 미끼 ×8'; } },
  { from: '📮 우체부', t: '오늘 우편 배달 중에 정원이 정말 예뻐 보였어요.', g: () => { const v = dayMoney(8000); S.money += v; return '💰 ' + SBX.fmt(v); } },
  { from: '🧑‍🔬 농업 연구원', t: '새 비료 샘플이에요. 결과를 알려 주세요!', g: () => { S.ferts.gro = (S.ferts.gro | 0) + 2; return '🧪 성장 비료 ×2'; } },
  { from: '🦊 숲 속 여우', t: '(발자국이 찍힌 쪽지) 버섯 밭 근처에 맛있는 열매가 있어.', g: () => addSeeds('mush', 2) },
  { from: '👵 시장 상인', t: '요즘 시세가 좋아요. 이번 달 단골 선물이에요.', g: () => { const v = dayMoney(40000); S.money += v; return '💰 ' + SBX.fmt(v); } },
  { from: '🌾 쌀농사 이모', t: '모내기 철이 다가와요. 벼 모종을 조금 드릴게요.', g: () => addSeeds('rice', 3) },
  { from: '🧙 정원 요정', t: '달이 밝은 밤에는 작물이 더 반짝인단다. 행운을 빌어!', g: () => { S.ferts.luck = (S.ferts.luck | 0) + 2; return '🍀 행운 비료 ×2'; } },
  { from: '🏫 학교 선생님', t: '아이들이 정원 견학을 정말 즐거워했어요. 감사의 마음이에요.', g: () => { const v = dayMoney(120000); S.money += v; return '💰 ' + SBX.fmt(v); } },
  { from: '🚜 농기계 수리공', t: '호미 날을 갈아 두었어요. 퇴비도 조금 얹어 드려요.', g: () => { S.compost += 25 + 5 * S.rebirth; return '🪣 퇴비 ' + (25 + 5 * S.rebirth); } },
  { from: '☕ 카페 사장님', t: '커피콩 한 줌이에요. 정원에서도 키울 수 있을까요?', g: () => addSeeds('coffee', 2) },
  { from: '🌸 벚꽃 지기', t: '봄이 오면 벚꽃이 흐드러져요. 꼭 보러 오세요.', g: () => addSeeds('sakura', 2) },
  { from: '🧑‍🚒 소방관 삼촌', t: '건조한 날에는 불조심! 물뿌리개를 챙겨 두세요.', g: () => { const v = dayMoney(300000); S.money += v; return '💰 ' + SBX.fmt(v); } },
  { from: '🐉 용 마을 사절', t: '멀리서 용과 씨앗을 전해 드립니다. 귀한 선물입니다.', g: () => addSeeds('dragon', 3) },
  { from: '📚 도서관 사서', t: '농사 일지를 꾸준히 쓰는 모습이 멋져요.', g: () => { const v = dayMoney(1e6); S.money += v; return '💰 ' + SBX.fmt(v); } },
  { from: '🌟 별지기', t: '별이 유난히 밝던 밤, 당신 생각이 났어요.', g: () => addSeeds('starf', 1) },
  { from: '🧑‍🎤 떠돌이 악사', t: '답례로 노래를 지었어요. 골드는 노래값이 아니에요!', g: () => { const v = dayMoney(6e6); S.money += v; return '💰 ' + SBX.fmt(v); } },
  { from: '🌈 무지개 상인', t: '아주 드문 비료를 구했어요. 소중하게 써 주세요.', g: () => { S.ferts.mega = (S.ferts.mega | 0) + 2; return '⚗️ 초강력 비료 ×2'; } },
  { from: '👑 정원 협회장', t: '당신의 정원이 이웃 마을까지 소문났습니다. 축하드려요!', g: () => { S.sprouts += 1; return '🌱 환생 새싹 +1'; } },
  { from: '🌍 세계수의 속삭임', t: '(바람결에 실려 온 목소리) 오래도록 이 정원을 가꿔 주렴.', g: () => { S.sprouts += 2; return '🌱 환생 새싹 +2'; } }
];
const MB_MIN = 20 * 60;                      // 편지 간격(초, 게임을 켜 둔 시간)
const MB_BOX = 6;
function mbAdd() {
  if (S.mb.box.length >= MB_BOX) return false;
  const idx = S.mb.next % LETTERS.length;
  S.mb.box.push(idx);
  S.mb.next++;
  return true;
}
let mbTick = 0;
TICK_HOOKS.push(function (dt) {
  mbTick += dt;
  if (mbTick < 1) return;
  const sec = Math.floor(mbTick); mbTick -= sec;
  S.mb.t += sec;
  if (S.mb.t >= MB_MIN) {
    S.mb.t -= MB_MIN;
    if (mbAdd()) { SBX.toast('💌 새 편지가 도착했어요! (메뉴 → 우편함)', '#fbcfe8'); persist(); }
  }
});
START_HOOKS.push(function () {
  if (S.mb.next === 0 && !S.mb.box.length) { mbAdd(); persist(); setTimeout(() => SBX.toast('💌 우편함에 첫 편지가 도착해 있어요!', '#fbcfe8'), 3500); }
});
function mbOpen(slot) {
  const idx = S.mb.box[slot];
  if (idx === undefined) return null;
  const L2 = LETTERS[idx];
  const gift = L2.g();
  S.mb.box.splice(slot, 1);
  S.mb.read[idx] = (S.mb.read[idx] | 0) + 1;
  S.mb.got++;
  Snd.hatch(); persist(); refreshBar();
  return { L: L2, gift };
}
let mbLast = null;
PANEL_EXT.mailbox = function () {
  UI.cur = 'mailbox'; UI.panel.style.display = 'flex';
  const left = Math.max(0, MB_MIN - S.mb.t);
  let h = head('💌 우편함 <small style="opacity:.7">' + S.mb.box.length + '/' + MB_BOX + '통</small>');
  if (mbLast) {
    h += '<div style="padding:10px;border-radius:10px;background:#831843aa;margin-bottom:8px"><b>' + mbLast.L.from + '</b><div style="font-size:13px;line-height:1.6;margin:4px 0">' + mbLast.L.t + '</div><b style="color:#fde047">🎁 ' + mbLast.gift + '</b></div>';
  }
  if (!S.mb.box.length) h += '<p style="opacity:.7;font-size:13px">우편함이 비어 있어요. 다음 편지까지 약 ' + Math.ceil(left / 60) + '분 (게임을 켜 둔 시간)</p>';
  h += S.mb.box.map((idx, i) => '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;padding:8px 10px;border-radius:10px;background:#ffffff12"><span>✉️ ' + LETTERS[idx].from + '</span><button class="btn g" data-mo="' + i + '" style="padding:3px 10px">열기</button></div>').join('');
  const all = Object.keys(S.mb.read).length;
  h += '<hr style="opacity:.2"><div style="font-size:12px;opacity:.8">📬 받은 편지 ' + S.mb.got + '통 · 서로 다른 편지 ' + all + '/' + LETTERS.length + '종<br>다음 편지 약 ' + Math.ceil(left / 60) + '분 뒤</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => { mbLast = mbOpen(+b.dataset.mo); PANEL_EXT.mailbox(); });
};
HUB_ADD.push(['mailbox', '💌', '우편함', '이웃 편지']);
ACHS.push(
  { id: 'mb10', t: '편지 10통 읽기', test: s => !!(s.mb && s.mb.got >= 10), r: 500000 },
  { id: 'mb24', t: '모든 편지 한 번씩 읽기', test: s => !!(s.mb && Object.keys(s.mb.read).length >= LETTERS.length), r: 8e8 }
);
/* ============================================================
   🎓 농장 입문 가이드: 15단계 체크리스트. 처음 하는 일마다 보상을 받아요
   - 진행도는 저장 데이터를 보고 계산해서, 이미 해 본 일은 바로 체크돼요
   - 가이드가 끝나기 전까지 화면 왼쪽에 "다음 목표" 칩이 떠요
   ============================================================ */
extendDefault({ gd: { claim: {}, hide: false } });
SAVE_FIX.push(s => {
  if (!s.gd || typeof s.gd !== 'object' || Array.isArray(s.gd)) s.gd = { claim: {}, hide: false };
  if (!s.gd.claim || typeof s.gd.claim !== 'object' || Array.isArray(s.gd.claim)) s.gd.claim = {};
  s.gd.hide = !!s.gd.hide;
});
const GUIDE = [
  { id: 'plant', e: '🌱', t: '씨앗을 심어 보세요', tip: '밭을 눌러 씨앗을 심어요. 아래 도구 줄에서 씨앗을 고를 수 있어요.', ok: s => s.planted >= 1, r: 200 },
  { id: 'harv', e: '🥕', t: '처음으로 수확하기', tip: '작물이 다 자라면 밭을 눌러 수확해요. 비가 오면 더 빨리 자라요!', ok: s => s.harvested >= 1, r: 300 },
  { id: 'sell', e: '💰', t: '수확한 작물 팔기', tip: '가방에 담긴 작물은 🛒 판매 버튼으로 한꺼번에 팔 수 있어요.', ok: s => s.earned > 0, r: 500 },
  { id: 'plots', e: '🟫', t: '밭을 넓히기', tip: '상점에서 밭을 사면 한 번에 더 많이 심을 수 있어요.', ok: s => s.unlocked > 6, r: 1500 },
  { id: 'spr', e: '💦', t: '스프링클러 설치하기', tip: '상점에서 스프링클러를 사서 밭에 놓으면 작물이 빨리 자라요.', ok: s => s.sprinklers.length >= 1, r: 3000 },
  { id: 'pet', e: '🐾', t: '펫 키우기', tip: '상점에서 알을 사서 부화시키면 판매·성장 보너스를 주는 펫이 나와요.', ok: s => s.pets.length >= 1, r: 4000 },
  { id: 'fert', e: '🧪', t: '비료 써 보기', tip: '메뉴 → 도구에서 비료를 사서 밭에 뿌려 보세요.', ok: s => (s.fertUsed | 0) >= 1, r: 6000 },
  { id: 'cook', e: '🍳', t: '요리 만들기', tip: '메뉴 → 요리에서 가방의 작물로 값비싼 요리를 만들 수 있어요.', ok: s => (s.cooked | 0) >= 1, r: 9000 },
  { id: 'fish', e: '🎣', t: '물고기 낚기', tip: '메뉴 → 낚시에서 미끼를 달고 낚싯대를 던져요.', ok: s => (s.fishCaught | 0) >= 1, r: 12000 },
  { id: 'bug', e: '🦋', t: '곤충 잡기', tip: '정원에 곤충이 날아다니면 잠자리채로 잡아요.', ok: s => (s.bugCaught | 0) >= 1, r: 15000 },
  { id: 'order', e: '📦', t: '배달 주문 완료하기', tip: '메뉴 → 시장에서 주문을 확인하고 작물을 납품하면 큰 보상을 받아요.', ok: s => (s.orderDone | 0) >= 1, r: 25000 },
  { id: 'decor', e: '🏡', t: '정원 장식 놓기', tip: '메뉴 → 장식에서 사면 영구 보너스가 생겨요.', ok: s => s.decor.length >= 1, r: 40000 },
  { id: 'quest', e: '📜', t: '퀘스트 하나 완료하기', tip: '메뉴 → 퀘스트에서 오늘의 퀘스트를 확인해요.', ok: s => (s.questDoneTotal | 0) >= 1, r: 60000 },
  { id: 'daily', e: '📅', t: '출석 보상 받기', tip: '메뉴 → 출석에서 매일 보상을 받아요.', ok: s => !!(s.cal && s.cal.total >= 1), r: 100000 },
  { id: 'rebirth', e: '🌳', t: '첫 환생하기', tip: '충분히 벌었다면 환생해서 새싹을 얻고 더 강해져요!', ok: s => s.rebirth >= 1, r: 500000, sprout: 1 }
];
function gdDone(g) { try { return !!g.ok(S); } catch (e) { return false; } }
function gdReady(g) { return gdDone(g) && !S.gd.claim[g.id]; }
function gdNext() { return GUIDE.find(g => !gdDone(g)); }
function gdAnyReady() { return GUIDE.some(gdReady); }
function gdClaim(id) {
  const g = GUIDE.find(x => x.id === id);
  if (!g || !gdReady(g)) return false;
  S.gd.claim[id] = 1;
  const v = dayMoney(g.r);
  S.money += v; if (g.sprout) S.sprouts += g.sprout;
  Snd.hatch(); persist(); refreshBar();
  SBX.toast('🎓 ' + g.t + ' 완료! 💰 ' + SBX.fmt(v) + (g.sprout ? ' · 🌱 +' + g.sprout : ''), '#fde047');
  return true;
}
function gdClaimAll() { let n = 0; GUIDE.forEach(g => { if (gdClaim(g.id)) n++; }); return n; }
let gdChip = null, gdT = 0;
START_HOOKS.push(function () {
  gdChip = el('div', { className: 'chip', style: 'left:10px;top:280px;font-size:11px;max-width:58vw;line-height:1.45;cursor:pointer;display:none' }, '');
  document.getElementById('hud').appendChild(gdChip);
  gdChip.onclick = () => { if (!UI.cur) openPanel('guide'); };
});
TICK_HOOKS.push(function (dt) {
  gdT -= dt;
  if (gdT > 0 || !gdChip) return;
  gdT = 2;
  const nx = gdNext();
  if (!nx || S.gd.hide) { gdChip.style.display = 'none'; return; }
  gdChip.style.display = 'block';
  gdChip.innerHTML = '🎓 <b>다음 목표</b><br>' + nx.e + ' ' + nx.t + (gdAnyReady() ? ' <span style="color:#fde047">· 받을 보상 있음!</span>' : '');
});
PANEL_EXT.guide = function () {
  UI.cur = 'guide'; UI.panel.style.display = 'flex';
  const done = GUIDE.filter(gdDone).length, got = GUIDE.filter(g => S.gd.claim[g.id]).length;
  let h = head('🎓 농장 입문 가이드 <small style="opacity:.7">' + done + '/' + GUIDE.length + '</small>');
  h += '<div style="height:8px;background:#0006;border-radius:5px;overflow:hidden;margin-bottom:8px"><div style="height:100%;width:' + Math.round(done / GUIDE.length * 100) + '%;background:#22c55e"></div></div>';
  const nx = gdNext();
  if (nx) h += '<div style="padding:8px 10px;border-radius:10px;background:#1e3a5f;margin-bottom:8px;font-size:13px;line-height:1.6">💡 <b>' + nx.t + '</b><br>' + nx.tip + '</div>';
  h += GUIDE.map(g => {
    const d = gdDone(g), c = S.gd.claim[g.id];
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;opacity:' + (d ? 1 : 0.6) + '"><span>' + (d ? '✅' : '⬜') + ' ' + g.e + ' ' + g.t + '</span>' + (c ? '<small>받음</small>' : d ? '<button class="btn g" data-gc="' + g.id + '" style="padding:3px 8px;font-size:12px">받기</button>' : '<small style="opacity:.6">🔒</small>') + '</div>';
  }).join('');
  if (gdAnyReady()) h += '<button class="btn o" id="gdAll" style="width:100%;margin-top:8px">🎁 받을 보상 모두 받기</button>';
  h += '<label style="display:block;font-size:12px;opacity:.8;margin-top:10px"><input type="checkbox" id="gdHide" ' + (S.gd.hide ? 'checked' : '') + '> 화면의 "다음 목표" 칩 숨기기</label>';
  h += '<div style="font-size:11px;opacity:.6;margin-top:4px">보상 받음 ' + got + '/' + GUIDE.length + '</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-gc]').forEach(b => b.onclick = () => { gdClaim(b.dataset.gc); PANEL_EXT.guide(); });
  const ga = document.getElementById('gdAll'); if (ga) ga.onclick = () => { gdClaimAll(); PANEL_EXT.guide(); };
  document.getElementById('gdHide').onchange = e => { S.gd.hide = e.target.checked; persist(); };
};
HUB_ADD.push(['guide', '🎓', '입문 가이드', '15단계 보상']);
ACHS.push({ id: 'gd15', t: '입문 가이드 15단계 모두 달성', test: s => GUIDE.every(g => { try { return !!g.ok(s); } catch (e) { return false; } }), r: 2000000 });

/* ============================================================
   UI: HUD / 하단 바 / 상점(씨앗·장비·펫) / 퀘스트 / 기록·환생 / 설정
   ============================================================ */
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
  if (PANEL_EXT[k]) return PANEL_EXT[k]();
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
    h += shopFilterBar();
    h += CROPS.filter(shopCropFilter).map(c => {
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
    h += '<hr style="opacity:.2"><b>🐾 내 펫 (최대 ' + petSlots() + '마리 장착)</b>' + (S.pets.length ? S.pets.map(id => { const d = PMAP[id], on = S.active.includes(id); return `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>${d.e} <b>${d.n}</b><br><small style="opacity:.7">${d.desc}</small></span><button class="btn ${on ? 'g' : ''}" data-p="${id}">${on ? '장착 중' : '장착'}</button></div>`; }).join('') : '<p style="opacity:.6">아직 펫이 없어요</p>');
  }
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { shopTab = b.dataset.t; renderShop(); });
  UI.box.querySelectorAll('[data-sf]').forEach(b => b.onclick = () => { shopFilter = b.dataset.sf; renderShop(); });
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
    if (i >= 0) S.active.splice(i, 1); else if (S.active.length < petSlots()) S.active.push(id); else SBX.toast('최대 ' + petSlots() + '마리까지 장착할 수 있어요');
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
  const need = rebirthNeed(), have = S.money + bagValue();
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
   UI 확장: 메뉴 허브 / 계절·시간·예보 칩 / 펫 패널 / 작물 도감 / 확장 통계 / 도움말
   ============================================================ */
function buildHudExt() {
  const hud = document.getElementById('hud');
  UI.season = el('div', { className: 'chip', style: 'left:10px;top:182px;font-size:12px' }, '');
  UI.fore = el('div', { className: 'chip', style: 'left:10px;top:214px;font-size:12px;max-width:62vw' }, '');
  UI.btnMenu = el('button', { className: 'btn', style: 'padding:8px;width:100%' }, '☰ 메뉴');
  const col = hud.children[5];
  if (col) col.appendChild(UI.btnMenu);
  hud.append(UI.season, UI.fore);
  UI.btnMenu.onclick = () => openPanel('hub');
}
START_HOOKS.push(buildHudExt);
let chipT = 0;
TICK_HOOKS.push(function (dt) {
  chipT -= dt;
  if (chipT > 0 || !UI.season) return;
  chipT = 1;
  const s = SEASONS[curSeason()], m = Math.ceil(seasonLeftMs() / 60000);
  UI.season.textContent = s.n + ' · ' + m + '분 · ' + timeLabel(SCN.phase);
  UI.fore.textContent = forecastText();
});

// ---------- 메뉴 허브 ----------
const HUB = [
  ['market', '🏪', '시장', '시세·주문'], ['pets', '🐾', '펫', '레벨·먹이'], ['decor', '🏡', '장식', '영구 보너스'],
  ['tree', '🌳', '환생 나무', '새싹 능력'], ['codex', '📗', '작물 도감', '숙련도'], ['quest', '📜', '퀘스트', '업적'],
  ['npc', '👥', '이웃', '이야기'], ['cook', '🍳', '요리', '레시피'], ['fish', '🎣', '낚시', '도감'], ['tools', '🛠', '도구', '비료·호미'], ['fest', '🎪', '축제', '도장·보상'], ['merch', '🧳', '상인', '특가'], ['daily', '📅', '출석', '룰렛'], ['farm', '🐄', '목장', '동물'], ['dig', '⛏️', '땅 파기', '화석·보물'], ['bugs', '🦋', '곤충', '도감'], ['bots', '🤖', '로봇', '자동화'],
  ['stats', '📊', '기록', '환생'], ['help', '❓', '도움말', '팁 모음'], ['set', '⚙️', '설정', '']
];
PANEL_EXT.hub = function () {
  UI.cur = 'hub'; UI.panel.style.display = 'flex';
  let h = head('☰ 메뉴');
  h += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + HUB.map(x => `<button class="btn" data-hub="${x[0]}" style="padding:10px 4px;font-size:13px"><span style="font-size:24px">${x[1]}</span><br><b>${x[2]}</b><br><small style="opacity:.7">${x[3]}</small></button>`).join('') + '</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-hub]').forEach(b => b.onclick = () => { openPanel(b.dataset.hub); const x = document.getElementById('pX'); if (x) x.onclick = () => openPanel('hub'); });
};

// ---------- 펫 패널 ----------
PANEL_EXT.pets = function () {
  UI.cur = 'pets'; UI.panel.style.display = 'flex';
  let h = head('🐾 내 펫 <small style="opacity:.7">장착 ' + S.active.length + ' / ' + petSlots() + '</small>');
  if (!S.pets.length) h += '<div style="opacity:.7;font-size:13px">아직 펫이 없어요. 상점의 🐾 펫 탭에서 알을 사서 부화시켜 보세요!</div>';
  const order = S.pets.slice().sort((a, b) => PMAP[b].rare - PMAP[a].rare);
  h += order.map(id => {
    const d = PMAP[id], lv = petLv(id), on = S.active.includes(id), xp = S.petXp[id] | 0;
    const a = petNeed(lv), b = petNeed(lv + 1), pct = lv >= 10 ? 100 : Math.floor((xp - a) / (b - a) * 100);
    return `<div style="margin:8px 0;padding:8px;background:#ffffff10;border-radius:10px;border-left:4px solid ${RARE_COLOR[d.rare]}"><div style="display:flex;justify-content:space-between;align-items:center"><span>${d.e} <b>${d.n}</b> <small style="color:${RARE_COLOR[d.rare]}">${RARE_NAME[d.rare]}</small> <small>Lv.${lv}${lv >= 10 ? ' MAX' : ''}</small></span><span><button class="btn ${on ? 'g' : ''}" data-pe="${id}" style="padding:4px 8px;font-size:12px">${on ? '장착 중' : '장착'}</button> <button class="btn o" data-pf="${id}" style="padding:4px 8px;font-size:12px" ${lv >= 10 ? 'disabled' : ''}>🍎 먹이</button></span></div><div style="font-size:12px;opacity:.8;margin:3px 0">${d.desc}${lv ? ' <b>(레벨 효과 +' + lv * 8 + '%)</b>' : ''}</div><div style="height:6px;background:#0006;border-radius:4px"><div style="height:6px;width:${pct}%;background:${RARE_COLOR[d.rare]};border-radius:4px"></div></div></div>`;
  }).join('');
  h += '<div style="font-size:12px;opacity:.7;margin-top:6px">먹이를 주면 가방에서 가장 싼 작물이 사라지고 경험치가 올라요. 환생하면 장착 슬롯이 늘어나요 (최대 5칸).</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-pe]').forEach(b => b.onclick = () => {
    const id = b.dataset.pe, i = S.active.indexOf(id);
    if (i >= 0) S.active.splice(i, 1); else if (S.active.length < petSlots()) S.active.push(id); else SBX.toast('최대 ' + petSlots() + '마리까지 장착할 수 있어요');
    rebuildPets(); persist(); refreshBar(); PANEL_EXT.pets();
  });
  UI.box.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { feedPet(b.dataset.pf); PANEL_EXT.pets(); });
};

// ---------- 작물 도감 ----------
PANEL_EXT.codex = function () {
  UI.cur = 'codex'; UI.panel.style.display = 'flex';
  const seen = CROPS.filter(c => S.codexSeen[c.id]).length;
  const mutSeen = Object.keys(S.codexSeen).filter(k => k.indexOf(':') > 0).length;
  let h = head('📗 작물 도감 <small style="opacity:.7">' + seen + ' / ' + CROPS.length + ' · 변이 ' + mutSeen + '종</small>');
  h += CROPS.map(c => {
    if (!S.codexSeen[c.id]) return `<div style="margin:5px 0;opacity:.45">❔ <b>???</b> <small>(씨앗 ${SBX.fmt(c.price)}원 · ${c.season ? SEASONS[c.season].n : '사계절'})</small></div>`;
    const lv = masteryLv(c.id), cnt = S.mast[c.id] | 0, nxt = lv >= 10 ? null : masteryNeed(lv + 1);
    const fit = seasonFit(c);
    return `<div style="margin:6px 0;padding:6px;background:#ffffff10;border-radius:8px"><div style="display:flex;justify-content:space-between"><span>${c.e} <b>${c.n}</b> <small>${c.season ? SEASONS[c.season].n : '사계절'}${fit > 0 ? ' · 제철!' : fit < 0 ? ' · 비수기' : ''}</small></span><small>숙련 Lv.${lv}</small></div><div style="font-size:12px;opacity:.8">수확 ${cnt}회${nxt ? ' (다음 Lv ' + nxt + '회)' : ' · MAX'} · 최고 ${SBX.fmt(S.bestHarvest[c.id] | 0)} · 판매 보너스 +${lv * 3}%</div></div>`;
  }).join('');
  UI.box.innerHTML = h; bindX();
};

// ---------- 통계 보강 ----------
const _renderStats1 = renderStats;
renderStats = function () {
  _renderStats1();
  const ps = S.pestStat || {};
  const rows = [
    ['🌿 뽑은 잡초', ps.weeds | 0], ['🐞 잡은 벌레', ps.bugs | 0], ['🐦‍⬛ 쫓은 까마귀', ps.crows | 0], ['😢 도둑맞은 작물', ps.eaten | 0],
    ['📦 완료한 주문', S.orderDone | 0], ['🤝 평판', S.rep | 0], ['🏪 시세 판매', S.marketSold | 0], ['🍎 펫 먹이 횟수', S.petFeeds | 0],
    ['🌱 환생 새싹', S.sprouts | 0], ['🏡 설치한 장식', S.decor.length + ' / ' + DECORS.length], ['🌸 제철 수확', S.seasonHarv | 0], ['♻️ 최고 한 생 수익', SBX.fmt(S.bestLife)]
  ];
  const d = document.createElement('div');
  d.innerHTML = '<hr style="opacity:.2"><b>🆕 확장 기록</b><table style="width:100%;font-size:14px;line-height:1.8">' + rows.map(r => `<tr><td>${r[0]}</td><td style="text-align:right">${r[1]}</td></tr>`).join('') + '</table>';
  UI.box.appendChild(d);
};

// ---------- 도움말 ----------
const HELP2 = [
  ['🌸 계절', '실제 시간으로 30분마다 계절이 바뀌어요. 제철 작물은 성장이 25% 빨라지고 판매가가 15% 올라요. 반대 계절 작물은 느리게 자라요.'],
  ['🌦️ 날씨와 예보', '날씨는 계절에 따라 달라져요. 화면 왼쪽의 📡 예보에서 다음 날씨를 미리 볼 수 있어요. 날씨마다 특별한 변이 작물이 열려요.'],
  ['🐞 해충', '빈 밭엔 잡초가, 자라는 작물엔 벌레가, 다 자란 작물엔 까마귀가 찾아와요. 탭해서 해결하거나 허수아비·살충제를 쓰세요.'],
  ['🏪 시장', '작물 시세는 5분마다 변해요. ▲ 표시가 뜬 작물은 기다렸다 팔고, 🔥 수요 폭발은 놓치지 마세요. 배달 주문은 시세보다 훨씬 비싸게 쳐줘요.'],
  ['🐾 펫', '펫에게 작물을 먹이면 레벨이 올라가요. 개구리·무당벌레·코알라 같은 펫은 스스로 일을 해요.'],
  ['🌳 환생', '환생하면 새싹을 얻어 환생 나무에서 영구 능력을 키울 수 있어요. 장식과 펫은 그대로 남아요.']
];
const _renderSet1 = renderSet;
renderSet = function () {
  _renderSet1();
  const d = document.createElement('div');
  d.innerHTML = '<hr style="opacity:.2"><b>📖 더 알아보기</b><div style="font-size:13px;line-height:1.7;opacity:.9">' + HELP2.map(x => `<p style="margin:6px 0"><b>${x[0]}</b> ${x[1]}</p>`).join('') + '</div>';
  UI.box.appendChild(d);
};
PANEL_EXT.help = function () { renderSet(); };
/* ============================================================
   🎵 정원 음악: 파일 없이 WebAudio 로 그때그때 만들어 들려주는 잔잔한 배경음악
   - 계절마다 음계가 다르고(봄 밝게 · 여름 경쾌하게 · 가을 포근하게 · 겨울 맑게)
   - 낮에는 조금 빠르게, 밤에는 느리고 낮은 소리로, 비가 오면 빗방울 소리가 섞여요
   ============================================================ */
const MUS_SCALES = {
  spring: { steps: [0, 2, 4, 7, 9, 12, 14], root: 60, prog: [0, 5, 3, 4], wave: 'triangle' },     // 장조 펜타토닉
  summer: { steps: [0, 2, 4, 6, 7, 9, 11], root: 62, prog: [0, 4, 5, 3], wave: 'triangle' },     // 리디안
  autumn: { steps: [0, 2, 3, 5, 7, 9, 10], root: 57, prog: [0, 3, 5, 4], wave: 'sine' },         // 도리안
  winter: { steps: [0, 3, 5, 7, 10, 12, 15], root: 55, prog: [0, 5, 2, 4], wave: 'sine' }         // 단조 펜타토닉
};
const MUS = { on: false, timer: null, nextT: 0, beat: 0, deg: 2, vol: 0.5, notes: 0 };
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
function musScale() { return MUS_SCALES[curSeason()] || MUS_SCALES.spring; }
function musIsNight() { return dayFactor() < 0.35; }
function musBpm() {
  let b = musIsNight() ? 58 : 82;
  if (weather && weather.t === 'rain') b -= 8;
  if (weather && (weather.t === 'thunder' || weather.t === 'meteor')) b -= 4;
  return b;
}
// n번째 음계 음 (옥타브는 음계 길이로 넘어가요)
function musNote(sc, degree) {
  const len = sc.steps.length, oct = Math.floor(degree / len), idx = ((degree % len) + len) % len;
  return sc.root + sc.steps[idx] + oct * 12;
}
// 코드 진행: 4마디마다 코드 뿌리음이 바뀌어요
function musChordRoot(sc, bar) { return sc.prog[bar % sc.prog.length]; }
function musNextDegree(prev, chordDeg) {
  const r = Math.random();
  let d = prev + (r < 0.3 ? -1 : r < 0.6 ? 1 : r < 0.72 ? -2 : r < 0.84 ? 2 : 0);
  if (d < chordDeg - 2 || d > chordDeg + 9) d = chordDeg + 2 + Math.floor(Math.random() * 3);   // 코드에서 너무 멀어지면 되돌아와요
  return d;
}
function musPlay(freq, when, dur, type, vol) {
  const c = Snd.ctx;
  if (!c || !MUS.master) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), when + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(g); g.connect(MUS.master);
  o.start(when); o.stop(when + dur + 0.05);
  MUS.notes++;
}
function musSchedule() {
  const c = Snd.ctx;
  if (!c || !MUS.on) return;
  const spb = 60 / musBpm();
  while (MUS.nextT < c.currentTime + 0.5) {
    const sc = musScale(), bar = Math.floor(MUS.beat / 4), inBar = MUS.beat % 4, chord = musChordRoot(sc, bar);
    const night = musIsNight(), low = night ? -12 : 0;
    if (inBar === 0) {                                                  // 베이스 + 코드 아르페지오
      const root = musNote(sc, chord) - 12 + low;
      musPlay(midiHz(root), MUS.nextT, spb * 3.6, 'sine', 0.045);
      [0, 2, 4].forEach((k, i) => musPlay(midiHz(musNote(sc, chord + k) + low), MUS.nextT + i * spb * 0.25, spb * 2.2, sc.wave, 0.018));
    }
    if (Math.random() < (night ? 0.45 : 0.7)) {                           // 멜로디: 쉬는 박도 있어요
      MUS.deg = musNextDegree(MUS.deg, chord);
      musPlay(midiHz(musNote(sc, MUS.deg) + 12 + low), MUS.nextT, spb * (Math.random() < 0.3 ? 1.6 : 0.9), sc.wave, night ? 0.02 : 0.03);
    }
    if (weather && weather.t === 'rain' && Math.random() < 0.6) musPlay(midiHz(96 + Math.floor(Math.random() * 12)), MUS.nextT + Math.random() * spb, 0.12, 'sine', 0.012);
    MUS.nextT += spb;
    MUS.beat++;
  }
}
function musStart() {
  if (MUS.on) return true;
  Snd.init();
  const c = Snd.ctx;
  if (!c) return false;
  try { if (c.state === 'suspended') c.resume(); } catch (e) { /* 일부 브라우저는 터치 뒤에만 켜져요 */ }
  MUS.master = c.createGain();
  MUS.master.gain.value = MUS.vol * 0.9;
  MUS.master.connect(c.destination);
  MUS.on = true; MUS.nextT = c.currentTime + 0.2; MUS.beat = 0;
  MUS.timer = setInterval(musSchedule, 120);
  return true;
}
function musStop() {
  MUS.on = false;
  if (MUS.timer) { clearInterval(MUS.timer); MUS.timer = null; }
  if (MUS.master) { try { MUS.master.disconnect(); } catch (e) { /* 이미 끊김 */ } MUS.master = null; }
}
function musVolume(v) {
  MUS.vol = Math.max(0, Math.min(1, v));
  S.set.musicVol = MUS.vol;
  if (MUS.master) MUS.master.gain.value = MUS.vol * 0.9;
}
START_HOOKS.push(function () {
  MUS.vol = typeof S.set.musicVol === 'number' ? S.set.musicVol : 0.5;
  if (S.set.music && S.set.sound) {
    // 브라우저는 사용자의 첫 터치 뒤에만 소리를 허용해서, 첫 터치를 기다렸다가 시작해요
    const go = () => { if (S.set.music) musStart(); removeEventListener('pointerdown', go); };
    addEventListener('pointerdown', go);
  }
});
PANEL_EXT.music = function () {
  UI.cur = 'music'; UI.panel.style.display = 'flex';
  const sc = musScale(), sn = SEASONS[curSeason()];
  let h = head('🎵 정원 음악');
  h += '<div style="text-align:center;margin:8px 0"><div style="font-size:40px">' + (MUS.on ? '🎶' : '🔇') + '</div><b>' + (MUS.on ? '연주 중' : '꺼져 있어요') + '</b><div style="font-size:12px;opacity:.75;margin-top:4px">' + sn.n + ' · ' + (musIsNight() ? '밤 (느리고 낮게)' : '낮 (경쾌하게)') + ' · ' + musBpm() + ' BPM</div></div>';
  h += '<button class="btn ' + (MUS.on ? '' : 'g') + '" id="muT" style="width:100%;padding:10px">' + (MUS.on ? '⏹ 음악 끄기' : '▶ 음악 켜기') + '</button>';
  h += '<div style="margin:12px 0"><div style="font-size:13px;margin-bottom:4px">🔊 음량 ' + Math.round(MUS.vol * 100) + '%</div><input type="range" id="muV" min="0" max="100" value="' + Math.round(MUS.vol * 100) + '" style="width:100%"></div>';
  h += '<div style="font-size:12px;opacity:.8;line-height:1.7;padding:8px 10px;background:#ffffff10;border-radius:10px">🎼 지금 음계: ' + sc.steps.slice(0, 5).map(x => ['도', '도#', '레', '레#', '미', '파', '파#', '솔', '솔#', '라', '라#', '시'][x % 12]).join(' · ') + ' …<br>음악은 계절 · 시간 · 날씨에 맞춰 계속 새로 만들어져요. (연주한 음 ' + SBX.fmt(MUS.notes) + '개)</div>';
  h += '<div style="font-size:11px;opacity:.6;margin-top:6px">효과음이 꺼져 있으면 음악도 나오지 않아요. 설정에서 소리를 켜 주세요.</div>';
  UI.box.innerHTML = h; bindX();
  document.getElementById('muT').onclick = () => {
    if (MUS.on) { musStop(); S.set.music = false; } else { if (!S.set.sound) { SBX.toast('먼저 설정에서 소리를 켜 주세요'); return; } S.set.music = musStart(); }
    persist(); PANEL_EXT.music();
  };
  document.getElementById('muV').oninput = e => { musVolume(+e.target.value / 100); persist(); };
};
HUB_ADD.push(['music', '🎵', '정원 음악', '계절별 BGM']);
/* ============================================================
   📸 사진 모드: 화면 속 정원을 사진으로 남겨요
   - 필터 5종 · 액자 3종 · 날짜/계절/레벨 캡션
   - 사진은 이 기기에만 저장되는 파일로 내려받을 수 있어요 (서버에 올리지 않아요)
   ============================================================ */
extendDefault({ photos: 0 });
SAVE_FIX.push(s => { s.photos = s.photos | 0; });
const PHOTO_FILTERS = [
  { id: 'none', n: '기본', css: 'none' },
  { id: 'warm', n: '따뜻하게', css: 'sepia(0.35) saturate(1.25) brightness(1.04)' },
  { id: 'cool', n: '시원하게', css: 'saturate(1.1) hue-rotate(12deg) brightness(1.03)' },
  { id: 'vivid', n: '선명하게', css: 'saturate(1.6) contrast(1.1)' },
  { id: 'mono', n: '흑백', css: 'grayscale(1) contrast(1.1)' }
];
const PHOTO_FRAMES = [{ id: 'none', n: '없음' }, { id: 'polaroid', n: '폴라로이드' }, { id: 'film', n: '필름' }];
const PHOTO = { filter: 'none', frame: 'polaroid', album: [], busy: false, caption: true };
function photoCaption() {
  const sn = SEASONS[curSeason()];
  const lv = typeof flInfo === 'function' ? ' · Lv.' + flInfo().lv : '';
  return sn.n + ' · ' + today() + lv;
}
function photoCompose(src) {
  const w = src.width, h = src.height, f = PHOTO.frame;
  const pad = f === 'polaroid' ? Math.round(w * 0.04) : f === 'film' ? Math.round(w * 0.035) : 0;
  const bottom = f === 'polaroid' ? Math.round(h * 0.16) : pad;
  const cv = document.createElement('canvas');
  cv.width = w + pad * 2; cv.height = h + pad + bottom;
  const g = cv.getContext('2d');
  g.fillStyle = f === 'film' ? '#111' : '#fffdf5';
  g.fillRect(0, 0, cv.width, cv.height);
  const flt = PHOTO_FILTERS.find(x => x.id === PHOTO.filter);
  g.filter = flt ? flt.css : 'none';
  g.drawImage(src, pad, pad);
  g.filter = 'none';
  if (f === 'film') {
    g.fillStyle = '#e5e7eb';
    for (let y = 8; y < cv.height - 8; y += 26) { g.fillRect(4, y, pad - 8, 14); g.fillRect(cv.width - pad + 4, y, pad - 8, 14); }
  }
  if (PHOTO.caption) {
    g.fillStyle = f === 'film' ? '#e5e7eb' : '#374151';
    g.font = '600 ' + Math.max(12, Math.round(w * (f === 'polaroid' ? 0.03 : 0.022))) + 'px system-ui, sans-serif';
    g.textAlign = f === 'polaroid' ? 'center' : 'right';
    const tx = f === 'polaroid' ? cv.width / 2 : cv.width - pad - 8, ty = f === 'polaroid' ? h + pad + bottom * 0.55 : cv.height - Math.max(8, pad * 0.3);
    g.fillText('🌱 ' + photoCaption(), tx, ty);
  }
  return cv;
}
function photoCapture() {
  if (PHOTO.busy) return null;
  PHOTO.busy = true;
  try {
    renderer.render(scene, cam);                                   // 같은 순간에 그려서 바로 읽어요
    const shot = document.createElement('canvas');
    shot.width = renderer.domElement.width; shot.height = renderer.domElement.height;
    shot.getContext('2d').drawImage(renderer.domElement, 0, 0);
    const out = photoCompose(shot);
    const url = out.toDataURL('image/jpeg', 0.92);
    PHOTO.album.unshift({ url, t: Date.now(), cap: photoCaption(), filter: PHOTO.filter, frame: PHOTO.frame });
    if (PHOTO.album.length > 6) PHOTO.album.length = 6;
    S.photos++; persist();
    return url;
  } catch (e) {
    console.log('photo', e);
    return null;
  } finally { PHOTO.busy = false; }
}
function photoTake() {
  const hud = document.getElementById('hud'), pn = UI.panel;
  const hudOld = hud.style.display, pnOld = pn.style.display;
  hud.style.display = 'none'; pn.style.display = 'none';
  Snd.hatch();
  setTimeout(() => {
    const url = photoCapture();
    hud.style.display = hudOld; pn.style.display = pnOld === 'none' ? 'flex' : pnOld;
    if (url) SBX.toast('📸 찰칵! 앨범에 담았어요', '#bfdbfe'); else SBX.toast('사진을 찍지 못했어요');
    if (UI.cur === 'photo') PANEL_EXT.photo();
  }, 160);
}
PANEL_EXT.photo = function () {
  UI.cur = 'photo'; UI.panel.style.display = 'flex';
  let h = head('📸 사진 모드 <small style="opacity:.7">' + S.photos + '장 찍음</small>');
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:4px">필터</div><div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">' + PHOTO_FILTERS.map(f => '<button class="btn ' + (PHOTO.filter === f.id ? 'g' : '') + '" data-pf="' + f.id + '" style="padding:4px 8px;font-size:12px">' + f.n + '</button>').join('') + '</div>';
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:4px">액자</div><div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">' + PHOTO_FRAMES.map(f => '<button class="btn ' + (PHOTO.frame === f.id ? 'g' : '') + '" data-pr="' + f.id + '" style="padding:4px 8px;font-size:12px">' + f.n + '</button>').join('') + '</div>';
  h += '<label style="font-size:12px;opacity:.85;display:block;margin-bottom:8px"><input type="checkbox" id="phCap" ' + (PHOTO.caption ? 'checked' : '') + '> 날짜 · 계절 캡션 넣기</label>';
  h += '<button class="btn g" id="phGo" style="width:100%;padding:12px;font-size:16px">📸 사진 찍기</button>';
  if (PHOTO.album.length) {
    h += '<hr style="opacity:.2"><b>🖼️ 앨범 (이번에 켠 동안 최근 ' + PHOTO.album.length + '장)</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px">' +
      PHOTO.album.map((p, i) => '<div style="background:#ffffff10;border-radius:8px;padding:4px"><img src="' + p.url + '" style="width:100%;border-radius:6px;display:block"><div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px"><small style="opacity:.7">' + new Date(p.t).toLocaleTimeString().slice(0, 5) + '</small><a href="' + p.url + '" download="garden-' + p.t + '.jpg" style="color:#7dd3fc;font-size:12px">⬇ 저장</a></div></div>').join('') + '</div>';
  } else h += '<p style="font-size:12px;opacity:.65;margin-top:10px">사진을 찍으면 앨범에 쌓여요. 앨범은 게임을 끄면 사라지니 마음에 드는 사진은 ⬇ 저장하세요.</p>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { PHOTO.filter = b.dataset.pf; PANEL_EXT.photo(); });
  UI.box.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => { PHOTO.frame = b.dataset.pr; PANEL_EXT.photo(); });
  document.getElementById('phCap').onchange = e => { PHOTO.caption = e.target.checked; };
  document.getElementById('phGo').onclick = photoTake;
};
HUB_ADD.push(['photo', '📸', '사진 모드', '필터·액자']);
ACHS.push(
  { id: 'ph1', t: '사진 1장 찍기', test: s => (s.photos | 0) >= 1, r: 50000 },
  { id: 'ph20', t: '사진 20장 찍기', test: s => (s.photos | 0) >= 20, r: 5000000 }
);
/* ============================================================
   🧺 자동 판매: 가방이 꽉 차기 전에 알아서 팔아 주고, 아끼는 작물은 남겨 둬요
   - 지킬 것 고르기: 변이 작물 · 요리 · 물고기 · 비싼 것(1개 가치 기준)
   - "필터 판매" 버튼으로 지금 바로 조건에 맞는 것만 팔 수도 있어요
   ============================================================ */
extendDefault({ as: { on: false, n: 120, keepMut: true, keepDish: true, keepFish: false, keepVal: 0, sold: 0, earned: 0 } });
SAVE_FIX.push(s => {
  const d = { on: false, n: 120, keepMut: true, keepDish: true, keepFish: false, keepVal: 0, sold: 0, earned: 0 };
  if (!s.as || typeof s.as !== 'object' || Array.isArray(s.as)) s.as = d;
  Object.keys(d).forEach(k => { if (typeof s.as[k] !== typeof d[k]) s.as[k] = d[k]; });
  s.as.n = Math.max(20, Math.min(480, s.as.n | 0));
});
const AS_COUNTS = [40, 80, 120, 200, 300, 450];
const AS_VALS = [0, 1e4, 1e6, 1e8, 1e10, 1e12];
function asIsDish(f) { return (f.id || '').indexOf('dish:') === 0; }
function asIsFish(f) { return (f.id || '').indexOf('fish:') === 0; }
function asIsMut(f) { const c = CMAP[f.id]; return !!c && f.n !== c.n; }
function asKeep(f) {
  const a = S.as;
  if (a.keepDish && asIsDish(f)) return true;
  if (a.keepFish && asIsFish(f)) return true;
  if (a.keepMut && asIsMut(f)) return true;
  if (a.keepVal > 0 && f.v >= a.keepVal) return true;
  return false;
}
function asUnit() {
  let mul = rebirthBonus(S) * (1 + petBonus('sell'));
  SELL_MULS.forEach(f => { mul *= f(); });
  return mul;
}
function asPreview() {
  const unit = asUnit();
  let n = 0, v = 0, keep = 0;
  S.bag.forEach(f => { if (asKeep(f)) keep++; else { n++; v += f.v * (f.id ? marketMul(f.id) : 1) * unit; } });
  return { n, v: Math.floor(v), keep };
}
// 조건에 맞지 않는(= 지키지 않는) 것만 판매해요. sellAll 과 같은 계산식을 써요.
function sellFiltered() {
  const unit = asUnit(), rest = [];
  let n = 0, v = 0;
  S.bag.forEach(f => { if (asKeep(f)) rest.push(f); else { n++; v += f.v * (f.id ? marketMul(f.id) : 1) * unit; } });
  if (!n) return 0;
  v = Math.floor(v);
  S.bag = rest;
  S.money += v; S.earned += v; questAdd('earn', v);
  SELL_HOOKS.forEach(f => f(v, n));
  S.as.sold += n; S.as.earned += v;
  SBX.award(Math.min(50, v / 200 + n));
  Snd.sell(); checkAch(); persist(); refreshBar();
  return v;
}
let asT = 0;
TICK_HOOKS.push(function (dt) {
  if (!S.as.on) return;
  asT -= dt;
  if (asT > 0) return;
  asT = 4;
  if (S.bag.length < S.as.n) return;
  const v = sellFiltered();
  if (v) SBX.toast('🧺 자동 판매! 💰 ' + SBX.fmt(v), '#86efac');
  else if (S.bag.length >= S.as.n) { asT = 30; }                    // 팔 게 없으면 30초 쉬어요
});
PANEL_EXT.autosell = function () {
  UI.cur = 'autosell'; UI.panel.style.display = 'flex';
  const a = S.as, pv = asPreview();
  let h = head('🧺 자동 판매');
  h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>자동 판매 ' + (a.on ? '켜짐' : '꺼짐') + '</b><button class="btn ' + (a.on ? 'g' : '') + '" id="asOn">' + (a.on ? 'ON' : 'OFF') + '</button></div>';
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:3px">가방이 이만큼 차면 팔아요</div><div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">' + AS_COUNTS.map(n => '<button class="btn ' + (a.n === n ? 'g' : '') + '" data-an="' + n + '" style="padding:4px 8px;font-size:12px">' + n + '개</button>').join('') + '</div>';
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:3px">이런 건 팔지 않고 지켜요</div>' + [['keepMut', '🧬 변이 작물'], ['keepDish', '🍽️ 요리'], ['keepFish', '🐟 물고기']].map(([k, t]) => '<label style="display:block;font-size:13px;margin:4px 0"><input type="checkbox" data-ak="' + k + '" ' + (a[k] ? 'checked' : '') + '> ' + t + '</label>').join('');
  h += '<div style="font-size:12px;opacity:.75;margin:8px 0 3px">1개 가치가 이 이상이면 지켜요</div><div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px">' + AS_VALS.map(v => '<button class="btn ' + (a.keepVal === v ? 'g' : '') + '" data-av="' + v + '" style="padding:4px 8px;font-size:12px">' + (v ? SBX.fmt(v) + '↑' : '없음') + '</button>').join('') + '</div>';
  h += '<div style="padding:8px 10px;border-radius:10px;background:#ffffff10;font-size:13px;line-height:1.7">지금 가방 ' + S.bag.length + '개 중<br>🛒 팔릴 것 <b>' + pv.n + '개</b> (💰 ' + SBX.fmt(pv.v) + ') · 🛡️ 지킬 것 <b>' + pv.keep + '개</b></div>';
  h += '<button class="btn o" id="asNow" style="width:100%;margin-top:8px" ' + (pv.n ? '' : 'disabled') + '>🧺 지금 필터 판매</button>';
  h += '<div style="font-size:11px;opacity:.65;margin-top:8px">지금까지 자동·필터 판매로 ' + SBX.fmt(a.sold) + '개 · 💰 ' + SBX.fmt(a.earned) + '</div>';
  UI.box.innerHTML = h; bindX();
  document.getElementById('asOn').onclick = () => { S.as.on = !S.as.on; persist(); PANEL_EXT.autosell(); };
  UI.box.querySelectorAll('[data-an]').forEach(b => b.onclick = () => { S.as.n = +b.dataset.an; persist(); PANEL_EXT.autosell(); });
  UI.box.querySelectorAll('[data-av]').forEach(b => b.onclick = () => { S.as.keepVal = +b.dataset.av; persist(); PANEL_EXT.autosell(); });
  UI.box.querySelectorAll('[data-ak]').forEach(b => b.onchange = () => { S.as[b.dataset.ak] = b.checked; persist(); PANEL_EXT.autosell(); });
  document.getElementById('asNow').onclick = () => { const v = sellFiltered(); if (v) SBX.toast('💰 ' + SBX.fmt(v) + ' 판매!', '#86efac'); PANEL_EXT.autosell(); };
};
HUB_ADD.push(['autosell', '🧺', '자동 판매', '가방 정리']);
ACHS.push(
  { id: 'as100', t: '필터·자동 판매로 100개 팔기', test: s => !!(s.as && s.as.sold >= 100), r: 1000000 },
  { id: 'as2k', t: '필터·자동 판매로 2,000개 팔기', test: s => !!(s.as && s.as.sold >= 2000), r: 3e8 }
);
/* ============================================================
   🏅 작물 훈장: 같은 작물을 많이 거두면 훈장과 보상을 받아요
   - 작물마다 수확 횟수로 5단계 (50 · 200 · 1,000 · 5,000 · 20,000)
   - 가치 보너스는 기존 '숙련도(레벨)'가 맡고, 훈장은 보상 전용이라 값이 이중으로 오르지 않아요
   ============================================================ */
const MAS_TIERS = [
  { n: 50, m: 5000, t: '견습', e: '🥉' },
  { n: 200, m: 40000, t: '숙련', e: '🥈' },
  { n: 1000, m: 500000, t: '장인', e: '🥇' },
  { n: 5000, m: 8000000, t: '명인', e: '💎', sprout: 1 },
  { n: 20000, m: 200000000, t: '전설', e: '👑', sprout: 3 }
];
extendDefault({ mas: { claim: {}, shown: {} } });
SAVE_FIX.push(s => {
  if (!s.mas || typeof s.mas !== 'object' || Array.isArray(s.mas)) s.mas = { claim: {}, shown: {} };
  ['claim', 'shown'].forEach(k => { if (!s.mas[k] || typeof s.mas[k] !== 'object' || Array.isArray(s.mas[k])) s.mas[k] = {}; });
});
function masCount(id) { return (S.alm && S.alm.cropH && S.alm.cropH[id]) | 0; }
function masTier(id) {
  const c = masCount(id);
  let t = -1;
  MAS_TIERS.forEach((x, i) => { if (c >= x.n) t = i; });
  return t;
}
function masNext(id) { const t = masTier(id); return MAS_TIERS[t + 1] || null; }
function masProgress(id) {
  const t = masTier(id), c = masCount(id), lo = t < 0 ? 0 : MAS_TIERS[t].n, nx = MAS_TIERS[t + 1];
  if (!nx) return 1;
  return Math.max(0, Math.min(1, (c - lo) / (nx.n - lo)));
}
function masReady(id, i) { return masCount(id) >= MAS_TIERS[i].n && !S.mas.claim[id + ':' + i]; }
function masAnyReady() { return CROPS.some(c => MAS_TIERS.some((t, i) => masReady(c.id, i))); }
function masClaim(id, i) {
  if (!CMAP[id] || !MAS_TIERS[i] || !masReady(id, i)) return false;
  const t = MAS_TIERS[i];
  S.mas.claim[id + ':' + i] = 1;
  const v = dayMoney(t.m);
  S.money += v;
  if (t.sprout) S.sprouts += t.sprout;
  Snd.hatch(); persist(); refreshBar();
  SBX.toast(t.e + ' ' + CMAP[id].e + CMAP[id].n + ' ' + t.t + ' 훈장 보상! 💰 ' + SBX.fmt(v) + (t.sprout ? ' · 🌱 +' + t.sprout : ''), '#fde047');
  return true;
}
function masClaimAll() {
  let n = 0;
  CROPS.forEach(c => MAS_TIERS.forEach((t, i) => { if (masClaim(c.id, i)) n++; }));
  return n;
}
// 훈장 단계가 오르면 알려 줘요 (수확 가치는 바꾸지 않아요)
HARVEST_HOOKS.push(function (i, c, m, v) {
  const t = masTier(c.id);
  const before = S.mas.shown[c.id];
  if (t > (before === undefined ? -1 : before)) {
    S.mas.shown[c.id] = t;
    if (t >= 0 && before !== undefined) SBX.toast(MAS_TIERS[t].e + ' ' + c.e + c.n + ' ' + MAS_TIERS[t].t + ' 훈장!', '#bef264');
  }
});
function masTotalTiers() { return CROPS.reduce((a, c) => a + masTier(c.id) + 1, 0); }
PANEL_EXT.mastery = function () {
  UI.cur = 'mastery'; UI.panel.style.display = 'flex';
  const total = masTotalTiers(), max = CROPS.length * MAS_TIERS.length;
  let h = head('🏅 작물 훈장');
  h += '<div style="font-size:12px;opacity:.8;margin-bottom:6px">등급 ' + total + ' / ' + max + ' · 같은 작물을 많이 거두면 훈장 보상을 받아요 (가치 보너스는 기존 숙련도 레벨이 담당)</div>';
  h += '<button class="btn o" id="masAll" style="width:100%;margin-bottom:8px" ' + (masAnyReady() ? '' : 'disabled') + '>🎁 받을 보상 모두 받기</button>';
  CROPS.forEach(c => {
    const t = masTier(c.id), nx = masNext(c.id), cnt = masCount(c.id);
    h += '<div style="margin:5px 0;padding:6px 8px;background:#ffffff10;border-radius:10px"><div style="display:flex;justify-content:space-between;font-size:13px"><b>' + c.e + ' ' + c.n + '</b><span>' + (t < 0 ? '미등급' : MAS_TIERS[t].e + ' ' + MAS_TIERS[t].t) + '</span></div>';
    h += '<div style="height:6px;background:#00000055;border-radius:3px;margin:4px 0;overflow:hidden"><div style="height:100%;width:' + Math.round(masProgress(c.id) * 100) + '%;background:#84cc16"></div></div>';
    h += '<div style="font-size:11px;opacity:.75;display:flex;justify-content:space-between"><span>수확 ' + SBX.fmt(cnt) + '개' + (nx ? ' / 다음 ' + SBX.fmt(nx.n) : ' · 최고 등급') + '</span><span>';
    MAS_TIERS.forEach((x, i) => { if (masReady(c.id, i)) h += '<button class="btn g" data-mc="' + c.id + ':' + i + '" style="padding:1px 6px;font-size:11px;margin-left:3px">' + x.e + '받기</button>'; });
    h += '</span></div></div>';
  });
  UI.box.innerHTML = h; bindX();
  document.getElementById('masAll').onclick = () => { masClaimAll(); PANEL_EXT.mastery(); };
  UI.box.querySelectorAll('[data-mc]').forEach(b => b.onclick = () => { const p = b.dataset.mc.split(':'); masClaim(p[0], +p[1]); PANEL_EXT.mastery(); });
};
HUB_ADD.push(['mastery', '🏅', '작물 훈장', '작물별 5단계 보상']);
ACHS.push(
  { id: 'mas5', t: '작물 훈장 합계 5개', test: s => masTotalTiers() >= 5, r: 200000 },
  { id: 'mas30', t: '작물 훈장 합계 30개', test: s => masTotalTiers() >= 30, r: 60000000 }
);
/* ============================================================
   🥁 수확 콤보: 3초 안에 이어서 수확하면 콤보가 쌓여 수확 가치가 커져요
   - 콤보 10마다 +5% (최대 +50%) · 콤보가 끊기면 처음부터
   - 최고 콤보 기록과 마일스톤 보상이 있어요
   ============================================================ */
const CB_WINDOW = 3.0, CB_STEP = 10, CB_PER = 0.05, CB_MAX = 0.5;
const CB_MILES = [
  { n: 25, m: 30000, t: '콤보 25' },
  { n: 60, m: 400000, t: '콤보 60' },
  { n: 120, m: 6000000, t: '콤보 120' },
  { n: 250, m: 150000000, t: '콤보 250', sprout: 1 }
];
extendDefault({ cb: { best: 0, claim: {}, total: 0 } });
SAVE_FIX.push(s => {
  if (!s.cb || typeof s.cb !== 'object' || Array.isArray(s.cb)) s.cb = { best: 0, claim: {}, total: 0 };
  s.cb.best = s.cb.best | 0; s.cb.total = s.cb.total | 0;
  if (!s.cb.claim || typeof s.cb.claim !== 'object' || Array.isArray(s.cb.claim)) s.cb.claim = {};
});
const CB = { n: 0, left: 0, chip: null };
function cbMul(n) { return 1 + Math.min(CB_MAX, Math.floor(n / CB_STEP) * CB_PER); }
function cbHit() {
  CB.n++; CB.left = CB_WINDOW;
  S.cb.total++;
  if (CB.n > S.cb.best) S.cb.best = CB.n;
  return CB.n;
}
function cbBreak() {
  if (CB.n >= 10) SBX.toast('🥁 콤보 ' + CB.n + ' 끝!', '#fcd34d');
  CB.n = 0; CB.left = 0;
}
HARVEST_HOOKS.push(function (i, c, m, v) {
  const n = cbHit();
  return v * cbMul(n);
});
function cbReady(i) { return S.cb.best >= CB_MILES[i].n && !S.cb.claim[CB_MILES[i].n]; }
function cbAnyReady() { return CB_MILES.some((x, i) => cbReady(i)); }
function cbClaim(i) {
  if (!CB_MILES[i] || !cbReady(i)) return false;
  const x = CB_MILES[i], v = dayMoney(x.m);
  S.cb.claim[x.n] = 1; S.money += v;
  if (x.sprout) S.sprouts += x.sprout;
  Snd.hatch(); persist(); refreshBar();
  SBX.toast('🥁 ' + x.t + ' 달성! 💰 ' + SBX.fmt(v) + (x.sprout ? ' · 🌱 +' + x.sprout : ''), '#fde047');
  return true;
}
START_HOOKS.push(function () {
  CB.chip = el('div', { className: 'chip', style: 'right:10px;top:340px;font-size:13px;display:none;text-align:center;pointer-events:none' }, '');
  document.getElementById('hud').appendChild(CB.chip);
});
TICK_HOOKS.push(function (dt) {
  if (CB.n > 0) {
    CB.left -= dt;
    if (CB.left <= 0) cbBreak();
  }
  if (!CB.chip) return;
  if (CB.n >= 3) {
    CB.chip.style.display = 'block';
    const pct = Math.max(0, Math.min(1, CB.left / CB_WINDOW));
    CB.chip.innerHTML = '🥁 <b>' + CB.n + ' 콤보</b> ×' + cbMul(CB.n).toFixed(2) + '<div style="height:4px;background:#00000066;border-radius:2px;margin-top:3px"><div style="height:100%;width:' + Math.round(pct * 100) + '%;background:#fbbf24;border-radius:2px"></div></div>';
  } else CB.chip.style.display = 'none';
});
PANEL_EXT.combo = function () {
  UI.cur = 'combo'; UI.panel.style.display = 'flex';
  let h = head('🥁 수확 콤보');
  h += '<div style="text-align:center;margin:6px 0"><div style="font-size:36px">🥁</div><div style="font-size:13px">최고 콤보 <b>' + S.cb.best + '</b> · 지금까지 이어 수확 ' + SBX.fmt(S.cb.total) + '번</div><div style="font-size:12px;opacity:.75;margin-top:4px">' + CB_WINDOW + '초 안에 다음 작물을 수확하면 콤보가 이어져요<br>콤보 ' + CB_STEP + '마다 수확 가치 +' + Math.round(CB_PER * 100) + '% (최대 +' + Math.round(CB_MAX * 100) + '%)</div></div>';
  h += '<div style="font-size:12px;opacity:.7;margin:6px 0 2px">콤보 배율표</div><div style="display:flex;gap:3px;flex-wrap:wrap;margin-bottom:8px">' + [0, 10, 20, 30, 40, 50, 60].map(n => '<span style="padding:2px 6px;border-radius:6px;font-size:11px;background:' + (CB.n >= n && n > 0 ? '#f59e0b55' : '#ffffff14') + '">' + n + '→×' + cbMul(n).toFixed(2) + '</span>').join('') + '</div>';
  CB_MILES.forEach((x, i) => {
    const ok = S.cb.best >= x.n, got = S.cb.claim[x.n];
    h += '<div style="margin:4px 0;padding:6px 8px;background:#ffffff10;border-radius:8px;display:flex;justify-content:space-between;align-items:center;opacity:' + (ok ? 1 : 0.55) + '"><span>' + (got ? '✅' : ok ? '🎁' : '🔒') + ' ' + x.t + '</span>' + (cbReady(i) ? '<button class="btn g" data-cm="' + i + '" style="padding:3px 8px">받기</button>' : '<small style="opacity:.7">💰 ' + SBX.fmt(dayMoney(x.m)) + (x.sprout ? ' · 🌱' + x.sprout : '') + '</small>') + '</div>';
  });
  h += '<div style="font-size:11px;opacity:.6;margin-top:8px">tip: 다 자란 밭이 많을 때 한꺼번에 눌러 보세요. 자동 수확(토끼)도 콤보로 계산돼요.</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { cbClaim(+b.dataset.cm); PANEL_EXT.combo(); });
};
HUB_ADD.push(['combo', '🥁', '수확 콤보', '이어 수확 보너스']);
ACHS.push(
  { id: 'cb30', t: '수확 콤보 30 달성', test: s => !!(s.cb && s.cb.best >= 30), r: 100000 },
  { id: 'cb100', t: '수확 콤보 100 달성', test: s => !!(s.cb && s.cb.best >= 100), r: 20000000 }
);
/* ============================================================
   🙏 기우제: 돈을 내고 다음 날씨를 내가 고르는 의식
   - 맑은 날에만 올릴 수 있고, 날씨마다 값과 기다리는 시간이 달라요
   - 날씨는 곧 변이! 서리 · 번개 · 달빛 · 유성우로 원하는 변이를 노려 보세요
   ============================================================ */
const RIT_LIST = [
  { id: 'rain', e: '🌧️', n: '기우제', m: 20000, cd: 120, mut: '젖은 ×2 · 성장 ×1.5' },
  { id: 'frost', e: '❄️', n: '서리 의식', m: 150000, cd: 180, mut: '얼음 ×4' },
  { id: 'thunder', e: '⛈️', n: '뇌우 의식', m: 1200000, cd: 240, mut: '감전 ×8' },
  { id: 'moon', e: '🌙', n: '달맞이 의식', m: 9000000, cd: 300, mut: '달빛 ×5' },
  { id: 'meteor', e: '☄️', n: '별똥별 의식', m: 150000000, cd: 600, mut: '천체 ×15' }
];
extendDefault({ rit: { n: 0, cdUntil: 0, per: {}, spent: 0 } });
SAVE_FIX.push(s => {
  if (!s.rit || typeof s.rit !== 'object' || Array.isArray(s.rit)) s.rit = { n: 0, cdUntil: 0, per: {}, spent: 0 };
  s.rit.n = s.rit.n | 0; s.rit.cdUntil = +s.rit.cdUntil || 0; s.rit.spent = +s.rit.spent || 0;
  if (!s.rit.per || typeof s.rit.per !== 'object' || Array.isArray(s.rit.per)) s.rit.per = {};
});
function ritCost(r) { return dayMoney(r.m); }
function ritCdLeft() { return Math.max(0, Math.ceil((S.rit.cdUntil - Date.now()) / 1000)); }
function ritCan(id) {
  const r = RIT_LIST.find(x => x.id === id);
  if (!r) return '없는 의식이에요';
  if (!weather || weather.t !== 'clear') return '날씨가 맑을 때만 올릴 수 있어요';
  if (ritCdLeft() > 0) return '의식이 끝나길 ' + ritCdLeft() + '초 기다려요';
  if (S.money < ritCost(r)) return '💰이 모자라요';
  return '';
}
function ritPerform(id) {
  const why = ritCan(id);
  if (why) return why;
  const r = RIT_LIST.find(x => x.id === id), cost = ritCost(r);
  S.money -= cost; S.rit.spent += cost; S.rit.n++;
  S.rit.per[id] = (S.rit.per[id] | 0) + 1;
  S.rit.cdUntil = Date.now() + r.cd * 1000;
  weather.nextType = id;
  weather.next = Date.now() + 4000;                         // 곧 날씨가 바뀌어요
  Snd.hatch(); persist(); refreshBar(); checkAch();
  SBX.toast(r.e + ' ' + r.n + '을 올렸어요! 곧 날씨가 바뀌어요', '#bfdbfe');
  return '';
}
PANEL_EXT.ritual = function () {
  UI.cur = 'ritual'; UI.panel.style.display = 'flex';
  const clear = weather && weather.t === 'clear', cd = ritCdLeft();
  let h = head('🙏 날씨 의식 <small style="opacity:.7">' + S.rit.n + '번</small>');
  h += '<div style="font-size:12px;opacity:.8;margin-bottom:6px;line-height:1.6">지금 날씨: <b>' + (WEATHERS[weather.t] ? WEATHERS[weather.t].n.split(' (')[0] : '맑음') + '</b>' + (clear ? '' : ' · 맑아질 때까지 기다려요') + (cd ? ' · 🕯️ 재사용 ' + cd + '초' : '') + '</div>';
  RIT_LIST.forEach(r => {
    const why = ritCan(r.id);
    h += '<div style="margin:5px 0;padding:8px;background:#ffffff10;border-radius:10px;display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b>' + r.e + ' ' + r.n + '</b><div style="font-size:11px;opacity:.75">' + r.mut + ' · 올린 횟수 ' + (S.rit.per[r.id] | 0) + '</div></div><button class="btn ' + (why ? '' : 'g') + '" data-rt="' + r.id + '" style="padding:5px 9px;font-size:12px" ' + (why ? 'disabled' : '') + '>💰 ' + SBX.fmt(ritCost(r)) + '</button></div>';
  });
  h += '<div style="font-size:11px;opacity:.65;margin-top:8px">의식에 쓴 돈 💰 ' + SBX.fmt(S.rit.spent) + ' · 올리면 4초 뒤 날씨가 바뀌고 그 날씨의 보통 시간만큼 이어져요.</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { const w = ritPerform(b.dataset.rt); if (w) SBX.toast(w); PANEL_EXT.ritual(); });
};
HUB_ADD.push(['ritual', '🙏', '날씨 의식', '다음 날씨 고르기']);
ACHS.push(
  { id: 'rit1', t: '날씨 의식 처음 올리기', test: s => !!(s.rit && s.rit.n >= 1), r: 60000 },
  { id: 'rit30', t: '날씨 의식 30번 올리기', test: s => !!(s.rit && s.rit.n >= 30), r: 80000000 }
);
/* ============================================================
   ⏱️ 3분 수확 도전: 3분 동안 수확으로 얼마나 벌 수 있을까?
   - 시작하면 3분 타이머가 돌고, 그 안에 수확한 가치를 합쳐요
   - 등급(동 · 은 · 금 · 백금 · 전설)은 내 환생 단계에 맞춰 달라져요
   - 하루에 보상은 3번까지, 기록은 언제든 갱신할 수 있어요
   ============================================================ */
const CH_TIME = 180, CH_DAILY = 3;
const CH_GRADES = [
  { id: 'bronze', e: '🥉', n: '동', need: 3000, m: 15000 },
  { id: 'silver', e: '🥈', n: '은', need: 20000, m: 80000 },
  { id: 'gold', e: '🥇', n: '금', need: 120000, m: 400000 },
  { id: 'plat', e: '💎', n: '백금', need: 800000, m: 2500000, sprout: 1 },
  { id: 'legend', e: '👑', n: '전설', need: 6000000, m: 15000000, sprout: 2 }
];
extendDefault({ ch: { best: 0, runs: 0, day: '', done: 0, gradeBest: -1 } });
SAVE_FIX.push(s => {
  const d = { best: 0, runs: 0, day: '', done: 0, gradeBest: -1 };
  if (!s.ch || typeof s.ch !== 'object' || Array.isArray(s.ch)) s.ch = d;
  Object.keys(d).forEach(k => { if (typeof s.ch[k] !== typeof d[k]) s.ch[k] = d[k]; });
});
const CH = { on: false, left: 0, sum: 0, n: 0, chip: null, last: null };
function chNeed(g) { return Math.floor(g.need * Math.pow(2.2, Math.min(14, S.rebirth))); }
function chGradeOf(v) {
  let gi = -1;
  CH_GRADES.forEach((g, i) => { if (v >= chNeed(g)) gi = i; });
  return gi;
}
function chRunsToday() { return S.ch.day === today() ? S.ch.done : 0; }
function chStart() {
  if (CH.on) return false;
  CH.on = true; CH.left = CH_TIME; CH.sum = 0; CH.n = 0; CH.last = null;
  SBX.banner('⏱️ 3분 도전 시작!<br><small style="font-size:14px">최대한 많이 수확해요</small>', 1800);
  return true;
}
function chFinish() {
  if (!CH.on) return null;
  CH.on = false;
  const gi = chGradeOf(CH.sum), res = { sum: CH.sum, n: CH.n, grade: gi, money: 0, sprout: 0, rec: false, paid: false };
  S.ch.runs++;
  if (CH.sum > S.ch.best) { S.ch.best = CH.sum; res.rec = true; }
  if (gi > S.ch.gradeBest) S.ch.gradeBest = gi;
  if (S.ch.day !== today()) { S.ch.day = today(); S.ch.done = 0; }
  if (gi >= 0 && S.ch.done < CH_DAILY) {
    const g = CH_GRADES[gi];
    res.money = dayMoney(g.m); res.sprout = g.sprout || 0; res.paid = true;
    S.money += res.money; S.sprouts += res.sprout;
    S.ch.done++;
  }
  CH.last = res;
  Snd.hatch(); persist(); refreshBar(); checkAch();
  SBX.banner((gi >= 0 ? CH_GRADES[gi].e + ' ' + CH_GRADES[gi].n + ' 등급!' : '아쉬워요, 등급 없음') + '<br><small style="font-size:14px">' + SBX.fmt(CH.sum) + ' 수확' + (res.rec ? ' · 신기록!' : '') + '</small>', 3000);
  if (UI.cur === 'challenge') PANEL_EXT.challenge();
  return res;
}
HARVEST_HOOKS.push(function (i, c, m, v) {
  if (CH.on) { CH.sum += v; CH.n++; }
});
START_HOOKS.push(function () {
  CH.chip = el('div', { className: 'chip', style: 'right:10px;top:290px;font-size:12px;display:none;text-align:center;pointer-events:none' }, '');
  document.getElementById('hud').appendChild(CH.chip);
});
TICK_HOOKS.push(function (dt) {
  if (CH.on) {
    CH.left -= dt;
    if (CH.left <= 0) { chFinish(); }
  }
  if (!CH.chip) return;
  if (CH.on) {
    CH.chip.style.display = 'block';
    const gi = chGradeOf(CH.sum), mm = Math.floor(CH.left / 60), ss = ('0' + Math.floor(CH.left % 60)).slice(-2);
    CH.chip.innerHTML = '⏱️ <b>' + mm + ':' + ss + '</b><br>💰 ' + SBX.fmt(CH.sum) + (gi >= 0 ? ' ' + CH_GRADES[gi].e : '');
  } else CH.chip.style.display = 'none';
});
PANEL_EXT.challenge = function () {
  UI.cur = 'challenge'; UI.panel.style.display = 'flex';
  let h = head('⏱️ 3분 수확 도전');
  h += '<div style="font-size:12px;opacity:.8;margin-bottom:6px">최고 기록 <b>' + SBX.fmt(S.ch.best) + '</b> · 도전 ' + S.ch.runs + '번 · 오늘 보상 ' + chRunsToday() + ' / ' + CH_DAILY + '</div>';
  if (CH.on) {
    h += '<div style="text-align:center;padding:14px;background:#ffffff10;border-radius:12px"><div style="font-size:30px">⏱️</div><b>진행 중! ' + Math.ceil(CH.left) + '초 남음</b><div>지금까지 💰 ' + SBX.fmt(CH.sum) + ' (' + CH.n + '개)</div></div>';
    h += '<button class="btn r" id="chStop" style="width:100%;margin-top:8px">그만하기 (지금 기록으로 끝내기)</button>';
  } else {
    h += '<button class="btn g" id="chGo" style="width:100%;padding:12px;font-size:16px">▶ 도전 시작</button>';
  }
  if (CH.last && !CH.on) h += '<div style="margin-top:8px;padding:8px;border-radius:10px;background:#16a34a33;font-size:13px">방금 결과: ' + (CH.last.grade >= 0 ? CH_GRADES[CH.last.grade].e + ' ' + CH_GRADES[CH.last.grade].n : '등급 없음') + ' · 💰 ' + SBX.fmt(CH.last.sum) + (CH.last.rec ? ' · 🎉 신기록' : '') + '<br>' + (CH.last.paid ? '보상 💰 ' + SBX.fmt(CH.last.money) + (CH.last.sprout ? ' · 🌱+' + CH.last.sprout : '') : '보상 없음 (등급이 없거나 오늘 보상을 다 받았어요)') + '</div>';
  h += '<div style="font-size:12px;opacity:.7;margin:10px 0 3px">등급 기준 (환생 단계에 맞춰 올라가요)</div>';
  CH_GRADES.forEach((g, i) => {
    h += '<div style="display:flex;justify-content:space-between;font-size:13px;padding:3px 6px;opacity:' + (S.ch.gradeBest >= i ? 1 : 0.6) + '"><span>' + g.e + ' ' + g.n + (S.ch.gradeBest >= i ? ' ✔' : '') + '</span><span>' + SBX.fmt(chNeed(g)) + ' 수확 → 💰 ' + SBX.fmt(dayMoney(g.m)) + (g.sprout ? ' · 🌱' + g.sprout : '') + '</span></div>';
  });
  UI.box.innerHTML = h; bindX();
  const go = document.getElementById('chGo'), st = document.getElementById('chStop');
  if (go) go.onclick = () => { chStart(); closePanel(); };
  if (st) st.onclick = () => { chFinish(); };
};
HUB_ADD.push(['challenge', '⏱️', '3분 도전', '수확 기록 도전']);
ACHS.push(
  { id: 'ch1', t: '3분 도전 등급 받기', test: s => !!(s.ch && s.ch.gradeBest >= 0), r: 80000 },
  { id: 'ch4', t: '3분 도전 백금 등급 이상', test: s => !!(s.ch && s.ch.gradeBest >= 3), r: 90000000 }
);
/* ============================================================
   📊 기록실: 최근 7일 수확 · 수입 그래프와 개인 최고 기록 모음
   - 날마다 수확량 / 판매 수입 / 수확 가치를 기록해요 (최근 14일만 보관)
   ============================================================ */
extendDefault({ rec: { days: {}, bestDayEarn: 0, bestDayH: 0, maxBag: 0 } });
SAVE_FIX.push(s => {
  if (!s.rec || typeof s.rec !== 'object' || Array.isArray(s.rec)) s.rec = { days: {}, bestDayEarn: 0, bestDayH: 0, maxBag: 0 };
  if (!s.rec.days || typeof s.rec.days !== 'object' || Array.isArray(s.rec.days)) s.rec.days = {};
  s.rec.bestDayEarn = +s.rec.bestDayEarn || 0; s.rec.bestDayH = s.rec.bestDayH | 0; s.rec.maxBag = s.rec.maxBag | 0;
  recTrim(s.rec);
});
function recTrim(r) {
  const keys = Object.keys(r.days).sort();
  while (keys.length > 14) delete r.days[keys.shift()];
}
function recDay(key) {
  const k = key || today();
  if (!S.rec.days[k]) { S.rec.days[k] = { h: 0, earn: 0, val: 0 }; recTrim(S.rec); }
  return S.rec.days[k];
}
function recDateKey(offset) {
  const d = new Date(Date.now() - offset * 86400000);
  return d.toISOString().slice(0, 10);
}
HARVEST_HOOKS.push(function (i, c, m, v) {
  const d = recDay();
  d.h++; d.val += v;
  if (d.h > S.rec.bestDayH) S.rec.bestDayH = d.h;
});
SELL_HOOKS.push(function (v, cnt) {
  const d = recDay();
  d.earn += v;
  if (d.earn > S.rec.bestDayEarn) S.rec.bestDayEarn = d.earn;
});
TICK_HOOKS.push(function () {
  if (S.bag.length > S.rec.maxBag) S.rec.maxBag = S.bag.length;
});
function recWeek(field) {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const k = recDateKey(i), d = S.rec.days[k];
    out.push({ k, label: k.slice(5).replace('-', '/'), v: d ? d[field] : 0 });
  }
  return out;
}
function recBars(title, field, color) {
  const rows = recWeek(field), mx = Math.max(1, ...rows.map(r => r.v));
  let h = '<div style="font-size:12px;opacity:.8;margin:10px 0 4px">' + title + '</div><div style="display:flex;align-items:flex-end;gap:4px;height:70px">';
  rows.forEach((r, i) => {
    const ph = Math.max(2, Math.round(r.v / mx * 60));
    h += '<div style="flex:1;text-align:center;font-size:9px"><div style="height:' + ph + 'px;background:' + color + ';border-radius:3px 3px 0 0;opacity:' + (i === 6 ? 1 : 0.7) + '"></div></div>';
  });
  h += '</div><div style="display:flex;gap:4px">' + rows.map(r => '<div style="flex:1;text-align:center;font-size:9px;opacity:.6">' + r.label + '</div>').join('') + '</div>';
  h += '<div style="font-size:11px;opacity:.7;margin-top:2px">7일 합계 ' + SBX.fmt(rows.reduce((a, r) => a + r.v, 0)) + '</div>';
  return h;
}
PANEL_EXT.records = function () {
  UI.cur = 'records'; UI.panel.style.display = 'flex';
  const t = recDay();
  let h = head('📊 기록실');
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px">' + [
    ['오늘 수확', SBX.fmt(t.h) + '개'], ['오늘 수입', '💰 ' + SBX.fmt(t.earn)],
    ['하루 최고 수확', SBX.fmt(S.rec.bestDayH) + '개'], ['하루 최고 수입', '💰 ' + SBX.fmt(S.rec.bestDayEarn)],
    ['가방 최대', S.rec.maxBag + '개'], ['총 수확', SBX.fmt(S.harvested)]
  ].map(x => '<div style="padding:6px 8px;background:#ffffff10;border-radius:8px"><div style="opacity:.7">' + x[0] + '</div><b>' + x[1] + '</b></div>').join('') + '</div>';
  h += recBars('🌾 최근 7일 수확 개수', 'h', '#84cc16');
  h += recBars('💰 최근 7일 판매 수입', 'earn', '#fbbf24');
  h += recBars('✨ 최근 7일 수확 가치', 'val', '#38bdf8');
  UI.box.innerHTML = h; bindX();
};
HUB_ADD.push(['records', '📊', '기록실', '7일 그래프']);
/* ============================================================
   🎯 목표 계산기: 모으고 싶은 금액을 정하면 최근 수입으로 얼마나 걸릴지 알려 줘요
   - 목표: 직접 입력 · 환생 필요 금액 · 다음 큰 장식 값 중에서 고를 수 있어요
   - 수입은 기록실(최근 7일)의 판매 수입 평균을 써요
   ============================================================ */
extendDefault({ goal: { kind: 'rebirth', custom: 0 } });
SAVE_FIX.push(s => {
  if (!s.goal || typeof s.goal !== 'object' || Array.isArray(s.goal)) s.goal = { kind: 'rebirth', custom: 0 };
  if (['rebirth', 'decor', 'custom'].indexOf(s.goal.kind) < 0) s.goal.kind = 'rebirth';
  s.goal.custom = Math.max(0, +s.goal.custom || 0);
});
function goalIncomePerDay() {
  const rows = recWeek('earn').filter(r => r.v > 0);
  if (!rows.length) return 0;
  return rows.reduce((a, r) => a + r.v, 0) / rows.length;
}
function goalNextDecor() {
  const d = DECORS.filter(x => S.decor.indexOf(x.id) < 0).sort((a, b) => a.price - b.price)[0];
  return d || null;
}
function goalTarget() {
  const g = S.goal;
  if (g.kind === 'rebirth') return { label: '🔄 다음 환생 조건', v: rebirthNeed(), money: S.earned };
  if (g.kind === 'decor') {
    const d = goalNextDecor();
    return d ? { label: d.e + ' ' + d.n, v: d.price, money: S.money } : { label: '모든 장식을 샀어요', v: 0, money: S.money };
  }
  return { label: '✏️ 내가 정한 금액', v: g.custom, money: S.money };
}
// 남은 시간을 읽기 쉽게
function goalEta(left, perDay) {
  if (left <= 0) return '이미 달성했어요!';
  if (perDay <= 0) return '최근 수입 기록이 없어서 계산할 수 없어요';
  const days = left / perDay;
  if (days < 1 / 24) return '1시간 안에';
  if (days < 1) return '약 ' + Math.ceil(days * 24) + '시간';
  if (days < 100) return '약 ' + (days < 10 ? days.toFixed(1) : Math.ceil(days)) + '일';
  return '100일 넘게 걸려요';
}
function goalPct(t) { return t.v > 0 ? Math.max(0, Math.min(1, t.money / t.v)) : 1; }
function goalParse(txt) {
  const m = String(txt).replace(/[, ]/g, '').match(/^(\d+(?:\.\d+)?)([kKmMbBtT]?)$/);
  if (!m) return 0;
  const mul = { '': 1, k: 1e3, m: 1e6, b: 1e9, t: 1e12 }[m[2].toLowerCase()];
  return Math.floor(parseFloat(m[1]) * mul);
}
PANEL_EXT.goal = function () {
  UI.cur = 'goal'; UI.panel.style.display = 'flex';
  const t = goalTarget(), per = goalIncomePerDay(), left = Math.max(0, t.v - t.money);
  let h = head('🎯 목표 계산기');
  h += '<div style="display:flex;gap:4px;margin-bottom:8px">' + [['rebirth', '🔄 환생'], ['decor', '🏮 장식'], ['custom', '✏️ 직접']].map(x => '<button class="btn ' + (S.goal.kind === x[0] ? 'g' : '') + '" data-gk="' + x[0] + '" style="flex:1;padding:5px">' + x[1] + '</button>').join('') + '</div>';
  if (S.goal.kind === 'custom') h += '<div style="display:flex;gap:4px;margin-bottom:8px"><input id="gIn" placeholder="예: 5m, 2b, 300k" value="' + (S.goal.custom || '') + '" style="flex:1;padding:6px;border-radius:8px;border:0"><button class="btn o" id="gSet">정하기</button></div>';
  h += '<div style="padding:10px;border-radius:12px;background:#ffffff10"><div style="font-size:13px"><b>' + t.label + '</b></div><div style="font-size:12px;opacity:.8;margin:4px 0">' + SBX.fmt(Math.floor(t.money)) + ' / ' + SBX.fmt(t.v) + (S.goal.kind === 'rebirth' ? ' (누적 번 돈 기준)' : '') + '</div>';
  h += '<div style="height:10px;background:#00000055;border-radius:5px;overflow:hidden"><div style="height:100%;width:' + Math.round(goalPct(t) * 100) + '%;background:linear-gradient(90deg,#22c55e,#facc15)"></div></div>';
  h += '<div style="font-size:12px;margin-top:6px">남은 금액 💰 ' + SBX.fmt(Math.ceil(left)) + '<br>하루 평균 수입 💰 ' + SBX.fmt(Math.floor(per)) + '<br>예상 도착: <b>' + goalEta(left, per) + '</b></div></div>';
  h += '<div style="font-size:11px;opacity:.65;margin-top:8px">수입은 기록실의 최근 7일 중 판매한 날만 평균 내요. 오래 켜 둔 날이 많을수록 정확해져요.</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-gk]').forEach(b => b.onclick = () => { S.goal.kind = b.dataset.gk; persist(); PANEL_EXT.goal(); });
  const set = document.getElementById('gSet');
  if (set) set.onclick = () => { const v = goalParse(document.getElementById('gIn').value); if (!v) { SBX.toast('숫자를 입력해 주세요 (예: 5m)'); return; } S.goal.custom = v; persist(); PANEL_EXT.goal(); };
};
HUB_ADD.push(['goal', '🎯', '목표 계산기', '도착 예상']);
/* ============================================================
   🔔 씨앗 알림: 갖고 싶은 씨앗을 찜해 두면 재입고 때 알려 줘요
   - 최대 5개까지 찜 · 재입고에서 찜한 씨앗이 들어오면 알림을 띄워요
   ============================================================ */
const SW_MAX = 5;
extendDefault({ sw: { list: [], hits: 0 } });
SAVE_FIX.push(s => {
  if (!s.sw || typeof s.sw !== 'object' || Array.isArray(s.sw)) s.sw = { list: [], hits: 0 };
  if (!Array.isArray(s.sw.list)) s.sw.list = [];
  s.sw.list = s.sw.list.filter((id, i, a) => CMAP[id] && a.indexOf(id) === i).slice(0, SW_MAX);
  s.sw.hits = s.sw.hits | 0;
});
function swToggle(id) {
  if (!CMAP[id]) return false;
  const i = S.sw.list.indexOf(id);
  if (i >= 0) { S.sw.list.splice(i, 1); persist(); return true; }
  if (S.sw.list.length >= SW_MAX) return false;
  S.sw.list.push(id); persist(); return true;
}
function swInStock() { return S.sw.list.filter(id => (S.stock[id] | 0) > 0); }
const _restockSw = restock;
restock = function () {
  _restockSw();
  const got = swInStock();
  if (got.length) {
    S.sw.hits += got.length;
    SBX.toast('🔔 찜한 씨앗 입고: ' + got.map(id => CMAP[id].e + CMAP[id].n).join(' '), '#fde68a');
    persist();
  }
};
PANEL_EXT.seedwatch = function () {
  UI.cur = 'seedwatch'; UI.panel.style.display = 'flex';
  let h = head('🔔 씨앗 알림 <small style="opacity:.7">' + S.sw.list.length + ' / ' + SW_MAX + '</small>');
  h += '<div style="font-size:12px;opacity:.8;margin-bottom:6px">찜한 씨앗이 재입고되면 알려 줘요. 지금까지 알림 ' + S.sw.hits + '번</div>';
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">' + CROPS.map(c => {
    const on = S.sw.list.indexOf(c.id) >= 0, st = S.stock[c.id] | 0;
    return '<button class="btn ' + (on ? 'g' : '') + '" data-sw="' + c.id + '" style="padding:5px 6px;font-size:12px;text-align:left">' + (on ? '🔔' : '🔕') + ' ' + c.e + ' ' + c.n + '<br><small style="opacity:.75">' + (st > 0 ? '재고 ' + st : '품절') + '</small></button>';
  }).join('') + '</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => { if (!swToggle(b.dataset.sw)) SBX.toast('최대 ' + SW_MAX + '개까지 찜할 수 있어요'); PANEL_EXT.seedwatch(); });
};
HUB_ADD.push(['seedwatch', '🔔', '씨앗 알림', '재입고 찜']);
ACHS.push({ id: 'sw10', t: '씨앗 알림을 10번 받기', test: s => !!(s.sw && s.sw.hits >= 10), r: 40000 });
/* ============================================================
   🔍 가방 감정사: 가방 속 물건을 가치 순으로 보여 주고 종류별로 합계를 내요
   - 가장 비싼 5개 · 종류별 개수와 합계 · 판매 시 예상 수입을 확인해요
   ============================================================ */
function apKind(f) {
  const id = f.id || '';
  if (id.indexOf('dish:') === 0) return '🍽️ 요리';
  if (id.indexOf('proc:') === 0) return '🏭 가공품';
  if (id.indexOf('fish:') === 0) return '🐟 물고기';
  if (id.indexOf('ins:') === 0 || id.indexOf('bug:') === 0) return '🦋 곤충';
  const c = CMAP[id];
  if (c && f.n !== c.n) return '🧬 변이 작물';
  return c ? '🌾 일반 작물' : '📦 기타';
}
function apUnit(f) { return f.v * (f.id ? marketMul(f.id) : 1); }
function apSummary() {
  const kinds = {}, top = [];
  let total = 0;
  S.bag.forEach(f => {
    const v = apUnit(f), k = apKind(f);
    if (!kinds[k]) kinds[k] = { n: 0, v: 0 };
    kinds[k].n++; kinds[k].v += v; total += v;
    top.push({ f, v });
  });
  top.sort((a, b) => b.v - a.v);
  return { kinds, top: top.slice(0, 5), total, count: S.bag.length };
}
function apExpect(total) {
  let mul = rebirthBonus(S) * (1 + petBonus('sell'));
  SELL_MULS.forEach(f => { mul *= f(); });
  return Math.floor(total * mul);
}
PANEL_EXT.appraiser = function () {
  UI.cur = 'appraiser'; UI.panel.style.display = 'flex';
  const r = apSummary();
  let h = head('🔍 가방 감정사');
  if (!r.count) h += '<p style="opacity:.7;text-align:center;margin:20px 0">가방이 비어 있어요. 수확하고 다시 찾아와요!</p>';
  else {
    h += '<div style="padding:10px;border-radius:12px;background:#ffffff10;text-align:center"><div style="font-size:12px;opacity:.75">가방 ' + r.count + '개를 지금 팔면</div><div style="font-size:22px;font-weight:700">💰 ' + SBX.fmt(apExpect(r.total)) + '</div></div>';
    h += '<div style="font-size:12px;opacity:.8;margin:10px 0 3px">💎 가장 비싼 5개</div>';
    r.top.forEach((t, i) => { h += '<div style="display:flex;justify-content:space-between;padding:4px 8px;margin:2px 0;background:#ffffff0c;border-radius:6px;font-size:13px"><span>' + (i + 1) + '. ' + t.f.e + ' ' + t.f.n + '</span><span>' + SBX.fmt(Math.floor(t.v)) + '</span></div>'; });
    h += '<div style="font-size:12px;opacity:.8;margin:10px 0 3px">📦 종류별</div>';
    Object.keys(r.kinds).sort((a, b) => r.kinds[b].v - r.kinds[a].v).forEach(k => {
      const x = r.kinds[k], pct = Math.round(x.v / r.total * 100);
      h += '<div style="margin:3px 0;font-size:12px"><div style="display:flex;justify-content:space-between"><span>' + k + ' ' + x.n + '개</span><span>' + SBX.fmt(Math.floor(x.v)) + ' (' + pct + '%)</span></div><div style="height:5px;background:#00000055;border-radius:3px"><div style="height:100%;width:' + pct + '%;background:#38bdf8;border-radius:3px"></div></div></div>';
    });
  }
  UI.box.innerHTML = h; bindX();
};
HUB_ADD.push(['appraiser', '🔍', '가방 감정사', '가치 순 보기']);
/* ============================================================
   🧭 작물 추천: 지금 계절과 내 돈으로 어떤 작물이 가장 이득인지 계산해 줘요
   - 이익 = 판매가 - 씨앗값, 분당 이익 = 이익 / 자라는 시간 (제철이면 더 빨리 자라요)
   - 정렬 기준: 분당 이익 · 1개 이익 · 가격이 싼 순
   ============================================================ */
const ADV = { sort: 'perMin', onlyAfford: true, onlyStock: false };
function advProfit(c) { return Math.max(0, Math.floor(c.sell * seasonSell(c)) - c.price); }
function advDur(c) {
  return c.dur / seasonGrow(c);
}
function advRows() {
  let rows = CROPS.map(c => {
    const p = advProfit(c), d = advDur(c);
    return { c, profit: p, dur: d, perMin: p / (d / 60), fit: seasonFit(c), stock: S.stock[c.id] | 0, afford: S.money >= c.price };
  });
  if (ADV.onlyAfford) rows = rows.filter(r => r.afford);
  if (ADV.onlyStock) rows = rows.filter(r => r.stock > 0);
  const key = ADV.sort;
  rows.sort((a, b) => key === 'cheap' ? a.c.price - b.c.price : key === 'profit' ? b.profit - a.profit : b.perMin - a.perMin);
  return rows;
}
function advBest() {
  const r = advRows().filter(x => x.stock > 0);
  return r.length ? r[0] : null;
}
function advTimeText(sec) { return sec < 90 ? Math.round(sec) + '초' : Math.round(sec / 60) + '분'; }
PANEL_EXT.advisor = function () {
  UI.cur = 'advisor'; UI.panel.style.display = 'flex';
  const rows = advRows(), best = advBest();
  let h = head('🧭 작물 추천');
  h += '<div style="font-size:12px;opacity:.8;margin-bottom:6px">' + SEASONS[curSeason()].n + ' · 제철은 더 빨리 자라고 비싸게 팔려요 (계절 보정 반영)</div>';
  if (best) h += '<div style="padding:8px 10px;border-radius:10px;background:#16a34a33;margin-bottom:8px;font-size:13px">👍 지금 가장 좋은 선택: <b>' + best.c.e + ' ' + best.c.n + '</b> (재고 ' + best.stock + ' · 분당 💰 ' + SBX.fmt(Math.floor(best.perMin)) + ')</div>';
  h += '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px">' + [['perMin', '분당 이익'], ['profit', '1개 이익'], ['cheap', '싼 순']].map(x => '<button class="btn ' + (ADV.sort === x[0] ? 'g' : '') + '" data-as="' + x[0] + '" style="padding:3px 8px;font-size:12px">' + x[1] + '</button>').join('') + '</div>';
  h += '<label style="font-size:12px;margin-right:10px"><input type="checkbox" id="advA" ' + (ADV.onlyAfford ? 'checked' : '') + '> 살 수 있는 것만</label><label style="font-size:12px"><input type="checkbox" id="advS" ' + (ADV.onlyStock ? 'checked' : '') + '> 재고 있는 것만</label>';
  h += '<div style="margin-top:8px">';
  rows.slice(0, 12).forEach((r, i) => {
    h += '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;margin:2px 0;background:#ffffff0c;border-radius:8px;font-size:12px"><span>' + (i + 1) + '. ' + r.c.e + ' <b>' + r.c.n + '</b>' + (r.fit > 0 ? ' 🌿' : r.fit < 0 ? ' 🥶' : '') + '</span><span style="text-align:right">분당 ' + SBX.fmt(Math.floor(r.perMin)) + '<br><small style="opacity:.7">' + advTimeText(r.dur) + ' · 이익 ' + SBX.fmt(r.profit) + (r.stock > 0 ? '' : ' · 품절') + '</small></span></div>';
  });
  if (!rows.length) h += '<p style="opacity:.7;text-align:center">조건에 맞는 작물이 없어요</p>';
  h += '</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-as]').forEach(b => b.onclick = () => { ADV.sort = b.dataset.as; PANEL_EXT.advisor(); });
  document.getElementById('advA').onchange = e => { ADV.onlyAfford = e.target.checked; PANEL_EXT.advisor(); };
  document.getElementById('advS').onchange = e => { ADV.onlyStock = e.target.checked; PANEL_EXT.advisor(); };
};
HUB_ADD.push(['advisor', '🧭', '작물 추천', '이득 순 정렬']);
/* ============================================================
   ⚖️ 작물 비교기: 두 작물을 골라 값 · 시간 · 이익 · 내 기록을 나란히 비교해요
   ============================================================ */
const CMP = { a: 'carrot', b: 'straw' };
function cmpRow(c) {
  const dur = c.dur / seasonGrow(c), sell = Math.floor(c.sell * seasonSell(c) * masteryMul(c.id));
  const profit = sell - c.price;
  return {
    price: c.price, dur, sell, profit,
    perMin: profit / (dur / 60),
    roi: c.price > 0 ? profit / c.price : 0,
    mast: masteryLv(c.id),
    harvested: S.alm && S.alm.cropH ? (S.alm.cropH[c.id] | 0) : 0,
    best: S.alm && S.alm.cropBest ? (S.alm.cropBest[c.id] | 0) : 0,
    season: c.season ? SEASONS[c.season].n : '사계절'
  };
}
const CMP_FIELDS = [
  ['price', '🌱 씨앗값', r => SBX.fmt(r.price), false],
  ['dur', '⏳ 자라는 시간', r => advTimeText(r.dur), false],
  ['sell', '💰 판매가', r => SBX.fmt(r.sell), true],
  ['profit', '📈 1개 이익', r => SBX.fmt(r.profit), true],
  ['perMin', '⚡ 분당 이익', r => SBX.fmt(Math.floor(r.perMin)), true],
  ['roi', '🔁 투자 대비', r => '×' + r.roi.toFixed(1), true],
  ['mast', '🎓 숙련도 Lv', r => r.mast, true],
  ['harvested', '🌾 내 수확 수', r => SBX.fmt(r.harvested), true],
  ['best', '🏆 내 최고 가치', r => SBX.fmt(r.best), true]
];
function cmpWinner(field, ra, rb) {
  const lowerBetter = field === 'price' || field === 'dur';
  if (ra[field] === rb[field]) return 0;
  return (ra[field] < rb[field]) === lowerBetter ? 1 : 2;
}
function cmpOptions(sel) { return CROPS.map(c => '<option value="' + c.id + '"' + (c.id === sel ? ' selected' : '') + '>' + c.e + ' ' + c.n + '</option>').join(''); }
PANEL_EXT.compare = function () {
  UI.cur = 'compare'; UI.panel.style.display = 'flex';
  const ca = CMAP[CMP.a], cb = CMAP[CMP.b], ra = cmpRow(ca), rb = cmpRow(cb);
  let h = head('⚖️ 작물 비교기');
  h += '<div style="display:flex;gap:6px;margin-bottom:8px"><select id="cmA" style="flex:1;padding:6px;border-radius:8px">' + cmpOptions(CMP.a) + '</select><select id="cmB" style="flex:1;padding:6px;border-radius:8px">' + cmpOptions(CMP.b) + '</select></div>';
  h += '<div style="font-size:12px;display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:3px;text-align:center"><div></div><b>' + ca.e + ' ' + ca.n + '</b><b>' + cb.e + ' ' + cb.n + '</b>';
  CMP_FIELDS.forEach(f => {
    const w = f[3] || f[0] === 'price' || f[0] === 'dur' ? cmpWinner(f[0], ra, rb) : 0;
    h += '<div style="text-align:left;opacity:.8">' + f[1] + '</div><div style="padding:3px;border-radius:6px;background:' + (w === 1 ? '#16a34a55' : '#ffffff0c') + '">' + f[2](ra) + '</div><div style="padding:3px;border-radius:6px;background:' + (w === 2 ? '#16a34a55' : '#ffffff0c') + '">' + f[2](rb) + '</div>';
  });
  h += '<div style="text-align:left;opacity:.8">🍂 계절</div><div>' + ra.season + '</div><div>' + rb.season + '</div></div>';
  h += '<div style="font-size:11px;opacity:.65;margin-top:8px">초록색이 더 유리한 쪽이에요. 씨앗값과 시간은 낮을수록, 나머지는 높을수록 좋아요. (계절 · 숙련도 보정 반영)</div>';
  UI.box.innerHTML = h; bindX();
  document.getElementById('cmA').onchange = e => { CMP.a = e.target.value; PANEL_EXT.compare(); };
  document.getElementById('cmB').onchange = e => { CMP.b = e.target.value; PANEL_EXT.compare(); };
};
HUB_ADD.push(['compare', '⚖️', '작물 비교기', '두 작물 비교']);
/* ============================================================
   🧰 확장 공통 도구: 재료 창고 · 가방 고르기 · 패널 틀 · 남은 시간 표시
   - 재료(나무·돌·꽃가루·수정)는 탐험대가 가져오고, 공방 · 교배 · 장터에서 써요
   - 재료와 새 시설은 환생해도 남아요
   ============================================================ */
const MATS = [
  { id: 'wood', n: '나무', e: '🪵', price: 4000 },
  { id: 'stone', n: '돌', e: '🪨', price: 9000 },
  { id: 'pollen', n: '꽃가루', e: '🌼', price: 20000 },
  { id: 'gem', n: '수정 조각', e: '🔮', price: 150000 }
];
const MAT_MAP = {}; MATS.forEach(m => { MAT_MAP[m.id] = m; });
extendDefault({ mats: { wood: 0, stone: 0, pollen: 0, gem: 0 }, matBuy: 0 });
const xpObj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const xpInt = v => Math.max(0, Math.floor(+v || 0));
SAVE_FIX.push(s => {
  s.mats = xpObj(s.mats);
  MATS.forEach(m => { s.mats[m.id] = xpInt(s.mats[m.id]); });
  s.matBuy = xpInt(s.matBuy);
});
function matText(cost) { return Object.keys(cost).map(k => MAT_MAP[k].e + cost[k]).join(' '); }
function matHas(cost) { return Object.keys(cost).every(k => S.mats[k] >= cost[k]); }
function matPay(cost) {
  if (!matHas(cost)) return false;
  Object.keys(cost).forEach(k => { S.mats[k] -= cost[k]; });
  return true;
}
function matGain(loot) { Object.keys(loot).forEach(k => { S.mats[k] += loot[k]; }); }
// 재료가 모자랄 때는 비싼 값에 살 수도 있어요 (산 만큼 값이 조금씩 올라요)
function matPrice(id) { return Math.floor(dayMoney(MAT_MAP[id].price) * (1 + Math.min(3, S.matBuy * 0.02))); }
function matPurchase(id) {
  const cost = matPrice(id);
  if (S.money < cost) { SBX.toast('돈이 부족해요'); Snd.no(); return false; }
  S.money -= cost; S.mats[id]++; S.matBuy++;
  Snd.sell(); persist(); refreshBar();
  return true;
}
function matBar() {
  return '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">' + MATS.map(m => '<button class="btn" data-mat="' + m.id + '" style="padding:4px 8px;font-size:12px;background:#334155">' + m.e + ' ' + S.mats[m.id] + ' <small style="opacity:.75">+1 (💰' + SBX.fmt(matPrice(m.id)) + ')</small></button>').join('') + '</div>';
}
// 가방에서 순수 작물(요리·물고기·가공품 제외)의 위치를 조건에 맞게 찾아요
const isCropItem = f => !!CMAP[f.id];
function bagFind(test, best) {
  let bi = -1;
  S.bag.forEach((f, i) => { if (test(f) && (bi < 0 || (best ? f.v > S.bag[bi].v : f.v < S.bag[bi].v))) bi = i; });
  return bi;
}
const bagCount = test => S.bag.reduce((a, f) => a + (test(f) ? 1 : 0), 0);
function bagTake(i) { return i < 0 ? null : S.bag.splice(i, 1)[0]; }
function bagPut(item) { S.bag.push(item); if (S.bag.length > 500) S.bag.shift(); }
// 패널 공통 틀: 다시 그려도 스크롤 위치를 지켜요
function xpPanel(key, title, body) {
  const keep = UI.cur === key ? UI.box.scrollTop : 0;
  UI.cur = key; UI.panel.style.display = 'flex';
  UI.box.innerHTML = head(title) + body; bindX();
  UI.box.scrollTop = keep;
  UI.box.querySelectorAll('[data-mat]').forEach(b => b.onclick = () => { matPurchase(b.dataset.mat); PANEL_EXT[key](); });
}
function xpOn(attr, key, fn) {
  UI.box.querySelectorAll('[data-' + attr + ']').forEach(b => b.onclick = () => { fn(b.getAttribute('data-' + attr)); if (UI.cur === key) PANEL_EXT[key](); });
}
function xpBtn(attr, val, label, off, cls) {
  return '<button class="btn ' + (cls || '') + '" data-' + attr + '="' + val + '" style="padding:7px 10px;font-size:12px" ' + (off ? 'disabled' : '') + '>' + label + '</button>';
}
function xpRow(left, right) { return '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin:5px 0;padding:7px 9px;background:#ffffff10;border-radius:10px;font-size:13px"><span>' + left + '</span><span style="text-align:right;white-space:nowrap">' + right + '</span></div>'; }
function xpNote(t) { return '<div style="font-size:12px;opacity:.75;margin:4px 0 8px">' + t + '</div>'; }
function xpClock(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}
const xpLeft = until => '<span data-until="' + until + '">' + xpClock((until - Date.now()) / 1000) + '</span>';
let xpClockT = 0;
TICK_HOOKS.push(function (dt) {
  xpClockT -= dt;
  if (xpClockT > 0 || !UI.cur || !UI.box) return;
  xpClockT = 0.5;
  let done = false;
  UI.box.querySelectorAll('[data-until]').forEach(n => {
    const left = (+n.dataset.until - Date.now()) / 1000;
    n.textContent = xpClock(left);
    if (left <= 0) done = true;
  });
  if (done && PANEL_EXT[UI.cur]) PANEL_EXT[UI.cur]();
});
// 3D 물건에 표시를 붙여 두면 탭했을 때 알맞은 동작을 해요
const XP_TAPS = [];       // { obj, run }
function xpTappable(obj, run) { XP_TAPS.push({ obj, run }); }
function xpUntap(obj) { const i = XP_TAPS.findIndex(t => t.obj === obj); if (i >= 0) XP_TAPS.splice(i, 1); }
TAP_HOOKS.push(function (ray) {
  let best = null, dist = Infinity;
  XP_TAPS.forEach(t => {
    if (!t.obj.visible) return;
    const h = ray.intersectObject(t.obj, true)[0];
    if (h && h.distance < dist) { dist = h.distance; best = t; }
  });
  if (!best) return false;
  best.run(); return true;
});
function xpBox(w, h, d, color, x, y, z) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color }));
  m.position.set(x, y, z); m.castShadow = true;
  return m;
}
function xpCyl(rt, rb, h, color, x, y, z) {
  const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, 12), new T.MeshLambertMaterial({ color }));
  m.position.set(x, y, z); m.castShadow = true;
  return m;
}
/* ============================================================
   🏭 가공 공방: 수확한 작물을 기계에 넣어 비싼 가공품을 만들어요
   - 기계 7종 · 단계 5까지 업그레이드 (칸 증가 · 시간 단축 · 값 상승)
   - 접속하지 않아도 시간은 흘러요. 다 되면 꺼내서 가방에 담아요
   - 드물게 '명품'이 나와 값이 두 배가 돼요
   ============================================================ */
const MACHINES = [
  { id: 'jam', n: '잼 솥', e: '🫙', pn: '잼', need: 2, sec: 90, k: 1.45, cost: 15000, mats: { wood: 3 }, color: 0xb0402a },
  { id: 'juice', n: '착즙기', e: '🧃', pn: '주스', need: 3, sec: 150, k: 1.6, cost: 120000, mats: { wood: 4, stone: 2 }, color: 0xff9a2a },
  { id: 'dry', n: '건조대', e: '🍘', pn: '말랭이', need: 4, sec: 300, k: 1.8, cost: 900000, mats: { wood: 8, stone: 3 }, color: 0xc8a060 },
  { id: 'pickle', n: '장아찌 항아리', e: '🏺', pn: '장아찌', need: 5, sec: 600, k: 2.1, cost: 7000000, mats: { stone: 10, pollen: 3 }, color: 0x7a4a2a },
  { id: 'perfume', n: '향수 증류기', e: '🧴', pn: '향수', need: 4, sec: 480, k: 2.2, cost: 60000000, mats: { stone: 12, pollen: 8, gem: 1 }, color: 0xb060d8, mutOnly: true },
  { id: 'cellar', n: '숙성 창고', e: '🛢️', pn: '숙성 원액', need: 6, sec: 1800, k: 2.8, cost: 500000000, mats: { wood: 30, stone: 20, gem: 3 }, color: 0x5a3a1a },
  { id: 'mill', n: '꽃가루 제분기', e: '⚙️', pn: '꽃가루', need: 5, sec: 200, k: 0, cost: 50000, mats: { wood: 6, stone: 4 }, color: 0x8a8a98 }
];
const MC_MAP = {}; MACHINES.forEach(m => { MC_MAP[m.id] = m; });
const MC_MAXLV = 5;
extendDefault({ fac: {}, facMade: 0, facLux: 0, facSeen: {} });
SAVE_FIX.push(s => {
  s.fac = xpObj(s.fac); s.facSeen = xpObj(s.facSeen);
  s.facMade = xpInt(s.facMade); s.facLux = xpInt(s.facLux);
  Object.keys(s.fac).forEach(k => {
    const f = s.fac[k];
    if (!MC_MAP[k] || !f || typeof f !== 'object') { delete s.fac[k]; return; }
    f.lv = Math.max(1, Math.min(MC_MAXLV, f.lv | 0));
    f.jobs = (Array.isArray(f.jobs) ? f.jobs : []).filter(j => j && +j.done > 0 && typeof j.n === 'string').slice(0, 6);
    f.pick = f.pick === 'rich' ? 'rich' : 'cheap';
    f.repeat = !!f.repeat;
  });
});
const mcSlots = f => 1 + Math.floor(f.lv / 2);
const mcSec = (d, f) => Math.round(d.sec * (1 - 0.08 * (f.lv - 1)));
const mcMul = (d, f) => d.k * (1 + 0.06 * (f.lv - 1));
const mcLuxChance = f => 0.04 + 0.02 * (f.lv - 1);
function mcUpCost(d, f) {
  const mats = {};
  Object.keys(d.mats).forEach(k => { mats[k] = d.mats[k] * (f.lv + 1); });
  return { money: Math.floor(d.cost * Math.pow(2.5, f.lv)), mats };
}
function mcBuild(id) {
  const d = MC_MAP[id];
  if (!d || S.fac[id]) return false;
  if (S.money < d.cost || !matHas(d.mats)) { SBX.toast('돈이나 재료가 부족해요'); Snd.no(); return false; }
  S.money -= d.cost; matPay(d.mats);
  S.fac[id] = { lv: 1, jobs: [], pick: 'cheap', repeat: false };
  Snd.hatch(); persist(); refreshBar(); rebuildFactory(); checkAch();
  SBX.banner(d.e + ' ' + d.n + ' 설치!<br><small style="font-size:14px">정원 왼쪽 공방에서 돌아가요</small>', 2200);
  return true;
}
function mcUpgrade(id) {
  const d = MC_MAP[id], f = S.fac[id];
  if (!f || f.lv >= MC_MAXLV) return false;
  const c = mcUpCost(d, f);
  if (S.money < c.money || !matHas(c.mats)) { SBX.toast('돈이나 재료가 부족해요'); Snd.no(); return false; }
  S.money -= c.money; matPay(c.mats); f.lv++;
  Snd.hatch(); persist(); refreshBar(); rebuildFactory(); checkAch();
  return true;
}
const mcAccepts = (d, x) => isCropItem(x) && (!d.mutOnly || x.n !== CMAP[x.id].n);
const mcReady = id => (S.fac[id] ? S.fac[id].jobs.filter(j => Date.now() >= j.done).length : 0);
const facAnyReady = () => Object.keys(S.fac).some(id => mcReady(id) > 0);
// 작업 시작: 설정(싼 것부터/비싼 것부터)에 따라 재료를 골라 넣어요
function mcStart(id, quiet) {
  const d = MC_MAP[id], f = S.fac[id];
  if (!f || f.jobs.length >= mcSlots(f)) return false;
  if (bagCount(x => mcAccepts(d, x)) < d.need) {
    if (!quiet) { SBX.toast(d.mutOnly ? '변이 작물이 ' + d.need + '개 필요해요' : '작물이 ' + d.need + '개 필요해요'); Snd.no(); }
    return false;
  }
  let sum = 0, main = null;
  for (let k = 0; k < d.need; k++) {
    const x = bagTake(bagFind(y => mcAccepts(d, y), f.pick === 'rich'));
    sum += x.v;
    if (!main || x.v > main.v) main = x;
  }
  const crop = CMAP[main.id];
  f.jobs.push({ done: Date.now() + mcSec(d, f) * 1000, n: crop.n, c: main.id, v: Math.floor(sum * mcMul(d, f)), sum });
  if (!quiet) Snd.plant();
  persist(); refreshBar();
  return true;
}
function mcCollect(id) {
  const d = MC_MAP[id], f = S.fac[id];
  if (!f) return 0;
  const now = Date.now(), ready = f.jobs.filter(j => now >= j.done);
  if (!ready.length) return 0;
  f.jobs = f.jobs.filter(j => now < j.done);
  ready.forEach(j => {
    const lux = Math.random() < mcLuxChance(f);
    if (id === 'mill') {
      const got = (lux ? 2 : 1) * (1 + (f.lv >= 4 ? 1 : 0));
      S.mats.pollen += got;
      SBX.toast('🌼 꽃가루 +' + got, '#fde047');
    } else {
      bagPut({ n: (lux ? '명품 ' : '') + j.n + ' ' + d.pn, e: d.e, v: j.v * (lux ? 2 : 1), id: 'proc:' + id });
    }
    S.facMade++;
    if (lux) S.facLux++;
    S.facSeen[id + ':' + j.c] = 1;
  });
  if (f.repeat) { while (mcStart(id, true)); }
  Snd.harvest(); persist(); refreshBar(); checkAch();
  return ready.length;
}
function facCollectAll() { return Object.keys(S.fac).reduce((a, id) => a + mcCollect(id), 0); }
function facFillAll() {
  let n = 0;
  Object.keys(S.fac).forEach(id => { while (mcStart(id, true)) n++; });
  return n;
}
// ---------- 공방 3D ----------
const facMeshes = {};
let facGroup = null;
function buildMachine(d, lv) {
  const g = new T.Group();
  g.add(xpBox(1.5, 0.2, 1.5, 0x8a7a68, 0, 0.1, 0));
  g.add(xpCyl(0.45, 0.55, 0.9, d.color, 0, 0.65, 0));
  g.add(xpCyl(0.5, 0.5, 0.12, 0x333844, 0, 1.15, 0));
  for (let k = 0; k < lv; k++) g.add(xpBox(0.16, 0.16, 0.08, 0xffd84a, -0.5 + k * 0.25, 0.3, 0.76));
  const icon = emojiSprite(d.e); icon.position.y = 1.8; icon.scale.set(0.9, 0.9, 1); g.add(icon);
  const bell = emojiSprite('✅'); bell.position.y = 2.7; bell.scale.set(0.8, 0.8, 1); bell.visible = false; g.add(bell);
  g.userData = { bell, icon };
  return g;
}
function disposeTree(o) {
  o.traverse(c => {
    if (c.geometry && !c.isSprite) c.geometry.dispose();
    if (c.material) { if (c.material.map) c.material.map.dispose(); c.material.dispose(); }
  });
}
function rebuildFactory() {
  Object.keys(facMeshes).forEach(id => { xpUntap(facMeshes[id]); facGroup.remove(facMeshes[id]); disposeTree(facMeshes[id]); delete facMeshes[id]; });
  if (!facGroup) return;
  MACHINES.forEach((d, k) => {
    const f = S.fac[d.id];
    if (!f) return;
    const g = buildMachine(d, f.lv);
    g.position.set(-10.2 - (k % 2) * 2, 0, -8 + Math.floor(k / 2) * 2.6);
    facGroup.add(g); facMeshes[d.id] = g;
    xpTappable(g, () => { if (!mcCollect(d.id)) openPanel('factory'); });
  });
}
START_HOOKS.push(function () {
  facGroup = new T.Group();
  const sign = emojiSprite('🏭'); sign.position.set(-11.2, 2.2, -10.4); facGroup.add(sign);
  xpTappable(sign, () => openPanel('factory'));
  scene.add(facGroup);
  rebuildFactory();
});
TICK_HOOKS.push(function () {
  const t = performance.now() / 200, now = Date.now();
  Object.keys(facMeshes).forEach(id => {
    const g = facMeshes[id], f = S.fac[id];
    if (!f) return;
    const busy = f.jobs.some(j => now < j.done);
    g.userData.icon.position.y = 1.8 + (busy ? Math.abs(Math.sin(t)) * 0.18 : 0);
    g.userData.bell.visible = f.jobs.some(j => now >= j.done);
  });
});
// ---------- 공방 패널 ----------
function mcJobsHtml(d, f) {
  let h = '';
  f.jobs.forEach(j => {
    const done = Date.now() >= j.done;
    h += '<div style="font-size:12px;margin:2px 0">' + (done ? '✅' : '⏳') + ' ' + j.n + ' ' + d.pn + (d.k ? ' (💰' + SBX.fmt(j.v) + ')' : '') + ' ' + (done ? '완성!' : xpLeft(j.done)) + '</div>';
  });
  for (let k = f.jobs.length; k < mcSlots(f); k++) h += '<div style="font-size:12px;opacity:.5">▫️ 빈 칸</div>';
  return h;
}
function mcCard(d) {
  const f = S.fac[d.id];
  const info = d.k ? '작물 ' + d.need + '개 → 합계 ×' + (f ? mcMul(d, f) : d.k).toFixed(2) : '작물 ' + d.need + '개 → 꽃가루';
  if (!f) return xpRow(d.e + ' <b>' + d.n + '</b><br><small>' + info + ' · ' + xpClock(d.sec) + (d.mutOnly ? ' · 변이 작물만' : '') + '</small>', xpBtn('mb', d.id, '설치 💰' + SBX.fmt(d.cost) + ' ' + matText(d.mats), S.money < d.cost || !matHas(d.mats), 'o'));
  const up = f.lv < MC_MAXLV ? mcUpCost(d, f) : null;
  let h = '<div style="margin:7px 0;padding:8px;background:#ffffff10;border-radius:10px"><div style="font-size:13px">' + d.e + ' <b>' + d.n + '</b> Lv.' + f.lv + ' <small>' + info + ' · ' + xpClock(mcSec(d, f)) + ' · 명품 ' + Math.round(mcLuxChance(f) * 100) + '%</small></div>';
  h += mcJobsHtml(d, f);
  h += '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px">';
  h += xpBtn('ms', d.id, '▶ 넣기', f.jobs.length >= mcSlots(f) || bagCount(x => mcAccepts(d, x)) < d.need, 'g');
  h += xpBtn('mc', d.id, '📦 꺼내기', !mcReady(d.id));
  h += xpBtn('mp', d.id, f.pick === 'rich' ? '비싼 것부터' : '싼 것부터', false);
  h += xpBtn('mr', d.id, '🔁 자동 이어하기 ' + (f.repeat ? 'ON' : 'OFF'), false, f.repeat ? 'g' : '');
  h += up ? xpBtn('mu', d.id, '⬆ 💰' + SBX.fmt(up.money) + ' ' + matText(up.mats), S.money < up.money || !matHas(up.mats), 'o') : '<small>최고 단계</small>';
  return h + '</div></div>';
}
PANEL_EXT.factory = function () {
  let h = matBar();
  h += xpNote('지금까지 ' + S.facMade + '개 가공 · 명품 ' + S.facLux + '개 · 만들어 본 조합 ' + Object.keys(S.facSeen).length + '가지');
  h += '<div style="display:flex;gap:5px;margin-bottom:4px">' + xpBtn('fall', 1, '📦 모두 꺼내기', !facAnyReady(), 'g') + xpBtn('ffill', 1, '▶ 빈 칸 모두 채우기', !Object.keys(S.fac).length) + '</div>';
  h += MACHINES.map(mcCard).join('');
  xpPanel('factory', '🏭 가공 공방', h);
  xpOn('mb', 'factory', mcBuild);
  xpOn('ms', 'factory', id => mcStart(id));
  xpOn('mc', 'factory', mcCollect);
  xpOn('mu', 'factory', mcUpgrade);
  xpOn('mp', 'factory', id => { const f = S.fac[id]; f.pick = f.pick === 'rich' ? 'cheap' : 'rich'; persist(); });
  xpOn('mr', 'factory', id => { const f = S.fac[id]; f.repeat = !f.repeat; persist(); });
  xpOn('fall', 'factory', () => { const n = facCollectAll(); SBX.toast('📦 ' + n + '개 꺼냈어요', '#86efac'); });
  xpOn('ffill', 'factory', () => { const n = facFillAll(); SBX.toast(n ? '▶ 작업 ' + n + '건 시작' : '채울 수 있는 칸이 없어요'); });
};
HUB_ADD.push(['factory', '🏭', '가공 공방', '잼·주스·향수']);
/* ============================================================
   🧬 교배 연구실: 두 작물의 열매와 꽃가루로 새로운 교배종 씨앗을 만들어요
   - 교배종 16종은 상점에서 팔지 않아요. 밭에 심고 수확할 수 있어요
   - 교배는 확률이에요. 실패해도 '연구 노트'가 쌓여 다음 확률이 올라가요
   - 교배종마다 처음 수확하면 정원 전체에 작은 영구 보너스가 생겨요
   ============================================================ */
const HYBRIDS = [
  { id: 'h_sweetcar', n: '꿀당근', e: '🥕', c: 0xffb04a, a: 'carrot', b: 'straw', dur: 60, sell: 520, chance: 0.9, pollen: 0, buff: 'grow' },
  { id: 'h_milkberry', n: '우유딸기', e: '🍓', c: 0xffc0d0, a: 'straw', b: 'blue', dur: 110, sell: 2600, chance: 0.85, pollen: 0, buff: 'sell' },
  { id: 'h_sunpotato', n: '햇살감자', e: '🥔', c: 0xffd860, a: 'potato', b: 'corn', dur: 220, sell: 13000, chance: 0.8, pollen: 1, buff: 'grow' },
  { id: 'h_moonpump', n: '달호박', e: '🎃', c: 0xb0a0ff, a: 'pump', b: 'eggplant', dur: 360, sell: 45000, chance: 0.75, pollen: 2, buff: 'mut' },
  { id: 'h_cherrymel', n: '체리수박', e: '🍉', c: 0xff4a7a, a: 'cherry', b: 'melon', dur: 520, sell: 150000, chance: 0.7, pollen: 3, buff: 'sell' },
  { id: 'h_goldapple', n: '꿀금사과', e: '🍏', c: 0xe8e050, a: 'apple', b: 'peach', dur: 650, sell: 320000, chance: 0.65, pollen: 4, buff: 'sell' },
  { id: 'h_lemonboo', n: '레몬대나무', e: '🎋', c: 0xd8ff4a, a: 'bamboo', b: 'lemon', dur: 760, sell: 600000, chance: 0.65, pollen: 4, buff: 'grow' },
  { id: 'h_snowcoco', n: '눈코코넛', e: '🥥', c: 0xeaf6ff, a: 'coco', b: 'orange', dur: 950, sell: 1300000, chance: 0.6, pollen: 5, buff: 'mut' },
  { id: 'h_firecact', n: '화염선인장', e: '🌵', c: 0xff5a2a, a: 'cactus', b: 'pine', dur: 1100, sell: 2500000, chance: 0.55, pollen: 6, buff: 'sell' },
  { id: 'h_dragrape', n: '용포도', e: '🍇', c: 0xe040ff, a: 'dragon', b: 'grape', dur: 1700, sell: 12000000, chance: 0.5, pollen: 8, buff: 'grow' },
  { id: 'h_mangomush', n: '망고버섯', e: '🍄', c: 0xffa820, a: 'mango', b: 'mush', dur: 1900, sell: 24000000, chance: 0.5, pollen: 9, buff: 'mut' },
  { id: 'h_ghostcacao', n: '유령카카오', e: '👻', c: 0x9a90b0, a: 'pepper', b: 'cacao', dur: 2500, sell: 75000000, chance: 0.45, pollen: 11, buff: 'sell' },
  { id: 'h_lotusfire', n: '불꽃연꽃', e: '🪔', c: 0xff7a30, a: 'ember', b: 'lotus', dur: 3100, sell: 220000000, chance: 0.4, pollen: 14, buff: 'grow' },
  { id: 'h_candysakura', n: '솜사탕벚꽃', e: '🍬', c: 0xffa8e8, a: 'sugar', b: 'sakura', dur: 3600, sell: 480000000, chance: 0.35, pollen: 16, buff: 'mut' },
  { id: 'h_starclover', n: '별클로버', e: '🌟', c: 0x80ff90, a: 'clover', b: 'starf', dur: 4800, sell: 3500000000, chance: 0.3, pollen: 24, buff: 'sell' },
  { id: 'h_cosmos', n: '우주수', e: '🪐', c: 0x5060ff, a: 'worldleaf', b: 'galaxy', dur: 9000, sell: 1.6e11, chance: 0.25, pollen: 40, buff: 'grow' }
];
const HB_MAP = {};
HYBRIDS.forEach((h, k) => {
  HB_MAP[h.id] = h;
  CMAP[h.id] = { id: h.id, n: h.n, e: h.e, c: h.c, price: Math.floor(h.sell * 0.4), dur: h.dur, sell: h.sell, stock: 0, season: null, rank: CROPS.length + k, hybrid: true };
});
const HB_BUFF = {
  grow: { n: '성장 속도', v: 0.015 },
  sell: { n: '판매가', v: 0.015 },
  mut: { n: '황금 변이 기회', v: 0.004 }
};
extendDefault({ lab: { notes: {}, found: {}, grown: {}, tries: 0, made: 0 } });
SAVE_FIX.push(s => {
  s.lab = xpObj(s.lab);
  ['notes', 'found', 'grown'].forEach(k => { s.lab[k] = xpObj(s.lab[k]); });
  s.lab.tries = xpInt(s.lab.tries); s.lab.made = xpInt(s.lab.made);
});
function hbBonus(kind) { return HYBRIDS.reduce((a, h) => a + (h.buff === kind && S.lab.grown[h.id] ? HB_BUFF[kind].v : 0), 0); }
GROW_MULS.push(() => 1 + hbBonus('grow'));
SELL_MULS.push(() => 1 + hbBonus('sell'));
MUT_HOOKS.push((pl, list) => { if (Math.random() < hbBonus('mut') && !list.includes(GOLD_MUT)) list.push(GOLD_MUT); });
const hbParents = h => [CMAP[h.a], CMAP[h.b]];
const hbHave = id => bagCount(f => f.id === id);
const hbChance = h => Math.min(1, h.chance + 0.1 * (S.lab.notes[h.id] | 0));
// 부모를 둘 다 수확해 본 적이 있어야 연구 대상이 보여요
const hbVisible = h => !!(S.lab.found[h.id] || (S.codexSeen[h.a] && S.codexSeen[h.b]));
const hbCanCross = h => hbHave(h.a) >= 2 && hbHave(h.b) >= 2 && S.mats.pollen >= h.pollen;
const labAnyReady = () => HYBRIDS.some(h => !S.lab.found[h.id] && hbCanCross(h));
function hbCross(id, roll) {
  const h = HB_MAP[id];
  if (!h || !hbVisible(h)) return null;
  if (!hbCanCross(h)) { SBX.toast('부모 작물 2개씩과 꽃가루가 필요해요'); Snd.no(); return null; }
  [h.a, h.a, h.b, h.b].forEach(p => bagTake(bagFind(f => f.id === p, false)));
  S.mats.pollen -= h.pollen; S.lab.tries++;
  const ok = (roll === undefined ? Math.random() : roll) < hbChance(h);
  if (ok) {
    const n = 2 + (Math.random() < 0.25 ? 1 : 0);
    S.seeds[id] = (S.seeds[id] | 0) + n; S.lab.made += n;
    const first = !S.lab.found[id];
    S.lab.found[id] = 1; S.lab.notes[id] = 0;
    S.sel = id; tool = 'seed';
    Snd.hatch();
    SBX.banner(h.e + ' ' + h.n + ' 씨앗 ' + n + '개!' + (first ? '<br><small style="font-size:14px">새로운 교배종을 발견했어요</small>' : ''), 2600);
  } else {
    S.lab.notes[id] = (S.lab.notes[id] | 0) + 1;
    Snd.no(); SBX.toast('🧪 교배 실패… 연구 노트 +1 (다음 확률 ' + Math.round(hbChance(h) * 100) + '%)', '#fca5a5');
  }
  persist(); refreshBar(); checkAch();
  return ok;
}
HARVEST_HOOKS.push((i, c) => {
  if (!c.hybrid || S.lab.grown[c.id]) return;
  S.lab.grown[c.id] = 1;
  const b = HB_BUFF[HB_MAP[c.id].buff];
  setTimeout(() => SBX.toast('🧬 ' + c.n + ' 첫 수확! ' + b.n + ' 영구 보너스', '#c4b5fd'), 900);
});
// 이미 발견한 교배종은 열매 하나와 꽃가루로 씨앗을 다시 받을 수 있어요
function hbReseed(id) {
  const h = HB_MAP[id], cost = Math.ceil(h.pollen / 3) + 1;
  if (!S.lab.found[id]) return false;
  if (hbHave(id) < 1 || S.mats.pollen < cost) { SBX.toast('교배종 열매 1개와 꽃가루 ' + cost + '개가 필요해요'); Snd.no(); return false; }
  bagTake(bagFind(f => f.id === id, false));
  S.mats.pollen -= cost; S.seeds[id] = (S.seeds[id] | 0) + 2; S.lab.made += 2;
  Snd.plant(); persist(); refreshBar(); checkAch();
  return true;
}
// 하단 바에 교배종 씨앗 칸을 붙여요
const _rbHybrid = refreshBar;
refreshBar = function () {
  _rbHybrid();
  const list = HYBRIDS.filter(h => (S.seeds[h.id] | 0) > 0 || (S.sel === h.id && tool === 'seed'));
  if (!list.length) return;
  UI.bar.insertAdjacentHTML('afterbegin', list.map(h => '<button class="btn ' + (S.sel === h.id && tool === 'seed' ? 'g' : '') + '" data-hs="' + h.id + '" style="min-width:56px;padding:5px 7px;font-size:20px;border:2px solid #c4b5fd">' + h.e + '<br><small style="font-size:11px">🧬×' + (S.seeds[h.id] | 0) + '</small></button>').join(''));
  UI.bar.querySelectorAll('[data-hs]').forEach(b => b.onclick = () => { S.sel = b.dataset.hs; tool = 'seed'; refreshBar(); SBX.toast(HB_MAP[S.sel].e + ' ' + HB_MAP[S.sel].n + ' 선택'); });
};
START_HOOKS.push(function () {
  const g = new T.Group();
  g.add(xpBox(3.2, 0.2, 2.6, 0x9aa8b0, 0, 0.1, 0));
  const glass = new T.Mesh(new T.BoxGeometry(3, 1.6, 2.4), new T.MeshLambertMaterial({ color: 0xaee8ff, transparent: true, opacity: 0.35 }));
  glass.position.y = 1; g.add(glass);
  const top = new T.Mesh(new T.ConeGeometry(2.3, 1, 4), new T.MeshLambertMaterial({ color: 0x6ac8a0, transparent: true, opacity: 0.75 }));
  top.position.y = 2.3; top.rotation.y = Math.PI / 4; g.add(top);
  [-0.8, 0, 0.8].forEach((x, k) => { g.add(xpCyl(0.25, 0.18, 0.4, 0xb06a3a, x, 0.4, 0)); g.add(xpCyl(0.01, 0.28, 0.6, [0xff7ac8, 0x8a7aff, 0x7aff9a][k], x, 0.9, 0)); });
  const icon = emojiSprite('🧬'); icon.position.y = 3.4; g.add(icon);
  g.position.set(11, 0, -8.5); scene.add(g);
  xpTappable(g, () => openPanel('lab'));
});
function hbCard(h) {
  if (!hbVisible(h)) return xpRow('❔ <b>???</b><br><small>부모 작물을 수확해 보면 드러나요 (' + (S.codexSeen[h.a] ? CMAP[h.a].n : '?') + ' + ' + (S.codexSeen[h.b] ? CMAP[h.b].n : '?') + ')</small>', '🔒');
  const found = S.lab.found[h.id], ps = hbParents(h);
  const need = ps.map(p => p.e + ' ' + p.n + ' ' + Math.min(2, hbHave(p.id)) + '/2').join(' + ') + (h.pollen ? ' + 🌼' + h.pollen : '');
  let left = h.e + ' <b>' + (found ? h.n : '미발견 교배종') + '</b> <small>' + HB_BUFF[h.buff].n + (S.lab.grown[h.id] ? ' ✔' : '') + '</small><br><small>' + need + '</small>';
  if (found) left += '<br><small>💰' + SBX.fmt(h.sell) + ' · ' + xpClock(h.dur) + ' · 씨앗 ' + (S.seeds[h.id] | 0) + '개</small>';
  let right = xpBtn('hx', h.id, '교배 ' + Math.round(hbChance(h) * 100) + '%', !hbCanCross(h), 'g');
  if (found) right += '<br>' + xpBtn('hr', h.id, '씨앗 받기 (열매1)', hbHave(h.id) < 1 || S.mats.pollen < Math.ceil(h.pollen / 3) + 1);
  return xpRow(left, right);
}
PANEL_EXT.lab = function () {
  const found = Object.keys(S.lab.found).length, grown = Object.keys(S.lab.grown).length;
  let h = matBar();
  h += xpNote('발견 ' + found + ' / ' + HYBRIDS.length + ' · 재배 성공 ' + grown + '종 · 시도 ' + S.lab.tries + '번<br>현재 보너스: 성장 +' + (hbBonus('grow') * 100).toFixed(1) + '% · 판매 +' + (hbBonus('sell') * 100).toFixed(1) + '% · 황금 기회 +' + (hbBonus('mut') * 100).toFixed(1) + '%');
  h += HYBRIDS.map(hbCard).join('');
  xpPanel('lab', '🧬 교배 연구실', h);
  xpOn('hx', 'lab', id => hbCross(id));
  xpOn('hr', 'lab', hbReseed);
};
HUB_ADD.push(['lab', '🌱', '교배 연구실', '새 품종 16']);
/* ============================================================
   🛎️ 손님 장터: 판매대 앞으로 손님이 찾아와 원하는 물건을 주문해요
   - 손님(또는 말풍선)을 탭하면 가방에서 건네줘요. 시세보다 훨씬 비싸게 사 줘요
   - 기다리다 지치면 돌아가요. 연속으로 응대하면 팁이 커져요
   - 단골이 되면 선물을 주고, 가게를 꾸미면 손님이 더 자주, 오래 머물러요
   ============================================================ */
const CUSTOMERS = [
  { id: 'kid', n: '동네 꼬마', e: '🧒', color: 0xffd04a, want: 'crop', max: 3, pay: 1.35, wait: 75, gift: 'wood' },
  { id: 'granny', n: '이웃 할머니', e: '👵', color: 0x9a7ac8, want: 'crop', max: 4, pay: 1.4, wait: 110, gift: 'pollen' },
  { id: 'farmer', n: '옆 마을 농부', e: '👨‍🌾', color: 0x4a8a4a, want: 'bulk', max: 6, pay: 1.5, wait: 100, gift: 'wood' },
  { id: 'chef', n: '식당 주방장', e: '👨‍🍳', color: 0xf0f0f0, want: 'dish', max: 1, pay: 1.75, wait: 120, gift: 'stone' },
  { id: 'angler', n: '횟집 사장', e: '🧔', color: 0x3a6ab8, want: 'fish', max: 2, pay: 1.7, wait: 120, gift: 'stone' },
  { id: 'collector', n: '희귀품 수집가', e: '🕵️', color: 0x4a3a5a, want: 'mut', max: 2, pay: 1.9, wait: 90, gift: 'gem' },
  { id: 'student', n: '곤충 연구생', e: '🧑‍🎓', color: 0x5ac8c8, want: 'bug', max: 2, pay: 1.8, wait: 120, gift: 'pollen' },
  { id: 'merchant', n: '도매 상인', e: '🧑‍💼', color: 0x8a5a2a, want: 'proc', max: 2, pay: 1.6, wait: 130, gift: 'stone' },
  { id: 'rancher', n: '빵집 주인', e: '👩‍🍳', color: 0xe8a070, want: 'prod', max: 4, pay: 1.8, wait: 110, gift: 'wood' },
  { id: 'queen', n: '여왕의 시종', e: '🤵', color: 0x20242c, want: 'rich', max: 1, pay: 1.8, wait: 80, gift: 'gem', rare: true }
];
const CU_MAP = {}; CUSTOMERS.forEach(c => { CU_MAP[c.id] = c; });
const WANT_TEXT = { crop: '작물', bulk: '아무 작물', dish: '요리', fish: '물고기', mut: '변이 작물', bug: '곤충', proc: '가공품', prod: '목장 생산물', rich: '가장 귀한 물건' };
const SHOPUPS = [
  { id: 'sign', n: '반짝 간판', e: '🪧', max: 5, cost: 20000, mats: { wood: 3 }, desc: '손님이 12% 더 빨리 와요' },
  { id: 'bench', n: '대기 의자', e: '🪑', max: 5, cost: 45000, mats: { wood: 5 }, desc: '손님이 15% 더 오래 기다려요' },
  { id: 'wrap', n: '예쁜 포장', e: '🎀', max: 5, cost: 150000, mats: { pollen: 3 }, desc: '판매가 +6%' },
  { id: 'seat', n: '줄 늘리기', e: '🚩', max: 2, cost: 800000, mats: { wood: 15, stone: 10 }, desc: '동시에 오는 손님 +1' },
  { id: 'bell', n: '자동 응대 종', e: '🔔', max: 1, cost: 20000000, mats: { stone: 25, gem: 2 }, desc: '가방에 물건이 있으면 지치기 직전 손님에게 자동으로 건네요' }
];
const SU_MAP = {}; SHOPUPS.forEach(u => { SU_MAP[u.id] = u; });
const FRIEND_STEP = 5;
extendDefault({ stall: { open: true, up: {}, friend: {}, served: 0, missed: 0, earned: 0, streak: 0, best: 0 } });
SAVE_FIX.push(s => {
  s.stall = xpObj(s.stall);
  const st = s.stall;
  st.up = xpObj(st.up); st.friend = xpObj(st.friend); st.open = st.open !== false;
  ['served', 'missed', 'earned', 'streak', 'best'].forEach(k => { st[k] = xpInt(st[k]); });
  SHOPUPS.forEach(u => { st.up[u.id] = Math.min(u.max, xpInt(st.up[u.id])); });
});
const suLv = id => S.stall.up[id] | 0;
const stSlots = () => 2 + suLv('seat');
const stGap = () => 34 * Math.pow(0.88, suLv('sign'));
const friendLv = id => Math.min(10, Math.floor((S.stall.friend[id] | 0) / FRIEND_STEP));
const STALL = { list: [], next: 25, spots: [[-3.4, 11.3], [3.4, 11.3], [-5.8, 11.3], [5.8, 11.3]] };
function wantMatch(order, f) {
  const id = f.id || '';
  if (order.want === 'crop') return id === order.crop;
  if (order.want === 'bulk') return isCropItem(f);
  if (order.want === 'mut') return isCropItem(f) && f.n !== CMAP[id].n;
  if (order.want === 'rich') return true;
  if (order.want === 'bug') return id.indexOf('bug:') === 0 || id.indexOf('ins:') === 0;
  return id.indexOf(order.want + ':') === 0;
}
// 지금 상황에서 나올 수 있는 손님만 골라요 (공방이 없으면 도매 상인은 안 와요)
function custPool() {
  return CUSTOMERS.filter(c => {
    if (c.want === 'proc') return Object.keys(S.fac).some(id => id !== 'mill');
    if (c.want === 'prod') return Object.keys(S.farm).some(id => S.farm[id].n > 0);
    if (c.want === 'dish' || c.want === 'fish' || c.want === 'bug') return S.harvested >= 40;
    if (c.want === 'mut' || c.want === 'rich') return S.harvested >= 100;
    return true;
  });
}
function favoriteCrop() {
  const grown = CROPS.filter(c => S.codexSeen[c.id]);
  const pool = grown.length ? grown.slice(-8) : [CMAP.carrot];
  return pick(pool).id;
}
function makeOrder(def) {
  const o = { def: def.id, want: def.want, count: 1 + Math.floor(Math.random() * def.max), crop: null };
  if (def.want === 'crop') o.crop = favoriteCrop();
  if (def.want === 'bulk') o.count = Math.max(3, o.count);
  o.total = def.wait * (1 + 0.15 * suLv('bench'));
  o.left = o.total;
  return o;
}
function orderText(o) {
  const name = o.want === 'crop' ? CMAP[o.crop].e + ' ' + CMAP[o.crop].n : WANT_TEXT[o.want];
  return name + ' ' + o.count + '개';
}
function bubbleSprite(def, o) {
  const c = document.createElement('canvas'); c.width = 192; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#fffffff2'; g.fillRect(4, 4, 184, 88);
  g.fillStyle = '#222'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '40px sans-serif'; g.fillText(def.e + ' ' + (o.want === 'crop' ? CMAP[o.crop].e : '❓'), 96, 32);
  g.font = 'bold 24px sans-serif'; g.fillText(WANT_TEXT[o.want] + ' ×' + o.count, 96, 72);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false }));
  s.scale.set(2, 1, 1);
  return s;
}
function custSpawn(forceId) {
  if (STALL.list.length >= stSlots()) return null;
  const pool = custPool();
  const common = pool.filter(c => !c.rare);
  const def = forceId ? CU_MAP[forceId] : Math.random() < 0.05 && pool.length > common.length ? CU_MAP.queen : pick(common);
  const used = STALL.list.map(v => v.spot);
  const spot = STALL.spots.findIndex((p, k) => !used.includes(k));
  const o = makeOrder(def);
  const g = buildNpc({ id: null, body: def.color, hat: def.color });
  g.userData.mark.visible = false;
  const bubble = bubbleSprite(def, o); bubble.position.y = 2.7; g.add(bubble);
  g.position.set(STALL.spots[spot][0] + (spot % 2 ? 6 : -6), 0, STALL.spots[spot][1]);
  g.rotation.y = Math.PI;
  scene.add(g);
  const v = { o, g, spot, bubble };
  STALL.list.push(v);
  xpTappable(g, () => custServe(v));
  return v;
}
function custLeave(v) {
  const i = STALL.list.indexOf(v);
  if (i < 0) return;
  STALL.list.splice(i, 1);
  xpUntap(v.g); scene.remove(v.g);
  disposeTree(v.g);
  if (UI.cur === 'stall') PANEL_EXT.stall();
}
const custHave = v => bagCount(f => wantMatch(v.o, f));
function custPrice(v, items) {
  const def = CU_MAP[v.o.def];
  const raw = items.reduce((a, f) => a + f.v * (f.id ? marketMul(f.id) : 1), 0);
  const tip = 1 + Math.min(10, S.stall.streak) * 0.03 + (v.o.left / v.o.total) * 0.15;
  return Math.floor(raw * asUnit() * def.pay * tip * (1 + 0.06 * suLv('wrap') + 0.02 * friendLv(def.id)));
}
function custServe(v) {
  if (!STALL.list.includes(v)) return 0;
  const def = CU_MAP[v.o.def];
  if (custHave(v) < v.o.count) { SBX.toast(def.e + ' ' + def.n + ': "' + orderText(v.o) + ' 주세요" (보유 ' + custHave(v) + ')'); Snd.no(); return 0; }
  const items = [];
  // 수집가·시종에게는 가장 좋은 것을, 나머지에게는 가장 싼 것을 건네요
  const best = v.o.want === 'rich' || v.o.want === 'mut';
  for (let k = 0; k < v.o.count; k++) items.push(bagTake(bagFind(f => wantMatch(v.o, f), best)));
  const pay = custPrice(v, items), st = S.stall;
  S.money += pay; S.earned += pay; st.earned += pay; st.served++; st.streak++;
  st.best = Math.max(st.best, st.streak);
  questAdd('earn', pay);
  SELL_HOOKS.forEach(f => f(pay, items.length));
  const before = friendLv(def.id);
  st.friend[def.id] = (st.friend[def.id] | 0) + 1;
  if (friendLv(def.id) > before) {
    const n = def.gift === 'gem' ? 1 : 2 + Math.floor(friendLv(def.id) / 2);
    S.mats[def.gift] += n;
    SBX.banner(def.e + ' ' + def.n + ' 단골 Lv.' + friendLv(def.id) + '<br><small style="font-size:14px">선물 ' + MAT_MAP[def.gift].e + ' ×' + n + '</small>', 2400);
  } else SBX.toast(def.e + ' 고마워요! 💰 ' + SBX.fmt(pay) + (st.streak > 1 ? ' · 연속 ' + st.streak : ''), '#fde047');
  Snd.sell(); custLeave(v); persist(); refreshBar(); checkAch();
  return pay;
}
TICK_HOOKS.push(function (dt) {
  if (S.stall.open && S.harvested >= 10) {
    STALL.next -= dt;
    if (STALL.next <= 0) { STALL.next = stGap() * rand(0.8, 1.3); if (custSpawn()) SBX.toast('🛎️ 판매대에 손님이 왔어요', '#fcd34d'); }
  }
  for (let i = STALL.list.length - 1; i >= 0; i--) {
    const v = STALL.list[i], spot = STALL.spots[v.spot], dx = spot[0] - v.g.position.x;
    const walking = Math.abs(dx) > 0.05;
    if (walking) v.g.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 3.5);
    else v.o.left -= dt;
    v.g.position.y = walking ? Math.abs(Math.sin(performance.now() / 120)) * 0.15 : 0;
    const ratio = v.o.left / v.o.total;
    v.bubble.material.color.setHex(ratio > 0.5 ? 0xffffff : ratio > 0.22 ? 0xffe08a : 0xff9a9a);
    if (suLv('bell') && ratio < 0.2 && custHave(v) >= v.o.count && v.o.want !== 'rich') { custServe(v); continue; }
    if (v.o.left <= 0) {
      S.stall.missed++; S.stall.streak = 0;
      SBX.toast(CU_MAP[v.o.def].e + ' 손님이 지쳐서 돌아갔어요', '#fca5a5');
      custLeave(v);
    }
  }
});
function suCost(u) {
  const lv = suLv(u.id), mats = {};
  Object.keys(u.mats).forEach(k => { mats[k] = u.mats[k] * (lv + 1); });
  return { money: Math.floor(u.cost * Math.pow(4, lv)), mats };
}
function suBuy(id) {
  const u = SU_MAP[id];
  if (!u || suLv(id) >= u.max) return false;
  const c = suCost(u);
  if (S.money < c.money || !matHas(c.mats)) { SBX.toast('돈이나 재료가 부족해요'); Snd.no(); return false; }
  S.money -= c.money; matPay(c.mats); S.stall.up[id] = suLv(id) + 1;
  Snd.hatch(); persist(); refreshBar(); checkAch();
  return true;
}
PANEL_EXT.stall = function () {
  const st = S.stall;
  let h = matBar();
  h += '<div style="display:flex;justify-content:space-between;align-items:center"><b>장터 ' + (st.open ? '영업 중' : '쉬는 중') + '</b>' + xpBtn('sto', 1, st.open ? '영업 ON' : '영업 OFF', false, st.open ? 'g' : '') + '</div>';
  h += xpNote('응대 ' + st.served + ' · 놓침 ' + st.missed + ' · 연속 ' + st.streak + ' (최고 ' + st.best + ') · 장터 수입 💰' + SBX.fmt(st.earned) + (S.harvested < 10 ? '<br>작물을 10개 수확하면 손님이 오기 시작해요' : ''));
  h += '<b>🧍 기다리는 손님</b>';
  if (!STALL.list.length) h += xpNote('지금은 손님이 없어요');
  STALL.list.forEach((v, k) => {
    const def = CU_MAP[v.o.def];
    h += xpRow(def.e + ' <b>' + def.n + '</b> <small>×' + def.pay + '</small><br><small>' + orderText(v.o) + ' · 보유 ' + custHave(v) + ' · 남은 ' + Math.ceil(v.o.left) + '초</small>', xpBtn('stv', k, '건네기', custHave(v) < v.o.count, 'g') + ' ' + xpBtn('stx', k, '거절', false, 'r'));
  });
  h += '<b>🛠 가게 꾸미기</b>' + SHOPUPS.map(u => {
    const lv = suLv(u.id), c = lv < u.max ? suCost(u) : null;
    return xpRow(u.e + ' <b>' + u.n + '</b> ' + lv + '/' + u.max + '<br><small>' + u.desc + '</small>', c ? xpBtn('stu', u.id, '💰' + SBX.fmt(c.money) + '<br>' + matText(c.mats), S.money < c.money || !matHas(c.mats), 'o') : '완료');
  }).join('');
  h += '<b>🤝 단골 수첩</b>' + CUSTOMERS.map(c => {
    const n = st.friend[c.id] | 0;
    return xpRow((n ? c.e + ' <b>' + c.n + '</b>' : '❔ 아직 못 만난 손님') + '<br><small>' + (n ? WANT_TEXT[c.want] + '을 찾아요 · 선물 ' + MAT_MAP[c.gift].e : '장터를 열고 기다려 보세요') + '</small>', 'Lv.' + friendLv(c.id) + '<br><small>' + n + '번</small>');
  }).join('');
  xpPanel('stall', '🛎️ 손님 장터', h);
  xpOn('sto', 'stall', () => { S.stall.open = !S.stall.open; if (!S.stall.open) STALL.list.slice().forEach(custLeave); persist(); });
  xpOn('stv', 'stall', k => { if (STALL.list[k]) custServe(STALL.list[k]); });
  xpOn('stx', 'stall', k => { if (STALL.list[k]) { S.stall.streak = 0; custLeave(STALL.list[k]); persist(); } });
  xpOn('stu', 'stall', suBuy);
};
HUB_ADD.push(['stall', '🛎️', '손님 장터', '주문 응대']);
/* ============================================================
   🧭 탐험대: 대원을 정원 밖으로 보내 재료 · 유물 · 씨앗을 가져와요
   - 목적지 8곳. 도시락(작물)을 챙겨 보내면 시간이 지난 뒤 돌아와요
   - 대원은 탐험할수록 레벨이 올라 더 빨리, 더 많이 가져와요
   - 유물 24개를 모으면 목적지별로 영구 보너스를 받아요
   ============================================================ */
const EXPLORERS = [
  { id: 'tori', n: '토리', e: '🐿️', cost: 0, trait: 'wood', desc: '나무를 25% 더 가져와요' },
  { id: 'dudu', n: '두두', e: '🦔', cost: 300000, trait: 'stone', desc: '돌을 25% 더 가져와요' },
  { id: 'nabi', n: '나비', e: '🧚', cost: 8000000, trait: 'pollen', desc: '꽃가루를 25% 더 가져와요' },
  { id: 'bori', n: '보리', e: '🐕', cost: 150000000, trait: 'relic', desc: '유물을 찾을 확률이 높아요' }
];
const PLACES = [
  { id: 'wood', n: '뒷산 숲', e: '🌲', min: 3, food: 3, unlock: 0, loot: { wood: [3, 6] }, relics: [['acorn', '황금 도토리', '🌰'], ['owl', '부엉이 깃털', '🪶'], ['axe', '녹슨 도끼', '🪓']], buff: 'grow' },
  { id: 'brook', n: '자갈 개울', e: '🏞️', min: 5, food: 4, unlock: 1, loot: { stone: [2, 5], wood: [1, 2] }, relics: [['pearl', '민물 진주', '🦪'], ['coin', '옛 동전', '🪙'], ['bottle', '편지 든 병', '🍾']], buff: 'sell' },
  { id: 'meadow', n: '들꽃 언덕', e: '🌷', min: 8, food: 5, unlock: 2, loot: { pollen: [2, 5] }, relics: [['ribbon', '바랜 리본', '🎀'], ['kite', '연 조각', '🪁'], ['hive', '빈 벌집', '🍯']], buff: 'grow' },
  { id: 'mine', n: '버려진 광산', e: '⛏️', min: 15, food: 6, unlock: 4, loot: { stone: [5, 10], gem: [0, 1] }, relics: [['lamp', '광부의 등', '🏮'], ['gear', '황동 톱니', '⚙️'], ['ore', '별빛 원석', '💠']], buff: 'sell' },
  { id: 'swamp', n: '안개 늪', e: '🐸', min: 22, food: 7, unlock: 8, loot: { wood: [5, 11], pollen: [3, 6] }, relics: [['frog', '개구리 왕관', '👑'], ['jar', '도깨비불 병', '🫙'], ['root', '천년 뿌리', '🫚']], buff: 'mut' },
  { id: 'ruin', n: '옛 정원 유적', e: '🏛️', min: 35, food: 9, unlock: 13, loot: { stone: [7, 14], pollen: [3, 7], gem: [0, 2] }, relics: [['statue', '정원사 조각상', '🗿'], ['map', '낡은 설계도', '🗺️'], ['key', '온실 열쇠', '🗝️']], buff: 'grow' },
  { id: 'peak', n: '구름 봉우리', e: '🏔️', min: 55, food: 12, unlock: 19, loot: { gem: [1, 3], stone: [8, 16] }, relics: [['feather', '무지개 깃', '🌈'], ['bell', '바람 종', '🔔'], ['snow', '녹지 않는 눈', '❄️']], buff: 'sell' },
  { id: 'star', n: '별똥별 분지', e: '🌠', min: 90, food: 15, unlock: 28, loot: { gem: [2, 5], pollen: [8, 15], wood: [8, 15] }, relics: [['meteor', '운석 심장', '☄️'], ['lens', '별 관측 렌즈', '🔭'], ['seed', '태초의 씨앗', '🫘']], buff: 'mut' }
];
const PL_MAP = {}; PLACES.forEach(p => { PL_MAP[p.id] = p; });
const EXP_EVENTS = [
  { t: '길에서 도시락을 나눠 먹고 힘이 났어요', mul: 1.3, w: 14 },
  { t: '지름길을 찾았어요. 짐이 가득해요', mul: 1.5, w: 8 },
  { t: '소나기를 만나 조금만 챙겨 왔어요', mul: 0.7, w: 10 },
  { t: '친절한 여행자가 짐을 덜어 줬어요', mul: 1.15, w: 18 },
  { t: '별일 없이 다녀왔어요', mul: 1, w: 40 },
  { t: '숨겨진 상자를 발견했어요!', mul: 1.2, w: 6, gem: 1 }
];
const EXP_MAXLV = 10;
extendDefault({ exp: { team: { tori: { xp: 0 } }, trips: {}, relics: {}, done: 0, log: [] } });
SAVE_FIX.push(s => {
  s.exp = xpObj(s.exp);
  const x = s.exp;
  x.team = xpObj(x.team); x.trips = xpObj(x.trips); x.relics = xpObj(x.relics); x.done = xpInt(x.done);
  x.log = Array.isArray(x.log) ? x.log.slice(0, 8) : [];
  if (!x.team.tori) x.team.tori = { xp: 0 };
  Object.keys(x.team).forEach(k => { x.team[k] = { xp: xpInt(x.team[k] && x.team[k].xp) }; });
  Object.keys(x.trips).forEach(k => { const t = x.trips[k]; if (!x.team[k] || !t || !PL_MAP[t.p] || !(+t.done > 0)) delete x.trips[k]; });
});
const exLv = id => Math.min(EXP_MAXLV, Math.floor(Math.sqrt((S.exp.team[id] ? S.exp.team[id].xp : 0) / 3)));
const placeOpen = p => S.exp.done >= p.unlock;
const placeRelics = p => p.relics.filter(r => S.exp.relics[r[0]]).length;
function relicBonus(kind) {
  return PLACES.reduce((a, p) => a + (p.buff === kind && placeRelics(p) === p.relics.length ? (kind === 'mut' ? 0.002 : 0.03) : 0), 0);
}
GROW_MULS.push(() => 1 + relicBonus('grow'));
SELL_MULS.push(() => 1 + relicBonus('sell'));
MUT_HOOKS.push((pl, list) => { if (Math.random() < relicBonus('mut') && !list.includes(RAINBOW_MUT)) list.push(RAINBOW_MUT); });
function expHire(id) {
  const d = EXPLORERS.find(x => x.id === id);
  if (!d || S.exp.team[id]) return false;
  if (S.money < d.cost) { SBX.toast('돈이 부족해요'); Snd.no(); return false; }
  S.money -= d.cost; S.exp.team[id] = { xp: 0 };
  Snd.hatch(); persist(); refreshBar(); checkAch();
  return true;
}
const tripMs = (p, id) => Math.round(p.min * 60000 * (1 - 0.03 * exLv(id)));
const tripReady = id => !!S.exp.trips[id] && Date.now() >= S.exp.trips[id].done;
const expAnyReady = () => Object.keys(S.exp.trips).some(tripReady);
function expSend(id, placeId) {
  const p = PL_MAP[placeId];
  if (!p || !S.exp.team[id] || S.exp.trips[id] || !placeOpen(p)) return false;
  if (bagCount(isCropItem) < p.food) { SBX.toast('🍱 도시락으로 작물 ' + p.food + '개가 필요해요'); Snd.no(); return false; }
  for (let k = 0; k < p.food; k++) bagTake(bagFind(isCropItem, false));
  S.exp.trips[id] = { p: placeId, done: Date.now() + tripMs(p, id) };
  Snd.plant(); persist(); refreshBar(); refreshCamp();
  return true;
}
function expLoot(p, id, ev) {
  const d = EXPLORERS.find(x => x.id === id), out = {};
  Object.keys(p.loot).forEach(k => {
    const r = p.loot[k];
    let n = r[0] + Math.floor(Math.random() * (r[1] - r[0] + 1));
    n = n * ev.mul * (1 + 0.06 * exLv(id)) * (d.trait === k ? 1.25 : 1);
    n = Math.floor(n + Math.random());
    if (n > 0) out[k] = n;
  });
  if (ev.gem) out.gem = (out.gem || 0) + ev.gem;
  return out;
}
function expRelic(p, id, roll) {
  const chance = 0.16 + 0.015 * exLv(id) + (id === 'bori' ? 0.14 : 0);
  if ((roll === undefined ? Math.random() : roll) >= chance) return null;
  const missing = p.relics.filter(r => !S.exp.relics[r[0]]);
  return missing.length ? pick(missing) : null;
}
function expClaim(id, roll) {
  if (!tripReady(id)) return null;
  const p = PL_MAP[S.exp.trips[id].p], d = EXPLORERS.find(x => x.id === id);
  const ev = EXP_EVENTS[wpick(EXP_EVENTS.map((e, k) => [k, e.w]))];
  const loot = expLoot(p, id, ev), relic = expRelic(p, id, roll);
  matGain(loot);
  delete S.exp.trips[id];
  S.exp.done++;
  const before = exLv(id);
  S.exp.team[id].xp += 1 + Math.floor(p.min / 12);
  let text = d.e + ' ' + p.e + ' ' + ev.t + ' → ' + (Object.keys(loot).length ? matText(loot) : '빈손');
  if (relic) { S.exp.relics[relic[0]] = 1; text += ' · 유물 ' + relic[2] + ' ' + relic[1]; }
  if (exLv(id) > before) text += ' · ' + d.n + ' Lv.' + exLv(id);
  S.exp.log.unshift(text); S.exp.log = S.exp.log.slice(0, 8);
  if (relic) SBX.banner(relic[2] + ' ' + relic[1] + ' 발견!<br><small style="font-size:14px">' + p.n + ' 유물 ' + placeRelics(p) + '/' + p.relics.length + '</small>', 2600);
  else SBX.toast(d.e + ' ' + d.n + ' 귀환! ' + matText(loot), '#86efac');
  Snd.hatch(); persist(); refreshBar(); refreshCamp(); checkAch();
  return { loot, relic };
}
function expClaimAll() { return Object.keys(S.exp.trips).filter(tripReady).map(id => expClaim(id)).length; }
// ---------- 야영지 ----------
let camp = null;
function refreshCamp() {
  if (!camp) return;
  EXPLORERS.forEach((d, k) => { camp.who[k].visible = !!S.exp.team[d.id] && !S.exp.trips[d.id]; });
}
START_HOOKS.push(function () {
  const g = new T.Group();
  const tent = new T.Mesh(new T.ConeGeometry(1.5, 1.8, 4), new T.MeshLambertMaterial({ color: 0xd8702a }));
  tent.position.y = 0.9; tent.rotation.y = Math.PI / 4; g.add(tent);
  g.add(xpBox(0.5, 0.8, 0.06, 0x5a2a10, 0, 0.4, 1.08));
  g.add(xpCyl(0.1, 0.1, 0.9, 0x6a4424, 1.7, 0.45, 0.6));
  const flame = emojiSprite('🔥'); flame.position.set(1.7, 1.1, 0.6); flame.scale.set(0.8, 0.8, 1); g.add(flame);
  const who = EXPLORERS.map((d, k) => { const s = emojiSprite(d.e); s.position.set(-1.6 + k * 1.1, 0.6, 1.9); s.scale.set(0.9, 0.9, 1); g.add(s); return s; });
  const bell = emojiSprite('🎒'); bell.position.y = 2.7; bell.visible = false; g.add(bell);
  g.position.set(11.5, 0, 5); scene.add(g);
  camp = { g, who, bell, flame };
  refreshCamp();
  xpTappable(g, () => { if (!expClaimAll()) openPanel('expedition'); });
});
TICK_HOOKS.push(function () {
  if (!camp) return;
  const t = performance.now() / 160;
  camp.flame.scale.set(0.75 + Math.sin(t) * 0.08, 0.8 + Math.cos(t * 1.3) * 0.1, 1);
  camp.bell.visible = expAnyReady();
  camp.bell.position.y = 2.7 + Math.sin(t * 0.4) * 0.15;
});
// ---------- 탐험 패널 ----------
let expPick = 'tori', expTab = 'go';
function expGoHtml() {
  let h = '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px">' + EXPLORERS.map(d => {
    if (!S.exp.team[d.id]) return xpBtn('eh', d.id, d.e + ' ' + d.n + ' 영입 💰' + SBX.fmt(d.cost), S.money < d.cost, 'o');
    return xpBtn('ep', d.id, d.e + ' ' + d.n + ' Lv.' + exLv(d.id) + (S.exp.trips[d.id] ? (tripReady(d.id) ? ' 🎒' : ' 🚶') : ''), false, expPick === d.id ? 'g' : '');
  }).join('') + '</div>';
  const d = EXPLORERS.find(x => x.id === expPick), trip = S.exp.trips[expPick];
  h += xpNote(d.desc + ' · 레벨마다 시간 -3%, 짐 +6%');
  if (trip) {
    const p = PL_MAP[trip.p];
    h += xpRow(p.e + ' <b>' + p.n + '</b> 탐험 중<br><small>' + (tripReady(expPick) ? '돌아왔어요!' : '남은 시간 ' + xpLeft(trip.done)) + '</small>', xpBtn('ec', expPick, '짐 풀기', !tripReady(expPick), 'g'));
  }
  h += PLACES.map(p => {
    if (!placeOpen(p)) return xpRow('🔒 <b>' + p.n + '</b><br><small>탐험 ' + p.unlock + '번을 마치면 열려요</small>', '');
    const loot = Object.keys(p.loot).map(k => MAT_MAP[k].e + p.loot[k][0] + '~' + p.loot[k][1]).join(' ');
    return xpRow(p.e + ' <b>' + p.n + '</b> <small>유물 ' + placeRelics(p) + '/3</small><br><small>' + loot + ' · ' + Math.round(tripMs(p, expPick) / 60000) + '분 · 도시락 ' + p.food + '</small>', xpBtn('es', p.id, '보내기', !!trip || bagCount(isCropItem) < p.food));
  }).join('');
  return h;
}
function expRelicHtml() {
  let h = xpNote('목적지의 유물 3개를 모두 모으면 영구 보너스: 성장 +' + Math.round(relicBonus('grow') * 100) + '% · 판매 +' + Math.round(relicBonus('sell') * 100) + '% · 무지개 기회 +' + (relicBonus('mut') * 100).toFixed(1) + '%');
  h += PLACES.map(p => xpRow(p.e + ' <b>' + p.n + '</b><br><small>' + p.relics.map(r => (S.exp.relics[r[0]] ? r[2] + ' ' + r[1] : '❔')).join(' · ') + '</small>', placeRelics(p) === 3 ? '✅ ' + { grow: '성장', sell: '판매', mut: '무지개' }[p.buff] : placeRelics(p) + '/3')).join('');
  h += '<b>📓 최근 탐험 기록</b>' + (S.exp.log.length ? S.exp.log.map(t => '<div style="font-size:12px;margin:3px 0;opacity:.85">' + t + '</div>').join('') : xpNote('아직 기록이 없어요'));
  return h;
}
PANEL_EXT.expedition = function () {
  if (!S.exp.team[expPick]) expPick = 'tori';
  let h = matBar();
  h += '<div style="display:flex;gap:5px;margin-bottom:6px">' + xpBtn('et', 'go', '🧭 출발', false, expTab === 'go' ? 'g' : '') + xpBtn('et', 'relic', '🏺 유물 ' + Object.keys(S.exp.relics).length + '/24', false, expTab === 'relic' ? 'g' : '') + xpBtn('ea', 1, '🎒 모두 맞이하기', !expAnyReady()) + '</div>';
  h += expTab === 'go' ? expGoHtml() : expRelicHtml();
  xpPanel('expedition', '🧭 탐험대 <small style="opacity:.7">' + S.exp.done + '번 귀환</small>', h);
  xpOn('et', 'expedition', v => { expTab = v; });
  xpOn('ep', 'expedition', v => { expPick = v; });
  xpOn('eh', 'expedition', id => { if (expHire(id)) expPick = id; });
  xpOn('es', 'expedition', p => expSend(expPick, p));
  xpOn('ec', 'expedition', id => expClaim(id));
  xpOn('ea', 'expedition', expClaimAll);
};
HUB_ADD.push(['expedition', '🏕️', '탐험대', '재료·유물']);
/* ============================================================
   🐹 두더지 소동: 60초 동안 밭에서 튀어나오는 두더지를 탭해서 쫓아내요
   - 일반 / 안전모(두 번) / 황금 / 시계(시간+) / 고슴도치(치면 감점)
   - 점수로 '두더지 코인'을 받아 영구 능력을 사요. 작물은 다치지 않아요
   - 도전은 2분마다 한 번, 단계가 높을수록 빠르고 코인이 많아요
   ============================================================ */
const MOLES = [
  { id: 'plain', e: '🐹', hp: 1, pts: 10, w: 62, up: 1.5 },
  { id: 'helmet', e: '⛑️', hp: 2, pts: 25, w: 16, up: 2.0 },
  { id: 'gold', e: '🌟', hp: 1, pts: 60, w: 6, up: 1.0 },
  { id: 'clock', e: '⏰', hp: 1, pts: 5, w: 5, up: 1.3, time: 4 },
  { id: 'spike', e: '🦔', hp: 1, pts: -30, w: 11, up: 1.6, bad: true }
];
const MOLE_LV = [
  { n: '산책', gap: 1.0, speed: 1, coin: 1, need: 0 },
  { n: '소란', gap: 0.8, speed: 1.2, coin: 1.5, need: 250 },
  { n: '대소동', gap: 0.62, speed: 1.4, coin: 2.2, need: 500 },
  { n: '지진', gap: 0.48, speed: 1.65, coin: 3.2, need: 800 }
];
const MPERKS = [
  { id: 'hammer', n: '튼튼 망치', e: '🔨', max: 1, cost: [60], desc: '안전모 두더지를 한 번에' },
  { id: 'watch', n: '넉넉한 모래시계', e: '⌛', max: 4, cost: [30, 70, 140, 260], desc: '소동 시간 +5초' },
  { id: 'snack', n: '두더지 간식', e: '🥜', max: 4, cost: [40, 90, 180, 320], desc: '두더지가 10% 더 오래 머물러요' },
  { id: 'soil', n: '두더지 흙갈이', e: '🪱', max: 5, cost: [50, 100, 180, 300, 480], desc: '정원 성장 +2% (영구)' },
  { id: 'pelt', n: '부드러운 장갑', e: '🧤', max: 1, cost: [150], desc: '고슴도치를 쳐도 감점이 절반' },
  { id: 'trade', n: '코인 환전 수완', e: '💱', max: 3, cost: [80, 200, 400], desc: '코인 획득 +10%' }
];
const MOLE_CD = 120000, MOLE_TIME = 60;
extendDefault({ mole: { coin: 0, best: 0, runs: 0, hits: 0, last: 0, lv: 0, perk: {} } });
SAVE_FIX.push(s => {
  s.mole = xpObj(s.mole);
  const m = s.mole;
  ['coin', 'best', 'runs', 'hits', 'lv'].forEach(k => { m[k] = xpInt(m[k]); });
  m.last = +m.last || 0; m.perk = xpObj(m.perk);
  MPERKS.forEach(p => { m.perk[p.id] = Math.min(p.max, xpInt(m.perk[p.id])); });
  m.lv = Math.min(MOLE_LV.length - 1, m.lv);
});
const mpLv = id => S.mole.perk[id] | 0;
GROW_MULS.push(() => 1 + 0.02 * mpLv('soil'));
const MG = { on: false, left: 0, score: 0, combo: 0, next: 0, holes: [], pool: [], hud: null, last: null };
const moleOpen = i => MOLE_LV[i] && S.mole.best >= MOLE_LV[i].need;
const moleWait = () => Math.max(0, S.mole.last + MOLE_CD - Date.now());
// 두더지 모양은 미리 만들어 두고 돌려 써요
function moleMesh() {
  const g = new T.Group();
  const body = new T.Mesh(new T.SphereGeometry(0.5, 12, 10), new T.MeshLambertMaterial({ color: 0x7a5236 }));
  body.scale.y = 1.2; body.position.y = 0.45; g.add(body);
  g.add(xpCyl(0.75, 0.85, 0.12, 0x3a2412, 0, 0.04, 0));
  const faces = {};
  MOLES.forEach(d => { const s = emojiSprite(d.e); s.position.y = 1.35; s.scale.set(1.5, 1.5, 1); s.visible = false; g.add(s); faces[d.id] = s; });
  g.visible = false; scene.add(g);
  return { g, body, faces, used: false };
}
function molePop(kindId, tile) {
  const free = [];
  for (let i = 0; i < S.unlocked; i++) if (!MG.holes.some(h => h.i === i)) free.push(i);
  if (!free.length || MG.holes.length >= 6) return null;
  const want = kindId || wpick(MOLES.map(m => [m.id, m.w]));
  const def = MOLES.find(d => d.id === want);
  const i = tile !== undefined ? tile : pick(free);
  let slot = MG.pool.find(p => !p.used);
  if (!slot) { slot = moleMesh(); MG.pool.push(slot); }
  slot.used = true; slot.g.visible = true;
  Object.keys(slot.faces).forEach(k => { slot.faces[k].visible = k === def.id; });
  slot.body.material.color.setHex(def.bad ? 0x4a4a52 : def.id === 'gold' ? 0xffc82a : 0x7a5236);
  slot.g.position.set(tiles[i].position.x, 0.3, tiles[i].position.z);
  const life = def.up / MOLE_LV[S.mole.lv].speed * (1 + 0.1 * mpLv('snack'));
  const h = { i, def, slot, hp: def.id === 'helmet' && mpLv('hammer') ? 1 : def.hp, age: 0, life: Math.max(0.7, life) };
  MG.holes.push(h);
  return h;
}
function moleHide(h) {
  h.slot.used = false; h.slot.g.visible = false;
  const k = MG.holes.indexOf(h);
  if (k >= 0) MG.holes.splice(k, 1);
}
function moleWhack(h) {
  if (!MG.on || !MG.holes.includes(h)) return 0;
  h.hp--;
  if (h.hp > 0) { Snd.tone(250, 0.08, 'square', 0.05); h.slot.faces.helmet.scale.set(1.1, 1.1, 1); return 0; }
  let pts = h.def.pts;
  if (h.def.bad) {
    if (mpLv('pelt')) pts = Math.ceil(pts / 2);
    MG.combo = 0; Snd.no();
  } else {
    MG.combo++; S.mole.hits++;
    pts = Math.floor(pts * (1 + Math.min(20, MG.combo) * 0.05));
    Snd.tone(420 + Math.min(12, MG.combo) * 50, 0.09, 'triangle', 0.07, 200);
  }
  if (h.def.time) MG.left += h.def.time;
  h.slot.faces.helmet.scale.set(1.5, 1.5, 1);
  MG.score = Math.max(0, MG.score + pts);
  moleHide(h);
  moleHud();
  return pts;
}
function moleStart(lv) {
  if (MG.on || !moleOpen(lv)) return false;
  if (moleWait() > 0) { SBX.toast('두더지들이 아직 쉬고 있어요'); return false; }
  S.mole.lv = lv;
  MG.on = true; MG.left = MOLE_TIME + 5 * mpLv('watch'); MG.score = 0; MG.combo = 0; MG.next = 0.8; MG.last = null;
  MG.hud.style.display = 'flex';
  closePanel(); moleHud();
  SBX.banner('🐹 두더지 소동 (' + MOLE_LV[lv].n + ')<br><small style="font-size:14px">두더지를 탭! 🦔 고슴도치는 피해요</small>', 1800);
  return true;
}
function moleCoins(score, lv) { return Math.floor(score / 12 * MOLE_LV[lv].coin * (1 + 0.1 * mpLv('trade'))); }
function moleEnd(quit) {
  if (!MG.on) return null;
  MG.on = false;
  MG.holes.slice().forEach(moleHide);
  MG.hud.style.display = 'none';
  const m = S.mole, coin = moleCoins(MG.score, m.lv), rec = MG.score > m.best;
  m.coin += coin; m.runs++; m.last = quit && MG.score === 0 ? 0 : Date.now();
  if (rec) m.best = MG.score;
  MG.last = { score: MG.score, coin, rec };
  Snd.hatch(); persist(); checkAch();
  SBX.banner('🐹 점수 ' + MG.score + (rec ? ' · 신기록!' : '') + '<br><small style="font-size:14px">두더지 코인 +' + coin + '</small>', 2800);
  return MG.last;
}
function moleHud() {
  if (!MG.hud) return;
  MG.text.innerHTML = '🐹 ' + Math.max(0, Math.ceil(MG.left)) + '초 · ' + MG.score + '점' + (MG.combo > 1 ? ' · ' + MG.combo + '콤보' : '');
}
START_HOOKS.push(function () {
  MG.hud = el('div', { style: 'position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:9;display:none;gap:8px;align-items:center;background:#0f172af0;border:2px solid #fbbf24;border-radius:12px;padding:5px 8px 5px 12px;font-weight:800;font-size:14px;white-space:nowrap' });
  MG.text = el('span', {});
  const stop = el('button', { className: 'btn r', style: 'padding:6px 10px;font-size:12px' }, '그만');
  stop.onclick = () => moleEnd(true);
  MG.hud.append(MG.text, stop);
  document.body.appendChild(MG.hud);
});
let moleHudT = 0;
TICK_HOOKS.push(function (dt) {
  if (!MG.on) return;
  MG.left -= dt;
  if (MG.left <= 0) { moleEnd(); return; }
  MG.next -= dt;
  if (MG.next <= 0) { MG.next = MOLE_LV[S.mole.lv].gap * rand(0.75, 1.25); molePop(); }
  for (let k = MG.holes.length - 1; k >= 0; k--) {
    const h = MG.holes[k];
    h.age += dt;
    const rise = Math.min(1, h.age * 7, (h.life - h.age) * 6);
    h.slot.g.scale.y = Math.max(0.05, rise);
    if (h.age >= h.life) { if (!h.def.bad) MG.combo = 0; moleHide(h); }
  }
  moleHudT -= dt;
  if (moleHudT <= 0) { moleHudT = 0.25; moleHud(); }
});
// 소동 중에는 모든 밭 탭을 두더지가 가져가요 (실수로 심거나 수확하지 않도록)
TAP_HOOKS.unshift(function (ray) {
  if (!MG.on) return false;
  let best = null, dist = Infinity;
  MG.holes.forEach(h => {
    const hit = ray.intersectObjects([h.slot.body, h.slot.faces[h.def.id], tiles[h.i]], false)[0];
    if (hit && hit.distance < dist) { dist = hit.distance; best = h; }
  });
  if (best) moleWhack(best); else MG.combo = 0;
  return true;
});
function molePerkBuy(id) {
  const p = MPERKS.find(x => x.id === id), lv = mpLv(id);
  if (!p || lv >= p.max) return false;
  if (S.mole.coin < p.cost[lv]) { SBX.toast('두더지 코인이 부족해요'); Snd.no(); return false; }
  S.mole.coin -= p.cost[lv]; S.mole.perk[id] = lv + 1;
  Snd.hatch(); persist(); checkAch();
  return true;
}
// 남는 코인은 재료로 바꿀 수 있어요
const MOLE_TRADE = { wood: 12, stone: 18, pollen: 25, gem: 120 };
function moleTrade(id) {
  if (!MOLE_TRADE[id] || S.mole.coin < MOLE_TRADE[id]) return false;
  S.mole.coin -= MOLE_TRADE[id]; S.mats[id]++;
  Snd.plant(); persist();
  return true;
}
PANEL_EXT.mole = function () {
  const m = S.mole, wait = moleWait();
  let h = xpNote('최고 ' + m.best + '점 · ' + m.runs + '번 · 쫓아낸 두더지 ' + m.hits + '마리 · 🪙 <b>' + m.coin + '</b>');
  if (MG.last) h += xpRow('방금 결과: <b>' + MG.last.score + '점</b>' + (MG.last.rec ? ' 🎉' : ''), '🪙 +' + MG.last.coin);
  if (wait > 0) h += xpNote('다음 소동까지 ' + xpLeft(m.last + MOLE_CD));
  h += MOLE_LV.map((l, i) => xpRow('<b>' + l.n + '</b><br><small>' + (moleOpen(i) ? '코인 ×' + l.coin : '최고 ' + l.need + '점이 되면 열려요') + '</small>', xpBtn('mgo', i, '▶ 시작', !moleOpen(i) || wait > 0, 'g'))).join('');
  h += '<div style="font-size:12px;opacity:.8;margin:6px 0">' + MOLES.map(d => d.e + (d.bad ? ' ' + d.pts : ' +' + d.pts) + (d.hp > 1 ? '(2번)' : '') + (d.time ? '(+' + d.time + '초)' : '')).join(' · ') + '</div>';
  h += '<b>🪙 능력 상점</b>' + MPERKS.map(p => {
    const lv = mpLv(p.id);
    return xpRow(p.e + ' <b>' + p.n + '</b> ' + lv + '/' + p.max + '<br><small>' + p.desc + '</small>', lv < p.max ? xpBtn('mpk', p.id, '🪙 ' + p.cost[lv], m.coin < p.cost[lv], 'o') : '완료');
  }).join('');
  h += '<b>🔄 재료 교환</b><div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px">' + MATS.map(x => xpBtn('mtr', x.id, x.e + ' 1개 = 🪙' + MOLE_TRADE[x.id], m.coin < MOLE_TRADE[x.id])).join('') + '</div>';
  xpPanel('mole', '🐹 두더지 소동', h);
  xpOn('mgo', 'mole', i => moleStart(+i));
  xpOn('mpk', 'mole', molePerkBuy);
  xpOn('mtr', 'mole', moleTrade);
};
HUB_ADD.push(['mole', '🐹', '두더지 소동', '탭 미니게임']);
/* ============================================================
   🎗️ 농산물 품평회: 15분마다 주제가 바뀌어요. 가방의 작물 하나를 출품해요
   - 점수 = 작물 가치 + 주제 가산점 + 심사위원의 기분
   - 이웃 5명과 겨뤄 순위를 매기고, 리본을 모아 칭호와 상품을 받아요
   - 출품한 작물은 심사에 쓰이고 돌아오지 않아요 (대신 상금을 받아요)
   ============================================================ */
const FAIR_MS = 15 * 60 * 1000;
const FAIR_THEMES = [
  { id: 'mut', n: '신기한 변이', e: '🧬', test: f => f.n !== CMAP[f.id].n },
  { id: 'cheap', n: '소박한 텃밭', e: '🥬', test: f => CMAP[f.id].price <= 2000 },
  { id: 'season', n: '제철의 맛', e: '🍂', test: f => seasonFit(CMAP[f.id]) > 0 },
  { id: 'regrow', n: '다시 열리는 나무', e: '🌳', test: f => !!CMAP[f.id].rg },
  { id: 'red', n: '붉은 빛깔', e: '❤️', test: f => { const c = CMAP[f.id].c; return (c >> 16) > 180 && ((c >> 8) & 255) < 140; } },
  { id: 'green', n: '푸른 싱그러움', e: '💚', test: f => { const c = CMAP[f.id].c; return ((c >> 8) & 255) > (c >> 16) && ((c >> 8) & 255) > (c & 255); } },
  { id: 'hybrid', n: '새로운 품종', e: '🧪', test: f => !!CMAP[f.id].hybrid },
  { id: 'slow', n: '오래 기다린 결실', e: '⏳', test: f => CMAP[f.id].dur >= 900 }
];
const FAIR_RIVALS = ['봄 할아버지', '꼬마 미나', '요리사 루미', '과수원 박씨', '온실 윤여사', '허수아비 클럽', '옆집 쌍둥이', '약초꾼 한씨'];
const FAIR_PRIZE = [
  { e: '🥇', money: 2.2, ribbon: 5, mats: { gem: 1, pollen: 4 } },
  { e: '🥈', money: 1.5, ribbon: 3, mats: { pollen: 4 } },
  { e: '🥉', money: 1.15, ribbon: 2, mats: { stone: 3 } },
  { e: '🎖️', money: 0.9, ribbon: 1, mats: { wood: 2 } }
];
const FAIR_TITLES = [
  { need: 0, n: '새내기 출품자', bonus: 0 }, { need: 10, n: '동네 자랑', bonus: 0.02 }, { need: 30, n: '장터의 별', bonus: 0.04 },
  { need: 70, n: '명품 농장주', bonus: 0.06 }, { need: 150, n: '전설의 재배가', bonus: 0.1 }
];
extendDefault({ fair: { slot: 0, ribbon: 0, entries: 0, wins: 0, best: 0, hist: [] } });
SAVE_FIX.push(s => {
  s.fair = xpObj(s.fair);
  ['slot', 'ribbon', 'entries', 'wins', 'best'].forEach(k => { s.fair[k] = xpInt(s.fair[k]); });
  s.fair.hist = Array.isArray(s.fair.hist) ? s.fair.hist.slice(0, 6) : [];
});
const fairSlot = () => Math.floor(Date.now() / FAIR_MS);
const fairTheme = slot => FAIR_THEMES[Math.floor(hash32('fair:' + slot) * FAIR_THEMES.length)];
const fairTitle = () => FAIR_TITLES.filter(t => S.fair.ribbon >= t.need).pop();
SELL_MULS.push(() => 1 + fairTitle().bonus);
const fairCanEnter = () => S.fair.slot !== fairSlot();
function fairScore(f, theme) {
  const base = Math.log10(Math.max(10, f.v)) * 100;
  return Math.floor(base + (theme.test(f) ? 120 : 0) + masteryLv(f.id) * 6);
}
// 이웃들의 점수는 내 농장 수준(숙련·환생·심은 작물)에 맞춰 정해져요
function fairLevel() {
  const top = CROPS.filter(c => S.codexSeen[c.id]).reduce((a, c) => Math.max(a, c.sell), 100);
  return Math.log10(top) * 100;
}
function fairRivals(slot) {
  const names = FAIR_RIVALS.slice().sort((a, b) => hash32(a + slot) - hash32(b + slot)).slice(0, 5);
  const lv = fairLevel();
  return names.map((n, k) => ({ n, s: Math.floor(lv - 30 + k * 28 + hash32('s:' + n + slot) * 70) }));
}
function fairCandidates() {
  const theme = fairTheme(fairSlot()), seen = new Map();
  S.bag.forEach((f, i) => {
    if (!isCropItem(f)) return;
    const old = seen.get(f.id + f.n);
    if (!old || S.bag[old.i].v < f.v) seen.set(f.id + f.n, { i, s: fairScore(f, theme), fit: theme.test(f) });
  });
  return Array.from(seen.values()).sort((a, b) => b.s - a.s).slice(0, 6);
}
function fairEnter(i) {
  const f = S.bag[i], slot = fairSlot();
  if (!f || !isCropItem(f) || !fairCanEnter()) return null;
  const theme = fairTheme(slot), mood = Math.floor(Math.random() * 61) - 20;
  const mine = fairScore(f, theme) + mood;
  const board = fairRivals(slot).concat([{ n: '나', s: mine, me: true }]).sort((a, b) => b.s - a.s);
  const rank = board.findIndex(x => x.me);
  bagTake(i);
  const prize = FAIR_PRIZE[rank] || null, F = S.fair;
  const money = Math.floor(f.v * asUnit() * (prize ? prize.money : 0.6));
  S.money += money; S.earned += money; questAdd('earn', money);
  F.slot = slot; F.entries++; F.best = Math.max(F.best, mine);
  const before = fairTitle().n;
  if (prize) { F.ribbon += prize.ribbon; matGain(prize.mats); }
  if (rank === 0) F.wins++;
  F.hist.unshift({ e: prize ? prize.e : '📋', t: theme.n, item: f.n, rank: rank + 1, s: mine });
  F.hist = F.hist.slice(0, 6);
  Snd.hatch(); persist(); refreshBar(); checkAch();
  const up = fairTitle().n !== before;
  SBX.banner((prize ? prize.e : '📋') + ' 품평회 ' + (rank + 1) + '등!<br><small style="font-size:14px">상금 💰 ' + SBX.fmt(money) + (up ? ' · 새 칭호 ' + fairTitle().n : '') + '</small>', 3000);
  FAIR.board = board; FAIR.mood = mood; FAIR.slot = slot;
  return { rank, money, board };
}
const FAIR = { board: null, mood: 0, slot: 0 };
function fairBoardHtml() {
  if (!FAIR.board || FAIR.slot !== fairSlot()) return '';
  return '<b>📋 이번 심사 결과</b> <small>심사위원 기분 ' + (FAIR.mood >= 0 ? '+' : '') + FAIR.mood + '</small>' + FAIR.board.map((x, k) => xpRow((k + 1) + '. ' + (x.me ? '<b style="color:#fde047">나</b>' : x.n), x.s + '점')).join('');
}
PANEL_EXT.fair = function () {
  const F = S.fair, theme = fairTheme(fairSlot()), title = fairTitle(), next = FAIR_TITLES.find(t => t.need > F.ribbon);
  let h = xpRow(theme.e + ' <b>이번 주제: ' + theme.n + '</b><br><small>주제에 맞으면 +120점 · 숙련도 Lv당 +6점</small>', xpLeft((fairSlot() + 1) * FAIR_MS));
  h += xpNote('🎀 리본 ' + F.ribbon + ' · ' + title.n + ' (판매 +' + Math.round(title.bonus * 100) + '%)' + (next ? ' · 다음 칭호까지 ' + (next.need - F.ribbon) : '') + '<br>출품 ' + F.entries + ' · 우승 ' + F.wins + ' · 최고점 ' + F.best);
  if (fairCanEnter()) {
    const list = fairCandidates();
    h += '<b>🧺 출품할 작물</b>' + (list.length ? list.map(c => { const f = S.bag[c.i]; return xpRow(f.e + ' <b>' + f.n + '</b>' + (c.fit ? ' ⭐' : '') + '<br><small>가치 💰' + SBX.fmt(f.v) + '</small>', c.s + '점 ' + xpBtn('fe', c.i, '출품', false, 'g')); }).join('') : xpNote('가방에 작물이 없어요'));
    h += '<b>🧑‍🌾 이웃들의 예상 점수</b>' + xpNote(fairRivals(fairSlot()).map(r => r.n + ' 약 ' + (Math.round(r.s / 20) * 20)).join(' · '));
  } else h += xpNote('이번 주제에는 이미 출품했어요. 다음 주제를 기다려요.') + fairBoardHtml();
  if (F.hist.length) h += '<b>📚 지난 기록</b>' + F.hist.map(r => xpRow(r.e + ' ' + r.t + '<br><small>' + r.item + '</small>', r.rank + '등 · ' + r.s + '점')).join('');
  xpPanel('fair', '🎗️ 농산물 품평회', h);
  xpOn('fe', 'fair', i => fairEnter(+i));
};
HUB_ADD.push(['fair', '🎗️', '품평회', '15분 주제']);
/* ============================================================
   📜 개척 수첩: 새 시설(공방 · 연구실 · 장터 · 탐험대 · 두더지 · 품평회)의 단계 목표
   - 목표마다 3단계. 달성한 단계는 직접 눌러 재료와 상금을 받아요
   - 환생하면 공방과 연구실에서 돌아가던 작업은 정리돼요
   ============================================================ */
const BOOK = [
  { id: 'make', e: '🏭', n: '가공품 만들기', go: 'factory', val: () => S.facMade, tiers: [5, 40, 200], mat: 'wood' },
  { id: 'lux', e: '💠', n: '명품 만들기', go: 'factory', val: () => S.facLux, tiers: [1, 8, 40], mat: 'gem' },
  { id: 'mach', e: '🔧', n: '공방 기계 단계 합계', go: 'factory', val: () => Object.keys(S.fac).reduce((a, k) => a + S.fac[k].lv, 0), tiers: [2, 10, 25], mat: 'stone' },
  { id: 'hyb', e: '🧬', n: '교배종 발견', go: 'lab', val: () => Object.keys(S.lab.found).length, tiers: [2, 7, 16], mat: 'pollen' },
  { id: 'grow', e: '🌱', n: '교배종 재배 성공', go: 'lab', val: () => Object.keys(S.lab.grown).length, tiers: [1, 6, 14], mat: 'gem' },
  { id: 'serve', e: '🛎️', n: '손님 응대', go: 'stall', val: () => S.stall.served, tiers: [5, 40, 200], mat: 'wood' },
  { id: 'streak', e: '🔥', n: '손님 연속 응대', go: 'stall', val: () => S.stall.best, tiers: [3, 10, 25], mat: 'pollen' },
  { id: 'trip', e: '🧭', n: '탐험 마치기', go: 'expedition', val: () => S.exp.done, tiers: [3, 25, 100], mat: 'stone' },
  { id: 'relic', e: '🏺', n: '유물 수집', go: 'expedition', val: () => Object.keys(S.exp.relics).length, tiers: [3, 12, 24], mat: 'gem' },
  { id: 'mole', e: '🐹', n: '두더지 쫓기', go: 'mole', val: () => S.mole.hits, tiers: [30, 200, 1000], mat: 'wood' },
  { id: 'ribbon', e: '🎀', n: '품평회 리본', go: 'fair', val: () => S.fair.ribbon, tiers: [5, 30, 150], mat: 'pollen' }
];
const BOOK_MONEY = [3000, 60000, 1500000];
const BOOK_QTY = { wood: [6, 15, 40], stone: [4, 12, 30], pollen: [3, 9, 22], gem: [1, 3, 8] };
extendDefault({ book: {} });
SAVE_FIX.push(s => {
  s.book = xpObj(s.book);
  BOOK.forEach(b => { s.book[b.id] = Math.min(3, xpInt(s.book[b.id])); });
});
const bookTier = id => S.book[id] | 0;
const bookCan = b => bookTier(b.id) < 3 && b.val() >= b.tiers[bookTier(b.id)];
const bookAnyReady = () => BOOK.some(bookCan);
function bookClaim(id) {
  const b = BOOK.find(x => x.id === id);
  if (!b || !bookCan(b)) return false;
  const t = bookTier(id), money = dayMoney(BOOK_MONEY[t]), loot = {};
  loot[b.mat] = BOOK_QTY[b.mat][t];
  S.money += money; matGain(loot); S.book[id] = t + 1;
  Snd.sell(); persist(); refreshBar(); checkAch();
  SBX.toast('📜 ' + b.n + ' ' + (t + 1) + '단계! 💰 ' + SBX.fmt(money) + ' ' + matText(loot), '#fde047');
  return true;
}
PANEL_EXT.book = function () {
  const got = BOOK.reduce((a, b) => a + bookTier(b.id), 0);
  let h = matBar() + xpNote('받은 단계 ' + got + ' / ' + BOOK.length * 3);
  h += BOOK.map(b => {
    const t = bookTier(b.id), goal = b.tiers[Math.min(2, t)], v = b.val();
    const bar = '<div style="height:6px;width:150px;background:#0006;border-radius:4px;margin-top:3px"><div style="height:6px;width:' + Math.min(100, v / goal * 100) + '%;background:#22c55e;border-radius:4px"></div></div>';
    const right = t >= 3 ? '🏆 완료' : bookCan(b) ? xpBtn('bk', b.id, '보상 받기', false, 'g') : xpBtn('bg', b.go, '가기', false);
    return xpRow(b.e + ' <b>' + b.n + '</b> ' + '★'.repeat(t) + '☆'.repeat(3 - t) + '<br><small>' + SBX.fmt(v) + ' / ' + goal + ' · ' + MAT_MAP[b.mat].e + '</small>' + bar, right);
  }).join('');
  xpPanel('book', '🗂️ 개척 수첩', h);
  xpOn('bk', 'book', bookClaim);
  xpOn('bg', 'book', k => openPanel(k));
};
HUB_ADD.push(['book', '🗂️', '개척 수첩', '새 시설 목표']);
// 환생: 지난 생의 작물로 돌리던 공방 작업은 정리해요 (기계·재료·발견 기록은 유지)
const _rebirthXp = doRebirth;
doRebirth = function () {
  const ok = _rebirthXp();
  if (ok) {
    Object.keys(S.fac).forEach(id => { S.fac[id].jobs = []; });
    STALL.list.slice().forEach(custLeave);
    if (MG.on) moleEnd(true);
    S.stall.streak = 0;
    persist(); refreshBar();
  }
  return ok;
};
ACHS.push(
  { id: 'fc1', t: '공방에서 첫 가공품 만들기', test: s => s.facMade >= 1, r: 20000 },
  { id: 'fcall', t: '공방 기계 7종 모두 설치', test: s => Object.keys(s.fac || {}).length >= MACHINES.length, r: 90000000 },
  { id: 'hb1', t: '첫 교배종 발견', test: s => !!(s.lab && Object.keys(s.lab.found).length >= 1), r: 30000 },
  { id: 'hball', t: '교배종 16종 모두 발견', test: s => !!(s.lab && Object.keys(s.lab.found).length >= HYBRIDS.length), r: 2e9 },
  { id: 'st100', t: '손님 100명 응대', test: s => !!(s.stall && s.stall.served >= 100), r: 5000000 },
  { id: 'rel24', t: '탐험 유물 24개 완성', test: s => !!(s.exp && Object.keys(s.exp.relics).length >= 24), r: 5e8 },
  { id: 'mg800', t: '두더지 소동 800점', test: s => !!(s.mole && s.mole.best >= 800), r: 3000000 },
  { id: 'fr1', t: '품평회 첫 우승', test: s => !!(s.fair && s.fair.wins >= 1), r: 200000 }
);
// 테스트와 점검에 쓰는 작은 창구
window.__gardenTest = {
  get S() { return S; }, CMAP, UI, MG, STALL, XP_TAPS, HYBRIDS, MACHINES, PLACES, CUSTOMERS, BOOK, HUB: () => HUB, panel: k => openPanel(k), close: () => closePanel(),
  mergeSave, persist, refreshBar, matPurchase, mcBuild, mcStart, mcCollect, mcUpgrade, facFillAll, facCollectAll, rebuildFactory,
  hbCross, hbReseed, hbBonus, custSpawn, custServe, custLeave, custHave, suBuy, expHire, expSend, expClaim, expClaimAll, relicBonus,
  moleStart, molePop, moleWhack, moleEnd, molePerkBuy, moleTrade, fairEnter, fairTheme, fairSlot, fairCandidates, fairTitle, bookClaim, doRebirth,
  plantAt, harvest, sellAll, tick: dt => TICK_HOOKS.forEach(f => f(dt)), tapRay: r => TAP_HOOKS.some(f => f(r)), cam, tiles, T
};
/* ============================================================
   허브 메뉴 연결: 03 · 04 모듈이 모아 둔 메뉴 칸을 메뉴(HUB)에 넣어요
   - 받을 보상이 있는 칸에는 빨간 점이 떠요
   ============================================================ */
HUB_ADD.forEach(x => { if (!HUB.some(h => h[0] === x[0])) HUB.push(x); });
const HUB_DOTS = {
  almanac: () => almAnyReady(), flv: () => flAnyReady(), mutdex: () => mdAnyReady(), guide: () => gdAnyReady(),
  special: () => !!specialToday() && !specialDone(), mailbox: () => S.mb.box.length > 0,
  mastery: () => masAnyReady(), combo: () => cbAnyReady(), challenge: () => CH.on,
  factory: () => facAnyReady(), lab: () => labAnyReady(), stall: () => STALL.list.length > 0,
  expedition: () => expAnyReady(), mole: () => !MG.on && moleWait() <= 0 && S.harvested >= 10,
  fair: () => fairCanEnter() && S.bag.some(isCropItem), book: () => bookAnyReady()
};
const _hubBase = PANEL_EXT.hub;
PANEL_EXT.hub = function () {
  _hubBase();
  UI.box.querySelectorAll('[data-hub]').forEach(b => {
    const f = HUB_DOTS[b.dataset.hub];
    let on = false;
    try { on = !!(f && f()); } catch (e) { on = false; }
    if (on) b.insertAdjacentHTML('beforeend', '<span style="position:absolute;right:6px;top:4px;width:9px;height:9px;border-radius:50%;background:#ef4444"></span>');
    if (on) b.style.position = 'relative';
  });
};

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
  for (const f of TAP_HOOKS) { if (f(ray)) return; }
  const targets = tiles.concat(plants.filter(Boolean).map(p => p.g));
  const hit = ray.intersectObjects(targets, true)[0];
  if (!hit) return fdCloseCard();
  let o = hit.object;
  while (o && o.userData.i === undefined && o.userData.plot === undefined) o = o.parent;
  if (o) tap(o.userData.i !== undefined ? o.userData.i : o.userData.plot);
});

SBX.controls([], $('cv'), { jump: false });
SBX.pitch = 0.85;

SBX.start('garden', save => {
  mergeSave(save);
  rollQuests();
  buildHud();
  SBX.sens = S.set.sens;
  { const bm = me.userData.body.material; if (bm && !Array.isArray(bm) && bm.color && !bm.map) bm.color.setHSL(SBX.hueOf((SBX.user && SBX.user.name) || 'x'), 0.6, 0.5); }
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
  rebuildPlants(); rebuildSprinklers(); rebuildPets(); refreshTiles(false);
  START_HOOKS.forEach(f => { try { f(); } catch (e) { console.error('startHook', e); } });
  refreshBar(); refreshStockTimer();
  SBX.banner('🌱 정원 가꾸기<br><small style="font-size:15px">밭을 탭해서 심고, 다 자라면 탭해서 수확!</small>', 3200);

  SBX.loop(gameStep);
});
let saveT = 0, uiT = 0;
function gameStep(dt) {
    canCd = Math.max(0, canCd - dt);
    updateWeather(dt);
    updateGrowth(dt);
    updatePets(dt);
    TICK_HOOKS.forEach(f => f(dt));
    // 이동
    const mv = SBX.move(), AD = window.SBXA && window.SBXA.on ? window.SBXA : null, sp = 6 * (AD ? AD.mult() : 1);
    P.x = Math.max(-17, Math.min(17, P.x + mv.x * sp * dt));
    P.z = Math.max(-11, Math.min(11.5, P.z + mv.z * sp * dt));
    if (mv.mag > 0.1) { P.face = Math.atan2(mv.x, mv.z); me.rotation.y = P.face; }
    if (AD && AD.fly) P.fy = Math.max(0, Math.min(20, (P.fy || 0) + AD.vy * dt * 8)); else P.fy = 0;
    me.position.set(P.x, P.fy || 0, P.z);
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
}
/* ============================================================
   🛡️ 정원 수호전 (1) 자료: 전장 · 식물 포탑 · 해충 · 축복 · 기술 · 연구
   - 해충 떼가 길을 따라 창고로 몰려와요. 빈 칸에 식물 포탑을 심어 막아요
   - 포탑은 짝이 되는 작물의 숙련도만큼 더 강해져요
   ============================================================ */
const TD_COLS = 11, TD_ROWS = 8, TD_CELL = 2;
const TD_MAPS = [
  { id: 'yard', n: '앞마당 오솔길', e: '🏡', waves: 10, k: 1, ground: 0x5fae4a, path: 0xc8a46a, sky: 0x9fdcff,
    way: [[0, 1], [8, 1], [8, 4], [2, 4], [2, 6], [10, 6]], rocks: [[5, 3], [10, 0], [0, 7]], rich: [[4, 2], [7, 3], [5, 5]], tip: '긴 오솔길. 굽이 안쪽에 심으면 오래 때려요.' },
  { id: 'creek', n: '개울 갈림목', e: '🏞️', waves: 12, k: 1.12, ground: 0x4f9a62, path: 0xb8a888, sky: 0x8fd0e8,
    way: [[0, 3], [3, 3], [3, 0], [7, 0], [7, 6], [10, 6]], rocks: [[5, 3], [5, 4], [9, 2], [1, 6]], rich: [[4, 1], [6, 5], [8, 5]], tip: '개울가의 바위 때문에 자리가 좁아요.' },
  { id: 'orchard', n: '과수원 나선길', e: '🍎', waves: 14, k: 1.28, ground: 0x8a9a3e, path: 0xa8784a, sky: 0xe8c89a,
    way: [[0, 0], [9, 0], [9, 7], [1, 7], [1, 2], [7, 2], [7, 5], [4, 5]], rocks: [[3, 4], [10, 3]], rich: [[8, 1], [2, 3], [6, 4], [5, 3]], tip: '길이 안으로 감겨요. 가운데 비옥토가 명당!' },
  { id: 'cellar', n: '지하 저장고', e: '🕯️', waves: 15, k: 1.45, ground: 0x4a4258, path: 0x8a7a68, sky: 0x231c38,
    way: [[0, 6], [2, 6], [2, 1], [5, 1], [5, 6], [8, 6], [8, 1], [10, 1]], rocks: [[3, 3], [4, 4], [6, 3], [7, 4], [10, 7]], rich: [[1, 2], [4, 2], [9, 2]], tip: '지그재그 길. 두 길 사이 칸은 양쪽을 노려요.' },
  { id: 'snow', n: '눈 덮인 언덕', e: '🏔️', waves: 16, k: 1.65, ground: 0xdcecf4, path: 0x9ab0c0, sky: 0xcfe4f0,
    way: [[10, 0], [6, 0], [6, 4], [9, 4], [9, 7], [3, 7], [3, 2], [0, 2]], rocks: [[8, 2], [1, 5], [5, 5], [2, 0]], rich: [[7, 3], [4, 6], [2, 3]], tip: '날아오는 해충이 많아요. 대공 포탑을 챙겨요.' },
  { id: 'tree', n: '세계수 뿌리', e: '🌳', waves: 20, k: 1.9, ground: 0x2f6a4a, path: 0x6a5238, sky: 0x1a3a4a,
    way: [[0, 4], [2, 4], [2, 7], [4, 7], [4, 0], [6, 0], [6, 7], [8, 7], [8, 3], [10, 3]], rocks: [[0, 0], [10, 7], [1, 1]], rich: [[3, 5], [5, 3], [7, 5], [9, 4]], tip: '마지막 전장. 모든 기술과 연구가 필요해요.' }
];
// dmg/rate(발/초)/range(칸). air: 날벌레를 맞힐 수 있는지. crop: 숙련도가 연결되는 작물
const TD_TOWERS = [
  { id: 'pea', n: '완두 발사대', e: '🫛', c: 0x5acf5a, cost: 60, dmg: 14, rate: 1.4, range: 2.4, air: true, crop: 'pea', star: 0, desc: '빠르고 든든한 기본 포탑',
    br: [{ n: '삼연발 완두', desc: '세 마리를 동시에 쏴요', mod: { multi: 3 } }, { n: '저격 완두', desc: '사거리와 한 발 위력 대폭 증가 · 갑옷 관통', mod: { dmgK: 2.6, rate: 0.6, rangeK: 1.6, pierce: true } }] },
  { id: 'sun', n: '해바라기', e: '🌻', c: 0xffc800, cost: 70, dmg: 0, rate: 0.12, range: 0, air: false, crop: 'sunflow', star: 0, desc: '햇살을 모아 줘요 (공격 없음)', make: 14,
    br: [{ n: '쌍둥이 해바라기', desc: '햇살 생산 2배', mod: { makeK: 2 } }, { n: '응원 해바라기', desc: '주변 포탑 공격 속도 +30%', mod: { aura: 0.3, range: 1.6 } }] },
  { id: 'lettuce', n: '얼음 상추', e: '🥬', c: 0x9fe8ff, cost: 80, dmg: 7, rate: 1, range: 2.2, air: true, crop: 'lettuce', star: 0, desc: '맞은 해충이 느려져요', slow: 0.4,
    br: [{ n: '꽁꽁 상추', desc: '가끔 완전히 얼려요', mod: { freeze: 0.18 } }, { n: '서리 안개', desc: '범위 안의 모두를 한꺼번에 느리게', mod: { nova: true, rate: 0.7 } }] },
  { id: 'pepper', n: '불고추', e: '🌶️', c: 0xff3a1a, cost: 110, dmg: 16, rate: 0.9, range: 2, air: false, crop: 'pepper', star: 0, desc: '작은 폭발과 화상 (땅 위만)', splash: 0.9, burn: 8,
    br: [{ n: '지옥 고추', desc: '화상 피해 3배', mod: { burnK: 3 } }, { n: '폭죽 고추', desc: '폭발 범위가 커져요', mod: { splashK: 1.8, dmgK: 1.3 } }] },
  { id: 'cactus', n: '가시 선인장', e: '🌵', c: 0x2a9a5a, cost: 130, dmg: 30, rate: 0.8, range: 3, air: true, crop: 'cactus', star: 3, desc: '갑옷을 뚫는 가시', pierce: true,
    br: [{ n: '가시 폭풍', desc: '공격 속도가 크게 올라요', mod: { rateK: 2.1, dmgK: 0.85 } }, { n: '대왕 가시', desc: '체력이 많은 적에게 큰 추가 피해', mod: { giant: 0.025, dmgK: 1.4 } }] },
  { id: 'mush', n: '독버섯', e: '🍄', c: 0xb45aff, cost: 140, dmg: 11, rate: 0.7, range: 1.9, air: false, crop: 'mush', star: 6, desc: '범위 안의 땅벌레에게 독 포자', nova: true, poison: 9,
    br: [{ n: '맹독 균사', desc: '독이 두 배로 강해져요', mod: { poisonK: 2 } }, { n: '끈끈 균사', desc: '독과 함께 이동도 느려져요', mod: { slow: 0.35, rangeK: 1.2 } }] },
  { id: 'corn', n: '번개 옥수수', e: '🌽', c: 0xffe14a, cost: 170, dmg: 26, rate: 0.85, range: 2.6, air: true, crop: 'corn', star: 10, desc: '번개가 가까운 적에게 튀어요', chain: 3,
    br: [{ n: '폭풍 옥수수', desc: '번개가 6번까지 튀어요', mod: { chain: 6 } }, { n: '감전 옥수수', desc: '가끔 적을 기절시켜요', mod: { freeze: 0.22, dmgK: 1.25 } }] },
  { id: 'pump', n: '호박 박격포', e: '🎃', c: 0xff7a1a, cost: 200, dmg: 80, rate: 0.35, range: 4.2, air: false, crop: 'pump', star: 14, desc: '멀리까지 큰 폭발 (가까운 곳은 못 쏴요)', splash: 1.5, minR: 1.2,
    br: [{ n: '거대 호박', desc: '위력과 폭발 범위 증가', mod: { dmgK: 1.8, splashK: 1.25 } }, { n: '연발 호박', desc: '훨씬 자주 쏴요', mod: { rateK: 1.9, minR: 0 } }] }
];
const TDT = {}; TD_TOWERS.forEach(t => { TDT[t.id] = t; });
// spd: 칸/초. armor: 한 발마다 줄어드는 피해
const TD_BUGS = {
  aphid: { n: '진딧물', e: '🐜', hp: 38, spd: 1.05, armor: 0, bounty: 7, size: 0.34, c: 0x8acf3a, desc: '약하지만 항상 떼로 와요' },
  cater: { n: '애벌레', e: '🐛', hp: 80, spd: 0.8, armor: 0, bounty: 10, size: 0.46, c: 0x3aa84a, desc: '통통해서 오래 버텨요' },
  hopper: { n: '메뚜기', e: '🦗', hp: 56, spd: 1.8, armor: 0, bounty: 10, size: 0.4, c: 0xb8d84a, desc: '아주 빨라요. 느리게 만들면 쉬워져요' },
  snail: { n: '달팽이', e: '🐌', hp: 150, spd: 0.52, armor: 6, bounty: 16, size: 0.52, c: 0xc89a6a, desc: '껍데기가 단단해요. 관통이나 독이 좋아요' },
  beetle: { n: '풍뎅이', e: '🪲', hp: 240, spd: 0.7, armor: 11, bounty: 22, size: 0.54, c: 0x2a5a8a, desc: '갑옷이 두꺼워요' },
  moth: { n: '나방', e: '🦋', hp: 70, spd: 1.1, armor: 0, bounty: 13, size: 0.4, c: 0xe8c8ff, fly: true, desc: '날아서 곧장 와요. 대공 포탑만 맞혀요' },
  crow: { n: '까마귀', e: '🐦‍⬛', hp: 160, spd: 1.2, armor: 3, bounty: 24, size: 0.5, c: 0x22222a, fly: true, leak: 2, desc: '튼튼하고 빠른 하늘의 도둑' },
  toad: { n: '두꺼비', e: '🐸', hp: 300, spd: 0.6, armor: 2, bounty: 28, size: 0.62, c: 0x5a7a3a, regen: 0.03, desc: '상처가 아물어요. 화력을 모아요' },
  worm: { n: '땅지렁이', e: '🪱', hp: 160, spd: 0.85, armor: 0, bounty: 19, size: 0.42, c: 0xe88a8a, burrow: true, desc: '가끔 땅속으로 숨어 공격을 피해요' },
  queen: { n: '여왕벌', e: '🐝', hp: 1500, spd: 0.55, armor: 4, bounty: 150, size: 0.9, c: 0xffc82a, fly: true, boss: true, leak: 8, spawn: 'moth', every: 5, desc: '[대장] 날면서 나방을 불러요' },
  slug: { n: '거대 민달팽이', e: '🐌', hp: 2800, spd: 0.38, armor: 9, bounty: 170, size: 1.05, c: 0x9a6aaa, boss: true, leak: 10, regen: 0.006, desc: '[대장] 느리지만 엄청나게 단단해요' },
  mole: { n: '두더지 대왕', e: '🐹', hp: 2300, spd: 0.6, armor: 5, bounty: 180, size: 1, c: 0x7a5a3a, boss: true, leak: 12, burrow: true, spawn: 'worm', every: 7, desc: '[대장] 땅속을 드나들며 부하를 불러요' }
};
const TD_BOSSES = ['queen', 'slug', 'mole'];
// 웨이브 구성표: from 웨이브부터 등장, n: 기본 마릿수, gap: 간격(초)
const TD_PACKS = [
  { id: 'aphid', from: 1, n: 8, gap: 0.55 }, { id: 'cater', from: 2, n: 6, gap: 0.9 }, { id: 'hopper', from: 3, n: 6, gap: 0.6 },
  { id: 'snail', from: 4, n: 4, gap: 1.3 }, { id: 'moth', from: 5, n: 6, gap: 0.8 }, { id: 'worm', from: 7, n: 4, gap: 1.1 },
  { id: 'beetle', from: 8, n: 4, gap: 1.2 }, { id: 'toad', from: 10, n: 3, gap: 1.6 }, { id: 'crow', from: 11, n: 4, gap: 0.9 }
];
const TD_DIFF = [
  { n: '보통', hp: 1, rew: 1, c: '#16a34a' }, { n: '어려움', hp: 1.6, rew: 1.8, c: '#ea580c' }, { n: '악몽', hp: 2.5, rew: 3, c: '#dc2626' }
];
const TD_BOONS = [
  { id: 'dmg', e: '💪', n: '기름진 흙', desc: '모든 포탑 피해 +15%', max: 5 },
  { id: 'rate', e: '⚡', n: '아침 이슬', desc: '공격 속도 +12%', max: 4 },
  { id: 'range', e: '🔭', n: '높은 화분', desc: '사거리 +10%', max: 3 },
  { id: 'bounty', e: '💰', n: '알뜰 농부', desc: '처치 햇살 +20%', max: 4 },
  { id: 'life', e: '❤️', n: '울타리 보수', desc: '창고 체력 +5 (즉시)', max: 9 },
  { id: 'sun', e: '☀️', n: '쨍한 햇볕', desc: '햇살 +150 (즉시)', max: 9 },
  { id: 'cheap', e: '🏷️', n: '모종 할인', desc: '심기·강화 비용 -8%', max: 3 },
  { id: 'cool', e: '⏱️', n: '부지런한 손', desc: '농부 기술 대기시간 -18%', max: 3 },
  { id: 'dot', e: '☠️', n: '매운 거름', desc: '화상·독 피해 +35%', max: 3 },
  { id: 'slow', e: '🕸️', n: '거미 친구', desc: '모든 해충 이동 속도 -6%', max: 3 },
  { id: 'crit', e: '🎯', n: '매의 눈', desc: '12% 확률로 두 배 피해', max: 3 },
  { id: 'boss', e: '🗡️', n: '대장 사냥꾼', desc: '대장에게 주는 피해 +25%', max: 3 }
];
const TD_SKILLS = [
  { id: 'rain', e: '🌧️', n: '소나기', cd: 38, desc: '6초 동안 모든 해충이 절반 속도' },
  { id: 'bomb', e: '💥', n: '퇴비 폭탄', cd: 30, desc: '해충이 가장 몰린 곳에 큰 폭발' },
  { id: 'fence', e: '🪵', n: '응급 울타리', cd: 70, desc: '창고 체력 +4 · 맨 앞 해충을 뒤로 밀어요' }
];
const TD_RESEARCH = [
  { id: 'seed', e: '🌰', n: '튼실한 모종', desc: '포탑 피해 +5%', max: 8, cost: 4 },
  { id: 'start', e: '☀️', n: '모아 둔 햇살', desc: '시작 햇살 +30', max: 6, cost: 3 },
  { id: 'wall', e: '🧱', n: '돌담 창고', desc: '창고 체력 +3', max: 5, cost: 4 },
  { id: 'eye', e: '👀', n: '밝은 눈', desc: '사거리 +4%', max: 4, cost: 6 },
  { id: 'recycle', e: '♻️', n: '뿌리 재활용', desc: '뽑을 때 돌려받는 햇살 +6%', max: 4, cost: 3 },
  { id: 'hand', e: '🧑‍🌾', n: '농부의 솜씨', desc: '농부 기술 위력 +20%', max: 5, cost: 5 },
  { id: 'loot', e: '🎒', n: '전리품 자루', desc: '전투 보상금 +12%', max: 5, cost: 5 },
  { id: 'master', e: '📗', n: '재배 비법', desc: '작물 숙련도 효과 +25%', max: 4, cost: 7 }
];
const TD_MODS = [
  { id: 'swift', e: '💨', n: '바람 부는 날', desc: '해충 속도 +25%', spd: 1.25 },
  { id: 'tough', e: '🛡️', n: '두꺼운 껍질', desc: '해충 갑옷 +4', armor: 4 },
  { id: 'poor', e: '🌥️', n: '흐린 하늘', desc: '처치 햇살 -25% · 시작 햇살 +80', bounty: 0.75, sun: 80 },
  { id: 'horde', e: '🐜', n: '대이동', desc: '마릿수 +40% · 체력 -15%', count: 1.4, hp: 0.85 },
  { id: 'frail', e: '🕯️', n: '낡은 창고', desc: '창고 체력 절반 · 피해 +25%', life: 0.5, dmg: 1.25 }
];
/* ============================================================
   🛡️ 정원 수호전 (2) 저장 · 능력치 계산
   ============================================================ */
const TD_BLANK = () => ({ badge: 0, stars: {}, res: {}, seen: {}, kills: 0, runs: 0, wins: 0, endless: {}, daily: '', dailyN: 0, built: {}, boss: 0, auto: true });
extendDefault({ td: TD_BLANK() });
SAVE_FIX.push(s => {
  s.td = Object.assign(TD_BLANK(), xpObj(s.td));
  const d = s.td;
  ['stars', 'res', 'seen', 'endless', 'built'].forEach(k => { d[k] = xpObj(d[k]); });
  ['badge', 'kills', 'runs', 'wins', 'dailyN', 'boss'].forEach(k => { d[k] = xpInt(d[k]); });
  Object.keys(d.stars).forEach(k => {
    const a = Array.isArray(d.stars[k]) ? d.stars[k] : [];
    d.stars[k] = TD_DIFF.map((x, i) => Math.min(3, xpInt(a[i])));
  });
  TD_RESEARCH.forEach(r => { d.res[r.id] = Math.min(r.max, xpInt(d.res[r.id])); });
  if (typeof d.daily !== 'string') d.daily = '';
  d.auto = d.auto !== false;
});
const tdRes = id => S.td.res[id] | 0;
const tdStarsOf = (map, diff) => (S.td.stars[map] ? S.td.stars[map][diff] | 0 : 0);
const tdTotalStars = () => Object.keys(S.td.stars).reduce((a, k) => a + S.td.stars[k].reduce((x, y) => x + y, 0), 0);
function tdMapOpen(mi, diff) {
  if (mi < 0 || mi >= TD_MAPS.length) return false;
  if (diff > 0 && !tdStarsOf(TD_MAPS[mi].id, diff - 1)) return false;
  return mi === 0 || tdStarsOf(TD_MAPS[mi - 1].id, 0) > 0;
}
const tdTowerOpen = t => tdTotalStars() >= t.star;
const tdMastery = t => (CMAP[t.crop] ? masteryLv(t.crop) : 0) * 0.02 * (1 + 0.25 * tdRes('master'));
const tdResCost = r => r.cost * (tdRes(r.id) + 1);
function tdResearch(id) {
  const r = TD_RESEARCH.find(x => x.id === id);
  if (!r || tdRes(id) >= r.max) return false;
  const c = tdResCost(r);
  if (S.td.badge < c) { SBX.toast('방어 휘장이 부족해요'); Snd.no(); return false; }
  S.td.badge -= c; S.td.res[id] = tdRes(id) + 1;
  Snd.hatch(); persist(); checkAch();
  return true;
}
function tdDaily() {
  const day = today();
  const open = TD_MAPS.map((m, i) => i).filter(i => tdMapOpen(i, 0));
  const mi = open[Math.floor(hash32('tdmap:' + day) * open.length)];
  const mod = TD_MODS[Math.floor(hash32('tdmod:' + day) * TD_MODS.length)];
  return { mi, mod, done: S.td.daily === day };
}
/* ============================================================
   🛡️ 정원 수호전 (3) 3D 전장: 정원과 따로 그리는 장면 · 포탑/해충 모형 · 효과
   - 모형의 모양(geometry)과 재질(material)은 한 번 만들어 계속 돌려 써요
   ============================================================ */
const tdScene = new T.Scene();
const tdCam = new T.PerspectiveCamera(45, 1, 0.5, 300);
tdScene.background = new T.Color(0x9fdcff);
tdScene.add(new T.HemisphereLight(0xffffff, 0x556655, 0.9));
const tdLight = new T.DirectionalLight(0xfff4d6, 0.7);
tdLight.position.set(8, 20, 12); tdScene.add(tdLight);
const TDG = {
  tile: new T.BoxGeometry(1.92, 0.3, 1.92), ball: new T.SphereGeometry(1, 12, 9), cyl: new T.CylinderGeometry(1, 1, 1, 10),
  cone: new T.ConeGeometry(1, 1, 8), box: new T.BoxGeometry(1, 1, 1), ring: new T.RingGeometry(0.93, 1, 48), plane: new T.PlaneGeometry(1, 1)
};
const tdMats = {};
function tdMat(color) {
  return tdMats[color] || (tdMats[color] = new T.MeshLambertMaterial({ color }));
}
const tdFlatMats = {};
function tdFlat(color, opacity) {
  const k = color + ':' + opacity;
  return tdFlatMats[k] || (tdFlatMats[k] = new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, side: T.DoubleSide, depthWrite: opacity >= 1 }));
}
function tdPart(parent, geo, color, sx, sy, sz, x, y, z) {
  const m = new T.Mesh(TDG[geo], tdMat(color));
  m.scale.set(sx, sy, sz); m.position.set(x, y, z); parent.add(m);
  return m;
}
const tdX = c => (c - (TD_COLS - 1) / 2) * TD_CELL;
const tdZ = r => (r - (TD_ROWS - 1) / 2) * TD_CELL;
const tdField = new T.Group(); tdScene.add(tdField);
const tdUnits = new T.Group(); tdScene.add(tdUnits);
const tdRange = new T.Mesh(TDG.ring, tdFlat(0xfde047, 1));
tdRange.rotation.x = -Math.PI / 2; tdRange.visible = false; tdScene.add(tdRange);
const tdCursor = new T.Mesh(TDG.plane, tdFlat(0xfde047, 0.45));
tdCursor.rotation.x = -Math.PI / 2; tdCursor.scale.set(1.9, 1.9, 1); tdCursor.visible = false; tdScene.add(tdCursor);
const tdTileMeshes = [];
function tdPathCells(map) {
  const set = new Set();
  for (let i = 1; i < map.way.length; i++) {
    const [c0, r0] = map.way[i - 1], [c1, r1] = map.way[i];
    const n = Math.abs(c1 - c0) + Math.abs(r1 - r0);
    for (let k = 0; k <= n; k++) set.add((c0 + Math.sign(c1 - c0) * k) + ',' + (r0 + Math.sign(r1 - r0) * k));
  }
  return set;
}
function tdBuildField(map) {
  while (tdField.children.length) tdField.remove(tdField.children[0]);
  tdTileMeshes.length = 0;
  const path = tdPathCells(map), key = a => a[0] + ',' + a[1];
  const rocks = new Set(map.rocks.map(key)), rich = new Set(map.rich.map(key));
  tdScene.background.setHex(map.sky);
  tdPart(tdField, 'box', 0x3a2a1a, TD_COLS * TD_CELL + 1.2, 0.6, TD_ROWS * TD_CELL + 1.2, 0, -0.45, 0);
  for (let r = 0; r < TD_ROWS; r++) {
    for (let c = 0; c < TD_COLS; c++) {
      const k = c + ',' + r, kind = path.has(k) ? 'path' : rocks.has(k) ? 'rock' : rich.has(k) ? 'rich' : 'grass';
      const color = kind === 'path' ? map.path : kind === 'rich' ? 0x6a4424 : map.ground;
      const m = new T.Mesh(TDG.tile, tdMat(color));
      m.position.set(tdX(c), kind === 'path' ? -0.22 : -0.15, tdZ(r));
      m.userData = { c, r, kind };
      tdField.add(m); tdTileMeshes.push(m);
      if (kind === 'rock') {
        tdPart(tdField, 'ball', 0x8a8a92, 0.7, 0.55, 0.65, tdX(c), 0.25, tdZ(r));
        tdPart(tdField, 'ball', 0x6a6a74, 0.35, 0.3, 0.35, tdX(c) + 0.5, 0.15, tdZ(r) + 0.4);
      }
      if (kind === 'rich') for (let n = 0; n < 4; n++) tdPart(tdField, 'ball', 0xffe14a, 0.07, 0.07, 0.07, tdX(c) + (n % 2 ? 0.65 : -0.65), 0.05, tdZ(r) + (n < 2 ? 0.65 : -0.65));
    }
  }
  const end = map.way[map.way.length - 1], start = map.way[0];
  const barn = new T.Group(); barn.position.set(tdX(end[0]), 0, tdZ(end[1]));
  tdPart(barn, 'box', 0xc0453a, 1.4, 1.1, 1.3, 0, 0.55, 0);
  tdPart(barn, 'cone', 0x6a2a22, 1.25, 0.8, 1.25, 0, 1.5, 0).rotation.y = Math.PI / 4;
  tdPart(barn, 'box', 0xf4e0b0, 0.45, 0.6, 0.1, 0, 0.3, 0.68);
  const gate = new T.Group(); gate.position.set(tdX(start[0]), 0, tdZ(start[1]));
  tdPart(gate, 'ball', 0x3a2412, 0.85, 0.25, 0.85, 0, 0, 0);
  tdPart(gate, 'ball', 0x1a1008, 0.5, 0.2, 0.5, 0, 0.12, 0);
  tdField.add(barn, gate);
}
function tdTowerModel(def) {
  const g = new T.Group(), head = new T.Group();
  tdPart(g, 'cyl', 0x8a5a2a, 0.62, 0.3, 0.62, 0, 0.15, 0);
  tdPart(g, 'cyl', 0x2faa3a, 0.1, 0.6, 0.1, 0, 0.55, 0);
  head.position.y = 1.0; g.add(head);
  if (def.id === 'sun') {
    tdPart(head, 'ball', 0x6a4424, 0.28, 0.28, 0.14, 0, 0, 0);
    for (let k = 0; k < 8; k++) tdPart(head, 'ball', def.c, 0.17, 0.17, 0.07, Math.cos(k * 0.785) * 0.4, Math.sin(k * 0.785) * 0.4, 0);
    head.rotation.x = -0.7;
  } else if (def.id === 'cactus') {
    tdPart(head, 'cyl', def.c, 0.26, 0.85, 0.26, 0, 0, 0);
    tdPart(head, 'ball', def.c, 0.16, 0.3, 0.16, 0.38, 0.1, 0);
    tdPart(head, 'ball', def.c, 0.16, 0.26, 0.16, -0.38, -0.05, 0);
    tdPart(head, 'ball', 0xff6a9a, 0.12, 0.12, 0.12, 0, 0.48, 0);
  } else if (def.id === 'mush') {
    tdPart(head, 'cyl', 0xf4eedd, 0.2, 0.4, 0.2, 0, -0.15, 0);
    tdPart(head, 'ball', def.c, 0.55, 0.32, 0.55, 0, 0.15, 0);
    for (let k = 0; k < 4; k++) tdPart(head, 'ball', 0xffffff, 0.09, 0.05, 0.09, Math.cos(k * 1.57) * 0.3, 0.4, Math.sin(k * 1.57) * 0.3);
  } else if (def.id === 'corn') {
    tdPart(head, 'ball', def.c, 0.27, 0.55, 0.27, 0, 0.05, 0);
    tdPart(head, 'cone', 0x3fc04a, 0.2, 0.7, 0.1, 0.27, -0.1, 0).rotation.z = -0.35;
    tdPart(head, 'cone', 0x3fc04a, 0.2, 0.7, 0.1, -0.27, -0.1, 0).rotation.z = 0.35;
  } else if (def.id === 'pepper') {
    tdPart(head, 'cone', def.c, 0.3, 0.9, 0.3, 0, 0, 0).rotation.x = Math.PI / 2;
    tdPart(head, 'cyl', 0x2faa3a, 0.09, 0.25, 0.09, 0, 0.12, -0.45).rotation.x = Math.PI / 2;
  } else {
    const s = def.id === 'pump' ? 0.55 : 0.38;
    tdPart(head, 'ball', def.c, s, s * 0.85, s, 0, 0, 0);
    tdPart(head, 'cyl', def.id === 'pump' ? 0x3a2412 : 0x2a8a3a, 0.16, 0.45, 0.16, 0, def.id === 'pump' ? 0.3 : 0, s * 0.9).rotation.x = def.id === 'pump' ? 0.6 : Math.PI / 2;
    tdPart(head, 'cone', 0x3fc04a, 0.22, 0.4, 0.08, -s, 0.1, -0.1).rotation.z = 1.1;
  }
  const pips = new T.Group(); g.add(pips);
  g.userData = { head, pips };
  return g;
}
function tdPips(tw) {
  const p = tw.mesh.userData.pips;
  while (p.children.length) p.remove(p.children[0]);
  for (let k = 0; k < tw.lv; k++) tdPart(p, 'box', tw.br >= 0 ? (tw.br ? 0xff5ac8 : 0x5ad8ff) : 0xfde047, 0.16, 0.12, 0.16, (k - (tw.lv - 1) / 2) * 0.24, 0.34, 0.66);
}
function tdBugModel(def) {
  const g = new T.Group(), body = new T.Group(), s = def.size;
  g.add(body);
  tdPart(body, 'ball', def.c, s, s * 0.75, s * 1.15, 0, 0, 0);
  tdPart(body, 'ball', def.c, s * 0.65, s * 0.6, s * 0.6, 0, s * 0.25, s * 1.1);
  [-1, 1].forEach(k => tdPart(body, 'ball', 0x111111, s * 0.14, s * 0.14, s * 0.14, k * s * 0.28, s * 0.45, s * 1.6));
  const wings = [];
  if (def.fly) [-1, 1].forEach(k => wings.push(tdPart(body, 'ball', 0xffffff, s * 1.1, s * 0.08, s * 0.65, k * s * 1.2, s * 0.35, 0)));
  if (def.e === '🐌') tdPart(body, 'ball', 0x7a4a2a, s * 0.85, s * 0.85, s * 0.85, 0, s * 0.65, -s * 0.3);
  if (def.boss) for (let k = -1; k <= 1; k++) tdPart(body, 'cone', 0xffd84a, s * 0.16, s * 0.45, s * 0.16, k * s * 0.3, s * 1.05, s * 1.05);
  const bar = new T.Group(); bar.position.y = (def.fly ? 0.2 : 0) + s * 1.7 + 0.25; g.add(bar);
  const back = new T.Mesh(TDG.plane, tdFlat(0x111111, 1)); back.scale.set(s * 2.2, 0.16, 1);
  const fill = new T.Mesh(TDG.plane, tdFlat(def.boss ? 0xff4a4a : 0x4ade80, 1)); fill.position.z = 0.01;
  bar.add(back, fill);
  g.userData = { body, wings, bar, fill, w: s * 2.1 };
  return g;
}
// 효과: 번쩍이는 선 / 퍼지는 원을 풀에서 꺼내 써요
const tdFx = [];
function tdFxGet(geo) {
  let f = tdFx.find(x => x.t <= 0 && x.geo === geo);
  if (!f) {
    if (tdFx.length > 90) return null;
    const m = new T.Mesh(TDG[geo], tdFlat(0xffffff, 0.7)); tdScene.add(m);
    f = { m, geo, t: 0, max: 1, grow: 0 }; tdFx.push(f);
  }
  f.m.visible = true; f.grow = 0;
  return f;
}
function tdBeam(x0, y0, z0, x1, y1, z1, color, wide) {
  const f = tdFxGet('box'); if (!f) return;
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
  f.m.material = tdFlat(color, 0.9);
  f.m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  f.m.scale.set(wide, wide, Math.max(0.05, Math.hypot(dx, dy, dz)));
  f.m.rotation.set(0, 0, 0); f.m.lookAt(x1, y1, z1);
  f.t = f.max = 0.1;
}
function tdBurst(x, z, radius, color, dur) {
  const f = tdFxGet('ball'); if (!f) return;
  f.m.material = tdFlat(color, 0.35);
  f.m.position.set(x, 0.3, z); f.grow = radius;
  f.m.scale.set(0.1, 0.1, 0.1);
  f.t = f.max = dur || 0.3;
}
function tdFxStep(dt) {
  tdFx.forEach(f => {
    if (f.t <= 0) return;
    f.t -= dt;
    if (f.grow) { const k = f.grow * (1 - Math.max(0, f.t) / f.max * 0.8); f.m.scale.set(k, k * 0.45, k); }
    if (f.t <= 0) f.m.visible = false;
  });
}
// 화면 비율에 맞춰 전장 전체가 위아래 버튼 사이에 들어오게 카메라를 잡아요
const tdV = new T.Vector3();
function tdFitCamera() {
  const w = innerWidth, h = innerHeight, tall = h > w;
  const a = tall ? Math.PI / 2 : 0, hw = TD_COLS * TD_CELL / 2 + 0.4, hh = TD_ROWS * TD_CELL / 2 + 0.4;
  const top = 1 - 2 * (tall ? 118 : 58) / h, bottom = -1 + 2 * 104 / h;
  tdCam.aspect = w / h; tdCam.updateProjectionMatrix();
  for (let d = 16; d < 140; d += 1) {
    tdCam.position.set(Math.sin(a) * d * 0.5, d * 0.87, Math.cos(a) * d * 0.5);
    tdCam.lookAt(0, 0, 0); tdCam.updateMatrixWorld();
    // 위아래 여백이 다르므로 화면 중심을 그만큼 옮겨요
    tdCam.setViewOffset(w, h, 0, (top + bottom) / 2 * h / 2, w, h);
    let fit = true;
    [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].forEach(p => {
      tdV.set(p[0], 0.5, p[1]).project(tdCam);
      if (Math.abs(tdV.x) > 0.97 || tdV.y > top || tdV.y < bottom) fit = false;
    });
    if (fit) break;
  }
}
addEventListener('resize', () => { if (TD.on) tdFitCamera(); });
/* ============================================================
   🛡️ 정원 수호전 (4) 전투: 웨이브 · 해충 · 포탑 · 축복 · 농부 기술
   ============================================================ */
const TD = {
  on: false, map: null, mi: 0, diff: 0, endless: false, daily: false, mod: null, towers: [], bugs: [], queue: [], segs: [], len: 0,
  wave: 0, running: false, sun: 0, life: 0, maxLife: 0, boons: {}, cd: {}, rainT: 0, speed: 1, paused: false, auto: 0,
  sel: null, pick: null, choosing: null, result: null, kills: 0, time: 0, view: [0, 0]
};
const tdBoon = id => TD.boons[id] | 0;
const tdModV = (k, base) => (TD.mod && TD.mod[k] !== undefined ? TD.mod[k] : base);
function tdSetPath(map) {
  TD.segs = []; TD.len = 0;
  for (let i = 1; i < map.way.length; i++) {
    const x0 = tdX(map.way[i - 1][0]), z0 = tdZ(map.way[i - 1][1]), x1 = tdX(map.way[i][0]), z1 = tdZ(map.way[i][1]);
    const l = Math.hypot(x1 - x0, z1 - z0) / TD_CELL;
    TD.segs.push({ x0, z0, x1, z1, from: TD.len, l });
    TD.len += l;
  }
}
// 길 위의 거리 d(칸)에 해당하는 위치를 b 에 써요. 날벌레는 입구에서 창고까지 직선으로 와요
function tdPlace(b) {
  if (b.def.fly) {
    const a = TD.segs[0], z = TD.segs[TD.segs.length - 1], k = Math.min(1, b.d / b.len);
    b.x = a.x0 + (z.x1 - a.x0) * k; b.z = a.z0 + (z.z1 - a.z0) * k + Math.sin(k * Math.PI * 3 + b.wob) * 1.2 * Math.sin(k * Math.PI);
    b.face = Math.atan2(z.x1 - a.x0, z.z1 - a.z0);
    return;
  }
  let s = TD.segs[TD.segs.length - 1];
  for (let i = 0; i < TD.segs.length; i++) if (b.d < TD.segs[i].from + TD.segs[i].l) { s = TD.segs[i]; break; }
  const k = Math.max(0, Math.min(1, (b.d - s.from) / s.l));
  b.x = s.x0 + (s.x1 - s.x0) * k; b.z = s.z0 + (s.z1 - s.z0) * k;
  b.face = Math.atan2(s.x1 - s.x0, s.z1 - s.z0);
}
function tdFlyLen() {
  const a = TD.segs[0], z = TD.segs[TD.segs.length - 1];
  // 입구와 창고가 가까운 전장에서도 대공 포탑이 때릴 시간이 있도록 길 길이에 비례한 하한을 둬요
  return Math.max(TD.len * 0.6, Math.hypot(z.x1 - a.x0, z.z1 - a.z0) / TD_CELL);
}
const tdBossWave = w => w % 5 === 0 || (!TD.endless && w === TD.map.waves);
// 웨이브 w 의 해충 목록. 같은 전장·웨이브는 늘 같은 구성이라 미리 보고 대비할 수 있어요
function tdWavePlan(w) {
  const list = [], avail = TD_PACKS.filter(p => w + TD.mi >= p.from);
  const groups = Math.min(4, 1 + Math.floor(w / 3));
  for (let g = 0; g < groups; g++) {
    const roll = hash32('w:' + TD.map.id + ':' + w + ':' + g);
    const p = g === 0 && w >= 2 ? avail[avail.length - 1 - Math.floor(roll * Math.min(3, avail.length))] : avail[Math.floor(roll * avail.length)];
    const n = Math.round(p.n * (0.75 + Math.min(1.4, w * 0.06)) * tdModV('count', 1));
    list.push({ id: p.id, n, gap: p.gap });
  }
  if (tdBossWave(w)) list.push({ id: TD_BOSSES[(Math.floor((w - 1) / 5) + TD.mi) % TD_BOSSES.length], n: 1 + Math.floor(w / 18), gap: 4 });
  return list;
}
function tdHpScale(w) {
  const late = TD.endless && w > 15 ? Math.pow(1.12, w - 15) : 1;
  return (1 + 0.17 * (w - 1) + 0.011 * (w - 1) * (w - 1)) * TD.map.k * TD_DIFF[TD.diff].hp * tdModV('hp', 1) * late;
}
function tdSpawn(id, d) {
  const def = TD_BUGS[id], hp = def.hp * tdHpScale(Math.max(1, TD.wave)) * (def.boss ? 0.4 + Math.min(0.8, TD.wave * 0.035) : 1);
  const b = {
    id, def, hp, max: hp, d: d || 0, len: 0, x: 0, z: 0, face: 0, wob: Math.random() * 6, slow: 0, slowT: 0, stun: 0, stunCd: 0,
    burn: 0, burnT: 0, poison: 0, poisonT: 0, hide: false, hideT: 3 + Math.random() * 2, spawnT: def.every || 0, dead: false, mesh: tdBugModel(def)
  };
  b.len = def.fly ? tdFlyLen() : TD.len;
  S.td.seen[id] = S.td.seen[id] || 0;
  tdPlace(b); tdUnits.add(b.mesh); TD.bugs.push(b);
  return b;
}
function tdStartWave() {
  if (!TD.on || TD.running || TD.result || TD.choosing) return false;
  if (!TD.endless && TD.wave >= TD.map.waves) return false;
  const early = TD.auto > 0 ? Math.floor(TD.auto) * 2 : 0;
  TD.sun += early; TD.auto = 0;
  TD.wave++; TD.running = true; TD.queue = [];
  let at = 0;
  tdWavePlan(TD.wave).forEach(g => {
    for (let i = 0; i < g.n; i++) { TD.queue.push({ id: g.id, at }); at += g.gap; }
    at += 1.2;
  });
  TD.time = 0;
  if (tdBossWave(TD.wave)) { SBX.banner('👑 대장 해충 등장!', 1600); Snd.tone(110, 0.5, 'sawtooth', 0.08, 60); }
  else Snd.tone(440, 0.15, 'triangle', 0.06, 220);
  tdHudDirty();
  return true;
}
function tdHurt(b, dmg, pierce) {
  if (b.dead || b.hide) return 0;
  const armor = pierce ? 0 : b.def.armor + tdModV('armor', 0);
  let v = Math.max(dmg * 0.15, dmg - armor);
  if (b.def.boss) v *= 1 + 0.25 * tdBoon('boss');
  b.hp -= v;
  if (b.hp <= 0) tdKill(b);
  return v;
}
function tdKill(b) {
  if (b.dead) return;
  b.dead = true;
  const gain = Math.round(b.def.bounty * (1 + 0.2 * tdBoon('bounty')) * tdModV('bounty', 1) * (TD.endless ? 0.9 : 1));
  TD.sun += gain; TD.kills++;
  S.td.kills++; S.td.seen[b.id] = (S.td.seen[b.id] | 0) + 1;
  if (b.def.boss) { S.td.boss++; tdBurst(b.x, b.z, 3, 0xfde047, 0.7); Snd.hatch(); }
  else tdBurst(b.x, b.z, b.def.size * 1.6, b.def.c, 0.22);
  tdUnits.remove(b.mesh); tdHudDirty();
}
function tdLeak(b) {
  b.dead = true; tdUnits.remove(b.mesh);
  TD.life -= b.def.leak || 1;
  Snd.tone(160, 0.2, 'sawtooth', 0.07, -70);
  tdHudDirty();
}
function tdBugStep(b, dt) {
  const def = b.def;
  if (b.burnT > 0) { b.burnT -= dt; b.hp -= b.burn * dt; }
  if (b.poisonT > 0) { b.poisonT -= dt; b.hp -= b.poison * dt; }
  if (b.hp <= 0) { tdKill(b); return; }
  if (def.regen && b.poisonT <= 0) b.hp = Math.min(b.max, b.hp + b.max * def.regen * dt);
  if (def.burrow) {
    b.hideT -= dt;
    if (b.hideT <= 0) { b.hide = !b.hide; b.hideT = b.hide ? 1.4 : 3.5 + Math.random() * 1.5; }
  }
  if (def.spawn) {
    b.spawnT -= dt;
    if (b.spawnT <= 0) {
      b.spawnT = def.every;
      const kid = tdSpawn(def.spawn, 0);
      kid.d = def.fly === kid.def.fly ? Math.max(0, b.d - 0.3) : 0;
      tdPlace(kid);
    }
  }
  if (b.slowT > 0) b.slowT -= dt; else b.slow = 0;
  if (b.stunCd > 0) b.stunCd -= dt;
  if (b.stun > 0) b.stun -= dt;
  else {
    let spd = def.spd * tdModV('spd', 1) * (1 - b.slow) * (1 - 0.06 * tdBoon('slow'));
    if (TD.rainT > 0) spd *= def.boss ? 0.7 : 0.5;
    b.d += spd * dt;
  }
  if (b.d >= b.len) { tdLeak(b); return; }
  tdPlace(b);
}
function tdBugView(b) {
  const u = b.mesh.userData, t = performance.now() / 1000;
  b.mesh.position.set(b.x, b.def.fly ? 1.5 + Math.sin(t * 5 + b.wob) * 0.15 : b.def.size * 0.7, b.z);
  u.body.rotation.y = b.face;
  u.body.position.y = b.hide ? -b.def.size * 1.3 : 0;
  u.body.scale.y = b.def.fly ? 1 : 1 + Math.sin(t * 10 + b.wob) * 0.1;
  u.wings.forEach((w, k) => { w.rotation.z = Math.sin(t * 28) * (k ? -0.6 : 0.6); });
  const r = Math.max(0.001, b.hp / b.max);
  u.fill.scale.set(u.w * r, 0.1, 1); u.fill.position.x = -u.w * (1 - r) / 2;
  u.bar.quaternion.copy(tdCam.quaternion);
  u.bar.visible = !b.hide && b.hp < b.max;
}
// ---------- 포탑 ----------
function tdStats(tw) {
  const d = tw.def, lv = tw.lv, br = tw.br >= 0 ? d.br[tw.br].mod : {};
  const rich = tw.rich ? 1.25 : 1;
  const st = {
    dmg: d.dmg * (1 + 0.65 * (Math.min(lv, 3) - 1)) * (br.dmgK || 1) * rich * (1 + 0.15 * tdBoon('dmg')) * (1 + 0.05 * tdRes('seed')) * (1 + tdMastery(d)) * tdModV('dmg', 1),
    rate: (br.rate || d.rate) * (br.rateK || 1) * (1 + 0.08 * (Math.min(lv, 3) - 1)) * (1 + 0.12 * tdBoon('rate')),
    range: (br.range || d.range) * (br.rangeK || 1) * (1 + 0.07 * (Math.min(lv, 3) - 1)) * (1 + 0.1 * tdBoon('range')) * (1 + 0.04 * tdRes('eye')),
    splash: (d.splash || 0) * (br.splashK || 1),
    burn: (d.burn || 0) * lv * (br.burnK || 1), poison: (d.poison || 0) * lv * (br.poisonK || 1),
    slow: br.slow || (d.slow ? d.slow + 0.05 * (lv - 1) : 0), freeze: br.freeze || 0, chain: br.chain || d.chain || 0, multi: br.multi || 1,
    pierce: !!(br.pierce || d.pierce), nova: !!(br.nova || d.nova), giant: br.giant || 0, minR: br.minR !== undefined ? br.minR : d.minR || 0,
    make: d.make ? Math.round(d.make * (1 + 0.5 * (Math.min(lv, 3) - 1)) * (br.makeK || 1) * rich * (1 + tdMastery(d))) : 0, aura: br.aura || 0
  };
  const dot = (1 + 0.35 * tdBoon('dot')) * (1 + tdMastery(d)) * (1 + 0.05 * tdRes('seed')) * Math.sqrt(TD.map ? TD.map.k : 1);
  st.burn *= dot; st.poison *= dot;
  return st;
}
// 응원 해바라기의 효과까지 반영해 모든 포탑의 능력치를 다시 계산해요
function tdRefreshStats() {
  TD.towers.forEach(t => { t.st = tdStats(t); });
  TD.towers.filter(t => t.st.aura).forEach(s => {
    TD.towers.forEach(t => {
      if (t !== s && !t.def.make && Math.hypot(t.c - s.c, t.r - s.r) <= s.st.range) t.boost = Math.max(t.boost, s.st.aura);
    });
  });
  TD.towers.forEach(t => { t.st.rate *= 1 + t.boost; t.boost = 0; });
}
const tdPrice = base => Math.round(base * (1 - 0.08 * tdBoon('cheap')));
const tdUpCost = tw => tdPrice(tw.def.cost * (tw.lv === 1 ? 1.1 : tw.lv === 2 ? 1.7 : 3));
const tdSellValue = tw => Math.floor(tw.spent * (0.6 + 0.06 * tdRes('recycle')));
const tdTowerAt = (c, r) => TD.towers.find(t => t.c === c && t.r === r);
const tdTileAt = (c, r) => tdTileMeshes.find(m => m.userData.c === c && m.userData.r === r);
function tdBuild(id, c, r) {
  const def = TDT[id], tile = tdTileAt(c, r);
  if (!TD.on || TD.result || !def || !tile || !tdTowerOpen(def)) return null;
  if (tile.userData.kind === 'path' || tile.userData.kind === 'rock' || tdTowerAt(c, r)) return null;
  const cost = tdPrice(def.cost);
  if (TD.sun < cost) { SBX.toast('☀️ 햇살이 부족해요'); Snd.no(); return null; }
  TD.sun -= cost;
  const tw = { def, c, r, x: tdX(c), z: tdZ(r), lv: 1, br: -1, cd: 0.3, spent: cost, mode: 'first', rich: tile.userData.kind === 'rich', boost: 0, st: null, mesh: tdTowerModel(def), kick: 0 };
  tw.mesh.position.set(tw.x, 0, tw.z); tdUnits.add(tw.mesh);
  TD.towers.push(tw); S.td.built[id] = (S.td.built[id] | 0) + 1;
  tdRefreshStats(); tdPips(tw); Snd.plant(); tdHudDirty();
  return tw;
}
// 3단계까지 올린 뒤에는 두 갈래 중 하나로 진화해요
function tdUpgrade(tw, branch) {
  if (!tw || TD.result || tw.lv >= 4) return false;
  if (tw.lv === 3 && branch !== 0 && branch !== 1) return false;
  const cost = tdUpCost(tw);
  if (TD.sun < cost) { SBX.toast('☀️ 햇살이 부족해요'); Snd.no(); return false; }
  TD.sun -= cost; tw.spent += cost;
  if (tw.lv === 3) tw.br = branch;
  tw.lv++;
  tw.mesh.scale.setScalar(1 + 0.07 * (tw.lv - 1));
  tdRefreshStats(); tdPips(tw); Snd.hatch(); tdHudDirty();
  return true;
}
function tdRemove(tw) {
  const i = TD.towers.indexOf(tw);
  if (i < 0 || TD.result) return false;
  TD.sun += tdSellValue(tw); TD.towers.splice(i, 1); tdUnits.remove(tw.mesh);
  if (TD.sel === tw) TD.sel = null;
  tdRefreshStats(); tdHudDirty();
  return true;
}
const TD_MODES = { first: '맨 앞', strong: '튼튼한 적', near: '가까운 적' };
function tdCanHit(tw, b) {
  if (b.dead || b.hide || (b.def.fly && !tw.def.air)) return false;
  const d = Math.hypot(b.x - tw.x, b.z - tw.z) / TD_CELL;
  return d <= tw.st.range && d >= tw.st.minR;
}
function tdScore(tw, b) {
  if (tw.mode === 'strong') return b.hp;
  if (tw.mode === 'near') return -Math.hypot(b.x - tw.x, b.z - tw.z);
  return b.d / b.len;
}
function tdTargets(tw, n) {
  const list = TD.bugs.filter(b => tdCanHit(tw, b));
  list.sort((a, b) => tdScore(tw, b) - tdScore(tw, a));
  return list.slice(0, n);
}
function tdHit(tw, b, dmg) {
  const st = tw.st;
  if (b.dead) return;
  if (st.giant) dmg += Math.min(b.hp * st.giant, st.dmg * 2);
  if (tdBoon('crit') && Math.random() < 0.12 * tdBoon('crit')) dmg *= 2;
  if (st.slow) { b.slow = Math.max(b.slow, st.slow * (b.def.boss ? 0.5 : 1)); b.slowT = 1.6; }
  if (st.burn) { b.burn = Math.max(b.burnT > 0 ? b.burn : 0, st.burn); b.burnT = 3; }
  if (st.poison) { b.poison = Math.max(b.poisonT > 0 ? b.poison : 0, st.poison); b.poisonT = 3; }
  if (st.freeze && b.stunCd <= 0 && Math.random() < st.freeze) { b.stun = b.def.boss ? 0.35 : 1; b.stunCd = 3; }
  tdHurt(b, dmg, st.pierce);
}
function tdFire(tw) {
  const st = tw.st, y = 1.1, color = tw.def.c;
  const first = tdTargets(tw, st.nova ? 99 : st.multi);
  if (!first.length) return false;
  if (st.nova) {
    first.forEach(b => tdHit(tw, b, st.dmg));
    tdBurst(tw.x, tw.z, st.range * TD_CELL, color, 0.35);
    return true;
  }
  const b0 = first[0];
  tw.mesh.userData.head.rotation.y = Math.atan2(b0.x - tw.x, b0.z - tw.z);
  first.forEach(b => {
    const by = b.def.fly ? 1.5 : 0.4;
    tdBeam(tw.x, y, tw.z, b.x, by, b.z, color, st.pierce ? 0.14 : 0.09);
    if (st.splash) {
      const x = b.x, z = b.z;
      TD.bugs.forEach(o => { if (!o.def.fly && Math.hypot(o.x - x, o.z - z) / TD_CELL <= st.splash) tdHit(tw, o, o === b ? st.dmg : st.dmg * 0.7); });
      tdBurst(x, z, st.splash * TD_CELL, color, 0.28);
    } else tdHit(tw, b, st.dmg);
  });
  if (st.chain) {
    const done = new Set(first);
    let from = b0, dmg = st.dmg;
    for (let k = 0; k < st.chain; k++) {
      const next = TD.bugs.find(o => !o.dead && !o.hide && !done.has(o) && Math.hypot(o.x - from.x, o.z - from.z) / TD_CELL <= 1.4);
      if (!next) break;
      dmg *= 0.75; done.add(next);
      tdBeam(from.x, 0.8, from.z, next.x, 0.8, next.z, 0xbfeaff, 0.07);
      tdHit(tw, next, dmg); from = next;
    }
  }
  return true;
}
function tdTowerStep(tw, dt) {
  tw.cd -= dt; tw.kick = Math.max(0, tw.kick - dt * 4);
  if (tw.cd > 0) return;
  if (tw.def.make) {
    if (!TD.running) { tw.cd = 0.5; return; }
    TD.sun += tw.st.make; tw.cd = 1 / tw.st.rate; tw.kick = 1;
    tdBurst(tw.x, tw.z, 0.9, 0xffe14a, 0.4); tdHudDirty();
    return;
  }
  if (tdFire(tw)) { tw.cd = 1 / tw.st.rate; tw.kick = 1; }
  else tw.cd = 0.12;
}
// ---------- 농부 기술 ----------
function tdSkill(id) {
  const s = TD_SKILLS.find(x => x.id === id);
  if (!s || !TD.on || TD.result || TD.choosing || (TD.cd[id] || 0) > 0) return false;
  const power = 1 + 0.2 * tdRes('hand'), alive = TD.bugs.filter(b => !b.dead);
  if (id === 'rain') {
    if (!alive.length) return false;
    TD.rainT = 6 * power;
    SBX.toast('🌧️ 소나기! 해충이 느려져요', '#7dd3fc');
  } else if (id === 'bomb') {
    const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) <= 4;
    let best = null, n = 0;
    alive.filter(b => !b.hide).forEach(a => { const c = alive.filter(b => near(a, b)).length + (a.def.boss ? 4 : 0); if (c > n) { n = c; best = a; } });
    if (!best) return false;
    const x = best.x, z = best.z, dmg = 90 * tdHpScale(Math.max(1, TD.wave)) * power * 0.7;
    alive.forEach(b => { if (Math.hypot(b.x - x, b.z - z) <= 4) tdHurt(b, dmg, true); });
    tdBurst(x, z, 4, 0x8a5a2a, 0.6);
  } else {
    TD.life = Math.min(TD.maxLife + 8, TD.life + Math.round(4 * power));
    const front = alive.filter(b => !b.def.boss).sort((a, b) => b.d / b.len - a.d / a.len).slice(0, 6);
    front.forEach(b => { b.d = Math.max(0, b.d - 2.5 * power); tdPlace(b); });
    SBX.toast('🪵 응급 울타리를 세웠어요', '#fde68a');
  }
  TD.cd[id] = s.cd * (1 - 0.18 * tdBoon('cool'));
  Snd.tone(320, 0.2, 'triangle', 0.08, 380); tdHudDirty();
  return true;
}
// ---------- 축복 ----------
function tdOfferBoons() {
  const pool = TD_BOONS.filter(b => tdBoon(b.id) < b.max);
  const out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  TD.choosing = out;
  tdShowBoons();
}
function tdTakeBoon(id) {
  if (!TD.choosing || !TD.choosing.some(b => b.id === id)) return false;
  TD.boons[id] = tdBoon(id) + 1;
  if (id === 'life') { TD.life += 5; TD.maxLife += 5; }
  if (id === 'sun') TD.sun += 150;
  TD.choosing = null;
  tdRefreshStats(); tdOverlay(null); tdHudDirty(); Snd.hatch();
  return true;
}
function tdWaveClear() {
  TD.running = false;
  const bonus = 22 + TD.wave * 4;
  TD.sun += bonus;
  if (!TD.endless && TD.wave >= TD.map.waves) { tdFinish(true); return; }
  SBX.toast('✅ ' + TD.wave + '웨이브 방어! ☀️ +' + bonus, '#86efac');
  TD.auto = S.td.auto ? 12 : 0;
  if (TD.wave % 3 === 0) tdOfferBoons();
  tdHudDirty();
}
function tdStep(dt) {
  if (!TD.on || TD.paused || TD.result || TD.choosing) return;
  TD_SKILLS.forEach(s => { if (TD.cd[s.id] > 0) TD.cd[s.id] -= dt; });
  if (TD.rainT > 0) TD.rainT -= dt;
  if (TD.running) {
    TD.time += dt;
    while (TD.queue.length && TD.queue[0].at <= TD.time) tdSpawn(TD.queue.shift().id, 0);
  } else if (TD.auto > 0) {
    TD.auto -= dt;
    if (TD.auto <= 0) { TD.auto = 0; tdStartWave(); }
  }
  for (let i = 0; i < TD.bugs.length; i++) if (!TD.bugs[i].dead) tdBugStep(TD.bugs[i], dt);
  TD.towers.forEach(t => tdTowerStep(t, dt));
  for (let i = TD.bugs.length - 1; i >= 0; i--) if (TD.bugs[i].dead) TD.bugs.splice(i, 1);
  if (TD.life <= 0) { TD.life = 0; tdFinish(false); return; }
  if (TD.running && !TD.queue.length && !TD.bugs.length) tdWaveClear();
}
// ---------- 시작 / 끝 ----------
function tdBegin(mi, diff, kind) {
  if (TD.on || MG.on || CH.on) { SBX.toast('지금 하던 놀이를 먼저 끝내요'); return false; }
  const daily = kind === 'daily', endless = kind === 'endless';
  let mod = null;
  if (daily) { const d = tdDaily(); mi = d.mi; diff = 0; mod = d.mod; }
  if (!TD_DIFF[diff] || !tdMapOpen(mi, diff)) return false;
  if (endless && !tdStarsOf(TD_MAPS[mi].id, 0)) return false;
  TD.view = [SBX.yaw, SBX.pitch];
  Object.assign(TD, { on: true, map: TD_MAPS[mi], mi, diff, endless, daily, mod, wave: 0, running: false, boons: {}, cd: {}, rainT: 0, speed: 1, paused: false, auto: 0, sel: null, pick: 'pea', choosing: null, result: null, kills: 0, time: 0, queue: [] });
  TD.sun = 170 + 30 * tdRes('start') + tdModV('sun', 0);
  TD.life = TD.maxLife = Math.max(1, Math.round((20 + 3 * tdRes('wall')) * tdModV('life', 1)));
  tdClearUnits(); tdBuildField(TD.map); tdSetPath(TD.map);
  S.td.runs++;
  closePanel(); tdShowHud(true); tdFitCamera(); tdHudDirty();
  SBX.banner(TD.map.e + ' ' + TD.map.n + '<br><small style="font-size:14px">빈 칸을 눌러 식물 포탑을 심고 ▶ 시작!</small>', 2600);
  return true;
}
function tdClearUnits() {
  while (tdUnits.children.length) tdUnits.remove(tdUnits.children[0]);
  TD.towers = []; TD.bugs = [];
  tdFx.forEach(f => { f.t = 0; f.m.visible = false; });
  tdRange.visible = false; tdCursor.visible = false;
}
// 이긴 별: 남은 창고 체력 비율로 1~3개
function tdStarCount() {
  const r = TD.life / TD.maxLife;
  return r >= 0.9 ? 3 : r >= 0.5 ? 2 : 1;
}
function tdRewards(win) {
  const cleared = win ? TD.wave : Math.max(0, TD.wave - 1), m = TD.map, id = m.id;
  const frac = TD.endless ? cleared / 15 : cleared / m.waves;
  let money = dayMoney(4000 * (TD.mi + 1) * (TD.mi + 1) * frac * TD_DIFF[TD.diff].rew * (1 + 0.12 * tdRes('loot')));
  let badge = Math.floor(cleared / 4);
  const loot = {}, notes = [];
  let stars = 0;
  if (TD.endless) {
    if (cleared > (S.td.endless[id] | 0)) { S.td.endless[id] = cleared; badge += 2; notes.push('♾️ 무한 방어 신기록 ' + cleared + '웨이브'); }
  } else if (win) {
    stars = tdStarCount();
    if (!TD.daily) {
      if (!S.td.stars[id]) S.td.stars[id] = TD_DIFF.map(() => 0);
      const old = S.td.stars[id][TD.diff];
      if (stars > old) {
        badge += (stars - old) * (3 + TD.diff * 2);
        S.td.stars[id][TD.diff] = stars;
        const opened = TD_TOWERS.filter(t => t.star > tdTotalStars() - (stars - old) && tdTowerOpen(t));
        opened.forEach(t => notes.push('🔓 새 포탑: ' + t.e + ' ' + t.n));
      }
      if (!old) { money *= 3; loot.gem = 1 + TD.diff; notes.push('🎉 첫 승리 보너스'); }
    }
    loot.wood = 3 + TD.mi * 2; loot.stone = 2 + TD.mi;
    badge += 2;
  }
  if (TD.daily && win && S.td.daily !== today()) {
    S.td.daily = today(); S.td.dailyN++;
    badge += 10; loot.pollen = 8; money += dayMoney(30000); notes.push('📅 오늘의 방어전 완료!');
  }
  return { money: Math.floor(money), badge, loot, notes, stars, cleared };
}
function tdFinish(win) {
  if (!TD.on || TD.result) return null;
  const r = tdRewards(win);
  r.win = win;
  S.money += r.money; S.earned += r.money; questAdd('earn', r.money);
  S.td.badge += r.badge; matGain(r.loot);
  if (win) S.td.wins++;
  TD.result = r; TD.running = false; TD.choosing = null;
  Snd[win ? 'hatch' : 'no']();
  persist(); checkAch(); tdShowResult(); tdHudDirty();
  return r;
}
function tdExit() {
  if (!TD.on) return false;
  TD.on = false; TD.result = null; TD.choosing = null; TD.sel = null;
  [SBX.yaw, SBX.pitch] = TD.view;
  tdClearUnits(); tdShowHud(false); persist(); refreshBar();
  return true;
}
function tdQuit() {
  if (!TD.on) return;
  if (TD.result || !TD.wave) { tdExit(); return; }
  tdFinish(false);
}
/* ============================================================
   🛡️ 정원 수호전 (5) 전투 화면: 상태 줄 · 포탑 고르기 · 포탑 카드 · 기술 · 결과
   ============================================================ */
const TDUI = { root: null, dirty: true, t: 0, cardKey: '' };
function tdHudDirty() { TDUI.dirty = true; }
function tdBtn(label, cls, style, fn) {
  const b = el('button', { className: 'btn ' + cls, style: 'padding:8px 10px;font-size:13px;pointer-events:auto;' + style }, label);
  b.onclick = fn;
  return b;
}
function tdMakeHud() {
  const root = el('div', { style: 'position:fixed;inset:0;z-index:12;display:none;pointer-events:none' });
  const top = el('div', { style: 'position:absolute;left:6px;right:6px;top:6px;display:flex;gap:5px;flex-wrap:wrap;align-items:center' });
  TDUI.info = el('div', { style: 'background:#0f172ae6;border-radius:12px;padding:8px 10px;font-weight:900;font-size:14px;white-space:nowrap' }, '');
  TDUI.go = tdBtn('▶ 시작', 'g', '', () => tdStartWave());
  TDUI.speed = tdBtn('×1', '', '', () => { TD.speed = TD.speed % 3 + 1; tdHudDirty(); });
  TDUI.pause = tdBtn('⏸', '', 'background:#475569', () => { TD.paused = !TD.paused; tdHudDirty(); });
  TDUI.auto = tdBtn('', '', 'background:#334155', () => { S.td.auto = !S.td.auto; if (!S.td.auto) TD.auto = 0; else if (!TD.running && TD.wave) TD.auto = 12; tdHudDirty(); });
  TDUI.quit = tdBtn('나가기', 'r', 'margin-left:auto', () => {
    if (TD.result || !TD.wave || confirm('전투를 그만둘까요? 막아 낸 웨이브만큼 보상을 받아요.')) tdQuit();
  });
  top.append(TDUI.info, TDUI.go, TDUI.speed, TDUI.pause, TDUI.auto, TDUI.quit);
  TDUI.next = el('div', { style: 'position:absolute;left:6px;top:100%;margin-top:4px;background:#0f172ab8;border-radius:9px;padding:3px 8px;font-size:12px;white-space:nowrap' }, '');
  top.appendChild(TDUI.next);
  TDUI.bar = el('div', { style: 'position:absolute;left:0;right:0;bottom:calc(6px + env(safe-area-inset-bottom));display:flex;gap:5px;overflow-x:auto;padding:0 6px;pointer-events:auto;touch-action:pan-x' });
  TDUI.skills = el('div', { style: 'position:absolute;right:6px;bottom:calc(82px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:5px' });
  TD_SKILLS.forEach(s => { const b = tdBtn('', 'o', 'min-width:62px', () => { if (!tdSkill(s.id)) SBX.toast(s.n + ': ' + s.desc); }); b.dataset.sk = s.id; TDUI.skills.appendChild(b); });
  TDUI.card = el('div', { style: 'position:absolute;left:6px;bottom:calc(82px + env(safe-area-inset-bottom));width:min(300px,72vw);max-height:46vh;overflow:auto;background:#111a33f2;border:2px solid #ffffff33;border-radius:14px;padding:9px;font-size:12px;display:none;pointer-events:auto;touch-action:pan-y' });
  TDUI.over = el('div', { style: 'position:absolute;inset:0;background:#000b;display:none;align-items:center;justify-content:center;pointer-events:auto' });
  root.append(top, TDUI.bar, TDUI.skills, TDUI.card, TDUI.over);
  document.body.appendChild(root);
  TDUI.root = root;
  TD_TOWERS.forEach(t => {
    const b = tdBtn('', '', 'min-width:66px;flex:0 0 auto;line-height:1.25', () => {
      if (!tdTowerOpen(t)) return SBX.toast('⭐ 별 ' + t.star + '개를 모으면 열려요');
      TD.pick = t.id; TD.sel = null;
      SBX.toast(t.e + ' ' + t.n + ' — ' + t.desc);
      tdHudDirty();
    });
    b.dataset.tw = t.id; TDUI.bar.appendChild(b);
  });
}
function tdShowHud(on) {
  if (!TDUI.root) tdMakeHud();
  TDUI.root.style.display = on ? 'block' : 'none';
  TDUI.over.style.display = 'none'; TDUI.card.style.display = 'none'; TDUI.cardKey = '';
  ['hud', 'joy'].forEach(id => { const n = document.getElementById(id); if (n) n.style.visibility = on ? 'hidden' : ''; });
  if (MG.hud && on) MG.hud.style.display = 'none';
}
function tdOverlay(html) {
  if (!TDUI.root) return null;
  TDUI.over.style.display = html ? 'flex' : 'none';
  TDUI.over.innerHTML = html ? '<div style="background:#111a33;border:3px solid #ffffff33;border-radius:18px;padding:16px;width:min(94vw,460px);max-height:86vh;overflow:auto;text-align:center;touch-action:pan-y">' + html + '</div>' : '';
  return TDUI.over;
}
function tdShowBoons() {
  const o = tdOverlay('<h3 style="margin:0 0 8px">✨ 축복을 하나 골라요</h3>' + TD.choosing.map(b =>
    '<button class="btn" data-bo="' + b.id + '" style="display:block;width:100%;margin:7px 0;text-align:left">' + b.e + ' ' + b.n + ' <small>(' + (tdBoon(b.id) + 1) + '단계)</small><br><small style="opacity:.85">' + b.desc + '</small></button>').join(''));
  if (o) o.querySelectorAll('[data-bo]').forEach(n => { n.onclick = () => tdTakeBoon(n.dataset.bo); });
}
function tdShowResult() {
  const r = TD.result;
  const title = r.win ? '🏆 방어 성공! ' + '⭐'.repeat(r.stars) : TD.endless ? '♾️ 무한 방어 종료' : '🐛 창고가 털렸어요…';
  let h = '<h3 style="margin:0 0 8px">' + title + '</h3><div style="font-size:14px;line-height:1.8">막아 낸 웨이브 ' + r.cleared + ' · 잡은 해충 ' + TD.kills + '<br>💰 ' + SBX.fmt(r.money) + ' · 🎖️ 방어 휘장 ' + r.badge;
  if (Object.keys(r.loot).length) h += '<br>' + matText(r.loot);
  h += r.notes.map(n => '<br>' + n).join('') + '</div>';
  if (!r.win && !TD.endless) h += '<div style="font-size:12px;opacity:.75;margin-top:6px">💡 날벌레에는 대공 포탑, 갑옷에는 선인장·독버섯, 긴 싸움에는 해바라기가 좋아요.</div>';
  h += '<div style="display:flex;gap:8px;justify-content:center;margin-top:12px"><button class="btn g" data-tr="again">다시 도전</button><button class="btn" data-tr="menu">작전 지도</button><button class="btn r" data-tr="out">정원으로</button></div>';
  const o = tdOverlay(h);
  if (!o) return;
  const mi = TD.mi, diff = TD.diff, kind = TD.daily ? 'daily' : TD.endless ? 'endless' : '';
  o.querySelectorAll('[data-tr]').forEach(n => {
    n.onclick = () => { const a = n.dataset.tr; tdExit(); if (a === 'again') tdBegin(mi, diff, kind); else if (a === 'menu') openPanel('defense'); };
  });
}
function tdCardHtml() {
  const tw = TD.sel, st = tw.st, d = tw.def;
  const name = tw.br >= 0 ? d.br[tw.br].n : d.n;
  let h = '<div style="display:flex;justify-content:space-between"><b>' + d.e + ' ' + name + ' Lv.' + tw.lv + '</b><button class="btn r" data-tc="close" style="padding:1px 8px;font-size:12px">✕</button></div>';
  if (d.make) h += '<div>☀️ ' + st.make + ' / ' + (1 / st.rate).toFixed(1) + '초' + (st.aura ? ' · 응원 +' + Math.round(st.aura * 100) + '%' : '') + '</div>';
  else h += '<div>⚔️ ' + Math.round(st.dmg) + ' · 초당 ' + st.rate.toFixed(2) + '발 · 사거리 ' + st.range.toFixed(1) + (d.air ? ' · 대공' : ' · 땅만') + (st.burn ? ' · 화상 ' + Math.round(st.burn) : '') + (st.poison ? ' · 독 ' + Math.round(st.poison) : '') + '</div>';
  if (tw.rich) h += '<div style="color:#fde047">🟫 비옥토 +25%</div>';
  const m = tdMastery(d);
  if (m) h += '<div style="color:#86efac">📗 ' + (CMAP[d.crop] ? CMAP[d.crop].n : '') + ' 숙련 +' + Math.round(m * 100) + '%</div>';
  if (tw.lv < 3) h += '<button class="btn g" data-tc="up" style="width:100%;margin-top:6px;font-size:13px">⬆️ 강화 ☀️' + tdUpCost(tw) + '</button>';
  else if (tw.lv === 3) h += d.br.map((b, i) => '<button class="btn o" data-tc="b' + i + '" style="width:100%;margin-top:5px;font-size:12px;text-align:left">' + b.n + ' ☀️' + tdUpCost(tw) + '<br><small>' + b.desc + '</small></button>').join('');
  else h += '<div style="margin-top:4px">✅ 최종 진화</div>';
  h += '<div style="display:flex;gap:5px;margin-top:6px">' + (d.make ? '' : '<button class="btn" data-tc="mode" style="flex:1;padding:6px;font-size:12px">🎯 ' + TD_MODES[tw.mode] + '</button>') + '<button class="btn r" data-tc="sell" style="flex:1;padding:6px;font-size:12px">뽑기 +☀️' + tdSellValue(tw) + '</button></div>';
  return h;
}
function tdCardAction(a) {
  const tw = TD.sel;
  if (!tw) return;
  if (a === 'close') TD.sel = null;
  else if (a === 'up') tdUpgrade(tw);
  else if (a === 'b0' || a === 'b1') tdUpgrade(tw, a === 'b0' ? 0 : 1);
  else if (a === 'sell') tdRemove(tw);
  else if (a === 'mode') { const k = Object.keys(TD_MODES); tw.mode = k[(k.indexOf(tw.mode) + 1) % k.length]; }
  tdHudDirty();
}
function tdNextText() {
  if (!TD.endless && TD.wave >= TD.map.waves) return '마지막 웨이브!';
  const w = TD.running ? TD.wave : TD.wave + 1;
  return (TD.running ? '지금: ' : '다음: ') + tdWavePlan(w).map(g => TD_BUGS[g.id].e + (TD_BUGS[g.id].fly ? '✈' : '') + '×' + g.n).join(' ') + (TD.mod ? ' · ' + TD.mod.e + TD.mod.n : '');
}
// 카드가 고른 포탑을 가리지 않도록 화면 반대쪽에 붙여요
function tdCardSide(tw) {
  tdV.set(tw.x, 0.5, tw.z).project(tdCam);
  const st = TDUI.card.style, right = tdV.x < 0, high = innerHeight > innerWidth && tdV.y < 0;
  st.left = right ? 'auto' : '6px'; st.right = right ? '82px' : 'auto';
  st.top = high ? '112px' : 'auto'; st.bottom = high ? 'auto' : 'calc(82px + env(safe-area-inset-bottom))';
}
// 값이 바뀌었을 때만 글자를 다시 써요 (버튼 자체는 다시 만들지 않아요)
function tdHudRefresh() {
  if (!TDUI.root || !TD.on) return;
  TDUI.dirty = false;
  TDUI.info.textContent = '❤️' + TD.life + '  ☀️' + Math.floor(TD.sun) + '  🌊' + TD.wave + (TD.endless ? '' : '/' + TD.map.waves);
  TDUI.go.disabled = TD.running || !!TD.result;
  TDUI.go.textContent = TD.running ? '전투 중' : TD.auto > 0 ? '▶ 바로 (' + Math.ceil(TD.auto) + ')' : '▶ 시작';
  TDUI.speed.textContent = '×' + TD.speed;
  TDUI.pause.textContent = TD.paused ? '▶️' : '⏸';
  TDUI.auto.textContent = S.td.auto ? '자동 켬' : '자동 끔';
  TDUI.next.textContent = tdNextText();
  Array.from(TDUI.bar.children).forEach(b => {
    const t = TDT[b.dataset.tw], open = tdTowerOpen(t), cost = tdPrice(t.cost);
    b.innerHTML = '<span style="font-size:20px">' + (open ? t.e : '🔒') + '</span><br><small>' + (open ? '☀️' + cost : '⭐' + t.star) + '</small>';
    b.style.background = TD.pick === t.id ? '#16a34a' : '#334155';
    b.style.opacity = open && TD.sun >= cost ? 1 : 0.55;
  });
  Array.from(TDUI.skills.children).forEach(b => {
    const s = TD_SKILLS.find(x => x.id === b.dataset.sk), cd = TD.cd[s.id] || 0;
    b.textContent = s.e + ' ' + (cd > 0 ? Math.ceil(cd) + 's' : s.n);
    b.style.opacity = cd > 0 ? 0.45 : 1;
  });
  const tw = TD.sel;
  TDUI.card.style.display = tw ? 'block' : 'none';
  const key = tw ? [tw.c, tw.r, tw.lv, tw.mode, tdUpCost(tw), tdSellValue(tw), Math.round(tw.st.dmg), tw.st.rate.toFixed(2)].join() : '';
  if (tw && key !== TDUI.cardKey) {
    TDUI.card.innerHTML = tdCardHtml();
    TDUI.card.querySelectorAll('[data-tc]').forEach(n => { n.onclick = () => tdCardAction(n.dataset.tc); });
  }
  TDUI.cardKey = key;
  tdRange.visible = !!(tw && tw.st.range);
  tdCursor.visible = !!tw;
  if (tw) {
    tdCardSide(tw);
    tdCursor.position.set(tw.x, 0.04, tw.z);
    if (tw.st.range) { tdRange.position.set(tw.x, 0.08, tw.z); tdRange.scale.setScalar(tw.st.range * TD_CELL); }
  }
}
// 전장 탭: 포탑이 있으면 카드를 열고, 빈 칸이면 고른 포탑을 심어요
function tdTapCell(c, r) {
  if (!TD.on || TD.result || TD.choosing) return;
  const tw = tdTowerAt(c, r);
  if (tw) TD.sel = tw;
  else if (TD.sel) TD.sel = null;
  else {
    const tile = tdTileAt(c, r);
    if (!tile) return;
    if (tile.userData.kind === 'path') SBX.toast('길 위에는 심을 수 없어요');
    else if (tile.userData.kind === 'rock') SBX.toast('바위가 있어요');
    else if (TD.pick) tdBuild(TD.pick, c, r);
  }
  tdHudDirty();
}
const tdRay = new T.Raycaster(), tdPt = new T.Vector2();
let tdDown = null;
$('cv').addEventListener('pointerdown', e => { tdDown = TD.on ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; });
$('cv').addEventListener('pointerup', e => {
  const d = tdDown; tdDown = null;
  if (!d || !TD.on || UI.cur) return;
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14 || performance.now() - d.t > 600) return;
  tdPt.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  tdCam.updateMatrixWorld();
  tdRay.setFromCamera(tdPt, tdCam);
  const hit = tdRay.intersectObjects(tdTileMeshes, false)[0];
  if (hit) tdTapCell(hit.object.userData.c, hit.object.userData.r);
});
// 전투 중에는 정원 쪽 탭 동작(밭 · 줍기 · 두더지)을 모두 막아요
TAP_HOOKS.unshift(() => TD.on);
function tdFrame(dt) {
  for (let k = 0; k < TD.speed; k++) tdStep(dt);
  if (!TD.on) return;
  if (!TD.paused) tdFxStep(dt * TD.speed);
  TD.bugs.forEach(tdBugView);
  TD.towers.forEach(t => { t.mesh.userData.head.scale.setScalar(1 + t.kick * 0.18); });
  TDUI.t -= dt;
  if (TDUI.dirty || TDUI.t <= 0) { TDUI.t = 0.25; tdHudRefresh(); }
  renderer.render(tdScene, tdCam);
}
// 전투 중에는 정원은 계속 자라지만 화면과 조작은 전장이 맡아요
const _gardenStep = gameStep;
gameStep = function (dt) {
  if (!TD.on) return _gardenStep(dt);
  updateGrowth(dt);
  saveT += dt;
  if (saveT > 30) { saveT = 0; ensureStock(); persist(); }
  tdFrame(dt);
};
/* ============================================================
   🛡️ 정원 수호전 (6) 작전 지도 · 오늘의 방어전 · 연구 · 해충 도감 · 업적
   ============================================================ */
let tdTab = 'map', tdDiffSel = 0;
const TD_TABS = [['map', '🗺️ 전장'], ['res', '🔬 연구'], ['tower', '🌱 포탑'], ['dex', '🐛 해충 도감']];
function tdMapHtml() {
  const day = tdDaily();
  let h = xpRow('📅 <b>오늘의 방어전</b> · ' + TD_MAPS[day.mi].e + ' ' + TD_MAPS[day.mi].n + '<br><small>' + day.mod.e + ' ' + day.mod.n + ': ' + day.mod.desc + '<br>첫 승리 보상 🎖️10 · 🌼8 · 💰 ' + SBX.fmt(dayMoney(30000)) + '</small>',
    day.done ? '✅ 완료<br>' + xpBtn('tdd', 1, '다시', false) : xpBtn('tdd', 1, '▶ 도전', false, 'o'));
  h += '<div style="display:flex;gap:5px;margin:8px 0">' + TD_DIFF.map((d, i) => '<button class="btn" data-tdf="' + i + '" style="flex:1;padding:7px;font-size:13px;background:' + (tdDiffSel === i ? d.c : '#334155') + '">' + d.n + '</button>').join('') + '</div>';
  h += TD_MAPS.map((m, i) => {
    const open = tdMapOpen(i, tdDiffSel), got = tdStarsOf(m.id, tdDiffSel), best = S.td.endless[m.id] | 0;
    const lock = tdMapOpen(i, 0) ? TD_DIFF[Math.max(0, tdDiffSel - 1)].n + ' 난이도를 먼저 이겨요' : '앞 전장을 이기면 열려요';
    const left = m.e + ' <b>' + m.n + '</b> ' + '★'.repeat(got) + '☆'.repeat(3 - got) + '<br><small>' + m.waves + '웨이브 · ' + (open ? m.tip : lock) + (best ? '<br>♾️ 무한 최고 ' + best + '웨이브' : '') + '</small>';
    const right = open ? xpBtn('tdgo', i, '▶ 출전', false, 'g') + (tdStarsOf(m.id, 0) ? ' ' + xpBtn('tde', i, '♾️', false) : '') : '🔒';
    return xpRow(left, right);
  }).join('');
  return h;
}
function tdResHtml() {
  return xpNote('방어 휘장 🎖️ <b>' + S.td.badge + '</b> · 휘장은 새 별, 막아 낸 웨이브, 오늘의 방어전으로 얻어요') + TD_RESEARCH.map(r => {
    const lv = tdRes(r.id);
    return xpRow(r.e + ' <b>' + r.n + '</b> ' + lv + '/' + r.max + '<br><small>' + r.desc + ' (단계마다)</small>', lv < r.max ? xpBtn('tdr', r.id, '🎖️ ' + tdResCost(r), S.td.badge < tdResCost(r), 'o') : '완료');
  }).join('');
}
function tdTowerHtml() {
  return xpNote('모은 별 ⭐ ' + tdTotalStars() + ' · 짝 작물을 많이 수확해 숙련도를 올리면 포탑이 강해져요') + TD_TOWERS.map(t => {
    const open = tdTowerOpen(t), m = tdMastery(t), c = CMAP[t.crop];
    return xpRow((open ? t.e : '🔒') + ' <b>' + t.n + '</b><br><small>' + t.desc + (t.make ? '' : t.air ? ' · 대공 가능' : ' · 땅만') + '<br>진화: ' + t.br.map(b => b.n).join(' / ') + '<br>📗 ' + (c ? c.e + ' ' + c.n : '') + ' 숙련 +' + Math.round(m * 100) + '%</small>',
      open ? '☀️' + t.cost + '<br><small>' + (S.td.built[t.id] | 0) + '번 심음</small>' : '⭐' + t.star + ' 필요');
  }).join('');
}
function tdDexHtml() {
  const ids = Object.keys(TD_BUGS), known = ids.filter(id => S.td.seen[id] !== undefined).length;
  return xpNote('발견 ' + known + ' / ' + ids.length + ' · 잡은 해충 ' + S.td.kills + ' · 대장 ' + S.td.boss) + ids.map(id => {
    const d = TD_BUGS[id], n = S.td.seen[id];
    if (n === undefined) return xpRow('❔ <b>???</b><br><small>전장에서 만나면 기록돼요</small>', '');
    return xpRow(d.e + ' <b>' + d.n + '</b>' + (d.fly ? ' ✈' : '') + '<br><small>' + d.desc + '<br>기본 체력 ' + d.hp + ' · 속도 ' + d.spd + ' · 갑옷 ' + d.armor + '</small>', '처치 ' + (n | 0));
  }).join('');
}
PANEL_EXT.defense = function () {
  if (TD.on) return;
  let h = xpNote('⭐ ' + tdTotalStars() + ' / ' + TD_MAPS.length * TD_DIFF.length * 3 + ' · 🎖️ ' + S.td.badge + ' · 승리 ' + S.td.wins + ' / 출전 ' + S.td.runs);
  h += '<div style="display:flex;gap:4px;margin-bottom:8px;flex-wrap:wrap">' + TD_TABS.map(t => '<button class="btn ' + (tdTab === t[0] ? 'g' : '') + '" data-tdt="' + t[0] + '" style="padding:6px 9px;font-size:12px">' + t[1] + '</button>').join('') + '</div>';
  h += tdTab === 'res' ? tdResHtml() : tdTab === 'tower' ? tdTowerHtml() : tdTab === 'dex' ? tdDexHtml() : tdMapHtml();
  xpPanel('defense', '🛡️ 정원 수호전', h);
  xpOn('tdt', 'defense', v => { tdTab = v; UI.box.scrollTop = 0; });
  xpOn('tdf', 'defense', v => { tdDiffSel = +v; });
  xpOn('tdgo', 'defense', i => tdBegin(+i, tdDiffSel));
  xpOn('tde', 'defense', i => tdBegin(+i, tdDiffSel && tdMapOpen(+i, tdDiffSel) ? tdDiffSel : 0, 'endless'));
  xpOn('tdd', 'defense', () => tdBegin(0, 0, 'daily'));
  xpOn('tdr', 'defense', tdResearch);
};
HUB.unshift(['defense', '🛡️', '정원 수호전', '해충 방어전']);
HUB_DOTS.defense = () => !tdDaily().done || TD_RESEARCH.some(r => tdRes(r.id) < r.max && S.td.badge >= tdResCost(r));
ACHS.push(
  { id: 'td1', t: '정원 수호전 첫 승리', test: s => !!(s.td && s.td.wins >= 1), r: 50000 },
  { id: 'tdk', t: '수호전에서 해충 1,000마리 잡기', test: s => !!(s.td && s.td.kills >= 1000), r: 3000000 },
  { id: 'tdb', t: '대장 해충 25마리 잡기', test: s => !!(s.td && s.td.boss >= 25), r: 20000000 },
  { id: 'tdm', t: '모든 전장에서 보통 승리', test: s => !!(s.td && TD_MAPS.every(m => s.td.stars[m.id] && s.td.stars[m.id][0] > 0)), r: 8e7 },
  { id: 'tdd7', t: '오늘의 방어전 7번 완료', test: s => !!(s.td && s.td.dailyN >= 7), r: 1e7 }
);
HELP2.push(['🛡️ 정원 수호전', '메뉴 → 정원 수호전. 빈 칸에 식물 포탑을 심고 해충이 창고에 닿기 전에 막아요. 해바라기로 햇살을 늘리고, 3웨이브마다 축복을 골라요. 별을 모으면 새 포탑이 열려요.']);
// 테스트 창구에 수호전 함수를 더해요
Object.assign(window.__gardenTest, {
  TD, TD_MAPS, TD_TOWERS, TD_BUGS, TD_BOONS, TDUI, tdBegin, tdBuild, tdUpgrade, tdRemove, tdStartWave, tdStep, tdSkill, tdTakeBoon, tdOfferBoons,
  tdFinish, tdExit, tdSpawn, tdResearch, tdDaily, tdMapOpen, tdTapCell, tdPathCells, tdWavePlan, tdHudRefresh, tdCam, tdX, tdZ, openPanel
});
/* ============================================================
   🛡️ 정원 수호전 (7) 출전 도시락 · 전장 임무
   - 도시락: 가방의 가장 비싼 작물 하나를 먹고 나가면 그 전투에서 힘이 나요
   - 임무: 전장마다 특별한 조건으로 이기면 휘장을 한 번 더 받아요
   ============================================================ */
const TD_LUNCH = [
  { id: 'none', e: '🚫', n: '도시락 없음', desc: '가방을 그대로 둬요' },
  { id: 'sun', e: '🥪', n: '든든한 샌드위치', desc: '시작 햇살 +120', run: () => { TD.sun += 120; } },
  { id: 'life', e: '🍲', n: '따끈한 수프', desc: '창고 체력 +6', run: () => { TD.life += 6; TD.maxLife += 6; } },
  { id: 'power', e: '🍱', n: '힘나는 도시락', desc: '시작부터 기름진 흙 1단계', run: () => { TD.boons.dmg = 1; } }
];
const TD_MISSIONS = [
  { id: 'calm', e: '🧘', t: '농부 기술을 한 번도 쓰지 않고 승리', ok: u => !u.skills },
  { id: 'few', e: '✌️', t: '포탑 종류를 3가지 이하로 승리', ok: u => Object.keys(u.types).length <= 3 },
  { id: 'keep', e: '🌳', t: '포탑을 하나도 뽑지 않고 승리', ok: u => !u.sold },
  { id: 'nosun', e: '🌑', t: '해바라기 없이 승리', ok: u => !u.types.sun },
  { id: 'evo', e: '🦚', t: '최종 진화 포탑 3개를 세우고 승리', ok: () => TD.towers.filter(t => t.lv === 4).length >= 3 },
  { id: 'full', e: '❤️', t: '창고 체력을 하나도 잃지 않고 승리', ok: () => TD.life >= TD.maxLife }
];
const tdMissionOf = mi => TD_MISSIONS[mi % TD_MISSIONS.length];
let tdLunchSel = 'none';
let tdUse = { skills: 0, sold: 0, types: {} };
extendDefault({ tdm: {} });
SAVE_FIX.push(s => { s.tdm = xpObj(s.tdm); });
// 도시락은 작물(요리·물고기 제외) 하나가 필요해요. 없으면 그냥 출전해요
function tdEatLunch() {
  const l = TD_LUNCH.find(x => x.id === tdLunchSel);
  if (!l || !l.run) return null;
  const i = bagFind(isCropItem, true);
  if (i < 0) { SBX.toast('🧺 가방에 작물이 없어 도시락 없이 나가요'); return null; }
  const f = bagTake(i);
  l.run();
  SBX.toast(l.e + ' ' + f.n + '(으)로 ' + l.n + '!', '#fde047');
  return l.id;
}
const _tdBegin = tdBegin;
tdBegin = function (mi, diff, kind) {
  if (!_tdBegin(mi, diff, kind)) return false;
  tdUse = { skills: 0, sold: 0, types: {} };
  tdEatLunch(); persist(); tdHudDirty();
  return true;
};
const _tdBuild = tdBuild;
tdBuild = function (id, c, r) {
  const tw = _tdBuild(id, c, r);
  if (tw) tdUse.types[id] = 1;
  return tw;
};
const _tdSkill = tdSkill;
tdSkill = function (id) {
  const ok = _tdSkill(id);
  if (ok) tdUse.skills++;
  return ok;
};
const _tdRemove = tdRemove;
tdRemove = function (tw) {
  const ok = _tdRemove(tw);
  if (ok) tdUse.sold++;
  return ok;
};
const _tdRewards = tdRewards;
tdRewards = function (win) {
  const r = _tdRewards(win);
  if (!win || TD.endless || TD.daily) return r;
  const ms = tdMissionOf(TD.mi), key = TD.map.id + ':' + TD.diff;
  if (!S.tdm[key] && ms.ok(tdUse)) {
    S.tdm[key] = 1;
    r.badge += 5 + TD.diff * 4;
    r.loot.pollen = (r.loot.pollen || 0) + 4 + TD.diff * 3;
    r.notes.push(ms.e + ' 전장 임무 달성: ' + ms.t);
  }
  return r;
};
const _tdMapHtml = tdMapHtml;
tdMapHtml = function () {
  let h = '<b>🍱 출전 도시락</b> <small style="opacity:.75">가장 비싼 작물 1개를 써요</small><div style="display:flex;gap:4px;flex-wrap:wrap;margin:5px 0 8px">' + TD_LUNCH.map(l => '<button class="btn ' + (tdLunchSel === l.id ? 'g' : '') + '" data-tdl="' + l.id + '" style="padding:6px 8px;font-size:12px">' + l.e + ' ' + l.n + '</button>').join('') + '</div>';
  h += xpNote(TD_LUNCH.find(l => l.id === tdLunchSel).desc);
  h += _tdMapHtml();
  h += '<b>📋 전장 임무</b> <small>(' + TD_DIFF[tdDiffSel].n + ')</small>' + TD_MAPS.map((m, i) => {
    const ms = tdMissionOf(i), done = S.tdm[m.id + ':' + tdDiffSel];
    return xpRow(m.e + ' ' + ms.e + ' <small>' + ms.t + '</small>', done ? '✅' : '🎖️ ' + (5 + tdDiffSel * 4));
  }).join('');
  return h;
};
const _tdPanel = PANEL_EXT.defense;
PANEL_EXT.defense = function () {
  _tdPanel();
  if (!TD.on) xpOn('tdl', 'defense', v => { tdLunchSel = v; });
};
ACHS.push({ id: 'tdms', t: '전장 임무 6개 달성', test: s => Object.keys(s.tdm || {}).length >= 6, r: 4e7 });
Object.assign(window.__gardenTest, { TD_LUNCH, TD_MISSIONS, tdLunch: v => { tdLunchSel = v; }, tdUse: () => tdUse, tdBegin, tdBuild, tdSkill, tdRemove });

/* ============================================================
   🕳️ 뿌리 동굴 (1) 저장 · 층 만들기 · 파기 규칙
   - 도시락(작물 1개)과 등불 기름 1칸으로 들어가요. 기름은 8분마다 1칸 차요
   - 밝힌 칸과 맞닿은 칸만 팔 수 있어요. 숫자는 둘레 8칸에 숨은 생물 수예요
   - 스스로 올라오면 짐을 모두, 기력이 다하면 재료를 절반만 가져와요
   ============================================================ */
const GDATA = window.GARDEN_DATA;
const RC_N = 6, RC_OIL_MAX = 5, RC_OIL_MS = 8 * 60 * 1000;
const RC_KINDS = ['empty', 'find', 'foe', 'chest', 'spring', 'relic', 'event', 'stairs', 'guard'];
const RC_FIND_ICON = { wood: '🪵', stone: '🪨', pollen: '🌼', gem: '🔮' };
const RC_BLANK = () => ({
  oil: RC_OIL_MAX, oilAt: 0, run: null, best: 0, glow: 0, gear: {}, items: { flare: 1, compass: 1, snack: 1 },
  relics: {}, seen: {}, guards: {}, runs: 0, dug: 0, chests: 0, safe: 0
});
extendDefault({ cave: RC_BLANK() });
// 저장된 탐험이 하나라도 어긋나 있으면 버려요 (잘못된 칸 때문에 화면이 멈추지 않게)
function rcValidRun(r) {
  if (!r || typeof r !== 'object' || !Array.isArray(r.cells) || r.cells.length !== RC_N * RC_N) return false;
  if (!(r.floor >= 1) || !(r.st > 0) || !(r.max > 0) || !r.haul || typeof r.haul !== 'object') return false;
  return r.cells.every(c => c && RC_KINDS.includes(c.k) && (c.k !== 'foe' || GDATA.FOES[c.v]) && (c.k !== 'find' || MAT_MAP[c.v]) &&
    (c.k !== 'event' || GDATA.EVENTS.some(e => e.id === c.v)));
}
SAVE_FIX.push(s => {
  const c = Object.assign(RC_BLANK(), xpObj(s.cave));
  ['gear', 'items', 'relics', 'seen', 'guards'].forEach(k => { c[k] = xpObj(c[k]); });
  ['best', 'glow', 'runs', 'dug', 'chests', 'safe', 'oilAt'].forEach(k => { c[k] = xpInt(c[k]); });
  c.oil = c.oil === undefined ? RC_OIL_MAX : Math.min(RC_OIL_MAX, xpInt(c.oil));
  GDATA.GEARS.forEach(g => { c.gear[g.id] = Math.min(g.max, xpInt(c.gear[g.id])); });
  GDATA.ITEMS.forEach(i => { c.items[i.id] = Math.min(99, xpInt(c.items[i.id])); });
  if (!rcValidRun(c.run)) c.run = null;
  else {
    c.run.web = xpInt(c.run.web);
    if (!Array.isArray(c.run.log)) c.run.log = [];
    ['wood', 'stone', 'pollen', 'gem', 'glow', 'money'].forEach(k => { c.run.haul[k] = xpInt(c.run.haul[k]); });
  }
  s.cave = c;
});
const rcZoneIndex = floor => Math.min(GDATA.ZONES.length - 1, Math.floor((floor - 1) / 4));
const rcZone = floor => GDATA.ZONES[rcZoneIndex(floor)];
const rcIsGuardFloor = floor => floor % 4 === 0;
const rcGear = id => S.cave.gear[id] | 0;
const rcZoneDone = z => z.relics.every(r => S.cave.relics[r[0]]);
// 지층의 유물을 다 모으면 그 보너스가 계속 적용돼요
function rcBuff(kind) { return GDATA.ZONES.reduce((a, z) => a + (z.buff === kind && rcZoneDone(z) ? 1 : 0), 0); }
GROW_MULS.push(() => 1 + 0.03 * rcBuff('grow'));
SELL_MULS.push(() => 1 + 0.03 * rcBuff('sell'));
function rcOilSync(now) {
  const c = S.cave;
  now = now || Date.now();
  if (c.oil >= RC_OIL_MAX) { c.oilAt = 0; return; }
  if (!c.oilAt || c.oilAt > now) c.oilAt = now;
  const gain = Math.floor((now - c.oilAt) / RC_OIL_MS);
  if (gain <= 0) return;
  c.oil = Math.min(RC_OIL_MAX, c.oil + gain);
  c.oilAt = c.oil >= RC_OIL_MAX ? 0 : c.oilAt + gain * RC_OIL_MS;
}
const rcMaxStamina = hearty => Math.round((26 + rcGear('pack') * 4 + rcBuff('stamina') * 4) * (hearty ? 1.25 : 1));
// 출발 가능한 층: 1층과, 지킴이를 물리친 지층의 다음 입구
function rcStartFloors() {
  const out = [1];
  for (let z = 1; z < GDATA.ZONES.length; z++) if (S.cave.guards[GDATA.ZONES[z - 1].id]) out.push(GDATA.ZONES[z].from);
  return out;
}
const rcSides = i => GDATA.sides(i, RC_N);
const rcRing = i => rcSides(i).concat(GDATA.diags(i, RC_N));
function rcWeighted(table) {
  const list = Object.keys(table).filter(k => table[k] > 0).map(k => [k, table[k]]);
  return wpick(list);
}
// 한 층을 새로 만들어요. 시작 칸 둘레에는 생물이 없고, 계단은 되도록 먼 곳에 둬요
function rcMakeFloor(floor) {
  const zone = rcZone(floor), total = RC_N * RC_N;
  const start = Math.floor(Math.random() * total);
  const dist = i => Math.abs(i % RC_N - start % RC_N) + Math.abs(Math.floor(i / RC_N) - Math.floor(start / RC_N));
  const cells = [];
  for (let i = 0; i < total; i++) cells.push({ k: 'empty', v: '', o: false, rock: Math.random() < zone.rock, done: false, peek: false });
  const free = cells.map((c, i) => i).filter(i => i !== start);
  const take = test => {
    const pool = free.filter(test || (() => true));
    if (!pool.length) return -1;
    const i = pool[Math.floor(Math.random() * pool.length)];
    free.splice(free.indexOf(i), 1);
    return i;
  };
  const put = (i, k, v) => { if (i >= 0) { cells[i].k = k; cells[i].v = v || ''; } };
  const farthest = Math.max(...free.map(dist));
  const exit = take(i => dist(i) >= farthest - 2);
  if (rcIsGuardFloor(floor)) {
    put(exit, 'guard', zone.id);
    cells[exit].hp = zone.guard.hp;
  } else put(exit, 'stairs');
  const foes = 4 + Math.min(4, Math.floor(floor / 4));
  for (let k = 0; k < foes; k++) put(take(i => dist(i) > 1), 'foe', pick(zone.foes));
  const finds = 8 + Math.floor(Math.random() * 3);
  for (let k = 0; k < finds; k++) put(take(), 'find', rcWeighted(zone.loot));
  if (Math.random() < 0.75) put(take(i => dist(i) > 1), 'chest');
  if (Math.random() < 0.6) put(take(), 'spring');
  if (Math.random() < 0.7) put(take(i => dist(i) > 1), 'event', pick(GDATA.EVENTS).id);
  if (zone.relics.some(r => !S.cave.relics[r[0]]) && Math.random() < 0.45) put(take(i => dist(i) > 2), 'relic');
  cells[start].o = true; cells[start].rock = false; cells[start].done = true;
  if (rcGear('lamp') > 0) {
    const near = rcGear('lamp') > 1 ? rcRing(start) : rcSides(start);
    near.forEach(i => { cells[i].peek = true; });
  }
  return cells;
}
// 아직 쫓지 않은 생물·지킴이 칸은 길을 막아요
const rcBlocks = c => (c.k === 'foe' || c.k === 'guard') && !c.done;
function rcCanDig(i) {
  const run = S.cave.run;
  if (!run || run.cells[i].o) return false;
  return rcSides(i).some(j => run.cells[j].o && !rcBlocks(run.cells[j]));
}
const rcHint = i => rcRing(i).filter(j => rcBlocks(S.cave.run.cells[j])).length;
const rcDigCost = c => (c.rock ? (rcGear('pick') >= 3 ? 1 : rcGear('pick') >= 1 ? 2 : 3) : 1) + (S.cave.run.web > 0 ? 1 : 0);
function rcStart(floor, hearty) {
  rcOilSync();
  const c = S.cave;
  if (c.run) return false;
  if (!rcStartFloors().includes(floor)) return false;
  if (c.oil < 1) { SBX.toast('🪔 등불 기름이 없어요. 조금 기다려 주세요'); Snd.no(); return false; }
  const at = bagFind(isCropItem, !!hearty);
  if (at < 0) { SBX.toast('🍱 도시락으로 쓸 작물이 가방에 있어야 해요'); Snd.no(); return false; }
  const food = bagTake(at);
  if (c.oil >= RC_OIL_MAX) c.oilAt = Date.now();
  c.oil--; c.runs++;
  const max = rcMaxStamina(hearty);
  c.run = { floor, st: max, max, web: 0, cells: rcMakeFloor(floor), haul: { wood: 0, stone: 0, pollen: 0, gem: 0, glow: 0, money: 0 }, log: [] };
  c.best = Math.max(c.best, floor);
  rcLog(food.e + ' ' + food.n + ' 도시락을 챙겨 ' + floor + '층으로 내려왔어요.');
  Snd.plant(); persist(); refreshBar();
  return true;
}
function rcLog(text) {
  const run = S.cave.run;
  if (!run) return;
  if (!Array.isArray(run.log)) run.log = [];
  run.log.unshift(text);
  run.log.length = Math.min(3, run.log.length);
}
function rcGain(kind, n) {
  const h = S.cave.run.haul;
  if (kind === 'stamina') S.cave.run.st = Math.min(S.cave.run.max, S.cave.run.st + n);
  else h[kind] += n;
}
// 재료를 캘 때의 양: 깊을수록, 단단한 칸일수록 많아요
function rcAmount(cell) {
  const deep = 1 + Math.floor((S.cave.run.floor - 1) / 6);
  let n = (cell.v === 'gem' ? 1 : 1 + Math.floor(Math.random() * 2)) + (cell.rock ? 1 : 0) + (cell.v === 'gem' ? 0 : deep - 1);
  if (rcBuff('haul') && Math.random() < 0.2 * Math.max(1, n)) n++;
  return n;
}
function rcOpenRelic() {
  const zone = rcZone(S.cave.run.floor);
  const left = zone.relics.filter(r => !S.cave.relics[r[0]]);
  if (!left.length) { rcGain('glow', 8); return '빈 유물함에서 빛돌 8개를 찾았어요.'; }
  const r = pick(left);
  S.cave.relics[r[0]] = 1;
  SBX.award(5); Snd.hatch(); checkAch();
  if (rcZoneDone(zone)) SBX.banner(zone.e + ' ' + zone.n + ' 유물 완성!<br><small style="font-size:15px">' + zone.buffText + ' (계속)</small>', 2800);
  return '유물 발견: ' + r[2] + ' ' + r[1];
}
// 칸을 열었을 때 속에 든 것에 따라 일이 벌어져요
function rcReveal(i) {
  const run = S.cave.run, cell = run.cells[i], zone = rcZone(run.floor);
  if (cell.k === 'find') {
    const n = rcAmount(cell);
    rcGain(cell.v, n); rcGain('glow', 1); cell.done = true;
    rcLog(RC_FIND_ICON[cell.v] + ' ' + MAT_MAP[cell.v].n + ' ' + n + '개를 캤어요.');
    Snd.harvest();
  } else if (cell.k === 'chest') {
    const money = dayMoney(zone.money), glow = 5 + rcZoneIndex(run.floor) * 3;
    rcGain('money', money); rcGain('glow', glow); cell.done = true; S.cave.chests++;
    if (Math.random() < 0.35) {
      const item = pick(GDATA.ITEMS);
      S.cave.items[item.id] = Math.min(99, S.cave.items[item.id] + 1);
      rcLog('🎁 상자: 💰' + SBX.fmt(money) + ' · 빛돌 ' + glow + ' · ' + item.e + item.n);
    } else rcLog('🎁 상자: 💰' + SBX.fmt(money) + ' · 빛돌 ' + glow);
    Snd.sell();
  } else if (cell.k === 'spring') {
    rcGain('stamina', 6); cell.done = true;
    rcLog('⛲ 지하 샘물을 마셔 기력 +6');
  } else if (cell.k === 'relic') {
    cell.done = true;
    rcLog('🏺 ' + rcOpenRelic());
  } else if (cell.k === 'foe') rcMeetFoe(i);
  else if (cell.k === 'event') rcLog('❗ 무언가 있어요. 칸을 눌러 살펴보세요.');
  else if (cell.k === 'stairs') rcLog('🪜 아래로 가는 길을 찾았어요!');
  else if (cell.k === 'guard') rcLog(zone.guard.e + ' ' + zone.guard.n + '이(가) 길을 지키고 있어요!');
  else cell.done = true;
}
function rcMeetFoe(i) {
  const run = S.cave.run, cell = run.cells[i], foe = GDATA.FOES[cell.v];
  S.cave.seen[cell.v] = S.cave.seen[cell.v] | 0;
  rcLog(foe.e + ' ' + foe.n + '이(가) 나타났어요! ' + foe.tip);
  Snd.no();
  if (foe.trait === 'web') run.web = 3;
  else if (foe.trait === 'bite') run.st--;
  else if (foe.trait === 'fog') rcRing(i).forEach(j => { run.cells[j].fog = true; run.cells[j].peek = false; });
  else if (foe.trait === 'steal') {
    const have = ['wood', 'stone', 'pollen', 'gem'].filter(k => run.haul[k] > 0);
    if (have.length) { cell.stole = pick(have); run.haul[cell.stole]--; }
  }
}
function rcDig(i) {
  const run = S.cave.run;
  if (!run || !rcCanDig(i)) return false;
  const cell = run.cells[i], cost = rcDigCost(cell);
  run.st -= cost;
  if (run.web > 0) run.web--;
  cell.o = true; cell.fog = false;
  S.cave.dug++;
  rcReveal(i);
  rcAfterAction();
  return true;
}
const rcChaseCost = foeId => Math.max(1, GDATA.FOES[foeId].dmg - rcGear('boot'));
function rcChase(i) {
  const run = S.cave.run;
  if (!run) return false;
  const cell = run.cells[i];
  if (!cell.o || cell.k !== 'foe' || cell.done) return false;
  const foe = GDATA.FOES[cell.v], cost = rcChaseCost(cell.v);
  run.st -= cost; cell.done = true;
  S.cave.seen[cell.v] = (S.cave.seen[cell.v] | 0) + 1;
  rcGain('glow', 2 + rcZoneIndex(run.floor));
  if (cell.stole) { rcGain(cell.stole, 2); rcLog(foe.e + ' 보따리를 돌려받았어요! ' + RC_FIND_ICON[cell.stole] + ' ×2'); delete cell.stole; }
  else rcLog(foe.e + ' ' + foe.n + '을(를) 쫓았어요. (기력 -' + cost + ')');
  Snd.plant();
  rcAfterAction();
  return true;
}
const rcGuardPower = () => 2 + rcGear('pick');
// 지킴이는 여러 번 두드려야 해요. 한 번마다 반격으로 기력이 줄어요
function rcStrike(i) {
  const run = S.cave.run;
  if (!run) return false;
  const cell = run.cells[i];
  if (!cell.o || cell.k !== 'guard' || cell.done) return false;
  const zone = rcZone(run.floor), g = zone.guard;
  cell.hp = Math.max(0, (cell.hp === undefined ? g.hp : cell.hp) - rcGuardPower());
  Snd.tone(140, 0.14, 'sawtooth', 0.07, 80);
  if (cell.hp > 0) {
    run.st -= Math.max(1, g.dmg - rcGear('boot'));
    rcLog(g.e + ' ' + g.n + ' 버티기 ' + cell.hp + ' 남음');
  } else {
    cell.done = true;
    const first = !S.cave.guards[zone.id];
    S.cave.guards[zone.id] = (S.cave.guards[zone.id] | 0) + 1;
    const glow = first ? g.glow : Math.ceil(g.glow / 5);
    rcGain('glow', glow);
    if (first) { rcGain('gem', 2 + rcZoneIndex(run.floor)); SBX.award(15); SBX.banner(g.e + ' ' + g.n + ' 통과!', 2200); }
    rcLog(g.n + '이(가) 길을 열어 줬어요. 빛돌 +' + glow);
    Snd.hatch(); checkAch();
  }
  rcAfterAction();
  return true;
}
function rcChoose(i, k) {
  const run = S.cave.run;
  if (!run) return false;
  const cell = run.cells[i];
  if (!cell.o || cell.k !== 'event' || cell.done) return false;
  const ev = GDATA.EVENTS.find(e => e.id === cell.v), p = ev && ev.picks[k];
  if (!p) return false;
  const need = p.need || {};
  // 필요한 재료는 이번 짐에서 먼저 쓰고, 모자라면 창고에서 꺼내요
  if (Object.keys(need).some(m => run.haul[m] + S.mats[m] < need[m])) { SBX.toast('재료가 모자라요 ' + matText(need)); Snd.no(); return false; }
  Object.keys(need).forEach(m => {
    const fromHaul = Math.min(run.haul[m], need[m]);
    run.haul[m] -= fromHaul; S.mats[m] -= need[m] - fromHaul;
  });
  run.st -= p.cost;
  cell.done = true;
  const win = p.chance === undefined || Math.random() < p.chance;
  if (win) Object.keys(p.get).forEach(kind => rcGain(kind, p.get[kind]));
  rcLog(ev.e + ' ' + (win ? p.ok : p.no));
  (win ? Snd.harvest : Snd.no).call(Snd);
  rcAfterAction();
  return true;
}
function rcUseItem(id, target) {
  const run = S.cave.run;
  if (!run || !(S.cave.items[id] > 0)) return false;
  if (id === 'snack') {
    if (run.st >= run.max) { SBX.toast('아직 기운이 넘쳐요'); return false; }
    rcGain('stamina', 8);
    rcLog('🍘 말린 과일을 먹어 기력 +8');
  } else if (id === 'compass') {
    const at = run.cells.findIndex(c => c.k === 'stairs' || c.k === 'guard');
    if (at < 0 || run.cells[at].o || run.cells[at].peek) { SBX.toast('이미 길을 알고 있어요'); return false; }
    run.cells[at].peek = true;
    rcLog('🧭 나침반이 길 쪽을 가리켜요.');
  } else if (id === 'flare') {
    if (!(target >= 0 && target < run.cells.length)) return false;
    const spots = [target].concat(rcRing(target)).filter(j => !run.cells[j].o && !run.cells[j].peek);
    if (!spots.length) { SBX.toast('그 둘레는 이미 밝아요'); return false; }
    spots.forEach(j => { run.cells[j].peek = true; run.cells[j].fog = false; });
    rcLog('✨ 반짝 가루로 ' + spots.length + '칸 속을 비췄어요.');
  } else return false;
  S.cave.items[id]--;
  Snd.plant(); persist();
  return true;
}
const rcExitCell = () => (S.cave.run ? S.cave.run.cells.find(c => c.k === 'stairs' || c.k === 'guard') : null);
const rcCanDescend = () => { const c = rcExitCell(); return !!c && c.o && (c.k === 'stairs' || c.done); };
function rcDescend() {
  const run = S.cave.run;
  if (!run || !rcCanDescend()) return false;
  run.floor++;
  run.cells = rcMakeFloor(run.floor);
  run.web = 0;
  rcGain('stamina', 5);
  S.cave.best = Math.max(S.cave.best, run.floor);
  rcLog('🪜 ' + run.floor + '층 · ' + rcZone(run.floor).n + ' (숨 돌리며 기력 +5)');
  Snd.plant(); checkAch(); persist();
  return true;
}
// 탐험을 끝내고 짐을 창고로 옮겨요
function rcFinish(safe) {
  const run = S.cave.run;
  if (!run) return null;
  const h = run.haul, keep = safe ? 1 : 0.5;
  const loot = {};
  MATS.forEach(m => { loot[m.id] = Math.floor(h[m.id] * keep); });
  matGain(loot);
  const glow = safe ? h.glow : Math.ceil(h.glow * keep), money = safe ? h.money : Math.floor(h.money * keep);
  S.cave.glow += glow; S.money += money;
  if (safe) S.cave.safe++;
  S.cave.run = null;
  rcLast = { safe, floor: run.floor, loot, glow, money };
  checkAch(); persist(); refreshBar();
  return rcLast;
}
let rcLast = null;
function rcAfterAction() {
  const run = S.cave.run;
  if (!run) return;
  if (run.st <= 0) {
    SBX.toast('😵 기력이 다해 밖으로 업혀 나왔어요', '#fca5a5');
    rcFinish(false);
    return;
  }
  persist();
}
const rcGearCost = g => { const lv = rcGear(g.id); return lv >= g.max ? null : { glow: g.glow[lv], mats: { [g.mat]: g.qty[lv] } }; };
function rcUpgrade(id) {
  const g = GDATA.GEARS.find(x => x.id === id), cost = g && rcGearCost(g);
  if (!cost) return false;
  if (S.cave.run) { SBX.toast('탐험 중에는 장비를 바꿀 수 없어요'); return false; }
  if (S.cave.glow < cost.glow || !matHas(cost.mats)) { SBX.toast('빛돌이나 재료가 모자라요'); Snd.no(); return false; }
  S.cave.glow -= cost.glow; matPay(cost.mats);
  S.cave.gear[id] = rcGear(id) + 1;
  Snd.hatch(); checkAch(); persist(); refreshBar();
  return true;
}
function rcBuyItem(id) {
  const it = GDATA.ITEMS.find(x => x.id === id);
  if (!it) return false;
  if (S.cave.glow < it.glow || S.cave.items[id] >= 99) { SBX.toast('빛돌이 모자라요'); Snd.no(); return false; }
  S.cave.glow -= it.glow; S.cave.items[id]++;
  Snd.sell(); persist();
  return true;
}
/* ============================================================
   🕳️ 뿌리 동굴 (2) 화면: 지도 · 행동 · 장비 · 유물과 생물 도감
   ============================================================ */
const RCUI = { tab: 'dig', sel: -1, flare: false };
const RC_TABS = [['dig', '🕳️ 탐험'], ['gear', '🎒 장비'], ['dex', '🏺 유물·생물']];
function rcCellFace(i) {
  const run = S.cave.run, c = run.cells[i], zone = rcZone(run.floor);
  const icon = () => {
    if (c.k === 'find') return RC_FIND_ICON[c.v];
    if (c.k === 'foe') return GDATA.FOES[c.v].e;
    if (c.k === 'guard') return zone.guard.e;
    if (c.k === 'event') return '❗';
    return { chest: '🎁', spring: '⛲', relic: '🏺', stairs: '🪜', empty: '·' }[c.k];
  };
  if (!c.o) return { t: c.peek ? icon() : (c.rock ? '🪨' : ''), bg: zone.color, op: c.peek ? 0.75 : 1, can: rcCanDig(i) };
  const live = !c.done || c.k === 'stairs' || c.k === 'guard';
  const hint = c.fog ? '?' : rcHint(i) || '';
  return { t: live ? icon() : (hint ? '<b style="color:#fbbf24">' + hint + '</b>' : ''), bg: rcBlocks(c) ? '#7f1d1d' : '#e7d3b1', op: 1, can: live && c.k !== 'empty' };
}
function rcGridHtml() {
  let h = '<div style="display:grid;grid-template-columns:repeat(' + RC_N + ',1fr);gap:4px;max-width:360px;margin:6px auto;touch-action:manipulation">';
  for (let i = 0; i < RC_N * RC_N; i++) {
    const f = rcCellFace(i);
    const ring = RCUI.sel === i ? '#fde047' : f.can ? '#ffffffaa' : '#0000';
    h += '<button data-rcc="' + i + '" style="aspect-ratio:1;border-radius:9px;border:2px solid ' + ring + ';background:' + f.bg + ';opacity:' + f.op + ';font-size:22px;color:#111;padding:0">' + f.t + '</button>';
  }
  return h + '</div>';
}
// 고른 칸에서 할 수 있는 일
function rcActionHtml() {
  const run = S.cave.run, i = RCUI.sel, c = run.cells[i];
  if (!c || !c.o || c.done) return '';
  if (c.k === 'foe') {
    const f = GDATA.FOES[c.v];
    return xpRow(f.e + ' <b>' + f.n + '</b><br><small>' + f.tip + '</small>', xpBtn('rchase', i, '👋 쫓기 (기력 ' + rcChaseCost(c.v) + ')', false, 'o'));
  }
  if (c.k === 'guard') {
    const g = rcZone(run.floor).guard;
    return xpRow(g.e + ' <b>' + g.n + '</b><br><small>버티기 ' + c.hp + ' / ' + g.hp + ' · 한 번에 ' + rcGuardPower() + '</small>', xpBtn('rstrike', i, '⛏️ 두드리기', false, 'r'));
  }
  if (c.k === 'event') {
    const ev = GDATA.EVENTS.find(e => e.id === c.v);
    return '<div style="margin:6px 0">' + ev.e + ' ' + ev.t + '</div>' + ev.picks.map((p, k) =>
      xpRow(p.n + '<br><small>기력 ' + p.cost + (p.need ? ' · ' + matText(p.need) : '') + (p.chance ? ' · 성공 ' + Math.round(p.chance * 100) + '%' : '') + '</small>', xpBtn('rpick', k, '고르기', false, 'g'))).join('');
  }
  return '';
}
const rcHaulText = h => MATS.map(m => m.e + h[m.id]).join(' ') + ' · 💎빛돌 ' + h.glow + ' · 💰' + SBX.fmt(h.money);
function rcRunHtml() {
  const run = S.cave.run, zone = rcZone(run.floor), pct = Math.max(0, Math.min(100, run.st / run.max * 100));
  let h = '<div style="font-size:13px"><b>' + zone.e + ' ' + run.floor + '층 ' + zone.n + '</b> · 기력 ' + run.st + '/' + run.max + (run.web ? ' · 🕸️' + run.web : '') + '</div>';
  h += '<div style="height:9px;background:#0007;border-radius:5px;margin:4px 0"><div style="height:9px;width:' + pct + '%;background:' + (pct < 30 ? '#ef4444' : '#22c55e') + ';border-radius:5px"></div></div>';
  h += '<div style="font-size:12px">🎒 ' + rcHaulText(run.haul) + '</div>';
  h += rcGridHtml();
  if (RCUI.flare) h += xpNote('✨ 비추고 싶은 칸을 누르세요.');
  h += rcActionHtml();
  h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin:6px 0">' + GDATA.ITEMS.map(it => xpBtn('ruse', it.id, it.e + ' ' + it.n + ' ' + S.cave.items[it.id], !S.cave.items[it.id], RCUI.flare && it.id === 'flare' ? 'g' : '')).join('');
  h += xpBtn('rdown', 1, '🪜 내려가기', !rcCanDescend(), 'o') + xpBtn('rleave', 1, '🏠 짐 챙겨 올라가기', false, 'g') + '</div>';
  h += (run.log || []).map((t, k) => '<div style="font-size:12px;opacity:' + (1 - k * 0.3) + '">' + t + '</div>').join('');
  return h;
}
function rcLobbyHtml() {
  rcOilSync();
  const c = S.cave;
  let h = '';
  if (rcLast) h += xpRow((rcLast.safe ? '🏠 무사히 귀환' : '😵 업혀서 귀환 (절반)') + ' · ' + rcLast.floor + '층<br><small>' + rcHaulText(Object.assign({ glow: rcLast.glow, money: rcLast.money }, rcLast.loot)) + '</small>', '✅');
  h += '<div style="margin:6px 0">🪔 기름 ' + '🟡'.repeat(c.oil) + '⚫'.repeat(RC_OIL_MAX - c.oil) + (c.oil < RC_OIL_MAX ? ' · 다음 ' + xpLeft(c.oilAt + RC_OIL_MS) : '') + '</div>';
  h += xpNote('최고 ' + c.best + '층 · 탐험 ' + c.runs + '번 · 판 칸 ' + c.dug + ' · 밝힌 칸과 맞닿은 칸을 눌러 파요. 숫자는 둘레 8칸의 생물 수예요.');
  const noFood = !S.bag.some(isCropItem);
  if (noFood) h += xpNote('🍱 가방에 작물이 있어야 출발할 수 있어요.');
  h += rcStartFloors().map(f => {
    const z = rcZone(f);
    return xpRow(z.e + ' <b>' + f + '층</b> ' + z.n + '<br><small>' + (f + 3) + '층에 ' + z.guard.e + ' ' + z.guard.n + '</small>',
      xpBtn('rgo', f + ':0', '가벼운 도시락 ' + rcMaxStamina(false), noFood || !c.oil, 'g') + ' ' + xpBtn('rgo', f + ':1', '든든한 도시락 ' + rcMaxStamina(true), noFood || !c.oil, 'o'));
  }).join('');
  h += xpNote('가벼운 도시락은 가장 싼 작물, 든든한 도시락은 가장 비싼 작물을 써요.');
  return h;
}
function rcGearHtml() {
  let h = xpNote('💎 빛돌 <b>' + S.cave.glow + '</b> · 빛돌은 동굴에서만 얻어요');
  h += GDATA.GEARS.map(g => {
    const lv = rcGear(g.id), cost = rcGearCost(g);
    return xpRow(g.e + ' <b>' + g.n + '</b> ' + lv + '/' + g.max + '<br><small>' + g.desc + '</small>',
      cost ? xpBtn('rup', g.id, '💎' + cost.glow + ' ' + matText(cost.mats), !!S.cave.run || S.cave.glow < cost.glow || !matHas(cost.mats), 'o') : '완료');
  }).join('');
  h += '<b>소모품</b>' + GDATA.ITEMS.map(it => xpRow(it.e + ' <b>' + it.n + '</b> ×' + S.cave.items[it.id] + '<br><small>' + it.desc + '</small>', xpBtn('rbuy', it.id, '💎' + it.glow, S.cave.glow < it.glow, 'g'))).join('');
  return h;
}
function rcDexHtml() {
  const c = S.cave;
  let h = xpNote('유물 ' + Object.keys(c.relics).length + ' / ' + GDATA.ZONES.length * 4 + ' · 한 지층의 4개를 모으면 보너스');
  h += GDATA.ZONES.map(z => xpRow(z.e + ' <b>' + z.n + '</b>' + (rcZoneDone(z) ? ' ✅' : '') + '<br><span style="font-size:19px">' + z.relics.map(r => (c.relics[r[0]] ? r[2] : '❔')).join(' ') + '</span><br><small>' +
    z.relics.filter(r => c.relics[r[0]]).map(r => r[1]).join(', ') + '</small>', '<small>' + z.buffText + '<br>' + (c.guards[z.id] ? z.guard.e + ' 통과 ' + c.guards[z.id] : '지킴이 미통과') + '</small>')).join('');
  h += '<b>🐾 동굴 생물</b>';
  h += Object.keys(GDATA.FOES).map(id => {
    const f = GDATA.FOES[id], n = c.seen[id];
    return n === undefined ? xpRow('❔ <b>???</b>', '') : xpRow(f.e + ' <b>' + f.n + '</b><br><small>' + f.tip + '</small>', '쫓음 ' + n);
  }).join('');
  return h;
}
function rcTapCell(i) {
  const run = S.cave.run;
  if (!run) return;
  if (RCUI.flare) { if (rcUseItem('flare', i)) RCUI.flare = false; return; }
  const c = run.cells[i];
  if (!c.o) {
    if (!rcDig(i)) { SBX.toast('밝혀진 길과 맞닿은 칸만 팔 수 있어요'); return; }
    RCUI.sel = i;
  } else RCUI.sel = i;
}
PANEL_EXT.cave = function () {
  const run = S.cave.run;
  let h = '<div style="display:flex;gap:4px;margin-bottom:8px">' + RC_TABS.map(t => '<button class="btn ' + (RCUI.tab === t[0] ? 'g' : '') + '" data-rct="' + t[0] + '" style="padding:6px 9px;font-size:12px">' + t[1] + '</button>').join('') + '</div>';
  h += RCUI.tab === 'gear' ? rcGearHtml() : RCUI.tab === 'dex' ? rcDexHtml() : run ? rcRunHtml() : rcLobbyHtml();
  xpPanel('cave', '🕳️ 뿌리 동굴', h);
  xpOn('rct', 'cave', v => { RCUI.tab = v; UI.box.scrollTop = 0; });
  xpOn('rgo', 'cave', v => { const [f, hearty] = v.split(':').map(Number); if (rcStart(f, !!hearty)) { rcLast = null; RCUI.sel = -1; RCUI.flare = false; } });
  xpOn('rcc', 'cave', v => rcTapCell(+v));
  xpOn('rchase', 'cave', v => rcChase(+v));
  xpOn('rstrike', 'cave', v => rcStrike(+v));
  xpOn('rpick', 'cave', v => rcChoose(RCUI.sel, +v));
  xpOn('ruse', 'cave', id => { if (id === 'flare') RCUI.flare = !RCUI.flare; else rcUseItem(id); });
  xpOn('rdown', 'cave', () => { if (rcDescend()) RCUI.sel = -1; });
  xpOn('rleave', 'cave', () => { rcFinish(true); RCUI.sel = -1; RCUI.flare = false; });
  xpOn('rup', 'cave', rcUpgrade);
  xpOn('rbuy', 'cave', rcBuyItem);
};
/* ============================================================
   🌷 조경 의뢰 (1) 저장 · 화단 판 · 채점
   - 손님 20명의 조건을 지키며 화단을 꾸며요. 조각의 점수는 이웃에 따라 달라져요
   - 별은 새로 얻을 때만 보상을 받고, 지난 설계는 저장돼요
   - '오늘의 화단'은 날짜마다 다른 판이에요
   ============================================================ */
const LD_DAILY = 'daily';
extendDefault({ land: { stars: {}, best: {}, draft: {}, show: '', dailyDay: '', dailyTier: 0, dailyBest: 0, dailyDone: 0, placed: 0 } });
const ldClient = id => GDATA.CLIENTS.find(c => c.id === id);
// 저장된 배치가 판 크기·바위·조각 수에 맞는지 확인해요
function ldFits(job, board) {
  if (!job || !Array.isArray(board) || board.length !== job.size * job.size) return false;
  if (board.some((v, i) => (job.rocks.includes(i) ? v !== '#' : v !== '' && !job.inv[v]))) return false;
  return Object.keys(job.inv).every(k => board.filter(v => v === k).length <= job.inv[k]);
}
const ldBlank = job => Array.from({ length: job.size * job.size }, (v, i) => (job.rocks.includes(i) ? '#' : ''));
SAVE_FIX.push(s => {
  const l = Object.assign({ show: '', dailyDay: '' }, xpObj(s.land));
  ['stars', 'best', 'draft'].forEach(k => { l[k] = xpObj(l[k]); });
  ['dailyTier', 'dailyBest', 'dailyDone', 'placed'].forEach(k => { l[k] = xpInt(l[k]); });
  l.dailyTier = Math.min(3, l.dailyTier);
  GDATA.CLIENTS.forEach(c => {
    l.stars[c.id] = Math.min(3, xpInt(l.stars[c.id]));
    if (l.draft[c.id] && !ldFits(c, l.draft[c.id])) delete l.draft[c.id];
    const b = l.best[c.id];
    if (b && !ldFits(c, b.board)) delete l.best[c.id];
    else if (b) b.score = xpInt(b.score);
  });
  if (typeof l.show !== 'string' || !l.best[l.show]) l.show = '';
  if (typeof l.dailyDay !== 'string') l.dailyDay = '';
  s.land = l;
});
const ldStarTotal = () => GDATA.CLIENTS.reduce((a, c) => a + (S.land.stars[c.id] | 0), 0);
const ldUnlocked = k => k === 0 || (S.land.stars[GDATA.CLIENTS[k - 1].id] | 0) > 0;
// 모은 별 하나마다 판매가 +0.2% (조경 명성)
SELL_MULS.push(() => 1 + 0.002 * ldStarTotal());
// ---------- 오늘의 화단: 날짜를 씨앗값으로 판을 만들어요 ----------
function ldSeeded(seed) {
  let a = seed >>> 0 || 1;
  return () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; };
}
let ldDailyCache = null;
function ldDailyJob(day) {
  day = day || today();
  if (ldDailyCache && ldDailyCache.day === day) return ldDailyCache;
  const rnd = ldSeeded(hash32('garden-land-' + day));
  const ids = Object.keys(GDATA.PIECES), inv = {}, rocks = [];
  while (Object.keys(inv).length < 6) {
    const id = ids[Math.floor(rnd() * ids.length)];
    if (!inv[id]) inv[id] = 3 + Math.floor(rnd() * 4);
  }
  while (rocks.length < 4) {
    const i = Math.floor(rnd() * 25);
    if (!rocks.includes(i)) rocks.push(i);
  }
  const job = { id: LD_DAILY, day, who: '오늘의 화단', e: '📅', say: '조건은 없어요. 주어진 조각으로 가장 높은 점수를 만들어 보세요!', size: 5, inv, rocks, req: [] };
  job.ref = ldReference(job, rnd);
  ldDailyCache = job;
  return job;
}
// 기준 점수: 한 칸씩 바꿔 보며 나아지는 것만 남기는 방법으로 구해요
function ldReference(job, rnd) {
  let best = 0;
  const ids = Object.keys(job.inv);
  for (let round = 0; round < 6; round++) {
    const board = ldBlank(job);
    let score = 0;
    for (let k = 0; k < 500; k++) {
      const i = Math.floor(rnd() * board.length);
      if (board[i] === '#') continue;
      const id = ids[Math.floor(rnd() * ids.length)], old = board[i];
      if (old !== id && board.filter(v => v === id).length >= job.inv[id]) continue;
      board[i] = id;
      const s = GDATA.boardScore(board, job.size);
      if (s >= score) score = s; else board[i] = old;
    }
    best = Math.max(best, score);
  }
  return best;
}
const ldStarLine = job => (job.id === LD_DAILY ? [Math.ceil(job.ref * 0.65), Math.ceil(job.ref * 0.82), Math.ceil(job.ref * 0.95)] : [0].concat(GDATA.STARS[job.id]));
function ldEvaluate(job, board) {
  const score = GDATA.boardScore(board, job.size);
  const checks = job.req.map(r => ({ text: GDATA.ruleText(r), ok: GDATA.ruleOk(board, job.size, r) }));
  const pass = checks.every(c => c.ok) && board.some(v => GDATA.PIECES[v]);
  const line = ldStarLine(job);
  const stars = pass ? line.filter(n => score >= n).length : 0;
  return { score, checks, pass, stars, line };
}
// ---------- 편집 ----------
const LDUI = { job: null, board: null, brush: '', undo: [], hint: false };
function ldOpen(id) {
  const k = GDATA.CLIENTS.findIndex(c => c.id === id);
  const job = id === LD_DAILY ? ldDailyJob() : ldClient(id);
  if (!job || (k >= 0 && !ldUnlocked(k))) return false;
  const saved = S.land.draft[id === LD_DAILY ? LD_DAILY + job.day : id];
  LDUI.job = job;
  LDUI.board = saved && ldFits(job, saved) ? saved.slice() : ldBlank(job);
  LDUI.brush = Object.keys(job.inv)[0];
  LDUI.undo = [];
  return true;
}
const ldClose = () => { LDUI.job = null; LDUI.board = null; };
const ldLeft = id => LDUI.job.inv[id] - LDUI.board.filter(v => v === id).length;
function ldKeepDraft() {
  const job = LDUI.job;
  if (job.id === LD_DAILY) {
    Object.keys(S.land.draft).forEach(k => { if (k.startsWith(LD_DAILY) && k !== LD_DAILY + job.day) delete S.land.draft[k]; });
    S.land.draft[LD_DAILY + job.day] = LDUI.board.slice();
  } else S.land.draft[job.id] = LDUI.board.slice();
}
// 칸 누르기: 같은 조각이면 치우고, 아니면 고른 조각을 놓아요
function ldPlace(i) {
  if (!LDUI.job || !(i >= 0 && i < LDUI.board.length) || LDUI.board[i] === '#') return false;
  const old = LDUI.board[i];
  const next = LDUI.brush === 'erase' || old === LDUI.brush ? '' : LDUI.brush;
  if (next === old) return false;
  if (next && ldLeft(next) <= 0) { SBX.toast(GDATA.PIECES[next].n + ' 조각을 다 썼어요'); Snd.no(); return false; }
  LDUI.undo.push(LDUI.board.slice());
  if (LDUI.undo.length > 40) LDUI.undo.shift();
  LDUI.board[i] = next;
  S.land.placed++;
  ldKeepDraft();
  Snd.tone(next ? 520 : 260, 0.07, 'triangle', 0.05);
  return true;
}
function ldUndo() {
  if (!LDUI.undo.length) return false;
  LDUI.board = LDUI.undo.pop();
  ldKeepDraft();
  return true;
}
function ldReset() {
  if (!LDUI.job) return false;
  LDUI.undo.push(LDUI.board.slice());
  LDUI.board = ldBlank(LDUI.job);
  ldKeepDraft();
  return true;
}
const LD_PAY = [4000, 9000, 20000];
function ldReward(index, star) {
  const tier = 1 + Math.floor(index / 4);
  const money = dayMoney(LD_PAY[star - 1] * tier * tier);
  const loot = {};
  if (star === 1) loot.wood = 2 + tier;
  else if (star === 2) loot.pollen = 1 + tier;
  else loot.gem = Math.ceil(tier / 2);
  return { money, loot };
}
// 손님에게 보여 주기: 처음 얻은 별만큼만 보상해요
function ldSubmit() {
  const job = LDUI.job;
  if (!job) return null;
  const r = ldEvaluate(job, LDUI.board);
  if (!r.pass) { SBX.toast('아직 지키지 못한 조건이 있어요'); Snd.no(); return null; }
  if (job.id === LD_DAILY) return ldSubmitDaily(job, r);
  const index = GDATA.CLIENTS.findIndex(c => c.id === job.id), had = S.land.stars[job.id] | 0;
  let money = 0;
  const loot = {};
  for (let star = had + 1; star <= r.stars; star++) {
    const w = ldReward(index, star);
    money += w.money;
    Object.keys(w.loot).forEach(k => { loot[k] = (loot[k] || 0) + w.loot[k]; });
  }
  S.money += money; matGain(loot);
  S.land.stars[job.id] = Math.max(had, r.stars);
  const prev = S.land.best[job.id];
  if (!prev || r.score > prev.score) S.land.best[job.id] = { board: LDUI.board.slice(), score: r.score };
  if (!S.land.show) S.land.show = job.id;
  if (r.stars > had) {
    SBX.award((r.stars - had) * 4); Snd.hatch();
    SBX.banner(job.e + ' ' + '⭐'.repeat(r.stars) + '<br><small style="font-size:15px">💰 ' + SBX.fmt(money) + ' ' + matText(loot) + '</small>', 2400);
  } else { Snd.sell(); SBX.toast(job.e + ' 멋져요! 점수 ' + r.score + ' (새 별은 없어요)'); }
  ldBuildShow(); checkAch(); persist(); refreshBar();
  return { stars: r.stars, gained: Math.max(0, r.stars - had), money };
}
function ldSubmitDaily(job, r) {
  if (job.day !== today()) { SBX.toast('날짜가 바뀌었어요. 새 화단을 열어 주세요'); ldClose(); return null; }
  const l = S.land;
  if (l.dailyDay !== job.day) { l.dailyDay = job.day; l.dailyTier = 0; l.dailyBest = 0; }
  l.dailyBest = Math.max(l.dailyBest, r.score);
  let money = 0;
  const had = l.dailyTier;
  for (let t = had + 1; t <= r.stars; t++) money += dayMoney(15000 * t);
  if (r.stars > had) {
    if (!had) l.dailyDone++;
    l.dailyTier = r.stars;
    S.money += money;
    matGain({ pollen: (r.stars - had) * 2 });
    SBX.award((r.stars - had) * 5); Snd.hatch();
    SBX.toast('📅 오늘의 화단 ' + '⭐'.repeat(r.stars) + ' 💰 ' + SBX.fmt(money), '#fde047');
  } else SBX.toast('📅 점수 ' + r.score + ' · 오늘 최고 ' + l.dailyBest);
  checkAch(); persist(); refreshBar();
  return { stars: r.stars, gained: Math.max(0, r.stars - had), money };
}
/* ============================================================
   🌷 조경 의뢰 (2) 화면: 손님 목록 · 화단 편집기 · 조각 설명
   ============================================================ */
function ldListHtml() {
  const l = S.land, total = ldStarTotal();
  let h = xpNote('⭐ ' + total + ' / ' + GDATA.CLIENTS.length * 3 + ' · 조경 명성으로 판매가 +' + (total * 0.2).toFixed(1) + '%');
  const doneToday = l.dailyDay === today() ? l.dailyTier : 0;
  h += xpRow('📅 <b>오늘의 화단</b> ' + '★'.repeat(doneToday) + '☆'.repeat(3 - doneToday) + '<br><small>날마다 새 조각과 바위 · 지금까지 ' + l.dailyDone + '일 성공</small>', xpBtn('ldo', LD_DAILY, '도전', false, 'o'));
  h += GDATA.CLIENTS.map((c, k) => {
    if (!ldUnlocked(k)) return xpRow('🔒 <b>' + c.who + '</b><br><small>앞 손님에게 별을 받으면 찾아와요</small>', '');
    const n = l.stars[c.id] | 0, best = l.best[c.id];
    const show = best ? xpBtn('lds', c.id, l.show === c.id ? '🏡 전시 중' : '전시', l.show === c.id) + ' ' : '';
    return xpRow(c.e + ' <b>' + c.who + '</b> ' + '★'.repeat(n) + '☆'.repeat(3 - n) + '<br><small>' + c.size + '×' + c.size + (best ? ' · 최고 ' + best.score + '점' : '') + '</small>', show + xpBtn('ldo', c.id, '꾸미기', false, 'g'));
  }).join('');
  return h;
}
function ldBoardHtml(job, board, hint) {
  let h = '<div style="display:grid;grid-template-columns:repeat(' + job.size + ',1fr);gap:4px;max-width:' + (job.size * 66) + 'px;margin:6px auto;touch-action:manipulation">';
  board.forEach((v, i) => {
    const p = GDATA.PIECES[v];
    const pts = hint && p ? '<span style="position:absolute;right:2px;bottom:0;font-size:11px;font-weight:900;color:#fff;text-shadow:0 0 3px #000">' + GDATA.cellScore(board, job.size, i) + '</span>' : '';
    const bg = v === '#' ? '#4b5563' : v ? '#7ab55c' : '#8a6a45';
    h += '<button data-ldc="' + i + '" style="position:relative;aspect-ratio:1;border:0;border-radius:9px;background:' + bg + ';font-size:26px;padding:0">' + (v === '#' ? '🪨' : p ? p.e : '') + pts + '</button>';
  });
  return h + '</div>';
}
function ldEditHtml() {
  const job = LDUI.job, r = ldEvaluate(job, LDUI.board);
  let h = xpRow(job.e + ' <b>' + job.who + '</b><br><small>' + job.say + '</small>', xpBtn('ldback', 1, '← 목록', false));
  h += r.checks.map(c => '<div style="font-size:12px">' + (c.ok ? '✅' : '⬜') + ' ' + c.text + '</div>').join('');
  const goal = r.line.map((n, k) => '<span style="opacity:' + (r.pass && r.score >= n ? 1 : 0.45) + '">' + '★'.repeat(k + 1) + (n ? ' ' + n + '점' : ' 조건') + '</span>').join(' · ');
  h += '<div style="margin-top:5px"><b>점수 ' + r.score + '</b> <small>' + goal + '</small></div>';
  h += ldBoardHtml(job, LDUI.board, LDUI.hint);
  h += '<div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center">' + Object.keys(job.inv).map(id => {
    const p = GDATA.PIECES[id];
    return xpBtn('ldb', id, p.e + ' ' + ldLeft(id), false, LDUI.brush === id ? 'g' : '');
  }).join('') + xpBtn('ldb', 'erase', '🧽 지우개', false, LDUI.brush === 'erase' ? 'g' : '') + '</div>';
  const picked = GDATA.PIECES[LDUI.brush];
  if (picked) h += xpNote(picked.e + ' <b>' + picked.n + '</b> 기본 ' + picked.base + '점 · ' + picked.tip);
  h += '<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center">' + xpBtn('ldu', 1, '↩️ 되돌리기', !LDUI.undo.length) + xpBtn('ldr', 1, '🗑️ 비우기', false) +
    xpBtn('ldh', 1, LDUI.hint ? '🔢 칸 점수 숨기기' : '🔢 칸 점수 보기', false) + xpBtn('ldsub', 1, '💌 보여 주기', !r.pass, 'o') + '</div>';
  return h;
}
PANEL_EXT.land = function () {
  const editing = !!LDUI.job;
  xpPanel('land', '🌷 조경 의뢰', editing ? ldEditHtml() : ldListHtml());
  xpOn('ldo', 'land', id => { if (ldOpen(id)) UI.box.scrollTop = 0; });
  xpOn('lds', 'land', id => { if (ldSetShow(id)) SBX.toast('🏡 정원 전시 화단을 바꿨어요'); });
  xpOn('ldback', 'land', ldClose);
  xpOn('ldc', 'land', i => ldPlace(+i));
  xpOn('ldb', 'land', id => { LDUI.brush = id; });
  xpOn('ldu', 'land', ldUndo);
  xpOn('ldr', 'land', ldReset);
  xpOn('ldh', 'land', () => { LDUI.hint = !LDUI.hint; });
  xpOn('ldsub', 'land', ldSubmit);
};
/* ============================================================
   🏞️ 동굴 입구와 전시 화단 (3D) · 메뉴 · 업적 · 도움말
   ============================================================ */
const RCW = { mouth: null, glow: null, t: 0 };
const LDW = { group: null, spin: [] };
function rcBuildMouth() {
  if (RCW.mouth) return;
  const g = new T.Group();
  for (let k = 0; k < 7; k++) {
    const a = Math.PI * k / 6;
    const rock = new T.Mesh(new T.DodecahedronGeometry(0.46, 0), new T.MeshLambertMaterial({ color: k % 2 ? 0x77736a : 0x5f5b54 }));
    rock.position.set(Math.cos(a) * 1.15, 0.2 + Math.sin(a) * 1.15, 0);
    rock.rotation.set(k, k * 2, 0); rock.castShadow = true;
    g.add(rock);
  }
  const hole = new T.Mesh(new T.CircleGeometry(1.05, 20, 0, Math.PI), new T.MeshBasicMaterial({ color: 0x140c08 }));
  hole.position.y = 0.15; g.add(hole);
  RCW.glow = emojiSprite('🕳️'); RCW.glow.position.set(0, 2.2, 0); RCW.glow.scale.set(0.9, 0.9, 1); g.add(RCW.glow);
  g.position.set(-10.4, 0, -1.5); g.rotation.y = Math.PI / 2.6;
  scene.add(g);
  RCW.mouth = g;
  xpTappable(g, () => { RCUI.tab = 'dig'; openPanel('cave'); });
}
// 전시 화단의 조각 모형. 모양마다 한 번 만든 geometry 를 같이 써요
const ldGeo = {};
function ldShape(key, make) { return ldGeo[key] || (ldGeo[key] = make()); }
const ldMats = {};
const ldMat = color => ldMats[color] || (ldMats[color] = new T.MeshLambertMaterial({ color }));
function ldPieceMesh(id) {
  const p = GDATA.PIECES[id], g = new T.Group();
  const add = (geo, color, y) => { const m = new T.Mesh(geo, ldMat(color)); m.position.y = y; g.add(m); return m; };
  const ball = r => ldShape('ball' + r, () => new T.SphereGeometry(r, 8, 6));
  const box = (w, h, d) => ldShape('box' + w + '_' + h + '_' + d, () => new T.BoxGeometry(w, h, d));
  if (p.flower) {
    add(box(0.05, 0.35, 0.05), 0x3a8a30, 0.18);
    add(ball(id === 'sunf' ? 0.2 : 0.15), p.c, id === 'sunf' ? 0.52 : 0.42);
    if (id === 'sunf') add(ball(0.09), 0x5a3a14, 0.68);
  } else if (id === 'tree') {
    add(box(0.12, 0.4, 0.12), 0x7a5230, 0.2);
    add(ball(0.3), p.c, 0.62);
  } else if (id === 'pond' || id === 'path') add(box(0.66, 0.06, 0.66), p.c, 0.04);
  else if (id === 'bench') {
    add(box(0.55, 0.08, 0.24), p.c, 0.2);
    add(box(0.55, 0.24, 0.05), p.c, 0.34).position.z = -0.12;
  } else if (id === 'mush') {
    add(box(0.1, 0.2, 0.1), 0xf4ead8, 0.1);
    add(ball(0.18), p.c, 0.24).scale.y = 0.6;
  } else {
    add(box(0.06, 0.55, 0.06), 0x3a3a42, 0.27);
    add(ball(0.13), p.c, 0.6);
  }
  return g;
}
// 고른 설계를 정원 오른쪽에 작은 화단으로 보여 줘요 (geometry 는 공유하므로 떼어 내기만 해요)
function ldBuildShow() {
  if (!LDW.group) {
    LDW.group = new T.Group();
    LDW.group.position.set(10.4, 0, -1.5);
    scene.add(LDW.group);
    xpTappable(LDW.group, () => { ldClose(); openPanel('land'); });
  }
  const g = LDW.group;
  while (g.children.length) {
    const child = g.children[0];
    g.remove(child);
    if (child.isSprite) { child.material.map.dispose(); child.material.dispose(); }
  }
  const job = S.land.show ? ldClient(S.land.show) : null, best = job && S.land.best[job.id];
  const n = job ? job.size : 3, cell = 0.75;
  const base = new T.Mesh(ldShape('base' + n, () => new T.BoxGeometry(n * cell + 0.3, 0.16, n * cell + 0.3)), ldMat(0x8a6a45));
  base.position.y = 0.08; g.add(base);
  const sign = emojiSprite(job ? job.e : '🌷'); sign.position.set(0, 1.8, 0); sign.scale.set(0.9, 0.9, 1); g.add(sign);
  if (!best) return;
  best.board.forEach((v, i) => {
    if (!v) return;
    let m;
    if (v === '#') m = new T.Mesh(ldShape('rock', () => new T.DodecahedronGeometry(0.22, 0)), ldMat(0x6b7280));
    else m = ldPieceMesh(v);
    m.position.set((i % n - (n - 1) / 2) * cell, v === '#' ? 0.3 : 0.16, (Math.floor(i / n) - (n - 1) / 2) * cell);
    g.add(m);
  });
}
function ldSetShow(id) {
  if (!S.land.best[id]) return false;
  S.land.show = id;
  ldBuildShow(); persist();
  return true;
}
START_HOOKS.push(rcBuildMouth);
START_HOOKS.push(() => { rcOilSync(); ldBuildShow(); });
TICK_HOOKS.push(function (dt) {
  RCW.t += dt;
  if (RCW.glow) RCW.glow.position.y = 2.2 + Math.sin(RCW.t * 2) * 0.12;
});
// 환생해도 동굴 기록과 조경 별은 남아요
HUB.unshift(['cave', '🕳️', '뿌리 동굴', '파고 내려가기'], ['land', '🌷', '조경 의뢰', '화단 퍼즐']);
HUB_DOTS.cave = () => { rcOilSync(); return !!S.cave.run || (S.cave.oil >= RC_OIL_MAX && S.bag.some(isCropItem)); };
HUB_DOTS.land = () => S.land.dailyDay !== today() && S.harvested >= 5;
ACHS.push(
  { id: 'rc5', t: '뿌리 동굴 5층 도착', test: s => !!(s.cave && s.cave.best >= 5), r: 40000 },
  { id: 'rc13', t: '뿌리 동굴 13층 도착', test: s => !!(s.cave && s.cave.best >= 13), r: 3000000 },
  { id: 'rcboss', t: '다섯 지킴이 모두 통과', test: s => !!(s.cave && GDATA.ZONES.every(z => s.cave.guards && s.cave.guards[z.id])), r: 5e8 },
  { id: 'rcrel', t: '동굴 유물 20개 모두 수집', test: s => !!(s.cave && Object.keys(s.cave.relics || {}).length >= 20), r: 1e9 },
  { id: 'rcgear', t: '동굴 장비 하나를 최고 단계로', test: s => !!(s.cave && GDATA.GEARS.some(g => (s.cave.gear || {})[g.id] >= g.max)), r: 2000000 },
  { id: 'rcdig', t: '동굴에서 1,000칸 파기', test: s => !!(s.cave && s.cave.dug >= 1000), r: 20000000 },
  { id: 'ld1', t: '첫 조경 의뢰 성공', test: s => !!(s.land && Object.values(s.land.stars || {}).some(n => n > 0)), r: 20000 },
  { id: 'ld30', t: '조경 별 30개', test: s => !!(s.land && Object.values(s.land.stars || {}).reduce((a, n) => a + n, 0) >= 30), r: 30000000 },
  { id: 'ld60', t: '조경 별 60개 (전부)', test: s => !!(s.land && Object.values(s.land.stars || {}).reduce((a, n) => a + n, 0) >= 60), r: 2e9 },
  { id: 'ldd7', t: '오늘의 화단 7일 성공', test: s => !!(s.land && s.land.dailyDone >= 7), r: 15000000 }
);
HELP2.push(['🕳️ 뿌리 동굴', '메뉴나 밭 왼쪽 동굴 입구를 눌러요. 작물 도시락과 등불 기름으로 들어가 칸을 파요. 숫자는 둘레의 생물 수예요. 기력이 다하기 전에 짐을 챙겨 올라오면 모두 가져와요. 4층마다 지킴이가 있어요.']);
HELP2.push(['🌷 조경 의뢰', '메뉴나 밭 오른쪽 전시 화단을 눌러요. 손님의 조건을 지키며 조각을 놓으면 별을 받아요. 조각 점수는 이웃에 따라 달라지니 칸 점수 보기를 켜 보세요. 별 하나마다 판매가가 0.2% 올라요.']);
// 테스트 창구
Object.assign(window.__gardenTest, {
  GDATA, RCUI, LDUI, rcStart, rcDig, rcCanDig, rcChase, rcStrike, rcChoose, rcUseItem, rcDescend, rcFinish, rcUpgrade, rcBuyItem, rcMakeFloor, rcOilSync, rcTapCell,
  ldOpen, ldPlace, ldUndo, ldReset, ldSubmit, ldEvaluate, ldDailyJob, ldSetShow, ldBuildShow, openPanel
});

/* ============================================================
   🌾 밭 연구소 (1) 규칙: 이웃 궁합 · 돌려짓기 · 밭 등급
   - 붙어 있는 작물의 갈래가 잘 맞으면 판매가와 성장이 올라요
   - 지난번과 다른 갈래를 심으면 돌려짓기 보너스가 쌓여요
   - 밭 한 칸씩 흙을 개량할 수 있어요 (환생하면 흙은 처음으로)
   ============================================================ */
const FD = {
  comp: [], giants: [], wait: {}, frames: [], cutting: false, cardPlot: -1, cardKey: '', card: null,
  sel: -1, tab: 'map', t: 0, mapT: 0, barHtml: null, panelOn: false, mapKey: '', sign: null, signFor: -1,
  arrow: null, mark: null, money: 0, warned: 0
};
const FD_NONE = { sell: 0, grow: 0, keys: [] };
const FD_BLANK = () => ({ last: {}, rotLv: {}, grade: {}, pairs: {}, giantKinds: {}, giants: 0, compH: 0, rotH: 0, upgrades: 0, planned: 0, claim: {}, plans: [null, null, null], day: null, streak: 0, lastFull: '', records: {}, bees: 0, coach: {} });
extendDefault({ field: FD_BLANK() });
SAVE_FIX.push(s => {
  const b = FD_BLANK();
  if (!s.field || typeof s.field !== 'object' || Array.isArray(s.field)) s.field = b;
  ['last', 'rotLv', 'grade', 'pairs', 'giantKinds', 'claim', 'records', 'coach'].forEach(k => { if (!s.field[k] || typeof s.field[k] !== 'object' || Array.isArray(s.field[k])) s.field[k] = {}; });
  ['giants', 'compH', 'rotH', 'upgrades', 'planned', 'streak', 'bees'].forEach(k => { s.field[k] = Math.max(0, s.field[k] | 0); });
  if (!Array.isArray(s.field.plans)) s.field.plans = b.plans;
  if (typeof s.field.lastFull !== 'string') s.field.lastFull = '';
  const d = s.field.day;
  if (!d || typeof d !== 'object' || typeof d.date !== 'string' || !d.base || !d.done) s.field.day = null;
  s.field.plans = [0, 1, 2].map(k => (Array.isArray(s.field.plans[k]) ? s.field.plans[k].slice(0, MAXPL) : null));
});
const fdFam = id => GDATA.FAMILIES[GDATA.familyOf(id)];
const fdGrade = i => Math.max(0, Math.min(GDATA.GRADES.length - 1, S.field.grade[i] | 0));
const fdBoard = () => S.plots.map((p, i) => (p && i < S.unlocked && CMAP[p.s] ? p.s : null));
const fdRot = i => (S.plots[i] ? Math.min(GDATA.ROT_MAX, S.plots[i].rot | 0) : 0);
function fdRefresh() {
  const board = fdBoard();
  for (let i = 0; i < MAXPL; i++) FD.comp[i] = board[i] ? GDATA.companion(board, COLS, i) : FD_NONE;
}
// 이 칸에서 지금 수확하면 붙는 판매가 배수
function fdSellMul(i) {
  const c = FD.comp[i] || FD_NONE;
  return (1 + c.sell) * (1 + GDATA.ROT_STEP * fdRot(i)) * (1 + GDATA.GRADES[fdGrade(i)].sell);
}
GROW_MULS.push(i => 1 + (FD.comp[i] || FD_NONE).grow + GDATA.GRADES[fdGrade(i)].grow);
MUT_HOOKS.push((pl, list) => {
  const i = S.plots.indexOf(pl);
  if (i >= 0 && fdGrade(i) >= 3 && Math.random() < 0.02) list.push(GOLD_MUT);
});
PLANT_HOOKS.push((i, id) => {
  const last = S.field.last[i], fam = GDATA.familyOf(id);
  if (last) S.field.rotLv[i] = last !== fam ? Math.min(GDATA.ROT_MAX, (S.field.rotLv[i] | 0) + 1) : 0;
  S.plots[i].rot = S.field.rotLv[i] | 0;
  fdRefresh();
  fdBurst(i, 0x8a5a2a, 5, 1.6);
});
HARVEST_HOOKS.push((i, c, m, v) => {
  const comp = FD.comp[i] || FD_NONE, out = Math.floor(v * fdSellMul(i));
  if (comp.keys.length) {
    S.field.compH++;
    comp.keys.forEach(k => {
      if (S.field.pairs[k]) { S.field.pairs[k]++; return; }
      S.field.pairs[k] = 1;
      const p = GDATA.PAIR_MAP[k];
      SBX.banner('🤝 새 궁합 발견: ' + p.n + '<br><small style="font-size:14px">' + GDATA.FAMILIES[p.a].e + ' + ' + GDATA.FAMILIES[p.b].e + ' · 판매 +' + Math.round(p.sell * 100) + '%</small>', 2600);
      Snd.hatch();
    });
  }
  if (fdRot(i)) S.field.rotH++;
  S.field.last[i] = GDATA.familyOf(c.id);
  fdBurst(i, c.c, m.k > 1 ? 14 : 8, 3.2);
  fdFloat(i, (m.k > 1 ? '✨' : '+') + SBX.fmt(out), m.k > 1 ? '#fde047' : comp.keys.length ? '#86efac' : '#ffffff');
  return out;
});

/* ---------- 수확 조각과 떠오르는 숫자 (미리 만들어 두고 돌려 써요) ---------- */
const FDFX = { bits: [], texts: [], next: 0 };
(function () {
  const geo = new T.BoxGeometry(0.16, 0.16, 0.16);
  for (let k = 0; k < 48; k++) {
    const m = new T.Mesh(geo, pmat(0xffffff));
    m.visible = false; scene.add(m);
    FDFX.bits.push({ m, t: 0, vx: 0, vy: 0, vz: 0 });
  }
  for (let k = 0; k < 6; k++) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const tex = new T.CanvasTexture(c);
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    s.scale.set(3.2, 0.8, 1); s.visible = false; s.renderOrder = 5; scene.add(s);
    FDFX.texts.push({ s, c, tex, t: 0 });
  }
})();
function fdBurst(i, color, n, power) {
  const p = tiles[i].position, mat = pmat(color);
  for (let k = 0; k < n; k++) {
    const b = FDFX.bits[FDFX.next]; FDFX.next = (FDFX.next + 1) % FDFX.bits.length;
    b.m.material = mat; b.m.visible = true; b.t = rand(0.5, 0.8);
    b.m.position.set(p.x + rand(-0.4, 0.4), 0.9, p.z + rand(-0.4, 0.4));
    b.vx = rand(-1, 1) * power * 0.7; b.vz = rand(-1, 1) * power * 0.7; b.vy = rand(1.2, 1.8) * power;
  }
}
function fdFloat(i, text, color) {
  const f = FDFX.texts.find(x => x.t <= 0);
  if (!f) return;
  const g = f.c.getContext('2d');
  g.clearRect(0, 0, 256, 64);
  g.font = '900 38px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 7; g.strokeStyle = '#0f172a'; g.strokeText(text, 128, 34);
  g.fillStyle = color; g.fillText(text, 128, 34);
  f.tex.needsUpdate = true; f.t = 1.1;
  f.s.position.set(tiles[i].position.x, 2.1, tiles[i].position.z);
  f.s.visible = true;
}
function fdFxStep(dt) {
  FDFX.bits.forEach(b => {
    if (b.t <= 0) return;
    b.t -= dt; b.vy -= 12 * dt;
    b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt;
    b.m.rotation.x += dt * 8; b.m.rotation.y += dt * 6;
    if (b.t <= 0 || b.m.position.y < 0.2) { b.m.visible = false; b.t = 0; }
  });
  FDFX.texts.forEach(f => {
    if (f.t <= 0) return;
    f.t -= dt; f.s.position.y += dt * 1.3;
    f.s.material.opacity = Math.min(1, f.t * 2);
    if (f.t <= 0) f.s.visible = false;
  });
}

/* ============================================================
   🌾 밭 연구소 (2) 거대 작물: 같은 작물 2×2 가 함께 익으면 하나로 합쳐져요
   - 세 번 두드려 자르면 네 칸을 거두고, 네 칸 값만큼 덤을 한 번 더 받아요
   ============================================================ */
const fdGiantAt = i => FD.giants.find(g => g.cells.includes(i));
const fdCrowAt = i => PEST.crows.some(c => c.i === i && c.state !== 'leave');
const fdCanMerge = i => { const p = S.plots[i]; return p && i < S.unlocked && CMAP[p.s] && !p.bug && prog(p) >= 1 && !fdCrowAt(i); };
function fdMakeGiant(id, cells) {
  const mesh = buildPlant(CMAP[id]), a = tiles[cells[0]].position, b = tiles[cells[3]].position;
  mesh.userData.sprout.visible = false;
  mesh.position.set((a.x + b.x) / 2, 0.3, (a.z + b.z) / 2);
  mesh.scale.setScalar(0.4);
  scene.add(mesh);
  const g = { id, cells, mesh, hits: 0, shake: 0, grow: 0 };
  xpTappable(mesh, () => (tool === 'look' ? fdShowCard(cells[0]) : fdChop(g)));
  cells.forEach(i => { if (plants[i]) plants[i].g.visible = false; });
  FD.giants.push(g);
  SBX.banner('👑 거대 ' + CMAP[id].n + ' 등장!<br><small style="font-size:14px">' + GDATA.GIANT_HITS + '번 두드려 자르면 값이 두 배</small>', 2600);
  Snd.hatch();
  cells.forEach(i => fdBurst(i, 0xfde047, 6, 3));
  return g;
}
function fdDropGiant(g) {
  const k = FD.giants.indexOf(g);
  if (k < 0) return;
  FD.giants.splice(k, 1);
  xpUntap(g.mesh); scene.remove(g.mesh);
  g.cells.forEach(i => { if (plants[i]) plants[i].g.visible = true; });
}
function fdUpdateGiants(dt) {
  FD.giants.slice().forEach(g => { if (!g.cells.every(i => fdCanMerge(i) && S.plots[i].s === g.id)) fdDropGiant(g); });
  const board = S.plots.map((p, i) => (!fdGiantAt(i) && fdCanMerge(i) ? p.s : null)), found = {};
  GDATA.squares(board, COLS).forEach(q => {
    const key = q.id + ':' + q.cells[0];
    found[key] = (FD.wait[key] || 0) + dt;
    if (found[key] >= 4) { fdMakeGiant(q.id, q.cells); delete found[key]; }
  });
  FD.wait = found;
}
function fdGiantStep(dt) {
  FD.giants.forEach(g => {
    g.grow = Math.min(1, g.grow + dt * 1.6);
    g.shake = Math.max(0, g.shake - dt * 3);
    g.mesh.scale.setScalar(0.6 + g.grow * 1.8 - g.hits * 0.08);
    g.mesh.rotation.z = Math.sin(performance.now() / 30) * 0.18 * g.shake;
    g.mesh.userData.fruit.position.y = Math.abs(Math.sin(performance.now() / 420)) * 0.08;
  });
}
function fdChop(g) {
  if (!FD.giants.includes(g)) return false;
  const c = CMAP[g.id];
  g.hits++; g.shake = 1;
  g.cells.forEach(i => fdBurst(i, c.c, 4, 2.6));
  Snd.tone(220 + g.hits * 90, 0.12, 'square', 0.07, -80);
  if (g.hits < GDATA.GIANT_HITS) { SBX.toast('🪓 ' + c.e + ' 거대 ' + c.n + ' 자르는 중… ' + g.hits + '/' + GDATA.GIANT_HITS, '#fdba74'); return true; }
  let total = 0, n = 0;
  FD.cutting = true;
  try { g.cells.forEach(i => { const r = harvest(i); if (r) { total += r.v; n++; } }); } finally { FD.cutting = false; }
  fdDropGiant(g);
  if (!n) return false;
  S.bag.push({ n: '👑 거대 ' + c.n, e: c.e, v: total, id: c.id });
  if (S.bag.length > 500) S.bag.shift();
  S.field.giants++; S.field.giantKinds[c.id] = 1;
  const w = fdWeigh(g, total);
  fdFloat(g.cells[0], '👑 ' + w.kg.toFixed(1) + 'kg', '#fde047');
  SBX.toast('👑 거대 ' + c.n + ' ' + w.kg.toFixed(1) + 'kg' + (w.fresh ? ' · 새 기록!' : ' (최고 ' + w.best.toFixed(1) + 'kg)') + ' · 덤 💰 ' + SBX.fmt(total) + (w.prize ? ' · 메달 상금 💰 ' + SBX.fmt(w.prize) : ''), '#fde047');
  Snd.sell(); checkAch(); persist(); refreshBar();
  return true;
}
// 거대 작물은 직접 잘라야 해요 (전체 수확·펫·로봇은 건너뛰어요)
const _fdHarvest = harvest;
harvest = function (i) {
  if (!FD.cutting && fdGiantAt(i)) {
    if (Date.now() - FD.warned > 20000) { FD.warned = Date.now(); setTimeout(() => SBX.toast('👑 거대 작물은 직접 눌러서 잘라요!', '#fde047'), 1200); }
    return false;
  }
  return _fdHarvest(i);
};
const _fdProtected = protectedFromCrow;
protectedFromCrow = function (i) { return !!fdGiantAt(i) || _fdProtected(i); };

/* ============================================================
   🌾 밭 연구소 (3) 밭 개량 · 밭 정보 카드 · 밭 넓히기
   ============================================================ */
const fdFrameGeo = new T.RingGeometry(1.34, 1.52, 4, 1);
const fdFrameMats = GDATA.GRADES.map(g => new T.MeshBasicMaterial({ color: g.color || 0xffffff }));
function fdFrame(mat, i, y) {
  const m = new T.Mesh(fdFrameGeo, mat);
  m.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
  m.position.set(tiles[i].position.x, y, tiles[i].position.z);
  scene.add(m);
  return m;
}
function fdRefreshFrames() {
  for (let i = 0; i < MAXPL; i++) {
    const g = i < S.unlocked ? fdGrade(i) : 0;
    if (!g) { if (FD.frames[i]) { scene.remove(FD.frames[i]); FD.frames[i] = null; } continue; }
    if (!FD.frames[i]) FD.frames[i] = fdFrame(fdFrameMats[g], i, 0.315);
    FD.frames[i].material = fdFrameMats[g];
  }
}
function fdUpCost(i) {
  const g = fdGrade(i) + 1;
  if (g >= GDATA.GRADES.length) return 0;
  let owned = 0;
  for (let j = 0; j < S.unlocked; j++) if (fdGrade(j) >= g) owned++;
  return GDATA.gradeCost(g, owned);
}
function fdUpgrade(i) {
  const cost = fdUpCost(i);
  if (!cost || i >= S.unlocked) return false;
  if (S.money < cost) { SBX.toast('💰 ' + SBX.fmt(cost) + ' 골드가 필요해요'); Snd.no(); return false; }
  S.money -= cost; S.field.grade[i] = fdGrade(i) + 1; S.field.upgrades++;
  const g = GDATA.GRADES[fdGrade(i)];
  SBX.toast(g.e + ' ' + g.n + '으로 개량했어요!', '#86efac');
  Snd.hatch(); fdBurst(i, g.color, 14, 3); fdRefreshFrames(); persist(); refreshBar();
  return true;
}
function fdBuyPlot() {
  if (S.unlocked >= MAXPL) return false;
  const c = plotCost(S.unlocked + 1);
  if (S.money < c) { SBX.toast('밭을 넓히려면 💰 ' + SBX.fmt(c) + ' 골드가 필요해요'); Snd.no(); return false; }
  S.money -= c; S.unlocked++;
  refreshTiles(weather.t === 'rain' || weather.t === 'thunder');
  fdBurst(S.unlocked - 1, 0x86efac, 14, 3);
  SBX.toast('🟫 새 밭이 생겼어요! (' + S.unlocked + '칸)', '#86efac');
  Snd.plant(); persist(); refreshBar();
  return true;
}
const fdTimeLeft = pl => Math.max(0, Math.ceil((pl.rg2 ? CMAP[pl.s].rg : CMAP[pl.s].dur) * (1 - prog(pl))));
const fdClockText = s => (s >= 3600 ? Math.floor(s / 3600) + '시간 ' + Math.floor(s % 3600 / 60) + '분' : s >= 60 ? Math.floor(s / 60) + '분 ' + (s % 60) + '초' : s + '초');
// 카드와 밭 지도가 함께 쓰는 설명: body 는 내용이 바뀔 때만, time 은 매번 새로 써요
function fdInfo(i) {
  if (i >= S.unlocked) {
    const next = i === S.unlocked, c = plotCost(S.unlocked + 1);
    return { title: '🔒 잠긴 밭', time: '', body: '<small>' + (next ? '바로 다음에 넓힐 수 있는 밭이에요.' : '밭은 차례대로 넓어져요.') + '</small>', acts: [['buy', '밭 넓히기 💰' + SBX.fmt(c), S.money < c]] };
  }
  const pl = S.plots[i], g = GDATA.GRADES[fdGrade(i)], acts = [], lines = [];
  let title = '🟫 빈 밭', time = '';
  if (pl && CMAP[pl.s]) {
    const c = CMAP[pl.s], fam = fdFam(c.id), comp = FD.comp[i] || FD_NONE, giant = fdGiantAt(i);
    title = c.e + ' ' + (giant ? '거대 ' : '') + c.n + ' <small>' + fam.e + fam.n + '</small>';
    time = prog(pl) >= 1 ? '✨ 다 자랐어요' : '⏱️ ' + fdClockText(fdTimeLeft(pl)) + ' 남음 (' + Math.floor(prog(pl) * 100) + '%)';
    lines.push('💰 예상 값 ' + SBX.fmt(Math.floor(c.sell * fdSellMul(i))) + ' <small>(변이·크기 전)</small>');
    comp.keys.forEach(k => { const p = GDATA.PAIR_MAP[k]; lines.push('🤝 ' + (S.field.pairs[k] ? p.n : '새 궁합!') + ' <small>판매 +' + Math.round(p.sell * 100) + '%' + (p.grow ? ' · 성장 +' + Math.round(p.grow * 100) + '%' : '') + '</small>'); });
    if (!comp.keys.length) lines.push('<small>옆에 어울리는 갈래를 심으면 궁합 보너스가 생겨요</small>');
    if (fdRot(i)) lines.push('🔁 돌려짓기 ' + fdRot(i) + '단계 <small>판매 +' + Math.round(GDATA.ROT_STEP * fdRot(i) * 100) + '%</small>');
    lines.push(fdWeatherNote(c.id));
    if (pl.bee) lines.push('🐝 꽃가루를 묻혀서 다음 수확 +25%');
    if (pl.bug) lines.push('🐞 벌레가 있어요! 밭을 눌러 잡아요');
    if (prog(pl) >= 1) acts.push(giant ? ['chop', '🪓 자르기 ' + giant.hits + '/' + GDATA.GIANT_HITS] : ['harv', '🧺 수확']);
  } else {
    const last = S.field.last[i], sel = CMAP[S.sel];
    if (S.weeds[i]) { title = '🌿 잡초가 난 밭'; acts.push(['weed', '🌿 뽑기']); }
    else if ((S.seeds[S.sel] | 0) > 0) acts.push(['plant', sel.e + ' 심기 (' + S.seeds[S.sel] + ')']);
    else if (!sel.hybrid) acts.push(['seed', '🛒 ' + sel.e + ' 씨앗 5개 💰' + SBX.fmt(sel.price * 5), S.money < sel.price || stockOf(S.sel) < 1]);
    if (last) lines.push('<small>지난 작물: ' + GDATA.FAMILIES[last].e + GDATA.FAMILIES[last].n + ' — 다른 갈래를 심으면 돌려짓기 +1</small>');
  }
  lines.push(g.e + ' ' + g.n + (g.grow ? ' <small>성장 +' + Math.round(g.grow * 100) + '%' + (g.sell ? ' · 판매 +' + Math.round(g.sell * 100) + '%' : '') + '</small>' : ''));
  const cost = fdUpCost(i);
  if (cost) acts.push(['up', '⬆️ ' + GDATA.GRADES[fdGrade(i) + 1].n + ' 💰' + SBX.fmt(cost), S.money < cost]);
  return { title, time, body: lines.join('<br>'), acts };
}
function fdAct(i, a) {
  if (a === 'buy') return fdBuyPlot();
  if (a === 'up') return fdUpgrade(i);
  if (a === 'chop') { const g = fdGiantAt(i); return g ? fdChop(g) : false; }
  if (a === 'weed') return pestTap(i);
  if (a === 'seed') return fdBuySeed(S.sel, 5);
  if (a === 'harv') { const r = harvest(i); if (r) { SBX.toast(r.c.e + ' ' + r.c.n + ' 수확! 💰 ' + SBX.fmt(r.v), '#86efac'); persist(); refreshBar(); } return !!r; }
  if (a === 'plant') { const ok = plantAt(i, S.sel); if (ok) { persist(); refreshBar(); } return ok; }
  return false;
}
const fdActButtons = (info, attr) => info.acts.map(a => '<button class="btn ' + (a[0] === 'up' || a[0] === 'buy' ? 'o' : 'g') + '" data-' + attr + '="' + a[0] + '" ' + (a[2] ? 'disabled' : '') + '>' + a[1] + '</button>').join('');
function fdShowCard(i) {
  FD.cardPlot = i; FD.cardKey = '';
  fdPaintCard();
  document.body.classList.add('fdCardOn');
}
function fdCloseCard() {
  FD.cardPlot = -1;
  document.body.classList.remove('fdCardOn');
  if (FD.card) FD.card.style.display = 'none';
  if (FD.mark) FD.mark.visible = false;
}
function fdPaintCard() {
  const i = FD.cardPlot;
  if (!FD.card || i < 0) return;
  const info = fdInfo(i), key = i + info.title + info.body + JSON.stringify(info.acts);
  if (key !== FD.cardKey) {
    FD.cardKey = key;
    FD.card.innerHTML = '<div class="fdHead"><b>' + info.title + '</b><button class="btn r" data-fdx>✕</button></div><div class="fdTime"></div><div class="fdBody">' + info.body + '</div><div class="fdActs">' + fdActButtons(info, 'fda') + '</div>';
    FD.card.querySelector('[data-fdx]').onclick = fdCloseCard;
    FD.card.querySelectorAll('[data-fda]').forEach(b => b.onclick = () => { fdAct(FD.cardPlot, b.dataset.fda); fdPaintCard(); });
  }
  FD.card.querySelector('.fdTime').textContent = info.time;
  FD.card.style.display = 'block';
  if (!FD.mark) FD.mark = fdFrame(new T.MeshBasicMaterial({ color: 0xff4fd8 }), i, 0.33);
  FD.mark.visible = true;
  FD.mark.position.set(tiles[i].position.x, 0.33, tiles[i].position.z);
}
// 탭: 거대 작물 → 자르기, 돋보기·자라는 작물 → 정보 카드, 잠긴 밭 → 넓히기 안내
const _fdTap = tap;
tap = function (i) {
  if (i >= S.unlocked) { fdShowCard(i); return; }
  const pl = S.plots[i], giant = fdGiantAt(i);
  if (tool === 'look') { fdShowCard(i); return; }
  if (giant) { fdChop(giant); return; }
  if (pl && tool === 'seed' && !S.gear.can && !pl.bug && prog(pl) < 1 && !fdCrowAt(i)) { fdShowCard(i); return; }
  fdCloseCard();
  _fdTap(i);
};
function fdToggleLook() {
  tool = tool === 'look' ? 'seed' : 'look';
  if (tool === 'look') SBX.toast('🔍 밭을 누르면 정보를 보여 줘요 (다시 누르면 끝)', '#7dd3fc');
  else fdCloseCard();
  if (UI.btnLook) UI.btnLook.classList.toggle('g', tool === 'look');
  refreshBar();
}
// 다음에 넓힐 밭 위의 팻말
function fdSignSync() {
  const want = S.unlocked < MAXPL ? S.unlocked : -1;
  if (want === FD.signFor) return;
  FD.signFor = want;
  if (want < 0) { if (FD.sign) FD.sign.visible = false; return; }
  if (!FD.sign) {
    const c = document.createElement('canvas'); c.width = 192; c.height = 80;
    FD.sign = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true }));
    FD.sign.scale.set(2.2, 0.92, 1); scene.add(FD.sign);
  }
  const tex = FD.sign.material.map, g = tex.image.getContext('2d');
  g.clearRect(0, 0, 192, 80);
  g.fillStyle = 'rgba(15,23,42,.85)'; g.fillRect(4, 8, 184, 64);
  g.fillStyle = '#fde68a'; g.font = '900 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('🔒 ' + SBX.fmt(plotCost(want + 1)), 96, 42);
  tex.needsUpdate = true;
  FD.sign.position.set(tiles[want].position.x, 1.1, tiles[want].position.z);
  FD.sign.visible = true;
}

/* ============================================================
   🌾 밭 연구소 (4) 심기 도안 · 궁합 맞춰 심기
   ============================================================ */
function fdSavePlan(k) {
  const ids = S.plots.slice(0, S.unlocked).map(p => (p ? p.s : null));
  if (!ids.some(Boolean)) { SBX.toast('밭에 작물을 심은 다음에 저장해요'); return false; }
  S.field.plans[k] = ids; persist();
  SBX.toast('🗺️ 도안 ' + (k + 1) + '에 지금 밭 모양을 저장했어요', '#86efac'); Snd.plant();
  return true;
}
const fdPlanSlots = k => (S.field.plans[k] || []).map((id, i) => ({ id, i })).filter(x => x.id && CMAP[x.id] && x.i < S.unlocked && !S.plots[x.i] && !S.weeds[x.i]);
// 모자란 씨앗과 값: 상점 재고와 가진 돈 안에서만 살 수 있어요
function fdPlanShort(k) {
  const need = {};
  fdPlanSlots(k).forEach(x => { need[x.id] = (need[x.id] || 0) + 1; });
  const list = [];
  let cost = 0, money = S.money;
  Object.keys(need).forEach(id => {
    const short = need[id] - (S.seeds[id] | 0), c = CMAP[id];
    if (short <= 0) return;
    const n = Math.max(0, Math.min(short, stockOf(id), Math.floor(money / c.price)));
    money -= n * c.price; cost += n * c.price;
    list.push({ id, short, n });
  });
  return { list, cost };
}
function fdApplyPlan(k, buy) {
  if (buy) {
    fdPlanShort(k).list.forEach(x => {
      if (!x.n) return;
      S.money -= x.n * CMAP[x.id].price; S.stock[x.id] -= x.n; S.seeds[x.id] = (S.seeds[x.id] | 0) + x.n;
    });
  }
  let n = 0;
  fdPlanSlots(k).forEach(x => { if ((S.seeds[x.id] | 0) > 0 && plantAt(x.i, x.id)) n++; });
  S.field.planned += n;
  if (n) { SBX.toast('🌱 도안대로 ' + n + '칸 심었어요', '#86efac'); checkAch(); }
  else SBX.toast('심을 빈 밭이나 씨앗이 없어요');
  persist(); refreshBar();
  return n;
}
// 가진 씨앗 중에서 이 칸에 가장 잘 맞는 것을 골라요
function fdBestSeed(board, i, ids) {
  const near = tileNeighbors(i).filter(j => j !== i && board[j]);
  const before = near.reduce((a, j) => a + GDATA.companion(board, COLS, j).sell, 0);
  let best = null, top = -1;
  ids.forEach(id => {
    board[i] = id;
    const me = GDATA.companion(board, COLS, i), after = near.reduce((a, j) => a + GDATA.companion(board, COLS, j).sell, 0);
    const last = S.field.last[i];
    const score = me.sell + me.grow + (after - before) + (last && last !== GDATA.familyOf(id) ? GDATA.ROT_STEP : 0) + (id === S.sel ? 0.001 : 0);
    if (score > top) { top = score; best = id; }
  });
  board[i] = null;
  return best;
}
function fdSmartPlant() {
  const board = fdBoard();
  let n = 0;
  for (let i = 0; i < S.unlocked; i++) {
    if (S.plots[i] || S.weeds[i]) continue;
    const ids = Object.keys(S.seeds).filter(id => CMAP[id] && (S.seeds[id] | 0) > 0);
    if (!ids.length) break;
    const id = fdBestSeed(board, i, ids);
    if (id && plantAt(i, id)) { board[i] = id; n++; }
  }
  SBX.toast(n ? '✨ 궁합을 맞춰 ' + n + '칸 심었어요' : '심을 씨앗이나 빈 밭이 없어요', n ? '#86efac' : undefined);
  if (n) { persist(); refreshBar(); }
  return n;
}

/* ============================================================
   🌾 밭 연구소 (5) 화면: 밭 지도 · 도안 · 궁합 도감 · 연구 과제
   ============================================================ */
const FD_TABS = [['map', '🗺️ 지도'], ['day', '📅 오늘'], ['plan', '📐 도안'], ['pair', '🤝 궁합'], ['rec', '🏆 품평'], ['goal', '🔬 연구']];
const fdFound = () => Object.keys(S.field.pairs).filter(k => GDATA.PAIR_MAP[k]).length;
const fdValue = k => (k === 'pairs' ? fdFound() : k === 'giantKinds' ? Object.keys(S.field.giantKinds).length : S.field[k] | 0);
const fdReady = q => !S.field.claim[q.id] && fdValue(q.k) >= q.n;
function fdClaim(id) {
  const q = GDATA.RESEARCH.find(x => x.id === id);
  if (!q || !fdReady(q)) return false;
  S.field.claim[id] = 1; S.money += q.r; if (q.sprout) S.sprouts += q.sprout;
  persist(); refreshBar(); Snd.sell();
  SBX.toast('🔬 ' + q.t + ' · 💰 ' + SBX.fmt(q.r) + (q.sprout ? ' · 🌱 +' + q.sprout : ''), '#fde047');
  return true;
}
function fdCellHtml(i) {
  if (i >= S.unlocked) return i === S.unlocked ? '🔒<small>+1</small>' : '🔒';
  const pl = S.plots[i];
  if (!pl || !CMAP[pl.s]) return S.weeds[i] ? '🌿' : '<small>빈 밭</small>';
  const comp = FD.comp[i] || FD_NONE, state = pl.bug ? '🐞' : fdGiantAt(i) ? '👑' : prog(pl) >= 1 ? '✨' : Math.floor(prog(pl) * 100) + '%';
  return CMAP[pl.s].e + '<small>' + state + (comp.keys.length ? ' 🤝' : '') + (fdRot(i) ? '🔁' : '') + '</small>';
}
function fdMapHtml() {
  const n = Math.min(MAXPL, Math.ceil((S.unlocked + 1) / COLS) * COLS);
  let ripe = 0, pairs = 0;
  for (let i = 0; i < S.unlocked; i++) { const p = S.plots[i]; if (p && CMAP[p.s]) { if (prog(p) >= 1) ripe++; if ((FD.comp[i] || FD_NONE).keys.length) pairs++; } }
  let h = xpNote('밭 ' + S.unlocked + '/' + MAXPL + '칸 · ✨ 다 자람 ' + ripe + ' · 🤝 궁합 ' + pairs + '칸. 칸을 눌러 살펴보세요.');
  h += fdTipHtml() + '<div class="fdMap">';
  for (let i = 0; i < n; i++) {
    const g = GDATA.GRADES[fdGrade(i)];
    h += '<button data-fdm="' + i + '" class="' + (i >= S.unlocked ? 'lock' : '') + (FD.sel === i ? ' sel' : '') + '"' + (g.color ? ' style="border-color:#' + g.color.toString(16).padStart(6, '0') + '"' : '') + '>' + fdCellHtml(i) + '</button>';
  }
  h += '</div>';
  if (FD.sel >= 0) {
    const info = fdInfo(FD.sel);
    h += '<div class="fdDetail"><b>' + info.title + '</b> <span class="fdTime">' + info.time + '</span><div class="fdBody">' + info.body + '</div><div class="fdActs">' + fdActButtons(info, 'fdd') + '</div></div>';
  }
  return h + '<div class="fdActs"><button class="btn g" data-fds="1">✨ 가진 씨앗으로 궁합 맞춰 심기</button></div>';
}
function fdPlanHtml() {
  let h = xpNote('지금 밭 모양을 저장해 두면, 빈 밭에 똑같이 다시 심을 수 있어요. 2×2 로 같은 작물을 두면 거대 작물 도안이 돼요.');
  [0, 1, 2].forEach(k => {
    const plan = S.field.plans[k];
    let body = '<b>📐 도안 ' + (k + 1) + '</b><br>';
    if (!plan) { h += xpRow(body + '<small>비어 있어요</small>', xpBtn('fdsave', k, '💾 지금 밭 저장', false, 'g')); return; }
    const count = {};
    plan.forEach(id => { if (id && CMAP[id]) count[id] = (count[id] || 0) + 1; });
    body += '<small>' + Object.keys(count).map(id => CMAP[id].e + '×' + count[id]).join(' ') + '</small>';
    const slots = fdPlanSlots(k).length, short = fdPlanShort(k);
    if (short.list.length) body += '<br><small>모자람: ' + short.list.map(x => CMAP[x.id].e + x.short + (x.n < x.short ? '(살 수 있는 ' + x.n + ')' : '')).join(' ') + '</small>';
    let btns = xpBtn('fdrun', k, '🌱 심기 ' + slots + '칸', !slots, 'g') + ' ';
    if (short.cost) btns += xpBtn('fdbuy', k, '🛒 사서 심기 💰' + SBX.fmt(short.cost), false, 'o') + ' ';
    h += xpRow(body, btns + xpBtn('fdsave', k, '💾 덮어쓰기', false));
  });
  return h;
}
function fdPairHtml() {
  let h = xpNote('발견 ' + fdFound() + ' / ' + GDATA.PAIRS.length + '. 상하좌우로 붙여 심고 수확하면 발견해요. 보너스는 칸마다 판매 +24%, 성장 +20% 까지.');
  h += GDATA.PAIRS.map(p => {
    const a = GDATA.FAMILIES[p.a], b = GDATA.FAMILIES[p.b], n = S.field.pairs[p.key] | 0;
    if (!n) return xpRow('❔ <b>???</b><br><small>' + a.e + a.n + ' + 무엇일까요? 힌트: ' + b.tip + '</small>', '<small>미발견</small>');
    return xpRow(a.e + b.e + ' <b>' + p.n + '</b><br><small>' + a.n + ' + ' + b.n + ' · ' + p.why + '</small>', '<small>판매 +' + Math.round(p.sell * 100) + '%' + (p.grow ? '<br>성장 +' + Math.round(p.grow * 100) + '%' : '') + '<br>' + n + '번</small>');
  }).join('');
  h += '<div style="margin:10px 0 4px"><b>🌿 작물 갈래</b></div>';
  h += Object.keys(GDATA.FAMILIES).map(f => {
    const fam = GDATA.FAMILIES[f];
    const list = GDATA.FAMILY_CROPS[f].filter(id => CMAP[id]).map(id => CMAP[id].e).join(' ');
    return xpRow(fam.e + ' <b>' + fam.n + '</b><br><small>' + list + '</small>', '');
  }).join('');
  return h;
}
function fdGoalHtml() {
  let h = xpNote('거대 작물 ' + S.field.giants + '개 · 궁합 수확 ' + S.field.compH + '개 · 돌려짓기 수확 ' + S.field.rotH + '개 · 밭 개량 ' + S.field.upgrades + '번');
  const order = GDATA.RESEARCH.slice().sort((a, b) => (fdReady(b) - fdReady(a)) || ((S.field.claim[a.id] | 0) - (S.field.claim[b.id] | 0)));
  return h + order.map(q => {
    const v = Math.min(q.n, fdValue(q.k)), done = S.field.claim[q.id];
    const left = q.e + ' ' + q.t + '<br><small>💰' + SBX.fmt(q.r) + (q.sprout ? ' · 🌱+' + q.sprout : '') + ' · ' + SBX.fmt(v) + '/' + SBX.fmt(q.n) + '</small>';
    return xpRow(left, done ? '✅' : xpBtn('fdc', q.id, '받기', !fdReady(q), 'g'));
  }).join('');
}
PANEL_EXT.field = function () {
  let h = '<div class="fdTabs">' + FD_TABS.map(t => xpBtn('fdt', t[0], t[1], false, FD.tab === t[0] ? 'g' : '')).join('') + '</div>';
  fdRefresh();
  h += ({ map: fdMapHtml, day: fdTaskHtml, plan: fdPlanHtml, pair: fdPairHtml, rec: fdRecordHtml, goal: fdGoalHtml }[FD.tab] || fdMapHtml)();
  xpPanel('field', '🌾 밭 연구소 <small style="opacity:.7">💰 ' + SBX.fmt(S.money) + '</small>', h);
  xpOn('fdt', 'field', t => { FD.tab = t; UI.box.scrollTop = 0; });
  xpOn('fdm', 'field', i => { FD.sel = +i; });
  xpOn('fdd', 'field', a => { fdAct(FD.sel, a); fdRefresh(); });
  xpOn('fds', 'field', fdSmartPlant);
  xpOn('fdsave', 'field', k => fdSavePlan(+k));
  xpOn('fdrun', 'field', k => fdApplyPlan(+k, false));
  xpOn('fdbuy', 'field', k => fdApplyPlan(+k, true));
  xpOn('fdc', 'field', fdClaim);
  xpOn('fdq', 'field', fdTaskClaim);
  xpOn('fdtip', 'field', k => fdUseTip(+k));
};
// 지도를 열어 둔 동안 글자만 새로 써요 (버튼을 다시 만들면 누르던 탭이 사라져요)
function fdMapTick() {
  UI.box.querySelectorAll('[data-fdm]').forEach(b => { const h = fdCellHtml(+b.dataset.fdm); if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; } });
  const t = UI.box.querySelector('.fdDetail .fdTime');
  if (t && FD.sel >= 0) t.textContent = fdInfo(FD.sel).time;
}
HUB.unshift(['field', '🌾', '밭 연구소', '지도·궁합·도안']);
HUB_DOTS.field = () => GDATA.RESEARCH.some(fdReady);
HELP2.unshift(['🌾 밭 연구소', '🗺️ 버튼을 누르면 밭 전체를 한눈에 볼 수 있어요. 어울리는 갈래를 붙여 심으면 궁합 보너스, 지난번과 다른 갈래를 심으면 돌려짓기 보너스가 붙어요.'],
  ['🐝 꽃가루 벌', '궁합이 맞는 밭에는 가끔 벌이 찾아와요. 벌을 누르면 그 칸의 다음 수확이 25% 비싸지고 꽃가루를 얻어요.'],
  ['💚 날씨 취향', '갈래마다 좋아하는 날씨가 있어요. 예보를 보고 맞춰 심으면 30% 빨리 자라요. 🔍 로 확인해요.'],
  ['👑 거대 작물', '같은 작물 4개를 2×2 네모로 심어 함께 익히면 거대 작물이 돼요. 세 번 두드려 자르면 값이 두 배! 전체 수확으로는 거둬지지 않아요.']);
ACHS.push(
  { id: 'fdg1', t: '첫 거대 작물', test: s => !!(s.field && s.field.giants >= 1), r: 3000 },
  { id: 'fdp6', t: '이웃 궁합 6가지 발견', test: s => !!(s.field && Object.keys(s.field.pairs || {}).length >= 6), r: 80000 },
  { id: 'fdgold', t: '황금 밭 만들기', test: s => !!(s.field && Object.values(s.field.grade || {}).some(g => g >= 3)), r: 1000000 }
);
const _fdRebirth = doRebirth;
doRebirth = function () {
  const r = _fdRebirth();
  if (r) {
    S.field.grade = {}; S.field.rotLv = {}; S.field.last = {};
    FD.giants.slice().forEach(fdDropGiant); FD.sel = -1; fdCloseCard(); fdRefresh(); fdRefreshFrames(); persist();
  }
  return r;
};

/* ============================================================
   🌾 밭 연구소 (6) 화면 정리 · 처음 하는 사람 안내 · 매 프레임
   - 왼쪽 알림은 한 줄로 묶고, 오른쪽 버튼은 두 칸씩, 아래 씨앗 줄은 조이스틱을 비켜요
   ============================================================ */
const FD_CSS = `
#joy{width:116px;height:116px;left:18px;bottom:calc(52px + env(safe-area-inset-bottom))}#joy i{left:35px;top:35px}
#fdLeft{position:absolute;left:8px;top:8px;z-index:5;display:flex;flex-direction:column;align-items:flex-start;gap:4px;max-width:min(46vw,330px);pointer-events:none}
#fdLeft>.chip,#fdLeft .fdRow>.chip{position:static}
#fdLeft .fdSky{line-height:1.45;font-size:12px}#fdLeft .fdSky div:first-child{font-size:13px}
.fdRow{display:flex;gap:4px;flex-wrap:wrap}.fdHide{display:none!important}
#fdRight{position:absolute;right:8px;top:8px;z-index:7;display:grid;grid-template-columns:repeat(6,26px);gap:5px}
#fdRight>.btn{grid-column:span 3;min-height:44px;padding:6px 2px;font-size:14px;white-space:nowrap}
#fdRight>.btn.wide{grid-column:span 6}#fdRight>.btn.third{grid-column:span 2;font-size:18px}
#fdBar{position:absolute;left:146px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:7;display:flex;gap:6px;overflow-x:auto;padding:4px;touch-action:pan-x}
#fdBar::before,#fdBar::after{content:'';margin:auto}#fdBar>.btn{flex:0 0 auto;min-height:54px}
body.fdPanel #toast{top:auto;bottom:4px}body.fdCardOn #toast{top:6px}body.fdPanel #banner{top:30px;font-size:19px}body.fdPanel #banner small{display:none}
.fdGlow{animation:fdGlow .9s ease-in-out infinite alternate}@keyframes fdGlow{from{box-shadow:0 0 0 0 #fde047}to{box-shadow:0 0 0 6px #fde04788}}
.fdPop{animation:fdPop .35s}@keyframes fdPop{40%{transform:scale(1.14);color:#fde047}}
#fdCard{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));width:min(340px,52vw);max-height:56vh;overflow:auto;z-index:8;display:none;background:#111a33f2;border:2px solid #ffffff44;border-radius:14px;padding:9px 10px;font-size:13px;line-height:1.55;touch-action:pan-y}
.fdHead{display:flex;justify-content:space-between;align-items:center;gap:6px}.fdHead .btn{min-width:44px;min-height:40px;padding:4px}
.fdTime{color:#fde68a;font-weight:800}.fdActs{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.fdActs .btn{flex:1 1 auto;min-height:44px;font-size:13px;padding:6px 8px}
.fdTabs{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-bottom:8px}.fdTabs .btn{min-height:44px;padding:4px 0!important}
.fdTip{display:block;width:100%;min-height:44px;margin:0 0 5px;padding:6px 10px;border:2px solid #38bdf866;border-radius:10px;background:#0c4a6e;color:#fff;font-weight:800;font-size:12px;text-align:left}
.fdMap{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
.fdMap button{min-height:48px;border:3px solid #ffffff22;border-radius:9px;background:#7a5030;color:#fff;font-size:20px;font-weight:800;padding:1px;line-height:1.15}
.fdMap button small{display:block;font-size:10px}.fdMap button.lock{background:#334155}.fdMap button.sel{outline:3px solid #ff4fd8}
.fdDetail{margin-top:8px;padding:8px 10px;border-radius:10px;background:#ffffff12;font-size:13px;line-height:1.6}
#fdCoach{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));width:min(330px,50vw);z-index:8;display:none;background:#0c4a6ef2;border:2px solid #38bdf8;border-radius:14px;padding:9px 11px;font-size:13px;line-height:1.5}`;
function fdLayoutHud() {
  const hud = document.getElementById('hud');
  const css = document.createElement('style'); css.textContent = FD_CSS; document.head.appendChild(css);
  // 왼쪽: 돈·가방 / 하늘(날씨·계절·예보) / 축제 / 다음 목표
  const left = el('div', { id: 'fdLeft' }), row = el('div', { className: 'fdRow' }), sky = el('div', { className: 'chip fdSky' });
  [UI.money, UI.bag].forEach(c => { c.style.cssText = 'font-size:15px'; row.appendChild(c); });
  [UI.weather, UI.season, UI.fore].forEach(c => { c.className = ''; c.style.cssText = ''; sky.appendChild(c); });
  left.append(row, sky);
  if (UI.fest) { UI.fest.style.cssText = 'font-size:12px;pointer-events:auto;cursor:pointer'; UI.fest.onclick = () => { if (!UI.cur) openPanel('fest'); }; left.appendChild(UI.fest); }
  if (gdChip) { gdChip.style.cssText = 'font-size:11px;line-height:1.4;pointer-events:auto;cursor:pointer;display:none'; left.appendChild(gdChip); }
  UI.stock.classList.add('fdHide'); UI.pets.classList.add('fdHide');
  hud.appendChild(left);
  // 오른쪽: 자주 쓰는 것만 두고 기록·설정은 메뉴 안으로
  const col = UI.btnShop.parentElement, small = UI.btnQ.parentElement;
  col.id = 'fdRight'; col.style.cssText = '';
  UI.btnLook = el('button', { className: 'btn third', title: '밭 살펴보기' }, '🔍');
  UI.btnMap = el('button', { className: 'btn third', title: '밭 지도' }, '🗺️');
  UI.btnQ.className = 'btn third'; UI.btnQ.style.cssText = '';
  [UI.btnShop, UI.btnMenu, UI.btnSell, UI.btnHA, UI.btnPA, UI.btnQ, UI.btnLook, UI.btnMap].forEach(b => { if (b) col.appendChild(b); });
  [UI.btnShop, UI.btnMenu, UI.btnHA, UI.btnPA].forEach(b => { b.style.padding = ''; b.style.width = ''; });
  UI.btnSell.classList.add('wide');
  small.remove();
  UI.btnLook.onclick = fdToggleLook;
  UI.btnMap.onclick = () => { FD.tab = 'map'; FD.sel = -1; openPanel('field'); };
  if (CH.chip) CH.chip.style.top = '214px';
  if (CB.chip) CB.chip.style.top = '262px';
  UI.bar.id = 'fdBar'; UI.bar.style.cssText = '';
  FD.card = el('div', { id: 'fdCard' });
  hud.appendChild(FD.card);
}
// 하단 바는 내용이 바뀔 때만 다시 그려요 (매초 새로 만들면 누르는 순간 버튼이 사라져요)
const _fdBar = refreshBar;
refreshBar = function () {
  const real = UI.bar, tmp = document.createElement('div');
  UI.bar = tmp;
  try { _fdBar(); } finally { UI.bar = real; }
  const html = tmp.innerHTML;
  if (html === FD.barHtml) return;
  FD.barHtml = html;
  const x = real.scrollLeft;
  real.replaceChildren(...tmp.childNodes);
  real.scrollLeft = x;
};
// 처음 몇 번은 어느 밭을 누를지 화살표로 알려 줘요
function fdArrowTarget() {
  if (S.harvested >= 6 || S.rebirth || UI.cur || FD.cardPlot >= 0) return -1;
  for (let i = 0; i < S.unlocked; i++) if (S.plots[i] && prog(S.plots[i]) >= 1) return i;
  if ((S.seeds[S.sel] | 0) > 0) for (let i = 0; i < S.unlocked; i++) if (!S.plots[i]) return i;
  return -1;
}
function fdGuide() {
  if (!FD.arrow) {
    FD.arrow = new T.Mesh(new T.ConeGeometry(0.45, 0.9, 8), new T.MeshBasicMaterial({ color: 0xffe14a }));
    FD.arrow.rotation.x = Math.PI; scene.add(FD.arrow);
  }
  const i = fdArrowTarget();
  FD.arrow.visible = i >= 0;
  if (i >= 0) FD.arrow.position.set(tiles[i].position.x, 2.6 + Math.sin(performance.now() / 180) * 0.25, tiles[i].position.z);
}
function fdHints() {
  const idle = !S.plots.some(Boolean) && !(S.seeds[S.sel] | 0);
  UI.btnSell.classList.toggle('fdGlow', S.bag.length > 0 && S.harvested < 12);
  UI.btnShop.classList.toggle('fdGlow', idle && !S.bag.length && S.money >= CROPS[0].price);
  if (S.money > FD.money) { UI.money.classList.remove('fdPop'); void UI.money.offsetWidth; UI.money.classList.add('fdPop'); }
  FD.money = S.money;
}
TICK_HOOKS.push(function (dt) {
  fdFxStep(dt); fdGiantStep(dt); fdGuide(); fdBeeStep(dt);
  const open = !!UI.cur;
  if (open !== FD.panelOn) { FD.panelOn = open; document.body.classList.toggle('fdPanel', open); if (open) fdCloseCard(); }
  const want = P.z > 0 && Math.abs(P.x) < 6 ? 0.25 : 1;
  stand.material.opacity += (want - stand.material.opacity) * Math.min(1, dt * 6);
  roof.material.opacity = stand.material.opacity;
  FD.t += dt;
  if (FD.t < 0.4) return;
  const step = FD.t; FD.t = 0;
  fdRefresh(); fdUpdateGiants(step); fdSignSync(); fdHints(); fdWeatherWatch(); fdPaintCard();
  if (UI.cur === 'field' && FD.tab === 'map') fdMapTick();
  // 수호전 아래 줄이 왼쪽 아래 IB 버튼에 가리지 않게 비켜요
  if (TD.on && TDUI.bar && TDUI.bar.style.paddingLeft !== '92px') TDUI.bar.style.paddingLeft = '92px';
});
START_HOOKS.push(function () {
  fdLayoutHud(); fdRefresh(); fdRefreshFrames(); fdSignSync();
  FD.money = S.money;
  // 처음 화면에서 내 밭이 잘 보이는 자리에 서요
  P.z = Math.max(-6, Math.min(8, -10.25 + Math.ceil(S.unlocked / COLS) * 2.5 + 2));
  addEventListener('keydown', e => { if (e.code === 'KeyE' && !UI.cur) fdToggleLook(); });
});
Object.assign(window.__gardenTest, { FD, fdInfo, fdAct, fdChop, fdUpgrade, fdBuyPlot, fdSavePlan, fdApplyPlan, fdSmartPlant, fdClaim, fdShowCard, fdCloseCard, fdToggleLook, fdRefresh, fdUpdateGiants, fdGiantAt, fdSellMul, fdPlanShort, buildPlant, PLANT_SHAPES, tap, harvest, harvestAll, plantAt, refreshBar, persist, doRebirth, P });

/* ============================================================
   🌾 밭 연구소 (7) 오늘의 밭 과제: 날마다 세 가지. 밭 모양을 바꿔 가며 풀어요
   - 모양 과제는 조건을 갖춘 순간에, 횟수 과제는 오늘 한 만큼으로 판정해요
   ============================================================ */
function fdFacts() {
  const board = fdBoard(), live = board.filter(Boolean);
  let comp = 0;
  board.forEach((id, i) => { if (id && (FD.comp[i] || FD_NONE).keys.length) comp++; });
  return {
    comp, full: live.length >= S.unlocked ? live.length : 0,
    fams: new Set(live.map(GDATA.familyOf)).size, square: GDATA.squares(board, COLS).length,
    flower: live.filter(id => GDATA.familyOf(id) === 'flower').length,
    keys: new Set(board.reduce((a, id, i) => (id ? a.concat((FD.comp[i] || FD_NONE).keys) : a), [])).size
  };
}
const fdTask = id => GDATA.TASKS.find(t => t.id === id);
// 날짜를 씨앗값 삼아 서로 다른 갈래의 과제 세 개를 골라요
function fdTaskIds(date) {
  let seed = dayNum(date);
  const rnd = n => { seed = (seed * 48271 + 13) % 2147483647; return seed % n; };
  return ['shape', 'mix', 'count'].map(group => {
    const list = GDATA.TASKS.filter(t => t.group === group);
    return list[rnd(list.length)].id;
  });
}
function fdDay() {
  const d = today(), f = S.field;
  if (!f.day || f.day.date !== d) f.day = { date: d, base: { rotH: f.rotH, compH: f.compH, giants: f.giants, planned: f.planned }, done: {}, bonus: false };
  return f.day;
}
function fdTaskValue(t) {
  if (t.group === 'count') return Math.max(0, (S.field[t.k] | 0) - (fdDay().base[t.k] | 0));
  return fdFacts()[t.k] | 0;
}
const fdTaskReady = t => !fdDay().done[t.id] && fdTaskValue(t) >= t.n;
function fdTaskClaim(id) {
  const t = fdTask(id), day = fdDay();
  if (!t || !fdTaskIds(day.date).includes(id) || !fdTaskReady(t)) return false;
  day.done[id] = 1;
  const v = dayMoney(t.r);
  S.money += v;
  let msg = '📅 ' + t.t + ' 완료! 💰 ' + SBX.fmt(v);
  if (!day.bonus && fdTaskIds(day.date).every(x => day.done[x])) {
    day.bonus = true;
    const f = S.field;
    f.streak = f.lastFull && dayNum(day.date) - dayNum(f.lastFull) === 1 ? f.streak + 1 : 1;
    f.lastFull = day.date;
    const extra = dayMoney(1500 + 300 * Math.min(7, f.streak));
    S.money += extra; msg += ' · 세 개 모두! +' + SBX.fmt(extra);
    if (f.streak % 7 === 0) { S.sprouts++; msg += ' · 🌱 +1'; }
  }
  persist(); refreshBar(); Snd.sell(); SBX.toast(msg, '#fde047');
  return true;
}
function fdTaskHtml() {
  const day = fdDay();
  let h = xpNote('날마다 새 과제 3개. 세 개를 모두 하면 덤 · 7일 연속이면 🌱 새싹 (지금 연속 ' + (S.field.streak | 0) + '일)');
  h += fdTaskIds(day.date).map(id => {
    const t = fdTask(id), done = day.done[id], v = done ? t.n : Math.min(t.n, fdTaskValue(t));
    return xpRow(t.e + ' ' + t.t + '<br><small>💰' + SBX.fmt(dayMoney(t.r)) + ' · ' + v + '/' + t.n + '</small>', done ? '✅' : xpBtn('fdq', id, '받기', !fdTaskReady(t), 'g'));
  }).join('');
  return h;
}

/* ============================================================
   🌾 밭 연구소 (8) 거대 작물 품평회: 자를 때마다 무게를 재고 작물별 최고 기록을 남겨요
   - 개량한 밭과 궁합이 좋을수록 무거워요. 메달 하나마다 판매가 +0.2%
   ============================================================ */
const fdMedals = kg => GDATA.MEDALS.filter(m => kg >= m.kg).length;
const fdMedalTotal = () => Object.keys(S.field.records).reduce((a, id) => a + fdMedals(+S.field.records[id] || 0), 0);
SELL_MULS.push(() => 1 + 0.002 * fdMedalTotal());
function fdWeigh(g, total) {
  let bonus = 0;
  g.cells.forEach(i => { const c = FD.comp[i] || FD_NONE; bonus += fdGrade(i) * 1.2 + (c.keys.length ? 1.5 : 0) + fdRot(i) * 0.4; });
  const kg = Math.round((6 + Math.random() * Math.random() * 40 + bonus) * 10) / 10;
  const old = +S.field.records[g.id] || 0;
  if (kg <= old) return { kg, best: old, fresh: false, prize: 0 };
  S.field.records[g.id] = kg;
  // 새 메달은 작물마다 한 번만 상금을 줘요
  let prize = 0;
  GDATA.MEDALS.slice(fdMedals(old), fdMedals(kg)).forEach(m => { prize += Math.floor(total * m.pay); });
  S.money += prize;
  return { kg, best: kg, fresh: true, prize };
}
function fdRecordHtml() {
  const ids = Object.keys(S.field.records).filter(id => CMAP[id]).sort((a, b) => S.field.records[b] - S.field.records[a]);
  let h = xpNote('메달 ' + fdMedalTotal() + '개 · 판매가 +' + (fdMedalTotal() * 0.2).toFixed(1) + '% · ' + GDATA.MEDALS.map(m => m.e + m.kg + 'kg').join(' '));
  if (!ids.length) return h + xpRow('👑 아직 기록이 없어요<br><small>같은 작물 4개를 2×2 네모로 심고 다 자랄 때까지 기다려 보세요</small>', '');
  return h + ids.map((id, rank) => {
    const kg = +S.field.records[id], n = fdMedals(kg), next = GDATA.MEDALS[n];
    return xpRow((rank + 1) + '위 ' + CMAP[id].e + ' <b>' + CMAP[id].n + '</b><br><small>' + (next ? '다음 ' + next.e + ' 까지 ' + (Math.round((next.kg - kg) * 10) / 10) + 'kg' : '모든 메달 획득!') + '</small>', '<b>' + kg.toFixed(1) + 'kg</b><br>' + (GDATA.MEDALS.slice(0, n).map(m => m.e).join('') || '—'));
  }).join('');
}

/* ============================================================
   🌾 밭 연구소 (9) 밭 조언: 지금 밭에서 바로 할 수 있는 일을 세 가지까지 알려 줘요
   ============================================================ */
function fdNearSquare(board) {
  for (let i = 0; i + COLS + 1 < S.unlocked; i++) {
    if (i % COLS === COLS - 1) continue;
    const cells = [i, i + 1, i + COLS, i + COLS + 1];
    const empty = cells.filter(j => !board[j] && !S.weeds[j]), ids = cells.filter(j => board[j]).map(j => board[j]);
    if (empty.length === 1 && ids.length === 3 && ids.every(x => x === ids[0]) && (S.seeds[ids[0]] | 0) > 0) return { i: empty[0], id: ids[0] };
  }
  return null;
}
function fdTips() {
  const board = fdBoard(), tips = [];
  const bug = S.plots.findIndex((p, i) => p && i < S.unlocked && p.bug);
  if (bug >= 0) tips.push({ i: bug, t: '🐞 벌레가 성장을 늦추고 있어요. 눌러서 살펴보세요' });
  const weed = Object.keys(S.weeds).find(k => S.weeds[k] && +k < S.unlocked);
  if (weed !== undefined) tips.push({ i: +weed, t: '🌿 잡초가 난 밭은 심을 수 없어요. 뽑아 주세요' });
  const sq = fdNearSquare(board);
  if (sq) tips.push({ i: sq.i, sel: sq.id, t: '👑 ' + CMAP[sq.id].e + CMAP[sq.id].n + ' 한 칸만 더 심으면 거대 작물 네모!' });
  const seeds = Object.keys(S.seeds).filter(id => CMAP[id] && (S.seeds[id] | 0) > 0);
  for (let i = 0; i < S.unlocked && seeds.length; i++) {
    if (board[i] || S.weeds[i]) continue;
    const id = fdBestSeed(board, i, seeds);
    board[i] = id;
    const c = GDATA.companion(board, COLS, i);
    board[i] = null;
    if (!c.keys.length) continue;
    const p = GDATA.PAIR_MAP[c.keys[0]];
    tips.push({ i, sel: id, t: '🤝 여기에 ' + CMAP[id].e + CMAP[id].n + '을(를) 심으면 ' + (S.field.pairs[p.key] ? p.n : '새 궁합') + '!' });
    break;
  }
  let cheap = -1;
  for (let i = 0; i < S.unlocked; i++) { const c = fdUpCost(i); if (c && c <= S.money * 0.3 && (cheap < 0 || c < fdUpCost(cheap))) cheap = i; }
  if (cheap >= 0) tips.push({ i: cheap, t: '⬆️ 밭을 개량하면 계속 빨리 자라요 (💰' + SBX.fmt(fdUpCost(cheap)) + ')' });
  if (tips.length < 3 && !seeds.length && board.some(x => !x)) tips.push({ i: -1, t: '🛒 씨앗이 떨어졌어요. 상점에서 사 오세요' });
  return tips.slice(0, 3);
}
function fdTipHtml() {
  FD.tips = fdTips();
  return FD.tips.map((t, k) => '<button class="fdTip" data-fdtip="' + k + '">' + t.t + '</button>').join('');
}
function fdUseTip(k) {
  const t = FD.tips && FD.tips[k];
  if (!t) return false;
  if (t.i < 0) { openPanel('shop'); return true; }
  FD.sel = t.i;
  if (t.sel && (S.seeds[t.sel] | 0) > 0) { S.sel = t.sel; tool = 'seed'; refreshBar(); }
  return true;
}
HUB_DOTS.field = () => GDATA.RESEARCH.some(fdReady) || fdTaskIds(today()).some(id => fdTaskReady(fdTask(id)));
ACHS.push(
  { id: 'fdm10', t: '품평회 메달 10개', test: s => !!(s.field && Object.values(s.field.records || {}).reduce((a, kg) => a + fdMedals(+kg || 0), 0) >= 10), r: 500000 },
  { id: 'fdd7', t: '밭 과제 7일 연속', test: s => !!(s.field && s.field.streak >= 7), r: 2000000 }
);
Object.assign(window.__gardenTest, { fdFacts, fdTaskIds, fdDay, fdTaskClaim, fdTaskValue, fdWeigh, fdMedalTotal, fdTips, fdUseTip });

/* ============================================================
   🌾 밭 연구소 (10) 갈래별 좋아하는 날씨: 날씨에 맞춰 심으면 더 빨리 자라요
   ============================================================ */
const fdLikes = (id, w) => (GDATA.LIKES[GDATA.familyOf(id)].w || []).includes(w);
GROW_MULS.push((i, pl) => (pl && fdLikes(pl.s, weather.t) ? 1 + GDATA.LIKE_GROW : 1));
function fdWeatherNote(id) {
  const like = GDATA.LIKES[GDATA.familyOf(id)];
  const names = like.w.map(w => WEATHERS[w].n.split(' (')[0]).join(' ');
  return fdLikes(id, weather.t) ? '💚 지금 날씨를 좋아해요! <small>성장 +' + Math.round(GDATA.LIKE_GROW * 100) + '%</small>' : '<small>좋아하는 날씨: ' + names + ' — ' + like.why + '</small>';
}
// 날씨가 바뀌면 신나 하는 밭이 몇 칸인지 알려 줘요
let fdLastWeather = 'clear';
function fdWeatherWatch() {
  if (weather.t === fdLastWeather) return;
  fdLastWeather = weather.t;
  const happy = S.plots.reduce((a, p, i) => (p && i < S.unlocked && prog(p) < 1 && fdLikes(p.s, weather.t) ? a.concat(i) : a), []);
  if (!happy.length) return;
  happy.forEach(i => fdBurst(i, 0x86efac, 3, 2));
  setTimeout(() => SBX.toast('💚 지금 날씨를 좋아하는 작물 ' + happy.length + '칸이 더 빨리 자라요', '#86efac'), 2800);
}

/* ============================================================
   🌾 밭 연구소 (11) 꽃가루 벌: 궁합 밭에 가끔 벌이 찾아와요
   - 벌을 누르면 그 칸의 다음 수확이 +25%, 꽃가루도 하나 얻어요
   ============================================================ */
const BEE = { s: null, i: -1, t: 0, next: 35, plot: null };
const fdBeeSpots = () => S.plots.reduce((a, p, i) => (p && i < S.unlocked && !p.bee && !fdGiantAt(i) && (FD.comp[i] || FD_NONE).keys.length ? a.concat(i) : a), []);
function fdBeeSpawn() {
  const spots = fdBeeSpots();
  if (BEE.i >= 0 || !spots.length) return false;
  if (!BEE.s) {
    BEE.s = emojiSprite('🐝'); BEE.s.scale.set(1.3, 1.3, 1); scene.add(BEE.s);
    xpTappable(BEE.s, fdBeeCatch);
  }
  BEE.i = pick(spots); BEE.plot = S.plots[BEE.i]; BEE.t = 14; BEE.s.visible = true;
  return true;
}
function fdBeeLeave() {
  BEE.i = -1; BEE.plot = null; BEE.next = rand(40, 75);
  if (BEE.s) { BEE.s.visible = false; BEE.s.position.set(0, -20, 0); }
}
function fdBeeCatch() {
  if (BEE.i < 0 || S.plots[BEE.i] !== BEE.plot) return false;
  BEE.plot.bee = 1; S.field.bees++;
  S.mats.pollen = (S.mats.pollen | 0) + 1;
  fdBurst(BEE.i, 0xffe14a, 12, 3);
  SBX.toast('🐝 꽃가루를 묻혔어요! 이 칸 다음 수확 +25% · 🌼 +1', '#fde047');
  Snd.hatch(); fdBeeLeave(); persist();
  return true;
}
function fdBeeStep(dt) {
  if (BEE.i < 0) {
    BEE.next -= dt;
    if (BEE.next <= 0 && !fdBeeSpawn()) BEE.next = 15;
    return;
  }
  BEE.t -= dt;
  if (BEE.t <= 0 || S.plots[BEE.i] !== BEE.plot) { fdBeeLeave(); return; }
  const p = tiles[BEE.i].position, a = performance.now() / 420;
  BEE.s.position.set(p.x + Math.sin(a) * 0.9, 2.3 + Math.sin(a * 3) * 0.2, p.z + Math.cos(a) * 0.7);
}
HARVEST_HOOKS.push((i, c, m, v) => {
  const pl = S.plots[i];
  if (!pl || !pl.bee) return v;
  pl.bee = 0;
  return Math.floor(v * 1.25);
});
Object.assign(window.__gardenTest, { BEE, fdBeeSpawn, fdBeeCatch, fdLikes });

/* ============================================================
   🌾 밭 연구소 (12) 처음 배우기: 때가 되면 짧은 안내를 한 번씩만 보여 줘요
   - "보러 가기"를 누르면 그 화면으로 바로 가요
   ============================================================ */
const FD_COACH = [
  { id: 'look', e: '🔍', t: '밭 살펴보기', tip: '🔍 버튼을 켜고 밭을 누르면 남은 시간과 보너스를 볼 수 있어요.', when: () => S.planted >= 3, go: () => { if (tool !== 'look') fdToggleLook(); } },
  { id: 'comp', e: '🤝', t: '이웃 궁합', tip: '당근 옆에 상추처럼, 어울리는 갈래를 붙여 심으면 더 비싸게 팔려요.', when: () => S.harvested >= 5 && !fdFound(), go: () => { FD.tab = 'pair'; openPanel('field'); } },
  { id: 'day', e: '📅', t: '오늘의 밭 과제', tip: '날마다 새 과제 세 개가 생겨요. 풀면 골드를 받아요.', when: () => S.harvested >= 12, go: () => { FD.tab = 'day'; openPanel('field'); } },
  { id: 'giant', e: '👑', t: '거대 작물', tip: '같은 작물 4개를 네모(2×2)로 심고 모두 익혀 보세요. 하나로 합쳐져요!', when: () => S.harvested >= 25 && S.unlocked >= 8 && !S.field.giants, go: () => { FD.tab = 'map'; openPanel('field'); } },
  { id: 'up', e: '⬆️', t: '밭 개량', tip: '밭 지도에서 칸을 골라 퇴비 밭으로 바꾸면 그 칸은 계속 빨리 자라요.', when: () => S.money >= GDATA.GRADES[1].cost * 2 && !S.field.upgrades, go: () => { FD.tab = 'map'; FD.sel = 0; openPanel('field'); } }
];
const COACH = { box: null, cur: null, wait: 8 };
function fdCoachNext() { return FD_COACH.find(c => !S.field.coach[c.id] && c.when()); }
function fdCoachClose(go) {
  const c = COACH.cur;
  if (!c) return;
  S.field.coach[c.id] = 1; COACH.cur = null; COACH.wait = 45;
  COACH.box.style.display = 'none';
  persist();
  if (go) c.go();
}
function fdCoachShow(c) {
  if (!COACH.box) {
    COACH.box = el('div', { id: 'fdCoach' });
    document.getElementById('hud').appendChild(COACH.box);
  }
  COACH.cur = c;
  COACH.box.innerHTML = '<b>' + c.e + ' ' + c.t + '</b><br>' + c.tip + '<div class="fdActs"><button class="btn g" data-go>보러 가기</button><button class="btn" data-ok>알겠어요</button></div>';
  COACH.box.querySelector('[data-go]').onclick = () => fdCoachClose(true);
  COACH.box.querySelector('[data-ok]').onclick = () => fdCoachClose(false);
  COACH.box.style.display = 'block';
}
TICK_HOOKS.push(function (dt) {
  if (!FD.card) return;
  if (COACH.cur) { COACH.box.style.display = UI.cur || FD.cardPlot >= 0 ? 'none' : 'block'; return; }
  COACH.wait -= dt;
  if (COACH.wait > 0 || UI.cur || FD.cardPlot >= 0) return;
  COACH.wait = 3;
  const c = fdCoachNext();
  if (c) fdCoachShow(c);
});
// 씨앗이 없을 때 카드에서 바로 사요 (상점과 같은 값·재고)
function fdBuySeed(id, n) {
  const c = CMAP[id];
  const can = Math.min(n, stockOf(id), Math.floor(S.money / c.price));
  if (can < 1) { SBX.toast('씨앗을 살 수 없어요 (골드나 재고 확인)'); Snd.no(); return 0; }
  S.money -= c.price * can; S.stock[id] -= can; S.seeds[id] = (S.seeds[id] | 0) + can;
  SBX.toast('🛒 ' + c.e + ' ' + c.n + ' 씨앗 ' + can + '개를 샀어요', '#86efac');
  Snd.plant(); persist(); refreshBar();
  return can;
}
Object.assign(window.__gardenTest, { COACH, fdCoachShow, fdCoachNext, fdCoachClose, fdBuySeed });

{const _ib=harvest;harvest=function(){const r=_ib.apply(this,arguments);try{r&&window.SBXIB&&SBXIB.fire('e')}catch(e){}return r}}
/* ===== 📺 광고 보상 (FloxLand 소개 영상) ===== */
if (window.SBXAD) { const adR = () => Math.max(500, Math.round((S.earned || 0) * 0.01)); SBXAD.mount({ game: 'garden', ib:{gain:m=>{const r=Math.round(adR()*m);S.money+=r;persist();return '💰 +'+SBX.fmt(r)},lose:m=>{const r=Math.min(S.money,Math.round(adR()*m));S.money-=r;persist();return r?'💰 -'+SBX.fmt(r):''}}, text: () => '💰 ' + SBX.fmt(adR()), give: () => { const r = adR(); S.money += r; persist(); return '💰 ' + SBX.fmt(r) + ' 받았어요!'; } }); }

