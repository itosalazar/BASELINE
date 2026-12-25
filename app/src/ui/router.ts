import { useSyncExternalStore } from 'react';

/* Hash routes: the phone's own back gesture works and hosting needs no rewrite rules.
   Each history entry remembers how deep it is, so "back" and "close" never leave the app. */
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
const read = () => location.hash.replace(/^#\/?/, '');
const depth = () => (history.state as { depth?: number } | null)?.depth ?? 0;
addEventListener('popstate', tell);

export function go(path: string, replace = false) {
  if (replace) history.replaceState({ depth: depth() }, '', `#/${path}`);
  else history.pushState({ depth: depth() + 1 }, '', `#/${path}`);
  tell();
}
/** One step back, or to a sensible place when there is nothing behind. */
export const back = (fallback = 'home') => (depth() ? history.back() : go(fallback, true));
/** Leaves a flow entirely, to wherever it was started from. */
export const exit = () => (depth() ? history.go(-depth()) : go('home', true));
export const usePath = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, read);
