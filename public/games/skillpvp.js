/* SKIIL PVP 3D: 종족 뽑기 · 팀 결투(1:1~5:5) · 스킬 업그레이드 · 내 아바타
   체력은 각자 자기 것만 계산하고, 로봇·점수·시간은 방장(아이디가 가장 앞선 사람)이 맡아요 */
(function () {
  'use strict';
  const T = window.THREE, $ = id => document.getElementById(id);
  const inFrame = window.parent !== window;
  const post = m => { if (inFrame) window.parent.postMessage(m, '*'); };

  const RACES = {
    goblin: { n: '고블린', g: 'F', p: '65.9999%', c: '#65a30d', note: '돌을 던지는 날쌘 종족', sk: [['stone', '🪨', '돌공격', 0.7]] },
    human: { n: '인간', g: 'E', p: '15%', c: '#d97706', note: '마법을 일부 막고 빠르게 돌진해요', sk: [['sword', '🗡', '검', 0.55], ['ward', '🔰', '마법방어', 8], ['dash', '💨', '대시', 2.5]] },
    elf: { n: '엘프', g: 'D', p: '7%', c: '#10b981', note: '나무보호막으로 버티고 햇빛으로 회복해요', sk: [['arrow', '🏹', '화살', 0.6], ['tree', '🌳', '나무보호막', 9], ['heal', '🌞', '햇빛치유', 10]] },
    dragon: { n: '용족(화염)', g: 'S', p: '6%', c: '#dc2626', note: '불의 용과 화염 토네이도', sk: [['fireball', '🔥', '파이어볼', 0.8], ['tornado', '🌪', '화염토네이도', 6], ['drake', '🐉', '불의 용 소환', 16]] },
    angel: { n: '천족(천사)', g: 'S', p: '6%', c: '#facc15', note: '하늘을 날며 태양으로 공격해요', sk: [['sun', '☀️', '태양공격', 0.8], ['fly', '🪽', '하늘날기', 10], ['nova', '🌕', '그림자 없는 태양', 16]] },
    shadow: { n: '그림자족', g: 'SSS', p: '0.0001%', c: '#7c3aed', note: '3단 점프와 온갖 그림자 기술', sk: [['claw', '🌑', '그림자베기', 0.45], ['sshield', '🛡', '그림자방패', 8], ['make', '✋', '그림자형성', 4], ['sstep', '👣', '쉐도우스텝', 3], ['guard', '👤', '수호신 소환', 16], ['absorb', '🌀', '흡수', 7]] }
  };
  RACES.none = { n: '새내기', g: '?', p: '', c: '#94a3b8', note: '', sk: [] };
  const DRAWN = Object.keys(RACES).filter(k => k !== 'none');
  const MADE = ['wall', 'spear', 'hammer', 'step'];
  const STATIONS = [ // 로비에서 걸어가서 쓰는 곳: 이름, x, z, 색, 열 메뉴
    ['⚔️ 결투 문', 0, 13, 0xef4444, 'card-duel'], ['🎲 종족 제단', -13, 1, 0xa855f7, 'card-race'],
    ['⬆️ 스킬 대장간', 13, 1, 0xf59e0b, 'up'], ['📜 확률 게시판', 0, -13, 0x38bdf8, 'card-odds']];
  const MAPS = { colosseum: ['🏛 콜로세움', 0xc8a97e, 0x8c7a63, 0x87b6e8, 0xf3d9b1], frost: ['❄️ 눈의 신전', 0xe8eef7, 0x8fa3bf, 0x9fb8d6, 0xdfe9f5], lava: ['🌋 용암 협곡', 0x4a3430, 0x2a1d1b, 0x2b1020, 0xff7a3c], hub: ['로비', 0x9aa7c7, 0x6b6f9c, 0x6d7fd1, 0xc4b5fd] };
  const R = 22, GRAV = 22;

  /* ---------- 실사 사진 자료: 게임을 열 때 모두 받아 브라우저 저장소에 담아 둬요 (Poly Haven, CC0) ---------- */
  const ASSET_VER = 'sk3d-v1';
  const ASSETS = ['cobble_d', 'cobble_n', 'blocks_d', 'blocks_n', 'snow_d', 'snow_n', 'ice_d', 'ice_n', 'volcanic_d', 'volcanic_n', 'rockface_d', 'rockface_n', 'marble_d', 'marble_n', 'brick_d', 'brick_n', 'grass_d', 'wood_d', 'metal_d', 'sky_day', 'sky_frost', 'sky_lava', 'sky_hub'];
  const images = {}, texCache = {};
  async function fetchAsset(name, store) {
    const url = '/img/sk3d/' + name + '.jpg?v=1';
    let res = store && await store.match(url);
    if (!res) { res = await fetch(url); if (!res.ok || !/image/.test(res.headers.get('content-type') || '')) throw new Error('asset ' + name); if (store) store.put(url, res.clone()).catch(() => {}); }
    const blob = await res.blob(), img = new Image(), src = URL.createObjectURL(blob);
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = src; });
    URL.revokeObjectURL(src); images[name] = img;
  }
  async function preload() {
    let store = null, done = 0;
    try { store = await caches.open(ASSET_VER); (await caches.keys()).filter(k => k.indexOf('sk3d-') === 0 && k !== ASSET_VER).forEach(k => caches.delete(k)); } catch (e) { /* 저장소를 못 쓰면 그냥 받아요 */ }
    $('loading').style.display = 'flex';
    const show = () => { $('load-text').textContent = '사진 자료 불러오는 중 ' + done + ' / ' + ASSETS.length; $('load-bar').style.width = (100 * done / ASSETS.length) + '%'; };
    show();
    await Promise.all(ASSETS.map(n => fetchAsset(n, store).catch(() => {}).then(() => { done++; show(); })));
    $('loading').style.display = 'none';
  }
  const ready = preload();

  /* ---------- 서버 ---------- */
  let seq = 0; const waiting = {};
  let state = { race: null, coins: 0, levels: {}, ruby: 0, admin: false, free: true };
  function rpc(fn, args) {
    if (!inFrame) return Promise.resolve(preview(fn, args || {}));
    return new Promise((ok, no) => { const id = 'sk' + (++seq); waiting[id] = { ok, no }; post({ type: 'sablox-rpc', id, fn, args: args || {} }); setTimeout(() => { if (waiting[id]) { delete waiting[id]; no(new Error('timeout')); } }, 9000); });
  }
  function preview(fn, a) { // 게임 파일만 따로 열어 볼 때
    if (fn === 'sk_roll') { const x = Math.floor(Math.random() * 1e7); state.race = x < 10 ? 'shadow' : x < 600010 ? 'angel' : x < 1200010 ? 'dragon' : x < 1900010 ? 'elf' : x < 3400010 ? 'human' : 'goblin'; state.free = false; }
    if (fn === 'sk_upgrade') state.levels[a.p_skill] = (state.levels[a.p_skill] || 1) + 1;
    if (fn === 'sk_reward') return { gain: 10, coins: state.coins += 10 };
    if (fn === 'sk_admin_set_race') return 'ok';
    if (fn === 'sk_admin_give_coins') { if (!a.p_username) state.coins += a.p_amount; return 'ok'; }
    return Object.assign({}, state);
  }
  const lv = s => Math.min(5, Math.max(1, Number(state.levels[s]) || 1));

  /* ---------- 대기 화면 ---------- */
  let mode = 1, mapKey = 'colosseum';
  $('odds').innerHTML = DRAWN.map(k => RACES[k]).map(r => '<tr><td style="color:' + r.c + ';font-weight:900">' + r.g + '급</td><td><b>' + r.n + '</b><br><small>' + r.sk.map(s => s[2]).join(', ') + '</small></td><td style="text-align:right">' + r.p + '</td></tr>').join('');
  function chips(box, items, cur, pick) {
    box.innerHTML = ''; items.forEach(([v, label]) => { const b = document.createElement('button'); b.className = 'btn x' + (v === cur ? ' on' : ''); b.textContent = label; b.dataset.v = v; b.onclick = () => { pick(v); box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }; box.appendChild(b); });
  }
  chips($('modes'), [1, 2, 3, 4, 5].map(n => [n, n + 'vs' + n]), mode, v => { mode = v; });
  chips($('maps'), Object.keys(MAPS).filter(k => k !== 'hub').map(k => [k, MAPS[k][0]]), mapKey, v => { mapKey = v; });
  $('adm-race').innerHTML = DRAWN.map(k => '<option value="' + k + '">' + RACES[k].n + '</option>').join('');
  function show(s) {
    if (s && typeof s === 'object') state = Object.assign(state, s);
    const r = state.race && RACES[state.race];
    $('race-name').textContent = r ? r.g + '급 ' + r.n : '아직 없어요'; $('race-name').style.color = r ? r.c : '';
    $('race-note').textContent = r ? r.note : '';
    $('coins').textContent = state.coins; $('ruby').textContent = state.admin ? '∞' : state.ruby;
    $('roll').textContent = !r ? '🎲 종족 뽑기 (무료)' : '🎲 다시 뽑기 (♦150)';
    $('roll').disabled = !!r && !state.admin && state.ruby < 150;
    $('up-btn').disabled = !r; $('enter').disabled = !r;
    $('adm-btn').style.display = state.admin ? '' : 'none'; $('h-adm').style.display = state.admin ? '' : 'none';
    if (inHub && me) me.race = state.race || 'none';
  }
  const load = () => rpc('sk_state').then(show).catch(() => { $('msg').textContent = '정보를 불러오지 못했어요. 게임을 다시 열어 주세요.'; });
  $('roll').onclick = async () => {
    if (state.race && !window.confirm('♦150 루비를 쓰고 다시 뽑을까요? 지금 종족은 바뀔 수 있어요.')) return;
    $('roll').disabled = $('enter').disabled = true; $('msg').textContent = '';
    const names = DRAWN.map(k => RACES[k].n); let i = 0;
    const spin = setInterval(() => { $('race-name').textContent = names[i++ % names.length]; }, 90);
    try {
      const [s] = await Promise.all([rpc('sk_roll'), new Promise(r => setTimeout(r, 1100))]);
      clearInterval(spin); show(s); $('msg').textContent = '🎉 ' + RACES[s.race].g + '급 ' + RACES[s.race].n + '!';
    } catch (e) { clearInterval(spin); $('msg').textContent = /not enough/.test(e.message) ? '루비가 모자라요.' : '뽑지 못했어요. 잠시 뒤에 다시 해 주세요.'; load(); }
  };
  function upList() {
    const r = RACES[state.race]; if (!r) return;
    $('up-list').innerHTML = r.sk.map(s => { const l = lv(s[0]), cost = [50, 100, 200, 400][l - 1]; return '<tr><td>' + s[1] + ' <b>' + s[2] + '</b><br><small>Lv.' + l + ' / 5</small></td><td style="text-align:right"><button class="btn g" data-up="' + s[0] + '"' + (l >= 5 || state.coins < cost ? ' disabled' : '') + '>' + (l >= 5 ? '최고' : '🪙' + cost) + '</button></td></tr>'; }).join('');
  }
  $('up-btn').onclick = () => { upList(); $('up').style.display = 'flex'; };
  $('up-list').onclick = async e => { const b = e.target.closest('[data-up]'); if (!b) return; b.disabled = true; try { show(await rpc('sk_upgrade', { p_skill: b.dataset.up })); } catch (x) { $('msg').textContent = '업그레이드하지 못했어요.'; } upList(); };
  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => { b.closest('.modal').style.display = 'none'; }; });
  $('adm-btn').onclick = $('h-adm').onclick = () => { if (state.admin) { $('adm-msg').textContent = ''; $('adm').style.display = 'flex'; } };
  $('adm-set').onclick = async () => {
    const u = $('adm-user').value.trim(), race = $('adm-race').value;
    try {
      const res = await rpc('sk_admin_set_race', { p_username: u, p_race: race });
      if (res === 'no_user') { $('adm-msg').textContent = '그런 아이디가 없어요.'; return; }
      $('adm-msg').textContent = (u || '내') + ' 종족을 ' + RACES[race].n + '(으)로 바꿨어요.';
      if (!u) { state.race = race; show(); if (playing && !inHub) { me.race = race; rebuild(me); buttons(); } }
    } catch (e) { $('adm-msg').textContent = '관리자만 바꿀 수 있어요.'; }
  };
  $('adm-give').onclick = async () => {
    const u = $('adm-coin-user').value.trim(), n = Math.floor(Number($('adm-coin').value));
    if (!state.admin) return;
    if (!(n >= 1 && n <= 100000)) { $('adm-msg').textContent = '1부터 100000까지 적어 주세요.'; return; }
    $('adm-give').disabled = true;
    try {
      const res = await rpc('sk_admin_give_coins', { p_username: u, p_amount: n });
      if (res === 'no_user') $('adm-msg').textContent = '그런 아이디가 없어요.';
      else { $('adm-msg').textContent = (u || '나') + '에게 🪙' + n + ' 코인을 줬어요.'; show(await rpc('sk_state')); }
    } catch (e) { $('adm-msg').textContent = '지급하지 못했어요.'; }
    $('adm-give').disabled = false;
  };
  document.querySelectorAll('[data-special]').forEach(b => { b.onclick = () => {
    if (!state.admin) return;
    if (!playing || inHub || match.ph !== 'play') { $('adm-msg').textContent = '결투가 진행 중일 때 쓸 수 있어요.'; return; }
    const m = { k: 'adm', s: b.dataset.special, t: me.team }; special(m, myId); send(m); $('adm').style.display = 'none';
  }; });

  /* ---------- 3D ---------- */
  let renderer, scene, camera, sun, quality = 2, arena = null;
  const geoCache = {};
  const G = (k, f) => geoCache[k] || (geoCache[k] = f());
  const std = (color, o) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.85, metalness: 0.05 }, o));
  let spins = [];
  const PILLARS = [[9, 9], [-9, 9], [9, -9], [-9, -9]];
  function tex(name, repeat) { // 사진이 없으면 null (단색으로 그려요)
    if (!images[name]) return null;
    const key = name + '|' + repeat; if (texCache[key]) return texCache[key];
    const t = new T.Texture(images[name]); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true;
    return (texCache[key] = t);
  }
  function photo(base, repeat, color, o) {
    const m = std(color, o), d = tex(base + '_d', repeat), n = quality > 0 && tex(base + '_n', repeat);
    if (d) { m.map = d; if (!o || o.color === undefined) m.color.set(0xffffff); }
    if (n) m.normalMap = n;
    return m;
  }
  function init3d() {
    if (renderer) return;
    renderer = new T.WebGLRenderer({ canvas: $('cv'), antialias: quality > 1, powerPreference: 'high-performance' });
    scene = new T.Scene(); camera = new T.PerspectiveCamera(58, 1, 0.1, 260);
    scene.add(new T.HemisphereLight(0xdbeafe, 0x6b5a48, 0.8));
    sun = new T.DirectionalLight(0xfff2d6, 0.75); sun.position.set(18, 30, 12); scene.add(sun);
    Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26 }); sun.shadow.mapSize.set(1024, 1024);
    applyQuality();
  }
  function applyQuality() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, [0.75, 1, 1.5][quality]));
    renderer.shadowMap.enabled = quality > 1; sun.castShadow = quality > 1;
    scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
    resize();
  }
  function resize() { if (!renderer) return; const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 72 : 58; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize);
  function buildArena(key) {
    if (arena) { scene.remove(arena); arena.traverse(o => { if (o.material) o.material.dispose(); }); }
    spins = [];
    const [, floor, stone, sky, glow] = MAPS[key]; arena = new T.Group(); scene.add(arena);
    const [floorTex, wallTex, skyTex, haze] = { colosseum: ['cobble', 'blocks', 'sky_day', 0xaebfd8], frost: ['snow', 'ice', 'sky_frost', 0xc3d3e6], lava: ['volcanic', 'rockface', 'sky_lava', 0x8d7f9a], hub: ['marble', 'brick', 'sky_hub', 0x9fb0c6] }[key];
    let bg = texCache[skyTex]; if (!bg && images[skyTex]) { bg = texCache[skyTex] = new T.Texture(images[skyTex]); bg.mapping = T.EquirectangularReflectionMapping; bg.needsUpdate = true; }
    scene.background = bg || new T.Color(sky); scene.fog = new T.Fog(haze, 55, 150);
    const ground = new T.Mesh(G('ground', () => new T.CircleGeometry(R + 1, 48)), photo(floorTex, 9, floor)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; arena.add(ground);
    const outer = new T.Mesh(G('outer', () => new T.RingGeometry(R + 1, 140, 48)), key === 'lava' ? std(0xff5a1f, { emissive: 0xc2410c, emissiveIntensity: 0.9 }) : photo(key === 'frost' ? 'snow' : 'grass', 60, key === 'frost' ? 0xc7d8ee : 0x7d8f5a)); outer.rotation.x = -Math.PI / 2; outer.position.y = -0.6; arena.add(outer);
    const stoneMat = photo(wallTex, 1, stone);
    const wall = new T.InstancedMesh(G('block', () => new T.BoxGeometry(3.1, 2.2, 1.2)), stoneMat, 46), o = new T.Object3D();
    for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2; o.position.set(Math.cos(a) * (R + 1.4), 1 + (i % 2) * 0.35, Math.sin(a) * (R + 1.4)); o.rotation.set(0, -a + Math.PI / 2, 0); o.updateMatrix(); wall.setMatrixAt(i, o.matrix); }
    wall.receiveShadow = true; arena.add(wall);
    const cols = PILLARS.concat(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2 + 0.2; return [Math.cos(a) * (R + 5), Math.sin(a) * (R + 5)]; }));
    cols.forEach(([x, z], i) => {
      const h = i < 4 ? 5 : 9;
      const p = new T.Mesh(G('col' + h, () => new T.CylinderGeometry(0.9, 1.1, h, 12)), stoneMat); p.position.set(x, h / 2, z); p.castShadow = i < 4; p.receiveShadow = true; arena.add(p);
      const cap = new T.Mesh(G('cap', () => new T.BoxGeometry(2.4, 0.5, 2.4)), stoneMat); cap.position.set(x, h + 0.25, z); arena.add(cap);
      if (i < 4) { const flame = new T.Mesh(G('flame', () => new T.SphereGeometry(0.45, 10, 8)), new T.MeshBasicMaterial({ color: glow })); flame.position.set(x, h + 0.9, z); arena.add(flame); }
    });
    if (key === 'hub') STATIONS.forEach(([name, x, z, color]) => {
      const g = new T.Group(); g.position.set(x, 0, z); arena.add(g);
      const base = new T.Mesh(G('pad', () => new T.CylinderGeometry(2.2, 2.5, 0.35, 24)), photo('marble', 1, color, { color, emissive: color, emissiveIntensity: 0.2 })); base.position.y = 0.17; g.add(base);
      let item;
      if (key === 'hub' && name[0] === '⚔') item = new T.Mesh(G('portal', () => new T.TorusGeometry(1.7, 0.25, 10, 32)), new T.MeshBasicMaterial({ color }));
      else if (name.indexOf('제단') >= 0) item = new T.Mesh(G('crystal', () => new T.OctahedronGeometry(0.9)), std(color, { emissive: 0x6b21a8, flatShading: true }));
      else if (name.indexOf('대장간') >= 0) { item = new T.Group(); const top = new T.Mesh(G('anvil', () => new T.BoxGeometry(1.8, 0.6, 0.8)), photo('metal', 1, 0x4b5563, { metalness: 0.4, roughness: 0.45 })); const leg = new T.Mesh(G('anvleg', () => new T.BoxGeometry(0.8, 0.9, 0.6)), photo('metal', 1, 0x374151)); leg.position.y = -0.75; item.add(top, leg); }
      else item = new T.Mesh(G('board', () => new T.BoxGeometry(2.6, 1.7, 0.2)), photo('wood', 1, 0x7c5a36));
      item.position.y = 1.9; g.add(item); g.userData.item = item;
      const c = document.createElement('canvas'); c.width = 256; c.height = 64; const q = c.getContext('2d'); q.font = 'bold 30px system-ui'; q.textAlign = 'center'; q.lineWidth = 6; q.strokeStyle = '#000b'; q.strokeText(name, 128, 42); q.fillStyle = '#fff'; q.fillText(name, 128, 42);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false })); sp.scale.set(5.2, 1.3, 1); sp.position.y = 4.4; sp.renderOrder = 8; g.add(sp);
      if (name.indexOf('제단') >= 0 || name.indexOf('대장간') >= 0) spins.push(item); // 문과 게시판은 정면을 봐요
    });
  }

  /* ---------- 캐릭터 (내 아바타를 입혀요) ---------- */
  function cleanAv(a) {
    const o = {}; if (!a || typeof a !== 'object') return o;
    Object.keys(a).slice(0, 40).forEach(k => { const v = a[k]; if (typeof v === 'string' && v.length <= 40) o[k] = v.replace(/[^\w.#-]/g, ''); else if (typeof v === 'number' && Number.isFinite(v)) o[k] = v; });
    return o;
  }
  function label(e) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const t = new T.CanvasTexture(c);
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(2.8, 0.7, 1); s.position.y = 2.85; s.renderOrder = 9;
    s.userData.paint = () => {
      const key = e.hp + '|' + e.team + '|' + e.name + '|' + e.race + '|' + inHub; if (s.userData.key === key) return; s.userData.key = key;
      const x = c.getContext('2d'); x.clearRect(0, 0, 256, 64); x.font = 'bold 24px system-ui'; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = '#000b';
      const txt = RACES[e.race].g + ' ' + e.name; x.strokeText(txt, 128, 28); x.fillStyle = e === me ? '#fde68a' : e.team === 0 ? '#93c5fd' : '#fca5a5'; x.fillText(txt, 128, 28);
      if (inHub) { t.needsUpdate = true; return; }
      x.fillStyle = '#000a'; x.fillRect(48, 40, 160, 14); x.fillStyle = e.team === 0 ? '#3b82f6' : '#ef4444'; x.fillRect(50, 42, 156 * Math.max(0, e.hp) / 100, 10); t.needsUpdate = true;
    };
    return s;
  }
  function makeModel(e) {
    const root = new T.Group(), ch = new T.Group(); root.add(ch);
    const skin = { goblin: 0x7cb342, shadow: 0x2e1a52, dragon: 0xd9796a }[e.race] || 0xf0c49a;
    const shirt = new T.Color(RACES[e.race].c);
    const box = (w, h, d, mat) => { const m = new T.Mesh(G('b' + [w, h, d], () => new T.BoxGeometry(w, h, d)), mat); m.castShadow = true; return m; };
    const body = box(0.8, 0.9, 0.42, std(shirt)); body.position.y = 1.15; ch.add(body);
    const head = box(0.58, 0.58, 0.58, std(skin)); head.position.y = 1.9; ch.add(head);
    const limb = (w, len, x, y, mat) => { const g = new T.BoxGeometry(w, len, w); g.translate(0, -len / 2 + 0.05, 0); const m = new T.Mesh(g, mat); m.position.set(x, y, 0); m.castShadow = true; ch.add(m); return m; };
    const legs = [limb(0.32, 0.72, -0.2, 0.7, std(0x2f3b52)), limb(0.32, 0.72, 0.2, 0.7, std(0x2f3b52))];
    const arms = [limb(0.25, 0.8, -0.55, 1.52, std(shirt)), limb(0.25, 0.8, 0.55, 1.52, std(shirt))];
    const hasAv = e.av && Object.keys(e.av).length && window.SABLOX_AV;
    if (hasAv) try { SABLOX_AV.apply(T, { front: 1, pants: '#2f3b52', head: { parent: ch, pos: [0, 1.9, 0], size: 0.58 }, body: { parent: ch, pos: [0, 1.15, 0], u: 0.8, hh: 0.45 / 0.8, dd: 0.21 / 0.8 }, hand: { parent: ch, pos: [0.55, 0.85, 0.1], u: 0.8 }, meshes: { skin: [head], torso: [body], frontIdx: 4, armsFull: arms, legs } }, e.av); } catch (x) { /* 기본 모습 */ }
    if (!hasAv || !e.av.face) [-0.13, 0.13].forEach(x => { const eye = box(0.09, 0.09, 0.03, new T.MeshBasicMaterial({ color: e.race === 'shadow' ? 0xe879f9 : 0x111111 })); eye.position.set(x, 1.95, 0.3); ch.add(eye); });
    // 종족 특징 (아바타 위에 더해요)
    const cone = (r, h, color, x, y, z, rz, rx) => { const m = new T.Mesh(G('c' + [r, h], () => new T.ConeGeometry(r, h, 8)), std(color)); m.position.set(x, y, z); m.rotation.set(rx || 0, 0, rz || 0); ch.add(m); return m; };
    if (e.race === 'goblin' || e.race === 'elf') { cone(0.1, 0.42, skin, -0.44, 1.98, 0, 1.25); cone(0.1, 0.42, skin, 0.44, 1.98, 0, -1.25); }
    if (e.race === 'dragon') { cone(0.1, 0.44, 0xfde68a, -0.2, 2.35, 0, 0.35); cone(0.1, 0.44, 0xfde68a, 0.2, 2.35, 0, -0.35); cone(0.16, 1.1, 0x991b1b, 0, 0.75, -0.6, 0, -1.9); }
    const wings = [];
    if (e.race === 'dragon' || e.race === 'angel' || e.race === 'shadow') {
      const shape = new T.Shape(); shape.moveTo(0, 0); shape.lineTo(1.5, 0.85); shape.lineTo(1.2, 0.15); shape.lineTo(1.45, -0.35); shape.lineTo(0.7, -0.2); shape.lineTo(0.55, -0.75); shape.lineTo(0, -0.3);
      const mat = std(e.race === 'angel' ? 0xffffff : e.race === 'dragon' ? 0x7f1d1d : 0x2e1065, { side: T.DoubleSide, emissive: e.race === 'angel' ? 0x888877 : e.race === 'shadow' ? 0x3b0764 : 0x000000 });
      [-1, 1].forEach(s => { const w = new T.Mesh(G('wing', () => new T.ShapeGeometry(shape)), mat); w.position.set(s * 0.15, 1.4, -0.26); w.scale.x = s; ch.add(w); wings.push(w); });
    }
    if (e.race === 'angel') { const halo = new T.Mesh(G('halo', () => new T.TorusGeometry(0.34, 0.05, 6, 24)), new T.MeshBasicMaterial({ color: 0xfde047 })); halo.rotation.x = Math.PI / 2; halo.position.y = 2.5; ch.add(halo); }
    const blob = new T.Mesh(G('blob', () => new T.CircleGeometry(0.6, 16)), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })); blob.rotation.x = -Math.PI / 2; root.add(blob);
    const bubble = new T.Mesh(G('bubble', () => new T.SphereGeometry(1.35, 18, 14)), new T.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.2, depthWrite: false })); bubble.position.y = 1.2; bubble.visible = false; root.add(bubble);
    const ring = new T.Mesh(G('ring', () => new T.RingGeometry(0.72, 0.86, 24)), new T.MeshBasicMaterial({ color: e.team === 0 ? 0x3b82f6 : 0xef4444, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; root.add(ring);
    const tag = label(e); root.add(tag);
    scene.add(root);
    e.model = { root, ch, legs, arms, wings, blob, bubble, ring, tag, ph: 0, key: e.race + e.team + JSON.stringify(e.av || {}) };
  }
  function drop(e) { if (e && e.model) { scene.remove(e.model.root); e.model.tag.material.map.dispose(); e.model = null; } }
  function rebuild(e) { drop(e); makeModel(e); }
  function animate(e, dt) {
    if (!e.model || e.model.key !== e.race + e.team + JSON.stringify(e.av || {})) rebuild(e);
    const m = e.model; m.root.visible = !e.dead; if (e.dead) return;
    const sp = Math.hypot(e.x - (e.lx ?? e.x), e.z - (e.lz ?? e.z)) / Math.max(dt, 0.001); e.lx = e.x; e.lz = e.z;
    m.ph += dt * Math.min(sp, 9) * 1.6; const s = Math.sin(m.ph) * Math.min(1, sp / 3) * 0.85;
    m.legs[0].rotation.x = s; m.legs[1].rotation.x = -s; m.arms[0].rotation.x = -s; m.arms[1].rotation.x = e.swing > 0 ? -2.2 : s;
    const flap = Math.sin(Date.now() / (e.y > 0.2 ? 90 : 400)) * 0.35; m.wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (0.35 + flap); });
    m.root.position.set(e.x, e.y, e.z); m.ch.rotation.y = e.a;
    m.blob.position.y = 0.03 - e.y; m.ring.position.y = 0.05 - e.y; m.ring.visible = !inHub;
    m.bubble.visible = !inHub && (e.shield > 0 || e.ward > 0 || e.absorb > 0 || e.safe > 0);
    if (m.bubble.visible) m.bubble.material.color.set(e.absorb > 0 ? 0xe879f9 : e.shield > 0 ? (e.race === 'elf' ? 0x4ade80 : 0xa78bfa) : 0x67e8f9);
    m.tag.userData.paint();
  }

  /* ---------- 효과 (개수를 정해 두고 돌려 써서 버벅이지 않아요) ---------- */
  const sparks = [];
  function spark(x, y, z, color, size, life, vy) {
    let p = sparks.find(q => q.life <= 0);
    if (!p) { if (sparks.length >= [60, 130, 220][quality]) return; p = { m: new T.Mesh(G('spark', () => new T.SphereGeometry(0.5, 8, 6)), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false })), life: 0 }; scene.add(p.m); sparks.push(p); }
    p.m.material.color.set(color); p.m.position.set(x, y, z); p.size = size; p.life = p.max = life; p.vy = vy || 0; p.m.visible = true; p.m.scale.setScalar(size);
  }
  const burst = (x, y, z, color, n) => { for (let i = 0; i < n; i++) spark(x + (Math.random() - 0.5) * 2, y + (Math.random() - 0.5) * 1.5, z + (Math.random() - 0.5) * 2, color, 0.2 + Math.random() * 0.45, 0.3 + Math.random() * 0.4, 1 + Math.random() * 2); };

  /* ---------- 경기 상태 ---------- */
  let myId = 'me-' + Math.random().toString(36).slice(2, 8), myName = '나', myAv = {};
  let inHub = false, near = null, menuFocus = null;
  let playing = false, me = null, room = '', size = 1, joinedAt = 0;
  let others = {}, bots = [], shots = [], things = [];
  let match = { ph: 'wait', score: [0, 0], left: 0, teams: {}, map: 'colosseum', n: 0 };
  let kos = 0, rewarded = 0, yaw = 0, pitch = 0.45, shake = 0;
  const cds = {}, held = {}, joy = { x: 0, y: 0 };

  const fighter = (id, name, race, team) => ({ id, name, race, team, av: {}, x: 0, y: 0, z: 0, a: 0, vy: 0, hp: 100, dead: 0, jumps: 0, shield: 0, shieldT: 0, ward: 0, absorb: 0, fly: 0, dash: 0, safe: 0, swing: 0 });
  function spawn(e) { const s = e.team === 0 ? -1 : 1; e.x = s * 15 + (Math.random() - 0.5) * 3; e.z = (Math.random() - 0.5) * 12; e.y = 0; e.vy = 0; e.a = s < 0 ? Math.PI / 2 : -Math.PI / 2; e.hp = 100; e.dead = 0; e.safe = 2; e.shield = e.ward = e.absorb = e.fly = e.dash = 0; }
  const everyone = () => [me, ...Object.values(others), ...bots].filter(Boolean);
  const isHost = () => Date.now() - joinedAt > 1500 && Object.keys(others).every(id => myId < id);
  const enemiesOf = team => everyone().filter(e => e.team !== team && !e.dead);
  const nearest = (from, team, max) => { let best = null, bd = max || 999; for (const e of enemiesOf(team)) { const d = Math.hypot(e.x - from.x, e.z - from.z); if (d < bd) { bd = d; best = e; } } return best; };
  const byId = id => id === myId ? me : others[id] || bots.find(b => b.id === id);
  const mine = e => e === me || (isHost() && bots.includes(e)); // 이 기기가 체력을 계산하는 대상

  /* ---------- 스킬: 내 것도 남의 것도 같은 함수로 ---------- */
  const power = l => 1 + 0.1 * (Math.min(5, Math.max(1, l | 0)) - 1);
  function mesh(kind) {
    const b = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c }, o));
    if (kind === 'stone') return new T.Mesh(G('stone', () => new T.DodecahedronGeometry(0.28)), std(0x8b8f98, { flatShading: true }));
    if (kind === 'arrow' || kind === 'spear') { const g = new T.Group(), m = new T.Mesh(G(kind, () => new T.CylinderGeometry(kind === 'arrow' ? 0.05 : 0.13, kind === 'arrow' ? 0.05 : 0.13, kind === 'arrow' ? 1.4 : 2.4, 6)), b(kind === 'arrow' ? 0xfcd34d : 0xa855f7)); m.rotation.x = Math.PI / 2; g.add(m); return g; }
    if (kind === 'tornado') { const g = new T.Group(); for (let i = 0; i < 6; i++) { const t = new T.Mesh(G('tor' + i, () => new T.TorusGeometry(0.35 + i * 0.22, 0.14, 6, 18)), b(i % 2 ? 0xf97316 : 0xdc2626, { transparent: true, opacity: 0.8 })); t.rotation.x = Math.PI / 2; t.position.y = i * 0.5 - 0.6; g.add(t); } return g; }
    if (kind === 'hammer') { const g = new T.Group(); const h = new T.Mesh(G('hh', () => new T.BoxGeometry(2.2, 1.2, 1.2)), std(0x6d28d9, { emissive: 0x3b0764 })); const s = new T.Mesh(G('hs', () => new T.CylinderGeometry(0.16, 0.16, 2.4, 8)), std(0x4c1d95)); s.position.y = 1.6; g.add(h, s); return g; }
    if (kind === 'slash' || kind === 'claw') { const m = new T.Mesh(G('slash', () => new T.TorusGeometry(1.1, 0.12, 6, 20, Math.PI * 0.8)), b(kind === 'claw' ? 0xc084fc : 0xf1f5f9, { transparent: true, opacity: 0.9 })); const g = new T.Group(); m.rotation.set(Math.PI / 2, 0, Math.PI * 0.1); g.add(m); return g; }
    const c = { fire: 0xff7a1a, sun: 0xffe45c }[kind] || 0xffffff, g = new T.Group();
    g.add(new T.Mesh(G('orb', () => new T.SphereGeometry(0.34, 12, 10)), b(c)), new T.Mesh(G('halo2', () => new T.SphereGeometry(0.6, 12, 10)), b(c, { transparent: true, opacity: 0.3, blending: T.AdditiveBlending, depthWrite: false })));
    return g;
  }
  function addShot(c, kind, speed, o) {
    const s = Object.assign({ team: c.t, o: c.o, x: c.x, y: c.y + 1.3, z: c.z, vx: c.dx * speed, vy: c.dy * speed, vz: c.dz * speed, r: 0.5, dmg: 10, kind, life: 1.4, magic: false, g: 0, hit: new Set() }, o);
    s.m = mesh(kind); s.m.position.set(s.x, s.y, s.z); s.m.rotation.y = Math.atan2(c.dx, c.dz); scene.add(s.m); shots.push(s);
  }
  function prop(kind, c, dist) {
    const t = { kind, team: c.t, o: c.o, x: c.x + Math.sin(c.a) * dist, y: 0, z: c.z + Math.cos(c.a) * dist, life: 6, hp: 60 };
    const g = new T.Group();
    if (kind === 'tree') { const trunk = new T.Mesh(G('trunk', () => new T.CylinderGeometry(0.3, 0.45, 2.4, 8)), photo('wood', 1, 0x6b4423)); trunk.position.y = 1.2; const leaf = new T.Mesh(G('leaf', () => new T.IcosahedronGeometry(1.4, 1)), std(0x2f9e44, { flatShading: true })); leaf.position.y = 3; g.add(trunk, leaf); t.life = 5; t.hp = 45; t.rad = 1.1; }
    else if (kind === 'wall') { const w = new T.Mesh(G('swall', () => new T.BoxGeometry(3.6, 2.8, 0.6)), std(0x4c1d95, { emissive: 0x2e1065, transparent: true, opacity: 0.75 })); w.position.y = 1.4; g.add(w); g.rotation.y = c.a; t.rad = 1.7; }
    else if (kind === 'step') { t.y = c.y + 2.2; t.rad = 1.6; const s = new T.Mesh(G('sstep', () => new T.CylinderGeometry(1.6, 1.6, 0.3, 16)), std(0x7c3aed, { emissive: 0x3b0764 })); s.position.y = -0.15; g.add(s); t.life = 7; }
    else if (kind === 'drake') { const red = std(0xdc2626, { emissive: 0x7f1d1d }); const body = new T.Mesh(G('dbody', () => new T.SphereGeometry(0.6, 12, 10)), red); body.scale.set(1, 0.8, 1.6); const hd = new T.Mesh(G('dhead', () => new T.ConeGeometry(0.35, 0.9, 8)), red); hd.rotation.x = Math.PI / 2; hd.position.set(0, 0.3, 1.2); g.add(body, hd); [-1, 1].forEach(s => { const w = new T.Mesh(G('dw' + s, () => { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(s * 2.2, 0.9); sh.lineTo(s * 1.6, -0.5); sh.lineTo(0, -0.3); return new T.ShapeGeometry(sh); }), std(0x991b1b, { side: T.DoubleSide })); g.add(w); }); t.y = c.y + 3; t.t = 0.6; t.life = 8; }
    else if (kind === 'guard') { const dark = std(0x2e1065, { emissive: 0x4c1d95, transparent: true, opacity: 0.85 }); const b = new T.Mesh(G('gbody', () => new T.ConeGeometry(0.8, 2.2, 10)), dark); const hd = new T.Mesh(G('ghead', () => new T.SphereGeometry(0.45, 12, 10)), dark); hd.position.y = 1.4; const eye = new T.Mesh(G('geye', () => new T.BoxGeometry(0.4, 0.08, 0.05)), new T.MeshBasicMaterial({ color: 0xe879f9 })); eye.position.set(0, 1.45, 0.45); g.add(b, hd, eye); t.y = c.y + 2.2; t.t = 0.6; t.life = 8; }
    else if (kind === 'nova') { t.x = c.x; t.z = c.z; const ball = new T.Mesh(G('nova', () => new T.SphereGeometry(2.6, 24, 18)), new T.MeshBasicMaterial({ color: 0xfff4b0 })); const ring = new T.Mesh(G('nring', () => new T.RingGeometry(9.4, 10, 48)), new T.MeshBasicMaterial({ color: 0xfde047, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = -8.9; g.add(ball, ring); t.y = 9; t.t = 1; t.life = 1.5; }
    t.m = g; g.position.set(t.x, t.y, t.z); scene.add(g); things.push(t); return t;
  }
  function cast(c) {
    const p = byId(c.o), k = power(c.l), s = c.s;
    if (p) p.swing = 0.25;
    if (s === 'stone') addShot(c, 'stone', 22, { dmg: 8 * k, g: 9, vy: c.dy * 22 + 2.5 });
    else if (s === 'sword') addShot(c, 'slash', 6, { dmg: 13 * k, r: 1.8, life: 0.18, pierce: true });
    else if (s === 'claw') addShot(c, 'claw', 7, { dmg: 14 * k, r: 2, life: 0.18, pierce: true, magic: true });
    else if (s === 'arrow') addShot(c, 'arrow', 34, { dmg: 10 * k });
    else if (s === 'fireball') addShot(c, 'fire', 24, { dmg: 15 * k, r: 0.8, magic: true });
    else if (s === 'sun') addShot(c, 'sun', 26, { dmg: 14 * k, r: 0.8, magic: true });
    else if (s === 'tornado') addShot(c, 'tornado', 10, { dmg: 24 * k, r: 2, life: 2.4, magic: true, pierce: true, y: 1.6, vy: 0 });
    else if (s === 'spear') addShot(c, 'spear', 40, { dmg: 20 * power(c.l), magic: true, pierce: true });
    else if (s === 'hammer') { const x = c.x + Math.sin(c.a) * 3, z = c.z + Math.cos(c.a) * 3; addShot(c, 'hammer', 0, { x, z, y: 7, vy: -18, dmg: 26 * k, r: 2.2, life: 0.42, magic: true, pierce: true }); }
    else if (s === 'drake' || s === 'guard') { const t = prop(s, c, -1.5); t.dmg = (s === 'drake' ? 11 : 9) * k; }
    else if (s === 'nova') { const t = prop('nova', c, 0); t.dmg = 38 * k; }
    else if (s === 'tree') { prop('tree', c, 2.4); if (p) { p.shield = 25 * k; p.shieldT = 5; } }
    else if (s === 'wall') prop('wall', c, 3);
    else if (s === 'step') prop('step', c, 3.5);
    else if (s === 'heal') { if (p) p.hp = Math.min(100, Math.round(p.hp + 30 * k)); burst(c.x, c.y + 1.5, c.z, 0x86efac, 14); }
    else if (s === 'ward') { if (p) p.ward = 4 * k; }
    else if (s === 'sshield') { if (p) { p.shield = 40 * k; p.shieldT = 4; } }
    else if (s === 'absorb') { if (p) p.absorb = 2 * k; }
    else if (s === 'fly') { if (p) { p.fly = 4 * k; p.vy = 7; } }
    else if (s === 'dash') burst(c.x, c.y + 1, c.z, 0xffffff, 10);
    else if (s === 'sstep') { burst(c.x, c.y + 1, c.z, 0x7c3aed, 12); burst(c.tx, c.y + 1, c.tz, 0x7c3aed, 12); }
  }
  function hurt(e, dmg, by, magic, holy) {
    if (e.dead || e.safe > 0 || match.ph !== 'play') return;
    dmg = Math.round(dmg);
    if (!holy && e.absorb > 0) { e.absorb = 0; e.hp = Math.min(100, e.hp + dmg); burst(e.x, e.y + 1, e.z, 0xe879f9, 10); return; }
    if (magic && e.ward > 0) dmg = Math.round(dmg * 0.4);
    if (!holy && e.shield > 0) { const b = Math.min(e.shield, dmg); e.shield -= b; dmg -= b; }
    e.hp = Math.max(0, e.hp - dmg); if (e === me) { shake = 0.25; if (window.FL_HIT) FL_HIT(); }
    if (e.hp <= 0) {
      e.dead = 3; burst(e.x, e.y + 1, e.z, 0x8b5cf6, 16);
      if (e === me) $('make').style.display = 'none';
      const ko = { k: 'ko', by, vt: e.team }; send(ko); gotKo(ko);
    }
  }
  function gotKo(m) {
    if (m.by === myId) kos++;
    if (isHost() && match.ph === 'play') { match.score[m.vt === 0 ? 1 : 0]++; if (match.score.some(x => x >= size * 3)) finish(); }
  }
  function special(m, from) { // 관리자 특수 스킬 (친구가 보낸 것은 서버가 확인한 것만 들어와요)
    const list = everyone();
    if (m.s === 'judge') { list.filter(e => e.team !== m.t).forEach(e => { burst(e.x, e.y + 3, e.z, 0xfde047, 14); if (mine(e)) hurt(e, 60, from, true, true); }); shake = 0.6; banner('⚡ 신의 심판!'); }
    else if (m.s === 'bless') { list.filter(e => e.team === m.t).forEach(e => { if (!e.dead) e.hp = 100; burst(e.x, e.y + 2, e.z, 0x86efac, 14); }); banner('✨ 대회복!'); }
  }
  let bannerT = 0, bannerText = '';
  function banner(t, s) { bannerText = t; bannerT = s || 2; }

  function use(key) {
    if (!playing || inHub || !me || me.dead || match.ph === 'end' || (cds[key] || 0) > 0) return;
    const skill = RACES[me.race].sk.find(s => s[0] === key); if (!skill) return;
    if (key === 'make') { $('make').style.display = 'flex'; return; }
    cds[key] = skill[3] * (1 - 0.05 * (lv(key) - 1));
    fire(key, lv(key));
  }
  function fire(s, level) {
    const t = nearest(me, me.team, s === 'sword' || s === 'claw' ? 6 : 30);
    if (t) me.a = Math.atan2(t.x - me.x, t.z - me.z); // 가까운 상대를 자동으로 겨눠요
    let dx = Math.sin(me.a), dy = 0, dz = Math.cos(me.a);
    if (t) { const vx = t.x - me.x, vy = t.y - me.y, vz = t.z - me.z, d = Math.hypot(vx, vy, vz) || 1; dx = vx / d; dy = vy / d; dz = vz / d; }
    const r2 = v => Math.round(v * 100) / 100;
    const c = { k: 'c', o: myId, t: me.team, s, l: level, x: r2(me.x), y: r2(me.y), z: r2(me.z), a: r2(me.a), dx: r2(dx), dy: r2(dy), dz: r2(dz) };
    if (s === 'dash') me.dash = 0.2;
    if (s === 'sstep') { c.tx = r2(t ? t.x - Math.sin(t.a) * 1.8 : me.x + dx * 8); c.tz = r2(t ? t.z - Math.cos(t.a) * 1.8 : me.z + dz * 8); cast(c); me.x = c.tx; me.z = c.tz; if (t) me.y = t.y; }
    else cast(c);
    send(c);
  }
  $('make').onclick = e => { const m = e.target.dataset.m; $('make').style.display = 'none'; if (!m || !me || me.dead || (cds.make || 0) > 0) return; cds.make = 4 * (1 - 0.05 * (lv('make') - 1)); fire(m, lv('make')); };

  /* ---------- 움직임 ---------- */
  function move(e, mx, mz, dt) {
    if (e.dash > 0) { e.dash -= dt; e.x += Math.sin(e.a) * 34 * dt; e.z += Math.cos(e.a) * 34 * dt; }
    else if (mx || mz) { const sp = e.race === 'goblin' ? 8 : 7.2; e.x += mx * sp * dt; e.z += mz * sp * dt; e.a = Math.atan2(mx, mz); }
    const oy = e.y;
    if (e.fly > 0) { e.fly -= dt; const up = e === me && held.jump; e.vy = up ? 7 : e.y > 3.5 && !up ? -3 : e.y < 2.5 ? 4 : 0; } else e.vy -= GRAV * dt;
    e.y = Math.min(10, e.y + e.vy * dt);
    let floor = 0;
    for (const t of things) if (t.kind === 'step' && Math.hypot(e.x - t.x, e.z - t.z) < t.rad && oy >= t.y - 0.05 && e.y <= t.y) floor = Math.max(floor, t.y);
    if (e.y <= floor) { e.y = floor; e.vy = 0; e.jumps = 0; }
    const d = Math.hypot(e.x, e.z); if (d > R - 0.8) { e.x *= (R - 0.8) / d; e.z *= (R - 0.8) / d; }
    for (const [px, pz] of PILLARS) { const dx = e.x - px, dz = e.z - pz, q = Math.hypot(dx, dz); if (q < 1.6 && e.y < 5) { e.x = px + dx / (q || 1) * 1.6; e.z = pz + dz / (q || 1) * 1.6; } }
  }
  function jump() { if (!me || me.dead || me.fly > 0) return; const max = me.race === 'shadow' ? 3 : 1; if (me.jumps < max && (me.jumps > 0 || me.vy === 0 || max > 1)) { me.vy = 9.5; me.jumps++; } }
  function timers(e, dt) {
    if (e.shieldT > 0) { e.shieldT -= dt; if (e.shieldT <= 0) e.shield = 0; }
    for (const k of ['ward', 'absorb', 'safe', 'swing']) if (e[k] > 0) e[k] -= dt;
  }
  function botThink(b, dt) {
    if (b.dead) { b.dead -= dt; if (b.dead <= 0) spawn(b); return; }
    const t = nearest(b, b.team); let mx = 0, mz = 0;
    if (t) { const dx = t.x - b.x, dz = t.z - b.z, d = Math.hypot(dx, dz) || 1, melee = b.race === 'human'; if (d > (melee ? 1.8 : 9)) { mx = dx / d * 0.6; mz = dz / d * 0.6; } else { mx = -dz / d * 0.4; mz = dx / d * 0.4; } }
    move(b, mx, mz, dt);
    b.cool = (b.cool === undefined ? 1.5 : b.cool) - dt;
    if (match.ph === 'play' && t && b.cool <= 0) {
      const d = Math.hypot(t.x - b.x, t.z - b.z) || 1; if (d > (b.race === 'human' ? 2.5 : 18)) return;
      b.cool = 1.4 + Math.random(); b.a = Math.atan2(t.x - b.x, t.z - b.z);
      const c = { k: 'c', o: b.id, t: b.team, s: RACES[b.race].sk[0][0], l: 1, x: b.x, y: b.y, z: b.z, a: b.a, dx: (t.x - b.x) / d, dy: (t.y - b.y) / d, dz: (t.z - b.z) / d };
      cast(c); send(c);
    }
  }

  /* ---------- 방장: 팀 나누기 · 로봇 · 점수 · 시간 ---------- */
  function hostWork(dt) {
    const humans = [myId, ...Object.keys(others)].sort();
    humans.forEach(id => { if (match.teams[id] === undefined) { const n = [0, 1].map(t => humans.filter(h => match.teams[h] === t).length); match.teams[id] = n[0] <= n[1] ? 0 : 1; } });
    Object.keys(match.teams).forEach(id => { if (!humans.includes(id)) delete match.teams[id]; });
    if (match.ph === 'play' || match.ph === 'end') {
      [0, 1].forEach(team => { // 사람이 들어오면 로봇이 빠지고, 나가면 로봇이 채워요
        const need = Math.max(0, size - humans.filter(h => match.teams[h] === team).length), have = bots.filter(b => b.team === team);
        have.slice(need).forEach(b => { drop(b); bots.splice(bots.indexOf(b), 1); });
        for (let i = have.length; i < need; i++) { const race = ['goblin', 'goblin', 'human', 'elf'][(Math.random() * 4) | 0]; const b = fighter('bot' + (++match.n), '로봇 ' + match.n, race, team); spawn(b); bots.push(b); }
      });
    }
    if (match.ph === 'wait' && humans.length >= size * 2) startMatch();
    if (match.ph === 'play') { match.left -= dt; if (match.left <= 0) finish(); }
    if (match.ph === 'end') { match.left -= dt; if (match.left <= 0) { match.ph = 'wait'; bots.forEach(drop); bots = []; } }
  }
  function startMatch() { match.ph = 'play'; match.score = [0, 0]; match.left = 180; bots.forEach(drop); bots = []; }
  function finish() { match.ph = 'end'; match.left = 8; }
  let seenPh = 'wait';
  function phaseChanged() {
    if (match.ph === seenPh) return; const was = seenPh; seenPh = match.ph;
    if (match.ph === 'play') { kos = 0; me.team = match.teams[myId] || 0; spawn(me); for (const k in cds) delete cds[k]; yaw = me.team === 0 ? Math.PI / 2 : -Math.PI / 2; banner('⚔️ 결투 시작!'); }
    if (match.ph === 'end' && was === 'play') {
      const [a, b] = match.score, win = a === b ? null : (a > b ? 0 : 1) === me.team;
      banner(win === null ? '🤝 무승부' : win ? '🏆 승리!' : '😢 패배', 7);
      const n = ++rewarded;
      rpc('sk_reward', { p_win: win === true, p_kos: kos }).then(r => { if (r && n === rewarded) { state.coins = r.coins; if (r.gain) banner(bannerText + '\n🪙 +' + r.gain + ' 코인', 6); } }).catch(() => {});
    }
  }

  /* ---------- 한 프레임 ---------- */
  function input(dt) {
    let ix = (held.right ? 1 : 0) - (held.left ? 1 : 0) + joy.x, iy = (held.fwd ? 1 : 0) - (held.back ? 1 : 0) - joy.y; const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
    move(me, Math.sin(yaw) * iy - Math.cos(yaw) * ix, Math.cos(yaw) * iy + Math.sin(yaw) * ix, dt);
  }
  function glide(q, dt) { const ease = Math.min(1, dt * 12); if (q.tx === undefined) return; q.x += (q.tx - q.x) * ease; q.y += (q.ty - q.y) * ease; q.z += (q.tz - q.z) * ease; let d = q.ta - q.a; d = Math.atan2(Math.sin(d), Math.cos(d)); q.a += d * ease; }
  function hubStep(dt) {
    const now = Date.now();
    for (const id in others) { const q = others[id]; if (now - q.seen > 7000) { drop(q); delete others[id]; } else glide(q, dt); }
    input(dt);
    spins.forEach(o => { o.rotation.y += dt * 0.8; });
    near = STATIONS.find(st => Math.hypot(me.x - st[1], me.z - st[2]) < 3.6) || null;
    everyone().forEach(e => animate(e, dt));
  }
  function step(dt) {
    if (inHub) return hubStep(dt);
    for (const k in cds) cds[k] = Math.max(0, cds[k] - dt);
    const now = Date.now();
    for (const id in others) { const q = others[id]; if (now - q.seen > 5000) { drop(q); delete others[id]; } }
    const host = isHost();
    if (host) hostWork(dt);
    me.team = match.teams[myId] ?? me.team;
    phaseChanged();
    if (me.dead) { me.dead -= dt; if (me.dead <= 0) spawn(me); }
    else input(dt);
    timers(me, dt);
    Object.values(others).concat(host ? [] : bots).forEach(q => { glide(q, dt); timers(q, dt); });
    if (host) bots.forEach(b => { botThink(b, dt); timers(b, dt); });

    things = things.filter(t => {
      t.life -= dt;
      if (t.kind === 'drake' || t.kind === 'guard') {
        const o = byId(t.o); if (!o || o.dead) { scene.remove(t.m); return false; }
        const k = Math.min(1, dt * 4); t.x += (o.x + Math.cos(o.a) * 2.2 - t.x) * k; t.y += (o.y + 2.6 - t.y) * k; t.z += (o.z - Math.sin(o.a) * 2.2 - t.z) * k; t.t -= dt;
        const e = nearest(t, t.team, 18); if (e) t.m.rotation.y = Math.atan2(e.x - t.x, e.z - t.z);
        if (e && t.t <= 0 && match.ph === 'play') { t.t = t.kind === 'drake' ? 1.1 : 0.9; const vx = e.x - t.x, vy = e.y + 1.2 - t.y, vz = e.z - t.z, d = Math.hypot(vx, vy, vz) || 1; addShot({ t: t.team, o: t.o, x: t.x, y: t.y - 1.3, z: t.z, dx: vx / d, dy: vy / d, dz: vz / d }, t.kind === 'drake' ? 'fire' : 'claw', 20, { dmg: t.dmg, r: 0.9, magic: true }); }
      }
      if (t.kind === 'nova') {
        t.t -= dt; t.m.children[0].scale.setScalar(t.done ? 1.4 : 1 - Math.max(0, t.t) * 0.6);
        if (t.t <= 0 && !t.done) { t.done = true; shake = 0.4; burst(t.x, 2, t.z, 0xfff4b0, 40); everyone().forEach(e => { if (e.team !== t.team && mine(e) && Math.hypot(e.x - t.x, e.z - t.z) < 10) hurt(e, t.dmg, t.o, true, true); }); things.forEach(w => { if (w.team !== t.team && (w.kind === 'wall' || w.kind === 'guard') && Math.hypot(w.x - t.x, w.z - t.z) < 10) w.life = 0; }); }
      }
      t.m.position.set(t.x, t.y, t.z);
      if (t.life > 0) return true; scene.remove(t.m); return false;
    });
    shots = shots.filter(s => {
      s.life -= dt; s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      let alive = s.life > 0 && Math.hypot(s.x, s.z) < R + 3 && s.y > -0.5;
      if (alive) for (const w of things) if ((w.kind === 'wall' || w.kind === 'tree') && w.team !== s.team && s.y < 3.2 && Math.hypot(s.x - w.x, s.z - w.z) < w.rad) { if (!s.hit.has(w)) { s.hit.add(w); w.hp -= s.dmg; if (w.hp <= 0) w.life = 0; } if (!s.pierce) alive = false; }
      if (alive) for (const e of enemiesOf(s.team)) {
        if (s.hit.has(e.id) || Math.hypot(s.x - e.x, s.z - e.z) > s.r + 0.5 || s.y < e.y - s.r || s.y > e.y + 2.3 + s.r) continue;
        s.hit.add(e.id); if (mine(e)) hurt(e, s.dmg, s.o, s.magic); burst(s.x, s.y, s.z, s.magic ? 0xfb923c : 0xffffff, 6);
        if (!s.pierce) { alive = false; break; }
      }
      if (!alive) { scene.remove(s.m); return false; }
      s.m.position.set(s.x, s.y, s.z); if (s.kind === 'tornado') s.m.rotation.y += dt * 14; if (s.kind === 'stone') s.m.rotation.x += dt * 9;
      if (s.kind === 'fire' || s.kind === 'sun' || s.kind === 'tornado') if (Math.random() < 0.5) spark(s.x, s.y, s.z, s.kind === 'sun' ? 0xfde047 : 0xf97316, 0.35, 0.3, 1);
      return true;
    });
    sparks.forEach(p => { if (p.life <= 0) return; p.life -= dt; p.m.position.y += p.vy * dt; const k = Math.max(0, p.life / p.max); p.m.material.opacity = k; p.m.scale.setScalar(p.size * (0.4 + k)); if (p.life <= 0) p.m.visible = false; });
    everyone().forEach(e => animate(e, dt));
  }
  function view(dt) {
    shake = Math.max(0, shake - dt);
    const dist = 9.5, cp = Math.cos(pitch), sx = (Math.random() - 0.5) * shake, sy = (Math.random() - 0.5) * shake;
    camera.position.set(me.x - Math.sin(yaw) * dist * cp + sx, me.y + 2 + Math.sin(pitch) * dist + sy, me.z - Math.cos(yaw) * dist * cp);
    camera.lookAt(me.x, me.y + 1.8, me.z);
    renderer.render(scene, camera);
  }
  let hudT = 0;
  function hud(dt) {
    bannerT -= dt; hudT -= dt; if (hudT > 0) return; hudT = 0.1;
    if (inHub) {
      $('h-time').textContent = '👥 로비 ' + (1 + Object.keys(others).length) + '명';
      $('center').textContent = bannerT > 0 ? bannerText : (!state.race ? '🎲 종족 제단에서 첫 종족을 뽑아요' : '');
      $('act').style.display = near ? 'block' : 'none'; if (near) $('act').textContent = near[0] + ' 열기';
      return;
    }
    const humans = 1 + Object.keys(others).length;
    $('h-score').textContent = '🔵 ' + match.score[0] + ' : ' + match.score[1] + ' 🔴';
    $('h-time').textContent = match.ph === 'play' ? '⏱ ' + Math.ceil(match.left) + '초' : '👥 ' + humans + '/' + size * 2;
    $('h-hp').textContent = '❤️ ' + me.hp + (me.team === 0 ? ' · 🔵팀' : ' · 🔴팀');
    let c = bannerT > 0 ? bannerText : '';
    if (!c && me.dead) c = Math.ceil(me.dead) + '초 뒤 부활';
    if (!c && match.ph === 'wait') c = size + 'vs' + size + ' 대기 중 (' + humans + '/' + size * 2 + ')' + (room.length > 2 && room.slice(2) !== 'q' ? '\n방 코드: ' + room.slice(2) : '') + (isHost() ? '' : '\n방장이 시작하기를 기다려요');
    $('center').textContent = c;
    $('start').style.display = match.ph === 'wait' && isHost() ? 'block' : 'none';
    document.querySelectorAll('#skills .k[data-s]').forEach(b => { const s = RACES[me.race].sk.find(x => x[0] === b.dataset.s); if (s) b.querySelector('i').style.height = Math.min(100, 100 * (cds[s[0]] || 0) / s[3]) + '%'; });
  }
  let last = 0, sendT = 0, avT = 0, slow = 0, frames = 0;
  function loop(t) {
    if (!playing) return;
    const real = (t - last) / 1000 || 0.016, dt = Math.min(0.05, real); last = t;
    // 느린 기기면 화질을 스스로 낮춰요
    frames++; slow += real; if (frames >= 90) { if (slow / frames > 1 / 40 && quality > 0) { quality--; applyQuality(); } frames = 0; slow = 0; }
    step(dt); view(dt); hud(dt);
    sendT -= dt; avT -= dt;
    if (sendT <= 0) { sendT = inHub ? 0.3 : 0.16; sendState(); }
    requestAnimationFrame(loop);
  }

  /* ---------- 친구와 주고받기 ---------- */
  function send(m) { if (playing) post({ type: 'sablox-mp-data', d: JSON.stringify(m) }); }
  const r2 = v => Math.round(v * 100) / 100;
  const pack = e => ({ x: r2(e.x), y: r2(e.y), z: r2(e.z), a: r2(e.a), hp: e.hp, r: e.race, d: e.dead > 0 ? 1 : 0, sf: e.safe > 0 ? 1 : 0 });
  let lastSig = '', lastSend = 0;
  function sendState() {
    const m = Object.assign({ k: 's', size }, pack(me));
    if (inHub) { // 로비는 움직였을 때만 (가만히 있으면 2초마다)
      const sig = m.x + ',' + m.y + ',' + m.z + ',' + m.a + ',' + m.r;
      if (sig === lastSig && Date.now() - lastSend < 2000) return; lastSig = sig; lastSend = Date.now();
    }
    if (avT <= 0) { avT = 2; m.av = myAv; }
    if (!inHub && isHost()) { m.m = { ph: match.ph, score: match.score, left: Math.round(match.left), teams: match.teams, map: match.map, n: match.n }; m.bots = bots.map(b => Object.assign({ id: b.id, name: b.name, t: b.team }, pack(b))); }
    send(m);
  }
  const num = (v, lo, hi) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo);
  function apply(q, m) {
    if (RACES[m.r]) q.race = m.r;
    q.tx = num(m.x, -R, R); q.ty = num(m.y, 0, 12); q.tz = num(m.z, -R, R); q.ta = num(m.a, -7, 7); q.hp = num(m.hp, 0, 100); q.dead = m.d ? 1 : 0; q.safe = m.sf ? 0.3 : 0;
  }
  const lastCast = {};
  const SKILLS = new Set(Object.values(RACES).flatMap(r => r.sk.map(s => s[0])).concat(MADE));
  function onNet(from, name, m, adm) {
    if (!playing || !from || from === myId || !m || typeof m !== 'object') return;
    if (m.k === 's') {
      if (!RACES[m.r] || m.size !== size) return;
      let q = others[from];
      if (!q) { q = others[from] = fighter(from, String(name || '친구').slice(0, 14), m.r, 0); q.x = num(m.x, -R, R); q.z = num(m.z, -R, R); q.a = num(m.a, -7, 7); }
      apply(q, m); q.seen = Date.now(); if (m.av) q.av = cleanAv(m.av);
      const hostId = [myId, ...Object.keys(others)].sort()[0];
      if (!inHub && m.m && from === hostId) {
        match.ph = ['wait', 'play', 'end'].includes(m.m.ph) ? m.m.ph : 'wait'; match.score = [num(m.m.score && m.m.score[0], 0, 99), num(m.m.score && m.m.score[1], 0, 99)]; match.left = num(m.m.left, 0, 600); match.n = num(m.m.n, 0, 1e6);
        match.teams = {}; Object.keys(m.m.teams || {}).slice(0, 12).forEach(id => { match.teams[id] = m.m.teams[id] ? 1 : 0; });
        if (MAPS[m.m.map] && m.m.map !== match.map) { match.map = m.m.map; buildArena(match.map); }
        const list = Array.isArray(m.bots) ? m.bots.slice(0, 10) : [];
        bots = bots.filter(b => { if (list.some(x => x.id === b.id)) return true; drop(b); return false; });
        list.forEach(x => { if (!RACES[x.r]) return; let b = bots.find(y => y.id === x.id); if (!b) { b = fighter(String(x.id).slice(0, 12), String(x.name || '로봇').slice(0, 10), x.r, x.t ? 1 : 0); b.x = num(x.x, -R, R); b.z = num(x.z, -R, R); bots.push(b); } b.team = x.t ? 1 : 0; apply(b, x); });
      }
      if (match.teams[from] !== undefined) q.team = match.teams[from];
    } else if (inHub) return;
    else if (m.k === 'c') {
      const q = byId(m.o); if (!q || q === me || !SKILLS.has(m.s) || (m.o !== from && !String(m.o).startsWith('bot'))) return;
      const own = RACES[q.race].sk.map(s => s[0]); if (!own.includes(m.s) && !(q.race === 'shadow' && MADE.includes(m.s))) return;
      const key = m.o + m.s, now = Date.now(); if (now - (lastCast[key] || 0) < 300) return; lastCast[key] = now;
      cast({ o: m.o, t: q.team, s: m.s, l: num(m.l, 1, 5), x: num(m.x, -R, R), y: num(m.y, 0, 12), z: num(m.z, -R, R), a: num(m.a, -7, 7), dx: num(m.dx, -1, 1), dy: num(m.dy, -1, 1), dz: num(m.dz, -1, 1), tx: num(m.tx, -R, R), tz: num(m.tz, -R, R) });
    } else if (m.k === 'ko') gotKo({ by: m.by, vt: m.vt ? 1 : 0 });
    else if (m.k === 'adm' && adm === true) special({ s: m.s, t: m.t ? 1 : 0 }, from);
  }

  /* ---------- 입장 · 나가기 · 조작 ---------- */
  function buttons() {
    const keys = ['J', 'K', 'L', 'U', 'I', 'O'];
    $('skills').innerHTML = '<button class="k" data-j title="점프 (Space)">⤒<small>점프</small></button>' + RACES[me.race].sk.map((s, i) => '<button class="k" data-s="' + s[0] + '" title="' + s[2] + ' (' + keys[i] + ')">' + s[1] + '<small>' + s[2] + '</small><i></i></button>').join('');
  }
  function clearWorld() {
    everyone().forEach(drop); shots.forEach(x => scene.remove(x.m)); things.forEach(t => scene.remove(t.m)); shots = []; things = []; others = {}; bots = []; me = null;
    for (const k in held) held[k] = false; joy.x = joy.y = 0; $('joy').firstChild.style.transform = '';
    ['start', 'act'].forEach(id => { $(id).style.display = 'none'; }); $('center').textContent = ''; ['make', 'adm', 'up'].forEach(id => { $(id).style.display = 'none'; });
  }
  function screen(hubMode) {
    inHub = hubMode; $('lobby').style.display = 'none'; $('hud').style.display = 'flex'; $('pad').style.display = 'block';
    ['h-score', 'h-hp', 'leave'].forEach(id => { $(id).style.display = hubMode ? 'none' : ''; }); $('h-menu').style.display = hubMode ? '' : 'none';
  }
  function run() { resize(); if (!playing) { playing = true; last = performance.now(); requestAnimationFrame(loop); } }
  const openMenu = card => { $('lobby').style.display = 'block'; for (const k in held) held[k] = false; joy.x = joy.y = 0; if (card) $(card).scrollIntoView({ block: 'start' }); else $('lobby').scrollTop = 0; };
  const closeMenu = () => { if (inHub) $('lobby').style.display = 'none'; };
  function goHub() {
    try { init3d(); } catch (e) { inHub = false; openMenu(); $('close-menu').style.display = 'none'; $('msg').textContent = '이 기기에서는 3D 화면을 열 수 없어요.'; return; }
    if (playing) clearWorld();
    screen(true); room = 'hub'; size = 0; near = null; bannerT = 0; match = { ph: 'wait', score: [0, 0], left: 0, teams: {}, map: 'hub', n: 0 };
    buildArena('hub');
    me = fighter(myId, myName, state.race || 'none', 0); me.av = cleanAv(myAv); me.x = (Math.random() - 0.5) * 5; me.z = -5; me.a = 0; yaw = 0; lastSig = '';
    buttons(); run();
    post({ type: 'sablox-mp-room', mode: 'hub' }); post({ type: 'sablox-room', room: 'hub' });
  }
  function enter(toRoom) {
    if (!state.race) return;
    try { init3d(); } catch (e) { return; }
    if (playing) clearWorld();
    const code = $('code').value.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 4);
    room = toRoom || 'v' + mode + (code || 'q'); size = Number(room[1]) || 1;
    match = { ph: 'wait', score: [0, 0], left: 0, teams: {}, map: mapKey, n: 0 }; seenPh = 'wait';
    screen(false); buildArena(mapKey);
    me = fighter(myId, myName, state.race, 0); me.av = cleanAv(myAv); spawn(me); yaw = Math.PI / 2;
    joinedAt = inFrame ? Date.now() : 0; bannerT = 0;
    buttons(); run();
    post({ type: 'sablox-mp-room', mode: room }); post({ type: 'sablox-room', room });
  }
  function leave() { goHub(); load(); }
  $('h-menu').onclick = () => openMenu();
  $('close-menu').onclick = closeMenu;
  $('act').onclick = () => { if (!near) return; if (near[4] === 'up') { if (state.race) { upList(); $('up').style.display = 'flex'; } else openMenu('card-race'); } else openMenu(near[4]); };
  $('enter').onclick = () => enter();
  $('leave').onclick = leave;
  $('start').onclick = () => { if (playing && isHost() && match.ph === 'wait') startMatch(); };

  let joyId = null, lookId = null, lookX = 0, lookY = 0;
  const stick = e => { const r = $('joy').getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; if (window.FL_JOY) FL_JOY(joy, 'x', 'y'); $('joy').firstChild.style.transform = 'translate(' + x * 90 + '%,' + y * 90 + '%)'; };
  $('pad').addEventListener('pointerdown', e => {
    e.preventDefault(); const k = e.target.closest('.k');
    if (k) { if (k.dataset.s) use(k.dataset.s); else { held.jump = true; k.dataset.id = e.pointerId; jump(); } return; }
    try { $('pad').setPointerCapture(e.pointerId); } catch (x) { /* 무시 */ }
    if (e.target.closest('#joy')) { joyId = e.pointerId; stick(e); } else { lookId = e.pointerId; lookX = e.clientX; lookY = e.clientY; }
  });
  $('pad').addEventListener('pointermove', e => {
    if (e.pointerId === joyId) stick(e);
    else if (e.pointerId === lookId) { yaw -= (e.clientX - lookX) * 0.006*(window.FL_SENS||1); pitch = Math.max(0.12, Math.min(1.1, pitch + (e.clientY - lookY) * 0.004)); lookX = e.clientX; lookY = e.clientY; }
  });
  const release = e => { held.jump = false; if (e.pointerId === joyId) { joyId = null; joy.x = joy.y = 0; $('joy').firstChild.style.transform = ''; } if (e.pointerId === lookId) lookId = null; };
  addEventListener('pointerup', release); addEventListener('pointercancel', release);
  const KEYS = { KeyW: 'fwd', ArrowUp: 'fwd', KeyS: 'back', ArrowDown: 'back', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'jump' };
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { closeMenu(); return; }
    if (!playing || $('lobby').style.display === 'block' || /^(INPUT|SELECT)$/.test(e.target.tagName)) return;
    if (e.code === 'KeyE' && inHub) { $('act').onclick(); return; }
    if (KEYS[e.code]) { e.preventDefault(); if (KEYS[e.code] === 'jump' && !e.repeat) jump(); held[KEYS[e.code]] = true; return; }
    const i = ['KeyJ', 'KeyK', 'KeyL', 'KeyU', 'KeyI', 'KeyO'].indexOf(e.code);
    if (i >= 0 && RACES[me.race].sk[i]) use(RACES[me.race].sk[i][0]);
  });
  addEventListener('keyup', e => { if (KEYS[e.code]) held[KEYS[e.code]] = false; });
  addEventListener('blur', () => { for (const k in held) held[k] = false; });

  addEventListener('message', e => {
    if (inFrame && e.source !== window.parent) return;
    const d = e.data || {};
    if (d.type === 'sablox-init' && d.user) {
      myId = d.user.id || myId; myName = String(d.user.name || '나').slice(0, 14); myAv = d.avatar || myAv; if (d.lowfx) quality = 0;
      Promise.all([load(), ready]).then(() => { if (playing) return; const j = String(d.joinRoom || ''); if (/^v[1-5][a-z0-9]{1,4}$/.test(j) && state.race) enter(j); else goHub(); });
    } else if (d.type === 'sablox-avatar') { myAv = d.avatar || myAv; if (me) me.av = cleanAv(myAv); }
    else if (d.type === 'sablox-rpc-result' && waiting[d.id]) { const w = waiting[d.id]; delete waiting[d.id]; if (d.error || d.data === null) w.no(new Error(d.error || 'empty')); else w.ok(d.data); }
    else if (d.type === 'sablox-mp-data' && typeof d.d === 'string') { let m; try { m = JSON.parse(d.d); } catch (x) { return; } onNet(d.from, d.name, m, d.adm); }
  });
  window.__sk = { RACES, get me() { return me; }, get others() { return others; }, get bots() { return bots; }, get match() { return match; }, get quality() { return quality; }, get inHub() { return inHub; }, get state() { return state; } }; // 시험용
  if (inFrame) post({ type: 'sablox-ready' }); else Promise.all([load(), ready]).then(goHub);
})();
