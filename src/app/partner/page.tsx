import { useEffect, useState, type FormEvent } from 'react';
import { LuCheck } from 'react-icons/lu';
import { useSearchParams } from 'react-router';
import { PageHead } from '@/components/shared/PageHead';
import { Button } from '@/components/ui';
import { useContent } from '@/lib/content';
import { Refused, sendMessage, wake } from '@/lib/messages';
import { seo } from '@/lib/seo';

export const meta = () => seo('Partner with us', 'Sponsor a contest, offer internships, give a talk or run a bootcamp with CSEC ASTU. Write to us here.');
const START: Record<string, string> = { sponsoring: 'We would like to sponsor the club. ', interns: 'We would like to offer internships to your members. ' };
const box = 'mt-2 block w-full border border-muted/60 bg-bg/70 px-4 py-3.5 hover:border-ink focus:border-accent';

export default function Partner() {
  const { settings } = useContent(), [query] = useSearchParams(), about = query.get('about') ?? '';
  const [d, setD] = useState({ name: '', email: '', message: '', website: '' }), [state, setState] = useState<'ready' | 'sending' | 'sent' | 'failed'>('ready'), [why, setWhy] = useState('');
  useEffect(wake, []);
  useEffect(() => { if (START[about]) setD((o) => (o.message === '' || Object.values(START).includes(o.message) ? { ...o, message: START[about] } : o)); }, [about]);
  const put = (k: keyof typeof d) => (e: { target: { value: string } }) => setD({ ...d, [k]: e.target.value });
  const mail = `mailto:${settings.email}?subject=${encodeURIComponent('Message for CSEC ASTU')}&body=${encodeURIComponent(`${d.message}\n\n${d.name}\n${d.email}`)}`;
  async function send(e: FormEvent) {
    e.preventDefault(); if (state === 'sending') return;
    setState('sending'); setWhy('');
    try { await sendMessage(d); setState('sent'); } catch (x) { setWhy(x instanceof Refused ? x.message : ''); setState('failed'); }
  }
  return (
    <PageHead title="Write to the club" text={settings.partnerIntro} shape="partner">
      {state === 'sent' ? (
        <div role="status" className="max-w-[34rem] border-t border-accent pt-6"><p className="lede flex items-start gap-3"><LuCheck aria-hidden className="mt-1 shrink-0 text-accent" />We got your message. We will reply to {d.email}.</p><button type="button" onClick={() => { setD({ ...d, message: '' }); setState('ready'); }} className="link mt-5">Send another message</button></div>
      ) : (
        <form onSubmit={send} className="grid max-w-[34rem] gap-5">
          <div className="grid gap-5 sm:grid-cols-2"><label>Your name<input required maxLength={120} autoComplete="name" value={d.name} onChange={put('name')} className={box} /></label><label>Your email<input required type="email" maxLength={200} autoComplete="email" value={d.email} onChange={put('email')} className={box} /></label></div>
          <label>Your message<textarea required minLength={5} maxLength={4000} rows={6} value={d.message} onChange={put('message')} className={`${box} resize-y`} /></label>
          <label className="sr-only" aria-hidden="true">Leave this empty<input tabIndex={-1} autoComplete="off" value={d.website} onChange={put('website')} /></label>
          <div><Button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</Button></div>
          <div role="status">{state === 'sending' && <p className="text-muted">This can take up to a minute. Please keep the page open.</p>}{state === 'failed' && <p className="text-bad">{why || 'Your message was not sent, but it is still here.'} <a href={mail} className="link">Open it in your email app</a></p>}</div>
        </form>
      )}
    </PageHead>
  );
}
