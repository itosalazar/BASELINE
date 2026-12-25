import type { Answer } from '../domain/types';

/* Still graphics as SVG. Colours come from the design tokens. */
export type GlyphKind = Answer | 'skipped' | 'mark';

/** Told apart by shape: a dot, a ring, a dash, a speck. Never by colour. */
export function Node({ x, y, kind, r = 4 }: { x: number; y: number; kind: GlyphKind; r?: number }) {
  if (kind === 'yes') return <circle cx={x} cy={y} r={r} className="f-heat" />;
  if (kind === 'no') return <circle cx={x} cy={y} r={r - 0.75} className="f-base s-heat" strokeWidth="1.5" />;
  if (kind === 'unsure') return <path d={`M${x - r} ${y}H${x + r}`} className="s-heat" strokeWidth="2" />;
  if (kind === 'mark') return <><circle cx={x} cy={y} r={r * 2} className="f-base s-heat" strokeWidth="1.5" /><circle cx={x} cy={y} r={r} className="f-heat" /></>;
  return <circle cx={x} cy={y} r="1.75" className="f-muted" />;
}
export const Glyph = ({ kind, size = 16 }: { kind: GlyphKind; size?: number }) => <svg className="glyph" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true"><Node x={8} y={8} kind={kind} r={kind === 'mark' ? 3.5 : 5} /></svg>;

interface DepthProps { w: number; h: number; cx: number; cy: number; r0: number; n: number; gap: number; ex: number; ey: number; nodes?: [ring: number, degrees: number, big?: 1][]; className?: string }
export function Depth({ w, h, cx, cy, r0, n, gap, ex, ey, nodes = [], className = '' }: DepthProps) {
  return <svg className={`depth ${className}`} viewBox={`0 0 ${w} ${h}`} width={w} height={h} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {Array.from({ length: n }, (_, k) => n - 1 - k).map((i) => <circle key={i} cx={cx + ex * i} cy={cy + ey * i} r={r0 + gap * i} fill="none" className="s-signal" strokeWidth={i ? 1 + i * 0.08 : 2.5} strokeOpacity={0.95 - 0.8 * (i / n) ** 0.6} />)}
    {nodes.map(([i, deg, big], k) => { const a = (deg * Math.PI) / 180, r = r0 + gap * i; return <Node key={k} x={cx + ex * i + r * Math.cos(a)} y={cy + ey * i + r * Math.sin(a)} kind={big ? 'mark' : 'yes'} r={big ? 5 : 4} />; })}
  </svg>;
}

export interface Spoke { answer: Answer | null; latencyMs: number | null }
/** One spoke per statement, clockwise from the top. Untimed answers sit close to the circle. */
export function SessionRing({ data }: { data: Spoke[] }) {
  const size = 342, r = 74, c = size / 2, room = c - r - 12, max = Math.max(3000, ...data.map((d) => d.latencyMs ?? 0));
  return <svg className="ring" viewBox={`0 0 ${size} ${size}`} role="img" aria-label="A ring with one spoke for each statement in this session">
    <circle cx={c} cy={c} r={r} fill="none" className="s-signal" strokeWidth="2.5" />
    {data.map((d, i) => {
      const a = (i / data.length) * 2 * Math.PI - Math.PI / 2, cos = Math.cos(a), sin = Math.sin(a);
      if (!d.answer) return <Node key={i} x={c + cos * (r + 8)} y={c + sin * (r + 8)} kind="skipped" />;
      const R = r + 14 + (room - 14) * ((d.latencyMs ?? 0) / max), x = c + cos * R, y = c + sin * R;
      return <g key={i}><path d={`M${c + cos * r} ${c + sin * r}L${x} ${y}`} className="s-mid" />
        {d.answer === 'unsure' ? <path d={`M${x - sin * 5} ${y + cos * 5}L${x + sin * 5} ${y - cos * 5}`} className="s-heat" strokeWidth="2" /> : <Node x={x} y={y} kind={d.answer} r={5} />}</g>;
    })}
  </svg>;
}

export const Mark = ({ size = 40 }: { size?: number }) => <svg className="logo" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="2.5" /><path d="M0 36H48" stroke="currentColor" strokeWidth="2.5" /><circle cx="24" cy="36" r="5" fill="currentColor" /></svg>;
export const Lockup = ({ height, width }: { height?: number; width?: string }) => <svg className="logo" height={height} width={width} viewBox="0 0 268 48" role="img" aria-label="Baseline"><circle cx="22" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="2.5" /><path d="M0 36H268" stroke="currentColor" strokeWidth="2.5" /><circle cx="22" cy="36" r="5" fill="currentColor" /><text x="54" y="35.5" fontFamily="Barlow, sans-serif" fontWeight="600" fontSize="44" textLength="210" fill="currentColor">BASELINE</text></svg>;

export function NotebookEdges({ part }: { part: 'first' | 'middle' | 'last' }) {
  const [a, b] = { first: [0, 1], middle: [2, 9], last: [10, 11] }[part] as [number, number];
  return <svg width="92" height="68" viewBox="0 0 92 68" aria-hidden="true">
    {Array.from({ length: 12 }, (_, i) => { const on = i >= a && i <= b; return <path key={i} d={`M${6 + i * 7} ${on ? 6 : 14}V62`} className={on ? 's-voice' : 's-neutral'} strokeWidth={on ? 3 : 1.5} />; })}
    <path d="M0 64H92" className="s-signal" strokeWidth="1.5" /></svg>;
}

const paths = {
  pause: 'M8 5V19M16 5V19', close: 'M5 5L19 19M19 5L5 19', back: 'M15 4L7 12L15 20', next: 'M9 4L17 12L9 20', arrow: 'M3 12H20M14 6L20 12L14 18', plus: 'M12 4V20M4 12H20',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M15.5 15.5L21 21', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18V22', stop: 'M6 6H18V18H6Z',
  settings: 'M3 7H12M18 7H21M3 17H6M12 17H21M15 4a3 3 0 1 0 0 6a3 3 0 1 0 0-6M9 14a3 3 0 1 0 0 6a3 3 0 1 0 0-6', play: 'M7 4L19 12L7 20Z', check: 'M4 13L10 19L20 6',
};
export type IconName = keyof typeof paths;
export const Icon = ({ name }: { name: IconName }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>;
const tri = { no: 'M12 1V15L1 8Z', yes: 'M4 1V15L15 8Z', unsure: 'M1 4H15L8 15Z' };
export const Pointer = ({ to }: { to: Answer }) => <svg className="tri" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d={tri[to]} /></svg>;
