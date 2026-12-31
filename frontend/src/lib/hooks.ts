import { useEffect, useRef, useState } from 'react';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** True once the element has been on screen. */
export function useSeen<T extends Element>(margin = '0px') {
  const ref = useRef<T>(null), [seen, set] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { rootMargin: margin }); if (ref.current) io.observe(ref.current); return () => io.disconnect(); }, [margin]);
  return [ref, seen] as const;
}
