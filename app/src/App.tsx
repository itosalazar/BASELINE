import { useRef, type ReactNode } from 'react';
import { useStore } from './data/store';
import { EditEntry, EntryView, LinkStatement } from './screens/Entry';
import { Archive } from './screens/Archive';
import { DeepIntro, DeepWrite, ReflectionView } from './screens/Deep';
import { Home } from './screens/Home';
import { Insights } from './screens/Insights';
import { LoudDone, LoudIntro, LoudMirror, LoudTen, LoudVoice } from './screens/Loud';
import { LoudRun } from './screens/LoudRun';
import { OwnPhraseEdit, Phrases } from './screens/Phrases';
import { Opening } from './screens/Opening';
import { PaperBook, PaperPage, PaperWhy, PaperWrite } from './screens/Paper';
import { Reset } from './screens/Reset';
import { Rules } from './screens/Rules';
import { Answers, Complete } from './screens/Session';
import { RapidIntro } from './screens/RapidIntro';
import { RapidRun } from './screens/RapidRun';
import { SettingsScreen } from './screens/Settings';
import { useStill } from './ui/hooks';
import { usePath } from './ui/router';
import { Upright, useTilted } from './ui/Upright';

/** Returns the screen for a path, and the key that decides when it is a new screen. */
function route(path: string): [key: string, screen: ReactNode] {
  const [name = '', id = '', sub = ''] = path.split('/');
  const one: Record<string, () => ReactNode> = {
    rapid: () => <RapidIntro />, 'rapid/run': () => <RapidRun />, deep: () => <DeepIntro />, 'deep/write': () => <DeepWrite />,
    paper: () => <PaperWhy />, 'paper/book': () => <PaperBook />, 'paper/page': () => <PaperPage />, 'paper/write': () => <PaperWrite />,
    archive: () => <Archive />, insights: () => <Insights />, settings: () => <SettingsScreen />,
    loud: () => <LoudIntro />, 'loud/ten': () => <LoudTen />, 'loud/voice': () => <LoudVoice />, 'loud/mirror': () => <LoudMirror />, 'loud/run': () => <LoudRun />, 'loud/done': () => <LoudDone />, phrases: () => <Phrases />, 'phrases/new': () => <OwnPhraseEdit />,
  };
  if (one[path]) return [path, one[path]()];
  if (name === 'phrases' && id) return [path, <OwnPhraseEdit id={id} />];
  if (name === 'reset') return ['reset', <Reset step={Number(id) || 1} />];
  if (name === 'session' && id) return [path, sub === 'answers' ? <Answers id={id} /> : <Complete id={id} />];
  if (name === 'reflection' && id) return [path, <ReflectionView id={id} />];
  if (name === 'new') return [path, <EditEntry statementId={Number(id) || undefined} />];
  if (name === 'entry' && id) return [path, sub === 'edit' ? <EditEntry id={id} /> : sub === 'link' ? <LinkStatement id={id} /> : <EntryView id={id} />];
  return ['home', <Home art={path === 'home/art'} />];
}

export function App() {
  const path = usePath(), ready = useStore((s) => s.ready), onboarded = useStore((s) => s.settings.onboarded), still = useStill(), tilted = useTilted(), begun = useRef(false);
  /* Opened on its side: nothing starts until the phone is upright. */
  if (ready && !tilted) begun.current = true;
  if (!begun.current) return <><div className="app" />{tilted && <Upright />}</>;
  const [key, screen] = onboarded ? route(path) : path === 'rules' ? ['rules', <Rules />] : ['opening', <Opening />];
  return <><div className={`app ${still ? 'still' : ''}`} key={key} inert={tilted}>{screen}</div>{tilted && <Upright />}</>;
}
