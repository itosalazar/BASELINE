import { useEffect, useRef } from 'react';
import type { Ctx } from './draw';

/** Fills its box. Redraws on resize, and every frame while `animate` is on and the page is visible. */
export function Canvas({ draw, animate = false, className = '' }: { draw: (c: Ctx, w: number, h: number, seconds: number) => void; animate?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), latest = useRef(draw);
  latest.current = draw;
  const paint = useRef<() => void>(() => {});
  useEffect(() => {
    const el = ref.current!, c = el.getContext('2d')!;
    let w = 0, h = 0, raf = 0, seconds = 0, last = 0;
    const render = () => {
      if (!w || !h) return;
      const d = Math.min(devicePixelRatio || 1, 2.5);
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); latest.current(c, w, h, seconds);
    };
    const size = new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, 2.5); w = el.clientWidth; h = el.clientHeight;
      el.width = Math.round(w * d); el.height = Math.round(h * d); render();
    });
    size.observe(el); paint.current = render;
    const loop = (now: number) => { seconds += Math.min(0.05, (now - (last || now)) / 1000); last = now; render(); raf = requestAnimationFrame(loop); };
    if (animate) raf = requestAnimationFrame(loop);
    return () => { size.disconnect(); cancelAnimationFrame(raf); };
  }, [animate]);
  useEffect(() => { if (!animate) paint.current(); });
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
