/* =====================================================================
   동물에게 먹이 던지기 — 게임 데이터
   지역 17곳 · 동물 136종 · 먹이 51종 · 철봉 46종 · 알 · 로벅스 상품
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 등급 ---------- */
  // 동물 순위(1~8)에 따른 등급과 수입 배수
  const RANKS = [
    null,
    { n: '일반',     c: '#9ca3af', m: 1 },
    { n: '일반',     c: '#9ca3af', m: 2 },
    { n: '고급',     c: '#22c55e', m: 3.5 },
    { n: '고급',     c: '#22c55e', m: 5.5 },
    { n: '희귀',     c: '#3b82f6', m: 8 },
    { n: '영웅',     c: '#a855f7', m: 12 },
    { n: '전설',     c: '#f59e0b', m: 18 },
    { n: '신화',     c: '#ef4444', m: 28 }
  ];
  // 먹이 등급
  const FRAR = [
    { n: '일반', c: '#9ca3af' },
    { n: '고급', c: '#22c55e' },
    { n: '희귀', c: '#3b82f6' },
    { n: '영웅', c: '#a855f7' },
    { n: '전설', c: '#f59e0b' },
    { n: '신화', c: '#ef4444' },
    { n: '신성', c: '#fde047' },
    { n: '우주', c: '#e879f9' }
  ];

  /* ---------- 크기 · 변이 ---------- */
  const SIZES = [
    { n: '작은',   m: .8,  s: .75, w: 20 },
    { n: '',       m: 1,   s: 1,   w: 60 },
    { n: '큰',     m: 1.5, s: 1.3, w: 14 },
    { n: '거대한', m: 3,   s: 1.7, w: 5 },
    { n: '초거대', m: 10,  s: 2.4, w: 1 }
  ];
  const MUTS = [
    { id: '',        n: '',      m: 1,  w: 900, c: null },
    { id: 'gold',    n: '황금',  m: 3,  w: 60,  c: '#facc15' },
    { id: 'diamond', n: '다이아', m: 5,  w: 25,  c: '#67e8f9' },
    { id: 'neon',    n: '네온',  m: 8,  w: 10,  c: '#f0abfc' },
    { id: 'rainbow', n: '무지개', m: 20, w: 3,   c: 'rainbow' },
    { id: 'cosmic',  n: '우주',  m: 50, w: .5,  c: '#818cf8' }
  ];

  /* ---------- 지역 ---------- */
  // start: 지역이 시작하는 거리(스터드), lv: 완벽하게 던졌을 때 필요한 레벨(참고용)
  const AREAS = [
    { n: '숲',          em: '🌲', start: 0,    ground: '#4d7c3a', ground2: '#3f6b2f', sky: '#9fd4f5', fog: '#b9e2f7', deco: 'forest' },
    { n: '사바나',       em: '🦁', start: 173,  ground: '#c9a85a', ground2: '#b89547', sky: '#ffd59a', fog: '#f9dfae', deco: 'savanna' },
    { n: '사막',        em: '🏜️', start: 341,  ground: '#e9c77b', ground2: '#ddb565', sky: '#ffe2a8', fog: '#fbe8c0', deco: 'desert' },
    { n: '정글',        em: '🌴', start: 509,  ground: '#2f7d32', ground2: '#256b28', sky: '#8fd19e', fog: '#a7dcb2', deco: 'jungle' },
    { n: '바다',        em: '🌊', start: 677,  ground: '#f3dc9b', ground2: '#2a9fd6', sky: '#7cc7ff', fog: '#a8dcff', deco: 'ocean' },
    { n: '산',          em: '⛰️', start: 845,  ground: '#7d8b6a', ground2: '#6b7559', sky: '#b8d4ea', fog: '#cfe0ee', deco: 'mountain' },
    { n: '타이가',       em: '🌲', start: 1000, ground: '#5b7a5a', ground2: '#e8eef2', sky: '#c4d7e4', fog: '#d6e3ec', deco: 'taiga' },
    { n: '겨울 왕국',    em: '❄️', start: 1300, ground: '#eef6fb', ground2: '#d4e7f3', sky: '#d6ebfa', fog: '#eaf4fb', deco: 'winter' },
    { n: '선사시대 숲',   em: '🦖', start: 1500, ground: '#3f6b2a', ground2: '#5a7d2f', sky: '#f5c98a', fog: '#e8c79a', deco: 'prehistoric' },
    { n: '깊은 바다',     em: '🐋', start: 1800, ground: '#123a63', ground2: '#0b2a4a', sky: '#1d4e7a', fog: '#1d4e7a', deco: 'deep' },
    { n: '지옥',        em: '🔥', start: 2000, ground: '#4a1210', ground2: '#ff4d1a', sky: '#5a1a12', fog: '#7a2a18', deco: 'hell' },
    { n: '고대 유적',     em: '🏛️', start: 2400, ground: '#b9a77a', ground2: '#9c8c62', sky: '#e8d9b0', fog: '#eee2c2', deco: 'ruins' },
    { n: '신화의 낙원',   em: '🦄', start: 2800, ground: '#a7f3d0', ground2: '#f9a8d4', sky: '#fbcfe8', fog: '#fde3f1', deco: 'paradise' },
    { n: '그림자 영역',   em: '🌑', start: 3200, ground: '#1f1b2e', ground2: '#3b2a5a', sky: '#17132a', fog: '#241c3a', deco: 'shadow' },
    { n: '수확의 들판',   em: '🎃', start: 4100, ground: '#8a6a2a', ground2: '#d97706', sky: '#f59e5b', fog: '#f7b98a', deco: 'harvest' },
    { n: '유령 항구',     em: '🏴‍☠️', start: 5200, ground: '#3a4a52', ground2: '#5eead4', sky: '#2c3e48', fog: '#3a5560', deco: 'phantom' },
    { n: '핵 폐기장',     em: '☢️', start: 6200, ground: '#3f4a1c', ground2: '#a3e635', sky: '#5b6b2a', fog: '#6b7a34', deco: 'nuclear' }
  ];
  const LANE_END = 7400;

  /* ---------- 동물 (지역마다 8종, 순위 1~8) ---------- */
  // 모양: quad(네 발) bird fish octo serpent biped insect blob crab hop dino
  const A = (n, em, t, o) => Object.assign({ n, em, t, c: '#ffffff', c2: '#dddddd' }, o || {});
  const ANIMALS = [
    [ // 0 숲
      A('개구리', '🐸', 'quad', { c: '#22c55e', c2: '#bbf7d0', ears: 'none', tail: 'none', legs: 'short', s: .55 }),
      A('토끼', '🐰', 'quad', { c: '#f5f5f4', c2: '#fbcfe8', ears: 'long', tail: 'fluffy', legs: 'short', s: .6 }),
      A('다람쥐', '🐿️', 'quad', { c: '#b45309', c2: '#fde68a', ears: 'pointy', tail: 'fluffy', legs: 'short', s: .5 }),
      A('고슴도치', '🦔', 'quad', { c: '#78716c', c2: '#e7e5e4', ears: 'round', tail: 'none', legs: 'short', spikes: 1, s: .55 }),
      A('너구리', '🦝', 'quad', { c: '#6b7280', c2: '#111827', ears: 'round', tail: 'fluffy', pat: 'stripes', pc: '#1f2937', s: .75 }),
      A('여우', '🦊', 'quad', { c: '#ea580c', c2: '#fff7ed', ears: 'pointy', tail: 'fluffy', s: .8 }),
      A('사슴', '🦌', 'quad', { c: '#a16207', c2: '#fef3c7', ears: 'pointy', tail: 'short', horn: 'antler', legs: 'long', pat: 'spots', pc: '#fef3c7', s: 1 }),
      A('조랑말', '🐴', 'quad', { c: '#d6a36b', c2: '#7c2d12', ears: 'pointy', tail: 'fluffy', mane: 1, legs: 'long', s: 1.05 })
    ],
    [ // 1 사바나
      A('미어캣', '🦦', 'hop', { c: '#d6b98c', c2: '#78350f', s: .55 }),
      A('하이에나', '🐕', 'quad', { c: '#a8a29e', c2: '#44403c', ears: 'round', pat: 'spots', pc: '#44403c', s: .85 }),
      A('얼룩말', '🦓', 'quad', { c: '#f8fafc', c2: '#111827', ears: 'pointy', pat: 'stripes', pc: '#111827', mane: 1, legs: 'long', s: 1.05 }),
      A('타조', '🐦', 'bird', { c: '#1f2937', c2: '#f5f5f4', longLegs: 1, s: 1.3 }),
      A('하마', '🦛', 'quad', { c: '#a78bfa', c2: '#f9a8d4', ears: 'round', tail: 'short', legs: 'short', snout: 1, s: 1.4 }),
      A('기린', '🦒', 'quad', { c: '#facc15', c2: '#92400e', ears: 'pointy', neck: 1, legs: 'long', pat: 'spots', pc: '#92400e', horn: 'twin', hc: '#92400e', s: 1.3 }),
      A('코뿔소', '🦏', 'quad', { c: '#6b7280', c2: '#d1d5db', ears: 'pointy', tail: 'short', horn: 'nose', s: 1.4 }),
      A('사자', '🦁', 'quad', { c: '#f59e0b', c2: '#92400e', ears: 'round', mane: 2, s: 1.2 })
    ],
    [ // 2 사막
      A('도마뱀', '🦎', 'quad', { c: '#a3e635', c2: '#65a30d', ears: 'none', tail: 'long', legs: 'short', s: .5 }),
      A('전갈', '🦂', 'insect', { c: '#92400e', c2: '#451a03', sting: 1, s: .6 }),
      A('방울뱀', '🐍', 'serpent', { c: '#d6b98c', c2: '#78350f', s: .8 }),
      A('사막여우', '🦊', 'quad', { c: '#fde68a', c2: '#fff7ed', ears: 'big', tail: 'fluffy', s: .6 }),
      A('독수리', '🦅', 'bird', { c: '#44403c', c2: '#f5f5f4', crest: 1, s: 1 }),
      A('낙타', '🐫', 'quad', { c: '#d6a36b', c2: '#a16207', ears: 'round', hump: 2, neck: 1, legs: 'long', s: 1.4 }),
      A('아르마딜로', '🛡️', 'quad', { c: '#a8a29e', c2: '#78716c', ears: 'pointy', shell: 1, legs: 'short', s: .7 }),
      A('캥거루', '🦘', 'hop', { c: '#c2410c', c2: '#fed7aa', s: 1.3 })
    ],
    [ // 3 정글
      A('앵무새', '🦜', 'bird', { c: '#ef4444', c2: '#3b82f6', crest: 1, s: .7 }),
      A('나무늘보', '🦥', 'quad', { c: '#a8a29e', c2: '#57534e', ears: 'none', tail: 'none', legs: 'short', s: .8 }),
      A('원숭이', '🐒', 'biped', { c: '#92400e', c2: '#fde68a', tail: 1, s: .8 }),
      A('투칸', '🐦', 'bird', { c: '#111827', c2: '#f97316', bigBeak: 1, s: .75 }),
      A('악어', '🐊', 'quad', { c: '#15803d', c2: '#bbf7d0', ears: 'none', tail: 'long', legs: 'short', snout: 2, spikes: 1, s: 1.3 }),
      A('표범', '🐆', 'quad', { c: '#fbbf24', c2: '#fff7ed', ears: 'round', tail: 'long', pat: 'spots', pc: '#1f2937', legs: 'long', s: 1.1 }),
      A('호랑이', '🐯', 'quad', { c: '#f97316', c2: '#fff7ed', ears: 'round', tail: 'long', pat: 'stripes', pc: '#111827', s: 1.25 }),
      A('고릴라', '🦍', 'biped', { c: '#1f2937', c2: '#6b7280', big: 1, s: 1.5 })
    ],
    [ // 4 바다
      A('게', '🦀', 'crab', { c: '#ef4444', c2: '#fecaca', s: .6 }),
      A('바다거북', '🐢', 'quad', { c: '#16a34a', c2: '#a16207', shell: 2, legs: 'short', ears: 'none', tail: 'short', s: .9 }),
      A('펭귄', '🐧', 'bird', { c: '#111827', c2: '#f8fafc', penguin: 1, s: .8 }),
      A('해파리', '🪼', 'octo', { c: '#f0abfc', c2: '#e9d5ff', jelly: 1, glow: 1, s: .8 }),
      A('돌고래', '🐬', 'fish', { c: '#60a5fa', c2: '#e0f2fe', fin: 1, s: 1.3 }),
      A('문어', '🐙', 'octo', { c: '#f97316', c2: '#fed7aa', s: 1 }),
      A('상어', '🦈', 'fish', { c: '#64748b', c2: '#f1f5f9', fin: 1, teeth: 1, s: 1.6 }),
      A('물개', '🦭', 'fish', { c: '#78716c', c2: '#d6d3d1', seal: 1, s: 1.3 })
    ],
    [ // 5 산
      A('산양', '🐐', 'quad', { c: '#f5f5f4', c2: '#78716c', ears: 'floppy', horn: 'twin', hc: '#57534e', tail: 'short', s: .9 }),
      A('마멋', '🐹', 'hop', { c: '#a16207', c2: '#fde68a', s: .55 }),
      A('검독수리', '🦅', 'bird', { c: '#78350f', c2: '#fde68a', crest: 1, s: 1.1 }),
      A('눈표범', '🐆', 'quad', { c: '#e5e7eb', c2: '#f8fafc', ears: 'round', tail: 'long', pat: 'spots', pc: '#4b5563', s: 1.1 }),
      A('야크', '🐂', 'quad', { c: '#3f2a14', c2: '#d6d3d1', ears: 'round', horn: 'twin', hc: '#e5e7eb', fluffy: 1, s: 1.4 }),
      A('불곰', '🐻', 'quad', { c: '#5b3a1e', c2: '#3f2814', ears: 'round', tail: 'short', s: 1.5 }),
      A('히포그리프', '🦅', 'quad', { c: '#a16207', c2: '#f5f5f4', ears: 'none', tail: 'fluffy', wings: 'feather', beak: 1, legs: 'long', s: 1.4 }),
      A('그리핀', '🦁', 'quad', { c: '#facc15', c2: '#f8fafc', ears: 'pointy', tail: 'thin', wings: 'feather', beak: 1, legs: 'long', glow: 1, s: 1.5 })
    ],
    [ // 6 타이가
      A('비버', '🦫', 'quad', { c: '#78350f', c2: '#451a03', ears: 'round', tail: 'paddle', legs: 'short', s: .7 }),
      A('족제비', '🦡', 'quad', { c: '#f5f5f4', c2: '#1f2937', ears: 'round', tail: 'long', legs: 'short', s: .55 }),
      A('회색 늑대', '🐺', 'quad', { c: '#6b7280', c2: '#d1d5db', ears: 'pointy', tail: 'fluffy', s: 1 }),
      A('스라소니', '🐈', 'quad', { c: '#d6b98c', c2: '#f5f5f4', ears: 'pointy', tail: 'short', pat: 'spots', pc: '#78350f', s: .95 }),
      A('순록', '🦌', 'quad', { c: '#a8a29e', c2: '#f5f5f4', ears: 'pointy', horn: 'antler', legs: 'long', s: 1.2 }),
      A('엘크', '🫎', 'quad', { c: '#78350f', c2: '#d6b98c', ears: 'pointy', horn: 'antler', legs: 'long', s: 1.4 }),
      A('큰곰', '🐻', 'quad', { c: '#3f2814', c2: '#78350f', ears: 'round', tail: 'short', s: 1.7 }),
      A('펜리르', '🐺', 'quad', { c: '#1e293b', c2: '#60a5fa', ears: 'pointy', tail: 'fluffy', glow: 1, eyes: '#60a5fa', s: 1.8 })
    ],
    [ // 7 겨울 왕국
      A('북극여우', '🦊', 'quad', { c: '#f8fafc', c2: '#e0f2fe', ears: 'pointy', tail: 'fluffy', s: .7 }),
      A('눈토끼', '🐇', 'quad', { c: '#ffffff', c2: '#e0f2fe', ears: 'long', tail: 'fluffy', legs: 'short', s: .6 }),
      A('황제펭귄', '🐧', 'bird', { c: '#1e293b', c2: '#fef3c7', penguin: 1, s: 1 }),
      A('바다코끼리', '🦭', 'fish', { c: '#a16207', c2: '#f5f5f4', seal: 1, tusk: 1, s: 1.4 }),
      A('북극곰', '🐻‍❄️', 'quad', { c: '#f8fafc', c2: '#e2e8f0', ears: 'round', tail: 'short', s: 1.7 }),
      A('매머드', '🦣', 'quad', { c: '#78350f', c2: '#f5f5f4', ears: 'floppy', trunk: 1, tusk: 1, fluffy: 1, legs: 'long', s: 2 }),
      A('설인', '❄️', 'biped', { c: '#f8fafc', c2: '#93c5fd', big: 1, fluffy: 1, s: 1.8 }),
      A('검치호', '🐅', 'quad', { c: '#d6a36b', c2: '#f5f5f4', ears: 'round', tail: 'short', tusk: 2, pat: 'stripes', pc: '#78350f', s: 1.5 })
    ],
    [ // 8 선사시대 숲
      A('원시 잠자리', '🪰', 'insect', { c: '#22d3ee', c2: '#0e7490', wingsI: 1, s: .6 }),
      A('도도새', '🐦', 'bird', { c: '#9ca3af', c2: '#fde68a', bigBeak: 1, s: .85 }),
      A('프테라노돈', '🦅', 'bird', { c: '#a16207', c2: '#fed7aa', crest: 1, ptero: 1, s: 1.4 }),
      A('안킬로사우루스', '🦕', 'dino', { kind: 'ankylo', c: '#78716c', c2: '#57534e', s: 1.4 }),
      A('스테고사우루스', '🦕', 'dino', { kind: 'stego', c: '#65a30d', c2: '#f97316', s: 1.6 }),
      A('트리케라톱스', '🦕', 'dino', { kind: 'trike', c: '#0d9488', c2: '#fde68a', s: 1.7 }),
      A('브라키오사우루스', '🦕', 'dino', { kind: 'brachio', c: '#84cc16', c2: '#d9f99d', s: 2.2 }),
      A('벨로시랩터', '🦖', 'dino', { kind: 'raptor', c: '#a16207', c2: '#f97316', s: 1.1 })
    ],
    [ // 9 깊은 바다
      A('해마', '🐉', 'fish', { c: '#f59e0b', c2: '#fde68a', seahorse: 1, s: .6 }),
      A('가오리', '🐟', 'fish', { c: '#475569', c2: '#cbd5e1', ray: 1, s: 1.2 }),
      A('아귀', '🐡', 'fish', { c: '#1e293b', c2: '#fde047', angler: 1, glow: 1, s: .9 }),
      A('대왕오징어', '🦑', 'octo', { c: '#dc2626', c2: '#fecaca', squid: 1, s: 1.4 }),
      A('향유고래', '🐋', 'fish', { c: '#475569', c2: '#94a3b8', whale: 1, s: 2.2 }),
      A('메갈로돈', '🦈', 'fish', { c: '#334155', c2: '#e2e8f0', fin: 1, teeth: 1, s: 2.4 }),
      A('크라켄', '🐙', 'octo', { c: '#7f1d1d', c2: '#fca5a5', s: 2, glow: 1 }),
      A('플레시오사우루스', '🦕', 'dino', { kind: 'plesio', c: '#0f766e', c2: '#99f6e4', s: 2 })
    ],
    [ // 10 지옥
      A('임프', '😈', 'biped', { c: '#dc2626', c2: '#111827', horns: 1, tail: 1, wings: 'bat', s: .6 }),
      A('용암 도마뱀', '🦎', 'quad', { c: '#ea580c', c2: '#fde047', ears: 'none', tail: 'long', legs: 'short', glow: 1, s: .7 }),
      A('불꽃 정령', '🔥', 'blob', { c: '#f97316', c2: '#fde047', glow: 1, flame: 1, s: .9 }),
      A('지옥견', '🐕', 'quad', { c: '#111827', c2: '#ef4444', ears: 'pointy', tail: 'thin', glow: 1, eyes: '#ef4444', fire: 1, s: 1.1 }),
      A('해골말', '🐴', 'quad', { c: '#e7e5e4', c2: '#1f2937', ears: 'pointy', mane: 1, legs: 'long', fire: 1, s: 1.3 }),
      A('발록', '👹', 'biped', { c: '#7f1d1d', c2: '#f97316', horns: 1, wings: 'bat', big: 1, glow: 1, s: 1.8 }),
      A('데몬 드래곤', '🐉', 'quad', { c: '#450a0a', c2: '#f97316', ears: 'none', tail: 'long', horn: 'twin', wings: 'bat', spikes: 1, s: 1.9 }),
      A('케르베로스', '🐶', 'quad', { c: '#1c1917', c2: '#ef4444', ears: 'pointy', tail: 'thin', heads: 3, fire: 1, eyes: '#ef4444', s: 1.8 })
    ],
    [ // 11 고대 유적
      A('스카라베', '🪲', 'insect', { c: '#0e7490', c2: '#facc15', s: .6 }),
      A('미라 고양이', '🐈', 'quad', { c: '#e7e5e4', c2: '#a8a29e', ears: 'pointy', tail: 'long', pat: 'stripes', pc: '#d6d3d1', s: .8 }),
      A('자칼', '🐕', 'quad', { c: '#1f2937', c2: '#facc15', ears: 'big', tail: 'thin', s: .95 }),
      A('돌 골렘', '🗿', 'biped', { c: '#78716c', c2: '#a8a29e', big: 1, rocky: 1, s: 1.7 }),
      A('스핑크스', '🦁', 'quad', { c: '#d6b98c', c2: '#1d4ed8', ears: 'none', mane: 2, crown: 1, s: 1.6 }),
      A('바실리스크', '🐍', 'serpent', { c: '#15803d', c2: '#facc15', crown: 1, s: 1.6 }),
      A('키메라', '🐐', 'quad', { c: '#b45309', c2: '#16a34a', ears: 'round', mane: 2, horn: 'twin', wings: 'bat', tail: 'long', s: 1.7 }),
      A('히드라', '🐉', 'serpent', { c: '#065f46', c2: '#6ee7b7', heads: 5, s: 2 })
    ],
    [ // 12 신화의 낙원
      A('요정 나비', '🦋', 'insect', { c: '#f0abfc', c2: '#a5f3fc', wingsI: 2, glow: 1, s: .6 }),
      A('유니콘', '🦄', 'quad', { c: '#f8fafc', c2: '#f0abfc', ears: 'pointy', tail: 'fluffy', horn: 'one', hc: '#facc15', mane: 1, legs: 'long', s: 1.2 }),
      A('페가수스', '🪽', 'quad', { c: '#f8fafc', c2: '#93c5fd', ears: 'pointy', tail: 'fluffy', mane: 1, wings: 'feather', legs: 'long', s: 1.3 }),
      A('구미호', '🦊', 'quad', { c: '#fef3c7', c2: '#f472b6', ears: 'pointy', tail: 'nine', glow: 1, s: 1.1 }),
      A('기린(麒麟)', '🐲', 'quad', { c: '#facc15', c2: '#22c55e', ears: 'pointy', horn: 'one', hc: '#ef4444', mane: 1, legs: 'long', spikes: 1, s: 1.4 }),
      A('천사 사자', '😇', 'quad', { c: '#fef9c3', c2: '#ffffff', ears: 'round', mane: 2, wings: 'feather', halo: 1, s: 1.5 }),
      A('황금 용', '🐉', 'quad', { c: '#facc15', c2: '#fef08a', ears: 'none', tail: 'long', horn: 'twin', wings: 'bat', spikes: 1, glow: 1, s: 1.9 }),
      A('피닉스', '🔥', 'bird', { c: '#ef4444', c2: '#fde047', crest: 1, glow: 1, fire: 1, s: 1.6 })
    ],
    [ // 13 그림자 영역
      A('그림자 박쥐', '🦇', 'bird', { c: '#1e1b4b', c2: '#7c3aed', bat: 1, s: .7 }),
      A('유령 고양이', '👻', 'quad', { c: '#c7d2fe', c2: '#818cf8', ears: 'pointy', tail: 'long', ghost: 1, s: .8 }),
      A('그림자 늑대', '🐺', 'quad', { c: '#111827', c2: '#a855f7', ears: 'pointy', tail: 'fluffy', eyes: '#c084fc', glow: 1, s: 1.1 }),
      A('망령', '👻', 'blob', { c: '#e0e7ff', c2: '#6366f1', ghost: 1, s: 1 }),
      A('공허의 뱀', '🐍', 'serpent', { c: '#2e1065', c2: '#c084fc', glow: 1, s: 1.6 }),
      A('악몽 까마귀', '🐦‍⬛', 'bird', { c: '#0a0a0a', c2: '#ef4444', crest: 1, eyes: '#ef4444', s: 1.2 }),
      A('그림자 용', '🐉', 'quad', { c: '#0f0a1e', c2: '#a855f7', ears: 'none', tail: 'long', horn: 'twin', wings: 'bat', spikes: 1, glow: 1, s: 1.9 }),
      A('나이트메어', '🐴', 'quad', { c: '#0a0a0a', c2: '#7c3aed', ears: 'pointy', mane: 1, legs: 'long', fire: 1, eyes: '#c084fc', glow: 1, s: 1.6 })
    ],
    [ // 14 수확의 들판
      A('까마귀', '🐦‍⬛', 'bird', { c: '#111827', c2: '#facc15', s: .7 }),
      A('호박 고양이', '🎃', 'quad', { c: '#f97316', c2: '#111827', ears: 'pointy', tail: 'long', pumpkin: 1, s: .8 }),
      A('칠면조', '🦃', 'bird', { c: '#78350f', c2: '#ef4444', crest: 1, fan: 1, s: 1 }),
      A('허수아비', '🧑‍🌾', 'biped', { c: '#a16207', c2: '#facc15', hat: 1, s: 1.3 }),
      A('마녀 고양이', '🐈‍⬛', 'quad', { c: '#111827', c2: '#a855f7', ears: 'pointy', tail: 'long', hat: 1, eyes: '#a3e635', s: .9 }),
      A('잭오랜턴 늑대', '🐺', 'quad', { c: '#3f2a14', c2: '#f97316', ears: 'pointy', tail: 'fluffy', pumpkin: 1, glow: 1, s: 1.3 }),
      A('해골 황소', '🐂', 'quad', { c: '#e7e5e4', c2: '#78350f', ears: 'round', horn: 'twin', hc: '#e7e5e4', fire: 1, s: 1.6 }),
      A('헤드리스 호스맨', '🎃', 'quad', { c: '#111827', c2: '#f97316', ears: 'pointy', mane: 1, legs: 'long', rider: 1, glow: 1, s: 1.7 })
    ],
    [ // 15 유령 항구
      A('유령 게', '🦀', 'crab', { c: '#5eead4', c2: '#ccfbf1', ghost: 1, s: .7 }),
      A('해골 앵무새', '🦜', 'bird', { c: '#e7e5e4', c2: '#14b8a6', crest: 1, s: .7 }),
      A('유령 해마', '🐉', 'fish', { c: '#99f6e4', c2: '#14b8a6', seahorse: 1, ghost: 1, s: .8 }),
      A('저주받은 문어', '🐙', 'octo', { c: '#134e4a', c2: '#5eead4', glow: 1, s: 1.3 }),
      A('유령 상어', '🦈', 'fish', { c: '#5eead4', c2: '#ccfbf1', fin: 1, teeth: 1, ghost: 1, s: 1.8 }),
      A('망령 고래', '🐋', 'fish', { c: '#2dd4bf', c2: '#ccfbf1', whale: 1, ghost: 1, s: 2.3 }),
      A('유령 선장', '👻', 'biped', { c: '#0f766e', c2: '#5eead4', hat: 2, ghost: 1, s: 1.4 }),
      A('유령 해적왕', '🏴‍☠️', 'biped', { c: '#134e4a', c2: '#facc15', hat: 2, ghost: 1, big: 1, glow: 1, s: 1.9 })
    ],
    [ // 16 핵 폐기장
      A('돌연변이 쥐', '🐀', 'quad', { c: '#84cc16', c2: '#f9a8d4', ears: 'round', tail: 'long', legs: 'short', glow: 1, s: .6 }),
      A('방사능 바퀴벌레', '🪳', 'insect', { c: '#65a30d', c2: '#a3e635', glow: 1, s: .7 }),
      A('두 머리 개', '🐕', 'quad', { c: '#a3a3a3', c2: '#84cc16', ears: 'floppy', tail: 'thin', heads: 2, s: 1 }),
      A('녹색 슬라임', '🟢', 'blob', { c: '#84cc16', c2: '#d9f99d', glow: 1, slime: 1, s: 1 }),
      A('방사능 거미', '🕷️', 'insect', { c: '#3f6212', c2: '#a3e635', legs8: 1, glow: 1, s: 1.2 }),
      A('돌연변이 곰', '🐻', 'quad', { c: '#4d7c0f', c2: '#bef264', ears: 'round', tail: 'short', glow: 1, eyes: '#bef264', s: 1.8 }),
      A('핵 도마뱀왕', '🦖', 'dino', { kind: 'trex', c: '#365314', c2: '#a3e635', spikes: 1, glow: 1, s: 2.2 }),
      A('폐기물 수확자', '☢️', 'biped', { c: '#1c1917', c2: '#a3e635', big: 1, glow: 1, horns: 1, s: 2.1 })
    ]
  ];

  /* ---------- 먹이 ---------- */
  // 지역마다 3종 (t=0 → 순위 2, t=1 → 순위 5, t=2 → 순위 8 근처 동물을 끌어요)
  const FOODNAMES = [
    [['당근', '🥕'], ['사과', '🍎'], ['바나나', '🍌']],
    [['토스트', '🍞'], ['오렌지', '🍊'], ['배', '🍐']],
    [['치즈', '🧀'], ['빵 한 덩이', '🥖'], ['선인장 열매', '🌵']],
    [['수박', '🍉'], ['망고', '🥭'], ['코코넛', '🥥']],
    [['크루아상', '🥐'], ['초밥', '🍣'], ['새우튀김', '🍤']],
    [['초콜릿', '🍫'], ['버섯', '🍄'], ['꿀단지', '🍯']],
    [['베이컨', '🥓'], ['햄버거', '🍔'], ['정강이 고기', '🍖']],
    [['연어 필레', '🐟'], ['스테이크', '🥩'], ['얼음 과자', '🍧']],
    [['로열 스테이크', '🍖'], ['공룡 알', '🥚'], ['고대 고사리', '🌿']],
    [['오징어 링', '🦑'], ['진주 조개', '🦪'], ['심해 젤리', '🪼']],
    [['용암 스테이크', '🌶️'], ['불꽃 고추', '🔥'], ['지옥 핫도그', '🌭']],
    [['황금 사과', '🍏'], ['파라오 대추', '🌴'], ['고대 꿀', '🍯']],
    [['별 젤리', '⭐'], ['무지개 케이크', '🍰'], ['구름 솜사탕', '🍭']],
    [['그림자 쿠키', '🍪'], ['악몽 사탕', '🍬'], ['공허 푸딩', '🍮']],
    [['황금 옥수수', '🌽'], ['호박 파이', '🥧'], ['캐러멜 사과', '🍎']],
    [['유령 차우더', '🍲'], ['팬텀 랍스터', '🦞'], ['저주 럼 케이크', '🎂']],
    [['우라늄 쿠키', '🟢'], ['돌연변이 바나나', '🍌'], ['우라늄 케이크', '🎂']]
  ];
  const FOODS = [];
  FOODNAMES.forEach((list, a) => list.forEach(([n, em], t) => {
    const U = Math.pow(45, a);
    let price = U * [150, 800, 4000][t];
    if (a === 0) price = [0, 30, 150][t];
    FOODS.push({ id: a * 3 + t, n, em, a, t, price, rar: Math.min(7, Math.floor((a * 3 + t) / 6.5)) });
  }));

  /* ---------- 철봉 (훈련) ---------- */
  const BARNAMES = ['나무', '강철', '금', '청록', '보라', '루비', '호박', '크롬', '흑요석', '아쿠아 네온', '핑크 네온', '라임 네온', '태양', '서리',
    '번개', '용암', '에메랄드', '사파이어', '자수정', '토파즈', '오팔', '진주', '산호', '심해', '화산', '지옥불', '사막 모래', '파라오', '무지개', '구름', '천사',
    '별빛', '은하', '성운', '그림자', '공허', '악몽', '호박 등불', '수확', '유령', '해적', '저주', '방사능', '돌연변이', '플루토늄', '원자로 코어'];
  const BARS = BARNAMES.map((n, i) => ({ id: i, n: n + ' 철봉', xp: Math.pow(2, i), price: i === 0 ? 1 : Math.round(30 * Math.pow(6.2, i)) }));
  const BARCOL = ['#a16207', '#9ca3af', '#facc15', '#22d3ee', '#a855f7', '#ef4444', '#f59e0b', '#e5e7eb', '#1f2937', '#5eead4', '#f472b6', '#a3e635', '#fb923c', '#bae6fd'];

  /* ---------- 알 ---------- */
  // 돈으로 사는 지역 알: 그 지역 동물이 무작위로 나와요
  const EGGS = AREAS.map((ar, a) => ({ id: 'e' + a, a, n: ar.n + ' 알', em: '🥚', price: Math.pow(45, a) * (a === 0 ? 400 : 2500) }));
  const RBEGGS = [
    { id: 'lucky', n: '🍀 행운의 알', t: '가장 좋은 동물의 1~9배 가치인 동물 (1%로 호박 괴물)', rb: 80 },
    { id: 'rainbow', n: '🌈 무지개 알', t: '가까운 지역 동물이 무지개(×20) 초거대 크기로!', rb: 99 }
  ];

  /* ---------- 로벅스 상점 ---------- */
  const RBSHOP = [
    { id: 'x2cash',  g: '♾️ 영구 패스', n: '💰 수입 2배', t: '모든 동물이 버는 돈이 2배', rb: 99, k: 'perk' },
    { id: 'x2train', g: '♾️ 영구 패스', n: '💪 훈련 2배', t: '철봉 경험치 2배', rb: 149, k: 'perk' },
    { id: 'auto',    g: '♾️ 영구 패스', n: '🤖 자동 던지기', t: '버튼 하나로 계속 완벽하게 던져요', rb: 199, k: 'perk' },
    { id: 'slots',   g: '♾️ 영구 패스', n: '🏡 기지 칸 +10', t: '동물을 10마리 더 둘 수 있어요', rb: 120, k: 'perk' },
    { id: 'offline', g: '♾️ 영구 패스', n: '🌙 오프라인 수입 24시간', t: '꺼져 있어도 24시간까지 돈을 벌어요 (기본 6시간)', rb: 99, k: 'perk' },
    { id: 'luck2',   g: '🍀 행운', n: '🍀 행운 2배 (30분)', t: '좋은 동물·크기·변이가 더 잘 나와요', rb: 19, k: 'luck', v: 2 },
    { id: 'luck8',   g: '🍀 행운', n: '🍀 행운 8배 (30분)', t: '훨씬 잘 나와요!', rb: 79, k: 'luck', v: 8 },
    { id: 'luck16',  g: '🍀 행운', n: '🍀 행운 16배 (30분)', t: '최고의 행운', rb: 159, k: 'luck', v: 16 },
    { id: 'lucky',   g: '🥚 알', n: '🍀 행운의 알', t: '가장 좋은 동물의 1~9배 가치', rb: 80, k: 'egg' },
    { id: 'rainbow', g: '🥚 알', n: '🌈 무지개 알', t: '무지개(×20) 초거대 동물', rb: 99, k: 'egg' },
    { id: 'cash10',  g: '💵 돈', n: '💵 10분치 수입', t: '지금 수입의 10분어치를 바로 받아요', rb: 25, k: 'cash', v: 600 },
    { id: 'cash60',  g: '💵 돈', n: '💵 1시간치 수입', t: '지금 수입의 1시간어치를 바로 받아요', rb: 120, k: 'cash', v: 3600 },
    { id: 'lv10',    g: '💪 레벨', n: '💪 레벨 +10', t: '바로 10레벨 올라요 (10×5스터드 더 멀리)', rb: 60, k: 'lv', v: 10 },
    { id: 'lv50',    g: '💪 레벨', n: '💪 레벨 +50', t: '바로 50레벨!', rb: 250, k: 'lv', v: 50 }
  ];

  /* ---------- 퀘스트 · 업적 ---------- */
  const QUESTS = [
    { k: 'throw',   n: '먹이 던지기',        em: '🥕', goal: [15, 30, 60] },
    { k: 'catch',   n: '동물 잡기',          em: '🐾', goal: [10, 25, 50] },
    { k: 'perfect', n: '완벽한 던지기',       em: '🎯', goal: [5, 12, 25] },
    { k: 'rare',    n: '희귀 이상 동물 잡기',  em: '💎', goal: [2, 5, 10] },
    { k: 'reps',    n: '철봉 운동 횟수',      em: '💪', goal: [200, 500, 1200] },
    { k: 'sell',    n: '동물 팔기',          em: '💵', goal: [3, 8, 15] },
    { k: 'bonus',   n: '보너스 운동 누르기',   em: '⭐', goal: [5, 15, 30] }
  ];
  const ACHS = [
    { id: 'c10',   n: '첫 걸음',      d: '동물 10마리 잡기',       k: 'caught', v: 10 },
    { id: 'c100',  n: '동물 친구',    d: '동물 100마리 잡기',      k: 'caught', v: 100 },
    { id: 'c1000', n: '동물 박사',    d: '동물 1000마리 잡기',     k: 'caught', v: 1000 },
    { id: 'a1',    n: '사바나 도착',   d: '사바나까지 던지기',       k: 'area', v: 1 },
    { id: 'a4',    n: '바다 도착',     d: '바다까지 던지기',         k: 'area', v: 4 },
    { id: 'a8',    n: '공룡 시대',     d: '선사시대 숲까지 던지기',   k: 'area', v: 8 },
    { id: 'a12',   n: '신화 속으로',    d: '신화의 낙원까지 던지기',   k: 'area', v: 12 },
    { id: 'a16',   n: '세상 끝까지',    d: '핵 폐기장까지 던지기',     k: 'area', v: 16 },
    { id: 'l50',   n: '근육 꿈나무',    d: '레벨 50',                k: 'lvl', v: 50 },
    { id: 'l200',  n: '근육왕',        d: '레벨 200',               k: 'lvl', v: 200 },
    { id: 'l600',  n: '전설의 팔뚝',    d: '레벨 600',               k: 'lvl', v: 600 },
    { id: 'gig',   n: '초거대 발견',    d: '초거대 동물 잡기',         k: 'gig', v: 1 },
    { id: 'rain',  n: '무지개 발견',    d: '무지개 변이 동물 잡기',     k: 'rain', v: 1 },
    { id: 'myth',  n: '신화 사냥꾼',    d: '신화 등급 동물 10마리',     k: 'myth', v: 10 },
    { id: 'dex50', n: '도감 수집가',    d: '도감 50종',              k: 'dex', v: 50 },
    { id: 'dex136', n: '도감 완성',    d: '도감 136종 모두',          k: 'dex', v: 136 },
    { id: 'reb1',  n: '다시 태어남',    d: '환생 1번',               k: 'reb', v: 1 }
  ];

  /* ---------- 모험 수첩: 텃밭 · 부엌 ---------- */
  // sec: 자라는 시간(초), cost: 씨앗값(초당 수입의 몇 초치), min: 씨앗 최소 가격, need: 필요한 농사 횟수
  const CROPS = [
    { id: 'carrot', n: '당근',       em: '🥕', sec: 60,   cost: 5,   min: 20,    yield: 3, need: 0 },
    { id: 'wheat',  n: '밀',         em: '🌾', sec: 120,  cost: 8,   min: 60,    yield: 3, need: 3 },
    { id: 'berry',  n: '딸기',       em: '🍓', sec: 240,  cost: 15,  min: 200,   yield: 3, need: 8 },
    { id: 'corn',   n: '옥수수',     em: '🌽', sec: 420,  cost: 25,  min: 800,   yield: 3, need: 15 },
    { id: 'pepper', n: '불고추',     em: '🌶️', sec: 600,  cost: 40,  min: 3000,  yield: 2, need: 25 },
    { id: 'melon',  n: '수박',       em: '🍉', sec: 900,  cost: 60,  min: 12000, yield: 2, need: 40 },
    { id: 'star',   n: '별사탕 나무', em: '🌟', sec: 1800, cost: 120, min: 60000, yield: 2, need: 60 }
  ];
  // 동물을 잡으면 지역에 따라 얻는 재료 (지역 번호 → 재료)
  const WILDING = [
    { id: 'mush',    n: '버섯',      em: '🍄', areas: [0, 1, 3] },
    { id: 'shell',   n: '조개',      em: '🐚', areas: [4, 9, 15] },
    { id: 'ice',     n: '얼음 꽃',   em: '🧊', areas: [5, 6, 7] },
    { id: 'ember',   n: '불씨 열매', em: '🔥', areas: [2, 8, 10, 16] },
    { id: 'crystal', n: '신비 수정', em: '🔮', areas: [11, 12, 13, 14] }
  ];
  // buff: 효과(비율), throws: 몇 번 던질 동안, need: 재료
  const RECIPES = [
    { id: 'salad',   n: '아삭 당근 샐러드', em: '🥗', need: { carrot: 3 },                      throws: 8,  buff: { pow: .05 } },
    { id: 'soup',    n: '숲속 버섯 수프',   em: '🍲', need: { carrot: 2, mush: 2 },             throws: 10, buff: { luck: .2 } },
    { id: 'bread',   n: '든든한 통밀빵',    em: '🍞', need: { wheat: 4 },                       throws: 10, buff: { xp: .3 } },
    { id: 'jam',     n: '딸기 잼 토스트',   em: '🍓', need: { wheat: 2, berry: 3 },             throws: 12, buff: { cash: .15 } },
    { id: 'chowder', n: '바다 조개 스튜',   em: '🥣', need: { shell: 3, corn: 2 },              throws: 12, buff: { size: .6 } },
    { id: 'popcorn', n: '폭신 팝콘',        em: '🍿', need: { corn: 4 },                        throws: 15, buff: { pow: .07 } },
    { id: 'sorbet',  n: '얼음꽃 셔벗',      em: '🍧', need: { ice: 3, berry: 2 },               throws: 10, buff: { mut: .6 } },
    { id: 'curry',   n: '화끈 불고추 카레', em: '🍛', need: { pepper: 3, ember: 2 },            throws: 10, buff: { pow: .12 } },
    { id: 'punch',   n: '수박 화채',        em: '🍹', need: { melon: 2, ice: 2 },               throws: 15, buff: { luck: .35, xp: .2 } },
    { id: 'kebab',   n: '용암 꼬치구이',    em: '🍢', need: { ember: 4, pepper: 2, corn: 2 },   throws: 12, buff: { size: 1.2, pow: .05 } },
    { id: 'tart',    n: '수정 과일 타르트', em: '🥧', need: { crystal: 3, berry: 4, wheat: 3 }, throws: 12, buff: { mut: 1.2, luck: .2 } },
    { id: 'feast',   n: '별빛 만찬',        em: '🍱', need: { star: 2, crystal: 2, melon: 2 },  throws: 20, buff: { pow: .12, luck: .5, cash: .25 } }
  ];
  const BUFFN = { pow: '던지기 거리', luck: '행운', cash: '수입', xp: '운동 경험치', size: '큰 동물 확률', mut: '변이 확률' };

  /* ---------- 주문 게시판 ---------- */
  const CLIENTS = [
    { n: '동물원장',    em: '🧑‍💼' }, { n: '유치원 선생님', em: '👩‍🏫' }, { n: '수의사', em: '🧑‍⚕️' }, { n: '영화감독', em: '🎬' },
    { n: '박물관 관장', em: '🕵️' },   { n: '서커스 단장',   em: '🎪' },   { n: '요리사', em: '🧑‍🍳' },   { n: '우주 비행사', em: '🧑‍🚀' }
  ];
  const REPS = [
    { v: 0,   n: '새내기 배달부', buff: {} },
    { v: 5,   n: '믿음직한 배달부', buff: { sell: .1 } },
    { v: 15,  n: '동네 스타', buff: { sell: .2, cash: .03 } },
    { v: 35,  n: '도시의 영웅', buff: { sell: .3, cash: .06 } },
    { v: 70,  n: '나라의 보물', buff: { sell: .4, cash: .1, luck: .05 } },
    { v: 120, n: '전설의 조련사', buff: { sell: .6, cash: .15, luck: .1 } }
  ];

  /* ---------- 동물 경주 ---------- */
  // fast: 이 코스에서 빠른 몸 모양, slow: 느린 몸 모양
  const TRACKS = [
    { n: '풀밭 트랙',   em: '🌿', len: 100, hurdles: 3, col: '#4d7c0f', fast: ['quad', 'hop'],    slow: ['fish', 'blob'] },
    { n: '모래 해변',   em: '🏖️', len: 120, hurdles: 4, col: '#ca8a04', fast: ['crab', 'insect'], slow: ['biped', 'blob'] },
    { n: '개울 코스',   em: '💧', len: 130, hurdles: 4, col: '#0369a1', fast: ['fish', 'octo'],   slow: ['insect', 'quad'] },
    { n: '구름 다리',   em: '☁️', len: 150, hurdles: 5, col: '#7c3aed', fast: ['bird', 'hop'],    slow: ['serpent', 'crab'] },
    { n: '공룡 협곡',   em: '🌋', len: 180, hurdles: 6, col: '#9a3412', fast: ['dino', 'serpent'], slow: ['bird', 'octo'] }
  ];
  const LEAGUES = [
    { n: '동네 리그', rank: 2.0, pay: 60,  stars: 5 },
    { n: '마을 리그', rank: 3.5, pay: 90,  stars: 8 },
    { n: '도시 리그', rank: 5.0, pay: 130, stars: 12 },
    { n: '전국 리그', rank: 6.5, pay: 180, stars: 18 },
    { n: '세계 리그', rank: 8.0, pay: 260, stars: 30 }
  ];

  /* ---------- 배고픈 거인 ---------- */
  const GIANTS = [
    { n: '꿀꺽 개구리왕', a: 0,  r: 1, hp: 300 },
    { n: '우르르 하마대장', a: 1, r: 5, hp: 420 },
    { n: '모래폭풍 낙타', a: 2,  r: 6, hp: 520 },
    { n: '정글의 고릴라', a: 3,  r: 8, hp: 640 },
    { n: '심술 펭귄 황제', a: 4, r: 3, hp: 760 },
    { n: '잠꾸러기 산지기', a: 5, r: 8, hp: 880 },
    { n: '지옥의 대식가', a: 10, r: 8, hp: 1100 },
    { n: '낙원의 수호자', a: 12, r: 8, hp: 1400 }
  ];

  /* ---------- 유물 (보물 상자에서 나와요) ---------- */
  const RELICSETS = [
    { n: '숲의 유산',   buff: { xp: .15 },   items: [['🍂', '황금 낙엽'], ['🌰', '왕도토리'], ['🪵', '천년 나이테'], ['🪺', '새의 보금자리']] },
    { n: '바다의 기억', buff: { size: .4 },  items: [['⚓', '녹슨 닻'], ['🦪', '큰 진주'], ['🧭', '선장의 나침반'], ['🍾', '편지 담긴 병']] },
    { n: '사막의 비밀', buff: { sell: .25 }, items: [['🏺', '고대 항아리'], ['🪙', '파라오 금화'], ['📜', '모래 두루마리'], ['🐚', '화석 소라']] },
    { n: '겨울의 선물', buff: { luck: .12 }, items: [['❄️', '녹지 않는 눈'], ['🔔', '썰매 방울'], ['🧤', '거인의 장갑'], ['🕯️', '오로라 초']] },
    { n: '공룡의 흔적', buff: { pow: .05 },  items: [['🦴', '거대한 뼈'], ['🥚', '화석 알'], ['🦷', '티라노 이빨'], ['👣', '발자국 돌판']] },
    { n: '별의 조각',   buff: { cash: .15, mut: .3 }, items: [['☄️', '운석 파편'], ['🌙', '달의 돌'], ['🪐', '고리 조각'], ['💫', '소원의 별']] }
  ];

  /* ---------- 기지 꾸미기 ---------- */
  // shape: 3D 모양, cost: 첫 단계 가격(초당 수입의 몇 초치), buff: 1단계당 효과
  const DECOS = [
    { id: 'fountain', n: '분수대',       em: '⛲', shape: 'fountain', c: '#38bdf8', cost: 300,  min: 500,    buff: { cash: .02 } },
    { id: 'flower',   n: '꽃 정원',      em: '🌷', shape: 'flower',   c: '#f472b6', cost: 240,  min: 800,    buff: { luck: .02 } },
    { id: 'dumbbell', n: '황금 아령상',  em: '🏋️', shape: 'dumbbell', c: '#facc15', cost: 360,  min: 1500,   buff: { xp: .05 } },
    { id: 'windmill', n: '풍차',         em: '🎡', shape: 'windmill', c: '#f8fafc', cost: 600,  min: 6000,   buff: { pow: .008 } },
    { id: 'stall',    n: '간식 가게',    em: '🍭', shape: 'stall',    c: '#ef4444', cost: 420,  min: 4000,   buff: { sell: .05 } },
    { id: 'clock',    n: '밤샘 시계탑',  em: '🕰️', shape: 'tower',    c: '#a16207', cost: 720,  min: 20000,  buff: { offline: .5 } },
    { id: 'crystal',  n: '수정 기둥',    em: '💎', shape: 'crystal',  c: '#a78bfa', cost: 900,  min: 90000,  buff: { mut: .08 } },
    { id: 'statue',   n: '거대 동물상',  em: '🗿', shape: 'statue',   c: '#9ca3af', cost: 1200, min: 250000, buff: { size: .1 } }
  ];

  /* ---------- 지역 숙련 · 모험 업적 ---------- */
  const MASTERY = [10, 30, 75, 160, 300];
  const ADVACH = [
    { id: 'farm10',   n: '새싹 농부',     d: '작물 10번 수확',       k: 'harvest', v: 10,  stars: 10 },
    { id: 'farm100',  n: '대농장주',      d: '작물 100번 수확',      k: 'harvest', v: 100, stars: 60 },
    { id: 'cook5',    n: '꼬마 요리사',   d: '요리 5번',             k: 'cooked',  v: 5,   stars: 10 },
    { id: 'cook50',   n: '주방장',        d: '요리 50번',            k: 'cooked',  v: 50,  stars: 50 },
    { id: 'book',     n: '요리책 완성',   d: '모든 요리 만들어 보기', k: 'recipes', v: 12,  stars: 80 },
    { id: 'order5',   n: '첫 배달',       d: '주문 5건 완료',        k: 'orders',  v: 5,   stars: 15 },
    { id: 'order50',  n: '배달의 달인',   d: '주문 50건 완료',       k: 'orders',  v: 50,  stars: 70 },
    { id: 'race1',    n: '첫 우승',       d: '경주에서 1등',         k: 'wins',    v: 1,   stars: 10 },
    { id: 'race25',   n: '경주 챔피언',   d: '경주에서 25번 1등',    k: 'wins',    v: 25,  stars: 60 },
    { id: 'league',   n: '세계 정상',     d: '세계 리그 우승',       k: 'league',  v: 5,   stars: 100 },
    { id: 'giant1',   n: '거인의 식사',   d: '거인 1마리 배불리기',  k: 'giants',  v: 1,   stars: 20 },
    { id: 'giantAll', n: '거인의 친구',   d: '모든 거인 만나 먹이기', k: 'kinds',   v: 8,   stars: 120 },
    { id: 'chest10',  n: '보물 사냥꾼',   d: '보물 상자 10개',       k: 'chests',  v: 10,  stars: 20 },
    { id: 'relic12',  n: '수집가',        d: '유물 12종',            k: 'relics',  v: 12,  stars: 50 },
    { id: 'relic24',  n: '대박물관',      d: '유물 24종',            k: 'relics',  v: 24,  stars: 150 },
    { id: 'deco10',   n: '정원 디자이너', d: '꾸미기 총 10단계',     k: 'deco',    v: 10,  stars: 30 },
    { id: 'master15', n: '지역 전문가',   d: '지역 숙련 총 15단계',  k: 'mastery', v: 15,  stars: 50 },
    { id: 'trial',    n: '명사수',        d: '던지기 시험 400점',    k: 'trial',   v: 400, stars: 40 }
  ];
  const ADV = { CROPS, WILDING, RECIPES, BUFFN, CLIENTS, REPS, TRACKS, LEAGUES, GIANTS, RELICSETS, DECOS, MASTERY, ADVACH };

  /* ---------- 야생 원정: 하늘 비행 · 배틀 · 습격 · 길드 ---------- */
  // push: 닿으면 비거리가 바뀌는 비율 (가운데 직선에는 놓이지 않아요)
  const SKYOBJ = [
    { id: 'feather', em: '🪶', n: '황금 깃털',   w: 34, r: 2.2, push: 0,     d: '날개를 강화하는 재료' },
    { id: 'coin',    em: '🪙', n: '하늘 동전',   w: 24, r: 2.2, push: 0,     d: '수입에 비례하는 돈' },
    { id: 'ring',    em: '⭕', n: '무지개 고리', w: 20, r: 2.8, push: 0,     d: '연속으로 지나면 콤보 보상' },
    { id: 'star',    em: '🌟', n: '별똥별',      w: 6,  r: 2,   push: 0,     d: '별 패스 별을 줘요' },
    { id: 'balloon', em: '🎈', n: '풍선',        w: 8,  r: 2.4, push: .035,  d: '비거리 +3.5%' },
    { id: 'jet',     em: '🌀', n: '상승 기류',   w: 5,  r: 2.6, push: .06,   d: '비거리 +6%' },
    { id: 'cloud',   em: '⛈️', n: '먹구름',      w: 8,  r: 3,   push: -.045, d: '비거리 -4.5% · 콤보 끊김', bad: 1 },
    { id: 'crow',    em: '🐦‍⬛', n: '심술 까마귀', w: 6,  r: 2.4, push: -.03,  d: '비거리 -3% · 깃털을 뺏겨요', bad: 1 },
    { id: 'parcel',  em: '🎁', n: '배달 꾸러미', w: 4,  r: 2.2, push: 0,     d: '요리 재료가 들어 있어요' }
  ];
  const WINGS = [
    { id: 'steer',  em: '🪽', n: '조종 날개', max: 6, base: 8,  d: l => '좌우 속도 ' + (12 + l * 2.5) },
    { id: 'magnet', em: '🧲', n: '먹이 자석', max: 5, base: 10, d: l => '줍는 범위 +' + (l * .6).toFixed(1) },
    { id: 'dash',   em: '🚀', n: '꼬마 로켓', max: 4, base: 15, d: l => '던질 때마다 부스트 ' + l + '번' },
    { id: 'shield', em: '🫧', n: '비눗방울',  max: 3, base: 20, d: l => '방해물 ' + l + '번 막기' },
    { id: 'lucky',  em: '🍀', n: '행운 바람', max: 5, base: 12, d: l => '하늘 물건 +' + l * 2 + '개' }
  ];

  // strong: 이 몸 모양에게 1.5배 피해를 줘요
  const BODIES = {
    quad:    { n: '네 발',  em: '🐾', spd: 12, hp: 1,    atk: 1,    strong: ['biped', 'hop'] },
    bird:    { n: '새',     em: '🪶', spd: 16, hp: .85,  atk: 1.05, strong: ['insect', 'serpent'] },
    fish:    { n: '물고기', em: '🐟', spd: 13, hp: .95,  atk: 1,    strong: ['dino', 'crab'] },
    octo:    { n: '문어',   em: '🐙', spd: 9,  hp: 1.1,  atk: .95,  strong: ['fish', 'quad'] },
    serpent: { n: '뱀',     em: '🐍', spd: 11, hp: .95,  atk: 1.1,  strong: ['hop', 'quad'] },
    biped:   { n: '두 발',  em: '🦶', spd: 11, hp: 1,    atk: 1.05, strong: ['serpent', 'octo'] },
    insect:  { n: '곤충',   em: '🐞', spd: 15, hp: .8,   atk: 1.1,  strong: ['blob', 'biped'] },
    blob:    { n: '말랑이', em: '🫠', spd: 7,  hp: 1.35, atk: .85,  strong: ['crab', 'bird'] },
    crab:    { n: '게',     em: '🦀', spd: 8,  hp: 1.2,  atk: .95,  strong: ['octo', 'insect'] },
    hop:     { n: '깡충이', em: '🐇', spd: 17, hp: .85,  atk: 1,    strong: ['bird', 'fish'] },
    dino:    { n: '공룡',   em: '🦖', spd: 10, hp: 1.15, atk: 1.15, strong: ['quad', 'blob'] }
  };
  // 모든 동물: 기본 공격(기운 회복) + 몸 모양마다 다른 기술 2개
  const BASIC_MOVE = { n: '몸통 박치기', em: '💥', cost: -1, pow: 1 };
  const MOVES = {
    quad:    [{ n: '물어뜯기',    em: '🦷', cost: 2, pow: 1.7 },                 { n: '울부짖기',   em: '📢', cost: 2, pow: 0, atkUp: .3 }],
    bird:    [{ n: '급강하',      em: '☄️', cost: 3, pow: 2.1, first: 1 },       { n: '깃털 바람',  em: '🌬️', cost: 2, pow: .9, atkDown: .2 }],
    fish:    [{ n: '물대포',      em: '💦', cost: 2, pow: 1.6, pierce: 1 },      { n: '거품 방패',  em: '🫧', cost: 2, pow: 0, guard: .55 }],
    octo:    [{ n: '먹물 뿌리기', em: '🌑', cost: 2, pow: .8, atkDown: .3 },     { n: '여덟 번 치기', em: '🐙', cost: 4, pow: .55, hits: 5 }],
    serpent: [{ n: '독니',        em: '☠️', cost: 2, pow: .9, poison: 3 },       { n: '휘감기',     em: '➰', cost: 3, pow: 1.2, stun: .6 }],
    biped:   [{ n: '연속 주먹',   em: '👊', cost: 2, pow: .65, hits: 3 },        { n: '심호흡',     em: '🧘', cost: 1, pow: 0, heal: .22 }],
    insect:  [{ n: '독침',        em: '📌', cost: 2, pow: 1.1, poison: 2 },      { n: '잽싼 습격',  em: '⚡', cost: 2, pow: 1.4, first: 1 }],
    blob:    [{ n: '꿀꺽 흡수',   em: '🍮', cost: 3, pow: 1.2, drain: .6 },      { n: '탱탱 방어',  em: '🛡️', cost: 1, pow: 0, guard: .5 }],
    crab:    [{ n: '집게 찝기',   em: '✂️', cost: 3, pow: 2, pierce: 1 },        { n: '껍데기 숨기', em: '🐚', cost: 2, pow: 0, guard: .65, heal: .1 }],
    hop:     [{ n: '뒷발 차기',   em: '🦵', cost: 3, pow: 1.8, stun: .35 },      { n: '깡충 회피',  em: '💨', cost: 1, pow: .5, dodge: 1, first: 1 }],
    dino:    [{ n: '꼬리 휘두르기', em: '🌪️', cost: 3, pow: 2.2 },               { n: '대지 포효',  em: '🌋', cost: 4, pow: 1.1, stun: .5, atkDown: .2 }]
  };
  // rank: 상대 동물 순위, size: 크기, lv: 간식 레벨, ai: 똑똑한 정도
  const CHAMPS = [
    { n: '새싹 사육사 두리', em: '🧒', rank: 2, size: 1, lv: 1,  ai: .2 },
    { n: '사바나 길잡이',    em: '🧭', rank: 2, size: 1, lv: 3,  ai: .3 },
    { n: '모래바람 상인',    em: '🐪', rank: 3, size: 1, lv: 3,  ai: .35 },
    { n: '정글 탐험가',      em: '🤠', rank: 3, size: 1, lv: 5,  ai: .4 },
    { n: '파도 선장',        em: '⚓', rank: 4, size: 1, lv: 5,  ai: .45 },
    { n: '산악 구조대',      em: '🧗', rank: 4, size: 2, lv: 6,  ai: .5 },
    { n: '타이가 사냥지기',  em: '🪓', rank: 4, size: 2, lv: 8,  ai: .55 },
    { n: '얼음 여왕',        em: '👸', rank: 5, size: 2, lv: 8,  ai: .6 },
    { n: '아홉째 관문지기',  em: '💂', rank: 5, size: 2, lv: 10, ai: .65 },
    { n: '열째 관문 박사',   em: '🧑‍🔬', rank: 5, size: 2, lv: 12, ai: .7 },
    { n: '깊은 곳의 현자',   em: '🧙', rank: 6, size: 2, lv: 12, ai: .72 },
    { n: '그림자 조련사',    em: '🥷', rank: 6, size: 2, lv: 14, ai: .75 },
    { n: '불꽃 대장',        em: '🧑‍🚒', rank: 6, size: 3, lv: 14, ai: .8 },
    { n: '별 관측자',        em: '🔭', rank: 7, size: 2, lv: 16, ai: .83 },
    { n: '시간 여행자',      em: '⌛', rank: 7, size: 3, lv: 17, ai: .86 },
    { n: '로봇 감독관',      em: '🤖', rank: 7, size: 3, lv: 19, ai: .9 },
    { n: '전설의 대조련사',  em: '👑', rank: 8, size: 3, lv: 20, ai: .95 }
  ];
  const TRAINS = [
    { id: 'hp',    em: '❤️', n: '체력 단련', max: 10, base: 4,  d: l => '아군 체력 +' + l * 5 + '%' },
    { id: 'atk',   em: '⚔️', n: '공격 연습', max: 10, base: 5,  d: l => '아군 공격 +' + l * 4 + '%' },
    { id: 'spark', em: '🔋', n: '기운 주머니', max: 3, base: 12, d: l => '시작 기운 +' + l },
    { id: 'crit',  em: '🎯', n: '급소 공부', max: 5,  base: 8,  d: l => '치명타 확률 ' + (5 + l * 4) + '%' }
  ];
  const SNACKS = [
    { id: 'bandage', em: '🩹', n: '반창고',      cost: 25, min: 80,  d: '나선 동물 체력 45% 회복' },
    { id: 'drink',   em: '🧃', n: '기운 주스',   cost: 20, min: 60,  d: '나선 동물 기운 +4' },
    { id: 'bomb',    em: '🧨', n: '고추 폭죽',   cost: 45, min: 150, d: '상대 체력 25% 피해' },
    { id: 'revive',  em: '💫', n: '부활 사탕',   cost: 90, min: 400, d: '쓰러진 동물 하나를 절반 체력으로' }
  ];

  // hp: 때려야 하는 횟수, steal: 훔치는 돈(초당 수입의 몇 초치)
  const RAIDERS = [
    { id: 'raccoon', n: '너구리 도둑', em: '🦝', t: 'quad',  c: '#6b7280', c2: '#1f2937', s: .9,  hp: 2,  sp: 4.2, steal: 40,  from: 0 },
    { id: 'rat',     n: '쥐 떼 두목',  em: '🐀', t: 'quad',  c: '#a8a29e', c2: '#f9a8d4', s: .6,  hp: 1,  sp: 6,   steal: 20,  from: 0 },
    { id: 'crow',    n: '까마귀 소매치기', em: '🐦', t: 'bird', c: '#1f2937', c2: '#facc15', s: .8, hp: 2, sp: 6.5, steal: 30, from: 1, fly: 2.4 },
    { id: 'fox',     n: '꾀돌이 여우', em: '🦊', t: 'quad',  c: '#ea580c', c2: '#fff7ed', s: 1,   hp: 3,  sp: 5.6, steal: 60,  from: 2, dodge: .25 },
    { id: 'monkey',  n: '장난 원숭이', em: '🐒', t: 'biped', c: '#92400e', c2: '#fde68a', s: 1,   hp: 3,  sp: 5,   steal: 70,  from: 3, dodge: .2 },
    { id: 'wolf',    n: '외눈 늑대',   em: '🐺', t: 'quad',  c: '#475569', c2: '#e2e8f0', s: 1.3, hp: 5,  sp: 4.6, steal: 100, from: 5 },
    { id: 'bandit',  n: '복면 대장곰', em: '🐻', t: 'biped', c: '#451a03', c2: '#ef4444', s: 2.1, hp: 14, sp: 2.6, steal: 240, from: 2, boss: 1 }
  ];
  const DEFENSES = [
    { id: 'scare', em: '🧑‍🌾', n: '허수아비',   max: 5, cost: 60,  min: 500,   d: l => '도둑 속도 -' + l * 7 + '%' },
    { id: 'trap',  em: '🪤', n: '바나나 덫',   max: 5, cost: 120, min: 1500,  d: l => '울타리를 넘을 때 ' + l * 14 + '% 확률로 미끄러짐' },
    { id: 'dog',   em: '🐕', n: '경비견 콩이', max: 5, cost: 200, min: 4000,  d: l => l ? '스스로 쫓아가 ' + (3.2 - l * .4).toFixed(1) + '초마다 물어요' : '도둑을 대신 쫓아요' },
    { id: 'glove', em: '🥊', n: '왕 장갑',     max: 3, cost: 350, min: 9000,  d: l => '한 번에 ' + (1 + l) + ' 피해' },
    { id: 'safe',  em: '🔐', n: '튼튼 금고',   max: 5, cost: 150, min: 2500,  d: l => '도둑맞는 돈 -' + l * 15 + '%' }
  ];

  const CONTRACTS = [
    { k: 'feather', n: '깃털 모으기',      need: 15, med: 3 },
    { k: 'ring',    n: '고리 통과',        need: 10, med: 3 },
    { k: 'clean',   n: '무사고 비행',      need: 3,  med: 4 },
    { k: 'duel',    n: '배틀 승리',        need: 3,  med: 4 },
    { k: 'super',   n: '상성 공격 적중',   need: 8,  med: 3 },
    { k: 'bonk',    n: '도둑 쫓아내기',    need: 6,  med: 4 },
    { k: 'defend',  n: '습격 완벽 방어',   need: 1,  med: 5 }
  ];
  const GUILDRANK = [
    { v: 0,    n: '견습 대원',   em: '🔰', buff: {} },
    { v: 20,   n: '정찰 대원',   em: '🥉', buff: { luck: .05 } },
    { v: 60,   n: '숙련 대원',   em: '🥈', buff: { luck: .1, cash: .05 } },
    { v: 140,  n: '정예 대원',   em: '🥇', buff: { luck: .15, cash: .1, pow: .02 } },
    { v: 300,  n: '원정 대장',   em: '🏵️', buff: { luck: .2, cash: .18, pow: .04, size: .1 } },
    { v: 600,  n: '야생의 전설', em: '👑', buff: { luck: .3, cash: .3, pow: .06, size: .2, mut: .15 } }
  ];
  const MEDALSHOP = [
    { id: 'pantry', em: '🧺', n: '재료 바구니',   price: 4,  d: '야생 재료 3종 ×3' },
    { id: 'stars',  em: '⭐', n: '별 주머니',     price: 5,  d: '별 40개' },
    { id: 'down',   em: '🪶', n: '깃털 묶음',     price: 5,  d: '황금 깃털 20개' },
    { id: 'snacks', em: '🩹', n: '배틀 도시락',   price: 6,  d: '배틀 간식 4종 하나씩' },
    { id: 'relic',  em: '🏺', n: '낡은 유물 상자', price: 14, d: '유물 하나' },
    { id: 'egg',    em: '🥚', n: '행운의 알',     price: 25, d: '알 창에서 열 수 있어요' }
  ];
  const WILDACH = [
    { id: 'fly100',  n: '첫 활공',       d: '깃털 100개 모으기',   k: 'feathers', v: 100,  stars: 20 },
    { id: 'fly1500', n: '하늘의 주인',   d: '깃털 1500개 모으기',  k: 'feathers', v: 1500, stars: 90 },
    { id: 'combo8',  n: '고리의 달인',   d: '고리 8연속 통과',     k: 'combo',    v: 8,    stars: 40 },
    { id: 'badge1',  n: '첫 배지',       d: '챔피언 1명 이기기',   k: 'badges',   v: 1,    stars: 15 },
    { id: 'badge9',  n: '배지 수집가',   d: '챔피언 9명 이기기',   k: 'badges',   v: 9,    stars: 80 },
    { id: 'badge17', n: '배틀 마스터',   d: '모든 챔피언 이기기',  k: 'badges',   v: 17,   stars: 250 },
    { id: 'arena10', n: '투기장의 별',   d: '투기장 10연승',       k: 'arena',    v: 10,   stars: 70 },
    { id: 'bonk30',  n: '동네 파수꾼',   d: '도둑 30마리 쫓기',    k: 'bonks',    v: 30,   stars: 30 },
    { id: 'boss5',   n: '곰 잡는 사람',  d: '대장곰 5번 쫓기',     k: 'bosses',   v: 5,    stars: 80 },
    { id: 'wall10',  n: '철벽 기지',     d: '완벽 방어 10번',      k: 'perfect',  v: 10,   stars: 60 },
    { id: 'job30',   n: '성실한 대원',   d: '길드 의뢰 30건',      k: 'jobs',     v: 30,   stars: 80 }
  ];
  const WILD = { SKYOBJ, WINGS, BODIES, BASIC_MOVE, MOVES, CHAMPS, TRAINS, SNACKS, RAIDERS, DEFENSES, CONTRACTS, GUILDRANK, MEDALSHOP, WILDACH };

  /* ---------- 동물 마을: 새총 퍼즐 ---------- */
  // 화면 480×270, 바닥 y=250. t: 배고픈 동물 자리, o: 장애물
  // w 벽[x,y,폭,높이] · b 트램펄린 · m 진흙 · k 나무 상자(한 번 맞으면 부서짐)
  // f 선풍기[x,y,폭,높이,가로힘,세로힘] · p 통로[x1,y1,x2,y2] · v 움직이는 벽[x,y,폭,높이,dx,dy,주기]
  const ST = (n, em, shots, t, o) => ({ n, em, shots, t, o: o || [] });
  const CHAPTERS = [
    { id: 'meadow', n: '풀밭 연습장', em: '🌼', sky: '#bae6fd', ground: '#65a30d', gift: 30, stages: [
      ST('첫 먹이', '🐰', 3, [[250, 235]]),
      ST('두 친구', '🐿️', 3, [[190, 235], [330, 235]]),
      ST('울타리 너머', '🦊', 3, [[340, 232]], [['w', 240, 180, 14, 70]]),
      ST('나무 위', '🐦', 3, [[300, 90], [400, 150]], [['w', 270, 104, 70, 8]]),
      ST('처마 밑', '🦔', 4, [[360, 232], [420, 232]], [['w', 300, 150, 150, 10]]),
      ST('삼 형제', '🐻', 4, [[180, 150], [290, 110], [410, 200]])
    ] },
    { id: 'toy', n: '장난감 창고', em: '🧸', sky: '#fde68a', ground: '#a16207', gift: 60, stages: [
      ST('통통 바닥', '🐸', 3, [[420, 140]], [['b', 200, 240, 80, 10], ['w', 300, 120, 12, 80]]),
      ST('상자 벽', '🐱', 4, [[360, 220]], [['k', 270, 150, 18, 50], ['k', 270, 200, 18, 50]]),
      ST('천장 반사', '🐭', 3, [[390, 225]], [['b', 150, 40, 180, 10], ['w', 300, 130, 14, 120]]),
      ST('상자 속 간식', '🐶', 4, [[320, 225], [440, 225]], [['k', 290, 190, 10, 60], ['k', 345, 190, 10, 60], ['w', 380, 175, 12, 75]]),
      ST('튕겨 올리기', '🐵', 4, [[450, 60], [220, 235]], [['b', 466, 90, 10, 110], ['w', 330, 150, 80, 10]]),
      ST('창고 대청소', '🐹', 5, [[210, 120], [320, 232], [430, 100]], [['k', 190, 135, 44, 12], ['w', 260, 170, 12, 80], ['b', 370, 240, 60, 10]])
    ] },
    { id: 'wind', n: '바람 언덕', em: '🌬️', sky: '#c7d2fe', ground: '#4d7c0f', gift: 100, stages: [
      ST('위로 부는 바람', '🦅', 3, [[420, 60]], [['f', 200, 40, 90, 210, 0, -520]]),
      ST('맞바람', '🦆', 3, [[330, 232]], [['f', 180, 0, 120, 250, -220, 0]]),
      ST('뒷바람 고속도로', '🦢', 3, [[455, 140], [455, 232]], [['f', 100, 60, 300, 90, 260, 0]]),
      ST('누르는 바람', '🦉', 4, [[300, 232], [440, 232]], [['f', 160, 0, 80, 250, 0, 480], ['w', 340, 190, 12, 60]]),
      ST('회오리 두 개', '🦜', 4, [[260, 50], [430, 120]], [['f', 150, 60, 60, 190, 0, -650], ['f', 310, 40, 60, 210, 0, -300]]),
      ST('태풍의 눈', '🐉', 5, [[240, 220], [350, 60], [450, 220]], [['f', 200, 0, 90, 150, -180, 0], ['f', 300, 100, 80, 150, 0, -600], ['w', 390, 120, 10, 130]])
    ] },
    { id: 'swamp', n: '진흙 늪', em: '🪷', sky: '#a7f3d0', ground: '#3f6212', gift: 150, stages: [
      ST('늪 건너기', '🐊', 3, [[400, 232]], [['m', 190, 232, 150, 18]]),
      ST('진흙 천장', '🐢', 3, [[360, 232]], [['m', 160, 100, 200, 14]]),
      ST('좁은 틈', '🐍', 4, [[420, 150]], [['m', 270, 0, 18, 110], ['m', 270, 175, 18, 75]]),
      ST('늪 속 트램펄린', '🐸', 4, [[450, 200], [250, 60]], [['m', 120, 238, 90, 12], ['b', 240, 240, 70, 10], ['m', 350, 130, 14, 120]]),
      ST('움직이는 통나무', '🦦', 4, [[400, 220]], [['v', 280, 80, 16, 100, 0, 70, 3]]),
      ST('늪의 주인', '🦛', 5, [[230, 80], [370, 232], [450, 80]], [['m', 200, 130, 70, 12], ['v', 310, 120, 14, 80, 0, 60, 2.4], ['m', 400, 100, 12, 90]])
    ] },
    { id: 'magic', n: '마법 성', em: '🏰', sky: '#ddd6fe', ground: '#6b21a8', gift: 250, stages: [
      ST('신비한 통로', '🦄', 3, [[430, 60]], [['w', 250, 0, 16, 250], ['p', 190, 190, 320, 110]]),
      ST('하늘 문', '🧚', 3, [[420, 225], [330, 225]], [['p', 210, 70, 300, 60], ['w', 260, 100, 14, 150]]),
      ST('성벽 뒤', '👑', 4, [[440, 232]], [['w', 320, 110, 18, 140], ['p', 220, 232, 370, 40], ['k', 400, 190, 12, 60]]),
      ST('문지기', '🐲', 4, [[410, 120]], [['v', 290, 40, 16, 90, 0, 100, 2.8], ['v', 350, 150, 16, 70, 0, -90, 2]]),
      ST('마법 바람', '🔮', 4, [[150, 60], [440, 60]], [['f', 90, 30, 70, 220, 0, -500], ['p', 250, 200, 360, 90], ['w', 300, 0, 12, 190]]),
      ST('마지막 잔치', '🎂', 6, [[200, 120], [300, 40], [380, 232], [455, 100]], [['b', 230, 240, 60, 10], ['k', 330, 160, 14, 90], ['f', 270, 30, 50, 130, 0, -380], ['p', 150, 60, 420, 60]])
    ] }
  ];
  // 별을 모으면 새총이 좋아져요 (need: 필요한 별)
  const SLINGPERK = [
    { id: 'guide',  need: 8,  em: '🔭', n: '긴 조준선',   d: '날아갈 길이 더 길게 보여요' },
    { id: 'luck',   need: 20, em: '🍀', n: '행운의 고무줄', d: '던지기 게임 행운 +4%', buff: { luck: .04 } },
    { id: 'pow',    need: 40, em: '💪', n: '튼튼한 팔',   d: '던지기 거리 +2%', buff: { pow: .02 } },
    { id: 'extra',  need: 55, em: '🎒', n: '큰 주머니',   d: '퍼즐마다 먹이 +1개' },
    { id: 'master', need: 80, em: '🏹', n: '새총 명인',   d: '모든 수입 +8%', buff: { cash: .08 } }
  ];

  /* ---------- 동물 마을: 화석 발굴 ---------- */
  // depth: 이 뼈대가 나오기 시작하는 발굴지 단계, parts: [이름, 칸 모양]
  const SKELETONS = [
    { id: 'trilo',   n: '삼엽충',     em: '🪲', depth: 0, buff: { xp: .06 },   parts: [['머리판', [[0, 0], [1, 0]]], ['몸마디', [[0, 0], [0, 1]]], ['꼬리판', [[0, 0]]]] },
    { id: 'ammon',   n: '암모나이트', em: '🐚', depth: 0, buff: { sell: .05 }, parts: [['껍데기 바깥', [[0, 0], [1, 0], [0, 1]]], ['껍데기 속', [[0, 0], [1, 1]]], ['촉수 자국', [[0, 0], [1, 0], [2, 0]]]] },
    { id: 'fishf',   n: '고대 물고기', em: '🐟', depth: 0, buff: { luck: .05 }, parts: [['머리뼈', [[0, 0], [0, 1]]], ['등뼈', [[0, 0], [1, 0], [2, 0]]], ['지느러미', [[0, 0], [1, 1]]], ['꼬리뼈', [[1, 0], [0, 1]]]] },
    { id: 'ptera',   n: '익룡',       em: '🦅', depth: 1, buff: { pow: .02 },  parts: [['긴 부리', [[0, 0], [1, 0], [2, 0]]], ['왼 날개', [[0, 0], [1, 0], [1, 1]]], ['오른 날개', [[0, 1], [1, 1], [1, 0]]], ['발톱', [[0, 0]]]] },
    { id: 'tricera', n: '트리케라톱스', em: '🦏', depth: 1, buff: { cash: .06 }, parts: [['세 뿔', [[0, 0], [2, 0], [1, 1]]], ['프릴', [[0, 0], [1, 0], [0, 1], [1, 1]]], ['갈비뼈', [[0, 0], [0, 1], [0, 2]]], ['다리뼈', [[0, 0], [0, 1]]]] },
    { id: 'mammoth', n: '매머드',     em: '🦣', depth: 2, buff: { size: .06 }, parts: [['상아', [[0, 0], [0, 1], [1, 1]]], ['두개골', [[0, 0], [1, 0], [0, 1], [1, 1]]], ['어깨뼈', [[0, 0], [1, 0]]], ['긴 다리', [[0, 0], [0, 1], [0, 2]]]] },
    { id: 'trex',    n: '티라노',     em: '🦖', depth: 2, buff: { cash: .1 },  parts: [['턱뼈', [[0, 0], [1, 0], [2, 0], [2, 1]]], ['이빨', [[0, 0]]], ['짧은 팔', [[0, 0], [1, 1]]], ['골반', [[0, 0], [1, 0], [2, 0], [1, 1]]], ['꼬리', [[0, 0], [1, 0], [2, 0], [3, 0]]]] },
    { id: 'dragon',  n: '전설의 용',   em: '🐉', depth: 3, buff: { mut: .08 },  parts: [['용의 뿔', [[0, 0], [1, 1]]], ['용의 눈 보석', [[0, 0]]], ['비늘 날개', [[0, 0], [1, 0], [2, 0], [0, 1]]], ['불 주머니', [[0, 0], [1, 0], [0, 1]]], ['용 꼬리', [[0, 0], [1, 0], [1, 1], [2, 1]]]] }
  ];
  const DIGSITES = [
    { n: '모래 언덕',   em: '🏖️', need: 0,  soil: ['#fde68a', '#f59e0b', '#b45309'], rock: .06 },
    { n: '붉은 협곡',   em: '🏜️', need: 4,  soil: ['#fdba74', '#ea580c', '#9a3412'], rock: .12 },
    { n: '얼음 동토',   em: '🧊', need: 12, soil: ['#e0f2fe', '#7dd3fc', '#0369a1'], rock: .18 },
    { n: '화산 지하',   em: '🌋', need: 25, soil: ['#a8a29e', '#78716c', '#44403c'], rock: .24 }
  ];
  // energy: 힘, layers: 가운데 벗기는 겹, area: 주변 범위(0 없음 · 1 십자 · 2 3×3), dust: 뼛가루 값
  const DIGTOOLS = [
    { id: 'brush', em: '🖌️', n: '붓',     energy: 1, layers: 1, area: 0, dust: 0, soft: true, d: '한 칸 한 겹 · 화석이 안 상해요 · 바위는 못 깨요' },
    { id: 'pick',  em: '⛏️', n: '곡괭이', energy: 2, layers: 2, area: 1, dust: 0, d: '가운데 두 겹 + 위아래좌우 한 겹' },
    { id: 'bomb',  em: '🧨', n: '폭약',   energy: 3, layers: 2, area: 2, dust: 6, d: '3×3을 두 겹 · 뼛가루 6' }
  ];

  /* ---------- 동물 마을: 동물원 ---------- */
  // types: 이 테마에 어울리는 몸 모양
  const THEMES = [
    { id: 'meadow', em: '🌾', n: '초원 마당',   types: ['quad', 'hop'] },
    { id: 'aqua',   em: '🐠', n: '아쿠아리움',  types: ['fish', 'octo', 'crab'] },
    { id: 'aviary', em: '🪺', n: '큰 새장',     types: ['bird', 'insect'] },
    { id: 'jurass', em: '🦕', n: '공룡 동산',   types: ['dino', 'serpent'] },
    { id: 'play',   em: '🎠', n: '놀이 광장',   types: ['biped', 'blob', 'hop'] },
    { id: 'night',  em: '🌙', n: '밤의 숲',     types: ['serpent', 'insect', 'quad'] }
  ];
  const ZOOFAC = [
    { id: 'snack',  em: '🍿', n: '간식 가게',   max: 8, base: 30, d: l => '티켓 +' + l * 8 + '%' },
    { id: 'bench',  em: '🪑', n: '쉼터 의자',   max: 6, base: 45, d: l => '손님 평점 +' + l * 4 + '점' },
    { id: 'safe',   em: '🗄️', n: '티켓 금고',   max: 6, base: 40, d: l => (4 + l * 2) + '시간까지 쌓여요' },
    { id: 'guide',  em: '🎤', n: '해설사',     max: 5, base: 90, d: l => '테마가 맞을 때 +' + l * 6 + '%' },
    { id: 'photo',  em: '📸', n: '사진 명당',   max: 5, base: 120, d: l => '변이 동물 매력 +' + l * 15 + '%' }
  ];
  const ZOOSHOP = [
    { id: 'cash',   em: '💰', n: '입장료 정산',   price: 60,  day: 3, d: '지금 수입 8분치' },
    { id: 'energy', em: '🔋', n: '발굴 도시락',   price: 35,  day: 4, d: '발굴 힘 +15' },
    { id: 'dust',   em: '🦴', n: '뼛가루 주머니', price: 50,  day: 3, d: '뼛가루 +8' },
    { id: 'star',   em: '⭐', n: '별 사탕',       price: 80,  day: 2, d: '별 +25' },
    { id: 'luck',   em: '🍀', n: '네잎 풍선',     price: 120, day: 1, d: '행운 ×2 (5분)' }
  ];
  // need: 지금까지 번 티켓
  const ZOORANK = [
    { need: 0,     em: '🌱', n: '작은 뜰',       buff: {} },
    { need: 150,   em: '🎪', n: '동네 동물원',   buff: { cash: .03 } },
    { need: 800,   em: '🎡', n: '도시 동물원',   buff: { cash: .07, luck: .03 } },
    { need: 3000,  em: '🏰', n: '나라 대표 동물원', buff: { cash: .12, luck: .06 } },
    { need: 10000, em: '🌍', n: '세계 동물 낙원', buff: { cash: .2, luck: .1 } }
  ];

  /* ---------- 동물 마을: 아기 둥지 ---------- */
  // m: 수입 배수, w: 나올 가중치, q: 필요한 돌봄 점수
  const GENES = [
    { id: 'calm',   em: '😌', n: '순둥이',     m: 1.05, w: 30, q: 0 },
    { id: 'eater',  em: '🍽️', n: '먹보',       m: 1.1,  w: 24, q: 0 },
    { id: 'jumper', em: '🤸', n: '재롱둥이',   m: 1.15, w: 18, q: 0 },
    { id: 'smart',  em: '🧠', n: '똑똑이',     m: 1.22, w: 12, q: 1 },
    { id: 'brave',  em: '🦸', n: '용감이',     m: 1.3,  w: 9,  q: 1 },
    { id: 'singer', em: '🎵', n: '노래꾼',     m: 1.4,  w: 6,  q: 2 },
    { id: 'shiny',  em: '💎', n: '반짝이',     m: 1.55, w: 4,  q: 2 },
    { id: 'royal',  em: '👑', n: '왕의 핏줄',  m: 1.8,  w: 2,  q: 3 }
  ];
  const CARES = [
    { id: 'warm', em: '🔥', n: '따뜻하게', ask: '알이 오들오들 떨어요' },
    { id: 'turn', em: '🔄', n: '굴려 주기', ask: '알이 한쪽으로 기울었어요' },
    { id: 'sing', em: '🎶', n: '노래하기', ask: '알 속에서 콩콩 소리가 나요' },
    { id: 'wipe', em: '🧽', n: '닦아 주기', ask: '알에 흙이 묻었어요' }
  ];

  const TOWNACH = [
    { id: 'sl1',   n: '새총 첫걸음',     d: '퍼즐 1개 통과',      k: 'cleared',  v: 1,    stars: 10 },
    { id: 'sl15',  n: '명중 행진',       d: '퍼즐 15개 통과',     k: 'cleared',  v: 15,   stars: 60 },
    { id: 'sl30',  n: '퍼즐 정복자',     d: '퍼즐 30개 통과',     k: 'cleared',  v: 30,   stars: 150 },
    { id: 'st90',  n: '별빛 새총',       d: '퍼즐 별 90개',       k: 'pstars',   v: 90,   stars: 250 },
    { id: 'dg1',   n: '꼬마 고고학자',   d: '화석 조각 1개',      k: 'parts',    v: 1,    stars: 10 },
    { id: 'sk3',   n: '박물관 개관',     d: '뼈대 3개 완성',      k: 'skel',     v: 3,    stars: 60 },
    { id: 'sk8',   n: '대고고학자',      d: '뼈대 8개 완성',      k: 'skel',     v: 8,    stars: 220 },
    { id: 'dg40',  n: '땅 파기 장인',    d: '발굴지 40곳 끝내기', k: 'boards',   v: 40,   stars: 90 },
    { id: 'zo1',   n: '원장님',          d: '티켓 100장 벌기',    k: 'tickets',  v: 100,  stars: 20 },
    { id: 'zo2',   n: '인기 동물원',     d: '티켓 3000장 벌기',   k: 'tickets',  v: 3000, stars: 100 },
    { id: 'zo6',   n: '여섯 마당',       d: '전시장 6개 열기',    k: 'halls',    v: 6,    stars: 80 },
    { id: 'ne1',   n: '첫 아기',         d: '아기 1마리 부화',    k: 'hatched',  v: 1,    stars: 15 },
    { id: 'ne20',  n: '유치원 선생님',   d: '아기 20마리 부화',   k: 'hatched',  v: 20,   stars: 90 },
    { id: 'gene8', n: '유전 박사',       d: '성격 8가지 발견',    k: 'genes',    v: 8,    stars: 150 }
  ];
  const TOWN = { CHAPTERS, SLINGPERK, SKELETONS, DIGSITES, DIGTOOLS, THEMES, ZOOFAC, ZOOSHOP, ZOORANK, GENES, CARES, TOWNACH };

  /* ---------- 착지 명당 (이번 던지기에만 힘이 나는 곳) ---------- */
  // w: 폭(±스터드). luck·size·mut: 뽑기 배수, rank: 순위 가산, cash: 수입 몇 초치, heart: 교감 놀이가 꼭 나옴
  const ZONES = [
    { id: 'clover', em: '🍀', n: '클로버 밭',   c: '#22c55e', d: '행운 ×2.2',            w: 1.4, luck: 2.2 },
    { id: 'gold',   em: '💰', n: '돈 주머니',   c: '#facc15', d: '돈을 바로 받아요',      w: 1.5, cash: 25 },
    { id: 'giant',  em: '📏', n: '거인의 발자국', c: '#fb923c', d: '큰 동물이 잘 나와요',   w: 1.3, size: 4 },
    { id: 'prism',  em: '✨', n: '무지개 샘',   c: '#e879f9', d: '변이가 잘 나와요',      w: 1.1, mut: 5 },
    { id: 'heart',  em: '💗', n: '교감 쉼터',   c: '#f472b6', d: '교감 놀이 + 순위 상승', w: 1.3, rank: .6, heart: 1 }
  ];

  /* ---------- 던지기 기술 ---------- */
  // dist 거리, dur 날아가는 시간, h 높이, meter 게이지 속도, zone 명당 폭, hops 튕기는 횟수
  const STYLES = [
    { id: 'normal',  em: '🤾', n: '기본 던지기',  d: '익숙한 보통 던지기',                            dist: 1,    dur: 1,    h: 1,   meter: 1 },
    { id: 'lob',     em: '🌈', n: '높이 던지기',  d: '오래 날아 조종하기 좋고 변이 ×1.35, 거리 -3%',   dist: .97,  dur: 1.35, h: 1.8, meter: 1,   mut: 1.35, need: { k: 'throws', v: 15 } },
    { id: 'line',    em: '🚀', n: '낮게 쏘기',    d: '빠르게 날고 거리 +8%, 대신 행운 -15%',          dist: 1.08, dur: .6,   h: .3,  meter: 1.1, luck: .85, need: { k: 'perfects', v: 5 } },
    { id: 'skip',    em: '🪨', n: '물수제비',     d: '세 번 튕기며 동전을 줍고 큰 동물 ×1.3',          dist: 1,    dur: 1.2,  h: .45, meter: 1,   size: 1.3, hops: 3, need: { k: 'hits', v: 8 } },
    { id: 'precise', em: '🎯', n: '정밀 던지기',  d: '게이지가 느려지고 명당이 70% 넓어져요, 거리 -2%', dist: .98,  dur: 1,    h: 1,   meter: .6,  zone: 1.7, need: { k: 'combo', v: 3 } },
    { id: 'picnic',  em: '🧺', n: '도시락 던지기', d: '25% 확률로 두 마리가 와요, 순위는 살짝 낮아요',   dist: 1,    dur: 1.1,  h: 1.1, meter: 1,   twin: .25, rank: -.4, need: { k: 'caught', v: 100 } }
  ];

  /* ---------- 동물 성격 (새로 잡는 동물에게 붙어요) ---------- */
  const TRAITS = [
    { id: 'busy',   em: '🐝', n: '부지런쟁이', d: '이 동물의 수입 +15%', w: 30 },
    { id: 'trader', em: '💼', n: '장사꾼',     d: '팔 때 값이 1.8배', w: 18 },
    { id: 'boss',   em: '📣', n: '대장',       d: '기지의 같은 지역 동물 수입 +5%', w: 14 },
    { id: 'lucky',  em: '🍀', n: '복덩이',     d: '기지에 있으면 행운 +3% (최대 15%)', w: 14 },
    { id: 'coach',  em: '🏋️', n: '운동 코치',  d: '기지에 있으면 철봉 경험치 +4% (최대 20%)', w: 14 },
    { id: 'finder', em: '🔍', n: '명당 탐정',  d: '기지에 있으면 명당 돈 +10% (최대 50%)', w: 12 },
    { id: 'cuddly', em: '🥰', n: '애교쟁이',   d: '쓰다듬거나 간식을 주면 수입 2.5배', w: 16 }
  ];

  /* ---------- 기지 팀 (기지에 함께 두면 보너스) ---------- */
  // by: 셀 기준, need: 필요한 수, cash/luck: 보너스
  const TEAMS = [
    { id: 'birds',  em: '🐦', n: '새들의 합창',   d: '새 모양 동물 3마리',          by: 'bird',   need: 3, cash: .08 },
    { id: 'sea',    em: '🌊', n: '바다 친구들',   d: '물고기·문어·게 3마리',        by: 'sea',    need: 3, cash: .08 },
    { id: 'dino',   em: '🦕', n: '공룡 시대',     d: '공룡 3마리',                  by: 'dino',   need: 3, cash: .15 },
    { id: 'hop',    em: '🤸', n: '재주꾼 극단',   d: '두 발·깡충·정령 동물 3마리',  by: 'hop',    need: 3, luck: .08 },
    { id: 'home',   em: '🏘️', n: '고향 친구',     d: '같은 지역 동물 4마리',        by: 'home',   need: 4, cash: .1 },
    { id: 'trip',   em: '🧳', n: '세계 여행단',   d: '서로 다른 지역 6곳의 동물',   by: 'trip',   need: 6, luck: .1 },
    { id: 'shiny',  em: '💎', n: '반짝 무대',     d: '변이 동물 3마리',             by: 'shiny',  need: 3, cash: .12 },
    { id: 'giants', em: '🗼', n: '거인 나라',     d: '거대·초거대 동물 3마리',      by: 'giants', need: 3, cash: .12 },
    { id: 'tiny',   em: '🐣', n: '꼬마 모임',     d: '작은 동물 4마리',             by: 'tiny',   need: 4, luck: .1 },
    { id: 'royal',  em: '👑', n: '전설의 궁전',   d: '전설·신화(7~8순위) 3마리',    by: 'royal',  need: 3, cash: .15 },
    { id: 'bff',    em: '💞', n: '단짝 동아리',   d: '교감 하트 3개 동물 3마리',    by: 'bff',    need: 3, cash: .1, luck: .05 },
    { id: 'shapes', em: '🎪', n: '모두의 운동장', d: '생김새가 다른 동물 6종류',    by: 'shapes', need: 6, cash: .1 }
  ];

  /* ---------- 목표 길잡이 (순서대로, 한 번씩 보상) ---------- */
  // k: 세는 것(AIM_STAT), v: 목표 수, go: 바로가기, sec: 보상 = 수입 몇 초치 (min: 최소 금액)
  const G = (t, h, k, v, go) => ({ t, h, k, v, go });
  const CHAPTERS_GOAL = [
    { n: '첫걸음', em: '🐣', min: 60, sec: 30, list: [
      G('먹이를 3번 던지기', '오른쪽 아래 던지기 버튼을 두 번 눌러요 (시작 → 멈춤)', 'throws', 3, 'throw'),
      G('동물 3마리 잡기', '떨어진 곳의 동물이 먹으러 와요', 'caught', 3, 'throw'),
      G('명당에 1번 맞히기', '게이지의 색 띠에 바늘이 있을 때 멈춰요', 'hits', 1, 'throw'),
      G('철봉 30번 하기', '운동하기를 누르면 저절로 해요. ⭐도 눌러요', 'reps', 30, 'train'),
      G('레벨 5 되기', '레벨이 오르면 더 멀리 던져요', 'lvl', 5, 'train'),
      G('먹이 2가지 갖기', '상점에서 새 먹이를 사요', 'foods', 2, 'shop') ] },
    { n: '솜씨 쌓기', em: '🎯', min: 500, sec: 60, list: [
      G('완벽한 던지기 5번', '게이지가 19 이상일 때 멈춰요', 'perfects', 5, 'throw'),
      G('교감 하트 3개 모으기', '동물이 먹을 때 원이 딱 맞으면 눌러요', 'hearts', 3, 'throw'),
      G('동물의 부탁 1번 들어주기', '💭 칩을 눌러 먹이를 들고 그 지역에 던져요', 'wishes', 1, 'throw'),
      G('새 던지기 기술 써 보기', '던지기 버튼 위의 기술 버튼을 눌러요', 'styles', 2, 'style'),
      G('명당 6번 맞히기', '기술과 명당을 함께 써 봐요', 'hits', 6, 'throw'),
      G('사바나까지 던지기', '173 스터드! 레벨을 올려요', 'area', 1, 'train'),
      G('도감 12종 모으기', '먹이마다 잘 오는 순위가 달라요', 'dex', 12, 'dex') ] },
    { n: '동물 친구', em: '💞', min: 3000, sec: 90, list: [
      G('명당 3번 연속 맞히기', '연속으로 맞히면 보상이 커져요', 'combo', 3, 'throw'),
      G('팀 효과 1개 켜기', '기지 창의 팀 탭에서 확인해요', 'teams', 1, 'team'),
      G('성격 있는 동물 5마리 잡기', '새로 잡은 동물에게 성격이 붙어요', 'traits', 5, 'throw'),
      G('기지 1번 넓히기', '상점의 기지 확장에서 사요', 'slots', 1, 'plot'),
      G('명당 도장 8개', '지역마다 다섯 가지 도장이 있어요', 'stamps', 8, 'stamp'),
      G('사막까지 던지기', '341 스터드', 'area', 2, 'train') ] },
    { n: '명당 사냥꾼', em: '🗺️', min: 2e4, sec: 120, list: [
      G('동물 80마리 잡기', '자동 정리는 기지 창에서', 'caught', 80, 'base'),
      G('명당 25번 맞히기', '정밀 던지기를 쓰면 쉬워요', 'hits', 25, 'throw'),
      G('하트 3개 교감 3번', '원이 작아지는 순간을 잘 봐요', 'best3', 3, 'throw'),
      G('팀 효과 3개 켜기', '기지 칸을 넓히면 유리해요', 'teams', 3, 'team'),
      G('레벨 50 되기', '더 좋은 철봉을 사요', 'lvl', 50, 'shop-bar'),
      G('바다까지 던지기', '677 스터드', 'area', 4, 'train') ] },
    { n: '던지기 고수', em: '🏅', min: 2e5, sec: 180, list: [
      G('명당 6번 연속 맞히기', '피버가 오면 명당이 셋!', 'combo', 6, 'throw'),
      G('던지기 기술 5가지 써 보기', '기술마다 열리는 조건이 있어요', 'styles', 5, 'style'),
      G('명당 도장 30개', '새 지역에 갈수록 새 도장이 생겨요', 'stamps', 30, 'stamp'),
      G('도감 50종 모으기', '빈칸을 도감에서 찾아요', 'dex', 50, 'dex'),
      G('교감 하트 60개', '작은 동물도 하트를 줘요', 'hearts', 60, 'throw'),
      G('겨울 왕국까지 던지기', '1,300 스터드', 'area', 7, 'train') ] },
    { n: '전설의 사육사', em: '👑', min: 5e6, sec: 240, list: [
      G('명당 150번 맞히기', '꾸준함이 비결이에요', 'hits', 150, 'throw'),
      G('명당 10번 연속 맞히기', '바람을 보고 천천히', 'combo', 10, 'throw'),
      G('팀 효과 5개 켜기', '동물을 골고루 모아요', 'teams', 5, 'team'),
      G('명당 도장 줄 3개 완성', '한 지역의 도장 다섯 개를 모두', 'rows', 3, 'stamp'),
      G('환생 1번 하기', '메뉴에서 환생하면 영원히 강해져요', 'reb', 1, 'menu'),
      G('도감 100종 모으기', '전설의 사육사에 도전!', 'dex', 100, 'dex') ] }
  ];
  /* ---------- 장갑 공방 (cost × 다음 단계 = 필요한 실) ---------- */
  const GLOVE = [
    { id: 'wide',   em: '🧤', n: '넓은 손바닥', d: '명당 폭 +8%',                  max: 5, cost: 4 },
    { id: 'purse',  em: '👛', n: '돈주머니 실', d: '명당에서 받는 돈 +20%',         max: 5, cost: 3 },
    { id: 'third',  em: '🔱', n: '세 갈래 실',  d: '명당이 셋 나올 확률 +12%',      max: 5, cost: 5 },
    { id: 'fever',  em: '🔥', n: '불씨 매듭',   d: '명당 피버가 1번 더 이어져요',    max: 3, cost: 8 },
    { id: 'calm',   em: '🫳', n: '포근한 안감', d: '교감 타이밍이 더 넉넉해져요',    max: 4, cost: 4 },
    { id: 'friend', em: '🎀', n: '우정 리본',   d: '하트 3개 때 친구가 올 확률 +6%', max: 4, cost: 6 }
  ];
  /* ---------- 명당 대회 ---------- */
  const MEDALS = [
    { id: 'b', em: '🥉', n: '동메달', v: 350,  min: 300,  sec: 90,  thread: 2, rb: 0 },
    { id: 's', em: '🥈', n: '은메달', v: 700,  min: 1500, sec: 180, thread: 5, rb: 2 },
    { id: 'g', em: '🥇', n: '금메달', v: 1100, min: 8000, sec: 360, thread: 9, rb: 5 }
  ];
  const RIVALS = [
    { n: '서연', em: '🐰', base: 220, spread: 260 },
    { n: '지아', em: '🦊', base: 420, spread: 300 },
    { n: '수아', em: '🐯', base: 650, spread: 330 },
    { n: '하린', em: '🦄', base: 860, spread: 360 }
  ];
  const AIM = { ZONES, STYLES, TRAITS, TEAMS, GLOVE, MEDALS, RIVALS, GOALS: CHAPTERS_GOAL };

  window.FTD = { AIM, TOWN, WILD, ADV, RANKS, FRAR, SIZES, MUTS, AREAS, LANE_END, ANIMALS, FOODS, BARS, BARCOL, EGGS, RBEGGS, RBSHOP, QUESTS, ACHS };
})();
