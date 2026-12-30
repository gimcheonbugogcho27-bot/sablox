/* 안전·관리: 차단 · 채팅 끄기 · 보호자용 요약 · 지운 맵 되살리기 · 학급 규칙 · 맵 승인 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  let blocked = new Set(), loaded = false, chatOff = get('sablox_chat_off') === '1';
  const applyChat = () => {
    const b = $('btn-chat'); if (b) b.style.display = chatOff ? 'none' : '';
    if (chatOff && $('srv-chat')) $('srv-chat').classList.add('hidden');
  };
  const setChatOff = v => { chatOff = !!v; try { localStorage.setItem('sablox_chat_off', v ? '1' : '0'); } catch (e) { /* 무시 */ } applyChat(); };
  const hidden = (uid, admin) => (!!uid && blocked.has(uid)) || (chatOff && !admin);
  const BLOCK_ERR = { none: '그런 아이디가 없어요.', self: '나는 차단할 수 없어요.', teacher: '선생님은 차단할 수 없어요.', full: '100명까지 차단할 수 있어요.' };

  async function loadBlocks() {
    const { data } = await C().sb().rpc('block_list');
    blocked = new Set((Array.isArray(data) ? data : []).map(x => x.id));
    return Array.isArray(data) ? data : [];
  }
  async function block(uid, username, on) {
    const { data, error } = await C().sb().rpc('block_set', { p_id: uid || null, p_username: username || null, p_on: on });
    if (error || data !== 'ok') { U().toast(BLOCK_ERR[data] || '처리하지 못했어요.'); return false; }
    if (uid) { if (on) blocked.add(uid); else blocked.delete(uid); } else await loadBlocks();
    return true;
  }

  const head = (t, id) => '<div style="display:flex;justify-content:space-between;align-items:center"><b>' + t + '</b><button type="button" id="' + id + '" aria-label="닫기" style="' + U().GH + ';padding:6px 12px">×</button></div>';
  const line = (label, btn) => '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;background:#0003;border-radius:10px;padding:6px 10px"><span>' + label + '</span>' + btn + '</div>';
  const mini = (attr, text) => '<button type="button" ' + attr + ' style="' + U().GH + ';padding:6px 12px">' + text + '</button>';

  async function summaryText() {
    const { data: g } = await C().sb().rpc('my_growth');
    if (!g) return '기록을 불러오지 못했어요.';
    const d = Date.parse(g.today), week = (g.days || []).filter(x => d - Date.parse(x) < 7 * 86400000).length;
    return ['[FloxLand 활동 요약] ' + g.today, '최근 7일 중 게임한 날: ' + week + '일', '이번 달 게임한 날: ' + g.month_days + '일', '이번 달 해 본 게임: ' + g.month_games + '개', '만든 맵: ' + g.maps_made + '개', '칭찬 카드: 보냄 ' + g.cards_sent + '장 · 받음 ' + g.cards_got + '장', '※ 대화 내용과 친구 이름은 들어 있지 않아요.'].join('\n');
  }

  async function open() {
    const el = U().modal('sf-box', '<b>🛡 안전·관리</b><p>불러오는 중...</p>');
    const sb = C().sb(), admin = C().isAdmin();
    const [list, st, tr, pd] = await Promise.all([loadBlocks(), sb.rpc('safety_state'), sb.rpc('trash_list'), sb.rpc('map_pending')]);
    const s = st.data || {}, trash = Array.isArray(tr.data) ? tr.data : [], pend = Array.isArray(pd.data) ? pd.data : [];
    el.innerHTML = head('🛡 안전·관리', 'sf-x') +
      '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sf-chat"' + (chatOff ? ' checked' : '') + ' style="width:auto"> 내 화면에서 전체 채팅 끄기 (선생님 말은 말풍선·알림에 남아요)</label>' +
      '<b>🙈 차단·숨기기</b>' + (list.map(x => line(esc(x.name), mini('data-un="' + esc(x.id) + '"', '풀기'))).join('') || '<small>차단한 사람이 없어요.</small>') +
      '<div style="display:flex;gap:6px"><input id="sf-u" placeholder="친구 아이디" maxlength="30" style="' + U().IN + '">' + mini('id="sf-ub"', '차단') + '</div><small>차단하면 그 사람의 채팅이 안 보이고, 귓속말과 카드가 오가지 않아요.</small>' +
      (s.rules ? '<b>📜 우리 반 약속</b><div style="white-space:pre-wrap">' + esc(s.rules) + '</div>' : '') +
      '<b>👪 보호자에게 보여 줄 요약</b>' + mini('id="sf-sum"', '요약 만들기') + '<div id="sf-out" style="white-space:pre-wrap"></div>' +
      '<b>♻ 지운 맵 되살리기 (30일)</b>' + (trash.map(t => line(esc(t.title) + (admin ? ' <small>' + esc(t.author_name) + '</small>' : ''), mini('data-re="' + Number(t.id) + '"', '되살리기'))).join('') || '<small>지운 맵이 없어요.</small>') +
      (admin ? '<b>💬 방 채팅 기록</b>' + mini('id="sf-rc"', '최근 100개 보기') + '<div id="sf-rcl" style="max-height:200px;overflow:auto;font-size:12px;white-space:pre-wrap"></div>' : '') +
      (admin ? '<b>👩‍🏫 선생님 설정</b><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sf-rv"' + (s.map_review ? ' checked' : '') + ' style="width:auto"> 학생 맵은 승인한 뒤에 공개</label>' +
        '<textarea id="sf-rules" rows="4" maxlength="600" placeholder="학급 규칙 (비우면 동의 창이 뜨지 않아요)" style="' + U().IN + '">' + esc(s.rules || '') + '</textarea>' + mini('id="sf-save"', '저장') +
        '<b>⏳ 승인 기다리는 맵 ' + pend.length + '개</b>' + pend.map(m => line(esc(m.title) + ' <small>' + esc(m.author_name) + '</small>', mini('data-ok="' + Number(m.id) + '"', '승인'))).join('') + '<small>맵은 🗺 맵 만들기 목록에서 직접 해 보고 승인하거나 지울 수 있어요.</small>' : '');
    $('sf-x').onclick = () => U().close('sf-box');
    if ($('sf-rc')) $('sf-rc').onclick = async () => {
      const { data } = await C().sb().rpc('room_chat_admin');
      $('sf-rcl').textContent = (data || []).map(m => new Date(m.at).toLocaleString('ko-KR') + ' [' + m.room + '] ' + m.name + ': ' + m.body).join('\n') || '기록이 없어요.';
    };
    $('sf-chat').onchange = e => setChatOff(e.target.checked);
    el.querySelectorAll('[data-un]').forEach(b => b.onclick = async () => { if (await block(b.dataset.un, null, false)) open(); });
    $('sf-ub').onclick = async () => { const v = $('sf-u').value.trim(); if (v && await block(null, v, true)) { U().toast('🙈 차단했어요'); open(); } };
    $('sf-sum').onclick = async () => {
      const text = await summaryText(), out = $('sf-out'); out.textContent = text;
      const b = document.createElement('button'); b.type = 'button'; b.textContent = '📋 복사'; b.style.cssText = U().GH; b.onclick = async () => { try { await navigator.clipboard.writeText(text); U().toast('복사했어요'); } catch (e) { U().toast('길게 눌러 복사해 주세요'); } };
      out.append(document.createElement('br'), b);
    };
    el.querySelectorAll('[data-re]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await sb.rpc('trash_restore', { p_id: Number(b.dataset.re) }); U().toast(r.data === 'ok' ? '♻ 되살렸어요' : r.data === 'full' ? '맵이 30개라 되살릴 수 없어요.' : '되살리지 못했어요.'); open(); });
    el.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => { const r = await sb.rpc('map_approve', { p_id: Number(b.dataset.ok) }); U().toast(r.data === 'ok' ? '✅ 공개했어요' : '승인하지 못했어요.'); open(); });
    if (admin) $('sf-save').onclick = async () => { const r = await sb.rpc('safety_set', { p_map_review: $('sf-rv').checked, p_rules: $('sf-rules').value }); U().toast(r.data === 'ok' ? '저장했어요' : '저장하지 못했어요.'); if (r.data === 'ok') open(); };
  }

  async function askRules() {
    if (C().isAdmin()) return;
    const { data: s } = await C().sb().rpc('safety_state');
    if (!s || !s.rules || s.agreed) return;
    U().modal('sf-rules-ask', '<b>📜 우리 반 약속</b><div style="white-space:pre-wrap">' + esc(s.rules) + '</div><button type="button" id="sf-agree" style="' + U().BTN + '">지킬게요</button>');
    $('sf-agree').onclick = async () => { const r = await C().sb().rpc('rules_agree', { p_ver: s.rules_ver }); if (r.error) return U().toast('저장하지 못했어요.'); U().close('sf-rules-ask'); };
  }

  function mount() {
    applyChat();
    if (!window.SBX_UI || !window.SABLOX_CORE || !C().user()) return;
    if (!loaded) { loaded = true; loadBlocks().catch(() => {}); setTimeout(() => askRules().catch(() => {}), 1500); }
    const bar = $('season-bar'); if (!bar || $('sb-safety')) return;
    const b = document.createElement('button'); b.id = 'sb-safety'; b.textContent = '🛡 안전·관리'; b.style.cssText = U().BTN + ';padding:12px 16px;background:#475569;color:#fff'; b.onclick = open; bar.appendChild(b);
  }
  setInterval(mount, 1500);
  window.SABLOX_SAFETY = { open, hidden, block, askRules };
})();
