/* ============================================================
   🚪 100개의 문 — 확장 데이터: 야간 경비실 · 유령 사진첩 · 객실 수리 · 가짜 문 · 추격전 · 갈림길
   doors.js 보다 먼저 읽어요.
   ============================================================ */
'use strict';
const DOORS_DATA = {
  // ---------- 야간 경비실: 감시 카메라 위치 (x, y 는 지도 위 0~100 좌표) ----------
  cams: {
    lobby:    { n: '1층 로비',   x: 50, y: 8,  floor: '#4a3320', wall: '#7a5a3a', props: ['🛎️', '🪑', '🕰️'] },
    dining:   { n: '식당',       x: 20, y: 20, floor: '#3a2a20', wall: '#8a6a4a', props: ['🍽️', '🕯️', '🍷'] },
    ballroom: { n: '연회장',     x: 80, y: 20, floor: '#8a6a30', wall: '#6a1a3a', props: ['🎹', '🎻', '✨'] },
    kitchen:  { n: '주방',       x: 12, y: 44, floor: '#52606a', wall: '#a8b4b8', props: ['🍳', '🥄', '🧄'] },
    library:  { n: '도서관',     x: 82, y: 44, floor: '#3a2a1a', wall: '#5a3a20', props: ['📚', '🕯️', '🔖'] },
    laundry:  { n: '세탁실',     x: 50, y: 40, floor: '#46505a', wall: '#7a8a9a', props: ['🧺', '🧼', '🧦'] },
    hallL:    { n: '왼쪽 복도',  x: 24, y: 70, floor: '#4a2a20', wall: '#6a4a3a', props: ['🖼️', '🪴'], door: 'L' },
    hallR:    { n: '오른쪽 복도', x: 76, y: 70, floor: '#4a2a20', wall: '#6a4a3a', props: ['🖼️', '🧯'], door: 'R' },
    vent:     { n: '환기구',     x: 50, y: 66, floor: '#22262a', wall: '#3a4248', props: ['🕸️', '🔩'], door: 'V' }
  },
  doors: { L: '왼쪽 문', R: '오른쪽 문', V: '환기구 덮개' },
  // ---------- 밤 손님 5명: 저마다 막는 방법이 달라요 ----------
  guests: {
    blanket: { e: '👻', n: '담요 유령', color: '#e5e7eb', every: 5.2, wait: 6, knock: 3.5,
      routes: [['lobby', 'dining', 'kitchen', 'hallL'], ['lobby', 'ballroom', 'library', 'hallR']],
      tip: '문 앞까지 오면 그쪽 문을 닫아요. 잠깐 두드리다가 돌아가요.' },
    doll: { e: '🪆', n: '장난 인형', color: '#fca5a5', every: 4.0, wait: 5, knock: 2.5,
      routes: [['library', 'laundry', 'hallL'], ['dining', 'laundry', 'hallR']],
      tip: '카메라로 보고 있으면 얼음! 눈을 떼면 다시 움직여요.' },
    sock: { e: '🧦', n: '양말 도깨비', color: '#86efac', every: 6.0, wait: 5, knock: 2,
      routes: [['laundry', 'kitchen', 'vent'], ['laundry', 'library', 'vent']],
      tip: '환기구로만 들어와요. 환기구 덮개를 닫으면 돌아가요.' },
    pianist: { e: '🎩', n: '피아노 신사', color: '#c4b5fd', every: 2.6, wait: 5, knock: 4,
      routes: [['ballroom', 'library', 'hallR']],
      tip: '심심하면 연회장에서 나와요. 연회장 카메라에서 🎵 자장가를 틀어 주세요.' },
    cat: { e: '🐈‍⬛', n: '그림자 고양이', color: '#fbbf24', every: 7.0, wait: 999, knock: 0,
      routes: [['kitchen', 'hallL'], ['library', 'hallR']],
      tip: '복도에 앉아 전기를 핥아 먹어요. 그쪽 💡 불빛을 비추면 도망가요.' }
  },
  // ---------- 밤 구성 (손님별 장난 수준 0~10) ----------
  nights: [
    { t: '첫 출근', ai: { blanket: 3 }, gold: 120,
      call: '여보세요, 새로 온 경비원이죠? 담요 유령 손님이 밤마다 산책을 해요. 문 앞에 오면 살짝 문을 닫아 주면 돼요. 전기는 아껴 쓰고요!' },
    { t: '인형의 숨바꼭질', ai: { blanket: 3, doll: 4 }, gold: 180,
      call: '오늘은 장난 인형이 깨어났어요. 쑥스러움이 많아서 카메라로 보고 있으면 꼼짝도 안 해요.' },
    { t: '사라진 양말', ai: { blanket: 4, doll: 3, sock: 4 }, gold: 260,
      call: '세탁실 양말이 한 짝씩 없어져요. 범인은 환기구로 다녀요. 덮개를 잊지 마세요.' },
    { t: '연회장의 음악회', ai: { blanket: 4, doll: 4, sock: 3, pianist: 5 }, gold: 360,
      call: '피아노 신사가 돌아왔어요. 지루해지면 직접 인사하러 온답니다. 자장가를 자주 틀어 주세요.' },
    { t: '검은 고양이의 밤', ai: { blanket: 5, doll: 5, sock: 5, pianist: 4, cat: 5 }, gold: 500,
      call: '주방에 고양이 발자국이 있어요. 그 녀석은 전기를 좋아해요. 불빛을 싫어하니 비춰 주세요.' },
    { t: '개업 기념 대소동', ai: { blanket: 7, doll: 6, sock: 6, pianist: 6, cat: 6 }, gold: 800,
      call: '오늘은 호텔 생일이라 손님 모두가 들떴어요. 지금까지 배운 걸 전부 써야 해요. 아침에 케이크 먹읍시다!' }
  ],
  // ---------- 근무 별로 사는 경비실 장비 ----------
  gear: {
    battery: { e: '🔋', n: '큰 배터리',     max: 3, cost: [2, 3, 4], desc: '시작 전력 +8' },
    hinge:   { e: '🛢️', n: '기름 친 문',   max: 2, cost: [3, 4],    desc: '닫힌 문의 전력 소모 -15%' },
    lens:    { e: '🔎', n: '절전 카메라',   max: 2, cost: [2, 3],    desc: '카메라 전력 소모 -30%' },
    chime:   { e: '🔔', n: '문 앞 초인종', max: 1, cost: [4],       desc: '손님이 문 앞에 오면 소리와 함께 알려줘요' },
    box:     { e: '🎼', n: '태엽 오르골',   max: 2, cost: [3, 4],    desc: '자장가 효과 +25%' }
  },
  // ---------- 근무 중에 생기는 일 ----------
  calls: [
    { id: 'phone', e: '📞', t: '프런트 전화가 울려요',      btn: '받기',     power: 4,  say: '"수고 많아요! 예비 전지를 보냈어요."' },
    { id: 'snack', e: '🍪', t: '야식 쿠키가 도착했어요',    btn: '먹기',     power: 3,  say: '힘이 나서 발전기 손잡이를 돌렸어요.' },
    { id: 'fuse',  e: '⚡', t: '두꺼비집에서 소리가 나요',  btn: '고치기',   power: 6,  say: '헐거운 퓨즈를 꽉 끼웠어요.', fail: -5 },
    { id: 'noise', e: '📺', t: '화면이 지지직거려요',       btn: '안테나 톡', power: 0, say: '화면이 다시 또렷해졌어요.', static: 6 }
  ],
  // ---------- 유령 사진첩: 방에 가끔 나타나는 겁 많은 흔적들 ----------
  // move: bob 둥실 / drift 좌우 / peek 나타났다 사라짐 / shy 가까이 가면 숨음 / nap 웅크려야 보임 / spin 빙글
  snaps: [
    { id: 'bellboy', e: '🛎️', n: '꼬마 벨보이',   page: 0, rare: 1, move: 'bob',   themes: ['hall', 'bedroom'],        lore: '아직도 첫 손님의 가방을 기다려요.' },
    { id: 'teacup',  e: '🫖', n: '걷는 찻주전자', page: 0, rare: 1, move: 'drift', themes: ['hall', 'kitchen'],        lore: '식기 전에 마셔 달라고 따라다녀요.' },
    { id: 'pillow',  e: '🛏️', n: '낮잠 베개',     page: 0, rare: 1, move: 'nap',   themes: ['bedroom', 'nursery'],     lore: '몸을 낮추면 코 고는 모습이 보여요.' },
    { id: 'bookworm',e: '🐛', n: '책벌레 학자',   page: 0, rare: 1, move: 'peek',  themes: ['library', 'attic'],       lore: '마지막 쪽을 찾느라 백 년째예요.' },
    { id: 'sprout',  e: '🌱', n: '수줍은 새싹',   page: 0, rare: 1, move: 'shy',   themes: ['green', 'hall'],          lore: '너무 가까이 가면 흙 속으로 숨어요.' },
    { id: 'boxcat',  e: '📦', n: '상자 속 고양이', page: 0, rare: 1, move: 'peek', themes: ['storage', 'basement'],    lore: '상자만 있으면 어디든 집이래요.' },
    { id: 'chef',    e: '👨‍🍳', n: '밤참 요정',     page: 1, rare: 2, move: 'drift', themes: ['kitchen', 'ballroom'],    lore: '몰래 간을 보다가 들키곤 해요.' },
    { id: 'duck',    e: '🦆', n: '욕조의 오리',   page: 1, rare: 2, move: 'spin',  themes: ['bathroom', 'basement'],   lore: '빙글빙글 도는 것이 취미예요.' },
    { id: 'robot',   e: '🤖', n: '태엽 청소부',   page: 1, rare: 2, move: 'drift', themes: ['nursery', 'lab'],         lore: '태엽이 풀려도 빗자루는 놓지 않아요.' },
    { id: 'painter', e: '🎨', n: '액자 밖 화가',  page: 1, rare: 2, move: 'peek',  themes: ['gallery', 'mirror'],      lore: '자기 초상화만 아직 못 그렸어요.' },
    { id: 'choir',   e: '🕊️', n: '아침의 비둘기', page: 1, rare: 2, move: 'bob',   themes: ['chapel', 'green'],        lore: '해가 뜨는 시간을 알려 준대요.' },
    { id: 'mouse',   e: '🐭', n: '치즈 탐험가',   page: 1, rare: 2, move: 'shy',   themes: ['basement', 'storage', 'kitchen'], lore: '지도에 치즈 위치만 가득해요.' },
    { id: 'dancer',  e: '💃', n: '왈츠의 그림자', page: 2, rare: 3, move: 'spin',  themes: ['ballroom', 'casino'],     lore: '마지막 춤 상대를 기다려요.' },
    { id: 'owl',     e: '🦉', n: '다락의 현자',   page: 2, rare: 3, move: 'nap',   themes: ['attic', 'library'],       lore: '낮게 다가가야 눈을 떠요.' },
    { id: 'slime',   e: '🫧', n: '실험실 말랑이', page: 2, rare: 3, move: 'drift', themes: ['lab', 'bathroom'],        lore: '실패작이라지만 가장 행복해 보여요.' },
    { id: 'dice',    e: '🎲', n: '행운의 주사위', page: 2, rare: 3, move: 'spin',  themes: ['casino', 'hall'],         lore: '언제나 6이 나오길 바라요.' },
    { id: 'moon',    e: '🌙', n: '거울 속 초승달', page: 2, rare: 3, move: 'peek', themes: ['mirror', 'bedroom'],      lore: '거울에만 뜨는 달이에요.' },
    { id: 'manager', e: '🎖️', n: '옛 지배인',     page: 2, rare: 3, move: 'shy',   themes: ['gallery', 'chapel', 'hall'], lore: '호텔이 다시 환해지길 기다리고 있어요.' }
  ],
  snapPages: [
    { n: '1권 · 호텔의 아침', gold: 250 },
    { n: '2권 · 오후의 소동', gold: 600 },
    { n: '3권 · 깊은 밤의 비밀', gold: 1200 }
  ],
  // ---------- 객실 수리 ----------
  fixKinds: {
    lamp:  { e: '💡', n: '전등 배선', how: '칸을 누르면 자신과 위·아래·양옆이 함께 바뀌어요. 모두 켜면 성공!' },
    pipe:  { e: '🚰', n: '배관 연결', how: '칸을 눌러 관을 돌려요. 💧에서 모든 관에 물이 새지 않고 닿으면 성공!' },
    frame: { e: '🖼️', n: '액자 맞추기', how: '빈칸 옆의 조각을 눌러 밀어요. 숫자를 순서대로 놓으면 성공!' }
  },
  // size: 판 크기, mix: 섞는 횟수 (배관은 크기만 사용)
  fixChapters: [
    { n: '101호 · 신혼부부의 방', story: '결혼기념일에 다시 오겠다는 편지가 왔어요.', bonus: 200,
      lamp: [[3, 2], [3, 3], [3, 4], [3, 5]], pipe: [3, 3, 4, 4], frame: [[3, 6], [3, 10], [3, 14], [3, 18]] },
    { n: '202호 · 화가의 작업실', story: '밤새 그림을 그리던 손님이 불편해하고 있어요.', bonus: 450,
      lamp: [[4, 4], [4, 5], [4, 6], [4, 7]], pipe: [4, 5, 5, 5], frame: [[3, 24], [3, 30], [4, 14], [4, 20]] },
    { n: '펜트하우스 · 첫 주인의 방', story: '아무도 열지 않던 방에서 물소리가 들려요.', bonus: 900,
      lamp: [[5, 5], [5, 7], [5, 9], [5, 11]], pipe: [5, 6, 6, 6], frame: [[4, 28], [4, 36], [4, 44], [4, 56]] }
  ],
  // ---------- 가짜 문 (Dupe): 다음 번호가 적힌 문만 진짜예요 ----------
  dupe: {
    first: 6, chance: 18, slots: [-4.4, 0, 4.4], width: 2.8, bite: 30, reward: 12,
    lines: ['문 너머에서 키득거리는 소리가 나요…', '세 개의 문… 번호를 잘 보세요.', '어느 문이 진짜일까요? 지금 방 번호를 떠올려 보세요.', '한 문만 다음 번호예요. 서두르지 마세요.']
  },
  // ---------- 추격전: 그림자를 피해 방 3개를 달려요 ----------
  chase: {
    zones: [14, 36, 66, 84], len: 3, speed: 3.2, catchDmg: 28, reward: 90,
    // z 는 방 안 위치(0~24). block = 쓰러진 가구(x0~x1), beam = 웅크려야 지나는 들보, slime = 끈끈이, fire = 불
    layouts: [
      [{ t: 'block', x0: -7, x1: 1.6, z: 7 }, { t: 'beam', z: 13 }, { t: 'block', x0: -1.6, x1: 7, z: 18 }],
      [{ t: 'beam', z: 6 }, { t: 'block', x0: -2.6, x1: 2.6, z: 12 }, { t: 'fire', x: -4.6, z: 16, r: 1.5 }, { t: 'slime', x: 3.6, z: 18, r: 1.8 }],
      [{ t: 'block', x0: -7, x1: -2, z: 9 }, { t: 'block', x0: 2, x1: 7, z: 9 }, { t: 'slime', x: 0, z: 13, r: 1.6 }, { t: 'beam', z: 18 }],
      [{ t: 'block', x0: -1.5, x1: 7, z: 6 }, { t: 'fire', x: -4, z: 11, r: 1.4 }, { t: 'block', x0: -7, x1: 1.5, z: 16 }, { t: 'beam', z: 20 }],
      [{ t: 'fire', x: 0, z: 7, r: 1.7 }, { t: 'beam', z: 11 }, { t: 'slime', x: -3.5, z: 15, r: 2 }, { t: 'block', x0: -0.5, x1: 7, z: 19 }],
      [{ t: 'block', x0: -3, x1: 3, z: 6 }, { t: 'beam', z: 12 }, { t: 'fire', x: 4.2, z: 15, r: 1.5 }, { t: 'fire', x: -4.2, z: 18, r: 1.5 }],
      // swing = 좌우로 흔들리는 통나무, drop = 다가가면 그림자가 생기고 떨어지는 샹들리에
      [{ t: 'swing', z: 8, phase: 0 }, { t: 'beam', z: 13 }, { t: 'swing', z: 18, phase: 2.4 }],
      [{ t: 'drop', x: 0, z: 8 }, { t: 'drop', x: -3.5, z: 12 }, { t: 'drop', x: 3.5, z: 12 }, { t: 'block', x0: -7, x1: -1, z: 17 }, { t: 'drop', x: 3, z: 19 }],
      [{ t: 'block', x0: -0.8, x1: 7, z: 6 }, { t: 'swing', z: 11, phase: 1.2 }, { t: 'drop', x: -3, z: 15 }, { t: 'slime', x: 2.5, z: 18, r: 1.8 }]
    ]
  },
  // ---------- 숨기: 심장 박동과 숨바꼭질 귀신 (Hide) ----------
  hide: { calmNeed: 3, calmMax: 6, warnAt: 9, pushAt: 15, calmExtra: 4, pushDmg: 12 },
  // ---------- 구간 성적표: 방 10개마다 별 3개까지 ----------
  sector: {
    par: [75, 80, 90, 95, 105, 105, 110, 115, 120, 140],
    names: ['현관 복도', '손님 객실', '별관', '지하 통로', '서관', '대연회장', '동관', '다락 회랑', '거울 별채', '마지막 복도']
  },
  // ---------- 특별한 방: 번개 타일 길 · 잠든 거인 ----------
  special: { first: 8, chance: 22, types: ['tiles', 'sleeper'] },
  tiles: {
    cols: 5, rows: 5, z0: 6, depth: 2.4, showFor: 4.5, zap: 9, reward: 35, itemChance: 0.35,
    items: ['bandage', 'vitamin', 'flare', 'apple', 'lighter']
  },
  sleeper: {
    wake: 100, bite: 28, reward: 40, radius: 11, walk: 34, sneak: 3, calm: 22, board: 30, boardSneak: 9,
    // 삐걱대는 마룻바닥 위치 [x, z] 와 거인이 눕는 쪽
    layouts: [
      { side: 1,  boards: [[-1, 7], [-4, 11], [0.5, 13], [-2.5, 17], [3, 19], [-5, 5]] },
      { side: -1, boards: [[1, 6], [3.5, 10], [-0.5, 12], [2, 15], [-3, 19], [5, 17]] },
      { side: 1,  boards: [[-3, 6], [0, 9], [-5, 13], [-1, 15], [-3.5, 20], [1.5, 18]] },
      { side: -1, boards: [[0, 7], [4.5, 8], [1.5, 12], [5, 14], [0.5, 17], [3, 21]] }
    ]
  },
  // ---------- 갈림길: 정해진 방에서 다음 구간의 길을 골라요 ----------
  routes: {
    at: [20, 45, 70], len: 6,
    list: {
      quiet:    { e: '🤫', n: '조용한 복도', good: '위협이 절반만 와요', bad: '골드 -20%', gold: 0.8, end: 0 },
      dark:     { e: '🕯️', n: '어두운 지름길', good: '골드 +60%', bad: '등불이 거의 꺼져 있어요', gold: 1.6, end: 60 },
      treasure: { e: '🧰', n: '보물 회랑', good: '방마다 상자가 하나 더', bad: '상자 속에 무언가 있을지도…', gold: 1, end: 0 },
      nurse:    { e: '🩹', n: '응급 통로', good: '방마다 체력 +8', bad: '골드 -10%', gold: 0.9, end: 0 },
      loud:     { e: '🥁', n: '소란스러운 홀', good: '골드 +30% · 통과하면 💰 보너스', bad: '위협이 훨씬 자주 와요', gold: 1.3, end: 220 }
    }
  }
};
