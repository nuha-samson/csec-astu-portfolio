import { Button } from '@/components/ui';
import { Rise } from './PageHead';

/** The zero of 404 is a planet, with a satellite that lost its way. */
const Planet = () => (
  <svg viewBox="0 0 120 120" className="h-[1.02em] w-[1.02em] shrink-0 overflow-visible">
    <circle cx="60" cy="60" r="43" style={{ fill: 'var(--planet)', stroke: 'var(--rim)', filter: 'drop-shadow(0 0 9px rgb(var(--glow) / .55))' }} strokeWidth="1.2" />
    <g style={{ fill: 'var(--star)' }}>{[[44, 40, 1.5], [67, 33, 1.1], [80, 51, 1.6], [55, 57, 1.2], [37, 65, 1.5], [71, 72, 1.3], [52, 82, 1.6], [83, 76, 1]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
    <circle cx="60" cy="60" r="57" fill="none" strokeWidth=".7" strokeDasharray="2 4" style={{ stroke: 'var(--muted)' }} />
    <g className="origin-center animate-spin [animation-duration:16s]"><rect x="56" y="-1" width="8" height="8" rx="1.5" style={{ fill: 'var(--accent)' }} /><path d="M46 1h8v4h-8zM66 1h8v4h-8z" style={{ fill: 'var(--rim)' }} /></g>
  </svg>
);
export default function NotFound() {
  return (
    <section className="wrap grid min-h-[calc(100svh-4.75rem)] content-center justify-items-center py-16 text-center">
      <p aria-hidden="true" className="flex items-center justify-center gap-[.06em] text-[clamp(7rem,27vw,19rem)] leading-none font-extralight tracking-tighter">4<Planet />4</p>
      <h1 className="rise mt-8 text-[clamp(2rem,4.6vw,3.8rem)]"><Rise text="Page not found" /></h1>
      <p className="mt-5 max-w-[32rem] text-[1.1rem] text-muted">The link may be old or mistyped. Go back to the home page, or see what is happening at the club.</p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4"><Button href="/">Go to the home page</Button><a href="/events" className="link py-3">See our events</a></div>
    </section>
  );
}
