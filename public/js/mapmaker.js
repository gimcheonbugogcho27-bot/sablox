/* 나만의 점프맵: 만들기(격자 에디터) · 테스트 클리어 후 올리기 · 플레이 · 별점 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI;
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const N = 14, PAL = ['#94a3b8', '#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7'], DRAFT = 'sablox_mapdraft';
  const TOOLS = [['b', '🧱 블록'], ['l', '🔥 용암'], ['s', '🟢 스프링'], ['c', '🚩 체크포인트'], ['m', '↔ 좌우 발판'], ['n', '↕ 앞뒤 발판'], ['u', '⇳ 오르내림 발판'], ['k', '🔺 가시'], ['r', '💥 회전 막대'], ['S', '▶ 시작'], ['F', '🏁 도착'], ['g', '🎨 지형'], ['d', '🚪 문'], ['y', '🔑 열쇠'], ['p', '🧑 말하는 친구'], ['a', '🔘 버튼'], ['t', '🌀 순간이동'], ['v', '🫥 사라지는 블록'], ['w', '💧 물'], ['copy', '📑 복사'], ['paste', '📌 붙여넣기'], ['0', '🧽 지우개']];
  const THEMES = ['☀️ 기본', '❄️ 눈', '🌴 정글', '🌌 우주'], GLYPH = { m: '↔', n: '↕', u: '⇳', k: '▲', r: '✱' };

  const MUSIC = ['🔇 없음', '🎵 신나게', '🎵 잔잔하게', '🎵 모험'], SKY = ['☀️ 낮', '🌇 노을', '🌙 밤'], WEATHER = ['맑음', '🌧 비'];

  /* ---------- 플레이어 오버레이 ---------- */
  function play(map, title, mode, cb) {
    const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:10001;background:#000';
    const f = document.createElement('iframe'); f.src = '/games/mapplay.html?v=6'; f.style.cssText = 'width:100%;height:100%;border:0'; f.allow = 'fullscreen'; ov.appendChild(f); document.body.appendChild(ov);
    const close = () => { window.removeEventListener('message', on); ov.remove(); };
    const on = e => {
      if (e.source !== f.contentWindow) return; const d = e.data || {};
      if (d.type === 'sablox-map-ready') { f.contentWindow.postMessage({ type: 'sablox-init', game: 'mapplay', user: { isAdmin: !!C().isAdmin() } }, '*'); f.contentWindow.postMessage({ type: 'sablox-map-load', map, title, mode, avatar: C().avatar && C().avatar() }, '*'); }
      else if (d.type === 'sablox-map-done') { cb && cb(d.ms, close); }
      else if (d.type === 'sablox-map-exit' || d.type === 'sablox-exit') close();
    };
    window.addEventListener('message', on);
  }

  /* ---------- 목록 ---------- */
  async function home(sort) {
    sort = sort || 'hot';
    const el = U().modal('mp-box', '<b>🗺 나만의 점프맵</b><p>불러오는 중...</p>');
    const { data, error } = await C().sb().rpc('map_list', { p_sort: sort });
    if (error) { el.innerHTML = '<b>🗺 나만의 점프맵</b><p>불러오지 못했어요.</p><button id="mp-x" style="' + U().GH + '">닫기</button>'; $('mp-x').onclick = () => U().close('mp-box'); return; }
    const list = data || [], admin = C().isAdmin();
    const rx = await C().sb().rpc('map_remixable'), remixable = new Set(); // 새 2D 맵은 더 만들지 않아요
    void rx;
    const pd = await C().sb().rpc('map_pending'), waiting = new Set((Array.isArray(pd.data) ? pd.data : []).map(x => String(x.id)));
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🗺 예전 점프맵</b><button id="mp-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div>' +
      '<div style="display:flex;gap:6px"><button id="mp-hot" style="' + (sort === 'hot' ? U().BTN : U().GH) + ';padding:7px 14px">🔥 인기</button><button id="mp-new2" style="' + (sort === 'new' ? U().BTN : U().GH) + ';padding:7px 14px">🆕 최신</button></div>' +
      (list.map(m => '<div style="background:#12162c;border-radius:14px;padding:10px;display:grid;gap:6px"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(m.title) + (waiting.has(String(m.id)) ? ' <small>⏳ 승인 전</small>' : '') + '</b><span style="font-size:12px;opacity:.8;white-space:nowrap">' + (m.star_n ? '⭐ ' + m.avg : '⭐ -') + '</span></div><div style="font-size:12px;opacity:.75">만든이 ' + esc(m.author_name) + (m.mine ? ' (나)' : '') + ' · 플레이 ' + m.plays + ' · 클리어 ' + m.clears + (m.cleared ? ' · ✅' : '') + '</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button data-p="' + m.id + '" style="' + U().BTN + ';padding:7px 14px">▶ 플레이</button><button data-k="' + m.id + '" style="' + U().GH + ';padding:7px 10px">🏆 순위</button>' + (remixable.has(String(m.id)) && !m.mine ? '<button data-x="' + m.id + '" style="' + U().GH + ';padding:7px 10px">🔁 리믹스</button>' : '') + (C().isAdmin() ? '<button data-ae="' + m.id + '" style="' + U().GH + ';padding:7px 14px">✏️ 관리자 편집</button>' : '') + (m.cleared && !m.mine ? '<div style="display:inline-flex;gap:3px;background:#0003;border-radius:10px;padding:3px">' + [1, 2, 3, 4, 5].map(s => '<button data-s="' + m.id + ':' + s + '" style="' + (m.my_stars === s ? U().BTN : U().GH) + ';padding:7px 9px">' + s + '⭐</button>').join('') + '</div>' : '') + (!m.mine ? '<button data-r="' + m.id + '" style="' + U().GH + ';padding:7px 10px;margin-left:auto">🚩</button>' : '') + (m.mine || admin ? '<button data-d="' + m.id + '" style="' + U().GH + ';padding:7px 10px;color:#fca5a5;border-color:#7f1d1d">🗑</button>' : '') + '</div><div data-rank="' + m.id + '" style="font-size:13px"></div></div>').join('') || '<p style="opacity:.7">아직 맵이 없어요. 첫 번째 맵을 만들어 보세요!</p>');
    $('mp-x').onclick = () => U().close('mp-box'); $('mp-hot').onclick = () => home('hot'); $('mp-new2').onclick = () => home('new');
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = async () => {
      const box = el.querySelector('[data-rank="' + b.dataset.k + '"]'); if (box.textContent) return (box.textContent = '');
      const r = await C().sb().rpc('map_rank', { p_id: Number(b.dataset.k) });
      box.innerHTML = (r.data || []).map((x, i) => (i + 1) + '위 ' + esc(x.name) + (x.mine ? ' (나)' : '') + ' · ' + (x.best_ms / 1000).toFixed(1) + '초').join('<br>') || '아직 기록이 없어요.';
    });
    el.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => {
      const m = list.find(x => String(x.id) === b.dataset.x); const { data } = await C().sb().rpc('map_get', { p_id: m.id });
      if (!data || !data.remix || !Array.isArray(data.cells)) return U().toast('리믹스할 수 없는 맵이에요.');
      editor(null, Object.assign({}, data, { remix: false, from: String(data.from || m.author_name).slice(0, 16) }));
    });
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => playById(list.find(m => String(m.id) === b.dataset.p), sort));
    el.querySelectorAll('[data-ae]').forEach(b => b.onclick = async () => { const m = list.find(x => String(x.id) === b.dataset.ae); const { data } = await C().sb().rpc('map_get', { p_id: m.id }); if (!data || !Array.isArray(data.cells)) return U().toast('맵을 불러오지 못했어요.'); editor(Object.assign({}, data, { id: m.id, title: m.title })); });
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { const [id, s] = b.dataset.s.split(':'); const r = await C().sb().rpc('map_rate', { p_id: Number(id), p_stars: Number(s) }); U().toast(r.data === 'ok' ? '⭐ 별점을 남겼어요!' : '별점을 줄 수 없어요.'); home(sort); });
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => window.SABLOX_LIVE && SABLOX_LIVE.report({ kind: 'map', ref: b.dataset.r }));
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { if (!(await C().ask('이 맵을 지울까요? 30일 안에는 🛡 안전·관리에서 되살릴 수 있어요.'))) return; await C().sb().rpc('map_delete', { p_id: Number(b.dataset.d) }); home(sort); });
  }
  async function playById(m, sort) {
    const { data } = await C().sb().rpc('map_get', { p_id: m.id }); if (!data) return U().toast('맵을 불러오지 못했어요.');
    play(data, m.title, 'play', async (ms, close) => {
      const r = await C().sb().rpc('map_finish', { p_id: m.id, p_ms: ms });
      const g = r.data || 0;
      let best = 0; try { best = Number(localStorage.getItem('sablox_best_' + m.id)) || 0; if (!best || ms < best) localStorage.setItem('sablox_best_' + m.id, String(ms)); } catch (e) { /* 무시 */ }
      U().toast((best && ms < best ? '🏅 내 최고 기록! ' + (ms / 1000).toFixed(1) + '초 · ' : '') + (g > 0 ? '🎉 클리어! ♦ ' + g + '을 받았어요' : '🎉 클리어!'));
      if (g > 0 && C().setBalance) { try { C().setBalance(); } catch (e) { /* 무시 */ } }
      setTimeout(() => { close(); home(sort); }, 1800);
    });
  }

  /* ---------- 에디터 ---------- */
  const VERS = 'sablox_mapvers', TERRAIN = ['#4d9e3f', '#e0c27a', '#8b93a3', '#bae6fd'], TERRAIN_NAMES = ['🌿 잔디', '🏖 모래', '🪨 돌', '🧊 얼음(미끌)'];
  const BLOCKS = [['say', '💬 말하기'], ['open', '🚪 문 열기'], ['jump', '🦘 높이 점프'], ['speed', '⚡ 빨리 달리기'], ['wait', '⏱ 1초 기다리기'], ['home', '🏠 시작으로']];
  function blank() { return Array.from({ length: N * N }, () => ['0', 0, 0]); }
  function sample() { const c = blank(); for (let x = 0; x < N; x++) c[6 * N + x] = ['b', 1, x % 8]; c[6 * N] = ['S', 1, 0]; c[6 * N + 13] = ['F', 1, 0]; c[6 * N + 4] = ['0', 0, 0]; c[6 * N + 8] = ['l', 0, 0]; c[6 * N + 10] = ['b', 2, 3]; return c; }
  // 맵 템플릿
  function road(c, row, kind, h) { for (let x = 0; x < N; x++) c[row * N + x] = [kind, h || 1, x % 8]; }
  const TEMPLATES = [
    ['🌉 기본 다리', () => ({ cells: sample() })],
    ['🪜 계단 오르기', () => { const c = blank(); for (let x = 0; x < N; x++) c[6 * N + x] = ['b', Math.min(8, 1 + (x >> 1)), x % 8]; c[6 * N] = ['S', 1, 0]; c[6 * N + 13] = ['F', 7, 0]; return { cells: c }; }],
    ['🔥 용암 건너기', () => { const c = blank(); for (let i = 0; i < N * N; i++) c[i] = ['l', 0, 0]; road(c, 6, 'g', 1); [3, 6, 9].forEach(x => { c[6 * N + x] = ['l', 0, 0]; }); c[6 * N] = ['S', 1, 0]; c[6 * N + 7] = ['c', 1, 0]; c[6 * N + 13] = ['F', 1, 0]; return { cells: c, theme: 3 }; }],
    ['🔑 열쇠와 문', () => { const c = blank(); road(c, 6, 'g', 1); for (let y = 2; y < 6; y++) c[y * N + 3] = ['b', 1, 5]; c[2 * N + 3] = ['y', 1, 0]; c[6 * N] = ['S', 1, 0]; c[6 * N + 9] = ['d', 1, 0]; c[6 * N + 13] = ['F', 1, 0]; c[6 * N + 1] = ['p', 1, 0]; return { cells: c, msgs: { [6 * N + 1]: '위쪽 길 끝에 열쇠가 있어!' } }; }]
  ];
  function editor(adm, seed) {
    let st = adm || seed || null;
    if (!st) try { const d = JSON.parse(localStorage.getItem(DRAFT)); st = Array.isArray(d) ? { cells: d } : d; } catch (e) { st = null; }
    let cells, theme, msgs, prog, opt, clip = null, from0 = null;
    const load = d => { cells = d && Array.isArray(d.cells) && d.cells.length === N * N ? d.cells.map(c => c.slice()) : sample(); theme = (d && d.theme) || 0; msgs = Object.assign({}, d && d.msgs); prog = ((d && d.prog) || []).map(p => Object.assign({}, p)); opt = { music: (d && d.music) || 0, sky: (d && d.sky) || 0, rain: (d && d.rain) || 0, remix: !!(d && d.remix), from: (d && d.from) || '' }; };
    load(st);
    if (seed) try { localStorage.setItem(DRAFT, JSON.stringify(Object.assign({ cells, theme, msgs, prog }, opt))); } catch (e) { /* 무시 */ }
    const snap = () => JSON.parse(JSON.stringify(Object.assign({ cells, theme, msgs, prog }, opt)));
    const data = () => Object.assign({ w: N, h: N }, snap());
    let tool = 'b', h = 1, col = 2, tested = !!adm, down = false, undo = [], co = null;
    const el = U().modal('mp-box', '');
    const gh = U().GH, row = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center';
    const btn = (id, label) => '<button id="' + id + '" type="button" style="' + gh + ';padding:8px 12px">' + label + '</button>';
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🛠 맵 만들기</b><button id="me-x" style="' + gh + ';padding:6px 12px">← 목록</button></div>' +
      '<canvas id="me-c" width="420" height="420" style="width:100%;aspect-ratio:1;background:#0d1124;border-radius:12px;touch-action:none"></canvas>' +
      '<div id="me-tools" style="' + row + '"></div>' +
      '<div style="' + row + '"><span style="font-size:13px">테마</span><span id="me-th" style="' + row + '"></span></div>' +
      '<div id="me-opt" style="display:grid;gap:6px"></div>' +
      '<div style="' + row + '"><span style="font-size:13px">높이</span><button id="me-hm" style="' + gh + ';padding:6px 12px">−</button><b id="me-h">1</b><button id="me-hp" style="' + gh + ';padding:6px 12px">＋</button><span id="me-clab" style="font-size:13px;margin-left:6px">색</span><span id="me-cols" style="' + row + '"></span></div>' +
      '<small style="opacity:.75">칸을 누르거나 쓸어서 그려요. 점프로 올라갈 수 있는 높이 차이는 2칸까지! ▶ 시작은 1개, 🏁 도착은 1~3개. 🔑 열쇠를 모두 모으면 🚪 문이 열려요. 🌀 순간이동은 같은 색 2개가 한 쌍이에요. 📑 복사는 쓸어서 고른 뒤 📌 붙여넣기를 눌러요.</small>' +
      '<details><summary style="cursor:pointer;font-weight:800">🧩 동작 블록 (🔘 버튼을 밟으면 순서대로 실행)</summary><div id="me-add" style="' + row + ';margin-top:8px"></div><ol id="me-prog" style="margin:8px 0;padding-left:22px"></ol></details>' +
      '<div style="' + row + '">' + btn('me-undo', '↩ 되돌리기') + btn('me-save', '💾 버전 저장') + btn('me-vers', '🕘 이전 버전') + btn('me-ex', '📋 템플릿') + btn('me-co', '👥 함께 만들기') + btn('me-cl', '🗑 비우기') + '</div>' +
      '<div id="me-pick" style="' + row + '"></div>' +
      '<div style="' + row + '"><button id="me-test" style="' + U().BTN + ';background:#0ea5e9">🧪 테스트 플레이</button></div>' +
      '<input id="me-t" maxlength="24" placeholder="맵 이름 (24자)"' + (adm ? ' value="' + esc(adm.title) + '"' : '') + ' style="' + U().IN + '"><p id="me-m" class="msg"></p><button id="me-pub" style="' + U().BTN + ';opacity:.5">🚀 올리기 (먼저 테스트 클리어!)</button>';
    const cv = $('me-c'), g = cv.getContext('2d'), S = cv.width / N;
    const COLORS = { t: '#818cf8', v: '#94a3b8', w: '#38bdf8', m: '#e2e8f0', n: '#e2e8f0', u: '#e2e8f0', k: '#cbd5e1', r: '#ef4444', l: '#ff5a1f', S: '#22d3ee', F: '#fbbf24', s: '#4ade80', c: '#f472b6', d: '#92400e', y: '#fde047', p: '#c4b5fd', a: '#fb7185' };
    const ICON = { w: '💧', l: '🔥', d: '🚪', y: '🔑', p: '🧑', a: '🔘' };
    const draw = () => {
      g.clearRect(0, 0, cv.width, cv.height);
      cells.forEach((c, i) => {
        const x = (i % N) * S, y = ((i / N) | 0) * S, t = c[0]; g.fillStyle = '#161b36'; g.fillRect(x + 1, y + 1, S - 2, S - 2); if (t === '0') return;
        g.fillStyle = t === 'g' ? TERRAIN[c[2] % 4] : t === 't' || t === 'v' ? PAL[c[2] % 8] : COLORS[t] || PAL[c[2] % 8];
        g.fillRect(x + 2, y + 2, S - 4, S - 4); g.fillStyle = '#000b'; g.font = 'bold ' + S * 0.42 + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(t === 't' ? '🌀' + c[1] : t === 'v' ? '🫥' + c[1] : ICON[t] || (t === 'b' || t === 'g' ? c[1] : GLYPH[t] ? GLYPH[t] + c[1] : t + c[1]), x + S / 2, y + S / 2 + 1);
      });
    };
    const refresh = () => {
      tested = !!adm; const p = $('me-pub'); if (!p) return; p.style.opacity = adm ? 1 : .5; p.textContent = adm ? '💾 관리자 저장' : '🚀 올리기 (먼저 테스트 클리어!)';
      if (!adm) try { localStorage.setItem(DRAFT, JSON.stringify(snap())); } catch (e) { /* 무시 */ }
      draw();
    };
    const send = (event, payload) => { if (co) try { co.ch.send({ type: 'broadcast', event, payload }); } catch (e) { /* 무시 */ } };
    const sendMeta = () => send('meta', Object.assign({ theme, msgs, prog }, opt));
    const push = () => { undo.push(snap()); if (undo.length > 40) undo.shift(); };
    const replaceAll = d => { push(); load(d); refresh(); paint(); paintProg(); send('full', snap()); };
    const setCell = (i, v, msg) => { cells[i] = v; if (msg) msgs[i] = msg; else delete msgs[i]; refresh(); send('cell', { i, v, msg: msg || '' }); };
    const cellXY = e => { const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); return x < 0 || y < 0 || x >= N || y >= N ? null : { x, y }; };
    const copyRect = (a, b) => {
      const x0 = Math.min(a.x, b.x), y0 = Math.min(a.y, b.y), w = Math.abs(a.x - b.x) + 1, ht = Math.abs(a.y - b.y) + 1; clip = [];
      for (let y = 0; y < ht; y++) for (let x = 0; x < w; x++) { const i = (y0 + y) * N + x0 + x; clip.push({ x, y, v: cells[i].slice(), msg: msgs[i] || '' }); }
      tool = 'paste'; paint(); U().toast('📑 ' + w + '×' + ht + ' 칸을 복사했어요. 붙일 곳을 눌러요');
    };
    const pasteAt = p => {
      if (!clip) return U().toast('먼저 📑 복사로 칸을 골라 주세요.');
      clip.forEach(c => { const x = p.x + c.x, y = p.y + c.y; if (x >= N || y >= N || c.v[0] === 'S') return; const i = y * N + x; setCell(i, c.v.slice(), Object.keys(msgs).length < 12 || msgs[i] ? c.msg : ''); });
    };
    const put = e => {
      const at = cellXY(e); if (!at) return;
      const i = at.y * N + at.x, v = tool === '0' ? ['0', 0, 0] : tool === 'l' || tool === 'w' ? [tool, 0, 0] : [tool, h, tool === 'g' ? col % 4 : col];
      if (tool === 'paste') { down = false; return pasteAt(at); }
      if (tool === 't' && cells.filter((c, k) => k !== i && c[0] === 't' && c[2] === col).length >= 2) return U().toast('이 색 순간이동은 이미 한 쌍이에요. 다른 색을 골라요.');
      if (tool === 'p') {
        down = false; const t = prompt('이 친구가 할 말 (60자)', msgs[i] || '안녕!'); if (t == null) return;
        if (Object.keys(msgs).length >= 12 && !msgs[i]) return U().toast('말하는 친구는 12명까지예요.');
        return setCell(i, v, t.trim().slice(0, 60) || '안녕!');
      }
      if (tool === 'S') cells.forEach((c, k) => { if (c[0] === 'S' && k !== i) setCell(k, ['0', 0, 0]); });
      if (cells[i][0] === v[0] && cells[i][1] === v[1] && cells[i][2] === v[2]) return; setCell(i, v);
    };
    cv.onpointerdown = e => { if (tool === 'copy') { from0 = cellXY(e); cv.setPointerCapture(e.pointerId); return; } push(); down = true; cv.setPointerCapture(e.pointerId); put(e); };
    cv.onpointermove = e => { if (down && tool !== 'S') put(e); };
    cv.onpointerup = e => { down = false; if (tool === 'copy' && from0) { copyRect(from0, cellXY(e) || from0); from0 = null; } };
    cv.onpointercancel = () => { down = false; from0 = null; };
    const chip = (on, attr, label) => '<button type="button" ' + attr + ' style="' + (on ? U().BTN : gh) + ';padding:7px 10px;font-size:13px">' + label + '</button>';
    const paint = () => {
      const tools = $('me-tools'); tools.innerHTML = TOOLS.map(t => chip(tool === t[0], 'data-t="' + t[0] + '"', t[1])).join('');
      tools.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tool = b.dataset.t; paint(); });
      const terr = tool === 'g'; $('me-clab').textContent = terr ? '지형' : '색';
      $('me-cols').innerHTML = terr ? TERRAIN_NAMES.map((n, i) => chip(col % 4 === i, 'data-c="' + i + '"', n)).join('') : PAL.map((c, i) => '<button data-c="' + i + '" style="width:26px;height:26px;border-radius:50%;background:' + c + ';border:3px solid ' + (i === col ? '#fff' : 'transparent') + '"></button>').join('');
      $('me-cols').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { col = Number(b.dataset.c); paint(); });
      $('me-h').textContent = h;
      const line = (label, key, names) => '<div style="' + row + '"><span style="font-size:13px">' + label + '</span>' + names.map((n, i) => chip(opt[key] === i, 'data-o="' + key + ':' + i + '"', n)).join('') + '</div>';
      $('me-opt').innerHTML = line('배경음', 'music', MUSIC) + line('하늘', 'sky', SKY) + line('날씨', 'rain', WEATHER) +
        '<label style="display:flex;gap:8px;align-items:center;font-size:14px"><input type="checkbox" id="me-rx"' + (opt.remix ? ' checked' : '') + ' style="width:auto">다른 친구가 리믹스해도 돼요</label>' + (opt.from ? '<small>원작: ' + esc(opt.from) + '</small>' : '');
      const keep = () => { if (!adm) try { localStorage.setItem(DRAFT, JSON.stringify(snap())); } catch (x) { /* 무시 */ } sendMeta(); };
      $('me-opt').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.o.split(':'); push(); opt[k] = Number(v); refresh(); paint(); sendMeta(); });
      $('me-rx').onchange = e => { push(); opt.remix = e.target.checked; keep(); };
      const th = $('me-th'); th.innerHTML = THEMES.map((n, i) => chip(theme === i, 'data-th="' + i + '"', n)).join('');
      th.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { push(); theme = Number(b.dataset.th); refresh(); paint(); sendMeta(); });
    };
    const paintProg = () => {
      $('me-add').innerHTML = BLOCKS.map(b => chip(false, 'data-b="' + b[0] + '"', '＋ ' + b[1])).join('');
      $('me-add').querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
        if (prog.length >= 8) return U().toast('블록은 8개까지예요.');
        const item = { c: b.dataset.b };
        if (item.c === 'say') { const t = prompt('할 말 (40자)', '힘내!'); if (t == null) return; item.v = t.trim().slice(0, 40) || '힘내!'; }
        push(); prog.push(item); refresh(); paintProg(); sendMeta();
      });
      $('me-prog').innerHTML = prog.map((p, i) => '<li style="margin:4px 0">' + esc((BLOCKS.find(b => b[0] === p.c) || [0, p.c])[1]) + (p.v ? ': ' + esc(p.v) : '') + ' <button type="button" data-rm="' + i + '" style="' + gh + ';padding:2px 8px;font-size:12px">빼기</button></li>').join('');
      $('me-prog').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { push(); prog.splice(Number(b.dataset.rm), 1); refresh(); paintProg(); sendMeta(); });
    };
    const pick = (items, fn) => { const box = $('me-pick'); box.innerHTML = items.map((n, i) => chip(false, 'data-i="' + i + '"', esc(n))).join('') || '<small>저장한 버전이 없어요.</small>'; box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { box.innerHTML = ''; fn(Number(b.dataset.i)); }); };
    const versions = () => { try { return JSON.parse(localStorage.getItem(VERS)) || []; } catch (e) { return []; } };
    $('me-undo').onclick = () => { let d = undo.pop(); while (d && JSON.stringify(d) === JSON.stringify(snap())) d = undo.pop(); if (!d) return U().toast('되돌릴 것이 없어요.'); load(d); refresh(); paint(); paintProg(); send('full', snap()); };
    $('me-save').onclick = () => { const v = versions(); v.unshift({ at: Date.now(), d: snap() }); try { localStorage.setItem(VERS, JSON.stringify(v.slice(0, 8))); U().toast('💾 이 모습을 저장했어요 (8개까지)'); } catch (e) { U().toast('저장하지 못했어요.'); } };
    $('me-vers').onclick = () => { const v = versions(); pick(v.map(x => new Date(x.at).toLocaleString('ko-KR')), i => replaceAll(v[i].d)); };
    $('me-ex').onclick = () => pick(TEMPLATES.map(t => t[0]), i => replaceAll(TEMPLATES[i][1]()));
    $('me-cl').onclick = async () => { if (await C().ask('모두 지울까요?')) replaceAll(Object.assign({}, opt, { cells: blank(), theme })); };
    $('me-hm').onclick = () => { h = Math.max(1, h - 1); paint(); }; $('me-hp').onclick = () => { h = Math.min(8, h + 1); paint(); };

    // 친구와 함께 만들기: 같은 번호를 넣은 친구끼리 화면이 함께 바뀌어요
    const okCell = v => Array.isArray(v) && v.length === 3 && (v[0] === '0' || TOOLS.some(t => t[0].length === 1 && t[0] === v[0])) && v[1] >= 0 && v[1] <= 8 && v[2] >= 0 && v[2] <= 7;
    const clean = d => ({ music: [0, 1, 2, 3].includes(d.music) ? d.music : 0, sky: [0, 1, 2].includes(d.sky) ? d.sky : 0, rain: d.rain === 1 ? 1 : 0, remix: d.remix === true, from: String(d.from || '').slice(0, 16), cells: Array.isArray(d.cells) && d.cells.length === N * N && d.cells.every(okCell) ? d.cells : cells, theme: [0, 1, 2, 3].includes(d.theme) ? d.theme : theme, msgs: Object.fromEntries(Object.entries(d.msgs || {}).slice(0, 12).map(([k, v]) => [k, String(v).slice(0, 60)])), prog: (Array.isArray(d.prog) ? d.prog : []).slice(0, 8).filter(p => p && BLOCKS.some(b => b[0] === p.c)).map(p => (p.v ? { c: p.c, v: String(p.v).slice(0, 40) } : { c: p.c })) });
    const leave = () => { if (!co) return; clearInterval(co.watch); try { C().sb().removeChannel(co.ch); } catch (e) { /* 무시 */ } co = null; };
    $('me-co').onclick = () => {
      if (co) { leave(); $('me-co').textContent = '👥 함께 만들기'; return U().toast('혼자 만들기로 바꿨어요.'); }
      const typed = prompt('친구와 같은 방 번호를 넣어요. 비워 두면 새 방을 만들어요.', ''); if (typed == null) return;
      const code = typed.replace(/\D/g, '').slice(0, 6) || String(Math.floor(100000 + Math.random() * 900000));
      const ch = C().sb().channel('mapco:' + code, { config: { broadcast: { self: false } } });
      let waiting = !!typed.trim();
      const apply = d => { push(); load(d); refresh(); paint(); paintProg(); };
      ch.on('broadcast', { event: 'hello' }, () => { if (!waiting) send('full', snap()); });
      ch.on('broadcast', { event: 'full' }, ({ payload }) => { if (payload) { waiting = false; apply(clean(payload)); } });
      ch.on('broadcast', { event: 'meta' }, ({ payload }) => { if (payload) apply(clean(Object.assign({}, payload, { cells }))); });
      ch.on('broadcast', { event: 'cell' }, ({ payload }) => {
        if (!payload || !(payload.i >= 0 && payload.i < N * N) || !okCell(payload.v)) return;
        cells[payload.i] = payload.v; if (payload.msg) msgs[payload.i] = String(payload.msg).slice(0, 60); else delete msgs[payload.i]; refresh();
      });
      co = { ch, code, watch: setInterval(() => { if (!document.contains(cv)) leave(); }, 1000) };
      ch.subscribe(s => { if (s === 'SUBSCRIBED') send('hello', {}); });
      $('me-co').textContent = '👥 방 ' + code + ' (나가기)';
    };
    $('me-x').onclick = () => { leave(); home(); };
    const need = () => { const s = cells.filter(c => c[0] === 'S').length, f = cells.filter(c => c[0] === 'F').length; return s !== 1 ? '▶ 시작을 1개 놓아 주세요.' : f < 1 || f > 3 ? '🏁 도착을 1~3개 놓아 주세요.' : [0, 1, 2, 3, 4, 5, 6, 7].some(k => cells.filter(c => c[0] === 't' && c[2] === k).length === 1) ? '🌀 순간이동은 같은 색 2개가 있어야 해요.' : ''; };
    $('me-test').onclick = () => { const n = need(); if (n) return ($('me-m').textContent = n); $('me-m').textContent = ''; play(data(), $('me-t').value.trim() || '테스트', 'test', (ms, close) => { tested = true; const p = $('me-pub'); p.style.opacity = 1; p.textContent = '🚀 올리기'; U().toast('🧪 테스트 클리어! 이제 올릴 수 있어요'); setTimeout(close, 1200); }); };
    $('me-pub').onclick = async () => {
      const m = $('me-m'), t = $('me-t').value.trim();
      if (adm) { if (!t) return (m.textContent = '맵 이름을 적어 주세요.'); const r0 = await C().sb().rpc('map_admin_edit', { p_id: adm.id, p_title: t, p_data: data() }); if (r0.error) return (m.textContent = '저장하지 못했어요: ' + r0.error.message); leave(); U().toast('✏️ 맵을 고쳤어요'); return home('new'); }
      if (!tested) return (m.textContent = '먼저 🧪 테스트 플레이로 직접 클리어해 주세요.'); if (!t) return (m.textContent = '맵 이름을 적어 주세요.');
      const r = await C().sb().rpc('map_publish', { p_title: t, p_data: data() });
      if (r.error) return (m.textContent = /bad title|bad words/.test(r.error.message) ? '이름이나 말에 쓸 수 없는 말이 있어요.' : /daily/.test(r.error.message) ? '하루에 5개까지 올릴 수 있어요.' : /too many/.test(r.error.message) ? '맵은 30개까지 만들 수 있어요.' : '올리지 못했어요.');
      try { localStorage.removeItem(DRAFT); } catch (e) { /* 무시 */ } leave(); const sf = await C().sb().rpc('safety_state'); U().toast(sf.data && sf.data.map_review && !C().isAdmin() ? '🗺 올렸어요! 선생님이 승인하면 친구들에게 보여요' : '🗺 맵을 올렸어요!'); home('new');
    };
    if (adm) { const pb = $('me-pub'); pb.textContent = '💾 관리자 저장'; pb.style.opacity = 1; }
    paint(); paintProg(); draw();
  }

  /* 맵 만들기는 플록스랜드 스튜디오의 '게임 만들기'로 옮겼어요 */
  function moved() {
    U().modal('mp-moved', '<b>📦 맵 만들기 기능은 플록스랜드 스튜디오로 이전되었어요</b><p style="margin:0">이제 3D 에디터에서 <b>게임 만들기</b>를 해요.</p><button type="button" id="mv-go" style="' + U().BTN + '">🧱 스튜디오에서 게임 만들기</button><button type="button" id="mv-old" style="' + U().GH + '">예전에 올린 점프맵 하기</button><button type="button" id="mv-x" style="' + U().GH + '">닫기</button>');
    $('mv-x').onclick = () => U().close('mp-moved');
    $('mv-go').onclick = () => { U().close('mp-moved'); window.SBX_GO('studio'); };
    $('mv-old').onclick = () => { U().close('mp-moved'); home(); };
  }

  function mount() {
    const bar = $('season-bar'); if (!bar || $('sb-map')) return;
    const b = document.createElement('button'); b.id = 'sb-map'; b.textContent = '🗺 맵 만들기'; b.style.cssText = U().BTN + ';padding:12px 16px;background:#0d9488'; b.onclick = () => moved(); bar.appendChild(b);
  }
  let n = 0; const iv = setInterval(() => { if (window.SBX_UI && $('season-bar')) { mount(); clearInterval(iv); } else if (++n > 240) clearInterval(iv); }, 500);
  window.SABLOX_MAPS = { moved, editor, home };
})();
