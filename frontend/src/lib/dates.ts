import { useEffect, useState } from 'react';
import type { ClubEvent } from '@shared/types/content';

const local = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
/** The day the site was built, then today's date once the page is running, so both renders match. */
export function useToday() { const [day, set] = useState(__BUILD_DATE__); useEffect(() => set(local()), []); return day; }
export const part = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
export const longDate = (iso: string) => part(iso, { day: 'numeric', month: 'long', year: 'numeric' });
export const split = (events: ClubEvent[], today: string) => ({
  upcoming: events.filter((e) => e.start >= today).sort((a, b) => a.start.localeCompare(b.start)),
  past: events.filter((e) => e.start < today).sort((a, b) => b.start.localeCompare(a.start)),
});
/** Opens Google Calendar with the event already filled in. */
export function calendarLink(e: ClubEvent) {
  const day = e.start.replaceAll('-', ''), next = new Date(Date.parse(`${e.start}T00:00:00Z`) + 864e5).toISOString().slice(0, 10).replaceAll('-', '');
  const q = new URLSearchParams({ action: 'TEMPLATE', text: `${e.title} (CSEC ASTU)`, dates: `${day}/${next}`, details: [e.text, e.time && `Time: ${e.time}`].filter(Boolean).join('\n'), location: e.place });
  return `https://calendar.google.com/calendar/render?${q}`;
}
