import { Dialog } from 'radix-ui';
import { Link, useNavigate, useParams } from 'react-router';
import { LuArrowLeft } from 'react-icons/lu';
import { Ask } from '@/components/admin/Ask';
import { Fields } from '@/components/admin/Fields';
import { Preview } from '@/components/admin/Preview';
import { Button } from '@/components/ui';
import { useAdmin } from '@/lib/admin';
import { infoOf, listOf, SINGLES } from '@/lib/admin-lists';

const HOME: Record<string, string> = { events: 'events', albums: 'events?tab=albums', moments: 'events?tab=moments', achievements: 'work', projects: 'work?tab=projects', divisionWork: 'work?tab=divisionWork', leader: 'people', alumni: 'people?tab=alumni', stories: 'people?tab=stories', divisions: 'divisions', timeline: 'pages?tab=timeline', stats: 'pages?tab=stats', life: 'pages?tab=life', pages: 'pages?tab=own' };
/** Opens one thing for editing, with the real website beside it. */
export default function Edit() {
  const { list = '', id = '' } = useParams(), { draft, live, change } = useAdmin(), go = useNavigate(), single = SINGLES[list], L = single ? null : infoOf(list), back = `/admin/${HOME[list.split(':')[0]] ?? 'pages'}`;
  const item = single ? (draft as unknown as Record<string, Record<string, unknown>>)[list] : L && listOf(draft, list).find((x) => x.id === id);
  if (!item) return <div><p>This item is not here any more.</p><Link to={back} className="link">Go back</Link></div>;
  const put = (k: string, v: unknown) => change((d) => {
    const x = (single ? (d as any)[list] : listOf(d, list).find((y) => y.id === id)) as Record<string, unknown> | undefined; if (!x) return;
    // A new page's address follows its title until it is on the website, so links to it never break.
    if (list === 'pages' && k === 'title' && !live.pages.some((p) => p.id === id)) { const s = String(v).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); if (s) x.slug = s; }
    if (v === undefined) delete x[k]; else x[k] = v;
  });
  const isNew = !single && !listOf(live, list).some((x) => x.id === id), page = single ? single.page : L!.page(item);
  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,38rem)_minmax(20rem,1fr)]">
      <div><Link to={back} className="link inline-flex min-h-11 items-center gap-2"><LuArrowLeft aria-hidden />Back</Link><h1 className="mt-3 mb-8 text-[clamp(1.9rem,3.4vw,2.8rem)]">{single ? single.name : `${isNew ? 'New' : 'Change this'} ${L!.one}`}</h1>
        <form onSubmit={(e) => { e.preventDefault(); go(back); }} key={`${list}/${id}`}><Fields fields={single ? single.fields : L!.fields} item={item} put={put} />
          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-line pt-6"><Button type="submit">Done</Button>
            <Dialog.Root><Dialog.Trigger className="link min-h-11 xl:hidden">See it on the website</Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-40 bg-[#050a18]/70" /><Dialog.Content aria-describedby={undefined} className="fixed inset-3 z-50 flex flex-col bg-bg p-4 text-ink"><Dialog.Title className="sr-only">Preview</Dialog.Title><div className="min-h-0 flex-1"><Preview page={page} /></div><Dialog.Close asChild><Button className="mt-4">Close</Button></Dialog.Close></Dialog.Content></Dialog.Portal></Dialog.Root>
            {L && !L.fixed && <Ask title={`Delete this ${L.one}?`} text="It leaves the website the next time you put changes on it. To take it off for a while, hide it instead." yes="Delete" onYes={() => { change((d) => { const l = listOf(d, list), i = l.findIndex((x) => x.id === id); if (i >= 0) l.splice(i, 1); }); go(back); }} trigger={<button type="button" className="link min-h-11 text-bad">Delete</button>} />}</div></form>
      </div>
      <div className="sticky top-27 hidden h-[calc(100svh-8.5rem)] xl:block"><Preview page={page} /></div>
    </div>
  );
}
