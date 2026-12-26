import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { db } from '../data/db';
import { newId, store } from '../data/store';
import { Icon } from './graphics';
import { IconBtn, TextBtn } from './parts';

/** Where the person writes. Grows with the text and is always set in their own typeface. */
export function VoiceField({ value, onChange, label, placeholder, small }: { value: string; onChange: (v: string) => void; label: string; placeholder?: string; small?: boolean }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => { const e = ref.current!; e.style.height = 'auto'; e.style.height = `${e.scrollHeight}px`; }, [value]);
  return <textarea ref={ref} className={`voice ${small ? 't-voice' : 't-voice-l'}`} rows={1} aria-label={label} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} autoCapitalize="sentences" />;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function Playback({ id, onRemove }: { id: string; onRemove?: () => void }) {
  const [clip, setClip] = useState<{ url: string; seconds: number }>(), [playing, setPlaying] = useState(false), audio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    let url = '', gone = false;
    void db.get('audio', id).then((c) => { if (c && !gone) { url = URL.createObjectURL(new Blob([c.data], { type: c.type })); setClip({ url, seconds: c.seconds }); } }).catch(() => {});
    return () => { gone = true; if (url) URL.revokeObjectURL(url); };
  }, [id]);
  if (!clip) return null;
  return <div className="clip"><audio ref={audio} src={clip.url} onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
    <IconBtn icon={playing ? 'pause' : 'play'} label={playing ? 'Pause recording' : 'Play recording'} onClick={() => { const a = audio.current!; if (playing) a.pause(); else void a.play().catch(() => setPlaying(false)); }} />
    <span className="t-label c-voice">Your voice, {clock(clip.seconds)}</span>{onRemove && <TextBtn onClick={onRemove}>Remove</TextBtn>}</div>;
}

/** Records on this device. The sound is never transcribed, because that would mean sending it somewhere. */
export function RecordButton({ onRecorded, label = 'Answer by voice' }: { onRecorded: (audioId: string) => void; label?: string }) {
  const [since, setSince] = useState<number | null>(null), [seconds, setSeconds] = useState(0), [problem, setProblem] = useState(''), [asking, setAsking] = useState(false);
  const rec = useRef<MediaRecorder | null>(null), live = useRef(true), done = useRef(onRecorded);
  done.current = onRecorded;
  useEffect(() => { live.current = true; return () => { live.current = false; if (rec.current?.state === 'recording') rec.current.stop(); }; }, []);
  useEffect(() => { if (since === null) return; const t = setInterval(() => setSeconds((performance.now() - since) / 1000), 250); return () => clearInterval(t); }, [since]);

  const start = async () => {
    if (asking) return;
    setProblem(''); setAsking(true);
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { setProblem('The microphone isn’t available. You can allow it in your browser’s settings, or keep writing.'); return; } finally { setAsking(false); }
    if (!live.current) { stream.getTracks().forEach((t) => t.stop()); return; }
    const r = new MediaRecorder(stream), parts: Blob[] = [], t0 = performance.now();
    r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    r.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop()); if (live.current) setSince(null);
      if (!parts.length) return;
      const id = newId(), type = r.mimeType || 'audio/webm';
      await store.audio({ id, type, seconds: Math.max(1, (performance.now() - t0) / 1000), data: await new Blob(parts, { type }).arrayBuffer() });
      done.current(id);
    };
    rec.current = r; r.start(); setSeconds(0); setSince(t0);
  };
  const on = since !== null;
  return <>
    <button type="button" className={`btn square ${on ? 'fill' : ''}`} aria-label={on ? `Stop recording, ${clock(seconds)}` : label} onClick={() => (on ? rec.current?.stop() : void start())}><Icon name={on ? 'stop' : 'mic'} /></button>
    {(on || problem || asking) && <p className="t-label above" role="status">{asking ? 'Waiting for the microphone.' : problem || `Recording, ${clock(seconds)}. Tap to stop.`}</p>}
  </>;
}
