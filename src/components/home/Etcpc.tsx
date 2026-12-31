import { Button, Picture } from '@/components/ui';
import { useContent } from '@/lib/content';
export function Etcpc() {
  const { etcpc: e } = useContent();
  return (
    <section id="etcpc" className="wrap section grid items-center gap-x-[clamp(2rem,6vw,6rem)] gap-y-9 nav:grid-cols-[1.15fr_1fr]">
      <Picture name={e.image} alt={e.alt} className="aspect-[3/2] w-full" />
      <div><h2>{e.title}</h2><p className="mt-6 max-w-[34rem] text-[1.1rem] text-muted">{e.text}</p><p className="mt-4 text-accent">{e.dateText}</p>{e.href && <Button href={e.href} className="mt-8">{e.linkText || 'See the event'}</Button>}</div>
    </section>
  );
}
