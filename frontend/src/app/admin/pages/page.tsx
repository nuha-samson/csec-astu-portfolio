import { Link } from 'react-router';
import { LuArrowRight } from 'react-icons/lu';
import { box } from '@/components/admin/Fields';
import { ListEditor } from '@/components/admin/ListEditor';
import { Screen } from '@/components/admin/Screen';
import { useAdmin } from '@/lib/admin';
import { SINGLES } from '@/lib/admin-lists';
export default function PagesAdmin() {
  const { draft, change } = useAdmin();
  return <Screen title="Pages" tabs={[
    ['texts', 'Words on the site', <><ul className="border-t border-line">{Object.entries(SINGLES).map(([k, s]) => <li key={k} className="border-b border-line"><Link to={`/admin/edit/${k}/text`} className="flex items-center justify-between gap-4 py-4 hover:text-accent"><span><span className="block font-medium">{s.name}</span><span className="text-muted">{s.about}</span></span><LuArrowRight aria-hidden /></Link></li>)}</ul><label className="mt-8 block font-medium">What we believe<textarea rows={3} value={draft.belief} onChange={(e) => change((d) => { d.belief = e.target.value; })} className={box} /></label></>],
    ['own', 'Your own pages', <ListEditor list="pages" note="Make a new page. Each one belongs to a page that is already on the site." />],
    ['timeline', 'Our history', <ListEditor list="timeline" note="From the oldest year to the newest." />], ['stats', 'Numbers', <ListEditor list="stats" />], ['life', 'Life at the club', <ListEditor list="life" />],
  ]} />;
}
