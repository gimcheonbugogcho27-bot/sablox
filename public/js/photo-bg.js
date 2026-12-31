/* 게임 배경을 실제 사진(Poly Haven, CC0)으로 바꿔요. 사진은 브라우저 캐시(Cache Storage)에 저장해 다음부터는 내려받지 않아요.
   three.js 게임: 화면을 그리는 순간에만 배경을 갈아 끼우고 바로 돌려놓아서 게임 코드는 그대로예요. */
(() => {
  'use strict';
  const CACHE = 'bg-v1';
  // [밝을 때, 어두울 때]
  const THEMES = {
    egg: ['meadow', 'night'], feedthrow: ['meadow', 'night'], garden: ['meadow', 'night'], petride: ['meadow', 'night'], poop: ['meadow', 'night'], mapplay: ['meadow', 'night'], tower: ['meadow', 'night'],
    fisch: ['beach', 'night'], treasure: ['beach', 'night'], forest99: ['forest', 'night'], icetag: ['snow', 'night'], soccer: ['stadium', 'night'], skillpvp: ['sunset', 'night'],
    racing: ['city', 'night'], rivals: ['city', 'night'], zombie: ['city', 'night'], speed: ['sky', 'night'], toh: ['sky', 'night'], studio: ['sky', 'night'], 'studio-edit': ['sky', 'night'], speeddraw: ['sunset', 'night'],
    fashion: ['hall', 'hall'], doors: ['night', 'night'], mm2: ['night', 'night'], chess: ['hall', 'hall'], quiz: ['hall', 'hall'], blockblast: ['sunset', 'sunset']
  };
  const FLAT = { chess: .62, quiz: .55, blockblast: .5 }; // 2D 화면: 사진 위를 어둡게 덮는 정도
  const key = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const theme = THEMES[key];
  if (!theme) return;
  try { if (JSON.parse(localStorage.getItem('fl_kit') || '{}').visual === 0) return; } catch (e) { /* 기본: 켬 */ } // 설정에서 끌 수 있어요
  try { if (JSON.parse(localStorage.getItem('fl_kit') || '{}').data) return; } catch (e) { /* 설정 없음 */ } // 데이터 절약: 배경 사진을 받지 않아요
  const images = {}, urls = {}, haze = {};

  // 바닥 사진 (이름: 주소)
  const GROUND = { grass: '/img/sk3d/grass_d.jpg?v=1', snow: '/img/sk3d/snow_d.jpg?v=1', stone: '/img/sk3d/cobble_d.jpg?v=1', sand: '/img/bg/sand.jpg?v=1', dirt: '/img/bg/dirt.jpg?v=1' };
  async function load(name, store) {
    const url = GROUND[name] || '/img/bg/' + name + '.jpg?v=1';
    let res = store && await store.match(url);
    if (!res) {
      res = await fetch(url);
      if (!res.ok || !/image/.test(res.headers.get('content-type') || '')) throw new Error('bg ' + name);
      if (store) store.put(url, res.clone()).catch(() => {});
    }
    const src = URL.createObjectURL(await res.blob()), img = new Image();
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = src; });
    // 지평선 색 (안개를 사진에 맞춰요)
    const c = document.createElement('canvas'); c.width = 64; c.height = 1;
    const g = c.getContext('2d'); g.drawImage(img, 0, img.height * .46, img.width, img.height * .03, 0, 0, 64, 1);
    const d = g.getImageData(0, 0, 64, 1).data; let r = 0, gg = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
    haze[name] = [r / 64 / 255, gg / 64 / 255, b / 64 / 255];
    images[name] = img; urls[name] = src;
  }

  async function preload() {
    let store = null;
    try { store = await caches.open(CACHE); (await caches.keys()).forEach(k => { if (/^bg-/.test(k) && k !== CACHE) caches.delete(k); }); } catch (e) { /* 캐시를 못 쓰면 그냥 받아요 */ }
    const grounds = key in FLAT ? [] : Object.keys(GROUND);
    await Promise.all([...new Set(theme), ...grounds].map(n => load(n, store).catch(() => {})));
    if (key in FLAT && images[theme[0]]) {
      const s = document.createElement('style'), a = FLAT[key];
      s.textContent = `body{background:linear-gradient(rgba(10,10,25,${a}),rgba(10,10,25,${a})),url("${urls[theme[0]]}") center 45%/cover fixed !important}`;
      document.head.appendChild(s);
    }
    window.__photoBg = { key, loaded: Object.keys(images) };
  }
  preload();

  const T = window.THREE;
  if (!T || !T.Scene || (key in FLAT)) return;
  const tex = {};
  // three.js 판마다 색 공간 이름이 달라요 (r128: encoding, r158: colorSpace)
  const paint = (t, renderer) => { if ('outputColorSpace' in renderer) t.colorSpace = renderer.outputColorSpace; else t.encoding = renderer.outputEncoding; t.needsUpdate = true; return t; };
  const textureFor = (name, renderer) => {
    const k = name + (renderer.outputColorSpace || renderer.outputEncoding);
    if (!tex[k]) { const t = new T.Texture(images[name]); t.mapping = T.EquirectangularReflectionMapping; tex[k] = paint(t, renderer); }
    return tex[k];
  };
  // 넓고 납작한 바닥에는 원래 색에 어울리는 실제 바닥 사진을 입혀요 (물빛 바닥은 그대로)
  const groundKind = c => {
    const max = Math.max(c.r, c.g, c.b), min = Math.min(c.r, c.g, c.b);
    if (c.b === max && c.b - c.r > .12) return null;
    if (min > .72) return 'snow';
    if (max - min < .09) return 'stone';
    if (c.g === max && c.g - c.r > .05) return 'grass';
    if (c.r === max) return c.r > .65 && c.g > .5 ? 'sand' : 'dirt';
    return 'stone';
  };
  const found = new WeakMap(), skins = new WeakMap(), box = new T.Box3(), size = new T.Vector3();
  function floors(scene) {
    let f = found.get(scene);
    const now = performance.now();
    if (f && now - f.at < 1500) return f.list;
    const list = [];
    scene.traverse(o => {
      const m = o.material;
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry || !m || Array.isArray(m) || m.map || m.transparent || m.vertexColors || !m.color || m.isShaderMaterial) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getSize(size);
      if (size.x >= 30 && size.z >= 30 && size.y <= 6) list.push({ o, span: Math.max(size.x, size.z) });
    });
    found.set(scene, { at: now, list });
    return list;
  }
  function skin(mesh, span, renderer) {
    const base = mesh.material, kind = groundKind(base.color);
    if (!kind || !images[kind]) return null;
    let cache = skins.get(mesh);
    if (!cache || cache.base !== base || cache.kind !== kind) {
      const t = paint(new T.Texture(images[kind]), renderer);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      const n = Math.max(2, Math.round(span / 9)); t.repeat.set(n, n);
      t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      const m = base.clone(); m.map = t;
      cache = { base, kind, m };
      skins.set(mesh, cache);
    }
    const c = base.color, bright = c.r * .3 + c.g * .6 + c.b * .1 > .22;
    cache.m.color.copy(c).lerp(white, bright ? .65 : .15);
    return cache.m;
  }
  const white = new T.Color(1, 1, 1);
  let saved = null;
  // 작은 미리보기 화면(아바타·아이콘)과 그림용 화면(render target)은 건드리지 않아요
  T.Scene.prototype.onBeforeRender = function (renderer, scene, camera, target) {
    const el = renderer.domElement;
    if (target || !camera.isPerspectiveCamera || el.clientWidth < innerWidth * .7 || el.clientHeight < innerHeight * .55) return;
    const bg = scene.background;
    const dark = bg && bg.isColor && (bg.r * .3 + bg.g * .6 + bg.b * .1) < .22;
    const name = theme[dark ? 1 : 0];
    if (!images[name]) return;
    saved = { scene, bg, fog: null, hidden: [], swapped: [] };
    scene.background = textureFor(name, renderer);
    for (const { o, span } of floors(scene)) {
      const m = skin(o, span, renderer);
      if (m) { saved.swapped.push([o, o.material]); o.material = m; }
    }
    if (scene.fog && !dark) { saved.fog = scene.fog.color.clone(); scene.fog.color.setRGB(...haze[name]); }
    // 사진을 가리는 그림 하늘(안쪽을 칠한 큰 공)은 잠깐 숨겨요
    for (const o of scene.children) {
      const p = o.isMesh && o.visible && o.material && o.material.side === T.BackSide && o.geometry && o.geometry.parameters;
      if (p && p.radius * Math.max(o.scale.x, 1) > 80) { o.visible = false; saved.hidden.push(o); }
    }
  };
  T.Scene.prototype.onAfterRender = function (renderer, scene) {
    if (!saved || saved.scene !== scene) return;
    scene.background = saved.bg;
    if (saved.fog) scene.fog.color.copy(saved.fog);
    saved.hidden.forEach(o => { o.visible = true; });
    saved.swapped.forEach(([o, m]) => { o.material = m; });
    saved = null;
  };
})();
