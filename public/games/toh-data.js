/* =====================================================================
   지옥의 탑 (Tower of Hell) — 게임 데이터
   구간 26종 · 탑 4종 · 원정 · 무한 탑 · 수호자 · 특기 · 공방 · 부적 · 펫 · 이벤트 · 주간 도전 · 장비 9종 · 변덕(뮤테이터) 5종 · 트레일 · 칭호 · 상점 · 미션 · 업적
   ===================================================================== */
(function () {
  'use strict';

  /* 구간 종류 (코드의 SEC_GEN 인덱스와 같아요) */
  const SECTIONS = [
    { id: 'stairs', n: '계단 오르기', em: '🪜', hard: 1 },
    { id: 'beams', n: '좁은 외나무다리', em: '🌉', hard: 2 },
    { id: 'lava', n: '용암 징검다리', em: '🌋', hard: 2 },
    { id: 'movers', n: '움직이는 발판', em: '🛗', hard: 3 },
    { id: 'spinners', n: '회전 막대', em: '🌀', hard: 3 },
    { id: 'tiles', n: '사라지는 타일', em: '🟨', hard: 3 },
    { id: 'ice', n: '미끄러운 얼음', em: '🧊', hard: 3 },
    { id: 'bounce', n: '점프대', em: '🟢', hard: 2 },
    { id: 'conveyor', n: '컨베이어 벨트', em: '⚙️', hard: 3 },
    { id: 'ladder', n: '사다리 탑', em: '🪣', hard: 2 },
    { id: 'pendulum', n: '흔들리는 철퇴', em: '🔨', hard: 4 },
    { id: 'poles', n: '기둥 점프', em: '📍', hard: 4 },
    { id: 'gauntlet', n: '가시 복도', em: '⛓️', hard: 4 },
    { id: 'zigzag', n: '지그재그 길', em: '〰️', hard: 2 },
    { id: 'blink', n: '깜빡이 발판', em: '💡', hard: 3 },
    { id: 'laser', n: '레이저 복도', em: '🚨', hard: 3 },
    { id: 'crusher', n: '압축기 통로', em: '🗜️', hard: 4 },
    { id: 'roller', n: '굴러오는 바위', em: '🪨', hard: 3 },
    { id: 'wind', n: '돌풍 다리', em: '🌬️', hard: 3 },
    { id: 'orbit', n: '빙글빙글 발판', em: '🪐', hard: 4 },
    { id: 'portal', n: '순간이동 섬', em: '🌀', hard: 2 }
  ];

  /* 구간 공략 (도감 · 추락 힌트) */
  const SECTIPS = {
    stairs: '빨간 블록이 없는 쪽으로 붙어서 올라가요.', beams: '시점을 다리 방향에 맞추고 가운데로 걸어요.',
    lava: '착지한 뒤 잠깐 멈춰서 다음 돌을 겨냥해요.', movers: '발판이 가까이 올 때 뛰어요.',
    spinners: '막대가 지나간 직후에 뒤따라 가요.', tiles: '밟으면 곧 사라져요. 멈추지 마세요!',
    ice: '미끄러지니까 조금 일찍 방향을 바꿔요.', bounce: '점프대 위에서는 앞으로만 밀어요.',
    conveyor: '벨트는 뒤로 밀어요. 계속 앞으로 달려요.', ladder: '점프를 꾹 누르면 사다리를 올라요.',
    pendulum: '철퇴가 옆으로 비켰을 때 통과해요.', poles: '기둥 가운데를 보고 짧게 뛰어요.',
    gauntlet: '가시 블록 반대편으로 지그재그!', zigzag: '모서리에서 대각선으로 점프해요.',
    blink: '주황색으로 변하면 곧 꺼져요. 서둘러 옮겨 타요.', laser: '레이저가 꺼질 때 지나가거나 뛰어넘어요.',
    crusher: '압축기가 올라가는 순간 달려요.', roller: '바위는 옆으로 피하거나 뛰어넘어요.',
    wind: '바람 반대쪽으로 살짝 기울여 뛰어요.', orbit: '발판이 내 쪽으로 돌아올 때 타요.',
    portal: '반짝이는 문이 진짜예요. 다른 문은 처음으로 보내요.'
  };

  /* 탑 종류 */
  const TOWERS = [
    { id: 'easy', n: '입문 탑', em: '🌱', d: '쉬운 구간 6개 · 보상 적음 · 순위 우승에는 안 들어가요', secs: 6, time: 420, mul: .5, lvl: 1, bots: 3, mu: 0 },
    { id: 'challenge', n: '지옥의 탑', em: '🗼', d: '기본 8구간 · 변덕 0~2개', secs: 8, time: 420, mul: 1, lvl: 1, bots: 5, mu: -1 },
    { id: 'daily', n: '오늘의 탑', em: '📅', d: '모두에게 같은 탑! 하루 첫 정상은 보너스 🪙800', secs: 8, time: 450, mul: 1, lvl: 3, bots: 5, mu: 1 },
    { id: 'pro', n: '악몽 탑', em: '👹', d: '어려운 10구간 · 변덕 2개 · 보상 1.6배', secs: 10, time: 540, mul: 1.6, lvl: 8, bots: 5, mu: 2 }
  ];
  /* 메달 기준 시간(초): 금 · 은 · 동 */
  const MEDALS = { easy: [110, 170, 260], challenge: [170, 250, 340], daily: [180, 260, 360], pro: [260, 360, 450] };
  const MEDALDEF = [{ n: '금메달', em: '🥇', coin: 600 }, { n: '은메달', em: '🥈', coin: 300 }, { n: '동메달', em: '🥉', coin: 150 }];

  /* 부적 (하나만 착용) */
  const CHARMS = [
    { id: 'feather', n: '깃털 부적', em: '🪶', d: '점프를 누른 채 떨어지면 천천히 내려와요', price: 900 },
    { id: 'magnet', n: '말굽 자석', em: '🧲', d: '탑의 동전을 멀리서도 끌어와요', price: 500 },
    { id: 'clover', n: '네잎클로버', em: '🍀', d: '라운드 시작 때 무작위 장비 1개', price: 700 },
    { id: 'hourglass', n: '모래시계', em: '⏳', d: '제한 시간 +45초', price: 800 },
    { id: 'guard', n: '수호 구슬', em: '🔮', d: '라운드당 한 번, 빨간 장애물을 막아줘요', price: 1400 },
    { id: 'pouch', n: '복주머니', em: '👛', d: '구간 통과 동전 +15%', price: 1100 }
  ];

  /* 동료 펫 */
  const PETS = [
    { id: 'chick', n: '삐약이', em: '🐤', col: '#fde047', price: 600, k: 'reach', per: .12, d: '동전 줍는 범위 증가' },
    { id: 'bunny', n: '깡총이', em: '🐰', col: '#fbcfe8', price: 1000, k: 'jump', per: .006, d: '점프 힘 증가' },
    { id: 'turtle', n: '느림보', em: '🐢', col: '#4ade80', price: 1300, k: 'time', per: 6, d: '제한 시간 증가(초)' },
    { id: 'robo', n: '삐빅봇', em: '🤖', col: '#94a3b8', price: 1700, k: 'gear', per: .03, d: '장비 지속 시간 증가' },
    { id: 'dragon', n: '꼬마용', em: '🐲', col: '#f87171', price: 2600, k: 'xp', per: .05, d: '구간 경험치 증가' }
  ];
  const PETNEED = [0, 10, 30, 70, 140];

  /* 라운드 중 돌발 이벤트 */
  const EVENTS = [
    { id: 'rain', n: '🪙 동전 비', d: '하늘에서 동전이 떨어져요!', t: 10, col: '#fde047' },
    { id: 'wind', n: '💨 순풍', d: '잠깐 동안 더 빨리 달려요', t: 9, col: '#7dd3fc' },
    { id: 'moon', n: '🌕 보름달', d: '몸이 가벼워져요', t: 9, col: '#c4b5fd' },
    { id: 'gold', n: '✨ 황금 시간', d: '지금 통과하는 구간 동전 2배', t: 25, col: '#facc15' },
    { id: 'freeze', n: '⏸️ 장치 정지', d: '움직이는 장애물이 멈춰요', t: 7, col: '#bae6fd' },
    { id: 'meteor', n: '☄️ 운석 주의', d: '바닥의 붉은 표시를 피하세요!', t: 10, col: '#f87171' }
  ];

  /* 주간 도전 (매주 4개) */
  const WEEKLY = [
    { id: 'wsec', n: '구간 60개 통과', em: '🧗', k: 'secs', goal: 60, coin: 900 },
    { id: 'wclean', n: '추락 없이 구간 25개', em: '🧼', k: 'clean', goal: 25, coin: 900 },
    { id: 'wcoin', n: '탑 동전 120개 줍기', em: '🪙', k: 'gems', goal: 120, coin: 700 },
    { id: 'wstar', n: '숨은 별 4개 찾기', em: '⭐', k: 'stars', goal: 4, coin: 1000 },
    { id: 'wwin', n: '정상 5번 도착', em: '🏆', k: 'wins', goal: 5, coin: 1500 },
    { id: 'wevent', n: '돌발 이벤트 10번 겪기', em: '🎲', k: 'events', goal: 10, coin: 600 },
    { id: 'wgear', n: '장비 25번 사용', em: '🎒', k: 'gears', goal: 25, coin: 700 },
    { id: 'wtrain', n: '훈련장 완주 8번', em: '🏋️', k: 'train', goal: 8, coin: 600 }
  ];

  /* 변덕 (라운드마다 랜덤) */
  const MUTATORS = [
    { id: 'lowgrav', n: '🌙 저중력', d: '점프가 아주 높아져요!' },
    { id: 'fast', n: '⚡ 빠른 달리기', d: '이동 속도 1.5배!' },
    { id: 'slip', n: '🧊 미끄러운 바닥', d: '모든 바닥이 얼음처럼 미끄러워요' },
    { id: 'lava', n: '🌋 차오르는 용암', d: '아래에서 용암이 올라와요. 서둘러요!' },
    { id: 'fog', n: '🌫️ 짙은 안개', d: '앞이 잘 안 보여요' }
  ];

  /* 장비 (탑 곳곳에서 주워요) */
  const GEARS = [
    { id: 'speed', n: '스피드 코일', em: '⚡', d: '12초 동안 이동 속도 ×1.6', col: '#facc15' },
    { id: 'grav', n: '중력 코일', em: '🌙', d: '14초 동안 가볍게! 점프가 높아져요', col: '#a78bfa' },
    { id: 'check', n: '체크포인트', em: '🚩', d: '지금 자리에 깃발! 떨어지면 여기서 다시 시작', col: '#4ade80' },
    { id: 'trowel', n: '흙손', em: '🧱', d: '발밑에 발판을 만들어요 (7초)', col: '#fb923c' },
    { id: 'shield', n: '방어막', em: '🛡️', d: '6초 동안 빨간 블록이 안 아파요', col: '#38bdf8' },
    { id: 'rocket', n: '로켓 부스터', em: '🚀', d: '위로 슝! 높이 올라가요', col: '#f472b6' }
  ];

  /* 상점 — 🪙 동전 */
  const TRAILS = [
    { id: 'none', n: '없음', em: '➖', price: 0 },
    { id: 'spark', n: '반짝이', em: '✨', price: 150, col: '#fde047' },
    { id: 'fire', n: '불꽃', em: '🔥', price: 400, col: '#f97316' },
    { id: 'ice', n: '얼음', em: '❄️', price: 600, col: '#7dd3fc' },
    { id: 'leaf', n: '나뭇잎', em: '🍃', price: 800, col: '#4ade80' },
    { id: 'heart', n: '하트', em: '💖', price: 1200, col: '#f472b6' },
    { id: 'galaxy', n: '은하수', em: '🌌', price: 2500, col: '#a78bfa' },
    { id: 'rainbow', n: '무지개', em: '🌈', rb: 100, col: '#ffffff' }
  ];
  const TITLES = [
    { id: '', n: '없음', price: 0 },
    { id: '🧗 등산가', n: '등산가', price: 300 },
    { id: '⚡ 날쌘돌이', n: '날쌘돌이', price: 800 },
    { id: '🏆 챔피언', n: '챔피언', price: 2000 },
    { id: '👑 지옥탑 정복자', n: '지옥탑 정복자', rb: 80 }
  ];
  const STARTGEAR = [
    { id: 'speed', price: 400 },
    { id: 'grav', price: 600 },
    { id: 'shield', price: 700 },
    { id: 'check', price: 900 },
    { id: 'rocket', price: 1200 }
  ];
  const UPGRADES = [
    { id: 'jump', n: '튼튼한 다리', em: '🦵', d: '점프 높이 +3%', max: 6, base: 150 },
    { id: 'speed', n: '날쌘 발', em: '👟', d: '이동 속도 +3%', max: 6, base: 150 },
    { id: 'coin', n: '동전 자석', em: '🪙', d: '번 동전 +10%', max: 8, base: 120 },
    { id: 'gear', n: '장비 연구', em: '🔧', d: '장비 효과 시간 +10%', max: 5, base: 200 }
  ];

  /* 미션 · 업적 */
  const MISSIONS = [
    { k: 'secs', n: '구간 통과하기', em: '🧗', goal: [8, 20, 40], coin: [150, 300, 600] },
    { k: 'wins', n: '꼭대기 도착하기', em: '🏆', goal: [1, 2, 4], coin: [300, 600, 1200] },
    { k: 'gears', n: '장비 사용하기', em: '🎒', goal: [3, 8, 15], coin: [120, 240, 450] },
    { k: 'rounds', n: '라운드 도전하기', em: '🎮', goal: [2, 4, 7], coin: [100, 200, 400] },
    { k: 'jumps', n: '점프하기', em: '🦘', goal: [150, 400, 900], coin: [100, 200, 400] }
  ];
  const ACHS = [
    { id: 'w1', n: '첫 정상!', d: '꼭대기 도착 1번', k: 'wins', v: 1 },
    { id: 'w10', n: '탑의 단골', d: '꼭대기 도착 10번', k: 'wins', v: 10 },
    { id: 'w50', n: '탑의 주인', d: '꼭대기 도착 50번', k: 'wins', v: 50 },
    { id: 's4', n: '절반 성공', d: '4구간 통과', k: 'bestSec', v: 4 },
    { id: 's8', n: '거의 다 왔어', d: '8구간 통과', k: 'bestSec', v: 8 },
    { id: 'f50', n: '떨어지기 달인', d: '50번 떨어지기', k: 'falls', v: 50 },
    { id: 'f300', n: '오뚝이', d: '300번 떨어지기', k: 'falls', v: 300 },
    { id: 'fast', n: '스피드 러너', d: '3분 안에 도착', k: 'fastWin', v: 1 },
    { id: 'g30', n: '장비 수집가', d: '장비 30번 사용', k: 'gearUsed', v: 30 },
    { id: 'lv15', n: '베테랑', d: '레벨 15', k: 'lvl', v: 15 },
    { id: 'c5', n: '깔끔한 등반', d: '추락 없이 5구간 연속', k: 'combo', v: 5, coin: 300 },
    { id: 'c8', n: '무결점', d: '추락 없이 8구간 연속', k: 'combo', v: 8, coin: 800 },
    { id: 'st1', n: '별 발견', d: '숨은 별 1개', k: 'stars', v: 1, coin: 150 },
    { id: 'st20', n: '별 사냥꾼', d: '숨은 별 20개', k: 'stars', v: 20, coin: 900 },
    { id: 'gm300', n: '동전 청소기', d: '탑 동전 300개', k: 'gems', v: 300, coin: 500 },
    { id: 'ev20', n: '어떤 일에도 침착', d: '돌발 이벤트 20번', k: 'events', v: 20, coin: 400 },
    { id: 'cx10', n: '구간 탐험가', d: '서로 다른 구간 10종 통과', k: 'kinds', v: 10, coin: 400 },
    { id: 'cx21', n: '구간 박사', d: '서로 다른 구간 21종 통과', k: 'kinds', v: 21, coin: 1500 },
    { id: 'ms5', n: '구간 장인', d: '숙련 별 합계 15개', k: 'mastery', v: 15, coin: 700 },
    { id: 'md3', n: '메달 수집', d: '메달 있는 탑 3곳', k: 'medals', v: 3, coin: 600 },
    { id: 'gold1', n: '금빛 질주', d: '금메달 획득', k: 'golds', v: 1, coin: 700 },
    { id: 'dl5', n: '매일 등반', d: '오늘의 탑 첫 정상 5번', k: 'dailyWins', v: 5, coin: 900 },
    { id: 'pet5', n: '단짝', d: '펫 최고 레벨', k: 'petLv', v: 5, coin: 600 },
    { id: 'pro1', n: '악몽 극복', d: '악몽 탑 정상', k: 'proWins', v: 1, coin: 1200 }
  ];

  /* 로벅스 상점 */
  const RBSHOP = [
    { id: 'dj', g: '♾️ 영구 패스', n: '🦘 더블 점프', t: '공중에서 한 번 더 점프!', rb: 300, k: 'perk' },
    { id: 'x2coin', g: '♾️ 영구 패스', n: '🪙 동전 2배', t: '모든 보상 동전이 2배', rb: 200, k: 'perk' },
    { id: 'time', g: '♾️ 영구 패스', n: '⏱️ 시간 +2분', t: '제한 시간이 2분 늘어나요', rb: 150, k: 'perk' },
    { id: 'chk2', g: '♾️ 영구 패스', n: '🚩 시작 체크포인트 2개', t: '매 라운드 체크포인트를 2개 들고 시작', rb: 250, k: 'perk' },
    { id: 'tok3', g: '🎫 소모품', n: '🔁 되돌리기 토큰 ×3', t: '떨어졌을 때 방금 있던 자리로 돌아가요', rb: 30, k: 'token', v: 3 },
    { id: 'tok15', g: '🎫 소모품', n: '🔁 되돌리기 토큰 ×15', t: '', rb: 120, k: 'token', v: 15 },
    { id: 'coin2k', g: '🪙 동전', n: '🪙 동전 2,000', t: '', rb: 40, k: 'coin', v: 2000 },
    { id: 'coin15k', g: '🪙 동전', n: '🪙 동전 15,000', t: '', rb: 250, k: 'coin', v: 15000 },
    { id: 't_rainbow', g: '✨ 전용', n: '🌈 무지개 트레일', t: '지나간 자리에 무지개가!', rb: 100, k: 'trail', v: 'rainbow' },
    { id: 'ti_king', g: '✨ 전용', n: '👑 지옥탑 정복자 칭호', t: '이름 옆에 멋진 칭호', rb: 80, k: 'title', v: '👑 지옥탑 정복자' }
  ];

  /* =============== 모험 확장: 새 구간 · 원정 · 무한 탑 · 수호자 · 특기 · 공방 =============== */
  SECTIONS.push(
    { id: 'firejet', n: '불기둥 복도', em: '♨️', hard: 3 },
    { id: 'piston', n: '밀치기 다리', em: '🥊', hard: 3 },
    { id: 'switch', n: '스위치 다리', em: '🔘', hard: 2 },
    { id: 'updraft', n: '상승 기류', em: '🎈', hard: 2 },
    { id: 'keygate', n: '열쇠 문', em: '🗝️', hard: 3 }
  );
  Object.assign(SECTIPS, {
    firejet: '불은 좌우가 번갈아 나와요. 꺼진 쪽으로 옮겨 가요.', piston: '주먹이 들어간 직후에 지나가요. 맞으면 밀려나요!',
    switch: '노란 스위치를 밟으면 다리가 잠깐 생겨요. 바로 건너요.', updraft: '바람 기둥 안에서 충분히 떠오른 뒤 앞 발판으로 넘어가요.',
    keygate: '양옆 발판의 열쇠를 모두 모으면 문이 열려요.'
  });

  /* 원정: 장(章)마다 정해진 구간을 목숨 제한으로 돌파 · 별 3개 = 클리어 / 제한 시간 / 추락 수 */
  const st = (id, n, secs, par, falls, mu) => ({ id, n, secs, par, falls, mu: mu || [] });
  const CHAPTERS = [
    { id: 'c1', n: '이끼 낀 입구', em: '🌿', coin: 800, stages: [
      st('c1a', '첫걸음', ['stairs', 'zigzag'], 45, 1), st('c1b', '다리 건너기', ['beams', 'switch'], 50, 1),
      st('c1c', '바람의 우물', ['updraft', 'bounce', 'stairs'], 65, 2), st('c1d', '입구의 시험', ['lava', 'switch', 'ladder'], 75, 2)] },
    { id: 'c2', n: '톱니 공장', em: '⚙️', coin: 1100, stages: [
      st('c2a', '벨트 라인', ['conveyor', 'movers'], 55, 2), st('c2b', '주먹 통로', ['piston', 'stairs', 'piston'], 70, 2),
      st('c2c', '압축실', ['crusher', 'spinners', 'switch'], 85, 3), st('c2d', '야간 근무', ['conveyor', 'laser', 'keygate'], 90, 3, ['fog'])] },
    { id: 'c3', n: '화산 심장', em: '🌋', coin: 1500, stages: [
      st('c3a', '불길 복도', ['firejet', 'lava'], 55, 2), st('c3b', '굴러오는 위협', ['roller', 'firejet', 'tiles'], 85, 3),
      st('c3c', '끓어오름', ['lava', 'updraft', 'movers'], 75, 3, ['lava']), st('c3d', '심장부', ['firejet', 'pendulum', 'crusher', 'keygate'], 125, 4)] },
    { id: 'c4', n: '얼음 하늘', em: '🧊', coin: 1900, stages: [
      st('c4a', '살얼음', ['ice', 'tiles'], 60, 3), st('c4b', '눈보라 다리', ['wind', 'ice', 'beams'], 85, 3),
      st('c4c', '달빛 점프', ['poles', 'updraft', 'blink'], 85, 3, ['lowgrav']), st('c4d', '빙벽 정상', ['ice', 'orbit', 'piston', 'blink'], 135, 4, ['slip'])] },
    { id: 'c5', n: '왕좌의 길', em: '👑', coin: 2600, stages: [
      st('c5a', '시험의 문', ['keygate', 'laser', 'gauntlet'], 95, 3), st('c5b', '무자비', ['pendulum', 'poles', 'firejet'], 95, 3, ['fast']),
      st('c5c', '혼돈', ['orbit', 'portal', 'piston', 'crusher'], 125, 4, ['fog']), st('c5d', '왕좌', ['gauntlet', 'keygate', 'firejet', 'pendulum', 'poles'], 175, 5)] }
  ];

  /* 무한 탑 유물: k = 효과 종류, v = 한 개당 크기, max = 중첩 */
  const RELICS = [
    { id: 'boots', n: '바람 장화', em: '👢', d: '이동 속도 +8%', k: 'speed', v: .08, max: 3 },
    { id: 'frog', n: '개구리 반지', em: '🐸', d: '점프 힘 +6%', k: 'jump', v: .06, max: 3 },
    { id: 'cloud', n: '구름 조각', em: '☁️', d: '중력 -8%', k: 'grav', v: .08, max: 2 },
    { id: 'sand', n: '느린 모래', em: '⌛', d: '움직이는 장애물 -10%', k: 'slow', v: .1, max: 3 },
    { id: 'purse', n: '황금 지갑', em: '💰', d: '층 보상 +25%', k: 'coin', v: .25, max: 4 },
    { id: 'heart', n: '불사조 깃', em: '❤️‍🔥', d: '목숨 +2', k: 'life', v: 2, max: 9, once: true },
    { id: 'watch', n: '회중시계', em: '🕰️', d: '층 제한 시간 +20초', k: 'time', v: 20, max: 3 },
    { id: 'ward', n: '수호 문장', em: '🛡️', d: '층마다 장애물 1번 방어', k: 'ward', v: 1, max: 2 },
    { id: 'bag', n: '마법 가방', em: '🎒', d: '층마다 무작위 장비 1개', k: 'gear', v: 1, max: 2 },
    { id: 'core', n: '특기 증폭기', em: '🔋', d: '특기 대기시간 -20%', k: 'cd', v: .2, max: 3 },
    { id: 'wing', n: '작은 날개', em: '🪽', d: '공중 점프 +1', k: 'air', v: 1, max: 1 },
    { id: 'gamble', n: '도박 주사위', em: '🎲', d: '보상 +60% 대신 장애물 +15% 빠름', k: 'risk', v: 1, max: 2 }
  ];

  /* 수호자: atk = 사용하는 공격, hp = 필요한 수정 수, gap = 공격 간격 */
  const GUARDIANS = [
    { id: 'golem', n: '이끼 골렘', em: '🗿', col: '#65a30d', hp: 6, gap: 3.4, time: 150, coin: 600, lvl: 1, atk: ['rock', 'ring'] },
    { id: 'piper', n: '톱니 감독관', em: '🤖', col: '#64748b', hp: 8, gap: 3, time: 170, coin: 900, lvl: 5, atk: ['lane', 'beam', 'ring'] },
    { id: 'wyrm', n: '용암 이무기', em: '🐉', col: '#dc2626', hp: 10, gap: 2.6, time: 190, coin: 1300, lvl: 10, atk: ['rock', 'orb', 'lane'] },
    { id: 'king', n: '지옥의 왕', em: '😈', col: '#7e22ce', hp: 14, gap: 2.2, time: 240, coin: 2200, lvl: 15, atk: ['ring', 'rock', 'lane', 'beam', 'orb'] }
  ];

  /* 특기 (E 키 또는 버튼) */
  const SKILLS = [
    { id: 'dash', n: '순간 돌진', em: '💨', d: '보는 방향으로 빠르게 돌진해요', cd: 9, price: 800 },
    { id: 'hover', n: '공중 정지', em: '🕊️', d: '1.4초 동안 떨어지지 않아요', cd: 14, price: 1500 },
    { id: 'slow', n: '시간 늦추기', em: '🐌', d: '5초 동안 움직이는 장애물이 느려져요', cd: 22, price: 2200 },
    { id: 'recall', n: '되감기', em: '⏪', d: '3초 전 위치로 돌아가요', cd: 25, price: 3000 }
  ];

  /* 공방 재료 · 레시피 (cost = 재료 수) */
  const MATS = [
    { id: 'bolt', n: '나사', em: '🔩' }, { id: 'spring', n: '스프링', em: '🌀' },
    { id: 'gem', n: '수정 가루', em: '💠' }, { id: 'core', n: '수호자 핵', em: '🟣' }
  ];
  const ITEMS = [
    { id: 'chute', n: '낙하산', em: '🪂', d: '10초 동안 천천히 떨어져요', cost: { bolt: 3, spring: 1 } },
    { id: 'shoes', n: '용수철 신발', em: '🥾', d: '12초 동안 점프 +22%', cost: { spring: 4 } },
    { id: 'jam', n: '전파 방해기', em: '📡', d: '6초 동안 움직이는 장애물 정지', cost: { bolt: 4, gem: 2 } },
    { id: 'sand', n: '시간 모래', em: '⏱️', d: '남은 시간 +30초', cost: { gem: 3 } },
    { id: 'vac', n: '동전 회오리', em: '🌪️', d: '주변 25m의 동전을 모두 주워요', cost: { bolt: 2, spring: 2 } },
    { id: 'net', n: '안전 그물', em: '🕸️', d: '다음 낙하 1번을 마지막 발판으로 구조해요', cost: { bolt: 3, spring: 3, gem: 1 } },
    { id: 'heart', n: '생명 물약', em: '🧪', d: '원정·무한·수호자에서 목숨 +1', cost: { gem: 4, core: 1 } },
    { id: 'box', n: '장비 상자', em: '📦', d: '빈 칸을 무작위 장비로 채워요', cost: { bolt: 5, spring: 2 } }
  ];
  /* 영구 설비: 레벨마다 cost × 레벨 */
  const BENCH = [
    { id: 'sieve', n: '재료 체', em: '🧺', d: '구간 통과 때 재료를 하나 더 얻을 확률 +15%', max: 4, cost: { bolt: 6, gem: 2 } },
    { id: 'press', n: '압축 제작기', em: '🏭', d: '제작할 때 하나 더 만들 확률 +12%', max: 4, cost: { spring: 6, core: 1 } },
    { id: 'belt', n: '공구 벨트', em: '🧰', d: '라운드마다 각 아이템 사용 횟수 +1', max: 2, cost: { bolt: 10, spring: 8, core: 2 } }
  ];

  /* 모험 업적 (직접 받기) */
  const ADVACHS = [
    { id: 'a_st1', n: '원정 시작', k: 'stars', v: 3, coin: 300 }, { id: 'a_st30', n: '별 수집 원정대', k: 'stars', v: 30, coin: 1500 },
    { id: 'a_st60', n: '완벽한 원정', k: 'stars', v: 60, coin: 5000 }, { id: 'a_en5', n: '다섯 층 너머', k: 'floor', v: 5, coin: 500 },
    { id: 'a_en12', n: '하늘 끝으로', k: 'floor', v: 12, coin: 1800 }, { id: 'a_rel', n: '유물 감정가', k: 'relics', v: 10, coin: 900 },
    { id: 'a_bs1', n: '첫 수호자 격파', k: 'bosses', v: 1, coin: 600 }, { id: 'a_bs4', n: '모든 수호자 격파', k: 'bosses', v: 4, coin: 3000 },
    { id: 'a_cr10', n: '견습 장인', k: 'crafts', v: 10, coin: 500 }, { id: 'a_cr60', n: '대장장이', k: 'crafts', v: 60, coin: 1800 },
    { id: 'a_sk50', n: '특기 달인', k: 'skills', v: 50, coin: 900 }, { id: 'a_cry', n: '수정 사냥꾼', k: 'crystals', v: 100, coin: 1500 }
  ];
  /* 업적 항목 이름 */
  const ADVKEY = { stars: '원정 별', floor: '무한 탑 최고 층', relics: '발견한 유물 종류', bosses: '격파한 수호자', crafts: '제작 횟수', skills: '특기 사용', crystals: '부순 수정' };

  window.TOHD = { CHAPTERS, RELICS, GUARDIANS, SKILLS, MATS, ITEMS, BENCH, ADVACHS, ADVKEY, SECTIONS, SECTIPS, TOWERS, MEDALS, MEDALDEF, CHARMS, PETS, PETNEED, EVENTS, WEEKLY, MUTATORS, GEARS, TRAILS, TITLES, STARTGEAR, UPGRADES, MISSIONS, ACHS, RBSHOP };
})();

