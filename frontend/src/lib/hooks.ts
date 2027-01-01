import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** True once the element has been on screen. */
export function useSeen<T extends Element>(margin = '0px') {
  const ref = useRef<T>(null), [seen, set] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { rootMargin: margin }); if (ref.current) io.observe(ref.current); return () => io.disconnect(); }, [margin]);
  return [ref, seen] as const;
}
/** Slide with a finger or by dragging the mouse. `dx` is how far it has been pulled so far. */
export function useSwipe(go: (by: number) => void) {
  const from = useRef<number | null>(null), moved = useRef(false), [dx, setDx] = useState(0);
  const stop = () => { from.current = null; setDx(0); setTimeout(() => { moved.current = false; }); };
  return {
    dx,
    bind: {
      onPointerDown: (e: PointerEvent<HTMLElement>) => { if (e.button === 0) { from.current = e.clientX; moved.current = false; } },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        if (from.current === null) return; const d = e.clientX - from.current;
        if (!moved.current && Math.abs(d) > 8) { moved.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
        if (moved.current) setDx(d);
      },
      onPointerUp: (e: PointerEvent<HTMLElement>) => { if (from.current === null) return; const d = e.clientX - from.current; stop(); if (Math.abs(d) > 45) go(d < 0 ? 1 : -1); },
      onPointerCancel: stop,
      // letting go after a slide must not also press what is underneath
      onClickCapture: (e: MouseEvent<HTMLElement>) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); } },
    },
  };
}
/** Where slide `i` stands from the one in front: 0 is in front, -1 is just before it, 1 is just after. */
export function offset(i: number, now: number, n: number) { let o = i - now; if (n > 2) { if (o > n / 2) o -= n; if (o < -n / 2) o += n; } return o; }
