import { PageHead } from '@/components/shared/PageHead';
import { StoryList } from '@/components/shared/People';
import { Section } from '@/components/shared/Section';
import { Picture, Sample } from '@/components/ui';
import { VOICES } from '@/data/voices';
import { useContent } from '@/lib/content';
import { seo } from '@/lib/seo';

export const meta = () => seo('Impact stories', 'What CSEC ASTU members have won and built, and what the people around them say.');
export default function Stories() {
  const { stories } = useContent();
  return (
    <>
      <PageHead title="Impact stories" text="What members won and built, then the club in other people's words." />
      <Section title="What they achieved"><StoryList items={stories} /></Section>
      <Section title="In other people's words" note="A photo, and someone who knows what was happening in it.">
        <ul className="grid gap-y-16 nav:gap-y-24">{VOICES.map((v, i) => <li key={v.image} className="grid items-center gap-x-[clamp(2rem,6vw,6rem)] gap-y-6 nav:grid-cols-2"><Picture name={v.image} alt={v.alt} className={`aspect-[3/2] w-full ${i % 2 ? 'nav:order-2' : ''}`} /><figure><blockquote className="lede max-w-[32rem]">“{v.words}”</blockquote><figcaption className="mt-5">{v.who} {v.sample && <Sample />}<span className="block text-muted">{v.role}</span></figcaption></figure></li>)}</ul>
      </Section>
    </>
  );
}
