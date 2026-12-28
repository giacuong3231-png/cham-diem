// Kiểm tra rồi đưa giao diện lên Netlify. Chạy: node tools/capnhat.mjs   (thêm --thu để chỉ kiểm tra, không đưa lên)
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), site = path.join(root, 'site');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'netlify-site.json'), 'utf8'));
const stop = m => { console.error('DUNG: ' + m); process.exit(1); };
const run = (cmd, args) => spawnSync([cmd, ...args].join(' '), { cwd: root, encoding: 'utf8', shell: true });

// 1. Kiểm thử
const t = run('node', ['--test', 'test/data.test.mjs']); if (t.status) { console.error(t.stdout); stop('kiểm thử chưa qua.'); }
console.log('1. Kiểm thử: qua');

// 2. Chặn điểm thật: chỉ cho phép loại file của giao diện, file mẫu chỉ có mã MAU-, dữ liệu minh họa chỉ có mã DEMO-
const ok = new Set(['.html', '.css', '.js', '.svg', '.woff2', '.webp', '.csv']);
const files = fs.readdirSync(site, { recursive: true, withFileTypes: true }).filter(d => d.isFile()).map(d => path.join(d.parentPath, d.name));
for (const f of files) {
  const rel = path.relative(site, f).replaceAll('\\', '/'), ext = path.extname(f);
  if (['_headers', '_redirects', 'fonts/OFL.txt'].includes(rel)) continue;
  if (!ok.has(ext)) stop(rel + ' không phải file giao diện. Lấy nó ra khỏi thư mục site.');
  if (ext === '.csv') {
    if (rel !== 'mau-nhap-diem.csv') stop(rel + ' có thể chứa điểm thật. Chỉ file mau-nhap-diem.csv được đưa lên.');
    if (fs.readFileSync(f, 'utf8').trim().split(/\r?\n/).slice(1).some(l => !l.startsWith('MAU-'))) stop('mau-nhap-diem.csv có dòng không phải dòng mẫu.');
  }
}
await import('../site/js/data.js'); await import('../site/js/demo.js');
if (globalThis.ChamDemo.students.some(s => !/^DEMO-\d+$/.test(s.id))) stop('demo.js có học sinh không mang mã DEMO-.');
if (!fs.readFileSync(path.join(site, '_headers'), 'utf8').includes("connect-src 'none'")) stop('_headers mất dòng chặn gửi dữ liệu ra ngoài.');
console.log('2. Không có điểm thật trong thư mục site: ' + files.length + ' file');
if (process.argv.includes('--thu')) process.exit(0);

// 3. Đưa lên
const d = run('netlify', ['deploy', '--prod', '--no-build', '--dir', 'site', '--site', cfg.siteId]);
if (d.status) { console.error(d.stdout, d.stderr); stop('Netlify không nhận bản mới.'); }
console.log('3. Đã đưa lên Netlify');

// 4. Kiểm tra bản đang chạy
await Promise.all(['/', '/nhan-dien.html', '/js/app.js', '/js/dai.js', '/mau-nhap-diem.csv'].map(async p => {
  const r = await fetch(cfg.url + p, { cache: 'no-store', signal: AbortSignal.timeout(20000) }), body = await r.text();
  if (r.status !== 200) stop(p + ' trả về ' + r.status);
  if (!(r.headers.get('content-security-policy') || '').includes("connect-src 'none'")) stop(p + ' thiếu lớp chặn gửi dữ liệu.');
  if (p === '/js/app.js' && body !== fs.readFileSync(path.join(site, 'js/app.js'), 'utf8')) stop('bản trên mạng chưa phải bản mới.');
}));
console.log('4. Bản đang chạy khớp bản trên máy: ' + cfg.url);
