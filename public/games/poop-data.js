/* ============================================================
   💩 똥 장사 타이쿤 — 뒷마당 데이터 (텃밭 · 식당 · 보물 탐험 · 연구소)
   poop.js 보다 먼저 불러와요.
   ============================================================ */
'use strict';

// 작물: seed 씨앗값, poop 거름으로 쓰는 똥, time 자라는 초, sell 기본 값, unlock 누적 수확 수
const CROPS = [
  { id: 'sprout', n: '새싹채소', e: '🌿', seed: 30, poop: 2, time: 45, sell: 70, unlock: 0, d: '금방 자라는 연습용 채소' },
  { id: 'carrot', n: '당근', e: '🥕', seed: 120, poop: 4, time: 90, sell: 260, unlock: 4, d: '아삭아삭 주황 당근' },
  { id: 'tomato', n: '토마토', e: '🍅', seed: 400, poop: 6, time: 140, sell: 820, unlock: 12, d: '햇볕을 좋아해요' },
  { id: 'corn', n: '옥수수', e: '🌽', seed: 1100, poop: 9, time: 200, sell: 2150, unlock: 25, d: '알알이 꽉 찼어요' },
  { id: 'berry', n: '딸기', e: '🍓', seed: 2800, poop: 12, time: 260, sell: 5300, unlock: 45, d: '달콤한 인기 과일' },
  { id: 'pumpkin', n: '호박', e: '🎃', seed: 6500, poop: 18, time: 340, sell: 12000, unlock: 75, d: '거름을 아주 좋아해요' },
  { id: 'melon', n: '멜론', e: '🍈', seed: 14000, poop: 24, time: 440, sell: 25000, unlock: 120, d: '선물용 고급 과일' },
  { id: 'sunflower', n: '황금 해바라기', e: '🌻', seed: 30000, poop: 35, time: 600, sell: 52000, unlock: 180, d: '해를 따라 도는 보물' }
];
const CROPMAP = {}; CROPS.forEach(c => { CROPMAP[c.id] = c; });
const PLOT_COST = [0, 0, 300, 1200, 5000, 20000, 60000, 150000];
const PLOT_FREE = 2;

// 날씨: grow 성장 배율, wet 밭이 저절로 젖음, pest 잡초·벌레 배율, w 뽑힐 비중
const WEATHERS = [
  { id: 'sun', n: '맑음', e: '☀️', grow: 1, wet: false, pest: 1, sky: 0x9ad0ff, w: 40, d: '보통 날씨예요' },
  { id: 'cloud', n: '흐림', e: '☁️', grow: 0.9, wet: false, pest: 0.5, sky: 0xaab8c8, w: 22, d: '조금 느리지만 벌레가 적어요' },
  { id: 'rain', n: '비', e: '🌧️', grow: 1.15, wet: true, pest: 0.8, sky: 0x6f8298, w: 20, d: '밭에 저절로 물이 줘져요' },
  { id: 'hot', n: '무더위', e: '🥵', grow: 1.35, wet: false, pest: 2, sky: 0xffd19a, w: 12, d: '빨리 자라지만 금방 마르고 벌레가 많아요' },
  { id: 'bow', n: '무지개', e: '🌈', grow: 1.6, wet: true, pest: 0, sky: 0xc9b8ff, w: 6, d: '행운의 날! 쑥쑥 자라요' }
];
const WMAP = {}; WEATHERS.forEach(w => { WMAP[w.id] = w; });

