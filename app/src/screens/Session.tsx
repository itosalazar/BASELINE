import { statementById } from '../content/statements';
import { useStore } from '../data/store';
import { answeredCount, latencies, median, tally } from '../domain/stats';
import { Glyph, SessionRing } from '../ui/graphics';
import { inWords, longDay, plural, secs } from '../ui/hooks';
import { Btn, IconBtn, Screen, TextBtn } from '../ui/parts';
import { back, exit, go } from '../ui/router';
import { Missing } from './Missing';

const kinds = [['yes', 'yes'], ['no', 'no'], ['unsure', 'unsure'], ['skipped', 'skipped']] as const;

export function Complete({ id }: { id: string }) {
  const session = useStore((s) => s.sessions.find((x) => x.id === id));
  if (!session) return <Missing />;
  const { responses } = session, n = answeredCount(responses), t = tally(responses), mid = median(latencies(responses));
  return <Screen title="Session" left={<span className="t-label c-body pad">{longDay(session.startedAt)}</span>} right={<IconBtn icon="close" label="Close" onClick={exit} />}
    foot={<><Btn fill icon="plus" onClick={() => go('new')}>Add to your archive</Btn><Btn onClick={() => go(`session/${id}/answers`)}>Look through answers</Btn></>}>
    <h1 className="t-title c-heat">{inWords(n)} {plural(n, 'statement')} answered.</h1>
    <SessionRing data={responses} />
    <div className="row between counts">{kinds.map(([k, name]) => <span className="row g2 t-label" key={k}><Glyph kind={k} />{t[k]} {name}</span>)}</div>
    <p className="t-label c-muted">Each spoke is one statement, clockwise from the top.{mid !== null && ` Longer spokes took longer to answer. Half took under ${secs(mid)}. That is an observation, not a grade.`}</p>
  </Screen>;
}

export function Answers({ id }: { id: string }) {
  const session = useStore((s) => s.sessions.find((x) => x.id === id));
  if (!session) return <Missing />;
  return <Screen title="Your answers" left={<IconBtn icon="back" label="Back" onClick={() => back()} />}>
    <h1 className="t-title c-heat">Your answers</h1>
    <p className="t-body lead">In the order you gave them, on {longDay(session.startedAt)}.</p>
    <ol className="answers">{session.responses.map((r) => {
      const s = statementById(r.statementId); if (!s) return null;
      return <li key={r.statementId}>
        <h2 className="t-heading c-heat">{s.text}</h2>
        <p className="row g2 t-label"><Glyph kind={r.answer ?? 'skipped'} />{{ yes: 'Yes', no: 'No', unsure: 'Unsure', skipped: 'Skipped' }[r.answer ?? 'skipped']}{r.answer && <span className="c-muted">{r.latencyMs === null ? 'not timed' : secs(r.latencyMs)}</span>}</p>
        {s.followUp && r.answer === 'yes' && <TextBtn link onClick={() => go(`new/${s.id}`)}>{s.followUp}</TextBtn>}
      </li>;
    })}</ol>
  </Screen>;
}
