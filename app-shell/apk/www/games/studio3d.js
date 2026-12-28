/* FloxLand 스튜디오 공용: 맵 자료 → 3D 그리기, 종류 목록, 예제 맵 (에디터와 플레이 화면이 같이 써요) */
(function (w) {
  'use strict';
  const KINDS = {
    block: ['🧱 블록', '#94a3b8'], spawn: ['▶ 시작', '#22d3ee'], checkpoint: ['🚩 체크포인트', '#f472b6'], finish: ['🏁 도착', '#fbbf24'],
    lava: ['🔥 용암', '#ff5a1f'], spring: ['🟢 점프대', '#4ade80'], boost: ['⚡ 가속 발판', '#38bdf8'], coin: ['🪙 동전', '#facc15'],
    mover: ['↔ 움직이는 발판', '#e2e8f0'], vanish: ['🫥 사라지는 블록', '#a78bfa'], spinner: ['💥 회전 막대', '#ef4444'], tp: ['🌀 순간이동', '#c084fc'],
    key: ['🔑 열쇠', '#fde047'], door: ['🚪 문', '#92400e'], sign: ['💬 안내판', '#f8fafc'],
    npc: ['🙂 주민', '#38bdf8'], monster: ['🧟 몬스터', '#65a30d'], coil: ['🌀 점프 코일', '#f472b6'], shoes: ['👟 속도 신발', '#fb923c'], torch: ['🔦 손전등', '#fde68a'],
    car: ['🚗 자동차', '#dc2626'], board: ['🛹 비행 보드', '#06b6d4'], button: ['🧩 코딩 버튼', '#22c55e']
  };
  const SIZE = { spawn: [2, .2, 2], checkpoint: [2, .2, 2], finish: [3, .2, 3], lava: [4, .4, 4], spring: [1.5, .4, 1.5], boost: [2, .2, 4], coin: [.8, .8, .8], mover: [3, .5, 3], vanish: [2, .5, 2], spinner: [6, .4, .4], tp: [2, .2, 2], key: [.8, .8, .8], door: [3, 4, .6], sign: [1.2, 1.6, .2], npc: [1, 2, .6], monster: [1.2, 2, .8], coil: [.8, 1, .8], shoes: [1, .6, 1], torch: [.5, 1, .5], car: [2, 1, 3], board: [1.4, .25, 2.2], button: [1.6, .3, 1.6] };
  const MODES = [['solo', '🙂 혼자 도전 (친구도 보여요)'], ['tag', '🏃 술래잡기'], ['team', '🔴🔵 팀 동전 대결']];
  const WHEN = [['step', '밟으면'], ['coins', '동전을 ○개 모으면'], ['time', '○초가 지나면']];
  const ACT = [['hide', '묶음이 사라지게'], ['show', '묶음이 나타나게'], ['msg', '글 보여 주기'], ['win', '성공!']];
  const SKIES = [['☀️ 낮', '#7dd3fc'], ['🌇 노을', '#fb923c'], ['🌙 밤', '#0b1030'], ['🌸 분홍', '#fbcfe8']];
  const GROUNDS = [['🌿 잔디', '#4d9e3f'], ['🏖 모래', '#e0c27a'], ['❄️ 눈', '#e8f4ff'], ['☁️ 없음(하늘)', null]];
  const GOALS = [['finish', '🏁 도착하면 성공'], ['coins', '🪙 동전을 다 모으면 성공'], ['free', '🎈 자유 놀이(목표 없음)']];
  const MATS = ['플라스틱', '✨ 빛남', '🧊 유리', '🔩 금속'];
  const SHAPES = [['box', '네모'], ['cyl', '원기둥'], ['ball', '공'], ['ramp', '경사로']];
  const MAX = 800;
  const part = (k, x, y, z, o) => { const s = SIZE[k] || [2, 1, 2]; return Object.assign({ k, x, y, z, w: s[0], h: s[1], d: s[2], c: KINDS[k][1] }, o); };
  const B = (x, y, z, W, H, D, c, o) => part('block', x, y, z, Object.assign({ w: W, h: H, d: D, c: c || '#94a3b8' }, o));
  const empty = () => ({ v: 1, mode: 'solo', sky: 0, ground: 0, goal: 'finish', parts: [part('spawn', 0, 0, 6), part('finish', 0, 0, -8)] });
  /* x, z 는 가운데, y 는 바닥 높이 */
  const TEMPLATES = [
    ['🌿 빈 평지', '처음부터 마음대로 만들어요', () => empty()],
    ['🗼 점프 타워', '빙글빙글 올라가는 탑', () => {
      const p = [part('spawn', 0, 0, 10)];
      for (let i = 0; i < 24; i++) { const a = i * .62, y = i * 1.05; p.push(B(Math.round(Math.cos(a) * 8), y, Math.round(Math.sin(a) * 8), 3, .6, 3, ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'][i % 6])); if (i % 8 === 7) p.push(part('checkpoint', Math.round(Math.cos(a) * 8), y + .6, Math.round(Math.sin(a) * 8))); }
      p.push(B(0, 24.6, 0, 8, .6, 8, '#fbbf24'), part('finish', 0, 25.2, 0), B(0, 0, 0, 3, 24.6, 3, '#64748b'));
      return { v: 1, sky: 1, ground: 0, goal: 'finish', parts: p };
    }],
    ['🔥 용암 다리', '움직이는 발판으로 용암 건너기', () => ({ v: 1, sky: 2, ground: 3, goal: 'finish', parts: [
      B(0, 0, 14, 8, 1, 6, '#64748b'), part('spawn', 0, 1, 15), part('lava', 0, -3, -6, { w: 20, d: 40 }),
      B(0, 0, 8, 2, 1, 2), B(2, 0, 4, 2, 1, 2), part('mover', 0, .5, 0, { ax: 'x', dist: 4, spd: 1 }), part('vanish', 0, .5, -4, { w: 3, d: 3 }),
      B(0, 0, -8, 6, 1, 4, '#64748b'), part('checkpoint', 0, 1, -8), B(0, 0, -14, 8, 1, 8, '#64748b'), part('spinner', 0, 1.6, -14, { w: 6 }), B(0, 0, -23, 8, 1, 6, '#64748b'), part('finish', 0, 1, -23)] })],
    ['🪙 동전 마을', '마을 곳곳의 동전 모으기', () => {
      const p = [part('spawn', 0, 0, 0)];
      [[-12, -12, '#ef4444'], [12, -12, '#3b82f6'], [-12, 12, '#22c55e'], [12, 12, '#a855f7']].forEach(([x, z, c]) => {
        p.push(B(x, 0, z, 6, 3, 6, c), B(x, 3, z, 7, 1, 7, '#7c2d12'), part('coin', x, 4.6, z), B(x + (x < 0 ? 5 : -5), 0, z, 2, 2.8, 2, '#a16207'), B(x + (x < 0 ? 7 : -7), 0, z, 2, 1.4, 2, '#a16207'));
      });
      for (let i = -8; i <= 8; i += 4) p.push(part('coin', i, .6, -4), part('coin', i, .6, 4));
      p.push(part('sign', 2, 0, -1, { text: '동전을 모두 모아 보세요!' }));
      return { v: 1, sky: 0, ground: 0, goal: 'coins', parts: p };
    }],
    ['🧩 열쇠 미로', '열쇠를 찾아 문을 열어요', () => {
      const p = [part('spawn', -10, 0, 12)], wall = (x, z, W, D) => p.push(B(x, 0, z, W, 3, D, '#475569'));
      wall(0, 15, 26, 1); wall(0, -15, 26, 1); wall(-13, 0, 1, 29); wall(13, 0, 1, 29);
      wall(-5, 7, 15, 1); wall(5, -1, 15, 1); wall(-5, -8, 15, 1); wall(3, 9.5, 1, 4);
      p.push(part('key', 10, .6, 12), part('door', 7.5, 0, -8, { w: 10 }), part('finish', -9, 0, -12), part('coin', -10, .6, 3), part('coin', 9, .6, 3));
      return { v: 1, sky: 3, ground: 1, goal: 'finish', parts: p };
    }],
    ['☁️ 하늘 섬', '점프대와 순간이동으로 섬 여행', () => ({ v: 1, sky: 0, ground: 3, goal: 'finish', parts: [
      B(0, 0, 0, 10, 1, 10, '#4d9e3f'), part('spawn', 0, 1, 3), part('spring', 0, 1, -3), B(0, 4, -12, 8, 1, 8, '#4d9e3f'), part('checkpoint', 0, 5, -10),
      part('tp', 2, 5, -14, { pair: 1 }), part('tp', 20, 8, -14, { pair: 1 }), B(20, 7, -14, 8, 1, 8, '#e0c27a'), part('boost', 20, 8, -18), B(20, 7, -30, 6, 1, 6, '#e8f4ff'), part('finish', 20, 8, -30),
      part('coin', 0, 6, -12), part('coin', 20, 10, -23)] })],
    ['🧟 몬스터 마을', '주민과 이야기하고 몬스터를 피해요', () => ({ v: 1, mode: 'solo', sky: 2, ground: 0, goal: 'finish', parts: [
      part('spawn', 0, 0, 20), part('npc', 3, 0, 17, { text: '몬스터를 피해 북쪽 깃발까지 가! 신발과 자동차를 써 봐.' }), part('torch', -3, 0, 17), part('shoes', 0, 0, 14), part('car', 6, 0, 12),
      part('monster', -6, 0, 2, { spd: 3, range: 9 }), part('monster', 7, 0, -6, { spd: 3.5, range: 9 }), B(-8, 0, -4, 6, 3, 6, '#7c3aed'), B(9, 0, 6, 5, 3, 5, '#b45309'),
      part('coin', -12, .6, 2), part('coin', 12, .6, -6), part('finish', 0, 0, -20)] })],
    ['🧩 버튼 퍼즐', '코딩 버튼으로 문과 다리 열기', () => ({ v: 1, mode: 'solo', sky: 0, ground: 3, goal: 'finish', parts: [
      B(0, 0, 6, 12, 1, 14, '#64748b'), part('spawn', 0, 1, 10), part('sign', -3, 1, 8, { text: '초록 버튼을 밟아 보세요' }),
      part('button', 4, 1, 4, { when: 'step', act: 'hide', g: 1 }), B(0, 1, -.5, 12, 4, .6, '#92400e', { g: 1 }),
      part('button', -4, 1, 2, { when: 'step', act: 'show', g: 2 }), B(0, .5, -7, 3, .5, 12, '#22c55e', { g: 2 }),
      B(0, 0, -17, 10, 1, 8, '#64748b'), part('finish', 0, 1, -18)] })]
  ];

  /* ---------- 그리기 ---------- */
  let T = null; const geo = {};
  function rampGeo() {
    const g = new T.BoxGeometry(1, 1, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && p.getZ(i) < 0) p.setY(i, -.5); // -z 쪽이 낮아요
    g.computeVertexNormals(); return g;
  }
  const G = n => geo[n] || (geo[n] = n === 'cyl' ? new T.CylinderGeometry(.5, .5, 1, 24) : n === 'ball' ? new T.SphereGeometry(.5, 20, 14) : n === 'ramp' ? rampGeo() : n === 'torus' ? new T.TorusGeometry(.4, .14, 10, 24) : new T.BoxGeometry(1, 1, 1));
  function mat(c, m) {
    const o = { color: c };
    if (m === 1) { o.emissive = c; o.emissiveIntensity = .7; }
    if (m === 2) { o.transparent = true; o.opacity = .42; }
    if (m === 3) return new T.MeshStandardMaterial({ color: c, metalness: .75, roughness: .3 });
    return new T.MeshLambertMaterial(o);
  }
  function textSprite(txt) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#111827'; g.font = '700 32px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 50, 490);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c) })); s.scale.set(4, .75, 1); return s;
  }
  /* 조각 하나를 3D 물체로. 물체의 원점은 바닥 가운데예요. */
  function mesh(THREE, p) {
    T = THREE;
    const g = new T.Group(), add = (geoName, m, W, H, D, x, y, z) => { const me = new T.Mesh(G(geoName), m); me.scale.set(W, H, D); me.position.set(x || 0, y === undefined ? H / 2 : y, z || 0); g.add(me); return me; };
    const k = p.k, m = mat(p.c, p.m || 0);
    if (k === 'coin') add('cyl', mat(p.c, 1), p.w, .14, p.w, 0, p.h / 2).rotation.x = Math.PI / 2;
    else if (k === 'key') { add('torus', mat(p.c, 1), p.w, p.w, p.w, 0, p.h * .7); add('box', mat(p.c, 1), p.w * .16, p.h * .5, p.w * .16, 0, p.h * .2); }
    else if (k === 'npc' || k === 'monster') {
      const bad = k === 'monster', H = p.h;
      [-.2, .2].forEach(x => add('box', mat('#1e293b', 0), p.w * .28, H * .35, p.d * .5, x * p.w));
      add('box', m, p.w * .75, H * .35, p.d * .7, 0, H * .52);
      add('box', mat(bad ? '#a3e635' : '#fcd34d', 0), p.w * .6, H * .3, p.d * .8, 0, H * .85);
      [-.14, .14].forEach(x => add('box', mat(bad ? '#ef4444' : '#111111', 1), p.w * .1, H * .05, .05, x * p.w, H * .88, p.d * .42));
      const s = textSprite(bad ? '👾 몬스터' : '🙂 주민'); s.scale.set(2, .4, 1); s.position.y = H + .4; g.add(s);
    } else if (k === 'coil') { for (let i = 0; i < 3; i++) add('torus', mat(p.c, 1), p.w, p.w, p.w, 0, .2 + i * .3).rotation.x = Math.PI / 2; }
    else if (k === 'shoes') { [-.25, .25].forEach(x => add('box', m, p.w * .35, p.h, p.d, x * p.w)); }
    else if (k === 'torch') { add('cyl', mat('#475569', 0), p.w * .5, p.h * .7, p.w * .5); add('ball', mat(p.c, 1), p.w, p.w, p.w, 0, p.h * .85); }
    else if (k === 'car') {
      add('box', m, p.w, p.h * .55, p.d, 0, p.h * .5); add('box', mat('#bfdbfe', 2), p.w * .8, p.h * .45, p.d * .45, 0, p.h * 1.0, -p.d * .08);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => add('cyl', mat('#111827', 0), p.h * .5, .3, p.h * .5, x * p.w / 2, p.h * .25, z * p.d * .32).rotation.z = Math.PI / 2);
    } else if (k === 'board') { add('box', m, p.w, p.h, p.d); [-.6, .6].forEach(z => add('cyl', mat('#ffffff', 1), .3, .1, .3, 0, -.05, z)); }
    else if (k === 'button') { add('box', mat('#334155', 0), p.w, p.h * .5, p.d); add('cyl', mat(p.c, 1), p.w * .7, p.h * .6, p.d * .7, 0, p.h * .7); }
    else if (k === 'sign') { add('box', mat('#92400e', 0), .16, p.h * .7, .16); add('box', m, p.w, p.h * .5, p.d, 0, p.h * .8); const s = textSprite(p.text || '안내'); s.position.y = p.h + .55; g.add(s); }
    else if (k === 'spinner') { add('cyl', mat('#ffffff', 0), .35, p.h + .9, .35, 0, -.45 + (p.h + .9) / 2); g.userData.bar = add('box', m, p.w, p.h, p.d); }
    else {
      add(p.s && p.s !== 'box' && k === 'block' ? p.s : 'box', k === 'lava' ? new T.MeshBasicMaterial({ color: p.c }) : m, p.w, p.h, p.d);
      const top = p.h;
      if (k === 'spawn') add('box', mat('#ffffff', 1), p.w * .35, .06, p.d * .35, 0, top + .03);
      if (k === 'checkpoint' || k === 'finish') { add('cyl', mat('#ffffff', 0), .12, 2.4, .12, -p.w * .38, top + 1.2, -p.d * .38); add('box', mat(k === 'finish' ? '#111827' : p.c, 0), .9, .6, .08, -p.w * .38 + .5, top + 2.1, -p.d * .38); }
      if (k === 'spring') add('cyl', mat('#ffffff', 1), p.w * .6, .12, p.d * .6, 0, top + .06);
      if (k === 'boost') for (let i = -1; i <= 1; i++) add('box', mat('#ffffff', 1), p.w * .5, .06, .25, 0, top + .03, i * p.d * .25);
      if (k === 'tp') add('torus', mat(p.c, 1), p.w, p.w, p.w, 0, top + .1).rotation.x = Math.PI / 2;
    }
    g.position.set(p.x, p.y, p.z); g.rotation.y = (p.ry || 0) * Math.PI / 180;
    return g;
  }
  /* 하늘·바닥·빛 */
  function world(THREE, scene, map) {
    T = THREE;
    const sky = (SKIES[map.sky] || SKIES[0])[1];
    scene.background = new T.Color(sky); scene.fog = new T.Fog(sky, 70, 190);
    const g = new T.Group(); g.add(new T.HemisphereLight(map.sky === 2 ? '#8aa0ff' : '#ffffff', '#55657f', map.sky === 2 ? .6 : .85));
    const sun = new T.DirectionalLight('#ffffff', map.sky === 2 ? .35 : .65); sun.position.set(20, 40, 14); g.add(sun);
    const gr = GROUNDS[map.ground] || GROUNDS[0];
    if (gr[1]) { const f = new T.Mesh(new T.BoxGeometry(124, 1, 124), new T.MeshLambertMaterial({ color: gr[1] })); f.position.y = -.5; f.userData.ground = true; g.add(f); }
    scene.add(g); return g;
  }
  /* 올리기 전 검사 */
  function check(map) {
    const n = k => map.parts.filter(p => p.k === k).length;
    if (n('spawn') !== 1) return '▶ 시작을 딱 1개 놓아 주세요.';
    if (map.goal === 'finish' && !n('finish') && !map.parts.some(p => p.k === 'button' && p.act === 'win')) return '🏁 도착을 놓아 주세요.';
    if (map.goal === 'coins' && !n('coin')) return '🪙 동전을 1개 이상 놓아 주세요.';
    if (map.parts.filter(p => p.k === 'tp').some(a => map.parts.filter(b => b.k === 'tp' && (b.pair || 1) === (a.pair || 1)).length !== 2)) return '🌀 순간이동은 같은 번호가 2개여야 해요.';
    if (map.parts.length > MAX) return '조각은 ' + MAX + '개까지예요.';
    return '';
  }
  w.STUDIO = { MODES, WHEN, ACT, textSprite, KINDS, SKIES, GROUNDS, GOALS, MATS, SHAPES, SIZE, TEMPLATES, MAX, part, empty, mesh, world, check };
})(window);
