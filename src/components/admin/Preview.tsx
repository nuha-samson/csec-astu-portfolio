import { useEffect, useRef, useState } from 'react';
/** The real website in a frame, showing the draft. */
export function Preview({ page }: { page: string }) {
  const [size, setSize] = useState<'phone' | 'computer'>('phone'), box = useRef<HTMLDivElement>(null), [room, setRoom] = useState({ w: 390, h: 700 });
  useEffect(() => { const ro = new ResizeObserver(([e]) => setRoom({ w: e.contentRect.width, h: e.contentRect.height })); if (box.current) ro.observe(box.current); return () => ro.disconnect(); }, []);
  const w = size === 'phone' ? 390 : 1280, k = Math.min(1, (room.w || w) / w);
  return (
    <section aria-label="Preview" className="flex h-full min-h-0 flex-col"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-normal tracking-normal">Preview</h2><div role="group" aria-label="Preview size" className="flex">{(['phone', 'computer'] as const).map((s) => <button key={s} type="button" aria-pressed={s === size} onClick={() => setSize(s)} className="min-h-10 border border-line px-3.5 capitalize aria-pressed:bg-btn aria-pressed:text-btn-ink">{s}</button>)}</div></div>
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden"><iframe title="The website with your changes" key={page.split('#')[0]} src={page} style={{ width: w, height: room.h / k, transform: `translateX(-50%) scale(${k})` }} className="absolute top-0 left-1/2 origin-top border border-line bg-bg" /></div></section>
  );
}
