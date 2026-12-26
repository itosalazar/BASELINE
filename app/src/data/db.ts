import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Loud } from '../domain/daily';
import type { Entry, Reflection, ResetRecord, Session, Settings } from '../domain/types';

export interface AudioClip { id: string; type: string; seconds: number; data: ArrayBuffer }
interface Schema extends DBSchema {
  sessions: { key: string; value: Session };
  entries: { key: string; value: Entry };
  reflections: { key: string; value: Reflection };
  resets: { key: string; value: ResetRecord };
  audio: { key: string; value: AudioClip };
  meta: { key: string; value: Settings | Loud };
}
export type Table = 'sessions' | 'entries' | 'reflections' | 'resets' | 'audio';
export const tables: Table[] = ['sessions', 'entries', 'reflections', 'resets', 'audio'];

let opening: Promise<IDBPDatabase<Schema>> | undefined;
const open = () => (opening ??= openDB<Schema>('baseline', 1, {
  upgrade(db) { tables.forEach((t) => db.createObjectStore(t, { keyPath: 'id' })); db.createObjectStore('meta'); },
}));

export const db = {
  async all<T extends Table>(table: T) { return (await open()).getAll(table) as Promise<Schema[T]['value'][]>; },
  async get<T extends Table>(table: T, id: string) { return (await open()).get(table, id) as Promise<Schema[T]['value'] | undefined>; },
  async put<T extends Table>(table: T, value: Schema[T]['value']) { await (await open()).put(table, value as never); },
  async remove(table: Table, id: string) { await (await open()).delete(table, id); },
  async settings() { return (await open()).get('meta', 'settings') as Promise<Settings | undefined>; },
  /* kept beside the settings, so nobody's database needs a new version */
  async loud() { return (await open()).get('meta', 'loud') as Promise<Loud | undefined>; },
  async saveLoud(l: Loud) { await (await open()).put('meta', l, 'loud'); },
  async saveSettings(s: Settings) { await (await open()).put('meta', s, 'settings'); },
  async clear() {
    const all = [...tables, 'meta'] as const, tx = (await open()).transaction(all, 'readwrite');
    await Promise.all([...all.map((t) => tx.objectStore(t).clear()), tx.done]);
  },
};
