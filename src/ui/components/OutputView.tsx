/**
 * OutputView — the main output canvas in the operator UI.
 *
 * This is what the operator sees as the "current output". The actual
 * projector window (separate ?mode=output page) renders this same
 * content at high res; here we render it locally for monitoring.
 *
 * Layered approach (matching v1.1 prototype):
 *  - Base canvas renders DECK A
 *  - Overlay canvas renders DECK B with CSS opacity = xfade
 *
 * TODO (feature/decks):
 *  - Wire two canvases via useShaderDeck (one per deck)
 *  - Subscribe to xfade state and update overlay opacity
 *  - Add fullscreen button + LIVE badge + FPS badge overlays
 *  - Listen for 'ui.fullscreen-toggle' bus event
 */

import type { RefObject } from 'react';
import { useRef } from 'react';
import type { AudioAnalyzer } from '@audio/analyzer.ts';
import { useDeckStore } from '@store/deck-store.ts';
import { useShaderDeck } from '@hooks/useShaderDeck.ts';
import styles from './OutputView.module.css';

export function OutputView(props: {
  analyzerRef: RefObject<AudioAnalyzer | null>;
}): React.ReactElement {
  const { analyzerRef } = props;
  const aRef = useRef<HTMLCanvasElement | null>(null);
  const bRef = useRef<HTMLCanvasElement | null>(null);
  const xfade = useDeckStore((s) => s.xfade);
  const deckA = useDeckStore((s) => s.decks.A);
  const deckB = useDeckStore((s) => s.decks.B);

  useShaderDeck({ canvasRef: aRef, initialCode: deckA.code, analyzerRef });
  useShaderDeck({ canvasRef: bRef, initialCode: deckB.code, analyzerRef });

  return (
    <div className={`output-view ${styles.wrap}`}>
      <canvas ref={aRef} className={styles.canvas} />
      <canvas
        ref={bRef}
        className={styles.canvas}
        style={{ opacity: xfade }}
      />
      <div className={styles.overlay}>
        <span className={`${styles.badge} ${styles.live}`}>● LIVE</span>
        <span className={styles.badge} id="fps-badge">— FPS</span>
      </div>
      {/* TODO: fullscreen button, help panel */}
    </div>
  );
}
