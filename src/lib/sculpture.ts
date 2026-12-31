/**
 * Dot sculptures: 500 points in 3D, turned slowly and by the mouse, drawn on a plain canvas.
 * Each page opens with one of its own.
 */
type V = [number, number, number];
type Shape = { at: V[]; tilt: number; turn?: number; spin?: number; lit?: (i: number) => boolean; dim?: boolean; scale?: number; wave?: boolean; planet?: boolean };
const TAU = Math.PI * 2, still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function globe(n: number, r = 1, c: V = [0, 0, 0]): V[] {
  return Array.from({ length: n }, (_, i) => { const y = n < 2 ? 0 : 1 - (i / (n - 1)) * 2, s = Math.sqrt(1 - y * y), a = i * 2.39996; return [c[0] + Math.cos(a) * s * r, c[1] + y * r, c[2] + Math.sin(a) * s * r]; });
}
const ring = (n: number, r: number, c: V, flat: boolean): V[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU * 25, b = (i / n) * TAU, q = r + Math.cos(a) * 0.13, u = Math.cos(b) * q, v = Math.sin(b) * q, w = Math.sin(a) * 0.13; return flat ? [c[0] + u, c[1] + w, c[2] + v] : [c[0] + u, c[1] + v, c[2] + w]; });

const PAGE: Record<string, (n: number) => Shape> = {
  // one dot for every member so far
  home: (n) => ({ at: globe(n), tilt: 0.38, spin: 0.055, planet: true }),
  // a year for every turn
  journey: (n) => ({ tilt: 0.15, turn: 0.5, spin: 0.25, at: Array.from({ length: n }, (_, i) => { const p = i / n, a = p * TAU * 12; return [Math.cos(a) * 0.62, 1.15 - p * 2.3, Math.sin(a) * 0.62]; }) }),
  // six divisions, one club
  divisions: (n) => { const m = Math.floor(n / 6); return { tilt: 0.5, spin: 0.16, at: Array.from({ length: 6 }, (_, k) => globe(k === 5 ? n - m * 5 : m, 0.33, [Math.cos((k / 6) * TAU) * 0.88, 0, Math.sin((k / 6) * TAU) * 0.88])).flat(), lit: (i) => Math.floor(i / m) === 0 }; },
  // a podium
  work: (n) => { const out: V[] = [], W = 6, bars = [[-1, 9], [0, 14], [1, 6]], all = bars.reduce((s, b) => s + b[1], 0) * W * 4; for (const [x, h] of bars) for (let y = 0; y < h; y++) for (let s = 0; s < 4; s++) for (let j = 0; j < W; j++) { const u = (j / W - 0.5) * 0.62; const [px, pz] = s === 0 ? [u, -0.31] : s === 1 ? [0.31, u] : s === 2 ? [-u, 0.31] : [-0.31, -u]; out.push([x * 0.68 + px, 0.85 - y * 0.125, pz]); } const mid = 9 * W * 4, end = mid + 14 * W * 4; return { tilt: 0.38, turn: 0.6, spin: 0.14, at: out.slice(0, Math.max(n, all)), lit: (i) => i >= mid && i < end }; },
  // the club, and the people still in its orbit
  community: (n) => { const c = Math.round(n * 0.55); return { tilt: 0.42, spin: 0.18, at: [...globe(c, 0.6), ...Array.from({ length: n - c }, (_, i): V => { const b = i % 3, a = (i / (n - c)) * TAU * 3, r = 1.05 + b * 0.07; return [Math.cos(a) * r, Math.sin(a) * r * (b - 1) * 0.55, Math.sin(a) * r]; })], lit: (i) => i >= c }; },
  // a month of days
  events: (n) => { const per = Math.floor(n / 35), days = [9, 17, 26]; return { tilt: 0.95, turn: -0.5, spin: 0, wave: true, at: Array.from({ length: per * 35 }, (_, i) => { const d = Math.floor(i / per), a = (i % per) * 2.39996, r = Math.sqrt((i % per) / per) * 0.12; return [((d % 7) - 3) * 0.36 + Math.cos(a) * r, days.includes(d) ? -0.32 : 0, (Math.floor(d / 7) - 2) * 0.36 + Math.sin(a) * r]; }), lit: (i) => days.includes(Math.floor(i / per)) }; },
  // two rings, linked
  partner: (n) => { const h = Math.floor(n / 2); return { tilt: 0.45, spin: 0.22, at: [...ring(h, 0.62, [-0.34, 0, 0], false), ...ring(n - h, 0.62, [0.34, 0, 0], true)], lit: (i) => i >= h }; },
};

