/**
 * DeckColumn — left side of the operator UI.
 *
 * Stacks DeckPanel A on top of DeckPanel B. Each deck has:
 *  - Label (A or B)
 *  - Current shader name
 *  - Live thumbnail canvas
 *  - Preset grid (8 presets)
 *  - "Chat target" button + "Copy GLSL" button
 *
 * TODO (feature/decks):
 *  - implement the per-deck thumb canvas via useShaderDeck
 *  - sync deck swaps via the bus event 'deck.shader-loaded'
 *  - mark active preset based on current deck.code
 */

import type { RefObject } from 'react';
import type { AudioAnalyzer } from '@audio/analyzer.ts';
import { DeckPanel } from './DeckPanel.tsx';
import styles from './DeckColumn.module.css';

export function DeckColumn(props: {
  analyzerRef: RefObject<AudioAnalyzer | null>;
}): React.ReactElement {
  return (
    <div className={`deck-column ${styles.column}`}>
      <DeckPanel deck="A" analyzerRef={props.analyzerRef} />
      <DeckPanel deck="B" analyzerRef={props.analyzerRef} />
    </div>
  );
}
