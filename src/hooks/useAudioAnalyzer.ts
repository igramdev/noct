/**
 * useAudioAnalyzer — manages a single AudioAnalyzer instance for the app
 * lifetime, syncs its high-frequency frame data into the audio store.
 *
 * Returns the analyzer instance so the render loop can read directly
 * (bypassing React) for minimum latency. The store is updated at a
 * throttled rate so React subscribers (meters, BPM readout) don't cause
 * 60Hz rerenders.
 */

import { useEffect, useRef } from 'react';
import { AudioAnalyzer } from '@audio/analyzer.ts';
import { renderLoop } from '@core/render-loop.ts';
import { bus } from '@core/event-bus.ts';
import { useAudioStore } from '@store/audio-store.ts';

/** UI updates per second (display values only — render loop reads at 60Hz) */
const UI_UPDATE_HZ = 20;

export function useAudioAnalyzer(): React.RefObject<AudioAnalyzer | null> {
  const ref = useRef<AudioAnalyzer | null>(null);
  if (!ref.current) ref.current = new AudioAnalyzer();

  useEffect(() => {
    const analyzer = ref.current;
    if (!analyzer) return;

    let lastUiUpdate = 0;
    const updateInterval = 1000 / UI_UPDATE_HZ;

    const removeFrameTask = renderLoop.add((now) => {
      const frame = analyzer.update(now);
      // Throttled write into Zustand for UI consumers
      if (now - lastUiUpdate > updateInterval) {
        useAudioStore.getState().setFrame(frame);
        lastUiUpdate = now;
      }
    });

    const offTap = bus.on('audio.tap-tempo', () => analyzer.tap(performance.now()));
    const offMicToggle = bus.on('audio.mic-toggle', () => {
      if (analyzer.active) {
        analyzer.stop();
        useAudioStore.getState().setMicActive(false);
      } else {
        void analyzer.start().then((ok) => useAudioStore.getState().setMicActive(ok));
      }
    });
    const offBpm = bus.on('audio.bpm-set', (e) => analyzer.setBpm(e.bpm));

    return () => {
      removeFrameTask();
      offTap();
      offMicToggle();
      offBpm();
      analyzer.stop();
    };
  }, []);

  return ref;
}
