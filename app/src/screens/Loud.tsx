import { useEffect, useRef, useState } from 'react';
import { phrases } from '../content/phrases';
import { getState, store, useStore } from '../data/store';
import { swap, type Loud } from '../domain/daily';
import { openCamera } from '../ui/camera';
import { Canvas } from '../ui/Canvas';
import { voice } from '../ui/draw';
import { Icon } from '../ui/graphics';
import { inWords, plural, useStill } from '../ui/hooks';
import { Choice, Heart, useToday } from '../ui/loud';
import { Btn, IconBtn, Screen, TextBtn, Toggle } from '../ui/parts';
import { readyPulse, startPulse, stopPulse } from '../ui/pulse';
import { back, exit, go } from '../ui/router';
import { hush, speak, unlock, warmUp } from '../ui/speaker';
import { lastRun } from './LoudRun';

const Back = () => <IconBtn icon="back" label="Back" onClick={() => back('loud')} />;
const voices: [Loud['voice'], string, string][] = [['baseline', 'Baseline', 'Says each phrase aloud. Choose it to hear one.'], ['none', 'Words only', 'No sound. You read each phrase instead.']];
const wake = () => { unlock(); if (getState().loud.sound) readyPulse(); };
const start = () => { wake(); if (getState().loud.mode === 'read') go('loud/run', true); else go('loud/mirror'); };

export function LoudIntro() {
  const loud = useStore((s) => s.loud), today = useToday(), still = useStill(), n = today.filter((l) => loud.favourites.includes(l.key)).length;
  useEffect(() => warmUp(loud.voice), [loud.voice]);
  /* Turning it on lets you hear a little of it. */
  const taste = useRef(0), sound = (on: boolean) => { store.loud({ sound: on }); clearTimeout(taste.current); if (on) { readyPulse(); void startPulse(); taste.current = window.setTimeout(() => stopPulse(2.5), 9000); } else stopPulse(0.5); };
  useEffect(() => () => { clearTimeout(taste.current); stopPulse(); }, []);
  return <Screen title="Say Out Loud" className="loud-intro" left={<IconBtn icon="back" label="Back" onClick={() => back()} />} foot={<Btn fill onClick={start}>Start</Btn>}>
    <div className="wave"><Canvas animate={!still} draw={(c, w, h, s) => voice(c, w, { y: h / 2, talk: 0.75 + 0.25 * Math.sin(s * 0.9), t: 0.4 + s * 0.25, amp: 46 })} /></div>
    <h1 className="t-statement c-heat">Ten phrases to say out loud.</h1>
    <p className="t-body lead">Leave out any that don’t ring true today.</p>
    <Choice label="How to do it" value={loud.mode} onChange={(mode) => store.loud({ mode })} options={[['mirror', 'In the mirror', 'Hear each phrase, then say it back while you look at yourself.'], ['read', 'Read and listen', 'Hear each phrase and follow the words. No need to speak.']]} />
    <div className="rows more"><button type="button" className="li" onClick={() => go('loud/ten')}><span>Today’s ten</span><span className="row g2 t-label c-muted">{n === 0 ? 'All new' : n === today.length ? 'All favourites' : `${n} ${plural(n, 'favourite')}, ${today.length - n} new`}<Icon name="next" /></span></button>
      <button type="button" className="li" onClick={() => go('loud/voice')}><span>Voice</span><span className="row g2 t-label c-muted">{loud.voice === 'none' ? 'Words only' : 'Baseline'}<Icon name="next" /></span></button>
      <div className="li"><span>Background sound</span><Toggle on={loud.sound} label="Background sound" onChange={sound} /></div></div>
  </Screen>;
}

export function LoudVoice() {
  const chosen = useStore((s) => s.loud.voice);
  useEffect(() => { warmUp('baseline'); return hush; }, []);
  return <Screen title="Voice" left={<Back />} foot={<Btn fill icon={null} onClick={() => back('loud')}>Done</Btn>}>
    <h1 className="t-title c-heat gap-t">Voice</h1><p className="t-body lead">It’s stored in the app, so it works without a connection.</p>
    <Choice label="Voice" value={chosen} options={voices} onChange={(v) => { store.loud({ voice: v }); hush(); void speak({ key: 'p26', text: 'I am good enough.' }, v); }} />
    <p className="t-label c-muted note-below">This is a computer-made voice. Phrases you write yourself can use your own.</p>
  </Screen>;
}