// 요리: need 재료, mul 재료값 배율, buff 먹었을 때 효과, unlock 누적 요리 수
const RECIPES = [
  { id: 'salad', n: '새싹 샐러드', e: '🥗', need: { sprout: 3 }, time: 20, mul: 1.4, unlock: 0, buff: { k: 'speed', v: 0.12, dur: 90 }, d: '몸이 가벼워져요' },
  { id: 'juice', n: '당근 주스', e: '🧃', need: { carrot: 2, sprout: 1 }, time: 30, mul: 1.45, unlock: 0, buff: { k: 'gold', v: 0.01, dur: 120 }, d: '황금 똥이 잘 보여요' },
  { id: 'soup', n: '토마토 수프', e: '🍲', need: { tomato: 2, carrot: 1 }, time: 45, mul: 1.5, unlock: 3, buff: { k: 'rate', v: 0.15, dur: 150 }, d: '친구들이 힘을 내요' },
  { id: 'popcorn', n: '팝콘', e: '🍿', need: { corn: 2 }, time: 40, mul: 1.5, unlock: 6, buff: { k: 'sell', v: 0.08, dur: 150 }, d: '손님이 즐거워해요' },
  { id: 'pizza', n: '채소 피자', e: '🍕', need: { tomato: 2, corn: 1, sprout: 2 }, time: 70, mul: 1.6, unlock: 10, buff: { k: 'sell', v: 0.12, dur: 180 }, d: '파티 분위기!' },
  { id: 'tart', n: '딸기 타르트', e: '🥧', need: { berry: 2, corn: 1 }, time: 80, mul: 1.6, unlock: 16, buff: { k: 'luck', v: 0.3, dur: 200 }, d: '희귀 똥이 잘 나와요' },
  { id: 'porridge', n: '호박죽', e: '🥣', need: { pumpkin: 2, carrot: 2 }, time: 95, mul: 1.65, unlock: 24, buff: { k: 'factory', v: 0.3, dur: 240 }, d: '공장이 빨라져요' },
  { id: 'parfait', n: '멜론 파르페', e: '🍨', need: { melon: 1, berry: 2 }, time: 110, mul: 1.7, unlock: 34, buff: { k: 'grow', v: 0.25, dur: 240 }, d: '작물이 쑥쑥 자라요' },
  { id: 'bento', n: '하수구 도시락', e: '🍱', need: { carrot: 3, tomato: 3, corn: 2 }, time: 100, mul: 1.7, unlock: 45, buff: { k: 'carry', v: 12, dur: 240 }, d: '가방이 12칸 커져요' },
  { id: 'cake', n: '생일 케이크', e: '🎂', need: { berry: 3, melon: 1, corn: 2 }, time: 150, mul: 1.75, unlock: 60, buff: { k: 'rate', v: 0.3, dur: 300 }, d: '친구들이 신났어요' },
  { id: 'feastpie', n: '왕호박 파이', e: '🥮', need: { pumpkin: 3, melon: 2 }, time: 180, mul: 1.8, unlock: 80, buff: { k: 'sell', v: 0.2, dur: 300 }, d: '장사가 대박나요' },
  { id: 'royal', n: '황금 정식', e: '👑', need: { sunflower: 1, melon: 1, pumpkin: 1, berry: 1 }, time: 240, mul: 1.9, unlock: 110, buff: { k: 'sell', v: 0.25, dur: 360 }, d: '전설의 요리' }
];
const RMAP = {}; RECIPES.forEach(r => { RMAP[r.id] = r; });
const STOVE_COST = [500, 9000, 80000];
const MASTERY_STEPS = [0, 3, 8, 18, 35, 60];

