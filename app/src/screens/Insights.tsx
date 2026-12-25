import { useState } from 'react';
import { categories, statementById } from '../content/statements';
import { useStore } from '../data/store';
import { answeredCount, byCategory, byMonth, latencies, median, pastSessions, repeats } from '../domain/stats';
import { Glyph, Icon, Node } from '../ui/graphics';
import { day, longDay, plural, secs } from '../ui/hooks';
import { Btn, Screen, TextBtn } from '../ui/parts';
import { go } from '../ui/router';

const FEW = 7;
export function Insights() {
  const all = useStore((s) => s.sessions), entries = useStore((s) => s.entries), reflections = useStore((s) => s.reflections), resets = useStore((s) => s.resets.length);
  const [more, setMore] = useState(false), [moreRepeats, setMoreRepeats] = useState(false);
  const sessions = pastSessions(all), again = repeats(sessions), done = reflections.filter((r) => r.finishedAt).sort((a, b) => b.startedAt - a.startedAt);
  const title = <h1 className="t-title c-heat pad">What you answered</h1>;
  if (!sessions.length && !entries.length && !done.length) return <Screen title="Insights" tabs="insights" left={title}><div className="empty"><p className="t-statement c-heat">Nothing to show yet.</p><p className="t-body lead">After a session you’ll see your answers here, side by side. There’s no score, only a record of what you said and when.</p><Btn fill onClick={() => go('rapid')}>Start Rapid Response</Btn></div></Screen>;
  const answers = sessions.reduce((n, s) => n + answeredCount(s.responses), 0), rows = more ? sessions : sessions.slice(0, FEW);
  return <Screen title="Insights" tabs="insights" left={title}>
    <dl className="totals">{([[sessions.length, plural(sessions.length, 'session')], [answers, plural(answers, 'answer')], [entries.length, `${plural(entries.length, 'entry', 'entries')} kept`]] as const).map(([n, l]) => <div key={l}><dt className="t-label">{l}</dt><dd className="t-data-l c-heat">{n}</dd></div>)}</dl>

    {sessions.length > 0 && <section>
      <div className="row g3 t-label legend"><span><Glyph kind="yes" />Yes</span><span><Glyph kind="no" />No</span><span><Glyph kind="unsure" />Unsure</span><span><Glyph kind="skipped" />Skipped</span><span className="c-muted end">Median</span></div>
      <ul className="matrix">{rows.map((s) => { const mid = median(latencies(s.responses)), step = 240 / Math.max(20, s.responses.length); return <li key={s.id}><button type="button" onClick={() => go(`session/${s.id}`)} aria-label={`Session on ${longDay(s.startedAt)}, ${answeredCount(s.responses)} answers`}>
        <span className="t-data">{day(s.startedAt)}</span><svg viewBox="0 0 240 16" aria-hidden="true">{s.responses.map((r, i) => <Node key={i} x={step * (i + 0.5)} y={8} kind={r.answer ?? 'skipped'} r={Math.min(4, step / 2 - 0.8)} />)}</svg><span className="t-data end">{mid === null ? 'not timed' : secs(mid)}</span></button></li>; })}</ul>
      {sessions.length > FEW && !more && <TextBtn link onClick={() => setMore(true)}>Show all {sessions.length} sessions</TextBtn>}
      <p className="t-label c-muted lead">Each row is one session, in the order you answered. Median is the middle answer time. It says nothing about whether an answer is true.</p>
    </section>}

    {again.length > 0 && <section><h2 className="t-heading c-signal">Asked more than once</h2>
      <ul className="answers">{(moreRepeats ? again : again.slice(0, 3)).map((r) => <li key={r.statementId}><p className="t-heading c-heat">{statementById(r.statementId)?.text}</p><div className="row over">{r.answers.slice(-4).map((a) => <span className="row g1" key={a.at}><Glyph kind={a.answer} /><span className="t-data">{day(a.at)}</span></span>)}</div></li>)}</ul>
      {again.length > 3 && !moreRepeats && <TextBtn link onClick={() => setMoreRepeats(true)}>Show all {again.length}</TextBtn>}</section>}

    {sessions.length > 0 && <section><h2 className="t-heading c-signal">By subject</h2>
      <table className="subjects t-body"><thead><tr><th><span className="sr">Subject</span></th>{(['yes', 'no', 'unsure'] as const).map((k) => <th key={k}><Glyph kind={k} /><span className="sr">{k}</span></th>)}</tr></thead>
        <tbody>{byCategory(sessions).map(([c, t]) => <tr key={c}><th scope="row">{categories[c]}</th><td>{t.yes}</td><td>{t.no}</td><td>{t.unsure}</td></tr>)}</tbody></table>
      <p className="t-label c-muted lead">Yes isn’t always the easier answer. Some statements are worded as hard thoughts.</p></section>}

    {entries.length > 0 && <section><h2 className="t-heading c-signal">Kept in your archive</h2>
      <ul className="growth">{byMonth(entries.map((e) => e.createdAt)).slice(0, 12).map(([m, n]) => <li key={m}><span className="t-label">{m}</span><span className="dots" aria-hidden="true">{Array.from({ length: Math.min(n, 60) }, (_, i) => <i key={i} />)}</span><span className="t-data">{n}</span></li>)}</ul></section>}

    {done.length > 0 && <section><h2 className="t-heading c-signal">Reflections</h2>
      <div className="rows">{done.map((r) => r.medium === 'paper' ? <p className="li" key={r.id}><span>{day(r.startedAt, true)}</span><span className="t-label c-muted">On paper</span></p> : <button type="button" className="li" key={r.id} onClick={() => go(`reflection/${r.id}`)}><span>{day(r.startedAt, true)}</span><Icon name="next" /></button>)}</div></section>}
    {resets > 0 && <p className="t-label c-muted lead">You’ve used Reset {resets === 1 ? 'once' : `${resets} times`}. Only the date is kept, never the thought.</p>}
  </Screen>;
}
