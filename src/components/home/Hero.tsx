import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { LuArrowRight, LuTrophy } from 'react-icons/lu';
import { Rise, Sky } from '@/components/shared/PageHead';
import { Button } from '@/components/ui';
import { useContent } from '@/lib/content';
import { calm, useSeen } from '@/lib/hooks';
import { place } from '@/lib/words';

function Count({ value, suffix, go }: { value: number; suffix: string; go: boolean }) {
  const [n, setN] = useState(value), [running, setRunning] = useState(false);
  useEffect(() => {
    if (!go || calm()) return;
    let raf = 0; const start = performance.now() + 250; setN(0); setRunning(true);
    const step = (t: number) => { const p = Math.max(0, Math.min(1, (t - start) / 1700)); setN(Math.round((1 - (1 - p) ** 3.2) * value)); if (p < 1) raf = requestAnimationFrame(step); else setRunning(false); };
    raf = requestAnimationFrame(step); return () => { cancelAnimationFrame(raf); setN(value); setRunning(false); };
  }, [go, value]);
  return <>{n}<span className={`inline-block transition duration-500 ${running ? '-translate-x-1 opacity-0' : ''}`}>{suffix}</span></>;
}
function Numbers() {
  const { stats } = useContent(), [ref, seen] = useSeen<HTMLDListElement>();
  return <dl ref={ref} className="wrap grid grid-cols-2 gap-x-6 gap-y-8 pt-4 nav:grid-cols-4">{stats.map((s) => <div key={s.id} className="flex flex-col-reverse justify-end gap-2.5"><dt className="max-w-52 leading-normal text-muted">{s.label}</dt><dd className="text-[clamp(2.4rem,4.6vw,4.5rem)] leading-none font-light tracking-[-.055em]"><Count value={s.value} suffix={s.suffix} go={seen} /></dd></div>)}</dl>;
}
export function Hero() {
  const { hero, stats, achievements, settings } = useContent();
  const number = (id: string) => stats.find((s) => s.id === id)?.value, members = number('members-over-the-years'), top = achievements.find((a) => a.id === settings.topAchievement);
  return (
    <>
      <header className="relative -mt-19 grid items-start pt-19 nav:min-h-[min(50rem,calc(100svh-13.5rem))] nav:items-center">
        <Sky shape="home" members={members} active={number('active-members')} names={['Development', 'Cybersecurity']} title={members ? `${members} dots, one for each member since the club began` : undefined} />
        <div className="wrap relative pt-8 pb-[min(28.5rem,100vw)] nav:py-4"><div className="nav:w-[min(46vw,48rem)]">
          {top && <Link to="/work#achievements" className="arrive group mb-6 inline-flex items-center gap-2.5 text-[.98rem] hover:text-accent"><LuTrophy aria-hidden className="size-5 shrink-0 text-accent" /><span>{place(top.result)}, {top.title}</span><LuArrowRight aria-hidden className="transition-transform group-hover:translate-x-1" /></Link>}
          <h1 className="rise"><Rise text={hero.title} /></h1>
          <p className="arrive mt-6 max-w-[30rem] text-[1.08rem] text-muted nav:max-w-[min(30rem,36vw)]">{hero.text}</p>
          <div className="arrive mt-8 flex flex-wrap items-center gap-x-7 gap-y-4"><Button href="/partner">Partner with us</Button><Link to="/work" className="link">See our work</Link></div>
        </div></div>
      </header>
      <Numbers />
    </>
  );
}
