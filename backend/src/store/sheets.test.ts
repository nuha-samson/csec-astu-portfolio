import assert from 'node:assert/strict';
import { test } from 'node:test';
import saved from '../../../frontend/src/data/content.json';
import { csvColumn, pack, unpack } from '../../../shared/lib/snapshot';
import { Content } from '../../../shared/types/content';
import { createApp } from '../app';
import { sheetStore } from './sheets';

/** A small stand-in for Google Sheets. */
function fake() {
  const books: Record<string, Record<string, string[][]>> = { pub: {}, priv: {} };
  const send = async (url: string, init?: { method?: string; data?: any }) => {
    const [, id, rest] = /spreadsheets\/(\w+)(.*)$/.exec(url)!, book = books[id], tab = decodeURIComponent(/\/values\/([^!:?]+)/.exec(rest)?.[1] ?? ''), put = (name: string, row: number, col: number, values: any[][]) => { const t = (book[name] ??= []); values.forEach((r, i) => { const x = (t[row + i] ??= []); r.forEach((v, k) => { assert.ok(String(v).length <= 50_000, 'a cell is too long'); x[col + k] = String(v); }); }); };
    if (rest.startsWith('?fields')) return { sheets: Object.keys(book).map((title) => ({ properties: { title } })) };
    if (rest === ':batchUpdate') { for (const r of init!.data.requests) book[r.addSheet.properties.title] = []; return {}; }
    if (rest === '/values:batchClear') { for (const r of init!.data.ranges) book[r] = []; return {}; }
    if (rest === '/values:batchUpdate') { for (const d of init!.data.data) put(d.range.split('!')[0], 0, 0, d.values); return {}; }
    if (rest.includes(':append')) { put(tab, book[tab].length, 0, init!.data.values); return {}; }
    if (init?.method === 'PUT') { const [, c, r] = /!([A-Z])(\d+)/.exec(rest)!; put(tab, Number(r) - 1, c.charCodeAt(0) - 65, init.data.values); return {}; }
    // Google leaves out empty cells at the end of a row, and empty rows at the end of a tab.
    const rows = book[tab].map((r) => { const x = [...r].map((v) => v ?? ''); while (x.length && x.at(-1) === '') x.pop(); return x; }); while (rows.length && !rows.at(-1)!.length) rows.pop();
    return { values: rows };
  };
  return { books, send };
}
const content = Content.parse(saved), google = { email: '', key: '', publicId: 'pub', privateId: 'priv' };

test('publish, read back, keep ten versions, hide hidden items', async () => {
  const f = fake(), s = sheetStore(google, null, f.send);
  assert.equal(await s.published(), null);
  for (let v = 1; v <= 12; v++) assert.deepEqual(await s.publish({ ...content, version: v, events: content.events.map((e, i) => (i ? e : { ...e, title: 'Secret plan', hidden: true })) }), []);
  assert.equal((await s.published())!.version, 12);
  assert.deepEqual((await s.history()).map((h) => h.version), [12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
  assert.equal((await s.version(5))!.events[0].title, 'Secret plan');
  assert.ok(!JSON.stringify(f.books.pub).includes('Secret plan'), 'a hidden item reached the public sheet');
});
test('a shorter copy leaves nothing behind from a longer one', async () => {
  const f = fake(), s = sheetStore(google, null, f.send), long = { ...content, version: 1, stories: Array.from({ length: 60 }, (_, i) => ({ ...content.stories[0], id: `s-${i}`, text: 'x'.repeat(3000) })) };
  await s.publish(long); assert.equal((await s.published())!.stories.length, 60);
  await s.publish({ ...content, version: 2 }); assert.equal((await s.published())!.version, 2);
});
test('an unfinished draft is kept', async () => {
  const s = sheetStore(google, null, fake().send); await s.saveDraft({ ...content, events: [{ ...content.events[0], title: '' }] });
  assert.equal((await s.draft())!.events[0].title, '');
});
test('messages are kept once and can be marked', async () => {
  const s = sheetStore(google, null, fake().send), m = { id: 'a', at: 'now', name: '=1+1', email: 'a@b.co', message: 'Hi there', state: 'new' as const };
  await s.addMessage(m); await s.addMessage(m); await s.addMessage({ ...m, id: 'b' }); await s.setMessage('a', 'done');
  assert.deepEqual((await s.messages()).map((x) => [x.id, x.state]), [['b', 'new'], ['a', 'done']]);
});
test('a half-written or changed copy is refused', () => {
  const cells = pack(content); assert.equal(unpack(cells).version, content.version);
  assert.throws(() => unpack(cells.slice(0, -1))); assert.throws(() => unpack([cells[0], cells[1].replace('ASTU', 'XXXX'), ...cells.slice(2)]));
  assert.equal(unpack(csvColumn(cells.map((c) => `"${c.replaceAll('"', '""')}"`).join('\n'))).version, content.version);
});
test('online, the server refuses every admin request', async () => {
  const app = createApp(sheetStore(google, null, fake().send), { online: true }), h = { 'x-admin': '1', host: 'localhost' };
  for (const [m, u] of [['GET', 'state'], ['PUT', 'draft'], ['POST', 'publish'], ['GET', 'history'], ['GET', 'messages'], ['POST', 'photos']]) assert.equal((await app.request(`http://localhost/api/admin/${u}`, { method: m, headers: h })).status, 403, u);
  assert.deepEqual(await (await app.request('http://localhost/api/status', { headers: h })).json(), { ok: true, admin: false });
});
test('robots, wrong emails and floods are stopped', async () => {
  const s = sheetStore(google, null, fake().send), app = createApp(s, { online: true }), post = (o: object) => app.request('http://x/api/messages', { method: 'POST', body: JSON.stringify({ id: crypto.randomUUID(), name: 'A', email: 'a@b.co', message: 'Hello there', ...o }) });
  assert.equal((await post({ email: 'nope' })).status, 400); assert.equal((await post({ website: 'spam' })).status, 200); assert.equal((await s.messages()).length, 0);
  for (let i = 0; i < 5; i++) assert.equal((await post({})).status, 200); assert.equal((await post({})).status, 429); assert.equal((await s.messages()).length, 5);
});
test('a server that cannot keep messages refuses them', async () => {
  const s = sheetStore(google, null, fake().send), app = createApp(s, { online: true, temporary: true });
  const r = await app.request('http://x/api/messages', { method: 'POST', body: JSON.stringify({ id: crypto.randomUUID(), name: 'A', email: 'a@b.co', message: 'Hello there' }) });
  assert.equal(r.status, 503); assert.equal((await s.messages()).length, 0);
  assert.equal((await app.request('http://x/api/status')).status, 200);
});
