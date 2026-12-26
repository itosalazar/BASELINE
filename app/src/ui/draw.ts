/* Moving graphics, drawn on canvas so they stay smooth on phones. Pure functions of size and time. */
export type Ctx = CanvasRenderingContext2D;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export const palette = { base: '#0a1127', signal: '#ff4a26', heat: '#ff7a2e', amber: '#ffb000', night: '#2a1430', voice: '#dbd6ff' };
const stroke = (c: Ctx, color: string, width: number, alpha = 1) => { c.strokeStyle = color; c.lineWidth = width; c.globalAlpha = alpha; };
const dot = (c: Ctx, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };

export function marker(c: Ctx, x: number, y: number, r: number) {
  c.globalAlpha = 1; c.fillStyle = palette.base; dot(c, x, y, r * 2); c.fill(); stroke(c, palette.heat, 1.5); c.stroke();
  c.fillStyle = palette.heat; dot(c, x, y, r); c.fill();
}

export interface Horizon { top: number; bottom: number; dx?: number; flat?: number; elapsed?: number; n?: number; reach?: number }
/** Two banks of lines around the statement. dx follows the finger, flat brings them back to parallel. */
export function horizon(c: Ctx, w: number, h: number, { top, bottom, dx = 0, flat = 0, elapsed = 0, n = 17, reach = 1 }: Horizon) {
  const cx = w / 2 + dx, lean = clamp(dx / 110, -1, 1);
  for (let i = n - 1; i >= 0; i--) {
    const t = i / (n - 1), v = lerp(150 * t ** 1.7 * reach, i * 13, flat), e = lerp((24 + 430 * t ** 1.55) * reach, i * 13, flat), base = 0.95 - 0.8 * t ** 0.6;
    for (const side of [-1, 1]) {
      const x = side < 0 ? 0 : w;
      stroke(c, palette.signal, 1, clamp(base * (1 + 0.72 * lean * side), 0.05, 1));
      c.beginPath(); c.moveTo(x, top - e); c.lineTo(cx, top - v); c.moveTo(x, bottom + e); c.lineTo(cx, bottom + v); c.stroke();
    }
  }
  const half = (w / 2) * (1 - Math.exp(-elapsed / 3800)) * (1 - flat);
  if (half > 0.5) {
    const l = Math.min(half, cx), r = Math.min(half, w - cx);
    stroke(c, palette.heat, 4); c.beginPath(); c.moveTo(cx - l, bottom + (l * 24 * reach) / cx); c.lineTo(cx, bottom); c.lineTo(cx + r, bottom + (r * 24 * reach) / (w - cx)); c.stroke();
  }
  c.globalAlpha = 1; void h;
}

/** Disturbed lines that ease towards parallel and never go flat. */
export function settle(c: Ctx, w: number, h: number, { calm, t, n = 23 }: { calm: number; t: number; n?: number }) {
  const mid = (n - 1) / 2, scale = Math.min(1, h / 420 + 0.25);
  const y = (x: number, i: number) => {
    const u = x / w - 0.5, k = 1 - Math.abs(i - mid) / (mid + 1), amp = lerp(46, 9, calm) * scale * Math.exp(-u * u * 11) * (0.25 + 0.75 * k);
    const rough = Math.sin(x * 0.071 + i * 1.9 + t * 0.9) * (1 - calm) * 0.75;
    return h * (0.08 + (0.84 * i) / (n - 1)) - amp * (Math.sin(x * 0.021 + i * 0.16 * (1 - calm) + t * 0.5) + rough);
  };
  for (let i = 0; i < n; i++) {
    stroke(c, palette.signal, i === mid ? 2 : 1, i === mid ? 1 : 0.75 - (0.62 * Math.abs(i - mid)) / mid);
    c.beginPath(); for (let x = 0; x <= w + 5; x += 5) c.lineTo(x, y(x, i)); c.stroke();
  }
  const px = w * (0.5 + 0.38 * Math.sin(t * 0.55 + 0.5));
  marker(c, px, y(px, mid), 6);
}

