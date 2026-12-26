"""Records every phrase with an open voice model, on this computer, and packs one file per voice.

    node -e "import('./src/content/phrases.ts').then(m=>console.log(JSON.stringify(m.phrases)))" > phrases.json
    python make.py phrases.json MODEL.onnx VOICES.bin OUT_FOLDER name=model_voice@speed ...

Needs: pip install kokoro-onnx soundfile lameenc. Model: Kokoro-82M v1.0, Apache 2.0.
Pack: 4 bytes (length of the index, little endian), the index as JSON, then the MP3s one after another.
Index: { key: [start, length, loudness] }, loudness being one digit for every 50 ms, which moves the line on screen."""
import json, struct, sys
import lameenc, numpy as np
from kokoro_onnx import Kokoro

RATE = 24000
def trim(x):
    w = 240; e = np.sqrt(np.convolve(x**2, np.ones(w) / w, 'same')); loud = np.where(e > 0.012 * np.abs(x).max() + 0.002)[0]
    a, b = max(0, loud[0] - 960), min(len(x), loud[-1] + 2880); x = x[a:b].copy()
    x[:240] *= np.linspace(0, 1, 240); x[-1440:] *= np.linspace(1, 0, 1440); return x
def level(x):
    e = np.abs(x); r = np.sqrt((x[e > 0.02 * e.max()] ** 2).mean()); x = x * (0.1 / r)
    return x * min(1, 0.95 / np.abs(x).max())
def mp3(x):
    m = lameenc.Encoder(); m.set_bit_rate(56); m.set_in_sample_rate(RATE); m.set_channels(1); m.set_quality(2); m.silence()
    return bytes(m.encode((np.concatenate([np.zeros(1200), x, np.zeros(1200)]) * 32767).astype('<i2').tobytes())) + bytes(m.flush())
def shape(x):
    x = np.concatenate([np.zeros(1200), x]); r = [np.sqrt((x[i:i + 1200] ** 2).mean()) for i in range(0, len(x), 1200)]
    return ''.join(str(min(9, int(v / 0.18 * 9 + 0.5))) for v in r)

if __name__ == '__main__':
    src, model, voices, out, *names = sys.argv[1:]
    tts = Kokoro(model, voices)
    for pair in names:
        name, voice = pair.split('='); voice, speed = voice.split('@'); index, body, times = {}, b'', []
        for p in json.load(open(src)):
            x, rate = tts.create(p['text'].replace('’', "'"), voice=voice, speed=float(speed), lang='en-gb' if voice[0] == 'b' else 'en-us'); assert rate == RATE
            x = level(trim(x)); clip = mp3(x); index[p['key']] = [len(body), len(clip), shape(x)]; body += clip; times.append((len(x) / RATE / len(p['text']), len(x) / RATE, p['text']))
        head = json.dumps(index, separators=(',', ':')).encode()
        open(f'{out}/voice-{name}.bin', 'wb').write(struct.pack('<I', len(head)) + head + body)
        r = sorted(times); print(name, voice, len(index), 'phrases', round((len(head) + len(body)) / 1e6, 2), 'MB,', round(sum(t[1] for t in times) / len(times), 2), 's on average; fastest', [(round(a, 3), t) for a, _, t in r[:2]], 'slowest', [(round(a, 3), t) for a, _, t in r[-2:]])
