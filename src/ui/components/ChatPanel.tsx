/**
 * ChatPanel — AI Director chat interface.
 *
 * Most of the chat plumbing (message log, send flow, modes) lives in the
 * `feature/ai-chat` branch. This file currently only owns the target
 * indicator (→ DECK A/B), which is driven by the `ui.chat-target-set`
 * bus event emitted by DeckPanel buttons.
 */

import { useEffect, useState } from 'react';
import type { DeckId } from '@contracts/scene.ts';
import { bus } from '@core/event-bus.ts';
import styles from './ChatPanel.module.css';

export function ChatPanel(): React.ReactElement {
  const [target, setTarget] = useState<DeckId>('A');

  useEffect(() => {
    return bus.on('ui.chat-target-set', (e) => setTarget(e.deck));
  }, []);

  return (
    <div className={`chat-panel ${styles.panel}`}>
      <div className={styles.head}>
        <h3 className={styles.title}>AI Director</h3>
        <span
          className={`${styles.target} ${target === 'B' ? styles.targetB : ''}`}
        >
          → <b>DECK {target}</b>
        </span>
      </div>
      <div className={styles.log} id="chat-log">
        {/* TODO: render messages */}
      </div>
      <div className={styles.quickPrompts}>
        {/* TODO: render quick-prompt chips */}
      </div>
      <div className={styles.inputWrap}>
        <textarea
          className={styles.input}
          placeholder="例: もっと暗くして、低音で揺らして"
          rows={2}
        />
        <div className={styles.controls}>
          <select className={styles.modeSelect}>
            <option value="edit">Edit current shader</option>
            <option value="generate">Generate new from scratch</option>
            <option value="mix">Mix A + B into new shader</option>
            <option value="edit-scene">Edit whole scene (A + B)</option>
          </select>
          <button className="primary">SEND</button>
        </div>
      </div>
    </div>
  );
}
