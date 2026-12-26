import { useSyncExternalStore } from 'react';
import { defaultSettings, type Entry, type Reflection, type ResetRecord, type Session, type Settings } from '../domain/types';
import { defaultLoud, type Loud, type OwnPhrase } from '../domain/daily';
import { db, type AudioClip } from './db';

/* Everything the app knows, held in memory and written through to this device. Nothing is ever sent anywhere. */
export interface State {
  ready: boolean;
  /** true when the browser refuses to store data, so the person can be told plainly */
  unsaved: boolean;
  settings: Settings;
  sessions: Session[];
  entries: Entry[];
  reflections: Reflection[];
  resets: ResetRecord[];
  loud: Loud;
}
const empty = (): State => ({ ready: false, unsaved: false, settings: defaultSettings, sessions: [], entries: [], reflections: [], resets: [], loud: defaultLoud });
let state = empty();
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useStore = <T>(pick: (s: State) => T): T => useSyncExternalStore(subscribe, () => pick(state));
export const getState = () => state;

const write = (job: Promise<unknown>) => job.catch((e) => { console.error('Could not save', e); set({ unsaved: true }); });
const upsert = <T extends { id: string }>(list: T[], item: T) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item]);
export const newId = () => crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

export const store = {
  async load() {
    try {
      const [sessions, entries, reflections, resets, settings, loud] = await Promise.all([db.all('sessions'), db.all('entries'), db.all('reflections'), db.all('resets'), db.settings(), db.loud()]);
      set({ ready: true, sessions, entries, reflections, resets, settings: { ...defaultSettings, ...settings }, loud: { ...defaultLoud, ...loud } });
    } catch (e) { console.error('Could not open storage', e); set({ ready: true, unsaved: true }); }
  },
  settings(patch: Partial<Settings>) { const settings = { ...state.settings, ...patch }; set({ settings }); void write(db.saveSettings(settings)); },
  session(s: Session) { set({ sessions: upsert(state.sessions, s) }); void write(db.put('sessions', s)); },
  entry(e: Entry) { set({ entries: upsert(state.entries, e) }); void write(db.put('entries', e)); void navigator.storage?.persist?.().catch(() => false); },
  removeEntry(id: string) {
    const gone = state.entries.find((e) => e.id === id);
    set({ entries: state.entries.filter((e) => e.id !== id) });
    void write(db.remove('entries', id));
    if (gone?.audioId && !usesAudio(gone.audioId)) void write(db.remove('audio', gone.audioId));
  },
  reflection(r: Reflection) { set({ reflections: upsert(state.reflections, r) }); void write(db.put('reflections', r)); },
  reset() { const r = { id: newId(), at: Date.now() }; set({ resets: [...state.resets, r] }); void write(db.put('resets', r)); },
  loud(patch: Partial<Loud>) { const loud = { ...state.loud, ...patch }; set({ loud }); void write(db.saveLoud(loud)); },
  removeOwnPhrase(p: OwnPhrase) {
    const { own, favourites } = state.loud;
    store.loud({ own: own.filter((o) => o.key !== p.key), favourites: favourites.filter((k) => k !== p.key) });
    if (p.audioId) store.removeAudio(p.audioId);
  },
  async audio(clip: AudioClip) { await write(db.put('audio', clip)); },
  removeAudio(id: string) { if (!usesAudio(id)) void write(db.remove('audio', id)); },
  async deleteEverything() { await db.clear(); state = { ...empty(), ready: true }; listeners.forEach((l) => l()); },
};
const usesAudio = (id: string) => state.entries.some((e) => e.audioId === id) || state.loud.own.some((p) => p.audioId === id) || state.reflections.some((r) => r.items.some((i) => i.audioId === id));

/** One readable file with everything, recordings included. */
export async function exportFile(): Promise<File> {
  const clips = await db.all('audio').catch(() => []);
  const audio = clips.map(({ data, ...c }) => { let s = ''; for (const b of new Uint8Array(data)) s += String.fromCharCode(b); return { ...c, base64: btoa(s) }; });
  const { settings, sessions, entries, reflections, resets, loud } = state;
  const { statements } = await import('../content/statements'), { phrases } = await import('../content/phrases');
  const text = JSON.stringify({ app: 'Baseline', version: 1, exportedAt: new Date().toISOString(), settings, entries, reflections, sessions, resets, sayOutLoud: loud, audio, statements: statements.map(({ id, text }) => ({ id, text })), phrases }, null, 2);
  return new File([text], `baseline-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
}

/** Share sheet on phones, plain download elsewhere. */
export async function handOver(file: File) {
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
