/* 펫 타기 월드 — 게임 데이터 (펫 · 알 · 할 일 · 상점 · 장소) */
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
    beach:    { n: '해변',         em: '🏖️', x: 0,    z: -205, r: 30 }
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

  window.PRD = { RAR, AGES, NEON_AGES, AGE_XP, PETS, EGGS, NEEDS, PLACES, SHOP, ACC, RBSHOP, TITLES };
})();
