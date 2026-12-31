import { LuArrowRight } from 'react-icons/lu';
import { PageHead } from '@/components/shared/PageHead';
import { Section } from '@/components/shared/Section';
import { A, Button, Picture, Sample } from '@/components/ui';
import { useContent } from '@/lib/content';
import { place } from '@/lib/words';
import { seo } from '@/lib/seo';

export const meta = () => seo('Our Work', 'Contests CSEC ASTU members have won, and the projects they have built.');
const Stand = ({ text, className = 'aspect-[3/2]' }: { text: string; className?: string }) => <span className={`grid w-full place-items-center bg-raise p-6 text-center text-3xl font-light tracking-tight text-muted ${className}`}>{text}</span>;

export default function Work() {
  const { achievements, projects, settings } = useContent(), top = achievements.find((a) => a.id === settings.topAchievement) ?? achievements[0], rest = achievements.filter((a) => a !== top);
  return (
    <>
      <PageHead title="What our members have won and built" text="Contest results first, then projects you can open and try." shape="work" />
      <Section id="achievements" title="Achievements">
        {top && <article className="grid items-center gap-x-[clamp(2rem,5vw,5rem)] gap-y-7 nav:grid-cols-[1.25fr_1fr]">{top.image ? <Picture name={top.image} alt={top.alt} className="aspect-[3/2] w-full" /> : <Stand text={top.result} />}<div><p className="text-[clamp(2.6rem,5vw,4.6rem)] leading-none font-light tracking-[-.05em] text-accent">{place(top.result)}</p><h3 className="mt-4 text-[clamp(1.5rem,2.3vw,2.1rem)] font-light">{top.title}</h3><p className="mt-3 max-w-lg text-muted">{top.detail}</p>{top.href && <Button href={top.href} className="mt-7">{top.linkText || 'See more'}</Button>}</div></article>}
        <ul className="mt-16 grid gap-x-9 gap-y-12 sm:grid-cols-2 nav:grid-cols-3">{rest.map((a) => <li key={a.id}>{a.image ? <Picture name={a.image} alt={a.alt} className="aspect-[3/2] w-full object-[50%_30%]" /> : <Stand text={a.result} />}<p className="mt-4 text-accent">{place(a.result)}</p><h3 className="mt-1">{a.title} {a.sample && <Sample />}</h3><p className="mt-1.5 leading-normal text-muted">{a.detail}</p>{a.href && <A href={a.href} className="link mt-2 inline-flex items-center gap-2">{a.linkText || 'See more'}<LuArrowRight aria-hidden /></A>}</li>)}</ul>
      </Section>
      <Section id="projects" title="Projects" note="Built by members. Open one and try it.">
        <ul className="border-t border-line">{projects.map((p) => <li key={p.id} className="grid items-center gap-x-[clamp(1.5rem,4vw,4rem)] gap-y-5 border-b border-line py-9 nav:grid-cols-[24rem_1fr]">{p.image ? <Picture name={p.image} alt={p.alt} className="aspect-[16/10] w-full object-top" /> : <Stand text={p.title} className="aspect-[16/10]" />}<div><h3 className="text-[clamp(1.5rem,2.3vw,2.1rem)] font-light">{p.title} {p.sample && <Sample />}</h3><p className="mt-2.5 max-w-xl text-muted">{p.line}</p><p className="mt-2">Built by {p.by}</p>{p.href && <a href={p.href} className="link mt-4 inline-block">{p.linkText || 'Visit the project'}</a>}</div></li>)}</ul>
      </Section>
    </>
  );
}
