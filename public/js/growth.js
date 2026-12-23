/* 나의 성장: 연속 출석 도장 · 첫 도전 · 착한 행동 배지 · 이번 달 보고서 · 저금 목표 · 활동 앨범 */
(function () {
  'use strict';
  const C = () => window.SABLOX_CORE, U = () => window.SBX_UI, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const day = s => Date.parse(s + 'T00:00:00Z') / 86400000;
  const weekend = n => [0, 6].includes(new Date(n * 86400000).getUTCDay());

  /* 연속 출석: 주말은 쉬어도 이어져요 */
  function streak(days, today) {
    const have = new Set((days || []).map(day));
    let d = day(today), n = 0;
    if (!have.has(d)) d--; // 오늘 아직 안 했으면 어제부터
    for (let i = 0; i < 400; i++, d--) { if (have.has(d)) n++; else if (!weekend(d)) break; }
    return n;
  }
  const BADGES = [
    ['🌱', '첫 걸음', '게임을 처음 해 봤어요', g => g.total_games >= 1],
    ['🧭', '도전가', '서로 다른 게임 5개에 도전', g => g.total_games >= 5],
    ['🚀', '탐험가', '서로 다른 게임 12개에 도전', g => g.total_games >= 12],
    ['📅', '꾸준이', '모두 10일 참여', g => g.total_days >= 10],
    ['🗺', '맵 제작자', '맵 1개 만들기', g => g.maps_made >= 1],
    ['💌', '마음 나눔', '칭찬 카드 3장 보내기', g => g.cards_sent >= 3],
    ['💖', '친절한 친구', '친구 3명에게 카드 받기', g => g.cards_from >= 3]
  ];
  const goalGet = () => { try { return Number(localStorage.getItem('sablox_save_goal')) || 0; } catch (e) { return 0; } };
  const robux = () => { const t = ($('robux') && $('robux').textContent) || ''; return t === '∞' ? Infinity : Number(t.replace(/\D/g, '')) || 0; };
  const gameName = k => { const b = k && document.querySelector('.game-card[data-key="' + String(k).replace(/[^\w-]/g, '') + '"] b'); return b ? b.textContent : k || '아직 없어요'; };

  async function open() {
    const el = U().modal('gr-box', '<b>📈 나의 성장</b><p>불러오는 중...</p>');
    const { data: g, error } = await C().sb().rpc('my_growth');
    const head = '<div style="display:flex;justify-content:space-between;align-items:center"><b>📈 나의 성장</b><button type="button" id="gr-x" aria-label="닫기" style="' + U().GH + ';padding:6px 12px">×</button></div>';
    if (error || !g) { el.innerHTML = head + '<p>불러오지 못했어요.</p>'; $('gr-x').onclick = () => U().close('gr-box'); return; }
    const n = streak(g.days, g.today), have = new Set((g.days || []).map(day)), t = day(g.today);
    const stamps = Array.from({ length: 14 }, (_, i) => { const d = t - 13 + i, x = new Date(d * 86400000); return '<div style="text-align:center;border-radius:8px;padding:6px 0;background:' + (have.has(d) ? '#15803d;color:#fff' : '#0003') + '"><small>' + (x.getUTCMonth() + 1) + '/' + x.getUTCDate() + '</small><br>' + (have.has(d) ? '✔' : '·') + '</div>'; }).join('');
    const earned = BADGES.filter(b => b[3](g));
    const lines = ['이번 달 참여한 날: ' + g.month_days + '일', '이번 달 해 본 게임: ' + g.month_games + '개', '가장 자주 한 게임: ' + gameName(g.month_top)];
    const album = ['함께한 날: ' + g.total_days + '일', '도전한 게임: ' + g.total_games + '개', '만든 맵: ' + g.maps_made + '개 · 클리어한 맵: ' + g.maps_cleared + '개', '주고받은 카드: ' + g.cards_sent + '장 · ' + g.cards_got + '장', '모은 배지: ' + (earned.map(b => b[0] + ' ' + b[1]).join(', ') || '아직 없어요')];
    const goal = goalGet(), money = robux(), pct = goal ? Math.min(100, Math.floor(money / goal * 100)) : 0;
    el.innerHTML = head +
      '<b>📅 연속 출석 ' + n + '일</b><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;font-size:12px">' + stamps + '</div><small>게임을 한 날에 도장이 찍혀요. 주말은 쉬어도 이어져요.</small>' +
      '<b>🏅 배지 ' + earned.length + ' / ' + BADGES.length + '</b><div style="display:grid;gap:4px">' + BADGES.map(b => '<div style="opacity:' + (b[3](g) ? 1 : .5) + '">' + b[0] + ' <b>' + b[1] + '</b> · <small>' + b[2] + (b[3](g) ? ' ✅' : '') + '</small></div>').join('') + '</div>' +
      '<b>🗓 이번 달 보고서</b><div>' + lines.map(esc).join('<br>') + '</div>' +
      '<b>🐷 로벅스 저금 목표</b><div style="display:flex;gap:6px"><input id="gr-goal" type="number" inputmode="numeric" min="0" max="1000000" placeholder="모으고 싶은 로벅스" value="' + (goal || '') + '" style="' + U().IN + '"><button type="button" id="gr-gs" style="' + U().GH + '">정하기</button></div>' +
      (goal ? '<div role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" style="height:18px;border-radius:9px;background:#0004;overflow:hidden"><div style="width:' + pct + '%;height:100%;background:#eab308"></div></div><small>' + (pct >= 100 ? '🎉 목표를 이뤘어요!' : pct + '% 모았어요') + '</small>' : '<small>목표는 이 기기에만 저장돼요. 로벅스는 따로 옮기지 않아요.</small>') +
      '<b>📔 활동 앨범</b><button type="button" id="gr-al" style="' + U().BTN + '">앨범 한 장 만들기 (그림 저장)</button><div id="gr-out"></div>';
    $('gr-x').onclick = () => U().close('gr-box');
    $('gr-gs').onclick = () => { const v = Math.floor(Number($('gr-goal').value)) || 0; try { localStorage.setItem('sablox_save_goal', String(Math.max(0, Math.min(1000000, v)))); } catch (e) { /* 무시 */ } open(); };
    $('gr-al').onclick = () => {
      const cv = document.createElement('canvas'); cv.width = 800; cv.height = 1000; const x = cv.getContext('2d');
      x.fillStyle = '#fffbeb'; x.fillRect(0, 0, 800, 1000); x.strokeStyle = '#1e3a8a'; x.lineWidth = 12; x.strokeRect(24, 24, 752, 952);
      x.fillStyle = '#1e1b4b'; x.textAlign = 'center'; x.font = '900 52px sans-serif'; x.fillText('나의 SABLOX 활동 앨범', 400, 130, 700);
      x.font = '700 34px sans-serif'; x.fillText(((($('me-name') && $('me-name').textContent) || '').trim() || '나') + ' · ' + g.today, 400, 200, 700);
      x.textAlign = 'left'; x.font = '600 32px sans-serif';
      let y = 290; album.forEach(line => { let cur = ''; line.split(' ').forEach(w => { if (x.measureText(cur + w).width > 660 && cur) { x.fillText(cur, 70, y); y += 46; cur = ''; } cur += w + ' '; }); x.fillText(cur, 70, y); y += 80; });
      const url = cv.toDataURL('image/png');
      $('gr-out').innerHTML = '<img alt="활동 앨범" style="width:100%;border-radius:10px"><a download="sablox-album.png" style="color:inherit;font-weight:900">💾 저장하기</a>';
      $('gr-out').querySelector('img').src = url; $('gr-out').querySelector('a').href = url;
    };
  }

  function mount() {
    const bar = $('season-bar'); if (!bar || $('sb-growth') || !window.SBX_UI) return;
    const b = document.createElement('button'); b.id = 'sb-growth'; b.textContent = '📈 나의 성장'; b.style.cssText = U().BTN + ';padding:12px 16px;background:#0369a1;color:#fff'; b.onclick = open; bar.appendChild(b);
  }
  setInterval(mount, 1500);
  window.SABLOX_GROWTH = { open, streak };
})();
