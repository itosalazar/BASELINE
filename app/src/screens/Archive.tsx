import { useMemo, useState } from 'react';
import { entryCategories } from '../content/reflections';
import { useStore } from '../data/store';
import type { EntryCategory } from '../domain/types';
import { categoryIds } from '../ui/CategoryPick';
import { Icon } from '../ui/graphics';
import { day, plural } from '../ui/hooks';
import { Btn, Chip, IconBtn, Screen, Tag } from '../ui/parts';
import { go } from '../ui/router';

/* Remembered while the app is open, so coming back from an entry keeps your place. */
let memory: { query: string; category: EntryCategory | null } = { query: '', category: null };
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'");

export function Archive() {
  const entries = useStore((s) => s.entries), [filter, setFilter] = useState(memory);
  const update = (f: typeof memory) => { memory = f; setFilter(f); };
  const { query } = filter, present = categoryIds.filter((c) => entries.some((e) => e.category === c)), category = present.includes(filter.category!) ? filter.category : null;
  const shown = useMemo(() => entries.filter((e) => (!category || e.category === category) && fold(e.text).includes(fold(query.trim()))).sort((a, b) => b.createdAt - a.createdAt), [entries, category, query]);
  const thisYear = new Date().getFullYear();
  if (!entries.length) return <Screen title="Your evidence" tabs="archive" left={<h1 className="t-title c-heat pad">Your evidence</h1>}>
    <div className="empty"><p className="t-statement c-heat">Nothing here yet.</p><p className="t-body lead">This is where you keep what you did, noticed or got through. It only ever holds what you write yourself, and Reset can show it back to you on a harder day.</p><Btn fill icon="plus" onClick={() => go('new')}>Add the first one</Btn></div></Screen>;
  return <Screen title="Your evidence" tabs="archive" left={<h1 className="t-title c-heat pad">Your evidence</h1>} right={<IconBtn icon="plus" label="Add an entry" onClick={() => go('new')} />}>
    <label className="inp"><Icon name="search" /><input type="search" className="t-body" aria-label="Search your entries" placeholder={`Search ${entries.length} ${plural(entries.length, 'entry', 'entries')}`} value={query} onChange={(e) => update({ ...filter, query: e.target.value })} /></label>
    <div className="chips" role="group" aria-label="Filter by category"><Chip on={!category} onClick={() => update({ ...filter, category: null })}>All</Chip>{present.map((c) => <Chip key={c} on={c === category} onClick={() => update({ ...filter, category: c })}>{entryCategories[c].plural}</Chip>)}</div>
    <p className="sr" role="status">{shown.length} {plural(shown.length, 'entry', 'entries')}</p>
    {shown.length ? <ol className="tl">{shown.map((e) => <li key={e.id}><button type="button" onClick={() => go(`entry/${e.id}`)}><span className="row g3"><span className="t-data">{day(e.createdAt, new Date(e.createdAt).getFullYear() !== thisYear)}</span><Tag>{entryCategories[e.category].name}</Tag></span><span className="t-voice c-voice clamp">{e.text || 'A recording'}</span></button></li>)}</ol>
      : <p className="t-body lead">Nothing matches{query.trim() && ` “${query.trim()}”`}. Try another word{category && ', or look in All'}.</p>}
  </Screen>;
}
