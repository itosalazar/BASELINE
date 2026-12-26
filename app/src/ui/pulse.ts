/* The sound behind Say Out Loud: a slow, soft techno loop. The phone makes it from the notes below, once, the first time it is needed.
   There is no recording, so there is nothing to download, license or fetch. */
const BPM = 96, BEAT = 60 / BPM, BARS = 16, LOOP = BARS * 4 * BEAT, TAIL = 5, RATE = 32000;
/* Most of the weight sits in the chords: a phone's speaker plays almost nothing below 200 Hz. */
const FREE = 0.42, UNDER = 0.15; /* how loud while the person speaks, and under the voice */
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
/* four bars each: A minor 9, F major 9, C major 9, E minor 7. Root for the bass, then the chord. */
const CHORDS: [number, number[]][] = [[33, [57, 60, 64, 67, 71]], [29, [57, 60, 64, 65, 67]], [36, [55, 60, 62, 64, 71]], [28, [55, 59, 62, 64, 67]]];

async function make(): Promise<AudioBuffer> {
  const c = new OfflineAudioContext(2, Math.ceil((LOOP + TAIL) * RATE), RATE), out = c.createGain(), pump = c.createGain(), echo = c.createDelay(2), again = c.createGain(), dull = c.createBiquadFilter();
  out.connect(c.destination); pump.connect(out);
  echo.delayTime.value = BEAT * 0.75; again.gain.value = 0.5; dull.type = 'lowpass'; dull.frequency.value = 1500;
  echo.connect(dull); dull.connect(again); again.connect(echo); dull.connect(out);
  const noise = c.createBuffer(1, RATE / 5, RATE), n = noise.getChannelData(0); let seed = 7;
  for (let i = 0; i < n.length; i++) { seed = (seed * 16807) % 2147483647; n[i] = seed / 1073741823.5 - 1; }
  const tone = (type: OscillatorType, f: number, at: number, len: number, peak: number, rise: number, to: AudioNode, detune = 0, pan = 0) => {
    const o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(); o.type = type; o.frequency.value = f; o.detune.value = detune; p.pan.value = pan;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + rise); g.gain.setTargetAtTime(0, at + len, rise > 0.5 ? 0.9 : 0.09);
    o.connect(g); g.connect(p); p.connect(to); o.start(at); o.stop(Math.min(at + len + 4.5, LOOP + TAIL)); return o;
  };
  for (let b = 0; b < BARS * 4; b++) {
    const at = b * BEAT;
    const k = tone('sine', 46, at, 0.1, 0.2, 0.006, out); k.frequency.setValueAtTime(120, at); k.frequency.exponentialRampToValueAtTime(46, at + 0.07);
    pump.gain.setValueAtTime(0.45, at); pump.gain.linearRampToValueAtTime(1, at + BEAT * 0.7);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 6500; /* a breath of a hat between beats */
    g.gain.setValueAtTime(0.05, at + BEAT / 2); g.gain.exponentialRampToValueAtTime(0.0004, at + BEAT / 2 + 0.11); s.connect(f); f.connect(g); g.connect(out); s.start(at + BEAT / 2, 0, 0.13);
  }
  CHORDS.forEach(([root, notes], i) => {
    const from = i * 16 * BEAT, soft = c.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.setValueAtTime(420, from); soft.frequency.linearRampToValueAtTime(1100, from + 8 * BEAT); soft.frequency.linearRampToValueAtTime(420, from + 16 * BEAT); soft.connect(pump);
    notes.forEach((m, j) => { for (const d of [-7, 6]) tone('sawtooth', hz(m), from, 15 * BEAT, 0.05, 2.2, soft, d, (j / 4 - 0.5) * (d < 0 ? 1.2 : -1.2)); });
    for (let bar = 0; bar < 4; bar++) {
      const at = from + bar * 4 * BEAT; for (const b of [0.5, 1.5, 2.75, 3.5]) tone('sine', hz(root + 12), at + b * BEAT, 0.16, 0.075, 0.02, out);
      const stab = c.createBiquadFilter(); stab.type = 'lowpass'; stab.Q.value = 2; stab.frequency.value = 700 + bar * 170; stab.connect(out); stab.connect(echo);
      for (const b of bar % 2 ? [1.5, 3.25] : [1.5]) notes.slice(1, 4).forEach((m) => tone('sawtooth', hz(m), at + b * BEAT, 0.05, 0.1, 0.008, stab));
    }
  });
  const long = await c.startRendering(), size = Math.round(LOOP * RATE), loop = new AudioBuffer({ numberOfChannels: 2, length: size, sampleRate: RATE });
  let sum = 0;
  for (const ch of [0, 1]) { const a = long.getChannelData(ch), b = loop.getChannelData(ch); b.set(a.subarray(0, size)); for (let i = size; i < a.length; i++) b[i - size]! += a[i]!; for (const x of b) sum += x * x; } /* what rings past the end comes round to the start */
  const even = 0.1 / Math.sqrt(sum / size / 2);
  for (const ch of [0, 1]) { const b = loop.getChannelData(ch); for (let i = 0; i < b.length; i++) b[i] = Math.max(-1, Math.min(1, b[i]! * even)); }
  return loop;
}

let ctx: AudioContext | undefined, gain: GainNode, buffer: Promise<AudioBuffer> | undefined, source: AudioBufferSourceNode | undefined, wanted = false, under = false, rest = 0;
const glide = (to: number, seconds: number) => { const g = gain.gain, t = ctx!.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.setTargetAtTime(to, t, seconds / 3); };

/** Call from a tap, so the phone lets it sound later. */
export function readyPulse() {
  if (typeof AudioContext === 'undefined') return;
  if (!ctx) { ctx = new AudioContext(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination); }
  void ctx.resume().catch(() => {});
  (buffer ??= make()).catch(() => { buffer = undefined; });
}
export async function startPulse() {
  wanted = true; clearTimeout(rest);
  if (!ctx || !buffer) return;
  try {
    const b = await buffer; if (!wanted) return;
    void ctx.resume().catch(() => {});
    if (!source) { source = ctx.createBufferSource(); source.buffer = b; source.loop = true; source.connect(gain); source.start(); }
    glide(under ? UNDER : FREE, 2.5);
  } catch { /* the phrases don't need it */ }
}
/** Fades away, then lets the phone's sound rest. It picks up where it left off. */
export function stopPulse(seconds = 1.2) {
  wanted = false; clearTimeout(rest);
  if (!ctx) return;
  glide(0, seconds); rest = window.setTimeout(() => { if (!wanted) void ctx!.suspend().catch(() => {}); }, seconds * 1000 + 300);
}
/** Lower while the voice speaks. */
export function duck(v: boolean) { if (v === under) return; under = v; if (ctx && wanted && source) glide(v ? UNDER : FREE, v ? 0.35 : 1.1); }
/** For checks. */
export const pulse = () => ({ state: ctx?.state, gain: ctx ? gain.gain.value : 0, playing: !!source && wanted });
