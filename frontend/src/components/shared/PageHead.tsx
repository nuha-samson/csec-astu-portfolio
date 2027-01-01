import { Fragment, useEffect, useRef, type ReactNode } from 'react';

export const Rise = ({ text }: { text: string }) => <>{text.split(' ').map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span><span style={{ '--i': i } as React.CSSProperties}>{w}</span></span></Fragment>)}</>;

export function Sky({ shape, members, active, names = [], title }: { shape: string; members?: number; active?: number; names?: string[]; title?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null), list = names.join('|');
  useEffect(() => {
    let stop = () => {}, gone = false;
    import('@/lib/sculpture').then((m) => { if (!gone && canvas.current) stop = m.sculpture(canvas.current, shape, { members, active, mates: [...(box.current?.querySelectorAll<HTMLElement>('.mate') ?? [])] }); });
    return () => { gone = true; stop(); };
  }, [shape, members, active, list]);
  return <div ref={box} className="sky" title={title}><canvas ref={canvas} aria-hidden="true" /><div aria-hidden="true" className="pointer-events-none">{names.map((n) => <span key={n} className="mate">{n}</span>)}</div></div>;
}

/** How every page opens: the title, and a line about the page beside it. Only the home page has the drawing. */
export function PageHead({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <header className="wrap grid items-end gap-x-12 gap-y-6 pt-12 nav:grid-cols-[1.7fr_1fr] nav:pt-20">
      <h1 className="rise max-w-[15em]"><Rise text={title} /></h1>{text && <p className="max-w-[30rem] text-[1.1rem] text-muted nav:justify-self-end nav:pb-2">{text}</p>}
      {children && <div>{children}</div>}
    </header>
  );
}
