import { store } from '../data/store';
import { Helpline } from '../ui/Helpline';
import { Btn, IconBtn, Screen } from '../ui/parts';
import { back, go } from '../ui/router';

const RULES = [
  ['There is no score.', 'Baseline shows what you answered. It never tells you what that means about you.'],
  ['You can always stop.', 'Skip a statement, pause, or leave. Nothing resets and nobody keeps count of missed days.'],
  ['It stays on this phone.', 'No account. You can export or delete everything at any time.'],
  ['It is not treatment.', 'If you are struggling, a person will help more than an app can.'],
] as const;

export const Rules = () => <Screen title="Before you begin" left={<IconBtn icon="back" label="Back" onClick={() => back('')} />}
  foot={<Btn fill onClick={() => { store.settings({ onboarded: true }); go('home', true); }}>I understand</Btn>}>
  <h1 className="t-statement c-heat gap-t">Before you begin</h1>
  <div className="points">{RULES.map(([a, b]) => <div key={a}><h2 className="t-heading c-signal">{a}</h2><p className="t-body">{b}</p></div>)}</div>
  <Helpline />
</Screen>;
