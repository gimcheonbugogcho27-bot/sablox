// 핵심 동선 스모크 테스트: 로그인 → 테마 전환 → 로비 → 아바타 → 친구 → 게임 상세 → 다시보기
// 실행 방법은 README.md의 "스모크 테스트" 항목을 보세요. 계정 정보는 환경변수로만 받습니다.
import { test, expect } from '@playwright/test';

const BASE = process.env.SABLOX_URL || 'http://localhost:3000';
const USER = process.env.SABLOX_TEST_USER || '';
const PASS = process.env.SABLOX_TEST_PASS || '';

test.beforeEach(async ({ page }) => {
  await page.goto(BASE);
});

test('로그인 화면이 뜬다', async ({ page }) => {
  await expect(page.locator('#login-form')).toBeVisible();
  await expect(page.locator('#btn-login')).toBeVisible();
});

test.describe('로그인 후 동선', () => {
  test.skip(!USER || !PASS, 'SABLOX_TEST_USER / SABLOX_TEST_PASS 가 없으면 건너뜁니다');

  test.beforeEach(async ({ page }) => {
    await page.locator('#lg-user').fill(USER);
    await page.locator('#lg-pass').fill(PASS);
    await page.locator('#btn-login').click();
    await expect(page.locator('#lobby')).toBeVisible({ timeout: 60000 });
  });

  test('로비에 게임 목록이 나온다', async ({ page }) => {
    await expect(page.locator('#game-list').locator('> *').first()).toBeVisible();
  });

  test('다크/라이트 테마를 바꿀 수 있다', async ({ page }) => {
    const before = await page.evaluate(() => document.documentElement.className);
    await page.locator('#btn-theme').click();
    const after = await page.evaluate(() => document.documentElement.className);
    expect(after).not.toBe(before);
  });

  test('아바타 화면을 열고 로비로 돌아올 수 있다', async ({ page }) => {
    await page.locator('#btn-avatar').click();
    await expect(page.locator('#avatar')).toBeVisible();
    await page.locator('#btn-avatar-back').click();
    await expect(page.locator('#lobby')).toBeVisible();
  });

  test('친구 창을 열 수 있다', async ({ page }) => {
    await page.locator('#btn-friends').click();
    await expect(page.locator('#friends-box')).toBeVisible();
  });

  test('게임 상세 화면이 열린다', async ({ page }) => {
    await page.locator('#game-list > *').first().click();
    await expect(page.locator('#gdetail')).toBeVisible();
  });

  test('다시보기 목록을 열 수 있다', async ({ page }) => {
    await page.locator('#btn-replay').click();
    await expect(page.locator('#replay-list')).toBeVisible();
  });
});
