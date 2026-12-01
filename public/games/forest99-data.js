/* 99 Nights in the Forest — 게임 데이터 (아이템 · 도구 · 몬스터 · 제작 · 클래스 · 상점) */
(function () {
  'use strict';

  /* ---------- 주머니에 담기는 아이템 ---------- */
  // fuel: 모닥불 연료량, grow: 모닥불 성장 점수, scrap: 제작대 고철 점수
  // food: 배고픔 회복, cook: 구우면 바뀌는 아이템, heal: 체력 회복
  const IT = {
    log:       { n: '통나무',            em: '🪵', fuel: 15, grow: 1, col: '#8b5a2b', shape: 'log' },
    coal:      { n: '석탄',              em: '⚫', fuel: 32, grow: 2, col: '#1f2937', shape: 'rock' },
    fuel:      { n: '연료통',            em: '🛢️', fuel: 65, grow: 3, col: '#dc2626', shape: 'can' },
    chair:     { n: '부서진 의자',        em: '🪑', fuel: 10, grow: 1, scrap: 2, col: '#a16207', shape: 'box' },
    bolt:      { n: '볼트',              em: '🔩', scrap: 2, col: '#9ca3af', shape: 'small' },
    sheet:     { n: '철판',              em: '🟫', scrap: 4, col: '#78716c', shape: 'flat' },
    tire:      { n: '타이어',            em: '🛞', scrap: 5, fuel: 20, grow: 1, col: '#111827', shape: 'tire' },
    radio:     { n: '낡은 라디오',        em: '📻', scrap: 6, col: '#92400e', shape: 'box' },
    fan:       { n: '고장난 선풍기',      em: '🌀', scrap: 8, col: '#e5e7eb', shape: 'box' },
    microwave: { n: '고장난 전자레인지',   em: '📦', scrap: 12, col: '#d1d5db', shape: 'box' },
    carrot:    { n: '당근',              em: '🥕', food: 10, col: '#f97316', shape: 'food' },
    berry:     { n: '베리',              em: '🫐', food: 6, col: '#6366f1', shape: 'food' },
    apple:     { n: '사과',              em: '🍎', food: 12, col: '#ef4444', shape: 'food' },
    morsel:    { n: '생고기 조각',        em: '🥩', food: 4, cook: 'cmorsel', raw: 1, col: '#f87171', shape: 'food' },
    steak:     { n: '생스테이크',         em: '🍖', food: 7, cook: 'csteak', raw: 1, col: '#dc2626', shape: 'food' },
    cmorsel:   { n: '구운 고기 조각',     em: '🍢', food: 25, col: '#92400e', shape: 'food' },
    csteak:    { n: '구운 스테이크',      em: '🍗', food: 45, col: '#78350f', shape: 'food' },
    stew:      { n: '고기 스튜',          em: '🍲', food: 100, heal: 20, col: '#b45309', shape: 'food' },
    bandage:   { n: '붕대',              em: '🩹', heal: 30, col: '#fef3c7', shape: 'small' },
    medkit:    { n: '구급상자',           em: '💊', heal: 80, col: '#ef4444', shape: 'box' },
    ammo1:     { n: '리볼버 탄약',        em: '🔸', ammo: 'rev', amt: 6, col: '#f59e0b', shape: 'small' },
    ammo2:     { n: '소총 탄약',          em: '🔶', ammo: 'rifle', amt: 5, col: '#d97706', shape: 'small' },
    pelt:      { n: '늑대 가죽',          em: '🐺', scrap: 3, col: '#6b7280', shape: 'flat' },
    apelt:     { n: '알파 늑대 가죽',      em: '🐺', scrap: 7, col: '#374151', shape: 'flat' },
    bpelt:     { n: '곰 가죽',            em: '🐻', scrap: 11, col: '#78350f', shape: 'flat' },
    foot:      { n: '토끼 발',            em: '🐾', scrap: 1, luck: 1, col: '#f5f5f4', shape: 'small' },
    gem:       { n: '컬트 보석',          em: '💠', scrap: 15, col: '#a855f7', shape: 'gem' },
    battery:   { n: '건전지',            em: '🔋', bat: 60, col: '#22c55e', shape: 'small' },
    sapling:   { n: '묘목',              em: '🌱', plant: 1, col: '#22c55e', shape: 'small' }
  };

  /* ---------- 도구 ---------- */
  const AXES = [
    { n: '낡은 도끼',   em: '🪓', dmg: 12, chop: 1,   cd: .55, col: '#9ca3af' },
    { n: '좋은 도끼',   em: '🪓', dmg: 20, chop: 2,   cd: .5,  col: '#60a5fa' },
    { n: '강한 도끼',   em: '🪓', dmg: 32, chop: 3.5, cd: .45, col: '#f59e0b' },
    { n: '전기톱',      em: '🪚', dmg: 14, chop: 1.6, cd: .12, col: '#ef4444', saw: 1 }
  ];
  const WEAPONS = {
    spear:    { n: '창',           em: '🔱', dmg: 34,  range: 3.6, cd: .7,  melee: 1 },
    katana:   { n: '카타나',       em: '🗡️', dmg: 55,  range: 3.2, cd: .4,  melee: 1 },
    revolver: { n: '리볼버',       em: '🔫', dmg: 48,  range: 38,  cd: .45, ammo: 'rev' },
    rifle:    { n: '소총',         em: '🎯', dmg: 120, range: 65,  cd: 1.1, ammo: 'rifle' },
    flame:    { n: '화염방사기',   em: '🔥', dmg: 9,   range: 9,   cd: .08, ammo: 'fuelAmmo', cone: 1 }
  };
  const LIGHTS = [
    { n: '낡은 손전등', range: 17, bat: 70,  stun: 1,   ang: .32 },
    { n: '강한 손전등', range: 27, bat: 150, stun: 1.7, ang: .38 },
    { n: '전술 손전등', range: 38, bat: 320, stun: 2.6, ang: .44 }
  ];
  const SACKS = [
    { n: '낡은 주머니', cap: 5 },
    { n: '좋은 주머니', cap: 10 },
    { n: '거대한 주머니', cap: 15 },
    { n: '지옥불 주머니', cap: 22 },
    { n: '공허 주머니', cap: 30 }
  ];

  /* ---------- 몬스터 ---------- */
  const MOB = {
    bunny:   { n: '토끼',       hp: 22,  dmg: 0,  spd: 6.5, r: .55, col: '#e7e0d4', col2: '#f5c2c7', drop: [['morsel', 1], ['foot', .22]], passive: 1, quad: 1, size: .55 },
    wolf:    { n: '늑대',       hp: 75,  dmg: 10, spd: 7.4, r: .85, col: '#6b7280', col2: '#d1d5db', drop: [['morsel', 1], ['pelt', .55]], aggro: 15, quad: 1, size: 1 },
    alpha:   { n: '알파 늑대',   hp: 190, dmg: 19, spd: 8,   r: 1.05, col: '#27272a', col2: '#ef4444', drop: [['steak', 1], ['apelt', .7]], aggro: 20, quad: 1, size: 1.35 },
    bear:    { n: '곰',         hp: 380, dmg: 30, spd: 6,   r: 1.4, col: '#5b3a1e', col2: '#3f2814', drop: [['steak', 2], ['bpelt', .8]], aggro: 13, quad: 1, size: 1.9 },
    polar:   { n: '북극곰',     hp: 620, dmg: 40, spd: 6.2, r: 1.5, col: '#f1f5f9', col2: '#cbd5e1', drop: [['steak', 3], ['bpelt', 1]], aggro: 15, quad: 1, size: 2.1 },
    cultist: { n: '컬트 신도',   hp: 95,  dmg: 12, spd: 6.3, r: .6, col: '#7f1d1d', col2: '#111827', drop: [['gem', .3], ['bolt', .5], ['ammo1', .15]], aggro: 60, human: 1 },
    archer:  { n: '석궁 신도',   hp: 75,  dmg: 14, spd: 5.6, r: .6, col: '#3f1d5c', col2: '#111827', drop: [['gem', .4], ['ammo1', .3]], aggro: 60, human: 1, ranged: 24 },
    juggernaut: { n: '거대 신도', hp: 520, dmg: 28, spd: 5.2, r: 1, col: '#450a0a', col2: '#f59e0b', drop: [['gem', 1], ['gem', .6], ['ammo2', .5]], aggro: 60, human: 1, big: 1 }
  };

  /* ---------- 아이들 ---------- */
  const KIDS = [
    { n: '공룡 소년',  em: '🦖', col: '#22c55e', col2: '#86efac', dist: 78,  guard: [['wolf', 4]], den: '늑대 굴' },
    { n: '크라켄 소년', em: '🐙', col: '#a855f7', col2: '#f0abfc', dist: 122, guard: [['alpha', 2], ['wolf', 2]], den: '알파 늑대 굴' },
    { n: '오징어 소년', em: '🦑', col: '#ec4899', col2: '#fbcfe8', dist: 168, guard: [['bear', 2]], den: '곰 동굴' },
    { n: '코알라 소년', em: '🐨', col: '#9ca3af', col2: '#e5e7eb', dist: 218, guard: [['cultist', 4], ['archer', 2], ['juggernaut', 1]], den: '컬트 야영지' }
  ];

  /* ---------- 모닥불 · 제작대 ---------- */
  const FIRE_GROW = [0, 0, 10, 26, 48, 76, 110];        // 레벨 n이 되려면 누적 성장 점수
  const FIRE_FOG = [0, 92, 132, 172, 214, 258, 300];     // 레벨별 탐험 가능 반경
  const FIRE_MAX = [0, 100, 120, 140, 165, 190, 220];    // 레벨별 최대 연료
  const BENCH_UP = [0, 0, 20, 45, 80, 130];               // 제작대 레벨 n이 되려면 필요한 고철 점수

  // 제작 레시피: lv=필요 제작대 레벨, c=고철 점수, k=종류
  const RECIPES = [
    { id: 'map',      n: '지도',           em: '🗺️', lv: 1, c: 8,  k: 'once',  t: '오른쪽 위에 미니맵이 생겨요 (상자·아이 위치 표시)' },
    { id: 'bandage',  n: '붕대',           em: '🩹', lv: 1, c: 4,  k: 'item',  t: '체력 30 회복 아이템' },
    { id: 'bed',      n: '침대',           em: '🛏️', lv: 1, c: 14, k: 'place', t: '밤에 자면 시간이 빨리 흘러요 · 죽으면 침대에서 다시 시작 (1회)' },
    { id: 'rtrap',    n: '토끼 덫',         em: '🪤', lv: 1, c: 10, k: 'place', t: '40초마다 생고기 조각이 잡혀요' },
    { id: 'battery',  n: '건전지',          em: '🔋', lv: 1, c: 5,  k: 'item',  t: '손전등 배터리 충전' },
    { id: 'ammo1',    n: '리볼버 탄약',      em: '🔸', lv: 2, c: 6,  k: 'item',  t: '리볼버 탄약 6발' },
    { id: 'wtrap',    n: '곰 덫',           em: '⚙️', lv: 2, c: 16, k: 'place', t: '밟은 몬스터에게 큰 피해 + 묶기 (20초마다 재장전)' },
    { id: 'pot',      n: '요리 솥',         em: '🍲', lv: 2, c: 18, k: 'place', t: '고기 + 당근 → 스튜 (배고픔 100 · 체력 20)' },
    { id: 'gsack',    n: '좋은 주머니',      em: '🎒', lv: 2, c: 25, k: 'sack',  v: 1, t: '주머니 10칸' },
    { id: 'gaxe',     n: '좋은 도끼',        em: '🪓', lv: 2, c: 22, k: 'axe',   v: 1, t: '벌목 ×2 · 공격력 20' },
    { id: 'medkit',   n: '구급상자',         em: '💊', lv: 3, c: 12, k: 'item',  t: '체력 80 회복' },
    { id: 'ammo2',    n: '소총 탄약',        em: '🔶', lv: 3, c: 9,  k: 'item',  t: '소총 탄약 5발' },
    { id: 'slight',   n: '강한 손전등',      em: '🔦', lv: 3, c: 30, k: 'light', v: 1, t: '사거리·배터리·기절 강화' },
    { id: 'saxe',     n: '강한 도끼',        em: '🪓', lv: 3, c: 40, k: 'axe',   v: 2, t: '벌목 ×3.5 · 공격력 32' },
    { id: 'chopper',  n: '자동 벌목기',      em: '🏭', lv: 3, c: 35, k: 'place', t: '25초마다 통나무 1개를 만들어요' },
    { id: 'spikes',   n: '가시 방벽',        em: '🌵', lv: 4, c: 45, k: 'place', t: '주변에 들어온 적에게 계속 피해' },
    { id: 'bsack',    n: '거대한 주머니',    em: '🎒', lv: 4, c: 50, k: 'sack',  v: 2, t: '주머니 15칸' },
    { id: 'spear',    n: '창',              em: '🔱', lv: 4, c: 38, k: 'weapon', v: 'spear', t: '사거리가 긴 근접 무기' },
    { id: 'rod',      n: '피뢰침 토템',      em: '⚡', lv: 4, c: 55, k: 'place', t: '밤마다 주변 적에게 번개를 떨어뜨려요' },
    { id: 'isack',    n: '지옥불 주머니',    em: '🎒', lv: 5, c: 90, k: 'sack',  v: 3, t: '주머니 22칸' },
    { id: 'turret',   n: '화염 포탑',        em: '🗼', lv: 5, c: 100, k: 'place', t: '18m 안의 적을 자동으로 공격' },
    { id: 'tlight',   n: '전술 손전등',      em: '🔦', lv: 5, c: 80, k: 'light', v: 2, t: '최고 성능 손전등' }
  ];

  /* ---------- 상자 ---------- */
  const CHESTS = {
    wood: { n: '나무 상자', col: '#a16207', band: '#78350f', loot: ['bandage', 'carrot', 'coal', 'bolt', 'sheet', 'battery', 'apple'], n0: 2, n1: 3, sp: .28,
      special: [['tool:gaxe', 3], ['tool:gsack', 3], ['tool:spear', 2], ['ammo1', 3], ['tool:revolver', 1]] },
    iron: { n: '철 상자', col: '#6b7280', band: '#374151', loot: ['medkit', 'ammo1', 'coal', 'fuel', 'radio', 'battery', 'sheet'], n0: 3, n1: 4, sp: .4,
      special: [['tool:revolver', 3], ['tool:saxe', 2], ['tool:bsack', 2], ['tool:slight', 2], ['tool:gaxe', 2], ['ammo2', 2]] },
    gold: { n: '금 상자', col: '#eab308', band: '#a16207', loot: ['medkit', 'ammo2', 'fuel', 'microwave', 'ammo1', 'battery'], n0: 3, n1: 5, sp: .55, dia: 1,
      special: [['tool:rifle', 3], ['tool:saxe', 2], ['tool:isack', 1], ['tool:chainsaw', 1], ['tool:tlight', 1], ['tool:katana', 1]] }
  };

  /* ---------- 클래스 ---------- */
  const CLASSES = [
    { id: 'camper',  n: '캠퍼',        em: '🏕️', d: '특별한 능력이 없는 기본 클래스', dia: 0 },
    { id: 'cook',    n: '요리사',       em: '👨‍🍳', d: '음식 회복 +60% · 굽기 즉시 · 시작 당근 3개', dia: 20 },
    { id: 'lumber',  n: '벌목꾼',       em: '🪓', d: '벌목 ×2 · 좋은 도끼로 시작', dia: 25 },
    { id: 'medic',   n: '의무병',       em: '🩺', d: '체력 자동 회복 ×3 · 붕대 3개로 시작', dia: 30 },
    { id: 'ranger',  n: '레인저',       em: '🧭', d: '이동속도 +15% · 기력 +50%', dia: 30 },
    { id: 'keeper',  n: '불지기',       em: '🔥', d: '모닥불이 40% 느리게 꺼져요 · 연료 효율 +25%', dia: 30 },
    { id: 'scav',    n: '고철상',       em: '🔧', d: '고철 점수 ×1.5 · 상자에서 아이템 +1', dia: 35 },
    { id: 'hunter',  n: '사냥꾼',       em: '🏹', d: '무기 피해 +40% · 동물이 고기를 더 떨어뜨려요', dia: 40 },
    { id: 'vampire', n: '뱀파이어',     em: '🧛', d: '준 피해의 15%만큼 체력 흡수 · 밤에 이동속도 +10%', rb: 300 },
    { id: 'guardian', n: '불의 수호자', em: '🛡️', d: '모닥불이 30% 아래로 내려가지 않아요 · 주변 적에게 화염 피해', rb: 600 }
  ];

  /* ---------- 로벅스(R$) 상점 ---------- */
  const RBSHOP = [
    { id: 'dia60',   g: '💎 다이아', n: '💎 다이아 60개',   t: '클래스를 사는 데 써요', rb: 40,  k: 'dia', v: 60 },
    { id: 'dia400',  g: '💎 다이아', n: '💎 다이아 400개',  t: '클래스를 사는 데 써요', rb: 200, k: 'dia', v: 400 },
    { id: 'totem',   g: '🪶 소모품', n: '🪶 부활 토템',      t: '죽어도 모닥불 옆에서 1번 되살아나요 (여러 개 보유 가능)', rb: 50, k: 'totem' },
    { id: 'pgsack',  g: '♾️ 영구 시작 장비', n: '🎒 좋은 주머니로 시작', t: '매 게임 좋은 주머니(10칸)로 시작', rb: 150, k: 'perk' },
    { id: 'pvoid',   g: '♾️ 영구 시작 장비', n: '🕳️ 공허 주머니로 시작', t: '매 게임 공허 주머니(30칸)로 시작', rb: 500, k: 'perk' },
    { id: 'prev',    g: '♾️ 영구 시작 장비', n: '🔫 리볼버 + 탄약 30발로 시작', t: '매 게임 리볼버를 들고 시작', rb: 250, k: 'perk' },
    { id: 'plight',  g: '♾️ 영구 시작 장비', n: '🔦 전술 손전등으로 시작', t: '최고 성능 손전등', rb: 300, k: 'perk' },
    { id: 'psaw',    g: '♾️ 영구 시작 장비', n: '🪚 전기톱으로 시작', t: '나무를 순식간에 베어요', rb: 800, k: 'perk' },
    { id: 'pflame',  g: '♾️ 영구 시작 장비', n: '🔥 화염방사기로 시작', t: '연료로 쏘는 범위 무기 (연료 100으로 시작)', rb: 900, k: 'perk' },
    { id: 'pdia2',   g: '♾️ 영구 혜택', n: '💎 다이아 획득 2배', t: '밤을 넘기거나 아이를 구하면 다이아 2배', rb: 400, k: 'perk' },
    { id: 'pfire',   g: '♾️ 영구 혜택', n: '🔥 모닥불 2레벨로 시작', t: '처음부터 더 넓은 지역을 탐험해요', rb: 350, k: 'perk' },
    { id: 'pbench',  g: '♾️ 영구 혜택', n: '🔨 제작대 2레벨로 시작', t: '처음부터 더 많은 물건을 만들어요', rb: 300, k: 'perk' }
  ];

  window.F99 = { IT, AXES, WEAPONS, LIGHTS, SACKS, MOB, KIDS, FIRE_GROW, FIRE_FOG, FIRE_MAX, BENCH_UP, RECIPES, CHESTS, CLASSES, RBSHOP };
})();
