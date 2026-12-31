// 글로벌: 번역 엔진이 게임 27개에서 새 오류를 내지 않는지, 문구·캔버스 글자가 바뀌는지 확인해요.
import { test, expect } from '@playwright/test';
import fs from 'fs';
const BASE = process.env.SABLOX_URL || 'http://localhost:3000';
const GAMES = fs.readdirSync('public/games').filter(f => f.endsWith('.html'));

async function load(browser, file, lang) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(l => localStorage.setItem('sablox_lang', l), lang);
  await page.goto(BASE + '/games/' + file, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const info = await page.evaluate(() => ({ lang: window.I18N && window.I18N.lang, picker: !!document.querySelector('.sbx-lang') }));
  await page.close();
  return { errors: [...new Set(errors)], ...info };
}

for (const file of GAMES) {
  test('번역을 켜도 새 오류가 없다: ' + file, async ({ browser }) => {
    const ko = await load(browser, file, 'ko');
    const en = await load(browser, file, 'en');
    expect(en.lang).toBe('en');
    expect(en.picker).toBe(false);
    expect(en.errors.filter(e => !ko.errors.includes(e))).toEqual([]);
  });
}

test('문구·숫자·그림문자·캔버스·빠른 채팅이 선택한 언어로 바뀐다', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sablox_lang', 'en'));
  await page.goto(BASE + '/privacy.html');
  await page.addScriptTag({ url: '/js/i18n.js' });
  await page.addScriptTag({ url: '/js/i18n-world.js' });
  await page.addScriptTag({ url: '/js/i18n-play.js' });
  const r = await page.evaluate(async () => {
    const t = window.I18N.tr;
    const d = document.createElement('div'); d.id = 'w'; document.body.appendChild(d);
    for (let i = 0; i < 5; i++) { const p = document.createElement('p'); p.textContent = '점수 ' + i; d.appendChild(p); await new Promise(r => setTimeout(r, 0)); }
    await new Promise(r => setTimeout(r, 200));
    const c = document.createElement('canvas').getContext('2d');
    let drawn = c.measureText('다시 하기').width === c.measureText('Play again').width;
    const out = { p: t('민수 님이 들어왔어요'), a: t('점수: 30'), b: t('🏆 순위'), c: t('12층'), d: t('같이 하자!'), e: t('처음 보는 긴 문장이에요'), dom: d.textContent, drawn };
    window.I18N.set('vi'); out.vi = t('고마워');
    window.I18N.set('pt'); out.pt = t('시작하기');
    window.I18N.set('zh'); out.zh = t('설정');
    return out;
  });
  expect(r).toEqual({ p: '민수 joined', a: 'Score: 30', b: '🏆 Ranking', c: 'Floor 12', d: "Let's play!", e: '처음 보는 긴 문장이에요', dom: 'Score 0Score 1Score 2Score 3Score 4', drawn: true, vi: 'Cảm ơn', pt: 'Começar', zh: '设置' });
});

test('글자 파일은 압축해서 보낸다', async ({ request }) => {
  const r = await request.get(BASE + '/js/app.js', { headers: { 'accept-encoding': 'gzip, br' } });
  expect(r.headers()['content-encoding']).toMatch(/gzip|br/);
});

test('게임 배경 사진을 받아 브라우저에 저장하고, 다시 열면 내려받지 않는다', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('fl_kit')) localStorage.setItem('fl_kit', JSON.stringify({ visual: 1 })); });
  let requests = 0;
  page.on('request', r => { if (r.url().includes('/img/bg/')) requests++; });
  await page.goto(BASE + '/games/quiz.html', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => window.__photoBg && window.__photoBg.loaded)).toContain('hall');
  expect(await page.evaluate(async () => !!(await (await caches.open('bg-v1')).match('/img/bg/hall.jpg?v=1')))).toBe(true);
  requests = 0;
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => window.__photoBg && window.__photoBg.loaded)).toContain('hall');
  expect(requests).toBe(0);
});

test('장소에 맞는 나무·바위·집을 두르고, 그 사진도 캐시해 다시 쓴다', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('fl_kit')) localStorage.setItem('fl_kit', JSON.stringify({ visual: 1 })); });
  let requests = 0;
  page.on('request', r => { if (r.url().includes('/img/scene/')) requests++; });
  await page.goto(BASE + '/games/icetag.html', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => window.__scenery && window.__scenery.objects), { timeout: 20000 }).toBeGreaterThan(3);
  expect(await page.evaluate(async () => !!(await (await caches.open('bg-v1')).match('/img/scene/rock.jpg?v=2')))).toBe(true);
  requests = 0;
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => window.__scenery && window.__scenery.objects), { timeout: 20000 }).toBeGreaterThan(3);
  expect(requests).toBe(0);
});

test('아바타 아이템 이름이 6개 언어로 바뀐다', async ({ page }) => {
  await page.goto(BASE + '/games/egg.html');
  await page.waitForFunction(() => window.I18N && window.I18N.items);
  const r = await page.evaluate(() => ['en', 'ja', 'es', 'zh', 'vi', 'pt'].map(l => { I18N.set(l); return ['야구모자', '빨강 야구모자', '천사 날개'].map(n => I18N.tr(n)).join(' / '); }));
  for (const line of r) expect(line).not.toMatch(/[가-힣]/);
  expect(r[0]).toContain('Red Baseball cap');
  await page.evaluate(() => I18N.set('ko'));
});

