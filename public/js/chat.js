/* 채팅 메뉴: 친구와 1:1 대화, 친구끼리만 가능한 그룹 채팅 만들기·목록·나가기 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clean = t => (window.sbxClean ? window.sbxClean(t) : t);
  let roomTimer = null;
  const sb = () => C().sb();
  const toast = m => U().toast(m);
  const ERR = { badword: '나쁜 말이 들어 있어서 보낼 수 없어요.', slow: '너무 빨라요. 잠깐 쉬었다가 보내요.', full: '그룹은 최대 8명까지예요.', friends_only: '친구만 초대할 수 있어요.', not_member: '이 그룹의 멤버가 아니에요.', 'too many rooms': '그룹은 최대 10개까지 만들 수 있어요.', 'too many members': '한 그룹에는 친구를 최대 7명까지 넣을 수 있어요.', 'pick friends': '친구를 한 명 이상 고르세요.', 'friends only': '친구끼리만 그룹을 만들 수 있어요.' };
  const errText = e => { const m = String((e && e.message) || e || ''); const k = Object.keys(ERR).find(x => m.indexOf(x) >= 0); return k ? ERR[k] : '처리하지 못했어요: ' + m; };

  async function friends() {
    const { data, error } = await sb().rpc('friend_list');
    if (error) throw error;
    return (data || []).filter(x => x.rel === 'friend');
  }

  // 1) 1:1 대화: 친구 목록에서 고르면 기존 귓속말(DM) 창을 열어요
  async function dmPick() {
    let list; try { list = await friends(); } catch (e) { return toast('친구 목록을 불러오지 못했어요'); }
    if (!list.length) return toast('먼저 친구를 추가해 주세요');
    const rows = list.map(u => '<button type="button" data-u="' + esc(u.username) + '" style="' + U().GH + ';text-align:left;display:flex;justify-content:space-between;gap:8px"><span>' + esc(u.display_name || u.username) + '</span><small style="opacity:.6">@' + esc(u.username) + '</small></button>').join('');
    const el = U().modal('chat-dm-pick', '<div style="display:flex;justify-content:space-between;align-items:center"><b>💬 1:1 대화 · 친구 고르기</b><button id="cdp-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div><div style="display:grid;gap:6px">' + rows + '</div>');
    $('cdp-x').onclick = () => U().close('chat-dm-pick');
    el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => {
      const u = list.find(x => x.username === b.dataset.u); U().close('chat-dm-pick');
      if (u && window.SABLOX_SOCIAL) window.SABLOX_SOCIAL.dm(u);
    });
  }

  // 2) 그룹 만들기: 친구를 골라 이름을 붙여요
  async function newGroup() {
    let list; try { list = await friends(); } catch (e) { return toast('친구 목록을 불러오지 못했어요'); }
    if (list.length < 1) return toast('그룹은 친구끼리만 만들 수 있어요. 먼저 친구를 추가해 주세요');
    const boxes = list.map(u => '<label style="display:flex;gap:8px;align-items:center;padding:6px 8px;background:#0d1124;border-radius:10px"><input type="checkbox" data-u="' + esc(u.username) + '" style="width:auto"> ' + esc(u.display_name || u.username) + ' <small style="opacity:.6">@' + esc(u.username) + '</small></label>').join('');
    const el = U().modal('chat-group-new', '<div style="display:flex;justify-content:space-between;align-items:center"><b>👥 새 그룹 만들기</b><button id="cgn-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div><input id="cgn-name" maxlength="20" placeholder="그룹 이름 (20자)" autocomplete="off" style="' + U().IN + '"><small style="opacity:.7">함께할 친구를 골라 주세요 (최대 7명)</small><div id="cgn-list" style="display:grid;gap:6px;max-height:40vh;overflow:auto">' + boxes + '</div><p id="cgn-m" class="msg"></p><button id="cgn-go" style="' + U().BTN + '">만들기</button>');
    $('cgn-x').onclick = () => U().close('chat-group-new');
    $('cgn-go').onclick = async () => {
      const name = $('cgn-name').value.trim(); const picked = [...el.querySelectorAll('input[data-u]:checked')].map(i => i.dataset.u);
      const m = $('cgn-m');
      if (!name) return (m.textContent = '그룹 이름을 적어 주세요.');
      if (!picked.length) return (m.textContent = '친구를 한 명 이상 고르세요.');
      if (picked.length > 7) return (m.textContent = '최대 7명까지 고를 수 있어요.');
      const { data: rid, error } = await sb().rpc('room_create', { p_name: name, p_usernames: picked });
      if (error) return (m.textContent = errText(error));
      U().close('chat-group-new'); toast('👥 그룹을 만들었어요'); openRoom(rid, name);
    };
  }

  // 3) 그룹 채팅 목록
  async function groupList() {
    const { data, error } = await sb().rpc('room_list');
    if (error) return toast('그룹 목록을 불러오지 못했어요');
    const rows = (data || []).map(r => '<button type="button" data-r="' + r.id + '" data-n="' + esc(r.name) + '" style="' + U().GH + ';text-align:left;display:grid;gap:2px"><b>👥 ' + esc(r.name) + ' <small style="opacity:.6">· ' + r.members + '명</small></b><small style="opacity:.7">' + esc(clean(r.last_body || '아직 메시지가 없어요')).slice(0, 60) + '</small></button>').join('');
    const el = U().modal('chat-group-list', '<div style="display:flex;justify-content:space-between;align-items:center"><b>👥 내 그룹 채팅</b><button id="cgl-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div><div style="display:grid;gap:6px">' + (rows || '<small style="opacity:.7">아직 그룹이 없어요. "그룹 만들기"로 친구와 함께 만들어 보세요.</small>') + '</div>');
    $('cgl-x').onclick = () => U().close('chat-group-list');
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { U().close('chat-group-list'); openRoom(Number(b.dataset.r), b.dataset.n); });
  }

  // 그룹 대화창
  function openRoom(rid, name) {
    const el = U().modal('chat-room', '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><b>👥 ' + esc(name) + '</b><span style="display:flex;gap:6px"><button id="cr-mem" style="' + U().GH + ';padding:6px 10px">👥 멤버</button><button id="cr-leave" style="' + U().GH + ';padding:6px 10px;color:#f87171;border-color:#f87171">🚪 나가기</button><button id="cr-x" style="' + U().GH + ';padding:6px 10px">닫기</button></span></div><div id="cr-log" style="height:44vh;overflow:auto;display:grid;gap:6px;align-content:start;background:#0d1124;border-radius:12px;padding:8px"></div><div style="display:flex;gap:6px"><input id="cr-in" maxlength="200" placeholder="메시지 (200자)" autocomplete="off" style="' + U().IN + ';flex:1"><button id="cr-go" style="' + U().BTN + '">보내기</button></div><p id="cr-m" class="msg"></p><small style="opacity:.6">그룹에 있는 친구에게만 보여요. 나쁜 말은 막혀요.</small>');
    const close = () => { clearInterval(roomTimer); roomTimer = null; U().close('chat-room'); };
    const load = async () => {
      const { data, error } = await sb().rpc('room_thread', { p_room: rid }); const log = $('cr-log'); if (!log || error) return;
      const atEnd = log.scrollTop + log.clientHeight >= log.scrollHeight - 30;
      log.innerHTML = (data || []).map(m => '<div style="justify-self:' + (m.mine ? 'end' : 'start') + ';max-width:80%;background:' + (m.mine ? '#5b4bd6' : '#242b52') + ';padding:7px 11px;border-radius:14px;word-break:break-word;font-size:14px"><small style="opacity:.75;display:block">' + esc(m.name) + '</small>' + esc(clean(m.body)) + '</div>').join('') || '<small style="opacity:.6;text-align:center">첫 인사를 보내 보세요!</small>';
      if (atEnd || !log.dataset.f) { log.scrollTop = log.scrollHeight; log.dataset.f = 1; }
    };
    const send = async () => {
      const i = $('cr-in'), b = i.value.trim(); if (!b) return;
      const { data, error } = await sb().rpc('room_send', { p_room: rid, p_body: b });
      const m = $('cr-m');
      if (error) return (m.textContent = errText(error));
      if (data !== 'ok') return (m.textContent = errText(data));
      m.textContent = ''; i.value = ''; load();
    };
    $('cr-x').onclick = close; $('cr-go').onclick = send;
    $('cr-in').onkeydown = e => { if (e.key === 'Enter') send(); };
    $('cr-mem').onclick = () => members(rid, name, load);
    $('cr-leave').onclick = async () => {
      if (!confirm('이 그룹에서 나갈까요? 나가면 대화 내용을 더 볼 수 없어요.')) return;
      const { error } = await sb().rpc('room_leave', { p_room: rid });
      if (error) return toast('나가지 못했어요');
      close(); toast('그룹에서 나갔어요');
    };
    clearInterval(roomTimer); roomTimer = setInterval(() => { if (!$('chat-room') || $('chat-room').style.display === 'none') return clearInterval(roomTimer); load(); }, 4000);
    load(); setTimeout(() => $('cr-in') && $('cr-in').focus(), 100);
  }

  // 멤버 보기 · 친구 초대
  async function members(rid, name, reload) {
    const { data } = await sb().rpc('room_members', { p_room: rid });
    const names = (data || []).map(m => esc(m.display_name || m.username) + ' <small style="opacity:.6">@' + esc(m.username) + '</small>' + (m.is_me ? ' <small>(나)</small>' : '')).join('<br>');
    let fr = []; try { fr = (await friends()).filter(f => !(data || []).some(m => m.username === f.username)); } catch (e) { /* 무시 */ }
    const addRows = fr.map(u => '<button type="button" data-u="' + esc(u.username) + '" style="' + U().GH + ';text-align:left">➕ ' + esc(u.display_name || u.username) + '</button>').join('') || '<small style="opacity:.7">초대할 수 있는 친구가 없어요</small>';
    const el = U().modal('chat-members', '<div style="display:flex;justify-content:space-between;align-items:center"><b>👥 ' + esc(name) + ' · 멤버</b><button id="cm-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div><div style="line-height:1.9">' + names + '</div><b style="font-size:13px;opacity:.8">친구 초대</b><div style="display:grid;gap:6px">' + addRows + '</div><p id="cm-m" class="msg"></p>');
    $('cm-x').onclick = () => U().close('chat-members');
    el.querySelectorAll('[data-u]').forEach(b => b.onclick = async () => {
      const u = fr.find(x => x.username === b.dataset.u);
      const { data: r, error } = await sb().rpc('room_add', { p_room: rid, p_username: b.dataset.u });
      if (error || r !== 'ok') return ($('cm-m').textContent = errText(error || r));
      toast((u ? (u.display_name || u.username) : '친구') + '님을 초대했어요'); U().close('chat-members'); reload && reload();
    });
  }

  window.SABLOX_CHAT = { dmPick, newGroup, groupList };
})();
