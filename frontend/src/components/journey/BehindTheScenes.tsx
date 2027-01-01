import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Section } from '@/components/shared/Section';
import { Picture } from '@/components/ui';
import { useContent } from '@/lib/content';
import { offset, useSwipe } from '@/lib/hooks';

const WHERE = ['before', 'prev', 'now', 'next', 'after'];
/** One photo stands in front with its story beside it; its neighbours wait, dimmed, at the edges. Slide, drag, press or use the arrow keys. */
export function BehindTheScenes() {
  const { moments } = useContent(), [at, setAt] = useState(0), n = moments.length, now = Math.min(at, n - 1), m = moments[now];
  const go = (by: number) => setAt((now + by + n) % n), { dx, bind } = useSwipe(go);
  if (!m) return null;
  const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  const round = 'grid size-12 place-items-center rounded-full border border-muted/60 hover:border-accent hover:text-accent';
  return (
    <Section id="behind" title="Behind the scenes" note={`${n} photos from our sessions and contests.`}>
      <div role="group" aria-roledescription="carousel" aria-label="Behind the scenes" onKeyDown={key} className="mx-[calc(50%-50vw)] overflow-x-clip px-[calc(50vw-50%)]">
        <div {...bind} data-pulled={dx !== 0 || undefined} style={{ '--dx': `${dx}px` } as CSSProperties} className="spot touch-pan-y cursor-grab select-none active:cursor-grabbing">
          {moments.map((p, i) => { const o = offset(i, now, n), side = Math.abs(o) === 1; return (
            <figure key={p.id} data-at={WHERE[Math.max(-2, Math.min(2, o)) + 2]} aria-hidden={o !== 0} className="spot-card">
              <Picture name={p.image} alt={o === 0 ? p.alt : ''} className="min-h-0 w-full flex-1" />
              {side && <><figcaption className="hidden truncate pt-3 nav:block">{p.title}</figcaption><button type="button" tabIndex={-1} aria-label={`Show ${p.title}`} onClick={() => go(o)} className="absolute inset-0 size-full" /></>}
            </figure>
          ); })}
          <div key={m.id} aria-live="polite" className="spot-text"><p className="text-muted">{now + 1} of {n}</p><h3 className="mt-2 text-[clamp(1.5rem,2vw,2rem)] font-light">{m.title}</h3><p className="mt-3 text-muted">{m.note}</p></div>
        </div>
        {n > 1 && <div className="mt-8 flex items-center justify-center gap-5">
          <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className={round}><LuChevronLeft aria-hidden className="size-6" /></button>
          <div className="flex">{moments.map((p, i) => <button key={p.id} type="button" aria-label={`Show ${p.title}`} aria-current={i === now} onClick={() => setAt(i)} className="group grid h-11 min-w-5 place-items-center"><span className="block h-2 w-2 rounded-full bg-muted/50 transition-all duration-300 group-hover:bg-ink group-aria-[current=true]:w-6 group-aria-[current=true]:bg-accent" /></button>)}</div>
          <button type="button" aria-label="Next photo" onClick={() => go(1)} className={round}><LuChevronRight aria-hidden className="size-6" /></button>
        </div>}
      </div>
    </Section>
  );
}
