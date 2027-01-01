import { Link } from 'react-router';
import { DivisionLogo } from '@/components/divisions/DivisionLogo';
import { Section } from '@/components/shared/Section';
import { useContent } from '@/lib/content';

const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
export function Divisions() {
  const { all, divisions, teams } = useContent();
  return (
    <Section id="divisions" title={`${words[divisions.length] ?? divisions.length} divisions${teams.length === 1 ? ' and one team' : ''}`} note="Each one teaches a skill and runs its own projects.">
      <ul className="grid gap-x-10 sm:grid-cols-2 nav:grid-cols-3">
        {all.map((d) => <li key={d.id} className="border-t border-line"><Link to={`/divisions/${d.id}`} className="group flex h-full gap-5 py-7"><DivisionLogo division={d} className="size-14 shrink-0" /><span><h3 className="group-hover:text-accent">{d.name}</h3><p className="mt-1.5 text-[1rem] leading-normal text-muted">{d.line}</p></span></Link></li>)}
      </ul>
    </Section>
  );
}
