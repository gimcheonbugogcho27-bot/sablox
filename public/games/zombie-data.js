/* =====================================================================
   좀비 아레나 — 게임 데이터
   무기 24종 · 좀비 14종 + 보스 5종 · 경기장 5곳 · 클래스 8종
   매치 상점 · 매치 강화(퍼크) · 영구 강화 · 미션 · 업적 · 로벅스 상품
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 무기 ---------- */
  // dmg: 한 발 피해, rate: 쏘는 간격(초), mag: 탄창, reserve: 예비 탄약, reload: 장전 시간
  // spread: 퍼짐, range: 사거리, pellets: 산탄 수, pierce: 관통 수
  // proj: 날아가는 탄(속도), splash: 폭발 반경, melee: 근접, cone: 원뿔(화염)
  // chain: 번개 연쇄, slow: 느리게, burn: 불태우기, spin: 회전 준비 시간
  const W = (id, n, em, tier, o) => Object.assign({ id, n, em, tier, dmg: 10, rate: .2, mag: 10, reserve: 60, reload: 1.5, spread: .03, range: 40, pellets: 1, pierce: 0 }, o);
  const WEAPONS = [
    W('pistol', '권총', '🔫', 0, { dmg: 20, rate: .24, mag: 12, reserve: 96, reload: 1.1, spread: .02, col: '#374151', len: .5 }),
    W('revolver', '리볼버', '🤠', 1, { dmg: 55, rate: .55, mag: 6, reserve: 48, reload: 1.6, spread: .015, col: '#78716c', len: .6 }),
    W('uzi', '우지', '🔫', 1, { dmg: 11, rate: .065, mag: 32, reserve: 192, reload: 1.4, spread: .09, auto: 1, col: '#1f2937', len: .55 }),
    W('smg', '기관단총', '🔫', 2, { dmg: 15, rate: .085, mag: 35, reserve: 210, reload: 1.6, spread: .06, auto: 1, col: '#111827', len: .75 }),
    W('shotgun', '샷건', '💥', 2, { dmg: 13, rate: .8, mag: 6, reserve: 42, reload: 2, spread: .2, range: 18, pellets: 8, col: '#7c2d12', len: 1.1 }),
    W('dbarrel', '더블 배럴', '💥', 3, { dmg: 15, rate: .3, mag: 2, reserve: 30, reload: 1.7, spread: .26, range: 15, pellets: 10, col: '#57534e', len: 1.0 }),
    W('ar', '돌격소총', '🪖', 2, { dmg: 24, rate: .11, mag: 30, reserve: 180, reload: 1.8, spread: .035, auto: 1, col: '#3f3f46', len: 1.1 }),
    W('lmg', '경기관총', '🪖', 3, { dmg: 22, rate: .085, mag: 100, reserve: 300, reload: 3.6, spread: .07, auto: 1, col: '#27272a', len: 1.3 }),
    W('sniper', '저격총', '🎯', 3, { dmg: 160, rate: 1.1, mag: 5, reserve: 35, reload: 2.4, spread: .002, range: 90, pierce: 3, col: '#14532d', len: 1.6 }),
    W('crossbow', '석궁', '🏹', 2, { dmg: 95, rate: .85, mag: 1, reserve: 30, reload: .9, spread: .005, range: 60, pierce: 4, proj: 60, col: '#78350f', len: .9 }),
    W('rocket', '로켓 발사기', '🚀', 4, { dmg: 220, rate: 1.4, mag: 1, reserve: 12, reload: 2.6, spread: .01, range: 70, proj: 34, splash: 5, col: '#166534', len: 1.4 }),
    W('glauncher', '유탄 발사기', '💣', 3, { dmg: 130, rate: .7, mag: 6, reserve: 30, reload: 2.8, spread: .03, range: 45, proj: 26, arc: 1, splash: 4, col: '#4d7c0f', len: 1 }),
    W('flame', '화염방사기', '🔥', 3, { dmg: 7, rate: .05, mag: 100, reserve: 300, reload: 3, spread: .2, range: 10, cone: 1, burn: 1, auto: 1, col: '#b91c1c', len: 1.1 }),
    W('minigun', '미니건', '⚙️', 4, { dmg: 15, rate: .04, mag: 200, reserve: 600, reload: 4.5, spread: .08, auto: 1, spin: .6, col: '#52525b', len: 1.3 }),
    W('laser', '레이저 소총', '🔴', 4, { dmg: 34, rate: .1, mag: 40, reserve: 240, reload: 1.6, spread: .01, auto: 1, pierce: 2, beam: '#ef4444', col: '#e5e7eb', len: 1.1 }),
    W('plasma', '플라스마 건', '🟣', 4, { dmg: 70, rate: .25, mag: 20, reserve: 120, reload: 2, spread: .02, proj: 45, splash: 2.6, col: '#7c3aed', len: 1 }),
    W('railgun', '레일건', '⚡', 5, { dmg: 450, rate: 1.6, mag: 3, reserve: 24, reload: 2.8, spread: 0, range: 100, pierce: 99, beam: '#38bdf8', col: '#0e7490', len: 1.6 }),
    W('tesla', '테슬라 건', '🌩️', 4, { dmg: 45, rate: .3, mag: 25, reserve: 150, reload: 2, spread: 0, range: 22, chain: 4, beam: '#a5f3fc', col: '#1e3a8a', len: .9 }),
    W('freeze', '냉동 광선', '❄️', 3, { dmg: 9, rate: .06, mag: 80, reserve: 240, reload: 2.5, spread: .12, range: 14, cone: 1, slow: 1, auto: 1, col: '#0369a1', len: 1 }),
    W('katana', '카타나', '🗡️', 2, { dmg: 75, rate: .4, mag: 0, reserve: 0, melee: 3.2, arc: 1.4, col: '#e5e7eb', len: 1.2 }),
    W('bat', '야구 방망이', '🏏', 0, { dmg: 45, rate: .5, mag: 0, reserve: 0, melee: 2.8, arc: 1.2, knock: 6, col: '#a16207', len: 1.1 }),
    W('chainsaw', '전기톱', '🪚', 3, { dmg: 26, rate: .1, mag: 0, reserve: 0, melee: 2.6, arc: .9, auto: 1, col: '#dc2626', len: 1.1 }),
    W('raygun', '레이건', '🛸', 5, { dmg: 130, rate: .2, mag: 20, reserve: 160, reload: 1.8, spread: .01, proj: 55, splash: 3, rb: 1, col: '#22c55e', len: .7 }),
    W('goldmini', '황금 미니건', '👑', 5, { dmg: 32, rate: .035, mag: 300, reserve: 900, reload: 4, spread: .06, auto: 1, spin: .3, rb: 1, col: '#facc15', len: 1.3 })
  ];
  // 매치 상점 가격 (🪙 동전) · 무기고 영구 해금 가격 (💎 보석)
  const WPRICE = { 0: 500, 1: 1000, 2: 1750, 3: 3000, 4: 4500, 5: 7000 };
  const WGEM = { 0: 0, 1: 40, 2: 90, 3: 180, 4: 320, 5: 600 };

  /* ---------- 좀비 ---------- */
  const Z = (id, n, o) => Object.assign({ id, n, hp: 60, spd: 2.6, dmg: 10, r: .6, h: 2, coin: 15, col: '#65a30d', shirt: '#475569', pants: '#1e3a8a', score: 1 }, o);
  const ZOMBIES = {
    walker:   Z('walker', '일반 좀비', { hp: 60, spd: 2.6, dmg: 10, coin: 15, from: 1 }),
    runner:   Z('runner', '달리는 좀비', { hp: 40, spd: 5.4, dmg: 8, coin: 20, col: '#84cc16', shirt: '#b91c1c', from: 2, lean: 1 }),
    crawler:  Z('crawler', '기는 좀비', { hp: 35, spd: 3.2, dmg: 8, coin: 18, h: .8, crawl: 1, from: 3 }),
    brute:    Z('brute', '덩치 좀비', { hp: 320, spd: 2.1, dmg: 25, coin: 60, r: 1.1, h: 3.2, col: '#4d7c0f', shirt: '#78350f', big: 1.6, knock: 8, from: 4 }),
    boomer:   Z('boomer', '폭발 좀비', { hp: 90, spd: 2.4, dmg: 30, coin: 35, col: '#a3e635', shirt: '#facc15', fat: 1, boom: 4.5, from: 5 }),
    spitter:  Z('spitter', '침 좀비', { hp: 70, spd: 2.8, dmg: 14, coin: 35, col: '#22c55e', shirt: '#065f46', ranged: 16, from: 6 }),
    armored:  Z('armored', '갑옷 좀비', { hp: 160, spd: 2.4, dmg: 14, coin: 45, armor: .45, shirt: '#71717a', helmet: 1, from: 7 }),
    toxic:    Z('toxic', '독 좀비', { hp: 80, spd: 2.7, dmg: 10, coin: 40, col: '#a855f7', shirt: '#581c87', cloud: 1, from: 8 }),
    leaper:   Z('leaper', '점프 좀비', { hp: 70, spd: 3.6, dmg: 16, coin: 40, col: '#16a34a', shirt: '#0f172a', leap: 1, from: 9 }),
    screamer: Z('screamer', '비명 좀비', { hp: 90, spd: 2.6, dmg: 8, coin: 50, col: '#fca5a5', shirt: '#be123c', scream: 1, from: 11 }),
    ice:      Z('ice', '얼음 좀비', { hp: 110, spd: 2.5, dmg: 12, coin: 45, col: '#7dd3fc', shirt: '#0c4a6e', chill: 1, from: 12 }),
    fire:     Z('fire', '불 좀비', { hp: 100, spd: 3, dmg: 12, coin: 45, col: '#f97316', shirt: '#7c2d12', ignite: 1, from: 13 }),
    ghost:    Z('ghost', '유령 좀비', { hp: 90, spd: 3.2, dmg: 12, coin: 55, col: '#e0e7ff', shirt: '#6366f1', ghost: .45, from: 14 }),
    summoner: Z('summoner', '네크로맨서', { hp: 200, spd: 2.2, dmg: 10, coin: 80, col: '#4c1d95', shirt: '#1e1b4b', summon: 1, hood: 1, from: 16 })
  };
  const BOSSES = [
    { id: 'titan', n: '거대 좀비 타이탄', em: '🧟', hp: 3000, spd: 2.2, dmg: 35, r: 2, h: 6, col: '#3f6212', shirt: '#57534e', big: 3, slam: 1, coin: 800 },
    { id: 'king', n: '좀비 왕', em: '👑', hp: 5000, spd: 2.4, dmg: 30, r: 1.6, h: 5, col: '#65a30d', shirt: '#7c2d12', big: 2.4, crown: 1, summon: 1, slam: 1, coin: 1200 },
    { id: 'spider', n: '돌연변이 거미', em: '🕷️', hp: 6500, spd: 5, dmg: 28, r: 2.4, h: 3, col: '#1c1917', shirt: '#a3e635', spider: 1, web: 1, coin: 1500 },
    { id: 'scientist', n: '미친 과학자', em: '🧪', hp: 8000, spd: 2.8, dmg: 26, r: 1.3, h: 4, col: '#d9f99d', shirt: '#f8fafc', big: 2, potion: 1, summon: 1, coin: 1800 },
    { id: 'dragon', n: '좀비 드래곤', em: '🐉', hp: 12000, spd: 3.2, dmg: 40, r: 3, h: 6, col: '#365314', shirt: '#7f1d1d', dragon: 1, breath: 1, coin: 2500 }
  ];

  /* ---------- 경기장 ---------- */
  const MAPS = [
    { id: 'city', n: '폐허 도시', em: '🏙️', need: 0, mul: 1, ground: '#57534e', ground2: '#44403c', sky: '#94a3b8', fog: '#a8a29e', light: 1, desc: '부서진 자동차와 건물 사이에서 싸워요' },
    { id: 'base', n: '군사 기지', em: '🪖', need: 5, mul: 1.15, ground: '#a3a36b', ground2: '#8a8a55', sky: '#cbd5e1', fog: '#d6d3d1', light: 1, desc: '모래주머니와 감시탑이 있는 기지' },
    { id: 'grave', n: '으스스 묘지', em: '🪦', need: 10, mul: 1.3, ground: '#3f4f2f', ground2: '#2f3b24', sky: '#1e1b4b', fog: '#312e81', light: .55, desc: '안개 낀 밤의 묘지 · 좀비가 무덤에서 나와요' },
    { id: 'mall', n: '쇼핑몰', em: '🛍️', need: 15, mul: 1.45, ground: '#e7e5e4', ground2: '#d6d3d1', sky: '#fef3c7', fog: '#fde68a', light: .95, desc: '가게와 분수대가 있는 큰 쇼핑몰' },
    { id: 'volcano', n: '화산 섬', em: '🌋', need: 20, mul: 1.7, ground: '#3b2a22', ground2: '#1c1917', sky: '#7f1d1d', fog: '#9a3412', light: .8, lava: 1, desc: '용암 웅덩이를 조심해요! 최고 난이도' }
  ];

  /* ---------- 클래스 ---------- */
  const CLASSES = [
    { id: 'soldier', n: '군인', em: '🪖', d: '공격력 +10% · 궁극기: 폭격 요청', ab: 'airstrike', gem: 0, start: 'ar' },
    { id: 'medic', n: '의무병', em: '🩺', d: '체력 자동 회복 · 스킬: 치유 파동', ab: 'heal', gem: 120, start: 'smg' },
    { id: 'engineer', n: '엔지니어', em: '🔧', d: '포탑이 2배 강해요 · 스킬: 포탑 설치', ab: 'turret', gem: 160, start: 'shotgun' },
    { id: 'pyro', n: '파이로', em: '🔥', d: '불 피해 +50% · 불 면역 · 스킬: 화염 폭발', ab: 'nova', gem: 200, start: 'flame' },
    { id: 'sniper', n: '저격수', em: '🎯', d: '치명타 확률 +20% · 스킬: 시간 느리게', ab: 'slowmo', gem: 220, start: 'sniper' },
    { id: 'tank', n: '탱커', em: '🛡️', d: '체력 +100 · 방어 +20% · 스킬: 무적 방패', ab: 'shield', gem: 260, start: 'lmg' },
    { id: 'ninja', n: '닌자', em: '🥷', d: '이동속도 +25% · 근접 피해 ×2 · 스킬: 순간이동 베기', ab: 'blink', rb: 300, start: 'katana' },
    { id: 'cyborg', n: '사이보그', em: '🤖', d: '드론이 함께 싸워요 · 스킬: 레이저 폭풍', ab: 'laserstorm', rb: 500, start: 'laser' }
  ];

  /* ---------- 매치 상점 ---------- */
  const SHOPITEMS = [
    { id: 'ammo', n: '탄약 채우기', em: '📦', d: '지금 무기 탄약 가득', price: 300 },
    { id: 'armor', n: '방탄복', em: '🦺', d: '방어구 100 (피해 60% 막기)', price: 600 },
    { id: 'medkit', n: '구급상자', em: '💊', d: '체력 가득', price: 450 },
    { id: 'grenade', n: '수류탄 ×2', em: '💣', d: 'G 키 / 💣 버튼으로 던져요', price: 300 },
    { id: 'turret', n: '자동 포탑', em: '🗼', d: '근처 좀비를 자동으로 쏴요 (최대 3)', price: 1800 },
    { id: 'barricade', n: '바리케이드', em: '🧱', d: '좀비를 막는 벽 (최대 6)', price: 450 },
    { id: 'mine', n: '지뢰 ×3', em: '💥', d: '밟으면 펑!', price: 600 },
    { id: 'merc', n: '용병 봇', em: '🤖', d: '함께 싸우는 친구 (최대 2)', price: 2500 },
    { id: 'pap', n: '무기 강화', em: '⚡', d: '지금 무기 피해 ×1.6 · 탄창 ×1.5 (최대 3단계)', price: 5000 }
  ];
  const PERKS = [
    { id: 'jug', n: '체력 증강', em: '❤️', d: '최대 체력 +60', price: 2500, col: '#ef4444' },
    { id: 'quick', n: '빠른 손', em: '✋', d: '장전 속도 ×1.6', price: 2000, col: '#22c55e' },
    { id: 'tap', n: '더블 탭', em: '🍺', d: '연사 ×1.3 · 피해 +10%', price: 3500, col: '#f59e0b' },
    { id: 'speed', n: '스피드 콜라', em: '🥤', d: '이동속도 +20%', price: 2000, col: '#38bdf8' },
    { id: 'vamp', n: '흡혈', em: '🧛', d: '준 피해의 3% 회복', price: 4000, col: '#a855f7' },
    { id: 'lucky', n: '행운', em: '🍀', d: '파워업이 2배 잘 나와요', price: 3000, col: '#4ade80' },
    { id: 'revive', n: '자가 부활', em: '😇', d: '쓰러지면 1번 일어나요', price: 6000, col: '#fde047' }
  ];
  const POWERUPS = [
    { id: 'nuke', n: '핵폭탄', em: '☢️', d: '모든 좀비 처치!', col: 0xfacc15, w: 1 },
    { id: 'insta', n: '한 방', em: '💀', d: '20초 동안 좀비가 한 방에!', col: 0xf8fafc, w: 2 },
    { id: 'double', n: '더블 코인', em: '💰', d: '20초 동안 동전 2배', col: 0xfde047, w: 3 },
    { id: 'maxammo', n: '탄약 가득', em: '🎒', d: '모든 무기 탄약 가득', col: 0x22c55e, w: 3 },
    { id: 'god', n: '무적', em: '🛡️', d: '10초 동안 무적', col: 0x38bdf8, w: 1.5 },
    { id: 'fireammo', n: '불꽃 탄환', em: '🔥', d: '20초 동안 총알이 불태워요', col: 0xf97316, w: 2 },
    { id: 'heal', n: '체력 회복', em: '💗', d: '체력 +50', col: 0xf472b6, w: 3 }
  ];

  /* ---------- 영구 강화 (💎 보석) ---------- */
  const UPGRADES = [
    { id: 'hp', n: '튼튼한 몸', em: '❤️', d: '최대 체력 +15', max: 10, base: 30 },
    { id: 'dmg', n: '날카로운 총알', em: '💥', d: '모든 피해 +6%', max: 10, base: 40 },
    { id: 'speed', n: '날쌘 다리', em: '👟', d: '이동속도 +4%', max: 8, base: 30 },
    { id: 'coin', n: '동전 자석', em: '🪙', d: '동전 +8%', max: 10, base: 35 },
    { id: 'crit', n: '급소 찌르기', em: '🎯', d: '치명타 확률 +3% (피해 ×2.5)', max: 8, base: 45 },
    { id: 'start', n: '든든한 출발', em: '💰', d: '시작 동전 +300', max: 10, base: 25 },
    { id: 'reload', n: '손놀림', em: '✋', d: '장전 속도 +6%', max: 8, base: 30 },
    { id: 'gren', n: '수류탄 가방', em: '💣', d: '시작 수류탄 +1', max: 5, base: 50 }
  ];

  /* ---------- 미션 · 업적 ---------- */
  const MISSIONS = [
    { k: 'kills', n: '좀비 처치', em: '🧟', goal: [60, 150, 300], gem: [10, 20, 35] },
    { k: 'waves', n: '웨이브 버티기', em: '🌊', goal: [5, 10, 18], gem: [10, 20, 35] },
    { k: 'boss', n: '보스 처치', em: '👑', goal: [1, 2, 3], gem: [15, 25, 40] },
    { k: 'crit', n: '치명타', em: '🎯', goal: [30, 80, 160], gem: [8, 15, 25] },
    { k: 'gren', n: '수류탄으로 처치', em: '💣', goal: [5, 15, 30], gem: [8, 15, 25] },
    { k: 'melee', n: '근접 무기로 처치', em: '🗡️', goal: [10, 25, 50], gem: [8, 15, 25] },
    { k: 'power', n: '파워업 줍기', em: '⭐', goal: [3, 6, 12], gem: [8, 15, 25] },
    { k: 'coins', n: '동전 모으기', em: '🪙', goal: [3000, 8000, 20000], gem: [8, 15, 25] }
  ];
  const ACHS = [
    { id: 'k100', n: '좀비 사냥꾼', d: '좀비 100마리', k: 'kills', v: 100 },
    { id: 'k1000', n: '좀비 학살자', d: '좀비 1,000마리', k: 'kills', v: 1000 },
    { id: 'k10000', n: '전설의 생존자', d: '좀비 10,000마리', k: 'kills', v: 10000 },
    { id: 'w10', n: '10웨이브', d: '한 판에 10웨이브', k: 'wave', v: 10 },
    { id: 'w20', n: '20웨이브', d: '한 판에 20웨이브', k: 'wave', v: 20 },
    { id: 'w30', n: '30웨이브', d: '한 판에 30웨이브', k: 'wave', v: 30 },
    { id: 'w50', n: '불멸', d: '한 판에 50웨이브', k: 'wave', v: 50 },
    { id: 'b1', n: '보스 킬러', d: '보스 1마리', k: 'boss', v: 1 },
    { id: 'b25', n: '보스 헌터', d: '보스 25마리', k: 'boss', v: 25 },
    { id: 'm5', n: '세계 여행', d: '경기장 5곳 모두 열기', k: 'maps', v: 5 },
    { id: 'wpn10', n: '무기 수집가', d: '무기 10종 해금', k: 'weps', v: 10 },
    { id: 'lv20', n: '베테랑', d: '계정 레벨 20', k: 'lvl', v: 20 },
    { id: 'g10', n: '첫걸음', d: '10판 플레이', k: 'games', v: 10 },
    { id: 'g100', n: '단골 생존자', d: '100판 플레이', k: 'games', v: 100 },
    { id: 'g500', n: '아레나의 주인', d: '500판 플레이', k: 'games', v: 500 },
    { id: 'cr500', n: '정밀 사격', d: '치명타 500번', k: 'crits', v: 500 },
    { id: 'cr5000', n: '급소의 달인', d: '치명타 5,000번', k: 'crits', v: 5000 },
    { id: 'c1m', n: '동전 부자', d: '동전 누적 100만', k: 'coins', v: 1000000 },
    { id: 'c20m', n: '동전 재벌', d: '동전 누적 2,000만', k: 'coins', v: 20000000 },
    { id: 'd10', n: '굴하지 않는다', d: '10번 쓰러지기', k: 'deaths', v: 10 },
    { id: 'd100', n: '불사조', d: '100번 쓰러지기', k: 'deaths', v: 100 },
    { id: 'dex10', n: '좀비 연구가', d: '좀비 10종 발견', k: 'dex', v: 10 },
    { id: 'dex18', n: '좀비 박사', d: '좀비·보스 18종 발견', k: 'dex', v: 18 },
    { id: 'ch1', n: '마일스톤', d: '10웨이브 상자 열기', k: 'chests', v: 1 },
    { id: 'ch10', n: '보물 사냥꾼', d: '마일스톤 상자 10개', k: 'chests', v: 10 },
    { id: 'pet3', n: '동물 친구', d: '펫 3마리', k: 'pets', v: 3 },
    { id: 'cl4', n: '다재다능', d: '클래스 4개 해금', k: 'classes', v: 4 },
    { id: 'cl8', n: '전직 마스터', d: '클래스 8개 모두 해금', k: 'classes', v: 8 },
    { id: 'up20', n: '강화 중독', d: '영구 강화 20단계', k: 'upgs', v: 20 },
    { id: 'up80', n: '철벽 강화', d: '영구 강화 80단계', k: 'upgs', v: 80 },
    { id: 'ms3', n: '숙련자', d: '무기 3종 숙련 Lv.5', k: 'mastery', v: 3 },
    { id: 'wpn20', n: '무기 박물관', d: '무기 20종 해금', k: 'weps', v: 20 }
  ];

  /* ---------- 로벅스 상점 ---------- */
  const RBSHOP = [
    { id: 'gem100', g: '💎 보석', n: '💎 보석 100개', t: '무기 해금 · 영구 강화에 써요', rb: 30, k: 'gem', v: 100 },
    { id: 'gem600', g: '💎 보석', n: '💎 보석 600개', t: '', rb: 150, k: 'gem', v: 600 },
    { id: 'revive', g: '😇 소모품', n: '😇 부활 토큰', t: '쓰러져도 그 자리에서 1번 부활 (여러 개 보유)', rb: 40, k: 'revive' },
    { id: 'x2gem', g: '♾️ 영구 패스', n: '💎 보석 2배', t: '매치 끝날 때 보석 2배', rb: 250, k: 'perk' },
    { id: 'x2coin', g: '♾️ 영구 패스', n: '🪙 동전 2배', t: '매치 중 동전 2배', rb: 200, k: 'perk' },
    { id: 'startPerk', g: '♾️ 영구 패스', n: '❤️ 체력 증강으로 시작', t: '매 판 체력 증강 퍼크를 가지고 시작', rb: 180, k: 'perk' },
    { id: 'merc', g: '♾️ 영구 패스', n: '🤖 용병 봇과 시작', t: '매 판 용병 봇 1명과 함께 시작', rb: 220, k: 'perk' },
    { id: 'w_raygun', g: '🔫 전용 무기', n: '🛸 레이건', t: '폭발하는 초록 광선 · 영구 해금', rb: 350, k: 'weapon', v: 'raygun' },
    { id: 'w_goldmini', g: '🔫 전용 무기', n: '👑 황금 미니건', t: '탄창 300발의 황금 미니건 · 영구 해금', rb: 500, k: 'weapon', v: 'goldmini' },
    { id: 'c_ninja', g: '🧑 전용 클래스', n: '🥷 닌자', t: '빠른 이동 · 근접 ×2 · 순간이동 베기', rb: 300, k: 'class', v: 'ninja' },
    { id: 'p_dragon', g: '🐾 전용 펫', n: '🐲 황금 드래곤 펫', t: '불덩이 폭발로 함께 싸우는 최강 펫', rb: 400, k: 'pet', v: 'dragon' },
    { id: 'c_cyborg', g: '🧑 전용 클래스', n: '🤖 사이보그', t: '드론과 함께 · 레이저 폭풍', rb: 500, k: 'class', v: 'cyborg' }
  ];

  window.ZAD = { WEAPONS, WPRICE, WGEM, ZOMBIES, BOSSES, MAPS, CLASSES, SHOPITEMS, PERKS, POWERUPS, UPGRADES, MISSIONS, ACHS, RBSHOP };
})();
