import { useEffect, useRef, type ReactNode } from 'react';
import { go } from './router';
import { Icon, type IconName } from './graphics';

export function Btn({ children, fill, icon = 'arrow', ...rest }: { children: ReactNode; fill?: boolean; icon?: IconName | null; onClick?: () => void; disabled?: boolean; type?: 'button' | 'submit' }) {
  return <button type="button" className={`btn ${fill ? 'fill' : ''}`} {...rest}><span>{children}</span>{icon && <Icon name={icon} />}</button>;
}
export const IconBtn = ({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) => <button type="button" className="ib" aria-label={label} onClick={onClick}><Icon name={icon} /></button>;
export const TextBtn = ({ children, onClick, link }: { children: ReactNode; onClick: () => void; link?: boolean }) => <button type="button" className={`tb ${link ? 'link' : ''}`} onClick={onClick}>{children}</button>;
export const Toggle = ({ on, label, onChange }: { on: boolean; label: string; onChange: (on: boolean) => void }) => <button type="button" role="switch" aria-checked={on} aria-label={label} className="tog-hit" onClick={() => onChange(!on)}><span className={`tog ${on ? 'on' : ''}`} /></button>;
export const Tag = ({ children, lit }: { children: ReactNode; lit?: boolean }) => <span className={`tag ${lit ? '' : 'line'}`}>{children}</span>;
export const Chip = ({ children, on, onClick }: { children: ReactNode; on?: boolean; onClick: () => void }) => <button type="button" className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={onClick}>{children}</button>;

interface ScreenProps { title: string; left?: ReactNode; right?: ReactNode; foot?: ReactNode; tabs?: 'home' | 'archive' | 'insights'; field?: ReactNode; className?: string; bar?: boolean; children: ReactNode }
/** Every screen but the live ones: a top bar, a part that scrolls, and actions that stay in reach. */
export function Screen({ title, left, right, foot, tabs, field, className = '', bar = true, children }: ScreenProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    document.title = title === 'Baseline' ? title : `${title} · Baseline`;
    ref.current?.focus({ preventScroll: true });
  }, [title]);
  return <main className={`screen ${className}`} ref={ref} tabIndex={-1} aria-label={title}>
    <div className="scroll">
      {field}
      {bar && <div className="bar">{left ?? <span />}{right}</div>}
      <div className="body">{children}</div>
    </div>
    {foot && <div className="foot">{foot}</div>}
    {tabs && <Tabs on={tabs} />}
  </main>;
}

const TABS = [['home', 'Home'], ['archive', 'Archive'], ['insights', 'Insights']] as const;
const Tabs = ({ on }: { on: string }) => <nav className="tabs" aria-label="Main">{TABS.map(([id, name]) => <button type="button" key={id} className={`tab ${id === on ? 'on' : ''}`} aria-current={id === on ? 'page' : undefined} onClick={() => go(id, true)}>{name}</button>)}</nav>;

export function Confirm({ title, text, yes, no, onYes, onNo }: { title: string; text: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return <dialog ref={ref} className="confirm" aria-labelledby="confirm-title" onCancel={(e) => { e.preventDefault(); onNo(); }}>
    <h2 id="confirm-title" className="t-title c-heat">{title}</h2><p className="t-body">{text}</p>
    <div className="stack g3"><Btn fill icon={null} onClick={onNo}>{no}</Btn><Btn icon={null} onClick={onYes}>{yes}</Btn></div></dialog>;
}
