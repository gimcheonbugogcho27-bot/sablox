/* 게임 찾기와 기록: 인기·추천·즐겨찾기·최근·장르, 좋아요, 배지·순위·미션·레벨, 연습·관전, 버튼 위치, 게임패드.
   루비는 주지 않아요. 기록은 '게임에 들어간 것'을 기준으로 세요. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), C = () => window.SABLOX_CORE;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const GENRES = { '액션': ['skillpvp', 'snow', 'rivals', 'zombie', 'soccer', 'icetag', 'forest99'], '도전': ['speed', 'tower', 'toh', 'doors', 'racing'], '퍼즐·두뇌': ['numtiles', 'bomb', 'fruitbell', 'chess', 'blockblast', 'quiz', 'mm2', 'treasure'], '키우기': ['egg', 'petride', 'garden', 'fisch', 'feedthrow', 'poop'], '창작': ['speeddraw', 'fashion'] };
  const genreOf = k => Object.keys(GENRES).find(n => GENRES[n].includes(k)) || '기타';
  let S = { week: {}, now: {}, likes: {}, mine: {}, plays: {}, recentdays: [], today: '' }, filter = 'all', loadedAt = 0;
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가 */ } };

  async function load(force) {
    const c = C(); if (!c || !c.user() || !c.sb()) return;
    if (!force && Date.now() - loadedAt < 30000) return;
    loadedAt = Date.now();
    const { data, error } = await c.sb().rpc('discover_stats');
    if (error || !data) return;
    S = Object.assign(S, data); decorate(); detail(true);
  }

  /* ---------- 점수 계산 ---------- */
  const score = k => (S.week[k] || 0);
  const votes = k => S.likes[k] || [0, 0];
  const badge = k => { const d = (S.plays[k] || {}).days || 0; return d >= 30 ? '🥇' : d >= 10 ? '🥈' : d >= 3 ? '🥉' : ''; };
  const weekGame = () => Object.keys(S.week).filter(k => C().games().some(g => g.key === k)).sort((a, b) => S.week[b] - S.week[a] || votes(b)[0] - votes(a)[0])[0];
  function progress() {
    const xp = Object.values(S.plays).reduce((a, p) => a + p.days * 10, 0) + Object.keys(S.plays).length * 20;
    const level = Math.floor(Math.sqrt(xp / 50)) + 1;
    const today = S.recentdays.filter(r => r[0] === S.today).map(r => r[1]);
    const monday = (() => { if (!S.today) return ''; const d = new Date(S.today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); })();
    const wk = S.recentdays.filter(r => r[0] >= monday);
    const firstToday = today.some(k => (S.plays[k] || {}).days === 1);
    return { xp, level, next: level * level * 50, daily: [['오늘 게임 1개 하기', today.length, 1], ['서로 다른 게임 2개 하기', new Set(today).size, 2], ['처음 해 보는 게임 하기', firstToday ? 1 : 0, 1]],
      weekly: [['이번 주 서로 다른 게임 5개', new Set(wk.map(r => r[1])).size, 5], ['이번 주 3일 참여하기', new Set(wk.map(r => r[0])).size, 3]] };
  }
  // 게임 업데이트 알림: 업데이트 내역에 게임 이름이 있고 7일 안이면 표시
  function updated(g) {
    const name = g.title.replace(/^[^가-힣A-Za-z0-9]+/, '').split(' (')[0], now = new Date();
    return (C().updates ? C().updates() : []).some(u => {
      if (String(u[1]).indexOf(name) < 0) return false;
      const [m, d] = u[0].split('/').map(Number); const at = new Date(now.getFullYear(), m - 1, d);
      if (at > now) at.setFullYear(at.getFullYear() - 1);
      return now - at < 7 * 86400000;
    });
  }

  /* ---------- 게임 목록 ---------- */
  function order() {
    const games = C().games(), keys = games.map(g => g.key), played = k => !!S.plays[k];
    if (filter === 'hot') return keys.filter(k => score(k) > 0).sort((a, b) => score(b) - score(a));
    if (filter === 'rec') return keys.filter(k => !played(k)).sort((a, b) => (votes(b)[0] - votes(b)[1]) - (votes(a)[0] - votes(a)[1]) || score(b) - score(a)).slice(0, 8);
    if (filter === 'fav') return keys.filter(k => (S.mine[k] || {}).fav);
    if (filter === 'recent') return keys.filter(played).sort((a, b) => String(S.plays[b].last).localeCompare(String(S.plays[a].last))).slice(0, 8);
    if (GENRES[filter]) return keys.filter(k => GENRES[filter].includes(k));
    return null;
  }
  const FILTERS = [['all', '전체'], ['hot', '🔥 인기'], ['rec', '✨ 추천'], ['fav', '⭐ 즐겨찾기'], ['recent', '🕘 최근']].concat(Object.keys(GENRES).map(n => [n, n]));
  function bar() {
    const list = $('game-list'); if (!list) return null;
    let b = $('dv-bar');
    if (!b) {
      b = document.createElement('div'); b.id = 'dv-bar';
      b.innerHTML = '<div class="dv-row">' + FILTERS.map(f => '<button type="button" data-f="' + f[0] + '">' + f[1] + '</button>').join('') + '</div>' +
        '<div class="dv-row"><button type="button" data-a="me">🎯 미션·레벨</button><button type="button" data-a="made">🏗 학생 작품</button><button type="button" data-a="pos">🕹 버튼 위치</button></div><div class="dv-note"></div>';
      b.addEventListener('click', e => {
        const t = e.target.closest('button'); if (!t) return;
        if (t.dataset.f) { filter = t.dataset.f; decorate(); }
        else if (t.dataset.a === 'me') openMe(); else if (t.dataset.a === 'made') openMade(); else if (t.dataset.a === 'pos') openPos();
      });
    }
    if (b.parentNode !== list.parentNode || b.nextElementSibling !== list) list.parentNode.insertBefore(b, list);
    return b;
  }
  function decorate() {
    const c = C(), list = $('game-list'), b = bar(); if (!c || !list || !b) return;
    b.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x.dataset.f === filter));
    const keys = order(), top = weekGame();
    let shown = 0;
    list.querySelectorAll('.game-card').forEach(card => {
      const k = card.dataset.key, g = c.games().find(x => x.key === k); if (!g) return;
      const i = keys ? keys.indexOf(k) : 0, hide = keys && i < 0;
      card.style.display = hide ? 'none' : ''; card.style.order = keys ? i : ''; if (!hide) shown++;
      const tags = [];
      if (k === top) tags.push('🏆 이주의 게임');
      if (S.now[k]) tags.push('🟢 ' + S.now[k] + '명');
      if (votes(k)[0]) tags.push('👍 ' + votes(k)[0]);
      if ((S.mine[k] || {}).fav) tags.push('⭐');
      if (badge(k)) tags.push(badge(k));
      if (updated(g)) tags.push('🆕 업데이트');
      tags.push(genreOf(k));
      let t = card.querySelector('.dv-tags'); if (!t) { t = document.createElement('span'); t.className = 'dv-tags'; card.appendChild(t); }
      const txt = tags.join(' · '); if (t.textContent !== txt) t.textContent = txt;
    });
    const note = b.querySelector('.dv-note'), msg = keys && !shown ? (filter === 'fav' ? '게임을 열고 ⭐ 즐겨찾기를 눌러 모아 보세요.' : '아직 보여줄 게임이 없어요.') : '';
    if (note.textContent !== msg) note.textContent = msg;
    resumeButton();
  }

  /* ---------- 창 ---------- */
  function modal(title, html) {
    const old = $('dv-box'); if (old) old.remove();
    const box = document.createElement('div'); box.id = 'dv-box';
    box.innerHTML = '<div><div class="dv-head"><b>' + title + '</b><button type="button" id="dv-x">닫기</button></div>' + html + '</div>';
    document.body.appendChild(box);
    box.addEventListener('click', e => { if (e.target === box) box.remove(); });
    box.querySelector('#dv-x').onclick = () => box.remove();
    return box;
  }
  async function openMe() {
    await load(true);
    const p = progress(), line = m => '<div class="dv-line">' + (m[1] >= m[2] ? '✅ ' : '⬜ ') + m[0] + ' <small>(' + Math.min(m[1], m[2]) + '/' + m[2] + ')</small></div>';
    const badges = C().games().filter(g => badge(g.key)).map(g => badge(g.key) + ' ' + esc(g.title)).join('<br>');
    modal('🎯 미션·레벨', '<div class="dv-line"><b>레벨 ' + p.level + '</b> · 경험치 ' + p.xp + ' / ' + p.next + '</div><progress max="' + p.next + '" value="' + p.xp + '" style="width:100%"></progress>' +
      '<b>오늘의 미션</b>' + p.daily.map(line).join('') + '<b>주간 도전</b>' + p.weekly.map(line).join('') +
      '<b>게임 배지</b><div class="dv-line">' + (badges || '같은 게임을 3일 하면 🥉, 10일 🥈, 30일 🥇 배지를 받아요.') + '</div><small>미션과 레벨은 기록용이에요. 루비는 주지 않아요.</small>');
  }
  function openMade() {
    const box = modal('🏗 학생 작품', '<button type="button" data-m="map">🗺 친구들이 만든 점프맵</button><button type="button" data-m="studio">🎨 창작 스튜디오 (퀴즈·작품)</button><button type="button" data-m="contest">🖼 그림 대회</button>');
    box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      box.remove(); const k = b.dataset.m;
      if (k === 'map') return window.SABLOX_MAPS && SABLOX_MAPS.home('new');
      const btn = $(k === 'studio' ? 'sb-stu' : 'sb-contest'); if (btn) btn.click();
    });
  }
  const POS = [['tl', '왼쪽 위'], ['tr', '오른쪽 위'], ['bl', '왼쪽 아래'], ['br', '오른쪽 아래']];
  function applyPos() { const b = $('game-btns'); if (b) b.dataset.pos = get('sbx_btnpos', 'tl'); }
  function openPos() {
    const box = modal('🕹 게임 화면 버튼 위치', POS.map(p => '<button type="button" data-p="' + p[0] + '">' + (get('sbx_btnpos', 'tl') === p[0] ? '✅ ' : '') + p[1] + '</button>').join('') + '<small>로비·채팅 버튼 묶음의 위치예요. 게임 안의 조작 버튼은 그대로예요.</small>');
    box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { put('sbx_btnpos', b.dataset.p); applyPos(); openPos(); });
  }

  /* ---------- 게임 상세 ---------- */
  let lastKey = '';
  async function detail(force) {
    const c = C(), body = $('gd-body'); if (!c || !body || !c.user()) return;
    const k = c.detailKey(); if (!k) return;
    let box = $('dv-detail');
    if (box && lastKey === k && !force) return;
    if (!box) { box = document.createElement('div'); box.id = 'dv-detail'; const tabs = body.parentNode.querySelector('.gd-tabs'); body.parentNode.insertBefore(box, tabs || body); }
    lastKey = k;
    const m = S.mine[k] || { fav: false, vote: 0 }, v = votes(k);
    box.innerHTML = '<div class="dv-row"><button type="button" data-x="fav" class="' + (m.fav ? 'on' : '') + '">⭐ 즐겨찾기</button><button type="button" data-x="up" class="' + (m.vote === 1 ? 'on' : '') + '">👍 ' + v[0] + '</button><button type="button" data-x="down" class="' + (m.vote === -1 ? 'on' : '') + '">👎 ' + v[1] + '</button></div>' +
      '<div class="dv-row"><button type="button" data-x="solo">🧪 연습 (혼자, 기록 안 함)</button><button type="button" data-x="watch">👀 친구 관전</button><button type="button" data-x="rank">🏅 이번 주 순위</button></div>' +
      '<div class="dv-line">지금 ' + (S.now[k] || 0) + '명 · ' + esc(genreOf(k)) + (badge(k) ? ' · 내 배지 ' + badge(k) : '') + '</div><div id="dv-rank"></div>';
    box.querySelectorAll('[data-x]').forEach(b => b.onclick = () => act(b.dataset.x, k));
  }
  async function act(x, k) {
    const c = C(), g = c.games().find(y => y.key === k); if (!g) return;
    if (x === 'solo') return c.launchWith(g, { practice: true });
    if (x === 'watch') {
      const on = c.friends().filter(u => u.online && u.game === k);
      const box = modal('👀 친구 관전', (on.length ? on.map((u, i) => '<button type="button" data-i="' + i + '">' + esc(u.display_name || u.username) + ' 보기</button>').join('') : '<div class="dv-line">지금 이 게임을 하는 친구가 없어요.</div>') + '<small>함께하기를 지원하는 3D 게임에서 친구를 따라가며 봐요. 내 모습은 친구에게 보이지 않아요.</small>');
      box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { box.remove(); c.spectate(on[+b.dataset.i]); });
      return;
    }
    if (x === 'rank') {
      const { data, error } = await c.sb().rpc('game_rank', { p_game: k }), box = $('dv-rank'); if (!box) return;
      box.innerHTML = error ? '<div class="dv-line">불러오지 못했어요.</div>' : (data || []).map((r, i) => '<div class="dv-line">' + (i + 1) + '위 ' + (r.me ? '<b>' + esc(r.name) + ' (나)</b>' : esc(r.name)) + ' · ' + r.days + '일 ' + r.plays + '번</div>').join('') || '<div class="dv-line">이번 주 기록이 아직 없어요.</div>';
      return;
    }
    const m = S.mine[k] || { fav: false, vote: 0 };
    const fav = x === 'fav' ? !m.fav : null, want = x === 'up' ? 1 : -1, vote = x === 'fav' ? null : (m.vote === want ? 0 : want);
    const { error } = await c.sb().rpc('game_mark', { p_game: k, p_fav: fav, p_vote: vote });
    if (error) return;
    const n = { fav: fav === null ? m.fav : fav, vote: vote === null ? m.vote : vote }, lk = votes(k).slice();
    if (m.vote === 1) lk[0]--; if (m.vote === -1) lk[1]--; if (n.vote === 1) lk[0]++; if (n.vote === -1) lk[1]++;
    S.mine[k] = n; S.likes[k] = lk; detail(true); decorate();
  }

  /* ---------- 다시 들어가기 (10분 안) ---------- */
  function resumeButton() {
    const list = $('game-list'), c = C(); if (!list || !c || !c.user()) return;
    const s = get('sbx_session_' + c.user().id, null); let b = $('dv-rejoin');
    const g = s && s.room && s.room !== s.game && Date.now() - s.at < 600000 && c.games().find(x => x.key === s.game);
    if (!g) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'dv-rejoin'; $('dv-bar').appendChild(b); }
    const txt = '🔁 방금 하던 방에 다시 들어가기: ' + g.title; if (b.textContent !== txt) b.textContent = txt;
    b.onclick = () => c.joinFriend({ game: s.game, room: s.room });
  }

  /* ---------- 게임패드: 왼쪽 스틱=이동, A=점프, B=E, X=F, Y=R ---------- */
  const down = {};
  function send(code, key, on) {
    const f = $('game-frame'); if (!f || down[code] === on) return; down[code] = on;
    try {
      const w = f.contentWindow;
      (w.document.activeElement || w.document.body).dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key, bubbles: true }));
    } catch (e) { /* 게임이 아직 없음 */ }
  }
  function padLoop() {
    const pad = Array.from((navigator.getGamepads && navigator.getGamepads()) || []).find(Boolean);
    if (!pad) return;
    requestAnimationFrame(padLoop);
    const on = !!($('game') && !$('game').classList.contains('hidden')), x = pad.axes[0] || 0, y = pad.axes[1] || 0, b = i => !!(pad.buttons[i] && pad.buttons[i].pressed);
    send('KeyA', 'a', on && (x < -0.4 || b(14))); send('KeyD', 'd', on && (x > 0.4 || b(15))); send('KeyW', 'w', on && (y < -0.4 || b(12))); send('KeyS', 's', on && (y > 0.4 || b(13)));
    send('Space', ' ', on && b(0)); send('KeyE', 'e', on && b(1)); send('KeyF', 'f', on && b(2)); send('KeyR', 'r', on && b(3));
  }
  window.addEventListener('gamepadconnected', () => requestAnimationFrame(padLoop));

  const css = document.createElement('style');
  css.textContent = '#dv-bar{grid-column:1/-1;width:100%;display:grid;gap:8px;margin:0 0 12px}.dv-row{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}' +
    '#dv-bar button,#dv-detail button,#dv-box button{padding:9px 14px;border-radius:12px;border:1px solid #8886;background:#1e1b4b;color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer}' +
    '#dv-bar button.on,#dv-detail button.on{background:#6d5efc;border-color:#fff}.dv-note:empty{display:none}.dv-tags{display:block;font-size:12px;font-weight:800;margin-top:4px}' +
    '#dv-detail{margin-top:14px}.dv-line{font-size:14px;line-height:1.6}' +
    '#dv-box{position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:80;padding:12px}#dv-box>div{background:#111536;color:#fff;border:1px solid #fff3;border-radius:16px;padding:16px;width:min(94vw,400px);max-height:86vh;overflow:auto;display:grid;gap:10px}.dv-head{display:flex;justify-content:space-between;align-items:center}' +
    '#game-btns[data-pos=tr]{left:auto;right:max(8px,env(safe-area-inset-right))}#game-btns[data-pos=bl]{top:auto;bottom:max(8px,env(safe-area-inset-bottom))}#game-btns[data-pos=br]{top:auto;left:auto;right:max(8px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom))}' +
    '#game-btns[data-pos^=b] #more-menu{top:auto;bottom:calc(100% + 8px)}#game-btns[data-pos$=r] #more-menu{left:auto;right:0}';
  document.head.appendChild(css);

  let queued = false;
  const tick = () => { queued = false; if (!C() || !C().user()) return; applyPos(); load(false); decorate(); detail(false); };
  new MutationObserver(muts => {
    if (queued || muts.every(m => m.target.closest && m.target.closest('#dv-bar,#dv-detail,#dv-box'))) return;
    queued = true; setTimeout(tick, 250);
  }).observe(document.body, { childList: true, subtree: true });
  setInterval(() => load(false), 45000);
  window.SABLOX_DISCOVER = { load, progress };
})();
