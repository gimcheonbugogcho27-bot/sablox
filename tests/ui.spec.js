// 배포 전 화면 테스트: 가짜 DB로 로그인한 상태를 만들고 메뉴를 하나씩 눌러 봐요.
import { test, expect } from '@playwright/test';
import fs from 'fs';
import { stubScript } from './stub.js';

const BASE = process.env.SABLOX_URL || 'http://localhost:3000';

async function open(page, admin, rpc) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/supabase\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: stubScript({ admin, rpc }) }));
  await page.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route(/\/config\.js/, r => r.fulfill({ contentType: 'application/javascript', body: "window.SABLOX_CONFIG={url:'http://stub.local',key:'stub'};" }));
  await page.addInitScript(() => { window.FL_IS_APP = window.FL_IS_APP !== false; localStorage.setItem('sablox_tut_00000000-0000-0000-0000-000000000001', '1'); });
  await page.goto(BASE + '/');
  await expect(page.locator('#sbx-home')).toBeVisible({ timeout: 15000 });
  return errors;
}
const rail = (page, key) => page.locator('#sbx-rail button[data-key="' + key + '"]');

test('홈: 로고, 소식, 루비, 테마 버튼', async ({ page }) => {
  const errors = await open(page, false);
  await expect(page.locator('#sbx-home-news')).toContainText('테스트 소식');
  await expect(page.locator('#sbx-home-robux')).toHaveText('100');
  const before = await page.evaluate(() => document.documentElement.className);
  await page.locator('#sbx-home-theme').click();
  expect(await page.evaluate(() => document.documentElement.className)).not.toBe(before);
  expect(errors).toEqual([]);
});

test('왼쪽 메뉴의 모든 탭이 열린다 (학생)', async ({ page }) => {
  const errors = await open(page, false);
  for (const [key, sel] of [['games', '#sbx-scr-games'], ['features', '#sbx-scr-features'], ['friends', '#sbx-scr-friends'], ['avatar', '#avatar'], ['chat', '#sbx-scr-chat'], ['account', '#sbx-scr-account'], ['home', '#sbx-home']]) {
    await rail(page, key).click();
    await expect(page.locator(sel), key).toBeVisible();
  }
  await expect(rail(page, 'admin')).toBeHidden();
  expect(errors).toEqual([]);
});

test('게임 탭에 게임 카드가 있고 누르면 상세가 열린다', async ({ page }) => {
  const errors = await open(page, false);
  await rail(page, 'games').click();
  const cards = page.locator('#sbx-games-grid .game-card');
  expect(await cards.count()).toBeGreaterThan(10);
  await cards.first().click();
  await expect(page.locator('#gdetail')).toBeVisible();
  expect(errors).toEqual([]);
});

test('기능 탭에는 다른 탭의 버튼이 없다', async ({ page }) => {
  await open(page, false);
  await page.waitForTimeout(1500);
  await rail(page, 'features').click();
  const text = await page.locator('#sbx-feat-list').innerText();
  expect(text).toContain('거래소');
  for (const dup of ['맵 만들기', '그림 대회', '닉네임', '회원 탈퇴', '테스트 소식']) expect(text).not.toContain(dup);
});

test('관리자에게만 관리 탭과 도구가 보인다', async ({ page }) => {
  const errors = await open(page, true);
  await expect(rail(page, 'admin')).toBeVisible();
  await rail(page, 'admin').click();
  await expect(page.locator('#sbx-admin-list')).toContainText('선생님 대시보드');
  expect(errors).toEqual([]);
});

test('관리 탭에서 작업 기록을 불러온다', async ({ page }) => {
  const errors = await open(page, true);
  await rail(page, 'admin').click();
  await page.locator('#sbx-log-load').click();
  await expect(page.locator('#sbx-admin-log')).toContainText('/who');
  expect(errors).toEqual([]);
});

test('아바타: 펫 탭, 움직임 탭, 친구 코디 좋아요', async ({ page }) => {
  const errors = await open(page, false);
  await rail(page, 'avatar').click();
  await page.locator('#av-tabs button', { hasText: '펫' }).click();
  await page.locator('#av-designs .av-card', { hasText: '강아지' }).click();
  await expect(page.locator('#av-now')).toHaveText('갈색 강아지');
  await page.locator('#av-tabs button', { hasText: '움직임' }).click();
  await page.locator('#av-designs .av-card', { hasText: '닌자' }).click();
  await expect(page.locator('#av-designs .av-card.on', { hasText: '닌자' })).toBeVisible();
  await page.locator('#av-looks-btn').click();
  await expect(page.locator('#lk-list')).toContainText('[반장] 친구1');
  await page.locator('#lk-list button').click();
  await expect(page.locator('#lk-list button')).toHaveText('❤️ 3');
  expect(errors).toEqual([]);
});

