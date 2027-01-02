import { useState, type ReactNode } from 'react';
import { FaLinkedinIn } from 'react-icons/fa6';
import { BehindTheScenes } from '@/components/journey/BehindTheScenes';
import { Timeline } from '@/components/journey/Timeline';
import { PageHead } from '@/components/shared/PageHead';
import { Section } from '@/components/shared/Section';
import { Face, Sample } from '@/components/ui';
import { useContent } from '@/lib/content';
import { seo } from '@/lib/seo';

export const meta = () => seo('Our Journey', 'Who CSEC ASTU is, what the club believes, the students who run it, and its history at Adama Science and Technology University.');

/** Opens their LinkedIn, once we have the link. */
const Person = ({ href, children }: { href?: string; children: ReactNode }) => (href ? <a href={href} target="_blank" rel="noreferrer" className="block w-fit hover:text-accent">{children}<span className="sr-only">, on LinkedIn</span></a> : <>{children}</>);

export default function Journey() {
  const { letter: l, belief, leaders } = useContent(), [year, setYear] = useState(''), team = leaders.find((y) => y.id === year) ?? leaders[0];
  return (
    <>
      <PageHead title="Twelve years of students teaching students" text="How the club began, what we believe and who runs it today." />
      <section id="letter" className="wrap section grid items-center gap-x-[clamp(2rem,7vw,7rem)] gap-y-12 nav:grid-cols-[1.35fr_1fr]">
        <div><h2>{l.title}</h2><p className="lede mt-7 max-w-[40rem]">{l.lead}</p>{l.body.split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i} className="mt-4 max-w-[38rem] text-muted">{p}</p>)}<p className="mt-7"><strong className="font-medium">{l.name}</strong><span className="block text-muted">{l.role} {l.sample && '(draft letter, not approved yet)'}</span></p></div>
        <Face name={l.image} alt={l.name} className="mx-auto w-[min(70vw,19rem)] outline outline-offset-14 outline-accent" />
      </section>
      <Timeline />
      <BehindTheScenes />
      <section id="belief" className="wrap section"><h2 className="text-lg font-normal tracking-normal text-muted">What we believe</h2><p className="mt-4 max-w-[24em] text-[clamp(1.7rem,3.6vw,3.5rem)] leading-[1.18] font-light tracking-[-.04em] text-balance">{belief}</p></section>
      {team && <Section id="team" title="Who runs the club" note="Every lead is a student at ASTU.">
        {leaders.length > 1 && <label className="mb-10 inline-flex items-center gap-3 text-muted">Year<select value={team.id} onChange={(e) => setYear(e.target.value)} className="min-h-11 border border-line bg-bg px-3 text-ink">{leaders.map((y) => <option key={y.id} value={y.id}>{y.year}</option>)}</select></label>}
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 nav:grid-cols-5">{team.members.map((m) => <li key={m.id}><Person href={m.href}><Face name={m.image} className="w-28 sm:w-32" /><h3 className="mt-4 text-lg">{m.name}{m.href && <FaLinkedinIn aria-hidden className="ml-2 inline size-4 align-[-.1em] text-accent" />}</h3></Person><p className="text-[1rem] leading-snug text-muted">{m.role} {m.sample && <Sample />}</p></li>)}</ul>
      </Section>}
    </>
  );
}
