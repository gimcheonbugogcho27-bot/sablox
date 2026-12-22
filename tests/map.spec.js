import { test, expect } from '@playwright/test';
import fs from 'fs';
import { stubScript } from './stub.js';

const THREE_JS = fs.readFileSync('node_modules/three/build/three.min.js', 'utf8');
const base = 'http://localhost:3000';

test('맵 에디터: 템플릿, 되돌리기, 동작 블록, 버전 저장', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/supabase\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: stubScript({ admin: false }) }));
  await page.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: THREE_JS }));
  await page.route(/\/config\.js/, r => r.fulfill({ contentType: 'application/javascript', body: "window.SABLOX_CONFIG={url:'http://stub.local',key:'stub'};" }));
  await page.addInitScript(() => localStorage.setItem('sablox_tut_00000000-0000-0000-0000-000000000001', '1'));
  await page.goto(base + '/');
  await page.waitForFunction(() => window.SABLOX_MAPS && window.SBX_UI);
  await page.evaluate(() => window.SABLOX_MAPS.home());
  await page.locator('#mp-new').click();
  const draft = () => page.evaluate(() => JSON.parse(localStorage.getItem('sablox_mapdraft')));
  await page.locator('#me-ex').click();
  await page.locator('#me-pick button', { hasText: '열쇠와 문' }).click();
  expect((await draft()).cells.some(c => c[0] === 'd')).toBe(true);
  await page.locator('#me-save').click();
  await page.locator('summary', { hasText: '동작 블록' }).click();
  await page.locator('#me-add button', { hasText: '문 열기' }).click();
  expect((await draft()).prog).toEqual([{ c: 'open' }]);
  await page.locator('#me-undo').click();
  expect((await draft()).prog).toEqual([]);
  await page.locator('#me-ex').click();
  await page.locator('#me-pick button', { hasText: '용암' }).click();
  await page.locator('#me-vers').click();
  await page.locator('#me-pick button').first().click();
  expect((await draft()).cells.some(c => c[0] === 'd')).toBe(true);
  expect(errors).toEqual([]);
});

test('맵 플레이: 문은 막고, 열쇠를 모으면 열리고, 버튼은 블록을 실행한다', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: THREE_JS }));
  await page.goto(base + '/games/mapplay.html');
  const out = await page.evaluate(() => {
    const N = 14, D = window.__dbg, P = D.P;
    const cells = Array.from({ length: N * N }, () => ['0', 0, 0]);
    for (let x = 0; x < N; x++) cells[6 * N + x] = ['g', 1, 0];
    cells[6 * N] = ['S', 1, 0]; cells[6 * N + 4] = ['d', 1, 0]; cells[6 * N + 13] = ['F', 1, 0];
    cells[5 * N] = ['y', 1, 0]; cells[7 * N] = ['a', 1, 0]; cells[8 * N] = ['p', 1, 0];
    const map = { w: N, h: N, cells, msgs: { [8 * N]: '안녕' }, prog: [{ c: 'open' }] };
    const at = (col, row) => Object.assign(P, { x: col * 2 + 1 - 14, z: row * 2 + 1 - 14, y: 1, vy: 0, grounded: true });
    const walkEast = () => { P.yaw = 0; D.setKeys({ KeyD: 1 }); D.tick(150); D.setKeys({ KeyD: 0 }); return P.x; };
    D.build(map); D.tick(2);
    const blocked = walkEast();                 // 문(x=-5) 앞에서 멈춰야 해요
    at(0, 5); D.tick(5); at(0, 6); D.tick(2);   // 열쇠 줍기
    const afterKey = walkEast();
    D.build(map); D.tick(2);
    at(0, 7); D.tick(10); at(0, 6); D.tick(2);  // 버튼 밟기 → 문 열기
    const afterButton = walkEast();
    return { blocked, afterKey, afterButton };
  });
  expect(out.blocked).toBeLessThan(-5);
  expect(out.afterKey).toBeGreaterThan(-3);
  expect(out.afterButton).toBeGreaterThan(-3);
  expect(errors).toEqual([]);
});