/* =====================================================================
   지옥의 탑 — 도전 광장 데이터 (설계소 · 라이벌 · 면허 · 스티커)
   ===================================================================== */
(function () {
  'use strict';
  /* 설계소 예시 도면: 구간 id 순서 + 변덕 */
  const TEMPLATES = [
    { n: '첫 걸음 탑', em: '🐣', secs: ['stairs', 'bounce', 'zigzag'], mu: [] },
    { n: '균형 감각', em: '⚖️', secs: ['beams', 'poles', 'beams', 'zigzag'], mu: [] },
    { n: '불의 산', em: '🌋', secs: ['lava', 'firejet', 'stairs', 'lava'], mu: ['lava'] },
    { n: '겨울 궁전', em: '❄️', secs: ['ice', 'beams', 'ice', 'wind'], mu: ['slip'] },
    { n: '시계 공장', em: '⚙️', secs: ['conveyor', 'piston', 'spinners', 'crusher'], mu: [] },
    { n: '달나라 산책', em: '🌙', secs: ['orbit', 'bounce', 'updraft', 'portal'], mu: ['lowgrav'] },
    { n: '안개 숲', em: '🌫️', secs: ['tiles', 'blink', 'pendulum', 'zigzag'], mu: ['fog'] },
    { n: '번개 질주', em: '⚡', secs: ['roller', 'laser', 'conveyor', 'gauntlet'], mu: ['fast'] },
    { n: '열쇠 탐험', em: '🗝️', secs: ['keygate', 'switch', 'ladder', 'movers'], mu: [] },
    { n: '최후의 시험', em: '👑', secs: ['gauntlet', 'pendulum', 'crusher', 'orbit', 'poles', 'laser'], mu: ['lava', 'fog'] }
  ];
  /* 변덕 하나가 난이도에 더하는 점수 */
  const MUWEIGHT = { lowgrav: -1, fast: 1, slip: 3, lava: 4, fog: 2 };
  const GRADEWORD = [
    { min: 0, n: '산책', col: '#86efac' }, { min: 8, n: '쉬움', col: '#a7f3d0' }, { min: 14, n: '보통', col: '#fde047' },
    { min: 22, n: '어려움', col: '#fb923c' }, { min: 30, n: '매우 어려움', col: '#f87171' }, { min: 40, n: '지옥', col: '#c084fc' }
  ];
  /* 라이벌: secs 구간을 pace(구간당 초)로 올라가요 */
  const RIVALS = [
    { id: 'r1', n: '느긋한 거북', em: '🐢', col: '#4ade80', secs: ['stairs', 'bounce', 'zigzag'], mu: [], pace: 34, coin: 200, say: '천천히 가도 도착만 하면 되지~', win: '어라, 벌써 왔어?', lose: '거봐, 꾸준함이 최고야.' },
    { id: 'r2', n: '깡총 토끼', em: '🐇', col: '#fca5a5', secs: ['bounce', 'lava', 'ladder'], mu: [], pace: 29, coin: 260, say: '내 점프를 따라올 수 있을까?', win: '낮잠 자다 졌네!', lose: '폴짝! 먼저 갈게.' },
    { id: 'r3', n: '다람쥐 도토리', em: '🐿️', col: '#fdba74', secs: ['beams', 'zigzag', 'ladder', 'bounce'], mu: [], pace: 26, coin: 320, say: '나무 타기는 내가 제일이야.', win: '도토리 하나 줄게.', lose: '도토리 줍고도 이겼다!' },
    { id: 'r4', n: '펭귄 대장', em: '🐧', col: '#93c5fd', secs: ['ice', 'beams', 'ice', 'stairs'], mu: [], pace: 25, coin: 380, say: '얼음 위에서는 내가 왕이다.', win: '미끄러운 실력이군!', lose: '뒤뚱뒤뚱 1등!' },
    { id: 'r5', n: '원숭이 재롱', em: '🐒', col: '#fcd34d', secs: ['movers', 'poles', 'bounce', 'tiles'], mu: [], pace: 24, coin: 450, say: '매달리고 뛰고! 신난다!', win: '바나나 껍질 밟았어...', lose: '우끼끼! 내가 먼저.' },
    { id: 'r6', n: '수증기 로봇', em: '🤖', col: '#cbd5e1', secs: ['conveyor', 'piston', 'spinners', 'conveyor'], mu: [], pace: 23, coin: 520, say: '계산 결과: 당신은 2등.', win: '오차 발생. 축하합니다.', lose: '계산대로입니다.' },
    { id: 'r7', n: '안개 유령', em: '👻', col: '#e0e7ff', secs: ['blink', 'tiles', 'portal', 'blink'], mu: ['fog'], pace: 22, coin: 600, say: '내가 보이니...?', win: '들켜 버렸네.', lose: '안개 속에선 내가 빨라.' },
    { id: 'r8', n: '불꽃 여우', em: '🦊', col: '#fb923c', secs: ['lava', 'firejet', 'roller', 'lava'], mu: ['lava'], pace: 21, coin: 700, say: '뜨거운 건 좋아해?', win: '네 발이 더 뜨겁구나.', lose: '꼬리에 불 붙이고 달렸지.' },
    { id: 'r9', n: '바람 매', em: '🦅', col: '#7dd3fc', secs: ['wind', 'updraft', 'orbit', 'wind'], mu: [], pace: 21, coin: 800, say: '바람은 내 편이야.', win: '역풍이었어.', lose: '날개가 있는 쪽이 이기지.' },
    { id: 'r10', n: '닌자 고양이', em: '🐱', col: '#a78bfa', secs: ['laser', 'gauntlet', 'poles', 'zigzag', 'laser'], mu: [], pace: 20, coin: 920, say: '발소리를 내면 지는 거다냥.', win: '대단한 발놀림이다냥.', lose: '그림자도 못 밟았다냥.' },
    { id: 'r11', n: '기계 장인', em: '👷', col: '#facc15', secs: ['crusher', 'piston', 'switch', 'keygate', 'conveyor'], mu: [], pace: 20, coin: 1050, say: '이 탑, 내가 설계했거든.', win: '설계를 다시 해야겠군.', lose: '지름길은 나만 알지.' },
    { id: 'r12', n: '달의 무희', em: '💃', col: '#f9a8d4', secs: ['orbit', 'pendulum', 'movers', 'blink', 'bounce'], mu: ['lowgrav'], pace: 18, coin: 1200, say: '박자에 맞춰 올라와.', win: '멋진 춤이었어.', lose: '한 박자 늦었네.' },
    { id: 'r13', n: '폭풍 기사', em: '🛡️', col: '#60a5fa', secs: ['pendulum', 'wind', 'gauntlet', 'roller', 'spinners'], mu: ['fast'], pace: 17, coin: 1400, say: '정정당당히 겨루자.', win: '내 패배를 인정한다.', lose: '더 수련하고 오게.' },
    { id: 'r14', n: '심연의 마법사', em: '🧙', col: '#c084fc', secs: ['tiles', 'laser', 'portal', 'crusher', 'orbit', 'blink'], mu: ['fog', 'slip'], pace: 18, coin: 1700, say: '발밑을 믿지 마라.', win: '마법보다 강한 끈기라니.', lose: '환영에 속았구나.' },
    { id: 'r15', n: '탑의 주인', em: '👑', col: '#fde047', secs: ['gauntlet', 'poles', 'crusher', 'pendulum', 'orbit', 'laser', 'firejet'], mu: ['lava', 'fog'], pace: 17, coin: 3000, say: '여기까지 온 자는 드물다.', win: '이제 네가 주인이다.', lose: '다시 아래에서 시작하라.' }
  ];
  /* 면허 시험: rule 은 fall(허용 추락) · noGear · noKit · jumps(점프 제한) · gems(최소 동전) */
  const LICENSES = [
    { id: 'b1', g: 0, n: '걸음마', secs: ['stairs'], par: 30, rule: {} },
    { id: 'b2', g: 0, n: '중심 잡기', secs: ['beams'], par: 28, rule: { fall: 1 } },
    { id: 'b3', g: 0, n: '용암 건너기', secs: ['lava'], par: 28, rule: { fall: 2 } },
    { id: 'b4', g: 0, n: '통통 점프', secs: ['bounce'], par: 24, rule: {} },
    { id: 'b5', g: 0, n: '동전 줍기', secs: ['zigzag', 'stairs'], par: 60, rule: { gems: 3 } },
    { id: 'b6', g: 0, n: '초급 종합', secs: ['stairs', 'beams', 'bounce'], par: 75, rule: { fall: 2 } },
    { id: 'm1', g: 1, n: '맨몸 등반', secs: ['ladder', 'movers'], par: 55, rule: { noGear: 1, noKit: 1 } },
    { id: 'm2', g: 1, n: '빙판 곡예', secs: ['ice', 'beams'], par: 50, rule: { fall: 2 } },
    { id: 'm3', g: 1, n: '타이밍 감각', secs: ['spinners', 'tiles'], par: 50, rule: { fall: 1 } },
    { id: 'm4', g: 1, n: '점프 아끼기', secs: ['zigzag', 'conveyor'], par: 55, rule: { jumps: 34 } },
    { id: 'm5', g: 1, n: '바람 읽기', secs: ['wind', 'blink'], par: 55, rule: { fall: 2, noKit: 1 } },
    { id: 'm6', g: 1, n: '중급 종합', secs: ['movers', 'laser', 'tiles', 'roller'], par: 105, rule: { fall: 3, noGear: 1 } },
    { id: 'h1', g: 2, n: '철퇴 통과', secs: ['pendulum', 'gauntlet'], par: 48, rule: { fall: 0 } },
    { id: 'h2', g: 2, n: '압축기 돌파', secs: ['crusher', 'piston'], par: 50, rule: { fall: 1, noKit: 1 } },
    { id: 'h3', g: 2, n: '공중 기둥', secs: ['poles', 'orbit'], par: 55, rule: { fall: 0, noGear: 1 } },
    { id: 'h4', g: 2, n: '불길 속으로', secs: ['firejet', 'lava', 'roller'], par: 75, rule: { fall: 1, gems: 5 } },
    { id: 'h5', g: 2, n: '열쇠 달인', secs: ['keygate', 'switch', 'portal'], par: 90, rule: { fall: 1, noGear: 1, noKit: 1 } },
    { id: 'h6', g: 2, n: '최종 면허', secs: ['gauntlet', 'crusher', 'pendulum', 'orbit', 'laser'], par: 140, rule: { fall: 2, noGear: 1, noKit: 1 } }
  ];
  const GRADES = [
    { n: '초급 면허', em: '🟢', perk: '동전 +5%', coin: 500, title: '초급 등반가' },
    { n: '중급 면허', em: '🔵', perk: '동전 +5% 추가', coin: 1200, title: '중급 등반가' },
    { n: '고급 면허', em: '🟣', perk: '동전 +10% 추가', coin: 3000, title: '탑의 장인' }
  ];
  /* 스티커 앨범 */
  const ALBUMS = [
    { id: 'zoo', n: '탑 속 동물원', em: '🦁', title: '동물 친구', list: [['🦁', '사자'], ['🐼', '판다'], ['🦒', '기린'], ['🐘', '코끼리'], ['🦘', '캥거루'], ['🐨', '코알라'], ['🦉', '부엉이'], ['🐉', '꼬마 용']] },
    { id: 'sweet', n: '달콤한 간식', em: '🍭', title: '간식 대장', list: [['🍭', '막대사탕'], ['🍩', '도넛'], ['🍪', '쿠키'], ['🧁', '컵케이크'], ['🍫', '초콜릿'], ['🍦', '아이스크림'], ['🍮', '푸딩'], ['🎂', '케이크']] },
    { id: 'space', n: '우주 여행', em: '🚀', title: '별 여행자', list: [['🚀', '로켓'], ['🛸', 'UFO'], ['🪐', '고리 행성'], ['🌕', '보름달'], ['☄️', '혜성'], ['👽', '외계 친구'], ['🛰️', '인공위성'], ['🌌', '은하수']] },
    { id: 'tool', n: '등반 장비', em: '🧗', title: '장비 수집가', list: [['🪢', '밧줄'], ['⛏️', '곡괭이'], ['🥾', '등산화'], ['🧤', '장갑'], ['🧭', '나침반'], ['🔦', '손전등'], ['🎒', '배낭'], ['🏕️', '야영 텐트']] },
    { id: 'gem', n: '전설의 보물', em: '💎', title: '보물 사냥꾼', list: [['💎', '다이아'], ['👑', '왕관'], ['🗝️', '황금 열쇠'], ['🏺', '고대 항아리'], ['🔮', '수정 구슬'], ['📜', '비밀 지도'], ['🪙', '옛 금화'], ['🏆', '우승컵']] }
  ];
  const STICKERRATE = [.34, .26, .2, .14, .06];
  const SHARDCOST = [8, 12, 16, 22, 40];
  /* 도전 광장 업적: key 는 hbValues() 항목 */
  const HBACHS = [
    { id: 'h_f1', k: 'forge', v: 1, n: '첫 설계', coin: 150 }, { id: 'h_f2', k: 'forge', v: 10, n: '설계 장인', coin: 600 },
    { id: 'h_f3', k: 'forge', v: 40, n: '건축왕', coin: 2000 }, { id: 'h_h1', k: 'hardest', v: 22, n: '어려운 도면 정복', coin: 500 },
    { id: 'h_h2', k: 'hardest', v: 40, n: '지옥 도면 정복', coin: 2500 }, { id: 'h_r1', k: 'rivals', v: 1, n: '첫 라이벌', coin: 150 },
    { id: 'h_r2', k: 'rivals', v: 5, n: '떠오르는 신예', coin: 500 }, { id: 'h_r3', k: 'rivals', v: 10, n: '리그의 강자', coin: 1200 },
    { id: 'h_r4', k: 'rivals', v: 15, n: '리그 우승', coin: 4000 }, { id: 'h_l1', k: 'licStars', v: 6, n: '별 여섯', coin: 300 },
    { id: 'h_l2', k: 'licStars', v: 27, n: '별 스물일곱', coin: 1200 }, { id: 'h_l3', k: 'licStars', v: 54, n: '완벽한 면허증', coin: 5000 },
    { id: 'h_s1', k: 'stickers', v: 5, n: '수집 시작', coin: 150 }, { id: 'h_s2', k: 'stickers', v: 20, n: '절반의 앨범', coin: 800 },
    { id: 'h_s3', k: 'stickers', v: 40, n: '앨범 완성', coin: 5000 }, { id: 'h_w1', k: 'weeks', v: 1, n: '주간 과제 해결', coin: 300 },
    { id: 'h_w2', k: 'weeks', v: 4, n: '한 달 개근', coin: 1500 }, { id: 'h_i1', k: 'imports', v: 1, n: '친구의 도면', coin: 200 }
  ];
  Object.assign(window.TOHD, { TEMPLATES, MUWEIGHT, GRADEWORD, RIVALS, LICENSES, GRADES, ALBUMS, STICKERRATE, SHARDCOST, HBACHS });
})();

