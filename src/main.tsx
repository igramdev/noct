/**
 * Main entry point.
 *
 * Routes to either the operator UI (App) or the projector output mode
 * based on the URL `mode` query param. We do this here, before any
 * React rendering, so the output mode can be a totally different
 * React tree (much smaller, no UI panels).
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App.tsx';
import { OutputApp } from './output-entry.tsx';
import './ui/styles/index.css';

const mode = new URLSearchParams(window.location.search).get('mode');
const root = createRoot(document.getElementById('root')!);

if (mode === 'output') {
  root.render(
    <StrictMode>
      <OutputApp />
    </StrictMode>,
  );
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
