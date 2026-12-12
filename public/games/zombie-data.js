/* =====================================================================
   좀비 아레나 — 게임 데이터
   무기 24종 · 좀비 18종 + 보스 5종 · 경기장 5곳 · 클래스 8종
   매치 상점 · 매치 강화(퍼크) · 영구 강화 · 미션 · 업적 · 로벅스 상품
   증강 카드 · 투척 장비 · 무기 부품 · 생존 기지 · 현장 임무 · 경기장 장치
   돌연변이 좀비 · 작전 모드 · 전술 지원 · 작전 특전
   원소 각인 · 원소 반응 · 정예 속성 · 웨이브 현상금 · 첫걸음 안내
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

  /* ---------- 새 좀비 4종 ---------- */
  Object.assign(ZOMBIES, {
    shielder: Z('shielder', '방패 좀비', { hp: 130, spd: 2.3, dmg: 14, coin: 55, col: '#65a30d', shirt: '#1e40af', shieldz: .8, from: 6 }),
    splitter: Z('splitter', '분열 좀비', { hp: 120, spd: 2.5, dmg: 12, coin: 40, col: '#2dd4bf', shirt: '#115e59', split: 3, big: 1.25, r: .75, from: 7 }),
    medic:    Z('medic', '치료 좀비', { hp: 130, spd: 2.5, dmg: 8, coin: 65, col: '#bbf7d0', shirt: '#f8fafc', healer: 1, from: 9 }),
    digger:   Z('digger', '땅굴 좀비', { hp: 100, spd: 3, dmg: 15, coin: 55, col: '#a8a29e', shirt: '#713f12', dig: 1, from: 11 })
  });

  /* ---------- 증강 카드 (웨이브 중간에 하나씩 골라요) ---------- */
  // k: 효과 이름, v: 한 장당 값, max: 한 판에 겹칠 수 있는 장수, rar: 0 일반 1 희귀 2 전설
  const CD = (id, n, em, rar, k, v, max, d) => ({ id, n, em, rar, k, v, max, d });
  const CARDS = [
    CD('c_dmg', '날 선 총알', '💥', 0, 'dmg', .12, 5, '모든 피해 +12%'),
    CD('c_rate', '가벼운 방아쇠', '🔫', 0, 'rate', .1, 4, '연사 속도 +10%'),
    CD('c_reload', '탄창 묘기', '🔄', 0, 'reload', .15, 3, '장전 속도 +15%'),
    CD('c_spd', '바람 신발', '👟', 0, 'spd', .08, 4, '이동속도 +8%'),
    CD('c_hp', '두꺼운 가죽', '❤️', 0, 'hp', 30, 5, '최대 체력 +30 (바로 회복)'),
    CD('c_coin', '주머니 확장', '🪙', 0, 'coin', .15, 4, '동전 +15%'),
    CD('c_crit', '집중력', '🎯', 0, 'crit', .06, 4, '치명타 확률 +6%'),
    CD('c_armor', '조립 방탄판', '🦺', 0, 'waveArmor', 20, 3, '웨이브를 깰 때마다 방어구 +20'),
    CD('c_gren', '폭탄 배달', '💣', 0, 'waveGren', 1, 2, '웨이브를 깰 때마다 투척 장비 +1'),
    CD('c_scrap', '고물 수집', '🔩', 0, 'scrap', .35, 3, '고철을 35% 더 얻어요'),
    CD('c_leech', '흡혈 송곳니', '🦇', 1, 'killHeal', 3, 3, '좀비를 잡을 때마다 체력 +3'),
    CD('c_critd', '급소 도감', '🗡️', 1, 'critDmg', .25, 3, '치명타 피해 +25%'),
    CD('c_burn', '발화 장약', '🔥', 1, 'burn', .12, 3, '12% 확률로 좀비에게 불이 붙어요'),
    CD('c_chill', '서리 탄두', '❄️', 1, 'chill', .15, 3, '15% 확률로 좀비가 느려져요'),
    CD('c_dodge', '잔상', '💨', 1, 'dodge', .08, 3, '8% 확률로 공격을 피해요'),
    CD('c_thorn', '가시 갑옷', '🌵', 1, 'thorns', 60, 3, '나를 때린 좀비가 피해를 받아요'),
    CD('c_boss', '거인 사냥꾼', '👑', 1, 'bossDmg', .2, 3, '보스와 정예에게 피해 +20%'),
    CD('c_cd', '충전 코어', '⚡', 1, 'abCd', .15, 3, '스킬 대기시간 -15%'),
    CD('c_boom', '연쇄 폭발', '☄️', 2, 'killBoom', .08, 3, '잡은 좀비가 8% 확률로 터져요'),
    CD('c_rage', '벼랑 끝', '😤', 2, 'rage', .35, 2, '체력이 40% 아래면 피해 +35%'),
    CD('c_exec', '마무리 일격', '☠️', 2, 'execute', .1, 2, '체력 10% 아래의 일반 좀비는 즉시 처치'),
    CD('c_guard', '수호 천사', '🪽', 2, 'guard', 1, 2, '쓰러질 때 체력 40%로 버텨요 (장당 1번)'),
    CD('c_greed', '위험한 거래', '🎲', 2, 'greed', .5, 1, '동전 +50% · 받는 피해 +20%')
  ];
  const CARD_RAR = [{ n: '일반', col: '#94a3b8', w: 70 }, { n: '희귀', col: '#60a5fa', w: 25 }, { n: '전설', col: '#fbbf24', w: 6 }];

  // 정해진 두 카드를 함께 가지면 추가 효과가 생겨요
  const SYNERGIES = [
    { id: 'sy_fire', n: '화염 폭풍', em: '🌋', need: ['c_burn', 'c_boom'], k: 'killBoom', v: .08, d: '연쇄 폭발 확률 +8%' },
    { id: 'sy_snipe', n: '명사수', em: '🏹', need: ['c_crit', 'c_critd'], k: 'critDmg', v: .35, d: '치명타 피해 +35%' },
    { id: 'sy_wall', n: '걸어다니는 요새', em: '🏯', need: ['c_armor', 'c_thorn'], k: 'thorns', v: 80, d: '가시 피해 +80' },
    { id: 'sy_flow', n: '무한 탄막', em: '🌪️', need: ['c_rate', 'c_reload'], k: 'rate', v: .12, d: '연사 속도 +12%' },
    { id: 'sy_vamp', n: '밤의 사냥꾼', em: '🌙', need: ['c_leech', 'c_spd'], k: 'dodge', v: .07, d: '회피 확률 +7%' },
    { id: 'sy_rich', n: '고물 재벌', em: '💼', need: ['c_coin', 'c_scrap'], k: 'coin', v: .25, d: '동전 +25%' }
  ];

  /* ---------- 투척 장비 ---------- */
  const GADGETS = [
    { id: 'frag', n: '수류탄', em: '💣', cost: 0, d: '터지면서 큰 폭발 피해', col: '#365314' },
    { id: 'molotov', n: '화염병', em: '🍾', cost: 60, d: '떨어진 곳에 불바다를 만들어요', col: '#c2410c' },
    { id: 'cryo', n: '냉동탄', em: '🧊', cost: 90, d: '넓은 범위의 좀비를 3초 동안 얼려요', col: '#38bdf8' },
    { id: 'shock', n: '전기 폭탄', em: '🌩️', cost: 130, d: '좀비를 감전시켜 기절 · 보스에게도 피해', col: '#a78bfa' },
    { id: 'decoy', n: '미끼 인형', em: '🧸', cost: 110, d: '좀비를 끌어모은 뒤 펑 터져요', col: '#f472b6' }
  ];

  /* ---------- 무기 부품 (고철로 만들어 무기마다 달아요) ---------- */
  const SLOTS = [{ id: 'barrel', n: '총열', gun: 1 }, { id: 'mag', n: '탄창', gun: 1 }, { id: 'sight', n: '조준기', gun: 1 }, { id: 'ammo', n: '특수 처리', gun: 1, melee: 1 }, { id: 'grip', n: '손잡이', melee: 1 }];
  const PT = (id, slot, n, em, cost, st, d) => ({ id, slot, n, em, cost, st, d });
  const PARTS = [
    PT('heavy', 'barrel', '묵직한 총열', '🔩', 50, { dmg: .15, rate: -.08 }, '피해 +15% · 연사 -8%'),
    PT('light', 'barrel', '경량 총열', '🪶', 50, { rate: .12, dmg: -.05 }, '연사 +12% · 피해 -5%'),
    PT('long', 'barrel', '긴 총열', '📏', 70, { range: .3, spread: -.2 }, '사거리 +30% · 퍼짐 -20%'),
    PT('extmag', 'mag', '확장 탄창', '📦', 60, { mag: .4, reload: -.1 }, '탄창 +40% · 장전 -10%'),
    PT('fastmag', 'mag', '빠른 탄창', '⏩', 60, { reload: .3 }, '장전 속도 +30%'),
    PT('bigbag', 'mag', '탄약 가방', '🎒', 45, { reserve: .6 }, '예비 탄약 +60%'),
    PT('reddot', 'sight', '도트 조준기', '🔴', 40, { spread: -.4 }, '퍼짐 -40%'),
    PT('scope', 'sight', '확대 조준경', '🔭', 90, { crit: .08, range: .15 }, '치명타 +8% · 사거리 +15%'),
    PT('thermal', 'sight', '열화상 조준기', '🌡️', 120, { bossDmg: .18 }, '보스·정예 피해 +18%'),
    PT('inc', 'ammo', '소이 처리', '🔥', 100, { burn: .18 }, '18% 확률로 불붙이기'),
    PT('frost', 'ammo', '냉각 처리', '❄️', 90, { chill: .22 }, '22% 확률로 느리게'),
    PT('hollow', 'ammo', '급소 처리', '🎯', 110, { critDmg: .3 }, '치명타 피해 +30%'),
    PT('wrap', 'grip', '미끄럼 방지 끈', '🧵', 40, { rate: .15 }, '휘두르는 속도 +15%'),
    PT('weight', 'grip', '무게추', '🏋️', 70, { dmg: .22, rate: -.07 }, '피해 +22% · 속도 -7%'),
    PT('spike', 'grip', '가시 장식', '📌', 100, { crit: .1, dmg: .08 }, '치명타 +10% · 피해 +8%')
  ];

  /* ---------- 생존 기지 시설 ---------- */
  const FACILITIES = [
    { id: 'clinic', n: '의무실', em: '🏥', d: '최대 체력 +8 (단계마다)', base: 40 },
    { id: 'forge', n: '대장간', em: '⚒️', d: '시작 방어구 +12 (단계마다)', base: 50 },
    { id: 'canteen', n: '식당', em: '🍲', d: '동전 +4% (단계마다)', base: 45 },
    { id: 'junk', n: '고물상', em: '🔩', d: '고철 획득 +10% (단계마다)', base: 35 },
    { id: 'radio', n: '무전실', em: '📻', d: '카드 다시 뽑기 비용 -12% · 원정 시간 -8%', base: 55 },
    { id: 'lab', n: '연구실', em: '🧪', d: '희귀·전설 카드가 더 잘 나와요', base: 70 }
  ];
  const EXPEDITIONS = [
    { id: 'near', n: '근처 마트', em: '🏪', min: 5, scrap: [15, 25], gem: [0, 3], d: '짧고 안전한 수색' },
    { id: 'depot', n: '버려진 창고', em: '🏚️', min: 30, scrap: [55, 85], gem: [3, 8], d: '고철이 많이 쌓여 있어요' },
    { id: 'hospital', n: '폐병원', em: '🏨', min: 120, scrap: [130, 190], gem: [10, 18], d: '귀한 물건이 남아 있대요' },
    { id: 'fortress', n: '먼 요새', em: '🏰', min: 480, scrap: [320, 440], gem: [25, 40], d: '자고 일어나면 돌아와요' }
  ];

  /* ---------- 웨이브 현장 임무 ---------- */
  const OBJECTIVES = [
    { id: 'hold', n: '거점 사수', em: '🚩', d: '초록 원 안에서 버텨요', goal: 12, time: 45 },
    { id: 'parts', n: '부품 회수', em: '⚙️', d: '반짝이는 부품 3개를 주워요', goal: 3, time: 40 },
    { id: 'rescue', n: '생존자 구출', em: '🙋', d: '생존자를 데리고 파란 탈출 지점으로', goal: 1, time: 55 },
    { id: 'hunt', n: '현상 좀비', em: '🎯', d: '표시된 좀비를 처치해요', goal: 1, time: 35 },
    { id: 'crits', n: '정밀 사격', em: '💥', d: '치명타를 맞혀요', goal: 10, time: 40 },
    { id: 'nohit', n: '그림자 걸음', em: '🥷', d: '안 맞고 버텨요', goal: 15, time: 50 },
    { id: 'rampage', n: '폭주', em: '🔥', d: '시간 안에 좀비를 잡아요', goal: 15, time: 25 }
  ];

  /* ---------- 경기장 장치 ---------- */
  const DEVICES = {
    heal: { n: '치료대', em: '➕', price: 350, cd: 30, col: '#22c55e', d: '체력 60% 회복' },
    ammo: { n: '탄약대', em: '📦', price: 250, cd: 25, col: '#eab308', d: '모든 탄약 보급' },
    fence: { n: '전기 발전기', em: '⚡', price: 600, cd: 45, col: '#38bdf8', d: '12초 동안 주변 좀비를 지져요' },
    horn: { n: '경보 사이렌', em: '📢', price: 400, cd: 40, col: '#f97316', d: '주변 좀비를 4초 동안 마비' }
  };

  /* ---------- 생존 훈장 (보석 보상 · 한 번씩) ---------- */
  const MD = (id, n, em, k, v, gem) => ({ id, n, em, k, v, gem });
  const MEDALS = [
    MD('m_obj1', '첫 임무', '🚩', 'obj', 1, 8), MD('m_obj25', '해결사', '🧭', 'obj', 25, 25), MD('m_obj100', '현장 대장', '🎖️', 'obj', 100, 60),
    MD('m_card10', '수집 시작', '🃏', 'cards', 10, 8), MD('m_card100', '카드 장인', '🎴', 'cards', 100, 30), MD('m_dex', '모든 카드', '📚', 'carddex', 23, 60),
    MD('m_bar', '불꽃놀이', '🛢️', 'barrels', 20, 12), MD('m_dev', '기계 조작', '🕹️', 'devices', 30, 15), MD('m_res', '구조대', '🚑', 'rescue', 10, 25),
    MD('m_scr', '고철왕', '🔩', 'scrap', 2000, 30), MD('m_part', '정비공', '🔧', 'parts', 8, 20), MD('m_gad', '투척 전문가', '🧨', 'gadgets', 5, 15),
    MD('m_exp', '원정대장', '🗺️', 'exps', 15, 25), MD('m_base', '든든한 기지', '🏕️', 'baselv', 15, 35), MD('m_split', '분열 진압', '🧫', 'splitk', 30, 15),
    MD('m_shld', '방패 부수기', '🛡️', 'shields', 20, 15)
  ];

  /* ---------- 돌연변이 좀비 4종 (돌진 · 박격 · 수호 · 둥지) ---------- */
  Object.assign(ZOMBIES, {
    charger: Z('charger', '돌진 좀비', { hp: 210, spd: 2.7, dmg: 18, coin: 70, col: '#b45309', shirt: '#450a0a', charger: 1, big: 1.3, r: .8, from: 8 }),
    mortar:  Z('mortar', '박격 좀비', { hp: 140, spd: 2.2, dmg: 16, coin: 70, col: '#84cc16', shirt: '#3f3f46', mortar: 1, from: 10 }),
    warden:  Z('warden', '수호 좀비', { hp: 260, spd: 2.2, dmg: 14, coin: 90, col: '#5eead4', shirt: '#134e4a', warden: 1, big: 1.2, r: .75, from: 13 }),
    nest:    Z('nest', '좀비 둥지', { hp: 650, spd: 0, dmg: 0, coin: 120, col: '#86198f', shirt: '#4a044e', nest: 1, r: 1.5, h: 3, from: 999 })
  });

  /* ---------- 작전 모드: 지역 5곳 × 작전 3개 ---------- */
  // type: 목표 종류, lvl: 좀비 세기(웨이브 환산), goal: 목표 수치, par: ⭐ 기준 시간(초), rate: 등장 간격(초), pool: 나오는 좀비
  const OP = (id, map, type, n, o) => Object.assign({ id, map, type, n, lvl: 5, goal: 1, par: 200, rate: 2.4, batch: 2, cap: 18, pool: ['walker'] }, o);
  const OP_CHAPTERS = [
    { id: 'city', n: '1장 · 불 꺼진 도시', em: '🏙️', story: '마지막 통신탑이 조용해졌어요. 도시의 전기를 되살려요.' },
    { id: 'base', n: '2장 · 기지 탈환', em: '🪖', story: '버려진 군사 기지에 보급품이 남아 있대요.' },
    { id: 'grave', n: '3장 · 묘지의 속삭임', em: '🪦', story: '밤마다 묘지에서 둥지가 자라나고 있어요.' },
    { id: 'mall', n: '4장 · 쇼핑몰 대피', em: '🛍️', story: '지붕 위에 생존자들이 갇혀 있어요.' },
    { id: 'volcano', n: '5장 · 근원지', em: '🌋', story: '화산 섬 깊은 곳이 감염의 시작점이에요.' }
  ];
  const OP_STAGES = [
    OP('o11', 'city', 'beacon', '전력 복구', { lvl: 3, goal: 3, par: 110, rate: 2.8, pool: ['walker', 'walker', 'runner'], d: '발전 장치 3곳의 원 안에서 버텨 전기를 켜요' }),
    OP('o12', 'city', 'defend', '통신탑 사수', { lvl: 5, goal: 100, par: 100, rate: 2.5, core: 900, pool: ['walker', 'walker', 'runner', 'crawler', 'boomer'], d: '100초 동안 통신 장치를 지켜요' }),
    OP('o13', 'city', 'boss', '타이탄의 그림자', { lvl: 7, goal: 1, par: 150, rate: 3.4, boss: 'titan', pool: ['walker', 'runner', 'crawler'], d: '도시를 부수는 타이탄을 쓰러뜨려요' }),
    OP('o21', 'base', 'fuel', '연료 회수', { lvl: 7, goal: 8, par: 170, rate: 2.4, pool: ['walker', 'runner', 'armored', 'brute'], d: '연료통 8개를 보급 지점으로 옮겨요 (한 번에 3개)' }),
    OP('o22', 'base', 'escort', '보급 수레 호위', { lvl: 9, goal: 4, par: 150, rate: 2.5, core: 1100, pool: ['walker', 'runner', 'armored', 'charger', 'leaper'], d: '곁에 있어야 수레가 움직여요. 4곳을 지나가요' }),
    OP('o23', 'base', 'hunt', '탈주 실험체', { lvl: 11, goal: 3, par: 170, rate: 2.7, targets: ['charger', 'brute', 'mortar'], pool: ['walker', 'runner', 'armored', 'spitter'], d: '이름 붙은 실험체 셋을 차례로 잡아요' }),
    OP('o31', 'grave', 'nest', '둥지 소탕', { lvl: 10, goal: 3, par: 140, rate: 3, pool: ['walker', 'crawler', 'ghost', 'toxic'], d: '좀비를 낳는 둥지 3개를 부숴요' }),
    OP('o32', 'grave', 'extract', '한밤의 탈출', { lvl: 13, goal: 80, par: 115, rate: 2.2, pool: ['walker', 'runner', 'ghost', 'screamer', 'digger'], d: '80초를 버티고 헬기 착륙장에서 10초 대기' }),
    OP('o33', 'grave', 'boss', '묘지의 왕', { lvl: 15, goal: 1, par: 180, rate: 3.2, boss: 'king', pool: ['walker', 'ghost', 'summoner', 'warden'], d: '되살아난 좀비 왕을 다시 재워요' }),
    OP('o41', 'mall', 'defend', '대피소 방어', { lvl: 13, goal: 130, par: 130, rate: 2.2, core: 1500, pool: ['walker', 'runner', 'screamer', 'charger', 'splitter', 'medic'], d: '130초 동안 대피소 문을 지켜요' }),
    OP('o42', 'mall', 'beacon', '비상등 점화', { lvl: 15, goal: 4, par: 160, rate: 2.1, pool: ['runner', 'armored', 'shielder', 'mortar', 'leaper'], d: '비상등 4개를 켜서 길을 밝혀요' }),
    OP('o43', 'mall', 'escort', '생존자 수송', { lvl: 17, goal: 5, par: 190, rate: 2.2, core: 1700, pool: ['runner', 'armored', 'warden', 'charger', 'boomer'], d: '생존자 수송대를 5곳까지 호위해요' }),
    OP('o51', 'volcano', 'nest', '용암 둥지', { lvl: 17, goal: 4, par: 200, rate: 2.4, pool: ['fire', 'runner', 'brute', 'mortar', 'warden'], d: '용암을 피해 둥지 4개를 부숴요' }),
    OP('o52', 'volcano', 'fuel', '냉각제 확보', { lvl: 19, goal: 12, par: 230, rate: 2, pool: ['fire', 'armored', 'charger', 'splitter', 'ghost'], d: '냉각제 12개를 모아 장치에 넣어요' }),
    OP('o53', 'volcano', 'boss', '감염의 근원', { lvl: 22, goal: 1, par: 240, rate: 2.8, boss: 'dragon', cap: 16, pool: ['fire', 'warden', 'charger', 'medic'], d: '근원지를 지키는 좀비 드래곤을 처치해요' })
  ];

  /* ---------- 전술 지원 (⭐ 별로 해금 · 🔩 고철로 강화) ---------- */
  const SUP = (id, n, em, star, cost, col, d) => ({ id, n, em, star, cost, col, d });
  const SUPPORTS = [
    SUP('napalm', '소이탄 폭격', '🔥', 0, 55, '#f97316', '바라보는 방향으로 불길이 길게 깔려요'),
    SUP('drop', '긴급 보급', '🎒', 0, 60, '#eab308', '체력 · 방어구 · 탄약을 바로 채워요'),
    SUP('emp', '전자 충격파', '⚡', 3, 45, '#38bdf8', '주변 좀비를 모두 마비시켜요'),
    SUP('swarm', '자폭 드론 편대', '🛸', 8, 65, '#a78bfa', '드론들이 가까운 좀비에게 날아가 터져요'),
    SUP('sanct', '치유 성역', '💚', 14, 60, '#22c55e', '원 안에서 체력이 차고 좀비는 느려져요'),
    SUP('vortex', '중력 소용돌이', '🌀', 22, 70, '#818cf8', '좀비를 한곳에 빨아들인 뒤 터뜨려요'),
    SUP('orbital', '위성 광선', '☄️', 30, 95, '#f43f5e', '좀비가 가장 많은 곳에 거대한 광선')
  ];

  /* ---------- 작전 특전 (모은 ⭐ 별을 배분 · 언제든 초기화) ---------- */
  const TL = (id, n, em, v, d) => ({ id, n, em, v, d, max: 3 });
  const OP_TALENTS = [
    TL('charge', '무전 증폭', '📡', .12, '지원 게이지가 12% 빨리 차요'),
    TL('ready', '사전 준비', '🔋', 15, '지원 게이지 15를 채우고 시작해요'),
    TL('power', '정밀 좌표', '🎯', .1, '지원 효과 +10%'),
    TL('thrift', '절약 통신', '💾', .06, '지원 사용 비용 -6%'),
    TL('core', '보강 장갑', '🧱', .15, '지켜야 할 목표의 체력 +15%'),
    TL('fund', '작전 자금', '💰', 250, '작전 시작 동전 +250'),
    TL('quick', '숙련 대원', '⏱️', .12, '장치 점화 · 연료 운반이 12% 수월해요'),
    TL('angel', '구조 약속', '🪽', 1, '작전마다 쓰러질 때 버티기 +1번')
  ];
  MEDALS.push(
    MD('m_op1', '첫 작전', '🎖️', 'opwin', 1, 10), MD('m_op20', '베테랑 대원', '🪖', 'opwin', 20, 30), MD('m_sup50', '무전의 달인', '📻', 'sups', 50, 20),
    MD('m_nest', '둥지 청소부', '🧹', 'nests', 15, 20), MD('m_chg', '투우사', '🐂', 'chargers', 25, 15), MD('m_war', '방벽 붕괴', '💠', 'wardens', 15, 15)
  );

  /* ---------- 주머니 좀비 4종 (보따리 · 눈사람 · 풍선 · 자석) ---------- */
  Object.assign(ZOMBIES, {
    sack:    Z('sack', '보따리 좀비', { hp: 95, spd: 3.7, dmg: 7, coin: 45, col: '#a3e635', shirt: '#92400e', sack: 1, from: 6 }),
    snowman: Z('snowman', '눈사람 좀비', { hp: 190, spd: 2.1, dmg: 13, coin: 60, col: '#e0f2fe', shirt: '#38bdf8', snow: 1, big: 1.15, r: .75, from: 9 }),
    balloon: Z('balloon', '풍선 좀비', { hp: 65, spd: 3.1, dmg: 9, coin: 40, col: '#f9a8d4', shirt: '#db2777', floaty: 1, from: 11 }),
    magnet:  Z('magnet', '자석 좀비', { hp: 240, spd: 2.2, dmg: 15, coin: 80, col: '#93c5fd', shirt: '#b91c1c', magnet: 12, big: 1.2, r: .75, from: 14 })
  });

  /* ---------- 제작 재료 ---------- */
  const MATS = [
    { id: 'cloth', n: '천 조각', em: '🧵', col: '#f9a8d4', w: 5 },
    { id: 'nail', n: '나사못', em: '📎', col: '#cbd5e1', w: 5 },
    { id: 'herb', n: '약초', em: '🌿', col: '#4ade80', w: 4 },
    { id: 'sugar', n: '별사탕', em: '🍬', col: '#fda4af', w: 4 },
    { id: 'cell', n: '건전지', em: '🔋', col: '#fde047', w: 2.5 },
    { id: 'ice', n: '얼음 결정', em: '❄️', col: '#7dd3fc', w: 2 }
  ];
  // 좀비 종류마다 잘 떨어뜨리는 재료
  const MAT_BIAS = { sack: 'cloth', snowman: 'ice', ice: 'ice', balloon: 'sugar', magnet: 'cell', armored: 'nail', shielder: 'nail', medic: 'herb', toxic: 'herb', brute: 'cloth' };

  /* ---------- 제작대 요리 · 도구 (로비에서 만들고 판에서 써요) ---------- */
  const RC = (id, n, em, need, v, d) => ({ id, n, em, need, v, d });
  const RECIPES = [
    RC('sandwich', '잼 샌드위치', '🥪', { herb: 2, sugar: 1 }, 60, '체력 {v} 회복'),
    RC('tape', '테이프 갑옷', '🩹', { cloth: 3, nail: 1 }, 55, '방어구 +{v}'),
    RC('ammobox', '탄약 꾸러미', '🧰', { nail: 3, cloth: 1 }, 100, '모든 총의 탄약을 {v}% 채워요'),
    RC('soda', '번개 음료', '🥤', { sugar: 3, cell: 1 }, 20, '{v}초 동안 이동속도 +35%'),
    RC('popper', '사탕 폭죽', '🎉', { sugar: 4, nail: 2 }, 220, '주변에 폭죽 피해 {v}'),
    RC('popsicle', '꽁꽁 아이스바', '🍧', { ice: 3, sugar: 1 }, 3.5, '주변 좀비를 {v}초 동안 얼려요'),
    RC('charger', '휴대 충전기', '🔌', { cell: 3, nail: 2 }, 60, '스킬 대기 0 · 지원 게이지 +{v}'),
    RC('cookie', '행운 쿠키', '🥠', { sugar: 3, herb: 2 }, 15, '{v}초 동안 동전 2배'),
    RC('teddy', '말하는 곰인형', '🧸', { cloth: 5, cell: 1 }, 9, '좀비를 {v}초 동안 유인해요'),
    RC('wrench', '만능 수리 키트', '🔧', { nail: 4, cell: 1 }, 100, '포탑·바리케이드·함정을 {v}% 수리'),
    RC('rainbow', '무지개 젤리', '🍮', { sugar: 5, ice: 2, herb: 2 }, 6, '{v}초 동안 무적'),
    RC('feast', '생존자 도시락', '🍱', { herb: 5, sugar: 4, cloth: 2 }, 100, '체력·방어구를 {v}% 채우고 수류탄 +2')
  ];

  /* ---------- 함정 (고철로 해금 · 판에서 동전으로 설치) ---------- */
  // scrap: 해금 고철, price: 설치 동전, max: 동시에 놓는 수, uses: 작동 횟수, life: 유지 시간(초), up: 강화 재료
  const TR = (id, n, em, col, o) => Object.assign({ id, n, em, col, scrap: 0, price: 300, max: 3, uses: 0, life: 40, r: 2, dmg: 0, up: 'nail' }, o);
  const TRAPS = [
    TR('pin', '압정 발판', '📌', '#94a3b8', { price: 200, max: 4, uses: 25, dmg: 34, r: 1.7, d: '밟을 때마다 따끔! 25번 작동해요' }),
    TR('tar', '끈끈이 웅덩이', '🍯', '#ca8a04', { scrap: 60, price: 250, life: 24, r: 3.2, up: 'sugar', d: '지나가는 좀비가 아주 느려져요' }),
    TR('spring', '용수철 판', '🌀', '#22c55e', { scrap: 110, price: 300, uses: 10, dmg: 55, r: 1.5, up: 'cloth', d: '좀비를 멀리 튕겨 내요' }),
    TR('fan', '왕 선풍기', '🪭', '#38bdf8', { scrap: 150, price: 400, max: 2, life: 20, r: 7, dmg: 6, up: 'cell', d: '놓은 방향 앞의 좀비를 밀어내요' }),
    TR('bubble', '비눗방울 기계', '🫧', '#a5f3fc', { scrap: 200, price: 500, max: 2, life: 28, r: 6, up: 'herb', d: '좀비를 방울에 가둬 잠깐 멈춰요' }),
    TR('coil', '번개 탑', '⚡', '#818cf8', { scrap: 280, price: 750, max: 2, life: 30, r: 7.5, dmg: 42, up: 'cell', d: '가까운 좀비 3마리를 번갈아 지져요' }),
    TR('jack', '깜짝 상자', '🎁', '#f43f5e', { scrap: 340, price: 600, uses: 1, life: 90, r: 5.5, dmg: 420, up: 'sugar', d: '좀비가 3마리 이상 모이면 크게 펑!' }),
    TR('spa', '포근 난로', '♨️', '#fb923c', { scrap: 400, price: 800, max: 1, life: 25, r: 3.5, dmg: 7, up: 'ice', d: '원 안에서 체력이 차고 얼음·느림이 풀려요' })
  ];
  // 두 함정의 범위가 겹치면 생기는 연계 효과
  const TRAP_COMBOS = [
    { id: 'shockglue', a: 'tar', b: 'coil', n: '찌릿 끈끈이', d: '끈끈이 안의 좀비는 번개 피해 +60%' },
    { id: 'bounce', a: 'spring', b: 'pin', n: '통통 압정', d: '압정 옆 용수철의 피해 +50%' },
    { id: 'foam', a: 'fan', b: 'bubble', n: '거품 폭풍', d: '선풍기 바람 속에서 방울이 2마리씩 잡아요' }
  ];

  /* ---------- 생존자 마을 (의뢰 5단계 · 친해지면 도움) ---------- */
  // k: 세는 기록, v: 목표, scrap/gem/mat: 보상(단계마다 한 번)
  const Q = (k, v, n, scrap, gem, mat) => ({ k, v, n, scrap, gem, mat });
  const VILLAGERS = [
    { id: 'chef', n: '보리 아주머니', em: '👩‍🍳', perk: '만든 요리·도구 효과 +6%', d: '마을 식당을 다시 열고 싶어 해요', quests: [
      Q('matk', 10, '요리 재료를 모아 주렴', 20, 5, { herb: 3, sugar: 3 }), Q('crafted', 3, '제작대에서 세 가지를 만들어 보렴', 35, 8, { herb: 4 }),
      Q('used', 6, '만든 것을 판에서 써 보렴', 50, 10, { sugar: 5 }), Q('vwave', 30, '식당 문 앞의 밤을 지켜 주렴', 80, 15, { ice: 4 }),
      Q('crafted', 15, '잔치 준비를 도와주렴', 130, 30, { herb: 8, sugar: 8 })
    ] },
    { id: 'tinker', n: '뚝딱 박사', em: '👨‍🔧', perk: '함정 설치비 -5%', d: '괴짜 발명가. 함정 이야기만 해요', quests: [
      Q('trapset', 5, '함정을 설치해 보게', 25, 5, { nail: 5 }), Q('trapk', 20, '함정으로 좀비를 쓰러뜨려 주게', 45, 8, { nail: 4, cell: 2 }),
      Q('devices', 6, '경기장 장치를 점검해 주게', 60, 10, { cell: 4 }), Q('trapk', 120, '내 발명품의 힘을 증명해 주게', 100, 18, { nail: 10 }),
      Q('combo', 8, '함정 연계를 실험해 주게', 160, 30, { cell: 8 })
    ] },
    { id: 'scout', n: '날쌘 소미', em: '🏃‍♀️', perk: '재료가 떨어질 확률 +8%', d: '지름길을 모두 아는 정찰대원', quests: [
      Q('obj', 3, '현장 임무를 해결해 줘', 25, 6, { cloth: 4 }), Q('oddk', 15, '수상한 주머니 좀비들을 막아 줘', 45, 9, { cloth: 5 }),
      Q('barrels', 8, '길을 막는 통을 터뜨려 줘', 55, 10, { nail: 6 }), Q('matk', 120, '창고를 가득 채우자', 100, 18, { cloth: 8, ice: 3 }),
      Q('obj', 25, '정찰 임무를 끝까지 함께해 줘', 170, 32, { cell: 6 })
    ] },
    { id: 'nurse', n: '하늘 간호사', em: '👩‍⚕️', perk: '최대 체력 +6', d: '다친 사람을 그냥 지나치지 못해요', quests: [
      Q('vwave', 10, '환자들이 쉴 시간을 벌어 주세요', 25, 5, { herb: 5 }), Q('used', 3, '챙겨 간 물건으로 몸을 돌보세요', 35, 8, { herb: 4, cloth: 3 }),
      Q('rescue', 3, '길 잃은 생존자를 데려와 주세요', 70, 14, { herb: 6 }), Q('sups', 15, '무전 지원으로 마을을 도와주세요', 90, 16, { cell: 4 }),
      Q('vwave', 120, '긴 밤을 함께 버텨 주세요', 180, 35, { herb: 12 })
    ] },
    { id: 'kid', n: '꼬마 두리', em: '🧒', perk: '함정 작동 횟수·시간 +6%', d: '좀비 도감을 만드는 호기심 대장', quests: [
      Q('oddk', 5, '보따리 좀비 친구들을 보고 싶어요', 20, 5, { sugar: 4 }), Q('trapset', 20, '멋진 함정 놀이터를 보여 주세요', 40, 8, { sugar: 5 }),
      Q('splitk', 10, '말랑말랑 분열 좀비를 관찰해 주세요', 55, 10, { ice: 3 }), Q('shields', 10, '방패 좀비의 방패를 구경하고 싶어요', 80, 14, { nail: 8 }),
      Q('oddk', 100, '주머니 좀비 도감을 완성해 주세요', 170, 32, { sugar: 10, cell: 5 })
    ] }
  ];
  // 날마다 바뀌는 배달 주문 후보
  const OD = (id, who, em, n, need, scrap, gem) => ({ id, who, em, n, need, scrap, gem });
  const ORDERS = [
    OD('o_soup', 'chef', '🍲', '따뜻한 수프 재료', { herb: 5, sugar: 2 }, 30, 5),
    OD('o_blanket', 'nurse', '🛏️', '담요 만들 천', { cloth: 7 }, 28, 4),
    OD('o_fence', 'tinker', '🚧', '울타리 고칠 못', { nail: 8 }, 32, 4),
    OD('o_lamp', 'scout', '🔦', '손전등 건전지', { cell: 4 }, 34, 6),
    OD('o_party', 'kid', '🎈', '생일 잔치 사탕', { sugar: 7 }, 26, 5),
    OD('o_cold', 'nurse', '🧊', '열 내리는 얼음', { ice: 4 }, 36, 6),
    OD('o_doll', 'kid', '🪆', '인형 옷감', { cloth: 4, nail: 2 }, 28, 4),
    OD('o_radio', 'tinker', '📻', '라디오 부품', { cell: 3, nail: 4 }, 42, 7),
    OD('o_tea', 'chef', '🍵', '향긋한 풀차', { herb: 4, ice: 2 }, 34, 6)
  ];
  MEDALS.push(
    MD('m_trap', '함정 설계사', '🪤', 'trapset', 50, 20), MD('m_trapk', '손 안 대고 청소', '🧲', 'trapk', 200, 35), MD('m_combo', '연계의 달인', '🔗', 'combo', 20, 20),
    MD('m_craft', '제작 장인', '🍳', 'crafted', 30, 25), MD('m_used', '알뜰한 생존자', '🎒', 'used', 40, 20), MD('m_odd', '주머니 사냥꾼', '👜', 'oddk', 60, 20),
    MD('m_quest', '마을의 영웅', '🏘️', 'quests', 25, 80), MD('m_deli', '성실한 배달부', '📦', 'delivers', 20, 30)
  );

  /* ---------- 원소 각인 ---------- */
  // 매치 상점에서 든 무기에 원소를 새겨요. 서로 다른 두 원소가 한 좀비에 겹치면 반응이 터져요
  const EL = (id, n, em, col, d, lv) => ({ id, n, em, col, d, lv });
  const ELEMENTS = [
    EL('fire', '화염', '🔥', '#fb923c', '맞은 좀비가 불타요', ['약한 불', '센 불', '지옥불']),
    EL('ice', '냉기', '❄️', '#7dd3fc', '맞은 좀비가 느려져요', ['서리', '한기', '가끔 꽁꽁 얼림']),
    EL('volt', '번개', '⚡', '#fde047', '맞은 좀비가 잠깐 멈칫해요', ['감전', '옆 좀비에게 튐', '긴 감전']),
    EL('venom', '맹독', '☠️', '#c084fc', '독이 퍼지고 더 아프게 맞아요', ['묽은 독', '진한 독', '맹독'])
  ];
  const ELEM_PRICE = [600, 1200, 2400];
  // mult: 무기 한 발 피해의 몇 배
  const RX = (id, a, b, n, em, col, mult, d) => ({ id, a, b, n, em, col, mult, d });
  const REACTIONS = [
    RX('steam', 'fire', 'ice', '증기 폭발', '♨️', '#e2e8f0', 2.2, '주변까지 뜨거운 김이 터져요'),
    RX('toxfire', 'fire', 'venom', '맹독 폭발', '💥', '#f97316', 3, '독 가스에 불이 붙어 좁게 크게 터져요'),
    RX('plasma', 'fire', 'volt', '플라즈마', '🌟', '#f0abfc', 4.5, '한 마리에게 아주 큰 피해'),
    RX('shatter', 'ice', 'volt', '파쇄', '💎', '#a5f3fc', 3, '얼음이 깨지며 주변을 얼려요'),
    RX('frostbite', 'ice', 'venom', '동상', '🥶', '#93c5fd', 1.5, '최대 체력의 일부를 깎아요 (보스에게도)'),
    RX('surge', 'volt', 'venom', '감전 연쇄', '🌩️', '#a3e635', 1.3, '번개가 여러 좀비를 차례로 타고 가요')
  ];
  const RX_GOALS = [{ n: 1, gem: 10 }, { n: 25, gem: 20 }, { n: 150, gem: 50 }];

  /* ---------- 좀비별 원소 상성 ---------- */
  // weak: 약점(피해 1.3배) · res: 저항(피해 0.85배, 원소가 안 달라붙어요)
  const ZE = (weak, res) => ({ weak, res });
  const ZELEM = {
    runner: ZE('ice'), crawler: ZE('fire'), brute: ZE('venom'), fire: ZE('ice', 'fire'), ice: ZE('fire', 'ice'),
    toxic: ZE('fire', 'venom'), armored: ZE('volt'), ghost: ZE('volt', 'venom'), boomer: ZE('ice', 'fire'), leaper: ZE('ice'),
    summoner: ZE('fire'), screamer: ZE('volt'), spitter: ZE('volt', 'venom'), charger: ZE('venom'), warden: ZE('volt'), sack: ZE('fire')
  };
  // 가장 많이 아프게 한 것에 맞춰 결과 화면에서 알려 줘요
  const HURT_TIPS = {
    walker: '일반 좀비는 뒷걸음치며 쏘면 한 대도 안 맞을 수 있어요.',
    runner: '달리는 좀비는 ❄️ 냉기로 늦추면 쉬워요.',
    brute: '덩치 좀비는 ☠️ 맹독이 약점이에요. 거리를 두고 쏴요.',
    crawler: '기는 좀비는 발밑을 조심해요. 화살표와 지도를 자주 봐요.',
    spitter: '침 뱉는 좀비는 먼저 잡아요. 옆으로 움직이면 침을 피해요.',
    boomer: '폭탄 좀비는 멀리서 터뜨리면 다른 좀비까지 휩쓸려요.',
    fire: '불 좀비는 ❄️ 냉기가 약점이에요.',
    ice: '얼음 좀비는 🔥 화염이 약점이에요.',
    toxic: '독 좀비가 남긴 웅덩이는 밟지 마세요.',
    armored: '갑옷 좀비는 ⚡ 번개나 💣 폭발로 상대해요.',
    leaper: '뛰는 좀비가 웅크리면 💨 대시로 피해요.',
    charger: '돌진 좀비는 빨간 길이 보이면 옆으로 비켜요.',
    boss: '보스 가슴의 푸른 약점이 빛날 때 몰아서 쏘면 멈춰요.',
    thorn: '🌵 가시 정예는 멀리서 쏴요.',
    blast: '빨간 원이 생기면 바로 벗어나요.',
    lava: '용암 웅덩이 위에서는 싸우지 마세요.',
    poison: '독에 걸리면 잠깐 물러나서 체력을 아껴요.'
  };

  /* ---------- 정예 좀비 속성 ---------- */
  // weak: 이 원소가 걸려 있으면 속성이 약해져요
  const AF = (id, n, em, col, weak, d, tip) => ({ id, n, em, col, weak, d, tip });
  const AFFIXES = [
    AF('shield', '보호막', '🛡️', '#60a5fa', 'volt', '보호막이 피해를 대신 받고 다시 차올라요', '⚡ 번개에 보호막이 3배로 깎여요'),
    AF('vamp', '흡혈', '🩸', '#f43f5e', 'venom', '나를 때리면 체력을 되찾아요', '☠️ 중독되면 흡혈을 못 해요'),
    AF('split', '분열', '🪞', '#34d399', 'ice', '쓰러지면 작은 좀비 셋으로 나뉘어요', '❄️ 얼어 있을 때 잡으면 안 나뉘어요'),
    AF('haste', '가속', '💨', '#facc15', 'ice', '주변 좀비를 빠르게 만들어요', '❄️ 차가우면 가속이 꺼져요'),
    AF('blast', '자폭', '💣', '#fb923c', 'ice', '쓰러진 자리가 잠시 뒤 터져요', '❄️ 얼려서 잡으면 안 터져요'),
    AF('regen', '재생', '💚', '#4ade80', 'fire', '상처가 계속 아물어요', '🔥 불타는 동안은 재생이 멈춰요'),
    AF('thorns', '가시', '🌵', '#a3e635', 'venom', '가까이에서 때리면 따끔해요', '멀리서 쏘거나 ☠️ 중독시켜요'),
    AF('blink', '순간이동', '🌀', '#c084fc', 'volt', '보라색 표시가 뜨면 그 자리로 순간이동해요', '⚡ 감전 중에는 이동 못 해요'),
    AF('frost', '냉기 오라', '🧊', '#7dd3fc', 'fire', '가까이 가면 내가 느려져요', '🔥 불붙이면 오라가 꺼져요'),
    AF('chief', '두목', '👑', '#fde047', '', '아주 튼튼하지만 동전과 보급품을 잔뜩 줘요', '놓치지 말고 잡아요!')
  ];
  const AFFIX_GOALS = [{ n: 1, gem: 15 }, { n: 15, gem: 30 }, { n: 60, gem: 60 }];

  /* ---------- 웨이브 현상금 ---------- */
  // k: 세는 것 · base/per: 목표 = base + 웨이브 × per · r: 보상 · need: 뜨는 조건
  const BN = (id, n, em, k, base, per, max, r, d, need) => ({ id, n, em, k, base, per, max, r, d, need });
  const BOUNTIES = [
    BN('kills_fast', '속전속결', '⏱️', 'quick', 45, 2, 100, 'coins', '{n}초 안에 웨이브 끝내기'),
    BN('nohit', '그림자처럼', '🥷', 'nohit', 1, 0, 1, 'armor', '한 대도 맞지 않고 끝내기'),
    BN('tough', '버티는 힘', '🧱', 'lowhurt', 30, 3, 90, 'heal', '받은 피해 {n} 이하로 끝내기'),
    BN('crit', '급소 사냥', '🎯', 'crit', 3, .4, 14, 'coins', '치명타로 {n}번 맞히기'),
    BN('melee', '주먹이 먼저', '🏏', 'melee', 2, .3, 10, 'heal', '근접 공격으로 {n}마리', 'melee'),
    BN('gren', '폭파 전문가', '💣', 'gren', 2, .2, 7, 'gren', '투척 장비로 {n}마리'),
    BN('combo', '멈추지 마', '🔥', 'combo', 6, .5, 25, 'coins', '{n} 연속 처치 만들기'),
    BN('swap', '부무장 활약', '🔁', 'second', 4, .5, 18, 'coins', '두 번째 · 세 번째 무기로 {n}마리'),
    BN('close', '코앞에서', '😤', 'close', 4, .4, 16, 'armor', '4걸음 안의 좀비 {n}마리'),
    BN('far', '저격 연습', '🔭', 'far', 3, .4, 14, 'coins', '10걸음 넘게 먼 좀비 {n}마리'),
    BN('nodash', '뚜벅뚜벅', '🚶', 'nodash', 1, 0, 1, 'coins', '대시 없이 끝내기'),
    BN('nograb', '아껴 쓰기', '🎒', 'nogren', 1, 0, 1, 'gren', '투척 장비를 안 쓰고 끝내기'),
    BN('react', '과학 실험', '⚗️', 'react', 2, .3, 10, 'elem', '원소 반응 {n}번 터뜨리기', 'elem'),
    BN('elite', '정예 사냥꾼', '⭐', 'elite', 1, 0, 1, 'scrap', '정예 좀비 1마리 잡기', 'elite'),
    BN('trap', '함정 놀이', '🪤', 'trap', 2, .3, 10, 'scrap', '함정으로 {n}마리', 'trap'),
    BN('move', '부지런한 발', '👟', 'move', 40, 4, 120, 'coins', '{n}걸음 움직이면서 끝내기')
  ];
  const BOUNTY_REWARD = { coins: ['🪙', '동전 두둑이'], armor: ['🦺', '방탄 조각 +50'], heal: ['💊', '체력 가득'], gren: ['💣', '투척 장비 +2'], scrap: ['🔩', '고철 + 동전'], elem: ['⚗️', '각인 1단계 무료 상승'] };

  /* ---------- 첫걸음 안내 ---------- */
  const GUIDE_STEPS = [
    { id: 'move', n: '움직여 보기', d: '왼쪽 아래를 끌어서 걸어요', pc: 'WASD 로 걸어요', goal: 12 },
    { id: 'kill', n: '좀비 5마리 잡기', d: '오른쪽을 끌어 조준해요 · 자동 사격도 돼요', pc: '마우스로 조준하고 클릭!', goal: 5 },
    { id: 'wave', n: '1웨이브 끝내기', d: '남은 좀비는 화살표를 따라가요', pc: '남은 좀비는 화살표를 따라가요', goal: 1 },
    { id: 'shop', n: '상점에서 하나 사기', d: '🛒 버튼을 눌러요', pc: 'B 키로 상점을 열어요', goal: 1 },
    { id: 'bounty', n: '현상금 고르기', d: '준비 시간에 위쪽 카드 하나를 눌러요', pc: '준비 시간에 위쪽 카드 하나를 눌러요', goal: 1 },
    { id: 'elem', n: '원소 각인하기', d: '🛒 → ⚗️ 각인 에서 무기에 원소를 새겨요', pc: 'B → ⚗️ 각인', goal: 1 }
  ];
  const GUIDE_GEM = 60;

  /* ---------- 새 업적 ---------- */
  MEDALS.push(
    MD('m_react', '원소 연구가', '⚗️', 'react', 100, 30), MD('m_react2', '연쇄 반응', '🌩️', 'react', 600, 80), MD('m_elite', '정예 사냥꾼', '⭐', 'elitek', 50, 40),
    MD('m_bounty', '현상금 사냥꾼', '📋', 'bounty', 30, 35), MD('m_weak', '약점 간파', '💫', 'weak', 15, 40), MD('m_extract', '무사 귀환', '🚁', 'extract', 5, 50)
  );

  window.ZAD = { ZELEM, HURT_TIPS, ELEMENTS, ELEM_PRICE, REACTIONS, RX_GOALS, AFFIXES, AFFIX_GOALS, BOUNTIES, BOUNTY_REWARD, GUIDE_STEPS, GUIDE_GEM, MATS, MAT_BIAS, RECIPES, TRAPS, TRAP_COMBOS, VILLAGERS, ORDERS, OP_CHAPTERS, OP_STAGES, SUPPORTS, OP_TALENTS, SYNERGIES, CARDS, CARD_RAR, GADGETS, SLOTS, PARTS, FACILITIES, EXPEDITIONS, OBJECTIVES, DEVICES, MEDALS, WEAPONS, WPRICE, WGEM, ZOMBIES, BOSSES, MAPS, CLASSES, SHOPITEMS, PERKS, POWERUPS, UPGRADES, MISSIONS, ACHS, RBSHOP };
})();
