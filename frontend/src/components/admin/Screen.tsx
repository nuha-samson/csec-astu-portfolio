import { useSearchParams } from 'react-router';
import type { ReactNode } from 'react';
import { Tabs } from '@/components/ui';
/** An admin screen with a heading and tabs. The open tab is kept in the address, so Back returns to it. */
export function Screen({ title, tabs }: { title: string; tabs: [key: string, label: string, content: ReactNode][] }) {
  const [q, setQ] = useSearchParams(), now = tabs.find(([k]) => k === q.get('tab')) ?? tabs[0];
  return <div className="max-w-4xl"><h1 className="mb-7 text-[clamp(2rem,4vw,3.2rem)]">{title}</h1>{tabs.length > 1 && <div className="overflow-x-auto"><Tabs label={title} value={now[0]} onChange={(k) => setQ({ tab: k }, { replace: true })} tabs={tabs.map(([k, l]) => [k, l] as const)} /></div>}{now[2]}</div>;
}
