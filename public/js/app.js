// SABLOX 플랫폼: 로그인 · 로비 · 아바타 · 로벅스
(function () {
  const $ = id => document.getElementById(id);
  const cfg = window.SABLOX_CONFIG || {};
  const GAMES = [
    { key: 'speed', title: '스피드 키보드 탈출 3D', desc: '키보드를 누르며 탈출하기' },
    { key: 'egg', title: '게란을 훔치다', desc: '알을 훔치고 부화시켜 키우기 (3D)' },
    { key: 'rivals', title: 'RIVALS 3D', desc: '라운드형 3D 대결' },
    { key: 'blockblast', title: '블록 블라스트', desc: '블록 퍼즐' },
    { key: 'tower', title: '아무도 못 깨는 타워', desc: '10층 점프맵' },
    { key: 'forest99', title: '99 Nights in the Forest', desc: '숲 생존' }
  ];
  const DEFAULT_AVATAR = { body: '#3b82f6', head: '#f1c27d', hair: '#3a2418', shirt: '#22c55e', pants: '#1e3a8a', accessory: 'none' };
  const EMAIL_DOMAIN = 'sablox.invalid';

  let sb = null, user = null, profile = null, avatar = null;

  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    $(id).classList.remove('hidden');
  }
  const emailOf = u => `${u.trim().toLowerCase()}@${EMAIL_DOMAIN}`;
  const validUser = u => /^[a-zA-Z0-9]{2,16}$/.test(u);

  async function loadMe() {
    const { data: { user: u } } = await sb.auth.getUser();
    user = u || null;
    if (!user) return false;
    const [{ data: p }, { data: a }] = await Promise.all([
      sb.from('profiles').select('username,display_name,robux').eq('id', user.id).maybeSingle(),
      sb.from('avatars').select('config').eq('user_id', user.id).maybeSingle()
    ]);
    profile = p; avatar = { ...DEFAULT_AVATAR, ...(a?.config || {}) };
    return true;
  }

  function renderLobby() {
    $('me-name').textContent = profile?.display_name || '';
    $('robux').textContent = (profile?.robux ?? 0).toLocaleString('ko-KR');
    const list = $('game-list');
    list.innerHTML = '';
    GAMES.forEach(g => {
      const card = document.createElement('button');
      card.className = 'game-card';
      card.innerHTML = `<div class="thumb"><img alt="" loading="lazy"></div><b></b><small></small>`;
      const img = card.querySelector('img');
      img.src = `/img/${g.key}.jpg?v=2`;
      img.onerror = () => { img.parentElement.classList.add('empty'); img.remove(); };
      card.querySelector('b').textContent = g.title;
      card.querySelector('small').textContent = g.desc;
      card.onclick = () => launch(g);
      list.appendChild(card);
    });
  }

  function paintAvatar() {
    const a = avatar || DEFAULT_AVATAR;
    $('c-body').value = a.body; $('c-head').value = a.head; $('c-hair').value = a.hair;
    $('c-shirt').value = a.shirt; $('c-pants').value = a.pants; $('c-accessory').value = a.accessory;
    const f = $('preview-body');
    f.innerHTML = `<i class="hair" style="background:${a.hair}"></i><i class="head" style="background:${a.head}"></i><i class="shirt" style="background:${a.shirt}"></i><i class="pants" style="background:${a.pants}"></i>${a.accessory !== 'none' ? `<em class="acc acc-${a.accessory}"></em>` : ''}`;
    f.style.setProperty('--body', a.body);
  }

  async function enterLobby() {
    renderLobby();
    show('lobby');
  }

  function launch(g) {
    $('game-title').textContent = g.title;
    $('game-frame').src = `/games/${g.key}.html?v=${Date.now()}`;
    show('game');
  }

  async function signUp() {
    const u = $('username').value.trim();
    const pw = $('password').value;
    const dn = $('display').value.trim() || u;
    if (!validUser(u)) return msg('auth-msg', '아이디는 영문·숫자 2~16자로 입력하세요.');
    if (pw.length < 6) return msg('auth-msg', '비밀번호는 6자 이상이어야 해요.');
    $('display-wrap').classList.remove('hidden');
    msg('auth-msg', '계정을 만드는 중...');
    const r = await fetch('/api/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: u, password: pw, display: dn }) });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) return msg('auth-msg', body.error || '가입에 실패했어요.');
    const { error } = await sb.auth.signInWithPassword({ email: emailOf(u), password: pw });
    if (error) return msg('auth-msg', '가입은 됐어요. 이제 로그인 버튼을 눌러 주세요.');
    await start();
  }

  async function logIn() {
    const u = $('username').value.trim();
    const pw = $('password').value;
    if (!validUser(u)) return msg('auth-msg', '아이디를 확인하세요.');
    const { error } = await sb.auth.signInWithPassword({ email: emailOf(u), password: pw });
    if (error) return msg('auth-msg', '아이디 또는 비밀번호가 맞지 않아요.');
    await start();
  }

  async function start() {
    if (!(await loadMe())) return show('auth');
    if (!profile) return msg('auth-msg', '프로필을 불러오지 못했어요. 잠시 후 다시 시도하세요.');
    await enterLobby();
  }

  function msg(id, text) { $(id).textContent = text; }

  async function saveAvatar(e) {
    e.preventDefault();
    const cfgNew = {
      body: $('c-body').value, head: $('c-head').value, hair: $('c-hair').value,
      shirt: $('c-shirt').value, pants: $('c-pants').value, accessory: $('c-accessory').value
    };
    const { error } = await sb.from('avatars').upsert({ user_id: user.id, config: cfgNew, updated_at: new Date().toISOString() });
    if (error) return msg('avatar-msg', '저장 실패: ' + error.message);
    avatar = cfgNew; paintAvatar(); msg('avatar-msg', '저장했어요!');
  }

  function bindEvents() {
    $('btn-login').onclick = e => { e.preventDefault(); logIn(); };
    $('btn-signup').onclick = () => signUp();
    $('auth-form').onsubmit = e => { e.preventDefault(); logIn(); };
    $('btn-logout').onclick = async () => { await sb.auth.signOut(); user = profile = avatar = null; show('auth'); };
    $('btn-avatar').onclick = () => { paintAvatar(); show('avatar'); };
    $('btn-avatar-back').onclick = () => enterLobby();
    $('avatar-form').onsubmit = saveAvatar;
    ['c-body', 'c-head', 'c-hair', 'c-shirt', 'c-pants', 'c-accessory'].forEach(id => $(id).addEventListener('input', () => {
      avatar = { body: $('c-body').value, head: $('c-head').value, hair: $('c-hair').value, shirt: $('c-shirt').value, pants: $('c-pants').value, accessory: $('c-accessory').value };
      paintAvatar();
    }));
    $('btn-back').onclick = () => { $('game-frame').src = 'about:blank'; enterLobby(); };
  }

  // 게임 iframe이 준비되면 내 아바타 정보를 보내 준다
  window.addEventListener('message', e => {
    if (e.data && e.data.type === 'sablox-ready' && avatar && e.source) {
      e.source.postMessage({ type: 'sablox-avatar', avatar, name: profile?.display_name || '' }, '*');
    }
  });

  function init() {
    if (!cfg.url || !cfg.key || !window.supabase) {
      msg('auth-msg', 'Render 환경변수 SUPABASE_URL과 SUPABASE_ANON_KEY를 설정해야 해요.');
      return show('auth');
    }
    sb = window.supabase.createClient(cfg.url, cfg.key);
    bindEvents();
    start();
  }
  init();
})();
