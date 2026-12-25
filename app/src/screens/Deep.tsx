import { useState } from 'react';
import { chooseQuestions, questionById } from '../content/reflections';
import { getState, newId, store, useStore } from '../data/store';
import type { EntryCategory, Reflection, ReflectionItem } from '../domain/types';
import { CategoryPick } from '../ui/CategoryPick';
import { Depth } from '../ui/graphics';
import { longDay } from '../ui/hooks';
import { Btn, Chip, IconBtn, Screen, TextBtn, Toggle } from '../ui/parts';
import { back, exit, go } from '../ui/router';
import { Playback, RecordButton, VoiceField } from '../ui/Voice';
import { Missing } from './Missing';

const written = (i: ReflectionItem) => Boolean(i.text.trim() || i.audioId);
const unfinished = (list: Reflection[]) => list.filter((r) => r.medium === 'app' && r.finishedAt === null).sort((a, b) => b.startedAt - a.startedAt)[0];

export function DeepIntro() {
  const draft = useStore((s) => unfinished(s.reflections)), hasJournal = useStore((s) => s.settings.hasJournal);
  return <Screen title="Deep Reflection" left={<IconBtn icon="close" label="Close" onClick={exit} />} className="deep-intro"
    foot={<><Btn fill onClick={() => go('deep/write')}>{draft ? `Continue from ${longDay(draft.startedAt)}` : 'Write here'}</Btn><Btn fill onClick={() => go(hasJournal ? 'paper/page' : 'paper')}>Write on paper</Btn></>}>
    <div className="hero"><Depth w={390} h={448} cx={172} cy={250} r0={74} n={16} gap={19} ex={9} ey={-4} nodes={[[0, 60], [0, 200], [0, 300], [3, 250, 1], [5, 345, 1]]} /></div>
    <h1 className="t-statement c-heat">Take your time with this one.</h1>
    <p className="t-body lead">Six questions, here or in a notebook. Writing by hand is slower, and that can help. Nothing has to turn out positive.</p>
  </Screen>;
}

const begin = (): Reflection => unfinished(getState().reflections) ?? {
  id: newId(), medium: 'app', startedAt: Date.now(), finishedAt: null, position: 0,
  items: chooseQuestions(getState().reflections).map((q) => ({ questionId: q.id, text: '' })),
};

export function DeepWrite() {
  const [r, set] = useState(begin), hasJournal = useStore((s) => s.settings.hasJournal);
  /* Saved on every change, so leaving halfway loses nothing. A reflection with nothing in it is not kept. */
  const update = (next: Reflection) => { set(next); if (next.items.some(written) || getState().reflections.some((x) => x.id === next.id)) store.reflection(next); };
  if (r.position >= r.items.length) return <DeepKeep r={r} onBack={() => update({ ...r, position: r.items.length - 1 })} />;

  const item = r.items[r.position]!, q = questionById(item.questionId), n = r.position + 1, total = r.items.length;
  const edit = (patch: Partial<ReflectionItem>) => update({ ...r, items: r.items.map((x, i) => (i === r.position ? { ...x, ...patch } : x)) });
  const move = (position: number) => update({ ...r, position });
  const prompt = (p: string) => {
    edit({ text: `${item.text.trimEnd()}${item.text.trim() ? '\n' : ''}${p} ` });
    const field = document.querySelector<HTMLTextAreaElement>('textarea.voice');
    field?.focus(); requestAnimationFrame(() => field?.setSelectionRange(field.value.length, field.value.length));
  };
  return <Screen key={q.id} title={`Question ${n} of ${total}`} className="deep-q" left={<IconBtn icon="close" label="Close. What you wrote is saved." onClick={exit} />}
    right={<span className="row"><TextBtn onClick={() => go(hasJournal ? 'paper/page' : 'paper')}>Use paper</TextBtn><TextBtn onClick={() => move(n)}>Skip</TextBtn></span>}
    field={<Depth className="corner" w={170} h={150} cx={88} cy={78} r0={22} n={6} gap={10} ex={4} ey={-1} nodes={Array.from({ length: n }, (_, i) => (i === n - 1 ? [i, 210, 1] : [i, 90 + i * 60]))} />}
    foot={<><p className="t-label c-muted">Or start from a prompt</p><div className="chips">{q.prompts.map((p) => <Chip key={p} onClick={() => prompt(p)}>{p}</Chip>)}</div>
      <div className="row g3 voice-row">{!item.audioId && <RecordButton onRecorded={(audioId) => { set((now) => { const next = { ...now, items: now.items.map((x) => (x.questionId === q.id ? { ...x, audioId } : x)) }; store.reflection(next); return next; }); }} />}<Btn fill onClick={() => move(n)}>{n === total ? 'Finish' : 'Next'}</Btn></div></>}>
    <p className="t-data count-row">{n} of {total}{r.position > 0 && <TextBtn onClick={() => move(r.position - 1)}>Previous</TextBtn>}</p>
    <h1 className="t-title c-heat question">{q.text}</h1>
    <VoiceField label={q.text} value={item.text} placeholder="Write as much or as little as you like" onChange={(text) => edit({ text })} />
    {item.audioId && <Playback id={item.audioId} onRemove={() => { const old = item.audioId!; edit({ audioId: undefined }); store.removeAudio(old); }} />}
  </Screen>;
}

