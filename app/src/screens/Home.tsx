import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useStore } from '../data/store';
import { Canvas } from '../ui/Canvas';
import { horizon, settle, voice } from '../ui/draw';
import { Depth, Icon } from '../ui/graphics';
import { Lockup } from '../ui/Logo';
import { IconBtn, Screen } from '../ui/parts';
import { useStill } from '../ui/hooks';
import { back, go } from '../ui/router';
import { Artwork } from './Artwork';

const Door = ({ title, text, to, children }: { title: string; text: string; to: string; children: ReactNode }) =>
  <button type="button" className="door" onClick={() => go(to)}>
    <span className="art">{children}</span><span className="veil" />
    <h2 className="t-title c-heat">{title}</h2><p className="t-label">{text}</p><span className="go"><Icon name="arrow" /></span>
  </button>;

/** `art` shows the opening artwork over Home, like a screensaver. It is a route, so the phone's back gesture closes it too. */
export function Home({ art = false }: { art?: boolean }) {
  const still = useStill(), [shown, setShown] = useState(art), logo = useRef<HTMLButtonElement>(null);
  if (art && !shown) setShown(true);
  useEffect(() => {
    if (art || !shown) return;
    const t = setTimeout(() => { setShown(false); logo.current?.focus({ preventScroll: true }); }, still ? 0 : 800); /* as long as the fade in app.css */
    return () => clearTimeout(t);
  }, [art, shown, still]);
  const count = useStore((s) => s.settings.statementsPerSession), unsaved = useStore((s) => s.unsaved);
  return <><div className="under" inert={art}><Screen title="Baseline" tabs="home" className="home" left={<h1 className="c-signal word"><button type="button" ref={logo} aria-label="Baseline. Show the artwork" onClick={() => go('home/art')}><Lockup width={145} /></button></h1>} right={<IconBtn icon="settings" label="Settings" onClick={() => go('settings')} />}>
    {unsaved && <p className="note t-label" role="status">This browser isn’t letting Baseline save. What you write now will be lost when you close it. Private browsing is the usual reason.</p>}
    <div className="doors">
      <Door title="Rapid Response" text={`${count} statements,\nabout ${Math.round((count * 4.5) / 10) * 10} seconds`} to="rapid"><Canvas draw={(c, w, h) => horizon(c, w, h, { top: h * 0.39, bottom: h * 0.61, reach: 0.34, n: 11, elapsed: 2600 })} /></Door>
      <Door title="Deep Reflection" text={"Six questions,\n5 to 10 minutes"} to="deep"><Depth w={200} h={149} cx={104} cy={74} r0={22} n={9} gap={11} ex={4} ey={-1.5} nodes={[[0, 140], [3, 215, 1], [5, 20]]} /></Door>
      <Door title="Reset" text={"Four short steps,\n2 to 5 minutes"} to="reset"><Canvas draw={(c, w, h) => settle(c, w, h, { n: 13, calm: 0.7, t: 1 })} /></Door>
      <Door title={"Say\u00a0Out Loud"} text={"Ten phrases,\nabout 2 minutes"} to="loud"><Canvas draw={(c, w, h) => voice(c, w, { y: h / 2, talk: 1, t: 0.4, amp: 40, cx: w * 0.46, spread: 0.36 })} /></Door>
    </div>
  </Screen></div>{shown && <Artwork leaving={!art} onClose={() => back()} />}</>;
}