test('게임 탭: 거르기, 이주의 게임, 상세의 좋아요·순위, 미션', async ({ page }) => {
  const errors = await open(page, false);
  await rail(page, 'games').click();
  await expect(page.locator('#dv-bar')).toBeVisible();
  await expect(page.locator('.game-card[data-key="chess"] .dv-tags')).toContainText('이주의 게임');
  await page.locator('#dv-bar button[data-f="fav"]').click();
  await expect(page.locator('.game-card:visible')).toHaveCount(1);
  await page.locator('#dv-bar button[data-f="all"]').click();
  await page.locator('#dv-bar button[data-a="me"]').click();
  await expect(page.locator('#dv-box')).toContainText('레벨');
  await page.locator('#dv-x').click();
  await page.locator('.game-card[data-key="chess"]').click();
  await page.locator('#dv-detail button[data-x="up"]').click();
  await expect(page.locator('#dv-detail button[data-x="up"]')).toHaveText('👍 4');
  await page.locator('#dv-detail button[data-x="rank"]').click();
  await expect(page.locator('#dv-rank')).toContainText('1위');
  expect(errors).toEqual([]);
});

test('연습 모드는 플레이 기록을 남기지 않는다', async ({ page }) => {
  const errors = await open(page, false);
  await rail(page, 'games').click();
  await page.locator('.game-card[data-key="chess"]').click();
  await page.locator('#dv-detail button[data-x="solo"]').click();
  await expect(page.locator('#game')).toBeVisible();
  const calls = await page.evaluate(() => window.__rpcCalls.map(c => c[0]));
  expect(calls).not.toContain('log_play');
  expect(errors).toEqual([]);
});

test('업데이트 내역은 학생에게 보이고 눌러서 열린다', async ({ page }) => {
  const errors = await open(page, false);
  await rail(page, 'features').click();
  await page.locator('#sbx-scr-features button', { hasText: '업데이트 내역' }).click();
  await expect(page.locator('#news-x')).toBeVisible();
  await expect(page.locator('#btn-newsedit')).toBeHidden();
  expect(errors).toEqual([]);
});

test('관리 탭에 소식 쓰기 도구가 있다', async ({ page }) => {
  const errors = await open(page, true);
  await rail(page, 'admin').click();
  await expect(page.locator('#sbx-scr-admin')).toContainText('소식 쓰기');
  expect(errors).toEqual([]);
});

test('게임 탭의 이어하기와 거르기 줄은 자리를 바꾸지 않는다', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sablox_last_game_00000000-0000-0000-0000-000000000001', 'speed'));
  const errors = await open(page, false);
  await rail(page, 'games').click();
  await expect(page.locator('#dv-bar')).toBeVisible();
  await expect(page.locator('#btn-resume')).toBeVisible();
  await page.waitForTimeout(1500);
  const moves = await page.evaluate(() => new Promise(done => {
    let n = 0; const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(x => { if (x.id === 'btn-resume' || x.id === 'dv-bar') n++; })));
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => { mo.disconnect(); done(n); }, 2500);
  }));
  expect(moves).toBe(0);
  const order = await page.evaluate(() => [...document.getElementById('game-list').parentNode.children].map(e => e.id).filter(i => ['btn-resume', 'dv-bar', 'game-list'].includes(i)));
  expect(order).toEqual(['btn-resume', 'dv-bar', 'game-list']);
  expect(errors).toEqual([]);
});

test('관리자 계정도 거래소를 열 수 있다', async ({ page }) => {
  const errors = await open(page, true);
  await page.waitForTimeout(1800); // 거래소 버튼이 늦게 붙어요
  await rail(page, 'features').click();
  await page.locator('#sbx-scr-features button', { hasText: '거래소' }).click();
  await expect(page.locator('#mk-body')).toBeVisible();
  expect(errors).toEqual([]);
});

