/** Light unless someone picks dark. The new theme opens as a circle from the button. */
export function flipTheme(from?: HTMLElement) {
  const root = document.documentElement;
  const apply = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('look', root.dataset.theme); } catch { /* private window */ } dispatchEvent(new Event('themechange')); };
  if (!from || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
  const b = from.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('switching');
  const t = document.startViewTransition(apply);
  t.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 550, easing: 'cubic-bezier(.3,.7,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  t.finished.finally(() => root.classList.remove('switching'));
}
export const ThemeButton = () => (
  <button type="button" aria-label="Switch between light and dark mode" onClick={(e) => flipTheme(e.currentTarget)} className="grid size-11 place-items-center hover:text-accent">
    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5.5"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" /></svg>
  </button>
);
