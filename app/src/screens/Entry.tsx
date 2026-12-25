import { useState } from 'react';
import { entryCategories } from '../content/reflections';
import { statementById, statements } from '../content/statements';
import { newId, store, useStore } from '../data/store';
import { latestAnswer } from '../domain/stats';
import type { EntryCategory } from '../domain/types';
import { categoryIds } from '../ui/CategoryPick';
import { Glyph, Icon } from '../ui/graphics';
import { day } from '../ui/hooks';
import { Btn, Chip, Confirm, IconBtn, Screen, Tag, TextBtn, Toggle } from '../ui/parts';
import { back, go } from '../ui/router';
import { Playback, VoiceField } from '../ui/Voice';
import { Missing } from './Missing';

export function EntryView({ id }: { id: string }) {
  const entry = useStore((s) => s.entries.find((e) => e.id === id)), sessions = useStore((s) => s.sessions), [asking, ask] = useState(false);
  if (!entry) return <Missing />;
  const linked = entry.statementId ? statementById(entry.statementId) : undefined, answer = linked && latestAnswer(sessions, linked.id);
  return <Screen title="Entry" left={<IconBtn icon="back" label="Back" onClick={() => back('archive')} />} right={<TextBtn onClick={() => go(`entry/${id}/edit`)}>Edit</TextBtn>}>
    <h1 className="row g3 gap-t"><span className="t-data">{day(entry.createdAt, true)}</span><Tag lit>{entryCategories[entry.category].name}</Tag></h1>
    {entry.text && <p className="t-voice-l c-voice said">{entry.text}</p>}{entry.audioId && <Playback id={entry.audioId} />}
    {linked && <div className="tl linked"><div><p className="t-label c-muted">You linked this to a statement</p><p className="t-heading c-heat">{linked.text}</p>{answer && <p className="row g2 t-label"><Glyph kind={answer.answer} />You answered {answer.answer} on {day(answer.at)}</p>}</div></div>}
    <div className="grow" />
    <div className="rows"><div className="li"><span>Offer this back to me in Reset</span><Toggle on={entry.offerInReset} label="Offer this back to me in Reset" onChange={(offerInReset) => store.entry({ ...entry, offerInReset })} /></div>
      <button type="button" className="li" onClick={() => go(`entry/${id}/link`)}><span>{linked ? 'Link another statement' : 'Link a statement'}</span><Icon name="next" /></button>
      <button type="button" className="li c-signal" onClick={() => ask(true)}>Delete this entry</button></div>
    {asking && <Confirm title="Delete this entry?" text="It will be gone from this phone for good." no="Keep it" yes="Delete" onNo={() => ask(false)} onYes={() => { back('archive'); store.removeEntry(id); }} />}
  </Screen>;
}

const toInput = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function EditEntry({ id, statementId }: { id?: string; statementId?: number }) {
  const existing = useStore((s) => s.entries.find((e) => e.id === id)), statement = statementId ? statementById(statementId) : undefined;
  const [text, setText] = useState(existing?.text ?? ''), [category, setCategory] = useState<EntryCategory>(existing?.category ?? (statement ? { worth: 'strength', impostor: 'accomplishment', gratitude: 'moment', negative: 'insight', relationships: 'connection', purpose: 'forward', resilience: 'overcome', life: 'overcome' }[statement.category] as EntryCategory : 'accomplishment')), [date, setDate] = useState(toInput(existing?.createdAt ?? Date.now()));
  const [leaving, setLeaving] = useState(false);
  if (id && !existing) return <Missing />;
  const today = toInput(Date.now()), ready = Boolean(text.trim() || existing?.audioId), changed = text !== (existing?.text ?? '');
  const save = () => {
    const now = Date.now(), before = existing?.createdAt ?? now;
    const createdAt = !date || date === toInput(before) ? before : date === today ? now : new Date(`${date}T12:00`).getTime();
    store.entry({ id: existing?.id ?? newId(), source: 'manual', offerInReset: true, statementId, ...existing, text: text.trim(), category, createdAt, updatedAt: now });
    back('archive');
  };
  return <Screen title={id ? 'Edit entry' : 'New entry'} left={<IconBtn icon="close" label="Close" onClick={() => (changed && text.trim() ? setLeaving(true) : back('archive'))} />} foot={<Btn fill icon={null} disabled={!ready} onClick={save}>Save</Btn>}>
    {statement?.followUp && <div className="gap-t about"><p className="t-label c-muted">You answered yes to</p><p className="t-body">{statement.text}</p></div>}
    <h1 className={`t-title c-heat ${statement?.followUp ? '' : 'gap-t'}`}>{statement?.followUp ?? (id ? 'Edit entry' : 'What would you like to remember?')}</h1>
    <div className="underlined"><VoiceField label="Your entry" placeholder="In your own words" value={text} onChange={setText} /></div>
    <h2 className="t-heading c-heat sub">What kind of thing is it?</h2>
    <div className="chips wrap">{categoryIds.map((c) => <Chip key={c} on={c === category} onClick={() => setCategory(c)}>{entryCategories[c].name}</Chip>)}</div>
    <label className="li date"><span>When it happened</span><input type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
    {leaving && <Confirm title="Leave without saving?" text="What you wrote here will be lost." no="Keep writing" yes="Leave" onNo={() => setLeaving(false)} onYes={() => back('archive')} />}
  </Screen>;
}

export function LinkStatement({ id }: { id: string }) {
  const entry = useStore((s) => s.entries.find((e) => e.id === id)), [query, setQuery] = useState('');
  if (!entry) return <Missing />;
  const pick = (statementId?: number) => { store.entry({ ...entry, statementId }); back(`entry/${id}`); };
  const low = query.trim().toLowerCase().replace(/'/g, '’'), found = statements.filter((s) => s.text.toLowerCase().replace(/'/g, '’').includes(low));
  return <Screen title="Link a statement" left={<IconBtn icon="back" label="Back" onClick={() => back(`entry/${id}`)} />} right={entry.statementId ? <TextBtn onClick={() => pick(undefined)}>Remove link</TextBtn> : undefined}>
    <h1 className="t-title c-heat">Which statement does this answer?</h1>
    <label className="inp"><Icon name="search" /><input type="search" className="t-body" aria-label="Search statements" placeholder={`Search ${statements.length} statements`} value={query} onChange={(e) => setQuery(e.target.value)} /></label>
    {found.length ? <div className="rows">{found.map((s) => <button type="button" className="li" key={s.id} aria-pressed={s.id === entry.statementId} onClick={() => pick(s.id)}><span>{s.text}</span>{s.id === entry.statementId && <Icon name="check" />}</button>)}</div> : <p className="t-body lead">Nothing matches. Try another word.</p>}
  </Screen>;
}