test('가입 화면: 낮은 화면에서 안 잘리고, 오류는 칸 아래, 서버 안내와 안 겹침', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 520 });
  await page.route(/supabase\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: "window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:null}),from:()=>({select:()=>({eq:async()=>({data:[]})})}),channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}})};" }));
  await page.route(/\/config\.js/, r => r.fulfill({ contentType: 'application/javascript', body: "window.SABLOX_CONFIG={url:'http://stub.local',key:'stub'};" }));
  await page.goto(BASE + '/');
  await expect(page.locator('#login-form')).toBeVisible();
  await page.locator('#to-signup').click();
  expect((await page.locator('#signup-form').boundingBox()).y).toBeGreaterThanOrEqual(0);
  await page.locator('#btn-signup').click();
  await expect(page.locator('#su-user-err')).toBeVisible();
  await page.waitForTimeout(7500);
  await expect(page.locator('#cold-msg')).toBeHidden();
});

test('편의 설정: 글자 크기·색 구분·쉬는 알림·둘러보기', async ({ page }) => {
  const errors = await open(page, false);
  await page.waitForTimeout(1800);
  await rail(page, 'features').click();
  await page.locator('#sbx-scr-features button', { hasText: '편의 설정' }).click();
  await page.locator('.cf-card button[data-k="fontsize"][data-v="1"]').click();
  await page.locator('.cf-card button[data-k="cvd"][data-v="1"]').click();
  await expect(page.locator('html')).toHaveClass(/fs-1/);
  await expect(page.locator('html')).toHaveClass(/cvd/);
  await page.locator('.cf-card button[data-k="restmin"][data-v="20"]').click();
  await page.evaluate(() => window.SABLOX_COMFORT.tick(1200));
  await expect(page.locator('.cf-card')).toContainText('20분 동안 놀았어요');
  await page.locator('.cf-card [data-x]').click();
  await page.locator('#sbx-scr-features button', { hasText: '편의 설정' }).click();
  await page.locator('.cf-card [data-tour]').click();
  for (let i = 0; i < 6; i++) await page.locator('.cf-card [data-next]').click();
  await expect(page.locator('.cf-card')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('함께 놀기: 빠른 말·위치·사진 버튼, 카드 보내기와 카드함', async ({ page }) => {
  const errors = await open(page, false);
  await page.evaluate(() => document.getElementById('btn-emote').click());
  for (const t of ['👋 인사', '💬 같이 하자!', '📍 여기야!', '📸 함께 사진']) await expect(page.locator('#game-em')).toContainText(t);
  await page.evaluate(() => { document.getElementById('game-em').remove(); window.SABLOX_CARDS.send({ username: 'friend1', display_name: '친구1' }); });
  await page.locator('#cd-box button[data-m="1"]').click();
  await page.locator('#cd-box button[data-w="2"]').click();
  await page.locator('#cd-go').click();
  const call = await page.evaluate(() => window.__rpcCalls.find(c => c[0] === 'card_send'));
  expect(call[1]).toEqual({ p_to: 'friend1', p_msg: 1, p_wrap: 2 });
  await page.evaluate(() => window.SABLOX_CARDS.inbox());
  await expect(page.locator('#cd-box')).toContainText('아직 받은 카드가 없어요');
  expect(errors).toEqual([]);
});

test('함께 놀기: 친구 머리 위 말풍선과 함께 사진', async ({ page }) => {
  const fs = await import('fs');
  await page.route(/\/__mp\.html/, r => r.fulfill({ contentType: 'text/html', body: '<iframe id="f" src="/games/__child.html" style="width:600px;height:400px"></iframe><script>window.got=[];addEventListener("message",e=>got.push(e.data))</script>' }));
  await page.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync('node_modules/three/build/three.min.js', 'utf8') }));
  await page.route(/\/games\/__child\.html/, r => r.fulfill({ contentType: 'text/html', body: '<style>body{margin:0}</style><body><script src="/x/three.min.js"></script><script src="/js/mp.js"></script><script>const R=new THREE.WebGLRenderer();R.setSize(innerWidth,innerHeight);document.body.appendChild(R.domElement);const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(60,1.5,.1,100);c.position.set(0,3,8);window.scn=s;(function l(){requestAnimationFrame(l);R.render(s,c)})()</script>' }));
  await page.goto(BASE + '/__mp.html');
  await page.waitForFunction(() => window.got.some(d => d && d.type === 'sablox-mp-hello'));
  const post = m => page.evaluate(x => document.getElementById('f').contentWindow.postMessage(x, '*'), m);
  await post({ type: 'sablox-mp-peers', peers: [{ id: 'a', name: '친구', p: [0, 0, 0, 0], say: { t: '📍 여기야!', ping: true } }] });
  const child = page.frames().find(f => f.url().includes('__child'));
  await child.waitForFunction(() => window.scn.getObjectByName('sbx-say'));
  // 발자국: 움직이면 잠깐 남아요
  for (const x of [0, 2, 4]) { await post({ type: 'sablox-mp-peers', peers: [{ id: 'a', name: '친구', p: [x, 0, 0, 0], av: { trail: 'star', tagColor: 'pink', tagDeco: 'flower', wide: 1.15 } }] }); await page.waitForTimeout(400); }
  await child.waitForFunction(() => window.scn.getObjectByName('sbx-bit'));
  await post({ type: 'sablox-mp-shot' });
  await page.waitForFunction(() => window.got.some(d => d && d.type === 'sablox-mp-photo' && d.url.startsWith('data:image/jpeg')));
});

