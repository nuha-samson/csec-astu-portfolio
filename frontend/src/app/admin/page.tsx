import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { LuArrowRight, LuCalendarPlus, LuImagePlus, LuMail, LuTrophy } from 'react-icons/lu';
import { Ask } from '@/components/admin/Ask';
import { useAdmin } from '@/lib/admin';
import { changes, listOf, LISTS, newId } from '@/lib/admin-lists';

export default function AdminHome() {
  const { draft, live, change, discard, messages, history, restore, mode } = useAdmin(), go = useNavigate(), [unread, setUnread] = useState(0), [old, setOld] = useState<{ version: number; at: string }[]>([]), [note, setNote] = useState('');
  useEffect(() => { messages().then((m) => setUnread(m.filter((x) => x.state === 'new').length)).catch(() => {}); history().then(setOld).catch(() => {}); }, [mode, live.version]);
  const add = (list: string) => { const id = newId(); change((d) => { const x = { id, [LISTS[list].title]: '', ...LISTS[list].fresh?.() }; const l = listOf(d, list); if (list === 'events') l.push(x); else l.unshift(x); }); go(`/admin/edit/${list}/${id}`); };
  const waiting = changes(live, draft), team = draft.leaders[0], n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
  const samples = ['events', 'achievements', 'projects', 'stories', 'alumni', 'timeline'].reduce((t, k) => t + listOf(draft, k).filter((x) => x.sample && !x.hidden).length, 0), faces = team?.members.filter((m) => !m.image).length ?? 0, logos = draft.divisions.filter((d) => !d.logo).length;
  const todo = [draft.letter.sample && ["The president's letter is still a draft", '/admin/edit/letter/text'], !draft.letter.image && ["The president's letter has no photo", '/admin/edit/letter/text'], faces && [`${n(faces, 'leader has', 'leaders have')} no photo`, '/admin/people'], logos && [`${n(logos, 'division has', 'divisions have')} no logo`, '/admin/divisions'], samples && [`${n(samples, 'item is', 'items are')} only a sample`, '/admin/events']].filter(Boolean) as [string, string][];
  const big = 'group flex min-h-32 flex-col justify-between border border-line p-4 sm:min-h-36 sm:p-5 text-left text-xl font-light tracking-tight hover:border-ink';
  return (
    <div className="max-w-5xl">
      <h1 className="text-[clamp(2rem,4vw,3.2rem)]">What do you want to do?</h1>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"><button type="button" onClick={() => add('events')} className={big}><LuCalendarPlus aria-hidden className="size-7 text-accent" />Add an event</button><button type="button" onClick={() => add('achievements')} className={big}><LuTrophy aria-hidden className="size-7 text-accent" />Add a win</button><button type="button" onClick={() => add('albums')} className={big}><LuImagePlus aria-hidden className="size-7 text-accent" />Add photos</button><Link to="/admin/messages" className={big}><LuMail aria-hidden className="size-7 text-accent" /><span>Read messages{unread > 0 && <span className="block text-base text-accent">{unread} new</span>}</span></Link></div>
      <div className="mt-14 grid gap-12 lg:grid-cols-2">
        <section><h2 className="text-2xl">Not on the website yet</h2>{waiting.length ? <><ul className="mt-4 border-t border-line">{waiting.map((t) => <li key={t} className="border-b border-line py-2.5">{t}</li>)}</ul><Ask title="Undo all these changes?" text="Everything goes back to how it is on the website now." yes="Undo all" onYes={discard} trigger={<button type="button" className="link mt-3 min-h-11">Undo all these changes</button>} /></> : <p className="mt-3 text-muted">The website has all your changes.</p>}</section>
        <section><h2 className="text-2xl">Still missing</h2>{todo.length ? <ul className="mt-4 border-t border-line">{todo.map(([t, h]) => <li key={t} className="border-b border-line"><Link to={h} className="flex min-h-12 items-center justify-between gap-3 py-2 hover:text-accent">{t}<LuArrowRight aria-hidden /></Link></li>)}</ul> : <p className="mt-3 text-muted">Nothing. Everything is filled in.</p>}</section>
      </div>
      {old.length > 1 && <section className="mt-14"><h2 className="text-2xl">Earlier versions</h2><p className="mt-2 text-muted">Bring one back if something went wrong. You can check it before it goes on the website.</p><ul className="mt-4 max-w-xl border-t border-line">{old.map((v) => <li key={v.version} className="flex min-h-13 items-center justify-between gap-4 border-b border-line">{new Date(v.at).toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' })}{v.version === live.version ? <span className="text-muted">On the website now</span> : <Ask title="Bring back this version?" text="It replaces your current draft. The website changes only when you press Put on website." yes="Bring it back" onYes={() => { restore(v.version).then(() => setNote('That version is back in your draft. Press Put on website when you are ready.'), (e: Error) => setNote(e.message)); }} trigger={<button type="button" className="link min-h-11">Bring back</button>} />}</li>)}</ul><p role="status" className="mt-3">{note}</p></section>}
    </div>
  );
}
