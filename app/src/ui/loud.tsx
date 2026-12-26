import { useLayoutEffect, useRef } from 'react';
import eyes from '../assets/eyes.webp';
import { phrases } from '../content/phrases';
import { getState, store, useStore } from '../data/store';
import { today, toggleFavourite, type OwnPhrase } from '../domain/daily';
import { Canvas } from './Canvas';
import { Icon } from './graphics';
import type { Line } from './speaker';

const library = new Map(phrases.map((p) => [p.key, p]));
export const lineFor = (key: string, own: OwnPhrase[]): Line | undefined => { const mine = own.find((o) => o.key === key); return mine ? { key, text: mine.text, own: true, audioId: mine.audioId } : library.get(key); };

/** Today's phrases, chosen the first time they are needed each day. */
export function useToday(): Line[] {
  const loud = useStore((s) => s.loud);
  useLayoutEffect(() => { const now = getState().loud, d = today(now, phrases); if (d !== now.daily) store.loud({ daily: d }); });
  return (loud.daily?.keys ?? []).flatMap((k) => lineFor(k, loud.own) ?? []);
}

export function Heart({ line }: { line: Line }) {
  const on = useStore((s) => s.loud.favourites.includes(line.key));
  return <button type="button" className={`ib heart ${on ? 'on' : ''}`} aria-pressed={on} aria-label={`Favourite: ${line.text}`} onClick={() => store.loud(toggleFavourite(getState().loud, line.key))}><Icon name="heart" /></button>;
}

export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [id: T, name: string, text: string][]; onChange: (v: T) => void }) {
  const move = (by: number) => { const i = options.findIndex(([id]) => id === value); onChange(options[(i + by + options.length) % options.length]![0]); };
  const box = useRef<HTMLDivElement>(null);
  return <div className="choices" role="radiogroup" aria-label={label} ref={box} onKeyDown={(e) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!by) return;
    e.preventDefault(); move(by); requestAnimationFrame(() => box.current?.querySelector<HTMLElement>('[aria-checked=true]')?.focus());
  }}>{options.map(([id, name, text]) => <button type="button" role="radio" aria-checked={id === value} tabIndex={id === value ? 0 : -1} className="choice" key={id} onClick={() => onChange(id)}><span className="dot" /><span className="stack g1"><span className="t-heading">{name}</span><span className="t-body c-body">{text}</span></span></button>)}</div>;
}

const FRAMES = 30, ACROSS = 6, SIZE = 360;
let sheet: HTMLImageElement | undefined;
/** Baseline's face while it speaks: 30 frames, ten a second, one slow blink. */
export function Eyes({ moving }: { moving: boolean }) {
  if (!sheet) { sheet = new Image(); sheet.src = eyes; }
  const ready = useRef(sheet.complete);
  return <Canvas animate={moving || !ready.current} draw={(c, w, h, s) => {
    if (!sheet!.complete || !sheet!.naturalWidth) return;
    const f = moving ? Math.floor(s * 10) % FRAMES : 0;
    c.drawImage(sheet!, (f % ACROSS) * SIZE, Math.floor(f / ACROSS) * SIZE, SIZE, SIZE, 0, 0, w, h);
  }} />;
}