// 식당 손님: tip 팁 배율, wait 기다려 주는 초
const DINERS = [
  { n: '배고픈 학생', e: '🧑‍🎓', tip: 1.2, wait: 100, hi: '급식보다 맛있는 거 주세요!', ok: '최고예요!', bad: '학원 갈 시간이에요…' },
  { n: '할머니', e: '👵', tip: 1.25, wait: 150, hi: '아이고, 따뜻한 것 좀 주렴.', ok: '손맛이 좋구나.', bad: '다음에 또 오마.' },
  { n: '운동선수', e: '🏃', tip: 1.3, wait: 80, hi: '빨리 먹고 뛰어야 해요!', ok: '힘이 불끈!', bad: '출발 시간이야!' },
  { n: '화가', e: '🧑‍🎨', tip: 1.35, wait: 130, hi: '색이 예쁜 요리가 좋아요.', ok: '그림으로 남길게요.', bad: '영감이 사라졌어…' },
  { n: '요리 평론가', e: '🧐', tip: 1.6, wait: 90, hi: '실력을 한번 보지요.', ok: '별 다섯 개!', bad: '실망이군요.' },
  { n: '우주 비행사', e: '🧑‍🚀', tip: 1.45, wait: 120, hi: '지구 음식이 그리웠어요!', ok: '우주 최고의 맛!', bad: '로켓이 떠나요!' },
  { n: '마술사', e: '🧙', tip: 1.5, wait: 110, hi: '맛있는 마법을 부려 주게.', ok: '짠! 접시가 비었네.', bad: '펑! (사라진다)' },
  { n: '시장님', e: '🎩', tip: 1.7, wait: 100, hi: '소문 듣고 왔습니다.', ok: '우리 동네의 자랑이에요!', bad: '회의에 늦겠군요.' }
];

// 보물 탐험 유물: set 묶음, w 비중, floor 이 층부터 발견
const RELICS = [
  { id: 'boot', n: '낡은 장화', e: '🥾', set: 'worker', w: 20, floor: 1, d: '옛날 하수도 아저씨의 장화' },
  { id: 'helmet', n: '안전모', e: '⛑️', set: 'worker', w: 16, floor: 1, d: '아직도 튼튼해요' },
  { id: 'wrench', n: '녹슨 스패너', e: '🔧', set: 'worker', w: 14, floor: 2, d: '전설의 배관공이 쓰던 것' },
  { id: 'shell', n: '반짝 조개', e: '🐚', set: 'sea', w: 14, floor: 1, d: '바다까지 이어진 증거' },
  { id: 'bottle', n: '편지 든 병', e: '🍾', set: 'sea', w: 11, floor: 2, d: '"부가티를 꼭 사렴" 이라고 적혀 있다' },
  { id: 'anchor', n: '작은 닻', e: '⚓', set: 'sea', w: 9, floor: 3, d: '하수도에 배가 다녔다고?' },
  { id: 'coinold', n: '옛날 동전', e: '🪙', set: 'king', w: 9, floor: 2, d: '똥 장사의 조상이 남긴 돈' },
  { id: 'ring', n: '왕의 반지', e: '💍', set: 'king', w: 6, floor: 3, d: '왕도 하수구에 빠뜨렸어요' },
  { id: 'crown', n: '황금 왕관', e: '👑', set: 'king', w: 3, floor: 5, d: '똥의 왕국의 상징' },
  { id: 'tooth', n: '공룡 이빨', e: '🦷', set: 'dino', w: 8, floor: 2, d: '아주 큰 친구의 흔적' },
  { id: 'bonebig', n: '거대한 뼈', e: '🦴', set: 'dino', w: 6, floor: 4, d: '박물관에서 탐내요' },
  { id: 'eggrock', n: '알 화석', e: '🥚', set: 'dino', w: 3, floor: 5, d: '금방이라도 깨어날 듯' }
];
const RELMAP = {}; RELICS.forEach(r => { RELMAP[r.id] = r; });
const RELIC_SETS = [
  { id: 'worker', n: '배관공의 유산', e: '🛠️', k: 'factory', v: 0.2, d: '공장 속도 +20%' },
  { id: 'sea', n: '바다의 선물', e: '🌊', k: 'grow', v: 0.15, d: '작물 성장 +15%' },
  { id: 'king', n: '왕실의 보물', e: '🏰', k: 'sell', v: 0.12, d: '판매 값 +12%' },
  { id: 'dino', n: '백악기의 기억', e: '🦕', k: 'rate', v: 0.12, d: '친구 생산 +12%' }
];
const DIG_SIZE = 6;
const DIG_TOOLS = [
  { id: 'radar', n: '탐지기', e: '📡', price: 400, d: '숨은 보물 한 칸을 알려 줘요' },
  { id: 'bomb', n: '꼬마 폭죽', e: '🧨', price: 900, d: '고른 칸 주변 3×3 을 한 번에 파요' },
  { id: 'drink', n: '기운 음료', e: '🥤', price: 700, d: '체력 +6' }
];

