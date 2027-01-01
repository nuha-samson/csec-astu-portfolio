import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LuCheck } from 'react-icons/lu';
import { useSearchParams } from 'react-router';
import { PageHead } from '@/components/shared/PageHead';
import { Button } from '@/components/ui';
import { useContent } from '@/lib/content';
import { Refused, sendMessage, wake } from '@/lib/messages';
import { seo } from '@/lib/seo';

export const meta = () => seo('Partner with us', 'Sponsor a contest, offer internships, give a talk or run a bootcamp with CSEC ASTU. Write to us here.');
/** Why a company would work with us. Every claim here is on the site elsewhere. */
const WHY = (members?: number): [string, string][] => [
  ['You meet students while they work', `About ${members ?? 140} of us are active in the club. Come to a contest or a bootcamp and you will see who explains things well, who stays calm, and who keeps going when it breaks. A CV rarely shows that.`],
  ['We finish what we start', 'Four of our members built Gebeya AI and won first place at DevFest Addis 2026. Twelve teams were chosen to compete, from about 140 applicants. Our security team came third in Ethio telecom\'s contest the same year.'],
  ['We know how to host', 'In October 2026, university teams from across Ethiopia came to Adama for the 11th ETCPC. If you have an event in mind, we have done the hard parts before.'],
  ['A little goes a long way', 'We are students, and we run all of this between classes. Tell us what you care about, and we will tell you honestly what it would make possible.'],
];
const START: Record<string, string> = { sponsoring: 'We would like to sponsor the club. ', interns: 'We would like to offer internships to your members. ' };
const box = 'mt-2 block w-full border border-muted/60 bg-bg/70 px-4 py-3.5 hover:border-ink focus:border-accent';

export default function Partner() {
  const { settings, stats, all } = useContent(), [query] = useSearchParams(), about = query.get('about') ?? '', division = all.find((d) => d.id === query.get('division'));
  const start = about === 'sponsoring' && division ? `We would like to sponsor the ${division.name}${division.kind === 'division' ? ' division' : ''}. ` : START[about], filled = useRef('');
  const [d, setD] = useState({ name: '', email: '', message: '', website: '' }), [state, setState] = useState<'ready' | 'sending' | 'sent' | 'failed'>('ready'), [why, setWhy] = useState('');
  useEffect(wake, []);
  // Only replaces a first line we wrote, never the visitor's own words.
  useEffect(() => { if (!start) return; const old = filled.current; filled.current = start; setD((o) => (o.message === '' || o.message === old ? { ...o, message: start } : o)); }, [start]);
  const put = (k: keyof typeof d) => (e: { target: { value: string } }) => setD({ ...d, [k]: e.target.value });
  const mail = `mailto:${settings.email}?subject=${encodeURIComponent('Message for CSEC ASTU')}&body=${encodeURIComponent(`${d.message}\n\n${d.name}\n${d.email}`)}`;
  async function send(e: FormEvent) {
    e.preventDefault(); if (state === 'sending') return;
    setState('sending'); setWhy('');
    try { await sendMessage(d); setState('sent'); } catch (x) { setWhy(x instanceof Refused ? x.message : ''); setState('failed'); }
  }
  return (
    <>
      <PageHead title="Write to the club" text={settings.partnerIntro} />
      <div className="wrap mt-14 grid gap-x-[clamp(3rem,7vw,7rem)] gap-y-16 nav:mt-20 nav:grid-cols-[1fr_1.15fr]">
      <div>
      {state === 'sent' ? (
        <div role="status" className="max-w-[34rem] border-t border-accent pt-6"><p className="lede flex items-start gap-3"><LuCheck aria-hidden className="mt-1 shrink-0 text-accent" />We got your message. We will reply to {d.email}.</p><button type="button" onClick={() => { setD({ ...d, message: '' }); setState('ready'); }} className="link mt-5">Send another message</button></div>
      ) : (
        <form onSubmit={send} className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2"><label>Your name<input required maxLength={120} autoComplete="name" value={d.name} onChange={put('name')} className={box} /></label><label>Your email<input required type="email" maxLength={200} autoComplete="email" value={d.email} onChange={put('email')} className={box} /></label></div>
          <label>Your message<textarea required minLength={5} maxLength={4000} rows={6} value={d.message} onChange={put('message')} className={`${box} resize-y`} /></label>
          <label className="sr-only" aria-hidden="true">Leave this empty<input tabIndex={-1} autoComplete="off" value={d.website} onChange={put('website')} /></label>
          <div><Button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</Button></div>
          <div role="status">{state === 'sending' && <p className="text-muted">This can take up to a minute. Please keep the page open.</p>}{state === 'failed' && <p className="text-bad">{why || 'Your message was not sent, but it is still here.'} <a href={mail} className="link">Open it in your email app</a></p>}</div>
        </form>
      )}
      </div>
      <aside aria-labelledby="why" className="nav:order-first nav:border-r nav:border-line nav:pr-[clamp(2rem,4.5vw,4.5rem)]"><h2 id="why" className="text-[clamp(1.7rem,2.5vw,2.4rem)]">Why partner with us?</h2>
        <dl className="mt-8 grid gap-7">{WHY(stats.find((s) => s.id === 'active-members')?.value).map(([t, p]) => <div key={t}><dt className="text-[1.2rem] tracking-tight">{t}</dt><dd className="mt-1.5 max-w-[32rem] text-muted">{p}</dd></div>)}</dl></aside>
      </div>
    </>
  );
}
