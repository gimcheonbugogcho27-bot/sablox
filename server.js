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

// 스피드 드로우 자동그리기: Gemini가 주제에 맞는 장면(대표 이모지·배경)을 골라요. 키는 서버 환경변수 GEMINI_API_KEY에만 있어요.
const sceneCache = new Map();
const SCENE_BG = ['sky', 'rain', 'night', 'space', 'sea', 'snow', 'desert', 'grass', 'warm', 'indoor'];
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
    const hit = sceneCache.get(theme);
    if (hit && Date.now() - hit.t < 3600e3) return res.json(hit.scene);
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const prompt = `어린이 그림 게임의 주제 "${theme}"에 맞는 간단한 그림 장면을 정해 주세요. main은 주제를 대표하는 이모지 1개, extras는 그림을 채울 이모지 4개 이하, bg는 ${SCENE_BG.join(', ')} 중 하나입니다.`;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: { type: 'OBJECT', properties: { main: { type: 'STRING' }, extras: { type: 'ARRAY', items: { type: 'STRING' } }, bg: { type: 'STRING', enum: SCENE_BG } }, required: ['main', 'extras', 'bg'] }
        }
      }),
      signal: AbortSignal.timeout(12000)
    });
    if (!r.ok) return res.status(502).json({ error: 'AI 응답이 없어요.' });
    const j = await r.json();
    const o = JSON.parse(j?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    const one = s => [...String(s || '')].slice(0, 4).join('');
    const scene = {
      main: one(o.main),
      extras: (Array.isArray(o.extras) ? o.extras : []).slice(0, 4).map(one).filter(Boolean),
      bg: SCENE_BG.includes(o.bg) ? o.bg : 'sky'
    };
    if (!scene.main) return res.status(502).json({ error: 'AI 장면이 올바르지 않아요.' });
    if (sceneCache.size > 300) sceneCache.clear();
    sceneCache.set(theme, { t: Date.now(), scene });
    res.json(scene);
  } catch (e) {
    res.status(502).json({ error: 'AI 장면을 만들지 못했어요.' });
  }
});
// 체스 AI 수 (Gemini): 합법적인 수 목록 중에서만 고르게 해요 (규칙 위반 수가 나올 수 없어요)
app.post('/api/chess-move', async (req, res) => {
  try {
    const key = process.env.GEMINI_API_KEY || '';
    if (!key) return res.status(503).json({ error: 'AI 상대가 아직 준비되지 않았어요.' });
    const fen = String(req.body?.fen || '').slice(0, 120);
    const legal = (Array.isArray(req.body?.legal) ? req.body.legal : []).map(x => String(x)).filter(x => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(x)).slice(0, 220);
    if (!fen || !legal.length) return res.status(400).json({ error: '지금 둘 수 있는 수가 없어요.' });
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const sbUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
    const sbKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
    if (!token || !sbUrl || !sbKey) return res.status(401).json({ error: '로그인이 필요해요.' });
    const { data: who } = await createClient(sbUrl, sbKey, { auth: { persistSession: false, autoRefreshToken: false } }).auth.getUser(token);
    if (!who || !who.user) return res.status(401).json({ error: '로그인이 필요해요.' });
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const prompt = `체스 대국입니다. 현재 국면(FEN)은 ${fen} 입니다. 지금 두는 쪽의 좋은 수를 아래 목록에서 하나만 고르세요. 어린이가 즐길 수 있는 수준으로 적당히 두세요. 목록 밖의 수는 안 됩니다. 목록: ${legal.join(', ')}`;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', responseSchema: { type: 'OBJECT', properties: { move: { type: 'STRING', enum: legal } }, required: ['move'] } }
      }),
      signal: AbortSignal.timeout(12000)
    });
    if (!r.ok) return res.status(502).json({ error: 'AI 응답이 없어요.' });
    const j = await r.json();
    const o = JSON.parse(j?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    if (!legal.includes(o.move)) return res.status(502).json({ error: 'AI 수가 올바르지 않아요.' });
    res.json({ move: o.move });
  } catch (e) {
    res.status(502).json({ error: 'AI 수를 만들지 못했어요.' });
  }
});
// 끝말잇기: action 'check' = 낱말이 실제 말인지 확인, action 'play' = AI가 다음 낱말 고르기 (Gemini)
app.post('/api/endword', async (req, res) => {
  try {
    const key = process.env.GEMINI_API_KEY || '';
    if (!key) return res.status(503).json({ error: 'AI가 아직 준비되지 않았어요.' });
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const sbUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
    const sbKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
    if (!token || !sbUrl || !sbKey) return res.status(401).json({ error: '로그인이 필요해요.' });
    const { data: who } = await createClient(sbUrl, sbKey, { auth: { persistSession: false, autoRefreshToken: false } }).auth.getUser(token);
    if (!who || !who.user) return res.status(401).json({ error: '로그인이 필요해요.' });
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const ask = async (prompt, props, required) => {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', responseSchema: { type: 'OBJECT', properties: props, required } }
        }),
        signal: AbortSignal.timeout(12000)
      });
      if (!r.ok) return null;
      const j = await r.json();
      return JSON.parse(j?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    };
    const HANG2 = /^[가-힣]{2,10}$/;
    // 두음법칙 비교용: 글자의 (초성, 중성) 번호
    const keyOf = ch => { const c = ch.charCodeAt(0) - 0xAC00; return c < 0 || c > 11171 ? null : [Math.floor(c / 588), Math.floor((c % 588) / 28)]; };
    const action = req.body?.action;
    if (action === 'check') {
      const word = String(req.body?.word || '').trim().slice(0, 10);
      if (!HANG2.test(word)) return res.json({ ok: true, valid: false });
      const o = await ask(`다음 한국어 낱말이 실제로 쓰는 일반 낱말(국어사전에 실린 말)인지 판단하세요. 고유명사, 줄임말, 뜻 없는 글자 조합, 욕설은 false입니다. 낱말: ${word}`, { valid: { type: 'BOOLEAN' } }, ['valid']);
      if (!o) return res.status(502).json({ error: '확인하지 못했어요.' });
      return res.json({ ok: true, valid: o.valid === true });
    }
    if (action === 'play') {
      const need = (Array.isArray(req.body?.need) ? req.body.need : []).map(x => String(x)).filter(x => /^[가-힣]$/.test(x)).slice(0, 4);
      const used = (Array.isArray(req.body?.used) ? req.body.used : []).map(x => String(x).slice(0, 10)).slice(0, 300);
      if (!need.length) return res.status(400).json({ error: '시작 글자가 없어요.' });
      const o = await ask(`끝말잇기입니다. 다음 글자 중 하나로 시작하는 쉬운 한국어 낱말을 하나만 고르세요. 두 글자 이상, 초등학생이 아는 일반 명사로 하세요. 시작 글자: ${need.join(', ')}. 이미 나온 말은 고르면 안 됩니다: ${used.join(', ') || '없음'}`, { word: { type: 'STRING' } }, ['word']);
      const w = String(o?.word || '').trim();
      const q = keyOf(w[0] || ' ');
      const ok = o && HANG2.test(w) && !used.includes(w) && q && need.some(n => { const k = keyOf(n); return k && k[0] === q[0] && k[1] === q[1]; });
      if (!ok) return res.status(502).json({ error: 'AI가 낱말을 찾지 못했어요.' });
      return res.json({ ok: true, word: w });
    }
    res.status(400).json({ error: '잘못된 요청이에요.' });
  } catch (e) {
    res.status(502).json({ error: 'AI 응답을 받지 못했어요.' });
  }
});
// 모든 기기에서 로그아웃 (서버 전용 secret 키로 이 사용자의 세션을 전부 끊어요)
app.post('/api/logout-all', async (req, res) => {
  try {
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
    const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
    const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token || !url || !anonKey || !secret) return res.status(401).json({ error: '로그인이 필요해요.' });
    const { data: who } = await createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } }).auth.getUser(token);
    if (!who || !who.user) return res.status(401).json({ error: '로그인이 필요해요.' });
    const admin = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } });
    const { error } = await admin.auth.admin.signOut(token, 'global');
    if (error) return res.status(500).json({ error: error.message });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: '로그아웃하지 못했어요.' });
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