test('우리 반 이벤트: 목표 게이지·보물·숨은 장소·불꽃놀이, 홈 문의 줄', async ({ page }) => {
  const errors = await open(page, false);
  await expect(page.locator('#sbx-home footer')).toContainText('김화진 선생님, 김지유');
  await expect(page.locator('#sbx-home footer')).toContainText('gimcheonbugogcho27@gmail.com');
  await page.waitForTimeout(1800);
  const where = await page.evaluate(() => window.SABLOX_EVENTS.place());
  const key = { '#sbx-home': 'home', '#sbx-scr-games': 'games', '#sbx-scr-features': 'features', '#sbx-scr-chat': 'chat', '#sbx-scr-account': 'account' }[where[0]];
  await rail(page, key).click();
  await page.locator('#ev-gem').click();
  await expect(page.locator('#ev-gem')).toHaveCount(0);
  await rail(page, 'games').click();
  for (let i = 0; i < 5; i++) await page.locator('#sbx-scr-games .sbx-h').click();
  await rail(page, 'features').click();
  await page.locator('#sbx-scr-features button', { hasText: '우리 반 이벤트' }).click();
  await expect(page.locator('#ev-box')).toContainText('보물 1개 · 숨은 장소 1 / 3');
  await expect(page.locator('#ev-box')).not.toContainText('선생님 설정');
  await page.locator('#ev-fw').click();
  await expect(page.locator('#ev-fx')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('우리 반 이벤트: 선생님은 목표를 정할 수 있다', async ({ page }) => {
  const errors = await open(page, true);
  await page.evaluate(() => window.SABLOX_EVENTS.open());
  await page.locator('#ev-box summary').click();
  await page.locator('#ev-g').fill('100');
  await page.locator('#ev-gs').click();
  const call = await page.evaluate(() => window.__rpcCalls.find(c => c[0] === 'event_set_goal'));
  expect(call[1].p_goal).toBe(100);
  expect(errors).toEqual([]);
});

test('나의 성장: 연속 출석, 배지, 저금 목표, 활동 앨범', async ({ page }) => {
  const errors = await open(page, false);
  // 2026-12-21(월) · 18(금) · 17(목): 주말을 건너 3일 연속
  expect(await page.evaluate(() => window.SABLOX_GROWTH.streak(['2026-12-21', '2026-12-18', '2026-12-17', '2026-12-15'], '2026-12-22'))).toBe(3);
  await page.evaluate(() => {
    const sb = window.SABLOX_CORE.sb(), rpc = sb.rpc;
    sb.rpc = async (n, a) => n === 'my_growth' ? { data: { today: '2026-12-23', days: ['2026-12-23', '2026-12-22'], total_days: 2, total_games: 5, month_days: 2, month_games: 5, month_top: 'chess', maps_made: 0, maps_cleared: 1, cards_got: 0, cards_sent: 0, cards_from: 0 }, error: null } : rpc(n, a);
    window.SABLOX_GROWTH.open();
  });
  await expect(page.locator('#gr-box')).toContainText('연속 출석 2일');
  await expect(page.locator('#gr-box')).toContainText('배지 2 / 7');
  await page.locator('#gr-goal').fill('200');
  await page.locator('#gr-gs').click();
  await expect(page.locator('#gr-box')).toContainText('50% 모았어요');
  await page.locator('#gr-al').click();
  await expect(page.locator('#gr-out img')).toHaveAttribute('src', /^data:image\/png/);
  expect(errors).toEqual([]);
});

test('안전·관리: 차단, 채팅 끄기, 보호자 요약, 지운 맵 되살리기, 학급 약속 동의', async ({ page }) => {
  const errors = await open(page, false);
  await page.evaluate(() => {
    const sb = window.SABLOX_CORE.sb(), rpc = sb.rpc;
    const data = {
      block_list: [{ id: 'u2', name: '친구2' }], block_set: 'ok', trash_restore: 'ok', trash_list: [{ id: 7, title: '지운맵', author_name: '테스터' }], map_pending: [],
      safety_state: { map_review: false, rules: '서로 존중하기', rules_ver: 1, agreed: false },
      my_growth: { today: '2026-12-23', days: ['2026-12-23'], month_days: 1, month_games: 2, maps_made: 0, cards_sent: 0, cards_got: 0 }
    };
    sb.rpc = async (n, a) => { window.__rpcCalls.push([n, a]); return n in data ? { data: data[n], error: null } : rpc(n, a); };
    window.SABLOX_SAFETY.askRules();
  });
  await expect(page.locator('#sf-rules-ask')).toContainText('서로 존중하기');
  await page.locator('#sf-agree').click();
  await page.evaluate(() => window.SABLOX_SAFETY.open());
  await expect(page.locator('#sf-box')).toContainText('친구2');
  await expect(page.locator('#sf-save')).toHaveCount(0);
  expect(await page.evaluate(() => [window.SABLOX_SAFETY.hidden('u2'), window.SABLOX_SAFETY.hidden('u3')])).toEqual([true, false]);
  await page.locator('#sf-chat').check();
  expect(await page.evaluate(() => [window.SABLOX_SAFETY.hidden('u3'), window.SABLOX_SAFETY.hidden('t', true)])).toEqual([true, false]);
  await page.locator('#sf-sum').click();
  await expect(page.locator('#sf-out')).toContainText('최근 7일 중 게임한 날: 1일');
  await page.locator('[data-re="7"]').click();
  await expect.poll(() => page.evaluate(() => window.__rpcCalls.map(c => c[0]))).toContain('trash_restore');
  expect(errors).toEqual([]);
});

test('안전·관리: 선생님은 승인 설정을 저장하고 맵을 승인한다', async ({ page }) => {
  const errors = await open(page, true);
  await page.evaluate(() => {
    const sb = window.SABLOX_CORE.sb(), rpc = sb.rpc;
    const data = { safety_set: 'ok', map_approve: 'ok', map_pending: [{ id: 3, title: '새맵', author_name: '학생1' }] };
    sb.rpc = async (n, a) => { window.__rpcCalls.push([n, a]); return n in data ? { data: data[n], error: null } : rpc(n, a); };
    window.SABLOX_SAFETY.open();
  });
  await page.locator('#sf-rv').check();
  await page.locator('#sf-save').click();
  await expect.poll(() => page.evaluate(() => window.__rpcCalls.find(c => c[0] === 'safety_set'))).toEqual(['safety_set', { p_map_review: true, p_rules: '' }]);
  await page.locator('[data-ok="3"]').click();
  await expect.poll(() => page.evaluate(() => window.__rpcCalls.map(c => c[0]))).toContain('map_approve');
  expect(errors).toEqual([]);
});

test('아바타 꾸미기: 체형·옷 색·발자국·이름표·배경', async ({ page }) => {
  const errors = await open(page, false);
  await page.evaluate(() => window.SABLOX_CORE && document.getElementById('btn-avatar').click());
  await page.locator('#av-tabs button', { hasText: '꾸미기' }).click();
  for (const name of ['통통하게', '✨ 반짝이', '🌸', '별밤']) await page.locator('#av-designs button', { hasText: name }).first().click();
  await expect(page.locator('#av-designs button', { hasText: '별밤' })).toHaveAttribute('aria-pressed', 'true');
  const out = await page.evaluate(() => { const n = window.SABLOX_AV.normalize({ wide: 1.15, topHex: '#ff0000', trail: 'spark', tagDeco: 'flower', bgStyle: 'stars', hatHex: 'red' }); return [n.wide, n.topHex, n.trail, n.tagDeco, n.bgStyle, n.hatHex, n.tagColor, !!window.SABLOX_AV.bgCss(n)]; });
  expect(out).toEqual([1.15, '#ff0000', 'spark', 'flower', 'stars', null, 'white', true]);
  expect(errors).toEqual([]);
});

test('유튜브 구독: 홈 버튼, 게임 메뉴, 게임 뒤 안내는 하루 한 번', async ({ page }) => {
  const errors = await open(page, false);
  const home = page.locator('#yt-home a');
  await expect(home).toHaveAttribute('href', 'https://m.youtube.com/@SABLOX-ADMIN', { timeout: 6000 });
  await expect(home).toHaveAttribute('target', '_blank');
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'gmenu'; d.innerHTML = '<div><button id="gm-leave">나가기</button></div>'; document.body.appendChild(d); });
  await expect(page.locator('#gmenu a.yt-sub')).toHaveCount(1);
  await page.evaluate(() => document.getElementById('gmenu').remove());
  const flip = hidden => page.evaluate(h => document.getElementById('game').classList.toggle('hidden', h), hidden);
  await flip(false); await page.waitForTimeout(1200); await flip(true);
  await expect(page.locator('#yt-after')).toBeVisible({ timeout: 4000 });
  await page.locator('#yt-after button').click();
  await flip(false); await page.waitForTimeout(1200); await flip(true); await page.waitForTimeout(1500);
  await expect(page.locator('#yt-after')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('심사 대비: 게임 메뉴에서 게임을 신고할 수 있고 신고 창이 위에 뜬다', async ({ page }) => {
  const errors = await open(page, false);
  await rail(page, 'games').click();
  await page.locator('.game-card[data-key="chess"]').click();
  await page.locator('#dv-detail button[data-x="solo"]').click();
  await page.locator('#ch-x').click({ timeout: 15000 }); // 처음 들어가면 뜨는 조작법 창
  await page.locator('#btn-back').click();
  await page.locator('#gm-report').click();
  await expect(page.locator('#rep-box')).toBeVisible();
  await page.locator('#rp-go').click();
  await expect.poll(() => page.evaluate(() => (window.__rpcCalls.find(c => c[0] === 'report_submit') || [])[1]?.p_ref)).toBe('game:chess');
  expect(errors).toEqual([]);
});

for (const [name, ua] of [
  ['안드로이드', 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Safari/537.36'],
  ['윈도우', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'],
]) {
  test.describe('웹 ' + name, () => {
    test.use({ userAgent: ua });
    test('웹에서도 앱 안내 없이 게임이 바로 열린다', async ({ page }) => {
      await page.addInitScript(() => { window.FL_IS_APP = false; });
      const errors = await open(page, false);
      await page.evaluate(() => window.SABLOX_CORE.launchKey(window.SABLOX_CORE.games()[0].key));
      await page.locator('#gd-play').click();
      await expect.poll(() => page.locator('#game-frame').getAttribute('src')).toContain('/games/');
      await expect(page.locator('#fl-gate')).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  });
}

test('채팅 탭에 최근 대화가 보인다', async ({ page }) => {
  const errors = await open(page, false, { dm_recent: [{ username: 'friend1', display_name: '친구1', last_body: '내일 같이 하자', mine: false, created_at: new Date().toISOString(), unread: 2 }], dm_thread: [] });
  await rail(page, 'chat').click();
  await expect(page.locator('#sbx-recent')).toContainText('내일 같이 하자');
  await expect(page.locator('#sbx-recent')).toContainText('새 메시지 2');
  await page.locator('#sbx-recent button').first().click();
  await expect(page.locator('#dm-log')).toBeVisible();
  expect(errors).toEqual([]);
});

test('고객센터: 말하듯 검색하고 문의를 보낸다', async ({ page }) => {
  const errors = await open(page, false, { inquiry_mine: [], inquiry_add: 1 });
  await page.goto(BASE + '/help.html');
  await page.fill('#q', '비번 까먹었어');
  await page.click('#ask button');
  await expect(page.locator('#result summary').first()).toHaveText('비밀번호를 잊어버렸어요');
  await page.fill('#q', '친구랑 같이 어떻게 해?');
  await page.click('#ask button');
  await expect(page.locator('#result summary').first()).toHaveText('친구랑 같이 게임하려면?');
  await page.fill('#q', '어떤 애가 자꾸 욕해');
  await page.click('#ask button');
  await expect(page.locator('#result summary').first()).toHaveText('나쁜 말을 하거나 괴롭히는 사람이 있어요');
  await page.fill('#q', '오늘 급식 뭐야');
  await page.click('#ask button');
  await expect(page.locator('#result')).toContainText('찾지 못했어요');
  await page.fill('#body', '게임이 자꾸 멈춰요');
  await page.click('#send button');
  await expect(page.locator('#send-msg')).toContainText('보냈어요');
  await expect(page.locator('#inbox-wrap')).toBeHidden();
  expect(errors).toEqual([]);
});

test('고객센터: 관리자에게는 받은 문의함이 보인다', async ({ page }) => {
  const errors = await open(page, true, { inquiry_mine: [], inquiry_list: [{ id: 1, username: 'kid', display_name: '학생', kind: 'game', body: '<b>게임이 안 돼요</b>', answer: null, created_at: new Date().toISOString() }] });
  await page.goto(BASE + '/help.html#inbox');
  await expect(page.locator('#inbox-list')).toContainText('<b>게임이 안 돼요</b>');
  await expect(page.locator('#inbox-list textarea')).toBeVisible();
  expect(errors).toEqual([]);
});

test('관리자 명령: DB에서 확인되지 않은 방송은 무시', async ({ page }) => {
  await open(page, false, { admin_signal_get: null });
  await page.waitForFunction(() => (window.__on || []).some(x => x[0] === 'warn'));
  await page.evaluate(async () => {
    const warn = window.__on.find(x => x[0] === 'warn')[1];
    await warn({ payload: { uid: '00000000-0000-0000-0000-000000000001', text: '가짜경고' } });
    await warn({ payload: { uid: '00000000-0000-0000-0000-000000000001', text: '가짜경고', sig: 'forged' } });
  });
  await expect(page.getByText('가짜경고')).toHaveCount(0);
});

test('영어: 탭 이름이 번역되고 1명은 단수', async ({ page }) => {
  await open(page, false);
  await page.evaluate(() => window.I18N.set('en'));
  await expect(rail(page, 'home')).toContainText('Home');
  await expect(rail(page, 'account')).toContainText('Account');
  expect(await page.evaluate(() => [window.I18N.tr('1명'), window.I18N.tr('2명')])).toEqual(['1 player', '2 players']);
});

test('채팅: 관리자라고 속인 방송에는 표시가 붙지 않음', async ({ page }) => {
  await open(page, false, { chat_get: { uid: 'u2', name: '학생', body: '진짜 내용', adm: false } });
  await page.waitForFunction(() => (window.__on || []).some(x => x[0] === 'msg'));
  await page.evaluate(() => window.__on.find(x => x[0] === 'msg')[1]({ payload: { id: 7, name: '선생님', text: '가짜 내용', adm: true, img: '/img/emoty.png' } }));
  const bar = page.locator('#chat-banner');
  await expect(bar).toContainText('학생');
  await expect(bar).toContainText('진짜 내용');
  await expect(bar).not.toContainText('선생님');
  await expect(bar.locator('img[alt="관리자 인증"]')).toHaveCount(0);
});

test('SKIIL PVP: 3D 로비에서 뽑고 1:1 입장, 로봇과 결투, 좁은 화면에서도 버튼이 안 잘림', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/three\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync('node_modules/three/build/three.min.js', 'utf8') }));
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto(BASE + '/games/skillpvp.html');
  await expect.poll(() => page.evaluate(() => window.__sk.inHub), { timeout: 20000 }).toBe(true);
  // 사진 자료가 브라우저 저장소에 담겨요
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('sk3d-v1')).keys()).length)).toBe(23);
  // 종족 제단 앞에 서면 열기 버튼이 나와요
  await page.evaluate(() => { const m = window.__sk.me; m.x = -12; m.z = 1; });
  await page.locator('#act').click();
  await page.locator('#roll').click();
  await expect(page.locator('#enter')).toBeEnabled({ timeout: 8000 });
  await expect(page.locator('#odds')).toContainText('0.0001%');
  await page.locator('#enter').click();
  await page.locator('#start').click();
  await expect.poll(() => page.evaluate(() => window.__sk.bots.length)).toBe(1);
  await expect(page.locator('#skills .k').first()).toBeVisible();
  const right = await page.$$eval('#pad .k', a => Math.max(...a.map(x => x.getBoundingClientRect().right)));
  expect(right).toBeLessThanOrEqual(360);
  // 로봇을 쓰러뜨리면 점수가 올라요
  await page.evaluate(() => { const s = window.__sk, b = s.bots[0]; b.safe = 0; b.hp = 1; b.cool = 999; b.x = s.me.x + 2; b.z = s.me.z; });
  await page.locator('#skills .k[data-s]').first().click();
  await expect.poll(() => page.evaluate(() => window.__sk.match.score[0]), { timeout: 15000 }).toBe(1);
  await page.locator('#leave').click();
  await expect(page.locator('#h-menu')).toBeVisible();
  await page.locator('#h-menu').click();
  await expect(page.locator('#lobby')).toBeVisible();
  await page.locator('#close-menu').click();
  await expect(page.locator('#lobby')).toBeHidden();
  expect(errors).toEqual([]);
});

