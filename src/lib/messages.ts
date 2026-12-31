import { API, MESSAGE_BACKUP } from './env';

export type MessageDraft = { name: string; email: string; message: string; website: string };
export class Refused extends Error {}
/** A sleeping server needs about a minute, so it is woken as soon as someone opens the form. */
export const wake = () => { if (API !== null) fetch(`${API}/api/status`).catch(() => {}); };

/** Sends to the server; if it does not answer, to the Google script. Throws when both fail. */
export async function sendMessage(d: MessageDraft): Promise<void> {
  // The same id goes to both places, so a message that reached both is kept only once.
  const body = JSON.stringify({ ...d, id: crypto.randomUUID() });
  if (API !== null) try {
    const r = await fetch(`${API}/api/messages`, { method: 'POST', headers: { 'content-type': 'application/json' }, body, signal: AbortSignal.timeout(MESSAGE_BACKUP ? 12_000 : 70_000) });
    if (r.ok) return;
    if (r.status === 400 || r.status === 429) throw new Refused((await r.json().catch(() => ({}))).error ?? 'The message was not accepted.');
  } catch (e) { if (e instanceof Refused) throw e; }
  if (MESSAGE_BACKUP) { const r = await fetch(MESSAGE_BACKUP, { method: 'POST', headers: { 'content-type': 'text/plain' }, body, signal: AbortSignal.timeout(30_000) }); if ((await r.json()).ok) return; }
  throw new Error('No answer');
}
