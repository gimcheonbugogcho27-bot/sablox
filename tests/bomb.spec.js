// 폭탄 돌리기: 혼자 연습 흐름과, 두 화면이 같은 방에서 넘기는 흐름
import { test, expect } from '@playwright/test';
const BASE = process.env.SABLOX_URL || 'http://localhost:3000';

// Supabase Realtime 대신 같은 브라우저 안에서 주고받는 가짜
const FAKE = `window.BOMB_TEST_CONF={url:'x',key:'x'};window.supabase={createClient:()=>({channel(name,o){
  const key=o.config.presence.key, bc=new BroadcastChannel(name), h={}, st={};let mine=null;
  const sync=()=>h.sync&&h.sync();
  bc.onmessage=({data:d})=>{if(d.k==='p'){st[d.key]=[d.v];sync()}else if(d.k==='u'){delete st[d.key];sync()}else if(d.k==='q'){if(mine)bc.postMessage({k:'p',key,v:mine})}else if(h[d.event])h[d.event]({payload:d.payload})};
  const c={on(type,f,cb){h[type==='presence'?'sync':f.event]=cb;return c},subscribe(cb){setTimeout(()=>{cb('SUBSCRIBED');bc.postMessage({k:'q'})},20);return c},
    track(v){mine=v;st[key]=[v];bc.postMessage({k:'p',key,v});setTimeout(sync,60)},untrack(){mine=null;delete st[key];bc.postMessage({k:'u',key})},unsubscribe(){bc.close()},send(m){bc.postMessage(m)},presenceState:()=>st};
  return c}})};`;

async function open(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/supabase\.js/, r => r.fulfill({ contentType: 'application/javascript', body: FAKE }));
  await page.goto(BASE + '/games/bomb.html');
  return errors;
}

test('폭탄 돌리기: 혼자 연습이 끝까지 진행된다', async ({ page }) => {
  await page.addInitScript(() => { window.BOMB_SPEED = 0.05; });
  const errors = await open(page);
  await expect(page.locator('h1')).toContainText('로비');
  await page.locator('#solo').click();
  await page.locator('#go').click();
  await expect(page.locator('#app')).toContainText('승리', { timeout: 30000 });
  expect(errors).toEqual([]);
});

test('폭탄 돌리기: 열린 방에 들어가 서로 폭탄을 넘긴다', async ({ context }) => {
  const a = await context.newPage(), b = await context.newPage();
  const ea = await open(a);
  await a.locator('#mk').click();
  await expect(a.locator('.code')).toBeVisible();
  const eb = await open(b);
  await b.locator('[data-room]').click();
  await expect(a.locator('.seat')).toHaveCount(2);
  await expect(b.locator('.seat')).toHaveCount(2);
  await a.locator('[data-set="mode"][data-v="tap"]').click();
  await a.locator('[data-set="time"][data-v="l"]').click();
  await a.locator('#go').click();
  await expect(b.locator('#bomb')).toBeVisible();
  for (let i = 0; i < 3; i++) {
    const holder = await a.evaluate(() => window.__bomb.state().holder);
    const aHas = await a.evaluate(() => !!document.querySelector('.seat.me.has'));
    const p = aHas ? a : b;
    await p.locator('[data-to]').first().click();
    await expect.poll(() => a.evaluate(() => window.__bomb.state().holder)).not.toBe(holder);
    await expect.poll(() => b.evaluate(() => window.__bomb.state().holder)).not.toBe(holder);
  }
  expect([...ea, ...eb]).toEqual([]);
});
