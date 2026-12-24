/* 교실 중계 서버(FloxLand-중계.exe)로 접속했을 때만 쓰는 Realtime 대체 모듈.
   Supabase channel 과 같은 모양(on/subscribe/track/send/unsubscribe/presenceState)을 흉내 낸다. */
(function () {
  'use strict';
  var ws = null, chans = {}, queue = [], uid = Math.random().toString(36).slice(2), opened = false;
  function open() {
    if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
    var u = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/relay';
    ws = new WebSocket(u);
    ws.onopen = function () {
      opened = true;
      Object.keys(chans).forEach(function (k) { raw({ t: 'join', ch: k, key: chans[k].key }); });
      queue.splice(0).forEach(function (m) { ws.send(m); });
    };
    ws.onmessage = function (e) {
      var m; try { m = JSON.parse(e.data); } catch (x) { return; }
      var c = chans[m.ch]; if (!c) return;
      if (m.t === 'b') c.emit(m.ev, m.p);
      else if (m.t === 'sync') { c.state = {}; (m.keys || []).forEach(function (k) { c.state[k] = [{}]; }); c.fire('sync'); }
    };
    ws.onclose = function () { setTimeout(open, 2000); };
  }
  function raw(o) { var s = JSON.stringify(o); if (ws && ws.readyState === 1) ws.send(s); else if (queue.length < 200) queue.push(s); }
  function RC(name, cfg) {
    cfg = cfg || {};
    this.name = name; this.key = (cfg.presence && cfg.presence.key) || uid + Math.random().toString(36).slice(2, 6);
    this.self = !!(cfg.broadcast && cfg.broadcast.self); this.bh = {}; this.ph = []; this.state = {};
  }
  RC.prototype.on = function (type, filter, cb) {
    if (type === 'broadcast') (this.bh[filter.event] = this.bh[filter.event] || []).push(cb);
    else if (type === 'presence') this.ph.push(cb);
    return this;
  };
  RC.prototype.emit = function (ev, p) { (this.bh[ev] || []).forEach(function (f) { try { f({ payload: p }); } catch (e) { /* 무시 */ } }); };
  RC.prototype.fire = function () { this.ph.forEach(function (f) { try { f(); } catch (e) { /* 무시 */ } }); };
  RC.prototype.subscribe = function (cb) {
    chans[this.name] = this; open();
    raw({ t: 'join', ch: this.name, key: this.key });
    if (cb) setTimeout(function () { cb('SUBSCRIBED'); }, 0);
    return this;
  };
  RC.prototype.track = function () { return Promise.resolve('ok'); };
  RC.prototype.presenceState = function () { return this.state; };
  RC.prototype.send = function (m) {
    if (!m || m.type !== 'broadcast') return Promise.resolve('ok');
    raw({ t: 'b', ch: this.name, ev: m.event, p: m.payload, self: this.self });
    return Promise.resolve('ok');
  };
  RC.prototype.unsubscribe = function () { if (chans[this.name] === this) { raw({ t: 'leave', ch: this.name }); delete chans[this.name]; } return Promise.resolve('ok'); };
  window.SABLOX_RELAY_API = {
    install: function (sb) {
      sb.channel = function (n, c) { return new RC(n, c); };
      sb.removeChannel = function (c) { try { c.unsubscribe(); } catch (e) { /* 무시 */ } return Promise.resolve('ok'); };
    }
  };
})();
