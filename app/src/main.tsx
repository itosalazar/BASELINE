import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/epilogue/400.css';
import './styles/tokens.css';
import './styles/app.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import { store } from './data/store';

/* A new version waits for the next opening. The default is to reload at once, which would lose an entry being written. */
registerSW({ onNeedReload: () => {} });
void store.load();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
