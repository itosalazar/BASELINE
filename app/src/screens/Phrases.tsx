import { useEffect, useMemo, useRef, useState } from 'react';
import { needsAPerson } from '../content/care';
import { phrases, themeIds, themes, type ThemeId } from '../content/phrases';
import { getState, newId, store, useStore } from '../data/store';
import { toggleFavourite } from '../domain/daily';
import { Helpline } from '../ui/Helpline';
import { Icon } from '../ui/graphics';
import { plural } from '../ui/hooks';
import { Heart, lineFor } from '../ui/loud';
import { Btn, Chip, Confirm, IconBtn, Screen } from '../ui/parts';
import { back, go } from '../ui/router';
import { hush, speak, unlock, type Line } from '../ui/speaker';
import { Playback, RecordButton, VoiceField } from '../ui/Voice';
import { Missing } from './Missing';

type Filter = 'favourites' | 'own' | ThemeId;
/* Remembered while the app is open, so coming back keeps your place. */
let memory: { query: string; filter: Filter | null } = { query: '', filter: null };
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'");

export function Phrases() {
  const { favourites, own } = useStore((s) => s.loud), [view, setView] = useState(memory), [playing, setPlaying] = useState<string | null>(null);
  const update = (v: typeof memory) => { memory = v; setView(v); };
  const filter: Filter = view.filter && !(view.filter === 'own' && !own.length) ? view.filter : favourites.length ? 'favourites' : 'morning', query = fold(view.query.trim());
  /* The list under Favourites holds still while you are on it, so a heart tapped by mistake can be tapped back. */
  const [held, setHeld] = useState(favourites);
  const shown = useMemo<Line[]>(() => {
    const mine = own.map((o) => lineFor(o.key, own)!);
    if (query) return [...mine, ...phrases].filter((p) => fold(p.text).includes(query));
    if (filter === 'favourites') return held.flatMap((k) => lineFor(k, own) ?? []);
    return filter === 'own' ? mine : phrases.filter((p) => p.theme === filter);
  }, [filter, held, own, query]);
  useEffect(() => hush, []);
  const play = async (l: Line) => {
    if (playing === l.key) { hush(); setPlaying(null); return; }
    unlock(); setPlaying(l.key); await speak(l, 'baseline'); setPlaying((p) => (p === l.key ? null : p));
  };
  const total = phrases.length + own.length, pick = (f: Filter) => { setHeld(favourites); update({ query: '', filter: f }); };
  return <Screen title="Phrases" left={<IconBtn icon="back" label="Back" onClick={() => back('loud')} />} right={<IconBtn icon="plus" label="Write your own" onClick={() => go('phrases/new')} />}>
    <h1 className="t-title c-heat">Phrases</h1>
    <label className="inp"><Icon name="search" /><input type="search" className="t-body" aria-label="Search the phrases" placeholder={`Search ${total} phrases`} value={view.query} onChange={(e) => update({ ...view, query: e.target.value })} /></label>
    <div className="chips" role="group" aria-label="Show"><Chip on={!query && filter === 'favourites'} onClick={() => pick('favourites')}>Favourites</Chip>{own.length > 0 && <Chip on={!query && filter === 'own'} onClick={() => pick('own')}>Yours</Chip>}{themeIds.map((t) => <Chip key={t} on={!query && filter === t} onClick={() => pick(t)}>{themes[t]}</Chip>)}</div>
    <p className="sr" role="status">{shown.length} {plural(shown.length, 'phrase')}</p>
    {shown.length ? <ul className="rows phrases bank">{shown.map((l) => <li className="li" key={l.key}><button type="button" className="ib" aria-label={`${playing === l.key ? 'Stop' : 'Hear'}: ${l.text}`} onClick={() => void play(l)}><Icon name={playing === l.key ? 'stop' : 'play'} /></button>
      {l.own ? <button type="button" className="t-voice c-voice own" aria-label={`Edit: ${l.text}`} onClick={() => go(`phrases/${l.key}`)}>{l.text}</button> : <span>{l.text}</span>}<Heart line={l} /></li>)}</ul>
      : <p className="t-body lead">{query ? `Nothing matches “${view.query.trim()}”. Try another word, or write your own.` : 'No favourites yet. Tap a heart and that phrase joins your daily ten.'}</p>}
  </Screen>;
}

const starters = ['Today I will', 'I am allowed to', 'I can'];
export function OwnPhraseEdit({ id }: { id?: string }) {
  const existing = useStore((s) => s.loud.own.find((o) => o.key === id)), [text, setText] = useState(existing?.text ?? ''), [clip, setClip] = useState(existing?.audioId), [asking, ask] = useState(false), kept = useRef(false), latest = useRef(clip);
  latest.current = clip;
  /* A recording that was never saved with its phrase goes when the screen does. */
  useEffect(() => { kept.current = false; return () => { const c = latest.current; setTimeout(() => { if (!kept.current && c) store.removeAudio(c); }); }; }, []);
  if (id && !existing) return <Missing />;
  const said = text.trim();
  const save = () => {
    kept.current = true;
    const { loud } = getState(), phrase = { key: existing?.key ?? newId(), text: said, createdAt: existing?.createdAt ?? Date.now(), audioId: clip }, own = existing ? loud.own.map((o) => (o.key === phrase.key ? phrase : o)) : [...loud.own, phrase];
    store.loud({ own, ...(existing ? {} : toggleFavourite({ ...loud, own }, phrase.key)) });
    if (existing?.audioId && existing.audioId !== clip) store.removeAudio(existing.audioId);
    back('phrases');
  };
  return <Screen title={id ? 'Your phrase' : 'Write one of your own'} left={<IconBtn icon="close" label="Close" onClick={() => back('phrases')} />} foot={<Btn fill icon={id ? null : 'plus'} disabled={!said} onClick={save}>{id ? 'Save' : 'Add to my favourites'}</Btn>}>
    <h1 className="t-title c-heat gap-t">{id ? 'Your phrase' : 'Write one of your own'}</h1><p className="t-body">Short enough to say in one breath.</p>
    <div className="underlined"><VoiceField label="Your phrase" placeholder="In your own words" value={text} onChange={(t) => setText(t.replace(/\n/g, ' ').slice(0, 90))} /></div>
    {!said && <><p className="t-label c-muted start-from">Or start from</p><div className="chips">{starters.map((s) => <Chip key={s} onClick={() => { setText(`${s} `); document.querySelector<HTMLTextAreaElement>('textarea.voice')?.focus(); }}>{s}</Chip>)}</div></>}
    {needsAPerson(text) && <div className="care" role="status"><p className="t-body">This sounds like a lot to carry alone. If you might hurt yourself, please talk to a person now. If you’re in danger, call your local emergency number.</p><Helpline /></div>}
    <h2 className="t-heading c-heat sub">Hear it in your own voice</h2><p className="t-body">Record it once and that is what you’ll hear. Without a recording, your phone reads it if it can.</p>
    {clip ? <Playback key={clip} id={clip} onRemove={() => { if (clip !== existing?.audioId) store.removeAudio(clip); setClip(undefined); }} /> : <div className="row g3 record-row"><RecordButton label="Record your phrase" onRecorded={setClip} /></div>}
    {existing && <><div className="grow" /><div className="rows"><button type="button" className="li c-signal" onClick={() => ask(true)}>Delete this phrase</button></div></>}
    {asking && existing && <Confirm title="Delete this phrase?" text="It will be gone from this phone for good, with its recording." no="Keep it" yes="Delete" onNo={() => ask(false)} onYes={() => { kept.current = true; back('phrases'); store.removeOwnPhrase(existing); }} />}
  </Screen>;
}
