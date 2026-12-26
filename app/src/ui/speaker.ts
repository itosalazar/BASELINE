import voiceFile from '../assets/voice-baseline.bin?url';
import { db } from '../data/db';
import type { Loud } from '../domain/daily';
import { duck } from './pulse';

/* Baseline's voice. Every phrase is a recording that ships with the app, so it works offline and nothing is sent anywhere.
   How the files are made and laid out: tools/voice/make.py. */
export interface Line { key: string; text: string; own?: boolean; audioId?: string }
type Index = Record<string, [start: number, length: number, loudness: string]>;
interface Pack { index: Index; body: ArrayBuffer }
/** done: heard to the end. silent: there is nothing to play. blocked: the browser wants a tap first. stopped: something cut it off. */
export type Heard = 'done' | 'silent' | 'blocked' | 'stopped';

let pack: Promise<Pack> | null = null;
const get = () => {
  if (!pack) {
    pack = fetch(voiceFile).then(async (r) => {
      if (!r.ok) throw new Error(`Voice file: ${r.status}`);
      const all = await r.arrayBuffer(), n = new DataView(all).getUint32(0, true);
      return { index: JSON.parse(new TextDecoder().decode(new Uint8Array(all, 4, n))) as Index, body: all.slice(4 + n) };
    });
    pack.catch(() => { pack = null; });
  }
  return pack;
};
export const warmUp = (voice: Loud['voice']) => { if (voice !== 'none') void get().catch(() => {}); };

/* One element for everything: phones only let an element play by itself once a tap has started it. */
const el = new Audio();
/* `on` is true only while a phrase plays, so the end of the silent sound below is never taken for the end of a phrase. */
let on = false, finish: (h: Heard) => void = () => {}, loudness: string | null = null, talking = false;
el.addEventListener('ended', () => { if (on) finish('done'); });
el.addEventListener('error', () => { if (on) finish('silent'); });
el.addEventListener('pause', () => { if (on && !el.ended) finish('stopped'); });

function silence() {
  const n = 400, v = new DataView(new ArrayBuffer(44 + n)), s = (o: number, t: string) => [...t].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }));
}
/** Call from a tap, before the first phrase. */
export function unlock() { hush(); el.src = silence(); el.play().catch(() => {}); }

export function hush() { const f = finish; finish = () => {}; on = talking = false; duck(false); el.pause(); window.speechSynthesis?.cancel(); f('stopped'); }

/** 0 to 1, for the line on screen. Follows the recording itself. */
export function level() {
  if (!talking) return 0;
  if (!loudness) return 0.55 + 0.3 * Math.sin(performance.now() / 130);
  const at = el.currentTime * 20, i = Math.floor(at), n = (k: number) => Number(loudness![k] ?? 0) / 9;
  return n(i) + (n(i + 1) - n(i)) * (at - i);
}

export async function speak(line: Line, voice: Loud['voice']): Promise<Heard> {
  hush();
  if (voice === 'none') return 'silent';
  let stopped = false;
  finish = () => { stopped = true; };
  let clip: Blob | undefined, shape: string | null = null;
  try {
    if (line.audioId) { const c = await db.get('audio', line.audioId); if (c) clip = new Blob([c.data], { type: c.type }); }
    else if (!line.own) { const { index, body } = await get(), at = index[line.key]; if (at) { clip = new Blob([body.slice(at[0], at[0] + at[1])], { type: 'audio/mpeg' }); shape = at[2]; } }
  } catch { /* the words are still there */ }
  if (stopped) return 'stopped';
  if (!clip) return line.own ? phoneVoice(line.text) : 'silent';
  const url = URL.createObjectURL(clip);
  const heard = await new Promise<Heard>((ok) => {
    el.src = url; finish = ok; loudness = shape; on = talking = true; duck(true);
    el.play().catch((e: Error) => ok(e.name === 'NotAllowedError' ? 'blocked' : e.name === 'AbortError' ? 'stopped' : 'silent'));
  });
  URL.revokeObjectURL(url);
  if (heard !== 'stopped') { on = talking = false; duck(false); } /* stopped: something newer may already be playing */
  return heard;
}

/** A phrase the person wrote but didn't record. Only voices that live on the phone are used, never ones that send the text away. */
function phoneVoice(text: string): Promise<Heard> {
  const synth = window.speechSynthesis, voice = synth?.getVoices().filter((v) => v.localService && v.lang.startsWith((navigator.language || 'en').slice(0, 2))).sort((a, b) => Number(b.default) - Number(a.default))[0];
  if (!voice) return Promise.resolve('silent');
  return new Promise((done) => {
    const u = new SpeechSynthesisUtterance(text), late = setTimeout(() => finish('silent'), 1500 + text.length * 160);
    const mine = (h: Heard) => { clearTimeout(late); talking = false; duck(false); done(h); };
    u.voice = voice; u.lang = voice.lang; u.rate = 0.85; finish = mine; loudness = null;
    u.onstart = () => { if (finish === mine) { talking = true; duck(true); } }; u.onend = () => { if (finish === mine) mine('done'); }; u.onerror = () => { if (finish === mine) mine('silent'); };
    synth.speak(u);
  });
}
