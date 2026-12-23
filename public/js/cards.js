/* 칭찬 카드 · 선물 포장 카드: 친구에게 정해진 말을 예쁘게 포장해 보내요 (로벅스는 오가지 않아요) */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MSGS = ['⭐ 정말 잘했어!', '🤝 도와줘서 고마워', '💪 끝까지 해낸 네가 멋져', '😊 친절하게 대해 줘서 고마워', '🎨 아이디어가 최고야', '👂 잘 들어 줘서 고마워', '🍀 응원할게!', '🎄 즐거운 겨울 보내!'];
  const WRAPS = [['빨강', '#b91c1c'], ['초록', '#15803d'], ['파랑', '#1d4ed8'], ['보라', '#7e22ce']];
  const chip = (on, attr, label, bg) => '<button type="button" ' + attr + ' aria-pressed="' + on + '" style="padding:10px 12px;border-radius:10px;font:inherit;font-weight:800;cursor:pointer;color:#fff;background:' + (bg || '#27306a') + ';border:3px solid ' + (on ? '#fde68a' : 'transparent') + '">' + label + '</button>';
  const head = t => '<div style="display:flex;justify-content:space-between;align-items:center"><b>' + t + '</b><button type="button" id="cd-x" aria-label="닫기" style="' + U().GH + ';padding:6px 12px">×</button></div>';
  const wire = () => { $('cd-x').onclick = () => U().close('cd-box'); };

  function send(friend) {
    let msg = 0, wrap = 0;
    const el = U().modal('cd-box', '');
    const paint = () => {
      el.innerHTML = head('💌 ' + esc(friend.display_name || friend.username) + '님에게 카드') +
        '<div style="display:grid;gap:6px">' + MSGS.map((m, i) => chip(i === msg, 'data-m="' + i + '"', m)).join('') + '</div>' +
        '<b>포장 색</b><div style="display:flex;gap:6px;flex-wrap:wrap">' + WRAPS.map((w, i) => chip(i === wrap, 'data-w="' + i + '"', '🎁 ' + w[0], w[1])).join('') + '</div>' +
        '<button type="button" id="cd-go" style="' + U().BTN + '">보내기</button><p id="cd-m" class="msg"></p>';
      wire();
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { msg = Number(b.dataset.m); paint(); });
      el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { wrap = Number(b.dataset.w); paint(); });
      $('cd-go').onclick = async () => {
        $('cd-go').disabled = true;
        const { data } = await C().sb().rpc('card_send', { p_to: friend.username, p_msg: msg, p_wrap: wrap });
        if (data === 'ok') { U().toast('💌 카드를 보냈어요!'); return U().close('cd-box'); }
        $('cd-go').disabled = false;
        $('cd-m').textContent = data === 'limit' ? '카드는 하루에 10장까지예요.' : data === 'not_friend' ? '친구에게만 보낼 수 있어요.' : '보내지 못했어요.';
      };
    };
    paint();
  }

  async function inbox() {
    const el = U().modal('cd-box', head('💌 카드함') + '<p>불러오는 중...</p>'); wire();
    const { data, error } = await C().sb().rpc('card_inbox');
    const list = Array.isArray(data) ? data : [];
    const card = c => '<div data-card="' + c.id + '" style="border-radius:14px;padding:12px;background:' + (WRAPS[c.wrap] || WRAPS[0])[1] + ';color:#fff;display:grid;gap:6px">' +
      '<small>' + esc(c.from_name) + '님이 보냄 · ' + new Date(c.created_at).toLocaleDateString('ko-KR') + '</small>' +
      (c.opened ? '<b style="font-size:17px">' + (MSGS[c.msg] || '') + '</b>' : '<button type="button" data-open="' + c.id + '" style="' + U().GH + ';color:#fff;border-color:#fff">🎁 포장 풀기</button>') + '</div>';
    el.innerHTML = head('💌 카드함') + (error ? '<p>불러오지 못했어요.</p>' : list.map(card).join('') || '<p>아직 받은 카드가 없어요. 친구 목록의 💌 카드로 먼저 보내 봐요.</p>');
    wire();
    el.querySelectorAll('[data-open]').forEach(b => b.onclick = async () => {
      const c = list.find(x => String(x.id) === b.dataset.open); c.opened = true;
      el.querySelector('[data-card="' + c.id + '"]').outerHTML = card(c);
      await C().sb().rpc('card_open', { p_id: c.id });
    });
  }

  function mount() {
    const bar = $('season-bar'); if (!bar || $('sb-cards') || !window.SBX_UI) return;
    const b = document.createElement('button'); b.id = 'sb-cards'; b.textContent = '💌 카드함'; b.style.cssText = U().BTN + ';padding:12px 16px;background:#be185d;color:#fff'; b.onclick = inbox; bar.appendChild(b);
  }
  setInterval(mount, 1500);
  window.SABLOX_CARDS = { send, inbox, MSGS };
})();
