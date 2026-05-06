/**
 * DeckPanel — a single deck (A or B) with thumbnail and preset grid.
 *
 * The thumbnail canvas runs its own ShaderRenderer (low-res). The deck
 * store is the single source of truth: clicking a preset writes there,
 * and every subscribed canvas (this thumb + the OutputView pair)
 * recompiles via useShaderDeck's reactive code prop.
 */

import type { RefObject } from 'react';
import { useRef } from 'react';
import type { DeckId } from '@contracts/scene.ts';
import type { AudioAnalyzer } from '@audio/analyzer.ts';
import { useDeckStore } from '@store/deck-store.ts';
import { useShaderDeck } from '@hooks/useShaderDeck.ts';
import { PRESETS } from '@shaders/presets/index.ts';
import { bus } from '@core/event-bus.ts';
import styles from './DeckPanel.module.css';

export function DeckPanel(props: {
  deck: DeckId;
  analyzerRef: RefObject<AudioAnalyzer | null>;
}): React.ReactElement {
  const { deck, analyzerRef } = props;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const deckState = useDeckStore((s) => s.decks[deck]);
  const setDeck = useDeckStore((s) => s.setDeck);

  useShaderDeck({ canvasRef, code: deckState.code, analyzerRef });

  const handlePreset = (name: string, code: string): void => {
    setDeck(deck, { code, name });
    bus.emit({ type: 'deck.shader-loaded', deck, code, name });
  };

  const handleSetTarget = (): void => {
    bus.emit({ type: 'ui.chat-target-set', deck });
  };

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(deckState.code);
    } catch (err) {
      console.error('[deck-panel] clipboard write failed:', err);
    }
  };

  return (
    <div className={`${styles.panel} ${styles[`deck${deck}`]}`}>
      <div className={styles.head}>
        <span className={styles.label}>
          DECK <b>{deck}</b>
        </span>
        <span className={styles.name}>{deckState.name}</span>
      </div>
      <div className={styles.thumb}>
        <canvas ref={canvasRef} />
      </div>
      <div className={styles.presetGrid}>
        {PRESETS.map((p) => {
          const active = deckState.name === p.name;
          return (
            <button
              key={p.name}
              type="button"
              className={`${styles.preset} ${active ? styles.active : ''}`}
              onClick={() => handlePreset(p.name, p.code)}
            >
              {p.name}
            </button>
          );
        })}
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.actionBtn} onClick={handleSetTarget}>
          Chat → {deck}
        </button>
        <button type="button" className={styles.actionBtn} onClick={handleCopy}>
          Copy GLSL
        </button>
      </div>
    </div>
  );
}