/* 연출 꾸미기 · 구간 기록 메달 · 광장 일일 과제 */
(function () {
  'use strict';
  const FXSLOTS = [['jump', '🦘 점프'], ['land', '👣 착지'], ['clear', '🎆 구간 통과'], ['win', '🎉 정상 세리머니']];
  const FXLIST = [
    { id: 'j_dust', s: 'jump', n: '흙먼지', em: '💨', price: 400, col: ['#d6d3d1', '#a8a29e'], n2: 6, spd: 2, sz: .18 },
    { id: 'j_spark', s: 'jump', n: '번개 불꽃', em: '⚡', price: 1500, col: ['#fde047', '#38bdf8'], n2: 10, spd: 4, sz: .14 },
    { id: 'j_petal', s: 'jump', n: '벚꽃잎', em: '🌸', price: 2600, col: ['#f9a8d4', '#fbcfe8'], n2: 12, spd: 2.5, sz: .2 },
    { id: 'l_ring', s: 'land', n: '물결 고리', em: '🌊', price: 500, col: ['#7dd3fc', '#bae6fd'], n2: 10, spd: 3, sz: .16 },
    { id: 'l_ember', s: 'land', n: '불씨', em: '🔥', price: 1600, col: ['#fb923c', '#ef4444'], n2: 9, spd: 2.5, sz: .17 },
    { id: 'l_leaf', s: 'land', n: '나뭇잎', em: '🍃', price: 2400, col: ['#4ade80', '#a3e635'], n2: 11, spd: 2.2, sz: .2 },
    { id: 'c_star', s: 'clear', n: '별가루', em: '✨', price: 800, col: ['#fef08a', '#ffffff'], n2: 24, spd: 6, sz: .2 },
    { id: 'c_bubble', s: 'clear', n: '비눗방울', em: '🫧', price: 1800, col: ['#c7d2fe', '#a5f3fc'], n2: 28, spd: 4, sz: .3 },
    { id: 'c_rain', s: 'clear', n: '무지개비', em: '🌈', price: 3500, col: ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'], n2: 36, spd: 7, sz: .22 },
    { id: 'w_fire', s: 'win', n: '불꽃놀이', em: '🎆', price: 2000, col: ['#f43f5e', '#fde047', '#38bdf8'], n2: 30, spd: 9, sz: .28 },
    { id: 'w_gold', s: 'win', n: '황금 분수', em: '🏆', price: 5000, col: ['#fbbf24', '#fde68a'], n2: 40, spd: 8, sz: .3 },
    { id: 'w_galaxy', s: 'win', n: '은하 폭발', em: '🌌', price: 9000, col: ['#818cf8', '#e879f9', '#ffffff'], n2: 48, spd: 11, sz: .26 }
  ];
  /* 구간 기록 메달 기준(초) = 난이도별 */
  const SECPAR = { 1: [9, 13, 20], 2: [8, 12, 18], 3: [9, 14, 22], 4: [11, 17, 26] };
  const SECMEDAL = [{ n: '금', em: '🥇', coin: 350 }, { n: '은', em: '🥈', coin: 180 }, { n: '동', em: '🥉', coin: 90 }];
  const HBQUESTS = [
    { id: 'q_sec', n: '구간 통과하기', em: '🧗', goals: [8, 14], coin: 300 },
    { id: 'q_clean', n: '추락 없이 구간 통과', em: '✨', goals: [3, 6], coin: 400 },
    { id: 'q_forge', n: '설계 도면 정상 오르기', em: '🏗️', goals: [1, 2], coin: 450 },
    { id: 'q_rival', n: '라이벌 이기기', em: '⚔️', goals: [1, 2], coin: 500 },
    { id: 'q_lic', n: '면허 시험 합격', em: '🪪', goals: [1, 3], coin: 400 },
    { id: 'q_jump', n: '점프하기', em: '🦘', goals: [80, 200], coin: 250 },
    { id: 'q_gem', n: '탑의 동전 줍기', em: '🪙', goals: [10, 25], coin: 300 },
    { id: 'q_stk', n: '스티커 얻기', em: '📔', goals: [2, 5], coin: 300 }
  ];
  Object.assign(window.TOHD, { FXSLOTS, FXLIST, SECPAR, SECMEDAL, HBQUESTS });
})();

/* 새 구간 6종 · 구름 위 원정 · 서리 여왕 · 쉼터 제단 · 용암 추격 · 하늘 테마 */
(function () {
  'use strict';
  const D = window.TOHD;
  D.SECTIONS.push(
    { id: 'sink', n: '가라앉는 발판', em: '🫠', hard: 3 },
    { id: 'lift', n: '승강기 계단', em: '🛗', hard: 2 },
    { id: 'phase', n: '점프 교대 발판', em: '🔁', hard: 4 },
    { id: 'launch', n: '대포 발사대', em: '🚀', hard: 2 },
    { id: 'saw', n: '톱날 길', em: '🪚', hard: 3 },
    { id: 'maze', n: '갈림길 미로', em: '🧩', hard: 2 }
  );
  Object.assign(D.SECTIPS, {
    sink: '밟으면 점점 가라앉아요. 착지하자마자 다음 발판으로!',
    lift: '승강기가 아래에 왔을 때 타고, 꼭대기에서 앞으로 걸어 내려요.',
    phase: '점프할 때마다 두 색이 번갈아 단단해져요. 제자리 점프는 조심!',
    launch: '주황 발사대를 밟으면 다음 섬까지 날아가요. 손을 떼고 구경해요.',
    saw: '톱날이 옆으로 비켰을 때 지나가거나 점프로 넘어요.',
    maze: '벽의 열린 틈을 찾아가요. 빨간 낮은 벽은 뛰어넘어요.'
  });
  D.TEMPLATES.push(
    { n: '놀이공원', em: '🎡', secs: ['launch', 'lift', 'saw', 'sink'], mu: [] },
    { n: '두뇌 훈련', em: '🧠', secs: ['maze', 'phase', 'maze', 'switch', 'phase'], mu: [] },
    { n: '구름 정거장', em: '☁️', secs: ['lift', 'launch', 'updraft', 'launch', 'lift'], mu: ['lowgrav'] }
  );

  /* 원정 6장: 새 구간이 차례로 나와요 */
  const st = (id, n, secs, par, falls, mu) => ({ id, n, secs, par, falls, mu: mu || [] });
  D.CHAPTERS.push({ id: 'c6', n: '구름 위의 성', em: '🏰', coin: 3200, stages: [
    st('c6a', '하늘 승강장', ['lift', 'launch'], 60, 2), st('c6b', '톱날 정원', ['saw', 'maze', 'sink'], 80, 3),
    st('c6c', '거울의 방', ['phase', 'maze', 'phase'], 90, 3), st('c6d', '성의 꼭대기', ['launch', 'saw', 'sink', 'phase', 'lift'], 140, 5)] });
  D.GUARDIANS.push({ id: 'frost', n: '서리 여왕', em: '🧊', col: '#38bdf8', hp: 12, gap: 2.7, time: 220, coin: 2600, lvl: 12, atk: ['checker', 'cross', 'orb', 'ring'] });
  D.ADVACHS.push({ id: 'a_st72', n: '구름 위의 정복자', k: 'stars', v: 72, coin: 6000 }, { id: 'a_bs5', n: '서리를 녹인 자', k: 'bosses', v: 5, coin: 3500 });

  /* 쉼터 제단: 셋 중 하나를 골라 이번 라운드 동안 효과를 받아요 */
  const BLESSINGS = [
    { id: 'wind', n: '바람의 축복', em: '🍃', d: '이동 속도 +10%', k: 'speed', v: .1, col: '#4ade80' },
    { id: 'leap', n: '도약의 축복', em: '🐇', d: '점프 힘 +8%', k: 'jump', v: .08, col: '#f472b6' },
    { id: 'calm', n: '고요의 축복', em: '🕯️', d: '움직이는 장애물 -20%', k: 'slow', v: .2, col: '#c4b5fd' },
    { id: 'gold', n: '황금의 축복', em: '💰', d: '구간 동전 +40%', k: 'coin', v: .4, col: '#fde047' },
    { id: 'ward', n: '수호의 축복', em: '🛡️', d: '장애물을 한 번 막아 줘요', k: 'ward', v: 1, col: '#38bdf8' },
    { id: 'wing', n: '날개의 축복', em: '🪽', d: '공중 점프 +1', k: 'air', v: 1, col: '#e0f2fe' },
    { id: 'gift', n: '선물의 축복', em: '🎁', d: '장비 2개를 받아요', k: 'gear', v: 2, col: '#fb923c' },
    { id: 'hour', n: '모래의 축복', em: '⏳', d: '남은 시간 +45초', k: 'time', v: 45, col: '#fbbf24' },
    { id: 'curse', n: '위험한 거래', em: '💀', d: '장애물이 25% 빨라지고 구간 동전 2배', k: 'risk', v: 1, col: '#ef4444' }
  ];

  /* 용암 추격: 구간 수 · 처음 돌파 보상 */
  const RUSH = {
    secs: 16, startY: -16, base: .42, accel: .0065, gap: 26, freeze: 6, daily: 300, dailyNeed: 4,
    marks: [{ n: 3, coin: 300 }, { n: 6, coin: 700 }, { n: 9, coin: 1200 }, { n: 12, coin: 2000 }, { n: 16, coin: 4000, title: '🌋 용암보다 빠른 자' }]
  };

  /* 하늘 테마: auto 는 탑 종류에 맞춰 바뀌어요 */
  const SKIES = [
    { id: 'auto', n: '탑에 맞추기', em: '🎨', price: 0 },
    { id: 'sunset', n: '보라 노을', em: '🌇', price: 0, top: '#3b1e8a', mid: '#f9a8d4', low: '#f97316', cloud: '#fbcfe8' },
    { id: 'day', n: '맑은 낮', em: '🌤️', price: 500, top: '#2563eb', mid: '#bae6fd', low: '#60a5fa', cloud: '#ffffff' },
    { id: 'night', n: '별밤', em: '🌌', price: 1500, top: '#020617', mid: '#312e81', low: '#0f172a', cloud: '#6366f1', stars: 1 },
    { id: 'aurora', n: '오로라', em: '🌠', price: 3000, top: '#04121f', mid: '#10b981', low: '#1e1b4b', cloud: '#5eead4', stars: 1 },
    { id: 'candy', n: '솜사탕', em: '🍬', price: 2500, top: '#a78bfa', mid: '#fbcfe8', low: '#a5f3fc', cloud: '#fdf2f8' },
    { id: 'inferno', n: '지옥 불길', em: '🔥', price: 4000, top: '#1c0505', mid: '#dc2626', low: '#450a0a', cloud: '#7f1d1d', stars: 1 }
  ];
  const MODESKY = { easy: 'day', challenge: 'sunset', daily: 'candy', pro: 'inferno', lava: 'inferno', practice: 'day', train: 'day', story: 'sunset', endless: 'night', boss: 'night', rival: 'day', license: 'day', forge: 'sunset', weekmap: 'aurora' };

  /* 첫 등반 안내 (touch / key 글) */
  const TUTSTEPS = [
    { id: 'move', touch: '왼쪽 동그란 조이스틱을 밀어 걸어 보세요', key: 'W A S D 키로 걸어 보세요' },
    { id: 'look', touch: '화면 빈 곳을 옆으로 밀어 시점을 돌려 보세요', key: '마우스로 끌어 시점을 돌려 보세요' },
    { id: 'jump', touch: '오른쪽 초록 "점프" 버튼을 두 번 눌러 보세요', key: '스페이스로 두 번 점프해 보세요' },
    { id: 'rest', touch: '노란 빛기둥이 서 있는 흰 쉼터까지 올라가요!', key: '노란 빛기둥이 서 있는 흰 쉼터까지 올라가요!' }
  ];

  /* 추가 업적 */
  D.ACHS.push(
    { id: 'fl15', n: '물 흐르듯', d: '흐름 15 달성', k: 'flow', v: 15, coin: 400 },
    { id: 'fl35', n: '멈추지 않는 발', d: '흐름 35 달성', k: 'flow', v: 35, coin: 1200 },
    { id: 'bl10', n: '제단 순례자', d: '축복 10번 받기', k: 'bless', v: 10, coin: 500 },
    { id: 'lv9', n: '뜨거운 추격', d: '용암 추격 9구간', k: 'rush', v: 9, coin: 900 },
    { id: 'cx32', n: '탑의 모든 길', d: '서로 다른 구간 32종 통과', k: 'kinds', v: 32, coin: 3000 }
  );
  D.GEARS.push(
    { id: 'magnet', n: '동전 자석', em: '🧲', d: '14초 동안 멀리 있는 동전이 끌려와요', col: '#f87171' },
    { id: 'stop', n: '정지 시계', em: '⏲️', d: '5초 동안 움직이는 장애물이 멈춰요', col: '#e2e8f0' },
    { id: 'jet', n: '제트팩', em: '🛩️', d: '4초 동안 점프를 누르면 날아올라요', col: '#94a3b8' }
  );
  D.ACHS.push(
    { id: 'ch1', n: '보물 발견', d: '보물 상자 1개 열기', k: 'chests', v: 1, coin: 200 },
    { id: 'ch20', n: '보물 사냥꾼', d: '보물 상자 20개 열기', k: 'chests', v: 20, coin: 1200 }
  );
  Object.assign(D, { BLESSINGS, RUSH, SKIES, MODESKY, TUTSTEPS });
})();
