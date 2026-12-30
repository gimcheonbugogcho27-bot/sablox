import { test, expect } from '@playwright/test';
import fs from 'fs';
import { stubScript } from './stub.js';

const THREE_JS = fs.readFileSync('node_modules/three/build/three.min.js', 'utf8');
const base = 'http://localhost:3000';
const MAP = { v: 1, sky: 0, ground: 0, goal: 'finish', parts: [{ k: 'spawn', x: 0, y: 0, z: 6, w: 2, h: .2, d: 2, c: '#22d3ee' }, { k: 'finish', x: 0, y: 0, z: -8, w: 3, h: .2, d: 3, c: '#fbbf24' }] };

async function open(page, admin, rpc) {
  const errors = [];
  page.context().on('page', p => p.on('pageerror', e => errors.push(e.message)));
  page.on('pageerror', e => errors.push(e.message));
  const ctx = page.context();
  await ctx.route(/supabase\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: stubScript({ admin, rpc }) }));
  await ctx.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: THREE_JS }));
  await ctx.route(/\/config\.js/, r => r.fulfill({ contentType: 'application/javascript', body: "window.SABLOX_CONFIG={url:'http://stub.local',key:'stub'};" }));
  await page.addInitScript(() => { try { localStorage.setItem('sablox_tut_00000000-0000-0000-0000-000000000001', '1'); } catch (e) { /* 무시 */ } });
  await page.goto(base + '/');
  await page.waitForFunction(() => window.SABLOX_STUDIO && window.SBX_GO && window.SABLOX_MAPS && window.SABLOX_CORE.user());
  return errors;
}
const calls = (page, name) => page.evaluate(n => window.__rpcCalls.filter(c => c[0] === n).map(c => c[1]), name);

