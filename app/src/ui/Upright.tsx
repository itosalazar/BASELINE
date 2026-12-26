import { useEffect, useSyncExternalStore } from 'react';
import { useStill } from './hooks';

/* A phone on its side. Only phones: their short edge is 500px at most, whichever way they are held. The width check
   keeps an open keyboard, which can leave an upright phone wider than it is tall, from counting as a tilt. */
const tilted = () => Math.min(screen.width, screen.height) <= 500 && innerWidth > innerHeight && innerWidth >= 540;
const watch = (f: () => void) => { addEventListener('resize', f); addEventListener('orientationchange', f); return () => { removeEventListener('resize', f); removeEventListener('orientationchange', f); }; };
export const useTilted = () => useSyncExternalStore(watch, tilted);

/** Covers the app while the phone is on its side. iOS gives web apps no way to lock rotation, so we ask instead.
    The screen underneath stays as it was, and anything timed hears `tilt` and pauses. */
export function Upright() {
  const still = useStill();
  useEffect(() => { dispatchEvent(new Event('tilt')); }, []);
  return <div className={`upright ${still ? 'still' : ''}`} role="alert">
    <svg width="112" height="112" viewBox="0 0 112 112" aria-hidden="true">
      <rect x="6" y="31" width="100" height="50" className="ghost" />
      <g className="phone"><rect x="31" y="6" width="50" height="100" className="case" /><path d="M31 56H81" className="case" /><circle cx="56" cy="56" r="6" className="f-heat" /></g>
    </svg>
    <h1 className="t-title c-heat">Turn your phone upright</h1>
    <p className="t-body">Baseline only works this way up. Your place is kept.</p>
  </div>;
}
