import { Section } from '@/components/shared/Section';
import { Picture } from '@/components/ui';
import { useContent } from '@/lib/content';

/** What members do together, beside one photo. On the home page, and on a page of its own where `bare` leaves the heading out. */
export function Life({ image, alt, bare }: { image: string; alt: string; bare?: boolean }) {
  const { life } = useContent();
  return (
    <Section id="life" title={bare ? undefined : 'Life at the club'} note="Building a community of engineers, one project at a time.">
      <div className="grid items-center gap-x-[clamp(2rem,6vw,6rem)] gap-y-10 nav:grid-cols-[1.1fr_1fr]"><Picture name={image} alt={alt} className="aspect-[3/2] w-full object-[50%_70%]" /><ul className="grid gap-7">{life.map((l) => <li key={l.id}><h3 className="text-[1.5rem] font-light">{l.title}</h3><p className="mt-1 max-w-md text-muted">{l.text}</p></li>)}</ul></div>
    </Section>
  );
}
