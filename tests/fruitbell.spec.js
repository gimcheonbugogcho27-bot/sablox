// 과일 종치기: 혼자 연습이 끝까지 가는지, 두 화면에서 잘못 친 벌칙과 맞게 친 획득이 되는지
import { test, expect } from '@playwright/test';
import fs from 'fs';
const BASE = process.env.SABLOX_URL || 'http://localhost:3000';
const FAKE = fs.readFileSync('tests/bomb.spec.js', 'utf8').match(/const FAKE = `([\s\S]*?)`;/)[1].replace('BOMB_TEST_CONF', 'BELL_TEST_CONF');

async function open(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/supabase\.js/, r => r.fulfill({ contentType: 'application/javascript', body: FAKE }));
  await page.goto(BASE + '/games/fruitbell.html');
  return errors;
}

test('과일 종치기: 컴퓨터끼리 하면 승자가 나온다', async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(() => { window.BELL_SPEED = 0.02; });
  const errors = await open(page);
  await page.locator('#solo').click();
  await page.locator('#go').click();
  // 모든 카드는 늘 56장 (4명이면 14장씩)
  expect(await page.evaluate(() => window.__bell.state().pl.reduce((n, p) => n + p.deck.length + p.open.length, 0))).toBe(56);
  await expect(page.locator('#app')).toContainText('승리', { timeout: 80000 });
  expect(errors).toEqual([]);
});

test('과일 종치기: 두 사람이 벌칙과 획득을 주고받는다', async ({ context }) => {
  const a = await context.newPage(), b = await context.newPage();
  const ea = await open(a);
  await a.locator('#mk').click();
  const eb = await open(b);
  await b.locator('[data-room]').click();
  await expect(a.locator('.seat')).toHaveCount(2);
  await a.locator('#go').click();
  await expect(b.locator('#bell')).toBeVisible();
  const total = p => p.evaluate(() => window.__bell.state().pl.map(q => q.deck.length + q.open.length));
  let wrong = false, right = false;
  for (let i = 0; i < 40 && !(wrong && right); i++) {
    await expect.poll(() => a.evaluate(() => window.__bell.state().pause)).toBe(false);
    const st = await a.evaluate(() => window.__bell.state());
    const sum = [0, 0, 0, 0]; st.pl.forEach(p => { const c = p.open[p.open.length - 1]; if (c) sum[c[0]] += c[1]; });
    if (sum.includes(5) && !right) {
      await b.locator('#bell').click();
      await expect.poll(() => a.evaluate(() => window.__bell.state().msg)).toContain('성공');
      expect((await total(a)).reduce((x, y) => x + y)).toBe(56);
      right = true; continue;
    }
    if (!sum.includes(5) && !wrong) {
      const before = await total(a);
      await a.locator('#bell').click();
      await expect.poll(() => a.evaluate(() => window.__bell.state().msg)).toContain('잘못');
      const after = await total(a);
      expect(after[0] + after[1]).toBe(before[0] + before[1]);
      expect(Math.abs(after[0] - before[0])).toBe(1);
      wrong = true; continue;
    }
    // 차례인 사람이 뒤집기
    const seq = st.seq;
    await (await a.locator('[data-flip]:enabled').count() ? a : b).locator('[data-flip]:enabled').click();
    await expect.poll(() => a.evaluate(() => window.__bell.state().seq)).toBeGreaterThan(seq);
  }
  expect([wrong, right]).toEqual([true, true]);
  expect([...ea, ...eb]).toEqual([]);
});
