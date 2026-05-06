/**
 * OutputView — the main output canvas in the operator UI.
 *
 * Layered approach (matching v1.1 prototype):
 *  - Base canvas renders DECK A
 *  - Overlay canvas renders DECK B with CSS opacity = xfade
 *
 * Also owns the fullscreen toggle for the output area and the FPS badge.
 * FPS is written directly to the DOM (bypassing React) since it ticks at
 * 60 Hz and updating React state that often is wasteful.
 */

import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import type { AudioAnalyzer } from '@audio/analyzer.ts';
import { useDeckStore } from '@store/deck-store.ts';
import { useShaderDeck } from '@hooks/useShaderDeck.ts';
import { renderLoop } from '@core/render-loop.ts';
import { bus } from '@core/event-bus.ts';
import styles from './OutputView.module.css';

export function OutputView(props: {
  analyzerRef: RefObject<AudioAnalyzer | null>;
}): React.ReactElement {
  const { analyzerRef } = props;
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const aRef = useRef<HTMLCanvasElement | null>(null);
  const bRef = useRef<HTMLCanvasElement | null>(null);
  const fpsRef = useRef<HTMLSpanElement | null>(null);
  const xfade = useDeckStore((s) => s.xfade);
  const deckA = useDeckStore((s) => s.decks.A);
  const deckB = useDeckStore((s) => s.decks.B);

  useShaderDeck({ canvasRef: aRef, code: deckA.code, analyzerRef });
  useShaderDeck({ canvasRef: bRef, code: deckB.code, analyzerRef });

  useEffect(() => {
    let count = 0;
    let last = performance.now();
    const remove = renderLoop.add((now) => {
      count++;
      if (now - last > 500) {
        const fps = Math.round((count * 1000) / (now - last));
        const el = fpsRef.current;
        if (el) el.textContent = `${fps} FPS`;
        count = 0;
        last = now;
      }
    });
    return remove;
  }, []);

  const toggleFullscreen = (): void => {
    const el = wrapRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch((err) => {
        console.warn('[output] fullscreen request failed:', err);
      });
    } else {
      document.exitFullscreen?.();
    }
  };

  useEffect(() => {
    const off = bus.on('ui.fullscreen-toggle', toggleFullscreen);
    return off;
  }, []);

  return (
    <div ref={wrapRef} className={`output-view ${styles.wrap}`}>
      <canvas ref={aRef} className={styles.canvas} />
      <canvas
        ref={bRef}
        className={styles.canvas}
        style={{ opacity: xfade }}
      />
      <div className={styles.overlay}>
        <span className={`${styles.badge} ${styles.live}`}>● LIVE</span>
        <span ref={fpsRef} className={styles.badge}>— FPS</span>
      </div>
      <button
        type="button"
        className={styles.fullscreenBtn}
        onClick={toggleFullscreen}
        aria-label="Toggle fullscreen"
      >
        ⛶ FULL
      </button>
    </div>
  );
}
