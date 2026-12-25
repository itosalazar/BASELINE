import { useEffect, useRef } from 'react';
import { Canvas } from '../ui/Canvas';
import { clamp, drawIn, opening } from '../ui/draw';
import { useStill } from '../ui/hooks';

/** The opening artwork on its own: light arrives, the circle draws, and the light keeps falling until the next click. No name, no words. */
export function Artwork({ leaving, onClose }: { leaving: boolean; onClose: () => void }) {
  const still = useStill(), ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') ref.current?.click(); };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  return <button type="button" ref={ref} className={`artwork ${leaving ? 'leaving' : ''}`} aria-label="Go back to Home" disabled={leaving} onClick={onClose}>
    <Canvas animate={!still} draw={(c, w, h, s) => opening(c, w, h, { k: 0, light: still ? 1 : 1 - (1 - clamp(s / 2.4)) ** 4, ring: still ? 1 : drawIn((s - 1.4) / 2), t: still ? 6 : s + 4 })} />
  </button>;
}
