import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
/** Opens the finished site the way Cloudflare does. Run `npm run build` first. */
const root = path.resolve('build/client'), port = Number(process.env.PORT ?? 4173);
const types: Record<string, string> = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', jpg: 'image/jpeg', woff2: 'font/woff2', json: 'application/json', txt: 'text/plain' };
http.createServer(async (q, r) => {
  const url = decodeURIComponent(new URL(q.url!, 'http://x').pathname);
  for (const f of url.startsWith('/admin/') ? ['/__spa-fallback.html'] : [url, `${url}/index.html`, '/404.html']) {
    const file = path.join(root, f); if (!file.startsWith(root)) break;
    try { const b = await fs.readFile(file); r.writeHead(f === '/404.html' ? 404 : 200, { 'content-type': types[path.extname(file).slice(1)] ?? 'application/octet-stream' }); return r.end(b); } catch { /* try the next one */ }
  }
  r.writeHead(404); r.end();
}).listen(port, () => console.log(`http://localhost:${port}`));
