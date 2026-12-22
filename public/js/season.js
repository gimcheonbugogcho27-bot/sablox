/* 시즌 이벤트(눈·선물 달력) + 창작 스튜디오(퀴즈 만들기·풀기) */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const BOX = 'position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.65);display:none;align-items:center;justify-content:center;padding:12px';
  const CARD = 'background:#1e2340;border:1px solid var(--edge);border-radius:16px;padding:16px;width:min(460px,96vw);max-height:90vh;overflow:auto;display:grid;gap:10px;color:#fff';
  const IN = 'width:100%;box-sizing:border-box;padding:9px;border-radius:10px;border:1px solid var(--edge);background:#12162c;color:#fff;font:inherit';
  const BTN = 'padding:9px 14px;border:0;border-radius:10px;background:#6d5efc;color:#fff;font-weight:700;font:inherit;cursor:pointer';
  const GH = 'padding:9px 14px;border:1px solid var(--edge);border-radius:10px;background:transparent;color:#fff;font:inherit;cursor:pointer';
  function toast(t) { const d = document.createElement('div'); d.textContent = t; d.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);background:#6d5efc;color:#fff;padding:12px 18px;border-radius:12px;z-index:100001;font-weight:700;max-width:90vw;text-align:center'; document.body.appendChild(d); setTimeout(() => d.remove(), 3200); }
  function modal(id, html) { let b = $(id); if (!b) { b = document.createElement('div'); b.id = id; b.style.cssText = BOX; b.innerHTML = '<div style="' + CARD + '"></div>'; document.body.appendChild(b); b.addEventListener('click', e => { if (e.target === b) b.style.display = 'none'; }); } const loading = /불러오는 중/.test(html); b.firstChild.innerHTML = html + (loading ? '<div style="display:flex;justify-content:flex-end"><button data-mclose style="' + GH + '">닫기</button></div>' : ''); if (loading) { const x = b.firstChild.querySelector('[data-mclose]'); if (x) x.onclick = () => { b.style.display = 'none'; }; } b.style.display = 'flex'; return b.firstChild; }
  const close = id => { const b = $(id); if (b) b.style.display = 'none'; };

  window.SBX_UI = { modal, close, toast, esc, BTN, GH, IN, CARD, BOX };

  /* ---------- 눈 내리는 로비 (12/14~12/31) ---------- */
  function snow() {
    const kst = new Date(Date.now() + 9 * 3600e3), m = kst.getUTCMonth() + 1, d = kst.getUTCDate();
    if (!(m === 12 && d >= 14) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:.55';
    document.body.appendChild(cv); const g = cv.getContext('2d'); let W = 0, H = 0;
    const fl = Array.from({ length: (document.documentElement.dataset.lite === '1' ? 18 : 36) }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.6, v: .25 + Math.random() * .6, p: Math.random() * 6 }));
    const rs = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; }; rs(); addEventListener('resize', rs);
    let t0 = 0;
    (function loop(t) {
      requestAnimationFrame(loop);
      const onScreen = ['lobby', 'sbx-home', 'sbx-scr-games', 'sbx-scr-admin', 'sbx-scr-chat', 'sbx-scr-account', 'sbx-scr-friends'].some(id => { const el = $(id); return el && !el.classList.contains('hidden'); });
      if (!onScreen || document.hidden) { if (cv.style.display !== 'none') { cv.style.display = 'none'; } return; }
      if (t - t0 < 30) return; cv.style.display = 'block'; const dt = Math.min(50, t - t0) / 16; t0 = t;
      g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.85)';
      for (const f of fl) { f.y += f.v * dt * .004; f.p += .02 * dt; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } g.beginPath(); g.arc((f.x + Math.sin(f.p) * .012) * W, f.y * H, f.r, 0, 6.3); g.fill(); }
    })(0);
  }

  /* ---------- 선물 달력 ---------- */
  async function advent() {
    const el = modal('adv-box', '<b>🎄 크리스마스 선물 달력</b><p style="opacity:.7">불러오는 중...</p>');
    const { data, error } = await C().sb().rpc('season_status');
    if (error || !data) { el.innerHTML = '<b>🎄 크리스마스 선물 달력</b><p>불러오지 못했어요.</p><button style="' + GH + '" id="adv-x">닫기</button>'; $('adv-x').onclick = () => close('adv-box'); return; }
    const today = data.today, claimed = new Set(data.claimed || []);
    let cells = '';
    for (let d = 14; d <= 31; d++) {
      const day = '2026-12-' + d, got = claimed.has(day), isT = day === today, past = day < today, big = d === 24 || d === 25;
      const state = got ? '수령 완료' : past ? '놓침' : isT ? '오늘' : '예정';
      const stCol = got ? '#86efac' : past ? '#fca5a5' : isT ? '#fde68a' : 'rgba(255,255,255,.6)';
      cells += '<div style="padding:8px 2px;border-radius:10px;text-align:center;background:' + (got ? '#1f5f3a' : isT ? '#6d5efc' : '#12162c') + ';opacity:' + (!got && !isT && past ? .6 : 1) + ';border:1px solid ' + (big ? '#fbbf24' : 'transparent') + '"><div style="font-size:12px;opacity:.85">12/' + d + '</div><div style="font-size:20px">' + (got ? '✅' : past ? '❌' : big ? '🎅' : '🎁') + '</div><div style="font-size:10px;color:' + stCol + ';font-weight:700">' + state + '</div></div>';
    }
    const can = today >= '2026-12-14' && today <= '2026-12-31' && !claimed.has(today);
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>🎄 크리스마스 선물 달력</b><button id="adv-x" style="' + GH + '">닫기</button></div><div style="font-size:13px;opacity:.8">12월 31일까지 하루 한 번 받을 수 있어요. 일반 날은 기본 R$&nbsp;선물, <span style="white-space:nowrap">12/24 R$&nbsp;150</span> · <span style="white-space:nowrap">12/25 R$&nbsp;300</span> 특별 선물 🎅</div><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px">' + cells + '</div><p id="adv-m" class="msg"></p><div style="display:flex;gap:8px"><button id="adv-go" style="' + BTN + (can ? '' : ';opacity:.5') + '">' + (can ? '🎁 오늘 선물 받기' : claimed.has(today) ? '오늘 선물은 받았어요' : '이벤트 기간이 아니에요') + '</button></div>';
    $('adv-x').onclick = () => close('adv-box');
    $('adv-go').onclick = async () => {
      if (!can) return;
      const r = await C().sb().rpc('season_claim');
      if (r.error || !r.data || !r.data.ok) return toast('이미 받았거나 받을 수 없어요.');
      C().setBalance(r.data.balance); toast('🎁 R$ ' + r.data.amount + ' 받았어요!'); advent();
    };
  }

  /* ---------- 창작 스튜디오 ---------- */
  let sort = 'new', onlyMine = false;
  async function studio() {
    const el = modal('stu-box', '<b>🧪 창작 스튜디오</b><p style="opacity:.7">불러오는 중...</p>');
    const { data, error } = await C().sb().rpc('studio_list', { p_sort: sort });
    if (error) { el.innerHTML = '<b>🧪 창작 스튜디오</b><p>불러오지 못했어요: ' + esc(error.message) + '</p><button style="' + GH + '" id="stu-x">닫기</button>'; $('stu-x').onclick = () => close('stu-box'); return; }
    const rows = (data || []).filter(q => !onlyMine || q.mine).map(q => '<div style="background:#12162c;border-radius:12px;padding:10px;display:grid;gap:6px"><div><span style="font-size:22px">' + esc(q.emoji) + '</span> <b>' + esc(q.title) + '</b></div><div style="font-size:12px;opacity:.75">' + esc(q.author_name) + ' · ' + q.n + '문제 · ▶ ' + q.plays + '</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button data-play="' + q.id + '" style="' + BTN + ';padding:7px 12px">' + (q.done ? '다시 풀기' : '풀기') + '</button><button data-like="' + q.id + '" style="' + GH + ';padding:7px 12px">' + (q.liked ? '❤️' : '🤍') + ' ' + q.likes + '</button>' + (q.mine || C().isAdmin() ? '<button data-del="' + q.id + '" style="margin-left:auto;background:#7f1d1d;color:#fff;border:1px solid #f87171;border-radius:10px;padding:7px 12px;font:inherit;font-weight:700;cursor:pointer">삭제</button>' : '') + (!q.mine ? '<button data-rep="' + q.id + '" data-au="' + q.author + '" style="' + GH + ';padding:7px 12px">🚩</button>' : '') + '</div></div>').join('') || '<p style="opacity:.7">아직 퀴즈가 없어요. 첫 번째 퀴즈를 만들어 보세요!</p>';
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🧪 창작 스튜디오</b><button id="stu-x" style="' + GH + '">닫기</button></div><div style="font-size:13px;opacity:.8">친구들이 만든 퀴즈를 처음 풀면 보상을 받아요(풀이 후 금액 표시). 내 퀴즈를 누가 풀면 R$ 3을 받아요!</div><div style="display:flex;gap:6px"><button id="stu-new" style="' + (sort === 'new' ? BTN : GH) + '">최신</button><button id="stu-hot" style="' + (sort === 'hot' ? BTN : GH) + '">🔥 인기</button><button id="stu-mine" style="' + (onlyMine ? BTN : GH) + '">👤 내 퀴즈</button><button id="stu-make" style="' + BTN + ';margin-left:auto;background:#16a34a">＋ 퀴즈 만들기</button></div><div style="display:grid;gap:8px">' + rows + '</div>';
    $('stu-x').onclick = () => close('stu-box'); $('stu-new').onclick = () => { sort = 'new'; studio(); }; $('stu-hot').onclick = () => { sort = 'hot'; studio(); }; $('stu-mine').onclick = () => { onlyMine = !onlyMine; studio(); }; $('stu-make').onclick = make;
    el.querySelectorAll('[data-play]').forEach(b => b.onclick = () => play(Number(b.dataset.play)));
    el.querySelectorAll('[data-like]').forEach(b => b.onclick = async () => { await C().sb().rpc('studio_like', { p_id: Number(b.dataset.like) }); studio(); });
    el.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => window.SABLOX_LIVE && SABLOX_LIVE.report({ kind: 'quiz', ref: b.dataset.rep, target: b.dataset.au }));
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!(await C().ask('이 퀴즈를 지울까요?'))) return; await C().sb().rpc('studio_delete', { p_id: Number(b.dataset.del) }); studio(); });
  }
  const EMO = ['📝', '🔬', '🌍', '🔢', '🎨', '🎵', '🏃', '📚', '🐶', '🍎', '🚀', '🎄'];
  function make() {
    const qs = [];
    const el = modal('stu-box', '');
    const draw = () => {
      el.innerHTML = '<div style="display:flex;justify-content:space-between"><b>＋ 퀴즈 만들기</b><button id="mk-x" style="' + GH + '">취소</button></div><div style="display:flex;gap:6px"><select id="mk-e" style="' + IN + ';width:70px">' + EMO.map(e => '<option>' + e + '</option>').join('') + '</select><input id="mk-t" placeholder="퀴즈 제목 (30자)" maxlength="30" style="' + IN + '"></div>' +
        qs.map((q, i) => '<div style="background:#12162c;border-radius:12px;padding:8px;display:grid;gap:6px"><div style="display:flex;gap:6px"><b>' + (i + 1) + '.</b><input data-q="' + i + '" value="' + esc(q.q) + '" placeholder="문제" maxlength="80" style="' + IN + '"><button data-rm="' + i + '" style="' + GH + ';padding:6px 10px" aria-label="닫기">×</button></div>' + q.a.map((a, j) => '<label style="display:flex;gap:6px;align-items:center"><input type="radio" name="c' + i + '" data-c="' + i + ',' + j + '"' + (q.c === j ? ' checked' : '') + '><input data-a="' + i + ',' + j + '" value="' + esc(a) + '" placeholder="보기 ' + (j + 1) + (q.c === j ? ' (정답)' : '') + '" maxlength="40" style="' + IN + '"></label>').join('') + '</div>').join('') +
        '<div style="display:flex;gap:8px"><button id="mk-add" style="' + GH + '"' + (qs.length >= 10 ? ' disabled' : '') + '>＋ 문제 추가 (' + qs.length + '/10)</button><button id="mk-go" style="' + BTN + '">올리기</button></div><p id="mk-m" class="msg"></p>';
      $('mk-x').onclick = studio;
      el.querySelectorAll('[data-q]').forEach(i => i.oninput = () => { qs[+i.dataset.q].q = i.value; });
      el.querySelectorAll('[data-a]').forEach(i => i.oninput = () => { const [a, b] = i.dataset.a.split(',').map(Number); qs[a].a[b] = i.value; });
      el.querySelectorAll('[data-c]').forEach(i => i.onchange = () => { const [a, b] = i.dataset.c.split(',').map(Number); qs[a].c = b; });
      el.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { keep(); qs.splice(+b.dataset.rm, 1); draw(); });
      $('mk-add').onclick = () => { keep(); qs.push({ q: '', a: ['', '', '', ''], c: 0 }); draw(); };
      $('mk-t').value = title; $('mk-e').value = emo;
      $('mk-go').onclick = async () => {
        keep();
        if (!title.trim()) return say('제목을 적어 주세요.');
        if (qs.length < 3) return say('퀴즈는 최소 3문제부터 올릴 수 있어요. (지금 ' + qs.length + '문제)');
        for (const q of qs) if (!q.q.trim() || q.a.some(a => !a.trim())) return say('빈 칸이 있어요. 문제와 보기 4개를 모두 채워 주세요.');
        const r = await C().sb().rpc('studio_publish', { p_title: title.trim(), p_emoji: emo, p_q: qs.map(q => ({ q: q.q.trim(), a: q.a.map(a => a.trim()), c: q.c })) });
        if (r.error) return say(r.error.message.replace(/^.*?:\s*/, ''));
        toast('🎉 퀴즈를 올렸어요!'); sort = 'new'; studio();
      };
    };
    let title = '', emo = EMO[0];
    const say = t => { const m = $('mk-m'); if (m) m.textContent = t; };
    const keep = () => { const t = $('mk-t'), e = $('mk-e'); if (t) title = t.value; if (e) emo = e.value; };
    qs.push({ q: '', a: ['', '', '', ''], c: 0 }); draw();
  }
  async function play(id) {
    const el = modal('stu-box', '<p>불러오는 중...</p>');
    const { data } = await C().sb().rpc('studio_get', { p_id: id });
    if (!data) { toast('퀴즈를 찾을 수 없어요.'); return studio(); }
    const Q = data.questions; let i = 0, score = 0;
    const step = () => {
      if (i >= Q.length) return done();
      const q = Q[i];
      el.innerHTML = '<div style="display:flex;justify-content:space-between"><b>' + esc(data.emoji) + ' ' + esc(data.title) + '</b><button id="pl-x" style="' + GH + '">나가기</button></div><div style="opacity:.75;font-size:13px">' + (i + 1) + ' / ' + Q.length + ' · 만든이 ' + esc(data.author) + '</div><div style="font-size:19px;font-weight:700;margin:6px 0">' + esc(q.q) + '</div>' + q.a.map((a, j) => '<button data-o="' + j + '" style="' + GH + ';text-align:left">' + (j + 1) + '. ' + esc(a) + '</button>').join('');
      $('pl-x').onclick = studio;
      el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const j = +b.dataset.o, ok = j === q.c; if (ok) score++;
        el.querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (+x.dataset.o === q.c) x.style.background = '#1f5f3a'; else if (x === b) x.style.background = '#7f1d1d'; });
        setTimeout(() => { i++; step(); }, 900);
      });
    };
    const done = async () => {
      el.innerHTML = '<div style="text-align:center;padding:16px"><div style="font-size:54px">' + (score === Q.length ? '🏆' : '🎉') + '</div><h2 style="margin:6px 0">' + score + ' / ' + Q.length + '</h2><p id="pl-r" style="opacity:.85">결과 저장 중...</p><button id="pl-b" style="' + BTN + '">퀴즈 목록으로</button></div>';
      $('pl-b').onclick = studio;
      const r = await C().sb().rpc('studio_finish', { p_id: id, p_score: score });
      const d = r.data, m = $('pl-r'); if (!m) return;
      if (d && d.balance != null) C().setBalance(d.balance);
      m.textContent = d && d.first ? (d.gain > 0 ? '🎁 R$ ' + d.gain + ' 받았어요!' : '처음 푼 퀴즈예요!') : '이미 푼 퀴즈라 보상은 없어요.';
    };
    step();
  }

  /* ---------- 로비에 버튼 달기 ---------- */
  function mount() {
    const main = document.querySelector('#lobby main.games'); if (!main || $('season-bar')) return;
    const bar = document.createElement('div'); bar.id = 'season-bar'; bar.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 14px';
    bar.innerHTML = '<button id="sb-adv" style="' + BTN + ';background:linear-gradient(90deg,#dc2626,#16a34a);padding:12px 18px">🎄 선물 달력</button><button id="sb-stu" style="' + BTN + ';padding:12px 18px">🧪 창작 스튜디오</button>';
    main.insertBefore(bar, main.firstChild);
    $('sb-adv').onclick = advent; $('sb-stu').onclick = () => { sort = 'new'; studio(); };
  }
  document.addEventListener('DOMContentLoaded', () => { mount(); snow(); });
  if (document.readyState !== 'loading') { mount(); snow(); }
})();