test('관전: 카메라가 친구를 따라간다', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: THREE_JS }));
  const html = body => ({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><body style="margin:0">' + body + '</body>' });
  await page.route(/\/__watch\.html/, r => r.fulfill(html('<iframe src="/__frame.html" style="width:800px;height:500px;border:0"></iframe>')));
  await page.route(/\/__frame\.html/, r => r.fulfill(html('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script><script src="/js/mp.js"></script>')));
  await page.goto(base + '/__watch.html');
  await expect.poll(() => page.frames().some(f => f.url().includes('__frame'))).toBe(true);
  const frame = page.frames().find(f => f.url().includes('__frame'));
  await frame.waitForLoadState();
  await frame.evaluate(() => {
    const r = new THREE.WebGLRenderer(); r.setSize(innerWidth, innerHeight); document.body.appendChild(r.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    window.__cam = cam; (function draw() { r.render(scene, cam); requestAnimationFrame(draw); })();
  });
  await page.evaluate(() => document.querySelector('iframe').contentWindow.postMessage({ type: 'sablox-mp-peers', watch: true, peers: [{ id: 'x', name: '친구', p: [10, 0, 20, 0] }] }, '*'));
  await expect.poll(() => frame.evaluate(() => window.__cam.position.toArray())).toEqual([10, 4.5, 27]);
  expect(errors).toEqual([]);
});

test('맵 41~50 플레이: 순간이동, 사라지는 블록, 물, 배경음·밤·비', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: THREE_JS }));
  await page.goto(base + '/games/mapplay.html');
  const out = await page.evaluate(() => {
    const N = 14, D = window.__dbg, P = D.P;
    const cells = Array.from({ length: N * N }, () => ['0', 0, 0]);
    cells[6 * N] = ['S', 1, 0]; cells[6 * N + 13] = ['F', 1, 0];
    cells[2 * N + 2] = ['t', 1, 3]; cells[9 * N + 9] = ['t', 1, 3];
    cells[4 * N + 4] = ['v', 1, 0]; cells[11 * N + 2] = ['w', 0, 0];
    const at = (col, row, y) => Object.assign(P, { x: col * 2 + 1 - 14, z: row * 2 + 1 - 14, y, vy: 0, grounded: true });
    D.build({ w: N, h: N, cells, music: 1, sky: 2, rain: 1, from: '친구' }); D.tick(2);
    at(2, 2, 1); D.tick(3); const tp = [P.x, P.z]; D.tick(20); const stay = [P.x, P.z];
    at(4, 4, 1); D.tick(30); const before = P.y; D.tick(40); const fell = P.y;
    at(2, 11, 0); D.tick(5); const water = P.y; D.setKeys({ Space: 1 }); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); D.tick(10); const jumped = P.y;
    return { tp, stay, before, fell, water, jumped, mute: !document.getElementById('mute').hidden };
  });
  expect(out.tp).toEqual([5, 5]);
  expect(out.stay).toEqual([5, 5]);
  expect(out.before).toBe(1);
  expect(out.fell).toBeLessThan(0.5);
  expect(out.water).toBe(0);
  expect(out.jumped).toBeGreaterThan(1);
  expect(out.mute).toBe(true);
  expect(errors).toEqual([]);
});

test('맵 41~50 에디터: 설정 고르기, 복사·붙여넣기', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/supabase\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: stubScript({ admin: false }) }));
  await page.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: THREE_JS }));
  await page.route(/\/config\.js/, r => r.fulfill({ contentType: 'application/javascript', body: "window.SABLOX_CONFIG={url:'http://stub.local',key:'stub'};" }));
  await page.addInitScript(() => localStorage.setItem('sablox_tut_00000000-0000-0000-0000-000000000001', '1'));
  await page.goto(base + '/');
  await page.waitForFunction(() => window.SABLOX_MAPS && window.SBX_UI);
  await page.evaluate(() => window.SABLOX_MAPS.home());
  await page.locator('#mp-new').click();
  const draft = () => page.evaluate(() => JSON.parse(localStorage.getItem('sablox_mapdraft')));
  await page.locator('#me-opt button', { hasText: '신나게' }).click();
  await page.locator('#me-opt button', { hasText: '밤' }).click();
  await page.locator('#me-opt button', { hasText: '비' }).click();
  await page.locator('#me-rx').check();
  expect(await draft()).toMatchObject({ music: 1, sky: 2, rain: 1, remix: true });
  await page.locator('#me-c').scrollIntoViewIfNeeded();
  const box = await page.locator('#me-c').boundingBox();
  const xy = (col, row) => [box.x + (col + .5) * box.width / 14, box.y + (row + .5) * box.height / 14];
  await page.locator('#me-tools button', { hasText: '복사' }).click();
  await page.locator('#me-c').scrollIntoViewIfNeeded();
  const b2 = await page.locator('#me-c').boundingBox(); Object.assign(box, b2);
  await page.mouse.move(...xy(9, 6)); await page.mouse.down(); await page.mouse.move(...xy(11, 6)); await page.mouse.up();
  await page.locator('#me-c').scrollIntoViewIfNeeded(); Object.assign(box, await page.locator('#me-c').boundingBox());
  await page.mouse.click(...xy(2, 9)); // 위쪽은 안내 말풍선이 잠깐 가려요
  const d = await draft();
  expect(d.cells[9 * 14 + 2]).toEqual(d.cells[6 * 14 + 9]);
  expect(d.cells[9 * 14 + 4]).toEqual(d.cells[6 * 14 + 11]);
  expect(errors).toEqual([]);
});