test('스튜디오: 예전 맵 만들기는 이전 안내, 3D 에디터로 놓기·되돌리기·테스트·올리기', async ({ page }) => {
  const errors = await open(page, false, { sg_save: { ok: true, id: 7, status: 'pending' }, sg_mine: [{ id: 3, title: '내 탑', status: 'rejected', note: '도착이 막혔어요', plays: 0 }] });
  await page.evaluate(() => window.SABLOX_MAPS.moved());
  await expect(page.locator('#mp-moved')).toContainText('플록스랜드 스튜디오로 이전');
  await page.locator('#mv-go').click();
  const scr = page.locator('#sbx-scr-studio');
  await expect(scr).toBeVisible();
  await expect(scr.locator('[data-tpl]')).toHaveCount(8);
  await expect(scr).toContainText('도착이 막혔어요');
  await scr.locator('[data-tpl="0"]').click();
  const ed = page.frameLocator('#sg-editor');
  await expect(ed.locator('#palette button')).toHaveCount(26);
  const frame = () => page.frames().find(f => f.url().includes('studio-edit'));
  const count = () => frame().evaluate(() => window.__editor.map.parts.length);
  await expect.poll(count).toBe(2);
  const at = await frame().evaluate(() => window.__editor.screenOf(6, 0, 0));
  await page.mouse.click(at[0], at[1]);
  await expect.poll(count).toBe(3);
  await ed.locator('#undo').click(); expect(await count()).toBe(2);
  await ed.locator('#redo').click(); expect(await count()).toBe(3);
  // 선택해서 크기 바꾸기 → 지우기
  await ed.locator('[data-tool="select"]').click();
  const top = await frame().evaluate(() => { const p = window.__editor.map.parts[2]; return window.__editor.screenOf(p.x, p.y + p.h, p.z); });
  await page.mouse.click(top[0], top[1]);
  await ed.locator('[data-pm="h"][data-d="1"]').click();
  expect(await frame().evaluate(() => window.__editor.map.parts[2].h)).toBe(1.5);
  await ed.locator('#del').click(); expect(await count()).toBe(2);
  // 테스트 플레이: 앞으로 가면 도착
  await ed.locator('#test-go').click();
  await expect.poll(() => page.frames().some(f => f.url().includes('studio.html?test=1'))).toBe(true);
  const play = page.frames().find(f => f.url().includes('studio.html?test=1'));
  await play.waitForFunction(() => window.__studio && window.SBX_POS());
  const done = await play.evaluate(() => { const S = window.__studio; dispatchEvent(new KeyboardEvent('keydown', { key: 'w' })); for (let i = 0; i < 400 && !S.state.over; i++) S.step(1 / 60); return S.state.over; });
  expect(done).toBe(true);
  await ed.locator('#test-x').click();
  await ed.locator('#pub').click(); // 테스트에서 성공했으므로 올리기 창이 열려요
  await ed.locator('#p-ok').click();
  await expect(ed.locator('#p-m')).toContainText('모두 적어');
  await ed.locator('#p-t').fill('첫 게임');
  await ed.locator('#p-d').fill('앞으로 달려요');
  await ed.locator('#p-ok').click();
  await expect(ed.locator('.modal')).toContainText('관리자 검토 후');
  const [sent] = await calls(page, 'sg_save');
  expect(sent.p_title).toBe('첫 게임');
  expect(sent.p_data.parts.length).toBe(2);
  await ed.locator('#p-done').click();
  await expect(page.locator('#sg-editor')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('스튜디오: 승인·반려, 공개 게임은 게임 목록에서 멀티 화면으로 실행', async ({ page }) => {
  const errors = await open(page, true, {
    sg_list: [{ id: 5, title: '하늘 달리기', descr: '점프해요', author_name: '민수', plays: 2 }],
    sg_pending: [{ id: 6, title: '용암 방', descr: '어려워요', author_name: '지우' }],
    sg_get: { title: '하늘 달리기', descr: '점프해요', data: MAP }, sg_review: 'ok'
  });
  await expect.poll(() => page.evaluate(() => window.SABLOX_CORE.games().some(g => g.key === 'ug_5')), { timeout: 10000 }).toBe(true);
  await page.evaluate(() => window.SBX_GO('studio'));
  const scr = page.locator('#sbx-scr-studio');
  await scr.locator('[data-ok="6"]').click();
  await expect.poll(async () => (await calls(page, 'sg_review')).length).toBe(1);
  await scr.locator('[data-no="6"]').click();
  await page.locator('#sg-why').fill('도착이 없어요');
  await page.locator('#sg-send').click();
  await expect.poll(async () => (await calls(page, 'sg_review')).at(-1).p_note).toBe('도착이 없어요');
  await page.evaluate(() => window.SBX_GO('games'));
  await page.locator('#game-list').getByText('🧱 하늘 달리기').click();
  await page.locator('#gd-play').click();
  await expect(page.locator('#game-frame')).toHaveAttribute('src', /studio\.html\?id=5/);
  const play = () => page.frames().find(f => f.url().includes('studio.html?id=5'));
  await expect.poll(async () => !!play() && await play().evaluate(() => !!(window.SBX_POS && window.SBX_POS()))).toBe(true);
  expect((await calls(page, 'log_play')).at(-1).p_game).toBe('ug_5');
  // 여럿이 함께: 친구를 그리고, 게임 화면이 연결돼 있어야 사진도 찍혀요
  const shot = await page.evaluate(() => new Promise(done => {
    const f = document.getElementById('game-frame').contentWindow;
    addEventListener('message', e => { if (e.data && e.data.type === 'sablox-mp-photo') done(String(e.data.url).slice(0, 15)); });
    f.postMessage({ type: 'sablox-mp-peers', peers: [{ id: 'p2', name: '친구', p: [1, 0, 1, 0] }] }, '*');
    f.postMessage({ type: 'sablox-mp-shot' }, '*');
  }));
  expect(shot).toBe('data:image/jpeg');
  // 플랫폼이 빈 목록을 계속 보내므로, 게임 화면 안에서 바로 확인해요
  expect(await play().evaluate(() => {
    dispatchEvent(new MessageEvent('message', { source: parent, data: { type: 'sablox-mp-peers', peers: [{ id: 'p2', name: '친구', p: [1, 0, 1, 0] }] } }));
    return window.__sbxPeerIds();
  })).toContain('p2');
  expect(errors).toEqual([]);
});

test('스튜디오 예제: 모두 올리기 검사를 통과하고, 시작하면 바닥에 서 있다', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: THREE_JS }));
  await page.goto(base + '/games/studio.html?test=1');
  await page.waitForFunction(() => window.STUDIO && window.__studio);
  const out = await page.evaluate(() => STUDIO.TEMPLATES.map((t, i) => {
    const m = t[2]();
    window.dispatchEvent(new MessageEvent('message', { data: { type: 'sg-load', data: m, title: t[0] }, source: window }));
    for (let k = 0; k < 90; k++) window.__studio.step(1 / 60);
    const s = m.parts.find(p => p.k === 'spawn');
    return { i, bad: STUDIO.check(m), drop: Math.abs(window.__studio.P.y - (s.y + s.h)), over: window.__studio.state.over };
  }));
  for (const r of out) { expect(r.bad).toBe(''); expect(r.drop).toBeLessThan(.3); expect(r.over).toBe(false); }
  expect(errors).toEqual([]);
});

