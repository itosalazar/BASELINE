import type { Phrase } from '../content/phrases';

export interface OwnPhrase { key: string; text: string; createdAt: number; audioId?: string }
export interface Loud {
  mode: 'mirror' | 'read';
  mirror: 'phone' | 'real';
  /** how long "your turn" lasts */
  seconds: 4 | 6 | 9 | 12;
  /** move on without a tap */
  auto: boolean;
  /** none: words only */
  voice: 'baseline' | 'none';
  /** the soft techno behind the exercise */
  sound: boolean;
  /** keys of phrases, newest last */
  favourites: string[];
  own: OwnPhrase[];
  /** today's set. The day before it is kept only so the same phrases don't come straight back. */
  daily: { day: string; keys: string[]; before: string[] } | null;
}
export const defaultLoud: Loud = { mode: 'mirror', mirror: 'phone', seconds: 6, auto: true, voice: 'baseline', sound: true, favourites: [], own: [], daily: null };

export const SET = 10;
export const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

function shuffle<T>(items: T[], random: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}

/** Ten for the day: favourites first, then a spread of themes that leaves out what is already there and what yesterday had.
    With more than ten favourites they take turns, the ones not heard yesterday first. */
export function chooseTen({ phrases, favourites, before = [], count = SET, random = Math.random }: { phrases: Phrase[]; favourites: string[]; before?: string[]; count?: number; random?: () => number }): string[] {
  const loved = favourites.length > count ? [...shuffle(favourites.filter((k) => !before.includes(k)), random), ...shuffle(favourites.filter((k) => before.includes(k)), random)] : favourites;
  const out = loved.slice(0, count);
  return [...out, ...fill(phrases, [...favourites, ...before], count - out.length, random)];
}

/** `n` phrases outside `skip`, going round the themes so no single one fills the day. */
export function fill(phrases: Phrase[], skip: string[], n: number, random: () => number = Math.random): string[] {
  const free = shuffle(phrases.filter((p) => !skip.includes(p.key)), random), out: string[] = [];
  while (out.length < n && free.length) {
    const round = new Set<string>();
    for (let i = 0; i < free.length && out.length < n;) { const p = free[i]!; if (round.has(p.theme)) i++; else { round.add(p.theme); out.push(p.key); free.splice(i, 1); } }
  }
  return out;
}

/** Today's set, made if the day is new and repaired if one of the person's own phrases was deleted. Returns the same object when nothing changes. */
export function today(loud: Loud, phrases: Phrase[], day = dayKey(), random: () => number = Math.random): NonNullable<Loud['daily']> {
  const known = new Set([...phrases.map((p) => p.key), ...loud.own.map((p) => p.key)]), favourites = loud.favourites.filter((k) => known.has(k)), d = loud.daily;
  if (!d || d.day !== day) { const before = d?.keys ?? []; return { day, before, keys: chooseTen({ phrases, favourites, before, random }) }; }
  const keys = d.keys.filter((k) => known.has(k));
  return keys.length === d.keys.length ? d : { ...d, keys: [...keys, ...fill(phrases, [...keys, ...d.before], d.keys.length - keys.length, random)] };
}

/** Marking a favourite brings it into today's set too, in place of the last phrase that isn't one. Unmarking leaves today alone. */
export function toggleFavourite(loud: Loud, key: string): Pick<Loud, 'favourites' | 'daily'> {
  if (loud.favourites.includes(key)) return { favourites: loud.favourites.filter((k) => k !== key), daily: loud.daily };
  const favourites = [...loud.favourites, key], d = loud.daily;
  if (!d || d.keys.includes(key)) return { favourites, daily: d };
  const last = d.keys.findLastIndex((k) => !favourites.includes(k));
  if (last < 0) return { favourites, daily: d };
  const keys = d.keys.filter((_, i) => i !== last), loved = keys.filter((k) => favourites.includes(k));
  return { favourites, daily: { ...d, keys: [...loved, key, ...keys.filter((k) => !favourites.includes(k))] } };
}
export const swap = (d: NonNullable<Loud['daily']>, key: string, phrases: Phrase[], favourites: string[], random?: () => number) => {
  const [next] = fill(phrases, [...d.keys, ...d.before, ...favourites], 1, random);
  return next ? { ...d, keys: d.keys.map((k) => (k === key ? next : k)) } : d;
};
