/* 루비 거래소: 아이템 경매 · 친구와 교환 · 제안함 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI, AV = () => window.SABLOX_AV;
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ID = 'mk-box';
  const ERR = {
    login: '로그인이 필요해요.', admin: '관리자 계정은 거래할 수 없어요.', nouser: '그런 친구가 없어요.', not_friend: '친구끼리만 거래할 수 있어요.',
    robux_range: '루비는 0~5,000 사이로 적어 주세요.', too_many: '아이템은 5개까지, 경매는 3개까지 올릴 수 있어요.', empty: '주고받을 것을 골라 주세요.',
    nothing_given: '내가 줄 것도 하나는 있어야 해요.', dup: '같은 아이템이 겹쳤어요.', not_yours: '내가 가진 아이템이 아니에요.', not_theirs: '친구가 가진 아이템이 아니에요.',
    too_many_pending: '보낸 제안이 너무 많아요. 몇 개를 취소해 주세요.', slow: '잠깐 쉬었다가 다시 해요.', gone: '이미 끝난 거래예요.', giver_missing: '상대가 그 아이템을 더 이상 갖고 있지 않아요.',
    already_owned: '이미 가진 아이템이에요.', you_missing: '내가 그 아이템을 갖고 있지 않아요.', giver_has: '상대가 이미 그 아이템을 갖고 있어요.', giver_poor: '상대 루비가 부족해요.',
    you_poor: '내 루비가 부족해요.', hours: '시간을 다시 골라 주세요.', price_range: '가격은 50~20,000 루비 사이예요.', ended: '이미 끝난 경매예요.', own: '내 경매에는 입찰할 수 없어요.',
    already_leading: '이미 내가 가장 높은 입찰자예요.', poor: '루비가 부족해요.', has_bid: '입찰이 있어서 취소할 수 없어요.'
  };
  const errText = r => r && r.indexOf('low:') === 0 ? '최소 ♦ ' + Number(r.slice(4)).toLocaleString('ko-KR') + ' 이상으로 입찰해 주세요.' : (ERR[r] || '실패했어요: ' + r);
  const R = n => '♦ ' + Number(n || 0).toLocaleString('ko-KR');
  let tab = 'auc', timer = null, pendingN = 0, seen = new Set(), tradables = null;

  function info(id) {
    const [k, d] = String(id).split('.'), cat = AV() && AV().CATS.find(c => c.key === k), des = cat && cat.designs[Number(d)];
    return { icon: cat ? cat.icon : '🎁', cat: cat ? cat.label : '', name: des ? des.name : id };
  }
  const chip = (id, extra) => { const i = info(id); return '<span style="display:inline-flex;gap:4px;align-items:center;background:#12162c;border:1px solid #2c3566;border-radius:10px;padding:4px 8px;font-size:13px">' + i.icon + ' ' + esc(i.name) + (extra || '') + '</span>'; };
  const left = t => { const s = Math.max(0, Math.floor((new Date(t) - Date.now()) / 1000)); return s >= 3600 ? Math.floor(s / 3600) + '시간 ' + Math.floor(s % 3600 / 60) + '분' : s >= 60 ? Math.floor(s / 60) + '분 ' + (s % 60) + '초' : s + '초'; };
  async function refreshBal() { const { data } = await C().sb().from('profiles').select('robux').eq('id', C().user().id).single(); if (data) C().setBalance(data.robux); }
  const sb = () => C().sb();

  function shell(body) {
    const el = U().modal(ID, '<div style="display:flex;justify-content:space-between;align-items:center"><b>🏪 루비 거래소</b><button id="mk-x" style="' + U().GH + ';padding:6px 12px">닫기</button></div>' +
      '<div style="display:flex;gap:6px">' + [['auc', '🔨 경매'], ['tr', '🤝 교환'], ['in', '📥 제안함' + (pendingN ? ' ' + pendingN : '')]].map(t => '<button data-t="' + t[0] + '" style="' + (tab === t[0] ? U().BTN : U().GH) + ';flex:1;padding:8px 4px">' + t[1] + '</button>').join('') + '</div>' +
      '<div style="font-size:12px;opacity:.75">경매 판매 수수료 10% · 교환은 친구끼리만 · 상점에서 산 아이템만 거래돼요</div><div id="mk-body">' + body + '</div>');
    $('mk-x').onclick = () => { clearInterval(timer); U().close(ID); };
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; render(); });
    return el;
  }
  function render() { clearInterval(timer); shell('<p>불러오는 중...</p>'); ({ auc, tr, in: inbox })[tab](); }
  async function open() {
    tradables = null; render();
  }

  /* ---------- 경매 ---------- */
  async function auc() {
    const [l, mine] = await Promise.all([sb().rpc('auction_list'), sb().rpc('my_tradables')]);
    if (tab !== 'auc') return;
    const list = l.data || []; tradables = mine.data || [];
    const own = list.filter(a => a.mine), other = list.filter(a => !a.mine);
    const card = a => '<div style="background:#242b52;border-radius:12px;padding:10px;display:grid;gap:6px">' +
      '<div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap">' + chip(a.item_id) + '<span style="font-size:12px;opacity:.8">⏳ <span data-end="' + a.ends_at + '">' + left(a.ends_at) + '</span></span></div>' +
      '<div style="font-size:13px">' + (a.current_bid ? '현재 <b>' + R(a.current_bid) + '</b> · ' + esc(a.bidder_name) + (a.i_lead ? ' (나!)' : '') : '시작가 <b>' + R(a.start_price) + '</b> · 입찰 없음') + ' <span style="opacity:.6">· 판매 ' + esc(a.seller_name) + '</span></div>' +
      (a.mine ? (a.current_bid ? '<div style="font-size:12px;opacity:.7">입찰이 있어서 취소할 수 없어요</div>' : '<button data-cancel="' + a.id + '" style="' + U().GH + '">경매 취소</button>')
        : '<div style="display:flex;gap:6px"><input data-bidin="' + a.id + '" type="number" inputmode="numeric" placeholder="' + R(a.current_bid ? a.current_bid + Math.max(10, Math.ceil(a.current_bid * 0.05)) : a.start_price) + ' 이상" style="' + U().IN + ';flex:1"><button data-bid="' + a.id + '" style="' + U().BTN + '">입찰</button></div>') + '</div>';
    const opts = tradables.map(t => '<option value="' + esc(t.item_id) + '">' + esc(info(t.item_id).icon + ' ' + info(t.item_id).name) + ' (상점가 ' + t.price + ')</option>').join('');
    $('mk-body').innerHTML = '<div style="display:grid;gap:8px">' +
      (other.length ? other.map(card).join('') : '<div style="display:grid;gap:6px;justify-items:start"><p style="opacity:.8;margin:0;word-break:keep-all">지금 열린 경매가 없어요.<br>아래에서 첫 경매를 열어 볼까요?</p><div style="display:flex;gap:6px;flex-wrap:wrap"><button data-go="avatar" style="' + U().GH + '">👕 아바타에서 아이템 보기</button></div></div>') +
      (own.length ? '<b style="margin-top:4px">내가 올린 경매</b>' + own.map(card).join('') : '') +
      '<b style="margin-top:6px">➕ 내 아이템 경매에 올리기</b>' +
      (tradables.length ? '<select id="ac-it" style="' + U().IN + '">' + opts + '</select><div style="display:flex;gap:6px"><input id="ac-p" type="number" inputmode="numeric" min="50" max="20000" placeholder="시작가 (50~20,000)" style="' + U().IN + ';flex:1"><select id="ac-h" style="' + U().IN + ';width:90px"><option value="1">1시간</option><option value="6">6시간</option><option value="24">24시간</option></select></div><button id="ac-go" style="' + U().BTN + '">경매 올리기</button>' : '<p style="opacity:.8">거래할 수 있는 아이템이 없어요. (상점에서 산 아이템만 가능해요)</p>') +
      '<p id="mk-m" class="msg"></p></div>';
    const msg = t => { const m = $('mk-m'); if (m) m.textContent = t; };
    document.querySelectorAll('[data-go="avatar"]').forEach(b => b.onclick = () => { const a = $('btn-avatar'); if (a) a.click(); });
    document.querySelectorAll('[data-bid]').forEach(b => b.onclick = async () => {
      const v = Number(document.querySelector('[data-bidin="' + b.dataset.bid + '"]').value); b.disabled = true;
      const { data, error } = await sb().rpc('auction_bid', { p_id: Number(b.dataset.bid), p_amount: v });
      if (error) { b.disabled = false; return msg('실패했어요.'); }
      if (data !== 'ok') { b.disabled = false; return msg(errText(data)); }
      U().toast('🔨 입찰했어요!'); refreshBal(); auc();
    });
    document.querySelectorAll('[data-cancel]').forEach(b => b.onclick = async () => { const { data } = await sb().rpc('auction_cancel', { p_id: Number(b.dataset.cancel) }); if (data !== 'ok') return msg(errText(data)); U().toast('경매를 취소했어요.'); auc(); });
    if ($('ac-go')) $('ac-go').onclick = async () => {
      const it = $('ac-it').value, p = Number($('ac-p').value), h = Number($('ac-h').value);
      if (!(p >= 50 && p <= 20000)) return msg(errText('price_range'));
      if (!confirm(info(it).name + ' 을(를) 경매에 올릴까요? 올리는 동안 내 아이템 목록에서 빠져요.')) return;
      const { data } = await sb().rpc('auction_create', { p_item: it, p_start: p, p_hours: h });
      if (data !== 'ok') return msg(errText(data)); U().toast('🔨 경매를 열었어요!'); auc();
    };
    timer = setInterval(() => { if (!$(ID) || $(ID).style.display === 'none') return clearInterval(timer); document.querySelectorAll('[data-end]').forEach(s => { s.textContent = left(s.dataset.end); }); }, 1000);
  }

  /* ---------- 교환 ---------- */
  async function tr() {
    const fr = (C().friends() || []).filter(f => f.username);
    if (tab !== 'tr') return;
    if (!fr.length) { $('mk-body').innerHTML = '<p>친구가 있어야 교환할 수 있어요. 먼저 친구를 추가해 봐요.</p>'; return; }
    $('mk-body').innerHTML = '<div style="display:grid;gap:8px"><b>누구와 교환할까요?</b><select id="tr-f" style="' + U().IN + '"><option value="">친구 고르기</option>' + fr.map(f => '<option value="' + esc(f.username) + '">' + esc(f.display_name || f.username) + '</option>').join('') + '</select><div id="tr-d"></div></div>';
    $('tr-f').onchange = async () => {
      const u = $('tr-f').value; if (!u) { $('tr-d').innerHTML = ''; return; }
      $('tr-d').innerHTML = '<p>불러오는 중...</p>';
      const [a, b] = await Promise.all([sb().rpc('my_tradables'), sb().rpc('friend_tradables', { p_username: u })]);
      const mine = a.data || [], theirs = b.data || [];
      const list = (arr, name) => arr.length ? '<div style="display:grid;gap:4px;max-height:150px;overflow:auto">' + arr.map(t => '<label style="display:flex;gap:6px;align-items:center;font-size:14px"><input type="checkbox" data-' + name + '="' + esc(t.item_id) + '"> ' + esc(info(t.item_id).icon + ' ' + info(t.item_id).name) + ' <span style="opacity:.6;font-size:12px">(' + t.price + ')</span></label>').join('') + '</div>' : '<div style="font-size:13px;opacity:.7">거래할 아이템이 없어요</div>';
      $('tr-d').innerHTML = '<div style="display:grid;gap:8px"><b>내가 줄 것</b>' + list(mine, 'give') + '<input id="tr-gr" type="number" inputmode="numeric" min="0" max="5000" placeholder="내가 줄 루비 (0~5,000)" style="' + U().IN + '">' +
        '<b>받고 싶은 것</b>' + list(theirs, 'want') + '<input id="tr-wr" type="number" inputmode="numeric" min="0" max="5000" placeholder="받을 루비 (0~5,000)" style="' + U().IN + '">' +
        '<button id="tr-go" style="' + U().BTN + '">제안 보내기</button><p id="mk-m" class="msg"></p></div>';
      $('tr-go').onclick = async () => {
        const give = [...document.querySelectorAll('[data-give]:checked')].map(x => x.dataset.give), want = [...document.querySelectorAll('[data-want]:checked')].map(x => x.dataset.want);
        const rb = id => Number($(id).value) || 0;
        if (!confirm('이 내용으로 제안을 보낼까요?\n줄 아이템 ' + give.length + '개 · 루비 ' + rb('tr-gr') + '\n받을 아이템 ' + want.length + '개 · 루비 ' + rb('tr-wr'))) return;
        const { data } = await sb().rpc('trade_offer', { p_to: u, p_give: give, p_give_robux: Number($('tr-gr').value) || 0, p_want: want, p_want_robux: Number($('tr-wr').value) || 0 });
        if (data !== 'ok') return ($('mk-m').textContent = errText(data));
        U().toast('🤝 제안을 보냈어요! 친구가 받으면 교환돼요.'); tab = 'in'; render();
      };
    };
  }

  /* ---------- 제안함 ---------- */
  const side = (items, rb) => (items || []).map(i => chip(i)).join(' ') + (rb ? ' <b>' + R(rb) + '</b>' : '') || '<i style="opacity:.6">없음</i>';
  async function inbox() {
    const { data } = await sb().rpc('trade_inbox'); if (tab !== 'in') return;
    const rows = data || []; pendingN = rows.filter(r => !r.mine).length; badge();
    const recv = rows.filter(r => !r.mine), sent = rows.filter(r => r.mine);
    $('mk-body').innerHTML = '<div style="display:grid;gap:8px"><b style="font-size:13px">📥 받은 제안</b>' + (recv.length ? recv.map(r => '<div style="background:#242b52;border-radius:12px;padding:10px;display:grid;gap:6px">' +
      '<div style="font-size:13px;opacity:.85">' + (r.mine ? '내가 ' + esc(r.other_name) + '에게 보낸 제안' : esc(r.other_name) + '님의 제안') + '</div>' +
      '<div style="font-size:13px">' + (r.mine ? '내가 줌' : '받음') + ': ' + (side(r.give_items, r.give_robux) || '없음') + '</div>' +
      '<div style="font-size:13px">' + (r.mine ? '받고 싶음' : '내가 줌') + ': ' + (side(r.want_items, r.want_robux) || '없음') + '</div>' +
      (r.mine ? '<button data-c="' + r.id + '" style="' + U().GH + '">제안 취소</button>' : '<div style="display:flex;gap:6px"><button data-a="' + r.id + '" style="' + U().BTN + ';flex:1">받아들이기</button><button data-d="' + r.id + '" style="' + U().GH + ';flex:1">거절</button></div>') + '</div>').join('') : '<p style="opacity:.8;margin:0">받은 제안이 없어요.</p>') + '<b style="font-size:13px;margin-top:6px">📤 보낸 제안</b>' + (sent.length ? sent.map(r => '<div style="background:#242b52;border-radius:12px;padding:10px;display:grid;gap:6px">' + '<div style="font-size:13px;opacity:.85">내가 ' + esc(r.other_name) + '에게 보낸 제안</div>' + '<div style="font-size:13px">내가 줌: ' + (side(r.give_items, r.give_robux) || '없음') + '</div>' + '<div style="font-size:13px">받고 싶음: ' + (side(r.want_items, r.want_robux) || '없음') + '</div>' + '<button data-c="' + r.id + '" style="' + U().GH + '">제안 취소</button></div>').join('') : '<p style="opacity:.8;margin:0">보낸 제안이 없어요.</p>') + '<p id="mk-m" class="msg"></p></div>';
    const act = async (fn, args, ok) => { const { data: r } = await sb().rpc(fn, args); const good = ['ok', 'declined'].includes(r); if (!good) { $('mk-m').textContent = errText(r); return; } U().toast(ok(r)); refreshBal(); inbox(); };
    document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => confirm('교환을 받아들일까요? 받아들이면 되돌릴 수 없어요.') && act('trade_respond', { p_id: Number(b.dataset.a), p_accept: true }, () => '🤝 교환 완료!'));
    document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => act('trade_respond', { p_id: Number(b.dataset.d), p_accept: false }, () => '거절했어요.'));
    document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => act('trade_cancel', { p_id: Number(b.dataset.c) }, () => '취소했어요.'));
  }

  /* ---------- 알림 ---------- */
  function badge() { const b = $('sb-market'); if (b) b.textContent = '🏪 거래소' + (pendingN ? ' (' + pendingN + ')' : ''); }
  async function tick() {
    const lobby = $('lobby'); if (!lobby || lobby.classList.contains('hidden') || document.hidden || !C() || !C().user()) return;
    const { data } = await sb().rpc('trade_inbox'); if (!data) return;
    const inc = data.filter(r => !r.mine); pendingN = inc.length; badge();
    inc.forEach(r => { if (seen.has(r.id)) return; seen.add(r.id); U().toast('🤝 ' + r.other_name + '님이 교환을 제안했어요! 거래소 → 제안함'); });
  }
  function mount() {
    const bar = $('season-bar'); if (!bar || $('sb-market')) return;
    const b = document.createElement('button'); b.id = 'sb-market'; b.textContent = '🏪 거래소'; b.style.cssText = U().BTN + ';padding:12px 16px;background:#b45309'; b.onclick = open; bar.appendChild(b);
  }
  setInterval(mount, 1500); setInterval(tick, 15000); setTimeout(tick, 4000);
})();
