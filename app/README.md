# Baseline

A mobile-first web app that runs entirely on the device. There is no server, no account and no tracking.

```
npm install
npm run dev       # work on it
npm test          # question engine, timer, statistics, evidence matching
npm run build     # type-check and build into dist/
npm run preview   # serve the built version
```

## Where things are

- `src/content`: every statement, reflection question, journal part and Reset text. Edit words here.
- `src/domain`: choosing statements, timing, counting, matching evidence. No interface code, all tested.
- `src/data`: saving on the device (IndexedDB), export, the printable journal page.
- `src/ui`: drawing, shared components, navigation.
- `src/screens`: one file per flow.
- `src/content/phrases.ts`: the 150 phrases for Say Out Loud. After changing any, record the voice again with `tools/voice/make.py`, which explains how.
- `src/assets/voice-baseline.bin`: those recordings, made on a computer with the open Kokoro-82M model (Apache 2.0). `src/ui/pulse.ts` makes the background sound from notes, so there is no file for it.
- `src/styles/tokens.css`: an exact copy of `design/tokens.css`. A test fails if they drift apart.

## Rules the code keeps

- Counts and medians only. Nothing turns answers into a score.
- A response time comes from the monotonic clock and starts once the statement is fully drawn. A pause, a lost focus or a skip means no time is recorded.
- Say Out Loud saves favourites and phrases, never that a session happened. The camera picture goes straight to the screen and has no sound.
- Reset never stores the thought. Paper sessions store only the date.
- The built page has a content policy that blocks requests to any other site.

## Outstanding

- Test on real iPhones and Android phones: swipe feel, vibration, recording, the keyboard, installing to the home screen.
- Bringing an exported file back in.
- An app lock. Face ID in a web app would only hide the screen, not encrypt the data, so the switch from the mocks was left out.
- Voice answers are kept as recordings, not turned into text, because browser dictation can send the sound to a server.
- `content/care.ts` is a small word list in English and Spanish. Have someone qualified review it before a public release.
