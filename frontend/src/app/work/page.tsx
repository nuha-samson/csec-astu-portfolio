import { AchievementSlider } from '@/components/home/AchievementSlider';
import { PageHead } from '@/components/shared/PageHead';
import { Section } from '@/components/shared/Section';
import { Picture, Sample } from '@/components/ui';
import { useContent } from '@/lib/content';
import { seo } from '@/lib/seo';

export const meta = () => seo('Our Work', 'Contests CSEC ASTU members have won, and the projects they have built.');
const Stand = ({ text, className }: { text: string; className: string }) => <span className={`grid w-full place-items-center bg-raise p-6 text-center text-3xl font-light tracking-tight text-muted ${className}`}>{text}</span>;

export default function Work() {
  const { achievements, projects, settings } = useContent(), top = achievements.find((a) => a.id === settings.topAchievement) ?? achievements[0], rest = achievements.filter((a) => a !== top);
  return (
    <>
      <PageHead title="What our members have won and built" text="Contest results first, then projects you can open and try." />
      <Section id="achievements" title="Achievements">
        <AchievementSlider items={top ? [top, ...rest] : []} details />
      </Section>
      <Section id="projects" title="Projects" note="Built by members. Open one and try it.">
        <ul className="border-t border-line">{projects.map((p) => <li key={p.id} className="grid items-center gap-x-[clamp(1.5rem,4vw,4rem)] gap-y-5 border-b border-line py-9 nav:grid-cols-[24rem_1fr]">{p.image ? <Picture name={p.image} alt={p.alt} className="aspect-[16/10] w-full object-top" /> : <Stand text={p.title} className="aspect-[16/10]" />}<div><h3 className="text-[clamp(1.5rem,2.3vw,2.1rem)] font-light">{p.title} {p.sample && <Sample />}</h3><p className="mt-2.5 max-w-xl text-muted">{p.line}</p><p className="mt-2">Built by {p.by}</p>{p.href && <a href={p.href} className="link mt-4 inline-block">{p.linkText || 'Visit the project'}</a>}</div></li>)}</ul>
      </Section>
    </>
  );
}
