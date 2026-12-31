import { useId, useState, type ReactNode } from 'react';
import { LuArrowDown, LuArrowUp, LuImagePlus, LuPlus, LuTrash2 } from 'react-icons/lu';
import { Picture } from '@/components/ui';
import { useAdmin } from '@/lib/admin';
import { newId, type Field } from '@/lib/admin-lists';
import { parents } from '@/lib/nav';
import type { Block, Photo } from '@shared/types/content';

export const box = 'mt-1.5 block w-full border border-muted/60 bg-bg px-3.5 py-2.5 hover:border-ink focus:border-accent';
const small = 'inline-flex min-h-11 items-center gap-2 border border-line px-3.5 hover:border-ink disabled:opacity-35';

/** Drop a photo or choose one. Reads as one large button. */
export function PhotoField({ label, value, onChange, hint, contain }: { label: string; value: string; onChange: (v: string) => void; hint?: string; contain?: boolean }) {
  const { upload } = useAdmin(), [note, setNote] = useState(''), [over, setOver] = useState(false);
  const take = async (f?: File) => { if (!f) return; setNote('Adding the photo…'); try { onChange(await upload(f)); setNote('Photo added.'); } catch (e) { setNote((e as Error).message); } };
  return (
    <div><span className="font-medium">{label}</span>
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files[0]); }} className={`mt-1.5 flex min-h-32 cursor-pointer items-center gap-5 border border-dashed p-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent hover:border-ink ${over ? 'border-accent bg-raise' : 'border-muted/70'}`}>
        {value ? <Picture name={value} alt="Current photo" className={`h-28 w-40 ${contain ? '!object-contain' : ''}`} /> : <LuImagePlus aria-hidden className="size-8 text-muted" />}
        <span>{value ? 'Choose another photo' : 'Choose a photo, or drop it here'}{hint && <span className="block text-[.95rem] text-muted">{hint}</span>}</span>
        <input type="file" accept="image/*" aria-label={label} className="sr-only" onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      <div className="flex flex-wrap items-center gap-x-5"><span role="status" className="text-[.95rem] text-muted">{note}</span>{value && <button type="button" onClick={() => { onChange(''); setNote(''); }} className="link min-h-11 text-bad">Remove photo</button>}</div>
    </div>
  );
}
function PhotosField({ label, value, onChange }: { label: string; value: Photo[]; onChange: (v: Photo[]) => void }) {
  const { upload } = useAdmin(), [note, setNote] = useState('');
  const add = async (files: FileList | null) => {
    const list = [...(files ?? [])], done = [...value]; let failed = '';
    for (const [i, f] of list.entries()) { setNote(`Adding photo ${i + 1} of ${list.length}…`); try { done.push({ image: await upload(f), alt: '', caption: '' }); onChange([...done]); } catch (e) { failed = (e as Error).message; } }
    setNote(failed || (list.length ? 'Photos added. Say what is in each one.' : ''));
  };
  const put = (i: number, p: Partial<Photo>) => onChange(value.map((x, k) => (k === i ? { ...x, ...p } : x))), move = (i: number, by: number) => { const v = [...value]; v.splice(i + by, 0, v.splice(i, 1)[0]); onChange(v); };
  return (
    <fieldset><legend className="font-medium">{label}</legend>
      <ul className="mt-2 grid gap-3">{value.map((p, i) => <li key={`${p.image}-${i}`} className="grid grid-cols-[6rem_1fr] items-start gap-4 border-t border-line pt-3"><Picture name={p.image} alt="" className="h-18 w-24" /><div><label className="text-[.95rem]">What is in the photo?<input value={p.alt} onChange={(e) => put(i, { alt: e.target.value })} className={box} /></label><div className="mt-2 flex gap-2"><button type="button" aria-label={`Move photo ${i + 1} earlier`} disabled={!i} onClick={() => move(i, -1)} className={small}><LuArrowUp /></button><button type="button" aria-label={`Move photo ${i + 1} later`} disabled={i === value.length - 1} onClick={() => move(i, 1)} className={small}><LuArrowDown /></button><button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className={`${small} text-bad`}><LuTrash2 aria-hidden />Remove</button></div></div></li>)}</ul>
      <label className={`${small} mt-4 cursor-pointer focus-within:outline-2 focus-within:outline-accent`}><LuImagePlus aria-hidden />Add photos<input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { void add(e.target.files); e.target.value = ''; }} /></label><p role="status" className="mt-2 text-[.95rem] text-muted">{note}</p>
    </fieldset>
  );
}
const KINDS = [['text', 'Text'], ['photo', 'Photo'], ['gallery', 'Several photos'], ['button', 'Button']] as const;
function BlocksField({ label, value, onChange }: { label: string; value: Block[]; onChange: (v: Block[]) => void }) {
  const add = (t: Block['type']) => { const id = newId(); onChange([...value, t === 'text' ? { id, type: t, heading: '', text: '' } : t === 'photo' ? { id, type: t, image: '', alt: '', caption: '' } : t === 'gallery' ? { id, type: t, photos: [] } : { id, type: t, label: '', href: '' }]); };
  const put = (i: number, b: Partial<Block>) => onChange(value.map((x, k) => (k === i ? ({ ...x, ...b } as Block) : x))), move = (i: number, by: number) => { const v = [...value]; v.splice(i + by, 0, v.splice(i, 1)[0]); onChange(v); };
  return (
    <fieldset><legend className="font-medium">{label}</legend>
      <ol className="mt-2 grid gap-7">{value.map((b, i) => <li key={b.id} className="border-t border-ink pt-4"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><strong className="font-medium">{KINDS.find(([k]) => k === b.type)?.[1]}</strong><span className="flex gap-2"><button type="button" aria-label="Move up" disabled={!i} onClick={() => move(i, -1)} className={small}><LuArrowUp /></button><button type="button" aria-label="Move down" disabled={i === value.length - 1} onClick={() => move(i, 1)} className={small}><LuArrowDown /></button><button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className={`${small} text-bad`}><LuTrash2 aria-hidden />Remove</button></span></div>
        <div className="grid gap-4">
          {b.type === 'text' && <><label>Heading (you can leave it empty)<input value={b.heading} onChange={(e) => put(i, { heading: e.target.value })} className={box} /></label><label>Text<textarea rows={6} value={b.text} onChange={(e) => put(i, { text: e.target.value })} className={box} /></label></>}
          {b.type === 'photo' && <><PhotoField label="Photo" value={b.image} onChange={(image) => put(i, { image })} /><label>What is in the photo?<input value={b.alt} onChange={(e) => put(i, { alt: e.target.value })} className={box} /></label><label>Words under the photo (you can leave it empty)<input value={b.caption} onChange={(e) => put(i, { caption: e.target.value })} className={box} /></label></>}
          {b.type === 'gallery' && <PhotosField label="Photos" value={b.photos} onChange={(photos) => put(i, { photos })} />}
          {b.type === 'button' && <><label>Words on the button<input value={b.label} onChange={(e) => put(i, { label: e.target.value })} className={box} /></label><label>Where should it go?<input value={b.href} placeholder="https://" onChange={(e) => put(i, { href: e.target.value.trim() })} className={box} /></label></>}
        </div></li>)}</ol>
      <div className="mt-5 flex flex-wrap gap-2.5">{KINDS.map(([k, t]) => <button key={k} type="button" onClick={() => add(k)} className={small}><LuPlus aria-hidden />{t}</button>)}</div>
    </fieldset>
  );
}
/** Only the boxes most people need are shown; the rest wait under "More options". */
export function Fields({ fields, item, put }: { fields: Field[]; item: Record<string, any>; put: (k: string, v: unknown) => void }) {
  const main = fields.filter((f) => !f.more), more = fields.filter((f) => f.more), row = (f: Field) => <OneField key={f.k} f={f} value={item[f.k]} put={(v) => put(f.k, v)} />;
  return <div className="grid gap-6">{main.map(row)}{more.length > 0 && <details className="border-t border-line pt-3"><summary className="link w-fit py-2">More options</summary><div className="grid gap-6 pt-4">{more.map(row)}</div></details>}</div>;
}
function OneField({ f, value, put }: { f: Field; value: any; put: (v: unknown) => void }) {
  const { draft } = useAdmin(), id = useId(), hint = f.hint && <span id={`${id}h`} className="mt-1 block text-[.95rem] text-muted">{f.hint}</span>;
  const wrap = (input: ReactNode) => <div><label htmlFor={id} className="font-medium">{f.label}{f.need && <span className="font-normal text-muted"> (needed)</span>}</label>{input}{hint}</div>;
  const common = { id, className: box, 'aria-describedby': f.hint ? `${id}h` : undefined };
  if (f.type === 'photo') return <PhotoField label={f.label} value={value ?? ''} onChange={put} hint={f.hint} contain={f.k === 'logo'} />;
  if (f.type === 'photos') return <PhotosField label={f.label} value={value ?? []} onChange={put} />;
  if (f.type === 'blocks') return <BlocksField label={f.label} value={value ?? []} onChange={put} />;
  if (f.type === 'check') return <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={!!value} onChange={(e) => put(e.target.checked || undefined)} className="size-5 accent-accent" />{f.label}</label>;
  if (f.type === 'division' || f.type === 'parent') return wrap(<select {...common} value={value ?? ''} onChange={(e) => put(e.target.value)}>{f.type === 'parent' && <option value="">Choose a page</option>}{(f.type === 'parent' ? parents(draft) : draft.divisions.map((d): [string, string] => [d.id, d.name])).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>);
  if (f.type === 'area' || f.type === 'long') return wrap(<textarea {...common} rows={f.type === 'long' ? 9 : 3} value={value ?? ''} onChange={(e) => put(e.target.value)} />);
  if (f.type === 'lines') return wrap(<Lines common={common} value={value ?? []} put={put} />);
  if (f.type === 'number') return wrap(<input {...common} type="number" value={value ?? ''} onChange={(e) => put(e.target.value === '' ? null : Number(e.target.value))} />);
  if (f.type === 'date') return wrap(<input {...common} type="date" value={value ?? ''} onChange={(e) => { if (e.target.value) put(e.target.value); }} />);
  return wrap(<input {...common} type={f.type === 'link' ? 'url' : 'text'} value={value ?? ''} placeholder={f.type === 'link' ? 'https://' : undefined} onChange={(e) => put(f.type === 'link' ? e.target.value.trim() : f.type === 'slug' ? e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') : e.target.value)} />);
}
function Lines({ common, value, put }: { common: object; value: string[]; put: (v: string[]) => void }) {
  const [text, setText] = useState(value.join('\n'));
  return <textarea {...common} rows={7} value={text} onChange={(e) => { setText(e.target.value); put(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)); }} />;
}
