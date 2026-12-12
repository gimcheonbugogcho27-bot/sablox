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
    sapling:   { n: '묘목',              em: '🌱', plant: 1, col: '#22c55e', shape: 'small' },
    minnow:    { n: '피라미',            em: '🐟', food: 5, cook: 'cfish', raw: 1, col: '#94a3b8', shape: 'food' },
    trout:     { n: '송어',              em: '🐠', food: 8, cook: 'cfish2', raw: 1, col: '#f59e0b', shape: 'food' },
    eel:       { n: '밤장어',            em: '🐍', food: 9, cook: 'cfish2', raw: 1, col: '#334155', shape: 'food' },
    moonfish:  { n: '달빛 물고기',        em: '🐡', food: 14, heal: 15, col: '#a5f3fc', shape: 'food' },
    cfish:     { n: '구운 피라미',        em: '🍤', food: 22, col: '#b45309', shape: 'food' },
    cfish2:    { n: '생선구이',           em: '🍣', food: 38, heal: 6, col: '#c2410c', shape: 'food' },
    boot:      { n: '젖은 장화',          em: '🥾', scrap: 3, col: '#57534e', shape: 'box' },
    sdcarrot:  { n: '당근 씨앗',          em: '🌰', seed: 'carrot', col: '#fb923c', shape: 'small' },
    sdcorn:    { n: '옥수수 씨앗',        em: '🫘', seed: 'corn', col: '#facc15', shape: 'small' },
    sdpump:    { n: '호박 씨앗',          em: '🥜', seed: 'pumpkin', col: '#ea580c', shape: 'small' },
    sdherb:    { n: '약초 씨앗',          em: '🍃', seed: 'herb', col: '#4ade80', shape: 'small' },
    corn:      { n: '옥수수',            em: '🌽', food: 18, col: '#facc15', shape: 'food' },
    pumpkin:   { n: '호박',              em: '🎃', food: 28, col: '#ea580c', shape: 'food' },
    herb:      { n: '치유 약초',          em: '🌿', heal: 22, col: '#22c55e', shape: 'small' },
    tusk:      { n: '멧돼지 엄니',        em: '🦷', scrap: 6, col: '#fef9c3', shape: 'small' },
    silk:      { n: '거미줄 뭉치',        em: '🕸️', scrap: 4, col: '#e2e8f0', shape: 'small' },
    ecto:      { n: '도깨비불 가루',       em: '✨', scrap: 8, bat: 40, col: '#67e8f9', shape: 'gem' },
    heartwood: { n: '고목의 심장',        em: '🪹', fuel: 90, grow: 6, col: '#7c2d12', shape: 'gem' }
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
    juggernaut: { n: '거대 신도', hp: 520, dmg: 28, spd: 5.2, r: 1, col: '#450a0a', col2: '#f59e0b', drop: [['gem', 1], ['gem', .6], ['ammo2', .5]], aggro: 60, human: 1, big: 1 },
    boar:    { n: '멧돼지',      hp: 130, dmg: 14, spd: 5.8, r: .9, col: '#57423a', col2: '#fef3c7', drop: [['steak', 1], ['tusk', .6]], aggro: 12, quad: 1, size: 1.15 },
    spider:  { n: '독거미',      hp: 55,  dmg: 8,  spd: 6.9, r: .7, col: '#1e1b2e', col2: '#a3e635', drop: [['silk', .9], ['silk', .35]], aggro: 13, crawl: 1 },
    wisp:    { n: '도깨비불',     hp: 60,  dmg: 7,  spd: 4.8, r: .6, col: '#22d3ee', col2: '#cffafe', drop: [['ecto', .75]], aggro: 18, ghost: 1, bold: 1 },
    treant:  { n: '고목 거인',    hp: 1500, dmg: 34, spd: 3.6, r: 2.2, col: '#3b2a1a', col2: '#4d7c0f', drop: [['heartwood', 1], ['log', 1], ['log', 1], ['coal', 1], ['gem', .8]], aggro: 80, boss: 1, bold: 1 }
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
    { id: 'tlight',   n: '전술 손전등',      em: '🔦', lv: 5, c: 80, k: 'light', v: 2, t: '최고 성능 손전등' },
    { id: 'frod',     n: '낚싯대',          em: '🎣', lv: 1, c: 7,  k: 'gear',  t: '연못에서 낚시를 할 수 있어요' },
    { id: 'planter',  n: '텃밭 상자',        em: '🪴', lv: 1, c: 9,  k: 'place', t: '씨앗을 심어 작물을 길러요 (비가 오면 빨리 자라요)' },
    { id: 'bait',     n: '고기 미끼',        em: '🍗', lv: 1, c: 3,  k: 'throw', t: '던지면 짐승이 몰려들어요 (생고기 1개 필요)', need: { morsel: 1 } },
    { id: 'molotov',  n: '화염병',          em: '🍾', lv: 2, c: 9,  k: 'throw', t: '넓은 범위에 불을 질러요 (석탄 1개 필요)', need: { coal: 1 } },
    { id: 'flare',    n: '조명탄',          em: '🎆', lv: 2, c: 10, k: 'throw', t: '사슴 · 올빼미 · 도깨비불을 멀리 쫓아요' },
    { id: 'net',      n: '거미줄 그물',      em: '🕸️', lv: 3, c: 6,  k: 'throw', t: '몬스터를 묶어요 (거미줄 1개 필요)', need: { silk: 1 } },
    { id: 'vest',     n: '가죽 조끼',        em: '🦺', lv: 2, c: 20, k: 'gear',  t: '받는 피해 -15% (늑대 가죽 2개)' },
    { id: 'coat',     n: '털옷',            em: '🧥', lv: 3, c: 18, k: 'gear',  t: '한파 대비 (늑대 가죽 1 · 거미줄 2)' },
    { id: 'boots',    n: '날쌘 장화',        em: '👢', lv: 3, c: 22, k: 'gear',  t: '이동 +10% (거미줄 2 · 엄니 1)' },
    { id: 'lantern',  n: '등불 기둥',        em: '🏮', lv: 3, c: 26, k: 'place', t: '주변을 밝혀 사슴과 도깨비불을 막아요' },
    { id: 'smoker',   n: '훈제기',          em: '🪵', lv: 3, c: 24, k: 'place', t: '생고기·생선을 맡기면 자동으로 구워 줘요' },
    { id: 'collector', n: '빗물 정수통',     em: '🛢️', lv: 2, c: 15, k: 'place', t: '비가 올 때 물이 차요 · 마시면 기력과 체력 회복' },
    { id: 'bearmail', n: '곰 가죽 갑옷',     em: '🛡️', lv: 4, c: 42, k: 'gear',  t: '받는 피해 -30% (곰 가죽 2 · 엄니 1)' },
    { id: 'charm',    n: '심장 부적',        em: '📿', lv: 4, c: 30, k: 'gear',  t: '최대 체력 +25 · 회복 (고목의 심장 1 · 도깨비불 가루 1)' }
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

  /* ---------- 날씨 ---------- */
  // fire: 모닥불 소모 배율, hunger: 배고픔 배율, fog: 시야 배율, bite: 낚시 입질 속도
  const WEATHER = {
    clear:  { n: '맑음',     em: '🌤️', fire: 1,    hunger: 1,    fog: 1,   bite: 1,   w: 34, t: '특별한 효과가 없어요' },
    rain:   { n: '비',       em: '🌧️', fire: 1.45, hunger: 1,    fog: .82, bite: 1.6, w: 20, t: '불이 빨리 줄고, 밭에 저절로 물이 가고, 입질이 잦아요', drop: 'rain' },
    storm:  { n: '폭풍우',    em: '⛈️', fire: 1.8,  hunger: 1.1,  fog: .66, bite: 1.3, w: 9,  t: '번개가 숲에 떨어져요 (몬스터도 맞아요)', drop: 'rain', bolt: 1 },
    mist:   { n: '물안개',    em: '🌫️', fire: 1.1,  hunger: 1,    fog: .48, bite: 1.2, w: 14, t: '앞이 잘 안 보이고 거미가 많이 나와요' },
    snow:   { n: '한파',     em: '❄️', fire: 1.35, hunger: 1.4,  fog: .8,  bite: .6,  w: 13, t: '배가 빨리 고프고, 털옷이 없으면 불에서 멀리 있을 때 얼어요', drop: 'snow', cold: 1 },
    aurora: { n: '오로라',    em: '🌌', fire: .8,   hunger: .85,  fog: 1.15, bite: 1.8, w: 10, t: '기력이 빨리 차고 불이 오래 가요 · 달빛 물고기가 나타나요', calm: 1 }
  };

  /* ---------- 낚시 · 농사 ---------- */
  // w: 나올 비중, zone: 흔들리는 표시가 맞아야 하는 폭
  const FISH = [
    { k: 'minnow',   w: 46, zone: .34, speed: 1.1 },
    { k: 'trout',    w: 26, zone: .26, speed: 1.4 },
    { k: 'eel',      w: 16, zone: .2,  speed: 1.7, night: 1 },
    { k: 'boot',     w: 9,  zone: .4,  speed: .9 },
    { k: 'moonfish', w: 5,  zone: .15, speed: 2.1, aurora: 1 }
  ];
  const CROPS = {
    carrot:  { n: '당근',   em: '🥕', time: 70,  out: 'carrot',  min: 2, max: 3, col: '#f97316' },
    corn:    { n: '옥수수', em: '🌽', time: 120, out: 'corn',    min: 2, max: 3, col: '#facc15' },
    pumpkin: { n: '호박',   em: '🎃', time: 190, out: 'pumpkin', min: 2, max: 2, col: '#ea580c' },
    herb:    { n: '약초',   em: '🌿', time: 150, out: 'herb',    min: 1, max: 3, col: '#22c55e' }
  };

  /* ---------- 투척 도구 · 방어구 ---------- */
  const THROWS = {
    molotov: { n: '화염병',      em: '🍾', rad: 5,  dmg: 120, burn: 4, col: 0xff5a00 },
    flare:   { n: '조명탄',      em: '🎆', rad: 16, dmg: 10,  stun: 6, col: 0xfef08a },
    bait:    { n: '고기 미끼',    em: '🍗', rad: 20, dmg: 0,   lure: 9, col: 0xb45309 },
    net:     { n: '거미줄 그물',  em: '🕸️', rad: 6,  dmg: 25,  stun: 5, col: 0xe2e8f0 }
  };
  const GEAR = {
    vest:    { n: '가죽 조끼',    em: '🦺', t: '받는 피해 -15%', need: { pelt: 2 } },
    bearmail:{ n: '곰 가죽 갑옷', em: '🛡️', t: '받는 피해 -30% (조끼와 겹치지 않아요)', need: { bpelt: 2, tusk: 1 } },
    coat:    { n: '털옷',        em: '🧥', t: '한파에 얼지 않고 배고픔도 덜해요', need: { pelt: 1, silk: 2 } },
    boots:   { n: '날쌘 장화',    em: '👢', t: '이동 속도 +10% · 거미줄에 덜 묶여요', need: { silk: 2, tusk: 1 } },
    frod:    { n: '낚싯대',      em: '🎣', t: '연못에서 낚시를 할 수 있어요', need: {} },
    charm:   { n: '심장 부적',    em: '📿', t: '최대 체력 +25 · 서서히 회복', need: { heartwood: 1, ecto: 1 } }
  };

  /* ---------- 떠돌이 상인 거래 ---------- */
  const DEALS = [
    { give: { bolt: 3 }, get: { sdcorn: 2 } }, { give: { pelt: 1 }, get: { sdpump: 2 } },
    { give: { carrot: 2 }, get: { sdherb: 1 } }, { give: { gem: 1 }, get: { medkit: 1, fuel: 1 } },
    { give: { cfish: 2 }, get: { battery: 2 } }, { give: { cfish2: 1 }, get: { ammo1: 2 } },
    { give: { silk: 2 }, get: { bandage: 2 } }, { give: { tusk: 1 }, get: { ammo2: 1 } },
    { give: { log: 4 }, get: { sdcarrot: 3 } }, { give: { ecto: 1 }, get: { sapling: 1, coal: 3 } },
    { give: { corn: 2 }, get: { sheet: 3 } }, { give: { pumpkin: 1 }, get: { fuel: 1, coal: 1 } },
    { give: { boot: 1 }, get: { sdcarrot: 1, bolt: 2 } }, { give: { apelt: 1 }, get: { microwave: 1 } }
  ];

  /* ---------- 야영 의뢰 (낮마다 3개) ---------- */
  const REQS = [
    { id: 'chop',  em: '🌲', t: n => '나무 ' + n + '그루 베기', n: 6, scrap: 10, item: 'sdcarrot' },
    { id: 'hunt',  em: '⚔️', t: n => '몬스터 ' + n + '마리 처치', n: 5, scrap: 14, item: 'bandage' },
    { id: 'fish',  em: '🎣', t: n => '낚시 ' + n + '번 성공', n: 3, scrap: 12, item: 'sdherb' },
    { id: 'farm',  em: '🌾', t: n => '작물 ' + n + '번 수확', n: 2, scrap: 12, item: 'sdpump' },
    { id: 'chest', em: '📦', t: n => '상자 ' + n + '개 열기', n: 2, scrap: 10, item: 'battery' },
    { id: 'eat',   em: '🍽️', t: n => '음식 ' + n + '번 먹기', n: 4, scrap: 8, item: 'sdcorn' },
    { id: 'throw', em: '🎯', t: n => '투척 도구 ' + n + '번 쓰기', n: 2, scrap: 14, item: 'coal' },
    { id: 'shrine', em: '⛩️', t: n => '숲의 장소 ' + n + '곳 찾기', n: 1, scrap: 16, item: 'medkit' }
  ];

  /* ---------- 숲의 장소 ---------- */
  const SITES = {
    shrine: { n: '옛 돌제단',  em: '⛩️', col: '#c4b5fd', cnt: 4, near: 45, far: 200 },
    tower:  { n: '감시탑',    em: '🗼', col: '#fcd34d', cnt: 2, near: 60, far: 150 },
    mine:   { n: '버려진 광맥', em: '⛏️', col: '#94a3b8', cnt: 3, near: 90, far: 250 },
    camp:   { n: '탐험가 야영터', em: '⛺', col: '#fdba74', cnt: 3, near: 40, far: 180 }
  };

  /* ---------- 지하 폐광: 광석 ---------- */
  // hp: 캐는 데 필요한 힘, min: 처음 나오는 층, w: 나올 비중, worth: 의뢰·점수 가치
  const ORES = {
    copper:   { n: '구리 광석',   em: '🟤', col: '#c2703d', hp: 4,  min: 1,  w: 50, worth: 1 },
    iron:     { n: '철광석',      em: '⚪', col: '#cbd5e1', hp: 7,  min: 2,  w: 32, worth: 2 },
    silver:   { n: '은광석',      em: '🔘', col: '#f8fafc', hp: 9,  min: 4,  w: 20, worth: 3 },
    crystal:  { n: '푸른 수정',   em: '🔷', col: '#38bdf8', hp: 11, min: 5,  w: 16, worth: 5 },
    obsidian: { n: '흑요석',      em: '🟣', col: '#7c3aed', hp: 16, min: 10, w: 12, worth: 8 }
  };

  /* ---------- 지하 폐광: 갱도 종류와 층 특성 ---------- */
  const UG_THEMES = [
    { from: 1,  n: '흙 갱도',    em: '🪨', wall: '#5b4636', floor: '#33281f', sky: 0x0b0705, glow: '#fdba74', mobs: ['cavebat', 'grub', 'spider'] },
    { from: 5,  n: '수정 동굴',  em: '💎', wall: '#334155', floor: '#17202e', sky: 0x030912, glow: '#7dd3fc', mobs: ['cavebat', 'grub', 'shade', 'rockling'] },
    { from: 10, n: '용암 심층',  em: '🌋', wall: '#44201c', floor: '#1c0d0b', sky: 0x140302, glow: '#fb7185', mobs: ['shade', 'rockling', 'grub', 'cavebat', 'rockling'], lava: 1 }
  ];
  // ore: 광맥 배율, mob: 몬스터 배율, oil: 기름 소모 배율, rock: 낙석, relic: 유물 상자 추가
  const UG_TRAITS = {
    plain:    { n: '평범한 층',     em: '⛏️', w: 30, ore: 1,   mob: 1,   oil: 1,   t: '특별한 것은 없어요' },
    rich:     { n: '풍성한 광맥',   em: '💰', w: 16, ore: 1.7, mob: 1.1, oil: 1,   t: '광석이 훨씬 많아요' },
    dark:     { n: '짙은 어둠',     em: '🌑', w: 13, ore: 1.2, mob: 1,   oil: 1.7, t: '등불 기름이 빨리 닳아요' },
    swarm:    { n: '박쥐 둥지',     em: '🦇', w: 13, ore: 1,   mob: 1.6, oil: 1,   t: '몬스터가 떼로 나와요' },
    unstable: { n: '무너지는 갱도', em: '🪨', w: 14, ore: 1.35, mob: .9, oil: 1,   rock: 1, t: '붉은 원에 돌이 떨어져요' },
    quiet:    { n: '고요한 층',     em: '🕯️', w: 8,  ore: .8,  mob: .45, oil: .8,  t: '몬스터가 적어요' },
    vault:    { n: '비밀 창고',     em: '🗝️', w: 6,  ore: .9,  mob: 1.2, oil: 1,   relic: 1, t: '유물 상자가 하나 더 있어요' }
  };

  /* ---------- 지하 폐광: 대장간 강화 (판마다) ---------- */
  const FORGE = {
    pick:    { n: '곡괭이 날',    em: '⛏️', max: 5, t: l => '채굴 힘 +' + l * 35 + '%', cost: [{ copper: 4 }, { copper: 6, iron: 3 }, { iron: 8, silver: 3 }, { silver: 7, crystal: 4 }, { crystal: 8, obsidian: 4 }] },
    edge:    { n: '날 벼리기',    em: '🗡️', max: 5, t: l => '모든 공격 피해 +' + l * 9 + '%', cost: [{ copper: 6 }, { iron: 6 }, { iron: 8, silver: 5 }, { crystal: 7, silver: 6 }, { obsidian: 7, crystal: 8 }] },
    plate:   { n: '덧댄 갑옷',    em: '🛡️', max: 5, t: l => '받는 피해 -' + l * 5 + '%', cost: [{ copper: 5, iron: 2 }, { iron: 7 }, { iron: 9, silver: 4 }, { silver: 8, crystal: 5 }, { obsidian: 8, silver: 8 }] },
    lamp:    { n: '큰 기름통',    em: '🏮', max: 4, t: l => '등불 기름 최대 +' + l * 30, cost: [{ copper: 5 }, { copper: 8, iron: 4 }, { silver: 5, crystal: 2 }, { crystal: 8 }] },
    satchel: { n: '광석 자루',    em: '👜', max: 4, t: l => '광석 보관 +' + l * 20 + '칸', cost: [{ copper: 6 }, { iron: 8 }, { silver: 8 }, { crystal: 8, obsidian: 2 }] },
    ember:   { n: '수정 화로',    em: '🔥', max: 3, t: l => '모닥불 소모 -' + l * 9 + '%', cost: [{ iron: 6, crystal: 2 }, { silver: 7, crystal: 5 }, { obsidian: 6, crystal: 10 }] }
  };
  // 대장간에서 만드는 소모품
  const UG_GOODS = {
    oil:   { n: '기름병',      em: '🫙', max: 6, t: '등불 기름 +60 (Y 키)', cost: { copper: 3 } },
    bomb:  { n: '폭약',        em: '🧨', max: 6, t: '주변 광맥을 부수고 몬스터에게 큰 피해 (T 키)', cost: { copper: 2, iron: 2 } },
    rope:  { n: '귀환 밧줄',   em: '🪢', max: 3, t: '어디서든 광석을 모두 지킨 채 지상으로', cost: { iron: 3 } },
    tonic: { n: '광부의 강장제', em: '🧪', max: 4, t: '체력 55 · 기력 가득', cost: { silver: 2, copper: 3 } },
    brick: { n: '고철 덩이',   em: '⚙️', max: 99, t: '제작대 고철 점수 +18', cost: { iron: 3 } },
    gemcut:{ n: '다듬은 보석', em: '💎', max: 99, t: '다이아 +3', cost: { crystal: 6, silver: 3 } }
  };

  /* ---------- 지하 폐광: 유물 (한 번에 3개) ---------- */
  const RELICS = {
    fang:    { n: '박쥐 송곳니',     em: '🦇', t: '준 피해의 8%만큼 체력 회복' },
    heart:   { n: '돌 심장',         em: '🫀', t: '받는 피해 -14%' },
    wick:    { n: '꺼지지 않는 심지', em: '🕯️', t: '기름 소모 -35%' },
    gloves:  { n: '광부의 장갑',     em: '🧤', t: '채굴 힘 +50%' },
    clover:  { n: '화석 네잎클로버', em: '🍀', t: '광석이 가끔 두 개 나와요' },
    feather: { n: '카나리아 깃털',   em: '🐤', t: '낙석·함정·용암 피해 -60%' },
    spurs:   { n: '녹슨 박차',       em: '🥾', t: '지하에서 이동 +14%' },
    ember:   { n: '용암 파편',       em: '☄️', t: '모든 공격 피해 +18%' },
    idol:    { n: '황금 우상',       em: '🗿', t: '층을 내려갈 때마다 다이아 +1' },
    moss:    { n: '빛나는 이끼',     em: '🌿', t: '기름이 없어도 앞이 보이고 서서히 회복' },
    powder:  { n: '검은 화약 주머니', em: '💣', t: '폭약 위력 2배 · 층마다 폭약 +1' },
    compass: { n: '깊이 나침반',     em: '🧭', t: '지하 지도에 층 전체와 사다리가 보여요' },
    mirror:  { n: '그림자 거울',     em: '🪞', t: '맞으면 근처 적에게 피해를 돌려줘요' },
    bread:   { n: '마르지 않는 빵',  em: '🥖', t: '배고픔이 30% 천천히 줄어요' }
  };

  /* ---------- 광부 할아버지의 이야기 (판마다) ---------- */
  // k: 확인할 기록, n: 목표
  const UG_STORY = [
    { k: 'visits', n: 1,  title: '첫 발걸음',      say: '갱도에 발을 들여 봐. 등불 기름부터 챙기고.', rew: { goods: { oil: 2 } } },
    { k: 'mined',  n: 8,  title: '곡괭이질',       say: '도끼로 광맥을 두드리면 광석이 나온단다. 여덟 개만 캐 와.', rew: { ore: { copper: 6 }, goods: { bomb: 1 } } },
    { k: 'depth',  n: 3,  title: '더 아래로',      say: '사다리를 타고 지하 3층까지 가 봐.', rew: { goods: { rope: 1 }, scrap: 15 } },
    { k: 'kills',  n: 15, title: '어둠의 주민들',  say: '박쥐와 벌레가 너무 늘었어. 열다섯 마리만 쫓아 줘.', rew: { goods: { tonic: 2 }, ore: { iron: 5 } } },
    { k: 'forged', n: 3,  title: '대장장이의 손',  say: '캔 광석으로 장비를 세 번 벼려 봐.', rew: { ore: { silver: 4, iron: 4 } } },
    { k: 'golem',  n: 1,  title: '수정 골렘',      say: '5층에는 내 동료들을 내쫓은 골렘이 있어. 쓰러뜨려 주게.', rew: { relic: 1, scrap: 30 } },
    { k: 'relics', n: 3,  title: '잃어버린 유물',  say: '옛 광부들의 유물을 세 번 찾아 줘.', rew: { goods: { bomb: 2, oil: 2 }, ore: { crystal: 5 } } },
    { k: 'depth',  n: 12, title: '심장부',         say: '용암 심층 12층… 그곳에 우리가 마지막으로 판 광맥이 있다네.', rew: { relic: 1, ore: { obsidian: 6 }, dia: 25 } }
  ];

  /* ---------- 갱도에서 만나는 일 ---------- */
  const UG_EVENTS = {
    miner:  { n: '길 잃은 광부',   em: '👷', t: '"배가 고파 움직일 수가 없어… 먹을 것 좀 주게."', a: '음식 건네기', b: '그냥 지나가기' },
    altar:  { n: '검은 제단',      em: '🩸', t: '제단이 피를 원해요. 체력 25를 바치면 유물이 나타나요.', a: '체력 바치기', b: '물러나기' },
    cart:   { n: '버려진 광차',    em: '🛒', t: '광차에 무언가 실려 있어요. 밀면 소리가 크게 날 거예요.', a: '광차 뒤지기', b: '놔두기' },
    spring: { n: '지하 샘물',      em: '💧', t: '맑은 물이 솟아요.', a: '마시고 쉬기', b: '아껴 두기' },
    dice:   { n: '유령의 주사위',  em: '🎲', t: '"구리 다섯 개를 걸어 보겠나? 이기면 세 배라네."', a: '내기하기', b: '거절하기' }
  };

  /* ---------- 지상 광석 의뢰 · 영구 광부 상점 ---------- */
  const UG_ORDERS = [
    { give: { copper: 8 },   scrap: 22, item: 'bandage' },
    { give: { copper: 12 },  scrap: 30, item: 'fuel' },
    { give: { iron: 7 },     scrap: 34, item: 'medkit' },
    { give: { iron: 4, copper: 6 }, scrap: 32, item: 'cfish2' },
    { give: { silver: 5 },   scrap: 40, item: 'microwave' },
    { give: { crystal: 4 },  scrap: 45, item: 'medkit', dia: 3 },
    { give: { obsidian: 3 }, scrap: 60, item: 'heartwood', dia: 5 }
  ];
  const UG_PERKS = {
    oil:   { n: '넉넉한 등불',   em: '🏮', t: l => '시작 기름병 +' + l, cost: [10, 22, 40] },
    bomb:  { n: '폭약 상자',     em: '🧨', t: l => '시작 폭약 +' + l, cost: [14, 28, 48] },
    ore:   { n: '밑천 광석',     em: '🟤', t: l => '시작 구리 +' + l * 5, cost: [12, 24, 42] },
    tough: { n: '광부의 근성',   em: '💪', t: l => '지하에서 받는 피해 -' + l * 6 + '%', cost: [18, 36, 60] },
    eye:   { n: '광맥 감식안',   em: '👁️', t: l => '광석 추가 획득 확률 +' + l * 8 + '%', cost: [20, 40, 70] }
  };

  /* ---------- 지하 몬스터 ---------- */
  Object.assign(MOB, {
    cavebat:  { n: '동굴 박쥐',   hp: 30,  dmg: 6,  spd: 6.6, r: .5,  col: '#4c1d95', col2: '#f87171', drop: [['morsel', .18]], aggro: 13, bold: 1, cave: 'bat' },
    grub:     { n: '바위 벌레',   hp: 85,  dmg: 11, spd: 4.2, r: .75, col: '#a8a29e', col2: '#fda4af', drop: [['silk', .35]], aggro: 11, bold: 1, cave: 'grub' },
    shade:    { n: '광부 망령',   hp: 110, dmg: 13, spd: 4.6, r: .65, col: '#1e293b', col2: '#67e8f9', drop: [['ecto', .3], ['battery', .15]], aggro: 16, bold: 1, cave: 'shade' },
    rockling: { n: '돌 꼬마',     hp: 210, dmg: 17, spd: 3.4, r: .85, col: '#78716c', col2: '#facc15', drop: [['coal', .7], ['bolt', .4]], aggro: 10, bold: 1, cave: 'rock' },
    golem:    { n: '수정 골렘',   hp: 780, dmg: 25, spd: 3.1, r: 1.5, col: '#0e7490', col2: '#a5f3fc', drop: [['gem', 1], ['coal', 1], ['coal', 1]], aggro: 40, bold: 1, cave: 'golem', chief: 1 }
  });

  /* ---------- 자연 탐험: 채집물 · 요리 재료 ---------- */
  // lure: 곤충을 부르는 시간(초), dish: 먹으면 생기는 요리 효과
  Object.assign(IT, {
    shiitake:  { n: '표고버섯',      em: '🍄', food: 7,  col: '#a16207', shape: 'food' },
    pinemush:  { n: '송이버섯',      em: '🎍', food: 12, heal: 6, col: '#d6a877', shape: 'food' },
    glowcap:   { n: '빛버섯',        em: '💡', food: 4,  col: '#5eead4', shape: 'gem' },
    toadstool: { n: '알록 독버섯',    em: '☠️', lure: 25, col: '#e11d48', shape: 'small' },
    chestnut:  { n: '알밤',          em: '🌰', food: 9,  col: '#7c2d12', shape: 'food' },
    acorn:     { n: '도토리',        em: '🥜', food: 3,  col: '#b45309', shape: 'small' },
    wildleek:  { n: '산마늘',        em: '🧄', food: 5,  col: '#d9f99d', shape: 'small' },
    mint:      { n: '야생 박하',      em: '☘️', food: 3,  heal: 4, col: '#34d399', shape: 'flat' },
    honey:     { n: '벌꿀',          em: '🍯', food: 15, lure: 40, col: '#f59e0b', shape: 'can' },

    mushsoup:  { n: '버섯 수프',      em: '🥣', food: 40, dish: 'warm',   col: '#d6a877', shape: 'can' },
    chestrice: { n: '밤 주먹밥',      em: '🍙', food: 55, dish: 'full',   col: '#fef3c7', shape: 'food' },
    acornjelly:{ n: '도토리묵',      em: '🟫', food: 45, dish: 'tough',  col: '#92400e', shape: 'box' },
    minttea:   { n: '박하차',        em: '🍵', food: 8,  dish: 'breath', col: '#6ee7b7', shape: 'can' },
    honeyapple:{ n: '꿀사과',        em: '🍏', food: 35, heal: 10, dish: 'swift', col: '#fbbf24', shape: 'food' },
    leekmeat:  { n: '산마늘 고기구이', em: '🥘', food: 70, dish: 'might',  col: '#9a3412', shape: 'box' },
    pinefeast: { n: '송이 구이',      em: '🍢', food: 50, heal: 25, dish: 'might', col: '#c08457', shape: 'food' },
    glowjelly: { n: '빛버섯 젤리',     em: '🍮', food: 25, dish: 'light',  col: '#99f6e4', shape: 'gem' },
    berryjam:  { n: '베리 꿀잼',      em: '🫙', food: 40, dish: 'keen',   col: '#7e22ce', shape: 'can' },
    fishstew:  { n: '생선 맑은탕',     em: '🍲', food: 65, dish: 'tough',  col: '#fdba74', shape: 'can' },
    cornsoup:  { n: '옥수수 수프',     em: '🥣', food: 60, dish: 'warm',   col: '#fde047', shape: 'can' },
    pumpkinpie:{ n: '호박 파이',      em: '🥧', food: 90, heal: 30, dish: 'swift', col: '#ea580c', shape: 'box' },
    herbbowl:  { n: '약초 비빔밥',     em: '🥗', food: 60, heal: 40, dish: 'full', col: '#65a30d', shape: 'box' },
    moonplate: { n: '달빛 한 접시',     em: '🍱', food: 100, heal: 60, dish: 'keen', col: '#bae6fd', shape: 'box' }
  });
  // 숲에서 줍는 자리. cnt: 자리 수, near~far: 캠프에서 거리, regrow: 다시 나는 날, dark: 밤·물안개에만
  const FORAGE = {
    shiitake:  { n: '표고버섯 그루터기', item: 'shiitake',  cnt: 16, near: 18,  far: 120, regrow: 2, n0: 1, n1: 2, look: 'cap',   col: '#a16207' },
    pinemush:  { n: '송이버섯 자리',     item: 'pinemush',  cnt: 6,  near: 95,  far: 210, regrow: 4, n0: 1, n1: 1, look: 'cap',   col: '#e7c8a0' },
    glowcap:   { n: '빛버섯 무리',       item: 'glowcap',   cnt: 9,  near: 40,  far: 180, regrow: 2, n0: 1, n1: 2, look: 'glow',  col: '#5eead4', dark: 1 },
    toadstool: { n: '알록 독버섯',       item: 'toadstool', cnt: 8,  near: 25,  far: 160, regrow: 3, n0: 1, n1: 1, look: 'dots',  col: '#e11d48' },
    chestnut:  { n: '떨어진 밤송이',     item: 'chestnut',  cnt: 12, near: 20,  far: 140, regrow: 3, n0: 1, n1: 3, look: 'burr',  col: '#65a30d' },
    acorn:     { n: '도토리 더미',       item: 'acorn',     cnt: 14, near: 15,  far: 150, regrow: 2, n0: 2, n1: 3, look: 'pile',  col: '#b45309' },
    wildleek:  { n: '산마늘 포기',       item: 'wildleek',  cnt: 10, near: 30,  far: 170, regrow: 2, n0: 1, n1: 2, look: 'leaf',  col: '#84cc16' },
    mint:      { n: '박하 덤불',         item: 'mint',      cnt: 11, near: 16,  far: 130, regrow: 2, n0: 1, n1: 2, look: 'leaf',  col: '#2dd4bf' },
    honey:     { n: '벌집 나무통',       item: 'honey',     cnt: 5,  near: 55,  far: 190, regrow: 4, n0: 1, n1: 2, look: 'hive',  col: '#f59e0b', sting: .4 }
  };
  // 모닥불·요리 솥에서 만드는 요리. need 의 재료를 모두 한 번씩이라도 손에 넣으면 만드는 법을 알게 돼요
  const DISHES = [
    { id: 'mushsoup',   need: { shiitake: 2 } },
    { id: 'chestrice',  need: { chestnut: 2, carrot: 1 } },
    { id: 'acornjelly', need: { acorn: 3 } },
    { id: 'minttea',    need: { mint: 2 } },
    { id: 'honeyapple', need: { honey: 1, apple: 1 } },
    { id: 'leekmeat',   need: { wildleek: 1, csteak: 1 } },
    { id: 'pinefeast',  need: { pinemush: 1, wildleek: 1 } },
    { id: 'glowjelly',  need: { glowcap: 2, berry: 1 } },
    { id: 'berryjam',   need: { berry: 3, honey: 1 } },
    { id: 'fishstew',   need: { cfish: 1, wildleek: 1, shiitake: 1 } },
    { id: 'cornsoup',   need: { corn: 1, mint: 1 } },
    { id: 'pumpkinpie', need: { pumpkin: 1, chestnut: 1, honey: 1 } },
    { id: 'herbbowl',   need: { herb: 1, shiitake: 1, acorn: 1 } },
    { id: 'moonplate',  need: { moonfish: 1, mint: 1, pinemush: 1 } }
  ];
  const MEALS = {
    warm:   { n: '뜨끈한 속',     em: '♨️', sec: 150, t: '체력이 서서히 회복되고 한파에 얼지 않아요' },
    full:   { n: '든든한 배',     em: '🍚', sec: 200, t: '배고픔이 절반만 줄어요' },
    tough:  { n: '단단한 몸',     em: '🧱', sec: 130, t: '받는 피해 -18%' },
    breath: { n: '시원한 숨',     em: '🌬️', sec: 140, t: '기력이 훨씬 빨리 차요' },
    swift:  { n: '가벼운 발',     em: '🐿️', sec: 140, t: '이동 속도 +12%' },
    might:  { n: '넘치는 힘',     em: '💪', sec: 120, t: '공격 피해 +20%' },
    light:  { n: '환한 눈',       em: '🔆', sec: 170, t: '손전등 배터리가 닳지 않아요' },
    keen:   { n: '밝은 감각',     em: '🦉', sec: 160, t: '곤충이 덜 달아나고 채집물을 하나 더 얻어요' }
  };
  /* ---------- 곤충 ---------- */
  // when: day/night/any, zone: 캠프에서 떨어진 구역(0~3), only: 해당 날씨에만, pt: 곤충 박사 점수, dia: 첫 기증 보상
  const BUGS = {
    whitefly:  { n: '배추흰나비',   em: '🦋', col: '#f8fafc', when: 'day',   zone: 0, w: 30, pt: 1, dia: 2, spd: 2.2, fly: 1.3 },
    ladybug:   { n: '무당벌레',     em: '🐞', col: '#ef4444', when: 'day',   zone: 0, w: 26, pt: 1, dia: 2, spd: .9,  fly: .5 },
    hopper:    { n: '메뚜기',       em: '🦗', col: '#84cc16', when: 'day',   zone: 0, w: 22, pt: 1, dia: 2, spd: 3.2, fly: .35, hop: 1 },
    snail:     { n: '달팽이',       em: '🐌', col: '#d6a877', when: 'any',   zone: 0, w: 30, pt: 1, dia: 3, spd: .35, fly: .2,  only: ['rain', 'storm', 'mist'] },
    swallow:   { n: '호랑나비',     em: '🦋', col: '#facc15', when: 'day',   zone: 1, w: 18, pt: 2, dia: 3, spd: 2.8, fly: 1.7 },
    dragonfly: { n: '고추잠자리',   em: '🪰', col: '#f43f5e', when: 'day',   zone: 1, w: 16, pt: 2, dia: 3, spd: 4.2, fly: 1.8 },
    cicada:    { n: '참매미',       em: '🪲', col: '#57534e', when: 'day',   zone: 1, w: 14, pt: 2, dia: 3, spd: 2.4, fly: 1.5 },
    morpho:    { n: '파랑 큰나비',   em: '🦋', col: '#3b82f6', when: 'day',   zone: 2, w: 6,  pt: 5, dia: 8, spd: 3.4, fly: 2 },
    firefly:   { n: '반딧불이',     em: '✨', col: '#bef264', when: 'night', zone: 0, w: 28, pt: 2, dia: 3, spd: 1.4, fly: 1.4, glow: 1 },
    moth:      { n: '밤나방',       em: '🦋', col: '#a8a29e', when: 'night', zone: 0, w: 22, pt: 1, dia: 2, spd: 2,   fly: 1.5 },
    rhino:     { n: '장수풍뎅이',   em: '🪲', col: '#7c2d12', when: 'night', zone: 1, w: 12, pt: 4, dia: 6, spd: 1.2, fly: .6 },
    stag:      { n: '사슴벌레',     em: '🪲', col: '#1c1917', when: 'night', zone: 2, w: 10, pt: 4, dia: 6, spd: 1.5, fly: .6 },
    goldbug:   { n: '황금 풍뎅이',   em: '🌟', col: '#fbbf24', when: 'any',   zone: 2, w: 3,  pt: 8, dia: 12, spd: 4,  fly: 1.1, glow: 1 },
    moonmoth:  { n: '달빛 산누에나방', em: '🌙', col: '#a7f3d0', when: 'night', zone: 1, w: 14, pt: 6, dia: 10, spd: 2.6, fly: 2.1, glow: 1, only: ['aurora', 'mist'] }
  };
  // 곤충 박사 교환 (병 속 곤충 점수로)
  const BUGSWAPS = [
    { id: 'band',  em: '🩹', n: '붕대',          pt: 3,  item: 'bandage', num: 1 },
    { id: 'batt',  em: '🔋', n: '건전지',        pt: 3,  item: 'battery', num: 1 },
    { id: 'seeds', em: '🌰', n: '씨앗 두 봉지',   pt: 4,  seeds: 2 },
    { id: 'med',   em: '💊', n: '구급상자',       pt: 7,  item: 'medkit', num: 1 },
    { id: 'piece', em: '🧩', n: '보물지도 조각',   pt: 8,  piece: 1 }
  ];
  /* ---------- 보물지도 ---------- */
  const TREASURES = {
    pouch:  { n: '다람쥐의 비밀 창고', em: '🐿️', w: 36, items: ['chestnut', 'chestnut', 'acorn', 'acorn', 'acorn', 'honey'], dia: 1 },
    tool:   { n: '목수의 연장통',     em: '🧰', w: 28, items: ['sheet', 'sheet', 'bolt', 'bolt', 'microwave', 'fuel'], dia: 1, scrap: 12 },
    medic:  { n: '탐험대 구급 가방',   em: '⛑️', w: 24, items: ['medkit', 'medkit', 'bandage', 'bandage', 'battery'], dia: 2 },
    royal:  { n: '숲 임금의 보물함',   em: '👑', w: 12, items: ['gem', 'gem', 'ammo2', 'medkit', 'fuel'], dia: 5, scrap: 20 }
  };
  Object.assign(GEAR, {
    bugnet: { n: '곤충 채집망', em: '🥅', t: '숲의 곤충을 잡아 병에 담을 수 있어요', need: {} }
  });
  RECIPES.push({ id: 'bugnet', n: '곤충 채집망', em: '🥅', lv: 1, c: 5, k: 'gear', t: '곤충을 잡아 곤충 박사에게 보여 줘요' });

  /* ---------- 별 관측: 숲 하늘의 별자리 ---------- */
  // stars: 0~100 화면 좌표, 적힌 순서대로 이으면 그림이 돼요. buff: 그 밤에 받는 축복
  const STARS = [
    { id: 'owl',    n: '부엉이자리',   em: '🦉', buff: 'swift', dia: 4,  stars: [[22, 28], [40, 46], [60, 46], [78, 28], [50, 78]] },
    { id: 'deer',   n: '꽃사슴자리',   em: '🦌', buff: 'warm',  dia: 4,  stars: [[18, 18], [34, 40], [52, 20], [58, 52], [80, 64], [62, 84]] },
    { id: 'axe',    n: '도끼자리',     em: '🪓', buff: 'might', dia: 5,  stars: [[24, 82], [42, 60], [60, 36], [46, 18], [78, 20], [80, 50]] },
    { id: 'fire',   n: '모닥불자리',   em: '🔥', buff: 'warm',  dia: 5,  stars: [[20, 80], [50, 66], [80, 80], [66, 46], [52, 14], [36, 44]] },
    { id: 'fish',   n: '송어자리',     em: '🐟', buff: 'swift', dia: 6,  stars: [[14, 34], [30, 52], [14, 70], [52, 32], [84, 50], [56, 70]] },
    { id: 'tent',   n: '천막자리',     em: '⛺', buff: 'guard', dia: 6,  stars: [[14, 82], [34, 50], [50, 18], [68, 50], [86, 82], [52, 82], [50, 56]] },
    { id: 'bear',   n: '아기곰자리',   em: '🐻', buff: 'guard', dia: 8,  stars: [[18, 40], [26, 18], [42, 30], [62, 28], [80, 16], [84, 42], [66, 66], [38, 68]] },
    { id: 'crown',  n: '숲 임금자리',  em: '👑', buff: 'might', dia: 12, stars: [[14, 76], [18, 28], [34, 54], [50, 14], [66, 54], [82, 28], [86, 76], [50, 80]] }
  ];

  /* ---------- 새벽 특기 카드 (이번 판에서만) ---------- */
  // f: 계열(같은 계열 특기를 3종류 모으면 묶음 효과), r: 0 흔함 · 1 드묾 · 2 귀함, max: 겹치기 한도
  const FAMILIES = {
    fight:  { n: '전투', em: '⚔️', col: '#f87171', bonus: '필살 게이지가 25% 빨리 차요' },
    life:   { n: '생존', em: '❤️', col: '#4ade80', bonus: '최대 체력 +20' },
    gather: { n: '채집', em: '🌲', col: '#fbbf24', bonus: '아이템을 끌어오는 거리 +2m' },
    camp:   { n: '캠프', em: '🔥', col: '#60a5fa', bonus: '모닥불이 15% 천천히 줄어요' }
  };
  const PERKS = [
    { id: 'blade',   n: '날 선 도끼질',   em: '🪓', f: 'fight',  r: 0, max: 3, t: '모든 공격 피해 +12%' },
    { id: 'crit',    n: '급소 노리기',    em: '🎯', f: 'fight',  r: 1, max: 3, t: '12% 확률로 두 배 피해' },
    { id: 'leech',   n: '사냥의 기운',    em: '🩸', f: 'fight',  r: 1, max: 2, t: '몬스터를 쓰러뜨리면 체력 +7' },
    { id: 'thorns',  n: '가시 외투',      em: '🌵', f: 'fight',  r: 0, max: 3, t: '맞으면 때린 적에게 18 피해' },
    { id: 'rage',    n: '위기의 힘',      em: '😤', f: 'fight',  r: 2, max: 1, t: '체력 35% 아래에서 피해 +40% · 받는 피해 -20%' },
    { id: 'charge',  n: '끓는 투지',      em: '✨', f: 'fight',  r: 0, max: 3, t: '필살 게이지가 30% 빨리 차요' },
    { id: 'heart',   n: '튼튼한 심장',    em: '❤️', f: 'life',   r: 0, max: 4, t: '최대 체력 +15 · 그만큼 바로 회복' },
    { id: 'skin',    n: '두꺼운 살갗',    em: '🛡️', f: 'life',   r: 1, max: 3, t: '받는 피해 -8%' },
    { id: 'legs',    n: '바람 다리',      em: '🦵', f: 'life',   r: 0, max: 3, t: '이동 속도 +6%' },
    { id: 'belly',   n: '아끼는 배',      em: '🍚', f: 'life',   r: 0, max: 3, t: '배고픔이 14% 천천히 줄어요' },
    { id: 'breath',  n: '깊은 숨',        em: '🌬️', f: 'life',   r: 0, max: 2, t: '기력이 빨리 차요' },
    { id: 'heal',    n: '자연 치유',      em: '🌿', f: 'life',   r: 1, max: 2, t: '체력이 1초에 0.5씩 회복' },
    { id: 'second',  n: '끈질긴 목숨',    em: '🕊️', f: 'life',   r: 2, max: 1, t: '쓰러질 만큼 센 공격을 한 번 버텨요 (체력 40)' },
    { id: 'lumber',  n: '알뜰한 벌목',    em: '🌲', f: 'gather', r: 0, max: 3, t: '나무를 벨 때마다 통나무 +1' },
    { id: 'magnet',  n: '긴 팔',          em: '🧲', f: 'gather', r: 0, max: 3, t: '가까운 아이템을 저절로 주워요 (거리 +2.5m)' },
    { id: 'pocket',  n: '속주머니',       em: '🎒', f: 'gather', r: 1, max: 3, t: '주머니 +3칸' },
    { id: 'butcher', n: '솜씨 좋은 손질', em: '🥩', f: 'gather', r: 0, max: 2, t: '짐승이 35% 확률로 고기를 더 남겨요' },
    { id: 'treasure', n: '보물 냄새',     em: '📦', f: 'gather', r: 1, max: 2, t: '상자를 열면 물건 두 개 더' },
    { id: 'scrap',   n: '고물 눈썰미',    em: '⚙️', f: 'gather', r: 0, max: 3, t: '새벽마다 고철 점수 +8' },
    { id: 'embers',  n: '오래가는 불씨',  em: '🔥', f: 'camp',   r: 0, max: 3, t: '모닥불이 12% 천천히 줄어요' },
    { id: 'hearth',  n: '포근한 불가',    em: '🏕️', f: 'camp',   r: 0, max: 2, t: '안전지대 안에서 체력 회복 +1.2' },
    { id: 'carpent', n: '목수의 손',      em: '🧱', f: 'camp',   r: 1, max: 2, t: '울타리 내구 +40% · 새벽에 모두 수리' },
    { id: 'eyes',    n: '밤눈',           em: '🦉', f: 'camp',   r: 1, max: 2, t: '밤이 덜 어두워요' },
    { id: 'dynamo',  n: '손발전기',       em: '🔋', f: 'camp',   r: 0, max: 2, t: '손전등 배터리가 30% 덜 닳아요' }
  ];
  /* ---------- 밤의 도전 ---------- */
  // mode: count=밤 사이에 g번 채우기 · keep=새벽까지 어기지 않기. grow: 밤이 지날 때마다 늘어나는 목표
  const NIGHT_CH = [
    { id: 'hunt',   em: '⚔️', n: '밤 사냥',        mode: 'count', g: 3,  grow: .25, d: g => '밤 사이에 몬스터 ' + g + '마리 쓰러뜨리기' },
    { id: 'chop',   em: '🌲', n: '야간 벌목',      mode: 'count', g: 3,  grow: .1,  d: g => '밤 사이에 나무 ' + g + '그루 베기' },
    { id: 'eat',    em: '🍽️', n: '든든한 밤참',    mode: 'count', g: 2,  grow: 0,   d: g => '음식 ' + g + '번 먹기' },
    { id: 'gather', em: '🎒', n: '부지런한 손',    mode: 'count', g: 6,  grow: .2,  d: g => '아이템 ' + g + '개 줍기' },
    { id: 'skill',  em: '💥', n: '필살의 밤',      mode: 'count', g: 1,  grow: .05, d: g => '필살기 ' + g + '번 쓰기' },
    { id: 'combo',  em: '🔗', n: '연속 타격',      mode: 'count', g: 3,  grow: .08, d: g => g + '연속 처치 만들기 (5초 안에 이어서)', min: 3 },
    { id: 'brave',  em: '🌌', n: '어둠 산책',      mode: 'count', g: 25, grow: .5,  d: g => '불빛 밖에서 ' + g + '초 버티기' },
    { id: 'fire',   em: '🔥', n: '불 지킴이',      mode: 'keep',  d: () => '모닥불 연료를 35% 아래로 떨어뜨리지 않기' },
    { id: 'home',   em: '🏕️', n: '캠프 파수꾼',    mode: 'keep',  d: () => '모닥불 안전지대를 벗어나지 않기' },
    { id: 'safe',   em: '💚', n: '무사한 밤',      mode: 'keep',  d: () => '받은 피해를 25 아래로 지키기' },
    { id: 'dark',   em: '🕶️', n: '어둠에 익숙해지기', mode: 'keep', d: () => '손전등을 켜지 않기', min: 2 },
    { id: 'wall',   em: '🧱', n: '방어선 사수',    mode: 'keep',  d: () => '새벽까지 울타리 2개 이상 지키기', walls: 2 }
  ];
  // 새벽 별(★)을 모으면 받는 계정 보상 (한 번씩)
  const STAR_REW = [
    { n: 3, dia: 4 }, { n: 10, dia: 8 }, { n: 25, dia: 12, totem: 1 }, { n: 50, dia: 20 },
    { n: 90, dia: 30, totem: 1 }, { n: 150, dia: 45 }, { n: 240, dia: 60, totem: 2 }
  ];
  /* ---------- 울타리 (제작대에서 만들어 원하는 곳에 세워요) ---------- */
  const WALLS = {
    wfence: { n: '나무 울타리', em: '🪵', lv: 1, c: 5,  num: 2, hp: 170, col: '#8b5a2b', fix: 'log',  thorn: 0 },
    wstone: { n: '돌담',        em: '🧱', lv: 2, c: 12, num: 2, hp: 430, col: '#8b8f98', fix: 'coal', thorn: 0 },
    wthorn: { n: '가시 울타리', em: '🌵', lv: 3, c: 16, num: 2, hp: 280, col: '#4d7c0f', fix: 'log',  thorn: 14 },
    wiron:  { n: '철판 방벽',   em: '🛡️', lv: 4, c: 26, num: 2, hp: 950, col: '#64748b', fix: 'bolt', thorn: 0 }
  };
  Object.keys(WALLS).forEach(id => {
    const w = WALLS[id];
    RECIPES.push({ id, n: w.n + ' ×' + w.num, em: w.em, lv: w.lv, c: w.c, k: 'wallkit', t: '몬스터와 화살을 막아요 (내구 ' + w.hp + ') · 🧱 버튼으로 세워요' });
  });
  /* ---------- 필살기 ---------- */
  // need: 최고 기록이 이 밤 수 이상이면 열려요
  const SKILLS = {
    spin:  { n: '회전 베기',   em: '🌀', need: 0,  col: 0xfde68a, rad: 5,  t: '둘레의 적을 크게 베고 밀쳐요' },
    roar:  { n: '숲의 함성',   em: '📣', need: 3,  col: 0x7dd3fc, rad: 11, t: '넓은 범위의 적을 3.5초 동안 멈춰요. 사슴 괴물도 놀라요' },
    blaze: { n: '불꽃 파동',   em: '☄️', need: 7,  col: 0xff6a00, rad: 7,  t: '불길로 태우고 모닥불 연료를 조금 채워요' },
    mend:  { n: '새벽의 숨결', em: '💖', need: 12, col: 0x86efac, rad: 3,  t: '체력 40 회복 · 6초 동안 계속 회복' }
  };
  /* ---------- 길잡이: 처음 하는 친구를 위한 순서 ---------- */
  const GUIDE = [
    { id: 'chop',  em: '🌲', n: '나무 베기',        d: '나무 가까이에서 🪓 버튼을 눌러요', dia: 1, to: 'tree' },
    { id: 'fire',  em: '🔥', n: '모닥불에 연료',    d: '통나무를 줍고 모닥불 옆에서 「연료 넣기」', dia: 1, to: 'fuel' },
    { id: 'scrap', em: '⚙️', n: '고철 모으기',      d: '볼트·철판을 주워 제작대에 「고철 넣기」', dia: 1, to: 'scrap' },
    { id: 'craft', em: '🔨', n: '물건 만들기',      d: '제작대에서 지도나 침대를 만들어요', dia: 2, to: 'bench' },
    { id: 'eat',   em: '🍎', n: '음식 먹기',        d: '🍖 버튼으로 주머니의 음식을 먹어요', dia: 1, to: 'food' },
    { id: 'chest', em: '📦', n: '상자 열기',        d: '숲에 있는 상자를 찾아 열어요', dia: 2, to: 'chest' },
    { id: 'wall',  em: '🧱', n: '울타리 세우기',    d: '제작대에서 울타리를 만들고 🧱 버튼으로 세워요', dia: 2, to: 'bench' },
    { id: 'skill', em: '💥', n: '필살기 쓰기',      d: '싸워서 게이지를 채우고 🌀 버튼을 눌러요', dia: 2, to: 'mob' },
    { id: 'night', em: '🌙', n: '첫 밤 버티기',     d: '모닥불 빛 안에서 새벽을 맞아요', dia: 3, to: 'camp' },
    { id: 'kid',   em: '🧒', n: '아이 구하기',      d: '굴 앞 철창을 꾹 눌러 열고 캠프로 데려와요', dia: 4, to: 'kid' }
  ];

  window.F99 = { FAMILIES, PERKS, NIGHT_CH, STAR_REW, WALLS, SKILLS, GUIDE, STARS, FORAGE, DISHES, MEALS, BUGS, BUGSWAPS, TREASURES, ORES, UG_THEMES, UG_TRAITS, FORGE, UG_GOODS, RELICS, UG_STORY, UG_EVENTS, UG_ORDERS, UG_PERKS, WEATHER, FISH, CROPS, THROWS, GEAR, DEALS, REQS, SITES, IT, AXES, WEAPONS, LIGHTS, SACKS, MOB, KIDS, FIRE_GROW, FIRE_FOG, FIRE_MAX, BENCH_UP, RECIPES, CHESTS, CLASSES, RBSHOP };
})();
