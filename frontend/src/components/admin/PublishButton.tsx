import { Dialog } from 'radix-ui';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui';
import { useAdmin } from '@/lib/admin';
import { changes } from '@/lib/admin-lists';
import { problems } from '@shared/lib/check';

const SINGLE = ['letter', 'hero', 'etcpc', 'people', 'settings'];
export function PublishButton() {
  const { draft, live, publish, mode } = useAdmin(), [open, setOpen] = useState(false), [state, setState] = useState<'ask' | 'busy' | 'done'>('ask'), [notes, setNotes] = useState<string[]>([]), [error, setError] = useState('');
  const list = changes(live, draft), wrong = open ? problems(draft) : [];
  const go = async () => { setState('busy'); setError(''); try { setNotes(await publish()); setState('done'); } catch (e) { setError((e as Error).message); setState('ask'); } };
  const where = (p: { list: string; id?: string }) => (SINGLE.includes(p.list) ? `/admin/edit/${p.list}/text` : p.list === 'leaders' ? '/admin/people' : p.id ? `/admin/edit/${p.list}/${p.id}` : '/admin/pages');
  return (
    <Dialog.Root open={open} onOpenChange={(o) => { setOpen(o); if (o) { setState('ask'); setError(''); } }}>
      <Dialog.Trigger asChild><Button disabled={!list.length} className="px-5 py-3 whitespace-nowrap">Put on website</Button></Dialog.Trigger>
      <Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-40 bg-[#050a18]/70" /><Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 z-50 max-h-[85svh] w-[min(34rem,calc(100vw-2rem))] -translate-1/2 overflow-y-auto bg-bg p-7 text-ink">
        <Dialog.Title className="text-2xl font-light">{state === 'done' ? 'Your changes are on the website' : wrong.length ? 'A few things to finish first' : 'Put these changes on the website?'}</Dialog.Title>
        {state === 'done' ? <><p className="mt-3 text-muted">{notes.length ? notes.join(' ') : 'Visitors can see them now.'}</p><div className="mt-7 flex justify-end gap-4"><a href="/" target="_blank" className="link py-3">Open the website</a><Dialog.Close asChild><Button>Close</Button></Dialog.Close></div></>
          : wrong.length ? <><ul className="mt-4 grid gap-3">{wrong.slice(0, 8).map((p, i) => <li key={i} className="border-t border-line pt-3"><p>{p.text}</p><Link to={where(p)} onClick={() => setOpen(false)} className="link">Fix this</Link></li>)}</ul></>
          : <><ul className="mt-4 grid gap-1.5 border-y border-line py-4">{list.map((t) => <li key={t}>{t}</li>)}</ul>{mode === 'demo' && <p className="mt-4 text-muted">This is a demo, so the website will not change.</p>}{error && <p role="alert" className="mt-4 text-bad">{error}</p>}<div className="mt-7 flex justify-end gap-3"><Dialog.Close className="min-h-12 px-4 font-medium hover:text-accent">Not yet</Dialog.Close><Button onClick={go} disabled={state === 'busy' || mode !== 'open'}>{state === 'busy' ? 'Working…' : 'Put on website'}</Button></div></>}
      </Dialog.Content></Dialog.Portal>
    </Dialog.Root>
  );
}