function DeepKeep({ r, onBack }: { r: Reflection; onBack: () => void }) {
  const items = r.items.filter(written);
  const [keep, setKeep] = useState<Record<string, boolean>>(() => Object.fromEntries(items.map((i) => [i.questionId, questionById(i.questionId).keep])));
  const [kind, setKind] = useState<Record<string, EntryCategory>>(() => Object.fromEntries(items.map((i) => [i.questionId, questionById(i.questionId).keepAs])));
  const chosen = items.filter((i) => keep[i.questionId]);
  const done = () => {
    const now = Date.now();
    chosen.forEach((i, n) => store.entry({ id: newId(), createdAt: now - n, updatedAt: now, category: kind[i.questionId]!, text: i.text.trim(), audioId: i.audioId, source: 'reflection', offerInReset: true }));
    if (items.length) store.reflection({ ...r, finishedAt: now });
    exit();
  };
  if (!items.length) return <Screen title="Finished" foot={<><Btn fill icon={null} onClick={exit}>Close</Btn><Btn onClick={() => go('paper')}>Try it on paper</Btn></>}>
    <h1 className="t-statement c-heat gap-t">Nothing written this time.</h1><p className="t-body lead">That’s fine. The questions will be here whenever you want them.</p></Screen>;
  return <Screen title="What would you like to keep?" left={<IconBtn icon="back" label="Back to the questions" onClick={onBack} />} foot={<Btn fill onClick={done}>{chosen.length ? `Keep ${chosen.length} in my archive` : 'Finish without keeping'}</Btn>}>
    <h1 className="t-title c-heat">What would you like to keep?</h1>
    <p className="t-body lead">Anything you keep goes into your archive, in your words. The rest stays with this reflection.</p>
    <ul className="keep">{items.map((i) => { const id = i.questionId, on = keep[id]!; return <li key={id}>
      <div><CategoryPick value={kind[id]!} lit={on} onChange={(c) => setKind({ ...kind, [id]: c })} />{i.text.trim() && <p className="t-voice c-voice">{i.text.trim()}</p>}{i.audioId && <Playback id={i.audioId} />}</div>
      <Toggle on={on} label={`Keep: ${i.text.slice(0, 60) || 'your recording'}`} onChange={(v) => setKeep({ ...keep, [id]: v })} /></li>; })}</ul>
  </Screen>;
}

export function ReflectionView({ id }: { id: string }) {
  const r = useStore((s) => s.reflections.find((x) => x.id === id));
  if (!r) return <Missing />;
  return <Screen title="Reflection" left={<IconBtn icon="back" label="Back" onClick={() => back('insights')} />}>
    <h1 className="t-title c-heat">What you wrote on {longDay(r.startedAt)}</h1>
    <ul className="answers">{r.items.filter(written).map((i) => <li key={i.questionId}><h2 className="t-heading c-heat">{questionById(i.questionId).text}</h2>{i.text.trim() && <p className="t-voice c-voice">{i.text.trim()}</p>}{i.audioId && <Playback id={i.audioId} />}</li>)}</ul>
  </Screen>;
}
