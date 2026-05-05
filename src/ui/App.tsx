/**
 * App — top-level operator-mode UI.
 *
 * Layout (CSS grid):
 *   ┌──────────────────────────────────────────────────────┐
 *   │ TopBar                                               │  topbar-h
 *   ├──────────┬───────────────────────────┬───────────────┤
 *   │          │                           │               │
 *   │ Decks    │   OutputView              │   ChatPanel   │  1fr
 *   │ (A + B)  │                           │               │
 *   │          │                           │               │
 *   ├──────────┴───────────────────────────┴───────────────┤
 *   │ ScenesBar                                            │  scenes-h
 *   ├──────────────────────────────────────────────────────┤
 *   │ BottomBar (audio meters + xfader + controls)         │  bottom-h
 *   └──────────────────────────────────────────────────────┘
 */

import { useEffect } from 'react';
import { TopBar } from './components/TopBar.tsx';
import { DeckColumn } from './components/DeckColumn.tsx';
import { OutputView } from './components/OutputView.tsx';
import { ChatPanel } from './components/ChatPanel.tsx';
import { ScenesBar } from './components/ScenesBar.tsx';
import { BottomBar } from './components/BottomBar.tsx';
import { useAudioAnalyzer } from '@hooks/useAudioAnalyzer.ts';
import { renderLoop } from '@core/render-loop.ts';
import { installKeyboardShortcuts } from '@controls/keyboard.ts';
import { useSceneStore } from '@store/scene-store.ts';
import styles from './App.module.css';

export function App(): React.ReactElement {
  const analyzerRef = useAudioAnalyzer();

  useEffect(() => {
    renderLoop.start();
    const offKb = installKeyboardShortcuts();
    useSceneStore.getState().hydrate();
    return () => {
      offKb();
      renderLoop.stop();
    };
  }, []);

  return (
    <div className={styles.app}>
      <TopBar />
      <DeckColumn analyzerRef={analyzerRef} />
      <OutputView analyzerRef={analyzerRef} />
      <ChatPanel />
      <ScenesBar />
      <BottomBar />
    </div>
  );
}
