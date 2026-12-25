import { useLayoutEffect, useRef, useState } from 'react';
import { Canvas } from '../ui/Canvas';
import { clamp, drawIn, opening, openingLayout } from '../ui/draw';
import { Lockup } from '../ui/Logo';
import { useStill } from '../ui/hooks';
import { Btn } from '../ui/parts';
import { go } from '../ui/router';

const ARRIVE = 1.5, HOLD = 3.6, CLOSE = 1.1; /* seconds */
const out = (x: number) => 1 - (1 - x) ** 4, inOut = (x: number) => (x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2);
type Stage = 'light' | 'name' | 'close' | 'words';

/** First launch: light arrives on a figure, the circle and line draw around them, then the world closes into that circle. A tap skips ahead. */
export function Opening() {
  const still = useStill(), [stage, setStage] = useState<Stage>(still ? 'words' : 'light'), [top, setTop] = useState(454);
  const box = useRef<HTMLElement>(null), skip = useRef(0), clock = useRef(0);
  useLayoutEffect(() => {
    const el = box.current!, o = new ResizeObserver(() => setTop(openingLayout(el.clientWidth, el.clientHeight).line + 34));
    o.observe(el); return () => o.disconnect();
  }, []);
  const done = still || stage === 'words';
  return <main ref={box} className={`opening ${still ? 'words' : stage}`} aria-label="Welcome" onClick={() => { if (clock.current < HOLD) skip.current += HOLD - clock.current; }}>
    <Canvas animate={!still} draw={(c, w, h, s) => {
      const t = still ? 99 : s + skip.current; clock.current = t;
      opening(c, w, h, { k: inOut(clamp((t - HOLD) / CLOSE)), light: out(clamp(t / ARRIVE)), ring: drawIn((t - 1) / 1.5), t: still ? 6 : t + 4 });
      const next: Stage = t < 1.1 ? 'light' : t < HOLD - 0.35 ? 'name' : t < HOLD + CLOSE - 0.2 ? 'close' : 'words';
      if (!still && next !== stage) setStage(next);
    }} />
    <div className="lock"><Lockup width={239} bleed /></div>
    <p className="t-label hint">Tap to continue</p>
    <div className="welcome" style={{ paddingTop: top }} inert={!done}>
      <h1 className="t-statement c-heat">Right now is one point. You are the whole circle.</h1>
      <p className="t-body">Baseline asks how you see yourself, and keeps the evidence you write down along the way.</p>
      <div className="grow" /><Btn fill onClick={() => go('rules')}>Begin</Btn>
    </div>
  </main>;
}
