import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { phrases } from '../content/phrases';
import { getState, store, useStore } from '../data/store';
import { swap } from '../domain/daily';
import { camera, shutter, watchCamera } from '../ui/camera';
import { Canvas } from '../ui/Canvas';
import { clamp, palette, point, turn, voice as wave } from '../ui/draw';
import { Icon } from '../ui/graphics';
import { useAwake, useStill } from '../ui/hooks';
import { Eyes, Heart, useToday } from '../ui/loud';
import { Btn, IconBtn, TextBtn, Toggle } from '../ui/parts';
import { readyPulse, startPulse, stopPulse } from '../ui/pulse';
import { exit, go } from '../ui/router';
import { hush, level, speak, unlock, type Line } from '../ui/speaker';

/** For the last screen only. Nothing about a session is saved, so there is nothing to count or keep up. */
export const lastRun: { lines: Line[]; how: string } = { lines: [], how: '' };

type Phase = 'listen' | 'turn' | 'paused';
const GAP = 2200, reading = (text: string) => 1400 + text.length * 55;

export function LoudRun() {
  const today = useToday();
  const ready = today.length > 0;
  const { mode, mirror } = useStore((s) => s.loud), blind = mode === 'mirror' && mirror === 'phone' && !camera();
  const [entered] = useState(!blind);
  useEffect(() => { if (!entered) go('loud/mirror', true); }, [entered]);
  return entered && ready ? <Run today={today} /> : null;
}

