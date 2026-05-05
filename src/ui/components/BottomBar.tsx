/**
 * BottomBar — audio meters, crossfader, controls (mic, tap, help, api).
 *
 * The xfader is the main performance control. Arrow keys also drive it
 * via the keyboard handler.
 *
 * TODO (feature/decks):
 *  - implement working crossfader bound to deckStore.xfade
 *
 * TODO (feature/audio):
 *  - bind meters to audioStore.frame.smooth
 *  - mic toggle button → bus.emit('audio.mic-toggle')
 *  - tap button → bus.emit('audio.tap-tempo')
 *
 * TODO (feature/api-key):
 *  - api modal with save-to-localStorage
 */

import { useAudioStore } from '@store/audio-store.ts';
import { useDeckStore } from '@store/deck-store.ts';
import { bus } from '@core/event-bus.ts';
import styles from './BottomBar.module.css';

export function BottomBar(): React.ReactElement {
  const frame = useAudioStore((s) => s.frame);
  const xfade = useDeckStore((s) => s.xfade);
  const setXfade = useDeckStore((s) => s.setXfade);

  return (
    <div className={`bottom-bar ${styles.bar}`}>
      <div className={styles.meters}>
        <Meter label="LOW" value={frame.smooth.low} className={styles.meterLow} />
        <Meter label="MID" value={frame.smooth.mid} className={styles.meterMid} />
        <Meter label="HIGH" value={frame.smooth.high} className={styles.meterHigh} />
        <button onClick={() => bus.emit({ type: 'audio.mic-toggle' })}>▶ MIC</button>
      </div>
      <div className={styles.xfaderWrap}>
        <div className={styles.xfaderLabels}>
          <span className={styles.labelA}>DECK A</span>
          <span>CROSSFADE</span>
          <span className={styles.labelB}>DECK B</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.001"
          value={xfade}
          onChange={(e) => setXfade(parseFloat(e.target.value))}
          className={styles.xfader}
        />
      </div>
      <div className={styles.right}>
        <button onClick={() => bus.emit({ type: 'audio.tap-tempo' })}>TAP TEMPO</button>
        <button onClick={() => bus.emit({ type: 'ui.help-toggle' })}>? HELP</button>
        <button>⚙ API KEY</button>
      </div>
    </div>
  );
}

function Meter(props: {
  label: string;
  value: number;
  className?: string;
}): React.ReactElement {
  return (
    <div className={`${styles.meter} ${props.className ?? ''}`}>
      <div className={styles.meterBar}>
        <div className={styles.meterFill} style={{ width: `${props.value * 100}%` }} />
      </div>
      <div className={styles.meterLabel}>{props.label}</div>
    </div>
  );
}
