// 숫자 타일 조합: 규칙 판정, 컴퓨터끼리 끝까지(타일 106장 보존), 두 화면에서 직접 내려놓기
import { test, expect } from '@playwright/test';
import fs from 'fs';
const BASE = process.env.SABLOX_URL || 'http://localhost:3000';
const FAKE = fs.readFileSync('tests/bomb.spec.js', 'utf8').match(/const FAKE = `([\s\S]*?)`;/)[1].replace('BOMB_TEST_CONF', 'TILE_TEST_CONF');

async function open(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/supabase\.js/, r => r.fulfill({ contentType: 'application/javascript', body: FAKE }));
  await page.goto(BASE + '/games/numtiles.html');
  return errors;
}
// 타일 번호: 색(0~3)·숫자(1~13)·벌(0~1)
const id = (c, n, set = 0) => set * 52 + c * 13 + n - 1;

test('숫자 타일: 묶음과 첫 등록 판정', async ({ page }) => {
  await open(page);
  const v = s => page.evaluate(x => window.__tiles.value(x), s);
  expect(await v([id(0, 4), id(0, 5), id(0, 6)])).toBe(15);
  expect(await v([id(0, 9), id(1, 9), id(2, 9)])).toBe(27);
  expect(await v([id(0, 9), id(0, 9, 1), id(2, 9)])).toBe(0);   // 같은 색 두 장
  expect(await v([id(0, 12), id(0, 13), id(0, 1)])).toBe(0);    // 13 다음 1 은 안 됨
  expect(await v([id(0, 12), id(0, 13), 104])).toBe(36);        // 조커는 11
  expect(await v([id(1, 3), 104, id(1, 5)])).toBe(12);
  expect(await v([id(0, 4), id(0, 5)])).toBe(0);
  const chk = (...a) => page.evaluate(x => window.__tiles.check(...x), a);
  const low = [id(0, 1), id(0, 2), id(0, 3)], high = [id(0, 11), id(0, 12), id(0, 13)];
  expect(await chk([], [...low, 50], [low], [50], false)).toContain('30점');
  expect(await chk([], [...high, 50], [high], [50], false)).toBe('');
  // 판의 타일을 손으로 가져오기는 안 됨
  expect(await chk([low], [50], [], [...low, 50], true)).toContain('가져올 수 없');
});

test('숫자 타일: 컴퓨터끼리 끝까지 해도 타일은 106장', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() => { window.TILE_SPEED = 0.01; });
  const errors = await open(page);
  await page.locator('#solo').click();
  await page.locator('[data-time="0"]').click();
  await page.locator('#go').click();
  // 내 자리도 컴퓨터에게 맡겨요
  await page.evaluate(() => { window.__tiles.state().pl[0].bot = true; });
  await expect(page.locator('#app')).toContainText('승리', { timeout: 100000 });
  const st = await page.evaluate(() => window.__tiles.state());
  const all = [].concat(st.pool, ...st.table, ...st.pl.map(p => p.rack)).sort((a, b) => a - b);
  expect(all).toEqual([...Array(106).keys()]);
  expect(st.table.every(s => s.length >= 3)).toBe(true);
  expect(errors).toEqual([]);
});

test('숫자 타일: 타일을 골라 새 묶음에 내려놓고 상대 화면에 보인다', async ({ context }) => {
  const a = await context.newPage(), b = await context.newPage();
  const ea = await open(a);
  await a.locator('#mk').click();
  const eb = await open(b);
  await b.locator('[data-room]').click();
  await expect(a.locator('.seat')).toHaveCount(2);
  await a.locator('#go').click();
  await expect(b.locator('#rack .tile')).toHaveCount(14);
  // 시험용: 방장 차례로 바꾸고 손패를 정해요
  const host = await a.evaluate(hand => {
    const s = window.__tiles.state(), ids = [...document.querySelectorAll('.who span')];
    const mine = s.pl[0]; s.turn = mine.id; s.seq++;
    const rest = [].concat(s.pool, ...s.pl.map(p => p.rack)).filter(t => !hand.includes(t));
    mine.rack = hand.concat(rest.splice(0, 11)); s.pl[1].rack = rest.splice(0, 14); s.pool = rest;
    return ids.length;
  }, [id(0, 11), id(0, 12), id(0, 13)]);
  expect(host).toBeGreaterThan(0);
  await expect(a.locator('[data-done]')).toBeVisible();
  for (const n of [11, 12, 13]) await a.locator('#rack [data-tile="' + id(0, n) + '"]').click();
  await a.locator('[data-set="new"]').click();
  await a.locator('[data-done]').click();
  await expect(b.locator('#table .tile')).toHaveCount(3);
  await expect(a.locator('#rack .tile')).toHaveCount(11);
  // 상대는 뽑기
  await b.locator('[data-draw]').click();
  await expect(b.locator('#rack .tile')).toHaveCount(15);
  expect([...ea, ...eb]).toEqual([]);
});
