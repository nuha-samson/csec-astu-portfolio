import { useParams } from 'react-router';
import { DivisionLogo } from '@/components/divisions/DivisionLogo';
import NotFound from '@/components/shared/NotFound';
import { Rise } from '@/components/shared/PageHead';
import { Section } from '@/components/shared/Section';
import { Button, Picture } from '@/components/ui';
import { savedCopy, useContent } from '@/lib/content';
import { seo } from '@/lib/seo';

export const meta = ({ params }: { params: { id?: string } }) => { const d = savedCopy.divisions.find((x) => x.id === params.id); return seo(d?.name ?? 'Divisions', d?.about ?? 'The divisions of CSEC ASTU.'); };
const ROAD = [['ETCPC', "Ethiopia's university contest. ASTU hosted it in 2026."], ['ACPC', 'The contest for Africa and the Arab countries.'], ['ICPC', 'The world contest for university teams.']];

export default function DivisionPage() {
  const { id } = useParams(), c = useContent(), d = c.all.find((x) => x.id === id);
  if (!d) return <NotFound />;
  const work = c.divisionWork.filter((w) => w.division === d.id), mail = `mailto:${c.settings.email}?subject=${encodeURIComponent(`Joining ${d.name}`)}`;
  return (
    <>
      <header key={d.id} className="wrap grid items-center gap-x-[clamp(2rem,6vw,6rem)] gap-y-10 pt-10 nav:grid-cols-[1.1fr_1fr] nav:pt-14">
        <div><DivisionLogo division={d} className="size-18" /><h1 className="rise mt-6"><Rise text={d.name} /></h1><p className="lede mt-5 max-w-[34rem]">{d.line}</p><div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3"><Button href={mail}>Ask about joining</Button><a href="#work" className="link">See the work</a></div></div>
        {d.image && <Picture name={d.image} alt={d.alt} eager className="aspect-[4/3] w-full" />}
      </header>
      <div className="wrap section grid gap-x-[clamp(2.5rem,6vw,6rem)] gap-y-14 nav:grid-cols-[19rem_1fr]">
        <aside className="nav:sticky nav:top-28 nav:self-start"><p>{d.about}</p>
          <dl className="mt-8 grid gap-6">{d.lead && <div><dt className="text-muted">Led by</dt><dd>{d.lead}</dd></div>}{d.join && <div><dt className="text-muted">How to join</dt><dd>{d.join}</dd></div>}{d.topics.length > 0 && <div><dt className="text-muted">What members learn</dt><dd>{d.topics.join(', ')}</dd></div>}</dl>
        </aside>
        <section id="work"><h2>What the {d.kind} has done</h2>
          <ol className="mt-8 border-t border-line">{work.map((w) => <li key={w.id} className={`grid gap-x-8 gap-y-4 border-b border-line py-7 ${w.image ? 'sm:grid-cols-[13rem_1fr]' : ''}`}>{w.image && <Picture name={w.image} alt={w.alt} className="aspect-[3/2] w-full" />}<div><p className="text-muted">{w.date}</p><h3 className="mt-1">{w.title}</h3><p className="mt-2 max-w-xl text-muted">{w.text}</p></div></li>)}</ol>
          {!work.length && <p className="text-muted">The first work will appear here soon.</p>}
        </section>
      </div>
      {d.id === 'competitive-programming' && <Section title="The road to the world contest" note="Teams win their way from one contest to the next."><ol className="grid gap-9 nav:grid-cols-3">{ROAD.map(([n, t]) => <li key={n} className="border-t border-accent pt-6"><h3 className="text-4xl font-light">{n}</h3><p className="mt-2 max-w-72 text-muted">{t}</p></li>)}</ol></Section>}
    </>
  );
}
