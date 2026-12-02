/* =====================================================================
   지옥의 탑 (Tower of Hell) — 게임 데이터
   구간 13종 · 장비 6종 · 변덕(뮤테이터) 5종 · 트레일 · 칭호 · 상점 · 미션 · 업적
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
    { id: 'gauntlet', n: '가시 복도', em: '⛓️', hard: 4 }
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
    { id: 'lv15', n: '베테랑', d: '레벨 15', k: 'lvl', v: 15 }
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

  window.TOHD = { SECTIONS, MUTATORS, GEARS, TRAILS, TITLES, STARTGEAR, UPGRADES, MISSIONS, ACHS, RBSHOP };
})();
