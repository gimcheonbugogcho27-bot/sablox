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
      (hall.length ? '<b style="margin-top:6px">🏆 우승작 전시관</b><div style="display:flex;gap:8px;overflow-x:auto">' + hall.map(x => '<div style="flex:0 0 150px;background:#12162c;border-radius:12px;overflow:hidden"><img src="' + (um[x.path] || '') + '" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block"><div style="padding:6px 8px;font-size:12px"><b>' + esc(x.name) + '</b><br>' + esc(x.theme) + ' · 👍' + x.votes + '</div></div>').join('') + '</div>' : '');
    $('ct-x').onclick = () => U().close('ct-box');
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => view(l.data.find(c => String(c.id) === b.dataset.c)));
    if (admin) $('ct-new').onclick = create;
  }

  function create() {
    const el = U().modal('ct-new-box', '<b>➕ 새 그림 대회</b><input id="cn-t" maxlength="40" placeholder="대회 이름 (예: 겨울 그림 대회)" style="' + U().IN + '"><input id="cn-h" maxlength="40" placeholder="주제 (예: 눈사람)" style="' + U().IN + '"><label style="font-size:13px">기간(일) <input id="cn-d" type="number" min="1" max="30" value="3" style="' + U().IN + ';width:90px"></label><p id="cn-m" class="msg"></p><div style="display:flex;gap:8px"><button id="cn-go" style="' + U().BTN + '">열기</button><button id="cn-x" style="' + U().GH + '">취소</button></div>');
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
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + (list.map((e, i) => '<div style="background:#12162c;border-radius:12px;overflow:hidden;display:grid"><img src="' + (um[e.path] || '') + '" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block"><div style="padding:6px 8px;font-size:12px;display:grid;gap:5px"><b>' + (!c.active && i < 3 && e.votes > 0 ? ['🥇 ', '🥈 ', '🥉 '][i] : '') + esc(e.name) + (e.mine ? ' (나)' : '') + '</b>' + (c.active ? (e.can_vote ? '<button data-v="' + e.id + '" style="' + (e.voted ? U().BTN : U().GH) + ';padding:5px">' + (e.voted ? '👍 투표함' : '👍 투표') + '</button>' : '') : '<span>👍 ' + e.votes + '</span>') + (!e.mine ? '<button data-r="' + e.id + '" style="' + U().GH + ';padding:3px;font-size:11px">🚩 신고</button>' : '') + '</div></div>').join('') || '<p style="opacity:.7;grid-column:1/3">아직 작품이 없어요. 첫 번째로 도전해 보세요!</p>') + '</div>';
    $('ct-x').onclick = () => U().close('ct-box'); $('cv-b').onclick = home;
    if ($('cv-draw')) $('cv-draw').onclick = () => draw(c);
    if ($('cv-end')) $('cv-end').onclick = async () => { if (!(await C().ask('지금 마감하고 우승자에게 R$ 200을 줄까요?'))) return; await C().sb().rpc('contest_end_now', { p_id: c.id }); home(); };
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = async () => { const r = await C().sb().rpc('contest_vote', { p_entry: Number(b.dataset.v) }); if (r.data === 'ok') { U().toast('👍 투표했어요!'); view(c); } else U().toast('투표할 수 없어요.'); });
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => window.SABLOX_LIVE && SABLOX_LIVE.report({ kind: 'drawing', ref: 'contest:' + c.id + ':' + b.dataset.r }));
  }

  function draw(c) {
    const el = U().modal('ct-box', '');
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🖌️ ' + esc(c.theme) + '</b><button id="dw-x" style="' + U().GH + ';padding:6px 12px">취소</button></div><canvas id="dw-c" width="' + W + '" height="' + H + '" style="width:100%;aspect-ratio:4/3;background:#fff;border-radius:10px;touch-action:none"></canvas><div id="dw-col" style="display:flex;gap:6px;flex-wrap:wrap">' + COLORS.map(k => '<button data-k="' + k + '" style="width:30px;height:30px;border-radius:50%;border:2px solid #fff6;background:' + k + '"></button>').join('') + '</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button data-s="4" style="' + U().GH + ';padding:6px 12px">가늘게</button><button data-s="10" style="' + U().BTN + ';padding:6px 12px">보통</button><button data-s="22" style="' + U().GH + ';padding:6px 12px">굵게</button><button id="dw-er" style="' + U().GH + ';padding:6px 12px">🧽 지우개</button><button id="dw-un" style="' + U().GH + ';padding:6px 12px">↩ 되돌리기</button><button id="dw-cl" style="' + U().GH + ';padding:6px 12px">🗑 전체 지우기</button></div><p id="dw-m" class="msg"></p><button id="dw-go" style="' + U().BTN + '">제출하기</button>';
    const cv = $('dw-c'), g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
    let col = COLORS[0], size = 10, erase = false, down = false, last = null; const hist = [];
    const snap = () => { hist.push(g.getImageData(0, 0, W, H)); if (hist.length > 15) hist.shift(); };
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); snap(); down = true; last = pos(e); g.fillStyle = erase ? '#fff' : col; g.beginPath(); g.arc(last[0], last[1], size / 2, 0, 7); g.fill(); };
    cv.onpointermove = e => { if (!down) return; const p = pos(e); g.strokeStyle = erase ? '#fff' : col; g.lineWidth = size; g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); last = p; };
    cv.onpointerup = cv.onpointercancel = () => { down = false; };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { col = b.dataset.k; erase = false; });
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { size = Number(b.dataset.s); });
    $('dw-er').onclick = () => { erase = true; }; $('dw-un').onclick = () => { const s = hist.pop(); if (s) g.putImageData(s, 0, 0); };
    $('dw-cl').onclick = () => { snap(); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); };
    $('dw-x').onclick = () => view(c);
    $('dw-go').onclick = async () => {
      const m = $('dw-m'); m.textContent = '올리는 중...';
      let blob = null; for (const q of [0.82, 0.7, 0.55, 0.4]) { blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', q)); if (blob && blob.size < 450000) break; }
      if (!blob || blob.size >= 500000) return (m.textContent = '그림이 너무 커요. 전체 지우기 후 다시 그려요.');
      const path = C().user().id + '/' + c.id + '.jpg';
      const up = await C().sb().storage.from(BK).upload(path, blob, { contentType: 'image/jpeg', upsert: true });
      if (up.error) return (m.textContent = '올리지 못했어요: ' + up.error.message);
      const r = await C().sb().rpc('contest_submit', { p_id: c.id, p_name: (C().profile() && (C().profile().display_name || C().profile().username)) || '', p_path: path });
      if (r.error || r.data === 'closed') return (m.textContent = '이미 마감된 대회예요.');
      U().toast(r.data === 'new' ? '🎨 제출 완료! R$ 20을 받았어요' : '🎨 다시 제출했어요'); c.joined = true; view(c);
    };
  }

  function mount() {
    const bar = $('season-bar'); if (!bar || $('sb-contest')) return;
    const b = document.createElement('button'); b.id = 'sb-contest'; b.textContent = '🎨 그림 대회'; b.style.cssText = U().BTN + ';padding:12px 16px;background:#db2777'; b.onclick = home; bar.appendChild(b);
  }
  let n = 0; const iv = setInterval(() => { if (window.SBX_UI && $('season-bar')) { mount(); clearInterval(iv); } else if (++n > 240) clearInterval(iv); }, 500);
  window.SABLOX_CONTEST = { home };
})();