export function LoudTen() {
  const today = useToday(), loud = useStore((s) => s.loud);
  return <Screen title="Today’s ten" left={<Back />} right={<TextBtn onClick={() => go('phrases')}>Browse all</TextBtn>} foot={<Btn fill onClick={start}>Start</Btn>}>
    <h1 className="t-title c-heat">Today’s ten</h1><p className="t-body lead">{loud.favourites.length ? 'Your favourites come first. The rest change every day.' : 'These change every day. Mark a favourite and it stays.'}</p>
    <ul className="rows phrases">{today.map((l) => <li className="li" key={l.key}><span className={l.own ? 't-voice c-voice' : ''}>{l.text}</span><span className="row">{!loud.favourites.includes(l.key) && <button type="button" className="ib" aria-label={`Swap: ${l.text}`} onClick={() => store.loud({ daily: swap(getState().loud.daily!, l.key, phrases, loud.favourites) })}><Icon name="swap" /></button>}<Heart line={l} /></span></li>)}</ul>
  </Screen>;
}

export function LoudMirror() {
  const loud = useStore((s) => s.loud), phone = loud.mirror === 'phone', [problem, setProblem] = useState(''), [asking, setAsking] = useState(false);
  const next = async () => {
    wake(); setProblem('');
    if (phone) {
      setAsking(true);
      try { await openCamera(); } catch { setProblem('The camera isn’t available. You can allow it in your browser’s settings, or use a real mirror.'); return; } finally { setAsking(false); }
      if (!location.hash.endsWith('loud/mirror')) return;
    }
    go('loud/run', true);
  };
  return <Screen title="Which mirror?" left={<Back />} foot={<>{(phone || problem) && <p className="t-label c-muted" role="status">{problem || (asking ? 'Waiting for the camera.' : 'Your phone will ask to use the camera. It turns off when you finish.')}</p>}<Btn fill disabled={asking} onClick={() => void next()}>Continue</Btn></>}>
    <h1 className="t-statement c-heat gap-t">Which mirror?</h1><p className="t-body lead">Stand where you can see your own eyes.</p>
    <Choice label="Which mirror" value={loud.mirror} onChange={(mirror) => { setProblem(''); store.loud({ mirror }); }} options={[['phone', 'This phone', 'The front camera shows you to yourself. The picture is never saved or sent.'], ['real', 'A real mirror', 'Put the phone down nearby. Baseline says each phrase, then waits for you.']]} />
    <div className="rows more"><label className="li"><span>Time to say it</span><select value={loud.seconds} onChange={(e) => store.loud({ seconds: Number(e.target.value) as Loud['seconds'] })}>{[4, 6, 9, 12].map((n) => <option key={n} value={n}>{n} seconds</option>)}</select></label>
      <div className="li"><span>Move on by itself</span><Toggle on={loud.auto} label="Move on by itself" onChange={(auto) => store.loud({ auto })} /></div></div>
  </Screen>;
}

export function LoudDone() {
  const { lines, how } = lastRun;
  useEffect(() => { if (!lines.length) go('loud', true); }, [lines]);
  return <Screen title="Finished" left={<span />} right={<IconBtn icon="close" label="Close" onClick={exit} />} foot={<Btn fill icon={null} onClick={exit}>Done</Btn>}>
    <h1 className="t-title c-heat">{inWords(lines.length)} {plural(lines.length, 'phrase')}, {how}.</h1><p className="t-body lead">Did any feel like yours? Mark them and they’ll be there tomorrow.</p>
    <ul className="rows phrases">{lines.map((l) => <li className="li" key={l.key}><span className={l.own ? 't-voice c-voice' : ''}>{l.text}</span><Heart line={l} /></li>)}</ul>
  </Screen>;
}
