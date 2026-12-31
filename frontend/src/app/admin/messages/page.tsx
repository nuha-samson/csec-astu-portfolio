import { useEffect, useState } from 'react';
import { Tabs } from '@/components/ui';
import { useAdmin } from '@/lib/admin';
import type { Message } from '@shared/types/content';

const NAMES = { new: 'New', replied: 'Replied', done: 'Done' } as const;
export default function Messages() {
  const { messages, mark, mode } = useAdmin(), [all, setAll] = useState<Message[] | null>(null), [error, setError] = useState(''), [tab, setTab] = useState<Message['state']>('new');
  useEffect(() => { messages().then(setAll, (e: Error) => setError(e.message)); }, [mode]);
  const set = async (m: Message, state: Message['state']) => { try { await mark(m.id, state); setAll((l) => l!.map((x) => (x.id === m.id ? { ...x, state } : x))); setError(''); } catch (e) { setError((e as Error).message); } };
  const shown = (all ?? []).filter((m) => m.state === tab), count = (s: Message['state']) => (all ?? []).filter((m) => m.state === s).length;
  return (
    <div className="max-w-3xl"><h1 className="text-[clamp(2rem,4vw,3.2rem)]">Messages</h1><p className="mt-3 mb-8 text-muted">What people send from the Partner page.</p>
      {mode === 'demo' ? <p>Messages are private, so the demo does not show them.</p> : <><Tabs label="Which messages" value={tab} onChange={setTab} tabs={(['new', 'replied', 'done'] as const).map((s) => [s, `${NAMES[s]}${count(s) ? ` (${count(s)})` : ''}`] as const)} />{error && <p role="alert" className="mb-4 text-bad">{error}</p>}
        {all && !shown.length && <p className="text-muted">{tab === 'new' ? 'No new messages.' : 'Nothing here.'}</p>}
        <ul className="border-t border-line empty:hidden">{shown.map((m) => <li key={m.id} className="border-b border-line py-6"><div className="flex flex-wrap items-baseline justify-between gap-x-6"><h2 className="text-xl font-normal tracking-tight">{m.name}</h2><time dateTime={m.at} className="text-muted">{new Date(m.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</time></div><p className="break-all text-muted">{m.email}</p><p className="mt-3 break-words whitespace-pre-line">{m.message}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6"><a href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Your message to CSEC ASTU')}&body=${encodeURIComponent(`Hello ${m.name},\n\n\n\nYou wrote:\n${m.message}`)}`} onClick={() => { if (m.state === 'new') void set(m, 'replied'); }} className="btn px-5 py-3">Reply by email</a>{m.state !== 'done' ? <button type="button" onClick={() => set(m, 'done')} className="link min-h-11">Mark as done</button> : <button type="button" onClick={() => set(m, 'new')} className="link min-h-11">Move back to New</button>}</div></li>)}</ul></>}
    </div>
  );
}
