/**
 * DeckPanel — a single deck (A or B) with thumbnail and preset grid.
 *
 * The thumbnail canvas runs its own ShaderRenderer (low-res). When the
 * user picks a preset or AI generates new code, this deck recompiles and
 * the main OutputView (which mirrors via the deck store) updates too.
 *
 * TODO (feature/decks):
 *  - hook up useShaderDeck and useDeckStore so the thumbnail mirrors
 *    the deck's current code
 *  - render preset grid; on click, call deckStore.setDeck() and emit
 *    'deck.shader-loaded' event
 *  - "Chat → A/B" button: emit 'ui.chat-target-set'
 *  - "Copy GLSL" button: navigator.clipboard.writeText(currentCode)
 */

import type { RefObject } from 'react';
import { useRef } from 'react';
import type { DeckId } from '@contracts/scene.ts';
import type { AudioAnalyzer } from '@audio/analyzer.ts';
import { useDeckStore } from '@store/deck-store.ts';
import { useShaderDeck } from '@hooks/useShaderDeck.ts';
import styles from './DeckPanel.module.css';

export function DeckPanel(props: {
  deck: DeckId;
  analyzerRef: RefObject<AudioAnalyzer | null>;
}): React.ReactElement {
  const { deck, analyzerRef } = props;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const deckState = useDeckStore((s) => s.decks[deck]);

  useShaderDeck({
    canvasRef,
    initialCode: deckState.code,
    analyzerRef,
  });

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
        {/* TODO: render PRESETS as buttons */}
      </div>
      <div className={styles.actions}>
        <button>Chat → {deck}</button>
        <button>Copy GLSL</button>
      </div>
    </div>
  );
}
