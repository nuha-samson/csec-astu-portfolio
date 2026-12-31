import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import sharp from 'sharp';
import { z } from 'zod';
import { problems } from '../../shared/lib/check';
import { stripHidden } from '../../shared/lib/snapshot';
import { Content } from '../../shared/types/content';
import { env, online } from './env';
import type { Store } from './store/types';

const fail = (status: 400 | 403 | 404 | 409 | 429 | 503, error: string) => new HTTPException(status, { message: error });
const Incoming = z.object({ id: z.uuid(), name: z.string().trim().min(1).max(120), email: z.email().max(200), message: z.string().trim().min(5).max(4000), website: z.string().max(200).default('') });

export function createApp(store: Store, opt: { online: boolean; temporary?: boolean } = { online }) {
  const app = new Hono(), hits = new Map<string, number[]>();
  let live: Content | null = null;
  const published = async () => (live ??= await store.published());
  /** Until sign-in is connected, the admin only opens on the computer that runs the server. */
  const local = (c: Context) => !opt.online && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(c.req.header('host') ?? '') && !['cross-site', 'same-site'].includes(c.req.header('sec-fetch-site') ?? '');
  const json = async (c: Context): Promise<any> => c.req.json().catch(() => { throw fail(400, 'That could not be read.'); });

  app.onError((e, c) => { if (e instanceof HTTPException) return c.json({ error: e.message }, e.status); console.error(e); return c.json({ error: 'Something went wrong on the server. Try again in a minute.' }, 500); });
  app.use('/api/*', cors({ origin: env.siteOrigin || [], allowMethods: ['GET', 'POST'], allowHeaders: ['content-type'] }));

  app.get('/api/status', (c) => c.json({ ok: true, admin: local(c) }));
  app.get('/api/content', async (c) => { const p = await published(); if (!p) throw fail(404, 'Nothing is published yet.'); c.header('cache-control', 'no-store'); return c.json(stripHidden(p)); });
  app.get('/api/photos/:file', async (c) => {
    const name = /^([a-z0-9-]+)\.jpg$/.exec(c.req.param('file'))?.[1], jpg = name ? await store.photo(name) : null;
    if (!jpg) throw fail(404, 'No such photo.');
    return c.body(new Uint8Array(jpg), 200, { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400' });
  });
  app.post('/api/messages', bodyLimit({ maxSize: 40_000 }), async (c) => {
    // Render wipes its disk when the server sleeps. Refusing here lets the visitor keep the text and use email instead.
    if (opt.temporary) throw fail(503, 'Messages cannot be kept yet. Please use email.');
    const r = Incoming.safeParse(await json(c)); if (!r.success) throw fail(400, 'Check your name, email and message, then send again.');
    const { website, ...m } = r.data; if (website) return c.json({ ok: true }); // only robots fill in the hidden field
    const who = c.req.header('x-forwarded-for')?.split(',')[0].trim() ?? 'here', now = Date.now(), recent = (k: string, ms: number) => (hits.get(k) ?? []).filter((t) => now - t < ms);
    const mine = recent(who, 6e5), all = recent('*', 36e5); if (mine.length >= 5 || all.length >= 60) throw fail(429, 'Too many messages were sent. Wait ten minutes, then try again.');
    if (hits.size > 5000) hits.clear(); hits.set(who, [...mine, now]); hits.set('*', [...all, now]);
    const full = { ...m, at: new Date(now).toISOString(), state: 'new' as const };
    await store.addMessage(full);
    if (env.script) fetch(env.script.url, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ ...full, notify: env.script.secret }) }).catch(() => console.error('The email notice was not sent'));
    return c.json({ ok: true });
  });

  const admin = new Hono();
  admin.use('*', async (c, next) => { if (!local(c) || c.req.header('x-admin') !== '1') throw fail(403, 'The admin is not open here.'); await next(); });
  admin.get('/state', async (c) => { const p = await published(); if (!p) throw fail(404, 'Nothing is published yet.'); return c.json({ published: p, draft: (await store.draft()) ?? p }); });
  // Drafts may be unfinished, so only their general shape is checked here. Publishing checks everything.
  admin.put('/draft', bodyLimit({ maxSize: 3e6 }), async (c) => { const d = await json(c); if (!d || typeof d !== 'object' || !Array.isArray(d.events) || !Array.isArray(d.pages) || !d.settings) throw fail(400, 'The draft is not complete.'); await store.saveDraft(d as Content); return c.json({ ok: true }); });
  admin.post('/publish', bodyLimit({ maxSize: 3e6 }), async (c) => {
    const d = (await json(c)) as Content, now = await published(), wrong = d && Array.isArray(d.pages) && Array.isArray(d.divisions) ? problems(d) : [{ text: 'The content is not complete.' }];
    if (wrong.length) throw fail(400, wrong[0].text);
    if (now && d.version !== now.version) throw fail(409, 'Someone else updated the website while you were working. Reload this page to see their version.');
    const next = { ...Content.parse(d), version: Math.max(Date.now(), (now?.version ?? 0) + 1) }, warnings = await store.publish(next);
    live = next; return c.json({ content: next, warnings });
  });
  admin.get('/history', async (c) => c.json(await store.history()));
  admin.get('/history/:v', async (c) => { const v = await store.version(Number(c.req.param('v'))); if (!v) throw fail(404, 'That version is gone.'); return c.json(v); });
  admin.get('/messages', async (c) => c.json(await store.messages()));
  admin.post('/messages/:id', async (c) => { const s = z.object({ state: z.enum(['new', 'replied', 'done']) }).safeParse(await json(c)); if (!s.success) throw fail(400, 'Unknown state.'); await store.setMessage(c.req.param('id'), s.data.state); return c.json({ ok: true }); });
  admin.post('/photos', bodyLimit({ maxSize: 15e6 }), async (c) => {
    let jpg: Buffer; try { jpg = await sharp(Buffer.from(await c.req.arrayBuffer())).rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer(); } catch { throw fail(400, 'That file is not a photo we can read. Use a JPG or PNG.'); }
    const name = `photo-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`; await store.savePhoto(name, jpg); return c.json({ name });
  });
  app.route('/api/admin', admin);
  app.notFound((c) => c.json({ error: 'Not found.' }, 404));
  return app;
}
