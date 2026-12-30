/* 학급 활동: 이달의 시즌 · 일일 미션 · 모둠 대항전 · 선생님 퀴즈 · 맵 전시 투표 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE;
  const THEMES = [['⛄', '눈사람의 달'], ['🧧', '새해·설의 달'], ['🌱', '새 학기의 달'], ['🌸', '벚꽃의 달'], ['🎈', '어린이의 달'], ['🍉', '초여름의 달'], ['🌊', '바다의 달'], ['🏕️', '캠핑의 달'], ['🌕', '한가위의 달'], ['🍁', '단풍의 달'], ['📚', '책 읽기의 달'], ['🎄', '겨울 축제의 달']];
  const GOAL = 300; // 이달 학급 목표 점수
  const el = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; };
  const BTN = 'padding:9px 12px;border:0;border-radius:10px;background:#6d5efc;color:#fff;font:700 14px system-ui;cursor:pointer';
  const SUB = 'background:#12162c;border-radius:12px;padding:10px;display:grid;gap:6px';
  const IN = 'padding:9px;border-radius:10px;border:1px solid #6b7bc4;background:#0d1124;color:#fff;font:inherit;min-width:0';
  const btn = (text, fn, css) => { const b = el('button', BTN + (css || ''), text); b.type = 'button'; b.onclick = fn; return b; };
  const sec = title => { const s = el('div', SUB); s.appendChild(el('b', '', title)); return s; };
  const rpc = (n, a) => C().sb().rpc(n, a);
  let back = null, msg = null;
  const say = t => { if (msg) msg.textContent = t; };

  async function render() {
    const card = back.firstChild;
    const { data: d, error } = await rpc('class_state');
    card.textContent = '';
    const head = el('div', 'display:flex;justify-content:space-between;align-items:center');
    head.append(el('b', 'font-size:18px', '🏆 학급 활동'), btn('닫기', () => back.remove(), ';background:#2b3558'));
    msg = el('div', 'min-height:18px;color:#fde047;font-weight:700'); msg.setAttribute('role', 'status');
    card.append(head, msg);
    if (error || !d || d.error) return say('불러오지 못했어요. 로그인 후 다시 열어 주세요.');

    const m = new Date(Date.now() + 9 * 3600e3).getUTCMonth();
    const season = sec(THEMES[m][0] + ' ' + THEMES[m][1]);
    const bar = el('div', 'height:10px;border-radius:5px;background:#2b3558;overflow:hidden'), fill = el('div', 'height:100%;background:#7dffb0;width:' + Math.min(100, d.month / GOAL * 100) + '%');
    bar.appendChild(fill); season.append(bar, el('small', '', '이달 학급 목표 ' + d.month + ' / ' + GOAL + '점' + (d.month >= GOAL ? ' · 달성! 🎉' : '')));
    card.appendChild(season);

    const mis = sec('✅ 오늘의 미션');
    d.missions.forEach(x => mis.appendChild(el('div', '', (x.done ? '✅ ' : '⬜ ') + x.t + ' (+' + x.pts + '점)')));
    card.appendChild(mis);

    const tm = sec('👥 이번 주 모둠 순위');
    tm.appendChild(el('small', '', (d.team ? '나는 ' + d.team + '모둠' : '아직 모둠이 없어요. 선생님이 정해 줘요.') + ' · 내 점수 ' + d.mine + '점'));
    d.teams.forEach((t, i) => tm.appendChild(el('div', t.team === d.team ? 'color:#fde047;font-weight:700' : '', (['🥇', '🥈', '🥉'][i] || (i + 1) + '위') + ' ' + t.team + '모둠 · ' + t.pts + '점 (' + t.members + '명)')));
    card.appendChild(tm);

    const qz = sec('❓ 선생님 퀴즈 (맞히면 +3점, 한 번만)');
    if (!d.quiz.length) qz.appendChild(el('small', '', '아직 문제가 없어요.'));
    d.quiz.forEach(q => {
      const box = el('div', 'display:grid;gap:4px;border-top:1px solid #2b3558;padding-top:6px');
      box.appendChild(el('div', '', q.q));
      if (q.correct != null) box.appendChild(el('small', '', q.correct ? '⭕ 맞혔어요' : '❌ 아쉬워요'));
      else q.choices.forEach((c, i) => box.appendChild(btn((i + 1) + '. ' + c, async () => {
        const r = await rpc('class_quiz_solve', { p_id: q.id, p_choice: i });
        await render(); say(r.data && r.data.correct ? '정답! +3점' : r.data && r.data.correct === false ? '아쉬워요' : '답을 보내지 못했어요');
      }, ';text-align:left')));
      if (C().isAdmin()) box.appendChild(btn('문제 지우기', async () => { await rpc('class_quiz_del', { p_id: q.id }); render(); }, ';background:#b91c1c'));
      qz.appendChild(box);
    });
    card.appendChild(qz);

    const gal = sec('🗺️ 친구 작품 전시관');
    if (!d.gallery.length) gal.appendChild(el('small', '', '공개된 작품이 아직 없어요. 스튜디오에서 만들어 보세요.'));
    d.gallery.forEach(g => {
      const r = el('div', 'display:flex;justify-content:space-between;align-items:center;gap:8px');
      r.append(el('span', '', g.title + ' · ' + g.author), btn((g.liked ? '❤️ ' : '🤍 ') + g.likes, async () => { await rpc('class_game_like_toggle', { p_id: g.id }); render(); }));
      gal.appendChild(r);
    });
    card.appendChild(gal);
    if (C().isAdmin()) teacher(card);
  }

  function teacher(card) {
    const t = sec('🧑‍🏫 선생님: 모둠 정하기');
    const row = el('div', 'display:flex;gap:6px'), id = el('input', IN + ';flex:1'), no = el('select', IN);
    id.placeholder = '학생 아이디';
    [0, 1, 2, 3, 4, 5, 6].forEach(n => { const o = el('option', '', n ? n + '모둠' : '빼기'); o.value = n; no.appendChild(o); });
    no.value = 1;
    row.append(id, no, btn('저장', async () => {
      const r = await rpc('class_team_set', { p_username: id.value, p_team: +no.value });
      if (r.data === 'ok') { await render(); say('저장했어요'); } else say(r.data === 'none' ? '그런 아이디가 없어요' : '저장하지 못했어요');
    }));
    const list = el('div', 'font-size:13px;max-height:140px;overflow:auto');
    t.append(row, btn('학생 목록 보기', async () => {
      const r = await rpc('class_team_list'); list.textContent = '';
      (r.data || []).forEach(u => list.appendChild(el('div', '', u.username + ' (' + u.name + ') · ' + (u.team ? u.team + '모둠' : '미정'))));
    }, ';background:#334155'), list);
    const q = sec('🧑‍🏫 선생님: 퀴즈 내기');
    const text = el('input', IN); text.placeholder = '문제'; text.maxLength = 200;
    const ch = [1, 2, 3, 4].map(n => { const i = el('input', IN); i.placeholder = '보기 ' + n + (n > 2 ? ' (선택)' : ''); i.maxLength = 60; return i; });
    const ans = el('select', IN);
    [1, 2, 3, 4].forEach(n => { const o = el('option', '', '정답: ' + n + '번'); o.value = n - 1; ans.appendChild(o); });
    q.append(text, ...ch, ans, btn('문제 올리기', async () => {
      const choices = ch.map(i => i.value.trim()).filter(Boolean);
      const r = await rpc('class_quiz_add', { p_q: text.value, p_choices: choices, p_answer: +ans.value });
      if (r.data === 'ok') { await render(); say('문제를 올렸어요'); } else say('문제와 보기 2개 이상, 정답 번호를 확인해 주세요');
    }));
    card.append(t, q);
  }

  function open() {
    if (!C() || !C().sb()) return;
    if (back) back.remove();
    back = el('div', 'position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.65);display:flex;padding:12px;overflow:auto'); back.id = 'class-box';
    back.appendChild(el('div', 'margin:auto;width:min(480px,100%);background:#1e2340;color:#fff;border-radius:16px;padding:16px;display:grid;gap:10px;font:14px system-ui', '불러오는 중...'));
    back.onclick = e => { if (e.target === back) back.remove(); };
    document.body.appendChild(back);
    render();
  }
  const b = document.getElementById('btn-class');
  if (b) b.onclick = open;
})();