function mount(canvas: HTMLCanvasElement, shapes: Shape[], opt: { active?: number; scene?: () => number; frame?: (cx: number, cy: number, size: number, t: number) => void; place: (w: number, h: number) => [number, number, number] }) {
  const ctx = canvas.getContext('2d'); if (!ctx) return () => {};
  const N = Math.max(...shapes.map((s) => s.at.length));
  const dots = Array.from({ length: N }, () => { const a = Math.random() * TAU, r = 1.6 + Math.random(); return { x: Math.cos(a) * r, y: (Math.random() - 0.5) * 2.4, z: Math.sin(a) * r, a: 0, lit: 0, lag: 0.035 + Math.random() * 0.06 }; });
  // The planet starts empty and fills with members, in time with the numbers below it
  const FILL = 1700, rank = dots.map((_, i) => i), born = new Float64Array(N); let shown = shapes[0].planet && !still ? 0 : N, dawn = shown ? 1 : 0, began = 0;
  if (shapes[0].planet) { for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rank[i], rank[j]] = [rank[j], rank[i]]; } dots.forEach((d, i) => { [d.x, d.y, d.z] = shapes[0].at[i]; d.a = 1; }); }
  const fill = (t: number) => { began ||= t + 250; const p = Math.max(0, Math.min(1, (t - began) / FILL)); dawn = 1 - (1 - p) ** 3.2; const n = Math.round(dawn * N); rank.forEach((k, i) => { if (k >= shown && k < n) born[i] = t; }); shown = n; };
  let w = 0, h = 0, cx = 0, cy = 0, size = 1, ink = '#000', accent = '#00f', star = '#fff', planet = '#000', rim = '#fff', glow = '0 0 0', raf = 0, seen = true, last = 0, angle = 0, tilt = shapes[0].tilt, turn = shapes[0].turn ?? 0, mx = 0, my = 0, ex = 0, ey = 0;
  const paint = () => { const s = getComputedStyle(canvas); ink = s.getPropertyValue('--ink').trim(); accent = s.getPropertyValue('--accent').trim(); star = s.getPropertyValue('--star').trim(); planet = s.getPropertyValue('--planet').trim(); rim = s.getPropertyValue('--rim').trim(); glow = s.getPropertyValue('--glow').trim(); if (still) draw(0); };
  const fit = () => { const b = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); w = b.width; h = b.height; if (!w) return; canvas.width = w * k; canvas.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0); [cx, cy, size] = opt.place(w, h); if (still) draw(0); };
  // The planet: a lit edge, and thin lines between neighbouring members
  const EDGE = 1 / 3.4, at = new Float32Array(N * 3);
  const body = () => {
    const r = size * 1.0463, g = ctx.createRadialGradient(cx, cy, r * 0.94, cx, cy, r * 1.2);
    g.addColorStop(0, `rgb(${glow} / ${0.34 * dawn})`); g.addColorStop(1, `rgb(${glow} / 0)`); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 1.2, 0, TAU); ctx.fill();
    ctx.fillStyle = planet; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 4.3 - 1.3 * dawn, 4.3 + 1.3 * dawn); ctx.stroke();
  };
  const web = () => {
    ctx.strokeStyle = rim; ctx.lineWidth = 0.7;
    // four strengths, so the lines fade towards the edge without a separate stroke for each
    for (let b = 0; b < 4; b++) {
      ctx.globalAlpha = 0.09 + b * 0.09; ctx.beginPath();
      for (let i = 0; i < N; i++) { const z = at[i * 3 + 2]; if (z < EDGE || Math.min(3, Math.floor(((z - EDGE) / (1 - EDGE)) * 4)) !== b) continue;
        for (let k = 13; k < 22; k += 8) { const j = (i + k) * 3; if (i + k >= N || at[j + 2] < EDGE) continue; ctx.moveTo(at[i * 3], at[i * 3 + 1]); ctx.lineTo(at[j], at[j + 1]); } }
      ctx.stroke();
    }
  };
  const draw = (t: number) => {
    const s = shapes[Math.min(shapes.length - 1, opt.scene?.() ?? 0)], dt = Math.min(0.05, (t - last) / 1000); last = t;
    angle += (s.spin ?? 0.12) * dt; const near = still ? 1 : 0.05;
    tilt += (s.tilt - tilt) * near; turn += ((s.turn ?? 0) - turn) * near; ex += (mx - ex) * 0.06; ey += (my - ey) * 0.06;
    const swing = s.spin === 0 ? Math.sin(t * 0.0003) * 0.14 : angle, ry = turn + swing + ex * 0.45, rx = tilt + ey * 0.3, cyaw = Math.cos(ry), syaw = Math.sin(ry), cp = Math.cos(rx), sp = Math.sin(rx), base = Math.max(1.5, size / 118);
    ctx.clearRect(0, 0, w, h);
    if (s.planet) { if (shown < N) fill(t); body(); }
    for (let i = 0; i < N; i++) {
      const d = dots[i], q = s.at[i], p = q ?? s.at[i % s.at.length], lit = !!q && !!s.lit?.(i), wy = s.wave && !still ? Math.sin(t * 0.0012 + p[0] * 2.4 + p[2] * 1.7) * 0.045 : 0, k = still ? 1 : d.lag;
      d.x += (p[0] - d.x) * k; d.y += (p[1] + wy - d.y) * k; d.z += (p[2] - d.z) * k; d.lit += ((lit ? 1 : 0) - d.lit) * (still ? 1 : 0.07); d.a += ((!q ? 0 : s.dim && !lit ? 0.4 : 1) - d.a) * (still ? 1 : 0.06);
      const X = d.x * cyaw + d.z * syaw, Z = d.z * cyaw - d.x * syaw, Y = d.y * cp + Z * sp, D = Z * cp - d.y * sp, f = 3.4 / (3.4 - D), depth = Math.max(0, Math.min(1, (D + 1.2) / 2.4));
      if (s.planet) { at[i * 3] = cx + X * f * size; at[i * 3 + 1] = cy + Y * f * size; at[i * 3 + 2] = rank[i] < shown ? D : -1; if (D < EDGE || rank[i] >= shown) continue; }
      const active = s.planet && rank[i] < (opt.active ?? 0), flash = born[i] ? Math.max(0, 1 - (t - born[i]) / 650) : 0;
      ctx.globalAlpha = d.a * (s.planet ? Math.min(1, 0.3 + ((D - EDGE) / (1 - EDGE)) * 0.7 + flash) : 0.16 + depth * 0.84); ctx.fillStyle = s.planet ? (active ? rim : star) : d.lit > 0.5 ? accent : ink;
      ctx.beginPath(); ctx.arc(cx + X * f * size, cy + Y * f * size, (s.planet ? ((active ? 2.8 : 1.6) + flash * 4) * Math.max(0.7, size / 480) : base) * f * (0.62 + depth * 0.6) * (1 + d.lit * 0.18), 0, TAU); ctx.fill();
    }
    if (s.planet) web();
    ctx.globalAlpha = 1; opt.frame?.(cx, cy, size, t);
  };
  const loop = (t: number) => { raf = 0; if (!seen) return; draw(t); raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf && seen && !still) raf = requestAnimationFrame(loop); };
  const end = new AbortController(), { signal } = end;
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit(); paint(); wake();
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }); io.observe(canvas);
  addEventListener('themechange', () => setTimeout(paint), { signal });
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true, signal });
  return () => { end.abort(); ro.disconnect(); io.disconnect(); seen = false; cancelAnimationFrame(raf); };
}

