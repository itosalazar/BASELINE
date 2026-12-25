import { useState } from 'react';
import { exportFile, handOver, store, useStore } from '../data/store';
import type { Settings } from '../domain/types';
import { Helpline } from '../ui/Helpline';
import { Icon } from '../ui/graphics';
import { Mark } from '../ui/Logo';
import { Confirm, IconBtn, Screen, Toggle } from '../ui/parts';
import { back, go } from '../ui/router';

type Switch = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];
const installed = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

export function SettingsScreen() {
  const settings = useStore((s) => s.settings), [asking, ask] = useState(false), [status, setStatus] = useState('');
  const row = (key: Switch, name: string) => <div className="li" key={key}><span>{name}</span><Toggle on={settings[key]} label={name} onChange={(v) => store.settings({ [key]: v })} /></div>;
  const save = async () => { try { await handOver(await exportFile()); } catch { setStatus('The file couldn’t be made. Nothing was changed. Please try again.'); } };
  return <Screen title="Settings" className="settings" left={<IconBtn icon="back" label="Back" onClick={() => back()} />}>
    <h1 className="t-title c-heat">Settings</h1>
    <h2 className="t-heading c-signal">Rapid Response</h2>
    <div className="rows"><label className="li"><span>Statements per session</span><select value={settings.statementsPerSession} onChange={(e) => store.settings({ statementsPerSession: Number(e.target.value) as Settings['statementsPerSession'] })}>{[15, 20, 25].map((n) => <option key={n}>{n}</option>)}</select></label>
      {row('showTimeLine', 'Show the time line')}{row('buttonsOnly', 'Buttons only, no swiping')}{'vibrate' in navigator && row('vibration', 'Vibration')}{row('reduceMotion', 'Reduce motion')}</div>
    <h2 className="t-heading c-signal">Your data</h2>
    <div className="rows"><button type="button" className="li" onClick={() => void save()}><span>Export everything</span><Icon name="next" /></button><button type="button" className="li c-signal" onClick={() => ask(true)}><span>Delete everything</span><Icon name="next" /></button></div>
    <p className="t-label c-muted">Stored on this phone only. Baseline cannot read it.{!installed && ' Browsers can clear data from sites you haven’t opened in a while, so add Baseline to your home screen to keep it safe.'}</p>
    {status && <p className="t-label" role="status">{status}</p>}
    <Helpline />
    <div className="grow" />
    <footer className="credit"><div><p className="t-label">App created by Ito Salazar</p><a className="tb link" href="https://www.itosalazar.com" target="_blank" rel="noopener">www.itosalazar.com</a></div><span className="c-signal"><Mark size={40} /></span></footer>
    {asking && <Confirm title="Delete everything?" text="Every answer, entry, reflection and recording will be gone from this phone. There is no copy anywhere else, unless you exported one." no="Keep my data" yes="Delete everything" onNo={() => ask(false)} onYes={() => void store.deleteEverything().then(() => go('', true)).catch(() => { ask(false); setStatus('Something stopped the deletion, so your data is still here. Please try again.'); })} />}
  </Screen>;
}