const CLASS = {
  team: 2, mine: 4, month: 30, missions: [{ t: '게임 1번 하기', pts: 1, done: true }],
  teams: [{ team: 2, members: 4, pts: 12 }], quiz: [{ id: 1, q: '1+1은?', choices: ['1', '2'], correct: null }],
  gallery: [{ id: 3, title: '우주 맵', author: '친구', likes: 1, liked: false }]
};
for (const admin of [false, true]) {
  test('학급 활동 창: 미션·모둠·퀴즈·전시관' + (admin ? ' (선생님 도구 포함)' : ' (학생)'), async ({ page }) => {
    const errors = await open(page, admin, { class_state: CLASS, class_quiz_solve: { correct: true } });
    await page.waitForTimeout(1500);
    await rail(page, 'features').click();
    await page.locator('#sbx-feat-list button', { hasText: '학급 활동' }).click();
    const box = page.locator('#class-box');
    await expect(box).toContainText('2모둠 · 12점');
    await expect(box).toContainText('우주 맵');
    expect((await box.innerText()).includes('선생님: 퀴즈 내기')).toBe(admin);
    await box.getByRole('button', { name: '2. 2' }).click();
    await expect(box).toContainText('정답! +3점');
    expect(errors).toEqual([]);
  });
}

test('가입 화면 비밀번호 보기 토글, 언어 선택 여백', async ({ page }) => {
  await page.route(/\/config\.js/, r => r.fulfill({ contentType: 'application/javascript', body: "window.SABLOX_CONFIG={url:'http://stub.local',key:'stub'};" }));
  await page.route(/supabase\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: 'window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:null}),from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:null})})})}),channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}})};' }));
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto(BASE + '/');
  await page.locator('#to-signup').click();
  for (const [eye, input] of [['#su-eye', '#su-pass'], ['#su-eye2', '#su-pass2']]) {
    await page.locator(eye).click();
    await expect(page.locator(input)).toHaveAttribute('type', 'text');
    await expect(page.locator(eye)).toHaveAttribute('aria-label', '비밀번호 숨기기');
    await page.locator(eye).click();
    await expect(page.locator(input)).toHaveAttribute('type', 'password');
  }
  await page.screenshot({ path: '/tmp/qa-signup.png', fullPage: true });
  const box = await page.locator('.sbx-lang').boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(15);
  expect(375 - box.x - box.width).toBeGreaterThanOrEqual(19);
});

test('도움말은 로그인 없이 열리고 밝은 테마를 따라간다', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sablox_theme', 'light'));
  await page.goto(BASE + '/help.html');
  await expect(page.locator('body')).toHaveCSS('color', 'rgb(30, 27, 75)');
  await expect(page.locator('link[rel="icon"]').first()).toHaveAttribute('href', '/img/logo.svg');
  await expect(page.locator('body')).toContainText('FloxLand(플록스랜드)');
  await page.screenshot({ path: '/tmp/qa-help.png' });
});

test('게임 오류 기록이 실제로 서버에 보내진다', async ({ page }) => {
  await open(page, false);
  const sent = await page.evaluate(async () => {
    let sent = false;
    const sb = window.SABLOX_CORE.sb(), real = sb.rpc;
    // supabase-js 처럼 then 을 불러야 요청이 나가는 가짜
    sb.rpc = () => ({ then(a, b) { sent = true; return Promise.resolve({}).then(a, b); } });
    window.SABLOX_ERR('tower', 'x', 'diag');
    sb.rpc = real;
    return sent;
  });
  expect(sent).toBe(true);
});
