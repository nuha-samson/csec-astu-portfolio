import { JWT } from 'google-auth-library';
import { pack, stripHidden, unpack, unpackDraft } from '../../../shared/lib/snapshot';
import type { Content, Message } from '../../../shared/types/content';
import type { env } from '../env';
import { github } from './github';
import { KEEP, type Store } from './types';

type Rows = (string | number | boolean)[][];
type Send = (url: string, init?: { method?: string; data?: unknown }) => Promise<unknown>;
const API = 'https://sheets.googleapis.com/v4/spreadsheets';

/**
 * Keeps content in two Google Sheets.
 * Public: the published site only. Private: drafts, old versions and messages.
 */
export function sheetStore(g: NonNullable<typeof env.google>, gh: typeof env.github, test?: Send): Store {
  const jwt = test ? null : new JWT({ email: g.email, key: g.key, scopes: ['https://www.googleapis.com/auth/spreadsheets'] });
  const send: Send = test ?? (async (url, init) => (await jwt!.request({ url, method: (init?.method ?? 'GET') as 'GET', data: init?.data, timeout: 20_000 })).data);
  const repo = gh && github(gh), ready = new Map<string, Promise<Set<string>>>(), cache = new Map<string, Buffer>();
  const tabs = (id: string) => { let t = ready.get(id); if (!t) { t = send(`${API}/${id}?fields=sheets.properties.title`).then((d) => new Set((d as { sheets: { properties: { title: string } }[] }).sheets.map((s) => s.properties.title))); t.catch(() => ready.delete(id)); ready.set(id, t); } return t; };
  const ensure = async (id: string, names: string[]) => { const have = await tabs(id), add = names.filter((n) => !have.has(n)); if (add.length) { await send(`${API}/${id}:batchUpdate`, { method: 'POST', data: { requests: add.map((title) => ({ addSheet: { properties: { title } } })) } }); add.forEach((n) => have.add(n)); } };
  const read = async (id: string, tab: string): Promise<string[][]> => { await ensure(id, [tab]); return ((await send(`${API}/${id}/values/${encodeURIComponent(tab)}`)) as { values?: string[][] }).values ?? []; };
  // RAW keeps every value as plain text, so nothing a visitor types can run as a formula.
  const append = async (id: string, tab: string, rows: Rows) => { await ensure(id, [tab]); await send(`${API}/${id}/values/${encodeURIComponent(tab)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, { method: 'POST', data: { values: rows } }); };
  /** One request: new rows, followed by blanks over anything left from before. */
  const replace = async (id: string, tab: string, rows: Rows, before: number, width: number) => { await ensure(id, [tab]); const values = [...rows.map((r) => [...r, ...Array(Math.max(0, width - r.length)).fill('')]), ...Array.from({ length: Math.max(0, before - rows.length) }, () => Array(width).fill(''))]; await send(`${API}/${id}/values/${encodeURIComponent(tab)}!A1?valueInputOption=RAW`, { method: 'PUT', data: { values } }); };
  const column = async (id: string, tab: string) => { const cells = (await read(id, tab)).map((r) => r[0] ?? ''); return cells[0] ? cells : null; };
  const store = async (id: string, tab: string, c: Content) => { const parts = pack(c), before = (await read(id, tab)).length; await replace(id, tab, parts.map((p) => [p]), before, 1); };
  let line: Promise<unknown> = Promise.resolve();
  const turn = <T>(job: () => Promise<T>): Promise<T> => { const next = line.then(job, job); line = next.catch(() => {}); return next; };

  /** The same content as ordinary tables, for people to read. */
  const readable = async (c: Content) => {
    const lists = (Object.entries(c) as [string, unknown][]).flatMap(([k, v]) => (Array.isArray(v) ? [[k, v as Record<string, unknown>[]] as const] : []));
    await ensure(g.publicId, lists.map(([k]) => k));
    await send(`${API}/${g.publicId}/values:batchClear`, { method: 'POST', data: { ranges: lists.map(([k]) => k) } });
    const cell = (v: unknown) => (v == null ? '' : typeof v === 'object' ? JSON.stringify(v).slice(0, 45_000) : v as string | number | boolean);
    await send(`${API}/${g.publicId}/values:batchUpdate`, { method: 'POST', data: { valueInputOption: 'RAW', data: lists.filter(([, v]) => v.length).map(([k, v]) => { const heads = [...new Set(v.flatMap((i) => Object.keys(i)))]; return { range: `${k}!A1`, values: [heads, ...v.map((i) => heads.map((h) => cell(i[h])))] }; }) } });
  };
  return {
    published: async () => { const c = await column(g.publicId, 'snapshot'); return c && unpack(c); },
    draft: async () => { const c = await column(g.privateId, 'draft'); return c && unpackDraft(c); },
    saveDraft: (c) => turn(() => store(g.privateId, 'draft', c)),
    publish: (c) => turn(async () => {
      const warnings: string[] = [], open = stripHidden(c);
      const old = await read(g.privateId, 'history'), rows: Rows = [[String(c.version), new Date(c.version).toISOString(), ...pack(c)], ...old].slice(0, KEEP);
      await replace(g.privateId, 'history', rows, old.length, Math.max(...rows.map((r) => r.length), ...old.map((r) => r.length)));
      await store(g.publicId, 'snapshot', open);
      await store(g.privateId, 'draft', c);
      await readable(open).catch(() => warnings.push('The easy-to-read tabs in the Google Sheet were not updated. The website is not affected.'));
      if (repo) await repo.save('frontend/src/data/content.json', `${JSON.stringify(open, null, 2)}\n`, 'Update website content').catch(() => warnings.push('The saved copy on GitHub was not updated, so publish again later. Visitors already see your changes.'));
      return warnings;
    }),
    history: async () => (await read(g.privateId, 'history')).filter((r) => r[0]).map((r) => ({ version: Number(r[0]), at: r[1] })),
    version: async (v) => { const row = (await read(g.privateId, 'history')).find((r) => r[0] === String(v)); return row ? unpack(row.slice(2)) : null; },
    messages: async () => (await read(g.privateId, 'messages')).filter((r) => r[0]).map(([id, at, name, email, message, state]) => ({ id, at, name, email, message, state: (state || 'new') as Message['state'] })).reverse(),
    addMessage: (m) => turn(async () => { if (!(await read(g.privateId, 'messages')).some((r) => r[0] === m.id)) await append(g.privateId, 'messages', [[m.id, m.at, m.name, m.email, m.message, m.state]]); }),
    setMessage: (id, state) => turn(async () => { const i = (await read(g.privateId, 'messages')).findIndex((r) => r[0] === id); if (i >= 0) await send(`${API}/${g.privateId}/values/messages!F${i + 1}?valueInputOption=RAW`, { method: 'PUT', data: { values: [[state]] } }); }),
    // Render's own disk is wiped when it restarts, so photos go straight to the repository.
    savePhoto: async (name, jpg) => { if (!repo) throw new Error('Photos need the GitHub settings'); await repo.save(`frontend/public/photos/${name}.jpg`, jpg, `Add photo ${name} [skip render]`); cache.set(name, jpg); },
    photo: async (name) => cache.get(name) ?? (await repo?.load(`frontend/public/photos/${name}.jpg`)) ?? null,
  };
}
