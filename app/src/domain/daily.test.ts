// @ts-expect-error Node's types aren't installed; this file only ever runs in Node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { needsAPerson } from '../content/care';
import { phrases, themeIds } from '../content/phrases';
import { chooseTen, defaultLoud, swap, today, toggleFavourite, type Loud } from './daily';

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const theme = (k: string) => phrases.find((p) => p.key === k)!.theme;

describe('phrases', () => {
  it('holds 150, 25 for each of six themes, all different, each short enough for one breath', () => {
    expect(phrases.map((p) => p.key)).toEqual(Array.from({ length: 150 }, (_, i) => `p${i + 1}`));
    expect(themeIds.map((t) => phrases.filter((p) => p.theme === t).length)).toEqual(Array(6).fill(25));
    expect(new Set(phrases.map((p) => p.text.toLowerCase())).size).toBe(150);
    expect(phrases.every((p) => p.text.length <= 52 && p.text.endsWith('.') && !needsAPerson(p.text))).toBe(true);
  });
  it('has a recording of every phrase', () => {
    const f = readFileSync('src/assets/voice-baseline.bin'), n = f.readUInt32LE(0), index = JSON.parse(f.subarray(4, 4 + n).toString()) as Record<string, [number, number, string]>, body = f.subarray(4 + n);
    expect(Object.keys(index).sort()).toEqual(phrases.map((p) => p.key).sort());
    let end = 0;
    for (const p of phrases) {
      const [at, size, shape] = index[p.key]!, seconds = shape.length / 20;
      expect(at).toBe(end); end += size; expect(body[at], p.text).toBe(0xff);
      expect(seconds, p.text).toBeGreaterThan(0.7); expect(seconds, p.text).toBeLessThan(5); expect(shape, p.text).toMatch(/[4-9]/);
    }
    expect(end).toBe(body.length);
  });
});

describe('the daily ten', () => {
  it('puts favourites first and spreads the rest across themes', () => {
    for (let s = 1; s < 60; s++) {
      const keys = chooseTen({ phrases, favourites: ['p26', 'p1', 'p76'], random: rng(s) });
      expect(keys.slice(0, 3)).toEqual(['p26', 'p1', 'p76']); expect(new Set(keys).size).toBe(10);
      expect(new Set(keys.slice(3).map(theme)).size).toBe(6);
    }
  });
  it('brings nothing back from the day before, except favourites', () => {
    let loud: Loud = { ...defaultLoud, favourites: ['p5'] };
    for (let d = 1; d < 30; d++) {
      const before = loud.daily?.keys ?? [], daily = today(loud, phrases, `day ${d}`, rng(d));
      expect(daily.keys.filter((k) => before.includes(k) && k !== 'p5')).toEqual([]); expect(today({ ...loud, daily }, phrases, `day ${d}`)).toBe(daily);
      loud = { ...loud, daily };
    }
  });
  it('gives every favourite a turn when there are more than ten', () => {
    const favourites = phrases.slice(0, 18).map((p) => p.key), one = chooseTen({ phrases, favourites, random: rng(3) }), two = chooseTen({ phrases, favourites, before: one, random: rng(4) });
    expect(one).toHaveLength(10); expect(new Set([...one, ...two]).size).toBe(18);
  });
  it('brings a new favourite into today, and leaves today alone when one is unmarked', () => {
    const loud: Loud = { ...defaultLoud, daily: today(defaultLoud, phrases, 'd', rng(9)) }, key = phrases.find((p) => !loud.daily!.keys.includes(p.key))!.key;
    const on = { ...loud, ...toggleFavourite(loud, key) }; expect(on.daily!.keys).toHaveLength(10); expect(on.daily!.keys[0]).toBe(key);
    const off = { ...on, ...toggleFavourite(on, key) }; expect(off.favourites).toEqual([]); expect(off.daily).toBe(on.daily);
  });
  it('swaps one phrase in place, and fills the gap left by a deleted phrase', () => {
    const d = today(defaultLoud, phrases, 'd', rng(5)), next = swap(d, d.keys[4]!, phrases, [], rng(6));
    expect(next.keys.filter((k, i) => k !== d.keys[i])).toHaveLength(1); expect(d.keys).not.toContain(next.keys[4]);
    const gone = today({ ...defaultLoud, favourites: ['mine'], daily: { ...d, keys: ['mine', ...d.keys.slice(1)] } }, phrases, 'd', rng(7)); expect(new Set(gone.keys).size).toBe(10); expect(gone.keys).not.toContain('mine');
  });
});
