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

/** How every page opens: words on the left, its own object in the sky on the right. */
export function PageHead({ title, text, shape, children }: { title: string; text?: string; shape: string; children?: ReactNode }) {
  return (
    <header className="page-head relative -mt-19 grid items-start pt-19 nav:min-h-[min(37rem,100svh)] nav:items-center">
      <Sky shape={shape} />
      <div className="wrap relative pt-8 pb-[min(18.5rem,70vw)] nav:py-8">
        <div className="nav:w-[min(46vw,46rem)]"><h1 className="rise"><Rise text={title} /></h1>{text && <p className="mt-7 max-w-[30rem] text-[1.1rem] text-muted">{text}</p>}{children && <div className="mt-8">{children}</div>}</div>
      </div>
    </header>
  );
}
