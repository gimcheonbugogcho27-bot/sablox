// 커밋 메시지에 "업데이트: 내용" 한 줄이 있으면 public/updates.json 맨 위에 자동으로 추가해요.
// 사용법: node scripts/add-updates.mjs <이전커밋> <최신커밋>   (이전커밋이 0000이면 최근 20개 커밋을 봐요)
import { execSync } from 'node:child_process';
import fs from 'node:fs';

const FILE = 'public/updates.json';
const [from = '', to = 'HEAD'] = process.argv.slice(2);
const range = from && !/^0+$/.test(from) ? `${from}..${to}` : `-n 20 ${to}`;
const raw = execSync(`git log --reverse --format=%cI%x1f%B%x1e ${range}`, { encoding: 'utf8' });

// 커밋 날짜를 한국 시간 기준 MM/DD 로 바꿔요
const kst = iso => {
  const d = new Date(new Date(iso).getTime() + 9 * 3600e3);
  return String(d.getUTCMonth() + 1).padStart(2, '0') + '/' + String(d.getUTCDate()).padStart(2, '0');
};

const found = [];
for (const rec of raw.split('\x1e')) {
  const [iso, body = ''] = rec.split('\x1f');
  if (!iso || !iso.trim()) continue;
  for (const line of body.split('\n')) {
    const m = line.trim().match(/^업데이트:\s*(.+)$/);
    if (m) found.push([kst(iso.trim()), m[1].trim()]);
  }
}

const list = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : [];
const seen = new Set(list.map(u => u[1]));
const fresh = found.filter(u => !seen.has(u[1]) && seen.add(u[1]));
if (!fresh.length) { console.log('추가할 업데이트 없음'); process.exit(0); }

// 새 항목을 맨 위에 (가장 최근 것이 맨 위)
fresh.reverse();
const next = [...fresh, ...list].slice(0, 200);
fs.writeFileSync(FILE, JSON.stringify(next, null, 2) + '\n');
console.log(`업데이트 ${fresh.length}개 추가`);
