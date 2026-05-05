/**
 * Keyboard shortcuts.
 *
 * Emits AppEvents via the bus rather than mutating state directly.
 * This keeps the keyboard layer ignorant of features.
 *
 * Existing shortcut map (port from prototype):
 *   Space         → audio.tap-tempo
 *   Arrow Left    → deck.xfade-set (decrement)
 *   Arrow Right   → deck.xfade-set (increment)
 *   1..8          → preset on DECK A
 *   Q W E R T Y U I → preset on DECK B
 *   F             → ui.fullscreen-toggle
 *   H             → ui.help-toggle
 *   M             → audio.mic-toggle
 */

import { bus } from '@core/event-bus.ts';
import { useDeckStore } from '@store/deck-store.ts';

const XFADE_STEP = 0.05;

export function installKeyboardShortcuts(): () => void {
  const handler = (e: KeyboardEvent): void => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT') return;

    if (e.code === 'Space') {
      e.preventDefault();
      bus.emit({ type: 'audio.tap-tempo' });
      return;
    }

    if (e.key === 'ArrowLeft') {
      const cur = useDeckStore.getState().xfade;
      bus.emit({ type: 'deck.xfade-set', value: Math.max(0, cur - XFADE_STEP) });
      return;
    }
    if (e.key === 'ArrowRight') {
      const cur = useDeckStore.getState().xfade;
      bus.emit({ type: 'deck.xfade-set', value: Math.min(1, cur + XFADE_STEP) });
      return;
    }

    if (e.key === 'h' || e.key === 'H') {
      bus.emit({ type: 'ui.help-toggle' });
      return;
    }
    if (e.key === 'f' || e.key === 'F') {
      bus.emit({ type: 'ui.fullscreen-toggle' });
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      bus.emit({ type: 'audio.mic-toggle' });
      return;
    }

    // TODO: 1-8 -> deck A preset, Q-I -> deck B preset
    // (left as a small task for the controls feature branch)
  };

  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}
