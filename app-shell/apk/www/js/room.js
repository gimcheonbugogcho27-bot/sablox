/* ============================================================
   SBXNet — 로비 / 방 / 초대 (플록스랜드 멀티플레이 이벤트 위에서 동작)
   같은 게임을 켠 사람들끼리 서로를 보고, 방을 만들고, 초대를 주고받아요.
   플랫폼(app.js)이 sablox-mp-event 로 작은 메시지(숫자·짧은 글자 6개까지)를 모두에게 전달해 줘요.
   ============================================================ */
(function () {
  'use strict';
  const inFrame = window.parent !== window;
  const N = window.SBXNet = {
    online: inFrame, ready: false, game: '',
    me: { id: '', sid: '', name: '' }, state: 'lobby',
    peers: {},        // sid -> { sid, id, name, st, seen }
    rooms: {},        // 방장 sid -> { r, h, cap, n, st, left, seen }
    room: null,       // 내가 들어간 방 { r, host, cap, st, left, members: {sid:{sid,name,i,id}} }
    invites: [],      // 받은 초대 [{ r, h, t }]
    handlers: {}
  };
  const HB_MS = 2000, PEER_TTL = 7000, ROOM_TTL = 4500, INVITE_TTL = 25000;
  let hbT = null, tickT = null, goSent = false, pendingGo = null;

  function sidOf(id) { return String(id || '').replace(/-/g, '').slice(0, 8); }
  N.sidOf = sidOf;
  function emit(name, a, b) { (N.handlers[name] || []).forEach(fn => { try { fn(a, b); } catch (e) { console.error(e); } }); }
  N.on = function (name, fn) { (N.handlers[name] = N.handlers[name] || []).push(fn); };
  function send(ev) {
    if (!inFrame) return;
    try { parent.postMessage({ type: 'sablox-mp-event', game: N.game, ev }, '*'); } catch (e) { /* 무시 */ }
  }
  N.send = send;

  // ---------- 시작 ----------
  N.init = function (game, user) {
    if (N.ready) return;
    N.game = game;
    N.me.id = (user && user.id) || '';
    N.me.sid = sidOf(N.me.id) || ('t' + Math.floor(Math.random() * 1e7));
    N.me.name = ((user && user.name) || '플레이어').slice(0, 12);
    N.ready = true;
    hbT = setInterval(heartbeat, HB_MS);
    tickT = setInterval(tick, 1000);
    heartbeat();
  };
  N.setState = function (st) { N.state = st; heartbeat(); };
  function heartbeat() {
    if (!N.ready) return;
    send({ k: 'hb', n: N.me.name, st: N.state, g: N.game.slice(0, 10) });
  }

  // ---------- 보조 ----------
  N.peerList = function () {
    return Object.keys(N.peers).map(k => N.peers[k]).sort((a, b) => a.name.localeCompare(b.name));
  };
  // 초대할 수 있는 사람: 로비에 있고 방에 들어가지 않은 사람
  N.available = function () {
    return N.peerList().filter(p => p.st === 'lobby' && !(N.room && N.room.members[p.sid]));
  };
  N.roomList = function () {
    return Object.keys(N.rooms).map(k => N.rooms[k]).filter(r => r.st !== 'go');
  };
  N.isHost = function () { return !!(N.room && N.room.host); };
  N.memberCount = function () { return N.room ? Object.keys(N.room.members).length : 0; };

  // ---------- 방 만들기 (방장) ----------
  // opts: { cap: 최대 인원, cd: 카운트다운(초), auto: 만들자마자 카운트 시작 여부, minStart: 카운트 시작에 필요한 인원 }
  N.createRoom = function (opts) {
    if (N.room) return false;
    const cap = Math.max(1, Math.min(8, opts.cap | 0 || 2));
    N.room = {
      r: N.me.sid, host: true, cap, cd: opts.cd || 15, auto: !!opts.auto, minStart: opts.minStart || 2,
      st: 'open', left: opts.cd || 15,
      members: {}
    };
    N.room.members[N.me.sid] = { sid: N.me.sid, name: N.me.name, i: 0, id: N.me.id };
    N.state = 'room';
    if (N.room.auto) N.room.st = 'cd';
    broadcastRoom();
    emit('room', N.room);
    return true;
  };
  function broadcastRoom() {
    const R = N.room;
    if (!R || !R.host) return;
    send({ k: 'rm', r: R.r, h: N.me.name, cap: R.cap, n: Object.keys(R.members).length, st: R.st, left: R.left });
  }
  N.invite = function (sid) {
    const R = N.room;
    if (!R || !R.host || R.st === 'go') return false;
    if (Object.keys(R.members).length >= R.cap) return false;
    send({ k: 'iv', to: sid, r: R.r, h: N.me.name, cap: R.cap });
    return true;
  };

  // ---------- 방 들어가기 / 나가기 ----------
  N.join = function (rid) {
    if (N.room) return false;
    send({ k: 'jn', to: rid, r: rid, n: N.me.name });
    return true;
  };
  N.leave = function () {
    const R = N.room;
    if (!R) return;
    if (R.host) send({ k: 'cl', r: R.r });
    else send({ k: 'lv', to: R.r, r: R.r, s: N.me.sid });
    N.room = null;
    goSent = false;
    pendingGo = null;
    N.state = 'lobby';
    heartbeat();
    emit('room', null);
  };
  N.declineInvite = function (rid) {
    N.invites = N.invites.filter(i => i.r !== rid);
    emit('invites', N.invites);
  };
  N.acceptInvite = function (rid) {
    N.invites = N.invites.filter(i => i.r !== rid);
    emit('invites', N.invites);
    return N.join(rid);
  };

  // ---------- 시작 (방장) ----------
  function startGo() {
    const R = N.room;
    if (!R || !R.host || goSent) return;
    goSent = true;
    R.st = 'go';
    const list = Object.keys(R.members).map(k => R.members[k]).sort((a, b) => a.i - b.i);
    list.forEach((m, i) => { m.i = i; });
    let seed = Math.floor(Math.random() * 1e9);
    if (typeof N.seedHook === 'function') { try { seed = N.seedHook(seed, list) | 0 || seed; } catch (e) { /* 무시 */ } }
    const burst = () => {
      list.forEach(m => send({ k: 'mb', r: R.r, i: m.i, s: m.sid, n: m.name, id: m.id.slice(0, 30) }));
      send({ k: 'go', r: R.r, seed, c: list.length });
    };
    burst();
    setTimeout(burst, 350);
    setTimeout(burst, 900);
    broadcastRoom();
    finishGo({ seed, members: list.slice() });
  }
  N.startNow = function () { if (N.isHost()) startGo(); };

  function finishGo(info) {
    N.state = 'play';
    heartbeat();
    info.meIndex = info.members.findIndex(m => m.sid === N.me.sid);
    emit('go', info);
  }

  // ---------- 1초마다 ----------
  function tick() {
    const now = Date.now();
    for (const k in N.peers) if (now - N.peers[k].seen > PEER_TTL) { delete N.peers[k]; emit('peers'); }
    for (const k in N.rooms) if (now - N.rooms[k].seen > ROOM_TTL) { delete N.rooms[k]; emit('rooms'); }
    const before = N.invites.length;
    N.invites = N.invites.filter(i => now - i.t < INVITE_TTL);
    if (N.invites.length !== before) emit('invites', N.invites);
    const R = N.room;
    if (!R) return;
    if (R.host) {
      // 사라진 멤버 정리
      for (const s in R.members) {
        if (s === N.me.sid) continue;
        const p = N.peers[s];
        if (!p || (now - p.seen > PEER_TTL + 2000)) { delete R.members[s]; emit('room', R); }
      }
      if (R.st === 'open' && Object.keys(R.members).length >= R.minStart && !R.auto) { R.st = 'cd'; R.left = R.cd; }
      if (R.st === 'cd' && !R.auto && Object.keys(R.members).length < R.minStart) { R.st = 'open'; R.left = R.cd; }
      if (R.st === 'cd') {
        R.left--;
        if (R.left <= 0) { R.left = 0; startGo(); return; }
      }
      broadcastRoom();
      emit('room', R);
    } else if (R.st !== 'go' && now - (R.seen || now) > ROOM_TTL + 1500) {
      // 방장 신호가 끊기면 방에서 나온다
      N.room = null;
      N.state = 'lobby';
      emit('room', null);
      emit('kicked', '방장이 나갔어요');
    }
  }

  // ---------- 받기 ----------
  window.addEventListener('message', e => {
    const d = e.data || {};
    if (d.type !== 'sablox-mp-event' || !d.ev || !N.ready) return;
    const ev = d.ev, from = String(d.from || ''), fs = sidOf(from);
    if (!ev.k || fs === N.me.sid) return;
    if (ev.to && ev.to !== N.me.sid) return;
    const now = Date.now();
    const k = ev.k;
    if (k === 'hb') {
      const isNew = !N.peers[fs];
      N.peers[fs] = { sid: fs, id: from, name: String(ev.n || '플레이어'), st: String(ev.st || 'lobby'), seen: now };
      if (isNew) emit('peers');
      if (N.room && N.room.host && N.room.members[fs]) N.room.members[fs].id = from;
    } else if (k === 'rm') {
      const r = String(ev.r);
      N.rooms[r] = { r, h: String(ev.h || ''), cap: ev.cap | 0, n: ev.n | 0, st: String(ev.st), left: ev.left | 0, seen: now };
      if (N.room && !N.room.host && N.room.r === r) {
        N.room.st = N.rooms[r].st;
        N.room.left = N.rooms[r].left;
        N.room.cap = N.rooms[r].cap;
        N.room.seen = now;
        emit('room', N.room);
      }
      emit('rooms');
    } else if (k === 'cl') {
      delete N.rooms[String(ev.r)];
      if (N.room && !N.room.host && N.room.r === String(ev.r) && N.room.st !== 'go') {
        N.room = null;
        N.state = 'lobby';
        emit('room', null);
        emit('kicked', '방이 닫혔어요');
      }
      emit('rooms');
    } else if (k === 'iv') {
      if (N.room) return;
      N.invites = N.invites.filter(i => i.r !== String(ev.r));
      N.invites.push({ r: String(ev.r), h: String(ev.h || ''), cap: ev.cap | 0, t: now });
      emit('invites', N.invites);
    } else if (k === 'jn') {
      const R = N.room;
      if (!R || !R.host) return;
      const cnt = Object.keys(R.members).length;
      if (R.st === 'go') return send({ k: 'ja', to: fs, r: R.r, ok: 0, why: 'closed' });
      if (cnt >= R.cap && !R.members[fs]) return send({ k: 'ja', to: fs, r: R.r, ok: 0, why: 'full' });
      R.members[fs] = { sid: fs, name: String(ev.n || '플레이어').slice(0, 12), i: cnt, id: from };
      send({ k: 'ja', to: fs, r: R.r, ok: 1, cap: R.cap, st: R.st, left: R.left });
      broadcastRoom();
      emit('room', R);
    } else if (k === 'ja') {
      if (N.room) return;
      if (!ev.ok) return emit('joinFail', ev.why === 'full' ? '방이 가득 찼어요' : '이미 시작된 방이에요');
      N.room = {
        r: String(ev.r), host: false, cap: ev.cap | 0, st: String(ev.st || 'open'), left: ev.left | 0,
        members: {}, seen: now
      };
      N.room.members[N.me.sid] = { sid: N.me.sid, name: N.me.name, i: 0, id: N.me.id };
      N.state = 'room';
      heartbeat();
      emit('room', N.room);
    } else if (k === 'lv') {
      const R = N.room;
      if (!R || !R.host) return;
      delete R.members[String(ev.s)];
      broadcastRoom();
      emit('room', R);
    } else if (k === 'mb') {
      if (!N.room || N.room.r !== String(ev.r)) return;
      N.room.members[String(ev.s)] = { sid: String(ev.s), name: String(ev.n || ''), i: ev.i | 0, id: String(ev.id || '') };
      N.room.got = N.room.got || {};
      N.room.got[ev.s] = 1;
      tryFinishMember();
    } else if (k === 'go') {
      if (!N.room || N.room.host || N.room.r !== String(ev.r) || N.room.went) return;
      pendingGo = { seed: ev.seed | 0, c: ev.c | 0 };
      N.room.st = 'go';
      tryFinishMember();
      // 멤버 정보가 덜 왔으면 잠깐 기다렸다가 있는 만큼으로 시작
      setTimeout(() => { if (N.room && !N.room.went && pendingGo) forceFinish(); }, 1600);
    } else {
      emit('msg', ev, fs);
    }
  });
  function tryFinishMember() {
    const R = N.room;
    if (!R || R.host || R.went || !pendingGo) return;
    const have = Object.keys(R.got || {}).length;
    if (have >= pendingGo.c) forceFinish();
  }
  function forceFinish() {
    const R = N.room;
    if (!R || R.went || !pendingGo) return;
    R.went = true;
    const list = Object.keys(R.members).map(k => R.members[k]).sort((a, b) => a.i - b.i);
    const seed = pendingGo.seed;
    pendingGo = null;
    finishGo({ seed, members: list });
  }
  // 게임이 끝나 로비로 돌아올 때
  N.backToLobby = function () {
    N.room = null;
    goSent = false;
    pendingGo = null;
    N.state = 'lobby';
    heartbeat();
    emit('room', null);
  };
})();
