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
const DEFAULT_SET = {
  sound: true, music: true, sens: 1, hints: true,
  quality: 2, camDist: 9, fov: 65, shake: true, minimap: true, bigText: false, btnScale: 1, contrast: false
};
const DEFAULT_SAVE = {
  coins: 0, wins: 0, rounds: 0, kills: 0, heroKills: 0, deaths: 0, xp: 0,
  ownK: [0], ownG: [0], ownT: [0], knife: 0, gun: 0, trail: 0,
  ownH: [0], hat: 0, ownA: [0], aura: 0, ownP: [0], pet: 0,
  ownE: [0, 1, 2, 3], emotes: [0, 1, 2, 3, -1, -1], ownTi: [0], title: 0,
  perks: {}, perkPts: 0,
  season: { xp: 0, claimed: {} },
  daily: { last: '', streak: 0 },
  history: [],
  mapStats: {}, modeStats: {},
  roleStats: { mu: { r: 0, w: 0 }, sh: { r: 0, w: 0 }, in: { r: 0, w: 0 } },
  streak: 0, bestStreak: 0, totalCoins: 0, stabs: 0, shots: 0, throwHits: 0,
  playSec: 0, rolled: {},
  mastery: {}, skill: 'dash', tutDone: 0, codex: { claimed: {} }, chal: null, newsSeen: 0, recent: [],
  quests: [], questDay: '', ach: {}, set: Object.assign({}, DEFAULT_SET), best: { coins: 0, kills: 0 }
};
let S = JSON.parse(JSON.stringify(DEFAULT_SAVE));
function mergeSave(save) {
  if (!save || typeof save !== 'object') return;
  S = Object.assign(S, save);
  S.set = Object.assign({}, DEFAULT_SET, save.set || {});
  S.best = Object.assign({ coins: 0, kills: 0 }, save.best || {});
  S.season = Object.assign({ xp: 0, claimed: {} }, save.season || {});
  S.daily = Object.assign({ last: '', streak: 0 }, save.daily || {});
  S.roleStats = Object.assign({ mu: { r: 0, w: 0 }, sh: { r: 0, w: 0 }, in: { r: 0, w: 0 } }, save.roleStats || {});
  ['ownK', 'ownG', 'ownT', 'ownH', 'ownA', 'ownP', 'ownTi'].forEach(k => { if (!Array.isArray(S[k]) || !S[k].length) S[k] = [0]; });
  if (!Array.isArray(S.ownE) || !S.ownE.length) S.ownE = [0, 1, 2, 3];
  if (!Array.isArray(S.emotes) || S.emotes.length !== 6) S.emotes = [0, 1, 2, 3, -1, -1];
  if (!Array.isArray(S.history)) S.history = [];
  if (!S.perks || typeof S.perks !== 'object') S.perks = {};
  if (!S.mapStats || typeof S.mapStats !== 'object') S.mapStats = {};
  if (!S.modeStats || typeof S.modeStats !== 'object') S.modeStats = {};
  if (!S.rolled || typeof S.rolled !== 'object') S.rolled = {};
  if (!S.mastery || typeof S.mastery !== 'object') S.mastery = {};
  if (typeof S.skill !== 'string') S.skill = 'dash';
  if (!S.codex || typeof S.codex !== 'object') S.codex = {};
  if (!S.codex.claimed || typeof S.codex.claimed !== 'object') S.codex.claimed = {};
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
  if (typeof challengeAdd === 'function') challengeAdd(kind, n);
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
   카탈로그: 희귀도 / 칼 / 총 / 흔적 / 모자 / 오라 / 펫 / 이모트 / 칭호
   (01_config.js 의 기본 목록 뒤에 이어 붙입니다)
   ============================================================ */
const RARITY = {
  c: { n: '일반', col: '#cbd5e1' },
  r: { n: '희귀', col: '#60a5fa' },
  e: { n: '영웅', col: '#c084fc' },
  l: { n: '전설', col: '#fbbf24' },
  m: { n: '신화', col: '#fb7185' }
};
function rarityOf(item) { return RARITY[item.r || 'c']; }

// 기존 기본 목록에 희귀도 / 효과를 덧붙인다
['c', 'c', 'r', 'r', 'e', 'e', 'e', 'l', 'm', 'm'].forEach((r, i) => { KNIVES[i].r = r; KNIVES[i].fx = null; });
KNIVES[2].fx = 'gold'; KNIVES[6].fx = 'flame'; KNIVES[7].fx = 'ice'; KNIVES[8].fx = 'rainbow'; KNIVES[9].fx = 'void';
['c', 'r', 'e', 'l', 'm'].forEach((r, i) => { GUNS[i].r = r; });
['c', 'c', 'r', 'e', 'l'].forEach((r, i) => { TRAILS[i].r = r; });

// ---------- 칼 (30종 추가) ----------
KNIVES.push(
  { n: '나무 칼', c: 0xa16207, p: 40, r: 'c' },
  { n: '녹슨 칼', c: 0x92400e, p: 50, r: 'c' },
  { n: '주방 칼', c: 0xe2e8f0, p: 90, r: 'c' },
  { n: '분홍 칼', c: 0xf9a8d4, p: 120, r: 'c' },
  { n: '민트 칼', c: 0x5eead4, p: 160, r: 'c' },
  { n: '하늘 칼', c: 0x7dd3fc, p: 220, r: 'r' },
  { n: '번개 칼', c: 0xfde047, p: 500, r: 'r', fx: 'spark' },
  { n: '독 칼', c: 0x84cc16, p: 650, r: 'r', fx: 'slime' },
  { n: '사탕 칼', c: 0xfb7185, p: 700, r: 'r', fx: 'heart' },
  { n: '해적 칼', c: 0xd97706, p: 900, r: 'r' },
  { n: '닌자 쿠나이', c: 0x1f2937, p: 1400, r: 'e', fx: 'smoke' },
  { n: '사무라이 검', c: 0xf1f5f9, p: 1800, r: 'e', fx: 'spark' },
  { n: '수정 단검', c: 0xa5f3fc, p: 2200, r: 'e', fx: 'ice' },
  { n: '네온 칼날', c: 0x22d3ee, p: 2600, r: 'e', fx: 'spark' },
  { n: '용암 칼', c: 0xea580c, p: 3200, r: 'e', fx: 'flame' },
  { n: '별빛 칼', c: 0xfef08a, p: 3600, r: 'e', fx: 'star' },
  { n: '유령 칼', c: 0xc7d2fe, p: 4200, r: 'e', fx: 'void' },
  { n: '로봇 칼', c: 0x94a3b8, p: 4800, r: 'e', fx: 'spark' },
  { n: '번식 칼 (슬라임)', c: 0x4ade80, p: 5200, r: 'e', fx: 'slime' },
  { n: '마법 지팡이 칼', c: 0xd946ef, p: 6500, r: 'l', fx: 'star' },
  { n: '태양의 칼', c: 0xfacc15, p: 8000, r: 'l', fx: 'flame' },
  { n: '달빛 칼', c: 0xe0e7ff, p: 8000, r: 'l', fx: 'star' },
  { n: '용의 발톱', c: 0xdc2626, p: 9500, r: 'l', fx: 'flame' },
  { n: '서리 여왕의 칼', c: 0x93c5fd, p: 9500, r: 'l', fx: 'ice' },
  { n: '심해의 삼지창', c: 0x0e7490, p: 11000, r: 'l', fx: 'slime' },
  { n: '은하 칼', c: 0x6366f1, p: 15000, r: 'm', fx: 'star' },
  { n: '블랙홀 칼', c: 0x111827, p: 18000, r: 'm', fx: 'void' },
  { n: '오로라 칼', c: 0x34d399, p: 20000, r: 'm', fx: 'rainbow' },
  { n: '시간의 칼', c: 0xfbbf24, p: 25000, r: 'm', fx: 'gold' },
  { n: '신의 검', c: 0xffffff, p: 40000, r: 'm', fx: 'rainbow' }
);

// ---------- 총 (15종 추가) ----------
GUNS.push(
  { n: '물총', c: 0x38bdf8, p: 80, r: 'c' },
  { n: '장난감 총', c: 0xf472b6, p: 120, r: 'c' },
  { n: '빨간 권총', c: 0xef4444, p: 250, r: 'c' },
  { n: '녹색 권총', c: 0x22c55e, p: 400, r: 'r' },
  { n: '카우보이 리볼버', c: 0xb45309, p: 800, r: 'r' },
  { n: '해적 권총', c: 0x78350f, p: 1200, r: 'r' },
  { n: '스팀펑크 건', c: 0xd4a373, p: 2400, r: 'e' },
  { n: '우주 블래스터', c: 0xa78bfa, p: 3000, r: 'e' },
  { n: '얼음 총', c: 0xbae6fd, p: 3600, r: 'e' },
  { n: '불꽃 총', c: 0xf97316, p: 3600, r: 'e' },
  { n: '크리스탈 건', c: 0x67e8f9, p: 6000, r: 'l' },
  { n: '황금 리볼버', c: 0xfacc15, p: 8500, r: 'l' },
  { n: '플라즈마 건', c: 0xe879f9, p: 12000, r: 'm' },
  { n: '무지개 건', c: 0xfb7185, p: 16000, r: 'm' },
  { n: '창조주의 총', c: 0xffffff, p: 30000, r: 'm' }
);

// ---------- 흔적 (14종 추가) ----------
TRAILS.push(
  { n: '노란 별', c: 0xfde047, p: 700, r: 'c' },
  { n: '초록 독', c: 0x65a30d, p: 900, r: 'c' },
  { n: '분홍 벚꽃', c: 0xfbcfe8, p: 1200, r: 'r' },
  { n: '보라 마법', c: 0xa855f7, p: 1600, r: 'r' },
  { n: '푸른 물방울', c: 0x38bdf8, p: 1800, r: 'r' },
  { n: '금빛 가루', c: 0xfacc15, p: 3000, r: 'e' },
  { n: '그림자', c: 0x1e1b4b, p: 3400, r: 'e' },
  { n: '민트 오로라', c: 0x6ee7b7, p: 3800, r: 'e' },
  { n: '불타는 혜성', c: 0xfb923c, p: 4500, r: 'e' },
  { n: '얼음 결정', c: 0xe0f2fe, p: 5000, r: 'e' },
  { n: '피의 비', c: 0xb91c1c, p: 7000, r: 'l' },
  { n: '은하수', c: 0x818cf8, p: 9000, r: 'l' },
  { n: '번개 폭풍', c: 0x93c5fd, p: 12000, r: 'm' },
  { n: '무지개 꼬리', c: 0xf472b6, p: 15000, r: 'm' }
);

// ---------- 모자 (머리 위 장식) — 파츠는 builders에서 만든다 ----------
// parts: [도형, 크기[], 위치[], 색]  도형: box | cyl | cone | sph
const HATS = [
  { n: '없음', p: 0, r: 'c', parts: [] },
  { n: '야구 모자', p: 100, r: 'c', parts: [['box', [0.7, 0.18, 0.7], [0, 0.34, 0], 0xef4444], ['box', [0.7, 0.06, 0.4], [0, 0.26, 0.5], 0xb91c1c]] },
  { n: '털모자', p: 120, r: 'c', parts: [['cyl', [0.34, 0.38, 0.3], [0, 0.4, 0], 0x38bdf8], ['sph', [0.12], [0, 0.62, 0], 0xffffff]] },
  { n: '고깔모자', p: 150, r: 'c', parts: [['cone', [0.32, 0.7], [0, 0.65, 0], 0xf472b6], ['sph', [0.08], [0, 1.02, 0], 0xfde047]] },
  { n: '왕관', p: 800, r: 'r', parts: [['cyl', [0.34, 0.34, 0.2], [0, 0.4, 0], 0xfacc15], ['cone', [0.08, 0.2], [-0.22, 0.6, 0], 0xfacc15], ['cone', [0.08, 0.2], [0, 0.62, 0], 0xfacc15], ['cone', [0.08, 0.2], [0.22, 0.6, 0], 0xfacc15]] },
  { n: '마법사 모자', p: 900, r: 'r', parts: [['cyl', [0.5, 0.5, 0.06], [0, 0.32, 0], 0x4c1d95], ['cone', [0.32, 0.9], [0, 0.78, 0], 0x5b21b6]] },
  { n: '해적 모자', p: 1000, r: 'r', parts: [['box', [0.9, 0.16, 0.5], [0, 0.4, 0], 0x1f2937], ['box', [0.16, 0.05, 0.02], [0, 0.4, 0.26], 0xf8fafc]] },
  { n: '요리사 모자', p: 1100, r: 'r', parts: [['cyl', [0.3, 0.3, 0.2], [0, 0.34, 0], 0xf8fafc], ['sph', [0.34], [0, 0.66, 0], 0xf8fafc]] },
  { n: '토끼 귀', p: 1600, r: 'e', parts: [['box', [0.12, 0.6, 0.08], [-0.16, 0.62, 0], 0xf9a8d4], ['box', [0.12, 0.6, 0.08], [0.16, 0.62, 0], 0xf9a8d4]] },
  { n: '고양이 귀', p: 1600, r: 'e', parts: [['cone', [0.14, 0.3], [-0.2, 0.46, 0], 0x1f2937], ['cone', [0.14, 0.3], [0.2, 0.46, 0], 0x1f2937]] },
  { n: '뿔', p: 2400, r: 'e', parts: [['cone', [0.1, 0.45], [-0.2, 0.52, 0], 0xdc2626], ['cone', [0.1, 0.45], [0.2, 0.52, 0], 0xdc2626]] },
  { n: '천사 고리', p: 3200, r: 'e', parts: [['cyl', [0.3, 0.3, 0.04], [0, 0.78, 0], 0xfde047]] },
  { n: '헤드폰', p: 3500, r: 'e', parts: [['box', [0.78, 0.08, 0.1], [0, 0.34, 0], 0x1e293b], ['box', [0.12, 0.3, 0.3], [-0.38, 0, 0], 0xf43f5e], ['box', [0.12, 0.3, 0.3], [0.38, 0, 0], 0xf43f5e]] },
  { n: '우주 헬멧', p: 6000, r: 'l', parts: [['sph', [0.5], [0, 0.05, 0], 0xbae6fd]] },
  { n: '불꽃 머리', p: 7500, r: 'l', parts: [['cone', [0.14, 0.5], [-0.15, 0.55, 0], 0xf97316], ['cone', [0.16, 0.7], [0, 0.65, 0], 0xfacc15], ['cone', [0.14, 0.5], [0.15, 0.55, 0], 0xf97316]] },
  { n: '신의 후광', p: 20000, r: 'm', parts: [['cyl', [0.42, 0.42, 0.05], [0, 0.9, 0], 0xffffff], ['cyl', [0.3, 0.3, 0.05], [0, 0.78, 0], 0xfde047]] }
];

// ---------- 오라 (발밑 고리) ----------
const AURAS = [
  { n: '없음', p: 0, r: 'c', c: null },
  { n: '하얀 고리', p: 200, r: 'c', c: 0xffffff, spin: 1 },
  { n: '빨간 고리', p: 400, r: 'c', c: 0xf87171, spin: 1 },
  { n: '파란 고리', p: 400, r: 'c', c: 0x60a5fa, spin: 1 },
  { n: '초록 고리', p: 400, r: 'c', c: 0x4ade80, spin: 1 },
  { n: '금빛 고리', p: 1500, r: 'r', c: 0xfacc15, spin: 2 },
  { n: '보라 소용돌이', p: 2200, r: 'e', c: 0xa855f7, spin: -3 },
  { n: '불꽃 고리', p: 3000, r: 'e', c: 0xfb923c, spin: 4 },
  { n: '얼음 고리', p: 3000, r: 'e', c: 0xbae6fd, spin: -2 },
  { n: '무지개 고리', p: 9000, r: 'l', c: 'rainbow', spin: 3 },
  { n: '은하 고리', p: 18000, r: 'm', c: 'rainbow', spin: -5 }
];

// ---------- 펫 — 플레이어 뒤를 따라다닌다 ----------
// body: [도형, 크기[], 색]  parts: [도형, 크기[], 위치[], 색]
const PETS = [
  { n: '없음', p: 0, r: 'c', body: null, parts: [] },
  { n: '병아리', p: 200, r: 'c', y: 0.3, body: ['sph', [0.28], 0xfde047], parts: [['cone', [0.07, 0.16], [0, 0, 0.28], 0xf97316, 'x'], ['sph', [0.04], [-0.1, 0.1, 0.22], 0x111827], ['sph', [0.04], [0.1, 0.1, 0.22], 0x111827]] },
  { n: '아기 고양이', p: 400, r: 'c', y: 0.3, body: ['box', [0.4, 0.3, 0.55], 0x9ca3af], parts: [['box', [0.3, 0.28, 0.28], [0, 0.18, 0.3], 0x9ca3af], ['cone', [0.06, 0.14], [-0.1, 0.38, 0.3], 0x9ca3af], ['cone', [0.06, 0.14], [0.1, 0.38, 0.3], 0x9ca3af], ['box', [0.06, 0.06, 0.4], [0, 0.12, -0.45], 0x9ca3af]] },
  { n: '강아지', p: 400, r: 'c', y: 0.32, body: ['box', [0.4, 0.34, 0.6], 0xd6a15f], parts: [['box', [0.32, 0.3, 0.3], [0, 0.2, 0.34], 0xd6a15f], ['box', [0.08, 0.2, 0.1], [-0.2, 0.18, 0.34], 0x78350f], ['box', [0.08, 0.2, 0.1], [0.2, 0.18, 0.34], 0x78350f]] },
  { n: '슬라임', p: 600, r: 'c', y: 0.28, body: ['sph', [0.34], 0x4ade80], parts: [['sph', [0.05], [-0.12, 0.08, 0.28], 0x111827], ['sph', [0.05], [0.12, 0.08, 0.28], 0x111827]] },
  { n: '토끼', p: 900, r: 'r', y: 0.3, body: ['sph', [0.3], 0xf8fafc], parts: [['box', [0.08, 0.34, 0.06], [-0.1, 0.42, 0], 0xf8fafc], ['box', [0.08, 0.34, 0.06], [0.1, 0.42, 0], 0xf8fafc], ['sph', [0.08], [0, -0.05, -0.3], 0xf1f5f9]] },
  { n: '펭귄', p: 1000, r: 'r', y: 0.38, body: ['box', [0.4, 0.55, 0.3], 0x1f2937], parts: [['box', [0.28, 0.4, 0.05], [0, -0.02, 0.17], 0xf8fafc], ['cone', [0.05, 0.12], [0, 0.18, 0.2], 0xf59e0b, 'x']] },
  { n: '유령', p: 1200, r: 'r', y: 0.7, float: 1, body: ['sph', [0.32], 0xe2e8f0], parts: [['sph', [0.05], [-0.1, 0.06, 0.27], 0x0f172a], ['sph', [0.05], [0.1, 0.06, 0.27], 0x0f172a], ['cone', [0.3, 0.3], [0, -0.3, 0], 0xe2e8f0, 'flip']] },
  { n: '아기 용', p: 2500, r: 'e', y: 0.4, body: ['box', [0.4, 0.4, 0.6], 0x22c55e], parts: [['box', [0.3, 0.28, 0.3], [0, 0.18, 0.38], 0x16a34a], ['cone', [0.05, 0.16], [-0.08, 0.38, 0.38], 0xfacc15], ['cone', [0.05, 0.16], [0.08, 0.38, 0.38], 0xfacc15], ['box', [0.5, 0.05, 0.3], [-0.4, 0.2, 0], 0x86efac], ['box', [0.5, 0.05, 0.3], [0.4, 0.2, 0], 0x86efac]] },
  { n: '로봇 드론', p: 3000, r: 'e', y: 1.2, float: 1, body: ['box', [0.4, 0.2, 0.4], 0x64748b], parts: [['sph', [0.08], [0, -0.05, 0.22], 0xef4444], ['box', [0.7, 0.03, 0.08], [0, 0.14, 0], 0x334155], ['box', [0.08, 0.03, 0.7], [0, 0.14, 0], 0x334155]] },
  { n: '아기 여우', p: 3200, r: 'e', y: 0.32, body: ['box', [0.36, 0.3, 0.6], 0xf97316], parts: [['box', [0.28, 0.26, 0.28], [0, 0.18, 0.36], 0xf97316], ['cone', [0.07, 0.18], [-0.1, 0.38, 0.36], 0xf97316], ['cone', [0.07, 0.18], [0.1, 0.38, 0.36], 0xf97316], ['box', [0.14, 0.14, 0.4], [0, 0.1, -0.5], 0xf8fafc]] },
  { n: '불꽃 정령', p: 4000, r: 'e', y: 0.9, float: 1, body: ['cone', [0.28, 0.6], 0xf97316], parts: [['cone', [0.16, 0.4], [0, 0.15, 0], 0xfde047]] },
  { n: '얼음 정령', p: 4000, r: 'e', y: 0.9, float: 1, body: ['cone', [0.26, 0.6], 0x7dd3fc], parts: [['sph', [0.1], [0, 0.4, 0], 0xe0f2fe]] },
  { n: '마법 책', p: 5500, r: 'e', y: 1.1, float: 1, body: ['box', [0.5, 0.1, 0.4], 0x7c3aed], parts: [['box', [0.46, 0.06, 0.36], [0, 0.07, 0], 0xf8fafc]] },
  { n: '미니 판다', p: 7000, r: 'l', y: 0.35, body: ['sph', [0.34], 0xf8fafc], parts: [['sph', [0.12], [-0.22, 0.28, 0], 0x111827], ['sph', [0.12], [0.22, 0.28, 0], 0x111827], ['sph', [0.07], [-0.1, 0.05, 0.3], 0x111827], ['sph', [0.07], [0.1, 0.05, 0.3], 0x111827]] },
  { n: '황금 오리', p: 8000, r: 'l', y: 0.3, body: ['sph', [0.3], 0xfacc15], parts: [['box', [0.16, 0.06, 0.16], [0, 0.02, 0.34], 0xf97316], ['sph', [0.04], [-0.1, 0.12, 0.24], 0x111827], ['sph', [0.04], [0.1, 0.12, 0.24], 0x111827]] },
  { n: '피닉스', p: 12000, r: 'l', y: 1.3, float: 1, body: ['cone', [0.26, 0.5], 0xef4444], parts: [['box', [0.7, 0.04, 0.3], [-0.45, 0.05, 0], 0xf97316], ['box', [0.7, 0.04, 0.3], [0.45, 0.05, 0], 0xf97316], ['cone', [0.1, 0.4], [0, -0.1, -0.35], 0xfde047]] },
  { n: '작은 별', p: 14000, r: 'm', y: 1.4, float: 1, body: ['sph', [0.26], 0xfde047], parts: [['cone', [0.1, 0.3], [0, 0.32, 0], 0xfde047], ['cone', [0.1, 0.3], [0, -0.32, 0], 0xfde047, 'flip'], ['cone', [0.1, 0.3], [0.32, 0, 0], 0xfde047, 'side'], ['cone', [0.1, 0.3], [-0.32, 0, 0], 0xfde047, 'side']] },
  { n: '미니 블랙홀', p: 22000, r: 'm', y: 1.3, float: 1, body: ['sph', [0.28], 0x020617], parts: [['cyl', [0.5, 0.5, 0.03], [0, 0, 0], 0xa855f7]] }
];

// ---------- 이모트 ----------
const EMOTES = [
  { n: '안녕', e: '👋', p: 0 }, { n: '웃음', e: '😄', p: 0 }, { n: '엄지척', e: '👍', p: 0 }, { n: '살려줘', e: '🙏', p: 0 },
  { n: '쉿', e: '🤫', p: 100 }, { n: '박수', e: '👏', p: 100 }, { n: '당황', e: '😱', p: 150 }, { n: '메롱', e: '😛', p: 150 },
  { n: '화남', e: '😡', p: 200 }, { n: '울음', e: '😭', p: 200 }, { n: '하트', e: '💖', p: 300 }, { n: '불꽃', e: '🔥', p: 300 },
  { n: '해골', e: '💀', p: 400 }, { n: '유령', e: '👻', p: 400 }, { n: '선글라스', e: '😎', p: 500 }, { n: '생각', e: '🤔', p: 500 },
  { n: '번개', e: '⚡', p: 600 }, { n: '왕관', e: '👑', p: 1200 }, { n: '별', e: '⭐', p: 600 }, { n: '돈', e: '🤑', p: 800 },
  { n: '칼', e: '🔪', p: 900 }, { n: '총', e: '🔫', p: 900 }, { n: '악마', e: '😈', p: 1000 }, { n: '천사', e: '😇', p: 1000 }
];

// ---------- 칭호 (조건을 달성하면 자동 해금) ----------
const TITLES = [
  { n: '새내기', cond: '기본', test: s => true },
  { n: '승리자', cond: '5승', test: s => s.wins >= 5 },
  { n: '베테랑', cond: '30라운드', test: s => s.rounds >= 30 },
  { n: '코인 수집가', cond: '누적 코인 500', test: s => s.totalCoins >= 500 },
  { n: '부자', cond: '누적 코인 5,000', test: s => s.totalCoins >= 5000 },
  { n: '추적자', cond: '처치 30', test: s => s.kills >= 30 },
  { n: '학살자', cond: '처치 200', test: s => s.kills >= 200 },
  { n: '정의의 총잡이', cond: '살인자 처치 10', test: s => s.heroKills >= 10 },
  { n: '명사수', cond: '총 발사 맞히기 25', test: s => s.shots >= 25 },
  { n: '칼잡이', cond: '찌르기 50', test: s => s.stabs >= 50 },
  { n: '투척의 달인', cond: '던진 칼 적중 20', test: s => s.throwHits >= 20 },
  { n: '연승왕', cond: '5연승', test: s => s.bestStreak >= 5 },
  { n: '불패', cond: '10연승', test: s => s.bestStreak >= 10 },
  { n: '살인마', cond: '살인자로 20승', test: s => s.roleStats.mu.w >= 20 },
  { n: '보안관', cond: '보안관으로 15승', test: s => s.roleStats.sh.w >= 15 },
  { n: '생존왕', cond: '시민으로 30승', test: s => s.roleStats.in.w >= 30 },
  { n: '고수', cond: '레벨 10', test: s => levelOf(s.xp).lvl >= 10 },
  { n: '전문가', cond: '레벨 20', test: s => levelOf(s.xp).lvl >= 20 },
  { n: '마스터', cond: '레벨 35', test: s => levelOf(s.xp).lvl >= 35 },
  { n: '전설', cond: '레벨 50', test: s => levelOf(s.xp).lvl >= 50 },
  { n: '수집광', cond: '칼 15종 보유', test: s => s.ownK.length >= 15 },
  { n: '펫 친구', cond: '펫 5종 보유', test: s => s.ownP.length >= 5 },
  { n: '패셔니스타', cond: '모자 6종 보유', test: s => s.ownH.length >= 6 },
  { n: '시즌 전사', cond: '시즌 20티어', test: s => s.season.xp >= 20 * 100 },
  { n: '시즌 영웅', cond: '시즌 40티어', test: s => s.season.xp >= 40 * 100 },
  { n: '야행성', cond: '플레이 3시간', test: s => s.playSec >= 3 * 3600 },
  { n: '중독자', cond: '플레이 10시간', test: s => s.playSec >= 10 * 3600 },
  { n: '퀘스트 마니아', cond: '업적 15개', test: s => Object.keys(s.ach).length >= 15 },
  { n: '완벽주의자', cond: '업적 30개', test: s => Object.keys(s.ach).length >= 30 },
  { n: '신화', cond: '신화 아이템 3개 보유', test: s => countMythic(s) >= 3 }
];
function countMythic(s) {
  let n = 0;
  s.ownK.forEach(i => { if (KNIVES[i] && KNIVES[i].r === 'm') n++; });
  s.ownG.forEach(i => { if (GUNS[i] && GUNS[i].r === 'm') n++; });
  s.ownT.forEach(i => { if (TRAILS[i] && TRAILS[i].r === 'm') n++; });
  s.ownH.forEach(i => { if (HATS[i] && HATS[i].r === 'm') n++; });
  s.ownP.forEach(i => { if (PETS[i] && PETS[i].r === 'm') n++; });
  return n;
}
function titleName() { const t = TITLES[S.title]; return t ? t.n : ''; }
function refreshTitles() {
  TITLES.forEach((t, i) => {
    if (!S.ownTi.includes(i) && t.test(S)) {
      S.ownTi.push(i);
      SBX.toast('🎖️ 새 칭호: ' + t.n, '#fde047');
    }
  });
}

/* ============================================================
   진행도: 퍽(능력 강화) / 시즌 패스 / 일일 출석 / 전적 기록
   ============================================================ */

// ---------- 퍽: 코인으로 레벨을 올리는 영구 능력 ----------
const PERK_MAX = 5;
const PERKS = [
  {
    id: 'swift', e: '👟', n: '신속',
    desc: lv => '이동 속도 +' + lv * 3 + '%',
    cost: lv => 300 + lv * 350
  },
  {
    id: 'magnet', e: '🧲', n: '코인 자석',
    desc: lv => '코인 획득 범위 +' + lv * 12 + '%',
    cost: lv => 250 + lv * 300
  },
  {
    id: 'wallet', e: '👛', n: '두둑한 지갑',
    desc: lv => '라운드 보상 +' + lv * 8 + '%',
    cost: lv => 400 + lv * 500
  },
  {
    id: 'sharp', e: '🗡️', n: '날카로운 칼날',
    desc: lv => '찌르기 쿨다운 -' + lv * 5 + '%',
    cost: lv => 350 + lv * 400
  },
  {
    id: 'reload', e: '🔄', n: '빠른 재장전',
    desc: lv => '재장전 시간 -' + lv * 8 + '%',
    cost: lv => 350 + lv * 400
  },
  {
    id: 'guard', e: '🛡️', n: '수호의 기운',
    desc: lv => '라운드 시작 시 방어막 확률 ' + lv * 10 + '%',
    cost: lv => 500 + lv * 600
  },
  {
    id: 'power', e: '🔮', n: '파워업 연장',
    desc: lv => '파워업 지속시간 +' + lv * 10 + '%',
    cost: lv => 300 + lv * 350
  },
  {
    id: 'scholar', e: '📚', n: '학자',
    desc: lv => '경험치 +' + lv * 8 + '%',
    cost: lv => 400 + lv * 450
  },
  {
    id: 'spring', e: '🦘', n: '도약',
    desc: lv => '점프 높이 +' + lv * 6 + '%',
    cost: lv => 200 + lv * 250
  },
  {
    id: 'instinct', e: '👁️', n: '육감',
    desc: lv => '살인자가 ' + (6 + lv * 1.5) + 'm 안이면 경고',
    cost: lv => 450 + lv * 500
  },
  {
    id: 'dasher', e: '💨', n: '질주',
    desc: lv => '대시 쿨다운 -' + lv * 8 + '%',
    cost: lv => 300 + lv * 380
  },
  {
    id: 'lucky', e: '🍀', n: '행운',
    desc: lv => '파워업 출현 +' + lv + '개',
    cost: lv => 500 + lv * 550
  }
];
const PERK_MAP = {};
PERKS.forEach(p => { PERK_MAP[p.id] = p; });

function perkLv(id) { return Math.min(PERK_MAX, S.perks[id] | 0); }
function perkBuy(id) {
  const d = PERK_MAP[id], lv = perkLv(id);
  if (!d || lv >= PERK_MAX) return false;
  const c = d.cost(lv);
  if (S.coins < c) return false;
  S.coins -= c;
  S.perks[id] = lv + 1;
  persist();
  return true;
}
// 레벨 보너스: 레벨업할 때마다 무료 퍽 포인트 1점
function perkFree(id) {
  const d = PERK_MAP[id], lv = perkLv(id);
  if (!d || lv >= PERK_MAX || S.perkPts < 1) return false;
  S.perkPts--;
  S.perks[id] = lv + 1;
  persist();
  return true;
}

// ---------- 시즌 패스: 시즌 XP 100당 1티어, 40티어 ----------
const SEASON_TIERS = 40;
const SEASON_XP = 100;
const SEASON_NAME = '시즌 1 · 한밤의 저택';
function seasonTier() { return Math.min(SEASON_TIERS, Math.floor(S.season.xp / SEASON_XP)); }
function seasonProgress() { return (S.season.xp % SEASON_XP) / SEASON_XP; }
function seasonAdd(n) {
  const before = seasonTier();
  S.season.xp += Math.floor(n);
  const after = seasonTier();
  if (after > before) SBX.toast('🎫 시즌 티어 ' + after + ' 달성!', '#fde047');
}
// 티어별 보상 표 (5의 배수 티어는 아이템, 나머지는 코인)
const SEASON_REWARDS = (function () {
  const list = [];
  const itemTier = {
    5: { kind: 'emote', id: 4 },
    10: { kind: 'hat', id: 2 },
    15: { kind: 'trail', id: 5 },
    20: { kind: 'pet', id: 2 },
    25: { kind: 'aura', id: 5 },
    30: { kind: 'knife', id: 14 },
    35: { kind: 'hat', id: 8 },
    40: { kind: 'knife', id: 24 }
  };
  for (let t = 1; t <= SEASON_TIERS; t++) {
    if (itemTier[t]) list.push(Object.assign({ tier: t }, itemTier[t]));
    else list.push({ tier: t, kind: 'coins', amount: 30 + t * 6 });
  }
  return list;
})();
function rewardLabel(r) {
  if (r.kind === 'coins') return '🪙 ' + r.amount;
  const tbl = { knife: KNIVES, hat: HATS, trail: TRAILS, pet: PETS, aura: AURAS };
  if (r.kind === 'emote') return EMOTES[r.id].e + ' ' + EMOTES[r.id].n;
  const it = tbl[r.kind][r.id];
  return (it ? it.n : '?');
}
function seasonClaim(tier) {
  const r = SEASON_REWARDS[tier - 1];
  if (!r || S.season.claimed[tier] || seasonTier() < tier) return false;
  S.season.claimed[tier] = 1;
  if (r.kind === 'coins') S.coins += r.amount;
  else if (r.kind === 'emote') { if (!S.ownE.includes(r.id)) S.ownE.push(r.id); }
  else {
    const key = { knife: 'ownK', hat: 'ownH', trail: 'ownT', pet: 'ownP', aura: 'ownA' }[r.kind];
    if (!S[key].includes(r.id)) S[key].push(r.id);
  }
  persist();
  return true;
}
function seasonClaimAll() {
  let n = 0;
  for (let t = 1; t <= seasonTier(); t++) if (seasonClaim(t)) n++;
  return n;
}

// ---------- 일일 출석 보상 (7일 주기) ----------
const DAILY_REWARDS = [
  { d: 1, label: '🪙 50', coins: 50 },
  { d: 2, label: '🪙 80', coins: 80 },
  { d: 3, label: '🪙 120', coins: 120 },
  { d: 4, label: '🎫 시즌 XP 150', season: 150 },
  { d: 5, label: '🪙 200', coins: 200 },
  { d: 6, label: '✨ 퍽 포인트 1', perk: 1 },
  { d: 7, label: '🪙 500 + 🎫 300', coins: 500, season: 300 }
];
function dayDiff(a, b) {
  return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 86400000);
}
function dailyAvailable() { return S.daily.last !== today(); }
function dailyClaim() {
  if (!dailyAvailable()) return null;
  if (S.daily.last && dayDiff(S.daily.last, today()) === 1) S.daily.streak = (S.daily.streak % 7) + 1;
  else S.daily.streak = 1;
  S.daily.last = today();
  const r = DAILY_REWARDS[S.daily.streak - 1];
  if (r.coins) S.coins += r.coins;
  if (r.season) seasonAdd(r.season);
  if (r.perk) S.perkPts += r.perk;
  persist();
  return r;
}

// ---------- 전적 기록 ----------
function recordRound(info) {
  // info: {map, mode, role, won, kills, coins, alive, got, xp}
  S.history.unshift({
    t: Date.now(), map: info.map, mode: info.mode, role: info.role,
    won: info.won, kills: info.kills, coins: info.coins, alive: info.alive, got: info.got
  });
  if (S.history.length > 20) S.history.length = 20;
  const ms = S.mapStats[info.map] || (S.mapStats[info.map] = { r: 0, w: 0 });
  ms.r++; if (info.won) ms.w++;
  const md = S.modeStats[info.mode] || (S.modeStats[info.mode] = { r: 0, w: 0 });
  md.r++; if (info.won) md.w++;
  const rs = S.roleStats[info.role] || (S.roleStats[info.role] = { r: 0, w: 0 });
  rs.r++; if (info.won) rs.w++;
  if (info.won) { S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); } else S.streak = 0;
  S.totalCoins += info.coins;
  S.best.kills = Math.max(S.best.kills || 0, info.kills);
}

// ---------- 추가 퀘스트 / 업적 ----------
QUEST_POOL.push(
  { id: 'coin150', t: '코인 150개 모으기', k: 'coins', n: 150, r: 180 },
  { id: 'win5', t: '5번 승리하기', k: 'wins', n: 5, r: 160 },
  { id: 'kill10', t: '10명 처치하기', k: 'kills', n: 10, r: 170 },
  { id: 'round10', t: '10라운드 플레이', k: 'rounds', n: 10, r: 100 },
  { id: 'surv6', t: '시민으로 6번 생존', k: 'survive', n: 6, r: 130 },
  { id: 'hero4', t: '살인자 4번 처치', k: 'hero', n: 4, r: 220 },
  { id: 'power12', t: '파워업 12개 먹기', k: 'power', n: 12, r: 110 },
  { id: 'emote8', t: '이모트 8번 쓰기', k: 'emote', n: 8, r: 50 },
  { id: 'stab6', t: '찌르기 6번 성공', k: 'stab', n: 6, r: 80 },
  { id: 'shot4', t: '총으로 4번 명중', k: 'shot', n: 4, r: 90 },
  { id: 'throw3', t: '던진 칼로 3번 처치', k: 'throw', n: 3, r: 120 },
  { id: 'mode3', t: '특별 모드 3번 플레이', k: 'special', n: 3, r: 90 }
);
ACHIEVEMENTS.push(
  { id: 'a_win100', t: '100승 달성', test: s => s.wins >= 100, r: 800 },
  { id: 'a_kill300', t: '300명 처치', test: s => s.kills >= 300, r: 700 },
  { id: 'a_round200', t: '200라운드 플레이', test: s => s.rounds >= 200, r: 400 },
  { id: 'a_lvl20', t: '레벨 20 도달', test: s => levelOf(s.xp).lvl >= 20, r: 500 },
  { id: 'a_lvl35', t: '레벨 35 도달', test: s => levelOf(s.xp).lvl >= 35, r: 900 },
  { id: 'a_streak5', t: '5연승', test: s => s.bestStreak >= 5, r: 300 },
  { id: 'a_streak10', t: '10연승', test: s => s.bestStreak >= 10, r: 800 },
  { id: 'a_stab100', t: '찌르기 100회', test: s => s.stabs >= 100, r: 300 },
  { id: 'a_shot50', t: '총 명중 50회', test: s => s.shots >= 50, r: 300 },
  { id: 'a_throw30', t: '던진 칼 30회 적중', test: s => s.throwHits >= 30, r: 350 },
  { id: 'a_coins2k', t: '누적 코인 2,000', test: s => s.totalCoins >= 2000, r: 250 },
  { id: 'a_coins20k', t: '누적 코인 20,000', test: s => s.totalCoins >= 20000, r: 1200 },
  { id: 'a_mu10', t: '살인자로 10승', test: s => s.roleStats.mu.w >= 10, r: 300 },
  { id: 'a_sh10', t: '보안관으로 10승', test: s => s.roleStats.sh.w >= 10, r: 300 },
  { id: 'a_in20', t: '시민으로 20승', test: s => s.roleStats.in.w >= 20, r: 300 },
  { id: 'a_perk5', t: '퍽 하나 최대 강화', test: s => PERKS.some(p => (s.perks[p.id] | 0) >= PERK_MAX), r: 400 },
  { id: 'a_perkall', t: '퍽 12종 모두 1 이상', test: s => PERKS.every(p => (s.perks[p.id] | 0) >= 1), r: 600 },
  { id: 'a_knife10', t: '칼 10종 수집', test: s => s.ownK.length >= 10, r: 250 },
  { id: 'a_knife25', t: '칼 25종 수집', test: s => s.ownK.length >= 25, r: 900 },
  { id: 'a_pets3', t: '펫 3종 수집', test: s => s.ownP.length >= 3, r: 250 },
  { id: 'a_hats5', t: '모자 5종 수집', test: s => s.ownH.length >= 5, r: 250 },
  { id: 'a_season20', t: '시즌 20티어', test: s => s.season.xp >= 2000, r: 500 },
  { id: 'a_season40', t: '시즌 40티어', test: s => s.season.xp >= 4000, r: 1500 },
  { id: 'a_daily7', t: '출석 7일 연속', test: s => s.daily.streak >= 7, r: 400 }
);

/* ============================================================
   사운드 확장: 효과음 + 간단한 배경 음악 (WebAudio 만 사용)
   ============================================================ */
Object.assign(Snd, {
  pad() { this.tone(300, 0.25, 'square', 0.06, 600); },
  tele() { this.tone(900, 0.3, 'sine', 0.07, -600); setTimeout(() => this.tone(500, 0.25, 'sine', 0.06, 500), 120); },
  infect() { this.tone(110, 0.5, 'sawtooth', 0.09, -40); setTimeout(() => this.tone(80, 0.5, 'square', 0.06, -20), 120); },
  boom() { this.tone(70, 0.7, 'sawtooth', 0.18, -40); this.tone(140, 0.4, 'square', 0.1, -100); },
  burn() { this.tone(260, 0.5, 'sawtooth', 0.08, -200); },
  click() { this.tone(660, 0.04, 'square', 0.04); },
  buy() { [660, 880, 1100].forEach((f, i) => setTimeout(() => this.tone(f, 0.1, 'triangle', 0.06), i * 70)); },
  deny() { this.tone(160, 0.18, 'square', 0.06, -40); },
  emote() { this.tone(800, 0.08, 'sine', 0.05, 300); },
  level() { [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => this.tone(f, 0.16, 'triangle', 0.08), i * 90)); },
  warn() { this.tone(520, 0.12, 'square', 0.05); setTimeout(() => this.tone(520, 0.12, 'square', 0.05), 160); }
});

// ---------- 배경 음악: 모드에 따라 템포/음계가 달라지는 아르페지오 ----------
const Music = {
  on: false,
  step: 0,
  timer: null,
  scales: {
    calm: [196, 233, 294, 349, 294, 233],
    tense: [147, 175, 147, 208, 175, 147, 220, 175],
    fast: [262, 330, 392, 523, 392, 330, 392, 523],
    lobby: [262, 330, 392, 330]
  },
  mood: 'lobby',
  tempo: 420,
  start() {
    if (this.on || !S.set.music) return;
    this.on = true;
    const tick = () => {
      if (!this.on) return;
      const sc = this.scales[this.mood] || this.scales.calm;
      const f = sc[this.step % sc.length];
      if (S.set.sound && S.set.music && Snd.ctx) {
        Snd.tone(f / 2, this.tempo / 1000 * 0.9, 'triangle', 0.025);
        if (this.step % 4 === 0) Snd.tone(f / 4, this.tempo / 1000 * 1.6, 'sine', 0.03);
      }
      this.step++;
      this.timer = setTimeout(tick, this.tempo);
    };
    tick();
  },
  stop() {
    this.on = false;
    clearTimeout(this.timer);
  },
  setMood(mood, tempo) {
    this.mood = mood;
    this.tempo = tempo;
  },
  // 게임 상태/모드에 맞춰 분위기를 바꾼다
  sync() {
    if (!S.set.music) { this.stop(); return; }
    if (!this.on) this.start();
    if (state !== 'play') this.setMood('lobby', 520);
    else if (rule('dark') || rule('infect')) this.setMood('tense', 360);
    else if (curMode.spd > 1.2 || rule('bomb') || rule('ffa')) this.setMood('fast', 240);
    else if (stTime < 20) this.setMood('tense', 300);
    else this.setMood('calm', 440);
  }
};
addEventListener('pointerdown', () => { setTimeout(() => Music.sync(), 300); }, { once: true });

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

// 이전 맵의 GPU 자원을 돌려줘요. 공유 자원은 다음에 쓸 때 three 가 다시 올려요
function disposeMapGroup(group) {
  group.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    [].concat(o.material || []).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
  });
}
function buildMap(map) {
  if (mapGroup) { scene.remove(mapGroup); disposeMapGroup(mapGroup); }
  mapLights.forEach(l => scene.remove(l));
  mapLights = [];
  walls = [];
  curMap = map;
  AR = map.size;
  mapGroup = new T.Group();
  scene.add(mapGroup);
  scene.background.set(map.fog);
  scene.fog.color.set(map.fog);
  scene.fog.near = map.fogNear || 30;
  scene.fog.far = map.fogFar || 90;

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

  // 레이아웃 / 지형 / 장식 (고정 시드 → 같은 맵은 항상 같은 모양)
  const rs = mapRand(map.seed);
  buildLayout(map, rs);
  buildZones(map, rs);
  buildDecor(map, rs);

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
    if (isFree(x, z, 1.2) && (typeof zoneSafe !== 'function' || zoneSafe(x, z))) return { x, z };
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
  if (isMe) SBX.dress(T, mesh);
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
   맵 확장: 신규 맵 9종 / 레이아웃 생성기 / 지형 구역(용암·얼음·물·점프대·텔레포트·레이저)
   ============================================================ */
MAPS.push(
  {
    id: 'ice', n: '❄️ 얼음 동굴', floor: 0x9ec9e8, wall: 0x4b7ba0, fog: 0x10253a, fogNear: 18, fogFar: 70,
    accent: [0xbfe3ff, 0x7fb6e6, 0xe8f6ff, 0x5a93c4], light: 0x9be7ff, size: 30, boxes: 15, seed: 41,
    layout: 'scatter', zones: [{ t: 'ice', n: 6, r: 5.5 }], decor: ['snowman', 'icicle']
  },
  {
    id: 'volcano', n: '🌋 화산 분화구', floor: 0x3a1f1a, wall: 0x1a0d0a, fog: 0x2a0d06, fogNear: 22, fogFar: 80,
    accent: [0x7a2e1a, 0x4a2418, 0x9a4a22, 0x5a1f12], light: 0xff6a20, size: 32, boxes: 14, seed: 53,
    layout: 'scatter', zones: [{ t: 'lava', n: 6, r: 3.2 }], decor: ['rock']
  },
  {
    id: 'beach', n: '🏖️ 해변 리조트', floor: 0xe6cf9a, wall: 0x2f8f9a, fog: 0x8fd3ee, fogNear: 40, fogFar: 120,
    accent: [0xff6b6b, 0xfde047, 0x5eead4, 0xf9a8d4], light: 0xfff2c0, size: 32, boxes: 10, seed: 67,
    layout: 'resort', zones: [{ t: 'water', n: 5, r: 5 }], decor: ['umbrella', 'palm']
  },
  {
    id: 'park', n: '🎪 놀이공원', floor: 0x5b8f4a, wall: 0x8a2f6a, fog: 0x5a3f7a, fogNear: 35, fogFar: 110,
    accent: [0xef4444, 0xfacc15, 0x38bdf8, 0xf472b6], light: 0xffe0a0, size: 32, boxes: 8, seed: 79,
    layout: 'park', zones: [{ t: 'pad', n: 6, r: 1.6 }], decor: ['balloon', 'lamp']
  },
  {
    id: 'school', n: '🏫 한밤의 학교', floor: 0x8a8f7a, wall: 0x4a4f5a, fog: 0x161a24, fogNear: 16, fogFar: 62,
    accent: [0x6b7a8a, 0x8a7a5a, 0x5a7a6b, 0x7a5a6b], light: 0xfff0a0, size: 30, boxes: 0, seed: 83,
    layout: 'school', zones: [], decor: ['desk', 'lamp']
  },
  {
    id: 'rooftop', n: '🏙️ 옥상 정원', floor: 0x575c66, wall: 0x2a2f3a, fog: 0x141a3a, fogNear: 30, fogFar: 100,
    accent: [0x6b7280, 0x9ca3af, 0x4b5563, 0x0ea5e9], light: 0xa5b4fc, size: 28, boxes: 0, seed: 97,
    layout: 'plaza', zones: [{ t: 'pad', n: 4, r: 1.6 }], decor: ['lamp', 'ac']
  },
  {
    id: 'forest', n: '🌲 안개 숲', floor: 0x2f5a35, wall: 0x14301a, fog: 0x0f2a1c, fogNear: 10, fogFar: 48,
    accent: [0x3f7a45, 0x5a8f55, 0x2a5a3a, 0x6b4a2a], light: 0xb0ffb0, size: 34, boxes: 0, seed: 101,
    layout: 'forest', zones: [{ t: 'water', n: 3, r: 4 }], decor: ['rock', 'mushroom']
  },
  {
    id: 'castle', n: '🏰 고성 안뜰', floor: 0x7a7a84, wall: 0x4a4a58, fog: 0x1c1c2c, fogNear: 25, fogFar: 85,
    accent: [0x8a8a98, 0x6a6a7a, 0x9a8a6a, 0x5a5a6a], light: 0xffc880, size: 32, boxes: 0, seed: 109,
    layout: 'courtyard', zones: [], decor: ['torch', 'banner']
  },
  {
    id: 'maze', n: '🕳️ 지하 미로', floor: 0x3a3a3a, wall: 0x1f2a24, fog: 0x070a08, fogNear: 8, fogFar: 40,
    accent: [0x2f4a3a, 0x3a5a46, 0x24382c, 0x45604f], light: 0x8affb0, size: 24, boxes: 0, seed: 113,
    layout: 'maze', zones: [], decor: ['torch']
  },
  {
    id: 'lab', n: '🧪 비밀 연구소', floor: 0xcfd6dd, wall: 0x56627a, fog: 0x18202c, fogNear: 28, fogFar: 90,
    accent: [0x3b82f6, 0x10b981, 0xf43f5e, 0xf59e0b], light: 0xe0f2ff, size: 30, boxes: 0, seed: 127,
    layout: 'rooms', zones: [{ t: 'tele', n: 2 }, { t: 'laser', n: 3 }], decor: ['tank', 'lamp']
  }
);

// ---------- 구역 저장소 ----------
let zones = [];
let gravity = 20;

// ---------- 장식 부품 ----------
const decorAnim = [];
function addProp(mesh, x, z, y) {
  mesh.position.set(x, y || 0, z);
  mesh.traverse(o => { if (o.isMesh) o.castShadow = true; });
  mapGroup.add(mesh);
  return mesh;
}
function mat(c, e) {
  return new T.MeshLambertMaterial({ color: c, emissive: e || 0x000000 });
}
function addTree(x, z, scale, trunkCol, leafCol) {
  const g = new T.Group();
  const trunk = new T.Mesh(new T.CylinderGeometry(0.35 * scale, 0.5 * scale, 3 * scale, 7), mat(trunkCol));
  trunk.position.y = 1.5 * scale;
  g.add(trunk);
  for (let i = 0; i < 3; i++) {
    const cone = new T.Mesh(new T.ConeGeometry((2.1 - i * 0.5) * scale, 2.4 * scale, 8), mat(leafCol));
    cone.position.y = (3.2 + i * 1.5) * scale;
    g.add(cone);
  }
  addProp(g, x, z);
  walls.push({ x0: x - 0.5 * scale, x1: x + 0.5 * scale, z0: z - 0.5 * scale, z1: z + 0.5 * scale });
}
function addPalm(x, z) {
  const g = new T.Group();
  const trunk = new T.Mesh(new T.CylinderGeometry(0.25, 0.4, 4.5, 6), mat(0x8a5a2a));
  trunk.position.y = 2.25;
  g.add(trunk);
  for (let i = 0; i < 6; i++) {
    const leaf = new T.Mesh(new T.BoxGeometry(0.4, 0.1, 2.6), mat(0x2f9a45));
    leaf.position.set(Math.sin(i * 1.05) * 1.1, 4.6, Math.cos(i * 1.05) * 1.1);
    leaf.rotation.y = i * 1.05;
    leaf.rotation.x = 0.4;
    g.add(leaf);
  }
  addProp(g, x, z);
  walls.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 });
}
function addUmbrella(x, z, col) {
  const g = new T.Group();
  const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 3, 6), mat(0xf5f5f5));
  pole.position.y = 1.5;
  g.add(pole);
  const top = new T.Mesh(new T.ConeGeometry(2, 0.9, 10), mat(col));
  top.position.y = 3.1;
  g.add(top);
  addProp(g, x, z);
  walls.push({ x0: x - 0.15, x1: x + 0.15, z0: z - 0.15, z1: z + 0.15 });
}
function addSnowman(x, z) {
  const g = new T.Group();
  [[0.9, 0.9], [0.65, 2.0], [0.45, 2.9]].forEach(([r, y]) => {
    const s = new T.Mesh(new T.SphereGeometry(r, 10, 8), mat(0xf4fbff));
    s.position.y = y;
    g.add(s);
  });
  const nose = new T.Mesh(new T.ConeGeometry(0.08, 0.4, 6), mat(0xf97316));
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 2.9, 0.5);
  g.add(nose);
  addProp(g, x, z);
  walls.push({ x0: x - 0.9, x1: x + 0.9, z0: z - 0.9, z1: z + 0.9 });
}
function addIcicle(x, z) {
  const m = new T.Mesh(new T.ConeGeometry(0.5, 3.2, 6), new T.MeshLambertMaterial({ color: 0xcdeeff, transparent: true, opacity: 0.8 }));
  m.position.set(x, 1.6, z);
  mapGroup.add(m);
  walls.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 });
}
function addRock(x, z, s, col) {
  const m = new T.Mesh(new T.DodecahedronGeometry(s, 0), mat(col || 0x6b6b72));
  m.position.set(x, s * 0.7, z);
  m.rotation.set(Math.random(), Math.random(), Math.random());
  m.castShadow = true;
  mapGroup.add(m);
  walls.push({ x0: x - s * 0.8, x1: x + s * 0.8, z0: z - s * 0.8, z1: z + s * 0.8 });
}
function addMushroom(x, z) {
  const g = new T.Group();
  const stem = new T.Mesh(new T.CylinderGeometry(0.25, 0.3, 1.2, 8), mat(0xf5ead6));
  stem.position.y = 0.6;
  g.add(stem);
  const cap = new T.Mesh(new T.SphereGeometry(0.9, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xdc2626, 0x220000));
  cap.position.y = 1.2;
  g.add(cap);
  addProp(g, x, z);
  walls.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 });
}
function addLamp(x, z, col) {
  const g = new T.Group();
  const pole = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 4, 6), mat(0x374151));
  pole.position.y = 2;
  g.add(pole);
  const bulb = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), new T.MeshBasicMaterial({ color: col || 0xfff0a0 }));
  bulb.position.y = 4.1;
  g.add(bulb);
  addProp(g, x, z);
  walls.push({ x0: x - 0.12, x1: x + 0.12, z0: z - 0.12, z1: z + 0.12 });
}
function addTorch(x, z) {
  const g = new T.Group();
  const stick = new T.Mesh(new T.CylinderGeometry(0.1, 0.14, 2.2, 6), mat(0x5a3a1a));
  stick.position.y = 1.1;
  g.add(stick);
  const flame = new T.Mesh(new T.ConeGeometry(0.28, 0.7, 6), new T.MeshBasicMaterial({ color: 0xffa030 }));
  flame.position.y = 2.5;
  g.add(flame);
  g.userData.flame = flame;
  addProp(g, x, z);
  walls.push({ x0: x - 0.15, x1: x + 0.15, z0: z - 0.15, z1: z + 0.15 });
  decorAnim.push(g);
}
function addBalloon(x, z, col) {
  const g = new T.Group();
  const str = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 3, 4), mat(0xffffff));
  str.position.y = 1.5;
  g.add(str);
  const b = new T.Mesh(new T.SphereGeometry(0.7, 10, 8), mat(col));
  b.position.y = 3.6;
  g.add(b);
  g.userData.bob = Math.random() * 6;
  addProp(g, x, z);
  decorAnim.push(g);
}
function addDeskSet(x, z) {
  addBlock(x, z, 1.8, 1, 1, 0x8a6a3a);
  addBlock(x, z + 1.3, 0.8, 0.8, 0.5, 0x6a4a2a, false);
}
function addAC(x, z) {
  addBlock(x, z, 2.4, 1.6, 1.5, 0x9aa0aa);
  const fan = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.06, 12), mat(0x30343c));
  fan.position.set(x, 1.55, z);
  mapGroup.add(fan);
}
function addTank(x, z) {
  const g = new T.Group();
  const glass = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 3.2, 12), new T.MeshLambertMaterial({ color: 0x66ffd0, transparent: true, opacity: 0.45, emissive: 0x114433 }));
  glass.position.y = 1.7;
  g.add(glass);
  const base = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 0.3, 12), mat(0x3a4254));
  base.position.y = 0.15;
  g.add(base);
  addProp(g, x, z);
  walls.push({ x0: x - 1, x1: x + 1, z0: z - 1, z1: z + 1 });
}
function addBanner(x, z, col) {
  const m = new T.Mesh(new T.BoxGeometry(1.4, 3.4, 0.1), mat(col));
  m.position.set(x, 2.4, z);
  mapGroup.add(m);
}

// ---------- 레이아웃 생성기 ----------
function buildLayout(map, rs) {
  const fn = LAYOUTS[map.layout || 'scatter'] || LAYOUTS.scatter;
  fn(map, rs);
}
const LAYOUTS = {
  // 기본: 무작위 장애물
  scatter(map, rs) {
    for (let i = 0; i < map.boxes; i++) {
      const x = (rs() * 2 - 1) * (AR - 6), z = (rs() * 2 - 1) * (AR - 6);
      if (Math.hypot(x, z) < 5) continue;
      const kind = i % 4;
      const col = map.accent[i % map.accent.length];
      if (kind === 0) addBlock(x, z, 2 + rs() * 5, 2 + rs() * 5, 2.2 + rs() * 2, col);
      else if (kind === 1) addPillar(x, z, 1 + rs() * 0.8, 4, col);
      else if (kind === 2) {
        addBlock(x, z, 2, 2, 2, col);
        addBlock(x + 1.6, z + 0.4, 1.4, 1.4, 1.4, map.accent[(i + 1) % map.accent.length]);
      } else if (rs() < 0.5) addBlock(x, z, 7 + rs() * 4, 1, 2.6, col);
      else addBlock(x, z, 1, 7 + rs() * 4, 2.6, col);
    }
  },

  // 미로: DFS 로 통로를 파고 남은 칸 사이에 벽을 세운다
  maze(map, rs) {
    const n = 8, cell = (AR * 2) / n;
    const seen = [], open = {};
    for (let i = 0; i < n * n; i++) seen.push(false);
    const key = (a, b) => Math.min(a, b) + '-' + Math.max(a, b);
    const stack = [0];
    seen[0] = true;
    while (stack.length) {
      const cur = stack[stack.length - 1];
      const cx = cur % n, cy = Math.floor(cur / n);
      const nb = [];
      if (cx > 0) nb.push(cur - 1);
      if (cx < n - 1) nb.push(cur + 1);
      if (cy > 0) nb.push(cur - n);
      if (cy < n - 1) nb.push(cur + n);
      const free = nb.filter(v => !seen[v]);
      if (!free.length) { stack.pop(); continue; }
      const nx = free[Math.floor(rs() * free.length)];
      open[key(cur, nx)] = true;
      seen[nx] = true;
      stack.push(nx);
    }
    // 벽을 몇 군데 더 뚫어서 순환 경로를 만든다
    for (let i = 0; i < n * 2; i++) {
      const a = Math.floor(rs() * n * n), cx = a % n;
      if (cx < n - 1) open[key(a, a + 1)] = true;
    }
    const ox = -AR + cell / 2, oz = -AR + cell / 2;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = y * n + x, px = ox + x * cell, pz = oz + y * cell;
        if (x < n - 1 && !open[key(i, i + 1)]) addBlock(px + cell / 2, pz, 0.9, cell + 0.9, 3, map.accent[(x + y) % 4]);
        if (y < n - 1 && !open[key(i, i + n)]) addBlock(px, pz + cell / 2, cell + 0.9, 0.9, 3, map.accent[(x + y + 1) % 4]);
      }
    }
  },

  // 방들: 3x3 방 사이에 문(틈)이 있는 벽
  rooms(map, rs) {
    const n = 3, cell = (AR * 2) / n;
    for (let i = 1; i < n; i++) {
      const line = -AR + i * cell;
      for (let j = 0; j < n; j++) {
        const a = -AR + j * cell, door = 5, seg = (cell - door) / 2;
        addBlock(line, a + seg / 2, 1, seg, 3, map.accent[(i + j) % 4]);
        addBlock(line, a + cell - seg / 2, 1, seg, 3, map.accent[(i + j) % 4]);
        addBlock(a + seg / 2, line, seg, 1, 3, map.accent[(i + j + 1) % 4]);
        addBlock(a + cell - seg / 2, line, seg, 1, 3, map.accent[(i + j + 1) % 4]);
      }
    }
  },

  // 숲: 나무를 빽빽하게
  forest(map, rs) {
    for (let i = 0; i < 46; i++) {
      const x = (rs() * 2 - 1) * (AR - 3), z = (rs() * 2 - 1) * (AR - 3);
      if (Math.hypot(x, z) < 4) continue;
      addTree(x, z, 0.8 + rs() * 0.7, 0x5a3a1a, map.accent[i % map.accent.length]);
    }
  },

  // 안뜰: 중앙 분수 + 모서리 탑 + 둘레 낮은 벽
  courtyard(map, rs) {
    addPillar(0, 0, 3.2, 1.2, 0x8a8a98);
    addPillar(0, 0, 0.7, 3.6, 0xaab0c0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      addPillar(sx * (AR - 5), sz * (AR - 5), 2.4, 7, map.accent[0]);
      addBlock(sx * (AR - 14), sz * (AR - 5), 8, 1, 2.4, map.accent[1]);
      addBlock(sx * (AR - 5), sz * (AR - 14), 1, 8, 2.4, map.accent[1]);
    });
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + 0.3;
      addBlock(Math.cos(a) * 12, Math.sin(a) * 12, 2.2, 2.2, 1.6, map.accent[2]);
    }
  },

  // 광장: 기둥 격자 + 벤치
  plaza(map, rs) {
    for (let x = -2; x <= 2; x++) {
      for (let z = -2; z <= 2; z++) {
        if (x === 0 && z === 0) continue;
        if ((x + z) % 2 === 0) addPillar(x * 9, z * 9, 1.1, 4.2, map.accent[(x + z + 4) % 4]);
      }
    }
    addBlock(0, 0, 7, 2, 0.9, map.accent[3]);
    addBlock(-14, 14, 6, 1.4, 1, map.accent[1]);
    addBlock(14, -14, 6, 1.4, 1, map.accent[1]);
  },

  // 학교: 긴 복도 벽 + 교실 칸
  school(map, rs) {
    for (let i = -1; i <= 1; i += 2) {
      const z = i * 8;
      addBlock(-AR / 2 - 2, z, AR - 4, 1, 3, map.accent[0]);
      addBlock(AR / 2 + 2, z, AR - 4, 1, 3, map.accent[0]);
    }
    for (let i = -2; i <= 2; i++) {
      if (i === 0) continue;
      addBlock(i * 10, -AR + 8, 1, 14, 3, map.accent[1]);
      addBlock(i * 10, AR - 8, 1, 14, 3, map.accent[1]);
    }
    for (let i = -2; i <= 2; i++) {
      addDeskSet(i * 10 + 4, -AR + 6);
      addDeskSet(i * 10 + 4, AR - 6);
    }
  },

  // 리조트: 비치 의자 + 방파제
  resort(map, rs) {
    for (let i = 0; i < map.boxes; i++) {
      const x = (rs() * 2 - 1) * (AR - 5), z = (rs() * 2 - 1) * (AR - 5);
      if (Math.hypot(x, z) < 5) continue;
      addBlock(x, z, 2.6, 1, 0.8, map.accent[i % 4]);
    }
    addBlock(-20, 0, 1, 10, 2.4, 0xf8f0d8);
    addBlock(20, 0, 1, 10, 2.4, 0xf8f0d8);
  },

  // 놀이공원: 회전목마 + 매표소 + 울타리 + 대관람차
  park(map, rs) {
    addPillar(0, 0, 3, 0.8, 0xf472b6);
    addPillar(0, 0, 0.5, 4.5, 0xfacc15);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      addPillar(Math.cos(a) * 2.2, Math.sin(a) * 2.2, 0.18, 2.4, map.accent[i % 4]);
    }
    addBlock(-18, -18, 6, 4, 3, 0xef4444);
    addBlock(18, 18, 6, 4, 3, 0x38bdf8);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + 0.5;
      addBlock(Math.cos(a) * 15, Math.sin(a) * 15, 5, 0.6, 1.4, map.accent[i % 4]);
    }
    const wheel = new T.Group();
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      const cab = new T.Mesh(new T.BoxGeometry(0.9, 0.9, 0.9), mat(map.accent[i % 4]));
      cab.position.set(Math.cos(a) * 6, Math.sin(a) * 6, 0);
      wheel.add(cab);
    }
    wheel.position.set(AR - 3, 8, -AR + 8);
    wheel.userData.spin = 0.3;
    mapGroup.add(wheel);
    decorAnim.push(wheel);
  }
};

// ---------- 구역 생성 ----------
function zoneAreaFree(x, z, r) {
  if (Math.hypot(x, z) < r + 3) return false;
  for (const w of walls) {
    if (x > w.x0 - r && x < w.x1 + r && z > w.z0 - r && z < w.z1 + r) return false;
  }
  return true;
}
function placeZone(rs, r) {
  for (let k = 0; k < 120; k++) {
    const x = (rs() * 2 - 1) * (AR - r - 3), z = (rs() * 2 - 1) * (AR - r - 3);
    if (zoneAreaFree(x, z, r)) return { x, z };
  }
  return null;
}
function discMesh(r, color, opacity, emissive) {
  const m = new T.Mesh(
    new T.CircleGeometry(r, 28),
    new T.MeshLambertMaterial({ color, transparent: opacity < 1, opacity, emissive: emissive || 0x000000 })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.04;
  return m;
}
function addDisc(q, r, color, opacity, emissive) {
  const m = discMesh(r, color, opacity, emissive);
  m.position.x = q.x;
  m.position.z = q.z;
  mapGroup.add(m);
  return m;
}
function buildZones(map, rs) {
  zones = [];
  (map.zones || []).forEach(def => {
    if (def.t === 'lava') {
      for (let i = 0; i < def.n; i++) {
        const q = placeZone(rs, def.r + 1); if (!q) continue;
        const r = def.r * (0.8 + rs() * 0.5);
        zones.push({ t: 'lava', x: q.x, z: q.z, r: r * 0.92, m: addDisc(q, r, 0xff5a10, 1, 0xaa2200) });
      }
    } else if (def.t === 'ice') {
      for (let i = 0; i < def.n; i++) {
        const q = placeZone(rs, def.r); if (!q) continue;
        zones.push({ t: 'ice', x: q.x, z: q.z, r: def.r, m: addDisc(q, def.r, 0xcdeeff, 0.7, 0x112233) });
      }
    } else if (def.t === 'water') {
      for (let i = 0; i < def.n; i++) {
        const q = placeZone(rs, def.r); if (!q) continue;
        zones.push({ t: 'water', x: q.x, z: q.z, r: def.r, m: addDisc(q, def.r, 0x3b9be8, 0.65, 0x0a2a4a) });
      }
    } else if (def.t === 'pad') {
      for (let i = 0; i < def.n; i++) {
        const q = placeZone(rs, def.r); if (!q) continue;
        zones.push({ t: 'pad', x: q.x, z: q.z, r: def.r, m: addDisc(q, def.r, 0xfacc15, 1, 0x664400) });
      }
    } else if (def.t === 'tele') {
      for (let i = 0; i < def.n; i++) {
        const a = placeZone(rs, 2), b = placeZone(rs, 2);
        if (!a || !b) continue;
        const ia = zones.length;
        zones.push({ t: 'tele', x: a.x, z: a.z, r: 1.7, m: addDisc(a, 1.7, 0xa855f7, 0.9, 0x5b21b6), pair: ia + 1 });
        zones.push({ t: 'tele', x: b.x, z: b.z, r: 1.7, m: addDisc(b, 1.7, 0xa855f7, 0.9, 0x5b21b6), pair: ia });
      }
    } else if (def.t === 'laser') {
      for (let i = 0; i < def.n; i++) {
        const q = placeZone(rs, 5); if (!q) continue;
        const horiz = rs() < 0.5, len = 12 + rs() * 8;
        const beam = new T.Mesh(
          new T.BoxGeometry(horiz ? len : 0.18, 0.18, horiz ? 0.18 : len),
          new T.MeshBasicMaterial({ color: 0xff2a3a })
        );
        beam.position.set(q.x, 1.1, q.z);
        mapGroup.add(beam);
        zones.push({ t: 'laser', x: q.x, z: q.z, r: 0.6, len, horiz, m: beam, period: 4 + rs() * 2, phase: rs() * 6, on: true });
      }
    }
  });
}

// ---------- 장식 생성 ----------
function buildDecor(map, rs) {
  decorAnim.length = 0;
  (map.decor || []).forEach(kind => {
    const count = 6 + Math.floor(rs() * 4);
    for (let i = 0; i < count; i++) {
      const q = placeZone(rs, 1.6);
      if (!q) continue;
      const col = map.accent[i % map.accent.length];
      if (kind === 'snowman') addSnowman(q.x, q.z);
      else if (kind === 'icicle') addIcicle(q.x, q.z);
      else if (kind === 'rock') addRock(q.x, q.z, 0.8 + rs() * 1.2, map.id === 'volcano' ? 0x4a2418 : 0x6b6b72);
      else if (kind === 'umbrella') addUmbrella(q.x, q.z, col);
      else if (kind === 'palm') addPalm(q.x, q.z);
      else if (kind === 'balloon') addBalloon(q.x, q.z, col);
      else if (kind === 'lamp') addLamp(q.x, q.z);
      else if (kind === 'mushroom') addMushroom(q.x, q.z);
      else if (kind === 'torch') addTorch(q.x, q.z);
      else if (kind === 'banner') addBanner(q.x, q.z, col);
      else if (kind === 'desk') addDeskSet(q.x, q.z);
      else if (kind === 'ac') addAC(q.x, q.z);
      else if (kind === 'tank') addTank(q.x, q.z);
    }
  });
}

// ---------- 지형 판정 ----------
function inZone(zn, x, z, pad) {
  return Math.hypot(x - zn.x, z - zn.z) < zn.r + (pad || 0);
}
function laserHit(zn, x, z, pad) {
  if (!zn.on) return false;
  const dx = Math.abs(x - zn.x), dz = Math.abs(z - zn.z);
  if (zn.horiz) return dx < zn.len / 2 + pad && dz < zn.r + pad;
  return dz < zn.len / 2 + pad && dx < zn.r + pad;
}
// 위험 지점이면 true (봇 회피에 사용)
function inDanger(x, z, pad) {
  const pd = pad || 0.4;
  for (const zn of zones) {
    if (zn.t === 'lava' && inZone(zn, x, z, pd)) return true;
    if (zn.t === 'laser' && laserHit(zn, x, z, pd + 0.3)) return true;
  }
  return false;
}
// 코인/스폰을 둘 수 있는 안전한 곳인지
function zoneSafe(x, z) {
  for (const zn of zones) {
    if ((zn.t === 'lava' || zn.t === 'laser' || zn.t === 'tele') && inZone(zn, x, z, 1.8)) return false;
    if (zn.t === 'laser' && laserHit(zn, x, z, 1.8)) return false;
  }
  return true;
}

// ---------- 지형 효과 업데이트 ----------
function updateZones(dt) {
  const t = performance.now() / 1000;
  zones.forEach(zn => {
    if (zn.t === 'lava') zn.m.material.emissiveIntensity = 0.7 + Math.sin(t * 3 + zn.x) * 0.3;
    else if (zn.t === 'laser') {
      zn.on = Math.sin((t + zn.phase) * Math.PI * 2 / zn.period) > -0.25;
      zn.m.visible = zn.on;
    } else if (zn.t === 'pad') zn.m.material.emissiveIntensity = 0.6 + Math.sin(t * 5) * 0.4;
    else if (zn.t === 'tele') zn.m.rotation.z += dt * 2;
  });
  decorAnim.forEach(g => {
    if (g.userData.spin) g.rotation.z += dt * g.userData.spin;
    if (g.userData.flame) g.userData.flame.scale.y = 0.8 + Math.sin(t * 12 + g.position.x) * 0.25;
    if (g.userData.bob !== undefined) g.position.y = Math.sin(t * 1.5 + g.userData.bob) * 0.3;
  });
  players.forEach(p => {
    p.tSpd = 1;
    p.tIce = false;
    if (p.teleCd > 0) p.teleCd -= dt;
    if (p.padCd > 0) p.padCd -= dt;
    if (!p.alive || state !== 'play') return;
    for (let i = 0; i < zones.length; i++) {
      const zn = zones[i];
      if (zn.t === 'lava') {
        if (p.y < 0.4 && inZone(zn, p.x, p.z, 0)) { kill(p, null, 'lava'); return; }
      } else if (zn.t === 'laser') {
        if (p.y < 1.6 && laserHit(zn, p.x, p.z, 0)) { kill(p, null, 'laser'); return; }
      } else if (zn.t === 'ice') {
        if (inZone(zn, p.x, p.z, 0)) p.tIce = true;
      } else if (zn.t === 'water') {
        if (inZone(zn, p.x, p.z, 0)) p.tSpd = 0.6;
      } else if (zn.t === 'pad') {
        if (p.y < 0.3 && inZone(zn, p.x, p.z, 0) && !(p.padCd > 0)) {
          p.vy = 15;
          p.padCd = 0.6;
          emit(p.x, 0.3, p.z, 0xfacc15, 10, 4, 0.5);
          if (p.isMe) Snd.pad();
        }
      } else if (zn.t === 'tele') {
        if (!(p.teleCd > 0) && inZone(zn, p.x, p.z, -0.2) && zones[zn.pair]) {
          const dst = zones[zn.pair];
          emit(p.x, 1, p.z, 0xa855f7, 12, 5, 0.5);
          p.x = dst.x + 2.2;
          p.z = dst.z;
          p.teleCd = 1.6;
          emit(p.x, 1, p.z, 0xa855f7, 12, 5, 0.5);
          if (p.isMe) Snd.tele();
        }
      }
    }
    // 봇의 수직 이동 (플레이어는 updateMe 에서 처리)
    if (!p.isMe) {
      p.vy -= gravity * dt;
      p.y = Math.max(0, p.y + p.vy * dt);
      if (p.y === 0 && p.vy < 0) p.vy = 0;
    }
  });
}

/* ============================================================
   외형 시스템: 모자 / 오라 / 펫 / 손에 든 무기 / 칼 이펙트
   ============================================================ */
function makeShape(kind, size, color) {
  let geo;
  if (kind === 'box') geo = new T.BoxGeometry(size[0], size[1], size[2]);
  else if (kind === 'cyl') geo = new T.CylinderGeometry(size[0], size[1], size[2], 12);
  else if (kind === 'cone') geo = new T.ConeGeometry(size[0], size[1], 10);
  else geo = new T.SphereGeometry(size[0], 12, 8);
  const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color }));
  m.castShadow = true;
  return m;
}
function disposeGroup(g) {
  if (!g) return;
  if (g.parent) g.parent.remove(g);
  g.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
}

// ---------- 모자 ----------
function applyHat(p, idx) {
  disposeGroup(p.hatG);
  p.hatG = null;
  const def = HATS[idx];
  if (!def || !def.parts.length) return;
  const g = new T.Group();
  def.parts.forEach(part => {
    const m = makeShape(part[0], part[1], part[3]);
    m.position.set(part[2][0], part[2][1], part[2][2]);
    g.add(m);
  });
  g.position.y = 1.9;
  p.mesh.add(g);
  p.hatG = g;
}

// ---------- 오라 ----------
function applyAura(p, idx) {
  disposeGroup(p.auraG);
  p.auraG = null;
  const def = AURAS[idx];
  if (!def || def.c === null) return;
  const ring = new T.Mesh(
    new T.RingGeometry(0.9, 1.25, 24),
    new T.MeshBasicMaterial({ color: def.c === 'rainbow' ? 0xffffff : def.c, transparent: true, opacity: 0.75, side: T.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  ring.userData.def = def;
  p.mesh.add(ring);
  p.auraG = ring;
}
function updateAura(p, t) {
  const r = p.auraG;
  if (!r) return;
  const def = r.userData.def;
  r.rotation.z += (def.spin || 1) * 0.02;
  r.scale.setScalar(1 + Math.sin(t * 3) * 0.06);
  if (def.c === 'rainbow') r.material.color.setHSL((t * 0.4) % 1, 0.9, 0.6);
}

// ---------- 펫 ----------
function applyPet(p, idx) {
  disposeGroup(p.petG);
  p.petG = null;
  const def = PETS[idx];
  if (!def || !def.body) return;
  const g = new T.Group();
  const body = makeShape(def.body[0], def.body[1], def.body[2]);
  g.add(body);
  def.parts.forEach(part => {
    const m = makeShape(part[0], part[1], part[3]);
    m.position.set(part[2][0], part[2][1], part[2][2]);
    if (part[4] === 'x') m.rotation.x = Math.PI / 2;
    else if (part[4] === 'flip') m.rotation.x = Math.PI;
    else if (part[4] === 'side') m.rotation.z = Math.PI / 2;
    g.add(m);
  });
  g.userData = { def, phase: Math.random() * 6, x: p.x - 1.4, z: p.z - 1.4 };
  g.position.set(g.userData.x, def.y || 0.3, g.userData.z);
  scene.add(g);
  p.petG = g;
}
function updatePet(p, dt, t) {
  const g = p.petG;
  if (!g) return;
  const u = g.userData, def = u.def;
  // 플레이어 뒤쪽 옆자리를 목표로 천천히 따라온다
  const back = p.face + Math.PI + 0.7;
  const tx = p.x + Math.sin(back) * 1.8, tz = p.z + Math.cos(back) * 1.8;
  const dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz);
  if (d > 14) { u.x = tx; u.z = tz; }
  else if (d > 0.25) {
    const sp = Math.min(d * 4, 9) * dt;
    u.x += dx / d * sp;
    u.z += dz / d * sp;
    g.rotation.y = Math.atan2(dx, dz);
  }
  const bob = def.float ? Math.sin(t * 2.2 + u.phase) * 0.15 : Math.abs(Math.sin(t * 7 + u.phase)) * (d > 0.4 ? 0.14 : 0.02);
  g.position.set(u.x, (def.y || 0.3) + bob, u.z);
  g.visible = p.alive;
}

// ---------- 손에 든 무기 (살인자: 칼 / 총 가진 사람: 총) ----------
function applyWeapon(p) {
  disposeGroup(p.weaponG);
  p.weaponG = null;
  const arm = p.mesh.userData.arms[1];
  if (!arm) return;
  const g = new T.Group();
  if (isMurderer(p)) {
    const kc = p.isMe ? KNIVES[S.knife].c : (p.look ? KNIVES[p.look.knife].c : 0xcfd8dc);
    const blade = new T.Mesh(new T.BoxGeometry(0.07, 0.07, 0.8), new T.MeshLambertMaterial({ color: kc, emissive: kc, emissiveIntensity: 0.25 }));
    blade.position.set(0, -0.7, 0.45);
    const grip = new T.Mesh(new T.BoxGeometry(0.1, 0.1, 0.25), new T.MeshLambertMaterial({ color: 0x3a2a1a }));
    grip.position.set(0, -0.7, 0);
    g.add(blade, grip);
  } else if (hasGun(p)) {
    const gc = p.isMe ? GUNS[S.gun].c : (p.look ? GUNS[p.look.gun].c : 0x4da3ff);
    const body = new T.Mesh(new T.BoxGeometry(0.12, 0.2, 0.55), new T.MeshLambertMaterial({ color: gc }));
    body.position.set(0, -0.7, 0.3);
    const grip = new T.Mesh(new T.BoxGeometry(0.1, 0.25, 0.12), new T.MeshLambertMaterial({ color: 0x1f2937 }));
    grip.position.set(0, -0.82, 0.1);
    g.add(body, grip);
  } else return;
  g.visible = p.isMe;
  arm.add(g);
  p.weaponG = g;
}

// ---------- 봇 외형: 라운드마다 무작위 ----------
function randomLook(p) {
  const owned = list => list[Math.min(list.length - 1, Math.floor(Math.random() * list.length * 0.7))];
  p.look = {
    knife: Math.floor(Math.random() * Math.min(KNIVES.length, 18)),
    gun: Math.floor(Math.random() * Math.min(GUNS.length, 8)),
    hat: Math.random() < 0.5 ? Math.floor(Math.random() * Math.min(HATS.length, 10)) : 0,
    aura: Math.random() < 0.25 ? Math.floor(1 + Math.random() * 6) : 0,
    pet: Math.random() < 0.35 ? Math.floor(1 + Math.random() * 8) : 0
  };
  return p.look;
}
function applyLook(p) {
  const l = p.isMe ? { hat: S.hat, aura: S.aura, pet: S.pet } : (p.look || randomLook(p));
  applyHat(p, l.hat);
  applyAura(p, l.aura);
  applyPet(p, l.pet);
  applyWeapon(p);
}
function updateCosmetics(dt) {
  const t = performance.now() / 1000;
  players.forEach(p => {
    if (p.showWeaponT > 0) p.showWeaponT -= dt;
    if (p.weaponG) p.weaponG.visible = p.isMe || p.showWeaponT > 0;
    updateAura(p, t);
    updatePet(p, dt, t);
    if (p.auraG) p.auraG.visible = p.alive;
  });
}

// ---------- 칼 이펙트 (찌르기 / 던지기 시 파티클 연출) ----------
const FX_COLORS = {
  gold: [0xffd54a, 0xfff2a0],
  flame: [0xff7a1a, 0xffd04a, 0xff3a1a],
  ice: [0xbfefff, 0xffffff, 0x7dd3fc],
  heart: [0xff6ab0, 0xff9ad0],
  spark: [0xfde047, 0xffffff],
  slime: [0x84cc16, 0x4ade80],
  smoke: [0x4b5563, 0x1f2937, 0x9ca3af],
  star: [0xfef08a, 0xffffff, 0xa5b4fc],
  void: [0x3a2a5a, 0x7c3aed, 0x111827],
  rainbow: [0xff5a5a, 0xffd54a, 0x4ade80, 0x38bdf8, 0xc084fc]
};
function knifeFx(x, y, z, fx, base) {
  const cols = FX_COLORS[fx];
  if (!cols) { emit(x, y, z, base, 8, 4, 0.25); return; }
  cols.forEach(c => emit(x, y, z, c, 5, 5, 0.45));
}

// ---------- 처치 연출: 사망 시 잠깐 슬로모션 + 카메라 흔들림 ----------
const shake = { t: 0, mag: 0 };
function camShake(mag, dur) {
  if (!S.set.shake) return;
  shake.t = dur;
  shake.mag = mag;
}
function applyShake(cam, dt) {
  if (shake.t <= 0) return;
  shake.t -= dt;
  const k = Math.max(0, shake.t) * shake.mag;
  cam.position.x += (Math.random() - 0.5) * k;
  cam.position.y += (Math.random() - 0.5) * k;
}
// 바닥에 피 대신 뜨는 별 모양 표식 (사망 위치)
const markers = [];
function dropMarker(x, z, color) {
  const m = new T.Mesh(new T.RingGeometry(0.5, 0.8, 16), new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: T.DoubleSide }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.07, z);
  scene.add(m);
  markers.push({ m, life: 5 });
}
function updateMarkers(dt) {
  for (let i = markers.length - 1; i >= 0; i--) {
    const k = markers[i];
    k.life -= dt;
    k.m.scale.setScalar(1 + (5 - k.life) * 0.4);
    k.m.material.opacity = Math.max(0, k.life / 5) * 0.8;
    if (k.life <= 0) { disposeGroup(k.m); markers.splice(i, 1); }
  }
}
function clearMarkers() {
  markers.forEach(k => disposeGroup(k.m));
  markers.length = 0;
}
/* ============================================================
   맵 3종 추가: 📚 도서관 · 🚇 지하철역 · 📦 컨테이너 부두
   (레이아웃 생성기를 직접 만들고 기존 지형 구역을 섞어 썼어요)
   ============================================================ */
MAPS.push(
  {
    id: 'library', n: '📚 한밤의 도서관', floor: 0x6b4f3a, wall: 0x3a2a1f, fog: 0x1a120c, fogNear: 14, fogFar: 56,
    accent: [0x8a5a2a, 0x6a3f1f, 0xa8743a, 0x5a3a22], light: 0xffd89a, size: 30, boxes: 0, seed: 113,
    layout: 'library', zones: [{ t: 'pad', n: 3, r: 1.6 }], decor: ['desk', 'lamp']
  },
  {
    id: 'subway', n: '🚇 지하철역', floor: 0x8a8d94, wall: 0x2f343c, fog: 0x0c0f14, fogNear: 14, fogFar: 60,
    accent: [0x3b82f6, 0xf59e0b, 0x6b7280, 0x10b981], light: 0xcfe8ff, size: 32, boxes: 0, seed: 127,
    layout: 'subway', zones: [{ t: 'laser', n: 2 }], decor: ['lamp']
  },
  {
    id: 'harbor', n: '📦 컨테이너 부두', floor: 0x6a7078, wall: 0x2c3a48, fog: 0x1a2a3a, fogNear: 24, fogFar: 90,
    accent: [0xdc2626, 0x2563eb, 0xf59e0b, 0x16a34a], light: 0xbfdcff, size: 34, boxes: 0, seed: 139,
    layout: 'harbor', zones: [{ t: 'water', n: 3, r: 4.5 }, { t: 'pad', n: 3, r: 1.6 }], decor: ['lamp', 'rock']
  }
);

// 도서관: 책장 줄 + 통로 + 가운데 열람석
LAYOUTS.library = function (map, rs) {
  const rows = [-18, -9, 9, 18];
  rows.forEach((z, ri) => {
    // 책장 줄은 가운데를 비워서 통로를 만든다
    const gap = (ri % 2 === 0) ? 4 : -6;
    addBlock(-15 + gap / 2, z, 15, 1.2, 3.2, map.accent[ri % 4]);
    addBlock(15 + gap / 2, z, 15, 1.2, 3.2, map.accent[(ri + 1) % 4]);
  });
  // 가운데 열람 테이블 3개
  for (let i = -1; i <= 1; i++) {
    addBlock(i * 8, 0, 4.4, 2, 0.95, 0x9a6a3a);
    addBlock(i * 8, -2, 1.2, 0.8, 0.5, 0x5a3a22, false);
    addBlock(i * 8, 2, 1.2, 0.8, 0.5, 0x5a3a22, false);
  }
  // 구석 책상
  addDeskSet(-24, -24);
  addDeskSet(24, 24);
  // 기둥
  [[-26, 0], [26, 0], [0, -26], [0, 26]].forEach(p => addPillar(p[0], p[1], 0.9, 4, 0x4a3524));
};

// 지하철역: 양쪽 승강장 + 가운데 선로(레이저) + 기둥 + 멈춘 열차
LAYOUTS.subway = function (map, rs) {
  // 선로 양옆 안전 난간
  addBlock(0, -6, AR * 2 - 6, 0.6, 1.1, map.accent[2]);
  addBlock(0, 6, AR * 2 - 6, 0.6, 1.1, map.accent[2]);
  // 승강장 기둥
  for (let i = -3; i <= 3; i++) {
    addPillar(i * 8, -12, 0.8, 4.4, 0x9aa0a8);
    addPillar(i * 8, 12, 0.8, 4.4, 0x9aa0a8);
  }
  // 정차한 열차 (가운데 선로를 가로막는 커다란 상자 두 개)
  addBlock(-14, 0, 18, 5, 3.6, map.accent[0]);
  addBlock(14, 0, 18, 5, 3.6, map.accent[1]);
  // 승강장 벤치 / 매표기
  for (let i = -2; i <= 2; i++) {
    addBlock(i * 12 + 3, -20, 3, 1, 0.7, 0x6b7280);
    addBlock(i * 12 - 3, 20, 3, 1, 0.7, 0x6b7280);
  }
  addBlock(-26, -16, 2, 4, 2.2, map.accent[3]);
  addBlock(26, 16, 2, 4, 2.2, map.accent[3]);
};

// 컨테이너 부두: 컨테이너 더미 + 크레인 다리 + 부두 가장자리
LAYOUTS.harbor = function (map, rs) {
  const cols = [map.accent[0], map.accent[1], map.accent[2], map.accent[3]];
  let n = 0;
  for (let gx = -2; gx <= 2; gx++) {
    for (let gz = -2; gz <= 2; gz++) {
      if (Math.abs(gx) <= 0 && Math.abs(gz) <= 0) continue;   // 가운데는 비운다
      if (rs() < 0.35) continue;                                // 듬성듬성
      const horizontal = rs() < 0.5;
      const x = gx * 11 + (rs() - 0.5) * 3, z = gz * 11 + (rs() - 0.5) * 3;
      const stack = 1 + Math.floor(rs() * 2);                   // 1~2단
      for (let s = 0; s < stack; s++) {
        const m = addBlock(x, z, horizontal ? 7 : 2.8, horizontal ? 2.8 : 7, 2.6, cols[(n++) % 4], s === 0);
        m.position.y = 1.3 + s * 2.6;
      }
    }
  }
  // 크레인 다리 두 개
  [[-24, 0], [24, 0]].forEach(p => {
    addPillar(p[0], p[1] - 3, 0.5, 9, 0xf59e0b);
    addPillar(p[0], p[1] + 3, 0.5, 9, 0xf59e0b);
    addBlock(p[0], p[1], 1, 8, 0.6, 0xf59e0b, false).position.y = 9;
  });
};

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
  clearMarkers();
  if (typeof clearEventsNow === 'function') clearEventsNow();
  if (typeof clearEmotes === 'function') clearEmotes();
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
  detForceMap();
  buildMap(MAPS[mapIndex]);
  curMode = detPickMode(weighted(MODES));
  alertFlag = false;
  spectateTarget = null;

  const ids = players.map((_, i) => i).sort(() => Math.random() - 0.5);
  players.forEach(p => {
    p.alive = true; p.role = 'in'; p.hero = false;
    p.cd = p.cd2 = p.cd3 = 0; p.ammo = 1; p.reload = 0;
    p.coins = 0; p.kills = 0; p.tt = 0; p.tgt = null;
    p.speedT = p.shieldT = p.ghostT = p.dashT = 0;
    p.infected = false; p.bombImmune = 0; p.teleCd = 0; p.padCd = 0;
    p.ivx = p.ivz = 0; p.tSpd = 1; p.tIce = false;
    if (!p.isMe) { if (!p.persona) assignPersona(p); randomLook(p); }
    p.mesh.rotation.set(0, 0, 0);
    p.mesh.visible = true;
    p.lb.visible = !p.isMe;
    const q = randPos();
    p.x = q.x; p.z = q.z; p.y = 0; p.vy = 0;
  });
  assignRoles(ids);
  detForceRole();
  players.forEach(p => { p.startRole = p.role; applyLook(p); });
  if (Math.random() < perkLv('guard') * 0.1 + myPet('shield')) givePower(me, POWERS[1]);

  for (let i = 0; i < 28; i++) spawnCoin();
  for (let i = 0; i < 4 + perkLv('lucky'); i++) spawnPower();
  modeSetup();
  codexSee('map', MAPS[mapIndex].id); codexSee('mode', curMode.id);
  logReset();
  showRoundTip();
  resetEvents();
  state = 'play';
  stTime = curMode.time;
  refreshRoleUi();
  const r = me.role;
  const intro = modeIntroText();
  SBX.banner((r === 'mu' ? '🔪 당신은 <span style="color:#f87171">살인자</span>!' : r === 'sh' ? '🔫 당신은 <span style="color:#60a5fa">보안관</span>!' : '😇 당신은 <span style="color:#86efac">시민</span>')
    + '<br><small style="font-size:14px">' + MAPS[mapIndex].n + ' · ' + curMode.n + '</small>'
    + (intro ? '<br><small style="font-size:12px;opacity:.85">' + intro + '</small>' : ''), 3800);
  Snd.power();
}

// ---------- 처치 / 종료 ----------
function kill(victim, by, how) {
  if (!victim.alive) return;
  if (victim === me && window.SBXA && SBXA.god) return; // 관리자 무적
  if (modeBeforeKill(victim, by, how)) return;
  // 방어막: 찌르기/던진 칼 1회 방어
  if (victim.shieldT > 0 && (how === 'stab' || how === 'throw')) {
    victim.shieldT = 0;
    victim.shieldMesh.visible = false;
    emit(victim.x, 1.4, victim.z, 0x4ac3ff, 14, 6);
    if (victim.isMe) SBX.toast('🛡️ 방어막이 공격을 막았어요!', '#7dd3fc');
    return;
  }
  victim.alive = false;
  if (victim.isMe) netDead(victim, by, how);
  victim.mesh.rotation.x = -Math.PI / 2;
  victim.mesh.position.y = 0.3;
  victim.lb.visible = false;
  alertFlag = true;
  emit(victim.x, 1.2, victim.z, 0xcc2222, 18, 6, 0.8);
  if (by) by.kills++;
  const icon = { shot: ' 🔫', stab: ' 🔪', throw: ' 🗡️', lava: ' 🌋', laser: ' ⚡', bomb: ' 💥', meteor: ' ☄️', leave: ' 🚪' }[how] || ' 🔪';
  addFeed((by ? by.name + ' ➜ ' : '') + victim.name + icon);
  dropMarker(victim.x, victim.z, how === 'lava' ? 0xff7a1a : 0xcc2222);
  if (victim.isMe || (by && by.isMe)) camShake(victim.isMe ? 0.7 : 0.4, 0.35);
  if (by && by.isMe) {
    if (how === 'stab') { S.stabs++; questAdd('stab', 1); }
    else if (how === 'shot') { S.shots++; questAdd('shot', 1); }
    else if (how === 'throw') { S.throwHits++; questAdd('throw', 1); }
  }
  if (how === 'lava' || how === 'laser' || how === 'meteor') Snd.burn(); else Snd.stab();
  if (by && by.isMe) { S.kills++; questAdd('kills', 1); }
  if (victim.isMe) { S.deaths++; SBX.banner('💀 당신은 사망했어요<br><small style="font-size:14px">탭해서 관전 대상 바꾸기</small>', 2600); Snd.lose(); }
  if (by && by.isMe && by.role === 'sh' && victim.role === 'mu') { S.heroKills++; questAdd('hero', 1); }
  if (by && by.isMe && by.hero && victim.role === 'mu') { S.heroKills++; questAdd('hero', 1); }

  afterKill(victim, by, how);
  logKill(victim, by, how);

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
  if (modeCheckWin()) return;
  const murderers = alivePlayers().filter(isMurderer);
  const others = alivePlayers().filter(p => !isMurderer(p));
  if (!murderers.length) return endRound('in');
  if (!others.length) return endRound('mu');
}

function endRound(winner, who) {
  if (state !== 'play') return;
  state = 'end';
  stTime = 8;
  const myRole = me.startRole || me.role;
  let won;
  if (winner === 'me') won = true;
  else if (winner === 'other') won = false;
  else won = (winner === 'mu') === (me.role === 'mu');
  S.rounds++;
  if (won) { S.wins++; questAdd('wins', 1); }
  questAdd('rounds', 1);
  if (curMode.special) questAdd('special', 1);
  if (me.role !== 'mu' && me.alive && !rule('ffa') && !rule('bomb')) questAdd('survive', 1);
  questAdd('coins', me.coins);

  // 보상: 코인 / 경험치 (퍽 반영)
  const bonus = (won ? 15 : 3) + (me.alive ? 4 : 0) + Math.floor(me.kills * 3);
  let got = me.coins + bonus;
  got = Math.floor(got * (1 + 0.08 * perkLv('wallet') + myPet('coin')));
  let xp = 10 + (won ? 20 : 5) + me.kills * 5 + Math.floor(me.coins / 2);
  xp = Math.floor(xp * (1 + 0.08 * perkLv('scholar') + myPet('xp')));
  const before = levelOf(S.xp).lvl;
  S.xp += xp;
  S.coins += got;
  S.best.coins = Math.max(S.best.coins, me.coins);
  const after = levelOf(S.xp).lvl;
  if (after > before) {
    S.coins += 50 * (after - before);
    S.perkPts += after - before;
    SBX.toast('⬆️ 레벨 ' + after + '! 보너스 💰 ' + 50 * (after - before) + ' · 퍽 포인트 +' + (after - before), '#fde047');
  }
  seasonAdd(8 + (won ? 12 : 0) + me.kills * 3);
  recordRound({
    map: curMap.id, mode: curMode.id, role: myRole, won, kills: me.kills,
    coins: me.coins, alive: me.alive, got
  });
  checkAchievements();
  refreshTitles();
  SBX.award(got);
  persist();
  lastResult = {
    winner, won, got, xp, who: who ? who.name : '', mode: curMode.n, map: curMap.n,
    list: players.map(p => ({ name: p.name, role: p.role, alive: p.alive, kills: p.kills, coins: p.coins, me: p.isMe }))
  };
  lastResult.sum = summaryHtml(lastResult);
  if (won) Snd.win(); else Snd.lose();
  showScoreboard();
  refreshCoinUi();
}

// ---------- 전투 ----------
function faceDir(p) { return { x: Math.sin(p.face), z: Math.cos(p.face) }; }

function stab(a) {
  let best = null, bd = 3.3 + (a.isMe ? masteryRange() : 0);
  alivePlayers().forEach(p => {
    if (p === a) return;
    const d = Math.hypot(p.x - a.x, p.z - a.z);
    if (d >= bd) return;
    const f = faceDir(a);
    if (((p.x - a.x) * f.x + (p.z - a.z) * f.z) / (d || 1) > -0.3) { bd = d; best = p; }
  });
  const f = faceDir(a);
  knifeFx(a.x + f.x * 1.2, 1.3, a.z + f.z * 1.2, a.isMe ? KNIVES[S.knife].fx : (a.look ? KNIVES[a.look.knife].fx : null), a.isMe ? KNIVES[S.knife].c : 0xffffff);
  Snd.stab();
  a.showWeaponT = 1;
  if (best && !netHit(a, best, 'stab')) kill(best, a, 'stab');
}

function throwKnife(a) {
  const col = a.isMe ? KNIVES[S.knife].c : (a.look ? KNIVES[a.look.knife].c : 0xffffff);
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
  a.ammo--; a.reload = 1.8 * (a.isMe ? (1 - 0.08 * perkLv('reload')) * masteryReload() : 1);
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
  if (best && netHit(a, best, 'shot')) { /* 맞은 사람이 확인 */ }
  else if (best) {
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
  const dur = def.dur * (p.isMe ? 1 + 0.1 * perkLv('power') + myPet('power') : 1);
  if (def.id === 'speed') p.speedT = dur;
  else if (def.id === 'shield') { p.shieldT = dur; p.shieldMesh.visible = true; }
  else if (def.id === 'ghost') p.ghostT = dur;
  if (p.isMe) { SBX.toast(def.e + ' ' + def.n, '#fde047'); questAdd('power', 1); Snd.power(); codexSee('power', def.id); }
}

// ---------- 봇 AI 보조 ----------
function nearestOf(p, list) {
  let b = null, bd = 1e9;
  list.forEach(o => { const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < bd) { bd = d; b = o; } });
  return { o: b, d: bd };
}

// ---------- 아이템 수집 / 투사체 업데이트 ----------
function updatePickups(dt) {
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i];
    c.m.rotation.z += dt * 3;
    let got = null;
    for (const p of alivePlayers()) {
      const rad = 1.2 * (p.isMe ? 1 + 0.12 * perkLv('magnet') + myPet('magnet') : 1);
      if (Math.hypot(p.x - c.x, p.z - c.z) < rad) { got = p; break; }
    }
    if (got) {
      got.coins++;
      scene.remove(c.m); coins.splice(i, 1);
      if (got.isMe) { Snd.coin(); refreshCoinUi(); }
      if (state === 'play' && coins.length < modeCoinTarget()) spawnCoin();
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
      if (o !== p.by && Math.hypot(o.x - p.x, o.z - p.z) < 1.1) { if (!netHit(p.by, o, 'throw')) kill(o, p.by, 'throw'); hit = true; break; }
    }
    if (!hit) for (const b of walls) if (p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1) hit = true;
    if (hit || p.t <= 0) { scene.remove(p.m); projectiles.splice(i, 1); }
  }
}

/* ============================================================
   모드 확장: 특별 규칙 9종 (감염 / 정전 / 저중력 / 코인 러시 / 난투 / 폭탄 돌리기 ...)
   rules: ffa 난투, bomb 폭탄, infect 감염, dark 정전, lowg 저중력, coinGoal 코인 경쟁, noKill 전투 금지
   ============================================================ */
MODES.length = 0;
MODES.push(
  { id: 'classic', n: '클래식', w: 40, mu: 1, sh: 1, time: 150, spd: 1, desc: '살인자 1 · 보안관 1', rules: {} },
  { id: 'double', n: '더블 살인자', w: 10, mu: 2, sh: 2, time: 170, spd: 1, desc: '살인자 2 · 보안관 2', rules: {} },
  { id: 'rush', n: '속도전', w: 10, mu: 1, sh: 1, time: 110, spd: 1.35, desc: '모두 빠르게! 시간도 짧아요', rules: {} },
  { id: 'infect', n: '🧟 감염', w: 8, mu: 1, sh: 1, time: 140, spd: 1, desc: '살인자에게 찔리면 감염! 보안관이 막아요', rules: { infect: true }, special: true },
  { id: 'dark', n: '🌑 정전', w: 7, mu: 1, sh: 1, time: 150, spd: 1, desc: '불이 꺼졌어요… 가까운 곳만 보여요', rules: { dark: true }, special: true },
  { id: 'lowg', n: '🌙 저중력', w: 7, mu: 1, sh: 1, time: 140, spd: 1, desc: '둥실둥실! 점프가 아주 높아요', rules: { lowg: true }, special: true },
  { id: 'coinrush', n: '🪙 코인 러시', w: 6, mu: 0, sh: 0, time: 80, spd: 1.1, desc: '싸움 금지! 코인을 가장 많이 모으면 승리', rules: { coinGoal: true, noKill: true }, special: true },
  { id: 'arena', n: '⚔️ 난투', w: 6, mu: 0, sh: 0, time: 120, spd: 1.1, desc: '모두가 살인자! 마지막 1명이 승리', rules: { ffa: true }, special: true },
  { id: 'bomb', n: '💣 폭탄 돌리기', w: 6, mu: 0, sh: 0, time: 150, spd: 1.05, desc: '폭탄을 든 사람에게서 도망쳐요. 닿으면 폭탄이 넘어가요!', rules: { bomb: true, noKill: true }, special: true }
);
function rule(name) { return !!(curMode && curMode.rules && curMode.rules[name]); }

// 현재 라운드의 모드 규칙 상태
const ModeState = { bomb: null, bombT: 0, infected: 0, darkLight: null, coinTarget: 40 };

// ---------- 역할 배정 ----------
function assignRoles(ids) {
  let k = 0;
  if (rule('ffa')) {
    players.forEach(p => { p.role = 'mu'; });
    return;
  }
  if (rule('coinGoal') || rule('bomb') || rule('hill')) return; // 모두 시민
  for (let i = 0; i < curMode.mu; i++) players[ids[k++]].role = 'mu';
  for (let i = 0; i < curMode.sh; i++) players[ids[k++]].role = 'sh';
}

// ---------- 라운드 시작 시 규칙 적용 ----------
function modeSetup() {
  ModeState.bomb = null;
  ModeState.bombT = 0;
  ModeState.infected = 0;
  gravity = rule('lowg') ? 6 : 20;
  // 정전: 안개를 아주 짧게, 조명 어둡게
  if (rule('dark')) {
    scene.fog.near = 4;
    scene.fog.far = 22;
    mapLights.forEach(l => { l.intensity = 0.15; });
  }
  if (rule('bomb')) {
    const list = players.slice();
    ModeState.bomb = list[Math.floor(Math.random() * list.length)];
    ModeState.bombT = 14;
    ModeState.bomb.bombImmune = 1.5;
  }
  if (rule('coinGoal')) {
    for (let i = 0; i < 24; i++) spawnCoin();
  }
  if (rule('hill')) hillSetup(); else hillTeardown();
}
// 모드 때문에 코인 개수를 더 늘릴지
function modeCoinTarget() { return rule('coinGoal') ? 40 : 12; }

// ---------- 처치 처리 가로채기 ----------
// 반환값 true 면 원래 kill 로직 중단
function modeBeforeKill(victim, by, how) {
  if (rule('noKill') && how !== 'bomb' && how !== 'lava' && how !== 'laser' && how !== 'meteor') return true;
  if (rule('infect') && how === 'stab' && by && isMurderer(by) && !isMurderer(victim)) {
    // 감염: 죽는 대신 살인자 편이 된다
    if (victim.shieldT > 0) return false; // 방어막이면 원래 로직(방어)
    victim.role = 'mu';
    victim.infected = true;
    victim.hero = false;
    ModeState.infected++;
    emit(victim.x, 1.4, victim.z, 0x65a30d, 20, 6, 0.8);
    addFeed('🧟 ' + victim.name + ' 감염됨!');
    Snd.infect();
    camShake(0.4, 0.3);
    if (victim.isMe) {
      SBX.banner('🧟 감염되었어요!<br><small style="font-size:14px">이제 당신도 살인자예요</small>', 2400);
      refreshRoleUi();
    }
    applyWeapon(victim);
    checkWin();
    return true;
  }
  return false;
}

// ---------- 승패 판정 ----------
// undefined 를 반환하면 기본 규칙 사용
function modeCheckWin() {
  if (rule('ffa')) {
    const alive = alivePlayers();
    if (alive.length <= 1) { endRound(alive[0] && alive[0].isMe ? 'me' : 'other', alive[0]); return true; }
    return true;
  }
  if (rule('bomb')) {
    const alive = alivePlayers();
    if (alive.length <= 1) { endRound(alive[0] && alive[0].isMe ? 'me' : 'other', alive[0]); return true; }
    return true;
  }
  if (rule('coinGoal') || rule('hill')) return true; // 시간 종료 또는 목표 달성으로 종료
  return false;
}
// 시간 종료 시 승자 (null 이면 기본: 시민 승리)
function modeTimeUp() {
  if (rule('coinGoal')) {
    const best = players.slice().sort((a, b) => b.coins - a.coins)[0];
    endRound(best.isMe ? 'me' : 'other', best);
    return true;
  }
  if (rule('hill')) {
    const best = hillLeader();
    endRound(best.isMe ? 'me' : 'other', best);
    return true;
  }
  if (rule('ffa')) {
    const best = alivePlayers().sort((a, b) => b.kills - a.kills)[0];
    endRound(best && best.isMe ? 'me' : 'other', best);
    return true;
  }
  if (rule('bomb')) {
    const alive = alivePlayers().sort((a, b) => b.coins - a.coins);
    endRound(alive[0] && alive[0].isMe ? 'me' : 'other', alive[0]);
    return true;
  }
  return false;
}

// ---------- 폭탄 ----------
const bombMesh = (function () {
  const g = new T.Group();
  const ball = new T.Mesh(new T.SphereGeometry(0.4, 12, 10), new T.MeshLambertMaterial({ color: 0x111827 }));
  g.add(ball);
  const fuse = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.3, 5), new T.MeshLambertMaterial({ color: 0x92400e }));
  fuse.position.y = 0.5;
  g.add(fuse);
  const spark = new T.Mesh(new T.SphereGeometry(0.09, 6, 5), new T.MeshBasicMaterial({ color: 0xff5a1a }));
  spark.position.y = 0.7;
  g.add(spark);
  g.userData.spark = spark;
  g.visible = false;
  scene.add(g);
  return g;
})();
function updateBomb(dt) {
  if (!rule('bomb') || state !== 'play') { bombMesh.visible = false; return; }
  const h = ModeState.bomb;
  if (!h || !h.alive) {
    const list = alivePlayers();
    ModeState.bomb = list[Math.floor(Math.random() * list.length)] || null;
    ModeState.bombT = 12;
    if (ModeState.bomb) ModeState.bomb.bombImmune = 1.5;
    return;
  }
  ModeState.bombT -= dt;
  players.forEach(p => { if (p.bombImmune > 0) p.bombImmune -= dt; });
  bombMesh.visible = true;
  const blink = ModeState.bombT < 4 ? Math.abs(Math.sin(performance.now() / 90)) : 0.6;
  bombMesh.userData.spark.scale.setScalar(0.7 + blink);
  bombMesh.position.set(h.x, 3.6, h.z);
  bombMesh.rotation.y += dt * 3;
  // 닿으면 폭탄 전달
  if (!(h.bombImmune > 0)) {
    for (const o of alivePlayers()) {
      if (o === h || o.bombImmune > 0) continue;
      if (Math.hypot(o.x - h.x, o.z - h.z) < 1.6) {
        ModeState.bomb = o;
        o.bombImmune = 1.2;
        h.bombImmune = 1.2;
        ModeState.bombT = Math.min(14, ModeState.bombT + 2.5);
        emit(o.x, 2, o.z, 0xff5a1a, 12, 5, 0.5);
        Snd.tick();
        if (o.isMe) SBX.toast('💣 폭탄이 넘어왔어요! 도망쳐서 넘기세요', '#fca5a5');
        break;
      }
    }
  }
  if (ModeState.bombT <= 0) {
    emit(h.x, 1.5, h.z, 0xff5a1a, 30, 9, 0.9);
    emit(h.x, 1.5, h.z, 0xfde047, 20, 7, 0.7);
    camShake(0.9, 0.5);
    Snd.boom();
    addFeed('💥 ' + h.name + ' 폭발!');
    kill(h, null, 'bomb');
    ModeState.bomb = null;
    ModeState.bombT = 10;
    const list = alivePlayers();
    if (list.length > 1) {
      ModeState.bomb = list[Math.floor(Math.random() * list.length)];
      ModeState.bomb.bombImmune = 2;
    }
  }
}

// ---------- 코인 러시: 목표 달성 확인 ----------
function updateCoinRush() {
  if (!rule('coinGoal') || state !== 'play') return;
  for (const p of players) {
    if (p.coins >= ModeState.coinTarget) { endRound(p.isMe ? 'me' : 'other', p); return; }
  }
}

// ---------- 모드별 HUD 문구 ----------
function modeHudText() {
  if (netRound) return '👥 방 경기 · 생존 ' + alivePlayers().length + '/' + players.length;
  if (rule('bomb') && ModeState.bomb) {
    const mine = ModeState.bomb === me;
    return (mine ? '💣 당신이 폭탄 보유! ' : '💣 ' + ModeState.bomb.name + ' · ') + Math.max(0, Math.ceil(ModeState.bombT)) + 's';
  }
  if (rule('coinGoal')) {
    const lead = players.slice().sort((a, b) => b.coins - a.coins)[0];
    return '🪙 1위 ' + lead.name + ' ' + lead.coins + ' / 목표 ' + ModeState.coinTarget + ' · 나 ' + me.coins;
  }
  if (rule('hill')) return hillHud();
  if (rule('infect')) return '🧟 감염자 ' + players.filter(p => p.alive && isMurderer(p)).length + '명';
  if (rule('ffa')) return '⚔️ 남은 인원 ' + alivePlayers().length + ' · 내 처치 ' + me.kills;
  return '';
}

// ---------- 모드 설명 카드 (라운드 시작 배너에 사용) ----------
function modeIntroText() {
  const tips = {
    classic: '살인자를 찾아요! 코인을 모으며 눈치껏 움직여요.',
    double: '살인자가 둘이에요. 서로 정체를 알아요.',
    rush: '모두 빨라요! 거리를 넉넉히 두세요.',
    infect: '찔린 사람은 감염되어 살인자 편이 돼요.',
    dark: '시야가 좁아요. 소리와 미니맵을 믿으세요.',
    lowg: '점프로 장애물 위를 넘나들 수 있어요.',
    coinrush: '누가 먼저 ' + ModeState.coinTarget + '개를 모을까요?',
    arena: '모두가 적! 칼과 대시를 마음껏 쓰세요.',
    bomb: '폭탄을 가진 사람은 다른 사람과 닿아서 넘겨요.',
    hill: '빛나는 원에 혼자 서면 점수! 겹치면 아무도 못 얻어요.'
  };
  return tips[curMode.id] || '';
}

/* ============================================================
   봇 AI 확장: 성격 / 난이도 / 폭탄 / 난투 / 위험 지형 회피
   ============================================================ */
const PERSONAS = [
  { id: 'coward', n: '겁쟁이', brave: 0.05, greed: 0.4, aggr: 0.2, react: 1.3, emote: ['😱', '🙏', '😭'] },
  { id: 'hero', n: '용사', brave: 0.95, greed: 0.3, aggr: 0.6, react: 0.9, emote: ['😎', '👍', '🔥'] },
  { id: 'greedy', n: '욕심쟁이', brave: 0.5, greed: 1.0, aggr: 0.3, react: 1.0, emote: ['🤑', '⭐', '😄'] },
  { id: 'sneaky', n: '음흉한', brave: 0.4, greed: 0.5, aggr: 0.5, react: 0.8, emote: ['🤫', '😈', '🤔'] },
  { id: 'hunter', n: '추적자', brave: 0.8, greed: 0.2, aggr: 1.0, react: 0.7, emote: ['🔪', '💀', '😡'] },
  { id: 'chaotic', n: '막무가내', brave: 0.6, greed: 0.6, aggr: 0.7, react: 1.1, emote: ['😛', '👏', '😄', '😡'] }
];
const DIFFS = [
  { n: '쉬움', aim: 0.25, react: 1.5, speed: 0.9 },
  { n: '보통', aim: 0.5, react: 1.0, speed: 1.0 },
  { n: '어려움', aim: 0.8, react: 0.65, speed: 1.08 }
];
function diffDef() { return DIFFS[Math.max(0, Math.min(2, Det.cs ? Det.cs.diff : S.set.diff === undefined ? 1 : S.set.diff))]; }

function assignPersona(p) {
  const d = pick(PERSONAS);
  p.persona = d;
  p.brave = Math.max(0, Math.min(1, d.brave + rand(-0.15, 0.15)));
  p.greed = Math.max(0, Math.min(1, d.greed + rand(-0.15, 0.15)));
}

// ---------- 이동 (지형 속도 / 위험 지형 회피) ----------
function moveBot(p, tx, tz, sp, dt) {
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
  if (d < 0.4) { p.spd = 0; return; }
  const spd = sp * (p.tSpd || 1) * diffDef().speed * (p.slowT > 0 ? 0.45 : 1);
  const ux = dx / d, uz = dz / d;
  let pr = { x: p.x + ux * spd * dt, z: p.z + uz * spd * dt };
  // 용암/레이저로 들어가는 방향이면 옆으로 비껴간다
  if (inDanger(pr.x, pr.z, 0.8)) {
    const sx = { x: p.x + -uz * spd * dt, z: p.z + ux * spd * dt };
    const sy = { x: p.x + uz * spd * dt, z: p.z + -ux * spd * dt };
    if (!inDanger(sx.x, sx.z, 0.8)) pr = sx;
    else if (!inDanger(sy.x, sy.z, 0.8)) pr = sy;
    else { p.spd = 0; p.tt = 0; return; }
  }
  // 얼음: 미끄러지듯 이전 속도를 일부 유지
  if (p.tIce) {
    p.ivx = (p.ivx || 0) * 0.92 + ux * spd * 0.08;
    p.ivz = (p.ivz || 0) * 0.92 + uz * spd * 0.08;
    pr = { x: p.x + p.ivx * dt, z: p.z + p.ivz * dt };
  } else { p.ivx = ux * spd; p.ivz = uz * spd; }
  SBX.collide(pr, walls, 0.6);
  p.x = Math.max(-AR + 1, Math.min(AR - 1, pr.x));
  p.z = Math.max(-AR + 1, Math.min(AR - 1, pr.z));
  p.spd = spd;
  if (!isMurderer(p) || rule('bomb')) p.face = Math.atan2(dx, dz);
  p.mface = Math.atan2(dx, dz);
  // 막혔을 때 가끔 점프
  if (p.y <= 0.01 && Math.random() < 0.004) p.vy = 7;
}

// ---------- 살인자 ----------
function botMurderer(p, dt) {
  const df = diffDef();
  let others = alivePlayers().filter(o => o !== p && !isMurderer(o) && !o.hidden);
  if (rule('ffa')) others = alivePlayers().filter(o => o !== p && !o.hidden);
  const sp = 5.2 * curMode.spd * (p.speedT > 0 ? 1.4 : 1);
  let n = nearestOf(p, others);
  if (!n.o) return;
  const per = p.persona || PERSONAS[0];

  // 음흉한 살인자: 주변에 다른 사람이 없을 때만 달려든다
  if (per.id === 'sneaky' && !rule('ffa')) {
    const witnesses = others.filter(o => o !== n.o && Math.hypot(o.x - n.o.x, o.z - n.o.z) < 9).length;
    if (witnesses > 0 && n.d > 4) {
      // 가장 외톨이인 사람을 노린다
      let best = null, bs = 1e9;
      others.forEach(o => {
        const near = others.filter(q => q !== o && Math.hypot(q.x - o.x, q.z - o.z) < 9).length;
        const score = near * 10 + Math.hypot(o.x - p.x, o.z - p.z);
        if (score < bs) { bs = score; best = o; }
      });
      if (best) n = { o: best, d: Math.hypot(best.x - p.x, best.z - p.z) };
    }
  }
  p.face = Math.atan2(n.o.x - p.x, n.o.z - p.z);
  moveBot(p, n.o.x, n.o.z, sp * (0.9 + per.aggr * 0.2), dt);
  const rt = df.react * per.react;
  if (n.d < 2.6 && p.cd <= 0) { p.cd = 1.1 * rt; stab(p); }
  else if (n.d > 5 && n.d < 18 && p.cd2 <= 0 && Math.random() < 0.012 * per.aggr) { p.cd2 = 4; throwKnife(p); }
  else if (n.d > 8 && n.d < 14 && p.cd3 <= 0 && Math.random() < 0.01 * per.aggr) { p.cd3 = 6; dash(p); }
}

// ---------- 보안관 ----------
function botGunner(p, dt) {
  const df = diffDef();
  const mus = alivePlayers().filter(o => isMurderer(o) && !o.hidden);
  const n = nearestOf(p, mus);
  const sp = 4.8 * curMode.spd;
  if (!n.o) return;
  p.face = Math.atan2(n.o.x - p.x, n.o.z - p.z);
  if (n.d < 18) {
    p.spd = 0;
    if (p.ammo > 0 && p.cd <= 0) {
      p.cd = 1.6 * df.react;
      if (Math.random() < df.aim) shoot(p);
      else { p.ammo--; p.reload = 1.8; Snd.shot(); }
    }
  } else moveBot(p, n.o.x, n.o.z, sp, dt);
}

// ---------- 시민 ----------
function botInnocent(p, dt) {
  const sp = 4.6 * curMode.spd * (p.speedT > 0 ? 1.4 : 1);
  const mus = alivePlayers().filter(o => isMurderer(o) && !o.hidden);
  const n = nearestOf(p, mus);
  const fear = 6 + (1 - p.brave) * 4;
  // 도망
  if (n.o && (alertFlag || rule('infect')) && n.d < fear) {
    const dx = p.x - n.o.x, dz = p.z - n.o.z, l = Math.hypot(dx, dz) || 1;
    moveBot(p, p.x + dx / l * 6, p.z + dz / l * 6, sp * 1.1, dt);
    if (p.persona && Math.random() < 0.002) botEmote(p, p.persona.emote[0]);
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
    coins.forEach(c => { const d = Math.hypot(c.x - p.x, c.z - p.z) + Math.random() * 8 * (1.2 - p.greed); if (d < bd) { bd = d; best = c; } });
    powerUps.forEach(c => { const d = Math.hypot(c.x - p.x, c.z - p.z) * (0.6 + p.greed * 0.3); if (d < bd) { bd = d; best = c; } });
    p.tgt = best ? { x: best.x, z: best.z } : randPos();
    p.tt = 2 + Math.random() * 2;
  }
  moveBot(p, p.tgt.x, p.tgt.z, sp, dt);
}

// ---------- 폭탄 돌리기 ----------
function botBomb(p, dt) {
  const sp = 5 * curMode.spd;
  const holder = ModeState.bomb;
  if (holder === p) {
    // 가장 가까운 사람에게 달려가 폭탄을 넘긴다
    const others = alivePlayers().filter(o => o !== p && !(o.bombImmune > 0));
    const n = nearestOf(p, others);
    if (n.o) { p.face = Math.atan2(n.o.x - p.x, n.o.z - p.z); moveBot(p, n.o.x, n.o.z, sp * 1.12, dt); }
    return;
  }
  if (holder && holder.alive) {
    const dx = p.x - holder.x, dz = p.z - holder.z, d = Math.hypot(dx, dz);
    if (d < 11) {
      const l = d || 1;
      // 벽에 몰리지 않게 중앙 쪽으로 살짝 치우친다
      const cx = -p.x * 0.05, cz = -p.z * 0.05;
      moveBot(p, p.x + dx / l * 6 + cx, p.z + dz / l * 6 + cz, sp * 1.1, dt);
      return;
    }
  }
  botInnocent(p, dt);
}

// ---------- 총괄 ----------
function botAI(p, dt) {
  if (p.blindT > 0 && !isMurderer(p)) {
    // 연막 속: 앞이 안 보여 허둥댄다
    p.blindA = (p.blindA === undefined || Math.random() < dt * 0.8) ? rand(0, 6.28) : p.blindA;
    moveBot(p, p.x + Math.cos(p.blindA) * 3, p.z + Math.sin(p.blindA) * 3, 2.6, dt);
    return;
  }
  if (rule('bomb')) botBomb(p, dt);
  else if (rule('hill')) botHill(p, dt);
  else if (rule('coinGoal')) botInnocent(p, dt);
  else if (isMurderer(p)) botMurderer(p, dt);
  else if (hasGun(p) && (alertFlag || rule('infect'))) botGunner(p, dt);
  else botInnocent(p, dt);
  // 총 줍기 (봇)
  if (gunDrop && !isMurderer(p) && !p.hero && p.role === 'in' && Math.hypot(gunDrop.x - p.x, gunDrop.z - p.z) < 1.5) {
    p.hero = true;
    scene.remove(gunDrop.m);
    gunDrop = null;
    applyWeapon(p);
  }
}

// ---------- 봇 이모트 (이모트 파일의 emoteSay 를 사용) ----------
function botEmote(p, glyph) {
  if (typeof emoteSay === 'function') emoteSay(p, glyph);
}
// 가끔 분위기에 맞는 이모트를 보낸다
function botChatter(dt) {
  if (state !== 'play') return;
  players.forEach(p => {
    if (p.isMe || !p.alive || !p.persona) return;
    p.chatT = (p.chatT === undefined ? rand(6, 20) : p.chatT) - dt;
    if (p.chatT <= 0) {
      p.chatT = rand(14, 40);
      botEmote(p, pick(p.persona.emote));
    }
  });
}

/* ============================================================
   라운드 이벤트: 보급 상자 / 운석 / 코인 비 / 보안관 탐지 / 안개 / 점프대 대폭발
   일정 간격으로 무작위 이벤트가 발생해 라운드에 변화를 준다.
   ============================================================ */
const ROUND_EVENTS = [
  { id: 'supply', n: '📦 보급 상자', w: 30, ok: () => true },
  { id: 'meteor', n: '☄️ 운석 낙하', w: 18, ok: () => !rule('noKill') },
  { id: 'coinrain', n: '🪙 코인 비', w: 22, ok: () => true },
  { id: 'ping', n: '📡 보안관 탐지', w: 10, ok: () => curMode.sh > 0 && !rule('infect') },
  { id: 'speedwave', n: '⚡ 속도 파동', w: 12, ok: () => true },
  { id: 'fog', n: '🌫️ 짙은 안개', w: 8, ok: () => !rule('dark') }
];
const EventState = { next: 25, crates: [], warns: [], pingT: 0, fogT: 0, fogBase: null };

function resetEvents() {
  EventState.next = rand(22, 34);
  EventState.crates.forEach(c => disposeGroup(c.m));
  EventState.crates.length = 0;
  EventState.warns.forEach(w => disposeGroup(w.m));
  EventState.warns.length = 0;
  EventState.pingT = 0;
  EventState.fogT = 0;
}

function pickEvent() {
  const list = ROUND_EVENTS.filter(e => e.ok());
  return weighted(list);
}
function startEvent(ev) {
  SBX.toast('이벤트! ' + ev.n, '#fbbf24');
  Snd.warn();
  if (ev.id === 'supply') spawnCrate();
  else if (ev.id === 'meteor') spawnMeteors(5 + Math.floor(rand(0, 3)));
  else if (ev.id === 'coinrain') { for (let i = 0; i < 18; i++) spawnCoin(); }
  else if (ev.id === 'ping') EventState.pingT = 9;
  else if (ev.id === 'speedwave') players.forEach(p => { if (p.alive) givePower(p, POWERS[0]); });
  else if (ev.id === 'fog') {
    EventState.fogT = 14;
    EventState.fogBase = { near: scene.fog.near, far: scene.fog.far };
  }
}

// ---------- 보급 상자 ----------
function spawnCrate() {
  const q = randPos(6);
  const g = new T.Group();
  const box = new T.Mesh(new T.BoxGeometry(1.2, 1.2, 1.2), new T.MeshLambertMaterial({ color: 0xfbbf24, emissive: 0x6b4400 }));
  box.position.y = 0.6;
  g.add(box);
  const beam = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 40, 8), new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.35 }));
  beam.position.y = 20;
  g.add(beam);
  g.position.set(q.x, 0, q.z);
  scene.add(g);
  EventState.crates.push({ m: g, x: q.x, z: q.z, life: 40 });
  addFeed('📦 보급 상자가 떨어졌어요!');
}
function openCrate(p, crate) {
  emit(crate.x, 1, crate.z, 0xfde047, 22, 7, 0.8);
  p.coins += 10;
  givePower(p, pick(POWERS));
  if (p.isMe) { SBX.toast('📦 보급 상자! 🪙 +10 + 파워업', '#fde047'); Snd.level(); refreshCoinUi(); }
  disposeGroup(crate.m);
}

// ---------- 운석 ----------
function spawnMeteors(n) {
  for (let i = 0; i < n; i++) {
    const q = randPos(3);
    const m = new T.Mesh(new T.RingGeometry(1.7, 2.2, 24), new T.MeshBasicMaterial({ color: 0xff3b2a, transparent: true, opacity: 0.8, side: T.DoubleSide }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(q.x, 0.08, q.z);
    scene.add(m);
    const rock = new T.Mesh(new T.DodecahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0x7a2e1a, emissive: 0xaa3a10 }));
    rock.position.set(q.x, 30, q.z);
    scene.add(rock);
    EventState.warns.push({ m: m, rock, x: q.x, z: q.z, t: 2.6 + i * 0.35 });
  }
}
function impactMeteor(w) {
  emit(w.x, 0.8, w.z, 0xff7a1a, 30, 9, 0.9);
  emit(w.x, 0.8, w.z, 0xfde047, 16, 7, 0.6);
  camShake(Math.max(0.2, 0.8 - Math.hypot(w.x - me.x, w.z - me.z) / 40), 0.4);
  Snd.boom();
  alivePlayers().forEach(p => {
    if (Math.hypot(p.x - w.x, p.z - w.z) < 2.3 && p.y < 1.5) kill(p, null, 'meteor');
  });
  dropMarker(w.x, w.z, 0x7a2e1a);
}

// ---------- 업데이트 ----------
function updateEvents(dt) {
  if (state !== 'play') return;
  EventState.next -= dt;
  if (EventState.next <= 0) {
    EventState.next = rand(24, 40);
    startEvent(pickEvent());
  }
  // 상자 줍기
  for (let i = EventState.crates.length - 1; i >= 0; i--) {
    const c = EventState.crates[i];
    c.life -= dt;
    c.m.rotation.y += dt * 1.5;
    let got = null;
    for (const p of alivePlayers()) if (Math.hypot(p.x - c.x, p.z - c.z) < 1.6) { got = p; break; }
    if (got) { openCrate(got, c); EventState.crates.splice(i, 1); }
    else if (c.life <= 0) { disposeGroup(c.m); EventState.crates.splice(i, 1); }
  }
  // 운석
  for (let i = EventState.warns.length - 1; i >= 0; i--) {
    const w = EventState.warns[i];
    w.t -= dt;
    w.m.material.opacity = 0.4 + Math.abs(Math.sin(performance.now() / 120)) * 0.5;
    w.rock.position.y = Math.max(0.6, 30 * Math.max(0, w.t) / 2.6);
    w.rock.rotation.x += dt * 3;
    if (w.t <= 0) {
      impactMeteor(w);
      disposeGroup(w.m);
      disposeGroup(w.rock);
      EventState.warns.splice(i, 1);
    }
  }
  if (EventState.pingT > 0) EventState.pingT -= dt;
  if (EventState.fogT > 0) {
    EventState.fogT -= dt;
    const k = EventState.fogT > 0 ? 1 : 0;
    scene.fog.near = EventState.fogBase.near * (k ? 0.25 : 1);
    scene.fog.far = EventState.fogBase.far * (k ? 0.45 : 1);
  }
}
// 라운드가 끝나면 남은 이벤트 정리
function clearEventsNow() {
  resetEvents();
  if (EventState.fogBase) { scene.fog.near = EventState.fogBase.near; scene.fog.far = EventState.fogBase.far; EventState.fogBase = null; }
}
/* ============================================================
   살인자 스킬 — 세 번째 버튼(Q)에 장착하는 기술
   대시 · 순간이동 · 기척 감지 · 연막탄 · 덫
   레벨이 오르면 하나씩 열려요. 메뉴 ➜ 🧰 스킬·숙련 에서 고릅니다.
   ============================================================ */
const SKILLS = [
  { id: 'dash', n: '대시', e: '💨', cd: 6, lvl: 1, desc: '바라보는 방향으로 빠르게 돌진해요.', net: true },
  { id: 'blink', n: '순간이동', e: '🌀', cd: 9, lvl: 3, desc: '바라보는 방향으로 최대 7칸 순간이동해요. 벽은 통과하지 못해요.', net: true },
  { id: 'sense', n: '기척 감지', e: '👁️', cd: 14, lvl: 5, desc: '4초 동안 가까운 사람 3명이 벽 너머로도 보여요.', net: true },
  { id: 'smoke', n: '연막탄', e: '🌫️', cd: 16, lvl: 7, desc: '6초 동안 연막이 깔려요. 연막 안의 봇은 앞을 보지 못해요. (연습 경기 전용)', net: false },
  { id: 'trap', n: '덫', e: '🪤', cd: 18, lvl: 9, desc: '바닥에 덫을 놓아요. 밟은 봇은 3초 느려지고 위치가 드러나요. (연습 경기 전용)', net: false }
];
const SKILL_MAP = {};
SKILLS.forEach(s => { SKILL_MAP[s.id] = s; });

const SkillState = { traps: [], smokes: [], marks: [], senseT: 0, senseMarks: [] };
const skillGeo = {
  ring: new T.TorusGeometry(0.55, 0.06, 6, 20),
  smoke: new T.SphereGeometry(1, 14, 10),
  trap: new T.CylinderGeometry(0.7, 0.7, 0.06, 14)
};

function skillUnlocked(id) {
  const s = SKILL_MAP[id];
  return !!s && levelOf(S.xp).lvl >= s.lvl;
}
function currentSkill() {
  const s = SKILL_MAP[S.skill];
  return s && skillUnlocked(s.id) ? s : SKILLS[0];
}
function skillCooldown(s) {
  return s.cd * (1 - 0.08 * perkLv('dasher'));
}
function skillLabel() {
  const s = currentSkill();
  return s.e + '<br>' + s.n;
}
function selectSkill(id) {
  if (!skillUnlocked(id)) { Snd.deny(); return false; }
  S.skill = id;
  codexSee('skill', id);
  refreshRoleUi();
  persist();
  Snd.click();
  return true;
}

// 내가 쓰는 스킬 (a3 버튼)
function useSkill(p) {
  const s = currentSkill();
  if (netRound && !s.net) {
    SBX.toast('🚫 친구와 하는 방에서는 쓸 수 없는 스킬이에요 (연습 경기 전용)');
    p.cd3 = 1;
    return false;
  }
  p.cd3 = skillCooldown(s);
  codexSee('skill', s.id);
  questAdd('skill', 1);
  const f = faceDir(p);
  if (s.id === 'dash') dash(p);
  else if (s.id === 'blink') skillBlink(p, f);
  else if (s.id === 'sense') skillSense(p);
  else if (s.id === 'smoke') skillSmoke(p);
  else if (s.id === 'trap') skillTrap(p);
  return true;
}

// 순간이동: 0.5칸씩 앞으로 가면서 벽에 닿으면 멈춘다
function skillBlink(p, f) {
  const from = { x: p.x, z: p.z };
  let cur = { x: p.x, z: p.z };
  for (let i = 0; i < 14; i++) {
    const next = { x: cur.x + f.x * 0.5, z: cur.z + f.z * 0.5 };
    const probe = { x: next.x, z: next.z };
    SBX.collide(probe, walls, 0.6);
    if (Math.hypot(probe.x - next.x, probe.z - next.z) > 0.02) break;
    if (Math.abs(next.x) > AR - 1 || Math.abs(next.z) > AR - 1) break;
    cur = next;
  }
  emit(from.x, 1.1, from.z, 0xa855f7, 16, 4, 0.6);
  p.x = cur.x; p.z = cur.z;
  emit(p.x, 1.1, p.z, 0xc084fc, 16, 4, 0.6);
  Snd.tele();
  if (Math.hypot(cur.x - from.x, cur.z - from.z) < 1) SBX.toast('🌀 바로 앞이 벽이에요');
}

// 기척 감지: 가장 가까운 3명에게 벽을 뚫고 보이는 고리를 붙인다
function skillSense(p) {
  clearSenseMarks();
  const list = alivePlayers().filter(o => o !== p).sort((a, b) =>
    Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, 3);
  list.forEach(o => {
    const m = new T.Mesh(skillGeo.ring, new T.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.85, depthTest: false }));
    m.rotation.x = Math.PI / 2;
    m.renderOrder = 20;
    scene.add(m);
    SkillState.senseMarks.push({ m, who: o });
  });
  SkillState.senseT = 4;
  Snd.warn();
  SBX.toast('👁️ 가까운 ' + list.length + '명의 기척이 느껴져요');
}
function clearSenseMarks() {
  SkillState.senseMarks.forEach(k => { scene.remove(k.m); k.m.material.dispose(); });
  SkillState.senseMarks.length = 0;
  SkillState.senseT = 0;
}

// 연막: 반투명 구. 안에 있는 봇은 blindT 가 계속 갱신된다
function skillSmoke(p) {
  const m = new T.Mesh(skillGeo.smoke, new T.MeshBasicMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.5, depthWrite: false }));
  m.position.set(p.x, 1.4, p.z);
  m.scale.setScalar(0.4);
  scene.add(m);
  SkillState.smokes.push({ m, x: p.x, z: p.z, t: 6, r: 4.2 });
  emit(p.x, 1.2, p.z, 0xd1d5db, 22, 3, 0.9);
  Snd.boom();
}

// 덫: 1초 뒤부터 발동, 20초 뒤 사라짐
function skillTrap(p) {
  const m = new T.Mesh(skillGeo.trap, new T.MeshBasicMaterial({ color: 0xb91c1c, transparent: true, opacity: 0.55 }));
  m.position.set(p.x, 0.05, p.z);
  scene.add(m);
  SkillState.traps.push({ m, x: p.x, z: p.z, arm: 1, life: 20 });
  Snd.pad();
  SBX.toast('🪤 덫을 놓았어요');
}

function slowAndMark(o) {
  o.slowT = 3;
  addMarkRing(o, 3);
  emit(o.x, 0.6, o.z, 0xef4444, 14, 4, 0.6);
}
function addMarkRing(o, sec) {
  const m = new T.Mesh(skillGeo.ring, new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.9, depthTest: false }));
  m.rotation.x = Math.PI / 2;
  m.renderOrder = 20;
  scene.add(m);
  SkillState.marks.push({ m, who: o, t: sec });
}

function updateSkills(dt) {
  if (state !== 'play') { if (SkillState.traps.length || SkillState.smokes.length || SkillState.marks.length || SkillState.senseMarks.length) clearSkillsNow(); return; }
  // 감지 고리
  if (SkillState.senseT > 0) {
    SkillState.senseT -= dt;
    SkillState.senseMarks.forEach(k => {
      k.m.visible = k.who.alive;
      k.m.position.set(k.who.x, 2.5 + Math.sin(performance.now() / 160) * 0.12, k.who.z);
      k.m.rotation.z += dt * 3;
    });
    if (SkillState.senseT <= 0) clearSenseMarks();
  }
  // 덫
  for (let i = SkillState.traps.length - 1; i >= 0; i--) {
    const tr = SkillState.traps[i];
    tr.life -= dt;
    if (tr.arm > 0) { tr.arm -= dt; tr.m.material.opacity = 0.25; } else tr.m.material.opacity = 0.45 + Math.sin(performance.now() / 150) * 0.15;
    let hit = null;
    if (tr.arm <= 0) {
      for (const o of alivePlayers()) {
        if (isMurderer(o)) continue;
        if (Math.hypot(o.x - tr.x, o.z - tr.z) < 1.1) { hit = o; break; }
      }
    }
    if (hit) { slowAndMark(hit); Snd.warn(); questAdd('trap', 1); }
    if (hit || tr.life <= 0) { scene.remove(tr.m); tr.m.material.dispose(); SkillState.traps.splice(i, 1); }
  }
  // 연막
  for (let i = SkillState.smokes.length - 1; i >= 0; i--) {
    const sm = SkillState.smokes[i];
    sm.t -= dt;
    const grow = Math.min(1, (6 - sm.t) / 0.6);
    sm.m.scale.setScalar(sm.r * (0.4 + 0.6 * grow));
    sm.m.material.opacity = Math.max(0, Math.min(0.5, sm.t / 1.2 * 0.5));
    players.forEach(o => {
      if (o.isMe || !o.alive || o.remote) return;
      if (Math.hypot(o.x - sm.x, o.z - sm.z) < sm.r) o.blindT = 0.4;
    });
    if (sm.t <= 0) { scene.remove(sm.m); sm.m.material.dispose(); SkillState.smokes.splice(i, 1); }
  }
  // 표시 고리
  for (let i = SkillState.marks.length - 1; i >= 0; i--) {
    const k = SkillState.marks[i];
    k.t -= dt;
    k.m.position.set(k.who.x, 2.5, k.who.z);
    k.m.rotation.z += dt * 4;
    if (k.t <= 0 || !k.who.alive) { scene.remove(k.m); k.m.material.dispose(); SkillState.marks.splice(i, 1); }
  }
  players.forEach(o => { if (o.slowT > 0) o.slowT -= dt; if (o.blindT > 0) o.blindT -= dt; });
}
function clearSkillsNow() {
  SkillState.traps.forEach(t => { scene.remove(t.m); t.m.material.dispose(); });
  SkillState.smokes.forEach(t => { scene.remove(t.m); t.m.material.dispose(); });
  SkillState.marks.forEach(t => { scene.remove(t.m); t.m.material.dispose(); });
  SkillState.traps.length = SkillState.smokes.length = SkillState.marks.length = 0;
  clearSenseMarks();
  players.forEach(o => { o.slowT = 0; o.blindT = 0; });
}
/* ============================================================
   무기 숙련도 — 쓰는 칼/총마다 처치 수가 쌓이고 단계가 올라가요
   칼: 단계마다 찌르기 사거리 +0.04 · 총: 단계마다 장전 −4%
   단계가 오르면 코인 보상, 최고 단계(10)에는 칭호도 열려요.
   ============================================================ */
const MASTERY_STEPS = [3, 8, 15, 25, 40, 60, 85, 115, 150, 200];
const MASTERY_MAX = MASTERY_STEPS.length;
const MASTERY_TITLES = { knife: '칼잡이', gun: '명사수' };

function masteryKey(kind, id) { return kind + id; }
function masteryRec(kind, id) {
  const k = masteryKey(kind, id);
  return S.mastery[k] || (S.mastery[k] = { k: 0 });
}
function masteryLevelOf(kills) {
  let lv = 0;
  while (lv < MASTERY_MAX && kills >= MASTERY_STEPS[lv]) lv++;
  return lv;
}
function masteryInfo(kind, id) {
  const rec = S.mastery[masteryKey(kind, id)] || { k: 0 };
  const lv = masteryLevelOf(rec.k);
  const prev = lv > 0 ? MASTERY_STEPS[lv - 1] : 0;
  const next = lv < MASTERY_MAX ? MASTERY_STEPS[lv] : null;
  return { kills: rec.k, lv, prev, next, pct: next ? (rec.k - prev) / (next - prev) * 100 : 100 };
}
function masteryRange() { return me ? 0.04 * masteryInfo('knife', S.knife).lv : 0; }
function masteryReload() { return 1 - 0.04 * masteryInfo('gun', S.gun).lv; }

// 처치할 때 부른다
function masteryKill(by, how) {
  if (!by || !by.isMe) return;
  const kind = how === 'shot' ? 'gun' : (how === 'stab' || how === 'throw') ? 'knife' : null;
  if (!kind) return;
  const id = kind === 'gun' ? S.gun : S.knife;
  const rec = masteryRec(kind, id);
  const before = masteryLevelOf(rec.k);
  rec.k++;
  const after = masteryLevelOf(rec.k);
  if (after > before) {
    const reward = 20 * after;
    S.coins += reward;
    const nm = (kind === 'gun' ? GUNS[id] : KNIVES[id]).n;
    SBX.toast('🎖️ ' + nm + ' 숙련 ' + after + '단계! 보너스 🪙 ' + reward, '#fde047');
    Snd.level();
    if (after === MASTERY_MAX) SBX.toast('🏅 ' + nm + ' 숙련 완료!', '#fbbf24');
    refreshCoinUi();
  }
}
function masteryTotals() {
  let max = 0, total = 0, mastered = 0;
  Object.keys(S.mastery).forEach(k => {
    const lv = masteryLevelOf(S.mastery[k].k);
    max = Math.max(max, lv); total += S.mastery[k].k;
    if (lv >= MASTERY_MAX) mastered++;
  });
  return { max, total, mastered };
}
ACHIEVEMENTS.push(
  { id: 'a_mast3', t: '무기 숙련 3단계', test: s => Object.keys(s.mastery || {}).some(k => masteryLevelOf(s.mastery[k].k) >= 3), r: 200 },
  { id: 'a_mast7', t: '무기 숙련 7단계', test: s => Object.keys(s.mastery || {}).some(k => masteryLevelOf(s.mastery[k].k) >= 7), r: 600 },
  { id: 'a_mast10', t: '무기 숙련 10단계', test: s => Object.keys(s.mastery || {}).some(k => masteryLevelOf(s.mastery[k].k) >= MASTERY_MAX), r: 1500 }
);

// ---------- 처치 뒤 공통 훅 (kill() 끝에서 부름) ----------
const DeathInfo = { by: null, how: '', t: 0, victimName: '' };
function afterKill(victim, by, how) {
  masteryKill(by, how);
  if (victim.isMe) {
    DeathInfo.by = by; DeathInfo.how = how; DeathInfo.t = performance.now();
    DeathInfo.victimName = victim.name;
  }
  if (by && by.isMe && how === 'throw') codexSee('misc', 'throw');
  if (by && isMurderer(by)) codexSee('misc', 'murder');
}
function deathCause() {
  if (!DeathInfo.t) return '';
  const how = { stab: '칼에 찔렸어요 🔪', shot: '총에 맞았어요 🔫', throw: '날아온 칼에 맞았어요 🗡️', lava: '용암에 빠졌어요 🌋', laser: '레이저에 맞았어요 ⚡', bomb: '폭탄이 터졌어요 💥', meteor: '운석에 맞았어요 ☄️' }[DeathInfo.how] || '쓰러졌어요';
  return (DeathInfo.by ? DeathInfo.by.name + '에게 ' : '') + how;
}
/* ============================================================
   👑 왕관 언덕 — 새 모드
   빛나는 원 안에 혼자 서 있으면 1초에 1점! 여럿이 겹치면 아무도 점수를 못 얻어요.
   18초마다 언덕이 다른 곳으로 옮겨가요. 먼저 40점을 얻거나, 시간이 끝났을 때 1등이 승리!
   싸움은 금지라서 밀고 당기는 눈치 싸움이에요. (연습 경기에서 나와요)
   ============================================================ */
MODES.push({ id: 'hill', n: '👑 왕관 언덕', w: 6, mu: 0, sh: 0, time: 110, spd: 1.1, desc: '원 안에 혼자 서면 점수! 먼저 40점', rules: { hill: true, noKill: true }, special: true });
const HILL_GOAL = 40, HILL_MOVE = 18, HILL_R = 4.6;
const Hill = { x: 0, z: 0, t: 0, mesh: null, ring: null, who: null, contested: false };

function hillBuild() {
  if (Hill.mesh) return;
  const g = new T.Group();
  const disc = new T.Mesh(new T.CylinderGeometry(HILL_R, HILL_R, 0.08, 28), new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.3 }));
  const ring = new T.Mesh(new T.TorusGeometry(HILL_R, 0.12, 6, 40), new T.MeshBasicMaterial({ color: 0xfde047 }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.1;
  const crown = new T.Mesh(new T.ConeGeometry(0.7, 0.8, 5), new T.MeshBasicMaterial({ color: 0xfbbf24 }));
  crown.position.y = 3.2;
  g.add(disc, ring, crown);
  g.userData = { disc, ring, crown };
  g.visible = false;
  scene.add(g);
  Hill.mesh = g;
}
function hillMove() {
  let tries = 0, q;
  do { q = randPos(); tries++; } while (tries < 12 && Math.hypot(q.x - Hill.x, q.z - Hill.z) < AR * 0.5);
  Hill.x = q.x; Hill.z = q.z; Hill.t = HILL_MOVE;
  emit(Hill.x, 0.8, Hill.z, 0xfde047, 20, 4, 0.8);
  if (Hill.mesh) Hill.mesh.position.set(Hill.x, 0.05, Hill.z);
}
function hillSetup() {
  hillBuild();
  players.forEach(p => { p.hillPts = 0; });
  Hill.who = null; Hill.contested = false;
  hillMove();
  Hill.mesh.visible = true;
}
function hillTeardown() { if (Hill.mesh) Hill.mesh.visible = false; }

function updateHill(dt) {
  if (!rule('hill') || state !== 'play') { hillTeardown(); return; }
  Hill.t -= dt;
  if (Hill.t <= 0) hillMove();
  const inside = alivePlayers().filter(p => Math.hypot(p.x - Hill.x, p.z - Hill.z) < HILL_R);
  Hill.contested = inside.length > 1;
  Hill.who = inside.length === 1 ? inside[0] : null;
  const u = Hill.mesh.userData;
  u.crown.rotation.y += dt * 2;
  u.crown.position.y = 3.2 + Math.sin(performance.now() / 300) * 0.25;
  const col = Hill.contested ? 0xef4444 : Hill.who ? 0x22c55e : 0xfacc15;
  u.disc.material.color.setHex(col);
  u.ring.material.color.setHex(col);
  u.disc.material.opacity = 0.25 + (Hill.who ? 0.2 : 0);
  if (Hill.who) {
    Hill.who.hillPts += dt;
    if (Hill.who.isMe && Math.floor(Hill.who.hillPts) !== Math.floor(Hill.who.hillPts - dt)) Snd.tick();
    if (Hill.who.hillPts >= HILL_GOAL) { if (Hill.who.isMe) questAdd('hillwin', 1); endRound(Hill.who.isMe ? 'me' : 'other', Hill.who); return; }
  }
}
function hillLeader() {
  return players.slice().sort((a, b) => (b.hillPts || 0) - (a.hillPts || 0))[0];
}
function hillHud() {
  const lead = hillLeader();
  return '👑 1위 ' + lead.name + ' ' + Math.floor(lead.hillPts || 0) + ' / ' + HILL_GOAL + ' · 나 ' + Math.floor(me.hillPts || 0) +
    (Hill.contested ? ' · ⚠️ 접전!' : Hill.who ? ' · ' + Hill.who.name + ' 점령 중' : ' · 비어 있어요');
}

// 봇: 한 명씩 번갈아 언덕을 차지하고, 나머지는 가장자리에서 기회를 노려요.
// 누군가 혼자 점령 중이면 용감한 봇이 가끔 뛰어들어 접전을 만들어요.
const HillAI = { holder: null, swapT: 0, rushT: 0, rusher: null };
function hillAIUpdate(dt) {
  HillAI.swapT -= dt;
  HillAI.rushT -= dt;
  const bots = alivePlayers().filter(p => !p.isMe && !p.remote);
  if (!bots.length) return;
  if (!HillAI.holder || !HillAI.holder.alive || HillAI.swapT <= 0) {
    // 언덕에서 가장 가까운 봇이 다음 주인
    const sorted = bots.slice().sort((a, b) => Math.hypot(a.x - Hill.x, a.z - Hill.z) - Math.hypot(b.x - Hill.x, b.z - Hill.z));
    HillAI.holder = sorted[Math.floor(Math.random() * Math.min(3, sorted.length))];
    HillAI.swapT = 6 + Math.random() * 6;
  }
  // 내가 혼자 점령 중이면 가끔 훼방꾼을 보낸다
  if (Hill.who && Hill.who.isMe && HillAI.rushT <= 0) {
    const cand = bots.filter(p => p !== HillAI.holder && p.brave > 0.4);
    HillAI.rusher = cand.length ? cand[Math.floor(Math.random() * cand.length)] : null;
    HillAI.rushT = 7 + Math.random() * 5;
    HillAI.rushEnd = 3.5;
  }
  if (HillAI.rushEnd > 0) HillAI.rushEnd -= dt; else HillAI.rusher = null;
}
function botHill(p, dt) {
  const sp = 4.8 * curMode.spd * (p.speedT > 0 ? 1.4 : 1);
  if (p === bots0()) hillAIUpdate(dt);
  if (p === HillAI.holder || p === HillAI.rusher) {
    const cx = Hill.who && Hill.who !== p ? Hill.who.x : Hill.x, cz = Hill.who && Hill.who !== p ? Hill.who.z : Hill.z;
    if (Math.hypot(cx - p.x, cz - p.z) > 1.2) moveBot(p, cx, cz, sp, dt);
    return;
  }
  // 가장자리 빙글빙글
  p.ang = (p.ang === undefined ? Math.random() * 6.28 : p.ang) + dt * 0.35;
  const r = HILL_R + 2.6;
  moveBot(p, Hill.x + Math.cos(p.ang + p.brave * 3) * r, Hill.z + Math.sin(p.ang + p.brave * 3) * r, sp * 0.7, dt);
}
// 한 프레임에 한 번만 AI 상태를 갱신하려고, 살아 있는 첫 번째 봇을 기준으로 삼는다
function bots0() { return alivePlayers().find(p => !p.isMe && !p.remote); }
/* ============================================================
   경기 기록 — 한 판 동안 일어난 일을 시간순으로 모아서
   끝난 뒤 "경기 요약"과 MVP 상을 보여 줘요.
   ============================================================ */
const RoundLog = { events: [], t0: 0, coinsAt: [], last: null };

function logReset() {
  RoundLog.events = [];
  RoundLog.coinsAt = [];
  RoundLog.t0 = performance.now();
}
function logEvent(kind, text) {
  if (state !== 'play') return;
  RoundLog.events.push({ s: Math.round((performance.now() - RoundLog.t0) / 1000), kind, text });
  if (RoundLog.events.length > 80) RoundLog.events.shift();
}
function logKill(victim, by, how) {
  const verb = { stab: '찔렀어요', shot: '쐈어요', throw: '칼을 던졌어요', lava: '용암에 빠졌어요', laser: '레이저에 맞았어요', bomb: '폭탄에 당했어요', meteor: '운석에 맞았어요', leave: '방을 나갔어요' }[how] || '쓰러졌어요';
  logEvent('kill', by ? by.name + '이(가) ' + victim.name + '을(를) ' + verb : victim.name + '이(가) ' + verb);
}

// 한 판이 끝나면 요약 + 상 계산
function buildSummary(result) {
  const list = result.list;
  const awards = [];
  const topKill = list.slice().sort((a, b) => b.kills - a.kills)[0];
  if (topKill && topKill.kills > 0) awards.push({ e: '🔪', t: '최다 처치', who: topKill.name, v: topKill.kills + '명' });
  const topCoin = list.slice().sort((a, b) => b.coins - a.coins)[0];
  if (topCoin && topCoin.coins > 0) awards.push({ e: '🪙', t: '코인 왕', who: topCoin.name, v: topCoin.coins + '개' });
  const survivors = list.filter(p => p.alive && p.role !== 'mu');
  if (survivors.length) awards.push({ e: '😇', t: '끝까지 생존', who: survivors.map(p => p.name).join(', '), v: '' });
  const mu = list.filter(p => p.role === 'mu');
  if (mu.length) awards.push({ e: '🔪', t: '살인자', who: mu.map(p => p.name).join(', '), v: '' });
  const sh = list.filter(p => p.role === 'sh');
  if (sh.length) awards.push({ e: '🔫', t: '보안관', who: sh.map(p => p.name).join(', '), v: '' });
  // MVP: 점수 = 처치*5 + 코인 + 생존 보너스 + 승리 편 보너스
  let mvp = null, best = -1;
  list.forEach(p => {
    const side = (result.winner === 'mu') === (p.role === 'mu');
    const score = p.kills * 5 + p.coins + (p.alive ? 4 : 0) + (side ? 6 : 0);
    if (score > best) { best = score; mvp = p; }
  });
  return { awards, mvp, mvpScore: best, events: RoundLog.events.slice() };
}
function summaryHtml(result) {
  const sm = buildSummary(result);
  let h = '';
  if (sm.mvp) h += '<div style="text-align:center;margin:8px 0;padding:6px;border-radius:10px;background:#713f12;font-weight:800">👑 MVP: ' + escapeHtml(sm.mvp.name) + ' <small>(점수 ' + sm.mvpScore + ')</small></div>';
  h += sm.awards.map(a => '<div style="font-size:13px;margin:3px 0">' + a.e + ' <b>' + a.t + '</b> · ' + escapeHtml(a.who) + (a.v ? ' <small style="opacity:.7">' + a.v + '</small>' : '') + '</div>').join('');
  if (sm.events.length) {
    h += '<hr style="opacity:.2"><b style="font-size:13px">📜 경기 흐름</b><div style="max-height:110px;overflow:auto;font-size:12px;line-height:1.6;margin-top:3px">' +
      sm.events.map(e => '<div><span style="opacity:.55">' + Math.floor(e.s / 60) + ':' + String(e.s % 60).padStart(2, '0') + '</span> ' + escapeHtml(e.text) + '</div>').join('') + '</div>';
  }
  return h;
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

  // 우측 상단: 메뉴 / 퀵 버튼
  const bar = el('div', { style: 'position:absolute;right:8px;top:8px;z-index:7;display:flex;flex-direction:column;gap:5px;align-items:flex-end' });
  UI.menuBtn = el('button', { className: 'btn', style: 'padding:6px 12px;font-size:16px' }, '☰ 메뉴');
  UI.menuBtn.onclick = () => openPanel('menu');
  UI.dailyDot = el('span', { style: 'display:none;color:#f87171' }, ' ●');
  UI.menuBtn.appendChild(UI.dailyDot);
  const shopBtn = el('button', { className: 'btn', style: 'padding:6px 10px;font-size:16px' }, '🛒');
  shopBtn.onclick = () => openPanel('shop');
  bar.append(UI.menuBtn, shopBtn);
  hud.appendChild(bar);
  UI.modeHud = el('div', { className: 'chip', style: 'left:50%;top:84px;transform:translateX(-50%);display:none;font-size:13px;background:#7c2d12d9' }, '');
  hud.appendChild(UI.modeHud);
  UI.warn = el('div', { className: 'chip', style: 'left:50%;top:120px;transform:translateX(-50%);display:none;font-size:15px;background:#991b1bd9' }, '⚠️ 살인자가 가까워요!');
  hud.appendChild(UI.warn);

  // 미니맵
  UI.mini = el('canvas', { width: 120, height: 120, style: 'position:absolute;right:8px;top:178px;z-index:5;border-radius:10px;background:#0009;border:2px solid #ffffff33;pointer-events:none' });
  hud.appendChild(UI.mini);

  // 패널
  UI.panel = el('div', { className: 'panel', id: 'pnl' });
  UI.panelBox = el('div', {});
  UI.panel.appendChild(UI.panelBox);
  document.body.appendChild(UI.panel);
  UI.panel.addEventListener('pointerdown', e => { if (e.target === UI.panel) closePanel(); });
  buildEmoteUi();
}

function closePanel() { UI.panel.style.display = 'none'; UI.cur = null; }
function panelHead(title) {
  return '<h3 style="margin:0 0 8px;display:flex;justify-content:space-between;align-items:center">' + title + '<button class="btn r" id="pX" style="padding:4px 10px">닫기</button></h3>';
}
function bindClose() { const b = document.getElementById('pX'); if (b) b.onclick = closePanel; }

// ---------- 스코어보드 ----------
function showScoreboard() {
  const r = lastResult; if (!r) return;
  const rows = r.list.slice().sort((a, b) => b.kills - a.kills || b.coins - a.coins).map(p => {
    const role = p.role === 'mu' ? '🔪' : p.role === 'sh' ? '🔫' : '😇';
    return `<tr style="${p.me ? 'background:#a16207aa' : ''}"><td>${role} ${p.name}</td><td>${p.alive ? '생존' : '사망'}</td><td>${p.kills}</td><td>${p.coins}</td></tr>`;
  }).join('');
  UI.panelBox.innerHTML = `<div style="text-align:center;font-size:22px;font-weight:900">${r.winner === 'mu' ? '🔪 살인자 승리!' : r.winner === 'in' ? '😇 시민 승리!' : '🏆 ' + (r.who || '승자 없음') + ' 승리!'}</div><div style="text-align:center;margin:4px 0 8px">${r.won ? '🏆 승리' : '😢 패배'} · 🪙 +${r.got} · XP +${r.xp}</div><div style="text-align:center;font-size:12px;opacity:.7;margin-bottom:6px">${r.map} · ${r.mode}</div><table style="width:100%;font-size:14px;text-align:center"><tr style="opacity:.7"><td>이름</td><td>상태</td><td>처치</td><td>코인</td></tr>${rows}</table>${r.sum || ''}<div style="text-align:center;margin-top:8px"><button class="btn" id="pX">닫기</button></div>`;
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
  if (b3) b3.innerHTML = r === 'mu' ? skillLabel() : '—';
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
  EventState.crates.forEach(c => { g.fillStyle = '#fbbf24'; g.fillRect((c.x + AR) * k - 3, (c.z + AR) * k - 3, 6, 6); });
  players.forEach(p => {
    if (!p.alive) return;
    // 살인자는 본인에게만 다른 살인자 표시 (더블 모드)
    g.fillStyle = p.isMe ? '#22d3ee' : (me.role === 'mu' && isMurderer(p)) ? '#f87171' : (EventState.pingT > 0 && me.role === 'mu' && p.role === 'sh') ? '#60a5fa' : '#e5e7eb';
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
   패널: 메뉴 / 상점 / 퍽 / 시즌 패스 / 출석 / 꾸미기 / 퀘스트 / 기록 / 최근 경기 / 도움말 / 설정
   ============================================================ */
const MENU_ITEMS = [
  ['room', '🏠', '방·친구'], ['shop', '🛒', '상점'], ['perk', '⭐', '퍽'], ['season', '🎫', '시즌 패스'], ['quest', '📜', '퀘스트·업적'],
  ['collect', '🎒', '꾸미기'], ['stats', '📊', '기록'], ['history', '🕘', '최근 경기'], ['daily', '🎁', '출석 보상'],
  ['help', '📖', '도움말'], ['set', '⚙️', '설정']
];
const PANEL_EXT = {};
function openPanel(key) {
  UI.cur = key;
  UI.panel.style.display = 'flex';
  Snd.click();
  const fn = PANEL_EXT[key] || { menu: renderMenu, room: renderRoom, shop: renderShop, perk: renderPerks, season: renderSeason, quest: renderQuests, collect: renderCollect, stats: renderStats, history: renderHistory, daily: renderDaily, help: renderHelp, set: renderSettings }[key];
  if (fn) fn();
}
function hexOf(c) { return c === null || c === undefined ? '#888' : '#' + c.toString(16).padStart(6, '0'); }
function rarityTag(item) { const r = rarityOf(item); return '<small style="color:' + r.col + '">' + r.n + '</small>'; }
function bar(pct, color) {
  return '<div style="height:8px;background:#0006;border-radius:5px"><div style="height:8px;width:' + Math.max(0, Math.min(100, pct)) + '%;background:' + (color || '#22c55e') + ';border-radius:5px"></div></div>';
}

// ---------- 메뉴 ----------
function renderMenu() {
  let h = panelHead('☰ 메뉴');
  const lv = levelOf(S.xp);
  h += '<div style="margin-bottom:8px"><b>' + SBX.fmt(S.coins) + ' 🪙</b> · Lv.' + lv.lvl + ' · ' + titleName() + (S.perkPts ? ' · <span style="color:#fde047">퍽 포인트 ' + S.perkPts + '</span>' : '') + '</div>';
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
  MENU_ITEMS.forEach(([k, ic, t]) => {
    const dot = k === 'daily' && dailyAvailable() ? ' <span style="color:#f87171">●</span>' : k === 'perk' && S.perkPts ? ' <span style="color:#fde047">●</span>' : k === 'challenge' && challengeLeft() ? ' <span style="color:#4ade80">●</span>' : k === 'news' && newsUnread() ? ' <span style="color:#f87171">●</span>' : '';
    h += '<button class="btn" data-m="' + k + '" style="padding:12px;font-size:15px">' + ic + ' ' + t + dot + '</button>';
  });
  h += '</div>';
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-m]').forEach(b => b.onclick = () => openPanel(b.dataset.m));
}

// ---------- 상점 ----------
const SHOP_CATS = {
  knife: { n: '🔪 칼', list: KNIVES, own: 'ownK', sel: 'knife' },
  gun: { n: '🔫 총', list: GUNS, own: 'ownG', sel: 'gun' },
  trail: { n: '✨ 흔적', list: TRAILS, own: 'ownT', sel: 'trail' },
  hat: { n: '🎩 모자', list: HATS, own: 'ownH', sel: 'hat' },
  aura: { n: '💫 오라', list: AURAS, own: 'ownA', sel: 'aura' },
  pet: { n: '🐾 펫', list: PETS, own: 'ownP', sel: 'pet' },
  emote: { n: '😀 이모트', list: EMOTES, own: 'ownE', sel: null }
};
let shopTab = 'knife', shopPage = 0, shopSort = 'price';
const SHOP_PAGE = 7;
function renderShop() {
  const cat = SHOP_CATS[shopTab];
  const idx = cat.list.map((_, i) => i);
  if (shopSort === 'price') idx.sort((a, b) => (cat.list[a].p || 0) - (cat.list[b].p || 0));
  else if (shopSort === 'own') idx.sort((a, b) => (S[cat.own].includes(b) ? 1 : 0) - (S[cat.own].includes(a) ? 1 : 0));
  const pages = Math.max(1, Math.ceil(idx.length / SHOP_PAGE));
  shopPage = Math.min(shopPage, pages - 1);
  const slice = idx.slice(shopPage * SHOP_PAGE, shopPage * SHOP_PAGE + SHOP_PAGE);
  let h = panelHead('🛒 상점 <small style="opacity:.7">🪙 ' + SBX.fmt(S.coins) + '</small>');
  h += '<div style="display:flex;gap:5px;margin-bottom:8px;flex-wrap:wrap">' + Object.keys(SHOP_CATS).map(k => '<button class="btn ' + (shopTab === k ? 'g' : '') + '" data-tab="' + k + '" style="padding:6px 9px;font-size:13px">' + SHOP_CATS[k].n + '</button>').join('') + '</div>';
  h += '<div style="display:flex;gap:5px;margin-bottom:6px;font-size:12px"><span style="opacity:.7;align-self:center">정렬</span>' + [['price', '가격순'], ['own', '보유순']].map(s => '<button class="btn ' + (shopSort === s[0] ? 'g' : '') + '" data-sort="' + s[0] + '" style="padding:3px 8px;font-size:12px">' + s[1] + '</button>').join('') + '</div>';
  h += slice.map(i => {
    const it = cat.list[i];
    const own = S[cat.own].includes(i);
    const nm = cat.sel === 'knife' || cat.sel === 'gun' || cat.sel === 'trail' ? it.n : (it.e ? it.e + ' ' + it.n : it.n);
    const col = it.c !== undefined && it.c !== 'rainbow' ? hexOf(it.c) : '#e5e7eb';
    const equipped = cat.sel && S[cat.sel] === i;
    let btn;
    if (own) btn = cat.sel ? '<button class="btn ' + (equipped ? 'g' : '') + '" data-e="' + i + '">' + (equipped ? '사용 중' : '장착') + '</button>' : '<small>보유 ✅</small>';
    else btn = '<button class="btn o" data-b="' + i + '" ' + (S.coins < it.p ? 'disabled' : '') + '>🪙 ' + SBX.fmt(it.p) + '</button>';
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span><b style="color:' + col + '">' + nm + '</b> ' + (it.r ? rarityTag(it) : '') + '</span>' + btn + '</div>';
  }).join('');
  h += '<div style="display:flex;justify-content:center;gap:10px;align-items:center;margin-top:8px"><button class="btn" data-pg="-1" ' + (shopPage === 0 ? 'disabled' : '') + '>◀</button><small>' + (shopPage + 1) + ' / ' + pages + '</small><button class="btn" data-pg="1" ' + (shopPage >= pages - 1 ? 'disabled' : '') + '>▶</button></div>';
  UI.panelBox.innerHTML = h;
  bindClose();
  const q = sel => UI.panelBox.querySelectorAll(sel);
  q('[data-tab]').forEach(b => b.onclick = () => { shopTab = b.dataset.tab; shopPage = 0; Snd.click(); renderShop(); });
  q('[data-sort]').forEach(b => b.onclick = () => { shopSort = b.dataset.sort; shopPage = 0; renderShop(); });
  q('[data-pg]').forEach(b => b.onclick = () => { shopPage += +b.dataset.pg; renderShop(); });
  q('[data-e]').forEach(b => b.onclick = () => { S[cat.sel] = +b.dataset.e; persist(); applyLook(me); Snd.click(); renderShop(); });
  q('[data-b]').forEach(b => b.onclick = () => {
    const i = +b.dataset.b, it = cat.list[i];
    if (S.coins >= it.p) {
      S.coins -= it.p;
      S[cat.own].push(i);
      if (cat.sel) S[cat.sel] = i;
      persist();
      refreshCoinUi();
      refreshTitles();
      checkAchievements();
      applyLook(me);
      Snd.buy();
    } else Snd.deny();
    renderShop();
  });
}

// ---------- 퍽 ----------
function renderPerks() {
  let h = panelHead('⭐ 퍽 <small style="opacity:.7">🪙 ' + SBX.fmt(S.coins) + ' · 포인트 ' + S.perkPts + '</small>');
  h += '<small style="opacity:.75">레벨업마다 퍽 포인트 1점을 받아요. 코인으로도 올릴 수 있어요. (최대 ' + PERK_MAX + '레벨)</small>';
  h += PERKS.map(p => {
    const lv = perkLv(p.id), max = lv >= PERK_MAX;
    const pips = '●'.repeat(lv) + '○'.repeat(PERK_MAX - lv);
    const nextDesc = max ? '최대 레벨' : '다음: ' + p.desc(lv + 1);
    return '<div style="margin:8px 0;padding:6px;background:#0003;border-radius:8px"><div style="display:flex;justify-content:space-between;align-items:center"><span>' + p.e + ' <b>' + p.n + '</b> <small style="letter-spacing:2px;color:#fde047">' + pips + '</small></span><span>' +
      (max ? '<small>MAX</small>' : '<button class="btn g" data-free="' + p.id + '" ' + (S.perkPts < 1 ? 'disabled' : '') + ' style="padding:4px 8px">✨1</button> <button class="btn o" data-buy="' + p.id + '" ' + (S.coins < p.cost(lv) ? 'disabled' : '') + ' style="padding:4px 8px">🪙 ' + SBX.fmt(p.cost(lv)) + '</button>') +
      '</span></div><small style="opacity:.75">' + (lv ? '현재: ' + p.desc(lv) + ' · ' : '') + nextDesc + '</small></div>';
  }).join('');
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { if (perkBuy(b.dataset.buy)) { Snd.buy(); refreshCoinUi(); checkAchievements(); } else Snd.deny(); renderPerks(); });
  UI.panelBox.querySelectorAll('[data-free]').forEach(b => b.onclick = () => { if (perkFree(b.dataset.free)) { Snd.level(); checkAchievements(); } else Snd.deny(); renderPerks(); });
}

// ---------- 시즌 패스 ----------
function renderSeason() {
  const tier = seasonTier();
  let h = panelHead('🎫 시즌 패스');
  h += '<div style="font-size:13px;opacity:.8">' + SEASON_NAME + '</div>';
  h += '<div style="font-size:20px;font-weight:900;margin:4px 0">티어 ' + tier + ' / ' + SEASON_TIERS + '</div>' + bar(tier >= SEASON_TIERS ? 100 : seasonProgress() * 100, '#a78bfa');
  h += '<small style="opacity:.7">경기·출석·퀘스트로 시즌 XP를 모아요 (' + (tier >= SEASON_TIERS ? 'MAX' : S.season.xp % SEASON_XP + ' / ' + SEASON_XP) + ')</small>';
  const claimable = SEASON_REWARDS.filter(r => r.tier <= tier && !S.season.claimed[r.tier]).length;
  h += '<div style="margin:8px 0"><button class="btn g" id="sClaimAll" ' + (claimable ? '' : 'disabled') + '>🎁 모두 받기 (' + claimable + ')</button></div>';
  h += SEASON_REWARDS.map(r => {
    const open = r.tier <= tier, got = S.season.claimed[r.tier];
    const item = r.kind !== 'coins';
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:4px 0;opacity:' + (open ? 1 : 0.5) + '"><span>' + (item ? '⭐' : '▫️') + ' <b>' + r.tier + '</b> <small>' + rewardLabel(r) + '</small></span>' +
      (got ? '<small>받음 ✅</small>' : open ? '<button class="btn g" data-c="' + r.tier + '" style="padding:3px 8px">받기</button>' : '<small>🔒</small>') + '</div>';
  }).join('');
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { if (seasonClaim(+b.dataset.c)) { Snd.buy(); refreshCoinUi(); refreshTitles(); } renderSeason(); });
  const all = document.getElementById('sClaimAll');
  if (all) all.onclick = () => { const n = seasonClaimAll(); if (n) { SBX.toast('🎁 보상 ' + n + '개를 받았어요'); Snd.buy(); refreshCoinUi(); } renderSeason(); };
}

// ---------- 출석 ----------
function renderDaily() {
  let h = panelHead('🎁 출석 보상');
  const next = dailyAvailable() ? (S.daily.last && dayDiff(S.daily.last, today()) === 1 ? (S.daily.streak % 7) + 1 : 1) : 0;
  h += '<div style="font-size:13px;opacity:.8;margin-bottom:8px">매일 접속하면 보상이 커져요. 하루를 거르면 1일부터 다시 시작해요.</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">' + DAILY_REWARDS.map(r => {
    const done = !dailyAvailable() ? r.d <= S.daily.streak : r.d < next;
    const cur = r.d === next;
    return '<div style="padding:8px 4px;text-align:center;border-radius:8px;background:' + (done ? '#14532d' : cur ? '#a16207' : '#0004') + ';font-size:12px"><b>' + r.d + '일</b><br>' + r.label + (done ? '<br>✅' : '') + '</div>';
  }).join('') + '</div>';
  h += '<div style="text-align:center;margin-top:12px">' + (dailyAvailable() ? '<button class="btn g" id="dClaim" style="font-size:16px">🎁 오늘 보상 받기</button>' : '<small>오늘 보상은 이미 받았어요 · 연속 ' + S.daily.streak + '일</small>') + '</div>';
  UI.panelBox.innerHTML = h;
  bindClose();
  const c = document.getElementById('dClaim');
  if (c) c.onclick = () => {
    const r = dailyClaim();
    if (r) { SBX.toast('🎁 출석 보상: ' + r.label, '#fde047'); Snd.level(); refreshCoinUi(); checkAchievements(); UI.dailyDot.style.display = 'none'; }
    renderDaily();
  };
}

// ---------- 꾸미기 (칭호 / 이모트 슬롯) ----------
let collectTab = 'title', emoteSlot = -1;
function renderCollect() {
  let h = panelHead('🎒 꾸미기');
  h += '<div style="display:flex;gap:6px;margin-bottom:8px">' + [['title', '🎖️ 칭호'], ['emote', '😀 이모트 슬롯']].map(t => '<button class="btn ' + (collectTab === t[0] ? 'g' : '') + '" data-ct="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>';
  if (collectTab === 'title') {
    refreshTitles();
    h += TITLES.map((t, i) => {
      const own = S.ownTi.includes(i);
      return '<div style="display:flex;justify-content:space-between;align-items:center;margin:5px 0;opacity:' + (own ? 1 : 0.5) + '"><span><b>' + t.n + '</b> <small style="opacity:.7">' + t.cond + '</small></span>' +
        (own ? '<button class="btn ' + (S.title === i ? 'g' : '') + '" data-ti="' + i + '" style="padding:4px 9px">' + (S.title === i ? '착용 중' : '착용') + '</button>' : '<small>🔒</small>') + '</div>';
    }).join('');
  } else {
    h += '<small style="opacity:.75">칸을 누른 뒤 아래에서 이모트를 고르세요. (키보드 1~6)</small>';
    h += '<div style="display:flex;gap:6px;margin:8px 0;flex-wrap:wrap">' + S.emotes.map((id, i) => '<button class="btn ' + (emoteSlot === i ? 'g' : '') + '" data-slot="' + i + '" style="width:48px;height:48px;font-size:22px;padding:0">' + (id >= 0 ? EMOTES[id].e : '＋') + '</button>').join('') + '</div>';
    h += '<div style="display:flex;flex-wrap:wrap;gap:6px">' + EMOTES.map((e, i) => S.ownE.includes(i) ? '<button class="btn" data-pick="' + i + '" style="width:48px;height:48px;font-size:22px;padding:0">' + e.e + '</button>' : '').join('') + '</div>';
  }
  UI.panelBox.innerHTML = h;
  bindClose();
  const q = sel => UI.panelBox.querySelectorAll(sel);
  q('[data-ct]').forEach(b => b.onclick = () => { collectTab = b.dataset.ct; renderCollect(); });
  q('[data-ti]').forEach(b => b.onclick = () => { S.title = +b.dataset.ti; persist(); renderCollect(); });
  q('[data-slot]').forEach(b => b.onclick = () => { emoteSlot = +b.dataset.slot; renderCollect(); });
  q('[data-pick]').forEach(b => b.onclick = () => {
    if (emoteSlot < 0) return SBX.toast('먼저 칸을 선택하세요');
    const id = +b.dataset.pick;
    const dup = S.emotes.indexOf(id);
    if (dup >= 0) S.emotes[dup] = S.emotes[emoteSlot];
    S.emotes[emoteSlot] = id;
    persist();
    renderCollect();
  });
}

// ---------- 퀘스트 / 업적 ----------
function renderQuests() {
  rollQuests();
  let h = panelHead('📜 오늘의 퀘스트');
  h += S.quests.map((q, i) => {
    const d = questDef(q.id); if (!d) return '';
    const btn = q.claimed ? '<small>수령 완료</small>' : q.done ? '<button class="btn g" data-c="' + i + '">🪙 ' + d.r + ' 받기</button>' : '<small>🪙 ' + d.r + '</small>';
    return '<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;align-items:center"><span>' + d.t + '</span>' + btn + '</div>' + bar(q.prog / d.n * 100) + '<small style="opacity:.7">' + q.prog + ' / ' + d.n + '</small></div>';
  }).join('');
  const done = ACHIEVEMENTS.filter(a => S.ach[a.id]).length;
  h += '<hr style="opacity:.2"><b>🏅 업적 (' + done + ' / ' + ACHIEVEMENTS.length + ')</b>';
  h += ACHIEVEMENTS.map(a => '<div style="margin:4px 0;opacity:' + (S.ach[a.id] ? 1 : 0.5) + '">' + (S.ach[a.id] ? '✅' : '⬜') + ' ' + a.t + ' <small>(🪙 ' + a.r + ')</small></div>').join('');
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const q = S.quests[+b.dataset.c], d = questDef(q.id);
    if (q.done && !q.claimed) { q.claimed = true; S.coins += d.r; seasonAdd(d.r / 4); SBX.award(d.r / 2); persist(); refreshCoinUi(); Snd.buy(); }
    renderQuests();
  });
}

// ---------- 기록 ----------
function winPct(o) { return o && o.r ? Math.round(o.w / o.r * 100) + '% (' + o.w + '/' + o.r + ')' : '-'; }
function renderStats() {
  const lv = levelOf(S.xp);
  const winRate = S.rounds ? Math.round(S.wins / S.rounds * 100) : 0;
  let h = panelHead('📊 내 기록');
  h += '<div style="font-size:18px;font-weight:900">Lv.' + lv.lvl + ' <small style="opacity:.7">' + titleName() + '</small></div>' + bar(lv.cur / lv.need * 100, '#a78bfa') + '<small style="opacity:.7">XP ' + lv.cur + ' / ' + lv.need + '</small>';
  const rows = [
    ['🏆 승리', S.wins], ['🎮 라운드', S.rounds], ['📈 승률', winRate + '%'], ['🔥 현재 연승', S.streak], ['🔥 최고 연승', S.bestStreak],
    ['🔪 처치', S.kills], ['🦸 살인자 처치', S.heroKills], ['🗡️ 찌르기 성공', S.stabs], ['🔫 총 명중', S.shots], ['🗡️ 던진 칼 적중', S.throwHits],
    ['💀 사망', S.deaths], ['🪙 한 판 최다 코인', S.best.coins], ['🪙 누적 코인', SBX.fmt(S.totalCoins)], ['⏱️ 플레이 시간', Math.floor(S.playSec / 60) + '분']
  ];
  h += '<table style="width:100%;margin-top:8px;font-size:14px;line-height:1.8">' + rows.map(r => '<tr><td>' + r[0] + '</td><td style="text-align:right">' + r[1] + '</td></tr>').join('') + '</table>';
  h += '<hr style="opacity:.2"><b>🎭 역할별 승률</b><table style="width:100%;font-size:14px;line-height:1.8"><tr><td>🔪 살인자</td><td style="text-align:right">' + winPct(S.roleStats.mu) + '</td></tr><tr><td>🔫 보안관</td><td style="text-align:right">' + winPct(S.roleStats.sh) + '</td></tr><tr><td>😇 시민</td><td style="text-align:right">' + winPct(S.roleStats.in) + '</td></tr></table>';
  h += '<hr style="opacity:.2"><b>🗺️ 맵별 승률</b><table style="width:100%;font-size:13px;line-height:1.7">' + MAPS.map(m => S.mapStats[m.id] ? '<tr><td>' + m.n + '</td><td style="text-align:right">' + winPct(S.mapStats[m.id]) + '</td></tr>' : '').join('') + '</table>';
  h += '<hr style="opacity:.2"><b>🎲 모드별 승률</b><table style="width:100%;font-size:13px;line-height:1.7">' + MODES.map(m => S.modeStats[m.id] ? '<tr><td>' + m.n + '</td><td style="text-align:right">' + winPct(S.modeStats[m.id]) + '</td></tr>' : '').join('') + '</table>';
  UI.panelBox.innerHTML = h;
  bindClose();
}

// ---------- 최근 경기 ----------
function renderHistory() {
  let h = panelHead('🕘 최근 경기');
  if (!S.history.length) h += '<p style="opacity:.7">아직 기록이 없어요. 한 판 해보세요!</p>';
  h += S.history.map(r => {
    const map = MAPS.find(m => m.id === r.map), mode = MODES.find(m => m.id === r.mode);
    const role = { mu: '🔪', sh: '🔫', in: '😇' }[r.role] || '😇';
    const ago = Math.max(1, Math.round((Date.now() - r.t) / 60000));
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;padding:6px 8px;border-radius:8px;background:' + (r.won ? '#14532d88' : '#7f1d1d88') + '"><span>' + role + ' <b>' + (r.won ? '승리' : '패배') + '</b><br><small style="opacity:.8">' + (map ? map.n : r.map) + ' · ' + (mode ? mode.n : r.mode) + '</small></span><span style="text-align:right;font-size:12px">처치 ' + r.kills + ' · 코인 ' + r.coins + '<br>🪙 +' + r.got + ' <small style="opacity:.6">' + (ago < 60 ? ago + '분 전' : Math.round(ago / 60) + '시간 전') + '</small></span></div>';
  }).join('');
  UI.panelBox.innerHTML = h;
  bindClose();
}

// ---------- 도움말 (여러 쪽) ----------
const HELP_PAGES = [
  {
    t: '🎯 기본 규칙',
    body: '매 라운드 역할이 정해져요.<br>🔪 <b>살인자</b>: 모두를 처치하면 승리<br>🔫 <b>보안관</b>: 살인자를 쏴서 잡으면 승리 (무고한 사람을 쏘면 같이 죽어요!)<br>😇 <b>시민</b>: 시간이 끝날 때까지 살아남기. 보안관이 죽으면 떨어진 총을 주워 싸울 수 있어요.'
  },
  {
    t: '🕹️ 조작',
    body: '이동: 조이스틱 / WASD<br>시점: 화면 드래그<br>E 또는 첫째 버튼: 찌르기 · 발사<br>F: 칼 던지기 (살인자)<br>Q: 대시 (살인자)<br>Space: 점프<br>1~6: 이모트 · 😀 버튼: 이모트 휠'
  },
  {
    t: '🗺️ 지형',
    body: '🌋 <b>용암</b>과 ⚡ <b>레이저</b>는 닿으면 즉사!<br>❄️ <b>얼음</b>은 미끄러워요.<br>🌊 <b>물</b>은 느려져요.<br>🟡 <b>점프대</b>는 높이 날려줘요.<br>🟣 <b>텔레포트</b>는 짝이 되는 곳으로 이동해요.'
  },
  {
    t: '🎲 특별 모드',
    body: '🧟 감염 · 🌑 정전 · 🌙 저중력 · 🪙 코인 러시 · ⚔️ 난투 · 💣 폭탄 돌리기<br>모드마다 승리 조건이 달라요. 라운드 시작 때 배너로 알려줘요.'
  },
  {
    t: '⭐ 성장',
    body: '🪙 코인으로 상점에서 칼·총·모자·펫을 사요.<br>⭐ 퍽은 레벨업과 코인으로 올리는 영구 능력이에요.<br>🎫 시즌 패스는 경기·퀘스트로 XP를 모아 보상을 받아요.<br>🎁 매일 접속하면 출석 보상!'
  }
];
let helpPage = 0;
function renderHelp() {
  const pg = HELP_PAGES[helpPage];
  let h = panelHead('📖 도움말');
  h += '<div style="font-size:17px;font-weight:900;margin-bottom:6px">' + pg.t + '</div><div style="font-size:14px;line-height:1.8">' + pg.body + '</div>';
  h += '<div style="display:flex;justify-content:center;gap:10px;align-items:center;margin-top:12px"><button class="btn" data-hp="-1" ' + (helpPage === 0 ? 'disabled' : '') + '>◀</button><small>' + (helpPage + 1) + ' / ' + HELP_PAGES.length + '</small><button class="btn" data-hp="1" ' + (helpPage >= HELP_PAGES.length - 1 ? 'disabled' : '') + '>▶</button></div>';
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-hp]').forEach(b => b.onclick = () => { helpPage += +b.dataset.hp; renderHelp(); });
  const tb = document.createElement('button');
  tb.className = 'btn o'; tb.style.cssText = 'width:100%;margin-top:10px'; tb.textContent = '🎓 튜토리얼 다시 보기';
  tb.onclick = () => { closePanel(); if (state === 'hub') tutStart(true); else SBX.toast('마을(로비)에서 다시 볼 수 있어요'); };
  UI.panelBox.appendChild(tb);
}

// ---------- 설정 ----------
function applySettings() {
  const q = [0.6, 1, 1.5, 2][Math.max(0, Math.min(3, S.set.quality))];
  renderer.setPixelRatio(Math.min(devicePixelRatio, q));
  renderer.shadowMap.enabled = S.set.quality >= 2;
  sun.castShadow = S.set.quality >= 2;
  cam.fov = S.set.fov;
  cam.updateProjectionMatrix();
  resize();
  if (UI.mini) UI.mini.style.display = S.set.minimap ? 'block' : 'none';
  document.body.style.fontSize = S.set.bigText ? '112%' : '';
  if (typeof applyExtra === 'function') applyExtra();
  Music.sync();
}
function renderSettings() {
  const row = (label, input) => '<div style="margin:10px 0;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>' + label + '</span>' + input + '</div>';
  const chk = (id, label, v) => '<div style="margin:10px 0"><label><input type="checkbox" id="' + id + '" ' + (v ? 'checked' : '') + '> ' + label + '</label></div>';
  const sel = (id, opts, v) => '<select id="' + id + '" style="padding:4px 8px;border-radius:8px">' + opts.map((o, i) => '<option value="' + i + '" ' + (i === v ? 'selected' : '') + '>' + o + '</option>').join('') + '</select>';
  let h = panelHead('⚙️ 설정');
  h += chk('sSound', '🔊 효과음', S.set.sound) + chk('sMusic', '🎵 배경 음악', S.set.music) + chk('sHints', '💡 도움말 표시', S.set.hints);
  h += chk('sShake', '📳 화면 흔들림', S.set.shake) + chk('sMini', '🗺️ 미니맵 표시', S.set.minimap) + chk('sBig', '🔠 큰 글씨', S.set.bigText);
  h += row('🎯 시점 민감도', '<input type="range" id="sSens" min="0.4" max="2" step="0.1" value="' + S.set.sens + '">');
  h += row('📷 카메라 거리', '<input type="range" id="sCam" min="6" max="14" step="1" value="' + S.set.camDist + '">');
  h += row('🔭 시야각', '<input type="range" id="sFov" min="50" max="90" step="5" value="' + S.set.fov + '">');
  h += row('🖼️ 그래픽', sel('sQual', ['아주 낮음', '낮음', '보통', '높음'], S.set.quality));
  h += row('🤖 봇 난이도', sel('sDiff', DIFFS.map(d => d.n), S.set.diff === undefined ? 1 : S.set.diff));
  h += '<hr style="opacity:.2"><b>🎮 조작법</b><div style="font-size:13px;line-height:1.7;opacity:.85">이동: 조이스틱 / WASD · 시점: 화면 드래그<br>E: 공격·발사 · F: 던지기 · Q: 대시 · Space: 점프 · 1~6: 이모트</div>';
  UI.panelBox.innerHTML = h;
  bindClose();
  const $i = id => document.getElementById(id);
  const bindChk = (id, key, after) => { $i(id).onchange = e => { S.set[key] = e.target.checked; persist(); if (after) after(); }; };
  bindChk('sSound', 'sound'); bindChk('sMusic', 'music', () => Music.sync()); bindChk('sHints', 'hints');
  bindChk('sShake', 'shake'); bindChk('sMini', 'minimap', applySettings); bindChk('sBig', 'bigText', applySettings);
  $i('sSens').oninput = e => { S.set.sens = +e.target.value; SBX.sens = S.set.sens; persist(); };
  $i('sCam').oninput = e => { S.set.camDist = +e.target.value; persist(); };
  $i('sFov').oninput = e => { S.set.fov = +e.target.value; applySettings(); persist(); };
  $i('sQual').onchange = e => { S.set.quality = +e.target.value; applySettings(); persist(); };
  $i('sDiff').onchange = e => { S.set.diff = +e.target.value; persist(); };
}

/* ============================================================
   이모트: 머리 위 말풍선 + 이모트 휠 (6칸)
   ============================================================ */
const emoteBubbles = [];
const emoteTexCache = {};
function emoteTexture(glyph) {
  if (emoteTexCache[glyph]) return emoteTexCache[glyph];
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffffee';
  g.beginPath();
  g.arc(64, 60, 52, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(50, 105); g.lineTo(64, 126); g.lineTo(78, 105);
  g.fill();
  g.font = '64px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(glyph, 64, 64);
  const tex = new T.CanvasTexture(c);
  emoteTexCache[glyph] = tex;
  return tex;
}
function emoteSay(p, glyph) {
  if (!p.alive) return;
  if (p.emoteCd > 0) return;
  p.emoteCd = 2.5;
  const old = emoteBubbles.find(b => b.p === p);
  if (old) { p.mesh.remove(old.s); emoteBubbles.splice(emoteBubbles.indexOf(old), 1); }
  const s = new T.Sprite(new T.SpriteMaterial({ map: emoteTexture(glyph), depthTest: false, transparent: true }));
  s.scale.set(1.5, 1.5, 1);
  s.position.y = 3.9;
  s.renderOrder = 10;
  p.mesh.add(s);
  emoteBubbles.push({ p, s, life: 2.4 });
  if (p.isMe) { questAdd('emote', 1); Snd.emote(); }
  else if (Math.hypot(p.x - me.x, p.z - me.z) < 18) Snd.emote();
}
function updateEmotes(dt) {
  players.forEach(p => { if (p.emoteCd > 0) p.emoteCd -= dt; });
  for (let i = emoteBubbles.length - 1; i >= 0; i--) {
    const b = emoteBubbles[i];
    b.life -= dt;
    const k = Math.min(1, b.life * 3, (2.4 - b.life) * 5);
    b.s.scale.set(1.5 * k, 1.5 * k, 1);
    b.s.position.y = 3.9 + (2.4 - b.life) * 0.12;
    if (b.life <= 0 || !b.p.alive) {
      b.p.mesh.remove(b.s);
      b.s.material.dispose();
      emoteBubbles.splice(i, 1);
    }
  }
}
function clearEmotes() {
  emoteBubbles.forEach(b => { b.p.mesh.remove(b.s); b.s.material.dispose(); });
  emoteBubbles.length = 0;
}

// ---------- 이모트 휠 UI ----------
function buildEmoteUi() {
  UI.emoteBtn = el('button', { className: 'btn', style: 'position:absolute;left:10px;bottom:calc(240px + env(safe-area-inset-bottom));z-index:7;padding:8px 12px;font-size:20px' }, '😀');
  document.getElementById('hud').appendChild(UI.emoteBtn);
  UI.wheel = el('div', { style: 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:30;display:none;width:220px;height:220px' });
  document.body.appendChild(UI.wheel);
  UI.emoteBtn.onclick = () => toggleWheel();
}
function toggleWheel(force) {
  const open = force === undefined ? UI.wheel.style.display === 'none' : force;
  UI.wheel.style.display = open ? 'block' : 'none';
  if (!open) return;
  UI.wheel.innerHTML = '';
  S.emotes.forEach((id, i) => {
    const a = i / 6 * Math.PI * 2 - Math.PI / 2;
    const b = el('button', { className: 'btn', style: 'position:absolute;width:64px;height:64px;font-size:30px;border-radius:50%;padding:0;left:' + (78 + Math.cos(a) * 80) + 'px;top:' + (78 + Math.sin(a) * 80) + 'px' }, id >= 0 ? EMOTES[id].e : '＋');
    b.onclick = () => {
      if (id >= 0 && me && me.alive) emoteSay(me, EMOTES[id].e);
      toggleWheel(false);
    };
    UI.wheel.appendChild(b);
  });
}
// 키보드 1~6 단축키
addEventListener('keydown', e => {
  if (!me || !me.alive || UI.cur) return;
  const i = '123456'.indexOf(e.key);
  if (i >= 0 && S.emotes[i] >= 0) emoteSay(me, EMOTES[S.emotes[i]].e);
});
/* ============================================================
   패널: 🧰 스킬·숙련 / 🏆 개인 기록 TOP
   ============================================================ */
let loadTab = 'skill';
function renderLoadout() {
  let h = panelHead('🧰 스킬·숙련');
  h += '<div style="display:flex;gap:6px;margin-bottom:8px">' +
    [['skill', '💨 살인자 스킬'], ['mast', '🎖️ 무기 숙련']].map(t =>
      '<button class="btn ' + (loadTab === t[0] ? 'g' : '') + '" data-lt="' + t[0] + '" style="flex:1;padding:8px 4px">' + t[1] + '</button>').join('') + '</div>';
  h += loadTab === 'skill' ? skillTabHtml() : masteryTabHtml();
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { loadTab = b.dataset.lt; renderLoadout(); });
  UI.panelBox.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { selectSkill(b.dataset.sk); renderLoadout(); });
  UI.panelBox.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => {
    const kind = b.dataset.mk, id = +b.dataset.mi;
    if (kind === 'knife') S.knife = id; else S.gun = id;
    persist(); Snd.click(); renderLoadout();
  });
}
function skillTabHtml() {
  const lv = levelOf(S.xp).lvl, cur = currentSkill();
  let h = '<div style="font-size:13px;opacity:.85;margin-bottom:6px">살인자일 때 세 번째 버튼(💨 자리)에 장착돼요. 지금 레벨 <b>Lv.' + lv + '</b></div>';
  SKILLS.forEach(s => {
    const ok = lv >= s.lvl, on = cur.id === s.id;
    h += '<div style="display:flex;align-items:center;gap:10px;margin:6px 0;padding:8px;border-radius:10px;background:' + (on ? '#14532d' : '#1e293b') + ';opacity:' + (ok ? 1 : 0.55) + '">' +
      '<div style="font-size:26px;width:34px;text-align:center">' + s.e + '</div>' +
      '<div style="flex:1;font-size:13px;line-height:1.5"><b>' + s.n + '</b> <small style="opacity:.75">재사용 ' + Math.round(skillCooldown(s) * 10) / 10 + '초</small><br><span style="opacity:.85">' + s.desc + '</span></div>' +
      (ok ? '<button class="btn ' + (on ? '' : 'g') + '" data-sk="' + s.id + '" ' + (on ? 'disabled' : '') + ' style="padding:6px 10px">' + (on ? '장착중' : '장착') + '</button>'
        : '<small style="color:#fde047;white-space:nowrap">Lv.' + s.lvl + ' 필요</small>') + '</div>';
  });
  return h;
}
function masteryTabHtml() {
  const tot = masteryTotals();
  let h = '<div style="font-size:13px;opacity:.85;margin-bottom:6px">쓰는 무기로 처치하면 숙련도가 올라요. 칼 단계마다 사거리 +0.04, 총 단계마다 장전 −4%. 합계 처치 <b>' + tot.total + '</b> · 최고 ' + tot.max + '단계</div>';
  const row = (kind, list, selId, own) => own.map(id => {
    const it = list[id], m = masteryInfo(kind, id), on = id === selId;
    return '<div style="margin:5px 0;padding:7px 9px;border-radius:10px;background:' + (on ? '#1e3a5f' : '#1e293b') + '">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;font-size:13px"><span><b>' + it.n + '</b> <small style="opacity:.7">' + m.lv + '/' + MASTERY_MAX + '단계 · 처치 ' + m.kills + '</small></span>' +
      '<button class="btn ' + (on ? '' : 'g') + '" data-mk="' + kind + '" data-mi="' + id + '" ' + (on ? 'disabled' : '') + ' style="padding:3px 9px;font-size:12px">' + (on ? '사용중' : '사용') + '</button></div>' +
      bar(m.pct, kind === 'knife' ? '#f87171' : '#60a5fa') +
      '<small style="opacity:.65">' + (m.next ? '다음 단계까지 ' + (m.next - m.kills) + '회' : '숙련 완료 ✨') + '</small></div>';
  }).join('');
  h += '<b>🔪 칼</b>' + row('knife', KNIVES, S.knife, S.ownK);
  h += '<b>🔫 총</b>' + row('gun', GUNS, S.gun, S.ownG);
  return h;
}

// ---------- 🏆 개인 기록 TOP (최근 경기 20판 기준 + 누적 기록) ----------
function renderRecords() {
  let h = panelHead('🏆 개인 기록');
  const hist = S.history.slice();
  const top = (key, label, unit) => {
    const best = hist.slice().sort((a, b) => (b[key] | 0) - (a[key] | 0)).slice(0, 3).filter(r => (r[key] | 0) > 0);
    return '<b>' + label + '</b>' + (best.length ? best.map((r, i) => {
      const map = MAPS.find(m => m.id === r.map);
      return '<div style="font-size:13px;margin:3px 0">' + ['🥇', '🥈', '🥉'][i] + ' ' + r[key] + unit + ' <small style="opacity:.65">· ' + (map ? map.n : '?') + ' · ' + (r.won ? '승리' : '패배') + '</small></div>';
    }).join('') : '<div style="font-size:12px;opacity:.6;margin:3px 0">아직 기록이 없어요</div>');
  };
  h += top('coins', '🪙 한 판 코인', '개') + '<hr style="opacity:.2">' + top('kills', '🔪 한 판 처치', '명') + '<hr style="opacity:.2">' + top('got', '💰 한 판 보상', '코인');
  const wins = hist.filter(r => r.won).length;
  h += '<hr style="opacity:.2"><b>최근 ' + hist.length + '판</b><div style="font-size:13px;margin:4px 0">승 ' + wins + ' · 패 ' + (hist.length - wins) + (hist.length ? ' · 승률 ' + Math.round(wins / hist.length * 100) + '%' : '') + '</div>';
  h += '<div style="display:flex;gap:3px;margin:4px 0">' + hist.slice().reverse().map(r => '<div title="' + (r.won ? '승' : '패') + '" style="flex:1;height:18px;border-radius:3px;background:' + (r.won ? '#22c55e' : '#7f1d1d') + '"></div>').join('') + '</div>';
  const fav = Object.keys(S.mapStats).sort((a, b) => S.mapStats[b].r - S.mapStats[a].r)[0];
  const bestMap = Object.keys(S.mapStats).filter(k => S.mapStats[k].r >= 3).sort((a, b) => S.mapStats[b].w / S.mapStats[b].r - S.mapStats[a].w / S.mapStats[a].r)[0];
  const nameOf = id => { const m = MAPS.find(x => x.id === id); return m ? m.n : '-'; };
  h += '<hr style="opacity:.2"><div style="font-size:13px;line-height:1.8">🗺️ 가장 많이 한 맵: <b>' + (fav ? nameOf(fav) : '-') + '</b><br>🌟 승률 높은 맵(3판 이상): <b>' + (bestMap ? nameOf(bestMap) : '-') + '</b><br>🔥 최고 연승: <b>' + S.bestStreak + '</b></div>';
  UI.panelBox.innerHTML = h;
  bindClose();
}

MENU_ITEMS.splice(5, 0, ['loadout', '🧰', '스킬·숙련']);
MENU_ITEMS.push(['records', '🏆', '개인 기록']);
PANEL_EXT.loadout = renderLoadout;
PANEL_EXT.records = renderRecords;
/* ============================================================
   펫 능력 — 장착한 펫이 작은 도움을 줘요
   (등급이 높을수록 능력이 커져요. 모두 내 캐릭터에게만 적용돼요)
   ============================================================ */
// kind: magnet(코인 흡수 범위) · coin(라운드 코인 보너스 %) · xp(경험치 %) · swift(이동 속도 %) · shield(시작 방어막 확률 %) · power(파워업 시간 %)
const PET_ABILITY_BY_RARITY = {
  c: { magnet: 0.05 },
  r: { magnet: 0.08, coin: 0.03 },
  e: { magnet: 0.1, coin: 0.05, xp: 0.05 },
  l: { magnet: 0.12, coin: 0.08, xp: 0.08, swift: 0.02 },
  m: { magnet: 0.15, coin: 0.1, xp: 0.1, swift: 0.03, shield: 0.15 }
};
// 이름으로 지정한 특별 능력 (등급 능력에 더해져요)
const PET_ABILITY_SPECIAL = {
  '유령': { shield: 0.1 },
  '로봇 드론': { magnet: 0.1 },
  '불꽃 정령': { swift: 0.02 },
  '얼음 정령': { power: 0.1 },
  '마법 책': { xp: 0.08 },
  '황금 오리': { coin: 0.08 },
  '피닉스': { shield: 0.12 },
  '미니 블랙홀': { magnet: 0.2 }
};
const PET_ABILITY_TEXT = {
  magnet: n => '🧲 코인 흡수 범위 +' + Math.round(n * 100) + '%',
  coin: n => '🪙 라운드 코인 보상 +' + Math.round(n * 100) + '%',
  xp: n => '⭐ 경험치 +' + Math.round(n * 100) + '%',
  swift: n => '👟 이동 속도 +' + Math.round(n * 100) + '%',
  shield: n => '🛡️ 시작할 때 방어막 확률 ' + Math.round(n * 100) + '%',
  power: n => '⚡ 파워업 지속 +' + Math.round(n * 100) + '%'
};
function petAbility(idx) {
  const def = PETS[idx];
  if (!def || !def.body) return {};
  const out = {};
  const add = o => Object.keys(o).forEach(k => { out[k] = (out[k] || 0) + o[k]; });
  add(PET_ABILITY_BY_RARITY[def.r] || {});
  if (PET_ABILITY_SPECIAL[def.n]) add(PET_ABILITY_SPECIAL[def.n]);
  return out;
}
function myPet(kind) {
  return petAbility(S.pet)[kind] || 0;
}
function petAbilityLines(idx) {
  const a = petAbility(idx);
  return Object.keys(a).map(k => PET_ABILITY_TEXT[k](a[k]));
}

// ---------- 패널 (🐾 펫 능력) ----------
function renderPetPanel() {
  let h = panelHead('🐾 펫 능력');
  h += '<div style="font-size:13px;opacity:.85;margin-bottom:6px">장착한 펫이 도움을 줘요. 지금 장착: <b>' + PETS[S.pet].n + '</b></div>';
  const lines = petAbilityLines(S.pet);
  h += '<div style="padding:8px 10px;border-radius:10px;background:#14532d;font-size:13px;line-height:1.7;margin-bottom:8px">' + (lines.length ? lines.join('<br>') : '펫이 없어요. 상점에서 펫을 사서 장착해 보세요.') + '</div>';
  h += '<b>가진 펫</b>';
  S.ownP.forEach(i => {
    const p = PETS[i];
    if (!p.body) return;
    const on = S.pet === i;
    h += '<div style="display:flex;align-items:center;gap:8px;margin:5px 0;padding:7px 9px;border-radius:9px;background:' + (on ? '#1e3a5f' : '#1e293b') + '">' +
      '<div style="flex:1;font-size:13px;line-height:1.5"><b>' + p.n + '</b> ' + rarityTag(p) + '<br><small style="opacity:.8">' + petAbilityLines(i).join(' · ') + '</small></div>' +
      '<button class="btn ' + (on ? '' : 'g') + '" data-pet="' + i + '" ' + (on ? 'disabled' : '') + ' style="padding:4px 10px;font-size:12px">' + (on ? '장착중' : '장착') + '</button></div>';
  });
  if (S.ownP.length <= 1) h += '<p style="font-size:12px;opacity:.65">아직 펫이 없어요.</p>';
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-pet]').forEach(b => b.onclick = () => {
    S.pet = +b.dataset.pet;
    applyPet(me, S.pet);
    persist(); Snd.click(); renderPetPanel();
  });
}
MENU_ITEMS.push(['petab', '🐾', '펫 능력']);
PANEL_EXT.petab = renderPetPanel;
/* ============================================================
   튜토리얼 + 상황별 팁
   처음 들어오면 마을에서 걷기 · 뛰기 · 둘러보기 · 메뉴 열기를 직접 해보며 배워요.
   (도움말 ➜ 튜토리얼 다시 보기 로 언제든 다시 할 수 있어요)
   ============================================================ */
const TUT_STEPS = [
  { t: '1/6 · 걸어 보기', body: '왼쪽 아래 조이스틱(PC는 WASD)으로 마을을 걸어 보세요.', done: tc => tc.moved > 6 },
  { t: '2/6 · 점프', body: '점프 버튼(PC는 스페이스)을 눌러 뛰어 보세요.', done: tc => tc.jumped },
  { t: '3/6 · 둘러보기', body: '화면을 끌어서(PC는 마우스) 카메라 방향을 돌려 보세요.', done: tc => tc.turned > 1.2 },
  { t: '4/6 · 메뉴 열기', body: '오른쪽 위 ☰ 메뉴를 눌러 상점, 퀘스트, 도감을 구경해요. 확인했으면 닫아도 돼요.', done: tc => tc.menuOpened },
  { t: '5/6 · 연습 경기', body: '초록 발판(🤖 연습)에 올라서면 봇과 한 판 해볼 수 있어요. 파란 발판은 친구와 방을 만드는 곳이에요.', done: tc => state === 'play' },
  { t: '6/6 · 역할 알기', body: '🔪 살인자는 모두를 처치하고, 🔫 보안관은 살인자를 쏘고, 😇 시민은 살아남아요. 코인을 모으면 보상이 커져요!', done: tc => tc.roundSec > 12 }
];
const TutState = { on: false, i: 0, moved: 0, jumped: false, turned: 0, menuOpened: false, roundSec: 0, lx: 0, lz: 0, lyaw: 0, ready: false, box: null };

function tutStart(force) {
  if (!force && S.tutDone) return;
  TutState.on = true; TutState.i = 0;
  TutState.moved = 0; TutState.jumped = false; TutState.turned = 0; TutState.menuOpened = false; TutState.roundSec = 0;
  TutState.ready = false;
  if (!TutState.box) {
    TutState.box = el('div', { id: 'tutCard', style: 'position:fixed;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9;width:min(92vw,430px);background:#0b1226f2;border:2px solid #fde047;border-radius:14px;padding:10px 12px;display:none;font-size:14px;line-height:1.55;pointer-events:auto' });
    document.body.appendChild(TutState.box);
  }
  renderTut();
}
function tutStop(done) {
  TutState.on = false;
  if (TutState.box) TutState.box.style.display = 'none';
  if (done && !S.tutDone) {
    S.tutDone = 1; S.coins += 100; persist();
    SBX.toast('🎓 튜토리얼 완료! 보상 🪙 100', '#fde047');
    Snd.level();
    refreshCoinUi();
  }
}
function renderTut() {
  if (!TutState.on || !TutState.box) return;
  const st = TUT_STEPS[TutState.i];
  if (!st) return tutStop(true);
  TutState.box.style.display = 'block';
  TutState.box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#fde047">🎓 ' + st.t + '</b><button class="btn" id="tutSkip" style="padding:2px 8px;font-size:12px">건너뛰기</button></div><div style="margin-top:4px">' + st.body + '</div>';
  const sk = document.getElementById('tutSkip');
  if (sk) sk.onclick = () => tutStop(false);
}
function updateTutorial(dt) {
  if (!TutState.on || !me) return;
  if (!TutState.ready) { TutState.lx = me.x; TutState.lz = me.z; TutState.lyaw = SBX.yaw; TutState.ready = true; return; }
  TutState.moved += Math.hypot(me.x - TutState.lx, me.z - TutState.lz);
  TutState.lx = me.x; TutState.lz = me.z;
  if (me.y > 0.3) TutState.jumped = true;
  TutState.turned += Math.abs(Math.atan2(Math.sin(SBX.yaw - TutState.lyaw), Math.cos(SBX.yaw - TutState.lyaw)));
  TutState.lyaw = SBX.yaw;
  if (UI.cur === 'menu') TutState.menuOpened = true;
  if (state === 'play') TutState.roundSec += dt;
  const st = TUT_STEPS[TutState.i];
  if (st && st.done(TutState)) {
    TutState.i++;
    Snd.buy();
    renderTut();
  }
}

// ---------- 상황별 팁 ----------
const TIPS = {
  mu: [
    '혼자 있는 사람을 노려요. 여럿이 모여 있으면 보안관이 있을 수 있어요.',
    '칼 던지기는 멀리서도 맞아요. 하지만 한 번 던지면 3초 동안 못 던져요.',
    '시간이 짧아요! 너무 숨어만 있으면 시민이 이겨요.',
    '벽 뒤에서 대시로 튀어나오면 거리를 단번에 좁힐 수 있어요.',
    '보안관이 쓰러지면 총이 떨어져요. 시민이 줍기 전에 총 근처를 지켜요.',
    '스킬은 메뉴 ➜ 🧰 스킬·숙련 에서 바꿔요. 레벨이 오르면 새 스킬이 열려요.'
  ],
  sh: [
    '살인자가 확실하지 않으면 쏘지 마세요. 무고한 사람을 쏘면 나도 죽어요!',
    '총은 한 발 쏘고 장전해야 해요. 신중하게 노려요.',
    '이모트로 살인자를 찾은 척 시민들을 모아도 좋아요.',
    '코인을 모으면서 이동하면 살인자를 만날 확률이 늘어요.',
    '시민에게 가까이 붙어 다니면 살인자가 쉽게 다가오지 못해요.'
  ],
  in: [
    '코인을 모으면 보상이 커져요. 하지만 한곳에 오래 머물지 마세요.',
    '파워업(⚡🛡️👻)을 챙기면 살아남기 쉬워요.',
    '보안관이 쓰러지면 총이 떨어져요! 주우면 영웅이 돼요.',
    '살인자는 가까이 오면 갑자기 움직여요. 거리를 두세요.',
    '육감 퍽을 올리면 살인자가 가까울 때 경고가 떠요.',
    '벽 모서리에 몸을 붙이면 멀리서 잘 안 보여요.'
  ],
  gen: [
    '친구와 방을 만들면 같은 맵에서 함께 하는 진짜 대결이 돼요.',
    '출석 보상을 꼭 챙겨요. 연속으로 받을수록 커져요.',
    '시즌 패스 40티어에는 멋진 칼이 있어요.',
    '도감을 모두 채우면 보너스 코인을 받아요.'
  ]
};
let tipT = 0;
function showRoundTip() {
  if (!S.set.hints || TutState.on || !me) return;
  const list = (TIPS[me.role] || []).concat(TIPS.gen);
  const tip = list[Math.floor(Math.random() * list.length)];
  if (!UI.tip) {
    UI.tip = el('div', { className: 'chip', style: 'left:50%;bottom:calc(230px + env(safe-area-inset-bottom));transform:translateX(-50%);display:none;font-size:12px;max-width:88vw;text-align:center;background:#1e3a8ad9;z-index:6' });
    document.getElementById('hud').appendChild(UI.tip);
  }
  UI.tip.textContent = '💡 ' + tip;
  UI.tip.style.display = 'block';
  tipT = 7;
}
function updateTip(dt) {
  if (tipT > 0) { tipT -= dt; if (tipT <= 0 && UI.tip) UI.tip.style.display = 'none'; }
  if (state !== 'play' && UI.tip && tipT > 0) { tipT = 0; UI.tip.style.display = 'none'; }
}
/* ============================================================
   관전 화면 — 쓰러진 뒤에도 끝까지 지켜봐요
   • 맨 위에 어떻게 쓰러졌는지 알려 줘요
   • ◀ ▶ 로 관전 대상을 바꾸고, 생존자 이름 버튼으로 바로 이동
   • 라운드가 끝나면 자동으로 사라져요
   ============================================================ */
const Spec = { box: null, acc: 0, sig: '' };

function buildSpectateUi() {
  Spec.box = el('div', { style: 'position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:8;width:min(94vw,480px);display:none;text-align:center;pointer-events:none' });
  document.body.appendChild(Spec.box);
}
function specList() { return alivePlayers().filter(p => p !== me); }
function specStep(dir) {
  const list = specList();
  if (!list.length) return;
  const i = list.indexOf(spectateTarget);
  spectateTarget = list[(i + dir + list.length * 2) % list.length];
  Snd.click();
  Spec.sig = '';
}
function updateSpectate(dt) {
  if (!Spec.box) buildSpectateUi();
  const show = state === 'play' && me && !me.alive;
  if (!show) { Spec.box.style.display = 'none'; Spec.sig = ''; return; }
  Spec.acc += dt;
  if (Spec.acc < 0.25) return;
  Spec.acc = 0;
  const list = specList();
  if (spectateTarget && !spectateTarget.alive) spectateTarget = null;
  if (!spectateTarget && list.length) spectateTarget = list[0];
  const sig = list.map(p => p.name).join(',') + '|' + (spectateTarget ? spectateTarget.name : '');
  Spec.box.style.display = 'block';
  if (sig === Spec.sig) return;
  Spec.sig = sig;
  let h = '<div style="pointer-events:none;background:#7f1d1dd9;border-radius:12px;padding:6px 10px;font-weight:800;font-size:13px;margin-bottom:6px">💀 ' + deathCause() + '</div>';
  h += '<div style="pointer-events:auto;background:#0b1226e6;border-radius:14px;padding:8px;display:flex;align-items:center;gap:6px">' +
    '<button class="btn" id="spPrev" style="padding:6px 12px">◀</button>' +
    '<div style="flex:1;font-size:13px;overflow:hidden"><div style="opacity:.7;font-size:11px">관전 중 · 생존 ' + list.length + '명</div><b style="font-size:15px">' + (spectateTarget ? escapeHtml(spectateTarget.name) : '—') + '</b></div>' +
    '<button class="btn" id="spNext" style="padding:6px 12px">▶</button></div>';
  if (list.length > 1) {
    h += '<div style="pointer-events:auto;margin-top:6px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center">' +
      list.map((p, i) => '<button class="btn ' + (p === spectateTarget ? 'g' : '') + '" data-sp="' + i + '" style="padding:3px 8px;font-size:12px">' + escapeHtml(p.name) + '</button>').join('') + '</div>';
  }
  Spec.box.innerHTML = h;
  const pv = document.getElementById('spPrev'), nx = document.getElementById('spNext');
  if (pv) pv.onclick = () => specStep(-1);
  if (nx) nx.onclick = () => specStep(1);
  Spec.box.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { spectateTarget = list[+b.dataset.sp]; Spec.sig = ''; Snd.click(); });
}
/* ============================================================
   🎯 오늘의 도전 — 매일 바뀌는 도전 3개
   날짜로 뽑기 때문에 같은 날에는 누구나 같은 도전이에요.
   다 끝내면 보너스! (퀘스트와 별개로 쌓여요)
   ============================================================ */
const CHALLENGE_POOL = [
  { id: 'c_kill4', t: '4명 처치하기', k: 'kills', n: 4, r: 90 },
  { id: 'c_coin60', t: '코인 60개 모으기', k: 'coins', n: 60, r: 80 },
  { id: 'c_win2', t: '2번 승리하기', k: 'wins', n: 2, r: 100 },
  { id: 'c_round6', t: '6라운드 플레이', k: 'rounds', n: 6, r: 70 },
  { id: 'c_surv4', t: '시민으로 4번 생존', k: 'survive', n: 4, r: 110 },
  { id: 'c_hero2', t: '살인자 2번 처치', k: 'hero', n: 2, r: 130 },
  { id: 'c_power8', t: '파워업 8개 먹기', k: 'power', n: 8, r: 70 },
  { id: 'c_stab5', t: '찌르기 5번 성공', k: 'stab', n: 5, r: 90 },
  { id: 'c_shot3', t: '총으로 3번 명중', k: 'shot', n: 3, r: 100 },
  { id: 'c_throw2', t: '던진 칼로 2번 처치', k: 'throw', n: 2, r: 120 },
  { id: 'c_skill8', t: '살인자 스킬 8번 쓰기', k: 'skill', n: 8, r: 80 },
  { id: 'c_trap3', t: '덫으로 3번 잡기', k: 'trap', n: 3, r: 100 },
  { id: 'c_special3', t: '특별 모드 3판', k: 'special', n: 3, r: 90 },
  { id: 'c_hill1', t: '왕관 언덕에서 1승', k: 'hillwin', n: 1, r: 150 },
  { id: 'c_emote6', t: '이모트 6번 쓰기', k: 'emote', n: 6, r: 50 }
];
const CHALLENGE_BONUS = 150;
function challengeSeed(day) {
  let h = 2166136261;
  for (let i = 0; i < day.length; i++) { h ^= day.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function challengeRoll() {
  const day = today();
  if (S.chal && S.chal.day === day && Array.isArray(S.chal.items)) return;
  const rng = (function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })(challengeSeed(day));
  const pool = CHALLENGE_POOL.slice(), items = [];
  while (items.length < 3 && pool.length) {
    const i = Math.floor(rng() * pool.length);
    items.push({ id: pool.splice(i, 1)[0].id, p: 0, c: 0 });
  }
  S.chal = { day, items, bonus: 0 };
}
function challengeDef(id) { return CHALLENGE_POOL.find(c => c.id === id); }
function challengeAdd(kind, n) {
  if (!S.chal || !Array.isArray(S.chal.items)) return;
  S.chal.items.forEach(it => {
    const d = challengeDef(it.id);
    if (!d || it.p >= d.n || d.k !== kind) return;
    it.p = Math.min(d.n, it.p + n);
    if (it.p >= d.n) SBX.toast('🎯 오늘의 도전 달성: ' + d.t, '#fde047');
  });
}
function challengeClaim(i) {
  const it = S.chal.items[i], d = it && challengeDef(it.id);
  if (!d || it.c || it.p < d.n) return false;
  it.c = 1;
  S.coins += d.r;
  seasonAdd(10);
  Snd.buy();
  persist();
  return true;
}
function challengeBonusClaim() {
  if (S.chal.bonus || !S.chal.items.every(it => it.c)) return false;
  S.chal.bonus = 1;
  S.coins += CHALLENGE_BONUS;
  SBX.toast('🎯 오늘의 도전 모두 완료! 보너스 🪙 ' + CHALLENGE_BONUS, '#fde047');
  Snd.level();
  persist();
  return true;
}
function challengeLeft() {
  return S.chal ? S.chal.items.filter(it => { const d = challengeDef(it.id); return d && it.p >= d.n && !it.c; }).length : 0;
}
function renderChallenge() {
  challengeRoll();
  let h = panelHead('🎯 오늘의 도전');
  h += '<div style="font-size:12px;opacity:.7;margin-bottom:6px">' + S.chal.day + ' · 자정이 지나면 새 도전이 나와요</div>';
  S.chal.items.forEach((it, i) => {
    const d = challengeDef(it.id), done = it.p >= d.n;
    h += '<div style="margin:7px 0;padding:8px 10px;border-radius:10px;background:' + (it.c ? '#14532d' : '#1e293b') + '">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;font-size:14px"><b>' + d.t + '</b>' +
      (it.c ? '<small>완료 ✓</small>' : done ? '<button class="btn g" data-cc="' + i + '" style="padding:3px 10px">🪙 ' + d.r + ' 받기</button>' : '<small style="color:#fde047">🪙 ' + d.r + '</small>') + '</div>' +
      bar(it.p / d.n * 100, '#f59e0b') + '<small style="opacity:.7">' + it.p + ' / ' + d.n + '</small></div>';
  });
  const all = S.chal.items.every(it => it.c);
  h += '<div style="margin-top:10px;text-align:center">' + (S.chal.bonus ? '🎉 오늘의 보너스를 받았어요' : all ? '<button class="btn g" id="ccBonus">🎁 보너스 🪙 ' + CHALLENGE_BONUS + ' 받기</button>' : '<small style="opacity:.7">3개를 모두 끝내면 보너스 🪙 ' + CHALLENGE_BONUS + '</small>') + '</div>';
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-cc]').forEach(b => b.onclick = () => { challengeClaim(+b.dataset.cc); refreshCoinUi(); renderChallenge(); });
  const bb = document.getElementById('ccBonus');
  if (bb) bb.onclick = () => { challengeBonusClaim(); refreshCoinUi(); renderChallenge(); };
}
MENU_ITEMS.splice(4, 0, ['challenge', '🎯', '오늘의 도전']);
PANEL_EXT.challenge = renderChallenge;
/* ============================================================
   📚 도감 — 만나본 맵 · 모드 · 파워업 · 스킬을 모아 봐요
   처음 만나면 자동으로 채워지고, 종류별로 다 채우면 보상을 받아요.
   ============================================================ */
const CODEX_CATS = {
  map: { n: '🗺️ 맵', all: () => MAPS.map(m => ({ id: m.id, n: m.n, d: '크기 ' + m.size })) },
  mode: { n: '🎲 모드', all: () => MODES.map(m => ({ id: m.id, n: m.n, d: m.desc || '' })) },
  power: { n: '⚡ 파워업', all: () => POWERS.map(p => ({ id: p.id, n: p.e + ' ' + p.n, d: p.dur + '초' })) },
  skill: { n: '💨 스킬', all: () => SKILLS.map(s => ({ id: s.id, n: s.e + ' ' + s.n, d: s.desc })) }
};
const CODEX_REWARD = { map: 300, mode: 250, power: 120, skill: 300 };
function codexSee(cat, id) {
  if (!S.codex) return;
  const c = S.codex[cat] || (S.codex[cat] = {});
  if (c[id]) return;
  c[id] = 1;
  const def = CODEX_CATS[cat] && CODEX_CATS[cat].all().find(x => x.id === id);
  if (def) SBX.toast('📚 도감에 새로 기록: ' + def.n);
}
function codexCount(cat) {
  const all = CODEX_CATS[cat].all();
  const seen = all.filter(x => S.codex[cat] && S.codex[cat][x.id]).length;
  return { seen, total: all.length };
}
function codexClaim(cat) {
  const c = codexCount(cat);
  if (c.seen < c.total || S.codex.claimed[cat]) return false;
  S.codex.claimed[cat] = 1;
  S.coins += CODEX_REWARD[cat];
  SBX.toast('📚 ' + CODEX_CATS[cat].n + ' 도감 완성! 🪙 ' + CODEX_REWARD[cat], '#fde047');
  Snd.level();
  persist();
  return true;
}
let codexTab = 'map';
function renderCodex() {
  let h = panelHead('📚 도감');
  h += '<div style="display:flex;gap:5px;margin-bottom:8px;flex-wrap:wrap">' + Object.keys(CODEX_CATS).map(k => {
    const c = codexCount(k);
    return '<button class="btn ' + (codexTab === k ? 'g' : '') + '" data-ct="' + k + '" style="padding:6px 8px;font-size:12px">' + CODEX_CATS[k].n + ' ' + c.seen + '/' + c.total + '</button>';
  }).join('') + '</div>';
  const cat = CODEX_CATS[codexTab], c = codexCount(codexTab);
  h += bar(c.seen / c.total * 100, '#a78bfa');
  h += '<div style="font-size:12px;opacity:.8;margin:4px 0 8px">모두 만나면 🪙 ' + CODEX_REWARD[codexTab] + ' 보상 ' + (S.codex.claimed[codexTab] ? '(받음 ✓)' : '') + '</div>';
  cat.all().forEach(x => {
    const seen = S.codex[codexTab] && S.codex[codexTab][x.id];
    h += '<div style="margin:5px 0;padding:7px 9px;border-radius:9px;background:' + (seen ? '#1e293b' : '#0f172a') + ';opacity:' + (seen ? 1 : 0.55) + ';font-size:13px">' +
      (seen ? '<b>' + x.n + '</b>' + (x.d ? '<br><small style="opacity:.75">' + x.d + '</small>' : '') : '❓ ??? <small>(아직 못 만났어요)</small>') + '</div>';
  });
  if (c.seen >= c.total && !S.codex.claimed[codexTab]) h += '<button class="btn g" id="cxClaim" style="width:100%;margin-top:6px">🎁 보상 받기</button>';
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-ct]').forEach(b => b.onclick = () => { codexTab = b.dataset.ct; renderCodex(); });
  const cl = document.getElementById('cxClaim');
  if (cl) cl.onclick = () => { codexClaim(codexTab); renderCodex(); };
}
MENU_ITEMS.push(['codex', '📚', '도감']);
PANEL_EXT.codex = renderCodex;
/* ============================================================
   📰 업데이트 소식 + 추가 설정(조작 버튼 크기 · 고대비 화면)
   ============================================================ */
const NEWS = [
  { v: '3.0', d: '마을 로비', t: '🏘️ 마을 로비가 생겼어요',
    body: '게임을 켜면 마을에서 시작해요. 🏠 파란 발판=방 만들기, 🤖 초록 발판=연습 경기, 🛒 노란 발판=상점, 🎁 보라 발판=출석 보상이에요.' },
  { v: '3.0', d: '방·초대', t: '📨 방을 만들고 친구를 초대해요',
    body: '방장이 방을 만들고 로비에 있는 사람에게 초대를 보내요. 누가 수락하면 15초 카운트다운이 시작되고, 방에 있는 사람들이 같은 맵·같은 역할 배정으로 함께 해요.' },
  { v: '3.0', d: '맵 투표', t: '🗳️ 방 안에서 맵 투표',
    body: '방에 들어가면 가고 싶은 맵에 투표할 수 있어요. 가장 많이 받은 맵으로 시작하고, 표가 없으면 무작위예요.' },
  { v: '3.0', d: '살인자 스킬', t: '💨 살인자 스킬 5종',
    body: '대시 · 순간이동 · 기척 감지 · 연막탄 · 덫. 레벨이 오르면 하나씩 열려요. 연막탄과 덫은 연습 경기에서만 쓸 수 있어요.' },
  { v: '3.0', d: '무기 숙련', t: '🎖️ 무기 숙련도',
    body: '칼과 총마다 처치 수가 쌓여서 10단계까지 올라요. 칼은 사거리, 총은 장전 속도가 좋아져요.' },
  { v: '3.0', d: '펫 능력', t: '🐾 펫이 도와줘요',
    body: '펫마다 코인 흡수, 경험치, 이동 속도, 시작 방어막 같은 능력이 있어요. 등급이 높을수록 커져요.' },
  { v: '3.0', d: '새 모드', t: '👑 왕관 언덕 모드',
    body: '빛나는 원 안에 혼자 서 있으면 점수! 여럿이 겹치면 아무도 못 얻어요. 연습 경기에서 나와요.' },
  { v: '3.0', d: '새 맵', t: '📚🚇📦 새 맵 3개',
    body: '한밤의 도서관, 지하철역, 컨테이너 부두가 추가됐어요. 맵은 모두 16개예요.' },
  { v: '3.0', d: '관전', t: '👁️ 관전 화면',
    body: '쓰러진 뒤에도 ◀ ▶ 와 이름 버튼으로 보고 싶은 사람을 골라서 볼 수 있어요. 어떻게 쓰러졌는지도 알려줘요.' },
  { v: '3.0', d: '요약', t: '📜 경기 요약과 MVP',
    body: '한 판이 끝나면 시간순 경기 흐름과 MVP, 최다 처치, 코인 왕이 나와요.' },
  { v: '3.0', d: '도감', t: '📚 도감과 튜토리얼',
    body: '맵·모드·파워업·스킬을 처음 만나면 도감에 기록돼요. 다 채우면 보너스! 처음 접속하면 튜토리얼도 있어요.' },
  { v: '3.0', d: '기록', t: '🏆 개인 기록',
    body: '최근 20판의 한 판 최고 코인·처치·보상과 승패 흐름을 볼 수 있어요.' }
];
let newsSeen = 0;
function newsUnread() { return Math.max(0, NEWS.length - (S.newsSeen | 0)); }
function renderNews() {
  let h = panelHead('📰 업데이트 소식');
  h += '<div style="font-size:12px;opacity:.7;margin-bottom:6px">머더 미스터리 ' + NEWS[0].v + ' 버전 · 새 소식 ' + NEWS.length + '개</div>';
  NEWS.forEach((n, i) => {
    const fresh = i >= (S.newsSeen | 0);
    h += '<div style="margin:7px 0;padding:8px 10px;border-radius:10px;background:' + (fresh ? '#1e3a5f' : '#1e293b') + '"><b>' + n.t + '</b>' + (fresh ? ' <span style="color:#fde047;font-size:11px">NEW</span>' : '') +
      '<div style="font-size:13px;line-height:1.6;opacity:.9;margin-top:3px">' + n.body + '</div></div>';
  });
  UI.panelBox.innerHTML = h;
  bindClose();
  if ((S.newsSeen | 0) < NEWS.length) { S.newsSeen = NEWS.length; persist(); }
}
MENU_ITEMS.push(['news', '📰', '소식']);
PANEL_EXT.news = renderNews;

// ---------- 추가 설정 ----------
function applyExtra() {
  const sc = S.set.btnScale || 1;
  document.querySelectorAll('.ab').forEach(b => { b.style.transform = sc === 1 ? '' : 'scale(' + sc + ')'; b.style.transformOrigin = 'bottom right'; });
  let st = document.getElementById('hiContrast');
  if (S.set.contrast) {
    if (!st) { st = document.createElement('style'); st.id = 'hiContrast'; document.head.appendChild(st); }
    st.textContent = '.chip{background:#000!important;border:2px solid #fff!important;color:#fff!important}';
  } else if (st) st.remove();
}
const _renderSettingsBase = renderSettings;
renderSettings = function () {
  _renderSettingsBase();
  const box = document.createElement('div');
  box.innerHTML = '<hr style="opacity:.2"><b>🕹️ 추가 설정</b>' +
    '<div style="margin:10px 0;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>🔘 조작 버튼 크기</span><input type="range" id="sBtn" min="0.8" max="1.5" step="0.1" value="' + (S.set.btnScale || 1) + '"></div>' +
    '<div style="margin:10px 0"><label><input type="checkbox" id="sCon" ' + (S.set.contrast ? 'checked' : '') + '> ⬛ 고대비 화면 (글자 칩을 더 또렷하게)</label></div>' +
    '<button class="btn o" id="sTut" style="width:100%">🎓 튜토리얼 다시 보기</button>';
  UI.panelBox.appendChild(box);
  document.getElementById('sBtn').oninput = e => { S.set.btnScale = +e.target.value; applyExtra(); persist(); };
  document.getElementById('sCon').onchange = e => { S.set.contrast = e.target.checked; applyExtra(); persist(); };
  document.getElementById('sTut').onclick = () => { closePanel(); if (state === 'hub') tutStart(true); else SBX.toast('마을(로비)에서 다시 볼 수 있어요'); };
};

/* ============================================================
   마을 로비: 걸어다니는 광장 + 방 만들기 / 초대 / 15초 카운트다운
   - 파란 발판: 방 만들기·참가   - 초록 발판: 연습 경기(봇)   - 노란 발판: 상점   - 보라 발판: 출석/퀘스트
   ============================================================ */
const HUB_MAP = {
  id: 'hub', n: '🏘️ 마을 로비', floor: 0x7da86a, wall: 0x45603a, fog: 0xa9d0f0, fogNear: 70, fogFar: 220,
  accent: [0xd97706, 0xb45309, 0x92400e, 0x7c2d12], light: 0xfff2c0, size: 28, boxes: 0, seed: 5,
  layout: 'hub', zones: [], decor: []
};
const HUB_PADS = [
  { id: 'room', x: -11, z: -9, r: 2.6, color: 0x38bdf8, label: '🏠 방 만들기' },
  { id: 'solo', x: 11, z: -9, r: 2.6, color: 0x4ade80, label: '🤖 연습 경기' },
  { id: 'shop', x: -11, z: 11, r: 2.6, color: 0xfacc15, label: '🛒 상점' },
  { id: 'daily', x: 11, z: 11, r: 2.6, color: 0xc084fc, label: '🎁 출석·퀘스트' }
];
let pool = [];            // 로비에 서 있는 기본 8명 (나 + 봇)
let hubPadCd = {};

// ---------- 광장 지형 ----------
LAYOUTS.hub = function (map, rs) {
  // 중앙 분수
  addPillar(0, 0, 3.4, 1.0, 0x9ca3af);
  addPillar(0, 0, 0.8, 3.4, 0xcbd5e1);
  const water = discMesh(2.9, 0x38bdf8, 0.8, 0x0a3a5a);
  water.position.y = 1.02;
  mapGroup.add(water);
  // 돌길 (장식)
  [[0, -9, 26, 3.2], [0, 9, 26, 3.2], [-11, 0, 3.2, 22], [11, 0, 3.2, 22]].forEach(([x, z, w, d]) => {
    const p = new T.Mesh(new T.BoxGeometry(w, 0.06, d), new T.MeshLambertMaterial({ color: 0xc9b99a }));
    p.position.set(x, 0.03, z);
    p.receiveShadow = true;
    mapGroup.add(p);
  });
  // 발판 + 라벨
  HUB_PADS.forEach(pd => {
    const disc = discMesh(pd.r, pd.color, 0.85, 0x113344);
    disc.position.set(pd.x, 0.08, pd.z);
    mapGroup.add(disc);
    const ring = new T.Mesh(new T.RingGeometry(pd.r, pd.r + 0.3, 28), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pd.x, 0.09, pd.z);
    mapGroup.add(ring);
    const lb = makeLabel(pd.label, '#ffffff');
    lb.position.set(pd.x, 3.4, pd.z);
    lb.scale.set(4, 1, 1);
    mapGroup.add(lb);
    const beam = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 3, 6), new T.MeshBasicMaterial({ color: pd.color, transparent: true, opacity: 0.4 }));
    beam.position.set(pd.x, 1.5, pd.z);
    mapGroup.add(beam);
  });
  // 나무 · 가로등 · 벤치
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2 + 0.2, r = 22 + rs() * 3;
    addTree(Math.cos(a) * r, Math.sin(a) * r, 0.9 + rs() * 0.5, 0x6b4a2a, i % 2 ? 0x3f7a3a : 0x5a9a4a);
  }
  for (let i = 0; i < 6; i++) {
    // 가운데 세로길(x=0)에는 가로등을 두지 않아요. 카메라와 내 캐릭터 사이를 가려요
    const a = i / 6 * Math.PI * 2;
    addLamp(Math.cos(a) * 15, Math.sin(a) * 15, 0xfff0a0);
  }
  [[-5, 6], [5, 6], [-5, -6], [5, -6]].forEach(([x, z]) => addBlock(x, z, 2.6, 0.8, 0.6, 0x8a5a2a));
  // 입구 간판
  addBlock(0, -AR + 3, 10, 0.6, 3.6, 0x7c2d12);
  addHubSign(0, 4.8, -AR + 3.35);
};

// ---------- 로비 입장 / 퇴장 ----------
function enterHub() {
  clearRound();
  buildMap(HUB_MAP);
  gravity = 20;
  curMode = MODES[0];
  window.SBX_MP_HIDE = false;
  netRound = null;
  players.length = 0;
  pool.forEach(p => players.push(p));
  players.forEach((p, i) => {
    p.alive = true; p.role = 'in'; p.hero = false; p.infected = false; p.remote = false;
    p.mesh.visible = true;
    p.mesh.rotation.set(0, 0, 0);
    p.lb.visible = !p.isMe;
    p.coins = 0; p.kills = 0; p.speedT = p.shieldT = p.ghostT = 0;
    p.shieldMesh.visible = false;
    if (p.isMe) { p.x = 0; p.z = 12; p.face = Math.PI; }
    else {
      const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * 14;
      p.x = Math.cos(a) * r; p.z = Math.sin(a) * r;
      if (!isFree(p.x, p.z, 1)) { p.x = 14; p.z = 2; }
    }
    p.y = 0; p.vy = 0;
    applyLook(p);
  });
  cam.fov = S.set.fov; cam.updateProjectionMatrix();
  SBX.yaw = 0; SBX.pitch = 0.45;
  state = 'hub';
  stTime = 0;
  spectateTarget = null;
  refreshRoleUi();
  if (UI.role) {
    UI.role.textContent = '🏘️ 마을 로비 — 발판에 올라서 방 만들기 · 연습 경기';
    UI.role.style.background = '#0f766ed9';
  }
  if (typeof SBXNet !== 'undefined') SBXNet.setState('lobby');
  hubPadCd = {};
}

// ---------- 로비 업데이트 ----------
function botWander(p, dt) {
  p.tt -= dt;
  if (!p.tgt || p.tt <= 0) {
    const a = Math.random() * Math.PI * 2, r = 4 + Math.random() * 18;
    p.tgt = { x: Math.cos(a) * r, z: Math.sin(a) * r };
    p.tt = 3 + Math.random() * 5;
    if (Math.random() < 0.15) p.tgt = { x: p.x, z: p.z };
  }
  moveBot(p, p.tgt.x, p.tgt.z, 2.6, dt);
}
function updateHub(dt) {
  players.forEach(p => { if (!p.isMe) botWander(p, dt); });
  if (UI.cur) return;
  for (const pd of HUB_PADS) {
    const d = Math.hypot(me.x - pd.x, me.z - pd.z);
    if (d < pd.r) {
      if (!hubPadCd[pd.id]) {
        hubPadCd[pd.id] = 1;
        onPad(pd.id);
      }
    } else if (d > pd.r + 1.2) hubPadCd[pd.id] = 0;
  }
}
function onPad(id) {
  Snd.click();
  if (id === 'room') openPanel('room');
  else if (id === 'solo') startSolo();
  else if (id === 'shop') openPanel('shop');
  else if (id === 'daily') openPanel(dailyAvailable() ? 'daily' : 'quest');
}

// ---------- 로딩 화면 (MAP 불러오는 연출) ----------
function showLoading(text, ms, done) {
  if (!UI.loading) {
    UI.loading = el('div', { style: 'position:fixed;inset:0;z-index:40;background:#05070bf2;display:none;flex-direction:column;align-items:center;justify-content:center;font-weight:900;color:#fff;text-shadow:0 0 18px #7c3aed' });
    document.body.appendChild(UI.loading);
  }
  UI.loading.innerHTML = '<div style="font-size:34px;letter-spacing:3px;font-style:italic">LOADING MAP...</div><div style="margin-top:10px;font-size:15px;opacity:.85">' + text + '</div>';
  UI.loading.style.display = 'flex';
  setTimeout(() => { UI.loading.style.display = 'none'; if (done) done(); }, ms);
}

// ---------- 연습 경기 (봇) ----------
let soloRun = false;
function startSolo() {
  if (state !== 'hub') return;
  if (SBXNet && SBXNet.room) { SBX.toast('방에 있는 동안엔 연습 경기를 할 수 없어요'); return; }
  soloRun = true;
  showLoading('연습 경기 · 봇 7명', 1300, () => newRound());
}
function leaveToHub() {
  soloRun = false;
  if (UI.cur === 'score') closePanel();
  if (netRound) exitNetRound();
  enterHub();
}

// ---------- 방 / 초대 UI ----------
function buildNetUi() {
  UI.invite = el('div', { style: 'position:fixed;left:50%;top:92px;transform:translateX(-50%);z-index:25;display:none;background:#0f172af0;border:2px solid #38bdf8;border-radius:14px;padding:10px 14px;text-align:center;font-weight:800;max-width:92vw' });
  UI.cdBox = el('div', { style: 'position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:24;display:none;text-align:center;font-weight:900;text-shadow:0 3px 12px #000;pointer-events:none' });
  document.body.append(UI.invite, UI.cdBox);
  if (typeof SBXNet === 'undefined') return;
  SBXNet.on('invites', refreshInviteUi);
  SBXNet.on('room', () => { refreshCountdownUi(); if (UI.cur === 'room') renderRoom(); });
  SBXNet.on('peers', () => { if (UI.cur === 'room') renderRoom(); });
  SBXNet.on('rooms', () => { if (UI.cur === 'room') renderRoom(); });
  SBXNet.on('kicked', msg => SBX.toast('🚪 ' + msg, '#fca5a5'));
  SBXNet.on('joinFail', msg => SBX.toast('⚠️ ' + msg, '#fca5a5'));
  SBXNet.on('go', info => startNetRound(info));
  setInterval(() => { if (state === 'hub') refreshCountdownUi(); }, 500);
}
function refreshInviteUi() {
  const inv = SBXNet.invites[0];
  if (!inv || state !== 'hub' || SBXNet.room) { UI.invite.style.display = 'none'; return; }
  UI.invite.style.display = 'block';
  UI.invite.innerHTML = '<div style="font-size:15px">📨 <b>' + escapeHtml(inv.h) + '</b>님이 방에 초대했어요 <small style="opacity:.7">(최대 ' + inv.cap + '명)</small></div>' +
    '<div style="margin-top:8px;display:flex;gap:8px;justify-content:center"><button class="btn g" id="ivYes">✅ 수락</button><button class="btn r" id="ivNo">거절</button></div>';
  document.getElementById('ivYes').onclick = () => { SBXNet.acceptInvite(inv.r); Snd.buy(); };
  document.getElementById('ivNo').onclick = () => { SBXNet.declineInvite(inv.r); };
  Snd.warn();
}
function refreshCountdownUi() {
  const R = typeof SBXNet !== 'undefined' ? SBXNet.room : null;
  if (!R || state !== 'hub') { UI.cdBox.style.display = 'none'; return; }
  const n = Object.keys(R.members).length;
  UI.cdBox.style.display = 'block';
  if (R.st === 'cd') {
    UI.cdBox.innerHTML = '<div style="font-size:18px;opacity:.9">게임 시작까지</div><div style="font-size:64px;color:#fde047">' + R.left + '</div><div style="font-size:14px">👥 ' + n + ' / ' + R.cap + '명</div>';
  } else if (R.st === 'go') {
    UI.cdBox.innerHTML = '<div style="font-size:26px;color:#86efac">🎮 시작합니다!</div>';
  } else {
    UI.cdBox.innerHTML = '<div style="font-size:16px;background:#0f172acc;border-radius:12px;padding:6px 12px">🏠 방 대기 중 · 👥 ' + n + ' / ' + R.cap + '명<br><small>친구가 수락하면 15초 뒤에 시작해요</small></div>';
  }
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

let roomCap = 4;
function renderRoom() {
  const N = SBXNet;
  let h = panelHead('🏠 방 · 친구');
  if (!N.online || !N.ready) {
    h += '<p style="line-height:1.7">방 만들기와 초대는 <b>사블록스에 로그인해서 접속</b>했을 때만 쓸 수 있어요.<br>혼자서는 초록 발판의 <b>연습 경기</b>를 해보세요!</p>';
    UI.panelBox.innerHTML = h;
    bindClose();
    return;
  }
  const R = N.room;
  if (!R) {
    h += '<div style="margin-bottom:8px;font-size:13px;opacity:.85">방을 만들고 친구를 초대해요. <b>누군가 수락하면 15초 뒤</b> 게임이 시작돼요.</div>';
    h += '<div style="display:flex;align-items:center;gap:8px;margin:8px 0"><span>최대 인원</span><input type="range" id="rCap" min="2" max="8" value="' + roomCap + '"><b id="rCapV">' + roomCap + '명</b></div>';
    h += '<button class="btn g" id="rMake" style="width:100%;font-size:16px;padding:10px">🏠 방 만들기</button>';
    const rooms = N.roomList();
    h += '<hr style="opacity:.2"><b>📋 열려 있는 방 (' + rooms.length + ')</b>';
    if (!rooms.length) h += '<p style="opacity:.65;font-size:13px">지금 열린 방이 없어요.</p>';
    rooms.forEach(r => {
      h += '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>🏠 <b>' + escapeHtml(r.h) + '</b>의 방 <small>👥 ' + r.n + '/' + r.cap + (r.st === 'cd' ? ' · ⏱️' + r.left + 's' : '') + '</small></span><button class="btn" data-join="' + r.r + '" ' + (r.n >= r.cap ? 'disabled' : '') + '>참가</button></div>';
    });
    const on = N.peerList();
    h += '<hr style="opacity:.2"><b>👥 로비에 있는 사람 (' + on.length + ')</b>';
    h += on.length ? on.map(p => '<div style="margin:4px 0;font-size:14px">• ' + escapeHtml(p.name) + ' <small style="opacity:.6">' + (p.st === 'lobby' ? '로비' : p.st === 'room' ? '방 대기' : '경기 중') + '</small></div>').join('') : '<p style="opacity:.65;font-size:13px">다른 사람이 아직 없어요.</p>';
  } else {
    const members = Object.keys(R.members).map(k => R.members[k]).sort((a, b) => a.i - b.i);
    h += '<div style="font-size:15px">' + (R.host ? '👑 내가 만든 방' : '🏠 ' + escapeHtml((N.rooms[R.r] && N.rooms[R.r].h) || '방장') + '님의 방') + ' <small style="opacity:.7">👥 ' + members.length + ' / ' + R.cap + '</small></div>';
    h += '<div style="margin:6px 0;font-size:14px">' + (R.st === 'cd' ? '⏱️ <b style="color:#fde047;font-size:20px">' + R.left + '초</b> 뒤 시작!' : '다른 사람이 들어오면 15초 카운트다운이 시작돼요') + '</div>';
    h += voteHtml(R) + recentHtml(R);
    h += '<b>참가자</b>' + members.map(m => '<div style="margin:3px 0">' + (m.sid === R.r ? '👑 ' : '🙂 ') + escapeHtml(m.name) + (m.sid === N.me.sid ? ' <small>(나)</small>' : '') + '</div>').join('');
    if (R.host) {
      const av = N.available();
      h += '<hr style="opacity:.2"><b>📨 초대하기</b>';
      if (!av.length) h += '<p style="opacity:.65;font-size:13px">초대할 수 있는 사람이 없어요 (로비에 있는 사람만 초대할 수 있어요)</p>';
      av.forEach(p => {
        h += '<div style="display:flex;justify-content:space-between;align-items:center;margin:5px 0"><span>' + escapeHtml(p.name) + '</span><button class="btn" data-inv="' + p.sid + '" ' + (members.length >= R.cap || R.st === 'go' ? 'disabled' : '') + '>📨 초대</button></div>';
      });
      if (members.length >= 2 && R.st === 'cd') h += '<button class="btn o" id="rNow" style="margin-top:8px">⏩ 지금 바로 시작</button> ';
    }
    h += '<div style="margin-top:10px"><button class="btn r" id="rLeave">' + (R.host ? '방 닫기' : '방 나가기') + '</button></div>';
  }
  UI.panelBox.innerHTML = h;
  bindClose();
  const q = s => UI.panelBox.querySelectorAll(s);
  voteBind(); recentBind();
  const cap = document.getElementById('rCap');
  if (cap) cap.oninput = e => { roomCap = +e.target.value; document.getElementById('rCapV').textContent = roomCap + '명'; };
  const mk = document.getElementById('rMake');
  if (mk) mk.onclick = () => { N.createRoom({ cap: roomCap, cd: 15, auto: false, minStart: 2 }); Snd.buy(); renderRoom(); };
  q('[data-join]').forEach(b => b.onclick = () => { N.join(b.dataset.join); });
  q('[data-inv]').forEach(b => b.onclick = () => { if (N.invite(b.dataset.inv)) { b.disabled = true; b.textContent = '보냄 ✓'; Snd.click(); } });
  const lv = document.getElementById('rLeave');
  if (lv) lv.onclick = () => { N.leave(); renderRoom(); };
  const nw = document.getElementById('rNow');
  if (nw) nw.onclick = () => { N.startNow(); closePanel(); };
}

/* ============================================================
   방 경기 (실제 플레이어끼리): 같은 시드로 맵/역할을 정하고, 찌르기·총·사망을 이벤트로 주고받는다.
   - 각자 자기 컴퓨터에서 진행하고, 서로의 위치는 mp.js 가 알려준다.
   - 맞은 사람의 컴퓨터가 "나 죽었어요" 를 알리면 모두에게 반영된다. (피해자 기준 판정)
   ============================================================ */
let netRound = null;   // { rid, members, byId: {sid: player}, seedRng, left: {sid: t} }

function seededRng(seed) {
  let s = (seed % 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function playerBySid(sid) { return players.find(p => p.sid === sid); }

// ---------- 시작 ----------
function startNetRound(info) {
  if (state !== 'hub') return;
  closePanel();
  UI.cdBox.style.display = 'none';
  UI.invite.style.display = 'none';
  const names = info.members.map(m => m.name).join(', ');
  showLoading('방 경기 · ' + info.members.length + '명<br><small>' + escapeHtml(names) + '</small>', 1600, () => beginNetRound(info));
}
function beginNetRound(info) {
  const N = SBXNet;
  const rng = seededRng(info.seed);
  const n = info.members.length;
  clearRound();
  roundNo++;
  soloRun = false;

  // 맵과 모드는 시드로 결정 (모두 같은 결과)
  mapIndex = Math.floor(rng() * MAPS.length);
  const voted = voteMapFromSeed(info.seed);
  if (voted >= 0) mapIndex = voted;
  buildMap(MAPS[mapIndex]);
  const allowed = [
    { id: 'classic', w: 50 }, { id: 'rush', w: 14 }, { id: 'dark', w: 12 }, { id: 'lowg', w: 12 }
  ];
  if (n >= 4) allowed.push({ id: 'infect', w: 12 });
  if (n >= 6) allowed.push({ id: 'double', w: 12 });
  let total = allowed.reduce((s, a) => s + a.w, 0), roll = rng() * total, chosen = allowed[0];
  for (const a of allowed) { roll -= a.w; if (roll <= 0) { chosen = a; break; } }
  const base = MODES.find(m => m.id === chosen.id);
  const mu = chosen.id === 'double' ? 2 : 1;
  const sh = n < 3 ? 0 : (chosen.id === 'double' ? 2 : 1);
  curMode = Object.assign({}, base, { mu, sh });
  alertFlag = false;
  spectateTarget = null;

  // players 배열을 방 참가자로 다시 구성 (내 캐릭터 + 봇 몸체를 원격 플레이어로 재사용)
  players.length = 0;
  const bodies = pool.filter(p => !p.isMe);
  bodies.forEach(p => { p.mesh.visible = false; p.lb.visible = false; p.alive = false; });
  const byId = {};
  info.members.forEach((m, i) => {
    let p;
    if (m.sid === N.me.sid) p = me;
    else {
      p = bodies.shift();
      if (!p) return;
      p.remote = true;
      p.sid = m.sid;
      p.id = m.id;
      p.name = m.name;
      p.mesh.remove(p.lb);
      p.lb = makeLabel(m.name);
      p.mesh.add(p.lb);
      p.look = null;
    }
    p.sid = m.sid;
    p.remote = m.sid !== N.me.sid;
    byId[m.sid] = p;
    players.push(p);
  });
  me.sid = N.me.sid;

  // 역할 / 시작 위치 (시드)
  const ids = players.map((_, i) => i);
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  players.forEach(p => {
    p.alive = true; p.role = 'in'; p.hero = false; p.infected = false;
    p.cd = p.cd2 = p.cd3 = 0; p.ammo = 1; p.reload = 0;
    p.coins = 0; p.kills = 0; p.tt = 0; p.tgt = null;
    p.speedT = p.shieldT = p.ghostT = p.dashT = 0;
    p.teleCd = 0; p.padCd = 0; p.ivx = p.ivz = 0; p.tSpd = 1; p.tIce = false;
    p.mesh.rotation.set(0, 0, 0);
    p.mesh.visible = true;
    p.lb.visible = !p.isMe;
    p.shieldMesh.visible = false;
    p.y = 0; p.vy = 0;
    const q = netSpawn(rng);
    p.x = q.x; p.z = q.z;
  });
  let k = 0;
  for (let i = 0; i < curMode.mu; i++) players[ids[k++]].role = 'mu';
  for (let i = 0; i < curMode.sh; i++) players[ids[k++]].role = 'sh';
  players.forEach(p => { p.startRole = p.role; applyLook(p); });
  if (Math.random() < perkLv('guard') * 0.1) givePower(me, POWERS[1]);

  for (let i = 0; i < 28; i++) spawnCoin();
  for (let i = 0; i < 4 + perkLv('lucky'); i++) spawnPower();
  modeSetup();
  codexSee('map', MAPS[mapIndex].id); codexSee('mode', curMode.id);
  logReset();
  recentAdd(info.members);
  showRoundTip();
  resetEvents();
  window.SBX_MP_HIDE = true;
  netRound = { rid: N.room ? N.room.r : '', members: info.members, byId, goneT: {}, startedAt: performance.now() };
  state = 'play';
  stTime = curMode.time;
  refreshRoleUi();
  const intro = modeIntroText();
  const r = me.role;
  SBX.banner((r === 'mu' ? '🔪 당신은 <span style="color:#f87171">살인자</span>!' : r === 'sh' ? '🔫 당신은 <span style="color:#60a5fa">보안관</span>!' : '😇 당신은 <span style="color:#86efac">시민</span>') +
    '<br><small style="font-size:14px">' + MAPS[mapIndex].n + ' · ' + curMode.n + ' · 👥 ' + n + '명</small>' +
    (intro ? '<br><small style="font-size:12px;opacity:.85">' + intro + '</small>' : ''), 3800);
  Snd.power();
}
// 시드 기반 시작 위치 (모두 같은 자리에서 시작하도록)
function netSpawn(rng) {
  for (let k = 0; k < 80; k++) {
    const x = (rng() * 2 - 1) * (AR - 4), z = (rng() * 2 - 1) * (AR - 4);
    if (isFree(x, z, 1.2) && zoneSafe(x, z)) return { x, z };
  }
  return { x: 0, z: 0 };
}

// ---------- 경기 종료 후 정리 ----------
function exitNetRound() {
  const N = SBXNet;
  netRound = null;
  window.SBX_MP_HIDE = false;
  players.forEach(p => { p.remote = false; p.sid = p.isMe ? p.sid : null; });
  if (N) N.backToLobby();
}

// ---------- 원격 플레이어 위치 동기화 ----------
function syncRemotes(dt) {
  if (!netRound || typeof __sbxPeerPos !== 'function') return;
  const now = performance.now();
  players.forEach(p => {
    if (!p.remote || !p.alive) return;
    const pos = window.__sbxPeerPos(p.id);
    if (!pos) {
      netRound.goneT[p.sid] = (netRound.goneT[p.sid] || 0) + dt;
      // 6초 넘게 보이지 않으면 나간 것으로 처리
      if (netRound.goneT[p.sid] > 6 && now - netRound.startedAt > 4000) { addFeed('🚪 ' + p.name + ' 나감'); kill(p, null, 'leave'); }
      return;
    }
    netRound.goneT[p.sid] = 0;
    const k = Math.min(1, dt * 12);
    const ox = p.x, oz = p.z;
    p.x += (pos.x - p.x) * k;
    p.z += (pos.z - p.z) * k;
    p.y += (pos.y - p.y) * k;
    p.face = pos.ry;
    p.mface = pos.ry;
    p.spd = Math.hypot(p.x - ox, p.z - oz) / Math.max(dt, 0.001);
  });
}

// ---------- 공격 판정: 내 화면에서 원격 플레이어를 맞췄을 때 ----------
// 반환 true 면 로컬에서 바로 처치하지 않는다 (맞은 사람이 확인 후 알려줌)
function netHit(attacker, victim, how) {
  if (!netRound || !attacker.isMe || !victim.remote) return false;
  SBXNet.send({ k: 'ht', to: victim.sid, a: me.sid, h: how === 'stab' ? 's' : how === 'shot' ? 'g' : 't' });
  return true;
}
// 내가 죽었음을 모두에게 알린다
function netDead(victim, by, how) {
  if (!netRound || !victim.isMe) return;
  SBXNet.send({ k: 'dd', v: me.sid, b: by ? (by.sid || '') : '', h: how });
}

function onNetMsg(ev, fromSid) {
  if (!netRound) return;
  const k = ev.k;
  if (k === 'ht') {
    // 누군가 나를 공격했다고 알림 → 거리 확인 후 처치 처리
    if (!me.alive || state !== 'play') return;
    const a = playerBySid(String(ev.a));
    if (!a || !a.alive) return;
    const how = ev.h === 's' ? 'stab' : ev.h === 'g' ? 'shot' : 'throw';
    const d = Math.hypot(a.x - me.x, a.z - me.z);
    if (d > (how === 'shot' ? 45 : 8)) return; // 너무 멀면 무효
    if (how === 'stab' && !isMurderer(a)) return;
    if (how === 'throw' && !isMurderer(a)) return;
    if (how === 'shot' && !hasGun(a)) return;
    kill(me, a, how);
  } else if (k === 'dd') {
    const v = playerBySid(String(ev.v));
    if (!v || !v.alive || v.isMe) return;
    const by = ev.b ? playerBySid(String(ev.b)) : null;
    const how = String(ev.h || 'stab');
    // 총으로 무고한 사람을 쏜 사람은 같이 죽는다
    if (how === 'shot' && by && by.isMe && !isMurderer(v) && by.alive) {
      kill(v, by, how);
      return;
    }
    kill(v, by, how);
  } else if (k === 'gp') {
    const p = playerBySid(String(ev.s));
    if (gunDrop) { scene.remove(gunDrop.m); gunDrop = null; }
    if (p && !p.isMe) { p.hero = true; }
  }
}
function netGunPicked() {
  if (netRound) SBXNet.send({ k: 'gp', s: me.sid });
}

// ---------- 시작 연결 ----------
function initNet() {
  const N = window.SBXNet;
  if (!N) return;
  N.init('mm2', SBX.user || { id: '', name: '나' });
  N.on('msg', (ev, fs) => { if (!voteOnMsg(ev, fs)) onNetMsg(ev, fs); });
  N.on('room', r => { if (!r) voteReset(''); else if (Vote.room !== r.r) voteReset(r.r); });
  N.seedHook = voteSeedHook;
  // 로비에서는 로비 사람들의 유령만, 경기 중인 사람은 숨긴다
  window.SBX_MP_FILTER = (id) => {
    if (netRound) return false;
    const p = N.peers[N.sidOf(id)];
    return !p || p.st !== 'play';
  };
  buildNetUi();
}
/* ============================================================
   방 안 맵 투표
   방에 들어가 있는 사람은 가고 싶은 맵에 투표할 수 있어요.
   시작 순간 방장이 표를 세어서, 가장 많이 받은 맵을 시드 끝 두 자리에 넣어 보내요.
   (표가 없으면 기존처럼 시드로 무작위 맵이 정해져요. 모든 사람의 맵이 항상 같아요.)
   ============================================================ */
const Vote = { votes: {}, mine: -1, room: '' };

function voteReset(rid) {
  Vote.votes = {};
  Vote.mine = -1;
  Vote.room = rid || '';
}
function voteSend(mapIdx) {
  const N = SBXNet;
  if (!N.room) return;
  Vote.mine = mapIdx;
  Vote.votes[N.me.sid] = mapIdx;
  N.send({ k: 'mv', r: N.room.r, m: mapIdx });
}
function voteOnMsg(ev, fromSid) {
  const N = SBXNet;
  if (ev.k !== 'mv' || !N.room || N.room.r !== String(ev.r)) return false;
  const m = ev.m | 0;
  if (m < 0 || m >= MAPS.length) return true;
  if (N.room.members[fromSid]) Vote.votes[fromSid] = m;
  if (UI.cur === 'room') renderRoom();
  return true;
}
function voteTally(members) {
  const count = {};
  members.forEach(m => {
    const v = Vote.votes[m.sid];
    if (v !== undefined && v >= 0) count[v] = (count[v] || 0) + 1;
  });
  let best = -1, bestN = 0;
  Object.keys(count).forEach(k => { if (count[k] > bestN) { best = +k; bestN = count[k]; } });
  return { best, count };
}
// 방장이 시작할 때: 시드 끝 두 자리 = (맵 번호+1), 0 이면 무작위
function voteSeedHook(seed, members) {
  const r = voteTally(members);
  const base = Math.floor(seed / 100) * 100;
  return r.best >= 0 ? base + r.best + 1 : base;
}
function voteMapFromSeed(seed) {
  const code = seed % 100;
  return code >= 1 && code <= MAPS.length ? code - 1 : -1;
}
function voteHtml(R) {
  const members = Object.keys(R.members).map(k => R.members[k]);
  const t = voteTally(members);
  let h = '<hr style="opacity:.2"><b>🗳️ 맵 투표</b> <small style="opacity:.7">(가장 많이 받은 맵으로 시작해요)</small><div style="display:flex;flex-wrap:wrap;gap:4px;margin:6px 0">';
  MAPS.forEach((m, i) => {
    const c = t.count[i] || 0, mine = Vote.mine === i;
    h += '<button class="btn ' + (mine ? 'g' : '') + '" data-vote="' + i + '" style="padding:4px 7px;font-size:11px;' + (c && !mine ? 'outline:2px solid #fde047;' : '') + '">' + m.n + (c ? ' <b>×' + c + '</b>' : '') + '</button>';
  });
  h += '</div><div style="font-size:12px;opacity:.75">' + (t.best >= 0 ? '현재 1위: ' + MAPS[t.best].n : '아직 투표가 없어서 무작위로 정해져요') + '</div>';
  return h;
}
function voteBind() {
  UI.panelBox.querySelectorAll('[data-vote]').forEach(b => b.onclick = () => {
    voteSend(+b.dataset.vote);
    Snd.click();
    renderRoom();
  });
}
/* ============================================================
   최근 함께한 사람 — 방에서 같이 한 사람을 기억해 두었다가
   로비에 있으면 한 번에 초대할 수 있어요.
   ============================================================ */
function recentAdd(members) {
  const N = SBXNet;
  if (!N || !N.ready) return;
  if (!Array.isArray(S.recent)) S.recent = [];
  members.forEach(m => {
    if (m.sid === N.me.sid) return;
    const i = S.recent.findIndex(r => r.sid === m.sid);
    if (i >= 0) S.recent.splice(i, 1);
    S.recent.unshift({ sid: m.sid, name: String(m.name || '').slice(0, 12), t: Date.now() });
  });
  if (S.recent.length > 12) S.recent.length = 12;
  persist();
}
function recentOnline() {
  const N = SBXNet;
  if (!N || !N.ready || !Array.isArray(S.recent)) return [];
  return S.recent.map(r => ({ r, p: N.peers[r.sid] })).filter(x => x.p && x.p.st === 'lobby');
}
function recentHtml(R) {
  if (!Array.isArray(S.recent) || !S.recent.length) return '';
  const on = recentOnline();
  let h = '<hr style="opacity:.2"><b>🤝 최근 함께한 사람</b>';
  S.recent.slice(0, 6).forEach(r => {
    const live = on.find(x => x.r.sid === r.sid);
    const ago = Math.max(1, Math.round((Date.now() - r.t) / 60000));
    h += '<div style="display:flex;justify-content:space-between;align-items:center;margin:4px 0;font-size:13px"><span>' + (live ? '🟢' : '⚪') + ' ' + escapeHtml(r.name) +
      ' <small style="opacity:.55">' + (ago < 60 ? ago + '분 전' : Math.round(ago / 60) + '시간 전') + '</small></span>' +
      (R && R.host && live ? '<button class="btn" data-rinv="' + r.sid + '" style="padding:3px 9px;font-size:12px">초대</button>' : '') + '</div>';
  });
  return h;
}
function recentBind() {
  UI.panelBox.querySelectorAll('[data-rinv]').forEach(b => b.onclick = () => {
    if (SBXNet.invite(b.dataset.rinv)) { b.disabled = true; b.textContent = '보냄 ✓'; Snd.click(); }
  });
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
  const AD = window.SBXA && window.SBXA.on ? window.SBXA : null;
  if (me.alive) {
    let sp = (isMurderer(me) ? 6.4 : 6) * curMode.spd * (me.speedT > 0 ? 1.4 : 1) * (1 + 0.03 * perkLv('swift')) * (me.tSpd || 1) * (AD ? AD.mult() : 1);
    // 얼음 위에서는 속도가 천천히 바뀐다 (미끄러짐)
    if (me.tIce) {
      me.ivx = (me.ivx || 0) + (mv.x * sp - (me.ivx || 0)) * Math.min(1, 1.3 * dt);
      me.ivz = (me.ivz || 0) + (mv.z * sp - (me.ivz || 0)) * Math.min(1, 1.3 * dt);
    } else { me.ivx = mv.x * sp; me.ivz = mv.z * sp; }
    let nx = me.x + me.ivx * dt, nz = me.z + me.ivz * dt;
    if (me.dashT > 0) { nx += me.dvx * dt; nz += me.dvz * dt; me.dashT -= dt; }
    const pr = { x: nx, z: nz };
    if (!(AD && AD.noclip)) SBX.collide(pr, walls, 0.6);
    me.x = Math.max(-AR + 1, Math.min(AR - 1, pr.x));
    me.z = Math.max(-AR + 1, Math.min(AR - 1, pr.z));
    me.spd = mv.mag * sp;
    me.face = SBX.yaw + Math.PI;
    if (mv.mag > 0.1) me.mface = Math.atan2(mv.x, mv.z);
    if (SBX.jumpHeld() && me.y <= 0.01) me.vy = 7.5 * (1 + 0.06 * perkLv('spring'));
    if (AD && AD.fly) { me.vy = AD.vy * 8; me.y = Math.min(20, Math.max(0, me.y + me.vy * dt)); }
    else { me.vy -= gravity * dt; me.y = Math.max(0, me.y + me.vy * dt); }
    if (me.y === 0) me.vy = 0;

    if (canAct) {
      if (SBX.eat('a1')) {
        if (isMurderer(me) && me.cd <= 0) { me.cd = 0.8 * (1 - 0.05 * perkLv('sharp')); stab(me); }
        else if (hasGun(me) && me.cd <= 0) { me.cd = 0.5; shoot(me); }
      }
      if (SBX.eat('a2') && isMurderer(me) && me.cd2 <= 0) { me.cd2 = 3; throwKnife(me); }
      if (SBX.eat('a3') && isMurderer(me) && me.cd3 <= 0) useSkill(me);
      if (gunDrop && me.role === 'in' && !me.hero && Math.hypot(gunDrop.x - me.x, gunDrop.z - me.z) < 1.6) {
        me.hero = true; scene.remove(gunDrop.m); gunDrop = null; netGunPicked();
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
  const d = S.set.camDist || 9;
  const cx = tx + Math.sin(SBX.yaw) * Math.cos(SBX.pitch) * d;
  const cz = tz + Math.cos(SBX.yaw) * Math.cos(SBX.pitch) * d;
  const cy = ty + 2 + Math.sin(SBX.pitch) * d;
  cam.position.set(cx, Math.max(0.6, cy), cz);
  cam.lookAt(tx, ty + 1.6, tz);
  applyShake(cam, 0.016);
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
  challengeRoll();
  buildHud();
  refreshTitles();
  const nm = (SBX.user && SBX.user.name) || '나';
  me = mkPlayer(nm, true);
  const used = {}; used[nm] = 1;
  for (let i = 0; i < 7; i++) { let n; do n = pick(NAMES); while (used[n]); used[n] = 1; mkPlayer(n, false); }
  me.lb.visible = false;
  players.forEach(p => { if (!p.isMe) assignPersona(p); });
  applySettings();
  SBX.sens = S.set.sens;
  applyLook(me);
  UI.dailyDot.style.display = dailyAvailable() ? 'inline' : 'none';
  if (dailyAvailable()) setTimeout(() => SBX.toast('🎁 출석 보상이 기다려요! (☰ 메뉴)', '#fde047'), 5000);
  window.SBX_POS = () => [me.x, me.y, me.z, me.face];
  SBX.onFlush = persist;
  pool = players.slice();
  initNet();
  enterHub();
  refreshCoinUi();
  if (!S.tutDone && S.rounds === 0) setTimeout(() => tutStart(false), 4300);
  SBX.banner('🔪 머더 미스터리<br><small style="font-size:15px">🏠 파란 발판에서 방을 만들거나 🤖 초록 발판에서 연습해요</small>', 3600);
  if (S.set.hints && S.rounds === 0) setTimeout(() => SBX.toast('💡 우측 상단 🛒 상점 · 📜 퀘스트 · 📊 기록 · ⚙️ 설정'), 3600);

  let slow = 0, musicT = 0;
  SBX.loop(dt => {
    stTime -= dt;
    slow += dt;
    UI.time.textContent = state === 'play' ? Math.max(0, Math.ceil(stTime)) + 's' : state === 'hub' ? '🏘️ 로비' : '로비로 ' + Math.ceil(stTime);
    if (state === 'end' && stTime <= 0) leaveToHub();
    else if (state === 'play' && stTime <= 0) { if (!modeTimeUp()) endRound('in'); }
    UI.alive.textContent = state === 'hub' ? '👥 접속 ' + (typeof SBXNet !== 'undefined' ? SBXNet.peerList().length + 1 : 1) + '명' : '생존 ' + alivePlayers().length + ' · ' + MAPS[mapIndex].n;

    updateTimers(dt);
    updateSkills(dt);
    updateTutorial(dt);
    updateTip(dt);
    updateSpectate(dt);
    updateZones(dt);
    updateEvents(dt);
    updateBomb(dt);
    updateHill(dt);
    updateCoinRush();
    updateCosmetics(dt);
    updateEmotes(dt);
    updateMarkers(dt);
    botChatter(dt);
    S.playSec += dt;
    updateMe(dt);
    if (state === 'hub') updateHub(dt);
    else if (state === 'play') players.forEach(p => { if (!p.isMe && p.alive && !p.remote) botAI(p, dt); });
    syncRemotes(dt);
    updatePickups(dt);
    updateProjectiles(dt);
    updateParts(dt);
    updateMeshes(dt);
    updateCamera();
    if (slow > 0.15) {
      slow = 0;
      refreshStatus(); refreshCoinUi();
      if (S.set.minimap) drawMinimap();
      const mt = state === 'play' ? modeHudText() : '';
      UI.modeHud.style.display = mt ? 'block' : 'none';
      UI.modeHud.textContent = mt;
      refreshInstinct();
    }
    musicT += dt;
    if (musicT > 1.5) { musicT = 0; Music.sync(); }
    drawFeed(dt);
    renderer.render(scene, cam);
  });
});

// ---------- 육감 퍽: 살인자가 가까우면 경고 ----------
function refreshInstinct() {
  const lv = perkLv('instinct');
  let near = false;
  if (lv > 0 && state === 'play' && me.alive && !isMurderer(me)) {
    const range = 6 + lv * 1.5;
    near = alivePlayers().some(p => isMurderer(p) && Math.hypot(p.x - me.x, p.z - me.z) < range);
  }
  if (near && UI.warn.style.display === 'none') Snd.warn();
  UI.warn.style.display = near ? 'block' : 'none';
}

/* ============================================================
   🏅 랭크 · 🗓️ 주간 목표 · 🧩 세트 보상 · 🎰 행운 뽑기 · 📈 분석
   - 라운드가 끝날 때마다 랭크 점수가 오르내려요 (recordRound 를 감싸서 연결)
   - 모두 기존 S(저장)와 패널 시스템(MENU_ITEMS / PANEL_EXT)에 끼워 넣었어요
   ============================================================ */
Object.assign(S, { rp: 0, rpBest: 0, rpHist: [], wk: { key: '', prog: {}, claimed: {}, bonus: false }, setClaim: {}, spin: { last: '', extra: 0, total: 0, pity: 0, log: [] } });
const _mergeSaveBase = mergeSave;
mergeSave = function (save) {
  _mergeSaveBase(save);
  S.rp = Math.max(0, S.rp | 0);
  S.rpBest = Math.max(S.rp, S.rpBest | 0);
  if (!Array.isArray(S.rpHist)) S.rpHist = [];
  S.wk = Object.assign({ key: '', prog: {}, claimed: {}, bonus: false }, S.wk || {});
  if (!S.wk.prog || typeof S.wk.prog !== 'object') S.wk.prog = {};
  if (!S.wk.claimed || typeof S.wk.claimed !== 'object') S.wk.claimed = {};
  if (!S.setClaim || typeof S.setClaim !== 'object') S.setClaim = {};
  S.spin = Object.assign({ last: '', extra: 0, total: 0, pity: 0, log: [] }, S.spin || {});
  if (!Array.isArray(S.spin.log)) S.spin.log = [];
};

// ---------- 랭크 ----------
const RANKS = [
  { n: '브론즈', em: '🥉', col: '#b45309' }, { n: '실버', em: '🥈', col: '#cbd5e1' }, { n: '골드', em: '🥇', col: '#facc15' },
  { n: '플래티넘', em: '💠', col: '#22d3ee' }, { n: '다이아', em: '💎', col: '#60a5fa' }, { n: '마스터', em: '👑', col: '#c084fc' },
  { n: '전설', em: '🔥', col: '#f43f5e' }
];
const RP_DIV = 100, RP_DIVS = 3, RP_TIER = RP_DIV * RP_DIVS;
function rankInfo(rp) {
  const tier = Math.min(RANKS.length - 1, Math.floor(rp / RP_TIER));
  const top = tier === RANKS.length - 1;
  const inTier = top ? rp - tier * RP_TIER : rp % RP_TIER;
  const div = top ? 0 : RP_DIVS - Math.floor(inTier / RP_DIV);
  const cur = top ? inTier : inTier % RP_DIV;
  return { tier, div, cur, need: top ? 0 : RP_DIV, r: RANKS[tier], name: RANKS[tier].n + (top ? '' : ' ' + 'I'.repeat(div)) };
}
function rpDelta(info) {
  const role = info.role;
  let d;
  if (info.won) {
    d = role === 'mu' ? 28 : role === 'sh' ? 26 : 22;
    d += Math.min(5, S.streak) * 3 + Math.min(6, info.kills | 0) * 2;
  } else {
    d = role === 'in' ? -13 : -10;
    if (info.alive) d += 4;
    d += Math.min(3, info.kills | 0);
  }
  const lv = rankInfo(S.rp).tier;
  if (d < 0 && lv >= 4) d -= 3;
  if (d > 0 && lv >= 5) d = Math.round(d * 0.8);
  return d;
}
function rankApply(info) {
  const before = rankInfo(S.rp);
  const d = rpDelta(info);
  S.rp = Math.max(0, S.rp + d);
  S.rpBest = Math.max(S.rpBest, S.rp);
  S.rpHist.unshift({ d, rp: S.rp, won: !!info.won, t: Date.now() });
  if (S.rpHist.length > 15) S.rpHist.length = 15;
  const after = rankInfo(S.rp);
  SBX.toast('🏅 랭크 점수 ' + (d >= 0 ? '+' : '') + d + ' · ' + after.r.em + ' ' + after.name, d >= 0 ? '#86efac' : '#fca5a5');
  if (after.tier > before.tier) {
    const reward = 150 * after.tier;
    S.coins += reward;
    setTimeout(() => SBX.toast('🎉 ' + after.r.em + ' ' + after.r.n + ' 승급! 🪙 +' + reward, '#fde047'), 900);
    Snd.win();
  }
  return d;
}
function renderRank() {
  const ri = rankInfo(S.rp);
  let h = panelHead('🏅 랭크');
  h += '<div style="text-align:center;margin:6px 0 10px"><div style="font-size:46px">' + ri.r.em + '</div><div style="font-size:22px;font-weight:900;color:' + ri.r.col + '">' + ri.name + '</div>' +
    '<small style="opacity:.75">' + S.rp + ' RP · 최고 ' + S.rpBest + ' RP</small></div>';
  h += ri.need ? bar(ri.cur / ri.need * 100, ri.r.col) + '<small style="opacity:.7">다음 단계까지 ' + (ri.need - ri.cur) + ' RP</small>' : '<small style="opacity:.8">최고 등급이에요! 점수는 계속 쌓여요</small>';
  h += '<hr style="opacity:.2"><b>📋 점수 규칙</b><div style="font-size:13px;line-height:1.7;opacity:.9;margin-top:4px">' +
    '이기면 +22 (보안관 +26 · 살인자 +28), 연승 보너스(최대 +15)와 처치 보너스가 붙어요.<br>지면 -13 (살인자·보안관은 -10), 살아남았거나 처치하면 덜 깎여요.<br>다이아 이상은 더 많이 깎이고, 마스터 이상은 점수가 20% 줄어요.<br>새 등급에 처음 오르면 🪙 150 × 등급 번호를 받아요.</div>';
  h += '<hr style="opacity:.2"><b>📜 최근 점수 변화</b>';
  if (!S.rpHist.length) h += '<p style="opacity:.7;font-size:13px">아직 랭크 경기가 없어요</p>';
  h += S.rpHist.map(r => '<div style="display:flex;justify-content:space-between;margin:3px 0;font-size:13px"><span>' + (r.won ? '🏆 승리' : '💀 패배') + '</span><span style="color:' + (r.d >= 0 ? '#86efac' : '#fca5a5') + '">' + (r.d >= 0 ? '+' : '') + r.d + ' → ' + r.rp + '</span></div>').join('');
  h += '<hr style="opacity:.2"><b>🪜 등급표</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:13px;margin-top:4px">' +
    RANKS.map((r, i) => '<div style="padding:4px 6px;border-radius:8px;background:' + (i === ri.tier ? '#1e3a5f' : '#1e293b') + '">' + r.em + ' ' + r.n + ' <small style="opacity:.6">' + i * RP_TIER + '~</small></div>').join('') + '</div>';
  UI.panelBox.innerHTML = h;
  bindClose();
}

// ---------- 주간 목표 ----------
function weekKey() {
  const d = new Date();
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return t.getUTCFullYear() + '-W' + String(Math.ceil(((t - y0) / 86400000 + 1) / 7)).padStart(2, '0');
}
const WEEK_GOALS = [
  { id: 'w_win', t: '이번 주 15번 이기기', k: 'wins', n: 15, r: 500, s: 200 },
  { id: 'w_round', t: '이번 주 30라운드 플레이', k: 'rounds', n: 30, r: 400, s: 150 },
  { id: 'w_kill', t: '이번 주 40명 처치', k: 'kills', n: 40, r: 450, s: 150 },
  { id: 'w_coin', t: '이번 주 코인 900개 모으기', k: 'coins', n: 900, r: 450, s: 150 },
  { id: 'w_mu', t: '살인자로 4번 이기기', k: 'muWin', n: 4, r: 350, s: 120 },
  { id: 'w_sh', t: '보안관으로 3번 이기기', k: 'shWin', n: 3, r: 350, s: 120 },
  { id: 'w_in', t: '시민으로 6번 이기기', k: 'inWin', n: 6, r: 350, s: 120 },
  { id: 'w_streak', t: '이번 주 3연승 달성', k: 'streak', n: 3, r: 400, s: 130 }
];
function weekRoll() {
  const k = weekKey();
  if (S.wk.key === k) return;
  S.wk = { key: k, prog: {}, claimed: {}, bonus: false };
}
function weekAdd(info) {
  weekRoll();
  const p = S.wk.prog;
  p.rounds = (p.rounds | 0) + 1;
  p.kills = (p.kills | 0) + (info.kills | 0);
  p.coins = (p.coins | 0) + (info.coins | 0);
  if (info.won) {
    p.wins = (p.wins | 0) + 1;
    const key = info.role === 'mu' ? 'muWin' : info.role === 'sh' ? 'shWin' : 'inWin';
    p[key] = (p[key] | 0) + 1;
  }
  p.streak = Math.max(p.streak | 0, S.streak | 0);
}
function weekDone(g) { return (S.wk.prog[g.k] | 0) >= g.n; }
function weekReady() { weekRoll(); return WEEK_GOALS.some(g => weekDone(g) && !S.wk.claimed[g.id]) || (weekAllClaimed() && !S.wk.bonus); }
function weekAllClaimed() { return WEEK_GOALS.every(g => S.wk.claimed[g.id]); }
function weekClaim(id) {
  const g = WEEK_GOALS.find(x => x.id === id);
  if (!g || !weekDone(g) || S.wk.claimed[id]) return;
  S.wk.claimed[id] = 1;
  S.coins += g.r;
  seasonAdd(g.s);
  Snd.coin();
  SBX.toast('🗓️ 주간 목표 완료! 🪙 +' + g.r + ' · 시즌 +' + g.s, '#fde047');
  persist();
}
function weekBonus() {
  if (!weekAllClaimed() || S.wk.bonus) return;
  S.wk.bonus = true;
  S.perkPts += 2;
  S.coins += 1000;
  Snd.win();
  SBX.toast('🎊 주간 목표 올클리어! 퍽 포인트 +2 · 🪙 +1000', '#fde047');
  persist();
}
function renderWeek() {
  weekRoll();
  const done = WEEK_GOALS.filter(g => S.wk.claimed[g.id]).length;
  let h = panelHead('🗓️ 주간 목표');
  h += '<div style="font-size:12px;opacity:.7;margin-bottom:6px">' + S.wk.key + ' · 매주 월요일에 새로 시작해요 · ' + done + '/' + WEEK_GOALS.length + ' 완료</div>';
  h += WEEK_GOALS.map(g => {
    const v = Math.min(g.n, S.wk.prog[g.k] | 0);
    const claimed = !!S.wk.claimed[g.id];
    const btn = claimed ? '<small>받음 ✅</small>' : weekDone(g) ? '<button class="btn g" data-wc="' + g.id + '">🪙 ' + g.r + '</button>' : '<small style="opacity:.7">' + v + '/' + g.n + '</small>';
    return '<div style="margin:7px 0;padding:8px 10px;border-radius:10px;background:#1e293b"><div style="display:flex;justify-content:space-between;align-items:center"><span>' + g.t + '</span>' + btn + '</div>' + bar(v / g.n * 100, claimed ? '#64748b' : '#38bdf8') + '</div>';
  }).join('');
  const all = weekAllClaimed();
  h += '<button class="btn o" id="wkBonus" style="width:100%;margin-top:6px" ' + (!all || S.wk.bonus ? 'disabled' : '') + '>' + (S.wk.bonus ? '올클리어 보상 받음 ✅' : '🎊 올클리어 보상 (퍽 포인트 2 + 🪙 1,000)') + '</button>';
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-wc]').forEach(b => b.onclick = () => { weekClaim(b.dataset.wc); renderWeek(); });
  const wb = document.getElementById('wkBonus');
  if (wb) wb.onclick = () => { weekBonus(); renderWeek(); };
}

// ---------- 세트 보상 (수집 완성도) ----------
const SET_STEPS = [
  { pct: 30, coins: 200, label: '30%' },
  { pct: 60, coins: 600, label: '60%' },
  { pct: 100, coins: 2000, label: '완성', perk: 1 }
];
function setStat(cat) {
  const c = SHOP_CATS[cat];
  const total = c.list.length;
  const own = S[c.own].filter(i => c.list[i]).length;
  return { own, total, pct: total ? own / total * 100 : 0, c };
}
function setReady(cat, step) {
  const st = setStat(cat);
  return st.pct >= step.pct && !S.setClaim[cat + ':' + step.pct];
}
function setAnyReady() { return Object.keys(SHOP_CATS).some(k => SET_STEPS.some(s => setReady(k, s))); }
function setClaimStep(cat, pct) {
  const step = SET_STEPS.find(s => s.pct === pct);
  if (!step || !setReady(cat, step)) return;
  S.setClaim[cat + ':' + pct] = 1;
  S.coins += step.coins;
  if (step.perk) S.perkPts += step.perk;
  Snd.coin();
  SBX.toast('🧩 ' + SHOP_CATS[cat].n + ' ' + step.label + ' 보상! 🪙 +' + step.coins + (step.perk ? ' · 퍽 포인트 +' + step.perk : ''), '#fde047');
  persist();
}
function renderSets() {
  let h = panelHead('🧩 세트 보상');
  const all = Object.keys(SHOP_CATS).map(setStat);
  const sumOwn = all.reduce((a, x) => a + x.own, 0), sumAll = all.reduce((a, x) => a + x.total, 0);
  h += '<div style="font-size:13px;opacity:.8;margin-bottom:6px">전체 수집 ' + sumOwn + '/' + sumAll + ' (' + Math.round(sumOwn / Math.max(1, sumAll) * 100) + '%) · 종류별로 30% · 60% · 완성 보상이 있어요</div>';
  Object.keys(SHOP_CATS).forEach(cat => {
    const st = setStat(cat);
    h += '<div style="margin:8px 0;padding:8px 10px;border-radius:10px;background:#1e293b"><div style="display:flex;justify-content:space-between"><b>' + st.c.n + '</b><small>' + st.own + '/' + st.total + '</small></div>' + bar(st.pct, '#a78bfa') +
      '<div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">' + SET_STEPS.map(s => {
        const got = S.setClaim[cat + ':' + s.pct];
        if (got) return '<span style="font-size:12px;opacity:.6">' + s.label + ' ✅</span>';
        if (st.pct >= s.pct) return '<button class="btn g" data-sc="' + cat + ':' + s.pct + '" style="padding:3px 8px;font-size:12px">' + s.label + ' 🪙 ' + s.coins + '</button>';
        return '<span style="font-size:12px;opacity:.55">' + s.label + ' 🔒</span>';
      }).join('') + '</div></div>';
  });
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { const [cat, pct] = b.dataset.sc.split(':'); setClaimStep(cat, +pct); renderSets(); });
}

// ---------- 행운 뽑기 (하루 1번 공짜 · 추가 뽑기는 코인) ----------
const SPIN_PRIZES = [
  { w: 34, e: '🪙', t: '코인 60', coins: 60 },
  { w: 24, e: '🪙', t: '코인 140', coins: 140 },
  { w: 14, e: '💰', t: '코인 320', coins: 320 },
  { w: 8, e: '💰', t: '코인 700', coins: 700 },
  { w: 10, e: '🎫', t: '시즌 XP 120', season: 120 },
  { w: 6, e: '🎫', t: '시즌 XP 300', season: 300 },
  { w: 3, e: '⭐', t: '퍽 포인트 1', perk: 1 },
  { w: 1, e: '💎', t: '코인 2,500', coins: 2500 }
];
const SPIN_COST = 150, SPIN_EXTRA_MAX = 3, SPIN_PITY = 7;
function spinFreeLeft() { return S.spin.last === today() ? 0 : 1; }
function spinExtraLeft() { return S.spin.last === today() ? Math.max(0, SPIN_EXTRA_MAX - (S.spin.extra | 0)) : SPIN_EXTRA_MAX; }
function spinDay() { if (S.spin.last !== today()) { S.spin.last = ''; S.spin.extra = 0; } }
function spinRoll() {
  S.spin.pity++;
  let prize;
  if (S.spin.pity >= SPIN_PITY) {
    prize = weighted(SPIN_PRIZES.filter(p => p.season || p.perk || (p.coins || 0) >= 700));
    S.spin.pity = 0;
  } else {
    prize = weighted(SPIN_PRIZES);
    if (prize.season || prize.perk || (prize.coins || 0) >= 700) S.spin.pity = 0;
  }
  return prize;
}
function spinGive(p) {
  if (p.coins) S.coins += p.coins;
  if (p.season) seasonAdd(p.season);
  if (p.perk) S.perkPts += p.perk;
  S.spin.total++;
  S.spin.log.unshift(p.e + ' ' + p.t);
  if (S.spin.log.length > 8) S.spin.log.length = 8;
}
function spinPull() {
  spinDay();
  if (spinFreeLeft()) { S.spin.last = today(); }
  else if (spinExtraLeft() > 0 && S.coins >= SPIN_COST) { S.coins -= SPIN_COST; S.spin.extra++; }
  else return null;
  if (S.spin.last !== today()) S.spin.last = today();
  const p = spinRoll();
  spinGive(p);
  persist();
  return p;
}
let spinBusy = false;
function renderSpin() {
  spinDay();
  const free = spinFreeLeft(), extra = spinExtraLeft();
  let h = panelHead('🎰 행운 뽑기 <small style="opacity:.7">🪙 ' + SBX.fmt(S.coins) + '</small>');
  h += '<div id="spinBox" style="text-align:center;font-size:58px;margin:10px 0;height:72px">🎰</div>';
  h += '<div id="spinMsg" style="text-align:center;min-height:22px;font-weight:800">' + (free ? '오늘 공짜 뽑기가 남아 있어요!' : extra ? '추가 뽑기 ' + extra + '번 (🪙 ' + SPIN_COST + ')' : '오늘은 모두 뽑았어요') + '</div>';
  h += '<button class="btn g" id="spinGo" style="width:100%;margin:8px 0" ' + (free || (extra && S.coins >= SPIN_COST) ? '' : 'disabled') + '>' + (free ? '🎁 공짜로 뽑기' : '🎰 ' + SPIN_COST + ' 🪙 으로 뽑기') + '</button>';
  h += '<small style="opacity:.7">' + SPIN_PITY + '번째 뽑기마다 좋은 상품이 꼭 나와요 (지금까지 ' + S.spin.pity + '/' + SPIN_PITY + ')</small>';
  h += '<hr style="opacity:.2"><b>🎁 상품표</b><div style="font-size:13px;line-height:1.7;margin-top:4px">' + SPIN_PRIZES.map(p => p.e + ' ' + p.t + ' <small style="opacity:.6">' + Math.round(p.w / SPIN_PRIZES.reduce((a, x) => a + x.w, 0) * 100) + '%</small>').join(' · ') + '</div>';
  h += '<hr style="opacity:.2"><b>🧾 최근 결과 (총 ' + S.spin.total + '번)</b><div style="font-size:13px;margin-top:4px">' + (S.spin.log.length ? S.spin.log.join('<br>') : '<span style="opacity:.6">아직 없어요</span>') + '</div>';
  UI.panelBox.innerHTML = h;
  bindClose();
  document.getElementById('spinGo').onclick = () => {
    if (spinBusy) return;
    spinBusy = true;
    const box = document.getElementById('spinBox');
    let n = 0;
    const iv = setInterval(() => { box.textContent = SPIN_PRIZES[n++ % SPIN_PRIZES.length].e; Snd.tick(); }, 70);
    setTimeout(() => {
      clearInterval(iv);
      spinBusy = false;
      const p = spinPull();
      if (UI.cur !== 'spin') return;
      if (!p) { renderSpin(); return; }
      renderSpin();
      document.getElementById('spinBox').textContent = p.e;
      document.getElementById('spinMsg').textContent = '🎉 ' + p.t + ' 획득!';
      Snd.coin();
    }, 1200);
  };
}

// ---------- 분석 (최근 경기로 보는 내 플레이) ----------
function sparkline(vals) {
  const bars = '▁▂▃▄▅▆▇█';
  if (!vals.length) return '';
  const mx = Math.max(...vals, 1);
  return vals.map(v => bars[Math.min(7, Math.floor(v / mx * 7.999))]).join('');
}
function insightData() {
  const h = S.history.slice().reverse();
  const n = h.length;
  const sum = k => h.reduce((a, r) => a + (+r[k] || 0), 0);
  const wins = h.filter(r => r.won).length;
  const roles = { mu: 0, sh: 0, in: 0 };
  h.forEach(r => { if (roles[r.role] !== undefined) roles[r.role]++; });
  const surv = h.filter(r => r.alive).length;
  let bestMap = null, worstMap = null;
  Object.keys(S.mapStats).forEach(id => {
    const m = S.mapStats[id];
    if (m.r < 3) return;
    const wr = m.w / m.r;
    if (!bestMap || wr > bestMap.wr) bestMap = { id, wr, r: m.r };
    if (!worstMap || wr < worstMap.wr) worstMap = { id, wr, r: m.r };
  });
  const windows = [];
  for (let i = 0; i < n; i += 4) {
    const seg = h.slice(i, i + 4);
    windows.push(Math.round(seg.filter(r => r.won).length / seg.length * 100));
  }
  return { n, wins, coins: n ? sum('coins') / n : 0, kills: n ? sum('kills') / n : 0, got: n ? sum('got') / n : 0, roles, surv, bestMap, worstMap, windows };
}
function insightAdvice(d) {
  const tips = [];
  if (!d.n) return ['한 판만 해 보면 분석이 시작돼요'];
  const wr = d.wins / d.n;
  if (wr < .35) tips.push('😇 시민일 때는 한 곳에 오래 머물지 말고 코인을 모으며 자주 움직여 보세요.');
  if (wr >= .6) tips.push('🔥 승률이 높아요! 랭크 점수를 노려 볼 만해요.');
  if (d.surv / d.n < .4) tips.push('🛡️ 살아남은 판이 적어요. 방어막이나 투명화 파워업을 일부러 챙겨 보세요.');
  if (d.kills < 0.8 && d.roles.mu) tips.push('🔪 살인자일 때는 던진 칼로 멀리 있는 사람부터 노려 보세요.');
  if (d.coins < 12) tips.push('🪙 코인이 적게 모여요. 코인 비 같은 이벤트를 놓치지 마세요.');
  if (d.worstMap) { const m = MAPS.find(x => x.id === d.worstMap.id); if (m && d.worstMap.wr < .3) tips.push('🗺️ ' + m.n + '에서 자주 졌어요. 지형을 외워 두면 좋아요.'); }
  if (!tips.length) tips.push('👍 고르게 잘하고 있어요. 새 스킬이나 모드에 도전해 보세요.');
  return tips;
}
function renderInsight() {
  const d = insightData();
  let h = panelHead('📈 플레이 분석');
  if (!d.n) {
    h += '<p style="opacity:.75">최근 경기 기록이 아직 없어요. 한 판 하고 다시 와 주세요!</p>';
    UI.panelBox.innerHTML = h; bindClose(); return;
  }
  h += '<div style="font-size:12px;opacity:.7">최근 ' + d.n + '판 기준</div>';
  h += '<table style="width:100%;font-size:14px;line-height:1.9"><tr><td>📈 승률</td><td style="text-align:right">' + Math.round(d.wins / d.n * 100) + '% (' + d.wins + '/' + d.n + ')</td></tr>' +
    '<tr><td>🛡️ 생존률</td><td style="text-align:right">' + Math.round(d.surv / d.n * 100) + '%</td></tr>' +
    '<tr><td>🔪 판당 처치</td><td style="text-align:right">' + d.kills.toFixed(1) + '</td></tr>' +
    '<tr><td>🪙 판당 코인</td><td style="text-align:right">' + d.coins.toFixed(1) + '</td></tr>' +
    '<tr><td>🎁 판당 보상</td><td style="text-align:right">' + d.got.toFixed(1) + '</td></tr></table>';
  h += '<hr style="opacity:.2"><b>📊 승률 흐름 (4판씩)</b><div style="font-size:26px;letter-spacing:3px;margin:4px 0;color:#38bdf8">' + sparkline(d.windows) + '</div><small style="opacity:.65">' + d.windows.map(w => w + '%').join(' → ') + '</small>';
  h += '<hr style="opacity:.2"><b>🎭 맡은 역할</b><div style="font-size:14px;margin-top:4px">🔪 ' + d.roles.mu + ' · 🔫 ' + d.roles.sh + ' · 😇 ' + d.roles.in + '</div>';
  const mapLine = (label, x) => x ? '<div style="font-size:14px">' + label + ' ' + ((MAPS.find(m => m.id === x.id) || { n: x.id }).n) + ' <small style="opacity:.7">승률 ' + Math.round(x.wr * 100) + '% (' + x.r + '판)</small></div>' : '';
  h += '<hr style="opacity:.2"><b>🗺️ 맵</b><div style="margin-top:4px">' + (mapLine('👍 잘하는 맵', d.bestMap) + mapLine('👎 어려운 맵', d.worstMap) || '<small style="opacity:.6">같은 맵 3판 이상 하면 보여요</small>') + '</div>';
  h += '<hr style="opacity:.2"><b>💡 조언</b>' + insightAdvice(d).map(t => '<div style="font-size:13px;line-height:1.6;margin-top:4px">' + t + '</div>').join('');
  UI.panelBox.innerHTML = h;
  bindClose();
}

// ---------- 연결 ----------
const _recordRoundBase = recordRound;
recordRound = function (info) {
  _recordRoundBase(info);
  weekAdd(info);
  try { rankApply(info); } catch (e) { /* 랭크는 부가 기능 */ }
};
MENU_ITEMS.push(['rank', '🏅', '랭크'], ['week', '🗓️', '주간 목표'], ['sets', '🧩', '세트 보상'], ['spin', '🎰', '행운 뽑기'], ['insight', '📈', '플레이 분석']);
PANEL_EXT.rank = renderRank;
PANEL_EXT.week = renderWeek;
PANEL_EXT.sets = renderSets;
PANEL_EXT.spin = renderSpin;
PANEL_EXT.insight = renderInsight;
const _renderMenuBase = renderMenu;
renderMenu = function () {
  _renderMenuBase();
  const mark = { week: weekReady(), sets: setAnyReady(), spin: spinDay() || spinFreeLeft() > 0 };
  UI.panelBox.querySelectorAll('[data-m]').forEach(b => { if (mark[b.dataset.m]) b.insertAdjacentHTML('beforeend', ' <span style="color:#f87171">●</span>'); });
};

// ---------- 추가 퀘스트 · 업적 · 칭호 · 팁 ----------
QUEST_POOL.push(
  { id: 'coin250', t: '코인 250개 모으기', k: 'coins', n: 250, r: 260 },
  { id: 'win8', t: '8번 승리하기', k: 'wins', n: 8, r: 260 },
  { id: 'kill16', t: '16명 처치하기', k: 'kills', n: 16, r: 260 },
  { id: 'round16', t: '16라운드 플레이', k: 'rounds', n: 16, r: 160 },
  { id: 'power20', t: '파워업 20개 먹기', k: 'power', n: 20, r: 180 },
  { id: 'stab12', t: '찌르기 12번 성공', k: 'stab', n: 12, r: 150 },
  { id: 'shot8', t: '총으로 8번 명중', k: 'shot', n: 8, r: 170 }
);
ACHIEVEMENTS.push(
  { id: 'a_rank_s', t: '실버 달성', test: s => s.rpBest >= RP_TIER, r: 200 },
  { id: 'a_rank_g', t: '골드 달성', test: s => s.rpBest >= RP_TIER * 2, r: 400 },
  { id: 'a_rank_p', t: '플래티넘 달성', test: s => s.rpBest >= RP_TIER * 3, r: 700 },
  { id: 'a_rank_d', t: '다이아 달성', test: s => s.rpBest >= RP_TIER * 4, r: 1200 },
  { id: 'a_rank_m', t: '마스터 달성', test: s => s.rpBest >= RP_TIER * 5, r: 2000 },
  { id: 'a_rank_l', t: '전설 달성', test: s => s.rpBest >= RP_TIER * 6, r: 4000 },
  { id: 'a_spin10', t: '행운 뽑기 10번', test: s => s.spin.total >= 10, r: 200 },
  { id: 'a_spin50', t: '행운 뽑기 50번', test: s => s.spin.total >= 50, r: 700 },
  { id: 'a_sets1', t: '세트 보상 3개 받기', test: s => Object.keys(s.setClaim).length >= 3, r: 300 },
  { id: 'a_sets2', t: '세트 보상 10개 받기', test: s => Object.keys(s.setClaim).length >= 10, r: 900 },
  { id: 'a_week1', t: '주간 목표 올클리어', test: s => s.wk.bonus, r: 600 },
  { id: 'a_win200', t: '200승 달성', test: s => s.wins >= 200, r: 1500 },
  { id: 'a_kill600', t: '600명 처치', test: s => s.kills >= 600, r: 1200 },
  { id: 'a_round500', t: '500라운드 플레이', test: s => s.rounds >= 500, r: 1000 },
  { id: 'a_streak15', t: '15연승', test: s => s.bestStreak >= 15, r: 1500 },
  { id: 'a_play10h', t: '플레이 10시간', test: s => s.playSec >= 36000, r: 800 }
);
TITLES.push(
  { n: '랭커', cond: '골드 달성', test: s => (s.rpBest | 0) >= RP_TIER * 2 },
  { n: '엘리트', cond: '다이아 달성', test: s => (s.rpBest | 0) >= RP_TIER * 4 },
  { n: '챔피언', cond: '전설 달성', test: s => (s.rpBest | 0) >= RP_TIER * 6 },
  { n: '행운아', cond: '행운 뽑기 30번', test: s => s.spin.total >= 30 },
  { n: '꾸준한 사람', cond: '주간 목표 올클리어', test: s => s.wk.bonus }
);
TIPS.gen.push(
  '🏅 이기면 랭크 점수가 올라요. 메뉴의 랭크에서 내 등급을 볼 수 있어요.',
  '🗓️ 주간 목표는 월요일마다 새로 시작해요. 메뉴에서 진행도를 확인하세요.',
  '🧩 수집품이 30% · 60% · 완성에 도달하면 세트 보상이 있어요.',
  '🎰 행운 뽑기는 하루 한 번 공짜! 7번째마다 좋은 상품이 나와요.'
);

/* ============================================================
   👗 꾸미기 프리셋 · 🎭 역할 숙련 · 📅 이달의 출석
   ============================================================ */
Object.assign(S, { presets: [null, null, null], roleLv: { mu: 0, sh: 0, in: 0 }, month: { key: '', days: [], claimed: {} } });
const _mergeSaveBase2 = mergeSave;
mergeSave = function (save) {
  _mergeSaveBase2(save);
  if (!Array.isArray(S.presets) || S.presets.length !== 3) S.presets = [null, null, null];
  S.roleLv = Object.assign({ mu: 0, sh: 0, in: 0 }, S.roleLv || {});
  S.month = Object.assign({ key: '', days: [], claimed: {} }, S.month || {});
  if (!Array.isArray(S.month.days)) S.month.days = [];
  if (!S.month.claimed || typeof S.month.claimed !== 'object') S.month.claimed = {};
};

// ---------- 꾸미기 프리셋 ----------
const LOOK_KEYS = [['knife', 'ownK', KNIVES, '🔪'], ['gun', 'ownG', GUNS, '🔫'], ['trail', 'ownT', TRAILS, '✨'], ['hat', 'ownH', HATS, '🎩'], ['aura', 'ownA', AURAS, '💫'], ['pet', 'ownP', PETS, '🐾']];
function presetSave(i) {
  const p = {};
  LOOK_KEYS.forEach(([k]) => { p[k] = S[k] | 0; });
  S.presets[i] = p;
  persist();
}
function presetApply(i) {
  const p = S.presets[i];
  if (!p) return 0;
  let missing = 0;
  LOOK_KEYS.forEach(([k, own, list]) => {
    if (S[own].includes(p[k]) && list[p[k]]) S[k] = p[k];
    else missing++;
  });
  applyLook(me);
  persist();
  return missing;
}
function presetSummary(p) {
  return LOOK_KEYS.map(([k, own, list, em]) => {
    const it = list[p[k]];
    return it ? em + ' ' + (it.e ? it.e + ' ' : '') + it.n : '';
  }).filter(Boolean).join(' · ');
}
function renderPresets() {
  let h = panelHead('👗 꾸미기 프리셋');
  h += '<div style="font-size:13px;opacity:.8;margin-bottom:6px">지금 장착한 모습을 3칸에 저장해 두고 한 번에 바꿀 수 있어요.</div>';
  h += '<div style="padding:8px 10px;border-radius:10px;background:#0f172a;font-size:13px;margin-bottom:8px"><b>지금 모습</b><br>' + presetSummary(LOOK_KEYS.reduce((o, [k]) => { o[k] = S[k] | 0; return o; }, {})) + '</div>';
  for (let i = 0; i < 3; i++) {
    const p = S.presets[i];
    h += '<div style="margin:7px 0;padding:8px 10px;border-radius:10px;background:#1e293b"><div style="display:flex;justify-content:space-between;align-items:center"><b>프리셋 ' + (i + 1) + '</b><span>' +
      (p ? '<button class="btn g" data-pa="' + i + '" style="padding:3px 8px">적용</button> ' : '') + '<button class="btn o" data-ps="' + i + '" style="padding:3px 8px">' + (p ? '덮어쓰기' : '저장') + '</button></span></div>' +
      '<div style="font-size:12px;opacity:.8;margin-top:4px">' + (p ? presetSummary(p) : '비어 있어요') + '</div></div>';
  }
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-ps]').forEach(b => b.onclick = () => { presetSave(+b.dataset.ps); SBX.toast('👗 프리셋 ' + (+b.dataset.ps + 1) + ' 저장!'); renderPresets(); });
  UI.panelBox.querySelectorAll('[data-pa]').forEach(b => b.onclick = () => {
    const miss = presetApply(+b.dataset.pa);
    SBX.toast(miss ? '👗 적용했어요 (없는 아이템 ' + miss + '개는 그대로)' : '👗 프리셋을 적용했어요!');
    Snd.click();
    renderPresets();
  });
}

// ---------- 역할 숙련 (역할별 승리 수로 단계가 올라가요) ----------
const ROLE_META = { mu: { em: '🔪', n: '살인자' }, sh: { em: '🔫', n: '보안관' }, in: { em: '😇', n: '시민' } };
const ROLE_STEPS = [3, 8, 15, 25, 40, 60, 90, 130];
const ROLE_PRIZE = [100, 200, 350, 500, 800, 1200, 1800, 3000];
function roleWins(r) { return S.roleStats[r] ? S.roleStats[r].w | 0 : 0; }
function roleReachedLv(r) { const w = roleWins(r); let lv = 0; while (lv < ROLE_STEPS.length && w >= ROLE_STEPS[lv]) lv++; return lv; }
function roleReady(r) { return roleReachedLv(r) > (S.roleLv[r] | 0); }
function roleAnyReady() { return Object.keys(ROLE_META).some(roleReady); }
function roleClaim(r) {
  if (!roleReady(r)) return;
  const lv = S.roleLv[r] | 0;
  S.roleLv[r] = lv + 1;
  S.coins += ROLE_PRIZE[lv];
  Snd.coin();
  SBX.toast(ROLE_META[r].em + ' ' + ROLE_META[r].n + ' 숙련 ' + (lv + 1) + '단계! 🪙 +' + ROLE_PRIZE[lv], '#fde047');
  persist();
}
function renderRoleMastery() {
  let h = panelHead('🎭 역할 숙련');
  h += '<div style="font-size:13px;opacity:.8;margin-bottom:6px">역할별로 이길수록 단계가 올라가고 보상을 받아요.</div>';
  Object.keys(ROLE_META).forEach(r => {
    const m = ROLE_META[r], w = roleWins(r), cl = S.roleLv[r] | 0;
    const next = ROLE_STEPS[Math.min(cl, ROLE_STEPS.length - 1)];
    const maxed = cl >= ROLE_STEPS.length;
    h += '<div style="margin:8px 0;padding:8px 10px;border-radius:10px;background:#1e293b"><div style="display:flex;justify-content:space-between;align-items:center"><b>' + m.em + ' ' + m.n + ' <small style="opacity:.7">' + cl + '/' + ROLE_STEPS.length + '단계</small></b>' +
      (roleReady(r) ? '<button class="btn g" data-rc="' + r + '">🪙 ' + ROLE_PRIZE[cl] + '</button>' : maxed ? '<small>완료 ✅</small>' : '<small style="opacity:.7">' + w + '/' + next + '승</small>') + '</div>' +
      bar(maxed ? 100 : w / next * 100, '#f59e0b') + '<small style="opacity:.6">' + (S.roleStats[r] ? S.roleStats[r].r | 0 : 0) + '판 · 승률 ' + winPct(S.roleStats[r]) + '</small></div>';
  });
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-rc]').forEach(b => b.onclick = () => { roleClaim(b.dataset.rc); renderRoleMastery(); });
}

// ---------- 이달의 출석 (그 달에 접속한 날 수로 보상) ----------
const MONTH_STEPS = [
  { d: 3, coins: 150 }, { d: 7, coins: 400 }, { d: 12, coins: 700, perk: 1 }, { d: 18, coins: 1000 },
  { d: 24, coins: 1600, perk: 1 }, { d: 30, coins: 3000, perk: 2 }
];
function monthRoll() {
  const k = today().slice(0, 7);
  if (S.month.key !== k) S.month = { key: k, days: [], claimed: {} };
  const t = today();
  if (!S.month.days.includes(t)) { S.month.days.push(t); persist(); }
}
function monthReady() { monthRoll(); return MONTH_STEPS.some(s => S.month.days.length >= s.d && !S.month.claimed[s.d]); }
function monthClaim(d) {
  const s = MONTH_STEPS.find(x => x.d === d);
  if (!s || S.month.days.length < d || S.month.claimed[d]) return;
  S.month.claimed[d] = 1;
  S.coins += s.coins;
  if (s.perk) S.perkPts += s.perk;
  Snd.coin();
  SBX.toast('📅 ' + d + '일 출석 보상! 🪙 +' + s.coins + (s.perk ? ' · 퍽 포인트 +' + s.perk : ''), '#fde047');
  persist();
}
function renderMonth() {
  monthRoll();
  const n = S.month.days.length;
  const now = new Date();
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  let h = panelHead('📅 이달의 출석');
  h += '<div style="font-size:13px;opacity:.8;margin-bottom:6px">' + S.month.key + ' · 이번 달 ' + n + '일 접속 (이 달은 ' + last + '일까지)</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:10px">';
  for (let d = 1; d <= last; d++) {
    const key = S.month.key + '-' + String(d).padStart(2, '0');
    const on = S.month.days.includes(key);
    h += '<div style="text-align:center;padding:4px 0;border-radius:6px;font-size:12px;background:' + (on ? '#166534' : '#1e293b') + ';' + (key === today() ? 'outline:2px solid #fde047;' : '') + '">' + d + '</div>';
  }
  h += '</div>';
  MONTH_STEPS.forEach(s => {
    const got = !!S.month.claimed[s.d], ok = n >= s.d;
    h += '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>' + s.d + '일 출석</span>' +
      (got ? '<small>받음 ✅</small>' : ok ? '<button class="btn g" data-mc="' + s.d + '">🪙 ' + s.coins + (s.perk ? ' + ⭐' + s.perk : '') + '</button>' : '<small style="opacity:.6">🪙 ' + s.coins + (s.perk ? ' + ⭐' + s.perk : '') + ' · ' + (s.d - n) + '일 남음</small>') + '</div>';
  });
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-mc]').forEach(b => b.onclick = () => { monthClaim(+b.dataset.mc); renderMonth(); });
}

// ---------- 연결 ----------
MENU_ITEMS.push(['presets', '👗', '프리셋'], ['rolem', '🎭', '역할 숙련'], ['month', '📅', '이달의 출석']);
PANEL_EXT.presets = renderPresets;
PANEL_EXT.rolem = renderRoleMastery;
PANEL_EXT.month = renderMonth;
const _renderMenuBase2 = renderMenu;
renderMenu = function () {
  _renderMenuBase2();
  const mark = { rolem: roleAnyReady(), month: monthReady() };
  UI.panelBox.querySelectorAll('[data-m]').forEach(b => { if (mark[b.dataset.m]) b.insertAdjacentHTML('beforeend', ' <span style="color:#f87171">●</span>'); });
};
ACHIEVEMENTS.push(
  { id: 'a_role_mu', t: '살인자 숙련 4단계', test: s => (s.roleLv.mu | 0) >= 4, r: 500 },
  { id: 'a_role_sh', t: '보안관 숙련 4단계', test: s => (s.roleLv.sh | 0) >= 4, r: 500 },
  { id: 'a_role_in', t: '시민 숙련 4단계', test: s => (s.roleLv.in | 0) >= 4, r: 500 },
  { id: 'a_role_all', t: '모든 역할 숙련 8단계', test: s => ['mu', 'sh', 'in'].every(r => (s.roleLv[r] | 0) >= 8), r: 5000 },
  { id: 'a_month12', t: '한 달에 12일 출석', test: s => s.month.days.length >= 12, r: 500 },
  { id: 'a_month30', t: '한 달 개근', test: s => s.month.days.length >= 30, r: 3000 },
  { id: 'a_preset3', t: '프리셋 3칸 모두 저장', test: s => s.presets.every(Boolean), r: 200 }
);
TITLES.push(
  { n: '개근상', cond: '한 달에 18일 출석', test: s => s.month.days.length >= 18 },
  { n: '만능 플레이어', cond: '모든 역할 숙련 4단계', test: s => ['mu', 'sh', 'in'].every(r => (s.roleLv[r] | 0) >= 4) }
);

/* ============================================================
   🎯 소원 목록 — 갖고 싶은 아이템을 5개까지 찜해 두고, 얼마나 남았는지 · 몇 판이면 살 수 있는지 봐요
   ============================================================ */
Object.assign(S, { wish: [] });
const _mergeSaveBase3 = mergeSave;
mergeSave = function (save) {
  _mergeSaveBase3(save);
  if (!Array.isArray(S.wish)) S.wish = [];
  S.wish = S.wish.filter(w => w && SHOP_CATS[w.cat] && SHOP_CATS[w.cat].list[w.i]).slice(0, WISH_MAX);
};
const WISH_MAX = 5;
let wishCat = 'knife', wishPage = 0;
const WISH_PAGE = 6;
function wishHas(cat, i) { return S.wish.some(w => w.cat === cat && w.i === i); }
function wishToggle(cat, i) {
  const at = S.wish.findIndex(w => w.cat === cat && w.i === i);
  if (at >= 0) { S.wish.splice(at, 1); persist(); return true; }
  if (S.wish.length >= WISH_MAX) { SBX.toast('🎯 소원 목록은 ' + WISH_MAX + '개까지예요'); return false; }
  S.wish.push({ cat, i });
  persist();
  return true;
}
function avgEarn() {
  const h = S.history.filter(r => (r.got | 0) > 0);
  if (h.length < 3) return 25;
  return Math.max(5, h.reduce((a, r) => a + r.got, 0) / h.length);
}
function wishEta(price) {
  const need = price - S.coins;
  if (need <= 0) return 0;
  return Math.ceil(need / avgEarn());
}
function wishBuy(cat, i) {
  const c = SHOP_CATS[cat], it = c.list[i];
  if (!it || S[c.own].includes(i) || S.coins < it.p) return false;
  S.coins -= it.p;
  S[c.own].push(i);
  if (c.sel) S[c.sel] = i;
  S.wish = S.wish.filter(w => !(w.cat === cat && w.i === i));
  if (typeof applyLook === 'function') applyLook(me);
  Snd.coin();
  SBX.toast('🎉 ' + (it.e ? it.e + ' ' : '') + it.n + ' 구매!', '#fde047');
  persist();
  return true;
}
function wishName(it) { return (it.e ? it.e + ' ' : '') + it.n; }
function renderWish() {
  const c = SHOP_CATS[wishCat];
  const notOwned = c.list.map((it, i) => i).filter(i => !S[c.own].includes(i)).sort((a, b) => (c.list[a].p || 0) - (c.list[b].p || 0));
  const pages = Math.max(1, Math.ceil(notOwned.length / WISH_PAGE));
  wishPage = Math.min(wishPage, pages - 1);
  let h = panelHead('🎯 소원 목록 <small style="opacity:.7">🪙 ' + SBX.fmt(S.coins) + '</small>');
  h += '<div style="font-size:12px;opacity:.7;margin-bottom:6px">판당 평균 보상 약 ' + Math.round(avgEarn()) + ' 🪙 기준으로 예상해요</div>';
  if (!S.wish.length) h += '<p style="opacity:.7;font-size:13px">아래에서 ⭐ 를 눌러 찜해 보세요!</p>';
  S.wish.forEach(w => {
    const cc = SHOP_CATS[w.cat], it = cc.list[w.i];
    const eta = wishEta(it.p), can = S.coins >= it.p;
    h += '<div style="margin:6px 0;padding:8px 10px;border-radius:10px;background:#1e293b"><div style="display:flex;justify-content:space-between;align-items:center"><span>' + cc.n.split(' ')[0] + ' <b>' + wishName(it) + '</b> ' + (it.r ? rarityTag(it) : '') + '</span>' +
      (can ? '<button class="btn g" data-wb="' + w.cat + ':' + w.i + '" style="padding:3px 8px">🪙 ' + SBX.fmt(it.p) + ' 구매</button>' : '<small style="opacity:.75">🪙 ' + SBX.fmt(it.p) + '</small>') + '</div>' +
      bar(Math.min(100, S.coins / Math.max(1, it.p) * 100), can ? '#22c55e' : '#38bdf8') +
      '<div style="display:flex;justify-content:space-between;font-size:12px;opacity:.8"><span>' + (can ? '살 수 있어요!' : '부족 ' + SBX.fmt(it.p - S.coins) + ' 🪙 · 약 ' + eta + '판') + '</span><a data-wr="' + w.cat + ':' + w.i + '" style="color:#f87171;cursor:pointer">빼기</a></div></div>';
  });
  h += '<hr style="opacity:.2"><div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px">' + Object.keys(SHOP_CATS).map(k => '<button class="btn ' + (wishCat === k ? 'g' : '') + '" data-wt="' + k + '" style="padding:4px 8px;font-size:12px">' + SHOP_CATS[k].n + '</button>').join('') + '</div>';
  if (!notOwned.length) h += '<p style="opacity:.7;font-size:13px">이 종류는 모두 모았어요! 🎉</p>';
  notOwned.slice(wishPage * WISH_PAGE, wishPage * WISH_PAGE + WISH_PAGE).forEach(i => {
    const it = c.list[i], on = wishHas(wishCat, i);
    h += '<div style="display:flex;justify-content:space-between;align-items:center;margin:5px 0"><span>' + wishName(it) + ' ' + (it.r ? rarityTag(it) : '') + ' <small style="opacity:.7">🪙 ' + SBX.fmt(it.p) + '</small></span><button class="btn ' + (on ? 'g' : '') + '" data-wa="' + i + '" style="padding:3px 9px">' + (on ? '⭐' : '☆') + '</button></div>';
  });
  h += '<div style="display:flex;justify-content:center;gap:10px;align-items:center;margin-top:8px"><button class="btn" data-wp="-1" ' + (wishPage === 0 ? 'disabled' : '') + '>◀</button><small>' + (wishPage + 1) + '/' + pages + '</small><button class="btn" data-wp="1" ' + (wishPage >= pages - 1 ? 'disabled' : '') + '>▶</button></div>';
  UI.panelBox.innerHTML = h;
  bindClose();
  const q = sel => UI.panelBox.querySelectorAll(sel);
  q('[data-wt]').forEach(b => b.onclick = () => { wishCat = b.dataset.wt; wishPage = 0; renderWish(); });
  q('[data-wp]').forEach(b => b.onclick = () => { wishPage = Math.max(0, wishPage + +b.dataset.wp); renderWish(); });
  q('[data-wa]').forEach(b => b.onclick = () => { wishToggle(wishCat, +b.dataset.wa); renderWish(); });
  q('[data-wr]').forEach(b => b.onclick = () => { const [cat, i] = b.dataset.wr.split(':'); wishToggle(cat, +i); renderWish(); });
  q('[data-wb]').forEach(b => b.onclick = () => { const [cat, i] = b.dataset.wb.split(':'); wishBuy(cat, +i); renderWish(); });
}
MENU_ITEMS.push(['wish', '🎯', '소원 목록']);
PANEL_EXT.wish = renderWish;
const _renderMenuBase3 = renderMenu;
renderMenu = function () {
  _renderMenuBase3();
  const ready = S.wish.some(w => { const it = SHOP_CATS[w.cat].list[w.i]; return it && S.coins >= it.p && !S[SHOP_CATS[w.cat].own].includes(w.i); });
  if (!ready) return;
  const b = UI.panelBox.querySelector('[data-m="wish"]');
  if (b) b.insertAdjacentHTML('beforeend', ' <span style="color:#f87171">●</span>');
};
ACHIEVEMENTS.push(
  { id: 'a_wish1', t: '소원 목록에 아이템 찜하기', test: s => s.wish.length >= 1, r: 50 },
  { id: 'a_wish5', t: '소원 목록 5개 가득 채우기', test: s => s.wish.length >= WISH_MAX, r: 150 }
);

/* ============================================================
   🕵️ 탐정 확장 — 저장 · 라운드 상태 · 특성(업그레이드)
   - 연습 경기와 사건 파일에서만 동작해요 (방 경기는 모두의 조건을 같게 두려고 꺼 둬요)
   - 새 재화 🔎 증거 토큰: 단서 · 임무 · 지목 · 사건 파일로 모아서 도구와 특성을 사요
   ============================================================ */
function detDefaults() {
  return {
    tok: 5, earned: 0, upg: {}, inv: { flash: 1, soda: 1 }, eq: 'flash', cases: {},
    stat: { clues: 0, erased: 0, accOk: 0, accNo: 0, ask: 0, device: 0, gadget: 0, mission: 0, rounds: 0, hides: 0, bells: 0, vents: 0, breakers: 0, boxes: 0, cctv: 0 },
    seenDev: {}, seenGad: {}, log: [], daily: null, off: {}
  };
}
Object.assign(S, { det: detDefaults() });
function detNormalize(raw) {
  const base = detDefaults();
  const src = raw && typeof raw === 'object' ? raw : {};
  const d = Object.assign(base, src);
  d.tok = Math.max(0, d.tok | 0);
  d.earned = Math.max(0, d.earned | 0);
  ['upg', 'inv', 'cases', 'seenDev', 'seenGad', 'off'].forEach(k => { if (!d[k] || typeof d[k] !== 'object') d[k] = {}; });
  d.stat = Object.assign(detDefaults().stat, d.stat || {});
  if (!Array.isArray(d.log)) d.log = [];
  if (typeof d.eq !== 'string') d.eq = 'flash';
  if (!d.daily || typeof d.daily !== 'object' || !d.daily.base || !d.daily.got) d.daily = null;
  return d;
}
const _mergeSaveBase4 = mergeSave;
mergeSave = function (save) {
  _mergeSaveBase4(save);
  S.det = detNormalize(save && save.det);
};

// 한 라운드 동안만 쓰는 상태
const Det = {
  pending: null, cs: null, on: false, t: 0, clues: [], culprits: [], marks: {}, asked: [], testimony: [], witness: [],
  accused: false, accOk: false, found: 0, erased: 0, devices: [], used: 0, gadUsed: 0, carry: 0, hide: null, hideT: 0,
  darkT: 0, darkSave: null, camT: 0, fogSave: null, slowT: 0, decoy: null, mission: null, near: null, nextClue: 0, jumps: 0, wasAir: false,
  quad: {}, tokGain: 0, summary: '', loading: false, hudAcc: 0
};

// ---------- 특성 ----------
const DET_UPGRADES = [
  { id: 'eye', e: '👁️', n: '관찰력', max: 4, cost: [6, 12, 20, 32], d: lv => '단서 조사 시간 −' + lv * 15 + '%' },
  { id: 'note', e: '📓', n: '자동 정리', max: 1, cost: [18], d: lv => lv ? '수첩에서 단서와 어긋나는 사람을 자동으로 지워요' : '아직 수첩을 직접 표시해야 해요' },
  { id: 'bag', e: '🎒', n: '도구 가방', max: 3, cost: [8, 18, 34], d: lv => '한 판에 도구를 ' + (2 + lv) + '번까지 사용' },
  { id: 'sense', e: '🧭', n: '증거 감각', max: 2, cost: [10, 24], d: lv => lv >= 2 ? '미니맵에 단서와 장치가 모두 보여요' : lv ? '미니맵에 단서가 보여요' : '미니맵에는 아직 안 보여요' },
  { id: 'hide', e: '🚪', n: '은신술', max: 3, cost: [6, 14, 26], d: lv => '옷장에 ' + (6 + lv * 2) + '초까지 숨기' },
  { id: 'deal', e: '🤝', n: '정보 거래', max: 4, cost: [10, 18, 28, 40], d: lv => '라운드 증거 토큰 +' + lv * 10 + '%' },
  { id: 'talk', e: '💬', n: '화술', max: 2, cost: [9, 22], d: lv => '탐문에서 쓸 만한 증언이 나올 확률 +' + lv * 15 + '%' },
  { id: 'gift', e: '🍀', n: '비상금', max: 3, cost: [7, 15, 27], d: lv => '라운드 시작 때 ' + lv * 15 + '% 확률로 도구 1회 추가' }
];
function detLv(id) {
  const u = DET_UPGRADES.find(x => x.id === id);
  return u ? Math.min(u.max, S.det.upg[id] | 0) : 0;
}
function detUpgrade(id) {
  const u = DET_UPGRADES.find(x => x.id === id);
  if (!u) return false;
  const lv = detLv(id);
  if (lv >= u.max) return false;
  if (S.det.tok < u.cost[lv]) { SBX.toast('🔎 증거 토큰이 모자라요'); Snd.deny(); return false; }
  S.det.tok -= u.cost[lv];
  S.det.upg[id] = lv + 1;
  Snd.level();
  SBX.toast(u.e + ' ' + u.n + ' Lv.' + (lv + 1), '#fde047');
  checkAchievements();
  persist();
  return true;
}

// ---------- 탐정 등급 (지금까지 번 토큰 기준) ----------
const DET_RANKS = [
  { n: '🔰 수습 조사원', at: 0 }, { n: '🔍 조사원', at: 30 }, { n: '🕵️ 탐정', at: 90 },
  { n: '🎩 명탐정', at: 200 }, { n: '🦉 수석 탐정', at: 400 }, { n: '👑 전설의 탐정', at: 750 }
];
function detRank() {
  let i = 0;
  while (i + 1 < DET_RANKS.length && S.det.earned >= DET_RANKS[i + 1].at) i++;
  return { i, cur: DET_RANKS[i], next: DET_RANKS[i + 1] || null };
}
function detTokens(n) {
  if (n <= 0) return 0;
  const before = detRank().i;
  S.det.tok += n;
  S.det.earned += n;
  const after = detRank().i;
  if (after > before) SBX.toast('🕵️ 탐정 등급 상승: ' + DET_RANKS[after].n, '#fde047');
  return n;
}

// ---------- 조건 ----------
function detSolo() { return state === 'play' && !netRound; }
function detHasCulprit() { return detSolo() && detOpt('clue') && !rule('ffa') && !rule('bomb') && !rule('coinGoal') && !rule('hill'); }
function detDevicesOn() { return detSolo() && detOpt('dev') && !rule('ffa') && !rule('hill'); }
function detCanInvestigate() { return detHasCulprit() && me.alive && !isMurderer(me); }

/* ============================================================
   🔎 단서와 수사 — 현장에서 단서를 조사하고, 수첩에서 범인을 좁혀요
   ============================================================ */
const COLOR_GROUPS = ['🔴 붉은 계열', '🟢 초록·노랑 계열', '🔵 파란 계열', '🟣 보라·분홍 계열'];
function colorGroup(p) {
  const h = SBX.hueOf(p.name) * 360;
  if (h < 45 || h >= 345) return 0;
  if (h < 170) return 1;
  if (h < 255) return 2;
  return 3;
}
const DET_TRAITS = [
  { id: 'hat', n: '모자', of: p => !!(p.look && p.look.hat), say: v => v ? '범인은 모자를 쓰고 있어요' : '범인은 모자를 안 썼어요', tag: v => v ? '🎩' : '맨머리' },
  { id: 'pet', n: '펫', of: p => !!(p.look && p.look.pet), say: v => v ? '범인 곁에 펫이 따라다녀요' : '범인에게는 펫이 없어요', tag: v => v ? '🐾' : '펫 없음' },
  { id: 'aura', n: '오라', of: p => !!(p.look && p.look.aura), say: v => v ? '범인의 발밑에서 빛이 나요' : '범인의 발밑에는 빛이 없어요', tag: v => v ? '💫' : '오라 없음' },
  { id: 'color', n: '옷 색', of: colorGroup, say: v => '범인의 옷은 ' + COLOR_GROUPS[v] + '이에요', tag: v => COLOR_GROUPS[v].split(' ')[0] }
];
const CLUE_KINDS = [
  { id: 'print', e: '👣', n: '발자국', c: 0x60a5fa },
  { id: 'cloth', e: '🧵', n: '옷 조각', c: 0xf472b6 },
  { id: 'note', e: '📄', n: '찢어진 쪽지', c: 0xf8fafc },
  { id: 'blade', e: '🩸', n: '칼 자국', c: 0xef4444 }
];
const clueGeo = new T.TorusGeometry(0.45, 0.11, 8, 18);
const clueBeamGeo = new T.CylinderGeometry(0.07, 0.07, 3.2, 6);
const clueMats = CLUE_KINDS.map(k => ({
  ring: new T.MeshBasicMaterial({ color: k.c }),
  beam: new T.MeshBasicMaterial({ color: k.c, transparent: true, opacity: 0.35 })
}));
function clueSpawn(x, z) {
  const ki = Math.floor(Math.random() * CLUE_KINDS.length);
  const g = new T.Group();
  const ring = new T.Mesh(clueGeo, clueMats[ki].ring);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.2;
  const beam = new T.Mesh(clueBeamGeo, clueMats[ki].beam);
  beam.position.y = 1.8;
  g.add(ring, beam);
  g.position.set(x, 0, z);
  scene.add(g);
  const c = { m: g, ring, x, z, kind: CLUE_KINDS[ki], prog: 0 };
  Det.clues.push(c);
  return c;
}
function clueRemove(c) {
  scene.remove(c.m);
  const i = Det.clues.indexOf(c);
  if (i >= 0) Det.clues.splice(i, 1);
}
function clueTime() { return 2.4 * (1 - 0.15 * detLv('eye')); }
function detCulprits() { return players.filter(p => !p.isMe && isMurderer(p)); }
// 범인 한 명의 아직 안 알려진 특성 하나를 새 단서로 만든다
function detNewFact() {
  const open = [];
  detCulprits().filter(p => p.alive).forEach(p => {
    let rec = Det.culprits.find(r => r.p === p);
    if (!rec) { rec = { p, facts: [] }; Det.culprits.push(rec); }
    DET_TRAITS.forEach(t => { if (!rec.facts.some(f => f.id === t.id)) open.push({ rec, t }); });
  });
  if (!open.length) return null;
  const o = pick(open);
  const fact = { id: o.t.id, v: o.t.of(o.rec.p) };
  o.rec.facts.push(fact);
  return { fact, text: o.t.say(fact.v), no: Det.culprits.indexOf(o.rec) + 1 };
}
function detFits(p, rec) { return rec.facts.every(f => DET_TRAITS.find(t => t.id === f.id).of(p) === f.v); }
function detExcluded(p) { return Det.culprits.length > 0 && !Det.culprits.some(rec => detFits(p, rec)); }
function clueFound(c) {
  const f = detNewFact();
  Det.found++;
  S.det.stat.clues++;
  emit(c.x, 1, c.z, c.kind.c, 18, 5, 0.7);
  Snd.level();
  if (f) {
    SBX.toast(c.kind.e + ' ' + c.kind.n + ': ' + f.text, '#7dd3fc');
    logEvent('clue', c.kind.n + ' 발견');
  } else {
    me.coins += 3;
    SBX.toast(c.kind.e + ' 이미 아는 내용이에요 (🪙 +3)', '#cbd5e1');
  }
  clueRemove(c);
}
function clueErased(c) {
  Det.erased++;
  S.det.stat.erased++;
  emit(c.x, 0.8, c.z, 0x64748b, 16, 4, 0.6);
  Snd.coin();
  SBX.toast('🧽 증거를 지웠어요', '#fca5a5');
  clueRemove(c);
}
function updateClues(dt) {
  if (!Det.clues.length && !detHasCulprit()) return;
  Det.nextClue -= dt;
  if (detHasCulprit() && Det.nextClue <= 0) {
    Det.nextClue = rand(16, 24);
    if (Det.clues.length < 5) { const q = randPos(5); clueSpawn(q.x, q.z); }
  }
  const murd = me.alive && isMurderer(me);
  for (let i = Det.clues.length - 1; i >= 0; i--) {
    const c = Det.clues[i];
    c.ring.rotation.z += dt * 2;
    const close = me.alive && !Det.hide && Math.hypot(me.x - c.x, me.z - c.z) < 1.8 && detHasCulprit();
    c.prog = close ? c.prog + dt : Math.max(0, c.prog - dt * 2);
    c.ring.scale.setScalar(1 + Math.min(1, c.prog / clueTime()) * 0.8);
    if (c.prog >= clueTime() * (murd ? 0.6 : 1)) { if (murd) clueErased(c); else clueFound(c); }
  }
}

// ---------- 목격과 탐문 ----------
// 처치 순간 근처에 있던 사람은 범인의 특징 하나를 기억해요
function detWitnessKill(victim, by) {
  if (!by || !isMurderer(by)) return;
  alivePlayers().forEach(p => {
    if (p === by || p === victim || p.isMe || isMurderer(p)) return;
    if (Math.hypot(p.x - victim.x, p.z - victim.z) > 15) return;
    Det.witness.push({ who: p, culprit: by, dead: victim.name });
  });
}
function detTestimony(p) {
  const others = alivePlayers().filter(o => o !== p && !o.isMe);
  if (isMurderer(p)) {
    // 살인자는 거짓말을 해요: 엉뚱한 사람을 의심하게 만들어요
    const goat = others.filter(o => !isMurderer(o))[0] || others[0];
    return { text: goat ? '“' + goat.name + '이(가) 수상하게 두리번거렸어요.”' : '“난 아무것도 못 봤어요.”', fact: false };
  }
  const saw = Det.witness.find(w => w.who === p && w.culprit.alive);
  if (saw && Math.random() < 0.7 + 0.15 * detLv('talk')) return { text: '“' + saw.dead + ' 근처에서 범인을 봤어요!”', fact: true };
  if (Math.random() < 0.25 + 0.15 * detLv('talk')) return { text: '“오다가 이상한 흔적을 봤어요.”', fact: true };
  const pal = others.find(o => !isMurderer(o) && Math.hypot(o.x - p.x, o.z - p.z) < 12);
  if (pal) return { text: '“' + pal.name + '은(는) 계속 나랑 가까이 있었어요.”', fact: false };
  return { text: '“혼자 있어서 잘 모르겠어요…”', fact: false };
}
function detAsk(p) {
  if (!detCanInvestigate() || !p.alive || Det.asked.includes(p)) return null;
  Det.asked.push(p);
  S.det.stat.ask++;
  const t = detTestimony(p);
  let extra = '';
  if (t.fact) {
    const f = detNewFact();
    if (f) { extra = ' → ' + f.text; Det.found++; S.det.stat.clues++; }
  }
  Det.testimony.push({ who: p.name, text: t.text + extra });
  botEmote(p, extra ? '👍' : '🤔');
  SBX.toast('💬 ' + p.name + ' ' + t.text + extra, extra ? '#7dd3fc' : '#cbd5e1');
  Snd.emote();
  return t;
}

// ---------- 지목 ----------
function detAccuse(p) {
  if (!detCanInvestigate() || Det.accused || !p || !p.alive) return null;
  Det.accused = true;
  if (isMurderer(p)) {
    Det.accOk = true;
    S.det.stat.accOk++;
    alertFlag = true;
    addMarkRing(p, 20);
    me.ammo = 1;
    me.reload = 0;
    if (me.role === 'in' && !me.hero) givePower(me, POWERS[0]);
    addFeed('🕵️ ' + me.name + '의 지목! 범인은 ' + p.name);
    logEvent('accuse', p.name + ' 지목 성공');
    SBX.banner('🕵️ 정확한 지목!<br><small style="font-size:14px">' + escapeHtml(p.name) + '의 머리 위에 표시가 생겼어요</small>', 2600);
    Snd.win();
    return true;
  }
  S.det.stat.accNo++;
  Det.slowT = 7;
  addFeed('❌ ' + me.name + '의 지목이 틀렸어요');
  logEvent('accuse', p.name + ' 지목 실패');
  SBX.banner('❌ 틀렸어요!<br><small style="font-size:14px">당황해서 7초 동안 느려져요</small>', 2400);
  Snd.lose();
  return false;
}
function detCycleMark(name) {
  Det.marks[name] = ((Det.marks[name] | 0) + 1) % 3;
  return Det.marks[name];
}

/* ============================================================
   🧱 맵 장치 — 옷장 · 비상종 · 두꺼비집 · 환풍구 · 보급함
   가까이 가면 아래쪽에 큰 버튼이 나타나요 (키보드는 R)
   ============================================================ */
const DEVICES = [
  { id: 'closet', e: '🚪', n: '옷장', c: 0x92400e, size: [1.3, 2.4, 0.9], cd: 14, act: '숨기', help: '잠깐 숨어요. 살인자가 가까이서 보면 소용없어요' },
  { id: 'bell', e: '🔔', n: '비상종', c: 0xfacc15, size: [0.7, 2.0, 0.7], cd: 45, act: '종 울리기', help: '살인자의 위치가 6초 동안 드러나고 모두가 경계해요' },
  { id: 'breaker', e: '⚡', n: '두꺼비집', c: 0x64748b, size: [1.0, 1.4, 0.5], cd: 50, act: '불 끄기', help: '7초 동안 정전! 봇들이 허둥대요' },
  { id: 'vent', e: '🌀', n: '환풍구', c: 0x334155, size: [1.4, 0.35, 1.4], cd: 18, act: '들어가기', help: '다른 환풍구로 순식간에 이동해요' },
  { id: 'box', e: '🧰', n: '비품함', c: 0x16a34a, size: [1.1, 0.8, 0.8], cd: 999, act: '열기', help: '도구 1회분이나 코인이 들어 있어요 (한 판에 한 번)' }
];
const DEVICE_PLAN = ['closet', 'closet', 'closet', 'bell', 'breaker', 'vent', 'vent', 'box', 'box'];
const devGeos = DEVICES.map(d => new T.BoxGeometry(d.size[0], d.size[1], d.size[2]));
const devMats = DEVICES.map(d => new T.MeshLambertMaterial({ color: d.c, emissive: d.c, emissiveIntensity: 0.18 }));
const devLabels = DEVICES.map(d => makeLabel(d.e + ' ' + d.n, '#fef9c3'));
function devDef(id) { return DEVICES.find(d => d.id === id); }
function deviceSpawn(id, x, z) {
  const i = DEVICES.findIndex(d => d.id === id);
  const def = DEVICES[i];
  const g = new T.Group();
  const body = new T.Mesh(devGeos[i], devMats[i]);
  body.position.y = def.size[1] / 2;
  body.castShadow = true;
  const label = devLabels[i].clone();
  label.position.y = def.size[1] + 0.6;
  label.scale.set(2.2, 0.55, 1);
  g.add(body, label);
  g.position.set(x, 0, z);
  scene.add(g);
  const dv = { id, def, m: g, body, x, z, cd: 0 };
  Det.devices.push(dv);
  return dv;
}
function devicesPlace() {
  DEVICE_PLAN.forEach(id => {
    if (id === 'closet' && rule('bomb')) return;
    let q = randPos(4);
    for (let k = 0; k < 20 && Det.devices.some(d => Math.hypot(d.x - q.x, d.z - q.z) < 6); k++) q = randPos(4);
    deviceSpawn(id, q.x, q.z);
  });
}
function nearDevice() {
  let best = null, bd = 2.4;
  Det.devices.forEach(d => {
    const dist = Math.hypot(me.x - d.x, me.z - d.z);
    if (dist < bd) { bd = dist; best = d; }
  });
  return best;
}
function hideEnter(dv) {
  const seen = detCulprits().some(p => p.alive && Math.hypot(p.x - me.x, p.z - me.z) < 6);
  Det.hide = dv;
  Det.hideT = 6 + 2 * detLv('hide');
  me.hidden = !seen;
  me.x = dv.x;
  me.z = dv.z;
  me.dashT = 0;
  me.mesh.visible = false;
  S.det.stat.hides++;
  SBX.toast(seen ? '😰 살인자가 숨는 걸 봤어요!' : '🤫 숨었어요. 버튼을 다시 누르면 나와요', seen ? '#fca5a5' : '#86efac');
}
function hideExit() {
  if (!Det.hide) return;
  const dv = Det.hide;
  Det.hide = null;
  me.hidden = false;
  me.mesh.visible = true;
  const out = { x: dv.x, z: dv.z + 1.2 };
  SBX.collide(out, walls, 0.6);
  me.x = out.x;
  me.z = out.z;
  dv.cd = dv.def.cd;
}
function useBell() {
  const targets = alivePlayers().filter(p => p !== me && (isMurderer(me) ? p.role === 'sh' || p.hero : isMurderer(p)));
  targets.forEach(p => addMarkRing(p, 6));
  alertFlag = true;
  S.det.stat.bells++;
  addFeed('🔔 비상종이 울렸어요!');
  logEvent('device', me.name + '이(가) 비상종을 울림');
  Snd.warn();
  setTimeout(() => Snd.warn(), 380);
}
function blackoutStart(sec) {
  if (!Det.darkSave) Det.darkSave = { near: scene.fog.near, far: scene.fog.far, li: mapLights.map(l => l.intensity) };
  scene.fog.near = 3;
  scene.fog.far = 19;
  mapLights.forEach(l => { l.intensity = 0.1; });
  Det.darkT = sec;
  EventState.next = Math.max(EventState.next, sec + 4);
}
function blackoutEnd() {
  const s = Det.darkSave;
  if (!s) return;
  scene.fog.near = s.near;
  scene.fog.far = s.far;
  mapLights.forEach((l, i) => { if (s.li[i] !== undefined) l.intensity = s.li[i]; });
  Det.darkSave = null;
  Det.darkT = 0;
}
function useBreaker() {
  if (EventState.fogT > 0) { SBX.toast('⚡ 지금은 두꺼비집이 먹통이에요'); return false; }
  cctvEnd();
  blackoutStart(7);
  players.forEach(p => { if (!p.isMe && p.alive) p.stunT = isMurderer(p) ? 1.2 : 0.6; });
  S.det.stat.breakers++;
  addFeed('⚡ 정전! 누군가 두꺼비집을 내렸어요');
  Snd.infect();
  return true;
}
function useVent(dv) {
  const other = Det.devices.find(d => d.id === 'vent' && d !== dv);
  if (!other) return false;
  emit(me.x, 0.8, me.z, 0x94a3b8, 14, 4, 0.5);
  me.x = other.x;
  me.z = other.z + 1.4;
  const pr = { x: me.x, z: me.z };
  SBX.collide(pr, walls, 0.6);
  me.x = pr.x;
  me.z = pr.z;
  other.cd = dv.def.cd;
  S.det.stat.vents++;
  Snd.tele();
  return true;
}
function useBox(dv) {
  S.det.stat.boxes++;
  emit(dv.x, 1, dv.z, 0x4ade80, 20, 6, 0.8);
  if (Math.random() < 0.65) {
    const g = pick(GADGETS);
    S.det.inv[g.id] = (S.det.inv[g.id] | 0) + 1;
    Det.carry++;
    SBX.toast('🧰 ' + g.e + ' ' + g.n + ' 획득!', '#86efac');
  } else {
    me.coins += 8;
    refreshCoinUi();
    SBX.toast('🧰 🪙 +8', '#fde047');
  }
  Snd.buy();
  dv.m.visible = false;
}
function detInteract() {
  if (!detSolo() || !me.alive) return false;
  if (Det.hide) { hideExit(); return true; }
  const n = Det.near;
  if (!n) return false;
  if (n.p) return !!detAsk(n.p);
  const dv = n.dv;
  if (dv.cd > 0 || !dv.m.visible) { SBX.toast('⏳ ' + dv.def.n + ' 준비 중 ' + Math.ceil(dv.cd) + '초'); return false; }
  if (dv.id === 'closet') hideEnter(dv);
  else {
    if (dv.id === 'bell') useBell();
    else if (dv.id === 'breaker') { if (!useBreaker()) return false; }
    else if (dv.id === 'vent') { if (!useVent(dv)) return false; }
    else if (dv.id === 'cctv') { if (!useCctv()) return false; }
    else useBox(dv);
    dv.cd = dv.def.cd;
  }
  Det.used++;
  S.det.stat.device++;
  S.det.seenDev[dv.id] = 1;
  contractRoll();
  return true;
}
// 지금 누를 수 있는 대상: 장치가 먼저, 없으면 말을 걸 사람
function detFindNear() {
  if (!detSolo() || !me.alive) return null;
  const dv = detDevicesOn() ? nearDevice() : null;
  if (dv && dv.m.visible) return { dv, label: dv.def.e + ' ' + (dv.cd > 0 ? dv.def.n + ' ' + Math.ceil(dv.cd) + 's' : dv.def.act) };
  if (!detCanInvestigate()) return null;
  const p = alivePlayers().find(o => !o.isMe && !Det.asked.includes(o) && Math.hypot(o.x - me.x, o.z - me.z) < 2.6);
  return p ? { p, label: '💬 ' + p.name + ' 탐문' } : null;
}
function updateDevices(dt) {
  Det.devices.forEach(d => {
    if (d.cd > 0) d.cd -= dt;
    d.body.scale.y = d.cd > 0 ? 0.82 : 1;
  });
  if (Det.camT > 0) { Det.camT -= dt; if (Det.camT <= 0 || !me.alive) cctvEnd(); }
  if (Det.darkT > 0 && !(Det.camT > 0)) { Det.darkT -= dt; if (Det.darkT <= 0) blackoutEnd(); }
  if (Det.hide) {
    Det.hideT -= dt;
    if (Det.hideT <= 0 || !me.alive) hideExit();
  }
}

/* ============================================================
   🧨 도구 — 증거 토큰으로 사서 가방에 넣고, 경기 중에 아래 버튼으로 써요 (키보드 G)
   ============================================================ */
const GADGETS = [
  { id: 'flash', e: '💥', n: '섬광탄', price: 3, d: '주변 12칸의 봇을 3초 동안 멈춰요' },
  { id: 'soda', e: '🥤', n: '탄산음료', price: 2, d: '8초 동안 빨라져요' },
  { id: 'vest', e: '🦺', n: '방검 조끼', price: 5, d: '15초 동안 칼을 한 번 막아요' },
  { id: 'radar', e: '📡', n: '탐지기', price: 4, d: '위험한 상대의 머리 위에 6초 표시' },
  { id: 'marble', e: '🔮', n: '구슬 주머니', price: 3, d: '바닥에 뿌려 가까운 봇을 느리게 해요' },
  { id: 'decoy', e: '🧸', n: '미끼 인형', price: 6, d: '살인자 봇이 8초 동안 인형을 쫓아가요' },
  { id: 'horn', e: '📣', n: '확성기', price: 3, d: '살인자가 아닌 봇들이 잠시 내 곁으로 모여요' }
];
function gadDef(id) { return GADGETS.find(g => g.id === id); }
function gadCount(id) { return S.det.inv[id] | 0; }
function gadBuy(id) {
  const g = gadDef(id);
  if (!g || gadCount(id) >= 20) return false;
  if (S.det.tok < g.price) { SBX.toast('🔎 증거 토큰이 모자라요'); Snd.deny(); return false; }
  S.det.tok -= g.price;
  S.det.inv[id] = gadCount(id) + 1;
  if (!gadCount(S.det.eq)) S.det.eq = id;
  Snd.buy();
  persist();
  return true;
}
function gadSwitch() {
  const owned = GADGETS.filter(g => gadCount(g.id) > 0);
  if (!owned.length) return null;
  const i = owned.findIndex(g => g.id === S.det.eq);
  S.det.eq = owned[(i + 1) % owned.length].id;
  Snd.click();
  return S.det.eq;
}
const decoyGeo = new T.BoxGeometry(0.8, 1.5, 0.5);
const decoyMat = new T.MeshLambertMaterial({ color: 0xd6a26a, emissive: 0x442200 });
function decoyRemove() {
  if (!Det.decoy) return;
  scene.remove(Det.decoy.m);
  Det.decoy = null;
}
function botsWithin(r) { return alivePlayers().filter(p => !p.isMe && !p.remote && Math.hypot(p.x - me.x, p.z - me.z) < r); }
const GADGET_FX = {
  flash() {
    botsWithin(12).forEach(p => { p.stunT = 3; botEmote(p, '😱'); });
    emit(me.x, 1.6, me.z, 0xffffff, 60, 12, 0.7);
    camShake(0.3, 0.25);
    Snd.boom();
  },
  soda() { me.speedT = Math.max(me.speedT, 8); emit(me.x, 1, me.z, 0xfb923c, 16, 4, 0.6); Snd.power(); },
  vest() { me.shieldT = Math.max(me.shieldT, 15); me.shieldMesh.visible = true; Snd.pad(); },
  radar() {
    const t = alivePlayers().filter(p => p !== me && (isMurderer(me) ? p.role === 'sh' || p.hero : isMurderer(p)));
    t.forEach(p => addMarkRing(p, 6));
    SBX.toast(t.length ? '📡 ' + t.length + '명을 찾았어요' : '📡 신호가 없어요', '#7dd3fc');
    Snd.tele();
  },
  marble() {
    botsWithin(7).forEach(p => { p.slowT = 5; });
    for (let i = 0; i < 24; i++) emit(me.x + rand(-4, 4), 0.2, me.z + rand(-4, 4), 0xa78bfa, 1, 1, 0.9);
    Snd.coin();
  },
  decoy() {
    decoyRemove();
    const m = new T.Mesh(decoyGeo, decoyMat);
    m.position.set(me.x, 0.75, me.z);
    scene.add(m);
    Det.decoy = { m, x: me.x, z: me.z, t: 8 };
    Snd.pad();
  },
  horn() {
    alivePlayers().forEach(p => { if (!p.isMe && !isMurderer(p)) { p.tgt = { x: me.x, z: me.z }; p.tt = 6; botEmote(p, '👀'); } });
    SBX.toast('📣 모여라!', '#fde047');
    Snd.level();
  }
};
function gadUse() {
  if (!detSolo() || !me.alive || Det.hide) return false;
  if (!gadCount(S.det.eq)) { if (!gadSwitch()) { SBX.toast('🎒 도구가 없어요. 탐정 사무소에서 살 수 있어요'); return false; } }
  if (Det.carry <= 0) { SBX.toast('🎒 이번 판에는 도구를 다 썼어요'); return false; }
  const g = gadDef(S.det.eq);
  if (!g) return false;
  S.det.inv[g.id]--;
  Det.carry--;
  Det.gadUsed++;
  S.det.stat.gadget++;
  S.det.seenGad[g.id] = 1;
  GADGET_FX[g.id]();
  logEvent('gadget', me.name + '이(가) ' + g.n + ' 사용');
  if (!gadCount(g.id)) gadSwitch();
  persist();
  return true;
}
function updateDecoy(dt) {
  const d = Det.decoy;
  if (!d) return;
  d.t -= dt;
  d.m.rotation.y += dt * 1.5;
  if (d.t <= 0) decoyRemove();
}
// 봇이 도구 · 정전 · 미끼의 영향을 받는 부분 (true 면 평소 AI 를 건너뜀)
function detBotOverride(p, dt) {
  if (p.stunT > 0) { p.stunT -= dt; p.spd = 0; return true; }
  const d = Det.decoy;
  if (!d || !isMurderer(p) || rule('ffa')) return false;
  const dist = Math.hypot(d.x - p.x, d.z - p.z);
  if (dist > 22) return false;
  p.face = Math.atan2(d.x - p.x, d.z - p.z);
  if (dist > 1.6) moveBot(p, d.x, d.z, 5.2 * curMode.spd, dt);
  else {
    emit(d.x, 1, d.z, 0xd6a26a, 20, 5, 0.6);
    p.stunT = 1.5;
    p.cd = 1.5;
    Snd.stab();
    decoyRemove();
  }
  return true;
}

/* ============================================================
   📌 비밀 임무 — 라운드마다 나에게만 주어지는 짧은 목표
   ============================================================ */
const MISSIONS = [
  { id: 'coins', t: '45초 안에 코인 8개', goal: 8, tok: 4, ok: () => true, val: m => me.coins, lim: 45 },
  { id: 'social', t: '다른 사람 곁에서 18초 보내기', goal: 18, tok: 4, ok: () => !isMurderer(me), tick: dt => detNearCount(6) > 0 ? dt : 0 },
  { id: 'lonely', t: '아무도 없는 곳에서 20초', goal: 20, tok: 4, ok: () => !isMurderer(me), tick: dt => detNearCount(10) === 0 ? dt : 0 },
  { id: 'jump', t: '점프 10번', goal: 10, tok: 3, ok: () => true, val: () => Det.jumps },
  { id: 'tour', t: '맵의 네 구역 모두 방문', goal: 4, tok: 3, ok: () => true, val: () => Object.keys(Det.quad).length },
  { id: 'clue', t: '단서나 증언 2개 확보', goal: 2, tok: 6, ok: () => detHasCulprit() && !isMurderer(me), val: () => Det.found },
  { id: 'erase', t: '증거 2개 지우기', goal: 2, tok: 6, ok: () => detHasCulprit() && isMurderer(me), val: () => Det.erased },
  { id: 'device', t: '맵 장치 2번 사용', goal: 2, tok: 4, ok: () => detDevicesOn(), val: () => Det.used },
  { id: 'alive', t: '75초 동안 살아남기', goal: 75, tok: 5, ok: () => !isMurderer(me), val: () => Det.t },
  { id: 'hunt', t: '3명 처치하기', goal: 3, tok: 6, ok: () => isMurderer(me), val: () => me.kills }
];
function detNearCount(r) { return alivePlayers().filter(p => p !== me && Math.hypot(p.x - me.x, p.z - me.z) < r).length; }
function missionRoll() {
  const list = detOpt('mission') ? MISSIONS.filter(m => m.ok()) : [];
  Det.mission = list.length ? { def: pick(list), cur: 0, done: false, failed: false } : null;
  return Det.mission;
}
function missionProgress(dt) {
  const m = Det.mission;
  if (!m || m.done || m.failed || !me.alive) return;
  const d = m.def;
  if (d.tick) m.cur += d.tick(dt);
  else m.cur = d.val(m);
  if (m.cur >= d.goal) {
    m.done = true;
    m.cur = d.goal;
    S.det.stat.mission++;
    SBX.toast('📌 비밀 임무 성공! ' + d.t, '#4ade80');
    Snd.level();
  } else if (d.lim && Det.t > d.lim) {
    m.failed = true;
    SBX.toast('📌 비밀 임무 시간 초과', '#fca5a5');
  }
}
function missionText() {
  const m = Det.mission;
  if (!m) return '';
  if (m.done) return '📌 ✅ ' + m.def.t;
  if (m.failed) return '📌 ❌ ' + m.def.t;
  return '📌 ' + m.def.t + ' (' + Math.floor(m.cur) + '/' + m.def.goal + ')' + (m.def.lim ? ' · ' + Math.max(0, Math.ceil(m.def.lim - Det.t)) + 's' : '');
}
function missionTrack() {
  const air = me.y > 0.05;
  if (air && !Det.wasAir) Det.jumps++;
  Det.wasAir = air;
  if (Math.abs(me.x) > 4 && Math.abs(me.z) > 4) Det.quad[(me.x > 0 ? 'e' : 'w') + (me.z > 0 ? 's' : 'n')] = 1;
}

/* ============================================================
   🗂️ 사건 파일 — 정해진 맵 · 모드 · 역할로 푸는 이야기 18건
   승리하면 ⭐1, 보너스 목표 두 개를 더 이루면 ⭐3. 앞 사건을 풀어야 다음이 열려요.
   ============================================================ */
const CASE_GOALS = {
  coins: { t: n => '코인 ' + n + '개 모으기', ok: (n, r) => r.coins >= n },
  clues: { t: n => '단서·증언 ' + n + '개 확보', ok: (n, r) => r.found >= n },
  accuse: { t: () => '범인을 정확히 지목하기', ok: (n, r) => r.accOk },
  alive: { t: () => '끝까지 살아남기', ok: (n, r) => r.alive },
  kills: { t: n => n + '명 처치하기', ok: (n, r) => r.kills >= n },
  fast: { t: n => n + '초 안에 끝내기', ok: (n, r) => r.time <= n },
  nogad: { t: () => '도구 없이 해결', ok: (n, r) => r.gad === 0 },
  device: { t: n => '맵 장치 ' + n + '번 사용', ok: (n, r) => r.used >= n },
  erase: { t: n => '증거 ' + n + '개 지우기', ok: (n, r) => r.erased >= n },
  mission: { t: () => '비밀 임무 성공', ok: (n, r) => r.mission }
};
const CASES = [
  { n: '첫 출근', map: 'mansion', mode: 'classic', role: 'in', diff: 0, g: [['coins', 8], ['clues', 1]], s: '낡은 저택에서 비명이 들렸어요. 우선 살아남으며 흔적을 찾아보세요.' },
  { n: '공장의 발자국', map: 'factory', mode: 'classic', role: 'in', diff: 0, g: [['clues', 2], ['accuse']], s: '기름 위에 찍힌 발자국… 범인의 특징을 좁혀 지목하세요.' },
  { n: '해변의 총성', map: 'beach', mode: 'classic', role: 'sh', diff: 0, g: [['alive'], ['fast', 100]], s: '휴양지의 보안관이 되었어요. 무고한 사람은 쏘지 마세요.' },
  { n: '그림자 연습', map: 'school', mode: 'classic', role: 'mu', diff: 0, g: [['kills', 4], ['erase', 1]], s: '이번엔 반대편이에요. 들키지 말고 흔적까지 정리하세요.' },
  { n: '얼음 속 증언', map: 'ice', mode: 'classic', role: 'in', diff: 1, g: [['clues', 3], ['alive']], s: '추운 동굴에서는 목격자의 말이 큰 힘이 돼요.' },
  { n: '꺼진 연구소', map: 'lab', mode: 'dark', role: 'in', diff: 1, g: [['device', 2], ['alive']], s: '정전된 연구소. 장치를 활용해 버티세요.' },
  { n: '속도의 놀이공원', map: 'park', mode: 'rush', role: 'sh', diff: 1, g: [['fast', 75], ['mission']], s: '점프대 사이로 도망치는 범인을 빨리 잡아야 해요.' },
  { n: '달빛 옥상', map: 'rooftop', mode: 'lowg', role: 'in', diff: 1, g: [['coins', 12], ['accuse']], s: '몸이 가벼운 밤, 높은 곳에서 수상한 사람을 살펴요.' },
  { n: '감염의 숲', map: 'forest', mode: 'infect', role: 'sh', diff: 1, g: [['alive'], ['nogad']], s: '안개 속에서 감염이 번져요. 총 한 자루로 막아내세요.' },
  { n: '화산의 사냥꾼', map: 'volcano', mode: 'classic', role: 'mu', diff: 1, g: [['kills', 5], ['fast', 90]], s: '용암 지대는 도망칠 길이 좁아요. 그 점을 이용하세요.' },
  { n: '고성의 만찬', map: 'castle', mode: 'double', role: 'in', diff: 1, g: [['clues', 4], ['accuse']], s: '범인이 둘! 수첩이 두 사람의 특징을 따로 기록해요.' },
  { n: '미로의 속삭임', map: 'maze', mode: 'classic', role: 'in', diff: 2, g: [['clues', 2], ['alive']], s: '벽 너머의 발소리. 환풍구와 옷장을 기억해 두세요.' },
  { n: '우주 코인 소동', map: 'space', mode: 'coinrush', role: 'in', diff: 2, g: [['coins', 25], ['mission']], s: '정거장의 코인이 흩어졌어요. 누구보다 많이 모으세요.' },
  { n: '마지막 난투', map: 'castle', mode: 'arena', role: 'mu', diff: 1, g: [['kills', 3], ['nogad']], s: '모두가 칼을 들었어요. 맨손의 실력을 증명하세요.' },
  { n: '시한폭탄 학교', map: 'school', mode: 'bomb', role: 'in', diff: 1, g: [['coins', 10], ['fast', 120]], s: '복도에 째깍거리는 소리. 폭탄에서 멀어지세요.' },
  { n: '정전의 저택', map: 'mansion', mode: 'dark', role: 'sh', diff: 2, g: [['clues', 2], ['accuse']], s: '다시 돌아온 저택. 어둠 속에서 확신이 설 때만 방아쇠를 당겨요.' },
  { n: '연구소의 이중생활', map: 'lab', mode: 'double', role: 'mu', diff: 2, g: [['erase', 2], ['alive']], s: '동료 살인자와 함께. 증거를 남기지 마세요.' },
  { n: '그랜드 미스터리', map: 'castle', mode: 'double', role: 'in', diff: 2, g: [['accuse'], ['mission']], s: '모든 수사 기술이 필요한 마지막 사건이에요.' }
];
function caseStars(i) { return S.det.cases[i] | 0; }
function caseOpen(i) { return i === 0 || caseStars(i - 1) > 0; }
function caseTotal() { return CASES.reduce((a, c, i) => a + caseStars(i), 0); }
function caseGoalText(g) { return CASE_GOALS[g[0]].t(g[1]); }
function caseStart(i) {
  const c = CASES[i];
  if (!c || !caseOpen(i)) return false;
  if (state !== 'hub') { SBX.toast('마을(로비)에서 시작할 수 있어요'); return false; }
  if (typeof SBXNet !== 'undefined' && SBXNet.room) { SBX.toast('방에 있는 동안엔 사건 파일을 열 수 없어요'); return false; }
  if (Det.loading) return false;
  Det.loading = true;
  Det.pending = Object.assign({ i }, c);
  closePanel();
  soloRun = true;
  showLoading('🗂️ 사건 ' + (i + 1) + ' · ' + c.n, 1500, () => {
    Det.loading = false;
    if (state === 'hub' && Det.pending) newRound();
    else Det.pending = null;
  });
  return true;
}
// newRound 안에서 불러 맵 · 모드 · 역할을 사건에 맞춘다
function detForceMap() {
  Det.cs = Det.pending;
  Det.pending = null;
  if (!Det.cs) return;
  const i = MAPS.findIndex(m => m.id === Det.cs.map);
  if (i >= 0) mapIndex = i;
}
function detPickMode(rolled) {
  if (!Det.cs) return rolled;
  return MODES.find(m => m.id === Det.cs.mode) || rolled;
}
function detForceRole() {
  const want = Det.cs && Det.cs.role;
  if (!want || me.role === want || rule('ffa') || rule('bomb') || rule('coinGoal')) return;
  const other = players.find(p => !p.isMe && p.role === want);
  if (!other) return;
  other.role = me.role;
  me.role = want;
}
function caseFinish(r) {
  const c = Det.cs;
  if (!c) return null;
  const goals = c.g.map(g => ({ text: caseGoalText(g), ok: r.won && !!CASE_GOALS[g[0]].ok(g[1], r) }));
  const stars = r.won ? 1 + goals.filter(g => g.ok).length : 0;
  const before = caseStars(c.i);
  let tok = 0, xp = 0;
  if (stars > before) {
    S.det.cases[c.i] = stars;
    tok = (stars - before) * (3 + Math.floor(c.i / 6));
    xp = (stars - before) * 30;
    detTokens(tok);
    S.xp += xp;
  }
  return { i: c.i, n: c.n, goals, stars, tok, xp };
}

/* ============================================================
   🔁 라운드 흐름 연결 — 시작 · 진행 · 처치 · 종료
   ============================================================ */
function detReset() {
  Det.clues.slice().forEach(clueRemove);
  Det.devices.forEach(d => scene.remove(d.m));
  Det.devices.length = 0;
  decoyRemove();
  cctvEnd();
  blackoutEnd();
  if (Det.hide && me) { me.mesh.visible = true; }
  if (me) { me.hidden = false; }
  players.forEach(p => { p.stunT = 0; });
  Object.assign(Det, {
    on: false, cs: null, t: 0, culprits: [], marks: {}, asked: [], testimony: [], witness: [], accused: false, accOk: false,
    found: 0, erased: 0, used: 0, slowT: 0, gadUsed: 0, carry: 0, hide: null, hideT: 0, mission: null, near: null, nextClue: 6,
    jumps: 0, wasAir: false, quad: {}, tokGain: 0, summary: ''
  });
}
function detBegin() {
  if (!detSolo()) return;
  Det.on = true;
  contractRoll();
  Det.carry = 2 + detLv('bag') + (Math.random() < detLv('gift') * 0.15 ? 1 : 0);
  if (detDevicesOn()) devicesPlace();
  if (detHasCulprit()) {
    for (let i = 0; i < 2; i++) { const q = randPos(5); clueSpawn(q.x, q.z); }
  }
  missionRoll();
  if (!gadCount(S.det.eq)) gadSwitch();
  if (Det.cs) SBX.toast('🗂️ ' + Det.cs.n + ' — ' + Det.cs.g.map(caseGoalText).join(' / '), '#fde047');
  if (UI.cur === 'detnote') closePanel();
}
const _clearRoundBase = clearRound;
clearRound = function () {
  detReset();
  _clearRoundBase();
};
const _newRoundBase = newRound;
newRound = function () {
  _newRoundBase();
  detBegin();
};
const _killBase = kill;
kill = function (victim, by, how) {
  if (victim.hidden && by && (how === 'stab' || how === 'throw' || how === 'shot')) return;
  const was = victim.alive;
  const wasMu = isMurderer(victim);
  _killBase(victim, by, how);
  if (!Det.on || !was || victim.alive) return;
  detWitnessKill(victim, by);
  if (state === 'play' && !wasMu && detHasCulprit() && Det.clues.length < 7 && Math.random() < 0.75) clueSpawn(victim.x, victim.z);
};
const _botAIBase = botAI;
botAI = function (p, dt) {
  if (Det.on && detBotOverride(p, dt)) return;
  _botAIBase(p, dt);
};
const _updateMeBase = updateMe;
updateMe = function (dt) {
  if (Det.hide) {
    SBX.in.a1 = SBX.in.a2 = SBX.in.a3 = false;
    me.x = Det.hide.x;
    me.z = Det.hide.z;
    me.spd = 0;
    me.y = 0;
    return;
  }
  if (!(Det.slowT > 0)) { _updateMeBase(dt); return; }
  Det.slowT -= dt;
  const ground = me.tSpd || 1;
  me.tSpd = ground * 0.55;
  _updateMeBase(dt);
  me.tSpd = ground;
};
function detUpdate(dt) {
  if (state !== 'play') {
    if (Det.hide) hideExit();
    cctvEnd();
    if (Det.darkSave) blackoutEnd();
  } else if (Det.on) {
    Det.t += dt;
    missionTrack();
    missionProgress(dt);
    updateClues(dt);
    updateDevices(dt);
    updateDecoy(dt);
  }
  Det.hudAcc += dt;
  if (Det.hudAcc >= 0.15) { Det.hudAcc = 0; detHudRefresh(); }
}
const _updateMarkersBase = updateMarkers;
updateMarkers = function (dt) {
  _updateMarkersBase(dt);
  detUpdate(dt);
};
// 라운드가 끝날 때 토큰 정산 + 결과창에 붙일 내용
function detFinish(result) {
  if (!Det.on) return '';
  Det.on = false;
  if (Det.hide) hideExit();
  cctvEnd();
  const r = {
    won: result.won, coins: me.coins, kills: me.kills, alive: me.alive, found: Det.found, erased: Det.erased,
    used: Det.used, gad: Det.gadUsed, accOk: Det.accOk, time: Det.t, mission: !!(Det.mission && Det.mission.done)
  };
  const parts = [];
  if (Det.found) parts.push(['단서 ' + Det.found + '개', Det.found]);
  if (Det.erased) parts.push(['증거 인멸 ' + Det.erased + '개', Det.erased]);
  if (Det.accOk) parts.push(['정확한 지목', 6]);
  if (r.mission) parts.push(['비밀 임무', Det.mission.def.tok]);
  if (r.won) parts.push(['승리', 2]);
  const base = parts.reduce((a, p) => a + p[1], 0);
  const gain = detTokens(Math.round(base * (1 + 0.1 * detLv('deal'))));
  const cr = caseFinish(r);
  Det.tokGain = gain + (cr ? cr.tok : 0);
  S.det.stat.rounds++;
  S.det.log.unshift({ t: today(), map: curMap.n, won: r.won, found: r.found, tok: Det.tokGain, case: cr ? cr.i + 1 : 0 });
  if (S.det.log.length > 12) S.det.log.length = 12;
  checkAchievements();
  refreshTitles();
  persist();
  let h = '<hr style="opacity:.2"><b style="font-size:13px">🕵️ 수사 결과 · 🔎 +' + Det.tokGain + '</b>';
  h += '<div style="font-size:12px;opacity:.85">' + (parts.map(p => p[0] + ' +' + p[1]).join(' · ') || '이번엔 얻은 증거가 없어요') + '</div>';
  if (cr) {
    h += '<div style="margin-top:5px;padding:7px;border-radius:10px;background:#1e293b;font-size:13px"><b>🗂️ 사건 ' + (cr.i + 1) + ' · ' + cr.n + '</b> ' + starText(cr.stars) +
      cr.goals.map(g => '<div>' + (g.ok ? '✅' : '⬜') + ' ' + g.text + '</div>').join('') + (cr.xp ? '<div style="color:#fde047">첫 달성 보상: 🔎 ' + cr.tok + ' · XP ' + cr.xp + '</div>' : '') + '</div>';
  }
  return h;
}
function starText(n) { return '<span style="color:#fde047">' + '★'.repeat(n) + '</span><span style="opacity:.35">' + '★'.repeat(3 - n) + '</span>'; }
const _summaryHtmlBase = summaryHtml;
summaryHtml = function (result) {
  return detFinish(result) + _summaryHtmlBase(result);
};
const _drawMinimapBase = drawMinimap;
drawMinimap = function () {
  _drawMinimapBase();
  const lv = detLv('sense');
  if (!Det.on || !lv) return;
  const g = UI.mini.getContext('2d'), k = UI.mini.width / (AR * 2);
  g.fillStyle = '#7dd3fc';
  Det.clues.forEach(c => g.fillRect((c.x + AR) * k - 2.5, (c.z + AR) * k - 2.5, 5, 5));
  if (lv < 2) return;
  g.fillStyle = '#86efac';
  Det.devices.forEach(d => { if (d.m.visible) g.fillRect((d.x + AR) * k - 1.5, (d.z + AR) * k - 1.5, 3, 3); });
};

/* ============================================================
   🖐️ 경기 중 버튼: 상호작용 · 도구 · 도구 바꾸기 · 수첩 · 임무 칩
   ============================================================ */
const DetUI = { box: null, act: null, gad: null, swap: null, note: null, chip: null };
function detBuildHud() {
  const hud = document.getElementById('hud');
  if (!hud || DetUI.box) return;
  DetUI.box = el('div', { style: 'position:absolute;left:50%;bottom:calc(76px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:7;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none' });
  DetUI.act = el('button', { className: 'btn o', style: 'display:none;pointer-events:auto;min-height:48px;min-width:150px;font-size:16px;white-space:nowrap' });
  const row = el('div', { style: 'display:flex;gap:5px;pointer-events:auto' });
  DetUI.gad = el('button', { className: 'btn', style: 'display:none;min-height:46px;font-size:14px;white-space:nowrap' });
  DetUI.swap = el('button', { className: 'btn', style: 'display:none;min-height:46px;min-width:46px;background:#334155' }, '🔄');
  row.append(DetUI.gad, DetUI.swap);
  DetUI.box.append(DetUI.act, row);
  DetUI.note = el('button', { className: 'btn', style: 'display:none;position:absolute;right:8px;top:92px;z-index:7;padding:8px 10px;min-height:44px;font-size:14px' });
  DetUI.chip = el('div', { className: 'chip', style: 'left:10px;top:152px;display:none;font-size:12px;max-width:46vw;background:#134e4ad9' });
  hud.append(DetUI.box, DetUI.note, DetUI.chip);
  const press = (b, fn) => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); detHudRefresh(); });
  press(DetUI.act, detInteract);
  press(DetUI.gad, gadUse);
  press(DetUI.swap, gadSwitch);
  press(DetUI.note, () => openPanel('detnote'));
}
function detSetBtn(b, show, text) {
  const disp = show ? 'inline-block' : 'none';
  if (b.style.display !== disp) b.style.display = disp;
  if (show && text !== undefined && b.textContent !== text) b.textContent = text;
}
function detHudRefresh() {
  if (!DetUI.box) detBuildHud();
  if (!DetUI.box) return;
  const live = Det.on && state === 'play' && me.alive;
  Det.near = live ? detFindNear() : null;
  const actText = Det.hide ? '🚪 나오기 ' + Math.ceil(Det.hideT) + 's' : Det.near ? Det.near.label : '';
  detSetBtn(DetUI.act, live && !!actText, actText);
  const g = gadDef(S.det.eq);
  const has = GADGETS.some(x => gadCount(x.id) > 0);
  detSetBtn(DetUI.gad, live && has && !!g, g ? g.e + ' ' + g.n + ' ×' + gadCount(g.id) + ' (남은 ' + Det.carry + ')' : '');
  detSetBtn(DetUI.swap, live && GADGETS.filter(x => gadCount(x.id) > 0).length > 1);
  detSetBtn(DetUI.note, live && detCanInvestigate(), '📓 수첩 ' + Det.found);
  const txt = Det.on && state === 'play' ? missionText() : '';
  DetUI.chip.style.display = txt ? 'block' : 'none';
  if (DetUI.chip.textContent !== txt) DetUI.chip.textContent = txt;
}
addEventListener('keydown', e => {
  if (!me || UI.cur) return;
  if (e.code === 'KeyR') detInteract();
  else if (e.code === 'KeyG') gadUse();
  else if (e.code === 'KeyN' && Det.on && detCanInvestigate()) openPanel('detnote');
});

/* ============================================================
   📓 수사 수첩 + 🕵️ 탐정 사무소 패널
   ============================================================ */
const DET_MARK = [{ t: '❔', c: '#334155' }, { t: '👀 의심', c: '#b45309' }, { t: '🙅 제외', c: '#14532d' }];
function detSuspects() {
  const auto = detLv('note') > 0;
  return players.filter(p => !p.isMe && p.alive).map(p => {
    const out = auto && detExcluded(p);
    return { p, out, mark: Det.marks[p.name] | 0, tags: DET_TRAITS.map(t => t.tag(t.of(p))) };
  }).sort((a, b) => (a.out - b.out) || ((b.mark === 1) - (a.mark === 1)));
}
function renderNote() {
  let h = panelHead('📓 수사 수첩');
  if (!Det.on || !detCanInvestigate()) {
    UI.panelBox.innerHTML = h + '<p style="font-size:14px">수사는 연습 경기나 사건 파일에서 살인자가 아닐 때 할 수 있어요.</p>';
    bindClose();
    return;
  }
  h += '<div style="font-size:12px;opacity:.75;margin-bottom:6px">⏱️ 경기는 계속 진행돼요! 지목은 한 판에 한 번.</div>';
  if (!Det.culprits.some(r => r.facts.length)) h += '<p style="font-size:13px">아직 단서가 없어요. 빛나는 고리 위에 서 있거나 사람에게 탐문해 보세요.</p>';
  Det.culprits.forEach((rec, i) => {
    if (!rec.facts.length) return;
    h += '<div style="margin:5px 0;padding:7px 9px;border-radius:10px;background:#7f1d1d99;font-size:13px"><b>범인 ' + (i + 1) + '</b>' +
      rec.facts.map(f => '<div>• ' + DET_TRAITS.find(t => t.id === f.id).say(f.v) + '</div>').join('') + '</div>';
  });
  detSuspects().forEach(s => {
    const mk = DET_MARK[s.mark];
    h += '<div style="display:flex;gap:6px;align-items:center;margin:4px 0;opacity:' + (s.out || s.mark === 2 ? 0.45 : 1) + '"><div style="flex:1;min-width:0"><b>' + escapeHtml(s.p.name) + '</b>' + (s.out ? ' <small style="color:#86efac">단서와 불일치</small>' : '') + '<div style="font-size:11px;opacity:.85">' + s.tags.join(' · ') + '</div></div>' +
      '<button class="btn" data-mk="' + players.indexOf(s.p) + '" style="padding:7px 8px;font-size:12px;background:' + mk.c + '">' + mk.t + '</button>' +
      '<button class="btn r" data-ac="' + players.indexOf(s.p) + '" style="padding:7px 8px;font-size:12px" ' + (Det.accused ? 'disabled' : '') + '>지목</button></div>';
  });
  if (Det.testimony.length) h += '<hr style="opacity:.2"><b style="font-size:13px">💬 증언</b>' + Det.testimony.map(t => '<div style="font-size:12px;margin:2px 0"><b>' + escapeHtml(t.who) + '</b> ' + escapeHtml(t.text) + '</div>').join('');
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { detCycleMark(players[+b.dataset.mk].name); renderNote(); });
  UI.panelBox.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { const res = detAccuse(players[+b.dataset.ac]); if (res !== null) closePanel(); });
}

let officeTab = 'case', casePage = 0;
const CASE_PAGE = 6;
const OFFICE_TABS = [['case', '🗂️ 사건'], ['day', '📋 의뢰'], ['gad', '🧨 도구'], ['upg', '🧬 특성'], ['rec', '📒 기록'], ['guide', '❓ 안내']];
function officeCases() {
  const pages = Math.ceil(CASES.length / CASE_PAGE);
  let h = '<div style="font-size:13px;margin-bottom:6px">모은 별 <b style="color:#fde047">' + caseTotal() + '/' + CASES.length * 3 + '</b></div>';
  CASES.slice(casePage * CASE_PAGE, (casePage + 1) * CASE_PAGE).forEach((c, k) => {
    const i = casePage * CASE_PAGE + k, open = caseOpen(i);
    const map = MAPS.find(m => m.id === c.map), mode = MODES.find(m => m.id === c.mode);
    h += '<div style="margin:6px 0;padding:8px 10px;border-radius:10px;background:#1e293b;opacity:' + (open ? 1 : 0.5) + '"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><b>' + (i + 1) + '. ' + c.n + ' ' + starText(caseStars(i)) + '</b>' +
      '<button class="btn g" data-case="' + i + '" style="padding:8px 12px;font-size:13px" ' + (open ? '' : 'disabled') + '>' + (open ? '시작' : '🔒') + '</button></div>';
    if (open) h += '<div style="font-size:12px;opacity:.85">' + c.s + '</div><div style="font-size:12px;opacity:.7">' + map.n + ' · ' + mode.n + ' · ' + ROLE_META[c.role].em + ' ' + ROLE_META[c.role].n + ' · ' + DIFFS[c.diff].n + '</div><div style="font-size:12px;color:#7dd3fc">★ 승리 · ★ ' + c.g.map(caseGoalText).join(' · ★ ') + '</div>';
    h += '</div>';
  });
  h += '<div style="display:flex;justify-content:center;gap:10px;align-items:center"><button class="btn" data-cp="-1" ' + (casePage === 0 ? 'disabled' : '') + '>◀</button><small>' + (casePage + 1) + '/' + pages + '</small><button class="btn" data-cp="1" ' + (casePage >= pages - 1 ? 'disabled' : '') + '>▶</button></div>';
  return h;
}
function officeGadgets() {
  let h = '<div style="font-size:12px;opacity:.75;margin-bottom:6px">한 판에 ' + (2 + detLv('bag')) + '번까지 쓸 수 있어요. 장착한 도구는 경기 중에도 🔄 로 바꿔요.</div>';
  GADGETS.forEach(g => {
    h += '<div style="display:flex;gap:6px;align-items:center;margin:6px 0"><div style="flex:1"><b>' + g.e + ' ' + g.n + '</b> <small>×' + gadCount(g.id) + '</small><div style="font-size:12px;opacity:.75">' + g.d + '</div></div>' +
      '<button class="btn ' + (S.det.eq === g.id ? 'g' : '') + '" data-ge="' + g.id + '" style="padding:8px;font-size:12px" ' + (gadCount(g.id) ? '' : 'disabled') + '>' + (S.det.eq === g.id ? '장착 중' : '장착') + '</button>' +
      '<button class="btn o" data-gb="' + g.id + '" style="padding:8px;font-size:12px" ' + (S.det.tok >= g.price ? '' : 'disabled') + '>🔎 ' + g.price + '</button></div>';
  });
  return h;
}
function officeUpgrades() {
  return DET_UPGRADES.map(u => {
    const lv = detLv(u.id), full = lv >= u.max;
    return '<div style="display:flex;gap:6px;align-items:center;margin:7px 0"><div style="flex:1"><b>' + u.e + ' ' + u.n + '</b> <small>Lv.' + lv + '/' + u.max + '</small><div style="font-size:12px;opacity:.75">' + u.d(lv) + (full ? '' : ' → ' + u.d(lv + 1)) + '</div>' + bar(lv / u.max * 100, '#38bdf8') + '</div>' +
      '<button class="btn o" data-up="' + u.id + '" style="padding:9px;font-size:12px" ' + (full || S.det.tok < u.cost[lv] ? 'disabled' : '') + '>' + (full ? '최대' : '🔎 ' + u.cost[lv]) + '</button></div>';
  }).join('');
}
function officeRecords() {
  const s = S.det.stat;
  const rows = [['수사한 판', s.rounds], ['단서·증언', s.clues], ['지운 증거', s.erased], ['지목 성공 / 실패', s.accOk + ' / ' + s.accNo], ['탐문', s.ask], ['비밀 임무', s.mission], ['장치 사용', s.device], ['도구 사용', s.gadget], ['숨기 · 종', s.hides + ' · ' + s.bells], ['정전 · 환풍구 · 비품함', s.breakers + ' · ' + s.vents + ' · ' + s.boxes], ['감시 카메라', s.cctv]];
  let h = '<table style="width:100%;font-size:13px">' + rows.map(r => '<tr><td style="opacity:.75">' + r[0] + '</td><td style="text-align:right"><b>' + r[1] + '</b></td></tr>').join('') + '</table>';
  h += '<div style="margin:8px 0;font-size:13px"><b>장치 도감</b> ' + DEVICES.map(d => S.det.seenDev[d.id] ? d.e : '❔').join(' ') + ' &nbsp; <b>도구 도감</b> ' + GADGETS.map(g => S.det.seenGad[g.id] ? g.e : '❔').join(' ') + '</div>';
  if (!S.det.log.length) return h + '<p style="font-size:13px;opacity:.7">아직 수사 기록이 없어요.</p>';
  return h + '<hr style="opacity:.2"><b style="font-size:13px">최근 수사</b>' + S.det.log.map(l => '<div style="font-size:12px;margin:2px 0">' + (l.won ? '🏆' : '💀') + ' ' + escapeHtml(l.t) + ' · ' + escapeHtml(l.map) + (l.case ? ' · 사건 ' + (l.case | 0) : '') + ' · 단서 ' + (l.found | 0) + ' · 🔎 +' + (l.tok | 0) + '</div>').join('');
}
function officeGuide() {
  let h = '<div style="font-size:13px;line-height:1.7">🔎 <b>단서</b>: 빛나는 고리 위에 잠시 서 있으면 조사해요. 살인자라면 지워져요.<br>💬 <b>탐문</b>: 사람 가까이에서 버튼을 눌러요. 살인자의 말은 믿지 마세요.<br>📓 <b>지목</b>: 맞히면 범인에게 표시, 틀리면 잠깐 느려져요.<br>📌 <b>비밀 임무</b>: 왼쪽 초록 칩에서 확인해요.<br>⌨️ R 상호작용 · G 도구 · N 수첩<br>🌐 방 경기에서는 수사 기능이 꺼져요.</div><hr style="opacity:.2">';
  h += DEVICES.map(d => '<div style="font-size:13px;margin:4px 0">' + d.e + ' <b>' + d.n + '</b> · ' + d.help + '</div>').join('');
  return h + officeOptions();
}
function renderOffice() {
  const rk = detRank();
  let h = panelHead('🕵️ 탐정 사무소 <small style="opacity:.8">🔎 ' + S.det.tok + '</small>');
  h += '<div style="font-size:13px;margin-bottom:4px">' + rk.cur.n + (rk.next ? ' <small style="opacity:.7">다음 등급까지 ' + (rk.next.at - S.det.earned) + '</small>' : ' <small>최고 등급</small>') + '</div>';
  if (rk.next) h += bar((S.det.earned - rk.cur.at) / (rk.next.at - rk.cur.at) * 100, '#a78bfa');
  h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin:8px 0">' + OFFICE_TABS.map(t => '<button class="btn ' + (officeTab === t[0] ? 'g' : '') + '" data-of="' + t[0] + '" style="padding:8px 9px;font-size:13px">' + t[1] + '</button>').join('') + '</div>';
  h += ({ case: officeCases, day: officeDaily, gad: officeGadgets, upg: officeUpgrades, rec: officeRecords, guide: officeGuide }[officeTab] || officeCases)();
  UI.panelBox.innerHTML = h;
  bindClose();
  const q = (sel, fn) => UI.panelBox.querySelectorAll(sel).forEach(b => b.onclick = () => fn(b.dataset));
  q('[data-of]', d => { officeTab = d.of; renderOffice(); });
  q('[data-cp]', d => { casePage = Math.max(0, casePage + +d.cp); renderOffice(); });
  q('[data-case]', d => caseStart(+d.case));
  q('[data-ge]', d => { S.det.eq = d.ge; persist(); renderOffice(); });
  q('[data-gb]', d => { gadBuy(d.gb); renderOffice(); });
  q('[data-up]', d => { detUpgrade(d.up); renderOffice(); });
  q('[data-ct2]', d => { contractClaim(d.ct2); renderOffice(); });
  q('[data-opt]', d => { detToggleOpt(d.opt); renderOffice(); });
}
MENU_ITEMS.push(['det', '🕵️', '탐정 사무소']);
PANEL_EXT.det = renderOffice;
PANEL_EXT.detnote = renderNote;
const _renderMenuBase4 = renderMenu;
renderMenu = function () {
  _renderMenuBase4();
  const ready = DET_UPGRADES.some(u => detLv(u.id) < u.max && S.det.tok >= u.cost[detLv(u.id)]) || contractRoll().ids.some(contractReady);
  const b = UI.panelBox.querySelector('[data-m="det"]');
  if (ready && b) b.insertAdjacentHTML('beforeend', ' <span style="color:#4ade80">●</span>');
};
ACHIEVEMENTS.push(
  { id: 'a_det_c1', t: '첫 단서 발견', test: s => s.det.stat.clues >= 1, r: 40 },
  { id: 'a_det_c50', t: '단서 50개', test: s => s.det.stat.clues >= 50, r: 300 },
  { id: 'a_det_acc1', t: '범인 지목 성공', test: s => s.det.stat.accOk >= 1, r: 80 },
  { id: 'a_det_acc20', t: '지목 성공 20번', test: s => s.det.stat.accOk >= 20, r: 500 },
  { id: 'a_det_erase', t: '증거 15개 인멸', test: s => s.det.stat.erased >= 15, r: 250 },
  { id: 'a_det_ms', t: '비밀 임무 20번', test: s => s.det.stat.mission >= 20, r: 300 },
  { id: 'a_det_dev', t: '모든 장치 사용해 보기', test: s => DEVICES.every(d => s.det.seenDev[d.id]), r: 200 },
  { id: 'a_det_gad', t: '모든 도구 사용해 보기', test: s => GADGETS.every(g => s.det.seenGad[g.id]), r: 250 },
  { id: 'a_det_case6', t: '사건 6건 해결', test: s => Object.keys(s.det.cases).length >= 6, r: 300 },
  { id: 'a_det_caseall', t: '모든 사건 해결', test: s => Object.keys(s.det.cases).length >= CASES.length, r: 1000 },
  { id: 'a_det_star', t: '사건 별 40개', test: s => Object.values(s.det.cases).reduce((a, n) => a + n, 0) >= 40, r: 800 }
);
TITLES.push(
  { n: '명탐정', cond: '지목 성공 10번', test: s => s.det.stat.accOk >= 10 },
  { n: '사건 해결사', cond: '사건 별 30개', test: s => Object.values(s.det.cases).reduce((a, n) => a + n, 0) >= 30 },
  { n: '흔적 없는 자', cond: '증거 30개 인멸', test: s => s.det.stat.erased >= 30 }
);
TIPS.gen.push(
  '🕵️ 메뉴의 탐정 사무소에서 사건 파일 18건에 도전해 보세요.',
  '🚪 옷장은 살인자가 멀리 있을 때 들어가야 안전해요.',
  '📓 단서가 모이면 수첩에서 범인을 지목할 수 있어요.'
);
NEWS.unshift({ v: '3.1', d: '탐정 확장', t: '🕵️ 탐정 사무소가 문을 열었어요',
  body: '연습 경기에서 단서 조사 · 탐문 · 범인 지목, 맵 장치 5종, 도구 7종, 비밀 임무를 즐겨 보세요. 메뉴의 탐정 사무소에는 사건 파일 18건이 있어요.' });

/* ============================================================
   📋 오늘의 수사 의뢰 — 날짜마다 3건, 그날 쌓은 수사 기록으로 진행돼요
   ============================================================ */
const CONTRACTS = [
  { id: 'k_clue', t: '단서·증언 5개 확보', k: 'clues', n: 5, r: 7 },
  { id: 'k_ask', t: '4명에게 탐문하기', k: 'ask', n: 4, r: 5 },
  { id: 'k_acc', t: '범인 지목 1번 성공', k: 'accOk', n: 1, r: 8 },
  { id: 'k_dev', t: '맵 장치 6번 사용', k: 'device', n: 6, r: 6 },
  { id: 'k_gad', t: '도구 3번 사용', k: 'gadget', n: 3, r: 7 },
  { id: 'k_ms', t: '비밀 임무 2번 성공', k: 'mission', n: 2, r: 9 },
  { id: 'k_round', t: '수사 경기 4판', k: 'rounds', n: 4, r: 6 },
  { id: 'k_hide', t: '옷장에 3번 숨기', k: 'hides', n: 3, r: 4 },
  { id: 'k_erase', t: '증거 3개 지우기', k: 'erased', n: 3, r: 8 },
  { id: 'k_vent', t: '환풍구 3번 타기', k: 'vents', n: 3, r: 4 }
];
function contractRoll(day) {
  const d = day || today();
  const c = S.det.daily;
  if (c && c.day === d && Array.isArray(c.ids)) return c;
  let seed = 0;
  for (const ch of d) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
  const rs = mapRand(seed + 17);
  const pool = CONTRACTS.slice(), ids = [];
  while (ids.length < 3) ids.push(pool.splice(Math.floor(rs() * pool.length), 1)[0].id);
  S.det.daily = { day: d, ids, base: Object.assign({}, S.det.stat), got: {} };
  return S.det.daily;
}
function contractProgress(id) {
  const c = contractRoll(), q = CONTRACTS.find(x => x.id === id);
  if (!q) return 0;
  return Math.max(0, Math.min(q.n, (S.det.stat[q.k] | 0) - (c.base[q.k] | 0)));
}
function contractReady(id) {
  const c = contractRoll(), q = CONTRACTS.find(x => x.id === id);
  return !!q && c.ids.includes(id) && !c.got[id] && contractProgress(id) >= q.n;
}
function contractClaim(id) {
  if (!contractReady(id)) return false;
  const q = CONTRACTS.find(x => x.id === id);
  S.det.daily.got[id] = 1;
  detTokens(q.r);
  Snd.coin();
  SBX.toast('📋 의뢰 완료! 🔎 +' + q.r, '#fde047');
  persist();
  return true;
}
function officeDaily() {
  const c = contractRoll();
  let h = '<div style="font-size:12px;opacity:.75;margin-bottom:6px">' + c.day + ' 의 의뢰 · 내일 새 의뢰가 와요</div>';
  c.ids.forEach(id => {
    const q = CONTRACTS.find(x => x.id === id);
    if (!q) return;
    const p = contractProgress(id);
    h += '<div style="margin:7px 0;padding:8px 10px;border-radius:10px;background:#1e293b"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span style="font-size:13px"><b>' + q.t + '</b> <small>' + p + '/' + q.n + '</small></span>' +
      '<button class="btn g" data-ct2="' + id + '" style="padding:8px 10px;font-size:12px" ' + (contractReady(id) ? '' : 'disabled') + '>' + (c.got[id] ? '완료' : '🔎 ' + q.r) + '</button></div>' + bar(p / q.n * 100, '#4ade80') + '</div>';
  });
  return h;
}

/* ============================================================
   📹 감시 카메라 — 잠깐 맵 전체를 내려다봐요
   ============================================================ */
DEVICES.push({ id: 'cctv', e: '📹', n: '감시 카메라', c: 0x0f766e, size: [0.5, 2.8, 0.5], cd: 35, act: '화면 보기', help: '5초 동안 맵 전체를 위에서 내려다봐요. 그동안에도 위험은 있어요' });
DEVICE_PLAN.push('cctv');
devGeos.push(new T.BoxGeometry(0.5, 2.8, 0.5));
devMats.push(new T.MeshLambertMaterial({ color: 0x0f766e, emissive: 0x0f766e, emissiveIntensity: 0.18 }));
devLabels.push(makeLabel('📹 감시 카메라', '#fef9c3'));
function useCctv() {
  if (EventState.fogT > 0) { SBX.toast('📹 안개 때문에 화면이 안 보여요'); return false; }
  EventState.next = Math.max(EventState.next, 9);
  Det.camT = 5;
  Det.fogSave = Det.fogSave || { near: scene.fog.near, far: scene.fog.far };
  S.det.stat.cctv++;
  Snd.tele();
  return true;
}
function cctvEnd() {
  Det.camT = 0;
  if (!Det.fogSave) return;
  // 정전 중이었다면 정전이 풀릴 때의 값은 darkSave 가 들고 있어요
  scene.fog.near = Det.fogSave.near;
  scene.fog.far = Det.fogSave.far;
  Det.fogSave = null;
}
const _updateCameraBase = updateCamera;
updateCamera = function () {
  if (!(Det.camT > 0) || !me.alive || state !== 'play') { _updateCameraBase(); return; }
  const dark = rule('dark') || Det.darkT > 0;
  scene.fog.near = dark ? Det.fogSave.near : AR * 4;
  scene.fog.far = dark ? Det.fogSave.far : AR * 8;
  cam.position.set(0, AR * 2.1, AR * 0.55);
  cam.lookAt(0, 0, 0);
};

/* ============================================================
   🎛️ 수사 설정 — 원하는 기능만 켜고 즐겨요 (사건 파일은 항상 전부 켜져요)
   ============================================================ */
const DET_OPTS = [
  { id: 'clue', n: '🔎 단서 · 탐문 · 지목' },
  { id: 'dev', n: '🧱 맵 장치' },
  { id: 'mission', n: '📌 비밀 임무' }
];
function detOpt(id) { return !!Det.cs || !S.det.off[id]; }
function detToggleOpt(id) {
  S.det.off[id] = S.det.off[id] ? 0 : 1;
  persist();
  return detOpt(id);
}
function officeOptions() {
  return '<hr style="opacity:.2"><b style="font-size:13px">🎛️ 연습 경기 설정</b>' + DET_OPTS.map(o => '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;font-size:13px"><span>' + o.n + '</span><button class="btn ' + (S.det.off[o.id] ? '' : 'g') + '" data-opt="' + o.id + '" style="padding:9px 14px;min-width:64px">' + (S.det.off[o.id] ? '꺼짐' : '켜짐') + '</button></div>').join('') + '<div style="font-size:12px;opacity:.7">다음 경기부터 적용돼요.</div>';
}
ACHIEVEMENTS.push(
  { id: 'a_det_cctv', t: '감시 카메라 10번 보기', test: s => s.det.stat.cctv >= 10, r: 150 }
);

/* ============================================================
   🏮 야간 경비 — 혼자 하는 생존 방어전 (데이터 · 저장)
   - 로비의 남색 발판이나 메뉴에서 시작해요
   - 밤마다 몰려오는 그림자에게서 마을의 등불과 나를 지켜요
   - 새 재화 🌙 월석: 무기와 경비 특기를 영구히 강화해요
   ============================================================ */
const NW_WEAPONS = [
  { id: 'pistol', e: '🔫', n: '경비 권총', cost: 0, dmg: 14, rate: 0.55, range: 17, kind: 'single', c: 0x93c5fd, d: '가장 가까운 그림자를 정확히 맞혀요' },
  { id: 'smg', e: '🪫', n: '속사 소총', cost: 25, dmg: 6.5, rate: 0.17, range: 14, kind: 'single', c: 0xfde047, d: '약하지만 아주 빨라요' },
  { id: 'shotgun', e: '💥', n: '산탄총', cost: 40, dmg: 11, rate: 0.95, range: 9, kind: 'spread', c: 0xfb923c, d: '앞쪽 부채꼴의 적을 모두 맞히고 밀어내요' },
  { id: 'rail', e: '📍', n: '관통 석궁', cost: 60, dmg: 34, rate: 1.25, range: 26, kind: 'pierce', c: 0x5eead4, d: '일직선의 적을 모두 꿰뚫어요' },
  { id: 'launcher', e: '🎇', n: '폭죽 발사기', cost: 90, dmg: 30, rate: 1.5, range: 20, kind: 'splash', c: 0xf472b6, d: '터지면서 주변까지 피해를 줘요' },
  { id: 'beam', e: '🔆', n: '등불 광선', cost: 140, dmg: 12, rate: 0.38, range: 15, kind: 'chain', c: 0xfef08a, d: '빛이 옆의 적에게 세 번까지 옮겨 붙어요' }
];
const NW_FOES = {
  shade: { n: '그림자', e: '👤', hp: 26, spd: 2.8, dmg: 7, c: 0x312e81, s: 1, part: 1, d: '가장 흔한 그림자. 등불을 향해 걸어와요' },
  runner: { n: '질주귀', e: '💨', hp: 17, spd: 5.1, dmg: 5, c: 0x9f1239, s: 0.8, part: 1, d: '빠르게 경비원을 쫓아와요' },
  brute: { n: '덩치', e: '🪨', hp: 105, spd: 1.8, dmg: 18, c: 0x44403c, s: 1.6, part: 3, d: '느리지만 바리케이드를 금방 부숴요' },
  spitter: { n: '독뱉개', e: '🧪', hp: 32, spd: 2.3, dmg: 9, c: 0x3f6212, s: 1, part: 2, d: '멀리서 독 덩어리를 뱉어요' },
  wisp: { n: '도깨비불', e: '🔵', hp: 22, spd: 3.1, dmg: 8, c: 0x38bdf8, s: 0.7, part: 2, ghost: true, d: '벽을 통과해서 떠다녀요' },
  popper: { n: '터지개', e: '💣', hp: 28, spd: 3.5, dmg: 26, c: 0xea580c, s: 1, part: 2, d: '가까이 오면 부풀다가 터져요' },
  mother: { n: '갈라지개', e: '🫧', hp: 62, spd: 2.2, dmg: 10, c: 0x7e22ce, s: 1.3, part: 3, d: '쓰러지면 작은 조각 셋으로 갈라져요' },
  mite: { n: '조각', e: '▪️', hp: 9, spd: 4.2, dmg: 3, c: 0xc084fc, s: 0.5, part: 0, d: '갈라지개에서 나온 작은 조각' },
  slasher: { n: '그림자 칼잡이', e: '🗡️', hp: 520, spd: 3, dmg: 20, c: 0x7f1d1d, s: 2, part: 15, boss: true, d: '보스. 붉은 선을 긋고 돌진해요. 선에서 비켜나세요' },
  puppeteer: { n: '인형술사', e: '🎭', hp: 800, spd: 2.2, dmg: 14, c: 0x86198f, s: 2.1, part: 22, boss: true, d: '보스. 순간이동하며 그림자를 불러내요' },
  nightlord: { n: '밤의 군주', e: '🌑', hp: 1300, spd: 1.9, dmg: 24, c: 0x0b0720, s: 2.7, part: 35, boss: true, d: '보스. 땅을 울리면 점프해서 파동을 넘으세요' }
};
const NW_SITES = [
  { id: 'gate', n: '저택 정문', map: 'mansion', waves: 5, hp: 1, moon: 12, foes: ['shade', 'runner', 'brute'], boss: 'slasher' },
  { id: 'dock', n: '얼어붙은 초소', map: 'ice', waves: 7, hp: 1.15, moon: 18, foes: ['shade', 'runner', 'spitter', 'wisp'], boss: 'slasher' },
  { id: 'yard', n: '고성 망루', map: 'castle', waves: 8, hp: 1.3, moon: 24, foes: ['shade', 'brute', 'popper', 'spitter'], boss: 'puppeteer' },
  { id: 'woods', n: '안개 숲 야영지', map: 'forest', waves: 10, hp: 1.45, moon: 32, foes: ['runner', 'wisp', 'mother', 'popper'], boss: 'puppeteer' },
  { id: 'lava', n: '분화구 관측소', map: 'volcano', waves: 10, hp: 1.7, moon: 40, foes: ['brute', 'popper', 'mother', 'spitter', 'runner'], boss: 'nightlord' },
  { id: 'abyss', n: '지하 미로 심층', map: 'maze', waves: 12, hp: 2, moon: 60, foes: ['shade', 'wisp', 'mother', 'brute', 'popper', 'spitter'], boss: 'nightlord' }
];
const NW_BUILDS = [
  { id: 'wall', e: '🧱', n: '바리케이드', cost: 4, hp: 150, d: '길을 막아요. 그림자가 부수려고 멈춰요' },
  { id: 'turret', e: '🗼', n: '자동 포탑', cost: 12, hp: 70, life: 45, d: '가까운 적을 45초 동안 쏴요' },
  { id: 'mine', e: '🧨', n: '지뢰', cost: 5, hp: 1, d: '밟으면 크게 터져요' },
  { id: 'brazier', e: '🔥', n: '회복 화로', cost: 10, hp: 60, life: 30, d: '곁에 있으면 체력이 차올라요' },
  { id: 'snare', e: '🕸️', n: '끈끈이 장판', cost: 6, hp: 1, life: 35, d: '위를 지나는 적이 느려져요' }
];
const NW_CARDS = [
  { id: 'dmg', e: '⚔️', n: '날 선 탄환', max: 5, d: '무기 피해 +18%' },
  { id: 'rate', e: '⏱️', n: '빠른 손', max: 5, d: '발사 간격 −10%' },
  { id: 'range', e: '🔭', n: '망원 조준기', max: 3, d: '사거리 +14%' },
  { id: 'hp', e: '❤️', n: '두꺼운 외투', max: 4, d: '최대 체력 +25, 그만큼 회복' },
  { id: 'speed', e: '👟', n: '가벼운 장화', max: 3, d: '이동 속도 +8%' },
  { id: 'leech', e: '🩹', n: '숨 고르기', max: 3, d: '적을 쓰러뜨릴 때마다 체력 +1.5' },
  { id: 'crit', e: '🎯', n: '급소 노리기', max: 4, d: '12% 확률로 피해 2.5배' },
  { id: 'sweep', e: '🏮', n: '큰 등불', max: 3, d: '휘두르기 범위 +20%, 피해 +30%' },
  { id: 'cool', e: '🔋', n: '재충전', max: 3, d: '집중·휘두르기 대기시간 −15%' },
  { id: 'scrap', e: '🔩', n: '부품 수집가', max: 3, d: '얻는 부품 +25%' },
  { id: 'magnet', e: '🧲', n: '긴 손', max: 2, d: '부품을 끌어오는 거리 +70%' },
  { id: 'builder', e: '🛠️', n: '튼튼한 시공', max: 3, d: '설치물 내구·지속 +30%' },
  { id: 'burn', e: '🔥', n: '불씨 탄', max: 3, d: '맞은 적이 3초 동안 불타요' },
  { id: 'frost', e: '❄️', n: '서리 탄', max: 2, d: '맞은 적이 잠깐 느려져요' },
  { id: 'wick', e: '🕯️', n: '긴 심지', max: 3, d: '등불 최대 내구 +20%, 즉시 수리' },
  { id: 'pulse', e: '💠', n: '등불 파동', max: 3, d: '등불이 8초마다 주변 적을 태워요' },
  { id: 'guard', e: '🛡️', n: '단단한 자세', max: 3, d: '받는 피해 −10%' },
  { id: 'angel', e: '🪽', n: '한 번의 기적', max: 1, d: '쓰러지면 한 번 다시 일어나요' }
];
const NW_NIGHTS = [
  { id: 'calm', n: '고요한 밤', e: '🌌', d: '특별한 일은 없어요' },
  { id: 'fog', n: '짙은 안개', e: '🌫️', d: '시야가 좁아지고 도깨비불이 섞여요', fog: [6, 30] },
  { id: 'blood', n: '붉은 달', e: '🩸', d: '적이 빠르고 아프지만 부품이 1.5배', spd: 1.2, dmg: 1.2, part: 1.5 },
  { id: 'swarm', n: '떼 지어 오는 밤', e: '🐜', d: '적은 약하지만 아주 많아요', count: 1.6, hp: 0.65 },
  { id: 'iron', n: '무쇠의 밤', e: '⛓️', d: '적이 단단하지만 수가 적어요', count: 0.7, hp: 1.5 },
  { id: 'gift', n: '보급의 밤', e: '📦', d: '하늘에서 보급품이 자주 떨어져요', supply: 0.4 },
  { id: 'wind', n: '순풍의 밤', e: '🍃', d: '경비원이 빨라지고 적도 조금 빨라요', me: 1.2, spd: 1.1 },
  { id: 'dim', n: '꺼져 가는 등불', e: '🕯️', d: '등불이 서서히 약해져요. 빨리 끝내세요', drain: 1.1 }
];
const NW_TALENTS = [
  { id: 'vital', e: '❤️', n: '체력 단련', max: 5, cost: 10, d: lv => '시작 체력 +' + lv * 12 },
  { id: 'aim', e: '🎯', n: '사격 훈련', max: 5, cost: 12, d: lv => '무기 피해 +' + lv * 7 + '%' },
  { id: 'stock', e: '🔩', n: '비축 부품', max: 4, cost: 8, d: lv => '시작 부품 +' + lv * 4 },
  { id: 'lamp', e: '🏮', n: '등불 손질', max: 5, cost: 10, d: lv => '등불 내구 +' + lv * 10 + '%' },
  { id: 'mend', e: '🪛', n: '아침 정비', max: 3, cost: 16, d: lv => '밤이 끝날 때 등불 ' + lv * 7 + '% 수리' },
  { id: 'luck', e: '🍀', n: '달빛 행운', max: 3, cost: 20, d: lv => '얻는 월석 +' + lv * 10 + '%' },
  { id: 'redraw', e: '🔁', n: '다시 뽑기', max: 3, cost: 14, d: lv => '한 판에 카드를 ' + lv + '번 다시 뽑기' }
];

function nwDefaults() {
  return { moon: 0, weps: { pistol: 1 }, wep: 'pistol', tal: {}, stars: {}, best: {}, seen: {}, site: 'gate', auto: 1, build: 'wall',
    stat: { runs: 0, kills: 0, bosses: 0, nights: 0, builds: 0, clears: 0, parts: 0, earned: 0 }, log: [] };
}
function nwNormalize(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const d = Object.assign(nwDefaults(), src);
  d.moon = Math.max(0, d.moon | 0);
  ['weps', 'tal', 'stars', 'best', 'seen'].forEach(k => { if (!d[k] || typeof d[k] !== 'object') d[k] = {}; });
  d.weps.pistol = 1;
  if (!NW_WEAPONS.some(w => w.id === d.wep) || !d.weps[d.wep]) d.wep = 'pistol';
  if (!NW_SITES.some(s => s.id === d.site)) d.site = 'gate';
  if (!NW_BUILDS.some(b => b.id === d.build)) d.build = 'wall';
  d.stat = Object.assign(nwDefaults().stat, d.stat || {});
  if (!Array.isArray(d.log)) d.log = [];
  return d;
}
Object.assign(S, { nw: nwDefaults() });
const _mergeSaveBase5 = mergeSave;
mergeSave = function (save) {
  _mergeSaveBase5(save);
  S.nw = nwNormalize(save && save.nw);
};
function nwWeapon() { return NW_WEAPONS.find(w => w.id === S.nw.wep) || NW_WEAPONS[0]; }
function nwTal(id) {
  const t = NW_TALENTS.find(x => x.id === id);
  return t ? Math.min(t.max, S.nw.tal[id] | 0) : 0;
}
function nwTalCost(t) { return t.cost * (nwTal(t.id) + 1); }
function nwSiteOpen(i) { return i === 0 || (S.nw.stars[NW_SITES[i - 1].id] | 0) > 0; }
function nwStarTotal() { return NW_SITES.reduce((a, s) => a + (S.nw.stars[s.id] | 0), 0); }

/* ============================================================
   🏮 야간 경비 — 한 판 상태 · 등불 · 그림자
   ============================================================ */
const NW = {
  on: false, site: null, phase: 'off', wave: 0, t: 0, hp: 100, maxHp: 100, parts: 0, kills: 0, moon: 0,
  lamp: null, foes: [], builds: [], drops: [], shots: [], rings: [], queue: [], spawnT: 0, night: NW_NIGHTS[0],
  cards: {}, offer: null, redraw: 0, cdFire: 0, cdFocus: 0, focusT: 0, cdSweep: 0, hurtT: 0, supplyT: 12, pulseT: 8,
  lowest: 1, angelUsed: false, grid: null, result: null, cleared: false, boss: null, fogSave: null, hudAcc: 0
};
function nwCard(id) { return NW.cards[id] | 0; }

// ---------- 공유 도형 / 재질 (적이 늘어도 새로 만들지 않아요) ----------
const NW_GEO = {
  body: new T.BoxGeometry(0.8, 1.1, 0.55), head: new T.BoxGeometry(0.6, 0.55, 0.55), eye: new T.BoxGeometry(0.13, 0.09, 0.05),
  orb: new T.SphereGeometry(0.5, 10, 8), drop: new T.OctahedronGeometry(0.28), glob: new T.SphereGeometry(0.28, 8, 6),
  ring: new T.RingGeometry(0.92, 1, 40), line: new T.BoxGeometry(1, 0.06, 1), box: new T.BoxGeometry(0.9, 0.9, 0.9)
};
const NW_MAT = {};
function nwMat(color, glow) {
  const key = color + ':' + (glow || 0);
  if (!NW_MAT[key]) NW_MAT[key] = new T.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: glow || 0.15 });
  return NW_MAT[key];
}
const nwEyeMat = new T.MeshBasicMaterial({ color: 0xff4040 });
const nwLineMat = new T.MeshBasicMaterial({ color: 0xff2030, transparent: true, opacity: 0.4 });
const nwRingMat = new T.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.75, side: T.DoubleSide });
function nwMesh(geo, material, x, y, z, parent) {
  const m = new T.Mesh(geo, material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function nwOpenSpot(cx, cz, r) {
  for (let ring = 0; ring < 14; ring++) {
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2 + ring;
      const x = cx + Math.cos(a) * ring * 1.2, z = cz + Math.sin(a) * ring * 1.2;
      if (Math.abs(x) < AR - 2 && Math.abs(z) < AR - 2 && isFree(x, z, r)) return { x, z };
    }
  }
  return { x: cx, z: cz };
}
function nwLampBuild() {
  const q = nwOpenSpot(0, 0, 1.8);
  const g = new T.Group();
  nwMesh(NW_GEO.box, nwMat(0x57534e), 0, 0.45, 0, g).scale.set(2, 1, 2);
  nwMesh(NW_GEO.box, nwMat(0x292524), 0, 2, 0, g).scale.set(0.35, 2.4, 0.35);
  const flame = nwMesh(NW_GEO.orb, nwMat(0xfbbf24, 0.9), 0, 3.6, 0, g);
  const light = new T.PointLight(0xffc860, 1.4, 22);
  light.position.y = 3.8;
  g.add(light, makeLabel('🏮 마을 등불', '#fde047'));
  g.children[g.children.length - 1].position.y = 5;
  g.position.set(q.x, 0, q.z);
  scene.add(g);
  const max = Math.round(300 * (1 + 0.1 * nwTal('lamp')));
  NW.lamp = { x: q.x, z: q.z, m: g, flame, light, hp: max, max };
}
function nwFoeMesh(def) {
  const g = new T.Group();
  const skin = nwMat(def.c, def.ghost ? 0.8 : 0.2);
  if (def.ghost) nwMesh(NW_GEO.orb, skin, 0, 1.4, 0, g).scale.set(1.2, 1.2, 1.2);
  else {
    nwMesh(NW_GEO.body, skin, 0, 0.75, 0, g);
    nwMesh(NW_GEO.head, skin, 0, 1.6, 0, g);
  }
  const ey = def.ghost ? 1.5 : 1.65;
  nwMesh(NW_GEO.eye, nwEyeMat, -0.15, ey, def.ghost ? 0.58 : 0.3, g);
  nwMesh(NW_GEO.eye, nwEyeMat, 0.15, ey, def.ghost ? 0.58 : 0.3, g);
  g.scale.setScalar(def.s);
  return g;
}
function nwEdgeSpot() {
  for (let k = 0; k < 60; k++) {
    const side = Math.floor(Math.random() * 4), u = rand(-(AR - 3), AR - 3), v = AR - rand(2.5, 5);
    const x = side === 0 ? u : side === 1 ? u : side === 2 ? v : -v;
    const z = side === 0 ? v : side === 1 ? -v : u;
    if (isFree(x, z, 1) && Math.hypot(x - me.x, z - me.z) > 9 && NW.grid.lamp.dist[nwCellOf(x, z)] > 0) return { x, z };
  }
  return nwOpenSpot(AR - 5, AR - 5, 1);
}
function nwSpawn(kind, at) {
  const def = NW_FOES[kind];
  if (!def || NW.foes.length >= 60) return null;
  const q = at || nwEdgeSpot();
  const night = NW.night;
  const hpMul = NW.site.hp * (1 + 0.11 * (NW.wave - 1)) * (def.boss ? 1 : night.hp || 1);
  const f = {
    kind, def, x: q.x, z: q.z, hp: def.hp * hpMul, max: def.hp * hpMul, m: nwFoeMesh(def), cd: rand(0.5, 1.5),
    skill: def.boss ? 4 : 2, burnT: 0, slowT: 0, stunT: 0, kx: 0, kz: 0, stuck: 0, side: Math.random() < 0.5 ? 1 : -1,
    detour: 0, pathT: 0, direct: true, fuse: 0, dash: null, dead: false, hunter: kind === 'runner' || def.boss === true || Math.random() < 0.3
  };
  f.m.position.set(f.x, 0, f.z);
  scene.add(f.m);
  NW.foes.push(f);
  S.nw.seen[kind] = (S.nw.seen[kind] | 0) || 1;
  emit(f.x, 1, f.z, 0x7c3aed, 6, 3, 0.5);
  if (def.boss) {
    NW.boss = f;
    SBX.banner(def.e + ' <span style="color:#f87171">' + def.n + '</span> 등장!<br><small style="font-size:13px">' + def.d + '</small>', 3200);
    Snd.lose();
  }
  return f;
}
function nwFoeRemove(f) {
  f.dead = true;
  scene.remove(f.m);
  if (f.dash && f.dash.line) scene.remove(f.dash.line);
  if (NW.boss === f) NW.boss = null;
}

// ---------- 피해 ----------
function nwHurtMe(n) {
  if (!NW.on || n <= 0 || NW.hurtT > 0) return;
  NW.hp -= n * (1 - 0.1 * nwCard('guard'));
  NW.hurtT = 0.35;
  NW.lowest = Math.min(NW.lowest, Math.max(0, NW.hp) / NW.maxHp);
  camShake(0.3, 0.2);
  emit(me.x, 1.3, me.z, 0xef4444, 8, 4, 0.4);
  Snd.stab();
  if (NW.hp > 0) return;
  if (nwCard('angel') && !NW.angelUsed) {
    NW.angelUsed = true;
    NW.hp = NW.maxHp * 0.6;
    NW.hurtT = 2;
    nwBlast(me.x, me.z, 7, 60, 0xfef9c3);
    SBX.toast('🪽 기적! 다시 일어났어요', '#fde047');
    return;
  }
  NW.hp = 0;
  nwFinish('down');
}
function nwHurtLamp(n) {
  if (!NW.on || !NW.lamp) return;
  const before = NW.lamp.hp / NW.lamp.max;
  NW.lamp.hp = Math.max(0, NW.lamp.hp - n);
  const now = NW.lamp.hp / NW.lamp.max;
  if (before >= 0.3 && now < 0.3) { SBX.toast('🏮 등불이 위험해요!', '#fca5a5'); Snd.warn(); }
  if (NW.lamp.hp <= 0) nwFinish('lamp');
}
function nwHit(f, dmg, opt) {
  if (f.dead) return false;
  const o = opt || {};
  let d = dmg;
  if (!o.noCrit && nwCard('crit') && Math.random() < nwCard('crit') * 0.12) { d *= 2.5; emit(f.x, 2.2, f.z, 0xfde047, 5, 4, 0.35); }
  f.hp -= d;
  if (o.bullet) {
    if (nwCard('burn')) f.burnT = 3;
    if (nwCard('frost')) f.slowT = Math.max(f.slowT, 0.5 + nwCard('frost') * 0.4);
  }
  if (o.push && !f.def.boss) { f.kx += o.push.x; f.kz += o.push.z; }
  if (!o.quiet) emit(f.x, 1.2 * f.def.s, f.z, 0xa78bfa, 3, 3, 0.3);
  if (f.hp <= 0) { nwKill(f); return true; }
  return false;
}
function nwKill(f) {
  if (f.dead) return;
  nwFoeRemove(f);
  NW.kills++;
  S.nw.stat.kills++;
  S.nw.seen[f.kind] = (S.nw.seen[f.kind] | 0) + 1;
  emit(f.x, 1, f.z, f.def.c, 14, 5, 0.7);
  if (nwCard('leech')) NW.hp = Math.min(NW.maxHp, NW.hp + 1.5 * nwCard('leech'));
  for (let i = 0; i < Math.min(5, f.def.part); i++) nwDrop('part', f.x + rand(-0.8, 0.8), f.z + rand(-0.8, 0.8), Math.ceil(f.def.part / 5));
  if (f.kind === 'mother') for (let i = 0; i < 3; i++) nwSpawn('mite', nwOpenSpot(f.x + rand(-1, 1), f.z + rand(-1, 1), 0.5));
  if (f.def.boss) {
    S.nw.stat.bosses++;
    NW.moon += 8;
    nwDrop('heal', f.x, f.z, 45);
    addFeed('👑 ' + f.def.n + ' 처치! 🌙 +8');
    Snd.win();
  }
}
function nwBlast(x, z, r, dmg, color) {
  emit(x, 1, z, color || 0xfb923c, 22, 7, 0.6);
  NW.foes.slice().forEach(f => {
    const d = Math.hypot(f.x - x, f.z - z);
    if (d < r + f.def.s * 0.4) nwHit(f, dmg * (1 - 0.4 * Math.min(1, d / r)), { quiet: true, push: { x: (f.x - x) / (d || 1) * 7, z: (f.z - z) / (d || 1) * 7 } });
  });
}

/* ============================================================
   🏮 야간 경비 — 그림자 움직임 · 보스 기술
   ============================================================ */
function nwWalk(f, tx, tz, sp, dt) {
  let dx = tx - f.x, dz = tz - f.z;
  const d = Math.hypot(dx, dz) || 1;
  dx /= d; dz /= d;
  // 벽에 걸리면 잠깐 옆으로 돌아가요
  if (f.detour > 0) {
    f.detour -= dt;
    const sx = -dz * f.side, sz = dx * f.side;
    dx = sx * 0.9 + dx * 0.3; dz = sz * 0.9 + dz * 0.3;
  }
  const pr = { x: f.x + (dx * sp + f.kx) * dt, z: f.z + (dz * sp + f.kz) * dt };
  if (!f.def.ghost) SBX.collide(pr, walls, 0.45 * f.def.s);
  pr.x = Math.max(-AR + 1, Math.min(AR - 1, pr.x));
  pr.z = Math.max(-AR + 1, Math.min(AR - 1, pr.z));
  const moved = Math.hypot(pr.x - f.x, pr.z - f.z);
  if (sp > 0 && moved < sp * dt * 0.4) f.stuck += dt; else f.stuck = Math.max(0, f.stuck - dt);
  if (f.stuck > 0.45) {
    f.stuck = 0;
    f.detour = rand(0.6, 1.5);
    if (Math.random() < 0.4) f.side = -f.side;
  }
  f.x = pr.x; f.z = pr.z;
  f.m.rotation.y = Math.atan2(tx - f.x, tz - f.z);
}
// ---------- 길찾기: 목표에서 퍼져 나가는 거리 지도 (벽 뒤의 목표도 돌아서 찾아가요) ----------
const NW_CELL = 1.1;
function nwGridBuild() {
  const n = Math.ceil(AR * 2 / NW_CELL);
  const open = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = -AR + (i + 0.5) * NW_CELL, z = -AR + (j + 0.5) * NW_CELL;
      open[j * n + i] = isFree(x, z, 0.35) ? 1 : 0;
    }
  }
  const field = () => ({ dist: new Int16Array(n * n), at: -1 });
  NW.grid = { n, open, queue: new Int32Array(n * n), lamp: field(), me: field(), meT: 0 };
}
function nwCellOf(x, z) {
  const n = NW.grid.n;
  const i = Math.max(0, Math.min(n - 1, Math.floor((x + AR) / NW_CELL)));
  const j = Math.max(0, Math.min(n - 1, Math.floor((z + AR) / NW_CELL)));
  return j * n + i;
}
function nwNeighbors(c, fn) {
  const n = NW.grid.n, i = c % n;
  if (i > 0) fn(c - 1);
  if (i < n - 1) fn(c + 1);
  if (c >= n) fn(c - n);
  if (c < n * (n - 1)) fn(c + n);
}
function nwFlood(field, x, z) {
  const G = NW.grid, start = nwCellOf(x, z);
  if (field.at === start) return;
  field.at = start;
  field.dist.fill(-1);
  field.dist[start] = 0;
  G.queue[0] = start;
  let head = 0, tail = 1;
  let cur = 0;
  const visit = c => {
    if (field.dist[c] >= 0 || !G.open[c]) return;
    field.dist[c] = field.dist[cur] + 1;
    G.queue[tail++] = c;
  };
  while (head < tail) {
    cur = G.queue[head++];
    nwNeighbors(cur, visit);
  }
}
// 지금 칸에서 목표에 가장 가까워지는 옆 칸의 가운데를 돌려줘요
function nwWaypoint(field, x, z) {
  const here = nwCellOf(x, z), n = NW.grid.n;
  let best = -1, bd = field.dist[here] < 0 ? 32767 : field.dist[here];
  nwNeighbors(here, c => {
    const v = field.dist[c];
    if (v >= 0 && v < bd) { bd = v; best = c; }
  });
  if (best < 0) return null;
  return { x: -AR + (best % n + 0.5) * NW_CELL, z: -AR + (Math.floor(best / n) + 0.5) * NW_CELL };
}
function nwApproach(f, toMe, tx, tz, sp, dt) {
  if (f.def.ghost) { nwWalk(f, tx, tz, sp, dt); return; }
  f.pathT -= dt;
  if (f.pathT <= 0) {
    f.pathT = rand(0.2, 0.35);
    f.direct = nwSight(f.x, f.z, tx, tz);
  }
  const way = f.direct ? null : nwWaypoint(toMe ? NW.grid.me : NW.grid.lamp, f.x, f.z);
  if (way) nwWalk(f, way.x, way.z, sp, dt);
  else nwWalk(f, tx, tz, sp, dt);
}
function nwBlockerFor(f) {
  if (f.def.ghost) return null;
  for (const b of NW.builds) {
    if (b.def.id === 'wall' && Math.hypot(b.x - f.x, b.z - f.z) < 1.5 + 0.45 * f.def.s) return b;
  }
  return null;
}
function nwGlob(f, tx, tz, speed, dmg) {
  const d = Math.hypot(tx - f.x, tz - f.z) || 1;
  const m = nwMesh(NW_GEO.glob, nwMat(0x84cc16, 0.9), f.x, 1.4, f.z, scene);
  NW.shots.push({ m, x: f.x, z: f.z, vx: (tx - f.x) / d * speed, vz: (tz - f.z) / d * speed, t: 2.4, dmg });
}
function nwDashStart(f) {
  const dx = me.x - f.x, dz = me.z - f.z, d = Math.hypot(dx, dz) || 1;
  const len = Math.min(20, d + 5);
  const line = nwMesh(NW_GEO.line, nwLineMat, f.x + dx / d * len / 2, 0.15, f.z + dz / d * len / 2, scene);
  line.scale.set(1.8, 1, len);
  line.rotation.y = Math.atan2(dx, dz);
  f.dash = { wind: 0.95, left: len, ux: dx / d, uz: dz / d, line, hit: false };
  Snd.warn();
}
function nwDashUpdate(f, dt) {
  const k = f.dash;
  if (k.wind > 0) {
    k.wind -= dt;
    f.m.rotation.y = Math.atan2(k.ux, k.uz);
    if (k.wind <= 0) { scene.remove(k.line); k.line = null; Snd.power(); }
    return;
  }
  const step = Math.min(k.left, 28 * dt);
  k.left -= step;
  const pr = { x: f.x + k.ux * step, z: f.z + k.uz * step };
  SBX.collide(pr, walls, 0.7);
  f.x = Math.max(-AR + 1, Math.min(AR - 1, pr.x));
  f.z = Math.max(-AR + 1, Math.min(AR - 1, pr.z));
  emit(f.x, 0.6, f.z, 0xef4444, 2, 2, 0.3);
  if (!k.hit && me.y < 1.4 && Math.hypot(me.x - f.x, me.z - f.z) < 1.8) { k.hit = true; nwHurtMe(f.def.dmg * 1.5); }
  if (k.left <= 0) { f.dash = null; f.stunT = 0.9; }
}
function nwShockwave(f) {
  const m = nwMesh(NW_GEO.ring, nwRingMat, f.x, 0.35, f.z, scene);
  m.rotation.x = -Math.PI / 2;
  NW.rings.push({ m, x: f.x, z: f.z, r: 1, dmg: f.def.dmg, hitMe: false, hitLamp: false });
  SBX.toast('🌑 파동! 점프하세요', '#d8b4fe');
  Snd.warn();
}
function nwBossSkill(f, dt) {
  if (f.dash) { nwDashUpdate(f, dt); return true; }
  f.skill -= dt;
  if (f.skill > 0) return false;
  const rage = f.hp < f.max * 0.4 ? 0.7 : 1;
  if (f.kind === 'slasher') {
    nwDashStart(f);
    f.skill = 4.5 * rage;
  } else if (f.kind === 'puppeteer') {
    emit(f.x, 1.5, f.z, 0xe879f9, 20, 6, 0.6);
    const q = nwOpenSpot(me.x + rand(-9, 9), me.z + rand(-9, 9), 1.2);
    f.x = q.x; f.z = q.z;
    for (let i = 0; i < 3; i++) nwSpawn(pick(['shade', 'runner']), nwOpenSpot(f.x + rand(-3, 3), f.z + rand(-3, 3), 0.8));
    for (let i = -1; i <= 1; i++) nwGlob(f, me.x + i * 2.5, me.z + i * 2.5, 9, f.def.dmg);
    f.skill = 7 * rage;
  } else {
    nwShockwave(f);
    f.summon = (f.summon | 0) + 1;
    if (f.summon % 2 === 0) for (let i = 0; i < 2; i++) nwSpawn(pick(['wisp', 'popper']));
    f.skill = 5.5 * rage;
  }
  return true;
}
function nwFoeUpdate(f, dt) {
  if (f.burnT > 0) {
    f.burnT -= dt;
    if (Math.random() < dt * 6) emit(f.x, 1.2, f.z, 0xf97316, 1, 1.5, 0.35);
    if (nwHit(f, 4 * nwCard('burn') * dt, { quiet: true, noCrit: true })) return;
  }
  f.kx *= Math.max(0, 1 - dt * 6);
  f.kz *= Math.max(0, 1 - dt * 6);
  f.cd -= dt;
  if (f.slowT > 0) f.slowT -= dt;
  if (f.stunT > 0) {
    f.stunT -= dt;
    nwWalk(f, me.x, me.z, 0, dt);
  } else if (!(f.def.boss && nwBossSkill(f, dt))) nwFoeAct(f, dt);
  if (f.dead) return;
  const hover = f.def.ghost ? Math.sin(NW.t * 4 + f.max) * 0.25 : 0;
  f.m.position.set(f.x, hover, f.z);
}
function nwFoeAct(f, dt) {
  const night = NW.night;
  const sp = f.def.spd * (night.spd || 1) * (f.slowT > 0 ? 0.5 : 1) * (f.snared ? 0.4 : 1);
  const dmg = f.def.dmg * (0.7 + 0.3 * NW.site.hp) * (night.dmg || 1) * (1 + 0.04 * (NW.wave - 1));
  const dm = Math.hypot(me.x - f.x, me.z - f.z), dl = Math.hypot(NW.lamp.x - f.x, NW.lamp.z - f.z);
  const chaseMe = f.hunter ? dm < dl * 2 + 6 : dm < 7;
  const tx = chaseMe ? me.x : NW.lamp.x, tz = chaseMe ? me.z : NW.lamp.z;
  const dist = chaseMe ? dm : dl;
  const reach = 1 + 0.55 * f.def.s + (chaseMe ? 0 : 0.9);
  if (f.kind === 'popper') {
    if (f.fuse > 0) {
      f.fuse -= dt;
      f.m.scale.setScalar(1 + (0.8 - f.fuse) * 0.6 + Math.sin(f.fuse * 40) * 0.08);
      if (f.fuse > 0) return;
      if (dm < 3.6) nwHurtMe(dmg);
      nwHurtLamp(dl < 4 ? dmg : 0);
      NW.builds.slice().forEach(b => { if (Math.hypot(b.x - f.x, b.z - f.z) < 3.5) nwBuildHurt(b, dmg * 2); });
      emit(f.x, 1, f.z, 0xf97316, 24, 7, 0.6);
      camShake(0.35, 0.25);
      if (!f.dead && NW.on) nwFoeRemove(f);
      return;
    }
    if (dist < reach + 0.6 || nwBlockerFor(f)) { f.fuse = 0.8; Snd.tick(); return; }
  }
  const wall = nwBlockerFor(f);
  if (wall && f.cd <= 0) {
    f.cd = 1;
    nwBuildHurt(wall, dmg * (f.kind === 'brute' ? 2.5 : 1));
    return;
  }
  if (f.kind === 'spitter' && dist < 11 && dist > 3) {
    nwWalk(f, tx, tz, 0, dt);
    if (f.cd <= 0) { f.cd = 2.4; nwGlob(f, tx, tz, 10, dmg); }
    return;
  }
  if (dist > reach) { nwApproach(f, chaseMe, tx, tz, sp, dt); return; }
  if (f.cd > 0) return;
  f.cd = 1.1;
  if (!chaseMe) nwHurtLamp(dmg);
  else if (me.y < 1.2) nwHurtMe(dmg);
}
function nwShotsUpdate(dt) {
  for (let i = NW.shots.length - 1; i >= 0 && NW.on; i--) {
    const s = NW.shots[i];
    s.t -= dt;
    s.x += s.vx * dt; s.z += s.vz * dt;
    s.m.position.set(s.x, 1.4, s.z);
    let gone = s.t <= 0 || !isFree(s.x, s.z, 0.1) && Math.hypot(s.x - NW.lamp.x, s.z - NW.lamp.z) > 1.6;
    if (Math.hypot(me.x - s.x, me.z - s.z) < 0.9 && me.y < 1.3) { nwHurtMe(s.dmg); gone = true; }
    else if (Math.hypot(NW.lamp.x - s.x, NW.lamp.z - s.z) < 1.4) { nwHurtLamp(s.dmg); gone = true; }
    if (gone && NW.on) { scene.remove(s.m); NW.shots.splice(i, 1); }
  }
  for (let i = NW.rings.length - 1; i >= 0 && NW.on; i--) {
    const w = NW.rings[i];
    w.r += 11 * dt;
    w.m.scale.set(w.r, w.r, 1);
    const dm = Math.hypot(me.x - w.x, me.z - w.z);
    if (!w.hitMe && Math.abs(dm - w.r) < 0.7 && me.y < 0.5) { w.hitMe = true; nwHurtMe(w.dmg); }
    if (!w.hitLamp && NW.on && Math.hypot(NW.lamp.x - w.x, NW.lamp.z - w.z) < w.r) { w.hitLamp = true; nwHurtLamp(w.dmg * 0.7); }
    if (w.r > 22 && NW.on) { scene.remove(w.m); NW.rings.splice(i, 1); }
  }
}

/* ============================================================
   🏮 야간 경비 — 무기 · 설치물 · 떨어진 물건
   ============================================================ */
function nwSight(x0, z0, x1, z1) {
  const steps = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.8);
  for (let i = 1; i < steps; i++) {
    const x = x0 + (x1 - x0) * i / steps, z = z0 + (z1 - z0) * i / steps;
    for (const b of walls) {
      if (!b.nw && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return false;
    }
  }
  return true;
}
function nwNearestFoe(x, z, range, skip) {
  let best = null, bd = range;
  for (const f of NW.foes) {
    if (f.dead || (skip && skip.includes(f))) continue;
    const d = Math.hypot(f.x - x, f.z - z) - 0.3 * f.def.s;
    if (d < bd && (f.def.ghost || nwSight(x, z, f.x, f.z))) { bd = d; best = f; }
  }
  return best;
}
function nwTracer(x0, z0, x1, z1, color) {
  const n = Math.min(9, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.6));
  for (let i = 1; i <= n; i++) emit(x0 + (x1 - x0) * i / n, 1.35, z0 + (z1 - z0) * i / n, color, 1, 0.3, 0.14);
}
function nwDamage() { return (1 + 0.18 * nwCard('dmg')) * (1 + 0.07 * nwTal('aim')) * (NW.focusT > 0 ? 1.35 : 1); }
function nwRange(w) { return w.range * (1 + 0.14 * nwCard('range')); }
function nwFire() {
  const w = nwWeapon();
  const range = nwRange(w);
  const target = nwNearestFoe(me.x, me.z, range);
  if (!target) return false;
  const dx = target.x - me.x, dz = target.z - me.z, d = Math.hypot(dx, dz) || 1;
  const ux = dx / d, uz = dz / d;
  const dmg = w.dmg * nwDamage();
  me.mface = Math.atan2(dx, dz);
  if (w.kind === 'single') {
    nwTracer(me.x, me.z, target.x, target.z, w.c);
    nwHit(target, dmg, { bullet: true });
  } else if (w.kind === 'spread') {
    NW.foes.slice().forEach(f => {
      const fx = f.x - me.x, fz = f.z - me.z, fd = Math.hypot(fx, fz) || 1;
      if (fd > range || (fx * ux + fz * uz) / fd < 0.78) return;
      nwHit(f, dmg * (1.3 - 0.6 * fd / range), { bullet: true, push: { x: ux * 9, z: uz * 9 } });
    });
    for (let i = -2; i <= 2; i++) nwTracer(me.x, me.z, me.x + (ux - uz * i * 0.18) * range, me.z + (uz + ux * i * 0.18) * range, w.c);
  } else if (w.kind === 'pierce') {
    nwTracer(me.x, me.z, me.x + ux * range, me.z + uz * range, w.c);
    NW.foes.slice().forEach(f => {
      const fx = f.x - me.x, fz = f.z - me.z;
      const along = fx * ux + fz * uz, off = Math.abs(fx * uz - fz * ux);
      if (along > 0 && along < range && off < 0.5 + 0.45 * f.def.s) nwHit(f, dmg, { bullet: true });
    });
  } else if (w.kind === 'splash') {
    nwTracer(me.x, me.z, target.x, target.z, w.c);
    nwBlast(target.x, target.z, 3.6, dmg, w.c);
  } else {
    const chain = [target];
    let from = me, cur = target, power = dmg;
    for (let i = 0; i < 4 && cur; i++) {
      nwTracer(from.x, from.z, cur.x, cur.z, w.c);
      nwHit(cur, power, { bullet: true });
      from = cur;
      power *= 0.75;
      cur = nwNearestFoe(from.x, from.z, 6, chain);
      if (cur) chain.push(cur);
    }
  }
  NW.cdFire = w.rate * Math.pow(0.9, nwCard('rate')) * (NW.focusT > 0 ? 0.55 : 1);
  Snd.tone(w.kind === 'splash' ? 90 : 220, 0.06, 'square', 0.035, -100);
  return true;
}
function nwFocus() {
  if (NW.cdFocus > 0) return false;
  NW.focusT = 4;
  NW.cdFocus = 18 * (1 - 0.15 * nwCard('cool'));
  SBX.toast('🎯 집중! 4초 동안 연사와 피해 증가', '#fde047');
  Snd.power();
  return true;
}
function nwSweep() {
  if (NW.cdSweep > 0) return false;
  NW.cdSweep = 5 * (1 - 0.15 * nwCard('cool'));
  const r = 4.2 * (1 + 0.2 * nwCard('sweep'));
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2;
    emit(me.x + Math.cos(a) * r, 1, me.z + Math.sin(a) * r, 0xfde68a, 1, 0.5, 0.3);
  }
  NW.foes.slice().forEach(f => {
    const dx = f.x - me.x, dz = f.z - me.z, d = Math.hypot(dx, dz) || 1;
    if (d > r + 0.4 * f.def.s) return;
    if (!f.def.boss) f.stunT = 0.7;
    nwHit(f, 18 * (1 + 0.3 * nwCard('sweep')) * nwDamage(), { push: { x: dx / d * 14, z: dz / d * 14 } });
  });
  // 휘두르는 빛은 날아오는 독도 지워요
  for (let i = NW.shots.length - 1; i >= 0; i--) {
    if (Math.hypot(NW.shots[i].x - me.x, NW.shots[i].z - me.z) < r) { scene.remove(NW.shots[i].m); NW.shots.splice(i, 1); }
  }
  camShake(0.2, 0.15);
  Snd.tele();
  return true;
}

// ---------- 설치물 ----------
function nwBuildDef(id) { return NW_BUILDS.find(b => b.id === id); }
function nwBuildMesh(def) {
  const g = new T.Group();
  const add = (color, sx, sy, sz, y, glow) => nwMesh(NW_GEO.box, nwMat(color, glow), 0, y, 0, g).scale.set(sx, sy, sz);
  if (def.id === 'wall') {
    add(0x92400e, 2.2, 1.5, 2.2, 0.68);
    add(0xd97706, 2.35, 0.2, 2.35, 1.1);
  } else if (def.id === 'turret') {
    add(0x475569, 0.9, 0.9, 0.9, 0.4);
    const head = new T.Group();
    nwMesh(NW_GEO.box, nwMat(0x38bdf8, 0.4), 0, 0, 0, head).scale.set(0.7, 0.5, 0.7);
    nwMesh(NW_GEO.box, nwMat(0x0f172a), 0, 0, 0.65, head).scale.set(0.18, 0.18, 0.9);
    head.position.y = 1.15;
    g.add(head);
    g.userData.head = head;
  } else if (def.id === 'mine') {
    add(0x1c1917, 0.8, 0.2, 0.8, 0.1);
    add(0xef4444, 0.22, 0.18, 0.22, 0.28, 0.9);
  } else if (def.id === 'brazier') {
    add(0x44403c, 0.8, 0.7, 0.8, 0.32);
    g.userData.flame = nwMesh(NW_GEO.orb, nwMat(0xfb7185, 0.9), 0, 1.1, 0, g);
  } else add(0xe2e8f0, 4.2, 0.06, 4.2, 0.05, 0.3);
  return g;
}
function nwPlace(id) {
  const def = nwBuildDef(id || S.nw.build);
  if (!def || !NW.on) return false;
  if (NW.parts < def.cost) { SBX.toast('🔩 부품이 모자라요 (' + def.cost + ' 필요)'); Snd.deny(); return false; }
  if (NW.builds.length >= 14) { SBX.toast('설치물이 너무 많아요 (최대 14개)'); return false; }
  const reach = def.id === 'wall' ? 2.4 : 1.4;
  const x = me.x + Math.sin(me.face) * reach, z = me.z + Math.cos(me.face) * reach;
  const solid = def.id === 'wall';
  if (Math.abs(x) > AR - 2 || Math.abs(z) > AR - 2 || !isFree(x, z, solid ? 1 : 0.3) || Math.hypot(x - NW.lamp.x, z - NW.lamp.z) < 2.2) {
    SBX.toast('여기에는 설치할 수 없어요');
    return false;
  }
  const boost = 1 + 0.3 * nwCard('builder');
  const b = { def, x, z, m: nwBuildMesh(def), hp: def.hp * boost, max: def.hp * boost, life: def.life ? def.life * boost : 0, cd: 0.3, box: null };
  b.m.position.set(x, 0, z);
  scene.add(b.m);
  if (solid) {
    b.box = { x0: x - 1.1, x1: x + 1.1, z0: z - 1.1, z1: z + 1.1, nw: true };
    walls.push(b.box);
  }
  NW.builds.push(b);
  NW.parts -= def.cost;
  S.nw.stat.builds++;
  Snd.buy();
  return true;
}
function nwBuildRemove(b) {
  const i = NW.builds.indexOf(b);
  if (i < 0) return;
  NW.builds.splice(i, 1);
  scene.remove(b.m);
  if (b.box) {
    const w = walls.indexOf(b.box);
    if (w >= 0) walls.splice(w, 1);
  }
}
function nwBuildHurt(b, n) {
  b.hp -= n;
  emit(b.x, 1.2, b.z, 0xd97706, 4, 3, 0.35);
  if (b.hp > 0) {
    if (b.def.id === 'wall') b.m.scale.y = 0.45 + 0.55 * b.hp / b.max;
    return;
  }
  emit(b.x, 0.8, b.z, 0x92400e, 14, 5, 0.6);
  nwBuildRemove(b);
}
function nwBuildsUpdate(dt) {
  NW.foes.forEach(f => { f.snared = false; });
  for (let i = NW.builds.length - 1; i >= 0; i--) {
    const b = NW.builds[i];
    if (!b) continue;
    if (b.life) {
      b.life -= dt;
      if (b.life <= 0) { nwBuildRemove(b); continue; }
    }
    b.cd -= dt;
    if (b.def.id === 'turret') {
      const t = nwNearestFoe(b.x, b.z, 13);
      if (!t) continue;
      b.m.userData.head.rotation.y = Math.atan2(t.x - b.x, t.z - b.z);
      if (b.cd > 0) continue;
      b.cd = 0.6;
      nwTracer(b.x, b.z, t.x, t.z, 0x38bdf8);
      nwHit(t, 9 * (1 + 0.07 * nwTal('aim')), { noCrit: true });
    } else if (b.def.id === 'mine') {
      if (b.cd > 0 || !NW.foes.some(f => !f.def.ghost && Math.hypot(f.x - b.x, f.z - b.z) < 1.2 + 0.4 * f.def.s)) continue;
      nwBuildRemove(b);
      nwBlast(b.x, b.z, 4.2, 90 * (1 + 0.1 * nwCard('dmg')));
      camShake(0.3, 0.2);
      Snd.burn();
    } else if (b.def.id === 'brazier') {
      b.m.userData.flame.scale.setScalar(0.8 + Math.sin(NW.t * 9) * 0.15);
      if (Math.hypot(me.x - b.x, me.z - b.z) < 3.5) NW.hp = Math.min(NW.maxHp, NW.hp + 6 * dt);
    } else if (b.def.id === 'snare') {
      NW.foes.forEach(f => { if (!f.def.ghost && Math.hypot(f.x - b.x, f.z - b.z) < 2.4) f.snared = true; });
    }
  }
}

// ---------- 떨어진 물건: 부품 · 회복약 · 보급 상자 ----------
const NW_DROPS = { part: { c: 0x94a3b8, s: 1 }, heal: { c: 0xf43f5e, s: 1.5 }, crate: { c: 0xfacc15, s: 2.2 } };
function nwDrop(kind, x, z, v) {
  if (NW.drops.length >= 70) {
    const old = NW.drops.findIndex(d => d.kind === 'part');
    if (old >= 0) { NW.parts += NW.drops[old].v; scene.remove(NW.drops[old].m); NW.drops.splice(old, 1); }
  }
  const def = NW_DROPS[kind];
  const m = nwMesh(NW_GEO.drop, nwMat(def.c, 0.5), x, 0.6, z, scene);
  m.scale.setScalar(def.s);
  NW.drops.push({ kind, x, z, v, m, t: 40 });
}
function nwTake(d) {
  if (d.kind === 'part') {
    const gain = d.v * (1 + 0.25 * nwCard('scrap')) * (NW.night.part || 1);
    const whole = Math.floor(gain) + (Math.random() < gain % 1 ? 1 : 0);
    NW.parts += whole;
    S.nw.stat.parts += whole;
    Snd.tick();
  } else if (d.kind === 'heal') {
    NW.hp = Math.min(NW.maxHp, NW.hp + d.v);
    SBX.toast('❤️ 체력 +' + d.v, '#fda4af');
    Snd.coin();
  } else {
    const roll = Math.floor(Math.random() * 4);
    if (roll === 0) { NW.parts += 10; SBX.toast('📦 부품 +10', '#fde047'); }
    else if (roll === 1) { NW.hp = NW.maxHp; SBX.toast('📦 구급 상자! 체력 가득', '#fde047'); }
    else if (roll === 2) { NW.lamp.hp = Math.min(NW.lamp.max, NW.lamp.hp + NW.lamp.max * 0.25); SBX.toast('📦 등유! 등불 25% 수리', '#fde047'); }
    else { NW.focusT = 8; SBX.toast('📦 각성제! 8초 집중', '#fde047'); }
    Snd.power();
  }
}
function nwDropsUpdate(dt) {
  const pull = 3 * (1 + 0.7 * nwCard('magnet') + myPet('magnet'));
  for (let i = NW.drops.length - 1; i >= 0; i--) {
    const d = NW.drops[i];
    d.t -= dt;
    const dist = Math.hypot(me.x - d.x, me.z - d.z);
    if (dist < pull && d.kind !== 'crate') {
      const k = Math.min(1, 11 * dt / (dist || 1));
      d.x += (me.x - d.x) * k; d.z += (me.z - d.z) * k;
    }
    d.m.position.set(d.x, 0.6 + Math.sin(NW.t * 4 + i) * 0.15, d.z);
    d.m.rotation.y += dt * 2;
    const got = dist < 1.2;
    if (got) nwTake(d);
    if (got || d.t <= 0) { scene.remove(d.m); NW.drops.splice(i, 1); }
  }
}

/* ============================================================
   🏮 야간 경비 — 시작 · 밤 진행 · 카드 · 정산
   ============================================================ */
function nwWaveList(wave) {
  const site = NW.site, night = NW.night;
  const count = Math.min(48, Math.round((5 + wave * 1.8) * (night.count || 1)));
  const known = Math.min(site.foes.length, 1 + Math.floor(wave / 2));
  const list = [];
  for (let i = 0; i < count; i++) list.push(site.foes[i < 2 ? known - 1 : Math.floor(Math.random() * known)]);
  if (night.id === 'fog') for (let i = 0; i < 2 + Math.floor(wave / 4); i++) list.push('wisp');
  // 목표 밤에는 지정 보스, 무한 근무에서는 5밤마다 돌아가며 등장
  if (wave === site.waves) list.splice(Math.floor(list.length / 2), 0, site.boss);
  else if (wave > site.waves && wave % 5 === 0) list.push(['slasher', 'puppeteer', 'nightlord'][Math.floor(wave / 5) % 3]);
  return list;
}
function nwFog(night) {
  if (!NW.fogSave) NW.fogSave = { near: scene.fog.near, far: scene.fog.far };
  scene.fog.near = night.fog ? night.fog[0] : NW.fogSave.near;
  scene.fog.far = night.fog ? night.fog[1] : NW.fogSave.far;
  scene.background.setHex(night.id === 'blood' ? 0x3a0710 : curMap.fog);
  scene.fog.color.setHex(night.id === 'blood' ? 0x3a0710 : curMap.fog);
}
function nwStartWave() {
  if (!NW.on || NW.phase === 'wave') return false;
  NW.wave++;
  NW.phase = 'wave';
  NW.offer = null;
  NW.night = NW.wave === 1 || NW.wave === NW.site.waves ? NW_NIGHTS[0] : pick(NW_NIGHTS);
  NW.queue = nwWaveList(NW.wave);
  NW.spawnT = 1.2;
  NW.supplyT = rand(8, 14);
  nwFog(NW.night);
  SBX.banner('🌙 ' + NW.wave + '번째 밤<br><small style="font-size:14px">' + NW.night.e + ' ' + NW.night.n + ' — ' + NW.night.d + '</small>', 2600);
  Snd.warn();
  return true;
}
function nwOfferCards() {
  const pool = NW_CARDS.filter(c => nwCard(c.id) < c.max);
  const out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
  return out;
}
function nwPickCard(id) {
  if (!NW.on || !NW.offer || !NW.offer.includes(id)) return false;
  NW.cards[id] = nwCard(id) + 1;
  NW.offer = null;
  if (id === 'hp') { NW.maxHp += 25; NW.hp += 25; }
  if (id === 'wick') {
    NW.lamp.max = Math.round(NW.lamp.max * 1.2);
    NW.lamp.hp = Math.min(NW.lamp.max, NW.lamp.hp + NW.lamp.max * 0.3);
  }
  Snd.level();
  return true;
}
function nwRedraw() {
  if (!NW.offer || NW.redraw <= 0) return false;
  NW.redraw--;
  NW.offer = nwOfferCards();
  Snd.click();
  return true;
}
function nwWaveDone() {
  NW.phase = 'break';
  S.nw.stat.nights++;
  const gain = 2 + Math.floor(NW.wave / 2);
  NW.moon += gain;
  NW.parts += 3;
  NW.hp = Math.min(NW.maxHp, NW.hp + NW.maxHp * 0.4);
  NW.lamp.hp = Math.min(NW.lamp.max, NW.lamp.hp + NW.lamp.max * 0.07 * nwTal('mend'));
  S.nw.best[NW.site.id] = Math.max(S.nw.best[NW.site.id] | 0, NW.wave);
  nwFog(NW_NIGHTS[0]);
  NW.drops.forEach(d => { d.x = me.x + rand(-1, 1); d.z = me.z + rand(-1, 1); });
  if (NW.wave === NW.site.waves && !NW.cleared) nwClearSite();
  NW.offer = nwOfferCards();
  SBX.toast('🌅 아침이 왔어요! 🌙 +' + gain, '#fde047');
  Snd.win();
  persist();
  openPanel('nwcard');
}
function nwStarsNow() { return 1 + (NW.lamp.hp >= NW.lamp.max * 0.5 ? 1 : 0) + (NW.lowest >= 0.3 ? 1 : 0); }
function nwClearSite() {
  NW.cleared = true;
  S.nw.stat.clears++;
  const stars = nwStarsNow();
  const prev = S.nw.stars[NW.site.id] | 0;
  S.nw.stars[NW.site.id] = Math.max(prev, stars);
  const bonus = prev ? Math.round(NW.site.moon * 0.35) : NW.site.moon;
  NW.moon += bonus + Math.max(0, stars - prev) * 5;
  SBX.banner('🏆 ' + NW.site.n + ' 사수 성공! ' + '★'.repeat(stars) + '<br><small style="font-size:13px">계속 남으면 무한 근무가 이어져요</small>', 3200);
}
function nwStart(siteId) {
  const i = NW_SITES.findIndex(s => s.id === (siteId || S.nw.site));
  if (i < 0 || !nwSiteOpen(i)) { SBX.toast('🔒 앞 초소를 먼저 지켜 내세요'); return false; }
  if (state !== 'hub') { SBX.toast('마을(로비)에서 시작할 수 있어요'); return false; }
  if (typeof SBXNet !== 'undefined' && SBXNet.room) { SBX.toast('방에 있는 동안엔 야간 경비를 할 수 없어요'); return false; }
  const site = NW_SITES[i];
  S.nw.site = site.id;
  closePanel();
  if (TutState.on) tutStop();
  clearRound();
  mapIndex = Math.max(0, MAPS.findIndex(m => m.id === site.map));
  buildMap(MAPS[mapIndex]);
  curMode = MODES[0];
  gravity = 20;
  window.SBX_MP_HIDE = true;
  if (typeof SBXNet !== 'undefined') SBXNet.setState('play');
  players.length = 0;
  pool.forEach(p => { if (!p.isMe) { p.alive = false; p.mesh.visible = false; p.lb.visible = false; } });
  players.push(me);
  const maxHp = 100 + nwTal('vital') * 12;
  Object.assign(NW, {
    on: true, site, phase: 'ready', wave: 0, t: 0, hp: maxHp, maxHp, parts: 8 + nwTal('stock') * 4, kills: 0, moon: 0,
    queue: [], night: NW_NIGHTS[0], cards: {}, offer: null, redraw: nwTal('redraw'), cdFire: 0, cdFocus: 0, focusT: 0, cdSweep: 0,
    hurtT: 0, pulseT: 8, lowest: 1, cleared: false, boss: null, fogSave: null, angelUsed: false, hudAcc: 1
  });
  nwLampBuild();
  nwGridBuild();
  nwFlood(NW.grid.lamp, NW.lamp.x, NW.lamp.z);
  const q = nwOpenSpot(NW.lamp.x, NW.lamp.z + 5, 1);
  Object.assign(me, { x: q.x, z: q.z, y: 0, vy: 0, alive: true, role: 'sh', hero: false, speedT: 0, shieldT: 0, ghostT: 0, dashT: 0, ivx: 0, ivz: 0 });
  me.mesh.visible = true;
  me.mesh.rotation.set(0, 0, 0);
  me.shieldMesh.visible = false;
  applyLook(me);
  state = 'watch';
  stTime = 0;
  S.nw.stat.runs++;
  nwHudShow(true);
  SBX.banner('🏮 ' + site.n + ' · ' + site.waves + '밤을 버티세요<br><small style="font-size:13px">사격은 자동 · 🎯 집중 · 🏮 휘두르기 · 🛠️ 설치</small>', 3200);
  persist();
  return true;
}
function nwCleanup() {
  NW.foes.slice().forEach(nwFoeRemove);
  NW.foes.length = 0;
  NW.builds.slice().forEach(nwBuildRemove);
  ['drops', 'shots', 'rings'].forEach(k => { NW[k].forEach(o => scene.remove(o.m)); NW[k].length = 0; });
  if (NW.lamp) {
    scene.remove(NW.lamp.m);
    NW.lamp.m.children.forEach(c => { if (c.isSprite) { c.material.map.dispose(); c.material.dispose(); } });
    NW.lamp = null;
  }
  if (NW.fogSave) { nwFog(NW_NIGHTS[0]); NW.fogSave = null; }
  NW.queue = [];
  NW.offer = null;
  NW.boss = null;
  NW.on = false;
  NW.phase = 'off';
  nwHudShow(false);
}
function nwFinish(why) {
  if (!NW.on) return null;
  const site = NW.site;
  const survived = NW.phase === 'wave' ? NW.wave - 1 : NW.wave;
  const moon = Math.round(NW.moon * (1 + 0.1 * nwTal('luck')));
  const coins = survived * 12 + Math.floor(NW.kills * 0.8) + (NW.cleared ? 60 : 0);
  S.nw.moon += moon;
  S.nw.stat.earned += moon;
  S.coins += coins;
  S.xp += survived * 8 + (NW.cleared ? 40 : 0);
  if (coins) SBX.award(coins);
  if (survived) seasonAdd(survived * 4);
  S.nw.log.unshift({ s: site.n, w: survived, k: NW.kills, m: moon, ok: NW.cleared, t: today() });
  if (S.nw.log.length > 8) S.nw.log.length = 8;
  const res = { why, site, survived, moon, coins, kills: NW.kills, cleared: NW.cleared, cards: Object.assign({}, NW.cards) };
  nwCleanup();
  NW.result = res;
  checkAchievements();
  refreshTitles();
  persist();
  enterHub();
  refreshCoinUi();
  openPanel('nwend');
  if (res.cleared) Snd.win(); else Snd.lose();
  return res;
}
function nwUpdate(dt) {
  if (!NW.on || state !== 'watch') return;
  NW.t += dt;
  ['cdFire', 'cdFocus', 'focusT', 'cdSweep', 'hurtT'].forEach(k => { if (NW[k] > 0) NW[k] -= dt; });
  NW.grid.meT -= dt;
  if (NW.grid.meT <= 0) {
    NW.grid.meT = 0.4;
    nwFlood(NW.grid.me, me.x, me.z);
  }
  if (S.nw.auto && NW.cdFire <= 0) nwFire();
  if (NW.phase === 'wave') {
    NW.spawnT -= dt;
    if (NW.spawnT <= 0 && NW.queue.length && NW.foes.length < 28) {
      nwSpawn(NW.queue.shift());
      NW.spawnT = Math.max(0.35, 1.5 - NW.wave * 0.08) / (NW.night.count || 1);
    }
    NW.supplyT -= dt;
    if (NW.supplyT <= 0) {
      NW.supplyT = rand(18, 28) * (NW.night.supply || 1);
      const q = randPos(5);
      nwDrop('crate', q.x, q.z, 1);
      addFeed('📦 보급 상자가 떨어졌어요');
    }
    if (NW.night.drain) nwHurtLamp(NW.night.drain * dt);
  }
  if (!NW.on) return;
  for (let i = 0; i < NW.foes.length && NW.on; i++) if (!NW.foes[i].dead) nwFoeUpdate(NW.foes[i], dt);
  if (!NW.on) return;
  NW.foes = NW.foes.filter(f => !f.dead);
  nwBuildsUpdate(dt);
  nwShotsUpdate(dt);
  if (!NW.on) return;
  nwDropsUpdate(dt);
  if (nwCard('pulse')) {
    NW.pulseT -= dt;
    if (NW.pulseT <= 0) { NW.pulseT = 8; nwBlast(NW.lamp.x, NW.lamp.z, 7, 22 * nwCard('pulse'), 0xfef08a); }
  }
  zones.forEach(z => {
    if (me.y < 0.4 && ((z.t === 'lava' && inZone(z, me.x, me.z, 0)) || (z.t === 'laser' && laserHit(z, me.x, me.z, 0.3)))) nwHurtMe(9);
  });
  if (!NW.on) return;
  const f = NW.lamp.hp / NW.lamp.max;
  NW.lamp.flame.scale.setScalar(0.5 + f * 0.8 + Math.sin(NW.t * 8) * 0.05);
  NW.lamp.light.intensity = 0.4 + f * 1.2;
  if (NW.phase === 'wave' && !NW.queue.length && !NW.foes.some(x => !x.dead)) nwWaveDone();
}

/* ============================================================
   🏮 야간 경비 — 경기 화면 (체력 · 버튼 · 미니맵 · 루프 연결)
   ============================================================ */
const NwUI = { box: null, hp: null, lamp: null, info: null, boss: null, build: null, go: null, quit: null };
function nwMeter(color) {
  const wrap = el('div', { style: 'position:relative;height:17px;width:100%;background:#000a;border-radius:7px;overflow:hidden;border:1px solid #ffffff44' });
  const fill = el('div', { style: 'height:100%;width:100%;background:' + color });
  const text = el('div', { style: 'position:absolute;inset:0;text-align:center;font-size:11px;line-height:15px;font-weight:900;text-shadow:0 1px 2px #000' });
  wrap.append(fill, text);
  return { wrap, fill, text, last: '' };
}
function nwMeterSet(m, ratio, text) {
  const sig = Math.round(ratio * 200) + text;
  if (m.last === sig) return;
  m.last = sig;
  m.fill.style.width = Math.max(0, Math.min(1, ratio)) * 100 + '%';
  m.text.textContent = text;
}
function nwBuildHud() {
  const hud = document.getElementById('hud');
  if (!hud || NwUI.box) return;
  NwUI.box = el('div', { id: 'nwHud', style: 'display:none' });
  const bars = el('div', { style: 'position:absolute;left:10px;top:82px;width:min(200px,42vw);display:flex;flex-direction:column;gap:4px;z-index:6;pointer-events:none' });
  NwUI.hp = nwMeter('#dc2626');
  NwUI.lamp = nwMeter('#d97706');
  NwUI.boss = nwMeter('#7e22ce');
  NwUI.info = el('div', { style: 'font-size:12px;font-weight:800;background:#0f172acc;border-radius:8px;padding:4px 7px;line-height:1.5' });
  bars.append(NwUI.hp.wrap, NwUI.lamp.wrap, NwUI.boss.wrap, NwUI.info);
  const mid = el('div', { style: 'position:absolute;left:50%;top:56%;transform:translateX(-50%);z-index:7;display:flex;flex-direction:column;align-items:center;gap:6px' });
  NwUI.go = el('button', { className: 'btn g', style: 'display:none;min-height:50px;font-size:16px;white-space:nowrap' });
  mid.append(NwUI.go);
  const side = el('div', { style: 'position:absolute;right:136px;top:8px;z-index:7;display:flex;flex-direction:column;gap:6px;align-items:flex-end' });
  NwUI.build = el('button', { className: 'btn', style: 'min-height:44px;font-size:13px;background:#334155;white-space:nowrap' });
  NwUI.quit = el('button', { className: 'btn r', style: 'min-height:40px;font-size:13px;white-space:nowrap' }, '🚪 철수');
  side.append(NwUI.build, NwUI.quit);
  NwUI.box.append(bars, mid, side);
  hud.appendChild(NwUI.box);
  const press = (b, fn) => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
  press(NwUI.build, nwCycleBuild);
  press(NwUI.go, () => { if (NW.offer) openPanel('nwcard'); else nwStartWave(); });
  NwUI.quit.onclick = () => openPanel('nwquit');
}
function nwHudShow(on) {
  nwBuildHud();
  if (!NwUI.box) return;
  NwUI.box.style.display = on ? 'block' : 'none';
  const narrow = innerWidth < 560;
  // 좁은 화면: 오른쪽 위 메뉴 버튼과 겹치지 않게 아래로 내려요
  const side = NwUI.build.parentNode;
  side.style.right = narrow ? '8px' : '136px';
  side.style.top = narrow ? (S.set.minimap ? '306px' : '120px') : '8px';
  UI.status.style.visibility = UI.lvl.style.visibility = UI.emoteBtn.style.visibility = on ? 'hidden' : '';
  UI.role.style.maxWidth = on && narrow ? '36vw' : '58vw';
  UI.role.style.overflow = 'hidden';
  UI.role.style.whiteSpace = on && narrow ? 'nowrap' : '';
  if (!on) return;
  const labels = [S.nw.auto ? '🎯<br>집중' : '🔫<br>발사', '🏮<br>휘두르기', '🛠️<br>설치'];
  labels.forEach((t, i) => { const b = document.getElementById('btnA' + (i + 1)); if (b) b.innerHTML = t; });
  UI.role.textContent = '🏮 야간 경비 · ' + NW.site.n;
  UI.role.style.background = '#312e81d9';
}
function nwCycleBuild() {
  const i = NW_BUILDS.findIndex(b => b.id === S.nw.build);
  S.nw.build = NW_BUILDS[(i + 1) % NW_BUILDS.length].id;
  const b = nwBuildDef(S.nw.build);
  SBX.toast(b.e + ' ' + b.n + ' (🔩 ' + b.cost + ') — ' + b.d);
  NW.hudAcc = 1;
  Snd.click();
}
function nwHudRefresh() {
  if (!NW.on || !NwUI.box) return;
  const set = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  nwMeterSet(NwUI.hp, NW.hp / NW.maxHp, '❤️ ' + Math.ceil(NW.hp) + ' / ' + NW.maxHp);
  nwMeterSet(NwUI.lamp, NW.lamp.hp / NW.lamp.max, '🏮 ' + Math.ceil(NW.lamp.hp) + ' / ' + NW.lamp.max);
  const boss = NW.boss && !NW.boss.dead ? NW.boss : null;
  NwUI.boss.wrap.style.display = boss ? 'block' : 'none';
  if (boss) nwMeterSet(NwUI.boss, boss.hp / boss.max, boss.def.e + ' ' + boss.def.n);
  const w = nwWeapon();
  const cd = n => n > 0 ? Math.ceil(n) + 's' : '준비';
  set(NwUI.info, w.e + ' ' + w.n + ' · 🔩 ' + NW.parts + ' · 🎯 ' + cd(NW.cdFocus) + ' · 🏮 ' + cd(NW.cdSweep));
  const b = nwBuildDef(S.nw.build);
  set(NwUI.build, '🔄 ' + b.e + ' ' + b.n + ' 🔩' + b.cost);
  NwUI.go.style.display = NW.phase === 'wave' || UI.cur ? 'none' : 'block';
  set(NwUI.go, NW.offer ? '🃏 강화 카드 고르기' : '🌙 ' + (NW.wave + 1) + '번째 밤 시작');
}
function nwHeader() {
  UI.time.textContent = NW.wave ? '🌙 ' + NW.wave + (NW.wave > NW.site.waves ? ' ∞' : '/' + NW.site.waves) : '🏮 준비';
  const left = NW.queue.length + NW.foes.length;
  UI.alive.textContent = NW.phase === 'wave' ? '남은 그림자 ' + left : '정비 시간 · 쓰러뜨린 수 ' + NW.kills;
}
const _updateMeBase5 = updateMe;
updateMe = function (dt) {
  if (state !== 'watch' || !NW.on) { _updateMeBase5(dt); return; }
  const a1 = SBX.eat('a1'), a2 = SBX.eat('a2'), a3 = SBX.eat('a3');
  nwHeader();
  if (UI.cur) { me.spd = 0; return; }
  const ground = me.tSpd || 1;
  me.tSpd = ground * (1 + 0.08 * nwCard('speed')) * (NW.night.me || 1);
  _updateMeBase5(dt);
  me.tSpd = ground;
  if (a1) { if (!S.nw.auto && NW.cdFire <= 0) nwFire(); else nwFocus(); }
  if (a2) nwSweep();
  if (a3) nwPlace();
  nwUpdate(dt);
  if (!NW.on) return;
  NW.hudAcc += dt;
  if (NW.hudAcc >= 0.12) { NW.hudAcc = 0; nwHudRefresh(); }
};
const _clearRoundBase5 = clearRound;
clearRound = function () {
  if (NW.on) nwCleanup();
  _clearRoundBase5();
};
const _drawMinimapBase5 = drawMinimap;
drawMinimap = function () {
  _drawMinimapBase5();
  if (!NW.on) return;
  const g = UI.mini.getContext('2d'), k = UI.mini.width / (AR * 2);
  const dot = (o, color, s) => { g.fillStyle = color; g.fillRect((o.x + AR) * k - s / 2, (o.z + AR) * k - s / 2, s, s); };
  dot(NW.lamp, '#fbbf24', 8);
  NW.builds.forEach(b => dot(b, '#38bdf8', 3));
  NW.drops.forEach(d => { if (d.kind !== 'part') dot(d, d.kind === 'heal' ? '#fb7185' : '#fde047', 5); });
  NW.foes.forEach(f => dot(f, f.def.boss ? '#e879f9' : '#ef4444', f.def.boss ? 7 : 3.5));
};
addEventListener('keydown', e => {
  if (!NW.on || UI.cur) return;
  if (e.code === 'KeyC') nwCycleBuild();
  else if (e.code === 'Enter' && NW.phase !== 'wave') { if (NW.offer) openPanel('nwcard'); else nwStartWave(); }
});

/* ============================================================
   🏮 야간 경비 — 패널: 초소 · 무기고 · 특기 · 도감 · 카드 · 결과
   ============================================================ */
let nwTab = 'site';
const NW_TABS = [['site', '🗺️ 초소'], ['arm', '🔫 무기고'], ['tal', '🧬 특기'], ['dex', '👁️ 도감'], ['rec', '📒 기록']];
function nwBox(inner, extra) { return '<div style="margin:7px 0;padding:8px 10px;border-radius:10px;background:#1e293b;' + (extra || '') + '">' + inner + '</div>'; }
function nwRow(left, right) { return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="flex:1;min-width:0">' + left + '</div>' + right + '</div>'; }
function nwBtn(cls, attr, text, off) { return '<button class="btn ' + cls + '" ' + attr + ' style="padding:10px 12px;font-size:13px;min-width:66px" ' + (off ? 'disabled' : '') + '>' + text + '</button>'; }
function nwSitesHtml() {
  let h = '<div style="font-size:13px;margin-bottom:4px">모은 별 <b style="color:#fde047">' + nwStarTotal() + ' / ' + NW_SITES.length * 3 + '</b> · ★ 사수 · ★ 등불 50% 이상 · ★ 체력이 30% 아래로 안 떨어짐</div>';
  NW_SITES.forEach((s, i) => {
    const open = nwSiteOpen(i), map = MAPS.find(m => m.id === s.map);
    const info = '<b>' + (i + 1) + '. ' + s.n + '</b> ' + starText(S.nw.stars[s.id] | 0) +
      '<div style="font-size:12px;opacity:.8">' + (map ? map.n : '') + ' · ' + s.waves + '밤 · 최고 ' + (S.nw.best[s.id] | 0) + '밤 · 첫 사수 🌙 ' + s.moon + '</div>' +
      (open ? '<div style="font-size:12px">' + s.foes.map(k => NW_FOES[k].e).join(' ') + ' · 보스 ' + NW_FOES[s.boss].e + ' ' + NW_FOES[s.boss].n + '</div>' : '');
    h += nwBox(nwRow(info, nwBtn('g', 'data-nws="' + s.id + '"', open ? '출근' : '🔒', !open)), 'opacity:' + (open ? 1 : 0.5));
  });
  h += '<div style="font-size:12px;opacity:.75;line-height:1.6">사격은 자동이에요. E 집중 · F 휘두르기 · Q 설치 · C 설치물 바꾸기 · Enter 다음 밤</div>';
  return h + nwRow('<span style="font-size:13px">🤖 자동 사격 (끄면 E 가 수동 발사, 쏠 수 없을 때는 집중)</span>', nwBtn(S.nw.auto ? 'g' : '', 'data-nwauto="1"', S.nw.auto ? '켜짐' : '꺼짐'));
}
function nwBuyWeapon(id) {
  const w = NW_WEAPONS.find(x => x.id === id);
  if (!w) return false;
  if (!S.nw.weps[id]) {
    if (S.nw.moon < w.cost) { SBX.toast('🌙 월석이 모자라요'); Snd.deny(); return false; }
    S.nw.moon -= w.cost;
    S.nw.weps[id] = 1;
    Snd.buy();
    SBX.toast(w.e + ' ' + w.n + ' 구입!', '#fde047');
  }
  S.nw.wep = id;
  checkAchievements();
  persist();
  return true;
}
function nwArmoryHtml() {
  return NW_WEAPONS.map(w => {
    const own = !!S.nw.weps[w.id], eq = S.nw.wep === w.id;
    const dps = Math.round(w.dmg / w.rate);
    const info = '<b>' + w.e + ' ' + w.n + '</b><div style="font-size:12px;opacity:.8">' + w.d + '</div><div style="font-size:12px;color:#7dd3fc">피해 ' + w.dmg + ' · 초당 ' + dps + ' · 사거리 ' + w.range + '</div>';
    return nwBox(nwRow(info, nwBtn(eq ? 'g' : own ? '' : 'o', 'data-nww="' + w.id + '"', eq ? '장착 중' : own ? '장착' : '🌙 ' + w.cost, eq || (!own && S.nw.moon < w.cost))));
  }).join('') + '<b style="font-size:13px">🛠️ 설치물 (경기에서 부품으로 지어요)</b>' +
    NW_BUILDS.map(b => '<div style="font-size:12px;margin:3px 0">' + b.e + ' <b>' + b.n + '</b> 🔩 ' + b.cost + ' · ' + b.d + '</div>').join('');
}
function nwLearn(id) {
  const t = NW_TALENTS.find(x => x.id === id);
  if (!t || nwTal(id) >= t.max) return false;
  const cost = nwTalCost(t);
  if (S.nw.moon < cost) { SBX.toast('🌙 월석이 모자라요'); Snd.deny(); return false; }
  S.nw.moon -= cost;
  S.nw.tal[id] = nwTal(id) + 1;
  Snd.level();
  checkAchievements();
  persist();
  return true;
}
function nwTalentHtml() {
  return NW_TALENTS.map(t => {
    const lv = nwTal(t.id), full = lv >= t.max;
    const info = '<b>' + t.e + ' ' + t.n + '</b> <small>Lv.' + lv + '/' + t.max + '</small><div style="font-size:12px;opacity:.8">' + t.d(lv) + (full ? '' : ' → ' + t.d(lv + 1)) + '</div>' + bar(lv / t.max * 100, '#818cf8');
    return nwBox(nwRow(info, nwBtn('o', 'data-nwt="' + t.id + '"', full ? '최대' : '🌙 ' + nwTalCost(t), full || S.nw.moon < nwTalCost(t))));
  }).join('');
}
function nwDexHtml() {
  const keys = Object.keys(NW_FOES);
  const found = keys.filter(k => S.nw.seen[k]).length;
  return '<div style="font-size:13px">만난 그림자 ' + found + ' / ' + keys.length + '</div>' + keys.map(k => {
    const f = NW_FOES[k], n = S.nw.seen[k] | 0;
    if (!n) return nwBox('<b>❔ ???</b><div style="font-size:12px;opacity:.6">아직 만난 적이 없어요</div>');
    return nwBox('<b>' + f.e + ' ' + f.n + '</b> <small>본 기록 ' + n + '</small><div style="font-size:12px;opacity:.85">' + f.d + '</div><div style="font-size:12px;color:#7dd3fc">체력 ' + f.hp + ' · 속도 ' + f.spd + ' · 공격 ' + f.dmg + '</div>');
  }).join('') + '<b style="font-size:13px">🌌 밤의 종류</b>' + NW_NIGHTS.map(n => '<div style="font-size:12px;margin:3px 0">' + n.e + ' <b>' + n.n + '</b> · ' + n.d + '</div>').join('');
}
function nwRecordHtml() {
  const s = S.nw.stat;
  const rows = [['출근', s.runs], ['버틴 밤', s.nights], ['쓰러뜨린 그림자', s.kills], ['보스 처치', s.bosses], ['초소 사수', s.clears], ['세운 설치물', s.builds], ['주운 부품', s.parts], ['번 월석', s.earned]];
  let h = '<table style="width:100%;font-size:13px">' + rows.map(r => '<tr><td style="opacity:.75">' + r[0] + '</td><td style="text-align:right"><b>' + r[1] + '</b></td></tr>').join('') + '</table><hr style="opacity:.2">';
  if (!S.nw.log.length) return h + '<p style="font-size:13px;opacity:.7">아직 근무 기록이 없어요.</p>';
  return h + S.nw.log.map(l => '<div style="font-size:12px;margin:3px 0">' + (l.ok ? '🏆' : '🌘') + ' ' + escapeHtml(l.s) + ' · ' + (l.w | 0) + '밤 · 처치 ' + (l.k | 0) + ' · 🌙 +' + (l.m | 0) + ' <small style="opacity:.6">' + escapeHtml(l.t) + '</small></div>').join('');
}
function renderNight() {
  if (NW.on) {
    UI.panelBox.innerHTML = panelHead('🏮 야간 경비') + '<p style="font-size:14px">근무 중이에요. 지금까지 고른 카드</p>' + nwCardList(NW.cards);
    bindClose();
    return;
  }
  let h = panelHead('🏮 야간 경비 <small style="opacity:.8">🌙 ' + S.nw.moon + '</small>');
  h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px">' + NW_TABS.map(t => nwBtn(nwTab === t[0] ? 'g' : '', 'data-nwtab="' + t[0] + '"', t[1])).join('') + '</div>';
  h += ({ site: nwSitesHtml, arm: nwArmoryHtml, tal: nwTalentHtml, dex: nwDexHtml, rec: nwRecordHtml }[nwTab] || nwSitesHtml)();
  UI.panelBox.innerHTML = h;
  bindClose();
  const q = (sel, fn) => UI.panelBox.querySelectorAll(sel).forEach(b => b.onclick = () => fn(b.dataset));
  q('[data-nwtab]', d => { nwTab = d.nwtab; Snd.click(); renderNight(); });
  q('[data-nws]', d => nwStart(d.nws));
  q('[data-nww]', d => { nwBuyWeapon(d.nww); renderNight(); });
  q('[data-nwt]', d => { nwLearn(d.nwt); renderNight(); });
  q('[data-nwauto]', () => { S.nw.auto = S.nw.auto ? 0 : 1; persist(); renderNight(); });
}
function nwCardList(cards) {
  const ids = Object.keys(cards);
  if (!ids.length) return '<p style="font-size:12px;opacity:.7">고른 카드가 없어요</p>';
  return '<div style="display:flex;flex-wrap:wrap;gap:5px">' + ids.map(id => {
    const c = NW_CARDS.find(x => x.id === id);
    return '<span style="font-size:12px;background:#1e293b;border-radius:8px;padding:4px 7px">' + c.e + ' ' + c.n + ' ×' + cards[id] + '</span>';
  }).join('') + '</div>';
}
function renderNightCards() {
  if (!NW.on || !NW.offer) { closePanel(); return; }
  let h = panelHead('🃏 강화 카드 <small style="opacity:.8">' + NW.wave + '번째 밤 완료</small>');
  h += '<div style="font-size:13px;margin-bottom:4px">❤️ ' + Math.ceil(NW.hp) + '/' + NW.maxHp + ' · 🏮 ' + Math.ceil(NW.lamp.hp) + '/' + NW.lamp.max + ' · 🔩 ' + NW.parts + ' · 모은 🌙 ' + NW.moon + '</div>';
  NW.offer.forEach(id => {
    const c = NW_CARDS.find(x => x.id === id);
    h += '<button class="btn" data-nwc="' + id + '" style="display:block;width:100%;text-align:left;margin:7px 0;padding:12px;background:#312e81">' + c.e + ' ' + c.n + ' <small style="opacity:.7">Lv.' + nwCard(id) + ' → ' + (nwCard(id) + 1) + '</small><div style="font-size:12px;font-weight:600">' + c.d + '</div></button>';
  });
  const repair = NW.parts >= 6 && NW.lamp.hp < NW.lamp.max;
  h += '<div style="display:flex;gap:6px;flex-wrap:wrap">' + nwBtn('o', 'id="nwRe"', '🔁 다시 뽑기 ' + NW.redraw, NW.redraw <= 0) +
    nwBtn('', 'id="nwFix"', '🪛 등불 수리 (🔩 6 → 20%)', !repair) + nwBtn('r', 'id="nwHome"', '🏠 보상 받고 퇴근') + '</div>';
  h += '<hr style="opacity:.2">' + nwCardList(NW.cards);
  UI.panelBox.innerHTML = h;
  bindClose();
  UI.panelBox.querySelectorAll('[data-nwc]').forEach(b => b.onclick = () => { if (nwPickCard(b.dataset.nwc)) { closePanel(); nwHudRefresh(); } });
  $('nwRe').onclick = () => { nwRedraw(); renderNightCards(); };
  $('nwFix').onclick = () => { nwRepair(); renderNightCards(); };
  $('nwHome').onclick = () => { closePanel(); nwFinish('home'); };
}
function nwRepair() {
  if (!NW.on || NW.phase === 'wave' || NW.parts < 6 || NW.lamp.hp >= NW.lamp.max) return false;
  NW.parts -= 6;
  NW.lamp.hp = Math.min(NW.lamp.max, NW.lamp.hp + NW.lamp.max * 0.2);
  Snd.buy();
  return true;
}
function renderNightQuit() {
  if (!NW.on) { closePanel(); return; }
  UI.panelBox.innerHTML = panelHead('🚪 철수할까요?') + '<p style="font-size:14px">지금까지 버틴 밤의 보상과 월석은 받아요. 창이 열려 있는 동안은 멈춰 있어요.</p><button class="btn r" id="nwYes" style="width:100%">철수하기</button>';
  bindClose();
  $('nwYes').onclick = () => { closePanel(); nwFinish('home'); };
}
function renderNightEnd() {
  const r = NW.result;
  if (!r) { renderNight(); return; }
  const title = r.why === 'lamp' ? '🏮 등불이 꺼졌어요' : r.why === 'down' ? '💫 경비원이 쓰러졌어요' : r.cleared ? '🏆 근무 성공!' : '🏠 퇴근';
  let h = panelHead(title);
  h += '<div style="font-size:14px;line-height:1.8">' + r.site.n + ' · <b>' + r.survived + '</b>밤 버팀 · 그림자 <b>' + r.kills + '</b>마리<br>보상: 🌙 월석 <b>+' + r.moon + '</b> · 🪙 <b>+' + r.coins + '</b>' + (r.cleared ? '<br>' + starText(S.nw.stars[r.site.id] | 0) : '') + '</div>';
  h += '<hr style="opacity:.2">' + nwCardList(r.cards);
  h += '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">' + nwBtn('g', 'id="nwAgain"', '🔁 다시 근무') + nwBtn('', 'id="nwDesk"', '🏮 경비실로') + '</div>';
  UI.panelBox.innerHTML = h;
  bindClose();
  $('nwAgain').onclick = () => nwStart(r.site.id);
  $('nwDesk').onclick = () => openPanel('night');
}
MENU_ITEMS.push(['night', '🏮', '야간 경비']);
PANEL_EXT.night = renderNight;
PANEL_EXT.nwcard = renderNightCards;
PANEL_EXT.nwquit = renderNightQuit;
PANEL_EXT.nwend = renderNightEnd;
const _renderMenuBase5 = renderMenu;
renderMenu = function () {
  _renderMenuBase5();
  const ready = NW_TALENTS.some(t => nwTal(t.id) < t.max && S.nw.moon >= nwTalCost(t)) || NW_WEAPONS.some(w => !S.nw.weps[w.id] && S.nw.moon >= w.cost);
  const b = UI.panelBox.querySelector('[data-m="night"]');
  if (ready && b) b.insertAdjacentHTML('beforeend', ' <span style="color:#818cf8">●</span>');
};

// ---------- 로비 발판 · 업적 · 칭호 · 소식 ----------
HUB_PADS.push({ id: 'night', x: 0, z: 19, r: 2.6, color: 0x6366f1, label: '🏮 야간 경비' });
const _onPadBase = onPad;
onPad = function (id) {
  if (id !== 'night') { _onPadBase(id); return; }
  Snd.click();
  openPanel('night');
};
ACHIEVEMENTS.push(
  { id: 'a_nw_first', t: '첫 야간 근무 (1밤 버티기)', test: s => s.nw.stat.nights >= 1, r: 50 },
  { id: 'a_nw_n50', t: '50밤 버티기', test: s => s.nw.stat.nights >= 50, r: 500 },
  { id: 'a_nw_k100', t: '그림자 100마리', test: s => s.nw.stat.kills >= 100, r: 150 },
  { id: 'a_nw_k1000', t: '그림자 1,000마리', test: s => s.nw.stat.kills >= 1000, r: 900 },
  { id: 'a_nw_boss', t: '첫 밤의 보스 처치', test: s => s.nw.stat.bosses >= 1, r: 150 },
  { id: 'a_nw_lord', t: '밤의 군주를 쓰러뜨리기', test: s => (s.nw.seen.nightlord | 0) >= 2, r: 600 },
  { id: 'a_nw_build', t: '설치물 60개', test: s => s.nw.stat.builds >= 60, r: 250 },
  { id: 'a_nw_arm', t: '야간 무기 모두 모으기', test: s => NW_WEAPONS.every(w => s.nw.weps[w.id]), r: 800 },
  { id: 'a_nw_all', t: '모든 초소 사수', test: s => NW_SITES.every(x => s.nw.stars[x.id]), r: 900 },
  { id: 'a_nw_star', t: '모든 초소 별 3개', test: s => NW_SITES.every(x => s.nw.stars[x.id] >= 3), r: 2000 },
  { id: 'a_nw_endless', t: '한 초소에서 20밤 버티기', test: s => Object.values(s.nw.best).some(n => n >= 20), r: 1200 }
);
TITLES.push(
  { n: '야경꾼', cond: '30밤 버티기', test: s => s.nw.stat.nights >= 30 },
  { n: '등불지기', cond: '야간 초소 별 12개', test: s => Object.values(s.nw.stars).reduce((a, n) => a + n, 0) >= 12 },
  { n: '그림자 사냥꾼', cond: '보스 10번 처치', test: s => s.nw.stat.bosses >= 10 }
);
TIPS.gen.push(
  '🏮 로비 남쪽 남색 발판에서 야간 경비에 출근할 수 있어요.',
  '🧱 야간 경비에서는 바리케이드로 길목을 막고 포탑을 세워 보세요.'
);
NEWS.unshift({ v: '3.2', d: '야간 경비', t: '🏮 혼자 하는 생존 방어전, 야간 경비',
  body: '밤마다 몰려오는 그림자에게서 마을 등불을 지켜요. 초소 6곳, 그림자 8종과 보스 3종, 무기 6종, 설치물 5종, 강화 카드 18장, 월석으로 배우는 특기가 있어요.' });

/* ============================================================
   🕶️ 잠입 수사 — 혼자 하는 숨바꼭질 잠입 모드 (저장 · 지도 · 길찾기)
   경비의 시선을 피해 괴도가 숨긴 마을 물건을 되찾아 탈출해요. 데이터는 mm2-data.js
   ============================================================ */
function ssDefaults() {
  return {
    stars: {}, fast: {}, best: {}, tal: {}, spent: 0, bag: ['coin'], sets: {}, seen: {}, last: 'bakery',
    day: { done: '', streak: 0 }, log: [], zoom: 1,
    stat: { runs: 0, clears: 0, caught: 0, ghost: 0, gems: 0, gadgets: 0, daily: 0, hides: 0 }
  };
}
function ssNormalize(raw) {
  const d = ssDefaults();
  if (!raw || typeof raw !== 'object') return d;
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v)) ? Object.assign({}, v) : {};
  const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(+v) ? Math.floor(+v) : lo));
  ['stars', 'fast', 'best', 'tal', 'sets', 'seen'].forEach(k => { d[k] = obj(raw[k]); });
  SS_MISSIONS.forEach(m => {
    if (m.id in d.stars) d.stars[m.id] = num(d.stars[m.id], 0, 7);
    if (m.id in d.best && !(+d.best[m.id] > 0)) delete d.best[m.id];
  });
  SS_SKILLS.forEach(s => { if (s.id in d.tal) d.tal[s.id] = num(d.tal[s.id], 0, s.max); });
  d.spent = num(raw.spent, 0, 999);
  if (Array.isArray(raw.bag)) {
    const bag = raw.bag.filter((id, i) => SS_GADGETS.some(g => g.id === id) && raw.bag.indexOf(id) === i);
    if (bag.length) d.bag = bag.slice(0, 2);
  }
  if (SS_MISSIONS.some(m => m.id === raw.last)) d.last = raw.last;
  const day = obj(raw.day);
  d.day = { done: typeof day.done === 'string' ? day.done : '', streak: num(day.streak, 0, 9999) };
  if (Array.isArray(raw.log)) d.log = raw.log.filter(l => l && typeof l === 'object').slice(0, 10);
  d.zoom = [0.8, 1, 1.3].includes(raw.zoom) ? raw.zoom : 1;
  Object.keys(d.stat).forEach(k => { d.stat[k] = num(obj(raw.stat)[k], 0, 1e9); });
  return d;
}
Object.assign(S, { ss: ssDefaults() });
const _mergeSaveBase6 = mergeSave;
mergeSave = function (save) {
  _mergeSaveBase6(save);
  S.ss = ssNormalize(save && save.ss);
};

function ssBitCount(n) { return (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1); }
function ssStarTotal(save) {
  const s = (save || S).ss;
  return SS_MISSIONS.reduce((a, m) => a + ssBitCount(s.stars[m.id] | 0), 0);
}
function ssBadges() { return Math.max(0, ssStarTotal() - S.ss.spent); }
function ssTal(id) {
  const t = SS_SKILLS.find(x => x.id === id);
  return t ? Math.min(t.max, S.ss.tal[id] | 0) : 0;
}
function ssTalCost(t) { return t.cost + ssTal(t.id); }
function ssLearn(id) {
  const t = SS_SKILLS.find(x => x.id === id);
  if (!t || ssTal(id) >= t.max || ssBadges() < ssTalCost(t)) { Snd.deny(); return false; }
  S.ss.spent += ssTalCost(t);
  S.ss.tal[id] = ssTal(id) + 1;
  Snd.level();
  checkAchievements();
  persist();
  return true;
}
function ssGadget(id) { return SS_GADGETS.find(g => g.id === id); }
function ssGadgetOpen(g) { return ssStarTotal() >= g.need; }
function ssBagToggle(id) {
  const g = ssGadget(id);
  if (!g || !ssGadgetOpen(g)) { Snd.deny(); return false; }
  const bag = S.ss.bag;
  const i = bag.indexOf(id);
  if (i >= 0) { if (bag.length > 1) bag.splice(i, 1); }
  else { bag.push(id); if (bag.length > 2) bag.shift(); }
  Snd.click();
  persist();
  return true;
}
function ssMissionOpen(i) { return i === 0 || (S.ss.stars[SS_MISSIONS[i - 1].id] & 1) === 1; }

// ---------- 지도 ----------
function ssWorld(cx, cy) { return { x: (cx - (SS_COLS - 1) / 2) * SS_CELL, z: (cy - (SS_ROWS - 1) / 2) * SS_CELL }; }
function ssCell(x, z) {
  return {
    x: Math.max(0, Math.min(SS_COLS - 1, Math.round(x / SS_CELL + (SS_COLS - 1) / 2))),
    y: Math.max(0, Math.min(SS_ROWS - 1, Math.round(z / SS_CELL + (SS_ROWS - 1) / 2)))
  };
}
function ssTile(grid, cx, cy) { return (grid[cy] && grid[cy][cx]) || '#'; }
function ssSolid(grid, doors, cx, cy) {
  const t = ssTile(grid, cx, cy);
  return t === '#' || (t === 'D' && !doors[cx + ',' + cy]);
}
// 너비 우선 탐색: 시작 칸에서 모든 칸까지의 거리와 직전 칸
function ssFlood(grid, doors, sx, sy) {
  const dist = new Int16Array(SS_COLS * SS_ROWS).fill(-1), from = new Int16Array(SS_COLS * SS_ROWS).fill(-1);
  const queue = [sy * SS_COLS + sx];
  dist[queue[0]] = 0;
  for (let h = 0; h < queue.length; h++) {
    const c = queue[h], cx = c % SS_COLS, cy = (c / SS_COLS) | 0;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      const nx = cx + dx, ny = cy + dy, n = ny * SS_COLS + nx;
      if (ssSolid(grid, doors, nx, ny) || dist[n] >= 0) return;
      dist[n] = dist[c] + 1;
      from[n] = c;
      queue.push(n);
    });
  }
  return { dist, from, order: queue };
}
function ssPath(grid, doors, a, b) {
  const f = ssFlood(grid, doors, a.x, a.y);
  let c = b.y * SS_COLS + b.x;
  if (f.dist[c] < 0) return [];
  const out = [];
  while (c >= 0 && f.dist[c] > 0) { out.push(ssWorld(c % SS_COLS, (c / SS_COLS) | 0)); c = f.from[c]; }
  return out.reverse();
}
// 지금 서 있는 곳에서 목표까지의 길. 첫 걸음이 벽 모서리를 스치면 칸 가운데를 먼저 들러요
function ssRoute(g, x, z) {
  if (g.kind === 'drone') return [ssWorld(ssCell(x, z).x, ssCell(x, z).y)];
  const here = ssCell(g.x, g.z), path = ssPath(SS.grid, SS.doors, here, ssCell(x, z));
  const next = path[0];
  if (!next) return path;
  for (let i = 1; i <= 6; i++) {
    const px = g.x + (next.x - g.x) * i / 7, pz = g.z + (next.z - g.z) * i / 7;
    const hit = [[-0.35, 0], [0.35, 0], [0, -0.35], [0, 0.35]].some(([ox, oz]) => {
      const c = ssCell(px + ox, pz + oz);
      return ssSolid(SS.grid, SS.doors, c.x, c.y);
    });
    if (hit) { path.unshift(ssWorld(here.x, here.y)); break; }
  }
  return path;
}

// ---------- 오늘의 임무: 날짜로 만드는 지도 (같은 날에는 누구나 같아요) ----------
function ssHash(text) {
  let h = 7;
  for (const c of String(text)) h = (h * 131 + c.charCodeAt(0)) % 2147483647;
  return h || 1;
}
// 같은 날짜라도 번호(salt)를 바꾸면 다른 지도가 나와요. 0번이 원래 지도예요
function ssDailyBuild(date, salt) {
  const rs = mapRand(ssHash('ss' + date + (salt ? '#' + salt : '')));
  for (let i = 0; i < 4; i++) rs();
  const ri = n => Math.floor(rs() * n);
  const rule = SS_DAILY_RULES[ri(SS_DAILY_RULES.length)];
  const grid = [];
  for (let y = 0; y < SS_ROWS; y++) grid.push(Array.from({ length: SS_COLS }, (_, x) => (x === 0 || y === 0 || x === SS_COLS - 1 || y === SS_ROWS - 1) ? '#' : '.'));
  const rows = () => grid.map(r => r.join(''));
  const connected = () => {
    const f = ssFlood(rows(), {}, 1, 1);
    return f.order.length === grid.reduce((a, r) => a + r.filter(t => t !== '#').length, 0);
  };
  for (let k = 0; k < 90; k++) {
    const x = 2 + ri(SS_COLS - 4), y = 2 + ri(SS_ROWS - 4), flat = rs() < 0.5, len = 1 + ri(3);
    const put = [];
    for (let i = 0; i < len; i++) {
      const cx = x + (flat ? i : 0), cy = y + (flat ? 0 : i);
      if (cx < SS_COLS - 1 && cy < SS_ROWS - 1 && grid[cy][cx] === '.') { grid[cy][cx] = '#'; put.push([cx, cy]); }
    }
    if (!connected() || grid.reduce((a, r) => a + r.filter(t => t === '#').length, 0) > 96) put.forEach(([cx, cy]) => { grid[cy][cx] = '.'; });
  }
  grid[1][1] = 'S';
  const far = ssFlood(rows(), {}, 1, 1);
  const free = far.order.map(c => ({ x: c % SS_COLS, y: (c / SS_COLS) | 0, d: far.dist[c] })).filter(c => grid[c.y][c.x] === '.');
  const loot = free[free.length - 1];
  grid[loot.y][loot.x] = 'L';
  const takeFree = minDist => {
    const list = free.filter(c => grid[c.y][c.x] === '.' && c.d >= minDist);
    return list.length ? list[ri(list.length)] : free[free.length - 2];
  };
  const exit = takeFree(3);
  grid[exit.y][exit.x] = 'X';
  ['g', 'g', 'g', 'h', 'h', 'h', 'c'].forEach(ch => { const c = takeFree(4); grid[c.y][c.x] = ch; });
  const awayCell = () => {
    const list = free.filter(c => c.x + c.y >= 11);
    return list[ri(list.length)];
  };
  // 순찰 길의 두 끝은 충분히 떨어뜨려요 (제자리에 선 경비가 길을 영영 막지 않게)
  const route = () => {
    const a = awayCell();
    let b = awayCell();
    for (let k = 0; k < 30 && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 6; k++) b = awayCell();
    return [[a.x, a.y], [b.x, b.y]];
  };
  const guards = [{ t: 'patrol', path: route() }, { t: 'patrol', path: route() }, { t: 'patrol', path: route() }, { t: 'chief', path: route() }];
  for (let i = 0; i < (rule.dogs || 0); i++) guards.push({ t: 'dog', path: route() });
  for (let i = 0; i < 1 + (rule.cams || 0); i++) {
    const c = awayCell(), a = ri(8) * 45;
    guards.push({ t: 'camera', x: c.x, y: c.y, a0: a, a1: (a + 100) % 360, speed: 24 });
  }
  return {
    id: 'daily', e: rule.e, n: '오늘의 임무 · ' + rule.n, par: 100, coins: 90, rule, date, guards, map: rows(),
    story: date + ' 의 특별 수사. ' + rule.d + '.', tip: '하루에 한 번만 보상을 받아요. 연속으로 성공하면 보너스가 커져요.',
    relic: { e: '🧾', n: '오늘의 증거품', d: '' }
  };
}
function ssYesterday(date) {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/* ============================================================
   🕶️ 잠입 수사 — 한 판 상태 · 화면 속 물체
   ============================================================ */
const SS = {
  on: false, mission: null, grid: [], doors: {}, guards: [], items: [], lasers: [], smokes: [], fx: [], bag: [], sel: 0,
  sneak: false, t: 0, lives: 0, keys: 0, loot: 0, lootAll: 0, gems: 0, gemAll: 0, alerted: false, caught: 0,
  grace: 0, jamT: 0, boxT: 0, freezeT: 0, stepT: 0, alarmCd: 0, hidden: false, start: null, exit: null,
  group: null, own: [], result: null, coneAcc: 0, hudAcc: 0, boxMesh: null, lockMsg: 0
};
const SS_GEO = {
  block: new T.BoxGeometry(SS_CELL, 2.4, SS_CELL), cap: new T.BoxGeometry(SS_CELL, 0.12, SS_CELL),
  gem: new T.OctahedronGeometry(0.45), loot: new T.BoxGeometry(0.9, 0.7, 0.6), key: new T.TorusGeometry(0.32, 0.1, 6, 12),
  pad: new T.CylinderGeometry(1.1, 1.1, 0.1, 18), closet: new T.BoxGeometry(2, 2.2, 0.35), beam: new T.BoxGeometry(SS_CELL, 0.1, 0.1),
  plank: new T.BoxGeometry(SS_CELL * 0.9, 0.04, 0.45), smoke: new T.SphereGeometry(3.4, 14, 10), carton: new T.BoxGeometry(1.4, 1.7, 1.4),
  lens: new T.BoxGeometry(0.5, 0.4, 0.8), pole: new T.CylinderGeometry(0.1, 0.1, 2.4, 6), bite: new T.SphereGeometry(0.35, 8, 6)
};
const SS_MATS = {};
function ssMat(color, opacity) {
  const key = color + ':' + (opacity || 1);
  if (!SS_MATS[key]) SS_MATS[key] = new T.MeshLambertMaterial({ color, transparent: !!opacity, opacity: opacity || 1, emissive: color, emissiveIntensity: 0.18, depthWrite: !opacity });
  return SS_MATS[key];
}
function ssMesh(geo, material, x, y, z, parent) {
  const m = new T.Mesh(geo, material);
  m.position.set(x, y, z);
  (parent || SS.group).add(m);
  return m;
}
function ssLabel(text, color, x, y, z, parent) {
  const lb = makeLabel(text, color);
  lb.position.set(x, y, z);
  (parent || SS.group).add(lb);
  SS.own.push(lb.material.map, lb.material);
  return lb;
}
LAYOUTS.ssflat = function () {};
function ssMapDef(mission) {
  const tone = ssHash(mission.id) % 3;
  return {
    id: 'ss', n: mission.e + ' ' + mission.n, floor: [0x3b4252, 0x433b52, 0x374a46][tone], wall: 0x1f2430, fog: 0x0e1220,
    fogNear: 70, fogFar: 150, accent: [0x475569], light: 0x9fb8ff, size: 23, boxes: 0, seed: 3, layout: 'ssflat', zones: [], decor: []
  };
}
function ssBuildWorld(mission) {
  SS.group = new T.Group();
  scene.add(SS.group);
  SS.items = [];
  SS.lasers = [];
  const wallColor = [0x475569, 0x564a6e, 0x3f5c55][ssHash(mission.id) % 3];
  SS.grid.forEach((row, cy) => {
    for (let cx = 0; cx < SS_COLS; cx++) {
      const t = ssTile(SS.grid, cx, cy), p = ssWorld(cx, cy), key = cx + ',' + cy;
      const box = { x0: p.x - SS_CELL / 2, x1: p.x + SS_CELL / 2, z0: p.z - SS_CELL / 2, z1: p.z + SS_CELL / 2 };
      const item = (type, mesh) => { SS.items.push({ type, x: p.x, z: p.z, mesh, key, box, taken: false }); return mesh; };
      if (t === '#') {
        ssMesh(SS_GEO.block, ssMat(wallColor), p.x, 1.2, p.z);
        ssMesh(SS_GEO.cap, ssMat(0x334155), p.x, 2.46, p.z);
        walls.push(box);
      } else if (t === 'D') {
        const door = ssMesh(SS_GEO.block, ssMat(0xa16207), p.x, 1.2, p.z);
        walls.push(box);
        ssLabel('🔒', '#fde047', 0, 2.2, 0, door);
        item('door', door);
      } else if (t === 'S') SS.start = p;
      else if (t === 'X') {
        SS.exit = ssMesh(SS_GEO.pad, ssMat(0x64748b), p.x, 0.06, p.z);
        ssLabel('🚪 탈출구', '#86efac', p.x, 2.8, p.z);
        item('exit', SS.exit);
      } else if (t === 'L') {
        const m = item('loot', ssMesh(SS_GEO.loot, ssMat(0xf59e0b), p.x, 1, p.z));
        ssLabel(mission.relic.e, '#ffffff', 0, 1.2, 0, m);
        SS.lootAll++;
      } else if (t === 'g') { item('gem', ssMesh(SS_GEO.gem, ssMat(0x38bdf8), p.x, 1, p.z)); SS.gemAll++; }
      else if (t === 'K') { item('key', ssMesh(SS_GEO.key, ssMat(0xfacc15), p.x, 1, p.z)); ssLabel('🔑', '#fde047', p.x, 2.4, p.z); }
      else if (t === 'c') item('crate', ssMesh(SS_GEO.loot, ssMat(0x22c55e), p.x, 0.4, p.z));
      else if (t === 'W') { item('switch', ssMesh(SS_GEO.pad, ssMat(0x06b6d4), p.x, 0.06, p.z)); ssLabel('🔘 스위치', '#67e8f9', p.x, 2.2, p.z); }
      else if (t === 'h') {
        ssMesh(SS_GEO.pad, ssMat(0x7c3aed, 0.45), p.x, 0.07, p.z);
        ssMesh(SS_GEO.closet, ssMat(0x78350f), p.x, 1.1, p.z - 1.25);
      } else if (t === 'T') ssSteamMake(p, cx, cy);
      else if (t === 'v') item('vent', ssVentMake(p));
      else if (t === 'n') for (let i = -1; i <= 1; i++) ssMesh(SS_GEO.plank, ssMat(0xb45309), p.x, 0.04, p.z + i * 0.9);
      else if (t === 'z') {
        const g = new T.Group();
        const side = ssTile(SS.grid, cx - 1, cy) === '#' && ssTile(SS.grid, cx + 1, cy) === '#';
        [0.5, 1.1, 1.7].forEach(y => ssMesh(SS_GEO.beam, ssMat(0xef4444, 0.85), 0, y, 0, g));
        g.position.set(p.x, 0, p.z);
        g.rotation.y = side ? 0 : Math.PI / 2;
        SS.group.add(g);
        SS.lasers.push({ x: p.x, z: p.z, mesh: g, phase: (cx * 7 + cy * 3) % 5 * 0.4, on: true });
      }
    }
  });
}

/* ---------- 경비: 모습 · 시야 부채꼴 ---------- */
const SS_RAYS = 14;
const SS_CONE_COLORS = [0xfde047, 0xfb923c, 0xef4444];
const SS_CONE_MATS = SS_CONE_COLORS.map(c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.24, side: T.DoubleSide, depthWrite: false }));
function ssConeMake() {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array((SS_RAYS + 2) * 3), 3));
  const idx = [];
  for (let i = 1; i <= SS_RAYS; i++) idx.push(0, i, i + 1);
  geo.setIndex(idx);
  const m = new T.Mesh(geo, SS_CONE_MATS[0]);
  m.frustumCulled = false;
  SS.group.add(m);
  SS.own.push(geo);
  return m;
}
function ssGuardMake(spec) {
  const def = SS_GUARDS[spec.t], rule = SS.mission.rule || {};
  const cell = spec.path ? spec.path[0] : [spec.x, spec.y];
  const p = ssWorld(cell[0], cell[1]);
  const face = spec.t === 'camera' ? spec.a0 : spec.dirs ? spec.dirs[0] : spec.dir || 0;
  let mesh;
  if (spec.t === 'drone') mesh = ssDroneMesh();
  else if (spec.t === 'camera') {
    mesh = new T.Group();
    ssMesh(SS_GEO.pole, ssMat(0x94a3b8), 0, 1.2, -0.2, mesh);
    ssMesh(SS_GEO.lens, ssMat(0x1e293b), 0, 2.5, 0.2, mesh);
  } else {
    mesh = SBX.mkChar(def.hue, T);
    mesh.scale.setScalar(def.scale);
    mesh.traverse(o => { if (o.isMesh) SS.own.push(o.geometry, o.material); });
  }
  SS.group.add(mesh);
  const g = {
    kind: spec.t, def, spec, x: p.x, z: p.z, face: face * Math.PI / 180, home: p, mesh, cone: ssConeMake(),
    range: def.range * (rule.range || 1), walk: def.walk * (rule.walk || 1), run: def.run,
    state: spec.t === 'sleeper' ? 'sleep' : 'idle', meter: 0, wp: 1, hold: spec.hold || 0, turn: 0, sweep: 1,
    path: [], goal: null, timer: 0, repath: 0, seen: false, spd: 0, mark: null, markKey: ''
  };
  mesh.position.set(g.x, 0, g.z);
  SS.guards.push(g);
  S.ss.seen[g.kind] = 1;
  return g;
}
const SS_MARKS = { check: '❓', chase: '❗', sleep: '💤', eat: '🍖', search: '👀', freeze: '⏱️' };
const SS_MARK_MATS = {};
function ssMarkSet(g) {
  const key = SS.freezeT > 0 && g.kind !== 'camera' ? 'freeze' : SS_MARKS[g.state] ? g.state : '';
  if (g.markKey === key) return;
  g.markKey = key;
  if (!g.mark) {
    g.mark = new T.Sprite();
    g.mark.scale.set(3.2, 0.8, 1);
    g.mark.renderOrder = 10;
    SS.group.add(g.mark);
  }
  g.mark.visible = !!key;
  if (!key) return;
  if (!SS_MARK_MATS[key]) SS_MARK_MATS[key] = makeLabel(SS_MARKS[key], '#ffffff').material;
  g.mark.material = SS_MARK_MATS[key];
}

/* ---------- 시야 · 소리 ---------- */
function ssBlockedAt(x, z) {
  const c = ssCell(x, z);
  if (ssSolid(SS.grid, SS.doors, c.x, c.y)) return true;
  if (ssTile(SS.grid, c.x, c.y) === 'T' && ssSteamOn(c.x, c.y, SS.t)) return true;
  return SS.smokes.some(s => Math.hypot(s.x - x, s.z - z) < 3.2);
}
function ssClear(x0, z0, x1, z1) {
  const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 0.5);
  for (let i = 1; i < n; i++) if (ssBlockedAt(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return false;
  return true;
}
function ssAngleGap(a, b) { return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); }
function ssSees(g) {
  if (SS.hidden || SS.grace > 0 || SS.freezeT > 0) return false;
  if (g.state === 'sleep' || g.state === 'eat') return false;
  if (g.kind === 'camera' && SS.jamT > 0) return false;
  const dx = me.x - g.x, dz = me.z - g.z, d = Math.hypot(dx, dz);
  if (d > g.range) return false;
  const bumped = d < 1.5 && !SS.sneak && g.kind !== 'camera';
  if (!bumped && ssAngleGap(Math.atan2(dx, dz), g.face) > g.def.half * Math.PI / 180) return false;
  // 드론은 위에서 내려다봐서 벽이 가리지 못해요 (연막만 통해요)
  if (g.kind === 'drone') return !SS.smokes.some(s => Math.hypot(s.x - me.x, s.z - me.z) < 3.2);
  return ssClear(g.x, g.z, me.x, me.z);
}
function ssDetectRate(g, d) {
  const near = Math.max(0, 1 - d / g.range);
  return (0.5 + near * 2) * (SS.sneak ? 0.65 : 1) * (1 - 0.12 * ssTal('shadow'));
}
function ssNoise(x, z, radius) {
  let heard = 0;
  SS.guards.forEach(g => {
    if (g.kind === 'camera' || g.state === 'chase' || g.state === 'eat') return;
    const d = Math.hypot(g.x - x, g.z - z);
    if (d > radius * g.def.hear * (ssClear(x, z, g.x, g.z) ? 1 : 0.7)) return;
    ssSend(g, { x, z }, 'check');
    heard++;
  });
  return heard;
}
function ssSend(g, pos, state) {
  g.state = state;
  g.carry = 0;
  g.goal = { x: pos.x, z: pos.z };
  g.path = ssRoute(g, pos.x, pos.z);
  g.timer = 0;
}
function ssAlarm(x, z, why) {
  if (SS.alarmCd > 0) return false;
  SS.alarmCd = 3;
  SS.alerted = true;
  SS.guards.forEach(g => {
    if (g.kind !== 'camera' && g.state !== 'chase' && g.state !== 'eat' && Math.hypot(g.x - x, g.z - z) < 20) ssSend(g, { x, z }, 'check');
  });
  Snd.warn();
  SBX.toast('🚨 ' + why + ' — 경비가 몰려와요!', '#fca5a5');
  return true;
}

/* ---------- 경비 움직임 ---------- */
function ssFaceTo(g, x, z, dt, rate) {
  const want = Math.atan2(x - g.x, z - g.z);
  const diff = Math.atan2(Math.sin(want - g.face), Math.cos(want - g.face));
  g.face += Math.max(-rate * dt, Math.min(rate * dt, diff));
}
// 남은 이동 거리는 다음 걸음으로 넘겨요. 느린 기기에서도 경비의 시간표가 똑같아요
function ssStep(g, speed, dt) {
  let move = speed * dt + (g.carry || 0);
  g.carry = 0;
  g.spd = speed;
  for (let hop = 0; hop < 4; hop++) {
    const next = g.path[0] || g.goal;
    if (!next) return true;
    const dx = next.x - g.x, dz = next.z - g.z, d = Math.hypot(dx, dz);
    if (!hop) ssFaceTo(g, next.x, next.z, dt, 9);
    if (d > move) {
      g.x += dx / d * move;
      g.z += dz / d * move;
      return false;
    }
    const c = ssCell(next.x, next.z);
    if (g.kind === 'drone' || !ssSolid(SS.grid, SS.doors, c.x, c.y)) { g.x = next.x; g.z = next.z; }
    move -= d;
    if (g.path.length) g.path.shift(); else g.goal = null;
    if (!g.path.length) { g.carry = move; return true; }
  }
  return false;
}
function ssRoutine(g, dt) {
  const spec = g.spec;
  if (spec.path) {
    if (!g.path.length) {
      const wp = spec.path[g.wp % spec.path.length];
      const goal = ssWorld(wp[0], wp[1]);
      g.path = ssRoute(g, goal.x, goal.z);
      g.wp = (g.wp + 1) % spec.path.length;
      g.goal = null;
    }
    ssStep(g, g.walk, dt);
  } else if (spec.dirs) {
    g.hold -= dt;
    if (g.hold <= 0) { g.turn = (g.turn + 1) % spec.dirs.length; g.hold += spec.hold; }
    const a = spec.dirs[g.turn] * Math.PI / 180;
    ssFaceTo(g, g.x + Math.sin(a), g.z + Math.cos(a), dt, 4);
  } else {
    const a = (spec.dir || 0) * Math.PI / 180;
    ssFaceTo(g, g.x + Math.sin(a), g.z + Math.cos(a), dt, 4);
  }
}
function ssCameraUpdate(g, dt) {
  if (SS.jamT > 0) { g.meter = 0; return; }
  const a0 = g.spec.a0 * Math.PI / 180;
  const span = ((g.spec.a1 - g.spec.a0 + 360) % 360) * Math.PI / 180;
  g.seen = ssSees(g);
  if (g.seen) {
    g.meter += ssDetectRate(g, Math.hypot(me.x - g.x, me.z - g.z)) * dt;
    if (g.meter >= 1) { g.meter = 0.5; ssAlarm(me.x, me.z, '카메라에 찍혔어요'); }
    return;
  }
  g.meter = Math.max(0, g.meter - dt * 0.5);
  ssSweep(g, dt, a0, span);
}
// 끝에서 넘친 만큼은 되돌아오게 해서 기기 속도와 상관없이 같은 박자로 돌아요
function ssSweep(g, dt, a0, span) {
  g.timer += dt * g.sweep * g.spec.speed * Math.PI / 180;
  if (g.timer >= span) { g.timer = 2 * span - g.timer; g.sweep = -1; }
  else if (g.timer <= 0) { g.timer = -g.timer; g.sweep = 1; }
  g.face = a0 + g.timer;
}
function ssGuardUpdate(g, dt) {
  g.spd = 0;
  if (g.kind === 'camera') { ssCameraUpdate(g, dt); return; }
  if (SS.freezeT > 0) return;
  g.seen = ssSees(g);
  const dist = Math.hypot(me.x - g.x, me.z - g.z);
  if (g.seen) {
    g.meter = Math.min(1.2, g.meter + ssDetectRate(g, dist) * dt);
    if (g.meter >= 1 && g.state !== 'chase') {
      g.state = 'chase';
      g.repath = 0;
      SS.alerted = true;
      Snd.warn();
      SBX.toast(g.def.e + ' 들켰어요! 시야에서 벗어나세요', '#fca5a5');
    }
  } else g.meter = Math.max(0, g.meter - dt * 0.35);

  if (g.state === 'chase') {
    g.repath -= dt;
    if (g.seen) g.goal = { x: me.x, z: me.z };
    if (g.repath <= 0 && g.goal) {
      g.repath = 0.4;
      g.path = ssRoute(g, g.goal.x, g.goal.z);
      if (g.seen && ssClear(g.x, g.z, me.x, me.z) && dist < SS_CELL * 1.6) g.path = [];
    }
    const arrived = ssStep(g, g.run, dt);
    if (g.seen && dist < 1.2) ssCaught(g);
    else if (arrived && !g.seen) { g.state = 'search'; g.timer = 4; g.meter = 0.5; }
    return;
  }
  if (g.seen && g.meter > 0.3) {
    // 무언가 본 것 같으면 그쪽을 살펴봐요
    ssFaceTo(g, me.x, me.z, dt, 3);
    if (g.state !== 'check' || !g.goal || Math.hypot(g.goal.x - me.x, g.goal.z - me.z) > 2) ssSend(g, me, 'check');
    return;
  }
  if (g.state === 'sleep') return;
  if (g.state === 'eat') {
    g.timer -= dt;
    if (g.timer <= 0) g.state = 'return';
    return;
  }
  if (g.state === 'check') {
    if (ssStep(g, g.walk * 1.15, dt)) { g.state = 'search'; g.timer = 2.8; }
    return;
  }
  if (g.state === 'search') {
    g.timer -= dt;
    g.face += dt * 2.2;
    if (g.timer <= 0) { g.state = 'return'; g.path = []; g.goal = null; }
    return;
  }
  if (g.state === 'return') {
    if (!g.goal && !g.path.length) {
      g.goal = g.home;
      g.path = ssRoute(g, g.home.x, g.home.z);
    }
    if (ssStep(g, g.walk, dt)) {
      g.goal = null;
      g.wp = 1;
      g.state = g.kind === 'sleeper' ? 'sleep' : 'idle';
    }
    return;
  }
  ssRoutine(g, dt);
}
function ssGuardDraw(g, dt, cones) {
  g.mesh.position.set(g.x, g.state === 'sleep' ? -0.35 : 0, g.z);
  g.mesh.rotation.y = g.face;
  if (g.mesh.userData.walk) g.mesh.userData.walk(dt, g.spd);
  ssMarkSet(g);
  if (g.mark && g.mark.visible) g.mark.position.set(g.x, 3.6, g.z);
  const off = g.state === 'sleep' || g.state === 'eat' || (g.kind === 'camera' && SS.jamT > 0);
  g.cone.visible = !off;
  if (off || !cones) return;
  g.cone.material = SS_CONE_MATS[g.state === 'chase' ? 2 : g.meter > 0.15 || g.state === 'check' ? 1 : 0];
  const pos = g.cone.geometry.attributes.position, half = g.def.half * Math.PI / 180;
  pos.setXYZ(0, g.x, 0.12, g.z);
  for (let i = 0; i <= SS_RAYS; i++) {
    const a = g.face - half + (half * 2 * i) / SS_RAYS, sx = Math.sin(a), sz = Math.cos(a);
    let r = 0.5;
    while (r < g.range && (g.kind === 'drone' || !ssBlockedAt(g.x + sx * r, g.z + sz * r))) r += 0.5;
    r = Math.min(r, g.range);
    pos.setXYZ(i + 1, g.x + sx * r, 0.12, g.z + sz * r);
  }
  pos.needsUpdate = true;
}

/* ============================================================
   🕶️ 잠입 수사 — 시작 · 도구 · 줍기 · 붙잡힘 · 성공
   ============================================================ */
function ssBlockReason() {
  if (state !== 'hub') return '마을(로비)에서 시작할 수 있어요';
  if (typeof SBXNet !== 'undefined' && SBXNet.room) return '방에 있는 동안엔 잠입 수사를 할 수 없어요';
  return '';
}
function ssMissionById(id) {
  if (id === 'daily') return ssDailyMission(today());
  return SS_MISSIONS.find(m => m.id === id) || null;
}
function ssStart(id) {
  const mission = ssMissionById(id);
  if (!mission) return false;
  const i = SS_MISSIONS.findIndex(m => m.id === id);
  if (i >= 0 && !ssMissionOpen(i)) { SBX.toast('🔒 앞 임무를 먼저 성공하세요'); return false; }
  const why = ssBlockReason();
  if (why) { SBX.toast(why); return false; }
  closePanel();
  if (TutState.on) tutStop();
  clearRound();
  buildMap(ssMapDef(mission));
  curMode = MODES[0];
  gravity = 20;
  window.SBX_MP_HIDE = true;
  if (typeof SBXNet !== 'undefined') SBXNet.setState('play');
  players.length = 0;
  pool.forEach(p => { if (!p.isMe) { p.alive = false; p.mesh.visible = false; p.lb.visible = false; } });
  players.push(me);
  const rule = mission.rule || {};
  Object.assign(SS, {
    on: true, mission, grid: mission.map, doors: {}, guards: [], smokes: [], fx: [], own: [], sel: 0, sneak: false,
    t: 0, lives: 1 + ssTal('heart'), keys: 0, loot: 0, lootAll: 0, gems: 0, gemAll: 0, alerted: false, caught: 0,
    grace: 1.5, jamT: 0, boxT: 0, freezeT: 0, stepT: 0, alarmCd: 0, hidden: false, result: null, coneAcc: 1, hudAcc: 1,
    guide: null, guided: false, guideAsk: 0, ventCd: 0, steam: [],
    boxMesh: null, lockMsg: 0
  });
  SS.bag = S.ss.bag.filter(g => ssGadgetOpen(ssGadget(g))).map(g => ({ id: g, n: rule.gadget || 2 + ssTal('pocket') }));
  if (!SS.bag.length) SS.bag = [{ id: 'coin', n: rule.gadget || 2 + ssTal('pocket') }];
  ssBuildWorld(mission);
  mission.guards.forEach(ssGuardMake);
  SS.boxMesh = ssMesh(SS_GEO.carton, ssMat(0xc08a4a), 0, 0.85, 0);
  SS.boxMesh.visible = false;
  Object.assign(me, { alive: true, role: 'in', hero: false, speedT: 0, shieldT: 0, ghostT: 0, dashT: 0, ivx: 0, ivz: 0 });
  ssPlaceMe();
  me.mesh.visible = true;
  me.mesh.rotation.set(0, 0, 0);
  me.shieldMesh.visible = false;
  applyLook(me);
  state = 'sneak';
  stTime = 0;
  S.ss.stat.runs++;
  if (id !== 'daily') S.ss.last = id;
  ssHudShow(true);
  SBX.banner(mission.e + ' ' + mission.n + '<br><small style="font-size:13px">' + mission.tip + '</small>', 3400);
  persist();
  return true;
}
function ssPlaceMe() {
  me.x = SS.start.x;
  me.z = SS.start.z;
  me.y = 0;
  me.vy = 0;
  me.mface = 0;
  me.spd = 0;
  SBX.yaw = 0;
}
function ssCleanup() {
  if (SS.group) scene.remove(SS.group);
  SS.own.forEach(o => o.dispose());
  SS.own = [];
  SS.group = null;
  SS.guards = [];
  SS.items = [];
  SS.lasers = [];
  SS.smokes = [];
  SS.fx = [];
  SS.boxMesh = null;
  SS.on = false;
  SS.hidden = false;
  me.ghostT = 0;
  me.mesh.visible = true;
  ssHudShow(false);
}
function ssSneakToggle() {
  SS.sneak = !SS.sneak;
  SBX.toast(SS.sneak ? '🤫 살금살금 (느리지만 조용해요)' : '🏃 빠르게 (발소리가 나요)');
  SS.hudAcc = 1;
}
function ssCycleGadget() {
  if (SS.bag.length < 2) return;
  SS.sel = (SS.sel + 1) % SS.bag.length;
  const g = ssGadget(SS.bag[SS.sel].id);
  SBX.toast(g.e + ' ' + g.n + ' — ' + g.d);
  SS.hudAcc = 1;
  Snd.click();
}
const SS_USE = {
  coin() {
    const dx = Math.sin(me.mface), dz = Math.cos(me.mface);
    let x = me.x, z = me.z;
    for (let r = 0.5; r <= 9; r += 0.5) {
      const c = ssCell(me.x + dx * r, me.z + dz * r);
      if (ssSolid(SS.grid, SS.doors, c.x, c.y)) break;
      x = me.x + dx * r;
      z = me.z + dz * r;
    }
    ssFxAdd(ssMesh(SS_GEO.bite, ssMat(0xfacc15), x, 0.3, z), 1.5);
    emit(x, 0.5, z, 0xfde047, 10, 4, 0.6);
    Snd.coin();
    ssNoise(x, z, 9);
  },
  smoke() {
    const m = ssMesh(SS_GEO.smoke, ssMat(0xe2e8f0, 0.5), me.x, 1, me.z);
    SS.smokes.push({ x: me.x, z: me.z, t: 6, mesh: m });
    SS.guards.forEach(g => { if (g.state === 'chase') { g.state = 'search'; g.timer = 3.5; g.path = []; g.goal = null; g.meter = 0.4; } });
    SS.coneAcc = 1;
    Snd.burn();
  },
  box() {
    SS.boxT = 9;
    Snd.pad();
  },
  snack() {
    const x = me.x, z = me.z;
    ssFxAdd(ssMesh(SS_GEO.bite, ssMat(0x92400e), x, 0.3, z), 12);
    SS.guards.forEach(g => {
      if (g.kind !== 'dog' || Math.hypot(g.x - x, g.z - z) > 15) return;
      ssSend(g, { x, z }, 'check');
      g.bait = { x, z };
      g.meter = 0;
    });
    Snd.emote();
  },
  jammer() {
    SS.jamT = Math.max(SS.jamT, 10);
    Snd.tele();
  },
  clock() {
    SS.freezeT = 4;
    SS.coneAcc = 1;
    Snd.power();
  }
};
function ssUseGadget() {
  if (!SS.on) return false;
  const slot = SS.bag[SS.sel];
  if (!slot || slot.n <= 0) { Snd.deny(); SBX.toast('도구가 다 떨어졌어요 (초록 상자에서 보충)'); return false; }
  slot.n--;
  SS_USE[slot.id]();
  S.ss.stat.gadgets++;
  SS.hudAcc = 1;
  return true;
}
function ssFxAdd(mesh, life) { SS.fx.push({ mesh, t: life }); }
function ssExitReady() { return SS.loot >= SS.lootAll; }
function ssTake(it) {
  const gone = () => { it.taken = true; SS.group.remove(it.mesh); };
  if (it.type === 'gem') {
    gone();
    SS.gems++;
    Snd.coin();
  } else if (it.type === 'loot') {
    gone();
    SS.loot++;
    Snd.level();
    SBX.toast(SS.mission.relic.e + ' ' + SS.mission.relic.n + ' 확보!' + (ssExitReady() ? ' 탈출구로!' : ' 하나 더 있어요'), '#fde047');
    if (ssExitReady()) SS.exit.material = ssMat(0x22c55e);
  } else if (it.type === 'key') {
    gone();
    SS.keys++;
    Snd.buy();
    SBX.toast('🔑 열쇠를 챙겼어요', '#fde047');
  } else if (it.type === 'crate') {
    gone();
    SS.bag.forEach(s => s.n++);
    Snd.buy();
    SBX.toast('📦 도구를 하나씩 보충했어요', '#86efac');
  } else if (it.type === 'switch') {
    if (SS.jamT > 0) return;
    SS.jamT = 12;
    Snd.tele();
    SBX.toast('🔘 카메라·레이저가 12초 동안 꺼졌어요', '#67e8f9');
  } else if (it.type === 'vent') ssVentUse(it);
  else if (it.type === 'exit' && ssExitReady()) ssWin();
}
function ssDoorCheck(it) {
  if (Math.abs(me.x - it.x) > 2.5 || Math.abs(me.z - it.z) > 2.5) return;
  if (SS.keys <= 0) {
    if (SS.lockMsg <= 0) { SS.lockMsg = 3; SBX.toast('🔒 열쇠가 필요해요'); Snd.deny(); }
    return;
  }
  SS.keys--;
  it.taken = true;
  SS.doors[it.key] = 1;
  SS.group.remove(it.mesh);
  const i = walls.findIndex(w => w.x0 === it.box.x0 && w.z0 === it.box.z0 && w.x1 === it.box.x1 && w.z1 === it.box.z1);
  if (i >= 0) walls.splice(i, 1);
  Snd.power();
  SBX.toast('🔓 문을 열었어요', '#86efac');
}
function ssItemsUpdate(dt) {
  if (SS.lockMsg > 0) SS.lockMsg -= dt;
  for (let i = 0; i < SS.items.length && SS.on; i++) {
    const it = SS.items[i];
    if (it.taken) continue;
    if (it.type === 'gem' || it.type === 'loot' || it.type === 'key') it.mesh.rotation.y += dt * 1.8;
    if (it.type === 'door') ssDoorCheck(it);
    else if (it.type === 'vent') ssVentCheck(it);
    else if (Math.hypot(me.x - it.x, me.z - it.z) < 1.3) ssTake(it);
  }
}
function ssCaught(g) {
  if (!SS.on || SS.grace > 0) return;
  SS.lives--;
  SS.caught++;
  SS.alerted = true;
  S.ss.stat.caught++;
  camShake(0.6, 0.4);
  Snd.lose();
  if (SS.lives <= 0) { ssFinish(false, g.def.e + ' ' + g.def.n + '에게 붙잡혔어요'); return; }
  SBX.banner('💗 간신히 빠져나왔어요!<br><small style="font-size:13px">남은 기회 ' + SS.lives + ' · 시작 지점에서 다시</small>', 2200);
  ssPlaceMe();
  SS.grace = 3;
  SS.guards.forEach(o => {
    o.meter = 0;
    if (o.kind === 'camera') return;
    o.x = o.home.x;
    o.z = o.home.z;
    o.path = [];
    o.goal = null;
    o.wp = 1;
    o.state = o.kind === 'sleeper' ? 'sleep' : 'idle';
  });
}
// 성공했을 때 이번 판에서 만족한 별 (1 성공 · 2 무발각 · 4 보석 전부)
function ssBitsNow() { return 1 | (SS.alerted || SS.guided ? 0 : 2) | (SS.gems >= SS.gemAll ? 4 : 0); }
function ssRewardFor(mission, bits, time) {
  const old = S.ss.stars[mission.id] | 0, fresh = bits & ~old;
  const half = Math.round(mission.coins * 0.4);
  const fast = time <= mission.par && !S.ss.fast[mission.id];
  const coins = ((fresh & 1) ? mission.coins : 0) + ((fresh & 2) ? half : 0) + ((fresh & 4) ? half : 0) + (fast ? 30 : 0);
  return { fresh, fast, coins };
}
function ssClaimSets() {
  let coins = 0;
  SS_SETS.forEach(set => {
    if (S.ss.sets[set.id] || !set.ids.every(id => S.ss.stars[id] & 1)) return;
    S.ss.sets[set.id] = 1;
    coins += set.coins;
    SBX.toast('🏛️ 전시실 완성: ' + set.n + ' (+' + set.coins + ')', '#fde047');
  });
  return coins;
}
function ssWin() { ssFinish(true, ''); }
function ssFinish(ok, why) {
  if (!SS.on) return null;
  const mission = SS.mission, time = Math.round(SS.t * 10) / 10;
  const res = { ok, why, mission, time, bits: 0, fresh: 0, coins: 0, gems: SS.gems, gemAll: SS.gemAll, quit: why === 'quit', fast: false, note: '', guided: SS.guided };
  if (ok) {
    res.bits = ssBitsNow();
    S.ss.stat.clears++;
    S.ss.stat.gems += SS.gems;
    if (res.bits & 2) S.ss.stat.ghost++;
    if (mission.id === 'daily') {
      if (S.ss.day.done !== mission.date) {
        S.ss.day.streak = S.ss.day.done === ssYesterday(mission.date) ? S.ss.day.streak + 1 : 1;
        S.ss.day.done = mission.date;
        S.ss.stat.daily++;
        const bonus = Math.min(7, S.ss.day.streak) * 10 + ((res.bits & 2) ? 40 : 0) + ((res.bits & 4) ? 30 : 0);
        res.coins = mission.coins + bonus;
        res.note = '🔥 ' + S.ss.day.streak + '일 연속 · 보너스 +' + bonus;
        seasonAdd(20);
      } else res.note = '오늘 보상은 이미 받았어요';
    } else {
      const r = ssRewardFor(mission, res.bits, time);
      res.fresh = r.fresh;
      res.fast = r.fast;
      res.coins = r.coins;
      S.ss.stars[mission.id] = (S.ss.stars[mission.id] | 0) | res.bits;
      if (r.fast) S.ss.fast[mission.id] = 1;
      if (!S.ss.best[mission.id] || time < S.ss.best[mission.id]) { S.ss.best[mission.id] = time; res.record = true; }
      if (r.fresh) seasonAdd(10 * ssBitCount(r.fresh));
      res.coins += ssClaimSets();
      if (!res.coins) res.note = '새로 딴 별이 없어서 코인은 없어요';
    }
    if (res.coins) {
      S.coins += res.coins;
      S.xp += Math.round(res.coins / 4);
      SBX.award(res.coins);
    }
  }
  if (!res.quit) {
    S.ss.log.unshift({ n: mission.e + ' ' + mission.n, ok, s: ssBitCount(res.bits), t: time, d: today() });
    if (S.ss.log.length > 10) S.ss.log.length = 10;
  }
  ssCleanup();
  SS.result = res;
  checkAchievements();
  refreshTitles();
  persist();
  enterHub();
  refreshCoinUi();
  openPanel('sneakend');
  if (ok) Snd.win();
  return res;
}
function ssUpdate(dt) {
  if (!SS.on || state !== 'sneak') return;
  SS.t += dt;
  ['grace', 'jamT', 'boxT', 'freezeT', 'alarmCd'].forEach(k => { if (SS[k] > 0) SS[k] -= dt; });
  const moving = me.spd > 0.5;
  const c = ssCell(me.x, me.z), tile = ssTile(SS.grid, c.x, c.y);
  const hiddenNow = !moving && (tile === 'h' || SS.boxT > 0) && !SS.guards.some(g => g.state === 'chase' && g.seen);
  if (hiddenNow && !SS.hidden && tile === 'h') S.ss.stat.hides++;
  SS.hidden = hiddenNow;
  me.ghostT = hiddenNow && SS.boxT <= 0 ? 0.2 : 0;
  SS.boxMesh.visible = SS.boxT > 0;
  SS.boxMesh.position.set(me.x, 0.85, me.z);
  me.mesh.visible = !(SS.boxT > 0);
  // 발소리: 뛰거나, 삐걱 마루를 살금살금이 아니게 밟으면 소리가 나요
  SS.stepT -= dt;
  if (moving && !SS.sneak && SS.stepT <= 0) {
    SS.stepT = 0.45;
    const quiet = (1 - 0.2 * ssTal('shoes')) * ((SS.mission.rule && SS.mission.rule.noise) || 1);
    const creak = tile === 'n';
    ssNoise(me.x, me.z, (creak ? 9 : 4.2) * quiet);
    if (creak) { Snd.tick(); emit(me.x, 0.2, me.z, 0xb45309, 4, 2, 0.4); }
  }
  SS.lasers.forEach(l => {
    l.on = SS.jamT <= 0 && (SS.t + l.phase) % 3.6 < 2;
    l.mesh.visible = l.on;
    if (l.on && SS.grace <= 0 && Math.abs(me.x - l.x) < 0.9 && Math.abs(me.z - l.z) < 0.9) ssAlarm(l.x, l.z, '레이저에 닿았어요');
  });
  for (let i = SS.smokes.length - 1; i >= 0; i--) {
    const s = SS.smokes[i];
    s.t -= dt;
    s.mesh.rotation.y += dt;
    if (s.t <= 0) { SS.group.remove(s.mesh); SS.smokes.splice(i, 1); SS.coneAcc = 1; }
  }
  for (let i = SS.fx.length - 1; i >= 0; i--) {
    SS.fx[i].t -= dt;
    if (SS.fx[i].t <= 0) { SS.group.remove(SS.fx[i].mesh); SS.fx.splice(i, 1); }
  }
  SS.coneAcc += dt;
  const redraw = SS.coneAcc >= 0.08;
  if (redraw) SS.coneAcc = 0;
  for (let i = 0; i < SS.guards.length && SS.on; i++) {
    const g = SS.guards[i];
    ssGuardUpdate(g, dt);
    if (!SS.on) return;
    if (g.bait && g.state !== 'chase' && Math.hypot(g.x - g.bait.x, g.z - g.bait.z) < 2.3) {
      g.state = 'eat';
      g.timer = 8;
      g.bait = null;
      g.path = [];
      g.goal = null;
    }
    ssGuardDraw(g, dt, redraw);
  }
  if (SS.on) ssItemsUpdate(dt);
}

/* ============================================================
   🕶️ 잠입 수사 — 화면 (HUD · 조작 · 카메라 · 미니맵)
   ============================================================ */
const SsUI = { box: null, info: null, meter: null, sneak: null, zoom: null, quit: null };
function ssBuildHud() {
  const hud = document.getElementById('hud');
  if (!hud || SsUI.box) return;
  SsUI.box = el('div', { id: 'ssHud', style: 'display:none' });
  const left = el('div', { style: 'position:absolute;left:10px;top:82px;width:min(210px,44vw);display:flex;flex-direction:column;gap:4px;z-index:6;pointer-events:none' });
  SsUI.meter = nwMeter('#f97316');
  SsUI.info = el('div', { style: 'font-size:12px;font-weight:800;background:#0f172acc;border-radius:8px;padding:5px 8px;line-height:1.6' });
  left.append(SsUI.meter.wrap, SsUI.info);
  const side = el('div', { style: 'position:absolute;right:136px;top:8px;z-index:7;display:flex;flex-direction:column;gap:6px;align-items:flex-end' });
  const button = (text, color) => el('button', { className: 'btn', style: 'min-height:44px;font-size:13px;white-space:nowrap;background:' + color }, text);
  SsUI.sneak = button('', '#334155');
  SsUI.swap = button('🔄 도구 바꾸기', '#334155');
  SsUI.use = button('', '#7c3aed');
  SsUI.zoom = button('🔍 시야', '#334155');
  SsUI.quit = button('🚪 철수', '#dc2626');
  side.append(SsUI.use, SsUI.sneak, SsUI.swap, SsUI.zoom, SsUI.quit);
  SsUI.side = side;
  SsUI.box.append(left, side);
  hud.appendChild(SsUI.box);
  const press = (b, fn) => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!UI.cur) fn(); });
  press(SsUI.use, ssUseGadget);
  press(SsUI.sneak, ssSneakToggle);
  press(SsUI.swap, ssCycleGadget);
  press(SsUI.zoom, ssZoom);
  SsUI.quit.onclick = () => openPanel('sneakquit');
}
function ssZoom() {
  S.ss.zoom = S.ss.zoom === 1 ? 1.3 : S.ss.zoom === 1.3 ? 0.8 : 1;
  persist();
}
function ssHudShow(on) {
  ssBuildHud();
  if (!SsUI.box) return;
  SsUI.box.style.display = on ? 'block' : 'none';
  UI.status.style.visibility = UI.lvl.style.visibility = UI.emoteBtn.style.visibility = on ? 'hidden' : '';
  const jump = document.querySelector('.ab');
  if (jump) jump.style.display = on ? 'none' : '';
  const touch = document.body.classList.contains('touch');
  // 터치 기기는 둥근 버튼을 쓰고, 마우스만 있으면 오른쪽 줄 버튼을 써요
  SsUI.use.style.display = SsUI.sneak.style.display = SsUI.swap.style.display = touch ? 'none' : '';
  const narrow = innerWidth < 560;
  SsUI.side.style.right = narrow ? '8px' : '136px';
  SsUI.side.style.top = narrow ? (S.set.minimap ? '306px' : '120px') : '8px';
  UI.role.style.maxWidth = on && narrow ? '36vw' : '58vw';
  UI.role.style.overflow = 'hidden';
  UI.role.style.whiteSpace = on && narrow ? 'nowrap' : '';
  if (!on) return;
  UI.role.textContent = '🕶️ 잠입 수사 · ' + SS.mission.n;
  UI.role.style.background = '#1f2937e6';
}
function ssButtonLabels() {
  const slot = SS.bag[SS.sel], g = ssGadget(slot.id);
  const labels = [g.e + '<br>×' + slot.n, SS.sneak ? '🤫<br>살금' : '🏃<br>빠름', '🔄<br>도구'];
  labels.forEach((t, i) => {
    const b = document.getElementById('btnA' + (i + 1));
    if (b && b.innerHTML !== t) b.innerHTML = t;
  });
  const set = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  set(SsUI.use, g.e + ' ' + g.n + ' ×' + slot.n);
  set(SsUI.sneak, SS.sneak ? '🤫 살금살금' : '🏃 빠르게');
}
function ssHudRefresh() {
  if (!SS.on || !SsUI.box) return;
  const worst = SS.guards.reduce((a, g) => Math.max(a, g.state === 'chase' ? 1 : g.meter), 0);
  nwMeterSet(SsUI.meter, worst, SS.hidden ? '🫥 숨었어요' : worst >= 1 ? '❗ 들켰어요!' : worst > 0.05 ? '👀 눈치채는 중' : '🌑 안전');
  let html = '💼 ' + SS.loot + '/' + SS.lootAll + ' · 💎 ' + SS.gems + '/' + SS.gemAll + (SS.keys ? ' · 🔑 ' + SS.keys : '') + '<br>' + '💗'.repeat(Math.max(0, SS.lives)) + (SS.alerted ? ' · 무발각 실패' : ' · 👻 무발각');
  if (SS.jamT > 0) html += '<br>📡 감시 장치 꺼짐 ' + Math.ceil(SS.jamT);
  if (SS.boxT > 0) html += '<br>📦 상자 ' + Math.ceil(SS.boxT);
  if (SS.freezeT > 0) html += '<br>⏱️ 멈춤 ' + Math.ceil(SS.freezeT);
  if (SsUI.info.innerHTML !== html) SsUI.info.innerHTML = html;
  ssButtonLabels();
}
function ssHeader() {
  UI.time.textContent = '⏱️ ' + Math.floor(SS.t) + 's';
  UI.alive.textContent = ssExitReady() ? '🚪 탈출구로 돌아가세요' : '💼 물건을 찾으세요 · 목표 ' + SS.mission.par + 's';
}
const _updateMeBase6 = updateMe;
updateMe = function (dt) {
  if (state !== 'sneak' || !SS.on) { _updateMeBase6(dt); return; }
  const a1 = SBX.eat('a1'), a2 = SBX.eat('a2'), a3 = SBX.eat('a3');
  SBX.yaw = 0;
  ssHeader();
  if (UI.cur) { me.spd = 0; return; }
  const mv = SBX.move();
  const speed = (SS.sneak ? 2.9 : 5.6) * (1 + 0.06 * ssTal('legs'));
  const pos = { x: me.x + mv.x * speed * dt, z: me.z + mv.z * speed * dt };
  SBX.collide(pos, walls, 0.6);
  me.x = pos.x;
  me.z = pos.z;
  me.y = 0;
  me.spd = mv.mag * speed;
  if (mv.mag > 0.1) me.mface = Math.atan2(mv.x, mv.z);
  me.face = me.mface;
  if (a1) ssUseGadget();
  if (a2) ssSneakToggle();
  if (a3) ssCycleGadget();
  ssUpdate(dt);
  if (!SS.on) return;
  SS.hudAcc += dt;
  if (SS.hudAcc >= 0.12) { SS.hudAcc = 0; ssHudRefresh(); }
};
const _updateCameraBase6 = updateCamera;
updateCamera = function () {
  if (state !== 'sneak' || !SS.on) { _updateCameraBase6(); return; }
  const k = S.ss.zoom || 1;
  // 세로 화면에서는 좌우가 좁으니 조금 더 높이 올라가요
  const tall = cam.aspect < 1 ? 1.3 : 1;
  // 지도 가운데 쪽을 함께 비춰서 멀리 있는 경비도 보이게 해요 (확대할수록 나를 따라가요)
  const follow = k < 1 ? 0.85 : k > 1 ? 0.25 : 0.5, tx = me.x * follow, tz = me.z * follow;
  cam.position.set(tx, 29 * k * tall, tz + 14 * k * tall);
  cam.lookAt(tx, 0, tz);
  applyShake(cam, 0.016);
};
const _clearRoundBase6 = clearRound;
clearRound = function () {
  if (SS.on) ssCleanup();
  _clearRoundBase6();
};
const _drawMinimapBase6 = drawMinimap;
drawMinimap = function () {
  _drawMinimapBase6();
  if (!SS.on) return;
  const g = UI.mini.getContext('2d'), k = UI.mini.width / (AR * 2);
  const dot = (o, color, s) => { g.fillStyle = color; g.fillRect((o.x + AR) * k - s / 2, (o.z + AR) * k - s / 2, s, s); };
  const colors = { loot: '#f59e0b', gem: '#38bdf8', key: '#fde047', exit: '#22c55e', crate: '#4ade80', switch: '#67e8f9', door: '#a16207' };
  SS.items.forEach(it => { if (!it.taken) dot(it, colors[it.type], it.type === 'gem' ? 3 : 5); });
  SS.guards.forEach(o => {
    dot(o, o.kind === 'camera' ? '#c4b5fd' : '#ef4444', 4.5);
    if (!ssTal('eyes') || !o.cone.visible) return;
    g.strokeStyle = '#fde04799';
    g.beginPath();
    g.moveTo((o.x + AR) * k, (o.z + AR) * k);
    g.lineTo((o.x + Math.sin(o.face) * o.range + AR) * k, (o.z + Math.cos(o.face) * o.range + AR) * k);
    g.stroke();
  });
  dot(me, '#22d3ee', 5);
};

/* ============================================================
   🕶️ 잠입 수사 — 패널 (임무 · 오늘 · 도구 · 특기 · 전시실 · 도감 · 기록)
   ============================================================ */
let ssTab = 'mission';
let ssPick = 'bakery';
const SS_TABS = [['mission', '🗺️ 임무'], ['daily', '📅 오늘'], ['bag', '🎒 도구'], ['skill', '🌑 특기'], ['hall', '🏛️ 전시실'], ['dex', '📖 도감'], ['rec', '📊 기록']];
function ssStarText(bits) { return [1, 2, 4].map(b => (bits & b) ? '⭐' : '☆').join(''); }
function ssMissionsHtml() {
  return '<div style="font-size:12px;opacity:.8">⭐ 성공 · ⭐ 한 번도 안 들키기 · ⭐ 보석 전부</div>' + SS_MISSIONS.map((m, i) => {
    const open = ssMissionOpen(i), best = S.ss.best[m.id];
    const info = open
      ? '<b>' + (i + 1) + '. ' + m.e + ' ' + m.n + '</b> ' + ssStarText(S.ss.stars[m.id] | 0) + (S.ss.fast[m.id] ? ' ⚡' : '') +
        '<div style="font-size:12px;opacity:.75">목표 ' + m.par + '초' + (best ? ' · 최고 ' + best + '초' : '') + ' · 첫 성공 🪙 ' + m.coins + '</div>'
      : '<b>' + (i + 1) + '. 🔒 잠긴 임무</b><div style="font-size:12px;opacity:.6">앞 임무를 성공하면 열려요</div>';
    return nwBox(nwRow(info, nwBtn('g', 'data-ssm="' + m.id + '"', '살펴보기', !open)));
  }).join('');
}
function ssDailyHtml() {
  const m = ssDailyMission(today()), done = S.ss.day.done === m.date;
  const alive = done || S.ss.day.done === ssYesterday(m.date);
  return nwBox('<b>' + m.e + ' ' + m.n + '</b><div style="font-size:13px;margin:5px 0">' + m.story + '</div>' +
    '<div style="font-size:12px;opacity:.8">기본 🪙 ' + m.coins + ' + 연속 보너스(최대 70) + 무발각 40 + 보석 30</div>' +
    '<div style="font-size:13px;margin:6px 0">🔥 연속 ' + (alive ? S.ss.day.streak : 0) + '일 ' + (done ? '· ✅ 오늘 보상 받음' : '') + '</div>' +
    nwBtn('g', 'data-ssm="daily"', done ? '연습으로 다시 하기' : '살펴보기'));
}
function ssBagHtml() {
  return '<div style="font-size:12px;opacity:.8">임무에 가져갈 도구를 2개까지 골라요. 모은 별 ⭐ ' + ssStarTotal() + '</div>' + SS_GADGETS.map(g => {
    const open = ssGadgetOpen(g), on = S.ss.bag.includes(g.id);
    const info = '<b>' + g.e + ' ' + g.n + '</b><div style="font-size:12px;opacity:.8">' + g.d + '</div>';
    return nwBox(nwRow(info, nwBtn(on ? 'g' : '', 'data-ssg="' + g.id + '"', !open ? '⭐ ' + g.need : on ? '✓ 챙김' : '챙기기', !open)));
  }).join('');
}
function ssSkillHtml() {
  return '<div style="font-size:13px">🎖️ 쓸 수 있는 잠입 배지 <b>' + ssBadges() + '</b> <small style="opacity:.7">(새 별 1개 = 배지 1개)</small></div>' + SS_SKILLS.map(t => {
    const lv = ssTal(t.id), full = lv >= t.max;
    const info = '<b>' + t.e + ' ' + t.n + '</b> <small>Lv.' + lv + '/' + t.max + '</small><div style="font-size:12px;opacity:.8">' + t.d(lv) + (full ? '' : ' → ' + t.d(lv + 1)) + '</div>' + bar(lv / t.max * 100, '#a78bfa');
    return nwBox(nwRow(info, nwBtn('o', 'data-sst="' + t.id + '"', full ? '최대' : '🎖️ ' + ssTalCost(t), full || ssBadges() < ssTalCost(t))));
  }).join('');
}
function ssHallHtml() {
  return SS_SETS.map(set => {
    const items = set.ids.map(id => {
      const m = SS_MISSIONS.find(x => x.id === id), got = S.ss.stars[id] & 1;
      return '<div style="font-size:12px;margin:4px 0;opacity:' + (got ? 1 : 0.5) + '">' + (got ? m.relic.e + ' <b>' + m.relic.n + '</b> · ' + m.relic.d : '❔ ??? · ' + m.n + ' 임무에서 되찾아요') + '</div>';
    }).join('');
    return nwBox('<b>' + set.n + '</b> <small>' + (S.ss.sets[set.id] ? '완성 ✓' : '완성 보상 🪙 ' + set.coins) + '</small>' + items);
  }).join('');
}
function ssDexHtml() {
  return Object.keys(SS_GUARDS).map(k => {
    const d = SS_GUARDS[k];
    if (!S.ss.seen[k]) return nwBox('<b>❔ ???</b><div style="font-size:12px;opacity:.6">아직 만난 적이 없어요</div>');
    return nwBox('<b>' + d.e + ' ' + d.n + '</b><div style="font-size:12px;opacity:.85">' + d.d + '</div><div style="font-size:12px;color:#7dd3fc">시야 거리 ' + d.range + ' · 시야각 ' + d.half * 2 + '°' + (d.hear ? ' · 청각 ×' + d.hear : '') + '</div>');
  }).join('');
}
function ssRecordHtml() {
  const s = S.ss.stat;
  const rows = [['출동', s.runs], ['성공', s.clears], ['무발각 성공', s.ghost], ['붙잡힘', s.caught], ['모은 보석', s.gems], ['쓴 도구', s.gadgets], ['옷장에 숨기', s.hides], ['오늘의 임무 성공', s.daily]];
  let h = '<table style="width:100%;font-size:13px">' + rows.map(r => '<tr><td style="opacity:.75">' + r[0] + '</td><td style="text-align:right"><b>' + r[1] + '</b></td></tr>').join('') + '</table><hr style="opacity:.2">';
  if (!S.ss.log.length) return h + '<p style="font-size:13px;opacity:.7">아직 수사 기록이 없어요.</p>';
  return h + S.ss.log.map(l => '<div style="font-size:12px;margin:3px 0">' + (l.ok ? '🏆' : '🚨') + ' ' + escapeHtml(l.n) + ' · ⭐' + (l.s | 0) + ' · ' + (+l.t || 0) + '초 <small style="opacity:.6">' + escapeHtml(l.d) + '</small></div>').join('');
}
function ssQuery(sel, fn) { UI.panelBox.querySelectorAll(sel).forEach(b => b.onclick = () => fn(b.dataset)); }
function renderSneak() {
  if (SS.on) { renderSneakQuit(); return; }
  let h = panelHead('🕶️ 잠입 수사 <small style="opacity:.8">⭐ ' + ssStarTotal() + '/' + SS_MISSIONS.length * 3 + '</small>');
  h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px">' + SS_TABS.map(t => nwBtn(ssTab === t[0] ? 'g' : '', 'data-sstab="' + t[0] + '"', t[1])).join('') + '</div>';
  h += ({ mission: ssMissionsHtml, daily: ssDailyHtml, bag: ssBagHtml, skill: ssSkillHtml, hall: ssHallHtml, dex: ssDexHtml, rec: ssRecordHtml }[ssTab] || ssMissionsHtml)();
  UI.panelBox.innerHTML = h;
  bindClose();
  ssQuery('[data-sstab]', d => { ssTab = d.sstab; Snd.click(); renderSneak(); });
  ssQuery('[data-ssm]', d => { ssPick = d.ssm; openPanel('sneakbrief'); });
  ssQuery('[data-ssg]', d => { ssBagToggle(d.ssg); renderSneak(); });
  ssQuery('[data-sst]', d => { ssLearn(d.sst); renderSneak(); });
}
// 작전 지도: 벽 · 목표 · 경비의 순찰 길을 미리 보여 줘요
function ssDrawPlan(canvas, mission) {
  const g = canvas.getContext('2d'), s = canvas.width / SS_COLS;
  const paint = { T: '#e2e8f0', v: '#f472b6', '#': '#64748b', S: '#22d3ee', X: '#22c55e', L: '#f59e0b', g: '#38bdf8', K: '#fde047', D: '#a16207', h: '#7c3aed', z: '#ef4444', W: '#06b6d4', n: '#78350f', c: '#4ade80' };
  const mid = (cx, cy) => [(cx + 0.5) * s, (cy + 0.5) * s];
  g.fillStyle = '#0f172a';
  g.fillRect(0, 0, canvas.width, canvas.height);
  mission.map.forEach((row, cy) => {
    for (let cx = 0; cx < row.length; cx++) {
      const color = paint[row[cx]];
      if (!color) continue;
      const pad = row[cx] === '#' ? 0.5 : s * 0.2;
      g.fillStyle = color;
      g.fillRect(cx * s + pad, cy * s + pad, s - pad * 2, s - pad * 2);
    }
  });
  mission.guards.forEach(spec => {
    const start = spec.path ? spec.path[0] : [spec.x, spec.y];
    if (spec.path) {
      g.strokeStyle = '#f8717188';
      g.lineWidth = 2;
      g.setLineDash([4, 3]);
      g.beginPath();
      g.moveTo(...mid(start[0], start[1]));
      let prev = { x: start[0], y: start[1] };
      spec.path.slice(1).concat([start]).forEach(wp => {
        const next = { x: wp[0], y: wp[1] };
        ssPath(mission.map, {}, prev, next).forEach(p => { const c = ssCell(p.x, p.z); g.lineTo(...mid(c.x, c.y)); });
        prev = next;
      });
      g.stroke();
      g.setLineDash([]);
    }
    g.font = Math.floor(s * 0.9) + 'px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(SS_GUARDS[spec.t].e, ...mid(start[0], start[1]));
  });
}
function renderSneakBrief() {
  const m = ssMissionById(ssPick);
  if (!m) { renderSneak(); return; }
  let h = panelHead(m.e + ' ' + m.n);
  h += '<div style="font-size:13px;line-height:1.6">' + m.story + '<br><span style="color:#fde047">💡 ' + m.tip + '</span></div>';
  h += '<canvas id="ssPlan" width="300" height="260" style="display:block;margin:8px auto;max-width:100%;border-radius:8px"></canvas>';
  h += '<div style="font-size:11px;opacity:.8;text-align:center">🟦 시작/보석 · 🟩 탈출구 · 🟧 목표 · 🟪 옷장 · 🟨 열쇠 · 🟥 레이저 · 점선 = 순찰 길</div>';
  h += '<div style="font-size:13px;margin:6px 0">가져갈 도구: ' + S.ss.bag.filter(id => ssGadgetOpen(ssGadget(id))).map(id => ssGadget(id).e + ' ' + ssGadget(id).n).join(' · ') + '</div>';
  h += '<div style="display:flex;gap:6px;flex-wrap:wrap">' + nwBtn('g', 'id="ssGo"', '🕶️ 잠입 시작') + nwBtn('', 'id="ssBagGo"', '🎒 도구 바꾸기') + nwBtn('', 'id="ssBack"', '↩ 목록') + '</div>';
  UI.panelBox.innerHTML = h;
  bindClose();
  ssDrawPlan($('ssPlan'), m);
  $('ssGo').onclick = () => ssStart(m.id);
  $('ssBagGo').onclick = () => { ssTab = 'bag'; openPanel('sneak'); };
  $('ssBack').onclick = () => openPanel('sneak');
}
function renderSneakQuit() {
  if (!SS.on) { closePanel(); return; }
  UI.panelBox.innerHTML = panelHead('⏸️ 잠시 멈춤') + '<p style="font-size:14px">창이 열려 있는 동안은 모두 멈춰 있어요. 철수하면 이번 판 보상은 없어요.</p><p style="font-size:13px;color:#fde047">💡 ' + SS.mission.tip + '</p>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap">' + nwBtn('g', 'id="ssResume"', '▶ 계속하기') + nwBtn('o', 'id="ssRetry"', '🔁 처음부터') + nwBtn('r', 'id="ssLeave"', '🚪 철수하기') + '</div>';
  bindClose();
  $('ssResume').onclick = closePanel;
  $('ssRetry').onclick = () => { const id = SS.mission.id; ssCleanup(); enterHub(); ssStart(id); };
  $('ssLeave').onclick = () => { closePanel(); ssFinish(false, 'quit'); };
}
function renderSneakEnd() {
  const r = SS.result;
  if (!r) { renderSneak(); return; }
  let h = panelHead(r.ok ? '🏆 임무 성공!' : r.quit ? '🚪 철수' : '🚨 임무 실패');
  h += '<div style="font-size:14px;line-height:1.8">' + r.mission.e + ' ' + r.mission.n;
  if (r.ok) {
    h += '<br><span style="font-size:22px">' + ssStarText(r.bits) + '</span><br>⏱️ ' + r.time + '초' + (r.record ? ' · 새 기록!' : '') + (r.fast ? ' · ⚡ 번개 메달' : '') + '<br>💎 보석 ' + r.gems + '/' + r.gemAll + ((r.bits & 2) ? ' · 👻 한 번도 안 들켰어요' : r.guided ? ' · 🧭 길잡이를 써서 👻 별은 없어요' : '') + '<br>🪙 <b>+' + r.coins + '</b>';
    if (r.note) h += '<br><small style="opacity:.8">' + r.note + '</small>';
    if (r.mission.id !== 'daily') h += '<br><small>' + r.mission.relic.e + ' ' + r.mission.relic.n + ' 을(를) 전시실에 돌려놓았어요</small>';
  } else if (!r.quit) h += '<br>' + r.why + '<br><span style="color:#fde047;font-size:13px">💡 ' + r.mission.tip + '</span>';
  h += '</div>';
  const i = SS_MISSIONS.findIndex(m => m.id === r.mission.id);
  const next = r.ok && i >= 0 ? SS_MISSIONS[i + 1] : null;
  h += '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">' + (next ? nwBtn('g', 'id="ssNext"', '▶ 다음 임무') : '') + nwBtn('o', 'id="ssAgain"', '🔁 다시 하기') + nwBtn('', 'id="ssDesk"', '🗺️ 임무 목록') + '</div>';
  UI.panelBox.innerHTML = h;
  bindClose();
  if (next) $('ssNext').onclick = () => { ssPick = next.id; openPanel('sneakbrief'); };
  $('ssAgain').onclick = () => ssStart(r.mission.id);
  $('ssDesk').onclick = () => { ssTab = 'mission'; openPanel('sneak'); };
}
MENU_ITEMS.push(['sneak', '🕶️', '잠입 수사']);
PANEL_EXT.sneak = renderSneak;
PANEL_EXT.sneakbrief = renderSneakBrief;
PANEL_EXT.sneakquit = renderSneakQuit;
PANEL_EXT.sneakend = renderSneakEnd;
const _renderMenuBase6 = renderMenu;
renderMenu = function () {
  _renderMenuBase6();
  const ready = S.ss.day.done !== today() || SS_SKILLS.some(t => ssTal(t.id) < t.max && ssBadges() >= ssTalCost(t));
  const b = UI.panelBox.querySelector('[data-m="sneak"]');
  if (ready && b) b.insertAdjacentHTML('beforeend', ' <span style="color:#a78bfa">●</span>');
};

// 접속 직후 잠입을 시작하면 마을 튜토리얼이 화면을 가리지 않게 해요
const _tutStartBase = tutStart;
tutStart = function (force) {
  if (SS.on) return;
  _tutStartBase(force);
};

// ---------- 로비 발판 · 업적 · 칭호 · 팁 · 소식 ----------
HUB_PADS.push({ id: 'sneak', x: 0, z: -18, r: 2.6, color: 0x64748b, label: '🕶️ 잠입 수사' });
const _onPadBase6 = onPad;
onPad = function (id) {
  if (id !== 'sneak') { _onPadBase6(id); return; }
  Snd.click();
  openPanel('sneak');
};
ACHIEVEMENTS.push(
  { id: 'a_ss_first', t: '첫 잠입 성공', test: s => s.ss.stat.clears >= 1, r: 50 },
  { id: 'a_ss_ghost', t: '무발각 성공 5번', test: s => s.ss.stat.ghost >= 5, r: 200 },
  { id: 'a_ss_half', t: '잠입 임무 7곳 성공', test: s => SS_MISSIONS.filter(m => s.ss.stars[m.id] & 1).length >= 7, r: 300 },
  { id: 'a_ss_all', t: '괴도의 은신처까지 모두 성공', test: s => SS_CH1.every(m => s.ss.stars[m.id] & 1), r: 900 },
  { id: 'a_ss_star', t: '잠입 별 전부 모으기', test: s => SS_CH1.every(m => ssBitCount(s.ss.stars[m.id] | 0) === 3), r: 2000 },
  { id: 'a_ss_gem', t: '잠입 보석 100개', test: s => s.ss.stat.gems >= 100, r: 250 },
  { id: 'a_ss_day', t: '오늘의 임무 7번 성공', test: s => s.ss.stat.daily >= 7, r: 350 },
  { id: 'a_ss_skill', t: '잠입 특기 하나 끝까지 배우기', test: s => SS_SKILLS.some(t => (s.ss.tal[t.id] | 0) >= t.max), r: 150 }
);
TITLES.push(
  { n: '그림자 탐정', cond: '무발각 성공 10번', test: s => s.ss.stat.ghost >= 10 },
  { n: '괴도 잡는 사람', cond: '괴도의 은신처 성공', test: s => (s.ss.stars.lair & 1) === 1 }
);
TIPS.gen.push(
  '🕶️ 로비 북쪽 회색 발판에서 잠입 수사를 시작해요.',
  '🤫 잠입 중 살금살금 걸으면 발소리가 나지 않고 덜 들켜요.'
);
NEWS.unshift({ v: '3.3', d: '잠입 수사', t: '🕶️ 숨바꼭질 잠입 모드가 생겼어요',
  body: '경비의 시선을 피해 괴도가 숨긴 마을 물건을 되찾아요. 임무 14곳과 날마다 바뀌는 오늘의 임무, 경비 6종, 도구 6종, 특기 6종, 전시실이 있어요.' });

/* ============================================================
   🕳️ 잠입 2장 장치 — 김 배관 · 환풍구 · 정찰 드론
   ============================================================ */
const SS_STEAM_CYCLE = 4, SS_STEAM_ON = 2;
function ssSteamOn(cx, cy, t) { return (t + ((cx + cy) % 2) * SS_STEAM_ON) % SS_STEAM_CYCLE < SS_STEAM_ON; }
function ssSteamMake(p, cx, cy) {
  ssMesh(SS_GEO.pad, ssMat(0x64748b), p.x, 0.05, p.z);
  const cloud = ssMesh(SS_GEO.smoke, ssMat(0xf1f5f9, 0.42), p.x, 1, p.z);
  cloud.scale.set(0.46, 0.5, 0.46);
  SS.steam.push({ cx, cy, mesh: cloud });
}
function ssVentMake(p) {
  const g = new T.Group();
  g.position.set(p.x, 0, p.z);
  ssMesh(SS_GEO.pad, ssMat(0xdb2777), 0, 0.05, 0, g);
  [-0.5, 0, 0.5].forEach(z => ssMesh(SS_GEO.plank, ssMat(0x1e293b), 0, 0.13, z, g).scale.set(0.6, 1, 0.5));
  SS.group.add(g);
  ssLabel('🕳️ 환풍구', '#f9a8d4', 0, 2.2, 0, g);
  return g;
}
function ssDroneMesh() {
  const g = new T.Group();
  ssMesh(SS_GEO.lens, ssMat(0x475569), 0, 3.1, 0, g).scale.set(1.8, 0.8, 1.1);
  [[-0.8, -0.7], [0.8, -0.7], [-0.8, 0.7], [0.8, 0.7]].forEach(([x, z]) => ssMesh(SS_GEO.pad, ssMat(0x94a3b8), x, 3.35, z, g).scale.set(0.45, 0.6, 0.45));
  ssMesh(SS_GEO.bite, ssMat(0xef4444), 0, 2.85, 0.35, g).scale.set(0.5, 0.5, 0.5);
  return g;
}
// 지도에서 짝이 되는 환풍구 칸을 찾아요 (한 지도에 두 곳)
function ssVentPair(grid, cx, cy) {
  for (let y = 0; y < grid.length; y++) for (let x = 0; x < grid[y].length; x++) if (grid[y][x] === 'v' && (x !== cx || y !== cy)) return { x, y };
  return null;
}
function ssVentUse(it) {
  if (SS.ventCd > 0) return;
  const c = ssCell(it.x, it.z), pair = ssVentPair(SS.grid, c.x, c.y);
  if (!pair) return;
  const to = ssWorld(pair.x, pair.y);
  emit(me.x, 0.6, me.z, 0xf472b6, 10, 3, 0.5);
  me.x = to.x;
  me.z = to.z;
  SS.ventCd = 1;
  Snd.tele();
}
// 환풍구에서 한 번 벗어나야 다시 탈 수 있어요
function ssVentCheck(it) {
  const d = Math.hypot(me.x - it.x, me.z - it.z);
  if (d < 0.9 && SS.ventCd <= 0) ssVentUse(it);
  else if (d < 2) SS.ventCd = Math.max(SS.ventCd, 0.05);
}

/* ============================================================
   🧠 잠입 풀이기 — 들키지 않고 깨는 길이 정말 있는지 계산해요
   경비가 아무것도 눈치채지 못하면 움직임이 늘 같으므로, 시간을 한 칸씩 늘려 가며
   살금살금 걷는 내가 갈 수 있는 모든 자리를 살펴봐요. 오늘의 임무와 🧭 길잡이가 써요.
   ============================================================ */
const SS_SOLVE = { dt: 1 / 60, frames: 62, subs: 8, steps: 170, daily: 130 };
function ssSimGuard(spec, rule) {
  const def = SS_GUARDS[spec.t], cell = spec.path ? spec.path[0] : [spec.x, spec.y], p = ssWorld(cell[0], cell[1]);
  const face = spec.t === 'camera' ? spec.a0 : spec.dirs ? spec.dirs[0] : spec.dir || 0;
  return {
    kind: spec.t, def, spec, x: p.x, z: p.z, face: face * Math.PI / 180, range: def.range * (rule.range || 1),
    walk: def.walk * (rule.walk || 1), wp: 1, hold: spec.hold || 0, turn: 0, sweep: 1, timer: 0, path: [], goal: null,
    state: spec.t === 'sleeper' ? 'sleep' : 'idle'
  };
}
// 조용할 때의 움직임만 흉내 내요 (실제 게임 함수와 같은 것을 써요)
function ssSimStep(g, dt) {
  if (g.state === 'sleep') return;
  if (g.kind !== 'camera') { ssRoutine(g, dt); return; }
  const a0 = g.spec.a0 * Math.PI / 180, span = ((g.spec.a1 - g.spec.a0 + 360) % 360) * Math.PI / 180;
  ssSweep(g, dt, a0, span);
}
// 시야 검사는 아주 자주 불려서 객체를 만들지 않아요
function ssSimBlocked(grid, open, x, z, t) {
  const cx = Math.round(x / SS_CELL + (SS_COLS - 1) / 2), cy = Math.round(z / SS_CELL + (SS_ROWS - 1) / 2);
  const row = grid[cy], ch = (row && row[cx]) || '#';
  if (ch === '#') return true;
  if (ch === 'D') return !open[cx + ',' + cy];
  return ch === 'T' && ssSteamOn(cx, cy, t);
}
function ssSimSeen(grid, open, snap, guards, px, pz, t) {
  for (let i = 0; i < guards.length; i++) {
    const g = guards[i];
    if (g.state === 'sleep') continue;
    const gx = snap[i * 3], gz = snap[i * 3 + 1], dx = px - gx, dz = pz - gz, d = Math.hypot(dx, dz);
    if (d > g.range + 0.6) continue;
    if (ssAngleGap(Math.atan2(dx, dz), snap[i * 3 + 2]) > (g.def.half + 4) * Math.PI / 180) continue;
    if (g.kind === 'drone') return true;
    const n = Math.ceil(d / 0.5);
    let clear = true;
    for (let k = 1; k < n && clear; k++) if (ssSimBlocked(grid, open, gx + dx * k / n, gz + dz * k / n, t)) clear = false;
    if (clear) return true;
  }
  return false;
}
// opt: guards(지금 경비들) · t0(지금 시각) · from(지금 칸) · taken(이미 주운 것) · open(이미 연 문)
function ssSolve(mission, opt) {
  opt = opt || {};
  const grid = mission.map, rule = mission.rule || {}, open = Object.assign({}, opt.open);
  const items = [], lasers = [], t0 = opt.t0 || 0;
  let start = null, exit = -1;
  grid.forEach((row, y) => {
    for (let x = 0; x < SS_COLS; x++) {
      const ch = row[x], c = y * SS_COLS + x, key = x + ',' + y;
      if (ch === 'S') start = c;
      else if (ch === 'X') exit = c;
      else if (ch === 'L' || ch === 'K') items.push({ c, ch, key, x, y, bit: 1 << items.length });
      else if (ch === 'D' && !open[key]) items.push({ c, ch, key, x, y, bit: 1 << items.length });
      else if (ch === 'z') lasers.push({ x: ssWorld(x, y).x, z: ssWorld(x, y).z, phase: (x * 7 + y * 3) % 5 * 0.4 });
    }
  });
  if (opt.from) start = opt.from.y * SS_COLS + opt.from.x;
  let mask0 = 0, keysHeld = opt.keys || 0;
  items.forEach(it => { if (opt.taken && opt.taken[it.key]) mask0 |= it.bit; });
  const lootAll = items.reduce((a, it) => a | (it.ch === 'L' ? it.bit : 0), 0);
  const popKeys = m => items.reduce((a, it) => a + ((m & it.bit) && it.ch === 'K' ? 1 : (m & it.bit) && it.ch === 'D' ? -1 : 0), 0);
  const base = popKeys(mask0);
  // 경비 흉내: 진짜 게임 함수가 SS.grid 를 읽으므로 잠깐 바꿔 끼워요
  const keep = { grid: SS.grid, doors: SS.doors };
  SS.grid = grid;
  SS.doors = open;
  try {
    const guards = opt.guards || mission.guards.map(spec => ssSimGuard(spec, rule));
    const frames = [];
    const snapshot = () => {
      const a = new Float32Array(guards.length * 3);
      guards.forEach((g, i) => { a[i * 3] = g.x; a[i * 3 + 1] = g.z; a[i * 3 + 2] = g.face; });
      return a;
    };
    let simmed = 0;
    frames.push(snapshot());
    const perSub = SS_SOLVE.frames / SS_SOLVE.subs;
    const frameAt = k => {
      while (frames.length <= k) {
        const until = Math.round(frames.length * perSub);
        while (simmed < until) { guards.forEach(g => ssSimStep(g, SS_SOLVE.dt)); simmed++; }
        frames.push(snapshot());
      }
      return frames[k];
    };
    const tau = SS_SOLVE.frames * SS_SOLVE.dt;
    // 한 걸음(a → b) 동안 여러 번 검사해요 (틈이 길면 그 사이에 경비가 눈치챌 수 있어요)
    const safe = (step, a, b, mask, hiding) => {
      const ax = a % SS_COLS, ay = (a / SS_COLS) | 0, bx = b % SS_COLS, by = (b / SS_COLS) | 0;
      const p = ssWorld(ax, ay), q = ssWorld(bx, by), jump = Math.abs(ax - bx) + Math.abs(ay - by) > 1;
      items.forEach(it => { if (it.ch === 'D') open[it.key] = (mask & it.bit) || (opt.open && opt.open[it.key]) ? 1 : 0; });
      for (let s = 1; s <= SS_SOLVE.subs; s++) {
        const f = s / SS_SOLVE.subs, x = jump ? q.x : p.x + (q.x - p.x) * f, z = jump ? q.z : p.z + (q.z - p.z) * f;
        const k = step * SS_SOLVE.subs + s, t = t0 + step * tau + f * tau, snap = frameAt(k);
        if (lasers.some(l => Math.abs(x - l.x) < 1 && Math.abs(z - l.z) < 1 && (t + l.phase) % 3.6 < 2)) return false;
        if (hiding) continue;
        if (ssSimSeen(grid, open, snap, guards, x, z, t)) return false;
      }
      return true;
    };
    // 도착하는 순간부터 보이는 칸은 어디서 오든 안 돼요. 먼저 걸러서 빨리 계산해요
    const landing = (step, c, mask) => {
      const q = ssWorld(c % SS_COLS, (c / SS_COLS) | 0), t = t0 + (step + 1) * tau;
      items.forEach(it => { if (it.ch === 'D') open[it.key] = (mask & it.bit) || (opt.open && opt.open[it.key]) ? 1 : 0; });
      return !ssSimSeen(grid, open, frameAt((step + 1) * SS_SOLVE.subs), guards, q.x, q.z, t);
    };
    const stateKey = (c, mask) => mask * 256 + c;
    let layer = new Map([[stateKey(start, mask0), { c: start, mask: mask0, prev: null }]]);
    for (let step = 0; step < (opt.steps || SS_SOLVE.steps); step++) {
      const next = new Map(), ends = new Map();
      for (const node of layer.values()) {
        const cx = node.c % SS_COLS, cy = (node.c / SS_COLS) | 0, here = grid[cy][cx];
        const moves = [[cx, cy], [cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]];
        if (here === 'v') { const v = ssVentPair(grid, cx, cy); if (v) moves.push([v.x, v.y]); }
        for (let m = 0; m < moves.length; m++) {
          const nx = moves[m][0], ny = moves[m][1], ch = ssTile(grid, nx, ny), c = ny * SS_COLS + nx;
          if (ch === '#') continue;
          const door = ch === 'D' && !open[nx + ',' + ny] ? items.find(it => it.c === c) : null;
          if (ch === 'D' && door && !(node.mask & door.bit) && !(opt.open && opt.open[door.key])) continue;
          let mask = node.mask;
          for (const it of items) {
            if (mask & it.bit) continue;
            if (it.c === c && it.ch !== 'D') mask |= it.bit;
          }
          for (const it of items) {
            if (it.ch !== 'D' || (mask & it.bit) || Math.abs(it.x - nx) + Math.abs(it.y - ny) !== 1) continue;
            if (keysHeld - base + popKeys(mask) > 0) mask |= it.bit;
          }
          const key = stateKey(c, mask);
          if (next.has(key)) continue;
          const hiding = m === 0 && ch === 'h';
          if (!hiding) {
            let ok = ends.get(key);
            if (ok === undefined) { ok = landing(step, c, node.mask); ends.set(key, ok); }
            if (!ok) continue;
          }
          if (!safe(step, node.c, c, node.mask, hiding)) continue;
          const made = { c, mask, prev: node, wait: m === 0 };
          if (c === exit && (mask & lootAll) === lootAll) {
            const path = [];
            for (let n = made; n; n = n.prev) path.push({ x: n.c % SS_COLS, y: (n.c / SS_COLS) | 0, wait: !!n.wait });
            path.reverse();
            return { path, steps: step + 1, time: (step + 1) * tau, tau };
          }
          next.set(key, made);
        }
      }
      if (!next.size) return null;
      layer = next;
    }
    return null;
  } finally {
    SS.grid = keep.grid;
    SS.doors = keep.doors;
  }
}

// ---------- 오늘의 임무: 풀 수 있는 지도만 내보내요 ----------
const SS_DAY_CACHE = {};
// 시작하자마자 몇 초 안에 들키는 자리는 안 돼요
function ssStartClear(mission) {
  let start = null;
  mission.map.forEach((row, y) => { const x = row.indexOf('S'); if (x >= 0) start = ssWorld(x, y); });
  const keep = { grid: SS.grid, doors: SS.doors };
  SS.grid = mission.map;
  SS.doors = {};
  const guards = mission.guards.map(spec => ssSimGuard(spec, mission.rule || {}));
  let clear = true;
  for (let f = 1; f <= 240 && clear; f++) {
    guards.forEach(g => ssSimStep(g, SS_SOLVE.dt));
    if (f % 8) continue;
    const snap = [];
    guards.forEach(g => snap.push(g.x, g.z, g.face));
    if (ssSimSeen(mission.map, {}, snap, guards, start.x, start.z, f * SS_SOLVE.dt)) clear = false;
  }
  SS.grid = keep.grid;
  SS.doors = keep.doors;
  return clear;
}
function ssDailyMission(date) {
  if (SS_DAY_CACHE[date]) return SS_DAY_CACHE[date];
  let mission = null;
  for (let salt = 0; salt < 40 && !mission; salt++) {
    const m = ssDailyBuild(date, salt);
    // 계속 못 찾으면 순찰 대원을 한 명씩 빼서 쉽게 만들어요
    for (let cut = salt < 14 ? 0 : salt < 26 ? 1 : 2; cut > 0; cut--) m.guards.splice(m.guards.findIndex(g => g.t === 'patrol'), 1);
    if (ssStartClear(m) && ssSolve(m, { steps: SS_SOLVE.daily })) { mission = m; mission.salt = salt; }
  }
  if (!mission) {
    mission = ssDailyBuild(date, 0);
    mission.guards = mission.guards.filter(g => g.t === 'camera').slice(0, 1);
    mission.salt = -1;
  }
  SS_DAY_CACHE[date] = mission;
  return mission;
}
// 로비에서 한가할 때 오늘의 지도를 미리 만들어 두면 창이 바로 열려요
setTimeout(() => { if (state === 'hub' && !UI.cur) ssDailyMission(today()); }, 9000);

/* ============================================================
   🧭 길잡이 — 지금 자리에서 안 들키고 가는 길을 파란 유령이 보여 줘요
   대신 이번 판의 '한 번도 안 들키기' 별과 보너스는 받지 못해요
   ============================================================ */
const SS_GUIDE_GEO = new T.CircleGeometry(0.34, 12);
function ssGuideStop() {
  const G = SS.guide;
  if (!G) return;
  SS.group && SS.group.remove(G.ghost, ...G.dots);
  SS.guide = null;
}
function ssGuideCalm() {
  if (SS.freezeT > 0 || SS.jamT > 0 || SS.smokes.length) return '도구 효과가 끝난 뒤에 눌러 주세요';
  if (SS.guards.some(g => g.kind !== 'camera' && g.state !== 'idle' && g.state !== 'sleep')) return '경비가 제자리로 돌아간 뒤에 눌러 주세요';
  return '';
}
function ssGuidePlan() {
  const guards = SS.guards.map(g => Object.assign(ssSimGuard(g.spec, SS.mission.rule || {}), {
    x: g.x, z: g.z, face: g.face, wp: g.wp, hold: g.hold, turn: g.turn, sweep: g.sweep, timer: g.timer,
    carry: g.carry, path: g.path.slice(), goal: g.goal && { x: g.goal.x, z: g.goal.z }, state: g.state
  }));
  const taken = {};
  SS.items.forEach(it => { if (it.taken && it.type !== 'gem') taken[it.key] = 1; });
  return ssSolve(SS.mission, { guards, t0: SS.t, from: ssCell(me.x, me.z), taken, open: SS.doors, keys: SS.keys });
}
function ssGuideAsk() {
  if (!SS.on) return false;
  if (!SS.guided && SS.guideAsk <= 0) {
    SS.guideAsk = 4;
    SBX.toast('🧭 길잡이를 쓰면 이번 판 👻 별은 못 받아요. 쓰려면 한 번 더!', '#fde047');
    return false;
  }
  const why = ssGuideCalm();
  if (why) { SBX.toast('🧭 ' + why); Snd.deny(); return false; }
  ssGuideStop();
  const plan = ssGuidePlan();
  if (!plan) { SBX.toast('🧭 지금 자리에서는 길이 안 보여요. 벽 뒤나 옷장에서 다시 눌러 보세요'); Snd.deny(); return false; }
  if (!SS.guided) { SS.guided = true; S.ss.stat.guides = (S.ss.stat.guides | 0) + 1; }
  const ghost = new T.Group();
  ssMesh(SS_GEO.lens, ssMat(0x22d3ee, 0.6), 0, 1.15, 0, ghost).scale.set(1.5, 2.3, 0.5);
  ssMesh(SS_GEO.bite, ssMat(0x22d3ee, 0.6), 0, 2.05, 0, ghost);
  SS.group.add(ghost);
  const dots = [];
  for (let i = 0; i < 7; i++) {
    const d = ssMesh(SS_GUIDE_GEO, ssMat(0x22d3ee, 0.75), 0, 0.14, 0);
    d.rotation.x = -Math.PI / 2;
    d.scale.setScalar(1 - i * 0.09);
    dots.push(d);
  }
  SS.guide = { plan, t0: SS.t, ghost, dots, says: '' };
  SBX.toast('🧭 파란 유령을 살금살금 따라가요. 유령이 서면 같이 기다려요', '#67e8f9');
  Snd.power();
  return true;
}
function ssGuideUpdate() {
  const G = SS.guide;
  if (!G) return;
  const path = G.plan.path, at = (SS.t - G.t0) / G.plan.tau, i = Math.floor(at);
  if (i >= path.length - 1) { ssGuideStop(); return; }
  const a = ssWorld(path[i].x, path[i].y), b = ssWorld(path[i + 1].x, path[i + 1].y);
  const jump = Math.abs(path[i].x - path[i + 1].x) + Math.abs(path[i].y - path[i + 1].y) > 1, f = jump ? 1 : at - i;
  G.ghost.position.set(a.x + (b.x - a.x) * f, 0, a.z + (b.z - a.z) * f);
  if (b.x !== a.x || b.z !== a.z) G.ghost.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
  G.says = path[i + 1].wait ? '✋ 유령과 함께 기다려요' : '👣 파란 유령을 따라가요';
  let n = i + 1, last = path[i];
  G.dots.forEach(d => {
    while (n < path.length && path[n].x === last.x && path[n].y === last.y) n++;
    d.visible = n < path.length;
    if (!d.visible) return;
    const w = ssWorld(path[n].x, path[n].y);
    d.position.set(w.x, 0.14, w.z);
    last = path[n];
  });
}

const _ssUpdateBase = ssUpdate;
ssUpdate = function (dt) {
  if (!SS.on || state !== 'sneak') return;
  if (SS.ventCd > 0) SS.ventCd -= dt;
  if (SS.guideAsk > 0) SS.guideAsk -= dt;
  SS.steam.forEach(s => {
    const on = ssSteamOn(s.cx, s.cy, SS.t);
    s.mesh.visible = on;
    if (on) s.mesh.rotation.y += dt * 1.5;
  });
  const alerted = SS.alerted;
  _ssUpdateBase(dt);
  if (!SS.on) return;
  if (SS.alerted && !alerted && SS.guide) { ssGuideStop(); SBX.toast('🧭 들켜서 길이 달라졌어요. 잠잠해지면 다시 눌러요'); }
  ssGuideUpdate();
};
const _ssCleanupBase = ssCleanup;
ssCleanup = function () {
  ssGuideStop();
  SS.steam = [];
  _ssCleanupBase();
};
const _ssBuildHudBase = ssBuildHud;
ssBuildHud = function () {
  const had = !!SsUI.box;
  _ssBuildHudBase();
  if (had || !SsUI.box) return;
  SsUI.guide = el('button', { className: 'btn', style: 'min-height:44px;font-size:13px;white-space:nowrap;background:#0e7490' }, '🧭 길잡이');
  SsUI.side.insertBefore(SsUI.guide, SsUI.quit);
  SsUI.guide.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!UI.cur) ssGuideAsk(); });
  SsUI.hint = el('div', { className: 'chip', style: 'left:50%;top:84px;transform:translateX(-50%);display:none;background:#155e75e6;white-space:nowrap' }, '');
  SsUI.box.appendChild(SsUI.hint);
};
const _ssHudRefreshBase = ssHudRefresh;
ssHudRefresh = function () {
  _ssHudRefreshBase();
  if (!SS.on || !SsUI.hint) return;
  const text = SS.guide ? SS.guide.says : '';
  SsUI.hint.style.display = text ? 'block' : 'none';
  if (SsUI.hint.textContent !== text) SsUI.hint.textContent = text;
};

// ---------- 2장 안내 (임무 목록 머리말) ----------
const _ssMissionsHtmlBase = ssMissionsHtml;
ssMissionsHtml = function () {
  const done = SS_MISSIONS.length - SS_CH1.length;
  const got = SS_MISSIONS.slice(SS_CH1.length).filter(m => S.ss.stars[m.id] & 1).length;
  const note = ssMissionOpen(SS_CH1.length) ? '🏰 2장 괴도의 별장 ' + got + '/' + done + ' · 목록 아래쪽' : '🏰 14번 임무를 성공하면 2장(김 배관·환풍구·드론)이 열려요';
  return nwBox('<div style="font-size:12px">' + note + '<br>🧭 막히면 임무 중에 <b>길잡이</b>를 눌러 보세요.</div>', 'background:#312e81') + _ssMissionsHtmlBase();
};
const _ssNormalizeBase = ssNormalize;
ssNormalize = function (raw) {
  const d = _ssNormalizeBase(raw);
  d.stat.guides = Math.max(0, (raw && raw.stat && raw.stat.guides) | 0);
  return d;
};
ACHIEVEMENTS.push(
  { id: 'a_ss_villa', t: '괴도의 별장 임무 모두 성공', test: s => SS_MISSIONS.every(m => s.ss.stars[m.id] & 1), r: 700 },
  { id: 'a_ss_drone', t: '천창 전망대 무발각 성공', test: s => ((s.ss.stars.skylight | 0) & 2) === 2, r: 150 }
);
TITLES.push({ n: '별장의 그림자', cond: '2장 모든 임무 성공', test: s => SS_MISSIONS.every(m => s.ss.stars[m.id] & 1) });

/* ============================================================
   🗣️ 추리 회의 — 쓰러진 사람을 발견하면 모여서 말하고, 투표로 살인자를 찾아요
   연습 경기 전용 모드. 봇은 실제로 본 것만 기억하고(살인자는 거짓말), 내 말도 투표에 영향을 줘요
   ============================================================ */
MODES.push({ id: 'meet', n: '🗣️ 추리 회의', w: 9, mu: 1, sh: 1, time: 210, spd: 1, desc: '쓰러진 사람을 발견하면 회의! 말을 듣고 투표로 살인자를 찾아요', rules: { meeting: true }, special: true });
const MEET_SIGHT = 14, MEET_COIN = 40;
const Meet = {
  force: false, open: false, t: 0, bodies: [], deaths: 0, acc: 0, cd: 0, bell: true, box: null,
  lines: [], shown: 0, lineT: 0, step: '', notes: [], notesOpen: false, truth: [], reporter: null, body: null, said: null, result: null, count: 0
};
function meetDefaults() { return { rounds: 0, meetings: 0, reports: 0, right: 0, wrong: 0, caught: 0, streak: 0, best: 0, framed: 0 }; }
function meetNormalize(raw) {
  const d = meetDefaults();
  if (raw && typeof raw === 'object') Object.keys(d).forEach(k => { d[k] = Math.max(0, Math.min(1e9, raw[k] | 0)); });
  return d;
}
Object.assign(S, { meet: meetDefaults() });
const _mergeSaveMeet = mergeSave;
mergeSave = function (save) {
  _mergeSaveMeet(save);
  S.meet = meetNormalize(save && save.meet);
};
function meetOn() { return rule('meeting') && state === 'play' && !netRound; }
function meetZone(x, z) {
  const t = AR / 3, ns = z < -t ? '북' : z > t ? '남' : '', ew = x < -t ? '서' : x > t ? '동' : '';
  return ns || ew ? ns + ew + '쪽' : '가운데';
}
// 두 점 사이에 벽이 없는지
function meetClear(a, b) {
  const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.8);
  for (let i = 1; i < n; i++) {
    const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n;
    if (walls.some(w => x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1)) return false;
  }
  return true;
}
function meetSees(p, o, range) { return Math.hypot(o.x - p.x, o.z - p.z) < range * (rule('dark') ? 0.5 : 1) && meetClear(p, o); }

// ---------- 기억: 봇은 본 사람을 시간과 함께 적어 둬요 ----------
function meetRemember() {
  const alive = alivePlayers();
  alive.forEach(p => {
    if (!p.mem) return;
    alive.forEach(o => {
      if (o === p || o.hidden || o.ghostT > 0 || !meetSees(p, o, MEET_SIGHT)) return;
      p.mem.push({ t: Meet.t, o, x: o.x, z: o.z });
    });
    if (p.mem.length > 160) p.mem.splice(0, p.mem.length - 160);
  });
}
function meetBegin() {
  Object.assign(Meet, { open: false, t: 0, bodies: [], deaths: 0, acc: 0, cd: 6, bell: true, said: null, result: null, count: 0, truth: [] });
  players.forEach(p => { p.mem = []; p.sawKiller = null; p.iSaid = null; });
  S.meet.rounds++;
  SBX.toast('🗣️ 쓰러진 사람 근처에서 📢 신고를 누르면 회의가 열려요', '#fde047');
}
function meetEnd() {
  Meet.open = false;
  Meet.bodies = [];
  if (Meet.box) Meet.box.style.display = 'none';
}
const _newRoundMeet = newRound;
newRound = function () {
  meetEnd();
  _newRoundMeet();
  spawnGrace();
  if (meetOn()) meetBegin();
};
// 시작하자마자 2초 만에 끝나지 않게, 봇은 잠깐 기다렸다가 공격해요
function spawnGrace() {
  if (state !== 'play') return;
  players.forEach(p => {
    if (p.isMe || rule('bomb')) return;
    if (isMurderer(p)) { p.cd = rand(6, 9); p.cd2 = rand(9, 14); p.cd3 = rand(8, 12); }
    else if (hasGun(p)) p.cd = rand(9, 12);
  });
}
const _clearRoundMeet = clearRound;
clearRound = function () {
  meetEnd();
  _clearRoundMeet();
};
const _detPickModeMeet = detPickMode;
detPickMode = function (rolled) {
  const forced = Meet.force;
  Meet.force = false;
  return forced ? MODES.find(m => m.id === 'meet') : _detPickModeMeet(rolled);
};
const _killMeet = kill;
kill = function (victim, by, how) {
  const was = victim.alive;
  _killMeet(victim, by, how);
  if (!meetOn() || !was || victim.alive) return;
  Meet.deaths++;
  Meet.bodies.push({ v: victim, x: victim.x, z: victim.z, t: Meet.t, killer: by || null, found: false });
  Meet.truth.push({ v: victim.name, k: by ? by.name : '', z: meetZone(victim.x, victim.z), t: Math.round(Meet.t) });
  if (!by) return;
  alivePlayers().forEach(p => {
    if (p.isMe || p === by || !meetSees(p, victim, MEET_SIGHT)) return;
    if (Math.random() < 0.55) p.sawKiller = { who: by, victim };
  });
};

// ---------- 회의 모드의 봇: 목격자 앞에서는 참고, 보안관은 본 사람만 쏴요 ----------
const _botAIMeet = botAI;
botAI = function (p, dt) {
  if (!meetOn()) { _botAIMeet(p, dt); return; }
  if (Meet.open) { p.spd = 0; return; }
  if (isMurderer(p)) {
    const prey = nearestOf(p, alivePlayers().filter(o => o !== p && !o.hidden));
    const watched = prey.o && alivePlayers().some(o => o !== p && o !== prey.o && meetSees(o, prey.o, 10));
    if ((watched || Meet.cd > 0) && stTime > 60) { botInnocent(p, dt); return; }
  } else if (hasGun(p)) {
    const seen = p.sawKiller && p.sawKiller.who;
    if (seen && seen.alive && meetSees(p, seen, 16)) botGunner(p, dt);
    else botInnocent(p, dt);
    return;
  }
  _botAIMeet(p, dt);
};

// ---------- 발견 / 신고 / 긴급 회의 ----------
function meetNearBody() { return Meet.bodies.find(b => !b.found && Math.hypot(b.x - me.x, b.z - me.z) < 5); }
function meetWatch(dt) {
  Meet.t += dt;
  if (Meet.cd > 0) Meet.cd -= dt;
  Meet.acc += dt;
  if (Meet.acc < 0.5) return;
  Meet.acc = 0;
  meetRemember();
  if (Meet.cd > 0) return;
  for (const b of Meet.bodies) {
    if (b.found || Meet.t - b.t < 2.5) continue;
    const who = alivePlayers().find(p => !p.isMe && !isMurderer(p) && meetSees(p, b, 6));
    if (who) { meetStart(who, b); return; }
  }
}
function meetReport() {
  const b = meetNearBody();
  if (!meetOn() || !me.alive || !b) return false;
  S.meet.reports++;
  meetStart(me, b);
  return true;
}
function meetBell() {
  if (!meetOn() || !me.alive || !Meet.bell) return false;
  if (Meet.cd > 0) { SBX.toast('🔔 잠시 뒤에 누를 수 있어요 (' + Math.ceil(Meet.cd) + '초)'); return false; }
  Meet.bell = false;
  meetStart(me, null);
  return true;
}
function meetFill(key, data) { return pick(MEET_LINES[key]).replace(/\{(\w)\}/g, (_, c) => data[c] ? data[c].name || data[c] : ''); }
// 시체가 생기기 앞뒤로 그 근처에서 본 사람
function meetNearSeen(p, body) {
  if (!body) return null;
  const hit = p.mem.filter(m => m.o !== body.v && m.o.alive && Math.abs(m.t - body.t) < 6 && Math.hypot(m.x - body.x, m.z - body.z) < 9);
  if (!hit.length) return null;
  hit.sort((a, b) => Math.abs(a.t - body.t) - Math.abs(b.t - body.t));
  return hit[0];
}
// 가장 오래 곁에서 본 사람 (알리바이)
function meetCompanion(p) {
  const count = new Map();
  p.mem.filter(m => Meet.t - m.t < 25 && m.o.alive && Math.hypot(m.x - p.x, m.z - p.z) < 9).forEach(m => count.set(m.o, (count.get(m.o) || 0) + 1));
  let best = null, n = 5;
  count.forEach((v, o) => { if (v > n) { n = v; best = o; } });
  return best;
}
// 한 사람의 발언: { p, text, sus(의심 대상), clear(감싸는 대상), w(무게) }
function meetStatement(p, body) {
  const v = body ? body.v : { name: '누군가' };
  const zone = meetZone(p.x, p.z);
  if (isMurderer(p)) {
    const others = alivePlayers().filter(o => o !== p);
    if (Math.random() < 0.55 && others.length) {
      // 거짓말: 시체 근처에 있던 사람이나 아무나를 몰아가요
      const near = meetNearSeen(p, body), k = near && Math.random() < 0.6 ? near.o : pick(others);
      const key = near && near.o === k ? 'near' : 'guess';
      return { p, sus: k, w: key === 'near' ? 2 : 1, text: meetFill(key, { k, v, z: body ? meetZone(body.x, body.z) : zone }) };
    }
    const friend = pick(others) || p;
    return { p, clear: friend, w: 1, text: meetFill('with', { f: friend, z: zone }) };
  }
  if (p.sawKiller && p.sawKiller.who.alive) {
    const k = p.sawKiller.who;
    return { p, sus: k, w: 5, text: meetFill('saw', { k, v: p.sawKiller.victim, z: meetZone(k.x, k.z) }) };
  }
  const near = meetNearSeen(p, body);
  if (near && Math.random() < 0.8) return { p, sus: near.o, w: 2, text: meetFill('near', { k: near.o, v, z: meetZone(near.x, near.z) }) };
  const friend = meetCompanion(p);
  if (friend) return { p, clear: friend, w: 1.5, text: meetFill('with', { f: friend, z: zone }) };
  if (p.persona && p.persona.id === 'chaotic') {
    const k = pick(alivePlayers().filter(o => o !== p));
    if (k) return { p, sus: k, w: 0.6, text: meetFill('guess', { k }) };
  }
  return { p, w: 0, text: meetFill('alone', { z: zone }) };
}
function meetStart(reporter, body) {
  if (Meet.open) return;
  Meet.open = true;
  Meet.count++;
  S.meet.meetings++;
  if (body) Meet.bodies.forEach(b => { b.found = true; });
  projectiles.forEach(p => scene.remove(p.m));
  projectiles.length = 0;
  Meet.reporter = reporter;
  Meet.body = body;
  Meet.notes = me.alive ? meetNotes(body) : [];
  Meet.notesOpen = false;
  const talkers = alivePlayers().filter(p => !p.isMe).sort(() => Math.random() - 0.5);
  Meet.lines = talkers.map(p => meetStatement(p, body));
  Object.assign(Meet, { shown: 0, lineT: 0.3, step: 'talk', said: null, result: null });
  Snd.warn();
  meetRender();
}

// ---------- 투표 ----------
// 발언을 모아 용의자 점수를 만들어요. voter 가 직접 본 것은 훨씬 크게 쳐요
function meetScores(voter) {
  const score = new Map();
  alivePlayers().forEach(p => { if (p !== voter) score.set(p, Math.random() * 0.8); });
  const add = (who, w) => { if (who && score.has(who)) score.set(who, score.get(who) + w); };
  Meet.lines.forEach(l => {
    if (l.p === voter) return;
    add(l.sus, l.w);
    add(l.clear, -l.w);
  });
  if (Meet.said) {
    const trust = me.iSaid === 'wrong' ? 0.5 : 1;
    add(Meet.said.sus, 2 * trust);
    add(Meet.said.clear, -1.5 * trust);
  }
  if (voter.sawKiller) add(voter.sawKiller.who, 10);
  const mine = meetNearSeen(voter, Meet.body);
  if (mine) add(mine.o, 1);
  return score;
}
function meetBotVote(p) {
  const list = [...meetScores(p).entries()].sort((a, b) => b[1] - a[1]);
  if (!list.length) return null;
  if (isMurderer(p)) return list[0][1] > 1 ? list[0][0] : pick(alivePlayers().filter(o => o !== p));
  const hard = diffDef().aim;
  if (Math.random() > 0.55 + hard * 0.5) return Math.random() < 0.5 ? null : pick(list)[0];
  return list[0][1] >= 1.6 ? list[0][0] : null;
}
function meetVote(target) {
  if (!Meet.open || Meet.step !== 'vote') return false;
  const votes = new Map();
  const cast = (voter, who) => {
    if (!votes.has(who)) votes.set(who, []);
    votes.get(who).push(voter);
  };
  alivePlayers().forEach(p => { if (!p.isMe) cast(p, meetBotVote(p)); });
  if (me.alive) cast(me, target || null);
  let top = null, best = 0, tie = false;
  votes.forEach((list, who) => {
    if (list.length > best) { best = list.length; top = who; tie = false; }
    else if (list.length === best) tie = true;
  });
  if (tie) top = null;
  const right = me.alive && target && isMurderer(target);
  if (me.alive && target && !isMurderer(me)) {
    if (right) {
      S.meet.right++;
      S.meet.streak++;
      S.meet.best = Math.max(S.meet.best, S.meet.streak);
    } else { S.meet.wrong++; S.meet.streak = 0; }
  }
  Meet.result = { votes: [...votes.entries()].sort((a, b) => b[1].length - a[1].length), out: top, mu: !!(top && isMurderer(top)), mine: target || null };
  Meet.step = 'result';
  if (top) Snd.lose(); else Snd.tick();
  meetRender();
  return true;
}
// 결과를 확인하면 추방하고 다시 흩어져요
function meetResume() {
  if (!Meet.open || !Meet.result) return false;
  const r = Meet.result, out = r.out;
  Meet.open = false;
  Meet.box.style.display = 'none';
  Meet.bodies.forEach(b => { if (b.v !== me) b.v.mesh.visible = false; });
  Meet.bodies = [];
  Meet.cd = 14;
  alertFlag = false;
  players.forEach(p => {
    p.sawKiller = null;
    p.mem = [];
    p.tgt = null;
    if (!p.alive) return;
    const q = randPos();
    p.x = q.x; p.z = q.z; p.y = 0; p.vy = 0; p.ivx = p.ivz = 0;
    p.cd = Math.max(p.cd, 5);
    p.cd2 = Math.max(p.cd2, 5);
  });
  if (out) meetEject(out, r);
  return true;
}
function meetEject(out, r) {
  out.alive = false;
  out.mesh.visible = false;
  out.lb.visible = false;
  emit(out.x, 1.4, out.z, r.mu ? 0x4ade80 : 0x94a3b8, 24, 7, 0.9);
  addFeed('🗳️ ' + out.name + ' 추방');
  logEvent('accuse', out.name + ' 추방');
  if (hasGun(out) && !isMurderer(out)) {
    const m = new T.Mesh(new T.BoxGeometry(0.7, 0.25, 0.25), new T.MeshLambertMaterial({ color: GUNS[S.gun].c, emissive: 0x113355 }));
    m.position.set(out.x, 0.4, out.z);
    scene.add(m);
    if (gunDrop) scene.remove(gunDrop.m);
    gunDrop = { m, x: out.x, z: out.z };
  }
  if (r.mu) {
    // 한 판에 한 번만: 살인자가 추방되면 경기가 바로 끝나요
    S.meet.caught++;
    if (r.mine === out && !isMurderer(me)) {
      S.coins += MEET_COIN;
      SBX.toast('🕵️ 정확한 한 표! 🪙 +' + MEET_COIN, '#4ade80');
    }
  } else if (isMurderer(me) && Meet.said && Meet.said.sus === out) S.meet.framed++;
  if (out.isMe) SBX.banner('🗳️ 투표로 추방됐어요<br><small style="font-size:14px">탭해서 관전 대상 바꾸기</small>', 2600);
  checkAchievements();
  persist();
  checkWin();
}

// ---------- 회의 화면 ----------
function meetBuild() {
  const css = document.createElement('style');
  css.textContent = '#meetBox{position:fixed;inset:0;z-index:23;background:#020617ee;display:none;align-items:center;justify-content:center;color:#fff;font-weight:700}' +
    '#meetBox>div{width:min(96vw,780px);height:min(94vh,540px);display:flex;flex-direction:column;gap:8px;background:#111a33;border:3px solid #38bdf8;border-radius:18px;padding:12px}' +
    '#meetBox .mt{display:flex;gap:10px;flex:1;min-height:0}#meetBox .mc{flex:1;min-width:0;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '#meetBox .ml{background:#1e293b;border-radius:10px;padding:6px 9px;margin-bottom:5px;font-size:13px;line-height:1.45}' +
    '#meetBox .mg{display:grid;grid-template-columns:1fr 1fr;gap:6px}#meetBox .mg .btn{min-height:46px;font-size:13px;padding:6px}' +
    '@media(max-height:520px){#meetBox>div{height:97vh;padding:8px}#meetBox .ml{font-size:12px;padding:4px 8px}}';
  document.head.appendChild(css);
  Meet.box = el('div', { id: 'meetBox' });
  document.body.appendChild(Meet.box);
}
function meetName(p) { return escapeHtml(p.name) + (p.isMe && p.name !== '나' ? ' (나)' : ''); }
// 📓 내가 직접 본 것: 마지막으로 본 곳과 시간, 쓰러진 곳 근처에 있었는지
function meetNotes(body) {
  if (!me.mem) return [];
  return alivePlayers().filter(p => p !== me).map(p => {
    const seen = me.mem.filter(m => m.o === p);
    const last = seen[seen.length - 1];
    const near = body && seen.find(m => Math.abs(m.t - body.t) < 6 && Math.hypot(m.x - body.x, m.z - body.z) < 9);
    return { p, near: !!near, ago: last ? Math.max(0, Math.round(Meet.t - last.t)) : -1, zone: last ? meetZone(last.x, last.z) : '' };
  }).sort((a, b) => (b.near - a.near) || ((a.ago < 0 ? 999 : a.ago) - (b.ago < 0 ? 999 : b.ago)));
}
function meetNotesHtml() {
  const rows = Meet.notes.map(n => '<div style="' + (n.near ? 'color:#fca5a5' : n.ago < 0 ? 'opacity:.55' : '') + '">' + meetName(n.p) + ' · ' +
    (n.near ? '⚠️ 쓰러진 곳 근처에 있었어요' : n.ago < 0 ? '못 봤어요' : n.ago + '초 전 ' + n.zone) + '</div>').join('');
  return '<details class="ml" id="mtNotes" style="background:#312e81"' + (Meet.notesOpen ? ' open' : '') + '><summary>📓 내가 직접 본 것 (눌러서 보기)</summary>' + rows + '</details>';
}
function meetRender() {
  if (!Meet.box) meetBuild();
  const b = Meet.body, r = Meet.result;
  const title = b ? '📢 ' + meetName(Meet.reporter) + ' 님이 ' + meetName(b.v) + ' 님을 발견했어요 <small style="opacity:.7">' + meetZone(b.x, b.z) + '</small>' : '🔔 ' + meetName(Meet.reporter) + ' 님의 긴급 회의';
  let left = (me.alive ? meetNotesHtml() : '') + Meet.lines.slice(0, Meet.shown).map(l => '<div class="ml"><b style="color:#7dd3fc">' + meetName(l.p) + '</b> ' + escapeHtml(l.text) + '</div>').join('');
  if (Meet.said) left += '<div class="ml" style="background:#14532d"><b>나</b> ' + escapeHtml(Meet.said.text) + '</div>';
  const others = alivePlayers().filter(p => !p.isMe);
  let right = '';
  if (r) {
    right = r.votes.map(([who, list]) => '<div class="ml"><b>' + (who ? meetName(who) : '⏭️ 건너뛰기') + '</b> ' + '🗳️'.repeat(list.length) + '<div style="font-size:11px;opacity:.7">' + list.map(meetName).join(', ') + '</div></div>').join('');
    right += '<div class="ml" style="background:' + (r.mu ? '#166534' : '#7f1d1d') + ';font-size:15px">' + (r.out ? meetName(r.out) + ' 님을 추방했어요. ' + (r.mu ? '🎉 살인자였어요!' : '😢 살인자가 아니었어요…') : '🤝 의견이 갈려 아무도 추방하지 않았어요') + '</div>' +
      '<button class="btn g" id="mtGo" style="width:100%;min-height:48px">▶ 계속하기</button>';
  } else if (!me.alive) {
    right = '<p style="font-size:13px">쓰러진 사람은 말도 투표도 할 수 없어요. 지켜봐 주세요.</p><button class="btn g" id="mtGo" style="width:100%" ' + (Meet.shown < Meet.lines.length ? 'disabled' : '') + '>투표 결과 보기</button>';
  } else if (Meet.step === 'talk') {
    right = '<p style="font-size:13px">친구들의 말을 듣고 있어요… 서로 말이 맞는지 살펴보세요.</p><button class="btn" id="mtSkipTalk" style="width:100%">⏩ 모두 듣기</button>';
  } else if (Meet.step === 'say') {
    right = '<div style="font-size:13px;margin-bottom:5px">💬 나는 뭐라고 말할까요?</div><div class="mg">' + others.map(p => '<button class="btn r" data-say="' + players.indexOf(p) + '">🤨 ' + escapeHtml(p.name) + ' 수상해</button>' +
      '<button class="btn g" data-back="' + players.indexOf(p) + '">🤝 ' + escapeHtml(p.name) + ' 같이 있었어</button>').join('') + '</div><button class="btn" id="mtQuiet" style="width:100%;margin-top:6px">🤐 듣기만 할게요</button>';
  } else {
    right = '<div style="font-size:13px;margin-bottom:5px">🗳️ 누가 살인자일까요? <small>가장 많은 표를 받으면 추방돼요</small></div><div class="mg">' + others.map(p => {
      const said = Meet.lines.filter(l => l.sus === p).length;
      return '<button class="btn o" data-vote="' + players.indexOf(p) + '">' + escapeHtml(p.name) + (said ? ' <small>· 지목 ' + said + '</small>' : '') + '</button>';
    }).join('') + '</div><button class="btn" id="mtPass" style="width:100%;margin-top:6px;min-height:44px">⏭️ 건너뛰기 (확실하지 않아요)</button>';
  }
  Meet.box.innerHTML = '<div><div style="font-size:16px;font-weight:900">' + title + '</div><div class="mt"><div class="mc" id="mtTalk">' + left + '</div><div class="mc">' + right + '</div></div></div>';
  Meet.box.style.display = 'flex';
  const talk = $('mtTalk');
  if (!Meet.notesOpen) talk.scrollTop = talk.scrollHeight;
  const notes = $('mtNotes');
  if (notes) notes.ontoggle = () => { Meet.notesOpen = notes.open; };
  const on = (sel, fn) => Meet.box.querySelectorAll(sel).forEach(n => n.onclick = () => { Snd.click(); fn(n.dataset); });
  on('#mtSkipTalk', () => { Meet.shown = Meet.lines.length; Meet.step = 'say'; meetRender(); });
  on('[data-say]', d => meetSay(players[+d.say], null));
  on('[data-back]', d => meetSay(null, players[+d.back]));
  on('#mtQuiet', () => meetSay(null, null));
  on('[data-vote]', d => meetVote(players[+d.vote]));
  on('#mtPass', () => meetVote(null));
  on('#mtGo', () => {
    if (!Meet.result) { Meet.step = 'vote'; meetVote(null); return; }
    meetResume();
  });
}
function meetSay(sus, friend) {
  if (!Meet.open || Meet.step !== 'say') return false;
  if (sus) {
    Meet.said = { sus, text: sus.name + ' 님이 수상해요!' };
    me.iSaid = isMurderer(sus) ? 'right' : 'wrong';
  } else if (friend) Meet.said = { clear: friend, text: friend.name + ' 님은 저랑 같이 있었어요.' };
  else Meet.said = null;
  Meet.step = 'vote';
  meetRender();
  return true;
}
function meetTick(dt) {
  if (!Meet.open) return;
  if (Meet.step !== 'talk') return;
  Meet.lineT -= dt;
  if (Meet.lineT > 0) return;
  Meet.lineT = 0.9;
  if (Meet.shown < Meet.lines.length) { Meet.shown++; Snd.tick(); }
  else if (me.alive) Meet.step = 'say';
  meetRender();
  if (Meet.shown >= Meet.lines.length && !me.alive) Meet.lineT = 1e9;
}

// ---------- 회의 중에는 시계와 세상이 멈춰요 ----------
const _updateTimersMeet = updateTimers;
updateTimers = function (dt) {
  if (Meet.open && state === 'play') {
    stTime += dt;
    meetTick(dt);
    return;
  }
  _updateTimersMeet(dt);
  if (meetOn()) meetWatch(dt);
};
['updateEvents', 'updateProjectiles', 'updatePickups', 'updateZones', 'updateBomb', 'updateSkills', 'detUpdate'].forEach(name => {
  const base = window[name];
  window[name] = function (dt) { if (!Meet.open) base(dt); };
});
const _updateMeMeet = updateMe;
updateMe = function (dt) {
  if (Meet.open) {
    SBX.in.a1 = SBX.in.a2 = SBX.in.a3 = false;
    me.spd = 0;
    return;
  }
  // 살인자가 아니면 두 번째 버튼은 신고, 세 번째는 긴급 회의
  if (meetOn() && me.alive && !isMurderer(me)) {
    if (SBX.eat('a2')) meetReport();
    if (SBX.eat('a3')) meetBell();
  }
  _updateMeMeet(dt);
};
function meetButtons() {
  if (!meetOn() || !me.alive || isMurderer(me)) return;
  const b2 = document.getElementById('btnA2'), b3 = document.getElementById('btnA3');
  const a = meetNearBody() ? '📢<br>신고' : '—', b = Meet.bell ? '🔔<br>회의' : '—';
  if (b2 && b2.innerHTML !== a) b2.innerHTML = a;
  if (b3 && b3.innerHTML !== b) b3.innerHTML = b;
}
addEventListener('keydown', e => {
  if (e.code !== 'KeyV' || !meetOn() || UI.cur) return;
  if (!meetReport()) meetBell();
});

// ---------- 메뉴 · 로비 발판 ----------
function meetStartRound() {
  if (state !== 'hub') { SBX.toast('마을(로비)에서 시작할 수 있어요'); return false; }
  if (typeof SBXNet !== 'undefined' && SBXNet.room) { SBX.toast('방에 있는 동안엔 연습 경기를 할 수 없어요'); return false; }
  closePanel();
  Meet.force = true;
  startSolo();
  return true;
}
function renderMeet() {
  const s = S.meet;
  let h = panelHead('🗣️ 추리 회의');
  h += '<div style="font-size:13px;line-height:1.7">① 돌아다니며 <b>누가 어디에 있는지</b> 봐 둬요<br>② 쓰러진 사람 곁에서 <b>📢 신고</b> (또는 한 판에 한 번 <b>🔔 회의</b>)<br>③ 모두의 말을 듣고 앞뒤가 맞는지 따져요<br>④ 투표! 살인자를 추방하면 시민 승리, 정확한 표는 🪙 ' + MEET_COIN + '<br><span style="color:#fde047">살인자는 거짓말을 해요. 직접 본 것인지 느낌인지 구별해 보세요.</span></div>';
  h += '<button class="btn g" id="mtStart" style="width:100%;margin:10px 0;min-height:48px;font-size:16px">▶ 회의 경기 시작</button>';
  const rows = [['참가한 판', s.rounds], ['열린 회의', s.meetings], ['내가 신고', s.reports], ['정확한 표 / 틀린 표', s.right + ' / ' + s.wrong], ['연속 정답 (최고)', s.streak + ' (' + s.best + ')'], ['살인자 추방', s.caught], ['누명 씌우기 성공', s.framed]];
  h += '<table style="width:100%;font-size:13px">' + rows.map(r => '<tr><td style="opacity:.75">' + r[0] + '</td><td style="text-align:right"><b>' + r[1] + '</b></td></tr>').join('') + '</table>';
  UI.panelBox.innerHTML = h;
  bindClose();
  $('mtStart').onclick = meetStartRound;
}
// 경기가 끝나면 실제로 무슨 일이 있었는지 알려 줘요. 내 추리와 비교해 보세요
function meetTruthHtml() {
  if (!rule('meeting') || netRound || !Meet.truth.length) return '';
  const who = players.filter(p => p.startRole === 'mu').map(meetName).join(', ');
  return '<hr style="opacity:.2"><b style="font-size:13px">🔍 사건의 진실 · 살인자는 ' + who + '</b>' +
    Meet.truth.map(d => '<div style="font-size:12px;margin:2px 0">' + d.t + '초 · ' + d.z + ' · ' + escapeHtml(d.v) + (d.k ? ' ← ' + escapeHtml(d.k) : '') + '</div>').join('') +
    '<div style="font-size:12px;opacity:.75">회의 ' + Meet.count + '번 열었어요</div>';
}
const _summaryHtmlMeet = summaryHtml;
summaryHtml = function (result) { return meetTruthHtml() + _summaryHtmlMeet(result); };
MENU_ITEMS.splice(1, 0, ['meet', '🗣️', '추리 회의']);
PANEL_EXT.meet = renderMeet;
HUB_PADS.push({ id: 'meet', x: -20, z: 1, r: 2.6, color: 0xf87171, label: '🗣️ 추리 회의' });
const _onPadMeet = onPad;
onPad = function (id) {
  if (id !== 'meet') { _onPadMeet(id); return; }
  Snd.click();
  openPanel('meet');
};
ACHIEVEMENTS.push(
  { id: 'a_meet1', t: '첫 회의에서 정확한 표', test: s => s.meet.right >= 1, r: 80 },
  { id: 'a_meet10', t: '정확한 표 10번', test: s => s.meet.right >= 10, r: 350 },
  { id: 'a_meet_row', t: '연속 정답 5번', test: s => s.meet.best >= 5, r: 400 },
  { id: 'a_meet_frame', t: '살인자로서 누명 씌우기 3번', test: s => s.meet.framed >= 3, r: 200 }
);
TITLES.push({ n: '회의의 달인', cond: '회의에서 정확한 표 15번', test: s => s.meet.right >= 15 });
TIPS.gen.push('🗣️ 추리 회의 모드에서는 "봤어요"와 "느낌인데"를 구별하세요.', '🗣️ 살인자도 말을 해요. 알리바이가 서로 맞는지 살펴봐요.');
NEWS.unshift({ v: '3.4', d: '추리 회의 · 별장', t: '🗣️ 추리 회의와 🏰 괴도의 별장',
  body: '쓰러진 사람을 신고하고 투표로 살인자를 찾는 추리 회의, 잠입 2장 6곳(김 배관·환풍구·드론), 막힐 때 쓰는 🧭 길잡이가 생겼어요.' });

/* ============================================================
   🧹 화면 정리 — 로비 간판 · 버튼 · 낮은 화면 배치 · 시야를 가리는 물건 · 메뉴 묶음
   ============================================================ */
function addHubSign(x, y, z) {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = '#7c2d12';
  g.fillRect(0, 0, 768, 192);
  g.strokeStyle = '#fde047';
  g.lineWidth = 8;
  g.strokeRect(12, 12, 744, 168);
  g.textAlign = 'center';
  g.fillStyle = '#fde047';
  g.font = 'bold 66px sans-serif';
  g.fillText('🔪 머더 미스터리', 384, 92);
  g.fillStyle = '#fff';
  g.font = 'bold 36px sans-serif';
  g.fillText('MURDER MYSTERY', 384, 152);
  const m = new T.Mesh(new T.PlaneGeometry(9.4, 2.35), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }));
  m.position.set(x, y, z);
  mapGroup.add(m);
}

// 카메라와 나 사이에 선 물건은 반투명하게
const Occ = { list: [], acc: 0 };
const _addPropBase = addProp;
addProp = function (mesh, x, z, y) {
  Occ.list.push({ mesh, x, z, faded: false });
  return _addPropBase(mesh, x, z, y);
};
const _buildMapBase = buildMap;
buildMap = function (map) {
  Occ.list.length = 0;
  _buildMapBase(map);
};
function occFade(o, on) {
  o.faded = on;
  o.mesh.traverse(n => {
    if (!n.isMesh) return;
    if (n.userData.baseOpacity === undefined) n.userData.baseOpacity = n.material.transparent ? n.material.opacity : 1;
    n.material.transparent = on || n.userData.baseOpacity < 1;
    n.material.opacity = on ? 0.22 : n.userData.baseOpacity;
    n.material.depthWrite = !on;
    n.material.needsUpdate = true;
  });
}
function occUpdate() {
  if (!me || state === 'sneak') return;
  const ax = cam.position.x, az = cam.position.z, dx = me.x - ax, dz = me.z - az, len = dx * dx + dz * dz || 1;
  for (const o of Occ.list) {
    const t = ((o.x - ax) * dx + (o.z - az) * dz) / len;
    const on = t > 0.1 && t < 0.97 && Math.hypot(ax + dx * t - o.x, az + dz * t - o.z) < 1.6;
    if (on !== o.faded) occFade(o, on);
  }
}

(function () {
  const css = document.createElement('style');
  css.textContent = '@media (max-height:520px){#banner{top:48%;font-size:21px}#banner small{font-size:12px!important}#toast{top:92px;font-size:13px;max-width:60vw}#tutCard{bottom:8px!important;width:min(46vw,400px)!important;font-size:12px!important;padding:7px 10px!important}}';
  document.head.appendChild(css);
})();
const Tidy = { acc: 0, mode: '' };
// 화면 크기와 상태에 맞춰 겹치지 않게 자리를 잡아요
function tidyHud() {
  if (!UI.mini || !UI.emoteBtn) return;
  const short = innerHeight < 520, hub = state === 'hub';
  const sig = (short ? 's' : 't') + (hub ? 'h' : state);
  if (sig !== Tidy.mode) {
    Tidy.mode = sig;
    Object.assign(UI.mini.style, short ? { right: '104px', top: '8px', width: '96px', height: '96px' } : { right: '8px', top: '178px', width: '', height: '' });
    if (short && state === 'sneak') UI.mini.style.right = '224px';
    if (short && state === 'watch') Object.assign(UI.mini.style, { right: '96px', top: '100px' });
    if (DetUI.note) Object.assign(DetUI.note.style, short ? { right: '96px', top: '112px' } : { right: '8px', top: '92px' });
    Object.assign(UI.emoteBtn.style, short ? { left: '166px', bottom: 'calc(18px + env(safe-area-inset-bottom))' } : { left: '10px', bottom: 'calc(240px + env(safe-area-inset-bottom))' });
    UI.time.style.display = hub ? 'none' : '';
    UI.alive.style.top = hub ? '10px' : '50px';
    UI.coin.style.display = '';
  }
  // 쓸 수 없는 동그란 버튼은 숨겨요
  for (let i = 1; i <= 3; i++) {
    const b = document.getElementById('btnA' + i);
    if (!b) continue;
    const want = b.textContent === '—' ? 'none' : '';
    if (b.style.display !== want) b.style.display = want;
  }
  // 창이 열려 있으면 큰 안내 글씨가 그 위를 덮지 않게
  const banner = $('banner'), vis = UI.cur || Meet.open ? 'hidden' : '';
  if (banner && banner.style.visibility !== vis) banner.style.visibility = vis;
  if (UI.tip && short) Object.assign(UI.tip.style, { bottom: 'auto', top: '120px' });
}
const _updateCosmeticsTidy = updateCosmetics;
updateCosmetics = function (dt) {
  _updateCosmeticsTidy(dt);
  Tidy.acc += dt;
  if (Tidy.acc < 0.12) return;
  Tidy.acc = 0;
  meetButtons();
  tidyHud();
  occUpdate();
};

// ---------- 메뉴: 30개가 넘는 버튼을 쓰임새별로 묶어요 ----------
const MENU_GROUPS = [
  ['🎮 놀기', ['room', 'meet', 'det', 'sneak', 'night', 'challenge']],
  ['💪 성장', ['daily', 'quest', 'perk', 'season', 'week', 'rank', 'loadout', 'rolem', 'petab', 'wish']],
  ['🎒 꾸미기 · 상점', ['shop', 'collect', 'presets', 'sets', 'spin']],
  ['📚 기록 · 도움', ['stats', 'records', 'history', 'insight', 'codex', 'month', 'news', 'help', 'set']]
];
const _renderMenuGroups = renderMenu;
renderMenu = function () {
  _renderMenuGroups();
  const first = UI.panelBox.querySelector('[data-m]');
  if (!first) return;
  const grid = first.parentNode, left = new Map([...grid.querySelectorAll('[data-m]')].map(b => [b.dataset.m, b]));
  const groups = MENU_GROUPS.map(([title, keys]) => [title, keys.map(k => { const b = left.get(k); left.delete(k); return b; }).filter(Boolean)]);
  if (left.size) groups.push(['🧩 그 밖에', [...left.values()]]);
  grid.style.display = 'block';
  groups.forEach(([title, buttons]) => {
    if (!buttons.length) return;
    const box = el('div', { style: 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px' });
    buttons.forEach(b => { b.style.padding = '10px 4px'; b.style.fontSize = '13px'; b.style.minHeight = '46px'; box.appendChild(b); });
    grid.append(el('div', { style: 'font-size:13px;font-weight:900;color:#fde047;margin:9px 0 4px' }, title), box);
  });
};
/* ============================================================
   ▶ 순찰 미리보기 — 작전 지도 위에서 경비가 움직이는 박자를 미리 살펴봐요
   ============================================================ */
const SsPreview = { timer: 0, t: 0, guards: [], mission: null };
function ssPreviewStop() {
  clearInterval(SsPreview.timer);
  SsPreview.timer = 0;
}
// 시야 부채꼴을 벽에 막히는 데까지 그려요
function ssPreviewCone(g2, mission, guard, s) {
  const toPlan = (x, z) => [(x / SS_CELL + SS_COLS / 2) * s, (z / SS_CELL + SS_ROWS / 2) * s];
  const half = guard.def.half * Math.PI / 180;
  g2.beginPath();
  g2.moveTo(...toPlan(guard.x, guard.z));
  for (let i = 0; i <= SS_RAYS; i++) {
    const a = guard.face - half + half * 2 * i / SS_RAYS, sx = Math.sin(a), sz = Math.cos(a);
    let r = 0.5;
    while (r < guard.range && (guard.kind === 'drone' || !ssSimBlocked(mission.map, {}, guard.x + sx * r, guard.z + sz * r, SsPreview.t))) r += 0.5;
    g2.lineTo(...toPlan(guard.x + sx * r, guard.z + sz * r));
  }
  g2.closePath();
  g2.fillStyle = '#fde04755';
  g2.fill();
}
function ssPreviewFrame() {
  const canvas = $('ssPlan'), mission = SsPreview.mission;
  if (!canvas || UI.cur !== 'sneakbrief' || SS.on) { ssPreviewStop(); return; }
  const keep = { grid: SS.grid, doors: SS.doors };
  SS.grid = mission.map;
  SS.doors = {};
  for (let i = 0; i < 6; i++) SsPreview.guards.forEach(g => ssSimStep(g, SS_SOLVE.dt));
  SS.grid = keep.grid;
  SS.doors = keep.doors;
  SsPreview.t += 6 * SS_SOLVE.dt;
  // 배경은 평소 작전 지도와 같고, 경비만 지금 자리에 다시 그려요
  ssDrawPlan(canvas, Object.assign({}, mission, { guards: [] }));
  const g2 = canvas.getContext('2d'), s = canvas.width / SS_COLS;
  mission.map.forEach((row, cy) => {
    for (let cx = 0; cx < SS_COLS; cx++) {
      if (row[cx] !== 'T' || !ssSteamOn(cx, cy, SsPreview.t)) continue;
      g2.fillStyle = '#f8fafccc';
      g2.fillRect(cx * s, cy * s, s, s);
    }
  });
  SsPreview.guards.forEach(g => {
    if (g.state !== 'sleep') ssPreviewCone(g2, mission, g, s);
    g2.font = Math.floor(s * 0.9) + 'px sans-serif';
    g2.textAlign = 'center';
    g2.textBaseline = 'middle';
    g2.fillText(g.def.e, (g.x / SS_CELL + SS_COLS / 2) * s, (g.z / SS_CELL + SS_ROWS / 2) * s);
  });
}
function ssPreviewStart(mission) {
  ssPreviewStop();
  Object.assign(SsPreview, { mission, t: 0, guards: mission.guards.map(spec => ssSimGuard(spec, mission.rule || {})) });
  SsPreview.timer = setInterval(ssPreviewFrame, 100);
}
const _renderSneakBriefBase = renderSneakBrief;
renderSneakBrief = function () {
  ssPreviewStop();
  _renderSneakBriefBase();
  const mission = ssMissionById(ssPick), canvas = $('ssPlan');
  if (!mission || !canvas) return;
  const btn = el('button', { className: 'btn', id: 'ssWatch', style: 'display:block;margin:0 auto 6px;min-height:44px;font-size:13px;background:#0e7490' }, '▶ 순찰 미리보기');
  btn.onclick = () => {
    if (SsPreview.timer) { ssPreviewStop(); btn.textContent = '▶ 순찰 미리보기'; return; }
    ssPreviewStart(mission);
    btn.textContent = '⏸ 멈추기';
    Snd.click();
  };
  canvas.after(btn);
};
PANEL_EXT.sneakbrief = renderSneakBrief;

{const _ib=endRound;endRound=function(){const r=_ib.apply(this,arguments);try{window.SBXIB&&SBXIB.fire('e')}catch(e){}return r}}
/* ===== 📺 광고 보상 (SABLOX 소개 영상) ===== */
if (window.SBXAD) SBXAD.mount({ game: 'mm2', ib:{gain:m=>{const r=Math.round(75*m);S.coins+=r;persist();return '🪙 +'+r},lose:m=>{const r=Math.min(S.coins,Math.round(75*m));S.coins-=r;persist();return r?'🪙 -'+r:''}}, text: () => '🪙 코인 150개', give: () => { S.coins += 150; persist(); return '🪙 코인 150개!'; } });

