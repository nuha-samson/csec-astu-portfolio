import { LuBlocks, LuBrain, LuCodeXml, LuMegaphone, LuPresentation, LuShieldCheck, LuTimer } from 'react-icons/lu';
import { Picture } from '@/components/ui';
import type { Division } from '@shared/types/content';

/** Stand-ins until each division's own logo is added in the admin. */
const stand = { development: LuCodeXml, 'competitive-programming': LuTimer, cybersecurity: LuShieldCheck, 'data-science': LuBrain, 'capacity-building': LuPresentation, 'social-media': LuMegaphone } as Record<string, typeof LuBlocks>;
export function DivisionLogo({ division: d, className = 'size-14' }: { division: Division; className?: string }) {
  if (d.logo) return <Picture name={d.logo} alt="" className={`bg-transparent !object-contain ${className}`} />;
  const Icon = stand[d.id] ?? LuBlocks;
  return <span aria-hidden="true" className={`grid place-items-center rounded-full bg-ground text-night ${className}`}><Icon className="size-[46%]" strokeWidth={1.4} /></span>;
}