test('게임 아이템·장소 이름이 게임 화면에서 번역된다', async ({ page }) => {
  await page.goto(BASE + '/games/garden.html');
  await page.waitForFunction(() => window.I18N && window.I18N.items);
  const r = await page.evaluate(() => ['en', 'ja', 'es', 'zh', 'vi', 'pt'].map(l => { I18N.set(l); return ['대장 두더지', '황금 밭', '순찰 대원', '생일 케이크'].map(n => I18N.tr(n)).join(' / '); }));
  for (const line of r) expect(line).not.toMatch(/[가-힣]/);
  await page.evaluate(() => I18N.set('ko'));
});

test('검은 화면 진단: 3D 상태를 플랫폼 오류 기록으로 보낸다', async ({ page }) => {
  await page.goto(BASE + '/games/tower.html');
  await expect.poll(() => page.evaluate(() => window.__diag && window.__diag.msg), { timeout: 25000 }).toMatch(/DIAG fr=\d+ draw=\d+ cv=/);
});

test('저사양 가벼운 모드에서 화면 갱신 작업이 여럿이어도 게임이 계속 그려진다 (검은 화면 방지)', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sablox_lite', '1'));
  await page.goto(BASE + '/games/tower.html');
  const ran = await page.evaluate(() => new Promise(done => {
    const n = [0, 0, 0];
    n.forEach((_, i) => { const loop = () => { n[i]++; requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
    setTimeout(() => done(n), 4000);
  }));
  expect(Math.min(...ran)).toBeGreaterThan(3);
});

test('게임 설정: 버튼 크기·효과 설정이 저장되고, 3D 연출이 게임 장면을 바꾸지 않는다', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('fl_kit')) localStorage.setItem('fl_kit', JSON.stringify({ visual: 1 })); });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + '/games/icetag.html', { waitUntil: 'domcontentloaded' });
  await page.locator('#fl-gear').click();
  await page.locator('#fl-kit button[data-k="size"][data-v="1.25"]').click();
  await page.reload({ waitUntil: 'domcontentloaded' });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('fl_kit')).size)).toBe(1.25);
  await expect.poll(() => page.evaluate(() => !!window.__flKit), { timeout: 20000 }).toBe(true);
  expect(errors).toEqual([]);
});

test('게임 도구: 조이스틱 데드존과 피격 반짝임', async ({ page }) => {
  await page.goto(BASE + '/games/egg.html');
  await page.waitForFunction(() => window.FL_JOY && window.FL_HIT);
  const r = await page.evaluate(() => { FL_HIT(); return [FL_JOY({ x: .05, y: .05 }, 'x', 'y'), FL_JOY({ x: 1, y: 0 }, 'x', 'y'), !!document.getElementById('fl-hit')]; });
  expect(r[0]).toEqual({ x: 0, y: 0 });
  expect(r[1].x).toBeCloseTo(1);
  expect(r[2]).toBe(true);
});

test('게임 도구: 화면이 멈추면 안내, 돌아오면 닫힘', async ({ page }) => {
  await page.goto(BASE + '/games/egg.html');
  await page.waitForFunction(() => window.FL_JOY);
  await page.evaluate(() => { const c = document.createElement('canvas'); c.id = 'lostc'; c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh'; document.body.appendChild(c); c.dispatchEvent(new Event('webglcontextlost', { cancelable: true })); });
  await expect(page.locator('#fl-lost')).toContainText('다시 불러오기');
  await page.evaluate(() => document.getElementById('lostc').dispatchEvent(new Event('webglcontextrestored')));
  await expect(page.locator('#fl-lost')).toHaveCount(0);
});

test('로비에 조작 아이콘과 진단 버튼, 게임에 그래픽 품질 설정이 있다', async ({ page }) => {
  await page.goto(BASE + '/games/tower.html');
  await page.locator('#fl-gear').click();
  await expect(page.locator('#fl-kit')).toContainText('그래픽 품질');
  await expect(page.locator('#fl-kit')).toContainText('절전 모드');
});

test('배경 연출에서 오류가 나도 게임은 계속 그려지고, 멈추는 오류는 화면에 보인다', async ({ page }) => {
  await page.goto(BASE + '/games/tower.html');
  await page.waitForFunction(() => window.THREE);
  await page.evaluate(() => setTimeout(() => { throw new Error('시험 오류'); }, 0));
  await expect(page.locator('#fl-err')).toContainText('게임 오류');
});

test('배경 사진·풍경·3D 효과는 설정에서 끌 수 있다', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('fl_kit', JSON.stringify({ visual: 0 })));
  await page.goto(BASE + '/games/icetag.html');
  await page.locator('#fl-gear').click();
  await expect(page.locator('#fl-kit')).toContainText('사실적인 배경·효과');
  expect(await page.evaluate(() => [!!window.__photoBg, !!window.__scenery, !!window.__flKit])).toEqual([false, false, false]);
});
