import { useEffect, useMemo, useState } from 'react';
import { actions, feelings } from '../content/reset';
import { needsAPerson } from '../content/care';
import { store, useStore } from '../data/store';
import { relatedEvidence } from '../domain/evidence';
import { Canvas } from '../ui/Canvas';
import { clamp, settle } from '../ui/draw';
import { Glyph } from '../ui/graphics';
import { Helpline } from '../ui/Helpline';
import { longDay, useStill } from '../ui/hooks';
import { Btn, Chip, IconBtn, Screen, TextBtn } from '../ui/parts';
import { back, exit, go } from '../ui/router';
import { Playback, VoiceField } from '../ui/Voice';

/** Four steps. The thought lives only in memory and is gone when this closes. */
export function Reset({ step }: { step: number }) {
  const [thought, setThought] = useState(''), [feeling, setFeeling] = useState<string | null>(null), [n, setN] = useState(0), [action, setAction] = useState<string | null>(null), [own, setOwn] = useState('');
  const entries = useStore((s) => s.entries), still = useStill(), said = thought.trim();
  const evidence = useMemo(() => relatedEvidence(said, entries), [said, entries]), shown = evidence[n % (evidence.length || 1)];
  useEffect(() => { if (step === 2 && !said) go('reset', true); }, [step, said]);
  const care = needsAPerson(thought) && <div className="care" role="status"><p className="t-body">This sounds like a lot to carry alone. If you might hurt yourself, please talk to a person now. If you’re in danger, call your local emergency number.</p><Helpline /></div>;
  const Back = <IconBtn icon="back" label="Back" onClick={() => back('reset')} />;

  if (step === 2 && said) return <Screen key="2" title="Look at the evidence" left={Back} right={<TextBtn onClick={() => go('reset/3')}>Skip</TextBtn>} foot={<>{evidence.length > 1 && <Btn onClick={() => setN(n + 1)}>Show me another</Btn>}<Btn fill onClick={() => go('reset/3')}>Continue</Btn></>}>
    <h1 className="t-title c-heat gap-t">{shown ? 'A thought and a record are different things.' : 'A thought and a fact are different things.'}</h1>
    <div className="ruled"><p className="t-label c-signal">The thought says</p><p className="t-voice-l c-voice">{said}</p></div>
    {shown ? <><div className="record" aria-live="polite"><p className="t-label c-signal">You wrote this on {longDay(shown.createdAt)}</p>{shown.text && <p className="t-voice-l c-voice">{shown.text}</p>}{shown.audioId && <Playback key={shown.id} id={shown.audioId} />}</div><p className="t-body">Do they fit together? They don’t have to.</p></>
      : <div className="record"><p className="t-label c-signal">Your archive is empty, so ask yourself</p><p className="t-heading c-heat">What happened, as a camera would have seen it?</p><p className="t-heading c-heat">Which part is what happened, and which part is how it feels?</p><p className="t-heading c-heat">What would you say to a friend who told you this?</p></div>}
    {care}
  </Screen>;

  if (step === 3) return <Screen key="3" title="Follow the point" className="settle" left={<IconBtn icon="close" label="Close" onClick={exit} />} right={<TextBtn onClick={() => go('reset/4')}>Skip</TextBtn>} foot={<Btn onClick={() => go('reset/4')}>Continue</Btn>}>
    <h1 className="t-title c-heat">Follow the point</h1>
    <Canvas animate={!still} draw={(c, w, h, s) => settle(c, w, h, { calm: still ? 0.9 : clamp(s / 60), t: still ? 1 : s + 1 })} />
    <p className="t-body">{still ? 'Move your eyes slowly along the middle line and back again, for as long as you like.' : 'The lines settle in about a minute. Stay longer, or leave sooner.'}</p>
  </Screen>;

  if (step === 4) return <Screen key="4" title="One small thing" left={Back} foot={<Btn fill onClick={() => { store.reset(); exit(); }}>Finish</Btn>}>
    <h1 className="t-title c-heat gap-t">What would help in the next ten minutes?</h1>
    <div className="rows tall" role="group" aria-label="Choose one, or none">{actions.map((a) => <button type="button" className="li" aria-pressed={a === action} key={a} onClick={() => { setAction(a === action ? null : a); }}><span className={`t-heading ${a === action ? 'c-heat' : ''}`}>{a}</span><Glyph kind={a === action ? 'mark' : 'no'} size={24} /></button>)}
      <label className="li"><input className="t-voice" aria-label="Something else" placeholder="Something else" value={own} onFocus={() => setAction('own')} onChange={(e) => setOwn(e.target.value)} /><Glyph kind={action === 'own' ? 'mark' : 'no'} size={24} /></label></div>
    <Helpline>I need more help than this</Helpline>
  </Screen>;

  return <Screen key="1" title="Reset" left={<IconBtn icon="close" label="Close" onClick={exit} />} foot={<Btn fill onClick={() => go(said ? 'reset/2' : 'reset/3')}>{said ? 'Look at it' : 'Go straight to the pause'}</Btn>}>
    <h1 className="t-title c-heat gap-t">What is the thought?</h1>
    <div className="underlined"><VoiceField label="The thought" placeholder="Exactly as it sounds" value={thought} onChange={(t) => { setThought(t); setN(0); }} /></div>
    <p className="t-label c-muted">This isn’t saved. It’s gone when you close Reset.</p>
    {care}
    <h2 className="t-heading c-heat sub">What comes with it?</h2>
    <div className="chips wrap">{feelings.map(([f]) => <Chip key={f} on={f === feeling} onClick={() => setFeeling(f === feeling ? null : f)}>{f}</Chip>)}</div>
    <p className="t-body lead" aria-live="polite">{feelings.find(([f]) => f === feeling)?.[1]}</p>
  </Screen>;
}
