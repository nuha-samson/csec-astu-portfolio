import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Content, Message } from '@shared/types/content';
import { newest, savedCopy } from './content';
import { API } from './env';

type Mode = 'loading' | 'open' | 'demo';
type Version = { version: number; at: string };
type Admin = {
  mode: Mode; draft: Content; live: Content; status: string; bad: boolean;
  change(fn: (d: Content) => void): void; publish(): Promise<string[]>; discard(): void; upload(f: File): Promise<string>;
  history(): Promise<Version[]>; restore(v: number): Promise<void>; messages(): Promise<Message[]>; mark(id: string, s: Message['state']): Promise<void>;
};
const Ctx = createContext<Admin>(null!);
export const useAdmin = () => useContext(Ctx);
const DEMO = 'admin-demo';

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let r: Response; try { r = await fetch(`${API ?? ''}/api/admin${path}`, { ...init, headers: { 'x-admin': '1', ...init?.headers } }); } catch { throw new Error('The server did not answer. Check that it is running, then try again.'); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error ?? 'The server did not answer. Check that it is running, then try again.'); return d;
}
const send = (d: unknown, method = 'POST') => ({ method, body: JSON.stringify(d), headers: { 'content-type': 'application/json' } });
/** Large phone photos are made smaller before they are sent. */
async function shrink(f: File): Promise<Blob> {
  try { const b = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); return await new Promise((ok, no) => c.toBlob((x) => (x ? ok(x) : no()), 'image/jpeg', 0.86)); } catch { return f; }
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>('loading'), [draft, setDraft] = useState(savedCopy), [live, setLive] = useState(savedCopy), [status, setStatus] = useState(''), [bad, setBad] = useState(false);
  const now = useRef(draft), timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), line = useRef<Promise<unknown>>(Promise.resolve());
  const say = (t: string, wrong = false) => { setStatus(t); setBad(wrong); };
  const show = (d: Content) => { now.current = d; window.__draft = d; setDraft(d); document.querySelectorAll('iframe').forEach((f) => f.contentWindow?.postMessage('draft', location.origin)); };

  useEffect(() => {
    let gone = false;
    (async () => {
      try { const s = await call<{ published: Content; draft: Content }>('/state'); if (gone) return; setLive(s.published); show({ ...s.draft, version: s.published.version }); setMode('open'); }
      catch { const { content } = await newest(); if (gone) return; let d = content; try { const old = localStorage.getItem(DEMO); if (old) d = JSON.parse(old); } catch { /* start fresh */ } setLive(content); show(d); setMode('demo'); }
    })();
    return () => { gone = true; delete window.__draft; };
  }, []);

  const save = useCallback(() => {
    clearTimeout(timer.current); timer.current = undefined;
    if (mode === 'demo') { try { localStorage.setItem(DEMO, JSON.stringify(now.current)); } catch { /* full or private */ } say('Saved in this browser only'); return Promise.resolve(); }
    // One save at a time and always the newest text, so an older one can never land last.
    const next = line.current.catch(() => {}).then(() => call('/draft', send(now.current, 'PUT'))).then(() => { if (!timer.current) say('Draft saved'); }, (e: Error) => { say(e.message, true); throw e; });
    line.current = next; next.catch(() => {}); return next;
  }, [mode]);
  useEffect(() => { const leave = (e: BeforeUnloadEvent) => { if (timer.current) { save(); e.preventDefault(); } }; addEventListener('beforeunload', leave); return () => removeEventListener('beforeunload', leave); }, [save]);

  const value: Admin = {
    mode, draft, live, status, bad,
    change(fn) { const d = structuredClone(now.current); fn(d); show(d); say('Saving…'); clearTimeout(timer.current); timer.current = setTimeout(save, 600); },
    async publish() { if (mode !== 'open') throw new Error('This is a demo, so the website was not changed.'); await save(); const r = await call<{ content: Content; warnings: string[] }>('/publish', send(now.current)); setLive(r.content); show(r.content); say('On the website'); return r.warnings; },
    discard() { show(structuredClone(live)); void save(); },
    async upload(f) { if (mode !== 'open') throw new Error('Photos cannot be added in the demo.'); return (await call<{ name: string }>('/photos', { method: 'POST', body: await shrink(f) })).name; },
    history: () => (mode === 'open' ? call('/history') : Promise.resolve([])),
    async restore(v) { const old = await call<Content>(`/history/${v}`); show({ ...old, version: live.version }); await save(); },
    messages: () => (mode === 'open' ? call('/messages') : Promise.resolve([])),
    mark: async (id, state) => { await call(`/messages/${id}`, send({ state })); },
  };
  return <Ctx value={value}>{children}</Ctx>;
}