/** Draws a page's object in the sky and returns a function that stops it. */
export function sculpture(c: HTMLCanvasElement, name: string, opt: { members?: number; active?: number; mates?: HTMLElement[] } = {}) {
  const make = PAGE[name]; if (!make) return () => {};
  return mount(c, [make(Math.max(100, Math.min(1500, opt.members ?? 500)))], {
    active: opt.active ?? 0,
    place: (w, h) => {
      const wide = innerWidth > 975;
      if (name === 'home') { if (!wide) { const r = Math.min(w * 0.54, h * 0.62); return [w * 0.64, r * 1.36, r]; } const r = w * 0.33; return [w * 0.85, r * 1.05 + 92, r]; }
      const r = wide ? Math.min(w * 0.19, h * 0.34) : Math.min(w, h) * 0.36; return [wide ? w * 0.74 : w / 2, wide ? h * 0.54 : h / 2, r];
    },
    // two members, named, moving slowly over the planet
    frame: (cx, cy, size, t) => opt.mates?.forEach((m, i) => { const a = -2.75 + Math.sin(t * 0.00011 + i * 2.6) * 0.32 + i * 0.75, r = size * (0.62 + i * 0.12); m.style.transform = `translate(${cx + Math.cos(a) * r}px, ${cy + Math.sin(a) * r}px)`; }),
  });
}
