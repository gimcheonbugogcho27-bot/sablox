/* ============================================================
   🚪 100개의 문 — 설정 / 데이터 / 저장 / 사운드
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
// ---------- 아이템 ----------
const ITEMS = {
  lighter:  { e: '🔥', n: '라이터',   desc: '60초 동안 주변이 훨씬 밝아져요', price: 120, use: 'light' },
  vitamin:  { e: '💊', n: '비타민',   desc: '15초 동안 빠르게 달려요', price: 150, use: 'speed' },
  bandage:  { e: '🩹', n: '붕대',     desc: '체력 +40', price: 100, use: 'heal' },
  lockpick: { e: '🗝️', n: '만능열쇠', desc: '잠긴 문을 열쇠 없이 열어요', price: 250, use: 'pick' },
  crucifix: { e: '✝️', n: '십자가',   desc: 'Rush/Ambush/Seek에게서 한 번 목숨을 구해요', price: 400, use: 'auto' },
  flare:    { e: '🎇', n: '조명탄',   desc: '10초 동안 방 전체를 환하게 밝혀요', price: 180, use: 'flare' }
};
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
  items: { lighter: 1, bandage: 1 }, up: {}, ach: {}, set: { sound: true, sens: 1 }, runs: 0,
  diff: 'normal', codex: {}, puzzles: 0, bosses: 0, itemsUsed: 0, winsBy: {}, bestTime: 0, eyesAvoided: 0, haltPassed: 0,
  snareFree: 0, dreadRepelled: 0, merchantBuys: 0, endlessBest: 0, torch: 'white', ownTorch: ['white'], title: 0, hist: [], notes: {}, secrets: 0, vases: 0, coins: 0, themesSeen: {}, relics: {}, relicClaim: {}
};
let S = JSON.parse(JSON.stringify(DEFAULT));
function mergeSave(save) {
  if (!save || typeof save !== 'object') return;
  S = Object.assign(S, save);
  S.set = Object.assign({ sound: true, sens: 1 }, save.set || {});
  if (!S.items || typeof S.items !== 'object') S.items = {};
  if (!S.up || typeof S.up !== 'object') S.up = {};
  if (!S.ach || typeof S.ach !== 'object') S.ach = {};
  if (!S.codex || typeof S.codex !== 'object') S.codex = {};
  if (!S.winsBy || typeof S.winsBy !== 'object') S.winsBy = {};
  if (!Array.isArray(S.ownTorch) || !S.ownTorch.length) S.ownTorch = ['white'];
  if (!Array.isArray(S.hist)) S.hist = [];
  if (!S.notes || typeof S.notes !== 'object') S.notes = {};
  if (!S.themesSeen || typeof S.themesSeen !== 'object') S.themesSeen = {};
  if (!S.relics || typeof S.relics !== 'object') S.relics = {};
  if (!S.relicClaim || typeof S.relicClaim !== 'object') S.relicClaim = {};
}
function persist() { SBX.save(S); }
function slots() { return 4 + (+S.up.pack || 0) + perkLv('pocket'); }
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
    g.gain.value = (vol || 0.08) * (S.set.vol === undefined ? 1 : S.set.vol); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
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
   데이터 확장: 방 테마 16종 · 아이템 · 난이도 · 업적 · 몬스터 도감 · 칭호 · 손전등 색
   ============================================================ */

// ---------- 방 테마 11종 추가 ----------
Object.assign(THEMES, {
  kitchen:  { n: '주방',     floor: 0x6a6a62, wall: 0x9a9a8a, ceil: 0x3a3a34, carpet: 0x7a2a2a, lamp: 0xfff0c0 },
  bathroom: { n: '욕실',     floor: 0x8ab0b8, wall: 0xb8d8dc, ceil: 0x4a6a72, carpet: 0x5a90a0, lamp: 0xd8f4ff },
  ballroom: { n: '연회장',   floor: 0x8a6a30, wall: 0x6a1a3a, ceil: 0x2a0a18, carpet: 0xc89a2a, lamp: 0xffd890 },
  basement: { n: '지하실',   floor: 0x2a2a2e, wall: 0x3e3e44, ceil: 0x121216, carpet: 0x34343a, lamp: 0xc0b090 },
  gallery:  { n: '미술관',   floor: 0x9a9a98, wall: 0xd8d4c8, ceil: 0x4a4844, carpet: 0x3a3a6a, lamp: 0xfff8e0 },
  chapel:   { n: '예배당',   floor: 0x6a5a4a, wall: 0x8a8478, ceil: 0x2a2620, carpet: 0x6a1a1a, lamp: 0xffe8b0 },
  lab:      { n: '실험실',   floor: 0x70808a, wall: 0x9aaab4, ceil: 0x2a343a, carpet: 0x3a6a5a, lamp: 0xb0ffe8 },
  attic:    { n: '다락방',   floor: 0x5a4430, wall: 0x6a5238, ceil: 0x2a2014, carpet: 0x7a6a4a, lamp: 0xffc070 },
  casino:   { n: '카지노',   floor: 0x1a4a2a, wall: 0x5a1020, ceil: 0x1a0a0e, carpet: 0x0a6a3a, lamp: 0xff9ad0 },
  mirror:   { n: '거울의 방', floor: 0x9aa0b0, wall: 0xc8d0e0, ceil: 0x384050, carpet: 0x6a7ab0, lamp: 0xe0e8ff },
  nursery:  { n: '아이 방',   floor: 0xb89a7a, wall: 0xe8c8d8, ceil: 0x6a5060, carpet: 0x8ac8e8, lamp: 0xfff0f8 }
});
const THEME_IDS = Object.keys(THEMES);
// 테마가 처음 나오는 방 (깊이 제한)
const THEME_MIN = { hall: 0, bedroom: 0, storage: 0, library: 3, green: 4, kitchen: 6, bathroom: 8, nursery: 10, basement: 12, gallery: 15, chapel: 18, ballroom: 22, attic: 26, lab: 32, casino: 40, mirror: 55 };
const BOSS_ROOMS = { 24: 'warden', 49: 'figure', 74: 'twin', 99: 'gate' };
const BOSS_THEME = { 24: 'chapel', 49: 'library', 74: 'mirror', 99: 'ballroom' };

const BOSS_KIND_THEME = { warden: 'chapel', figure: 'library', twin: 'mirror', gate: 'ballroom' };

// 방 번호 → 테마 (같은 번호는 항상 같은 테마)
function themePool(i) {
  return THEME_IDS.filter(t => (THEME_MIN[t] || 0) <= i);
}
function rawTheme(i) {
  const h = roomHash(i, 99);
  const pool = themePool(i);
  return { pool, h, t: pool[h % pool.length] };
}
function themeOf(i) {
  const bk = bossKind(i);
  if (bk) return BOSS_KIND_THEME[bk];
  const cur = rawTheme(i);
  if (i === 0) return cur.t;
  const prev = bossKind(i - 1) ? BOSS_KIND_THEME[bossKind(i - 1)] : rawTheme(i - 1).t;
  // 같은 테마가 연달아 나오지 않게 한다
  return cur.t === prev ? cur.pool[(cur.h + 1) % cur.pool.length] : cur.t;
}

// ---------- 아이템 12종 추가 ----------
Object.assign(ITEMS, {
  smoke:    { e: '🌫️', n: '연막탄',     desc: '12초 동안 Figure/Seek가 나를 놓쳐요', price: 220, use: 'smoke' },
  bell:     { e: '🔔', n: '유인 종',     desc: 'Figure를 멀리 유인해요 (8초)', price: 200, use: 'bell' },
  radar:    { e: '📡', n: '레이더',     desc: '30초 동안 가까운 숨을 곳과 서랍까지 거리를 알려줘요', price: 260, use: 'radar' },
  drink:    { e: '🥤', n: '에너지 음료', desc: '8초 동안 아주 빠르게 달려요', price: 170, use: 'drink' },
  shield:   { e: '🛡️', n: '방패',       desc: '다음 피해 한 번을 막아요 (Rush류는 못 막아요)', price: 300, use: 'shield' },
  charm:    { e: '🧿', n: '부활 부적',   desc: '쓰러지면 체력 50%로 한 번 되살아나요', price: 600, use: 'auto' },
  magnet:   { e: '🧲', n: '자석',       desc: '지금 방의 서랍·상자를 한 번에 털어요', price: 280, use: 'magnet' },
  hourglass:{ e: '⏳', n: '모래시계',   desc: '다가오는 이벤트를 취소해요', price: 240, use: 'hourglass' },
  apple:    { e: '🍎', n: '사과',       desc: '체력 +20, 10초 동안 서서히 회복', price: 130, use: 'apple' },
  battery:  { e: '🔋', n: '건전지',     desc: '손전등이 120초 동안 더 멀리 밝아져요', price: 190, use: 'battery' },
  decoy:    { e: '🎭', n: '가짜 인형',  desc: '내 자리에 인형을 세워 Figure를 속여요 (10초)', price: 320, use: 'decoy' },
  vial:     { e: '🧪', n: '해독제',     desc: '독·거미 독을 없애고 체력 +15', price: 140, use: 'vial' }
});

// ---------- 난이도 ----------
const DIFFS = {
  easy:      { n: '😊 쉬움',    dmg: 0.6, evt: 0.7, spd: 0.85, gold: 0.8, hp: 140, desc: '피해 40% 감소 · 이벤트 적게 · 체력 140' },
  normal:    { n: '😐 보통',    dmg: 1,   evt: 1,   spd: 1,    gold: 1,   hp: 100, desc: '기본 규칙' },
  nightmare: { n: '😱 악몽',    dmg: 1.4, evt: 1.4, spd: 1.12, gold: 1.5, hp: 100, desc: '피해 40% 증가 · 이벤트 많이 · 골드 1.5배' },
  hardcore:  { n: '💀 하드코어', dmg: 2,   evt: 1.6, spd: 1.2,  gold: 2.5, hp: 60,  desc: '체력 60 · 피해 2배 · 부활 불가 · 골드 2.5배', noRevive: true }
};
function diff() { return DIFFS[S.diff] || DIFFS.normal; }

// ---------- 몬스터 도감 ----------
const ENT_INFO = {
  rush:    { e: '⚫', n: 'Rush',    since: 3,  desc: '불이 깜빡이면 곧 복도를 통째로 달려와요.', tip: '옷장이나 침대 밑에 숨으세요.' },
  ambush:  { e: '💚', n: 'Ambush',  since: 13, desc: '초록 기운과 함께 앞뒤로 여러 번 지나가요.', tip: '지나갈 때까지 숨어 있어요.' },
  screech: { e: '👀', n: 'Screech', since: 9,  desc: '뒤에서 속삭이며 나타나요.', tip: '🙈 버튼으로 바로 쳐다보세요.' },
  seek:    { e: '👁️', n: 'Seek',    since: 19, desc: '눈이 많은 그림자가 뒤에서 쫓아와요.', tip: '멈추지 말고 앞으로 달리세요.' },
  figure:  { e: '📚', n: 'Figure',  since: 50, desc: '도서관을 도는 눈 없는 괴물. 소리에 반응해요.', tip: '웅크리고 천천히 걸어요.' },
  halt:    { e: '⛔', n: 'Halt',    since: 12, desc: '복도에서 "멈춰!" 경고가 뜨면 잠깐 움직이면 안 돼요.', tip: '경고가 뜨면 조이스틱에서 손을 떼세요.' },
  timothy: { e: '🕷️', n: 'Timothy', since: 15, desc: '서랍 속에 사는 거미. 가끔 물어요.', tip: '해독제나 사과가 도움이 돼요.' },
  jack:    { e: '🃏', n: 'Jack',    since: 10, desc: '옷장 속에 숨어 있다가 깜짝 놀라게 해요.', tip: '옷장에 너무 자주 숨지 마세요.' },
  eyes:    { e: '🔴', n: 'Eyes',    since: 20, desc: '벽의 거대한 눈. 쳐다보면 피해를 입어요.', tip: '눈을 마주치지 말고 시선을 돌리세요.' },
  snare:   { e: '🪤', n: 'Snare',   since: 18, desc: '바닥에 놓인 덫. 밟으면 다치고 느려져요.', tip: '붉은 판을 피해 걸어가요.' },
  dread:   { e: '🌑', n: 'Dread',   since: 28, desc: '정전 속에서 다가오는 어둠 덩어리.', tip: '라이터·조명탄·손전등 불빛을 비추세요.' },
  haste:   { e: '⚡', n: 'Haste',   since: 30, desc: '점점 빨라지며 여러 번 지나가는 Rush의 사촌.', tip: '끝날 때까지 숨어요.' },
  glitch:  { e: '📺', n: 'Glitch',  since: 35, desc: '화면이 일그러지고 가짜 경고가 떠요.', tip: '속지 말고 침착하게 걸으세요.' },
  mimic:   { e: '📦', n: 'Mimic',   since: 30, desc: '보물상자인 척하는 괴물. 열면 물어요.', tip: '깊은 방의 상자는 가끔 이빨이 있어요. 체력을 챙기세요.' },
  surge:   { e: '⚡', n: 'Surge',   since: 24, desc: '복도 바닥에 전기 띠가 주기적으로 흘러요.', tip: '꺼져 있는 순간에 재빨리 건너세요.' },
  wraith:  { e: '👻', n: 'Wraith',  since: 45, desc: '벽을 통과하는 유령. 쳐다보고 있는 동안에는 멈춰요.', tip: '뒤를 돌아 계속 쳐다보며 물러나세요.' },
  warden:  { e: '👮', n: '교도관',  since: 25, desc: '25번째 방의 보스. 손전등 빛에 들키면 쫓아와요.', tip: '상자 뒤로 몸을 숨기고 웅크려요.' },
  twin:    { e: '👥', n: '쌍둥이',  since: 75, desc: '75번째 방의 보스. 두 명이 서로 다른 소리에 반응해요.', tip: '둘 다 따돌려야 해요.' },
  gate:    { e: '🗿', n: '문지기',  since: 100, desc: '마지막 방의 수호자. 세 개의 인장이 필요해요.', tip: '파도처럼 오는 Rush를 피하며 인장을 모으세요.' }
};

// ---------- 손전등 색 (꾸미기) ----------
const TORCH_SKINS = [
  { id: 'white', n: '하얀빛', c: 0xfff0d0, price: 0 },
  { id: 'blue', n: '푸른빛', c: 0xa0d8ff, price: 400 },
  { id: 'green', n: '초록빛', c: 0xb0ffb8, price: 500 },
  { id: 'pink', n: '분홍빛', c: 0xffb8e0, price: 600 },
  { id: 'gold', n: '황금빛', c: 0xffd870, price: 900 },
  { id: 'violet', n: '보라빛', c: 0xd0a8ff, price: 1200 }
];

// ---------- 칭호 ----------
const D_TITLES = [
  { n: '방문객', cond: '기본', test: s => true },
  { n: '겁쟁이', cond: '옷장에 30번 숨기', test: s => s.hides >= 30 },
  { n: '탐험가', cond: '25번째 방', test: s => s.best >= 25 },
  { n: '생존자', cond: '50번째 방', test: s => s.best >= 50 },
  { n: '베테랑', cond: '75번째 방', test: s => s.best >= 75 },
  { n: '탈출자', cond: '100번째 방 탈출', test: s => s.wins >= 1 },
  { n: '악몽 사냥꾼', cond: '악몽 난이도 탈출', test: s => (s.winsBy || {}).nightmare >= 1 },
  { n: '불사', cond: '하드코어 탈출', test: s => (s.winsBy || {}).hardcore >= 1 },
  { n: '수집가', cond: '도감 10종', test: s => Object.keys(s.codex || {}).length >= 10 },
  { n: '퍼즐 마스터', cond: '퍼즐 10번 해결', test: s => (s.puzzles | 0) >= 10 },
  { n: '부자', cond: '누적 골드 5,000', test: s => s.totalGold >= 5000 },
  { n: '번개', cond: '30분 안에 탈출', test: s => s.bestTime > 0 && s.bestTime <= 1800 }
];

// ---------- 업적 28개 추가 ----------
ACH.push(
  { id: 'r25', t: '교도관 돌파 (25번째 방)', test: s => s.best >= 26, r: 200 },
  { id: 'r90', t: '90번째 방 도달', test: s => s.best >= 90, r: 700 },
  { id: 'hide30', t: '옷장에 30번 숨기', test: s => s.hides >= 30, r: 150 },
  { id: 'hide100', t: '옷장에 100번 숨기', test: s => s.hides >= 100, r: 400 },
  { id: 'gold5k', t: '골드 5,000 모으기 (누적)', test: s => s.totalGold >= 5000, r: 300 },
  { id: 'gold30k', t: '골드 30,000 모으기 (누적)', test: s => s.totalGold >= 30000, r: 1000 },
  { id: 'rush50', t: 'Rush를 50번 피하기', test: s => s.rushDodged >= 50, r: 400 },
  { id: 'die10', t: '10번 쓰러지기', test: s => s.deaths >= 10, r: 60 },
  { id: 'run20', t: '20번 도전하기', test: s => s.runs >= 20, r: 150 },
  { id: 'puz1', t: '퍼즐 첫 해결', test: s => (s.puzzles | 0) >= 1, r: 80 },
  { id: 'puz10', t: '퍼즐 10번 해결', test: s => (s.puzzles | 0) >= 10, r: 400 },
  { id: 'boss1', t: '보스 처음 돌파', test: s => (s.bosses | 0) >= 1, r: 200 },
  { id: 'boss3', t: '보스 3번 돌파', test: s => (s.bosses | 0) >= 3, r: 500 },
  { id: 'use20', t: '아이템 20개 사용', test: s => (s.itemsUsed | 0) >= 20, r: 150 },
  { id: 'use100', t: '아이템 100개 사용', test: s => (s.itemsUsed | 0) >= 100, r: 500 },
  { id: 'spider', t: 'Timothy에게 물려 보기', test: s => (s.codex || {}).timothy, r: 40 },
  { id: 'eyes', t: 'Eyes를 마주치지 않고 지나가기', test: s => (s.eyesAvoided | 0) >= 1, r: 120 },
  { id: 'halt5', t: 'Halt를 5번 통과', test: s => (s.haltPassed | 0) >= 5, r: 150 },
  { id: 'snare', t: 'Snare를 한 번도 안 밟고 20방', test: s => (s.snareFree | 0) >= 1, r: 200 },
  { id: 'dread', t: 'Dread를 불빛으로 쫓아내기', test: s => (s.dreadRepelled | 0) >= 1, r: 200 },
  { id: 'codex8', t: '도감 8종 발견', test: s => Object.keys(s.codex || {}).length >= 8, r: 200 },
  { id: 'codex16', t: '도감 전부 발견', test: s => Object.keys(s.codex || {}).length >= Object.keys(ENT_INFO).length, r: 800 },
  { id: 'mimic', t: 'Mimic에게 물려 보기', test: s => (s.codex || {}).mimic, r: 80 },
  { id: 'surge1', t: 'Surge 구간을 무사히 건너기', test: s => (s.surgeOk | 0) >= 1, r: 250 },
  { id: 'wraith1', t: 'Wraith를 따돌리기', test: s => (s.wraithOk | 0) >= 1, r: 300 },
  { id: 'winEasy', t: '쉬움 난이도 탈출', test: s => (s.winsBy || {}).easy >= 1, r: 300 },
  { id: 'winNight', t: '악몽 난이도 탈출', test: s => (s.winsBy || {}).nightmare >= 1, r: 1500 },
  { id: 'winHard', t: '하드코어 난이도 탈출', test: s => (s.winsBy || {}).hardcore >= 1, r: 3000 },
  { id: 'speed', t: '30분 안에 탈출', test: s => s.bestTime > 0 && s.bestTime <= 1800, r: 1000 },
  { id: 'merchant', t: '상인에게서 5번 구매', test: s => (s.merchantBuys | 0) >= 5, r: 150 },
  { id: 'note10', t: '호텔 메모 10장 읽기', test: s => Object.keys(s.notes || {}).length >= 10, r: 250 },
  { id: 'note30', t: '호텔 메모 30장 읽기', test: s => Object.keys(s.notes || {}).length >= 30, r: 700 },
  { id: 'endless', t: '무한 모드 110번째 방 도달', test: s => (s.endlessBest | 0) >= 110, r: 600 }
);
/* ============================================================
   이야기·퍼즐 데이터: 메모 / 수수께끼 / 로딩 팁 / 사망 힌트
   ============================================================ */

// ---------- 호텔 메모 (바닥·서랍에서 발견) ----------
const LORE = [
  { t: '지배인의 일기 #1', b: '이 호텔은 방이 백 개다. 손님은 많은데 직원은 나뿐이다. 어젯밤에도 복도에서 발소리가 났다.' },
  { t: '지배인의 일기 #2', b: '불빛이 깜빡이면 바로 숨어야 한다고 선배가 말했다. 그때는 농담인 줄 알았다.' },
  { t: '지배인의 일기 #3', b: '옷장 안이 가장 안전하다. 하지만 너무 자주 숨으면 그 안의 누군가가 심심해한다.' },
  { t: '청소부의 쪽지', b: '3층 복도 끝 방은 청소 금지. 청소하다가 거울 속의 내가 먼저 인사했다.' },
  { t: '청소부의 쪽지 #2', b: '서랍을 열 때는 조심해. 작은 손님이 가끔 살고 있어. 이름은 Timothy래.' },
  { t: '손님 명부', b: '201호 — 이름 미상. 체류 기간: 영원. 요금: 선불 완료. 특이사항: 문을 두드리지 말 것.' },
  { t: '손님 명부 #2', b: '305호 — 지팡이를 짚은 노신사. 밤마다 도서관을 서성인다. 눈이 없다는 소문.' },
  { t: '주방장의 레시피', b: '수프에는 소금 한 꼬집. 오븐 소리가 나면 일단 도망. 냉장고는 열지 말 것.' },
  { t: '주방장의 레시피 #2', b: '냉동실 맨 아래 칸에 열쇠가 있다. 하지만 거기엔 먼저 자리 잡은 손님도 있다.' },
  { t: '경비 일지', b: '순찰 중 파란 유령이 "멈춰!"라고 외쳤다. 정말 멈추니 아무 일도 없었다. 움직이면… 기록하지 않겠다.' },
  { t: '경비 일지 #2', b: '교도관이 지하에서 올라왔다. 손전등을 비추면 반드시 찾아낸다. 상자 뒤에 웅크려라.' },
  { t: '경비 일지 #3', b: '정전이 되면 어둠 덩어리가 온다. 불꽃에는 약하다. 라이터를 항상 챙겨라.' },
  { t: '의사의 처방', b: '거미 독에는 해독제가 최고. 급하면 사과를 먹어라. 비타민은 달리기용이지 치료제가 아니다.' },
  { t: '의사의 처방 #2', b: '하루 한 번 십자가를 만져라. 목숨을 한 번은 구해 줄 것이다. 그 이상은 장담 못 한다.' },
  { t: '미술관 안내문', b: '그림 속 눈을 오래 쳐다보지 마시오. 작품이 당신을 구경하기 시작합니다.' },
  { t: '미술관 안내문 #2', b: '조각상은 움직이지 않습니다. 단, 아무도 보지 않을 때를 제외하고.' },
  { t: '예배당 기록', b: '종이 울리면 Figure가 고개를 든다. 종은 유인용으로 쓸 수 있다.' },
  { t: '예배당 기록 #2', b: '촛불 네 개를 순서대로 밝히면 닫힌 상자가 열린다고 한다. 순서는 창문 색을 따른다.' },
  { t: '실험 노트 #1', b: '실험체 07번이 탈출했다. 발소리가 없다. 빛에 반응하는 것으로 추정.' },
  { t: '실험 노트 #2', b: 'Glitch는 실체가 없다. 화면이 일그러져도 가짜 경고에 속지 마라. 침착이 최고의 방어.' },
  { t: '실험 노트 #3', b: '연막탄 성분: 연기 80%, 장난 20%. 괴물의 후각을 속이는 데 쓸 수 있다.' },
  { t: '카지노 영수증', b: '룰렛에서 100번 연속으로 졌다. 딜러는 웃지 않았다. 사실 딜러가 사람이 아니었다.' },
  { t: '카지노 영수증 #2', b: '이 방의 칩은 진짜 금이다. 가져가면 곤란해진다… 고 쓰여 있지만 가져가라.' },
  { t: '아이의 낙서', b: '"엄마가 오지 않아요. 하지만 Rush는 매일 와요. 인사하고 싶은데 너무 빨라요."' },
  { t: '아이의 낙서 #2', b: '"요람 속 인형이 어제랑 자리가 달라요." — 아이 방 벽에 크레용으로 쓰여 있음.' },
  { t: '다락방 상자 속 편지', b: '이 방에는 아무도 오지 않는다. 그래서 가장 안전하다. 그래서 가장 위험하다.' },
  { t: '지하실 기록', b: '보일러 소리가 점점 커진다. 파이프 사이로 눈이 보인다. 아니, 눈이 아니라 Eyes다.' },
  { t: '지하실 기록 #2', b: 'Eyes는 쳐다보지 않으면 얌전하다. 시선만 피하면 된다. 시선만.' },
  { t: '연회장 초대장', b: '가장 화려한 파티는 항상 가장 조용하다. 손님은 모두 어딘가로 사라졌다.' },
  { t: '욕실 벽의 글씨', b: '물 소리가 들리면 뒤를 돌아보지 마. 거울에 김이 서리면 더더욱.' },
  { t: '거울의 방 안내', b: '쌍둥이는 한 명은 듣고 한 명은 기다린다. 걷되, 조용히. 멈추지 말되, 시끄럽지 않게.' },
  { t: '문지기의 전설', b: '마지막 방에는 인장 셋이 잠들어 있다. 하나를 깨울 때마다 파도가 몰려온다.' },
  { t: '문지기의 전설 #2', b: '인장을 모두 깨우면 문이 열린다. 하지만 살아서 나간 이는… 있었다, 몇 명은.' },
  { t: '쓰다 만 편지', b: '이 편지를 읽는 당신, 아직 늦지 않았어요. 돌아가세요. …아니면 계속 가세요. 어차피 뒤에도 뭔가 있으니.' },
  { t: '누군가의 유언', b: '금화는 내가 가져간 게 아니야. 서랍이 먼저 줬어. 진짜야, 믿어줘.' },
  { t: '호텔 규칙 1', b: '1. 방 번호는 문 위에 적혀 있습니다. 2. 불이 깜빡이면 숨으십시오. 3. 숨은 곳에서 나올 때는 소리 내지 마십시오.' },
  { t: '호텔 규칙 2', b: '4. 잠긴 문에는 반드시 이유가 있습니다. 5. 열쇠는 항상 가까이에 있습니다. 6. 상점 주인의 말은 반만 믿으십시오.' },
  { t: '상인 Jeff의 광고', b: '"싸게 팔아요! 어차피 다 가져온 거예요! 어디서 가져왔는지는 묻지 마세요!"' },
  { t: '상인 Jeff의 메모', b: '이번 달 매출: 금화 3,000개. 손님: 대부분 비명을 지르며 달려옴. 재고는 충분.' },
  { t: '탈출자의 마지막 글', b: '문지기는 사실 외로울 뿐이다. 인장을 다 모으면 문을 열어 준다. 그리고 조용히 사라진다.' },
  { t: '탈출자의 마지막 글 #2', b: '마지막 방을 나가면 아침 햇살이 보인다. 밤새 달린 보람이 있다. 꼭 도착해라.' },
  { t: '객실 점검표 #1', b: '306호 — 침대 시트 교체 완료. 베개 밑에서 열쇠 발견. 주인은 찾지 못함.' },
  { t: '객실 점검표 #2', b: '412호 — 욕조 물이 계속 차오름. 배수구에서 노랫소리. 점검 보류.' },
  { t: '객실 점검표 #3', b: '518호 — 벽장 안쪽에서 노크 소리. 열어 보니 빈 옷걸이만. 옷걸이 하나가 흔들리고 있었다.' },
  { t: '객실 점검표 #4', b: '620호 — 손님이 체크인했으나 아무도 본 사람이 없다. 객실 요금은 정확히 입금되었다.' },
  { t: '엘리베이터 이용 안내', b: '이 호텔에는 엘리베이터가 없습니다. 있다고 믿는 분은 부디 타지 마십시오.' },
  { t: '프런트 데스크 메모', b: '벨을 세 번 이상 누르지 마세요. 두 번까지는 제가 나갑니다. 세 번째부터는… 제가 아닙니다.' },
  { t: '식당 메뉴판', b: '오늘의 수프: 비밀. 메인: 비밀. 디저트: 당신이 먼저 도착한 방의 번호.' },
  { t: '식당 메뉴판 #2', b: '※ 주방 안쪽 냉장고는 직원도 열지 않습니다. 이유는 묻지 마세요.' },
  { t: '도서관 대출 카드', b: '마지막 대출자: 이름 없음 · 반납일: 오래전에 지났음 · 연체료: 한 사람의 시간.' },
  { t: '도서관 규칙', b: '1. 조용히 하세요. 2. 조용히 걸으세요. 3. 조용히… 정말로 조용히.' },
  { t: '세탁실 영수증', b: '붉은 얼룩이 있는 시트 12장 세탁. 얼룩은 빠졌지만 무언가는 남아 있다.' },
  { t: '정원사의 메모', b: '온실 안의 식물이 나를 향해 자라고 있다. 오늘은 한 뼘, 어제는 두 뼘. 가까이 가지 말 것.' },
  { t: '정원사의 메모 #2', b: '물을 주지 않아도 시들지 않는다. 뿌리는 바닥 밑 방들까지 뻗어 있다고 한다.' },
  { t: '숙직 일기 #1', b: '새벽 2시. 복도 끝에서 누군가 천천히 걸어온다. 손전등을 비췄는데 아무도 없었다.' },
  { t: '숙직 일기 #2', b: '새벽 4시. 불이 깜빡였다. 옷장에 숨어 숨을 죽였다. 무언가 굉장히 빠른 것이 지나갔다.' },
  { t: '숙직 일기 #3', b: '새벽 5시. 아직 살아 있다. 이 일기를 읽는 사람도 살아서 나가길.' },
  { t: '손전등 사용 설명서', b: '건전지는 무한이 아닙니다. 어둠 속에서 믿을 것은 빛과 당신의 발소리뿐입니다.' },
  { t: '화재 대피도', b: '비상구는 모두 잠겨 있습니다. 열쇠는 항상 같은 층 어딘가에… 있을지도 모릅니다.' },
  { t: '미아 안내', b: '아이를 잃어버리셨나요? 걱정 마세요. 아이 방은 아이를 아주 좋아합니다.' },
  { t: '카지노 규칙', b: '칩은 현금으로 바꿀 수 없습니다. 하지만 목숨으로는 바꿀 수 있습니다. 딜러에게 문의하세요.' },
  { t: '연회장 예약표', b: '매일 밤 12시 · 참석 인원 0명 · 요리 120인분 · 매번 접시는 비워져 있다.' },
  { t: '거울 청소 매뉴얼', b: '거울은 반드시 마른 천으로. 닦는 동안 거울 속 나와 눈을 마주치지 말 것.' },
  { t: '수상한 편지', b: '이 호텔을 지은 사람은 아직도 지배인실에 살고 있다. 문은 항상 반쯤 열려 있다.' },
  { t: '조각가의 메모', b: '조각상은 내가 만든 게 아니다. 어느 날 갤러리에 하나씩 늘어나 있었다.' },
  { t: '조각가의 메모 #2', b: '어젯밤 조각상의 자세가 바뀌었다. 오늘은 더 가까이 와 있다. 내일은…' },
  { t: '수리공의 장부', b: '지하 보일러 수리 완료. 그런데 불이 꺼진 보일러에서 여전히 따뜻한 바람이 나온다.' },
  { t: '수리공의 장부 #2', b: '파이프를 두드리면 답이 온다. 세 번 두드리면 세 번, 열 번 두드리면…' },
  { t: '아이 방 일기장', b: '"오늘도 혼자 놀았다. 인형이 같이 놀자고 했다. 그런데 내 입은 움직이지 않았는데."' },
  { t: '탈출 계획서', b: '1. 열쇠를 찾는다. 2. 소리를 내지 않는다. 3. 숨는다. 4. 뛴다. 5. 100번째 방. 반복.' },
  { t: '마지막 방 낙서', b: '"문지기는 사실 파수꾼이었다. 우리가 나갈 수 있게 도와준 건지, 못 나가게 한 건지는 모르겠다."' },
  { t: '호텔 개장 기념판', b: '"어떤 손님도 환영합니다. 어떤 손님도 영원히 머무실 수 있습니다." — 초대 지배인' }
];

// ---------- 수수께끼 (answer = 0번째가 정답, 표시할 때 섞음) ----------
const RIDDLES = [
  { q: '발이 없지만 걸어 다니고, 입이 없지만 말을 해요. 저는 누구일까요?', a: ['시계', '유령', '바람'] },
  { q: '구멍이 많을수록 가벼워지는 것은?', a: ['그물', '치즈', '풍선'] },
  { q: '밤에는 켜지고 낮에는 꺼지는 것은?', a: ['가로등', '문', '달력'] },
  { q: '손은 있지만 박수를 칠 수 없는 것은?', a: ['시계', '장갑', '조각상'] },
  { q: '깨뜨려야만 쓸 수 있는 것은?', a: ['달걀', '약속', '거울'] },
  { q: '주면 줄수록 늘어나는 것은?', a: ['사랑', '금화', '밥'] },
  { q: '길은 있는데 걸어갈 수 없고, 강은 있는데 물이 없는 것은?', a: ['지도', '그림', '꿈'] },
  { q: '항상 앞에 있지만 볼 수 없는 것은?', a: ['미래', '코', '벽'] },
  { q: '한 번 말하면 사라지는 것은?', a: ['침묵', '노래', '이름'] },
  { q: '비를 맞아도 젖지 않는 것은?', a: ['그림자', '우산', '바위'] },
  { q: '가까이 가면 사라지는 것은?', a: ['무지개', '그림', '벽'] },
  { q: '눈이 하나 있지만 보지 못하는 것은?', a: ['바늘', '해적', '동굴'] },
  { q: '달리지 않고도 가장 빨리 움직이는 것은?', a: ['생각', '바람', '시계'] },
  { q: '목이 있어도 머리가 없는 것은?', a: ['병', '조각상', '기린 그림'] },
  { q: '겨울에는 길고 여름에는 짧은 것은?', a: ['밤', '옷', '방학'] },
  { q: '뒤집으면 더 커지는 숫자는?', a: ['6', '8', '0'] },
  { q: '닫으면 보이고 열면 안 보이는 것은?', a: ['눈', '문', '상자'] },
  { q: '배는 있는데 바다에 못 가는 것은?', a: ['사람', '배낭', '병'] },
  { q: '다리가 네 개인데 걷지 못하는 것은?', a: ['의자', '고양이', '개'] },
  { q: '불을 붙이면 키가 줄어드는 것은?', a: ['초', '나무', '종이컵'] },
  { q: '검은 상자 안에 하얀 이가 줄지어 있어요. 무엇일까요?', a: ['피아노', '입', '상어'] },
  { q: '쓸수록 작아지고, 안 쓰면 그대로인 것은?', a: ['지우개', '연필심', '돈'] },
  { q: '아침에는 네 발, 점심에는 두 발, 저녁에는 세 발로 걷는 것은?', a: ['사람', '개', '의자'] },
  { q: '비가 오면 펴지고 햇빛이 나면 접히는 것은?', a: ['우산', '꽃', '나비'] },
  { q: '밤에만 나타나서 길을 알려 주고 낮에는 사라지는 것은?', a: ['별', '구름', '바람'] },
  { q: '입으로 불면 커지고 바늘로 찌르면 사라지는 것은?', a: ['풍선', '불', '연기'] },
  { q: '비밀을 말하면 더 이상 비밀이 아닌 것은?', a: ['비밀', '약속', '거짓말'] },
  { q: '내가 있으면 너는 없고, 네가 있으면 나는 없는 것은?', a: ['빛과 어둠', '낮과 밤', '불과 물'] }
];

// ---------- 로딩/로비 팁 ----------
const TIPS = [
  '불빛이 깜빡이면 Rush가 와요. 옷장이나 침대 밑에 숨으세요!',
  '서랍과 상자는 금화와 아이템을 줘요. 잠깐 멈춰 털고 가세요.',
  '십자가는 Rush·Ambush·Seek에게서 한 번 구해 줘요.',
  'Screech는 쳐다보면 사라져요. 🙈 버튼을 재빨리!',
  'Figure는 소리에 반응해요. 웅크리고 천천히 걸으세요.',
  'Halt가 "멈춰!"라고 하면 손을 떼세요. 움직이면 피해를 입어요.',
  'Timothy는 서랍 속에 가끔 숨어 있어요. 해독제를 챙겨 두세요.',
  'Jack은 옷장 속에서 깜짝 놀라게 해요. 가끔은 숨지 않는 것도 방법이에요.',
  'Eyes는 쳐다보지 않으면 얌전해요. 벽의 거대한 눈은 피해 가세요.',
  'Snare는 붉은 판처럼 보여요. 바닥을 잘 보며 걸으세요.',
  'Dread는 불빛이 무서워요. 라이터나 조명탄을 준비하세요.',
  'Haste는 Rush보다 빨라요. 끝까지 숨어 있으세요.',
  'Glitch의 가짜 경고에 속지 마세요! 침착하게 걸으면 돼요.',
  '25번째 방에는 교도관이 있어요. 상자 뒤에서 웅크려 숨으세요.',
  '75번째 방의 쌍둥이는 둘 다 따돌려야 해요. 한 명은 멈추면 오고, 한 명은 소리를 따라와요.',
  '마지막 방의 문지기는 인장 세 개를 요구해요. 파도처럼 몰려오는 Rush를 조심!',
  '상점 아저씨 Jeff는 12번째 방마다 길 위에서 장사해요.',
  '퍼즐을 풀면 금화와 아이템이 나와요. 메모를 꼼꼼히 읽으세요.',
  '난이도가 높을수록 골드를 더 많이 벌어요.',
  '도전 과제를 켜면 더 어렵지만 보상이 커져요.',
  '에너지 음료는 짧게 아주 빨라져요. Rush가 올 때 도움이 돼요.',
  '연막탄은 Figure와 Seek를 잠깐 따돌려요.',
  '종을 던지면 Figure가 그쪽으로 가요. 그 사이 지나가세요.',
  '레이더는 가까운 숨을 곳을 알려줘요.',
  '모래시계는 다가오는 이벤트를 한 번 취소해요.',
  '가짜 인형은 Figure를 속여요. 몰래 지나가세요.',
  '방패는 일반 피해를 막지만 Rush의 일격은 못 막아요.',
  '부활 부적이 있으면 쓰러져도 한 번 일어나요.',
  '손전등 색은 꾸미기 메뉴에서 바꿀 수 있어요.',
  '도감을 모두 채우면 특별한 칭호가 생겨요.',
  '무한 모드에서는 100번째 방 너머까지 계속 달릴 수 있어요.',
  '하드코어에서는 부활이 안 돼요. 신중하게!',
  '방 번호는 문 위에 적혀 있어요. 100번이 마지막이에요.',
  '숨는 중에는 E를 눌러 나올 수 있어요.',
  '큰 가방을 사면 아이템 슬롯이 늘어나요.',
  '만능열쇠는 잠긴 문 앞에서 쓰세요.',
  '메모를 모으면 호텔의 비밀이 조금씩 드러나요.'
];

// ---------- 사망 힌트 ----------
const DEATH_HINTS = {
  rush: 'Rush는 불이 깜빡인 뒤 4~5초 뒤에 와요. 소리가 들리면 이미 늦을 수 있어요.',
  ambush: 'Ambush는 여러 번 왕복해요. 한 번 지나갔다고 나오지 마세요!',
  haste: 'Haste는 Rush보다 훨씬 빨라요. 경고가 뜨면 바로 숨으세요.',
  seek: 'Seek는 뒤에서 쫓아와요. 멈추지 말고 앞으로만 달리세요.',
  screech: 'Screech는 🙈 버튼으로 쳐다보면 사라져요.',
  figure: 'Figure는 소리를 따라와요. 웅크리면 훨씬 조용해요.',
  halt: 'Halt 경고가 뜨면 조이스틱에서 손을 떼야 해요.',
  timothy: '서랍을 열 때 거미가 있을 수 있어요. 해독제를 챙기세요.',
  jack: '옷장 속에 Jack이 숨어 있었어요. 항상 안전하진 않아요.',
  eyes: 'Eyes를 쳐다보면 피해를 입어요. 시선을 돌리세요.',
  snare: '붉은 덫을 밟았어요. 바닥을 잘 보세요.',
  dread: '어둠이 올 땐 라이터나 조명탄으로 쫓아내세요.',
  warden: '교도관은 손전등으로 찾아요. 상자 뒤에서 웅크려 숨으세요.',
  twin: '쌍둥이는 소리와 정지에 반응해요. 웅크려서 계속 움직이세요.',
  gate: '문지기의 파도는 숨으면 지나가요. 인장을 모을 땐 틈을 노리세요.',
  mimic: '깊은 방의 상자는 가끔 진짜가 아니에요. 체력이 낮을 땐 조심하세요.',
  surge: '전기 띠는 꺼진 순간에 건너야 해요. 노란색은 곧 켜진다는 신호예요.',
  wraith: 'Wraith는 쳐다보면 멈춰요. 등을 보이지 말고 물러나세요.',
  fire: '주방의 불길은 피해서 걸어요. 불꽃 옆을 지나갈 때는 거리를 두세요.',
  poison: '독에 중독됐어요. 해독제나 사과가 필요해요.',
  generic: '조심하세요! 다음엔 더 멀리 갈 수 있어요.'
};
/* ============================================================
   코어 확장: 모드/도전 과제/타이머/훅 레지스트리/아이템 효과/승리 처리
   ============================================================ */
const INTER_EXT = {};      // type -> function(o): 상호작용 처리
const PROMPT_EXT = {};     // type -> 안내 문구
const PANEL_EXT = {};      // key -> function(): 패널 그리기
const EVT_START = {};      // 이벤트 시작 연출
const EVT_SPAWN = {};      // 이벤트 본체 소환
const THEME_BUILD = {};    // 테마별 방 꾸미기
const ENTER_HOOKS = [];    // (roomIndex) 방 진입 시
const START_HOOKS = [];    // () 런 시작 시
const UPDATE_HOOKS = [];   // (dt) 매 프레임
const ROOM_HOOKS = [];     // (R, g, B) 방 생성 직후

// ---------- 이번 판 설정 (로비에서 선택) ----------
const RUN = { mode: 'normal', mods: {} };
const MODS = {
  dark:   { e: '🌑', n: '암흑',         desc: '손전등 시야가 절반이에요',          gold: 1.4 },
  fast:   { e: '💨', n: '잦은 이벤트',  desc: '이벤트가 1.5배 자주 일어나요',       gold: 1.3 },
  poor:   { e: '🪙', n: '맨손 시작',    desc: '가진 아이템 없이 시작해요',          gold: 1.4 },
  glass:  { e: '🥂', n: '유리 체력',    desc: '최대 체력이 40이에요',               gold: 2.0 },
  noHide: { e: '🚫', n: '숨기 금지',    desc: '옷장·침대에 숨을 수 없어요',         gold: 2.2 },
  sprint: { e: '🏃', n: '질주',         desc: '이동 +25% · 받는 피해 +25%',         gold: 1.3 },
  fog:    { e: '🌫️', n: '짙은 안개',    desc: '멀리 있는 것이 보이지 않아요',        gold: 1.25 }
};
const MODES = {
  normal:  { n: '🚪 일반', desc: '100개의 방을 지나 탈출해요' },
  endless: { n: '♾️ 무한', desc: '100번째 방 이후에도 끝없이! 25방마다 보스' }
};

// ---------- 룰 도우미 ----------
function maxRoom() {
  if (P.mods && P.mods.practice) return 5;
  return P.mods && P.mods.endless ? 100000 : NR;
}
function bossKind(i) {
  if (P.mods && P.mods.endless) {
    return (i + 1) % 25 === 0 ? ['warden', 'figure', 'twin'][((i + 1) / 25 - 1) % 3] : null;
  }
  return BOSS_ROOMS[i] || null;
}
function isMerchantRoom(i) { return i >= 11 && (i + 1) % 12 === 0 && !bossKind(i); }
function roomHash(i, k) {
  let h = ((i + 1) * 374761393 + (k | 0) * 668265263) >>> 0;
  h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
const PUZZLE_TYPES = ['code', 'lever', 'memory', 'riddle', 'candles', 'books'];
function roomLocked(i) {
  if (bossKind(i)) return true;
  if (isMerchantRoom(i)) return false;
  return i >= 5 && i % 6 === 5;
}
function puzzleOf(i) {
  if (i < 3 || bossKind(i) || isMerchantRoom(i) || roomLocked(i)) return null;
  if (roomHash(i, 1) % 6 !== 0) return null;
  return PUZZLE_TYPES[roomHash(i, 2) % PUZZLE_TYPES.length];
}
function goldMul() {
  let m = diff().gold;
  Object.keys(P.mods || {}).forEach(k => { if (MODS[k] && P.mods[k]) m *= MODS[k].gold; });
  return m * (1 + 0.25 * perkLv('greed')) * (1 + 0.08 * upLv('luck')) * (1 + 0.02 * Object.keys(S.relics).length);
}
function speedMul() {
  return (1 + 0.08 * upLv('boots')) * (1 + 0.1 * perkLv('swift')) * (P.speedT > 0 ? 1.5 : 1) * (P.drinkT > 0 ? 1.9 : 1) *
    (P.crouch ? 0.5 : 1) * (P.slowT > 0 ? 0.5 : 1) * (P.inFlood ? 0.78 : 1) * (P.mods.sprint ? 1.25 : 1);
}
function torchSkin() {
  return TORCH_SKINS.find(t => t.id === S.torch) || TORCH_SKINS[0];
}
function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

// ---------- 도감 ----------
function entName(type) { return (ENT_INFO[type] || { n: type }).n; }
function codexSee(type) {
  if (!ENT_INFO[type] || S.codex[type]) return;
  S.codex[type] = 1;
  SBX.toast('📖 도감 등록: ' + ENT_INFO[type].e + ' ' + ENT_INFO[type].n, '#c4b5fd');
  checkAch(); persist();
}

// ---------- 이벤트 풀 ----------
function extraPool(room) {
  const out = [];
  if (room >= 12) out.push(['halt', 3]);
  if (room >= 28) out.push(['dread', 2]);
  if (room >= 24) out.push(['surge', 2]);
  if (room >= 30) out.push(['haste', 3]);
  if (room >= 45) out.push(['wraith', 2]);
  if (room >= 35) out.push(['glitch', 2]);
  return out;
}

// ---------- 런 시작/타이머 ----------
let bellPos = null;
function onRunStart() {
  P.mods = {};
  Object.keys(RUN.mods).forEach(k => { if (RUN.mods[k] && MODS[k]) P.mods[k] = true; });
  P.mods.endless = RUN.mode === 'endless';
  if (RUN.mode === 'practice') P.mods = { practice: true };
  P.mode = RUN.mode;
  Object.assign(P, {
    poisonT: 0, slowT: 0, shield: 0, decoyT: 0, bellT: 0, smokeT: 0, radarT: 0, batT: 0, regenT: 0, darkT: 0,
    drinkT: 0, haltT: 0, eyeT: 0, hurtRoom: 0, runT: 0, poisonAcc: 0, noSnare: 0, bossDone: {}, hidesRun: 0, killedBy: ''
  });
  if (P.mods.glass) { P.hp = P.maxHp = 40; }
  if (P.mods.poor) { P.inv = []; }
  P.sinceHurt = 99;
  for (let n = 0; n < upLv('start'); n++) { if (P.inv.length < slots() && !P.mods.poor) P.inv.push(pick(['bandage', 'lighter', 'vitamin', 'apple', 'flare', 'battery'])); }
  refreshInv();
  bellPos = null;
  START_HOOKS.forEach(f => { try { f(); } catch (e) { console.log('startHook', e); } });
  S.hist = S.hist || [];
}
function tickTimers(dt) {
  if (P.dead) return;
  ['slowT', 'bellT', 'smokeT', 'radarT', 'batT', 'regenT', 'drinkT', 'decoyT', 'darkT'].forEach(k => { if (P[k] > 0) P[k] -= dt; });
  P.runT = (P.runT || 0) + dt;
  if (P.poisonT > 0) {
    P.poisonT -= dt; P.poisonAcc += dt;
    if (P.poisonAcc >= 1) { P.poisonAcc -= 1; dot(1, '☠️ 독에 중독되어 쓰러졌어요'); }
  }
  if (P.regenT > 0 && P.hp < P.maxHp) { P.hp = Math.min(P.maxHp, P.hp + 2 * dt); }
  P.sinceHurt = (P.sinceHurt || 0) + dt;
  if (upLv('regen') && P.sinceHurt > 8 && P.hp < P.maxHp && !P.dead) P.hp = Math.min(P.maxHp, P.hp + 0.25 * upLv('regen') * dt);
}
function dot(n, msg) {
  if (P.dead) return;
  P.hp = Math.max(0, P.hp - n * diff().dmg);
  refreshHud();
  if (P.hp <= 0) { P.killedBy = 'poison'; die(msg); }
}
function onEnterRoom(i) {
  const bk = bossKind(i);
  if (bk) { codexSee(bk); startBoss(bk, i); }
  const prev = i - 1;
  if (bossKind(prev) && !P.bossDone[prev]) {
    P.bossDone[prev] = 1; S.bosses = (S.bosses | 0) + 1;
    gainGold(150 + prev * 3);
    SBX.banner('🏆 보스 돌파!<br><small style="font-size:16px">💰 보너스를 받았어요</small>', 2400);
    checkAch(); persist();
  }
  if (P.eyeSeen === false && P.eyeRoom === prev) { S.eyesAvoided = (S.eyesAvoided | 0) + 1; checkAch(); }
  P.eyeSeen = null; P.eyeRoom = -1;
  P.noSnare = (P.noSnare | 0) + 1;
  if (P.noSnare >= 20 && !S.snareFree) { S.snareFree = 1; checkAch(); }
  if (P.mods.endless) { S.endlessBest = Math.max(S.endlessBest | 0, i + 1); checkAch(); }
  P.hurtRoom = 0;
  ENTER_HOOKS.forEach(f => { try { f(i); } catch (e) { console.log('enterHook', e); } });
}
function startBoss(kind, i) {
  if (kind === 'figure') { figRoom = i; spawnFigure(); }
  else if (kind === 'warden') spawnWarden(i);
  else if (kind === 'twin') spawnTwins(i);
  else if (kind === 'gate') startGate(i);
}
function updateExt(dt) {
  UPDATE_HOOKS.forEach(f => { try { f(dt); } catch (e) { console.log('updHook', e); } });
  if (P.smokeT > 0) ents.forEach(e => { if (e.type === 'seek') e.z -= e.speed * dt * 0.8; });
  if (P.hp > 0 && P.hp < P.maxHp * 0.3 && !P.dead) {
    UI.vig.style.background = 'radial-gradient(ellipse at center,transparent 25%,#7f0000cc 100%)';
  } else UI.vig.style.background = 'radial-gradient(ellipse at center,transparent 40%,#000d 100%)';
}
function lightExt() {
  const sk = torchSkin();
  torch.color.setHex(sk.c);
  if (P.darkT > 0) lamps.forEach(l => { l.intensity *= 0.08; });
  if (P.mods.fog) scene.fog.far = Math.min(scene.fog.far, 22);
}

// ---------- 아이템 효과 ----------
function useItemExt(d) {
  switch (d.use) {
    case 'smoke': P.smokeT = 12; SBX.banner('🌫️ 연막이 퍼졌어요!', 1400); return true;
    case 'bell': bellPos = { x: rand(-3, 3), z: P.z + 16 }; P.bellT = 8; SBX.banner('🔔 짤랑! 멀리서 종이 울려요', 1400); return true;
    case 'radar': P.radarT = 30; return true;
    case 'drink': P.drinkT = 8; return true;
    case 'shield':
      if (P.shield >= 1) { SBX.toast('이미 방패가 있어요'); return false; }
      P.shield = 1; return true;
    case 'magnet': {
      const R = rooms[P.cur]; let n = 0;
      if (R) R.inter.forEach(o => { if (!o.used && (o.type === 'drawer' || o.type === 'chest')) { doInteract(o); n++; } });
      if (!n) { SBX.toast('이 방에는 털 곳이 없어요'); return false; }
      return true;
    }
    case 'hourglass':
      if (eventTimer > 0) { eventTimer = -1; eventType = null; flick = 0; SBX.banner('⏳ 다가오던 이벤트가 사라졌어요', 1800); return true; }
      SBX.toast('지금은 취소할 이벤트가 없어요'); return false;
    case 'apple':
      if (P.hp >= P.maxHp && P.regenT > 0) return false;
      P.hp = Math.min(P.maxHp, P.hp + 20); P.regenT = 10; refreshHud(); return true;
    case 'battery': P.batT = 120; return true;
    case 'decoy': P.decoy = { x: P.x, z: P.z }; P.decoyT = 10; placeDecoy(); return true;
    case 'vial':
      if (P.poisonT <= 0 && P.hp >= P.maxHp) { SBX.toast('치료할 필요가 없어요'); return false; }
      P.poisonT = 0; P.hp = Math.min(P.maxHp, P.hp + 15); refreshHud(); return true;
  }
  return true;
}
function figureLure() {
  if (P.smokeT > 0) return 'smoke';
  if (P.bellT > 0 && bellPos) return bellPos;
  if (P.decoyT > 0 && P.decoy) return P.decoy;
  return null;
}
let decoyMesh = null;
function placeDecoy() {
  if (decoyMesh) scene.remove(decoyMesh);
  const g = new T.Group();
  g.add(new T.Mesh(new T.BoxGeometry(0.8, 1.5, 0.5), new T.MeshLambertMaterial({ color: 0x8a6a3a })));
  const h = new T.Mesh(new T.SphereGeometry(0.35, 8, 8), new T.MeshLambertMaterial({ color: 0xe8c8a0 }));
  h.position.y = 1.0; g.add(h);
  g.position.set(P.decoy.x, 0.8, P.decoy.z);
  scene.add(g); decoyMesh = g;
  UPDATE_HOOKS.push(function chk() {
    if (P.decoyT <= 0 && decoyMesh) { scene.remove(decoyMesh); decoyMesh = null; const k = UPDATE_HOOKS.indexOf(chk); if (k >= 0) UPDATE_HOOKS.splice(k, 1); }
  });
}
function statusExt(bits) {
  if (P.poisonT > 0) bits.push('☠️' + Math.ceil(P.poisonT));
  if (P.shield > 0) bits.push('🛡️');
  if (P.slowT > 0) bits.push('🪤' + Math.ceil(P.slowT));
  if (P.drinkT > 0) bits.push('🥤' + Math.ceil(P.drinkT));
  if (P.smokeT > 0) bits.push('🌫️' + Math.ceil(P.smokeT));
  if (P.bellT > 0) bits.push('🔔' + Math.ceil(P.bellT));
  if (P.batT > 0) bits.push('🔋' + Math.ceil(P.batT));
  if (P.regenT > 0) bits.push('🍎' + Math.ceil(P.regenT));
  if (P.radarT > 0) bits.push('📡' + Math.ceil(P.radarT));
  if (P.decoyT > 0) bits.push('🎭' + Math.ceil(P.decoyT));
  if (P.haltT > 0) bits.push('⛔' + Math.ceil(P.haltT));
}

// ---------- 부활 부적 / 승리 ----------
function useCharm() {
  if (diff().noRevive) return false;
  const idx = P.inv.indexOf('charm');
  if (idx < 0) return false;
  P.inv.splice(idx, 1);
  S.items.charm = Math.max(0, (S.items.charm | 0) - 1);
  P.hp = Math.ceil(P.maxHp * 0.5); P.poisonT = 0; P.hide = null; UI.hide.style.display = 'none';
  persist(); refreshInv(); refreshHud();
  emitFlash('#fde047');
  SBX.banner('🧿 부활 부적이 당신을 되살렸어요!', 2600);
  return true;
}
function onWin() {
  const bonus = Math.round(500 * goldMul());
  S.wins++; S.gold += bonus; S.totalGold += bonus; P.run += bonus;
  S.winsBy[S.diff] = (S.winsBy[S.diff] | 0) + 1;
  const tm = Math.floor(P.runT || 0);
  if (!S.bestTime || tm < S.bestTime) S.bestTime = tm;
  S.best = 100;
  SBX.award(P.run);
  const got = P.run; P.run = 0;
  Snd.win(); pushHist(true, 100, got, tm);
  checkAch(); persist();
  showResult(true, '🎉 100번째 방을 탈출했어요!', { gold: got, bonus, time: tm });
}
function pushHist(win, rooms_, gold, tm) {
  S.hist.unshift({ w: win ? 1 : 0, r: rooms_, g: gold, t: tm, d: S.diff, m: RUN.mode, n: Object.keys(P.mods).filter(k => P.mods[k] && MODS[k]).length });
  if (S.hist.length > 12) S.hist.length = 12;
}
/* ============================================================
   사운드 확장: 분위기 드론 / 심장 박동 / Rush 진동 / 바닥별 발소리
   ============================================================ */
const Amb = { on: false, drone: null, droneG: null, lfo: null, rum: null, rumG: null, hb: 0, mood: 0 };
const THEME_HUM = { hall: 55, bedroom: 61, library: 49, green: 66, storage: 46, kitchen: 58, bathroom: 70, ballroom: 65, basement: 41, gallery: 62, chapel: 73, lab: 77, attic: 52, casino: 69, mirror: 80, nursery: 74 };
const STEP_KIND = { hall: 'wood', bedroom: 'wood', library: 'wood', attic: 'wood', nursery: 'wood', green: 'soft', ballroom: 'wood', casino: 'soft', gallery: 'stone', chapel: 'stone', mirror: 'stone', kitchen: 'tile', bathroom: 'tile', lab: 'tile', basement: 'stone', storage: 'stone' };

function ambStart() {
  if (Amb.on || !S.set.sound) return;
  Snd.init();
  const c = Snd.ctx;
  if (!c) return;
  try {
    Amb.drone = c.createOscillator(); Amb.drone.type = 'triangle'; Amb.drone.frequency.value = 55;
    Amb.droneG = c.createGain(); Amb.droneG.gain.value = 0;
    Amb.lfo = c.createOscillator(); Amb.lfo.frequency.value = 0.18;
    const lg = c.createGain(); lg.gain.value = 3;
    Amb.lfo.connect(lg); lg.connect(Amb.drone.frequency);
    Amb.drone.connect(Amb.droneG); Amb.droneG.connect(c.destination);
    Amb.rum = c.createOscillator(); Amb.rum.type = 'sawtooth'; Amb.rum.frequency.value = 38;
    Amb.rumG = c.createGain(); Amb.rumG.gain.value = 0;
    Amb.rum.connect(Amb.rumG); Amb.rumG.connect(c.destination);
    Amb.drone.start(); Amb.lfo.start(); Amb.rum.start();
    Amb.on = true;
  } catch (e) { Amb.on = false; }
}
function ambSet(node, v, t) {
  try { node.gain.setTargetAtTime(v, Snd.ctx.currentTime, t || 0.3); } catch (e) { /* 무시 */ }
}
function stepKind() {
  const R = rooms[P.cur];
  return R ? STEP_KIND[R.theme] || 'wood' : 'wood';
}
Snd.step = function () {
  const k = stepKind(), j = Math.random() * 20;
  if (k === 'tile') this.tone(240 + j, 0.05, 'square', 0.025);
  else if (k === 'stone') this.tone(120 + j, 0.09, 'triangle', 0.04, -30);
  else if (k === 'soft') this.tone(70 + j, 0.07, 'sine', 0.03);
  else this.tone(90 + j, 0.06, 'triangle', 0.03);
};
Snd.heart = function () {
  this.tone(52, 0.12, 'sine', 0.14);
  setTimeout(() => this.tone(46, 0.14, 'sine', 0.1), 170);
};
Snd.creak = function () { this.tone(180, 0.5, 'sawtooth', 0.04, -90); };

UPDATE_HOOKS.push(function (dt) {
  if (!S.set.sound) { if (Amb.on) { ambSet(Amb.droneG, 0); ambSet(Amb.rumG, 0); } return; }
  if (!Amb.on) { if (Snd.ctx) ambStart(); else return; }
  const R = rooms[P.cur];
  const base = R ? THEME_HUM[R.theme] || 55 : 55;
  try { Amb.drone.frequency.setTargetAtTime(base, Snd.ctx.currentTime, 1.2); } catch (e) { /* 무시 */ }
  const vol = (S.set.vol === undefined ? 1 : S.set.vol);
  const dark = P.darkT > 0 || (R && R.variant === 'dark' && R.lampMul < 0.5);
  ambSet(Amb.droneG, (dark ? 0.05 : 0.022) * vol, 0.6);
  // Rush 계열이 가까울수록 낮은 진동음
  let near = 999;
  ents.forEach(e => { if (e.type !== 'seek') near = Math.min(near, Math.abs(e.z - P.z)); });
  const r = near < 70 ? (1 - near / 70) : 0;
  ambSet(Amb.rumG, r * 0.13 * vol, 0.15);
  if (Amb.rum && Snd.ctx) { try { Amb.rum.frequency.setTargetAtTime(34 + r * 26, Snd.ctx.currentTime, 0.2); } catch (e) { /* 무시 */ } }
  // 낮은 체력 심장 박동
  if (P.hp > 0 && P.hp < P.maxHp * 0.3 && !P.dead) {
    Amb.hb -= dt;
    if (Amb.hb <= 0) { Amb.hb = 0.85; Snd.heart(); }
  }
});
/* ============================================================
   추가 이야기 데이터: 새 구역·NPC·사건에 얽힌 메모 / 수수께끼 / 팁 / 사망 힌트
   (LORE는 인덱스로 저장되므로 항상 끝에만 추가한다)
   ============================================================ */
LORE.push(
  // --- 주방 직원 ---
  { t: '주방장의 쪽지', b: '냉장고 문에 자꾸 손자국이 생긴다. 안에서 찍힌 것 같은데, 열어볼 용기가 나지 않는다.' },
  { t: '조리 일지', b: '오늘 수프는 열 그릇을 끓였다. 손님은 한 명도 오지 않았는데 냄비는 바닥까지 비어 있었다.' },
  { t: '식자재 목록', b: '양파 40개, 감자 60개, 그리고 "그것이 먹을 것" 한 상자. 마지막 줄은 누가 적었는지 모르겠다.' },
  // --- 간호·의무실 ---
  { t: '의무실 기록 #1', b: '붕대가 하루에 열 롤씩 사라진다. 다친 사람은 없는데 말이다.' },
  { t: '의무실 기록 #2', b: '의사 선생님은 환자가 올 때만 나타난다. 환자가 없을 때는 어디에 계신지 아무도 모른다.' },
  { t: '처방전 사본', b: '“하루 세 번, 어둠 속에서는 눈을 감고 복용할 것.” 무엇을 복용하라는 건지는 적혀 있지 않다.' },
  // --- 카지노 ---
  { t: '딜러의 메모', b: '슬롯머신은 다섯 번 이후에는 항상 고장난다. 고장난 게 아니라 쉬는 거라고 한다. 무엇이 쉬는 걸까.' },
  { t: '도박꾼의 유서', b: '7이 세 개 나오던 날 모든 걸 잃었다. 💀이 나오면 그만두라는 말을 믿었어야 했다.' },
  { t: '금고 관리 지침', b: '카지노 금고는 매주 월요일에 비운다. 하지만 이 호텔에는 월요일이 오지 않는다.' },
  // --- 예배당 ---
  { t: '신부의 기도문', b: '이곳에서 기도하는 이에게 평안을. 다만 아무것도 바라지 않는 기도가 가장 잘 들린다.' },
  { t: '헌금함 안내', b: '헌금은 마음만큼. 그러나 마음이 너무 가벼우면 기도도 가벼워진다.' },
  { t: '고해소 낙서', b: '“여기 숨으면 아무도 못 찾는다. 하지만 누군가 이미 안에 있을 수도 있다.”' },
  // --- 온실·정원 ---
  { t: '정원사의 수첩', b: '분수에 동전을 던지면 소원이 이뤄진다고들 한다. 실은 분수가 동전을 먹고 대신 무언가를 토해낸다.' },
  { t: '화분 라벨', b: '“빛나는 꽃 — 눈을 오래 맞추지 마시오. 꽃도 당신을 보고 있습니다.”' },
  // --- 아기방 ---
  { t: '오르골 사용법', b: '오르골이 울리는 동안에는 이상하게 복도가 조용하다. 그래서 일부러 태엽을 끝까지 감는 이도 있다.' },
  { t: '아기방 돌봄 일지', b: '아이는 한 번도 울지 않았다. 대신 인형들의 위치가 매일 조금씩 바뀐다.' },
  // --- 연회장 ---
  { t: '악단장의 편지', b: '축음기는 태엽을 감으면 사십오 초 동안 왈츠를 튼다. 그 동안만큼은 홀 전체가 숨을 죽인다.' },
  { t: '무도회 초대장', b: '“정각에 오세요. 늦으면 춤출 상대가 없습니다. 이미 모두 추고 있으니까요.”' },
  // --- 도서관 ---
  { t: '사서의 쪽지', b: '펼쳐진 책은 건드리지 마시오. 건드렸다면 최소한 끝까지 읽으시오.' },
  { t: '대출 카드', b: '이 책을 마지막으로 빌린 사람: 기록 없음. 반납 기한: 이미 지남.' },
  // --- 실험실·지하 ---
  { t: '연구 노트 #7', b: '녹색 가스는 환기구가 막히면 고인다. 마스크 없이 들어가는 건 바보짓이다. 그래도 들어가는 이가 있다.' },
  { t: '연구 노트 #12', b: '반응속도를 시험하는 콘솔은 신입에게 가르치기 위한 것이다. 지금은 아무도 그 신입을 기억하지 못한다.' },
  { t: '지하 배관 점검표', b: '지하 3층이 물에 잠겼다. 배수는 포기했다. 대신 장화를 지급한다.' },
  // --- 지진·정전 ---
  { t: '시설팀 경고문', b: '정전이 나면 가만히 서서 눈이 어둠에 익숙해지기를 기다릴 것. 서두르면 더 길을 잃는다.' },
  { t: '진동 기록지', b: '호텔 전체가 흔들리는 날이 있다. 그럴 때는 벽 쪽을 피하고 천장에서 먼 곳으로 움직일 것.' },
  { t: '기상 일지', b: '이 호텔 위에만 먹구름이 낀다. 폭풍이 치는 동안에는 번개가 칠 때마다 불이 깜빡인다. Rush와 헷갈리지 말 것.' },
  // --- 마지막 부분 ---
  { t: '지배인의 일기 #11', b: '오늘도 방 번호가 하나 늘어난 것 같다. 아무도 세어보지 않았지만 분명히 그렇다.' },
  { t: '지배인의 일기 #12', b: '숨는 곳이 많아질수록 숨바꼭질은 길어진다. 그래서 이 호텔에 숨을 곳이 이렇게 많은지도 모른다.' },
  { t: '지배인의 마지막 메모', b: '끝까지 간 사람은 열쇠를 건넬 것이다. 그 열쇠가 어디 문을 여는지는 나도 모른다.' }
);

RIDDLES.push(
  { q: '먹으면 먹을수록 배고파지는 것은?', a: ['불', '빵', '구름'] },
  { q: '다리는 넷인데 걷지 못하는 것은?', a: ['의자', '고양이', '개미'] },
  { q: '입은 있는데 말은 못 하고, 물은 마시는데 목은 안 마르는 것은?', a: ['병', '물고기', '컵'] },
  { q: '뒤집어도 똑같이 읽히는 숫자 중 가장 작은 두 자리 수는?', a: ['11', '10', '12'] },
  { q: '가지고 있으면 아무도 모르지만 말하면 사라지는 것은?', a: ['비밀', '노래', '그림자'] },
  { q: '쓰면 쓸수록 짧아지는 것은?', a: ['연필', '노래', '이야기'] },
  { q: '불 속에서도 타지 않고 물 속에서도 젖지 않는 것은?', a: ['그림자', '얼음', '모래'] },
  { q: '머리는 있는데 얼굴은 없고, 꼬리는 있는데 몸통은 없는 것은?', a: ['동전', '뱀', '혜성'] },
  { q: '눈이 하나뿐이지만 아무것도 볼 수 없는 것은?', a: ['바늘', '폭풍', '감자'] },
  { q: '한 번 깨지면 다시 붙일 수 없는, 눈에 보이지 않는 것은?', a: ['침묵', '유리', '그림자'] },
  { q: '방은 있는데 문이 없고, 열쇠는 있는데 자물쇠가 없는 것은?', a: ['건반', '지도', '책'] },
  { q: '밤에 찾아와서 아침에 사라지는 것은?', a: ['꿈', '달', '별'] },
  { q: '두 사람이 함께 있어야 완성되는 도박은?', a: ['내기', '혼자놀이', '주문'] }
);

TIPS.push(
  '슬롯머신은 한 방에서 다섯 번만 당길 수 있어요. 골드가 아깝다면 안 당겨도 돼요.',
  '소원 분수에는 동전 25개가 필요해요. 가끔은 아무 일도 일어나지 않아요.',
  '예배당 제단에서 헌금하면 이번 런 동안 받는 피해가 줄어들어요.',
  '연회장 축음기는 45초 동안 이벤트를 잠잠하게 만들어요.',
  '아기방 오르골은 켜 둔 방에서 이벤트 타이머를 늘려줘요.',
  '정전이 나면 라이터나 손전등으로 앞을 비추세요. 가만히 있는 건 가장 나쁜 선택이에요.',
  '지진 때 바닥에 붉은 원이 보이면 그 자리에서 벗어나세요. 낙하물이 떨어져요.',
  '번개가 칠 때마다 불이 깜빡이지만, 폭풍우 때는 Rush가 아니에요.',
  '안내 영혼은 세 가지 축복 중 하나만 줘요. 상황에 맞게 고르세요.',
  '요리사의 수프는 서서히 체력을 회복시켜 줘요. 전투 전에 먹어 두세요.',
  '의사는 한 번만 무료로 치료해 줘요. 체력이 꽉 차 있을 땐 반응하지 않아요.',
  '반응속도 콘솔은 초록불이 켜질 때까지 참으세요. 일찍 누르면 감전돼요.',
  '주방의 불길은 가까이 가면 큰 피해를 줘요. 멀리 돌아가세요.',
  '독가스 구역은 가로질러 달리는 게 빨라요. 안에서 숨어 있으면 중독되지 않아요.',
  '침수된 방에서는 이동이 느려지고 발소리가 커져요.',
  '새로운 은신처 11종을 모두 써 보면 업적과 칭호를 얻어요.',
  '탐험 일지에서 본 적 없는 구역·은신처·NPC를 확인할 수 있어요.'
);

Object.assign(DEATH_HINTS, {
  quake: '지진이 나면 바닥에 붉은 원이 나타나요. 낙하 위치를 보고 옆으로 피하세요.',
  slot: '슬롯머신의 💀 두 개 이상은 저주예요. 체력이 낮을 땐 당기지 마세요.',
  gas: '독가스 안에 오래 머무르면 중독돼요. 해독제를 챙기세요.',
  flood: '침수된 방은 느려지고 소리가 커져요. 위험한 이벤트가 오기 전에 서두르세요.',
  blackout: '정전 때는 라이터를 켜세요. 어둠 속에서 서 있는 건 위험해요.',
  storm: '폭풍우 때문에 불이 깜빡일 땐 침착하게 상황을 확인하세요.'
});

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
  const R = { i, g, z0, z1, boxes: [], inter: [], theme: themeOf(i), locked: roomLocked(i), door: null, open: false, cs: 1, lampColor: th.lamp };
  R.dupe = isDupeRoom(i); R.chase = chaseZoneOf(i) >= 0; R.special = specialOf(i); R.gx = R.dupe ? DOORS_DATA.dupe.slots[roomHash(i, 981) % 3] : 0;
  const B = (x0, x1, za, zb) => R.boxes.push({ x0, x1, z0: za, z1: zb });

  bx(g, mat(th.floor), 0, -0.1, z0 + RL / 2, RW, 0.2, RL);
  bx(g, mat(th.ceil), 0, RH + 0.1, z0 + RL / 2, RW, 0.2, RL);
  bx(g, mat(th.wall), -RW / 2 - 0.25, RH / 2, z0 + RL / 2, 0.5, RH, RL);
  bx(g, mat(th.wall), RW / 2 + 0.25, RH / 2, z0 + RL / 2, 0.5, RH, RL);
  B(-RW / 2 - 1, -RW / 2, z0 - 1, z1 + 1);
  B(RW / 2, RW / 2 + 1, z0 - 1, z1 + 1);
  bx(g, mat(th.carpet), 0, 0.02, z0 + RL / 2, 4, 0.04, RL - 2);

  // 끝 벽 + 문
  const gw = R.dupe ? DOORS_DATA.dupe.width : 4, gx = R.gx;
  [[-RW / 2, gx - gw / 2], [gx + gw / 2, RW / 2]].forEach(([a, b]) => {
    bx(g, mat(th.wall), (a + b) / 2, RH / 2, z1, b - a, RH, 0.5);
    B(a, b, z1 - 0.3, z1 + 0.3);
  });
  bx(g, mat(th.wall), gx, RH - 0.5, z1, gw, 1, 0.5);
  const dm = bx(g, R.locked ? mat(0x5a2a2a) : mat(0x8a5a2a), gx, 1.9, z1, gw, 3.8, 0.4);
  R.door = { m: dm, box: { x0: gx - gw / 2, x1: gx + gw / 2, z0: z1 - 0.3, z1: z1 + 0.3 } };
  R.boxes.push(R.door.box);
  const pl = plate(String(i + 2), 1.4, 0.7);
  pl.position.set(gx, 3.4, z1 - 0.25); pl.rotation.y = Math.PI; g.add(pl);
  if (R.locked) bx(g, KEYM, gx, 1.6, z1 - 0.25, 0.4, 0.4, 0.1);
  if (R.dupe) buildDupeDoors(R, g);
  if (R.chase || R.special) { if (R.chase) buildChaseRoom(R, g, B); else buildSpecialRoom(R, g, B); rooms[i] = R; rebuildLists(); return R; }

  // 테마별 오브젝트
  const nC = 1 + (rnd() < 0.5 ? 1 : 0);
  for (let k = 0; k < nC; k++) addCloset(R, g, B, k);
  if (R.theme === 'bedroom') { addBed(R, g, B); addDrawer(R, g, B); addDrawer(R, g, B); }
  else if (R.theme === 'library') { addShelf(R, g, B); addShelf(R, g, B); addShelf(R, g, B); addDrawer(R, g, B); addChest(R, g, B); }
  else if (R.theme === 'green') { addPlants(R, g, B); addDrawer(R, g, B); }
  else if (R.theme === 'storage') { addCrates(R, g, B); addChest(R, g, B); addDrawer(R, g, B); }
  else if (THEME_BUILD[R.theme]) THEME_BUILD[R.theme](R, g, B);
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
  roomExtras(R, g, B);
  rooms[i] = R;
  rebuildLists();
  return R;
}
function dropRoom(i) {
  const r = rooms[i];
  if (!r) return;
  scene.remove(r.g);
  freeObject(r.g);
  delete rooms[i];
  rebuildLists();
}

// ---------- 플레이어 상태 ----------
const P = {
  x: 0, z: 3, hide: null, dead: false, key: false,
  hp: 100, maxHp: 100, run: 0, cur: 0, max: 0, crouch: false,
  speedT: 0, lightT: 0, flareT: 0, inv: [], stepT: 0, lookT: 0,
  poisonT: 0, slowT: 0, shield: 0, decoyT: 0, bellT: 0, smokeT: 0, radarT: 0, batT: 0, regenT: 0, darkT: 0,
  haltT: 0, eyeT: 0, hurtRoom: 0, t0: 0, mods: {}, mode: 'normal', hidesRun: 0, bossDone: {}
};
function ensureRooms() {
  for (let i = Math.max(0, P.cur - 1); i <= Math.min(maxRoom() - 1, P.cur + 3); i++) if (!rooms[i]) buildRoom(i);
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
   방 테마 11종: 주방 / 욕실 / 연회장 / 지하실 / 미술관 / 예배당 /
   실험실 / 다락방 / 카지노 / 거울의 방 / 아이 방
   ============================================================ */

// ---------- 주방 ----------
THEME_BUILD.kitchen = function (R, g, B) {
  const metal = mat(0xb8bcc0), dark = mat(0x2a2a2e);
  // 벽을 따라 놓인 조리대
  [-1, 1].forEach(side => {
    const z = R.z0 + 4 + rnd() * 5;
    solid(R, g, metal, side * (RW / 2 - 0.9), 0.55, z, 1.4, 1.1, 6);
    bx(g, mat(0x555a60), side * (RW / 2 - 0.9), 1.12, z, 1.5, 0.06, 6.1);
  });
  // 가스레인지
  const sz = R.z0 + 14 + rnd() * 4, ss = rnd() < 0.5 ? -1 : 1;
  solid(R, g, dark, ss * (RW / 2 - 1), 0.5, sz, 1.6, 1, 1.8);
  [[-0.3, -0.4], [0.3, -0.4], [-0.3, 0.4], [0.3, 0.4]].forEach(([a, b]) =>
    bx(g, mat(0xff5a20, { emissive: 0xaa2200 }), ss * (RW / 2 - 1) + a, 1.04, sz + b, 0.35, 0.05, 0.35));
  // 냉장고 (열면 안 돼요!)
  const fz = R.z0 + 2.5 + rnd() * 3;
  solid(R, g, mat(0xdfe4e8), -ss * (RW / 2 - 1), 1.7, fz, 1.5, 3.4, 1.4);
  bx(g, mat(0x777f88), -ss * (RW / 2 - 1.78), 2.4, fz + 0.5, 0.06, 0.9, 0.08);
  // 식탁
  addTable(R, g, rand(-0.5, 0.5) + (rnd() < 0.5 ? -4 : 4), R.z0 + 11 + rnd() * 3, 2.4, 1.4, 1, 0xa87a4a, true);
  // 매달린 냄비
  for (let k = 0; k < 4; k++) cyl(g, mat(0x8a8d92), -1.2 + k * 0.8, RH - 1.2, R.z0 + 6 + k * 0.4, 0.25, 0.28);
  bx(g, mat(0x3a3a3e), 0, RH - 0.6, R.z0 + 6.6, 3.4, 0.08, 0.08);
  // 타일 줄무늬
  addTiles(g, R, 0x555248);
  addLootSet(R, g, B, 2 + (rnd() < 0.4 ? 1 : 0), rnd() < 0.4 ? 1 : 0);
};

// ---------- 욕실 ----------
THEME_BUILD.bathroom = function (R, g, B) {
  const white = mat(0xf0f4f6), tile = mat(0x9ac4cc);
  // 욕조
  const side = rnd() < 0.5 ? -1 : 1;
  const bz = R.z0 + 4 + rnd() * 4;
  solid(R, g, white, side * (RW / 2 - 1.4), 0.5, bz, 2, 1, 4);
  bx(g, mat(0x6ab8e8, { emissive: 0x113355 }), side * (RW / 2 - 1.4), 0.98, bz, 1.6, 0.04, 3.6);
  // 세면대 줄
  for (let k = 0; k < 3; k++) {
    const z = R.z0 + 10 + k * 3.2;
    solid(R, g, white, -side * (RW / 2 - 0.9), 0.9, z, 1.1, 0.15, 1.4);
    bx(g, white, -side * (RW / 2 - 0.9), 0.45, z, 0.5, 0.9, 0.5);
    bx(g, mat(0xcfe3ff, { emissive: 0x335577 }), -side * (RW / 2 - 0.18), 2, z, 0.05, 1.4, 1.1);
  }
  // 칸막이 화장실
  for (let k = 0; k < 2; k++) {
    const z = R.z0 + 14.5 + k * 3.2;
    solid(R, g, tile, side * (RW / 2 - 0.5), 1.2, z - 1.5, 0.1, 2.4, 3);
    bx(g, white, side * (RW / 2 - 1.2), 0.4, z, 0.7, 0.8, 0.9);
  }
  // 바닥 물웅덩이
  for (let k = 0; k < 3; k++) bx(g, mat(0x5aa8d8, { emissive: 0x112a44, transparent: true, opacity: 0.6 }), rand(-3, 3), 0.045, R.z0 + 3 + rnd() * (RL - 6), rand(0.8, 1.6), 0.02, rand(0.8, 1.6));
  addTiles(g, R, 0x6a9aa4);
  addLootSet(R, g, B, 1 + (rnd() < 0.5 ? 1 : 0), 0);
};

// ---------- 연회장 ----------
THEME_BUILD.ballroom = function (R, g, B) {
  addPillars(R, g, 4, 0xe8dcc0);
  addChandelier(g, 0, R.z0 + 6, 0xffe9a0);
  addChandelier(g, 0, R.z0 + 18, 0xffe9a0);
  addRug(g, R, 0, R.z0 + RL / 2, 5.5, RL - 4, 0x8a1a2a);
  // 뷔페 테이블
  [-1, 1].forEach((s, k) => {
    const z = R.z0 + 7 + k * 8;
    solid(R, g, mat(0xf2e8d0), s * 5.6, 0.55, z, 1.2, 1.1, 3.4);
    for (let n = 0; n < 4; n++) bx(g, mat([0xd24a4a, 0xe8b84a, 0x6aa84a, 0xc86ad2][n]), s * 5.6, 1.2, z - 1.2 + n * 0.8, 0.5, 0.2, 0.5);
  });
  // 무대
  const sx = (rnd() < 0.5 ? -1 : 1) * 4.5;
  bx(g, mat(0x5a3a1a), sx, 0.15, R.z0 + RL - 3, 3.2, 0.3, 3.4);
  R.boxes.push({ x0: sx - 1.6, x1: sx + 1.6, z0: R.z0 + RL - 4.7, z1: R.z0 + RL - 1.3 });
  for (let n = 0; n < 6; n++) addSconce(g, n % 2 ? 1 : -1, R.z0 + 3 + n * 3.6, 0xffd890);
  addLootSet(R, g, B, 2, 1);
};

// ---------- 지하실 ----------
THEME_BUILD.basement = function (R, g, B) {
  addPipe(g, -3.4, RH - 0.5, R.z0, R.z0 + RL, 0.2, 0x6a6a72);
  addPipe(g, 3.4, RH - 0.9, R.z0, R.z0 + RL, 0.28, 0x7a5a4a);
  addPipe(g, 0, RH - 0.4, R.z0, R.z0 + RL, 0.14, 0x5a6a6a);
  // 보일러
  const bs = rnd() < 0.5 ? -1 : 1, bz = R.z0 + 6 + rnd() * 10;
  cyl(g, mat(0x5a5a62), bs * 5, 1.5, bz, 1, 3);
  R.boxes.push({ x0: bs * 5 - 1, x1: bs * 5 + 1, z0: bz - 1, z1: bz + 1 });
  bx(g, mat(0xff4020, { emissive: 0xaa2000 }), bs * 5 - bs * 0.95, 0.9, bz, 0.12, 0.3, 0.3);
  // 통
  const n = 4 + Math.floor(rnd() * 3);
  for (let k = 0; k < n; k++) { const s = sideSpot(R, 2.5); addBarrel(R, g, s.x, s.z, [0x6b4a28, 0x3a5a6a, 0x5a2a2a][k % 3]); }
  // 물 새는 자국
  for (let k = 0; k < 3; k++) bx(g, mat(0x1a2a3a, { transparent: true, opacity: 0.55 }), rand(-2.5, 2.5), 0.04, R.z0 + 3 + rnd() * (RL - 6), rand(1, 2), 0.02, rand(1, 2));
  addCobweb(g, -RW / 2 + 0.6, RH - 0.4, R.z0 + 2, 1.2);
  addCobweb(g, RW / 2 - 0.6, RH - 0.4, R.z0 + 14, 1.2);
  addCrates(R, g, B);
  addLootSet(R, g, B, 1, 1);
};

// ---------- 미술관 ----------
THEME_BUILD.gallery = function (R, g, B) {
  // 큰 액자들
  const cols = [0x6a2a2a, 0x2a4a6a, 0x4a6a2a, 0x6a4a2a, 0x4a2a6a, 0x2a6a5a];
  for (let k = 0; k < 6; k++) {
    const s = k % 2 ? 1 : -1, z = R.z0 + 3 + k * 3.4;
    bx(g, mat(0x8a6a2a, { emissive: 0x221500 }), s * (RW / 2 - 0.03), 2.5, z, 0.08, 2.4, 2.8);
    bx(g, mat(cols[k]), s * (RW / 2 - 0.08), 2.5, z, 0.06, 2, 2.4);
    addSconce(g, s, z + 1.6, 0xfff0c0);
  }
  // 조각상 받침대
  for (let k = 0; k < 2; k++) { const sp = sideSpot(R, 4); addStatue(R, g, sp.x, sp.z, k ? 0xc8c4b8 : 0xa8a49a); }
  addBench(R, g, rand(-4, -3), R.z0 + 10, 2.2);
  addBench(R, g, rand(3, 4), R.z0 + 15, 2.2);
  addRug(g, R, 0, R.z0 + RL / 2, 3, RL - 3, 0x2a2a5a);
  addLootSet(R, g, B, 2, 0);
};

// ---------- 예배당 ----------
THEME_BUILD.chapel = function (R, g, B) {
  // 신도석 (가운데 통로 남김)
  for (let k = 0; k < 5; k++) {
    const z = R.z0 + 4 + k * 3.2;
    [-1, 1].forEach(s => {
      solid(R, g, mat(0x4a2e18), s * 3.6, 0.5, z, 3, 0.9, 0.9);
      bx(g, mat(0x4a2e18), s * 3.6, 1.1, z + 0.3, 3, 0.8, 0.12);
    });
  }
  // 제단
  solid(R, g, mat(0xcfc8b8), 0, 0.6, R.z0 + RL - 2.4, 3.4, 1.2, 1.2);
  bx(g, mat(0x8a1a1a), 0, 1.22, R.z0 + RL - 2.4, 3.6, 0.04, 1.4);
  addCandle(g, -1.2, 1.2, R.z0 + RL - 2.4, 0.4);
  addCandle(g, 1.2, 1.2, R.z0 + RL - 2.4, 0.4);
  // 색유리창
  const gl = [0xd04040, 0x4060d0, 0x40b060, 0xd0b040];
  for (let k = 0; k < 4; k++) { addWindowPanel(g, -1, R.z0 + 3.5 + k * 5, gl[k], 1.6, 3); addWindowPanel(g, 1, R.z0 + 3.5 + k * 5, gl[(k + 2) % 4], 1.6, 3); }
  // 촛대
  for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1; cyl(g, mat(0x9a7a2a), s * 6.2, 0.7, R.z0 + 3 + k * 5.5, 0.12, 1.4); addCandle(g, s * 6.2, 1.4, R.z0 + 3 + k * 5.5, 0.35); }
  addLootSet(R, g, B, 1, 1);
};

// ---------- 실험실 ----------
THEME_BUILD.lab = function (R, g, B) {
  // 실험대
  for (let k = 0; k < 3; k++) {
    const s = k % 2 ? 1 : -1, z = R.z0 + 4 + k * 5;
    solid(R, g, mat(0x9aa4aa), s * 3.6, 0.55, z, 1.4, 1.1, 3.4);
    bx(g, mat(0x2a3a3a), s * 3.6, 1.14, z, 1.5, 0.06, 3.5);
    [0x60ff90, 0xff6090, 0x60c0ff].forEach((c, n) => cyl(g, mat(c, { emissive: c - 0x303030 }), s * 3.6, 1.4, z - 1 + n * 0.9, 0.14, 0.5));
  }
  // 거대한 유리관
  const tx = (rnd() < 0.5 ? -1 : 1) * 5.6, tz = R.z0 + RL - 4;
  cyl(g, mat(0x80ffc0, { emissive: 0x20aa60, transparent: true, opacity: 0.55 }), tx, 1.8, tz, 0.9, 3.6);
  R.boxes.push({ x0: tx - 0.9, x1: tx + 0.9, z0: tz - 0.9, z1: tz + 0.9 });
  // 기계와 깜빡이는 등
  for (let k = 0; k < 3; k++) {
    const sp = sideSpot(R, 3);
    solid(R, g, mat(0x3a444a), sp.x, 0.9, sp.z, 1.2, 1.8, 1);
    bx(g, mat(k % 2 ? 0x40ff70 : 0xff4040, { emissive: k % 2 ? 0x10aa30 : 0xaa1010 }), sp.x, 1.5, sp.z - 0.52, 0.3, 0.2, 0.06);
  }
  addLootSet(R, g, B, 2, rnd() < 0.5 ? 1 : 0);
};

// ---------- 다락방 ----------
THEME_BUILD.attic = function (R, g, B) {
  for (let k = 0; k < 5; k++) addBeam(g, R, R.z0 + 2 + k * 5);
  const n = 3 + Math.floor(rnd() * 2);
  for (let k = 0; k < n; k++) { const sp = sideSpot(R, 3); addTrunk(R, g, sp.x, sp.z); }
  for (let k = 0; k < 2; k++) { const sp = sideSpot(R, 4); addSheetFurniture(R, g, sp.x, sp.z); }
  for (let k = 0; k < 4; k++) addCobweb(g, (k % 2 ? 1 : -1) * (RW / 2 - 0.7), RH - 0.5, R.z0 + 2 + k * 6, 1.4);
  // 낡은 인형
  const sp = sideSpot(R, 5);
  bx(g, mat(0xd8b8a0), sp.x, 0.3, sp.z, 0.4, 0.6, 0.3);
  bx(g, mat(0xe8d0c0), sp.x, 0.75, sp.z, 0.3, 0.3, 0.3);
  addLootSet(R, g, B, 1, 2);
};

// ---------- 카지노 ----------
THEME_BUILD.casino = function (R, g, B) {
  // 슬롯머신
  for (let k = 0; k < 6; k++) {
    const s = k % 2 ? 1 : -1, z = R.z0 + 3 + Math.floor(k / 2) * 2.4;
    solid(R, g, mat(0x8a1a3a), s * (RW / 2 - 1), 1.1, z, 1.1, 2.2, 1.1);
    const c = [0xff4060, 0x40ff80, 0xffd040][k % 3];
    bx(g, mat(c, { emissive: c - 0x404040 }), s * (RW / 2 - 1.58), 1.7, z, 0.06, 0.7, 0.8);
    bx(g, mat(0xffffff, { emissive: 0xaaaaaa }), s * (RW / 2 - 0.4), 2.35, z, 0.1, 0.2, 0.7);
  }
  // 룰렛 테이블
  const rx = (rnd() < 0.5 ? -1 : 1) * 4.2, rz = R.z0 + 12;
  cyl(g, mat(0x0a5a2a), rx, 0.9, rz, 1.5, 0.2);
  cyl(g, mat(0x2a1a0a), rx, 0.5, rz, 0.3, 1);
  cyl(g, mat(0xaa2020), rx, 1.05, rz, 0.8, 0.08);
  R.boxes.push({ x0: rx - 1.5, x1: rx + 1.5, z0: rz - 1.5, z1: rz + 1.5 });
  // 카드 테이블
  addTable(R, g, -rx, R.z0 + 17, 2.2, 1.4, 1, 0x0a6a3a, true);
  for (let k = 0; k < 8; k++) bx(g, mat(0xffd040, { emissive: 0x886600 }), rand(-5, 5), 0.05, R.z0 + 2 + rnd() * (RL - 4), 0.25, 0.04, 0.25);
  addRug(g, R, 0, R.z0 + RL / 2, 4, RL - 2, 0x6a0a2a);
  addLootSet(R, g, B, 1, 2);
};

// ---------- 거울의 방 ----------
THEME_BUILD.mirror = function (R, g, B) {
  addCheckerFloor(g, R, 0x8a90a8, 0x4a5068);
  for (let k = 0; k < 5; k++) { addMirrorPanel(g, -1, R.z0 + 3 + k * 4.2, 2.6, 3.2); addMirrorPanel(g, 1, R.z0 + 3 + k * 4.2, 2.6, 3.2); }
  // 세워진 거울 몇 개
  for (let k = 0; k < 3; k++) {
    const sp = sideSpot(R, 4);
    solid(R, g, mat(0x3a3a4a), sp.x, 1.6, sp.z, 1.8, 3.2, 0.2);
    bx(g, mat(0xcfe3ff, { emissive: 0x5577aa }), sp.x, 1.6, sp.z + 0.12, 1.5, 2.9, 0.04);
  }
  addStatue(R, g, rand(3, 4.6), R.z0 + RL / 2, 0xd8e0f0);
  addLootSet(R, g, B, 2, 1);
};

// ---------- 아이 방 ----------
THEME_BUILD.nursery = function (R, g, B) {
  // 아기 침대
  for (let k = 0; k < 2; k++) {
    const sp = sideSpot(R, 3);
    solid(R, g, mat(0xf2e0c8), sp.x, 0.5, sp.z, 1.4, 1, 2.2);
    bx(g, mat(0xffc8d8), sp.x, 1.0, sp.z, 1.2, 0.2, 2);
    for (let n = -2; n <= 2; n++) bx(g, mat(0xf2e0c8), sp.x + n * 0.28, 1.5, sp.z + 1.0, 0.04, 0.8, 0.04);
  }
  // 장난감 블록
  const cols = [0xe84a4a, 0x4a8ae8, 0xe8d04a, 0x4ae88a];
  for (let k = 0; k < 7; k++) {
    const s = rnd() * 0.5 + 0.5;
    bx(g, mat(cols[k % 4]), rand(-4.5, 4.5), s / 2, R.z0 + 3 + rnd() * (RL - 6), s, s, s);
  }
  // 흔들 목마
  const hp = sideSpot(R, 6);
  solid(R, g, mat(0xb88a5a), hp.x, 0.6, hp.z, 0.5, 1.1, 1.6);
  bx(g, mat(0xd8b080), hp.x, 1.3, hp.z + 0.7, 0.4, 0.5, 0.4);
  // 별 모양 창
  addWindowPanel(g, -1, R.z0 + 8, 0x9ad0ff, 1.4, 1.4);
  addWindowPanel(g, 1, R.z0 + 16, 0xffd890, 1.4, 1.4);
  addRug(g, R, 0, R.z0 + RL / 2, 4.5, 4.5, 0x8ac8e8);
  addLootSet(R, g, B, 2, 0);
};
/* ============================================================
   장식 도우미: 기둥 / 샹들리에 / 테이블 / 창문 / 거미줄 등
   (테마 방 꾸미기에서 공통으로 사용)
   ============================================================ */
const CYL = new T.CylinderGeometry(1, 1, 1, 14);
function cyl(grp, m, x, y, z, r, h) {
  const o = new T.Mesh(CYL, m);
  o.scale.set(r, h, r);
  o.position.set(x, y, z);
  grp.add(o);
  return o;
}
// 가운데 통로(|x|<2.2)를 피해서 벽쪽에 놓을 자리를 뽑는다
function sideSpot(R, margin) {
  const m = margin || 3;
  const side = rnd() < 0.5 ? -1 : 1;
  return { x: side * rand(3, RW / 2 - 1.1), z: R.z0 + m + rnd() * (RL - m * 2), side };
}
function solid(R, g, m, x, y, z, w, h, d, collide) {
  const o = bx(g, m, x, y, z, w, h, d);
  if (collide !== false) R.boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  return o;
}
function addPillars(R, g, n, color) {
  const m = mat(color || 0xb8b0a0);
  for (let k = 0; k < n; k++) {
    const z = R.z0 + 3 + k * ((RL - 6) / Math.max(1, n - 1));
    [-1, 1].forEach(s => {
      cyl(g, m, s * 4.6, RH / 2, z, 0.5, RH);
      cyl(g, mat(0x8a8272), s * 4.6, 0.25, z, 0.75, 0.5);
      cyl(g, mat(0x8a8272), s * 4.6, RH - 0.25, z, 0.75, 0.5);
      R.boxes.push({ x0: s * 4.6 - 0.55, x1: s * 4.6 + 0.55, z0: z - 0.55, z1: z + 0.55 });
    });
  }
}
function addChandelier(g, x, z, color) {
  const metal = mat(0xc9a14a, { emissive: 0x332200 });
  cyl(g, metal, x, RH - 0.8, z, 0.12, 1.6);
  cyl(g, metal, x, RH - 1.7, z, 0.9, 0.12);
  const flame = mat(color || 0xffe9a0, { emissive: color || 0xffd060 });
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2;
    bx(g, flame, x + Math.cos(a) * 0.8, RH - 1.95, z + Math.sin(a) * 0.8, 0.12, 0.3, 0.12);
  }
}
function addRug(g, R, x, z, w, d, color) {
  bx(g, mat(color), x, 0.035, z, w, 0.03, d);
  bx(g, mat(color + 0x181818 > 0xffffff ? color : color + 0x181818), x, 0.05, z, w - 0.5, 0.02, d - 0.5);
}
function addTable(R, g, x, z, w, d, h, color, withChairs) {
  const m = mat(color || 0x7a4a2a);
  solid(R, g, m, x, h, z, w, 0.18, d);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(g, m, x + a * (w / 2 - 0.15), h / 2, z + b * (d / 2 - 0.15), 0.18, h, 0.18));
  if (withChairs) {
    [-1, 1].forEach(s => {
      bx(g, m, x, 0.45, z + s * (d / 2 + 0.6), 0.7, 0.9, 0.7);
    });
  }
}
function addWindowPanel(g, side, z, color, w, h) {
  const m = new T.MeshBasicMaterial({ color });
  const p = new T.Mesh(new T.PlaneGeometry(w || 1.6, h || 2.2), m);
  p.position.set(side * (RW / 2 - 0.02), 2.4, z);
  p.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
  g.add(p);
  bx(g, mat(0x2a1a10), side * (RW / 2 - 0.05), 2.4, z, 0.08, (h || 2.2) + 0.2, (w || 1.6) + 0.2).renderOrder = -1;
  return p;
}
function addSconce(g, side, z, color) {
  bx(g, mat(0x5a4a30), side * (RW / 2 - 0.15), 2.5, z, 0.2, 0.4, 0.2);
  bx(g, mat(color || 0xffd090, { emissive: color || 0xffa040 }), side * (RW / 2 - 0.2), 2.85, z, 0.16, 0.24, 0.16);
}
function addCandle(g, x, y, z, h) {
  bx(g, mat(0xf0e8d0), x, y + (h || 0.3) / 2, z, 0.1, h || 0.3, 0.1);
  bx(g, mat(0xffc060, { emissive: 0xff9030 }), x, y + (h || 0.3) + 0.08, z, 0.07, 0.12, 0.07);
}
function addCobweb(g, x, y, z, s) {
  const m = mat(0xdddddd, { transparent: true, opacity: 0.35 });
  bx(g, m, x, y, z, s, 0.02, s);
  bx(g, m, x, y - s * 0.25, z, s * 0.5, 0.02, s * 0.5);
}
function addBarrel(R, g, x, z, color) {
  const m = mat(color || 0x6b4a28);
  cyl(g, m, x, 0.6, z, 0.55, 1.2);
  cyl(g, mat(0x2a2a2a), x, 0.3, z, 0.57, 0.1);
  cyl(g, mat(0x2a2a2a), x, 0.9, z, 0.57, 0.1);
  R.boxes.push({ x0: x - 0.55, x1: x + 0.55, z0: z - 0.55, z1: z + 0.55 });
}
function addStatue(R, g, x, z, color) {
  const m = mat(color || 0xb8b4a8);
  solid(R, g, mat(0x7a756a), x, 0.5, z, 1.1, 1, 1.1);
  bx(g, m, x, 1.8, z, 0.7, 1.6, 0.5);
  const hd = new T.Mesh(new T.SphereGeometry(0.32, 8, 8), m);
  hd.position.set(x, 2.85, z); g.add(hd);
  bx(g, m, x - 0.55, 1.9, z, 0.3, 1.2, 0.3);
  bx(g, m, x + 0.55, 1.9, z, 0.3, 1.2, 0.3);
}
function addBench(R, g, x, z, w, color) {
  const m = mat(color || 0x6a4424);
  solid(R, g, m, x, 0.5, z, w, 0.12, 0.7);
  bx(g, m, x - w / 2 + 0.15, 0.25, z, 0.14, 0.5, 0.6);
  bx(g, m, x + w / 2 - 0.15, 0.25, z, 0.14, 0.5, 0.6);
}
function addBeam(g, R, z, color) {
  bx(g, mat(color || 0x3a2a18), 0, RH - 0.15, z, RW, 0.3, 0.4);
}
function addTrunk(R, g, x, z, color) {
  const m = mat(color || 0x5a3a1a);
  solid(R, g, m, x, 0.4, z, 1.4, 0.8, 0.9);
  bx(g, mat(0x2a2a2a), x, 0.82, z, 1.42, 0.08, 0.92);
  bx(g, mat(0xc9a14a), x, 0.55, z - 0.46, 0.2, 0.2, 0.05);
}
function addSheetFurniture(R, g, x, z) {
  const m = mat(0xe8e4d8);
  solid(R, g, m, x, 0.7, z, 1.6, 1.4, 1.2);
  bx(g, mat(0xd8d4c8), x, 1.45, z, 1.3, 0.15, 1);
}
function addMirrorPanel(g, side, z, w, h) {
  const m = mat(0xcfe3ff, { emissive: 0x4466aa });
  bx(g, mat(0x3a3a4a), side * (RW / 2 - 0.08), 2.2, z, 0.1, h + 0.3, w + 0.3);
  bx(g, m, side * (RW / 2 - 0.15), 2.2, z, 0.05, h, w);
}
function addCheckerFloor(g, R, c1, c2) {
  const m1 = mat(c1), m2 = mat(c2);
  for (let a = -2; a <= 2; a++) for (let b = 0; b < 6; b++) {
    if (((a + b) & 1) === 0) bx(g, m1, a * 2.2 - 0 , 0.03, R.z0 + 1.6 + b * 3.4, 2.2, 0.02, 3.4);
    else bx(g, m2, a * 2.2, 0.03, R.z0 + 1.6 + b * 3.4, 2.2, 0.02, 3.4);
  }
}
function addTiles(g, R, color) {
  const m = mat(color);
  for (let b = 0; b < RL; b += 3) bx(g, m, 0, 0.03, R.z0 + b + 1.5, RW - 0.5, 0.02, 0.08);
}
function addPipe(g, x, y, z0, z1, r, color) {
  const o = new T.Mesh(new T.CylinderGeometry(r, r, Math.abs(z1 - z0), 8), mat(color || 0x6a6a72));
  o.rotation.x = Math.PI / 2;
  o.position.set(x, y, (z0 + z1) / 2);
  g.add(o);
  return o;
}
function addScreenGlow(g, x, y, z, w, h, color, facing) {
  const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color }));
  p.position.set(x, y, z);
  if (facing) p.rotation.y = facing;
  g.add(p);
  return p;
}
function addBookShelfRow(R, g, side, z) {
  const x = side * (RW / 2 - 0.7);
  solid(R, g, mat(0x4a2e14), x, 2, z, 1, 4, 2.4);
  for (let r = 0; r < 4; r++) bx(g, mat([0x8a2a2a, 0x2a4a8a, 0x2a7a3a, 0x8a7a2a][(r + Math.floor(z)) & 3]), x - side * 0.1, 0.8 + r * 0.9, z, 0.6, 0.5, 2.1);
}
// 방 가장자리에서 서랍/상자를 몇 개 추가
function addLootSet(R, g, B, nDrawer, nChest) {
  for (let k = 0; k < nDrawer; k++) addDrawer(R, g, B);
  for (let k = 0; k < nChest; k++) addChest(R, g, B);
}
/* ============================================================
   퍼즐 방: 암호 자물쇠 / 스위치 / 순서 기억 / 수수께끼
   + 호텔 메모(읽기) / 쪽지 단서
   ============================================================ */
const PZ_COL = ['#ef4444', '#3b82f6', '#22c55e', '#eab308'];
const PZ_NAME = ['빨강', '파랑', '초록', '노랑'];

function pzData(i, type) {
  const h = k => roomHash(i, 10 + k);
  if (type === 'code') return { code: [1 + h(0) % 9, 1 + h(1) % 9, 1 + h(2) % 9, 1 + h(3) % 9], found: [false, false, false, false], wrong: 0 };
  if (type === 'lever') {
    const on = [0, 1, 2, 3, 4].map(k => h(k) % 2 === 0);
    if (on.every(x => x) || on.every(x => !x)) on[h(9) % 5] = !on[h(9) % 5];
    return { on, cur: [false, false, false, false, false], found: [false, false, false], wrong: 0 };
  }
  if (type === 'memory') return { len: Math.min(7, 4 + Math.floor(i / 30)), seq: null, tries: 3 };
  if (type === 'candles') {
    const order = [0, 1, 2, 3];
    for (let k = 3; k > 0; k--) { const j = h(20 + k) % (k + 1); [order[k], order[j]] = [order[j], order[k]]; }
    return { order, found: [false, false, false, false], cur: [], wrong: 0 };
  }
  if (type === 'books') {
    const pool = BOOK_TITLES.slice(), titles = [];
    for (let k = 0; k < 5; k++) titles.push(pool.splice(h(30 + k) % pool.length, 1)[0]);
    return { titles, picked: [], wrong: 0 };
  }
  return { ri: h(5) % RIDDLES.length, wrong: 0 };
}

function buildPuzzle(R, g, B, type) {
  const side = rnd() < 0.5 ? -1 : 1;
  const x = side * 3.6, z = R.z0 + RL / 2 + rand(-1, 1);
  // 퍼즐 콘솔
  solid(R, g, mat(0x2a2a4a), x, 0.55, z, 1.2, 1.1, 1.2);
  const top = bx(g, mat(0x8a6aff, { emissive: 0x4422aa }), x, 1.15, z, 1.0, 0.12, 1.0);
  const orb = bx(g, mat(0xffe8ff, { emissive: 0xcc88ff }), x, 1.5, z, 0.3, 0.3, 0.3);
  R.puzzle = { type, data: pzData(R.i, type), obj: { type: 'puzzle', ptype: type, x, z, m: orb, top, used: false, r: 2.6, room: R.i } };
  R.inter.push(R.puzzle.obj);
  // 단서 쪽지 (암호/스위치)
  const nClue = type === 'code' ? 4 : type === 'lever' ? 3 : type === 'candles' ? 4 : 0;
  for (let k = 0; k < nClue; k++) {
    const cx = (k % 2 ? 1 : -1) * rand(2.4, 5.4), cz = R.z0 + 3 + (RL - 6) * (k + 0.5) / nClue;
    const m = bx(g, mat(0xfff4c0, { emissive: 0x665522 }), cx, 0.05, cz, 0.6, 0.04, 0.8);
    R.inter.push({ type: 'clue', idx: k, x: cx, z: cz, m, used: false, r: 2.1, room: R.i, rep: true });
  }
}
function clueText(R, k) {
  const p = R.puzzle;
  if (p.type === 'code') {
    const ordn = ['첫 번째', '두 번째', '세 번째', '네 번째'];
    return ordn[k] + ' 숫자는 <b style="font-size:26px;color:#fde047">' + p.data.code[k] + '</b>';
  }
  if (p.type === 'candles') return (k + 1) + '번째로 켤 촛불: <b style="font-size:22px;color:' + PZ_COL[p.data.order[k]] + '">' + PZ_NAME[p.data.order[k]] + '</b>';
  const on = p.data.on, nm = i => (i + 1) + '번';
  if (k === 0) return '켜져 있어야 하는 스위치: <b>' + [0, 1].map(i => nm(i) + (on[i] ? ' 켬' : ' 끔')).join(' · ') + '</b>';
  if (k === 1) return '나머지 스위치 상태: <b>' + [2, 3].map(i => nm(i) + (on[i] ? ' 켬' : ' 끔')).join(' · ') + '</b>';
  return '마지막 스위치: <b>' + nm(4) + (on[4] ? ' 켬' : ' 끔') + '</b>';
}
INTER_EXT.clue = function (o) {
  const R = rooms[o.room];
  if (!R || !R.puzzle) return;
  R.puzzle.data.found[o.idx] = true;
  UI.cur = 'clue'; UI.panel.style.display = 'flex';
  UI.box.innerHTML = head('📜 쪽지') + '<div style="font-size:17px;line-height:1.8;text-align:center;margin:10px 0">' + clueText(R, o.idx) + '</div><div style="opacity:.7;font-size:13px;text-align:center">콘솔에서 퍼즐을 풀 때 필요해요</div>';
  bindX();
};
PROMPT_EXT.clue = '📜 E: 쪽지 읽기';
PROMPT_EXT.puzzle = '🧩 E: 퍼즐 풀기';
PROMPT_EXT.note = '📄 E: 메모 읽기';

INTER_EXT.puzzle = function (o) {
  if (o.used) return SBX.toast('이미 풀었어요', '#86efac');
  const R = rooms[o.room];
  openPuzzle(R, o);
};
function pzReward(R, o, label) {
  o.used = true;
  o.m.material = mat(0x66ff99, { emissive: 0x22aa55 });
  o.top.material = mat(0x66ff99, { emissive: 0x22aa55 });
  S.puzzles = (S.puzzles | 0) + 1;
  const g = 30 + P.cur * 2 + Math.floor(Math.random() * 20);
  gainGold(g);
  let extra = '';
  if (Math.random() < 0.6) { const id = pick(Object.keys(ITEMS)); addItem(id); extra = ' · ' + ITEMS[id].e + ' ' + ITEMS[id].n; }
  checkAch(); persist(); Snd.win();
  SBX.banner('🧩 ' + label + ' 해결!<br><small style="font-size:16px">💰 +' + g + extra + '</small>', 2600);
  closePanel();
}
function pzFail(msg, dmg) {
  Snd.hurt();
  SBX.toast(msg, '#f87171');
  if (dmg) { closePanel(); hurt(dmg, '🧩 퍼즐 함정에 당했어요!'); }
}
function openPuzzle(R, o) {
  UI.cur = 'puzzle'; UI.panel.style.display = 'flex';
  const p = R.puzzle;
  if (p.type === 'code') renderCode(R, o);
  else if (p.type === 'lever') renderLever(R, o);
  else if (p.type === 'memory') renderMemory(R, o);
  else if (p.type === 'candles') renderCandles(R, o);
  else if (p.type === 'books') renderBooks(R, o);
  else renderRiddle(R, o);
}

// ---------- 암호 자물쇠 ----------
function renderCode(R, o) {
  const d = R.puzzle.data;
  let entered = o.entered || (o.entered = []);
  const hints = d.found.map((f, k) => '<span style="margin:0 6px;opacity:' + (f ? 1 : 0.35) + '">' + (k + 1) + '번째: ' + (f ? '<b style="color:#fde047">' + d.code[k] + '</b>' : '?') + '</span>').join('');
  let h = head('🔐 암호 자물쇠');
  h += '<div style="text-align:center;font-size:13px;opacity:.85;margin-bottom:6px">방에 흩어진 쪽지 4장에서 숫자를 찾으세요</div>';
  h += '<div style="text-align:center;margin-bottom:8px">' + hints + '</div>';
  h += '<div style="text-align:center;font-size:32px;letter-spacing:10px;margin:8px 0;font-family:monospace">' + [0, 1, 2, 3].map(k => entered[k] !== undefined ? entered[k] : '_').join(' ') + '</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">';
  for (let n = 1; n <= 9; n++) h += '<button class="btn" data-n="' + n + '" style="font-size:22px;padding:10px">' + n + '</button>';
  h += '<button class="btn r" data-c="1" style="font-size:18px">지움</button><button class="btn g" data-ok="1" style="font-size:18px;grid-column:span 2">열기</button></div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { if (entered.length < 4) { entered.push(+b.dataset.n); Snd.step(); } renderCode(R, o); });
  UI.box.querySelector('[data-c]').onclick = () => { entered.length = 0; renderCode(R, o); };
  UI.box.querySelector('[data-ok]').onclick = () => {
    if (entered.length < 4) return SBX.toast('4자리를 모두 입력하세요');
    if (entered.every((v, k) => v === d.code[k])) { o.entered = null; pzReward(R, o, '암호 자물쇠'); }
    else { d.wrong++; o.entered = null; if (d.wrong >= 3) { d.wrong = 0; pzFail('❌ 경보! 전기 충격이 흘러요', 12); } else { pzFail('❌ 틀렸어요 (' + d.wrong + '/3)'); renderCode(R, o); } }
  };
}

// ---------- 스위치 ----------
function renderLever(R, o) {
  const d = R.puzzle.data;
  const hints = d.found.map((f, k) => '<div style="opacity:' + (f ? 1 : 0.35) + ';font-size:13px">' + (f ? '📜 ' + clueText(R, k) : '📜 아직 읽지 않은 쪽지 ' + (k + 1)) + '</div>').join('');
  let h = head('🎚️ 스위치 퍼즐');
  h += '<div style="font-size:13px;opacity:.85;margin-bottom:6px">쪽지에 적힌 대로 스위치를 맞추세요</div>' + hints;
  h += '<div style="display:flex;gap:8px;justify-content:center;margin:14px 0">' + d.cur.map((v, k) =>
    '<button class="btn ' + (v ? 'g' : '') + '" data-s="' + k + '" style="width:52px;height:90px;font-size:15px">' + (k + 1) + '<br>' + (v ? '켬' : '끔') + '</button>').join('') + '</div>';
  h += '<button class="btn o" data-ok="1" style="width:100%;font-size:17px">확인</button>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const k = +b.dataset.s; d.cur[k] = !d.cur[k]; Snd.warn(); renderLever(R, o); });
  UI.box.querySelector('[data-ok]').onclick = () => {
    if (d.cur.every((v, k) => v === d.on[k])) pzReward(R, o, '스위치 퍼즐');
    else { d.wrong++; if (d.wrong >= 3) { d.wrong = 0; pzFail('⚡ 과부하! 감전돼요', 10); } else { pzFail('❌ 맞지 않아요 (' + d.wrong + '/3)'); } }
  };
}

// ---------- 순서 기억 ----------
let memToken = 0;
function renderMemory(R, o) {
  const d = R.puzzle.data;
  const tok = ++memToken;
  d.seq = []; for (let k = 0; k < d.len; k++) d.seq.push(Math.floor(Math.random() * 4));
  let input = [], playing = true;
  const draw = (lit, msg) => {
    let h = head('🎵 순서 기억');
    h += '<div style="text-align:center;font-size:14px;opacity:.9;margin-bottom:8px">' + (msg || '빛나는 순서를 기억하세요') + ' · 기회 ' + d.tries + '</div>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + PZ_COL.map((c, k) =>
      '<button class="btn" data-k="' + k + '" style="height:80px;font-size:18px;background:' + c + ';opacity:' + (lit === k ? 1 : 0.4) + ';transform:scale(' + (lit === k ? 1.05 : 1) + ')">' + PZ_NAME[k] + '</button>').join('') + '</div>';
    h += '<div style="text-align:center;margin-top:10px;font-size:20px">' + input.map(k => '<span style="color:' + PZ_COL[k] + '">●</span>').join(' ') + '</div>';
    UI.box.innerHTML = h; bindX();
    UI.box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => press(+b.dataset.k));
  };
  const press = k => {
    if (playing) return;
    Snd.tone(300 + k * 120, 0.15, 'triangle', 0.08);
    input.push(k);
    const at = input.length - 1;
    if (d.seq[at] !== k) {
      d.tries--; playing = true;
      if (d.tries <= 0) { d.tries = 3; pzFail('❌ 모두 틀렸어요! 퍼즐이 폭발해요', 10); return; }
      draw(-1, '❌ 틀렸어요! 다시 보여줄게요');
      setTimeout(() => { if (tok === memToken && UI.cur === 'puzzle') replay(); }, 900);
      return;
    }
    if (input.length === d.seq.length) { pzReward(R, o, '순서 기억'); return; }
    draw(k, '좋아요! 계속…');
  };
  const replay = () => {
    input = []; playing = true;
    let t = 0;
    d.seq.forEach(k => {
      setTimeout(() => { if (tok === memToken && UI.cur === 'puzzle') { draw(k, '잘 보세요…'); Snd.tone(300 + k * 120, 0.2, 'triangle', 0.08); } }, 600 + t);
      setTimeout(() => { if (tok === memToken && UI.cur === 'puzzle') draw(-1, '잘 보세요…'); }, 600 + t + 420);
      t += 700;
    });
    setTimeout(() => { if (tok === memToken && UI.cur === 'puzzle') { playing = false; draw(-1, '이제 따라 눌러 보세요!'); } }, 600 + t);
  };
  draw(-1, '준비…');
  replay();
}

// ---------- 수수께끼 ----------
function renderRiddle(R, o) {
  const d = R.puzzle.data, r = RIDDLES[d.ri];
  if (!o.order) {
    o.order = [0, 1, 2];
    for (let k = 2; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [o.order[k], o.order[j]] = [o.order[j], o.order[k]]; }
  }
  let h = head('❓ 수수께끼');
  h += '<div style="font-size:17px;line-height:1.7;margin:10px 0;text-align:center">' + r.q + '</div>';
  h += o.order.map(k => '<button class="btn" data-a="' + k + '" style="display:block;width:100%;margin:8px 0;font-size:18px;padding:12px">' + r.a[k] + '</button>').join('');
  h += '<div style="opacity:.6;font-size:12px;text-align:center">틀리면 함정이 작동해요!</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    if (+b.dataset.a === 0) pzReward(R, o, '수수께끼');
    else { o.used = true; o.m.material = mat(0x884444); o.top.material = mat(0x884444); pzFail('❌ 오답! 바닥이 흔들려요', 12); }
  });
}

// ---------- 호텔 메모 ----------
function addNote(R, g) {
  const x = rand(-5, 5), z = R.z0 + 3 + rnd() * (RL - 6);
  const m = bx(g, mat(0xfff8d8, { emissive: 0x554422 }), x, 0.06, z, 0.5, 0.05, 0.7);
  const idx = Math.floor(rnd() * LORE.length);
  R.inter.push({ type: 'note', x, z, m, used: false, r: 2.1, room: R.i, idx });
}
INTER_EXT.note = function (o) {
  o.used = true; o.m.visible = false;
  const n = LORE[o.idx];
  const first = !S.notes[o.idx];
  S.notes[o.idx] = 1;
  if (first) { gainGold(5); checkAch(); persist(); }
  UI.cur = 'note'; UI.panel.style.display = 'flex';
  UI.box.innerHTML = head('📄 ' + n.t) + '<div style="font-size:16px;line-height:1.8;margin:10px 0;white-space:pre-wrap">' + n.b + '</div><div style="opacity:.6;font-size:12px">' + (first ? '새 메모! 💰 +5 · ' : '') + '모은 메모 ' + Object.keys(S.notes).length + ' / ' + LORE.length + '</div>';
  bindX();
};
/* ============================================================
   방 추가 요소 분배 + 떠돌이 상인 Jeff
   ============================================================ */
function roomExtras(R, g, B) {
  const i = R.i;
  try {
    if (bossKind(i)) buildBossProps(R, g, B);
    if (isMerchantRoom(i)) buildMerchant(R, g, B);
    const pz = puzzleOf(i);
    if (pz) buildPuzzle(R, g, B, pz);
    const calm = bossKind(i) || isMerchantRoom(i);
    if (i >= 20 && !calm && rnd() < 0.28) addEyes(R, g);
    if (i >= 18 && !calm && rnd() < 0.4) addSnares(R, g);
    if (i > 1 && !pz && !calm && rnd() < 0.2) addNote(R, g);
    ROOM_HOOKS.forEach(f => f(R, g, B));
  } catch (e) { console.log('roomExtras', i, e); }
}

// ---------- 상인 ----------
const MERCH_LINES = [
  '어서 와요, 손님! 오늘은 특별히 싸게 드려요.',
  '어디서 난 물건이냐고요? 묻지 마세요!',
  '밖에는 괴물이 득시글하죠. 살 거예요, 말 거예요?',
  '체력이 걱정되면 응급 치료도 해 드려요.',
  '돈은 무덤까지 못 가져가요. 쓰세요!',
  '여긴 안전해요. 제 가게에선 아무도 안 덤벼요.'
];
function merchantStock(i) {
  const ids = Object.keys(ITEMS);
  const out = [];
  let k = 0;
  while (out.length < 5 && k < 40) {
    const id = ids[roomHash(i, 30 + k) % ids.length];
    if (out.indexOf(id) < 0) out.push(id);
    k++;
  }
  return out;
}
function buildMerchant(R, g, B) {
  const side = rnd() < 0.5 ? -1 : 1;
  const x = side * 4.2, z = R.z0 + 10;
  // 노점
  solid(R, g, mat(0x7a4a2a), x, 0.6, z, 2.6, 1.2, 1.4);
  bx(g, mat(0xd24a4a), x, 3.2, z, 3.2, 0.12, 2.2);
  [-1, 1].forEach(a => [-1, 1].forEach(b => bx(g, mat(0x5a3a1a), x + a * 1.5, 1.6, z + b * 1, 0.12, 3.2, 0.12)));
  // 상인 본인
  const npc = new T.Group();
  npc.add(new T.Mesh(new T.BoxGeometry(0.9, 1.6, 0.6), new T.MeshLambertMaterial({ color: 0x3a8a4a })));
  const head = new T.Mesh(new T.SphereGeometry(0.4, 10, 8), new T.MeshLambertMaterial({ color: 0xe8c8a0 })); head.position.y = 1.2; npc.add(head);
  const hat = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.12, 12), new T.MeshLambertMaterial({ color: 0x5a3a1a })); hat.position.y = 1.55; npc.add(hat);
  const top = new T.Mesh(new T.CylinderGeometry(0.3, 0.35, 0.4, 10), new T.MeshLambertMaterial({ color: 0x5a3a1a })); top.position.y = 1.8; npc.add(top);
  npc.position.set(x - side * 0.3, 1.5, z - side * 0.0 + 1.4);
  g.add(npc);
  // 진열된 물건
  ITEM_DISPLAY.forEach((c, k) => bx(g, mat(c, { emissive: c - 0x303030 }), x - 0.9 + k * 0.45, 1.3, z, 0.3, 0.3, 0.3));
  const lamp = new T.PointLight(0xffd890, 1.2, 14);
  lamp.position.set(x, 3, z);
  g.add(lamp);
  R.inter.push({ type: 'merchant', x, z: z + 1.4, r: 3.6, room: R.i, used: false, npc });
  R.merchant = true;
}
const ITEM_DISPLAY = [0xff6a3a, 0x6aaaff, 0x7aff7a, 0xffe06a, 0xd08aff];
PROMPT_EXT.merchant = '🛒 E: Jeff와 거래';
INTER_EXT.merchant = function (o) {
  openMerchant(rooms[o.room]);
};
function openMerchant(R) {
  UI.cur = 'merchant'; UI.panel.style.display = 'flex';
  if (!R.sold) R.sold = {};
  const stock = merchantStock(R.i);
  let h = head('🛒 Jeff의 노점 <small style="opacity:.7">💰 ' + SBX.fmt(S.gold) + '</small>');
  h += '<div style="font-size:13px;opacity:.85;margin-bottom:8px">“' + MERCH_LINES[roomHash(R.i, 7) % MERCH_LINES.length] + '”</div>';
  h += stock.map(id => {
    const d = ITEMS[id], price = Math.round(itemPrice(id) * 0.8), sold = R.sold[id];
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0"><span>' + d.e + ' <b>' + d.n + '</b><br><small style="opacity:.7">' + d.desc + '</small></span>' +
      (sold ? '<small>품절</small>' : '<button class="btn o" data-b="' + id + '" ' + (S.gold < price || P.inv.length >= slots() ? 'disabled' : '') + '>💰 ' + price + '</button>') + '</div>';
  }).join('');
  const healCost = 80, canHeal = P.hp < P.maxHp && S.gold >= healCost;
  h += '<hr style="opacity:.2"><div style="display:flex;justify-content:space-between;align-items:center"><span>💉 <b>응급 치료</b><br><small style="opacity:.7">체력을 가득 채워요</small></span><button class="btn g" data-heal="1" ' + (canHeal ? '' : 'disabled') + '>💰 ' + healCost + '</button></div>';
  h += '<div style="font-size:12px;opacity:.6;margin-top:8px">가방 ' + P.inv.length + ' / ' + slots() + ' · 💡 ' + pick(TIPS) + '</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
    const id = b.dataset.b, price = Math.round(itemPrice(id) * 0.8);
    if (S.gold < price || P.inv.length >= slots() || R.sold[id]) return;
    S.gold -= price; R.sold[id] = true;
    addItem(id); S.merchantBuys = (S.merchantBuys | 0) + 1;
    Snd.gold(); checkAch(); persist(); refreshHud(); openMerchant(R);
  });
  const hb = UI.box.querySelector('[data-heal]');
  if (hb) hb.onclick = () => {
    if (S.gold < healCost || P.hp >= P.maxHp) return;
    S.gold -= healCost; P.hp = P.maxHp; P.poisonT = 0;
    Snd.gold(); persist(); refreshHud(); openMerchant(R);
  };
}
/* ============================================================
   방 변형: 어두운 방(스위치) / 푸른·붉은 조명 / 비밀 그림 / 화병 /
   떠다니는 코인 / 커튼·욕조 숨을 곳 / 새 테마 첫 입장 안내
   ============================================================ */
const VARIANTS = {
  dim:    { n: '희미한 방',   lamp: null,     mul: 0.45 },
  cold:   { n: '차가운 방',   lamp: 0x9ac8ff, mul: 0.9 },
  blood:  { n: '붉은 방',     lamp: 0xff4a3a, mul: 0.85 },
  dark:   { n: '정전된 방',   lamp: null,     mul: 0.1 },
  golden: { n: '황금빛 방',   lamp: 0xffd860, mul: 1.15 },
  secret: { n: '비밀의 방',   lamp: null,     mul: 1 }
};
function variantOf(i) {
  if (i < 6 || bossKind(i) || isMerchantRoom(i) || puzzleOf(i)) return null;
  const r = roomHash(i, 3) % 100;
  if (r < 14) return 'dim';
  if (r < 24) return 'cold';
  if (r < 33) return 'blood';
  if (r < 41) return 'dark';
  if (r < 49) return 'golden';
  if (r < 58) return 'secret';
  return null;
}
ROOM_HOOKS.push(function (R, g, B) {
  const v = variantOf(R.i);
  R.variant = v;
  if (v) {
    const d = VARIANTS[v];
    R.lampMul = d.mul;
    if (d.lamp) R.lampColor = d.lamp;
    R.lampBase = R.lampMul;
  }
  if (v === 'dark') addLightSwitch(R, g);
  if (v === 'secret') addSecretPainting(R, g);
  if (v === 'golden') { addChest(R, g, B); addChest(R, g, B); }
  if (R.i >= 2 && !bossKind(R.i) && ['hall', 'gallery', 'ballroom', 'bedroom', 'nursery', 'attic'].indexOf(R.theme) >= 0 && rnd() < 0.7) addVases(R, g, B);
  if (R.i >= 1 && !bossKind(R.i) && !isMerchantRoom(R.i) && rnd() < 0.55) addCoinLine(R, g);
  if (R.theme === 'bathroom') addTub(R, g, B);
  if (['ballroom', 'gallery', 'chapel', 'casino'].indexOf(R.theme) >= 0) addCurtain(R, g, B);
});

// ---------- 정전된 방: 스위치 ----------
function addLightSwitch(R, g) {
  const side = rnd() < 0.5 ? -1 : 1, z = R.z0 + 1.6 + rnd() * 2;
  bx(g, mat(0x3a3a3a), side * (RW / 2 - 0.05), 1.6, z, 0.1, 0.5, 0.35);
  const lever = bx(g, mat(0xff4a4a, { emissive: 0xaa1111 }), side * (RW / 2 - 0.14), 1.7, z, 0.08, 0.2, 0.1);
  R.inter.push({ type: 'switch', x: side * (RW / 2 - 0.5), z, m: lever, used: false, r: 2.6, room: R.i });
}
INTER_EXT.switch = function (o) {
  const R = rooms[o.room];
  if (!R || o.used) return;
  o.used = true;
  R.lampMul = 1;
  o.m.material = mat(0x4aff6a, { emissive: 0x11aa33 });
  Snd.door();
  SBX.toast('💡 불이 켜졌어요!', '#fde047');
  gainGold(4 + Math.floor(R.i * 0.2));
};
PROMPT_EXT.switch = '💡 E: 전등 스위치';

// ---------- 비밀 그림 ----------
function addSecretPainting(R, g) {
  const side = rnd() < 0.5 ? -1 : 1, z = R.z0 + 5 + rnd() * (RL - 10);
  bx(g, mat(0xffd060, { emissive: 0x664400 }), side * (RW / 2 - 0.06), 2.2, z, 0.1, 2.3, 2.9);
  const pic = bx(g, mat(0x5a2a6a), side * (RW / 2 - 0.12), 2.2, z, 0.08, 1.9, 2.5);
  R.inter.push({ type: 'secret', x: side * (RW / 2 - 1.2), z, m: pic, side, used: false, r: 2.6, room: R.i });
}
INTER_EXT.secret = function (o) {
  if (o.used) return;
  o.used = true;
  const R = rooms[o.room];
  Snd.door();
  o.m.visible = false;
  // 그림 뒤 은신처에 보물
  const x = o.side * (RW / 2 - 0.5), z = o.z;
  bx(R.g, mat(0x0a0a10), x, 2.2, z, 0.1, 1.9, 2.5);
  const gem = bx(R.g, mat(0xffe08a, { emissive: 0xaa7700 }), x - o.side * 0.3, 1.4, z, 0.4, 0.4, 0.4);
  const g = 45 + Math.floor(Math.random() * 40) + R.i;
  gainGold(g);
  let extra = '';
  if (Math.random() < 0.65) { const id = pick(Object.keys(ITEMS)); addItem(id); extra = ' · ' + ITEMS[id].e + ' ' + ITEMS[id].n; }
  S.secrets = (S.secrets | 0) + 1;
  checkAch(); persist();
  SBX.banner('🕳️ 비밀 은신처 발견!<br><small style="font-size:16px">💰 +' + g + extra + '</small>', 2600);
};
PROMPT_EXT.secret = '🖼️ E: 수상한 그림 살펴보기';

// ---------- 화병 ----------
function addVases(R, g, B) {
  const n = 2 + Math.floor(rnd() * 2);
  R.vases = [];
  for (let k = 0; k < n; k++) {
    const sp = sideSpot(R, 2.5);
    const col = [0x3a6a9a, 0x9a3a3a, 0x3a9a6a, 0x9a7a3a][k % 4];
    const body = cyl(g, mat(col), sp.x, 0.55, sp.z, 0.35, 1.1);
    cyl(g, mat(col), sp.x, 1.25, sp.z, 0.2, 0.3);
    R.boxes.push({ x0: sp.x - 0.35, x1: sp.x + 0.35, z0: sp.z - 0.35, z1: sp.z + 0.35 });
    R.inter.push({ type: 'vase', x: sp.x, z: sp.z, m: body, used: false, r: 2, room: R.i });
  }
}
INTER_EXT.vase = function (o) {
  if (o.used) return;
  o.used = true; o.m.scale.y = 0.2; o.m.position.y = 0.12;
  const R = rooms[o.room];
  if (R) {
    const k = R.boxes.findIndex(b => Math.abs((b.x0 + b.x1) / 2 - o.x) < 0.01 && Math.abs((b.z0 + b.z1) / 2 - o.z) < 0.01);
    if (k >= 0) { R.boxes.splice(k, 1); rebuildLists(); }
  }
  Snd.tone(600, 0.15, 'square', 0.06, -300);
  S.vases = (S.vases | 0) + 1;
  const r = Math.random();
  if (r < 0.65) gainGold(2 + Math.floor(Math.random() * 7 + P.cur * 0.15));
  else if (r < 0.75) { addItem(pick(['bandage', 'lighter', 'apple', 'battery'])); SBX.toast('🎁 화병 속에 아이템이!', '#7dd3fc'); }
  else SBX.toast('화병이 비어 있었어요…');
};
PROMPT_EXT.vase = '🏺 E: 화병 깨기';

// ---------- 코인 ----------
function addCoinLine(R, g) {
  R.coins = [];
  const n = 3 + Math.floor(rnd() * 5), x0 = rand(-3, 3), z0 = R.z0 + 4 + rnd() * (RL - 14), curve = rand(-0.5, 0.5);
  for (let k = 0; k < n; k++) {
    const x = Math.max(-4.5, Math.min(4.5, x0 + Math.sin(k * 0.8) * 1.6 * (curve > 0 ? 1 : -1))), z = z0 + k * 1.1;
    const m = cyl(g, mat(0xffd54a, { emissive: 0x886600 }), x, 1.1, z, 0.28, 0.06);
    m.rotation.x = Math.PI / 2;
    R.coins.push({ x, z, m, got: false });
  }
}
UPDATE_HOOKS.push(function (dt) {
  if (P.dead || P.hide) return;
  [P.cur, P.cur + 1].forEach(ri => {
    const R = rooms[ri];
    if (!R || !R.coins) return;
    R.coins.forEach(c => {
      if (c.got) return;
      c.m.rotation.z += dt * 3; c.m.position.y = 1.1 + Math.sin(performance.now() / 300 + c.x) * 0.1;
      if (Math.hypot(c.x - P.x, c.z - P.z) < 1.0 + 1.4 * perkLv('magnet')) {
        c.got = true; c.m.visible = false; S.coins = (S.coins | 0) + 1;
        gainGold(1 + Math.floor(P.cur / 25));
      }
    });
  });
});

// ---------- 숨을 곳 추가: 욕조 / 커튼 ----------
function addTub(R, g, B) {
  const side = rnd() < 0.5 ? -1 : 1, z = R.z0 + 16 + rnd() * 4;
  const x = side * (RW / 2 - 1.6);
  solid(R, g, mat(0xe8eef0), x, 0.45, z, 1.8, 0.9, 3.2);
  bx(g, mat(0x9ac4cc), x - side * 0.9, 1.2, z, 0.06, 1.6, 3.2);
  R.inter.push({ type: 'bed', x, z, side, r: 2.6, room: R.i, label: '🛁 욕조 안에 숨는 중…', prompt: '🛁 E: 욕조에 숨기' });
}
function addCurtain(R, g, B) {
  const side = rnd() < 0.5 ? -1 : 1, z = R.z0 + 4 + rnd() * (RL - 9);
  const x = side * (RW / 2 - 0.5);
  const col = [0x7a1a2a, 0x1a3a7a, 0x2a5a3a, 0x6a4a1a][Math.floor(rnd() * 4)];
  for (let k = 0; k < 4; k++) bx(g, mat(col + (k % 2 ? 0x101010 : 0)), x, 2, z - 1.2 + k * 0.8, 0.5, 4, 0.7);
  bx(g, mat(0xc9a14a), x, 4.05, z, 0.1, 0.1, 3.6);
  R.inter.push({ type: 'closet', x, z, side, r: 2.4, room: R.i, label: '🎭 커튼 뒤에 숨는 중…', prompt: '🎭 E: 커튼 뒤에 숨기' });
}

// ---------- 새 테마 첫 입장 ----------
const THEME_ICON = { hall: '🏛️', bedroom: '🛏️', library: '📚', green: '🌿', storage: '📦', kitchen: '🍳', bathroom: '🛁', ballroom: '💃', basement: '🔧', gallery: '🖼️', chapel: '⛪', lab: '🧪', attic: '🕸️', casino: '🎰', mirror: '🪞', nursery: '🧸' };
ENTER_HOOKS.push(function (i) {
  const R = rooms[i];
  if (!R) return;
  if (!S.themesSeen[R.theme]) {
    S.themesSeen[R.theme] = 1; persist();
    SBX.toast((THEME_ICON[R.theme] || '🚪') + ' 새로운 장소: ' + THEMES[R.theme].n, '#c4b5fd');
  }
  if (R.variant && VARIANTS[R.variant] && R.variant !== 'secret') SBX.toast('✨ ' + VARIANTS[R.variant].n, '#93c5fd');
});
/* ============================================================
   유물 수집: 호텔 곳곳의 유물 20종 → 영구 골드 보너스 + 달성 보상
   ============================================================ */
const RELICS = [
  { id: 'key0',   e: '🗝️', n: '지배인의 마스터키',   lore: '백 개의 문을 모두 열 수 있었다던 열쇠. 지금은 녹이 슬어 있다.' },
  { id: 'watch',  e: '⌚', n: '멈춘 회중시계',       lore: '새벽 3시 33분에 멈춰 있다. 누군가 일부러 멈춘 것 같다.' },
  { id: 'doll',   e: '🪆', n: '낡은 인형',           lore: '아이 방에서 사라졌던 인형. 눈이 한쪽만 남아 있다.' },
  { id: 'ring',   e: '💍', n: '약혼반지',            lore: '안쪽에 "영원히 이곳에서"라고 새겨져 있다.' },
  { id: 'music',  e: '🎼', n: '오르골',              lore: '태엽을 감으면 알 수 없는 자장가가 흘러나온다.' },
  { id: 'mask',   e: '🎭', n: '연회장의 가면',       lore: '쓰고 있으면 거울 속 내가 웃지 않는다.' },
  { id: 'book',   e: '📕', n: '붉은 장부',           lore: '투숙객 명부. 퇴실 날짜 칸은 모두 비어 있다.' },
  { id: 'lens',   e: '🔍', n: '금간 돋보기',         lore: '들여다보면 벽 속에 무언가가 움직인다.' },
  { id: 'bell',   e: '🔔', n: '작은 종',             lore: '종소리를 들으면 Figure도 고개를 든다고 한다.' },
  { id: 'cup',    e: '🏆', n: '카지노 우승컵',       lore: '100연패한 손님이 마지막에 받은 위로의 트로피.' },
  { id: 'feather',e: '🪶', n: '검은 깃털',           lore: '어느 방 창문으로도 새가 들어온 적은 없었다.' },
  { id: 'candle', e: '🕯️', n: '꺼지지 않는 촛불',    lore: '예배당에서 가져온 초. 아무리 불어도 다시 켜진다.' },
  { id: 'photo',  e: '🖼️', n: '빛바랜 가족사진',     lore: '사진 속 아이들 중 한 명의 얼굴이 지워져 있다.' },
  { id: 'vial',   e: '⚗️', n: '실험체 07번의 시험관', lore: '바닥에 남은 초록 액체가 아직도 따뜻하다.' },
  { id: 'spoon',  e: '🥄', n: '주방장의 국자',       lore: '수프 냄새가 나는데, 한 번도 씻은 적이 없다고 한다.' },
  { id: 'crown',  e: '👑', n: '문지기의 왕관',       lore: '마지막 방 근처에서 발견되는 작은 왕관.' },
  { id: 'map',    e: '🗺️', n: '호텔 평면도',         lore: '101번째 방이 표시되어 있다. 하지만 호텔은 백 개뿐이다.' },
  { id: 'dice',   e: '🎲', n: '주사위',              lore: '굴릴 때마다 같은 숫자가 나온다. 그 숫자는 늘 7.' },
  { id: 'lantern',e: '🏮', n: '교도관의 손전등',     lore: '배터리가 없는데도 희미하게 빛난다.' },
  { id: 'eye',    e: '🧿', n: '푸른 눈알',           lore: '벽의 Eyes에게서 떨어졌다는 소문. 만지면 차갑다.' }
];
const RELIC_MILESTONES = [
  { n: 5,  r: '💰 400 골드',          give() { S.gold += 400; S.totalGold += 400; } },
  { n: 10, r: '🎒 아이템 3종 세트',    give() { ['bandage', 'apple', 'smoke'].forEach(id => { S.items[id] = (S.items[id] | 0) + 1; }); } },
  { n: 15, r: '💰 1,500 골드',        give() { S.gold += 1500; S.totalGold += 1500; } },
  { n: 20, r: '🧿 부활 부적 2개 + 칭호', give() { S.items.charm = (S.items.charm | 0) + 2; } }
];
function relicCount() { return Object.keys(S.relics).length; }

function addRelic(R, g) {
  const i = R.i;
  if (i < 3 || bossKind(i) || isMerchantRoom(i)) return;
  if (roomHash(i, 200) % 100 >= 10) return;
  const rl = RELICS[roomHash(i, 201) % RELICS.length];
  if (S.relics[rl.id]) return;                         // 이미 얻은 유물은 다시 나오지 않아요
  const x = (roomHash(i, 202) % 2 ? 1 : -1) * 3.2, z = R.z0 + 6 + roomHash(i, 203) % 12;
  solid(R, g, mat(0x3a2a4a), x, 0.5, z, 0.9, 1, 0.9);
  const gem = bx(g, mat(0xd8a8ff, { emissive: 0x8844cc }), x, 1.3, z, 0.4, 0.4, 0.4);
  gem.rotation.set(0.6, 0.6, 0);
  const l = new T.PointLight(0xc88aff, 0.8, 9); l.position.set(x, 1.6, z); g.add(l);
  R.inter.push({ type: 'relic', x, z, m: gem, relic: rl, used: false, r: 2.4, room: i });
}
ROOM_HOOKS.push(addRelic);
PROMPT_EXT.relic = '🏺 E: 유물 줍기';
INTER_EXT.relic = function (o) {
  if (o.used) return;
  o.used = true; o.m.visible = false;
  const rl = o.relic;
  S.relics[rl.id] = 1;
  const n = relicCount();
  Snd.win(); checkAch(); persist();
  SBX.banner('🏺 유물 발견!<br><small style="font-size:17px">' + rl.e + ' ' + rl.n + '</small><br><small style="font-size:13px;opacity:.8">' + n + ' / ' + RELICS.length + ' · 골드 +' + (n * 2) + '%</small>', 3400);
};
PANEL_EXT.relic = function () {
  UI.cur = 'relic'; UI.panel.style.display = 'flex';
  const n = relicCount();
  let h = head('🏺 유물 <small style="opacity:.7">' + n + ' / ' + RELICS.length + ' · 골드 +' + (n * 2) + '%</small>');
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:6px">호텔 곳곳에서 유물을 모으면 영구적으로 골드를 더 받아요. 한 번 얻은 유물은 다시 나오지 않아요.</div>';
  h += RELIC_MILESTONES.map(m => {
    const done = S.relicClaim[m.n], can = n >= m.n && !done;
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:5px 0;padding:6px 8px;background:#ffffff10;border-radius:8px;font-size:13px"><span>' + m.n + '개 달성: ' + m.r + '</span>' +
      (done ? '<small>수령 ✅</small>' : '<button class="btn ' + (can ? 'g' : '') + '" data-m="' + m.n + '" ' + (can ? '' : 'disabled') + '>받기</button>') + '</div>';
  }).join('');
  h += '<hr style="opacity:.2">' + RELICS.map(r => S.relics[r.id]
    ? '<div style="margin:6px 0;padding:7px;background:#ffffff14;border-radius:10px"><b>' + r.e + ' ' + r.n + '</b><div style="font-size:12px;opacity:.85;margin-top:2px">' + r.lore + '</div></div>'
    : '<div style="margin:6px 0;padding:7px;background:#ffffff08;border-radius:10px;opacity:.5">❔ <b>???</b></div>').join('');
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
    const m = RELIC_MILESTONES.find(x => x.n === +b.dataset.m);
    if (!m || S.relicClaim[m.n] || relicCount() < m.n) return;
    S.relicClaim[m.n] = 1; m.give(); persist(); refreshHud(); Snd.gold();
    const k = document.getElementById('pX'); const keep = k && k.onclick;
    PANEL_EXT.relic(); const nx = document.getElementById('pX'); if (nx && keep) nx.onclick = keep;
  });
};
D_TITLES.push({ n: '유물 수집가', cond: '유물 20종', test: s => Object.keys(s.relics || {}).length >= 20 });
ACH.push(
  { id: 'relic1', t: '첫 유물 발견', test: s => Object.keys(s.relics || {}).length >= 1, r: 100 },
  { id: 'relic10', t: '유물 10종 수집', test: s => Object.keys(s.relics || {}).length >= 10, r: 600 },
  { id: 'relic20', t: '유물 20종 모두 수집', test: s => Object.keys(s.relics || {}).length >= 20, r: 2000 },
  { id: 'secret1', t: '비밀 은신처 발견', test: s => (s.secrets | 0) >= 1, r: 120 },
  { id: 'secret10', t: '비밀 은신처 10곳 발견', test: s => (s.secrets | 0) >= 10, r: 700 },
  { id: 'vase50', t: '화병 50개 깨기', test: s => (s.vases | 0) >= 50, r: 300 },
  { id: 'coin300', t: '코인 300개 줍기', test: s => (s.coins | 0) >= 300, r: 400 }
);
/* ============================================================
   퍼즐 2종 추가: 촛불 순서 / 책 정리 (가나다 순)
   ============================================================ */
const BOOK_TITLES = ['가을 편지', '나무의 노래', '다락방의 비밀', '라일락 정원', '마지막 열쇠', '바다의 끝', '사라진 계단', '아침의 문', '자정의 시계', '차가운 거울', '카드 마술사', '타오르는 숲', '파도 소리', '하얀 복도', '고양이 탐정', '도깨비 호텔', '모래 시계', '별이 지는 밤', '새벽 기차', '여우의 편지'];

// ---------- 촛불 순서 ----------
function renderCandles(R, o) {
  const d = R.puzzle.data;
  const hints = d.found.map((f, k) => '<div style="opacity:' + (f ? 1 : 0.35) + ';font-size:13px">' + (f ? '📜 ' + clueText(R, k) : '📜 아직 읽지 않은 쪽지 ' + (k + 1)) + '</div>').join('');
  let h = head('🕯️ 촛불 퍼즐');
  h += '<div style="font-size:13px;opacity:.85;margin-bottom:6px">쪽지에 적힌 순서대로 촛불을 켜세요</div>' + hints;
  h += '<div style="display:flex;gap:10px;justify-content:center;margin:16px 0">' + PZ_COL.map((c, k) => {
    const on = d.cur.indexOf(k) >= 0;
    return '<button class="btn" data-c="' + k + '" style="width:60px;height:96px;background:' + c + ';opacity:' + (on ? 1 : 0.45) + ';font-size:26px;box-shadow:' + (on ? '0 0 18px ' + c : 'none') + '">' + (on ? '🔥' : '🕯️') + '<br><span style="font-size:12px">' + PZ_NAME[k] + '</span></button>';
  }).join('') + '</div>';
  h += '<div style="text-align:center;font-size:13px;opacity:.8">켠 순서: ' + (d.cur.length ? d.cur.map(k => '<span style="color:' + PZ_COL[k] + '">●</span>').join(' ') : '-') + '</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const k = +b.dataset.c;
    if (d.cur.indexOf(k) >= 0) return;
    const at = d.cur.length;
    if (d.order[at] !== k) {
      d.cur = []; d.wrong++;
      if (d.wrong >= 3) { d.wrong = 0; return pzFail('🔥 촛불이 번졌어요! 불길이 덮쳐요', 10); }
      pzFail('❌ 순서가 달라요 (' + d.wrong + '/3) — 촛불이 모두 꺼졌어요');
      return renderCandles(R, o);
    }
    d.cur.push(k); Snd.tone(500 + k * 90, 0.2, 'triangle', 0.07);
    if (d.cur.length === 4) { d.cur = []; return pzReward(R, o, '촛불 퍼즐'); }
    renderCandles(R, o);
  });
}

// ---------- 책 정리 ----------
function renderBooks(R, o) {
  const d = R.puzzle.data;
  const sorted = d.titles.slice().sort((a, b) => a.localeCompare(b, 'ko'));
  let h = head('📚 책 정리 퍼즐');
  h += '<div style="font-size:14px;line-height:1.7;margin-bottom:8px">책장의 책들을 <b>제목의 가나다 순서</b>로 한 권씩 눌러 꽂아 주세요.<br><small style="opacity:.75">(ㄱ → ㅎ 순서로 가장 앞서는 제목부터)</small></div>';
  h += '<div style="display:flex;flex-direction:column;gap:7px">' + d.titles.map((t, k) => {
    const done = d.picked.indexOf(t) >= 0;
    return '<button class="btn ' + (done ? 'g' : '') + '" data-b="' + k + '" style="text-align:left;font-size:16px;padding:10px 14px" ' + (done ? 'disabled' : '') + '>📕 ' + t + (done ? '  ✔ ' + (d.picked.indexOf(t) + 1) + '번째' : '') + '</button>';
  }).join('') + '</div>';
  h += '<div style="font-size:12px;opacity:.7;margin-top:8px">틀리면 책들이 와르르 쏟아져요 (' + d.wrong + '/3)</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
    const t = d.titles[+b.dataset.b], at = d.picked.length;
    if (sorted[at] !== t) {
      d.picked = []; d.wrong++;
      if (d.wrong >= 3) { d.wrong = 0; return pzFail('📚 책장이 무너졌어요!', 9); }
      pzFail('❌ 순서가 틀려서 책이 쏟아졌어요 (' + d.wrong + '/3)');
      return renderBooks(R, o);
    }
    d.picked.push(t); Snd.tone(380 + at * 60, 0.12, 'triangle', 0.06);
    if (d.picked.length === 5) { d.picked = []; return pzReward(R, o, '책 정리'); }
    renderBooks(R, o);
  });
}
/* ============================================================
   마감 장식: 천장 조명 / 걸레받이 / 문틀 + 기존 테마 5종의 추가 소품
   ============================================================ */
ROOM_HOOKS.push(function (R, g, B) {
  const th = THEMES[R.theme], z0 = R.z0, z1 = R.z1;
  // 천장 조명 기구
  const fx = mat(th.lamp, { emissive: th.lamp - 0x303030 });
  for (let k = 0; k < 2; k++) {
    const z = z0 + RL * (0.25 + 0.5 * k);
    cyl(g, mat(0x2a2a2e), 0, RH - 0.1, z, 0.12, 0.2);
    cyl(g, fx, 0, RH - 0.25, z, 0.5, 0.12);
  }
  // 걸레받이
  const bb = mat(th.wall - 0x181818 > 0 ? th.wall - 0x181818 : th.wall);
  [-1, 1].forEach(s => bx(g, bb, s * (RW / 2 - 0.02), 0.18, z0 + RL / 2, 0.06, 0.36, RL));
  // 문틀 (끝 문)
  const frame = mat(0x2a1a0e);
  bx(g, frame, -2.15, 2, z1 - 0.35, 0.3, 4, 0.2);
  bx(g, frame, 2.15, 2, z1 - 0.35, 0.3, 4, 0.2);
  bx(g, frame, 0, 4.0, z1 - 0.35, 4.6, 0.3, 0.2);
  // 잠긴 방에는 자물쇠 표시
  if (R.locked) bx(g, mat(0xff3a3a, { emissive: 0xaa0000 }), 0, 4.45, z1 - 0.3, 0.5, 0.3, 0.1);
});

// ---------- 복도 ----------
const THEME_EXTRA = {};
THEME_EXTRA.hall = function (R, g, B) {
  // 벽시계
  const z = R.z0 + 8 + rnd() * 8, s = rnd() < 0.5 ? -1 : 1;
  const face = new T.Mesh(new T.CircleGeometry(0.55, 20), new T.MeshBasicMaterial({ color: 0xf0e8d0 }));
  face.position.set(s * (RW / 2 - 0.04), 3.2, z); face.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(face);
  bx(g, mat(0x111111), s * (RW / 2 - 0.06), 3.35, z, 0.03, 0.4, 0.04);
  bx(g, mat(0x111111), s * (RW / 2 - 0.06), 3.2, z + 0.2, 0.03, 0.04, 0.3);
  // 작은 협탁과 화분
  const sp = sideSpot(R, 3);
  solid(R, g, mat(0x5a3a1a), sp.x, 0.4, sp.z, 0.9, 0.8, 0.9);
  bx(g, mat(0x2f8a3a), sp.x, 1.1, sp.z, 0.5, 0.6, 0.5);
};
// ---------- 침실 ----------
THEME_EXTRA.bedroom = function (R, g, B) {
  const sp = sideSpot(R, 3);
  solid(R, g, mat(0x4a2e18), sp.x, 0.4, sp.z, 0.8, 0.8, 0.8);
  bx(g, mat(0xffd890, { emissive: 0xaa7a30 }), sp.x, 1.05, sp.z, 0.3, 0.35, 0.3);
  // 커튼 달린 창
  addWindowPanel(g, rnd() < 0.5 ? -1 : 1, R.z0 + 6 + rnd() * 10, 0x1a2a4a, 1.4, 2);
  // 바닥에 흩어진 옷
  for (let k = 0; k < 3; k++) bx(g, mat([0x8a3a3a, 0x3a5a8a, 0x6a6a3a][k]), rand(-4, 4), 0.04, R.z0 + 3 + rnd() * (RL - 6), 0.6, 0.03, 0.4);
};
// ---------- 도서관 ----------
THEME_EXTRA.library = function (R, g, B) {
  // 책상과 책
  const sp = sideSpot(R, 4);
  addTable(R, g, sp.x, sp.z, 2.2, 1.2, 0.95, 0x4a2e18, false);
  bx(g, mat(0xb83a3a), sp.x - 0.4, 1.12, sp.z, 0.5, 0.1, 0.4);
  bx(g, mat(0x3a5ab8), sp.x + 0.3, 1.12, sp.z, 0.45, 0.08, 0.35);
  // 사다리
  const lz = R.z0 + 5 + rnd() * 10, ls = rnd() < 0.5 ? -1 : 1;
  bx(g, mat(0x6a4a2a), ls * (RW / 2 - 1.4), 1.8, lz, 0.1, 3.6, 0.1);
  bx(g, mat(0x6a4a2a), ls * (RW / 2 - 1.4), 1.8, lz + 0.8, 0.1, 3.6, 0.1);
  for (let k = 0; k < 6; k++) bx(g, mat(0x6a4a2a), ls * (RW / 2 - 1.4), 0.5 + k * 0.6, lz + 0.4, 0.1, 0.06, 0.8);
};
// ---------- 온실 ----------
THEME_EXTRA.green = function (R, g, B) {
  // 작은 연못
  const sp = sideSpot(R, 4);
  cyl(g, mat(0x5a5a5a), sp.x, 0.12, sp.z, 1.5, 0.24);
  cyl(g, mat(0x3a8aca, { emissive: 0x103050 }), sp.x, 0.26, sp.z, 1.3, 0.04);
  R.boxes.push({ x0: sp.x - 1.5, x1: sp.x + 1.5, z0: sp.z - 1.5, z1: sp.z + 1.5 });
  // 늘어진 덩굴
  for (let k = 0; k < 7; k++) bx(g, mat(0x2a7a3a), rand(-5.5, 5.5), RH - 1.2, R.z0 + 2 + rnd() * (RL - 4), 0.08, 2.4, 0.08);
  // 빛나는 꽃
  for (let k = 0; k < 5; k++) bx(g, mat([0xff7ad0, 0xffd04a, 0x7ad0ff][k % 3], { emissive: 0x442244 }), rand(-6, 6), 0.3, R.z0 + 2 + rnd() * (RL - 4), 0.25, 0.25, 0.25);
};
// ---------- 창고 ----------
THEME_EXTRA.storage = function (R, g, B) {
  // 철제 선반
  const sp = sideSpot(R, 4);
  [-0.8, 0.8].forEach(dz => bx(g, mat(0x6a6a72), sp.x, 1.6, sp.z + dz, 0.1, 3.2, 0.1));
  for (let k = 0; k < 3; k++) {
    bx(g, mat(0x7a7a82), sp.x, 0.6 + k * 1.1, sp.z, 0.9, 0.08, 1.8);
    bx(g, mat(0x8a6a3a), sp.x, 0.95 + k * 1.1, sp.z - 0.4, 0.5, 0.5, 0.5);
  }
  R.boxes.push({ x0: sp.x - 0.5, x1: sp.x + 0.5, z0: sp.z - 0.95, z1: sp.z + 0.95 });
  // 바닥 표시선
  bx(g, mat(0xd8b02a), 0, 0.045, R.z0 + RL / 2, 0.15, 0.02, RL - 3);
};
ROOM_HOOKS.push(function (R, g, B) {
  if (THEME_EXTRA[R.theme] && !bossKind(R.i)) THEME_EXTRA[R.theme](R, g, B);
});
/* ============================================================
   환경 위험: 독가스 구역 / 침수된 방 / 불길
   ============================================================ */
ROOM_HOOKS.push(function (R, g, B) {
  const i = R.i;
  if (i < 10 || bossKind(i) || isMerchantRoom(i) || puzzleOf(i)) return;
  const h = roomHash(i, 300) % 100, h2 = roomHash(i, 317) % 100;
  if (['basement', 'lab'].indexOf(R.theme) >= 0 && h < 35) addGasCloud(R, g);
  else if (['basement', 'bathroom', 'green', 'nursery'].indexOf(R.theme) >= 0 && h2 < 40) addFlood(R, g);
  else if (R.theme === 'kitchen' && h < 45) addFire(R, g);
});

// ---------- 독가스 ----------
function addGasCloud(R, g) {
  const w = rand(3.6, 5.4), d = rand(4, 6), x = rand(-2.5, 2.5), z = R.z0 + 6 + rnd() * (RL - 14);
  const m = new T.Mesh(new T.BoxGeometry(w, 2.6, d), new T.MeshBasicMaterial({ color: 0x7aff4a, transparent: true, opacity: 0.2, depthWrite: false }));
  m.position.set(x, 1.3, z); g.add(m);
  const l = new T.PointLight(0x7aff4a, 0.7, 8); l.position.set(x, 1.6, z); g.add(l);
  R.gas = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, m, t: 0 };
}
// ---------- 침수 ----------
function addFlood(R, g) {
  const m = new T.Mesh(new T.PlaneGeometry(RW - 0.5, RL - 0.5), new T.MeshBasicMaterial({ color: 0x3a7aaa, transparent: true, opacity: 0.45, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, 0.32, R.z0 + RL / 2); g.add(m);
  R.flood = { m };
}
// ---------- 불길 ----------
function addFire(R, g) {
  R.fires = [];
  const n = 2 + Math.floor(rnd() * 2);
  for (let k = 0; k < n; k++) {
    const x = rand(-3, 3), z = R.z0 + 5 + rnd() * (RL - 10);
    const f = new T.Group();
    [0, 1, 2].forEach(a => {
      const c = new T.Mesh(new T.ConeGeometry(0.28 + a * 0.05, 0.9 + a * 0.2, 6), new T.MeshBasicMaterial({ color: [0xff5a1a, 0xff9a2a, 0xffd04a][a] }));
      c.position.set((a - 1) * 0.25, 0.5, (a % 2) * 0.2); f.add(c);
    });
    const l = new T.PointLight(0xff7a2a, 1.1, 9); l.position.y = 1; f.add(l);
    f.position.set(x, 0, z); g.add(f);
    R.fires.push({ x, z, g: f, cd: 0 });
  }
}

let gasToast = 0;
UPDATE_HOOKS.push(function (dt) {
  if (P.dead) return;
  P.inFlood = false;
  const R = rooms[P.cur];
  if (!R) return;
  if (R.flood) {
    P.inFlood = true;
    R.flood.m.position.y = 0.32 + Math.sin(performance.now() / 600) * 0.02;
    if (!P.hide && SBX.move().mag > 0.1 && Math.random() < dt * 3) Snd.tone(300 + Math.random() * 120, 0.05, 'sine', 0.025);
  }
  if (R.gas) {
    const gs = R.gas;
    gs.m.material.opacity = 0.17 + Math.sin(performance.now() / 500) * 0.05;
    if (!P.hide && P.x > gs.x0 && P.x < gs.x1 && P.z > gs.z0 && P.z < gs.z1) {
      gs.t += dt;
      if (P.poisonT < 3) { P.poisonT = 3; P.poisonAcc = 0; }
      P.killedBy = 'gas';
      gasToast -= dt;
      if (gasToast <= 0) { gasToast = 2.5; SBX.toast('☠️ 독가스예요! 빨리 벗어나세요', '#86efac'); }
    }
  }
  if (R.fires) R.fires.forEach(f => {
    f.g.children.forEach((c, k) => { if (c.isMesh) c.scale.y = 1 + Math.sin(performance.now() / 120 + k + f.x) * 0.25; });
    f.cd -= dt;
    if (!P.hide && f.cd <= 0 && Math.hypot(P.x - f.x, P.z - f.z) < 1.1) {
      f.cd = 0.9; P.killedBy = 'fire';
      emitFlash('#ff7a00');
      hurt(7, '🔥 불길에 휩싸였어요!');
    }
  });
});
/* ============================================================
   NPC와 미니게임: 안내 영혼 / 요리사 / 의사 / 반응속도 콘솔
   ============================================================ */
function npcBody(color, hat) {
  const g = new T.Group();
  const body = new T.Mesh(new T.BoxGeometry(0.9, 1.5, 0.6), new T.MeshLambertMaterial({ color }));
  body.position.y = 0.95; g.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.38, 10, 8), new T.MeshLambertMaterial({ color: 0xe8c8a0 }));
  head.position.y = 2.0; g.add(head);
  if (hat) { const h = new T.Mesh(new T.CylinderGeometry(0.3, 0.38, 0.35, 10), new T.MeshLambertMaterial({ color: hat })); h.position.y = 2.4; g.add(h); }
  return g;
}

ROOM_HOOKS.push(function (R, g, B) {
  const i = R.i;
  if (i < 8 || bossKind(i) || isMerchantRoom(i)) return;
  const h = roomHash(i, 400) % 100;
  if (h < 7) addSpirit(R, g);
  if (R.theme === 'kitchen' && roomHash(i, 401) % 100 < 35) addCook(R, g);
  if (i >= 15 && roomHash(i, 402) % 100 < 4) addDoctor(R, g);
  const rp = { lab: 85, casino: 40, mirror: 35, ballroom: 12 }[R.theme] || 0;
  if (rp && roomHash(i, 403) % 100 < rp) addReflex(R, g);
});

// ---------- 안내 영혼 ----------
function addSpirit(R, g) {
  const x = (roomHash(R.i, 410) % 2 ? 1 : -1) * 2.6, z = R.z0 + 8 + roomHash(R.i, 411) % 8;
  const orb = new T.Mesh(new T.SphereGeometry(0.4, 12, 10), new T.MeshBasicMaterial({ color: 0x9ad8ff }));
  orb.position.set(x, 1.6, z); g.add(orb);
  const halo = new T.Mesh(new T.SphereGeometry(0.7, 12, 10), new T.MeshBasicMaterial({ color: 0x4a9aff, transparent: true, opacity: 0.25 }));
  halo.position.copy(orb.position); g.add(halo);
  const l = new T.PointLight(0x7ac8ff, 1.2, 10); l.position.copy(orb.position); g.add(l);
  R.inter.push({ type: 'spirit', x, z, m: orb, halo, used: false, r: 3, room: R.i });
}
PROMPT_EXT.spirit = '💫 E: 안내 영혼과 대화';
const BLESSINGS = [
  { e: '💡', n: '빛의 축복', d: '45초 동안 주변이 밝아져요', fn() { P.lightT = Math.max(P.lightT, 45); } },
  { e: '👟', n: '바람의 축복', d: '25초 동안 빠르게 달려요', fn() { P.speedT = Math.max(P.speedT, 25); } },
  { e: '🛡️', n: '수호의 축복', d: '방패 1개를 얻어요', fn() { P.shield = Math.max(P.shield, 1); } },
  { e: '💰', n: '풍요의 축복', d: '골드를 얻어요', fn() { gainGold(40 + P.cur); } },
  { e: '💖', n: '치유의 축복', d: '체력 +45, 독 해제', fn() { P.hp = Math.min(P.maxHp, P.hp + 45); P.poisonT = 0; refreshHud(); } }
];
INTER_EXT.spirit = function (o) {
  if (o.used) return;
  const pool = BLESSINGS.slice(), pickd = [];
  while (pickd.length < 3) pickd.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  UI.cur = 'spirit'; UI.panel.style.display = 'flex';
  UI.box.innerHTML = '<div style="text-align:center"><h3 style="margin:0 0 4px">💫 안내 영혼</h3><div style="font-size:13px;opacity:.85;margin-bottom:8px">“길 잃은 이여, 축복 하나를 줄게요.”</div>' +
    pickd.map((b, k) => '<button class="btn" data-b="' + k + '" style="display:block;width:100%;margin:7px 0;padding:11px;text-align:left;background:#1e3a8a"><span style="font-size:20px">' + b.e + '</span> <b>' + b.n + '</b><br><small style="opacity:.85">' + b.d + '</small></button>').join('') +
    '<button class="btn" id="spNo" style="margin-top:6px">나중에</button></div>';
  UI.box.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
    o.used = true; closePanel();
    o.m.visible = false; o.halo.visible = false;
    const bl = pickd[+b.dataset.b]; bl.fn();
    Snd.win(); SBX.banner(bl.e + ' ' + bl.n + '!', 2000);
  });
  document.getElementById('spNo').onclick = closePanel;
};
UPDATE_HOOKS.push(function (dt) {
  [P.cur, P.cur + 1].forEach(ri => {
    const R = rooms[ri];
    if (!R) return;
    R.inter.forEach(o => { if (o.type === 'spirit' && !o.used) { o.m.position.y = 1.6 + Math.sin(performance.now() / 500 + o.x) * 0.2; o.halo.position.y = o.m.position.y; } });
  });
});

// ---------- 요리사 ----------
function addCook(R, g) {
  const x = (roomHash(R.i, 420) % 2 ? 1 : -1) * 2.8, z = R.z0 + 13 + roomHash(R.i, 421) % 5;
  const n = npcBody(0xf2f2f2, 0xf8f8f8); n.position.set(x, 0, z); g.add(n);
  R.inter.push({ type: 'cook', x, z, r: 3, room: R.i, used: false });
}
PROMPT_EXT.cook = '🍳 E: 요리사와 대화';
INTER_EXT.cook = function (o) {
  const sold = o.sold || (o.sold = {});
  const items = [
    { id: 'soup', e: '🍲', n: '수프 한 그릇', d: '체력 +30, 20초 동안 서서히 회복', price: 35, fn() { P.hp = Math.min(P.maxHp, P.hp + 30); P.regenT = 20; } },
    { id: 'box', e: '🍱', n: '도시락', d: '체력 가득 + 이번 판 최대 체력 +5', price: 90, fn() { P.maxHp += 5; P.hp = P.maxHp; P.poisonT = 0; } }
  ];
  const draw = () => {
    UI.cur = 'cook'; UI.panel.style.display = 'flex';
    UI.box.innerHTML = head('🍳 요리사 <small style="opacity:.7">💰 ' + SBX.fmt(S.gold) + '</small>') +
      '<div style="font-size:13px;opacity:.85;margin-bottom:8px">“냉장고만 안 열면 괜찮아요. 뭐 좀 드실래요?”</div>' +
      items.map(it => '<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0"><span>' + it.e + ' <b>' + it.n + '</b><br><small style="opacity:.7">' + it.d + '</small></span>' + (sold[it.id] ? '<small>품절</small>' : '<button class="btn o" data-c="' + it.id + '" ' + (S.gold < it.price ? 'disabled' : '') + '>💰 ' + it.price + '</button>') + '</div>').join('');
    bindX();
    UI.box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const it = items.find(x => x.id === b.dataset.c);
      if (S.gold < it.price) return;
      S.gold -= it.price; S.cookBuys = (S.cookBuys | 0) + 1; sold[it.id] = true; it.fn(); persist(); refreshHud(); Snd.gold(); draw();
    });
  };
  draw();
};

// ---------- 의사 ----------
function addDoctor(R, g) {
  const x = (roomHash(R.i, 430) % 2 ? 1 : -1) * 3, z = R.z0 + 9 + roomHash(R.i, 431) % 8;
  const n = npcBody(0x3a8a6a, 0xffffff); n.position.set(x, 0, z); g.add(n);
  bx(g, mat(0xff3a3a, { emissive: 0xaa1111 }), x, 2.9, z, 0.5, 0.15, 0.05);
  bx(g, mat(0xff3a3a, { emissive: 0xaa1111 }), x, 2.9, z, 0.15, 0.5, 0.05);
  R.inter.push({ type: 'doctor', x, z, r: 3, room: R.i, used: false });
}
PROMPT_EXT.doctor = '🩺 E: 의사에게 치료받기';
INTER_EXT.doctor = function (o) {
  if (o.used) return SBX.toast('이미 치료받았어요');
  if (P.hp >= P.maxHp && P.poisonT <= 0) return SBX.toast('🩺 “아주 건강해 보이네요. 다음에 오세요.”');
  o.used = true; P.hp = P.maxHp; P.poisonT = 0; P.slowT = 0;
  refreshHud(); Snd.win();
  SBX.banner('🩺 치료 완료!<br><small style="font-size:16px">체력이 가득 찼어요 (무료)</small>', 2200);
};

// ---------- 반응속도 콘솔 (실험실) ----------
function addReflex(R, g) {
  const sp = sideSpot(R, 4);
  solid(R, g, mat(0x2a3a4a), sp.x, 0.6, sp.z, 1, 1.2, 1);
  const lamp = bx(g, mat(0xff4a4a, { emissive: 0xaa1111 }), sp.x, 1.3, sp.z, 0.5, 0.2, 0.5);
  R.inter.push({ type: 'reflex', x: sp.x, z: sp.z, m: lamp, r: 2.6, room: R.i, used: false });
}
PROMPT_EXT.reflex = '🔴 E: 반응속도 테스트';
let reflexToken = 0;
INTER_EXT.reflex = function (o) {
  if (o.used) return SBX.toast('이미 사용했어요');
  const tok = ++reflexToken;
  let state = 'idle', t0 = 0;
  const draw = (msg, color) => {
    UI.cur = 'reflex'; UI.panel.style.display = 'flex';
    UI.box.innerHTML = head('🔴 반응속도 테스트') + '<div style="font-size:13px;opacity:.85;margin-bottom:8px">초록불이 켜지는 순간 버튼을 누르세요! 너무 일찍 누르면 감전돼요.</div>' +
      '<button class="btn" id="rfBtn" style="width:100%;height:120px;font-size:26px;background:' + color + '">' + msg + '</button>';
    bindX();
    document.getElementById('rfBtn').onclick = press;
  };
  const press = () => {
    if (state === 'idle') {
      state = 'wait'; draw('…기다리세요…', '#b91c1c');
      setTimeout(() => { if (tok === reflexToken && UI.cur === 'reflex' && state === 'wait') { state = 'go'; t0 = performance.now(); draw('지금!!', '#16a34a'); } }, 1200 + Math.random() * 2000);
    } else if (state === 'wait') {
      state = 'done'; o.used = true; Snd.hurt(); closePanel(); hurt(6, '⚡ 너무 일찍 눌러 감전됐어요');
    } else if (state === 'go') {
      const ms = Math.round(performance.now() - t0);
      state = 'done'; o.used = true; o.m.material = mat(0x4aff6a, { emissive: 0x11aa33 });
      S.reflexBest = Math.min(S.reflexBest || 9999, ms);
      let g = ms < 350 ? 45 + P.cur : ms < 600 ? 20 : 6;
      let extra = '';
      if (ms < 350 && Math.random() < 0.5) { const id = pick(['battery', 'apple', 'bandage', 'smoke']); addItem(id); extra = ' · ' + ITEMS[id].e + ' ' + ITEMS[id].n; }
      closePanel(); gainGold(g); Snd.win();
      SBX.banner('⏱️ ' + ms + 'ms<br><small style="font-size:16px">💰 +' + g + extra + '</small>', 2400);
    }
  };
  draw('▶ 시작', '#2563eb');
};
/* ============================================================
   숨는 곳 종류 늘리기: 통 / 고해소 / 덤웨이터 / 책장 틈 / 화분 뒤 / 피아노 밑 / 목욕통(기존 외)
   모두 기존 closet 상호작용을 재사용하고 라벨만 다르게 한다.
   ============================================================ */
const HIDE_SPOTS = {
  storage: [
    { id: 'barrel', label: '🛢️ 통 안에 숨는 중…', prompt: '🛢️ E: 큰 통 안에 숨기', color: 0x6a4a2a, w: 1.3, h: 1.8, shape: 'cyl' },
    { id: 'crate', label: '📦 상자 사이에 숨는 중…', prompt: '📦 E: 쌓인 상자 사이에 숨기', color: 0x8a6a3a, w: 1.6, h: 2.2, shape: 'box' }
  ],
  kitchen: [
    { id: 'dumb', label: '🛗 덤웨이터에 숨는 중…', prompt: '🛗 E: 음식 승강기에 숨기', color: 0x9a9aa2, w: 1.4, h: 1.5, shape: 'box' },
    { id: 'fridge', label: '🧊 대형 냉장고 속에 숨는 중…', prompt: '🧊 E: 냉장고 속에 숨기', color: 0xd0d8dc, w: 1.4, h: 2.8, shape: 'box' }
  ],
  chapel: [
    { id: 'confess', label: '⛪ 고해소에 숨는 중…', prompt: '⛪ E: 고해소에 숨기', color: 0x3a2a1a, w: 1.6, h: 3, shape: 'box' }
  ],
  library: [
    { id: 'shelf', label: '📚 책장 틈에 숨는 중…', prompt: '📚 E: 책장 틈에 숨기', color: 0x4a2e18, w: 1.8, h: 3.2, shape: 'box' }
  ],
  green: [
    { id: 'bush', label: '🌿 덤불 뒤에 숨는 중…', prompt: '🌿 E: 덤불 뒤에 숨기', color: 0x2a7a3a, w: 1.8, h: 2.2, shape: 'cyl' }
  ],
  ballroom: [
    { id: 'piano', label: '🎹 피아노 밑에 숨는 중…', prompt: '🎹 E: 그랜드 피아노 밑에 숨기', color: 0x15151a, w: 2.2, h: 1.6, shape: 'box' }
  ],
  nursery: [
    { id: 'toybox', label: '🧸 장난감 상자에 숨는 중…', prompt: '🧸 E: 커다란 장난감 상자에 숨기', color: 0xd88a3a, w: 1.5, h: 1.4, shape: 'box' }
  ],
  attic: [
    { id: 'trunk', label: '🧳 낡은 트렁크에 숨는 중…', prompt: '🧳 E: 낡은 트렁크에 숨기', color: 0x5a4030, w: 1.6, h: 1.3, shape: 'box' }
  ],
  mirror: [
    { id: 'mirrorBox', label: '🪞 거울 뒤에 숨는 중…', prompt: '🪞 E: 거울 뒤 틈에 숨기', color: 0xaad0e0, w: 1.4, h: 3, shape: 'box' }
  ]
};

ROOM_HOOKS.push(function (R, g, B) {
  const spots = HIDE_SPOTS[R.theme];
  if (!spots || R.i < 3 || bossKind(R.i) || isMerchantRoom(R.i)) return;
  if (roomHash(R.i, 500) % 100 >= 55) return;
  const sp = spots[roomHash(R.i, 501) % spots.length];
  // 이미 옷장이 있는 쪽의 반대편에 둔다
  const side = R.cs ? -R.cs : (roomHash(R.i, 502) % 2 ? 1 : -1);
  const x = side * (RW / 2 - 1), z = R.z0 + 6 + (roomHash(R.i, 503) % 100) / 100 * (RL - 12);
  const mt = mat(sp.color);
  if (sp.shape === 'cyl') cyl(g, mt, x, 0, z, sp.w / 2, sp.h);
  else bx(g, mt, x, sp.h / 2, z, sp.w, sp.h, sp.w * 0.85);
  bx(g, DARK, x - side * (sp.w / 2 + 0.01), sp.h * 0.55, z, 0.04, sp.h * 0.5, sp.w * 0.45);
  B(x - sp.w / 2, x + sp.w / 2, z - sp.w / 2, z + sp.w / 2);
  R.inter.push({ type: 'closet', x, z, side, r: 2.4, room: R.i, label: sp.label, prompt: sp.prompt, spot: sp.id });
});

// 숨은 곳마다 소리 특징 (들어갈 때 소음)
const HIDE_SND = { barrel: [140, 'sawtooth'], fridge: [90, 'square'], confess: [180, 'sine'], piano: [220, 'triangle'], trunk: [120, 'sawtooth'], dumb: [100, 'square'] };
let lastHide = null;
UPDATE_HOOKS.push(function (dt) {
  if (P.hide && P.hide !== lastHide) {
    const o = inter.find(it => it.type === 'closet' && it.x === P.hide.x && it.z === P.hide.z);
    if (o && o.spot) {
      S.spotsUsed = S.spotsUsed || {};
      if (!S.spotsUsed[o.spot]) { S.spotsUsed[o.spot] = 1; SBX.toast('🆕 새 은신처 발견: ' + (o.label || '').replace(/…$/, ''), '#a7f3d0'); }
      const hs = HIDE_SND[o.spot];
      if (hs) Snd.tone(hs[0], 0.2, hs[1], 0.05);
    }
  }
  lastHide = P.hide;
});
/* ============================================================
   테마별 상호작용 오브젝트
   카지노 슬롯머신 / 연회장 축음기 / 온실 소원 분수 / 예배당 기도 제단 / 도서관 열람대 / 아기방 오르골
   ============================================================ */
function spotOnce(R, key, pct, minRoom) {
  if (R.i < (minRoom || 6) || bossKind(R.i) || isMerchantRoom(R.i)) return false;
  return roomHash(R.i, key) % 100 < pct;
}

ROOM_HOOKS.push(function (R, g, B) {
  if (R.theme === 'casino' && spotOnce(R, 700, 75)) addSlot(R, g);
  if (R.theme === 'ballroom' && spotOnce(R, 701, 50)) addGramophone(R, g);
  if (R.theme === 'green' && spotOnce(R, 702, 45)) addFountain(R, g);
  if (R.theme === 'chapel' && spotOnce(R, 703, 55)) addAltar(R, g);
  if (R.theme === 'library' && spotOnce(R, 704, 45)) addReadingDesk(R, g);
  if (R.theme === 'nursery' && spotOnce(R, 705, 55)) addMusicBox(R, g);
});

// ---------- 슬롯머신 ----------
function addSlot(R, g) {
  const sp = sideSpot(R, 3);
  solid(R, g, mat(0x8a1a2a), sp.x, 1.1, sp.z, 1.2, 2.2, 1);
  bx(g, mat(0xffd84a, { emissive: 0x886600 }), sp.x - Math.sign(sp.x) * 0.52, 1.7, sp.z, 0.06, 0.6, 0.9);
  const lamp = bx(g, mat(0xff3a3a, { emissive: 0xaa1111 }), sp.x, 2.35, sp.z, 0.8, 0.2, 0.2);
  const l = new T.PointLight(0xff4a6a, 0.8, 7); l.position.set(sp.x, 2.2, sp.z); g.add(l);
  R.inter.push({ type: 'slot', x: sp.x, z: sp.z, m: lamp, r: 2.6, room: R.i, plays: 0 });
}
PROMPT_EXT.slot = '🎰 E: 슬롯머신 당기기';
const SLOT_SYM = ['🍒', '🍋', '🔔', '💎', '7️⃣', '💀'];
INTER_EXT.slot = function (o) {
  const bet = 10 + Math.floor(P.cur / 4) * 5;
  const draw = (res, msg) => {
    UI.cur = 'slot'; UI.panel.style.display = 'flex';
    UI.box.innerHTML = head('🎰 슬롯머신 <small style="opacity:.7">💰 ' + SBX.fmt(S.gold) + '</small>') +
      '<div style="text-align:center;font-size:44px;letter-spacing:10px;margin:14px 0">' + (res ? res.join(' ') : '❔ ❔ ❔') + '</div>' +
      '<div style="text-align:center;min-height:22px;font-size:14px;margin-bottom:8px">' + (msg || '세 칸이 같으면 대박! 💀 이 둘 이상이면 저주') + '</div>' +
      '<div style="text-align:center"><button class="btn o" id="slPull" ' + (S.gold < bet ? 'disabled' : '') + '>🎰 당기기 (💰 ' + bet + ')</button></div>' +
      '<div style="text-align:center;font-size:11px;opacity:.6;margin-top:8px">이번 방에서 ' + o.plays + '번 당겼어요 · 최대 5번</div>';
    bindX();
    const pb = document.getElementById('slPull');
    if (o.plays >= 5) { pb.disabled = true; pb.textContent = '고장났어요'; }
    pb.onclick = pull;
  };
  const pull = () => {
    if (S.gold < bet || o.plays >= 5) return;
    S.gold -= bet; o.plays++; S.slotPulls = (S.slotPulls | 0) + 1;
    const r = [0, 1, 2].map(() => SLOT_SYM[Math.floor(Math.random() * SLOT_SYM.length)]);
    const same = r[0] === r[1] && r[1] === r[2];
    const skulls = r.filter(x => x === '💀').length;
    let msg = '꽝! 다음 기회에…';
    if (same && r[0] === '💀') { msg = '💀💀💀 저주!!'; P.poisonT = Math.max(P.poisonT, 8); P.darkT = Math.max(P.darkT, 8); }
    else if (same) { const win = bet * (r[0] === '7️⃣' ? 20 : r[0] === '💎' ? 10 : 5); S.gold += win; S.totalGold += win; msg = '🎉 대박! 💰 +' + win; Snd.win(); S.slotJackpots = (S.slotJackpots | 0) + 1; }
    else if (skulls >= 2) { msg = '💀 저주가 스쳐요… 체력 -8'; P.killedBy = 'slot'; hurt(8, '🎰 슬롯머신의 저주'); }
    else if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) { const win = Math.round(bet * 1.5); S.gold += win; S.totalGold += win; msg = '둘이 같아요! 💰 +' + win; Snd.gold(); }
    persist(); refreshHud();
    draw(r, msg);
  };
  draw();
};

// ---------- 축음기 (연회장) ----------
function addGramophone(R, g) {
  const sp = sideSpot(R, 3);
  solid(R, g, mat(0x3a2412), sp.x, 0.5, sp.z, 0.9, 1, 0.9);
  const horn = new T.Mesh(new T.ConeGeometry(0.5, 0.9, 12, 1, true), new T.MeshLambertMaterial({ color: 0xd8b04a, side: T.DoubleSide }));
  horn.position.set(sp.x, 1.5, sp.z); horn.rotation.z = Math.PI; g.add(horn);
  R.inter.push({ type: 'gramo', x: sp.x, z: sp.z, m: horn, r: 2.6, room: R.i, used: false });
}
PROMPT_EXT.gramo = '🎵 E: 축음기 태엽 감기';
INTER_EXT.gramo = function (o) {
  if (o.used) return SBX.toast('태엽이 다 풀렸어요');
  o.used = true; P.calmT = 45;
  Snd.tone(392, 0.3, 'triangle', 0.08); setTimeout(() => Snd.tone(494, 0.3, 'triangle', 0.08), 250); setTimeout(() => Snd.tone(587, 0.5, 'triangle', 0.08), 500);
  SBX.banner('🎵 왈츠가 흘러나와요<br><small style="font-size:16px">45초 동안 이벤트가 잠잠해져요</small>', 2400);
  if (eventTimer > 0) eventTimer += 30;
};
UPDATE_HOOKS.push(function (dt) {
  if (P.calmT > 0) { P.calmT -= dt; if (eventTimer > 0 && eventTimer < 3) eventTimer = 3; }
});

// ---------- 소원 분수 (온실) ----------
function addFountain(R, g) {
  const x = 0, z = R.z0 + RL * 0.45;
  cyl(g, mat(0x8a8a92), x, 0.3, z, 1.4, 0.6);
  cyl(g, mat(0x3a8aca, { emissive: 0x103050 }), x, 0.62, z, 1.2, 0.04);
  cyl(g, mat(0x9a9aa2), x, 1, z, 0.25, 1.4);
  R.boxes.push({ x0: x - 1.4, x1: x + 1.4, z0: z - 1.4, z1: z + 1.4 });
  R.inter.push({ type: 'fountain', x, z, r: 3.4, room: R.i, used: false });
}
PROMPT_EXT.fountain = '⛲ E: 분수에 동전 던지기';
INTER_EXT.fountain = function (o) {
  if (o.used) return SBX.toast('분수가 조용해졌어요');
  const cost = 25;
  if (S.gold < cost) return SBX.toast('💰 동전 ' + cost + '개가 필요해요');
  S.gold -= cost; o.used = true; persist();
  const wishes = [
    { w: 3, t: '💖 체력이 가득 찼어요', fn() { P.hp = P.maxHp; P.poisonT = 0; refreshHud(); } },
    { w: 3, t: '👟 몸이 가벼워졌어요 (40초)', fn() { P.speedT = 40; } },
    { w: 2, t: '🛡️ 물의 방패', fn() { P.shield = Math.max(P.shield, 1); } },
    { w: 2, t: '💰 분수가 금화를 뱉어요!', fn() { gainGold(80 + P.cur); } },
    { w: 1, t: '🎁 아이템이 떠올랐어요', fn() { addItem(pick(Object.keys(ITEMS))); } },
    { w: 2, t: '💧 …아무 일도 일어나지 않았어요', fn() { } }
  ];
  const tot = wishes.reduce((s, x) => s + x.w, 0);
  let r = Math.random() * tot, pickd = wishes[0];
  for (const w of wishes) { r -= w.w; if (r <= 0) { pickd = w; break; } }
  pickd.fn(); S.wishes = (S.wishes | 0) + 1;
  Snd.tone(660, 0.2, 'sine', 0.06);
  SBX.banner('⛲ ' + pickd.t, 2200);
};

// ---------- 기도 제단 (예배당) ----------
function addAltar(R, g) {
  const x = 0, z = R.z0 + RL * 0.6;
  bx(g, mat(0xe8e0d0), x, 0.6, z, 2.4, 1.2, 1);
  bx(g, mat(0xffd84a, { emissive: 0x886600 }), x, 1.5, z, 0.12, 0.8, 0.12);
  bx(g, mat(0xffd84a, { emissive: 0x886600 }), x, 1.65, z, 0.5, 0.12, 0.12);
  [-0.9, 0.9].forEach(dx => { const c = cyl(g, mat(0xfff0c0, { emissive: 0xaa8830 }), x + dx, 1.35, z, 0.07, 0.4); });
  const l = new T.PointLight(0xffe0a0, 0.9, 8); l.position.set(x, 2, z); g.add(l);
  R.boxes.push({ x0: x - 1.2, x1: x + 1.2, z0: z - 0.5, z1: z + 0.5 });
  R.inter.push({ type: 'altar', x, z, r: 3, room: R.i, used: false });
}
PROMPT_EXT.altar = '🕯️ E: 기도하기';
INTER_EXT.altar = function (o) {
  if (o.used) return SBX.toast('이미 기도했어요');
  UI.cur = 'altar'; UI.panel.style.display = 'flex';
  const gold = Math.max(20, Math.min(S.gold, 100));
  UI.box.innerHTML = head('🕯️ 기도 제단') + '<div style="font-size:13px;opacity:.85;margin-bottom:10px">“조용히 무릎을 꿇으면 마음이 편해져요.”</div>' +
    '<button class="btn" id="alPray" style="display:block;width:100%;margin:6px 0;padding:11px">🙏 조용히 기도하기 (무료)<br><small style="opacity:.8">체력 +15</small></button>' +
    '<button class="btn o" id="alGive" style="display:block;width:100%;margin:6px 0;padding:11px" ' + (S.gold < 20 ? 'disabled' : '') + '>🪙 헌금하기 (💰 ' + gold + ')<br><small style="opacity:.8">체력 가득 + 이번 런 동안 피해 -10%</small></button>';
  bindX();
  document.getElementById('alPray').onclick = () => { o.used = true; closePanel(); P.hp = Math.min(P.maxHp, P.hp + 15); refreshHud(); Snd.win(); SBX.toast('🙏 마음이 편안해졌어요', '#fde68a'); };
  document.getElementById('alGive').onclick = () => {
    if (S.gold < gold) return;
    o.used = true; S.gold -= gold; P.hp = P.maxHp; P.blessed = (P.blessed | 0) + 1; closePanel(); refreshHud(); persist(); Snd.win();
    SBX.banner('✨ 축복을 받았어요<br><small style="font-size:16px">이번 런 동안 피해 10% 감소</small>', 2200);
  };
};
// 축복 피해 감소: hurt를 감싼다
const _hurtBase = hurt;
hurt = function (n, msg, lethalType) { return _hurtBase(lethalType ? n : Math.max(1, Math.round(n * (1 - 0.1 * Math.min(3, P.blessed | 0)))), msg, lethalType); };
START_HOOKS.push(function () { P.blessed = 0; P.calmT = 0; });

// ---------- 열람대 (도서관) ----------
function addReadingDesk(R, g) {
  const sp = sideSpot(R, 3);
  solid(R, g, mat(0x4a2e18), sp.x, 0.55, sp.z, 1.6, 1.1, 1);
  bx(g, mat(0xf0e8d0), sp.x, 1.15, sp.z, 0.8, 0.06, 0.55);
  const l = new T.PointLight(0xffe0a0, 0.6, 5); l.position.set(sp.x, 1.8, sp.z); g.add(l);
  R.inter.push({ type: 'readdesk', x: sp.x, z: sp.z, r: 2.6, room: R.i, used: false });
}
PROMPT_EXT.readdesk = '📖 E: 펼쳐진 책 읽기';
INTER_EXT.readdesk = function (o) {
  if (o.used) return SBX.toast('이미 읽었어요');
  o.used = true; S.booksRead = (S.booksRead | 0) + 1;
  const advice = [
    '“Rush가 오기 전에는 항상 불이 깜빡인다. 서두르지 말고 가까운 옷장으로 걸어가라.”',
    '“Screech는 쳐다보면 사라진다. 당황하지 말고 시선만 돌려라.”',
    '“금고 번호는 호텔 메모 어딘가에 숨어 있다. 서랍을 놓치지 마라.”',
    '“Halt는 뒤돌아 걷게 만든다. 푸른 복도에서는 방향을 믿지 마라.”',
    '“Figure에게서는 소리를 낮춰라. 웅크리면 훨씬 조용해진다.”',
    '“상인 Jeff는 골드를 좋아하지만, 외상은 하지 않는다.”'
  ];
  const t = advice[Math.floor(Math.random() * advice.length)];
  SBX.banner('📖 낡은 책의 한 구절<br><small style="font-size:15px">' + t + '</small>', 4200);
  if (Math.random() < 0.35) { const ids = Object.keys(LORE); S.notes = S.notes || {}; const k = Math.floor(Math.random() * LORE.length); if (!S.notes[k]) { S.notes[k] = 1; SBX.toast('📜 메모 하나가 책갈피로 끼워져 있었어요', '#fde68a'); } }
};

// ---------- 오르골 (아기방) ----------
function addMusicBox(R, g) {
  const sp = sideSpot(R, 2.5);
  solid(R, g, mat(0xd89aca), sp.x, 0.5, sp.z, 0.9, 1, 0.9);
  const top = bx(g, mat(0xfff0f8, { emissive: 0x663366 }), sp.x, 1.12, sp.z, 0.5, 0.25, 0.5);
  R.inter.push({ type: 'mbox', x: sp.x, z: sp.z, m: top, r: 2.4, room: R.i, used: false, on: false });
}
PROMPT_EXT.mbox = '🎶 E: 오르골 켜기/끄기';
INTER_EXT.mbox = function (o) {
  o.on = !o.on;
  if (o.on) { SBX.toast('🎶 오르골이 울려요… 엔티티들이 멀어져요', '#f9a8d4'); S.mboxPlays = (S.mboxPlays | 0) + 1; o.t = 0; }
  else SBX.toast('오르골이 멈췄어요');
};
UPDATE_HOOKS.push(function (dt) {
  const R = rooms[P.cur];
  if (!R) return;
  R.inter.forEach(o => {
    if (o.type !== 'mbox' || !o.on) return;
    o.t += dt;
    const notes = [523, 587, 659, 784, 659, 587];
    if (Math.floor((o.t - dt) * 2) !== Math.floor(o.t * 2)) Snd.tone(notes[Math.floor(o.t * 2) % notes.length], 0.4, 'sine', 0.04);
    o.m.rotation.y += dt * 2;
    // 이 방에 있는 동안은 이벤트 타이머가 늘어난다
    if (eventTimer > 0 && eventTimer < 4) eventTimer = 4;
    if (o.t > 40) { o.on = false; SBX.toast('오르골 태엽이 풀렸어요'); }
  });
});
/* ============================================================
   문패(방 번호 표지판)와 구역 소개 문구
   ============================================================ */
const PLAQUE_CACHE = {};
function plaqueTexture(num, color) {
  const key = num + ':' + color;
  if (PLAQUE_CACHE[key]) return PLAQUE_CACHE[key];
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = '#1a120a'; x.fillRect(0, 0, 128, 64);
  x.strokeStyle = color; x.lineWidth = 4; x.strokeRect(5, 5, 118, 54);
  x.fillStyle = color; x.font = 'bold 38px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(String(num).padStart(3, '0'), 64, 34);
  const t = new T.CanvasTexture(c);
  PLAQUE_CACHE[key] = t;
  return t;
}
ROOM_HOOKS.push(function (R, g, B) {
  const th = THEMES[R.theme];
  const col = '#' + ('000000' + (th.lamp || 0xffc880).toString(16)).slice(-6);
  const m = new T.Mesh(new T.PlaneGeometry(1.6, 0.8), new T.MeshBasicMaterial({ map: plaqueTexture(R.i + 1, col) }));
  m.position.set(0, 4.45, R.z1 - 0.6);
  m.rotation.y = Math.PI;
  g.add(m);
  // 보스/상인 방은 문패 아래 작은 표식
  if (bossKind(R.i)) bx(g, mat(0xff2a2a, { emissive: 0xaa0000 }), 0, 4.0, R.z1 - 0.62, 0.9, 0.06, 0.03);
  else if (isMerchantRoom(R.i)) bx(g, mat(0xffd84a, { emissive: 0x886600 }), 0, 4.0, R.z1 - 0.62, 0.9, 0.06, 0.03);
});

// ---------- 구역 소개 문구 (처음 들어가는 구역마다 한 줄) ----------
const THEME_INTRO = {
  kitchen: '🍳 기름 냄새가 코를 찌르는 주방이에요. 불길을 조심하세요.',
  bathroom: '🛁 타일 위로 물방울이 떨어져요. 커튼 뒤가 수상해요.',
  ballroom: '💃 텅 빈 연회장에 왈츠의 잔향이 남아 있어요.',
  basement: '🕳️ 지하는 어둡고 습해요. 가스 냄새가 나요.',
  gallery: '🖼️ 초상화들의 시선이 따라와요.',
  chapel: '⛪ 조용한 예배당. 촛불이 흔들려요.',
  lab: '🧪 실험 기구가 어지러이 놓여 있어요. 독가스를 주의하세요.',
  attic: '📦 먼지 쌓인 다락방. 낡은 트렁크가 눈에 띄어요.',
  casino: '🎰 번쩍이는 네온 아래 기계들이 윙윙대요.',
  mirror: '🪞 거울의 방. 반사된 건 정말 당신일까요?',
  nursery: '🧸 아기방에는 오르골 소리가 날 것만 같아요.',
  library: '📚 책 냄새가 가득한 도서관이에요.',
  green: '🌿 유리 지붕 아래 온실. 수풀이 우거졌어요.',
  storage: '📦 통과 상자가 가득한 창고예요.',
  bedroom: '🛏️ 누군가 막 일어난 듯한 침실이에요.'
};
ENTER_HOOKS.push(function (i) {
  const R = rooms[i];
  if (!R || !THEME_INTRO[R.theme]) return;
  S.introSeen = S.introSeen || {};
  if (S.introSeen[R.theme]) return;
  S.introSeen[R.theme] = 1; persist();
  setTimeout(() => SBX.toast(THEME_INTRO[R.theme], '#e7e5e4'), 900);
});
/* ============================================================
   구역별 움직이는 소품: 초상화의 눈 / 거울 분신 / 수도꼭지 물방울 /
   룰렛 / 스테인드글라스 / 주방 김
   각 방의 R.anim 배열에 (dt, t) 함수를 넣고, 플레이어가 있는 방만 갱신한다.
   ============================================================ */
function addAnim(R, fn) { (R.anim = R.anim || []).push(fn); }

ROOM_HOOKS.push(function (R, g, B) {
  const i = R.i;
  if (bossKind(i)) return;
  switch (R.theme) {
    case 'gallery': addPortraits(R, g); break;
    case 'mirror': addDoppel(R, g); break;
    case 'bathroom': addFaucet(R, g); break;
    case 'casino': addRoulette(R, g); break;
    case 'chapel': addStained(R, g); break;
    case 'kitchen': addSteam(R, g); break;
  }
});

// ---------- 초상화: 눈동자가 플레이어를 따라온다 ----------
function addPortraits(R, g) {
  for (let k = 0; k < 4; k++) {
    const s = k % 2 ? 1 : -1, z = R.z0 + 3 + k * (RL - 6) / 3.2;
    const fx = s * (RW / 2 - 0.1);
    bx(g, mat(0x3a2412), fx, 2.6, z, 0.12, 1.9, 1.3);
    bx(g, mat([0x4a3a5a, 0x5a3a3a, 0x3a4a5a, 0x4a5a3a][k]), fx - s * 0.05, 2.6, z, 0.06, 1.6, 1.0);
    const eyes = [-0.2, 0.2].map(dz => {
      const e = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), new T.MeshBasicMaterial({ color: 0xf8f8f8 }));
      e.position.set(fx - s * 0.12, 2.95, z + dz); g.add(e);
      const p = new T.Mesh(new T.SphereGeometry(0.035, 6, 6), new T.MeshBasicMaterial({ color: 0x111111 }));
      p.position.set(fx - s * 0.18, 2.95, z + dz); g.add(p);
      return p;
    });
    addAnim(R, () => {
      const dz = Math.max(-1, Math.min(1, (P.z - z) / 6)) * 0.045;
      const dy = Math.max(-1, Math.min(1, (1.7 - 2.95) / 4)) * 0.03;
      eyes.forEach((p, n) => { p.position.z = z + (n ? 0.2 : -0.2) + dz; p.position.y = 2.95 + dy; });
    });
  }
}
// ---------- 거울의 방: 반대편 벽에 서 있는 분신 ----------
function addDoppel(R, g) {
  if (roomHash(R.i, 800) % 100 > 60) return;
  const d = new T.Group();
  const body = new T.Mesh(new T.BoxGeometry(0.7, 1.4, 0.4), new T.MeshBasicMaterial({ color: 0x0a0a14, transparent: true, opacity: 0.8 }));
  body.position.y = 0.9; d.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), new T.MeshBasicMaterial({ color: 0x0a0a14, transparent: true, opacity: 0.8 }));
  head.position.y = 1.9; d.add(head);
  [-0.1, 0.1].forEach(dx => { const e = new T.Mesh(new T.BoxGeometry(0.06, 0.04, 0.02), new T.MeshBasicMaterial({ color: 0xff4a4a })); e.position.set(dx, 1.95, 0.28); d.add(e); });
  g.add(d);
  addAnim(R, () => {
    d.position.set(-P.x * 0.9, 0, Math.min(R.z1 - 1, Math.max(R.z0 + 1, P.z + 4)));
    d.rotation.y = Math.PI;
    d.visible = !P.hide && Math.abs(P.z - d.position.z) < 12;
  });
}
// ---------- 욕실: 떨어지는 물방울 ----------
function addFaucet(R, g) {
  const s = roomHash(R.i, 801) % 2 ? 1 : -1, z = R.z0 + 5 + (roomHash(R.i, 802) % 100) / 100 * (RL - 10), x = s * (RW / 2 - 1.3);
  bx(g, mat(0xb8b8c0), x, 1.2, z, 0.1, 0.1, 0.5);
  const drop = new T.Mesh(new T.SphereGeometry(0.05, 6, 6), new T.MeshBasicMaterial({ color: 0x8ac8ff }));
  g.add(drop);
  let y = 1.15, vy = 0, wait = 0;
  addAnim(R, dt => {
    if (wait > 0) { wait -= dt; drop.visible = false; return; }
    drop.visible = true; vy += 9 * dt; y -= vy * dt;
    if (y <= 0.1) { y = 1.15; vy = 0; wait = 0.8 + Math.random() * 1.6; Snd.tone(1100 + Math.random() * 200, 0.04, 'sine', Math.abs(P.z - z) < 10 ? 0.025 : 0.005); }
    drop.position.set(x, y, z + 0.2);
  });
}
// ---------- 카지노: 돌아가는 룰렛 ----------
function addRoulette(R, g) {
  const x = (roomHash(R.i, 803) % 2 ? 1 : -1) * 2.2, z = R.z0 + 10 + roomHash(R.i, 804) % 5;
  cyl(g, mat(0x2a6a3a), x, 0.55, z, 1.1, 0.12);
  const wheel = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 0.05, 16), new T.MeshLambertMaterial({ color: 0x8a1a1a }));
  wheel.position.set(x, 0.65, z); g.add(wheel);
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * Math.PI * 2, s = new T.Mesh(new T.BoxGeometry(0.08, 0.06, 0.28), new T.MeshBasicMaterial({ color: k % 2 ? 0x111111 : 0xdddddd }));
    s.position.set(Math.cos(a) * 0.45, 0.04, Math.sin(a) * 0.45); s.rotation.y = -a; wheel.add(s);
  }
  R.boxes.push({ x0: x - 1.1, x1: x + 1.1, z0: z - 1.1, z1: z + 1.1 });
  addAnim(R, dt => { wheel.rotation.y += dt * 2.5; });
}
// ---------- 예배당: 스테인드글라스 빛무늬 ----------
function addStained(R, g) {
  const cols = [0xff4a4a, 0x4aff7a, 0x4a8aff, 0xffe04a];
  const lights = [];
  for (let k = 0; k < 4; k++) {
    const s = k % 2 ? 1 : -1, z = R.z0 + 4 + k * (RL - 8) / 3;
    const w = new T.Mesh(new T.PlaneGeometry(1.2, 2.4), new T.MeshBasicMaterial({ color: cols[k], transparent: true, opacity: 0.55, side: T.DoubleSide }));
    w.position.set(s * (RW / 2 - 0.05), 2.8, z); w.rotation.y = Math.PI / 2; g.add(w);
    const l = new T.PointLight(cols[k], 0.35, 6); l.position.set(s * (RW / 2 - 1), 2.4, z); g.add(l); lights.push(l);
  }
  addAnim(R, (dt, t) => { lights.forEach((l, k) => { l.intensity = 0.3 + Math.sin(t * 1.3 + k * 1.7) * 0.12; }); });
}
// ---------- 주방: 냄비에서 올라오는 김 ----------
function addSteam(R, g) {
  const sp = sideSpot(R, 3);
  solid(R, g, mat(0x5a5a62), sp.x, 0.5, sp.z, 1.2, 1, 1.2);
  cyl(g, mat(0x8a8a94), sp.x, 1.05, sp.z, 0.4, 0.4);
  const puffs = [];
  for (let k = 0; k < 4; k++) {
    const p = new T.Mesh(new T.SphereGeometry(0.16, 6, 6), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
    g.add(p); puffs.push({ m: p, t: k * 0.6 });
  }
  addAnim(R, dt => puffs.forEach(p => {
    p.t = (p.t + dt) % 2.4;
    p.m.position.set(sp.x + Math.sin(p.t * 3) * 0.12, 1.3 + p.t * 0.55, sp.z);
    p.m.material.opacity = 0.35 * (1 - p.t / 2.4); p.m.scale.setScalar(1 + p.t * 0.7);
  }));
}

let animClock = 0;
UPDATE_HOOKS.push(function (dt) {
  animClock += dt;
  [P.cur, P.cur + 1].forEach(ri => {
    const R = rooms[ri];
    if (R && R.anim) R.anim.forEach(f => f(dt, animClock));
  });
});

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
  if (window.SBXA && SBXA.god) return; // 관리자 무적 모드
  if (P.dead) return;
  if (lethalType && useCrucifix()) return;
  if (!lethalType && P.shield > 0) { P.shield--; emitFlash('#60a5fa'); SBX.toast('🛡️ 방패가 피해를 막았어요!', '#93c5fd'); refreshHud(); return; }
  n = Math.ceil(n * diff().dmg * (P.mods.sprint ? 1.25 : 1) * (1 - 0.15 * perkLv('thick')));
  P.hurtRoom++; P.sinceHurt = 0; if (window.FL_HIT) FL_HIT();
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
  if (room < 2 || P.mods.practice || isMerchantRoom(room) || eventTimer > 0 || ents.length || screech || THR.length) return;
  const base = Math.min(0.55, 0.15 + room * 0.006) * diff().evt * (P.mods.fast ? 1.5 : 1);
  if (Math.random() > base) return;
  const pool = [['rush', 5]];
  if (room >= 8) pool.push(['screech', 3]);
  if (room >= 12) pool.push(['ambush', 3]);
  if (room >= 18) pool.push(['seek', 3]);
  extraPool(room).forEach(x => pool.push(x));
  const total = pool.reduce((a, x) => a + x[1], 0);
  let r = Math.random() * total, pickT = 'rush';
  for (const [t, w] of pool) { r -= w; if (r <= 0) { pickT = t; break; } }
  eventType = pickT;
  codexSee(pickT);
  if (pickT === 'rush') { eventTimer = 4.5; flick = 4.5; SBX.banner('💡 불빛이 깜빡여요…<br><small style="font-size:16px">숨으세요! (옷장/침대 E)</small>', 3200); Snd.warn(); }
  else if (pickT === 'ambush') { eventTimer = 5; flick = 5; SBX.banner('💚 이상한 기운이…<br><small style="font-size:16px">여러 번 와요! 숨어 있으세요</small>', 3200); Snd.warn(); }
  else if (pickT === 'screech') { eventTimer = 3 + Math.random() * 3; }
  else if (pickT === 'seek') { eventTimer = 3; flick = 3; SBX.banner('👁️ 시선이 느껴져요…<br><small style="font-size:16px">앞으로 달리세요!</small>', 3000); Snd.warn(); }
  else if (EVT_START[pickT]) EVT_START[pickT]();
  if (perkLv('seer') && eventTimer > 0) eventTimer += 1.5;
}

function spawnRushLike(type) {
  const rush = type === 'rush';
  const g = entityBody(rush ? 0x111111 : 0x114422, !rush, rush ? 0xff3030 : 0x40ff80);
  g.position.set(0, 2.2, P.z - 55);
  scene.add(g);
  ents.push({ type, g, z: P.z - 55, dir: 1, passes: rush ? 1 : 3, speed: (rush ? 70 : 85) * diff().spd });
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
let figRoom = 49;
function spawnFigure() {
  const R = rooms[figRoom]; if (!R || figure) return;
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
  const R = rooms[figRoom];
  if (!R) { scene.remove(figure.g); figure = null; return; }
  const dx = P.x - figure.x, dz = P.z - figure.z, d = Math.hypot(dx, dz);
  const moving = Math.hypot(SBX.move().x, SBX.move().z) > 0.1;
  const noisy = moving && !P.crouch;
  if (!P.hide && P.cur === figRoom) {
    if (d < 2.4) figure.chase = true;
    else if (noisy && d < 10 * quietMul()) figure.chase = true;
    else if (d > 14) figure.chase = false;
  } else figure.chase = false;
  const lure = figureLure();
  if (lure === 'smoke') figure.chase = false;
  let tx, tz, sp;
  if (figure.chase) { tx = P.x; tz = P.z; sp = 5.2 * diff().spd; }
  else if (lure && lure.x !== undefined) { tx = lure.x; tz = lure.z; sp = 3.2; }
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
      else if (EVT_SPAWN[eventType]) EVT_SPAWN[eventType]();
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
      hurt(100, '😱 ' + entName(e.type) + '에게 당했어요!', e.type);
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
  updateThreats(dt);
}
function clearEntities() {
  clearThreats();
  ents.forEach(e => scene.remove(e.g)); ents.length = 0;
  if (screech) { scene.remove(screech.g); screech = null; }
  if (figure) { scene.remove(figure.g); figure = null; }
  eventTimer = -1; eventType = null; flick = 0;
}
/* ============================================================
   새 위협 8종: Halt / Haste / Dread / Glitch / Eyes / Snare / Jack / Timothy
   ============================================================ */
const THR = [];            // 활성 위협 목록 {g, upd(dt) -> true면 제거, end()}
function addThr(t) { THR.push(t); return t; }
function updateThreats(dt) {
  for (let i = THR.length - 1; i >= 0; i--) {
    let done = false;
    try { done = THR[i].upd(dt) === true; } catch (e) { console.log('thr', e); done = true; }
    if (done) { if (THR[i].end) { try { THR[i].end(); } catch (e) { /* 무시 */ } } if (THR[i].g) scene.remove(THR[i].g); THR.splice(i, 1); }
  }
}
function clearThreats() {
  THR.forEach(t => { if (t.end) { try { t.end(); } catch (e) { /* 무시 */ } } if (t.g) scene.remove(t.g); });
  THR.length = 0;
  P.haltT = 0; P.darkT = 0;
  const cv = $('cv'); if (cv) { cv.style.filter = ''; cv.style.transform = ''; }
}

// ---------- Halt: 멈춰! ----------
EVT_START.halt = function () {
  eventTimer = 3; flick = 0;
  SBX.banner('🔵 차가운 기운이…<br><small style="font-size:16px">곧 Halt가 와요!</small>', 2600); Snd.warn();
};
EVT_SPAWN.halt = function () {
  const g = new T.Group();
  const body = new T.Mesh(new T.CylinderGeometry(0.6, 1.0, 3.2, 10), new T.MeshBasicMaterial({ color: 0x3a7aff, transparent: true, opacity: 0.55 }));
  body.position.y = 1.6; g.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), new T.MeshBasicMaterial({ color: 0xbfe0ff }));
  head.position.y = 3.5; g.add(head);
  g.add(new T.PointLight(0x4a8aff, 2, 20));
  g.position.set(0, 0, P.z + 9);
  scene.add(g);
  P.haltT = 6; P.haltHit = false; P.haltAcc = 0;
  SBX.banner('⛔ 멈추세요!<br><small style="font-size:16px">움직이면 피해를 입어요 (숨어도 돼요)</small>', 2200);
  Snd.scare();
  flick = 6;
  addThr({
    g, t: 6,
    upd(dt) {
      this.t -= dt;
      g.position.z = P.z + 9; g.position.y = Math.sin(performance.now() / 300) * 0.2;
      g.rotation.y += dt * 1.5;
      if (this.t <= 0 || P.dead) {
        if (!P.dead && !P.haltHit) { S.haltPassed = (S.haltPassed | 0) + 1; gainGold(18 + Math.floor(P.cur * 0.3)); checkAch(); }
        P.haltT = 0; return true;
      }
      P.haltT = this.t;
      return false;
    }
  });
};
function haltCheck(mv, dt) {
  if (P.haltT <= 0 || P.dead) return;
  if (P.haltT > 5.5) return;                     // 0.5초는 반응 시간으로 봐줌
  if (mv.mag > 0.1) {
    P.haltAcc += dt;
    if (P.haltAcc >= 0.45) { P.haltAcc = 0; P.haltHit = true; P.killedBy = 'halt'; hurt(9, '⛔ Halt의 경고를 무시했어요!'); }
  } else P.haltAcc = Math.max(0, P.haltAcc - dt);
}

// ---------- Haste: 아주 빠른 Rush ----------
EVT_START.haste = function () {
  eventTimer = 3; flick = 3;
  SBX.banner('⚡ 공기가 찢어지는 소리…<br><small style="font-size:16px">Haste! 끝까지 숨어 있으세요</small>', 2800); Snd.warn();
};
EVT_SPAWN.haste = function () { spawnHaste(P.z - 70, 3); };
function spawnHaste(z, passes) {
  const g = entityBody(0xb89a00, false, 0xffe040);
  g.children[0].material = new T.MeshBasicMaterial({ color: 0x222000 });
  g.position.set(0, 2.2, z);
  scene.add(g);
  ents.push({ type: 'haste', g, z, dir: 1, passes: passes || 3, speed: 115 * diff().spd });
  Snd.rush();
}

// ---------- Dread: 어둠 덩어리 ----------
EVT_START.dread = function () {
  eventTimer = 3; flick = 3;
  SBX.banner('🌑 불빛이 하나둘 꺼져요…<br><small style="font-size:16px">라이터·조명탄을 준비하세요</small>', 2800); Snd.warn();
};
EVT_SPAWN.dread = function () {
  P.darkT = 18;
  const g = new T.Group();
  const core = new T.Mesh(new T.SphereGeometry(1.5, 14, 10), new T.MeshBasicMaterial({ color: 0x000000 }));
  g.add(core);
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * Math.PI * 2;
    const s = new T.Mesh(new T.SphereGeometry(0.5, 8, 6), new T.MeshBasicMaterial({ color: 0x120018 }));
    s.position.set(Math.cos(a) * 1.4, Math.sin(a * 2) * 0.6, Math.sin(a) * 1.4);
    g.add(s);
  }
  const eye = new T.MeshBasicMaterial({ color: 0xff2040 });
  [-0.5, 0.5].forEach(x => { const e = new T.Mesh(new T.SphereGeometry(0.2, 8, 8), eye); e.position.set(x, 0.3, -1.3); g.add(e); });
  const sx = (Math.random() < 0.5 ? -1 : 1) * 3;
  g.position.set(sx, 1.5, P.z + 15);
  scene.add(g);
  SBX.banner('🌑 Dread가 다가와요!', 1800); Snd.scare();
  addThr({
    g, x: sx, z: P.z + 15,
    upd(dt) {
      const dx = P.x - this.x, dz = P.z - this.z, d = Math.hypot(dx, dz) || 1;
      const lit = P.lightT > 0 || P.flareT > 0;
      if (lit && d < 10 && !P.hide) {
        S.dreadRepelled = (S.dreadRepelled | 0) + 1; P.darkT = 0;
        gainGold(30); SBX.banner('🔥 불빛에 Dread가 물러났어요!', 2000); checkAch();
        return true;
      }
      if (!P.hide) { this.x += dx / d * 2.7 * diff().spd * dt; this.z += dz / d * 2.7 * diff().spd * dt; }
      else { this.x += Math.sin(performance.now() / 700) * dt; }
      g.position.set(this.x, 1.5 + Math.sin(performance.now() / 400) * 0.2, this.z);
      g.rotation.y = Math.atan2(dx, dz) + Math.PI;
      if (!P.hide && !P.dead && d < 1.5) { P.killedBy = 'dread'; hurt(40, '🌑 어둠에 삼켜졌어요!', null); return true; }
      if (P.darkT <= 0 || P.dead) return true;
      return false;
    },
    end() { P.darkT = 0; }
  });
};

// ---------- Glitch: 가짜 경고 ----------
EVT_START.glitch = function () {
  eventTimer = 2; flick = 2;
  SBX.banner('📺 신호가 불안정해요…<br><small style="font-size:16px">무언가 이상해요</small>', 2000); Snd.warn();
};
EVT_SPAWN.glitch = function () {
  const cv = $('cv');
  const fakes = ['⚠️ Rush가 와요! 숨으세요!', '⚠️ Seek가 쫓아와요!', '⚠️ Ambush가 다가와요!', '⚠️ Figure가 뒤에 있어요!'];
  const fakeAt = [3 + Math.random() * 2, 7 + Math.random() * 2];
  let nextFake = 0, fakeSeen = -1, hidAfterFake = false;
  addThr({
    t: 12, pulse: 0,
    upd(dt) {
      this.t -= dt; this.pulse -= dt;
      if (this.pulse <= 0) {
        this.pulse = 0.08 + Math.random() * 0.12;
        const r = Math.random();
        cv.style.filter = r < 0.4 ? 'hue-rotate(' + Math.floor(Math.random() * 360) + 'deg) saturate(2)' : r < 0.6 ? 'invert(1)' : '';
        cv.style.transform = 'translate(' + ((Math.random() - 0.5) * 10) + 'px,' + ((Math.random() - 0.5) * 6) + 'px)';
      }
      if (nextFake < fakeAt.length && 12 - this.t >= fakeAt[nextFake]) {
        SBX.banner(pick(fakes) + '<br><small style="font-size:14px;opacity:.7">…정말일까요?</small>', 1600); Snd.warn();
        fakeSeen = 12 - this.t; nextFake++;
      }
      if (fakeSeen >= 0 && P.hide && 12 - this.t - fakeSeen < 4) hidAfterFake = true;
      if (this.t <= 0 || P.dead) {
        if (!P.dead && !hidAfterFake) { gainGold(25); SBX.toast('📺 Glitch에 속지 않았어요!', '#86efac'); }
        return true;
      }
      return false;
    },
    end() { cv.style.filter = ''; cv.style.transform = ''; }
  });
};

// ---------- Eyes: 벽의 눈 ----------
function addEyes(R, g) {
  const side = rnd() < 0.5 ? -1 : 1, z = R.z0 + 6 + rnd() * 12;
  const grp = new T.Group();
  const white = new T.Mesh(new T.SphereGeometry(1.1, 14, 10), new T.MeshBasicMaterial({ color: 0xf0e8e8 }));
  white.scale.set(0.35, 1, 1.5); grp.add(white);
  const iris = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), new T.MeshBasicMaterial({ color: 0x300000 }));
  iris.position.set(-side * 0.32, 0, 0); grp.add(iris);
  grp.position.set(side * (RW / 2 - 0.3), 2.6, z);
  g.add(grp);
  R.eye = { x: side * (RW / 2 - 0.3), y: 2.6, z, iris, white, t: 0 };
}
function updateEyes(dt) {
  const R = rooms[P.cur];
  if (!R || !R.eye || P.dead) return;
  const e = R.eye;
  const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || 1;
  if (d < 20) codexSee('eyes');
  const fx = -Math.sin(SBX.yaw), fz = -Math.cos(SBX.yaw);
  const dp = (dx * fx + dz * fz) / d;
  const looking = !P.hide && d < 18 && dp > 0.78;
  e.iris.material.color.setHex(looking ? 0xff2020 : 0x300000);
  if (looking) {
    P.eyeSeen = true; P.eyeRoom = P.cur;
    e.t += dt;
    if (e.t >= 0.6) { e.t = 0; P.killedBy = 'eyes'; hurt(5, '🔴 Eyes를 너무 오래 쳐다봤어요!'); }
  } else e.t = Math.max(0, e.t - dt * 2);
}
UPDATE_HOOKS.push(updateEyes);
ENTER_HOOKS.push(function (i) {
  if (rooms[i] && rooms[i].eye) { P.eyeSeen = false; P.eyeRoom = i; }
});

// ---------- Snare: 바닥 덫 ----------
function addSnares(R, g) {
  const n = 2 + Math.floor(rnd() * 3);
  R.snares = [];
  for (let k = 0; k < n; k++) {
    const x = rand(-3.2, 3.2), z = R.z0 + 4 + rnd() * (RL - 8);
    const m = bx(g, mat(0x5a2020), x, 0.05, z, 1.3, 0.04, 1.3);
    for (let s = 0; s < 4; s++) bx(g, mat(0x888888), x + (s % 2 ? 0.35 : -0.35), 0.1, z + (s < 2 ? 0.35 : -0.35), 0.1, 0.1, 0.1);
    R.snares.push({ x, z, m, used: false });
  }
}
function updateSnares() {
  if (P.dead || P.hide) return;
  const R = rooms[P.cur];
  if (!R || !R.snares) return;
  R.snares.forEach(s => {
    if (s.used) return;
    if (Math.hypot(s.x - P.x, s.z - P.z) < 0.85) {
      s.used = true; s.m.material = mat(0x201010);
      P.slowT = 4; P.noSnare = 0; P.killedBy = 'snare';
      codexSee('snare');
      SBX.toast('🪤 덫을 밟았어요!', '#f87171'); Snd.hurt();
      hurt(14, '🪤 Snare에 걸렸어요!');
    }
  });
}
UPDATE_HOOKS.push(updateSnares);

// ---------- Jack: 옷장 속 깜짝 ----------
function jackCheck(o) {
  if (P.cur < 10 || Math.random() > 0.12) return false;
  codexSee('jack');
  P.killedBy = 'jack';
  P.x = o.x - o.side * 1.9; P.z = o.z;
  SBX.banner('🃏 Jack이 튀어나왔어요!', 1500); Snd.scare();
  emitFlash('#ffffff');
  hurt(16, '🃏 Jack에게 놀라 쓰러졌어요!');
  return true;
}

// ---------- Timothy: 서랍 속 거미 ----------
function spiderCheck(o) {
  if (P.cur < 15 || Math.random() > 0.08) return false;
  codexSee('timothy');
  P.killedBy = 'timothy';
  SBX.banner('🕷️ Timothy가 물었어요!<br><small style="font-size:15px">독! 해독제나 사과가 필요해요</small>', 2200);
  Snd.scare();
  P.poisonT = 8; P.poisonAcc = 0;
  hurt(8, '🕷️ Timothy에게 물렸어요!');
  return true;
}
/* ============================================================
   보스 방: 25번째 교도관 / 75번째 쌍둥이 / 100번째 문지기
   (50번째 Figure는 03_entities.js)
   ============================================================ */

// ---------- 방 생성 시 보스 소품 ----------
function buildBossProps(R, g, B) {
  const kind = bossKind(R.i);
  if (kind === 'warden') {
    R.cover = [];
    [[-1, 8], [1, 12.5], [-1, 17]].forEach(([s, dz]) => {
      const x = s * 2.9, z = R.z0 + dz;
      solid(R, g, mat(0x6a5230), x, 0.9, z, 1.8, 1.8, 1.8);
      bx(g, mat(0x3a2a14), x, 0.9, z - 0.91, 1.82, 0.12, 0.02);
      bx(g, mat(0x3a2a14), x, 1.4, z - 0.91, 1.82, 0.12, 0.02);
      R.cover.push({ x, z });
    });
    // 감옥 창살 장식
    for (let k = 0; k < 5; k++) bx(g, mat(0x2a2a2e), -RW / 2 + 0.2, 1.8, R.z0 + 4 + k * 4, 0.1, 2.6, 0.12);
  } else if (kind === 'twin') {
    addStatue(R, g, -5.2, R.z0 + 6, 0xdfe6f4);
    addStatue(R, g, 5.2, R.z0 + 6, 0xf4dfe0);
    addStatue(R, g, -5.2, R.z0 + 18, 0xdfe6f4);
    addStatue(R, g, 5.2, R.z0 + 18, 0xf4dfe0);
  } else if (kind === 'gate') {
    R.sealsLit = 0;
    [[-4, 7], [0, 12.5], [4, 18]].forEach(([x, dz], idx) => {
      const z = R.z0 + dz;
      cyl(g, mat(0x5a5a6a), x, 0.5, z, 0.8, 1);
      R.boxes.push({ x0: x - 0.8, x1: x + 0.8, z0: z - 0.8, z1: z + 0.8 });
      const gem = bx(g, mat(0x443a55), x, 1.3, z, 0.45, 0.45, 0.45);
      gem.rotation.y = Math.PI / 4;
      R.inter.push({ type: 'seal', x, z, m: gem, used: false, r: 2.6, room: R.i, idx });
    });
    // 문지기 동상 (장식)
    const gx = 0, gz = R.z1 - 2.2;
    solid(R, g, mat(0x2a2a36), gx - 2.2, 2.2, gz, 1.2, 4.4, 1.2);
    solid(R, g, mat(0x2a2a36), gx + 2.2, 2.2, gz, 1.2, 4.4, 1.2);
    bx(g, mat(0xffcc30, { emissive: 0x886600 }), gx - 2.2, 4.1, gz - 0.62, 0.5, 0.2, 0.05);
    bx(g, mat(0xffcc30, { emissive: 0x886600 }), gx + 2.2, 4.1, gz - 0.62, 0.5, 0.2, 0.05);
  }
}

// ---------- 교도관 ----------
function spawnWarden(i) {
  const R = rooms[i];
  if (!R) return;
  const g = new T.Group();
  const coat = new T.MeshLambertMaterial({ color: 0x1a2a5a });
  const body = new T.Mesh(new T.BoxGeometry(1.2, 2.2, 0.8), coat); body.position.y = 1.4; g.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), new T.MeshLambertMaterial({ color: 0xd8b898 })); head.position.y = 2.85; g.add(head);
  const cap = new T.Mesh(new T.BoxGeometry(0.95, 0.25, 0.95), new T.MeshLambertMaterial({ color: 0x0a0a1a })); cap.position.y = 3.2; g.add(cap);
  const beam = new T.Mesh(new T.ConeGeometry(4.2, 14, 14, 1, true), new T.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0.13, side: T.DoubleSide, depthWrite: false }));
  beam.rotation.x = -Math.PI / 2; beam.position.set(0, 1.9, 7.2); g.add(beam);
  const lamp = new T.PointLight(0xfff0b0, 1.2, 16); lamp.position.set(0, 2, 1.2); g.add(lamp);
  const wp = [[-3, 5], [3, 9], [-3, 14], [3, 19], [0, 11]].map(a => ({ x: a[0], z: R.z0 + a[1] }));
  g.position.set(wp[0].x, 0, wp[0].z);
  scene.add(g);
  SBX.banner('👮 교도관의 방…<br><small style="font-size:16px">손전등 빛에 들키면 쫓아와요! 상자 뒤에서 웅크리세요</small>', 3600);
  const W = { mode: 'patrol', t: 0, x: wp[0].x, z: wp[0].z, face: 0, wi: 1, lost: 0, grace: 3 };
  addThr({
    g,
    upd(dt) {
      if (P.dead) return false;
      if (P.cur !== i) { return P.cur > i + 1 || P.cur < i - 1; }
      W.grace -= dt;
      const dx = P.x - W.x, dz = P.z - W.z, d = Math.hypot(dx, dz) || 1;
      // 시야 판정
      const fx = Math.sin(W.face), fz = Math.cos(W.face);
      const cosA = (dx * fx + dz * fz) / d;
      const range = P.crouch ? 6.5 : 15;
      let covered = false;
      if (P.crouch && R.cover) R.cover.forEach(c => {
        if (Math.hypot(c.x - P.x, c.z - P.z) < 1.9 && Math.hypot(c.x - W.x, c.z - W.z) < d) covered = true;
      });
      const sees = !P.hide && !covered && d < range && cosA > 0.78 && W.grace <= 0;
      if (W.mode === 'patrol') {
        const tgt = wp[W.wi];
        const tx = tgt.x - W.x, tz = tgt.z - W.z, td = Math.hypot(tx, tz) || 1;
        W.face = Math.atan2(tx, tz);
        W.x += tx / td * 2.3 * diff().spd * dt; W.z += tz / td * 2.3 * diff().spd * dt;
        if (td < 0.6) W.wi = (W.wi + 1) % wp.length;
        if (sees) {
          W.mode = 'chase'; W.t = 4; W.lost = 0;
          SBX.banner('🚨 들켰어요!<br><small style="font-size:16px">숨거나 따돌리세요!</small>', 1600); Snd.scare();
        }
      } else if (W.mode === 'chase') {
        W.t -= dt;
        W.face = Math.atan2(dx, dz);
        W.x += dx / d * 4.7 * diff().spd * dt; W.z += dz / d * 4.7 * diff().spd * dt;
        if (P.hide || covered) { W.lost += dt; } else W.lost = Math.max(0, W.lost - dt);
        if (W.lost > 1.3 || (W.t <= 0 && d > 14)) {
          W.mode = 'patrol'; W.wi = (W.wi + 1) % wp.length;
          SBX.toast('👮 교도관이 놓쳤어요', '#86efac');
        } else if (d < 1.6 && !P.hide) {
          P.killedBy = 'warden';
          hurt(55, '👮 교도관에게 붙잡혔어요!');
          W.mode = 'stun'; W.t = 3;
        }
      } else if (W.mode === 'stun') {
        W.t -= dt;
        if (W.t <= 0) { W.mode = 'patrol'; const c = wp[(W.wi + 2) % wp.length]; W.x = c.x; W.z = c.z; }
      }
      W.x = Math.max(-RW / 2 + 1, Math.min(RW / 2 - 1, W.x));
      W.z = Math.max(R.z0 + 1, Math.min(R.z1 - 1, W.z));
      g.position.set(W.x, 0, W.z);
      g.rotation.y = W.face;
      beam.material.opacity = W.mode === 'chase' ? 0.26 : 0.13;
      return false;
    }
  });
}

// ---------- 쌍둥이 ----------
function twinBody(color, light) {
  const g = new T.Group();
  const robe = new T.Mesh(new T.CylinderGeometry(0.5, 1.1, 3.4, 10), new T.MeshLambertMaterial({ color }));
  robe.position.y = 1.7; g.add(robe);
  const head = new T.Mesh(new T.SphereGeometry(0.5, 10, 8), new T.MeshBasicMaterial({ color: 0xf0e8e0 })); head.position.y = 3.7; g.add(head);
  const eye = new T.MeshBasicMaterial({ color: light });
  [-0.2, 0.2].forEach(x => { const e = new T.Mesh(new T.SphereGeometry(0.09, 6, 6), eye); e.position.set(x, 3.75, 0.45); g.add(e); });
  g.add(new T.PointLight(light, 1.4, 14));
  return g;
}
function spawnTwins(i) {
  const R = rooms[i];
  if (!R) return;
  SBX.banner('👥 쌍둥이의 방…<br><small style="font-size:16px">푸른 쌍둥이는 소리에, 붉은 쌍둥이는 정지에 반응해요</small>', 4000);
  const mk = (color, light, sx, kind) => {
    const g = twinBody(color, light);
    const s = { x: sx, z: R.z0 + 8 + (kind === 'ear' ? 0 : 8), mode: 'patrol', still: 0, quiet: 0, stun: 0, grace: 3.5, tgt: { x: -sx, z: R.z0 + 12 } };
    g.position.set(s.x, 0, s.z);
    scene.add(g);
    addThr({
      g,
      upd(dt) {
        if (P.dead) return false;
        if (P.cur !== i) return P.cur > i + 1 || P.cur < i - 1;
        s.grace -= dt;
        const mv = SBX.move();
        const moving = Math.hypot(mv.x, mv.z) > 0.1;
        const dx = P.x - s.x, dz = P.z - s.z, d = Math.hypot(dx, dz) || 1;
        if (kind === 'ear') {
          const noisy = moving && !P.crouch && !P.hide;
          if (s.mode === 'patrol' && s.grace <= 0 && ((noisy && d < 13 * quietMul()) || (!P.hide && d < 2.4))) { s.mode = 'chase'; s.quiet = 0; Snd.scare(); }
          if (s.mode === 'chase') { if (noisy) s.quiet = 0; else s.quiet += dt; if (s.quiet > 2 || d > 20) s.mode = 'patrol'; }
        } else {
          if (!moving && !P.hide && d < 11) s.still += dt; else s.still = Math.max(0, s.still - dt * 2);
          if (s.mode === 'patrol' && s.grace <= 0 && (s.still > 1.6 || (!P.hide && d < 2.4))) { s.mode = 'chase'; Snd.scare(); }
          if (s.mode === 'chase') { if (moving || P.hide) s.quiet += dt; else s.quiet = 0; if (s.quiet > 1.4 || d > 20) { s.mode = 'patrol'; s.still = 0; s.quiet = 0; } }
        }
        let tx, tz, sp;
        if (s.stun > 0) { s.stun -= dt; tx = s.x; tz = s.z; sp = 0; }
        else if (s.mode === 'chase') { tx = P.x; tz = P.z; sp = (kind === 'ear' ? 4.5 : 4.8) * diff().spd; }
        else {
          tx = s.tgt.x; tz = s.tgt.z; sp = 2.2;
          if (Math.hypot(tx - s.x, tz - s.z) < 1) s.tgt = { x: rand(-4.5, 4.5), z: R.z0 + 3 + Math.random() * (RL - 6) };
        }
        const ddx = tx - s.x, ddz = tz - s.z, dd = Math.hypot(ddx, ddz) || 1;
        s.x += ddx / dd * sp * dt; s.z += ddz / dd * sp * dt;
        g.position.set(s.x, 0, s.z); g.rotation.y = Math.atan2(ddx, ddz);
        if (!P.hide && s.stun <= 0 && d < 1.7 && s.grace <= 0) {
          P.killedBy = 'twin'; s.stun = 2.5; s.mode = 'patrol';
          hurt(45, '👥 쌍둥이에게 붙잡혔어요!');
        }
        return false;
      }
    });
  };
  mk(0x2a4aa0, 0x4a8aff, -3.5, 'ear');
  mk(0xa02a2a, 0xff4a4a, 3.5, 'still');
}

// ---------- 문지기 ----------
function startGate(i) {
  P.sealWave = 0;
  SBX.banner('🗿 문지기의 방…<br><small style="font-size:16px">인장 3개를 깨우면 문이 열려요! 깨울 때마다 파도가 와요</small>', 4200);
}
INTER_EXT.seal = function (o) {
  if (o.used) return;
  const R = rooms[o.room];
  o.used = true;
  o.m.material = mat(0x6affd0, { emissive: 0x20aa80 });
  R.sealsLit = (R.sealsLit | 0) + 1;
  Snd.door();
  const n = R.sealsLit;
  if (n >= 3) {
    P.key = true; refreshHud();
    SBX.banner('🗿 인장 3/3<br><small style="font-size:16px">마지막 파도가 와요! 그 뒤 문이 열려요</small>', 2400);
  } else SBX.banner('🗿 인장 ' + n + '/3<br><small style="font-size:16px">파도가 몰려와요! 숨으세요!</small>', 2200);
  flick = 3.2;
  addThr({
    t: 3.2,
    upd(dt) {
      this.t -= dt;
      if (this.t <= 0) { spawnHaste(P.z - 75, Math.min(3, n)); return true; }
      return false;
    }
  });
};
PROMPT_EXT.seal = '🗿 E: 인장 깨우기';
/* ============================================================
   Seek 추격 구간 장애물: 떨어지는 샹들리에 / 넘어진 가구 벽
   ============================================================ */
const HAZ = { t: 0, list: [] };
function seekActive() { return ents.some(e => e.type === 'seek'); }

function spawnChandelierDrop() {
  const x = rand(-2.6, 2.6), z = P.z + rand(12, 18);
  const sh = new T.Mesh(new T.CircleGeometry(1.3, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 }));
  sh.rotation.x = -Math.PI / 2; sh.position.set(x, 0.07, z);
  scene.add(sh);
  const ch = new T.Group();
  const metal = new T.MeshLambertMaterial({ color: 0xc9a14a });
  const ring = new T.Mesh(new T.CylinderGeometry(1, 1, 0.14, 14), metal); ch.add(ring);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const c = new T.Mesh(new T.BoxGeometry(0.1, 0.35, 0.1), new T.MeshBasicMaterial({ color: 0xffe9a0 })); c.position.set(Math.cos(a) * 0.9, 0.25, Math.sin(a) * 0.9); ch.add(c); }
  ch.position.set(x, RH - 0.3, z);
  scene.add(ch);
  HAZ.list.push({ kind: 'chand', sh, ch, x, z, t: 1.5, fell: false });
  Snd.warn();
}
function spawnBarrier() {
  const ri = Math.floor((P.z + 14) / RL), R = rooms[ri];
  if (!R) return;
  const side = Math.random() < 0.5 ? -1 : 1, z = P.z + rand(12, 16);
  const w = 3.2, cx = side * (RW / 2 - 0.2 - w / 2 - 1.1);          // 한쪽 3.2m만 막힘 → 반대쪽으로 피하기
  const g = new T.Group();
  const m = new T.Mesh(new T.BoxGeometry(w, 2.2, 1.2), new T.MeshLambertMaterial({ color: 0x5a3a1a }));
  m.position.set(cx, 1.1, z); g.add(m);
  const drw = new T.Mesh(new T.BoxGeometry(w - 0.2, 0.3, 0.1), new T.MeshLambertMaterial({ color: 0x2a1a0a }));
  drw.position.set(cx, 1.5, z - 0.62); g.add(drw);
  scene.add(g);
  const box = { x0: cx - w / 2, x1: cx + w / 2, z0: z - 0.6, z1: z + 0.6 };
  R.boxes.push(box); rebuildLists();
  HAZ.list.push({ kind: 'barrier', g, box, ri, t: 9 });
}
function removeHaz(h) {
  if (h.kind === 'chand') { scene.remove(h.sh); scene.remove(h.ch); }
  else {
    scene.remove(h.g);
    const R = rooms[h.ri];
    if (R) { const k = R.boxes.indexOf(h.box); if (k >= 0) R.boxes.splice(k, 1); rebuildLists(); }
  }
}
function updateHazards(dt) {
  if (!seekActive() || P.dead) {
    if (HAZ.list.length && !seekActive()) { HAZ.list.forEach(removeHaz); HAZ.list.length = 0; }
    HAZ.t = 1.5;
    return;
  }
  HAZ.t -= dt;
  if (HAZ.t <= 0) {
    HAZ.t = rand(2.2, 3.4) / Math.max(0.7, diff().evt);
    if (P.cur >= 22) { if (Math.random() < 0.6) spawnChandelierDrop(); else spawnBarrier(); }
    else spawnChandelierDrop();
  }
  for (let i = HAZ.list.length - 1; i >= 0; i--) {
    const h = HAZ.list[i];
    h.t -= dt;
    if (h.kind === 'chand') {
      h.sh.material.opacity = 0.25 + Math.sin(performance.now() / 70) * 0.15 + (h.fell ? 0 : (1.5 - h.t) * 0.15);
      if (!h.fell && h.t <= 0) { h.fell = true; h.t = 2.0; h.vy = 0; }
      if (h.fell && h.ch.position.y > 0.25) {
        h.vy = (h.vy || 0) + 30 * dt; h.ch.position.y = Math.max(0.2, h.ch.position.y - h.vy * dt);
        if (h.ch.position.y <= 0.25 && !h.hit) {
          h.hit = true; Snd.tone(70, 0.4, 'sawtooth', 0.12, -30); emitFlash('#ffffff');
          if (!P.dead && !P.hide && Math.hypot(P.x - h.x, P.z - h.z) < 1.5) { P.killedBy = 'seek'; hurt(22, '💥 떨어진 샹들리에에 맞았어요!'); }
        }
      }
      if (h.fell && h.t <= 0) { removeHaz(h); HAZ.list.splice(i, 1); }
    } else if (h.t <= 0) { removeHaz(h); HAZ.list.splice(i, 1); }
  }
}
UPDATE_HOOKS.push(updateHazards);
START_HOOKS.push(function () { HAZ.list.forEach(removeHaz); HAZ.list.length = 0; HAZ.t = 2; });
/* ============================================================
   위협 3종 추가: Mimic(상자) / Surge(전기 바닥) / Wraith(유령)
   ============================================================ */

// ---------- Mimic ----------
function mimicCheck(o) {
  if (P.cur < 30) return false;
  const k = roomHash(o.room, 60 + Math.floor(o.x * 3 + o.z)) % 100;
  if (k >= 13) return false;
  codexSee('mimic');
  o.m.material = mat(0x8a1a1a, { emissive: 0x440000 });
  P.killedBy = 'mimic'; P.slowT = 3;
  SBX.banner('📦 Mimic이었어요!<br><small style="font-size:15px">상자가 물었어요!</small>', 1800);
  Snd.scare(); emitFlash('#ff0000');
  hurt(28, '📦 Mimic에게 물렸어요!');
  return true;
}

// ---------- Surge ----------
EVT_START.surge = function () {
  eventTimer = 2.5; flick = 2.5;
  SBX.banner('⚡ 바닥이 웅웅거려요…<br><small style="font-size:16px">전기 띠가 흘러요! 꺼진 순간에 건너세요</small>', 2600); Snd.warn();
};
EVT_SPAWN.surge = function () {
  const bands = [];
  const g = new T.Group();
  [9, 15, 21].forEach((dz, k) => {
    const m = new T.Mesh(new T.BoxGeometry(RW - 1, 0.08, 1.8), new T.MeshBasicMaterial({ color: 0x223344, transparent: true, opacity: 0.55 }));
    m.position.set(0, 0.07, P.z + dz);
    g.add(m);
    bands.push({ m, z: P.z + dz, phase: k * 1.1, state: 'off', hit: false });
  });
  scene.add(g);
  let life = 16, crossed = 0, hurtOnce = false;
  SBX.banner('⚡ Surge!', 1200);
  addThr({
    g,
    upd(dt) {
      life -= dt;
      bands.forEach(b => {
        b.phase += dt;
        const c = b.phase % 3.4;
        const st = c < 2 ? 'off' : c < 2.8 ? 'warn' : 'on';
        if (st !== b.state) { b.state = st; b.hit = st === 'on' ? false : b.hit; if (st === 'on') Snd.tone(900, 0.2, 'sawtooth', 0.05, -500); }
        b.m.material.color.setHex(st === 'off' ? 0x223344 : st === 'warn' ? 0xffd040 : 0x9ad8ff);
        b.m.material.opacity = st === 'on' ? 0.95 : st === 'warn' ? 0.7 : 0.45;
        if (st === 'on' && !b.hit && !P.dead && Math.abs(P.z - b.z) < 1.1) {
          b.hit = true; hurtOnce = true; P.killedBy = 'surge';
          hurt(18, '⚡ Surge에 감전됐어요!');
        }
        if (P.z > b.z + 1.2 && !b.passed) { b.passed = true; crossed++; }
      });
      if (life <= 0 || P.dead || P.z > bands[2].z + 6) {
        if (!P.dead && crossed >= 3 && !hurtOnce) { S.surgeOk = (S.surgeOk | 0) + 1; gainGold(30); checkAch(); SBX.toast('⚡ 무사히 건넜어요!', '#86efac'); }
        return true;
      }
      return false;
    }
  });
};

// ---------- Wraith ----------
EVT_START.wraith = function () {
  eventTimer = 3; flick = 3;
  SBX.banner('🌫️ 등 뒤가 서늘해요…<br><small style="font-size:16px">Wraith! 뒤를 돌아 계속 쳐다보세요</small>', 2800); Snd.warn();
};
EVT_SPAWN.wraith = function () {
  const g = new T.Group();
  const robe = new T.Mesh(new T.ConeGeometry(1.1, 3.4, 12), new T.MeshBasicMaterial({ color: 0xaad8ff, transparent: true, opacity: 0.5 }));
  robe.position.y = 1.7; g.add(robe);
  const face = new T.Mesh(new T.SphereGeometry(0.5, 10, 8), new T.MeshBasicMaterial({ color: 0xeef8ff, transparent: true, opacity: 0.8 }));
  face.position.y = 3.3; g.add(face);
  const eyeM = new T.MeshBasicMaterial({ color: 0x000000 });
  [-0.18, 0.18].forEach(x => { const e = new T.Mesh(new T.SphereGeometry(0.08, 6, 6), eyeM); e.position.set(x, 3.35, 0.45); g.add(e); });
  g.add(new T.PointLight(0x88ccff, 1.2, 12));
  const side = Math.random() < 0.5 ? -1 : 1;
  let x = side * (RW / 2 + 1), z = P.z - 12;
  g.position.set(x, 0, z);
  scene.add(g);
  SBX.banner('👻 Wraith가 나타났어요!', 1600); Snd.scare();
  let life = 26, frozen = false;
  addThr({
    g,
    upd(dt) {
      life -= dt;
      const dx = P.x - x, dz = P.z - z, d = Math.hypot(dx, dz) || 1;
      const fx = -Math.sin(SBX.yaw), fz = -Math.cos(SBX.yaw);
      const looking = ((-dx) * fx + (-dz) * fz) / d > 0.55 && !P.hide;
      frozen = looking;
      if (!frozen || P.hide) {
        const sp = (P.hide ? 1.2 : 3.1) * diff().spd;
        x += dx / d * sp * dt; z += dz / d * sp * dt;
      }
      g.position.set(x, Math.sin(performance.now() / 250) * 0.15, z);
      g.rotation.y = Math.atan2(dx, dz);
      robe.material.opacity = frozen ? 0.85 : 0.4;
      if (!P.hide && !P.dead && d < 1.4) { P.killedBy = 'wraith'; hurt(32, '👻 Wraith에게 닿았어요!'); life = 0; return true; }
      if (P.lightT > 0 && d < 7) { gainGold(20); SBX.toast('🔥 불빛에 Wraith가 흩어졌어요!', '#86efac'); S.wraithOk = (S.wraithOk | 0) + 1; checkAch(); return true; }
      if (life <= 0 || P.dead) {
        if (!P.dead) { S.wraithOk = (S.wraithOk | 0) + 1; checkAch(); SBX.toast('👻 Wraith가 사라졌어요', '#86efac'); }
        return true;
      }
      return false;
    }
  });
};
/* ============================================================
   분위기 연출(해롭지 않은 것들): 먼지 입자 / 번개 / 삐걱 소리 /
   먼 발소리 / 속삭임 / 복도 끝 그림자 / 거짓 깜빡임
   ============================================================ */
const AMBI = { t: 20, dust: null, shadow: null, shT: 0, steps: 0, stepT: 0 };

function buildDust() {
  const n = 160, pos = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) { pos[k * 3] = (Math.random() - 0.5) * 12; pos[k * 3 + 1] = Math.random() * 4.5; pos[k * 3 + 2] = (Math.random() - 0.5) * 30; }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  AMBI.dust = new T.Points(geo, new T.PointsMaterial({ color: 0xffe8c0, size: 0.06, transparent: true, opacity: 0.45, depthWrite: false }));
  AMBI.dust.frustumCulled = false;
  scene.add(AMBI.dust);
}
function updateDust(dt) {
  if (!AMBI.dust) buildDust();
  const p = AMBI.dust.geometry.attributes.position;
  for (let k = 0; k < p.count; k++) {
    let y = p.getY(k) - dt * 0.06 - Math.sin(performance.now() / 2000 + k) * dt * 0.05;
    if (y < 0) y += 4.5;
    p.setY(k, y);
  }
  p.needsUpdate = true;
  AMBI.dust.position.set(P.x * 0.5, 0, P.z);
}

const AMBI_EVENTS = [
  function thunder() {
    emitFlash('#cfe0ff');
    Snd.tone(55, 1.4, 'sawtooth', 0.12, -20);
    setTimeout(() => Snd.tone(48, 1, 'sawtooth', 0.08, -14), 420);
  },
  function creak() { Snd.creak(); setTimeout(() => Snd.creak(), 700); },
  function farSteps() { AMBI.steps = 6 + Math.floor(Math.random() * 4); AMBI.stepT = 0; },
  function whisper() {
    const w = ['…이쪽이야…', '…돌아가…', '…들켰어…', '…거기 있니…', '…조용히…', '…더 깊이…'];
    SBX.toast('👂 ' + pick(w), '#a78bfa');
    Snd.tone(420, 0.5, 'sine', 0.025, -200);
  },
  function shadow() { showShadow(); },
  function falseFlicker() {
    if (eventTimer > 0 || ents.length || THR.length) return;
    flick = 1.6;
    Snd.warn();
  },
  function knock() {
    [0, 280, 560].forEach(t => setTimeout(() => Snd.tone(150, 0.08, 'square', 0.1, -60), t));
  }
];
function showShadow() {
  if (AMBI.shadow) { scene.remove(AMBI.shadow); AMBI.shadow = null; }
  const g = new T.Group();
  const body = new T.Mesh(new T.CylinderGeometry(0.4, 0.55, 3, 8), new T.MeshBasicMaterial({ color: 0x000000 }));
  body.position.y = 1.5; g.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.4, 8, 8), new T.MeshBasicMaterial({ color: 0x000000 }));
  head.position.y = 3.3; g.add(head);
  g.position.set(rand(-2, 2), 0, P.z + 22);
  scene.add(g);
  AMBI.shadow = g; AMBI.shT = 2.2;
}
function updateAmbient(dt) {
  if (P.dead || P.mods.practice) { return; }
  updateDust(dt);
  if (AMBI.shadow) {
    AMBI.shT -= dt;
    AMBI.shadow.position.z += dt * 0.5;
    if (AMBI.shT <= 0) { scene.remove(AMBI.shadow); AMBI.shadow = null; }
  }
  if (AMBI.steps > 0) {
    AMBI.stepT -= dt;
    if (AMBI.stepT <= 0) { AMBI.stepT = 0.5; AMBI.steps--; Snd.tone(75, 0.07, 'triangle', 0.02 + AMBI.steps * 0.004); }
  }
  AMBI.t -= dt;
  if (AMBI.t <= 0) {
    AMBI.t = 28 + Math.random() * 40;
    if (P.cur >= 3 && !P.hide) pick(AMBI_EVENTS)();
  }
}
UPDATE_HOOKS.push(updateAmbient);
START_HOOKS.push(function () {
  AMBI.t = 25; AMBI.steps = 0;
  if (AMBI.shadow) { scene.remove(AMBI.shadow); AMBI.shadow = null; }
});
/* ============================================================
   새 이벤트: 정전 / 지진 / 저주받은 동전 / 폭풍우
   ============================================================ */
const AMB2 = { t: 40, blackoutT: 0, quakeT: 0, quakeAmp: 0, storm: 0 };

UPDATE_HOOKS.push(function (dt) {
  if (P.dead || P.mods.practice) return;
  const diffMul = diff().evt || 1;
  AMB2.t -= dt;
  if (AMB2.t <= 0) {
    AMB2.t = rand(55, 110) / diffMul;
    if (P.cur >= 14 && !P.hide && !bossKind(P.cur) && !(THR && THR.length)) {
      const r = Math.random();
      if (r < 0.4) startBlackout();
      else if (r < 0.75 && P.cur >= 20) startQuake();
      else if (P.cur >= 10) startStorm();
    }
  }
  // 정전
  if (AMB2.blackoutT > 0) {
    AMB2.blackoutT -= dt;
    P.darkT = Math.max(P.darkT, 0.5);
    if (AMB2.blackoutT <= 0) { SBX.toast('💡 전기가 돌아왔어요', '#fde68a'); Snd.tone(520, 0.2, 'sine', 0.06); }
  }
  // 지진
  if (AMB2.quakeT > 0) {
    AMB2.quakeT -= dt;
    AMB2.quakeAmp = Math.min(1, AMB2.quakeT) * 0.12;
    if (Math.random() < dt * 2) Snd.tone(55 + Math.random() * 20, 0.25, 'sawtooth', 0.09);
    if (AMB2.quakeT <= 0) { AMB2.quakeAmp = 0; SBX.toast('🌍 흔들림이 멈췄어요', '#d6d3d1'); }
  }
  // 폭풍우
  if (AMB2.storm > 0) {
    AMB2.storm -= dt;
    if (Math.random() < dt * 0.35) { flick = 0.4; Snd.tone(60, 0.6, 'sawtooth', 0.12); }
    if (AMB2.storm <= 0) SBX.toast('⛈️ 폭풍이 지나갔어요', '#bae6fd');
  }
});

function startBlackout() {
  AMB2.blackoutT = rand(12, 20);
  SBX.banner('💡 정전! <small style="font-size:16px"><br>손전등이나 라이터를 쓰세요</small>', 2200);
  Snd.tone(70, 0.5, 'square', 0.1);
}
function startQuake() {
  AMB2.quakeT = rand(5, 8);
  SBX.banner('🌍 지진! <small style="font-size:16px"><br>바닥에서 떨어지는 것에 주의하세요</small>', 2000);
  const R = rooms[P.cur];
  if (!R) return;
  // 지진 중 떨어지는 파편 (피하지 않으면 피해)
  for (let k = 0; k < 4; k++) {
    const dx = rand(-5, 5), dz = P.z + rand(-6, 8);
    const m = new T.Mesh(new T.BoxGeometry(0.5, 0.5, 0.5), new T.MeshLambertMaterial({ color: 0x777777 }));
    m.position.set(dx, RH, dz); scene.add(m);
    const warn = new T.Mesh(new T.CircleGeometry(0.6, 14), new T.MeshBasicMaterial({ color: 0xff3a3a, transparent: true, opacity: 0.35 }));
    warn.rotation.x = -Math.PI / 2; warn.position.set(dx, 0.05, dz); scene.add(warn);
    let t = rand(1.2, 3.8) + k * 0.4, vy = 0;
    addThr({ g: m, upd(dt) {
      t -= dt;
      if (t > 0) return false;
      vy -= 22 * dt; m.position.y += vy * dt; m.rotation.x += dt * 5;
      if (m.position.y <= 0.3) {
        scene.remove(warn);
        if (!P.hide && Math.hypot(P.x - dx, P.z - dz) < 1.1) { P.killedBy = 'quake'; hurt(8, '🪨 떨어진 파편에 맞았어요'); }
        Snd.tone(90, 0.2, 'square', 0.12);
        return true;
      }
      return false;
    }, end() { scene.remove(warn); scene.remove(m); } });
  }
}
function startStorm() {
  AMB2.storm = rand(25, 45);
  SBX.banner('⛈️ 폭풍우가 몰아쳐요', 1800);
}
// 카메라 흔들림 합성
const _camFx0 = camFx;
camFx = function () {
  const b = _camFx0();
  if (AMB2.quakeAmp > 0) return { x: b.x + (Math.random() - 0.5) * AMB2.quakeAmp, y: b.y + (Math.random() - 0.5) * AMB2.quakeAmp };
  return b;
};
// 런 시작 시 초기화
START_HOOKS.push(function () { AMB2.t = rand(50, 90); AMB2.blackoutT = 0; AMB2.quakeT = 0; AMB2.quakeAmp = 0; AMB2.storm = 0; });

// ---------- 저주받은 동전 (서랍·상자 대신 바닥에 떨어진 동전) ----------
ROOM_HOOKS.push(function (R, g, B) {
  if (R.i < 10 || bossKind(R.i) || isMerchantRoom(R.i)) return;
  if (roomHash(R.i, 600) % 100 >= 6) return;
  const x = rand(-4, 4), z = R.z0 + 5 + rnd() * (RL - 10);
  const c = cyl(g, mat(0xffd84a, { emissive: 0x886600 }), x, 0.05, z, 0.28, 0.06);
  const l = new T.PointLight(0xffd84a, 0.6, 5); l.position.set(x, 0.8, z); g.add(l);
  R.inter.push({ type: 'cursed', x, z, m: c, r: 2.2, room: R.i, used: false });
});
PROMPT_EXT.cursed = '🪙 E: 빛나는 동전 줍기';
INTER_EXT.cursed = function (o) {
  o.used = true; o.m.visible = false;
  const r = Math.random();
  if (r < 0.5) { gainGold(60 + P.cur * 2); SBX.banner('🪙 진짜 금화였어요!', 1600); }
  else if (r < 0.8) { P.poisonT = Math.max(P.poisonT, 6); SBX.banner('🪙 저주받은 동전… ☠️', 1800); }
  else { P.darkT = Math.max(P.darkT, 10); P.slowT = Math.max(P.slowT, 8); SBX.banner('🪙 어둠이 깔려요…', 1800); }
  S.cursedCoins = (S.cursedCoins | 0) + 1;
};

// ---------- 새 도전 모드: 폭풍의 밤 / 흔들리는 호텔 ----------
Object.assign(MODS, {
  stormy: { e: '⛈️', n: '폭풍의 밤',   desc: '폭풍우와 정전이 자주 찾아와요',          gold: 1.35 },
  shaky:  { e: '🌍', n: '흔들리는 호텔', desc: '지진이 자주 일어나요 (10번째 방부터)',   gold: 1.3 }
});
UPDATE_HOOKS.push(function (dt) {
  if (P.dead || P.mods.practice) return;
  if (P.mods.stormy && AMB2.storm <= 0 && P.cur >= 3 && Math.random() < dt * 0.04) startStorm();
  if (P.mods.stormy && AMB2.blackoutT <= 0 && P.cur >= 6 && Math.random() < dt * 0.012) startBlackout();
  if (P.mods.shaky && AMB2.quakeT <= 0 && P.cur >= 9 && !P.hide && Math.random() < dt * 0.02) startQuake();
});
/* ============================================================
   구역별 환경음: 방 안에서 주기적으로 들리는 소리
   ============================================================ */
const THEME_SOUNDS = {
  kitchen:  { every: [4, 9],  fn() { for (let k = 0; k < 5; k++) setTimeout(() => Snd.tone(900 + Math.random() * 900, 0.05, 'sawtooth', 0.02), k * 40); } },
  bathroom: { every: [3, 7],  fn() { Snd.tone(1200, 0.06, 'sine', 0.03); setTimeout(() => Snd.tone(900, 0.08, 'sine', 0.025), 90); } },
  ballroom: { every: [9, 16], fn() { [392, 440, 494].forEach((f, k) => setTimeout(() => Snd.tone(f, 0.5, 'triangle', 0.025), k * 300)); } },
  basement: { every: [6, 12], fn() { Snd.tone(70, 0.5, 'square', 0.05); setTimeout(() => Snd.tone(65, 0.4, 'square', 0.04), 300); } },
  gallery:  { every: [10, 18], fn() { Snd.tone(210, 0.8, 'sine', 0.025); } },
  chapel:   { every: [12, 20], fn() { Snd.tone(330, 1.4, 'sine', 0.05); setTimeout(() => Snd.tone(495, 1.2, 'sine', 0.03), 120); } },
  lab:      { every: [4, 8],  fn() { Snd.tone(1800, 0.05, 'square', 0.02); setTimeout(() => Snd.tone(1500, 0.05, 'square', 0.02), 120); } },
  attic:    { every: [8, 14], fn() { Snd.tone(120, 0.3, 'sawtooth', 0.04); } },
  casino:   { every: [5, 10], fn() { [880, 1100, 1320].forEach((f, k) => setTimeout(() => Snd.tone(f, 0.08, 'square', 0.02), k * 70)); } },
  mirror:   { every: [7, 13], fn() { Snd.tone(2400, 0.4, 'sine', 0.015); } },
  nursery:  { every: [9, 16], fn() { [660, 784, 988, 784].forEach((f, k) => setTimeout(() => Snd.tone(f, 0.25, 'sine', 0.03), k * 280)); } },
  library:  { every: [10, 17], fn() { Snd.tone(150, 0.12, 'triangle', 0.03); } },
  green:    { every: [6, 11], fn() { Snd.tone(1600 + Math.random() * 600, 0.1, 'sine', 0.02); setTimeout(() => Snd.tone(1900, 0.1, 'sine', 0.018), 160); } },
  storage:  { every: [8, 15], fn() { Snd.tone(100, 0.18, 'square', 0.04); } }
};
let themeSndT = 5;
UPDATE_HOOKS.push(function (dt) {
  if (P.dead) return;
  const R = rooms[P.cur];
  if (!R || !THEME_SOUNDS[R.theme]) return;
  themeSndT -= dt;
  if (themeSndT > 0) return;
  const d = THEME_SOUNDS[R.theme];
  themeSndT = d.every[0] + Math.random() * (d.every[1] - d.every[0]);
  try { d.fn(); } catch (e) { }
});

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
  const bar = el('div', { id: 'sideBar', style: 'position:absolute;right:8px;top:8px;z-index:7;display:grid;grid-template-columns:44px 44px;gap:5px' });
  [['⏸️', 'pause'], ['🛒', 'shop'], ['📊', 'stats'], ['📖', 'codex'], ['⚙️', 'set']].forEach(([ic, key]) => {
    const b = el('button', { className: 'btn', style: 'width:44px;height:44px;padding:0;font-size:17px' }, ic);
    b.onclick = () => openPanel(key);
    bar.appendChild(b);
  });
  hud.append(UI.vig, UI.flash, UI.room, UI.gold, UI.hp, UI.key, UI.stat, UI.prompt, UI.hide, UI.inv, bar);
  buildHudExt();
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
  if (key === 'shop') renderShop(); else if (key === 'stats') renderStats(); else if (key === 'set') renderSet(); else if (PANEL_EXT[key]) PANEL_EXT[key]();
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
  if (d.use === 'auto') { SBX.toast(d.e + ' ' + d.n + '은(는) 위험할 때 자동으로 사용돼요'); return; }
  if (d.use === 'light') { P.lightT = 60; }
  else if (d.use === 'speed') { P.speedT = 15; }
  else if (d.use === 'heal') { if (P.hp >= P.maxHp) return SBX.toast('체력이 가득 찼어요'); P.hp = Math.min(P.maxHp, P.hp + 40); refreshHud(); }
  else if (d.use === 'pick') { if (!(rooms[P.cur] && rooms[P.cur].locked && !rooms[P.cur].open)) return SBX.toast('잠긴 문 앞에서 쓰세요'); P.key = true; refreshHud(); }
  else if (d.use === 'flare') { P.flareT = 10; }
  else if (useItemExt(d) === false) return;
  S.itemsUsed = (S.itemsUsed | 0) + 1;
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
  statusExt(bits);
  if (P.crouch) bits.push('🧎 웅크림');
  UI.stat.style.display = bits.length ? 'block' : 'none';
  UI.stat.textContent = bits.join(' ');
}

/* ============================================================
   패널 확장: 로비 / 결과 화면 / 기록 / 도감 / 칭호 / 손전등 / 도움말
   ============================================================ */
function btn(label, cls, id, extra) {
  return '<button class="btn ' + (cls || '') + '" ' + (id ? 'id="' + id + '" ' : '') + (extra || '') + '>' + label + '</button>';
}
function previewMul() {
  let m = diff().gold;
  Object.keys(RUN.mods).forEach(k => { if (RUN.mods[k] && MODS[k]) m *= MODS[k].gold; });
  return Math.round(m * 100) / 100;
}
function curTitle() {
  const t = D_TITLES[S.title | 0];
  return t && t.test(S) ? t.n : D_TITLES[0].n;
}

// ---------- 결과/사망 화면 ----------
function deathKey(msg) {
  const keys = Object.keys(ENT_INFO);
  for (const k of keys) { if (msg.indexOf(ENT_INFO[k].n) >= 0) return k; }
  if (msg.indexOf('독') >= 0) return 'poison';
  return P.killedBy && DEATH_HINTS[P.killedBy] ? P.killedBy : 'generic';
}
function showDead(msg) {
  showResult(false, msg, { gold: P.lastGot | 0, time: Math.floor(P.runT || 0) });
}
function showResult(win, msg, info) {
  UI.cur = 'dead'; UI.panel.style.display = 'flex';
  const hint = win ? '' : '<div style="margin:8px 0;padding:8px;background:#ffffff12;border-radius:10px;font-size:13px">💡 ' + (DEATH_HINTS[deathKey(msg)] || DEATH_HINTS.generic) + '</div>';
  const canRev = !win && !diff().noRevive && S.gold >= reviveCost();
  let h = '<div style="text-align:center"><h2 style="margin:0 0 6px">' + (win ? '🏆 탈출 성공!' : '💀 사망') + '</h2><p style="margin:6px 0">' + msg + '</p>';
  h += '<table style="width:100%;font-size:14px;line-height:1.7;margin:6px 0"><tr><td>🚪 도달한 방</td><td>' + (win ? 100 : P.max + 1) + '</td></tr><tr><td>⏱️ 플레이 시간</td><td>' + fmtTime(info.time) + '</td></tr><tr><td>💰 이번 판 골드</td><td>+' + SBX.fmt(info.gold) + '</td></tr>';
  if (win) h += '<tr><td>🎁 탈출 보너스</td><td>+' + SBX.fmt(info.bonus || 0) + '</td></tr>';
  h += '<tr><td>🏅 최고 기록</td><td>방 ' + S.best + '</td></tr><tr><td>😈 난이도</td><td>' + diff().n + (Object.keys(P.mods).filter(k => P.mods[k] && MODS[k]).length ? ' + 도전 ' + Object.keys(P.mods).filter(k => P.mods[k] && MODS[k]).length : '') + '</td></tr></table>' + hint;
  if (diff().noRevive && !win) h += '<div style="font-size:12px;opacity:.7;margin-bottom:6px">💀 하드코어에서는 부활할 수 없어요</div>';
  h += (win ? '' : btn('부활 (💰 ' + reviveCost() + ')', 'o', 'bRev', canRev ? '' : 'disabled')) + ' ' + btn('🔁 다시 도전', 'g', 'bRes') + ' ' + btn('🏠 로비', '', 'bLob') + ' ' + btn('🛒 상점', '', 'bSh2') + '</div>';
  UI.box.innerHTML = h;
  const rv = document.getElementById('bRev');
  if (rv) rv.onclick = () => { if (S.gold >= reviveCost()) { S.gold -= reviveCost(); persist(); closePanel(); revive(); } };
  document.getElementById('bRes').onclick = () => { closePanel(); startRun(); };
  document.getElementById('bLob').onclick = () => showLobby();
  document.getElementById('bSh2').onclick = () => { UI.cur = 'shop'; renderShop(); const x = document.getElementById('pX'); if (x) x.onclick = () => showResult(win, msg, info); };
}

// ---------- 로비 ----------
function showLobby() {
  UI.cur = 'lobby'; UI.panel.style.display = 'flex';
  const nm = Object.keys(RUN.mods).filter(k => RUN.mods[k] && MODS[k]).length;
  let h = '<div style="text-align:center"><h2 style="margin:0 0 2px">🚪 100개의 문</h2>';
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:6px">칭호: <b>' + curTitle() + '</b> · 최고 방 ' + S.best + ' · 💰 ' + SBX.fmt(S.gold) + '</div>';
  h += '<div style="display:flex;gap:6px;margin:6px 0">' + Object.keys(MODES).map(k => '<button class="btn ' + (RUN.mode === k ? 'g' : '') + '" data-mode="' + k + '" style="flex:1;font-size:13px">' + MODES[k].n + '</button>').join('') + '</div>';
  h += '<div style="font-size:11px;opacity:.7;margin-bottom:6px">' + MODES[RUN.mode].desc + '</div>';
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0">' + Object.keys(DIFFS).map(k => '<button class="btn ' + (S.diff === k ? 'o' : '') + '" data-diff="' + k + '" style="font-size:13px">' + DIFFS[k].n + '</button>').join('') + '</div>';
  h += '<div style="font-size:11px;opacity:.7;margin-bottom:6px">' + diff().desc + '</div>';
  h += '<div style="text-align:left;font-size:12px;opacity:.85;margin:6px 0 2px">⚔️ 도전 과제 <span style="opacity:.7">(켜면 더 어렵고 골드↑)</span></div>';
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">' + Object.keys(MODS).map(k => {
    const m = MODS[k], on = RUN.mods[k];
    return '<button class="btn ' + (on ? 'r' : '') + '" data-mod="' + k + '" style="font-size:11px;padding:6px;text-align:left;opacity:' + (on ? 1 : 0.75) + '">' + m.e + ' ' + m.n + ' <small>×' + m.gold + '</small></button>';
  }).join('') + '</div>';
  h += '<div style="margin:8px 0;font-size:13px">💰 골드 배율 <b style="color:#fde047">×' + previewMul() + '</b>' + (nm ? ' · 도전 ' + nm + '개' : '') + '</div>';
  h += btn('▶ 시작하기', 'g', 'bGo', 'style="font-size:18px;padding:12px 26px"');
  h += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">' +
    btn('🛒 상점', '', 'bSh', 'style="font-size:12px"') + btn('📖 도감', '', 'bCx', 'style="font-size:12px"') + btn('📊 기록', '', 'bSt', 'style="font-size:12px"') +
    btn('🏷️ 칭호', '', 'bTi', 'style="font-size:12px"') + btn('🔦 손전등', '', 'bTo', 'style="font-size:12px"') + btn('❓ 도움말', '', 'bHp', 'style="font-size:12px"') + '</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px">' + btn('📅 도전', 'o', 'bDy', 'style="font-size:12px"') + btn('🎓 연습', '', 'bPr', 'style="font-size:12px"') + btn('🏺 유물', '', 'bRl', 'style="font-size:12px"') + btn('⚙️ 설정', '', 'bSe', 'style="font-size:12px"') + '</div>';
  h += '<div style="margin-top:8px;font-size:11px;opacity:.6">💡 ' + pick(TIPS) + '</div></div>';
  UI.box.innerHTML = h;
  UI.box.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { RUN.mode = b.dataset.mode; showLobby(); });
  UI.box.querySelectorAll('[data-diff]').forEach(b => b.onclick = () => { S.diff = b.dataset.diff; persist(); showLobby(); });
  UI.box.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => { RUN.mods[b.dataset.mod] = !RUN.mods[b.dataset.mod]; showLobby(); });
  document.getElementById('bGo').onclick = () => { closePanel(); startRun(); };
  const back = () => { const x = document.getElementById('pX'); if (x) x.onclick = showLobby; };
  document.getElementById('bSh').onclick = () => { UI.cur = 'shop'; renderShop(); back(); };
  document.getElementById('bCx').onclick = () => { UI.cur = 'codex'; PANEL_EXT.codex(); back(); };
  document.getElementById('bSt').onclick = () => { UI.cur = 'stats'; renderStats(); back(); };
  document.getElementById('bTi').onclick = () => { UI.cur = 'title'; PANEL_EXT.title(); back(); };
  document.getElementById('bTo').onclick = () => { UI.cur = 'torch'; PANEL_EXT.torch(); back(); };
  document.getElementById('bHp').onclick = () => { UI.cur = 'help'; PANEL_EXT.help(); back(); };
  document.getElementById('bDy').onclick = () => { UI.cur = 'daily'; PANEL_EXT.daily(); back(); };
  document.getElementById('bPr').onclick = () => { closePanel(); startPractice(); };
  document.getElementById('bRl').onclick = () => { UI.cur = 'relic'; PANEL_EXT.relic(); back(); };
  document.getElementById('bSe').onclick = () => { UI.cur = 'set'; renderSet(); back(); };
  if (!S.set.tutSeen) { S.set.tutSeen = true; persist(); UI.cur = 'help'; PANEL_EXT.help(); back(); }
}

// ---------- 기록/업적 ----------
function renderStats() {
  let h = head('📊 내 기록');
  const rows = [
    ['🚪 최고 방', S.best], ['🏆 탈출 성공', S.wins + (Object.keys(S.winsBy).length ? ' (' + Object.keys(S.winsBy).map(k => DIFFS[k] ? DIFFS[k].n.split(' ')[1] + ' ' + S.winsBy[k] : '').join(' · ') + ')' : '')],
    ['💀 사망', S.deaths], ['🎮 도전 횟수', S.runs], ['🙈 숨은 횟수', S.hides], ['⚫ 피한 Rush', S.rushDodged],
    ['💰 누적 골드', SBX.fmt(S.totalGold)], ['🧩 퍼즐 해결', S.puzzles | 0], ['👑 보스 돌파', S.bosses | 0], ['🎒 아이템 사용', S.itemsUsed | 0],
    ['📄 호텔 메모', Object.keys(S.notes).length + ' / ' + LORE.length], ['📖 도감', Object.keys(S.codex).length + ' / ' + Object.keys(ENT_INFO).length],
    ['⏱️ 최단 탈출', S.bestTime ? fmtTime(S.bestTime) : '-'], ['♾️ 무한 최고 방', S.endlessBest | 0], ['🛒 상인 구매', S.merchantBuys | 0]
  ];
  h += '<table style="width:100%;font-size:14px;line-height:1.8">' + rows.map(r => '<tr><td>' + r[0] + '</td><td style="text-align:right">' + r[1] + '</td></tr>').join('') + '</table>';
  if (S.hist.length) {
    h += '<hr style="opacity:.2"><b>🕘 최근 기록</b><div style="font-size:12px;line-height:1.7;margin-top:4px">' + S.hist.map(r =>
      (r.w ? '🏆' : '💀') + ' 방 ' + r.r + ' · ' + fmtTime(r.t) + ' · 💰 ' + SBX.fmt(r.g) + ' · ' + (DIFFS[r.d] ? DIFFS[r.d].n.split(' ')[1] : '') + (r.m === 'endless' ? ' · ♾️' : '') + (r.n ? ' · ⚔️' + r.n : '')).join('<br>') + '</div>';
  }
  const done = ACH.filter(a => S.ach[a.id]).length;
  h += '<hr style="opacity:.2"><b>🏅 업적 ' + done + ' / ' + ACH.length + '</b>' + ACH.map(a => '<div style="margin:3px 0;font-size:13px;opacity:' + (S.ach[a.id] ? 1 : 0.5) + '">' + (S.ach[a.id] ? '✅' : '⬜') + ' ' + a.t + ' <small>(💰 ' + a.r + ')</small></div>').join('');
  UI.box.innerHTML = h; bindX();
}

// ---------- 도감 ----------
PANEL_EXT.codex = function () {
  UI.cur = 'codex'; UI.panel.style.display = 'flex';
  const keys = Object.keys(ENT_INFO).sort((a, b) => ENT_INFO[a].since - ENT_INFO[b].since);
  const n = keys.filter(k => S.codex[k]).length;
  let h = head('📖 도감 <small style="opacity:.7">' + n + ' / ' + keys.length + '</small>');
  h += keys.map(k => {
    const d = ENT_INFO[k], seen = S.codex[k];
    if (!seen) return '<div style="margin:6px 0;padding:8px;background:#ffffff0c;border-radius:10px;opacity:.55">❔ <b>???</b> <small>(방 ' + d.since + '+ 에서 만날 수 있어요)</small></div>';
    return '<div style="margin:6px 0;padding:8px;background:#ffffff14;border-radius:10px"><div style="font-size:16px">' + d.e + ' <b>' + d.n + '</b> <small style="opacity:.6">방 ' + d.since + '+</small></div><div style="font-size:13px;margin-top:3px">' + d.desc + '</div><div style="font-size:12px;color:#86efac;margin-top:2px">💡 ' + d.tip + '</div></div>';
  }).join('');
  UI.box.innerHTML = h; bindX();
};

// ---------- 칭호 ----------
PANEL_EXT.title = function () {
  UI.cur = 'title'; UI.panel.style.display = 'flex';
  let h = head('🏷️ 칭호 <small style="opacity:.7">장착: ' + curTitle() + '</small>');
  h += D_TITLES.map((t, k) => {
    const ok = t.test(S), on = (S.title | 0) === k;
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;opacity:' + (ok ? 1 : 0.5) + '"><span><b>' + t.n + '</b><br><small style="opacity:.7">조건: ' + t.cond + '</small></span>' +
      (ok ? '<button class="btn ' + (on ? 'g' : '') + '" data-t="' + k + '">' + (on ? '장착 중' : '장착') + '</button>' : '<small>🔒</small>') + '</div>';
  }).join('');
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.title = +b.dataset.t; persist(); const x = document.getElementById('pX'); const keep = x && x.onclick; PANEL_EXT.title(); const nx = document.getElementById('pX'); if (nx && keep) nx.onclick = keep; });
};

// ---------- 손전등 색 ----------
PANEL_EXT.torch = function () {
  UI.cur = 'torch'; UI.panel.style.display = 'flex';
  let h = head('🔦 손전등 색 <small style="opacity:.7">💰 ' + SBX.fmt(S.gold) + '</small>');
  h += TORCH_SKINS.map(t => {
    const own = S.ownTorch.indexOf(t.id) >= 0, on = S.torch === t.id;
    const sw = '<span style="display:inline-block;width:18px;height:18px;border-radius:50%;background:#' + ('000000' + t.c.toString(16)).slice(-6) + ';vertical-align:middle;margin-right:6px;box-shadow:0 0 8px #' + ('000000' + t.c.toString(16)).slice(-6) + '"></span>';
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0"><span>' + sw + '<b>' + t.n + '</b></span>' +
      (own ? '<button class="btn ' + (on ? 'g' : '') + '" data-s="' + t.id + '">' + (on ? '사용 중' : '사용') + '</button>' : '<button class="btn o" data-buy="' + t.id + '" ' + (S.gold < t.price ? 'disabled' : '') + '>💰 ' + t.price + '</button>') + '</div>';
  }).join('');
  UI.box.innerHTML = h; bindX();
  const keepX = () => { const x = document.getElementById('pX'); return x && x.onclick; };
  const redraw = () => { const k = keepX(); PANEL_EXT.torch(); const nx = document.getElementById('pX'); if (nx && k) nx.onclick = k; };
  UI.box.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { S.torch = b.dataset.s; persist(); redraw(); });
  UI.box.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
    const t = TORCH_SKINS.find(x => x.id === b.dataset.buy);
    if (S.gold >= t.price) { S.gold -= t.price; S.ownTorch.push(t.id); S.torch = t.id; Snd.gold(); persist(); refreshHud(); redraw(); }
  });
};

// ---------- 도움말 ----------
const HELP_PAGES = [
  { t: '🎮 기본 조작', b: '• 이동: 조이스틱 / WASD<br>• 시점: 화면 드래그<br>• 🖐️ 조작(E): 서랍·상자·열쇠·옷장·침대·퍼즐·상인<br>• 🙈 웅크리기(F): 천천히, 조용히 걸어요 (Screech는 쳐다보기)<br>• 아래 칸: 아이템 사용<br>• 열쇠로 잠긴 문을 열고 100번째 방까지 가세요!' },
  { t: '⚠️ 위협 요약', b: '• 불빛이 깜빡 → <b>Rush</b>/<b>Ambush</b>/<b>Haste</b>: 숨기!<br>• <b>Screech</b>: 🙈로 쳐다보기<br>• <b>Seek</b>: 앞으로 달리기<br>• <b>Halt</b>: 멈추기<br>• <b>Dread</b>: 불 밝히기<br>• <b>Eyes</b>: 쳐다보지 않기<br>• <b>Snare</b>: 붉은 판 피하기<br>• <b>Glitch</b>: 가짜 경고 무시<br>• 옷장의 <b>Jack</b>, 서랍의 <b>Timothy</b> 주의' },
  { t: '👑 보스와 퍼즐', b: '• 25번째 방 <b>교도관</b>: 상자 뒤 웅크리기<br>• 50번째 방 <b>Figure</b>: 소리 내지 않기<br>• 75번째 방 <b>쌍둥이</b>: 웅크려서 계속 이동<br>• 100번째 방 <b>문지기</b>: 인장 3개 깨우기<br>• 🧩 퍼즐 방: 쪽지를 모아 콘솔에서 풀면 보상!<br>• 🛒 12번째 방마다 상인 Jeff' },
  { t: '💰 성장', b: '• 서랍·상자에서 골드와 아이템을 모아요<br>• 상점에서 아이템/업그레이드 구매<br>• 난이도와 도전 과제를 올리면 골드 배율↑<br>• 업적·도감·메모를 채워 칭호를 얻어요<br>• ♾️ 무한 모드로 100방 너머까지!' }
];
let helpPage = 0;
PANEL_EXT.help = function () {
  UI.cur = 'help'; UI.panel.style.display = 'flex';
  const p = HELP_PAGES[helpPage];
  let h = head('❓ 도움말 <small style="opacity:.7">' + (helpPage + 1) + ' / ' + HELP_PAGES.length + '</small>');
  h += '<div style="font-size:17px;font-weight:900;margin:6px 0">' + p.t + '</div><div style="font-size:14px;line-height:1.85">' + p.b + '</div>';
  h += '<div style="display:flex;justify-content:space-between;margin-top:12px">' + btn('◀ 이전', '', 'hPrev', helpPage ? '' : 'disabled') + btn('다음 ▶', 'g', 'hNext', helpPage < HELP_PAGES.length - 1 ? '' : 'disabled') + '</div>';
  UI.box.innerHTML = h; bindX();
  const k = () => { const x = document.getElementById('pX'); return x && x.onclick; };
  const keep = k();
  document.getElementById('hPrev').onclick = () => { helpPage--; PANEL_EXT.help(); const nx = document.getElementById('pX'); if (nx && keep) nx.onclick = keep; };
  document.getElementById('hNext').onclick = () => { helpPage++; PANEL_EXT.help(); const nx = document.getElementById('pX'); if (nx && keep) nx.onclick = keep; };
};
/* ============================================================
   HUD 확장: 진행 바 / 보스 이름 / 레이더 / 열쇠 나침반 / 카메라 흔들림·걸음 흔들림
   ============================================================ */
function upLv(id) { return +S.up[id] || 0; }

let camShake = 0, bobT = 0;
function camFx() {
  let x = 0, y = 0;
  if (camShake > 0.001) { x = (Math.random() - 0.5) * camShake; y = (Math.random() - 0.5) * camShake; }
  if (S.set.bob !== false && !P.hide && !P.dead) {
    const mv = SBX.move();
    if (mv.mag > 0.1) { y += Math.sin(bobT) * (P.crouch ? 0.015 : 0.035); }
  }
  return { x, y };
}

// ---------- 요소 만들기 ----------
function buildHudExt() {
  const hud = document.getElementById('hud');
  UI.prog = el('div', { style: 'position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:6;width:min(46vw,230px);pointer-events:none;text-shadow:0 1px 2px #000;font-size:11px;font-weight:800;text-align:center' });
  UI.boss = el('div', { className: 'chip', style: 'left:50%;top:80px;transform:translateX(-50%);display:none;font-size:13px;background:#450a0acc;border-color:#ef4444' });
  UI.radar = el('div', { className: 'chip', style: 'right:10px;top:162px;display:none;font-size:12px;text-align:right;line-height:1.5' });
  UI.compass = el('div', { style: 'position:absolute;left:50%;top:112px;transform:translateX(-50%);z-index:6;font-size:26px;display:none;pointer-events:none;text-shadow:0 0 6px #000' }, '🔑');
  UI.dir = el('div', { style: 'position:absolute;left:50%;top:44%;z-index:11;font-size:40px;opacity:0;transition:opacity .3s;pointer-events:none;transform:translateX(-50%)' });
  hud.append(UI.prog, UI.boss, UI.radar, UI.compass, UI.dir);
}
let progKey = '';
function drawProgress() {
  const endless = P.mods.endless;
  const cur = P.cur + 1;
  let key = endless + '|' + cur;
  if (key === progKey) return;
  progKey = key;
  if (endless) {
    const nextBoss = Math.ceil(cur / 25) * 25;
    UI.prog.innerHTML = '♾️ 방 ' + cur + '<div style="font-weight:600;opacity:.8">다음 보스까지 ' + (nextBoss - cur) + '방</div>';
    return;
  }
  let marks = '';
  [25, 50, 75, 100].forEach(b => { marks += '<span style="position:absolute;left:' + b + '%;top:-3px;transform:translateX(-60%);font-size:11px">' + (b === 100 ? '🚪' : '👑') + '</span>'; });
  for (let k = 12; k < 100; k += 12) marks += '<span style="position:absolute;left:' + k + '%;top:9px;transform:translateX(-50%);font-size:9px">🛒</span>';
  UI.prog.innerHTML = '<div style="position:relative;height:6px;background:#0008;border-radius:4px;margin:10px 0 14px;border:1px solid #ffffff44"><div style="height:100%;width:' + Math.min(100, cur) + '%;background:linear-gradient(90deg,#6d5efc,#f97316);border-radius:4px"></div>' + marks + '</div>';
}

// ---------- 레이더 ----------
function nearestOf(types) {
  let best = null, bd = 999;
  inter.forEach(o => {
    if (o.used || types.indexOf(o.type) < 0) return;
    const d = Math.hypot(o.x - P.x, o.z - P.z);
    if (d < bd) { bd = d; best = o; }
  });
  return best ? { o: best, d: bd } : null;
}
function updateRadar() {
  if (P.radarT > 0 && !P.dead) {
    const hide = nearestOf(['closet', 'bed']), loot = nearestOf(['drawer', 'chest']), key = nearestOf(['key']);
    const fmt = (n, v) => v ? n + ' ' + v.d.toFixed(1) + 'm' : n + ' -';
    UI.radar.style.display = 'block';
    UI.radar.innerHTML = '📡 레이더<br>' + fmt('🚪 숨을 곳', hide) + '<br>' + fmt('🗄️ 서랍/상자', loot) + (P.key ? '' : '<br>' + fmt('🔑 열쇠', key));
  } else UI.radar.style.display = 'none';
}
// ---------- 열쇠 나침반 (업그레이드 '탐지기') ----------
function updateCompass() {
  const lv = upLv('sense');
  const R = rooms[P.cur];
  if (!lv || P.dead || P.hide || !R || !R.locked || R.open || P.key) { UI.compass.style.display = 'none'; return; }
  const k = R.inter.find(o => o.type === 'key' && !o.used);
  if (!k) { UI.compass.style.display = 'none'; return; }
  const dx = k.x - P.x, dz = k.z - P.z, d = Math.hypot(dx, dz);
  if (lv < 2 && d > 14) { UI.compass.style.display = 'none'; return; }
  const world = Math.atan2(dx, dz);                      // 월드 기준 방향
  const rel = world - (SBX.yaw + Math.PI);                  // 카메라 앞쪽이 위가 되도록
  UI.compass.style.display = 'block';
  UI.compass.innerHTML = '<div style="transform:rotate(' + (-rel * 180 / Math.PI).toFixed(0) + 'deg);display:inline-block">⬆️</div><div style="font-size:11px;font-weight:800">🔑 ' + d.toFixed(0) + 'm</div>';
}

// ---------- 보스 이름 ----------
function updateBossChip() {
  const bk = bossKind(P.cur);
  if (!bk || P.dead) { UI.boss.style.display = 'none'; return; }
  const d = ENT_INFO[bk];
  let extra = '';
  if (bk === 'gate') { const R = rooms[P.cur]; extra = ' · 인장 ' + ((R && R.sealsLit) | 0) + ' / 3'; }
  UI.boss.style.display = 'block';
  UI.boss.innerHTML = '👑 ' + d.e + ' ' + d.n + extra;
}

// ---------- 흔들림 ----------
function updateShake(dt) {
  bobT += dt * (P.crouch ? 6 : 10);
  let target = 0;
  ents.forEach(e => {
    if (e.type === 'seek') return;
    const d = Math.abs(e.z - P.z);
    if (d < 45) target = Math.max(target, 0.12 * (1 - d / 45));
  });
  if (P.hp > 0 && P.hp < P.maxHp * 0.25) target = Math.max(target, 0.015);
  camShake += (target - camShake) * Math.min(1, dt * 8);
}

let hudT = 0;
UPDATE_HOOKS.push(function (dt) {
  updateShake(dt);
  hudT -= dt;
  if (hudT > 0) return;
  hudT = 0.2;
  drawProgress(); updateRadar(); updateCompass(); updateBossChip();
});
START_HOOKS.push(function () { progKey = ''; camShake = 0; });
// 피해를 입었을 때 방향 이모지 표시
function flashDir(emoji) {
  UI.dir.textContent = emoji; UI.dir.style.opacity = 0.9;
  setTimeout(() => { UI.dir.style.opacity = 0; }, 400);
}
/* ============================================================
   상점 확장: 아이템 카테고리 / 단계형 업그레이드 10종
   ============================================================ */
const UPGRADES = [
  { id: 'torch',    n: '🔦 손전등 렌즈',     desc: '시야가 더 멀리 밝아져요 (+5m)',               max: 3, base: 700 },
  { id: 'boots',    n: '👟 달리기 신발',     desc: '이동 속도 +8%',                              max: 3, base: 1200 },
  { id: 'pack',     n: '🎒 큰 가방',         desc: '아이템 슬롯 +1',                              max: 2, base: 1000 },
  { id: 'hp',       n: '❤️ 튼튼한 몸',       desc: '최대 체력 +15',                              max: 4, base: 600 },
  { id: 'luck',     n: '🍀 행운의 동전',     desc: '모든 골드 획득량 +8%',                        max: 5, base: 900 },
  { id: 'quiet',    n: '🤫 고무 밑창',       desc: 'Figure·쌍둥이가 소리를 듣는 거리 -15%',       max: 3, base: 800 },
  { id: 'sense',    n: '🧭 열쇠 탐지기',     desc: '1단계: 14m 안 열쇠 방향 · 2단계: 방 전체',    max: 2, base: 1500 },
  { id: 'regen',    n: '💖 회복 호흡',       desc: '8초간 안 다치면 체력이 천천히 회복',          max: 3, base: 1100 },
  { id: 'discount', n: '🏷️ 단골 카드',       desc: '상점·상인 가격 -6%',                          max: 4, base: 700 },
  { id: 'start',    n: '🎁 시작 선물',       desc: '시작할 때 무작위 아이템 +1개',                max: 2, base: 1300 },
  { id: 'mercy',    n: '🕊️ 자비의 기도',     desc: '부활 비용 -15 (최대 2단계)',                   max: 2, base: 500 }
];
function upPrice(u) { return Math.round(u.base * (1 + upLv(u.id) * 0.8) * priceMul()); }
function priceMul() { return (1 - 0.06 * upLv('discount')) * (1 - 0.2 * perkLv('thrift')); }
function itemPrice(id) { return Math.max(10, Math.round(ITEMS[id].price * priceMul())); }

const ITEM_CATS = {
  all:     { n: '전체',   ids: null },
  heal:    { n: '❤️ 회복', ids: ['bandage', 'apple', 'vial'] },
  escape:  { n: '🏃 도주', ids: ['vitamin', 'drink', 'smoke', 'bell', 'decoy', 'hourglass'] },
  utility: { n: '🔧 도구', ids: ['lighter', 'flare', 'battery', 'radar', 'lockpick', 'magnet'] },
  guard:   { n: '🛡️ 보호', ids: ['crucifix', 'shield', 'charm'] }
};
let shopTab = 'item', shopCat = 'all';
function renderShop() {
  let h = head('🛒 Jeff의 상점 <small style="opacity:.7">💰 ' + SBX.fmt(S.gold) + '</small>');
  h += '<div style="display:flex;gap:6px;margin-bottom:8px"><button class="btn ' + (shopTab === 'item' ? 'g' : '') + '" data-t="item">🎒 아이템</button><button class="btn ' + (shopTab === 'up' ? 'g' : '') + '" data-t="up">⬆️ 업그레이드</button></div>';
  if (upLv('discount')) h += '<div style="font-size:11px;color:#86efac;margin-bottom:4px">🏷️ 단골 할인 -' + Math.round((1 - priceMul()) * 100) + '% 적용 중</div>';
  if (shopTab === 'item') {
    h += '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px">' + Object.keys(ITEM_CATS).map(k => '<button class="btn ' + (shopCat === k ? 'o' : '') + '" data-c="' + k + '" style="padding:4px 8px;font-size:12px">' + ITEM_CATS[k].n + '</button>').join('') + '</div>';
    const ids = Object.keys(ITEMS).filter(id => !ITEM_CATS[shopCat].ids || ITEM_CATS[shopCat].ids.indexOf(id) >= 0);
    h += ids.map(id => {
      const d = ITEMS[id], pr = itemPrice(id);
      return '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>' + d.e + ' <b>' + d.n + '</b> <small style="opacity:.7">×' + (S.items[id] | 0) + '<br>' + d.desc + '</small></span><button class="btn o" data-i="' + id + '" ' + (S.gold < pr ? 'disabled' : '') + '>💰 ' + pr + '</button></div>';
    }).join('');
  } else {
    h += UPGRADES.map(u => {
      const lv = upLv(u.id), maxed = lv >= u.max, pr = upPrice(u);
      const dots = '●'.repeat(lv) + '○'.repeat(u.max - lv);
      return '<div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0"><span><b>' + u.n + '</b> <small style="color:#fde047">' + dots + '</small><br><small style="opacity:.7">' + u.desc + '</small></span>' +
        (maxed ? '<small>최대 ✅</small>' : '<button class="btn o" data-u="' + u.id + '" ' + (S.gold < pr ? 'disabled' : '') + '>💰 ' + pr + '</button>') + '</div>';
    }).join('');
  }
  UI.box.innerHTML = h; bindX();
  const keepX = () => { const x = document.getElementById('pX'); return x && x.onclick; };
  const redraw = () => { const k = keepX(); renderShop(); const nx = document.getElementById('pX'); if (nx && k) nx.onclick = k; };
  UI.box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { shopTab = b.dataset.t; redraw(); });
  UI.box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { shopCat = b.dataset.c; redraw(); });
  UI.box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    const id = b.dataset.i, pr = itemPrice(id);
    if (S.gold >= pr) { S.gold -= pr; addItem(id); Snd.gold(); refreshHud(); }
    redraw();
  });
  UI.box.querySelectorAll('[data-u]').forEach(b => b.onclick = () => {
    const u = UPGRADES.find(x => x.id === b.dataset.u), pr = upPrice(u);
    if (S.gold >= pr && upLv(u.id) < u.max) { S.gold -= pr; S.up[u.id] = upLv(u.id) + 1; persist(); Snd.gold(); refreshHud(); refreshInv(); }
    redraw();
  });
}
/* ============================================================
   오늘의 도전: 날짜마다 정해진 도전 과제 2개 + 목표 방 → 보상과 연속 기록
   ============================================================ */
function todayKey() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
function dayIndex(key) {
  const y = Math.floor(key / 10000), m = Math.floor(key / 100) % 100, d = key % 100;
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}
function dailyInfo() {
  const key = todayKey(), ids = Object.keys(MODS);
  const h = roomHash(key % 100000, 77);
  const a = ids[h % ids.length];
  let b = ids[(h >>> 4) % ids.length];
  if (b === a) b = ids[(ids.indexOf(a) + 3) % ids.length];
  const goal = 20 + (h >>> 8) % 21;                             // 20 ~ 40번째 방
  const diffId = ['normal', 'normal', 'nightmare'][(h >>> 12) % 3];
  return { key, mods: [a, b], goal, diff: diffId };
}
function dailyState() {
  if (!S.daily || typeof S.daily !== 'object') S.daily = { last: 0, streak: 0, done: 0, total: 0 };
  return S.daily;
}
function dailyReward(streak) { return 300 + 60 * Math.min(10, streak); }

PANEL_EXT.daily = function () {
  UI.cur = 'daily'; UI.panel.style.display = 'flex';
  const info = dailyInfo(), st = dailyState();
  const doneToday = st.done === info.key;
  const nextStreak = (st.last && dayIndex(info.key) - dayIndex(st.last) === 1) || st.last === info.key ? st.streak + (st.last === info.key ? 0 : 1) : 1;
  let h = head('📅 오늘의 도전 <small style="opacity:.7">' + (info.key % 10000 / 100 | 0) + '월 ' + (info.key % 100) + '일</small>');
  h += '<div style="margin:8px 0;padding:10px;background:#ffffff14;border-radius:12px;line-height:1.8">' +
    '🎯 목표: <b>방 ' + info.goal + '</b>번째까지 도달<br>' +
    '😈 난이도: <b>' + DIFFS[info.diff].n + '</b><br>' +
    '⚔️ 도전 과제: ' + info.mods.map(k => '<b>' + MODS[k].e + ' ' + MODS[k].n + '</b>').join(' + ') + '<br>' +
    '<small style="opacity:.75">' + info.mods.map(k => MODS[k].desc).join(' / ') + '</small></div>';
  h += '<div style="font-size:14px;margin:6px 0">🎁 보상: 💰 <b>' + dailyReward(nextStreak) + '</b> (연속 ' + nextStreak + '일째)</div>';
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:10px">연속 기록 ' + st.streak + '일 · 총 완료 ' + st.total + '회</div>';
  h += doneToday ? '<div style="text-align:center;font-size:16px;color:#86efac;margin:10px 0">✅ 오늘의 도전을 완료했어요!</div>' : '';
  h += '<button class="btn g" id="dyGo" style="width:100%;font-size:17px;padding:12px">' + (doneToday ? '그래도 도전하기 (보상 없음)' : '▶ 도전 시작') + '</button>';
  UI.box.innerHTML = h; bindX();
  document.getElementById('dyGo').onclick = () => {
    S.diff = info.diff; RUN.mode = 'normal'; RUN.mods = {};
    info.mods.forEach(k => { RUN.mods[k] = true; });
    RUN.daily = info;
    closePanel(); startRun();
  };
};
START_HOOKS.push(function () {
  P.daily = RUN.daily || null;
  RUN.daily = null;
  if (P.daily) SBX.toast('📅 오늘의 도전: 방 ' + P.daily.goal + '까지!', '#fde047');
});
ENTER_HOOKS.push(function (i) {
  const d = P.daily;
  if (!d || d.claimed || i + 1 < d.goal) return;
  d.claimed = true;
  const st = dailyState();
  if (st.done === d.key) return;
  st.streak = (st.last && dayIndex(d.key) - dayIndex(st.last) === 1) ? st.streak + 1 : 1;
  st.last = d.key; st.done = d.key; st.total = (st.total | 0) + 1;
  const g = dailyReward(st.streak);
  S.gold += g; S.totalGold += g; P.run += g;
  SBX.banner('📅 오늘의 도전 성공!<br><small style="font-size:16px">💰 +' + g + ' · 연속 ' + st.streak + '일</small>', 3200);
  Snd.win(); checkAch(); persist();
});
ACH.push(
  { id: 'daily1', t: '오늘의 도전 첫 성공', test: s => s.daily && s.daily.total >= 1, r: 200 },
  { id: 'daily7', t: '오늘의 도전 7일 연속', test: s => s.daily && s.daily.streak >= 7, r: 1200 },
  { id: 'daily30', t: '오늘의 도전 30회 완료', test: s => s.daily && s.daily.total >= 30, r: 3000 }
);
/* ============================================================
   설정: 볼륨 / 민감도 / 밝기 / 시야각 / 흔들림 / 조작법
   ============================================================ */
function ambientLight() {
  return scene.children.find(o => o.isAmbientLight);
}
function applySettings() {
  const am = ambientLight();
  if (am) am.intensity = 0.55 * (S.set.bright === undefined ? 1 : S.set.bright);
  cam.fov = S.set.fov || 72;
  cam.updateProjectionMatrix();
  SBX.sens = S.set.sens;
}
function renderSet() {
  const v = S.set;
  let h = head('⚙️ 설정');
  const row = (label, input) => '<div style="margin:10px 0;display:flex;justify-content:space-between;align-items:center;gap:10px"><span>' + label + '</span>' + input + '</div>';
  h += row('🔊 효과음', '<input type="checkbox" id="sSnd" ' + (v.sound ? 'checked' : '') + '>');
  h += row('🔉 볼륨', '<input type="range" id="sVol" min="0.1" max="1.5" step="0.1" value="' + (v.vol === undefined ? 1 : v.vol) + '">');
  h += row('🎯 시점 민감도', '<input type="range" id="sSens" min="0.4" max="2" step="0.1" value="' + v.sens + '">');
  h += row('☀️ 밝기', '<input type="range" id="sBright" min="0.6" max="2" step="0.1" value="' + (v.bright === undefined ? 1 : v.bright) + '">');
  h += row('🔭 시야각', '<input type="range" id="sFov" min="60" max="95" step="1" value="' + (v.fov || 72) + '">');
  h += row('🚶 걸음 흔들림', '<input type="checkbox" id="sBob" ' + (v.bob !== false ? 'checked' : '') + '>');
  h += '<hr style="opacity:.2"><b>🎮 조작법</b><div style="font-size:13px;line-height:1.7;opacity:.85">이동: 조이스틱 / WASD · 시점: 화면 드래그<br>E(🖐️): 상호작용 · F(🙈): 웅크리기 / Screech 쳐다보기<br>아래 슬롯: 아이템 사용 · 🛒 상점 · 📊 기록 · 📖 도감</div>';
  h += '<hr style="opacity:.2"><div style="font-size:12px;opacity:.6">저장 데이터는 계정에 자동 저장돼요 · 버전 ' + GAME_VERSION + '</div>';
  UI.box.innerHTML = h; bindX();
  const $i = id => document.getElementById(id);
  $i('sSnd').onchange = e => { v.sound = e.target.checked; persist(); };
  $i('sVol').oninput = e => { v.vol = +e.target.value; persist(); };
  $i('sSens').oninput = e => { v.sens = +e.target.value; applySettings(); persist(); };
  $i('sBright').oninput = e => { v.bright = +e.target.value; applySettings(); persist(); };
  $i('sFov').oninput = e => { v.fov = +e.target.value; applySettings(); persist(); };
  $i('sBob').onchange = e => { v.bob = e.target.checked; persist(); };
}
const GAME_VERSION = '3.0';
/* ============================================================
   연습장: 5개 방으로 배우는 기본기 (서랍 → 숨기 → Rush → Screech → 탈출)
   ============================================================ */
const PR = { step: 0, t: 0, x0: 0, z0: 0, seen: false };
const PR_STEPS = [
  { text: '🎓 연습장이에요!<br><small style="font-size:15px">조이스틱으로 앞으로 걸어가 보세요</small>' },
  { text: '🗄️ 서랍을 열어 보세요<br><small style="font-size:15px">가까이 가서 🖐️ 버튼!</small>' },
  { text: '🚪 옷장에 숨어 보세요<br><small style="font-size:15px">옷장 가까이에서 🖐️ → 숨기</small>' },
  { text: '🚪 이제 🖐️로 나와 보세요' },
  { text: '다음 방으로 가세요!<br><small style="font-size:15px">문을 지나 앞으로</small>' },
  { text: '💡 곧 불이 깜빡여요!<br><small style="font-size:15px">그러면 바로 옷장에 숨으세요</small>' },
  { text: '🙈 Screech가 나타나요<br><small style="font-size:15px">나타나면 🙈 버튼을 재빨리 누르세요</small>' },
  { text: '마지막 방! 끝의 문까지 걸어가면 연습 끝이에요' }
];
function startPractice() {
  RUN.mode = 'practice';
  startRun();
  PR.step = 0; PR.t = 0; PR.x0 = P.x; PR.z0 = P.z; PR.seen = false;
  P.inv = ['lighter', 'bandage'];
  refreshInv();
  prSay();
}
function prSay() { SBX.banner(PR_STEPS[PR.step].text, 4200); }
function prNext() { PR.step++; PR.t = 0; PR.seen = false; if (PR.step < PR_STEPS.length) prSay(); }
function practiceFail(msg) {
  P.hp = P.maxHp; P.hide = null; UI.hide.style.display = 'none'; clearEntities();
  P.x = 0; P.z = rooms[P.cur] ? rooms[P.cur].z0 + 3 : 3;
  refreshHud();
  SBX.banner('😅 괜찮아요, 연습이니까요!<br><small style="font-size:15px">' + msg + '</small>', 2600);
  if (PR.step === 5 || PR.step === 6) { PR.t = 0; PR.seen = false; }
}
function practiceDone() {
  P.dead = true;
  RUN.mode = 'normal';
  let reward = 0;
  if (!S.set.practiceDone) { S.set.practiceDone = true; reward = 200; S.gold += reward; S.totalGold += reward; }
  Snd.win(); persist();
  UI.cur = 'dead'; UI.panel.style.display = 'flex';
  UI.box.innerHTML = '<div style="text-align:center"><h2 style="margin:0 0 6px">🎓 연습 완료!</h2><p>기본기를 모두 익혔어요.' + (reward ? '<br>🎁 첫 완료 보상 💰 ' + reward : '') + '</p>' +
    '<button class="btn g" id="prGo" style="font-size:17px">▶ 진짜 도전!</button> <button class="btn" id="prAg">🔁 다시 연습</button> <button class="btn" id="prLb">🏠 로비</button></div>';
  document.getElementById('prGo').onclick = () => { closePanel(); startRun(); };
  document.getElementById('prAg').onclick = () => { closePanel(); startPractice(); };
  document.getElementById('prLb').onclick = () => { P.mods = {}; showLobby(); };
}
function forcePracticeRush() {
  eventType = 'rush'; eventTimer = 4.5; flick = 4.5; codexSee('rush');
  SBX.banner('💡 불빛이 깜빡여요…<br><small style="font-size:16px">숨으세요! (옷장/침대 🖐️)</small>', 3200); Snd.warn();
}
UPDATE_HOOKS.push(function (dt) {
  if (!P.mods.practice || P.dead) return;
  PR.t += dt;
  const st = PR.step, R = rooms[P.cur];
  if (st === 0 && Math.hypot(P.x - PR.x0, P.z - PR.z0) > 4) prNext();
  else if (st === 1) {
    const used = rooms[0] && rooms[0].inter.some(o => o.type === 'drawer' && o.used);
    if (used) prNext();
  } else if (st === 2 && P.hide) prNext();
  else if (st === 3 && !P.hide) prNext();
  else if (st === 4 && P.cur >= 1) { prNext(); }
  else if (st === 5) {
    if (P.cur >= 2) { PR.step = 6; PR.t = 0; prSay(); return; }
    if (PR.t > 4 && !PR.seen && eventTimer <= 0 && !ents.length) { PR.seen = true; forcePracticeRush(); }
    if (PR.seen && eventTimer <= 0 && !ents.length && PR.t > 10) {
      SBX.toast('👏 잘 숨었어요!', '#86efac'); P.z = Math.max(P.z, (P.cur + 1) * RL - 4);
      PR.t = 0; PR.seen = false;
      if (P.cur === 1 && P.z > P.cur * RL + 20) { /* 다음 방으로 이동 유도 */ }
    }
  } else if (st === 6) {
    if (P.cur >= 3 && !screech && !PR.seen) { PR.seen = true; PR.t = 0; spawnScreech(); }
    if (PR.seen && !screech && PR.t > 3) { SBX.toast('👏 Screech를 쫓아냈어요!', '#86efac'); prNext(); }
  } else if (st === 7) {
    if (P.cur >= 4 && P.z > 5 * RL - 3) practiceDone();
  }
  if (P.hp < P.maxHp * 0.5) P.hp = P.maxHp;
});
/* ============================================================
   런 퍼크: 10번째 방과 보스를 넘을 때마다 3개 중 하나를 고르는 일회성 강화
   ============================================================ */
const PERKS = [
  { id: 'swift',   e: '🥾', n: '날랜 발',       desc: '이동 속도 +10%' },
  { id: 'thick',   e: '🧱', n: '단단한 피부',   desc: '받는 피해 -15%' },
  { id: 'greed',   e: '🤑', n: '탐욕',         desc: '골드 획득 +25%' },
  { id: 'pocket',  e: '🎒', n: '깊은 주머니',   desc: '아이템 슬롯 +1' },
  { id: 'ghost',   e: '👣', n: '고양이 걸음',   desc: '소리 감지 거리 -30%' },
  { id: 'vigor',   e: '❤️', n: '활력',         desc: '최대 체력 +25, 즉시 회복' },
  { id: 'owl',     e: '🦉', n: '올빼미 눈',     desc: '손전등이 6m 더 밝아져요' },
  { id: 'lucky',   e: '🍀', n: '행운',         desc: '서랍·상자에서 아이템 확률 ×2' },
  { id: 'mend',    e: '💊', n: '응급 처치',     desc: '새 방에 들어갈 때마다 체력 +5' },
  { id: 'seer',    e: '🔮', n: '예지',         desc: '이벤트 경고 시간 +1.5초' },
  { id: 'bulwark', e: '🛡️', n: '방패 수호',     desc: '방패 1개를 바로 얻어요' },
  { id: 'thrift',  e: '🏷️', n: '짠돌이',       desc: '상점·상인 가격 -20%' },
  { id: 'second',  e: '✝️', n: '신의 가호',     desc: '십자가 1개를 바로 얻어요' },
  { id: 'magnet',  e: '🧲', n: '자기장',       desc: '코인 줍는 범위가 넓어져요' }
];
function perkLv(id) { return (P.perks && P.perks[id]) | 0; }
function lootMul() { return 1 + perkLv('lucky'); }
function quietMul() { return Math.max(0.2, 1 - 0.15 * upLv('quiet') - 0.3 * perkLv('ghost') - (P.earT > 0 ? 0.4 : 0)) * (P.inFlood ? 1.25 : 1); }

START_HOOKS.push(function () {
  P.perks = {}; P.perkAsked = {};
  renderPerkChip();
});
function renderPerkChip() {
  if (!UI.perkChip) {
    UI.perkChip = el('div', { className: 'chip', style: 'left:10px;top:200px;font-size:14px;display:none' });
    document.getElementById('hud').appendChild(UI.perkChip);
  }
  const ids = Object.keys(P.perks || {});
  UI.perkChip.style.display = ids.length ? 'block' : 'none';
  UI.perkChip.textContent = ids.map(id => (PERKS.find(p => p.id === id) || { e: '?' }).e).join(' ');
}
function applyPerk(p) {
  P.perks[p.id] = 1;
  if (p.id === 'vigor') { P.maxHp += 25; P.hp = P.maxHp; }
  if (p.id === 'bulwark') P.shield = Math.max(P.shield, 1);
  if (p.id === 'second') { if (P.inv.length < slots()) { P.inv.push('crucifix'); S.items.crucifix = (S.items.crucifix | 0) + 1; persist(); } else SBX.toast('가방이 가득 찼어요'); }
  refreshInv(); refreshHud(); renderPerkChip();
  SBX.toast(p.e + ' 퍼크 획득: ' + p.n, '#fde047');
}
function offerPerk(reason) {
  if (P.mods.practice || P.dead) return;
  const pool = PERKS.filter(p => !P.perks[p.id]);
  if (pool.length < 2) return;
  const choices = [];
  while (choices.length < 3 && pool.length) choices.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  UI.cur = 'perk'; UI.panel.style.display = 'flex';
  let h = '<div style="text-align:center"><h3 style="margin:0 0 4px">✨ 퍼크 선택</h3><div style="font-size:12px;opacity:.75;margin-bottom:10px">' + reason + ' — 이번 판 동안만 적용돼요</div>';
  h += choices.map((p, k) => '<button class="btn" data-p="' + k + '" style="display:block;width:100%;margin:8px 0;padding:12px;text-align:left;background:#312e81"><span style="font-size:22px">' + p.e + '</span> <b>' + p.n + '</b><br><small style="opacity:.85">' + p.desc + '</small></button>').join('');
  h += '</div>';
  UI.box.innerHTML = h;
  UI.box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { closePanel(); applyPerk(choices[+b.dataset.p]); });
}
ENTER_HOOKS.push(function (i) {
  if (i === 9 && !P.perkAsked[9]) { P.perkAsked[9] = 1; offerPerk('10번째 방 도달'); }
  else if (i > 0 && bossKind(i - 1) && !P.perkAsked[i - 1]) { P.perkAsked[i - 1] = 1; offerPerk('보스를 돌파했어요'); }
  if (perkLv('mend') && P.hp < P.maxHp) { P.hp = Math.min(P.maxHp, P.hp + 5); refreshHud(); }
});
/* ============================================================
   일시정지: 이어하기 / 지도 / 도움말 / 포기 + 자동 일시정지(탭 전환·ESC)
   ============================================================ */
const VIS = {};            // 이번 판에 지나온 방 기록 {i: {t, p, m, v}}
START_HOOKS.push(function () { Object.keys(VIS).forEach(k => delete VIS[k]); giveUpArm = false; });
ENTER_HOOKS.push(function (i) {
  const R = rooms[i];
  if (!R) return;
  VIS[i] = { t: R.theme, p: R.puzzle ? R.puzzle.type : null, m: !!R.merchant, v: R.variant || null, b: bossKind(i) };
});
let giveUpArm = false;

PANEL_EXT.pause = function () {
  UI.cur = 'pause'; UI.panel.style.display = 'flex';
  const mods = Object.keys(P.mods).filter(k => P.mods[k] && MODS[k]).map(k => MODS[k].e + MODS[k].n).join(' · ');
  const perks = Object.keys(P.perks || {}).map(id => { const p = PERKS.find(x => x.id === id); return p ? p.e + p.n : ''; }).join(' · ');
  let h = '<div style="text-align:center"><h3 style="margin:0 0 6px">⏸️ 일시정지</h3>';
  h += '<table style="width:100%;font-size:13px;line-height:1.7;margin-bottom:8px"><tr><td>🚪 현재 방</td><td style="text-align:right">' + (P.cur + 1) + (rooms[P.cur] ? ' · ' + THEMES[rooms[P.cur].theme].n : '') + '</td></tr>' +
    '<tr><td>⏱️ 시간</td><td style="text-align:right">' + fmtTime(P.runT || 0) + '</td></tr>' +
    '<tr><td>💰 이번 판</td><td style="text-align:right">+' + SBX.fmt(P.run) + '</td></tr>' +
    '<tr><td>❤️ 체력</td><td style="text-align:right">' + Math.ceil(P.hp) + ' / ' + P.maxHp + '</td></tr>' +
    '<tr><td>😈 난이도</td><td style="text-align:right">' + diff().n + (P.mods.endless ? ' · ♾️' : '') + '</td></tr></table>';
  if (mods) h += '<div style="font-size:12px;opacity:.85;margin-bottom:4px">⚔️ ' + mods + '</div>';
  if (perks) h += '<div style="font-size:12px;opacity:.85;margin-bottom:4px">✨ ' + perks + '</div>';
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">' +
    btn('▶ 계속하기', 'g', 'psGo', 'style="grid-column:span 2;font-size:17px;padding:12px"') +
    btn('🗺️ 지도', '', 'psMap') + btn('⚙️ 설정', '', 'psSet') + btn('❓ 도움말', '', 'psHelp') + btn(giveUpArm ? '정말 포기?' : '🏳️ 포기', 'r', 'psGive') + '</div></div>';
  UI.box.innerHTML = h;
  const back = () => { const x = document.getElementById('pX'); if (x) x.onclick = () => { PANEL_EXT.pause(); }; };
  document.getElementById('psGo').onclick = () => { giveUpArm = false; closePanel(); };
  document.getElementById('psMap').onclick = () => { UI.cur = 'map'; renderMap(); back(); };
  document.getElementById('psSet').onclick = () => { UI.cur = 'set'; renderSet(); back(); };
  document.getElementById('psHelp').onclick = () => { UI.cur = 'help'; PANEL_EXT.help(); back(); };
  document.getElementById('psGive').onclick = () => {
    if (!giveUpArm) { giveUpArm = true; PANEL_EXT.pause(); return; }
    giveUpArm = false; closePanel(); P.killedBy = ''; die('🏳️ 도전을 포기했어요');
  };
};

// ---------- 지도 ----------
function renderMap() {
  const base = P.mods.endless ? Math.floor(P.cur / 100) * 100 : 0;
  let h = head('🗺️ 호텔 지도 <small style="opacity:.7">' + (base + 1) + ' ~ ' + (base + 100) + '번 방</small>');
  h += '<div style="display:grid;grid-template-columns:repeat(10,1fr);gap:3px;font-size:15px;text-align:center">';
  for (let k = 0; k < 100; k++) {
    const i = base + k, v = VIS[i];
    let cell = '·', bg = '#ffffff0d';
    if (v) {
      cell = v.b ? '👑' : v.m ? '🛒' : v.p ? '🧩' : (THEME_ICON[v.t] || '🚪');
      bg = '#ffffff22';
    } else if (bossKind(i)) { cell = '👑'; bg = '#ffffff06'; }
    else if (isMerchantRoom(i)) { cell = '🛒'; bg = '#ffffff06'; }
    const here = i === P.cur;
    h += '<div style="padding:3px 0;border-radius:6px;background:' + bg + ';' + (here ? 'outline:2px solid #fde047;' : '') + (v || bossKind(i) || isMerchantRoom(i) ? '' : 'opacity:.4;') + '" title="' + (i + 1) + '">' + cell + '</div>';
  }
  h += '</div><div style="font-size:11px;opacity:.7;margin-top:8px;line-height:1.6">👑 보스 · 🛒 상인(12방마다) · 🧩 퍼즐 방 · 노란 테두리 = 현재 위치<br>지나간 방만 어떤 곳인지 표시돼요</div>';
  UI.box.innerHTML = h; bindX();
}

// ---------- 자동 일시정지 (탭을 떠나거나 ESC) ----------
document.addEventListener('visibilitychange', () => { if (document.hidden && !P.dead && !UI.cur && P.runT > 0) openPanel('pause'); });
addEventListener('keydown', e => {
  if (e.code !== 'Escape') return;
  if (UI.cur === 'pause') { closePanel(); return; }
  if (!P.dead && !UI.cur) openPanel('pause');
});
/* ============================================================
   탐험 일지: 방문한 테마 / 은신처 / 만난 NPC / 환경 위험 / 이벤트 기록
   + 이 기능들에 맞는 업적·칭호
   ============================================================ */
const SPOT_NAMES = { barrel: '🛢️ 큰 통', crate: '📦 상자 더미', dumb: '🛗 덤웨이터', fridge: '🧊 냉장고', confess: '⛪ 고해소', shelf: '📚 책장 틈', bush: '🌿 덤불', piano: '🎹 피아노 밑', toybox: '🧸 장난감 상자', trunk: '🧳 낡은 트렁크', mirrorBox: '🪞 거울 뒤' };
const NPC_NAMES = { spirit: '💫 안내 영혼', cook: '🍳 요리사', doctor: '🩺 의사', reflex: '🔴 반응속도 콘솔' };
const HAZ_NAMES = { gas: '☠️ 독가스', flood: '🌊 침수', fires: '🔥 불길' };
const EVT2_NAMES = { blackout: '💡 정전', quake: '🌍 지진', storm: '⛈️ 폭풍우' };

function mark(tab, key) {
  S[tab] = S[tab] || {};
  if (!S[tab][key]) { S[tab][key] = 0; }
  S[tab][key]++;
}
// NPC 상호작용 집계
['spirit', 'cook', 'doctor', 'reflex'].forEach(t => {
  const f = INTER_EXT[t];
  INTER_EXT[t] = function (o) { mark('npcMet', t); persist(); return f(o); };
});
// 위험 구역 최초 진입 기록
ENTER_HOOKS.push(function (i) {
  const R = rooms[i];
  if (!R) return;
  if (R.gas) mark('hazSeen', 'gas');
  if (R.flood) mark('hazSeen', 'flood');
  if (R.fires) mark('hazSeen', 'fires');
});
// 이벤트 집계
['startBlackout', 'startQuake', 'startStorm'].forEach(n => {
  const f = window[n];
  const key = { startBlackout: 'blackout', startQuake: 'quake', startStorm: 'storm' }[n];
  const w = function () { mark('evt2', key); return f.apply(null, arguments); };
  if (n === 'startBlackout') startBlackout = w; else if (n === 'startQuake') startQuake = w; else startStorm = w;
});

PANEL_EXT.journal = function () {
  UI.cur = 'journal'; UI.panel.style.display = 'flex';
  const section = (title, names, store) => {
    const have = Object.keys(names).filter(k => (S[store] || {})[k]).length;
    return '<div style="margin:10px 0 4px;font-weight:bold">' + title + ' <small style="opacity:.6">' + have + ' / ' + Object.keys(names).length + '</small></div>' +
      Object.keys(names).map(k => {
        const n = (S[store] || {})[k] | 0;
        return '<div style="display:flex;justify-content:space-between;font-size:13px;margin:2px 0;opacity:' + (n ? 1 : 0.4) + '"><span>' + (n ? names[k] : '❔ ???') + '</span><span>' + (n ? n + '회' : '') + '</span></div>';
      }).join('');
  };
  const themeNames = {}; THEME_IDS.forEach(t => themeNames[t] = '🏨 ' + (THEMES[t].n || t));
  let h = head('🧭 탐험 일지');
  h += '<div style="font-size:12px;opacity:.7;margin-bottom:6px">직접 겪어 본 것들이 기록돼요.</div>';
  h += section('🏨 방문한 구역', themeNames, 'themesSeen');
  h += section('🕳️ 은신처', SPOT_NAMES, 'spotsUsed');
  h += section('🧑 만난 사람들', NPC_NAMES, 'npcMet');
  h += section('⚠️ 환경 위험', HAZ_NAMES, 'hazSeen');
  h += section('🌩️ 돌발 사건', EVT2_NAMES, 'evt2');
  h += '<div style="margin-top:10px;font-size:13px">🪙 주운 저주받은 동전 <b>' + (S.cursedCoins | 0) + '</b>개 · 💰 요리 구매 <b>' + (S.cookBuys | 0) + '</b>회</div>';
  UI.box.innerHTML = h; bindX();
};

// 로비에 일지 버튼 추가
const _showLobby0 = showLobby;
showLobby = function () {
  _showLobby0();
  if (UI.cur !== 'lobby') return;
  const box = UI.box.firstElementChild || UI.box;
  const b = document.createElement('button');
  b.className = 'btn'; b.id = 'bJr'; b.textContent = '🧭 탐험 일지'; b.style.cssText = 'font-size:12px;margin-top:6px;width:100%';
  box.appendChild(b);
  b.onclick = () => { UI.cur = 'journal'; PANEL_EXT.journal(); const x = document.getElementById('pX'); if (x) x.onclick = showLobby; };
};

// ---------- 업적 / 칭호 ----------
const _cnt = o => Object.keys(o || {}).length;
ACH.push(
  { id: 'spot5', t: '은신처 5종 이용', test: s => _cnt(s.spotsUsed) >= 5, r: 120 },
  { id: 'spot11', t: '은신처 11종 모두 이용', test: s => _cnt(s.spotsUsed) >= 11, r: 400 },
  { id: 'npc4', t: 'NPC 4종 모두 만나기', test: s => _cnt(s.npcMet) >= 4, r: 200 },
  { id: 'hazAll', t: '환경 위험 3종 모두 겪기', test: s => _cnt(s.hazSeen) >= 3, r: 150 },
  { id: 'evt3', t: '돌발 사건 3종 모두 겪기', test: s => _cnt(s.evt2) >= 3, r: 200 },
  { id: 'coin5', t: '저주받은 동전 5개 줍기', test: s => (s.cursedCoins | 0) >= 5, r: 120 },
  { id: 'spirit3', t: '안내 영혼 축복 3번', test: s => ((s.npcMet || {}).spirit | 0) >= 3, r: 100 },
  { id: 'cook3', t: '요리사에게 3번 말 걸기', test: s => ((s.npcMet || {}).cook | 0) >= 3, r: 100 },
  { id: 'reflexFast', t: '반응속도 350ms 이내', test: s => (s.reflexBest | 0) > 0 && s.reflexBest < 350, r: 250 },
  { id: 'themes16', t: '16개 구역 모두 방문', test: s => _cnt(s.themesSeen) >= 16, r: 500 }
);
D_TITLES.push(
  { n: '숨바꼭질 달인', cond: '은신처 11종 이용', test: s => _cnt(s.spotsUsed) >= 11 },
  { n: '호텔 인맥왕', cond: 'NPC 4종 모두 만나기', test: s => _cnt(s.npcMet) >= 4 },
  { n: '지도 제작자', cond: '16개 구역 방문', test: s => _cnt(s.themesSeen) >= 16 }
);
/* ============================================================
   런 임무: 런이 시작되면 임무 2개가 주어지고, 달성하면 골드를 받아요.
   진행도는 저장 데이터(S)와 런 시작 시점의 값을 비교해서 계산한다.
   ============================================================ */
const QUEST_POOL = [
  { id: 'qHide', t: n => '옷장·은신처에 ' + n + '번 숨기', n: [3, 5], r: 60, cnt: () => S.hides },
  { id: 'qPuz', t: n => '퍼즐 ' + n + '개 풀기', n: [1, 2], r: 90, cnt: () => S.puzzles | 0 },
  { id: 'qGold', t: n => '이번 런에서 골드 ' + n + ' 모으기', n: [150, 300], r: 80, cnt: () => P.run, abs: true },
  { id: 'qRoom', t: n => n + '번째 방까지 가기', n: [12, 20], r: 100, cnt: () => P.max + 1, abs: true },
  { id: 'qItem', t: n => '아이템 ' + n + '개 사용하기', n: [2, 4], r: 70, cnt: () => S.itemsUsed | 0 },
  { id: 'qEyes', t: n => 'Eyes를 ' + n + '번 피하기', n: [1, 2], r: 110, cnt: () => S.eyesAvoided | 0 },
  { id: 'qVase', t: n => '꽃병 ' + n + '개 깨기', n: [2, 4], r: 70, cnt: () => S.vases | 0 },
  { id: 'qSecret', t: n => '비밀 방 ' + n + '곳 찾기', n: [1, 2], r: 130, cnt: () => S.secrets | 0 },
  { id: 'qCoin', t: n => '바닥 동전 ' + n + '개 줍기', n: [3, 6], r: 60, cnt: () => S.coins | 0 },
  { id: 'qBook', t: n => '열람대의 책 ' + n + '권 읽기', n: [1, 2], r: 80, cnt: () => S.booksRead | 0 },
  { id: 'qWish', t: n => '소원 분수에 동전 던지기', n: [1, 1], r: 90, cnt: () => S.wishes | 0 },
  { id: 'qNpc', t: n => 'NPC ' + n + '명과 대화하기', n: [1, 3], r: 80, cnt: () => Object.values(S.npcMet || {}).reduce((a, b) => a + b, 0) }
];
const QST = { list: [], done: false };

function rollQuests() {
  const pool = QUEST_POOL.slice(), out = [];
  const q = P.mods.practice ? 0 : 2;
  for (let k = 0; k < q; k++) {
    const d = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    const n = d.n[0] === d.n[1] ? d.n[0] : d.n[0] + Math.floor(Math.random() * (d.n[1] - d.n[0] + 1));
    out.push({ id: d.id, text: d.t(n), need: n, base: d.abs ? 0 : d.cnt(), abs: !!d.abs, reward: Math.round(d.r * (1 + 0.3 * (n - d.n[0]) / Math.max(1, d.n[1] - d.n[0]))), done: false });
  }
  QST.list = out;
}
function qProgress(q) {
  const d = QUEST_POOL.find(x => x.id === q.id);
  const v = d.cnt() - q.base;
  return Math.max(0, Math.min(q.need, v));
}
START_HOOKS.push(function () { rollQuests(); drawQuestChip(); });

let qChip = null, qTick = 0;
function drawQuestChip() {
  if (!qChip) {
    qChip = el('div', { className: 'chip', style: 'left:10px;bottom:130px;font-size:11px;line-height:1.5;max-width:200px;display:none;cursor:pointer;opacity:.9' });
    document.getElementById('hud').appendChild(qChip);
    qChip.onclick = () => { if (!UI.cur) openPanel('quests'); };
  }
  if (!QST.list.length || P.dead) { qChip.style.display = 'none'; return; }
  qChip.style.display = 'block';
  qChip.innerHTML = '<b>📋 임무</b><br>' + QST.list.map(q => (q.done ? '✅ ' : '▫️ ') + q.text + ' <small>(' + qProgress(q) + '/' + q.need + ')</small>').join('<br>');
}
UPDATE_HOOKS.push(function (dt) {
  qTick += dt;
  if (qTick < 0.8) return;
  qTick = 0;
  let changed = false;
  QST.list.forEach(q => {
    if (q.done) return;
    if (qProgress(q) >= q.need) {
      q.done = true; changed = true;
      S.gold += q.reward; S.totalGold += q.reward; S.questsDone = (S.questsDone | 0) + 1; persist(); refreshHud();
      SBX.banner('📋 임무 완료!<br><small style="font-size:16px">' + q.text + '<br>💰 +' + q.reward + '</small>', 2600); Snd.win();
    }
  });
  if (changed || true) drawQuestChip();
});
PANEL_EXT.quests = function () {
  UI.cur = 'quests'; UI.panel.style.display = 'flex';
  let h = head('📋 이번 런 임무');
  if (!QST.list.length) h += '<div style="opacity:.7;font-size:13px">이번 런에는 임무가 없어요. (연습 모드)</div>';
  h += QST.list.map(q => {
    const p = qProgress(q), pct = Math.round(p / q.need * 100);
    return '<div style="margin:10px 0;padding:10px;background:#ffffff12;border-radius:10px"><div>' + (q.done ? '✅' : '▫️') + ' <b>' + q.text + '</b></div>' +
      '<div style="height:8px;background:#0006;border-radius:5px;margin:6px 0;overflow:hidden"><div style="height:100%;width:' + pct + '%;background:' + (q.done ? '#22c55e' : '#f59e0b') + '"></div></div>' +
      '<div style="font-size:12px;opacity:.8">' + p + ' / ' + q.need + ' · 보상 💰 ' + q.reward + '</div></div>';
  }).join('');
  h += '<div style="font-size:12px;opacity:.7;margin-top:6px">누적 임무 완료 ' + (S.questsDone | 0) + '회</div>';
  UI.box.innerHTML = h; bindX();
};
// 일시정지 패널에서도 열 수 있도록 ESC 메뉴에 버튼 추가
const _pauseDraw = PANEL_EXT.pause;
if (_pauseDraw) PANEL_EXT.pause = function () {
  _pauseDraw();
  const b = document.createElement('button');
  b.className = 'btn'; b.id = 'psQ'; b.textContent = '📋 임무'; b.style.cssText = 'margin-top:6px;width:100%';
  UI.box.appendChild(b);
  b.onclick = () => { UI.cur = 'quests'; PANEL_EXT.quests(); const x = document.getElementById('pX'); if (x) x.onclick = () => { UI.cur = 'pause'; PANEL_EXT.pause(); }; };
};
ACH.push(
  { id: 'q5', t: '임무 5번 완료', test: s => (s.questsDone | 0) >= 5, r: 150 },
  { id: 'q25', t: '임무 25번 완료', test: s => (s.questsDone | 0) >= 25, r: 600 }
);
D_TITLES.push({ n: '심부름꾼', cond: '임무 25번 완료', test: s => (s.questsDone | 0) >= 25 });
/* ============================================================
   추가 아이템 5종: 소음 방지 신발 / 진정차 / 랜턴 / 낡은 지도 / 모래시계 조각(정전 방지)
   ============================================================ */
Object.assign(ITEMS, {
  boots:   { e: '🥾', n: '소음 방지 신발', desc: '25초 동안 발소리가 매우 작아져요', price: 130, use: 'boots' },
  tea:     { e: '🍵', n: '진정차',         desc: '30초 동안 이벤트가 잠잠해지고 체력 +10', price: 110, use: 'tea' },
  lantern: { e: '🏮', n: '랜턴',           desc: '바닥에 내려놓으면 60초 동안 주변을 밝혀요', price: 90, use: 'lantern' },
  oldmap:  { e: '🗺️', n: '낡은 지도',      desc: '잠긴 방의 열쇠가 있는 방향과 거리를 알려줘요', price: 160, use: 'oldmap' },
  fuse:    { e: '🔌', n: '예비 퓨즈',      desc: '정전을 즉시 복구하고 이후 40초는 정전이 안 나요', price: 100, use: 'fuse' }
});
ITEM_CATS.escape.ids.push('boots', 'tea');
ITEM_CATS.utility.ids.push('lantern', 'oldmap', 'fuse');

const _useItemExt0 = useItemExt;
useItemExt = function (d) {
  switch (d.use) {
    case 'boots': P.earT = 25; SBX.banner('🥾 발소리가 작아졌어요', 1400); return true;
    case 'tea':
      P.calmT = Math.max(P.calmT | 0, 30); P.hp = Math.min(P.maxHp, P.hp + 10); refreshHud();
      if (eventTimer > 0) eventTimer += 20;
      SBX.banner('🍵 마음이 차분해져요', 1400); return true;
    case 'lantern': placeLantern(); return true;
    case 'oldmap': return readOldMap();
    case 'fuse':
      if (AMB2.blackoutT > 0) { AMB2.blackoutT = 0; P.darkT = 0; }
      AMB2.t = Math.max(AMB2.t, 40);
      P.fuseT = 40; SBX.banner('🔌 퓨즈를 갈아 끼웠어요', 1500); return true;
  }
  return _useItemExt0(d);
};

// 상태 타이머
UPDATE_HOOKS.push(function (dt) {
  if (P.earT > 0) P.earT -= dt;
  if (P.fuseT > 0) { P.fuseT -= dt; if (AMB2.blackoutT > 0) { AMB2.blackoutT = 0; } }
  if (P.calmT > 0 && P.fuseT <= 0) { /* calmT는 02m에서 감소 */ }
});
// 상태 표시줄에 새 효과 표시
const _statusExt1 = statusExt;
statusExt = function (bits) {
  _statusExt1(bits);
  if (P.earT > 0) bits.push('🥾' + Math.ceil(P.earT));
  if (P.calmT > 0) bits.push('🍵' + Math.ceil(P.calmT));
  if (P.fuseT > 0) bits.push('🔌' + Math.ceil(P.fuseT));
};

// ---------- 랜턴 ----------
const LANTERNS = [];
function placeLantern() {
  const m = new T.Group();
  m.add(Object.assign(new T.Mesh(new T.BoxGeometry(0.3, 0.45, 0.3), new T.MeshBasicMaterial({ color: 0xffd890 })), {}));
  m.position.set(P.x, 0.25, P.z);
  const l = new T.PointLight(0xffc870, 1.4, 16); l.position.set(P.x, 1, P.z);
  scene.add(m); scene.add(l);
  LANTERNS.push({ m, l, t: 60 });
  Snd.tone(300, 0.15, 'triangle', 0.05);
  SBX.toast('🏮 랜턴을 내려놓았어요');
}
UPDATE_HOOKS.push(function (dt) {
  for (let k = LANTERNS.length - 1; k >= 0; k--) {
    const L2 = LANTERNS[k];
    L2.t -= dt;
    L2.l.intensity = 1.4 * Math.min(1, L2.t / 6) * (0.92 + Math.random() * 0.08);
    if (L2.t <= 0 || Math.abs(L2.m.position.z - P.z) > RL * 2.2) { scene.remove(L2.m); scene.remove(L2.l); LANTERNS.splice(k, 1); }
  }
});
START_HOOKS.push(function () { LANTERNS.forEach(L2 => { scene.remove(L2.m); scene.remove(L2.l); }); LANTERNS.length = 0; P.earT = 0; P.fuseT = 0; });

// ---------- 낡은 지도 ----------
function readOldMap() {
  const R = rooms[P.cur];
  if (!R || !R.locked || R.open || P.key) { SBX.toast('열쇠가 필요한 방이 아니에요'); return false; }
  const k = R.inter.find(o => o.type === 'key' && !o.used);
  if (!k) { SBX.toast('이 방에서는 열쇠가 보이지 않아요'); return false; }
  const dx = k.x - P.x, dz = k.z - P.z, d = Math.round(Math.hypot(dx, dz));
  const rel = Math.atan2(dx, dz) - (SBX.yaw + Math.PI);
  const a = ((rel % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
  const dir = Math.abs(a) < Math.PI / 4 ? '앞쪽' : Math.abs(a) > Math.PI * 3 / 4 ? '뒤쪽' : a > 0 ? '왼쪽' : '오른쪽';
  SBX.banner('🗺️ 열쇠는 ' + dir + ' 약 ' + d + 'm<br><small style="font-size:15px">지도에 별이 표시돼요</small>', 2800);
  return true;
}
/* ============================================================
   도움말 추가 페이지 + 통계 패널 보강 + 도전 과제
   ============================================================ */
HELP_PAGES.push(
  { t: '🧑 NPC와 오브젝트', b: '• 💫 <b>안내 영혼</b>: 축복 3개 중 하나 선택<br>• 🍳 <b>요리사</b>(주방): 수프·도시락 판매<br>• 🩺 <b>의사</b>: 한 번 무료 치료<br>• 🔴 <b>반응속도 콘솔</b>(실험실 등): 초록불에 누르기<br>• 🎰 <b>슬롯머신</b>(카지노), ⛲ <b>소원 분수</b>(온실), 🕯️ <b>기도 제단</b>(예배당), 🎵 <b>축음기</b>(연회장), 📖 <b>열람대</b>(도서관), 🎶 <b>오르골</b>(아기방)' },
  { t: '🌩️ 환경 위험과 돌발 사건', b: '• ☠️ <b>독가스</b>: 구역을 빠르게 지나가세요<br>• 🌊 <b>침수</b>: 느려지고 소리가 커져요<br>• 🔥 <b>불길</b>(주방): 닿으면 큰 피해<br>• 💡 <b>정전</b>: 라이터·손전등을 켜세요<br>• 🌍 <b>지진</b>: 바닥의 붉은 원을 피하세요<br>• ⛈️ <b>폭풍우</b>: 번개 때 불이 깜빡여요 (Rush 아님)' },
  { t: '📋 임무와 은신처', b: '• 런이 시작되면 <b>임무 2개</b>가 주어져요. 달성하면 골드!<br>• 왼쪽 아래 📋 칩을 눌러 진행도를 확인하세요<br>• 은신처는 옷장·침대 말고도 통, 고해소, 냉장고, 피아노 밑 등 <b>11종</b>이 더 있어요<br>• 🧭 탐험 일지에서 발견한 것들을 모아 볼 수 있어요' }
);

// 통계 패널에 새 항목을 덧붙인다
const _renderStats0 = renderStats;
renderStats = function () {
  _renderStats0();
  const rows = [
    ['📋 완료한 임무', S.questsDone | 0], ['🎰 슬롯 당긴 횟수', S.slotPulls | 0], ['🎉 슬롯 대박', S.slotJackpots | 0],
    ['⛲ 소원 횟수', S.wishes | 0], ['📖 읽은 책', S.booksRead | 0], ['🎶 오르골 사용', S.mboxPlays | 0],
    ['🪙 저주받은 동전', S.cursedCoins | 0], ['⚡ 최고 반응속도', S.reflexBest ? S.reflexBest + 'ms' : '-'],
    ['🍳 요리 구매', S.cookBuys | 0], ['🕳️ 이용한 은신처', Object.keys(S.spotsUsed || {}).length + ' / ' + Object.keys(SPOT_NAMES).length]
  ];
  const t = document.createElement('div');
  t.innerHTML = '<hr style="opacity:.2"><b>🆕 새 기능 기록</b><table style="width:100%;font-size:14px;line-height:1.8">' + rows.map(r => '<tr><td>' + r[0] + '</td><td style="text-align:right">' + r[1] + '</td></tr>').join('') + '</table>';
  UI.box.appendChild(t);
};

ACH.push(
  { id: 'jack3', t: '슬롯머신 대박 3번', test: s => (s.slotJackpots | 0) >= 3, r: 400 },
  { id: 'wish5', t: '소원 분수에 5번 빌기', test: s => (s.wishes | 0) >= 5, r: 150 },
  { id: 'book10', t: '열람대의 책 10권', test: s => (s.booksRead | 0) >= 10, r: 200 },
  { id: 'mbox5', t: '오르골 5번 켜기', test: s => (s.mboxPlays | 0) >= 5, r: 120 },
  { id: 'cook10', t: '요리사에게서 10번 구매', test: s => (s.cookBuys | 0) >= 10, r: 250 }
);
/* ============================================================
   🗓️ 주간 목표: 매주 월요일에 새로 시작하는 8개 목표.
   - 저장 데이터(S)의 누적 값을 그 주 시작 때 찍어 두고, 차이로 진행도를 계산해요.
   ============================================================ */
Object.assign(S, { wk: { key: '', base: {}, claimed: {}, bonus: false }, roomsTotal: 0, deathBy: {}, deathRoom: {}, expClaim: {}, fort: { day: '', pending: false, rerolled: false, used: 0, log: [] } });
const _mergeSaveW = mergeSave;
mergeSave = function (save) {
  _mergeSaveW(save);
  S.wk = Object.assign({ key: '', base: {}, claimed: {}, bonus: false }, S.wk || {});
  if (!S.wk.base || typeof S.wk.base !== 'object') S.wk.base = {};
  if (!S.wk.claimed || typeof S.wk.claimed !== 'object') S.wk.claimed = {};
  ['deathBy', 'deathRoom', 'expClaim'].forEach(k => { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });
  S.fort = Object.assign({ day: '', pending: false, rerolled: false, used: 0, log: [] }, S.fort || {});
  if (!Array.isArray(S.fort.log)) S.fort.log = [];
};

function dayStr() { return new Date().toISOString().slice(0, 10); }
function weekKey() {
  const d = new Date();
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return t.getUTCFullYear() + '-W' + String(Math.ceil(((t - y0) / 86400000 + 1) / 7)).padStart(2, '0');
}
const WEEK_GOALS = [
  { id: 'wRuns', t: '이번 주 8번 도전하기', k: 'runs', n: 8, r: 250 },
  { id: 'wRooms', t: '이번 주 방 150개 지나가기', k: 'roomsTotal', n: 150, r: 400 },
  { id: 'wPuz', t: '이번 주 퍼즐 8개 풀기', k: 'puzzles', n: 8, r: 350 },
  { id: 'wHide', t: '이번 주 숨기 25번', k: 'hides', n: 25, r: 250 },
  { id: 'wGold', t: '이번 주 골드 1,500 모으기', k: 'totalGold', n: 1500, r: 400 },
  { id: 'wItem', t: '이번 주 아이템 12개 쓰기', k: 'itemsUsed', n: 12, r: 250 },
  { id: 'wRush', t: '이번 주 Rush 15번 피하기', k: 'rushDodged', n: 15, r: 300 },
  { id: 'wSecret', t: '이번 주 비밀 방 3곳 찾기', k: 'secrets', n: 3, r: 450 }
];
function weekRoll() {
  const k = weekKey();
  if (S.wk.key === k) return;
  const base = {};
  WEEK_GOALS.forEach(g => { base[g.k] = S[g.k] | 0; });
  S.wk = { key: k, base, claimed: {}, bonus: false };
  persist();
}
function weekProg(g) { weekRoll(); return Math.max(0, Math.min(g.n, (S[g.k] | 0) - (S.wk.base[g.k] | 0))); }
function weekDone(g) { return weekProg(g) >= g.n; }
function weekAllClaimed() { return WEEK_GOALS.every(g => S.wk.claimed[g.id]); }
function weekReady() { weekRoll(); return WEEK_GOALS.some(g => weekDone(g) && !S.wk.claimed[g.id]) || (weekAllClaimed() && !S.wk.bonus); }
function weekClaim(id) {
  const g = WEEK_GOALS.find(x => x.id === id);
  if (!g || !weekDone(g) || S.wk.claimed[id]) return false;
  S.wk.claimed[id] = 1;
  S.gold += g.r;
  Snd.gold();
  SBX.toast('🗓️ 주간 목표 완료! 💰 +' + g.r, '#fde047');
  persist(); refreshHud();
  return true;
}
function weekBonus() {
  if (!weekAllClaimed() || S.wk.bonus) return false;
  S.wk.bonus = true;
  S.gold += 1200;
  S.items.crucifix = (S.items.crucifix | 0) + 1;
  Snd.win();
  SBX.toast('🎊 주간 목표 올클리어! 💰 +1200 · ✝️ 십자가 1개', '#fde047');
  persist(); refreshHud();
  return true;
}
ENTER_HOOKS.push(function (i) {
  if (P.mods && P.mods.practice) return;
  if (!(i > (weekSeenMax))) return;
  weekSeenMax = i;
  S.roomsTotal = (S.roomsTotal | 0) + 1;
});
let weekSeenMax = -1;
START_HOOKS.push(function () { weekSeenMax = -1; weekRoll(); });

PANEL_EXT.weekly = function () {
  UI.cur = 'weekly'; UI.panel.style.display = 'flex';
  weekRoll();
  const done = WEEK_GOALS.filter(g => S.wk.claimed[g.id]).length;
  let h = head('🗓️ 주간 목표');
  h += '<div style="font-size:12px;opacity:.7;margin-bottom:6px">' + S.wk.key + ' · 월요일마다 새로 시작 · ' + done + '/' + WEEK_GOALS.length + ' 완료</div>';
  h += WEEK_GOALS.map(g => {
    const v = weekProg(g), claimed = !!S.wk.claimed[g.id];
    const right = claimed ? '<small>받음 ✅</small>' : weekDone(g) ? btn('💰 ' + g.r, 'g', '', 'data-wc="' + g.id + '" style="padding:3px 8px"') : '<small style="opacity:.7">' + SBX.fmt(v) + '/' + SBX.fmt(g.n) + '</small>';
    return '<div style="margin:7px 0;padding:8px 10px;background:#ffffff12;border-radius:10px"><div style="display:flex;justify-content:space-between;align-items:center"><span>' + g.t + '</span>' + right + '</div>' +
      '<div style="height:7px;background:#0006;border-radius:5px;margin-top:5px;overflow:hidden"><div style="height:100%;width:' + Math.round(v / g.n * 100) + '%;background:' + (claimed ? '#64748b' : '#38bdf8') + '"></div></div></div>';
  }).join('');
  h += btn(S.wk.bonus ? '올클리어 보상 받음 ✅' : '🎊 올클리어 보상 (💰 1,200 + ✝️)', 'o', 'wkBonus', 'style="width:100%;margin-top:6px" ' + (!weekAllClaimed() || S.wk.bonus ? 'disabled' : ''));
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-wc]').forEach(b => b.onclick = () => { weekClaim(b.dataset.wc); PANEL_EXT.weekly(); });
  document.getElementById('wkBonus').onclick = () => { weekBonus(); PANEL_EXT.weekly(); };
};
ACH.push(
  { id: 'wk1', t: '주간 목표 올클리어', test: s => !!(s.wk && s.wk.bonus), r: 500 },
  { id: 'rt500', t: '방 500개 지나가기 (누적)', test: s => (s.roomsTotal | 0) >= 500, r: 300 },
  { id: 'rt3000', t: '방 3,000개 지나가기 (누적)', test: s => (s.roomsTotal | 0) >= 3000, r: 1200 }
);
/* ============================================================
   🍀 오늘의 행운 부적: 하루에 한 번 부적을 받아 다음 도전에 적용해요.
   - 부적 종류는 날짜로 정해지고, 100골드를 내면 하루 한 번 바꿀 수 있어요.
   ============================================================ */
const FORTUNES = [
  { id: 'light', e: '🕯️', n: '촛불의 가호', d: '시작할 때 90초 동안 주변이 밝아져요', fx: () => { P.lightT = Math.max(P.lightT || 0, 90); } },
  { id: 'swift', e: '👟', n: '바람의 신발', d: '시작할 때 25초 동안 빠르게 달려요', fx: () => { P.speedT = Math.max(P.speedT || 0, 25); } },
  { id: 'hp', e: '💗', n: '튼튼한 심장', d: '이번 도전은 체력이 20 더 많아요', fx: () => { P.maxHp += 20; P.hp = P.maxHp; } },
  { id: 'gold', e: '🪙', n: '부자의 동전', d: '이번 도전에 골드 80을 미리 받아요', fx: () => { P.run += 80; } },
  { id: 'bandage', e: '🩹', n: '구급 주머니', d: '붕대를 하나 받아요', fx: () => { addItem('bandage'); } },
  { id: 'flare', e: '🎇', n: '별빛 신호', d: '조명탄을 하나 받아요', fx: () => { addItem('flare'); } },
  { id: 'quiet', e: '🤫', n: '고요한 숨', d: '시작할 때 60초 동안 발소리가 작아져요', fx: () => { P.earT = Math.max(P.earT || 0, 60); } },
  { id: 'lucky', e: '🍀', n: '네잎클로버', d: '이번 도전은 보물이 더 자주 나와요', fx: () => { P.perks = P.perks || {}; P.perks.lucky = (P.perks.lucky | 0) + 1; } }
];
function fortuneIndex(rerolled) {
  let h = 2166136261;
  const s = 'fort:' + dayStr() + (rerolled ? ':r' : '');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % FORTUNES.length;
}
function fortuneToday() {
  if (S.fort.day !== dayStr()) S.fort = Object.assign(S.fort, { day: dayStr(), pending: false, rerolled: false });
  let i = fortuneIndex(S.fort.rerolled);
  if (S.fort.rerolled && i === fortuneIndex(false)) i = (i + 1) % FORTUNES.length;
  return FORTUNES[i];
}
function fortuneToggle() {
  fortuneToday();
  S.fort.pending = !S.fort.pending;
  persist();
  return S.fort.pending;
}
function fortuneReroll() {
  fortuneToday();
  if (S.fort.rerolled) return SBX.toast('오늘은 이미 바꿨어요');
  if (S.gold < 100) return SBX.toast('골드가 부족해요');
  S.gold -= 100;
  S.fort.rerolled = true;
  persist(); refreshHud();
}
START_HOOKS.push(function () {
  fortuneToday();
  if (!S.fort.pending || (P.mods && P.mods.practice)) return;
  const f = fortuneToday();
  S.fort.pending = false;
  S.fort.used = (S.fort.used | 0) + 1;
  S.fort.log.unshift(f.e + ' ' + f.n + ' · ' + dayStr());
  if (S.fort.log.length > 6) S.fort.log.length = 6;
  try { f.fx(); } catch (e) { console.log('fortune', e); }
  persist(); refreshHud();
  setTimeout(() => SBX.toast(f.e + ' ' + f.n + ' 적용! ' + f.d, '#86efac'), 900);
});
PANEL_EXT.fortune = function () {
  UI.cur = 'fortune'; UI.panel.style.display = 'flex';
  const f = fortuneToday();
  let h = head('🍀 오늘의 행운 부적');
  h += '<div style="text-align:center;margin:8px 0"><div style="font-size:54px">' + f.e + '</div><div style="font-size:19px;font-weight:900">' + f.n + '</div><div style="font-size:13px;opacity:.85;margin-top:4px">' + f.d + '</div></div>';
  h += btn(S.fort.pending ? '✅ 다음 도전에 적용돼요 (누르면 취소)' : '🍀 다음 도전에 적용하기', S.fort.pending ? 'g' : 'o', 'ftGo', 'style="width:100%;margin:6px 0"');
  h += btn(S.fort.rerolled ? '오늘은 이미 바꿨어요' : '🎲 다른 부적으로 바꾸기 (💰 100)', '', 'ftRe', 'style="width:100%" ' + (S.fort.rerolled ? 'disabled' : ''));
  h += '<div style="font-size:11px;opacity:.7;margin-top:8px;line-height:1.6">연습 모드에서는 적용되지 않아요. 부적은 도전을 시작할 때 한 번 사용돼요.<br>오늘까지 부적으로 시작한 도전: ' + (S.fort.used | 0) + '번</div>';
  h += '<hr style="opacity:.2"><b>📜 최근에 쓴 부적</b><div style="font-size:12px;line-height:1.7;margin-top:4px">' + (S.fort.log.length ? S.fort.log.join('<br>') : '<span style="opacity:.6">아직 없어요</span>') + '</div>';
  UI.box.innerHTML = h; bindX();
  document.getElementById('ftGo').onclick = () => { fortuneToggle(); PANEL_EXT.fortune(); };
  document.getElementById('ftRe').onclick = () => { fortuneReroll(); PANEL_EXT.fortune(); };
};
ACH.push(
  { id: 'ft5', t: '행운 부적으로 5번 시작', test: s => !!(s.fort && s.fort.used >= 5), r: 200 },
  { id: 'ft30', t: '행운 부적으로 30번 시작', test: s => !!(s.fort && s.fort.used >= 30), r: 900 }
);
/* ============================================================
   📈 도전 분석 + ☠️ 사망 지도
   - 최근 12번의 도전으로 승률 · 평균 방 · 흐름을 보여주고,
   - 어느 구간에서 · 무엇에게 쓰러지는지 기록해서 조언을 해줘요.
   ============================================================ */
const KILLER_NAMES = {
  poison: '☠️ 독', gas: '☠️ 독가스', fire: '🔥 불길', warden: '👮 감시자', twin: '👯 쌍둥이', mimic: '🎁 미믹', surge: '⚡ 전류', wraith: '👻 Wraith',
  quake: '🌍 지진', slot: '🎰 슬롯머신', rush: '💨 Rush', ambush: '🌀 Ambush', seek: '👁️ Seek', eyes: '👀 Eyes', screech: '😱 Screech', halt: '🛑 Halt',
  figure: '🧟 Figure', other: '❔ 그 밖에'
};
const _dieBase = die;
die = function (msg) {
  const wasAlive = !P.dead && !(P.mods && P.mods.practice);
  const key = P.killedBy || 'other', room = P.cur | 0;
  _dieBase(msg);
  if (wasAlive && P.dead) {
    S.deathBy[key] = (S.deathBy[key] | 0) + 1;
    const bucket = Math.min(9, Math.floor((room % 100) / 10));
    S.deathRoom[bucket] = (S.deathRoom[bucket] | 0) + 1;
    persist();
  }
};
function histStats() {
  const h = S.hist || [];
  const n = h.length;
  if (!n) return null;
  const sum = k => h.reduce((a, r) => a + (+r[k] || 0), 0);
  const wins = h.filter(r => r.w).length;
  const byDiff = {};
  h.forEach(r => { const d = byDiff[r.d] || (byDiff[r.d] = { n: 0, w: 0, r: 0 }); d.n++; d.w += r.w ? 1 : 0; d.r += +r.r || 0; });
  const rooms = h.map(r => +r.r || 0).reverse();
  return { n, wins, rooms: sum('r') / n, gold: sum('g') / n, time: sum('t') / n, best: Math.max(...rooms), worst: Math.min(...rooms), byDiff, series: rooms };
}
function spark(vals) {
  const bars = '▁▂▃▄▅▆▇█';
  const mx = Math.max(...vals, 1);
  return vals.map(v => bars[Math.min(7, Math.floor(v / mx * 7.999))]).join('');
}
function deathTop() {
  const e = Object.entries(S.deathBy).sort((a, b) => b[1] - a[1]);
  return e.slice(0, 5);
}
function worstBucket() {
  let best = -1, n = 0;
  for (let i = 0; i < 10; i++) if ((S.deathRoom[i] | 0) > n) { n = S.deathRoom[i]; best = i; }
  return best < 0 ? null : { b: best, n };
}
function analysisAdvice(st) {
  const out = [];
  if (!st) return ['한 번 도전하면 분석이 시작돼요'];
  if (st.wins / st.n >= 0.4) out.push('🏆 탈출 성공이 많아요! 어려운 난이도에 도전해 보세요.');
  if (st.rooms < 20) out.push('🚪 초반에 쓰러지는 편이에요. 옷장 위치를 먼저 봐 두고, 붕대와 라이터를 챙기세요.');
  else if (st.rooms < 50) out.push('📚 중반 방에서 자주 멈춰요. 퍼즐 방에서는 서두르지 말고 단서를 모아 보세요.');
  else if (st.wins === 0) out.push('👑 후반까지 와요! 보스 방 전에 십자가와 체력을 꼭 채워 두세요.');
  if (st.gold < 150) out.push('💰 한 판에 모으는 골드가 적어요. 바닥의 동전과 서랍을 꼼꼼히 열어 보세요.');
  const wb = worstBucket();
  if (wb) out.push('☠️ ' + (wb.b * 10 + 1) + '~' + (wb.b * 10 + 10) + '번 방에서 가장 많이 쓰러졌어요 (' + wb.n + '번).');
  const top = deathTop()[0];
  if (top) out.push('🎯 가장 많이 쓰러진 이유: ' + (KILLER_NAMES[top[0]] || top[0]) + ' (' + top[1] + '번)');
  return out;
}
PANEL_EXT.analysis = function () {
  UI.cur = 'analysis'; UI.panel.style.display = 'flex';
  const st = histStats();
  let h = head('📈 도전 분석');
  if (!st) {
    h += '<div style="opacity:.75;font-size:13px">아직 끝난 도전이 없어요. 한 번 해 보고 다시 와요!</div>';
    UI.box.innerHTML = h; bindX(); return;
  }
  h += '<div style="font-size:12px;opacity:.7">최근 ' + st.n + '번 도전 기준</div>';
  h += '<table style="width:100%;font-size:14px;line-height:1.9"><tr><td>🏆 탈출</td><td style="text-align:right">' + st.wins + '/' + st.n + ' (' + Math.round(st.wins / st.n * 100) + '%)</td></tr>' +
    '<tr><td>🚪 평균 방</td><td style="text-align:right">' + st.rooms.toFixed(1) + '번째</td></tr>' +
    '<tr><td>💰 평균 골드</td><td style="text-align:right">' + Math.round(st.gold) + '</td></tr>' +
    '<tr><td>⏱️ 평균 시간</td><td style="text-align:right">' + fmtTime(st.time) + '</td></tr>' +
    '<tr><td>📉 최저 · 📈 최고</td><td style="text-align:right">' + st.worst + ' · ' + st.best + '번째</td></tr></table>';
  h += '<hr style="opacity:.2"><b>📊 도달 방 흐름 (오래된 것 → 최근)</b><div style="font-size:24px;letter-spacing:2px;color:#38bdf8;margin-top:3px">' + spark(st.series) + '</div>';
  const dl = Object.keys(st.byDiff).map(k => (DIFFS[k] ? DIFFS[k].n : k) + ' ' + st.byDiff[k].n + '번 · 평균 ' + (st.byDiff[k].r / st.byDiff[k].n).toFixed(1) + '번째');
  h += '<div style="font-size:12px;opacity:.85;margin-top:4px;line-height:1.7">' + dl.join('<br>') + '</div>';
  h += '<hr style="opacity:.2"><b>☠️ 사망 지도 (방 번호 구간별)</b>';
  const mx = Math.max(1, ...Array.from({ length: 10 }, (_, i) => S.deathRoom[i] | 0));
  h += '<div style="margin-top:4px">' + Array.from({ length: 10 }, (_, i) => {
    const n = S.deathRoom[i] | 0;
    return '<div style="display:flex;align-items:center;gap:6px;font-size:11px;line-height:1.6"><span style="width:58px;opacity:.75">' + (i * 10 + 1) + '~' + (i * 10 + 10) + '</span><div style="flex:1;height:8px;background:#0006;border-radius:4px;overflow:hidden"><div style="height:100%;width:' + Math.round(n / mx * 100) + '%;background:#ef4444"></div></div><span style="width:22px;text-align:right">' + n + '</span></div>';
  }).join('') + '</div>';
  const top = deathTop();
  h += '<hr style="opacity:.2"><b>🎯 자주 쓰러진 이유 TOP</b><div style="font-size:13px;line-height:1.8;margin-top:3px">' + (top.length ? top.map(([k, n]) => (KILLER_NAMES[k] || k) + ' <small style="opacity:.7">' + n + '번</small>').join('<br>') : '<span style="opacity:.6">아직 기록이 없어요</span>') + '</div>';
  h += '<hr style="opacity:.2"><b>💡 조언</b>' + analysisAdvice(st).map(t => '<div style="font-size:13px;line-height:1.6;margin-top:4px">' + t + '</div>').join('');
  UI.box.innerHTML = h; bindX();
};
/* ============================================================
   🧭 탐험가 등급: 호텔에서 해 온 일을 점수로 모아 등급을 매기고, 등급이 오르면 보상을 받아요.
   ============================================================ */
const EXPLORER_RANKS = [
  { n: '견습 투숙객', em: '🛎️', min: 0, gold: 0 },
  { n: '방랑자', em: '🚶', min: 150, gold: 200 },
  { n: '탐험가', em: '🧭', min: 500, gold: 500 },
  { n: '숙련 탐험가', em: '🔦', min: 1100, gold: 900 },
  { n: '모험가', em: '🗝️', min: 2000, gold: 1500 },
  { n: '호텔 정복자', em: '🏨', min: 3500, gold: 2500 },
  { n: '전설의 투숙객', em: '👑', min: 6000, gold: 5000 }
];
const EXPLORER_PARTS = [
  { n: '🚪 최고 도달 방', v: s => (s.best | 0) * 3, d: '1방당 3점' },
  { n: '🏆 탈출 성공', v: s => (s.wins | 0) * 100, d: '1번당 100점' },
  { n: '📖 도감 발견', v: s => Object.keys(s.codex || {}).length * 5, d: '1종당 5점' },
  { n: '🏛️ 방문한 테마', v: s => Object.keys(s.themesSeen || {}).length * 10, d: '1곳당 10점' },
  { n: '🧩 푼 퍼즐', v: s => (s.puzzles | 0) * 4, d: '1개당 4점' },
  { n: '🕳️ 찾은 비밀 방', v: s => (s.secrets | 0) * 8, d: '1곳당 8점' },
  { n: '👑 쓰러뜨린 보스', v: s => (s.bosses | 0) * 20, d: '1번당 20점' },
  { n: '🏺 모은 유물', v: s => Object.keys(s.relics || {}).length * 15, d: '1개당 15점' },
  { n: '📝 읽은 쪽지', v: s => Object.keys(s.notes || {}).length * 3, d: '1장당 3점' },
  { n: '📋 임무 완료', v: s => (s.questsDone | 0) * 2, d: '1번당 2점' }
];
function explorerScore(s) {
  s = s || S;
  return EXPLORER_PARTS.reduce((a, p) => a + p.v(s), 0);
}
function explorerTier(score) {
  let t = 0;
  EXPLORER_RANKS.forEach((r, i) => { if (score >= r.min) t = i; });
  return t;
}
function explorerReady() {
  const t = explorerTier(explorerScore());
  for (let i = 1; i <= t; i++) if (!S.expClaim[i]) return true;
  return false;
}
function explorerClaim(i) {
  if (i < 1 || i > explorerTier(explorerScore()) || S.expClaim[i]) return false;
  S.expClaim[i] = 1;
  S.gold += EXPLORER_RANKS[i].gold;
  Snd.gold();
  SBX.toast(EXPLORER_RANKS[i].em + ' ' + EXPLORER_RANKS[i].n + ' 등급 보상! 💰 +' + EXPLORER_RANKS[i].gold, '#fde047');
  persist(); refreshHud();
  return true;
}
PANEL_EXT.explorer = function () {
  UI.cur = 'explorer'; UI.panel.style.display = 'flex';
  const score = explorerScore(), t = explorerTier(score), r = EXPLORER_RANKS[t], nx = EXPLORER_RANKS[t + 1];
  let h = head('🧭 탐험가 등급');
  h += '<div style="text-align:center;margin:6px 0"><div style="font-size:46px">' + r.em + '</div><div style="font-size:21px;font-weight:900">' + r.n + '</div><small style="opacity:.75">' + SBX.fmt(score) + '점' + (nx ? ' · 다음 등급까지 ' + SBX.fmt(nx.min - score) + '점' : ' · 최고 등급!') + '</small></div>';
  if (nx) h += '<div style="height:8px;background:#0006;border-radius:5px;overflow:hidden"><div style="height:100%;width:' + Math.round((score - r.min) / (nx.min - r.min) * 100) + '%;background:#f59e0b"></div></div>';
  h += '<hr style="opacity:.2"><b>🧮 점수 내역</b><table style="width:100%;font-size:13px;line-height:1.8;margin-top:3px">' +
    EXPLORER_PARTS.map(p => '<tr><td>' + p.n + ' <small style="opacity:.55">' + p.d + '</small></td><td style="text-align:right">' + SBX.fmt(p.v(S)) + '</td></tr>').join('') + '</table>';
  h += '<hr style="opacity:.2"><b>🎁 등급 보상</b>';
  EXPLORER_RANKS.forEach((x, i) => {
    if (!i) return;
    const got = !!S.expClaim[i], ok = i <= t;
    h += '<div style="display:flex;justify-content:space-between;align-items:center;margin:5px 0"><span>' + x.em + ' ' + x.n + ' <small style="opacity:.6">' + SBX.fmt(x.min) + '점</small></span>' +
      (got ? '<small>받음 ✅</small>' : ok ? btn('💰 ' + SBX.fmt(x.gold), 'g', '', 'data-xc="' + i + '" style="padding:3px 8px"') : '<small style="opacity:.55">🔒 💰 ' + SBX.fmt(x.gold) + '</small>') + '</div>';
  });
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-xc]').forEach(b => b.onclick = () => { explorerClaim(+b.dataset.xc); PANEL_EXT.explorer(); });
};
ACH.push(
  { id: 'xp2', t: '탐험가 등급 달성', test: s => explorerTier(explorerScore(s)) >= 2, r: 300 },
  { id: 'xp4', t: '모험가 등급 달성', test: s => explorerTier(explorerScore(s)) >= 4, r: 800 },
  { id: 'xp6', t: '전설의 투숙객 달성', test: s => explorerTier(explorerScore(s)) >= 6, r: 3000 }
);
D_TITLES.push(
  { n: '탐험가', cond: '탐험가 등급', test: s => explorerTier(explorerScore(s)) >= 2 },
  { n: '호텔 정복자', cond: '호텔 정복자 등급', test: s => explorerTier(explorerScore(s)) >= 5 },
  { n: '행운아', cond: '행운 부적 10번', test: s => !!(s.fort && s.fort.used >= 10) }
);
/* ============================================================
   🏅 더보기 허브: 임무 · 주간 목표 · 행운 부적 · 도전 분석 · 탐험가 등급을 한곳에서 열어요.
   - 오른쪽 위 버튼 줄에 🏅 버튼이 생기고, 받을 보상이 있으면 빨간 점이 떠요.
   ============================================================ */
const HUB_ITEMS = [
  ['quests', '📋', '이번 런 임무', () => false],
  ['weekly', '🗓️', '주간 목표', () => weekReady()],
  ['fortune', '🍀', '행운 부적', () => { fortuneToday(); return !S.fort.pending && !(P.mods && P.mods.practice); }],
  ['explorer', '🧭', '탐험가 등급', () => explorerReady()],
  ['analysis', '📈', '도전 분석', () => false]
];
function hubDot() { return HUB_ITEMS.some(it => { try { return it[3](); } catch (e) { return false; } }); }
PANEL_EXT.hub = function () {
  UI.cur = 'hub'; UI.panel.style.display = 'flex';
  let h = head('🏅 더보기');
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + HUB_ITEMS.map(it => {
    let dot = '';
    try { if (it[3]()) dot = ' <span style="color:#f87171">●</span>'; } catch (e) { /* 표시만 생략 */ }
    return btn(it[1] + ' ' + it[2] + dot, '', '', 'data-hub="' + it[0] + '" style="padding:12px;font-size:14px"');
  }).join('') + '</div>';
  h += '<div style="font-size:11px;opacity:.65;margin-top:10px;line-height:1.6">🧭 ' + EXPLORER_RANKS[explorerTier(explorerScore())].n + ' · 🗓️ ' + S.wk.key + ' · 🍀 부적 사용 ' + (S.fort.used | 0) + '번</div>';
  if (typeof hubTip === 'function') h += '<div style="font-size:12px;opacity:.85;margin-top:8px;padding:8px 10px;border-radius:10px;background:#ffffff10;line-height:1.6">💡 ' + hubTip() + '</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-hub]').forEach(b => b.onclick = () => {
    const key = b.dataset.hub;
    UI.cur = key;
    PANEL_EXT[key]();
    const x = document.getElementById('pX');
    if (x) x.onclick = () => { PANEL_EXT.hub(); };
  });
};
const _buildHudExtHub = buildHudExt;
buildHudExt = function () {
  _buildHudExtHub();
  const hud = document.getElementById('hud');
  const bar = document.getElementById('sideBar');
  if (!bar || document.getElementById('hubBtn')) return;
  const b = el('button', { className: 'btn', id: 'hubBtn', style: 'width:44px;height:44px;padding:0;font-size:17px;position:relative' }, '🏅');
  b.onclick = () => openPanel('hub');
  bar.appendChild(b);
};
let hubTick = 0;
UPDATE_HOOKS.push(function (dt) {
  hubTick += dt;
  if (hubTick < 2) return;
  hubTick = 0;
  const b = document.getElementById('hubBtn');
  if (!b) return;
  const on = hubDot();
  if (b.dataset.dot === (on ? '1' : '0')) return;
  b.dataset.dot = on ? '1' : '0';
  b.innerHTML = '🏅' + (on ? '<span style="position:absolute;right:2px;top:2px;width:9px;height:9px;border-radius:50%;background:#ef4444"></span>' : '');
});
ACH.push(
  { id: 'hub1', t: '탐험가 등급 보상 3개 받기', test: s => Object.keys(s.expClaim || {}).length >= 3, r: 400 }
);
/* ============================================================
   상점 확장 2: 새 업그레이드 4종 (방어 부적 · 비상금 · 재활용 · 응급 호흡)
   - 상점의 ⬆️ 업그레이드 탭에 자동으로 나타나요.
   ============================================================ */
UPGRADES.push(
  { id: 'ward',    n: '🧿 방어 부적',   desc: '받는 피해 -4%',                           max: 4, base: 900 },
  { id: 'cache',   n: '💼 비상금',      desc: '도전을 시작할 때 골드 +40을 미리 받아요',   max: 3, base: 600 },
  { id: 'salvage', n: '♻️ 재활용',      desc: '아이템을 쓴 뒤 8% 확률로 다시 돌려받아요',  max: 3, base: 1000 },
  { id: 'bloom',   n: '🌸 응급 호흡',   desc: '체력이 1/4 아래가 되면 한 번 크게 회복해요 (20% / 35%)', max: 2, base: 1400 }
);
const _hurtWard = hurt;
hurt = function (n, msg, lethalType) {
  const lv = upLv('ward');
  return _hurtWard(lv ? n * (1 - 0.04 * lv) : n, msg, lethalType);
};
START_HOOKS.push(function () {
  bloomUsed = false;
  const c = upLv('cache');
  if (c && !(P.mods && P.mods.practice)) { P.run += 40 * c; refreshHud(); }
});
const _useItemSalvage = useItem;
useItem = function (i) {
  const id = P.inv[i], before = id ? S.items[id] | 0 : 0;
  _useItemSalvage(i);
  const lv = upLv('salvage');
  if (!id || !lv || (S.items[id] | 0) >= before || P.dead) return;
  if (Math.random() < 0.08 * lv && P.inv.length < slots()) {
    P.inv.push(id);
    S.items[id] = (S.items[id] | 0) + 1;
    persist(); refreshInv();
    SBX.toast('♻️ ' + ITEMS[id].e + ' ' + ITEMS[id].n + '을(를) 되돌려 받았어요!', '#86efac');
  }
};
let bloomUsed = false;
UPDATE_HOOKS.push(function () {
  const lv = upLv('bloom');
  if (!lv || bloomUsed || P.dead || P.hp <= 0 || P.hp > P.maxHp * 0.25) return;
  bloomUsed = true;
  P.hp = Math.min(P.maxHp, P.hp + Math.round(P.maxHp * (lv >= 2 ? 0.35 : 0.2)));
  refreshHud();
  emitFlash('#fda4af');
  SBX.toast('🌸 응급 호흡! 체력이 회복됐어요', '#fda4af');
});
ACH.push(
  { id: 'up10', t: '영구 업그레이드 10단계', test: s => Object.values(s.up || {}).reduce((a, b) => a + (+b || 0), 0) >= 10, r: 300 },
  { id: 'up30', t: '영구 업그레이드 30단계', test: s => Object.values(s.up || {}).reduce((a, b) => a + (+b || 0), 0) >= 30, r: 1200 },
  { id: 'upall', t: '업그레이드 15종 모두 1단계 이상', test: s => UPGRADES.every(u => (+(s.up || {})[u.id] || 0) >= 1), r: 800 }
);
/* ============================================================
   🎖️ 메달: 탈출에 성공했을 때 "어떻게" 탈출했는지에 따라 한 번씩 받는 특별 보상이에요.
   ============================================================ */
const MEDALS = [
  { id: 'fast30', e: '⏱️', n: '번개 탈출', d: '30분 안에 100번째 방 탈출', r: 400, ok: c => c.time <= 1800 },
  { id: 'fast15', e: '⚡', n: '초고속 탈출', d: '15분 안에 100번째 방 탈출', r: 1200, ok: c => c.time <= 900 },
  { id: 'nohide', e: '🙈', n: '대담한 걸음', d: '한 번도 숨지 않고 탈출', r: 600, ok: c => c.hides === 0 },
  { id: 'lite', e: '🎒', n: '가벼운 가방', d: '아이템을 3개 이하로 쓰고 탈출', r: 500, ok: c => c.items <= 3 },
  { id: 'clean', e: '✨', n: '무결점', d: '한 번도 다치지 않고 탈출', r: 1500, ok: c => c.hurt === 0 },
  { id: 'hard', e: '💀', n: '하드코어 생존자', d: '하드코어 난이도로 탈출', r: 1500, ok: c => c.diff === 'hardcore' },
  { id: 'mods3', e: '🎲', n: '도전자', d: '규칙을 3개 이상 켜고 탈출', r: 900, ok: c => c.mods >= 3 },
  { id: 'rich', e: '💰', n: '큰손', d: '한 번에 골드 1,500 이상 모으고 탈출', r: 700, ok: c => c.gold >= 1500 }
];
let runCtx = { items0: 0, hurt: 0 };
START_HOOKS.push(function () { runCtx = { items0: S.itemsUsed | 0, hurt: 0 }; });
const _hurtMedal = hurt;
hurt = function (n, msg, lethalType) {
  const hp0 = P.hp;
  _hurtMedal(n, msg, lethalType);
  if (P.hp < hp0) runCtx.hurt++;
};
const _dotMedal = dot;
dot = function (n, msg) {
  const hp0 = P.hp;
  _dotMedal(n, msg);
  if (P.hp < hp0) runCtx.hurt++;
};
const _onWinMedal = onWin;
onWin = function () {
  const ctx = {
    time: Math.floor(P.runT || 0), hides: P.hidesRun | 0, items: (S.itemsUsed | 0) - runCtx.items0, hurt: runCtx.hurt, diff: S.diff,
    mods: Object.keys(P.mods || {}).filter(k => P.mods[k] && MODS[k]).length, gold: P.run | 0, practice: !!(P.mods && P.mods.practice)
  };
  _onWinMedal();
  medalAward(ctx);
};
function medalAward(ctx) {
  if (ctx.practice) return [];
  S.medals = S.medals || {};
  const got = [];
  MEDALS.forEach(m => {
    if (!m.ok(ctx)) return;
    if (S.medals[m.id]) { S.medals[m.id].n++; return; }
    S.medals[m.id] = { n: 1, day: new Date().toISOString().slice(0, 10) };
    S.gold += m.r;
    got.push(m);
  });
  if (got.length) {
    persist();
    setTimeout(() => SBX.toast('🎖️ 새 메달! ' + got.map(m => m.e + ' ' + m.n).join(' · ') + ' (💰 +' + got.reduce((a, m) => a + m.r, 0) + ')', '#fde047'), 1200);
  }
  return got;
}
PANEL_EXT.medals = function () {
  UI.cur = 'medals'; UI.panel.style.display = 'flex';
  S.medals = S.medals || {};
  const n = MEDALS.filter(m => S.medals[m.id]).length;
  let h = head('🎖️ 메달 <small style="opacity:.7">' + n + '/' + MEDALS.length + '</small>');
  h += '<div style="font-size:12px;opacity:.7;margin-bottom:6px">100번째 방을 탈출할 때 조건을 채우면 메달과 💰 보상을 한 번씩 받아요. (연습 모드 제외)</div>';
  h += MEDALS.map(m => {
    const d = S.medals[m.id];
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;padding:8px 10px;background:' + (d ? '#14532d66' : '#ffffff10') + ';border-radius:10px">' +
      '<span>' + (d ? m.e : '🔒') + ' <b>' + m.n + '</b><br><small style="opacity:.75">' + m.d + '</small></span>' +
      '<span style="text-align:right;font-size:12px">' + (d ? '✅ ' + d.n + '번<br><small style="opacity:.6">' + d.day + '</small>' : '💰 ' + m.r) + '</span></div>';
  }).join('');
  UI.box.innerHTML = h; bindX();
};
Object.assign(S, { medals: {} });
const _mergeSaveMedal = mergeSave;
mergeSave = function (save) {
  _mergeSaveMedal(save);
  if (!S.medals || typeof S.medals !== 'object') S.medals = {};
};
HUB_ITEMS.push(['medals', '🎖️', '메달', () => false]);
ACH.push(
  { id: 'md3', t: '메달 3개 모으기', test: s => Object.keys(s.medals || {}).length >= 3, r: 500 },
  { id: 'md8', t: '메달 8개 모두 모으기', test: s => Object.keys(s.medals || {}).length >= 8, r: 4000 }
);
D_TITLES.push({ n: '메달리스트', cond: '메달 5개', test: s => Object.keys(s.medals || {}).length >= 5 });
/* ============================================================
   📖 도감 보상: 만난 몬스터 수가 늘어날 때마다 보상을 받아요.
   ============================================================ */
const CODEX_STEPS = [
  { pct: 25, gold: 200 }, { pct: 50, gold: 500 }, { pct: 75, gold: 900 }, { pct: 100, gold: 2000, item: 'crucifix' }
];
function codexTotal() { return Object.keys(ENT_INFO).length; }
function codexSeen() { return Object.keys(S.codex || {}).filter(k => ENT_INFO[k]).length; }
function codexPct() { return codexSeen() / Math.max(1, codexTotal()) * 100; }
function codexReady() { return CODEX_STEPS.some(s => codexPct() >= s.pct && !S.codexClaim[s.pct]); }
function codexClaim(pct) {
  const s = CODEX_STEPS.find(x => x.pct === pct);
  if (!s || codexPct() < pct || S.codexClaim[pct]) return false;
  S.codexClaim[pct] = 1;
  S.gold += s.gold;
  if (s.item) S.items[s.item] = (S.items[s.item] | 0) + 1;
  Snd.gold();
  SBX.toast('📖 도감 ' + pct + '% 보상! 💰 +' + s.gold + (s.item ? ' · ' + ITEMS[s.item].e + ' ' + ITEMS[s.item].n : ''), '#fde047');
  persist(); refreshHud();
  return true;
}
Object.assign(S, { codexClaim: {} });
const _mergeSaveCodex = mergeSave;
mergeSave = function (save) {
  _mergeSaveCodex(save);
  if (!S.codexClaim || typeof S.codexClaim !== 'object') S.codexClaim = {};
};
PANEL_EXT.codexrew = function () {
  UI.cur = 'codexrew'; UI.panel.style.display = 'flex';
  const seen = codexSeen(), total = codexTotal(), pct = codexPct();
  let h = head('📖 도감 보상');
  h += '<div style="font-size:13px;opacity:.85;margin-bottom:4px">만난 몬스터 ' + seen + ' / ' + total + ' (' + Math.round(pct) + '%)</div>';
  h += '<div style="height:8px;background:#0006;border-radius:5px;overflow:hidden;margin-bottom:8px"><div style="height:100%;width:' + Math.round(pct) + '%;background:#a78bfa"></div></div>';
  h += CODEX_STEPS.map(s => {
    const got = !!S.codexClaim[s.pct], ok = pct >= s.pct;
    const rw = '💰 ' + SBX.fmt(s.gold) + (s.item ? ' + ' + ITEMS[s.item].e : '');
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0"><span>' + s.pct + '% 발견 <small style="opacity:.6">(' + Math.ceil(total * s.pct / 100) + '종)</small></span>' +
      (got ? '<small>받음 ✅</small>' : ok ? btn(rw, 'g', '', 'data-cx="' + s.pct + '" style="padding:3px 8px"') : '<small style="opacity:.55">🔒 ' + rw + '</small>') + '</div>';
  }).join('');
  h += '<div style="font-size:11px;opacity:.65;margin-top:8px;line-height:1.6">몬스터는 도전 중에 처음 마주칠 때 도감에 기록돼요. 📖 도감 버튼에서 자세한 설명을 볼 수 있어요.</div>';
  UI.box.innerHTML = h; bindX();
  UI.box.querySelectorAll('[data-cx]').forEach(b => b.onclick = () => { codexClaim(+b.dataset.cx); PANEL_EXT.codexrew(); });
};
HUB_ITEMS.push(['codexrew', '📖', '도감 보상', () => codexReady()]);
ACH.push(
  { id: 'cx50', t: '도감 50% 달성', test: s => Object.keys(s.codex || {}).filter(k => ENT_INFO[k]).length >= Math.ceil(Object.keys(ENT_INFO).length / 2), r: 400 },
  { id: 'cxall', t: '도감 모두 채우기', test: s => Object.keys(s.codex || {}).filter(k => ENT_INFO[k]).length >= Object.keys(ENT_INFO).length, r: 1500 }
);
/* ============================================================
   🏛️ 기록실: 최근 12번만 남는 도전 기록과 달리, 평생 최고 기록을 따로 보관해요.
   - 도전이 끝날 때마다 (탈출 / 쓰러짐 모두) 기록을 비교해서 갱신해요.
   ============================================================ */
Object.assign(S, { rec: { gold: 0, time: 0, rooms: 0, hides: 0, items: 0, fast: 0, plays: 0, goldSum: 0, timeSum: 0 } });
const _mergeSaveRec = mergeSave;
mergeSave = function (save) {
  _mergeSaveRec(save);
  S.rec = Object.assign({ gold: 0, time: 0, rooms: 0, hides: 0, items: 0, fast: 0, plays: 0, goldSum: 0, timeSum: 0 }, S.rec || {});
};
const REC_DEFS = [
  { k: 'gold', e: '💰', n: '한 판 최다 골드', fmt: v => SBX.fmt(v) },
  { k: 'time', e: '⏳', n: '가장 오래 버틴 시간', fmt: v => fmtTime(v) },
  { k: 'rooms', e: '🚪', n: '한 판 최고 방 번호', fmt: v => v + '번째' },
  { k: 'hides', e: '🙈', n: '한 판 최다 숨기', fmt: v => v + '번' },
  { k: 'items', e: '🎒', n: '한 판 최다 아이템 사용', fmt: v => v + '개' },
  { k: 'fast', e: '⚡', n: '가장 빠른 탈출', fmt: v => v ? fmtTime(v) : '-' }
];
const _pushHistRec = pushHist;
pushHist = function (win, rooms_, gold, tm) {
  _pushHistRec(win, rooms_, gold, tm);
  if (P.mods && P.mods.practice) return;
  const r = S.rec, newRecs = [];
  const upd = (k, v) => { if (v > (r[k] | 0)) { if (r[k]) newRecs.push(k); r[k] = v; } };
  upd('gold', gold | 0);
  upd('time', tm | 0);
  upd('rooms', rooms_ | 0);
  upd('hides', P.hidesRun | 0);
  upd('items', Math.max(0, (S.itemsUsed | 0) - ((typeof runCtx === 'object' && runCtx.items0) | 0)));
  if (win && tm > 0 && (!r.fast || tm < r.fast)) { if (r.fast) newRecs.push('fast'); r.fast = tm; }
  r.plays = (r.plays | 0) + 1;
  r.goldSum = (r.goldSum | 0) + (gold | 0);
  r.timeSum = (r.timeSum | 0) + (tm | 0);
  if (newRecs.length) {
    const names = newRecs.map(k => REC_DEFS.find(d => d.k === k)).filter(Boolean).map(d => d.e + ' ' + d.n);
    setTimeout(() => SBX.toast('🏛️ 새 기록! ' + names.join(' · '), '#fde047'), 700);
  }
  persist();
};
function recAverage() {
  const r = S.rec, n = Math.max(1, r.plays | 0);
  return { gold: Math.round((r.goldSum | 0) / n), time: Math.round((r.timeSum | 0) / n) };
}
PANEL_EXT.records = function () {
  UI.cur = 'records'; UI.panel.style.display = 'flex';
  const r = S.rec, avg = recAverage();
  let h = head('🏛️ 기록실');
  h += '<div style="font-size:12px;opacity:.7;margin-bottom:6px">연습 모드를 뺀 모든 도전 기준 · 총 ' + (r.plays | 0) + '번</div>';
  h += REC_DEFS.map(d => '<div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;padding:8px 10px;background:#ffffff12;border-radius:10px"><span>' + d.e + ' ' + d.n + '</span><b>' + (r[d.k] ? d.fmt(r[d.k]) : '-') + '</b></div>').join('');
  h += '<hr style="opacity:.2"><b>📊 평균</b><table style="width:100%;font-size:13px;line-height:1.8;margin-top:3px"><tr><td>💰 도전당 골드</td><td style="text-align:right">' + SBX.fmt(avg.gold) + '</td></tr><tr><td>⏱️ 도전당 시간</td><td style="text-align:right">' + fmtTime(avg.time) + '</td></tr>' +
    '<tr><td>🏆 탈출 횟수</td><td style="text-align:right">' + (S.wins | 0) + '번</td></tr><tr><td>💀 쓰러진 횟수</td><td style="text-align:right">' + (S.deaths | 0) + '번</td></tr></table>';
  UI.box.innerHTML = h; bindX();
};
HUB_ITEMS.push(['records', '🏛️', '기록실', () => false]);
ACH.push(
  { id: 'rc1', t: '기록실에 20번 기록 남기기', test: s => !!(s.rec && s.rec.plays >= 20), r: 300 },
  { id: 'rc2', t: '한 판에 골드 1,000 이상', test: s => !!(s.rec && s.rec.gold >= 1000), r: 300 },
  { id: 'rc3', t: '한 판에 골드 3,000 이상', test: s => !!(s.rec && s.rec.gold >= 3000), r: 1000 },
  { id: 'rc4', t: '한 판을 20분 이상 버티기', test: s => !!(s.rec && s.rec.time >= 1200), r: 400 }
);
ACH.push(
  { id: 'rc5', t: '한 판에 방 60번째 이상 도달', test: s => !!(s.rec && s.rec.rooms >= 60), r: 400 },
  { id: 'rc6', t: '도전 100번 기록', test: s => !!(s.rec && s.rec.plays >= 100), r: 1000 }
);
/* ============================================================
   📰 새 소식: 새로 생긴 기능을 한눈에 보여주고, 안 읽은 소식이 있으면 🏅 버튼에 점이 떠요.
   ============================================================ */
const DOOR_NEWS = [
  { t: '🗓️ 주간 목표', b: '매주 월요일마다 새 목표 8개! 모두 채우면 💰 1,200과 십자가를 받아요.' },
  { t: '🍀 행운 부적', b: '하루에 한 번 부적을 골라 다음 도전에 적용해요. 촛불·신발·심장·네잎클로버 등 8종이에요.' },
  { t: '🧭 탐험가 등급', b: '지금까지 한 일(방·퍼즐·보스·도감…)이 점수가 되고, 등급이 오를 때마다 보상이 있어요.' },
  { t: '📈 도전 분석', b: '최근 12번의 흐름과, 어느 방에서 무엇에게 쓰러졌는지 사망 지도로 보여줘요.' },
  { t: '🎖️ 메달', b: '100번째 방을 탈출할 때 빨리 · 숨지 않고 · 안 다치고 같은 조건을 채우면 메달을 받아요.' },
  { t: '🛒 새 업그레이드 4종', b: '🧿 방어 부적, 💼 비상금, ♻️ 재활용, 🌸 응급 호흡이 상점에 생겼어요.' },
  { t: '📖 도감 보상', b: '몬스터를 25% · 50% · 75% · 100% 만날 때마다 보상이 있어요.' },
  { t: '🏛️ 기록실', b: '한 판 최다 골드 · 가장 빠른 탈출처럼 평생 최고 기록을 따로 보관해요.' }
];
Object.assign(S, { newsSeen: 0 });
function newsUnreadDoors() { return Math.max(0, DOOR_NEWS.length - (S.newsSeen | 0)); }
PANEL_EXT.dnews = function () {
  UI.cur = 'dnews'; UI.panel.style.display = 'flex';
  const seen = S.newsSeen | 0;
  let h = head('📰 새 소식');
  h += DOOR_NEWS.map((n, i) => '<div style="margin:7px 0;padding:8px 10px;border-radius:10px;background:' + (i >= seen ? '#1e3a5f' : '#ffffff10') + '"><b>' + n.t + '</b>' + (i >= seen ? ' <span style="color:#fde047;font-size:11px">NEW</span>' : '') +
    '<div style="font-size:13px;line-height:1.6;opacity:.9;margin-top:3px">' + n.b + '</div></div>').join('');
  UI.box.innerHTML = h; bindX();
  if (seen < DOOR_NEWS.length) { S.newsSeen = DOOR_NEWS.length; persist(); }
};
HUB_ITEMS.push(['dnews', '📰', '새 소식', () => newsUnreadDoors() > 0]);

// ---------- 오늘의 팁: 날짜마다 하나씩 바뀌어서 허브 아래쪽에 나와요 ----------
const HUB_TIPS = [
  '🍀 행운 부적은 도전을 시작할 때 한 번만 쓰여요. 시작 전에 적용해 두세요.',
  '🧿 방어 부적과 단골 카드는 오래 쓸수록 이득이에요. 먼저 올려 보세요.',
  '🌸 응급 호흡은 도전마다 한 번만 발동해요. 위험할 때를 위해 아껴 두세요.',
  '🎖️ 메달은 연습 모드에서는 받을 수 없어요. 진짜 도전에서 노려 보세요.',
  '📖 몬스터는 마주쳐야 도감에 기록돼요. 위험하지 않은 거리에서 먼저 확인해 보세요.',
  '🧭 탐험가 점수는 비밀 방과 보스를 찾을수록 크게 올라요.',
  '🗓️ 주간 목표는 지난주 기록은 이어지지 않으니, 월요일에 새로 시작해요.',
  '♻️ 재활용을 올리면 붕대·라이터 같은 소모품이 오래가요.'
];
function hubTip() {
  const d = new Date();
  return HUB_TIPS[(d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()) % HUB_TIPS.length];
}

/* ============================================================
   🔨 호텔 공방: 재료 6종 / 저장 / 재료 획득
   - 서랍·상자·화병·바닥 꾸러미에서 재료를 모아 장치를 만들고 호텔을 복원해요.
   - 연습 모드에서는 재료를 얻지 않아요.
   ============================================================ */
const MATS = {
  cloth: { e: '🧵', n: '천 조각', hint: '침실 · 다락방 · 아이 방' },
  iron:  { e: '🔩', n: '쇳조각', hint: '창고 · 지하실 · 주방' },
  wax:   { e: '🕯️', n: '밀랍',   hint: '예배당 · 연회장 · 복도' },
  herb:  { e: '🌿', n: '약초',   hint: '온실 · 욕실 · 주방' },
  gear:  { e: '⚙️', n: '태엽',   hint: '실험실 · 카지노 · 도서관' },
  glass: { e: '🔷', n: '유리알', hint: '거울의 방 · 미술관 · 욕실' }
};
const MAT_IDS = Object.keys(MATS);
const THEME_MATS = {
  hall: ['wax', 'cloth'], bedroom: ['cloth'], library: ['gear', 'cloth'], green: ['herb'], storage: ['iron'],
  kitchen: ['herb', 'iron'], bathroom: ['herb', 'glass'], nursery: ['cloth', 'gear'], basement: ['iron'], gallery: ['glass'],
  chapel: ['wax'], ballroom: ['wax', 'glass'], attic: ['cloth'], lab: ['gear', 'glass'], casino: ['gear'], mirror: ['glass']
};
const MAT_CAP = 99;
const GAD_CAP = 5;

function wshDefault() {
  return {
    mats: {}, gad: {}, quick: '', made: {}, usedGad: 0, got: 0, bench: 0, vaults: 0, rests: 0, vends: 0,
    fac: {}, spirit: '', own: {}, xp: {}, trust: {}, guestDone: 0, guestFail: 0, threats: {}, tour: 0
  };
}
function wshFill(w) {
  const d = wshDefault();
  const out = Object.assign(d, w && typeof w === 'object' ? w : {});
  ['mats', 'gad', 'made', 'fac', 'own', 'xp', 'trust', 'threats'].forEach(k => {
    if (!out[k] || typeof out[k] !== 'object') out[k] = {};
  });
  return out;
}
Object.assign(S, { wsh: wshDefault() });
const _mergeSaveWsh = mergeSave;
mergeSave = function (save) {
  _mergeSaveWsh(save);
  S.wsh = wshFill(save && save.wsh ? S.wsh : null);
};

function matCount(id) { return S.wsh.mats[id] | 0; }
function matTotal() { return MAT_IDS.reduce((a, id) => a + matCount(id), 0); }
function addMat(id, n, silent) {
  if (!MATS[id] || n <= 0 || (P.mods && P.mods.practice)) return 0;
  const before = matCount(id);
  S.wsh.mats[id] = Math.min(MAT_CAP, before + n);
  const got = S.wsh.mats[id] - before;
  S.wsh.got += got;
  if (!silent && got) SBX.toast(MATS[id].e + ' ' + MATS[id].n + ' +' + got, '#fcd34d');
  persist();
  return got;
}
function hasCost(cost) {
  return Object.keys(cost).every(id => id === 'gold' ? S.gold >= cost[id] : matCount(id) >= cost[id]);
}
function payCost(cost) {
  if (!hasCost(cost)) return false;
  Object.keys(cost).forEach(id => {
    if (id === 'gold') S.gold -= cost[id];
    else S.wsh.mats[id] = matCount(id) - cost[id];
  });
  return true;
}
function costText(cost) {
  return Object.keys(cost).map(id => {
    const need = cost[id];
    const have = id === 'gold' ? S.gold : matCount(id);
    const icon = id === 'gold' ? '💰' : MATS[id].e;
    return '<span style="color:' + (have >= need ? '#86efac' : '#fca5a5') + '">' + icon + need + '</span>';
  }).join(' ');
}
function themeMat(theme) {
  const pool = THEME_MATS[theme] || MAT_IDS;
  return Math.random() < 0.7 ? pick(pool) : pick(MAT_IDS);
}
function rollLootMat(kind) {
  const R = rooms[P.cur];
  const theme = R ? R.theme : 'hall';
  let n = 0;
  if (kind === 'chest') n = 2;
  else if (kind === 'drawer') n = Math.random() < 0.45 ? 1 : 0;
  else if (kind === 'vase') n = Math.random() < 0.3 ? 1 : 0;
  if (!n) return 0;
  if (Math.random() < 0.08 * facLv('workshop')) n++;
  const id = themeMat(theme);
  return addMat(id, n);
}
const _doInteractWsh = doInteract;
doInteract = function (o) {
  const fresh = !o.used;
  const ret = _doInteractWsh(o);
  if (fresh && o.used && (o.type === 'drawer' || o.type === 'chest' || o.type === 'vase')) rollLootMat(o.type);
  return ret;
};

// 옷장·가구와 겹치지 않는 벽 쪽 자리를 찾는다 (inset = 벽에서 떨어진 거리)
function wallSpot(R, key, inset, hw, hd) {
  const first = roomHash(R.i, key) % 2 ? 1 : -1, shift = roomHash(R.i, key + 1) % 8;
  for (let k = 0; k < 16; k++) {
    const side = k % 2 ? -first : first;
    const x = side * (RW / 2 - inset), z = R.z0 + 3 + ((Math.floor(k / 2) + shift) % 8) * 2.4;
    const hit = R.boxes.some(b => b.x1 > x - hw && b.x0 < x + hw && b.z1 > z - hd - 0.3 && b.z0 < z + hd + 0.3);
    if (!hit) return { x, z, side };
  }
  return null;
}

// ---------- 바닥 재료 꾸러미 ----------
const BUNDLE_MAT = mat(0xc9a36a, { emissive: 0x4a3310 });
function addBundle(R, g) {
  const sp = sideSpot(R, 3);
  const m = bx(g, BUNDLE_MAT, sp.x, 0.28, sp.z, 0.55, 0.45, 0.55);
  m.rotation.y = rnd() * 3;
  bx(g, DARK, sp.x, 0.55, sp.z, 0.16, 0.14, 0.16);
  const pool = THEME_MATS[R.theme] || MAT_IDS;
  const id = pool[Math.floor(rnd() * pool.length)];
  R.inter.push({ type: 'bundle', mat: id, x: sp.x, z: sp.z, m, used: false, r: 2.2, room: R.i, prompt: '👝 E: ' + MATS[id].n + ' 꾸러미 줍기' });
}
INTER_EXT.bundle = function (o) {
  if (o.used) return;
  o.used = true; o.m.visible = false;
  Snd.tone(520, 0.1, 'triangle', 0.05, 200);
  if (P.mods.practice) return SBX.toast('연습 모드에서는 재료를 모으지 않아요');
  addMat(o.mat, 1 + (Math.random() < 0.25 ? 1 : 0));
};
ROOM_HOOKS.push(function (R, g) {
  if (R.i < 2 || bossKind(R.i)) return;
  if (roomHash(R.i, 900) % 100 < 30) addBundle(R, g);
});
/* ============================================================
   🧰 장치 9종: 공방에서 만들어 위험할 때 꺼내 써요.
   - HUD의 빠른 사용 버튼(G) 또는 공방 창에서 사용해요.
   - 고급 장치(🔧)는 작업대가 있는 방이나 로비에서만 만들 수 있어요.
   ============================================================ */
const GADGETS = {
  tent:   { e: '⛺', n: '접이식 은신 천막', desc: '지금 서 있는 곳 옆에 숨을 곳을 하나 세워요', cost: { cloth: 3, iron: 1 } },
  glow:   { e: '🟢', n: '발광봉',           desc: '25초 동안 밝아지고, 이 방의 서랍·상자에 불빛 표시', cost: { glass: 1, herb: 1 } },
  mouse:  { e: '🐭', n: '태엽 쥐',          desc: '앞으로 달려가 10초 동안 Figure를 유인해요', cost: { gear: 2, cloth: 1 } },
  salve:  { e: '🧴', n: '약초 연고',        desc: '독·느려짐을 없애고 12초 동안 체력 회복', cost: { herb: 3, wax: 1 } },
  wedge:  { e: '🪵', n: '문 쐐기',          desc: '다음 Rush를 통째로 막거나 Ambush·Haste의 통과를 한 번 줄여요', cost: { iron: 3, cloth: 1 }, adv: true },
  shard:  { e: '🪞', n: '거울 조각',        desc: 'Screech가 나타나면 두 번까지 자동으로 쫓아내요', cost: { glass: 3, iron: 1 } },
  rope:   { e: '🪢', n: '갈고리 밧줄',      desc: '방 안에서 앞쪽으로 단숨에 9m 이동해요', cost: { cloth: 2, iron: 2 } },
  picks:  { e: '🛠️', n: '정밀 따개',        desc: '보스가 아닌 잠긴 방의 문을 열 수 있게 해요', cost: { iron: 2, gear: 2 }, adv: true },
  sigil:  { e: '🔯', n: '봉인 부적',        desc: '다가오는 이벤트와 지금의 위협을 모두 지워요', cost: { wax: 4, glass: 2, herb: 2 }, adv: true }
};
const GAD_IDS = Object.keys(GADGETS);
const GLOWS = [];
let wmouse = null;
const GLOW_GEO = new T.CylinderGeometry(0.07, 0.07, 0.6, 6);
const GLOW_MESH_MAT = new T.MeshBasicMaterial({ color: 0x7dff9a });
const MARK_GEO = new T.SphereGeometry(0.14, 8, 6);
const glowLight = new T.PointLight(0x70ff90, 0, 18);
scene.add(glowLight);

function gadCount(id) { return S.wsh.gad[id] | 0; }
function nearBench() {
  if (P.dead) return true;
  const R = rooms[P.cur];
  return !!(R && R.bench);
}
function craftState(id) {
  const d = GADGETS[id];
  if (!d) return 'none';
  if (gadCount(id) >= GAD_CAP) return 'full';
  if (d.adv && !nearBench()) return 'bench';
  if (!hasCost(d.cost)) return 'mats';
  return 'ok';
}
function craftGadget(id) {
  if (craftState(id) !== 'ok') return false;
  payCost(GADGETS[id].cost);
  let n = 1;
  if (facLv('workshop') >= 3 && Math.random() < 0.15 && gadCount(id) + 2 <= GAD_CAP) n = 2;
  S.wsh.gad[id] = gadCount(id) + n;
  S.wsh.made[id] = (S.wsh.made[id] | 0) + n;
  if (!S.wsh.quick || !gadCount(S.wsh.quick)) S.wsh.quick = id;
  Snd.tone(420, 0.18, 'square', 0.05, 240);
  SBX.toast('🔨 ' + GADGETS[id].e + ' ' + GADGETS[id].n + (n > 1 ? ' 두 개를' : '을(를)') + ' 만들었어요', '#86efac');
  checkAch(); persist(); drawGadgetHud();
  return true;
}

const GADGET_USE = {
  tent() {
    const R = rooms[P.cur];
    if (!R) return false;
    if (P.mods.noHide) { SBX.toast('🚫 이번 도전에서는 숨을 수 없어요', '#f87171'); return false; }
    const side = P.x >= 0 ? 1 : -1;
    const x = Math.max(-5, Math.min(5, P.x)), z = Math.max(R.z0 + 1.5, Math.min(R.z1 - 1.8, P.z));
    const m = new T.Mesh(new T.ConeGeometry(1.1, 1.7, 4), mat(0x3f6f8f));
    m.position.set(x + side * 0.7, 0.85, z); m.rotation.y = Math.PI / 4;
    R.g.add(m);
    R.inter.push({ type: 'closet', tent: true, x, z, side, r: 2.4, room: R.i, label: '⛺ 천막 속에 숨는 중…', prompt: '⛺ E: 천막에 숨기' });
    rebuildLists();
    return true;
  },
  glow() {
    const R = rooms[P.cur];
    if (!R) return false;
    P.lightT = Math.max(P.lightT, 25);
    const grp = new T.Group();
    const stick = new T.Mesh(GLOW_GEO, GLOW_MESH_MAT);
    stick.position.set(P.x, 0.12, P.z); stick.rotation.z = Math.PI / 2; grp.add(stick);
    R.inter.forEach(o => {
      if (o.used || (o.type !== 'drawer' && o.type !== 'chest' && o.type !== 'bundle')) return;
      const mk = new T.Mesh(MARK_GEO, GLOW_MESH_MAT);
      mk.position.set(o.x, 2.1, o.z); grp.add(mk);
    });
    scene.add(grp);
    GLOWS.push({ grp, x: P.x, z: P.z, t: 25 });
    return true;
  },
  mouse() {
    if (wmouse) { SBX.toast('태엽 쥐가 아직 달리고 있어요'); return false; }
    const g = new T.Group();
    const body = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), mat(0x9a9aa8));
    body.scale.set(0.8, 0.7, 1.3); g.add(body);
    const key = new T.Mesh(new T.BoxGeometry(0.36, 0.08, 0.08), GOLD);
    key.position.y = 0.3; g.add(key);
    g.position.set(P.x, 0.25, P.z + 1);
    scene.add(g);
    wmouse = { g, key, x: P.x, z: P.z + 1, vx: rand(-2, 2), t: 10, tick: 0 };
    return true;
  },
  salve() {
    if (P.hp >= P.maxHp && P.poisonT <= 0 && P.slowT <= 0) { SBX.toast('지금은 치료할 필요가 없어요'); return false; }
    P.poisonT = 0; P.slowT = 0;
    P.hp = Math.min(P.maxHp, P.hp + 10 + 6 * facLv('kitchen'));
    P.regenT = Math.max(P.regenT, 12);
    return true;
  },
  wedge() {
    if (P.wedge > 0) { SBX.toast('이미 쐐기를 박아 두었어요'); return false; }
    P.wedge = 1;
    return true;
  },
  shard() {
    if (P.shard > 0) { SBX.toast('거울 조각을 이미 들고 있어요'); return false; }
    P.shard = 2;
    return true;
  },
  rope() {
    const R = rooms[P.cur];
    if (!R || P.hide) return false;
    const limit = R.z1 - 1.4;
    if (P.z >= limit - 0.5) { SBX.toast('밧줄을 걸 곳이 없어요'); return false; }
    P.z = Math.min(limit, P.z + 9);
    P.x = Math.max(-1.6, Math.min(1.6, P.x));
    emitFlash('#e5e7eb');
    return true;
  },
  picks() {
    const R = rooms[P.cur];
    if (!R || !R.locked || R.open || P.key) { SBX.toast('잠긴 방에서 쓰세요'); return false; }
    if (bossKind(R.i)) { SBX.toast('보스 방의 자물쇠는 너무 단단해요'); return false; }
    P.key = true;
    return true;
  },
  sigil() {
    if (eventTimer <= 0 && !THR.length && !screech && !ents.length) { SBX.toast('지금은 봉인할 것이 없어요'); return false; }
    clearThreats();
    ents.forEach(e => scene.remove(e.g)); ents.length = 0;
    if (screech) { scene.remove(screech.g); screech = null; }
    eventTimer = -1; eventType = null; flick = 0;
    emitFlash('#c4b5fd');
    return true;
  }
};
function useGadget(id) {
  const d = GADGETS[id];
  if (!d || P.dead || !gadCount(id)) return false;
  if (P.hide && id !== 'salve' && id !== 'wedge' && id !== 'shard' && id !== 'sigil') { SBX.toast('숨은 채로는 쓸 수 없어요'); return false; }
  if (GADGET_USE[id]() === false) return false;
  if (!P.mods.practice) {
    S.wsh.gad[id] = gadCount(id) - 1;
    S.wsh.usedGad++;
  }
  Snd.tone(660, 0.12, 'triangle', 0.05, -200);
  SBX.toast(d.e + ' ' + d.n + ' 사용!', '#7dd3fc');
  checkAch(); persist(); refreshHud(); drawGadgetHud();
  return true;
}

function removeGlow(k) { scene.remove(GLOWS[k].grp); GLOWS.splice(k, 1); }
function removeMouse() { if (wmouse) { scene.remove(wmouse.g); wmouse = null; } }
UPDATE_HOOKS.push(function (dt) {
  let nearest_ = null, nd = 40;
  for (let k = GLOWS.length - 1; k >= 0; k--) {
    const gl = GLOWS[k];
    gl.t -= dt;
    const d = Math.abs(gl.z - P.z);
    if (gl.t <= 0 || d > RL * 2) { removeGlow(k); continue; }
    if (d < nd) { nd = d; nearest_ = gl; }
  }
  if (nearest_) { glowLight.position.set(nearest_.x, 1.2, nearest_.z); glowLight.intensity = Math.min(1.3, nearest_.t / 4); }
  else glowLight.intensity = 0;
});
UPDATE_HOOKS.push(function (dt) {
  if (!wmouse) return;
  const w = wmouse, R = rooms[P.cur];
  w.t -= dt; w.tick -= dt;
  w.x += w.vx * dt; w.z += 4.2 * dt;
  if (Math.abs(w.x) > 5) { w.x = Math.sign(w.x) * 5; w.vx = -w.vx; }
  if (R) w.z = Math.max(R.z0 + 1, Math.min(R.z1 - 1.5, w.z));
  w.g.position.set(w.x, 0.25, w.z);
  w.key.rotation.y += dt * 14;
  if (w.tick <= 0) { w.tick = 0.5; Snd.tone(1100, 0.04, 'square', 0.025); }
  if (w.t <= 0) removeMouse();
});
const _figureLureWsh = figureLure;
figureLure = function () {
  const base = _figureLureWsh();
  if (base === 'smoke') return base;
  if (wmouse) return { x: wmouse.x, z: wmouse.z };
  return base;
};
const _jackCheckWsh = jackCheck;
jackCheck = function (o) { return o.tent ? false : _jackCheckWsh(o); };
const _spawnRushWsh = spawnRushLike;
spawnRushLike = function (type) {
  if (P.wedge > 0 && type === 'rush') {
    P.wedge = 0; flick = 0;
    emitFlash('#fbbf24'); Snd.tone(80, 0.5, 'square', 0.12, -40);
    SBX.banner('🪵 쐐기가 문을 버텼어요!<br><small style="font-size:15px">Rush가 지나가지 못했어요</small>', 2000);
    return;
  }
  _spawnRushWsh(type);
  if (P.wedge > 0 && ents.length) {
    const e = ents[ents.length - 1];
    if (e.passes > 1) { e.passes--; P.wedge = 0; SBX.toast('🪵 쐐기 덕분에 통과가 한 번 줄었어요', '#fbbf24'); }
  }
};
UPDATE_HOOKS.push(function () {
  if (!screech || !(P.shard > 0) || P.lookT > 0) return;
  P.shard--; P.lookT = 0.5;
  emitFlash('#bae6fd');
});
const _spawnHasteWedge = spawnHaste;
spawnHaste = function (z, passes) {
  let n = passes || 3;
  if (P.wedge > 0 && n > 1) {
    n--; P.wedge = 0;
    SBX.toast('🪵 쐐기 덕분에 통과가 한 번 줄었어요', '#fbbf24');
  }
  _spawnHasteWedge(z, n);
};
START_HOOKS.push(function () {
  P.wedge = 0; P.shard = 0;
  while (GLOWS.length) removeGlow(0);
  glowLight.intensity = 0;
  removeMouse();
});
const _statusExtWsh = statusExt;
statusExt = function (bits) {
  _statusExtWsh(bits);
  if (P.wedge > 0) bits.push('🪵');
  if (P.shard > 0) bits.push('🪞×' + P.shard);
};

// ---------- 작업대 ----------
function addWorkbench(R, g) {
  const spot = wallSpot(R, 921, 1.2, 0.65, 1.1);
  if (!spot) return;
  const { x, z, side } = spot;
  bx(g, mat(0x8a6236), x, 0.95, z, 1.3, 0.16, 2.2);
  [-0.9, 0.9].forEach(d => bx(g, DARK, x, 0.45, z + d, 1.1, 0.9, 0.16));
  bx(g, mat(0x9aa0a8), x, 1.12, z - 0.5, 0.5, 0.18, 0.18);
  bx(g, mat(0xd9534f), x, 1.1, z + 0.4, 0.3, 0.14, 0.6);
  const lamp = bx(g, mat(0xffe08a, { emissive: 0xaa8820 }), x + side * 0.4, 1.35, z + 0.9, 0.22, 0.5, 0.22);
  R.boxes.push({ x0: x - 0.65, x1: x + 0.65, z0: z - 1.1, z1: z + 1.1 });
  R.bench = true;
  R.inter.push({ type: 'bench', x, z, m: lamp, used: false, r: 2.4, room: R.i });
}
INTER_EXT.bench = function (o) {
  if (!o.visited && !P.mods.practice) { o.visited = true; S.wsh.bench++; checkAch(); persist(); }
  openPanel('craft');
};
PROMPT_EXT.bench = '🔨 E: 작업대 사용';
ROOM_HOOKS.push(function (R, g) {
  if (R.i < 3 || bossKind(R.i) || isMerchantRoom(R.i)) return;
  if (R.i === 3 || roomHash(R.i, 920) % 9 === 0) addWorkbench(R, g);
});
/* ============================================================
   ⚠️ 새 위협 3종: Lurker(천장 그림자) / Chime(괘종) / Grasp(벽의 손)
   - 각각 "피하기 · 웅크리기 · 가운데로 걷기"로 대처해요.
   ============================================================ */
Object.assign(ENT_INFO, {
  lurker: { e: '🌘', n: 'Lurker', since: 23, desc: '천장에 붙어 따라오다가 발밑에 그림자를 드리우고 떨어져요.', tip: '붉은 원이 보이면 바로 벗어나세요.' },
  chime:  { e: '🕰️', n: 'Chime',  since: 34, desc: '괘종시계가 세 번 울릴 때 서 있는 사람을 찾아요.', tip: '세 번째 종이 울리기 전에 웅크리거나 숨으세요.' },
  grasp:  { e: '🖐️', n: 'Grasp',  since: 17, desc: '양쪽 벽에서 손들이 뻗어 나와 가장자리를 훑어요.', tip: '가운데 카펫 위에 머무르세요.' }
});
Object.assign(DEATH_HINTS, {
  lurker: '발밑에 붉은 원이 생기면 원 밖으로 걸어 나가세요. 갈고리 밧줄도 좋아요.',
  chime: '종소리를 세어 보세요. 세 번째 전에 웅크리기(🙈) 또는 숨기!',
  grasp: '벽의 손은 가운데 카펫까지는 닿지 않아요.'
});
const _extraPoolWsh = extraPool;
extraPool = function (room) {
  const out = _extraPoolWsh(room);
  if (room >= 16) out.push(['grasp', 2]);
  if (room >= 22) out.push(['lurker', 3]);
  if (room >= 33) out.push(['chime', 2]);
  return out;
};
function threatSurvived(type) {
  if (P.dead || P.mods.practice) return;
  S.wsh.threats[type] = (S.wsh.threats[type] | 0) + 1;
  const id = type === 'lurker' ? 'cloth' : type === 'chime' ? 'gear' : 'wax';
  addMat(id, 1, true);
  SBX.toast(ENT_INFO[type].e + ' ' + ENT_INFO[type].n + '를 넘겼어요! ' + MATS[id].e + ' +1', '#86efac');
  checkAch(); persist();
}
function threatHurt(type, dmg) {
  P.killedBy = type;
  hurt(dmg, ENT_INFO[type].e + ' ' + ENT_INFO[type].n + '에게 당했어요!');
}
function announceThreat(type, wait, title, sub) {
  eventTimer = wait; flick = type === 'chime' ? 0 : wait;
  SBX.banner(title + '<br><small style="font-size:16px">' + sub + '</small>', 2600);
  Snd.warn();
}

// ---------- Lurker ----------
let lurkWarn = null;
function showLurkWarn(on) {
  if (!lurkWarn) {
    if (!on) return;
    lurkWarn = el('div', { id: 'lurkWarn', style: 'position:absolute;left:50%;top:62%;transform:translateX(-50%);z-index:9;pointer-events:none;padding:7px 14px;border-radius:12px;background:#b91c1ce6;font-weight:900;font-size:16px;white-space:nowrap' }, '⚠️ 발밑 그림자! 벗어나세요');
    document.getElementById('hud').appendChild(lurkWarn);
  }
  lurkWarn.style.display = on ? 'block' : 'none';
}
const RING_GEO = new T.RingGeometry(1.25, 1.6, 24);
const DISC_GEO = new T.CircleGeometry(1.6, 24);
const BLOB_GEO = new T.SphereGeometry(0.9, 12, 10);
EVT_START.lurker = function () {
  announceThreat('lurker', 2.4, '🌘 천장에서 소리가…', '붉은 원이 생기면 피하세요!');
};
EVT_SPAWN.lurker = function () {
  const g = new T.Group();
  const ringMat = new T.MeshBasicMaterial({ color: 0xff3040, side: T.DoubleSide });
  const discMat = new T.MeshBasicMaterial({ color: 0x300008, transparent: true, opacity: 0.4, side: T.DoubleSide });
  const ring = new T.Mesh(RING_GEO, ringMat), disc = new T.Mesh(DISC_GEO, discMat);
  const blob = new T.Mesh(BLOB_GEO, new T.MeshBasicMaterial({ color: 0x0a0410 }));
  ring.rotation.x = disc.rotation.x = -Math.PI / 2;
  g.add(ring, disc, blob);
  scene.add(g);
  let drops = 0, phase = 0, hit = false, tx = P.x, tz = P.z;
  const total = 5;
  const aim = () => {
    tx = P.x; tz = P.z; phase = 0; hit = false;
    ring.position.set(tx, 0.08, tz); disc.position.set(tx, 0.07, tz);
    blob.position.set(tx, RH - 0.3, tz);
    Snd.tone(180, 0.2, 'sine', 0.06, 160);
  };
  aim();
  addThr({
    g,
    upd(dt) {
      if (P.dead) return true;
      phase += dt;
      showLurkWarn(!hit && !P.hide && Math.hypot(P.x - tx, P.z - tz) < 1.65);
      const warn = 1.15 / Math.min(1.25, diff().spd);
      if (phase < warn) {
        disc.scale.setScalar(Math.max(0.1, phase / warn));
        blob.scale.set(1, 0.4 + phase / warn * 0.6, 1);
        return false;
      }
      const f = Math.min(1, (phase - warn) / 0.22);
      blob.position.y = RH - 0.3 - f * (RH - 0.9);
      if (f >= 1 && !hit) {
        hit = true;
        Snd.tone(70, 0.3, 'sawtooth', 0.12, -30);
        if (!P.hide && Math.hypot(P.x - tx, P.z - tz) < 1.65) threatHurt('lurker', 24);
      }
      if (phase < warn + 0.7) return false;
      drops++;
      if (drops >= total) { threatSurvived('lurker'); return true; }
      aim();
      return false;
    },
    end() { showLurkWarn(false); ringMat.dispose(); discMat.dispose(); blob.material.dispose(); }
  });
};

// ---------- Chime ----------
EVT_START.chime = function () {
  announceThreat('chime', 1.6, '🕰️ 어딘가에서 태엽 감는 소리…', '종이 세 번 울리기 전에 웅크리세요');
};
EVT_SPAWN.chime = function () {
  const g = new T.Group();
  bx(g, mat(0x3a2210), 0, 1.7, 0, 1.2, 3.4, 0.7);
  bx(g, mat(0xf0e6c8, { emissive: 0x554a2a }), 0, 2.8, -0.37, 0.8, 0.8, 0.04);
  const pend = bx(g, GOLD, 0, 1.3, -0.4, 0.18, 1.1, 0.06);
  const R = rooms[P.cur];
  g.position.set(-RW / 2 + 1.2, 0, R ? Math.min(R.z1 - 3, P.z + 6) : P.z + 6);
  scene.add(g);
  let t = 0, tolls = 0, rounds = 0;
  addThr({
    g,
    upd(dt) {
      if (P.dead) return true;
      t += dt;
      pend.rotation.z = Math.sin(performance.now() / 220) * 0.35;
      if (t < 1.15) return false;
      t = 0; tolls++;
      Snd.tone(220 - tolls * 20, 0.9, 'sine', 0.14, -20);
      if (tolls < 3) { SBX.banner('🔔 ' + '댕… '.repeat(tolls), 800); return false; }
      emitFlash('#fef3c7');
      if (!P.crouch && !P.hide) threatHurt('chime', 40);
      else SBX.banner('🔔 댕!!! …지나갔어요', 900);
      tolls = 0; t = -1.4; rounds++;
      if (rounds >= 2) { threatSurvived('chime'); return true; }
      return false;
    }
  });
};

// ---------- Grasp ----------
const HAND_MAT = new T.MeshBasicMaterial({ color: 0x59406a });
EVT_START.grasp = function () {
  announceThreat('grasp', 2.2, '🖐️ 벽지가 꿈틀거려요…', '가운데 카펫 위로 오세요!');
};
EVT_SPAWN.grasp = function () {
  const g = new T.Group(), hands = [];
  [-1, 1].forEach(side => {
    for (let k = 0; k < 6; k++) {
      const h = new T.Group();
      bx(h, HAND_MAT, 0, 0, 0, 3.2, 0.22, 0.22);
      for (let f = -1; f <= 1; f++) bx(h, HAND_MAT, -side * 1.8, 0, f * 0.2, 0.55, 0.1, 0.1);
      h.position.set(side * (RW / 2 + 1.6), 0.6 + (k % 3) * 0.55, -7 + k * 2.8);
      g.add(h);
      hands.push({ h, side, ph: k * 0.9 + (side > 0 ? 0.5 : 0) });
    }
  });
  scene.add(g);
  let t = 0, bite = 0;
  addThr({
    g,
    upd(dt) {
      if (P.dead) return true;
      t += dt; bite -= dt;
      g.position.z += (P.z - g.position.z) * Math.min(1, dt * 3);
      const out = Math.min(1, t / 1.6) * Math.min(1, Math.max(0, 9 - t));
      hands.forEach(o => {
        const reach = out * (2.6 + Math.sin(t * 5 + o.ph) * 0.5);
        o.h.position.x = o.side * (RW / 2 + 1.6 - reach);
      });
      if (t > 1.6 && t < 8.4 && !P.hide && Math.abs(P.x) > 2.3 && bite <= 0) {
        bite = 1; Snd.scare(); threatHurt('grasp', 15);
      }
      if (t < 9) return false;
      threatSurvived('grasp');
      return true;
    }
  });
};
/* ============================================================
   🕯️ 동행 정령 5종: 한 마리를 데리고 다니면서 함께 성장해요.
   - 공방에서 재료와 골드로 계약하고, 방을 지날 때마다 경험치를 얻어요.
   ============================================================ */
const SPIRITS = {
  wick: { e: '🕯️', n: '불씨',       color: 0xffb040, cost: { wax: 3, gold: 200 },
    desc: '손전등이 더 멀리 닿아요', val: lv => '시야 +' + (lv * 1.5) + 'm' },
  pup:  { e: '🐶', n: '그림자 강아지', color: 0x8a7cff, cost: { cloth: 5, gold: 400 },
    desc: '가까운 재료 꾸러미와 동전을 물어와요', val: lv => '줍는 거리 ' + (2 + lv * 0.8).toFixed(1) + 'm' },
  echo: { e: '🔔', n: '메아리',     color: 0x70e0ff, cost: { iron: 4, gear: 3, gold: 600 },
    desc: '다가오는 이벤트의 정체를 알려주고 시간을 벌어요', val: lv => '여유 +' + (lv * 0.25).toFixed(2) + '초' },
  moss: { e: '🍀', n: '이끼 요정',   color: 0x6ee08a, cost: { herb: 6, gold: 500 },
    desc: '다친 지 5초가 지나면 천천히 치료해 줘요', val: lv => '초당 +' + (lv * 0.2).toFixed(1) },
  moth: { e: '🦋', n: '열쇠 나방',   color: 0xfff08a, cost: { glass: 5, gear: 3, gold: 800 },
    desc: '잠긴 방에서 열쇠 쪽으로 날아가고, 높은 단계는 직접 가져와요', val: lv => lv >= 4 ? '열쇠 회수 가능' : '4단계에서 열쇠 회수' }
};
const SPIRIT_XP = [0, 15, 40, 80, 140];
const spiritMesh = new T.Group();
const spiritCore = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff }));
const spiritHalo = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }));
const spiritLight = new T.PointLight(0xffffff, 0, 7);
spiritMesh.add(spiritCore, spiritHalo, spiritLight);
spiritMesh.visible = false;
scene.add(spiritMesh);

function spiritLevel(id) {
  const xp = S.wsh.xp[id] | 0;
  let lv = 1;
  while (lv < SPIRIT_XP.length && xp >= SPIRIT_XP[lv]) lv++;
  return lv;
}
function activeSpirit() {
  const id = S.wsh.spirit;
  return id && SPIRITS[id] && S.wsh.own[id] && !(P.mods && P.mods.practice) ? id : '';
}
function spiritLv(id) { return activeSpirit() === id ? spiritLevel(id) : 0; }
function bondSpirit(id) {
  const d = SPIRITS[id];
  if (!d || S.wsh.own[id] || !payCost(d.cost)) return false;
  S.wsh.own[id] = 1; S.wsh.spirit = id;
  Snd.win(); SBX.toast(d.e + ' ' + d.n + '와(과) 계약했어요!', '#c4b5fd');
  checkAch(); persist(); refreshSpirit(); refreshHud();
  return true;
}
function chooseSpirit(id) {
  if (id && !S.wsh.own[id]) return false;
  S.wsh.spirit = id;
  persist(); refreshSpirit();
  return true;
}
function refreshSpirit() {
  const id = activeSpirit();
  spiritMesh.visible = !!id;
  spiritLight.intensity = id ? 0.55 : 0;
  if (!id) return;
  const c = SPIRITS[id].color;
  spiritCore.material.color.setHex(c); spiritHalo.material.color.setHex(c); spiritLight.color.setHex(c);
  spiritMesh.position.set(P.x + 1, 2, P.z + 1);
}
function gainSpiritXp(n) {
  const id = activeSpirit();
  if (!id) return;
  const before = spiritLevel(id);
  S.wsh.xp[id] = (S.wsh.xp[id] | 0) + Math.round(n * (1 + 0.2 * facLv('library')));
  const after = spiritLevel(id);
  if (after > before) {
    SBX.banner(SPIRITS[id].e + ' ' + SPIRITS[id].n + ' ' + after + '단계!<br><small style="font-size:15px">' + SPIRITS[id].val(after) + '</small>', 2200);
    checkAch(); persist();
  }
}
function spiritGoal(id) {
  const R = rooms[P.cur];
  if (id === 'moth' && R && R.locked && !R.open && !P.key) {
    const k = R.inter.find(o => o.type === 'key' && !o.used);
    if (k) return { x: k.x, y: 2.2, z: k.z, key: k };
  }
  const fx = -Math.sin(SBX.yaw), fz = -Math.cos(SBX.yaw);
  return { x: P.x + fx * 2.4 - fz * 1.5, y: 2.2, z: P.z + fz * 2.4 + fx * 1.5 };
}
function pupFetch(lv) {
  const reach = 2 + lv * 0.8;
  const R = rooms[P.cur];
  if (!R) return;
  R.inter.forEach(o => {
    if (o.type === 'bundle' && !o.used && Math.hypot(o.x - P.x, o.z - P.z) < reach) INTER_EXT.bundle(o);
  });
  (R.coins || []).forEach(c => {
    if (c.got || Math.hypot(c.x - P.x, c.z - P.z) >= reach) return;
    c.got = true; c.m.visible = false; S.coins = (S.coins | 0) + 1;
    gainGold(1 + Math.floor(P.cur / 25));
  });
}
let spiritT = 0, mothT = 0;
UPDATE_HOOKS.push(function (dt) {
  const id = activeSpirit();
  if (!id || P.dead) return;
  const lv = spiritLevel(id), goal = spiritGoal(id);
  const p = spiritMesh.position, k = Math.min(1, dt * 3);
  spiritT += dt;
  p.x += (goal.x - p.x) * k; p.z += (goal.z - p.z) * k;
  p.y += (goal.y + Math.sin(spiritT * 3) * 0.2 - p.y) * k;
  if (Math.abs(p.z - P.z) > RL) p.z = P.z;
  spiritHalo.scale.setScalar(1 + Math.sin(spiritT * 5) * 0.12);
  if (id === 'pup') pupFetch(lv);
  if (id === 'moss' && P.sinceHurt > 5 && P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + 0.2 * lv * dt);
  if (id === 'moth' && lv >= 4 && goal.key && Math.hypot(p.x - goal.x, p.z - goal.z) < 0.5) {
    mothT += dt;
    if (mothT > 2.5) { mothT = 0; doInteract(goal.key); SBX.toast('🦋 나방이 열쇠를 가져왔어요!', '#fde047'); }
  } else if (id === 'moth') mothT = 0;
});
const _updateLightsSpirit = updateLights;
updateLights = function (dt) {
  _updateLightsSpirit(dt);
  spiritMesh.visible = !!activeSpirit() && !P.dead && !P.hide;
  const lv = spiritLv('wick');
  if (!lv) return;
  torch.distance += lv * 1.5;
  scene.fog.far += lv * 1.5 * (P.mods.fog ? 0.5 : 1);
};
const _startEventEcho = startEvent;
startEvent = function () {
  const had = eventTimer > 0;
  _startEventEcho();
  if (had || eventTimer <= 0 || !eventType) return;
  const bell = facLv('belltower');
  const lv = spiritLv('echo');
  if (bell) eventTimer += 0.3 * bell;
  if (!lv) return;
  eventTimer += 0.25 * lv;
  if (flick > 0) flick = eventTimer;
  const info = ENT_INFO[eventType];
  if (info) setTimeout(() => { if (!P.dead) SBX.toast('🔔 메아리: ' + info.e + ' ' + info.n + ' — ' + info.tip, '#a5f3fc'); }, 500);
};
ENTER_HOOKS.push(function (i) {
  if (i >= P.max) gainSpiritXp(1 + Math.floor(i / 30));
});
START_HOOKS.push(function () { mothT = 0; refreshSpirit(); });
/* ============================================================
   🧳 길 잃은 투숙객: 방에서 만나 부탁을 들어주면 보상과 신뢰를 얻어요.
   - 부탁은 한 번에 하나. 신뢰 1 · 3 · 6에서 이야기가 열리고, 3부터는 출발 선물을 줘요.
   ============================================================ */
const GUESTS = {
  yuna: { e: '👧', n: '꼬마 유나', color: 0xff9ac0, hat: 0xd03a6a, gift: 'glow',
    hello: '인형을 두고 왔어요… 무서워서 못 가겠어요.', kinds: ['fetch', 'mat'],
    story: ['유나는 가족 여행 첫날 밤에 길을 잃었대요.', '인형 단추에는 호텔 직원 번호가 새겨져 있었어요.', '유나의 방 번호는 100번 문 너머를 가리키고 있어요.'] },
  baek: { e: '👴', n: '백 노인', color: 0x6a7a5a, hat: 0x3a3a2a, gift: 'salve',
    hello: '이 늙은 몸으로는 서랍도 못 열겠구먼.', kinds: ['loot', 'mat'],
    story: ['백 노인은 이 호텔을 지은 목수였어요.', '문을 100개로 만든 건 손님의 부탁이었다고 해요.', '마지막 문에는 경첩이 하나 모자란대요.'] },
  maid: { e: '🧹', n: '객실 담당 소라', color: 0x4a5aa8, hat: 0xffffff, gift: 'wedge',
    hello: '손님, 방을 어지럽히지 않고 지나가 주실 수 있나요?', kinds: ['noHide', 'mat'],
    story: ['소라는 교대 시간이 끝나지 않는 직원이에요.', '옷장을 정리할 때마다 Jack이 다시 어질러 놓는대요.', '언젠가 퇴근 도장을 찍는 게 소원이에요.'] },
  chef: { e: '🧑‍🍳', n: '견습 요리사 도윤', color: 0xe8e8e0, hat: 0xffffff, gift: 'rope',
    hello: '주방장님이 오시기 전에 재료가 필요해요!', kinds: ['mat', 'loot'],
    story: ['도윤은 아직 첫 요리를 끝내지 못했어요.', '약초 수프는 Timothy의 독에도 잘 듣는대요.', '주방의 냉장고는 안쪽에서만 잠겨요.'] },
  monk: { e: '🧎', n: '순례자 하진', color: 0x8a6a4a, hat: 0, gift: 'shard',
    hello: '다치지 않고 걷는 법을 보여 주겠나?', kinds: ['noHurt', 'fetch'],
    story: ['하진은 종소리를 따라 이곳에 왔대요.', 'Chime은 고개를 숙인 이를 해치지 않아요.', '그가 찾던 종은 시계탑이 아니라 마음속에 있었대요.'] }
};
const GUEST_IDS = Object.keys(GUESTS);
const TRUST_STEPS = [1, 3, 6];
const GST = { req: null };

function trustOf(id) { return S.wsh.trust[id] | 0; }
function makeRequest(id, room) {
  const d = GUESTS[id];
  const kind = d.kinds[roomHash(room, 930) % d.kinds.length];
  const h = roomHash(room, 931);
  const req = { id, kind, room, need: 0, have: 0, reward: 60 + Math.floor(room * 1.5) };
  if (kind === 'mat') {
    req.mat = MAT_IDS[h % MAT_IDS.length];
    req.need = 2 + h % 3;
  } else if (kind === 'fetch') {
    req.need = 1;
    req.target = room + 4 + h % 3;
    while (bossKind(req.target) || isMerchantRoom(req.target)) req.target++;
    req.reward += 40;
    if (req.target >= maxRoom() - 1) Object.assign(req, { kind: 'mat', mat: MAT_IDS[h % MAT_IDS.length], need: 2 });
  } else if (kind === 'loot') req.need = 4 + h % 3;
  else if (kind === 'noHide') { req.need = 4 + h % 3; req.reward += 30; }
  else { req.need = 5 + h % 3; req.reward += 30; }
  return req;
}
function reqText(r) {
  if (r.kind === 'mat') return MATS[r.mat].e + ' ' + MATS[r.mat].n + ' ' + r.need + '개 건네기';
  if (r.kind === 'fetch') return (r.target + 1) + '번 방에서 잃어버린 물건 찾기';
  if (r.kind === 'loot') return '서랍·상자·화병 ' + r.need + '곳 뒤지기';
  if (r.kind === 'noHide') return '숨지 않고 새 방 ' + r.need + '곳 지나기';
  return '다치지 않고 새 방 ' + r.need + '곳 지나기';
}
function acceptRequest(r) {
  if (GST.req || P.mods.practice) return false;
  GST.req = r;
  if (r.kind === 'fetch') {
    const R = rooms[r.target];
    if (R) { addLostThing(R, R.g); rebuildLists(); }
  }
  SBX.toast('🧳 부탁을 맡았어요: ' + reqText(r), '#fde68a');
  drawGadgetHud();
  return true;
}
function failRequest(why) {
  if (!GST.req) return;
  const d = GUESTS[GST.req.id];
  GST.req = null; S.wsh.guestFail++;
  SBX.toast(d.e + ' 부탁 실패: ' + why, '#fca5a5');
  persist(); drawGadgetHud();
}
function finishRequest() {
  const r = GST.req;
  if (!r) return;
  const d = GUESTS[r.id];
  GST.req = null; S.wsh.guestDone++;
  const home = rooms[r.room];
  if (home) home.inter.forEach(o => { if (o.type === 'guest') { o.used = true; o.sign.visible = false; } });
  const before = trustOf(r.id);
  S.wsh.trust[r.id] = before + 1;
  gainGold(Math.round(r.reward * (1 + 0.15 * facLv('reception'))));
  const m = pick(MAT_IDS);
  addMat(m, 2 + (before >= 3 ? 1 : 0), true);
  const step = TRUST_STEPS.indexOf(before + 1);
  SBX.banner(d.e + ' ' + d.n + '의 부탁 완료!<br><small style="font-size:15px">' + MATS[m].e + ' ' + MATS[m].n + ' 획득' + (step >= 0 ? '<br>📖 새 이야기가 열렸어요' : '') + '</small>', 2800);
  Snd.win(); checkAch(); persist(); refreshHud(); drawGadgetHud();
}
function tryDeliver() {
  const r = GST.req;
  if (!r || r.kind !== 'mat' || matCount(r.mat) < r.need) return false;
  S.wsh.mats[r.mat] = matCount(r.mat) - r.need;
  finishRequest();
  return true;
}

function addGuest(R, g, id) {
  const d = GUESTS[id];
  const spot = wallSpot(R, 932, RW / 2 - 3.1, 0.5, 0.5);
  if (!spot) return;
  const { x, z, side } = spot;
  const body = npcBody(d.color, d.hat);
  body.position.set(x, 0, z); body.rotation.y = -side * Math.PI / 2;
  if (id === 'yuna') body.scale.setScalar(0.7);
  g.add(body);
  const sign = plate('?', 0.55, 0.4, '#fde68a', '#78350f');
  sign.position.set(x, id === 'yuna' ? 2.4 : 3.1, z); sign.rotation.y = Math.PI;
  g.add(sign);
  R.inter.push({ type: 'guest', id, x, z, sign, used: false, r: 2.5, room: R.i, prompt: d.e + ' E: ' + d.n + '와(과) 대화' });
}
let guestOffer = null;
INTER_EXT.guest = function (o) {
  guestOffer = { o, req: makeRequest(o.id, o.room) };
  openPanel('guest');
};
function addLostThing(R, g) {
  if (R.lost) return;
  const sp = sideSpot(R, 4);
  const m = bx(g, mat(0xff80b0, { emissive: 0x881844 }), sp.x, 0.9, sp.z, 0.4, 0.55, 0.3);
  bx(g, WOOD, sp.x, 0.3, sp.z, 0.8, 0.6, 0.8);
  R.lost = true;
  R.inter.push({ type: 'lost', x: sp.x, z: sp.z, m, used: false, r: 2.4, room: R.i });
}
INTER_EXT.lost = function (o) {
  if (o.used) return;
  const r = GST.req;
  if (!r || r.kind !== 'fetch' || r.target !== o.room) return;
  o.used = true; o.m.visible = false;
  finishRequest();
};
PROMPT_EXT.lost = '🎀 E: 잃어버린 물건 줍기';
ROOM_HOOKS.push(function (R, g) {
  const r = GST.req;
  if (r && r.kind === 'fetch' && r.target === R.i) addLostThing(R, g);
  if (R.i < 4 || bossKind(R.i) || isMerchantRoom(R.i)) return;
  if (R.i === 6 || roomHash(R.i, 910) % 11 === 0) addGuest(R, g, GUEST_IDS[roomHash(R.i, 911) % GUEST_IDS.length]);
});
const _doInteractGuest = doInteract;
doInteract = function (o) {
  const fresh = !o.used;
  const ret = _doInteractGuest(o);
  const r = GST.req;
  if (r && r.kind === 'loot' && fresh && o.used && (o.type === 'drawer' || o.type === 'chest' || o.type === 'vase')) {
    r.have++;
    if (r.have >= r.need) finishRequest(); else drawGadgetHud();
  }
  return ret;
};
ENTER_HOOKS.push(function (i) {
  const r = GST.req;
  if (!r || i < P.max) return;
  if (r.kind === 'fetch' && i > r.target + 1) return failRequest('물건이 있는 방을 지나쳤어요');
  if (r.kind !== 'noHide' && r.kind !== 'noHurt') return;
  r.have++;
  if (r.have >= r.need) finishRequest(); else drawGadgetHud();
});
const _hurtGuest = hurt;
hurt = function (n, msg, lethalType) {
  const before = P.hp;
  _hurtGuest(n, msg, lethalType);
  if (GST.req && GST.req.kind === 'noHurt' && P.hp < before) failRequest('다치고 말았어요');
};
UPDATE_HOOKS.push(function () {
  if (GST.req && GST.req.kind === 'noHide' && P.hide) failRequest('숨어 버렸어요');
});
START_HOOKS.push(function () {
  GST.req = null; guestOffer = null;
  if (P.mods.practice || P.mods.poor) return;
  const gifts = GUEST_IDS.filter(id => trustOf(id) >= 3);
  if (!gifts.length) return;
  const id = pick(gifts), gad = GUESTS[id].gift;
  if (gadCount(gad) < GAD_CAP) {
    S.wsh.gad[gad] = gadCount(gad) + 1;
    setTimeout(() => SBX.toast(GUESTS[id].e + ' ' + GUESTS[id].n + '의 출발 선물: ' + GADGETS[gad].e + ' ' + GADGETS[gad].n, '#fde68a'), 2800);
  }
});
/* ============================================================
   🏨 호텔 복원: 모은 재료와 골드로 시설 8곳을 고치면 영구 보너스가 생겨요.
   ============================================================ */
const FACILITIES = {
  lobby:     { e: '🛎️', n: '로비 벽난로',   eff: lv => '시작 체력 +' + (lv * 5),                  base: { iron: 2, wax: 2 },   gold: 300 },
  kitchen:   { e: '🍲', n: '약초 주방',     eff: lv => '약초 연고 회복 +' + (lv * 6),             base: { herb: 3, iron: 1 },  gold: 250 },
  workshop:  { e: '🔨', n: '목공실',        eff: lv => '재료 추가 획득 ' + (lv * 8) + '%' + (lv >= 3 ? ' · 장치 2개 제작 15%' : ''), base: { iron: 3, gear: 2 }, gold: 400 },
  garden:    { e: '🌷', n: '옥상 텃밭',     eff: lv => '도전 시작 시 약초 +' + lv,               base: { herb: 3, cloth: 2 }, gold: 300 },
  library:   { e: '📚', n: '기록 서고',     eff: lv => '정령 경험치 +' + (lv * 20) + '%',        base: { cloth: 3, gear: 1 }, gold: 350 },
  belltower: { e: '🔔', n: '종탑',          eff: lv => '이벤트 대비 시간 +' + (lv * 0.3).toFixed(1) + '초', base: { gear: 3, iron: 2 }, gold: 500 },
  treasury:  { e: '🏦', n: '금고실',        eff: lv => '벽 금고 보상 +' + (lv * 20) + '%',       base: { glass: 3, iron: 2 }, gold: 450 },
  reception: { e: '🧳', n: '안내 데스크',   eff: lv => '투숙객 부탁 골드 +' + (lv * 15) + '%',   base: { cloth: 2, glass: 2 }, gold: 350 }
};
const FAC_IDS = Object.keys(FACILITIES);
const FAC_MAX = 3;
const RESTORE_STAGES = [
  [0, '폐허가 된 호텔'], [4, '먼지를 턴 호텔'], [9, '불이 켜진 호텔'], [15, '손님을 맞는 호텔'], [21, '소문난 호텔'], [24, '완전히 되살아난 호텔']
];
function facLv(id) { return Math.min(FAC_MAX, (S.wsh && S.wsh.fac[id]) | 0); }
function facTotal() { return FAC_IDS.reduce((a, id) => a + facLv(id), 0); }
function restoreStage() {
  const t = facTotal();
  let name = RESTORE_STAGES[0][1];
  RESTORE_STAGES.forEach(s => { if (t >= s[0]) name = s[1]; });
  return name;
}
function facCost(id) {
  const d = FACILITIES[id], lv = facLv(id), cost = {};
  Object.keys(d.base).forEach(m => { cost[m] = d.base[m] * (lv + 1) + lv; });
  cost.gold = d.gold * (lv + 1) * (lv + 1);
  return cost;
}
function restoreFac(id) {
  if (!FACILITIES[id] || facLv(id) >= FAC_MAX || !payCost(facCost(id))) return false;
  S.wsh.fac[id] = facLv(id) + 1;
  Snd.win();
  SBX.toast(FACILITIES[id].e + ' ' + FACILITIES[id].n + ' ' + facLv(id) + '단계 복원!', '#86efac');
  checkAch(); persist(); refreshHud();
  return true;
}
START_HOOKS.push(function () {
  if (P.mods.practice) return;
  const hp = 5 * facLv('lobby');
  if (hp && !P.mods.glass) { P.maxHp += hp; P.hp = P.maxHp; }
  const herbs = facLv('garden');
  if (herbs) addMat('herb', herbs, true);
});

/* ============================================================
   🔐 벽 금고 / 🔥 벽난로 쉼터 / 🎰 재료 자판기
   ============================================================ */
const VAULT_NEED = 3;
let vault = null, vaultRaf = 0;
function addVault(R, g) {
  const spot = wallSpot(R, 941, 0.6, 0.45, 0.8);
  if (!spot) return;
  const side = spot.side, z = spot.z, x = side * (RW / 2 - 0.15);
  bx(g, mat(0x4a525e), x, 1.7, z, 0.3, 1.4, 1.4);
  const dial = cyl(g, GOLD, x - side * 0.2, 1.7, z, 0.28, 0.08);
  dial.rotation.z = Math.PI / 2;
  R.inter.push({ type: 'vault', x: x - side * 0.5, z, m: dial, used: false, r: 2.4, room: R.i });
}
INTER_EXT.vault = function (o) {
  if (o.used) return;
  if (!vault || vault.o !== o) vault = { o, hits: 0, miss: 0, pos: 0, dir: 1, zone: rand(15, 70), width: 20 };
  openPanel('vault');
};
PROMPT_EXT.vault = '🔐 E: 벽 금고 따기';
function vaultPress() {
  if (!vault || vault.o.used) return '';
  const inside = vault.pos >= vault.zone && vault.pos <= vault.zone + vault.width;
  if (inside) {
    vault.hits++;
    Snd.tone(500 + vault.hits * 150, 0.15, 'square', 0.07);
    if (vault.hits >= VAULT_NEED) { vaultOpen(); return 'open'; }
    vault.zone = rand(8, 76); vault.width = 20 - vault.hits * 4;
    return 'hit';
  }
  vault.miss++;
  Snd.hurt();
  if (vault.miss >= 3) {
    vault.o.used = true; vault = null;
    closePanel();
    SBX.toast('🔐 금고가 굳게 잠겨 버렸어요', '#f87171');
    return 'locked';
  }
  return 'miss';
}
function vaultOpen() {
  const o = vault.o, perfect = vault.miss === 0;
  o.used = true; vault = null;
  o.m.material = mat(0x4aff6a, { emissive: 0x11aa33 });
  closePanel();
  const mul = 1 + 0.2 * facLv('treasury');
  gainGold(Math.round((25 + o.room) * mul * (perfect ? 1.4 : 1)));
  const a = pick(MAT_IDS), b = pick(MAT_IDS);
  addMat(a, 2, true); addMat(b, perfect ? 3 : 1, true);
  if (!P.mods.practice) S.wsh.vaults++;
  SBX.banner('🔓 금고가 열렸어요!<br><small style="font-size:15px">' + MATS[a].e + ' ' + MATS[b].e + ' 재료 획득' + (perfect ? ' · 완벽!' : '') + '</small>', 2200);
  checkAch(); persist();
}
function vaultSpin() {
  cancelAnimationFrame(vaultRaf);
  let last = performance.now();
  const step = now => {
    if (UI.cur !== 'vault' || !vault) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    vault.pos += vault.dir * (62 + vault.hits * 22) * dt;
    if (vault.pos > 100) { vault.pos = 100; vault.dir = -1; }
    if (vault.pos < 0) { vault.pos = 0; vault.dir = 1; }
    const n = document.getElementById('vNeedle');
    if (n) n.style.left = vault.pos + '%';
    vaultRaf = requestAnimationFrame(step);
  };
  vaultRaf = requestAnimationFrame(step);
}
PANEL_EXT.vault = function () {
  if (!vault) return closePanel();
  UI.cur = 'vault'; UI.panel.style.display = 'flex';
  let h = head('🔐 벽 금고');
  h += '<div style="font-size:13px;opacity:.85;margin-bottom:10px">바늘이 초록 칸에 있을 때 누르세요. 3번 맞히면 열리고, 3번 틀리면 잠겨요.</div>';
  h += '<div style="position:relative;height:38px;background:#0008;border-radius:10px;overflow:hidden">' +
    '<div style="position:absolute;top:0;bottom:0;left:' + vault.zone + '%;width:' + vault.width + '%;background:#16a34a"></div>' +
    '<div id="vNeedle" style="position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:#fff;left:' + vault.pos + '%"></div></div>';
  h += '<div style="margin:10px 0;font-size:15px">성공 ' + '🟢'.repeat(vault.hits) + '⚪'.repeat(VAULT_NEED - vault.hits) + ' · 실수 ' + '❌'.repeat(vault.miss) + '▫️'.repeat(3 - vault.miss) + '</div>';
  h += btn('🔘 지금!', 'o', 'vGo', 'style="width:100%;font-size:22px;padding:18px"');
  UI.box.innerHTML = h; bindX();
  document.getElementById('vGo').onpointerdown = () => {
    const res = vaultPress();
    if (res === 'hit' || res === 'miss') PANEL_EXT.vault();
  };
  vaultSpin();
};

function addHearth(R, g) {
  const spot = wallSpot(R, 951, 0.5, 0.45, 1.2);
  if (!spot) return;
  const { x, z, side } = spot;
  bx(g, mat(0x6a4a42), x, 1.1, z, 0.9, 2.2, 2.4);
  bx(g, mat(0x120a08), x - side * 0.47, 0.7, z, 0.05, 1.1, 1.5);
  const fire = bx(g, mat(0xff8a2a, { emissive: 0xcc4400 }), x - side * 0.52, 0.5, z, 0.06, 0.6, 0.9);
  R.boxes.push({ x0: x - 0.45, x1: x + 0.45, z0: z - 1.2, z1: z + 1.2 });
  addAnim(R, (dt, t) => { if (fire.visible) fire.scale.y = 0.5 + Math.abs(Math.sin(t * 9 + R.i)) * 0.3; });
  R.inter.push({ type: 'hearth', x: x - side * 0.6, z, m: fire, used: false, r: 2.4, room: R.i });
}
INTER_EXT.hearth = function (o) {
  if (o.used) return;
  if (eventTimer > 0 || ents.length || THR.length) return SBX.toast('지금은 쉴 때가 아니에요!', '#f87171');
  o.used = true; o.m.visible = false;
  P.hp = Math.min(P.maxHp, P.hp + 30); P.poisonT = 0; P.slowT = 0;
  if (!P.mods.practice) S.wsh.rests++;
  emitFlash('#fdba74');
  SBX.banner('🔥 잠시 몸을 녹였어요<br><small style="font-size:15px">체력 +30 · 독과 느려짐 회복</small>', 2000);
  checkAch(); persist(); refreshHud();
};
PROMPT_EXT.hearth = '🔥 E: 벽난로에서 쉬기';

function addVendor(R, g) {
  const spot = wallSpot(R, 961, 0.6, 0.5, 0.7);
  if (!spot) return;
  const { x, z, side } = spot;
  bx(g, mat(0x2a5a7a), x, 1.4, z, 1, 2.8, 1.4);
  const scr = bx(g, mat(0x9af0ff, { emissive: 0x2288aa }), x - side * 0.52, 1.9, z, 0.04, 0.9, 1);
  R.boxes.push({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.7, z1: z + 0.7 });
  const mt = MAT_IDS[roomHash(R.i, 962) % MAT_IDS.length];
  R.inter.push({ type: 'vend', x: x - side * 0.6, z, m: scr, used: false, uses: 0, mat: mt, r: 2.4, room: R.i, prompt: '🎰 E: 재료 자판기 (' + MATS[mt].n + ' · 💰40)' });
}
function vendPrice(o) { return 40 + o.uses * 25; }
INTER_EXT.vend = function (o) {
  if (o.used) return;
  if (P.mods.practice) return SBX.toast('연습 모드에서는 쓸 수 없어요');
  const pr = vendPrice(o);
  if (S.gold < pr) return SBX.toast('골드가 모자라요 (💰' + pr + ')', '#f87171');
  if (matCount(o.mat) >= MAT_CAP) return SBX.toast('이 재료는 더 들 수 없어요');
  S.gold -= pr; o.uses++; S.wsh.vends++;
  addMat(o.mat, 1);
  o.prompt = '🎰 E: 재료 자판기 (' + MATS[o.mat].n + ' · 💰' + vendPrice(o) + ')';
  if (o.uses >= 3) { o.used = true; o.m.material = mat(0x333333); SBX.toast('자판기가 품절됐어요'); }
  Snd.gold(); checkAch(); persist(); refreshHud();
};
ROOM_HOOKS.push(function (R, g) {
  if (R.i < 5 || bossKind(R.i) || isMerchantRoom(R.i) || R.bench) return;
  if (R.i === 8 || roomHash(R.i, 940) % 13 === 0) addVault(R, g);
  else if (roomHash(R.i, 950) % 14 === 0) addHearth(R, g);
  else if (R.i === 9 || roomHash(R.i, 960) % 15 === 0) addVendor(R, g);
});
/* ============================================================
   🧰 공방 창: 제작 · 장치 사용 · 정령 · 호텔 복원 · 투숙객 · 안내
   ============================================================ */
const WSH_TABS = [['craft', '🔨 제작'], ['spirit', '🕯️ 정령'], ['hotel', '🏨 복원'], ['guests', '🧳 투숙객'], ['guide', '📒 노트']];
function wshShell(key, title) {
  let h = head(title + ' <small style="opacity:.7">💰 ' + SBX.fmt(S.gold) + '</small>');
  h += '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">' + WSH_TABS.map(t =>
    '<button class="btn ' + (t[0] === key ? 'g' : '') + '" data-wt="' + t[0] + '" style="flex:1;font-size:12px;padding:9px 4px">' + t[1] + '</button>').join('') + '</div>';
  h += '<div style="font-size:13px;margin-bottom:8px;padding:6px 8px;background:#ffffff10;border-radius:10px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px">' +
    MAT_IDS.map(id => '<span title="' + MATS[id].n + '">' + MATS[id].e + ' ' + matCount(id) + '</span>').join('') + '</div>';
  return h;
}
function wshShow(key, html) {
  UI.cur = key; UI.panel.style.display = 'flex';
  const x0 = document.getElementById('pX');
  const back = UI.box.querySelector('[data-wt]') && x0 ? x0.onclick : null;
  const scroll = UI.box.parentNode ? UI.box.scrollTop : 0;
  UI.box.innerHTML = html;
  bindX();
  const x = document.getElementById('pX');
  if (back && x) x.onclick = back;
  UI.box.scrollTop = scroll;
  UI.box.querySelectorAll('[data-wt]').forEach(b => b.onclick = () => PANEL_EXT[b.dataset.wt]());
}
function wshRow(left, right, hi) {
  return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0;padding:8px 10px;border-radius:10px;background:' + (hi ? '#1e3a5f' : '#ffffff10') + '"><span style="font-size:13px;line-height:1.5">' + left + '</span><span style="white-space:nowrap">' + right + '</span></div>';
}
function wshClick(attr, fn) {
  UI.box.querySelectorAll('[' + attr + ']').forEach(b => b.onclick = () => fn(b.getAttribute(attr)));
}

PANEL_EXT.craft = function () {
  let h = wshShell('craft', '🔨 호텔 공방');
  h += '<div style="font-size:12px;opacity:.75">' + (nearBench() ? '✅ 작업대 사용 가능 — 모든 장치를 만들 수 있어요' : '🔧 표시 장치는 작업대 방이나 로비에서 만들 수 있어요') + '</div>';
  h += GAD_IDS.map(id => {
    const d = GADGETS[id], st = craftState(id), n = gadCount(id);
    const label = st === 'full' ? '가득' : st === 'bench' ? '작업대 필요' : '만들기';
    let right = '<button class="btn g" data-mk="' + id + '" style="padding:9px 10px;font-size:12px" ' + (st === 'ok' ? '' : 'disabled') + '>' + label + '</button>';
    if (!P.dead && n) right += ' <button class="btn o" data-use="' + id + '" style="padding:9px 10px;font-size:12px">사용</button>';
    if (n) right += ' <button class="btn ' + (S.wsh.quick === id ? 'r' : '') + '" data-qk="' + id + '" style="padding:9px 8px;font-size:12px" title="빠른 사용에 등록">📌</button>';
    return wshRow(d.e + ' <b>' + d.n + '</b> ' + (d.adv ? '🔧' : '') + ' <small>×' + n + '</small><br><small style="opacity:.75">' + d.desc + '</small><br><small>' + costText(d.cost) + '</small>', right, S.wsh.quick === id);
  }).join('');
  wshShow('craft', h);
  wshClick('data-mk', id => { craftGadget(id); PANEL_EXT.craft(); });
  wshClick('data-qk', id => { S.wsh.quick = id; persist(); drawGadgetHud(); PANEL_EXT.craft(); });
  wshClick('data-use', id => { closePanel(); useGadget(id); });
};

PANEL_EXT.spirit = function () {
  let h = wshShell('spirit', '🕯️ 동행 정령');
  h += Object.keys(SPIRITS).map(id => {
    const d = SPIRITS[id], own = S.wsh.own[id], lv = spiritLevel(id), on = S.wsh.spirit === id;
    const next = lv < SPIRIT_XP.length ? (S.wsh.xp[id] | 0) + ' / ' + SPIRIT_XP[lv] : '최대';
    const info = own ? lv + '단계 · 경험치 ' + next + ' · ' + d.val(lv) : costText(d.cost);
    const right = own
      ? '<button class="btn ' + (on ? 'r' : 'g') + '" data-pick="' + id + '" style="padding:10px">' + (on ? '쉬게 하기' : '데려가기') + '</button>'
      : '<button class="btn o" data-bond="' + id + '" style="padding:10px" ' + (hasCost(d.cost) ? '' : 'disabled') + '>계약</button>';
    return wshRow(d.e + ' <b>' + d.n + '</b><br><small style="opacity:.75">' + d.desc + '</small><br><small>' + info + '</small>', right, on);
  }).join('');
  h += '<div style="font-size:11px;opacity:.65">새 방에 처음 들어갈 때마다 데리고 있는 정령이 자라요. 연습 모드에는 따라오지 않아요.</div>';
  wshShow('spirit', h);
  wshClick('data-bond', id => { bondSpirit(id); PANEL_EXT.spirit(); });
  wshClick('data-pick', id => { chooseSpirit(S.wsh.spirit === id ? '' : id); PANEL_EXT.spirit(); });
};

PANEL_EXT.hotel = function () {
  let h = wshShell('hotel', '🏨 호텔 복원');
  const total = facTotal(), max = FAC_IDS.length * FAC_MAX;
  h += '<div style="text-align:center;margin-bottom:6px"><b>' + restoreStage() + '</b><div style="height:9px;background:#0006;border-radius:6px;overflow:hidden;margin-top:4px"><div style="height:100%;width:' + Math.round(total / max * 100) + '%;background:#f59e0b"></div></div><small>' + total + ' / ' + max + '</small></div>';
  h += '<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:3px;text-align:center;font-size:20px;margin-bottom:4px">' + FAC_IDS.map(id =>
    '<div style="border-radius:7px;padding:4px 0;background:' + ['#1f2937', '#374151', '#92400e', '#d97706'][facLv(id)] + ';filter:' + (facLv(id) ? 'none' : 'grayscale(1)') + '">' + FACILITIES[id].e + '</div>').join('') + '</div>';
  h += FAC_IDS.map(id => {
    const d = FACILITIES[id], lv = facLv(id), maxed = lv >= FAC_MAX;
    const info = (lv ? '현재: ' + d.eff(lv) : '아직 낡아 있어요') + (maxed ? '' : '<br>다음: ' + d.eff(lv + 1) + '<br>' + costText(facCost(id)));
    const right = maxed ? '<small>완료 ✅</small>' : '<button class="btn o" data-fix="' + id + '" style="padding:10px" ' + (hasCost(facCost(id)) ? '' : 'disabled') + '>복원</button>';
    return wshRow(d.e + ' <b>' + d.n + '</b> <small style="color:#fde047">' + '●'.repeat(lv) + '○'.repeat(FAC_MAX - lv) + '</small><br><small style="opacity:.8">' + info + '</small>', right, maxed);
  }).join('');
  wshShow('hotel', h);
  wshClick('data-fix', id => { restoreFac(id); PANEL_EXT.hotel(); });
};

PANEL_EXT.guests = function () {
  let h = wshShell('guests', '🧳 길 잃은 투숙객');
  const r = !P.dead && GST.req;
  if (r) {
    const canGive = r.kind === 'mat' && matCount(r.mat) >= r.need;
    const prog = r.kind === 'mat' ? Math.min(r.need, matCount(r.mat)) + ' / ' + r.need : r.kind === 'fetch' ? '현재 ' + (P.cur + 1) + '번 방' : r.have + ' / ' + r.need;
    h += wshRow('<b>맡은 부탁</b> · ' + GUESTS[r.id].e + ' ' + GUESTS[r.id].n + '<br><small>' + reqText(r) + ' (' + prog + ')</small>',
      r.kind === 'mat' ? '<button class="btn g" id="gGive" style="padding:10px" ' + (canGive ? '' : 'disabled') + '>건네기</button>' : '', true);
  }
  h += GUEST_IDS.map(id => {
    const d = GUESTS[id], t = trustOf(id);
    const open = TRUST_STEPS.filter(s => t >= s).length;
    let text = '<small style="opacity:.75">신뢰 ' + t + (open < TRUST_STEPS.length ? ' · 다음 이야기 ' + TRUST_STEPS[open] : '') + '</small>';
    for (let k = 0; k < open; k++) text += '<br><small>📖 ' + d.story[k] + '</small>';
    text += '<br><small style="opacity:.75">' + (t >= 3 ? '🎁 출발 선물: ' : '🔒 신뢰 3부터 선물: ') + GADGETS[d.gift].e + ' ' + GADGETS[d.gift].n + '</small>';
    return wshRow(d.e + ' <b>' + (t ? d.n : '???') + '</b><br>' + text, '', t >= 6);
  }).join('');
  h += '<div style="font-size:11px;opacity:.65">완료 ' + S.wsh.guestDone + ' · 실패 ' + S.wsh.guestFail + ' — 머리 위에 ❔ 표지가 있는 사람을 찾으세요.</div>';
  wshShow('guests', h);
  const gv = document.getElementById('gGive');
  if (gv) gv.onclick = () => { tryDeliver(); PANEL_EXT.guests(); };
};
PANEL_EXT.guest = function () {
  if (!guestOffer) return closePanel();
  const o = guestOffer.o, d = GUESTS[o.id];
  const cur = GST.req, mine = cur && cur.id === o.id && cur.room === o.room;
  const req = mine ? cur : guestOffer.req;
  UI.cur = 'guest'; UI.panel.style.display = 'flex';
  let h = head(d.e + ' ' + d.n);
  h += '<p style="font-size:15px;line-height:1.6">“' + d.hello + '”</p>';
  h += '<div style="padding:10px;background:#ffffff12;border-radius:10px;font-size:14px">부탁: <b>' + reqText(req) + '</b><br><small>보상 💰 ' + req.reward + ' + 재료 · 신뢰 ' + trustOf(o.id) + '</small></div>';
  h += '<div style="display:flex;gap:8px;margin-top:10px">';
  if (P.mods.practice) h += '<small>연습 모드에서는 부탁을 받을 수 없어요.</small>';
  else if (mine && req.kind === 'mat') h += btn('건네기 (' + matCount(req.mat) + '/' + req.need + ')', 'g', 'gGive', 'style="flex:1" ' + (matCount(req.mat) >= req.need ? '' : 'disabled'));
  else if (mine) h += '<small>부탁을 맡고 있어요.</small>';
  else if (cur) h += '<small>이미 다른 부탁을 맡고 있어요. 먼저 끝내 주세요.</small>';
  else h += btn('맡을게요', 'g', 'gYes', 'style="flex:1;padding:12px"') + btn('다음에', '', 'gNo', 'style="flex:1;padding:12px"');
  h += '</div>';
  UI.box.innerHTML = h; bindX();
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  const done = () => { o.used = true; o.sign.visible = false; };
  on('gYes', () => {
    if (!acceptRequest(guestOffer.req)) return;
    if (guestOffer.req.kind !== 'mat') done();
    closePanel();
  });
  on('gNo', closePanel);
  on('gGive', () => { if (tryDeliver()) { done(); closePanel(); } });
};

PANEL_EXT.guide = function () {
  let h = wshShell('guide', '📒 공방 노트');
  h += '<b>재료</b>' + MAT_IDS.map(id => wshRow(MATS[id].e + ' <b>' + MATS[id].n + '</b><br><small style="opacity:.75">잘 나오는 곳: ' + MATS[id].hint + '</small>', '×' + matCount(id))).join('');
  h += '<b>새 위협</b>' + ['grasp', 'lurker', 'chime'].map(k => {
    const d = ENT_INFO[k], seen = S.codex[k];
    return wshRow(d.e + ' <b>' + (seen ? d.n : '???') + '</b><br><small style="opacity:.75">' + (seen ? d.tip : (d.since) + '번 방 무렵부터 나타나요') + '</small>', '넘김 ' + (S.wsh.threats[k] | 0));
  }).join('');
  const rows = [['얻은 재료', S.wsh.got], ['사용한 장치', S.wsh.usedGad], ['만든 장치 종류', Object.keys(S.wsh.made).length + ' / ' + GAD_IDS.length], ['찾은 작업대', S.wsh.bench], ['연 금고', S.wsh.vaults], ['벽난로 휴식', S.wsh.rests], ['자판기 구매', S.wsh.vends]];
  h += '<b>기록</b><table style="width:100%;font-size:13px;line-height:1.8">' + rows.map(r => '<tr><td>' + r[0] + '</td><td style="text-align:right">' + r[1] + '</td></tr>').join('') + '</table>';
  h += '<div style="font-size:12px;opacity:.75;line-height:1.6;margin-top:6px">서랍·상자·화병·꾸러미에서 재료를 얻어요. 방 안의 작업대, 벽 금고, 벽난로, 자판기도 찾아보세요.</div>';
  wshShow('guide', h);
};

const _openPanelWsh = openPanel;
openPanel = function (key) {
  if (UI.box.querySelector('[data-wt]')) UI.box.innerHTML = '';
  _openPanelWsh(key);
};

// ---------- HUD: 공방 버튼 · 빠른 사용 · 부탁 표시 ----------
let gadBtn = null, wshBtn = null, reqChip = null;
function quickGadget() {
  if (S.wsh.quick && gadCount(S.wsh.quick)) return S.wsh.quick;
  return GAD_IDS.find(id => gadCount(id)) || '';
}
function drawGadgetHud() {
  if (!gadBtn) return;
  const id = quickGadget();
  gadBtn.style.display = id && !P.dead ? 'block' : 'none';
  if (id) gadBtn.innerHTML = GADGETS[id].e + '<span style="font-size:12px"> ×' + gadCount(id) + '</span>';
  const r = GST.req;
  reqChip.style.display = r && !P.dead ? 'block' : 'none';
  if (r) reqChip.textContent = GUESTS[r.id].e + ' ' + reqText(r) + (r.kind === 'mat' ? ' (' + Math.min(r.need, matCount(r.mat)) + '/' + r.need + ')' : r.kind === 'fetch' ? '' : ' (' + r.have + '/' + r.need + ')');
}
function useQuick() {
  const id = quickGadget();
  if (id && !UI.cur) useGadget(id);
}
const _buildHudExtWsh = buildHudExt;
buildHudExt = function () {
  _buildHudExtWsh();
  const hud = document.getElementById('hud');
  wshBtn = el('button', { className: 'btn', id: 'wshBtn', style: 'position:absolute;right:108px;top:58px;z-index:7;width:54px;height:44px;padding:0;font-size:18px' }, '🔨');
  gadBtn = el('button', { className: 'btn o', id: 'gadBtn', style: 'position:absolute;right:108px;top:108px;z-index:7;padding:9px 10px;font-size:22px;min-width:54px;display:none' });
  reqChip = el('div', { className: 'chip', id: 'reqChip', style: 'left:10px;top:204px;display:none;font-size:11px;max-width:210px;cursor:pointer;pointer-events:auto' });
  wshBtn.onclick = () => openPanel('craft');
  gadBtn.onclick = useQuick;
  reqChip.onclick = () => { if (!UI.cur) openPanel('guests'); };
  hud.append(wshBtn, gadBtn, reqChip);
};
addEventListener('keydown', e => { if (e.code === 'KeyG' && !e.repeat && !P.dead) useQuick(); });
let gadHudT = 0;
UPDATE_HOOKS.push(function (dt) {
  gadHudT -= dt;
  if (gadHudT > 0) return;
  gadHudT = 0.5;
  drawGadgetHud();
});
START_HOOKS.push(function () { drawGadgetHud(); });
const _showLobbyWsh = showLobby;
showLobby = function () {
  _showLobbyWsh();
  if (UI.cur !== 'lobby') return;
  const b = el('button', { className: 'btn o', id: 'bWsh', style: 'width:100%;margin-top:8px;padding:11px;font-size:14px' }, '🔨 호텔 공방 · 정령 · 복원 <small>(' + restoreStage() + ')</small>');
  UI.box.appendChild(b);
  b.onclick = () => {
    P.dead = true;
    PANEL_EXT.craft();
    const x = document.getElementById('pX');
    if (x) x.onclick = showLobby;
  };
};
HUB_ITEMS.push(['craft', '🔨', '호텔 공방', () => FAC_IDS.some(id => facLv(id) < FAC_MAX && hasCost(facCost(id)))]);
DOOR_NEWS.push(
  { t: '🔨 호텔 공방', b: '재료 6종으로 장치 9종을 만들어요. 오른쪽 위 🔨 버튼, 빠른 사용은 그 아래 버튼(G)이에요.' },
  { t: '🕯️ 정령 · 🏨 복원 · 🧳 투숙객', b: '정령 5종을 키우고, 시설 8곳을 복원하고, 투숙객의 부탁을 들어주세요.' },
  { t: '⚠️ 새 위협 3종', b: 'Grasp는 가운데로, Lurker는 붉은 원 밖으로, Chime은 웅크려서 피해요.' }
);
HUB_TIPS.push(
  '🪵 문 쐐기를 미리 박아 두면 다음 Rush는 지나가지 못해요.',
  '🏨 목공실을 복원하면 재료가 더 자주 나와요.'
);
Object.assign(PANEL_EXT, { help: (function (base) {
  return function () {
    base();
    const d = document.createElement('div');
    d.style.cssText = 'margin-top:10px;padding:9px;border-radius:10px;background:#ffffff10;font-size:13px;line-height:1.6';
    d.innerHTML = '<b>🔨 공방</b><br>재료 → 장치 제작 → 📌 등록 → 빠른 사용 버튼. ❔ 표지의 투숙객은 부탁이 있어요.';
    UI.box.appendChild(d);
  };
})(PANEL_EXT.help) });

// ---------- 업적 · 칭호 ----------
const wshStat = (s, k) => (s.wsh && s.wsh[k]) | 0;
const wshKeys = (s, k) => s.wsh && s.wsh[k] ? Object.keys(s.wsh[k]).length : 0;
const wshSum = (s, k) => s.wsh && s.wsh[k] ? Object.values(s.wsh[k]).reduce((a, b) => a + (b | 0), 0) : 0;
ACH.push(
  { id: 'wm50', t: '재료 50개 모으기', test: s => wshStat(s, 'got') >= 50, r: 120 },
  { id: 'wm300', t: '재료 300개 모으기', test: s => wshStat(s, 'got') >= 300, r: 500 },
  { id: 'wg1', t: '첫 장치 만들기', test: s => wshKeys(s, 'made') >= 1, r: 50 },
  { id: 'wgall', t: '장치 9종 모두 만들기', test: s => wshKeys(s, 'made') >= GAD_IDS.length, r: 500 },
  { id: 'wu30', t: '장치 30번 사용', test: s => wshStat(s, 'usedGad') >= 30, r: 250 },
  { id: 'wv5', t: '벽 금고 5개 열기', test: s => wshStat(s, 'vaults') >= 5, r: 250 },
  { id: 'wr10', t: '벽난로에서 10번 쉬기', test: s => wshStat(s, 'rests') >= 10, r: 150 },
  { id: 'wq5', t: '투숙객 부탁 5번 완료', test: s => wshStat(s, 'guestDone') >= 5, r: 200 },
  { id: 'wq30', t: '투숙객 부탁 30번 완료', test: s => wshStat(s, 'guestDone') >= 30, r: 800 },
  { id: 'wsp', t: '정령 5종과 모두 계약', test: s => wshKeys(s, 'own') >= 5, r: 500 },
  { id: 'wt10', t: '새 위협 10번 넘기기', test: s => wshSum(s, 'threats') >= 10, r: 300 },
  { id: 'wf8', t: '시설 8단계 복원', test: s => wshSum(s, 'fac') >= 8, r: 300 },
  { id: 'wfall', t: '호텔 완전 복원', test: s => wshSum(s, 'fac') >= FAC_IDS.length * FAC_MAX, r: 1000 }
);
D_TITLES.push(
  { n: '장치 장인', cond: '장치 9종 모두 제작', test: s => wshKeys(s, 'made') >= GAD_IDS.length },
  { n: '투숙객의 친구', cond: '부탁 30번 완료', test: s => wshStat(s, 'guestDone') >= 30 },
  { n: '호텔 지배인', cond: '호텔 완전 복원', test: s => wshSum(s, 'fac') >= FAC_IDS.length * FAC_MAX }
);
const _renderStatsWsh = renderStats;
renderStats = function () {
  _renderStatsWsh();
  const x = document.getElementById('pX'), back = x && x.onclick;
  const d = document.createElement('div');
  d.style.cssText = 'margin-top:8px;font-size:13px;line-height:1.7';
  d.innerHTML = '<b>🔨 공방</b><br>' + restoreStage() + ' · 재료 ' + matTotal() + '개 · 부탁 ' + S.wsh.guestDone + '번 · 금고 ' + S.wsh.vaults + '개';
  UI.box.appendChild(d);
  if (x) x.onclick = back;
};

/* ============================================================
   ⛏️ 지하 갱도 원정: 데이터
   호텔 아래의 미로 갱도. 퓨즈를 찾아 승강기를 살리고,
   전리품을 챙겨 올라갈지 더 깊이 내려갈지 고르는 별도 모드예요.
   ============================================================ */
const MN_CELL = 4;          // 칸 크기
const MN_H = 3.6;           // 갱도 높이

const MN_ORES = {
  copper:  { e: '🟤', n: '구리',   c: 0xc8743a, gold: 8,   from: 1,  hard: 1.4 },
  silver:  { e: '⚪', n: '은',     c: 0xd8e0ea, gold: 18,  from: 2,  hard: 1.8 },
  amber:   { e: '🟠', n: '호박석', c: 0xffa820, gold: 30,  from: 4,  hard: 2.0 },
  crystal: { e: '🔷', n: '수정',   c: 0x50d8ff, gold: 48,  from: 6,  hard: 2.5 },
  ruby:    { e: '🔴', n: '홍옥',   c: 0xff3860, gold: 80,  from: 9,  hard: 3.0 },
  star:    { e: '🌟', n: '별조각', c: 0xfff070, gold: 180, from: 13, hard: 3.8 }
};
const MN_ORE_IDS = Object.keys(MN_ORES);

const MN_BIOMES = [
  { id: 'shaft',   n: '버려진 갱도', floor: 0x3a2e22, wall: 0x5c4630, weak: 0x8a7050, fog: 0x0a0704, lamp: 0xffb868, from: 1 },
  { id: 'fungus',  n: '균류 굴',     floor: 0x243428, wall: 0x35584a, weak: 0x6a8a60, fog: 0x040c08, lamp: 0x90ffb0, from: 4 },
  { id: 'crystal', n: '수정 동굴',   floor: 0x2a2c48, wall: 0x484c80, weak: 0x7a80b8, fog: 0x06061a, lamp: 0xa0c0ff, from: 8 },
  { id: 'magma',   n: '용암 심층',   floor: 0x2c1814, wall: 0x50261c, weak: 0x8a4430, fog: 0x140402, lamp: 0xff8050, from: 12 }
];

const MN_FOES = {
  crawler: { e: '🦎', n: '기어다니는 것', c: 0x6a2020, speed: 3.4, dmg: 22, from: 1, sight: 16, hear: 5,
    tip: '눈으로 보고 쫓아와요. 모퉁이를 돌아 시야를 끊거나 사물함에 숨으세요.' },
  listener: { e: '👂', n: '귀 큰 그림자', c: 0x303050, speed: 4.1, dmg: 30, from: 3, sight: 0, hear: 17,
    tip: '앞을 못 봐요. 웅크려 걸으면 바로 옆을 지나가도 몰라요. 돌멩이로 따돌릴 수 있어요.' },
  statue:  { e: '🗿', n: '우는 석상', c: 0x8a8a90, speed: 5.0, dmg: 35, from: 5, sight: 20, hear: 0,
    tip: '쳐다보는 동안에는 꼼짝 못 해요. 시선을 떼지 말고 뒤로 물러나세요.' },
  spore:   { e: '🍄', n: '포자 버섯', c: 0x80c040, speed: 0, dmg: 9, from: 4, sight: 0, hear: 0,
    tip: '가까이 가면 독 포자를 뿜어요. 돌아가거나 폭약으로 없애세요.' },
  ghost:   { e: '👻', n: '옛 광부의 혼', c: 0x90d0ff, speed: 1.7, dmg: 18, from: 7, sight: 99, hear: 99,
    tip: '벽을 통과해요. 느리지만 끈질겨요. 조명탄 불빛을 아주 싫어해요.' },
  worm:    { e: '🪱', n: '심층 지렁이', c: 0xa05060, speed: 2.6, dmg: 40, from: 5, sight: 99, hear: 99,
    tip: '5층마다 깨어나요. 화로 세 곳에 불을 붙이면 달아나고 승강기가 열려요.' }
};

const MN_TOOLS = {
  dynamite: { e: '🧨', n: '폭약',     price: 90,  max: 5, desc: '2초 뒤 폭발. 금 간 벽을 부수고 괴물을 기절시켜요' },
  flare:    { e: '🎇', n: '조명탄',   price: 70,  max: 5, desc: '12초 동안 환해지고 혼과 지렁이가 물러나요' },
  stone:    { e: '🪨', n: '돌멩이',   price: 20,  max: 9, desc: '앞쪽에 던져 소리를 듣는 괴물을 유인해요' },
  medkit:   { e: '🩹', n: '구급상자', price: 110, max: 4, desc: '체력 +45' },
  oil:      { e: '🛢️', n: '등유',     price: 50,  max: 5, desc: '등불 연료 +50' }
};
const MN_TOOL_IDS = Object.keys(MN_TOOLS);

const MN_FORGE = {
  pick:  { e: '⛏️', n: '곡괭이',   max: 5, desc: l => '채굴 속도 +' + l * 18 + '%', cost: { copper: 4 }, gold: 120 },
  lamp:  { e: '🏮', n: '등불 통',  max: 5, desc: l => '연료 최대치 +' + l * 20, cost: { copper: 3, silver: 2 }, gold: 140 },
  vest:  { e: '🦺', n: '광부 조끼', max: 5, desc: l => '원정 체력 +' + l * 12, cost: { silver: 3 }, gold: 180 },
  boots: { e: '🥾', n: '징 박은 장화', max: 4, desc: l => '이동 속도 +' + l * 5 + '% · 발소리 -' + l * 10 + '%', cost: { amber: 2, copper: 4 }, gold: 220 },
  bag:   { e: '🎒', n: '광석 자루', max: 5, desc: l => '광석 보관 +' + l * 8 + '개', cost: { copper: 5, amber: 1 }, gold: 150 },
  safe:  { e: '📜', n: '조난 보험', max: 4, desc: l => '쓰러져도 전리품 ' + (30 + l * 12) + '% 회수', cost: { silver: 4, crystal: 1 }, gold: 300 },
  sense: { e: '🧭', n: '광맥 감각', max: 3, desc: l => ['지도에 광맥 표시', '퓨즈까지 표시', '괴물까지 표시'].slice(0, l).join(' · ') || '지도 강화', cost: { crystal: 2, amber: 3 }, gold: 400 },
  start: { e: '🛗', n: '승강기 연장', max: 3, desc: l => '원정 시작 층 선택: ' + (1 + l * 4) + '층까지', cost: { crystal: 3, ruby: 1 }, gold: 600 }
};
const MN_FORGE_IDS = Object.keys(MN_FORGE);

const MN_BOONS = [
  { id: 'swift',  e: '💨', n: '가벼운 발',     desc: '이동 +12%' },
  { id: 'tough',  e: '🪨', n: '돌 같은 몸',    desc: '받는 피해 -20%' },
  { id: 'miner',  e: '⛏️', n: '타고난 광부',   desc: '채굴 속도 +40%' },
  { id: 'lucky',  e: '🍀', n: '두 배 광맥',    desc: '35% 확률로 광석 하나 더' },
  { id: 'ember',  e: '🔥', n: '꺼지지 않는 불씨', desc: '연료 소모 -35%' },
  { id: 'hush',   e: '🤫', n: '숨죽인 걸음',   desc: '발소리 -50%' },
  { id: 'leech',  e: '❤️', n: '광맥의 온기',   desc: '광맥을 캘 때마다 체력 +4' },
  { id: 'greed',  e: '💰', n: '탐욕',          desc: '원정 골드 +30%, 괴물 속도 +8%' },
  { id: 'boom',   e: '💥', n: '큰 폭발',       desc: '폭약 범위 +60%, 폭약 2개 지급' },
  { id: 'eye',    e: '👁️', n: '어둠 눈',       desc: '빛이 닿는 거리 +35%' },
  { id: 'second', e: '🕊️', n: '마지막 숨',     desc: '한 번 쓰러지면 체력 40으로 일어나요' },
  { id: 'map',    e: '🗺️', n: '낡은 측량도',   desc: '이후 모든 층의 지형을 처음부터 보여줘요' }
];

const MN_MODS = [
  { id: 'none',   n: '',            desc: '' },
  { id: 'rich',   n: '✨ 풍부한 광맥', desc: '광맥이 훨씬 많아요' },
  { id: 'dark',   n: '🌑 짙은 어둠',   desc: '빛이 멀리 가지 못해요' },
  { id: 'quake',  n: '🌋 불안한 지반', desc: '가끔 돌이 떨어져요. 노란 원을 피하세요' },
  { id: 'crowd',  n: '🕷️ 우글우글',   desc: '괴물이 더 많지만 층 보상이 커요' },
  { id: 'supply', n: '📦 잊힌 보급고', desc: '상자와 등유가 많아요' }
];

const MN_GOALS = [
  { id: 'ore',    t: n => '광석 ' + n + '개 가지고 귀환', base: 12, key: 'ore' },
  { id: 'depth',  t: n => n + '층까지 내려가 귀환',       base: 4,  key: 'depth' },
  { id: 'chest',  t: n => '보급 상자 ' + n + '개 열기',   base: 3,  key: 'chest' },
  { id: 'rescue', t: n => '갇힌 광부 ' + n + '명 구출',   base: 1,  key: 'rescue' },
  { id: 'blast',  t: n => '폭약으로 벽 ' + n + '칸 부수기', base: 3, key: 'blast' },
  { id: 'fuse',   t: n => '퓨즈 ' + n + '개 끼우기',      base: 7,  key: 'fuse' }
];
/* ============================================================
   ⛏️ 갱도: 저장 / 도우미
   ============================================================ */
function mnDefault() {
  return {
    ores: {}, tools: { dynamite: 1, stone: 3 }, forge: {}, best: 0, runs: 0, ext: 0, deaths: 0, mined: 0, chests: 0, rescued: 0,
    blasted: 0, fused: 0, worms: 0, seen: {}, claim: {}, goals: null, goalDay: '', goalsDone: 0, bestHaul: 0, startAt: 1, hint: 0, log: []
  };
}
function mnFill(v) {
  const out = Object.assign(mnDefault(), v && typeof v === 'object' ? v : {});
  ['ores', 'tools', 'forge', 'seen', 'claim'].forEach(k => { if (!out[k] || typeof out[k] !== 'object') out[k] = {}; });
  if (!Array.isArray(out.log)) out.log = [];
  if (out.goals && !Array.isArray(out.goals)) out.goals = null;
  return out;
}
S.mine = mnDefault();
const _mergeSaveMine = mergeSave;
mergeSave = function (save) {
  _mergeSaveMine(save);
  S.mine = mnFill(save && save.mine);
};

const mnLv = id => Math.min(MN_FORGE[id].max, S.mine.forge[id] | 0);
const mnOre = id => S.mine.ores[id] | 0;
const mnTool = id => S.mine.tools[id] | 0;
const mnBoon = id => !!(MN && MN.boons[id]);
const mnBiome = depth => MN_BIOMES.reduce((a, b) => (depth >= b.from ? b : a), MN_BIOMES[0]);
const mnBagCap = () => 24 + 8 * mnLv('bag');
const mnMaxFuel = () => 100 + 20 * mnLv('lamp');
const mnMaxStart = () => Math.max(1, Math.min(1 + 4 * mnLv('start'), S.mine.best));

function mnForgeCost(id) {
  const f = MN_FORGE[id], lv = mnLv(id);
  const ores = {};
  Object.keys(f.cost).forEach(o => { ores[o] = Math.ceil(f.cost[o] * (1 + lv * 0.9)); });
  return { ores, gold: Math.round(f.gold * Math.pow(1.7, lv)) };
}
function mnCanForge(id) {
  if (mnLv(id) >= MN_FORGE[id].max) return false;
  const c = mnForgeCost(id);
  return S.gold >= c.gold && Object.keys(c.ores).every(o => mnOre(o) >= c.ores[o]);
}
function mnDoForge(id) {
  if (!mnCanForge(id)) return false;
  const c = mnForgeCost(id);
  S.gold -= c.gold;
  Object.keys(c.ores).forEach(o => { S.mine.ores[o] = mnOre(o) - c.ores[o]; });
  S.mine.forge[id] = mnLv(id) + 1;
  Snd.win(); checkAch(); persist();
  return true;
}
function mnBuyTool(id) {
  const t = MN_TOOLS[id];
  if (!t || mnTool(id) >= t.max || S.gold < t.price) return false;
  S.gold -= t.price;
  S.mine.tools[id] = mnTool(id) + 1;
  Snd.gold(); persist();
  return true;
}
function mnSellOre(id, n) {
  n = Math.min(n, mnOre(id));
  if (n <= 0) return 0;
  const g = n * MN_ORES[id].gold;
  S.mine.ores[id] = mnOre(id) - n;
  S.gold += g; S.totalGold += g;
  Snd.gold(); checkAch(); persist();
  return g;
}
// 광석 → 호텔 공방 재료 교환
const MN_TRADES = [
  { ore: 'copper', n: 3, mat: 'iron' }, { ore: 'silver', n: 2, mat: 'gear' }, { ore: 'amber', n: 1, mat: 'wax' }, { ore: 'crystal', n: 1, mat: 'glass' }
];
function mnTrade(k) {
  const t = MN_TRADES[k];
  if (!t || mnOre(t.ore) < t.n || matCount(t.mat) >= MAT_CAP) return false;
  S.mine.ores[t.ore] = mnOre(t.ore) - t.n;
  S.wsh.mats[t.mat] = matCount(t.mat) + 1;
  Snd.tone(700, 0.1, 'triangle', 0.05, 200); persist();
  return true;
}

// ---------- 오늘의 광산 의뢰 (3개) ----------
function mnDayKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function mnGoals() {
  const key = mnDayKey();
  if (S.mine.goalDay === key && S.mine.goals) return S.mine.goals;
  let h = 0;
  for (const ch of key) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  const pool = MN_GOALS.slice(), out = [];
  while (out.length < 3) {
    h = (h * 48271 + 11) >>> 0;
    const g = pool.splice(h % pool.length, 1)[0];
    const tier = out.length + 1;
    const need = g.key === 'depth' ? g.base + (tier - 1) * 2 : g.base * tier;
    out.push({ id: g.id, need, have: 0, done: false, r: 120 * tier });
  }
  S.mine.goalDay = key; S.mine.goals = out;
  return out;
}
function mnGoalAdd(key, n, absolute) {
  mnGoals().forEach(g => {
    if (g.id !== key || g.done) return;
    g.have = absolute ? Math.max(g.have, n) : g.have + n;
    if (g.have >= g.need) {
      g.have = g.need; g.done = true;
      S.gold += g.r; S.totalGold += g.r; S.mine.goalsDone++;
      const def = MN_GOALS.find(x => x.id === g.id);
      SBX.toast('📋 의뢰 완료: ' + def.t(g.need) + ' (+' + g.r + ')', '#86efac');
    }
  });
}
/* ============================================================
   ⛏️ 갱도: 층 생성 (미로 + 빈터 + 물건 배치)
   ============================================================ */
let MN = null;              // 진행 중인 원정 (null 이면 호텔)
const MN_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function mnRng(seed) {
  let s = (seed % 2147483646) + 1;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}
const mnIdx = (L, cx, cz) => cz * L.n + cx;
const mnInside = (L, cx, cz) => cx >= 0 && cz >= 0 && cx < L.n && cz < L.n;
const mnSolid = (L, cx, cz) => !mnInside(L, cx, cz) || L.grid[mnIdx(L, cx, cz)] > 0;
const mnCellOf = v => Math.floor(v / MN_CELL);
const mnCenter = c => c * MN_CELL + MN_CELL / 2;

function mnCarve(L, r) {
  const n = L.n;
  L.grid.fill(1);
  const stack = [[1, 1]];
  L.grid[mnIdx(L, 1, 1)] = 0;
  while (stack.length) {
    const [x, z] = stack[stack.length - 1];
    const open = MN_DIRS.filter(([dx, dz]) => {
      const nx = x + dx * 2, nz = z + dz * 2;
      return nx > 0 && nz > 0 && nx < n - 1 && nz < n - 1 && L.grid[mnIdx(L, nx, nz)] === 1;
    });
    if (!open.length) { stack.pop(); continue; }
    const [dx, dz] = open[Math.floor(r() * open.length)];
    L.grid[mnIdx(L, x + dx, z + dz)] = 0;
    L.grid[mnIdx(L, x + dx * 2, z + dz * 2)] = 0;
    stack.push([x + dx * 2, z + dz * 2]);
  }
  // 고리 만들기: 막다른 길만 있으면 도망칠 곳이 없다
  for (let z = 1; z < n - 1; z++) for (let x = 1; x < n - 1; x++) {
    const k = mnIdx(L, x, z);
    if (L.grid[k] !== 1 || (x + z) % 2 === 0) continue;
    const roll = r();
    if (roll < 0.14) L.grid[k] = 0;
    else if (roll < 0.24) L.grid[k] = 2;       // 금 간 벽 (폭약)
  }
  // 빈터
  const halls = 2 + Math.floor(r() * 2);
  for (let h = 0; h < halls; h++) {
    const x = 1 + Math.floor(r() * (n - 4)), z = 1 + Math.floor(r() * (n - 4));
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) L.grid[mnIdx(L, x + a, z + b)] = 0;
  }
  // 폭약 지름길이 층마다 몇 군데는 있도록 모자라면 채운다
  const thin = [];
  for (let z = 1; z < n - 1; z++) for (let x = 1; x < n - 1; x++) if (L.grid[mnIdx(L, x, z)] === 1 && (x + z) % 2) thin.push(mnIdx(L, x, z));
  let weak = L.grid.filter(v => v === 2).length;
  while (weak < 3 && thin.length) { L.grid[thin.splice(Math.floor(r() * thin.length), 1)[0]] = 2; weak++; }
}
// 시작 칸으로부터의 거리장. 같은 버퍼를 재사용한다.
function mnFlood(L, cx, cz, out) {
  out.fill(-1);
  if (mnSolid(L, cx, cz)) return out;
  const q = L.queue;
  let head_ = 0, tail = 0;
  q[tail++] = mnIdx(L, cx, cz);
  out[q[0]] = 0;
  while (head_ < tail) {
    const k = q[head_++], x = k % L.n, z = (k - x) / L.n;
    for (let d = 0; d < 4; d++) {
      const nx = x + MN_DIRS[d][0], nz = z + MN_DIRS[d][1];
      if (mnSolid(L, nx, nz)) continue;
      const j = mnIdx(L, nx, nz);
      if (out[j] >= 0) continue;
      out[j] = out[k] + 1;
      q[tail++] = j;
    }
  }
  return out;
}
function mnFreeCells(L) {
  const list = [];
  for (let k = 0; k < L.grid.length; k++) if (L.grid[k] === 0 && L.from[k] >= 0) list.push({ cx: k % L.n, cz: Math.floor(k / L.n), d: L.from[k] });
  return list;
}
function mnTake(L, r, minD, maxD) {
  const free = L.free;
  const ok = [];
  for (let k = 0; k < free.length; k++) if (free[k].d >= minD && free[k].d <= (maxD || 1e9)) ok.push(k);
  if (!free.length) return null;
  const k = ok.length ? ok[Math.floor(r() * ok.length)] : Math.floor(r() * free.length);
  return free.splice(k, 1)[0];
}
function mnObj(L, type, cell, extra) {
  if (!cell) return null;
  const o = Object.assign({ type, cx: cell.cx, cz: cell.cz, x: mnCenter(cell.cx), z: mnCenter(cell.cz), used: false, mesh: null }, extra || {});
  // 벽에 붙는 물건은 가까운 벽 쪽으로 밀어 둔다
  if (type === 'ore' || type === 'locker' || type === 'fuse') {
    const w = MN_DIRS.find(([dx, dz]) => mnSolid(L, cell.cx + dx, cell.cz + dz));
    if (w) { o.x += w[0] * 1.35; o.z += w[1] * 1.35; }
  }
  L.objs.push(o);
  return o;
}
function mnOrePick(depth, r) {
  const pool = MN_ORE_IDS.filter(id => MN_ORES[id].from <= depth);
  // 새로 열린 광석일수록 드물게
  let total = 0;
  const w = pool.map((id, k) => { const v = 1 / (1 + k * 0.55) + (depth - MN_ORES[id].from) * 0.02; total += v; return v; });
  let roll = r() * total;
  for (let k = 0; k < pool.length; k++) { roll -= w[k]; if (roll <= 0) return pool[k]; }
  return pool[0];
}
function mnMakeLevel(depth, seed) {
  const r = mnRng(seed);
  const boss = depth % 5 === 0;
  const n = boss ? 13 : Math.min(21, 11 + 2 * Math.floor(depth / 3));
  const L = {
    depth, n, boss, objs: [], foes: [], grid: new Uint8Array(n * n), seen: new Uint8Array(n * n),
    from: new Int16Array(n * n), toP: new Int16Array(n * n), queue: new Int16Array(n * n),
    mod: 'none', need: 0, have: 0, power: false
  };
  mnCarve(L, r);
  mnFlood(L, 1, 1, L.from);
  L.free = mnFreeCells(L).filter(c => c.d > 1);
  const far = L.free.reduce((a, c) => (c.d > a.d ? c : a), L.free[0]);
  L.free.splice(L.free.indexOf(far), 1);
  L.exit = mnObj(L, 'lift', far);
  if (depth > 1 && !boss && r() < 0.6) L.mod = MN_MODS[1 + Math.floor(r() * (MN_MODS.length - 1))].id;
  const maxD = far.d;
  L.need = boss ? 3 : Math.min(4, 2 + Math.floor(depth / 6));
  for (let k = 0; k < L.need; k++) mnObj(L, boss ? 'brazier' : 'fuse', mnTake(L, r, Math.floor(maxD * 0.35)));
  const many = (type, count, minD, extra) => { for (let k = 0; k < count; k++) mnObj(L, type, mnTake(L, r, minD || 2), extra && extra()); };
  many('ore', 6 + Math.floor(n / 3) + (L.mod === 'rich' ? 8 : 0), 2, () => ({ ore: mnOrePick(depth, r), left: 2 + Math.floor(r() * 3) }));
  many('locker', 3 + Math.floor(n / 5), 3);
  many('oil', 2 + (L.mod === 'supply' ? 3 : 0), 3);
  many('chest', 1 + (L.mod === 'supply' ? 2 : 0) + (r() < 0.35 ? 1 : 0), 6);
  if (depth >= 2) many('trap', Math.min(7, 1 + Math.floor(depth / 2)), 4);
  if (r() < 0.55 || depth % 5 === 1) many('shrine', 1, Math.floor(maxD * 0.4));
  if (!boss && r() < 0.28) many('miner', 1, Math.floor(maxD * 0.5));
  if (!boss && depth >= 3 && r() < 0.3) many('cart', 1, 3);
  // 괴물
  const kinds = Object.keys(MN_FOES).filter(k => k !== 'worm' && k !== 'spore' && MN_FOES[k].from <= depth);
  let count = boss ? 1 : Math.min(7, 1 + Math.floor(depth / 2.5)) + (L.mod === 'crowd' ? 2 : 0);
  for (let k = 0; k < count; k++) {
    const kind = k === 0 && kinds.length > 1 ? kinds[kinds.length - 1] : kinds[Math.floor(r() * kinds.length)];
    const c = mnTake(L, r, Math.max(6, Math.floor(maxD * 0.45)));
    if (c) L.foes.push(mnFoe(kind, c));
  }
  if (depth >= MN_FOES.spore.from) {
    const s = 1 + Math.floor(r() * 3) + (mnBiome(depth).id === 'fungus' ? 3 : 0);
    for (let k = 0; k < s; k++) { const c = mnTake(L, r, 5); if (c) L.foes.push(mnFoe('spore', c)); }
  }
  if (boss) { const c = mnTake(L, r, Math.floor(maxD * 0.6)); if (c) L.foes.push(mnFoe('worm', c)); }
  return L;
}
function mnFoe(kind, c) {
  return { kind, x: mnCenter(c.cx), z: mnCenter(c.cz), tx: mnCenter(c.cx), tz: mnCenter(c.cz), alert: 0, stun: 0, cd: 0, heard: null, mesh: null, prev: -1, trail: null };
}
/* ============================================================
   ⛏️ 갱도: 화면 (지형 / 물건 / 괴물 모형)
   ============================================================ */
const MN_GEO = {
  ball: new T.SphereGeometry(1, 12, 9),
  cone: new T.ConeGeometry(1, 1, 8),
  gem:  new T.OctahedronGeometry(1),
  ring: new T.RingGeometry(0.75, 1, 20)
};
const mnGlowMat = c => mat(c, { emissive: new T.Color(c).multiplyScalar(0.55).getHex() });
const MN_EYE = new T.MeshBasicMaterial({ color: 0xffffff });
const MN_WARN = new T.MeshBasicMaterial({ color: 0xffd000, side: T.DoubleSide, transparent: true, opacity: 0.85 });

function mnPart(g, geo, m, x, y, z, sx, sy, sz) {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  o.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz);
  g.add(o);
  return o;
}
function mnWallMesh(L, type, material) {
  const cells = [];
  for (let k = 0; k < L.grid.length; k++) if (L.grid[k] === type) cells.push(k);
  const mesh = new T.InstancedMesh(BOX, material, Math.max(1, cells.length));
  const m4 = new T.Matrix4(), pos = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3();
  cells.forEach((k, i) => {
    const x = k % L.n, z = Math.floor(k / L.n);
    const jitter = ((k * 7) % 5) * 0.05;
    pos.set(mnCenter(x), MN_H / 2 + jitter / 2, mnCenter(z));
    sc.set(MN_CELL, MN_H + jitter, MN_CELL);
    mesh.setMatrixAt(i, m4.compose(pos, q, sc));
  });
  mesh.count = cells.length;
  mesh.frustumCulled = false;
  return mesh;
}
function mnBuildTerrain(L) {
  const biome = mnBiome(L.depth), size = L.n * MN_CELL;
  const g = new T.Group();
  bx(g, mat(biome.floor), size / 2, -0.1, size / 2, size, 0.2, size);
  bx(g, mat(0x0c0a08), size / 2, MN_H + 0.3, size / 2, size, 0.2, size);
  L.wallMesh = mnWallMesh(L, 1, mat(biome.wall));
  L.weakMesh = mnWallMesh(L, 2, mat(biome.weak, { emissive: 0x1a1208 }));
  g.add(L.wallMesh, L.weakMesh);
  // 장식: 빈 칸 바닥의 자갈·버섯·수정·용암 틈
  const r = mnRng(L.depth * 977 + 5);
  for (let k = 0; k < L.grid.length; k++) {
    if (L.grid[k] !== 0 || r() > 0.22) continue;
    const x = mnCenter(k % L.n) + (r() - 0.5) * 3, z = mnCenter(Math.floor(k / L.n)) + (r() - 0.5) * 3;
    if (biome.id === 'shaft') {
      bx(g, mat(0x4a341c), x, 0.06, z, 2.2, 0.1, 0.3);
    } else if (biome.id === 'fungus') {
      mnPart(g, MN_GEO.cone, mnGlowMat(0x40c070), x, 0.22, z, 0.16, 0.45);
    } else if (biome.id === 'crystal') {
      mnPart(g, MN_GEO.gem, mnGlowMat(0x6070e0), x, 0.25, z, 0.18, 0.5, 0.18);
    } else {
      bx(g, mnGlowMat(0xe05010), x, 0.02, z, 0.3 + r(), 0.03, 0.18).rotation.y = r() * 3;
    }
  }
  return g;
}
const MN_BUILD = {
  lift(g) {
    bx(g, mat(0x606878), 0, 0.12, 0, 2.8, 0.24, 2.8);
    [-1.3, 1.3].forEach(a => [-1.3, 1.3].forEach(b => bx(g, mat(0x404652), a, 1.7, b, 0.16, 3.4, 0.16)));
    return bx(g, mnGlowMat(0x902020), 0, 3.2, 0, 1.2, 0.2, 1.2);
  },
  fuse(g) {
    bx(g, mat(0x39424e), 0, 1.1, 0, 0.7, 1, 0.5);
    return bx(g, mnGlowMat(0xffd030), 0, 1.25, 0, 0.22, 0.45, 0.62);
  },
  brazier(g) {
    mnPart(g, MN_GEO.cone, mat(0x555058), 0, 0.5, 0, 0.55, 1).rotation.x = Math.PI;
    const fire = mnPart(g, MN_GEO.cone, mnGlowMat(0xff7010), 0, 1.45, 0, 0.45, 0.9);
    fire.visible = false;
    return fire;
  },
  ore(g, o) {
    const m = mnGlowMat(MN_ORES[o.ore].c);
    mnPart(g, MN_GEO.gem, mat(0x4a4440), 0, 0.35, 0, 0.75, 0.5, 0.75);
    const core = new T.Group();
    [[0, 0.8, 0, 0.3], [0.35, 0.55, 0.2, 0.2], [-0.3, 0.6, -0.15, 0.22]].forEach(p => mnPart(core, MN_GEO.gem, m, p[0], p[1], p[2], p[3], p[3] * 1.5, p[3]));
    g.add(core);
    return core;
  },
  locker(g) {
    bx(g, mat(0x4a6a5a), 0, 1.2, 0, 1.1, 2.4, 0.9);
    [1.7, 1.9, 2.1].forEach(y => bx(g, DARK, 0, y, 0, 1.14, 0.06, 0.94));
    return null;
  },
  oil(g) {
    mnPart(g, MN_GEO.ball, mat(0xb04028), 0, 0.35, 0, 0.32, 0.38, 0.32);
    bx(g, GOLD, 0, 0.8, 0, 0.14, 0.14, 0.14);
    return null;
  },
  chest(g) {
    bx(g, mat(0x75501e), 0, 0.4, 0, 1.4, 0.8, 0.95);
    return bx(g, GOLD, 0, 0.84, 0, 1.44, 0.14, 0.99);
  },
  trap(g) {
    bx(g, mat(0x701818, { emissive: 0x300505 }), 0, 0.04, 0, 1.5, 0.06, 1.5);
    [-0.4, 0.4].forEach(a => [-0.4, 0.4].forEach(b => mnPart(g, MN_GEO.cone, mat(0x909090), a, 0.2, b, 0.12, 0.3)));
    return null;
  },
  shrine(g) {
    bx(g, mat(0x6a6470), 0, 0.5, 0, 1, 1, 1);
    return mnPart(g, MN_GEO.gem, mnGlowMat(0xc060ff), 0, 1.65, 0, 0.35, 0.55, 0.35);
  },
  miner(g) {
    bx(g, mat(0x35507a), 0, 0.65, 0, 0.7, 0.9, 0.45);
    mnPart(g, MN_GEO.ball, mat(0xe8bc90), 0, 1.4, 0, 0.3);
    mnPart(g, MN_GEO.ball, mnGlowMat(0xf0c020), 0, 1.65, 0, 0.32, 0.18, 0.32);
    return null;
  },
  cart(g) {
    bx(g, mat(0x6a5040), 0, 0.65, 0, 1.4, 0.7, 2);
    [-0.7, 0.7].forEach(a => [-0.65, 0.65].forEach(b => mnPart(g, MN_GEO.ball, mat(0x222222), a, 0.28, b, 0.12, 0.28, 0.28)));
    return null;
  }
};
function mnObjMesh(o) {
  const g = new T.Group();
  o.core = MN_BUILD[o.type](g, o);
  g.position.set(o.x, 0, o.z);
  o.mesh = g;
  return g;
}
function mnFoeMesh(f) {
  const d = MN_FOES[f.kind], g = new T.Group();
  const body = f.kind === 'ghost' ? new T.MeshBasicMaterial({ color: d.c, transparent: true, opacity: 0.5 }) : mnGlowMat(d.c);
  const eyes = (y, z, s) => [-1, 1].forEach(k => mnPart(g, MN_GEO.ball, MN_EYE, k * s * 2.2, y, z, s));
  if (f.kind === 'crawler') {
    mnPart(g, MN_GEO.ball, body, 0, 0.55, 0, 0.7, 0.4, 1);
    [-1, 1].forEach(k => [-0.5, 0.1, 0.6].forEach(z => bx(g, body, k * 0.75, 0.3, z, 0.6, 0.1, 0.1)));
    eyes(0.7, 0.92, 0.09);
  } else if (f.kind === 'listener') {
    mnPart(g, MN_GEO.ball, body, 0, 1.2, 0, 0.5, 1.2, 0.5);
    [-1, 1].forEach(k => mnPart(g, MN_GEO.cone, body, k * 0.65, 2.35, 0, 0.3, 1).rotation.z = -k * 0.8);
  } else if (f.kind === 'statue') {
    bx(g, body, 0, 1, 0, 0.8, 2, 0.5);
    mnPart(g, MN_GEO.ball, body, 0, 2.35, 0, 0.38);
    [-1, 1].forEach(k => bx(g, body, k * 0.25, 2.1, 0.38, 0.2, 0.5, 0.2));
  } else if (f.kind === 'spore') {
    mnPart(g, MN_GEO.cone, mat(0xd8d0b0), 0, 0.5, 0, 0.22, 1);
    mnPart(g, MN_GEO.ball, body, 0, 1.1, 0, 0.7, 0.35, 0.7);
  } else if (f.kind === 'ghost') {
    mnPart(g, MN_GEO.cone, body, 0, 1.1, 0, 0.7, 1.9);
    mnPart(g, MN_GEO.ball, body, 0, 2.15, 0, 0.45);
    eyes(2.2, 0.4, 0.08);
  } else {
    mnPart(g, MN_GEO.ball, body, 0, 1.2, 0, 1.05);
    eyes(1.6, 0.92, 0.14);
    f.trail = [];
    for (let k = 1; k <= 6; k++) f.trail.push({ m: mnPart(new T.Group(), MN_GEO.ball, body, f.x, 1.1, f.z, 1 - k * 0.1), x: f.x, z: f.z });
  }
  g.position.set(f.x, 0, f.z);
  f.mesh = g;
  return g;
}
function mnShowLevel(L) {
  mnClearLevel();
  const g = mnBuildTerrain(L);
  L.objs.forEach(o => g.add(mnObjMesh(o)));
  L.foes.forEach(f => { g.add(mnFoeMesh(f)); if (f.trail) f.trail.forEach(s => g.add(s.m)); });
  scene.add(g);
  MN.group = g;
  const biome = mnBiome(L.depth);
  scene.background.setHex(biome.fog);
  scene.fog.color.setHex(biome.fog);
}
function mnClearLevel() {
  if (!MN || !MN.group) return;
  const L = MN.L;
  MN.group.traverse(o => {
    if (o.isInstancedMesh) o.dispose();
    if (o.isMesh && o.material.transparent && o.material !== MN_WARN) o.material.dispose();
  });
  scene.remove(MN.group);
  MN.group = null;
  MN.rocks.length = 0; MN.bombs.length = 0;
  if (L) { L.wallMesh = null; L.weakMesh = null; }
}
/* ============================================================
   ⛏️ 갱도: 원정 시작/층 이동/귀환/조난
   ============================================================ */
function mnStart(depth) {
  if (!S.mine) S.mine = mnDefault();
  depth = Math.max(1, Math.min(depth || 1, mnMaxStart()));
  if (!MN && !P.dead && P.run) SBX.award(P.run);
  clearEntities();
  Object.keys(rooms).forEach(k => dropRoom(+k));
  closePanel();
  SBX.in.a1 = SBX.in.a2 = false;
  P.mods = {}; P.dead = false; P.hide = null; P.crouch = false; P.run = 0; P.runT = 0;
  P.maxHp = P.hp = diff().hp + 12 * mnLv('vest');
  MN = {
    depth, start: depth, L: null, group: null, bag: {}, gold: 0, fuel: mnMaxFuel(), boons: {}, bombs: [], rocks: [],
    flareT: 0, noise: 0, work: null, follow: null, cart: 0, t: 0, floorT: 0, hurtFloor: 0, pathT: 0, hudT: 0, mapT: 0,
    quakeT: 6, stepT: 0, over: false, chests: 0, rescued: 0, usedSecond: false, boxes: [], inv: 0
  };
  S.mine.runs++;
  mnHudShow(true);
  UI.hide.style.display = 'none';
  mnEnterFloor(depth);
  persist();
  if (!S.mine.hint) { S.mine.hint = 1; persist(); openPanel('mnHelp'); }
}
function mnEnterFloor(depth) {
  const L = mnMakeLevel(depth, Math.floor(Math.random() * 1e8) + depth);
  mnShowLevel(L);
  MN.L = L; MN.depth = depth; MN.floorT = 0; MN.hurtFloor = 0; MN.work = null; MN.follow = null; MN.cart = 0; MN.pathT = 0; MN.mapT = 0;
  P.x = P.z = mnCenter(1); P.hide = null;
  MN.hide.style.display = 'none';
  SBX.yaw = L.grid[mnIdx(L, 1, 2)] === 0 ? Math.PI : -Math.PI / 2;
  MN.inv = 2.5;
  if (mnBoon('map')) L.seen.fill(1);
  S.mine.seen[mnBiome(depth).id] = 1;
  S.mine.best = Math.max(S.mine.best, depth);
  L.foes.forEach(f => { S.mine.seen[f.kind] = 1; });
  const mod = MN_MODS.find(m => m.id === L.mod);
  const sub = L.boss ? '🪱 지렁이가 깨어났어요! 화로 ' + L.need + '곳에 불을 붙이세요' : mod.n ? mod.n + ' — ' + mod.desc : '퓨즈 ' + L.need + '개를 찾아 승강기를 살리세요';
  SBX.banner('⛏️ 지하 ' + depth + '층 · ' + mnBiome(depth).n + '<br><small style="font-size:15px">' + sub + '</small>', 3200);
  mnDrawTools(); mnDrawHud();
}
const mnBagCount = () => Object.values(MN.bag).reduce((a, b) => a + b, 0);
const mnBagValue = () => Object.keys(MN.bag).reduce((a, id) => a + MN.bag[id] * MN_ORES[id].gold, 0);
function mnAddOre(id, n) {
  const room = mnBagCap() - mnBagCount();
  const got = Math.min(n, room);
  if (got <= 0) { SBX.toast('🎒 자루가 가득 찼어요! 승강기로 귀환하세요', '#fca5a5'); return 0; }
  MN.bag[id] = (MN.bag[id] | 0) + got;
  S.mine.seen[id] = 1; S.mine.mined += got;
  return got;
}
function mnGold(n) {
  const g = Math.max(1, Math.round(n * diff().gold * (mnBoon('greed') ? 1.3 : 1)));
  MN.gold += g;
  Snd.gold();
  return g;
}
// 원정을 끝내며 전리품 정산. rate: 회수 비율
function mnSettle(rate) {
  const ores = {};
  Object.keys(MN.bag).forEach(id => {
    const n = Math.floor(MN.bag[id] * rate);
    if (n > 0) { ores[id] = n; S.mine.ores[id] = Math.min(999, mnOre(id) + n); }
  });
  const gold = Math.floor(MN.gold * rate);
  S.gold += gold; S.totalGold += gold;
  SBX.award(gold);
  const total = Object.values(ores).reduce((a, b) => a + b, 0);
  const value = gold + Object.keys(ores).reduce((a, id) => a + ores[id] * MN_ORES[id].gold, 0);
  S.mine.log.unshift({ d: MN.depth, ok: rate >= 1 ? 1 : 0, v: value, t: Math.floor(MN.t) });
  if (S.mine.log.length > 8) S.mine.log.length = 8;
  return { ores, gold, total, value };
}
function mnExtract() {
  if (!MN || MN.over) return;
  MN.over = true;
  const depthBonus = Math.round(MN.depth * MN.depth * 6 * (MN.depth - MN.start > 0 ? 1.25 : 1));
  MN.gold += Math.round(depthBonus * diff().gold);
  const res = mnSettle(1);
  S.mine.ext++;
  S.mine.bestHaul = Math.max(S.mine.bestHaul, res.value);
  mnGoalAdd('ore', res.total);
  mnGoalAdd('depth', MN.depth, true);
  P.dead = true;
  Snd.win(); checkAch(); persist();
  mnShowResult(true, '🛗 지상으로 무사히 올라왔어요!', res);
}
function mnDie(msg) {
  if (!MN || MN.over) return;
  if (mnBoon('second') && !MN.usedSecond) {
    MN.usedSecond = true; P.hp = Math.min(P.maxHp, 40); MN.inv = 3;
    mnFlash('#fde68a');
    SBX.banner('🕊️ 마지막 숨으로 일어났어요!', 2200);
    return;
  }
  MN.over = true; P.dead = true; P.hide = null;
  MN.hide.style.display = 'none';
  S.mine.deaths++;
  const res = mnSettle((30 + 12 * mnLv('safe')) / 100);
  checkAch(); persist();
  mnShowResult(false, msg, res);
}
function mnHurt(n, msg) {
  if (!MN || MN.over || P.dead || MN.inv > 0) return;
  n = Math.max(1, Math.ceil(n * diff().dmg * (mnBoon('tough') ? 0.8 : 1)));
  P.hp = Math.max(0, P.hp - n);
  MN.hurtFloor++; MN.inv = 1.3; MN.work = null;
  Snd.hurt(); mnFlash('#ff0000'); mnDrawHud();
  if (P.hp <= 0) mnDie(msg);
}
function mnLeave() {
  if (!MN) return;
  mnClearLevel();
  mnHudShow(false);
  MN = null;
  scene.background.setHex(0x050308);
  scene.fog.color.setHex(0x050308);
  scene.fog.near = 6;
  P.cur = 0; P.max = 0; P.x = 0; P.z = 3; P.hide = null; P.crouch = false; P.dead = true; P.runT = 0;
  P.hp = P.maxHp = diff().hp;
  SBX.yaw = Math.PI; SBX.in.a1 = SBX.in.a2 = false;
  ensureRooms(); refreshInv(); refreshHud();
}
// 층을 내려갈 때: 보상 + 약간의 회복
function mnDescend() {
  if (!MN || MN.over) return;
  if (!MN.hurtFloor) { mnGold(30 + MN.depth * 5); SBX.toast('🌟 다치지 않고 돌파! 보너스', '#fde047'); }
  P.hp = Math.min(P.maxHp, P.hp + Math.round(P.maxHp * 0.15));
  closePanel();
  mnEnterFloor(MN.depth + 1);
  checkAch(); persist();
}
/* ============================================================
   ⛏️ 갱도: 상호작용 / 채굴 / 도구
   ============================================================ */
const MN_PROMPT = {
  lift: () => MN.L.power ? '🛗 E: 승강기 타기' : '🛗 전원이 없어요 (' + MN.L.have + '/' + MN.L.need + ')',
  fuse: () => '🔌 E: 퓨즈 끼우기',
  brazier: () => '🔥 E: 화로에 불붙이기',
  ore: o => '⛏️ E: ' + MN_ORES[o.ore].n + ' 캐기 (' + o.left + ')',
  locker: () => '🚪 E: 사물함에 숨기',
  oil: () => '🛢️ E: 등유 챙기기',
  chest: () => '🧰 E: 보급 상자 열기',
  shrine: () => '🔮 E: 제단에서 축복 받기',
  miner: () => '👷 E: 갇힌 광부 돕기',
  cart: () => '🛒 E: 광차 타고 질주'
};
function mnNearest() {
  let best = null, bd = 2.5;
  const objs = MN.L.objs;
  for (let k = 0; k < objs.length; k++) {
    const o = objs[k];
    if (o.used || o.type === 'trap') continue;
    const d = Math.hypot(o.x - P.x, o.z - P.z);
    if (d < bd && mnSight(P.x, P.z, o.x, o.z)) { bd = d; best = o; }
  }
  return best;
}
function mnUseUp(o) { o.used = true; if (o.mesh) o.mesh.visible = false; MN.mapT = 0; }
function mnPowerStep(o) {
  o.used = true; MN.L.have++; MN.mapT = 0;
  if (MN.L.have < MN.L.need) return false;
  MN.L.power = true;
  MN.L.exit.core.material = mnGlowMat(0x20e060);
  return true;
}
const MN_ACT = {
  lift() {
    if (!MN.L.power) return SBX.toast(MN.L.boss ? '🔥 화로를 모두 밝혀야 해요' : '🔌 퓨즈를 더 찾아야 해요', '#fca5a5');
    openPanel('mnLift');
  },
  fuse(o) {
    o.core.material = mnGlowMat(0x30e070);
    S.mine.fused++; mnGoalAdd('fuse', 1);
    Snd.tone(220, 0.3, 'square', 0.07, 400);
    mnNoise(P.x, P.z, 14);
    if (mnPowerStep(o)) { SBX.banner('⚡ 전원 복구! 승강기가 움직여요', 2400); Snd.win(); }
    else SBX.toast('🔌 퓨즈 ' + MN.L.have + ' / ' + MN.L.need, '#fde047');
  },
  brazier(o) {
    o.core.visible = true;
    Snd.tone(120, 0.6, 'sawtooth', 0.08, 300);
    mnFlash('#fb923c');
    const done = mnPowerStep(o);
    MN.L.foes.forEach(f => { if (f.kind === 'worm') f.stun = done ? 1e9 : 5; });
    if (done) {
      S.mine.worms++;
      MN.L.foes.filter(f => f.kind === 'worm').forEach(mnRemoveFoe);
      mnAddOre(mnOrePick(MN.depth + 3, Math.random), 4);
      mnGold(120 + MN.depth * 20);
      SBX.banner('🪱 지렁이가 땅속으로 달아났어요!<br><small style="font-size:15px">승강기 가동 · 특별 보상</small>', 3000);
      Snd.win(); checkAch(); persist();
    } else SBX.toast('🔥 화로 ' + MN.L.have + ' / ' + MN.L.need + ' — 지렁이가 움찔했어요', '#fdba74');
  },
  ore(o) {
    if (mnBagCount() >= mnBagCap()) return SBX.toast('🎒 자루가 가득 찼어요', '#fca5a5');
    const speed = 1 + 0.18 * mnLv('pick') + (mnBoon('miner') ? 0.4 : 0);
    MN.work = { o, t: 0, need: MN_ORES[o.ore].hard / speed, tick: 0, x: P.x, z: P.z };
  },
  locker(o) {
    P.hide = { o, x: P.x, z: P.z };
    P.x = o.x; P.z = o.z; MN.work = null;
    MN.hide.style.display = 'flex';
    Snd.door();
  },
  oil(o) {
    mnUseUp(o);
    MN.fuel = Math.min(mnMaxFuel(), MN.fuel + 35);
    Snd.tone(400, 0.15, 'triangle', 0.05, 200);
    SBX.toast('🏮 연료 +35', '#fdba74');
  },
  chest(o) {
    mnUseUp(o);
    MN.chests++; S.mine.chests++; mnGoalAdd('chest', 1);
    const id = pick(MN_TOOL_IDS);
    const full = mnTool(id) >= MN_TOOLS[id].max;
    if (!full) S.mine.tools[id] = mnTool(id) + 1;
    const g = mnGold(20 + MN.depth * 8 + Math.floor(Math.random() * 30));
    SBX.toast('🧰 💰' + g + (full ? '' : ' · ' + MN_TOOLS[id].e + ' ' + MN_TOOLS[id].n), '#fde047');
    mnNoise(P.x, P.z, 8);
    mnDrawTools(); checkAch(); persist();
  },
  shrine(o) { openPanel('mnShrine'); MN.shrine = o; },
  miner(o) {
    o.used = true; MN.follow = o;
    SBX.banner('👷 “고마워요! 승강기까지 같이 가 줘요.”<br><small style="font-size:14px">광부를 데리고 승강기에 타면 보상</small>', 2800);
  },
  cart(o) {
    mnUseUp(o);
    MN.cart = 9; MN.work = null;
    Snd.tone(100, 0.8, 'sawtooth', 0.1, 120);
    SBX.banner('🛒 덜컹! 9초 동안 빠르게 달리며 괴물을 들이받아요', 1800);
    mnNoise(P.x, P.z, 20);
  }
};
function mnInteract(o) {
  if (!o || o.used || !MN_ACT[o.type]) return;
  MN_ACT[o.type](o);
  mnDrawHud();
}
function mnUpdateWork(dt) {
  const w = MN.work;
  if (!w) return;
  if (Math.hypot(P.x - w.x, P.z - w.z) > 0.5 || P.hide) { MN.work = null; return; }
  w.t += dt; w.tick -= dt;
  if (w.tick <= 0) {
    w.tick = 0.45;
    Snd.tone(1300 + Math.random() * 300, 0.07, 'square', 0.05, -600);
    mnNoise(P.x, P.z, 11);
    w.o.core.rotation.y += 0.5;
  }
  if (w.t < w.need) return;
  const o = w.o;
  const n = 1 + (mnBoon('lucky') && Math.random() < 0.35 ? 1 : 0);
  const got = mnAddOre(o.ore, n);
  if (!got) { MN.work = null; return; }
  SBX.toast(MN_ORES[o.ore].e + ' ' + MN_ORES[o.ore].n + ' +' + got + '  (🎒 ' + mnBagCount() + '/' + mnBagCap() + ')', '#fcd34d');
  if (mnBoon('leech')) P.hp = Math.min(P.maxHp, P.hp + 4);
  o.left--;
  o.core.scale.setScalar(Math.max(0.35, o.core.scale.x - 0.18));
  if (o.left <= 0) { mnUseUp(o); MN.work = null; }
  else w.t = 0;
  checkAch(); mnDrawHud();
}
// ---------- 도구 ----------
const MN_USE = {
  dynamite() {
    const g = new T.Group();
    bx(g, mnGlowMat(0xd02020), 0, 0.25, 0, 0.24, 0.5, 0.24);
    g.position.set(P.x, 0, P.z);
    MN.group.add(g);
    MN.bombs.push({ g, x: P.x, z: P.z, t: 2 });
    SBX.toast('🧨 2초 뒤 폭발! 물러나세요', '#fca5a5');
    return true;
  },
  flare() { MN.flareT = 12; mnFlash('#fef3c7'); return true; },
  stone() {
    let x = P.x, z = P.z;
    const fx = -Math.sin(SBX.yaw), fz = -Math.cos(SBX.yaw);
    for (let s = 0; s < 24; s++) {
      if (mnSolid(MN.L, mnCellOf(x + fx * 0.8), mnCellOf(z + fz * 0.8))) break;
      x += fx * 0.8; z += fz * 0.8;
    }
    Snd.tone(220, 0.15, 'triangle', 0.08, -120);
    mnNoise(x, z, 26, true);
    return true;
  },
  medkit() {
    if (P.hp >= P.maxHp) { SBX.toast('체력이 가득 찼어요'); return false; }
    P.hp = Math.min(P.maxHp, P.hp + 45);
    return true;
  },
  oil() {
    if (MN.fuel >= mnMaxFuel() - 1) { SBX.toast('연료가 가득해요'); return false; }
    MN.fuel = Math.min(mnMaxFuel(), MN.fuel + 50);
    return true;
  }
};
function mnUseTool(id) {
  if (!MN || MN.over || P.dead || UI.cur || P.hide || !mnTool(id)) return false;
  if (!MN_USE[id]()) return false;
  S.mine.tools[id] = mnTool(id) - 1;
  mnDrawTools(); mnDrawHud(); persist();
  return true;
}
function mnExplode(b) {
  const L = MN.L, R = mnBoon('boom') ? 8 : 5;
  let broke = 0;
  for (let z = 1; z < L.n - 1; z++) for (let x = 1; x < L.n - 1; x++) {
    if (L.grid[mnIdx(L, x, z)] !== 2 || Math.hypot(mnCenter(x) - b.x, mnCenter(z) - b.z) > R) continue;
    L.grid[mnIdx(L, x, z)] = 0; broke++;
    if (Math.random() < 0.35) {
      const o = mnObj(L, 'ore', { cx: x, cz: z }, { ore: mnOrePick(MN.depth + 2, Math.random), left: 2 });
      MN.group.add(mnObjMesh(o));
    }
  }
  if (broke) {
    MN.group.remove(L.weakMesh); L.weakMesh.dispose();
    L.weakMesh = mnWallMesh(L, 2, L.weakMesh.material);
    MN.group.add(L.weakMesh);
    S.mine.blasted += broke; mnGoalAdd('blast', broke);
    MN.pathT = 0; MN.mapT = 0;
  }
  for (let k = L.foes.length - 1; k >= 0; k--) {
    const f = L.foes[k];
    if (Math.hypot(f.x - b.x, f.z - b.z) > R) continue;
    if (f.kind === 'spore') mnRemoveFoe(f);
    else f.stun = Math.max(f.stun, f.kind === 'worm' ? 3 : 7);
  }
  if (!P.hide && Math.hypot(P.x - b.x, P.z - b.z) < R * 0.65) mnHurt(25, '💥 자기 폭약에 휘말렸어요');
  mnFlash('#fb923c');
  Snd.tone(55, 0.7, 'sawtooth', 0.2, -20);
  mnNoise(b.x, b.z, 24);
  checkAch();
}
function mnUpdateHazards(dt) {
  const L = MN.L;
  for (let k = MN.bombs.length - 1; k >= 0; k--) {
    const b = MN.bombs[k];
    b.t -= dt;
    b.g.scale.setScalar(1 + Math.abs(Math.sin(b.t * 14)) * 0.35);
    if (b.t > 0) continue;
    MN.group.remove(b.g); MN.bombs.splice(k, 1);
    mnExplode(b);
    if (!MN || MN.over) return;
  }
  if (L.mod === 'quake') {
    MN.quakeT -= dt;
    if (MN.quakeT <= 0) {
      MN.quakeT = 3 + Math.random() * 3;
      const warn = new T.Mesh(MN_GEO.ring, MN_WARN);
      const x = P.x + rand(-2, 2), z = P.z + rand(-2, 2);
      warn.rotation.x = -Math.PI / 2; warn.scale.setScalar(1.8); warn.position.set(x, 0.08, z);
      MN.group.add(warn);
      MN.rocks.push({ warn, rock: null, x, z, t: 1.6 });
      Snd.tone(60, 0.5, 'triangle', 0.09, -20);
    }
  }
  for (let k = MN.rocks.length - 1; k >= 0; k--) {
    const q = MN.rocks[k];
    q.t -= dt;
    if (q.t < 0.45 && !q.rock) q.rock = mnPart(MN.group, MN_GEO.gem, mat(0x6a5a4a), q.x, MN_H, q.z, 1.2);
    if (q.rock) q.rock.position.y = Math.max(0.5, MN_H * q.t / 0.45);
    if (q.t > 0) continue;
    MN.group.remove(q.warn); if (q.rock) MN.group.remove(q.rock);
    MN.rocks.splice(k, 1);
    if (!P.hide && Math.hypot(P.x - q.x, P.z - q.z) < 1.8) mnHurt(20, '🪨 떨어진 돌에 맞았어요');
    if (!MN || MN.over) return;
  }
  for (let k = 0; k < L.objs.length; k++) {
    const o = L.objs[k];
    if (o.type !== 'trap' || o.used || Math.hypot(o.x - P.x, o.z - P.z) > 1) continue;
    // 웅크리면 가시 틈을 조심히 지나간다
    if (P.crouch) continue;
    o.used = true; o.mesh.scale.y = 0.2;
    mnNoise(P.x, P.z, 12);
    mnHurt(18, '🪤 가시 함정을 밟았어요');
    if (!MN || MN.over) return;
  }
}
/* ============================================================
   ⛏️ 갱도: 괴물 AI (시야 / 청각 / 길찾기)
   ============================================================ */
function mnSight(ax, az, bx_, bz) {
  const dx = bx_ - ax, dz = bz - az, d = Math.hypot(dx, dz);
  const steps = Math.ceil(d / 0.9);
  for (let s = 1; s < steps; s++) if (mnSolid(MN.L, mnCellOf(ax + dx * s / steps), mnCellOf(az + dz * s / steps))) return false;
  return true;
}
function mnNoise(x, z, radius, lure) {
  const L = MN.L;
  const mul = lure ? 1 : (1 - 0.1 * mnLv('boots')) * (mnBoon('hush') ? 0.5 : 1);
  let heard = null;           // 거리장은 소리 하나당 한 번만 계산한다
  for (let k = 0; k < L.foes.length; k++) {
    const f = L.foes[k], d = MN_FOES[f.kind];
    if (!d.hear || f.stun > 0 || f.kind === 'ghost' || f.kind === 'worm') continue;
    const reach = radius * mul * (d.hear / 17 + 0.35);
    if (Math.hypot(f.x - x, f.z - z) > reach) continue;
    heard = heard || { field: mnFlood(L, mnCellOf(x), mnCellOf(z), new Int16Array(L.n * L.n)) };
    f.heard = heard;
    f.alert = Math.max(f.alert, lure ? 7 : 4);
  }
}
function mnLooking(f) {
  const fx = -Math.sin(SBX.yaw), fz = -Math.cos(SBX.yaw);
  const dx = f.x - P.x, dz = f.z - P.z, d = Math.hypot(dx, dz) || 1;
  return (fx * dx + fz * dz) / d > 0.62 && d < 26 && mnSight(P.x, P.z, f.x, f.z);
}
// 거리장을 따라 다음 칸을 고른다. field 가 없으면 배회.
function mnNextCell(f, field) {
  const L = MN.L, cx = mnCellOf(f.x), cz = mnCellOf(f.z);
  const here = field ? field[mnIdx(L, cx, cz)] : -1;
  if (field && here === 0) return null;
  const open = [];
  for (let d = 0; d < 4; d++) {
    const nx = cx + MN_DIRS[d][0], nz = cz + MN_DIRS[d][1];
    if (mnSolid(L, nx, nz)) continue;
    if (field && here > 0 && field[mnIdx(L, nx, nz)] >= 0 && field[mnIdx(L, nx, nz)] < here) return { cx: nx, cz: nz };
    open.push({ cx: nx, cz: nz });
  }
  if (!open.length) return null;
  const fresh = open.filter(c => mnIdx(L, c.cx, c.cz) !== f.prev);
  f.prev = mnIdx(L, cx, cz);
  return pick(fresh.length ? fresh : open);
}
function mnStepTo(f, tx, tz, speed, dt) {
  const dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz);
  if (d < 0.001) return true;
  const s = Math.min(d, speed * dt);
  f.x += dx / d * s; f.z += dz / d * s;
  f.mesh.rotation.y = Math.atan2(dx, dz);
  return d - s < 0.05;
}
function mnWalk(f, field, speed, dt) {
  if (!mnStepTo(f, f.tx, f.tz, speed, dt)) return;
  const c = mnNextCell(f, field);
  if (!c) { if (field && field !== MN.L.toP) { f.heard = null; f.alert = 0; } return; }
  f.tx = mnCenter(c.cx); f.tz = mnCenter(c.cz);
}
const MN_AI = {
  crawler(f, dt, d, dist) {
    const sees = !P.hide && dist < d.sight * (MN.fuel > 0 ? 1 : 0.55) && mnSight(f.x, f.z, P.x, P.z);
    if (sees) { if (f.alert <= 0) Snd.tone(180, 0.35, 'sawtooth', 0.08, 220); f.alert = 3.5; f.heard = null; }
    const chasing = f.alert > 0 && !P.hide;
    if (sees && dist < MN_CELL) return mnStepTo(f, P.x, P.z, d.speed, dt);
    mnWalk(f, chasing ? (f.heard ? f.heard.field : MN.L.toP) : null, chasing ? d.speed : d.speed * 0.45, dt);
  },
  listener(f, dt, d, dist) {
    const field = f.alert > 0 && f.heard ? f.heard.field : null;
    if (field && !P.hide && dist < 3.2 && !P.crouch) return mnStepTo(f, P.x, P.z, d.speed, dt);
    mnWalk(f, field, field ? d.speed : 1.3, dt);
  },
  statue(f, dt, d, dist) {
    if (mnLooking(f) && (MN.fuel > 0 || MN.flareT > 0)) return;
    if (P.hide || dist > d.sight * 1.4) return mnWalk(f, null, 1, dt);
    if (dist < MN_CELL && mnSight(f.x, f.z, P.x, P.z)) return mnStepTo(f, P.x, P.z, d.speed, dt);
    mnWalk(f, MN.L.toP, d.speed, dt);
  },
  spore(f, dt, d, dist) {
    const puff = Math.max(0, f.alert);
    f.mesh.scale.setScalar(1 + puff * 0.18);
    if (dist < 2.8 && f.cd <= 0 && !P.hide) {
      f.cd = 3.5; f.alert = 1;
      Snd.tone(240, 0.4, 'triangle', 0.07, -140);
      mnFlash('#65a30d');
      mnHurt(d.dmg, '🍄 포자를 너무 많이 마셨어요');
    }
  },
  ghost(f, dt, d, dist) {
    const repel = MN.flareT > 0;
    if (P.hide) return mnStepTo(f, f.x + Math.sin(MN.t) * 3, f.z + Math.cos(MN.t) * 3, 1, dt);
    const dir = repel && dist < 14 ? -2.2 : 1;
    const size = MN.L.n * MN_CELL;
    mnStepTo(f, Math.max(2, Math.min(size - 2, f.x + (P.x - f.x) * dir)), Math.max(2, Math.min(size - 2, f.z + (P.z - f.z) * dir)), d.speed * (dist > 20 ? 1.8 : 1), dt);
    f.mesh.position.y = Math.sin(MN.t * 2) * 0.2;
  },
  worm(f, dt, d, dist) {
    const flee = MN.flareT > 0 && dist < 16;
    const rage = 1 + MN.L.have * 0.12;
    if (flee) mnStepTo(f, f.x * 2 - P.x, f.z * 2 - P.z, 2, dt);
    else mnStepTo(f, P.x, P.z, d.speed * rage * (P.hide ? 0.35 : 1), dt);
    const size = MN.L.n * MN_CELL;
    f.x = Math.max(2, Math.min(size - 2, f.x)); f.z = Math.max(2, Math.min(size - 2, f.z));
    let px = f.x, pz = f.z;
    for (let k = 0; k < f.trail.length; k++) {
      const s = f.trail[k], dx = s.x - px, dz = s.z - pz, gap = Math.hypot(dx, dz);
      if (gap > 1.1) { s.x = px + dx / gap * 1.1; s.z = pz + dz / gap * 1.1; }
      s.m.position.set(s.x, 1 + Math.sin(MN.t * 5 + k) * 0.2, s.z);
      px = s.x; pz = s.z;
    }
    if (Math.random() < dt * 0.5) Snd.tone(48, 0.6, 'sawtooth', Math.max(0.02, 0.14 - dist * 0.005), 10);
  }
};
function mnRemoveFoe(f) {
  const k = MN.L.foes.indexOf(f);
  if (k >= 0) MN.L.foes.splice(k, 1);
  MN.group.remove(f.mesh);
  if (f.trail) f.trail.forEach(s => MN.group.remove(s.m));
}
function mnUpdateFoes(dt) {
  const L = MN.L;
  MN.pathT -= dt;
  if (MN.pathT <= 0) { MN.pathT = 0.35; mnFlood(L, mnCellOf(P.x), mnCellOf(P.z), L.toP); }
  const haste = (diff().spd) * (mnBoon('greed') ? 1.08 : 1) * Math.min(1.25, 1 + MN.depth * 0.012) * (MN.floorT > 150 ? 1.15 : 1);
  let danger = 99;
  for (let k = L.foes.length - 1; k >= 0; k--) {
    const f = L.foes[k], d = MN_FOES[f.kind];
    const dist = Math.hypot(f.x - P.x, f.z - P.z);
    if (f.alert > 0) f.alert -= dt;
    if (f.cd > 0) f.cd -= dt;
    if (f.stun > 0) {
      f.stun -= dt;
      f.mesh.rotation.z = Math.sin(MN.t * 20) * 0.06;
      continue;
    }
    f.mesh.rotation.z = 0;
    // 층에 막 도착한 직후에는 괴물이 움직이지 않는다
    if (MN.floorT > 2.5) MN_AI[f.kind](f, dt * haste, d, dist);
    if (!MN || MN.over) return 99;
    f.mesh.position.x = f.x; f.mesh.position.z = f.z;
    if (f.kind === 'spore') continue;
    if (dist < danger) danger = dist;
    const reach = f.kind === 'worm' ? 2 : 1.25;
    if (dist > reach || P.hide || f.cd > 0 || MN.floorT <= 2.5) continue;
    if (MN.cart > 0 && f.kind !== 'worm') { f.stun = 6; SBX.toast('🛒 쾅! ' + d.n + ' 기절', '#86efac'); continue; }
    if (f.kind === 'statue' && mnLooking(f)) continue;
    f.cd = 3;
    mnHurt(d.dmg + Math.floor(MN.depth / 3), d.e + ' ' + d.n + '에게 당했어요');
    if (!MN || MN.over) return 99;
    // 때린 괴물은 잠깐 물러나 도망칠 틈을 준다
    f.stun = f.kind === 'worm' ? 2.5 : 1.8;
  }
  return danger;
}
/* ============================================================
   ⛏️ 갱도: HUD / 미니맵
   ============================================================ */
let MNH = null;
function mnBuildHud() {
  const css = el('style');
  css.textContent = '#mnHud{position:absolute;inset:0;pointer-events:none;display:none}#mnHud button{pointer-events:auto}' +
    '#mnTools{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:7;display:flex;gap:5px}' +
    '#mnMap{position:absolute;right:8px;top:54px;width:132px;height:132px;border-radius:10px;border:2px solid #ffffff33;background:#000a;z-index:6}' +
    '@media(max-width:720px){#mnTools{left:8px;transform:none;flex-direction:column;bottom:auto;top:262px}#mnPrompt{bottom:calc(215px + env(safe-area-inset-bottom))!important}#mnMap{width:104px;height:104px}}' +
    '@media(max-height:520px){#mnMap{width:96px;height:96px}#mnTools button{height:44px!important}}';
  document.head.appendChild(css);
  const root = el('div', { id: 'mnHud' });
  const vig = el('div', { style: 'position:absolute;inset:0;z-index:4' });
  const flash = el('div', { style: 'position:absolute;inset:0;z-index:12;opacity:0;transition:opacity .2s' });
  const info = el('div', { className: 'chip', style: 'left:10px;top:10px;font-size:15px' });
  const goal = el('div', { className: 'chip', style: 'left:10px;top:46px' });
  const bars = el('div', { className: 'chip', style: 'left:10px;top:82px;width:168px;font-size:11px' });
  const mkBar = color => {
    const wrap = el('div', { style: 'height:9px;background:#0006;border-radius:6px;margin-top:2px' });
    const fill = el('div', { style: 'height:9px;width:100%;border-radius:6px;background:' + color });
    wrap.appendChild(fill);
    const txt = el('div', {});
    bars.append(txt, wrap);
    return { txt, fill };
  };
  const hp = mkBar('#ef4444'), fuel = mkBar('#f59e0b');
  const bag = el('div', { className: 'chip', style: 'left:10px;top:156px;font-size:12px;max-width:200px' });
  const prompt = el('div', { className: 'chip', id: 'mnPrompt', style: 'left:50%;bottom:calc(86px + env(safe-area-inset-bottom));transform:translateX(-50%);display:none;font-size:15px;white-space:nowrap' });
  const work = el('div', { style: 'position:absolute;left:50%;top:60%;width:180px;margin-left:-90px;height:12px;background:#000a;border:2px solid #fff5;border-radius:8px;z-index:7;display:none;overflow:hidden' });
  const workFill = el('div', { style: 'height:100%;width:0;background:#facc15' });
  work.appendChild(workFill);
  const map = el('canvas', { id: 'mnMap', width: 132, height: 132 });
  const pause = el('button', { className: 'btn', style: 'position:absolute;right:8px;top:8px;z-index:7;padding:7px 14px' }, '⏸️');
  pause.onclick = () => openPanel('pause');
  const tools = el('div', { id: 'mnTools' });
  const toolBtns = MN_TOOL_IDS.map((id, k) => {
    const b = el('button', { className: 'btn', style: 'width:52px;height:52px;padding:0;font-size:21px;line-height:1.05;position:relative', title: MN_TOOLS[id].n + ' (' + (k + 1) + ')' });
    b.onclick = () => mnUseTool(id);
    tools.appendChild(b);
    return b;
  });
  const hide = el('div', { style: 'position:absolute;inset:0;background:#000d;z-index:5;display:none;align-items:center;justify-content:center;font-weight:900;text-align:center' }, '🚪 사물함 안…<br><small>E(조작)로 나가기</small>');
  root.append(vig, hide, flash, info, goal, bars, bag, prompt, work, map, pause, tools);
  document.body.appendChild(root);
  MNH = { root, vig, flash, info, goal, hp, fuel, bag, prompt, work, workFill, map, ctx: map.getContext('2d'), tools: toolBtns, hide, dark: -1 };
}
function mnHudShow(on) {
  if (!MNH) mnBuildHud();
  MNH.root.style.display = on ? 'block' : 'none';
  document.getElementById('hud').style.display = on ? 'none' : '';
  if (on) { MN.hide = MNH.hide; MNH.hide.style.display = 'none'; MNH.dark = -1; MNH.prompt.style.display = 'none'; MNH.work.style.display = 'none'; }
}
function mnFlash(color) {
  if (!MNH) return;
  const f = MNH.flash;
  f.style.background = color; f.style.opacity = 0.5;
  setTimeout(() => { f.style.opacity = 0; }, 170);
}
function mnDrawTools() {
  if (!MN || !MNH) return;
  MN_TOOL_IDS.forEach((id, k) => {
    const n = mnTool(id), b = MNH.tools[k];
    b.innerHTML = MN_TOOLS[id].e + '<br><small style="font-size:11px">×' + n + '</small>';
    b.disabled = !n;
  });
}
function mnDrawHud() {
  if (!MN || !MNH) return;
  const L = MN.L;
  MNH.info.textContent = '⛏️ 지하 ' + MN.depth + '층 · ' + mnBiome(MN.depth).n;
  MNH.goal.textContent = L.power ? '🛗 승강기 가동! 찾아가세요' : (L.boss ? '🔥 화로 ' : '🔌 퓨즈 ') + L.have + ' / ' + L.need + (MN.follow ? ' · 👷 동행' : '');
  MNH.hp.txt.textContent = '❤️ ' + Math.ceil(P.hp) + ' / ' + P.maxHp;
  MNH.hp.fill.style.width = (P.hp / P.maxHp * 100) + '%';
  MNH.fuel.txt.textContent = '🏮 연료 ' + Math.ceil(MN.fuel) + (MN.fuel <= 0 ? ' — 어둠이 파고들어요!' : '');
  MNH.fuel.fill.style.width = Math.min(100, MN.fuel / mnMaxFuel() * 100) + '%';
  const ores = Object.keys(MN.bag).map(id => MN_ORES[id].e + MN.bag[id]).join(' ');
  const boons = Object.keys(MN.boons).map(id => MN_BOONS.find(b => b.id === id).e).join('');
  MNH.bag.innerHTML = '🎒 ' + mnBagCount() + '/' + mnBagCap() + ' · 💰 ' + MN.gold + (ores ? '<br>' + ores : '') + (boons ? '<br>' + boons : '') +
    (MN.flareT > 0 ? '<br>🎇 ' + Math.ceil(MN.flareT) : '') + (MN.cart > 0 ? ' 🛒 ' + Math.ceil(MN.cart) : '') + (P.crouch ? '<br>🧎 웅크림' : '');
}
function mnReveal() {
  const L = MN.L, cx = mnCellOf(P.x), cz = mnCellOf(P.z);
  const R = MN.flareT > 0 ? 5 : MN.fuel > 0 ? 3 : 1;
  for (let z = cz - R; z <= cz + R; z++) for (let x = cx - R; x <= cx + R; x++) {
    if (mnInside(L, x, z) && Math.hypot(x - cx, z - cz) <= R + 0.4) L.seen[mnIdx(L, x, z)] = 1;
  }
}
const MN_MAPCOL = { lift: '#22c55e', fuse: '#facc15', brazier: '#fb923c', ore: '#67e8f9', locker: '#94a3b8', oil: '#f87171', chest: '#d97706', shrine: '#c084fc', miner: '#60a5fa', cart: '#a8a29e', trap: '#991b1b' };
function mnDrawMap() {
  const L = MN.L, c = MNH.ctx, W = MNH.map.width, s = W / L.n, sense = mnLv('sense');
  c.clearRect(0, 0, W, W);
  for (let k = 0; k < L.grid.length; k++) {
    if (!L.seen[k]) continue;
    const v = L.grid[k];
    c.fillStyle = v === 0 ? '#6b5f52' : v === 2 ? '#b08850' : '#241e1a';
    c.fillRect((k % L.n) * s, Math.floor(k / L.n) * s, s + 0.5, s + 0.5);
  }
  const dot = (x, z, color, r) => { c.fillStyle = color; c.beginPath(); c.arc(x / MN_CELL * s, z / MN_CELL * s, r, 0, 7); c.fill(); };
  L.objs.forEach(o => {
    if (o.used) return;
    const known = L.seen[mnIdx(L, o.cx, o.cz)] || (sense >= 1 && o.type === 'ore') || (sense >= 2 && (o.type === 'fuse' || o.type === 'brazier')) || (o.type === 'lift' && L.power);
    if (known) dot(o.x, o.z, MN_MAPCOL[o.type], o.type === 'lift' ? 4 : 2.4);
  });
  L.foes.forEach(f => {
    if (f.kind === 'worm' || (sense >= 3 && L.seen[mnIdx(L, mnCellOf(f.x), mnCellOf(f.z))])) dot(f.x, f.z, '#ef4444', f.kind === 'worm' ? 4.5 : 2.6);
  });
  dot(P.x, P.z, '#ffffff', 3);
  c.strokeStyle = '#ffffff'; c.beginPath();
  c.moveTo(P.x / MN_CELL * s, P.z / MN_CELL * s);
  c.lineTo(P.x / MN_CELL * s - Math.sin(SBX.yaw) * 8, P.z / MN_CELL * s - Math.cos(SBX.yaw) * 8);
  c.stroke();
}
/* ============================================================
   ⛏️ 갱도: 매 프레임 갱신 + 호텔 루프에 연결
   ============================================================ */
function mnCollide(p) {
  const L = MN.L, cx = mnCellOf(p.x), cz = mnCellOf(p.z), list = MN.boxes;
  let n = 0;
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    if (!mnSolid(L, cx + dx, cz + dz)) continue;
    const b = MN.pool[n] || (MN.pool[n] = { x0: 0, x1: 0, z0: 0, z1: 0 });
    b.x0 = (cx + dx) * MN_CELL; b.x1 = b.x0 + MN_CELL; b.z0 = (cz + dz) * MN_CELL; b.z1 = b.z0 + MN_CELL;
    list[n++] = b;
  }
  list.length = n;
  SBX.collide(p, list, 0.55);
}
function mnUpdatePlayer(dt) {
  if (P.hide) {
    MNH.prompt.style.display = 'none';
    if (SBX.eat('a1')) {
      P.x = P.hide.x; P.z = P.hide.z; P.hide = null;
      MN.hide.style.display = 'none';
      MN.inv = Math.max(MN.inv, 0.5);
    }
    SBX.in.a2 = false;
    return;
  }
  if (SBX.eat('a2')) { P.crouch = !P.crouch; mnDrawHud(); }
  const mv = SBX.move();
  const sp = 5.4 * (1 + 0.05 * mnLv('boots') + (mnBoon('swift') ? 0.12 : 0)) * (P.crouch ? 0.5 : 1) * (MN.cart > 0 ? 1.8 : 1);
  if (!MN.pool) MN.pool = [];
  // 한 프레임 이동을 둘로 나눠 벽 모서리를 뚫지 않게 한다
  for (let k = 0; k < 2; k++) {
    const p = MN.p || (MN.p = { x: 0, z: 0 });
    p.x = P.x + mv.x * sp * dt / 2; p.z = P.z + mv.z * sp * dt / 2;
    mnCollide(p);
    P.x = p.x; P.z = p.z;
  }
  if (mv.mag > 0.15 && !P.crouch) {
    MN.stepT -= dt;
    if (MN.stepT <= 0) { MN.stepT = 0.45; Snd.step(); mnNoise(P.x, P.z, MN.cart > 0 ? 16 : 8.5 * mv.mag); }
  }
  const o = mnNearest();
  const txt = MN.work ? '⛏️ 캐는 중… (움직이면 멈춰요)' : o ? MN_PROMPT[o.type](o) : '';
  if (MNH.prompt.textContent !== txt) MNH.prompt.textContent = txt;
  MNH.prompt.style.display = txt ? 'block' : 'none';
  if (SBX.eat('a1') && o && !MN.work) mnInteract(o);
}
function mnUpdateMiner() {
  const o = MN.follow;
  if (!o) return;
  const dx = P.x - o.x, dz = P.z - o.z, d = Math.hypot(dx, dz);
  if (d > 18) { o.x = P.x; o.z = P.z; }
  else if (d > 1.8) {
    const p = { x: o.x + dx / d * (d - 1.8), z: o.z + dz / d * (d - 1.8) };
    mnCollide(p);
    o.x = p.x; o.z = p.z;
  }
  o.mesh.position.set(o.x, 0, o.z);
}
function mnRescueCheck() {
  if (!MN.follow) return;
  MN.follow.mesh.visible = false; MN.follow = null;
  MN.rescued++; S.mine.rescued++; mnGoalAdd('rescue', 1);
  const g = mnGold(90 + MN.depth * 25);
  const id = mnOrePick(MN.depth + 2, Math.random);
  mnAddOre(id, 3);
  SBX.toast('👷 광부 구출! 💰' + g + ' · ' + MN_ORES[id].e + ' 선물', '#93c5fd');
  checkAch();
}
function mnTick(dt) {
  if (!MN || MN.over || P.dead) return;
  MN.t += dt; MN.floorT += dt; P.runT += dt;
  if (MN.inv > 0) MN.inv -= dt;
  if (MN.flareT > 0) MN.flareT -= dt;
  if (MN.cart > 0) MN.cart -= dt;
  if (MN.fuel > 0) MN.fuel = Math.max(0, MN.fuel - dt * 0.62 * (mnBoon('ember') ? 0.65 : 1) * (P.hide ? 0.3 : 1));
  else if (MN.flareT <= 0) {
    P.hp = Math.max(0, P.hp - 1.3 * dt * diff().dmg);
    if (P.hp <= 0) return mnDie('🌑 등불이 꺼진 갱도에서 길을 잃었어요');
  }
  mnUpdatePlayer(dt);
  if (!MN || MN.over || UI.cur) return;
  mnUpdateWork(dt);
  mnUpdateMiner();
  mnUpdateHazards(dt);
  if (!MN || MN.over) return;
  const danger = mnUpdateFoes(dt);
  if (!MN || MN.over) return;
  MN.mapT -= dt;
  if (MN.mapT <= 0) { MN.mapT = 0.2; mnReveal(); mnDrawMap(); }
  MN.hudT -= dt;
  if (MN.hudT <= 0) {
    MN.hudT = 0.3; mnDrawHud();
    const level = P.hp < P.maxHp * 0.3 ? 2 : danger < 9 ? 1 : 0;
    if (level !== MNH.dark) {
      MNH.dark = level;
      MNH.vig.style.background = 'radial-gradient(ellipse at center,transparent ' + [45, 35, 25][level] + '%,' + ['#000d', '#2a0000dd', '#7f0000cc'][level] + ' 100%)';
    }
    if (danger < 9) Snd.tone(55, 0.12, 'sine', 0.12 - danger * 0.01, -10);
  }
}
function mnLights() {
  const biome = mnBiome(MN.depth);
  const dim = (MN.L.mod === 'dark' ? 0.65 : 1) * (mnBoon('eye') ? 1.35 : 1);
  const fuel = MN.fuel > 0 ? 0.55 + 0.45 * Math.min(1, MN.fuel / 40) : 0.2;
  const flare = MN.flareT > 0;
  scene.fog.near = 4;
  scene.fog.far = (flare ? 52 : 9 + 22 * fuel) * dim;
  torch.color.setHex(flare ? 0xffe8c0 : biome.lamp);
  torch.distance = (flare ? 40 : 8 + 14 * fuel) * dim;
  torch.intensity = flare ? 1.7 : 1.15 * fuel;
  lamps.forEach((l, k) => {
    const o = k === 0 ? MN.L.exit : null;
    l.color.setHex(o ? (MN.L.power ? 0x40ff80 : 0xff4040) : biome.lamp);
    if (o) { l.position.set(o.x, 2.6, o.z); l.intensity = 0.9; }
    else { l.position.set(P.x + (k === 1 ? 7 : -7), 2.8, P.z + (k === 1 ? -7 : 7)); l.intensity = 0.18 * fuel; }
  });
}
// 호텔 루프의 각 단계를 갱도 원정 중에는 바꿔 끼운다
const _updatePlayerMine = updatePlayer;
updatePlayer = function (dt) { if (MN) mnTick(dt); else _updatePlayerMine(dt); };
const _updateEventsMine = updateEvents;
updateEvents = function (dt) { if (!MN) _updateEventsMine(dt); };
const _updateExtMine = updateExt;
updateExt = function (dt) { if (!MN) _updateExtMine(dt); };
const _updateLightsMine = updateLights;
updateLights = function (dt) { if (MN) mnLights(); else _updateLightsMine(dt); };
const _updateCameraMine = updateCamera;
updateCamera = function () {
  if (!MN) return _updateCameraMine();
  const shake = MN.rocks.length || MN.cart > 0 ? 0.03 : 0;
  cam.position.set(P.x + rand(-shake, shake), (P.hide || P.crouch ? 1.15 : 1.75) + rand(-shake, shake), P.z);
  cam.rotation.order = 'YXZ';
  cam.rotation.set(Math.max(-1, Math.min(1, 0.35 - SBX.pitch)), SBX.yaw, 0);
};
const _refreshHudMine = refreshHud;
refreshHud = function () { if (!MN) _refreshHudMine(); };
const _useQuickMine = useQuick;
useQuick = function () { if (!MN) _useQuickMine(); };
const _reviveMine = revive;
revive = function () {
  if (!MN) return _reviveMine();
  P.x = P.z = mnCenter(1); P.hide = null; MN.hide.style.display = 'none'; MN.inv = 3;
};
addEventListener('keydown', e => {
  if (!MN || e.repeat) return;
  const k = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code);
  if (k >= 0) mnUseTool(MN_TOOL_IDS[k]);
});
/* ============================================================
   ⛏️ 갱도: 창 (거점 / 대장간 / 보급 / 도감 / 승강기 / 결과)
   ============================================================ */
const MN_TABS = [['mnHub', '🛗 원정'], ['mnForge', '⚒️ 대장간'], ['mnShop', '🧨 보급'], ['mnBook', '📖 도감'], ['mnHelp', '❓ 안내']];
function mnShell(key, title) {
  let h = head(title + ' <small style="opacity:.7">💰 ' + SBX.fmt(S.gold) + '</small>');
  if (!MN) h += '<div style="display:flex;gap:4px;margin-bottom:8px">' + MN_TABS.map(t => '<button class="btn ' + (t[0] === key ? 'g' : '') + '" data-mt="' + t[0] + '" style="flex:1;font-size:11px;padding:9px 2px">' + t[1] + '</button>').join('') + '</div>';
  h += '<div style="font-size:13px;margin-bottom:8px;padding:6px 8px;background:#ffffff10;border-radius:10px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px">' +
    MN_ORE_IDS.map(id => '<span title="' + MN_ORES[id].n + '">' + MN_ORES[id].e + ' ' + mnOre(id) + '</span>').join('') + '</div>';
  return h;
}
function mnPanel(key, html) {
  const same = UI.cur === key, top = same ? UI.box.scrollTop : 0;
  UI.cur = key; UI.panel.style.display = 'flex';
  UI.box.innerHTML = html;
  UI.box.scrollTop = top;
  const x = document.getElementById('pX');
  if (x) x.onclick = MN || !P.dead ? closePanel : showLobby;
  wshClick('data-mt', k => openPanel(k));
}
function mnOreText(ores) {
  const s = Object.keys(ores).map(id => MN_ORES[id].e + ' ' + MN_ORES[id].n + ' ×' + ores[id]).join(', ');
  return s || '없음';
}
PANEL_EXT.mnHub = function () {
  let h = mnShell('mnHub', '⛏️ 지하 갱도');
  const max = mnMaxStart();
  S.mine.startAt = Math.max(1, Math.min(max, S.mine.startAt | 0));
  const starts = [1];
  for (let k = 1; k <= mnLv('start'); k++) if (1 + k * 4 <= max) starts.push(1 + k * 4);
  h += '<div style="font-size:13px;line-height:1.6">퓨즈를 찾아 승강기를 살리고, 전리품을 챙겨 <b>귀환</b>하거나 <b>더 깊이</b> 내려가세요.<br>최고 ' + (S.mine.best || 0) + '층 · 귀환 ' + S.mine.ext + '번 · 최고 수확 💰' + SBX.fmt(S.mine.bestHaul) + ' · 난이도 ' + diff().n + '</div>';
  if (starts.length > 1) h += '<div style="display:flex;gap:6px;margin-top:8px">' + starts.map(d => '<button class="btn ' + (S.mine.startAt === d ? 'o' : '') + '" data-st="' + d + '" style="flex:1">' + d + '층부터</button>').join('') + '</div>';
  const busy = !P.dead;       // 호텔 도전 중에는 둘러보기만 할 수 있다
  h += btn(busy ? '호텔 도전을 마친 뒤 로비에서 출발하세요' : '▶ 갱도로 내려가기', 'g', 'mnGo', 'style="width:100%;padding:13px;font-size:17px;margin:8px 0" ' + (busy ? 'disabled' : ''));
  h += '<b>📋 오늘의 광산 의뢰</b>' + mnGoals().map(g => {
    const def = MN_GOALS.find(x => x.id === g.id);
    return wshRow(def.t(g.need) + '<br><small style="opacity:.75">' + g.have + ' / ' + g.need + '</small>', g.done ? '✅' : '💰 ' + g.r, g.done);
  }).join('');
  if (S.mine.log.length) h += '<b>최근 원정</b>' + S.mine.log.slice(0, 4).map(l => '<div style="font-size:12px;opacity:.8">' + (l.ok ? '🛗 귀환' : '💀 조난') + ' · ' + l.d + '층 · 💰' + SBX.fmt(l.v) + ' · ' + fmtTime(l.t) + '</div>').join('');
  mnPanel('mnHub', h);
  wshClick('data-st', d => { S.mine.startAt = +d; persist(); PANEL_EXT.mnHub(); });
  document.getElementById('mnGo').onclick = () => mnStart(S.mine.startAt);
};
PANEL_EXT.mnForge = function () {
  let h = mnShell('mnForge', '⚒️ 광부의 대장간');
  h += MN_FORGE_IDS.map(id => {
    const f = MN_FORGE[id], lv = mnLv(id), maxed = lv >= f.max;
    let info = lv ? '현재: ' + f.desc(lv) : '아직 없음';
    if (!maxed) {
      const c = mnForgeCost(id);
      info += '<br>다음: ' + f.desc(lv + 1) + '<br>💰' + c.gold + ' ' + Object.keys(c.ores).map(o => '<span style="color:' + (mnOre(o) >= c.ores[o] ? '#86efac' : '#fca5a5') + '">' + MN_ORES[o].e + c.ores[o] + '</span>').join(' ');
    }
    const right = maxed ? '<small>최대 ✅</small>' : '<button class="btn o" data-fg="' + id + '" style="padding:11px" ' + (mnCanForge(id) ? '' : 'disabled') + '>제작</button>';
    return wshRow(f.e + ' <b>' + f.n + '</b> <small style="color:#fde047">' + lv + '/' + f.max + '</small><br><small style="opacity:.8">' + info + '</small>', right, maxed);
  }).join('');
  mnPanel('mnForge', h);
  wshClick('data-fg', id => { mnDoForge(id); PANEL_EXT.mnForge(); });
};
PANEL_EXT.mnShop = function () {
  let h = mnShell('mnShop', '🧨 갱도 보급소');
  h += MN_TOOL_IDS.map(id => {
    const t = MN_TOOLS[id], n = mnTool(id);
    return wshRow(t.e + ' <b>' + t.n + '</b> <small>' + n + '/' + t.max + '</small><br><small style="opacity:.75">' + t.desc + '</small>',
      '<button class="btn g" data-bt="' + id + '" style="padding:11px" ' + (n < t.max && S.gold >= t.price ? '' : 'disabled') + '>💰' + t.price + '</button>');
  }).join('');
  h += '<b>광석 팔기</b>' + MN_ORE_IDS.filter(id => mnOre(id)).map(id => wshRow(MN_ORES[id].e + ' ' + MN_ORES[id].n + ' <small>×' + mnOre(id) + ' · 개당 ' + MN_ORES[id].gold + '</small>',
    '<button class="btn o" data-s1="' + id + '" style="padding:10px">1개</button> <button class="btn r" data-sa="' + id + '" style="padding:10px">전부</button>')).join('');
  h += '<b>호텔 공방 재료로 교환</b>' + MN_TRADES.map((t, k) => wshRow(MN_ORES[t.ore].e + ' ×' + t.n + ' → ' + MATS[t.mat].e + ' ' + MATS[t.mat].n + ' <small>(보유 ' + matCount(t.mat) + ')</small>',
    '<button class="btn" data-tr="' + k + '" style="padding:10px" ' + (mnOre(t.ore) >= t.n && matCount(t.mat) < MAT_CAP ? '' : 'disabled') + '>교환</button>')).join('');
  mnPanel('mnShop', h);
  wshClick('data-bt', id => { mnBuyTool(id); PANEL_EXT.mnShop(); });
  wshClick('data-s1', id => { mnSellOre(id, 1); PANEL_EXT.mnShop(); });
  wshClick('data-sa', id => { mnSellOre(id, 999); PANEL_EXT.mnShop(); });
  wshClick('data-tr', k => { mnTrade(+k); PANEL_EXT.mnShop(); });
};
const MN_BOOK_REWARD = [{ n: 4, r: 150 }, { n: 8, r: 350 }, { n: 12, r: 700 }, { n: 16, r: 1500 }];
function mnBookEntries() {
  return MN_ORE_IDS.map(id => ({ id, e: MN_ORES[id].e, n: MN_ORES[id].n, d: MN_ORES[id].from + '층부터 · 개당 💰' + MN_ORES[id].gold }))
    .concat(Object.keys(MN_FOES).map(id => ({ id, e: MN_FOES[id].e, n: MN_FOES[id].n, d: MN_FOES[id].tip })))
    .concat(MN_BIOMES.map(b => ({ id: b.id, e: '🪨', n: b.n, d: b.from + '층부터 펼쳐져요' })));
}
const mnSeenCount = () => mnBookEntries().filter(x => S.mine.seen[x.id]).length;
function mnClaimBook(k) {
  const r = MN_BOOK_REWARD[k];
  if (!r || S.mine.claim[r.n] || mnSeenCount() < r.n) return false;
  S.mine.claim[r.n] = 1; S.gold += r.r; S.totalGold += r.r;
  Snd.win(); checkAch(); persist();
  return true;
}
PANEL_EXT.mnBook = function () {
  const all = mnBookEntries(), n = mnSeenCount();
  let h = mnShell('mnBook', '📖 갱도 도감 <small>' + n + '/' + all.length + '</small>');
  h += '<div style="display:flex;gap:5px;flex-wrap:wrap">' + MN_BOOK_REWARD.map((r, k) =>
    '<button class="btn ' + (S.mine.claim[r.n] ? '' : 'o') + '" data-bk="' + k + '" style="flex:1;font-size:12px" ' + (!S.mine.claim[r.n] && n >= r.n ? '' : 'disabled') + '>' + r.n + '종<br>' + (S.mine.claim[r.n] ? '✅' : '💰' + r.r) + '</button>').join('') + '</div>';
  h += all.map(x => {
    const seen = S.mine.seen[x.id];
    return wshRow((seen ? x.e : '❔') + ' <b>' + (seen ? x.n : '???') + '</b><br><small style="opacity:.75">' + (seen ? x.d : '아직 만나지 못했어요') + '</small>', '');
  }).join('');
  mnPanel('mnBook', h);
  wshClick('data-bk', k => { mnClaimBook(+k); PANEL_EXT.mnBook(); });
};
PANEL_EXT.mnHelp = function () {
  let h = mnShell('mnHelp', '❓ 갱도 안내');
  const rows = [
    '🔌 <b>퓨즈</b>를 모두 끼우면 승강기가 켜져요. 5층마다는 <b>화로 3개</b>에 불을 붙여 지렁이를 쫓아요.',
    '⛏️ 광맥은 조작(E)으로 캐요. 캐는 동안 움직이면 멈추고, 소리가 커요.',
    '🙈 <b>웅크리기(F)</b>: 발소리가 사라지고 가시 함정을 피해요.',
    '🏮 등불 연료가 0이 되면 체력이 줄어요. 등유를 챙기세요.',
    '🧨 도구는 화면의 버튼(숫자키 1~5). 갈색 <b>금 간 벽</b>은 폭약으로 부숴요.',
    '🛗 귀환하면 전리품 100%, 쓰러지면 일부만 가져와요. 욕심은 적당히!',
    '🗺️ 지도: 흰 점 = 나, 초록 = 승강기, 노랑 = 퓨즈, 하늘색 = 광맥, 보라 = 제단.'
  ];
  h += rows.map(t => '<div style="font-size:13px;line-height:1.6;margin:6px 0">' + t + '</div>').join('');
  if (MN) h += btn('알겠어요', 'g', 'mnOk', 'style="width:100%;padding:12px"');
  mnPanel('mnHelp', h);
  const ok = document.getElementById('mnOk');
  if (ok) ok.onclick = closePanel;
};
PANEL_EXT.mnLift = function () {
  if (!MN) return;
  mnRescueCheck();
  let h = head('🛗 승강기');
  h += '<div style="font-size:14px;line-height:1.7">지금 자루: ' + mnOreText(MN.bag) + '<br>골드 💰 ' + MN.gold + ' · 광석 가치 💰 ' + mnBagValue() + '<br>❤️ ' + Math.ceil(P.hp) + ' / ' + P.maxHp + ' · 🏮 ' + Math.ceil(MN.fuel) + '</div>';
  h += '<div style="display:flex;gap:8px;margin-top:12px">' + btn('⬆️ 귀환하기<br><small>전리품 확정 + 층 보너스</small>', 'o', 'mnUp', 'style="flex:1;padding:13px"') +
    btn('⬇️ ' + (MN.depth + 1) + '층으로<br><small>' + ((MN.depth + 1) % 5 === 0 ? '🪱 지렁이 층!' : mnBiome(MN.depth + 1).n) + '</small>', 'g', 'mnDown', 'style="flex:1;padding:13px"') + '</div>';
  mnPanel('mnLift', h);
  document.getElementById('mnUp').onclick = mnExtract;
  document.getElementById('mnDown').onclick = mnDescend;
  mnDrawHud();
};
function mnBoonChoices() {
  const pool = MN_BOONS.filter(b => !MN.boons[b.id]), out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out;
}
function mnTakeBoon(id) {
  MN.boons[id] = 1;
  if (id === 'boom') S.mine.tools.dynamite = Math.min(MN_TOOLS.dynamite.max, mnTool('dynamite') + 2);
  if (id === 'map') MN.L.seen.fill(1);
  MN.mapT = 0;
  mnDrawTools(); mnDrawHud(); persist();
}
PANEL_EXT.mnShrine = function () {
  if (!MN) return;
  // 창을 닫았다 다시 열어도 선택지가 바뀌지 않게 층에 저장한다
  const list = MN.L.offer || (MN.L.offer = mnBoonChoices());
  let h = head('🔮 갱도 제단 <small>하나를 고르세요</small>');
  h += list.map(b => '<button class="btn" data-bn="' + b.id + '" style="display:block;width:100%;margin:7px 0;padding:12px;text-align:left">' + b.e + ' <b>' + b.n + '</b><br><small>' + b.desc + '</small></button>').join('');
  mnPanel('mnShrine', h);
  wshClick('data-bn', id => {
    if (MN.shrine) mnUseUp(MN.shrine);
    MN.shrine = null; MN.L.offer = null;
    closePanel(); mnTakeBoon(id);
    Snd.win();
  });
};
function mnPause() {
  let h = head('⏸️ 갱도 일시정지');
  h += '<div style="font-size:13px;line-height:1.7">지하 ' + MN.depth + '층 · ' + fmtTime(MN.t) + '<br>자루: ' + mnOreText(MN.bag) + ' · 💰 ' + MN.gold + '</div>';
  h += '<div style="display:grid;gap:7px;margin-top:10px">' + btn('▶ 이어하기', 'g', 'mnRes', 'style="padding:12px"') + btn('❓ 안내', '', 'mnHow') + btn('🏳️ 포기 (조난 처리)', 'r', 'mnQuit') + '</div>';
  mnPanel('pause', h);
  document.getElementById('mnRes').onclick = closePanel;
  document.getElementById('mnHow').onclick = () => openPanel('mnHelp');
  let armed = false;
  const q = document.getElementById('mnQuit');
  q.onclick = () => {
    if (!armed) { armed = true; q.textContent = '정말 포기할까요? 한 번 더 누르기'; return; }
    closePanel(); MN.usedSecond = true; P.hp = 0;
    mnDie('🏳️ 원정을 포기했어요');
  };
}
function mnShowResult(ok, msg, res) {
  UI.cur = 'dead'; UI.panel.style.display = 'flex';
  const depth = MN.depth;
  let h = '<div style="text-align:center"><h2 style="margin:0 0 6px">' + (ok ? '🛗 귀환 성공' : '💀 조난') + '</h2><p style="margin:6px 0">' + msg + '</p>';
  h += '<table style="width:100%;font-size:14px;line-height:1.7"><tr><td>⛏️ 도달 층</td><td>' + depth + '</td></tr><tr><td>⏱️ 시간</td><td>' + fmtTime(MN.t) + '</td></tr><tr><td>💰 골드</td><td>+' + res.gold + '</td></tr><tr><td>🪨 광석</td><td>' + mnOreText(res.ores) + '</td></tr><tr><td>👷 구출 · 🧰 상자</td><td>' + MN.rescued + ' · ' + MN.chests + '</td></tr></table>';
  if (!ok) h += '<div style="font-size:12px;opacity:.75;margin:6px 0">📜 보험 덕분에 ' + (30 + 12 * mnLv('safe')) + '%를 건졌어요. 대장간에서 올릴 수 있어요.</div>';
  h += '<div style="display:flex;gap:6px;margin-top:8px">' + btn('⚒️ 갱도 거점', 'g', 'mnBack', 'style="flex:1;padding:12px"') + btn('🏠 로비', '', 'mnLob', 'style="flex:1"') + '</div></div>';
  UI.box.innerHTML = h;
  document.getElementById('mnBack').onclick = () => { mnLeave(); PANEL_EXT.mnHub(); };
  document.getElementById('mnLob').onclick = () => { mnLeave(); showLobby(); };
}
const _openPanelMine = openPanel;
openPanel = function (key) {
  if (MN && key === 'pause') { if (!MN.over) mnPause(); return; }
  _openPanelMine(key);
};
const _showLobbyMine = showLobby;
showLobby = function () {
  if (MN) mnLeave();
  _showLobbyMine();
  if (UI.cur !== 'lobby') return;
  const b = el('button', { className: 'btn g', id: 'bMine', style: 'width:100%;margin-top:8px;padding:12px;font-size:15px' }, '⛏️ 지하 갱도 원정 <small>' + (S.mine.best ? '(최고 ' + S.mine.best + '층)' : '(새로운 모드)') + '</small>');
  const go = document.getElementById('bGo');
  if (go) go.insertAdjacentElement('afterend', b); else UI.box.appendChild(b);
  b.onclick = () => { P.dead = true; openPanel('mnHub'); };
};
// ---------- 업적 · 칭호 · 소식 ----------
const mnStat = (s, k) => (s.mine && s.mine[k]) | 0;
ACH.push(
  { id: 'mn_d3', t: '갱도 3층 도달', test: s => mnStat(s, 'best') >= 3, r: 150 },
  { id: 'mn_d10', t: '갱도 10층 도달', test: s => mnStat(s, 'best') >= 10, r: 600 },
  { id: 'mn_d20', t: '갱도 20층 도달', test: s => mnStat(s, 'best') >= 20, r: 2000 },
  { id: 'mn_ore', t: '광석 100개 캐기', test: s => mnStat(s, 'mined') >= 100, r: 300 },
  { id: 'mn_ore2', t: '광석 600개 캐기', test: s => mnStat(s, 'mined') >= 600, r: 1200 },
  { id: 'mn_ext', t: '갱도에서 10번 귀환', test: s => mnStat(s, 'ext') >= 10, r: 500 },
  { id: 'mn_res', t: '갇힌 광부 5명 구출', test: s => mnStat(s, 'rescued') >= 5, r: 400 },
  { id: 'mn_bl', t: '폭약으로 벽 25칸 부수기', test: s => mnStat(s, 'blasted') >= 25, r: 300 },
  { id: 'mn_worm', t: '심층 지렁이 쫓아내기', test: s => mnStat(s, 'worms') >= 1, r: 500 },
  { id: 'mn_goal', t: '광산 의뢰 15개 완료', test: s => mnStat(s, 'goalsDone') >= 15, r: 600 }
);
D_TITLES.push(
  { n: '광부', cond: '갱도에서 10번 귀환', test: s => mnStat(s, 'ext') >= 10 },
  { n: '지렁이 사냥꾼', cond: '심층 지렁이 3번 쫓아내기', test: s => mnStat(s, 'worms') >= 3 }
);
DOOR_NEWS.push(
  { t: '⛏️ 지하 갱도 원정', b: '로비의 새 버튼! 미로 갱도에서 광석을 캐고, 귀환할지 더 내려갈지 선택하세요.' },
  { t: '⚒️ 광부의 대장간', b: '광석으로 장비 8종을 키우고, 호텔 공방 재료로도 바꿀 수 있어요.' }
);
HUB_ITEMS.push(['mnForge', '⛏️', '갱도 대장간', () => MN_FORGE_IDS.some(mnCanForge)]);
window.__doorsMine = { get MN() { return MN; }, get S() { return S; }, P, UI, mnStart, mnTick, mnInteract, mnUseTool, mnExtract, mnDie, mnDescend, mnEnterFloor, mnMakeLevel, mnFlood, mnLeave, mnDoForge, mnBuyTool, mnSellOre, mnTrade, mnGoals, mnClaimBook, mnTakeBoon, mnExplode, mnNoise, openPanel: k => openPanel(k), showLobby: () => showLobby(), startRun: () => startRun(), closePanel, mergeSave: s => mergeSave(s), MN_FORGE_IDS, MN_BOONS, MN_ORE_IDS };
/* ============================================================
   🌙 야간 경비실: 감시 카메라로 밤 손님을 살피며 아침 6시까지 버티는 모드
   - 로비의 🌙 버튼이나 🏅 더보기에서 들어가요. 100개의 방 도전과는 따로예요.
   - 전력을 쓰는 문·덮개·카메라·불빛을 아껴 써야 해요.
   ============================================================ */
const NW_HOUR = 30;                 // 게임 속 1시간 = 30초
const NW_END = 6;
const NW_DRAIN = { base: 0.14, door: 0.5, cam: 0.2, light: 0.5, cat: 0.55 };
const NW_GUEST_IDS = Object.keys(DOORS_DATA.guests);
const NW_CAM_IDS = Object.keys(DOORS_DATA.cams);
let NW = null;                      // 진행 중인 근무
const NWUI = {};
const NW_CUSTOM = {};
NW_GUEST_IDS.forEach(id => { NW_CUSTOM[id] = 3; });

function nwDefault() {
  return { stars: {}, gear: {}, spent: 0, best: 0, day: '', met: {}, shifts: 0, wins: 0, fails: 0, answered: 0 };
}
function nwFill(v) {
  const out = Object.assign(nwDefault(), v && typeof v === 'object' ? v : {});
  ['stars', 'gear', 'met'].forEach(k => { if (!out[k] || typeof out[k] !== 'object') out[k] = {}; });
  ['spent', 'best', 'shifts', 'wins', 'fails', 'answered'].forEach(k => { out[k] = Math.max(0, +out[k] || 0); });
  Object.keys(out.stars).forEach(k => { out.stars[k] = Math.max(0, Math.min(3, out.stars[k] | 0)); });
  if (typeof out.day !== 'string') out.day = '';
  return out;
}
S.nw = nwDefault();
const _mergeSaveNw = mergeSave;
mergeSave = function (save) {
  _mergeSaveNw(save);
  S.nw = nwFill(save && save.nw);
};

// ---------- 별 · 장비 ----------
function nwStarTotal() { return DOORS_DATA.nights.reduce((a, n, k) => a + (S.nw.stars[k] | 0), 0); }
function nwStarFree() { return Math.max(0, nwStarTotal() - S.nw.spent); }
function nwGearLv(id) { return Math.min(DOORS_DATA.gear[id].max, S.nw.gear[id] | 0); }
function nwBuyGear(id) {
  const d = DOORS_DATA.gear[id];
  if (!d) return false;
  const lv = nwGearLv(id);
  if (lv >= d.max || nwStarFree() < d.cost[lv]) return false;
  S.nw.spent += d.cost[lv];
  S.nw.gear[id] = lv + 1;
  Snd.gold(); persist();
  return true;
}
function nwUnlocked(k) { return k === 0 || (S.nw.stars[k - 1] | 0) > 0; }
function nwCustomOpen() { return (S.nw.stars[4] | 0) > 0; }

// ---------- 근무 시작 ----------
function nwNewGuest(id, ai) {
  const d = DOORS_DATA.guests[id];
  const route = d.routes[Math.floor(Math.random() * d.routes.length)];
  return { id, ai, route, at: 0, t: 0, wait: 0, knock: 0, mood: 0, rush: false };
}
function nwNewShift(night, custom) {
  const ai = custom || DOORS_DATA.nights[night].ai;
  const guests = NW_GUEST_IDS.filter(id => ai[id] > 0).map(id => nwNewGuest(id, ai[id]));
  const max = 100 + 8 * nwGearLv('battery');
  return {
    night, custom: custom ? Object.assign({}, custom) : null, t: 0, power: max, max, cam: null, last: 'lobby',
    door: { L: false, R: false, V: false }, light: { L: 0, R: 0 }, guests, over: false, win: false, by: '',
    call: null, nextCall: 22 + Math.random() * 16, staticT: 0, musicCd: 0, log: [], blocked: 0, hourSeen: 0
  };
}
function nwHour() { return Math.min(NW_END, Math.floor(NW.t / NW_HOUR)); }
function nwClock() { const h = nwHour(); return (h === 0 ? '밤 12' : '새벽 ' + h) + '시'; }
function nwLog(text) {
  NW.log.unshift(nwClock() + ' · ' + text);
  if (NW.log.length > 4) NW.log.pop();
}
function nwRoom(g) { return g.route[g.at]; }
function nwAtDoor(g) { return g.at === g.route.length - 1; }
function nwSide(g) { return DOORS_DATA.cams[g.route[g.route.length - 1]].door; }
function nwGuestsIn(room) { return NW.guests.filter(g => nwRoom(g) === room); }

// ---------- 조작 ----------
function nwToggleDoor(side) {
  if (!NW || NW.over) return false;
  if (NW.power <= 0) { SBX.toast('🪫 전기가 없어서 움직이지 않아요', '#f87171'); return false; }
  NW.door[side] = !NW.door[side];
  Snd.door(); nwDraw();
  return NW.door[side];
}
function nwLight(side) {
  if (!NW || NW.over || NW.power <= 0 || side === 'V') return false;
  NW.light[side] = 1.4;
  Snd.tone(620, 0.1, 'sine', 0.05);
  NW.guests.forEach(g => {
    if (g.id !== 'cat' || !nwAtDoor(g) || nwSide(g) !== side) return;
    nwSendHome(g);
    nwLog('🐈‍⬛ 고양이가 불빛에 놀라 도망갔어요');
    Snd.tone(900, 0.2, 'triangle', 0.06, -500);
  });
  nwDraw();
  return true;
}
function nwSetCam(id) {
  if (!NW || NW.over) return;
  if (id && NW.power <= 0) { SBX.toast('🪫 카메라가 꺼졌어요', '#f87171'); return; }
  NW.cam = id && DOORS_DATA.cams[id] ? id : null;
  if (NW.cam) {
    NW.last = NW.cam;
    nwGuestsIn(NW.cam).forEach(g => { S.nw.met[g.id] = 1; });
  }
  Snd.tone(240, 0.05, 'square', 0.03);
  nwDraw();
}
function nwMusic() {
  if (!NW || NW.over || NW.cam !== 'ballroom' || NW.musicCd > 0) return false;
  const g = NW.guests.find(x => x.id === 'pianist');
  NW.musicCd = 3;
  [523, 659, 587, 440].forEach((f, k) => setTimeout(() => Snd.tone(f, 0.25, 'triangle', 0.05), k * 150));
  if (g && !g.rush) g.mood = Math.max(0, g.mood - 34 * (1 + 0.25 * nwGearLv('box')));
  nwDraw();
  return true;
}
function nwAnswer() {
  if (!NW || NW.over || !NW.call) return false;
  const c = NW.call.def;
  NW.power = Math.min(NW.max, NW.power + c.power);
  if (c.static) NW.staticT = 0;
  nwLog(c.e + ' ' + c.say);
  S.nw.answered++;
  NW.call = null;
  Snd.gold(); nwDraw();
  return true;
}

// ---------- 손님 움직임 ----------
function nwSendHome(g) {
  g.at = 0; g.t = 0; g.wait = 0; g.knock = 0; g.rush = false; g.mood = 0;
  const routes = DOORS_DATA.guests[g.id].routes;
  g.route = routes[Math.floor(Math.random() * routes.length)];
}
function nwArrive(g) {
  const d = DOORS_DATA.guests[g.id];
  g.wait = 0; g.knock = 0;
  if (!nwGearLv('chime')) return;
  Snd.tone(880, 0.12, 'sine', 0.07); setTimeout(() => Snd.tone(660, 0.18, 'sine', 0.07), 130);
  nwLog('🔔 ' + DOORS_DATA.doors[nwSide(g)] + ' 앞에 ' + d.n);
}
function nwAdvance(g) {
  if (nwAtDoor(g)) return;
  g.at++;
  if (NW.cam === nwRoom(g)) S.nw.met[g.id] = 1;
  if (nwAtDoor(g)) nwArrive(g);
}
function nwStepAtDoor(g, dt) {
  const d = DOORS_DATA.guests[g.id], side = nwSide(g);
  if (g.id === 'cat') return;
  if (NW.door[side]) {
    g.knock += dt;
    g.wait = 0;
    if (g.knock >= d.knock) {
      NW.blocked++;
      nwLog(d.e + ' ' + d.n + '이(가) 돌아갔어요');
      nwSendHome(g);
    }
    return;
  }
  g.wait += dt;
  if (g.wait >= Math.max(2.5, d.wait - g.ai * 0.18)) nwFinish(false, g.id);
}
function nwStepGuest(g, dt) {
  const d = DOORS_DATA.guests[g.id];
  if (g.id === 'pianist' && !g.rush) {
    g.mood += dt * (0.8 + g.ai * 0.34 + nwHour() * 0.15);
    if (g.mood >= 100) { g.mood = 100; g.rush = true; g.t = 0; nwLog('🎩 피아노 신사가 연회장을 나섰어요!'); Snd.warn(); }
    return;
  }
  if (nwAtDoor(g)) { nwStepAtDoor(g, dt); return; }
  if (g.id === 'doll' && NW.cam === nwRoom(g) && NW.staticT <= 0) { g.t = 0; return; }
  g.t += dt;
  if (g.t < d.every) return;
  g.t = 0;
  const chance = g.id === 'pianist' ? 1 : Math.min(0.95, (g.ai + nwHour() * 0.5) / 11);
  if (Math.random() < chance) nwAdvance(g);
}
function nwDrainRate() {
  let r = NW_DRAIN.base;
  const shut = ['L', 'R', 'V'].filter(k => NW.door[k]).length;
  r += shut * NW_DRAIN.door * (1 - 0.15 * nwGearLv('hinge'));
  if (NW.cam) r += NW_DRAIN.cam * (1 - 0.3 * nwGearLv('lens'));
  r += ['L', 'R'].filter(k => NW.light[k] > 0).length * NW_DRAIN.light;
  r += NW.guests.filter(g => g.id === 'cat' && nwAtDoor(g)).length * NW_DRAIN.cat;
  return r;
}
function nwStepCall(dt) {
  if (NW.call) {
    NW.call.t -= dt;
    if (NW.call.t > 0) return;
    const c = NW.call.def;
    if (c.fail) { NW.power = Math.max(0, NW.power + c.fail); nwLog(c.e + ' 놓쳐서 전력이 줄었어요'); }
    NW.call = null;
    return;
  }
  NW.nextCall -= dt;
  if (NW.nextCall > 0) return;
  NW.nextCall = 26 + Math.random() * 18;
  const def = DOORS_DATA.calls[Math.floor(Math.random() * DOORS_DATA.calls.length)];
  NW.call = { def, t: 8 };
  if (def.static) NW.staticT = def.static;
  Snd.tone(1046, 0.1, 'square', 0.04); setTimeout(() => Snd.tone(1046, 0.1, 'square', 0.04), 180);
}
function nwBlackout() {
  NW.power = 0;
  NW.cam = null;
  NW.door.L = NW.door.R = NW.door.V = false;
  NW.light.L = NW.light.R = 0;
  nwLog('🪫 정전! 문이 모두 열렸어요');
  Snd.tone(90, 1.2, 'sawtooth', 0.1, -50);
}
function nwStep(dt) {
  if (!NW || NW.over) return;
  NW.t += dt;
  if (NW.t >= NW_END * NW_HOUR) { nwFinish(true); return; }
  if (nwHour() > NW.hourSeen) { NW.hourSeen = nwHour(); nwLog('🕰️ 종이 ' + NW.hourSeen + '번 울렸어요'); Snd.tone(330, 0.5, 'sine', 0.06); }
  NW.light.L = Math.max(0, NW.light.L - dt);
  NW.light.R = Math.max(0, NW.light.R - dt);
  NW.staticT = Math.max(0, NW.staticT - dt);
  NW.musicCd = Math.max(0, NW.musicCd - dt);
  if (NW.power > 0) {
    NW.power -= nwDrainRate() * dt;
    if (NW.power <= 0) nwBlackout();
  }
  nwStepCall(dt);
  for (const g of NW.guests) {
    if (NW.over) return;
    nwStepGuest(g, dt);
  }
}

// ---------- 결과 / 보상 ----------
function nwStarsFor(ratio) { return ratio >= 0.4 ? 3 : ratio >= 0.18 ? 2 : 1; }
function nwReward() {
  const out = { gold: 0, stars: 0, score: 0, record: false };
  if (NW.custom) {
    const levels = NW_GUEST_IDS.reduce((a, id) => a + (NW.custom[id] | 0), 0);
    out.score = levels * 10 + Math.round(NW.power);
    if (out.score > S.nw.best) {
      out.gold = Math.round((out.score - S.nw.best) * 2);
      out.record = true;
      S.nw.best = out.score;
    }
    return out;
  }
  const k = NW.night, prev = S.nw.stars[k] | 0;
  out.stars = nwStarsFor(NW.power / NW.max);
  if (!prev) out.gold += DOORS_DATA.nights[k].gold;
  if (out.stars > prev) {
    out.gold += (out.stars - prev) * 40;
    S.nw.stars[k] = out.stars;
  }
  // 다시 근무한 수당은 하루 한 번만
  if (prev && S.nw.day !== dayStr()) { out.gold += 80; S.nw.day = dayStr(); }
  return out;
}
function nwFinish(win, by) {
  if (!NW || NW.over) return;
  NW.over = true; NW.win = win; NW.by = by || '';
  NW.cam = null;
  let res = null;
  if (win) {
    S.nw.wins++;
    res = nwReward();
    S.gold += res.gold; S.totalGold += res.gold;
    Snd.win();
  } else {
    S.nw.fails++;
    if (by) S.nw.met[by] = 1;
    Snd.tone(700, 0.3, 'triangle', 0.1, 300);
  }
  checkAch(); persist();
  nwShowEnd(res);
}

// ---------- 화면 만들기 ----------
function nwButton(label, fn, style) {
  const b = el('button', { className: 'btn', style: 'padding:11px 8px;font-size:14px;touch-action:manipulation;' + (style || '') }, label);
  b.onclick = fn;
  return b;
}
function nwBuildUi() {
  if (NWUI.root) return;
  NWUI.root = el('div', { id: 'nwRoot', style: 'position:fixed;inset:0;z-index:24;background:#070a14;display:none;overflow:auto;padding:8px' });
  const wrap = el('div', { style: 'max-width:720px;margin:0 auto;display:flex;flex-direction:column;gap:6px' });
  NWUI.top = el('div', { style: 'display:flex;gap:8px;align-items:center;font-weight:900;font-size:14px;flex-wrap:wrap' });
  NWUI.clock = el('span', {});
  NWUI.power = el('span', { style: 'flex:1' });
  NWUI.quit = nwButton('🚪 퇴근', () => nwExit(), 'background:#475569;padding:7px 10px');
  NWUI.top.append(NWUI.clock, NWUI.power, NWUI.quit);
  NWUI.view = el('canvas', { width: 640, height: 330, style: 'width:100%;max-height:44vh;object-fit:contain;border:3px solid #334155;border-radius:12px;background:#000;touch-action:manipulation' });
  NWUI.view.addEventListener('pointerdown', e => {
    if (!NW || NW.cam) return;
    const r = NWUI.view.getBoundingClientRect();
    nwTapOffice((e.clientX - r.left) / r.width);
  });
  NWUI.cams = el('div', { style: 'display:grid;grid-template-columns:repeat(5,1fr);gap:4px' });
  NWUI.camBtn = {};
  ['office'].concat(NW_CAM_IDS).forEach(id => {
    const label = id === 'office' ? '🪑 경비실' : '📹 ' + DOORS_DATA.cams[id].n;
    const b = nwButton(label, () => nwSetCam(id === 'office' ? null : id), 'font-size:12px;padding:10px 2px');
    b.dataset.cam = id;
    NWUI.camBtn[id] = b;
    NWUI.cams.appendChild(b);
  });
  const ctl = el('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px' });
  NWUI.doorL = nwButton('', () => nwToggleDoor('L'));
  NWUI.doorV = nwButton('', () => nwToggleDoor('V'));
  NWUI.doorR = nwButton('', () => nwToggleDoor('R'));
  NWUI.lightL = nwButton('💡 왼쪽 불빛', () => nwLight('L'), 'background:#a16207');
  NWUI.music = nwButton('🎵 자장가', () => nwMusic(), 'background:#7c3aed');
  NWUI.lightR = nwButton('💡 오른쪽 불빛', () => nwLight('R'), 'background:#a16207');
  ctl.append(NWUI.doorL, NWUI.doorV, NWUI.doorR, NWUI.lightL, NWUI.music, NWUI.lightR);
  NWUI.call = nwButton('', () => nwAnswer(), 'background:#0891b2;display:none');
  NWUI.log = el('div', { style: 'font-size:12px;opacity:.8;line-height:1.5;min-height:56px' });
  NWUI.end = el('div', { style: 'display:none;position:fixed;inset:0;background:#000d;align-items:center;justify-content:center;padding:14px' });
  wrap.append(NWUI.top, NWUI.view, NWUI.call, ctl, NWUI.cams, NWUI.log);
  NWUI.root.append(wrap, NWUI.end);
  document.body.appendChild(NWUI.root);
}
function nwTapOffice(fx) {
  if (fx < 0.22) nwToggleDoor('L');
  else if (fx > 0.78) nwToggleDoor('R');
}

// ---------- 화면 그리기 ----------
function nwEmoji(c, e, x, y, size, alpha) {
  c.globalAlpha = alpha === undefined ? 1 : alpha;
  c.font = size + 'px system-ui, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#fff';
  c.fillText(e, x, y);
  c.globalAlpha = 1;
}
function nwDrawMiniMap(c) {
  const ox = 505, oy = 10, w = 125, h = 105;
  c.fillStyle = '#000b'; c.fillRect(ox, oy, w, h);
  NW_CAM_IDS.forEach(id => {
    const d = DOORS_DATA.cams[id];
    c.fillStyle = id === NW.last ? '#4ade80' : '#64748b';
    c.fillRect(ox + d.x * w / 100 - 7, oy + d.y * h / 100 - 4, 14, 9);
  });
  c.fillStyle = '#facc15';
  c.fillRect(ox + w / 2 - 10, oy + h - 14, 20, 10);
}
function nwDrawCam(c, W, H) {
  const d = DOORS_DATA.cams[NW.cam];
  c.fillStyle = d.wall; c.fillRect(0, 0, W, H);
  c.fillStyle = d.floor;
  c.beginPath(); c.moveTo(0, H); c.lineTo(150, 190); c.lineTo(W - 150, 190); c.lineTo(W, H); c.fill();
  c.fillStyle = '#0006'; c.fillRect(150, 50, W - 300, 140);
  d.props.forEach((p, k) => nwEmoji(c, p, 110 + k * 210, 160 + (k % 2) * 40, 54, 0.85));
  nwGuestsIn(NW.cam).forEach((g, k) => {
    const def = DOORS_DATA.guests[g.id];
    const bob = Math.sin(NW.t * 2 + k) * (g.id === 'doll' ? 0 : 8);
    c.fillStyle = def.color + '33';
    c.beginPath(); c.arc(230 + k * 100, 230 + bob, 56, 0, 7); c.fill();
    nwEmoji(c, def.e, 230 + k * 100, 230 + bob, 78);
  });
  if (NW.cam === 'ballroom') {
    const p = NW.guests.find(g => g.id === 'pianist');
    if (p) {
      c.fillStyle = '#0009'; c.fillRect(16, H - 40, 220, 24);
      c.fillStyle = p.mood > 70 ? '#f87171' : '#a78bfa'; c.fillRect(20, H - 36, 212 * p.mood / 100, 16);
      nwEmoji(c, p.rush ? '🎩 나갔어요!' : '심심함', 126, H - 28, 13);
    }
  }
  c.fillStyle = '#fff'; c.font = 'bold 18px system-ui'; c.textAlign = 'left'; c.fillText('● ' + d.n, 14, 22);
  const noise = NW.staticT > 0 ? 340 : 40;
  for (let k = 0; k < noise; k++) {
    c.fillStyle = Math.random() < 0.5 ? '#ffffff33' : '#00000055';
    c.fillRect(Math.random() * W, Math.random() * H, NW.staticT > 0 ? 26 : 3, 2);
  }
  nwDrawMiniMap(c);
}
function nwDrawDoorway(c, side, x) {
  const shut = NW.door[side], lit = NW.light[side] > 0;
  c.fillStyle = lit ? '#fde68a' : '#02030a';
  c.fillRect(x, 50, 120, 240);
  const g = NW.guests.find(v => nwAtDoor(v) && nwSide(v) === side);
  if (g && !shut) nwEmoji(c, DOORS_DATA.guests[g.id].e, x + 60, 180, 70, lit ? 1 : 0.22);
  if (shut) {
    c.fillStyle = '#7c4a21'; c.fillRect(x, 50, 120, 240);
    c.fillStyle = '#facc15'; c.beginPath(); c.arc(side === 'L' ? x + 100 : x + 20, 175, 8, 0, 7); c.fill();
    if (g && g.knock > 0) nwEmoji(c, '똑똑!', x + 60, 90 + Math.sin(NW.t * 20) * 4, 24);
  }
  c.strokeStyle = '#a16207'; c.lineWidth = 8; c.strokeRect(x, 50, 120, 240);
}
function nwDrawOffice(c, W, H) {
  c.fillStyle = NW.power > 0 ? '#1e293b' : '#05060a'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#3b2616'; c.fillRect(0, 290, W, H - 290);
  nwDrawDoorway(c, 'L', 16);
  nwDrawDoorway(c, 'R', W - 136);
  c.fillStyle = NW.door.V ? '#94a3b8' : '#000'; c.fillRect(260, 24, 120, 54);
  const sock = NW.guests.find(g => nwAtDoor(g) && nwSide(g) === 'V');
  if (sock && !NW.door.V) nwEmoji(c, '👀', 320, 52, 30, 0.5 + 0.4 * Math.sin(NW.t * 3));
  if (NW.door.V) for (let k = 0; k < 4; k++) { c.fillStyle = '#334155'; c.fillRect(270, 32 + k * 11, 100, 4); }
  c.fillStyle = '#6b4425'; c.fillRect(200, 240, 240, 55);
  nwEmoji(c, '🖥️', 320, 215, 70); nwEmoji(c, '☕', 238, 226, 34); nwEmoji(c, '🔦', 405, 228, 34);
  nwEmoji(c, NW.power > 0 ? '양옆 문을 눌러 여닫아요' : '🪫 정전… 조용히 아침을 기다려요', 320, 130, 16, 0.8);
}
function nwDraw() {
  if (!NW || !NWUI.root) return;
  const cv = NWUI.view, c = cv.getContext('2d');
  if (NW.cam) nwDrawCam(c, cv.width, cv.height);
  else nwDrawOffice(c, cv.width, cv.height);
  const pct = Math.max(0, NW.power / NW.max * 100);
  NWUI.clock.textContent = '🕰️ ' + nwClock() + (NW.custom ? ' · 자유 근무' : ' · ' + (NW.night + 1) + '일차');
  NWUI.power.textContent = '🔋 ' + Math.ceil(pct) + '%  (소모 ' + (NW.power > 0 ? nwDrainRate().toFixed(2) : '0') + '/초)';
  NWUI.power.style.color = pct < 20 ? '#f87171' : pct < 45 ? '#fbbf24' : '#86efac';
  ['L', 'V', 'R'].forEach(k => {
    const b = NWUI['door' + k], shut = NW.door[k];
    b.textContent = (shut ? '🔒 ' : '🔓 ') + DOORS_DATA.doors[k] + (shut ? ' 닫힘' : ' 열림');
    b.style.background = shut ? '#dc2626' : '#334155';
  });
  NWUI.music.disabled = NW.cam !== 'ballroom' || NW.musicCd > 0;
  Object.keys(NWUI.camBtn).forEach(id => { NWUI.camBtn[id].style.background = (NW.cam || 'office') === id ? '#16a34a' : '#334155'; });
  NWUI.call.style.display = NW.call ? 'block' : 'none';
  if (NW.call) NWUI.call.textContent = NW.call.def.e + ' ' + NW.call.def.t + ' — ' + NW.call.def.btn + ' (' + Math.ceil(NW.call.t) + ')';
  NWUI.log.innerHTML = NW.log.join('<br>');
}

// ---------- 시작 / 끝 ----------
function nwStopTimer() { if (NWUI.timer) { clearInterval(NWUI.timer); NWUI.timer = null; } }
function nwTick() {
  const now = performance.now();
  const dt = Math.min(0.25, (now - NWUI.last) / 1000);
  NWUI.last = now;
  nwStep(dt);
  if (NW && !NW.over) nwDraw();
}
function nwStart(night, custom) {
  if (!custom && (!DOORS_DATA.nights[night] || !nwUnlocked(night))) return false;
  if (custom && (!nwCustomOpen() || !NW_GUEST_IDS.some(id => custom[id] > 0))) return false;
  nwBuildUi();
  nwStopTimer();
  closePanel();
  UI.cur = 'night';                 // 뒤의 3D 게임은 멈춰 둬요
  NW = nwNewShift(night, custom);
  S.nw.shifts++;
  NWUI.root.style.display = 'block';
  NWUI.end.style.display = 'none';
  NWUI.last = performance.now();
  NWUI.timer = setInterval(nwTick, 100);
  nwLog('📞 근무를 시작해요');
  nwDraw(); persist();
  return true;
}
function nwExit() {
  nwStopTimer();
  NW = null;
  if (NWUI.root) NWUI.root.style.display = 'none';
  SBX.in.a1 = SBX.in.a2 = false;
  if (P.dead) showLobby(); else closePanel();
}
function nwShowEnd(res) {
  nwStopTimer();
  if (!NWUI.root) return;
  const d = NW.by ? DOORS_DATA.guests[NW.by] : null;
  let h = '<div style="background:#111a33;border:3px solid #ffffff33;border-radius:18px;padding:18px;width:min(92vw,420px);text-align:center;line-height:1.7">';
  if (NW.win) {
    h += '<h2 style="margin:0">🌅 아침 6시!</h2>';
    h += res.stars ? '<div style="font-size:30px">' + '⭐'.repeat(res.stars) + '☆'.repeat(3 - res.stars) + '</div>' : '<div>점수 ' + res.score + (res.record ? ' · 🎉 새 기록!' : '') + '</div>';
    h += '<div>🔋 남은 전력 ' + Math.ceil(NW.power / NW.max * 100) + '% · 🚪 돌려보낸 손님 ' + NW.blocked + '번</div>';
    h += '<div style="color:#fde047;font-weight:900">💰 근무 수당 +' + SBX.fmt(res.gold) + '</div>';
  } else {
    h += '<h2 style="margin:0">' + (d ? d.e : '😆') + ' 까꿍! 간지럼 공격!</h2><div>' + (d ? d.n + '이(가) 경비실에 놀러 왔어요.' : '') + '</div>';
    h += '<div style="font-size:13px;opacity:.85;background:#ffffff12;border-radius:10px;padding:8px;margin:8px 0">💡 ' + (d ? d.tip : '') + '</div>';
  }
  h += btn('🔁 다시', 'g', 'nwAgain') + ' ' + btn('📋 근무표', '', 'nwList') + '</div>';
  NWUI.end.innerHTML = h;
  NWUI.end.style.display = 'flex';
  const night = NW.night, custom = NW.custom;
  document.getElementById('nwAgain').onclick = () => nwStart(night, custom);
  document.getElementById('nwList').onclick = () => {
    nwExit();
    openPanel('night');
    const x = document.getElementById('pX');
    if (x && P.dead) x.onclick = showLobby;   // 로비에서 왔다면 로비로 돌아가요
  };
}
addEventListener('keydown', e => {
  if (!NW || NW.over || e.repeat) return;
  const map = { KeyA: () => nwToggleDoor('L'), KeyD: () => nwToggleDoor('R'), KeyW: () => nwToggleDoor('V'), KeyQ: () => nwLight('L'), KeyE: () => nwLight('R'), KeyS: () => nwSetCam(NW.cam ? null : NW.last), KeyM: () => nwMusic() };
  if (map[e.code]) map[e.code]();
});

// ---------- 근무표 패널 ----------
function nwPanelKeepClose(html) {
  const x0 = document.getElementById('pX');
  const back = UI.box.querySelector('[data-nwk]') && x0 ? x0.onclick : null;
  UI.box.innerHTML = '<div data-nwk="1">' + html + '</div>';
  bindX();
  const x = document.getElementById('pX');
  if (back && x) x.onclick = back;
}
// 창을 닫으면 표시를 지워서, 다음에 열 때 예전 닫기 동작이 남지 않게 해요
const _closePanelNw = closePanel;
closePanel = function () {
  const mark = UI.box && UI.box.querySelector('[data-nwk]');
  if (mark) mark.removeAttribute('data-nwk');
  _closePanelNw();
};
PANEL_EXT.night = function () {
  UI.cur = 'night'; UI.panel.style.display = 'flex';
  let h = head('🌙 야간 경비실');
  h += '<div style="font-size:12px;opacity:.8;margin-bottom:6px">카메라로 손님을 살피고 아침 6시까지 버텨요. 전력이 남을수록 별이 많아요.</div>';
  DOORS_DATA.nights.forEach((n, k) => {
    const open = nwUnlocked(k), st = S.nw.stars[k] | 0;
    const left = '<b>' + (k + 1) + '일차 · ' + n.t + '</b><br><small>' + Object.keys(n.ai).map(id => DOORS_DATA.guests[id].e).join(' ') + ' · ' + '⭐'.repeat(st) + '☆'.repeat(3 - st) + (st ? '' : ' · 첫 수당 💰' + n.gold) + '</small>' +
      (open ? '<br><small style="opacity:.7">📞 ' + n.call + '</small>' : '');
    h += wshRow(left, btn(open ? '출근' : '🔒', open ? 'g' : '', '', 'data-nwgo="' + k + '" ' + (open ? '' : 'disabled')), st === 3);
  });
  h += '<div style="margin-top:10px;font-weight:900">🧰 경비실 장비 <small>남은 별 ⭐' + nwStarFree() + '</small></div>';
  Object.keys(DOORS_DATA.gear).forEach(id => {
    const d = DOORS_DATA.gear[id], lv = nwGearLv(id), full = lv >= d.max;
    h += wshRow(d.e + ' <b>' + d.n + '</b> ' + lv + '/' + d.max + '<br><small>' + d.desc + '</small>',
      btn(full ? '완료' : '⭐' + d.cost[lv], 'o', '', 'data-nwbuy="' + id + '" ' + (full || nwStarFree() < d.cost[lv] ? 'disabled' : '')));
  });
  h += '<div style="margin-top:10px;font-weight:900">📒 손님 수첩</div>';
  NW_GUEST_IDS.forEach(id => {
    const d = DOORS_DATA.guests[id];
    h += wshRow(S.nw.met[id] ? d.e + ' <b>' + d.n + '</b><br><small>' + d.tip + '</small>' : '❔ 아직 만나지 못한 손님', '');
  });
  h += '<div style="margin-top:10px;font-weight:900">🎛️ 자유 근무 <small>최고 점수 ' + S.nw.best + '</small></div>';
  if (!nwCustomOpen()) h += '<div style="font-size:12px;opacity:.7">5일차를 마치면 열려요.</div>';
  else {
    NW_GUEST_IDS.forEach(id => {
      h += wshRow(DOORS_DATA.guests[id].e + ' ' + DOORS_DATA.guests[id].n, btn('−', '', '', 'data-nwlv="' + id + '" data-d="-1"') + ' <b style="display:inline-block;width:26px;text-align:center">' + NW_CUSTOM[id] + '</b> ' + btn('+', '', '', 'data-nwlv="' + id + '" data-d="1"'));
    });
    h += btn('▶ 자유 근무 시작', 'g', 'nwFree', 'style="width:100%"');
  }
  h += '<div style="font-size:11px;opacity:.6;margin-top:8px">키보드: A/D 문 · W 환기구 · Q/E 불빛 · S 카메라 · M 자장가</div>';
  nwPanelKeepClose(h);
  UI.box.querySelectorAll('[data-nwgo]').forEach(b => b.onclick = () => nwStart(+b.dataset.nwgo));
  UI.box.querySelectorAll('[data-nwbuy]').forEach(b => b.onclick = () => { if (nwBuyGear(b.dataset.nwbuy)) PANEL_EXT.night(); });
  UI.box.querySelectorAll('[data-nwlv]').forEach(b => b.onclick = () => {
    const id = b.dataset.nwlv;
    NW_CUSTOM[id] = Math.max(0, Math.min(10, NW_CUSTOM[id] + +b.dataset.d));
    PANEL_EXT.night();
  });
  const free = document.getElementById('nwFree');
  if (free) free.onclick = () => { if (!nwStart(0, NW_CUSTOM)) SBX.toast('손님을 한 명 이상 켜 주세요', '#fbbf24'); };
};
ACH.push(
  { id: 'nw1',   t: '야간 경비 첫 근무 마치기', test: s => ((s.nw || {}).wins | 0) >= 1, r: 100 },
  { id: 'nw6',   t: '야간 경비 6일 모두 마치기', test: s => Object.values((s.nw || {}).stars || {}).filter(v => v > 0).length >= 6, r: 800 },
  { id: 'nwst',  t: '야간 경비 별 18개',        test: s => Object.values((s.nw || {}).stars || {}).reduce((a, b) => a + (b | 0), 0) >= 18, r: 1500 }
);

/* ============================================================
   📸 유령 사진첩: 방에 가끔 나타나는 겁 많은 흔적을 찍어 모아요.
   - 100개의 방 도전 중에 왼쪽의 📷 버튼(키보드 C)으로 찍어요.
   - 화면 가운데에 알맞은 거리로 담을수록 별이 많아요.
   - 같은 흔적은 더 좋은 사진을 찍었을 때만 보상을 받아요.
   ============================================================ */
const SNAP_BY_ID = {};
DOORS_DATA.snaps.forEach(d => { SNAP_BY_ID[d.id] = d; });
const SNAP_FILM = 8;                 // 한 판의 기본 필름
const SNAP_CHANCE = 0.34;
const SNAP_RANGE = 16;
const SNAP_CONE = 0.5;               // 화면 가운데에서 벗어날 수 있는 각도(라디안)
const SNAP_GOLD = [0, 30, 70, 150];  // 희귀도별 별 1개당 보상
const SNAP_TEX = {};
const SNAP = { film: SNAP_FILM, cool: 0, t: 0, refill: {}, roll: [] };

function snapDefault() { return { best: {}, pages: {}, master: {}, shots: 0, good: 0, day: '', orders: 0 }; }
function snapFill(v) {
  const out = Object.assign(snapDefault(), v && typeof v === 'object' ? v : {});
  ['best', 'pages', 'master'].forEach(k => { if (!out[k] || typeof out[k] !== 'object') out[k] = {}; });
  Object.keys(out.best).forEach(k => {
    if (!SNAP_BY_ID[k]) delete out.best[k];
    else out.best[k] = Math.max(0, Math.min(3, out.best[k] | 0));
  });
  ['shots', 'good', 'orders'].forEach(k => { out[k] = Math.max(0, out[k] | 0); });
  if (typeof out.day !== 'string') out.day = '';
  return out;
}
S.snap = snapDefault();
const _mergeSaveSnap = mergeSave;
mergeSave = function (save) {
  _mergeSaveSnap(save);
  S.snap = snapFill(save && save.snap);
};

// ---------- 방에 흔적 놓기 ----------
function snapTexture(id) {
  if (SNAP_TEX[id]) return SNAP_TEX[id];
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d');
  const glow = c.createRadialGradient(64, 64, 8, 64, 64, 62);
  glow.addColorStop(0, '#bfe9ffcc'); glow.addColorStop(1, '#bfe9ff00');
  c.fillStyle = glow; c.fillRect(0, 0, 128, 128);
  c.font = '74px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
  c.fillText(SNAP_BY_ID[id].e, 64, 68);
  SNAP_TEX[id] = new T.CanvasTexture(cv);
  return SNAP_TEX[id];
}
function snapCandidates(theme) {
  return DOORS_DATA.snaps.filter(d => d.themes.indexOf(theme) >= 0);
}
// 아직 덜 모은 흔적과 흔한 흔적이 더 잘 나와요
function snapChoose(theme) {
  const list = snapCandidates(theme);
  if (!list.length) return null;
  const weight = d => (4 - d.rare) * ((S.snap.best[d.id] | 0) >= 3 ? 1 : 3);
  let r = Math.random() * list.reduce((a, d) => a + weight(d), 0);
  for (const d of list) { r -= weight(d); if (r <= 0) return d; }
  return list[list.length - 1];
}
function addSnapSpirit(R, d) {
  const material = new T.SpriteMaterial({ map: snapTexture(d.id), transparent: true, opacity: 0.85, depthWrite: false });
  const sp = new T.Sprite(material);
  const side = Math.random() < 0.5 ? -1 : 1;
  const x = side * (1.6 + Math.random() * 2.6);
  const z = R.z0 + 6 + Math.random() * (RL - 11);
  const y = d.move === 'nap' ? 0.8 : 1.7;
  sp.position.set(x, y, z);
  sp.scale.set(1.5, 1.5, 1);
  R.g.add(sp);
  R.snap = { id: d.id, sp, x, y, z, phase: Math.random() * 6, op: 0.85, taken: false };
  return R.snap;
}
ROOM_HOOKS.push(function (R) {
  const i = R.i;
  if (i < 1 || bossKind(i) || isMerchantRoom(i) || (P.mods && P.mods.practice)) return;
  if (Math.random() >= SNAP_CHANCE) return;
  const d = snapChoose(R.theme);
  if (d) addSnapSpirit(R, d);
});
const _dropRoomSnap = dropRoom;
dropRoom = function (i) {
  const r = rooms[i];
  if (r && r.snap) { r.snap.sp.material.dispose(); r.snap = null; }
  _dropRoomSnap(i);
};

// ---------- 움직임 ----------
function snapAnimate(a, t) {
  const d = SNAP_BY_ID[a.id];
  const dist = Math.hypot(a.x - P.x, a.z - P.z);
  let x = a.x, y = a.y, op = 0.85;
  const w = t + a.phase;
  if (d.move === 'bob') y += Math.sin(w * 2) * 0.35;
  else if (d.move === 'drift') { x += Math.sin(w * 0.9) * 1.3; y += Math.sin(w * 3) * 0.08; }
  else if (d.move === 'peek') op = Math.max(0, Math.min(0.9, Math.sin(w * 1.5) * 1.6 + 0.35));
  else if (d.move === 'shy') op = dist < 4.5 ? 0 : Math.min(0.85, (dist - 4.5) / 2);
  else if (d.move === 'nap') op = P.crouch ? 0.9 : 0.14;
  else if (d.move === 'spin') { x += Math.cos(w * 1.7) * 0.8; y += Math.sin(w * 1.7) * 0.5; }
  a.op = op;
  a.sp.position.set(x, y, a.z);
  a.sp.material.opacity = op;
  if (d.move === 'spin') a.sp.material.rotation = Math.sin(w * 2) * 0.5;
}
UPDATE_HOOKS.push(function (dt) {
  SNAP.t += dt;
  SNAP.cool = Math.max(0, SNAP.cool - dt);
  [P.cur, P.cur + 1, P.cur - 1].forEach(i => {
    const r = rooms[i];
    if (r && r.snap && !r.snap.taken) snapAnimate(r.snap, SNAP.t);
  });
});

// ---------- 촬영 판정 ----------
const snapDir = new T.Vector3();
const snapTo = new T.Vector3();
function snapMeasure(a) {
  cam.getWorldDirection(snapDir);
  snapTo.copy(a.sp.position).sub(cam.position);
  const dist = snapTo.length();
  if (dist < 0.01) return null;
  snapTo.multiplyScalar(1 / dist);
  const angle = Math.acos(Math.max(-1, Math.min(1, snapDir.dot(snapTo))));
  return { dist, angle };
}
function snapQuality(m) {
  const center = Math.max(0, 1 - m.angle / SNAP_CONE);
  let far = 1;
  if (m.dist < 4) far = Math.max(0, (m.dist - 1) / 3);
  else if (m.dist > 8) far = Math.max(0, 1 - (m.dist - 8) / (SNAP_RANGE - 8));
  return center * 0.6 + far * 0.4;
}
function snapStars(q) { return q >= 0.78 ? 3 : q >= 0.52 ? 2 : 1; }
function snapBlocked(i) {
  // 닫힌 문 너머는 찍을 수 없어요
  return i > P.cur && rooms[P.cur] && !rooms[P.cur].open;
}
function snapFind() {
  let best = null;
  [P.cur, P.cur + 1].forEach(i => {
    const r = rooms[i];
    if (!r || !r.snap || r.snap.taken || snapBlocked(i)) return;
    const m = snapMeasure(r.snap);
    if (!m || m.angle > SNAP_CONE || m.dist > SNAP_RANGE) return;
    const q = snapQuality(m);
    if (!best || q > best.q) best = { a: r.snap, q, room: i };
  });
  return best;
}
function snapGain(d, stars) {
  const prev = S.snap.best[d.id] | 0;
  if (stars <= prev) return 0;
  S.snap.best[d.id] = stars;
  return (stars - prev) * SNAP_GOLD[d.rare];
}
function snapTake() {
  if (P.dead || UI.cur || MN || P.hide || SNAP.cool > 0) return null;
  if (P.mods.practice) { SBX.toast('연습 중에는 찍지 않아요', '#9ca3af'); return null; }
  if (SNAP.film <= 0) { SBX.toast('🎞️ 필름이 없어요. 새 방을 10개 지나면 채워져요', '#f87171'); return null; }
  SNAP.cool = 1.2;
  SNAP.film--;
  S.snap.shots++;
  emitFlash('#ffffff');
  Snd.tone(1400, 0.05, 'square', 0.07); setTimeout(() => Snd.tone(500, 0.08, 'square', 0.05), 70);
  const hit = snapFind();
  let out = { stars: 0, gold: 0, id: null };
  if (hit && hit.a.op >= 0.45) {
    const d = SNAP_BY_ID[hit.a.id];
    const stars = snapStars(hit.q);
    const fresh = !S.snap.best[d.id];
    const order = snapOrderCheck(d.id, stars);
    const gold = snapGain(d, stars) + order;
    hit.a.taken = true;
    hit.a.sp.visible = false;
    S.gold += gold; S.totalGold += gold;
    S.snap.good++;
    SNAP.roll.push({ id: d.id, stars });
    out = { stars, gold, id: d.id };
    snapCard(d, stars, gold, fresh, order);
  } else if (hit) {
    SBX.toast('흐릿해요… 또렷해질 때 찍어 보세요', '#bae6fd');
  } else SBX.toast('📷 찰칵! 아무것도 담기지 않았어요', '#9ca3af');
  snapDrawButton();
  checkAch(); persist(); refreshHud();
  return out;
}
let snapCardTimer = null;
function snapCard(d, stars, gold, fresh, order) {
  let card = document.getElementById('snapCard');
  if (!card) {
    card = el('div', { id: 'snapCard', style: 'position:absolute;left:50%;top:20%;transform:translateX(-50%) rotate(-3deg);z-index:13;background:#f8fafc;color:#111827;border-radius:8px;padding:10px 10px 14px;width:200px;text-align:center;font-weight:900;pointer-events:none;box-shadow:0 8px 24px #000a' });
    document.body.appendChild(card);
  }
  card.innerHTML = '<div style="background:#1e293b;border-radius:4px;font-size:70px;padding:12px 0">' + d.e + '</div>' +
    '<div style="margin-top:8px">' + d.n + (fresh ? ' <span style="color:#dc2626">NEW</span>' : '') + '</div>' +
    '<div style="font-size:18px">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>' +
    '<div style="font-size:12px">' + (gold ? '💰 +' + gold : '이미 더 좋은 사진이 있어요') + '</div>' +
    (order ? '<div style="font-size:13px;color:#0e7490">📮 오늘의 의뢰 완료!</div>' : '');
  card.style.display = 'block';
  clearTimeout(snapCardTimer);
  snapCardTimer = setTimeout(() => { card.style.display = 'none'; }, 2300);
}

// ---------- 오늘의 촬영 의뢰 ----------
function snapOrder() {
  const pool = DOORS_DATA.snaps.filter(d => d.themes.some(t => (THEME_MIN[t] || 0) <= Math.max(12, S.best)));
  const key = dayStr();
  let h = 7;
  for (let k = 0; k < key.length; k++) h = (h * 31 + key.charCodeAt(k)) >>> 0;
  const d = pool[h % pool.length];
  return { d, need: d.rare === 3 ? 1 : 2, gold: 120 + d.rare * 80, done: S.snap.day === key };
}
function snapOrderCheck(id, stars) {
  const o = snapOrder();
  if (o.done || o.d.id !== id || stars < o.need) return 0;
  S.snap.day = dayStr();
  S.snap.orders++;
  return o.gold;
}

// ---------- 필름 · 버튼 ----------
function snapResetRun() {
  SNAP.film = SNAP_FILM;
  SNAP.cool = 0;
  SNAP.refill = {};
  SNAP.roll = [];
  snapDrawButton();
}
START_HOOKS.push(snapResetRun);
ENTER_HOOKS.push(function (i) {
  if (i < 10 || i % 10 || SNAP.refill[i]) return;
  SNAP.refill[i] = 1;
  SNAP.film = Math.min(SNAP_FILM + 4, SNAP.film + 3);
  snapDrawButton();
  SBX.toast('🎞️ 필름 3장을 찾았어요', '#bae6fd');
});
function snapDrawButton() {
  const b = document.getElementById('snapBtn');
  if (!b) return;
  b.textContent = '📷 ' + SNAP.film;
  b.style.opacity = SNAP.film > 0 ? 1 : 0.45;
}
const _buildHudExtSnap = buildHudExt;
buildHudExt = function () {
  _buildHudExtSnap();
  const hud = document.getElementById('hud');
  if (!hud || document.getElementById('snapBtn')) return;
  const b = el('button', { className: 'btn', id: 'snapBtn', style: 'position:absolute;right:108px;top:8px;z-index:7;padding:10px 12px;font-size:17px;background:#0e7490;touch-action:manipulation' }, '📷 ' + SNAP_FILM);
  b.onclick = () => snapTake();
  hud.appendChild(b);
};
addEventListener('keydown', e => { if (e.code === 'KeyC' && !e.repeat && !UI.cur) snapTake(); });

// ---------- 사진첩 ----------
function snapPageList(p) { return DOORS_DATA.snaps.filter(d => d.page === p); }
function snapPageCount(p) { return snapPageList(p).filter(d => S.snap.best[d.id]).length; }
function snapPageReady(p, kind) {
  const list = snapPageList(p);
  if (kind === 'master') return !S.snap.master[p] && list.every(d => S.snap.best[d.id] >= 3);
  return !S.snap.pages[p] && list.every(d => S.snap.best[d.id]);
}
function snapClaim(p, kind) {
  if (!DOORS_DATA.snapPages[p] || !snapPageReady(p, kind)) return false;
  const gold = DOORS_DATA.snapPages[p].gold * (kind === 'master' ? 2 : 1);
  (kind === 'master' ? S.snap.master : S.snap.pages)[p] = 1;
  S.gold += gold; S.totalGold += gold;
  Snd.win();
  SBX.toast('📸 사진첩 보상 💰 +' + gold, '#fde047');
  checkAch(); persist();
  return true;
}
function snapAnyReady() {
  return DOORS_DATA.snapPages.some((p, k) => snapPageReady(k) || snapPageReady(k, 'master'));
}
let snapTab = 0;
PANEL_EXT.snapbook = function () {
  UI.cur = 'snapbook'; UI.panel.style.display = 'flex';
  const o = snapOrder();
  const total = DOORS_DATA.snaps.filter(d => S.snap.best[d.id]).length;
  let h = head('📸 유령 사진첩 <small>' + total + '/' + DOORS_DATA.snaps.length + '</small>');
  h += wshRow('📮 <b>오늘의 의뢰</b>: ' + o.d.e + ' ' + o.d.n + ' ⭐' + o.need + ' 이상<br><small>나오는 곳: ' + o.d.themes.map(t => THEMES[t].n).join(', ') + '</small>',
    o.done ? '✅ 완료' : '💰 ' + o.gold, !o.done);
  h += '<div style="display:flex;gap:4px;margin:6px 0">' + DOORS_DATA.snapPages.map((p, k) =>
    btn(p.n.split(' · ')[0] + ' ' + snapPageCount(k) + '/' + snapPageList(k).length, k === snapTab ? 'g' : '', '', 'data-sntab="' + k + '" style="flex:1;font-size:12px"')).join('') + '</div>';
  h += '<div style="font-weight:900;margin:4px 0">' + DOORS_DATA.snapPages[snapTab].n + '</div>';
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' + snapPageList(snapTab).map(d => {
    const st = S.snap.best[d.id] | 0;
    return '<div style="background:#ffffff10;border-radius:10px;padding:8px;text-align:center;font-size:12px;line-height:1.5">' +
      '<div style="font-size:34px;' + (st ? '' : 'filter:brightness(0);opacity:.45') + '">' + d.e + '</div>' +
      '<b>' + (st ? d.n : '???') + '</b><br>' + '⭐'.repeat(st) + '☆'.repeat(3 - st) + ' · 희귀 ' + '◆'.repeat(d.rare) +
      '<br><span style="opacity:.7">' + (st ? d.lore : d.themes.map(t => THEMES[t].n).join('·') + '에 숨어 있어요') + '</span></div>';
  }).join('') + '</div>';
  const gold = DOORS_DATA.snapPages[snapTab].gold;
  h += '<div style="display:flex;gap:6px;margin-top:8px">' +
    btn(S.snap.pages[snapTab] ? '✅ 수집 보상' : '🎁 수집 💰' + gold, 'o', '', 'data-snclaim="page" style="flex:1" ' + (snapPageReady(snapTab) ? '' : 'disabled')) +
    btn(S.snap.master[snapTab] ? '✅ 명작 보상' : '🏆 모두 ⭐3 💰' + gold * 2, 'o', '', 'data-snclaim="master" style="flex:1" ' + (snapPageReady(snapTab, 'master') ? '' : 'disabled')) + '</div>';
  h += '<div style="font-size:12px;opacity:.75;margin-top:8px;line-height:1.6">도전 중 📷 버튼으로 찍어요. 가운데에, 4~8걸음 거리에서 찍으면 별 3개! 낮잠 자는 흔적은 웅크려야 보이고, 수줍은 흔적은 멀리서 찍어야 해요.<br>총 촬영 ' + S.snap.shots + ' · 성공 ' + S.snap.good + ' · 의뢰 ' + S.snap.orders + '</div>';
  nwPanelKeepClose(h);
  UI.box.querySelectorAll('[data-sntab]').forEach(b => b.onclick = () => { snapTab = +b.dataset.sntab; PANEL_EXT.snapbook(); });
  UI.box.querySelectorAll('[data-snclaim]').forEach(b => b.onclick = () => {
    if (snapClaim(snapTab, b.dataset.snclaim === 'master' ? 'master' : '')) PANEL_EXT.snapbook();
  });
};
ACH.push(
  { id: 'snap1',  t: '첫 유령 사진 찍기',      test: s => ((s.snap || {}).good | 0) >= 1, r: 60 },
  { id: 'snap9',  t: '사진첩에 9종 모으기',    test: s => Object.keys((s.snap || {}).best || {}).length >= 9, r: 400 },
  { id: 'snap18', t: '사진첩 18종 완성',       test: s => Object.keys((s.snap || {}).best || {}).length >= 18, r: 1500 },
  { id: 'snapo7', t: '촬영 의뢰 7번 완료',     test: s => ((s.snap || {}).orders | 0) >= 7, r: 500 }
);

/* ============================================================
   🔧 객실 수리: 고장 난 객실 3곳을 퍼즐 36개로 고쳐요.
   - 전등 배선 / 배관 연결 / 액자 맞추기. 적게 움직일수록 별이 많아요.
   - 모든 문제는 풀 수 있도록 정답에서 거꾸로 섞어 만들어요.
   ============================================================ */
const FIX_KINDS = Object.keys(DOORS_DATA.fixKinds);
const PIPE_DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // 위 · 오른쪽 · 아래 · 왼쪽 (비트 1,2,4,8)
const FIX_HINT_COST = 60;
let FX = null;                       // 풀고 있는 문제

function fixDefault() { return { stars: {}, bonus: {}, solved: 0, hints: 0 }; }
function fixFill(v) {
  const out = Object.assign(fixDefault(), v && typeof v === 'object' ? v : {});
  ['stars', 'bonus'].forEach(k => { if (!out[k] || typeof out[k] !== 'object') out[k] = {}; });
  Object.keys(out.stars).forEach(k => { out.stars[k] = Math.max(0, Math.min(3, out.stars[k] | 0)); });
  ['solved', 'hints'].forEach(k => { out[k] = Math.max(0, out[k] | 0); });
  return out;
}
S.fix = fixDefault();
const _mergeSaveFix = mergeSave;
mergeSave = function (save) {
  _mergeSaveFix(save);
  S.fix = fixFill(save && save.fix);
};

function fixId(ch, kind, n) { return ch + '-' + kind + '-' + n; }
function fixStar(ch, kind, n) { return S.fix.stars[fixId(ch, kind, n)] | 0; }
function fixSeed(ch, kind, n) { return 5011 + ch * 977 + FIX_KINDS.indexOf(kind) * 131 + n * 37; }
function fixUnlocked(ch, kind, n) {
  if (n > 0) return fixStar(ch, kind, n - 1) > 0;
  return ch === 0 || fixStar(ch - 1, kind, DOORS_DATA.fixChapters[ch - 1][kind].length - 1) > 0;
}
function fixInt(r, n) { return Math.floor(r() * n); }

// ---------- 전등 배선 ----------
function lampPress(board, size, k) {
  const x = k % size, y = Math.floor(k / size);
  board[k] ^= 1;
  PIPE_DIRS.forEach(d => {
    const nx = x + d[0], ny = y + d[1];
    if (nx >= 0 && ny >= 0 && nx < size && ny < size) board[ny * size + nx] ^= 1;
  });
}
function lampMake(size, mix, r) {
  const board = new Array(size * size).fill(1);
  const plan = {};
  let count = 0;
  while (count < mix) {
    const k = fixInt(r, size * size);
    if (plan[k]) continue;
    plan[k] = 1;
    lampPress(board, size, k);
    count++;
  }
  if (board.every(v => v === 1)) { plan[0] = plan[0] ? 0 : 1; lampPress(board, size, 0); }
  return { size, board, plan, par: Object.values(plan).filter(Boolean).length };
}

// ---------- 배관 ----------
function pipeRotate(mask) { return ((mask << 1) | (mask >> 3)) & 15; }
// 모든 칸을 잇는 나무 모양 배관을 먼저 만들고, 칸마다 돌려서 섞어요
function pipeSolution(size, r) {
  const cells = new Array(size * size).fill(0);
  const seen = { 0: 1 };
  const stack = [0];
  while (stack.length) {
    const k = stack[stack.length - 1];
    const x = k % size, y = Math.floor(k / size);
    const next = [];
    PIPE_DIRS.forEach((d, i) => {
      const nx = x + d[0], ny = y + d[1];
      if (nx >= 0 && ny >= 0 && nx < size && ny < size && !seen[ny * size + nx]) next.push([ny * size + nx, i]);
    });
    if (!next.length) { stack.pop(); continue; }
    const [to, dir] = next[fixInt(r, next.length)];
    cells[k] |= 1 << dir;
    cells[to] |= 1 << ((dir + 2) % 4);
    seen[to] = 1;
    stack.push(to);
  }
  return cells;
}
function pipeTurnsTo(mask, goal) {
  let m = mask;
  for (let n = 0; n < 4; n++) {
    if (m === goal) return n;
    m = pipeRotate(m);
  }
  return 0;
}
function pipeWater(board, size) {
  const wet = { 0: 1 };
  const queue = [0];
  let leaks = 0;
  while (queue.length) {
    const k = queue.shift();
    const x = k % size, y = Math.floor(k / size);
    PIPE_DIRS.forEach((d, i) => {
      if (!(board[k] & (1 << i))) return;
      const nx = x + d[0], ny = y + d[1], to = ny * size + nx;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size || !(board[to] & (1 << ((i + 2) % 4)))) { leaks++; return; }
      if (!wet[to]) { wet[to] = 1; queue.push(to); }
    });
  }
  return { wet, leaks, full: Object.keys(wet).length === size * size };
}
function pipeMake(size, r) {
  const goal = pipeSolution(size, r);
  const board = goal.map(m => {
    let v = m;
    for (let n = fixInt(r, 4); n > 0; n--) v = pipeRotate(v);
    return v;
  });
  const st = pipeWater(board, size);
  if (st.full && !st.leaks) board[0] = pipeRotate(board[0]);
  const par = board.reduce((a, m, k) => a + pipeTurnsTo(m, goal[k]), 0);
  return { size, board, goal, par: Math.max(1, par) };
}

// ---------- 액자 ----------
function frameNeighbors(size, k) {
  const x = k % size, y = Math.floor(k / size);
  return PIPE_DIRS.map(d => [x + d[0], y + d[1]])
    .filter(p => p[0] >= 0 && p[1] >= 0 && p[0] < size && p[1] < size)
    .map(p => p[1] * size + p[0]);
}
function frameSlide(board, size, k) {
  const gap = board.indexOf(0);
  if (frameNeighbors(size, gap).indexOf(k) < 0) return false;
  board[gap] = board[k];
  board[k] = 0;
  return true;
}
function frameSolved(board) { return board.every((v, k) => v === (k === board.length - 1 ? 0 : k + 1)); }
function frameMake(size, mix, r) {
  const board = [];
  for (let k = 0; k < size * size; k++) board.push(k === size * size - 1 ? 0 : k + 1);
  let prev = -1;
  const shove = () => {
    const gap = board.indexOf(0);
    const list = frameNeighbors(size, gap).filter(k => k !== prev);
    prev = gap;
    frameSlide(board, size, list[fixInt(r, list.length)]);
  };
  for (let n = 0; n < mix; n++) shove();
  while (frameSolved(board)) shove();
  return { size, board, par: mix };
}

// ---------- 공통 진행 ----------
function fixMake(ch, kind, n) {
  const spec = DOORS_DATA.fixChapters[ch][kind][n];
  const r = mnRng(fixSeed(ch, kind, n));
  const base = kind === 'lamp' ? lampMake(spec[0], spec[1], r) : kind === 'pipe' ? pipeMake(spec, r) : frameMake(spec[0], spec[1], r);
  return Object.assign(base, { ch, kind, n, moves: 0, done: false, hinted: -1, start: base.board.slice() });
}
function fixSolvedNow() {
  if (FX.kind === 'lamp') return FX.board.every(v => v === 1);
  if (FX.kind === 'frame') return frameSolved(FX.board);
  const st = pipeWater(FX.board, FX.size);
  return st.full && !st.leaks;
}
function fixStarsFor(moves, par) { return moves <= par ? 3 : moves <= Math.ceil(par * 1.6) + 2 ? 2 : 1; }
function fixOpen(ch, kind, n) {
  const c = DOORS_DATA.fixChapters[ch];
  if (!c || !c[kind] || c[kind][n] === undefined || !fixUnlocked(ch, kind, n)) return false;
  FX = fixMake(ch, kind, n);
  PANEL_EXT.fixplay();
  return true;
}
function fixTap(k) {
  if (!FX || FX.done || k < 0 || k >= FX.board.length) return false;
  if (FX.kind === 'lamp') {
    lampPress(FX.board, FX.size, k);
    if (FX.plan) FX.plan[k] = FX.plan[k] ? 0 : 1;   // 힌트용: 아직 눌러야 하는 칸
  } else if (FX.kind === 'pipe') FX.board[k] = pipeRotate(FX.board[k]);
  else if (!frameSlide(FX.board, FX.size, k)) return false;
  FX.moves++;
  FX.hinted = -1;
  Snd.tone(FX.kind === 'pipe' ? 300 : 520, 0.05, 'triangle', 0.05);
  if (fixSolvedNow()) fixWin();
  PANEL_EXT.fixplay();
  return true;
}
function fixReset() {
  if (!FX) return;
  FX = fixMake(FX.ch, FX.kind, FX.n);
  PANEL_EXT.fixplay();
}
function fixHintCell() {
  if (FX.kind === 'lamp') {
    const k = Object.keys(FX.plan).find(key => FX.plan[key]);
    return k === undefined ? -1 : +k;
  }
  if (FX.kind === 'pipe') return FX.board.findIndex((m, k) => m !== FX.goal[k]);
  return -1;
}
function fixHint() {
  if (!FX || FX.done || FX.kind === 'frame' || S.gold < FIX_HINT_COST) return false;
  const k = fixHintCell();
  if (k < 0) return false;
  S.gold -= FIX_HINT_COST;
  S.fix.hints++;
  FX.hinted = k;
  persist();
  PANEL_EXT.fixplay();
  return true;
}
function fixChapterDone(ch) {
  return FIX_KINDS.every(kind => DOORS_DATA.fixChapters[ch][kind].every((s, n) => fixStar(ch, kind, n) > 0));
}
function fixWin() {
  FX.done = true;
  const id = fixId(FX.ch, FX.kind, FX.n);
  const prev = S.fix.stars[id] | 0;
  const stars = fixStarsFor(FX.moves, FX.par);
  let gold = 0;
  if (stars > prev) {
    gold = (stars - prev) * (15 + FX.size * 5 + FX.ch * 20);
    S.fix.stars[id] = stars;
  }
  if (!prev) S.fix.solved++;
  let bonus = 0;
  if (!S.fix.bonus[FX.ch] && fixChapterDone(FX.ch)) {
    bonus = DOORS_DATA.fixChapters[FX.ch].bonus;
    S.fix.bonus[FX.ch] = 1;
    SBX.banner('🏨 ' + DOORS_DATA.fixChapters[FX.ch].n + ' 수리 완료!', 2600);
  }
  S.gold += gold + bonus; S.totalGold += gold + bonus;
  FX.result = { stars, gold, bonus };
  Snd.win();
  checkAch(); persist();
}

// ---------- 화면 ----------
// 배관 한 칸: 가운데에서 열린 방향으로 선을 그려요
function pipeSvg(mask, wet) {
  const ends = [[20, 0], [40, 20], [20, 40], [0, 20]];
  const color = wet ? '#38bdf8' : '#94a3b8';
  let s = '<svg viewBox="0 0 40 40" width="100%" height="100%" style="display:block;pointer-events:none">';
  ends.forEach((p, i) => {
    if (mask & (1 << i)) s += '<line x1="20" y1="20" x2="' + p[0] + '" y2="' + p[1] + '" stroke="' + color + '" stroke-width="9"/>';
  });
  return s + '<circle cx="20" cy="20" r="6" fill="' + color + '"/></svg>';
}
function fixCellHtml(k, wet) {
  const v = FX.board[k];
  let inner = '', bg = '#334155';
  if (FX.kind === 'lamp') { inner = v ? '💡' : '🌑'; bg = v ? '#a16207' : '#1e293b'; }
  else if (FX.kind === 'frame') { inner = v ? String(v) : ''; bg = v ? (v === k + 1 ? '#15803d' : '#7c4a21') : '#0f172a'; }
  else {
    inner = pipeSvg(v, wet[k]) + (k === 0 ? '<span style="position:absolute;left:2px;top:0;font-size:13px">💧</span>' : '');
    bg = '#0f172a';
  }
  return '<button data-fxc="' + k + '" style="position:relative;aspect-ratio:1;border-radius:8px;border:3px solid ' + (FX.hinted === k ? '#f43f5e' : '#ffffff22') +
    ';background:' + bg + ';color:#fff;font:900 22px system-ui;padding:0;touch-action:manipulation;cursor:pointer">' + inner + '</button>';
}
PANEL_EXT.fixplay = function () {
  if (!FX) { PANEL_EXT.fix(); return; }
  UI.cur = 'fixplay'; UI.panel.style.display = 'flex';
  const def = DOORS_DATA.fixKinds[FX.kind];
  const wet = FX.kind === 'pipe' ? pipeWater(FX.board, FX.size).wet : {};
  let h = head(def.e + ' ' + def.n + ' ' + (FX.n + 1));
  h += '<div style="font-size:12px;opacity:.8;margin-bottom:6px">' + def.how + '</div>';
  h += '<div style="display:flex;justify-content:space-between;font-weight:900;margin-bottom:6px"><span>👆 ' + FX.moves + '번</span><span>⭐3 기준 ' + FX.par + '번 이하</span></div>';
  h += '<div style="display:grid;grid-template-columns:repeat(' + FX.size + ',1fr);gap:4px;width:min(100%,46vh);margin:0 auto">' +
    FX.board.map((v, k) => fixCellHtml(k, wet)).join('') + '</div>';
  if (FX.done) {
    const r = FX.result;
    h += '<div style="text-align:center;margin-top:8px;line-height:1.6"><b style="font-size:22px">' + '⭐'.repeat(r.stars) + '☆'.repeat(3 - r.stars) + '</b><br>' +
      (r.gold ? '💰 +' + r.gold : '이전 기록보다 높은 별에만 보상이 있어요') + (r.bonus ? '<br>🎁 객실 완성 보너스 +' + r.bonus : '') + '</div>';
  }
  h += '<div style="display:flex;gap:6px;margin-top:10px">' + btn('↺ 처음부터', '', 'fxReset', 'style="flex:1"') +
    (FX.kind !== 'frame' && !FX.done ? btn('💡 힌트 💰' + FIX_HINT_COST, 'o', 'fxHint', 'style="flex:1" ' + (S.gold >= FIX_HINT_COST ? '' : 'disabled')) : '') +
    (FX.done && FX.n + 1 < DOORS_DATA.fixChapters[FX.ch][FX.kind].length ? btn('다음 ▶', 'g', 'fxNext', 'style="flex:1"') : '') +
    btn('📋 목록', '', 'fxList', 'style="flex:1"') + '</div>';
  nwPanelKeepClose(h);
  UI.box.querySelectorAll('[data-fxc]').forEach(b => b.onclick = () => fixTap(+b.dataset.fxc));
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  on('fxReset', fixReset);
  on('fxHint', fixHint);
  on('fxNext', () => fixOpen(FX.ch, FX.kind, FX.n + 1));
  on('fxList', () => PANEL_EXT.fix());
};
PANEL_EXT.fix = function () {
  UI.cur = 'fix'; UI.panel.style.display = 'flex';
  const total = Object.values(S.fix.stars).reduce((a, b) => a + b, 0);
  let h = head('🔧 객실 수리 <small>⭐' + total + '</small>');
  DOORS_DATA.fixChapters.forEach((c, ch) => {
    h += '<div style="margin-top:10px;padding:8px 10px;border-radius:10px;background:' + (fixChapterDone(ch) ? '#14532d' : '#ffffff10') + '">' +
      '<b>' + c.n + '</b><div style="font-size:12px;opacity:.75">' + c.story + ' · 완성 보너스 💰' + c.bonus + (S.fix.bonus[ch] ? ' ✅' : '') + '</div>';
    FIX_KINDS.forEach(kind => {
      const def = DOORS_DATA.fixKinds[kind];
      h += '<div style="display:flex;align-items:center;gap:4px;margin-top:6px"><span style="flex:0 0 86px;font-size:12px">' + def.e + ' ' + def.n + '</span>';
      c[kind].forEach((spec, n) => {
        const open = fixUnlocked(ch, kind, n), st = fixStar(ch, kind, n);
        h += btn(open ? (n + 1) + '<br><small style="font-size:9px">' + ('★'.repeat(st) || '·') + '</small>' : '🔒', st ? 'g' : '', '',
          'data-fxo="' + ch + ',' + kind + ',' + n + '" style="flex:1;padding:6px 2px;font-size:13px" ' + (open ? '' : 'disabled'));
      });
      h += '</div>';
    });
    h += '</div>';
  });
  nwPanelKeepClose(h);
  UI.box.querySelectorAll('[data-fxo]').forEach(b => b.onclick = () => {
    const [ch, kind, n] = b.dataset.fxo.split(',');
    fixOpen(+ch, kind, +n);
  });
};
ACH.push(
  { id: 'fix1',  t: '객실 수리 첫 성공',       test: s => ((s.fix || {}).solved | 0) >= 1, r: 50 },
  { id: 'fix12', t: '객실 수리 12문제 해결',   test: s => ((s.fix || {}).solved | 0) >= 12, r: 350 },
  { id: 'fix36', t: '객실 수리 36문제 모두',   test: s => ((s.fix || {}).solved | 0) >= 36, r: 1800 }
);

/* ============================================================
   새 콘텐츠 입구: 로비 버튼 · 🏅 더보기
   ============================================================ */
HUB_ITEMS.push(
  ['night', '🌙', '야간 경비실', () => false],
  ['snapbook', '📸', '유령 사진첩', () => snapAnyReady()],
  ['fix', '🔧', '객실 수리', () => false]
);
const _showLobbyExtra = showLobby;
showLobby = function () {
  _showLobbyExtra();
  if (UI.cur !== 'lobby') return;   // 처음 접속의 도움말 화면은 그대로 둬요
  const go = document.getElementById('bGo');
  if (!go) return;
  const row = el('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px' },
    [['night', '🌙 야간 경비'], ['snapbook', '📸 사진첩'], ['fix', '🔧 객실 수리']].map(m =>
      btn(m[1], 'o', '', 'data-extra="' + m[0] + '" style="font-size:13px;padding:11px 4px"')).join(''));
  go.insertAdjacentElement('afterend', row);
  row.querySelectorAll('[data-extra]').forEach(b => b.onclick = () => {
    const key = b.dataset.extra;
    UI.cur = key;
    PANEL_EXT[key]();
    const x = document.getElementById('pX');
    if (x) x.onclick = showLobby;
  });
};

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
  P.hp = P.maxHp = diff().hp + 15 * upLv('hp'); P.crouch = false; P.speedT = P.lightT = P.flareT = 0; P.lookT = 0;
  P.inv = [];
  Object.keys(S.items).forEach(id => { for (let k = 0; k < (S.items[id] | 0); k++) if (P.inv.length < slots() && ITEMS[id]) P.inv.push(id); });
  if (RUN.mode !== 'practice') S.runs++;
  SBX.yaw = Math.PI;
  onRunStart();
  UI.hide.style.display = 'none';
  ensureRooms(); refreshInv(); refreshHud(); persist();
  SBX.banner('🚪 방 1<br><small style="font-size:15px">문을 열며 앞으로! 깜빡이면 숨으세요</small>', 2600);
}
function reviveCost() { return Math.max(10, 50 - 15 * upLv('mercy')); }
function revive() {
  clearEntities();
  P.dead = false; P.hp = P.maxHp; P.hide = null; P.crouch = false;
  P.x = 0; P.z = rooms[P.cur] ? rooms[P.cur].z0 + 3 : 3;
  UI.hide.style.display = 'none';
  refreshHud();
}
function die(msg) {
  if (P.dead) return;
  if (P.mods.practice) { practiceFail(msg); return; }
  if (useCharm()) return;
  P.dead = true; S.deaths++;
  S.best = Math.max(S.best, P.max + 1);
  const got = P.run;
  SBX.award(P.run); P.run = 0; P.lastGot = got;
  pushHist(false, P.max + 1, got, Math.floor(P.runT || 0));
  checkAch(); persist();
  UI.hide.style.display = 'none';
  showDead(msg);
}
function winGame() {
  if (P.dead) return;
  P.dead = true;
  onWin();
}

// ---------- 상호작용 ----------
function doInteract(o) {
  if (INTER_EXT[o.type]) return INTER_EXT[o.type](o);
  if (o.type === 'closet' || o.type === 'bed') {
    if (P.mods.noHide) return SBX.toast('🚫 이번 도전에서는 숨을 수 없어요', '#f87171');
    if (o.type === 'closet' && jackCheck(o)) return;
    P.hide = { x: o.x, z: o.z, side: o.side, type: o.type };
    P.x = o.x; P.z = o.z; S.hides++;
    showHideUI(o.label || (o.type === 'bed' ? '🛏️ 침대 밑에 숨는 중…' : '🚪 옷장에 숨는 중…'));
  } else if (o.type === 'drawer') {
    o.used = true; o.m.position.x += (o.x > 0 ? -0.5 : 0.5);
    const g = 1 + Math.floor(Math.random() * 12 + P.cur * 0.4);
    if (spiderCheck(o)) return;
    gainGold(g);
    if (Math.random() < 0.08 * lootMul()) { const ids = Object.keys(ITEMS); addItem(pick(ids)); SBX.toast('🎁 아이템을 찾았어요!', '#7dd3fc'); }
  } else if (o.type === 'chest') {
    o.used = true; o.m.material = mat(0x4a2e0a);
    if (mimicCheck(o)) return;
    const g = 6 + Math.floor(Math.random() * 20 + P.cur * 0.8);
    gainGold(g);
    if (Math.random() < 0.3 * lootMul()) { addItem(pick(Object.keys(ITEMS))); SBX.toast('🎁 상자에서 아이템!', '#7dd3fc'); }
  } else if (o.type === 'key') {
    o.used = true; o.m.visible = false; P.key = true; SBX.toast('🔑 열쇠를 얻었어요!', '#fde047'); refreshHud();
  } else if (o.type === 'item') {
    o.used = true; o.m.visible = false; addItem(o.id); SBX.toast('🎁 ' + ITEMS[o.id].n + ' 획득!', '#7dd3fc');
  }
}
function gainGold(g) {
  if (P.mods.practice) { SBX.toast('(연습) 💰 +' + g, '#9ca3af'); return; }
  g = Math.max(1, Math.round(g * goldMul()));
  S.gold += g; S.totalGold += g; P.run += g;
  Snd.gold(); SBX.toast('💰 골드 +' + g, '#fde047');
  checkAch(); persist(); refreshHud();
}
const PROMPT = { closet: '🚪 E: 옷장에 숨기', bed: '🛏️ E: 침대 밑에 숨기', drawer: '🗄️ E: 서랍 열기', chest: '🧰 E: 상자 열기', key: '🔑 E: 열쇠 줍기', item: '🎁 E: 아이템 줍기' };

function updatePlayer(dt) {
  if (P.dead) return;
  if (P.hide) {
    if (screech && SBX.eat('a2')) P.lookT = 1;
    if (SBX.eat('a1')) {
      const h = P.hide; P.hide = null;
      P.x = h.x - h.side * 1.7; P.z = h.z;
      UI.hide.style.display = 'none';
    }
    SBX.in.a2 = false;
    return;
  }
  const mv = SBX.move();
  const AD = window.SBXA && window.SBXA.on ? window.SBXA : null;
  const sp = 5.2 * speedMul() * (AD ? AD.mult() : 1);
  P.x += mv.x * sp * dt; P.z += mv.z * sp * dt;
  const pp = { x: P.x, z: P.z };
  if (!(AD && AD.noclip)) SBX.collide(pp, boxes, 0.5);
  P.x = pp.x; P.z = Math.max(pp.z, Math.max(0, P.cur - 1) * RL + 0.6);
  haltCheck(mv, dt);
  if (mv.mag > 0.1 && !P.crouch) { P.stepT -= dt; if (P.stepT <= 0) { P.stepT = 0.42; Snd.step(); } }

  if (SBX.eat('a2')) {
    if (screech) P.lookT = 1;
    else { P.crouch = !P.crouch; refreshHud(); }
  }
  const pr = nearest();
  const R = rooms[P.cur];
  let txt = pr ? (pr.prompt || PROMPT[pr.type] || PROMPT_EXT[pr.type]) : null;
  if (!txt && R && R.locked && !R.open && Math.abs(P.z - R.z1) < 4) txt = P.key ? '🔓 문으로 가까이' : '🔒 열쇠를 찾으세요' + (bossKind(R.i) === 'figure' ? ' (Figure 조심!)' : bossKind(R.i) ? ' (보스 방!)' : '');
  UI.prompt.style.display = txt ? 'block' : 'none';
  if (txt) UI.prompt.textContent = txt;
  if (SBX.eat('a1') && pr) doInteract(pr);

  // 문
  if (R && !R.open && (!R.dupe || R.dupeOk) && Math.abs(P.z - R.z1) < 3.2) {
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
  if (P.z >= (P.cur + 1) * RL + 0.8 && P.cur < maxRoom() - 1) {
    P.cur++;
    if (P.cur > P.max) {
      P.max = P.cur; S.best = Math.max(S.best, P.max + 1);
      checkAch(); persist(); startEvent();
    }
    ensureRooms(); onEnterRoom(P.cur); refreshHud();
  }
  if (!P.mods.endless && P.cur >= NR - 1 && P.z > NR * RL - 2) winGame();
}

function updateLights(dt) {
  tickTimers(dt);
  if (P.speedT > 0) P.speedT -= dt;
  if (P.lightT > 0) P.lightT -= dt;
  if (P.flareT > 0) P.flareT -= dt;
  lamps.forEach((l, k) => {
    const r = rooms[P.cur + k];
    l.color.setHex(r ? r.lampColor : 0xffc880);
    l.position.set(0, RH - 0.8, (P.cur + k) * RL + RL / 2);
    const base = (k === 0 ? 1.1 : 0.7) * (P.flareT > 0 ? 2.5 : 1) * (r && r.lampMul !== undefined ? r.lampMul : 1);
    l.intensity = base * (flick > 0 ? (Math.random() < 0.5 ? 0.1 : 1) : 1);
  });
  scene.fog.far = P.flareT > 0 ? 70 : 42;
  lightExt();
  torch.distance = (14 + 5 * upLv('torch')) * (P.mods.dark ? 0.55 : 1) + (P.lightT > 0 ? 14 : 0) + (P.batT > 0 ? 8 : 0) + 6 * perkLv('owl');
  torch.intensity = 0.8 + (P.lightT > 0 ? 0.6 : 0) + 0.2 * upLv('torch');
}

function updateCamera() {
  const hh = P.hide ? 1.1 : P.crouch ? 1.1 : 1.7;
  const sk = camFx();
  cam.position.set(P.x + sk.x, hh + sk.y, P.z);
  const lp = Math.max(-1, Math.min(1, 0.35 - SBX.pitch));
  cam.rotation.order = 'YXZ';
  cam.rotation.set(lp, SBX.yaw, 0);
}

SBX.start('doors', save => {
  mergeSave(save);
  buildHud();
  applySettings();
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
      updateExt(dt);
    }
    updateLights(dt);
    updateCamera();
    acc += dt; if (acc > 0.25) { acc = 0; refreshHud(); }
    renderer.render(scene, cam);
  });
});

/* ============================================================
   공통: 새 기능의 저장 값 · 자원 해제 · 방향 화살표
   ============================================================ */
function fixDeepSave() {
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  S.sec = Object.assign({}, obj(S.sec));
  S.routeUse = Object.assign({}, obj(S.routeUse));
  ['dupeOk', 'dupeBit', 'chaseEsc', 'chaseClean', 'calmBonus', 'hidePush', 'routeDone', 'tilesOk', 'tilesPerfect', 'sneakOk'].forEach(k => { S[k] = Math.max(0, S[k] | 0); });
}
fixDeepSave();
const _mergeSaveDeep = mergeSave;
mergeSave = function (save) { _mergeSaveDeep(save); fixDeepSave(); };

// 지워지는 방·괴물의 GPU 자원을 풀어 줘요 (공용 상자/원통 모양은 남겨요)
function freeObject(root) {
  root.traverse(o => {
    if (o.geometry && o.geometry !== BOX && o.geometry !== CYL) o.geometry.dispose();
    if (o.isMesh && o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); }
  });
}
// 내가 보는 방향을 기준으로 목표가 어느 쪽인지 화살표로 알려줘요
const DIR_ARROWS = ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'];
function arrowTo(x, z) {
  const rel = Math.atan2(x - P.x, z - P.z) - (SBX.yaw + Math.PI);
  const step = Math.round(-rel / (Math.PI / 4));
  return DIR_ARROWS[((step % 8) + 8) % 8];
}
// 일반·무한 도전에서만 새 구간 규칙이 적용돼요 (연습장·갱도 제외)
function deepRun() { return !MN && !P.dead && !P.mods.practice; }

/* ============================================================
   🚪 가짜 문 (Dupe): 세 개의 문 중 다음 번호가 적힌 문만 진짜예요
   ============================================================ */
function chaseZoneOf(i) {
  if (P.mods.practice) return -1;
  const C = DOORS_DATA.chase;
  const z = C.zones.find(s => i >= s && i < s + C.len);
  return z === undefined ? -1 : z;
}
// 추격전 방은 잠금·퍼즐·상인 없이 달리기에만 집중해요
const _roomLockedDeep = roomLocked;
roomLocked = function (i) { return chaseZoneOf(i) >= 0 ? false : _roomLockedDeep(i); };
const _puzzleOfDeep = puzzleOf;
puzzleOf = function (i) { return chaseZoneOf(i) >= 0 ? null : _puzzleOfDeep(i); };
function isDupeRoom(i) {
  const D = DOORS_DATA.dupe;
  if (P.mods.practice || i < D.first || chaseZoneOf(i) >= 0 || bossKind(i) || isMerchantRoom(i) || roomLocked(i) || puzzleOf(i)) return false;
  return roomHash(i, 980) % 100 < D.chance;
}
function dupeNumbers(i) {
  const n = i + 2, swapped = +String(n).split('').reverse().join('');
  const out = [];
  [n - 1, swapped, n + 1, n + 10, n - 10, n + 2].forEach(v => { if (v > 0 && v >= n - 10 && v !== n && out.indexOf(v) < 0) out.push(v); });
  const k = roomHash(i, 982) % out.length;
  return [out[k], out[(k + 1) % out.length]];
}
function buildDupeDoors(R, g) {
  const D = DOORS_DATA.dupe, nums = dupeNumbers(R.i);
  let used = 0;
  D.slots.forEach(x => {
    const real = x === R.gx;
    const num = real ? R.i + 2 : nums[used++];
    let door = null;
    if (!real) {
      door = bx(g, mat(0x8a5a2a), x, 1.9, R.z1 - 0.32, D.width, 3.8, 0.14);
      const pl = plate(String(num), 1.4, 0.7);
      pl.position.set(x, 3.4, R.z1 - 0.42); pl.rotation.y = Math.PI; g.add(pl);
    }
    bx(g, DARK, x - D.width / 2 - 0.09, 1.95, R.z1 - 0.3, 0.18, 3.9, 0.14);
    bx(g, DARK, x + D.width / 2 + 0.09, 1.95, R.z1 - 0.3, 0.18, 3.9, 0.14);
    bx(g, GOLD, x + D.width / 2 - 0.45, 1.7, R.z1 - 0.44, 0.14, 0.14, 0.14);
    R.inter.push({ type: 'dupe', x, z: R.z1 - 1.1, m: door, real, num, used: false, r: 1.9, room: R.i, prompt: '🚪 E: ' + num + '번 문 열기' });
  });
}
INTER_EXT.dupe = function (o) {
  const R = rooms[o.room];
  if (o.used || !R) return;
  const D = DOORS_DATA.dupe;
  codexSee('dupe');
  o.used = true;
  if (o.real) {
    R.dupeOk = true;
    if (!R.dupeMiss) {
      S.dupeOk++;
      gainGold(D.reward);
      SBX.toast('✅ 정답! ' + o.num + '번 문이 진짜예요', '#86efac');
    }
    checkAch(); persist();
    return;
  }
  R.dupeMiss = true;
  S.dupeBit++;
  if (o.m) {
    o.m.material = mat(0x240606);
    [-0.45, 0.45].forEach(dx => bx(R.g, mat(0xff2020, { emissive: 0xff0000 }), o.x + dx, 2.3, R.z1 - 0.43, 0.3, 0.18, 0.05));
    for (let k = 0; k < 5; k++) bx(R.g, mat(0xf4f4f0), o.x - 0.8 + k * 0.4, 1.3 + (k % 2) * 0.25, R.z1 - 0.43, 0.16, 0.4, 0.05);
  }
  P.z = R.z1 - 3.4; P.killedBy = 'dupe';
  Snd.scare();
  SBX.banner('🚪 가짜 문이었어요!<br><small style="font-size:15px">지금 ' + (o.room + 1) + '번 방 다음은 몇 번일까요?</small>', 2200);
  hurt(D.bite, '🚪 Dupe에게 물려 쓰러졌어요!');
  persist();
};
ENTER_HOOKS.push(function (i) {
  const R = rooms[i];
  if (!R || !R.dupe || MN) return;
  const lines = DOORS_DATA.dupe.lines;
  SBX.banner('🚪🚪🚪 문이 세 개예요<br><small style="font-size:15px">' + lines[roomHash(i, 983) % lines.length] + '</small>', 2800);
  Snd.tone(420, 0.25, 'triangle', 0.05, -180);
});

/* ============================================================
   🏃 추격전: 방 3개에 걸친 장애물 코스를 그림자에게 쫓기며 달려요
   ============================================================ */
const CH = { zone: -1, on: false, g: null, arms: [], z: 0, grace: 0, cd: 0, hits: 0, beat: 0, done: {}, lastZ: 0, warnT: 0 };
function chaseBlock(R, g, B, o) {
  const x0 = Math.max(-RW / 2, o.x0), x1 = Math.min(RW / 2, o.x1), w = x1 - x0, cx = (x0 + x1) / 2, z = R.z0 + o.z;
  bx(g, mat(0x6a3c1c), cx, 1.15, z, w, 2.3, 1.1);
  bx(g, mat(0x8a5428), cx, 2.36, z, w + 0.1, 0.12, 1.2);
  for (let k = x0 + 0.9; k < x1 - 0.4; k += 1.8) {
    bx(g, mat(0x4a2a12), k, 1.15, z - 0.57, 1.5, 1.8, 0.05);
    bx(g, GOLD, k + 0.5, 1.2, z - 0.62, 0.1, 0.28, 0.06);
  }
  B(x0, x1, z - 0.55, z + 0.55);
}
function chaseObstacle(R, g, B, o) {
  const z = R.z0 + o.z;
  if (o.t === 'block') return chaseBlock(R, g, B, o);
  if (o.t === 'beam') {
    bx(g, mat(0x3a2612), 0, 1.78, z, RW, 0.6, 0.5);
    for (let x = -RW / 2 + 0.8; x < RW / 2; x += 1.6) bx(g, mat(0xffc400, { emissive: 0x664400 }), x, 1.78, z - 0.27, 0.6, 0.42, 0.03);
    [-RW / 2 + 0.2, RW / 2 - 0.2].forEach(x => bx(g, DARK, x, RH / 2, z, 0.3, RH, 0.3));
    R.obs.push({ t: 'beam', z });
    return;
  }
  if (o.t === 'swing' || o.t === 'drop') return chaseMover(R, g, o, z);
  if (o.t === 'fire') {
    const hot = mat(0xff7a18, { emissive: 0xff4400 }), tip = mat(0xffd23a, { emissive: 0xffaa00 });
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4, d = o.r * 0.8 * ((k % 3) / 3 + 0.2);
      const h = 0.35 + (k % 4) * 0.18;
      bx(g, k % 3 ? hot : tip, o.x + Math.cos(a) * d, h / 2, z + Math.sin(a) * d, 0.34, h, 0.34);
    }
    cyl(g, mat(0x2a1008), o.x, 0.07, z, o.r, 0.05);
  } else {
    cyl(g, mat(0x3f9a3a, { emissive: 0x123a10, transparent: true, opacity: 0.85 }), o.x, 0.08, z, o.r, 0.06);
    for (let k = 0; k < 4; k++) cyl(g, mat(0x6fd060, { emissive: 0x204a18 }), o.x + Math.cos(k * 1.7) * o.r * 0.5, 0.14, z + Math.sin(k * 1.7) * o.r * 0.5, 0.2, 0.12);
  }
  R.obs.push({ t: o.t, x: o.x, z, r: o.r, tick: 0 });
}
function chaseMover(R, g, o, z) {
  if (o.t === 'swing') {
    const m = new T.Group();
    const log = cyl(m, mat(0x7a4a20), 0, 0, 0, 0.55, 3.4);
    log.rotation.z = Math.PI / 2;
    [-1.75, 1.75].forEach(x => { cyl(m, mat(0x8a8a92), x, 0, 0, 0.62, 0.25).rotation.z = Math.PI / 2; });
    [-1.2, 1.2].forEach(x => bx(m, DARK, x, 2.2, 0, 0.08, 3.6, 0.08));
    m.position.set(0, 0.95, z);
    g.add(m);
    R.obs.push({ t: 'swing', z, m, x: 0, phase: o.phase || 0, hitT: 0 });
    return;
  }
  const m = new T.Group();
  cyl(m, mat(0xc9a14a, { emissive: 0x443300 }), 0, 0, 0, 1.1, 0.18);
  cyl(m, DARK, 0, 0.7, 0, 0.08, 1.4);
  for (let k = 0; k < 6; k++) bx(m, mat(0xffe9a0, { emissive: 0xffc040 }), Math.cos(k * 1.05), 0.25, Math.sin(k * 1.05), 0.14, 0.34, 0.14);
  m.position.set(o.x, RH - 0.9, z);
  g.add(m);
  const mark = cyl(g, mat(0xff2a2a, { emissive: 0xaa0000, transparent: true, opacity: 0.55 }), o.x, 0.09, z, 1.3, 0.04);
  mark.visible = false;
  R.obs.push({ t: 'drop', x: o.x, z, m, mark, state: 0, fall: 0 });
}
function chaseMoverTick(o, dt) {
  if (o.t === 'swing') {
    o.phase += dt * 1.9;
    o.x = Math.sin(o.phase) * 4.6;
    o.m.position.x = o.x;
    o.hitT -= dt;
    if (o.hitT <= 0 && Math.abs(P.z - o.z) < 0.9 && Math.abs(P.x - o.x) < 2) {
      o.hitT = 1.2; P.z = o.z - 1.8; P.killedBy = 'chaser';
      hurt(12, '🪵 흔들리는 통나무에 부딪혔어요!');
    }
    return;
  }
  if (o.state === 0) {
    if (o.z - P.z < 7 && o.z - P.z > -1) { o.state = 1; o.fall = 0.9; o.mark.visible = true; Snd.creak(); }
  } else if (o.state === 1) {
    o.fall -= dt;
    o.m.position.y = o.fall > 0.3 ? RH - 0.9 + Math.sin(o.fall * 60) * 0.06 : 0.25 + Math.max(0, o.fall / 0.3) * (RH - 1.15);
    if (o.fall <= 0) {
      o.state = 2; o.mark.visible = false; o.m.position.y = 0.25;
      Snd.tone(90, 0.35, 'square', 0.12, -50);
      if (Math.hypot(P.x - o.x, P.z - o.z) < 1.4) { P.killedBy = 'chaser'; hurt(18, '💥 떨어지는 샹들리에에 맞았어요!'); }
    }
  }
}
function buildChaseRoom(R, g, B) {
  const L = DOORS_DATA.chase.layouts;
  const n = R.i === DOORS_DATA.chase.zones[0] ? 0 : roomHash(R.i, 985) % L.length;
  R.obs = [];
  L[n].forEach(o => chaseObstacle(R, g, B, o));
  addRelic(R, g);
  const paint = mat(0xffd54a, { emissive: 0x554400 });
  [2.5, 10, 22].forEach(z => [-1, 1].forEach(s => {
    const m = bx(g, paint, s * 0.45, 0.07, R.z0 + z, 1.2, 0.03, 0.28);
    m.rotation.y = s * 0.7;
  }));
  [4, 12, 20].forEach(z => [-1, 1].forEach(s => addSconce(g, s, R.z0 + z, 0xff5030)));
}
function chaseBuildShadow() {
  const g = new T.Group();
  const dark = new T.MeshBasicMaterial({ color: 0x08000f });
  g.add(new T.Mesh(new T.SphereGeometry(1.6, 14, 12), dark));
  const eye = new T.MeshBasicMaterial({ color: 0xff3048 });
  [[-0.6, 0.5], [0.6, 0.5], [0, 1.0], [-0.3, -0.1], [0.35, 0]].forEach(([x, y]) => {
    const m = new T.Mesh(new T.SphereGeometry(0.17, 8, 8), eye);
    m.position.set(x, y, 1.52); g.add(m);
  });
  CH.arms = [-1, 1, -1, 1].map((s, k) => {
    const a = new T.Mesh(new T.BoxGeometry(0.28, 0.28, 2.6), dark);
    a.position.set(s * (1.5 + k * 0.2), k < 2 ? 0.5 : -0.7, 0.9);
    g.add(a);
    return a;
  });
  g.add(new T.PointLight(0xb01050, 2.2, 16));
  return g;
}
function chaseClearEvents() {
  eventTimer = -1; eventType = null; flick = 0;
  ents.forEach(e => scene.remove(e.g)); ents.length = 0;
  if (screech) { scene.remove(screech.g); screech = null; }
}
function chaseStart(zone) {
  chaseStop();
  chaseClearEvents();
  Object.assign(CH, { zone, on: true, z: zone * RL - 6, grace: 2.2, cd: 0, hits: 0, beat: 0, lastZ: P.z, warnT: 0 });
  CH.g = chaseBuildShadow();
  CH.g.position.set(0, 1.6, CH.z);
  scene.add(CH.g);
  codexSee('chaser');
  Snd.scare();
  SBX.banner('🏃 추격전! 앞으로 달려요!<br><small style="font-size:15px">가구는 돌아가고, 노란 들보는 🙈 웅크려서 통과!</small>', 3200);
}
function chaseStop() {
  CH.on = false;
  if (CH.g) { scene.remove(CH.g); freeObject(CH.g); CH.g = null; }
  if (UI.chase) UI.chase.style.display = 'none';
}
function chaseEscape() {
  const clean = CH.hits === 0, zone = CH.zone;
  CH.done[zone] = 1;
  chaseStop();
  S.chaseEsc++;
  if (clean) S.chaseClean++;
  const reward = Math.round((DOORS_DATA.chase.reward + zone) * (clean ? 2 : 1));
  gainGold(reward);
  Snd.win(); emitFlash('#fde047');
  SBX.banner('🎉 추격을 따돌렸어요!<br><small style="font-size:15px">' + (clean ? '한 번도 안 잡혔어요 · 보상 2배' : '잘 도망쳤어요') + '</small>', 2600);
  checkAch(); persist();
}
ENTER_HOOKS.push(function (i) {
  if (MN) return;
  if (CH.on && i >= CH.zone + DOORS_DATA.chase.len) chaseEscape();
  const zone = chaseZoneOf(i);
  if (zone === i && !CH.done[zone]) chaseStart(zone);
});
START_HOOKS.push(function () { chaseStop(); CH.done = {}; });
function chaseObstacleTick(dt) {
  const R = rooms[P.cur];
  if (!R || !R.obs) return;
  CH.warnT -= dt;
  R.obs.forEach(o => {
    if (o.t === 'swing' || o.t === 'drop') return chaseMoverTick(o, dt);
    if (o.t === 'beam') {
      // 서 있으면 들보에 막혀요. 어느 쪽에서 왔는지에 따라 되돌려요
      if (P.crouch || Math.abs(P.z - o.z) >= 0.6) return;
      P.z = CH.lastZ <= o.z ? o.z - 0.6 : o.z + 0.6;
      if (CH.warnT <= 0) { CH.warnT = 1.6; SBX.toast('🙈 웅크리면 들보 밑으로 지나가요!', '#fde047'); Snd.warn(); }
    } else if (Math.hypot(P.x - o.x, P.z - o.z) < o.r) {
      if (o.t === 'slime') { P.slowT = Math.max(P.slowT, 0.3); return; }
      o.tick -= dt;
      if (o.tick <= 0) { o.tick = 0.6; P.killedBy = 'fire'; hurt(7, '🔥 불길에 쓰러졌어요!'); }
    } else o.tick = 0;
  });
}
UPDATE_HOOKS.push(function (dt) {
  if (MN || P.dead) return;
  chaseObstacleTick(dt);
  CH.lastZ = P.z;
  if (!CH.on) return;
  const C = DOORS_DATA.chase;
  const gap = P.z - CH.z;
  CH.beat -= dt;
  CH.arms.forEach((a, k) => { a.rotation.y = Math.sin(performance.now() / 140 + k * 1.7) * 0.35; });
  CH.g.position.set(P.x * 0.6, 1.6 + Math.sin(performance.now() / 200) * 0.15, CH.z);
  if (CH.grace > 0) { CH.grace -= dt; return; }
  CH.z += (C.speed * diff().spd + (gap > 15 ? 1.4 : 0)) * dt;
  CH.cd -= dt;
  if (CH.beat <= 0) { CH.beat = Math.max(0.25, Math.min(0.8, gap / 18)); Snd.tone(62, 0.09, 'sawtooth', gap < 6 ? 0.11 : 0.06); }
  if (gap < 1.7 && CH.cd <= 0) {
    CH.cd = 1.2; CH.hits++;
    CH.z = P.z - 9;
    P.killedBy = 'chaser';
    hurt(C.catchDmg, '🌘 그림자 추격자에게 붙잡혔어요!');
  }
});
const _reviveDeep = revive;
revive = function () {
  _reviveDeep();
  if (!MN && CH.on) { CH.z = P.z - 12; CH.grace = 2; CH.lastZ = P.z; }
};
// 추격 중에는 웅크려 걷기가 조금 빨라지고, 그림자가 가까우면 화면이 흔들려요
const _speedMulDeep = speedMul;
speedMul = function () { return _speedMulDeep() * (CH.on && P.crouch ? 1.5 : 1); };
const _camFxDeep = camFx;
camFx = function () {
  const v = _camFxDeep();
  if (CH.on && !P.dead && !UI.cur && P.z - CH.z < 6) {
    v.x += (Math.random() - 0.5) * 0.05;
    v.y += (Math.random() - 0.5) * 0.05;
  }
  return v;
};

/* ============================================================
   💓 숨기: 심장 박동을 맞춰 진정하고, 너무 오래 숨으면 Hide가 쫓아내요
   ============================================================ */
const HB = { el: null, phase: 0, tapped: false, calm: 0, idle: 0, threat: false, warned: false };
function hbBuild() {
  const box = UI.hide;
  box.innerHTML = '';
  box.style.flexDirection = 'column';
  box.style.gap = '6px';
  box.style.opacity = '0.95';
  box.style.background = 'radial-gradient(ellipse at center,#1a0b14 0%,#000 75%)';
  const title = el('div', { style: 'font-size:18px;text-align:center' });
  const stage = el('div', { style: 'position:relative;width:156px;height:156px' });
  const target = el('div', { style: 'position:absolute;left:38px;top:38px;width:80px;height:80px;border-radius:50%;border:5px dashed #86efac;box-sizing:border-box' });
  const ring = el('div', { style: 'position:absolute;left:38px;top:38px;width:80px;height:80px;border-radius:50%;border:4px solid #f472b6;box-sizing:border-box;will-change:transform' });
  const heart = el('div', { style: 'position:absolute;left:38px;top:58px;width:80px;text-align:center;font-size:32px' }, '💓');
  stage.append(target, ring, heart);
  const msg = el('div', { style: 'font-size:14px;min-height:20px;text-align:center;padding:0 10px' });
  const meter = el('div', { style: 'font-size:16px;letter-spacing:3px' });
  const row = el('div', { style: 'display:flex;gap:10px;margin-top:4px' });
  const beat = el('button', { className: 'btn g', id: 'hbBeat', style: 'min-width:130px;height:54px;font-size:17px;touch-action:manipulation' }, '💓 진정하기');
  const out = el('button', { className: 'btn r', id: 'hbOut', style: 'min-width:110px;height:54px;font-size:17px;touch-action:manipulation' }, '🚪 나가기');
  const look = el('button', { className: 'btn o', id: 'hbLook', style: 'min-width:110px;height:54px;font-size:17px;display:none;touch-action:manipulation' }, '🙈 쳐다보기');
  beat.addEventListener('pointerdown', e => { e.stopPropagation(); hbTap(); });
  out.onclick = () => { SBX.in.a1 = true; };
  look.addEventListener('pointerdown', e => { e.stopPropagation(); P.lookT = 1; });
  row.append(beat, out, look);
  box.append(title, stage, msg, meter, row);
  HB.el = { title, ring, msg, meter, look };
}
function hbMeter() {
  const max = DOORS_DATA.hide.calmMax;
  HB.el.meter.textContent = '💗'.repeat(HB.calm) + '🤍'.repeat(max - HB.calm);
}
function hbSay(t, color) { HB.el.msg.textContent = t; HB.el.msg.style.color = color || '#e2e8f0'; }
function showHideUI(label) {
  if (!HB.el) hbBuild();
  Object.assign(HB, { phase: 0, tapped: false, calm: 0, idle: 0, threat: false, warned: false });
  HB.el.title.textContent = label;
  HB.el.look.style.display = 'none';
  hbMeter();
  hbSay('분홍 고리가 초록 점선에 겹칠 때 눌러요');
  UI.hide.style.display = 'flex';
}
function hbScale() { return 1.9 - 1.5 * HB.phase; }
function hbTap() {
  if (!P.hide || HB.tapped) return;
  HB.tapped = true;
  const s = hbScale(), H = DOORS_DATA.hide;
  if (Math.abs(s - 1) <= 0.22) {
    HB.calm = Math.min(H.calmMax, HB.calm + 1);
    hbSay(HB.calm >= H.calmNeed ? '😌 마음이 차분해요 (위협을 넘기면 보너스)' : '좋아요, 그 박자예요!', '#86efac');
    Snd.tone(520 + HB.calm * 40, 0.1, 'sine', 0.06);
  } else {
    HB.calm = Math.max(0, HB.calm - 1);
    hbSay(s > 1 ? '조금 빨랐어요' : '조금 늦었어요', '#fca5a5');
  }
  hbMeter();
}
function leaveHide() {
  const h = P.hide;
  if (!h) return;
  P.hide = null;
  P.x = h.x - h.side * 1.7; P.z = h.z;
  UI.hide.style.display = 'none';
}
addEventListener('keydown', e => { if (e.code === 'KeyR' && !e.repeat && P.hide && !UI.cur) hbTap(); });
UPDATE_HOOKS.push(function (dt) {
  if (!P.hide || P.dead || MN || !HB.el) return;
  const H = DOORS_DATA.hide;
  const threat = eventTimer > 0 || ents.length > 0 || !!screech || P.haltT > 0;
  HB.phase += dt / (threat ? 0.85 : 1.15);
  if (HB.phase >= 1) {
    HB.phase -= 1; HB.tapped = false;
    Snd.tone(58, 0.1, 'sine', threat ? 0.11 : 0.06);
  }
  HB.el.ring.style.transform = 'scale(' + hbScale().toFixed(3) + ')';
  const lookShow = screech ? 'inline-block' : 'none';
  if (HB.el.look.style.display !== lookShow) HB.el.look.style.display = lookShow;
  if (threat) {
    HB.threat = true; HB.idle = 0; HB.warned = false;
    return;
  }
  if (HB.threat) {
    HB.threat = false;
    if (HB.calm >= H.calmNeed && !P.mods.practice) {
      S.calmBonus++;
      gainGold(10 + Math.floor(P.cur / 2));
      hbSay('😮‍💨 침착하게 넘겼어요! 보너스 골드', '#fde047');
      HB.calm = 0; hbMeter(); checkAch(); persist();
    } else hbSay('지나갔어요. 이제 나가도 돼요', '#86efac');
  }
  if (P.mods.practice) return;
  HB.idle += dt;
  const limit = H.pushAt + (HB.calm >= H.calmNeed ? H.calmExtra : 0);
  if (!HB.warned && HB.idle >= H.warnAt) {
    HB.warned = true;
    hbSay('🫣 …옆에 누가 있어요. 얼른 나가요!', '#f87171');
    Snd.creak();
  }
  if (HB.idle >= limit) {
    leaveHide();
    codexSee('hide');
    S.hidePush++; P.killedBy = 'hide';
    Snd.scare(); persist();
    SBX.banner('🫣 Hide가 밀어냈어요!<br><small style="font-size:15px">위협이 없을 땐 오래 숨지 마세요</small>', 2400);
    hurt(H.pushDmg, '🫣 Hide에게 밀려나 쓰러졌어요!');
  }
});

/* ============================================================
   ⭐ 구간 성적표: 방 10개마다 별 (통과 · 무피해 · 제한 시간)
   ============================================================ */
const SEC = { t: 0, dmg: 0, hp: 100, on: false, card: null, cardT: 0 };
function secReset() { SEC.t = 0; SEC.dmg = 0; SEC.hp = P.hp; }
START_HOOKS.push(function () {
  SEC.on = !P.mods.practice && !P.mods.endless;
  secReset();
  if (SEC.card) SEC.card.style.display = 'none';
});
function secGold(k) { return 15 + k * 6; }
function secStars() { return DOORS_DATA.sector.names.reduce((a, _, k) => a + Math.min(3, S.sec[k] | 0), 0); }
function finishSector(k) {
  if (!SEC.on || k < 0 || k >= DOORS_DATA.sector.names.length) return;
  const par = DOORS_DATA.sector.par[k];
  const clean = SEC.dmg < 1, fast = SEC.t <= par;
  const stars = 1 + (clean ? 1 : 0) + (fast ? 1 : 0);
  const best = Math.min(3, S.sec[k] | 0);
  let gold = 0;
  if (stars > best) {
    gold = (stars - best) * secGold(k);
    S.sec[k] = stars;
    S.gold += gold; S.totalGold += gold;
  }
  checkAch(); persist(); refreshHud();
  secCard('<b>' + DOORS_DATA.sector.names[k] + ' 통과</b> <span style="font-size:20px">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</span><br>' +
    (clean ? '✅' : '✖️') + ' 무피해 · ' + (fast ? '✅' : '✖️') + ' ' + fmtTime(SEC.t) + ' / ' + fmtTime(par) + (gold ? ' · 💰 +' + gold : ''));
  secReset();
}
function secCard(html) {
  if (!SEC.card) {
    SEC.card = el('div', { id: 'secCard', className: 'chip', style: 'left:50%;bottom:92px;transform:translateX(-50%);text-align:center;font-size:12px;line-height:1.6;white-space:nowrap;border-color:#fde047;display:none;z-index:9' });
    document.getElementById('hud').appendChild(SEC.card);
  }
  SEC.card.innerHTML = html;
  SEC.card.style.display = 'block';
  SEC.cardT = 4.5;
}
UPDATE_HOOKS.push(function (dt) {
  if (SEC.cardT > 0) { SEC.cardT -= dt; if (SEC.cardT <= 0 && SEC.card) SEC.card.style.display = 'none'; }
  if (!SEC.on || !deepRun()) return;
  SEC.t += dt;
  if (P.hp < SEC.hp) SEC.dmg += SEC.hp - P.hp;
  SEC.hp = P.hp;
});
ENTER_HOOKS.push(function (i) { if (!MN && i > 0 && i % 10 === 0) finishSector(i / 10 - 1); });
const _onWinDeep = onWin;
onWin = function () {
  if (P.hp < SEC.hp) SEC.dmg += SEC.hp - P.hp;
  finishSector(9);
  return _onWinDeep.apply(this, arguments);
};
PANEL_EXT.sectors = function () {
  UI.cur = 'sectors'; UI.panel.style.display = 'flex';
  const D = DOORS_DATA.sector;
  let h = head('⭐ 구간 기록 <small style="opacity:.7">' + secStars() + ' / ' + D.names.length * 3 + '</small>');
  h += '<div style="font-size:12px;opacity:.8;margin-bottom:6px">일반 도전에서 방 10개를 지날 때마다 평가해요. 별 = 통과 · 무피해 · 제한 시간. 새로 딴 별만 골드를 줘요.</div>';
  h += D.names.map((n, k) => {
    const st = Math.min(3, S.sec[k] | 0);
    return wshRow('<b>' + (k * 10 + 1) + '~' + (k * 10 + 10) + ' · ' + n + '</b><br><small style="opacity:.75">제한 ' + fmtTime(D.par[k]) + ' · 별 하나당 💰 ' + secGold(k) + '</small>',
      '<span style="font-size:18px">' + '⭐'.repeat(st) + '☆'.repeat(3 - st) + '</span>', st === 3);
  }).join('');
  h += '<div style="font-size:12px;line-height:1.8;margin-top:8px;opacity:.85">✅ 가짜 문 정답 ' + S.dupeOk + '번 · 물림 ' + S.dupeBit + '번<br>🏃 추격 탈출 ' + S.chaseEsc + '번 (무피해 ' + S.chaseClean + '번)<br>' +
    '💓 침착 보너스 ' + S.calmBonus + '번 · 🫣 Hide에게 밀림 ' + S.hidePush + '번<br>🔀 끝까지 간 갈림길 ' + S.routeDone + '번</div>';
  UI.box.innerHTML = h; bindX();
};
HUB_ITEMS.push(['sectors', '⭐', '구간 기록', () => false]);

/* ============================================================
   🔀 갈림길: 정해진 방에서 다음 구간의 규칙을 골라요
   ============================================================ */
const RT = { id: '', left: 0, asked: {}, options: [] };
function routeDef() { return RT.id ? DOORS_DATA.routes.list[RT.id] : null; }
START_HOOKS.push(function () { RT.id = ''; RT.left = 0; RT.asked = {}; drawRouteChip(); });
function drawRouteChip() {
  if (!UI.route) {
    UI.route = el('div', { className: 'chip', id: 'routeChip', style: 'left:10px;top:240px;display:none;font-size:12px' });
    document.getElementById('hud').appendChild(UI.route);
  }
  const d = routeDef();
  UI.route.style.display = d && !P.dead ? 'block' : 'none';
  if (d) UI.route.textContent = d.e + ' ' + d.n + ' · ' + (RT.left ? RT.left + '방 남음' : '마지막 방');
}
function offerRoute(i) {
  const ids = Object.keys(DOORS_DATA.routes.list);
  RT.options = [];
  while (RT.options.length < 3 && ids.length) RT.options.push(ids.splice(Math.floor(Math.random() * ids.length), 1)[0]);
  PANEL_EXT.route(i);
}
PANEL_EXT.route = function () {
  UI.cur = 'route'; UI.panel.style.display = 'flex';
  let h = '<div style="text-align:center"><h3 style="margin:0 0 4px">🔀 갈림길</h3><div style="font-size:12px;opacity:.8;margin-bottom:8px">다음 ' + DOORS_DATA.routes.len + '개 방에 적용돼요. 길을 하나 골라요.</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + RT.options.map(id => {
    const d = DOORS_DATA.routes.list[id];
    return '<button class="btn" data-route="' + id + '" style="padding:10px 6px;background:#1e2a55;border:2px solid #ffffff33;font-size:14px;line-height:1.5"><span style="font-size:28px">' + d.e + '</span><br>' + d.n +
      '<br><small style="color:#86efac">＋ ' + d.good + '</small><br><small style="color:#fca5a5">－ ' + d.bad + '</small></button>';
  }).join('') + '</div></div>';
  UI.box.innerHTML = h;
  wshClick('data-route', pickRoute);
};
function pickRoute(id) {
  if (!DOORS_DATA.routes.list[id]) return;
  RT.id = id; RT.left = DOORS_DATA.routes.len;
  S.routeUse[id] = (S.routeUse[id] | 0) + 1;
  persist();
  closePanel();
  drawRouteChip();
  Snd.door();
  SBX.banner(routeDef().e + ' ' + routeDef().n + '(으)로 들어가요', 1800);
}
function routeRoom(i) {
  const R = rooms[i];
  if (!R) return;
  if (RT.id === 'dark') R.lampMul = Math.min(R.lampMul === undefined ? 1 : R.lampMul, 0.3);
  else if (RT.id === 'nurse') { P.hp = Math.min(P.maxHp, P.hp + 8); refreshHud(); }
  else if (RT.id === 'treasure') {
    const N = rooms[i + 1];
    if (N && !N.chase && !N.dupe && !N.special && !N.extraChest && !bossKind(N.i)) {
      addChest(N, N.g, (x0, x1, za, zb) => N.boxes.push({ x0, x1, z0: za, z1: zb }));
      N.extraChest = true;
      rebuildLists();
    }
  }
}
function finishRoute() {
  const d = routeDef();
  RT.id = '';
  S.routeDone++;
  if (d.end) { gainGold(d.end); SBX.banner(d.e + ' ' + d.n + ' 통과!<br><small style="font-size:15px">갈림길 보너스를 받았어요</small>', 2200); }
  else SBX.toast(d.e + ' ' + d.n + ' 통과!', '#a7f3d0');
  checkAch(); persist();
}
ENTER_HOOKS.push(function (i) {
  if (MN || P.mods.practice) return;
  if (RT.id) {
    if (RT.left > 0) { RT.left--; routeRoom(i); }
    else finishRoute();
  }
  const at = DOORS_DATA.routes.at;
  if (at.indexOf(i) >= 0 && !RT.asked[i] && !P.dead) { RT.asked[i] = 1; offerRoute(i); }
  drawRouteChip();
});
const _goldMulDeep = goldMul;
goldMul = function () { const d = routeDef(); return _goldMulDeep() * (d ? d.gold : 1); };
const _startEventDeep = startEvent;
startEvent = function () {
  const R = rooms[P.cur];
  if (CH.on || chaseZoneOf(P.cur) >= 0 || (R && (R.dupe || R.special))) return;
  if (RT.id === 'quiet' && Math.random() < 0.5) return;
  _startEventDeep();
  // 소란스러운 홀: 조용히 지나갈 뻔하면 한 번 더 굴려요
  if (RT.id === 'loud' && eventTimer <= 0 && !ents.length && !screech && !THR.length) _startEventDeep();
};

/* ============================================================
   🎯 지금 할 일: 화면 위에 목표와 방향을 한 줄로 보여줘요
   ============================================================ */
let guideTick = 0, guideLast = '';
function guideText() {
  const R = rooms[P.cur];
  if (!R) return null;
  const rushLike = (eventTimer > 0 && (eventType === 'rush' || eventType === 'ambush' || eventType === 'haste')) || ents.some(e => e.type !== 'seek');
  if (rushLike) {
    const spot = P.mods.noHide ? null : nearestOf(['closet', 'bed']);
    return { bad: true, t: spot ? '⚠️ 숨어요! ' + arrowTo(spot.o.x, spot.o.z) + ' 숨을 곳 ' + spot.d.toFixed(0) + 'm' : '⚠️ 근처에 숨을 곳이 없어요! 앞 방으로!' };
  }
  if (P.haltT > 0) return { bad: true, t: '⛔ 멈춰요! 손을 떼세요' };
  if (R.special) return specialGuide(R);
  if (screech) return { bad: true, t: '👀 지금 🙈 버튼!' };
  if (CH.on) return { bad: P.z - CH.z < 6, t: '🏃 앞으로! 그림자 ' + Math.max(0, P.z - CH.z).toFixed(0) + 'm 뒤 ' + arrowTo(R.gx, R.z1) };
  if (ents.length) return { bad: true, t: '👁️ 쫓아와요! 멈추지 말고 ' + arrowTo(R.gx, R.z1) };
  if (R.dupe && !R.dupeOk) return { t: '🚪 지금 ' + (P.cur + 1) + '번 방 · 다음 번호 문에서 🖐️' };
  if (bossKind(P.cur) === 'figure' && !R.open) return { t: (P.key ? '🔓 살금살금 문으로 ' : '🔑 웅크리고 열쇠 찾기 ') + arrowTo(R.gx, R.z1) };
  if (R.locked && !R.open) {
    const key = P.key ? null : R.inter.find(o => o.type === 'key' && !o.used);
    if (key) return { t: '🔑 열쇠 찾기 ' + arrowTo(key.x, key.z) + ' ' + Math.hypot(key.x - P.x, key.z - P.z).toFixed(0) + 'm' };
    return { t: (P.key ? '🔓 문으로 ' : '🔒 문을 여는 방법 찾기 ') + arrowTo(R.gx, R.z1) };
  }
  if (P.z > R.z1 - 0.5) return { t: '🚪 앞으로 계속 ⬆️' };
  return { t: '🚪 ' + (P.cur + 2) + '번 문 ' + arrowTo(R.gx, R.z1) + ' ' + Math.max(0, R.z1 - P.z).toFixed(0) + 'm' };
}
function drawGuide() {
  if (!UI.guide) {
    UI.guide = el('div', { className: 'chip', id: 'guideChip', style: 'left:50%;top:46px;transform:translateX(-50%);white-space:nowrap;font-size:13px;display:none' });
    document.getElementById('hud').appendChild(UI.guide);
  }
  const g = !P.dead && !P.hide && !MN && !UI.cur && !P.mods.practice && S.set.guide !== false ? guideText() : null;
  const key = g ? (g.bad ? '!' : '') + g.t : '';
  if (key === guideLast) return;
  guideLast = key;
  UI.guide.style.display = g ? 'block' : 'none';
  if (!g) return;
  UI.guide.textContent = g.t;
  UI.guide.style.background = g.bad ? '#991b1be8' : '#0f172ac0';
  UI.guide.style.borderColor = g.bad ? '#fca5a5' : '#ffffff2a';
}
const _updateLightsDeep = updateLights;
updateLights = function (dt) {
  _updateLightsDeep(dt);
  guideTick += dt;
  if (guideTick >= 0.15) { guideTick = 0; drawGuide(); stackLeft(); drawChaseBar(); drawNoiseBar(); }
};
function drawChaseBar() {
  if (!CH.on || P.dead || UI.cur) { if (UI.chase) UI.chase.style.display = 'none'; return; }
  if (!UI.chase) {
    UI.chase = el('div', { id: 'chaseBar', style: 'position:absolute;left:50%;top:82px;transform:translateX(-50%);z-index:6;width:200px;height:12px;border-radius:8px;background:#000a;border:2px solid #fca5a5;overflow:hidden;pointer-events:none' }, '<div style="height:100%;background:linear-gradient(90deg,#7f1d1d,#f43f5e)"></div>');
    document.getElementById('hud').appendChild(UI.chase);
  }
  UI.chase.style.display = 'block';
  UI.chase.firstChild.style.width = Math.max(4, Math.min(100, 100 - (P.z - CH.z - 1.7) * 7)) + '%';
}
// 왼쪽 안내 칩들을 한 줄로 차곡차곡 (서로 겹치거나 조이스틱을 가리지 않게)
function stackLeft() {
  if (!UI.left) {
    UI.left = el('div', { id: 'leftStack' });
    document.getElementById('hud').appendChild(UI.left);
    if (qChip) { qChip.style.pointerEvents = 'auto'; }
  }
  [UI.key, UI.stat, UI.route, UI.perkChip, reqChip, qChip].forEach(c => {
    if (!c || c.parentNode === UI.left) return;
    UI.left.appendChild(c);
    if (c === qChip) c.style.pointerEvents = 'auto';
  });
}
const _drawQuestChipDeep = drawQuestChip;
drawQuestChip = function () {
  _drawQuestChipDeep();
  if (qChip && innerHeight < 520 && QST.list.length) qChip.textContent = '📋 임무 ' + QST.list.filter(q => q.done).length + ' / ' + QST.list.length;
};
const _renderSetDeep = renderSet;
renderSet = function () {
  _renderSetDeep();
  const row = el('div', { style: 'margin:10px 0;display:flex;justify-content:space-between;align-items:center' }, '<span>🎯 지금 할 일 안내</span><input type="checkbox" id="sGuide">');
  const hr = UI.box.querySelector('hr');
  UI.box.insertBefore(row, hr);
  const c = row.querySelector('input');
  c.checked = S.set.guide !== false;
  c.onchange = () => { S.set.guide = c.checked; persist(); };
};

/* ============================================================
   로비 정리 · 화면 손질
   ============================================================ */
const deepStyle = document.createElement('style');
deepStyle.textContent =
  '#leftStack{position:absolute;left:10px;top:128px;z-index:5;display:flex;flex-direction:column;align-items:flex-start;gap:4px;pointer-events:none}' +
  '#leftStack>*{position:static!important;margin:0!important}' +
  '.panel>div.lobbyBox{width:min(96vw,760px);max-height:96vh;padding:12px 14px}' +
  '.lbCols{display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center}' +
  '.lbCols .btn{margin:0;min-height:44px;padding:6px 4px;font-size:13px}' +
  '.lbRow{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px}' +
  '.lbRow.four{grid-template-columns:repeat(4,1fr)}.lbRow.five{grid-template-columns:repeat(5,1fr)}' +
  '#toast{top:auto;bottom:150px}' +
  '.lbSec{font-size:12px;font-weight:900;opacity:.75;text-align:left;margin:2px 0 4px}' +
  '.lbNote{font-size:11px;opacity:.72;margin:0 0 6px}' +
  '@media (max-width:620px){.lbCols{grid-template-columns:1fr}}' +
  '@media (max-height:520px){#leftStack{top:124px;gap:3px}#leftStack>*{font-size:11px!important;padding:2px 8px!important;line-height:1.35!important}}';
document.head.appendChild(deepStyle);
let lobbyModsOpen = false;
function lobbyGoal() {
  if (!S.runs) return '처음이라면 🎓 연습부터 해 보세요';
  if (!S.wins) {
    const next = [10, 15, 25, 37, 50, 75, 100].find(n => n > S.best) || 100;
    return '다음 목표: 방 ' + next + (next === 15 ? ' (첫 추격전!)' : next === 25 || next === 50 || next === 75 ? ' (보스)' : '');
  }
  return '다음 목표: 구간 별 ' + secStars() + ' / ' + DOORS_DATA.sector.names.length * 3;
}
function arrangeLobby() {
  const box = UI.box, main = box.firstElementChild;
  if (!main || !document.getElementById('bGo')) return;
  const q = s => box.querySelector(s), all = s => Array.from(box.querySelectorAll(s));
  const div = (cls, kids, html) => { const d = el('div', { className: cls }, html); (kids || []).forEach(k => { if (k) d.appendChild(k); }); return d; };
  const head_ = div('', [], '<div style="display:flex;align-items:baseline;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:8px"><span style="font-size:22px;font-weight:900">🚪 100개의 문</span>' +
    '<span style="font-size:12px;opacity:.8">' + curTitle() + ' · 최고 방 ' + S.best + ' · 💰 ' + SBX.fmt(S.gold) + '</span><span style="font-size:12px;color:#fde047">' + lobbyGoal() + '</span></div>');
  const go = q('#bGo');
  go.style.cssText = 'width:100%;font-size:19px;min-height:50px;margin-bottom:6px';
  const modsOn = Object.keys(RUN.mods).filter(k => RUN.mods[k] && MODS[k]).length;
  const modBtn = el('button', { className: 'btn', id: 'bMods', style: 'width:100%;background:#334155' }, '⚔️ 도전 과제 ' + (modsOn ? modsOn + '개 켜짐' : '(골드 더 받기)') + ' · 💰 ×' + previewMul() + ' ' + (lobbyModsOpen ? '▲' : '▼'));
  const mods = div('lbRow', all('[data-mod]'));
  mods.style.cssText = 'margin-top:6px;display:' + (lobbyModsOpen ? 'grid' : 'none');
  modBtn.onclick = () => { lobbyModsOpen = !lobbyModsOpen; mods.style.display = lobbyModsOpen ? 'grid' : 'none'; modBtn.textContent = modBtn.textContent.slice(0, -1) + (lobbyModsOpen ? '▲' : '▼'); };
  const left = div('', [
    div('lbRow', all('[data-mode]')),
    div('lbRow four', all('[data-diff]')),
    div('lbNote', [], MODES[RUN.mode].desc + ' · ' + diff().desc),
    go, modBtn, mods
  ]);
  const rename = (id, text) => { const b = q('#' + id); if (b) b.textContent = text; return b; };
  const extra = n => q('[data-extra="' + n + '"]');
  const sectorBtn = el('button', { className: 'btn', id: 'bSec' }, '⭐ 구간 기록');
  sectorBtn.onclick = () => { PANEL_EXT.sectors(); const x = document.getElementById('pX'); if (x) x.onclick = showLobby; };
  const play = [extra('night'), extra('snapbook'), extra('fix'), rename('bMine', '⛏️ 갱도 원정'), rename('bDy', '📅 도전'), rename('bPr', '🎓 연습'), rename('bWsh', '🔨 공방')];
  const info = [q('#bSh'), q('#bCx'), q('#bSt'), sectorBtn, q('#bTi'), q('#bTo'), rename('bRl', '🏺 유물'), rename('bJr', '🧭 일지'), q('#bHp'), q('#bSe')];
  rename('bSh', '🛒 상점'); sectorBtn.textContent = '⭐ 별';
  play.concat(info).forEach(b => { if (b) { b.classList.remove('o', 'g'); b.style.cssText = 'font-size:12px'; } });
  play.slice(0, 4).forEach(b => { if (b) b.classList.add('o'); });
  const right = div('', [
    div('lbSec', [], '🎲 다른 놀이'), div('lbRow four', play.filter(Boolean)),
    div('lbSec', [], '🎒 내 호텔'), div('lbRow five', info.filter(Boolean))
  ]);
  const tip = div('lbNote', [], '💡 ' + pick(TIPS));
  tip.style.cssText = 'text-align:center;margin:8px 0 0';
  box.innerHTML = '';
  box.append(head_, div('lbCols', [left, right]), tip);
}
const _showLobbyDeep = showLobby;
showLobby = function () {
  chaseStop();
  // 연습장에서 나오면 일반 도전 설정으로 되돌려요
  if (!MODES[RUN.mode]) { RUN.mode = 'normal'; P.mods = {}; P.dead = true; }
  _showLobbyDeep();
  if (UI.cur === 'lobby') arrangeLobby();
};
// 연습 중에 '포기'를 누르면 로비로 나가요 (예전에는 연습장을 끝내야만 나올 수 있었어요)
const _dieDeep = die;
die = function (msg) {
  if (P.mods && P.mods.practice && String(msg).indexOf('🏳️') === 0) { clearEntities(); closePanel(); P.dead = true; showLobby(); return; }
  _dieDeep(msg);
};
// 다른 창으로 바꾸면 맨 위부터 보여주고, 창이 열릴 때 큰 안내 글씨는 치워요
let panelWatch = null, panelKey = null;
const _applySettingsDeep = applySettings;
applySettings = function () {
  _applySettingsDeep();
  if (panelWatch || !UI.panel) return;
  panelWatch = new MutationObserver(() => {
    if (UI.panel.style.display !== 'flex') { panelKey = null; return; }
    if (UI.cur === panelKey) return;
    panelKey = UI.cur;
    const bn = $('banner'); if (bn) bn.style.opacity = 0;
    UI.box.scrollTop = 0;
    UI.box.classList.toggle('lobbyBox', UI.cur === 'lobby');
  });
  panelWatch.observe(UI.box, { childList: true });
  panelWatch.observe(UI.panel, { attributes: true, attributeFilter: ['style'] });
};

/* ============================================================
   도감 · 업적 · 칭호 · 도움말
   ============================================================ */
Object.assign(ENT_INFO, {
  dupe:   { e: '🚪', n: 'Dupe',       since: 7,  desc: '가짜 문을 만들어 번호를 속여요. 잘못 열면 물어요.', tip: '지금 방 번호보다 1 큰 문을 여세요.' },
  chaser: { e: '🌘', n: '그림자 추격자', since: 15, desc: '방 세 개를 쫓아오는 커다란 그림자. 잡히면 크게 다쳐요.', tip: '멈추지 말고, 들보 앞에서는 웅크려요.' },
  hide:   { e: '🫣', n: 'Hide',       since: 2,  desc: '위협이 없는데 오래 숨어 있으면 밖으로 밀어내요.', tip: '지나가면 바로 나오세요.' }
});
Object.assign(DEATH_HINTS, {
  dupe: '문 위의 번호를 읽어요. 지금 방 번호에 1을 더한 문이 진짜예요.',
  chaser: '장애물이 보이면 미리 빈틈 쪽으로 움직여요. 노란 들보는 🙈로 통과해요.',
  hide: '위협이 지나갔으면 바로 🚪 나가기를 누르세요.'
});
Object.assign(KILLER_NAMES, { dupe: '🚪 Dupe', chaser: '🌘 그림자 추격자', hide: '🫣 Hide' });
ACH.push(
  { id: 'dupe1', t: '가짜 문 속임수 간파', test: s => (s.dupeOk | 0) >= 1, r: 60 },
  { id: 'dupe20', t: '진짜 문 20번 찾기', test: s => (s.dupeOk | 0) >= 20, r: 500 },
  { id: 'chase1', t: '첫 추격전 탈출', test: s => (s.chaseEsc | 0) >= 1, r: 150 },
  { id: 'chaseC', t: '추격전 무피해 5번', test: s => (s.chaseClean | 0) >= 5, r: 600 },
  { id: 'calm10', t: '숨어서 침착 보너스 10번', test: s => (s.calmBonus | 0) >= 10, r: 250 },
  { id: 'star15', t: '구간 별 15개', test: s => Object.values(s.sec || {}).reduce((a, b) => a + (b | 0), 0) >= 15, r: 400 },
  { id: 'star30', t: '구간 별 30개 모두', test: s => Object.values(s.sec || {}).reduce((a, b) => a + (b | 0), 0) >= 30, r: 2000 },
  { id: 'route5', t: '갈림길 5번 끝까지', test: s => (s.routeDone | 0) >= 5, r: 300 }
);
D_TITLES.push(
  { n: '문 감별사', cond: '진짜 문 20번 찾기', test: s => (s.dupeOk | 0) >= 20 },
  { n: '바람보다 빠른', cond: '추격전 10번 탈출', test: s => (s.chaseEsc | 0) >= 10 },
  { n: '별 수집가', cond: '구간 별 30개', test: s => Object.values(s.sec || {}).reduce((a, b) => a + (b | 0), 0) >= 30 }
);
HELP_PAGES.push({ t: '🏃 가짜 문 · 추격전 · 갈림길', b: '• 문이 <b>세 개</b>면 지금 방 번호 다음 번호를 골라 🖐️<br>• <b>추격전</b>(15·37·67·85번 방부터): 가구를 돌아가고 노란 들보는 🙈<br>• 숨으면 <b>심장 박동</b>에 맞춰 눌러 진정해요. 오래 숨으면 Hide!<br>• <b>갈림길</b>(21·46·71번 방): 위험한 길일수록 골드↑<br>• 방 10개마다 <b>⭐ 구간 평가</b>(무피해·시간)' });
HELP_PAGES.push({ t: '⚡ 특별한 방', b: '• <b>번개 타일</b>: 처음에 보이는 초록 길을 외워서 건너요<br>• <b>잠든 거인</b>: 🙈 웅크리고, 삐걱 마루를 피하고, 소음이 차면 멈춰요<br>• 추격전의 통나무는 지나간 쪽으로, 빨간 원은 샹들리에가 떨어질 자리!<br>• 결과 화면의 <b>📋 되돌아보기</b>에서 다음 판 작전을 확인해요' });
DOOR_NEWS.unshift(
  { t: '🚪 가짜 문과 추격전', b: '문 번호를 잘 보고, 그림자에게 쫓길 땐 장애물을 피해 달려요.' },
  { t: '⭐ 구간 성적표 · 🔀 갈림길', b: '방 10개마다 별을 모으고, 갈림길에서 내 길을 골라요.' }
);
/* ============================================================
   🧩 특별한 방: 번개 타일 길 / 잠든 거인
   ============================================================ */
function specialOf(i) {
  const D = DOORS_DATA.special;
  if (P.mods.practice || i < D.first || chaseZoneOf(i) >= 0 || bossKind(i) || isMerchantRoom(i) || roomLocked(i) || puzzleOf(i) || isDupeRoom(i)) return '';
  // 공방 금고·상인 방(9, 10번째)과 유물이 놓이는 방은 그대로 둬요
  if (i <= 9 || DOORS_DATA.routes.at.indexOf(i) >= 0 || roomHash(i, 200) % 100 < 10 || roomHash(i, 970) % 100 >= D.chance) return '';
  return D.types[roomHash(i, 971) % D.types.length];
}
function buildSpecialRoom(R, g, B) {
  if (R.special === 'tiles') buildTiles(R, g);
  else buildSleeper(R, g, B);
}
// 시작 줄부터 끝 줄까지 이어지는 안전한 칸을 방 번호로 정해요 (같은 방은 항상 같은 길)
function tilePath(i) {
  const D = DOORS_DATA.tiles, safe = {};
  let col = roomHash(i, 972) % D.cols;
  for (let r = 0; r < D.rows; r++) {
    safe[r + ':' + col] = true;
    if (r === D.rows - 1) break;
    const next = Math.max(0, Math.min(D.cols - 1, col + (roomHash(i, 973 + r) % 3) - 1 + (roomHash(i, 989 + r) % 2 ? 1 : -1)));
    for (let c = Math.min(col, next); c <= Math.max(col, next); c++) safe[r + ':' + c] = true;
    col = next;
  }
  return safe;
}
function tileMats() {
  return {
    off: mat(0x2b3150), show: mat(0x2dd4bf, { emissive: 0x0f766e }), step: mat(0x60a5fa, { emissive: 0x1d4ed8 }),
    zap: mat(0xfacc15, { emissive: 0xca8a04 }), goal: mat(0x22c55e, { emissive: 0x15803d })
  };
}
function buildTiles(R, g) {
  const D = DOORS_DATA.tiles, M = tileMats(), w = RW / D.cols;
  const T_ = { safe: tilePath(R.i), list: [], show: 0, fails: 0, done: false, zapT: 0, start: R.z0 + D.z0, end: R.z0 + D.z0 + D.rows * D.depth };
  for (let r = 0; r < D.rows; r++) for (let c = 0; c < D.cols; c++) {
    const x = -RW / 2 + w * (c + 0.5), z = T_.start + D.depth * (r + 0.5);
    T_.list.push({ key: r + ':' + c, m: bx(g, M.off, x, 0.07, z, w - 0.16, 0.08, D.depth - 0.16), stepped: false, c, r });
  }
  bx(g, mat(0xfde047, { emissive: 0x665500 }), 0, 0.08, T_.start - 0.2, RW, 0.05, 0.14);
  bx(g, M.goal, 0, 0.08, T_.end + 0.2, RW, 0.05, 0.14);
  [-1, 1].forEach(s => [0, 1, 2].forEach(k => addSconce(g, s, T_.start + 1 + k * 5, 0x60c0ff)));
  const pl = plate('⚡', 1, 0.5, '#1e293b', '#fde047');
  pl.position.set(-4.5, 3, R.z1 - 0.3); pl.rotation.y = Math.PI; g.add(pl);
  R.tiles = T_;
}
function paintTiles(R) {
  const t = R.tiles, M = tileMats(), show = t.show > 0 || t.fails >= 3;
  t.list.forEach(o => {
    const safe = t.safe[o.key];
    const m = t.done && safe ? M.goal : o.stepped ? M.step : show && safe ? M.show : M.off;
    if (o.m.material !== m) o.m.material = m;
  });
}
function tileAt(R) {
  const D = DOORS_DATA.tiles, t = R.tiles;
  if (P.z < t.start || P.z >= t.end) return null;
  const c = Math.max(0, Math.min(D.cols - 1, Math.floor((P.x + RW / 2) / (RW / D.cols))));
  const r = Math.min(D.rows - 1, Math.floor((P.z - t.start) / D.depth));
  return t.list[r * D.cols + c];
}
function tilesTick(R, dt) {
  const D = DOORS_DATA.tiles, t = R.tiles;
  if (t.show > 0) { t.show -= dt; if (t.show <= 0) SBX.toast('이제 기억한 길로 건너요!', '#7dd3fc'); }
  if (t.zapT > 0) { t.zapT -= dt; if (t.zapT > 0) return; t.list.forEach(o => { o.stepped = false; }); }
  if (!t.done && P.z >= t.end) tilesClear(R);
  const o = t.done ? null : tileAt(R);
  if (o && t.safe[o.key]) {
    if (!o.stepped) { o.stepped = true; Snd.tone(420 + o.r * 70, 0.08, 'sine', 0.06); }
  } else if (o) {
    t.fails++; t.zapT = 0.7;
    o.m.material = tileMats().zap;
    P.z = t.start - 1; P.killedBy = 'tiles';
    t.show = 2.2;
    emitFlash('#facc15');
    Snd.tone(1400, 0.2, 'sawtooth', 0.1, -1100);
    SBX.toast(t.fails >= 3 ? '💡 길을 계속 켜 둘게요. 따라가세요!' : '⚡ 찌릿! 길이 잠깐 다시 보여요', '#fde047');
    hurt(D.zap, '⚡ 번개 타일에 쓰러졌어요!');
    return;
  }
  paintTiles(R);
}
function tilesClear(R) {
  const D = DOORS_DATA.tiles, t = R.tiles;
  t.done = true;
  const perfect = t.fails === 0;
  S.tilesOk++;
  if (perfect) S.tilesPerfect++;
  gainGold((D.reward + R.i) * (perfect ? 2 : 1));
  if (perfect && Math.random() < D.itemChance) {
    const id = pick(D.items);
    addItem(id);
    SBX.toast('🎁 완벽 통과 선물: ' + ITEMS[id].e + ' ' + ITEMS[id].n, '#7dd3fc');
  }
  Snd.win();
  SBX.banner(perfect ? '✨ 한 번에 통과! 보상 2배' : '✅ 타일 길 통과!', 1800);
  checkAch(); persist();
}
function buildSleeper(R, g, B) {
  const D = DOORS_DATA.sleeper;
  const L = D.layouts[roomHash(R.i, 995) % D.layouts.length];
  const x = L.side * 4.4, z = R.z0 + 13;
  const skin = mat(0x6b5b8a), dark = mat(0x3d3354);
  const body = new T.Group();
  const belly = new T.Mesh(new T.SphereGeometry(1.8, 14, 10), skin);
  belly.scale.set(1, 0.8, 1.5); belly.position.y = 1.1; body.add(belly);
  const head = new T.Mesh(new T.SphereGeometry(0.95, 12, 10), skin);
  head.position.set(-L.side * 0.5, 0.95, -2.9); body.add(head);
  const eyes = [-0.34, 0.34].map(dx => bx(body, dark, -L.side * 1.28, 1.15, -2.9 + dx, 0.14, 0.09, 0.34));
  [-1.4, 1.2].forEach(dz => bx(body, dark, -L.side * 1.5, 0.35, dz, 1.3, 0.6, 0.6));
  [-0.45, 0.45].forEach(dx => bx(body, dark, -L.side * 0.5 + dx, 1.85, -2.9, 0.22, 0.5, 0.22));
  body.position.set(x, 0, z);
  g.add(body);
  B(x - 1.8, x + 1.8, z - 3.6, z + 2.6);
  const zzz = plate('Zzz', 1.4, 0.7, '#312e81', '#e0e7ff');
  zzz.position.set(x - L.side * 1.2, 3.1, z - 2.6); zzz.rotation.y = Math.PI; g.add(zzz);
  const boards = L.boards.map(([bxp, bz]) => {
    bx(g, mat(0x8a6234), bxp, 0.06, R.z0 + bz, 1.9, 0.07, 1.1);
    [-0.28, 0.28].forEach(d => bx(g, mat(0x2a1a0a), bxp, 0.1, R.z0 + bz + d, 1.9, 0.02, 0.07));
    return { x: bxp, z: R.z0 + bz, on: false };
  });
  addChest(R, g, B);
  R.sleeper = { x, z, body, belly, zzz, eyes, boards, noise: 0, woke: 0, awakeT: 0, t: 0, done: false };
}
function sleeperWake(R) {
  const D = DOORS_DATA.sleeper, s = R.sleeper;
  s.woke++; s.awakeT = 2.2; s.noise = 0;
  s.eyes.forEach(e => { e.material = mat(0xff3030, { emissive: 0xdd0000 }); e.scale.y = 0.3; });
  s.zzz.visible = false;
  Snd.tone(75, 0.9, 'sawtooth', 0.16, -30);
  emitFlash('#7f1d1d');
  SBX.banner('😡 거인이 깼어요!<br><small style="font-size:15px">조용히 다시 지나가요. 🙈 웅크리기!</small>', 2200);
  P.z = R.z0 + 2; P.x = 0; P.killedBy = 'sleeper';
  hurt(D.bite, '😡 잠에서 깬 거인에게 혼났어요!');
}
function sleeperTick(R, dt) {
  const D = DOORS_DATA.sleeper, s = R.sleeper;
  s.t += dt;
  s.belly.scale.y = 0.8 + Math.sin(s.t * (s.awakeT > 0 ? 9 : 1.6)) * 0.07;
  if (s.awakeT > 0) {
    s.awakeT -= dt;
    if (s.awakeT <= 0) {
      s.eyes.forEach(e => { e.material = mat(0x3d3354); e.scale.y = 0.09; });
      s.zzz.visible = true;
    }
    return;
  }
  const mv = SBX.move(), moving = mv.mag > 0.1;
  const near = Math.hypot(P.x - s.x, P.z - s.z) < D.radius;
  let add = 0;
  if (moving && near) add += (P.crouch ? D.sneak : D.walk) * (quietMul() * 0.5 + 0.5) * dt;
  s.boards.forEach(b => {
    const on = Math.abs(P.x - b.x) < 0.95 && Math.abs(P.z - b.z) < 0.55;
    if (on && !b.on) {
      add += P.crouch ? D.boardSneak : D.board;
      Snd.creak();
    }
    b.on = on;
  });
  if (!moving) add -= D.calm * dt;
  else if (P.crouch) add -= D.calm * 0.25 * dt;
  s.noise = Math.max(0, Math.min(D.wake, s.noise + add));
  if (s.noise >= D.wake) sleeperWake(R);
}
function sleeperClear(R) {
  const D = DOORS_DATA.sleeper, s = R.sleeper;
  if (s.done) return;
  s.done = true;
  if (s.woke) return;
  S.sneakOk++;
  gainGold(D.reward + R.i);
  SBX.banner('🤫 거인을 안 깨우고 지나왔어요!', 1800);
  checkAch(); persist();
}
function specialGuide(R) {
  if (R.special === 'tiles' && !R.tiles.done && P.z < R.tiles.end) {
    return { t: R.tiles.show > 0 ? '👀 초록 길을 외워요! ' + Math.ceil(R.tiles.show) : '⚡ 안전한 타일만 밟고 건너요' };
  }
  if (R.special === 'sleeper' && !R.sleeper.done) return { bad: R.sleeper.noise > 70, t: R.sleeper.awakeT > 0 ? '🤫 거인이 다시 잠들 때까지 기다려요' : '🤫 🙈 웅크려서 살금살금 · 마룻바닥 조심' };
  return { t: '🚪 ' + (P.cur + 2) + '번 문 ' + arrowTo(R.gx, R.z1) };
}
function drawNoiseBar() {
  const R = rooms[P.cur], s = R && R.sleeper;
  if (!s || s.done || P.dead || UI.cur) { if (UI.noise) UI.noise.style.display = 'none'; return; }
  if (!UI.noise) {
    UI.noise = el('div', { id: 'noiseBar', className: 'chip', style: 'left:50%;top:80px;transform:translateX(-50%);width:220px;font-size:11px;text-align:center' }, '🔊 소음<div style="height:10px;background:#0008;border-radius:6px;overflow:hidden"><div style="height:100%;width:0%"></div></div>');
    document.getElementById('hud').appendChild(UI.noise);
  }
  UI.noise.style.display = 'block';
  const bar = UI.noise.lastChild.firstChild, pct = Math.round(s.noise / DOORS_DATA.sleeper.wake * 100);
  bar.style.width = pct + '%';
  bar.style.background = pct > 70 ? '#ef4444' : pct > 40 ? '#f59e0b' : '#22c55e';
}
ENTER_HOOKS.push(function (i) {
  if (MN) return;
  const prev = rooms[i - 1];
  if (prev && prev.sleeper) sleeperClear(prev);
  const R = rooms[i];
  if (!R || !R.special) return;
  chaseClearEvents();
  codexSee(R.special);
  if (R.tiles && !R.tiles.done) {
    R.tiles.show = DOORS_DATA.tiles.showFor;
    paintTiles(R);
    SBX.banner('⚡ 번개 타일 길<br><small style="font-size:15px">초록빛 길을 외웠다가 그대로 건너요</small>', 2600);
  } else if (R.sleeper) {
    SBX.banner('💤 쉿… 거인이 자고 있어요<br><small style="font-size:15px">🙈 웅크려 걷고, 삐걱대는 마루를 피해요</small>', 2800);
  }
});
UPDATE_HOOKS.push(function (dt) {
  if (MN || P.dead) return;
  const R = rooms[P.cur];
  if (!R) return;
  if (R.tiles) tilesTick(R, dt);
  else if (R.sleeper) sleeperTick(R, dt);
});

/* ============================================================
   📋 판 되돌아보기: 어디서 무엇에게 다쳤는지와 다음 판 조언
   ============================================================ */
const RECAP = { hits: [], base: {}, last: null };
const RECAP_EXTRA = { tiles: '⚡ 번개 타일', sleeper: '😡 잠든 거인', chaser: '🌘 추격전', fire: '🔥 불길', halt: '⛔ Halt', poison: '☠️ 독', other: '❔ 그 밖에' };
const RECAP_STATS = [['dupeOk', '🚪 진짜 문 찾기'], ['chaseEsc', '🏃 추격 탈출'], ['calmBonus', '💓 침착 보너스'], ['tilesOk', '⚡ 타일 길 통과'], ['sneakOk', '🤫 거인 몰래 통과'], ['puzzles', '🧩 퍼즐 해결'], ['routeDone', '🔀 갈림길 완주']];
function recapSource(msg) {
  const key = deathKey(String(msg || ''));
  if (ENT_INFO[key]) return key;
  return RECAP_EXTRA[P.killedBy] ? P.killedBy : 'other';
}
function recapName(k) { return ENT_INFO[k] ? ENT_INFO[k].e + ' ' + ENT_INFO[k].n : RECAP_EXTRA[k] || RECAP_EXTRA.other; }
const _hurtRecap = hurt;
hurt = function (n, msg, lethalType) {
  const before = P.hp, src = recapSource(msg), room = P.cur;
  _hurtRecap(n, msg, lethalType);
  const lost = Math.round(before - P.hp);
  if (lost > 0 && !MN) RECAP.hits.push({ src, room: room + 1, n: lost });
  if (RECAP.hits.length > 60) RECAP.hits.shift();
};
START_HOOKS.push(function () {
  RECAP.hits = []; RECAP.base = {};
  RECAP_STATS.forEach(([k]) => { RECAP.base[k] = S[k] | 0; });
});
function recapData() {
  const by = {};
  RECAP.hits.forEach(h => {
    const o = by[h.src] || (by[h.src] = { n: 0, dmg: 0, rooms: [] });
    o.n++; o.dmg += h.n;
    if (o.rooms.indexOf(h.room) < 0) o.rooms.push(h.room);
  });
  const list = Object.keys(by).map(k => Object.assign({ k }, by[k])).sort((a, b) => b.dmg - a.dmg);
  const did = RECAP_STATS.map(([k, n]) => ({ n, v: (S[k] | 0) - (RECAP.base[k] | 0) })).filter(x => x.v > 0);
  return { list, did };
}
PANEL_EXT.recap = function () {
  UI.cur = 'recap'; UI.panel.style.display = 'flex';
  const d = recapData(), total = d.list.reduce((a, x) => a + x.dmg, 0);
  let h = head('📋 이번 판 되돌아보기');
  h += '<div class="lbSec">💔 다친 기록 (모두 ' + total + ')</div>';
  if (!d.list.length) h += '<div style="font-size:13px;margin-bottom:8px">한 번도 안 다쳤어요. 대단해요!</div>';
  h += d.list.slice(0, 5).map(x => wshRow('<b>' + recapName(x.k) + '</b> · ' + x.n + '번<br><small style="opacity:.75">방 ' + x.rooms.slice(-6).join(', ') + '</small>' +
    '<div style="height:6px;background:#0006;border-radius:4px;margin-top:4px;width:200px"><div style="height:100%;border-radius:4px;background:#f43f5e;width:' + Math.round(x.dmg / total * 100) + '%"></div></div>', '<b>-' + x.dmg + '</b>')).join('');
  if (d.list.length) {
    const top = d.list[0].k;
    h += '<div style="margin:8px 0;padding:8px 10px;border-radius:10px;background:#f59e0b22;font-size:13px;line-height:1.6">💡 다음 판 작전: ' + (DEATH_HINTS[top] || (ENT_INFO[top] || {}).tip || DEATH_HINTS.generic) + '</div>';
  }
  if (d.did.length) h += '<div class="lbSec">🌟 잘한 일</div>' + d.did.map(x => '<div style="display:flex;justify-content:space-between;font-size:13px;line-height:1.8"><span>' + x.n + '</span><b>' + x.v + '번</b></div>').join('');
  UI.box.innerHTML = h; bindX();
  const back = document.getElementById('pX');
  if (back && RECAP.last) back.onclick = () => showResult.apply(null, RECAP.last);
};
const _showResultDeep = showResult;
showResult = function (win, msg, info) {
  _showResultDeep(win, msg, info);
  RECAP.last = [win, msg, info];
  if (UI.chase) UI.chase.style.display = 'none';
  if (MN || P.mods.practice) return;
  const b = el('button', { className: 'btn', id: 'bRecap', style: 'width:100%;margin-top:8px;background:#334155' }, '📋 왜 그랬는지 되돌아보기');
  b.onclick = () => PANEL_EXT.recap();
  UI.box.firstElementChild.appendChild(b);
};

Object.assign(ENT_INFO, {
  tiles:   { e: '⚡', n: '번개 타일', since: 9, desc: '바닥 대부분에 전기가 흘러요. 처음에 잠깐 안전한 길이 보여요.', tip: '길을 외워서 건너요. 세 번 틀리면 길이 계속 보여요.' },
  sleeper: { e: '💤', n: '잠든 거인',  since: 9, desc: '방 한쪽에서 코를 골아요. 시끄러우면 벌떡 일어나요.', tip: '웅크려 걷고 마루를 피하고, 소음이 차면 잠깐 멈춰요.' }
});
Object.assign(DEATH_HINTS, {
  tiles: '타일 방에 들어가면 걷기 전에 초록 길부터 끝까지 눈으로 따라가요.',
  sleeper: '소음 막대가 노란색이 되면 멈춰서 줄어들기를 기다려요.'
});
Object.assign(KILLER_NAMES, { tiles: '⚡ 번개 타일', sleeper: '😡 잠든 거인' });
ACH.push(
  { id: 'tile5', t: '타일 길 5번 완벽 통과', test: s => (s.tilesPerfect | 0) >= 5, r: 250 },
  { id: 'sneak5', t: '거인을 5번 몰래 지나가기', test: s => (s.sneakOk | 0) >= 5, r: 250 }
);
{const _ib=onWin;onWin=function(){const r=_ib.apply(this,arguments);try{window.SBXIB&&SBXIB.fire('e')}catch(e){}return r}}
/* ===== 📺 광고 보상 (FloxLand 소개 영상) ===== */
if (window.SBXAD) { const adR = () => 120 + Math.floor((S.best || 0) * 4); SBXAD.mount({ game: 'doors', ib:{gain:m=>{const r=Math.round(adR()*m);S.gold+=r;S.totalGold=(S.totalGold||0)+r;persist();return '🪙 +'+r},lose:m=>{const r=Math.min(S.gold,Math.round(adR()*m));S.gold-=r;persist();return r?'🪙 -'+r:''}}, text: () => '🪙 골드 ' + adR(), give: () => { const r = adR(); S.gold += r; S.totalGold = (S.totalGold || 0) + r; persist(); return '🪙 골드 ' + r + '!'; } }); }