// 연구: cost 는 레벨이 오를 때마다 곱해져요, req 먼저 필요한 연구
const RESEARCH = [
  { id: 'compost', b: 'farm', n: '발효 거름', e: '♨️', max: 3, cost: 6, k: 'grow', v: 0.1, d: '작물 성장 +10%' },
  { id: 'hose', b: 'farm', n: '긴 호스', e: '🚿', max: 2, cost: 8, k: 'water', v: 0.5, req: 'compost', d: '물이 50% 오래 가요' },
  { id: 'scare', b: 'farm', n: '허수아비', e: '🎃', max: 3, cost: 10, k: 'calm', v: 0.25, req: 'compost', d: '잡초·벌레 -25%' },
  { id: 'allwater', b: 'farm', n: '한 번에 돌보기', e: '🌦️', max: 1, cost: 30, k: 'all', v: 1, req: 'hose', d: '모두 물주기·모두 수확 버튼' },
  { id: 'knife', b: 'cook', n: '날쌘 칼질', e: '🔪', max: 3, cost: 7, k: 'cookspd', v: 0.12, d: '요리 속도 +12%' },
  { id: 'plating', b: 'cook', n: '예쁜 접시', e: '🍽️', max: 3, cost: 12, k: 'dishval', v: 0.06, req: 'knife', d: '요리 값 +6%' },
  { id: 'bench', b: 'cook', n: '푹신한 의자', e: '🪑', max: 2, cost: 9, k: 'patience', v: 0.25, req: 'knife', d: '손님이 25% 더 기다려요' },
  { id: 'taste', b: 'cook', n: '비밀 양념', e: '🧂', max: 2, cost: 22, k: 'buffdur', v: 0.3, req: 'plating', d: '요리 효과 시간 +30%' },
  { id: 'lung', b: 'dig', n: '튼튼한 체력', e: '❤️', max: 4, cost: 8, k: 'energy', v: 3, d: '탐험 체력 +3' },
  { id: 'lamp', b: 'dig', n: '밝은 손전등', e: '🔦', max: 1, cost: 20, k: 'lamp', v: 1, req: 'lung', d: '시작할 때 두 칸이 열려요' },
  { id: 'nose', b: 'dig', n: '보물 냄새', e: '👃', max: 3, cost: 14, k: 'relic', v: 0.25, req: 'lung', d: '유물 확률 +25%' },
  { id: 'rest', b: 'dig', n: '빠른 휴식', e: '🛌', max: 2, cost: 15, k: 'digrest', v: 0.25, req: 'lung', d: '탐험 대기 -25%' },
  { id: 'brand', b: 'biz', n: '상표 등록', e: '™️', max: 3, cost: 18, k: 'sell', v: 0.04, d: '판매 값 +4%' },
  { id: 'shelf', b: 'biz', n: '창고 선반', e: '🗄️', max: 3, cost: 12, k: 'wh', v: 30, d: '창고 +30칸' },
  { id: 'vitamin', b: 'biz', n: '친구 영양제', e: '💊', max: 3, cost: 20, k: 'rate', v: 0.05, req: 'brand', d: '친구 생산 +5%' },
  { id: 'study', b: 'biz', n: '연구 노트', e: '📓', max: 2, cost: 16, k: 'rp', v: 0.25, req: 'shelf', d: '연구 점수 +25%' }
];
const RESMAP = {}; RESEARCH.forEach(r => { RESMAP[r.id] = r; });
const RES_BRANCHES = [['farm', '🌱 텃밭'], ['cook', '🍳 식당'], ['dig', '⛏️ 탐험'], ['biz', '💼 장사']];

