import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import saved from '@/data/content.json';
import { Content } from '@shared/types/content';
import { API, SHEET } from './env';
import { csvColumn, unpack } from '@shared/lib/snapshot';

export const savedCopy = saved as unknown as Content;

const get = async (url: string, wait: number) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(wait), cache: 'no-store' });
  if (!r.ok) throw new Error(String(r.status));
  return r;
};
/** Newest content we can reach: Render first, then Google Sheets, then the copy built into the site. */
export async function newest(): Promise<{ content: Content; from: 'server' | 'sheet' | 'saved' }> {
  if (API !== null) try { return { content: Content.parse(await (await get(`${API}/api/content`, 2500)).json()), from: 'server' }; } catch { /* asleep, down or broken: try the sheet */ }
  if (SHEET) try { return { content: unpack(csvColumn(await (await get(SHEET, 6000)).text())), from: 'sheet' }; } catch { /* the saved copy still works */ }
  return { content: savedCopy, from: 'saved' };
}

declare global { interface Window { __draft?: Content } }
/** Inside the admin's preview frame, the site shows the draft instead. */
const draft = () => { try { return window.parent !== window ? window.parent.__draft : undefined; } catch { return undefined; } };

const Ctx = createContext<Content>(savedCopy);
export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState(savedCopy);
  useEffect(() => {
    if (draft()) {
      const read = () => { const d = draft(); if (d) setContent(structuredClone(d)); };
      const heard = (e: MessageEvent) => { if (e.origin === location.origin && e.data === 'draft') read(); };
      read(); addEventListener('message', heard); return () => removeEventListener('message', heard);
    }
    if (location.pathname.startsWith('/admin')) return;
    let gone = false;
    newest().then((n) => { if (!gone && n.content.version > savedCopy.version) setContent(n.content); });
    return () => { gone = true; };
  }, []);
  return <Ctx value={content}>{children}</Ctx>;
}

const shown = <T extends { hidden?: boolean }>(list: T[]) => list.filter((x) => !x.hidden);
/** The order divisions are shown in everywhere. A new one goes at the end. */
const ORDER = ['competitive-programming', 'development', 'cybersecurity', 'data-science', 'capacity-building', 'social-media', 'blockchain'];
const turn = (id: string) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
/** Site content with hidden items already removed. */
export function useContent() {
  const c = useContext(Ctx);
  return useMemo(() => {
    const divisions = shown(c.divisions).sort((a, b) => turn(a.id) - turn(b.id));
    return {
      ...c, all: divisions, divisions: divisions.filter((d) => d.kind === 'division'), teams: divisions.filter((d) => d.kind === 'team'), divisionWork: shown(c.divisionWork),
      achievements: shown(c.achievements), projects: shown(c.projects), stories: shown(c.stories), alumni: shown(c.alumni), leaders: shown(c.leaders).map((y) => ({ ...y, members: shown(y.members) })).filter((y) => y.members.length),
      timeline: shown(c.timeline), moments: shown(c.moments), life: shown(c.life), albums: shown(c.albums), events: shown(c.events), pages: shown(c.pages), stats: shown(c.stats),
    };
  }, [c]);
}
export type SiteContent = ReturnType<typeof useContent>;
