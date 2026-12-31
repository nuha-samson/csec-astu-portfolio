import { useEffect, useRef, useState } from 'react';
import { LuArrowRight, LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { Section } from '@/components/shared/Section';
import { Button, Picture } from '@/components/ui';
import { useContent } from '@/lib/content';

/** A photo story: arrows on the photo, a button beside it and the other photos underneath, so nobody has to guess. */
export function BehindTheScenes() {
  const { moments } = useContent(), [at, setAt] = useState(0), strip = useRef<HTMLUListElement>(null), n = moments.length, start = useRef(0);
  const now = Math.min(at, n - 1), m = moments[now], go = (by: number) => setAt((now + by + n) % n);
  useEffect(() => { const s = strip.current, t = s?.children[now] as HTMLElement | undefined; if (s && t) s.scrollTo({ left: t.offsetLeft - s.clientWidth / 2 + t.clientWidth / 2, behavior: 'smooth' }); }, [now]);
  if (!m) return null;
  const arrow = 'absolute top-1/2 grid size-13 -translate-y-1/2 place-items-center rounded-full bg-white text-[#0a1530] shadow-lg transition hover:scale-108';
  return (
    <Section id="behind" title="Behind the scenes" note={`${n} photos from our sessions and contests.`}>
      <div className="grid items-center gap-x-[clamp(2rem,5vw,5rem)] gap-y-7 nav:grid-cols-[1.5fr_1fr]">
        <div className="relative touch-pan-y" onPointerDown={(e) => { start.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - start.current; if (Math.abs(d) > 45) go(d < 0 ? 1 : -1); }}>
          <Picture key={m.image} name={m.image} alt={m.alt} className="aspect-[3/2] w-full" />
          {n > 1 && <><button type="button" aria-label="Previous photo" onClick={() => go(-1)} className={`${arrow} left-3 sm:left-5`}><LuChevronLeft className="size-6" /></button><button type="button" aria-label="Show the next photo" onClick={() => go(1)} className={`${arrow} right-3 sm:right-5`}><LuChevronRight className="size-6" /></button></>}
        </div>
        <div className="nav:min-h-72"><p role="status" className="text-muted">{now + 1} of {n}</p><h3 className="mt-2 text-[clamp(1.6rem,2.6vw,2.4rem)] font-light">{m.title}</h3><p className="mt-3 max-w-md text-muted">{m.note}</p>{n > 1 && <Button onClick={() => go(1)} className="mt-7"><span className="inline-flex items-center gap-2.5">Next photo<LuArrowRight aria-hidden /></span></Button>}</div>
      </div>
      <ul ref={strip} className="relative mt-6 flex gap-2.5 overflow-x-auto pb-2 [scrollbar-width:thin]">{moments.map((p, i) => <li key={p.id} className="shrink-0"><button type="button" aria-label={`Show ${p.title}`} aria-current={i === now} onClick={() => setAt(i)} className="block border-b-3 border-transparent pb-1.5 opacity-60 transition hover:opacity-100 aria-[current=true]:border-accent aria-[current=true]:opacity-100"><Picture name={p.image} alt="" className="h-16 w-24 sm:h-20 sm:w-30" /></button></li>)}</ul>
    </Section>
  );
}
