/* ============================================================
   🌱 정원 가꾸기 — 자료 모음: 뿌리 동굴 · 조경 의뢰 · 밭 연구소
   garden.js 보다 먼저 불러와요. 여기에는 화면이나 저장을 건드리지 않는
   자료와 계산 규칙만 둬요.
   ============================================================ */
'use strict';
window.GARDEN_DATA = (function () {
  // ---------- 뿌리 동굴: 지층 ----------
  // from: 시작 층, rock: 단단한 칸 비율, foes: 나오는 생물, loot: 캘 수 있는 재료의 가중치
  const ZONES = [
    {
      id: 'soil', n: '부드러운 흙층', e: '🟤', from: 1, color: '#8a5a32', rock: 0.12, foes: ['grub', 'mole'], money: 900,
      loot: { wood: 6, stone: 2, pollen: 1, gem: 0 }, buff: 'grow', buffText: '작물 성장 +3%',
      relics: [['seedjar', '옛 씨앗 단지', '🏺'], ['spade', '녹슨 모종삽', '🥄'], ['button', '농부의 단추', '🔘'], ['coin', '흙 묻은 동전', '🪙']],
      guard: { n: '대장 두더지', e: '🐹', hp: 6, dmg: 2, glow: 20 }
    },
    {
      id: 'rock', n: '자갈 바위층', e: '🪨', from: 5, color: '#5d646e', rock: 0.3, foes: ['mole', 'spider', 'packrat'], money: 2600,
      loot: { wood: 2, stone: 7, pollen: 1, gem: 1 }, buff: 'sell', buffText: '판매가 +3%',
      relics: [['fossil', '나뭇잎 화석', '🍂'], ['pickhead', '곡괭이 날', '⛏️'], ['shell', '바위 속 조개', '🐚'], ['bell', '작은 광부 종', '🔔']],
      guard: { n: '바위 거북', e: '🐢', hp: 10, dmg: 2, glow: 35 }
    },
    {
      id: 'shroom', n: '버섯 숲 동굴', e: '🍄', from: 9, color: '#6a4a7a', rock: 0.2, foes: ['spider', 'puff', 'frogling'], money: 7000,
      loot: { wood: 4, stone: 2, pollen: 6, gem: 1 }, buff: 'haul', buffText: '동굴 재료 +20%',
      relics: [['spore', '빛나는 포자병', '🧴'], ['umbrella', '버섯 우산', '☂️'], ['flute', '속 빈 피리', '🪈'], ['diary', '탐험가 일기', '📔']],
      guard: { n: '왕버섯 지킴이', e: '🍄', hp: 14, dmg: 3, glow: 55 }
    },
    {
      id: 'crystal', n: '수정 회랑', e: '🔮', from: 13, color: '#2f6a8a', rock: 0.36, foes: ['bat', 'packrat', 'golem'], money: 18000,
      loot: { wood: 1, stone: 4, pollen: 2, gem: 5 }, buff: 'stamina', buffText: '동굴 기력 +4',
      relics: [['prism', '무지개 프리즘', '🔷'], ['mirror', '수정 거울', '🪞'], ['crown', '지하 화관', '👑'], ['hourglass', '모래시계', '⏳']],
      guard: { n: '수정 골렘', e: '🗿', hp: 20, dmg: 3, glow: 80 }
    },
    {
      id: 'star', n: '별뿌리 심연', e: '🌌', from: 17, color: '#23245c', rock: 0.3, foes: ['bat', 'golem', 'wisp'], money: 45000,
      loot: { wood: 3, stone: 3, pollen: 4, gem: 6 }, buff: 'sell', buffText: '판매가 +3%',
      relics: [['starseed', '별의 씨앗', '🌟'], ['root', '세계수 잔뿌리', '🌿'], ['meteor', '식은 운석', '☄️'], ['lantern', '처음의 등불', '🏮']],
      guard: { n: '심연의 뿌리용', e: '🐉', hp: 28, dmg: 4, glow: 130 }
    }
  ];
  // ---------- 뿌리 동굴: 생물 ----------
  // dmg: 쫓아낼 때 드는 기력, trait: 칸을 열었을 때 생기는 특별한 일
  const FOES = {
    grub: { n: '통통 굼벵이', e: '🐛', dmg: 2, trait: '', tip: '느릿느릿해서 쫓기 쉬워요.' },
    mole: { n: '길막 두더지', e: '🦫', dmg: 3, trait: '', tip: '길을 단단히 막고 있어요.' },
    spider: { n: '거미', e: '🕷️', dmg: 2, trait: 'web', tip: '만나면 거미줄 때문에 다음 3번은 기력이 1씩 더 들어요.' },
    packrat: { n: '보따리쥐', e: '🐀', dmg: 2, trait: 'steal', tip: '만나면 주운 재료를 하나 슬쩍해요. 쫓으면 두 개로 돌려줘요.' },
    puff: { n: '포자 풍선', e: '🎈', dmg: 1, trait: 'fog', tip: '터지며 주변의 숫자 힌트를 가려요.' },
    frogling: { n: '동굴 개구리', e: '🐸', dmg: 3, trait: '', tip: '펄쩍 뛰어 길을 막아요.' },
    bat: { n: '박쥐 떼', e: '🦇', dmg: 2, trait: 'bite', tip: '마주치자마자 기력 1을 빼앗아요.' },
    golem: { n: '꼬마 골렘', e: '🧱', dmg: 5, trait: '', tip: '아주 단단해요. 장화가 좋을수록 유리해요.' },
    wisp: { n: '도깨비불', e: '👻', dmg: 4, trait: 'web', tip: '홀리면 다음 3번은 기력이 1씩 더 들어요.' }
  };
  // ---------- 뿌리 동굴: 장비 (빛돌 + 재료) ----------
  const GEARS = [
    { id: 'pick', n: '곡괭이', e: '⛏️', max: 4, desc: '단단한 칸의 기력 소모가 줄고 지킴이에게 주는 힘이 커져요', glow: [15, 40, 90, 180], mat: 'stone', qty: [6, 14, 28, 50] },
    { id: 'pack', n: '도시락 배낭', e: '🎒', max: 4, desc: '단계마다 시작 기력 +4', glow: [12, 35, 80, 150], mat: 'wood', qty: [8, 18, 34, 60] },
    { id: 'boot', n: '튼튼한 장화', e: '🥾', max: 3, desc: '생물을 쫓을 때 드는 기력 -1', glow: [25, 70, 160], mat: 'pollen', qty: [5, 12, 26] },
    { id: 'lamp', n: '반딧불 랜턴', e: '🔦', max: 2, desc: '층에 들어설 때 더 넓게 밝혀요', glow: [30, 110], mat: 'gem', qty: [2, 7] }
  ];
  // ---------- 뿌리 동굴: 소모품 ----------
  const ITEMS = [
    { id: 'flare', n: '반짝 가루', e: '✨', glow: 8, desc: '고른 칸과 그 주변 9칸 속을 비춰 봐요' },
    { id: 'compass', n: '뿌리 나침반', e: '🧭', glow: 10, desc: '계단이 있는 칸을 알려 줘요' },
    { id: 'snack', n: '말린 과일', e: '🍘', glow: 6, desc: '기력 +8' }
  ];
  // ---------- 뿌리 동굴: 갈림길 사건 ----------
  // 선택지: cost(기력), need(재료), get(재료·빛돌·기력), chance(성공 확률), ok/no(결과 글)
  const EVENTS = [
    {
      id: 'worm', e: '🪱', t: '길 잃은 지렁이가 흙더미에 깔려 있어요.', picks: [
        { n: '흙을 치워 준다', cost: 2, get: { pollen: 3, glow: 4 }, ok: '지렁이가 고맙다며 꽃가루를 나눠 줬어요.' },
        { n: '조용히 지나간다', cost: 0, get: {}, ok: '지렁이는 스스로 빠져나가는 중이에요.' }
      ]
    },
    {
      id: 'cart', e: '🛒', t: '녹슨 광차가 선로 위에 멈춰 있어요.', picks: [
        { n: '힘껏 밀어 본다', cost: 3, chance: 0.65, get: { stone: 8, glow: 6 }, ok: '광차 밑에 돌이 가득했어요!', no: '꿈쩍도 하지 않아요. 힘만 들었어요.' },
        { n: '바퀴 틀만 챙긴다', cost: 1, get: { wood: 3 }, ok: '쓸 만한 나무판을 얻었어요.' }
      ]
    },
    {
      id: 'pool', e: '💧', t: '푸르게 빛나는 웅덩이가 있어요.', picks: [
        { n: '발을 담그고 쉰다', cost: 0, get: { stamina: 6 }, ok: '시원해서 기운이 돌아왔어요.' },
        { n: '바닥을 더듬는다', cost: 2, chance: 0.5, get: { gem: 2, glow: 8 }, ok: '수정 조각을 건져 올렸어요!', no: '미끄러운 이끼뿐이었어요.' }
      ]
    },
    {
      id: 'song', e: '🎶', t: '벽 너머에서 흥얼거리는 노랫소리가 들려요.', picks: [
        { n: '같이 노래한다', cost: 1, chance: 0.75, get: { glow: 14 }, ok: '반딧불이 모여들어 빛돌을 남겼어요.', no: '노래가 뚝 그쳤어요. 부끄럼이 많네요.' },
        { n: '귀 기울여 듣는다', cost: 0, get: { stamina: 3 }, ok: '마음이 편안해졌어요.' }
      ]
    },
    {
      id: 'trade', e: '🧝', t: '뿌리 요정이 바꿔 가자며 손을 내밀어요.', picks: [
        { n: '나무 4개를 건넨다', cost: 0, need: { wood: 4 }, get: { gem: 1, glow: 5 }, ok: '요정이 수정 조각을 건넸어요.' },
        { n: '돌 6개를 건넨다', cost: 0, need: { stone: 6 }, get: { pollen: 5, glow: 5 }, ok: '요정이 꽃가루 주머니를 줬어요.' },
        { n: '다음에 하자고 한다', cost: 0, get: {}, ok: '요정이 손을 흔들었어요.' }
      ]
    },
    {
      id: 'bridge', e: '🌉', t: '낡은 뿌리 다리 건너에 상자가 보여요.', picks: [
        { n: '살금살금 건넌다', cost: 2, chance: 0.6, get: { gem: 1, wood: 4, glow: 12 }, ok: '무사히 건너 상자를 열었어요!', no: '다리가 흔들려 되돌아왔어요.' },
        { n: '밧줄을 묶고 건넌다', cost: 1, need: { wood: 3 }, get: { gem: 1, glow: 10 }, ok: '안전하게 상자를 가져왔어요.' },
        { n: '그만둔다', cost: 0, get: {}, ok: '안전이 제일이에요.' }
      ]
    }
  ];

  // ---------- 조경 의뢰: 조각 ----------
  // base: 놓기만 해도 받는 점수, adj: 상하좌우 이웃에 따른 점수, flower: 꽃 무리
  const PIECES = {
    tulip: { n: '튤립', e: '🌷', c: 0xff5a7a, base: 2, flower: true, adj: { tulip: 1 }, tip: '튤립끼리 붙으면 +1' },
    rose: { n: '장미', e: '🌹', c: 0xd01838, base: 3, flower: true, adj: { path: 2, rose: -2 }, tip: '돌길 옆 +2, 장미끼리는 -2' },
    sunf: { n: '해바라기', e: '🌻', c: 0xffc820, base: 2, flower: true, top: 4, adj: {}, tip: '맨 윗줄(햇볕 자리)에서 +4' },
    lav: { n: '라벤더', e: '💐', c: 0x9a70e0, base: 2, flower: true, adj: { bench: 2, rose: 1 }, tip: '벤치 옆 +2, 장미 옆 +1' },
    tree: { n: '나무', e: '🌳', c: 0x2f8a3a, base: 3, edge: 2, adj: { flower: -1 }, tip: '가장자리 +2, 이웃 꽃에는 그늘 -1' },
    pond: { n: '연못', e: '💧', c: 0x3aa0ff, base: 1, adj: { flower: 1, pond: -1 }, tip: '이웃 꽃마다 +1, 연못끼리 -1' },
    path: { n: '돌길', e: '🟫', c: 0xb09a80, base: 0, adj: { path: 1 }, tip: '돌길이 이어지면 +1' },
    bench: { n: '벤치', e: '🪑', c: 0x9a6a3a, base: 1, adj: { pond: 3, tree: 2 }, tip: '연못 옆 +3, 나무 옆 +2' },
    mush: { n: '버섯', e: '🍄', c: 0xe86a4a, base: 1, adj: { tree: 3 }, tip: '나무 그늘 옆 +3' },
    lamp: { n: '정원등', e: '🏮', c: 0xffe080, base: 1, adj: {}, diag: 2, tip: '대각선에 있는 꽃마다 +2' }
  };
  const around = (i, n, steps) => {
    const x = i % n, y = Math.floor(i / n), out = [];
    steps.forEach(([dx, dy]) => {
      const a = x + dx, b = y + dy;
      if (a >= 0 && a < n && b >= 0 && b < n) out.push(b * n + a);
    });
    return out;
  };
  const SIDE = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  const sides = (i, n) => around(i, n, SIDE);
  const diags = (i, n) => around(i, n, DIAG);
  // 칸 하나의 점수
  function cellScore(board, n, i) {
    const p = PIECES[board[i]];
    if (!p) return 0;
    let s = p.base;
    sides(i, n).forEach(j => {
      const q = PIECES[board[j]];
      if (!q) return;
      s += p.adj[board[j]] || 0;
      if (q.flower) s += p.adj.flower || 0;
    });
    const x = i % n, y = Math.floor(i / n);
    if (p.top && y === 0) s += p.top;
    if (p.edge && (x === 0 || y === 0 || x === n - 1 || y === n - 1)) s += p.edge;
    if (p.diag) diags(i, n).forEach(j => { if (PIECES[board[j]] && PIECES[board[j]].flower) s += p.diag; });
    return s;
  }
  const boardScore = (board, n) => board.reduce((a, v, i) => a + cellScore(board, n, i), 0);
  const where = (board, id) => board.reduce((a, v, i) => (v === id ? a.concat(i) : a), []);
  const pname = id => PIECES[id].e + PIECES[id].n;
  // ---------- 조경 의뢰: 손님의 조건 ----------
  // 조건마다 ok(검사)와 text(설명)가 있어요
  const RULES = {
    min: { text: (a, k) => pname(a) + ' ' + k + '개 이상', ok: (b, n, a, k) => where(b, a).length >= k },
    max: { text: (a, k) => pname(a) + ' ' + k + '개 이하', ok: (b, n, a, k) => where(b, a).length <= k },
    apart: { text: (a, c) => pname(a) + '와(과) ' + pname(c) + '은(는) 붙이지 않기', ok: (b, n, a, c) => where(b, a).every(i => sides(i, n).every(j => b[j] !== c)) },
    touch: {
      text: (a, c, k) => pname(a) + ' 옆에 ' + pname(c) + ' 붙이기 ' + k + '곳',
      ok: (b, n, a, c, k) => where(b, a).reduce((t, i) => t + sides(i, n).filter(j => b[j] === c).length, 0) >= k
    },
    corner: {
      text: (a, k) => '모서리 ' + k + '곳에 ' + pname(a),
      ok: (b, n, a, k) => [0, n - 1, n * (n - 1), n * n - 1].filter(i => b[i] === a).length >= k
    },
    center: {
      text: a => '한가운데에 ' + pname(a),
      ok: (b, n, a) => b[Math.floor(n / 2) * n + Math.floor(n / 2)] === a
    },
    line: {
      text: (a, k) => pname(a) + ' ' + k + '개를 한 줄로(가로나 세로)',
      ok: (b, n, a, k) => [[1, 0], [0, 1]].some(([dx, dy]) => where(b, a).some(i => {
        for (let s = 0; s < k; s++) {
          const x = i % n + dx * s, y = Math.floor(i / n) + dy * s;
          if (x >= n || y >= n || b[y * n + x] !== a) return false;
        }
        return true;
      }))
    },
    link: {
      text: a => pname(a) + ' 전부 하나로 이어지게(3개 이상)',
      ok: (b, n, a) => {
        const all = where(b, a);
        if (all.length < 3) return false;
        const seen = new Set([all[0]]), todo = [all[0]];
        while (todo.length) sides(todo.pop(), n).forEach(j => { if (b[j] === a && !seen.has(j)) { seen.add(j); todo.push(j); } });
        return seen.size === all.length;
      }
    },
    kinds: { text: k => '서로 다른 종류 ' + k + '가지 이상', ok: (b, n, k) => new Set(b.filter(v => PIECES[v])).size >= k },
    empty: { text: k => '빈 칸 ' + k + '곳 이상 남기기', ok: (b, n, k) => b.filter(v => !v).length >= k },
    mirror: {
      text: () => '좌우가 똑같은 모양',
      ok: (b, n) => b.some(v => PIECES[v]) && b.every((v, i) => v === b[Math.floor(i / n) * n + (n - 1 - i % n)])
    }
  };
  const ruleOk = (board, n, r) => RULES[r[0]].ok(board, n, ...r.slice(1));
  const ruleText = r => RULES[r[0]].text(...r.slice(1));

  // ---------- 조경 의뢰: 손님 ----------
  // size: 한 변의 칸 수, inv: 쓸 수 있는 조각, rocks: 못 쓰는 바위 칸, star: 별 2개·3개에 필요한 점수
  const CLIENTS = [
    { id: 'c01', who: '봄 할아버지', e: '👴', say: '튤립이 옹기종기 모인 작은 화단을 부탁하네.', size: 3, inv: { tulip: 6, path: 3 }, rocks: [], req: [['min', 'tulip', 4]] },
    { id: 'c02', who: '꼬마 미나', e: '👧', say: '장미길을 걷고 싶어요! 장미끼리는 싸우니까 떼어 주세요.', size: 3, inv: { rose: 4, path: 5 }, rocks: [], req: [['min', 'rose', 3], ['apart', 'rose', 'rose']] },
    { id: 'c03', who: '해님 아주머니', e: '👒', say: '아침마다 해바라기가 줄지어 인사하면 좋겠어요.', size: 3, inv: { sunf: 4, tulip: 4, path: 2 }, rocks: [4], req: [['line', 'sunf', 3]] },
    { id: 'c04', who: '낚시꾼 두리', e: '🎣', say: '연못가에 앉아 쉴 벤치가 꼭 필요해.', size: 3, inv: { pond: 2, bench: 3, tulip: 3, tree: 2 }, rocks: [], req: [['touch', 'bench', 'pond', 2], ['empty', 1]] },
    { id: 'c05', who: '버섯 박사', e: '🧑‍🔬', say: '나무 그늘 아래의 버섯 연구장을 만들어 주게.', size: 3, inv: { tree: 3, mush: 5, path: 2 }, rocks: [2], req: [['min', 'mush', 3], ['touch', 'mush', 'tree', 3]] },
    { id: 'c06', who: '요리사 루미', e: '👩‍🍳', say: '향긋한 라벤더 옆에서 차를 마시고 싶어요.', size: 4, inv: { lav: 6, bench: 3, rose: 3, path: 4 }, rocks: [5], req: [['touch', 'bench', 'lav', 3], ['min', 'rose', 2]] },
    { id: 'c07', who: '우체부 소리', e: '📮', say: '편지 배달길이 끊기지 않는 돌길 정원이요!', size: 4, inv: { path: 7, rose: 4, tulip: 4 }, rocks: [0, 15], req: [['link', 'path'], ['min', 'path', 5], ['min', 'rose', 3]] },
    { id: 'c08', who: '화가 물감', e: '🧑‍🎨', say: '색이 다양해야 그릴 맛이 나지. 다섯 가지는 넣어 줘.', size: 4, inv: { tulip: 4, rose: 3, sunf: 3, lav: 3, pond: 2, tree: 2 }, rocks: [6, 9], req: [['kinds', 5]] },
    { id: 'c09', who: '등대지기', e: '🧓', say: '모서리엔 바람막이 나무를, 그 안쪽엔 길 밝힐 등불을 부탁하네.', size: 4, inv: { tree: 4, lamp: 3, tulip: 6, lav: 3 }, rocks: [], req: [['corner', 'tree', 3], ['min', 'lamp', 2]] },
    { id: 'c10', who: '쌍둥이 형제', e: '👬', say: '우리처럼 좌우가 똑같은 정원이어야 해!', size: 4, inv: { tulip: 6, rose: 4, path: 6, pond: 2 }, rocks: [], req: [['mirror'], ['min', 'rose', 2], ['min', 'tulip', 4]] },
    { id: 'c11', who: '명상 스님', e: '🧘', say: '비움이 있어야 쉼이 있는 법이지요.', size: 4, inv: { tree: 3, pond: 2, bench: 2, mush: 3, path: 4 }, rocks: [3], req: [['empty', 5], ['touch', 'bench', 'tree', 1], ['touch', 'bench', 'pond', 1]] },
    { id: 'c12', who: '양봉가', e: '🐝', say: '벌들이 좋아하게 꽃을 잔뜩, 나무 그늘은 꽃에 닿지 않게요.', size: 4, inv: { tulip: 5, lav: 4, sunf: 4, tree: 3, path: 4 }, rocks: [10], req: [['apart', 'tree', 'tulip'], ['apart', 'tree', 'lav'], ['apart', 'tree', 'sunf'], ['min', 'tree', 2]] },
    { id: 'c13', who: '마을 이장', e: '🧑‍💼', say: '광장 한가운데 연못을 두고 벤치를 둘러 주시게.', size: 5, inv: { pond: 1, bench: 5, tulip: 6, rose: 4, path: 8, tree: 4 }, rocks: [1, 23], req: [['center', 'pond'], ['touch', 'pond', 'bench', 2], ['min', 'tree', 3]] },
    { id: 'c14', who: '발레 선생님', e: '🩰', say: '장미 네 송이가 가지런히 줄 서야 해요.', size: 5, inv: { rose: 8, path: 8, lav: 4, lamp: 2 }, rocks: [12, 6, 18], req: [['line', 'rose', 4], ['link', 'path'], ['min', 'path', 4]] },
    { id: 'c15', who: '숲지기', e: '🧝', say: '숲처럼 나무가 서로 이어지고 버섯이 자라게 해 주오.', size: 5, inv: { tree: 7, mush: 8, bench: 3, pond: 2, path: 4 }, rocks: [0, 4, 20], req: [['link', 'tree'], ['min', 'tree', 5], ['min', 'mush', 5], ['min', 'bench', 2]] },
    { id: 'c16', who: '밤하늘 시인', e: '🌙', say: '등불 사이로 꽃이 비치는 밤의 정원을.', size: 5, inv: { lamp: 5, lav: 6, tulip: 6, pond: 3, bench: 2 }, rocks: [7, 17], req: [['min', 'lamp', 4], ['corner', 'lamp', 2], ['touch', 'bench', 'pond', 1]] },
    { id: 'c17', who: '왕실 정원사', e: '🤵', say: '품격은 대칭에서 나오지. 가운데는 정원등일세.', size: 5, inv: { rose: 8, path: 10, lamp: 1, tulip: 6, tree: 4 }, rocks: [], req: [['mirror'], ['center', 'lamp'], ['corner', 'tree', 4], ['min', 'rose', 4]] },
    { id: 'c18', who: '학교 선생님', e: '🧑‍🏫', say: '아이들 자연 수업용이에요. 일곱 가지를 모두 보여 주세요.', size: 5, inv: { tulip: 4, rose: 3, sunf: 4, lav: 3, tree: 3, pond: 2, mush: 3, bench: 2, path: 5 }, rocks: [8, 16], req: [['kinds', 7], ['line', 'sunf', 3], ['apart', 'rose', 'rose']] },
    { id: 'c19', who: '축제 위원회', e: '🎪', say: '가을 축제 중앙 화단! 길은 이어지고 광장은 넓게.', size: 5, inv: { path: 9, rose: 5, lav: 5, bench: 3, lamp: 3 }, rocks: [2, 22], req: [['link', 'path'], ['min', 'path', 7], ['empty', 4], ['touch', 'bench', 'lav', 2]] },
    { id: 'c20', who: '정원의 요정왕', e: '🧚', say: '마지막 시험이란다. 네가 배운 모든 것을 담아 보렴.', size: 5, inv: { tulip: 6, rose: 4, sunf: 5, lav: 4, tree: 4, pond: 2, mush: 3, bench: 3, path: 6, lamp: 2 }, rocks: [11, 13], req: [['kinds', 8], ['line', 'sunf', 5], ['corner', 'tree', 2], ['touch', 'bench', 'pond', 2], ['apart', 'rose', 'rose']] }
  ];
  // 손님별 [별 2개 점수, 별 3개 점수] — 조건을 모두 지킨 배치를 컴퓨터로 많이 시험해 정한 값
  const STARS = {
    c01: [23, 27], c02: [28, 33], c03: [26, 31], c04: [30, 36], c05: [34, 40], c06: [45, 53], c07: [40, 48], c08: [46, 54], c09: [51, 61], c10: [46, 55], c11: [42, 51], c12: [47, 56], c13: [80, 95], c14: [53, 64], c15: [74, 89], c16: [68, 81], c17: [81, 96], c18: [88, 105], c19: [61, 73], c20: [99, 119]
  };

  // ---------- 밭 연구소: 작물 갈래 ----------
  const FAMILIES = {
    root: { n: '뿌리채소', e: '🥕', tip: '흙 속을 풀어 줘요' },
    veg: { n: '열매채소', e: '🍅', tip: '햇볕을 좋아해요' },
    leaf: { n: '잎채소', e: '🥬', tip: '흙을 촉촉하게 덮어요' },
    berry: { n: '베리·덩굴', e: '🍓', tip: '낮게 퍼지며 자라요' },
    fruit: { n: '나무열매', e: '🍎', tip: '커다란 그늘을 만들어요' },
    flower: { n: '꽃', e: '🌼', tip: '벌과 나비를 불러요' },
    grain: { n: '곡식·콩', e: '🌽', tip: '바람을 막고 흙에 양분을 줘요' },
    magic: { n: '신비 작물', e: '✨', tip: '이상한 기운이 감돌아요' }
  };
  const FAMILY_CROPS = {
    root: ['carrot', 'potato', 'onion', 'garlic', 'ginger'],
    veg: ['tomato', 'pump', 'cucumber', 'eggplant', 'pepper', 'melon'],
    leaf: ['lettuce', 'broccoli', 'tea', 'bamboo', 'cactus', 'clover', 'maple'],
    berry: ['straw', 'blue', 'grape', 'kiwi', 'cherry', 'dragon', 'pine'],
    fruit: ['apple', 'peach', 'pear', 'lemon', 'orange', 'mango', 'coco', 'olive', 'chestnut', 'worldleaf'],
    flower: ['daff', 'lotus', 'sakura', 'sunflow', 'sugar', 'ember', 'snowfl', 'moonf', 'aurorafl'],
    grain: ['corn', 'peanut', 'pea', 'rice', 'coffee', 'cacao'],
    magic: ['mush', 'crystal', 'starf', 'comet', 'timef', 'galaxy', 'voidf', 'godf']
  };
  const FAMILY_OF = {};
  Object.keys(FAMILY_CROPS).forEach(f => FAMILY_CROPS[f].forEach(id => { FAMILY_OF[id] = f; }));
  // 교배종처럼 목록에 없는 작물은 신비 작물로 봐요
  const familyOf = id => FAMILY_OF[id] || 'magic';
  // 밭에 서는 모양. 없으면 갈래와 같은 이름의 모양을 써요
  const SHAPE_OF = { pump: 'gourd', melon: 'gourd', cactus: 'cactus', bamboo: 'bamboo', pine: 'gourd', mush: 'mushroom', crystal: 'gem', starf: 'gem', comet: 'gem', sunflow: 'sun', lotus: 'lotus', corn: 'grain' };
  const shapeOf = id => SHAPE_OF[id] || familyOf(id);

  // ---------- 밭 연구소: 이웃 궁합 ----------
  // 상하좌우로 붙은 두 갈래가 맞으면 둘 다 보너스. sell: 판매가, grow: 성장 속도
  const PAIRS = [
    { a: 'root', b: 'leaf', n: '촉촉 덮개', sell: 0.04, grow: 0.08, why: '잎이 흙을 덮어 뿌리가 마르지 않아요.' },
    { a: 'veg', b: 'flower', n: '벌 마중', sell: 0.10, grow: 0, why: '꽃에 온 벌이 열매도 맺어 줘요.' },
    { a: 'berry', b: 'flower', n: '달콤 꽃길', sell: 0.09, grow: 0.02, why: '꽃향기를 머금은 베리는 더 달아요.' },
    { a: 'grain', b: 'root', n: '흙 살림', sell: 0.03, grow: 0.10, why: '콩과 곡식이 흙에 양분을 남겨요.' },
    { a: 'grain', b: 'veg', n: '바람막이', sell: 0.06, grow: 0.05, why: '키 큰 곡식이 센 바람을 막아 줘요.' },
    { a: 'fruit', b: 'leaf', n: '나무 그늘 밭', sell: 0.07, grow: 0.04, why: '잎채소는 살짝 그늘진 곳을 좋아해요.' },
    { a: 'fruit', b: 'flower', n: '과수원 꽃잔치', sell: 0.10, grow: 0.02, why: '꽃가루받이가 잘되어 열매가 커져요.' },
    { a: 'berry', b: 'grain', n: '덩굴 지지대', sell: 0.05, grow: 0.07, why: '덩굴이 곧은 줄기를 타고 올라가요.' },
    { a: 'leaf', b: 'veg', n: '사이좋은 텃밭', sell: 0.05, grow: 0.05, why: '뿌리 깊이가 달라 다투지 않아요.' },
    { a: 'root', b: 'berry', n: '땅속 친구', sell: 0.06, grow: 0.04, why: '낮게 퍼진 덩굴 밑에서 뿌리가 쉬어요.' },
    { a: 'magic', b: 'flower', n: '요정의 고리', sell: 0.12, grow: 0.03, why: '꽃 곁에서 신비한 빛이 더 밝아져요.' },
    { a: 'magic', b: 'fruit', n: '전설의 과수원', sell: 0.10, grow: 0.06, why: '오래된 나무가 신비한 기운을 붙잡아요.' }
  ];
  const pairKey = (a, b) => (a < b ? a + '+' + b : b + '+' + a);
  const PAIR_MAP = {};
  PAIRS.forEach(p => { p.key = pairKey(p.a, p.b); PAIR_MAP[p.key] = p; });
  const COMP_CAP = { sell: 0.24, grow: 0.2 };
  // board[i] 는 작물 id 또는 null. 같은 궁합은 여러 번 붙어도 한 번만 세요
  function companion(board, cols, i) {
    const out = { sell: 0, grow: 0, keys: [] };
    if (!board[i]) return out;
    const x = i % cols, y = Math.floor(i / cols), mine = familyOf(board[i]);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      const a = x + dx, b = y + dy, j = b * cols + a;
      if (a < 0 || a >= cols || b < 0 || !board[j]) return;
      const p = PAIR_MAP[pairKey(mine, familyOf(board[j]))];
      if (!p || out.keys.includes(p.key)) return;
      out.keys.push(p.key); out.sell += p.sell; out.grow += p.grow;
    });
    out.sell = Math.min(COMP_CAP.sell, out.sell); out.grow = Math.min(COMP_CAP.grow, out.grow);
    return out;
  }
  // 같은 작물 2×2 네모를 찾아요 (왼쪽 위 칸부터, 겹치지 않게)
  function squares(board, cols) {
    const used = new Set(), out = [];
    for (let i = 0; i + cols + 1 < board.length; i++) {
      if (i % cols === cols - 1 || !board[i]) continue;
      const cells = [i, i + 1, i + cols, i + cols + 1];
      if (cells.every(j => board[j] === board[i] && !used.has(j))) { cells.forEach(j => used.add(j)); out.push({ id: board[i], cells }); }
    }
    return out;
  }

  // ---------- 밭 연구소: 밭 등급 ----------
  // cost: 그 등급으로 올리는 기본 값. 같은 등급 밭이 늘수록 조금씩 비싸져요
  const GRADES = [
    { n: '보통 흙', e: '🟫', color: 0, grow: 0, sell: 0, cost: 0 },
    { n: '퇴비 밭', e: '🟩', color: 0x4ade80, grow: 0.08, sell: 0, cost: 3000 },
    { n: '기름진 밭', e: '🟦', color: 0x38bdf8, grow: 0.14, sell: 0.06, cost: 60000 },
    { n: '황금 밭', e: '🟨', color: 0xfacc15, grow: 0.2, sell: 0.12, cost: 1500000 }
  ];
  const gradeCost = (g, owned) => Math.floor(GRADES[g].cost * (1 + 0.1 * owned));
  const ROT_STEP = 0.05, ROT_MAX = 3, GIANT_HITS = 3;

  // ---------- 밭 연구소: 연구 과제 (한 번씩만 받는 보상) ----------
  // k: S.field 에서 세는 값의 이름, n: 목표, r: 골드, sprout: 환생 새싹
  const RESEARCH = [
    { id: 'p1', e: '🤝', t: '이웃 궁합 처음 발견하기', k: 'pairs', n: 1, r: 1500 },
    { id: 'p4', e: '🤝', t: '이웃 궁합 4가지 발견', k: 'pairs', n: 4, r: 20000 },
    { id: 'p8', e: '🤝', t: '이웃 궁합 8가지 발견', k: 'pairs', n: 8, r: 400000 },
    { id: 'p12', e: '📚', t: '이웃 궁합 12가지 모두 발견', k: 'pairs', n: 12, r: 10000000, sprout: 1 },
    { id: 'c30', e: '🌿', t: '궁합 작물 30개 수확', k: 'compH', n: 30, r: 10000 },
    { id: 'c300', e: '🌿', t: '궁합 작물 300개 수확', k: 'compH', n: 300, r: 800000 },
    { id: 'r10', e: '🔁', t: '돌려짓기 작물 10개 수확', k: 'rotH', n: 10, r: 2000 },
    { id: 'r100', e: '🔁', t: '돌려짓기 작물 100개 수확', k: 'rotH', n: 100, r: 60000 },
    { id: 'r1000', e: '🔁', t: '돌려짓기 작물 1,000개 수확', k: 'rotH', n: 1000, r: 5000000, sprout: 1 },
    { id: 'g1', e: '👑', t: '거대 작물 처음 자르기', k: 'giants', n: 1, r: 5000 },
    { id: 'g10', e: '👑', t: '거대 작물 10개', k: 'giants', n: 10, r: 150000 },
    { id: 'g50', e: '👑', t: '거대 작물 50개', k: 'giants', n: 50, r: 6000000, sprout: 1 },
    { id: 'gk5', e: '🎃', t: '서로 다른 거대 작물 5종', k: 'giantKinds', n: 5, r: 250000 },
    { id: 'u1', e: '🛠️', t: '밭 처음 개량하기', k: 'upgrades', n: 1, r: 1000 },
    { id: 'u12', e: '🛠️', t: '밭 개량 12번', k: 'upgrades', n: 12, r: 90000 },
    { id: 'u48', e: '🏆', t: '밭 개량 48번', k: 'upgrades', n: 48, r: 3000000, sprout: 1 },
    { id: 'b1', e: '🗺️', t: '심기 도안으로 12칸 심기', k: 'planned', n: 12, r: 3000 },
    { id: 'b200', e: '🗺️', t: '심기 도안으로 200칸 심기', k: 'planned', n: 200, r: 120000 },
    { id: 'bee1', e: '🐝', t: '꽃가루 벌 처음 만나기', k: 'bees', n: 1, r: 1000 },
    { id: 'bee30', e: '🐝', t: '꽃가루 벌 30마리', k: 'bees', n: 30, r: 120000 }
  ];

  // ---------- 밭 연구소: 오늘의 과제 (날마다 group 마다 하나씩) ----------
  // k: shape·mix 는 지금 밭에서 세는 값, count 는 오늘 늘어난 값
  const TASKS = [
    { id: 'sq1', group: 'shape', e: '🟩', t: '같은 작물 2×2 네모 만들기', k: 'square', n: 1, r: 800 },
    { id: 'sq2', group: 'shape', e: '🟩', t: '2×2 네모 2개 만들기', k: 'square', n: 2, r: 2000 },
    { id: 'full', group: 'shape', e: '🧱', t: '빈 밭 없이 모두 심기', k: 'full', n: 6, r: 900 },
    { id: 'flw', group: 'shape', e: '🌸', t: '꽃 4포기 함께 키우기', k: 'flower', n: 4, r: 1200 },
    { id: 'fam3', group: 'mix', e: '🎨', t: '서로 다른 갈래 3가지 함께 키우기', k: 'fams', n: 3, r: 700 },
    { id: 'fam5', group: 'mix', e: '🎨', t: '서로 다른 갈래 5가지 함께 키우기', k: 'fams', n: 5, r: 2500 },
    { id: 'cp4', group: 'mix', e: '🤝', t: '궁합 받는 칸 4곳 만들기', k: 'comp', n: 4, r: 900 },
    { id: 'key3', group: 'mix', e: '🤝', t: '서로 다른 궁합 3가지 동시에', k: 'keys', n: 3, r: 2200 },
    { id: 'drot', group: 'count', e: '🔁', t: '돌려짓기 작물 6개 수확', k: 'rotH', n: 6, r: 1200 },
    { id: 'dcomp', group: 'count', e: '🌿', t: '궁합 작물 12개 수확', k: 'compH', n: 12, r: 1200 },
    { id: 'dgiant', group: 'count', e: '👑', t: '거대 작물 1개 자르기', k: 'giants', n: 1, r: 2500 },
    { id: 'dplan', group: 'count', e: '📐', t: '도안으로 6칸 심기', k: 'planned', n: 6, r: 900 }
  ];
  // ---------- 밭 연구소: 품평회 메달 (pay: 그 거대 작물 값에 대한 상금 비율) ----------
  const MEDALS = [{ e: '🥉', kg: 15, pay: 0.2 }, { e: '🥈', kg: 28, pay: 0.4 }, { e: '🥇', kg: 42, pay: 0.8 }];

  // ---------- 밭 연구소: 갈래별 좋아하는 날씨 ----------
  const LIKE_GROW = 0.3;
  const LIKES = {
    root: { w: ['frost', 'snow'], why: '추운 날 뿌리에 단맛을 모아요' },
    veg: { w: ['heat'], why: '뜨거운 햇볕이 열매를 키워요' },
    leaf: { w: ['rain', 'fog'], why: '촉촉해야 잎이 커져요' },
    berry: { w: ['fog', 'rain'], why: '이슬을 먹고 알이 굵어져요' },
    fruit: { w: ['heat', 'rainbow'], why: '볕을 듬뿍 받으면 달아져요' },
    flower: { w: ['rainbow', 'moon'], why: '고운 빛에 꽃잎을 활짝 펴요' },
    grain: { w: ['wind', 'thunder'], why: '바람이 꽃가루를 옮기고 번개가 흙을 살려요' },
    magic: { w: ['moon', 'meteor', 'aurora'], why: '밤하늘의 기운을 좋아해요' }
  };

  return { LIKES, LIKE_GROW, TASKS, MEDALS, FAMILIES, FAMILY_CROPS, familyOf, shapeOf, PAIRS, PAIR_MAP, pairKey, companion, squares, GRADES, gradeCost, ROT_STEP, ROT_MAX, GIANT_HITS, RESEARCH, ZONES, FOES, GEARS, ITEMS, EVENTS, PIECES, CLIENTS, STARS, sides, diags, cellScore, boardScore, ruleOk, ruleText };
})();