/** Sound travelling out along the baseline from the point. talk 0 is a flat line, waiting. */
export function voice(c: Ctx, w: number, { y, talk, t, amp = 34, spread = 0.3, cx = w / 2, r = 5, color = palette.signal }: { y: number; talk: number; t: number; amp?: number; spread?: number; cx?: number; r?: number; color?: string }) {
  for (let i = talk > 0.01 ? 4 : 0; i >= 0; i--) {
    const k = amp * talk * (1 - i * 0.2);
    stroke(c, palette.signal, i ? 1 : 2.5, i ? 0.62 - i * 0.11 : 1); c.lineJoin = 'round'; c.beginPath();
    for (let x = 0; x <= w + 3; x += 3) {
      const u = (x - cx) / (w * spread), a = Math.abs(x - cx), env = Math.exp(-u * u * 1.4) * Math.min(1, a / 26), beat = 0.45 + 0.55 * Math.abs(Math.sin(a * 0.034 + 0.6 - t * 0.7));
      c.lineTo(x, y + (i % 2 ? -1 : 1) * k * env * beat * (0.68 * Math.sin(a * 0.2 - t * 5 - i * 0.5) + 0.32 * Math.sin(a * 0.37 - t * 3 + i * 0.8)));
    }
    c.stroke();
  }
  point(c, cx, y, r, color);
}
export function point(c: Ctx, cx: number, y: number, r: number, color: string) {
  c.globalAlpha = 1; c.fillStyle = color; dot(c, cx, y, r); c.fill();
  if (r > 8) { c.fillStyle = palette.base; c.beginPath(); c.moveTo(cx - r * 0.52, y - r * 0.28); c.lineTo(cx + r * 0.52, y - r * 0.28); c.lineTo(cx, y + r * 0.6); c.fill(); }
}
/** The person's turn, opening out from the point along the line. */
export function turn(c: Ctx, w: number, y: number, p: number) { stroke(c, palette.voice, 4); c.beginPath(); c.moveTo((w / 2) * (1 - p), y); c.lineTo((w / 2) * (1 + p), y); c.stroke(); }

/* ---- The opening: one figure under a shaft of falling light ---- */
const hash = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const wave = (c: number, q: number) => Math.sin(c * 0.31 + q) * 0.6 + Math.sin(c * 0.83 + q * 2.1) * 0.4;
const RUNS: [number, number, string, number][] = [[0.02, 0.2, '#ff8a1c', 1], [0.2, 0.11, '#ffe58a', 4], [0.5, 0.15, '#ff9a1f', 7], [0.63, 0.16, '#ffd84d', 2], [0.86, 0.06, '#ff7a2e', 9]];
const BODY = 'M-3.4 -88H3.4V-84C8 -82 13 -81 14 -75C15.6 -66 16.4 -54 16 -42C15.6 -39.6 13.2 -39.6 12.8 -42L11.4 -62L11.8 -36H-11.8L-11.4 -62L-12.8 -42C-13.2 -39.6 -15.6 -39.6 -16 -42C-16.4 -54 -15.6 -66 -14 -75C-13 -81 -8 -82 -3.4 -84Z|M-10.4 -37H-.9L-2.6 -2.4C-2.7 -.6 -3.4 0 -5 0H-9.8C-10.8 0 -11 -1 -10.2 -1.8L-8.8 -3.4ZM10.4 -37H.9L2.6 -2.4C2.7 -.6 3.4 0 5 0H9.8C10.8 0 11 -1 10.2 -1.8L8.8 -3.4Z';
let body: Path2D[] | undefined;
const ramp = (c: Ctx, y0: number, y1: number, stops: [number, string][]) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, s]) => g.addColorStop(o, s)); return g; };

