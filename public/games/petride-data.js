/* 펫 타기 월드 — 게임 데이터 (펫 · 알 · 할 일 · 상점 · 장소 · 낚시 · 텃밭 · 요리 · 날씨 · 어질리티 · 배틀 · 택배 · 마당 · 콘테스트) */
(function () {
  'use strict';

  const RAR = [
    { n: '일반',     c: '#9ca3af', sell: 20 },
    { n: '고급',     c: '#22c55e', sell: 60 },
    { n: '희귀',     c: '#3b82f6', sell: 160 },
    { n: '매우 희귀', c: '#a855f7', sell: 450 },
    { n: '전설',     c: '#f59e0b', sell: 1600 }
  ];
  const AGES = ['아기', '꼬마', '어린이', '청소년', '청년', '다 자람'];
  const NEON_AGES = ['다시 태어남', '반짝', '빛남', '불꽃', '햇살', '찬란함'];
  const AGE_XP = [80, 140, 220, 320, 450];

  // 펫 모양: t = quad(네 발) / bird(새) / dragon(용)
  // ears: pointy · long · round · floppy · none, tail: thin · fluffy · short · long · none
  // horn: one · twin · nose · antler, wings: feather · bat, pat: stripes · spots
  const P = (k, n, em, r, egg, t, o) => Object.assign({ k, n, em, r, egg, t, c: '#ffffff', c2: '#dddddd', ears: 'pointy', tail: 'thin', legs: 'normal', size: 1 }, o);
  const PETS = [
    // 기본 알
    P('dog', '강아지', '🐶', 0, 'basic', 'quad', { c: '#b45309', c2: '#fde68a', ears: 'floppy', tail: 'thin' }),
    P('cat', '고양이', '🐱', 0, 'basic', 'quad', { c: '#f97316', c2: '#fff7ed', ears: 'pointy', tail: 'long', pat: 'stripes', pc: '#c2410c' }),
    P('mouse', '생쥐', '🐭', 0, 'basic', 'quad', { c: '#9ca3af', c2: '#f9a8d4', ears: 'round', tail: 'long', size: .7, legs: 'short' }),
    P('chick', '병아리', '🐤', 0, 'basic', 'bird', { c: '#fde047', c2: '#f97316', size: .7 }),
    P('bunny', '토끼', '🐰', 1, 'basic', 'quad', { c: '#f8fafc', c2: '#fbcfe8', ears: 'long', tail: 'fluffy', legs: 'short' }),
    P('pig', '돼지', '🐷', 1, 'basic', 'quad', { c: '#f9a8d4', c2: '#ec4899', ears: 'floppy', tail: 'short', legs: 'short', snout: 1 }),
    P('fox', '여우', '🦊', 1, 'basic', 'quad', { c: '#ea580c', c2: '#fff7ed', ears: 'pointy', tail: 'fluffy' }),
    P('unicorn', '유니콘', '🦄', 2, 'basic', 'quad', { c: '#f8fafc', c2: '#f0abfc', ears: 'pointy', tail: 'fluffy', horn: 'one', mane: 1, legs: 'long', hc: '#facc15' }),
    P('owl', '부엉이', '🦉', 2, 'basic', 'bird', { c: '#92400e', c2: '#fde68a', crest: 1 }),
    P('deer', '사슴', '🦌', 2, 'basic', 'quad', { c: '#a16207', c2: '#fef3c7', ears: 'pointy', tail: 'short', horn: 'antler', legs: 'long', pat: 'spots', pc: '#fef3c7' }),
    P('parrot', '앵무새', '🦜', 3, 'basic', 'bird', { c: '#ef4444', c2: '#3b82f6', crest: 1 }),
    P('lion', '사자', '🦁', 3, 'basic', 'quad', { c: '#f59e0b', c2: '#92400e', ears: 'round', tail: 'thin', mane: 2 }),
    P('dragon', '드래곤', '🐉', 4, 'basic', 'dragon', { c: '#dc2626', c2: '#fde047', wings: 'bat', horn: 'twin' }),
    P('griffin', '그리핀', '🦅', 4, 'basic', 'quad', { c: '#a16207', c2: '#f8fafc', ears: 'none', tail: 'fluffy', wings: 'feather', beak: 1, legs: 'long' }),
    // 사파리 알
    P('meerkat', '미어캣', '🦦', 0, 'safari', 'quad', { c: '#d6b98c', c2: '#78350f', ears: 'round', tail: 'thin', size: .75 }),
    P('hyena', '하이에나', '🐕', 0, 'safari', 'quad', { c: '#a8a29e', c2: '#44403c', ears: 'round', pat: 'spots', pc: '#44403c' }),
    P('zebra', '얼룩말', '🦓', 1, 'safari', 'quad', { c: '#f8fafc', c2: '#111827', ears: 'pointy', tail: 'thin', pat: 'stripes', pc: '#111827', legs: 'long', mane: 1 }),
    P('hippo', '하마', '🦛', 1, 'safari', 'quad', { c: '#a78bfa', c2: '#f9a8d4', ears: 'round', tail: 'short', legs: 'short', size: 1.25, snout: 1 }),
    P('elephant', '코끼리', '🐘', 2, 'safari', 'quad', { c: '#9ca3af', c2: '#e5e7eb', ears: 'floppy', tail: 'thin', trunk: 1, size: 1.35, legs: 'long' }),
    P('rhino', '코뿔소', '🦏', 2, 'safari', 'quad', { c: '#6b7280', c2: '#d1d5db', ears: 'pointy', tail: 'short', horn: 'nose', size: 1.25 }),
    P('giraffe', '기린', '🦒', 3, 'safari', 'quad', { c: '#facc15', c2: '#92400e', ears: 'pointy', tail: 'thin', neck: 1, legs: 'long', pat: 'spots', pc: '#92400e', horn: 'twin', hc: '#92400e' }),
    P('cheetah', '치타', '🐆', 3, 'safari', 'quad', { c: '#fbbf24', c2: '#fff7ed', ears: 'round', tail: 'long', pat: 'spots', pc: '#1f2937', legs: 'long' }),
    P('glion', '황금 사자', '👑', 4, 'safari', 'quad', { c: '#facc15', c2: '#fef08a', ears: 'round', tail: 'thin', mane: 2, crown: 1, glow: 1 }),
    // 정글 알
    P('frog', '개구리', '🐸', 0, 'jungle', 'quad', { c: '#22c55e', c2: '#bbf7d0', ears: 'none', tail: 'none', legs: 'short', size: .8 }),
    P('toucan', '투칸', '🐦', 0, 'jungle', 'bird', { c: '#111827', c2: '#f97316' }),
    P('monkey', '원숭이', '🐒', 1, 'jungle', 'quad', { c: '#92400e', c2: '#fde68a', ears: 'round', tail: 'long' }),
    P('sloth', '나무늘보', '🦥', 1, 'jungle', 'quad', { c: '#a8a29e', c2: '#57534e', ears: 'none', tail: 'none', legs: 'short' }),
    P('panther', '흑표범', '🐈‍⬛', 2, 'jungle', 'quad', { c: '#1f2937', c2: '#facc15', ears: 'round', tail: 'long', legs: 'long' }),
    P('croc', '악어', '🐊', 2, 'jungle', 'quad', { c: '#15803d', c2: '#bbf7d0', ears: 'none', tail: 'long', legs: 'short', size: 1.2, snout: 2 }),
    P('kingmonkey', '킹 몽키', '🦍', 3, 'jungle', 'quad', { c: '#a16207', c2: '#fde68a', ears: 'round', tail: 'long', crown: 1 }),
    P('tiger', '호랑이', '🐯', 3, 'jungle', 'quad', { c: '#f97316', c2: '#fff7ed', ears: 'round', tail: 'long', pat: 'stripes', pc: '#111827' }),
    P('evilunicorn', '악마 유니콘', '😈', 4, 'jungle', 'quad', { c: '#1f2937', c2: '#ef4444', ears: 'pointy', tail: 'fluffy', horn: 'one', hc: '#ef4444', mane: 1, wings: 'bat', legs: 'long' }),
    // 농장 알
    P('cow', '젖소', '🐄', 0, 'farm', 'quad', { c: '#f8fafc', c2: '#111827', ears: 'floppy', tail: 'thin', pat: 'spots', pc: '#111827', horn: 'twin', hc: '#e5e7eb' }),
    P('sheep', '양', '🐑', 0, 'farm', 'quad', { c: '#f8fafc', c2: '#1f2937', ears: 'floppy', tail: 'fluffy', fluffy: 1 }),
    P('goat', '염소', '🐐', 1, 'farm', 'quad', { c: '#e7e5e4', c2: '#78716c', ears: 'floppy', tail: 'short', horn: 'twin', hc: '#78716c' }),
    P('duck', '오리', '🦆', 1, 'farm', 'bird', { c: '#f8fafc', c2: '#f59e0b' }),
    P('horse', '말', '🐴', 2, 'farm', 'quad', { c: '#78350f', c2: '#1f2937', ears: 'pointy', tail: 'fluffy', mane: 1, legs: 'long', size: 1.15 }),
    P('llama', '라마', '🦙', 2, 'farm', 'quad', { c: '#fef3c7', c2: '#d6b98c', ears: 'long', tail: 'short', neck: 1, fluffy: 1 }),
    P('turkey', '칠면조', '🦃', 3, 'farm', 'bird', { c: '#78350f', c2: '#ef4444', crest: 1 }),
    P('goose', '황금 거위', '🪿', 3, 'farm', 'bird', { c: '#facc15', c2: '#f97316', glow: 1 }),
    P('pegasus', '페가수스', '🪽', 4, 'farm', 'quad', { c: '#f8fafc', c2: '#93c5fd', ears: 'pointy', tail: 'fluffy', mane: 1, wings: 'feather', legs: 'long' }),
    // 로벅스 전용
    P('shadowdragon', '그림자 드래곤', '🖤', 4, 'rb', 'dragon', { c: '#1e1b4b', c2: '#a855f7', wings: 'bat', horn: 'twin', glow: 1 }),
    P('batdragon', '박쥐 드래곤', '🦇', 4, 'rb', 'dragon', { c: '#4c1d95', c2: '#fbbf24', wings: 'bat', horn: 'twin', ears: 'pointy' }),
    P('frostdragon', '서리 드래곤', '❄️', 4, 'rb', 'dragon', { c: '#7dd3fc', c2: '#f8fafc', wings: 'bat', horn: 'twin', glow: 1 }),
    P('gunicorn', '황금 유니콘', '✨', 4, 'rb', 'quad', { c: '#facc15', c2: '#fffbeb', ears: 'pointy', tail: 'fluffy', horn: 'one', hc: '#fff7ed', mane: 1, legs: 'long', wings: 'feather', glow: 1 }),
    P('phoenix', '불사조', '🔥', 4, 'rb', 'bird', { c: '#ef4444', c2: '#fde047', crest: 1, glow: 1, size: 1.5 })
  ];

  const EGGS = [
    { id: 'cracked', n: '금간 알',  em: '🥚', price: 350,  pool: 'basic',  odds: [45, 33.5, 15, 5, 1.5], hatch: 45,  col: '#fef3c7', spot: '#d6b98c' },
    { id: 'pet',     n: '펫 알',    em: '🥚', price: 700,  pool: 'basic',  odds: [30, 35, 22, 10, 3],     hatch: 70,  col: '#bfdbfe', spot: '#3b82f6' },
    { id: 'farm',    n: '농장 알',  em: '🐣', price: 900,  pool: 'farm',   odds: [37, 31, 20, 9, 3],      hatch: 75,  col: '#fde68a', spot: '#a16207' },
    { id: 'safari',  n: '사파리 알', em: '🥚', price: 1100, pool: 'safari', odds: [37, 31, 20, 9, 3],      hatch: 80,  col: '#d6b98c', spot: '#78350f' },
    { id: 'jungle',  n: '정글 알',  em: '🥚', price: 1100, pool: 'jungle', odds: [37, 31, 20, 9, 3],      hatch: 80,  col: '#86efac', spot: '#15803d' },
    { id: 'royal',   n: '로열 알',  em: '👑', price: 6000, pool: 'all',    odds: [0, 40, 35, 17, 8],      hatch: 100, col: '#facc15', spot: '#dc2626', rb: 30 },
    { id: 'legend',  n: '전설 알',  em: '🌟', price: 0,    pool: 'all',    odds: [0, 0, 0, 0, 100],       hatch: 120, col: '#fde047', spot: '#f0abfc', rb: 120, rbOnly: 1 }
  ];

  // 펫이 원하는 것 (할 일)
  const NEEDS = [
    { k: 'hungry',  n: '배고파요',          em: '🍖', how: '먹이를 줘요 (가방 › 먹이)',      item: 'food' },
    { k: 'thirsty', n: '목말라요',          em: '💧', how: '물을 주거나 분수대에 가요',       item: 'water', place: 'fountain', sec: 4 },
    { k: 'sleepy',  n: '졸려요',            em: '😴', how: '집 침대나 캠핑장에서 쉬어요',     place: 'home', alt: 'camp', sec: 8 },
    { k: 'dirty',   n: '씻고 싶어요',        em: '🛁', how: '집 욕조나 해변 물가로 가요',      place: 'home', alt: 'beach', sec: 8 },
    { k: 'bored',   n: '놀고 싶어요',        em: '🎾', how: '놀이터에 가거나 장난감을 던져요', place: 'park', item: 'toy', sec: 10 },
    { k: 'school',  n: '학교 가고 싶어요',    em: '🏫', how: '학교에 가요',                     place: 'school', sec: 10 },
    { k: 'camp',    n: '캠핑 가고 싶어요',    em: '🏕️', how: '캠핑장에 가요',                   place: 'camp', sec: 10 },
    { k: 'beach',   n: '바다 보고 싶어요',    em: '🏖️', how: '남쪽 해변에 가요',                place: 'beach', sec: 10 },
    { k: 'walk',    n: '산책하고 싶어요',     em: '🦮', how: '함께 150m 걸어요',                dist: 150 },
    { k: 'ride',    n: '달리고 싶어요',       em: '🏇', how: '펫을 타고 300m 달려요',           dist: 300, ride: 1 },
    { k: 'fly',     n: '날고 싶어요',         em: '🕊️', how: '펫을 타고 하늘을 300m 날아요',     dist: 300, fly: 1 }
  ];

  // 장소
  const PLACES = {
    fountain: { n: '분수대',      em: '⛲', x: 0,    z: 0,    r: 6 },
    nursery:  { n: '알 가게',      em: '🥚', x: -38,  z: -30,  r: 7 },
    shop:     { n: '펫 상점',      em: '🛒', x: 38,   z: -30,  r: 7 },
    home:     { n: '내 집',        em: '🏠', x: -72,  z: 48,   r: 12 },
    school:   { n: '학교',         em: '🏫', x: 74,   z: 50,   r: 14 },
    park:     { n: '놀이터',       em: '🛝', x: 0,    z: 78,   r: 14 },
    camp:     { n: '캠핑장',       em: '🏕️', x: -112, z: -62,  r: 14 },
    neon:     { n: '네온 동굴',     em: '✨', x: 112,  z: -88,  r: 10 },
    race:     { n: '레이스 트랙',   em: '🏁', x: 130,  z: 112,  r: 12 },
    sky:      { n: '하늘 섬',       em: '☁️', x: -130, z: 130,  r: 18, y: 60 },
    beach:    { n: '해변',         em: '🏖️', x: 0,    z: -205, r: 30 },
    pond:     { n: '낚시 연못',     em: '🎣', x: 55,   z: -128, r: 14 },
    farm:     { n: '텃밭',         em: '🥕', x: -52,  z: 128,  r: 16 },
    agility:  { n: '어질리티 장',   em: '🐕', x: -165, z: 0,    r: 30 },
    arena:    { n: '배틀 경기장',   em: '⚔️', x: 170,  z: 14,   r: 17 },
    post:     { n: '펫 우체국',     em: '📦', x: 62,   z: -72,  r: 8 },
    stage:    { n: '콘테스트 무대', em: '🎀', x: -36,  z: -96,  r: 11 }
  };

  // 펫 상점 (벅스)
  const SHOP = [
    { id: 'food',  n: '펫 먹이',     em: '🍖', price: 15,   t: '배고픈 펫에게 줘요' },
    { id: 'food10', n: '펫 먹이 ×10', em: '🍖', price: 130, t: '조금 할인!', give: ['food', 10] },
    { id: 'water', n: '물병',        em: '💧', price: 10,   t: '목마른 펫에게 줘요' },
    { id: 'water10', n: '물병 ×10',  em: '💧', price: 85,   t: '조금 할인!', give: ['water', 10] },
    { id: 'toy',   n: '공 장난감',    em: '🎾', price: 120,  t: '여러 번 쓸 수 있어요 · 놀고 싶을 때 던져요', once: 1 },
    { id: 'ride',  n: '탈것 포션',    em: '🏇', price: 1800, t: '펫을 탈 수 있게 해요 (펫 1마리 영구)' },
    { id: 'fly',   n: '날기 포션',    em: '🕊️', price: 3500, t: '펫과 하늘을 날 수 있어요 (펫 1마리 영구)' },
    { id: 'grow',  n: '성장 사탕',    em: '🍬', price: 600,  t: '펫 경험치 +100' }
  ];
  // 펫 액세서리 (벅스)
  const ACC = [
    { id: 'tophat',  n: '실크햇',    em: '🎩', price: 400 },
    { id: 'crown',   n: '왕관',      em: '👑', price: 1500 },
    { id: 'bow',     n: '리본',      em: '🎀', price: 250 },
    { id: 'glasses', n: '선글라스',   em: '🕶️', price: 350 },
    { id: 'halo',    n: '천사 링',    em: '😇', price: 2500 },
    { id: 'party',   n: '파티 모자',  em: '🥳', price: 300 }
  ];

  // 로벅스 상점
  const RBSHOP = [
    { id: 'ride1',  g: '🧪 포션', n: '🏇 탈것 포션',  t: '펫 1마리를 탈 수 있게 해요', rb: 25, k: 'inv', v: 'ride' },
    { id: 'fly1',   g: '🧪 포션', n: '🕊️ 날기 포션',  t: '펫 1마리와 하늘을 날아요', rb: 35, k: 'inv', v: 'fly' },
    { id: 'age1',   g: '🧪 포션', n: '🧪 성장 포션',  t: '펫 1마리를 바로 다 자라게 해요', rb: 40, k: 'inv', v: 'age' },
    { id: 'neon1',  g: '🧪 포션', n: '✨ 네온 포션',  t: '펫 1마리를 바로 네온으로 만들어요', rb: 150, k: 'inv', v: 'neonp' },
    { id: 'royal',  g: '🥚 알', n: '👑 로열 알',     t: '고급 이상만 나와요', rb: 30, k: 'egg', v: 'royal' },
    { id: 'legend', g: '🥚 알', n: '🌟 전설 알',     t: '전설 펫이 100% 나와요', rb: 120, k: 'egg', v: 'legend' },
    { id: 'b2k',    g: '💰 벅스', n: '💰 벅스 2,000',  t: '', rb: 20, k: 'bucks', v: 2000 },
    { id: 'b15k',   g: '💰 벅스', n: '💰 벅스 15,000', t: '', rb: 100, k: 'bucks', v: 15000 },
    { id: 'p_shadowdragon', g: '🐲 전용 펫', n: '🖤 그림자 드래곤', t: '전설 · 탈것+날기 포함', rb: 500, k: 'pet', v: 'shadowdragon' },
    { id: 'p_batdragon',    g: '🐲 전용 펫', n: '🦇 박쥐 드래곤',   t: '전설 · 탈것+날기 포함', rb: 350, k: 'pet', v: 'batdragon' },
    { id: 'p_frostdragon',  g: '🐲 전용 펫', n: '❄️ 서리 드래곤',   t: '전설 · 탈것+날기 포함', rb: 300, k: 'pet', v: 'frostdragon' },
    { id: 'p_phoenix',      g: '🐲 전용 펫', n: '🔥 불사조',        t: '전설 · 탈것+날기 포함', rb: 250, k: 'pet', v: 'phoenix' },
    { id: 'p_gunicorn',     g: '🐲 전용 펫', n: '✨ 황금 유니콘',    t: '전설 · 탈것+날기 포함', rb: 200, k: 'pet', v: 'gunicorn' },
    { id: 'vip',    g: '♾️ 영구 혜택', n: '💎 VIP (벅스 2배)', t: '할 일·레이스·월급 벅스가 2배', rb: 300, k: 'perk' },
    { id: 'hatch2', g: '♾️ 영구 혜택', n: '⚡ 부화 2배 빠르게', t: '모든 알이 절반 시간에 부화', rb: 200, k: 'perk' },
    { id: 'slots',  g: '♾️ 영구 혜택', n: '🥚 부화 칸 +3',     t: '알을 동시에 6개까지 부화', rb: 100, k: 'perk' },
    { id: 'speed',  g: '♾️ 영구 혜택', n: '🚀 탈것 속도 +30%', t: '모든 펫을 탈 때 더 빨라요', rb: 250, k: 'perk' }
  ];

  const TITLES = [
    { lv: 1, n: '새내기 주인' }, { lv: 5, n: '펫 친구' }, { lv: 10, n: '펫 돌보미' },
    { lv: 20, n: '펫 조련사' }, { lv: 35, n: '펫 박사' }, { lv: 50, n: '펫 마스터' }, { lv: 75, n: '전설의 주인' }
  ];

  // 물고기: at = pond/beach/both, when = day/night/any, wx = 'rain'|'snow' 일 때만, pull = 힘, size = cm 범위
  const FISH = [
    { id: 'minnow',  n: '송사리',     em: '🐟', r: 0, at: 'pond',  when: 'any',   pull: .7,  size: [3, 8],     sell: 12 },
    { id: 'carp',    n: '붕어',       em: '🐟', r: 0, at: 'pond',  when: 'any',   pull: .9,  size: [10, 28],   sell: 18 },
    { id: 'loach',   n: '미꾸라지',    em: '🪱', r: 0, at: 'pond',  when: 'night', pull: .8,  size: [8, 18],    sell: 20 },
    { id: 'koi',     n: '비단잉어',    em: '🎏', r: 2, at: 'pond',  when: 'day',   pull: 1.25, size: [30, 80],  sell: 110 },
    { id: 'catfish', n: '메기',       em: '🐡', r: 1, at: 'pond',  when: 'night', pull: 1.15, size: [30, 90],  sell: 55 },
    { id: 'turtle',  n: '아기 거북',   em: '🐢', r: 2, at: 'pond',  when: 'day',   pull: 1.1,  size: [8, 22],   sell: 130 },
    { id: 'frogf',   n: '비 개구리',   em: '🐸', r: 1, at: 'pond',  when: 'any',   wx: 'rain', pull: .9, size: [4, 12], sell: 70 },
    { id: 'moonfish', n: '달빛 잉어',  em: '🌙', r: 3, at: 'pond',  when: 'night', pull: 1.5,  size: [40, 95],  sell: 320 },
    { id: 'anchovy', n: '멸치',       em: '🐟', r: 0, at: 'beach', when: 'any',   pull: .6,  size: [4, 12],    sell: 10 },
    { id: 'mackerel', n: '고등어',     em: '🐟', r: 0, at: 'beach', when: 'any',   pull: 1,   size: [20, 45],   sell: 22 },
    { id: 'squid',   n: '오징어',     em: '🦑', r: 1, at: 'beach', when: 'night', pull: 1.05, size: [20, 50],  sell: 60 },
    { id: 'crab',    n: '꽃게',       em: '🦀', r: 1, at: 'beach', when: 'day',   pull: 1,    size: [8, 22],   sell: 50 },
    { id: 'puffer',  n: '복어',       em: '🐡', r: 2, at: 'beach', when: 'day',   pull: 1.2,  size: [12, 40],  sell: 120 },
    { id: 'octopus', n: '문어',       em: '🐙', r: 2, at: 'beach', when: 'any',   pull: 1.35, size: [30, 90],  sell: 150 },
    { id: 'shark',   n: '아기 상어',   em: '🦈', r: 3, at: 'beach', when: 'night', pull: 1.65, size: [70, 160], sell: 360 },
    { id: 'icefish', n: '얼음 물고기', em: '❄️', r: 3, at: 'both',  when: 'any',   wx: 'snow', pull: 1.4, size: [15, 40], sell: 300 },
    { id: 'rainbowf', n: '무지개 송어', em: '🌈', r: 3, at: 'both', when: 'any',   wx: 'rainbow', pull: 1.4, size: [30, 70], sell: 400 },
    { id: 'goldwhale', n: '황금 고래', em: '🐳', r: 4, at: 'beach', when: 'any',   pull: 1.95, size: [200, 500], sell: 1200 }
  ];
  const FISH_WEIGHT = [60, 28, 12, 4, .8];
  const RODS = [
    { n: '나무 낚싯대', em: '🎣', price: 0,     ease: 1,    luck: 1 },
    { n: '튼튼 낚싯대', em: '🎋', price: 2500,  ease: .85,  luck: 1.35 },
    { n: '탄소 낚싯대', em: '🪝', price: 12000, ease: .72,  luck: 1.8 },
    { n: '황금 낚싯대', em: '🔱', price: 50000, ease: .6,   luck: 2.6 }
  ];
  // 작물: sec = 자라는 시간, qty = 수확량 범위
  const CROPS = [
    { id: 'carrot',  n: '당근',    em: '🥕', seed: 20,  sec: 60,   qty: [2, 3], sell: 18,  lv: 1,  col: '#f97316' },
    { id: 'lettuce', n: '상추',    em: '🥬', seed: 25,  sec: 90,   qty: [2, 3], sell: 23,  lv: 1,  col: '#4ade80' },
    { id: 'tomato',  n: '토마토',  em: '🍅', seed: 45,  sec: 150,  qty: [2, 4], sell: 30,  lv: 3,  col: '#ef4444' },
    { id: 'corn',    n: '옥수수',  em: '🌽', seed: 70,  sec: 240,  qty: [2, 4], sell: 44,  lv: 5,  col: '#facc15' },
    { id: 'berry',   n: '딸기',    em: '🍓', seed: 110, sec: 360,  qty: [3, 5], sell: 52,  lv: 8,  col: '#fb7185' },
    { id: 'pumpkin', n: '호박',    em: '🎃', seed: 180, sec: 600,  qty: [1, 3], sell: 165, lv: 12, col: '#ea580c' },
    { id: 'melon',   n: '수박',    em: '🍉', seed: 300, sec: 900,  qty: [1, 3], sell: 280, lv: 16, col: '#15803d' },
    { id: 'starfruit', n: '별열매', em: '⭐', seed: 700, sec: 1800, qty: [2, 3], sell: 560, lv: 22, col: '#fde047' }
  ];
  const PLOT_PRICES = [0, 0, 0, 0, 800, 1500, 2800, 4500, 7000, 10000, 14000, 20000];
  // 요리: need 의 키는 'c.작물' 또는 'f.물고기', buff = [종류, 지속 초]
  const RECIPES = [
    { id: 'salad',   n: '아삭 샐러드',    em: '🥗', need: { 'c.carrot': 2, 'c.lettuce': 2 },                 buff: ['xp', 180],    pxp: 60 },
    { id: 'skewer',  n: '생선 꼬치',      em: '🍢', need: { 'f.carp': 2, 'c.carrot': 1 },                    buff: ['speed', 150], pxp: 70 },
    { id: 'soup',    n: '토마토 수프',    em: '🍲', need: { 'c.tomato': 3, 'c.lettuce': 1 },                 buff: ['coin', 180],  pxp: 90 },
    { id: 'popcorn', n: '팝콘',          em: '🍿', need: { 'c.corn': 3 },                                   buff: ['jump', 180],  pxp: 80 },
    { id: 'sushi',   n: '모둠 초밥',      em: '🍣', need: { 'f.mackerel': 2, 'f.anchovy': 2, 'c.lettuce': 1 }, buff: ['luck', 240],  pxp: 120 },
    { id: 'jam',     n: '딸기 잼 빵',     em: '🍞', need: { 'c.berry': 4, 'c.corn': 1 },                     buff: ['magnet', 200], pxp: 140 },
    { id: 'stew',    n: '메기 매운탕',    em: '🥘', need: { 'f.catfish': 1, 'c.tomato': 2, 'c.carrot': 2 },   buff: ['speed', 360], pxp: 180 },
    { id: 'pie',     n: '호박 파이',      em: '🥧', need: { 'c.pumpkin': 2, 'c.corn': 2 },                   buff: ['coin', 420],  pxp: 260 },
    { id: 'seafood', n: '해물 파티',      em: '🍤', need: { 'f.squid': 1, 'f.crab': 1, 'f.octopus': 1 },      buff: ['xp', 480],    pxp: 320 },
    { id: 'parfait', n: '수박 파르페',    em: '🍨', need: { 'c.melon': 1, 'c.berry': 3 },                    buff: ['luck', 480],  pxp: 340 },
    { id: 'feast',   n: '별빛 만찬',      em: '🌠', need: { 'c.starfruit': 2, 'f.koi': 1, 'c.pumpkin': 1 },   buff: ['all', 300],   pxp: 800 }
  ];
  const BUFFS = {
    speed:  { n: '쌩쌩',    em: '💨', d: '이동 속도 +20%' },
    coin:   { n: '부자 기운', em: '💰', d: '벅스를 벌 때 +20%' },
    xp:     { n: '쑥쑥',    em: '🌱', d: '펫 경험치 +30%' },
    jump:   { n: '폴짝',    em: '🦘', d: '점프가 35% 높아져요' },
    luck:   { n: '행운',    em: '🍀', d: '희귀한 물고기와 풍성한 수확' },
    magnet: { n: '자석',    em: '🧲', d: '가까운 벅스를 끌어와요' }
  };
  const WEATHER = [
    { id: 'clear',   n: '맑음',   em: '☀️', w: 50, d: '평화로운 날이에요' },
    { id: 'cloudy',  n: '흐림',   em: '☁️', w: 18, d: '물고기가 조금 빨리 물어요' },
    { id: 'rain',    n: '비',     em: '🌧️', w: 18, d: '텃밭에 물이 저절로 · 비 오는 날 물고기' },
    { id: 'snow',    n: '눈',     em: '🌨️', w: 9,  d: '얼음 물고기가 나타나요' },
    { id: 'rainbow', n: '무지개', em: '🌈', w: 5,  d: '벅스 +15% · 무지개 송어' }
  ];
  // 어질리티: [종류, x, z] (장 중심 기준) · h = 허들(점프), p = 폴, r = 링
  const COURSES = [
    { id: 'c1', n: '새싹 코스', em: '🌱', lv: 1,  medal: [26, 34, 48], reward: [900, 500, 250],
      pts: [['p', -14, 12], ['h', -2, 12], ['p', 12, 12], ['r', 17, 0], ['h', 6, -10], ['p', -8, -10], ['r', -17, 0]] },
    { id: 'c2', n: '바람 코스', em: '🍃', lv: 6,  medal: [34, 44, 62], reward: [2200, 1200, 600],
      pts: [['h', -16, 16], ['p', -6, 6], ['p', 2, 16], ['p', 10, 6], ['h', 19, 14], ['r', 20, -8], ['h', 8, -18], ['p', -4, -6], ['h', -14, -18], ['r', -21, -2]] },
    { id: 'c3', n: '번개 코스', em: '⚡', lv: 14, medal: [42, 55, 78], reward: [5000, 2800, 1400],
      pts: [['h', -18, 18], ['r', 0, 21], ['h', 18, 18], ['p', 8, 4], ['p', 20, -4], ['h', 18, -19], ['r', 0, -22], ['h', -18, -18], ['p', -7, -5], ['h', 5, 2], ['p', -10, 8], ['r', -22, 1]] }
  ];

  // ---------------- 펫 배틀: 속성 · 기술 · 도구 · 상대 ----------------
  // beats = 이 속성이 강한 상대
  const BT_ELEM = {
    fire:  { n: '불',   em: '🔥', c: '#ef4444', beats: ['leaf'] },
    leaf:  { n: '풀',   em: '🌿', c: '#22c55e', beats: ['rock', 'water'] },
    rock:  { n: '바위', em: '🪨', c: '#a8a29e', beats: ['bolt', 'fire'] },
    bolt:  { n: '번개', em: '⚡', c: '#facc15', beats: ['water'] },
    water: { n: '물',   em: '💧', c: '#38bdf8', beats: ['fire'] },
    light: { n: '빛',   em: '🌟', c: '#fde68a', beats: ['dark'] },
    dark:  { n: '어둠', em: '🌑', c: '#a78bfa', beats: ['light'] }
  };
  const BT_KIND = {
    fire:  'fox lion dragon glion tiger cheetah phoenix turkey',
    leaf:  'bunny deer meerkat monkey sloth sheep llama kingmonkey',
    rock:  'pig hippo elephant rhino goat cow hyena horse',
    bolt:  'mouse parrot zebra giraffe chick dog',
    water: 'frog croc duck toucan frostdragon',
    light: 'unicorn griffin goose pegasus gunicorn',
    dark:  'cat owl panther evilunicorn shadowdragon batdragon'
  };
  // cost = 기력, pow = 공격력 배수, fx = [효과, 확률, 대상(me|foe), 값]
  const SK = (id, n, em, el, lv, cost, pow, d, o) => Object.assign({ id, n, em, el, lv, cost, pow, d }, o || {});
  const BT_SKILLS = [
    SK('tackle', '몸통 박치기', '💥', '', 1, 0, 1, '기력 없이 쓰는 기본 공격'),
    SK('guard', '웅크리기', '🛡️', '', 1, 1, 0, '방어막(최대 체력 22%)을 두르고 기력을 모아요', { fx: [['shield', 1, 'me', .22], ['energy', 1, 'me', 2]], prio: 1 }),
    SK('cheer', '기합 넣기', '📣', '', 6, 3, 0, '3턴 동안 공격력이 크게 올라요', { fx: [['atkUp', 1, 'me', 3]] }),
    SK('quick', '재빠른 일격', '💨', '', 12, 2, .8, '항상 먼저 때려요', { prio: 1 }),

    SK('ember', '불꽃 튀기기', '🔥', 'fire', 1, 3, 1.25, '40% 확률로 화상', { fx: [['burn', .4, 'foe', 3]] }),
    SK('flare', '화염 돌진', '☄️', 'fire', 5, 5, 2, '강하지만 반동으로 체력을 조금 잃어요', { recoil: .12 }),
    SK('heat', '열기 폭발', '🌋', 'fire', 10, 6, 1.7, '반드시 화상을 입혀요', { fx: [['burn', 1, 'foe', 3]] }),
    SK('sunrage', '태양의 분노', '🌞', 'fire', 18, 9, 3, '화상 중인 상대에게는 1.4배', { combo: 'burn' }),

    SK('splash', '물대포', '💦', 'water', 1, 3, 1.3, '30% 확률로 느려지게 해요', { fx: [['slow', .3, 'foe', 3]] }),
    SK('mist', '치유의 안개', '🌫️', 'water', 5, 4, 0, '체력 30% 회복, 나쁜 상태 제거', { fx: [['heal', 1, 'me', .3], ['cleanse', 1, 'me', 0]] }),
    SK('wave', '파도 타기', '🌊', 'water', 10, 5, 1.9, '상대 방어를 낮춰요', { fx: [['defDown', .7, 'foe', 3]] }),
    SK('abyss', '심해의 소용돌이', '🌀', 'water', 18, 9, 2.8, '느려진 상대에게는 1.4배', { combo: 'slow', fx: [['slow', 1, 'foe', 3]] }),

    SK('vine', '덩굴 채찍', '🌱', 'leaf', 1, 3, 1.2, '피해의 35%를 흡수해요', { drain: .35 }),
    SK('spore', '독 포자', '🍄', 'leaf', 5, 4, .6, '강한 중독을 걸어요', { fx: [['poison', 1, 'foe', 4]] }),
    SK('bloom', '꽃 피우기', '🌸', 'leaf', 10, 5, 0, '3턴 재생과 방어 상승', { fx: [['regen', 1, 'me', 3], ['defUp', 1, 'me', 3]] }),
    SK('forest', '숲의 심판', '🌳', 'leaf', 18, 9, 2.7, '중독된 상대에게는 1.4배', { combo: 'poison', drain: .25 }),

    SK('pebble', '돌팔매', '🪨', 'rock', 1, 3, 1.1, '2~3번 연달아 맞혀요', { hits: [2, 3], per: .55 }),
    SK('fort', '바위 요새', '🏰', 'rock', 5, 4, 0, '큰 방어막(35%)과 방어 상승', { fx: [['shield', 1, 'me', .35], ['defUp', 1, 'me', 3]] }),
    SK('quake', '땅 울림', '🌍', 'rock', 10, 6, 1.8, '35% 확률로 기절', { fx: [['stun', .35, 'foe', 1]] }),
    SK('meteor', '운석 낙하', '🌠', 'rock', 18, 9, 3.1, '방어막을 부수고 때려요', { pierce: 1 }),

    SK('spark', '찌릿찌릿', '⚡', 'bolt', 1, 3, 1.2, '20% 확률로 기절', { fx: [['stun', .2, 'foe', 1]] }),
    SK('overload', '과충전', '🔋', 'bolt', 5, 2, 0, '기력 +5 와 공격 상승', { fx: [['energy', 1, 'me', 5], ['atkUp', 1, 'me', 2]] }),
    SK('chain', '연쇄 번개', '🌩️', 'bolt', 10, 6, 1.1, '3~4번 연달아 맞혀요', { hits: [3, 4], per: .6 }),
    SK('thunder', '천둥 낙뢰', '⛈️', 'bolt', 18, 9, 2.9, '50% 확률로 기절', { fx: [['stun', .5, 'foe', 1]] }),

    SK('ray', '빛줄기', '✨', 'light', 1, 3, 1.3, '상대 공격력을 낮추기도 해요', { fx: [['atkDown', .35, 'foe', 3]] }),
    SK('bless', '축복', '🙏', 'light', 5, 5, 0, '체력 25% 회복, 방어막 15%', { fx: [['heal', 1, 'me', .25], ['shield', 1, 'me', .15]] }),
    SK('prism', '무지개 광선', '🌈', 'light', 10, 6, 2.1, '명중하면 내 기력을 조금 돌려받아요', { fx: [['energy', 1, 'me', 2]] }),
    SK('dawn', '새벽의 심판', '🌅', 'light', 18, 9, 2.9, '체력이 낮을수록 더 강해요', { desperate: 1 }),

    SK('shade', '그림자 할퀴기', '🐾', 'dark', 1, 3, 1.3, '급소를 노려요', { crit: .25 }),
    SK('curse', '저주', '🕸️', 'dark', 5, 4, .5, '상대의 공격과 방어를 낮춰요', { fx: [['atkDown', 1, 'foe', 3], ['defDown', 1, 'foe', 3]] }),
    SK('devour', '어둠 삼키기', '🦷', 'dark', 10, 6, 1.7, '피해의 60%를 흡수해요', { drain: .6 }),
    SK('eclipse', '개기일식', '🌘', 'dark', 18, 9, 2.8, '약해진(방어↓) 상대에게는 1.4배', { combo: 'defDown', crit: .15 })
  ];
  // 상태: bad = 나쁜 효과 (치유의 안개 · 정화 가루로 사라져요)
  const BT_STATUS = {
    burn:    { n: '화상',   em: '🥵', bad: 1 },
    poison:  { n: '중독',   em: '🤢', bad: 1 },
    stun:    { n: '기절',   em: '💫', bad: 1 },
    slow:    { n: '느려짐', em: '🐌', bad: 1 },
    atkDown: { n: '공격↓',  em: '🔻', bad: 1 },
    defDown: { n: '방어↓',  em: '💔', bad: 1 },
    atkUp:   { n: '공격↑',  em: '💪' },
    defUp:   { n: '방어↑',  em: '🧱' },
    regen:   { n: '재생',   em: '💚' }
  };
  // 배틀 도구 (배틀 중 한 턴을 써요) · coin = 배틀 코인 값
  const BT_ITEMS = [
    { id: 'potion',  n: '회복 물약',   em: '🧃', coin: 20, d: '꺼낸 펫의 체력 40% 회복' },
    { id: 'bigpot',  n: '큰 회복 물약', em: '🍼', coin: 55, d: '꺼낸 펫의 체력 80% 회복' },
    { id: 'juice',   n: '기력 주스',   em: '🥤', coin: 30, d: '기력 +6' },
    { id: 'powder',  n: '정화 가루',   em: '🧂', coin: 18, d: '나쁜 상태를 모두 없애요' },
    { id: 'feather', n: '부활 깃털',   em: '🪶', coin: 90, d: '쓰러진 펫 하나를 체력 50%로 일으켜요' },
    { id: 'treat',   n: '우정 간식',   em: '🍪', coin: 45, d: '야생 펫이 지쳤을 때 주면 친구가 될 수 있어요' }
  ];
  // 부적: 펫마다 하나씩 달 수 있고, 한 번 사면 계속 써요
  const BT_CHARMS = [
    { id: 'claw',   n: '날카로운 발톱', em: '🗡️', coin: 120, d: '공격력 +12%',            m: { atk: .12 } },
    { id: 'shell',  n: '단단한 등딱지', em: '🐚', coin: 120, d: '방어력 +18%',            m: { def: .18 } },
    { id: 'wind',   n: '바람 방울',     em: '🎐', coin: 140, d: '빠르기 +25%',            m: { spd: .25 } },
    { id: 'heart',  n: '튼튼 하트',     em: '❤️', coin: 150, d: '체력 +15%',              m: { hp: .15 } },
    { id: 'clover', n: '네잎 클로버',   em: '🍀', coin: 180, d: '급소 확률 +12%',          m: { crit: .12 } },
    { id: 'spring', n: '기력의 샘',     em: '⛲', coin: 260, d: '매 턴 기력 +1',           m: { regen: 1 } },
    { id: 'fang',   n: '흡혈 송곳니',   em: '🧛', coin: 300, d: '준 피해의 12% 회복',      m: { drain: .12 } },
    { id: 'will',   n: '불굴의 목걸이', em: '📿', coin: 420, d: '배틀마다 한 번 체력 1로 버텨요', m: { will: 1 } }
  ];
  // 리그: team = [펫, 레벨, 별(0=아기 … 5=다 자람), 네온]
  const BT_LEAGUE = [
    { id: 't1', n: '새싹 소녀 나리',   em: '👧', say: '내 병아리는 아주 씩씩해!', coin: 40,  bucks: 600,   team: [['chick', 2, 1, 0]] },
    { id: 't2', n: '낚시꾼 덕배',     em: '🎣', say: '물에서는 내가 최고지.',     coin: 60,  bucks: 1100,  team: [['duck', 4, 2, 0], ['frog', 5, 2, 0]] },
    { id: 't3', n: '목장 아저씨',     em: '👨‍🌾', say: '우리 애들은 튼튼해!',      coin: 80,  bucks: 1800,  team: [['goat', 7, 3, 0], ['cow', 8, 3, 0]] },
    { id: 't4', n: '번개 소년 지오',   em: '🧢', say: '눈 깜빡하면 끝이야!',       coin: 100, bucks: 2800,  team: [['mouse', 9, 3, 0], ['zebra', 10, 3, 0], ['parrot', 11, 3, 0]] },
    { id: 't5', n: '정글 탐험가 보라', em: '🧗', say: '정글의 법칙을 보여 주지.',   coin: 130, bucks: 4200,  team: [['monkey', 13, 4, 0], ['croc', 14, 4, 0], ['tiger', 15, 4, 0]] },
    { id: 't6', n: '달밤의 마법사',   em: '🧙', say: '어둠 속에서 길을 잃을걸.',   coin: 160, bucks: 6500,  team: [['owl', 16, 4, 0], ['panther', 18, 5, 0], ['evilunicorn', 19, 4, 0]] },
    { id: 't7', n: '빛의 기사 하늘',   em: '🤺', say: '정정당당하게 겨루자!',       coin: 200, bucks: 10000, team: [['goose', 21, 5, 0], ['unicorn', 22, 5, 1], ['pegasus', 23, 5, 0]] },
    { id: 't8', n: '챔피언 별이',     em: '👑', say: '여기까지 온 걸 환영해.',     coin: 400, bucks: 30000, team: [['frostdragon', 26, 5, 1], ['glion', 27, 5, 1], ['dragon', 29, 5, 1]] }
  ];
  // 야생 펫이 나오는 곳 (중심 x, z, 반지름) · lv 범위
  const BT_WILD = [
    { n: '들판',     x: 40,   z: 28,   r: 16, lv: [1, 4],   pool: ['chick', 'mouse', 'bunny', 'dog', 'cat'] },
    { n: '농장 언덕', x: -90,  z: 100,  r: 18, lv: [4, 9],   pool: ['sheep', 'goat', 'duck', 'cow', 'pig'] },
    { n: '정글 숲',   x: -90,  z: -120, r: 20, lv: [8, 14],  pool: ['frog', 'monkey', 'sloth', 'croc', 'toucan'] },
    { n: '사바나',   x: 60,   z: -70,  r: 18, lv: [12, 20], pool: ['meerkat', 'hyena', 'zebra', 'rhino', 'cheetah'] },
    { n: '수정 벌판', x: 170,  z: -50,  r: 18, lv: [18, 28], pool: ['unicorn', 'panther', 'elephant', 'tiger', 'owl'] }
  ];
  // 친선 매치 등급
  const BT_TIERS = [
    { at: 0,    n: '나무',     em: '🪵', coin: 20 },
    { at: 1100, n: '청동',     em: '🥉', coin: 60 },
    { at: 1250, n: '은',       em: '🥈', coin: 110 },
    { at: 1450, n: '금',       em: '🥇', coin: 180 },
    { at: 1700, n: '다이아',   em: '💎', coin: 300 },
    { at: 2000, n: '전설',     em: '🌠', coin: 500 }
  ];
  // 탑 축복: 층을 넘을 때 3개 중 하나
  const BT_BLESS = [
    { id: 'rest',  n: '달콤한 휴식',   em: '🛌', d: '모든 펫 체력 35% 회복' },
    { id: 'revive', n: '다시 일어나',  em: '🕯️', d: '쓰러진 펫을 모두 체력 30%로 일으켜요' },
    { id: 'atk',   n: '용기의 불씨',   em: '⚔️', d: '이번 도전 동안 공격력 +10%' },
    { id: 'def',   n: '든든한 방패',   em: '🛡️', d: '이번 도전 동안 방어력 +12%' },
    { id: 'hp',    n: '생명의 열매',   em: '🍎', d: '이번 도전 동안 최대 체력 +10%' },
    { id: 'nrg',   n: '넘치는 기력',   em: '🔋', d: '배틀 시작 기력 +2' },
    { id: 'crit',  n: '매의 눈',       em: '🦅', d: '급소 확률 +8%' },
    { id: 'coin',  n: '반짝 주머니',   em: '👛', d: '지금까지 모은 탑 코인 +25%' }
  ];
  const BT_MISSIONS = [
    { k: 'win',    em: '⚔️', n: '배틀에서 이기기',        need: 4,  coin: 60 },
    { k: 'wild',   em: '🌾', n: '야생 펫과 겨뤄 이기기',    need: 3,  coin: 55 },
    { k: 'skill',  em: '✨', n: '속성 기술 쓰기',          need: 15, coin: 45 },
    { k: 'super',  em: '🎯', n: '상성 유리한 공격 맞히기',   need: 8,  coin: 60 },
    { k: 'floor',  em: '🗼', n: '배틀 탑 층 넘기',         need: 4,  coin: 70 },
    { k: 'ladder', em: '🏅', n: '친선 매치 이기기',        need: 2,  coin: 70 },
    { k: 'item',   em: '🧃', n: '배틀 도구 쓰기',          need: 3,  coin: 40 }
  ];
  const BT = { ELEM: BT_ELEM, KIND: BT_KIND, SKILLS: BT_SKILLS, STATUS: BT_STATUS, ITEMS: BT_ITEMS, CHARMS: BT_CHARMS, LEAGUE: BT_LEAGUE, WILD: BT_WILD, TIERS: BT_TIERS, BLESS: BT_BLESS, MISSIONS: BT_MISSIONS };

  // ----- 📦 펫 택배: 상자마다 지켜야 할 것이 달라요 -----
  // melt: 초당 상태 감소, jump: 점프할 때 감소, run: 달릴 때 초당 감소, wet: 비 · 눈을 맞을 때 초당 감소
  const PARCELS = [
    { id: 'letter',  n: '편지 꾸러미',   em: '✉️', rank: 0, base: 120, time: 1.5,  wet: .9, tip: '비를 맞으면 글씨가 번져요' },
    { id: 'toybox',  n: '장난감 상자',   em: '🧸', rank: 0, base: 140, time: 1.45, jump: 4, tip: '점프하면 살짝 흔들려요' },
    { id: 'bread',   n: '갓 구운 빵',    em: '🥖', rank: 0, base: 160, time: 1.2,  melt: .45, wet: .8, tip: '식기 전에 배달해요' },
    { id: 'flower',  n: '꽃다발',       em: '💐', rank: 1, base: 200, time: 1.35, jump: 5, run: .7, tip: '꽃잎이 떨어지지 않게 살살' },
    { id: 'ice',     n: '아이스크림',    em: '🍨', rank: 1, base: 240, time: 1.15, melt: 1.3, tip: '녹기 전에! 서둘러요' },
    { id: 'cake',    n: '3단 케이크',    em: '🎂', rank: 2, base: 340, time: 1.5,  jump: 16, run: 1.1, tip: '점프 금지! 걸어갈수록 안전해요' },
    { id: 'tour',    n: '돌림 우편',     em: '📬', rank: 2, base: 200, time: 1.4,  stops: 3, wet: .5, tip: '세 곳을 차례로 들러요' },
    { id: 'crystal', n: '수정 구슬',     em: '🔮', rank: 3, base: 460, time: 1.6,  jump: 25, tip: '두 번 크게 흔들리면 금이 가요' },
    { id: 'medicine', n: '급한 약',      em: '💊', rank: 3, base: 520, time: .9,   tip: '시간이 아주 빠듯해요. 펫을 타요!' },
    { id: 'royalbox', n: '왕실 소포',    em: '👑', rank: 4, base: 700, time: 1.2,  jump: 12, run: .5, wet: .6, melt: .2, tip: '모든 것을 조심해야 하는 귀한 소포' }
  ];
  const DLV_RANKS = [
    { n: '새내기 배달원', em: '🔰', need: 0,   rw: null },
    { n: '동네 배달원',   em: '🚲', need: 8,   rw: { b: 1500, inv: { food: 5, water: 5 } } },
    { n: '빠른 배달원',   em: '🛵', need: 24,  rw: { b: 4000, inv: { grow: 1 } } },
    { n: '믿음직 배달원', em: '🚚', need: 55,  rw: { b: 9000, inv: { grow: 2 } } },
    { n: '특급 배달원',   em: '✈️', need: 110, rw: { b: 20000, inv: { age: 1 } } },
    { n: '전설의 우체부', em: '🏆', need: 220, rw: { b: 60000, inv: { neonp: 1 } } }
  ];
  const DLV_UPG = [
    { id: 'cold',  n: '보온 · 보냉 가방', em: '🧊', max: 3, price: [1200, 4000, 11000], d: '녹거나 식는 속도 -22%' },
    { id: 'pad',   n: '푹신한 상자',      em: '🧽', max: 3, price: [1500, 5000, 13000], d: '점프 · 달리기 흔들림 -22%' },
    { id: 'cover', n: '방수 덮개',        em: '☂️', max: 2, price: [900, 3500],         d: '비 · 눈 피해 -45%' },
    { id: 'watch', n: '배달 시계',        em: '⌚', max: 3, price: [2000, 6000, 15000], d: '제한 시간 +8%' },
    { id: 'card',  n: '단골 명함',        em: '💌', max: 3, price: [2500, 8000, 20000], d: '배달비 +8%' }
  ];
  // 단골손님: 2 · 5 · 9번 배달하면 이야기가 이어지고 선물을 줘요
  const CUSTOMERS = [
    { id: 'baker',  n: '빵집 보리',    em: '🧑‍🍳', at: 'shop',    story: ['새벽마다 빵을 굽는데, 네 펫이 냄새를 맡고 따라와서 웃었단다.', '어릴 때 키운 강아지도 빵 가장자리를 좋아했어. 네 펫 덕에 생각났지.', '오늘부터 이 발바닥 모양 빵을 가게 대표로 정했어!'], gift: [{ inv: { food: 8 } }, { b: 2500 }, { b: 6000, inv: { grow: 2 } }] },
    { id: 'teacher', n: '선생님 솔',   em: '🧑‍🏫', at: 'school',  story: ['아이들이 창밖의 배달 펫을 구경하느라 수업이 멈췄지 뭐야.', '발표가 무섭던 아이가 펫 이야기를 하며 처음 손을 들었단다.', '우리 반이 너를 명예 배달 선생님으로 뽑았어. 자, 상장이야!'], gift: [{ x: 60 }, { b: 2500, x: 80 }, { x: 250, inv: { grow: 2 } }] },
    { id: 'camper', n: '캠퍼 노을',    em: '🏕️', at: 'camp',    story: ['모닥불 앞에서 편지를 읽는 게 내 하루의 끝이야.', '사실 멀리 사는 동생의 편지였어. 화해하자는 내용이더라.', '동생이 놀러 왔어! 둘이서 고마움의 선물을 준비했어.'], gift: [{ inv: { water: 8 } }, { b: 3000 }, { b: 7000, inv: { toy: 1 } }] },
    { id: 'captain', n: '선장 파도',   em: '🧑‍✈️', at: 'beach',   story: ['바다 건너 소식은 늘 늦게 오는데, 너는 참 빠르구나.', '낡은 보물 지도를 찾았는데 글씨가 지워졌어. 허허.', '지도의 보물은 친구였더라. 이 금화는 네 몫이다!'], gift: [{ b: 1200 }, { b: 4000 }, { b: 12000 }] },
    { id: 'wizard', n: '마법사 별님',  em: '🧙', at: 'neon',    story: ['수정은 흔들리면 예언이 뒤섞인단다. 조심조심.', '구슬에 네 모습이 보였어. 펫과 함께 아주 멀리 가더구나.', '반짝이는 물약을 완성했어. 첫 병은 너에게!'], gift: [{ inv: { grow: 1 } }, { inv: { grow: 2 } }, { inv: { age: 1 } }] },
    { id: 'keeper', n: '농장지기 들꽃', em: '🧑‍🌾', at: 'farm',   story: ['비가 오는 날 배달은 힘들지? 우비 입고 다녀.', '올해 첫 수확이야. 펫이랑 나눠 먹으렴.', '마을 잔치를 열었어. 주인공은 매일 달려 준 너야!'], gift: [{ inv: { food: 10 } }, { inv: { food: 15, water: 15 } }, { b: 9000, inv: { grow: 2 } }] },
    { id: 'angler', n: '낚시꾼 잔물결', em: '🎣', at: 'pond',    story: ['쉿, 물고기가 도망가. 상자는 거기 내려놔.', '삼십 년째 기다리는 커다란 녀석이 있지.', '드디어 만났어! 인사만 하고 놓아줬단다. 속이 시원해.'], gift: [{ b: 1000 }, { b: 3500 }, { b: 10000 }] },
    { id: 'runner', n: '코치 번개',    em: '🏃', at: 'race',    story: ['그 속도라면 레이스에 나가도 되겠는데?', '넘어진 선수를 일으키고 온 꼴찌가 내게는 일등이었어.', '네 이름을 트랙 명예의 벽에 새겼다!'], gift: [{ x: 70 }, { b: 3000, x: 100 }, { b: 8000, x: 200 }] },
    { id: 'kid',    n: '꼬마 단비',    em: '🧒', at: 'park',    story: ['나도 크면 펫이랑 배달할래!', '오늘 처음으로 혼자 그네를 탔어. 봤어?', '그림을 그렸어. 너랑 펫이랑 나야. 가져!'], gift: [{ x: 40 }, { x: 90 }, { b: 5000, x: 200 }] },
    { id: 'granny', n: '할머니 온유',  em: '👵', at: 'home',    story: ['아이고, 먼 길 왔네. 물 한 잔 마시고 가.', '펫 등을 쓰다듬으니 옛날 생각이 나는구나.', '평생 모은 단추 상자란다. 안에 용돈도 넣었어.'], gift: [{ inv: { water: 10 } }, { b: 2000 }, { b: 11000 }] }
  ];

  // ----- 🛋️ 마당 꾸미기 -----
  // parts: [모양(b 상자 · s 공 · c 원기둥 · k 뿔), 색, 너비, 높이, 깊이, x, y, z, 움직임(spin · bob · swing)]
  const FURN = [
    { id: 'bench',    n: '나무 벤치',     em: '🪑', price: 500,   comfort: 6,  tag: 'cozy',   act: '앉아서 쉬기', parts: [['b', '#a16207', 3, .25, 1, 0, .8, 0], ['b', '#a16207', 3, .9, .2, 0, 1.45, -.45], ['b', '#4b5563', .2, .8, .8, -1.3, .4, 0], ['b', '#4b5563', .2, .8, .8, 1.3, .4, 0]] },
    { id: 'cushion',  n: '구름 방석',     em: '☁️', price: 700,   comfort: 8,  tag: 'cozy',   act: '낮잠 자기', parts: [['s', '#e0f2fe', 2.4, .7, 2, 0, .35, 0], ['s', '#ffffff', 1.1, .6, 1.1, -.7, .6, .2], ['s', '#ffffff', 1, .55, 1, .7, .6, -.2]] },
    { id: 'lamp',     n: '따뜻한 등불',   em: '🏮', price: 600,   comfort: 5,  tag: 'cozy',   act: '불빛 구경', parts: [['c', '#374151', .2, 2.6, .2, 0, 1.3, 0], ['s', '#fde047', .8, .9, .8, 0, 2.9, 0, 'bob'], ['k', '#b91c1c', 1.1, .4, 1.1, 0, 3.55, 0]] },
    { id: 'kotatsu',  n: '담요 난로상',   em: '🔥', price: 2600,  comfort: 16, tag: 'cozy',   act: '몸 녹이기', parts: [['b', '#dc2626', 2.8, .55, 2.8, 0, .3, 0], ['b', '#fbbf24', 2.1, .2, 2.1, 0, .72, 0], ['s', '#f97316', .5, .5, .5, 0, 1.05, 0, 'bob']] },
    { id: 'tree',     n: '작은 사과나무', em: '🌳', price: 900,   comfort: 9,  tag: 'nature', act: '사과 줍기', parts: [['c', '#78350f', .5, 2, .5, 0, 1, 0], ['s', '#22c55e', 2.6, 2.2, 2.6, 0, 2.8, 0], ['s', '#ef4444', .35, .35, .35, .9, 2.4, .9], ['s', '#ef4444', .35, .35, .35, -1, 3, .6]] },
    { id: 'flowerbed', n: '꽃밭',         em: '🌷', price: 450,   comfort: 6,  tag: 'nature', act: '꽃 냄새 맡기', parts: [['b', '#854d0e', 2.8, .3, 1.6, 0, .15, 0], ['s', '#f472b6', .5, .5, .5, -1, .65, .2], ['s', '#facc15', .5, .5, .5, -.2, .75, -.3], ['s', '#a78bfa', .5, .5, .5, .6, .65, .25], ['s', '#fb7185', .45, .45, .45, 1.1, .6, -.2]] },
    { id: 'pondlet',  n: '미니 연못',     em: '🪷', price: 1800,  comfort: 13, tag: 'nature', act: '물장구치기', parts: [['c', '#9ca3af', 3.2, .3, 3.2, 0, .15, 0], ['c', '#38bdf8', 2.8, .1, 2.8, 0, .35, 0], ['c', '#16a34a', .7, .08, .7, -.6, .45, .3, 'bob'], ['s', '#f9a8d4', .35, .3, .35, -.6, .62, .3, 'bob']] },
    { id: 'rocks',    n: '돌탑 정원',     em: '🪨', price: 800,   comfort: 7,  tag: 'nature', act: '돌 쌓기', parts: [['s', '#6b7280', 1.6, .7, 1.4, 0, .35, 0], ['s', '#9ca3af', 1.1, .55, 1, .05, .95, 0], ['s', '#d1d5db', .65, .45, .65, -.05, 1.42, 0], ['k', '#16a34a', .5, .9, .5, 1.2, .45, .5]] },
    { id: 'balloons', n: '풍선 아치',     em: '🎈', price: 750,   comfort: 6,  tag: 'party',  act: '풍선 놀이', parts: [['s', '#ef4444', .9, 1.1, .9, -1.4, 2.2, 0, 'bob'], ['s', '#facc15', .9, 1.1, .9, -.7, 3.1, 0, 'bob'], ['s', '#22c55e', .9, 1.1, .9, .2, 3.4, 0, 'bob'], ['s', '#3b82f6', .9, 1.1, .9, 1.1, 2.9, 0, 'bob'], ['s', '#a855f7', .9, 1.1, .9, 1.6, 2, 0, 'bob']] },
    { id: 'caketable', n: '케이크 탁자',  em: '🍰', price: 1300,  comfort: 10, tag: 'party',  act: '파티 열기', parts: [['c', '#f8fafc', 2.2, .15, 2.2, 0, 1.1, 0], ['c', '#9ca3af', .3, 1.1, .3, 0, .55, 0], ['c', '#fbcfe8', 1.2, .45, 1.2, 0, 1.4, 0], ['c', '#fef3c7', .7, .4, .7, 0, 1.82, 0], ['s', '#dc2626', .25, .25, .25, 0, 2.15, 0]] },
    { id: 'drum',     n: '꼬마 드럼',     em: '🥁', price: 1100,  comfort: 8,  tag: 'party',  act: '둥둥 연주', parts: [['c', '#dc2626', 1.5, .9, 1.5, 0, .55, 0], ['c', '#f8fafc', 1.55, .1, 1.55, 0, 1.05, 0], ['c', '#2563eb', .9, .6, .9, 1.2, .4, .5], ['c', '#facc15', 1, .06, 1, -1.1, 1.5, 0, 'swing']] },
    { id: 'carousel', n: '꼬마 회전목마', em: '🎠', price: 7000,  comfort: 28, tag: 'party',  act: '빙글빙글 타기', parts: [['c', '#f472b6', 3.2, .3, 3.2, 0, .15, 0], ['c', '#fde047', .3, 2.6, .3, 0, 1.6, 0], ['k', '#a855f7', 3.4, 1.1, 3.4, 0, 3.4, 0, 'spin'], ['b', '#f8fafc', .5, .6, .9, 1.1, 1.1, 0], ['b', '#bae6fd', .5, .6, .9, -1.1, 1.1, 0]] },
    { id: 'rocket',   n: '장난감 로켓',   em: '🚀', price: 3200,  comfort: 17, tag: 'space',  act: '우주 여행 놀이', parts: [['c', '#f8fafc', 1.2, 2.6, 1.2, 0, 1.9, 0], ['k', '#ef4444', 1.2, 1.1, 1.2, 0, 3.75, 0], ['b', '#ef4444', .15, 1, .8, 0, .8, .8], ['b', '#ef4444', .8, 1, .15, .8, .8, 0], ['s', '#38bdf8', .6, .6, .3, 0, 2.4, .55]] },
    { id: 'planet',   n: '고리 행성 조형', em: '🪐', price: 4200, comfort: 19, tag: 'space',  act: '행성 돌리기', parts: [['c', '#4b5563', .2, 1.6, .2, 0, .8, 0], ['s', '#fb923c', 1.6, 1.6, 1.6, 0, 2.4, 0, 'spin'], ['c', '#fde68a', 2.8, .08, 2.8, 0, 2.4, 0, 'swing'], ['s', '#e5e7eb', .4, .4, .4, 1.5, 3.2, 0, 'bob']] },
    { id: 'ufo',      n: 'UFO 침대',      em: '🛸', price: 9000,  comfort: 32, tag: 'space',  act: '둥실 잠자기', parts: [['c', '#9ca3af', 3, .45, 3, 0, 1.1, 0, 'bob'], ['s', '#67e8f9', 1.6, 1.1, 1.6, 0, 1.4, 0, 'bob'], ['s', '#fde047', .3, .3, .3, 1.3, 1.1, 0, 'bob'], ['s', '#f472b6', .3, .3, .3, -1.3, 1.1, 0, 'bob'], ['k', '#a5f3fc', 1.4, .8, 1.4, 0, .4, 0]] },
    { id: 'telescope', n: '별 망원경',    em: '🔭', price: 2400,  comfort: 12, tag: 'space',  act: '별 보기', parts: [['c', '#374151', .15, 1.5, .15, -.3, .75, 0], ['c', '#374151', .15, 1.5, .15, .3, .75, .3], ['b', '#1d4ed8', .45, .45, 1.8, 0, 1.65, 0, 'swing'], ['s', '#fde047', .4, .4, .4, 0, 3, -.8, 'bob']] },
    { id: 'slide',    n: '미끄럼틀',      em: '🛝', price: 2100,  comfort: 12, tag: 'play',   act: '미끄럼 타기', parts: [['b', '#3b82f6', 1.2, 2, 1.2, -1.1, 1, 0], ['b', '#facc15', 2.4, .18, 1, .5, 1.25, 0], ['b', '#ef4444', 1.3, .2, 1.3, -1.1, 2.1, 0], ['b', '#f8fafc', .15, .7, 1.2, -1.7, 2.55, 0]] },
    { id: 'ball',     n: '왕 공',         em: '⚽', price: 350,   comfort: 4,  tag: 'play',   act: '공 굴리기', parts: [['s', '#f8fafc', 1.4, 1.4, 1.4, 0, .7, 0, 'spin'], ['b', '#111827', .45, .45, .1, 0, .7, .68]] },
    { id: 'swing',    n: '그네',          em: '🌲', price: 1600,  comfort: 11, tag: 'play',   act: '그네 타기', parts: [['b', '#92400e', .2, 3, .2, -1.3, 1.5, 0], ['b', '#92400e', .2, 3, .2, 1.3, 1.5, 0], ['b', '#92400e', 2.8, .2, .2, 0, 3.05, 0], ['b', '#ef4444', 1.1, .15, .6, 0, 1, 0, 'swing']] },
    { id: 'house',    n: '펫 전용 집',    em: '🏡', price: 5200,  comfort: 24, tag: 'cozy',   act: '집에 들어가기', parts: [['b', '#fde68a', 2.4, 1.7, 2.2, 0, .85, 0], ['k', '#b91c1c', 3.3, 1.4, 3.3, 0, 2.4, 0], ['b', '#78350f', .9, 1.1, .1, 0, .55, 1.12], ['s', '#fef08a', .4, .4, .2, 0, 1.5, 1.12]] },
    { id: 'statue',   n: '황금 발바닥상', em: '🐾', price: 15000, comfort: 40, tag: 'nature', act: '소원 빌기', parts: [['b', '#6b7280', 2, .8, 2, 0, .4, 0], ['s', '#facc15', 1.2, 1, .6, 0, 1.4, 0, 'spin'], ['s', '#facc15', .45, .5, .4, -.7, 2.1, 0], ['s', '#facc15', .45, .5, .4, 0, 2.35, 0], ['s', '#facc15', .45, .5, .4, .7, 2.1, 0]] }
  ];
  const YARD_SETS = [
    { tag: 'cozy',   n: '포근한 쉼터', em: '🧸', need: 3, bonus: 500, d: '휴식 선물 벅스 +500' },
    { tag: 'nature', n: '초록 정원',   em: '🌿', need: 3, bonus: 500, d: '휴식 선물에 먹이 · 물 +3' },
    { tag: 'party',  n: '매일 파티',   em: '🎉', need: 3, bonus: 600, d: '가구 놀이 친밀도 +50%' },
    { tag: 'space',  n: '우주 기지',   em: '🌌', need: 3, bonus: 800, d: '휴식 선물 경험치 +60' },
    { tag: 'play',   n: '놀이 천국',   em: '🤸', need: 3, bonus: 500, d: '가구 놀이 펫 경험치 +50%' }
  ];
  const YARD_GUESTS = [
    { id: 'g_cat',   pet: 'cat',      n: '길고양이 나비',   want: 'cozy',   need: 2, line: '따뜻한 자리가 있으면 한숨 자고 갈게.' },
    { id: 'g_bunny', pet: 'bunny',    n: '토끼 콩이',       want: 'nature', need: 2, line: '풀 냄새 나는 곳을 찾고 있어!' },
    { id: 'g_dog',   pet: 'dog',      n: '강아지 초코',     want: 'play',   need: 2, line: '같이 놀 거 있어? 있어? 있어?' },
    { id: 'g_parrot', pet: 'parrot',  n: '앵무새 라라',     want: 'party',  need: 2, line: '파티! 파티! 음악은 어디 있지?' },
    { id: 'g_owl',   pet: 'owl',      n: '부엉이 박사',     want: 'space',  need: 1, line: '밤하늘을 연구할 도구가 필요하네.' },
    { id: 'g_sheep', pet: 'sheep',    n: '양 몽실',         want: 'cozy',   need: 3, line: '폭신폭신이 세 개는 있어야 잠이 와.' },
    { id: 'g_frog',  pet: 'frog',     n: '개구리 퐁당',     want: 'nature', need: 3, line: '초록이 가득해야 노래가 나오지, 개굴.' },
    { id: 'g_monkey', pet: 'monkey',  n: '원숭이 재롱',     want: 'play',   need: 3, line: '매달리고 구르고! 놀거리 세 개!' },
    { id: 'g_lion',  pet: 'lion',     n: '사자 왕자',       want: 'party',  need: 3, line: '왕자의 생일 잔치를 열어 주겠나?' },
    { id: 'g_dragon', pet: 'dragon',  n: '아기 용 불씨',    want: 'space',  need: 3, line: '별까지 날아가는 꿈을 꾸고 싶어.' }
  ];

  // ----- 🎀 펫 콘테스트 -----
  // 심사 항목은 펫의 생김새(귀 · 꼬리 · 날개 · 몸집 · 등급)와 액세서리를 봐요
  const SHOW_THEMES = [
    { id: 'cute',   n: '귀염둥이',   em: '🥰', acc: ['bow', 'party'],      traits: [['small', '아담한 몸집', 10], ['softEar', '둥글거나 긴 귀', 9], ['shortLeg', '짧은 다리', 7]] },
    { id: 'cool',   n: '멋쟁이',     em: '😎', acc: ['glasses', 'tophat'], traits: [['longLeg', '긴 다리', 9], ['pattern', '멋진 무늬', 10], ['big', '당당한 몸집', 7]] },
    { id: 'magic',  n: '신비로움',   em: '🔮', acc: ['halo', 'crown'],     traits: [['wings', '날개', 11], ['horn', '뿔', 9], ['rare', '희귀한 혈통', 8]] },
    { id: 'fluff',  n: '복슬복슬',   em: '🧶', acc: ['bow', 'halo'],       traits: [['fluffy', '풍성한 털', 12], ['mane', '갈기', 9], ['softEar', '둥글거나 긴 귀', 6]] },
    { id: 'royal',  n: '왕실 품격',  em: '🏰', acc: ['crown', 'tophat'],   traits: [['rare', '희귀한 혈통', 12], ['mane', '갈기', 8], ['big', '당당한 몸집', 7]] },
    { id: 'sky',    n: '하늘 친구',  em: '🪽', acc: ['halo', 'glasses'],   traits: [['bird', '새의 모습', 11], ['wings', '날개', 9], ['small', '가벼운 몸집', 6]] }
  ];
  const SHOW_RANKS = [
    { n: '동네 대회', em: '🥉', calls: 4, window: 2.6, rival: 44, fee: 100,  prize: [900, 450, 200] },
    { n: '마을 대회', em: '🥈', calls: 5, window: 2.2, rival: 58, fee: 300,  prize: [2200, 1000, 450] },
    { n: '섬 대회',   em: '🥇', calls: 6, window: 1.8, rival: 71, fee: 800,  prize: [5200, 2400, 1000] },
    { n: '별빛 대회', em: '🌟', calls: 8, window: 1.5, rival: 82, fee: 2000, prize: [12000, 5500, 2400] }
  ];
  const SHOW_RIVALS = [
    { n: '보람이네', pet: 'fox' }, { n: '마루네', pet: 'deer' }, { n: '하늘이네', pet: 'parrot' }, { n: '다온이네', pet: 'unicorn' },
    { n: '이든이네', pet: 'tiger' }, { n: '새봄이네', pet: 'bunny' }, { n: '나래네', pet: 'owl' }, { n: '바다네', pet: 'hippo' }
  ];
  const SHOW_CALLS = [
    { k: 'sit', n: '앉아!', em: '🪑' }, { k: 'jump', n: '점프!', em: '⤴️' }, { k: 'spin', n: '돌아!', em: '🌀' }, { k: 'pose', n: '포즈!', em: '📸' }
  ];
  const SHOW_JUDGES = [
    { n: '심사위원 곰 아저씨', em: '🐻', hi: '이렇게 사랑받는 펫은 오랜만이구나!', mid: '호흡이 점점 맞아 가는걸.', lo: '함께 연습하면 금방 늘 거야.' },
    { n: '심사위원 여우 디자이너', em: '🦊', hi: '주제를 완벽하게 살렸어요!', mid: '장식을 하나 더 고민해 볼까요?', lo: '주제에 어울리는 모습을 찾아봐요.' },
    { n: '심사위원 거북 선생', em: '🐢', hi: '정확하고 침착한 묘기였단다.', mid: '신호를 조금만 더 잘 보렴.', lo: '천천히, 하나씩 해 보자꾸나.' }
  ];
  const TOWN = { PARCELS, DLV_RANKS, DLV_UPG, CUSTOMERS, FURN, YARD_SETS, YARD_GUESTS, SHOW_THEMES, SHOW_RANKS, SHOW_RIVALS, SHOW_CALLS, SHOW_JUDGES };

  window.PRD = { RAR, AGES, NEON_AGES, AGE_XP, PETS, EGGS, NEEDS, PLACES, SHOP, ACC, RBSHOP, TITLES, FISH, FISH_WEIGHT, RODS, CROPS, PLOT_PRICES, RECIPES, BUFFS, WEATHER, COURSES, BT, TOWN };
})();
