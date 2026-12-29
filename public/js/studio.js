/* 플록스랜드 스튜디오(플랫폼 쪽): 예제로 시작 · 내 게임 · 올리기 · 관리자 검토 · 게임 목록에 추가 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DRAFT = 'sablox_studio_draft', STATUS = { pending: '⏳ 검토 중', approved: '✅ 공개됨', rejected: '↩ 반려' };
  const ERR = { login: '로그인이 필요해요.', title: '이름과 설명을 확인해 주세요.', bad: '쓸 수 없는 말이 들어 있어요.', map: '맵을 확인해 주세요. 시작은 1개, 조각은 800개까지예요.', limit: '검토를 기다리는 게임은 5개까지예요.', full: '게임은 30개까지 만들 수 있어요.', none: '이 게임을 고칠 수 없어요.' };
  const rpc = (n, a) => C().sb().rpc(n, a);
  const list = d => (Array.isArray(d) ? d : []);

  /* ---------- 승인된 게임을 게임 목록에 넣기 ---------- */
  let loadedAt = 0;
  async function sync(force) {
    if (!window.SABLOX_CORE || !C().user() || !C().sb()) return;
    if (!force && Date.now() - loadedAt < 60000) return;
    loadedAt = Date.now();
    const { data, error } = await rpc('sg_list'); if (error || !Array.isArray(data)) return;
    const games = C().games(), want = new Map(data.map(g => ['ug_' + g.id, g]));
    let changed = false;
    for (let i = games.length - 1; i >= 0; i--) if (games[i].ugc && !want.has(games[i].key)) { games.splice(i, 1); changed = true; }
    want.forEach((g, key) => {
      const item = { key, ugc: Number(g.id), title: '🧱 ' + g.title, desc: g.descr + ' · 만든이 ' + g.author_name + ' · 친구와 함께 (3D)' };
      const old = games.find(x => x.key === key);
      if (!old) { games.push(item); changed = true; } else if (old.title !== item.title || old.desc !== item.desc) { Object.assign(old, item); changed = true; }
    });
    if (changed && C().refreshGames) C().refreshGames();
  }

  /* ---------- 에디터 ---------- */
  let ed = null, edStart = null;
  function openEditor(start) {
    closeEditor(); edStart = start;
    ed = document.createElement('iframe'); ed.id = 'sg-editor'; ed.src = '/games/studio-edit.html?v=3'; ed.title = '플록스랜드 스튜디오';
    ed.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:10001;background:#0b1020';
    document.body.appendChild(ed);
  }
  function closeEditor() { if (ed) ed.remove(); ed = null; }
  /* 검토용 플레이 */
  let pv = null, pvData = null;
  function preview(data, title) {
    const ov = document.createElement('div'); ov.id = 'sg-preview'; ov.style.cssText = 'position:fixed;inset:0;z-index:10002;background:#000';
    const f = document.createElement('iframe'); f.src = '/games/studio.html?test=1'; f.title = title; f.style.cssText = 'width:100%;height:100%;border:0';
    const x = document.createElement('button'); x.type = 'button'; x.textContent = '✕ 닫기'; x.style.cssText = U().BTN + ';position:absolute;right:8px;top:8px';
    x.onclick = () => { ov.remove(); pv = null; };
    ov.append(f, x); document.body.appendChild(ov); pv = f; pvData = { data, title };
  }

  addEventListener('message', async e => {
    const d = e.data || {}; if (!d.type) return;
    // 3D를 켤 수 없을 때 나오는 안내의 '로비로 돌아가기'
    if (d.type === 'sablox-exit') {
      const fromEd = ed && e.source === ed.contentWindow, fromPv = pv && e.source === pv.contentWindow;
      if (!fromEd && !fromPv) return;
      if (fromEd) closeEditor(); else { pv.parentNode.remove(); pv = null; }
      const home = document.querySelector('#sbx-rail button[data-key="home"]'); if (home) home.click();
      return;
    }
    if (String(d.type).indexOf('sg-') !== 0) return;
    if (ed && e.source === ed.contentWindow) {
      const send = m => ed && ed.contentWindow.postMessage(m, '*');
      if (d.type === 'sg-editor-ready') send(Object.assign({ type: 'sg-edit' }, edStart));
      if (d.type === 'sg-exit') { closeEditor(); render(); }
      if (d.type === 'sg-publish') {
        const r = await rpc('sg_save', { p_id: d.id || null, p_title: String(d.title || ''), p_desc: String(d.desc || ''), p_data: d.data });
        const res = r.data || {};
        send({ type: 'sg-published', ok: !r.error && res.ok === true, id: res.id, text: r.error ? '올리지 못했어요. 잠시 뒤 다시 해 주세요.' : res.ok ? (res.status === 'approved' ? '🎉 게임 목록에 바로 공개했어요!' : '📨 올렸어요! 관리자 검토 후에 공개돼요.') : ERR[res.error] || '올리지 못했어요.' });
        if (res.ok) sync(true);
      }
      return;
    }
    if (d.type === 'sg-clear') {
      const f = $('game-frame'); if (!f || e.source !== f.contentWindow || !d.id) return;
      const { data } = await rpc('sg_clear', { p_id: Number(d.id), p_ms: Math.round(Number(d.ms)) || 0 });
      if (data) f.contentWindow.postMessage({ type: 'sg-rank', data }, '*');
      return;
    }
    if (d.type !== 'sg-ready') return;
    if (pv && e.source === pv.contentWindow) return pv.contentWindow.postMessage({ type: 'sg-load', data: pvData.data, title: pvData.title }, '*');
    const gf = $('game-frame');
    if (gf && e.source === gf.contentWindow && d.id) { // 게임 목록에서 실행
      const { data } = await rpc('sg_get', { p_id: Number(d.id) });
      gf.contentWindow.postMessage(data && data.data ? { type: 'sg-load', data: data.data, title: data.title } : { type: 'sg-error', text: '공개가 끝났거나 없는 게임이에요.' }, '*');
    }
  });

  /* ---------- 스튜디오 화면 ---------- */
  function screen() {
    let s = $('sbx-scr-studio'); if (s) return s;
    s = document.createElement('section'); s.id = 'sbx-scr-studio'; s.className = 'screen sbx-scr hidden';
    s.style.cssText = 'max-width:none;display:flex;flex-direction:column;align-items:center;padding:28px 24px 48px 110px;box-sizing:border-box';
    s.innerHTML = '<div style="width:min(960px,100%);text-align:center"><h1 class="sbx-h">🧱 플록스랜드 스튜디오</h1><p class="sbx-sub">3D로 게임을 만들고, 검토를 받으면 게임 목록에 올라가요. 친구와 함께 할 수 있어요.</p><div id="sg-body" style="display:grid;gap:14px;text-align:left"></div></div>';
    document.body.appendChild(s); return s;
  }
  const grid = html => '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px">' + html + '</div>';
  const card = (attr, title, sub) => '<button type="button" class="sbx-card" ' + attr + ' style="text-align:left;justify-items:start"><b>' + title + '</b><small>' + sub + '</small></button>';
  const row = (title, sub, btns) => '<div class="sbx-row" style="align-items:center;flex-wrap:wrap"><span><b>' + title + '</b><br><small>' + sub + '</small></span><span style="display:flex;gap:6px;flex-wrap:wrap">' + btns + '</span></div>';
  const btn = (attr, text) => '<button type="button" ' + attr + ' style="padding:9px 12px;border-radius:10px;font-weight:800;cursor:pointer">' + text + '</button>';

  const badge = n => '<h3 style="margin:0">🏅 완주 배지</h3><p class="sbx-sub" id="sg-badge">완주한 게임 ' + n + '개 · ' + [[1, '🥉 첫 완주'], [5, '🥈 도전가'], [10, '🥇 정복자']].map(([need, name]) => (n >= need ? name : '🔒 ' + need + '개')).join(' · ') + '</p>';
  async function render() {
    screen(); const box = $('sg-body');
    let draft = null; try { draft = JSON.parse(localStorage.getItem(DRAFT)); } catch (e) { /* 없음 */ }
    const T = window.STUDIO.TEMPLATES;
    const top = '<h3 style="margin:0">✨ 만들기 · 예제로 시작</h3>' + grid((draft ? card('data-draft="1"', '📝 이어서 만들기', esc((draft.meta && draft.meta.title) || '저장하지 않은 게임')) : '') + T.map((t, i) => card('data-tpl="' + i + '"', t[0], t[1])).join(''));
    box.innerHTML = top + '<div id="sg-lists"><p class="sbx-sub">불러오는 중…</p></div>';
    box.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => openEditor({ template: Number(b.dataset.tpl) }));
    const dr = box.querySelector('[data-draft]'); if (dr) dr.onclick = () => openEditor({ draft: true });
    const admin = C().isAdmin();
    // 연결이 끊기거나 오래 걸리면 "불러오는 중"에 멈추지 않고 알려 줘요
    let res = null;
    try {
      res = await Promise.race([
        Promise.all([rpc('sg_mine'), admin ? rpc('sg_pending') : { data: [] }, admin ? rpc('sg_list') : { data: [] }, rpc('sg_badges')]),
        new Promise(r => setTimeout(() => r(null), 10000))
      ]);
    } catch (e) { res = null; }
    const L = $('sg-lists'); if (!L) return;
    if (!res || res[0].error) {
      L.innerHTML = '<p class="sbx-sub" style="margin:0">작품 목록을 불러오지 못했어요.</p>' + btn('data-retry="1"', '🔄 다시 불러오기');
      L.querySelector('[data-retry]').onclick = () => render();
      return;
    }
    const [mine, pend, pub, clears] = res;
    L.style.cssText = 'display:grid;gap:10px';
    L.innerHTML = (admin ? '<h3 style="margin:0">🔎 검토 대기 ' + list(pend.data).length + '개</h3>' + (list(pend.data).map(g => row(esc(g.title), '만든이 ' + esc(g.author_name) + ' · ' + esc(g.descr), btn('data-play="' + g.id + '"', '▶ 해 보기') + btn('data-ok="' + g.id + '"', '✅ 승인') + btn('data-no="' + g.id + '"', '↩ 반려'))).join('') || '<p class="sbx-sub">기다리는 게임이 없어요.</p>') +
        (list(pub.data).length ? '<h3 style="margin:0">🌍 공개 중인 게임</h3>' + list(pub.data).map(g => row(esc(g.title), '만든이 ' + esc(g.author_name) + ' · 플레이 ' + g.plays, btn('data-hide="' + g.id + '"', '⛔ 공개 중지'))).join('') : '') : '') +
      badge(Number(clears.data) || 0) +
      '<h3 style="margin:0">📦 내가 올린 게임</h3>' + (list(mine.data).map(g => row(esc(g.title), STATUS[g.status] + (g.note ? ' · ' + esc(g.note) : '') + ' · 플레이 ' + g.plays, btn('data-edit="' + g.id + '"', '✏️ 고치기') + btn('data-del="' + g.id + '"', '🗑 삭제'))).join('') || '<p class="sbx-sub">아직 올린 게임이 없어요.</p>');
    const get = async id => { const r = await rpc('sg_get', { p_id: Number(id) }); if (!r.data) U().toast('게임을 불러오지 못했어요.'); return r.data; };
    const review = async (id, ok, note) => { const r = await rpc('sg_review', { p_id: Number(id), p_ok: ok, p_note: note || '' }); U().toast(r.data === 'ok' ? (ok ? '✅ 게임 목록에 공개했어요' : '↩ 돌려보냈어요') : '처리하지 못했어요.'); await sync(true); render(); };
    L.querySelectorAll('[data-play]').forEach(b => b.onclick = async () => { const g = await get(b.dataset.play); if (g) preview(g.data, g.title); });
    L.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => review(b.dataset.ok, true));
    L.querySelectorAll('[data-no],[data-hide]').forEach(b => b.onclick = () => {
      const id = b.dataset.no || b.dataset.hide;
      U().modal('sg-note', '<b>돌려보내는 이유</b><input id="sg-why" maxlength="100" placeholder="예: 도착 지점에 갈 수 없어요" style="' + U().IN + '"><button type="button" id="sg-send" style="' + U().BTN + '">보내기</button><button type="button" id="sg-cancel" style="' + U().GH + '">취소</button>');
      $('sg-cancel').onclick = () => U().close('sg-note');
      $('sg-send').onclick = () => { const why = $('sg-why').value; U().close('sg-note'); review(id, false, why); };
    });
    L.querySelectorAll('[data-edit]').forEach(b => b.onclick = async () => {
      const g = await get(b.dataset.edit); if (!g) return;
      const go = () => openEditor({ id: Number(b.dataset.edit), data: g.data, title: g.title, desc: g.descr });
      if (g.status === 'approved' && !C().isAdmin() && !(await C().ask('고쳐서 다시 올리면 검토가 끝날 때까지 게임 목록에서 빠져요. 고칠까요?'))) return;
      go();
    });
    L.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!(await C().ask('이 게임을 지울까요? 되살릴 수 없어요.'))) return; await rpc('sg_delete', { p_id: Number(b.dataset.del) }); await sync(true); render(); });
  }

  function show() { screen().classList.remove('hidden'); render(); }
  setInterval(() => { sync().catch(() => {}); }, 3000);
  window.SABLOX_STUDIO = { show, openEditor, sync, screen };
})();
