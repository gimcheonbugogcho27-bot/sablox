// Supabase Storage 백업: 모든 버킷의 모든 파일을 로컬 폴더로 내려받습니다.
// 사용: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/storage-backup.mjs <출력폴더>
// service_role 키는 GitHub Secrets에서만 주입하고, 코드나 로그에 남기지 않습니다.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const URL_BASE = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const OUT = process.argv[2] || 'out/storage';
const MAX_FILE = 50 * 1024 * 1024; // 한 파일 50MB 넘으면 건너뛰고 기록

if (!URL_BASE || !KEY) { console.error('SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY 가 없습니다.'); process.exit(1); }

const headers = { apikey: KEY, Authorization: `Bearer ${KEY}` };
const skipped = [];
let files = 0, bytes = 0;

async function api(path, init = {}) {
  const res = await fetch(URL_BASE + path, { ...init, headers: { ...headers, ...(init.headers || {}) } });
  if (!res.ok) throw new Error(`${init.method || 'GET'} ${path} → HTTP ${res.status}`);
  return res;
}

async function listBuckets() {
  return (await (await api('/storage/v1/bucket')).json()).map(b => b.name);
}

async function listDir(bucket, prefix) {
  const out = [];
  for (let offset = 0; ; offset += 1000) {
    const page = await (await api(`/storage/v1/object/list/${encodeURIComponent(bucket)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefix, limit: 1000, offset, sortBy: { column: 'name', order: 'asc' } }),
    })).json();
    out.push(...page);
    if (page.length < 1000) break;
  }
  return out;
}

async function walk(bucket, prefix) {
  for (const item of await listDir(bucket, prefix)) {
    const path = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id === null || item.metadata === null) { await walk(bucket, path); continue; } // 폴더
    const size = Number(item.metadata?.size || 0);
    if (size > MAX_FILE) { skipped.push(`${bucket}/${path} (${size} bytes, 용량 초과)`); continue; }
    const buf = Buffer.from(await (await api(`/storage/v1/object/${encodeURIComponent(bucket)}/${path.split('/').map(encodeURIComponent).join('/')}`)).arrayBuffer());
    const dest = join(OUT, bucket, path);
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, buf);
    files++; bytes += buf.length;
  }
}

const buckets = await listBuckets();
for (const b of buckets) await walk(b, '');
await mkdir(OUT, { recursive: true });
await writeFile(join(OUT, 'MANIFEST.txt'), [
  `buckets: ${buckets.join(', ') || '(없음)'}`,
  `files: ${files}`, `bytes: ${bytes}`,
  `skipped: ${skipped.length ? '\n  ' + skipped.join('\n  ') : '없음'}`,
].join('\n') + '\n');
console.log(`버킷 ${buckets.length}개, 파일 ${files}개, ${(bytes / 1048576).toFixed(1)}MB, 건너뜀 ${skipped.length}개`);
