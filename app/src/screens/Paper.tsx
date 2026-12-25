import { useEffect, useRef, useState } from 'react';
import { pageParts } from '../content/journal';
import { journalPdf } from '../data/pagePdf';
import { handOver, newId, store } from '../data/store';
import type { EntryCategory } from '../domain/types';
import { CategoryPick } from '../ui/CategoryPick';
import { Depth, NotebookEdges } from '../ui/graphics';
import { longDay, useAwake } from '../ui/hooks';
import { Btn, IconBtn, Screen, TextBtn } from '../ui/parts';
import { back, exit, go } from '../ui/router';
import { VoiceField } from '../ui/Voice';

const Back = () => <IconBtn icon="back" label="Back" onClick={() => back('deep')} />;

export const PaperWhy = () => <Screen title="Write on paper" left={<Back />} foot={<><Btn fill onClick={() => go('paper/book')}>Set up my journal</Btn><Btn onClick={() => { store.settings({ hasJournal: true }); go('paper/page'); }}>I already have one</Btn></>}>
  <h1 className="t-statement c-heat gap-t">Some things are easier to put on paper.</h1>
  <p className="t-body lead">If you’d rather not type this into a phone, don’t. A notebook is a very good place for it.</p>
  <div className="points">{([['It slows you down.', 'Your hand is slower than your thoughts, so you have to choose what matters.'], ['Nobody else is there.', 'No screen, no notifications. You can write the sentence you would never send.'], ['It becomes a record.', 'Months from now you can turn back and read who you were today.']] as const).map(([a, b]) => <div key={a}><h2 className="t-heading c-signal">{a}</h2><p className="t-body">{b}</p></div>)}</div>
</Screen>;

export const PaperBook = () => <Screen title="Set up your journal" left={<Back />} foot={<Btn fill onClick={() => { store.settings({ hasJournal: true }); go('paper/page'); }}>See the page</Btn>}>
  <h1 className="t-title c-heat gap-t">Set up your journal</h1><p className="t-body lead">Any notebook works. Give it three places.</p>
  {([['first', 'First page: your baseline', 'Five things that are true about you on an ordinary day.'], ['middle', 'Middle: one page each time', 'The same five parts, whenever you reflect. Leave the left side empty for later thoughts.'], ['last', 'From the back: evidence', 'One line for each thing you did, noticed or got through. Add to it any time.']] as const).map(([k, a, b]) => <div className="book" key={k}><NotebookEdges part={k} /><div><h2 className="t-heading c-signal">{a}</h2><p className="t-body">{b}</p></div></div>)}
  <p className="t-body book-end">Once a week is plenty. When a hard day comes, open it from the back.</p>
</Screen>;

export const PaperPage = () => <Screen title="Your page, in five parts" left={<Back />} right={<TextBtn onClick={() => go('paper/book')}>Journal setup</TextBtn>} foot={<><Btn fill onClick={() => go('paper/write')}>Write it with me</Btn><Btn onClick={() => void handOver(journalPdf())}>Save the page as a PDF</Btn></>}>
  <h1 className="t-title c-heat gap-t">Your page, in five parts</h1><p className="t-body lead">Copy the headings. The lines are only examples.</p>
  <ol className="sheet">{pageParts.map((p, i) => <li className="part" key={p.title}><span className="no" aria-hidden="true">{i + 1}</span><div><h2>{p.title}</h2><p className="t-voice">{i === 0 ? `${longDay(Date.now())}. ${p.example}` : p.example}</p></div></li>)}</ol>
  <p className="t-label c-muted">Part 4 doesn’t have to win against part 3. It only has to be on the page.</p>
</Screen>;

export function PaperWrite() {
  const [step, setStep] = useState(0), [line, setLine] = useState(''), [kind, setKind] = useState<EntryCategory>('accomplishment'), started = useRef(Date.now()), saved = useRef(false);
  useAwake();
  const ended = step >= pageParts.length;
  useEffect(() => { if (!ended || saved.current) return; saved.current = true; store.reflection({ id: newId(), medium: 'paper', startedAt: started.current, finishedAt: Date.now(), position: 0, items: [] }); }, [ended]);
  if (ended) return <Screen key="end" title="That page is yours" right={<IconBtn icon="close" label="Close" onClick={exit} />} foot={<><Btn fill disabled={!line.trim()} onClick={() => { const now = Date.now(); store.entry({ id: newId(), createdAt: now, updatedAt: now, category: kind, text: line.trim(), source: 'paper', offerInReset: true }); exit(); }}>Keep this line</Btn><Btn icon={null} onClick={exit}>Close without keeping</Btn></>}>
    <h1 className="t-statement c-heat gap-t">That page is yours.</h1><p className="t-body lead">Baseline saves only that you wrote on {longDay(started.current)}. What you wrote stays in the notebook.</p>
    <div className="ruled"><h2 className="t-heading c-signal">Want to keep one line here?</h2><p className="t-body lead">Copy it from part 4, and Reset can show it to you on a harder day.</p>
      <div className="underlined"><VoiceField label="One line from your page" placeholder="One line, as you wrote it" value={line} onChange={setLine} /></div>{line.trim() && <CategoryPick value={kind} onChange={setKind} />}</div>
  </Screen>;
  const p = pageParts[step]!, n = step + 1;
  return <Screen key={step} title={p.title} left={step ? <IconBtn icon="back" label="Previous part" onClick={() => setStep(step - 1)} /> : <IconBtn icon="close" label="Close" onClick={() => back('deep')} />} right={<TextBtn onClick={() => setStep(n)}>Skip</TextBtn>}
    field={<Depth className="corner" w={170} h={150} cx={88} cy={78} r0={22} n={6} gap={10} ex={4} ey={-1} nodes={Array.from({ length: n }, (_, i) => (i === n - 1 ? [i, 300, 1] : [i, 90 + i * 60]))} />}
    foot={<><p className="t-label c-muted">The screen stays on while you write.</p><Btn fill onClick={() => setStep(n)}>I’ve written it</Btn></>}>
    <p className="t-data count-row">Part {n} of {pageParts.length}, on paper</p>
    <h1 className="t-statement c-heat question">{p.title}</h1><p className="t-body">{p.instruction}</p>
    <div className="ruled"><p className="t-label c-muted">If you’re stuck, start with</p>{p.starters.map((s) => <p className="t-heading c-signal starter" key={s}>{s}</p>)}</div>
  </Screen>;
}
