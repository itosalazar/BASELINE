import { useEffect, useState } from 'react';
import { useStore } from '../data/store';

const query = matchMedia('(prefers-reduced-motion: reduce)');
/** The phone’s own setting, or Baseline’s. */
export function useStill() {
  const chosen = useStore((s) => s.settings.reduceMotion), [system, set] = useState(query.matches);
  useEffect(() => { const f = () => set(query.matches); query.addEventListener('change', f); return () => query.removeEventListener('change', f); }, []);
  return chosen || system;
}
/** Keeps the screen on while someone is reading or writing on paper. */
export function useAwake() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined, gone = false;
    const ask = () => { if (document.visibilityState === 'visible') navigator.wakeLock?.request('screen').then((l) => { if (gone) void l.release(); else lock = l; }).catch(() => {}); };
    ask(); document.addEventListener('visibilitychange', ask);
    return () => { gone = true; document.removeEventListener('visibilitychange', ask); void lock?.release(); };
  }, []);
}
export const day = (t: number, year = false) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) });
export const longDay = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
export const secs = (ms: number) => `${(ms / 1000).toFixed(1)} s`;
const NUM = 'No One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen Twenty Twenty-one Twenty-two Twenty-three Twenty-four Twenty-five'.split(' ');
export const inWords = (n: number) => NUM[n] ?? String(n);
export const plural = (n: number, one: string, many = one + 's') => (n === 1 ? one : many);
