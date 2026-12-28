// Xem thử trên máy: node tools/serve.mjs  ->  http://localhost:4102  (dùng đúng tiêu đề bảo mật như Netlify)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const head = Object.fromEntries(fs.readFileSync(path.join(root, '_headers'), 'utf8').split('\n').slice(1).filter(l => l.includes(':')).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
const T = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2', csv: 'text/csv', webp: 'image/webp', png: 'image/png' };
http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  let f = path.join(root, p); if (!path.extname(f)) f += '.html';
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end('404'); }
  r.writeHead(200, { ...head, 'Content-Type': T[path.extname(f).slice(1)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r);
}).listen(4102, '127.0.0.1', () => console.log('http://localhost:4102'));
