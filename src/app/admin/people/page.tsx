import { useState } from 'react';
import { Link } from 'react-router';
import { Ask } from '@/components/admin/Ask';
import { box } from '@/components/admin/Fields';
import { ListEditor } from '@/components/admin/ListEditor';
import { Screen } from '@/components/admin/Screen';
import { Button } from '@/components/ui';
import { useAdmin } from '@/lib/admin';

const following = (y = '') => { const n = Number(/^\d{4}/.exec(y)?.[0]); return n ? `${n + 1}/${String(n + 2).slice(2)}` : ''; };
function Leaders() {
  const { draft, change } = useAdmin(), [pick, setPick] = useState(''), year = draft.leaders.find((y) => y.id === pick) ?? draft.leaders[0], [adding, setAdding] = useState(false), [name, setName] = useState('');
  const start = () => { const label = name.trim(); if (!label || draft.leaders.some((y) => y.year === label)) return; const id = `y-${Date.now().toString(36)}`; change((d) => { d.leaders.unshift({ id, year: label, members: [] }); }); setPick(id); setAdding(false); };
  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end gap-x-6 gap-y-4">{year && <label className="font-medium">Year<select value={year.id} onChange={(e) => setPick(e.target.value)} className={`${box} min-w-44`}>{draft.leaders.map((y, i) => <option key={y.id} value={y.id}>{y.year}{i === 0 ? ' (now)' : ''}</option>)}</select></label>}{!adding && <button type="button" onClick={() => { setName(following(draft.leaders[0]?.year)); setAdding(true); }} className="min-h-12 border border-line px-4 hover:border-ink">Start a new year</button>}
        {year && draft.leaders.length > 1 && <Ask title={`Delete ${year.year}?`} text="The leaders of that year are removed from the website the next time you put changes on it." yes="Delete the year" onYes={() => { change((d) => { d.leaders = d.leaders.filter((y) => y.id !== year.id); }); setPick(''); }} trigger={<button type="button" className="link min-h-12 text-bad">Delete this year</button>} />}</div>
      {adding && <form onSubmit={(e) => { e.preventDefault(); start(); }} className="mb-9 border-l-2 border-accent pl-5"><label className="block max-w-xs font-medium">Name of the new year<input autoFocus value={name} onChange={(e) => setName(e.target.value)} className={box} /></label><p className="mt-2 max-w-md text-muted">The leaders you have now are kept as history. The website shows them until you add the first new leader.</p><div className="mt-4 flex items-center gap-4"><Button type="submit">Start {name || 'the year'}</Button><button type="button" onClick={() => setAdding(false)} className="link min-h-11">Cancel</button></div></form>}
      {year && <ListEditor key={year.id} list={`leader:${year.id}`} />}
      <p className="mt-7 text-muted">New president? <Link to="/admin/edit/letter/text" className="link text-ink">Change the letter, name and photo</Link></p>
    </div>
  );
}
export default function PeopleAdmin() {
  return <Screen title="People" tabs={[['leaders', 'Leaders', <Leaders />], ['alumni', 'Alumni', <ListEditor list="alumni" note="The first two also show on the home page." />], ['stories', 'Impact stories', <ListEditor list="stories" />]]} />;
}
