/* FloxLand 서비스 워커: 설치 가능하게 하고, 인터넷이 끊겼을 때 안내 화면만 보여줘요. 항상 최신 버전을 받도록 네트워크 우선. */
const OFF = '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><body style="background:#1b2550;color:#fff;font-family:system-ui;display:grid;place-items:center;height:100vh;margin:0;text-align:center"><div><div style="font-size:48px">📡</div><h2>인터넷에 연결되어 있지 않아요</h2><p>연결을 확인한 뒤 다시 열어 주세요.<br>Check your connection and try again.</p></div>';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.mode !== 'navigate') return;
  e.respondWith(fetch(r).catch(() => new Response(OFF, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