function scene(c: Ctx, w: number, h: number, { hy, fy, fh, k, t, light }: { hy: number; fy: number; fh: number; k: number; t: number; light: number }) {
  const cx = w / 2, down = hy * light, box = (x: number, y: number, bw: number, bh: number, color: string | CanvasGradient, a = 1) => { c.globalAlpha = a; c.fillStyle = color; c.fillRect(x, y, bw, bh); };
  box(0, 0, w, hy + 1, ramp(c, 0, hy, [[0, '#ff8a1c'], [0.72, '#ff7a2e'], [1, '#ff4a26']]));
  [150, 118, 90, 66, 48].forEach((b, i) => box(cx - b * k, 0, b * k * 2, down * lerp(0.62 + i * 0.09, 1, light * light), '#ffb000', 0.13 + i * 0.05));
  const N = 34, cw = 2.3 * k, half = (N * cw) / 2, top = fy - fh, P = 310 * k;
  for (let i = 0; i < N; i++) {
    const x = cx - half + i * cw, end = Math.min(down * lerp(0.55 + 0.25 * hash(i + 77) + 0.2 * wave(i, 5), 1, light * light), top * (0.8 + 0.1 * wave(i, 3 + t * 0.12) + 0.1 * hash(i + 90)));
    const fall = t * 30 * k + wave(i, 1) * 34 * k + 12 * k * Math.sin(t * 0.4 + i * 0.45) + hash(i) * 30 * k;
    box(x, 0, cw + 0.3, end, '#ffbe14', 0.9);
    for (let j = -1; j < Math.ceil(top / P) + 1; j++) for (const [s0, len, color, q] of RUNS) {
      const size = len * (1 + 0.75 * wave(i, q)) - 0.02; if (size < 0.012) continue;
      const y = j * P + s0 * P + (((fall % P) + P) % P), a = Math.max(0, y), b = Math.min(end, y + size * P);
      if (b - a > 1) box(x, a, cw + 0.3, b - a, color);
    }
    if (hash(i + 150) > 0.45) box(x, end, 1, (10 + 44 * hash(i + 160)) * k * light, '#ffc94a', 0.6);
  }
  for (let i = 0; i < 34; i++) if (light > hash(i + 600)) box(hash(i + 200) * w, ((hash(i + 400) * (hy + 160) + t * (150 + 130 * hash(i + 500))) % (hy + 200)) - 60, 1, 18 + 60 * hash(i + 300), '#ffd98a', 0.12 + 0.3 * hash(i + 700));
  box(0, hy - 150 * k, w, 150 * k, ramp(c, hy - 150 * k, hy, [[0, 'rgba(255,74,38,0)'], [1, '#d8301c']]));
  box(0, hy - 0.5, w, h - hy + 1, ramp(c, hy, hy + 284 * Math.max(k, (h - hy) / 284), [[0, '#c9281b'], [0.35, '#7d1518'], [1, palette.night]]));
  for (let i = 0; i < 12; i++) box(hash(i + 20) * w * 0.7, hy + 5 + (i / 11) ** 1.6 * 150 * k, w * (0.16 + 0.3 * hash(i + 31)), 1, '#ff4a26', 0.5 - i * 0.035);
  for (let i = 0; i < 17; i++) { const l = (30 + 34 * hash(i + 801)) * k * (1 - i * 0.03) * (1 + 0.08 * Math.sin(t * 1.3 + i)); box(cx + (hash(i + 811) - 0.5) * 34 * k - l, hy + 3 + i * 7.2 * k, l * 2, 2.6 * k, '#ff9a1f', light * (0.62 - i * 0.034)); }
  c.globalAlpha = 1; c.fillStyle = ramp(c, fy, fy + fh * 0.55, [[0, 'rgba(42,20,48,.75)'], [1, 'rgba(42,20,48,0)']]);
  c.beginPath(); c.moveTo(cx - fh * 0.1, fy - 1); c.lineTo(cx + fh * 0.1, fy - 1); c.lineTo(cx + fh * 0.16, fy + fh * 0.55); c.lineTo(cx - fh * 0.16, fy + fh * 0.55); c.fill();
  c.save(); c.translate(cx, fy); c.scale(fh / 100, fh / 100); c.fillStyle = palette.night; (body ??= BODY.split('|').map((p) => new Path2D(p))).forEach((p) => c.fill(p)); c.beginPath(); c.ellipse(0, -92.5, 5.4, 6.8, 0, 0, Math.PI * 2); c.fill(); c.restore();
}

/** Where the welcome circle and its line sit for a given screen. The text starts below `line`. */
export function openingLayout(w: number, h: number) {
  const line = Math.round(clamp(h * 0.497, h * 0.34, Math.max(h * 0.34, h - 400)));
  return { line, r: Math.min(158, w * 0.405, (line - 56) / 2) };
}
/** How far the circle and line have been drawn, 0 to 1. */
export const drawIn = (x: number) => { const p = clamp(x); return p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2; };
const mix = (a: string, b: string, t: number) => `rgb(${[1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t))).join()})`;

/** k 0 is the opening, full bleed, with the logo's circle and line drawn around the figure. k 1 is the same world held inside that circle. */
export function opening(c: Ctx, w: number, h: number, { k, t, light, ring }: { k: number; t: number; light: number; ring: number }) {
  const { line, r } = openingLayout(w, h), s = r / 158, reach = Math.hypot(w / 2, h * 0.6) + 8, cx = w / 2;
  const hy = h * 0.664, r0 = Math.min(w * 0.405, hy * 0.42), s0 = r0 / 158, fh = 104 * s0; /* the horizon crosses the chest, where the point sits */
  c.save(); c.beginPath(); c.arc(cx, lerp(h * 0.592, line - r, k), lerp(reach, r, k), 0, Math.PI * 2); c.clip();
  scene(c, w, k < 1 ? h : line + 4, { hy: lerp(hy, line - 68 * s, k), fy: lerp(hy + fh * 0.65, line - 18 * s, k), fh: lerp(fh, 82 * s, k), k: lerp(s0, 0.72 * s, k), t, light });
  c.restore();
  if (ring > 0) {
    const y = lerp(hy, line, k), R = lerp(r0, r, k), warm = clamp((k - 0.6) / 0.4), p = lerp(7.5 * s0, Math.max(7, 12 * s), k) * clamp(ring * 4);
    stroke(c, mix(palette.base, palette.signal, warm), lerp(3, 2.5, k));
    c.beginPath(); c.arc(cx, y - R, R, Math.PI * (0.5 - ring), Math.PI * (0.5 + ring)); c.stroke();
    c.beginPath(); c.moveTo(cx - cx * ring, y); c.lineTo(cx + cx * ring, y); c.stroke();
    c.fillStyle = mix(palette.amber, palette.signal, warm); dot(c, cx, y, p); c.fill();
    c.fillStyle = palette.base; c.beginPath(); c.moveTo(cx - p * 0.52, y - p * 0.28); c.lineTo(cx + p * 0.52, y - p * 0.28); c.lineTo(cx, y + p * 0.6); c.fill();
  }
  c.globalAlpha = 1;
}
