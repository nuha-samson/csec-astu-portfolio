import fs from 'node:fs/promises';
/** Addresses with no ready-made file (a page published a minute ago, or a wrong link) open through 404.html, and the site then shows the right page. */
const out = 'build/client';
await fs.copyFile(`${out}/__spa-fallback.html`, `${out}/404.html`);
await fs.writeFile(`${out}/_redirects`, '/admin/* /__spa-fallback 200\n');
await fs.writeFile(`${out}/_headers`, ['/*', '  X-Content-Type-Options: nosniff', '  Referrer-Policy: strict-origin-when-cross-origin', '  X-Frame-Options: SAMEORIGIN', '/assets/*', '  Cache-Control: public, max-age=31536000, immutable', ''].join('\n'));
await fs.writeFile(`${out}/robots.txt`, 'User-agent: *\nDisallow: /admin\nDisallow: /login\n');
