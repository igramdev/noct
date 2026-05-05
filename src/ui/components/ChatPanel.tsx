/**
 * ChatPanel — AI Director chat interface.
 *
 * 4 modes (radio):
 *  - edit: edit current deck's shader
 *  - generate: write a new shader from scratch
 *  - mix: combine A and B into a new shader
 *  - edit-scene: rewrite both A and B as a coordinated scene
 *
 * TODO (feature/ai-chat):
 *  - render message history (user / ai / sys)
 *  - render quick-prompt chips
 *  - on send: callAI(), apply result via deckStore + emit 'ai.request-completed'
 *  - show "..." indicator while waiting
 *  - error handling: show parse failures and compile failures inline
 *  - localStorage-persisted message history (optional)
 *
 * For prompt construction, see @ai/prompts.ts
 * For API call, see @ai/client.ts
 */

import styles from './ChatPanel.module.css';

export function ChatPanel(): React.ReactElement {
  return (
    <div className={`chat-panel ${styles.panel}`}>
      <div className={styles.head}>
        <h3 className={styles.title}>AI Director</h3>
        <span className={styles.target}>
          → <b>DECK A</b>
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
