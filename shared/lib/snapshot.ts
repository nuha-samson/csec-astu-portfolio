import { Content } from '../types/content';

/**
 * The whole published site as one block of text, cut into spreadsheet cells.
 * The first cell holds the length and a checksum, so a half-written copy is never shown.
 */
const CELL = 40_000;
const sum = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };

export function pack(content: Content): string[] {
  const s = JSON.stringify(content), parts = [`csec1:${s.length}:${sum(s)}`];
  // Each part starts with a mark, so a spreadsheet can never read it as a formula or a number.
  for (let i = 0; i < s.length; i += CELL) parts.push(`#${s.slice(i, i + CELL)}`);
  return parts;
}
export function unpack(cells: string[]): Content { return Content.parse(unpackDraft(cells)); }
/** A draft may be unfinished, so only its completeness is checked. */
export function unpackDraft(cells: string[]): Content {
  const [, length, check] = (cells[0] ?? '').split(':'), s = cells.slice(1).filter(Boolean).map((c) => c.slice(1)).join('');
  if (!check || s.length !== Number(length) || sum(s) !== check) throw new Error('The copy is not complete');
  return JSON.parse(s);
}
/** Read one column of CSV, where every value is in quotes. */
export function csvColumn(csv: string): string[] {
  return [...csv.matchAll(/"((?:[^"]|"")*)"/g)].map((m) => m[1].replaceAll('""', '"'));
}

/** Hidden items must not reach visitors, the public sheet or the saved copy. */
export function stripHidden(c: Content): Content {
  const clean = (v: unknown): unknown => (Array.isArray(v) ? v.filter((x) => !(x && typeof x === 'object' && (x as { hidden?: boolean }).hidden)).map(clean) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) : v);
  return clean(c) as Content;
}
