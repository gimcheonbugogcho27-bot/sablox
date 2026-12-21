/* 친구 기능: 귓속말(DM) · 파티 초대 · 친구 순위 · 안 읽은 알림 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI;
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = s => (window.I18N ? window.I18N.tr(s) : s);
  let poll = null, openWith = null, shownInv = new Set(), unreadMap = {};

  function dm(u) {
    const name = u.display_name || u.username; openWith = u.username;
    const el = U().modal('dm-box', '<div style="display:flex;justify-content:space-between;align-items:center"><b>💬 ' + esc(name) + '</b><button id="dm-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div><div id="dm-log" style="height:46vh;overflow:auto;display:grid;gap:6px;align-content:start;background:#0d1124;border-radius:12px;padding:8px"></div><div style="display:flex;gap:6px"><input id="dm-in" maxlength="200" placeholder="메시지 (200자)" autocomplete="off" style="' + U().IN + ';flex:1"><button id="dm-go" style="' + U().BTN + '">보내기</button></div><p id="dm-m" class="msg"></p><small style="opacity:.6">친구에게만 보낼 수 있고, 나쁜 말은 막혀요. 이상한 말을 들으면 🚩로 신고해요.</small>');
    const close = () => { openWith = null; clearInterval(t); U().close('dm-box'); };
    const load = async () => {
      const { data } = await C().sb().rpc('dm_thread', { p_username: u.username }); const log = $('dm-log'); if (!log) return;
      const atEnd = log.scrollTop + log.clientHeight >= log.scrollHeight - 30;
      log.innerHTML = (data || []).map(m => '<div data-id="' + m.id + '" title="눌러서 지우기" style="cursor:pointer;justify-self:' + (m.mine ? 'end' : 'start') + ';max-width:80%;background:' + (m.mine ? '#5b4bd6' : '#242b52') + ';padding:7px 11px;border-radius:14px;word-break:break-word;font-size:14px">' + esc((window.sbxClean || (x => x))(m.body)) + '</div>').join('') || '<small style="opacity:.6;text-align:center">첫 인사를 보내 보세요!</small>';
      if (atEnd || !log.dataset.f) { log.scrollTop = log.scrollHeight; log.dataset.f = 1; }
      if (!log.dataset.del) { log.dataset.del = 1; log.addEventListener('click', async e => { const el = e.target.closest('[data-id]'); if (!el) return; if (!confirm('이 메시지를 양쪽 화면에서 모두 지울까요?')) return; const r = await C().sb().rpc('dm_delete', { p_id: Number(el.dataset.id) }); if (r.error) return; load(); }); }
      delete unreadMap[u.username]; badge();
    };
    const send = async () => {
      const i = $('dm-in'), b = i.value.trim(); if (!b) return;
      const { data, error } = await C().sb().rpc('dm_send', { p_username: u.username, p_body: b });
      const m = $('dm-m');
      if (error || data === 'not_friend') return (m.textContent = '친구에게만 보낼 수 있어요.');
      if (data === 'badword') return (m.textContent = '나쁜 말이 들어 있어서 보낼 수 없어요.');
      if (data === 'slow') return (m.textContent = '너무 빨라요. 잠깐 쉬었다가 보내요.');
      m.textContent = ''; i.value = ''; load();
    };
    $('dm-x').onclick = close; $('dm-go').onclick = send; $('dm-in').onkeydown = e => { if (e.key === 'Enter') send(); };
    const t = setInterval(() => { if (!$('dm-box') || openWith !== u.username) return clearInterval(t); load(); }, 4000);
    load(); setTimeout(() => $('dm-in') && $('dm-in').focus(), 100);
  }

  function badge() {
    const n = Object.values(unreadMap).reduce((a, b) => a + b, 0), bd = $('fr-badge');
    document.querySelectorAll('[data-dmbtn]').forEach(b => { const c = unreadMap[b.dataset.dmbtn] || 0; b.textContent = c ? '💬 대화 ' + c : '💬 대화'; b.style.background = c ? '#ef4444' : ''; });
    const lb = $('sb-dm'); if (lb) lb.textContent = n ? '💬 ' + n : '💬';
    if (bd && n) { bd.classList.remove('hidden'); bd.textContent = bd.dataset.base ? Number(bd.dataset.base) + n : n; }
  }

  async function tick() {
    const lobby = $('lobby'); if (!lobby || lobby.classList.contains('hidden') || document.hidden) return;
    const sb = C().sb();
    const [u, p] = await Promise.all([sb.rpc('dm_unread'), sb.rpc('party_inbox')]);
    const prev = Object.assign({}, unreadMap); unreadMap = {};
    (u.data || []).forEach(r => { unreadMap[r.username] = Number(r.n); if (!(prev[r.username] >= Number(r.n)) && openWith !== r.username) U().toast('💬 ' + (r.display_name || r.username) + ': ' + r.last_body); });
    badge();
    (p.data || []).forEach(i => { if (shownInv.has(i.id)) return; shownInv.add(i.id); inviteCard(i); });
  }
  function inviteCard(i) {
    const g = (C().games() || []).find(x => x.key === i.game), title = g ? g.title : i.game;
    const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:60px;z-index:10000;background:#1f2650;border:1px solid #7c6cf0;border-radius:16px;padding:12px;display:grid;gap:8px;color:#fff;box-shadow:0 10px 30px #0008';
    d.innerHTML = '<b>📨 ' + esc(i.display_name || i.username) + '</b><div style="font-size:14px">' + esc(T('님이 같이 하자고 해요')) + ': <b>' + esc(T(title)) + '</b></div><div style="display:flex;gap:8px"><button class="a" style="' + U().BTN + '">▶ 같이 하기</button><button class="b" style="' + U().GH + '">나중에</button></div>';
    document.body.appendChild(d);
    const done = acc => { C().sb().rpc('party_respond', { p_id: i.id, p_accept: acc }); d.remove(); };
    d.querySelector('.a').onclick = () => { done(true); const f = (C().friends() || []).find(x => x.username === i.username); if (f && f.online && f.game === i.game) C().joinFriend(f); else C().launchKey(i.game); };
    d.querySelector('.b').onclick = () => done(false);
    setTimeout(() => d.isConnected && done(false), 30000);
  }

  async function invite() {
    const k = C().detailKey(); if (!k) return;
    const fr = (C().friends() || []);
    if (!fr.length) return U().toast('먼저 친구를 추가해 보세요!');
    const el = U().modal('inv-box', '<div style="display:flex;justify-content:space-between"><b>📨 같이 할 친구 고르기</b><button id="iv-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div>' + fr.map(f => '<button data-u="' + esc(f.username) + '" style="' + U().GH + ';text-align:left;display:flex;justify-content:space-between"><span>' + (f.online ? '🟢 ' : '⚪ ') + esc(f.display_name || f.username) + '</span><span>초대</span></button>').join(''));
    $('iv-x').onclick = () => U().close('inv-box');
    el.querySelectorAll('[data-u]').forEach(b => b.onclick = async () => {
      const { data } = await C().sb().rpc('party_invite', { p_username: b.dataset.u, p_game: k, p_room: '' });
      U().toast(data === 'ok' ? '📨 초대를 보냈어요!' : data === 'slow' ? '너무 빨라요. 잠깐 쉬어요.' : '초대하지 못했어요.');
      if (data === 'ok') U().close('inv-box');
    });
  }

  async function rank() {
    const el = U().modal('rk-box', '<b>🏆 친구 순위</b><p>불러오는 중...</p>');
    const { data } = await C().sb().rpc('friend_rank');
    const medal = ['🥇', '🥈', '🥉'];
    el.innerHTML = '<div style="display:flex;justify-content:space-between"><b>🏆 친구 순위</b><button id="rk-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div><small style="opacity:.7">로벅스 많은 순 · ⭐ 스피드 드로우 별</small>' +
      ((data || []).map((r, i) => '<div style="display:flex;gap:8px;align-items:center;background:' + (r.me ? '#2b2f66' : '#12162c') + ';border-radius:12px;padding:9px 12px"><span style="width:28px">' + (medal[i] || (i + 1)) + '</span><b style="flex:1">' + esc(r.display_name || r.username) + (r.me ? ' (나)' : '') + '</b><span>R$ ' + Number(r.robux).toLocaleString() + '</span><span style="opacity:.8">⭐' + r.sd_stars + '</span></div>').join('') || '<p>친구가 없어요.</p>');
    $('rk-x').onclick = () => U().close('rk-box');
  }

  window.SABLOX_SOCIAL = {
    dm, rank, invite,
    start() { if (poll) return; poll = setInterval(tick, 6000); setTimeout(tick, 1500); },
    mountDetail() {
      const play = $('gd-play'); if (!play || $('gd-invite')) return;
      const b = document.createElement('button'); b.id = 'gd-invite'; b.type = 'button'; b.className = 'ghost'; b.textContent = '📨 친구 초대'; b.onclick = invite;
      play.parentNode.insertBefore(b, play.nextSibling);
    },
    mountFriends() {
      const box = $('friends-box'); if (!box || $('fr-rank')) return;
      const x = $('fr-close'); const b = document.createElement('button'); b.id = 'fr-rank'; b.className = 'ghost'; b.textContent = '🏆 순위'; b.onclick = rank; x.parentNode.insertBefore(b, x);
    }
  };
})();
