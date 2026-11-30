/* SABLOX 아바타 아이템 — 카탈로그 + 3D 장착 모듈
 * 플랫폼(아바타 화면)과 모든 3D 게임이 같이 쓴다.
 * 아이템 = 디자인(모양/무늬) × 색. 모자·머리·얼굴·등·손·목은 3D 블록 모델,
 * 상의·하의·신발은 캐릭터 몸에 입혀지는 무늬(텍스처)다.
 * 아이템 ID 형식: "카테고리.디자인번호.색번호"  예) hat.12.3
 */
(function (root) {
  'use strict';

  /* ---------- 색 도구 ---------- */
  const hex2 = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const toHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const shade = (h, f) => { const [r, g, b] = hex2(h), t = f < 0 ? 0 : 255, p = Math.abs(f); return toHex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p); };
  const lum = h => { const [r, g, b] = hex2(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const sec = A => (lum(A) > 0.72 ? '#334155' : '#ffffff');
  const rng = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

  const C = {
    red: ['빨강', '#ef4444'], orange: ['주황', '#f97316'], yellow: ['노랑', '#facc15'], lime: ['연두', '#84cc16'],
    green: ['초록', '#22c55e'], teal: ['청록', '#14b8a6'], sky: ['하늘', '#38bdf8'], blue: ['파랑', '#3b82f6'],
    navy: ['남색', '#1e3a8a'], purple: ['보라', '#8b5cf6'], pink: ['분홍', '#ec4899'], magenta: ['자주', '#a21caf'],
    brown: ['갈색', '#92400e'], black: ['검정', '#1f2937'], gray: ['회색', '#9ca3af'], white: ['흰색', '#f8fafc'], gold: ['금색', '#f5c542']
  };
  const pick = (...ks) => ks.map(k => ({ name: C[k][0], hex: C[k][1] }));
  const HAIRC = [['검정', '#1b1b1b'], ['갈색', '#5a3a22'], ['금발', '#e8c75a'], ['주황', '#c2571a'], ['빨강', '#c1121f'],
    ['파랑', '#2563eb'], ['분홍', '#ec4899'], ['보라', '#7c3aed'], ['초록', '#16a34a'], ['은색', '#e2e8f0']].map(([name, hex]) => ({ name, hex }));

  const SKINS = ['#fde4c8', '#f8d2a8', '#f1c27d', '#e0ac69', '#c68642', '#a0693a', '#8d5524', '#5c3a1e', '#fcd34d', '#a7f3d0'];
  const DEFAULT_SKIN = '#f1c27d';

  /* ---------- 캔버스 그리기 도구 ---------- */
  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const pat = (g, c, x, y, rows, s) => { s = s || 1; g.fillStyle = c; rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === 'X') g.fillRect(x + i * s, y + j * s, s, s); }); };
  const plus = (g, c, x, y) => { R(g, c, x + 1, y, 1, 3); R(g, c, x, y + 1, 3, 1); };
  const stripesH = (g, A, B, s, w, h) => { R(g, A, 0, 0, w, h); for (let y = 0; y < h; y += s * 2) R(g, B, 0, y + s, w, s); };
  const camo = (g, A, w, h) => {
    R(g, A, 0, 0, w, h); const r = rng(7), cs = [shade(A, -.4), shade(A, .3), shade(A, -.2)];
    for (let i = 0; i < 22; i++) R(g, cs[i % 3], Math.floor(r() * w), Math.floor(r() * h), 4 + Math.floor(r() * 6), 3 + Math.floor(r() * 5));
  };
  const HEART = ['.X.X.', 'XXXXX', '.XXX.', '..X..'].map(s => s.replace(/\./g, ' '));
  const SKULL = ['.XXXXXX.', 'XXXXXXXX', 'XX.XX.XX', 'XXXXXXXX', '.XXXXXX.', '.X.XX.X.', '..XXXX..'].map(s => s.replace(/\./g, ' '));
  const NUM7 = ['XXXXX', '    X', '   X ', '  X  ', '  X  ', '  X  ', '  X  '];
  const BOLT = ['   XX ', '  XX  ', ' XX   ', 'XXXXXX', '   XX ', '  XX  ', ' XX   ', ' X    '];

  /* ---------- 모자 ---------- */
  // [이름, 반폭, 윗면 높이, 띠 높이, 상자들]  상자 = [w,h,d,x,y,z,색]  (머리 크기 1 기준, 앞쪽 +z)
  const ring = (n, rad, y, sz, cols) => { const a = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; a.push([sz, sz, sz, Math.cos(t) * rad, y, Math.sin(t) * rad, cols[i % cols.length]]); } return a; };
  const HAT_BASE = [
    ['야구모자', .56, .8, .55, [[1.12, .3, 1.12, 0, .65, 0, 'm'], [.9, .06, .5, 0, .52, .72, 'a'], [.12, .06, .12, 0, .82, 0, 'a']]],
    ['비니', .57, .83, .6, [[1.14, .34, 1.14, 0, .66, 0, 'm'], [1.18, .12, 1.18, 0, .54, 0, 'a']]],
    ['탑햇', .65, 1.25, .62, [[1.3, .06, 1.3, 0, .53, 0, 'a'], [.86, .7, .86, 0, .9, 0, 'm'], [.9, .12, .9, 0, .62, 0, 'a']]],
    ['왕관', .56, .95, .6, [[1.12, .2, 1.12, 0, .6, 0, 'm'], [.16, .22, .16, -.42, .81, -.42, 'm'], [.16, .22, .16, .42, .81, -.42, 'm'], [.16, .22, .16, -.42, .81, .42, 'm'], [.16, .22, .16, .42, .81, .42, 'm'], [.16, .3, .16, 0, .85, .42, 'm'], [.1, .1, .06, 0, .62, .58, '#ef4444']]],
    ['카우보이모자', .75, .94, .6, [[1.5, .06, 1.15, 0, .53, 0, 'm'], [.86, .34, .86, 0, .7, 0, 'm'], [.9, .08, .9, 0, .58, 0, 'a'], [.4, .08, .4, 0, .9, 0, 'a']]],
    ['마법사모자', .7, 1.9, .56, [[1.4, .06, 1.4, 0, .53, 0, 'a'], [.96, .3, .96, 0, .7, 0, 'm'], [.74, .3, .74, 0, 1.0, 0, 'm'], [.52, .3, .52, 0, 1.3, 0, 'm'], [.3, .3, .3, 0, 1.6, 0, 'm'], [.18, .22, .18, 0, 1.85, -.08, 'm'], [.98, .08, .98, 0, .6, 0, '#ffd84a']]],
    ['파티모자', .3, 1.45, .6, [[.6, .2, .6, 0, .6, 0, 'm'], [.5, .2, .5, 0, .8, 0, 'a'], [.38, .2, .38, 0, 1.0, 0, 'm'], [.26, .2, .26, 0, 1.2, 0, 'a'], [.14, .14, .14, 0, 1.37, 0, '#ffd84a']]],
    ['요리사모자', .6, 1.3, .56, [[1.12, .2, 1.12, 0, .6, 0, 'a'], [1.2, .5, 1.2, 0, 1.0, 0, 'm'], [.9, .16, .9, 0, 1.3, 0, 'm']]],
    ['안전모', .56, .98, .58, [[1.14, .4, 1.14, 0, .68, 0, 'm'], [.9, .06, .4, 0, .52, .68, 'a'], [.2, .1, 1.0, 0, .9, 0, 'a']]],
    ['해적모자', .7, .8, .6, [[1.4, .3, .86, 0, .65, 0, 'm'], [.3, .3, .86, -.62, .7, 0, 'a'], [.3, .3, .86, .62, .7, 0, 'a'], [.2, .2, .04, 0, .65, .45, '#ffffff']]],
    ['머리띠', .56, .42, .32, [[1.1, .14, 1.1, 0, .32, 0, 'm'], [.18, .18, .06, .22, .34, .56, 'a']]],
    ['토끼귀', .56, 1.25, .52, [[1.1, .08, 1.1, 0, .52, 0, 'a'], [.18, .7, .1, -.22, .9, 0, 'm'], [.18, .7, .1, .22, .9, 0, 'm'], [.08, .5, .04, -.22, .9, .06, '#ffc0cb'], [.08, .5, .04, .22, .9, .06, '#ffc0cb']]],
    ['고양이귀', .56, .8, .52, [[1.1, .08, 1.1, 0, .52, 0, 'a'], [.26, .26, .12, -.32, .66, 0, 'm'], [.26, .26, .12, .32, .66, 0, 'm'], [.14, .12, .12, -.32, .84, 0, 'm'], [.14, .12, .12, .32, .84, 0, 'm'], [.12, .14, .04, -.32, .64, .06, '#ffc0cb'], [.12, .14, .04, .32, .64, .06, '#ffc0cb']]],
    ['악마뿔', .5, .98, .52, [[.14, .3, .14, -.3, .65, 0, 'm'], [.14, .3, .14, .3, .65, 0, 'm'], [.1, .2, .1, -.34, .88, 0, 'a'], [.1, .2, .1, .34, .88, 0, 'a']]],
    ['천사링', .38, 1.0, .85, [[.7, .06, .1, 0, .9, .3, 'm'], [.7, .06, .1, 0, .9, -.3, 'm'], [.1, .06, .7, .3, .9, 0, 'm'], [.1, .06, .7, -.3, .9, 0, 'm'], [.04, .3, .04, 0, .65, 0, 'm']]],
    ['프로펠러캡', .56, .98, .56, [[1.12, .25, 1.12, 0, .62, 0, 'm'], [.06, .14, .06, 0, .82, 0, '#444444'], [.9, .04, .16, 0, .9, 0, 'a'], [.16, .04, .9, 0, .9, 0, '#ffd84a']]],
    ['로봇안테나', .56, 1.05, .6, [[1.12, .1, 1.12, 0, .52, 0, '#9aa4b2'], [.06, .4, .06, 0, .7, 0, '#9aa4b2'], [.16, .16, .16, 0, .95, 0, 'm']]],
    ['꽃화관', .56, .64, .53, ring(8, .52, .56, .16, ['m', '#ffd84a', '#ff8cc8', 'w']).concat([[1.1, .06, 1.1, 0, .52, 0, '#2e9e44']])],
    ['바이킹투구', .58, .9, .58, [[1.14, .4, 1.14, 0, .68, 0, 'm'], [.16, .3, .16, -.62, .7, 0, '#f5f0d8'], [.16, .3, .16, .62, .7, 0, '#f5f0d8'], [.14, .3, .14, -.72, .92, 0, '#f5f0d8'], [.14, .3, .14, .72, .92, 0, '#f5f0d8'], [.12, .4, .06, 0, .4, .56, 'a']]],
    ['산타모자', .58, 1.3, .55, [[1.14, .36, 1.14, 0, .68, 0, 'm'], [1.18, .14, 1.18, 0, .54, 0, '#ffffff'], [.6, .3, .6, 0, .96, -.12, 'm'], [.34, .3, .34, 0, 1.2, -.3, 'm'], [.18, .18, .18, 0, 1.36, -.4, '#ffffff']]],
    ['밀짚모자', .8, .86, .56, [[1.6, .05, 1.6, 0, .52, 0, '#e6c27a'], [.96, .3, .96, 0, .7, 0, '#e6c27a'], [.98, .08, .98, 0, .58, 0, 'm']]],
    ['베레모', .58, .85, .6, [[1.16, .18, 1.16, 0, .6, 0, 'm'], [.96, .1, .96, 0, .72, 0, 'm'], [.08, .1, .08, 0, .8, 0, 'a']]],
    ['경찰모', .56, .9, .6, [[1.12, .3, 1.12, 0, .65, 0, 'm'], [.9, .05, .5, 0, .52, .7, '#111111'], [.18, .18, .04, 0, .65, .58, '#ffd84a'], [1.14, .12, 1.14, 0, .82, 0, 'a']]],
    ['우주헬멧', .68, .7, .0, [[1.34, 1.34, 1.34, 0, 0, 0, 'T'], [1.38, .12, 1.38, 0, -.52, 0, 'm'], [.06, .3, .06, .4, .9, 0, 'm'], [.14, .14, .14, .4, 1.08, 0, 'a']]]
  ];
  const HAT_DECO = [
    ['', () => []],
    ['방울', (w, top) => [[.2, .2, .2, 0, top + .1, 0, 'w']]],
    ['깃털', (w, top) => [[.05, .5, .05, w * .55, top + .08, -.05, '#ff5a5a'], [.05, .14, .05, w * .55 + .03, top + .38, -.05, '#ffd84a']]],
    ['별', (w, top) => [[.34, .1, .08, 0, top + .22, 0, '#ffd84a'], [.1, .34, .08, 0, top + .22, 0, '#ffd84a']]],
    ['꽃', (w, top) => [[.14, .14, .14, w * .35, top + .1, .1, '#ffd84a'], [.12, .12, .12, w * .35 + .14, top + .1, .1, '#ff8cc8'], [.12, .12, .12, w * .35 - .14, top + .1, .1, '#ff8cc8'], [.12, .12, .12, w * .35, top + .1, .24, '#ff8cc8'], [.12, .12, .12, w * .35, top + .1, -.04, '#ff8cc8']]],
    ['띠', (w, top, band) => [[w * 2 + .04, .1, w * 2 + .04, 0, band, 0, 'w']]]
  ];
  const HATS = [];
  HAT_BASE.forEach(b => HAT_DECO.forEach(d => {
    HATS.push({ name: b[0] + (d[0] ? '·' + d[0] : ''), boxes: () => b[4].concat(d[1](b[1], b[2], b[3])) });
  }));

  /* ---------- 머리 ---------- */
  const CAP = [1.06, .3, 1.06, 0, .5, 0, 'm'];
  const BACK = (h, y) => [1.06, h, .2, 0, y, -.45, 'm'];
  const HAIR = [
    ['짧은머리', [CAP, BACK(.6, .2), [.06, .25, .2, -.5, .25, .2, 'a'], [.06, .25, .2, .5, .25, .2, 'a']]],
    ['긴머리', [CAP, BACK(1.3, -.1), [.12, .9, .5, -.5, 0, -.1, 'm'], [.12, .9, .5, .5, 0, -.1, 'm']]],
    ['포니테일', [CAP, BACK(.6, .2), [.24, .7, .24, 0, .05, -.64, 'm'], [.28, .08, .28, 0, .38, -.6, 'a']]],
    ['양갈래', [CAP, BACK(.5, .25), [.22, .8, .22, -.62, -.05, -.1, 'm'], [.22, .8, .22, .62, -.05, -.1, 'm'], [.26, .08, .26, -.62, .4, -.1, 'a'], [.26, .08, .26, .62, .4, -.1, 'a']]],
    ['똥머리', [CAP, BACK(.5, .25), [.4, .4, .4, 0, .82, -.1, 'm'], [.44, .06, .44, 0, .64, -.1, 'a']]],
    ['모히칸', [[.16, .4, 1.0, 0, .65, 0, 'm'], [.16, .5, .2, 0, .2, -.5, 'm']]],
    ['아프로', [[1.4, .8, 1.2, 0, .6, -.15, 'm'], [1.2, .4, 1.0, 0, .2, -.2, 'm']]],
    ['단발', [CAP, BACK(.8, .1), [.1, .7, 1.0, -.54, 0, 0, 'm'], [.1, .7, 1.0, .54, 0, 0, 'm']]],
    ['스파이크', [CAP, BACK(.5, .25), [.18, .4, .18, -.3, .8, .3, 'm'], [.18, .5, .18, 0, .85, 0, 'm'], [.18, .4, .18, .3, .8, .3, 'm'], [.18, .4, .18, -.3, .8, -.3, 'm'], [.18, .4, .18, .3, .8, -.3, 'm']]],
    ['곱슬머리', [CAP, BACK(.6, .2)].concat(ring(8, .38, .72, .3, ['m']))],
    ['땋은머리', [CAP, BACK(.6, .2), [.22, 1.1, .22, 0, -.3, -.58, 'm'], [.26, .08, .26, 0, -.88, -.58, 'a']]],
    ['앞머리', [CAP, BACK(.6, .2), [1.06, .2, .12, 0, .38, .5, 'm']]],
    ['투블럭', [[1.06, .22, 1.06, 0, .5, 0, 'm'], [.9, .2, .9, 0, .7, 0, 'm'], BACK(.4, .28)]],
    ['리젠트', [CAP, BACK(.5, .25), [.9, .3, .5, 0, .72, .28, 'm']]],
    ['옆으로 넘김', [CAP, BACK(.6, .2), [.5, .5, .12, .25, .25, .5, 'm']]],
    ['민머리', []],
    ['레게머리', [CAP, BACK(.5, .25)].concat([-.4, -.24, -.08, .08, .24, .4].map(x => [.14, .9, .14, x, -.1, -.58, 'm']))],
    ['단발+핀', [CAP, BACK(.8, .1), [.1, .7, 1.0, -.54, 0, 0, 'm'], [.1, .7, 1.0, .54, 0, 0, 'm'], [.16, .16, .05, .3, .4, .54, '#ffd84a']]],
    ['웨이브 롱', [CAP, BACK(1.2, -.05), [.2, .9, .3, -.54, -.05, -.05, 'm'], [.2, .6, .3, -.58, -.3, .2, 'm'], [.2, .9, .3, .54, -.05, -.05, 'm'], [.2, .6, .3, .58, -.3, .2, 'm']]],
    ['숏컷 웨이브', [[1.1, .2, 1.1, 0, .55, 0, 'm'], [.9, .15, .9, 0, .7, 0, 'm'], BACK(.5, .25)]]
  ].map(h => ({ name: h[0], boxes: () => h[1] }));

  /* ---------- 얼굴 ---------- */
  const rim = (x, y, w, h, z, t, c) => [[w, t, .04, x, y + h / 2 - t / 2, z, c], [w, t, .04, x, y - h / 2 + t / 2, z, c], [t, h, .04, x - w / 2 + t / 2, y, z, c], [t, h, .04, x + w / 2 - t / 2, y, z, c]];
  const temples = (c, y) => [[.04, .05, .5, -.52, y, .25, c], [.04, .05, .5, .52, y, .25, c]];
  const Z = .52;
  const FACE = [
    ['둥근안경', () => [].concat(rim(-.22, .02, .3, .3, Z, .05, 'm'), rim(.22, .02, .3, .3, Z, .05, 'm'), [[.14, .05, .04, 0, .05, Z, 'm']], temples('m', .05))],
    ['사각안경', () => [].concat(rim(-.24, .02, .38, .24, Z, .05, 'm'), rim(.24, .02, .38, .24, Z, .05, 'm'), [[.1, .05, .04, 0, .05, Z, 'm']], temples('m', .05))],
    ['선글라스', () => [[.4, .24, .05, -.24, .02, Z, '#111111'], [.4, .24, .05, .24, .02, Z, '#111111'], [1.04, .06, .05, 0, .12, Z, 'm'], [.1, .05, .05, 0, .05, Z, 'm']].concat(temples('m', .1))],
    ['외알안경', () => [].concat(rim(.22, .02, .32, .32, Z, .05, 'm'), [[.02, .6, .02, .38, -.3, Z, '#ffd84a']])],
    ['3D안경', () => [[.4, .26, .05, -.24, .02, Z, ['#ff3b3b', .7]], [.4, .26, .05, .24, .02, Z, ['#3bdcff', .7]], [1.04, .06, .06, 0, .15, Z, '#ffffff'], [.06, .26, .06, 0, .02, Z, '#ffffff']].concat(temples('#ffffff', .08))],
    ['수경', () => [[.46, .3, .1, -.24, .02, .54, 'm'], [.46, .3, .1, .24, .02, .54, 'm'], [.36, .22, .12, -.24, .02, .54, 'T'], [.36, .22, .12, .24, .02, .54, 'T'], [.04, .14, 1.08, -.54, .05, 0, 'a'], [.04, .14, 1.08, .54, .05, 0, 'a'], [1.08, .14, .04, 0, .05, -.54, 'a']]],
    ['VR헤드셋', () => [[1.0, .4, .3, 0, .02, .62, '#1f2937'], [.9, .06, .32, 0, .02, .62, 'm'], [.04, .2, 1.0, -.52, .05, 0, '#374151'], [.04, .2, 1.0, .52, .05, 0, '#374151'], [1.08, .2, .04, 0, .05, -.54, '#374151']]],
    ['안대', () => [[.3, .26, .04, .22, .02, Z, '#111111'], [1.1, .05, 1.1, 0, .2, 0, '#111111']]],
    ['수술마스크', () => [[.9, .4, .06, 0, -.28, Z, 'm'], [.04, .1, .5, -.47, -.15, .25, '#ffffff'], [.04, .1, .5, .47, -.15, .25, '#ffffff']]],
    ['닌자복면', () => [[1.1, .46, 1.1, 0, -.27, 0, 'm'], [1.1, .1, 1.1, 0, .22, 0, 'a']]],
    ['콧수염', () => [[.5, .08, .06, 0, -.17, Z, 'm'], [.14, .1, .06, -.28, -.22, Z, 'm'], [.14, .1, .06, .28, -.22, Z, 'm']]],
    ['턱수염', () => [[.8, .3, .08, 0, -.35, .51, 'm'], [.12, .4, .4, -.5, -.15, .2, 'm'], [.12, .4, .4, .5, -.15, .2, 'm']]],
    ['광대코', () => [[.18, .18, .14, 0, -.08, .56, 'm']]],
    ['고양이수염', () => [].concat([0, 1, 2].map(i => [.34, .03, .03, -.52, -.08 - i * .06, .52, 'm']), [0, 1, 2].map(i => [.34, .03, .03, .52, -.08 - i * .06, .52, 'm']), [[.1, .08, .05, 0, -.08, Z, '#ff8cc8']])],
    ['큰뿔테안경', () => [].concat(rim(-.25, .0, .42, .4, Z, .07, 'm'), rim(.25, .0, .42, .4, Z, .07, 'm'), [[.1, .07, .04, 0, .1, Z, 'm']], temples('m', .08))],
    ['볼터치', () => [[.18, .1, .04, -.3, -.15, Z, 'm'], [.18, .1, .04, .3, -.15, Z, 'm']]],
    ['번개페인트', () => [[.06, .16, .03, -.3, -.05, Z, 'm'], [.12, .06, .03, -.27, -.12, Z, 'm'], [.06, .14, .03, -.24, -.22, Z, 'm']]],
    ['별볼', () => [[.2, .06, .03, -.3, -.15, Z, 'm'], [.06, .2, .03, -.3, -.15, Z, 'm']]],
    ['주근깨', () => [[-.3, -.1], [-.2, -.16], [-.36, -.18], [.3, -.1], [.2, -.16], [.36, -.18]].map(p => [.05, .05, .03, p[0], p[1], Z, 'm'])],
    ['호랑이줄무늬', () => [0, 1, 2].reduce((a, i) => a.concat([[.2, .04, .03, -.38, -.1 - i * .07, Z, 'm'], [.2, .04, .03, .38, -.1 - i * .07, Z, 'm']]), [])],
    ['아이블랙', () => [[.28, .05, .03, -.22, -.1, Z, 'm'], [.28, .05, .03, .22, -.1, Z, 'm']]],
    ['하트볼', () => [[.06, .06, .03, .24, -.1, Z, 'm'], [.06, .06, .03, .34, -.1, Z, 'm'], [.16, .06, .03, .29, -.16, Z, 'm'], [.06, .06, .03, .29, -.22, Z, 'm']]],
    ['눈물방울', () => [[.05, .14, .03, .25, -.15, Z, '#6ec1ff'], [.08, .05, .03, .25, -.24, Z, '#6ec1ff']]],
    ['전사줄', () => [[.8, .07, .03, 0, -.04, Z, 'm']]]
  ].map(f => ({ name: f[0], boxes: f[1] }));

  /* ---------- 상의 (몸에 입히는 무늬) ---------- */
  // [이름, 소매길이(0 민소매 / .45 반팔 / 1 긴팔), 그리기(g, 주색A, 보조색B, 종류)]  종류: front/side/arm
  const TOP = [
    ['티셔츠', .45, (g, A) => R(g, A, 0, 0, 32, 32)],
    ['긴팔티', 1, (g, A) => R(g, A, 0, 0, 32, 32)],
    ['민소매', 0, (g, A) => R(g, A, 0, 0, 32, 32)],
    ['줄무늬 티', .45, (g, A, B) => stripesH(g, A, B, 4, 32, 32)],
    ['줄무늬 긴팔', 1, (g, A, B) => stripesH(g, A, B, 3, 32, 32)],
    ['세로줄 셔츠', 1, (g, A, B) => { R(g, A, 0, 0, 32, 32); for (let x = 0; x < 32; x += 8) R(g, B, x + 3, 0, 3, 32); }],
    ['체크 셔츠', 1, (g, A, B) => { R(g, A, 0, 0, 32, 32); g.globalAlpha = .55; for (let i = 0; i < 32; i += 8) { R(g, B, i + 2, 0, 3, 32); R(g, B, 0, i + 2, 32, 3); } g.globalAlpha = 1; }],
    ['물방울 티', .45, (g, A, B) => { R(g, A, 0, 0, 32, 32); for (let y = 2; y < 32; y += 8) for (let x = ((y / 8) | 0) % 2 ? 6 : 2; x < 32; x += 8) R(g, B, x, y, 3, 3); }],
    ['별무늬 티', .45, (g, A, B) => { R(g, A, 0, 0, 32, 32); for (let y = 3; y < 32; y += 10) for (let x = ((y / 10) | 0) % 2 ? 9 : 4; x < 32; x += 10) plus(g, B, x, y); }],
    ['하트무늬 티', .45, (g, A, B) => { R(g, A, 0, 0, 32, 32); for (let y = 2; y < 32; y += 9) for (let x = ((y / 9) | 0) % 2 ? 9 : 3; x < 30; x += 12) pat(g, B, x, y, HEART); }],
    ['카모 셔츠', 1, (g, A) => camo(g, A, 32, 32)],
    ['후드티', 1, (g, A, B, k) => { R(g, A, 0, 0, 32, 32); R(g, shade(A, -.25), 0, 0, 32, 3); if (k === 'front') { R(g, shade(A, -.15), 6, 20, 20, 9); R(g, B, 12, 3, 1, 8); R(g, B, 19, 3, 1, 8); } }],
    ['점퍼', 1, (g, A, B, k) => { R(g, A, 0, 0, 32, 32); R(g, shade(A, -.3), 0, 0, 32, 3); R(g, shade(A, -.2), 0, 29, 32, 3); if (k === 'front') R(g, B, 15, 3, 2, 29); }],
    ['멜빵바지 상의', .45, (g, A, B, k) => { R(g, B, 0, 0, 32, 32); if (k === 'front') { R(g, A, 8, 0, 4, 10); R(g, A, 20, 0, 4, 10); R(g, A, 6, 10, 20, 22); R(g, shade(A, -.2), 12, 16, 8, 6); } else if (k !== 'arm') R(g, A, 0, 12, 32, 20); }],
    ['교복 재킷', 1, (g, A, B, k) => { R(g, A, 0, 0, 32, 32); if (k === 'front') { for (let y = 0; y < 12; y++) R(g, '#ffffff', 10 + (y >> 1), y, 12 - y, 1); R(g, '#c1121f', 15, 6, 2, 9); } }],
    ['갑옷', 1, (g, A, B, k) => { R(g, '#9aa4b2', 0, 0, 32, 32); R(g, '#6b7280', 0, 10, 32, 1); R(g, '#6b7280', 0, 21, 32, 1); R(g, '#6b7280', 15, 0, 2, 32); R(g, '#e5e7eb', 2, 2, 2, 2); R(g, '#e5e7eb', 28, 2, 2, 2); if (k === 'front') R(g, A, 12, 12, 8, 8); else R(g, A, 0, 0, 32, 3); }],
    ['기사 튜닉', .45, (g, A, B, k) => { R(g, A, 0, 0, 32, 32); R(g, '#5b3a1a', 0, 22, 32, 4); R(g, '#ffd84a', 14, 22, 4, 4); if (k === 'front') { R(g, B, 15, 4, 3, 12); R(g, B, 10, 8, 13, 3); } }],
    ['우주복', 1, (g, A, B, k) => { R(g, '#f1f5f9', 0, 0, 32, 32); R(g, '#94a3b8', 0, 16, 32, 2); if (k === 'front') { R(g, A, 3, 4, 8, 6); R(g, A, 21, 4, 8, 6); R(g, '#ef4444', 14, 6, 4, 4); } else R(g, A, 0, 0, 32, 3); }],
    ['해적 줄무늬', 1, (g, A, B) => stripesH(g, A, B, 4, 32, 32)],
    ['잠수복', 1, (g, A, B, k) => { R(g, '#1f2937', 0, 0, 32, 32); R(g, A, 0, 0, 4, 32); R(g, A, 28, 0, 4, 32); if (k === 'front') R(g, A, 15, 0, 2, 14); if (k === 'arm') R(g, A, 0, 0, 32, 3); }],
    ['한복 저고리', 1, (g, A, B, k) => { R(g, A, 0, 0, 32, 32); R(g, B, 10, 0, 12, 3); if (k === 'front') { R(g, B, 14, 3, 4, 12); R(g, '#c1121f', 12, 14, 8, 2); R(g, '#c1121f', 20, 16, 2, 8); } }],
    ['유니폼 7번', .45, (g, A, B, k) => { R(g, A, 0, 0, 32, 32); R(g, B, 0, 0, 3, 32); R(g, B, 29, 0, 3, 32); if (k === 'front') pat(g, B, 11, 8, NUM7, 2); }],
    ['번개 티셔츠', .45, (g, A, B, k) => { R(g, A, 0, 0, 32, 32); if (k === 'front') pat(g, '#ffd84a', 10, 7, BOLT, 2); }],
    ['타이다이', .45, (g, A, B) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 22); gr.addColorStop(0, B); gr.addColorStop(.4, A); gr.addColorStop(.7, shade(A, .4)); gr.addColorStop(1, shade(A, -.3)); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }],
    ['그라데이션 티', .45, (g, A) => { const gr = g.createLinearGradient(0, 0, 0, 32); gr.addColorStop(0, shade(A, .3)); gr.addColorStop(1, shade(A, -.45)); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }],
    ['조끼 셔츠', 1, (g, A, B, k) => { if (k === 'arm') { R(g, '#f8fafc', 0, 0, 32, 32); return; } if (k === 'front') { R(g, '#f8fafc', 0, 0, 32, 32); R(g, A, 0, 0, 10, 32); R(g, A, 22, 0, 10, 32); R(g, '#ffd84a', 7, 10, 2, 2); R(g, '#ffd84a', 7, 18, 2, 2); } else R(g, A, 0, 0, 32, 32); }],
    ['해골 티셔츠', .45, (g, A, B, k) => { R(g, '#17171c', 0, 0, 32, 32); R(g, A, 0, 0, 32, 3); if (k === 'front') pat(g, '#f1f5f9', 8, 8, SKULL, 2); }],
    ['의사 가운', 1, (g, A, B, k) => { R(g, '#f8fafc', 0, 0, 32, 32); if (k === 'front') { R(g, A, 12, 0, 8, 2); R(g, '#e2e8f0', 20, 18, 8, 6); R(g, A, 26, 16, 1, 4); plus(g, A, 5, 8); } else if (k === 'arm') R(g, A, 0, 28, 32, 4); }]
  ].map((t, i) => ({ name: t[0], sleeve: t[1], draw: t[2], i }));

  /* ---------- 하의 (다리에 입히는 무늬) ---------- */
  // [이름, 길이(0 = 다리 맨살), 그리기(g, 주색A, 밝은색B), 치마높이]
  const BOT = [
    ['긴바지', 1, (g, A) => R(g, A, 0, 0, 16, 32)],
    ['반바지', .5, (g, A) => R(g, A, 0, 0, 16, 32)],
    ['7부바지', .75, (g, A) => R(g, A, 0, 0, 16, 32)],
    ['청바지', 1, (g, A, B) => { R(g, A, 0, 0, 16, 32); R(g, B, 2, 2, 5, 1); R(g, B, 2, 2, 1, 5); R(g, B, 0, 29, 16, 1); }],
    ['카고바지', 1, (g, A) => { R(g, A, 0, 0, 16, 32); R(g, shade(A, -.2), 2, 12, 12, 8); R(g, shade(A, -.35), 2, 12, 12, 2); }],
    ['체크바지', 1, (g, A, B) => { R(g, A, 0, 0, 16, 32); g.globalAlpha = .5; for (let i = 0; i < 32; i += 8) { R(g, B, 0, i + 2, 16, 3); if (i < 16) R(g, B, i + 2, 0, 3, 32); } g.globalAlpha = 1; }],
    ['줄무늬바지', 1, (g, A, B) => { R(g, A, 0, 0, 16, 32); for (let x = 0; x < 16; x += 6) R(g, B, x + 2, 0, 2, 32); }],
    ['카모바지', 1, (g, A) => camo(g, A, 16, 32)],
    ['트레이닝바지', 1, (g, A, B) => { R(g, A, 0, 0, 16, 32); R(g, B, 0, 0, 2, 32); R(g, B, 14, 0, 2, 32); }],
    ['줄무늬반바지', .5, (g, A, B) => stripesH(g, A, B, 3, 16, 32)],
    ['호피바지', 1, (g, A) => { R(g, A, 0, 0, 16, 32); const r = rng(11); for (let i = 0; i < 16; i++) R(g, shade(A, -.6), Math.floor(r() * 14), Math.floor(r() * 30), 2, 2); }],
    ['패딩바지', 1, (g, A) => { R(g, A, 0, 0, 16, 32); for (let y = 5; y < 32; y += 6) R(g, shade(A, -.25), 0, y, 16, 1); }],
    ['갑옷바지', 1, (g, A) => { R(g, '#9aa4b2', 0, 0, 16, 32); R(g, '#6b7280', 0, 10, 16, 1); R(g, '#6b7280', 0, 21, 16, 1); R(g, A, 0, 0, 16, 3); }],
    ['우주복바지', 1, (g, A) => { R(g, '#f1f5f9', 0, 0, 16, 32); R(g, A, 0, 10, 16, 2); }],
    ['짧은치마', 0, (g, A) => R(g, A, 0, 0, 16, 32), .38],
    ['긴치마', 0, (g, A) => R(g, A, 0, 0, 16, 32), .8]
  ].map((b, i) => ({ name: b[0], len: b[1], draw: b[2], skirt: b[3] || 0, i }));

  /* ---------- 신발 (다리 아래쪽에 입히는 무늬) ---------- */
  // [이름, 다리에서 차지하는 높이, 그리기(g, y0, 높이px, 주색, 보조색, 피부)]
  const SHOE = [
    ['운동화', .16, (g, y, h, c, d) => { R(g, c, 0, y, 16, h); R(g, '#f8fafc', 0, 29, 16, 3); R(g, d, 0, y + Math.round(h * .35), 16, 2); }],
    ['부츠', .28, (g, y, h, c) => { R(g, c, 0, y, 16, h); R(g, shade(c, .3), 0, y, 16, 2); R(g, '#111111', 0, 29, 16, 3); }],
    ['샌들', .14, (g, y, h, c, d, s) => { R(g, s, 0, y, 16, h); R(g, c, 0, y + 2, 16, 2); R(g, c, 0, y + 6, 16, 2); R(g, c, 0, 30, 16, 2); }],
    ['맨발', 0, () => { }],
    ['하이탑', .26, (g, y, h, c, d) => { R(g, c, 0, y, 16, h); R(g, '#ffffff', 0, 27, 16, 5); R(g, d, 0, y + Math.round(h / 2), 16, 2); }],
    ['장화', .4, (g, y, h, c) => { R(g, c, 0, y, 16, h); R(g, shade(c, .4), 2, y + 2, 2, h - 6); R(g, shade(c, -.3), 0, y, 16, 2); R(g, '#111111', 0, 29, 16, 3); }],
    ['로퍼', .14, (g, y, h, c, d) => { R(g, c, 0, y, 16, h); R(g, shade(c, .3), 0, y, 16, 2); R(g, '#111111', 0, 30, 16, 2); R(g, d, 6, y + 3, 4, 1); }],
    ['로켓부츠', .24, (g, y, h, c) => { R(g, '#9aa4b2', 0, y, 16, h); R(g, c, 0, y + 3, 16, 3); R(g, '#ff9a1a', 0, 28, 16, 2); R(g, '#ffe066', 0, 30, 16, 2); }],
    ['슬리퍼', .1, (g, y, h, c) => { R(g, c, 0, y, 16, h); R(g, shade(c, -.4), 0, 30, 16, 2); }],
    ['스케이트', .2, (g, y, h, c) => { R(g, c, 0, y, 16, h); R(g, '#9aa4b2', 0, 27, 16, 1); R(g, '#e5e7eb', 0, 30, 16, 2); }],
    ['우주부츠', .3, (g, y, h, c) => { R(g, '#f1f5f9', 0, y, 16, h); R(g, c, 0, y + 3, 16, 3); R(g, '#6b7280', 0, 29, 16, 3); }],
    ['갑옷부츠', .28, (g, y, h, c) => { R(g, '#9aa4b2', 0, y, 16, h); R(g, '#6b7280', 0, y + Math.round(h / 2), 16, 1); R(g, c, 0, y, 16, 2); R(g, '#4b5563', 0, 29, 16, 3); }]
  ].map((s, i) => ({ name: s[0], h: s[1], draw: s[2], i }));

  /* ---------- 등 (몸통 좌표: 폭 1, 앞쪽 +z, 뒷면 z = -dd) ---------- */
  const mirror = bs => bs.concat(bs.map(b => [b[0], b[1], b[2], -b[3], b[4], b[5], b[6]]));
  const BACKI = [
    ['배낭', c => [[.8, 1.0, .3, 0, .05, -c.dd - .15, 'm'], [.7, .3, .12, 0, -.25, -c.dd - .35, 'a'], [.1, .9, .06, -.3, .2, c.dd + .02, 'a'], [.1, .9, .06, .3, .2, c.dd + .02, 'a']]],
    ['망토', c => [[1.0, 1.6, .08, 0, -.25, -c.dd - .04, 'm'], [1.1, .12, c.dd * 2 + .12, 0, c.hh, 0, 'a']]],
    ['천사 날개', c => mirror([[.14, .9, .12, .55, .35, -c.dd - .1, 'w'], [.5, .5, .1, .9, .3, -c.dd - .1, 'w'], [.4, .35, .1, 1.15, 0, -c.dd - .1, 'm'], [.3, .3, .1, 1.0, -.3, -c.dd - .1, 'w']])],
    ['악마 날개', c => mirror([[.1, 1.0, .1, .6, .4, -c.dd - .1, 'a'], [.5, .6, .04, .95, .3, -c.dd - .1, 'm'], [.4, .5, .04, 1.2, 0, -c.dd - .1, 'm'], [.1, .5, .1, 1.1, .6, -c.dd - .1, 'a']])],
    ['나비 날개', c => mirror([[.9, .8, .05, .8, .35, -c.dd - .06, 'm'], [.6, .55, .05, .6, -.35, -c.dd - .06, 'a'], [.2, .2, .06, .8, .35, -c.dd - .08, 'w'], [.14, .14, .06, .6, -.35, -c.dd - .08, 'w']])],
    ['용 날개', c => mirror([[.12, 1.1, .12, .55, .4, -c.dd - .1, '#3f2a1c'], [.7, .1, .1, .95, .85, -c.dd - .1, '#3f2a1c'], [.7, .8, .04, .95, .4, -c.dd - .1, 'm'], [.4, .6, .04, 1.4, .3, -c.dd - .1, 'a']])],
    ['제트팩', c => [[.3, .9, .3, -.28, .05, -c.dd - .2, '#9aa4b2'], [.3, .9, .3, .28, .05, -c.dd - .2, '#9aa4b2'], [.34, .12, .34, -.28, .5, -c.dd - .2, 'm'], [.34, .12, .34, .28, .5, -c.dd - .2, 'm'], [.16, .3, .16, -.28, -.55, -c.dd - .2, '#ff9a1a'], [.16, .3, .16, .28, -.55, -c.dd - .2, '#ff9a1a']]],
    ['거북이 등딱지', c => [[1.1, 1.1, .4, 0, .05, -c.dd - .2, 'm'], [.3, .3, .04, -.25, .3, -c.dd - .42, 'a'], [.3, .3, .04, .25, .3, -c.dd - .42, 'a'], [.3, .3, .04, 0, -.1, -c.dd - .42, 'a'], [.3, .3, .04, -.25, -.3, -c.dd - .42, 'a'], [.3, .3, .04, .25, -.3, -c.dd - .42, 'a']]],
    ['기타', c => [[.1, 1.4, .06, 0, .4, -c.dd - .05, '#3f2a1c'], [.6, .7, .15, 0, -.3, -c.dd - .1, 'm'], [.2, .2, .17, 0, -.3, -c.dd - .1, '#111111'], [.16, .16, .08, 0, 1.15, -c.dd - .05, 'a']]],
    ['화살통', c => [[.3, .9, .3, .25, .2, -c.dd - .2, '#8a5a2a'], [.04, .3, .04, .18, .75, -c.dd - .2, 'w'], [.04, .3, .04, .28, .75, -c.dd - .2, 'w'], [.1, .08, .06, .18, .95, -c.dd - .2, 'm'], [.1, .08, .06, .28, .95, -c.dd - .2, 'm']]],
    ['등 방패', c => [[.9, 1.0, .1, 0, 0, -c.dd - .1, 'm'], [.2, .8, .12, 0, 0, -c.dd - .1, 'a'], [.7, .2, .12, 0, 0, -c.dd - .1, 'a']]],
    ['여우 꼬리', c => [[.3, .3, .7, 0, -.5, -c.dd - .3, 'm'], [.34, .34, .4, 0, -.4, -c.dd - .7, 'm'], [.3, .3, .2, 0, -.35, -c.dd - .95, 'w']]],
    ['풍선 세 개', c => [[.02, 1.4, .02, 0, .8, -c.dd - .1, '#dddddd'], [.4, .5, .4, -.3, 1.7, -c.dd - .2, 'm'], [.4, .5, .4, .3, 1.7, -c.dd - .2, 'a'], [.4, .5, .4, 0, 2.0, -c.dd - .2, '#ffd84a']]],
    ['연', c => [[.7, .7, .04, 0, 1.0, -c.dd - .3, 'm'], [.2, .2, .05, 0, 1.0, -c.dd - .3, 'w'], [.02, .9, .02, 0, .35, -c.dd - .2, '#dddddd'], [.16, .1, .04, 0, .5, -c.dd - .25, 'a']]],
    ['요정 날개', c => mirror([[.4, .7, .04, .5, .45, -c.dd - .1, ['#ffffff', .55]], [.3, .5, .04, .45, -.1, -c.dd - .1, ['#ffffff', .5]], [.06, .9, .06, .3, .3, -c.dd - .08, 'm']])],
    ['배터리팩', c => [[.9, .7, .25, 0, .1, -c.dd - .14, '#6b7280'], [.7, .5, .05, 0, .1, -c.dd - .28, 'm'], [.1, .1, .06, -.2, .3, -c.dd - .3, '#22ff88'], [.1, .1, .06, .2, .3, -c.dd - .3, '#ff4466']]]
  ].map(b => ({ name: b[0], boxes: b[1] }));

  /* ---------- 손 (손 위치가 원점, 위쪽 +y) ---------- */
  const HAND = [
    ['검', () => [[.1, .3, .1, 0, 0, 0, '#6b3f1d'], [.34, .08, .12, 0, .18, 0, 'm'], [.12, 1.0, .04, 0, .72, 0, '#d7dde5'], [.06, .1, .05, 0, 1.27, 0, '#d7dde5']]],
    ['마법 지팡이', () => [[.07, 1.3, .07, 0, .55, 0, '#6b3f1d'], [.24, .24, .24, 0, 1.28, 0, 'm'], [.1, .34, .1, 0, 1.28, 0, 'w'], [.34, .1, .1, 0, 1.28, 0, 'w']]],
    ['풍선', () => [[.02, .9, .02, 0, .45, 0, '#dddddd'], [.5, .6, .5, 0, 1.15, 0, 'm'], [.12, .1, .12, 0, .82, 0, 'a']]],
    ['깃발', () => [[.06, 1.4, .06, 0, .65, 0, '#8a5a2a'], [.6, .4, .04, .33, 1.2, 0, 'm'], [.3, .12, .05, .2, 1.2, 0, 'w']]],
    ['랜턴', () => [[.3, .04, .04, 0, .5, 0, '#444444'], [.3, .06, .3, 0, .38, 0, 'm'], [.26, .3, .26, 0, .2, 0, '#ffe9a8'], [.3, .06, .3, 0, 0, 0, 'm']]],
    ['횃불', () => [[.1, .5, .1, 0, .2, 0, '#6b3f1d'], [.14, .12, .14, 0, .45, 0, 'm'], [.22, .3, .22, 0, .62, 0, '#ff9a1a'], [.12, .2, .12, 0, .84, 0, '#ffe066']]],
    ['우산', () => [[.04, 1.0, .04, 0, .4, 0, '#444444'], [1.0, .1, 1.0, 0, .95, 0, 'm'], [.6, .1, .6, 0, 1.05, 0, 'm'], [.2, .1, .2, 0, 1.12, 0, 'a']]],
    ['아이스크림', () => [[.2, .4, .2, 0, .2, 0, '#e0a560'], [.34, .3, .34, 0, .5, 0, 'm'], [.26, .2, .26, 0, .72, 0, 'a'], [.1, .1, .1, 0, .86, 0, '#dd1111']]],
    ['트로피', () => [[.3, .08, .3, 0, .04, 0, '#6b3f1d'], [.1, .3, .1, 0, .2, 0, 'm'], [.4, .3, .3, 0, .45, 0, 'm'], [.08, .18, .08, -.26, .45, 0, 'm'], [.08, .18, .08, .26, .45, 0, 'm']]],
    ['곡괭이', () => [[.08, 1.0, .08, 0, .45, 0, '#6b3f1d'], [.9, .12, .12, 0, .97, 0, 'm'], [.12, .2, .12, -.5, .88, 0, 'm'], [.12, .2, .12, .5, .88, 0, 'm']]],
    ['삽', () => [[.08, 1.0, .08, 0, .45, 0, '#6b3f1d'], [.32, .4, .08, 0, 1.15, 0, 'm'], [.2, .08, .12, 0, .96, 0, 'a']]],
    ['꽃다발', () => [[.1, .4, .1, 0, .2, 0, '#2e9e44'], [.2, .2, .2, -.15, .5, 0, 'm'], [.2, .2, .2, .15, .5, 0, 'a'], [.2, .2, .2, 0, .62, 0, '#ffd84a'], [.16, .16, .16, 0, .5, .15, 'w']]],
    ['막대사탕', () => [[.05, .7, .05, 0, .3, 0, '#ffffff'], [.5, .5, .1, 0, .8, 0, 'm'], [.3, .3, .12, 0, .8, 0, 'w']]],
    ['머그컵', () => [[.3, .3, .3, 0, .15, 0, 'm'], [.08, .18, .08, .2, .15, 0, 'm'], [.04, .2, .04, 0, .4, 0, '#eeeeee']]],
    ['책', () => [[.4, .5, .12, 0, .25, 0, 'm'], [.36, .46, .1, .02, .25, 0, '#ffffff'], [.04, .5, .14, -.2, .25, 0, 'a']]],
    ['방패', () => [[.8, .9, .1, 0, .4, .2, 'm'], [.2, .7, .12, 0, .4, .2, 'a'], [.6, .2, .12, 0, .5, .2, 'a']]]
  ].map(h => ({ name: h[0], boxes: h[1] }));

  /* ---------- 목 (몸통 위쪽 y = hh) ---------- */
  const NECK = [
    ['머플러', c => [[1.12, .24, c.dd * 2 + .1, 0, c.hh + .05, 0, 'm'], [.2, .7, .08, .3, c.hh - .35, c.dd + .06, 'm'], [.2, .08, .09, .3, c.hh - .2, c.dd + .06, 'w']]],
    ['넥타이', c => [[.9, .1, c.dd * 2 + .06, 0, c.hh, 0, 'w'], [.18, .14, .1, 0, c.hh - .05, c.dd + .05, 'm'], [.18, .7, .06, 0, c.hh - .45, c.dd + .04, 'm']]],
    ['나비넥타이', c => [[.9, .1, c.dd * 2 + .06, 0, c.hh, 0, 'w'], [.14, .14, .08, 0, c.hh - .05, c.dd + .05, 'a'], [.2, .16, .08, -.15, c.hh - .05, c.dd + .05, 'm'], [.2, .16, .08, .15, c.hh - .05, c.dd + .05, 'm']]],
    ['목걸이', c => [[.8, .04, c.dd * 2 + .04, 0, c.hh - .12, 0, '#ffd84a'], [.14, .14, .06, 0, c.hh - .3, c.dd + .04, 'm']]],
    ['메달', c => [[.1, .4, .04, 0, c.hh - .18, c.dd + .03, 'm'], [.2, .2, .06, 0, c.hh - .5, c.dd + .04, '#ffd84a']]],
    ['헤드폰', c => [[.2, .3, .3, -.5, c.hh - .1, 0, 'm'], [.2, .3, .3, .5, c.hh - .1, 0, 'm'], [1.0, .08, .1, 0, c.hh - .1, c.dd + .05, 'a']]],
    ['방울 목줄', c => [[1.1, .12, c.dd * 2 + .1, 0, c.hh + .02, 0, 'm'], [.14, .14, .12, 0, c.hh - .1, c.dd + .07, '#ffd84a']]],
    ['삼각 스카프', c => [[1.0, .2, c.dd * 2 + .08, 0, c.hh + .02, 0, 'm'], [.5, .3, .06, 0, c.hh - .18, c.dd + .05, 'm'], [.3, .2, .06, 0, c.hh - .4, c.dd + .05, 'm'], [.12, .12, .06, 0, c.hh - .55, c.dd + .05, 'm']]],
    ['하와이 레이', c => ring(8, .55, c.hh - .1, .16, ['m', '#ffd84a', '#ff8cc8']).map(b => [b[0], b[1], b[2], b[3], b[4], b[5] * (c.dd + .1) / .55, b[6]])],
    ['반다나', c => [[1.0, .2, c.dd * 2 + .08, 0, c.hh + .02, 0, 'm'], [.5, .3, .06, 0, c.hh - .18, c.dd + .05, 'm'], [.1, .1, .07, -.1, c.hh - .2, c.dd + .06, 'w'], [.1, .1, .07, .1, c.hh - .28, c.dd + .06, 'w']]],
    ['금체인', c => [[1.0, .08, c.dd * 2 + .1, 0, c.hh - .1, 0, '#ffd84a'], [.2, .2, .08, 0, c.hh - .3, c.dd + .05, 'm'], [.08, .4, .06, -.3, c.hh - .2, c.dd + .05, '#ffd84a'], [.08, .4, .06, .3, c.hh - .2, c.dd + .05, '#ffd84a']]],
    ['긴 목도리', c => [[1.12, .24, c.dd * 2 + .1, 0, c.hh + .05, 0, 'm'], [.22, 1.0, .08, -.3, c.hh - .6, c.dd + .06, 'm'], [.22, .2, .08, -.3, c.hh - 1.2, c.dd + .06, 'a']]]
  ].map(n => ({ name: n[0], boxes: n[1] }));

  /* ---------- 카테고리 표 ---------- */
  const hatC = pick('red', 'yellow', 'green', 'blue', 'pink', 'black');
  const faceC = pick('black', 'red', 'blue', 'pink', 'green', 'gold');
  const topC = pick('red', 'orange', 'yellow', 'green', 'teal', 'sky', 'blue', 'navy', 'purple', 'pink', 'black', 'white');
  const botC = pick('navy', 'black', 'gray', 'brown', 'red', 'green', 'blue', 'purple', 'pink', 'yellow');
  const shoeC = pick('white', 'black', 'red', 'blue', 'green', 'yellow', 'pink', 'brown');
  const backC = pick('red', 'blue', 'green', 'yellow', 'purple', 'black');
  const handC = pick('red', 'blue', 'green', 'yellow');
  const neckC = pick('red', 'blue', 'green', 'yellow', 'pink', 'black');
  const CATS = [
    { key: 'hat', label: '모자', icon: '🎩', designs: HATS, colors: hatC },
    { key: 'hair', label: '머리', icon: '💇', designs: HAIR, colors: HAIRC },
    { key: 'face', label: '얼굴', icon: '🕶️', designs: FACE, colors: faceC },
    { key: 'top', label: '상의', icon: '👕', designs: TOP, colors: topC },
    { key: 'bottom', label: '하의', icon: '👖', designs: BOT, colors: botC },
    { key: 'shoes', label: '신발', icon: '👟', designs: SHOE, colors: shoeC },
    { key: 'back', label: '등', icon: '🪽', designs: BACKI, colors: backC },
    { key: 'hand', label: '손', icon: '⚔️', designs: HAND, colors: handC },
    { key: 'neck', label: '목', icon: '🧣', designs: NECK, colors: neckC }
  ];
  const BY = {}; CATS.forEach(c => { BY[c.key] = c; });
  const KEYS = CATS.map(c => c.key);

  /* ---------- 아이템 ID ---------- */
  const idOf = (k, d, c) => k + '.' + d + '.' + c;
  function parse(id) {
    if (typeof id !== 'string') return null;
    const p = id.split('.'); const cat = BY[p[0]]; if (!cat) return null;
    const d = +p[1], c = +p[2];
    if (!(d >= 0 && d < cat.designs.length && c >= 0 && c < cat.colors.length)) return null;
    return { key: cat.key, d, c, design: cat.designs[d], hex: cat.colors[c].hex, colorName: cat.colors[c].name };
  }
  const nameOf = id => { const p = parse(id); return p ? p.colorName + ' ' + p.design.name : ''; };
  const total = () => CATS.reduce((a, c) => a + c.designs.length * c.colors.length, 0);
  const designTotal = () => CATS.reduce((a, c) => a + c.designs.length, 0);
  function normalize(cfg) {
    const out = {}; cfg = cfg || {};
    KEYS.forEach(k => { out[k] = parse(cfg[k]) ? cfg[k] : null; });
    out.skin = SKINS.includes(cfg.skin) ? cfg.skin : (typeof cfg.skin === 'string' && /^#[0-9a-f]{6}$/i.test(cfg.skin) ? cfg.skin : null);
    return out;
  }
  function randomItem(k) { const c = BY[k]; return idOf(k, Math.floor(Math.random() * c.designs.length), Math.floor(Math.random() * c.colors.length)); }

  /* ---------- 3D 장착 ---------- */
  const stores = new WeakMap();
  function store(THREE) {
    let s = stores.get(THREE);
    if (!s) {
      s = { box: new THREE.BoxGeometry(1, 1, 1), mats: {}, tex: {} };
      s.mat = (hex, a) => { const k = hex + '|' + a; return s.mats[k] || (s.mats[k] = new THREE.MeshLambertMaterial({ color: hex, transparent: a < 1, opacity: a, depthWrite: a >= 1 })); };
      stores.set(THREE, s);
    }
    return s;
  }
  function col(c, m) {
    if (Array.isArray(c)) return c;
    if (c === 'm') return [m, 1];
    if (c === 'a') return [shade(m, -.3), 1];
    if (c === 'l') return [shade(m, .35), 1];
    if (c === 'w') return ['#ffffff', 1];
    if (c === 'T') return ['#bfe8ff', .3];
    return [c, 1];
  }
  function addBoxes(THREE, parent, boxes, m, f, scale, pos) {
    const s = store(THREE), g = new THREE.Group();
    boxes.forEach(b => {
      const cc = col(b[6], m), mesh = new THREE.Mesh(s.box, s.mat(cc[0], cc[1]));
      mesh.scale.set(b[0], b[1], b[2]); mesh.position.set(b[3], b[4], b[5] * f); g.add(mesh);
    });
    g.scale.setScalar(scale); g.position.set(pos[0], pos[1], pos[2]); g.userData.sbxItem = true;
    parent.add(g); return g;
  }
  function texOf(THREE, key, w, h, draw) {
    const s = store(THREE);
    if (!s.tex[key]) {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'));
      const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
      if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      s.tex[key] = t;
    }
    return s.tex[key];
  }
  function texMat(base, tex) {
    const b = Array.isArray(base) ? base[0] : base, m = b.clone();
    m.map = tex; m.color.set(0xffffff); m.needsUpdate = true; return m;
  }
  function recolor(mat, hex) {
    const one = m => { if (m.map) return m; const c = m.clone(); c.color.set(hex); return c; };
    return Array.isArray(mat) ? mat.map(one) : one(mat);
  }

  /**
   * rig 설명서:
   *  front: 캐릭터 얼굴이 향한 쪽 (+1 이면 +z, -1 이면 -z)
   *  pants: 원래 바지 색(hex)
   *  head: {parent, pos:[x,y,z], size}      머리 중심과 머리 한 변 크기
   *  body: {parent, pos, u, hh, dd}         몸통 중심, 몸통 폭 u, 반높이/반깊이(폭 기준 비율)
   *  hand: {parent, pos, u} | null          오른손 위치
   *  meshes: {skin, torso, frontIdx, torsoSingle, armsFull, armsUpper, legs, shoeMeshes, hideHair, hideHat, hideAny}
   */
  function apply(THREE, rig, cfg) {
    const st = rig._sbx || (rig._sbx = { groups: [], saved: new Map(), vis: new Map() });
    st.groups.forEach(g => { if (g.parent) g.parent.remove(g); }); st.groups = [];
    st.saved.forEach((m, mesh) => { mesh.material = m; }); st.saved.clear();
    st.vis.forEach((v, o) => { o.visible = v; }); st.vis.clear();
    const setMat = (mesh, m) => { if (!mesh) return; if (!st.saved.has(mesh)) st.saved.set(mesh, mesh.material); mesh.material = m; };
    const setVis = (o, v) => { if (!o) return; if (!st.vis.has(o)) st.vis.set(o, o.visible); o.visible = v; };

    cfg = normalize(cfg);
    const it = {}; KEYS.forEach(k => { it[k] = parse(cfg[k]); });
    if (!KEYS.some(k => it[k]) && !cfg.skin) return;
    const M = rig.meshes || {}, f = rig.front || 1, skin = cfg.skin || DEFAULT_SKIN;

    (M.skin || []).forEach(mesh => setMat(mesh, recolor(mesh.material, skin)));

    if (it.top) {
      const d = it.top.design, A = it.top.hex, B = sec(A), k = 'top' + d.i + A;
      const tf = texOf(THREE, k + 'f', 32, 32, g => d.draw(g, A, B, 'front'));
      const ts = texOf(THREE, k + 's', 32, 32, g => d.draw(g, A, B, 'side'));
      const sl = Math.round(d.sleeve * 32);
      const ta = texOf(THREE, k + 'a' + skin, 32, 32, g => { d.draw(g, A, B, 'arm'); R(g, skin, 0, sl, 32, 32 - sl); });
      const tu = texOf(THREE, k + 'u', 32, 32, g => d.draw(g, A, B, 'arm'));
      (M.torso || []).forEach(mesh => {
        if (M.torsoSingle) setMat(mesh, texMat(mesh.material, tf));
        else { const ms = []; for (let i = 0; i < 6; i++) ms.push(texMat(mesh.material, i === M.frontIdx ? tf : ts)); setMat(mesh, ms); }
      });
      (M.armsFull || []).forEach(mesh => setMat(mesh, texMat(mesh.material, ta)));
      (M.armsUpper || []).forEach(mesh => setMat(mesh, texMat(mesh.material, tu)));
    }

    if (it.bottom || it.shoes) {
      const bd = it.bottom && it.bottom.design, A = it.bottom ? it.bottom.hex : (rig.pants || '#1e3a8a');
      const sd = it.shoes && it.shoes.design, sc = it.shoes ? it.shoes.hex : '#ffffff';
      const key = 'leg' + (bd ? bd.i : 'n') + A + (sd ? sd.i : 'n') + sc + skin;
      const tl = texOf(THREE, key, 16, 32, g => {
        const B = shade(A, .35);
        if (bd && bd.len > 0) { bd.draw(g, A, B); if (bd.len < 1) { const y = Math.round(bd.len * 32); R(g, skin, 0, y, 16, 32 - y); } }
        else if (bd) R(g, skin, 0, 0, 16, 32);
        else R(g, A, 0, 0, 16, 32);
        if (sd && sd.h > 0) { const hp = Math.round(sd.h * 32); sd.draw(g, 32 - hp, hp, sc, sec(sc), skin); }
      });
      (M.legs || []).forEach(mesh => setMat(mesh, texMat(mesh.material, tl)));
      (M.shoeMeshes || []).forEach(mesh => { if (sd && sd.h > 0) setMat(mesh, recolor(mesh.material, sc)); else if (sd) setVis(mesh, false); });
      if (bd && bd.skirt && rig.body) {
        const Bd = rig.body, hh = Bd.hh, dd = Bd.dd, l = bd.skirt;
        st.groups.push(addBoxes(THREE, Bd.parent, [[1.18, l, dd * 2 + .26, 0, -hh + l / 2 - .04, 0, 'm'], [1.22, .08, dd * 2 + .3, 0, -hh + .08, 0, 'a']], A, f, Bd.u, Bd.pos));
      }
    }

    const H = rig.head;
    if (H) {
      const addH = item => st.groups.push(addBoxes(THREE, H.parent, item.design.boxes(), item.hex, f, H.size, H.pos));
      if (it.hair) { addH(it.hair); (M.hideHair || []).forEach(o => setVis(o, false)); }
      if (it.hat) { addH(it.hat); (M.hideHat || []).forEach(o => setVis(o, false)); }
      if (it.hair || it.hat) (M.hideAny || []).forEach(o => setVis(o, false));
      if (it.face) addH(it.face);
    }
    const Bd = rig.body;
    if (Bd) {
      const ctx = { hh: Bd.hh, dd: Bd.dd };
      ['back', 'neck'].forEach(k => { if (it[k]) st.groups.push(addBoxes(THREE, Bd.parent, it[k].design.boxes(ctx), it[k].hex, f, Bd.u, Bd.pos)); });
    }
    if (it.hand && rig.hand) st.groups.push(addBoxes(THREE, rig.hand.parent, it.hand.design.boxes(), it.hand.hex, f, rig.hand.u, rig.hand.pos));
  }

  /** 미리보기용 기본 캐릭터 (플랫폼 아바타 화면) */
  function makeFigure(THREE) {
    const s = store(THREE), g = new THREE.Group();
    const mk = (w, h, d, x, y, z, hex) => { const m = new THREE.Mesh(s.box, new THREE.MeshLambertMaterial({ color: hex })); m.scale.set(w, h, d); m.position.set(x, y, z); g.add(m); return m; };
    const legL = mk(.42, 1.0, .46, -.23, .5, 0, '#1e3a8a'), legR = mk(.42, 1.0, .46, .23, .5, 0, '#1e3a8a');
    const torso = mk(1.0, 1.1, .56, 0, 1.55, 0, '#3b82f6');
    const armL = mk(.3, 1.0, .34, -.65, 1.55, 0, DEFAULT_SKIN), armR = mk(.3, 1.0, .34, .65, 1.55, 0, DEFAULT_SKIN);
    const head = mk(.86, .86, .86, 0, 2.5, 0, DEFAULT_SKIN);
    mk(.12, .14, .04, -.18, 2.52, .44, '#111111'); mk(.12, .14, .04, .18, 2.52, .44, '#111111'); mk(.26, .05, .04, 0, 2.3, .44, '#7a2e2e');
    const h1 = mk(.92, .22, .92, 0, 2.96, 0, '#3a2418'), h2 = mk(.92, .5, .16, 0, 2.7, -.38, '#3a2418');
    const rig = {
      front: 1, pants: '#1e3a8a',
      head: { parent: g, pos: [0, 2.5, 0], size: .86 },
      body: { parent: g, pos: [0, 1.55, 0], u: 1, hh: .55, dd: .28 },
      hand: { parent: g, pos: [.65, 1.05, .12], u: 1 },
      meshes: { skin: [head, armL, armR], torso: [torso], frontIdx: 4, armsFull: [armL, armR], legs: [legL, legR], hideHair: [h1, h2] }
    };
    return { root: g, rig };
  }

  root.SABLOX_AV = { CATS, KEYS, SKINS, DEFAULT_SKIN, total, designTotal, parse, nameOf, idOf, normalize, randomItem, apply, makeFigure, shade, _draw: { TOP, BOT, SHOE } };
})(typeof window !== 'undefined' ? window : globalThis);