function Run({ today }: { today: Line[] }) {
  const still = useStill(), [lines] = useState(today), [{ mode, seconds, auto, voice, mirror }] = useState(() => getState().loud);
  const [at, setAt] = useState<{ i: number; phase: Phase; was: Phase }>({ i: 0, phase: 'listen', was: 'listen' }), { i, phase } = at, line = lines[i]!;
  const [seeing, setSeeing] = useState(() => mode === 'mirror' && mirror === 'phone' && !!camera()), real = mode === 'mirror' && !seeing;
  const said = useRef(new Set<string>()), m = useRef({ talk: 0, since: 0 }).current, video = useRef<HTMLVideoElement>(null);
  const sound = useStore((s) => s.loud.sound), quiet = phase === 'paused' || !sound;
  useAwake();
  useEffect(() => { if (quiet) stopPulse(); else void startPulse(); }, [quiet]);
  useEffect(() => () => stopPulse(2.5), []);

  const finish = useCallback(() => {
    lastRun.lines = lines.filter((l) => said.current.has(l.key));
    lastRun.how = mode === 'mirror' ? 'said out loud' : voice === 'none' ? 'read' : 'heard';
    if (lastRun.lines.length) go('loud/done', true); else exit();
  }, [lines, mode, voice]);
  const step = useCallback((by: 1 | -1) => {
    if (phase === 'turn' && by > 0) said.current.add(line.key);
    if (i + by >= lines.length) return finish();
    setAt({ i: Math.max(0, i + by), phase: 'listen', was: 'listen' });
  }, [finish, i, line, lines, phase]);
  const pause = useCallback(() => setAt((a) => (a.phase === 'paused' ? a : { ...a, phase: 'paused', was: a.phase })), []);
  const resume = () => { unlock(); if (getState().loud.sound) readyPulse(); setAt((a) => ({ ...a, phase: a.was })); };
  const again = () => setAt((a) => ({ ...a, phase: 'listen' }));
  const leaveOut = () => { const l = getState().loud; if (l.daily && !l.favourites.includes(line.key)) store.loud({ daily: swap(l.daily, line.key, phrases, l.favourites) }); step(1); };

  /* One phrase: Baseline says it, then it is yours. */
  useEffect(() => {
    let live = true, timer = 0;
    const rest = (ms: number) => new Promise<void>((ok) => { timer = window.setTimeout(ok, ms); });
    if (phase === 'listen') void (async () => {
      const heard = await speak(line, voice);
      if (!live) return;
      if (heard === 'blocked' || heard === 'stopped') return pause();
      if (heard === 'silent') await rest(reading(line.text)); else if (mode === 'mirror') await rest(250);
      if (!live) return;
      if (mode === 'mirror') return setAt((a) => ({ ...a, phase: 'turn' }));
      said.current.add(line.key); await rest(GAP); if (live) step(1);
    })();
    if (phase === 'turn') { m.since = performance.now(); if (auto) timer = window.setTimeout(() => step(1), seconds * 1000); }
    return () => { live = false; clearTimeout(timer); hush(); };
  }, [i, phase]); // eslint-disable-line

  useEffect(() => {
    if (!seeing) return;
    const track = camera()?.getVideoTracks()[0], lost = () => setSeeing(false), off = watchCamera();
    if (video.current) video.current.srcObject = camera();
    track?.addEventListener('ended', lost);
    return () => { track?.removeEventListener('ended', lost); off(); };
  }, [seeing]);
  useEffect(() => shutter(phase !== 'paused'), [phase]);
  useEffect(() => {
    document.title = 'Say Out Loud · Baseline';
    const hidden = () => { if (document.hidden) pause(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') pause(); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); };
    document.addEventListener('visibilitychange', hidden); addEventListener('pagehide', pause); addEventListener('tilt', pause); addEventListener('keydown', key);
    return () => { document.removeEventListener('visibilitychange', hidden); removeEventListener('pagehide', pause); removeEventListener('tilt', pause); removeEventListener('keydown', key); };
  }, [pause, step]);

  const paused = phase === 'paused', yours = phase === 'turn', waits = yours && !auto;
  const draw = (r: number, amp: number) => <Canvas animate={!paused} draw={(c, w, h, s) => {
    m.talk += ((phase === 'listen' ? (still ? (level() > 0 ? 0.5 : 0) : level()) : 0) - m.talk) * 0.22;
    wave(c, w, { y: h / 2, talk: m.talk, t: still ? 0.9 : s, amp, r: 0, spread: 0.32 });
    if (yours) turn(c, w, h / 2, auto ? clamp((performance.now() - m.since) / (seconds * 1000)) : 1);
    point(c, w / 2, h / 2, r, yours ? palette.voice : palette.signal);
  }} />;
  const label = yours ? 'Your turn' : voice === 'none' ? 'Read' : 'Listen';
  const words = <h1 key={i} className={`${yours || line.own ? 'mine c-voice' : 't-statement c-heat'} ${line.text.length > 34 ? 'long' : ''}`} aria-live={voice === 'none' ? 'polite' : undefined}>{line.text}</h1>;
  const tap = (e: MouseEvent) => { if (real && !paused && !(e.target as Element).closest('.bar')) { if (waits) step(1); else pause(); } };

  return <main className={`loud ${mode} ${real ? 'real' : ''} ${yours ? 'yours' : ''} ${paused ? 'is-paused' : ''}`} aria-label="Say Out Loud" onClick={tap}>
    <div className="bar"><IconBtn icon="close" label="End" onClick={finish} /><span className="count" aria-label={`Phrase ${i + 1} of ${lines.length}`}>{i + 1} of {lines.length}</span><Heart line={line} /></div>
    {seeing && <div className="stage"><div className="disc"><Eyes moving={!still && phase === 'listen'} /><video ref={video} autoPlay muted playsInline aria-label="You, in the front camera" /></div><div className="line">{draw(12, 46)}</div></div>}
    {paused ? <div className="words"><div><h1 className="t-statement c-heat">Paused</h1><p className="t-body">{seeing ? 'Your picture is hidden until you go on.' : 'Take as long as you like.'}</p></div></div>
      : <div className="words"><div>{mode === 'mirror' && <p className={`label ${yours ? 'c-voice' : 'c-signal'}`} role="status">{label}</p>}{words}</div></div>}
    {!seeing && <div className="line">{draw(real ? 12 : 6, 66)}</div>}
    {paused ? <div className="foot"><div className="li"><span>Background sound</span><Toggle on={sound} label="Background sound" onChange={(v) => store.loud({ sound: v })} /></div><Btn fill icon="play" onClick={resume}>Go on</Btn><Btn icon={null} onClick={finish}>End here</Btn></div>
      : real ? <button type="button" className="hint t-body c-muted">{waits ? 'Tap anywhere for the next one.' : 'Tap anywhere to pause.'}<br />The screen stays on until you finish.</button>
      : <><div className="aside">{yours ? <TextBtn onClick={again}>Hear it again</TextBtn> : <TextBtn onClick={leaveOut}>Leave this one out</TextBtn>}</div>
        <div className="pads"><button type="button" aria-label="Previous phrase" onClick={() => step(-1)}><Icon name="back" /></button><button type="button" className="main" aria-label="Pause" onClick={pause}><Icon name="pause" /></button><button type="button" aria-label="Next phrase" onClick={() => step(1)}><Icon name="next" /></button></div></>}
  </main>;
}
