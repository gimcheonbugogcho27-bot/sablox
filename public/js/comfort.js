/* 편의 설정: 글자 크기 · 색 구분 보조 · 읽어 주기 · 놀이 시간 알림 · 새 기능 둘러보기 */
(function () {
  const $ = id => document.getElementById(id);
  const get = (k, d) => { try { return localStorage.getItem('sablox_' + k) || d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem('sablox_' + k, v); } catch (e) { /* 무시 */ } };

  const css = document.createElement('style');
  const area = s => '#lobby,' + s + ' .sbx-scr,' + s + ' #avatar,' + s + ' #gdetail,' + s + ' #auth';
  css.textContent =
    'html.fs-1 ' + area('html.fs-1') + '{zoom:1.15}html.fs-2 ' + area('html.fs-2') + '{zoom:1.3}' +
    'html.cvd{filter:url(#sbx-cvd)}' +
    '.cf-back{position:fixed;inset:0;z-index:100040;background:rgba(3,6,18,.72);display:flex;padding:16px;overflow:auto}' +
    '.cf-card{margin:auto;width:min(420px,100%);background:#1b2452;color:#fff;border:1px solid #3b4a8a;border-radius:18px;padding:18px;display:grid;gap:12px;word-break:keep-all}' +
    '.cf-card h2{margin:0;font-size:20px;color:inherit}.cf-card p{margin:0;line-height:1.6}' +
    '.cf-row{display:flex;gap:6px;flex-wrap:wrap}' +
    '.cf-card button{font:inherit;font-weight:800;border-radius:10px;border:1px solid #6b7bc4;background:#27306a;color:#fff;padding:10px 12px;cursor:pointer;min-height:44px}' +
    '.cf-card button[aria-pressed="true"]{background:#fde68a;color:#1e1b4b;border-color:#fde68a}' +
    'html.light .cf-card{background:#fff;color:#1e1b4b;border-color:rgba(30,27,75,.2)}' +
    'html.light .cf-card button{background:#eef2ff;color:#1e1b4b;border-color:rgba(30,27,75,.25)}' +
    'html.light .cf-card button[aria-pressed="true"]{background:#1d4ed8;color:#fff}';
  document.head.appendChild(css);

  /* 적록 색약이 구분하기 쉽도록 색 차이를 옮겨 주는 필터 */
  const svg = document.createElement('div');
  svg.innerHTML = '<svg aria-hidden="true" width="0" height="0" style="position:absolute"><filter id="sbx-cvd" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  -.4375 1.4375 0 0 0  .2625 -.5625 1.3 0 0  0 0 0 1 0"/></filter></svg>';
  document.body.appendChild(svg.firstChild);

  function apply() {
    const h = document.documentElement, fs = get('fontsize', '0');
    h.classList.toggle('fs-1', fs === '1'); h.classList.toggle('fs-2', fs === '2');
    h.classList.toggle('cvd', get('cvd', '0') === '1');
  }

  function close() { const b = $('cf-back'); if (b) b.remove(); }
  function modal(label, html) {
    close();
    const back = document.createElement('div'); back.id = 'cf-back'; back.className = 'cf-back';
    back.innerHTML = '<div class="cf-card" role="dialog" aria-modal="true" aria-label="' + label + '"><div class="cf-row" style="justify-content:space-between;align-items:center"><h2>' + label + '</h2><button type="button" data-x aria-label="닫기">×</button></div>' + html + '</div>';
    back.addEventListener('click', e => { if (e.target === back || e.target.closest('[data-x]')) close(); });
    document.body.appendChild(back);
    return back;
  }

  /* 읽어 주기: 지금 보이는 화면의 글을 읽어 줘요 */
  function speak() {
    const tts = window.speechSynthesis;
    if (!tts) return alert('이 기기에서는 읽어 주기를 쓸 수 없어요.');
    if (tts.speaking) return tts.cancel();
    const scr = [...document.querySelectorAll('.sbx-scr,#lobby,#avatar,#gdetail')].find(e => !e.classList.contains('hidden') && e.offsetParent !== null);
    const text = (scr ? scr.innerText : '').replace(/[\p{Extended_Pictographic}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 600);
    if (!text) return;
    const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; tts.speak(u);
  }

  const TOUR = [
    ['home', '🏠 홈', '소식과 내 로벅스를 확인해요.'],
    ['games', '🎮 게임', '게임을 고르고, 이어하기와 이주의 게임을 봐요.'],
    ['features', '✨ 기능', '거래소, 선물 달력, 편의 설정이 여기 있어요.'],
    ['friends', '👥 친구', '친구를 찾고 모둠을 만들어요.'],
    ['avatar', '🧍 아바타', '코디, 펫, 움직임을 꾸며요.'],
    ['chat', '💬 채팅', '친구나 그룹과 이야기해요.']
  ];
  function tour(i) {
    const [key, title, desc] = TOUR[i];
    const rail = document.querySelector('#sbx-rail button[data-key="' + key + '"]'); if (rail) rail.click();
    const last = i === TOUR.length - 1;
    const back = modal('새 기능 둘러보기', '<p><b>' + title + '</b><br>' + desc + '</p><div class="cf-row" style="justify-content:space-between"><span>' + (i + 1) + ' / ' + TOUR.length + '</span><button type="button" data-next>' + (last ? '끝내기' : '다음') + '</button></div>');
    back.style.alignItems = 'flex-end';
    back.querySelector('[data-next]').onclick = () => last ? close() : tour(i + 1);
  }

  function open() {
    const pick = (key, list) => '<div class="cf-row">' + list.map(([v, t]) => '<button type="button" data-k="' + key + '" data-v="' + v + '" aria-pressed="' + (get(key, '0') === v) + '">' + t + '</button>').join('') + '</div>';
    const back = modal('편의 설정',
      '<p><b>글자 크기</b></p>' + pick('fontsize', [['0', '보통'], ['1', '크게'], ['2', '아주 크게']]) +
      '<p><b>색 구분 보조 (적록 색약)</b></p>' + pick('cvd', [['0', '끄기'], ['1', '켜기']]) +
      '<p><b>쉬는 시간 알림</b></p>' + pick('restmin', [['0', '끄기'], ['20', '20분'], ['40', '40분'], ['60', '60분']]) +
      '<div class="cf-row"><button type="button" data-speak>🔊 화면 읽어 주기 / 멈추기</button><button type="button" data-tour>🧭 새 기능 둘러보기</button></div>');
    back.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      set(b.dataset.k, b.dataset.v); if (b.dataset.k === 'restmin') played = 0;
      apply(); back.querySelectorAll('[data-k="' + b.dataset.k + '"]').forEach(x => x.setAttribute('aria-pressed', x === b));
    });
    back.querySelector('[data-speak]').onclick = () => { close(); speak(); };
    back.querySelector('[data-tour]').onclick = () => tour(0);
  }

  /* 놀이 시간 알림: 화면을 보고 있는 시간만 세요 */
  let played = 0;
  function remind(min) {
    const back = modal('잠깐 쉬어요', '<p>' + min + '분 동안 놀았어요. 먼 곳을 바라보고 기지개를 켜 볼까요?</p><p data-left style="font-size:28px;font-weight:900;text-align:center">60</p>');
    let left = 60;
    const t = setInterval(() => {
      const el = back.querySelector('[data-left]');
      if (!back.isConnected) return clearInterval(t);
      el.textContent = --left > 0 ? left : '잘 쉬었어요!';
      if (left <= 0) clearInterval(t);
    }, 1000);
  }
  function tick(sec) {
    const min = Number(get('restmin', '0'));
    if (!min || document.hidden) return;
    played += sec;
    if (played >= min * 60) { played = 0; remind(min); }
  }
  setInterval(() => tick(15), 15000);

  function mount() {
    const bar = $('season-bar'); if (!bar || $('sb-comfort')) return;
    const b = document.createElement('button'); b.id = 'sb-comfort'; b.textContent = '🧩 편의 설정';
    b.style.cssText = 'padding:12px 16px;border:0;border-radius:12px;background:#0f766e;color:#fff;font:inherit;font-weight:800;cursor:pointer';
    b.onclick = open; bar.appendChild(b);
  }
  setInterval(mount, 1500);
  apply();
  window.SABLOX_COMFORT = { open, tick };
})();
