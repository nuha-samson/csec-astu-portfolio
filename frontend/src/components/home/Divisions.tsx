import { useState } from 'react';
import { Link } from 'react-router';
import { DivisionLogo } from '@/components/divisions/DivisionLogo';
import { Section } from '@/components/shared/Section';
import { Button } from '@/components/ui';
import { useContent } from '@/lib/content';

const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
export function Divisions() {
  const { divisions } = useContent(), [pick, setPick] = useState(''), chosen = divisions.find((d) => d.id === pick);
  return (
    <Section id="divisions" title={`${words[divisions.length] ?? divisions.length} divisions`} note="Each one teaches a skill and runs its own projects.">
      <ul className="grid gap-x-10 sm:grid-cols-2 nav:grid-cols-3">
        {divisions.map((d) => (
          <li key={d.id} className={`border-t transition duration-500 ${pick === d.id ? 'border-accent' : 'border-line'} ${pick && pick !== d.id ? 'opacity-45' : ''}`}>
            <Link to={`/divisions/${d.id}`} className="group flex h-full gap-5 py-7"><DivisionLogo division={d} className={`size-14 shrink-0 transition ${pick === d.id ? 'ring-2 ring-accent ring-offset-4 ring-offset-bg' : ''}`} /><span><h3 className="group-hover:text-accent">{d.name}</h3><p className="mt-1.5 text-[1rem] leading-normal text-muted">{d.line}</p></span></Link>
          </li>
        ))}
      </ul>
      <div className="mt-10 border-t border-line pt-9 nav:grid nav:grid-cols-[1fr_1.9fr] nav:gap-12">
        <div><h3 className="text-2xl font-light">Which division fits you?</h3><p className="mt-1.5 text-muted">Choose what sounds most fun.</p></div>
        <div className="mt-6 nav:mt-0">
          <div role="group" aria-label="What sounds most fun" className="flex flex-wrap gap-2.5">{divisions.filter((d) => d.fun).map((d) => <button key={d.id} type="button" aria-pressed={pick === d.id} onClick={() => setPick(pick === d.id ? '' : d.id)} className="min-h-11 border border-line px-4 py-2 text-left hover:border-ink aria-pressed:border-btn aria-pressed:bg-btn aria-pressed:text-btn-ink">{d.fun}</button>)}</div>
          <div aria-live="polite" className="mt-6 min-h-16">{chosen && <div className="flex flex-wrap items-center gap-x-6 gap-y-4"><p className="max-w-md"><strong className="font-medium">{chosen.name} fits you.</strong> {chosen.join || chosen.line}</p><Button href={`/divisions/${chosen.id}`} className="px-5 py-3">See {chosen.name}</Button></div>}</div>
        </div>
      </div>
    </Section>
  );
}
