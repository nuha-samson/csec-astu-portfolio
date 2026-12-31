import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripHidden } from '../../../shared/lib/snapshot';
import { Content, type Message } from '../../../shared/types/content';
import { KEEP, type Store } from './types';

/** The top folder of the project, so it does not matter where the server is started from. */
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));

/** Keeps everything in files. Used on a laptop, before there are any accounts. */
export function fileStore(dir = path.join(ROOT, '.local'), site: { content: string; photos: string } | null = { content: path.join(ROOT, 'frontend/src/data/content.json'), photos: path.join(ROOT, 'frontend/public/photos') }): Store {
  const at = (...p: string[]) => path.join(dir, ...p);
  const read = async (f: string) => { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null; throw e; } };
  // Written beside the old file, then swapped in, so a crash never leaves half a file.
  const write = async (f: string, v: unknown) => { await fs.mkdir(path.dirname(f), { recursive: true }); const tmp = `${f}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`; await fs.writeFile(tmp, `${JSON.stringify(v, null, 2)}\n`); await fs.rename(tmp, f); };
  let line: Promise<unknown> = Promise.resolve();
  const turn = <T>(job: () => Promise<T>): Promise<T> => { const next = line.then(job, job); line = next.catch(() => {}); return next; };
  const content = async (f: string) => { const v = await read(f); return v && Content.parse(v); };
  const versions = async () => (await fs.readdir(at('history')).catch(() => [] as string[])).filter((f) => /^\d+\.json$/.test(f)).map((f) => parseInt(f, 10)).sort((a, b) => b - a);
  return {
    published: async () => (await content(at('published.json'))) ?? (site ? content(site.content) : null),
    draft: () => read(at('draft.json')), // it may be unfinished, so it is not checked here
    saveDraft: (c) => turn(() => write(at('draft.json'), c)),
    publish: (c) => turn(async () => {
      await write(at('history', `${c.version}.json`), c); await write(at('published.json'), c); await write(at('draft.json'), c);
      for (const v of (await versions()).slice(KEEP)) await fs.rm(at('history', `${v}.json`));
      if (site) { await write(site.content, stripHidden(c)); for (const f of await fs.readdir(at('photos')).catch(() => [] as string[])) await fs.copyFile(at('photos', f), path.join(site.photos, f)); }
      return [];
    }),
    history: async () => (await versions()).map((version) => ({ version, at: new Date(version).toISOString() })),
    version: (v) => content(at('history', `${v}.json`)),
    messages: async () => (await read(at('messages.json'))) ?? [],
    addMessage: (m) => turn(async () => { const all: Message[] = (await read(at('messages.json'))) ?? []; if (!all.some((x) => x.id === m.id)) await write(at('messages.json'), [m, ...all]); }),
    setMessage: (id, state) => turn(async () => { const all: Message[] = (await read(at('messages.json'))) ?? []; await write(at('messages.json'), all.map((m) => (m.id === id ? { ...m, state } : m))); }),
    savePhoto: async (name, jpg) => { await fs.mkdir(at('photos'), { recursive: true }); await fs.writeFile(at('photos', `${name}.jpg`), jpg); },
    photo: (name) => fs.readFile(at('photos', `${name}.jpg`)).catch(() => (site ? fs.readFile(path.join(site.photos, `${name}.jpg`)).catch(() => null) : null)),
  };
}
