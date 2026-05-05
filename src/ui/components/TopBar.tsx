/**
 * TopBar — logo, status indicators (mic/api/output), BPM readout, OPEN OUTPUT button.
 *
 * Most state read via Zustand selectors. The BPM readout is updated at
 * UI throttle rate (20Hz from useAudioAnalyzer), not 60Hz.
 *
 * TODO (feature/output-window):
 *  - wire OPEN OUTPUT button to openOutputWindow()
 *  - track output-alive status, light up the dot when connected
 *
 * TODO (feature/api-key):
 *  - light up API dot when a key is saved in localStorage
 */

import { useAudioStore } from '@store/audio-store.ts';
import styles from './TopBar.module.css';

export function TopBar(): React.ReactElement {
  const bpm = useAudioStore((s) => s.frame.bpm);
  const micActive = useAudioStore((s) => s.micActive);

  return (
    <div className={`topbar ${styles.topbar}`}>
      <div className={styles.logo}>
        N<span className={styles.accent}>O</span>CT
        <span className={styles.version}>— AI · VJ · v1.1</span>
      </div>
      <div className={styles.status}>
        <span><Dot on={micActive} /> MIC</span>
        <span><Dot on={false} /> API</span>
        <span><Dot on={false} /> OUTPUT</span>
        <span>BPM</span>
        <span className={styles.bpmReadout}>{bpm.toFixed(1)}</span>
        <button className="primary">⧉ OPEN OUTPUT</button>
      </div>
    </div>
  );
}

function Dot({ on }: { on: boolean }): React.ReactElement {
  return <span className={`${styles.dot} ${on ? styles.dotOn : ''}`} />;
}
