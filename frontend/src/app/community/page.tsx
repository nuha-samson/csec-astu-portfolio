import { Albums } from '@/components/shared/Albums';
import { PageHead } from '@/components/shared/PageHead';
import { AlumniList, StoryList } from '@/components/shared/People';
import { Section } from '@/components/shared/Section';
import { Picture } from '@/components/ui';
import { useContent } from '@/lib/content';
import { seo } from '@/lib/seo';

export const meta = () => seo('Community', 'Stories from CSEC ASTU members and alumni, life at the club, and photos.');

export default function Community() {
  const c = useContent();
  return (
    <>
      <PageHead title="Our members and alumni" text="What they did at the club, and where they work now." shape="community" />
      <Section id="stories" title="Impact stories" note="Prizes and projects from current members."><StoryList items={c.stories} /></Section>
      <Section id="alumni" title="Alumni" note="We list people only with their permission."><AlumniList items={c.alumni} /><p className="lede mt-14">Did you study here? <a href={`mailto:${c.settings.email}?subject=CSEC%20ASTU%20alumni`} className="link">Tell us where you work now</a></p></Section>
      <Section id="life" title="Life at the club" note="Building a community of engineers, one project at a time.">
        <div className="grid items-center gap-x-[clamp(2rem,6vw,6rem)] gap-y-10 nav:grid-cols-[1.1fr_1fr]"><Picture name="chain-pizza" alt="Members together on a terrace under string lights in the evening" className="aspect-[3/2] w-full" /><ul className="grid gap-7">{c.life.map((l) => <li key={l.id}><h3 className="text-[1.5rem] font-light">{l.title}</h3><p className="mt-1 max-w-md text-muted">{l.text}</p></li>)}</ul></div>
      </Section>
      <Section id="gallery" title="Gallery" note="Select an album to open it."><Albums /></Section>
    </>
  );
}
