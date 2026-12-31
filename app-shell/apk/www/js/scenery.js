/* 게임 장소에 어울리는 나무·바위·집·건물을 놀이 공간 바깥에 둘러요.
   그리는 순간에만 장면에 넣었다가 빼서, 게임의 충돌·클릭 판정에는 영향이 없어요. 사진은 브라우저 캐시에 저장해 다시 써요. */
(() => {
  'use strict';
  const T = window.THREE;
  const PLACES = {
    egg: 'meadow', feedthrow: 'meadow', garden: 'meadow', petride: 'meadow', poop: 'meadow', mapplay: 'meadow', tower: 'meadow', skillpvp: 'arena',
    fisch: 'beach', treasure: 'beach', forest99: 'forest', icetag: 'snow', zombie: 'city', racing: 'city', rivals: 'city', soccer: 'stadium',
    speed: 'sky', toh: 'sky', studio: 'sky', 'studio-edit': 'sky', fashion: 'hall', doors: 'night', mm2: 'night'
  };
  const key = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const place = PLACES[key];
  if (!T || !T.InstancedMesh || !place) return;
  try { if (JSON.parse(localStorage.getItem('fl_kit') || '{}').visual === 0) return; } catch (e) { /* 기본: 켬 */ } // 설정에서 끌 수 있어요
  let lite = false; try { lite = localStorage.getItem('sablox_lite') === '1'; } catch (e) { /* 기본 */ }
  const FILES = { leaf: 'leaf.webp', fir: 'fir.webp', firsnow: 'fir_snow.webp', bark: 'bark.jpg', rock: 'rock.jpg' };
  const imgs = {};
  async function load(name) {
    const url = '/img/scene/' + FILES[name] + '?v=2';
    let store = null, res = null;
    try { store = await caches.open('bg-v1'); res = await store.match(url); } catch (e) { /* 캐시 없이 */ }
    if (!res) {
      res = await fetch(url);
      if (!res.ok || !/image/.test(res.headers.get('content-type') || '')) throw new Error('scene ' + name);
      if (store) store.put(url, res.clone()).catch(() => {});
    }
    const src = URL.createObjectURL(await res.blob()), img = new Image();
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = src; });
    imgs[name] = img;
  }
  let ready = false;
  Promise.all(Object.keys(FILES).map(n => load(n).catch(() => {}))).then(() => { ready = true; });

  let seed = 1234;
  const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };

  function build(renderer, area) {
    seed = 1234;
    const group = new T.Group(), dummy = new T.Object3D();
    const texture = (img, rx, ry) => {
      const t = new T.Texture(img);
      if ('outputColorSpace' in renderer) t.colorSpace = renderer.outputColorSpace; else t.encoding = renderer.outputEncoding;
      if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); }
      t.needsUpdate = true; return t;
    };
    const mat = (color, img, o = {}) => new T.MeshLambertMaterial(Object.assign({ color }, img ? { map: texture(img, o.rx, o.ry) } : {}, o.extra || {}));
    const leafMat = (img, color) => { const m = mat(color, img, { extra: { alphaTest: .45, side: T.DoubleSide } }); m.emissive = new T.Color(color); m.emissiveMap = m.map; m.emissiveIntensity = .22; return m; };
    const many = (geo, material, list) => {
      if (!list.length) return;
      const im = new T.InstancedMesh(geo, material, list.length);
      list.forEach((p, i) => {
        dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); dummy.scale.set(p.sx, p.sy, p.sz); dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      });
      im.frustumCulled = false; group.add(im);
    };
    // 놀이 공간 바깥의 띠 모양 자리
    const { x0, x1, z0, z1, y } = area;
    const around = (n, near, far) => {
      const grow = Math.min(3, Math.max(1, (x1 - x0 + z1 - z0) / 180)); // 큰 지도에는 더 많이
      const out = [], count = Math.round(n * grow * (lite ? .5 : 1));
      for (let i = 0; i < count; i++) {
        const d = rnd(near, far), w = x1 - x0 + 2 * d, h = z1 - z0 + 2 * d;
        let s = rnd(0, 2 * (w + h)), x, z;
        if (s < w) { x = x0 - d + s; z = z0 - d; } else if ((s -= w) < h) { x = x1 + d; z = z0 - d + s; }
        else if ((s -= h) < w) { x = x1 + d - s; z = z1 + d; } else { x = x0 - d; z = z1 + d - (s - w); }
        out.push({ x, z });
      }
      return out;
    };
    const trunkGeo = new T.CylinderGeometry(.6, 1, 1, 7), card = new T.PlaneGeometry(1, 1);
    const trunkMat = () => mat(0xb8a99a, imgs.bark, { rx: 1, ry: 2 });
    function broadTrees(spots) {
      const trunks = [], leaves = [];
      spots.forEach(({ x, z }) => {
        const h = rnd(3, 5.5), r = rnd(2.2, 3.6);
        trunks.push({ x, y: y + h / 2, z, sx: .4, sy: h, sz: .4 });
        for (let i = 0; i < (lite ? 6 : 11); i++) leaves.push({ x: x + rnd(-r, r) * .6, y: y + h + rnd(-.3, 1.7) * r * .7, z: z + rnd(-r, r) * .6, ry: rnd(0, 6.3), rx: rnd(-.5, .5), sx: r * 1.5, sy: r * 1.5, sz: 1 });
      });
      many(trunkGeo, trunkMat(), trunks);
      if (imgs.leaf) many(card, leafMat(imgs.leaf, 0xffffff), leaves);
    }
    function firTrees(spots, snowy) {
      const img = snowy ? imgs.firsnow : imgs.fir, trunks = [], twigs = [];
      spots.forEach(({ x, z }) => {
        const h = rnd(7, 12), tiers = lite ? 4 : 6;
        trunks.push({ x, y: y + h * .45, z, sx: .35, sy: h * .9, sz: .35 });
        for (let t = 0; t < tiers; t++) {
          const size = (1 - t / tiers) * h * .38 + 1, yy = y + h * .25 + t * h * .75 / tiers, turn = rnd(0, 6.3);
          for (let k = 0; k < 5; k++) {
            const a = turn + k * 1.2566;
            twigs.push({ x: x + Math.cos(a) * size * .42, y: yy, z: z + Math.sin(a) * size * .42, rx: -1.25, ry: -a - 1.5708, sx: size, sy: size, sz: 1 });
          }
        }
        twigs.push({ x, y: y + h, z, ry: 0, sx: 1.8, sy: 2.4, sz: 1 }, { x, y: y + h, z, ry: 1.57, sx: 1.8, sy: 2.4, sz: 1 });
      });
      many(trunkGeo, trunkMat(), trunks);
      if (img) { const m = leafMat(img, 0xffffff); m.alphaTest = .25; many(card, m, twigs); }
    }
    function rocks(spots) {
      const geo = new T.IcosahedronGeometry(1, 2), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), yy = p.getY(i), z = p.getZ(i), k = 1 + .22 * Math.sin(x * 4.1 + yy * 2.3) * Math.cos(z * 3.7 - yy * 1.9) + .1 * Math.sin(z * 9 + x * 7);
        p.setXYZ(i, x * k, yy * k, z * k);
      }
      geo.computeVertexNormals();
      many(geo, mat(place === 'snow' ? 0xdfe8f2 : 0xc9c4bb, imgs.rock), spots.map(({ x, z }) => { const s = rnd(.6, 2.4); return { x, y: y + s * .25, z, ry: rnd(0, 6.3), sx: s * rnd(.9, 1.6), sy: s * rnd(.6, 1), sz: s }; }));
    }
    function windows(wall, lit) {
      const c = document.createElement('canvas'); c.width = 128; c.height = 256;
      const g = c.getContext('2d'); g.fillStyle = wall; g.fillRect(0, 0, 128, 256);
      for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) {
        const x = 8 + k * 31, yy = 8 + r * 31, grad = g.createLinearGradient(x, yy, x + 18, yy + 22);
        grad.addColorStop(0, rnd(0, 1) < lit ? '#ffe9a8' : '#8fb4d4'); grad.addColorStop(1, '#23364a');
        g.fillStyle = '#d9d4cc'; g.fillRect(x - 2, yy - 2, 22, 26); g.fillStyle = grad; g.fillRect(x, yy, 18, 22);
      }
      return c;
    }
    function houses(spots, snowy) {
      const walls = [], roofs = [];
      spots.forEach(({ x, z }) => {
        const w = rnd(5, 7), h = rnd(3.4, 4.6), a = Math.atan2((x0 + x1) / 2 - x, (z0 + z1) / 2 - z);
        walls.push({ x, y: y + h / 2, z, ry: a, sx: w, sy: h, sz: w * .8 });
        roofs.push({ x, y: y + h + 1.3, z, ry: a + Math.PI / 4, sx: w * .82, sy: 2.6, sz: w * .72 });
      });
      many(new T.BoxGeometry(1, 1, 1), mat(0xffffff, windows('#b98a66', .25)), walls);
      const cone = new T.ConeGeometry(1, 1, 4); many(cone, mat(snowy ? 0xf4f8ff : 0x9a4b38), roofs);
    }
    function buildings() {
      ['#8a7f76', '#76828c', '#a08a70'].forEach(wall => {
        const list = around(14, 14, 55).map(({ x, z }) => { const h = rnd(14, 34), w = rnd(7, 12); return { x, y: y + h / 2, z, ry: rnd(0, 1) < .5 ? 0 : Math.PI / 2, sx: w, sy: h, sz: w }; });
        many(new T.BoxGeometry(1, 1, 1), mat(0xffffff, windows(wall, .3)), list);
      });
      const poles = around(24, 4, 6);
      many(new T.CylinderGeometry(.12, .16, 1, 6), mat(0x39424e), poles.map(({ x, z }) => ({ x, y: y + 2.5, z, sx: 1, sy: 5, sz: 1 })));
      many(new T.SphereGeometry(.45, 8, 6), new T.MeshBasicMaterial({ color: 0xfff1c4 }), poles.map(({ x, z }) => ({ x, y: y + 5.1, z, sx: 1, sy: 1, sz: 1 })));
    }
    function stadium() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 64;
      const g = c.getContext('2d'); g.fillStyle = '#39404d'; g.fillRect(0, 0, 256, 64);
      for (let i = 0; i < 900; i++) { g.fillStyle = ['#e5484d', '#3b82f6', '#facc15', '#f8fafc', '#22c55e'][Math.floor(rnd(0, 5))]; g.fillRect(rnd(0, 252), Math.floor(rnd(0, 8)) * 8, 4, 5); }
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, sides = [[cx, z0 - 12, 0, w + 20], [cx, z1 + 12, Math.PI, w + 20], [x0 - 12, cz, Math.PI / 2, d + 20], [x1 + 12, cz, -Math.PI / 2, d + 20]];
      sides.forEach(([x, z, a, len]) => {
        const s = new T.Mesh(new T.PlaneGeometry(len, 14), mat(0x8f949c, c, { rx: Math.max(1, Math.round(len / 40)), ry: 2, extra: { side: T.DoubleSide } }));
        s.position.set(x, y + 5, z); s.rotation.order = 'YXZ'; s.rotation.y = a; s.rotation.x = -.55; group.add(s);
      });
      const masts = [[x0 - 18, z0 - 18], [x1 + 18, z0 - 18], [x0 - 18, z1 + 18], [x1 + 18, z1 + 18]];
      many(new T.CylinderGeometry(.3, .5, 1, 8), mat(0x8b95a3), masts.map(([x, z]) => ({ x, y: y + 12, z, sx: 1, sy: 24, sz: 1 })));
      many(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xfff7d6 }), masts.map(([x, z]) => ({ x, y: y + 24.5, z, ry: .785, sx: 4.5, sy: 2, sz: .5 })));
    }
    function palms() {
      const c = document.createElement('canvas'); c.width = 64; c.height = 256;
      const g = c.getContext('2d'); g.strokeStyle = '#3f7d2f'; g.lineWidth = 3;
      for (let i = 0; i < 46; i++) { const yy = 250 - i * 5.4, len = 30 * Math.sin((i + 3) / 52 * Math.PI); g.beginPath(); g.moveTo(32, yy); g.lineTo(32 - len, yy - 16); g.moveTo(32, yy); g.lineTo(32 + len, yy - 16); g.stroke(); }
      const spots = around(20, 7, 30), trunks = [], fronds = [], isles = [];
      spots.forEach(({ x, z }) => {
        const h = rnd(5, 8);
        isles.push({ x, y: y - .2, z, sx: rnd(3, 5), sy: .5, sz: rnd(3, 5) });
        trunks.push({ x, y: y + h / 2, z, sx: .35, sy: h, sz: .35 });
        for (let k = 0; k < 7; k++) { const a = k * .8976; fronds.push({ x: x + Math.cos(a) * 1.9, y: y + h, z: z + Math.sin(a) * 1.9, rx: -1.3, ry: -a - 1.5708, sx: 1.6, sy: 4.2, sz: 1 }); }
      });
      many(new T.CylinderGeometry(1, 1.2, 1, 12), mat(0xe8d3a0), isles);
      many(trunkGeo, trunkMat(), trunks);
      many(card, leafMat(c, 0xffffff), fronds);
    }
    function clouds() {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      for (let i = 0; i < 14; i++) { const x = rnd(32, 96), yy = rnd(52, 80), r = rnd(14, 28), gr = g.createRadialGradient(x, yy, 0, x, yy, r); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
      const m = new T.SpriteMaterial({ map: texture(c), transparent: true, depthWrite: false });
      around(34, 25, 90).forEach(({ x, z }) => { const s = new T.Sprite(m); const k = rnd(16, 34); s.position.set(x, y + rnd(-18, 30), z); s.scale.set(k, k * .6, 1); group.add(s); });
    }
    function columns() {
      many(new T.CylinderGeometry(.7, .85, 1, 16), mat(0xf1ece2, imgs.rock), around(28, 3, 4).map(({ x, z }) => ({ x, y: y + 5, z, sx: 1, sy: 10, sz: 1 })));
    }
    if (place === 'meadow' || place === 'arena') { broadTrees(around(46, 6, 38)); rocks(around(26, 3, 24)); houses(around(8, 20, 34), false); }
    if (place === 'arena') columns();
    if (place === 'forest') { firTrees(around(60, 5, 36), false); broadTrees(around(20, 4, 30)); rocks(around(30, 3, 24)); }
    if (place === 'night') { firTrees(around(36, 6, 36), false); rocks(around(16, 4, 24)); }
    if (place === 'snow') { firTrees(around(48, 6, 38), true); rocks(around(22, 3, 22)); houses(around(10, 14, 28), true); }
    if (place === 'beach') { palms(); rocks(around(24, 4, 26)); }
    if (place === 'city') { buildings(); broadTrees(around(14, 5, 10)); }
    if (place === 'stadium') stadium();
    if (place === 'sky') clouds();
    if (place === 'hall') columns();
    // 놀이 바닥 바깥에 땅이 없으면 물체가 떠 보이니 아래에 땅을 깔아요
    const color = { meadow: 0x6f8f4e, arena: 0x8a8272, forest: 0x4d6b38, night: 0x2c3a30, snow: 0xe9f0f8, city: 0x5d6066, stadium: 0x4f7f43 }[place];
    if (color) {
      const g = new T.Mesh(new T.PlaneGeometry(x1 - x0 + 160, z1 - z0 + 160), mat(color));
      g.rotation.x = -Math.PI / 2; g.position.set((x0 + x1) / 2, y - .35, (z0 + z1) / 2); group.add(g);
    }
    group.updateMatrixWorld(true);
    return group;
  }

  // 놀이 공간 크기와 바닥 높이를 재요
  function measure(scene) {
    const all = new T.Box3(), box = new T.Box3(), size = new T.Vector3();
    let floor = null, floorSpan = 0, n = 0;
    scene.traverseVisible(o => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry || (o.material && o.material.side === T.BackSide)) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getSize(size);
      const span = Math.max(size.x, size.z);
      if (span > 260) return;
      all.union(box); n++;
      if (size.y <= 6 && span >= 30 && span > floorSpan) { floor = box.max.y; floorSpan = span; }
    });
    if (n < 3) return null;
    const cx = (all.min.x + all.max.x) / 2, cz = (all.min.z + all.max.z) / 2;
    const hx = Math.min(150, Math.max(18, (all.max.x - all.min.x) / 2)), hz = Math.min(150, Math.max(18, (all.max.z - all.min.z) / 2));
    return { x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, y: floor != null ? floor : all.min.y };
  }

  const made = new WeakMap();
  let added = null;
  const before = T.Scene.prototype.onBeforeRender, after = T.Scene.prototype.onAfterRender;
  T.Scene.prototype.onBeforeRender = function (renderer, scene, camera, target) {
    before.call(this, renderer, scene, camera, target);
    const el = renderer.domElement;
    if (!ready || target || !camera.isPerspectiveCamera || el.clientWidth < innerWidth * .7 || el.clientHeight < innerHeight * .55) return;
    let m = made.get(scene);
    if (!m) { m = { first: performance.now(), group: null }; made.set(scene, m); }
    // 게임이 지도를 다 만든 뒤에 재요
    if (!m.group && performance.now() - m.first > 1200) {
      const area = measure(scene);
      if (area) { m.group = build(renderer, area); window.__scenery = { key, place, objects: m.group.children.length, area }; } else m.first = performance.now();
    }
    if (m.group) { scene.children.push(m.group); added = { scene, group: m.group }; }
  };
  T.Scene.prototype.onAfterRender = function (renderer, scene) {
    if (added && added.scene === scene) { const i = scene.children.lastIndexOf(added.group); if (i >= 0) scene.children.splice(i, 1); added = null; }
    after.apply(this, arguments);
  };
})();