/* 길잡이 점을 따라 걷고 뛰는 자동 플레이 */
test('스튜디오 예제: 끝까지 깰 수 있다', async ({ page }) => {
  await page.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: THREE_JS }));
  await page.goto(base + '/games/studio.html?test=1');
  await page.waitForFunction(() => window.STUDIO && window.__studio);
  const out = await page.evaluate(() => {
    const S = window.__studio, P = S.P, res = {};
    const key = (k, v) => dispatchEvent(new KeyboardEvent(v ? 'keydown' : 'keyup', { key: k }));
    const stop = () => ['w', 'a', 's', 'd', ' '].forEach(k => key(k, false));
    const wait = (cond, n = 900) => { for (let i = 0; i < n && !cond(); i++) S.step(1 / 60); };
    // [x, z, 이 거리 안에서 점프(0이면 걷기)]
    const go = (x, z, jump = 0) => {
      for (let i = 0; i < 600; i++) {
        const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz);
        if ((d < .35 && P.on) || S.state.over) break;
        key('d', dx > .25); key('a', dx < -.25); key('s', dz > .25); key('w', dz < -.25);
        key(' ', jump && d < jump && d > 1);
        S.step(1 / 60);
      }
      stop(); wait(() => P.on, 60);
    };
    const load = i => { const m = STUDIO.TEMPLATES[i][2](); window.dispatchEvent(new MessageEvent('message', { data: { type: 'sg-load', data: m }, source: window })); stop(); wait(() => P.on, 60); return m; };
    // 점프 타워
    let m = load(1);
    m.parts.filter(p => p.k === 'block' && p.w === 3 && p.h === .6).forEach(b => go(b.x, b.z, 4.2));
    go(0, 0, 7); res.tower = S.state.over;
    // 열쇠 미로
    load(4);
    [[0, 13], [5, 13], [10, 12], [10, 3], [-7, 3], [-7, -4], [7, -4], [7, -11], [-9, -12]].forEach(([x, z]) => go(x, z));
    res.maze = S.state.over;
    // 동전 마을
    load(3);
    [-8, -4, 4, 8].forEach(x => go(x, -4)); go(0, -4); go(0, 4); [-8, -4, 4, 8].forEach(x => go(x, 4));
    [[-12, -12], [12, -12], [12, 12], [-12, 12]].forEach(([x, z]) => {
      const dir = x < 0 ? 1 : -1;
      go(x + dir * 10, z); go(x + dir * 7, z, 3); go(x + dir * 5, z, 2.5); go(x, z, 5.5); go(x + dir * 10, z);
    });
    res.village = S.state.over; res.coins = S.state.coins + '/' + S.state.total;
    // 하늘 섬
    load(5);
    go(0, -3); go(0, -10); go(2, -14); wait(() => P.x > 10, 30); go(20, -14); go(20, -18.5); go(20, -30, 11);
    res.sky = S.state.over;
    // 용암 다리: 체크포인트에 서 있어도 계속 다시 시작하지 않아요
    load(2);
    Object.assign(P, { x: 0, y: 1.3, z: -7, vy: 0 }); for (let i = 0; i < 300; i++) S.step(1 / 60);
    res.safe = Math.abs(P.z + 7) < .5;
    return res;
  });
  expect(out).toMatchObject({ tower: true, maze: true, village: true, sky: true, safe: true });
});

