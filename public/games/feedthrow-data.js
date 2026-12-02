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

  window.FTD = { RANKS, FRAR, SIZES, MUTS, AREAS, LANE_END, ANIMALS, FOODS, BARS, BARCOL, EGGS, RBEGGS, RBSHOP, QUESTS, ACHS };
})();
