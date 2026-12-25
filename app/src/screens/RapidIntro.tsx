import { useStore } from '../data/store';
import { Canvas } from '../ui/Canvas';
import { horizon } from '../ui/draw';
import { Pointer } from '../ui/graphics';
import { inWords } from '../ui/hooks';
import { Btn, IconBtn, Screen } from '../ui/parts';
import { back, go } from '../ui/router';

export function RapidIntro() {
  const { statementsPerSession: n, buttonsOnly } = useStore((s) => s.settings);
  return <Screen title="Rapid Response" left={<IconBtn icon="back" label="Back" onClick={() => back()} />} foot={<Btn fill onClick={() => go('rapid/run', true)}>Start</Btn>}>
    <h1 className="t-statement c-heat gap-t">Answer before you explain it to yourself.</h1>
    <p className="t-body intro">{inWords(n)} statements, one at a time. {buttonsOnly ? 'Use the buttons.' : 'Swipe, or use the buttons.'} Skip any you like.</p>
    <div className="compass" aria-hidden="true">
      <Canvas draw={(c, w, h) => horizon(c, w, h, { top: h * 0.34, bottom: h * 0.66, reach: 0.5, n: 11 })} />
      <div className="t-key c-signal"><span><Pointer to="no" />No</span><span className="down">Unsure<Pointer to="unsure" /></span><span>Yes<Pointer to="yes" /></span></div>
    </div>
    <div className="grow" />
    <p className="t-label c-muted">Baseline notes how long each answer takes. Fast or slow says nothing about whether it is true.</p>
  </Screen>;
}