test('스튜디오 2: 몬스터·아이템·탈것·코딩 버튼·술래잡기', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: THREE_JS }));
  await page.goto(base + '/games/studio.html?test=1');
  await page.waitForFunction(() => window.STUDIO && window.__studio);
  const out = await page.evaluate(() => {
    const S = window.__studio, P = S.P, res = {};
    const run = n => { for (let i = 0; i < n; i++) S.step(1 / 60); };
    const load = data => { window.dispatchEvent(new MessageEvent('message', { data: { type: 'sg-load', data }, source: window })); run(60); };
    const key = (k, v) => dispatchEvent(new KeyboardEvent(v ? 'keydown' : 'keyup', { key: k }));
    const at = (x, z, y = 0) => Object.assign(P, { x, y, z, vy: 0 });
    const base = extra => ({ v: 1, sky: 0, ground: 0, goal: 'free', parts: [STUDIO.part('spawn', 0, 0, 20)].concat(extra) });
    // 몬스터: 가만히 있으면 잡혀서 시작으로
    load(base([STUDIO.part('monster', 0, 0, 0, { spd: 4, range: 10 })])); at(0, 6); run(240); res.monster = Math.abs(P.z - 20) < .5;
    // 아이템과 탈것
    load(base([STUDIO.part('shoes', 5, 0, 0), STUDIO.part('coil', 8, 0, 0), STUDIO.part('car', -6, 0, 0), STUDIO.part('board', -12, 0, 0)]));
    at(5, 0); run(5); at(8, 0); run(5); res.items = !!(S.state.have.shoes && S.state.have.coil);
    at(-6, 0); run(5); res.car = S.state.ride; document.getElementById('off').click();
    run(120); at(-12, 0); run(5); res.board = S.state.ride; key(' ', true); run(90); key(' ', false); res.flew = P.y > 5;
    // 코딩 버튼: 문이 사라지고 다리가 나타나요 (예제 8)
    load(STUDIO.TEMPLATES[7][2]()); res.hidden = S.state.off;
    at(4, 4, 1.4); run(10); at(-4, 2, 1.4); run(10); res.after = S.state.off;
    at(0, 3, 1.1); run(30); key('w', true); run(260); key('w', false); res.solved = S.state.over;
    // 술래잡기: 둘 이상이면 한 명이 술래
    const real = Date.now; let now = Math.floor(real() / 120000) * 120000 + 6000; Date.now = () => now;
    load(Object.assign(base([]), { mode: 'tag' })); res.mode = S.state.mode;
    window.__sbxPeerPos = () => ({ x: P.x + .5, y: P.y, z: P.z });
    S.hear('u2', JSON.stringify({ sg: 1, sid: 'zzzz', r: Math.floor(now / 120000), it: true, coins: 0 })); S.party(.1);
    res.tagged = S.state.it; res.hud = document.getElementById('party').textContent;
    Date.now = real;
    return res;
  });
  expect(out).toMatchObject({ monster: true, items: true, car: 'car', board: 'board', flew: true, hidden: 1, after: 1, solved: true, mode: 'tag', tagged: true });
  expect(out.hud).toContain('술래');
  expect(errors).toEqual([]);
});

test('스튜디오 2: 완주하면 순위표와 배지가 나온다', async ({ page }) => {
  const errors = await open(page, false, {
    sg_list: [{ id: 5, title: '달리기', descr: '달려요', author_name: '민수', plays: 0 }],
    sg_get: { title: '달리기', descr: '달려요', data: MAP }, sg_badges: 5,
    sg_clear: { best: 2100, rank: 1, top: [{ name: '테스터', ms: 2100 }, { name: '민수', ms: 3000 }] }
  });
  await page.evaluate(() => window.SBX_GO('studio'));
  await expect(page.locator('#sg-badge')).toContainText('🥈 도전가');
  await expect.poll(() => page.evaluate(() => window.SABLOX_CORE.games().some(g => g.key === 'ug_5')), { timeout: 10000 }).toBe(true);
  await page.evaluate(() => window.SBX_GO('games'));
  await page.locator('#game-list').getByText('🧱 달리기').click();
  await page.locator('#gd-play').click();
  const play = () => page.frames().find(f => f.url().includes('studio.html?id=5'));
  await expect.poll(async () => !!play() && await play().evaluate(() => !!(window.SBX_POS && window.SBX_POS()))).toBe(true);
  await play().evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'w' })); for (let i = 0; i < 400; i++) window.__studio.step(1 / 60); });
  await expect(page.frameLocator('#game-frame').locator('#ranks li')).toHaveCount(2);
  expect((await calls(page, 'sg_clear'))[0].p_id).toBe(5);
  expect(errors).toEqual([]);
});

test('스튜디오: 테스트에서 성공하지 않은 맵은 올리기가 막히고, 조각을 복사해 붙일 수 있다', async ({ page }) => {
  await page.goto(base + '/games/studio-edit.html');
  await page.waitForFunction(() => window.__editor);
  await page.locator('#pub').click();
  await expect(page.locator('#hint')).toContainText('성공해야');
  await expect(page.locator('#paste')).toBeDisabled();
});
