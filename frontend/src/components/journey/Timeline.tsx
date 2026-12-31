import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Sample } from '@/components/ui';
import { useContent } from '@/lib/content';

type Stop = { x: number; y: number };
const STEP = 400;
/** A line with one loop, built to fit however many years there are. Lengths are worked out with plain maths. */
function build(n: number) {
  const loop = n > 2 ? 2 * Math.floor((n - 1) / 4) : -1, at: Stop[] = []; let x = 150;
  for (let i = 0; i < n; i++) { at.push({ x, y: i % 2 ? 205 : 325 }); x += STEP + (i === loop ? 260 : 0); }
  let d = `M${at[0].x} ${at[0].y}`, len = 0; const reach = [0];
  const curve = (x0: number, y0: number, c: number[]) => {
    let px = x0, py = y0;
    for (let k = 1; k <= 40; k++) { const u = k / 40, v = 1 - u, q = (a: number, b: number, e: number, f: number) => v ** 3 * a + 3 * v * v * u * b + 3 * v * u * u * e + u ** 3 * f, X = q(x0, c[0], c[2], c[4]), Y = q(y0, c[1], c[3], c[5]); len += Math.hypot(X - px, Y - py); px = X; py = Y; }
    d += `C${c.join(' ')}`;
  };
  for (let i = 1; i < n; i++) {
    const a = at[i - 1], b = at[i];
    if (i - 1 === loop) { curve(a.x, a.y, [a.x + 220, a.y, a.x + 430, 310, a.x + 430, 200]); curve(a.x + 430, 200, [a.x + 430, 105, a.x + 250, 105, a.x + 250, 200]); curve(a.x + 250, 200, [a.x + 250, 300, b.x - 180, b.y, b.x, b.y]); }
    else curve(a.x, a.y, [a.x + 150, a.y, b.x - 150, b.y, b.x, b.y]);
    reach.push(len);
  }
  return { at, d, width: at[n - 1].x + 190, reach: reach.map((r) => (len ? r / len : 0)) };
}
/** On a computer the page holds still while scrolling draws the line. On a phone it is a simple list. */
export function Timeline() {
  const { timeline: items } = useContent(), box = useRef<HTMLElement>(null), view = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null);
  const line = useMemo(() => (items.length ? build(items.length) : null), [items.length]), [far, setFar] = useState(0), [reached, setReached] = useState(0);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] });
  const drawn = useTransform(scrollYProgress, [0, 0.92], [0, 1]), x = useTransform(drawn, (p) => -p * far), head = useTransform(drawn, (p) => `${p * 100}%`);
  useMotionValueEvent(drawn, 'change', (p) => { if (line) setReached(line.reach.filter((r) => p >= r - 0.004).length - 1); });
  useEffect(() => { const fit = () => setFar(Math.max(0, (track.current?.scrollWidth ?? 0) - (view.current?.clientWidth ?? 0))); const ro = new ResizeObserver(fit); if (view.current) ro.observe(view.current); fit(); return () => ro.disconnect(); }, [line]);
  return (
    <section ref={box} id="history" className="section scroll-mt-0 nav:motion-safe:h-[calc(100svh+var(--far)*1.1)]" style={{ '--far': `${Math.max(1200, far)}px` } as React.CSSProperties}>
      {line && <div className="nav:motion-safe:sticky nav:motion-safe:top-24">
        <div className="wrap"><h2>Our history</h2><p className="mt-3 hidden text-muted nav:motion-safe:block">Scroll to move through the years.</p></div>
        <div ref={view} className="mt-4 hidden overflow-hidden pb-16 nav:motion-safe:block">
          <motion.div ref={track} style={{ x, width: `max(100%, ${line.width * 0.82}px)`, aspectRatio: `${line.width}/520` }} className="relative">
            <svg viewBox={`0 0 ${line.width} 520`} aria-hidden="true" className="absolute inset-0 size-full fill-none"><path d={line.d} className="stroke-muted/50 stroke-2" strokeLinecap="round" strokeDasharray="1 11" /><motion.path d={line.d} style={{ pathLength: drawn }} className="stroke-accent stroke-2" /><motion.circle r="8" style={{ offsetPath: `path("${line.d}")`, offsetDistance: head }} className="fill-ink" /></svg>
            <ol>{items.map((t, i) => { const p = line.at[i], low = p.y > 300; return <li key={t.id} style={{ left: `${(p.x / line.width) * 100}%`, top: `${(p.y / 520) * 100}%` }} className={`absolute w-60 -translate-x-1/2 text-center transition-opacity duration-500 ${low ? 'pt-7' : '-translate-y-full pb-7'} ${i <= reached ? '' : 'opacity-0'}`}><strong className="block text-4xl font-light tracking-tighter">{t.year}</strong><h3 className="mt-1 text-lg">{t.title}</h3><p className="text-[.95rem] leading-snug text-muted">{t.text} {t.sample && <Sample />}</p></li>; })}</ol>
          </motion.div>
        </div>
        <div className="wrap mt-8 nav:motion-safe:hidden"><ol className="border-l border-line">{items.map((t) => <li key={t.id} className="relative pb-9 pl-7 last:pb-0"><span aria-hidden="true" className="absolute top-3 -left-1.5 size-3 rounded-full bg-accent" /><strong className="block text-4xl font-light tracking-tighter">{t.year}</strong><h3 className="mt-1 text-lg">{t.title}</h3><p className="text-muted">{t.text} {t.sample && <Sample />}</p></li>)}</ol></div>
      </div>}
    </section>
  );
}
