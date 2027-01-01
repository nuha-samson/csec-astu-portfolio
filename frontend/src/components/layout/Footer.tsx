import { useState } from 'react';
import { FaGithub, FaLinkedinIn, FaTelegram } from 'react-icons/fa6';
import { LuMail, LuMapPin } from 'react-icons/lu';
import { Button } from '@/components/ui';
import { useContent } from '@/lib/content';
import { Link } from 'react-router';
import { Logo } from './Logo';

function Satellite() {
  const [hop, setHop] = useState(false);
  return (
    <button type="button" aria-label="Make the satellite jump" onClick={() => setHop(true)} onAnimationEnd={() => setHop(false)} className={`satellite absolute -top-14 right-5 w-22 py-1 nav:-top-20 nav:right-[14vw] nav:w-28 ${hop ? 'hop' : ''}`}>
      <svg viewBox="0 0 112 56" aria-hidden="true" className="-rotate-14 fill-none stroke-accent stroke-[1.5]"><path d="M2 14h32v28H2zM18 14v28M2 28h32M78 14h32v28H78zM94 14v28M78 28h32M34 28h6M72 28h6M56 12V4" /><circle cx="56" cy="28" r="16" className="fill-bg" /><circle cx="56" cy="28" r="6" className="fill-ink stroke-none" /></svg>
    </button>
  );
}
/** The last part of every page: asks for sponsors first. */
export function SponsorBand() {
  return (
    <section className="relative mt-24 overflow-hidden text-center nav:mt-36">
      <div className="wrap pt-4 pb-20 nav:pb-28"><h2 className="text-[clamp(2.2rem,4.6vw,4.5rem)]">Sponsor the club</h2><p className="mx-auto mt-5 max-w-[33rem] text-[1.1rem] text-muted">Support our contests, bootcamps and events, and meet the students who take part in them.</p></div>
      <div className="horizon relative px-5 pt-14 pb-12 nav:pt-20 nav:pb-16"><Satellite />
        <Button href="/partner?about=sponsoring" className="[--btn-glow:#7fa6ff] [--btn-ink:#060a13] [--btn:#eaf0fa]">Sponsor the club</Button>
        <Link to="/partner?about=interns" className="link relative mx-auto mt-5 table text-night hover:text-night-accent">Ask about interns</Link>
      </div>
    </section>
  );
}
export function Footer({ joined }: { joined: boolean }) {
  const { settings: s } = useContent();
  const icons = [[s.telegram, 'Telegram', FaTelegram], [s.linkedin, 'LinkedIn', FaLinkedinIn], [s.github, 'GitHub', FaGithub], [`mailto:${s.email}`, 'Email', LuMail]] as const;
  return (
    <footer className={`relative bg-ground text-night ${joined ? '-mt-px' : 'mt-24'}`}>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-5 py-7">
        <Logo className="w-14" />
        <a href={s.mapUrl} target="_blank" rel="noopener" className="flex items-start gap-2.5 text-night-muted hover:text-night-accent"><LuMapPin aria-hidden className="mt-1 size-5 shrink-0" /><span>{s.location}</span></a>
        <ul className="-mx-2.5 flex">{icons.filter(([h]) => h).map(([h, l, Icon]) => <li key={l}><a href={h} target="_blank" rel="noopener" aria-label={l} title={l} className="grid size-12 place-items-center hover:text-night-accent focus-visible:outline-night-accent"><Icon aria-hidden className="size-5.5" /></a></li>)}</ul>
      </div>
    </footer>
  );
}
