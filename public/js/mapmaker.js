/* 나만의 점프맵: 만들기(격자 에디터) · 테스트 클리어 후 올리기 · 플레이 · 별점 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI;
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const N = 14, PAL = ['#94a3b8', '#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7'], DRAFT = 'sablox_mapdraft';
  const TOOLS = [['b', '🧱 블록'], ['l', '🔥 용암'], ['s', '🟢 스프링'], ['c', '🚩 체크포인트'], ['m', '↔ 좌우 발판'], ['n', '↕ 앞뒤 발판'], ['u', '⇳ 오르내림 발판'], ['k', '🔺 가시'], ['r', '💥 회전 막대'], ['S', '▶ 시작'], ['F', '🏁 도착'], ['0', '🧽 지우개']];
  const THEMES = ['☀️ 기본', '❄️ 눈', '🌴 정글', '🌌 우주'], GLYPH = { m: '↔', n: '↕', u: '⇳', k: '▲', r: '✱' };

  /* ---------- 플레이어 오버레이 ---------- */
  function play(map, title, mode, cb) {
    const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:10001;background:#000';
    const f = document.createElement('iframe'); f.src = '/games/mapplay.html?v=4'; f.style.cssText = 'width:100%;height:100%;border:0'; f.allow = 'fullscreen'; ov.appendChild(f); document.body.appendChild(ov);
    const close = () => { window.removeEventListener('message', on); ov.remove(); };
    const on = e => {
      if (e.source !== f.contentWindow) return; const d = e.data || {};
      if (d.type === 'sablox-map-ready') { f.contentWindow.postMessage({ type: 'sablox-init', game: 'mapplay', user: { isAdmin: !!C().isAdmin() } }, '*'); f.contentWindow.postMessage({ type: 'sablox-map-load', map, title, mode, avatar: C().avatar && C().avatar() }, '*'); }
      else if (d.type === 'sablox-map-done') { cb && cb(d.ms, close); }
      else if (d.type === 'sablox-map-exit') close();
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
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🗺 나만의 점프맵</b><button id="mp-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div>' +
      '<button id="mp-new" style="' + U().BTN + ';background:#4338ca;color:#fff;font-weight:900">➕ 새 맵 만들기</button>' +
      '<div style="display:flex;gap:6px"><button id="mp-hot" style="' + (sort === 'hot' ? U().BTN : U().GH) + ';padding:7px 14px">🔥 인기</button><button id="mp-new2" style="' + (sort === 'new' ? U().BTN : U().GH) + ';padding:7px 14px">🆕 최신</button></div>' +
      (list.map(m => '<div style="background:#12162c;border-radius:14px;padding:10px;display:grid;gap:6px"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(m.title) + '</b><span style="font-size:12px;opacity:.8;white-space:nowrap">' + (m.star_n ? '⭐ ' + m.avg : '⭐ -') + '</span></div><div style="font-size:12px;opacity:.75">만든이 ' + esc(m.author_name) + (m.mine ? ' (나)' : '') + ' · 플레이 ' + m.plays + ' · 클리어 ' + m.clears + (m.cleared ? ' · ✅' : '') + '</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button data-p="' + m.id + '" style="' + U().BTN + ';padding:7px 14px">▶ 플레이</button>' + (C().isAdmin() ? '<button data-ae="' + m.id + '" style="' + U().GH + ';padding:7px 14px">✏️ 관리자 편집</button>' : '') + (m.cleared && !m.mine ? '<div style="display:inline-flex;gap:3px;background:#0003;border-radius:10px;padding:3px">' + [1, 2, 3, 4, 5].map(s => '<button data-s="' + m.id + ':' + s + '" style="' + (m.my_stars === s ? U().BTN : U().GH) + ';padding:7px 9px">' + s + '⭐</button>').join('') + '</div>' : '') + (!m.mine ? '<button data-r="' + m.id + '" style="' + U().GH + ';padding:7px 10px;margin-left:auto">🚩</button>' : '') + (m.mine || admin ? '<button data-d="' + m.id + '" style="' + U().GH + ';padding:7px 10px;color:#fca5a5;border-color:#7f1d1d">🗑</button>' : '') + '</div></div>').join('') || '<p style="opacity:.7">아직 맵이 없어요. 첫 번째 맵을 만들어 보세요!</p>');
    $('mp-x').onclick = () => U().close('mp-box'); $('mp-new').onclick = () => editor(); $('mp-hot').onclick = () => home('hot'); $('mp-new2').onclick = () => home('new');
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => playById(list.find(m => String(m.id) === b.dataset.p), sort));
    el.querySelectorAll('[data-ae]').forEach(b => b.onclick = async () => { const m = list.find(x => String(x.id) === b.dataset.ae); const { data } = await C().sb().rpc('map_get', { p_id: m.id }); if (!data || !Array.isArray(data.cells)) return U().toast('맵을 불러오지 못했어요.'); editor({ id: m.id, title: m.title, cells: data.cells, theme: data.theme || 0 }); });
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { const [id, s] = b.dataset.s.split(':'); const r = await C().sb().rpc('map_rate', { p_id: Number(id), p_stars: Number(s) }); U().toast(r.data === 'ok' ? '⭐ 별점을 남겼어요!' : '별점을 줄 수 없어요.'); home(sort); });
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => window.SABLOX_LIVE && SABLOX_LIVE.report({ kind: 'map', ref: b.dataset.r }));
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { if (!(await C().ask('이 맵을 지울까요?'))) return; await C().sb().rpc('map_delete', { p_id: Number(b.dataset.d) }); home(sort); });
  }
  async function playById(m, sort) {
    const { data } = await C().sb().rpc('map_get', { p_id: m.id }); if (!data) return U().toast('맵을 불러오지 못했어요.');
    play(data, m.title, 'play', async (ms, close) => {
      const r = await C().sb().rpc('map_finish', { p_id: m.id, p_ms: ms });
      const g = r.data || 0; U().toast(g > 0 ? '🎉 클리어! R$ ' + g + '을 받았어요' : '🎉 클리어!');
      if (g > 0 && C().setBalance) { try { C().setBalance(); } catch (e) { /* 무시 */ } }
      setTimeout(() => { close(); home(sort); }, 1800);
    });
  }

  /* ---------- 에디터 ---------- */
  function blank() { return Array.from({ length: N * N }, () => ['0', 0, 0]); }
  function sample() { const c = blank(); for (let x = 0; x < N; x++) c[6 * N + x] = ['b', 1, x % 8]; c[6 * N] = ['S', 1, 0]; c[6 * N + 13] = ['F', 1, 0]; c[6 * N + 4] = ['0', 0, 0]; c[6 * N + 8] = ['l', 0, 0]; c[6 * N + 10] = ['b', 2, 3]; return c; }
  function editor(adm) {
    let cells, theme = 0; if (adm) { cells = adm.cells; theme = adm.theme || 0; } else try { const d = JSON.parse(localStorage.getItem(DRAFT)); cells = Array.isArray(d) ? d : d && d.cells; theme = (d && d.theme) || 0; if (!Array.isArray(cells) || cells.length !== N * N) cells = null; } catch (e) { cells = null; } if (!cells) cells = sample();
    let tool = 'b', h = 1, col = 2, tested = !!adm, down = false;
    const el = U().modal('mp-box', '');
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🛠 맵 만들기</b><button id="me-x" style="' + U().GH + ';padding:6px 12px">← 목록</button></div>' +
      '<canvas id="me-c" width="420" height="420" style="width:100%;aspect-ratio:1;background:#0d1124;border-radius:12px;touch-action:none"></canvas>' +
      '<div id="me-tools" style="display:flex;gap:6px;flex-wrap:wrap"></div>' +
      '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span style="font-size:13px">테마</span><span id="me-th" style="display:flex;gap:6px;flex-wrap:wrap"></span></div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="font-size:13px">높이</span><button id="me-hm" style="' + U().GH + ';padding:6px 12px">−</button><b id="me-h">1</b><button id="me-hp" style="' + U().GH + ';padding:6px 12px">＋</button><span style="font-size:13px;margin-left:6px">색</span><span id="me-cols" style="display:flex;gap:4px"></span></div>' +
      '<small style="opacity:.75">칸을 누르거나 쓸어서 그려요. 점프로 올라갈 수 있는 높이 차이는 2칸까지! ▶ 시작은 1개, 🏁 도착은 1~3개. 움직이는 발판·회전 막대는 합쳐서 24개까지예요.</small>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button id="me-ex" style="' + U().GH + ';padding:8px 12px">📋 예제</button><button id="me-cl" style="' + U().GH + ';padding:8px 12px">🗑 비우기</button><button id="me-test" style="' + U().BTN + ';background:#0ea5e9">🧪 테스트 플레이</button></div>' +
      '<input id="me-t" maxlength="24" placeholder="맵 이름 (24자)"' + (adm ? ' value="' + esc(adm.title) + '"' : '') + ' style="' + U().IN + '"><p id="me-m" class="msg"></p><button id="me-pub" style="' + U().BTN + ';opacity:.5">🚀 올리기 (먼저 테스트 클리어!)</button>';
    const cv = $('me-c'), g = cv.getContext('2d'), S = cv.width / N;
    const draw = () => {
      g.clearRect(0, 0, cv.width, cv.height);
      cells.forEach((c, i) => {
        const x = (i % N) * S, y = ((i / N) | 0) * S, t = c[0]; g.fillStyle = '#161b36'; g.fillRect(x + 1, y + 1, S - 2, S - 2); if (t === '0') return;
        g.fillStyle = t === 'm' || t === 'n' || t === 'u' ? '#e2e8f0' : t === 'k' ? '#cbd5e1' : t === 'r' ? '#ef4444' : t === 'l' ? '#ff5a1f' : t === 'S' ? '#22d3ee' : t === 'F' ? '#fbbf24' : t === 's' ? '#4ade80' : t === 'c' ? '#f472b6' : PAL[c[2] % 8];
        g.fillRect(x + 2, y + 2, S - 4, S - 4); g.fillStyle = '#000b'; g.font = 'bold ' + S * 0.42 + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(t === 'l' ? '🔥' : t === 'b' ? c[1] : GLYPH[t] ? GLYPH[t] + c[1] : t + c[1], x + S / 2, y + S / 2 + 1);
      });
    };
    const markDirty = () => { tested = !!adm; const p = $('me-pub'); p.style.opacity = adm ? 1 : .5; p.textContent = adm ? '💾 관리자 저장' : '🚀 올리기 (먼저 테스트 클리어!)'; if (!adm) try { localStorage.setItem(DRAFT, JSON.stringify({ cells, theme })); } catch (e) { /* 무시 */ } draw(); };
    const put = e => {
      const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); if (x < 0 || y < 0 || x >= N || y >= N) return;
      const i = y * N + x; let v = tool === '0' ? ['0', 0, 0] : tool === 'l' ? ['l', 0, 0] : [tool, h, col];
      if (tool === 'S') cells.forEach((c, k) => { if (c[0] === 'S') cells[k] = ['0', 0, 0]; });
      if (cells[i][0] === v[0] && cells[i][1] === v[1] && cells[i][2] === v[2]) return; cells[i] = v; markDirty();
    };
    cv.onpointerdown = e => { down = true; cv.setPointerCapture(e.pointerId); put(e); }; cv.onpointermove = e => { if (down && tool !== 'S') put(e); }; cv.onpointerup = cv.onpointercancel = () => { down = false; };
    const tools = $('me-tools'), paint = () => { tools.innerHTML = TOOLS.map(t => '<button data-t="' + t[0] + '" style="' + (tool === t[0] ? U().BTN : U().GH) + ';padding:7px 10px;font-size:13px">' + t[1] + '</button>').join(''); tools.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tool = b.dataset.t; paint(); }); $('me-cols').innerHTML = PAL.map((c, i) => '<button data-c="' + i + '" style="width:26px;height:26px;border-radius:50%;background:' + c + ';border:3px solid ' + (i === col ? '#fff' : 'transparent') + '"></button>').join(''); $('me-cols').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { col = Number(b.dataset.c); paint(); }); $('me-h').textContent = h; const th = $('me-th'); th.innerHTML = THEMES.map((n, i) => '<button data-th="' + i + '" style="' + (theme === i ? U().BTN : U().GH) + ';padding:6px 10px;font-size:13px">' + n + '</button>').join(''); th.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { theme = Number(b.dataset.th); markDirty(); paint(); }); };
    $('me-hm').onclick = () => { h = Math.max(1, h - 1); paint(); }; $('me-hp').onclick = () => { h = Math.min(8, h + 1); paint(); };
    $('me-x').onclick = () => home(); $('me-ex').onclick = () => { cells = sample(); markDirty(); }; $('me-cl').onclick = async () => { if (await C().ask('모두 지울까요?')) { cells = blank(); markDirty(); } };
    const need = () => { const s = cells.filter(c => c[0] === 'S').length, f = cells.filter(c => c[0] === 'F').length; return s !== 1 ? '▶ 시작을 1개 놓아 주세요.' : f < 1 || f > 3 ? '🏁 도착을 1~3개 놓아 주세요.' : ''; };
    $('me-test').onclick = () => { const n = need(); if (n) return ($('me-m').textContent = n); $('me-m').textContent = ''; play({ w: N, h: N, theme, cells }, $('me-t').value.trim() || '테스트', 'test', (ms, close) => { tested = true; const p = $('me-pub'); p.style.opacity = 1; p.textContent = '🚀 올리기'; U().toast('🧪 테스트 클리어! 이제 올릴 수 있어요'); setTimeout(close, 1200); }); };
    $('me-pub').onclick = async () => {
      const m = $('me-m'), t = $('me-t').value.trim();
      if (adm) { if (!t) return (m.textContent = '맵 이름을 적어 주세요.'); const r0 = await C().sb().rpc('map_admin_edit', { p_id: adm.id, p_title: t, p_data: { w: N, h: N, theme, cells } }); if (r0.error) return (m.textContent = '저장하지 못했어요: ' + r0.error.message); U().toast('✏️ 맵을 고쳤어요'); return home('new'); }
      if (!tested) return (m.textContent = '먼저 🧪 테스트 플레이로 직접 클리어해 주세요.'); if (!t) return (m.textContent = '맵 이름을 적어 주세요.');
      const r = await C().sb().rpc('map_publish', { p_title: t, p_data: { w: N, h: N, theme, cells } });
      if (r.error) return (m.textContent = /bad title/.test(r.error.message) ? '이름에 쓸 수 없는 말이 있어요.' : /daily/.test(r.error.message) ? '하루에 5개까지 올릴 수 있어요.' : /too many/.test(r.error.message) ? '맵은 30개까지 만들 수 있어요.' : '올리지 못했어요.');
      try { localStorage.removeItem(DRAFT); } catch (e) { /* 무시 */ } U().toast('🗺 맵을 올렸어요!'); home('new');
    };
    if (adm) { const pb = $('me-pub'); pb.textContent = '💾 관리자 저장'; pb.style.opacity = 1; }
    paint(); draw();
  }

  function mount() {
    const bar = $('season-bar'); if (!bar || $('sb-map')) return;
    const b = document.createElement('button'); b.id = 'sb-map'; b.textContent = '🗺 맵 만들기'; b.style.cssText = U().BTN + ';padding:12px 16px;background:#0d9488'; b.onclick = () => home(); bar.appendChild(b);
  }
  let n = 0; const iv = setInterval(() => { if (window.SBX_UI && $('season-bar')) { mount(); clearInterval(iv); } else if (++n > 240) clearInterval(iv); }, 500);
  window.SABLOX_MAPS = { home };
})();
