import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { statementById, statements } from '../content/statements';
import { getState, newId, store, useStore } from '../data/store';
import { selectStatements } from '../domain/select';
import { ResponseTimer } from '../domain/timer';
import type { Answer, Response, Session } from '../domain/types';
import { Canvas } from '../ui/Canvas';
import { horizon } from '../ui/draw';
import { Pointer } from '../ui/graphics';
import { useStill } from '../ui/hooks';
import { Btn, IconBtn, TextBtn } from '../ui/parts';
import { exit, go } from '../ui/router';

const PRESENT = 240, COMMIT = 140, ARM = 88;
const KEYS: Record<string, Answer> = { ArrowLeft: 'no', ArrowRight: 'yes', ArrowDown: 'unsure' };
const answers: [Answer, string][] = [['no', 'No'], ['yes', 'Yes'], ['unsure', 'Unsure']];
type Phase = 'in' | 'open' | 'out' | 'paused';

const plan = (): Session => ({
  id: newId(), startedAt: Date.now(), endedAt: null, responses: [],
  planned: selectStatements({ statements, sessions: getState().sessions, count: getState().settings.statementsPerSession }).map((s) => s.id),
});

export function RapidRun() {
  const settings = useStore((s) => s.settings), still = useStill();
  const [session] = useState(plan), [index, setIndex] = useState(0), [phase, setPhaseState] = useState<Phase>('in'), [armed, setArmed] = useState<Answer | null>(null);
  const text = useRef<HTMLParagraphElement>(null), band = useRef<HTMLDivElement>(null);
  /* Everything that changes between frames lives here, outside React. */
  const m = useRef({ phase: 'in' as Phase, i: 0, dx: 0, dy: 0, flat: 1, alpha: 0, run: 0, interrupted: false, drag: null as [number, number] | null, armed: null as Answer | null, shownAt: 0, timer: new ResponseTimer(), log: [] as Response[] }).current;
  const setPhase = useCallback((p: Phase) => { m.phase = p; setPhaseState(p); }, [m]);

  const arm = useCallback((a: Answer | null) => {
    if (a === m.armed) return;
    m.armed = a; setArmed(a);
    if (a && getState().settings.vibration) navigator.vibrate?.(8);
  }, [m]);

  /** Runs fn from 0 to 1. Resolves only if nothing newer has started since. */
  const tween = useCallback((ms: number, fn: (p: number) => void) => new Promise<void>((ok) => {
    const run = ++m.run, t0 = performance.now(), length = still ? 0 : ms;
    const step = () => {
      if (run !== m.run) return;
      const p = length ? Math.min(1, (performance.now() - t0) / length) : 1;
      fn(p); requestAnimationFrame(p < 1 ? step : () => { if (run === m.run) ok(); });
    };
    step();
  }), [m, still]);

  const pause = useCallback(() => {
    if (m.phase === 'paused') return;
    m.interrupted = true; m.timer.invalidate();
    if (m.phase === 'out') return; /* already answered: the pause waits for the next statement */
    m.run++; m.drag = null; m.dx = m.dy = 0; m.flat = 1; m.alpha = 1; arm(null); setPhase('paused');
  }, [arm, m, setPhase]);

  const present = useCallback(async (resuming = false) => {
    if (m.interrupted && !resuming) { m.phase = 'in'; pause(); return; }
    m.dx = m.dy = 0; arm(null); setPhase('in');
    await tween(PRESENT, (p) => { m.flat = (1 - p) ** 3; m.alpha = p; });
    if (document.hidden) { m.interrupted = true; pause(); return; }
    /* The statement is fully drawn. Only now does the clock start. */
    m.shownAt = Date.now(); m.timer.start();
    if (m.interrupted) m.timer.invalidate();
    m.interrupted = false; setPhase('open');
  }, [arm, m, pause, setPhase, tween]);

  const finish = useCallback(() => {
    if (!m.log.length) return exit();
    store.session({ ...session, responses: m.log, endedAt: Date.now() });
    go(`session/${session.id}`, true);
  }, [m, session]);

  const respond = useCallback(async (answer: Answer | null) => {
    if (m.phase !== 'open') return;
    const ms = m.timer.stop();
    setPhase('out'); m.drag = null; arm(answer);
    m.log = [...m.log, { statementId: session.planned[m.i]!, sessionId: session.id, shownAt: m.shownAt, answeredAt: Date.now(), latencyMs: answer ? ms : null, answer, skipped: !answer }];
    store.session({ ...session, responses: m.log });
    await tween(COMMIT, (p) => { m.flat = p * p; m.alpha = 1 - p; });
    if (++m.i >= session.planned.length) return finish();
    setIndex(m.i); void present();
  }, [arm, finish, m, present, session, setPhase, tween]);

  useEffect(() => { void present(true); return () => { m.run++; }; /* once, on arrival */ }, []); // eslint-disable-line
  useEffect(() => {
    const hidden = () => { if (document.hidden) pause(); };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') pause();
      const a = KEYS[e.key]; if (a && !e.repeat) { e.preventDefault(); void respond(a); }
    };
    document.addEventListener('visibilitychange', hidden); addEventListener('blur', pause); addEventListener('pagehide', pause); addEventListener('tilt', pause); addEventListener('keydown', key);
    return () => { document.removeEventListener('visibilitychange', hidden); removeEventListener('blur', pause); removeEventListener('pagehide', pause); removeEventListener('tilt', pause); removeEventListener('keydown', key); };
  }, [pause, respond]);

  const down = (e: PointerEvent) => {
    if (m.phase !== 'open' || settings.buttonsOnly || !e.isPrimary || (e.target as Element).closest('button')) return;
    m.drag = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!m.drag || !e.isPrimary) return;
    const dx = e.clientX - m.drag[0], dy = Math.max(0, e.clientY - m.drag[1]), across = Math.abs(dx) > dy;
    m.dx = across ? dx : 0; m.dy = across ? 0 : dy;
    arm(m.dx > ARM ? 'yes' : m.dx < -ARM ? 'no' : m.dy > ARM ? 'unsure' : null);
  };
  const up = (e: PointerEvent) => {
    if (!m.drag || !e.isPrimary) return;
    m.drag = null;
    if (m.armed && e.type === 'pointerup') return void respond(m.armed);
    const { dx, dy } = m; arm(null);
    void tween(200, (p) => { m.dx = dx * (1 - p) ** 3; m.dy = dy * (1 - p) ** 3; });
  };

  const paused = phase === 'paused', statement = statementById(session.planned[index]!)!.text;
  return <main className={`rapid ${paused ? 'is-paused' : ''}`} aria-label="Rapid Response" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
    <Canvas animate={!paused} draw={(c, w, h) => {
      const b = band.current; if (!b) return;
      const mid = b.offsetTop + b.offsetHeight / 2, gap = Math.min(115, b.offsetHeight * 0.3);
      horizon(c, w, h, { top: mid - gap, bottom: mid + gap, dx: still ? 0 : m.dx, flat: still ? 0 : m.flat, elapsed: settings.showTimeLine && m.phase === 'open' ? m.timer.elapsed() : 0 });
      if (text.current) { text.current.style.opacity = String(m.alpha); text.current.style.transform = `translate(${m.dx * 0.2}px,${m.dy * 0.2}px)`; }
    }} />
    <div className="bar">
      {paused ? <IconBtn icon="close" label="End session" onClick={finish} /> : <IconBtn icon="pause" label="Pause" onClick={pause} />}
      <span className="count" aria-label={`Statement ${index + 1} of ${session.planned.length}`}>{index + 1} of {session.planned.length}</span>
      {paused ? <span className="blank" /> : <TextBtn onClick={() => void respond(null)}>Skip</TextBtn>}
    </div>
    <div className="band" ref={band} aria-live="polite">
      {paused ? <div><h1 className="t-statement">Paused</h1><p className="t-body">The clock is stopped. This statement’s time won’t be counted.</p></div>
        : <p key={index} ref={text} className={statement.length > 56 ? 't-statement-long' : 't-statement'} style={{ opacity: 0 }}>{statement}</p>}
    </div>
    {paused ? <div className="foot stack g3"><Btn fill icon="play" onClick={() => void present(true)}>Resume</Btn><Btn icon={null} onClick={finish}>{m.log.length ? 'End here and keep my answers' : 'End here'}</Btn></div>
      : <div className="keys">{answers.map(([a, name]) => <button type="button" key={a} className={`key ${a} ${armed === a ? 'armed' : ''}`} onClick={() => void respond(a)}><Pointer to={a} /><span>{name}</span></button>)}</div>}
  </main>;
}
