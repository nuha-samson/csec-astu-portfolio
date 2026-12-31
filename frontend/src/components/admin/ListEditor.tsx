import { Link, useNavigate } from 'react-router';
import { LuArrowDown, LuArrowUp, LuEye, LuEyeOff, LuPlus } from 'react-icons/lu';
import { Button, Picture } from '@/components/ui';
import { useAdmin } from '@/lib/admin';
import { infoOf, listOf, newId, stateOf, type Item } from '@/lib/admin-lists';

const icon = 'grid size-11 place-items-center border border-line hover:border-ink disabled:opacity-30';
/** One list of things: add, open, reorder, hide. */
export function ListEditor({ list, note }: { list: string; note?: string }) {
  const { draft, live, change } = useAdmin(), go = useNavigate(), L = infoOf(list), items = listOf(draft, list), was = listOf(live, list), a = /^[aeiou]/.test(L.one) ? 'an' : 'a';
  const rows = L.byDate ? [...items].sort((x, y) => String(y.start).localeCompare(String(x.start))) : items;
  const add = () => { const x: Item = { id: newId(), [L.title]: '', ...L.fresh?.() }; change((d) => { const l = listOf(d, list); if (L.byDate || list === 'timeline' || list.startsWith('leader') || list === 'alumni' || list === 'stats' || list === 'life') l.push(x); else l.unshift(x); }); go(`/admin/edit/${list}/${x.id}`); };
  const move = (i: number, by: number) => change((d) => { const l = listOf(d, list); l.splice(i + by, 0, l.splice(i, 1)[0]); });
  const hide = (id: string) => change((d) => { const x = listOf(d, list).find((y) => y.id === id)!; if (x.hidden) delete x.hidden; else x.hidden = true; });
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4"><p className="max-w-md text-muted">{note}</p>{!L.fixed && <Button onClick={add}><span className="inline-flex items-center gap-2"><LuPlus aria-hidden />Add {a} {L.one}</span></Button>}</div>
      {!rows.length && <p className="border-t border-line py-8 text-muted">Nothing here yet.</p>}
      <ul className="border-t border-line">{rows.map((x, i) => { const name = String(x[L.title] || 'No name yet'), st = stateOf(was, x), pic = String(x.logo || x.image || (x.photos as { image: string }[] | undefined)?.[0]?.image || ''); return (
        <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-3">
          <Link to={`/admin/edit/${list}/${x.id}`} className={`group flex min-w-0 flex-1 basis-64 items-center gap-4 ${x.hidden ? 'opacity-50' : ''}`}>{pic ? <Picture name={pic} alt="" className="size-14 shrink-0" /> : <span className="size-14 shrink-0 bg-raise" />}<span className="min-w-0"><span className="block font-medium group-hover:text-accent">{name}</span><span className="block truncate text-[.95rem] text-muted">{L.sub(x)}{x.sample ? ' (sample)' : ''}</span></span></Link>
          {st && <span className={`px-2 py-0.5 text-[.9rem] ${st === 'Hidden' ? 'bg-raise' : 'bg-accent text-bg'}`}>{st}</span>}
          <span className="flex gap-1.5">{!L.byDate && <><button type="button" aria-label={`Move ${name} up`} disabled={!i} onClick={() => move(i, -1)} className={icon}><LuArrowUp /></button><button type="button" aria-label={`Move ${name} down`} disabled={i === rows.length - 1} onClick={() => move(i, 1)} className={icon}><LuArrowDown /></button></>}<button type="button" aria-label={x.hidden ? `Show ${name} on the website` : `Hide ${name} from the website`} title={x.hidden ? 'Show' : 'Hide'} onClick={() => hide(x.id)} className={icon}>{x.hidden ? <LuEyeOff /> : <LuEye />}</button></span>
        </li>); })}</ul>
    </div>
  );
}
