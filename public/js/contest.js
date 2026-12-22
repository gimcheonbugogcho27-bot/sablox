/* 그림 대회: 열기(관리자) · 그리기 · 제출 · 투표 · 우승작 전시 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI;
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const BK = 'contest-art', W = 600, H = 450;
  const COLORS = ['#111827', '#ffffff', '#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#92400e', '#9ca3af'];
  const fmt = s => new Date(s).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });

  async function urls(paths) {
    const m = {}; if (!paths.length) return m;
    const { data } = await C().sb().storage.from(BK).createSignedUrls(paths, 3600);
    (data || []).forEach(d => { if (d.signedUrl) m[d.path] = d.signedUrl; }); return m;
  }

  async function home() {
    const el = U().modal('ct-box', '<b>🎨 그림 대회</b><p>불러오는 중...</p>');
    const [l, h] = await Promise.all([C().sb().rpc('contest_list'), C().sb().rpc('contest_hall')]);
    if (l.error) { el.innerHTML = '<b>🎨 그림 대회</b><p>불러오지 못했어요.</p><button id="ct-x" style="' + U().GH + '">닫기</button>'; $('ct-x').onclick = () => U().close('ct-box'); return; }
    const hall = h.data || [], um = await urls(hall.map(x => x.path));
    const admin = C().isAdmin();
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🎨 그림 대회</b><button id="ct-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div>' +
      (admin ? '<button id="ct-new" style="' + U().BTN + '">➕ 새 대회 열기 (관리자)</button>' : '') +
      ((l.data || []).map(c => '<button data-c="' + c.id + '" style="' + U().GH + ';text-align:left;display:grid;gap:2px;padding:12px"><b>' + (c.active ? '🟢 ' : '⚪ ') + esc(c.title) + '</b><span style="font-size:13px;opacity:.85">주제: <b>' + esc(c.theme) + '</b></span><span style="font-size:12px;opacity:.7">' + (c.active ? '~' + fmt(c.ends_at) + ' 마감' : '마감됨') + ' · 작품 ' + c.entries + '개' + (c.joined ? ' · ✅ 참가함' : '') + '</span></button>').join('') || '<p style="opacity:.7">아직 열린 대회가 없어요.</p>') +
      (hall.length ? '<b style="margin-top:6px">🏆 우승작 전시관</b><div style="display:flex;gap:8px;overflow-x:auto">' + hall.map(x => '<div style="flex:0 0 150px;background:#12162c;border-radius:12px;overflow:hidden"><img alt="우승작" src="' + (um[x.path] || '') + '" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block"><div style="padding:6px 8px;font-size:12px"><b>' + esc(x.name) + '</b><br>' + esc(x.theme) + ' · 👍' + x.votes + '</div></div>').join('') + '</div>' : '');
    $('ct-x').onclick = () => U().close('ct-box');
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => view(l.data.find(c => String(c.id) === b.dataset.c)));
    if (admin) $('ct-new').onclick = create;
  }

  function create() {
    const el = U().modal('ct-new-box', '<b>➕ 새 그림 대회</b><input id="cn-t" maxlength="40" placeholder="대회 이름 (예: 겨울 그림 대회)" style="' + U().IN + '"><input id="cn-h" maxlength="40" placeholder="주제 (예: 겨울 풍경)" style="' + U().IN + '"><label style="font-size:13px">기간(일) <input id="cn-d" type="number" min="1" max="30" value="3" style="' + U().IN + ';width:90px"></label><p id="cn-m" class="msg"></p><div style="display:flex;gap:8px"><button id="cn-go" style="' + U().BTN + '">열기</button><button id="cn-x" style="' + U().GH + '">취소</button></div>');
    $('cn-x').onclick = () => { U().close('ct-new-box'); };
    $('cn-go').onclick = async () => {
      const t = $('cn-t').value.trim(), h = $('cn-h').value.trim(); if (!t || !h) return ($('cn-m').textContent = '이름과 주제를 적어 주세요.');
      const r = await C().sb().rpc('contest_create', { p_title: t, p_theme: h, p_days: Number($('cn-d').value) || 3 });
      if (r.error) return ($('cn-m').textContent = '실패: ' + r.error.message);
      U().close('ct-new-box'); U().toast('🎨 대회를 열었어요!'); home();
    };
  }

  async function view(c) {
    const el = U().modal('ct-box', '<b>' + esc(c.title) + '</b><p>불러오는 중...</p>');
    const { data } = await C().sb().rpc('contest_entries', { p_id: c.id }), list = data || [], um = await urls(list.map(e => e.path));
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><button id="cv-b" style="' + U().GH + ';padding:6px 12px">← 목록</button><button id="ct-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div><b style="font-size:18px">' + esc(c.title) + '</b><div style="font-size:14px">주제: <b>' + esc(c.theme) + '</b> · ' + (c.active ? '~' + fmt(c.ends_at) + ' 마감' : '마감됨') + '</div>' +
      (c.active ? '<div style="font-size:12px;opacity:.75">참가하면 R$ 20, 1등은 R$ 200! 투표는 한 대회에 한 번만 (바꿀 수 있어요). 득표수는 마감 후에 공개돼요.</div><button id="cv-draw" style="' + U().BTN + '">🖌️ ' + (c.joined ? '다시 그려서 제출' : '그림 그리기') + '</button>' : '') +
      (c.active && C().isAdmin() ? '<button id="cv-end" style="' + U().GH + '">⏹ 지금 마감 (관리자)</button>' : '') +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + (list.map((e, i) => '<div style="background:#12162c;border-radius:12px;overflow:hidden;display:grid"><img alt="대회 출품작" src="' + (um[e.path] || '') + '" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block"><div style="padding:6px 8px;font-size:12px;display:grid;gap:5px"><b>' + (!c.active && i < 3 && e.votes > 0 ? ['🥇 ', '🥈 ', '🥉 '][i] : '') + esc(e.name) + (e.mine ? ' (나)' : '') + '</b>' + (c.active ? (e.can_vote ? '<button data-v="' + e.id + '" style="' + (e.voted ? U().BTN : U().GH) + ';padding:5px">' + (e.voted ? '👍 투표함' : '👍 투표') + '</button>' : '') : '<span>👍 ' + e.votes + '</span>') + (!e.mine ? '<button data-r="' + e.id + '" style="' + U().GH + ';padding:3px;font-size:11px">🚩 신고</button>' : '') + '</div></div>').join('') || '<p style="opacity:.7;grid-column:1/3">아직 작품이 없어요. 첫 번째로 도전해 보세요!</p>') + '</div>';
    $('ct-x').onclick = () => U().close('ct-box'); $('cv-b').onclick = home;
    if ($('cv-draw')) $('cv-draw').onclick = () => draw(c);
    if ($('cv-end')) $('cv-end').onclick = async () => { if (!(await C().ask('지금 마감하고 우승자에게 R$ 200을 줄까요?'))) return; await C().sb().rpc('contest_end_now', { p_id: c.id }); home(); };
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = async () => { const r = await C().sb().rpc('contest_vote', { p_entry: Number(b.dataset.v) }); if (r.data === 'ok') { U().toast('👍 투표했어요!'); view(c); } else U().toast('투표할 수 없어요.'); });
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => window.SABLOX_LIVE && SABLOX_LIVE.report({ kind: 'drawing', ref: 'contest:' + c.id + ':' + b.dataset.r }));
  }

  function draw(c) {
    const el = U().modal('ct-box', ''), B = (a, x) => '<button ' + a + ' style="' + x + '">';
    const GHs = U().GH + ';padding:6px 10px;font-size:13px', ACT = U().BTN + ';padding:6px 10px;font-size:13px';
    const TL = [['brush', '🖌 붓'], ['eraser', '🧽 지우개'], ['line', '／ 선'], ['rect', '▭ 네모'], ['circle', '◯ 동그라미'], ['fill', '🪣 채우기'], ['pick', '💧 색 찍기']];
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🖌️ ' + esc(c.theme) + '</b><button id="dw-x" style="' + U().GH + ';padding:6px 12px">취소</button></div>' +
      '<div id="dw-wrap" style="position:relative;width:100%;aspect-ratio:4/3;border-radius:10px;overflow:hidden;background:#fff;touch-action:none"></div>' +
      '<div id="dw-lay" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"></div>' +
      '<div id="dw-tl" style="display:flex;gap:6px;flex-wrap:wrap"></div>' +
      '<div id="dw-col" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + COLORS.map(k => '<button data-k="' + k + '" style="width:28px;height:28px;border-radius:50%;border:3px solid transparent;background:' + k + '"></button>').join('') + '<input id="dw-cc" type="color" value="#111827" style="width:36px;height:32px;border:0;background:none;padding:0"></div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="font-size:13px">굵기</span><input id="dw-sz" type="range" min="2" max="40" value="10" style="flex:1;min-width:120px"><button id="dw-fs" style="' + GHs + '">도형: 테두리</button></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button id="dw-un" style="' + GHs + '">↩ 되돌리기</button><button id="dw-cl" style="' + GHs + '">🗑 이 레이어 비우기</button></div>' +
      '<p id="dw-m" class="msg"></p><button id="dw-go" style="' + U().BTN + '">제출하기</button>';
    const wrap = $('dw-wrap'), L = [], ctx = [];
    for (let k = 0; k < 3; k++) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; wrap.appendChild(cv); L.push(cv); ctx.push(cv.getContext('2d')); }
    ctx[0].fillStyle = '#fff'; ctx[0].fillRect(0, 0, W, H);
    const ov = document.createElement('canvas'); ov.width = W; ov.height = H; ov.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none'; wrap.appendChild(ov); const og = ov.getContext('2d');
    let tool = 'brush', col = COLORS[0], size = 10, act = 0, filled = false, down = false, st = null, last = null; const vis = [true, true, true], hist = [];
    const NAMES = ['배경', '레이어 2', '레이어 3'];
    const snap = () => { hist.push(ctx.map(g => g.getImageData(0, 0, W, H))); if (hist.length > 10) hist.shift(); };
    const ui = () => {
      $('dw-lay').innerHTML = '<span style="font-size:13px">레이어</span>' + NAMES.map((n, k) => '<span style="display:flex;gap:2px"><button data-l="' + k + '" style="' + (act === k ? ACT : GHs) + '">' + n + '</button><button data-v="' + k + '" style="' + GHs + '">' + (vis[k] ? '👁' : '🚫') + '</button></span>').join('');
      $('dw-tl').innerHTML = TL.map(x => '<button data-t="' + x[0] + '" style="' + (tool === x[0] ? ACT : GHs) + '">' + x[1] + '</button>').join('');
      $('dw-fs').textContent = filled ? '도형: 채움' : '도형: 테두리';
      el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { act = Number(b.dataset.l); ui(); });
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const k = Number(b.dataset.v); vis[k] = !vis[k]; L[k].style.display = vis[k] ? '' : 'none'; ui(); });
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tool = b.dataset.t; ui(); });
      el.querySelectorAll('[data-k]').forEach(b => b.style.borderColor = b.dataset.k === col ? '#fff' : 'transparent');
    };
    const pos = e => { const r = ov.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    const setStyle = g => { g.lineCap = g.lineJoin = 'round'; g.lineWidth = size; g.strokeStyle = g.fillStyle = col; g.globalCompositeOperation = 'source-over'; };
    const erase = (g, k) => { if (k === 0) { g.strokeStyle = g.fillStyle = '#fff'; g.globalCompositeOperation = 'source-over'; } else g.globalCompositeOperation = 'destination-out'; g.lineWidth = size; g.lineCap = g.lineJoin = 'round'; };
    const shape = (g, a, b) => {
      g.beginPath();
      if (tool === 'line') { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      else if (tool === 'rect') { g.rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); filled ? g.fill() : g.stroke(); }
      else if (tool === 'circle') { g.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2 || 1, Math.abs(b[1] - a[1]) / 2 || 1, 0, 0, 7); filled ? g.fill() : g.stroke(); }
    };
    function flood(x, y) {
      const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const tg = tmp.getContext('2d'); tg.fillStyle = '#fff'; tg.fillRect(0, 0, W, H); L.forEach((cv, k) => { if (vis[k]) tg.drawImage(cv, 0, 0); });
      const src = tg.getImageData(0, 0, W, H), d = src.data, X = Math.floor(x), Y = Math.floor(y); if (X < 0 || Y < 0 || X >= W || Y >= H) return;
      const o = (Y * W + X) * 4, r0 = d[o], g0 = d[o + 1], b0 = d[o + 2], tol = 48 * 3, seen = new Uint8Array(W * H), stack = [X, Y];
      const near = p => Math.abs(d[p] - r0) + Math.abs(d[p + 1] - g0) + Math.abs(d[p + 2] - b0) <= tol;
      const dst = ctx[act].getImageData(0, 0, W, H), dd = dst.data, h = parseInt(col.slice(1), 16), cr = h >> 16 & 255, cg = h >> 8 & 255, cb = h & 255;
      while (stack.length) {
        let yy = stack.pop(), xx = stack.pop(); let p = yy * W + xx; while (yy >= 0 && !seen[p] && near(p * 4)) { yy--; p -= W; } yy++; p += W; let l = false, r = false;
        while (yy < H && !seen[p] && near(p * 4)) { seen[p] = 1; dd[p * 4] = cr; dd[p * 4 + 1] = cg; dd[p * 4 + 2] = cb; dd[p * 4 + 3] = 255;
          if (xx > 0) { const q = p - 1; if (!seen[q] && near(q * 4)) { if (!l) { stack.push(xx - 1, yy); l = true; } } else l = false; }
          if (xx < W - 1) { const q = p + 1; if (!seen[q] && near(q * 4)) { if (!r) { stack.push(xx + 1, yy); r = true; } } else r = false; }
          yy++; p += W; }
      }
      ctx[act].putImageData(dst, 0, 0);
    }
    ov.onpointerdown = e => {
      e.preventDefault(); ov.setPointerCapture(e.pointerId); const p = pos(e);
      if (tool === 'pick') { const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const tg = tmp.getContext('2d'); tg.fillStyle = '#fff'; tg.fillRect(0, 0, W, H); L.forEach((cv, k) => { if (vis[k]) tg.drawImage(cv, 0, 0); }); const px = tg.getImageData(Math.floor(p[0]), Math.floor(p[1]), 1, 1).data; col = '#' + [px[0], px[1], px[2]].map(v => v.toString(16).padStart(2, '0')).join(''); $('dw-cc').value = col; ui(); return; }
      snap(); if (tool === 'fill') { flood(p[0], p[1]); return; }
      down = true; st = last = p; const g = ctx[act];
      if (tool === 'brush' || tool === 'eraser') { if (tool === 'brush') setStyle(g); else erase(g, act); g.beginPath(); g.arc(p[0], p[1], size / 2, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }
    };
    ov.onpointermove = e => {
      if (!down) return; const p = pos(e), g = ctx[act];
      if (tool === 'brush' || tool === 'eraser') { if (tool === 'brush') setStyle(g); else erase(g, act); g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); g.globalCompositeOperation = 'source-over'; last = p; }
      else { og.clearRect(0, 0, W, H); setStyle(og); shape(og, st, p); last = p; }
    };
    const up = () => { if (!down) return; down = false; if (tool === 'line' || tool === 'rect' || tool === 'circle') { og.clearRect(0, 0, W, H); const g = ctx[act]; setStyle(g); shape(g, st, last); } };
    ov.onpointerup = ov.onpointercancel = up;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { col = b.dataset.k; $('dw-cc').value = col; if (tool === 'pick' || tool === 'eraser') tool = 'brush'; ui(); });
    $('dw-cc').oninput = e => { col = e.target.value; if (tool === 'pick' || tool === 'eraser') tool = 'brush'; ui(); };
    $('dw-sz').oninput = e => { size = Number(e.target.value); }; $('dw-fs').onclick = () => { filled = !filled; ui(); };
    $('dw-un').onclick = () => { const s = hist.pop(); if (s) s.forEach((im, k) => ctx[k].putImageData(im, 0, 0)); };
    $('dw-cl').onclick = () => { snap(); ctx[act].clearRect(0, 0, W, H); if (act === 0) { ctx[0].fillStyle = '#fff'; ctx[0].fillRect(0, 0, W, H); } };
    $('dw-x').onclick = () => view(c);
    $('dw-go').onclick = async () => {
      const m = $('dw-m'); m.textContent = '올리는 중...';
      const out = document.createElement('canvas'); out.width = W; out.height = H; const og2 = out.getContext('2d'); og2.fillStyle = '#fff'; og2.fillRect(0, 0, W, H); L.forEach((cv, k) => { if (vis[k]) og2.drawImage(cv, 0, 0); });
      let blob = null; for (const q of [0.82, 0.7, 0.55, 0.4]) { blob = await new Promise(r => out.toBlob(r, 'image/jpeg', q)); if (blob && blob.size < 450000) break; }
      if (!blob || blob.size >= 500000) return (m.textContent = '그림이 너무 커요. 단순하게 줄여 주세요.');
      const path = C().user().id + '/' + c.id + '.jpg';
      const upl = await C().sb().storage.from(BK).upload(path, blob, { contentType: 'image/jpeg', upsert: true });
      if (upl.error) return (m.textContent = '올리지 못했어요: ' + upl.error.message);
      const r = await C().sb().rpc('contest_submit', { p_id: c.id, p_name: (C().profile() && (C().profile().display_name || C().profile().username)) || '', p_path: path });
      if (r.error || r.data === 'closed') return (m.textContent = '이미 마감된 대회예요.');
      U().toast(r.data === 'new' ? '🎨 제출 완료! R$ 20을 받았어요' : '🎨 다시 제출했어요'); c.joined = true; view(c);
    };
    ui();
    window.__ct = { L, ctx, get act() { return act; }, set tool(v) { tool = v; ui(); }, set col(v) { col = v; ui(); } };
  }

  function mount() {
    const bar = $('season-bar'); if (!bar || $('sb-contest')) return;
    const b = document.createElement('button'); b.id = 'sb-contest'; b.textContent = '🎨 그림 대회'; b.style.cssText = U().BTN + ';padding:12px 16px;background:#db2777'; b.onclick = home; bar.appendChild(b);
  }
  let n = 0; const iv = setInterval(() => { if (window.SBX_UI && $('season-bar')) { mount(); clearInterval(iv); } else if (++n > 240) clearInterval(iv); }, 500);
  window.SABLOX_CONTEST = { home };
})();
