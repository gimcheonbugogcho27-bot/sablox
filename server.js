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
// 관리자(kimjiyoo0412) 전용: 다른 계정으로 전환할 로그인 토큰 발급
app.post('/api/admin-switch', async (req, res) => {
  try {
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    if (!url || !key) return res.status(500).json({ error: '서버 설정이 없어요.' });
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) return res.status(401).json({ error: '로그인이 필요해요.' });
    const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: me, error: e1 } = await admin.auth.getUser(token);
    if (e1 || !me?.user) return res.status(401).json({ error: '로그인이 필요해요.' });
    const { data: mp } = await admin.from('profiles').select('username').eq('id', me.user.id).maybeSingle();
    if (!mp || String(mp.username).toLowerCase() !== 'kimjiyoo0412') return res.status(403).json({ error: '관리자만 가능해요.' });
    const target = String(req.body?.username || '').trim();
    const { data: tp } = await admin.from('profiles').select('id,username').eq('username', target).maybeSingle();
    if (!tp) return res.status(404).json({ error: '그런 유저가 없어요.' });
    const { data: tu, error: e2 } = await admin.auth.admin.getUserById(tp.id);
    if (e2 || !tu?.user?.email) return res.status(500).json({ error: '계정을 찾지 못했어요.' });
    const { data: link, error: e3 } = await admin.auth.admin.generateLink({ type: 'magiclink', email: tu.user.email });
    if (e3 || !link?.properties?.hashed_token) return res.status(500).json({ error: e3?.message || '전환 실패' });
    res.json({ token_hash: link.properties.hashed_token });
  } catch (e) {
    res.status(500).json({ error: e.message || '전환 실패' });
  }
});
app.get('/api/version', (req, res) => { res.setHeader('Cache-Control', 'no-store'); res.json({ v: BUILD }); });
app.get('/healthz', (req, res) => res.json({ ok: true }));

// 스피드 드로우 자동그리기: Gemini가 주제에 맞는 도형(원·사각·삼각·별·선·다각형) 그리기 절차를 골라요. 키는 서버 환경변수 GEMINI_API_KEY에만 있어요.
const sceneCache = new Map();
const SCENE_BG = ['sky', 'rain', 'night', 'space', 'sea', 'snow', 'desert', 'grass', 'warm', 'indoor'];
const SHAPE_T = ['ellipse', 'rect', 'tri', 'star', 'poly', 'line'];
const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(String(v || '')) ? String(v) : d);
app.post('/api/scene', async (req, res) => {
  try {
    const key = process.env.GEMINI_API_KEY || '';
    if (!key) return res.status(503).json({ error: 'AI 그리기가 아직 준비되지 않았어요.' });
    const theme = String(req.body?.theme || '').trim().slice(0, 20);
    if (!theme) return res.status(400).json({ error: '주제가 없어요.' });
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const sbUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
    const sbKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
    if (!token || !sbUrl || !sbKey) return res.status(401).json({ error: '로그인이 필요해요.' });
    const { data: who } = await createClient(sbUrl, sbKey, { auth: { persistSession: false, autoRefreshToken: false } }).auth.getUser(token);
    if (!who || !who.user) return res.status(401).json({ error: '로그인이 필요해요.' });
    const ck = 'v2:' + theme;
    const hit = sceneCache.get(ck);
    if (hit && Date.now() - hit.t < 3600e3) return res.json(hit.scene);
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const prompt = `어린이 그림 게임의 주제 "${theme}"을(를) 그릴 수 있도록 도형 그리기 절차를 만들어 주세요.
- 캔버스 좌표는 가로·세로 0~100이고, 왼쪽 위가 (0,0)입니다.
- 도형 12~25개를 뒤에 있는 것부터 앞에 오도록 순서대로 쓰세요.
- 주제가 잘 드러나도록 실제 모양에 가깝게 그리세요. 사람·동물·사물은 머리·몸·다리·눈·잎처럼 부분을 나눠 그리세요.
- t: ellipse(타원: x,y=중심, w,h=지름), rect(사각형: x,y=중심, w,h=크기), tri(삼각형: x,y=중심, w,h=크기), star(별: x,y=중심, w=지름), poly(다각형: pts=[x1,y1,x2,y2,…]), line(선: pts, lw=굵기 1~12)
- c: 채울 색 #RRGGBB, s: 테두리 색 #RRGGBB(없으면 생략)
- bg: ${SCENE_BG.join(', ')} 중 주제에 어울리는 배경 하나`;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              bg: { type: 'STRING', enum: SCENE_BG },
              shapes: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    t: { type: 'STRING', enum: SHAPE_T },
                    x: { type: 'NUMBER' }, y: { type: 'NUMBER' }, w: { type: 'NUMBER' }, h: { type: 'NUMBER' },
                    c: { type: 'STRING' }, s: { type: 'STRING' }, lw: { type: 'NUMBER' },
                    pts: { type: 'ARRAY', items: { type: 'NUMBER' } }
                  },
                  required: ['t', 'c']
                }
              }
            },
            required: ['bg', 'shapes']
          }
        }
      }),
      signal: AbortSignal.timeout(20000)
    });
    if (!r.ok) return res.status(502).json({ error: 'AI 응답이 없어요.' });
    const j = await r.json();
    const o = JSON.parse(j?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    const shapes = (Array.isArray(o.shapes) ? o.shapes : []).slice(0, 40).map(s => {
      if (!s || !SHAPE_T.includes(s.t)) return null;
      const pts = (Array.isArray(s.pts) ? s.pts : []).slice(0, 60).map(n => num(n, 0, 100, 0));
      return { t: s.t, x: num(s.x, 0, 100, 50), y: num(s.y, 0, 100, 50), w: num(s.w, 0, 100, 10), h: num(s.h, 0, 100, 10), c: hex(s.c, '#334155'), s: s.s ? hex(s.s, null) : null, lw: num(s.lw, 0, 12, 0), pts };
    }).filter(Boolean);
    if (shapes.length < 3) return res.status(502).json({ error: 'AI 장면이 올바르지 않아요.' });
    const scene = { bg: SCENE_BG.includes(o.bg) ? o.bg : 'sky', shapes };
    if (sceneCache.size > 300) sceneCache.clear();
    sceneCache.set(ck, { t: Date.now(), scene });
    res.json(scene);
  } catch (e) {
    res.status(502).json({ error: 'AI 장면을 만들지 못했어요.' });
  }
});

app.use(express.static(pub, {
  maxAge: '1h',
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html') || filePath.endsWith('.js') || filePath.endsWith('.css') || filePath.includes(path.sep + 'games' + path.sep)) res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  }
}));
app.get('*', (req, res) => { res.setHeader('Cache-Control', 'no-cache'); res.sendFile(path.join(pub, 'index.html')); });
const port = process.env.PORT || 10000;
app.listen(port, '0.0.0.0', () => console.log(`SABLOX running on ${port}`));
