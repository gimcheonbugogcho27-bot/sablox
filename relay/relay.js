/* FloxLand 교실 중계 서버
   - 선생님 PC에서 실행하면 같은 와이파이의 학생들이 http://<이 PC 주소>:8787 로 접속해 FloxLand를 합니다.
   - 로그인·저장·로벅스 등은 그대로 인터넷의 FloxLand(Supabase)를 쓰고,
     멀티플레이 실시간 데이터(위치·펫·그림 등)만 이 PC가 중계합니다. (Supabase Realtime 한도 사용 안 함)
   - 화면 파일은 인터넷의 FloxLand 사이트에서 받아 전달하므로 업데이트가 자동 반영돼요. */
'use strict';
const http = require('http');
const os = require('os');
const path = require('path');
const { WebSocketServer } = require('ws');

const REMOTE = (process.env.SABLOX_URL || 'https://floxland.onrender.com').replace(/\/$/, '');
const PORT = +process.env.PORT || 8787;


let cfg = null;
async function loadCfg() {
  try {
    const r = await fetch(REMOTE + '/config.js', { cache: 'no-store' });
    const t = await r.text();
    const m = t.match(/SABLOX_CONFIG=(\{.*?\});/s);
    if (m) { cfg = JSON.parse(m[1]); if (cfg.url && cfg.key) return true; }
  } catch (e) { /* 재시도 */ }
  return false;
}

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    let p = decodeURIComponent(u.pathname);
    if (p === '/config.js') {
      if (!cfg) await loadCfg();
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
      return res.end('window.SABLOX_CONFIG=' + JSON.stringify(Object.assign({}, cfg || { url: '', key: '' }, { relay: true })) + ';');
    }
    if (p === '/healthz') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end('{"ok":true,"relay":true}'); }
    if (p.startsWith('/api/') && p !== '/api/version') { // 가입·관리자 전환 등은 인터넷의 FloxLand 서버로 전달
      const chunks = []; for await (const c of req) { chunks.push(c); if (chunks.reduce((a, b) => a + b.length, 0) > 16384) break; }
      const h = { 'Content-Type': req.headers['content-type'] || 'application/json' };
      if (req.headers.authorization) h.Authorization = req.headers.authorization;
      const r = await fetch(REMOTE + p, { method: req.method, headers: h, body: req.method === 'GET' ? undefined : Buffer.concat(chunks) });
      res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/json' });
      return res.end(Buffer.from(await r.arrayBuffer()));
    }
    if (p === '/api/version') { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end('{"v":"relay"}'); }
    // 화면 파일(게임·이미지 등)은 항상 최신 FloxLand 사이트에서 받아 전달 (새 exe 없이도 업데이트가 반영돼요)
    const r = await fetch(REMOTE + u.pathname + u.search, { headers: { 'Accept-Encoding': 'identity' } });
    const h = { 'Content-Type': r.headers.get('content-type') || 'application/octet-stream', 'Cache-Control': 'no-cache' };
    res.writeHead(r.status, h);
    return res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { try { res.writeHead(502); res.end('relay error'); } catch (x) { /* 무시 */ } }
});

/* ---------- 실시간 중계 (채널 이름별 방) ---------- */
const rooms = new Map(); // ch -> Map(ws -> key)
let msgCount = 0;
const wss = new WebSocketServer({ server, path: '/relay', maxPayload: 100000 });
function sync(ch) {
  const r = rooms.get(ch); if (!r) return;
  const m = JSON.stringify({ t: 'sync', ch, keys: [...r.values()] });
  for (const w of r.keys()) if (w.readyState === 1) w.send(m);
}
function leave(ws, ch) {
  const r = rooms.get(ch); if (!r || !r.has(ws)) return;
  r.delete(ws); ws.chs.delete(ch);
  if (!r.size) rooms.delete(ch); else sync(ch);
}
wss.on('connection', ws => {
  ws.chs = new Set(); ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m.ch !== 'string' || m.ch.length > 120) return;
    if (m.t === 'join') {
      if (ws.chs.size > 8) return;
      let r = rooms.get(m.ch); if (!r) rooms.set(m.ch, r = new Map());
      r.set(ws, String(m.key || '').slice(0, 60)); ws.chs.add(m.ch); sync(m.ch);
    } else if (m.t === 'leave') leave(ws, m.ch);
    else if (m.t === 'b') {
      const r = rooms.get(m.ch); if (!r || !r.has(ws)) return;
      const out = JSON.stringify({ t: 'b', ch: m.ch, ev: String(m.ev || '').slice(0, 20), p: m.p });
      msgCount++;
      for (const w of r.keys()) if ((w !== ws || m.self) && w.readyState === 1) w.send(out);
    }
  });
  ws.on('close', () => { for (const ch of [...ws.chs]) leave(ws, ch); });
});
setInterval(() => { for (const w of wss.clients) { if (!w.alive) { w.terminate(); continue; } w.alive = false; try { w.ping(); } catch (e) { /* 무시 */ } } }, 20000);

function ips() {
  const out = [];
  for (const l of Object.values(os.networkInterfaces())) for (const a of l || []) if (a.family === 'IPv4' && !a.internal) out.push(a.address);
  return out;
}
server.on('error', e => { console.log('\n[오류] ' + (e.code === 'EADDRINUSE' ? PORT + ' 포트를 이미 쓰고 있어요. 중계 서버가 이미 켜져 있는지 확인하세요.' : e.message)); setTimeout(() => process.exit(1), 15000); });
server.listen(PORT, '0.0.0.0', async () => {
  const ok = await loadCfg();
  console.log('==============================================');
  console.log('  FloxLand 교실 중계 서버가 켜졌어요');
  console.log('==============================================');
  console.log('학생들은 같은 와이파이에서 아래 주소를 크롬/엣지/태블릿 브라우저에 입력하세요:\n');
  ips().forEach(a => console.log('   http://' + a + ':' + PORT));
  console.log('\n(이 창을 닫으면 중계가 멈춰요. 수업 내내 켜 두세요.)');
  if (!ok) console.log('\n[주의] 인터넷의 FloxLand에서 로그인 설정을 못 가져왔어요. 인터넷 연결을 확인하세요. 접속할 때 다시 시도해요.');
  setInterval(() => { const n = [...wss.clients].length; console.log(new Date().toLocaleTimeString('ko-KR') + '  접속 ' + n + '명 · 방 ' + rooms.size + '개 · 최근 1분 메시지 ' + msgCount); msgCount = 0; }, 60000);
});
