import express from 'express';
import { createClient } from '@supabase/supabase-js';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '8kb' }));
const pub = path.join(__dirname, 'public');

// Supabase 공개 키만 브라우저로 전달 (service_role 키는 여기서도 절대 쓰지 않음)
app.get('/config.js', (req, res) => {
  res.type('application/javascript');
  res.setHeader('Cache-Control', 'no-cache');
  res.send(`window.SABLOX_CONFIG=${JSON.stringify({
    url: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '',
    key: process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || ''
  })};`);
});

// 확인 메일 없이 계정 생성 (서버 전용 secret 키 사용, 브라우저에 노출 안 됨)
app.post('/api/signup', async (req, res) => {
  try {
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    if (!url || !key) return res.status(500).json({ error: '서버에 SUPABASE_SERVICE_ROLE_KEY가 설정되지 않았어요.' });
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    const display = (String(req.body?.display || '').trim().slice(0, 16)) || username;
    if (!/^[a-zA-Z0-9가-힣]{2,16}$/.test(username)) return res.status(400).json({ error: '아이디는 한글·영문·숫자 2~16자입니다.' });
    if (password.length < 6) return res.status(400).json({ error: '비밀번호는 6자 이상이어야 해요.' });
    const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
    const { error } = await admin.auth.admin.createUser({
      email: (/^[a-z0-9]+$/i.test(username) ? username.toLowerCase() : 'u-' + Buffer.from(username.toLowerCase(), 'utf8').toString('hex')) + '@sablox.invalid',
      password,
      email_confirm: true,
      user_metadata: { username, display_name: display }
    });
    if (error) {
      const dup = /already|registered|exists/i.test(error.message || '');
      return res.status(400).json({ error: dup ? '이미 있는 아이디예요. 다른 아이디를 써 주세요.' : error.message });
    }
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message || '가입 실패' });
  }
});
const BUILD = process.env.RENDER_GIT_COMMIT || String(Date.now());
app.get('/api/version', (req, res) => { res.setHeader('Cache-Control', 'no-store'); res.json({ v: BUILD }); });
app.get('/healthz', (req, res) => res.json({ ok: true }));
app.use(express.static(pub, {
  maxAge: '1h',
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html') || filePath.endsWith('.js') || filePath.endsWith('.css') || filePath.includes(path.sep + 'games' + path.sep)) res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  }
}));
app.get('*', (req, res) => { res.setHeader('Cache-Control', 'no-cache'); res.sendFile(path.join(pub, 'index.html')); });
const port = process.env.PORT || 10000;
app.listen(port, '0.0.0.0', () => console.log(`SABLOX running on ${port}`));