// 뒷마당 업적: k 는 기록 이름, r 돈, p 연구 점수
const LIFE_ACHS = [
  { id: 'h1', e: '🌱', n: '첫 수확', d: '작물 1번 수확', k: 'harvest', v: 1, r: 100, p: 2 },
  { id: 'h50', e: '🧑‍🌾', n: '부지런한 농부', d: '작물 50번 수확', k: 'harvest', v: 50, r: 5000, p: 8 },
  { id: 'h300', e: '🚜', n: '대농장 주인', d: '작물 300번 수확', k: 'harvest', v: 300, r: 60000, p: 25 },
  { id: 'star30', e: '⭐', n: '품평회 우승', d: '별 3개 작물 30번', k: 'perfectCrop', v: 30, r: 12000, p: 12 },
  { id: 'weed40', e: '🐛', n: '벌레 박사', d: '잡초·벌레 40번 치우기', k: 'weeds', v: 40, r: 3000, p: 8 },
  { id: 'c1', e: '🍳', n: '첫 요리', d: '요리 1번 완성', k: 'cooked', v: 1, r: 200, p: 2 },
  { id: 'c80', e: '👨‍🍳', n: '주방장', d: '요리 80번 완성', k: 'cooked', v: 80, r: 20000, p: 15 },
  { id: 'g10', e: '🛎️', n: '친절한 식당', d: '손님 10명 대접', k: 'served', v: 10, r: 1500, p: 5 },
  { id: 'g100', e: '🏵️', n: '줄 서는 맛집', d: '손님 100명 대접', k: 'served', v: 100, r: 50000, p: 25 },
  { id: 'eat20', e: '😋', n: '먹보 사장님', d: '요리 20번 직접 먹기', k: 'eaten', v: 20, r: 4000, p: 6 },
  { id: 'dig1', e: '⛏️', n: '첫 탐험', d: '탐험 1번 마치기', k: 'digs', v: 1, r: 300, p: 3 },
  { id: 'floor5', e: '🕳️', n: '깊은 곳까지', d: '지하 5층 도착', k: 'bestFloor', v: 5, r: 15000, p: 15 },
  { id: 'rel6', e: '🏺', n: '수집가', d: '유물 6종 찾기', k: 'relicKinds', v: 6, r: 10000, p: 10 },
  { id: 'rel12', e: '🏛️', n: '하수도 박물관장', d: '유물 12종 모두 찾기', k: 'relicKinds', v: 12, r: 150000, p: 40 },
  { id: 'res10', e: '🔬', n: '꼬마 과학자', d: '연구 10단계 완료', k: 'resLv', v: 10, r: 15000, p: 5 },
  { id: 'resall', e: '🧠', n: '똥 박사 학위', d: '모든 연구 완료', k: 'resLv', v: 40, r: 300000, p: 0 }
];

const LIFE_GUIDE = [
  ['🌱', '뒷마당 텃밭', '시작 위치에서 아래쪽(앞쪽)으로 내려가면 밭이 있어요. 씨앗값과 거름(똥)이 필요해요. 물을 주면 빨리 자라고 별이 늘어요.'],
  ['🌦️', '날씨', '날씨는 계속 바뀌어요. 비가 오면 물을 안 줘도 되고, 무지개가 뜨면 아주 빨리 자라요.'],
  ['🍳', '식당', '수확한 작물로 요리해요. 손님에게 대접하면 팁을 받고, 직접 먹으면 잠깐 특별한 효과가 생겨요.'],
  ['⛏️', '보물 탐험', '맨홀에서 지하를 파요. 숫자는 주변 8칸의 보물 수예요. 사다리를 찾으면 더 깊이 내려가요.'],
  ['🔬', '연구소', '수확·대접·탐험으로 연구 점수를 모아 영구 능력을 올려요. 환생해도 남아요.'],
  ['🔄', '환생과 뒷마당', '유물·연구·요리 숙련·기록은 남고, 밭·작물·요리·도구는 처음부터예요.']
];
